// v1.1.1 (pedido do Diego, 28/11): a banca do Elias na antecâmara do Covil, para comprar antes do Pennywise IV.
#include <filesystem>

#include "jogo/loja.h"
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

// v1.2.1 (Diego, 28/11: "só três itens, um de cada, e uma chave no fim do jogo pra quê?"): estoque fixo para a luta.
TESTE(loja_covil_estoque_fixo_para_a_luta_final) {
    const Conteudo c = conteudoReal();
    EstadoPartida p;
    iniciarPartida(p, c, 11, sala(c, "b7_entrada"), Dificuldade::Normal);
    int kits = 0, barquinhos = 0, baterias = 0, fichas = 0, inuteis = 0;
    for (const OfertaLoja& o : p.loja) {
        if (o.item == TipoItem::Kit) kits = o.estoque;
        if (o.item == TipoItem::Barquinho) barquinhos = o.estoque;
        if (o.item == TipoItem::Bateria) baterias = o.estoque;
        if (o.item == TipoItem::FichaCoragem) fichas = o.estoque;
        if (o.item == TipoItem::ChaveEnferrujada || o.item == TipoItem::Oculos) ++inuteis;
    }
    VERIFICAR(kits == 2 && barquinhos == 2 && baterias == 2 && fichas == 2 && inuteis == 0);
    VERIFICAR(p.loja.size() == 5);   // cabe na tela da loja
}

TESTE(loja_compra_mais_de_uma_unidade_ate_o_estoque) {
    const Conteudo c = conteudoReal();
    EstadoPartida p;
    iniciarPartida(p, c, 11, sala(c, "b7_entrada"), Dificuldade::Normal);
    p.inventario.quantidades[static_cast<std::size_t>(TipoItem::Moeda)] = 500;
    p.inventario.quantidades[static_cast<std::size_t>(TipoItem::Kit)] = 0;
    int kit = -1;
    for (int i = 0; i < static_cast<int>(p.loja.size()); ++i) if (p.loja[static_cast<std::size_t>(i)].item == TipoItem::Kit) kit = i;
    VERIFICAR(kit >= 0);
    VERIFICAR(comprar(p, kit) == ResultadoCompra::Comprou && !p.loja[static_cast<std::size_t>(kit)].vendida);
    VERIFICAR(comprar(p, kit) == ResultadoCompra::Comprou && p.loja[static_cast<std::size_t>(kit)].vendida);
    VERIFICAR(comprar(p, kit) == ResultadoCompra::Vendida);
    VERIFICAR(p.inventario.quantidades[static_cast<std::size_t>(TipoItem::Kit)] == 2);
    VERIFICAR(p.inventario.quantidades[static_cast<std::size_t>(TipoItem::Moeda)] == 500 - 2 * definicaoDe(TipoItem::Kit).preco);
}
