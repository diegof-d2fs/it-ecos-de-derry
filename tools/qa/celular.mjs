// Simula celular (toque) em pé e deitado: o aviso "Gire o aparelho" só aparece em pé.
import { writeFileSync } from 'node:fs';
const porta = 9333, dir = process.argv[2];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 90000);
const espera = (ms) => new Promise(r => setTimeout(r, ms));
let ws;
for (let i = 0; i < 50 && !ws; i++) {
  try { const p = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(t => t.type === 'page');
        if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch (_) {}
  await espera(200);
}
if (ws.readyState !== 1) await new Promise(r => ws.addEventListener('open', r));
let id = 0; const pend = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const cdp = (method, params = {}) => new Promise(r => { const n = ++id; pend.set(n, r); ws.send(JSON.stringify({id: n, method, params})); });
const js = async (e) => (await cdp('Runtime.evaluate', {expression: e, returnByValue: true})).result?.result?.value;
await cdp('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
await cdp('Emulation.setEmitTouchEventsForMouse', {enabled: true});
for (const [nome, w, h] of [['em_pe', 390, 844], ['deitado', 844, 390]]) {
  await cdp('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 3, mobile: true});
  await cdp('Page.navigate', {url: 'http://127.0.0.1:8765/'});
  await espera(3000);
  const r = await js(`({toque: matchMedia('(pointer: coarse)').matches, girar: getComputedStyle(document.getElementById('girar')).display,
                       aviso: getComputedStyle(document.querySelector('.so-toque')).display})`);
  const shot = await cdp('Page.captureScreenshot', {format: 'png'});
  writeFileSync(`${dir}/celular_${nome}.png`, Buffer.from(shot.result.data, 'base64'));
  console.log(nome, JSON.stringify(r));
}
const v = await (await fetch(`http://127.0.0.1:${porta}/json/version`)).json();
const b = new WebSocket(v.webSocketDebuggerUrl); await new Promise(r => b.addEventListener('open', r));
b.send(JSON.stringify({id: 1, method: 'Browser.close'})); await espera(300); process.exit(0);
