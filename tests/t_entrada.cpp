// Entrada entre cenas (28/11, relato do Diego): no Clube, "Voltar ao menu principal" confirmado com Enter ou A abria a
// tela de DIFICULDADE. A troca de cena zerava o "segurando"; o botão ainda apertado virava um aperto novo no quadro
// seguinte e o menu (cursor em "Novo jogo") confirmava sozinho. O botão segurado na troca só vale depois de solto.
#include "core/entrada.h"
#include "teste.h"

namespace {
// Um quadro como a plataforma faz: guarda o anterior, lê o estado físico e calcula as bordas.
void quadro(EstadoEntrada& e, bool apertado, Comando c = Comando::Confirmar) {
    const auto anterior = e.segurando;
    e.segurando[static_cast<int>(c)] = apertado;
    calcularBordas(e, anterior);
}
}  // namespace

TESTE(entrada_botao_segurado_na_troca_de_cena_nao_vira_aperto_novo) {
    EstadoEntrada e;
    quadro(e, true);
    VERIFICAR(pressionou(e, Comando::Confirmar));   // o aperto que confirmou "Voltar ao menu"
    limparBordas(e);
    limparEntrada(e);                                // a cena trocou com o dedo ainda no botão
    for (int q = 0; q < 8; ++q) {                    // o aperto dura alguns quadros
        quadro(e, true);
        VERIFICAR(!pressionou(e, Comando::Confirmar));
        VERIFICAR(!segurando(e, Comando::Confirmar));
        limparBordas(e);
    }
    quadro(e, false);                                // soltou
    VERIFICAR(!pressionou(e, Comando::Confirmar));
    limparBordas(e);
    quadro(e, true);                                 // o próximo aperto de verdade vale
    VERIFICAR(pressionou(e, Comando::Confirmar));
}

TESTE(entrada_troca_de_cena_sem_botao_segurado_segue_normal) {
    EstadoEntrada e;
    limparEntrada(e);
    quadro(e, true, Comando::Atacar);
    VERIFICAR(pressionou(e, Comando::Atacar) && segurando(e, Comando::Atacar));
}
