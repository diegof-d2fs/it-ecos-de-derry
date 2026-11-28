// O mapa (Parte G do plano, aprovada pelo Diego em 28/11/2026): três abas sobre a arte aprovada (pacote v14).
//   Derry: o mapa desenhado pelos Perdedores, com as etiquetas na fonte do jogo (o Diego: "falta etiquetas dizendo o
//          que é cada lugar, pontes, túneis, biomas"); vencidos riscados, o atual com o Bill, os próximos apagados.
//   Bioma: a rota real da tentativa (jogo/mapa: só até onde as portas mostram), com os ícones dos tipos de sala.
//   Sala:  a planta só com as células já vistas, nos traços de tinta, e o Bill na posição exata.
// Tudo em sprites e texto (nada de formas geométricas de aviso). O toque troca de aba e volta (Parte A 1b).
#include "cenas/tela_mapa.h"

#include <algorithm>
#include <cmath>
#include <string>

#include "cenas/jogo.h"
#include "cenas/ui.h"
#include "cenas/ui_menus.h"
#include "core/toque.h"
#include "jogo/mapa.h"
#include "jogo/tentativa.h"
#include "render/sprite.h"
#include "render/texto.h"

namespace {

constexpr int ID_ABA_MAPA = 300;   // 300, 301, 302: as abas (cenas/cena_sala traduz)

// Onde fica o nome de cada lugar na arte (coordenadas lógicas 640 × 360), conferido por cima da imagem em 28/11.
struct Lugar {
    float x, y;            // centro do nome
    float cx, cy;          // centro do desenho (o círculo vermelho): onde o Bill aparece no bioma atual
};
const Lugar LUGARES[8] = {
    {66, 120, 66, 74},   {255, 108, 255, 66},  {445, 104, 445, 62},  {494, 208, 494, 160},
    {428, 322, 507, 280}, {214, 324, 305, 286}, {109, 320, 109, 268}, {206, 196, 297, 175},   // longe do rodapé e do vizinho
};
struct Marco {
    float x, y;
    const wchar_t* nome;
};
const Marco MARCOS[] = {{150, 172, L"Rio Kenduskeag"}, {392, 214, L"O Canal"}, {84, 148, L"Ponte"}, {146, 200, L"Igreja"}};

// Texto com contorno escuro (legível em cima do papel claro e das manchas).
void textoContornado(Canvas& canvas, const Fonte& f, float x, float y, const std::wstring& t, std::uint32_t cor,
                     std::uint32_t contorno = rgb(28, 18, 12)) {
    static const float DESLOCA[4][2] = {{-1.0f, 0.0f}, {1.0f, 0.0f}, {0.0f, -1.0f}, {0.0f, 1.0f}};
    for (const auto& d : DESLOCA) desenharTextoCentralizado(canvas, f, x + d[0], y + d[1], t, contorno);
    desenharTextoCentralizado(canvas, f, x, y, t, cor);
}

void cabecaDoBill(Canvas& canvas, const Recursos& r, float cx, float cy, float lado, float tempo) {
    const Sprite s = spriteDe(r, "retrato_bill");
    if (!spriteValido(s)) return;
    const float bob = 1.5f * std::sin(tempo * 3.0f);
    desenharFrameEm(canvas, s, 0, 0, cx - lado / 2.0f, cy - lado / 2.0f + bob, lado, lado);
}

void abaDerry(Canvas& canvas, const Recursos& r, const MapaTentativa& m, float tempo) {
    const Sprite arte = spriteDe(r, "tela_mapa_derry");
    if (spriteValido(arte)) desenharFrame(canvas, arte, 0, 0, 0, 0);
    else limpar(canvas, rgb(60, 48, 34));
    for (const Marco& k : MARCOS) textoContornado(canvas, r.fontePequena, k.x, k.y, k.nome, rgb(140, 190, 240), rgb(20, 30, 60));
    for (int b = 0; b < 8; ++b) {
        const Lugar& l = LUGARES[b];
        const std::wstring nome = paraWide(nomeBioma(b));
        const bool vencido = b < m.biomaAtual, atual = b == m.biomaAtual;
        const std::uint32_t cor = atual ? COR_UI_DESTAQUE : vencido ? rgb(190, 180, 160) : rgb(246, 238, 220);
        textoContornado(canvas, r.fonteMedia, l.x, l.y, nome, cor);
        if (vencido) {   // riscado, como a criança risca o lugar já enfrentado
            const float w = larguraTexto(canvas, r.fonteMedia, nome);
            retanguloAlpha(canvas, l.x - w / 2.0f - 2.0f, l.y + 8.0f, w + 4.0f, 2.0f, rgb(170, 30, 30), 230);
        }
        if (atual) cabecaDoBill(canvas, r, l.cx, l.cy, 34.0f, tempo);
    }
}

void abaBioma(Canvas& canvas, const Recursos& r, const EstadoPartida& p, const MapaTentativa& m, float tempo) {
    wchar_t t[120];
    std::swprintf(t, 120, L"%ls · sala %d de %d", paraWide(nomeBioma(m.biomaAtual)).c_str(), p.etapa + 1,
                  static_cast<int>(m.rota.size()));
    textoContornado(canvas, r.fonteMedia, LARGURA_LOGICA / 2.0f, 62, t, rgb(90, 50, 24), rgb(250, 236, 205));
    const Sprite icones = spriteDe(r, "ui_mapa_icones");
    const int n = static_cast<int>(m.rota.size());
    if (n == 0 || !spriteValido(icones)) return;
    const float x0 = 78.0f, x1 = LARGURA_LOGICA - 78.0f, lado = 36.0f;
    const float passo = n > 1 ? (x1 - x0) / static_cast<float>(n - 1) : 0.0f;
    for (int e = 0; e < n; ++e) {
        const EtapaNoMapa& et = m.rota[static_cast<std::size_t>(e)];
        const float cx = x0 + passo * static_cast<float>(e);
        if (e > 0) textoContornado(canvas, r.fonteMedia, cx - passo / 2.0f, 172, L"→", rgb(70, 60, 90), rgb(250, 236, 205));
        const int k = static_cast<int>(et.opcoes.size());
        for (int o = 0; o < k; ++o) {
            const OpcaoNoMapa& op = et.opcoes[static_cast<std::size_t>(o)];
            const float cy = 180.0f + (static_cast<float>(o) - static_cast<float>(k - 1) / 2.0f) * 50.0f;
            const int i = static_cast<int>(op.icone);
            const std::uint8_t alfa = op.apagada ? 80 : (op.icone == IconeMapa::Desconhecido ? 150 : 255);
            if (et.atual && op.escolhida) brilhoDeSelecao(canvas, cx, cy, 24.0f, 24.0f, tempo);
            desenharFrameEm(canvas, icones, i % 5, i / 5, cx - lado / 2.0f, cy - lado / 2.0f, lado, lado, alfa);
            if (et.atual && op.escolhida) cabecaDoBill(canvas, r, cx, cy - 34.0f, 26.0f, tempo);
        }
    }
    textoContornado(canvas, r.fontePequena, LARGURA_LOGICA / 2.0f, 286,
                    L"A porta que você escolheu fica marcada; a que ficou para trás, apagada. O resto, ninguém sabe ainda.",
                    rgb(90, 70, 50), rgb(250, 236, 205));
}

void abaSala(Canvas& canvas, const Recursos& r, const EstadoPartida& p, const MapaTentativa& m, float tempo) {
    const std::wstring nome = p.sala.modelo ? paraWide(p.sala.modelo->nome) : L"";
    textoContornado(canvas, r.fonteMedia, LARGURA_LOGICA / 2.0f, 62, nome, rgb(90, 50, 24), rgb(250, 236, 205));
    const Sprite tinta = spriteDe(r, "ui_mapa_tinta");
    if (m.cols <= 0 || m.lins <= 0 || !spriteValido(tinta)) return;
    const float areaW = 500.0f, areaH = 236.0f;
    const float lado = std::min(areaW / static_cast<float>(m.cols), areaH / static_cast<float>(m.lins));
    const float x0 = (LARGURA_LOGICA - lado * static_cast<float>(m.cols)) / 2.0f, y0 = 84.0f + (areaH - lado * static_cast<float>(m.lins)) / 2.0f;
    for (int l = 0; l < m.lins; ++l) {
        for (int c = 0; c < m.cols; ++c) {
            const PecaMapa peca = m.planta[static_cast<std::size_t>(l * m.cols + c)];
            if (peca == PecaMapa::Desconhecida) continue;
            const int i = static_cast<int>(peca);
            // 80% maior que a célula, centrado: os traços se emendam e formam a planta contínua (sem "carimbos").
            const float grande = lado * 1.8f, sobra = (grande - lado) / 2.0f;   // a peça exportada tem margem no quadro
            desenharFrameEm(canvas, tinta, i % 4, i / 4, x0 + lado * static_cast<float>(c) - sobra, y0 + lado * static_cast<float>(l) - sobra,
                            grande, grande);
        }
    }
    cabecaDoBill(canvas, r, x0 + lado * m.bill.x, y0 + lado * m.bill.y - lado * 0.4f, std::max(14.0f, lado * 1.6f), tempo);
}

}  // namespace

void desenharTelaMapa(const Jogo& jogo, Canvas& canvas, const Recursos& r, const EstadoPartida& p) {
    const MapaTentativa m = montarMapa(p);
    const bool toque = mostrarToque(jogo);
    const int aba = p.emTentativa ? std::clamp(p.abaMapa, 0, TOTAL_ABAS_MAPA - 1) : 0;
    if (aba == 0) {
        abaDerry(canvas, r, m, jogo.tempoTotal);
    } else {
        const Sprite papel = spriteDe(r, "tela_mapa_papel");
        if (spriteValido(papel)) desenharFrame(canvas, papel, 0, 0, 0, 0);
        else limpar(canvas, rgb(220, 200, 160));
        if (aba == 1) abaBioma(canvas, r, p, m, jogo.tempoTotal);
        else abaSala(canvas, r, p, m, jogo.tempoTotal);
    }
    // Abas no alto (só na tentativa: no Clube e no prólogo há só Derry).
    if (p.emTentativa) {
        const wchar_t* nomes[TOTAL_ABAS_MAPA] = {L"Derry", L"Este lugar", L"Esta sala"};
        for (int a = 0; a < TOTAL_ABAS_MAPA; ++a) {
            const float x = LARGURA_LOGICA / 2.0f - 186.0f + 124.0f * static_cast<float>(a), y = 6.0f;
            painel(canvas, x, y, 120, 28);
            if (a == aba) retanguloAlpha(canvas, x + 2, y + 2, 116, 24, rgb(214, 172, 92), 90);
            desenharTextoCentralizado(canvas, r.fonteMedia, x + 60.0f, y + 6.0f, nomes[a], a == aba ? COR_UI_DESTAQUE : rgb(230, 222, 206));
            registrarZona(jogo, {x, 0, 120, TOQUE_ALTURA_MINIMA}, ID_ABA_MAPA + a);
        }
    }
    if (toque) botaoVoltarDeToque(jogo, canvas);
    retanguloAlpha(canvas, 0, ALTURA_LOGICA - 22.0f, LARGURA_LOGICA, 22.0f, rgb(4, 5, 10), 190);
    desenharTextoCentralizado(canvas, r.fontePequena, LARGURA_LOGICA / 2.0f, ALTURA_LOGICA - 18.0f,
                              ajudaOuToque(jogo, p.emTentativa ? "← → trocar de mapa · {MAPA} ou {VOLTAR} fechar" : "{MAPA} ou {VOLTAR} fechar",
                                           p.emTentativa ? L"Toque numa aba ou deslize para trocar de mapa" : L"Toque em ‹ Voltar para fechar"),
                              rgb(200, 192, 176));
}
