// QA dos menus por toque (Parte A 1b do plano, 28/11): só com o dedo, do menu inicial ao memory card.
// Serve o build-web puro (sem a AWS simulada). Uso: node tools/qa/qa_menus_toque.mjs [pasta das fotos]
//   ECOS_QA_URL=https://ecosdederry.click/previa/index.html para rodar contra a prévia.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { RAIZ, espera, abrirEdge, placar } from './cdp.mjs';

const PORTA = 8773, BASE = `http://127.0.0.1:${PORTA}`;
const REMOTO = process.env.ECOS_QA_URL || '';
const endereco = (caminho) => REMOTO ? REMOTO + caminho.replace(/^\//, '') : BASE + caminho;
const pasta = process.argv[2];
const {ok, falhas, erro} = placar();
const servidor = REMOTO ? {kill() {}} : spawn('python', ['-m', 'http.server', String(PORTA), '--bind', '127.0.0.1', '--directory', join(RAIZ, 'build-web')], {stdio: 'ignore'});
await espera(1500);
const p = await abrirEdge({porta: 9337, pastaFotos: pasta});

const tocar = (type, pontos) => p.cdp('Input.dispatchTouchEvent', {type, touchPoints: pontos.map(([x, y, id]) => ({x, y, id}))});
const centroDe = (sel) => p.js(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect();
  return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; })()`);
// Coordenada lógica do jogo (640 × 360) → ponto na tela (o canvas usa object-fit: contain).
const naTela = (x, y) => p.js(`(() => { const c = document.getElementById('tela'); const r = c.getBoundingClientRect();
  const e = Math.min(r.width / c.width, r.height / c.height), w = c.width * e, h = c.height * e;
  return [Math.round(r.left + (r.width - w) / 2 + ${x} / 640 * w), Math.round(r.top + (r.height - h) / 2 + ${y} / 360 * h)]; })()`);
let dedo = 50;
async function tocarJogo(x, y, segurar = 400) {   // o jogo roda devagar no headless: o dedo fica um pouco na tela
  const [cx, cy] = await naTela(x, y);
  const id = ++dedo;
  await tocar('touchStart', [[cx, cy, id]]); await espera(segurar); await tocar('touchEnd', []); await espera(900);
}
async function tocarElemento(sel) {
  const [x, y] = await centroDe(sel);
  const id = ++dedo;
  await tocar('touchStart', [[x, y, id]]); await espera(450); await tocar('touchEnd', []); await espera(900);
}
const estado = () => p.js(`({modo: window.ecosModo || '', tela: window.ecosTelaMenu || '', topo: window.ecosCenaTopo || '',
  visivel: window.ecosToque ? window.ecosToque.estado().visivel : false})`);
async function celular() {
  await p.cdp('Emulation.setDeviceMetricsOverride', {width: 667, height: 375, deviceScaleFactor: 2, mobile: true,
    screenOrientation: {type: 'landscapePrimary', angle: 90}});
  await p.cdp('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
  await p.cdp('Emulation.setEmulatedMedia', {features: [{name: 'pointer', value: 'coarse'}, {name: 'any-pointer', value: 'coarse'}]});
}
async function abrir(caminho) {
  await p.cdp('Page.navigate', {url: endereco(caminho)});
  if (await p.ate(`!document.getElementById('acesso').hidden && !document.getElementById('sem-conta').disabled`, 30000)) {
    await p.js(`document.getElementById('sem-conta').click(); true`);
  }
  if (!await p.ate(`typeof window.ecosCarregou === 'function' && document.getElementById('jogar').style.display === 'block'`, 120000)) return false;
  // Fecha a capa tocando num CANTO sem item (28/11): em (300, 180), quando o Edge entregava o toque logo depois de a
  // capa sumir, ele caía em "Itens e efeitos" e a suíte falhava às vezes (num aparelho real o toque fica com a capa).
  await tocar('touchStart', [[12, 12, 1]]); await tocar('touchEnd', []);
  await espera(3500);
  return true;
}
// Centro do item i da grade do menu principal (3 colunas × 4 linhas em {24, 96, 592, 232}, vão 8).
const itemDaGrade = (i) => [24 + (i % 3) * 200 + 96, 96 + Math.floor(i / 3) * 60 + 26];

try {
  await celular();
  // ---- 1. Menu inicial só com o dedo ----
  ok(await abrir('/'), 'jogo carregou (menu inicial)');
  ok(await p.ate(`window.ecosTelaMenu === 'principal' && window.ecosModo === 'toque'`, 15000), 'menu inicial aceita toque (zonas registradas)');
  let e = await estado();
  ok(!e.visivel, 'no menu, sem controle na tela');
  await p.foto('menu_toque_principal.png');

  await tocarJogo(...itemDaGrade(7));   // Opções
  ok((await estado()).tela === 'opcoes', 'tocar em Opções abre Opções');
  await p.foto('menu_toque_opcoes.png');
  await tocarJogo(496, 120);           // ▶ do volume geral (só não pode quebrar nada)
  await tocarJogo(58, 28);             // ‹ Voltar
  ok((await estado()).tela === 'principal', '‹ Voltar volta ao menu inicial');

  await tocarJogo(...itemDaGrade(3));   // Como jogar
  ok((await estado()).tela === 'comojogar', 'tocar em Como jogar abre Como jogar');
  await tocarJogo(615, 180);           // ▶ (página seguinte)
  await p.foto('menu_toque_como_jogar.png');
  await tocarJogo(58, 28);
  ok((await estado()).tela === 'principal', 'volta de Como jogar');

  await tocarJogo(...itemDaGrade(0));   // Novo jogo
  e = await estado();
  if (e.tela === 'confirmar') { await tocarJogo(260, 206); e = await estado(); }   // Sim
  ok(e.tela === 'dificuldade', `Novo jogo leva à dificuldade (${e.tela})`);
  await p.foto('menu_toque_dificuldade.png');
  await tocarJogo(320, 180);           // a carta Normal
  ok(await p.ate(`['historia', 'sala'].includes(window.ecosCenaTopo)`, 15000), 'tocar na carta começa o jogo');
  if ((await estado()).topo === 'historia') {
    await espera(1500);
    e = await estado();
    ok(e.modo === 'toque' && !e.visivel, 'na história: aceita toque, sem controle na tela');
    await p.foto('menu_toque_historia.png');
    await tocarJogo(320, 200);         // tocar avança (não pode quebrar)
    const [px, py] = [640 - 178 + 85, 6 + 22];
    await tocarJogo(px, py, 2200);     // segurar "Segure para pular"
    ok(await p.ate(`window.ecosCenaTopo === 'sala'`, 15000), 'segurar "Segure para pular" pula a história');
  }

  // ---- 2. Pausa e memory card só com o dedo (numa sala da galeria: dá para salvar) ----
  ok(await abrir('/?jogar'), 'jogo carregou direto na sala');
  ok(await p.ate(`window.ecosToque.estado().visivel`, 15000), 'em jogo: controle na tela');
  await espera(3000);
  await tocarElemento('.tb-pausa');
  ok(await p.ate(`window.ecosModo === 'toque'`, 8000), 'pausa aceita toque');
  ok(!(await estado()).visivel, 'na pausa, o controle da tela some');
  await p.foto('menu_toque_pausa.png');
  await tocarJogo(320, 10 + 46 + 44 * 3 + 22);   // Salvar jogo
  ok(await p.ate(`window.ecosCenaTopo === 'cartao'`, 8000), 'tocar em Salvar jogo abre o memory card');
  const X0 = (640 - (5 * 92 + 4 * 10)) / 2, slot = (i) => [X0 + (i % 5) * 102 + 46, 60 + Math.floor(i / 5) * 74 + 32];
  await tocarJogo(...slot(1));          // escolhe o bloco 2
  await tocarJogo(...slot(1));          // toca de novo: "Salvar no bloco 2?"
  await p.foto('menu_toque_cartao_pergunta.png');
  await tocarJogo(180 + 28 + 55, 130 + 52 + 22);   // Sim
  await espera(800);
  await p.foto('menu_toque_cartao_salvo.png');
  ok(await p.js(`(() => { const c = document.getElementById('tela'), g = c.getContext('2d');
       const d = g.getImageData(0, 0, c.width, c.height).data; return d.length > 0; })()`), 'memory card desenhado depois de salvar');
  await tocarJogo(58, 28);              // ‹ Voltar: sai do memory card
  ok(await p.ate(`window.ecosCenaTopo === 'sala'`, 8000), '‹ Voltar sai do memory card');
  await tocarJogo(320, 10 + 46 + 22);   // Continuar
  ok(await p.ate(`window.ecosModo === 'jogo' && window.ecosToque.estado().visivel`, 8000), 'Continuar: de volta ao jogo, com o controle na tela');

  // ---- 3. Segunda leva: inventário, abandonar → resultado → menu, menu do Assistir ----
  await espera(1500);
  await tocarElemento('.tb-itens');
  ok(await p.ate(`window.ecosModo === 'toque'`, 8000), 'inventário aceita toque');
  await tocarJogo(112 + 104 * 4 + 50, 22);   // aba Ficha
  await p.foto('menu_toque_inventario_ficha.png');
  await tocarJogo(112 + 50, 22);             // aba Itens
  await tocarJogo(301, 46 + 44 + 15);        // o 1º item: escolhe
  await tocarJogo(301, 46 + 44 + 15);        // de novo: usa (sem kit: só o aviso)
  await p.foto('menu_toque_inventario_itens.png');
  await tocarJogo(58, 28);                   // ‹ Voltar
  ok(await p.ate(`window.ecosModo === 'jogo' && window.ecosToque.estado().visivel`, 8000), 'inventário fecha pelo ‹ Voltar');

  await tocarElemento('.tb-pausa');
  ok(await p.ate(`window.ecosModo === 'toque'`, 8000), 'pausa de novo');
  await tocarJogo(320, 10 + 46 + 44 * 4 + 22);   // Abandonar a tentativa
  await tocarJogo(180 + 120 + 16 + 52 - 60, 120 + 44 + 22);   // Sim (cx = 200: zona {216, 164, 104, 44})
  ok(await p.ate(`window.ecosModo === 'toque' && window.ecosCena === 'jogo'`, 8000), 'resultado da tentativa aceita toque');
  await espera(1200);
  await p.foto('menu_toque_resultado.png');
  await tocarJogo(58, 23);                   // ‹ Menu
  ok(await p.ate(`window.ecosTelaMenu === 'principal' && window.ecosCena === 'menu'`, 10000), 'resultado: ‹ Menu volta ao menu inicial');

  await tocarJogo(...itemDaGrade(2));       // Assistir o computador jogar
  ok((await estado()).tela === 'dificuldade', 'Assistir leva à dificuldade');
  await tocarJogo(320, 180);
  ok(await p.ate(`window.ecosCenaTopo === 'sala' && window.ecosToque.estado().visivel`, 20000), 'o computador começa a jogar');
  // O cartão do bioma aparece no começo (aceita toque: tocar pula). Espera o jogo de verdade, com o controle na tela.
  await espera(4000);
  ok(await p.ate(`window.ecosModo === 'jogo' && window.ecosToque.estado().visivel`, 15000), 'cartão do bioma passou');
  await tocarElemento('.tb-pausa');
  ok(await p.ate(`window.ecosModo === 'toque'`, 8000), 'menu do Assistir aceita toque');
  await p.foto('menu_toque_assistir.png');
  await tocarJogo(320, 70 + 52 + 44 * 2 + 22);   // Voltar ao menu
  ok(await p.ate(`window.ecosCena === 'menu'`, 10000), 'Assistir: Voltar ao menu pelo toque');
} catch (err) { console.log('ERRO', err.message); erro(); }
ok(p.erros.length === 0, 'sem exceções nem diálogos na página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
console.log(falhas() ? `${falhas()} falha(s)` : 'TUDO OK');
p.fechar(); servidor.kill();
process.exit(falhas() ? 1 : 0);
