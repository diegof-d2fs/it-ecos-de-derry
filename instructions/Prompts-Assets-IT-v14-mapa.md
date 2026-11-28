# Prompts dos assets v14: o mapa (P298–P301) e a Sombra em 8 direções (P302)

Gerado por `tools/prompts_v14_mapa.py` (28/11/2026), a partir da Parte G de `docs/PLANO-proxima-versao.md`. Gerar com `python tools/codex_sprites.py --md instructions/Prompts-Assets-IT-v14-mapa.md`. Toda imagem nova passa pela aprovação do Diego antes de entrar no jogo.

| ID | Imagem | Arquivo | Dimensões finais |
| --- | --- | --- | --- |
| P298 | Mapa de Derry desenhado pelos Perdedores | tela_mapa_derry.png | 640 × 360 px; ilustração opaca 16:9 |
| P299 | Folha do diário do mapa (rota e planta) | tela_mapa_papel.png | 640 × 360 px; ilustração opaca 16:9 |
| P300 | Ícones dos tipos de sala no mapa | ui_mapa_icones.png | 160 × 64 px; 5 colunas × 2 linhas; frame 32 × 32 |
| P301 | Traços de tinta para a planta da sala | ui_mapa_tinta.png | 64 × 32 px; 4 colunas × 2 linhas; frame 16 × 16 |
| P302 | Sombra encharcada: 8 direções | sombra_8dir.png | 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32 |

## P298 Mapa de Derry desenhado pelos Perdedores

**Arquivo:** tela_mapa_derry.png

**Dimensões finais:** 640 × 360 px; ilustração opaca 16:9

**Referências para anexar:** tela_mural_cortica.png, cena_menu_inicial.png, tela_fundo_mochila.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 640 × 360 px; ilustração opaca 16:9. Pixel art com estética de 16 bits, o mesmo acabamento das imagens anexadas do jogo IT Ecos de Derry (Derry, Maine, 1989), terror estilizado, paleta escura e quente. Uma folha grande de papel velho e amassado, presa com fita adesiva amarelada sobre a madeira escura de uma mesa do Clube dos Perdedores, vista de cima. Nela, um MAPA DE DERRY desenhado à mão por crianças em 1989, com lápis de cor, caneta esferográfica azul e giz de cera vermelho: ruas tortas, o rio Kenduskeag atravessando a cidade, o canal, pontes, quarteirões de casas pequenas e árvores em rabiscos. Oito LUGARES marcados com desenhos pequenos e reconhecíveis, bem espalhados pela folha, cada um com um círculo de giz vermelho em volta e espaço livre ao lado para um nome: (1) um bueiro na beira de uma rua, com um barquinho de papel; (2) a boca de uma galeria de esgoto de tijolos; (3) uma área de mata e brejo na beira do rio (os Barrens); (4) uma casa velha e torta de dois andares, com a varanda caindo (a casa da Rua Neibolt); (5) uma escada que desce para um porão de pedra; (6) uma fábrica com chaminés (a Siderúrgica Kitchener); (7) uma caixa d'água alta sobre uma torre (a cisterna); (8) no centro, um buraco escuro desenhado com força, com riscos de lápis em espiral, que parece afundar no papel (o Covil). Linhas tracejadas em lápis ligando os lugares na ordem de 1 a 8 como um caminho. Manchas de água, um balão vermelho desenhado num canto, marcas de dedo de lama. O papel ocupa quase toda a imagem, com uma borda fina da mesa aparecendo. Iluminação de lanterna quente. Sem letras, sem números legíveis e sem palavras em lugar nenhum da imagem (as anotações das crianças são rabiscos ilegíveis): o jogo escreve os nomes por cima. Sem marca d'água e sem moldura de interface.
```

## P299 Folha do diário do mapa (rota e planta)

**Arquivo:** tela_mapa_papel.png

**Dimensões finais:** 640 × 360 px; ilustração opaca 16:9

**Referências para anexar:** tela_mural_cortica.png, tela_fundo_mochila.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 640 × 360 px; ilustração opaca 16:9. Pixel art com estética de 16 bits, o mesmo acabamento das imagens anexadas do jogo IT Ecos de Derry (Derry, Maine, 1989), terror estilizado, paleta escura e quente. Uma folha de caderno quadriculado velho, aberta sobre a mesa de madeira escura do Clube dos Perdedores, vista de cima, ocupando quase toda a imagem: papel amarelado com manchas de água, quadradinhos azuis bem fracos, a espiral do caderno à esquerda, uma fita adesiva num canto e um lápis apontado encostado na borda de baixo. A folha está QUASE VAZIA: o jogo desenha por cima a rota das salas e a planta da sala; deixe o miolo limpo, só com a textura do papel e o quadriculado. Iluminação de lanterna quente. Sem letras, sem números legíveis e sem palavras em lugar nenhum da imagem (as anotações das crianças são rabiscos ilegíveis): o jogo escreve os nomes por cima. Sem marca d'água e sem moldura de interface.
```

## P300 Ícones dos tipos de sala no mapa

**Arquivo:** ui_mapa_icones.png

**Dimensões finais:** 160 × 64 px; 5 colunas × 2 linhas; frame 32 × 32

**Referências para anexar:** ui_recompensas.png, ui_emblemas.png, tela_mural_cortica.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 160 × 64 px; 5 colunas × 2 linhas; frame 32 × 32. Pixel art com estética de 16 bits, o mesmo acabamento das imagens anexadas do jogo IT Ecos de Derry (Derry, Maine, 1989), terror estilizado, paleta escura e quente. Grade de 10 ícones, 5 colunas × 2 linhas, cada célula 32 × 32, todos no mesmo estilo de desenho a lápis de cor e caneta sobre papel, recortados com contorno escuro, fundo transparente. Linha 1: (1) ENTRADA: uma porta aberta com uma seta; (2) COMBATE: um taco de beisebol cruzado com uma garra; (3) TESOURO: um baú de madeira; (4) ECO: uma chama alaranjada pequena num altar de pedra; (5) LOJA: uma moeda de prata com uma etiqueta de preço. Linha 2: (6) REFÚGIO: uma lanterna acesa; (7) RESGATE: um rosto de criança assustada num círculo; (8) CHEFE: a cara de um palhaço sinistro com nariz vermelho; (9) CHAVE: uma chave antiga de ferro; (10) DESCONHECIDO: um ponto de interrogação desenhado a lápis, borrado. Cada ícone centrado na célula, legível pequeno. Fundo realmente transparente com canal alfa, sem padrão quadriculado, sem fundo sólido, sem moldura.
```

## P301 Traços de tinta para a planta da sala

**Arquivo:** ui_mapa_tinta.png

**Dimensões finais:** 64 × 32 px; 4 colunas × 2 linhas; frame 16 × 16

**Referências para anexar:** tela_mural_cortica.png, ui_mapa_icones.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 64 × 32 px; 4 colunas × 2 linhas; frame 16 × 16. Pixel art com estética de 16 bits, o mesmo acabamento das imagens anexadas do jogo IT Ecos de Derry (Derry, Maine, 1989), terror estilizado, paleta escura e quente. Grade de 8 peças de 16 × 16, 4 colunas × 2 linhas, desenhadas como se uma criança mapeasse um lugar com caneta e lápis de cor num papel (traço à mão, um pouco irregular, nunca uma forma geométrica perfeita). Linha 1: (1) CHÃO visitado: hachura leve a lápis cinza-azulado; (2) PAREDE: um bloco de traços cruzados escuros de caneta; (3) PORTA: um vão com dois tracinhos e uma seta pequena; (4) ÁGUA: ondinhas azuis a lápis de cor. Linha 2: (5) CHÃO de lama: hachura marrom; (6) BURACO: um rabisco escuro em espiral; (7) ITEM ou baú visto: um x vermelho pequeno; (8) variação de PAREDE com tijolos desenhados. IMPORTANTE: só os TRAÇOS de lápis e caneta, SEM nenhum papel, recorte ou fundo atrás deles (o papel já é a folha do caderno do jogo; a 1ª versão, de 28/11, veio com um pedaço de papel recortado em cada peça e virava uma colcha de recortes). Os traços vão de borda a borda da célula, para que as peças repetidas lado a lado formem a planta CONTÍNUA de uma sala. Fundo realmente transparente com canal alfa em volta dos traços, sem padrão quadriculado, sem fundo sólido.
```

## P302 Sombra encharcada: 8 direções

**Arquivo:** sombra_8dir.png

**Dimensões finais:** 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32

**Referências para anexar:** sombra.png, boneco_palhaco_8dir.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica, o mesmo acabamento do jogo IT Ecos de Derry. A PRIMEIRA imagem anexada é este personagem; a última é só um EXEMPLO do formato de 5 direções (não copie o personagem dela). A MESMA Sombra encharcada da folha anexada (uma silhueta humana escura e molhada, escorrendo água preta, olhos claros), com a mesma silhueta, cores e TAMANHO. Atlas com 5 colunas e 5 linhas, cada frame 32 × 32, total 160 × 160. Linha 1: virada para BAIXO, de frente. Linha 2: BAIXO E DIREITA, três quartos de frente. Linha 3: DIREITA, de PERFIL completo. Linha 4: CIMA E DIREITA, três quartos de costas. Linha 5: CIMA, de COSTAS, sem o rosto. Nas linhas 3, 4 e 5 o rosto NÃO olha para a câmera. Colunas em todas as linhas: (1) parada; (2) andando, passo A; (3) andando, passo B; (4) preparando o bote, os braços abertos pingando; (5) o bote com as mãos para a frente, NA DIREÇÃO DA LINHA. Pés na mesma base em todos os frames. Fundo realmente transparente com canal alfa, sem quadriculado, sem texto, sem moldura.
```
