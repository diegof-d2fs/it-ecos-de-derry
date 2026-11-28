#pragma once
// Menus por toque (Parte A 1b do plano, 28/11/2026; só a web envia toques, o .exe nunca). Parte PURA e testável:
// cada tela, ao desenhar um item, registra a área dele (ZonaToque); no passo seguinte, a lógica da tela pergunta qual
// zona foi escolhida. Um toque = escolher e confirmar: vale onde o dedo SOLTOU, se ele encostou no mesmo item (o dedo
// que escorrega para fora cancela, como num botão de celular). Entre dois itens, vale o mais próximo.
#include <vector>

#include "core/entrada.h"
#include "core/tipos.h"

struct ZonaToque {
    Retangulo area;   // coordenadas lógicas (640 × 360)
    int id = 0;       // o que a tela quiser: o índice do item, uma ação
    int dono = 0;     // quem registrou (a cena do topo): a tela só lê as próprias zonas
};

constexpr float TOQUE_ALCANCE_EXTRA = 10.0f;   // fora de toda zona, vale a mais próxima até esta distância
constexpr float TOQUE_ALTURA_MINIMA = 44.0f;   // nenhuma zona de toque com menos que isto (o dedo; mínimo da Apple)
constexpr float TOQUE_DESLIZE_MINIMO = 60.0f;  // deslizar para o lado troca de página

// A zona que contém `p`; fora de todas, a mais próxima até TOQUE_ALCANCE_EXTRA. -1 se nenhuma.
int zonaEm(const std::vector<ZonaToque>& zonas, Vec2 p, int dono);
// O id escolhido neste passo (o dedo soltou na mesma zona em que encostou), ou -1.
int toqueEscolheu(const ToqueTela& t, const std::vector<ZonaToque>& zonas, int dono);
// O id sob o dedo enquanto ele está na tela (para acender o item), ou -1.
int toqueSobre(const ToqueTela& t, const std::vector<ZonaToque>& zonas, int dono);
// Deslizou para o lado ao soltar: -1 (para a esquerda), +1 (para a direita) ou 0.
int toqueDeslizou(const ToqueTela& t);
// Grade de botões grandes (o menu principal no toque): n botões em `colunas` colunas dentro de `area`, com `vao` entre
// eles, preenchendo linha por linha.
std::vector<Retangulo> gradeDeBotoes(int n, int colunas, Retangulo area, float vao);
