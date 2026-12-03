# Trabalho M3 · IT: Ecos de Derry · Slides

Apresentação web do trabalho M3 (Roguelike) de **Algoritmos e Programação II** (Ciência da Computação, UNIVALI,
dezembro de 2026), de **Diego Fonseca da Silva**: *IT: Ecos de Derry*, um roguelike de ação em pixel art escrito do
zero em C++17.

Publicada junto com a wiki pelo GitHub Pages (`.github/workflows/wiki.yml`), em
<https://diegof-d2fs.github.io/it-ecos-de-derry/apresentacao/>. A wiki continua na raiz do site.

Mesmo design system, motor e organização da apresentação da defesa do TCC III. HTML, CSS e JavaScript puros, sem
dependências nem etapa de build.

## Rotas

| Rota | Conteúdo |
|---|---|
| `/apresentacao/` | 24 slides da apresentação (cerca de 19 min) |
| `/apresentacao/apresentador/` | Roteiro de fala, cronômetro (20 min), próximo slide, cola para a arguição e 6 slides de apoio (código, comandos de demonstração, ratos, celular), sincronizado com a tela do público |

A cola do apresentador liga cada slide aos critérios do enunciado e aos arquivos do código do jogo. Os slides do
público não citam os critérios.

## Funcionalidades

- Prancheta 16:9 (1920×1080) escalada para qualquer tela, sem distorção nem corte.
- Menu lateral clicável (tecla `M`), sumário clicável (slide 2 e botão "Sumário" em cada slide), visão geral em miniaturas (`G`).
- Figuras clicáveis em tela cheia, com zoom (roda do mouse, `+`/`−`, duplo clique), arraste e saída por `Esc` ou `✕`.
- Teclado (`←` `→` `Espaço` `PgUp` `PgDn` `Home` `End`, número + `Enter`), toque (deslizar) e URL por slide (`#/7`).
- Tela cheia (`F`), ajuda (`?`) e impressão/PDF com um slide por página (botão de impressora).
- Apresentador: abre a tela do público (`O`) e as duas janelas ficam sincronizadas pelo `BroadcastChannel`.

## Executar localmente

```bash
cd apresentacao
python -m http.server 8765
# público:      http://127.0.0.1:8765/
# apresentador: http://127.0.0.1:8765/apresentador/
```

A rota do apresentador lê `index.html` por `fetch`, por isso precisa ser servida por HTTP (não abre por `file://`).

## Fontes dos dados

- Jogo: versão 1.2.1, `README.md`, `CHANGELOG.md`, `docs/REQUISITOS.md` e o código do repositório do jogo.
- Uso real: leitura somente da AWS em 03/12/2026 (CloudFront, Cognito, Lambda, ranking no S3 e Cost Explorer pela
  etiqueta `projeto=ecos-de-derry`). Os números do slide 21 e 22 valem para essa data.
- Imagens: capturas do próprio jogo (`--captura`), fotos do controle na tela tiradas pelo QA da web
  (`tools/qa/qa_toque.mjs`), arte do jogo e da wiki ilustrada.

*IT* e seus personagens pertencem a Stephen King e aos respectivos detentores de direitos; o jogo é um projeto
acadêmico, sem fins lucrativos, feito como homenagem.
