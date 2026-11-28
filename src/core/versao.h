#pragma once
// A versão do jogo (SemVer: MAIOR.MENOR.CORRECAO, com "-dev" durante o desenvolvimento). A fonte única é o
// arquivo VERSAO na raiz do projeto: o CMake lê e passa ECOS_VERSAO para todos os alvos (.exe, web e testes).
// Aparece pequena no canto do menu inicial; na web, também vai junto com cada feedback.

#ifndef ECOS_VERSAO
#define ECOS_VERSAO "0.0.0-dev"
#endif

inline constexpr const char* VERSAO_DO_JOGO = ECOS_VERSAO;
