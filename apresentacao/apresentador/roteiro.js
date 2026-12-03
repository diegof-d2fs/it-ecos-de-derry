/* Roteiro de fala (uso pessoal do apresentador). time = segundos planejados. Total: cerca de 19 min. */
window.ROTEIRO = [
 { title: "Capa", time: 30, notes: [
   "Olá a todos. Meu nome é Diego Fonseca da Silva e vou apresentar o trabalho M3 de Algoritmos e Programação II: IT, Ecos de Derry.",
   "É um roguelike de ação em pixel art que eu escrevi do zero em C++17, sem engine, e que hoje roda no Windows e no navegador, inclusive no celular."
 ]},
 { title: "Sumário", time: 20, notes: [
   "A apresentação tem cinco partes: o jogo e a história, as funcionalidades, as tecnologias e os métodos, a nuvem e os dispositivos, e o encerramento com os números do jogo no ar."
 ]},
 { title: "O que é o jogo", time: 50, notes: [
   "Um roguelike é um jogo em que cada tentativa é diferente e a morte recomeça a partida. Aqui, o caminho de cada descida é sorteado, e o que fica de uma tentativa para a outra mora no Clube dos Perdedores.",
   "O combate é em tempo real, inspirado em Hades. Uma regra que eu segui o tempo todo: todo golpe forte é anunciado no chão antes de acontecer, para o jogador sempre ter chance de reagir.",
   "Tudo foi feito do zero: o motor, o render, o áudio, a história contada em cenas ilustradas. Este é o menu inicial, com como jogar, itens, pontuação e recordes."
 ]},
 { title: "A história", time: 55, notes: [
   "A história se passa em Derry, Maine, em 1989, e é uma homenagem a IT, do Stephen King.",
   "O Georgie, irmão do Bill, sumiu atrás de um barquinho de papel. Um ano depois, uma voz chama cada um dos Perdedores para os esgotos, e cada um fica preso pelo próprio medo.",
   "O jogador é o Bill. Ele abre o alçapão do Clube e desce. Cada amigo está preso por um medo diferente: a Múmia do Ben, o Afogado do Stan, o Leproso do Eddie, o Ralo de Sangue da Beverly, o Pássaro das Cinzas do Mike e o Lobisomem do Richie. E por trás de todos está o Pennywise."
 ]},
 { title: "Os sete lugares de Derry", time: 45, notes: [
   "O mundo tem o Clube, que é a base entre as tentativas, e sete biomas: Galeria pluvial, os Barrens, a casa da Rua Neibolt, os Porões inundados, a Siderúrgica Kitchener, a Cisterna das vozes e o Covil.",
   "Cada bioma tem paleta, inimigos, armadilhas, música, chefe e capítulo de história próprios. Ao todo são 97 salas desenhadas à mão em arquivos de texto."
 ]},
 { title: "Medos e Pennywise", time: 45, notes: [
   "Cada chefe tem duas fases. Primeiro o medo do amigo. Quando ele chega a 50% da vida, o Pennywise sai de dentro dele, e a cada bioma esse Pennywise é mais forte e diferente.",
   "O chefe final é o Pennywise IV, o palhaço-aranha, no Covil: ele gira 360 graus, prende com teia, salta e apaga a luz. Mesmo assim, todo golpe é anunciado no chão."
 ]},
 { title: "Combate e exploração", time: 55, notes: [
   "O Bill anda em oito direções e tem um combo de três golpes, um especial em círculo, o clarão da lanterna que atordoa e um dash que deixa invulnerável.",
   "A sala começa toda escura. A lanterna ilumina em volta do Bill, e o que já foi visto fica no mapa, em penumbra.",
   "Os inimigos têm IA: vagam quando não veem o Bill, perseguem pelo caminho mais curto, procuram o último ponto onde ele foi visto e respeitam as paredes. E o cenário reage: armadilhas ferem o Bill e os inimigos, caixas quebram e paredes rachadas escondem segredos.",
   "Se der tempo, abro o mapa de Derry, que mostra o caminho já percorrido."
 ]},
 { title: "O personagem evolui", time: 50, notes: [
   "Derrotar inimigos, elites e chefes e resgatar amigos dá experiência. São dez níveis, e cada nível dá dois pontos para distribuir em quatro atributos: Força, Foco, Agilidade e Coragem.",
   "Cada atributo muda um valor do combate. Por exemplo, a Força aumenta o dano, a Coragem aumenta a vida e a armadura, a Agilidade aumenta a esquiva e a velocidade.",
   "E existe uma progressão que fica: as Lembranças ganhas em cada tentativa compram talentos permanentes no Mural do Clube."
 ]},
 { title: "Itens", time: 50, notes: [
   "O jogo tem quatorze itens: kit de primeiros socorros, bateria da lanterna, ficha de coragem, escudo, melhoria de arma, duas chaves, manivela, moeda, Pacto de Sangue e outros.",
   "Os itens aparecem no próprio Bill: o escudo vai para o braço, a melhoria põe pregos no taco, a coragem acende uma aura. E aparecem na interface, com contador e aviso quando são pegos.",
   "Os inimigos também disputam os itens: o rato ladrão foge com o que está no chão, as brasas do Espectro queimam itens e a Sombra esmaga caixas com o conteúdo dentro."
 ]},
 { title: "Os amigos lutam junto", time: 50, notes: [
   "O Bill não está sozinho. Um amigo acompanha, controlado pela IA: o Mike desde o começo, depois o último amigo resgatado.",
   "Cada um tem uma arma e um poder ligados à sua história, como o cutelo do açougue do Mike ou o estilingue de prata e a labareda da Beverly, que aparece na imagem.",
   "Mas há regras para o amigo não jogar no lugar do jogador: ele só ataca com dois ou mais inimigos na tela, um golpe a cada três segundos, e diante do Pennywise ele sente medo e para, menos no Covil."
 ]},
 { title: "Cada tentativa é diferente", time: 55, notes: [
   "A cada tentativa o jogo sorteia o caminho do bioma, as salas, as ondas de inimigos, as elites, os itens, as recompensas de cada porta e as ofertas da loja.",
   "Há segredos: paredes rachadas escondem salas secretas, uma porta rara leva à Festa dos Balões, e cada bioma guarda uma Lembrancinha.",
   "O sorteio usa um gerador com semente: com a mesma semente, a partida se repete igual, o que ajuda muito a reproduzir bugs.",
   "As três dificuldades mudam as chances do jogo, não só a vida dos inimigos. Vejam a tabela: no Difícil vem mais inimigo por onda, mais elite, cai menos item, o rato rouba mais e todas as armadilhas extras ficam ativas. Essa tabela fica num arquivo de texto."
 ]},
 { title: "Tempo, pontuação e recordes", time: 50, notes: [
   "A pontuação soma inimigos, elites, itens, resgates, chefes e salas, e desconta movimentos, vidas usadas e tempo. No fim, multiplica pela dificuldade.",
   "O cronômetro fica sempre na tela e conta só o tempo de jogo; a pausa não conta. E quem vence rápido ganha um bônus.",
   "Os recordes ficam gravados em arquivo, ordenados do maior para o menor, e o jogo tem um memory card com quinze blocos de save que continuam valendo quando sai uma versão nova."
 ]},
 { title: "O computador joga sozinho", time: 60, notes: [
   "Esta é a parte de que eu mais me orgulho: o computador joga o jogo inteiro sozinho, do prólogo ao Covil, e vence.",
   "O piloto não trapaceia: ele gera os mesmos comandos de quem joga, como mover, atacar, dash e usar kit, e só decide com o que está visível na tela. Ele desvia dos avisos, cura, sobe atributos, compra na loja e resgata os amigos.",
   "Na simulação de 30 tentativas por dificuldade, ele vence 30 de 30 no Fácil, 30 de 30 no Normal e 28 de 30 no Difícil. Dá para ligar e desligar com F10 em qualquer partida, ou assistir pelo menu."
 ]},
 { title: "Tecnologias", time: 50, notes: [
   "O jogo é C++17 puro, com structs e funções livres, cerca de 23 mil linhas.",
   "No Windows, uso a Win32 direto: janela, buffer em memória e áudio pelo waveOut. Para os controles, XInput e a SDL2. O build é com CMake e MinGW e gera um executável estático.",
   "O mesmo código vai para a web com o Emscripten, que compila C++ para WebAssembly. A nuvem é a AWS. A arte foi gerada com Gemini e Codex a partir de prompts versionados, e os testes são uma suíte própria em C++ mais testes da web num navegador sem janela."
 ]},
 { title: "Arquitetura do código", time: 55, notes: [
   "A decisão de arquitetura mais importante foi separar as regras da plataforma. As regras ficam numa biblioteca que não pode incluir nada do Windows; se alguém incluir, o CMake falha.",
   "Por isso as regras são testadas sem abrir janela, e o mesmo código roda no .exe e no navegador.",
   "O mundo é modelado com structs. A IA usa uma tabela de ponteiros para função, uma por tipo de inimigo; as cenas e os amigos usam o mesmo padrão. Parâmetros de leitura vão por referência constante, os que mudam vão por referência, e as buscas devolvem ponteiro nulo quando não encontram nada."
 ]},
 { title: "Algoritmos", time: 45, notes: [
   "Alguns algoritmos clássicos sustentam o jogo. A visão da lanterna usa shadowcasting simétrico. Os caminhos dos inimigos e do amigo usam busca em largura. A IA é uma máquina de estados.",
   "O sorteio usa um gerador com semente. O render é por software, num canvas de 640 por 360 pixels. E o áudio tem um mixer próprio, com oito vozes."
 ]},
 { title: "Métodos de trabalho", time: 55, notes: [
   "Eu trabalhei com documentos de produto e de projeto, o PRD e o SDD, que ligam cada regra ao código e ao teste. A construção foi por etapas pequenas, sempre jogáveis, com um diário de decisões.",
   "São 354 testes automatizados, com cerca de 288 mil verificações, e o piloto limpa cada sala real nos testes. Cada versão publicada tem número, notas, tag no git e pode voltar à anterior.",
   "Usei assistência de IA, o Claude e o Codex, na programação e na arte, sempre revisando, testando e aprovando cada entrega antes de entrar no jogo."
 ]},
 { title: "Arquitetura na AWS", time: 55, notes: [
   "Na web, o jogo inteiro roda no navegador. A nuvem só entrega os arquivos e guarda os dados de quem cria conta.",
   "Os arquivos ficam num S3 privado, entregues pelo CloudFront com cache e HTTPS, no domínio ecosdederry.click. A conta é opcional, pelo Cognito. A API é API Gateway com uma Lambda em Python, que guarda o memory card, o ranking e os feedbacks.",
   "Não há servidor ligado: sem jogadores, o custo fica perto de zero. Tudo é infraestrutura como código, e cada versão fica na sua pasta, o que permite voltar à anterior em poucos minutos."
 ]},
 { title: "Controle tátil", time: 45, notes: [
   "Para o celular, eu desenhei um controle na tela: analógico sempre à vista e botões no estilo do controle do Xbox.",
   "Os menus aceitam toque direto. O xis esconde os botões e mantém o analógico, e se a pessoa conectar um controle físico, o virtual some. Todo texto de ajuda muda conforme o aparelho: tecla, botão ou toque."
 ]},
 { title: "Disponível em vários dispositivos", time: 40, notes: [
   "Com o mesmo código, o jogo roda no Windows como executável, no navegador do PC, no Android e no iPhone e iPad. No iPhone dá para adicionar à Tela de Início e ele vira um app.",
   "E com conta, o memory card segue o jogador entre o PC e o celular."
 ]},
 { title: "O jogo no ar", time: 50, notes: [
   "O jogo está no ar desde 24 de novembro. Eu li os números da AWS hoje.",
   "Foram 13,2 mil requisições e 11,7 gigabytes entregues pela CDN, o que dá cerca de 170 carregamentos completos do jogo. O pico foi no dia do lançamento da primeira versão.",
   "Nove pessoas criaram conta, com 22 logins. Quem joga sem conta não aparece nessas contagens."
 ]},
 { title: "Recordes e custo", time: 40, notes: [
   "Este é o ranking mundial, por dificuldade. O primeiro lugar no Fácil fez mais de 42 mil pontos.",
   "E o custo: o projeto tem um orçamento de 12 dólares e meio por mês com alarme, e o custo medido está em torno de 50 centavos, que é a zona de DNS. O resto cabe no nível gratuito."
 ]},
 { title: "Versões e números", time: 40, notes: [
   "Foram quatro versões publicadas: a 1.0.0, com o jogo completo; a 1.1.0, com o controle na tela, o mapa e os ratos que evoluem; e a 1.2.0 e a 1.2.1, com a última loja do Covil. Nenhuma delas quebrou o save de quem já jogava.",
   "Em números: sete biomas, 97 salas, sete chefes de duas fases, quinze tipos de inimigo e chefe, quatorze itens e seis amigos companheiros."
 ]},
 { title: "Obrigado", time: 20, notes: [
   "Obrigado pela atenção. O jogo está em ecosdederry.click, a história completa está na wiki ilustrada e o código está no GitHub. Fico à disposição para as perguntas."
 ]}
];

/* Notas dos slides de apoio (A1, A2...), na ordem do apêndice. */
window.ROTEIRO_APENDICE = [
 ["calcularStats recebe os atributos e o equipamento por referência constante e devolve uma struct nova. É uma função pura: o HUD, a Ficha, o combate e os testes chamam a mesma."],
 ["A IA é uma tabela de ponteiros para função indexada pelo tipo do inimigo. A máquina de estados é comum; cada tipo decide o próprio ataque. Para criar um inimigo novo: um valor no enum, uma função decidir e uma linha na tabela."],
 ["A pontuação está numa única função. Se o professor pedir para mudar um peso, é só trocar a constante aqui e rodar tests/t_score.cpp."],
 ["Comandos para abrir qualquer ponto do jogo na hora da demonstração."],
 ["O rato que evolui é o mesmo tipo de inimigo, com um campo forma. Cada bioma do 2 ao 6 tem a sua forma, sempre com o poder anunciado antes."],
 ["Menus e pausa por toque no celular."]
];
