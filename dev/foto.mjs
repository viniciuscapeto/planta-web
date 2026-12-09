// Fotos de telas: node dev/foto.mjs <pasta-saida> <largura> "#/planta" "#/tempo" ...
// prefixe com "js:" um passo para executar JS na página atual (ex.: "js:document.querySelector('.btn').click()")
import { spawn } from "node:child_process";
import { CHROME, EXTRA, fecharChrome } from "./chrome.mjs";
import { mkdtempSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [saida, larg = "1366", ...passos] = process.argv.slice(2);
const porta = 9300 + Math.floor(Math.random() * 600);
const ch = spawn(CHROME, [...EXTRA, `--remote-debugging-port=${porta}`, "--headless=new", `--user-data-dir=${mkdtempSync(join(tmpdir(), "pwf-"))}`, "--no-first-run", "--hide-scrollbars", `--window-size=${larg},900`, "about:blank"], { stdio: "ignore" });
const dorme = ms => new Promise(r => setTimeout(r, ms));
let alvo; for (let i = 0; i < 60 && !alvo; i++) { await dorme(250); try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json()).find(t => t.type === "page"); } catch {} }
const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let seq = 0; const pend = new Map(); const erros = [];
ws.addEventListener("message", ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") erros.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++seq; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
await cdp("Runtime.enable"); await cdp("Page.enable");
await cdp("Emulation.setDeviceMetricsOverride", { width: +larg, height: 900, deviceScaleFactor: 1, mobile: +larg < 700 });
const base = pathToFileURL(process.env.BASE || join(raiz, "index.html")).href;
await cdp("Page.navigate", { url: base + "#/inicio" }); await dorme(2500);
let n = 0;
for (const p of passos) {
  if (p.startsWith("js:")) { const r = await cdp("Runtime.evaluate", { expression: p.slice(3), awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) erros.push("passo js: " + r.result.exceptionDetails.text); await dorme(1500); continue; }
  if (p.startsWith("wait:")) { await dorme(+p.slice(5)); continue; }
  const [hash, alto] = p.split("@");
  await cdp("Runtime.evaluate", { expression: `location.hash=${JSON.stringify(hash)}` }); await dorme(2200);
  const h = alto ? +alto : 900;
  await cdp("Emulation.setDeviceMetricsOverride", { width: +larg, height: h, deviceScaleFactor: 1, mobile: +larg < 700 }); await dorme(500);
  const r = await cdp("Page.captureScreenshot", { format: "png" });
  const f = join(saida, `${String(++n).padStart(2, "0")}-${hash.replace(/[^\w]+/g, "_")}.png`);
  writeFileSync(f, Buffer.from(r.result.data, "base64")); console.log(f);
}
if (erros.length) console.log("ERROS:\n" + erros.join("\n"));
ws.close(); fecharChrome(ch); process.exit(0);
