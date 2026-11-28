# Prompts dos assets v13: inimigos em 8 direções e os ratos que evoluem (P278–P297)

Gerado por `tools/prompts_v13_ratos.py` (28/11/2026), a partir do plano `docs/PLANO-proxima-versao.md` (Partes B e C). Gerar com `python tools/codex_sprites.py --md instructions/Prompts-Assets-IT-v13-ratos.md`. Toda imagem nova passa pela aprovação do Diego antes de entrar no jogo.

| ID | Imagem | Arquivo | Dimensões finais |
| --- | --- | --- | --- |
| P278 | Boneco palhaço: 8 direções | boneco_palhaco_8dir.png | 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32 |
| P279 | Espectro de fuligem: 8 direções | espectro_fuligem_8dir.png | 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32 |
| P280 | Afogado: 8 direções | afogado_8dir.png | 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32 |
| P281 | Sanguessuga alada: 8 direções | sanguessuga_8dir.png | 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32 |
| P282 | Rato sombrio (bioma 1, a forma de hoje): 8 direções | rato_8dir.png | 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32 |
| P283 | Rato do lodo (bioma 2, O Barrens): 8 direções | rato_lodo_8dir.png | 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32 |
| P284 | Rato da Neibolt (bioma 3, Neibolt Street): 8 direções | rato_neibolt_8dir.png | 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32 |
| P285 | Rato do ralo (bioma 4, Porões da cidade): 8 direções | rato_ralo_8dir.png | 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32 |
| P286 | Rato em brasa (bioma 5, Siderúrgica Kitchener): 8 direções | rato_brasa_8dir.png | 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32 |
| P287 | Filhote de rato (Neibolt e Rei dos ratos): 8 direções | rato_filhote_8dir.png | 120 × 120 px; 5 colunas × 5 linhas; frame 24 × 24 |
| P288 | Rei dos ratos (bioma 6, Cisterna): 8 direções | rato_rei_8dir.png | 240 × 240 px; 5 colunas × 5 linhas; frame 48 × 48 |
| P289 | Rato do lodo: mergulho e salto | rato_lodo_mergulho.png | 128 × 32 px; 4 colunas × 1 linha; frame 32 × 32 |
| P290 | Efeito da evolução dos ratos | fx_evolucao.png | 384 × 48 px; 8 colunas × 1 linha; frame 48 × 48 |
| P291 | Partículas da evolução por bioma | fx_evolucao_materia.png | 64 × 80 px; 4 colunas × 5 linhas; frame 16 × 16 |
| P292 | Bolhas do mergulho no lodo | fx_lodo_bolhas.png | 128 × 32 px; 4 colunas × 2 linhas; frame 32 × 16 |
| P293 | Barriga tremendo e rompendo (ninhada) | fx_ninhada.png | 128 × 32 px; 4 colunas × 1 linha; frame 32 × 32 |
| P294 | Poças de sangue do Rato do ralo | fx_sangue_poca.png | 128 × 32 px; 4 colunas × 2 linhas; frame 32 × 16 |
| P295 | Brilho de aviso do Rato em brasa | fx_brasa_aviso.png | 192 × 24 px; 4 colunas × 1 linha; frame 48 × 24 |
| P296 | Estouro de brasa | fx_estouro_brasa.png | 384 × 64 px; 6 colunas × 1 linha; frame 64 × 64 |
| P297 | Ondas do guincho do Rei dos ratos | fx_guincho.png | 256 × 32 px; 4 colunas × 1 linha; frame 64 × 32 |

## P278 Boneco palhaço: 8 direções

**Arquivo:** boneco_palhaco_8dir.png

**Dimensões finais:** 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32

**Referências para anexar:** boneco_palhaco.png, pennywise_2_8dir.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. A PRIMEIRA imagem anexada é este personagem; a última imagem anexada é só um EXEMPLO do formato de 5 direções usado no jogo (não copie o personagem dela, só a organização das linhas). O MESMO boneco palhaço de brinquedo (cabeça de porcelana branca rachada, sorriso vermelho pintado, gola de babado vermelha, macacão remendado verde e marrom com botões, luvas brancas, sapatos marrons): mesma silhueta, cores, rosto e TAMANHO da folha anexada, sem mudar nenhum detalhe de identidade. Agora ele aparece em CINCO direções, para virar para qualquer lado no jogo (360 graus). Atlas com 5 colunas e 5 linhas, cada frame 32 × 32, total 160 × 160. IMPORTANTE: exatamente 5 linhas e 5 colunas. Linha 1: virado para BAIXO, de frente para a câmera. Linha 2: virado para BAIXO E DIREITA, três quartos de frente, o rosto e o peito voltados para o canto de baixo à direita. Linha 3: virado para a DIREITA, de PERFIL completo, o rosto, o peito e os pés apontando para a DIREITA da imagem. Linha 4: virado para CIMA E DIREITA, três quartos de costas, vemos as costas e um pouco do perfil direito. Linha 5: virado para CIMA, de COSTAS, sem o rosto visível. ERRO A EVITAR (aconteceu na folha antiga): nas linhas 3, 4 e 5 o rosto NÃO pode olhar para a câmera em nenhum quadro, nem no ataque. Colunas em TODAS as linhas: (1) parado, respirando; (2) andando duro como um boneco de corda, passo A; (3) andando duro como um boneco de corda, passo B (o outro pé ou o outro tempo do movimento); (4) o braço erguido atrás da cabeça segurando um pino de boliche vermelho; (5) arremessando o pino de boliche, o braço esticado e o pino saindo da mão, NA DIREÇÃO DA LINHA (na linha 3 o ataque vai para a DIREITA). Os pés alinhados na mesma base em todos os frames; o corpo centrado na mesma posição em todas as direções; não simular deslocamento da figura dentro do frame. Fundo realmente transparente com canal alfa. Não desenhar padrão quadriculado, fundo branco, legendas, letras, números, marcas d’água, molduras ou linhas de grade. Cada figura inteira deve ficar dentro de sua célula, sem partes cortadas e com o mesmo pivô dos pés. Entregar somente o asset descrito.
```

## P279 Espectro de fuligem: 8 direções

**Arquivo:** espectro_fuligem_8dir.png

**Dimensões finais:** 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32

**Referências para anexar:** espectro_fuligem.png, pennywise_2_8dir.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. A PRIMEIRA imagem anexada é este personagem; a última imagem anexada é só um EXEMPLO do formato de 5 direções usado no jogo (não copie o personagem dela, só a organização das linhas). O MESMO espectro de fuligem (uma silhueta humana feita de fumaça preta e fuligem, chamas pequenas no alto da cabeça, olhos e peito com brasas alaranjadas; de COSTAS só se vê a fumaça e as chamas, sem olhos nem brasa do peito): mesma silhueta, cores, rosto e TAMANHO da folha anexada, sem mudar nenhum detalhe de identidade. Agora ele aparece em CINCO direções, para virar para qualquer lado no jogo (360 graus). Atlas com 5 colunas e 5 linhas, cada frame 32 × 32, total 160 × 160. IMPORTANTE: exatamente 5 linhas e 5 colunas. Linha 1: virado para BAIXO, de frente para a câmera. Linha 2: virado para BAIXO E DIREITA, três quartos de frente, o rosto e o peito voltados para o canto de baixo à direita. Linha 3: virado para a DIREITA, de PERFIL completo, o rosto, o peito e os pés apontando para a DIREITA da imagem. Linha 4: virado para CIMA E DIREITA, três quartos de costas, vemos as costas e um pouco do perfil direito. Linha 5: virado para CIMA, de COSTAS, sem o rosto visível. ERRO A EVITAR (aconteceu na folha antiga): nas linhas 3, 4 e 5 o rosto NÃO pode olhar para a câmera em nenhum quadro, nem no ataque. Colunas em TODAS as linhas: (1) parado, respirando; (2) andando, a fumaça arrastando atrás, passo A; (3) andando, a fumaça arrastando atrás, passo B (o outro pé ou o outro tempo do movimento); (4) as brasas do peito acendendo forte, os braços abrindo; (5) o sopro de fuligem e fagulhas lançado para a frente, NA DIREÇÃO DA LINHA (na linha 3 o ataque vai para a DIREITA). Os pés alinhados na mesma base em todos os frames; o corpo centrado na mesma posição em todas as direções; não simular deslocamento da figura dentro do frame. Fundo realmente transparente com canal alfa. Não desenhar padrão quadriculado, fundo branco, legendas, letras, números, marcas d’água, molduras ou linhas de grade. Cada figura inteira deve ficar dentro de sua célula, sem partes cortadas e com o mesmo pivô dos pés. Entregar somente o asset descrito.
```

## P280 Afogado: 8 direções

**Arquivo:** afogado_8dir.png

**Dimensões finais:** 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32

**Referências para anexar:** afogado.png, medo_afogado_8dir.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. A PRIMEIRA imagem anexada é este personagem; a última imagem anexada é só um EXEMPLO do formato de 5 direções usado no jogo (não copie o personagem dela, só a organização das linhas). O MESMO afogado (uma criança afogada, pálida e azulada, cabelo preto comprido e molhado caindo sobre o rosto, roupa escura encharcada, uma poça de água sob os pés que pinga): mesma silhueta, cores, rosto e TAMANHO da folha anexada, sem mudar nenhum detalhe de identidade. Agora ele aparece em CINCO direções, para virar para qualquer lado no jogo (360 graus). Atlas com 5 colunas e 5 linhas, cada frame 32 × 32, total 160 × 160. IMPORTANTE: exatamente 5 linhas e 5 colunas. Linha 1: virado para BAIXO, de frente para a câmera. Linha 2: virado para BAIXO E DIREITA, três quartos de frente, o rosto e o peito voltados para o canto de baixo à direita. Linha 3: virado para a DIREITA, de PERFIL completo, o rosto, o peito e os pés apontando para a DIREITA da imagem. Linha 4: virado para CIMA E DIREITA, três quartos de costas, vemos as costas e um pouco do perfil direito. Linha 5: virado para CIMA, de COSTAS, sem o rosto visível. ERRO A EVITAR (aconteceu na folha antiga): nas linhas 3, 4 e 5 o rosto NÃO pode olhar para a câmera em nenhum quadro, nem no ataque. Colunas em TODAS as linhas: (1) parado, respirando; (2) andando arrastado e pingando, passo A; (3) andando arrastado e pingando, passo B (o outro pé ou o outro tempo do movimento); (4) os braços se erguendo, a água subindo em volta dos pés; (5) o agarrão com os dois braços esticados para a frente, espirrando água, NA DIREÇÃO DA LINHA (na linha 3 o ataque vai para a DIREITA). Os pés alinhados na mesma base em todos os frames; o corpo centrado na mesma posição em todas as direções; não simular deslocamento da figura dentro do frame. Fundo realmente transparente com canal alfa. Não desenhar padrão quadriculado, fundo branco, legendas, letras, números, marcas d’água, molduras ou linhas de grade. Cada figura inteira deve ficar dentro de sua célula, sem partes cortadas e com o mesmo pivô dos pés. Entregar somente o asset descrito.
```

## P281 Sanguessuga alada: 8 direções

**Arquivo:** sanguessuga_8dir.png

**Dimensões finais:** 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32

**Referências para anexar:** sanguessuga.png, pennywise_2_8dir.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. A PRIMEIRA imagem anexada é este personagem; a última imagem anexada é só um EXEMPLO do formato de 5 direções usado no jogo (não copie o personagem dela, só a organização das linhas). O MESMO sanguessuga alada (corpo vermelho em anéis curvado como um gancho, barriga clara, boca redonda com dentes numa ponta, duas asas de inseto translúcidas; ela VOA, com uma sombra oval no chão embaixo). A DIREÇÃO é a da BOCA: na linha 1 a boca aponta para a câmera; na linha 3 a boca aponta para a DIREITA; na linha 5 a boca aponta para cima e vemos a parte de trás do corpo: mesma silhueta, cores, rosto e TAMANHO da folha anexada, sem mudar nenhum detalhe de identidade. Agora ele aparece em CINCO direções, para virar para qualquer lado no jogo (360 graus). Atlas com 5 colunas e 5 linhas, cada frame 32 × 32, total 160 × 160. IMPORTANTE: exatamente 5 linhas e 5 colunas. Linha 1: virado para BAIXO, de frente para a câmera. Linha 2: virado para BAIXO E DIREITA, três quartos de frente, o rosto e o peito voltados para o canto de baixo à direita. Linha 3: virado para a DIREITA, de PERFIL completo, o rosto, o peito e os pés apontando para a DIREITA da imagem. Linha 4: virado para CIMA E DIREITA, três quartos de costas, vemos as costas e um pouco do perfil direito. Linha 5: virado para CIMA, de COSTAS, sem o rosto visível. ERRO A EVITAR (aconteceu na folha antiga): nas linhas 3, 4 e 5 o rosto NÃO pode olhar para a câmera em nenhum quadro, nem no ataque. Colunas em TODAS as linhas: (1) parado, respirando; (2) voando, as asas para cima e para baixo, passo A; (3) voando, as asas para cima e para baixo, passo B (o outro pé ou o outro tempo do movimento); (4) o corpo encolhido como uma mola, a boca aberta; (5) o bote esticado com a boca para a frente, NA DIREÇÃO DA LINHA (na linha 3 o ataque vai para a DIREITA). A sombra no chão alinhados na mesma base em todos os frames; o corpo centrado na mesma posição em todas as direções; não simular deslocamento da figura dentro do frame. Fundo realmente transparente com canal alfa. Não desenhar padrão quadriculado, fundo branco, legendas, letras, números, marcas d’água, molduras ou linhas de grade. Cada figura inteira deve ficar dentro de sua célula, sem partes cortadas e com o mesmo pivô dos pés. Entregar somente o asset descrito.
```

## P282 Rato sombrio (bioma 1, a forma de hoje): 8 direções

**Arquivo:** rato_8dir.png

**Dimensões finais:** 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32

**Referências para anexar:** rato.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. O MESMO rato de esgoto de Derry, do tamanho de um gato, magro, pelo cinza-escuro, cauda comprida rosada e sem pelo, olhos pequenos brilhando, dentes amarelos; anda de quatro: mesma silhueta, cores, rosto e TAMANHO da folha anexada, sem mudar nenhum detalhe de identidade. Agora ele aparece em CINCO direções, para virar para qualquer lado no jogo (360 graus). Atlas com 5 colunas e 5 linhas, cada frame 32 × 32, total 160 × 160. IMPORTANTE: exatamente 5 linhas e 5 colunas. Linha 1: virado para BAIXO, de frente para a câmera. Linha 2: virado para BAIXO E DIREITA, três quartos de frente, o rosto e o peito voltados para o canto de baixo à direita. Linha 3: virado para a DIREITA, de PERFIL completo, o rosto, o peito e os pés apontando para a DIREITA da imagem. Linha 4: virado para CIMA E DIREITA, três quartos de costas, vemos as costas e um pouco do perfil direito. Linha 5: virado para CIMA, de COSTAS, sem o rosto visível. ERRO A EVITAR (aconteceu na folha antiga): nas linhas 3, 4 e 5 o rosto NÃO pode olhar para a câmera em nenhum quadro, nem no ataque. Colunas em TODAS as linhas: (1) parado, respirando; (2) correndo de quatro, passo A; (3) correndo de quatro, passo B (o outro pé ou o outro tempo do movimento); (4) agachado, pronto para o bote, os dentes à mostra; (5) a mordida, avançando com a boca aberta, NA DIREÇÃO DA LINHA (na linha 3 o ataque vai para a DIREITA). Os pés alinhados na mesma base em todos os frames; o corpo centrado na mesma posição em todas as direções; não simular deslocamento da figura dentro do frame. Fundo realmente transparente com canal alfa. Não desenhar padrão quadriculado, fundo branco, legendas, letras, números, marcas d’água, molduras ou linhas de grade. Cada figura inteira deve ficar dentro de sua célula, sem partes cortadas e com o mesmo pivô dos pés. Entregar somente o asset descrito.
```

## P283 Rato do lodo (bioma 2, O Barrens): 8 direções

**Arquivo:** rato_lodo_8dir.png

**Dimensões finais:** 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32

**Referências para anexar:** rato_8dir.png, rato.png, cena_b2_3.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. Uma EVOLUÇÃO monstruosa do rato de esgoto de Derry, do tamanho de um gato, magro, pelo cinza-escuro, cauda comprida rosada e sem pelo, olhos pequenos brilhando, dentes amarelos; anda de quatro, o rato das folhas anexadas: a MESMA silhueta básica, anatomia, cauda rosada e TAMANHO, reconhecível como o mesmo rato, MAS com as mudanças desta forma: evoluiu no pântano do Barrens: pelo encharcado e embolado em mechas, lodo verde-marrom escorrendo das costas e da barriga, DUAS sanguessugas vermelhas grudadas nas costas, cauda pingando lodo, olhos amarelados. Agora ele aparece em CINCO direções, para virar para qualquer lado no jogo (360 graus). Atlas com 5 colunas e 5 linhas, cada frame 32 × 32, total 160 × 160. IMPORTANTE: exatamente 5 linhas e 5 colunas. Linha 1: virado para BAIXO, de frente para a câmera. Linha 2: virado para BAIXO E DIREITA, três quartos de frente, o rosto e o peito voltados para o canto de baixo à direita. Linha 3: virado para a DIREITA, de PERFIL completo, o rosto, o peito e os pés apontando para a DIREITA da imagem. Linha 4: virado para CIMA E DIREITA, três quartos de costas, vemos as costas e um pouco do perfil direito. Linha 5: virado para CIMA, de COSTAS, sem o rosto visível. ERRO A EVITAR (aconteceu na folha antiga): nas linhas 3, 4 e 5 o rosto NÃO pode olhar para a câmera em nenhum quadro, nem no ataque. Colunas em TODAS as linhas: (1) parado, respirando; (2) correndo de quatro, passo A; (3) correndo de quatro, passo B (o outro pé ou o outro tempo do movimento); (4) agachado, pronto para o bote, os dentes à mostra; (5) a mordida, avançando com a boca aberta, NA DIREÇÃO DA LINHA (na linha 3 o ataque vai para a DIREITA). Os pés alinhados na mesma base em todos os frames; o corpo centrado na mesma posição em todas as direções; não simular deslocamento da figura dentro do frame. Fundo realmente transparente com canal alfa. Não desenhar padrão quadriculado, fundo branco, legendas, letras, números, marcas d’água, molduras ou linhas de grade. Cada figura inteira deve ficar dentro de sua célula, sem partes cortadas e com o mesmo pivô dos pés. Entregar somente o asset descrito.
```

## P284 Rato da Neibolt (bioma 3, Neibolt Street): 8 direções

**Arquivo:** rato_neibolt_8dir.png

**Dimensões finais:** 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32

**Referências para anexar:** rato_8dir.png, rato.png, cena_b3_2.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. Uma EVOLUÇÃO monstruosa do rato de esgoto de Derry, do tamanho de um gato, magro, pelo cinza-escuro, cauda comprida rosada e sem pelo, olhos pequenos brilhando, dentes amarelos; anda de quatro, o rato das folhas anexadas: a MESMA silhueta básica, anatomia, cauda rosada e TAMANHO, reconhecível como o mesmo rato, MAS com as mudanças desta forma: evoluiu na casa podre da Rua Neibolt: mais magro, costelas aparecendo, pelo falhado com FERIDAS abertas avermelhadas como as do Leproso, olhos vermelhos, barriga inchada e tensa; ainda tem lodo seco nas patas e UMA sanguessuga seca nas costas (a marca da forma anterior). Agora ele aparece em CINCO direções, para virar para qualquer lado no jogo (360 graus). Atlas com 5 colunas e 5 linhas, cada frame 32 × 32, total 160 × 160. IMPORTANTE: exatamente 5 linhas e 5 colunas. Linha 1: virado para BAIXO, de frente para a câmera. Linha 2: virado para BAIXO E DIREITA, três quartos de frente, o rosto e o peito voltados para o canto de baixo à direita. Linha 3: virado para a DIREITA, de PERFIL completo, o rosto, o peito e os pés apontando para a DIREITA da imagem. Linha 4: virado para CIMA E DIREITA, três quartos de costas, vemos as costas e um pouco do perfil direito. Linha 5: virado para CIMA, de COSTAS, sem o rosto visível. ERRO A EVITAR (aconteceu na folha antiga): nas linhas 3, 4 e 5 o rosto NÃO pode olhar para a câmera em nenhum quadro, nem no ataque. Colunas em TODAS as linhas: (1) parado, respirando; (2) correndo de quatro, passo A; (3) correndo de quatro, passo B (o outro pé ou o outro tempo do movimento); (4) agachado, pronto para o bote, os dentes à mostra; (5) a mordida, avançando com a boca aberta, NA DIREÇÃO DA LINHA (na linha 3 o ataque vai para a DIREITA). Os pés alinhados na mesma base em todos os frames; o corpo centrado na mesma posição em todas as direções; não simular deslocamento da figura dentro do frame. Fundo realmente transparente com canal alfa. Não desenhar padrão quadriculado, fundo branco, legendas, letras, números, marcas d’água, molduras ou linhas de grade. Cada figura inteira deve ficar dentro de sua célula, sem partes cortadas e com o mesmo pivô dos pés. Entregar somente o asset descrito.
```

## P285 Rato do ralo (bioma 4, Porões da cidade): 8 direções

**Arquivo:** rato_ralo_8dir.png

**Dimensões finais:** 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32

**Referências para anexar:** rato_8dir.png, rato.png, cena_b4_2.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. Uma EVOLUÇÃO monstruosa do rato de esgoto de Derry, do tamanho de um gato, magro, pelo cinza-escuro, cauda comprida rosada e sem pelo, olhos pequenos brilhando, dentes amarelos; anda de quatro, o rato das folhas anexadas: a MESMA silhueta básica, anatomia, cauda rosada e TAMANHO, reconhecível como o mesmo rato, MAS com as mudanças desta forma: evoluiu no sangue que sobe pelos ralos: o pelo ENCHARCADO DE SANGUE vermelho-escuro, fios de cabelo preto enrolados no corpo e nas patas como o Cabelo do ralo, cicatrizes pálidas das feridas antigas, cauda pingando sangue; ainda magro e de olhos vermelhos (marcas da forma anterior). Agora ele aparece em CINCO direções, para virar para qualquer lado no jogo (360 graus). Atlas com 5 colunas e 5 linhas, cada frame 32 × 32, total 160 × 160. IMPORTANTE: exatamente 5 linhas e 5 colunas. Linha 1: virado para BAIXO, de frente para a câmera. Linha 2: virado para BAIXO E DIREITA, três quartos de frente, o rosto e o peito voltados para o canto de baixo à direita. Linha 3: virado para a DIREITA, de PERFIL completo, o rosto, o peito e os pés apontando para a DIREITA da imagem. Linha 4: virado para CIMA E DIREITA, três quartos de costas, vemos as costas e um pouco do perfil direito. Linha 5: virado para CIMA, de COSTAS, sem o rosto visível. ERRO A EVITAR (aconteceu na folha antiga): nas linhas 3, 4 e 5 o rosto NÃO pode olhar para a câmera em nenhum quadro, nem no ataque. Colunas em TODAS as linhas: (1) parado, respirando; (2) correndo de quatro, passo A; (3) correndo de quatro, passo B (o outro pé ou o outro tempo do movimento); (4) agachado, pronto para o bote, os dentes à mostra; (5) a mordida, avançando com a boca aberta, NA DIREÇÃO DA LINHA (na linha 3 o ataque vai para a DIREITA). Os pés alinhados na mesma base em todos os frames; o corpo centrado na mesma posição em todas as direções; não simular deslocamento da figura dentro do frame. Fundo realmente transparente com canal alfa. Não desenhar padrão quadriculado, fundo branco, legendas, letras, números, marcas d’água, molduras ou linhas de grade. Cada figura inteira deve ficar dentro de sua célula, sem partes cortadas e com o mesmo pivô dos pés. Entregar somente o asset descrito.
```

## P286 Rato em brasa (bioma 5, Siderúrgica Kitchener): 8 direções

**Arquivo:** rato_brasa_8dir.png

**Dimensões finais:** 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32

**Referências para anexar:** rato_8dir.png, rato.png, cena_b5_2.png, fx_fogo.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. Uma EVOLUÇÃO monstruosa do rato de esgoto de Derry, do tamanho de um gato, magro, pelo cinza-escuro, cauda comprida rosada e sem pelo, olhos pequenos brilhando, dentes amarelos; anda de quatro, o rato das folhas anexadas: a MESMA silhueta básica, anatomia, cauda rosada e TAMANHO, reconhecível como o mesmo rato, MAS com as mudanças desta forma: evoluiu na fuligem da siderúrgica: pelo CHAMUSCADO preto, RACHADURAS alaranjadas acesas pelo corpo como carvão em brasa, brasinhas nas costas, fumaça saindo da cauda, OLHOS DE BRASA; os fios de cabelo enrolados agora queimados e as cicatrizes ainda visíveis (marcas das formas anteriores). Agora ele aparece em CINCO direções, para virar para qualquer lado no jogo (360 graus). Atlas com 5 colunas e 5 linhas, cada frame 32 × 32, total 160 × 160. IMPORTANTE: exatamente 5 linhas e 5 colunas. Linha 1: virado para BAIXO, de frente para a câmera. Linha 2: virado para BAIXO E DIREITA, três quartos de frente, o rosto e o peito voltados para o canto de baixo à direita. Linha 3: virado para a DIREITA, de PERFIL completo, o rosto, o peito e os pés apontando para a DIREITA da imagem. Linha 4: virado para CIMA E DIREITA, três quartos de costas, vemos as costas e um pouco do perfil direito. Linha 5: virado para CIMA, de COSTAS, sem o rosto visível. ERRO A EVITAR (aconteceu na folha antiga): nas linhas 3, 4 e 5 o rosto NÃO pode olhar para a câmera em nenhum quadro, nem no ataque. Colunas em TODAS as linhas: (1) parado, respirando; (2) correndo de quatro, passo A; (3) correndo de quatro, passo B (o outro pé ou o outro tempo do movimento); (4) agachado, pronto para o bote, os dentes à mostra; (5) a mordida, avançando com a boca aberta, NA DIREÇÃO DA LINHA (na linha 3 o ataque vai para a DIREITA). Os pés alinhados na mesma base em todos os frames; o corpo centrado na mesma posição em todas as direções; não simular deslocamento da figura dentro do frame. Fundo realmente transparente com canal alfa. Não desenhar padrão quadriculado, fundo branco, legendas, letras, números, marcas d’água, molduras ou linhas de grade. Cada figura inteira deve ficar dentro de sua célula, sem partes cortadas e com o mesmo pivô dos pés. Entregar somente o asset descrito.
```

## P287 Filhote de rato (Neibolt e Rei dos ratos): 8 direções

**Arquivo:** rato_filhote_8dir.png

**Dimensões finais:** 120 × 120 px; 5 colunas × 5 linhas; frame 24 × 24

**Referências para anexar:** rato_8dir.png, rato.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 120 × 120 px; 5 colunas × 5 linhas; frame 24 × 24. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. Um FILHOTE de rato de esgoto: pequeno, magro, pele rosada aparecendo entre o pelo cinza ralo, olhos vermelhos grandes demais para a cabeça, cauda fina e comprida; anda rápido de quatro, da mesma família do rato das folhas anexadas (mesmo traço e paleta). Agora ele aparece em CINCO direções, para virar para qualquer lado no jogo (360 graus). Atlas com 5 colunas e 5 linhas, cada frame 24 × 24, total 120 × 120. IMPORTANTE: exatamente 5 linhas e 5 colunas. Linha 1: virado para BAIXO, de frente para a câmera. Linha 2: virado para BAIXO E DIREITA, três quartos de frente, o rosto e o peito voltados para o canto de baixo à direita. Linha 3: virado para a DIREITA, de PERFIL completo, o rosto, o peito e os pés apontando para a DIREITA da imagem. Linha 4: virado para CIMA E DIREITA, três quartos de costas, vemos as costas e um pouco do perfil direito. Linha 5: virado para CIMA, de COSTAS, sem o rosto visível. ERRO A EVITAR (aconteceu na folha antiga): nas linhas 3, 4 e 5 o rosto NÃO pode olhar para a câmera em nenhum quadro, nem no ataque. Colunas em TODAS as linhas: (1) parado, respirando; (2) correndo de quatro, passo A; (3) correndo de quatro, passo B (o outro pé ou o outro tempo do movimento); (4) agachado; (5) a mordida rápida, NA DIREÇÃO DA LINHA (na linha 3 o ataque vai para a DIREITA). Os pés alinhados na mesma base em todos os frames; o corpo centrado na mesma posição em todas as direções; não simular deslocamento da figura dentro do frame. Fundo realmente transparente com canal alfa. Não desenhar padrão quadriculado, fundo branco, legendas, letras, números, marcas d’água, molduras ou linhas de grade. Cada figura inteira deve ficar dentro de sua célula, sem partes cortadas e com o mesmo pivô dos pés. Entregar somente o asset descrito.
```

## P288 Rei dos ratos (bioma 6, Cisterna): 8 direções

**Arquivo:** rato_rei_8dir.png

**Dimensões finais:** 240 × 240 px; 5 colunas × 5 linhas; frame 48 × 48

**Referências para anexar:** rato_8dir.png, rato.png, cena_b6_2.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 240 × 240 px; 5 colunas × 5 linhas; frame 48 × 48. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. O REI DOS RATOS, a lenda: QUATRO ratos com as CAUDAS AMARRADAS NUM NÓ no centro, andando como UMA MASSA SÓ, várias cabeças olhando para lados diferentes. Cada rato carrega a marca de uma forma anterior (um com lodo e sanguessuga, um com feridas, um encharcado de sangue, um chamuscado com brasas), todos molhados da água escura da cisterna. HORROR, nunca cômico. Cada rato do nó é igual ao rato das folhas anexadas (mesmo traço e paleta). Agora ele aparece em CINCO direções, para virar para qualquer lado no jogo (360 graus). Atlas com 5 colunas e 5 linhas, cada frame 48 × 48, total 240 × 240. IMPORTANTE: exatamente 5 linhas e 5 colunas. Linha 1: virado para BAIXO, de frente para a câmera. Linha 2: virado para BAIXO E DIREITA, três quartos de frente, o rosto e o peito voltados para o canto de baixo à direita. Linha 3: virado para a DIREITA, de PERFIL completo, o rosto, o peito e os pés apontando para a DIREITA da imagem. Linha 4: virado para CIMA E DIREITA, três quartos de costas, vemos as costas e um pouco do perfil direito. Linha 5: virado para CIMA, de COSTAS, sem o rosto visível. ERRO A EVITAR (aconteceu na folha antiga): nas linhas 3, 4 e 5 o rosto NÃO pode olhar para a câmera em nenhum quadro, nem no ataque. Colunas em TODAS as linhas: (1) parado, respirando; (2) a massa de ratos se arrastando, as patas se mexendo desencontradas, passo A; (3) a massa de ratos se arrastando, as patas se mexendo desencontradas, passo B (o outro pé ou o outro tempo do movimento); (4) TODAS as cabeças erguidas guinchando (o aviso do guincho); (5) o bote da massa, as cabeças da frente mordendo, NA DIREÇÃO DA LINHA (na linha 3 o ataque vai para a DIREITA). Os pés alinhados na mesma base em todos os frames; o corpo centrado na mesma posição em todas as direções; não simular deslocamento da figura dentro do frame. Fundo realmente transparente com canal alfa. Não desenhar padrão quadriculado, fundo branco, legendas, letras, números, marcas d’água, molduras ou linhas de grade. Cada figura inteira deve ficar dentro de sua célula, sem partes cortadas e com o mesmo pivô dos pés. Entregar somente o asset descrito.
```

## P289 Rato do lodo: mergulho e salto

**Arquivo:** rato_lodo_mergulho.png

**Dimensões finais:** 128 × 32 px; 4 colunas × 1 linha; frame 32 × 32

**Referências para anexar:** rato_lodo_8dir.png, rato.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 128 × 32 px; 4 colunas × 1 linha; frame 32 × 32. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. Folha de 4 quadros em UMA linha (4 colunas × 1 linha, cada frame 32 × 32) do Rato do lodo da folha anexada, visto de frente: (1) começando a afundar no chão de lama, só metade do corpo para fora, lodo respingando; (2) só a cabeça e a cauda para fora, bolhas em volta; (3) saltando para fora do lodo de boca aberta, lama voando; (4) no alto do salto, as patas abertas e os dentes à mostra. A base da lama sempre na mesma linha. Fundo realmente transparente com canal alfa. Não desenhar padrão quadriculado, fundo branco, legendas, letras, números, marcas d’água, molduras ou linhas de grade. Cada figura inteira deve ficar dentro de sua célula, sem partes cortadas e com o mesmo pivô dos pés. Entregar somente o asset descrito.
```

## P290 Efeito da evolução dos ratos

**Arquivo:** fx_evolucao.png

**Dimensões finais:** 384 × 48 px; 8 colunas × 1 linha; frame 48 × 48

**Referências para anexar:** fx_impacto.png, fx_fogo.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões desejadas: 192 × 96 px; 4 colunas × 2 linhas; frame 48 × 48 (8 quadros, lidos da esquerda para a direita e de cima para baixo). Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. Efeito de magia sombria em 8 quadros numa GRADE de 4 colunas × 2 linhas, cada célula 48 × 48: as LUZES MORTAS, uma luz alaranjada-amarelada fria, girando em volta de um ponto vazio no centro (onde fica o rato). Quadros 1 a 3: três pontos de luz alaranjada surgindo e começando a girar em círculo; 4 a 6: os pontos viram um anel giratório cada vez mais forte com faíscas; 7: um clarão branco-amarelado tomando a célula; 8: o clarão se desfazendo em poucas faíscas. Sem nenhuma figura dentro. Fundo realmente transparente com canal alfa, sem padrão quadriculado, sem fundo sólido, sem texto e sem moldura. Cada quadro centrado na sua célula, nada cortado, células do mesmo tamanho. Entregar somente o asset.
```

## P291 Partículas da evolução por bioma

**Arquivo:** fx_evolucao_materia.png

**Dimensões finais:** 64 × 80 px; 4 colunas × 5 linhas; frame 16 × 16

**Referências para anexar:** fx_agua.png, fx_fogo.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 64 × 80 px; 4 colunas × 5 linhas; frame 16 × 16. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. Grade de partículas pequenas, 4 colunas × 5 linhas, cada célula 16 × 16, uma partícula por célula (4 variações por linha, levemente diferentes em forma e tamanho). Linha 1: gotas de LODO verde-marrom. Linha 2: pedaços de PODRIDÃO (pele e carne podre, roxo e amarelado). Linha 3: gotas de SANGUE vermelho-escuro. Linha 4: BRASAS alaranjadas com brilho. Linha 5: gotas de ÁGUA ESCURA azul-acinzentada. Fundo realmente transparente com canal alfa, sem padrão quadriculado, sem fundo sólido, sem texto e sem moldura. Cada quadro centrado na sua célula, nada cortado, células do mesmo tamanho. Entregar somente o asset.
```

## P292 Bolhas do mergulho no lodo

**Arquivo:** fx_lodo_bolhas.png

**Dimensões finais:** 128 × 32 px; 4 colunas × 2 linhas; frame 32 × 16

**Referências para anexar:** fx_agua.png, fx_piso.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 128 × 32 px; 4 colunas × 2 linhas; frame 32 × 16. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. Efeito de chão visto de cima, 4 colunas × 2 linhas, cada célula 32 × 16 (mais larga que alta, achatada no chão). Linha 1: um RASTRO DE BOLHAS de lodo verde-marrom andando pelo chão (4 quadros de animação: bolhas nascendo, crescendo, estourando, sumindo). Linha 2: o AVISO de onde ele vai sair, o lodo FERVENDO num círculo achatado (4 quadros, cada vez mais agitado, bolhas grandes estourando, respingos). Sem nenhum rato visível. Fundo realmente transparente com canal alfa, sem padrão quadriculado, sem fundo sólido, sem texto e sem moldura. Cada quadro centrado na sua célula, nada cortado, células do mesmo tamanho. Entregar somente o asset.
```

## P293 Barriga tremendo e rompendo (ninhada)

**Arquivo:** fx_ninhada.png

**Dimensões finais:** 128 × 32 px; 4 colunas × 1 linha; frame 32 × 32

**Referências para anexar:** rato_neibolt_8dir.png, rato.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 128 × 32 px; 4 colunas × 1 linha; frame 32 × 32. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. 4 quadros em UMA linha, cada 32 × 32, do Rato da Neibolt da folha anexada MORTO, caído de lado, visto de cima: (1) a barriga inchada começando a tremer; (2) a barriga pulsando, a pele esticada e avermelhada; (3) a barriga rompendo com um pouco de sangue; (4) o corpo vazio e murcho, sem filhotes visíveis (os filhotes são outro sprite). Fundo realmente transparente com canal alfa, sem padrão quadriculado, sem fundo sólido, sem texto e sem moldura. Cada quadro centrado na sua célula, nada cortado, células do mesmo tamanho. Entregar somente o asset.
```

## P294 Poças de sangue do Rato do ralo

**Arquivo:** fx_sangue_poca.png

**Dimensões finais:** 128 × 32 px; 4 colunas × 2 linhas; frame 32 × 16

**Referências para anexar:** fx_agua.png, fx_piso.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 128 × 32 px; 4 colunas × 2 linhas; frame 32 × 16. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. Poças de sangue no chão vistas de cima, achatadas, 4 colunas × 2 linhas, cada célula 32 × 16. Linha 1: 4 poças DIFERENTES de sangue vermelho-escuro brilhante, com algumas gotas em volta e um fio de cabelo preto em uma delas. Linha 2: a mesma poça da coluna 1 SECANDO em 4 quadros: cada vez MENOR e mais ESCURA (vermelho quase preto), até sobrar uma mancha pequena no quadro 4. SEM névoa, fumaça, brilho ou halo branco em volta (a 1ª versão, de 28/11, saiu com uma névoa branca no último quadro); o fundo em volta continua 100% transparente. Fundo realmente transparente com canal alfa, sem padrão quadriculado, sem fundo sólido, sem texto e sem moldura. Cada quadro centrado na sua célula, nada cortado, células do mesmo tamanho. Entregar somente o asset.
```

## P295 Brilho de aviso do Rato em brasa

**Arquivo:** fx_brasa_aviso.png

**Dimensões finais:** 192 × 24 px; 4 colunas × 1 linha; frame 48 × 24

**Referências para anexar:** fx_piso.png, fx_fogo.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 192 × 24 px; 4 colunas × 1 linha; frame 48 × 24. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. Brilho no CHÃO visto de cima, achatado, 4 quadros em UMA linha, cada 48 × 24: um círculo achatado de luz alaranjada de brasa com rachaduras incandescentes no piso, CRESCENDO e ficando mais forte do quadro 1 ao 4 (no 4, quase branco no centro). É o aviso de que vai explodir. Sem fogo alto, só o chão aceso. Fundo realmente transparente com canal alfa, sem padrão quadriculado, sem fundo sólido, sem texto e sem moldura. Cada quadro centrado na sua célula, nada cortado, células do mesmo tamanho. Entregar somente o asset.
```

## P296 Estouro de brasa

**Arquivo:** fx_estouro_brasa.png

**Dimensões finais:** 384 × 64 px; 6 colunas × 1 linha; frame 64 × 64

**Referências para anexar:** fx_fogo.png, fx_estouro.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões desejadas: 192 × 128 px; 3 colunas × 2 linhas; frame 64 × 64 (6 quadros, lidos da esquerda para a direita e de cima para baixo). Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. Explosão de FAGULHAS e brasa em 6 quadros numa GRADE de 3 colunas × 2 linhas, cada célula 64 × 64: (1) um clarão alaranjado pequeno no centro; (2) a bola de fogo crescendo; (3) o estouro no tamanho máximo, fagulhas voando para todos os lados; (4) fagulhas se espalhando e fumaça escura; (5) só brasas caindo e fumaça; (6) as últimas brasinhas sumindo. Centrado na célula. Fundo realmente transparente com canal alfa, sem padrão quadriculado, sem fundo sólido, sem texto e sem moldura. Cada quadro centrado na sua célula, nada cortado, células do mesmo tamanho. Entregar somente o asset.
```

## P297 Ondas do guincho do Rei dos ratos

**Arquivo:** fx_guincho.png

**Dimensões finais:** 256 × 32 px; 4 colunas × 1 linha; frame 64 × 32

**Referências para anexar:** fx_nuvem.png, fx_agua.png

**Prompt completo para copiar:**

```text
Entregue uma única imagem PNG. Dimensões finais desejadas: 256 × 32 px; 4 colunas × 1 linha; frame 64 × 32. Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), paleta escura. Ondas de som de um GUINCHO, vistas de cima e achatadas, 4 quadros em UMA linha, cada 64 × 32: arcos concêntricos de ar distorcido, esbranquiçados e levemente esverdeados, com pequenas gotas de água sendo jogadas, saindo do centro e se abrindo cada vez mais do quadro 1 ao 4. Sem nenhuma figura. Nada de linhas geométricas perfeitas: as ondas são irregulares, como pixel art de efeito. Fundo realmente transparente com canal alfa, sem padrão quadriculado, sem fundo sólido, sem texto e sem moldura. Cada quadro centrado na sua célula, nada cortado, células do mesmo tamanho. Entregar somente o asset.
```
