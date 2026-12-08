// Valida módulos de aulas num Chrome headless (via CDP).
// uso: node dev/validar.mjs m06-react [m07-react-pratica ...]   (sem argumentos = todos os arquivos de aulas/)
import { spawn } from "node:child_process";
import { readdirSync, mkdtempSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let mods = process.argv.slice(2);
if (!mods.length) mods = readdirSync(join(raiz, "aulas")).filter(f => f.endsWith(".js")).map(f => f.replace(/\.js$/, ""));
const CHROME = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(p => { try { readdirSync(dirname(p)); return true; } catch { return false; } });
const porta = 9300 + Math.floor(Math.random() * 600);
const perfil = mkdtempSync(join(tmpdir(), "pw-chrome-"));
const ch = spawn(CHROME, [`--remote-debugging-port=${porta}`, "--headless=new", `--user-data-dir=${perfil}`, "--no-first-run", "--disable-gpu", "--allow-file-access-from-files", "--window-size=1280,900", "about:blank"], { stdio: "ignore" });
const dorme = ms => new Promise(r => setTimeout(r, ms));
let alvo;
for (let i = 0; i < 60 && !alvo; i++) {
  await dorme(250);
  try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json()).find(t => t.type === "page"); } catch {}
}
if (!alvo) { console.error("Chrome não abriu"); ch.kill(); process.exit(2); }
const ws = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener("open", r, { once: true }));
let seq = 0; const pend = new Map();
ws.addEventListener("message", ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const cdp = (method, params = {}) => new Promise(r => { const id = ++seq; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const avalia = async expr => (await cdp("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value;

await cdp("Page.enable");
const url = pathToFileURL(join(raiz, "dev", "validar.html")).href + "?m=" + mods.join(",");
await cdp("Page.navigate", { url });
const limite = Date.now() + 30 * 60 * 1000;
let rel = null;
while (!rel && Date.now() < limite) { await dorme(1000); rel = await avalia("window.__relatorio && JSON.stringify(window.__relatorio)"); }
ws.close(); ch.kill();
if (!rel) { console.error("Tempo esgotado sem relatório"); process.exit(2); }
const R = JSON.parse(rel);
let falhas = 0;
for (const e of R.erros) { console.log("ERRO:", e); falhas++; }
for (const m of R.modulos) {
  console.log(`\n== ${m.id} (${m.aulas.length} aulas)`);
  for (const a of m.aulas) {
    if (a.problemas.length) { falhas += a.problemas.length; console.log(`  ✘ ${a.id}`); a.problemas.forEach(p => console.log("     - " + p)); }
    else console.log(`  ✔ ${a.id}${a.solucao ? ` (lab: solução ${a.solucao.length}/${a.solucao.length}, inicial ${a.inicial.filter(Boolean).length}/${a.inicial.length})` : ""}`);
  }
}
console.log(falhas ? `\n${falhas} problema(s).` : "\nTudo certo.");
process.exit(falhas ? 1 : 0);
