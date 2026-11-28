"""Gera instructions/Prompts-Assets-IT-v14-mapa.md (P298–P301): o mapa (Parte G do plano, aprovada pelo Diego em 28/11).

Três níveis de zoom: Derry inteira (ilustração), o bioma atual (a rota da tentativa) e a sala atual (a planta só com o que o
Bill viu). O marcador do Bill reaproveita o retrato dele (retrato_bill, já aprovado). Coerente com a história do jogo: o mapa
é desenhado à mão pelos Perdedores, como as coisas do Clube (o Mural de cortiça, a mochila).

Geração: python tools/codex_sprites.py --md instructions/Prompts-Assets-IT-v14-mapa.md [arquivos...]
Regra do Diego: toda imagem nova é mostrada a ele (caminhos) e só entra no jogo depois do "aprovado".
Uso: python tools/prompts_v14_mapa.py   (edite este script, não o .md)
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SAIDA = ROOT / "instructions" / "Prompts-Assets-IT-v14-mapa.md"

ESTILO = (
    "Pixel art com estética de 16 bits, o mesmo acabamento das imagens anexadas do jogo IT Ecos de Derry (Derry, Maine, "
    "1989), terror estilizado, paleta escura e quente. "
)
SEM_TEXTO = (
    " Sem letras, sem números legíveis e sem palavras em lugar nenhum da imagem (as anotações das crianças são rabiscos "
    "ilegíveis): o jogo escreve os nomes por cima. Sem marca d'água e sem moldura de interface."
)

ASSETS = [
    ("P298", "Mapa de Derry desenhado pelos Perdedores", "tela_mapa_derry", "640 × 360 px; ilustração opaca 16:9",
     ["tela_mural_cortica", "cena_menu_inicial", "tela_fundo_mochila"],
     ESTILO + "Uma folha grande de papel velho e amassado, presa com fita adesiva amarelada sobre a madeira escura de uma "
     "mesa do Clube dos Perdedores, vista de cima. Nela, um MAPA DE DERRY desenhado à mão por crianças em 1989, com lápis de "
     "cor, caneta esferográfica azul e giz de cera vermelho: ruas tortas, o rio Kenduskeag atravessando a cidade, o canal, "
     "pontes, quarteirões de casas pequenas e árvores em rabiscos. Oito LUGARES marcados com desenhos pequenos e "
     "reconhecíveis, bem espalhados pela folha, cada um com um círculo de giz vermelho em volta e espaço livre ao lado para "
     "um nome: (1) um bueiro na beira de uma rua, com um barquinho de papel; (2) a boca de uma galeria de esgoto de tijolos; "
     "(3) uma área de mata e brejo na beira do rio (os Barrens); (4) uma casa velha e torta de dois andares, com a varanda "
     "caindo (a casa da Rua Neibolt); (5) uma escada que desce para um porão de pedra; (6) uma fábrica com chaminés "
     "(a Siderúrgica Kitchener); (7) uma caixa d'água alta sobre uma torre (a cisterna); (8) no centro, um buraco escuro "
     "desenhado com força, com riscos de lápis em espiral, que parece afundar no papel (o Covil). Linhas tracejadas em lápis "
     "ligando os lugares na ordem de 1 a 8 como um caminho. Manchas de água, um balão vermelho desenhado num canto, marcas "
     "de dedo de lama. O papel ocupa quase toda a imagem, com uma borda fina da mesa aparecendo. Iluminação de lanterna "
     "quente." + SEM_TEXTO),
    ("P299", "Folha do diário do mapa (rota e planta)", "tela_mapa_papel", "640 × 360 px; ilustração opaca 16:9",
     ["tela_mural_cortica", "tela_fundo_mochila"],
     ESTILO + "Uma folha de caderno quadriculado velho, aberta sobre a mesa de madeira escura do Clube dos Perdedores, vista "
     "de cima, ocupando quase toda a imagem: papel amarelado com manchas de água, quadradinhos azuis bem fracos, a espiral "
     "do caderno à esquerda, uma fita adesiva num canto e um lápis apontado encostado na borda de baixo. A folha está "
     "QUASE VAZIA: o jogo desenha por cima a rota das salas e a planta da sala; deixe o miolo limpo, só com a textura do "
     "papel e o quadriculado. Iluminação de lanterna quente." + SEM_TEXTO),
    ("P300", "Ícones dos tipos de sala no mapa", "ui_mapa_icones", "160 × 64 px; 5 colunas × 2 linhas; frame 32 × 32",
     ["ui_recompensas", "ui_emblemas", "tela_mural_cortica"],
     ESTILO + "Grade de 10 ícones, 5 colunas × 2 linhas, cada célula 32 × 32, todos no mesmo estilo de desenho a lápis de "
     "cor e caneta sobre papel, recortados com contorno escuro, fundo transparente. Linha 1: (1) ENTRADA: uma porta aberta "
     "com uma seta; (2) COMBATE: um taco de beisebol cruzado com uma garra; (3) TESOURO: um baú de madeira; (4) ECO: uma "
     "chama alaranjada pequena num altar de pedra; (5) LOJA: uma moeda de prata com uma etiqueta de preço. Linha 2: (6) "
     "REFÚGIO: uma lanterna acesa; (7) RESGATE: um rosto de criança assustada num círculo; (8) CHEFE: a cara de um palhaço "
     "sinistro com nariz vermelho; (9) CHAVE: uma chave antiga de ferro; (10) DESCONHECIDO: um ponto de interrogação "
     "desenhado a lápis, borrado. Cada ícone centrado na célula, legível pequeno." +
     " Fundo realmente transparente com canal alfa, sem padrão quadriculado, sem fundo sólido, sem moldura."),
    ("P301", "Traços de tinta para a planta da sala", "ui_mapa_tinta", "64 × 32 px; 4 colunas × 2 linhas; frame 16 × 16",
     ["tela_mural_cortica", "ui_mapa_icones"],
     ESTILO + "Grade de 8 peças de 16 × 16, 4 colunas × 2 linhas, desenhadas como se uma criança mapeasse um lugar com "
     "caneta e lápis de cor num papel (traço à mão, um pouco irregular, nunca uma forma geométrica perfeita). Linha 1: (1) "
     "CHÃO visitado: hachura leve a lápis cinza-azulado; (2) PAREDE: um bloco de traços cruzados escuros de caneta; (3) "
     "PORTA: um vão com dois tracinhos e uma seta pequena; (4) ÁGUA: ondinhas azuis a lápis de cor. Linha 2: (5) CHÃO de "
     "lama: hachura marrom; (6) BURACO: um rabisco escuro em espiral; (7) ITEM ou baú visto: um x vermelho pequeno; (8) "
     "variação de PAREDE com tijolos desenhados. IMPORTANTE: só os TRAÇOS de lápis e caneta, SEM nenhum papel, recorte ou "
     "fundo atrás deles (o papel já é a folha do caderno do jogo; a 1ª versão, de 28/11, veio com um pedaço de papel "
     "recortado em cada peça e virava uma colcha de recortes). Os traços vão de borda a borda da célula, para que as peças "
     "repetidas lado a lado formem a planta CONTÍNUA de uma sala." +
     " Fundo realmente transparente com canal alfa em volta dos traços, sem padrão quadriculado, sem fundo sólido."),
    # Parte C (28/11): a Sombra encharcada era o único inimigo comum que anda sem folha em 8 direções (o teste-guarda
    # novo exige todos). A de 4 direções dela estava certa; esta só completa o giro.
    ("P302", "Sombra encharcada: 8 direções", "sombra_8dir", "160 × 160 px; 5 colunas × 5 linhas; frame 32 × 32",
     ["sombra", "boneco_palhaco_8dir"],
     "Pixel art de RPG com estética de 16 bits, vista superior com um pouco da frente dos personagens visível, câmera fixa "
     "e não isométrica, o mesmo acabamento do jogo IT Ecos de Derry. A PRIMEIRA imagem anexada é este personagem; a "
     "última é só um EXEMPLO do formato de 5 direções (não copie o personagem dela). A MESMA Sombra encharcada da folha "
     "anexada (uma silhueta humana escura e molhada, escorrendo água preta, olhos claros), com a mesma silhueta, cores e "
     "TAMANHO. Atlas com 5 colunas e 5 linhas, cada frame 32 × 32, total 160 × 160. Linha 1: virada para BAIXO, de frente. "
     "Linha 2: BAIXO E DIREITA, três quartos de frente. Linha 3: DIREITA, de PERFIL completo. Linha 4: CIMA E DIREITA, três "
     "quartos de costas. Linha 5: CIMA, de COSTAS, sem o rosto. Nas linhas 3, 4 e 5 o rosto NÃO olha para a câmera. "
     "Colunas em todas as linhas: (1) parada; (2) andando, passo A; (3) andando, passo B; (4) preparando o bote, os braços "
     "abertos pingando; (5) o bote com as mãos para a frente, NA DIREÇÃO DA LINHA. Pés na mesma base em todos os frames. "
     "Fundo realmente transparente com canal alfa, sem quadriculado, sem texto, sem moldura."),
]


def main():
    linhas = [
        "# Prompts dos assets v14: o mapa (P298–P301) e a Sombra em 8 direções (P302)", "",
        "Gerado por `tools/prompts_v14_mapa.py` (28/11/2026), a partir da Parte G de `docs/PLANO-proxima-versao.md`. Gerar "
        "com `python tools/codex_sprites.py --md instructions/Prompts-Assets-IT-v14-mapa.md`. Toda imagem nova passa pela "
        "aprovação do Diego antes de entrar no jogo.", "",
        "| ID | Imagem | Arquivo | Dimensões finais |", "| --- | --- | --- | --- |",
    ]
    for p, titulo, arq, dims, _, _ in ASSETS:
        linhas.append(f"| {p} | {titulo} | {arq}.png | {dims} |")
    linhas.append("")
    for p, titulo, arq, dims, refs, texto in ASSETS:
        linhas += [
            f"## {p} {titulo}", "",
            f"**Arquivo:** {arq}.png", "",
            f"**Dimensões finais:** {dims}", "",
            f"**Referências para anexar:** {', '.join(r + '.png' for r in refs)}", "",
            "**Prompt completo para copiar:**", "",
            "```text", f"Entregue uma única imagem PNG. Dimensões finais desejadas: {dims}. " + texto, "```", "",
        ]
    SAIDA.write_text("\n".join(linhas), encoding="utf-8")
    print(f"{SAIDA.relative_to(ROOT)}: {len(ASSETS)} prompts")


if __name__ == "__main__":
    main()
