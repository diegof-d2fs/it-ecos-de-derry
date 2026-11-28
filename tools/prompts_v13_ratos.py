"""Gera instructions/Prompts-Assets-IT-v13-ratos.md (P278–P297): inimigos em 8 direções e os ratos que evoluem.

Plano: docs/PLANO-proxima-versao.md (aprovado pelo Diego em 28/11/2026).

Parte C (P278–P281), "inimigos que só olham para a tela": medido em 28/11 comparando as linhas de cada folha
(a linha de lado quase igual à de frente = olhando para a câmera) e conferido nas folhas ampliadas:
  * boneco palhaço: as linhas esquerda e direita estão de frente; o ataque é de frente nas 4 linhas;
  * espectro de fuligem: andando para cima ele mostra os olhos; ataque de frente;
  * afogado: os passos de lado são de três quartos de frente; o ataque das linhas direita e cima aponta para a esquerda;
  * sanguessuga alada: na linha direita a boca aponta para a esquerda (achado novo de 28/11).
Parte B (P282–P297): o rato evolui a cada bioma (seções 19 a 22 do plano). Um poder por forma; o VISUAL acumula as
marcas das formas anteriores (decisão B1). Todos em 8 direções, como os chefes (decisão B3).

Folhas _8dir: 5 colunas × 5 linhas. Linhas = baixo, baixo-direita, direita, cima-direita, cima; o jogo espelha as
três da direita para fazer as da esquerda. Colunas = parado, passo A, passo B, preparando, atacando.
Efeitos de 8 e 6 quadros numa linha: o gerador não faz proporção 8:1 ou 6:1, então o master é pedido em 4 × 2 e
3 × 2 (MASTER_GRID no tools/export_final.py remonta a linha).

Geração: python tools/codex_sprites.py --md instructions/Prompts-Assets-IT-v13-ratos.md [arquivos...]
Regra do Diego: toda imagem nova é mostrada a ele (caminhos) e só entra no jogo depois do "aprovado".
Uso: python tools/prompts_v13_ratos.py   (edite este script, não o .md)
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SAIDA = ROOT / "instructions" / "Prompts-Assets-IT-v13-ratos.md"

ESTILO = (
    "Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera "
    "fixa e não isométrica. Contornos escuros legíveis, blocos de cor definidos, sombras em poucos tons, luz vinda de "
    "cima à esquerda, sem suavização fotográfica. O jogo é IT Ecos de Derry, terror estilizado (Derry, Maine, 1989), "
    "paleta escura. "
)
FINAL = (
    " Fundo realmente transparente com canal alfa. Não desenhar padrão quadriculado, fundo branco, legendas, letras, "
    "números, marcas d’água, molduras ou linhas de grade. Cada figura inteira deve ficar dentro de sua célula, sem "
    "partes cortadas e com o mesmo pivô dos pés. Entregar somente o asset descrito."
)
FINAL_FX = (
    " Fundo realmente transparente com canal alfa, sem padrão quadriculado, sem fundo sólido, sem texto e sem "
    "moldura. Cada quadro centrado na sua célula, nada cortado, células do mesmo tamanho. Entregar somente o asset."
)


def grade(fw, fh, quem, andar, preparo, ataque, exemplo=True, voa=False, intro=None):
    ref = ("A PRIMEIRA imagem anexada é este personagem; a última imagem anexada é só um EXEMPLO do formato de 5 "
           "direções usado no jogo (não copie o personagem dela, só a organização das linhas). ") if exemplo else ""
    base = "a sombra no chão" if voa else "os pés"
    intro = intro or (f"O MESMO {quem}: mesma silhueta, cores, rosto e TAMANHO da folha anexada, sem mudar nenhum "
                      "detalhe de identidade.")
    return (
        f"{ref}{intro} Agora ele aparece em CINCO direções, para virar para qualquer lado no jogo (360 graus). Atlas com "
        f"5 colunas e 5 linhas, cada frame {fw} × {fh}, total {5 * fw} × {5 * fh}. IMPORTANTE: exatamente 5 linhas e 5 "
        "colunas. Linha 1: virado para BAIXO, de frente para a câmera. Linha 2: virado para BAIXO E DIREITA, três "
        "quartos de frente, o rosto e o peito voltados para o canto de baixo à direita. Linha 3: virado para a "
        "DIREITA, de PERFIL completo, o rosto, o peito e os pés apontando para a DIREITA da imagem. Linha 4: virado "
        "para CIMA E DIREITA, três quartos de costas, vemos as costas e um pouco do perfil direito. Linha 5: virado "
        "para CIMA, de COSTAS, sem o rosto visível. ERRO A EVITAR (aconteceu na folha antiga): nas linhas 3, 4 e 5 o "
        "rosto NÃO pode olhar para a câmera em nenhum quadro, nem no ataque. Colunas em TODAS as linhas: (1) parado, "
        f"respirando; (2) {andar}, passo A; (3) {andar}, passo B (o outro pé ou o outro tempo do movimento); "
        f"(4) {preparo}; (5) {ataque}, NA DIREÇÃO DA LINHA (na linha 3 o ataque vai para a DIREITA). {base.capitalize()} "
        "alinhados na mesma base em todos os frames; o corpo centrado na mesma posição em todas as direções; não "
        "simular deslocamento da figura dentro do frame."
    )


# ---------------- Parte C: inimigos comuns em 8 direções ----------------
# (arquivo, título, fw, fh, quem, andar, preparo, ataque, referências, voa)
INIMIGOS = [
    ("boneco_palhaco_8dir", "Boneco palhaço", 32, 32,
     "boneco palhaço de brinquedo (cabeça de porcelana branca rachada, sorriso vermelho pintado, gola de babado "
     "vermelha, macacão remendado verde e marrom com botões, luvas brancas, sapatos marrons)",
     "andando duro como um boneco de corda", "o braço erguido atrás da cabeça segurando um pino de boliche vermelho",
     "arremessando o pino de boliche, o braço esticado e o pino saindo da mão",
     ["boneco_palhaco", "pennywise_2_8dir"], False),
    ("espectro_fuligem_8dir", "Espectro de fuligem", 32, 32,
     "espectro de fuligem (uma silhueta humana feita de fumaça preta e fuligem, chamas pequenas no alto da cabeça, "
     "olhos e peito com brasas alaranjadas; de COSTAS só se vê a fumaça e as chamas, sem olhos nem brasa do peito)",
     "andando, a fumaça arrastando atrás", "as brasas do peito acendendo forte, os braços abrindo",
     "o sopro de fuligem e fagulhas lançado para a frente", ["espectro_fuligem", "pennywise_2_8dir"], False),
    ("afogado_8dir", "Afogado", 32, 32,
     "afogado (uma criança afogada, pálida e azulada, cabelo preto comprido e molhado caindo sobre o rosto, roupa "
     "escura encharcada, uma poça de água sob os pés que pinga)",
     "andando arrastado e pingando", "os braços se erguendo, a água subindo em volta dos pés",
     "o agarrão com os dois braços esticados para a frente, espirrando água", ["afogado", "medo_afogado_8dir"], False),
    ("sanguessuga_8dir", "Sanguessuga alada", 32, 32,
     "sanguessuga alada (corpo vermelho em anéis curvado como um gancho, barriga clara, boca redonda com dentes numa "
     "ponta, duas asas de inseto translúcidas; ela VOA, com uma sombra oval no chão embaixo). A DIREÇÃO é a da BOCA: "
     "na linha 1 a boca aponta para a câmera; na linha 3 a boca aponta para a DIREITA; na linha 5 a boca aponta "
     "para cima e vemos a parte de trás do corpo",
     "voando, as asas para cima e para baixo", "o corpo encolhido como uma mola, a boca aberta",
     "o bote esticado com a boca para a frente", ["sanguessuga", "pennywise_2_8dir"], True),
]

# ---------------- Parte B: os ratos que evoluem ----------------
RATO_BASE = (
    "rato de esgoto de Derry, do tamanho de um gato, magro, pelo cinza-escuro, cauda comprida rosada e sem pelo, "
    "olhos pequenos brilhando, dentes amarelos; anda de quatro"
)
FORMAS = [
    ("rato_8dir", "Rato sombrio (bioma 1, a forma de hoje)", 32, 32, RATO_BASE,
     "a forma de hoje, sem nenhuma mudança: é o ponto de partida das evoluções",
     ["rato"]),
    ("rato_lodo_8dir", "Rato do lodo (bioma 2, O Barrens)", 32, 32, RATO_BASE,
     "evoluiu no pântano do Barrens: pelo encharcado e embolado em mechas, lodo verde-marrom escorrendo das costas e "
     "da barriga, DUAS sanguessugas vermelhas grudadas nas costas, cauda pingando lodo, olhos amarelados",
     ["rato", "cena_b2_3"]),
    ("rato_neibolt_8dir", "Rato da Neibolt (bioma 3, Neibolt Street)", 32, 32, RATO_BASE,
     "evoluiu na casa podre da Rua Neibolt: mais magro, costelas aparecendo, pelo falhado com FERIDAS abertas "
     "avermelhadas como as do Leproso, olhos vermelhos, barriga inchada e tensa; ainda tem lodo seco nas patas e UMA "
     "sanguessuga seca nas costas (a marca da forma anterior)",
     ["rato", "cena_b3_2"]),
    ("rato_ralo_8dir", "Rato do ralo (bioma 4, Porões da cidade)", 32, 32, RATO_BASE,
     "evoluiu no sangue que sobe pelos ralos: o pelo ENCHARCADO DE SANGUE vermelho-escuro, fios de cabelo preto "
     "enrolados no corpo e nas patas como o Cabelo do ralo, cicatrizes pálidas das feridas antigas, cauda pingando "
     "sangue; ainda magro e de olhos vermelhos (marcas da forma anterior)",
     ["rato", "cena_b4_2"]),
    ("rato_brasa_8dir", "Rato em brasa (bioma 5, Siderúrgica Kitchener)", 32, 32, RATO_BASE,
     "evoluiu na fuligem da siderúrgica: pelo CHAMUSCADO preto, RACHADURAS alaranjadas acesas pelo corpo como "
     "carvão em brasa, brasinhas nas costas, fumaça saindo da cauda, OLHOS DE BRASA; os fios de cabelo enrolados "
     "agora queimados e as cicatrizes ainda visíveis (marcas das formas anteriores)",
     ["rato", "cena_b5_2", "fx_fogo"]),
]
REI = (
    "rato_rei_8dir", "Rei dos ratos (bioma 6, Cisterna)", 48, 48,
    "REI DOS RATOS, a lenda: QUATRO ratos com as CAUDAS AMARRADAS NUM NÓ no centro, andando como UMA MASSA SÓ, várias "
    "cabeças olhando para lados diferentes. Cada rato carrega a marca de uma forma anterior (um com lodo e "
    "sanguessuga, um com feridas, um encharcado de sangue, um chamuscado com brasas), todos molhados da água escura "
    "da cisterna. HORROR, nunca cômico",
    ["rato", "cena_b6_2"],
)
FILHOTE = (
    "rato_filhote_8dir", "Filhote de rato (Neibolt e Rei dos ratos)", 24, 24,
    "FILHOTE de rato de esgoto: pequeno, magro, pele rosada aparecendo entre o pelo cinza ralo, olhos vermelhos "
    "grandes demais para a cabeça, cauda fina e comprida; anda rápido de quatro",
    ["rato"],
)

# Efeitos (fx_*): (arquivo, título, dims da folha final, prompt, referências)
EFEITOS = [
    ("rato_lodo_mergulho", "Rato do lodo: mergulho e salto", "128 × 32 px; 4 colunas × 1 linha; frame 32 × 32",
     "Folha de 4 quadros em UMA linha (4 colunas × 1 linha, cada frame 32 × 32) do Rato do lodo da folha anexada, visto "
     "de frente: (1) começando a afundar no chão de lama, só metade do corpo para fora, lodo respingando; (2) só a "
     "cabeça e a cauda para fora, bolhas em volta; (3) saltando para fora do lodo de boca aberta, lama voando; (4) no "
     "alto do salto, as patas abertas e os dentes à mostra. A base da lama sempre na mesma linha.",
     ["rato_lodo_8dir", "rato"]),
    ("fx_evolucao", "Efeito da evolução dos ratos", "384 × 48 px; 8 colunas × 1 linha; frame 48 × 48",
     "Efeito de magia sombria em 8 quadros numa GRADE de 4 colunas × 2 linhas, cada célula 48 × 48: as LUZES MORTAS, uma luz alaranjada-amarelada fria, girando "
     "em volta de um ponto vazio no centro (onde fica o rato). Quadros 1 a 3: três pontos de luz alaranjada surgindo "
     "e começando a girar em círculo; 4 a 6: os pontos viram um anel giratório cada vez mais forte com faíscas; 7: um "
     "clarão branco-amarelado tomando a célula; 8: o clarão se desfazendo em poucas faíscas. Sem nenhuma figura dentro.",
     ["fx_impacto", "fx_fogo"]),
    ("fx_evolucao_materia", "Partículas da evolução por bioma", "64 × 80 px; 4 colunas × 5 linhas; frame 16 × 16",
     "Grade de partículas pequenas, 4 colunas × 5 linhas, cada célula 16 × 16, uma partícula por célula (4 variações "
     "por linha, levemente diferentes em forma e tamanho). Linha 1: gotas de LODO verde-marrom. Linha 2: pedaços de "
     "PODRIDÃO (pele e carne podre, roxo e amarelado). Linha 3: gotas de SANGUE vermelho-escuro. Linha 4: BRASAS "
     "alaranjadas com brilho. Linha 5: gotas de ÁGUA ESCURA azul-acinzentada.",
     ["fx_agua", "fx_fogo"]),
    ("fx_lodo_bolhas", "Bolhas do mergulho no lodo", "128 × 32 px; 4 colunas × 2 linhas; frame 32 × 16",
     "Efeito de chão visto de cima, 4 colunas × 2 linhas, cada célula 32 × 16 (mais larga que alta, achatada no chão). "
     "Linha 1: um RASTRO DE BOLHAS de lodo verde-marrom andando pelo chão (4 quadros de animação: bolhas nascendo, "
     "crescendo, estourando, sumindo). Linha 2: o AVISO de onde ele vai sair, o lodo FERVENDO num círculo achatado "
     "(4 quadros, cada vez mais agitado, bolhas grandes estourando, respingos). Sem nenhum rato visível.",
     ["fx_agua", "fx_piso"]),
    ("fx_ninhada", "Barriga tremendo e rompendo (ninhada)", "128 × 32 px; 4 colunas × 1 linha; frame 32 × 32",
     "4 quadros em UMA linha, cada 32 × 32, do Rato da Neibolt da folha anexada MORTO, caído de lado, visto de cima: "
     "(1) a barriga inchada começando a tremer; (2) a barriga pulsando, a pele esticada e avermelhada; (3) a barriga "
     "rompendo com um pouco de sangue; (4) o corpo vazio e murcho, sem filhotes visíveis (os filhotes são outro sprite).",
     ["rato_neibolt_8dir", "rato"]),
    ("fx_sangue_poca", "Poças de sangue do Rato do ralo", "128 × 32 px; 4 colunas × 2 linhas; frame 32 × 16",
     "Poças de sangue no chão vistas de cima, achatadas, 4 colunas × 2 linhas, cada célula 32 × 16. Linha 1: 4 poças "
     "DIFERENTES de sangue vermelho-escuro brilhante, com algumas gotas em volta e um fio de cabelo preto em uma delas. "
     "Linha 2: a mesma poça da coluna 1 SECANDO em 4 quadros: cada vez MENOR e mais ESCURA (vermelho quase preto), "
     "até sobrar uma mancha pequena no quadro 4. SEM névoa, fumaça, brilho ou halo branco em volta (a 1ª versão, de "
     "28/11, saiu com uma névoa branca no último quadro); o fundo em volta continua 100% transparente.",
     ["fx_agua", "fx_piso"]),
    ("fx_brasa_aviso", "Brilho de aviso do Rato em brasa", "192 × 24 px; 4 colunas × 1 linha; frame 48 × 24",
     "Brilho no CHÃO visto de cima, achatado, 4 quadros em UMA linha, cada 48 × 24: um círculo achatado de luz "
     "alaranjada de brasa com rachaduras incandescentes no piso, CRESCENDO e ficando mais forte do quadro 1 ao 4 "
     "(no 4, quase branco no centro). É o aviso de que vai explodir. Sem fogo alto, só o chão aceso.",
     ["fx_piso", "fx_fogo"]),
    ("fx_estouro_brasa", "Estouro de brasa", "384 × 64 px; 6 colunas × 1 linha; frame 64 × 64",
     "Explosão de FAGULHAS e brasa em 6 quadros numa GRADE de 3 colunas × 2 linhas, cada célula 64 × 64: (1) um clarão alaranjado pequeno no centro; (2) a bola de fogo "
     "crescendo; (3) o estouro no tamanho máximo, fagulhas voando para todos os lados; (4) fagulhas se espalhando e "
     "fumaça escura; (5) só brasas caindo e fumaça; (6) as últimas brasinhas sumindo. Centrado na célula.",
     ["fx_fogo", "fx_estouro"]),
    ("fx_guincho", "Ondas do guincho do Rei dos ratos", "256 × 32 px; 4 colunas × 1 linha; frame 64 × 32",
     "Ondas de som de um GUINCHO, vistas de cima e achatadas, 4 quadros em UMA linha, cada 64 × 32: arcos concêntricos "
     "de ar distorcido, esbranquiçados e levemente esverdeados, com pequenas gotas de água sendo jogadas, saindo do "
     "centro e se abrindo cada vez mais do quadro 1 ao 4. Sem nenhuma figura. Nada de linhas geométricas perfeitas: "
     "as ondas são irregulares, como pixel art de efeito.",
     ["fx_nuvem", "fx_agua"]),
]


# Folhas de uma linha longa: o gerador recusa 8:1 e 6:1. O PROMPT pede só a grade do master (sem citar a final,
# para o Codex não ficar em dúvida: em 28/11 ele parou para perguntar "8 × 1 ou 4 × 2?"); a TABELA mantém a
# folha final, que o tools/export_final.py lê (com MASTER_GRID remontando a linha).
MASTER_GRID = {"fx_evolucao": (4, 2, 48, 48), "fx_estouro_brasa": (3, 2, 64, 64)}


def pedido_de_dimensoes(arq, dims):
    if arq in MASTER_GRID:
        c, r, fw, fh = MASTER_GRID[arq]
        return (f"Dimensões desejadas: {c * fw} × {r * fh} px; {c} colunas × {r} linhas; frame {fw} × {fh} "
                f"({c * r} quadros, lidos da esquerda para a direita e de cima para baixo).")
    return f"Dimensões finais desejadas: {dims}."


def montar():
    assets = []
    n = 278

    def add(titulo, arq, dims, refs, texto):
        nonlocal n
        assets.append((f"P{n}", titulo, arq, dims, refs, texto))
        n += 1

    for arq, titulo, fw, fh, quem, andar, preparo, ataque, refs, voa in INIMIGOS:
        add(f"{titulo}: 8 direções", arq, f"{5 * fw} × {5 * fh} px; 5 colunas × 5 linhas; frame {fw} × {fh}", refs,
            ESTILO + grade(fw, fh, quem, andar, preparo, ataque, voa=voa) + FINAL)
    # O rato base (rato_8dir) vem primeiro: as formas o anexam para girarem igual (codex_sprites gera na ordem do .md
    # e ignora referência que ainda não existe).
    for arq, titulo, fw, fh, base, marcas, refs in FORMAS:
        if arq == "rato_8dir":
            intro = None
            quem = base
        else:
            refs = ["rato_8dir"] + refs
            quem = base
            intro = (f"Uma EVOLUÇÃO monstruosa do {base}, o rato das folhas anexadas: a MESMA silhueta básica, anatomia, "
                     f"cauda rosada e TAMANHO, reconhecível como o mesmo rato, MAS com as mudanças desta forma: {marcas}.")
        add(f"{titulo}: 8 direções", arq, f"{5 * fw} × {5 * fh} px; 5 colunas × 5 linhas; frame {fw} × {fh}", refs,
            ESTILO + grade(fw, fh, quem, "correndo de quatro", "agachado, pronto para o bote, os dentes à mostra",
                           "a mordida, avançando com a boca aberta", exemplo=False, intro=intro) + FINAL)
    arq, titulo, fw, fh, quem, refs = FILHOTE
    add(f"{titulo}: 8 direções", arq, f"{5 * fw} × {5 * fh} px; 5 colunas × 5 linhas; frame {fw} × {fh}",
        ["rato_8dir"] + refs,
        ESTILO + grade(fw, fh, quem, "correndo de quatro", "agachado", "a mordida rápida", exemplo=False,
                       intro=f"Um {quem}, da mesma família do rato das folhas anexadas (mesmo traço e paleta).") + FINAL)
    arq, titulo, fw, fh, quem, refs = REI
    add(f"{titulo}: 8 direções", arq, f"{5 * fw} × {5 * fh} px; 5 colunas × 5 linhas; frame {fw} × {fh}",
        ["rato_8dir"] + refs,
        ESTILO + grade(fw, fh, quem, "a massa de ratos se arrastando, as patas se mexendo desencontradas",
                       "TODAS as cabeças erguidas guinchando (o aviso do guincho)",
                       "o bote da massa, as cabeças da frente mordendo", exemplo=False,
                       intro=f"O {quem}. Cada rato do nó é igual ao rato das folhas anexadas (mesmo traço e paleta).")
        + FINAL)
    for arq, titulo, dims, texto, refs in EFEITOS:
        final = FINAL if arq.startswith("rato_") else FINAL_FX
        add(titulo, arq, dims, refs, ESTILO + texto + final)
    return assets


def main():
    assets = montar()
    linhas = [
        f"# Prompts dos assets v13: inimigos em 8 direções e os ratos que evoluem (P278–P{277 + len(assets)})", "",
        "Gerado por `tools/prompts_v13_ratos.py` (28/11/2026), a partir do plano `docs/PLANO-proxima-versao.md` "
        "(Partes B e C). Gerar com `python tools/codex_sprites.py --md instructions/Prompts-Assets-IT-v13-ratos.md`. "
        "Toda imagem nova passa pela aprovação do Diego antes de entrar no jogo.", "",
        "| ID | Imagem | Arquivo | Dimensões finais |", "| --- | --- | --- | --- |",
    ]
    for p, titulo, arq, dims, _, _ in assets:
        linhas.append(f"| {p} | {titulo} | {arq}.png | {dims} |")
    linhas.append("")
    for p, titulo, arq, dims, refs, texto in assets:
        linhas += [
            f"## {p} {titulo}", "",
            f"**Arquivo:** {arq}.png", "",
            f"**Dimensões finais:** {dims}", "",
            f"**Referências para anexar:** {', '.join(r + '.png' for r in refs)}", "",
            "**Prompt completo para copiar:**", "",
            "```text", f"Entregue uma única imagem PNG. {pedido_de_dimensoes(arq, dims)} " + texto, "```", "",
        ]
    SAIDA.write_text("\n".join(linhas), encoding="utf-8")
    print(f"{SAIDA.relative_to(ROOT)}: {len(assets)} prompts")


if __name__ == "__main__":
    main()
