// Feedback de jogador (28/11/2026): "mesmo estando fora da indicação de dano dos inimigos, você acaba tomando o dano".
// Causa: o dano usava o corpo inteiro do Bill (16 × 30 px, até a cabeça) e o aviso no chão não chegava à borda da
// área. Agora: o golpe anunciado acerta pela pegada (os pés) e as rachaduras cobrem a área até a borda.
#include <cmath>
#include <vector>

#include "combate/area.h"
#include "entidades/inimigos.h"
#include "entidades/jogador.h"
#include "jogo/partida.h"
#include "mundo/sala.h"
#include "teste.h"

namespace {

std::vector<Area> areasDeTeste() {
    return {
        areaCirculo({200, 200}, 24), areaCirculo({200, 200}, 48), areaCirculo({200, 200}, 96),
        areaArco({200, 200}, {1, 0}, 40, 100), areaArco({200, 200}, {0.6f, 0.8f}, 64, 60),
        areaArco({200, 200}, {0, -1}, 90, 180),
        areaLinha({100, 100}, {1, 0}, 128, 24), areaLinha({100, 100}, {0.7071f, 0.7071f}, 200, 48),
        areaLinha({100, 100}, {0, 1}, 64, 8),
        areaAnel({200, 200}, 30, 60), areaAnel({200, 200}, 20, 110),
    };
}

Golpe golpeEm(const Area& a, bool anunciado) {
    Golpe g;
    g.area = a;
    g.anunciado = anunciado;
    return g;
}

}  // namespace

TESTE(aviso_as_rachaduras_ficam_dentro_e_cobrem_a_area_ate_a_borda) {
    for (const Area& a : areasDeTeste()) {
        const std::vector<Vec2> pts = pontosDoAviso(a);
        VERIFICAR(!pts.empty());
        bool todosDentro = true;
        for (const Vec2& p : pts) todosDentro = todosDentro && pontoNaArea(a, p);
        VERIFICAR(todosDentro);
        // Qualquer ponto da área tem uma rachadura a no máximo AVISO_COBERTURA px.
        const Retangulo r = envolvente(a);
        float pior = 0.0f;
        for (float y = r.y; y <= r.y + r.h; y += 2.0f) {
            for (float x = r.x; x <= r.x + r.w; x += 2.0f) {
                if (!pontoNaArea(a, {x, y})) continue;
                float perto = 1e9f;
                for (const Vec2& p : pts) perto = std::min(perto, std::hypot(p.x - x, p.y - y));
                pior = std::max(pior, perto);
            }
        }
        if (pior > AVISO_COBERTURA) std::printf("    forma %d raio %.0f: ponto a %.1f px da rachadura\n", static_cast<int>(a.forma), a.raio, pior);
        VERIFICAR(pior <= AVISO_COBERTURA);
    }
}

TESTE(aviso_golpe_anunciado_acerta_pelos_pes_e_nao_pela_cabeca) {
    Jogador bill;
    const Area circulo = areaCirculo({200, 200}, 40);
    // Os pés 50 px abaixo do centro (10 px fora do círculo): a cabeça (30 px acima dos pés) estaria dentro.
    bill.pes = {200, 250};
    VERIFICAR(areaToca(circulo, hurtboxJogador(bill)));               // o que acontecia antes
    VERIFICAR(!golpeAlcancaJogador(golpeEm(circulo, true), bill));    // agora: fora do aviso, sem dano
    VERIFICAR(golpeAlcancaJogador(golpeEm(circulo, false), bill));    // golpe sem aviso (mordida): continua pelo corpo
    bill.pes = {200, 238};                                             // os pés entrando na borda
    VERIFICAR(golpeAlcancaJogador(golpeEm(circulo, true), bill));
    // Em cima de qualquer rachadura, de qualquer forma de área, o golpe acerta.
    for (const Area& a : areasDeTeste()) {
        bool todas = true;
        for (const Vec2& p : pontosDoAviso(a)) {
            bill.pes = p;
            todas = todas && golpeAlcancaJogador(golpeEm(a, true), bill);
        }
        VERIFICAR(todas);
    }
}

TESTE(aviso_que_vira_golpe_na_partida_julga_o_bill_pelos_pes) {
    for (const float acimaDosPes : {30.0f, 12.0f}) {   // 30: só a cabeça dentro (não acerta); 12: os pés dentro
        Conteudo c;
        SalaModelo m;
        std::string erro;
        VERIFICAR(lerSala("id=s\nbioma=1\ntipo=combate\nondas=0\nmapa:\n##########\n#........#\n#........#\n#........#\n##########\n", m, erro));
        c.salas.push_back(m);
        EstadoPartida p;
        iniciarPartida(p, c, 1, 0);
        posicionarJogador(p.bill, centroCelula({2, 3}));
        p.inimigos.push_back(criarInimigo(TipoInimigo::Sombra, 99, centroCelula({8, 1})));
        p.inimigos.back().atordoado = 5.0f;   // parado: só o aviso conta
        Aviso a;
        a.tempoTotal = 0.6f;
        a.tempoRestante = DT / 2.0f;
        a.golpe.origem = 99;
        a.golpe.dano = 5;
        a.golpe.rolaAcerto = false;
        a.golpe.area = areaCirculo({p.bill.pes.x, p.bill.pes.y - acimaDosPes}, 20.0f);
        p.avisos.push_back(a);
        const int hpAntes = p.bill.hp;
        for (int k = 0; k < 3; ++k) atualizarPartida(p, c, EstadoEntrada{}, DT);
        if (acimaDosPes > 20.0f) VERIFICAR(p.bill.hp == hpAntes);
        else VERIFICAR(p.bill.hp < hpAntes);
    }
}
