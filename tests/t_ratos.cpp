// Parte B: as novas formas dividem o tipo Rato e preservam o save da v1.0.0.
#include <filesystem>
#include <string>

#include "core/arquivo.h"
#include "jogo/partida.h"
#include "jogo/salvamento.h"
#include "mundo/colisao.h"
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

EstadoPartida vazia(const Conteudo& c, const char* id, std::uint64_t seed) {
    EstadoPartida p;
    iniciarPartida(p, c, seed, sala(c, id), Dificuldade::Normal);
    return p;
}

IdEntidade colocar(EstadoPartida& p, int forma, Vec2 pos) {
    Inimigo i = criarInimigo(TipoInimigo::Rato, p.proximoId++, pos);
    i.formaRato = i.formaRatoDestino = forma;
    i.surgindo = 0.0f;
    p.inimigos.push_back(i);
    return i.id;
}

Inimigo* encontrar(EstadoPartida& p, IdEntidade id) {
    for (Inimigo& i : p.inimigos) if (i.id == id) return &i;
    return nullptr;
}

void matar(EstadoPartida& p, Vec2 pos) {
    Golpe g;
    g.id = p.proximoGolpe++;
    g.origem = ID_JOGADOR;
    g.equipe = Equipe::Jogador;
    g.area = areaCirculo(pos, 20.0f);
    g.dano = 1000;
    g.rolaAcerto = false;
    g.terreno = true;
    p.golpes.push_back(g);
}
}

TESTE(ratos_formas_tem_atlas_nome_e_caixa_proprios) {
    const char* atlas[] = {"", "rato_8dir", "rato_lodo_8dir", "rato_neibolt_8dir", "rato_ralo_8dir",
                           "rato_brasa_8dir", "rato_rei_8dir"};
    for (int forma = 1; forma <= 6; ++forma) {
        VERIFICAR(std::string(atlasFormaRato(forma)) == atlas[forma]);
        VERIFICAR(std::string(nomeFormaRato(forma)).find("Rato") != std::string::npos || forma == 6);
    }
    Inimigo rei = criarInimigo(TipoInimigo::Rato, 2, {100.0f, 100.0f});
    rei.formaRato = 6;
    VERIFICAR(hurtboxInimigo(rei).w > hurtboxInimigo(criarInimigo(TipoInimigo::Rato, 3, rei.pes)).w);
    rei.filhoteRato = true;
    VERIFICAR(std::string(atlasFormaRato(6, true)) == "rato_filhote_8dir" && hurtboxInimigo(rei).w == 14.0f);
}

TESTE(ratos_evolucao_bloqueia_dano_e_save_antigo_tem_padrao) {
    Inimigo i = criarInimigo(TipoInimigo::Rato, 2, {100.0f, 100.0f});
    i.surgindo = 0.0f;
    i.evoluindoRato = 1.2f;
    i.formaRatoDestino = 2;
    VERIFICAR(!podeSerAtingido(i));
    const Conteudo c = conteudoReal();
    EstadoPartida p;
    std::string erro;
    VERIFICAR(iniciarTentativa(p, c, 15, Dificuldade::Normal, erro, 2));
    p.ratosEvoluidos = 1u << 2;
    const PontoSalvamento ponto = capturarPonto(p, p.indiceSala);
    PontoSalvamento lido;
    ResumoBloco resumo;
    VERIFICAR(lerPonto(escreverPonto(ponto, c, "28/11/2026 20:00"), c, lido, resumo, erro));
    VERIFICAR(lido.ratosEvoluidos == p.ratosEvoluidos);
    std::string antigo;
    VERIFICAR(lerArquivoTexto(std::filesystem::path(ECOS_PASTA_DADOS) / "tests/dados/compat_saves_v1.0.0/bloco_04.txt", antigo));
    VERIFICAR(lerPonto(antigo, c, lido, resumo, erro) && lido.ratosEvoluidos == 0);
}

TESTE(ratos_lodo_mergulha_e_avisa_antes_da_mordida) {
    const Conteudo c = conteudoReal();
    EstadoPartida p = vazia(c, "b2_eco", 16);
    const IdEntidade id = colocar(p, 2, somar(p.bill.pes, Vec2{100.0f, 0.0f}));
    bool mergulhou = false, avisou = false;
    for (int q = 0; q < 120; ++q) {
        p.bill.invulneravel = 1.0f;
        atualizarPartida(p, c, EstadoEntrada{}, DT);
        if (const Inimigo* i = encontrar(p, id)) mergulhou |= i->fasePoderRato != 0 && i->submerso > 0.0f;
        for (const Aviso& a : p.avisos) avisou |= a.golpe.poderRato == 2 && a.tempoTotal >= 0.5f;
    }
    VERIFICAR(mergulhou && avisou);
}

TESTE(ratos_neibolt_avisa_e_solta_dois_filhotes_sem_roubo) {
    const Conteudo c = conteudoReal();
    EstadoPartida p = vazia(c, "b3_eco", 17);
    const Vec2 pos = somar(p.bill.pes, Vec2{30.0f, 0.0f});
    colocar(p, 3, pos);
    matar(p, pos);
    atualizarPartida(p, c, EstadoEntrada{}, DT);
    bool aviso = false;
    for (const Aviso& a : p.avisos) aviso |= a.golpe.poderRato == 3 && a.tempoTotal >= 0.4f;
    VERIFICAR(aviso);
    for (int q = 0; q < 35; ++q) atualizarPartida(p, c, EstadoEntrada{}, DT);
    int filhotes = 0;
    for (const Inimigo& i : p.inimigos) if (i.filhoteRato) {
        ++filhotes;
        VERIFICAR(i.itemCarregado < 0 && i.hp <= parametrosDe(TipoInimigo::Rato).hp);
    }
    VERIFICAR(filhotes == 2);
}

TESTE(ratos_filhote_morde_uma_vez_e_sai_da_sala) {
    const Conteudo c = conteudoReal();
    EstadoPartida p = vazia(c, "b3_eco", 170);
    const IdEntidade id = colocar(p, 3, somar(p.bill.pes, Vec2{16.0f, 0.0f}));
    Inimigo* f = encontrar(p, id);
    f->filhoteRato = true;
    f->estado = EstadoIA::Atacando;
    f->timer = 0.0f;
    p.bill.invulneravel = 10.0f;
    atualizarPartida(p, c, EstadoEntrada{}, DT);
    VERIFICAR(encontrar(p, id) && encontrar(p, id)->mordidasFilhote == 1);
    for (int q = 0; q < 180; ++q) atualizarPartida(p, c, EstadoEntrada{}, DT);
    const Inimigo* depois = encontrar(p, id);
    VERIFICAR(!depois || !depois->vivo);
    if (depois) VERIFICAR(depois->mordidasFilhote == 1);
}

TESTE(ratos_brasa_avisa_e_fere_bill_e_outro_inimigo) {
    const Conteudo c = conteudoReal();
    EstadoPartida p = vazia(c, "b5_eco", 18);
    const Vec2 pos = somar(p.bill.pes, Vec2{20.0f, 0.0f});
    colocar(p, 5, pos);
    const IdEntidade outro = colocar(p, 1, somar(pos, Vec2{35.0f, 0.0f}));
    matar(p, pos);
    atualizarPartida(p, c, EstadoEntrada{}, DT);
    bool aviso = false;
    for (const Aviso& a : p.avisos) aviso |= a.golpe.poderRato == 5 && a.tempoTotal >= 0.8f;
    VERIFICAR(aviso);
    const int hpBill = p.bill.hp;
    const int hpOutro = encontrar(p, outro) ? encontrar(p, outro)->hp : 0;
    for (int q = 0; q < 65; ++q) atualizarPartida(p, c, EstadoEntrada{}, DT);
    VERIFICAR(p.bill.hp < hpBill);
    VERIFICAR(encontrar(p, outro) == nullptr || encontrar(p, outro)->hp < hpOutro);
}

TESTE(ratos_ralo_deixa_no_maximo_seis_pocas_e_lentidao_temporal) {
    const Conteudo c = conteudoReal();
    EstadoPartida p = vazia(c, "b4_eco", 19);
    const IdEntidade id = colocar(p, 4, somar(p.bill.pes, Vec2{150.0f, 0.0f}));
    for (int q = 0; q < 150; ++q) {
        p.bill.invulneravel = 1.0f;
        atualizarPartida(p, c, EstadoEntrada{}, DT);
    }
    int rastros = 0;
    for (const RastroRato& o : p.rastrosRato) rastros += o.dono == id;
    VERIFICAR(rastros > 0 && rastros <= 6);
    if (p.rastrosRato.empty()) return;
    posicionarJogador(p.bill, p.rastrosRato.front().pos);
    atualizarPartida(p, c, EstadoEntrada{}, DT);
    VERIFICAR(p.bill.lentoRato > 0.0f);
    p.inimigos.clear();
    for (int q = 0; q < 210; ++q) atualizarPartida(p, c, EstadoEntrada{}, DT);
    VERIFICAR(p.rastrosRato.empty() && p.bill.lentoRato <= 0.0f);
}

TESTE(ratos_rei_anuncia_guincho_chama_filhotes_e_da_frenesi) {
    const Conteudo c = conteudoReal();
    EstadoPartida p = vazia(c, "b6_eco", 20);
    const IdEntidade rei = colocar(p, 6, somar(p.bill.pes, Vec2{95.0f, 0.0f}));
    bool avisou = false;
    for (int q = 0; q < 100; ++q) {
        p.bill.invulneravel = 1.0f;
        atualizarPartida(p, c, EstadoEntrada{}, DT);
        if (const Inimigo* i = encontrar(p, rei)) avisou |= i->fasePoderRato == 4 && i->timerPoderRato > 0.0f;
    }
    int filhotes = 0;
    for (const Inimigo& i : p.inimigos) filhotes += i.vivo && i.filhoteRato;
    VERIFICAR(avisou && filhotes == 2);
    VERIFICAR(encontrar(p, rei) && encontrar(p, rei)->frenesiRato > 0.0f);
}

TESTE(ratos_rei_clarao_interrompe_guincho_antes_de_chamar_filhotes) {
    const Conteudo c = conteudoReal();
    EstadoPartida p = vazia(c, "b6_eco", 200);
    const IdEntidade id = colocar(p, 6, somar(p.bill.pes, Vec2{70.0f, 0.0f}));
    Inimigo* rei = encontrar(p, id);
    rei->fasePoderRato = 4;
    rei->timerPoderRato = 0.6f;
    rei->recargaPoderRato = 8.0f;
    rei->estado = EstadoIA::Preparando;
    rei->atordoado = 1.0f;   // resultado do clarão, aplicado antes do fim do aviso
    p.bill.invulneravel = 10.0f;
    for (int q = 0; q < 90; ++q) atualizarPartida(p, c, EstadoEntrada{}, DT);
    VERIFICAR(encontrar(p, id) && encontrar(p, id)->fasePoderRato == 0);
    int filhotes = 0;
    for (const Inimigo& i : p.inimigos) filhotes += i.vivo && i.filhoteRato;
    VERIFICAR(filhotes == 0);
}

TESTE(ratos_cisterna_sorteia_rei_uma_vez_por_sala) {
    const Conteudo c = conteudoReal();
    int reis = 0, ratos = 0;
    for (std::uint64_t seed = 1; seed <= 8; ++seed) {
        EstadoPartida p = vazia(c, "b6_c01", seed);
        for (int q = 0; q < 60 * 20; ++q) {
            p.bill.invulneravel = 1.0f;
            atualizarPartida(p, c, EstadoEntrada{}, DT);
            for (const Inimigo& i : p.inimigos) if (i.tipo == TipoInimigo::Rato && !i.filhoteRato) {
                ++ratos;
                if (i.formaRato == 6 || i.formaRatoDestino == 6) ++reis;
            }
            if (p.reiRatosNaSala) break;
            if (p.ondaAtual >= 1) for (Inimigo& i : p.inimigos) i.vivo = false;
        }
    }
    VERIFICAR(ratos > 0 && reis > 0);
}

// Regressão (28/11, seed 15434 no Fácil): rato encostado na parede leste da b3_c01 punha o filhote DENTRO da parede;
// o Bill nunca o alcançava e a sala não terminava. Os filhotes das duas ninhadas nascem sempre em chão alcançável.
TESTE(ratos_filhotes_nunca_nascem_dentro_da_parede) {
    const Conteudo c = conteudoReal();
    const Vec2 colado{27.0f * TILE - CAIXA_INIMIGO.x / 2.0f - 0.5f, 2.0f * TILE + 18.0f};   // a um fio da parede leste
    {
        EstadoPartida p = vazia(c, "b3_c01", 15434);
        VERIFICAR(!colideComSala(p.sala, caixaNosPes(colado, CAIXA_INIMIGO), false));
        p.bill.pes = {colado.x - 120.0f, colado.y + 64.0f};
        colocar(p, 3, colado);
        matar(p, colado);
        for (int q = 0; q < 40; ++q) atualizarPartida(p, c, EstadoEntrada{}, DT);
        int filhotes = 0;
        for (const Inimigo& i : p.inimigos) if (i.vivo && i.filhoteRato) {
            ++filhotes;
            VERIFICAR(!colideComSala(p.sala, caixaNosPes(i.pes, CAIXA_INIMIGO), false));
        }
        VERIFICAR(filhotes == 2);
    }
    {
        EstadoPartida p = vazia(c, "b3_c01", 15434);
        p.bill.pes = {colado.x - 95.0f, colado.y};
        colocar(p, 6, colado);
        int filhotes = 0;
        for (int q = 0; q < 100; ++q) {
            p.bill.invulneravel = 1.0f;
            atualizarPartida(p, c, EstadoEntrada{}, DT);
            for (const Inimigo& i : p.inimigos) if (i.vivo && i.filhoteRato && i.surgindo > 0.0f)
                VERIFICAR(!colideComSala(p.sala, caixaNosPes(i.pes, CAIXA_INIMIGO), false));
        }
        for (const Inimigo& i : p.inimigos) filhotes += i.vivo && i.filhoteRato;
        VERIFICAR(filhotes == 2);
    }
}
