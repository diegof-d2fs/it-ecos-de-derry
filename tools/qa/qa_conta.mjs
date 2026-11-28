// QA da conta web contra mock_aws.py: login, salvar, conflito empilhado com Conta, logout, convidado.
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = 'http://127.0.0.1:8770';
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', [
  '--headless=new', '--remote-debugging-port=9333', '--no-first-run', '--autoplay-policy=no-user-gesture-required',
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'edgeqa-'))}`, 'about:blank'], {stdio: 'ignore'});
const espera = (ms) => new Promise(r => setTimeout(r, ms));
let falhas = 0;
const ok = (cond, nome) => { console.log(`${cond ? 'OK  ' : 'FALHA'} ${nome}`); if (!cond) falhas++; };

let ws, id = 0; const pend = new Map(); const erros = [];
async function conectar() {
  for (let i = 0; i < 50; i++) {
    try {
      const alvos = await (await fetch('http://127.0.0.1:9333/json')).json();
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

try {
  await conectar();
  await cdp('Runtime.enable'); await cdp('Page.enable');
  await cdp('Page.navigate', {url: BASE + '/'});
  ok(await ate(`!document.getElementById('acesso').hidden && !document.getElementById('acesso-botoes').hidden`), 'tela de acesso com botões de conta');
  ok(await js(`document.getElementById('conta-botao').hidden`), 'botão Conta escondido antes de entrar');

  await js(`document.querySelector('[data-entrar=entrar]').click()`);
  ok(await ate(`document.getElementById('acesso')?.hidden && document.getElementById('save-status').textContent.includes('testador')`), 'login pelo Cognito simulado');
  ok(await js(`!document.getElementById('conta-botao').hidden`), 'botão Conta aparece logado');
  ok(await js(`!!sessionStorage.getItem('ecosTokens')`), 'tokens na sessionStorage');
  ok(await ate(`typeof window.ecosCarregou === 'function' && document.getElementById('jogar').style.display === 'block'`, 60000), 'jogo carregou');
  await js(`document.getElementById('capa').dispatchEvent(new PointerEvent('pointerdown'))`);
  ok(await js(`window.ecosJogando === true`), 'capa fechada, jogando');
  ok(await js(`FS.readFile('/saves/perfil.txt', {encoding:'utf8'}) === 'remoto\\n'`), 'cartão remoto aplicado no MEMFS');

  await js(`FS.writeFile('/saves/bloco_01.txt', 'partida A')`);
  await js(`window.ecosAcesso.sincronizar()`);
  ok(await ate(`fetch('/mock/estado').then(r=>r.json()).then(e=>e.files['bloco_01.txt']==='partida A')`), 'gravação chega na API');

  // Conflito: outro dispositivo grava; esta aba tenta gravar e precisa pausar.
  await mock('/mock/bump');
  await js(`document.getElementById('conta-botao').click()`);
  ok(await js(`!document.getElementById('conta').hidden && window.ecosJogando === false`), 'painel Conta pausa o jogo');
  await js(`FS.writeFile('/saves/bloco_01.txt', 'partida B')`);
  await js(`window.ecosAcesso.sincronizar()`);
  ok(await ate(`!document.getElementById('conflito').hidden`), 'conflito detectado (409) e painel aberto');
  await js(`document.getElementById('conflito-sobrescrever').click()`);
  ok(await ate(`document.getElementById('conflito').hidden`), 'sobrescrever resolve o conflito');
  ok(await js(`window.ecosJogando === false`), 'jogo continua pausado com o painel Conta ainda aberto');
  await js(`document.getElementById('conta-voltar').click()`);
  ok(await js(`window.ecosJogando === true`), 'fechar o último painel devolve o jogo (sem pausa presa)');
  ok((await mock('/mock/estado')).files['bloco_01.txt'] === 'partida B', 'versão desta aba gravada por cima');

  // Logout: salva a mudança pendente antes de sair.
  await js(`FS.writeFile('/saves/bloco_02.txt', 'antes de sair')`);
  const antes = (await mock('/mock/estado')).logouts;
  await js(`document.getElementById('conta-botao').click()`);
  await js(`document.getElementById('conta-sair').click()`);
  ok(await ate(`document.readyState === 'complete' && !document.getElementById('acesso').hidden && document.getElementById('acesso-estado').textContent.includes('Entre')`), 'logout volta à tela de entrada');
  const e = await mock('/mock/estado');
  ok(e.logouts === antes + 1, 'passou pelo /logout do Cognito');
  ok(e.files['bloco_02.txt'] === 'antes de sair', 'mudança pendente salva antes do logout');
  ok(await js(`sessionStorage.getItem('ecosTokens') === null`), 'tokens apagados');
  ok(await js(`document.getElementById('conta-botao').hidden`), 'botão Conta escondido após sair');

  // Convidado: feedback bloqueado sem alert().
  await js(`document.getElementById('sem-conta').click()`);
  ok(await ate(`document.getElementById('jogar').style.display === 'block'`, 60000), 'convidado carregou');
  await js(`document.getElementById('capa').dispatchEvent(new PointerEvent('pointerdown'))`);
  await js(`window.ecosAcesso.abrirFeedback()`);
  ok(await js(`!document.getElementById('feedback').hidden && document.querySelector('#feedback-form button[type=submit]').disabled`), 'feedback do convidado bloqueado, sem diálogo');
  ok(await js(`document.getElementById('conta-botao').hidden`), 'convidado sem botão Conta');
  await js(`window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}))`);
  ok(await js(`document.getElementById('feedback').hidden && window.ecosJogando === true`), 'Esc fecha o feedback e volta ao jogo');
} catch (err) { console.log('ERRO', err.message); falhas++; }
ok(erros.length === 0, 'sem exceções nem diálogos na página' + (erros.length ? ': ' + erros.join(' | ') : ''));
console.log(falhas ? `${falhas} falha(s)` : 'TUDO OK');
edge.kill(); process.exit(falhas ? 1 : 0);
