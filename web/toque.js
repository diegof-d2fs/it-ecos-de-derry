// Controle virtual na tela (celular e tablet) e tela cheia. Só web: o .exe não tem nada disto.
// Plano: docs/PLANO-proxima-versao.md, Parte A (seções 4 a 8), aprovado pelo Diego em 28/11/2026.
//
// Como funciona: o jogo (C++) já lê controles pela Gamepad API (navigator.getGamepads). Este módulo cria um
// controle VIRTUAL no formato "standard" do Xbox e embrulha o navigator.getGamepads para incluí-lo quando estiver
// visível. Nenhuma lógica de jogo muda: o jogo vê um controle Xbox, e as dicas na tela ("X atacar", "A dash")
// batem com as letras dos botões virtuais.
//
// O analógico é o nipplejs v1.0.4 (web/vendor, MIT): modo "dynamic", nasce onde o dedo encosta na metade
// esquerda da tela. Os botões são nossos (Pointer Events, multitoque, dedo que escorrega troca de botão).
//
// Quando aparece (seção 5 do plano): tela de toque (pointer: coarse) + sem controle físico + jogo em andamento
// (o C++ avisa por window.ecosCena) + nenhum painel HTML aberto (window.ecosJogando) + não escondido à mão +
// nenhuma tecla física apertada desde o último toque.
(() => {
  'use strict';
  const toque = matchMedia('(pointer: coarse)');
  const original = navigator.getGamepads ? navigator.getGamepads.bind(navigator) : () => [];

  // ---------- o controle virtual ("standard": 17 botões, 4 eixos) ----------
  const botoes = Array.from({length: 17}, () => ({pressed: false, touched: false, value: 0}));
  const virtual = {
    id: 'Ecos Toque (Xbox)', index: 0, connected: true, mapping: 'standard', timestamp: 0,
    axes: [0, 0, 0, 0], buttons: botoes, vibrationActuator: null,
  };
  const segurando = new Map();   // índice do botão → quantos dedos o seguram (Ficha = 6 + 12 juntos)
  function apertar(indices, sim) {
    for (const i of indices) {
      const n = Math.max(0, (segurando.get(i) || 0) + (sim ? 1 : -1));
      segurando.set(i, n);
      botoes[i] = {pressed: n > 0, touched: n > 0, value: n > 0 ? 1 : 0};
    }
    virtual.timestamp = performance.now();
  }
  function soltarTudo() {
    segurando.clear();
    for (let i = 0; i < botoes.length; i++) botoes[i] = {pressed: false, touched: false, value: 0};
    virtual.axes = [0, 0, 0, 0];
    virtual.timestamp = performance.now();
    for (const el of document.querySelectorAll('.tbtn.apertado')) el.classList.remove('apertado');
    dedos.clear();
  }

  const fisicos = () => [...(original() || [])].filter(g => g && g.connected && !/^Ecos Toque/.test(g.id || ''));
  let ativo = false;
  navigator.getGamepads = () => {
    const lista = [...(original() || [])];
    if (!ativo) return lista;
    virtual.index = lista.length;
    return [...lista, virtual];
  };

  // ---------- regras de aparecer e sumir ----------
  let escondidoAMao = localStorage.getItem('ecosToqueEscondido') === '1';
  let tecladoFisico = false;   // apertou tecla de verdade: esconde até o próximo toque
  let raiz = null;
  function deveMostrar() {
    return toque.matches && window.ecosCena === 'jogo' && !!window.ecosJogando && fisicos().length === 0 && !tecladoFisico &&
      window.ecosModo !== 'toque';   // a tela aceita o dedo: o controle some (Diego, 28/11)
  }
  function atualizar() {
    if (!raiz) return;
    const mostrar = deveMostrar();
    if (mostrar !== ativo) {
      ativo = mostrar;
      if (!ativo) soltarTudo();
    }
    raiz.hidden = !mostrar;
    aplicarModo();
    avisoTelaCheiaComControle();
    // Escondido à mão (Diego, 28/11): somem só os botões; o analógico fica, para andar pelo cenário com a tela limpa.
    // Só no jogo: num menu o A e o B sempre aparecem (sem eles a pessoa ficaria presa).
    raiz.classList.toggle('so-analogico', escondidoAMao && modoAtual() === 'jogo');
    // O botão de mostrar de novo: em jogo, no toque, sem controle físico, quando a pessoa escondeu.
    const reabrir = document.getElementById('toque-mostrar');
    if (reabrir) reabrir.hidden = !(toque.matches && window.ecosCena === 'jogo' && !!window.ecosJogando &&
      fisicos().length === 0 && escondidoAMao);
  }

  // ---------- curva de resposta do analógico (Diego, 28/11: "às vezes fica lento andando para os lados") ----------
  // O jogo aplica uma zona morta de 25% feita para controle FÍSICO (folga mecânica) e reescala o resto: com o polegar a
  // meio caminho da borda (0,54), o Bill andava a 39% da velocidade. No toque ninguém empurra até a borda. A curva: até
  // 12% do raio, parado (dedo apoiado); depois sobe e, a partir da METADE do raio, é velocidade máxima. O valor enviado já
  // compensa a zona morta do jogo (0,25 + 0,75 × velocidade), então a velocidade final é exatamente a da curva.
  const ZONA_MORTA_JOGO = 0.25, PARADO_ATE = 0.12, CHEIO_EM = 0.5;
  function curvaDoDedo(x, y) {
    const f = Math.min(1, Math.hypot(x, y));
    if (f <= PARADO_ATE) return [0, 0];
    const velocidade = Math.min(1, (f - PARADO_ATE) / (CHEIO_EM - PARADO_ATE));
    const saida = velocidade >= 1 ? 1 : ZONA_MORTA_JOGO + (1 - ZONA_MORTA_JOGO) * velocidade;
    return [x / f * saida, y / f * saida];
  }
  window.ecosCurvaDoDedo = curvaDoDedo;   // para o QA

  // ---------- o modo da tela (Diego, 28/11): só os botões que aquela tela usa ----------
  // jogo: todos; menu: A Confirmar e B Voltar; cartao (memory card): também RB Apagar; historia: A Avançar e B Pular.
  // As letras ficam no mesmo lugar (memória do polegar); muda o que aparece e o nome da ação.
  const MODOS = {
    jogo: null,
    menu: {a: 'Confirmar', b: 'Voltar'},
    cartao: {a: 'Confirmar', b: 'Voltar', rb: 'Apagar'},
    historia: {a: 'Avançar', b: 'Pular'},
  };
  const modoAtual = () => (MODOS[window.ecosModo] !== undefined ? window.ecosModo : 'jogo');
  let modoAplicado = '';
  function aplicarModo() {
    const modo = modoAtual();
    if (modo === modoAplicado || !raiz) return;
    modoAplicado = modo;
    raiz.dataset.modo = modo;
    const nomes = MODOS[modo];
    for (const el of raiz.querySelectorAll('.tbtn')) {
      const chave = el.dataset.nome, small = el.querySelector('small');
      const visivel = !nomes || chave in nomes;
      el.classList.toggle('fora-do-modo', !visivel);
      if (small) small.textContent = (nomes && nomes[chave]) || el.dataset.acao;
      if (!visivel && el.classList.contains('apertado')) {   // nenhum botão escondido fica apertado
        for (const [id, dedo] of [...dedos]) if (dedo === el) { pressionarEl(el, false); dedos.delete(id); }
      }
    }
  }

  // ---------- layout (seções 6 e 7) ----------
  // [nome, rótulo grande, ação pequena, índices "standard", classe de posição]
  const BOTOES = [
    ['a', 'A', 'Dash', [0], 'face'], ['b', 'B', 'Clarão', [1], 'face'], ['x', 'X', 'Atacar', [2], 'face'],
    ['y', 'Y', 'Especial', [3], 'face'], ['lb', 'LB', 'Kit', [4], 'ombro'], ['rb', 'RB', 'Usar', [5], 'ombro'],
    ['pausa', '≡', 'Pausa', [9], 'topo'], ['itens', 'Itens', '', [8], 'topo'], ['mapa', 'Mapa', '', [6], 'topo'],
  ];
  // Mapa (LT): voltou com o mapa de verdade (Parte G, 28/11). Sem Ficha: ela fica na Pausa ("Ficha de atributos"),
  // que é onde ela abre com pontos a distribuir (o Diego confirmou que o botão não fazia falta).
  const dedos = new Map();   // pointerId → elemento do botão
  function vibrar() { try { if (navigator.vibrate) navigator.vibrate(10); } catch (_) {} }
  function pressionarEl(el, sim) {
    if (!el) return;
    el.classList.toggle('apertado', sim);
    apertar(JSON.parse(el.dataset.indices), sim);
    if (sim) vibrar();
  }
  const botaoEm = (x, y) => document.elementFromPoint(x, y)?.closest?.('.tbtn') || null;

  function montar() {
    raiz = document.createElement('div');
    raiz.id = 'toque';
    raiz.hidden = true;
    // O analógico em repouso fica FORA da zona de toque (a zona começa a 18% da altura: dentro dela, a posição somava
    // esse deslocamento e o círculo encostava no "Nível" do HUD).
    raiz.innerHTML = '<div id="toque-repouso"><i></i></div><div id="toque-zona"></div>' +
      BOTOES.map(([n, rot, acao, idx, pos]) =>
        `<button type="button" class="tbtn ${pos} tb-${n}" data-nome="${n}" data-acao="${acao}" data-indices="${JSON.stringify(idx)}" aria-label="${acao || rot}">` +
        `<b>${rot}</b>${acao ? `<small>${acao}</small>` : ''}</button>`).join('') +
      '<button type="button" id="toque-esconder" aria-label="Esconder o controle da tela">×</button>';
    document.body.appendChild(raiz);
    const reabrir = document.createElement('button');
    reabrir.type = 'button';
    reabrir.id = 'toque-mostrar';
    reabrir.hidden = true;
    reabrir.textContent = '🎮';
    reabrir.setAttribute('aria-label', 'Mostrar o controle na tela');
    raiz.appendChild(reabrir);   // no mesmo lugar do ×: o mesmo ponto esconde e mostra (e não cobre o kit do HUD)

    // Botões: multitoque; o dedo que escorrega de um botão para outro solta o primeiro e aperta o segundo.
    raiz.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('.tbtn');
      if (!el) return;
      e.preventDefault();
      try { raiz.setPointerCapture(e.pointerId); } catch (_) {}
      dedos.set(e.pointerId, el);
      pressionarEl(el, true);
    });
    raiz.addEventListener('pointermove', (e) => {
      if (!dedos.has(e.pointerId)) return;
      const agora = botaoEm(e.clientX, e.clientY), antes = dedos.get(e.pointerId);
      if (agora === antes) return;
      pressionarEl(antes, false);
      dedos.set(e.pointerId, agora);
      pressionarEl(agora, true);
    });
    const soltar = (e) => {
      if (!dedos.has(e.pointerId)) return;
      pressionarEl(dedos.get(e.pointerId), false);
      dedos.delete(e.pointerId);
    };
    raiz.addEventListener('pointerup', soltar);
    raiz.addEventListener('pointercancel', soltar);
    raiz.addEventListener('lostpointercapture', soltar);
    raiz.addEventListener('contextmenu', (e) => e.preventDefault());

    document.getElementById('toque-esconder').addEventListener('click', () => {
      for (const [id, el] of [...dedos]) { pressionarEl(el, false); dedos.delete(id); }   // nenhum botão fica preso
      escondidoAMao = true;
      localStorage.setItem('ecosToqueEscondido', '1');
      atualizar();
    });
    reabrir.addEventListener('click', () => {
      escondidoAMao = false;
      localStorage.removeItem('ecosToqueEscondido');
      atualizar();
    });

    // Analógico: nipplejs dinâmico na metade esquerda.
    if (window.nipplejs) {
      const lado = () => Math.round(Math.max(90, Math.min(150, Math.min(innerWidth, innerHeight) * 0.3)));
      raiz.style.setProperty('--a', `${lado()}px`);
      const repouso = document.getElementById('toque-repouso');
      const manager = window.nipplejs.create({
        zone: document.getElementById('toque-zona'), mode: 'dynamic', color: '#e7bc75', size: lado(),
        restOpacity: 0.5, fadeTime: 150, multitouch: false, maxNumberOfJoysticks: 1,
      });
      manager.on('move', (evt) => {
        const v = evt.data && evt.data.vector;
        if (!v) return;
        const [x, y] = curvaDoDedo(v.x, -v.y);   // Y da Gamepad API: para baixo
        virtual.axes = [x, y, 0, 0];
        virtual.timestamp = performance.now();
      });
      manager.on('start', () => { repouso.hidden = true; });   // o analógico de verdade aparece sob o dedo
      manager.on('end', () => { virtual.axes = [0, 0, 0, 0]; virtual.timestamp = performance.now(); repouso.hidden = false; });
      addEventListener('resize', () => raiz.style.setProperty('--a', `${lado()}px`));
    }
  }

  // ---------- tela cheia (seção 8): tentar em todo toque, nunca dar erro ----------
  let saidas = [];          // instantes em que a pessoa saiu da tela cheia
  let nossoPedido = false;  // a tela cheia foi pedida por nós (sair dela depois é da pessoa)
  const emTelaCheia = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const insistir = () => saidas.filter(t => performance.now() - t < 60000).length < 2;
  function pedirTelaCheia() {
    if (!toque.matches || emTelaCheia()) return;
    const el = document.documentElement;
    const pedir = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!pedir) return;
    try {
      nossoPedido = true;
      const r = pedir.call(el, {navigationUI: 'hide'});
      const travar = () => {
        try {
          const o = screen.orientation;
          if (o && o.lock) o.lock('landscape').catch(() => {});
        } catch (_) {}
      };
      if (r && r.then) r.then(travar).catch(() => {}); else travar();
    } catch (_) {}
  }
  function aoMudarTelaCheia() {
    const botao = document.getElementById('tela-cheia-botao');
    if (!emTelaCheia() && nossoPedido) {
      nossoPedido = false;
      saidas.push(performance.now());
    }
    if (botao) botao.hidden = !(toque.matches && !emTelaCheia() && !insistir());
  }
  document.addEventListener('fullscreenchange', aoMudarTelaCheia);
  document.addEventListener('webkitfullscreenchange', aoMudarTelaCheia);

  // ---------- toque direto no jogo (menus por toque, Parte A 1b) ----------
  // Com o controle da tela escondido, o dedo no canvas vai para o jogo em coordenadas LÓGICAS (640 × 360): o canvas é
  // esticado com object-fit: contain, então desconta as faixas pretas. Só toque e caneta (o mouse do PC fica de fora).
  function paraLogico(e) {
    const c = document.getElementById('tela');
    if (!c || !c.width) return null;
    const r = c.getBoundingClientRect();
    const escala = Math.min(r.width / c.width, r.height / c.height);
    const w = c.width * escala, h = c.height * escala;
    return [(e.clientX - r.left - (r.width - w) / 2) / w * 640, (e.clientY - r.top - (r.height - h) / 2) / h * 360];
  }
  function enviarToque(tipo, e) {
    if (ativo || !(e.pointerType === 'touch' || e.pointerType === 'pen')) return;
    const p = paraLogico(e);
    if (!p || !window.Module || !window.Module._ecos_toque) return;
    window.Module._ecos_toque(tipo, p[0], p[1]);
  }
  function ligarCanvas() {
    const c = document.getElementById('tela');
    if (!c) return;
    c.addEventListener('pointerdown', (e) => { try { c.setPointerCapture(e.pointerId); } catch (_) {} enviarToque(0, e); });
    c.addEventListener('pointermove', (e) => enviarToque(1, e));
    c.addEventListener('pointerup', (e) => enviarToque(2, e));
    c.addEventListener('pointercancel', (e) => enviarToque(3, e));
  }

  // ---------- eventos gerais ----------
  // A tela cheia também é pedida ao SOLTAR o dedo. No Chrome do Android, encostar o dedo (pointerdown de toque) não
  // conta como gesto da pessoa: o pedido feito ali é recusado e só o segundo toque abria a tela cheia (relato do
  // Diego, 03/12). Soltar (pointerup) conta, então o primeiro toque já basta.
  const toqueNaTela = (e) => {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') {
      tecladoFisico = false;
      if (insistir()) pedirTelaCheia();
    }
  };
  window.addEventListener('pointerdown', toqueNaTela, {capture: true, passive: true});
  window.addEventListener('pointerup', toqueNaTela, {capture: true, passive: true});
  window.addEventListener('keydown', (e) => {
    if (!e.isTrusted || !toque.matches) return;
    tecladoFisico = true;   // tablet com teclado: some até o próximo toque
  }, true);
  window.addEventListener('blur', soltarTudo);
  document.addEventListener('visibilitychange', () => { if (document.hidden) soltarTudo(); });
  window.addEventListener('gamepadconnected', atualizar);
  window.addEventListener('gamepaddisconnected', atualizar);
  // Sem gestos do navegador por cima do jogo (zoom de pinça no Safari, menu ao segurar).
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  // A área do jogo dentro da tela (o canvas é 16:9 com faixas pretas no iPad e em telas 4:3): a fileira de cima
  // (Pausa, Mapa, Ficha, Itens) fica logo abaixo do HUD do canto, e não em cima dele.
  // A altura VISÍVEL (iPhone, teste do Diego em 28/11): no Chrome e no Safari do iPhone, fora da tela cheia, 100vh é a
  // altura com as barras escondidas; a barra do navegador cobria a faixa de baixo e o botão A ficava fora do alcance.
  // O jogo e o controle passam a usar a altura que o visualViewport diz que está à vista.
  function medir() {
    const vv = window.visualViewport, w = vv ? vv.width : innerWidth, h = vv ? vv.height : innerHeight;
    document.documentElement.style.setProperty('--altura-visivel', `${Math.round(h)}px`);
    if (!raiz) return;
    const alturaJogo = Math.min(h, w * 9 / 16);
    raiz.style.setProperty('--jt', `${Math.round((h - alturaJogo) / 2)}px`);
    raiz.style.setProperty('--jh', `${Math.round(alturaJogo)}px`);
  }
  // ---------- tela cheia completa (seção 8): dicas, tela acesa ----------
  // iPhone: o Safari não deixa página nenhuma em tela cheia; o caminho é "Adicionar à Tela de Início" (manifest.webmanifest).
  // Dentro do WhatsApp, Instagram ou Facebook, o navegador embutido bloqueia: um aviso para abrir no navegador. As duas
  // dicas aparecem uma vez, não bloqueiam o jogo, e o × fecha para sempre (localStorage). Tudo em try/catch: nada quebra.
  const ua = navigator.userAgent || '';
  const embutido = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|Snapchat|TikTok|musical_ly/i.test(ua);
  const iphone = /iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1 && /Mobile/.test(ua));
  const modoApp = navigator.standalone === true || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
  function dica(chave, texto) {
    try {
      if (localStorage.getItem(chave) === '1' || document.getElementById(chave)) return;
      const d = document.createElement('div');
      d.id = chave;
      d.className = 'dica-tela';
      d.setAttribute('role', 'status');
      d.innerHTML = '<span></span><button type="button" aria-label="Fechar a dica">×</button>';
      d.querySelector('span').textContent = texto;
      d.querySelector('button').addEventListener('click', () => { localStorage.setItem(chave, '1'); d.remove(); });
      document.body.appendChild(d);
    } catch (_) {}
  }
  function dicasDeTelaCheia() {
    if (!toque.matches || modoApp) return;
    if (embutido) dica('ecosDicaEmbutido', 'Para jogar em tela cheia, abra no navegador: menu ⋮ ou ··· e "Abrir no Chrome" ou "Abrir no Safari".');
    else if (iphone) dica('ecosDicaIphone', 'Para tela cheia no iPhone: toque em Compartilhar e depois em "Adicionar à Tela de Início".');
  }
  // Jogando com controle no Android, fora da tela cheia (Diego, 03/12): o navegador não aceita botão de controle como
  // gesto para abrir a tela cheia, só toque, clique ou tecla. O aviso ensina o caminho e não bloqueia o jogo. Some
  // sozinho quando a tela cheia abre (e volta numa próxima vez); o × fecha para sempre, como as outras dicas.
  function avisoTelaCheiaComControle() {
    try {
      const chave = 'ecosDicaControle';
      const aberto = document.getElementById(chave);
      const precisa = toque.matches && /Android/i.test(ua) && !modoApp && !!window.ecosJogando && fisicos().length > 0 &&
        !emTelaCheia();
      if (precisa && !aberto) dica(chave, 'Para tela cheia, toque uma vez na tela. Ou instale o jogo: menu ⋮ e "Instalar app".');
      else if (!precisa && aberto) aberto.remove();
    } catch (_) {}
  }
  // Tela sempre acesa enquanto o jogo roda: jogando só com o analógico (ou com controle), a tela apagava sozinha.
  let trava = null;
  async function manterAcesa() {
    try {
      if (!navigator.wakeLock || document.hidden || !window.ecosJogando || trava) return;
      trava = await navigator.wakeLock.request('screen');
      trava.addEventListener('release', () => { trava = null; });
    } catch (_) { trava = null; }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) manterAcesa(); });

  function iniciar() {
    montar();
    ligarCanvas();
    dicasDeTelaCheia();
    setInterval(manterAcesa, 2000);   // pede de novo quando o jogo começa ou a aba volta (o navegador solta sozinho)
    medir();
    addEventListener('resize', medir);
    addEventListener('orientationchange', () => setTimeout(medir, 300));
    if (window.visualViewport) window.visualViewport.addEventListener('resize', medir);
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.id = 'tela-cheia-botao';
    botao.hidden = true;
    botao.textContent = '⛶';
    botao.setAttribute('aria-label', 'Tela cheia');
    botao.addEventListener('click', () => { saidas = []; pedirTelaCheia(); });
    document.body.appendChild(botao);
    setInterval(atualizar, 150);   // painéis, cena e controles físicos mudam sem evento confiável
    atualizar();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();

  // Para os testes (tools/qa) e para depurar no celular.
  window.ecosToque = {
    estado: () => ({ativo, visivel: raiz ? !raiz.hidden : false, eixos: [...virtual.axes],
      apertados: botoes.map((b, i) => b.pressed ? i : -1).filter(i => i >= 0), escondidoAMao, tecladoFisico,
      fisicos: fisicos().length, cena: window.ecosCena || '', saidasTelaCheia: saidas.length,
      analogicoEmRepouso: !!document.getElementById('toque-repouso') && !document.getElementById('toque-repouso').hidden,
      analogicoSobODedo: !!document.querySelector('#toque-zona .back'), topo: window.ecosCenaTopo || '',
      soAnalogico: !!raiz && raiz.classList.contains('so-analogico'),
      botoesVisiveis: !!raiz && [...raiz.querySelectorAll('.tbtn')].some(b => b.offsetParent !== null),
      fichaVisivel: !!raiz && raiz.querySelector('.tb-ficha')?.offsetParent != null,
      mapa: !!document.querySelector('.tb-mapa'), modo: modoAtual(), telaAcesa: !!trava,
      dicas: [...document.querySelectorAll('.dica-tela')].map(d => d.id),
      botoesNaTela: raiz ? [...raiz.querySelectorAll('.tbtn')].filter(b => b.offsetParent !== null).map(b => b.dataset.nome) : [],
      rotulos: raiz ? Object.fromEntries([...raiz.querySelectorAll('.tbtn')].map(b => [b.dataset.nome, b.querySelector('small')?.textContent || ''])) : {}}),
    soltarTudo,
  };
})();
