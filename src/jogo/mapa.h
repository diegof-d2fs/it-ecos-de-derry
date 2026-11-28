#pragma once
// O mapa (Parte G do plano, aprovada pelo Diego em 28/11/2026). Parte PURA: monta o que o mapa mostra a partir da
// partida, SÓ com o que o jogador já viu (mesma regra do piloto automático): os biomas da tentativa, a rota real do bioma
// atual (as salas feitas, as portas escolhidas, as não tomadas, as próximas só até onde as portas mostram) e a planta
// da sala atual (só as células já vistas, sem inimigos). A cena desenha (cenas/tela_mapa).
#include <cstdint>
#include <vector>

#include "core/tipos.h"

struct EstadoPartida;

// A ordem dos ícones em ui_mapa_icones (5 × 2).
enum class IconeMapa : std::uint8_t { Entrada, Combate, Tesouro, Eco, Loja, Refugio, Resgate, Chefe, Chave, Desconhecido };

struct OpcaoNoMapa {
    IconeMapa icone = IconeMapa::Desconhecido;
    bool escolhida = false;   // a porta que o Bill tomou (ou a sala em que está)
    bool apagada = false;     // a porta que ficou para trás (bifurcação não tomada)
};

struct EtapaNoMapa {
    std::vector<OpcaoNoMapa> opcoes;
    bool feita = false;       // já passou por ela
    bool atual = false;       // o Bill está nela
};

// As peças de ui_mapa_tinta (4 × 2): chão, parede, porta, água, lama, buraco, item, parede de tijolo.
enum class PecaMapa : std::int8_t { Desconhecida = -1, Chao, Parede, Porta, Agua, Lama, Buraco, Item, Tijolo };

struct MapaTentativa {
    bool emTentativa = false;
    int biomaAtual = 0;                    // 0 = Rua de Derry (prólogo) … 7 = o Covil
    std::vector<EtapaNoMapa> rota;         // o bioma atual, da entrada ao chefe
    int cols = 0, lins = 0;
    std::vector<PecaMapa> planta;          // cols × lins, linha por linha
    Vec2 bill;                             // em células (fração dentro da célula)
};

MapaTentativa montarMapa(const EstadoPartida& p);
