// Menus por toque (Parte A 1b do plano, 28/11/2026): a parte pura das zonas de toque.
#include <vector>

#include "core/entrada.h"
#include "core/toque.h"
#include "teste.h"

namespace {

std::vector<ZonaToque> duasLinhas() {   // dois itens de menu, um embaixo do outro, com 10 px de vão
    return {{{100, 100, 200, 44}, 0, 1}, {{100, 154, 200, 44}, 1, 1}};
}

ToqueTela toque(Vec2 inicio, Vec2 fim) {
    ToqueTela t;
    t.soltou = true;
    t.inicio = inicio;
    t.pos = fim;
    return t;
}

}  // namespace

TESTE(toque_acerta_o_item_e_entre_dois_vale_o_mais_proximo) {
    const auto z = duasLinhas();
    VERIFICAR(zonaEm(z, {150, 120}, 1) == 0);
    VERIFICAR(zonaEm(z, {150, 170}, 1) == 1);
    VERIFICAR(zonaEm(z, {150, 146}, 1) == 0);    // no vão, mais perto do de cima
    VERIFICAR(zonaEm(z, {150, 152}, 1) == 1);    // no vão, mais perto do de baixo
    VERIFICAR(zonaEm(z, {150, 30}, 1) == -1);    // longe de tudo: nada
    VERIFICAR(zonaEm(z, {150, 120}, 2) == -1);   // zonas de outra tela não contam
}

TESTE(toque_escolhe_ao_soltar_no_mesmo_item_e_cancela_se_o_dedo_escorrega) {
    const auto z = duasLinhas();
    VERIFICAR(toqueEscolheu(toque({150, 120}, {160, 125}), z, 1) == 0);
    VERIFICAR(toqueEscolheu(toque({150, 120}, {150, 175}), z, 1) == -1);   // encostou num, soltou no outro
    VERIFICAR(toqueEscolheu(toque({150, 120}, {150, 20}), z, 1) == -1);    // soltou fora
    ToqueTela segurando = toque({150, 120}, {150, 120});
    segurando.soltou = false;
    segurando.segurando = true;
    VERIFICAR(toqueEscolheu(segurando, z, 1) == -1);   // ainda com o dedo na tela: só acende
    VERIFICAR(toqueSobre(segurando, z, 1) == 0);
}

TESTE(toque_a_janela_de_cima_vence_a_de_baixo) {
    std::vector<ZonaToque> z = {{{0, 0, 640, 360}, 7, 1}, {{200, 150, 100, 44}, 9, 1}};   // a grade e o Sim por cima
    VERIFICAR(zonaEm(z, {250, 170}, 1) == 9);
    VERIFICAR(zonaEm(z, {50, 50}, 1) == 7);
}

TESTE(toque_deslizar_para_o_lado_troca_de_pagina) {
    VERIFICAR(toqueDeslizou(toque({400, 200}, {250, 210})) == -1);
    VERIFICAR(toqueDeslizou(toque({250, 200}, {400, 190})) == 1);
    VERIFICAR(toqueDeslizou(toque({250, 200}, {290, 200})) == 0);   // curto demais
    VERIFICAR(toqueDeslizou(toque({250, 100}, {330, 300})) == 0);   // mais vertical que horizontal
}

TESTE(toque_a_grade_do_menu_principal_tem_botoes_do_tamanho_do_dedo) {
    // O menu web tem 12 itens: 3 colunas × 4 linhas na área do menu.
    const std::vector<Retangulo> g = gradeDeBotoes(12, 3, {24, 96, 592, 236}, 8);
    VERIFICAR(g.size() == 12);
    bool grandes = true, dentroDaTela = true;
    for (const Retangulo& r : g) {
        grandes = grandes && r.h >= TOQUE_ALTURA_MINIMA && r.w >= 3 * TOQUE_ALTURA_MINIMA;
        dentroDaTela = dentroDaTela && r.x >= 0 && r.y >= 0 && r.x + r.w <= 640.5f && r.y + r.h <= 360.5f;
    }
    VERIFICAR(grandes);
    VERIFICAR(dentroDaTela);
    VERIFICAR(g[1].x > g[0].x && g[3].y > g[0].y);   // linha por linha
}

TESTE(toque_solta_ao_limpar_a_entrada) {
    EstadoEntrada e;
    e.toque.segurando = e.toque.comecou = e.toque.soltou = true;
    limparBordas(e);
    VERIFICAR(e.toque.segurando && !e.toque.comecou && !e.toque.soltou);
    limparEntrada(e);
    VERIFICAR(!e.toque.segurando);
}
