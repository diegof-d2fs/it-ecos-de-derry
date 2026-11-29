// Etapa 9b — personagens vivos (pedido do Diego, 17/11/2026): todo personagem que ANDA tem folha de
// andar em 4 direções × 4 quadros, como o Bill. Antes, os amigos tinham só 2 quadros de frente e
// "deslizavam" olhando para a câmera. Este teste barra personagem novo que nasça só com o _idle.
#define STB_IMAGE_IMPLEMENTATION
#define STBI_ONLY_PNG
#include "stb_image.h"

#include <cmath>
#include <cstdio>
#include <filesystem>
#include <string>
#include <vector>

#include "core/arquivo.h"
#include "core/manifesto.h"
#include "entidades/inimigos.h"
#include "jogo/companheiro.h"
#include "teste.h"

namespace {
// Lê a folha HD (assets/jogo_hd) com o stb_image (header-only; os testes não usam a camada de render).
struct FolhaRgba {
    bool ok = false;
    int w = 0, h = 0;
    std::vector<unsigned char> px;
};
FolhaRgba lerFolha(const std::string& nome) {
    FolhaRgba f;
    const std::string caminho = (std::filesystem::path(ECOS_PASTA_DADOS) / "assets/jogo_hd" / (nome + ".png")).string();
    int canais = 0;
    unsigned char* d = stbi_load(caminho.c_str(), &f.w, &f.h, &canais, 4);
    if (!d) return f;
    f.px.assign(d, d + static_cast<std::size_t>(f.w) * static_cast<std::size_t>(f.h) * 4);
    stbi_image_free(d);
    f.ok = true;
    return f;
}
// Diferença média entre duas linhas da folha 5 × 5, quadro a quadro (cor pré-multiplicada + alfa, só onde há figura).
float diferencaEntreLinhas(const FolhaRgba& f, int linhaA, int linhaB) {
    const int cw = f.w / 5, ch = f.h / 5;
    float soma = 0.0f;
    for (int c = 0; c < 5; ++c) {
        double total = 0.0;
        long n = 0;
        for (int y = 0; y < ch; ++y) {
            for (int x = 0; x < cw; ++x) {
                const unsigned char* a = &f.px[(static_cast<std::size_t>((linhaA * ch + y) * f.w + c * cw + x)) * 4];
                const unsigned char* b = &f.px[(static_cast<std::size_t>((linhaB * ch + y) * f.w + c * cw + x)) * 4];
                const float aa = a[3] / 255.0f, ab = b[3] / 255.0f;
                if (aa <= 0.1f && ab <= 0.1f) continue;
                float dc = 0.0f;
                for (int k = 0; k < 3; ++k) dc += std::fabs(a[k] / 255.0f * aa - b[k] / 255.0f * ab);
                total += dc / 3.0f + std::fabs(aa - ab);
                ++n;
            }
        }
        soma += n ? static_cast<float>(total / static_cast<double>(n)) : 0.0f;
    }
    return soma / 5.0f;
}

std::vector<EntradaManifesto> manifestoDoJogo() {
    std::string texto, erro;
    std::vector<EntradaManifesto> m;
    lerArquivoTexto(std::filesystem::path(ECOS_PASTA_DADOS) / "assets/jogo_hd/manifesto.txt", texto);
    lerManifesto(texto, m, erro);
    return m;
}

bool folhaDe4Direcoes(const std::vector<EntradaManifesto>& m, const std::string& nome) {
    const EntradaManifesto* e = buscarManifesto(m, nome);
    return e && e->colunas == 4 && e->linhas == 4 && e->pivo == "pes";
}
}  // namespace

TESTE(animacao_todo_personagem_que_anda_tem_folha_de_4_direcoes) {
    const std::vector<EntradaManifesto> m = manifestoDoJogo();
    VERIFICAR(!m.empty());
    VERIFICAR(folhaDe4Direcoes(m, "bill_walk"));
    // Os amigos que acompanham Bill (companheiro) e os NPCs que andam.
    for (int a = 0; a < static_cast<int>(Amigo::Total); ++a) {
        const std::string nome = std::string(codigoAmigo(static_cast<Amigo>(a))) + "_walk";
        VERIFICAR(folhaDe4Direcoes(m, nome));
    }
    for (const char* npc : {"elias_walk", "georgie_walk"}) VERIFICAR(folhaDe4Direcoes(m, npc));
    // Os chefes que andam: o medo (fase 1) e o Pennywise do estágio (fase 2). O Ralo é fixo.
    for (int t = 0; t < TOTAL_TIPOS_INIMIGO; ++t) {
        const ParametrosInimigo& p = parametrosDe(static_cast<TipoInimigo>(t));
        if (!p.chefe || static_cast<TipoInimigo>(t) == TipoInimigo::RaloSangue) continue;
        if (static_cast<TipoInimigo>(t) == TipoInimigo::PennywiseIV) {   // o palhaço-aranha GIRA em 360° (24/11)
            const EntradaManifesto* e = buscarManifesto(m, "pennywise_4_aranha");
            VERIFICAR(e && e->colunas == 4 && e->linhas == 2);
            continue;
        }
        VERIFICAR(folhaDe4Direcoes(m, std::string(p.atlas) + "_walk"));
    }
    for (const char* pw : {"pennywise_1_walk", "pennywise_2_walk", "pennywise_3_walk"})
        VERIFICAR(folhaDe4Direcoes(m, pw));
    // Inimigos comuns: a própria folha já é por direção (linhas = baixo, esquerda, direita, cima).
    for (int t = 0; t < TOTAL_TIPOS_INIMIGO; ++t) {
        const ParametrosInimigo& p = parametrosDe(static_cast<TipoInimigo>(t));
        if (p.chefe || p.velocidade <= 0.0f) continue;   // o Cabelo do ralo é fixo
        const EntradaManifesto* e = buscarManifesto(m, p.atlas);
        VERIFICAR(e && e->linhas == 4);
    }
}

// Parte C do plano (28/11): o boneco palhaço andava de lado OLHANDO PARA A TELA (as linhas de lado eram iguais à de
// frente) e o teste acima, que só confere o tamanho da folha, deixou passar. Agora todo inimigo comum que anda tem a folha
// em 8 direções (5 × 5: baixo, baixo-direita, direita, cima-direita, cima) e o CONTEÚDO é conferido: o perfil (linha 3)
// e as costas (linha 5) têm de ser diferentes da frente (linha 1). Mesma medida do tools/conferir_8dir.py.
TESTE(animacao_inimigo_comum_que_anda_vira_de_verdade_em_8_direcoes) {
    const std::vector<EntradaManifesto> m = manifestoDoJogo();
    for (int t = 0; t < TOTAL_TIPOS_INIMIGO; ++t) {
        const ParametrosInimigo& p = parametrosDe(static_cast<TipoInimigo>(t));
        if (p.chefe || p.velocidade <= 0.0f || static_cast<TipoInimigo>(t) == TipoInimigo::Balao) continue;   // balão não tem lado
        const std::string nome = std::string(p.atlas) + "_8dir";
        const EntradaManifesto* e = buscarManifesto(m, nome);
        VERIFICAR(e && e->colunas == 5 && e->linhas == 5);
        const FolhaRgba f = lerFolha(nome);
        VERIFICAR(f.ok);
        if (!f.ok) continue;
        const float perfil = diferencaEntreLinhas(f, 2, 0), costas = diferencaEntreLinhas(f, 4, 0);
        if (perfil < 0.15f || costas < 0.15f) std::printf("    %s: perfil %.3f, costas %.3f (olha para a tela?)%c", nome.c_str(), perfil, costas, 10);
        VERIFICAR(perfil >= 0.15f && costas >= 0.15f);
    }
}

TESTE(animacao_todas_as_formas_do_rato_tem_perfil_e_costas) {
    const std::vector<EntradaManifesto> m = manifestoDoJogo();
    for (int forma = 1; forma <= 6; ++forma) {
        const std::string nome = atlasFormaRato(forma);
        const EntradaManifesto* e = buscarManifesto(m, nome);
        VERIFICAR(e && e->colunas == 5 && e->linhas == 5 && e->pivo == "pes");
        const FolhaRgba f = lerFolha(nome);
        VERIFICAR(f.ok);
        if (f.ok) VERIFICAR(diferencaEntreLinhas(f, 2, 0) >= 0.15f && diferencaEntreLinhas(f, 4, 0) >= 0.15f);
    }
    const std::string filhote = atlasFormaRato(3, true);
    const EntradaManifesto* e = buscarManifesto(m, filhote);
    VERIFICAR(e && e->colunas == 5 && e->linhas == 5 && e->pivo == "pes");
    const FolhaRgba f = lerFolha(filhote);
    VERIFICAR(f.ok);
    if (f.ok) VERIFICAR(diferencaEntreLinhas(f, 2, 0) >= 0.15f && diferencaEntreLinhas(f, 4, 0) >= 0.15f);
}
