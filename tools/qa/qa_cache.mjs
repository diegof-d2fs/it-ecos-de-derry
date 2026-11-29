// QA do cache (28/11, pedido do Diego: "quem já abriu o jogo tem que pegar a versão nova"): um jogador que VOLTA.
// 1) abre a prévia publicada (a versão antiga) e deixa o navegador guardar tudo no cache;
// 2) publica a prévia nova (tools/publicar_web.sh previa);
// 3) abre de novo no MESMO navegador, como uma pessoa abre (sem recarga forçada, cache intacto);
// 4) confere que chegou a versão nova: outra chave de cache e o .wasm baixado da rede com a chave nova.
// Uso: node tools/qa/qa_cache.mjs   (precisa das credenciais da AWS: publica a prévia de verdade)
import { execSync } from 'node:child_process';
import { RAIZ, espera, abrirEdge, placar } from './cdp.mjs';

const URL = 'https://ecosdederry.click/previa/index.html';
const {ok, falhas, erro} = placar();
const p = await abrirEdge({porta: 9341});

async function abrirComoJogador(rotulo) {
  await p.cdp('Page.navigate', {url: URL});   // navegação comum: o navegador usa o cache que tiver
  if (await p.ate(`!document.getElementById('acesso').hidden && !document.getElementById('sem-conta').disabled`, 30000))
    await p.js(`document.getElementById('sem-conta').click(); true`);
  ok(await p.ate(`typeof window.ecosCarregou === 'function'`, 180000), `${rotulo}: o jogo carregou`);
  return p.js(`(() => {
    const r = performance.getEntriesByType('resource').filter(e => /index\\.(wasm|data|js)/.test(e.name))
      .map(e => ({nome: e.name.replace(/^.*\\//, ''), bytes: e.transferSize}));
    const nav = performance.getEntriesByType('navigation')[0];
    return {chave: window.ecosCacheTag || window.ecosVersao, versao: window.ecosVersao, html: nav ? nav.transferSize : -1, r};
  })()`);
}

try {
  const antes = await abrirComoJogador('versão antiga');
  console.log('     antes:', JSON.stringify(antes));
  await espera(2000);
  console.log('     publicando a prévia nova (alguns minutos)...');
  execSync('bash tools/publicar_web.sh previa', {cwd: RAIZ, stdio: 'inherit'});
  const depois = await abrirComoJogador('ao voltar');
  console.log('     depois:', JSON.stringify(depois));
  ok(depois.chave && depois.chave !== antes.chave, `chave de cache nova (${antes.chave} → ${depois.chave})`);
  ok(depois.html > 0, `o index.html veio da rede, não do cache (${depois.html} bytes)`);
  const wasm = depois.r.find(e => e.nome.startsWith('index.wasm'));
  ok(wasm && wasm.nome.includes(depois.chave), `o .wasm pedido com a chave nova (${wasm && wasm.nome})`);
  ok(wasm && wasm.bytes > 0, `o .wasm novo baixado da rede (${wasm && wasm.bytes} bytes)`);
} catch (err) { console.log('ERRO', err.message); erro(); }
ok(p.erros.length === 0, 'sem exceções nem diálogos na página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
console.log(falhas() ? `${falhas()} falha(s)` : 'TUDO OK');
p.fechar();
process.exit(falhas() ? 1 : 0);
