// v1.1.1 (pedido do Diego, 28/11): a banca do Elias na antecâmara do Covil, para comprar antes do Pennywise IV.
#include <filesystem>

#include "jogo/partida.h"
#include "teste.h"

namespace {
Conteudo conteudoReal() {
    Conteudo c;
    std::string erro;
    carregarSalas(std::filesystem::path(ECOS_PASTA_DADOS) / "data/salas", c.salas, erro);
    return c;
}
int sala(const Conteudo& c, const char* id) {
    for (int i = 0; i < static_cast<int>(c.salas.size()); ++i)
        if (c.salas[static_cast<std::size_t>(i)].id == id) return i;
    return -1;
}
void falarComElias(EstadoPartida& p, const Conteudo& c) {
    for (const ObjetoSala& o : p.sala.objetos)
        if (nomeDoNpc(p, o) == "elias") p.bill.pes = {centroCelula(o.celula).x, centroCelula(o.celula).y + 30.0f};
    EstadoEntrada e;
    e.pressionou[static_cast<int>(Comando::Interagir)] = true;
    atualizarPartida(p, c, e, DT);
}
}  // namespace

TESTE(loja_covil_tem_o_elias_vendendo_antes_do_pennywise) {
    const Conteudo c = conteudoReal();
    EstadoPartida p;
    iniciarPartida(p, c, 11, sala(c, "b7_entrada"), Dificuldade::Normal);
    VERIFICAR(salaTemElias(p) && !p.loja.empty());
    falarComElias(p, c);
    VERIFICAR(p.pendencia == Pendencia::Loja);
}

TESTE(loja_covil_nao_consome_a_manivela_sem_grade) {
    const Conteudo c = conteudoReal();
    EstadoPartida p;
    iniciarPartida(p, c, 11, sala(c, "b7_entrada"), Dificuldade::Normal);
    p.inventario.quantidades[static_cast<std::size_t>(TipoItem::Manivela)] = 1;
    falarComElias(p, c);
    VERIFICAR(p.pendencia == Pendencia::Loja);   // vende; a manivela fica para a grade de uma loja de verdade
    VERIFICAR(p.inventario.quantidades[static_cast<std::size_t>(TipoItem::Manivela)] == 1 && !p.manivelaEntregue);
}
