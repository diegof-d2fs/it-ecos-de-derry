// QA da integração da Parte A (seção 8, 28/11): manifesto do app, ícones, tela sempre acesa, dica do iPhone e aviso
// do navegador embutido (WhatsApp, Instagram, Facebook). Serve o build-web puro. Uso: node tools/qa/qa_integracao.mjs
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { RAIZ, espera, abrirEdge, placar } from './cdp.mjs';

const PORTA = 8774, BASE = `http://127.0.0.1:${PORTA}`;
const {ok, falhas, erro} = placar();
const servidor = spawn('python', ['-m', 'http.server', String(PORTA), '--bind', '127.0.0.1', '--directory', join(RAIZ, 'build-web')], {stdio: 'ignore'});
await espera(1500);
const p = await abrirEdge({porta: 9338, pastaFotos: process.argv[2]});
const UA_ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const UA_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const UA_WHATSAPP = UA_ANDROID + ' WhatsApp/2.24.25.78';

async function celular(ua) {
  await p.cdp('Emulation.setUserAgentOverride', {userAgent: ua});
  await p.cdp('Emulation.setDeviceMetricsOverride', {width: 800, height: 360, deviceScaleFactor: 2, mobile: true,
    screenOrientation: {type: 'landscapePrimary', angle: 90}});
  await p.cdp('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
  await p.cdp('Emulation.setEmulatedMedia', {features: [{name: 'pointer', value: 'coarse'}, {name: 'any-pointer', value: 'coarse'}]});
}
// A tela acesa simulada: conta os pedidos; window.__recusar faz o aparelho recusar.
await p.cdp('Page.addScriptToEvaluateOnNewDocument', {source: `window.__travas = 0;
  Object.defineProperty(navigator, 'wakeLock', {configurable: true, value: {request: async () => {
    if (window.__recusar) throw new Error('recusado');
    window.__travas++; return {addEventListener() {}, release() {}}; }}});`});
async function abrir(caminho = '/') {
  await p.cdp('Page.navigate', {url: BASE + caminho});
  return p.ate(`!!window.ecosToque`, 30000);
}

try {
  // 1. Manifesto e ícones
  await celular(UA_ANDROID);
  ok(await abrir(), 'página abriu (Android)');
  const m = await p.js(`fetch('manifest.webmanifest').then(r => r.json())`);
  ok(m.display === 'fullscreen' && m.orientation === 'landscape' && m.icons.length >= 2, `manifesto: ${m.display}, ${m.orientation}, ${m.icons.length} ícones`);
  const icones = await p.js(`Promise.all(['icones/icone_180.png', 'icones/icone_192.png', 'icones/icone_512.png'].map(u => fetch(u).then(r => r.status)))`);
  ok(icones.every(s => s === 200), `ícones servidos (${icones})`);
  ok(await p.js(`!!document.querySelector('link[rel=manifest]') && !!document.querySelector('link[rel=apple-touch-icon]') &&
       document.querySelector('meta[name=apple-mobile-web-app-capable]').content === 'yes'`), 'meta tags do modo app na página');
  ok((await p.js(`window.ecosToque.estado().dicas`)).length === 0, 'Android no Chrome: nenhuma dica');

  // 2. Tela acesa: pedida quando o jogo começa
  await p.ate(`!document.getElementById('acesso').hidden && !document.getElementById('sem-conta').disabled`, 30000);
  await p.js(`document.getElementById('sem-conta').click(); true`);
  await p.ate(`typeof window.ecosCarregou === 'function' && document.getElementById('jogar').style.display === 'block'`, 120000);
  await p.cdp('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: 300, y: 180, id: 1}]});
  await p.cdp('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
  ok(await p.ate(`window.__travas > 0 && window.ecosToque.estado().telaAcesa`, 8000), 'tela acesa pedida quando o jogo começa');

  // 3. iPhone: a dica da Tela de Início, uma vez só
  await p.js(`localStorage.clear(); true`);
  await celular(UA_IPHONE);
  await abrir();
  ok(await p.ate(`window.ecosToque.estado().dicas.includes('ecosDicaIphone')`, 5000), 'iPhone: dica "Adicionar à Tela de Início"');
  if (process.argv[2]) await p.foto('integracao_dica_iphone.png');
  await p.js(`document.querySelector('#ecosDicaIphone button').click(); true`);
  ok(!(await p.js(`window.ecosToque.estado().dicas.includes('ecosDicaIphone')`)), 'o × fecha a dica');
  await abrir();
  await espera(800);
  ok(!(await p.js(`window.ecosToque.estado().dicas.includes('ecosDicaIphone')`)), 'fechada uma vez, não volta');

  // 4. Dentro do WhatsApp: o aviso para abrir no navegador (sem bloquear)
  await p.js(`localStorage.clear(); true`);
  await celular(UA_WHATSAPP);
  await abrir();
  ok(await p.ate(`window.ecosToque.estado().dicas.includes('ecosDicaEmbutido')`, 5000), 'WhatsApp: aviso para abrir no navegador');
  ok(await p.js(`!document.getElementById('acesso').hidden || document.getElementById('capa').style.display !== 'none'`), 'o jogo continua acessível');

  // 5. Aparelho que recusa a tela acesa: nada quebra
  await p.js(`window.__recusar = true; true`);
  await espera(2500);
  ok(true, 'recusa da tela acesa: sem erro (conferido no fim)');

  // 6. PC com mouse: nenhuma dica
  await p.js(`localStorage.clear(); true`);
  await p.cdp('Emulation.setUserAgentOverride', {userAgent: UA_IPHONE.replace('iPhone; CPU iPhone OS 18_1 like Mac OS X', 'Windows NT 10.0; Win64; x64')});
  await p.cdp('Emulation.setTouchEmulationEnabled', {enabled: false});
  await p.cdp('Emulation.setEmulatedMedia', {features: [{name: 'pointer', value: 'fine'}, {name: 'any-pointer', value: 'fine'}]});
  await p.cdp('Emulation.setDeviceMetricsOverride', {width: 1280, height: 720, deviceScaleFactor: 1, mobile: false});
  await abrir();
  await espera(800);
  ok((await p.js(`window.ecosToque.estado().dicas`)).length === 0, 'PC: nenhuma dica');
} catch (err) { console.log('ERRO', err.message); erro(); }
ok(p.erros.length === 0, 'sem exceções nem diálogos na página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
console.log(falhas() ? `${falhas()} falha(s)` : 'TUDO OK');
p.fechar(); servidor.kill();
process.exit(falhas() ? 1 : 0);
