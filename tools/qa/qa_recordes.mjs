// QA da conta web contra mock_aws.py: login, salvar, conflito empilhado com Conta, logout, convidado.
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = 'http://127.0.0.1:8771';
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', [
  '--headless=new', '--remote-debugging-port=9334', '--no-first-run', '--disable-extensions', '--autoplay-policy=no-user-gesture-required',
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'edgeqa-'))}`, 'about:blank'], {stdio: 'ignore'});
const espera = (ms) => new Promise(r => setTimeout(r, ms));
let falhas = 0;
const ok = (cond, nome) => { console.log(`${cond ? 'OK  ' : 'FALHA'} ${nome}`); if (!cond) falhas++; };

let ws, id = 0; const pend = new Map(); const erros = [];
async function conectar() {
  for (let i = 0; i < 50; i++) {
    try {
      const alvos = await (await fetch('http://127.0.0.1:9334/json')).json();
      const pagina = alvos.find(t => t.type === 'page');
      if (pagina) { ws = new WebSocket(pagina.webSocketDebuggerUrl); break; }
    } catch (_) {}
    await espera(200);
  }
  await new Promise(r => ws.addEventListener('open', r));
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Page.javascriptDialogOpening') erros.push('DIÁLOGO: ' + m.params.message);
  });
}
const cdp = (method, params = {}) => new Promise(r => { const n = ++id; pend.set(n, r); ws.send(JSON.stringify({id: n, method, params})); });
async function js(expr) {
  const r = await cdp('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true});
  if (r.result?.exceptionDetails) throw Error(expr + ' -> ' + JSON.stringify(r.result.exceptionDetails.exception?.description));
  return r.result?.result?.value;
}
async function ate(expr, ms = 30000) {
  const fim = Date.now() + ms;
  while (Date.now() < fim) { try { if (await js(expr)) return true; } catch (_) {} await espera(200); }
  return false;
}
const mock = async (p) => (await fetch(BASE + p)).json();
// QA 25/11: Recordes na web (uma tela só), B do controle e botões que esperam o servidor.
import { writeFileSync } from 'node:fs';
const foto = async (nome) => {
  const r = await cdp('Page.captureScreenshot', {format: 'png'});
  writeFileSync(nome, Buffer.from(r.result.data, 'base64')); console.log('     foto:', nome);
};
const tecla = async (key) => {
  for (const type of ['keyDown', 'keyUp']) {
    await cdp('Input.dispatchKeyEvent', {type, key, code: key, windowsVirtualKeyCode: {ArrowDown: 40, Enter: 13}[key]});
    await espera(450);
  }
};
// Lê o canvas: a linha "Recordes" (74% da altura) está acesa quando fica mais clara que a de "Ler lore" (78,75%).
const brilho = (fy) => js(`(() => { const c = document.getElementById('tela'); const d = c.getContext('2d')
  .getImageData(Math.round(c.width * 0.26), Math.round(c.height * ${fy}), 1, 1).data; return d[0] + d[1] + d[2]; })()`);
const recordesAceso = async () => await brilho(0.74) - await brilho(0.7875) > 60;
async function irParaRecordes() {
  for (let i = 0; i < 45; i++) {
    const a = await brilho(0.74), b = await brilho(0.7875);
    if (a - b > 60) return true;
    await tecla('ArrowDown');
  }
  return false;
}
const aberto = (id) => js(`!document.getElementById('${id}').hidden`);

try {
  await conectar();
  await cdp('Runtime.enable'); await cdp('Page.enable');
  await cdp('Page.bringToFront'); await cdp('Emulation.setFocusEmulationEnabled', {enabled: true});
  await cdp('Emulation.setDeviceMetricsOverride', {width: 1280, height: 720, deviceScaleFactor: 1, mobile: false});
  await cdp('Page.navigate', {url: BASE + '/'});
  ok(await ate(`!document.getElementById('acesso-botoes').hidden`), 'tela de acesso');
  // Lido no mesmo instante do clique: no headless a ida ao login é cancelada e a página volta do cache.
  ok(await js(`document.querySelector('[data-entrar=entrar]').click();
               [...document.querySelectorAll('#acesso-botoes button')].every(b => b.disabled) &&
               document.getElementById('acesso-estado').textContent.includes('Abrindo a tela de login')`), 'ir ao login trava os botões e avisa "Abrindo a tela de login..."');
  await espera(500);
  ok(await js(`[...document.querySelectorAll('#acesso-botoes button')].every(b => !b.disabled)`), 'voltar do login (cache do navegador) destrava os botões');
  // No headless, o location.assign assíncrono não navega: faz a volta do Cognito à mão, com o state guardado.
  await js(`location.assign('/cog/oauth2/authorize?redirect_uri=' + encodeURIComponent(location.origin + '/') +
            '&state=' + JSON.parse(sessionStorage.getItem('ecosOauth')).state); true`);
  ok(await ate(`document.getElementById('acesso-estado').textContent.includes('Carregando seu memory card')`, 8000), 'aviso "Carregando seu memory card..."');
  ok(await js(`[...document.querySelectorAll('#acesso-botoes button')].every(b => b.disabled)`), 'botões travados enquanto o memory card carrega');
  await foto('qa_carregando_memory_card.png');
  const antesSemConta = await js(`document.getElementById('sem-conta').click(); document.getElementById('save-status').textContent.includes('Sem conta')`);
  ok(!antesSemConta, '"Jogar sem conta" não funciona durante o carregamento');
  ok(await ate(`!document.getElementById('pais-area').hidden`), 'conta nova cai na escolha do país');

  // País: 6 cliques seguidos com o servidor demorando 1,5 s.
  await js(`for (let i = 0; i < 6; i++) document.getElementById('pais-confirmar').click(); true`);
  await espera(300);
  ok(await js(`document.getElementById('pais-confirmar').disabled && document.getElementById('pais-select').disabled`), 'botão e lista travados enquanto salva');
  ok(await js(`document.getElementById('pais-confirmar').textContent === 'Salvando...'`), 'botão mostra "Salvando..."');
  ok((await js(`document.getElementById('acesso-estado').textContent`)).includes('Salvando o país'), 'aviso "Salvando o país no servidor..."');
  await foto('qa_pais_salvando.png');
  ok(await ate(`document.getElementById('acesso-estado').textContent.includes('País salvo')`, 5000), 'confirma "País salvo" antes de abrir o jogo');
  ok(await ate(`document.getElementById('acesso').hidden`, 5000), 'depois abre o jogo');
  ok((await mock('/mock/estado')).profile_puts === 1, 'só 1 pedido ao servidor (eram 6 cliques)');

  ok(await ate(`typeof window.ecosCarregou === 'function' && document.getElementById('jogar').style.display === 'block'`, 90000), 'jogo carregou');
  await js(`document.getElementById('capa').dispatchEvent(new PointerEvent('pointerdown')); true`);
  await espera(3000);
  await js(`document.getElementById('tela').focus(); true`);
  ok(await irParaRecordes(), 'cursor no item Recordes');
  await espera(500);
  await foto('qa_menu_em_recordes.png');
  // O headless perde teclas: repete o Enter até o painel abrir (aberto, o jogo para de ouvir o teclado).
  for (let i = 0; i < 12 && !(await aberto('ranking')); i++) await tecla('Enter');
  ok(await aberto('ranking'), 'Recordes (com conta) abre o painel mundial');
  await espera(500);
  await js(`window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'})); true`);
  ok(await js(`document.getElementById('ranking').hidden && window.ecosJogando === true`), 'Esc fecha o painel');
  await espera(2500);
  ok(await recordesAceso(), 'fechado o painel, o jogo continua no menu (sem a tela local por baixo)');
  await foto('qa_depois_do_painel.png');

  // Controle Nintendo simulado: A (direita, índice 1) ainda apertado ao abrir não pode fechar o painel.
  await js(`window.pad = {id: 'Nintendo Switch Pro Controller (Vendor: 057e Product: 2009)', connected: true, mapping: 'standard',
            index: 0, axes: [0,0,0,0], buttons: Array.from({length: 17}, () => ({pressed: false, value: 0}))};
            navigator.getGamepads = () => [window.pad]; true`);
  await js(`window.pad.buttons[1] = {pressed: true, value: 1}; window.ecosAcesso.abrirRecordes()`);
  await espera(1000);
  ok(await aberto('ranking'), 'A do Nintendo segurado não fecha o painel (sem piscar)');
  await js(`window.pad.buttons[1] = {pressed: false, value: 0}; true`); await espera(800);
  await js(`window.pad.buttons[1] = {pressed: true, value: 1}; true`); await espera(800);
  ok(await aberto('ranking'), 'A do Nintendo (direita) não é "voltar"');
  await js(`window.pad.buttons[1] = {pressed: false, value: 0}; window.pad.buttons[0] = {pressed: true, value: 1}; true`);
  await espera(800);
  ok(!(await aberto('ranking')), 'B do Nintendo (embaixo) fecha o painel');
  await js(`window.pad.buttons[0] = {pressed: false, value: 0}; window.pad.id = 'Xbox Wireless Controller'; window.ecosAcesso.abrirRecordes()`);
  await espera(800);
  await js(`window.pad.buttons[1] = {pressed: true, value: 1}; true`); await espera(800);
  ok(!(await aberto('ranking')), 'B do Xbox (direita) fecha o painel');
  await js(`window.pad.buttons[1] = {pressed: false, value: 0}; true`); await espera(800);
  await js(`navigator.getGamepads = () => []; true`);

  // Feedback: 5 envios seguidos = 1 pedido.
  await js(`window.ecosAcesso.abrirFeedback(); document.getElementById('feedback-titulo').value = 't';
            document.getElementById('feedback-mensagem').value = 'm';
            const f = document.getElementById('feedback-form'); for (let i = 0; i < 5; i++) f.requestSubmit(); true`);
  await espera(300);
  ok(await js(`document.querySelector('#feedback-form button[type=submit]').disabled`), 'Enviar travado durante o envio');
  ok(await ate(`document.getElementById('feedback-estado').textContent.includes('Obrigado')`, 5000), 'feedback enviado');
  ok((await mock('/mock/estado')).feedbacks === 1, 'só 1 feedback chegou (eram 5 envios)');
  ok(await js(`!document.querySelector('#feedback-form button[type=submit]').disabled`), 'Enviar volta a funcionar');
  await js(`document.getElementById('feedback-fechar').click(); true`);

  // Convidado: sem painel mundial, vale a tela local de recordes.
  await js(`sessionStorage.clear(); true`);
  await cdp('Page.navigate', {url: BASE + '/'});
  ok(await ate(`!document.getElementById('acesso-botoes').hidden`), 'tela de acesso de novo');
  await js(`document.getElementById('sem-conta').click(); true`);
  ok(await ate(`document.getElementById('jogar').style.display === 'block'`, 90000), 'convidado carregou');
  await js(`document.getElementById('capa').dispatchEvent(new PointerEvent('pointerdown')); true`);
  await espera(3000);
  ok(await js(`window.ecosAcesso.abrirRecordes() === false && document.getElementById('ranking').hidden`), 'convidado: abrirRecordes responde false, sem painel');
  await js(`document.getElementById('tela').focus(); true`);
  ok(await irParaRecordes(), 'cursor no item Recordes');
  for (let i = 0; i < 12 && await recordesAceso(); i++) { await tecla('Enter'); await espera(500); }
  ok(!(await recordesAceso()), 'convidado: Recordes abre a tela local');
  ok(await js(`document.getElementById('ranking').hidden`), 'convidado: Recordes não abre o painel');
  await foto('qa_convidado_recordes.png');
} catch (err) { console.log('ERRO', err.message); falhas++; }
ok(erros.length === 0, 'sem exceções nem diálogos na página' + (erros.length ? ': ' + erros.join(' | ') : ''));
console.log(falhas ? `${falhas} falha(s)` : 'TUDO OK');
edge.kill(); process.exit(falhas ? 1 : 0);
