// QA do controle na tela (Parte A do plano, prova de conceito, 28/11): celular emulado no Edge headless.
// Serve o build-web puro (sem a AWS simulada): sem config.json, a URL ?jogar começa direto na sala.
// Uso: node tools/qa/qa_toque.mjs [pasta das fotos]
//      ECOS_QA_URL=https://ecosdederry.click/previa/index.html node tools/qa/qa_toque.mjs [pasta]   (a prévia na AWS)
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { RAIZ, espera, abrirEdge, placar } from './cdp.mjs';

const PORTA = 8772, BASE = `http://127.0.0.1:${PORTA}`;
const REMOTO = process.env.ECOS_QA_URL || '';   // a prévia na AWS: sem servidor local
const endereco = (caminho) => REMOTO ? REMOTO + caminho.replace(/^\//, '') : BASE + caminho;
const pasta = process.argv[2];
const {ok, falhas, erro} = placar();
const servidor = REMOTO ? {kill() {}} : spawn('python', ['-m', 'http.server', String(PORTA), '--bind', '127.0.0.1', '--directory', join(RAIZ, 'build-web')], {stdio: 'ignore'});
await espera(1500);
const p = await abrirEdge({porta: 9335, pastaFotos: pasta});

const estado = () => p.js('window.ecosToque.estado()');
// Toques (Input.dispatchTouchEvent): cada dedo com o seu id.
const tocar = (type, pontos) => p.cdp('Input.dispatchTouchEvent', {type, touchPoints: pontos.map(([x, y, id]) => ({x, y, id}))});
const centroDe = (sel) => p.js(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect();
  return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; })()`);
// "Assinatura" do canvas (média de brilho em blocos): muda muito quando a câmera anda com o Bill.
const assinatura = () => p.js(`(() => { const c = document.getElementById('tela'); const g = c.getContext('2d');
  const d = g.getImageData(0, 0, c.width, c.height).data; const v = []; const bw = Math.floor(c.width / 8), bh = Math.floor(c.height / 6);
  for (let by = 0; by < 6; by++) for (let bx = 0; bx < 8; bx++) { let s = 0, n = 0;
    for (let y = by * bh; y < (by + 1) * bh; y += 4) for (let x = bx * bw; x < (bx + 1) * bw; x += 4) { const i = (y * c.width + x) * 4; s += d[i] + d[i + 1] + d[i + 2]; n++; }
    v.push(s / n); } return v; })()`);
const distancia = (a, b) => a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0) / a.length;

async function celular(largura, altura) {
  await p.cdp('Emulation.setDeviceMetricsOverride', {width: largura, height: altura, deviceScaleFactor: 2, mobile: true,
    screenOrientation: {type: 'landscapePrimary', angle: 90}});
  await p.cdp('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
  await p.cdp('Emulation.setEmulatedMedia', {features: [{name: 'pointer', value: 'coarse'}, {name: 'any-pointer', value: 'coarse'}]});
}
// Controle físico simulado: o navigator.getGamepads "original" (antes do toque.js) devolve window.__fisicos.
await p.cdp('Page.addScriptToEvaluateOnNewDocument', {source: `window.__fisicos = [];
  Object.defineProperty(navigator, 'getGamepads', {configurable: true, writable: true, value: () => window.__fisicos});`});

async function abrir(caminho) {
  await p.cdp('Page.navigate', {url: endereco(caminho)});
  // Versão local (sem AWS): a tela de acesso pede "Jogar sem conta" (convidado).
  if (await p.ate(`!document.getElementById('acesso').hidden && !document.getElementById('sem-conta').disabled`, 30000)) {
    const [x, y] = await centroDe('#sem-conta');
    await tocar('touchStart', [[x, y, 9]]); await tocar('touchEnd', []);
    await p.js(`document.getElementById('sem-conta').click(); true`);
  }
  if (!await p.ate(`typeof window.ecosCarregou === 'function' && document.getElementById('jogar').style.display === 'block'`, 120000)) return false;
  await tocar('touchStart', [[300, 180, 1]]); await tocar('touchEnd', []);
  await espera(3000);
  return true;
}

try {
  await celular(667, 375);
  ok(await p.js(`matchMedia('(pointer: coarse)').matches`), 'celular emulado: pointer coarse');

  // 1. Menu inicial: o controle na tela fica escondido (navegação por toque direto, seção 5).
  ok(await abrir('/'), 'jogo carregou (menu)');
  let e = await estado();
  ok(e.cena === 'menu' && !e.visivel, `no menu o controle fica escondido (cena=${e.cena}, visivel=${e.visivel})`);
  await p.foto('toque_menu_667.png');

  // 2. Em jogo: aparece.
  ok(await abrir('/?jogar'), 'jogo carregou direto na sala');
  ok(await p.ate(`window.ecosToque.estado().visivel`, 15000), 'em jogo, no toque, sem controle: o controle aparece');
  await espera(4000);   // o Bill acorda na sala
  await p.foto('toque_jogo_667.png');

  // 3. Analógico: em repouso fica à vista (Diego, 28/11); arrastar na metade esquerda move o Bill (a câmera anda).
  ok((await estado()).analogicoEmRepouso, 'sem dedo: o analógico em repouso fica à vista');
  const parado1 = await assinatura(); await espera(1500); const parado2 = await assinatura();
  const ruido = distancia(parado1, parado2);
  await tocar('touchStart', [[150, 250, 1]]);
  for (let k = 1; k <= 6; k++) { await tocar('touchMove', [[150 + k * 12, 250, 1]]); await espera(60); }
  e = await estado();
  ok(e.eixos[0] > 0.5 && Math.abs(e.eixos[1]) < 0.3, `analógico para a direita: eixos ${e.eixos.map(v => v.toFixed(2))}`);
  // A curva do dedo (28/11): meio raio já é velocidade máxima; dedo apoiado (bem perto do centro) não anda.
  const curva = await p.js(`[window.ecosCurvaDoDedo(0.5, 0)[0], window.ecosCurvaDoDedo(0.3, 0)[0], window.ecosCurvaDoDedo(0.1, 0)[0],
                            Math.hypot(...window.ecosCurvaDoDedo(0.4, 0.4))]`);
  ok(curva[0] === 1 && curva[1] > 0.6 && curva[1] < 1 && curva[2] === 0 && curva[3] === 1,
     `curva do dedo: meio raio = ${curva[0]}, 30% = ${curva[1].toFixed(2)}, 10% = ${curva[2]}, diagonal = ${curva[3].toFixed(2)}`);
  await espera(1800);
  const andando = await assinatura();
  const mudou = distancia(parado2, andando);
  ok(mudou > ruido * 3 + 1, `o Bill andou com o analógico (mudança ${mudou.toFixed(1)} × ruído parado ${ruido.toFixed(1)})`);
  // 4. Dois dedos: andar e atacar ao mesmo tempo.
  const [xX, yX] = await centroDe('.tb-x');
  await tocar('touchMove', [[222, 250, 1], [xX, yX, 2]]);
  await espera(200);
  e = await estado();
  ok(e.apertados.includes(2) && e.eixos[0] > 0.5, `andar e atacar juntos (apertados ${e.apertados}, eixo x ${e.eixos[0].toFixed(2)})`);
  e = await estado();
  ok(e.analogicoSobODedo && !e.analogicoEmRepouso, 'com o dedo: o analógico sob o dedo, o de repouso some');
  await p.foto('toque_analogico_e_X_667.png');   // os dois dedos na tela: o analógico e o X aceso
  await tocar('touchEnd', []);
  await espera(300);
  e = await estado();
  ok(e.apertados.length === 0 && e.eixos[0] === 0, 'soltar os dedos solta tudo');
  await espera(400);
  ok((await estado()).analogicoEmRepouso, 'soltou: o analógico volta ao lugar fixo');

  // 5. Dedo que escorrega do A para o B: solta o A e aperta o B.
  const [xA, yA] = await centroDe('.tb-a'), [xB, yB] = await centroDe('.tb-b');
  await tocar('touchStart', [[xA, yA, 3]]); await espera(150);
  ok((await estado()).apertados.join() === '0', 'A apertado');
  await tocar('touchMove', [[Math.round((xA + xB) / 2), Math.round((yA + yB) / 2), 3]]); await tocar('touchMove', [[xB, yB, 3]]); await espera(150);
  ok((await estado()).apertados.join() === '1', 'dedo escorregou para o B: só o B apertado');
  await tocar('touchEnd', []); await espera(150);

  // 6. Sem botão de Mapa nem de Ficha (Diego, 28/11: o jogo não tem mapa; a Ficha fica na Pausa).
  e = await estado();
  ok(e.mapa && !(await p.js(`!!document.querySelector('.tb-ficha')`)), 'botão Mapa de volta (o mapa existe), sem Ficha');

  // 7. Controle físico conectado: some na hora; desconectado: volta.
  await p.js(`window.__fisicos = [{id: 'Xbox Wireless Controller', index: 0, connected: true, mapping: 'standard', timestamp: 1,
    axes: [0,0,0,0], buttons: Array.from({length: 17}, () => ({pressed: false, touched: false, value: 0}))}];
    window.dispatchEvent(new Event('gamepadconnected')); true`);
  await espera(400);
  ok(!(await estado()).visivel, 'controle físico conectado: o da tela some');
  await p.js(`window.__fisicos = []; window.dispatchEvent(new Event('gamepaddisconnected')); true`);
  await espera(400);
  ok((await estado()).visivel, 'controle físico desconectado: o da tela volta');

  // 8. Painel HTML aberto: escondido.
  await p.js(`window.ecosAcesso.abrirFeedback(); true`); await espera(400);
  ok(!(await estado()).visivel, 'painel aberto (feedback): escondido');
  await p.js(`document.getElementById('feedback-fechar').click(); true`); await espera(400);
  ok((await estado()).visivel, 'painel fechado: volta');

  // 9. Tecla física (tablet com teclado): esconde até o próximo toque.
  await p.cdp('Input.dispatchKeyEvent', {type: 'keyDown', key: 'a', code: 'KeyA'}); await p.cdp('Input.dispatchKeyEvent', {type: 'keyUp', key: 'a', code: 'KeyA'});
  await espera(400);
  ok(!(await estado()).visivel, 'tecla física: escondido');
  await tocar('touchStart', [[150, 300, 5]]); await tocar('touchEnd', []); await espera(400);
  ok((await estado()).visivel, 'tocou na tela: volta');

  // 10. Esconder à mão (×) e mostrar de novo (🎮).
  const [xE, yE] = await centroDe('#toque-esconder');
  await tocar('touchStart', [[xE, yE, 6]]); await tocar('touchEnd', []); await espera(400);
  e = await estado();
  ok(e.visivel && e.soAnalogico && !e.botoesVisiveis && e.analogicoEmRepouso && await p.js(`!document.getElementById('toque-mostrar').hidden`),
     'esconder (×): somem só os botões; o analógico fica, com o botão para mostrar');
  await p.foto('toque_so_analogico_667.png');
  await tocar('touchStart', [[150, 250, 10]]);
  for (let k = 1; k <= 5; k++) { await tocar('touchMove', [[150, 250 - k * 14, 10]]); await espera(60); }
  ok((await estado()).eixos[1] < -0.5, 'só com o analógico, ainda dá para andar');
  await tocar('touchEnd', []); await espera(300);
  const [xM, yM] = await centroDe('#toque-mostrar');
  await tocar('touchStart', [[xM, yM, 7]]); await tocar('touchEnd', []); await espera(400);
  e = await estado();
  ok(e.visivel && !e.soAnalogico && e.botoesVisiveis, 'mostrar de novo: os botões voltam');

  // 10b. O caso do Diego (28/11): Pausa → Salvar jogo abre o memory card; o controle NÃO pode sumir ali.
  const tap = async (sel, id) => { const [x, y] = await centroDe(sel); await tocar('touchStart', [[x, y, id]]); await espera(450); await tocar('touchEnd', []); await espera(450); };
  const naTela = async () => (await estado()).botoesNaTela.slice().sort().join(',');
  ok(await naTela() === 'a,b,itens,lb,mapa,pausa,rb,x,y', `em jogo: todos os botões (${await naTela()})`);
  await tap('.tb-pausa', 11);
  // Desde a 1ª leva dos menus por toque (28/11), a pausa aceita o dedo: o controle da tela some nela (regra do Diego:
  // "pode sumir em qualquer menu, desde que os botões aceitem o dedo"). O caminho Pausa → memory card só com o dedo
  // está em qa_menus_toque.mjs.
  ok(await p.ate(`window.ecosToque.estado().modo !== undefined && window.ecosModo === 'toque'`, 5000), 'pausa: aceita toque');
  ok(!(await estado()).visivel, 'pausa: o controle da tela some');
  await p.foto('toque_pausa_667.png');
  const [cx, cy] = await p.js(`(() => { const c = document.getElementById('tela'); const r = c.getBoundingClientRect();
    const k = Math.min(r.width / c.width, r.height / c.height), w = c.width * k, h = c.height * k;
    return [Math.round(r.left + (r.width - w) / 2 + 320 / 640 * w), Math.round(r.top + (r.height - h) / 2 + 78 / 360 * h)]; })()`);
  await tocar('touchStart', [[cx, cy, 40]]); await espera(450); await tocar('touchEnd', []); await espera(900);   // Continuar
  e = await estado();
  ok(e.visivel && e.modo === 'jogo' && await naTela() === 'a,b,itens,lb,mapa,pausa,rb,x,y' && e.rotulos.a === 'Dash',
     `de volta ao jogo: todos os botões e A "Dash" (${await naTela()})`);
  // Botões escondidos com o × e uma pausa aberta: o A e o B aparecem mesmo assim (ninguém fica preso).
  await tap('#toque-esconder', 30);
  ok(await naTela() === '', 'só analógico em jogo');
  await tap('#toque-zona', 31);   // (um toque no analógico não faz nada além de andar)
  await p.js(`window.ecosModo = 'menu'; true`); await espera(400);
  ok(await naTela() === 'a,b', 'escondido à mão + menu: A e B aparecem');
  await p.js(`window.ecosModo = 'jogo'; true`); await espera(400);
  await tap('#toque-mostrar', 32);
  ok(await naTela() === 'a,b,itens,lb,mapa,pausa,rb,x,y', 'mostrar de novo');

  // 11. Tela cheia recusada pelo navegador: nada quebra.
  await p.js(`Element.prototype.requestFullscreen = () => Promise.reject(new Error('recusado')); true`);
  await tocar('touchStart', [[150, 300, 8]]); await tocar('touchEnd', []); await espera(500);
  ok(true, 'tela cheia recusada: sem erro (conferido no fim)');

  // 12. Os 6 tamanhos de tela da seção 11, com foto de cada um.
  for (const [w, h, nome] of [[667, 375, 'iphone_se'], [932, 430, 'iphone_15_pro_max'], [800, 360, 'android_pequeno'],
                              [915, 412, 'android_grande'], [1180, 820, 'ipad'], [1280, 800, 'tablet_android']]) {
    await celular(w, h); await espera(1500);
    const t = await p.js(`(() => { const r = document.querySelector('.tb-a').getBoundingClientRect(); return [r.width, r.height]; })()`);
    ok(t[0] >= 44 && t[0] <= 80, `${nome} (${w}×${h}): botão A com ${Math.round(t[0])} px (entre 44 e 80)`);
    if (nome.startsWith('iphone')) {   // barra do Chrome do iPhone fora da tela cheia (teste do Diego, 28/11): 60 px a menos à vista
      const caber = await p.js(`(() => { const H = innerHeight - 60;
        Object.defineProperty(visualViewport, 'height', {get: () => H, configurable: true});
        dispatchEvent(new Event('resize'));
        const a = document.querySelector('.tb-a').getBoundingClientRect(), c = document.getElementById('tela').getBoundingClientRect();
        const r = [Math.round(a.bottom), Math.round(c.height), H];
        delete visualViewport.height; dispatchEvent(new Event('resize'));
        return r; })()`);
      ok(caber[0] <= caber[2] && caber[1] === caber[2],
         `${nome}: com a barra do navegador, o A (base ${caber[0]}) e o jogo (${caber[1]}) cabem nos ${caber[2]} px à vista`);
    }
    await p.foto(`toque_${nome}.png`);
  }

  // 13. PC (mouse, pointer fine): nunca aparece.
  await p.cdp('Emulation.setTouchEmulationEnabled', {enabled: false});
  await p.cdp('Emulation.setEmulatedMedia', {features: [{name: 'pointer', value: 'fine'}, {name: 'any-pointer', value: 'fine'}]});
  await p.cdp('Emulation.setDeviceMetricsOverride', {width: 1280, height: 720, deviceScaleFactor: 1, mobile: false});
  await espera(600);
  ok(!(await estado()).visivel, 'PC com mouse: o controle da tela não aparece');
} catch (err) { console.log('ERRO', err.message); erro(); }
ok(p.erros.length === 0, 'sem exceções nem diálogos na página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
console.log(falhas() ? `${falhas()} falha(s)` : 'TUDO OK');
p.fechar(); servidor.kill();
process.exit(falhas() ? 1 : 0);
