/* Cola para a arguição (uso pessoal do apresentador). Não é fala e não conta no tempo do slide.
   Os slides NÃO citam os critérios do enunciado; esta cola mostra, por slide, quais critérios ele comprova e onde
   estão no código. Códigos (F01..F20, T01..T04, M01..M15, T05, T06) iguais aos de docs/REQUISITOS.md do jogo.
   Chave = número do slide; cada bloco vira um item recolhível (q = pergunta, a = resposta em HTML). */
const crit = (itens) => "<ul>" + itens.map((i) => "<li>" + i + "</li>").join("") + "</ul>";

window.ROTEIRO_COLA = {
 3: [
  { q: "Critérios que este slide comprova", a: crit([
    "<b>Composição</b>: roguelike com morte permanente e mapa sorteado; pontuação exibida no fim.",
    "<b>F03</b> design consistente (menu ilustrado). <b>F04</b> menu com Como jogar, Itens e efeitos e Pontuação (<code>src/cenas/cena_menu.cpp</code>).",
    "<b>F01/F02</b> se perguntarem: laço com passo fixo, buffer DIB entregue de uma vez, <code>WM_ERASEBKGND</code> ignorado, câmera em pixels inteiros."]) }
 ],
 4: [
  { q: "Critérios que este slide comprova", a: crit([
    "<b>F18</b> história e NPCs: cenas em <code>data/cenas.txt</code>, diálogos em <code>data/dialogos.txt</code>, NPCs (amigos, Elias, Georgie).",
    "Lore: 7 Perdedores, uma só menina (Beverly); Bill desce pelo alçapão do Clube."]) }
 ],
 5: [
  { q: "Critérios que este slide comprova", a: crit([
    "<b>M02</b> fases diferentes: prólogo + 7 biomas (<code>data/salas/b1_*</code> a <code>b7_*</code>), paleta, inimigos, armadilhas, chefe e música próprios.",
    "<b>Mapa fixo</b>: 97 salas desenhadas em texto; o caminho entre elas é sorteado (<code>src/jogo/tentativa.cpp</code>).",
    "Salas especiais: Refúgio, Tesouro, Loja do Elias, Festa, secreta, Clube."]) }
 ],
 6: [
  { q: "Critérios que este slide comprova", a: crit([
    "<b>F20</b> boss final: Pennywise IV no Covil. <b>F08</b> vence ao derrotá-lo (<code>golpeEmInimigo</code> marca <code>stats.V = 1</code>).",
    "Padrões dos chefes como dados em <code>src/entidades/inimigos.cpp</code>; testes <code>t_chefe.cpp</code> a <code>t_chefe5.cpp</code>, <code>t_aviso_justo.cpp</code>."]) }
 ],
 7: [
  { q: "Critérios que este slide comprova", a: crit([
    "<b>F05</b> 8 direções, diagonal normalizada (<code>src/entidades/jogador.cpp</code>). <b>F06</b> colisão por caixa eixo a eixo (<code>src/mundo/colisao.cpp</code>).",
    "<b>F07</b> inimigos vagam, perseguem por BFS e respeitam paredes. <b>F11</b> mapa escuro com shadowcasting (<code>src/mundo/visao.cpp</code>).",
    "<b>F12</b> batalha: combo, especial, clarão, dash, crítico, esquiva, armadura. <b>F14</b> 7 armadilhas que ferem Bill e inimigos (<code>src/jogo/armadilhas.cpp</code>).",
    "<b>F19</b> mapa muda: caixas, paredes rachadas, poças do Ralo, labaredas, ponte do Ben, comporta do Stan, grade do Elias."]) }
 ],
 8: [
  { q: "Critérios que este slide comprova", a: crit([
    "<b>F15</b> XP e nível (<code>concederXp</code>, <code>LIMIARES_XP</code>). <b>F16</b> pontos distribuídos ao subir (<code>Pendencia::SubirNivel</code>, aba Ficha).",
    "<b>F17</b> atributos afetam armadura, acerto, dano, esquiva, vida e velocidade: <code>calcularStats</code> (slide de apoio A1).",
    "<b>M14</b> farmar XP: dentro da tentativa e, entre tentativas, Lembranças no Mural (<code>src/jogo/clube.cpp</code>)."]) }
 ],
 9: [
  { q: "Critérios que este slide comprova", a: crit([
    "<b>F09</b> itens, chaves que abrem portas (Chave do Medo abre a porta trancada; enferrujada abre o baú), poção = Kit.",
    "<b>M05</b> 14 itens (<code>src/jogo/itens.h</code>). <b>M08</b> visual muda (<code>aparenciaDe</code> em <code>src/jogo/aparencia.cpp</code>).",
    "<b>M09</b> itens no HUD e inventário. <b>M10</b> inimigos pegam ou destroem itens (<code>atualizarLadroes</code>, <code>atualizarBrasas</code>, <code>sombrasEsmagamCaixas</code>).",
    "Ressalva conhecida: o Bill não troca de arma (há Melhoria de arma; os amigos têm armas próprias)."]) }
 ],
 10: [
  { q: "Critérios que este slide comprova", a: crit([
    "<b>M11</b> companheiro: IA, segue por BFS, invulnerável; arma, poder e apoio numa tabela de ponteiros para função (<code>src/jogo/companheiro.cpp</code>).",
    "Regras: só com 2+ inimigos, 1 ataque a cada 3 s, nunca vence sozinho, medo do Pennywise exceto no Covil. Testes <code>t_companheiro.cpp</code>."]) }
 ],
 11: [
  { q: "Critérios que este slide comprova", a: crit([
    "<b>M01</b> 3 dificuldades. <b>M06</b> dificuldade muda probabilidades: <code>data/balanceamento.txt</code>, lido por <code>src/jogo/dificuldade.cpp</code>.",
    "<b>M12</b> aleatoriedade de itens e inimigos: RNG próprio com seed (<code>src/core/rng.cpp</code>), <code>--seed N</code>.",
    "<b>M13</b> bônus e segredos: sala secreta, Festa dos Balões (20%, <code>CHANCE_FESTA_PCT</code>), Lembrancinhas."]) }
 ],
 12: [
  { q: "Critérios que este slide comprova", a: crit([
    "<b>F13</b> pontuação e vida na tela (<code>desenharHud</code>). <b>M03</b> tempo em tela e na pontuação (−1 a cada 5 s, bônus de vitória rápida).",
    "<b>M04</b> recordes em arquivo, ordenados (<code>saves/recordes.txt</code>, <code>src/jogo/recordes.cpp</code>). <b>M15</b> pausa (<code>Pendencia::Pausa</code>).",
    "Composição: pontuação exibida no fim (tela de resultado com cada parcela)."]) },
  { q: "Fórmula completa", a: "<p>bruto = 100K + 300E + 50I + 500R + 1000B + 250C + 5000V + V·máx(0, 9000 − 2T) − ⌊M/2⌋ − 1000U − ⌊T/5⌋; S = máx(0, ⌊bruto × D⌋), D = 75, 100 ou 150%. Ver slide de apoio A3.</p>" }
 ],
 13: [
  { q: "Critério que este slide comprova (o de maior peso)", a: crit([
    "<b>T05</b> o computador joga sozinho, ganha e passa as fases (3,0): <code>src/jogo/piloto.cpp</code>, <code>src/jogo/simulacao.cpp</code>.",
    "Mesmos comandos (<code>EstadoEntrada</code>), sem ler o que o jogador não vê. F10, menu Assistir, <code>--piloto</code>, <code>--simular N</code>.",
    "Testes <code>t_piloto.cpp</code>, <code>t_piloto_v2.cpp</code>; <code>piloto_atravessa_a_tentativa_inteira</code> nas 3 dificuldades."]) }
 ],
 15: [
  { q: "Critérios que este slide comprova", a: crit([
    "<b>T01</b> structs (cerca de 130 nos cabeçalhos). <b>T02</b> parâmetros: const&amp; para leitura, &amp; para alterar, valor para tipos pequenos.",
    "<b>T03</b> ponteiros: <code>TABELA_COMPORTAMENTO</code>, <code>TABELA_CENAS</code>, <code>agir</code> dos amigos; <code>buscarInimigo</code> e <code>chefeNaSala</code> devolvem <code>nullptr</code>.",
    "<b>T04</b> segmentação em módulos, fronteira regras × plataforma verificada pelo CMake. <b>T06</b> as técnicas continuam no código novo.",
    "Composição: código pensando em funcionalidades futuras (a web entrou sem mudar as regras)."]) }
 ],
 21: [
  { q: "De onde vêm os números (leitura em 03/12/2026)", a: crit([
    "CloudFront, métrica Requests por dia (Global): 1.147, 3.391, 1.662, 1.225, 738, 920, 887, 2.398, 466, 395 (dias UTC; 03/12 parcial). Soma 13.230.",
    "BytesDownloaded: 11.700.873.033 bytes. Um carregamento completo ≈ 67 MB (index.data 58,2 MB + wasm + js + menu + 2 músicas). 11,7 GB ÷ 67 MB ≈ 174.",
    "Cognito: 9 usuários estimados, 22 SignInSuccesses, 9 SignUpSuccesses. Lambda da API: 481 invocações, 4 erros.",
    "Logs de acesso do CloudFront estão desligados: não dá para contar visitantes únicos."]) }
 ],
 22: [
  { q: "De onde vêm o ranking e o custo", a: crit([
    "Ranking: <code>ranking/mundial.json</code> no bucket de saves (só apelido, bandeira, dificuldade e pontos). Conferir se d2fs é a sua conta antes de comentar.",
    "Custo: Cost Explorer filtrado pela etiqueta <code>projeto=ecos-de-derry</code> (ativa desde 28/11). Dezembro: Route 53 US$ 0,50 (zona hospedada), S3 menos de 1 centavo; Lambda, CloudFront e Cognito em 0.",
    "O domínio ecosdederry.click é pago por ano e não entra nesse valor."]) }
 ]
};
