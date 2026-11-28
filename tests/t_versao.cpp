// Versão do jogo (Diego, 28/11/2026: "tudo que for lançado tem que ser versionado"): o arquivo VERSAO na raiz é a
// fonte única, chega ao C++ pelo CMake e segue o SemVer (MAIOR.MENOR.CORRECAO, com "-dev" no desenvolvimento).
#include <filesystem>
#include <regex>
#include <string>

#include "core/arquivo.h"
#include "core/versao.h"
#include "teste.h"

TESTE(versao_do_jogo_vem_do_arquivo_VERSAO) {
    std::string texto;
    VERIFICAR(lerArquivoTexto(std::filesystem::path(ECOS_PASTA_DADOS) / "VERSAO", texto));
    while (!texto.empty() && (texto.back() == '\n' || texto.back() == '\r' || texto.back() == ' ')) texto.pop_back();
    VERIFICAR(texto == VERSAO_DO_JOGO);   // se falhar: reconfigure o build (cmake) depois de mudar o VERSAO
}

TESTE(versao_do_jogo_segue_o_semver) {
    VERIFICAR(std::regex_match(std::string(VERSAO_DO_JOGO), std::regex(R"(\d+\.\d+\.\d+(-dev)?)")));
    VERIFICAR(std::string(VERSAO_DO_JOGO) != "0.0.0-dev");   // o CMake passou a versão de verdade
}
