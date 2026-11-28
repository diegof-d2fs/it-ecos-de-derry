// QA do mapa (Parte G, 28/11): abre pelo botão Mapa do toque, troca as três abas tocando e volta ao jogo, com fotos.
// Serve o build-web puro (?jogar começa na sala). Uso: node tools/qa/qa_mapa.mjs [pasta das fotos]
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { RAIZ, espera, abrirEdge, placar } from './cdp.mjs';

const PORTA = 8775, BASE = `http://127.0.0.1:${PORTA}`;
const {ok, falhas, erro} = placar();
const servidor = spawn('python', ['-m', 'http.server', String(PORTA), '--bind', '127.0.0.1', '--directory', join(RAIZ, 'build-web')], {stdio: 'ignore'});
await espera(1500);
const p = await abrirEdge({porta: 9339, pastaFotos: process.argv[2]});
const tocar = (type, pontos) => p.cdp('Input.dispatchTouchEvent', {type, touchPoints: pontos.map(([x, y, id]) => ({x, y, id}))});
const naTela = (x, y) => p.js(`(() => { const c = document.getElementById('tela'); const r = c.getBoundingClientRect();
  const e = Math.min(r.width / c.width, r.height / c.height), w = c.width * e, h = c.height * e;
  return [Math.round(r.left + (r.width - w) / 2 + ${x} / 640 * w), Math.round(r.top + (r.height - h) / 2 + ${y} / 360 * h)]; })()`);
let dedo = 70;
async function tocarEm(x, y) { const id = ++dedo; await tocar('touchStart', [[x, y, id]]); await espera(450); await tocar('touchEnd', []); await espera(900); }
const tocarJogo = async (x, y) => tocarEm(...await naTela(x, y));
const centroDe = (sel) => p.js(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect();
  return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; })()`);
const foto = async (nome) => { if (process.argv[2]) await p.foto(nome); };

try {
  await p.cdp('Emulation.setDeviceMetricsOverride', {width: 667, height: 375, deviceScaleFactor: 2, mobile: true,
    screenOrientation: {type: 'landscapePrimary', angle: 90}});
  await p.cdp('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
  await p.cdp('Emulation.setEmulatedMedia', {features: [{name: 'pointer', value: 'coarse'}]});
  await p.cdp('Page.navigate', {url: BASE + '/?jogar'});
  if (await p.ate(`!document.getElementById('acesso').hidden && !document.getElementById('sem-conta').disabled`, 30000))
    await p.js(`document.getElementById('sem-conta').click(); true`);
  ok(await p.ate(`typeof window.ecosCarregou === 'function' && document.getElementById('jogar').style.display === 'block'`, 120000), 'jogo carregou');
  await tocar('touchStart', [[300, 180, 1]]); await tocar('touchEnd', []);
  await espera(4000);
  ok(await p.ate(`window.ecosModo === 'jogo' && window.ecosToque.estado().visivel`, 20000), 'em jogo, com o controle na tela');
  await espera(1500);
  await foto('jogo_botao_mapa.png');
  await tocarEm(...await centroDe('.tb-mapa'));
  ok(await p.ate(`window.ecosModo === 'toque'`, 8000), 'o botão Mapa abre o mapa (aceita toque)');
  await espera(800);
  await foto('mapa_bioma.png');
  await tocarJogo(320 - 186 + 60, 20);   // aba Derry
  await espera(600);
  await foto('mapa_derry.png');
  await tocarJogo(320 - 186 + 124 * 2 + 60, 20);   // aba Esta sala
  await espera(600);
  await foto('mapa_sala.png');
  await tocarJogo(58, 28);   // ‹ Voltar
  ok(await p.ate(`window.ecosModo === 'jogo' && window.ecosToque.estado().visivel`, 8000), '‹ Voltar fecha o mapa e volta ao jogo');
} catch (err) { console.log('ERRO', err.message); erro(); }
ok(p.erros.length === 0, 'sem exceções nem diálogos na página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
console.log(falhas() ? `${falhas()} falha(s)` : 'TUDO OK');
p.fechar(); servidor.kill();
process.exit(falhas() ? 1 : 0);
