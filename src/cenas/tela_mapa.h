#pragma once
// O mapa (Parte G, 28/11): Derry, o bioma (a rota) e a sala (a planta). A parte pura é jogo/mapa.
#include "jogo/partida.h"
#include "render/canvas.h"
#include "render/recursos.h"

struct Jogo;
void desenharTelaMapa(const Jogo& jogo, Canvas& canvas, const Recursos& r, const EstadoPartida& p);
