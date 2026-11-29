#!/usr/bin/env bash
# Publica a versão web na AWS: S3 PRIVADO + CloudFront (HTTPS) com Origin Access Control, uma pasta por versão.
#
#   * o bucket não é público (Block Public Access ligado): só a distribuição do CloudFront lê os arquivos;
#   * compressão (gzip/brotli) e cache pela política gerenciada CachingOptimized; cabeçalhos de segurança pela
#     política gerenciada SecurityHeadersPolicy;
#   * VERSÕES (Diego, 28/11: "tudo que subirmos pra AWS deve ser possível fazer rollback"): cada versão fica
#     inteira em s3://<bucket>/releases/vX.Y.Z/ e nunca é sobrescrita. O que está no ar é a pasta para onde o
#     CloudFront aponta (origin path). Publicar = subir a pasta nova e trocar o origin path; rollback = trocar
#     de volta. As últimas 5 versões ficam guardadas (nunca a do ar nem a anterior a ela).
#   * o histórico de ativações fica em interno/historico-versoes.txt (a pasta interno/ não é servida).
#
# Uso (Git Bash), com as credenciais da AWS no ambiente (ou no .env):
#   bash tools/publicar_web.sh                  publica a versão do arquivo VERSAO e a coloca no ar
#   bash tools/publicar_web.sh listar           versões guardadas e a que está no ar
#   bash tools/publicar_web.sh rollback         volta para a versão que estava no ar antes da atual
#   bash tools/publicar_web.sh ativar vX.Y.Z    coloca no ar uma versão guardada
#   bash tools/publicar_web.sh migrar           uma vez só: copia a raiz do bucket para releases/v1.0.0
#   bash tools/publicar_web.sh previa           sobe o build atual (pode ser -dev) em ecosdederry.click/previa/ para
#                                               testar no celular, SEM mudar o que está no ar
#   bash tools/publicar_web.sh preparar         cria o bucket e a distribuição (ambiente novo), sem enviar nada
#   bash tools/publicar_web.sh registrar vX.Y.Z vA.B.C
#                                               acrescenta ao histórico "vX.Y.Z (antes: vA.B.C)" com segurança (lê e
#                                               confere antes; nunca grava em cima de um histórico que não leu).
#                                               ÚNICO jeito de corrigir o histórico: nada de comandos avulsos na AWS.
# ECOS_ENSAIO=1 antes do comando: só mostra o que mudaria na AWS (as leituras acontecem de verdade).
# Antes de publicar: tools/export_web.py e o build web (emcmake cmake -S . -B build-web && cmake --build build-web).
set -euo pipefail
cd "$(dirname "$0")/.."
MODO="${1:-publicar}"
ALVO="${2:-}"
ANTES_ARG="${3:-}"
case "$MODO" in
    publicar|preparar|listar|rollback|ativar|migrar|previa|registrar) ;;
    *) echo "Uso: bash tools/publicar_web.sh [publicar|listar|rollback|ativar vX.Y.Z|registrar vX.Y.Z vA.B.C|migrar|previa|preparar]" >&2; exit 2 ;;
esac
ENSAIO="${ECOS_ENSAIO:-0}"
GUARDAR=5                      # versões guardadas no bucket
VERSAO_MIGRADA="v1.0.0"        # o que estava na raiz do bucket antes das pastas por versão (commit 8e0fdea)
export MSYS_NO_PATHCONV=1      # Git Bash: não converter "/releases/..." em caminho do Windows

# .env: AWS_ACCESS_KEY_ID=... ou aws_access_key_id=... (como no "credentials" da AWS); o nome vira maiúsculo.
if [ -f .env ]; then set -a; source <(grep -iE '^AWS_[A-Z0-9_]+=' .env | tr -d '\r' | sed -E 's/^([^=]+)=/\U\1=/'); set +a; fi
REGIAO="${AWS_REGION:-us-east-1}"
ESTADO="web/deploy.local.json"   # ids do bucket e da distribuição (fora do git)
mkdir -p web
CONTA=$(aws sts get-caller-identity --query Account --output text)
BUCKET="it-ecos-de-derry-${CONTA: -6}"
HISTORICO="interno/historico-versoes.txt"
# Temporários numa pasta do projeto (o Python do Windows não enxerga o /tmp do Git Bash); apagada ao sair.
TMP=$(mktemp -d "web/tmp_publicar.XXXX")
trap 'rm -rf "$TMP"' EXIT

# Toda escrita na AWS passa por aqui: no ensaio, só aparece na tela.
mudar() {
    if [ "$ENSAIO" = "1" ]; then echo "[ensaio] aws $*"; else aws "$@"; fi
}

# Só anuncia a publicação depois que todas as bordas do CloudFront deixarem de servir a versão anterior.
invalidar() {
    local caminho="$1" id
    if [ "$ENSAIO" = "1" ]; then
        mudar cloudfront create-invalidation --distribution-id "$DIST_ID" --paths "$caminho"
        return
    fi
    id=$(aws cloudfront create-invalidation --distribution-id "$DIST_ID" --paths "$caminho" --query Invalidation.Id --output text)
    aws cloudfront wait invalidation-completed --distribution-id "$DIST_ID" --id "$id"
    echo "cache CloudFront atualizado ($id)"
}

DIST_ID=""
if [ -f "$ESTADO" ]; then DIST_ID=$(python -c "import json;print(json.load(open('$ESTADO')).get('distribuicao',''))" 2>/dev/null || true); fi

# ---------- funções das versões ----------
versao_no_ar() {   # "v1.1.0", ou "raiz" se o CloudFront ainda lê a raiz do bucket
    local caminho
    caminho=$(aws cloudfront get-distribution-config --id "$DIST_ID" \
        --query "DistributionConfig.Origins.Items[?Id=='s3-jogo'].OriginPath | [0]" --output text)
    case "$caminho" in
        /releases/*) echo "${caminho#/releases/}" ;;
        *) echo "raiz" ;;
    esac
}

versoes_guardadas() {   # uma por linha, da mais antiga para a mais nova
    aws s3api list-objects-v2 --bucket "$BUCKET" --prefix "releases/" --delimiter "/" \
        --query "CommonPrefixes[].Prefix" --output text 2>/dev/null | tr '\t' '\n' \
        | sed -nE 's#^releases/(v[0-9]+\.[0-9]+\.[0-9]+)/$#\1#p' | sort -V
}

existe_versao() { aws s3api head-object --bucket "$BUCKET" --key "releases/$1/index.html" > /dev/null 2>&1; }

ler_historico() { aws s3 cp "s3://$BUCKET/$HISTORICO" - 2>/dev/null || true; }   # só para MOSTRAR e escolher o rollback
# Para GRAVAR (28/11): lê de verdade ou falha. "Não consegui ler" nunca vira "histórico vazio": se o arquivo existe (ou a
# credencial falhou), devolve erro; vazio só quando o histórico ainda não existe. Gravar em cima de uma leitura falha
# apagaria o histórico inteiro (quase aconteceu numa correção à mão em 28/11).
ler_historico_para_gravar() {
    local h
    if h=$(aws s3 cp "s3://$BUCKET/$HISTORICO" - 2>/dev/null); then
        [ -n "$h" ] && printf '%s\n' "$h"
        return 0
    fi
    aws sts get-caller-identity > /dev/null 2>&1 || return 1                                 # credencial: não sei
    aws s3api head-object --bucket "$BUCKET" --key "$HISTORICO" > /dev/null 2>&1 && return 1   # existe e não li
    return 0                                                                                     # ainda não existe
}
# Acrescenta uma linha ao histórico com segurança (ativar e registrar).
gravar_no_historico() {
    local linha="$1" atual hist="$TMP/historico.txt"
    if ! atual=$(ler_historico_para_gravar); then
        echo "ATENÇÃO: não consegui LER o histórico; não vou sobrescrevê-lo. Depois, rode:" >&2
        echo "  bash tools/publicar_web.sh registrar $(awk '{v = $2; a = $4; sub(/\)$/, "", a); print v, a}' <<< "$linha")" >&2
        return 1
    fi
    { [ -n "$atual" ] && printf '%s\n' "$atual"; echo "$linha"; } > "$hist"
    [ "$(wc -l < "$hist")" -ge 1 ] || return 1
    mudar s3 cp "$hist" "s3://$BUCKET/$HISTORICO" --content-type "text/plain; charset=utf-8" --only-show-errors
}

aplicar_politica() {   # só esta distribuição lê; a raiz continua liberada até a v1.0.0 sair do histórico
    local arn
    arn=$(aws cloudfront get-distribution --id "$DIST_ID" --query Distribution.ARN --output text)
    mudar s3api put-bucket-policy --bucket "$BUCKET" --policy "{
      \"Version\": \"2012-10-17\",
      \"Statement\": [{\"Sid\": \"SoCloudFront\", \"Effect\": \"Allow\",
        \"Principal\": {\"Service\": \"cloudfront.amazonaws.com\"},
        \"Action\": \"s3:GetObject\", \"Resource\": [
          \"arn:aws:s3:::$BUCKET/releases/*\",
          \"arn:aws:s3:::$BUCKET/index.html\", \"arn:aws:s3:::$BUCKET/index.js\",
          \"arn:aws:s3:::$BUCKET/index.wasm\", \"arn:aws:s3:::$BUCKET/index.data\",
          \"arn:aws:s3:::$BUCKET/auth.js\", \"arn:aws:s3:::$BUCKET/menu.jpg\",
          \"arn:aws:s3:::$BUCKET/config.json\", \"arn:aws:s3:::$BUCKET/assets/musics/*\"],
        \"Condition\": {\"StringEquals\": {\"AWS:SourceArn\": \"$arn\"}}}]}"
}

# Sobe o pacote web/dist para uma pasta do bucket. Os arquivos pesados vêm com ?v=versão no endereço: podem
# ficar um dia no cache do navegador. O index.html por último: a pasta só "existe" quando está completa.
enviar_pasta() {
    local P="$1"
    mudar s3 cp "$DIST/index.js" "$P/index.js" --content-type "text/javascript" --cache-control "max-age=86400" --only-show-errors
    mudar s3 cp "$DIST/index.wasm" "$P/index.wasm" --content-type "application/wasm" --cache-control "max-age=86400" --only-show-errors
    mudar s3 cp "$DIST/index.data" "$P/index.data" --content-type "application/octet-stream" --cache-control "max-age=86400" --only-show-errors
    mudar s3 cp "$DIST/auth.js" "$P/auth.js" --content-type "text/javascript" --cache-control "max-age=86400" --only-show-errors
    mudar s3 cp "$DIST/toque.js" "$P/toque.js" --content-type "text/javascript" --cache-control "max-age=86400" --only-show-errors
    mudar s3 cp "$DIST/vendor/nipplejs.js" "$P/vendor/nipplejs.js" --content-type "text/javascript" --cache-control "max-age=86400" --only-show-errors
    mudar s3 cp "$DIST/vendor/LICENSE-nipplejs.txt" "$P/vendor/LICENSE-nipplejs.txt" --content-type "text/plain; charset=utf-8" --cache-control "max-age=86400" --only-show-errors
    mudar s3 cp "$DIST/manifest.webmanifest" "$P/manifest.webmanifest" --content-type "application/manifest+json" --cache-control "max-age=300" --only-show-errors
    mudar s3 sync "$DIST/icones" "$P/icones" --content-type "image/png" --cache-control "max-age=86400" --only-show-errors
    mudar s3 cp "$DIST/menu.jpg" "$P/menu.jpg" --content-type "image/jpeg" --cache-control "max-age=86400" --only-show-errors
    mudar s3 cp "$DIST/config.json" "$P/config.json" --content-type "application/json" --cache-control "no-store, max-age=0" --only-show-errors
    mudar s3 sync "$DIST/assets/musics" "$P/assets/musics" --content-type "audio/mpeg" --cache-control "max-age=86400" --only-show-errors
        mudar s3 cp "$DIST/index.html" "$P/index.html" --content-type "text/html; charset=utf-8" --cache-control "no-store, max-age=0" --only-show-errors
}

# Coloca uma versão guardada no ar: troca o origin path, espera a distribuição propagar e limpa o cache.
# $2 = "recem_enviada": no ensaio de publicar/migrar, a pasta não foi enviada de verdade e isso não é erro.
# A credencial ainda vale? (28/11: ela expirou no meio da v1.2.0, logo depois da troca, e o histórico ficou sem a linha.)
credencial_valida() {
    aws sts get-caller-identity --query Account --output text > /dev/null 2>&1 && return 0
    echo "A credencial da AWS expirou ou falta. Renove (ou entre pelo SSO) e rode de novo: nada foi trocado no ar." >&2
    exit 1
}

ativar() {
    local versao="$1" antes etag cfg novo
    credencial_valida
    if ! existe_versao "$versao"; then
        if [ "$ENSAIO" = "1" ] && [ "${2:-}" = "recem_enviada" ]; then echo "[ensaio] (releases/$versao ainda não existe de verdade)"
        else echo "A versão $versao não está guardada em releases/." >&2; exit 1; fi
    fi
    antes=$(versao_no_ar)
    if [ "$antes" = "$versao" ]; then echo "$versao já está no ar."; return; fi
    cfg="$TMP/cf_atual.json" novo="$TMP/cf_novo.json"
    aws cloudfront get-distribution-config --id "$DIST_ID" > "$cfg"
    etag=$(python -c "import json,sys;print(json.load(open(sys.argv[1]))['ETag'])" "$cfg")
    python - "$cfg" "$novo" "/releases/$versao" <<'PY'
import json, sys
dados = json.load(open(sys.argv[1]))["DistributionConfig"]
origens = [o for o in dados["Origins"]["Items"] if o["Id"] == "s3-jogo"]
if len(origens) != 1:
    sys.exit("origem s3-jogo não encontrada")
origens[0]["OriginPath"] = sys.argv[3]
json.dump(dados, open(sys.argv[2], "w"))
PY
    echo "no ar: $antes → $versao"
    mudar cloudfront update-distribution --id "$DIST_ID" --if-match "$etag" --distribution-config "file://$novo" \
        --query Distribution.Status --output text
    if [ "$ENSAIO" != "1" ]; then
        echo "esperando o CloudFront propagar (alguns minutos)..."
        aws cloudfront wait distribution-deployed --id "$DIST_ID"
    fi
    invalidar "/*"
    if ! gravar_no_historico "$(date -u +%Y-%m-%dT%H:%M:%SZ) $versao (antes: $antes)"; then
        echo "ATENÇÃO: $versao ESTÁ no ar, mas o histórico de versões não foi gravado (credencial?)." >&2
        echo "Renove a credencial e rode: bash tools/publicar_web.sh registrar $versao $antes" >&2
        exit 1
    fi
    echo "$versao no ar."
}

# Guarda só as últimas $GUARDAR versões; nunca apaga a do ar nem a que estava antes dela (o rollback).
limpar_antigas() {
    local no_ar anterior total
    no_ar=$(versao_no_ar)
    anterior=$(ler_historico | awk -v v="$no_ar" '$2 != v {u = $2} END {print u}')
    mapfile -t todas < <(versoes_guardadas)
    total=${#todas[@]}
    [ "$total" -le "$GUARDAR" ] && return
    for v in "${todas[@]:0:$((total - GUARDAR))}"; do
        if [ "$v" = "$no_ar" ] || [ "$v" = "$anterior" ]; then continue; fi
        echo "apagando a versão antiga $v"
        mudar s3 rm "s3://$BUCKET/releases/$v/" --recursive --only-show-errors
    done
}

# ---------- listar, ativar, rollback (não reenviam nada) ----------
if [ "$MODO" = "listar" ] || [ "$MODO" = "ativar" ] || [ "$MODO" = "rollback" ]; then
    [ -n "$DIST_ID" ] || { echo "Falta $ESTADO (distribuição)." >&2; exit 1; }
fi
if [ "$MODO" = "listar" ]; then
    NO_AR=$(versao_no_ar)
    echo "No ar: $NO_AR"
    echo "Guardadas:"
    versoes_guardadas | while read -r v; do
        if [ "$v" = "$NO_AR" ]; then echo "  $v  (no ar)"; else echo "  $v"; fi
    done
    echo "Últimas ativações:"
    ler_historico | tail -5 | sed 's/^/  /'
    exit 0
fi
if [ "$MODO" = "registrar" ]; then
    [[ "$ALVO" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] && [[ "$ANTES_ARG" =~ ^(v[0-9]+\.[0-9]+\.[0-9]+|raiz)$ ]] ||
        { echo "Uso: bash tools/publicar_web.sh registrar vX.Y.Z vA.B.C   (a versão ativada e a que estava antes)" >&2; exit 2; }
    credencial_valida
    if ler_historico | grep -q " $ALVO (antes: $ANTES_ARG)"; then echo "Já registrado: $ALVO (antes: $ANTES_ARG)."; exit 0; fi
    gravar_no_historico "$(date -u +%Y-%m-%dT%H:%M:%SZ) $ALVO (antes: $ANTES_ARG)" || exit 1
    echo "Registrado no histórico: $ALVO (antes: $ANTES_ARG)."
    exit 0
fi
if [ "$MODO" = "ativar" ]; then
    [[ "$ALVO" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "Uso: bash tools/publicar_web.sh ativar vX.Y.Z" >&2; exit 2; }
    ativar "$ALVO"
    exit 0
fi
if [ "$MODO" = "rollback" ]; then
    NO_AR=$(versao_no_ar)
    ANTERIOR=$(ler_historico | awk -v v="$NO_AR" '$2 != v {u = $2} END {print u}')
    if [ -z "$ANTERIOR" ]; then   # sem histórico: a versão guardada logo abaixo da atual
        ANTERIOR=$(versoes_guardadas | awk -v v="$NO_AR" '$0 == v {print p; exit} {p = $0}')
    fi
    [ -n "$ANTERIOR" ] || { echo "Não há versão anterior guardada para voltar." >&2; exit 1; }
    echo "rollback: $NO_AR → $ANTERIOR"
    ativar "$ANTERIOR"
    exit 0
fi

# ---------- migrar: a raiz do bucket vira releases/v1.0.0 (uma vez só) ----------
if [ "$MODO" = "migrar" ]; then
    [ -n "$DIST_ID" ] || { echo "Falta $ESTADO (distribuição)." >&2; exit 1; }
    if existe_versao "$VERSAO_MIGRADA"; then
        echo "releases/$VERSAO_MIGRADA já existe: a migração foi feita."
    else
        # Cópia dentro do S3 (nada passa pelo computador); mantém o tipo e o cache de cada arquivo.
        for f in index.html index.js index.wasm index.data auth.js menu.jpg config.json; do
            mudar s3 cp "s3://$BUCKET/$f" "s3://$BUCKET/releases/$VERSAO_MIGRADA/$f" --only-show-errors
        done
        mudar s3 cp "s3://$BUCKET/assets/musics/" "s3://$BUCKET/releases/$VERSAO_MIGRADA/assets/musics/" --recursive --only-show-errors
    fi
    aplicar_politica
    ativar "$VERSAO_MIGRADA" recem_enviada
    exit 0
fi

# ---------- 1. versão e pacote ----------
VERSAO_ARQ=$(tr -d ' \r\n' < VERSAO)
VERSAO="v$VERSAO_ARQ"
if [ "$MODO" = "publicar" ]; then
    if [[ ! "$VERSAO_ARQ" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
        echo "VERSAO é '$VERSAO_ARQ': versão de desenvolvimento não vai para o ar. Troque para X.Y.Z antes." >&2
        exit 1
    fi
fi
if [ "$MODO" = "publicar" ] || [ "$MODO" = "previa" ]; then
    if [ ! -f web/config.local.json ]; then
        echo "Falta web/config.local.json (API e login). Configure antes de publicar." >&2
        exit 1
    fi
    if ! grep -qE "ecosVersao ?= ?[\"']$VERSAO_ARQ[\"']" build-web/index.html; then   # exata: 1.1.0-dev não serve
        echo "build-web/index.html não é da versão $VERSAO_ARQ. Rode cmake --build build-web antes." >&2
        exit 1
    fi
    if [ "$MODO" = "publicar" ] && ! git tag --points-at HEAD | grep -qx "$VERSAO"; then
        echo "aviso: o commit atual não tem a tag $VERSAO (crie com git tag -a $VERSAO)." >&2
    fi
fi
DIST="web/dist"
if [ "$MODO" = "publicar" ] || [ "$MODO" = "previa" ]; then
    CACHE_TAG="$VERSAO_ARQ"
    # A prévia é sobrescrita várias vezes com a mesma VERSAO -dev. Cada envio precisa de um endereço novo no
    # navegador; só a versão de lançamento é imutável e usa o número da versão como chave de cache.
    if [ "$MODO" = "previa" ]; then CACHE_TAG="$VERSAO_ARQ-$(date -u +%Y%m%d%H%M%S)-$$"; fi
    rm -rf "$DIST" && mkdir -p "$DIST/assets/musics"
    cp build-web/index.html build-web/index.js build-web/index.wasm build-web/index.data build-web/auth.js build-web/menu.jpg "$DIST/"
    cp build-web/toque.js "$DIST/" && mkdir -p "$DIST/vendor" && cp build-web/vendor/* "$DIST/vendor/"
    cp build-web/manifest.webmanifest "$DIST/" && mkdir -p "$DIST/icones" && cp build-web/icones/*.png "$DIST/icones/"
    cp web/config.local.json "$DIST/config.json"
    cp assets/musics/*.mp3 "$DIST/assets/musics/"
    # O <script src=index.js> é gerado pelo Emscripten. O HTML da prévia recebe uma chave exclusiva
    # tanto nos scripts/imagens quanto no locateFile que carrega index.wasm e index.data.
    sed -i "s#?v=$VERSAO_ARQ#?v=$CACHE_TAG#g; s#ecosCacheTag=\"$VERSAO_ARQ\"#ecosCacheTag=\"$CACHE_TAG\"#" "$DIST/index.html"
    sed -i -E "s#(src=\"?)index\\.js(\"?)#\\1index.js?v=$CACHE_TAG\\2#" "$DIST/index.html"
    grep -q "index.js?v=$CACHE_TAG" "$DIST/index.html" || { echo "Não consegui pôr a chave de cache no index.js." >&2; exit 1; }
    grep -Fq "window.ecosCacheTag=\"$CACHE_TAG\"" "$DIST/index.html" || { echo "Não consegui pôr a chave de cache no WebAssembly." >&2; exit 1; }
    echo "pacote $VERSAO: $(du -sh "$DIST" | cut -f1)"
fi

# ---------- prévia: ecosdederry.click/previa/ (releases/previa/), sem mexer no que está no ar ----------
# O CloudFront ganha (uma vez) uma segunda origem, o MESMO bucket com origin path /releases, e o caminho /previa/*
# apontando para ela: /previa/index.html → s3://<bucket>/releases/previa/index.html. A origem do jogo no ar
# (s3-jogo) e o rollback não mudam. Custo zero: mesma distribuição, mesmo bucket.
garantir_previa() {
    local cfg="$TMP/cf_previa.json" novo="$TMP/cf_previa_novo.json" etag precisa
    aws cloudfront get-distribution-config --id "$DIST_ID" > "$cfg"
    etag=$(python -c "import json,sys;print(json.load(open(sys.argv[1]))['ETag'])" "$cfg")
    precisa=$(python - "$cfg" "$novo" <<'PY'
import copy, json, sys
dados = json.load(open(sys.argv[1]))["DistributionConfig"]
origens = dados["Origins"]["Items"]
if any(o["Id"] == "s3-previa" for o in origens):
    print("nao")
    sys.exit()
jogo = next(o for o in origens if o["Id"] == "s3-jogo")
previa = copy.deepcopy(jogo)
previa["Id"], previa["OriginPath"] = "s3-previa", "/releases"
origens.append(previa)
dados["Origins"]["Quantity"] = len(origens)
comportamento = copy.deepcopy(dados["DefaultCacheBehavior"])
comportamento["PathPattern"] = "/previa/*"
comportamento["TargetOriginId"] = "s3-previa"
cb = dados.setdefault("CacheBehaviors", {"Quantity": 0})
cb.setdefault("Items", []).append(comportamento)
cb["Quantity"] = len(cb["Items"])
json.dump(dados, open(sys.argv[2], "w"))
print("sim")
PY
)
    if [ "$precisa" = "sim" ]; then
        echo "CloudFront: criando o caminho /previa/ (uma vez só)"
        mudar cloudfront update-distribution --id "$DIST_ID" --if-match "$etag" --distribution-config "file://$novo"             --query Distribution.Status --output text
        if [ "$ENSAIO" != "1" ]; then
            echo "esperando o CloudFront propagar (alguns minutos)..."
            aws cloudfront wait distribution-deployed --id "$DIST_ID"
        fi
    fi
}
if [ "$MODO" = "previa" ]; then
    [ -n "$DIST_ID" ] || { echo "Falta $ESTADO (distribuição)." >&2; exit 1; }
    garantir_previa
    enviar_pasta "s3://$BUCKET/releases/previa"
    invalidar "/previa/*"
    echo "prévia $VERSAO_ARQ (o jogo no ar continua: $(versao_no_ar))"
    echo "  https://ecosdederry.click/previa/index.html?jogar"
    exit 0
fi

# ---------- 2. bucket privado ----------
if ! aws s3api head-bucket --bucket "$BUCKET" 2>/dev/null; then
    if [ "$REGIAO" = "us-east-1" ]; then mudar s3api create-bucket --bucket "$BUCKET" --region "$REGIAO" > /dev/null
    else mudar s3api create-bucket --bucket "$BUCKET" --region "$REGIAO" --create-bucket-configuration LocationConstraint="$REGIAO" > /dev/null; fi
    echo "bucket criado: $BUCKET"
fi
mudar s3api put-public-access-block --bucket "$BUCKET" --public-access-block-configuration \
    BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
mudar s3api put-bucket-encryption --bucket "$BUCKET" --server-side-encryption-configuration \
    '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"AES256"}}]}'
# Etiqueta de custo: o orçamento ecos-de-derry-mensal soma só o que tem projeto=ecos-de-derry.
mudar s3api put-bucket-tagging --bucket "$BUCKET" --tagging 'TagSet=[{Key=projeto,Value=ecos-de-derry}]'

# ---------- 3. CloudFront (OAC + distribuição) ----------
if [ -z "$DIST_ID" ]; then
    [ "$ENSAIO" = "1" ] && { echo "[ensaio] criaria a distribuição do CloudFront"; exit 0; }
    OAC_ID=$(aws cloudfront create-origin-access-control --origin-access-control-config \
        "{\"Name\":\"$BUCKET-oac\",\"SigningProtocol\":\"sigv4\",\"SigningBehavior\":\"always\",\"OriginAccessControlOriginType\":\"s3\"}" \
        --query OriginAccessControl.Id --output text)
    CONFIG=$(cat <<JSON
{
  "CallerReference": "it-ecos-de-derry-$(date +%s)",
  "Comment": "IT: Ecos de Derry (web)",
  "Enabled": true,
  "DefaultRootObject": "index.html",
  "HttpVersion": "http2and3",
  "PriceClass": "PriceClass_All",
  "Origins": {"Quantity": 1, "Items": [{
      "Id": "s3-jogo", "DomainName": "$BUCKET.s3.$REGIAO.amazonaws.com",
      "OriginAccessControlId": "$OAC_ID",
      "S3OriginConfig": {"OriginAccessIdentity": ""}}]},
  "DefaultCacheBehavior": {
      "TargetOriginId": "s3-jogo",
      "ViewerProtocolPolicy": "redirect-to-https",
      "Compress": true,
      "CachePolicyId": "658327ea-f89d-4fab-a63d-7e88639e58f6",
      "ResponseHeadersPolicyId": "67f7725c-6f97-4210-82d7-5512b31e9d03",
      "AllowedMethods": {"Quantity": 2, "Items": ["GET", "HEAD"], "CachedMethods": {"Quantity": 2, "Items": ["GET", "HEAD"]}}}
}
JSON
)
    DIST_ID=$(aws cloudfront create-distribution --distribution-config "$CONFIG" --query Distribution.Id --output text)
    ARN=$(aws cloudfront get-distribution --id "$DIST_ID" --query Distribution.ARN --output text)
    aws cloudfront tag-resource --resource "$ARN" --tags 'Items=[{Key=projeto,Value=ecos-de-derry}]'
    DOMINIO=$(aws cloudfront get-distribution --id "$DIST_ID" --query Distribution.DomainName --output text)
    printf '{"bucket": "%s", "regiao": "%s", "distribuicao": "%s", "dominio": "%s"}\n' "$BUCKET" "$REGIAO" "$DIST_ID" "$DOMINIO" > "$ESTADO"
    aplicar_politica
    echo "distribuição criada: $DIST_ID ($DOMINIO)"
fi

if [ "$MODO" = "preparar" ]; then
    DOMINIO=$(aws cloudfront get-distribution --id "$DIST_ID" --query Distribution.DomainName --output text)
    echo "infraestrutura estática pronta: https://$DOMINIO/"
    exit 0
fi

# ---------- 4. a versão nova em releases/vX.Y.Z/ ----------
if existe_versao "$VERSAO" && [ "${ECOS_SUBSTITUIR:-0}" != "1" ]; then
    echo "releases/$VERSAO já existe. Versão publicada não se sobrescreve: suba o número em VERSAO." >&2
    echo "(Só para refazer um envio que falhou no meio: ECOS_SUBSTITUIR=1.)" >&2
    exit 1
fi
NO_AR=$(versao_no_ar)
if [ "$NO_AR" = "raiz" ]; then
    echo "O CloudFront ainda lê a raiz do bucket. Rode antes: bash tools/publicar_web.sh migrar" >&2
    exit 1
fi
aplicar_politica
P="s3://$BUCKET/releases/$VERSAO"
enviar_pasta "$P"
echo "guardada: releases/$VERSAO (versão no ar até agora: $NO_AR)"
ativar "$VERSAO" recem_enviada
limpar_antigas
DOMINIO=$(aws cloudfront get-distribution --id "$DIST_ID" --query Distribution.DomainName --output text)
echo "publicado $VERSAO: https://$DOMINIO/  (para voltar: bash tools/publicar_web.sh rollback)"
