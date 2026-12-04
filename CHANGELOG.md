# Notas das versões

Todas as mudanças que chegam a quem joga ficam registradas aqui. O formato segue o
[Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e os números seguem o
[Versionamento Semântico](https://semver.org/lang/pt-BR/):

- **correção** (`1.0.1`): conserta algo sem mudar o jeito de jogar;
- **menor** (`1.1.0`): novidade que não quebra o memory card nem o ranking;
- **maior** (`2.0.0`): mudança que quebra o memory card ou o ranking.

A versão fica no arquivo `VERSAO`, aparece no canto do menu inicial e vai junto com cada feedback da web. Cada
versão publicada tem uma tag `vX.Y.Z` no git e uma pasta própria na AWS, o que permite voltar à anterior.

## [1.2.2] - 03/12/2026

### Correções
- No alçapão do Clube, depois de morrer, esquerda e direita (setas, direcional e analógico do controle) não trocavam a
  carta de dificuldade: só cima e baixo andavam, e no controle parecia atraso. Agora as quatro direções escolhem.
- No Android, o jogo só entrava em tela cheia no segundo toque. Agora o primeiro toque basta.
- Jogando com controle no Android fora da tela cheia, um aviso pequeno ensina o caminho: tocar uma vez na tela ou
  instalar o jogo pelo menu do Chrome. O navegador não aceita botão de controle para abrir a tela cheia.

### Equilíbrio
- Pennywise IV: os círculos das Luzes Mortas ficaram 20% maiores; ficar dentro da luz dos amigos estava apertado demais.

## [1.2.1] - 28/11/2026

### Correções
- A banca do Elias no Covil tinha um sorteio de 3 itens, um de cada, e até chave enferrujada no fim do jogo. Agora o
  estoque é fixo e pensado para o Pennywise IV: 2 kits de cura, 2 barquinhos de papel, 2 baterias, 2 fichas de coragem
  e a defesa que falta (escudo, melhoria de arma ou tônico).
- Em qualquer loja, dá para comprar mais de uma unidade do mesmo item, enquanto houver estoque, dinheiro e espaço; a
  linha mostra quantas restam.

## [1.2.0] - 28/11/2026

### Novidades
- **A última banca do Elias**: na escada de brinquedos, a primeira sala do Covil, dá para comprar antes de enfrentar o
  Pennywise IV.

### Correções
- No Clube, "Voltar ao menu principal" confirmado com Enter ou com o A do controle abria a escolha de dificuldade: o
  botão ainda apertado contava como um aperto novo no menu. Agora o botão segurado na troca de tela só vale depois de solto.
- No celular, o primeiro diálogo do prólogo falava das teclas do PC ("Use WASD"); agora fala do analógico da tela.

## [1.1.0] - 28/11/2026

### Novidades
- **Celular e tablet**: controle na tela durante a partida (analógico sempre à vista, botões no estilo do controle do
  Xbox, o × esconde só os botões) e todos os menus por toque direto, do menu inicial ao memory card. Nos menus, só os
  botões que servem naquela tela.
- **Tela cheia**: no Android entra sozinha no primeiro toque; no iPhone, pela opção "Adicionar à Tela de Início" (o
  jogo vira um app com ícone próprio). A tela não apaga durante a partida.
- **Mapa** (M, LT ou o botão Mapa no celular): Derry desenhada pelos Perdedores, o caminho do lugar atual e a planta
  da sala, só com o que o Bill já viu.
- **Ratos que evoluem**: cada lugar de Derry tem a sua forma (lodo, Neibolt, ralo, brasa e o Rei dos ratos na
  Cisterna), com poderes sempre anunciados antes.
- **Inimigos em 8 direções**: todo inimigo comum que anda vira de verdade para onde vai, de perfil e de costas.
- **Chefes 10% mais fortes e 10% mais ágeis** em todas as dificuldades.
- Número da versão no canto do menu inicial e em cada feedback enviado pela web.

### Correções
- O golpe anunciado só acerta quem está dentro do aviso desenhado no chão (antes acertava às vezes quem já tinha saído).
- Sons iguais no mesmo instante tocam uma vez só, um pouco mais alto (quebrar 4 caixas não toca 4 vezes).
- No navegador do iPhone, fora da tela cheia, a barra do navegador cobria o botão A.
- O alçapão do Clube mostrava a escolha de dificuldade antiga.
- O analógico da tela ficava lento às vezes ao andar para os lados.

### Saves
- Quem jogou na v1.0.0 continua do mesmo ponto: o memory card antigo vale na versão nova (testado com saves reais da
  v1.0.0 guardados no projeto).

### Interno
- Cada versão web fica guardada na sua pasta na AWS, e dá para voltar à versão anterior em poucos minutos.
- A prévia de teste ganha uma chave de cache nova a cada envio.

## [1.0.0] - 25/11/2026

Primeira versão pública: o jogo completo no Windows (`.exe`) e no navegador em
[ecosdederry.click](https://ecosdederry.click/), com conta, memory card na nuvem, ranking mundial por
dificuldade, feedback e a wiki da história.
