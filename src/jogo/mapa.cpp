#include "jogo/mapa.h"

#include <algorithm>

#include "jogo/partida.h"

namespace {

IconeMapa iconeDaOpcao(const OpcaoPorta& o) {
    if (o.recompensa == Recompensa::ChaveDoMedo) return IconeMapa::Chave;
    if (o.recompensa == Recompensa::Eco) return IconeMapa::Eco;
    switch (o.tipo) {
        case TipoSala::Entrada: return IconeMapa::Entrada;
        case TipoSala::Eco: return IconeMapa::Eco;
        case TipoSala::Tesouro: return IconeMapa::Tesouro;
        case TipoSala::Loja: return IconeMapa::Loja;
        case TipoSala::Refugio: return IconeMapa::Refugio;
        case TipoSala::Resgate: return IconeMapa::Resgate;
        case TipoSala::Chefe: case TipoSala::Covil: return IconeMapa::Chefe;
        default: return IconeMapa::Combate;
    }
}

PecaMapa pecaDoTile(TipoTile t) {
    switch (t) {
        case TipoTile::Vazio: return PecaMapa::Desconhecida;
        case TipoTile::Parede: case TipoTile::Grade: return PecaMapa::Parede;
        case TipoTile::ParedeRachada: return PecaMapa::Tijolo;
        case TipoTile::PortaSala: case TipoTile::PortaTrancada: return PecaMapa::Porta;
        case TipoTile::AguaRasa: case TipoTile::AguaFunda: case TipoTile::PocaSangue: return PecaMapa::Agua;
        case TipoTile::Lama: return PecaMapa::Lama;
        case TipoTile::Buraco: return PecaMapa::Buraco;
        default: return PecaMapa::Chao;
    }
}

}  // namespace

MapaTentativa montarMapa(const EstadoPartida& p) {
    MapaTentativa m;
    m.emTentativa = p.emTentativa;
    m.biomaAtual = p.emTentativa ? p.plano.bioma : (p.noPrologo ? 0 : p.sala.modelo ? p.sala.modelo->bioma : 0);
    // A rota: até a etapa seguinte (as portas da sala atual mostram para onde levam); depois, "?".
    if (p.emTentativa) {
        for (int e = 0; e < static_cast<int>(p.plano.etapas.size()); ++e) {
            EtapaNoMapa etapa;
            etapa.feita = e < p.etapa;
            etapa.atual = e == p.etapa;
            const std::vector<OpcaoPorta>& ops = p.plano.etapas[static_cast<std::size_t>(e)].opcoes;
            const bool revelada = e <= p.etapa + 1;
            const int escolha = e < static_cast<int>(p.escolhas.size()) ? p.escolhas[static_cast<std::size_t>(e)] : -1;
            for (int o = 0; o < static_cast<int>(ops.size()); ++o) {
                OpcaoNoMapa op;
                op.icone = revelada ? iconeDaOpcao(ops[static_cast<std::size_t>(o)]) : IconeMapa::Desconhecido;
                if (e <= p.etapa) {
                    op.escolhida = ops.size() == 1 || o == escolha;
                    op.apagada = ops.size() > 1 && escolha >= 0 && o != escolha;
                }
                etapa.opcoes.push_back(op);
                if (!revelada) break;   // o que vem depois não se conhece: um "?" só
            }
            m.rota.push_back(etapa);
        }
    }
    // A planta: só as células já vistas nesta sala (sem inimigos: o mapa não revela o que o jogador não vê).
    m.cols = p.sala.cols;
    m.lins = p.sala.lins;
    m.planta.assign(static_cast<std::size_t>(std::max(0, m.cols * m.lins)), PecaMapa::Desconhecida);
    for (int i = 0; i < m.cols * m.lins; ++i) {
        if (!p.visao.celulas[static_cast<std::size_t>(i)].explorada) continue;
        m.planta[static_cast<std::size_t>(i)] = pecaDoTile(p.sala.tiles[static_cast<std::size_t>(i)].tipo);
    }
    for (const ItemNoChao& it : p.itensChao) {   // item visto no chão: um x vermelho
        const Celula c = celulaDe(it.pos);
        const int i = c.lin * m.cols + c.col;
        if (c.col >= 0 && c.lin >= 0 && i < m.cols * m.lins && p.visao.celulas[static_cast<std::size_t>(i)].explorada)
            m.planta[static_cast<std::size_t>(i)] = PecaMapa::Item;
    }
    m.bill = {p.bill.pes.x / static_cast<float>(TILE), p.bill.pes.y / static_cast<float>(TILE)};
    return m;
}
