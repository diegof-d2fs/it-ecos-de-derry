// O mapa (Parte G do plano, aprovada pelo Diego em 28/11/2026): a parte pura (jogo/mapa) mostra só o que o jogador já
// viu; a rota é a real da tentativa; as escolhas vão no memory card como chave opcional (saves antigos continuam).
#include <filesystem>

#include "core/arquivo.h"
#include "jogo/mapa.h"
#include "jogo/partida.h"
#include "jogo/piloto.h"
#include "jogo/salvamento.h"
#include "teste.h"

namespace {
Conteudo conteudoReal() {
    Conteudo c;
    std::string erro;
    carregarSalas(std::filesystem::path(ECOS_PASTA_DADOS) / "data/salas", c.salas, erro);
    return c;
}

EstadoPartida avancar(const Conteudo& c, int etapa) {
    EstadoPartida p;
    std::string erro;
    iniciarTentativa(p, c, 4242, Dificuldade::Normal, erro);
    MemoriaPiloto m;
    for (int q = 0; q < 60 * 900 && p.etapa < etapa && !p.terminou; ++q) {
        atualizarPartida(p, c, pilotar(p, m, DT), DT);
        p.sons.clear();
    }
    return p;
}
}  // namespace

TESTE(mapa_rota_mostra_ate_a_proxima_porta_e_o_resto_e_desconhecido) {
    const Conteudo c = conteudoReal();
    EstadoPartida p;
    std::string erro;
    VERIFICAR(iniciarTentativa(p, c, 77, Dificuldade::Normal, erro));
    const MapaTentativa m = montarMapa(p);
    VERIFICAR(m.emTentativa && m.biomaAtual == 1);
    VERIFICAR(m.rota.size() == p.plano.etapas.size());
    VERIFICAR(m.rota[0].atual && m.rota[0].opcoes.size() == 1 && m.rota[0].opcoes[0].icone == IconeMapa::Entrada);
    // A etapa seguinte: as portas da sala atual mostram para onde levam.
    VERIFICAR(m.rota[1].opcoes.size() == p.plano.etapas[1].opcoes.size());
    bool conhecidas = true;
    for (const OpcaoNoMapa& o : m.rota[1].opcoes) conhecidas = conhecidas && o.icone != IconeMapa::Desconhecido;
    VERIFICAR(conhecidas);
    // Depois disso, nada se sabe: um "?" só por etapa (o chefe não aparece antes da hora).
    bool resto = true;
    for (std::size_t e = 2; e < m.rota.size(); ++e)
        resto = resto && m.rota[e].opcoes.size() == 1 && m.rota[e].opcoes[0].icone == IconeMapa::Desconhecido;
    VERIFICAR(resto);
}

TESTE(mapa_rota_destaca_a_porta_escolhida_e_apaga_a_que_ficou) {
    const Conteudo c = conteudoReal();
    const EstadoPartida p = avancar(c, 4);
    VERIFICAR(p.etapa >= 4 && static_cast<int>(p.escolhas.size()) == p.etapa + 1);
    const MapaTentativa m = montarMapa(p);
    bool certo = true, algumaBifurcacao = false;
    for (int e = 0; e < p.etapa; ++e) {
        const EtapaNoMapa& et = m.rota[static_cast<std::size_t>(e)];
        certo = certo && et.feita && !et.atual;
        int escolhidas = 0, apagadas = 0;
        for (const OpcaoNoMapa& o : et.opcoes) {
            escolhidas += o.escolhida ? 1 : 0;
            apagadas += o.apagada ? 1 : 0;
        }
        certo = certo && escolhidas == 1 && apagadas == static_cast<int>(et.opcoes.size()) - 1;
        algumaBifurcacao = algumaBifurcacao || et.opcoes.size() > 1;
    }
    VERIFICAR(certo && algumaBifurcacao);
    VERIFICAR(m.rota[static_cast<std::size_t>(p.etapa)].atual);
}

TESTE(mapa_planta_so_mostra_o_que_ja_foi_visto) {
    const Conteudo c = conteudoReal();
    const EstadoPartida p = avancar(c, 2);
    const MapaTentativa m = montarMapa(p);
    VERIFICAR(m.cols == p.sala.cols && m.lins == p.sala.lins && static_cast<int>(m.planta.size()) == m.cols * m.lins);
    int vistas = 0;
    bool soVistas = true;
    for (int i = 0; i < m.cols * m.lins; ++i) {
        const bool explorada = p.visao.celulas[static_cast<std::size_t>(i)].explorada;
        vistas += explorada ? 1 : 0;
        if (!explorada) soVistas = soVistas && m.planta[static_cast<std::size_t>(i)] == PecaMapa::Desconhecida;
    }
    VERIFICAR(vistas > 0 && soVistas);
    const Celula b = celulaDe(p.bill.pes);
    VERIFICAR(static_cast<int>(m.bill.x) == b.col && static_cast<int>(m.bill.y) == b.lin);
}

TESTE(mapa_escolhas_vao_no_memory_card_e_o_save_antigo_continua) {
    const Conteudo c = conteudoReal();
    const EstadoPartida p = avancar(c, 3);
    PontoSalvamento lido;
    ResumoBloco r;
    std::string erro;
    VERIFICAR(lerPonto(escreverPonto(p.pontoDaSala, c, "28/11/2026 20:00"), c, lido, r, erro));
    VERIFICAR(lido.escolhas == p.pontoDaSala.escolhas && !lido.escolhas.empty());
    // O bloco da v1.0.0 não tem a chave: carrega igual, com a rota sem destaque.
    std::string texto;
    VERIFICAR(lerArquivoTexto(std::filesystem::path(ECOS_PASTA_DADOS) / "tests/dados/compat_saves_v1.0.0/bloco_04.txt", texto));
    PontoSalvamento antigo;
    VERIFICAR(lerPonto(texto, c, antigo, r, erro) && antigo.escolhas.empty());
    EstadoPartida q;
    VERIFICAR(restaurarPonto(q, c, antigo, erro));
    const MapaTentativa m = montarMapa(q);
    VERIFICAR(m.rota.size() == q.plano.etapas.size() && m.rota[static_cast<std::size_t>(q.etapa)].atual);
}

TESTE(mapa_abre_pausa_o_tempo_e_fecha) {
    const Conteudo c = conteudoReal();
    EstadoPartida p;
    std::string erro;
    VERIFICAR(iniciarTentativa(p, c, 5, Dificuldade::Normal, erro));
    for (int q = 0; q < 200; ++q) atualizarPartida(p, c, EstadoEntrada{}, DT);
    EstadoEntrada mapa;
    mapa.pressionou[static_cast<int>(Comando::Mapa)] = true;
    atualizarPartida(p, c, mapa, DT);
    VERIFICAR(p.pendencia == Pendencia::Mapa && p.abaMapa == 1);
    const float tempo = p.stats.tempo;
    EstadoEntrada direita;
    direita.pressionou[static_cast<int>(Comando::Direita)] = true;
    atualizarPartida(p, c, direita, DT);
    VERIFICAR(p.abaMapa == 2);
    for (int q = 0; q < 120; ++q) atualizarPartida(p, c, EstadoEntrada{}, DT);
    VERIFICAR(p.stats.tempo == tempo);   // o mundo congela com o mapa aberto
    EstadoEntrada voltar;
    voltar.pressionou[static_cast<int>(Comando::Voltar)] = true;
    atualizarPartida(p, c, voltar, DT);
    VERIFICAR(p.pendencia == Pendencia::Nenhuma);
}
