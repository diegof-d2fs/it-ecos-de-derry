// Compatibilidade dos saves entre versões (Diego, 28/11/2026: "quem já tem jogos salvos tem que poder continuar o jogo
// sempre do mesmo ponto que parou, só que na nova versão publicada").
//
// tests/dados/compat_saves_v1.0.0/ guarda arquivos CONGELADOS no formato da v1.0.0 (o formato não mudou desde a tag v1.0.0):
// um bloco do memory card no meio de uma tentativa e um perfil. NUNCA regere estes arquivos. Se um teste daqui falhar,
// a mudança quebra o save de quem já joga: ou ela passa a ler o formato antigo (campo novo opcional, com valor padrão),
// ou é uma versão MAIOR (2.0.0) com conversão dos saves, decidida com o Diego.
//
// Regras que estes testes protegem:
//   * nunca remover nem renomear o id de uma sala (o bloco guarda a sala e o plano do bioma pelos ids);
//   * campo novo no bloco ou no perfil é opcional e tem valor padrão (o leitor antigo ignora chave desconhecida, o que
//     também mantém o ROLLBACK seguro: a versão anterior lê o save da nova);
//   * VERSAO_BLOCO continua 1 enquanto o formato for compatível.
#include <filesystem>

#include "core/arquivo.h"
#include "jogo/partida.h"
#include "jogo/perfil.h"
#include "jogo/piloto.h"
#include "jogo/salvamento.h"
#include "teste.h"

namespace {
const std::filesystem::path PASTA = std::filesystem::path(ECOS_PASTA_DADOS) / "tests/dados/compat_saves_v1.0.0";

Conteudo conteudoReal() {
    Conteudo c;
    std::string erro;
    carregarSalas(std::filesystem::path(ECOS_PASTA_DADOS) / "data/salas", c.salas, erro);
    return c;
}
}  // namespace

TESTE(compatibilidade_bloco_da_v1_0_0_carrega_e_continua_do_mesmo_ponto) {
    const Conteudo c = conteudoReal();
    std::string texto, erro;
    VERIFICAR(lerArquivoTexto(PASTA / "bloco_04.txt", texto));
    PontoSalvamento ponto;
    ResumoBloco resumo;
    const bool leu = lerPonto(texto, c, ponto, resumo, erro);
    if (!leu) std::printf("    o bloco da v1.0.0 não carrega mais: %s\n", erro.c_str());
    VERIFICAR(leu);
    // O mesmo ponto: a sala, a etapa, a vida, o nível, os itens, o Eco e o plano do bioma de quando salvou.
    VERIFICAR(resumo.ocupado && resumo.bioma == 1 && resumo.nivel == 3 && resumo.data == "25/11/2026 21:30");
    VERIFICAR(ponto.seed == 4242 && ponto.dificuldade == Dificuldade::Normal && ponto.etapa == 4 && ponto.hp == 34);
    VERIFICAR(ponto.indiceSala >= 0 && c.salas[static_cast<std::size_t>(ponto.indiceSala)].id == "b1_teste_deposito");
    VERIFICAR(ponto.plano.bioma == 1 && ponto.plano.etapas.size() == 8 && ponto.ecos.size() == 1);
    // E continua jogando dali, sem erro, na versão nova.
    EstadoPartida p;
    VERIFICAR(restaurarPonto(p, c, ponto, erro));
    VERIFICAR(p.emTentativa && !p.terminou && p.etapa == 4 && p.bill.hp == 34);
    MemoriaPiloto m;
    for (int q = 0; q < 60 * 20 && !p.terminou; ++q) {
        atualizarPartida(p, c, pilotar(p, m, DT), DT);
        p.sons.clear();
    }
    VERIFICAR(p.etapa >= 4);
}

TESTE(compatibilidade_perfil_da_v1_0_0_carrega_sem_perder_nada) {
    std::string texto;
    VERIFICAR(lerArquivoTexto(PASTA / "perfil.txt", texto));
    Perfil p;
    const int ignoradas = lerPerfil(texto, p);
    VERIFICAR(ignoradas == 0);   // toda linha da v1.0.0 ainda é entendida
    VERIFICAR(p.lembrancas == 37 && p.tentativas == 5 && p.mortes == 4 && p.vitorias == 1 && p.resgates == 9 && p.chefes == 6);
    VERIFICAR(p.talentos[0] == 1 && p.talentos[3] == 2 && p.prologoVisto && p.dicasVistas == 0x3F && p.lembrancinhas == 0x0E);
}

TESTE(compatibilidade_campo_novo_no_save_nao_quebra_a_leitura) {
    // O que permite o rollback: um bloco com uma chave que esta versão não conhece continua sendo lido.
    const Conteudo c = conteudoReal();
    std::string texto, erro;
    VERIFICAR(lerArquivoTexto(PASTA / "bloco_04.txt", texto));
    texto += "campo_de_uma_versao_futura=42\n";
    PontoSalvamento ponto;
    ResumoBloco resumo;
    VERIFICAR(lerPonto(texto, c, ponto, resumo, erro));
    Perfil pf;
    std::string perfil;
    VERIFICAR(lerArquivoTexto(PASTA / "perfil.txt", perfil));
    lerPerfil(perfil + "opcao_de_uma_versao_futura=1\n", pf);
    VERIFICAR(pf.lembrancas == 37);
}
