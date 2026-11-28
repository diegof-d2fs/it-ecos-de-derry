#include "core/toque.h"

#include <algorithm>
#include <cmath>

namespace {

bool dentro(const Retangulo& r, Vec2 p) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }

float distancia(const Retangulo& r, Vec2 p) {
    const float dx = std::max({r.x - p.x, 0.0f, p.x - (r.x + r.w)});
    const float dy = std::max({r.y - p.y, 0.0f, p.y - (r.y + r.h)});
    return std::sqrt(dx * dx + dy * dy);
}

}  // namespace

int zonaEm(const std::vector<ZonaToque>& zonas, Vec2 p, int dono) {
    int melhor = -1;
    float menor = TOQUE_ALCANCE_EXTRA;
    // As registradas depois ficam por cima (uma janela Sim/Não sobre a grade): a última que contém o ponto vence.
    for (int i = static_cast<int>(zonas.size()) - 1; i >= 0; --i) {
        const ZonaToque& z = zonas[static_cast<std::size_t>(i)];
        if (z.dono != dono) continue;
        if (dentro(z.area, p)) return z.id;
        const float d = distancia(z.area, p);
        if (d <= menor) {
            menor = d;
            melhor = z.id;
        }
    }
    return melhor;
}

int toqueEscolheu(const ToqueTela& t, const std::vector<ZonaToque>& zonas, int dono) {
    if (!t.soltou) return -1;
    const int a = zonaEm(zonas, t.inicio, dono), b = zonaEm(zonas, t.pos, dono);
    return a == b ? a : -1;
}

int toqueSobre(const ToqueTela& t, const std::vector<ZonaToque>& zonas, int dono) {
    return t.segurando ? zonaEm(zonas, t.pos, dono) : -1;
}

int toqueDeslizou(const ToqueTela& t) {
    if (!t.soltou) return 0;
    const float dx = t.pos.x - t.inicio.x, dy = t.pos.y - t.inicio.y;
    if (std::fabs(dx) < TOQUE_DESLIZE_MINIMO || std::fabs(dx) < 2.0f * std::fabs(dy)) return 0;
    return dx > 0.0f ? 1 : -1;
}

std::vector<Retangulo> gradeDeBotoes(int n, int colunas, Retangulo area, float vao) {
    std::vector<Retangulo> r;
    if (n <= 0 || colunas <= 0) return r;
    const int linhas = (n + colunas - 1) / colunas;
    const float w = (area.w - vao * static_cast<float>(colunas - 1)) / static_cast<float>(colunas);
    const float h = (area.h - vao * static_cast<float>(linhas - 1)) / static_cast<float>(linhas);
    for (int i = 0; i < n; ++i) {
        const int c = i % colunas, l = i / colunas;
        r.push_back({area.x + static_cast<float>(c) * (w + vao), area.y + static_cast<float>(l) * (h + vao), w, h});
    }
    return r;
}
