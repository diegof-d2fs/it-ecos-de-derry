"""Confere folhas _8dir (5 × 5: linhas baixo, baixo-direita, direita, cima-direita, cima) antes de mostrar ao Diego.

Mede, por quadro, a diferença entre linhas (0 = iguais): uma linha de PERFIL ou de COSTAS quase igual à de FRENTE é
o defeito do boneco palhaço antigo (andava de lado olhando para a câmera). Também confere transparência e se cada
célula tem figura. Gera uma prancha ampliada com rótulos, com a folha antiga de 4 direções ao lado quando existir.

Uso: python tools/conferir_8dir.py <pasta de saída> nome_8dir [nome_8dir ...]   (lê os masters em assets/)
"""
import re
import sys
sys.stdout.reconfigure(encoding="utf-8")
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
LINHAS = ["baixo", "baixo-dir", "direita", "cima-dir", "cima"]
COLUNAS = ["parado", "passo A", "passo B", "preparo", "ataque"]
LIMITE = 0.15   # abaixo disso, a linha é "quase igual" à de frente (o boneco antigo media 0,115)


def celulas(im, cols, rows):
    a = np.asarray(im.convert("RGBA")).astype(float) / 255
    h, w = a.shape[0] // rows, a.shape[1] // cols
    return [[a[r * h:(r + 1) * h, c * w:(c + 1) * w] for c in range(cols)] for r in range(rows)]


def diferenca(a, b):
    m = np.maximum(a[..., 3], b[..., 3]) > 0.1
    if not m.any():
        return 0.0
    ca, cb = a[..., :3] * a[..., 3:], b[..., :3] * b[..., 3:]
    return float((np.abs(ca - cb).sum(-1) / 3 + np.abs(a[..., 3] - b[..., 3]))[m].mean())


def medir(nome):
    im = Image.open(ROOT / "assets" / f"{nome}.png")
    f = celulas(im, 5, 5)
    problemas = []
    if im.mode != "RGBA" or im.getextrema()[3][0] > 0:
        problemas.append("sem transparência")
    vazias = [(r, c) for r in range(5) for c in range(5) if (f[r][c][..., 3] > 0.1).mean() < 0.01]
    if vazias:
        problemas.append(f"células vazias: {vazias}")
    perfil = np.mean([diferenca(f[2][c], f[0][c]) for c in range(5)])
    costas = np.mean([diferenca(f[4][c], f[0][c]) for c in range(5)])
    if perfil < LIMITE:
        problemas.append(f"perfil quase igual à frente ({perfil:.3f})")
    if costas < LIMITE:
        problemas.append(f"costas quase iguais à frente ({costas:.3f})")
    return im.size, perfil, costas, problemas


def prancha(nome, saida):
    im = Image.open(ROOT / "assets" / f"{nome}.png").convert("RGBA").resize((640, 640), Image.NEAREST)
    fundo = Image.new("RGBA", im.size, (90, 90, 100, 255))
    fundo.alpha_composite(im)
    d = ImageDraw.Draw(fundo)
    for r, t in enumerate(LINHAS):
        d.text((3, r * 128 + 2), t, fill=(255, 255, 0, 255))
    for c, t in enumerate(COLUNAS):
        d.text((c * 128 + 60, 628), t, fill=(200, 255, 200, 255))
    antigo = ROOT / "assets" / f"{nome.removesuffix('_8dir')}.png"
    largura = 640 + (530 if antigo.exists() else 0)
    out = Image.new("RGBA", (largura, 660), (20, 20, 24, 255))
    out.paste(fundo, (0, 20))
    ImageDraw.Draw(out).text((4, 4), f"{nome} (NOVA, 5 direcoes; a esquerda e o espelho)", fill=(255, 255, 255, 255))
    if antigo.exists():
        a = Image.open(antigo).convert("RGBA").resize((512, 512), Image.NEAREST)
        fa = Image.new("RGBA", a.size, (90, 90, 100, 255))
        fa.alpha_composite(a)
        da = ImageDraw.Draw(fa)
        for r, t in enumerate(["baixo", "esq", "dir", "cima"]):
            da.text((3, r * 128 + 2), t, fill=(255, 255, 0, 255))
        out.paste(fa, (658, 20))
        ImageDraw.Draw(out).text((662, 4), "ANTIGA (4 direcoes)", fill=(255, 255, 255, 255))
    caminho = Path(saida) / f"conferir_{nome}.png"
    out.save(caminho)
    return caminho


def grade_do_pacote(nome):
    """(colunas, linhas) da GERAÇÃO: a tabela do pacote v13, ou o master 4×2 / 3×2 das folhas de uma linha longa."""
    mestre = {"fx_evolucao": (4, 2), "fx_estouro_brasa": (3, 2)}
    if nome in mestre:
        return mestre[nome]
    pacote = "Prompts-Assets-IT-v14-mapa.md" if nome.startswith(("ui_mapa", "tela_mapa")) else "Prompts-Assets-IT-v13-ratos.md"
    texto = (ROOT / "instructions" / pacote).read_text(encoding="utf-8")
    m = re.search(rf"\| {re.escape(nome)}\.png \| .*?(\d+) colunas? × (\d+) linhas?", texto)
    return (int(m[1]), int(m[2])) if m else (1, 1)


def conferir_efeito(nome, saida):
    """Efeitos e folhas que não são de 8 direções: transparência, células vazias e a prancha com a grade."""
    im = Image.open(ROOT / "assets" / f"{nome}.png").convert("RGBA")
    cols, rows = grade_do_pacote(nome)
    f = celulas(im, cols, rows)
    problemas = []
    if Image.open(ROOT / "assets" / f"{nome}.png").getextrema()[3][0] > 0:
        problemas.append("sem transparência")
    vazias = [(r, c) for r in range(rows) for c in range(cols) if (f[r][c][..., 3] > 0.1).mean() < 0.005]
    if vazias:
        problemas.append(f"células vazias: {vazias}")
    largura = 1100   # ampliada (ou reduzida) para a largura da prancha, sem suavizar
    grande = im.resize((largura, max(1, round(im.height * largura / im.width))), Image.NEAREST)
    fundo = Image.new("RGBA", grande.size, (90, 90, 100, 255))
    fundo.alpha_composite(grande)
    d = ImageDraw.Draw(fundo)
    for c in range(1, cols):
        d.line([(c * grande.width // cols, 0), (c * grande.width // cols, grande.height)], fill=(255, 255, 0, 90))
    for r in range(1, rows):
        d.line([(0, r * grande.height // rows), (grande.width, r * grande.height // rows)], fill=(255, 255, 0, 90))
    d.text((4, 4), f"{nome} ({cols} x {rows})", fill=(255, 255, 255, 255))
    caminho = Path(saida) / f"conferir_{nome}.png"
    fundo.save(caminho)
    return im.size, problemas, caminho


def main():
    saida, nomes = sys.argv[1], sys.argv[2:]
    Path(saida).mkdir(parents=True, exist_ok=True)
    falhou = False
    for n in nomes:
        if not (ROOT / "assets" / f"{n}.png").exists():
            print(f"{n}: não gerada")
            falhou = True
            continue
        if not n.endswith("_8dir"):
            tam, problemas, caminho = conferir_efeito(n, saida)
            falhou |= bool(problemas)
            print(f"{n}: {tam[0]}x{tam[1]}  {'OK' if not problemas else 'PROBLEMA: ' + '; '.join(problemas)}  prancha: {caminho}")
            continue
        tam, perfil, costas, problemas = medir(n)
        falhou |= bool(problemas)
        print(f"{n}: {tam[0]}x{tam[1]}  perfil x frente {perfil:.3f}  costas x frente {costas:.3f}  "
              f"{'OK' if not problemas else 'PROBLEMA: ' + '; '.join(problemas)}  prancha: {prancha(n, saida)}")
    sys.exit(1 if falhou else 0)


if __name__ == "__main__":
    main()
