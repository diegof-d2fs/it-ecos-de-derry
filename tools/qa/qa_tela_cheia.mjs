// QA da tela cheia no Android (v1.2.2, relato do Diego, 03/12): (1) o PRIMEIRO toque já abre a tela cheia; (2) jogando
// com controle fora da tela cheia, aparece o aviso que ensina o caminho, some em tela cheia e o × fecha para sempre.
// Celular Android emulado no Edge headless, servindo o build-web puro (sem a AWS simulada).
// Uso: node tools/qa/qa_tela_cheia.mjs [pasta das fotos]
//      ECOS_QA_URL=https://ecosdederry.click/previa/index.html node tools/qa/qa_tela_cheia.mjs [pasta]   (a prévia)
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { RAIZ, espera, abrirEdge, placar } from './cdp.mjs';

const PORTA = 8773, BASE = `http://127.0.0.1:${PORTA}`;
const REMOTO = process.env.ECOS_QA_URL || '';
const endereco = REMOTO || BASE + '/';
const pasta = process.argv[2];
const {ok, falhas, erro} = placar();
const servidor = REMOTO ? {kill() {}} : spawn('python', ['-m', 'http.server', String(PORTA), '--bind', '127.0.0.1', '--directory', join(RAIZ, 'build-web')], {stdio: 'ignore'});
await espera(1500);
const p = await abrirEdge({porta: 9336, pastaFotos: pasta});

const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const tocar = (type, pontos) => p.cdp('Input.dispatchTouchEvent', {type, touchPoints: pontos.map(([x, y, id]) => ({x, y, id}))});
const toque = async (x, y) => { await tocar('touchStart', [[x, y, 1]]); await espera(80); await tocar('touchEnd', []); await espera(400); };
const emTelaCheia = () => p.js(`!!document.fullscreenElement`);
const aviso = () => p.js(`(() => { const d = document.getElementById('ecosDicaControle'); return d ? d.textContent : ''; })()`);
const sairDaTelaCheia = async () => { await p.js(`document.fullscreenElement ? document.exitFullscreen().then(() => true) : true`); await espera(500); };

try {
  await p.cdp('Emulation.setUserAgentOverride', {userAgent: ANDROID, platform: 'Linux armv8l'});
  await p.cdp('Emulation.setDeviceMetricsOverride', {width: 800, height: 360, deviceScaleFactor: 2, mobile: true,
    screenOrientation: {type: 'landscapePrimary', angle: 90}});
  await p.cdp('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
  await p.cdp('Emulation.setEmulatedMedia', {features: [{name: 'pointer', value: 'coarse'}, {name: 'any-pointer', value: 'coarse'}]});
  // Controle físico simulado (window.__fisicos) e registro de cada pedido de tela cheia: em que evento e se o navegador
  // via um gesto da pessoa naquele instante (navigator.userActivation.isActive). Sem gesto, o Chrome recusa.
  await p.cdp('Page.addScriptToEvaluateOnNewDocument', {source: `window.__fisicos = [];
    Object.defineProperty(navigator, 'getGamepads', {configurable: true, writable: true, value: () => window.__fisicos});
    window.__pedidos = [];
    const original = Element.prototype.requestFullscreen;
    Element.prototype.requestFullscreen = function (...a) {
      window.__pedidos.push({evento: window.event ? window.event.type : '', gesto: navigator.userActivation.isActive});
      return original.apply(this, a);
    };`});
  await p.cdp('Page.navigate', {url: endereco});

  // Versão sem AWS: "Jogar sem conta" por clique de programa (não é gesto: a tela cheia ainda não pode abrir aqui).
  if (await p.ate(`!document.getElementById('acesso').hidden && !document.getElementById('sem-conta').disabled`, 30000)) {
    await p.js(`document.getElementById('sem-conta').click(); true`);
  }
  ok(await p.ate(`typeof window.ecosCarregou === 'function' && document.getElementById('jogar').style.display === 'block'`, 120000),
     'jogo carregou no Android emulado');
  ok(await p.js(`/Android/.test(navigator.userAgent) && matchMedia('(pointer: coarse)').matches`), 'Android com tela de toque');

  // 1. UM toque na capa: começa o jogo e já pede a tela cheia com um gesto válido (ao soltar o dedo).
  await toque(400, 180);
  await espera(800);
  const pedidos = await p.js(`window.__pedidos`);
  console.log('     pedidos de tela cheia no 1º toque:', JSON.stringify(pedidos));
  ok(await p.js(`!!window.ecosJogando`), '1º toque fechou a capa');
  ok(pedidos.some(x => x.gesto), '1º toque: houve pedido de tela cheia COM gesto válido');
  ok(pedidos.some(x => x.gesto && /pointerup|touchend/.test(x.evento)), '1º toque: o pedido válido foi ao soltar o dedo');
  ok(await emTelaCheia(), '1º toque: a página ficou em tela cheia');
  ok(await aviso() === '', 'sem controle: nenhum aviso');

  // 2. Controle conectado, fora da tela cheia: o aviso aparece, sem bloquear o jogo.
  await sairDaTelaCheia();
  ok(!(await emTelaCheia()), 'saiu da tela cheia');
  await espera(800);
  ok(await aviso() === '', 'fora da tela cheia, ainda sem controle: nenhum aviso');
  await p.js(`window.__fisicos = [{id: 'Xbox Wireless Controller', index: 0, connected: true, mapping: 'standard',
    buttons: Array.from({length: 17}, () => ({pressed: false, value: 0})), axes: [0, 0, 0, 0], timestamp: 1}]; true`);
  ok(await p.ate(`!!document.getElementById('ecosDicaControle')`, 3000), 'controle conectado fora da tela cheia: o aviso aparece');
  const texto = await aviso();
  console.log('     aviso:', texto);
  ok(texto.includes('toque uma vez na tela') && texto.includes('Instalar app'), 'o aviso diz o que fazer (tocar ou instalar)');
  ok(!/—/.test(texto), 'aviso sem travessão');
  ok(await p.js(`getComputedStyle(document.getElementById('ecosDicaControle')).pointerEvents !== 'none' &&
     document.getElementById('ecosDicaControle').getBoundingClientRect().height < innerHeight / 4`), 'aviso pequeno, no alto, com ×');
  await p.foto('tela_cheia_aviso_controle.png');

  // 3. Um toque na tela abre a tela cheia e o aviso some sozinho.
  await toque(400, 250);
  ok(await p.ate(`!!document.fullscreenElement`, 3000), 'com controle: um toque abre a tela cheia');
  ok(await p.ate(`!document.getElementById('ecosDicaControle')`, 3000), 'em tela cheia: o aviso some');

  // 4. Saiu de novo: o aviso volta; o × fecha para sempre.
  await sairDaTelaCheia();
  ok(await p.ate(`!!document.getElementById('ecosDicaControle')`, 3000), 'fora da tela cheia de novo: o aviso volta');
  await p.js(`document.querySelector('#ecosDicaControle button').click(); true`);
  await espera(1200);
  ok(await aviso() === '' && await p.js(`localStorage.getItem('ecosDicaControle') === '1'`), 'o × fecha o aviso e lembra');
  await p.foto('tela_cheia_aviso_fechado.png');
} catch (err) { console.log('ERRO', err.message); erro(); }
ok(p.erros.length === 0, 'sem exceções nem diálogos na página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
console.log(falhas() ? `${falhas()} falha(s)` : 'TUDO OK');
p.fechar(); servidor.kill();
process.exit(falhas() ? 1 : 0);
