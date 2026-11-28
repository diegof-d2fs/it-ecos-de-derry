// QA da Etapa 0 (28/11): a versão do arquivo VERSAO chega à página, aos endereços dos arquivos (?v=) e ao feedback.
// Uso: node tools/qa/qa_versao.mjs [pasta das fotos]   (depois de cmake --build build-web)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, BASE, espera, subirMock, mock, abrirEdge, entrarComConta, comecarJogo, placar } from './cdp.mjs';

const VERSAO = readFileSync(join(RAIZ, 'VERSAO'), 'utf8').trim();
const pasta = process.argv[2];
const {ok, falhas, erro} = placar();
const servidor = await subirMock();
const p = await abrirEdge({pastaFotos: pasta});
try {
  await p.cdp('Emulation.setDeviceMetricsOverride', {width: 1280, height: 720, deviceScaleFactor: 1, mobile: false});
  ok(await entrarComConta(p), 'entrou com a conta simulada');
  ok(await p.js(`window.ecosVersao`) === VERSAO, `window.ecosVersao = ${VERSAO}`);
  ok(await comecarJogo(p), 'jogo carregou e a capa fechou');
  const comVersao = (arq) => p.pedidos.some(u => u.startsWith(BASE + '/' + arq + '?v=' + VERSAO));
  for (const arq of ['auth.js', 'index.wasm', 'index.data', 'menu.jpg']) ok(comVersao(arq), `${arq} pedido com ?v=${VERSAO}`);
  await espera(1500);
  await p.foto('qa_versao_menu.png');
  // O número fica no canto de baixo à esquerda: ali há pixels de texto (mais claros que o fundo escuro do véu).
  const claros = await p.js(`(() => { const c = document.getElementById('tela'); const g = c.getContext('2d');
    const x0 = Math.round(c.width * 8 / 640), y0 = Math.round(c.height * 340 / 360);
    const d = g.getImageData(x0, y0, Math.round(c.width * 50 / 640), Math.round(c.height * 14 / 360)).data;
    let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 200) n++; return n; })()`);
  ok(claros > 20, `texto da versão no canto do menu (${claros} pixels claros)`);

  // Feedback: a versão vai no fim da mensagem, e uma mensagem de 5000 letras continua cabendo no limite da Lambda.
  for (const tamanho of [12, 5000]) {
    await p.js(`window.ecosAcesso.abrirFeedback(); document.getElementById('feedback-titulo').value = 'Teste da versão';
                document.getElementById('feedback-mensagem').value = 'x'.repeat(${tamanho});
                document.getElementById('feedback-form').requestSubmit(); true`);
    ok(await p.ate(`document.getElementById('feedback-estado').textContent.includes('Obrigado')`, 8000), `feedback de ${tamanho} letras enviado`);
    const msg = (await mock('/mock/estado')).ultimo_feedback?.message || '';
    ok(msg.endsWith(`Versão do jogo: ${VERSAO}`), 'mensagem termina com a versão do jogo');
    ok(msg.length <= 5000, `mensagem cabe nos 5000 da Lambda (${msg.length})`);
    await p.js(`document.getElementById('feedback-estado').textContent = ''; document.getElementById('feedback-fechar').click(); true`);
    await espera(500);
  }
} catch (e) { console.log('ERRO', e.message); erro(); }
ok(p.erros.length === 0, 'sem exceções nem diálogos na página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
console.log(falhas() ? `${falhas()} falha(s)` : 'TUDO OK');
p.fechar(); servidor.kill();
process.exit(falhas() ? 1 : 0);
