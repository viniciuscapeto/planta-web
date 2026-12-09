// abre uma página no Chrome headless, espera N s e mostra erros + uma expressão
// uso: node dev/depurar.mjs <url-relativa-a-raiz> <segundos> "<expressão JS>"
import { spawn } from "node:child_process";
import { CHROME, EXTRA, fecharChrome } from "./chrome.mjs";
import { mkdtempSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [rel, seg = "10", expr = "document.title"] = process.argv.slice(2);
const porta = 9300 + Math.floor(Math.random() * 600);
const ch = spawn(CHROME, [...EXTRA, `--remote-debugging-port=${porta}`, "--headless=new", `--user-data-dir=${mkdtempSync(join(tmpdir(), "pw-"))}`, "--no-first-run", "--window-size=1280,900", "about:blank"], { stdio: "ignore" });
const dorme = ms => new Promise(r => setTimeout(r, ms));
let alvo; for (let i = 0; i < 60 && !alvo; i++) { await dorme(250); try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json()).find(t => t.type === "page"); } catch {} }
const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let seq = 0; const pend = new Map();
ws.addEventListener("message", ev => { const m = JSON.parse(ev.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") console.log("EXCEÇÃO:", m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text, "@", m.params.exceptionDetails.url, m.params.exceptionDetails.lineNumber);
  if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) console.log("CONSOLE", m.params.type, m.params.args.map(a => a.value ?? a.description).join(" "));
  if (m.method === "Log.entryAdded") console.log("LOG", m.params.entry.level, m.params.entry.text, m.params.entry.url || "");
});
const cdp = (method, params = {}) => new Promise(r => { const id = ++seq; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
await cdp("Runtime.enable"); await cdp("Log.enable"); await cdp("Page.enable");
const url = rel.startsWith("http") ? rel : pathToFileURL(join(raiz, rel.split("?")[0])).href + (rel.includes("?") ? "?" + rel.split("?")[1] : "");
await cdp("Page.navigate", { url });
await dorme(+seg * 1000);
const r = await cdp("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
console.log("RESULTADO:", JSON.stringify(r.result?.result?.value ?? r.result, null, 1));
ws.close(); fecharChrome(ch); process.exit(0);
