// Base dos testes da web no Edge headless controlado por CDP (Chrome DevTools Protocol), sem dependências.
// Aprendizados de 25/11 (docs/APRENDIZADOS e HANDOFF): Edge com --disable-extensions (uma extensão roubou as
// teclas), Page.bringToFront + Emulation.setFocusEmulationEnabled (sem isso o headless segura timers e quadros),
// teclas seguradas ~450 ms (o jogo roda a poucos quadros por segundo e perde teclas rápidas), e o login do
// Cognito simulado à mão (o location.assign assíncrono não navega no headless).
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const BASE = 'http://127.0.0.1:8771';
export const espera = (ms) => new Promise(r => setTimeout(r, ms));

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

// Sobe o servidor que simula a AWS (Cognito + API) servindo build-web. Um novo a cada rodada: ele guarda estado.
export async function subirMock(script = 'mock_aws_lento.py') {
  const proc = spawn('python', [join(RAIZ, 'tools/qa', script), join(RAIZ, 'build-web')], {stdio: 'ignore'});
  for (let i = 0; i < 50; i++) {
    try { await fetch(BASE + '/mock/estado'); return proc; } catch (_) { await espera(200); }
  }
  throw Error('o servidor simulado não subiu');
}
export const mock = async (p) => (await fetch(BASE + p)).json();

export async function abrirEdge({porta = 9334, pastaFotos} = {}) {
  const edge = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${porta}`, '--no-first-run', '--disable-extensions',
    '--autoplay-policy=no-user-gesture-required', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'edgeqa-'))}`, 'about:blank'],
    {stdio: 'ignore'});
  let ws, id = 0;
  const pend = new Map(), erros = [], pedidos = [];
  for (let i = 0; i < 50 && !ws; i++) {
    try {
      const alvos = await (await fetch(`http://127.0.0.1:${porta}/json`)).json();
      const pagina = alvos.find(t => t.type === 'page');
      if (pagina) ws = new WebSocket(pagina.webSocketDebuggerUrl);
    } catch (_) {}
    if (!ws) await espera(200);
  }
  if (!ws) throw Error('o Edge não abriu');
  await new Promise(r => ws.addEventListener('open', r));
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Page.javascriptDialogOpening') erros.push('DIÁLOGO: ' + m.params.message);
    if (m.method === 'Network.requestWillBeSent') pedidos.push(m.params.request.url);
  });
  const cdp = (method, params = {}) => new Promise(r => { const n = ++id; pend.set(n, r); ws.send(JSON.stringify({id: n, method, params})); });
  // Controles FÍSICOS do PC ficam fora do teste (28/11: um DualShock em uso nesta máquina mexia nos menus do QA e a
  // suíte de menus falhava 15 vezes sem bug nenhum). As suítes que simulam controle trocam o getGamepads por conta
  // própria, depois deste. ECOS_QA_CONTROLE_REAL=1 deixa o controle de verdade entrar (teste manual de propósito).
  if (process.env.ECOS_QA_CONTROLE_REAL !== '1') {
    await cdp('Page.addScriptToEvaluateOnNewDocument', {source:
      `Object.defineProperty(navigator, 'getGamepads', {configurable: true, writable: true, value: () => []});`});
  }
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
  async function foto(nome) {
    const r = await cdp('Page.captureScreenshot', {format: 'png'});
    const caminho = pastaFotos ? join(pastaFotos, nome) : nome;
    if (pastaFotos) mkdirSync(pastaFotos, {recursive: true});
    writeFileSync(caminho, Buffer.from(r.result.data, 'base64'));
    console.log('     foto:', caminho);
    return caminho;
  }
  async function tecla(key, ms = 450) {
    const vk = {ArrowDown: 40, ArrowUp: 38, ArrowLeft: 37, ArrowRight: 39, Enter: 13, Escape: 27}[key];
    for (const type of ['keyDown', 'keyUp']) {
      await cdp('Input.dispatchKeyEvent', {type, key, code: key, windowsVirtualKeyCode: vk});
      await espera(ms);
    }
  }
  await cdp('Runtime.enable'); await cdp('Page.enable'); await cdp('Network.enable');
  await cdp('Page.bringToFront'); await cdp('Emulation.setFocusEmulationEnabled', {enabled: true});
  return {edge, cdp, js, ate, foto, tecla, erros, pedidos, fechar: () => edge.kill()};
}

// Entra com a conta simulada: a volta do Cognito é feita à mão com o state guardado na sessionStorage.
export async function entrarComConta(p) {
  await p.cdp('Page.navigate', {url: BASE + '/'});
  if (!await p.ate(`!document.getElementById('acesso-botoes').hidden`)) return false;
  await p.js(`document.querySelector('[data-entrar=entrar]').click(); true`);
  await espera(500);
  await p.js(`location.assign('/cog/oauth2/authorize?redirect_uri=' + encodeURIComponent(location.origin + '/') +
              '&state=' + JSON.parse(sessionStorage.getItem('ecosOauth')).state); true`);
  if (await p.ate(`!document.getElementById('pais-area').hidden`, 15000)) {
    await p.js(`document.getElementById('pais-confirmar').click(); true`);
  }
  return p.ate(`document.getElementById('acesso').hidden`, 15000);
}

// Espera o jogo baixar e fecha a capa com um toque (como a pessoa faria).
export async function comecarJogo(p) {
  if (!await p.ate(`typeof window.ecosCarregou === 'function' && document.getElementById('jogar').style.display === 'block'`, 120000)) return false;
  await p.js(`document.getElementById('capa').dispatchEvent(new PointerEvent('pointerdown')); true`);
  await espera(3000);
  await p.js(`document.getElementById('tela').focus(); true`);
  return true;
}

export function placar() {
  let falhas = 0;
  const ok = (cond, nome) => { console.log(`${cond ? 'OK  ' : 'FALHA'} ${nome}`); if (!cond) falhas++; };
  return {ok, falhas: () => falhas, erro: () => falhas++};
}
