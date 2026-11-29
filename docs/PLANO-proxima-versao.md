# Plano da próxima versão: controle na tela, tela cheia, ratos que evoluem e inimigos em 360°

> Status: **aprovado pelo Diego em 28/11/2026** (decisões na seção 29). Tudo sai numa versão só, a **v1.1.0**
> (a v1.0.0 é o que está no ar desde 25/11, commit `8e0fdea`). Andamento de cada etapa na seção 28.

| Parte | O que é | Onde vale |
|---|---|---|
| **A** | Menus por toque, controle virtual na tela durante o jogo (celular e tablet) e tela cheia | **Só web (AWS)**. Os menus por toque mexem no C++, mas só ligam na web; o `.exe` não muda. |
| **B** | Ratos que evoluem a cada bioma, com visual e poder novos | **Web e `.exe`** (é lógica do jogo, em C++) |
| **C** | Inimigos comuns que só olham para a tela (boneco palhaço e suspeitos) | **Web e `.exe`** |
| **D** | Ordem geral, estimativa total e todas as decisões pendentes | |
| **E** | Divulgação: novas imagens (feed e story) e textos com as novidades | Redes sociais |
| **F** | Ajustes do feedback de 28/11: dano fora do aviso e sons empilhados | **Web e `.exe`** |
| **0** | Versão (SemVer), tags, notas da versão e rollback na AWS | Repositório e AWS (interno, não aparece no jogo além do número da versão) |

## Sumário

**Parte A: controle na tela e tela cheia**

1. [Objetivo e regras do pedido](#1-objetivo-e-regras-do-pedido)
2. [Como o jogo lê a entrada hoje](#2-como-o-jogo-lê-a-entrada-hoje)
3. [Escolha do projeto open source de referência](#3-escolha-do-projeto-open-source-de-referência)
4. [Arquitetura proposta](#4-arquitetura-proposta)
5. [Quando o controle virtual aparece](#5-quando-o-controle-virtual-aparece)
6. [Layout e mapeamento dos botões](#6-layout-e-mapeamento-dos-botões)
7. [Adaptação à tela e toque de verdade](#7-adaptação-à-tela-e-toque-de-verdade)
7b. [Menus por toque (antes do jogo começar)](#7b-menus-por-toque-antes-do-jogo-começar)
8. [Tela cheia e tela deitada](#8-tela-cheia-e-tela-deitada)
9. [Textos que mudam](#9-textos-que-mudam)
10. [Etapas e estimativa](#10-etapas-e-estimativa)
11. [Plano de testes](#11-plano-de-testes)
12. [Roteiro de teste em aparelho real](#12-roteiro-de-teste-em-aparelho-real)
13. [Riscos e mitigação](#13-riscos-e-mitigação)
14. [Decisões pendentes](#14-decisões-pendentes)
15. [Arquivos que serão tocados](#15-arquivos-que-serão-tocados)
16. [Fontes](#16-fontes)

**Parte B: ratos que evoluem**

17. [O pedido e o porquê](#17-o-pedido-e-o-porquê)
18. [Como o rato é hoje](#18-como-o-rato-é-hoje)
19. [Regras de projeto da evolução](#19-regras-de-projeto-da-evolução)
20. [Como a evolução acontece (o momento na tela)](#20-como-a-evolução-acontece-o-momento-na-tela)
21. [As cinco formas e seus poderes](#21-as-cinco-formas-e-seus-poderes)
22. [Sprites e efeitos a pedir ao Codex](#22-sprites-e-efeitos-a-pedir-ao-codex)
23. [Implementação no código](#23-implementação-no-código)
24. [Piloto automático](#24-piloto-automático)
25. [Testes e balanceamento](#25-testes-e-balanceamento)

**Parte C: inimigos que só olham para a tela**

26. [Diagnóstico](#26-diagnóstico)
27. [Correção](#27-correção)

**Parte D: visão geral**

28. [Ordem de execução e estimativa total](#28-ordem-de-execução-e-estimativa-total)
29. [Todas as decisões pendentes](#29-todas-as-decisões-pendentes)

**Parte E: divulgação da nova versão**

30. [O que muda na divulgação](#30-o-que-muda-na-divulgação)
31. [Imagens: feed e story v3](#31-imagens-feed-e-story-v3)
32. [Texto do post e notas da versão](#32-texto-do-post-e-notas-da-versão)

**Etapa 0 e Partes F, G e H (acrescentadas em 28/11)**

33. [Versão e rollback](#33-versão-e-rollback)
34. [Ajustes do feedback de 28/11](#34-ajustes-do-feedback-de-2811)
35. [O mapa de Derry e do bioma](#35-o-mapa-de-derry-e-do-bioma)
36. [Chefes mais fortes e mais ágeis](#36-o-pedido-e-como-fazer)

---

# Parte A: controle virtual na tela e tela cheia

> Vale **só para a versão web na AWS** (https://ecosdederry.click). O `.exe` Windows não muda.

## 1. Objetivo e regras do pedido

Exibir um **joystick virtual na tela** em celulares e tablets (Android e iOS) quando **não houver controle físico** conectado (cabo ou Bluetooth).

Regras do Diego:

- Tem que **se adaptar ao tamanho da tela** do dispositivo.
- Tem que **funcionar de verdade no modo tátil** (multitoque, sem gestos do navegador atrapalhando).
- **Aproveitar projetos open source** que já existem e resolvem o problema. O repositório de referência deve ser o mais completo possível, testável e, de preferência, com bastante uso, feedback e avaliação.
- Vale **só para a AWS** (versão web).
- Acréscimo (25/11): **sempre tentar colocar o jogo em tela cheia** no Android e no iOS, **sem dar erro se o aparelho recusar**. A pessoa joga mesmo assim.

## 2. Como o jogo lê a entrada hoje

Arquivo principal: `src/main_web.cpp`.

- **Teclado:** `tabelaTeclas()` liga cada tecla a um `Comando` (enum em `src/core/entrada.h`): `Cima, Baixo, Esquerda, Direita, Atacar, Especial, Clarao, Dash, Interagir, UsarKit, Inventario, Ficha, Mapa, Pausa, Confirmar, Voltar, AbaEsquerda, AbaDireita, TelaCheia, Debug, TesteControle, Piloto`.
- **Controle físico:** `lerControle()` usa a Gamepad API do navegador via `emscripten_sample_gamepad_data()`, que por baixo chama `navigator.getGamepads()`. Os botões são lidos **por posição** no mapeamento "standard" (índice 0 = Sul, 1 = Leste, 2 = Oeste, 3 = Norte, 4/5 = ombros, 6/7 = gatilhos, 8 = Select, 9 = Start, 12 a 15 = direcional, 16 = Guia). Analógico esquerdo nos eixos 0 e 1.
- **Mapeamento de ações** (`src/core/controle.cpp` e a tabela de dicas em `src/jogo/dialogo.cpp`):

| Ação | Teclado | Posição no controle | Xbox | Nintendo | PlayStation |
|---|---|---|---|---|---|
| Mover | WASD / setas | analógico esquerdo | analógico | analógico | analógico |
| Atacar | J | Oeste (2) | X | Y | Quadrado |
| Especial | K | Norte (3) | Y | X | Triângulo |
| Clarão | L | Leste (1) | B | A | Bola |
| Dash | Espaço | Sul (0) | A | B | X |
| Interagir | E | ombro direito (5) | RB | R | R1 |
| Usar kit | Q | ombro esquerdo (4) | LB | L | L1 |
| Inventário | I / Tab | Select (8) | Back | − | Share |
| Mapa | M | gatilho esquerdo (6) | LT | ZL | L2 |
| Ficha | C | gatilho esquerdo + cima | LT + ↑ | ZL + ↑ | L2 + ↑ |
| Pausa | Esc / P | Start (9) | Start | + | Options |
| Confirmar (menus) | Enter | Sul (Leste no Nintendo) | A | A | X |
| Voltar (menus) | Esc / Backspace | Leste (Sul no Nintendo) | B | B | Bola |
| Aba esq./dir. (menus) | PageUp/PageDown ou , . | ombros | LB/RB | L/R | L1/R1 |

- **Detecção de toque:** `js_toque()` usa `matchMedia('(pointer: coarse)')`. Hoje só serve para limitar a escala de renderização a 2× em celular.
- **Painéis HTML** (`web/auth.js`): ranking, feedback, lore, conta, demos, conflito. Enquanto um está aberto, `window.ecosJogando = false` e o jogo não ouve entrada. O botão "voltar" do controle fecha o painel (B à direita no Xbox/PlayStation, B embaixo no Nintendo; só num aperto novo).
- **Hoje o jogo NÃO tem controle de toque.** A `web/shell.html` avisa: "No celular e no tablet, conecte um controle (Bluetooth ou cabo): o jogo não tem controles de toque."

## 3. Escolha do projeto open source de referência

O tópico sugerido (https://github.com/topics/touchscreen-control) não tem, entre os 20 primeiros resultados, nenhuma biblioteca de controle virtual para jogo no navegador (são drivers de touchscreen, automação de iOS, lightbox de imagens etc.). A busca foi ampliada.

Comparação (dados do GitHub consultados em 25/11/2026):

| Projeto | Estrelas | Forks | Licença | Última versão | Testes automáticos | Joystick | Botões | Observação |
|---|---|---|---|---|---|---|---|---|
| **yoannmoinet/nipplejs** | **1.956** | 197 | MIT | **v1.0.4 (26/05/2026)** | **Sim: unitários + ponta a ponta com Playwright no CI** (`.github/workflows/ci.yaml`, pasta `packages/tests`) | Sim, com multitoque | Não | Mantido há 10 anos; usado pelo EmulatorJS |
| KW-M/virtual-gamepad-lib | 15 | 3 | MIT | último push 06/2025 | Sim (vitest) | Sim | Sim | Já injeta um controle falso no `navigator.getGamepads()`; o próprio README diz "em desenvolvimento inicial" |
| jeromeetienne/virtualjoystick.js | 432 | 122 | MIT | exemplos de 2011-2013 | Não | Sim | Não | Antigo |
| rokobuljan/gamepad (e o fork GDur/gamepad) | 12 | 2 | MIT | 09/2026 | Não | Sim | Sim | Pouco uso |
| jaggedsoft/html5-virtual-game-controller | 0 | 0 | MIT | 2013 | Não | Sim | Sim | Abandonado |
| EmulatorJS/EmulatorJS | 4.368 | n/a | **GPL-3.0** | 10/2026 | n/a | Sim | Sim | Emulador completo; usa o nipplejs (`data/src/vendor/nipplejs.js`) |

### Decisão recomendada

**nipplejs para o analógico + uma camada pequena de botões feita por nós, com layout inspirado no EmulatorJS.**

Por quê:

- É o mais usado, o mais maduro e o único realmente testado (unitário + navegador real no CI), com versão estável lançada em 2026.
- **Validação em campo:** o EmulatorJS, emulador de consoles no navegador muito usado em celular, embute o nipplejs no próprio controle virtual. Ou seja, ele já roda em Android e iOS nas mãos de muita gente.
- Licença MIT: podemos embutir o arquivo com o aviso de licença.
- O **EmulatorJS serve de referência de layout e de comportamento**, mas **sem copiar código**: a licença GPL-3 obrigaria o nosso projeto a seguir a GPL.
- O virtual-gamepad-lib faz quase tudo pronto, mas tem 15 estrelas e é declaradamente inicial. Fica como fonte de ideias (a técnica de injetar o controle no `navigator.getGamepads()`), não como dependência.

Como embutir: copiar o build do nipplejs **v1.0.4** (fixado) para `web/vendor/nipplejs.js`, com `web/vendor/LICENSE-nipplejs.txt`. Sem npm no build: o alvo `copiar_web` do CMake copia o arquivo para `build-web/`, como já faz com o `auth.js`.

## 4. Arquitetura proposta

```
toque na tela ──► nipplejs (analógico) ─┐
                                        ├──► controle virtual (padrão Xbox) ──► navigator.getGamepads() ──► jogo (C++)
toque nos botões (camada nossa) ────────┘
```

- Um módulo novo, `web/toque.js` (nome provisório), mantém um **controle virtual** no formato da Gamepad API: `id: "Ecos Toque (Xbox)"`, `mapping: "standard"`, 17 botões e 4 eixos.
- O módulo **embrulha `navigator.getGamepads()`**: devolve os controles físicos de verdade e, quando o controle virtual está ativo, ele junto. A técnica já foi usada no QA de 25/11 (controle Nintendo simulado) e funcionou com o código atual.
- **Nenhuma mudança na lógica do jogo (C++).** O jogo vê um controle Xbox e as dicas na tela ("X atacar", "A dash") passam a bater com as letras dos botões virtuais.
- O módulo precisa carregar **antes** do jogo começar a ler controles (carregado na `shell.html` antes do script do Emscripten).
- `web/auth.js` (fechar painéis com o B) precisa **ignorar o controle virtual** para não fechar o painel por um toque no botão B virtual que estava escondido. Os botões ficam escondidos com painel aberto, então isso é só uma proteção extra.
- **Plano B**, se o embrulho do `navigator.getGamepads()` falhar em algum navegador: o C++ lê o estado do toque direto por uma função `EM_JS` (ex.: `js_toque_estado()`) e monta uma `LeituraControle`. Custa alguns dias a mais e mexe em `main_web.cpp` (ainda só dentro de `__EMSCRIPTEN__`).

## 5. Quando o controle virtual aparece

**Regra do Diego (25/11): o controle na tela só aparece quando o jogo começa.** Na tela de entrada (login) e no menu inicial, a pessoa navega **tocando com o dedo direto nas opções**, sem controle na tela. Isso vale quando **não há controle físico** conectado. Detalhes na seção [7b](#7b-menus-por-toque-antes-do-jogo-começar).

| Situação | Controle na tela |
|---|---|
| Capa, tela de login, menu inicial e todas as telas dele (Novo jogo, Dificuldade, Carregar, Como jogar, Opções, Recordes, Créditos etc.) | **Escondido**: navegação por toque direto |
| Celular ou tablet (`pointer: coarse`), sem controle físico, **com o jogo em andamento** (Bill na sala ou no Clube) | **Aparece** |
| Voltou ao menu inicial (pausa → sair, fim da tentativa) | **Some**: volta a navegação por toque direto |
| Conectou controle por cabo ou Bluetooth (`gamepadconnected` de um controle físico) | **Some na hora** |
| Desconectou o controle físico (`gamepaddisconnected` e nenhum físico restante) | **Volta** |
| PC com mouse (`pointer: fine`) | Nunca aparece |
| Qualquer painel HTML aberto (ranking, feedback, lore, conta) | Escondido |
| Tablet com teclado físico e a pessoa apertou uma tecla | Esconde até o próximo toque na tela |
| A pessoa escondeu pelo botão manual (decisão pendente 3) | Escondido até ela mostrar de novo |

Detalhes:

- A lista de controles **físicos** deve vir da função original do navegador (guardada antes do embrulho), para o controle virtual não contar como "controle conectado".
- O JavaScript precisa saber se o jogo está **no menu ou em jogo**. O C++ avisa a cada troca de cena por uma função `EM_JS` nova (ex.: `js_cena(menu ou jogo)`), só na web.

## 6. Layout e mapeamento dos botões

Sempre com a tela deitada (o jogo já pede isso).

```
┌──────────────────────────────────────────────────────────┐
│ [≡ Pausa]  [🗺 Mapa]  [📋 Ficha]             [🎒 Itens] │
│                                                          │
│                                    [LB Kit]   [RB Usar]  │
│                                                (Y)       │
│    ( analógico )                          (X)     (B)    │
│    aparece onde                                (A)       │
│    o dedo tocar                                          │
└──────────────────────────────────────────────────────────┘
```

| Botão na tela | Índice "standard" | No jogo | Nos menus |
|---|---|---|---|
| Analógico (metade esquerda) | eixos 0 e 1 | Mover | Navegar |
| A | 0 (Sul) | Dash | Confirmar |
| B | 1 (Leste) | Clarão | Voltar |
| X | 2 (Oeste) | Atacar | |
| Y | 3 (Norte) | Especial | |
| LB | 4 | Usar kit | Aba à esquerda |
| RB | 5 | Interagir | Aba à direita |
| Mapa | 6 (gatilho esquerdo, valor 1) | Mapa | |
| Ficha | 6 + 12 (gatilho esquerdo + direcional cima) | Ficha | |
| Itens | 8 (Select) | Inventário | |
| Pausa | 9 (Start) | Pausa | |

- **Analógico dinâmico:** a metade esquerda da tela inteira é a área dele. Onde o dedo encostar, ele nasce (como em Brawl Stars e Genshin). Modo `dynamic` do nipplejs. A força vai de 0 a 1 e entra nos eixos 0 e 1, respeitando a zona morta que o jogo já usa.
- **Rótulo (decisão pendente 2):** letra grande (A, B, X, Y, LB, RB) e o nome da ação pequeno embaixo ("Dash", "Clarão", "Atacar", "Especial", "Kit", "Usar").
- **Cores das letras** no padrão Xbox (A verde, B vermelho, X azul, Y amarelo), discretas, combinando com a paleta do jogo.
- Antes de fixar as posições, **mapear o HUD** (vida, minimapa, itens) para nenhum botão cobrir informação importante.

## 7. Adaptação à tela e toque de verdade

**Tamanho e posição:**

- Tamanho dos botões proporcional ao **lado menor** da área visível: entre **48 px e 80 px** (`clamp()` em CSS). Abaixo de 44 px o dedo erra, e esse é o mínimo recomendado pela Apple.
- Espaçamento mínimo de 8 px entre botões.
- Respeitar notch e barra de baixo do iPhone com `env(safe-area-inset-*)` e `viewport-fit=cover` na meta viewport.
- Calcular a partir da área realmente visível (`visualViewport`), porque no iPhone as barras do Safari ocupam espaço.
- Recalcular em `resize`, `orientationchange` e mudança de `visualViewport`.

**Visual:**

- Botões semitransparentes (opacidade em torno de 0,4), mais fortes ao serem tocados.
- Vibração curta ao tocar (`navigator.vibrate(10)`) no Android. O iOS não permite vibração no navegador; lá simplesmente não vibra.

**Toque de verdade:**

- **Multitoque:** andar e atacar ao mesmo tempo (Pointer Events com `pointerId` por dedo; `setPointerCapture`).
- **Dedo arrastado:** se o dedo escorregar de um botão para outro, o primeiro solta e o segundo aperta (como no EmulatorJS).
- Soltar tudo em `pointercancel`, `blur` e `visibilitychange` (evita botão "preso" se uma notificação interromper).
- **Sem gestos do navegador:** `touch-action: none`, `user-select: none`, `-webkit-user-select: none`, `-webkit-touch-callout: none`, `overscroll-behavior: none`. Impedir zoom com dois toques e o gesto de pinça (`gesturestart` no Safari). Sem menu "copiar" ao segurar, sem puxar para recarregar.

## 7b. Menus por toque (antes do jogo começar)

**Pedido do Diego (25/11):** no celular e no tablet, sem controle físico, o controle na tela **só aparece quando o jogo começa**. A tela de entrada e o menu inicial são navegados **tocando com o dedo direto nas opções**.

### Situação atual

- A **tela de entrada** (login, criar conta, jogar sem conta, país) é HTML: **já funciona por toque**. Nada a fazer além dos botões que travam durante os pedidos (já feito em 25/11).
- O **menu inicial e todas as telas dele são desenhados no canvas pelo C++** e hoje **só respondem a teclado e controle**. O jogo não tem nenhuma entrada por toque nem por mouse. Por isso esta parte é **código novo no C++** (a parte de toque só é ligada na web).

### Telas que precisam aceitar toque

| Tela (`TelaMenu` e cenas) | Como fica no toque |
|---|---|
| Menu principal (Novo jogo, Carregar, Assistir, Como jogar, Itens e efeitos, Pontuação, Controles, Opções, Recordes, Ler lore, Feedback, Créditos) | Tocar no item abre a opção. No modo toque, os itens viram uma **grade de botões grandes** (ver "Tamanho dos alvos") |
| Confirmar novo jogo | Botões "Sim" e "Não" |
| Dificuldade (também a do "Assistir") | Tocar na dificuldade começa |
| Carregar (memory card, grade 5 × 3 de blocos) | Tocar no bloco; confirmações com "Sim" e "Não" |
| Como jogar, Itens e efeitos, Pontuação, Controles (com páginas) | Setas ◀ ▶ grandes para trocar de página; deslizar o dedo para o lado também troca |
| Opções | Cada ajuste com ◀ ▶ grandes para diminuir e aumentar; liga e desliga com um toque |
| Recordes | Tocar nas abas (Todas, Jogador, Computador) |
| Créditos | Só o "Voltar" |
| Cenas da história (abertura) e telas de texto | Tocar para avançar |
| Resultado da tentativa (vitória, derrota) | Botões tocáveis para continuar |

### Como funciona por dentro

1. **Entrada de toque:** o JavaScript escuta o toque no canvas (Pointer Events), converte para as coordenadas lógicas do jogo (640 × 360, descontando a escala e as faixas pretas) e entrega ao C++ por uma função `EM_JS` (ex.: `js_toque_menu()`), só na web.
2. **Zonas de toque:** cada tela, ao desenhar uma opção, registra a área dela e a ação (ex.: "item 3 do menu", "aba Jogador", "página seguinte") numa lista do quadro (`jogo.zonasToque`). Ao tocar, o jogo procura a zona tocada. Fica num lugar só, sem lógica de toque espalhada pelas telas.
3. **Um toque = escolher e confirmar.** O item acende quando o dedo encosta e a ação acontece quando o dedo solta **em cima do mesmo item**. Se o dedo escorregar para fora, cancela, como num botão de celular.
4. **Botão "‹ Voltar"** no canto de cima de todas as subtelas, desenhado **só no modo toque**: sem controle não existe o botão B.
5. **Novo dispositivo `Toque`** (`src/core/entrada.h`, hoje `Teclado` e `Gamepad`). Segue a regra do projeto: todo texto com botão se adapta ao dispositivo em uso. Por exemplo, "↑↓ escolher · Enter confirmar" vira "Toque para escolher", e o rodapé dos Recordes vira "Toque nas abas para filtrar". O dispositivo muda para o último usado: tocou vira Toque, mexeu no controle vira Gamepad, apertou tecla vira Teclado.
6. **Com controle físico conectado,** os menus funcionam pelo controle, como hoje. Se a pessoa tocar mesmo assim, o toque também funciona.
7. **O `.exe` não muda:** ele nunca envia toque, então as zonas ficam sem uso. Um bônus futuro e fora deste escopo seria aproveitar as mesmas zonas para o mouse no PC.

### Tamanho dos alvos (o ponto mais delicado)

- Hoje as linhas do menu principal têm cerca de **17 px lógicos** de altura. Num iPhone SE deitado (667 × 375), 1 px lógico ≈ 1,04 px da tela, então cada item teria uns 18 px. É **muito menor que os 44 px** mínimos para o dedo.
- Por isso, **no modo toque, o menu principal vira uma grade de botões grandes:** 3 colunas × 4 linhas, cada botão com cerca de 190 × 56 px lógicos. Usa o mesmo fundo, as mesmas fontes e a mesma moldura de seleção de hoje.
- **Regra para todas as telas no modo toque:** nenhuma zona com menos de **44 px lógicos** de altura. Isso dá pelo menos 44 px no menor aparelho da lista de testes, e vira teste automático.
- Quando o toque cai **entre** dois itens, vale o mais próximo (a zona de cada item vai até a metade do espaço até o vizinho).

### Depois que o jogo começa

- O controle na tela aparece (seções 5 e 6).
- **Telas que abrem durante o jogo** (pausa, inventário, loja, altar de Eco, diálogo, mapa, ficha) funcionam pelo controle na tela (analógico, A e B). Recomendação: **também aceitar toque direto nelas**, porque tocar numa carta do altar ou na opção da pausa é natural, usando as mesmas zonas (decisão A6).
- Ao voltar para o menu inicial (pausa → sair, fim da tentativa), o controle some e o toque direto volta.

## 8. Tela cheia e tela deitada

**Regra: sempre tentar, nunca travar.** Se o aparelho recusar, o jogo segue normal, sem mensagem de erro (toda chamada em `try/catch` e `.catch(() => {})`).

### Diagnóstico do código atual (`web/shell.html`, função `comecar()`)

Hoje o jogo pede tela cheia **uma única vez**, ao tocar na capa:

```js
if (matchMedia('(pointer: coarse)').matches && document.documentElement.requestFullscreen && !document.fullscreenElement) {
  document.documentElement.requestFullscreen()
    .then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'))
    .catch(() => {});
}
```

Por que funcionou em alguns aparelhos e em outros não:

| Caso | O que acontece hoje | Por quê |
|---|---|---|
| Começou o jogo pelo **botão do controle** | Não fica em tela cheia | O navegador só aceita tela cheia depois de um gesto do usuário (toque, clique, tecla). Botão de controle não conta. Até agora, no celular, todo mundo começava pelo controle (`gamepadconnected → comecar`). |
| Saiu da tela cheia (gesto de voltar, puxar a barra) | Não volta mais | O pedido é feito só uma vez |
| iPad com sistema mais antigo | Não fica em tela cheia | Falta o pedido com prefixo (`webkitRequestFullscreen`) |
| Link aberto **dentro do WhatsApp, Instagram ou Facebook** | Não fica em tela cheia | O navegador embutido desses apps bloqueia; e é por esses links que a divulgação chega |
| **iPhone** | Nunca fica em tela cheia | O Safari do iPhone não deixa página nenhuma ficar em tela cheia (só vídeo). O único caminho é **"Adicionar à Tela de Início"** |

### O que fazer

1. **Tentar em todo toque na tela** enquanto não estiver em tela cheia, inclusive nos botões do controle virtual. Resolve o caso de quem começou pelo controle físico: o primeiro toque já ativa.
2. **Depois de entrar em tela cheia, travar a tela deitada** com `screen.orientation.lock('landscape')` (funciona no Android). No iPhone continua o aviso "Gire o aparelho" (`#girar`, já existe).
3. **Não brigar com quem sai de propósito:** se a pessoa sair da tela cheia 2 vezes em menos de 1 minuto, parar de insistir. Fica só um botão pequeno ⛶ no canto para ela voltar quando quiser.
4. **iPad antigo:** usar `requestFullscreen` ou, na falta dele, `webkitRequestFullscreen`; escutar `fullscreenchange` e `webkitfullscreenchange`.
5. **iPhone: "Adicionar à Tela de Início" abre como app.**
   - Criar `manifest.webmanifest` com `"display": "fullscreen"`, `"orientation": "landscape"`, nome, cores e ícones do jogo.
   - Na `shell.html`: `<link rel="manifest">`, `<meta name="apple-mobile-web-app-capable" content="yes">`, `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`, `<link rel="apple-touch-icon">`.
   - Na primeira visita pelo iPhone (fora do modo app, `navigator.standalone !== true`), uma dica discreta e dispensável: "Para tela cheia: Compartilhar → Adicionar à Tela de Início". Lembrar a escolha em `localStorage` para não repetir.
   - Conferir se o login do Cognito volta certo dentro do modo app (risco na seção 13).
6. **Dentro do WhatsApp, Instagram ou Facebook:** detectar o navegador embutido pelo user agent (`FBAN`, `FBAV`, `Instagram`, `WhatsApp`, `Line` etc.) e mostrar um aviso que não bloqueia o jogo: "Para jogar em tela cheia, abra no navegador (⋮ → Abrir no Chrome/Safari)".
7. **Extra recomendado: tela sempre acesa.** `navigator.wakeLock.request('screen')` enquanto o jogo roda, porque a tela apaga sozinha quando se joga só com o analógico ou com controle. Funciona no Android (Chrome) e no iPhone com iOS 16.4 ou mais novo. Pedir de novo ao voltar para a aba (`visibilitychange`). Se não der, nada acontece.

## 9. Textos que mudam

- `web/shell.html`: os avisos "o jogo não tem controles de toque" e "No celular e no tablet, o jogo precisa de um controle conectado" viram algo como "No celular e no tablet, jogue tocando na tela ou conecte um controle (Bluetooth ou cabo)".
- Wiki (`wiki/`), `README.md` (seção da versão web) e o texto de divulgação: trocar "só com controle" por "na tela de toque ou com controle".
- Regra do projeto: textos sem travessão.

## 10. Etapas e estimativa

| Etapa | O que é | Estimativa |
|---|---|---|
| 0. Prova de conceito | nipplejs + controle virtual movendo o Bill no Android e no iPhone; tela cheia tentando em todo toque | ½ dia |
| 1. Módulo de toque | Analógico, botões, layout adaptável, multitoque, sem gestos do navegador | 1 a 2 dias |
| 1b. Menus por toque | Entrada de toque no C++, zonas de toque, dispositivo `Toque`, grade de botões grandes no menu principal, "‹ Voltar", todas as telas da seção 7b | 2 a 3 dias |
| 2. Integração | Regras de aparecer e sumir (inclusive menu × jogo), painéis, tela cheia completa (seção 8), manifesto do iPhone, aviso de navegador embutido, tela sempre acesa, textos (seção 9) | 1 dia e meio |
| 3. Testes | Automáticos (seção 11) e teste do Diego em aparelho real (seção 12) | 1 dia |
| 4. Publicação | Commit, `tools/publicar_web.sh`, conferência no ar | ½ dia |

Total: cerca de 6 a 8 dias de trabalho. **Custo na AWS: zero** (arquivos estáticos; uns 30 KB a mais).

Ao fim da etapa 0, mandar fotos e um link de teste ao Diego antes de seguir.

## 11. Plano de testes

**Automáticos (Edge headless controlado por CDP, mesmo esquema do `qa_recordes.mjs` de 25/11):**

- Emular toque (`Emulation.setTouchEmulationEnabled`, `setDeviceMetricsOverride` com `mobile: true`) e disparar toques com vários dedos ao mesmo tempo (`Input.dispatchTouchEvent`).
- Rodar o Edge com `--disable-extensions` (uma extensão abriu janela por cima e roubou as teclas no teste de 25/11).
- 6 tamanhos de tela, com foto de cada um:

| Aparelho | Tamanho lógico (deitado) |
|---|---|
| iPhone SE | 667 × 375 |
| iPhone 15 Pro Max | 932 × 430 |
| Android pequeno | 800 × 360 |
| Android grande | 915 × 412 |
| iPad | 1180 × 820 |
| Tablet Android | 1280 × 800 |

Conferir:

- O controle aparece e some conforme a tabela da seção 5 (inclusive ao "conectar" e "desconectar" um controle físico simulado).
- O analógico gera direção e força certas nos eixos 0 e 1.
- Andar e atacar ao mesmo tempo (dois dedos) funciona.
- Dedo arrastado de um botão para outro solta o primeiro.
- Nenhum botão cobre o HUD (conferir nas fotos).
- O jogo continua acima de 30 quadros por segundo com o controle na tela.
- Recusa de tela cheia, de trava de orientação e de tela acesa não gera erro nem trava o jogo (forçar a recusa no teste).
- **Menus por toque (seção 7b):** do menu inicial até o Bill na sala só com toques (Novo jogo → Dificuldade → começar), sem controle na tela; o controle aparece ao começar e some ao voltar ao menu; toque nos Recordes, nas Opções, no Carregar e no "‹ Voltar".

**Testes do jogo (C++) para os menus por toque:**

- Zona tocada: acerta o item; toque entre dois itens vale o mais próximo; toque fora de qualquer zona não faz nada.
- Dedo que encosta num item e solta fora dele não confirma.
- O "‹ Voltar" só existe no modo toque e volta para a tela anterior.
- Com o dispositivo `Toque`, os rodapés e dicas não mostram tecla nem botão (estender o teste-guarda das dicas).
- **Toda zona no modo toque tem pelo menos 44 px lógicos de altura** (teste-guarda).
- Nenhuma exceção nem diálogo na página.

**Do jogo:** os 310 testes (`./build/testes_regras.exe`) continuam com 0 falhas, e o `.exe` fica idêntico.

## 12. Roteiro de teste em aparelho real

Para o Diego, em Android e em iPhone/iPad:

0. Sem controle conectado: no login e em todo o menu inicial, **o controle na tela fica escondido** e dá para navegar tocando nas opções (abrir Opções, Recordes, Como jogar, voltar pelo "‹ Voltar", escolher a dificuldade)? Algum item difícil de acertar com o dedo?
1. Começar o jogo sem controle conectado: o controle aparece na tela só agora?
2. Tocar na capa: o jogo vai para tela cheia (Android e iPad)? No iPhone, aparece a dica da Tela de Início?
3. Andar com o analógico em todas as direções, devagar e rápido.
4. Andar e atacar ao mesmo tempo; andar e dar dash ao mesmo tempo.
5. Abrir e fechar Pausa, Mapa, Itens e Ficha pelos botões da tela.
6. Navegar nos menus com o analógico, confirmar com A, voltar com B.
7. Conectar um controle Bluetooth: o controle da tela some? Desconectar: volta?
8. Sair da tela cheia com o gesto de voltar e tocar de novo: volta à tela cheia? Sair duas vezes seguidas: para de insistir e mostra o ⛶?
9. Jogar 5 minutos: a tela apaga sozinha? Algum toque dá zoom, seleciona texto ou recarrega a página?
10. Abrir o link pelo WhatsApp: aparece o aviso para abrir no navegador? O jogo funciona mesmo assim?
11. iPhone: adicionar à Tela de Início e abrir por lá: tela cheia, deitado, login funcionando?

## 13. Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Safari do iPhone sem tela cheia de verdade (só o iPad tem) | Layout calculado pela área visível; manifesto para "Adicionar à Tela de Início"; teste no iPhone já na etapa 0 |
| Login do Cognito sair do modo app no iPhone (abrir o Safari e voltar sem a sessão) | Testar na etapa 0; se acontecer, documentar e manter a dica só como opção |
| Botões cobrindo o HUD | Mapear o HUD antes de posicionar; transparência; conferir por foto em todos os tamanhos |
| Celular Android fraco | O controle é uma camada HTML separada e não redesenha o canvas; medir quadros por segundo no teste |
| Embrulho do `navigator.getGamepads()` falhar em algum navegador | Plano B da seção 4 (C++ lê o toque por `EM_JS`) |
| Navegadores embutidos (WhatsApp, Instagram, Facebook) bloquearem tela cheia | Aviso para abrir no navegador; o jogo funciona mesmo assim |
| Botão "preso" quando uma notificação ou ligação interrompe | Soltar tudo em `pointercancel`, `blur` e `visibilitychange` |
| Toque na capa chegar ao jogo como ação | O jogo já ignora entrada logo após a capa (comentário em `main_web.cpp`); manter e testar |

## 14. Decisões pendentes

1. **Base:** nipplejs (analógico) + botões feitos por nós, no estilo EmulatorJS? Recomendação: **sim**.
2. **Rótulo dos botões:** letra do Xbox + nome da ação embaixo? Recomendação: **sim** (bate com as dicas do jogo).
3. **Liga e desliga manual:** além do automático, um botão discreto para esconder o controle da tela? Recomendação: **sim**.
4. **Tela cheia** (seção 8): aprovar os 7 itens, incluindo "Adicionar à Tela de Início" no iPhone e "tela sempre acesa". Recomendação: **sim**.

## 15. Arquivos que serão tocados

| Arquivo | Mudança |
|---|---|
| `web/vendor/nipplejs.js` (novo) | Build do nipplejs v1.0.4 |
| `web/vendor/LICENSE-nipplejs.txt` (novo) | Licença MIT do nipplejs |
| `web/toque.js` (novo) | Controle virtual, botões, regras de aparecer e sumir, tela cheia, tela acesa |
| `web/manifest.webmanifest` (novo) | Modo app do iPhone e Android |
| Ícones do app (novos, a partir de arte já existente) | `apple-touch-icon` e ícones do manifesto |
| `web/shell.html` | Carregar os scripts, meta tags, CSS do controle, textos dos avisos |
| `web/auth.js` | Ignorar o controle virtual ao fechar painéis com o B |
| `src/main_web.cpp` | Entrada de toque do canvas (`EM_JS`), aviso de cena para o JavaScript (menu × jogo) |
| `src/core/entrada.h` e `src/core/controle.cpp` | Dispositivo `Toque` e o toque na entrada |
| `src/cenas/cena_menu.cpp`, `cena_cartao.cpp`, `cena_sala.cpp` (resultado e cenas de texto) | Registrar as zonas de toque, grade de botões no modo toque, "‹ Voltar" |
| `src/jogo/dialogo.cpp` (`trocarBotoes`, `ajuda`) | Textos das dicas no modo toque |
| `tests/` | Testes da seção 11 para os menus por toque |
| `CMakeLists.txt` | Copiar os novos arquivos da web para `build-web/` |
| `tools/publicar_web.sh` | Conferir que os novos arquivos sobem com o tipo certo (`.webmanifest`) |
| `README.md`, `wiki/` | Textos da seção 9 |
| `src/main_web.cpp` | **Só no plano B** |

## 16. Fontes

- nipplejs: https://github.com/yoannmoinet/nipplejs e https://www.npmjs.com/package/nipplejs
- EmulatorJS (usa o nipplejs; referência de layout, GPL-3): https://github.com/EmulatorJS/EmulatorJS e https://emulatorjs.org/docs4devs/virtual-gamepad-settings
- virtual-gamepad-lib: https://github.com/KW-M/virtual-gamepad-lib
- virtualjoystick.js: https://github.com/jeromeetienne/virtualjoystick.js
- rokobuljan/gamepad e GDur/gamepad: https://github.com/rokobuljan/gamepad e https://github.com/GDur/gamepad
- html5-virtual-game-controller: https://github.com/jaggedsoft/html5-virtual-game-controller
- Tópico sugerido: https://github.com/topics/touchscreen-control
- MDN, controles de toque em jogos: https://developer.mozilla.org/en-US/docs/Games/Techniques/Control_mechanisms/Mobile_touch
- MDN, Fullscreen API, Screen Orientation API e Screen Wake Lock API: https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API, https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock e https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API

---

# Parte B: ratos que evoluem

> Vale para a **web e o `.exe`**: é lógica do jogo (C++), compartilhada pelas duas versões.

## 17. O pedido e o porquê

Feedback dos jogadores: **gostaram muito dos ratos**, que aparecem o jogo todo, mas **acharam repetitivos**.

Pedido do Diego (25/11):

- **Manter tudo** o que o rato já faz: movimentação, lógica, poderes (zigue-zague, mordida e recuo, fuga com pouca vida, roubo de itens).
- A cada **mudança de bioma**, o rato **evolui visualmente** (formas novas nos biomas 2, 3, 4, 5 e 6).
- A cada bioma, ele **ganha um poder novo**, com lógica (ligado ao lugar).
- **Sprites novos pelo Codex**, sempre com **movimentação 360°**, e **efeitos novos** para os poderes.
- Ser criativo nos poderes e em **como a evolução acontece**.

## 18. Como o rato é hoje

- **Dados** (`src/entidades/inimigos.cpp`, tabela `TABELA`): "Rato sombrio", atlas `rato`, vida 26, dano 6, agilidade 3, velocidade 140 (o mais rápido dos comuns), XP 8, corpo 16.
- **Comportamento** (`decidirRato`):
  - Corre em zigue-zague quando está longe e vai direto quando está perto.
  - Morde em bote curto (0,18 s, sem aviso no chão porque o dano é baixo) e recua.
  - Com menos de 30% da vida, foge por 2 s (uma vez).
- **Ladrão** (`atualizarLadroes` em `src/jogo/partida.cpp`):
  - Pega item do chão (nunca item de missão) e foge para o canto mais longe.
  - Se ficar 8 s fora da luz, some com o item.
- **Onde aparece** (`INIMIGOS_POR_BIOMA` em `src/jogo/partida.cpp`):

| Bioma | Nome | Rato aparece? |
|---|---|---|
| 0 | Rua de Derry (prólogo) | Não |
| 1 | Galeria pluvial | Sim (3) |
| 2 | O Barrens | Sim (3) |
| 3 | Neibolt Street | Sim (3) |
| 4 | Porões da cidade | Sim (3) |
| 5 | Siderúrgica Kitchener | Sim (2) |
| 6 | Cisterna | **Não** (precisa entrar, ver seção 23) |
| 7 | O Covil | Sim (1) |

- **Sprite:** `assets/jogo/rato.png`, folha 4 × 4 de 32 × 32 (colunas: parado, passo A, passo B, ataque; linhas: baixo, esquerda, direita, cima). As 4 direções estão certas. Não tem diagonais.
- Os chefes já usam folhas de **8 direções** (`<atlas>_8dir`, 5 × 5: linhas baixo, baixo-direita, direita, cima-direita, cima; a esquerda é o espelho), escolhidas pelo `rumo` do inimigo (`octanteDoRumo`, `LINHA_OCTANTE`, `ESPELHO_OCTANTE` em `src/cenas/cena_sala.cpp`). **Todo inimigo já tem `rumo`**, então o rato pode usar o mesmo esquema.

## 19. Regras de projeto da evolução

1. **O rato continua sendo `TipoInimigo::Rato`.** A forma é um dado novo (`forma`, de 1 a 6) escolhido pelo bioma na hora de nascer. Assim, tudo o que já existe (IA, ladrão, tabelas de spawn, pontuação, testes) continua valendo sem duplicar código.
2. **Um poder por forma, só o daquele bioma.** A forma do bioma 4 não carrega os poderes dos biomas 2 e 3. Motivo: leitura clara em combate e balanceamento sob controle. A evolução aparece no **visual**, que herda marcas da forma anterior (decisão pendente B1).
3. **Todo poder é anunciado antes de causar dano** (regra do PRD: "todos anunciados no chão"), com pelo menos 0,4 s de aviso, e **o aviso é um sprite** (regra do Diego: nada de retângulo ou círculo desenhado).
4. **Todo poder tem resposta do jogador:** desviar, dar dash, usar o clarão ou matar rápido.
5. **Números iniciais conservadores.** O valor final vem da medição com o piloto automático, como foi feito com os chefes.
6. A vida continua subindo 15% por bioma (`ESCALA_VIDA_POR_BIOMA_PCT`), como hoje. O poder novo é o aumento de dificuldade; não somar mais vida.

## 20. Como a evolução acontece (o momento na tela)

**Na história:** a Coisa alimenta os ratos com o medo de cada lugar. Eles bebem do que o lugar tem (lodo, podridão, sangue, brasa, água escura) e mudam.

**No jogo:**

1. Na **primeira sala com ratos de um bioma novo** (2 a 6), o primeiro rato a surgir **não ataca de imediato: ele evolui na frente do Bill.**
2. Duração de **1,2 s**, durante a qual o rato fica **invulnerável e parado** (justo com o jogador):
   - o rato da forma anterior treme;
   - uma luz alaranjada das **Luzes Mortas** gira em volta dele (efeito `fx_evolucao`), com partículas do material do bioma (lodo, feridas, sangue, brasa ou água);
   - um clarão branco, e o sprite troca para a forma nova.
3. Aparece o texto flutuante **"Os ratos evoluíram: Rato do lodo"** (ou o nome da forma).
4. Daí em diante, **todos os ratos daquele bioma nascem na forma nova**.
5. A cena acontece **uma vez por tentativa** em cada bioma. Na vitrine de inimigos (`cena_vitrine.cpp`) e na wiki, cada forma ganha a sua entrada.
6. Som: um guincho de transformação (o Diego traz os sons, como combinado; até lá, sem som novo).

## 21. As cinco formas e seus poderes

### Bioma 1: Rato sombrio (a forma de hoje)

Sem mudança. Zigue-zague, mordida e recuo, fuga, roubo de itens. **Todas as formas abaixo mantêm isso.**

### Bioma 2 (O Barrens): **Rato do lodo**

- **Visual:** pelo encharcado e embolado, lodo verde-marrom escorrendo, duas sanguessugas grudadas nas costas, cauda pingando.
- **Poder: Mergulho no lodo.** Com o Bill entre 80 e 160 px e a recarga zerada (6 s):
  1. afunda no chão em 0,4 s (fica intocável);
  2. um rastro de bolhas (`fx_lodo_bolhas`) anda pelo chão até onde o Bill estava;
  3. no ponto de saída, as bolhas **fervem por 0,5 s** (o aviso);
  4. ele salta para fora com uma mordida (dano normal do rato) e volta ao comportamento base.
- **Lógica:** o Barrens é rio e pântano; é o bioma dos afogados e das sanguessugas.
- **Resposta do jogador:** sair de cima das bolhas que fervem ou dar dash.

### Bioma 3 (Neibolt Street): **Rato da Neibolt**

- **Visual:** magro, pelo falhado, feridas abertas como as do Leproso (o chefe do bioma), olhos vermelhos, barriga inchada.
- **Poder: Ninhada.** Ao morrer:
  1. a barriga treme por 0,4 s (o aviso, `fx_ninhada`);
  2. saem **2 filhotes**: 30% da vida, 120% da velocidade e 1 mordida cada; não roubam itens e dão pouca XP.
- **Lógica:** a casa da Neibolt é infestada e apodrecida.
- **Resposta do jogador:** afastar-se ao matar, ou usar golpes em área.
- Limite de segurança: no máximo 6 filhotes vivos por sala.

### Bioma 4 (Porões da cidade): **Rato do ralo**

- **Visual:** encharcado de sangue (o sangue que sobe pelos ralos), com fios de cabelo enrolados no corpo como o Cabelo do ralo, falhas de pelo pálidas.
- **Poder: Rastro de sangue.**
  - Enquanto corre, deixa poças de sangue (`fx_sangue_poca`) a cada 0,3 s.
  - As poças duram 3 s e somem aos poucos; no máximo 6 por rato.
  - Bill pisando na poça fica **35% mais lento** enquanto estiver nela.
- **Lógica:** controle de área que combina com as torretas do Cabelo do ralo; é o bioma do sangue.
- **Resposta do jogador:** contornar as poças, matar o rato cedo, ou dar dash por cima (o dash ignora a lentidão).

### Bioma 5 (Siderúrgica Kitchener): **Rato em brasa**

- **Visual:** pelo chamuscado, rachaduras alaranjadas acesas no corpo, brasas nas costas, cauda soltando fumaça, olhos de brasa.
- **Poder: Estouro de brasa.** Ao morrer:
  1. o corpo **acende por 0,8 s** (`fx_brasa_aviso` no chão, crescendo);
  2. explode em fagulhas (`fx_estouro_brasa`) num raio de 40 px, com dano de 10.
- **O estouro queima também os outros inimigos:** dá para atrair o rato para perto do grupo e usar a explosão a favor.
- **Lógica:** é o bioma do fogo, da fuligem e do Pássaro das Cinzas.
- **Resposta do jogador:** afastar-se ao ver o brilho.

### Bioma 6 (Cisterna): **Rei dos ratos**

- **Visual:** a lenda do "rei dos ratos": 3 ou 4 ratos com as caudas amarradas num nó, andando como uma massa só, com várias cabeças. Sprite maior (48 × 48).
- **Poder: Guincho do rei.** A cada 8 s:
  1. todas as cabeças se erguem por 0,6 s (o aviso, `fx_guincho` em ondas);
  2. **chama 2 filhotes** de dentro da água;
  3. deixa os ratos da sala em **frenesi** (30% mais rápidos por 3 s).
- **Mais lento e mais resistente** que o rato comum: corpo maior, velocidade 100, vida ×2. O XP sobe na mesma proporção.
- **Lógica:** a Cisterna é escura e cheia de água; o chefe é o Lobisomem (líder de matilha).
- **Limites:** 1 Rei por sala; no máximo 6 filhotes vivos por sala.
- **Resposta do jogador:** matar o Rei primeiro, ou usar o clarão no guincho (o clarão interrompe o guincho).

### Bioma 7 (O Covil)

Recomendação: os ratos do Covil nascem **sorteados entre as cinco formas**, como um resumo de todos os medos, com no máximo 1 Rei por sala (decisão pendente B2).

### Resumo

| Bioma | Forma | Poder | Aviso | Resposta |
|---|---|---|---|---|
| 1 | Rato sombrio | (os de hoje) | | |
| 2 | Rato do lodo | Mergulho no lodo | bolhas fervendo 0,5 s | sair de cima, dash |
| 3 | Rato da Neibolt | Ninhada (2 filhotes ao morrer) | barriga tremendo 0,4 s | afastar, golpe em área |
| 4 | Rato do ralo | Rastro de sangue (lentidão) | as poças estão à vista | contornar, dash |
| 5 | Rato em brasa | Estouro de brasa ao morrer | corpo acendendo 0,8 s | afastar; usar contra o grupo |
| 6 | Rei dos ratos | Guincho: filhotes e frenesi | cabeças erguidas 0,6 s | matar primeiro, clarão |
| 7 | Sorteio das formas | o da forma sorteada | | |

## 22. Sprites e efeitos a pedir ao Codex

Fluxo já usado no projeto:

1. Pacote de prompts gerado por script: `tools/prompts_v13_ratos.py` grava `instructions/Prompts-Assets-IT-v13-ratos.md`. Seguir o padrão dos pacotes v4 a v12: edita-se o script, não o `.md`.
2. Geração: `python tools/codex_sprites.py --md instructions/Prompts-Assets-IT-v13-ratos.md`.
3. Referências anexadas a cada prompt:
   - `assets/jogo/rato.png` (a forma base, para manter a família);
   - uma cena do bioma (ex.: `cena_b2_*`) para a paleta;
   - um efeito existente parecido.
4. **Regra do Diego:** mostrar os caminhos de todas as imagens geradas e **esperar aprovação** antes de usar no jogo.
5. Exportação: `tools/export_final.py` (grava em `assets/jogo/` e no `manifesto.txt`) e `tools/export_web.py` (pacote web).

**Movimentação 360°:** cada forma vem em folha `_8dir` (5 linhas: baixo, baixo-direita, direita, cima-direita, cima; a esquerda é o espelho), igual aos chefes. Colunas: parado, passo A, passo B, preparo, ataque.

| Arquivo | Folha | Quadro | Conteúdo |
|---|---|---|---|
| `rato_8dir.png` | 5 × 5 | 32 × 32 | A forma base em 8 direções (recomendado, para todos os ratos girarem igual; decisão B3) |
| `rato_lodo_8dir.png` | 5 × 5 | 32 × 32 | Rato do lodo |
| `rato_lodo_mergulho.png` | 4 × 1 | 32 × 32 | Afundando e saltando do lodo |
| `rato_neibolt_8dir.png` | 5 × 5 | 32 × 32 | Rato da Neibolt |
| `rato_filhote_8dir.png` | 5 × 5 | 24 × 24 | Filhote (Neibolt e Rei dos ratos) |
| `rato_ralo_8dir.png` | 5 × 5 | 32 × 32 | Rato do ralo |
| `rato_brasa_8dir.png` | 5 × 5 | 32 × 32 | Rato em brasa |
| `rato_rei_8dir.png` | 5 × 5 | 48 × 48 | Rei dos ratos |
| `fx_evolucao.png` | 8 × 1 | 48 × 48 | Luz das Luzes Mortas girando, clarão final |
| `fx_evolucao_materia.png` | 4 × 5 | 16 × 16 | Partículas por bioma (lodo, podridão, sangue, brasa, água) |
| `fx_lodo_bolhas.png` | 4 × 2 | 32 × 16 | Rastro de bolhas (linha 1) e fervura de aviso (linha 2) |
| `fx_ninhada.png` | 4 × 1 | 32 × 32 | Barriga tremendo e rompendo |
| `fx_sangue_poca.png` | 4 × 2 | 32 × 16 | Poças (4 variações) e o sumiço (linha 2) |
| `fx_brasa_aviso.png` | 4 × 1 | 48 × 24 | Brilho no chão crescendo |
| `fx_estouro_brasa.png` | 6 × 1 | 64 × 64 | Explosão de fagulhas |
| `fx_guincho.png` | 4 × 1 | 64 × 32 | Ondas do guincho |

Diretrizes para os prompts:

- Mesmo estilo dos assets do jogo: pixel art 16 bits, paleta escura, contorno escuro, luz vinda de cima à esquerda.
- Fundo transparente, sem texto e sem moldura.
- Pés na mesma linha base em todos os quadros (pivô "pes").
- Cada forma reconhecível como "o mesmo rato, mais monstruoso": mesma silhueta básica, cauda rosada, e marcas que se acumulam (decisão B1).
- O Rei dos ratos: horror, nunca cômico.

## 23. Implementação no código

| Onde | Mudança |
|---|---|
| `src/entidades/inimigos.h` | `Inimigo` ganha `forma` (0 = sombrio, 2 a 6) e campos dos poderes (recarga do mergulho, se está submerso, tempo da evolução) |
| `src/entidades/inimigos.cpp` | Tabela `FORMAS_RATO` (bioma → atlas, nome, poder, multiplicadores do Rei). `decidirRato` continua igual e chama o poder da forma (mergulho, rastro, guincho) |
| `src/jogo/partida.cpp` | Escolher a forma no spawn pelo bioma; tratar a morte (ninhada, estouro de brasa); poças de sangue (lista de poças, lentidão do Bill); filhotes; colocar o rato na lista da **Cisterna** (bioma 6), com no máximo 1 Rei por sala; Covil com sorteio de formas |
| `src/cenas/cena_sala.cpp` | `desenharInimigo`: se existir `<atlas da forma>_8dir`, desenha pelo `rumo` (mesmo esquema dos chefes); senão, a folha de 4 direções. Desenhar a evolução, as bolhas, as poças, o brilho, a explosão e o guincho, todos como sprites |
| `src/cenas/cena_vitrine.cpp` | Uma entrada para cada forma e para o filhote |
| Textos | "Os ratos evoluíram: <nome>"; nomes das formas; sem travessão |
| `tools/prompts_v13_ratos.py`, `instructions/Prompts-Assets-IT-v13-ratos.md` | Pacote de prompts (seção 22) |
| `assets/jogo/` e `manifesto.txt` | Folhas aprovadas e exportadas |
| `wiki/` e `README.md` | Página dos ratos e as formas |

Reaproveitar o que já existe:
- invocação de ratos (padrão `Invocar` dos chefes, "Ratos da galeria");
- lentidão e terreno (se já houver efeito de lentidão no Bill, reusar);
- efeitos de fogo (`fx_fogo`);
- texto flutuante (`texto(p, ...)`);
- fase "surgindo" do spawn.

## 24. Piloto automático

O piloto automático vale nota no trabalho (Parte 2 do enunciado). Ele precisa **continuar vencendo** com os ratos novos:

- sair de cima das bolhas que fervem (como já desvia de avisos no chão);
- não ficar parado em poça de sangue e preferir caminhos sem poça;
- afastar-se do rato em brasa que acendeu;
- priorizar o Rei dos ratos como alvo.

Medir com as partidas do piloto (taxa de vitória e tempo por bioma) antes e depois.

## 25. Testes e balanceamento

Testes novos (`tests/`, padrão `TESTE(...)`):

- Forma do rato por bioma (1 a 7) e sorteio no Covil.
- A evolução acontece uma vez por bioma na tentativa, deixa o rato invulnerável durante 1,2 s e não causa dano.
- **Cada poder anuncia antes do dano** (mínimo de 0,4 s) e o aviso é sprite.
- Mergulho: intocável enquanto submerso; sai onde o Bill estava; recarga de 6 s.
- Ninhada: 2 filhotes, limite de 6 por sala, filhote não rouba.
- Rastro: poças somem em 3 s; lentidão só dentro da poça; o dash ignora; no máximo 6 por rato.
- Estouro: dano só depois do aviso, só no raio, e atinge inimigos também.
- Guincho: filhotes e frenesi; limite de filhotes; o clarão interrompe; 1 Rei por sala.
- O rato continua roubando itens em todas as formas, e o ladrão continua sumindo depois de 8 s fora da luz.
- Folhas `_8dir` de todas as formas no manifesto (estender `t_animacao.cpp`).

Balanceamento: partidas do piloto em cada dificuldade, comparando mortes e tempo por bioma com a versão atual (`telemetria.csv`). Ajustar recargas, raio e dano até a dificuldade ficar parecida com a de hoje, só que mais variada.

---

# Parte C: inimigos que só olham para a tela

> Vale para a **web e o `.exe`**.

## 26. Diagnóstico

Os inimigos comuns usam uma folha 4 × 4 em que **cada linha é uma direção** (baixo, esquerda, direita, cima), e o jogo escolhe a linha pela direção do inimigo. Conferi as folhas ampliadas (25/11):

| Inimigo | Bioma | Situação |
|---|---|---|
| Rato sombrio | 1 a 5, 7 | Certo: 4 direções de verdade |
| Sombra encharcada | 1, 4, 5, 6, 7 | Certo |
| Sanguessuga alada | 2, 3, 5 | Certo |
| Balão perverso | 0, 1, 6, 7 | Não se aplica (é um balão) |
| **Boneco palhaço** | **3 (Neibolt) e 6 (Cisterna)** | **Errado:** nas linhas "esquerda" e "direita" ele está de frente para a tela; a linha "cima" está só em parte de costas; o ataque (braço erguido com a marreta) é de frente nas 4 linhas. É o que o Diego viu: ele anda de lado olhando para a tela. |
| Afogado | 2, 4 | **Suspeito:** as linhas de lado parecem de frente em parte dos quadros |
| Espectro de fuligem | 5, 6 | **Suspeito:** as linhas de lado parecem de frente |
| Cabelo do ralo | 4 | Não se aplica (fixo no ralo) |

**Confirmado em 28/11** com medida (diferença entre a linha de lado e a de frente, quadro a quadro; `tools/conferir_8dir.py`) e com as folhas ampliadas: boneco palhaço (0,115: de frente), espectro de fuligem (de costas mostra os olhos; ataque de frente), afogado (passos de lado de três quartos de frente; ataque das linhas direita e cima apontando para a esquerda) e, achado novo, a **sanguessuga alada** (na linha direita a boca aponta para a esquerda). As 4 entram no pacote v13 (P278 a P281). As folhas `_8dir` aprovadas medem de 0,39 a 0,68.

O teste atual (`animacao_todo_personagem_que_anda_tem_folha_de_4_direcoes`, em `tests/t_animacao.cpp`) só confere **o tamanho** da folha, não se o desenho de cada linha é mesmo de lado. Por isso o erro passou.

## 27. Correção

1. **Confirmar os suspeitos** (afogado e espectro) com captura dentro do jogo, andando para os lados.
2. **Gerar no Codex folhas `_8dir`** (5 × 5, mesmo esquema dos chefes e dos ratos) para o **boneco palhaço** e para os suspeitos confirmados, no mesmo pacote de prompts da Parte B (`Prompts-Assets-IT-v13`). O ataque do boneco (ele atira de longe) deve apontar para a direção de cada linha. Aprovação do Diego antes de usar.
3. O desenho em 8 direções da Parte B (seção 23) já atende esses inimigos: se existir `<atlas>_8dir`, usa; senão, a folha antiga.
4. **Teste-guarda novo:**
   - toda folha de inimigo que anda precisa existir em `_8dir`;
   - além disso, uma verificação simples de conteúdo: a linha "direita" não pode ser quase igual à linha "baixo". A comparação é por diferença de pixels, com tolerância; se for igual, ele está olhando para a tela.

---

# Parte D: visão geral

## 28. Ordem de execução e estimativa total

**Uma versão só (Diego, 28/11):** tudo desta rodada (Partes A, B, C e F) sai junto como **v1.1.0**. Nada é
publicado no meio do caminho; a Etapa 0 só prepara a AWS para guardar versões e voltar atrás.

| Ordem | Trabalho | Estimativa | Observação | Status |
|---|---|---|---|---|
| 0 | Versão e rollback (seção 33) | ½ dia | Antes de tudo: toda publicação depende dela | feita em 28/11 (commit `4811e87`, tag `v1.0.0`, AWS migrada para `releases/v1.0.0`) |
| 1 | Parte C: diagnóstico confirmado e prompts do boneco palhaço e dos suspeitos | ½ dia | Correção rápida, que o jogador já percebe | feita em 28/11 (4 folhas geradas e aprovadas pelo Diego) |
| 2 | Parte B: pacote de prompts dos ratos e geração no Codex | 1 dia, mais a espera da aprovação | Pode rodar **em paralelo** com a Parte A enquanto o Diego aprova as imagens | feita em 28/11 (16 assets gerados, conferidos e aprovados pelo Diego) |
| 3 | Parte A: controle na tela, menus por toque e tela cheia | 6 a 8 dias | Ver seção 10 | código feito em 28/11; Diego confirmou no iPhone real que o botão A ficou acessível depois do ajuste com visualViewport; demais telas de toque no aparelho ainda precisam de conferência; README/wiki na etapa 6 |
| 4 | Partes B, C e F: código (8 direções, formas, poderes, evolução, piloto, dano pelo chão, sons agrupados) | 4 a 5 dias | Depois das imagens aprovadas | Partes F e C feitas; Parte B feita em 28/11 (commit `80cf16e`: formas, poderes, evolução, save, vitrine, piloto). Defeitos achados e corrigidos: filhote da `b3_c04` fugindo para sempre; filhotes nascendo dentro da parede (seed 15434); piloto entrando na faixa de jatos acesos (seed 18) |
| 4b | Parte H: chefes 10% mais fortes e 10% mais ágeis (seção 36) | ½ dia | Antes do balanceamento | feita em 28/11 (commit da Parte H; Covil 10/10 no teste, 19/20 em 20 seeds) |
| 5 | Balanceamento com o piloto e testes | 1 a 2 dias | | feita em 28/11: Fácil 30/30, Normal 30/30, Difícil 28/30 (2 mortes, ambas para ratos; nenhum empate). v1.0.0: 30, 29 e 28. A 1ª medição achou um empate do piloto na quina de um pilar da `b1_chefe` (seed 17), corrigido com `corredorLivre`. Bateria: 347 testes, 0 falhas |
| 6 | Wiki, README, CHANGELOG, publicação da v1.1.0 na AWS, novo `.exe`, tag `v1.1.0` | ½ dia | | feita em 28/11: tag `v1.1.0` (`2976feb`), AWS `releases/v1.1.0` no ar desde 29/11 00:57 UTC (v1.0.0 guardada para rollback), conferida como jogador que volta (`tools/qa/qa_cache.mjs` e produção), `.exe` novo em `ECOS_APRESENTACAO` (cópia da v1.0.0 em `ECOS_APRESENTACAO_v1.0.0_backup`), wiki com a seção dos ratos |
| 3b | Parte G: o mapa (Derry, bioma, sala), pacote v14 de imagens | 3 a 4 dias, mais a aprovação | Depois dos menus por toque | feita (28/11) |
| 7 | Parte E: imagens v3 (feed e story) e texto do post com as notas da versão | ½ dia, mais a aprovação | Só depois de tudo no ar | feita em 28/11: 4 peças (feed e story com as artes antigas + feed "esgoto" e story "Neibolt" com artes novas geradas pelo Diego no Gemini), frases do Diego (controle tátil na tela do celular; controle físico por Bluetooth, mais imersivo), `divulgacao/scripts/montar_divulgacao_v3.py`; copiadas para o OneDrive |

**Total:** cerca de 13 a 17 dias de trabalho, mais o tempo de aprovação das imagens (sprites e divulgação). **Custo na AWS:** zero (arquivos estáticos; o pacote de imagens da web cresce alguns MB).

Regras de sempre:
- os 310 testes atuais com 0 falhas, mais os novos;
- não alterar teste para passar;
- textos sem travessão;
- `.exe` sem quebrar;
- mostrar os testes antes de enviar.

## 29. Todas as decisões pendentes

> **Decididas pelo Diego em 28/11/2026:** todas aprovadas como recomendado (A1 a A6, B1 a B6, C1, C2, E1, E2,
> V1, V2, V4), **exceto o V3**. Em vez de duas versões (v1.1.0 com o toque e v1.2.0 com os ratos), tudo sai
> junto numa versão só, a v1.1.0. Ele também trouxe o feedback da Parte F para avaliar (não acatar sem análise).
>
> - **V1.** Etapa 0: versão SemVer no código, tag `v1.0.0` no que está no ar, `CHANGELOG.md`, uma pasta por
>   versão na AWS, rollback interno, guardar as últimas 5 versões. Aprovado.
> - **V2.** Versão pequena no canto do menu e enviada junto com o feedback. Aprovado.
> - **V3.** Duas versões (v1.1.0 e v1.2.0). **Recusado:** uma versão só, v1.1.0.
> - **V4.** Commitar o plano e a linha nova do `.gitignore`. Aprovado.

**Parte A (controle na tela e tela cheia):**

- **A1.** Base: nipplejs (analógico) + botões feitos por nós, no estilo EmulatorJS? Recomendação: sim.
- **A2.** Rótulo dos botões: letra do Xbox + nome da ação embaixo? Recomendação: sim.
- **A3.** Botão discreto para esconder o controle da tela? Recomendação: sim.
- **A4.** Tela cheia (seção 8, 7 itens), incluindo "Adicionar à Tela de Início" no iPhone e "tela sempre acesa"? Recomendação: sim.
- **A5.** No modo toque, o menu principal vira uma grade de botões grandes (3 × 4), em vez da lista de hoje, porque a lista tem alvos de uns 18 px no celular, menores que um dedo? Recomendação: sim.
- **A6.** As telas que abrem durante o jogo (pausa, inventário, loja, altar de Eco, diálogo, mapa) também aceitam toque direto, além do controle na tela? Recomendação: sim.

**Parte B (ratos):**

- **B1.** Um poder por forma (só o do bioma) e o visual acumulando marcas das formas anteriores? Recomendação: sim. A alternativa é acumular os poderes, mais caótico e difícil de balancear.
- **B2.** No Covil, ratos sorteados entre as cinco formas? Recomendação: sim, com no máximo 1 Rei por sala.
- **B3.** Refazer também o rato base em 8 direções, para todos os ratos girarem igual? Recomendação: sim.
- **B4.** Colocar o rato na Cisterna (bioma 6), onde hoje ele não aparece? Necessário para existir o Rei dos ratos. Recomendação: sim.
- **B5.** Nomes das formas: Rato do lodo, Rato da Neibolt, Rato do ralo, Rato em brasa, Rei dos ratos. Aprovar ou trocar.
- **B6.** Os cinco poderes da seção 21. Aprovar, trocar ou ajustar.

**Parte C (inimigos que olham para a tela):**

- **C1.** Gerar o boneco palhaço em 8 direções e corrigir também o afogado e o espectro, se confirmados? Recomendação: sim.
- **C2.** Adicionar o teste-guarda de conteúdo (linha "direita" diferente da linha "baixo")? Recomendação: sim.

**Parte E (divulgação):**

- **E1.** Frases das imagens v3 (seção 31). Aprovar ou trocar.
- **E2.** Mencionar os ratos que evoluem nas imagens, ou só no texto do post? Recomendação: só no texto (a imagem fica limpa e legível).

---

# Parte E: divulgação da nova versão

> Fazer **por último**, depois que as Partes A, B e C estiverem publicadas e testadas (a divulgação não pode prometer o que ainda não está no ar).

## 30. O que muda na divulgação

As imagens e o texto de 24/11 dizem que no celular e no tablet **é preciso um controle**. Com a Parte A, isso deixa de ser verdade. Nova mensagem:

- **Agora dá para jogar tocando na tela** do celular e do tablet (Android e iOS).
- **Para uma experiência mais imersiva, use um controle** por cabo ou Bluetooth (Xbox, PlayStation, Switch, 8BitDo).
- No computador, continua: teclado ou controle.
- Novidades de jogo da Parte B (ratos que evoluem a cada bioma) e da Parte C (inimigos girando em 360°).

## 31. Imagens: feed e story v3

**Base: as mesmas artes de hoje, sem gerar arte nova.** Refazer só os textos por cima das artes originais limpas (sem texto), que já estão no projeto:

| Arquivo | O que é |
|---|---|
| `D:\algoritmos_prog_2\divulgacao\arte_feed_codex.png` | Arte limpa do feed (gerada pelo Codex em 24/11) |
| `D:\algoritmos_prog_2\divulgacao\arte_story_codex.png` | Arte limpa do story |
| `D:\algoritmos_prog_2\divulgacao\scripts\montar_divulgacao_v2.py` | Script que escreveu os textos da v2: fontes do jogo (Gelasio e NotoSans, de `third_party/fontes`), sombra difusa atrás dos textos e contorno escuro nas letras |
| `D:\algoritmos_prog_2\divulgacao\scripts\montar_divulgacao.py` e `codex_divulgacao.py` | A v1 e a geração das artes pelo Codex (referência) |

Como fazer:

1. Copiar `montar_divulgacao_v2.py` para `montar_divulgacao_v3.py` e trocar só as frases. Manter o layout, as fontes e o tratamento de legibilidade aprovados na v2.
2. Gravar `ecos_de_derry_feed_v3.png` (1080 × 1350) e `ecos_de_derry_story_v3.png` (1080 × 1920) em `D:\algoritmos_prog_2\divulgacao\`. **A v1 e a v2 ficam intactas.**
3. No story, respeitar as áreas que o Instagram cobre (cerca de 270 px no topo e 380 px na base), como na v2.
4. Mostrar as duas imagens ao Diego e, depois da aprovação, copiar para `C:\Users\diego\OneDrive - UNIVALI\Imagens\divulgacao_ecos_de_derry\`, ao lado das v2.

Frases propostas (decisão E1):

| Peça | Hoje (v2) | Proposta (v3) |
|---|---|---|
| Feed, base | "Roguelike de ação em pixel art" / "JOGUE GRÁTIS NO NAVEGADOR" / "ecosdederry.click" | "Roguelike de ação em pixel art" / "AGORA COM CONTROLE NA TELA" / "ecosdederry.click" |
| Feed, linha extra (nova) | | "Celular, tablet ou PC · com controle, ainda melhor" |
| Story, topo | "JOGUE GRÁTIS NO NAVEGADOR" / "ecosdederry.click" | igual |
| Story, base | "Roguelike de ação em pixel art" / "Teclado ou controle · ranking mundial" | "Agora com controle na tela no celular" / "Com controle por cabo ou Bluetooth, ainda mais imersivo" |
| Rodapé (as duas) | "Projeto acadêmico não oficial, inspirado em IT, de Stephen King" | igual |

Regras: sem travessão; texto curto e legível no celular; conferir que nenhuma frase passa por cima do balão, dos olhos amarelos ou do rosto das crianças.

## 32. Texto do post e notas da versão

Reescrever o post de WhatsApp, Facebook e LinkedIn (o de 24/11) com uma seção de **notas da versão** no começo, para quem já jogou:

```
🆕 NOVIDADES DA VERSÃO

📱 Controle na tela: agora dá para jogar tocando na tela do celular e do tablet (Android e iOS), sem precisar de controle.
🎮 Para uma experiência mais imersiva, conecte um controle por cabo ou Bluetooth (Xbox, PlayStation, Switch ou 8BitDo).
⛶ Tela cheia automática no celular e no tablet (no iPhone: Compartilhar → Adicionar à Tela de Início).
🐀 Os ratos evoluem: a cada região de Derry eles ganham uma forma nova e um poder novo.
🔄 Inimigos girando em 360°: o boneco palhaço e outros agora encaram você de qualquer lado.
```

E atualizar a seção "ONDE JOGAR" do post:

```
💻 ONDE JOGAR

🖥️ No computador: teclado ou controle, por cabo ou Bluetooth.
📱 No celular e no tablet: tocando na tela, com a tela deitada. Para mais imersão, conecte um controle por cabo ou Bluetooth. Prefira o Wi-Fi: o jogo baixa cerca de 60 MB.

🎮 Funciona com controles de Xbox, PlayStation, Nintendo Switch e 8BitDo. As dicas na tela mostram as letras do seu controle.
```

O restante do post de 24/11 (história, como jogar, conta, ranking, feedback, aviso legal, link do GitHub, hashtags) continua, revisado para não contradizer as novidades. Ajustar também o tamanho do download, se mudar com as imagens novas dos ratos.

---

# Etapa 0 e Parte F (acrescentadas em 28/11)

## 33. Versão e rollback

**Pedido do Diego (28/11):** o jogo está na **v1.0.0**. Tudo o que sair daqui em diante é versionado no padrão
da comunidade (SemVer) e toda publicação na AWS precisa permitir voltar à versão estável anterior. O rollback
é uma ferramenta nossa: não aparece no jogo.

### Diagnóstico (28/11)

- Não havia número de versão no código nem tags no git.
- O `tools/publicar_web.sh` grava `index.html`, `.js`, `.wasm`, `.data` e o resto **por cima** dos anteriores na
  raiz do bucket. O bucket não tem versionamento. Uma publicação quebrada não tinha volta.
- O que está no ar é exatamente o build do commit `8e0fdea` (hashes de `index.html`, `index.js`, `index.wasm` e
  `auth.js` conferidos contra o S3 em 28/11). Esse commit vira a `v1.0.0`.

### Regras de versão (SemVer)

| Mudança | Exemplo | Número |
|---|---|---|
| Correção que não muda o jeito de jogar | bug no ranking, texto errado | `1.0.1` |
| Novidade que **não** quebra o memory card | controle na tela, ratos que evoluem | `1.1.0` |
| Mudança que quebra o memory card ou o ranking | formato novo de save sem conversão | `2.0.0` |

- **Fonte única:** o arquivo `VERSAO` na raiz (ex.: `1.1.0`). O CMake lê e passa ao C++ (`ECOS_VERSAO`) nas duas
  versões; a web também lê de lá (feedback e cache). Durante o desenvolvimento, `1.1.0-dev`.
- **Git:** tag anotada `vX.Y.Z` no commit publicado e uma entrada no `CHANGELOG.md` (formato "Keep a Changelog",
  em português).
- **No jogo:** o número aparece pequeno no canto do menu inicial e vai junto com cada feedback (decisão V2).

### Como a AWS guarda as versões

```
s3://it-ecos-de-derry-172760/
  releases/v1.0.0/  index.html index.js index.wasm index.data auth.js menu.jpg config.json assets/musics/...
  releases/v1.1.0/  ...
  interno/          (código da Lambda; continua fora do alcance do CloudFront)
CloudFront E2LGH108B226LZ  ──origin path──►  /releases/v1.1.0   (a versão no ar)
```

- **Publicar** sobe a versão inteira para `releases/vX.Y.Z/` e só então troca o *origin path* do CloudFront e
  invalida o cache. Recusa versão `-dev` e recusa sobrescrever uma pasta que já existe.
- **Rollback** é só trocar o *origin path* de volta e invalidar o cache: 1 a 5 minutos, sem reenviar nada.
- **Cache:** o `index.html` continua sem cache; os arquivos pesados ganham `?v=X.Y.Z` no endereço, para nenhum
  navegador misturar o `index.html` novo com o `.wasm` antigo durante os 5 minutos de cache.
- **Política do bucket:** passa a liberar `releases/*` ao CloudFront (a pasta `interno/` continua fechada).
- **Guardar as últimas 5 versões** e nunca apagar a que está no ar nem a anterior a ela.
- **Backend (Lambda, Cognito, API):** esta rodada não mexe nele. Se um dia mexer, a volta é reimplantar o
  `web/infra.yaml` e a Lambda da tag anterior (`tools/configurar_nuvem.sh` no checkout da tag).
- **Custo:** cerca de 76 MB por versão no S3, menos de US$ 0,01 por mês com 5 versões, no bucket que já existe
  e já etiquetado. A troca de *origin path* não custa nada; as invalidações ficam dentro das 1.000 grátis por mês.

### Comandos (internos)

| Comando | O que faz |
|---|---|
| `bash tools/publicar_web.sh` | Publica a versão do arquivo `VERSAO` em `releases/vX.Y.Z/` e a coloca no ar |
| `bash tools/publicar_web.sh listar` | Lista as versões guardadas e marca a que está no ar |
| `bash tools/publicar_web.sh rollback` | Volta para a versão que estava no ar antes da atual |
| `bash tools/publicar_web.sh ativar vX.Y.Z` | Coloca no ar uma versão guardada qualquer |
| `bash tools/publicar_web.sh migrar` | Uma vez só: copia o que está na raiz para `releases/v1.0.0/` e aponta o CloudFront para lá |
| `bash tools/publicar_web.sh previa` | Sobe o build atual (pode ser `-dev`) em `releases/previa/`, servido em `ecosdederry.click/previa/index.html`, **sem mudar o que está no ar**. Para testar no celular antes de publicar (acrescentado em 28/11) |

### Testes da Etapa 0

- O script em modo ensaio (`ECOS_ENSAIO=1`) imprime os comandos da AWS sem executar; conferir a sequência de
  publicar, ativar, rollback e limpeza.
- Teste do jogo: a versão do `VERSAO` chega ao C++ e o texto da versão segue o formato `X.Y.Z` ou `X.Y.Z-dev`.
- Depois da migração (com o ok do Diego): o site responde igual, os hashes dos arquivos servidos batem com os
  da `v1.0.0`, e um ensaio de rollback para a própria `v1.0.0` funciona.

## 34. Ajustes do feedback de 28/11

O Diego trouxe dois feedbacks de jogadores e pediu para **avaliar** se estão certos antes de mexer.

### F1. Tomar dano estando fora do aviso no chão

**Avaliação: o jogador tem razão.** Conferido no código em 28/11:

- O dano dos golpes inimigos usa o **corpo inteiro** do Bill: `areaToca(area, hurtboxJogador(bill))`, um
  retângulo de 16 × 30 px que sobe dos pés até a cabeça (`src/entidades/jogador.cpp`).
- O aviso é desenhado **no chão**, e não chega até a borda real da área (`paraCadaPontoDaArea`, em
  `src/cenas/cena_sala.cpp`): no círculo, até 85% do raio; no arco, a 65% do raio e em 80% do ângulo; na linha,
  só no eixo, sem a largura.
- Resultado: um golpe que vem do lado de cima da tela acerta a cabeça do Bill com os pés até **30 px fora** das
  rachaduras; nos outros lados, a diferença é a borda que o aviso não mostra. O comentário em
  `src/render/efeitos.cpp` ("o que se vê é exatamente o que acerta") valia para as formas geométricas antigas; a
  troca por sprites (17/11) quebrou essa garantia sem ninguém perceber.

**Correção proposta:**

1. Golpe inimigo **anunciado no chão** (os que passam por `Aviso`) acerta pela **pegada** do Bill (uma área
   pequena em volta dos pés), e não pelo corpo. Chão contra chão, como o jogador lê a cena.
2. Os sprites do aviso passam a cobrir a área **até a borda real** (círculo até o raio, arco no ângulo todo e em
   mais de uma distância, linha também na largura).
3. O que não tem aviso (mordida do rato, contato, projétil no ar) continua pelo corpo.
4. Teste-guarda novo: para cada forma de área, o Bill com os pés logo fora do ponto mais externo do aviso **não**
   toma dano, e com os pés em cima do aviso toma.
5. O jogo fica um pouco mais justo (e um pouco mais fácil): medir de novo com o piloto na etapa de balanceamento.

### F2. Sons repetidos tocando juntos (quebrar 4 caixas de uma vez)

**Avaliação: o jogador tem razão.** Cada som do quadro toca separado (`for (IdSom som : p.sons) tocarEfeito(som)`,
em `src/cenas/cena_sala.cpp`). Quatro caixas no mesmo golpe tocam o mesmo arquivo 4 vezes no mesmo instante: soma
4 vezes o volume e estoura. No `.exe`, ainda gasta 4 das 8 vozes do mixer; na web não há limite nenhum. No modo
assistir em ×4, piora.

**Correção proposta** (uma função pura nas regras, testável, usada pelas duas versões):

1. No mesmo quadro, o mesmo som toca **uma vez só**, um pouco mais alto quando são vários (por exemplo,
   +25% por repetição, no máximo 1,5×).
2. O mesmo som de novo em menos de 60 ms também vira um só (quebras em cadeia, vários ratos morrendo juntos).
3. Sons diferentes continuam tocando juntos (o golpe, a caixa e a moeda são informação diferente).
4. Testes: 4 caixas no mesmo quadro → 1 som; o mesmo som 80 ms depois → toca; sons diferentes → todos tocam.

---

# Parte G: o mapa (aprovado pelo Diego em 28/11 para a v1.1.0)

## 35. O mapa de Derry e do bioma

**Pedido do Diego (28/11), depois do teste da prévia:** um botão de mapa seria interessante, desde que o mapa seja
bonito ("desenhar um mapa foda, ou pedir pro Codex gerar"), condizente com a realidade do jogo, mostre a posição do
personagem corretamente e todos os biomas, com zoom no bioma atual, e seja coerente com a realidade, o design e a
história do jogo.

**Situação hoje:** o comando Mapa existe (tecla M, LT no controle), mas nenhuma tela o usa: o "Diário/minimapa" foi
planejado e nunca feito. O botão Mapa saiu do controle da tela em 28/11 porque não levava a lugar nenhum.

**Como cada bioma é de verdade** (`src/jogo/tentativa.h`): uma sequência de cerca de 8 etapas (entrada, combates com
bifurcação de portas como em Hades, tesouro ou altar de Eco, a sala da Chave do Medo, loja ou refúgio, resgate, chefe),
sorteada a cada tentativa. O mapa mostra essa rota real, e não um desenho fixo.

### Proposta: três níveis de zoom, no estilo do Clube dos Perdedores

1. **Derry (visão geral):** uma ilustração de mapa feita à mão pelos Perdedores (papel velho, lápis de cor, anotações
   das crianças, manchas), com os 8 lugares da história no lugar certo da cidade: a Rua de Derry (o bueiro do Georgie),
   a Galeria pluvial, os Barrens, a Casa da Rua Neibolt, os Porões, a Siderúrgica Kitchener, a Cisterna e o Covil
   (embaixo de tudo). Lugares já vencidos riscados com o nome do medo; o atual com o marcador do Bill; os próximos
   esboçados, sem revelar o que há neles. Arte nova pelo Codex (com aprovação).
2. **O bioma atual (zoom):** a rota da tentativa como um diário de caminho: as salas concluídas, a atual (com o Bill),
   as portas escolhidas, as bifurcações não tomadas apagadas, e as próximas só até onde as portas mostram (como no
   jogo). Ícones de cada tipo de sala (combate, tesouro, Eco, loja, refúgio, resgate, chefe) em sprite, sem formas
   geométricas.
3. **A sala atual:** a planta da sala desenhada como no papel, **só com o que o Bill já viu** (o jogo já guarda a memória
   do que foi visto), as portas e o Bill na posição exata. Sem inimigos: o mapa não revela o que o jogador não vê
   (mesma regra do piloto automático).

- **Abrir e navegar:** tecla M, LT no controle e um botão Mapa no controle da tela (volta quando o mapa existir). Dentro
  dele, LB/RB ou ← → trocam o nível de zoom; B ou Esc fecham; no toque, as abas e o fechar aceitam o dedo. O jogo fica
  pausado enquanto o mapa está aberto (como a pausa).
- **Web e `.exe`:** é lógica e desenho do jogo (C++), vale para as duas versões.
- **Testes:** a montagem do mapa vira uma função pura nas regras (`montarMapa(partida)`), testada: posição do Bill,
  salas vistas, rota e bifurcações, sem revelar sala futura nem inimigo; dicas com o botão do dispositivo em uso; textos
  sem travessão; o piloto continua vencendo.
- **Assets pelo Codex (pacote v14, com aprovação):** a ilustração do mapa de Derry (16:9, opaca), os ícones dos tipos
  de sala, o marcador do Bill (a cabeça dele, no estilo dos retratos), as peças de papel e tinta para desenhar a planta
  da sala, e a moldura do diário.
- **Estimativa:** 3 a 4 dias de código, mais a geração e a aprovação das imagens.

**Decisão G1 (Diego, 28/11): o mapa entra nesta versão, a v1.1.0.** Vem depois dos menus por toque (usa a mesma navegação por toque nas abas); assets no pacote v14, com aprovação.

**Feito (28/11):**
- `src/jogo/mapa.*` (pura): `montarMapa` com a rota do bioma (feitas, atual, porta escolhida, bifurcação apagada; a
  etapa seguinte com os ícones das portas; o resto como "?", sem revelar o chefe), a planta da sala só com as células
  vistas (sem inimigos) e o Bill em células.
- A partida guarda `escolhas` (a porta de cada etapa); vai no memory card como chave **opcional** `escolhas=` (save da
  v1.0.0 carrega igual, com a rota sem destaque). `Pendencia::Mapa`: M, LT ou o botão Mapa; ← → e LB/RB trocam a aba;
  B, Esc, M ou Pausa fecham; o mundo congela. Fora da tentativa (Clube, prólogo) só a aba Derry.
- `src/cenas/tela_mapa.*`: abas Derry, Este lugar e Esta sala; etiquetas na fonte do jogo (os 8 lugares por
  `nomeBioma`, mais Rio Kenduskeag, O Canal, Ponte e Igreja); vencidos riscados, o atual com a cabeça do Bill.
  Toque: abas, deslizar e ‹ Voltar. Botão Mapa de volta ao controle da tela (LT). Rodapé do jogo: "{MAPA} mapa"; a
  ficha só aparece quando há pontos.
- Testes: `tests/t_mapa.cpp` (5). QA: `tools/qa/qa_mapa.mjs` (5/5, com fotos das três abas).

---

# Parte H: chefes 10% mais fortes e 10% mais ágeis (pedido do Diego, 28/11)

## 36. O pedido e como fazer

**Pedido do Diego (28/11/2026):** todos os chefes de todos os biomas ficam **10% mais fortes e 10% mais ágeis**, nos
três níveis (Fácil, Normal e Difícil). Entra na v1.1.0. Vale para a web e o `.exe` (é balanceamento do jogo).

**Interpretação recomendada (confirmar com o Diego antes de implementar):**

| Pedido | O que muda | Onde |
|---|---|---|
| 10% mais fortes | Vida e dano dos chefes × 1,10, em cada dificuldade: `forca_chefes_pct` passa de 88/100/100 para **97/110/110** | `data/balanceamento.txt` (a alavanca já existe; vale para as duas fases de cada chefe e para o Pennywise IV, que ainda tem o `forca_covil_pct` por cima) |
| 10% mais ágeis | Velocidade de movimento dos chefes × 1,10 **e** o atributo Agilidade × 1,10 | alavanca nova `velocidade_chefes_pct = 110 110 110` em `data/balanceamento.txt` (como a `velocidade_inimigos_pct` dos comuns), lida em `src/jogo/dificuldade.cpp` e aplicada onde o chefe nasce (`src/jogo/partida.cpp`, junto do `forcaChefes`) |

**O que NÃO muda (justiça, regra do PRD):** o tempo dos avisos no chão continua o mesmo (mínimo de 0,4 s); "mais ágil"
não pode virar golpe sem aviso. Se o Diego quiser também ataques mais frequentes (recargas 10% menores), é uma decisão
separada (H1), porque mexe no ritmo de todos os padrões.

**Testes e balanceamento:**
- Teste novo: os parâmetros lidos do arquivo real (97/110/110 e 110/110/110) e a vida, o dano e a velocidade de um chefe
  nascido em cada dificuldade.
- Os testes atuais de chefe e do piloto continuam com 0 falhas (nenhum teste é alterado para passar).
- Medir com o piloto (`--simular 30` nas três dificuldades) antes e depois, junto do balanceamento dos ratos (etapa 5).
  Se a taxa de vitória cair muito (o Covil no Difícil já foi ajustado em 24/11), mostrar os números ao Diego antes de
  compensar qualquer coisa.

**Decidido pelo Diego (28/11):** a interpretação acima está aprovada; H1 fica como recomendado, isto é, os chefes **não** passam a atacar mais vezes (recargas e avisos iguais).

**Feito em 28/11:** a agilidade extra vale como esquiva e erro do Bill **fora da recuperação** (a janela de punição anunciada
não ganha agilidade extra). Medido no Covil com o piloto: linha de base 20/20 em 20 seeds; só a força 20/20; força +
velocidade 20/20; com a esquiva extra também na janela, 17/20 (o Pennywise IV da fase 3 só toma dano na janela); com a
regra da janela, 19/20 (uma derrota com o chefe a 1%) e 10/10 nas seeds do teste. Os 4 testes de chefe que fixavam a vida
da tabela passaram a medir pela vida do próprio chefe (ok do Diego).

---

## 37. Saves entre versões (pedido do Diego, 28/11)

**Pedido:** quem já tem jogo salvo tem que continuar do mesmo ponto em que parou na versão nova. Isso vale para o
memory card (15 blocos), o perfil (Lembranças, talentos, contadores) e os recordes, no `.exe` e na conta da web (o mesmo
formato, guardado no S3).

**Situação em 28/11:** nada do formato mudou desde a v1.0.0 (`git diff v1.0.0` vazio em `salvamento`, `perfil`,
`recordes`, `data/salas` e na Lambda). O que entrou na v1.1.0 até aqui (toque, controle na tela, avisos, sons) não toca
no save.

**Guarda automática:** `tests/t_compatibilidade_saves.cpp` lê arquivos **congelados** no formato da v1.0.0
(`tests/dados/compat_saves_v1.0.0/`: um bloco no meio de uma tentativa e um perfil), restaura a partida no mesmo ponto e
deixa o piloto jogar; também confere que uma chave desconhecida não quebra a leitura. Nunca regerar esses arquivos.

**Regras para toda versão:**
1. Nunca remover nem renomear o id de uma sala (o bloco guarda a sala e o plano do bioma pelos ids).
2. Dado novo vai numa **chave nova, opcional e com valor padrão**. Nunca mudar o tamanho das listas estritas do bloco
   (`atributos` 4, `equipamento` 10, `progresso` 3, `pactos` 2, `lanterna` 2, `efeitos_ms` 3).
3. `VERSAO_BLOCO` continua 1 enquanto o formato for compatível. Quebrar o save = versão MAIOR (2.0.0), com conversão e
   decisão do Diego.
4. **Rollback:** como o leitor ignora chave desconhecida, a versão anterior lê o save da nova. Antes de publicar, rodar os
   testes de compatibilidade; se a versão nova gravar chaves novas, conferir com o build da tag anterior que o save novo
   ainda carrega nela.
5. Partes que vão mexer em estado salvo nesta versão: a evolução dos ratos ("já evoluiu neste bioma") e o mapa (as salas
   vistas): as duas entram como chaves novas e opcionais. Save antigo sem elas = começa do zero naquele detalhe, sem erro.


# Depois da v1.1.0: reforço temporário da AWS (pedido do Diego, 28/11)

## 38. Script para aguentar 20 jogadores por N horas e voltar sozinho

- **Pedido:** um script e um passo a passo (`docs/ESCALAR-AWS.md`) que qualquer IA execute com credenciais temporárias
  ou perfil SSO: aumenta os recursos por N horas (parâmetro), volta sozinho ao estado atual, sem perder saves, versão
  ou domínio, e sem o jogador perceber. Só depois da v1.1.0 publicada.
- **Avaliação:** o jogo roda no aparelho (resolução e fluidez não dependem da AWS); o CloudFront já aguenta muito mais.
  O que limita é o backend: API com 20 pedidos/s (pico 60), Lambda com 128 MB e **10 execuções simultâneas na conta**
  (só aumenta com pedido de cota, que o Diego não quer por enquanto).
- **Proposta:** `tools/escalar_aws.sh ligar --horas N | estado | desligar` (com ensaio), subindo o limite da API e a
  memória da Lambda; a volta automática por um agendamento único do EventBridge Scheduler (etiqueta
  `projeto=ecos-de-derry`). Não toca no bucket dos saves, no CloudFront, nas versões nem no domínio.
- **Antes:** medir com 20 jogadores simulados para saber se o reforço é necessário.

## 39. Cache de versões no navegador (pedido do Diego, 28/11)

- **Risco encontrado:** a prévia era sobrescrita repetidamente com a mesma versão `1.1.0-dev`; o navegador podia
  guardar `index.wasm`, `index.data` e scripts por 24 h e abrir código antigo mesmo após atualizar o HTML. A versão
  publicada usa uma pasta imutável por versão, mas deve atualizar sozinha quando o jogador reabrir o site.
- **Implementado localmente:** `tools/publicar_web.sh previa` gera uma chave exclusiva para os endereços dos arquivos
  em cada envio. `window.ecosVersao` continua sendo a versão do jogo; `window.ecosCacheTag` determina o endereço de
  `.wasm` e `.data`. O HTML e `config.json` publicados passam a usar `Cache-Control: no-store, max-age=0`; o script
  espera a invalidação do CloudFront terminar antes de anunciar a prévia, publicação ou rollback como prontos.
- **Validar antes da v1.1.0:** no mesmo navegador e perfil, abrir uma prévia, enviar outra, reabrir e conferir a nova
  chave no HTML e nos pedidos de `.wasm`/`.data`; conferir cabeçalhos HTTP reais e que o site principal segue na v1.0.0.
- **Alçapão:** após morrer e voltar ao Clube, a tela de dificuldade estava no desenho antigo. Menu inicial e alçapão
  agora usam a mesma função de três cartas; a escolha por toque no alçapão segue com dois toques. Build nativo passou;
  QA Web geral passou (menus, mapa, versão, integração e toque). Conferência visual do alçapão segue pendente.
