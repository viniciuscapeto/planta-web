/* Planta Web: motor das aulas
   - md(): markdown enxuto das aulas
   - hl(): realce de código
   - Editor: textarea com realce sobreposto
   - montar(): transforma os arquivos do aluno num documento para o iframe (web, js, ts, react, sql)
   - Lab: editor + resultado + console + testes automáticos
*/
"use strict";
const PW = window.PW = window.PW || {};

/* ---------- utilidades ---------- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k === "html") e.innerHTML = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
};
PW.esc = esc; PW.el = el;

/* ---------- progresso (localStorage) ---------- */
const CHAVE = "planta-web";
const P = PW.P = (() => {
  let d; try { d = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (_) { d = {}; }
  d.feitas ??= {}; d.labs ??= {}; d.quiz ??= {}; d.codigo ??= {}; d.plano ??= {}; d.vistas ??= {};
  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (_) {} };
  return { d, salvar };
})();

/* ---------- realce de código ---------- */
const KW = "await|async|break|case|catch|class|const|continue|default|delete|do|else|export|extends|finally|for|from|function|if|import|in|instanceof|let|new|of|return|static|super|switch|this|throw|try|typeof|var|void|while|yield|as|interface|type|enum|implements|readonly|keyof|satisfies|declare|namespace|true|false|null|undefined";
const SQLKW = "select|from|where|and|or|not|insert|into|values|update|set|delete|create|table|primary|key|references|foreign|join|left|right|inner|outer|full|on|group|by|order|having|limit|offset|as|distinct|count|sum|avg|min|max|null|is|in|like|ilike|between|case|when|then|else|end|with|returning|default|unique|index|serial|integer|int|bigint|text|varchar|boolean|timestamp|timestamptz|date|numeric|now|alter|add|drop|column|if|exists|cascade|begin|commit|rollback|asc|desc|union|all|over|partition|row_number|coalesce|true|false|constraint|check|generated|always|identity|jsonb|uuid|explain|analyze|view|trigger|function|returns|language|plpgsql|exists";
const REGRAS = {
  js: [["c", /\/\/[^\n]*|\/\*[\s\S]*?\*\//], ["s", /`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/], ["t", /<\/?[A-Za-z][\w.:-]*|\/>/], ["k", new RegExp(`\\b(?:${KW})\\b`)], ["n", /\b\d[\d_.]*\b/], ["f", /\b[A-Za-z_$][\w$]*(?=\s*\()/], ["y", /\b[A-Z][\w$]*\b/]],
  css: [["c", /\/\*[\s\S]*?\*\//], ["s", /"[^"\n]*"|'[^'\n]*'/], ["k", /@[\w-]+/], ["p", /--[\w-]+|[\w-]+(?=\s*:[^;{}\n]*[;}\n])/], ["n", /-?\b\d[\d.]*(?:px|rem|em|%|vh|vw|fr|s|ms|deg|ch|dvh|svh|cqi)?\b|#[0-9a-fA-F]{3,8}\b/], ["f", /\b[\w-]+(?=\()/]],
  html: [["c", /<!--[\s\S]*?-->/], ["t", /<\/?[\w-]+|\/?>/], ["a", /\b[\w:@.-]+(?==)/], ["s", /"[^"]*"|'[^']*'/]],
  sql: [["c", /--[^\n]*/], ["s", /'(?:''|[^'])*'/], ["k", new RegExp(`\\b(?:${SQLKW})\\b`, "i")], ["n", /\b\d[\d.]*\b/]],
  bash: [["c", /(?:^|\s)#[^\n]*/], ["s", /"[^"\n]*"|'[^'\n]*'/], ["k", /(?:^|\n)\s*(?:\$ )?(?:npm|pnpm|npx|node|git|cd|mkdir|docker|curl|code|bun|deno|vercel|psql)\b/], ["p", /\s--?[\w-]+/]],
};
REGRAS.jsx = REGRAS.ts = REGRAS.tsx = REGRAS.javascript = REGRAS.typescript = REGRAS.react = REGRAS.json = REGRAS.js;
REGRAS.web = REGRAS.htm = REGRAS.xml = REGRAS.svg = REGRAS.html;
REGRAS.sh = REGRAS.shell = REGRAS.powershell = REGRAS.ps = REGRAS.bash;
const RXCACHE = {};
function hl(code, lang) {
  const regras = REGRAS[(lang || "").toLowerCase()];
  if (!regras) return esc(code);
  const rx = RXCACHE[lang] ??= new RegExp(regras.map(([, r]) => `(${r.source})`).join("|"), "g" + (lang === "sql" ? "i" : ""));
  let out = "", last = 0, m;
  rx.lastIndex = 0;
  while ((m = rx.exec(code))) {
    if (m[0] === "") { rx.lastIndex++; continue; }
    const i = m.slice(1).findIndex(x => x !== undefined);
    out += esc(code.slice(last, m.index)) + `<span class="h${regras[i][0]}">${esc(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last));
}
PW.hl = hl;

/* ---------- markdown enxuto ----------
   ## título, ### subtítulo, parágrafos, listas (- e 1.), **negrito**, *itálico*, ‹código›, [link](url)
   > nota   >! cuidado   >⏳ antes × hoje   >💡 dica
   ~~~lang | rótulo    bloco de código estático
   ~~~live web|js|ts|react|sql | rótulo   bloco executável
   | tabela | com | barras |
*/
function inline(s) {
  const codes = [];
  s = s.replace(/‹([^›]*)›/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s)
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, "$1<i>$2</i>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => u.startsWith("#") ? `<a href="${u}">${t}</a>` : `<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`);
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[+i])}</code>`);
}
PW.inline = inline;
function md(src, ctx = {}) {
  const linhas = String(src).replace(/\r/g, "").replace(/^\n+|\s+$/g, "").split("\n");
  const frag = document.createDocumentFragment();
  let i = 0, par = [];
  const fechaPar = () => { if (par.length) { frag.append(el("p", { html: inline(par.join(" ")) })); par = []; } };
  while (i < linhas.length) {
    const L = linhas[i];
    let m;
    if ((m = L.match(/^~~~\s*([^\s|]*)\s*([^\s|]*)\s*(?:\|\s*(.*))?$/))) {
      fechaPar();
      const corpo = [];
      i++;
      while (i < linhas.length && !/^~~~\s*$/.test(linhas[i])) corpo.push(linhas[i++]);
      i++;
      const codigo = corpo.join("\n");
      if (m[1] === "live") {
        const tipo = m[2] || "web";
        frag.append(Vivo(tipo, codigo, m[3], ctx));
      } else {
        const lang = m[1] || "txt", rot = (m[3] || m[2] || "").trim();
        const box = el("div", { class: "code" + (/antes|\bera\b|antigamente|\b(19|20[01])\d\b/i.test(rot) ? " antes" : /hoje|moderno|2026|agora/i.test(rot) ? " hoje" : "") });
        box.append(el("div", { class: "code-hd" }, el("span", {}, rot || lang), el("button", { class: "cp", title: "Copiar", onclick: e => { navigator.clipboard?.writeText(codigo); e.target.textContent = "copiado ✓"; setTimeout(() => e.target.textContent = "copiar", 1200); } }, "copiar")));
        box.append(el("pre", { html: hl(codigo, lang) }));
        frag.append(box);
      }
      continue;
    }
    if (/^\s*$/.test(L)) { fechaPar(); i++; continue; }
    if ((m = L.match(/^(#{2,4})\s+(.*)/))) { fechaPar(); frag.append(el("h" + m[1].length, { html: inline(m[2]) })); i++; continue; }
    if ((m = L.match(/^>(!|⏳|💡)?\s?(.*)/))) {
      fechaPar();
      const tipo = m[1], buf = [m[2]];
      i++;
      while (i < linhas.length && /^>\s?/.test(linhas[i]) && !/^>(!|⏳|💡)/.test(linhas[i])) buf.push(linhas[i++].replace(/^>\s?/, ""));
      const cls = { "!": "cuidado", "⏳": "tempo", "💡": "dica" }[tipo] || "nota";
      const rot = { cuidado: "Atenção", tempo: "Antes × hoje", dica: "Dica", nota: "Nota" }[cls];
      const c = el("aside", { class: "call " + cls }, el("b", { class: "call-rot" }, rot));
      c.append(md(buf.join("\n"), ctx));
      frag.append(c);
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(L)) {
      fechaPar();
      const ord = /^\s*\d+\./.test(L);
      const lista = el(ord ? "ol" : "ul");
      while (i < linhas.length && /^\s*([-*]|\d+\.)\s+/.test(linhas[i])) {
        let item = linhas[i].replace(/^\s*([-*]|\d+\.)\s+/, "");
        i++;
        while (i < linhas.length && /^\s{2,}\S/.test(linhas[i]) && !/^\s*([-*]|\d+\.)\s+/.test(linhas[i])) item += " " + linhas[i++].trim();
        const chk = item.match(/^\[( |x)\]\s+(.*)/);
        lista.append(chk ? el("li", { class: "chk", html: (chk[1] === "x" ? "☑ " : "☐ ") + inline(chk[2]) }) : el("li", { html: inline(item) }));
      }
      frag.append(lista);
      continue;
    }
    if (/^\|.*\|\s*$/.test(L)) {
      fechaPar();
      const rows = [];
      while (i < linhas.length && /^\|.*\|\s*$/.test(linhas[i])) rows.push(linhas[i++]);
      const cel = r => r.trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim());
      const head = cel(rows[0]);
      const body = rows.slice(/^\|[\s:|-]+\|$/.test(rows[1] || "") ? 2 : 1).map(cel);
      const t = el("table", { class: "tab" });
      t.append(el("thead", {}, el("tr", {}, head.map(h => el("th", { html: inline(h) })))));
      t.append(el("tbody", {}, body.map(r => el("tr", {}, r.map(c => el("td", { html: inline(c) }))))));
      frag.append(el("div", { class: "tab-wrap" }, t));
      continue;
    }
    par.push(L.trim());
    i++;
  }
  fechaPar();
  return frag;
}
PW.md = md;

/* ---------- colunas redimensionáveis em qualquer tabela ---------- */
PW.redimensionar = function (raiz) {
  raiz.querySelectorAll("table:not([data-rz])").forEach(t => {
    t.dataset.rz = 1;
    t.querySelectorAll("th").forEach(th => {
      const h = el("span", { class: "rz", title: "Arraste para ajustar a largura" });
      th.append(h);
      h.addEventListener("pointerdown", e => {
        e.preventDefault();
        const x0 = e.clientX, w0 = th.offsetWidth;
        t.style.tableLayout = "fixed";
        t.querySelectorAll("th").forEach(o => { if (!o.style.width) o.style.width = o.offsetWidth + "px"; });
        const mv = ev => { th.style.width = Math.max(48, w0 + ev.clientX - x0) + "px"; };
        const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); };
        addEventListener("pointermove", mv); addEventListener("pointerup", up);
      });
    });
  });
};

/* ---------- editor com realce ---------- */
function Editor(valor, lang, aoMudar, aoRodar) {
  const pre = el("pre", { class: "ed-hl", "aria-hidden": "true" });
  const gut = el("div", { class: "ed-gut", "aria-hidden": "true" });
  const ta = el("textarea", { class: "ed-ta", spellcheck: "false", autocapitalize: "off", autocomplete: "off", "aria-label": "Editor de código" });
  const box = el("div", { class: "ed" }, gut, el("div", { class: "ed-area" }, pre, ta));
  const pinta = () => {
    pre.innerHTML = hl(ta.value, lang) + "\n";
    const n = ta.value.split("\n").length;
    if (gut.childElementCount !== n) gut.innerHTML = Array.from({ length: n }, (_, k) => `<span>${k + 1}</span>`).join("");
  };
  ta.value = valor;
  ta.addEventListener("input", () => { pinta(); aoMudar && aoMudar(ta.value); });
  ta.addEventListener("scroll", () => { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; gut.scrollTop = ta.scrollTop; });
  ta.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); aoRodar && aoRodar(); return; }
    const { selectionStart: a, selectionEnd: b, value: v } = ta;
    if (e.key === "Tab") {
      e.preventDefault();
      if (a === b && !e.shiftKey) { ta.setRangeText("  ", a, b, "end"); }
      else {
        const ini = v.lastIndexOf("\n", a - 1) + 1, bloco = v.slice(ini, b);
        const novo = e.shiftKey ? bloco.replace(/^ {1,2}/gm, "") : bloco.replace(/^/gm, "  ");
        ta.setRangeText(novo, ini, b, "select");
      }
      ta.dispatchEvent(new Event("input"));
    } else if (e.key === "Enter") {
      const ini = v.lastIndexOf("\n", a - 1) + 1, ind = v.slice(ini, a).match(/^\s*/)[0];
      const extra = /[{([>]\s*$/.test(v.slice(ini, a)) && !/<\/[\w-]*>\s*$/.test(v.slice(ini, a)) ? "  " : "";
      e.preventDefault();
      ta.setRangeText("\n" + ind + extra, a, b, "end");
      ta.dispatchEvent(new Event("input"));
    }
  });
  pinta();
  return { box, get valor() { return ta.value; }, set valor(v) { ta.value = v; pinta(); }, foco: () => ta.focus() };
}
PW.Editor = Editor;

/* ---------- carregadores (CDN) ---------- */
const CDN = {
  babel: "https://cdn.jsdelivr.net/npm/@babel/standalone@7.27.0/babel.min.js",
  react: "https://cdn.jsdelivr.net/npm/react@19.1.0/+esm",
  reactDom: "https://cdn.jsdelivr.net/npm/react-dom@19.1.0/client/+esm",
  pglite: "https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.2.17/dist/index.js",
};
PW.CDN = CDN;
let babelP = null;
function carregarBabel() {
  if (window.Babel) return Promise.resolve(window.Babel);
  return babelP ??= new Promise((ok, erro) => {
    const s = el("script", { src: CDN.babel });
    s.onload = () => ok(window.Babel);
    s.onerror = () => { babelP = null; erro(new Error("Não consegui baixar o compilador (Babel). Verifique a internet e tente de novo.")); };
    document.head.append(s);
  });
}
PW.carregarBabel = carregarBabel;

function erroBabel(e, arquivo) {
  const msg = String(e.message || e).replace(/^.*?: /, "").split("\n")[0];
  const lin = e.loc ? ` (linha ${e.loc.line}, coluna ${e.loc.column + 1})` : "";
  return new Error(`Erro de sintaxe em ${arquivo}${lin}: ${msg}`);
}

/* ---------- harness injetado no iframe ---------- */
const HARNESS = `(function(){
var RID=__RID__;
function send(m){m.__pw=1;m.rid=RID;try{parent.postMessage(m,"*")}catch(_){}}
function fmt(v){try{
 if(typeof v==="string")return v;
 if(v instanceof Error)return v.name+": "+v.message;
 if(typeof Element!=="undefined"&&v instanceof Element)return "<"+v.tagName.toLowerCase()+(v.id?"#"+v.id:"")+">";
 if(typeof v==="function")return "ƒ "+(v.name||"anônima")+"()";
 if(v===undefined)return "undefined";
 if(typeof v==="symbol"||typeof v==="bigint")return String(v)+(typeof v==="bigint"?"n":"");
 if(v instanceof Promise)return "Promise { … }";
 var s=JSON.stringify(v,function(k,x){if(x instanceof Map)return {"Map":Object.fromEntries(x)};if(x instanceof Set)return {"Set":Array.from(x)};if(typeof x==="bigint")return x+"n";if(typeof x==="function")return "ƒ "+(x.name||"")+"()";if(x===undefined)return "undefined";return x},2);
 return s===undefined?String(v):s.length<70?s.replace(/\\n\\s*/g," "):s;
}catch(_){return String(v)}}
window.__logs=[];window.__erros=[];
["log","info","warn","error","table","debug"].forEach(function(n){var o=console[n];console[n]=function(){var a=Array.prototype.slice.call(arguments);var txt=a.map(fmt).join(" ");window.__logs.push(txt);send({t:"log",n:n,txt:txt});try{o.apply(console,a)}catch(_){}}});
addEventListener("error",function(e){var m=(e.error&&e.error.name?e.error.name+": "+e.error.message:e.message)+(e.lineno&&!window.__semLinha?" (linha "+e.lineno+")":"");window.__erros.push(m);send({t:"log",n:"error",txt:m})});
addEventListener("unhandledrejection",function(e){var m="Promise rejeitada: "+fmt(e.reason);window.__erros.push(m);send({t:"log",n:"error",txt:m})});
var AF=Object.getPrototypeOf(async function(){}).constructor;
function espera(ms){return new Promise(function(r){setTimeout(r,ms)})}
function pega(s){if(typeof s!=="string")return s;var e=document.querySelector(s);if(!e)throw new Error("Não encontrei o elemento "+s);return e}
var t={doc:document,win:window,
 $:function(s){return document.querySelector(s)},
 $$:function(s){return Array.prototype.slice.call(document.querySelectorAll(s))},
 get logs(){return window.__logs},get erros(){return window.__erros},
 get results(){return window.__results},get db(){return window.__db},
 wait:espera,
 text:function(s){var e=typeof s==="string"?document.querySelector(s):s;return e?e.textContent.replace(/\\s+/g," ").trim():""},
 css:function(s,p){return getComputedStyle(pega(s))[p]},
 click:async function(s){pega(s).click();await espera(80)},
 type:async function(s,v){var e=pega(s);var proto=Object.getPrototypeOf(e);var d=Object.getOwnPropertyDescriptor(proto,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));await espera(80)},
 submit:async function(s){var f=pega(s);if(f.requestSubmit)f.requestSubmit();else f.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}));await espera(120)},
 until:async function(fn,ms){var fim=Date.now()+(ms||3000);while(Date.now()<fim){try{var r=await fn();if(r)return r}catch(_){}await espera(50)}return false},
 has:function(re){return window.__logs.some(function(l){return re instanceof RegExp?re.test(l):l.indexOf(re)>=0})}
};
window.__t=t;
addEventListener("message",async function(ev){var m=ev.data;if(!m||m.t!=="testar")return;
 t.src=m.src||{};var fim=Date.now()+50000;while(!window.__pronto&&Date.now()<fim)await espera(50);
 if(!window.__pronto){send({t:"res",res:m.testes.map(function(){return{ok:false,msg:"O código não terminou de rodar: veja os erros no console."}})});return}
 await espera(60);
 var res=[];
 for(var i=0;i<m.testes.length;i++){
  try{var r=await new AF("t",m.testes[i])(t);res.push(r===true?{ok:true}:{ok:false,msg:typeof r==="string"?r:null})}
  catch(e){res.push({ok:false,msg:"Erro ao conferir: "+(e&&e.message||e)})}
 }
 send({t:"res",res:res});
});
})();`;

const BASE_CSS = `:root{color-scheme:light}body{font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;margin:12px;color:#17212e}`;

let RIDS = 0;
/* monta o documento do iframe. Retorna {html, rid} ou lança erro de compilação */
async function montar(tipo, arq, setup) {
  const rid = ++RIDS;
  const harness = `<script>${HARNESS.replace("__RID__", rid)}<\/script>`;
  const fim = `<script>window.__pronto=true<\/script>`;
  const scr = s => String(s || "").replace(/<\/script/gi, "<\\/script");
  if (tipo === "web") {
    const html = arq.html ?? "";
    const temDoc = /<html[\s>]/i.test(html);
    const css = arq.css ? `<style>${arq.css}</style>` : "";
    const js = arq.js ? `<script>${scr(arq.js)}<\/script>` : "";
    const st = setup ? `<script>${scr(setup)}<\/script>` : "";
    if (temDoc) {
      /* substituição por função: o "$" do código não pode ser lido como padrão de replace */
      let doc = html.replace(/<head([^>]*)>/i, (_, a) => `<head${a}>${harness}<style>${BASE_CSS}</style>${css}`);
      if (doc === html) doc = harness + css + doc;
      doc = /<\/body>/i.test(doc) ? doc.replace(/<\/body>/i, () => `${st}${js}${fim}</body>`) : doc + st + js + fim;
      return { html: doc, rid };
    }
    return { html: `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${harness}<style>${BASE_CSS}</style>${css}</head><body>${html}${st}${js}${fim}</body></html>`, rid };
  }
  if (tipo === "js" || tipo === "ts") {
    let code = arq.js ?? arq.ts ?? "";
    if (tipo === "ts") {
      const B = await carregarBabel();
      try { code = B.transform(code, { filename: "main.ts", presets: [["typescript", { allExtensions: true }]], sourceType: "script", retainLines: true }).code; }
      catch (e) { throw erroBabel(e, "main.ts"); }
    }
    const st = setup ? `<script>${scr(setup)}<\/script>` : "";
    return { html: `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">${harness}<style>${BASE_CSS}</style></head><body>${arq.html || ""}${st}<script>${scr(code)}<\/script>${fim}</body></html>`, rid };
  }
  if (tipo === "react") {
    const B = await carregarBabel();
    const nome = arq.tsx != null ? "App.tsx" : "App.jsx";
    let code = (arq.jsx ?? arq.tsx ?? "").replace(/^\s*import\s+["'][^"']+\.css["'];?\s*$/gm, "");
    const presets = [["react", { runtime: "classic", pragma: "__R.createElement", pragmaFrag: "__R.Fragment" }]];
    if (arq.tsx != null) presets.push(["typescript", { isTSX: true, allExtensions: true }]);
    try { code = B.transform(code, { filename: nome, presets, sourceType: "module", retainLines: true }).code; }
    catch (e) { throw erroBabel(e, nome); }
    if (!/export\s+default/.test(code)) throw new Error(`${nome} precisa de um "export default" com o componente principal (ex.: export default function App() { … }).`);
    code = code.replace(/export\s+default\s+(async\s+)?function\s*\(/, "const __App = $1function App(")
      .replace(/export\s+default\s+/, "const __App = ")
      .replace(/^export\s+(?=(const|let|function|class|async)\b)/gm, "");
    const imap = { imports: { react: CDN.react, "react-dom/client": CDN.reactDom } };
    const st = setup ? `<script>${scr(setup)}<\/script>` : "";
    return {
      html: `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${harness}<script type="importmap">${JSON.stringify(imap)}<\/script><style>${BASE_CSS}</style>${arq.css ? `<style>${arq.css}</style>` : ""}</head><body><div id="root"></div>${st}
<script type="module">import * as __R from "react";
${scr(code)}
window.__App=__App;<\/script>
<script type="module">import * as __R from "react";import {createRoot} from "react-dom/client";
try{if(window.__App){createRoot(document.getElementById("root"),{onUncaughtError:function(e){console.error(e)},onCaughtError:function(e){console.error(e)}}).render(__R.createElement(window.__App));}}catch(e){console.error(e)}
await new Promise(function(r){setTimeout(r,120)});window.__pronto=true;<\/script>
<script>setTimeout(function(){if(!window.__App&&!window.__pronto){window.__pronto=true}},15000)<\/script></body></html>`, rid
    };
  }
  if (tipo === "sql") {
    const user = JSON.stringify(arq.sql ?? "");
    const prep = JSON.stringify(setup || "");
    return {
      html: `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">${harness}<style>${BASE_CSS}
table{border-collapse:collapse;font:13px/1.4 ui-monospace,Consolas,monospace;margin:6px 0 14px}th,td{border:1px solid #c9d3df;padding:4px 10px;text-align:left}th{background:#eef3f9}
.cap{font:12px system-ui;color:#5f6b7a;margin-top:8px}.err{color:#b3261e;font:13px ui-monospace,Consolas,monospace;white-space:pre-wrap}.load{color:#5f6b7a}</style></head><body><div id="out" class="load">Ligando o Postgres no navegador… (na primeira vez demora uns segundos)</div>
<script type="module">
const out=document.getElementById("out");
const fmtv=v=>v===null?"NULL":v instanceof Date?v.toISOString().replace("T"," ").replace(/\\.000Z$/,""):typeof v==="object"?JSON.stringify(v):String(v);
try{
 const {PGlite}=await import(${JSON.stringify(CDN.pglite)});
 const db=new PGlite();await db.waitReady;window.__db=db;
 if(${prep})await db.exec(${prep});
 out.className="";out.textContent="";
 let res=[];
 try{res=await db.exec(${user});window.__results=res;}
 catch(e){window.__results=[];window.__semLinha=true;out.innerHTML='<div class="err">Erro do Postgres: '+String(e.message).replace(/</g,"&lt;")+'</div>';console.error("Erro do Postgres: "+e.message);}
 const vis=res.filter(r=>r.fields&&r.fields.length);
 if(!vis.length&&res.length)out.innerHTML+='<div class="cap">Comando executado. '+(res.at(-1).affectedRows??0)+' linha(s) afetada(s).</div>';
 for(const r of vis){const cols=r.fields.map(f=>f.name);
  const lim=r.rows.slice(0,200);
  out.innerHTML+='<div class="cap">'+r.rows.length+' linha(s)'+(r.rows.length>200?' (mostrando 200)':'')+'</div><table><thead><tr>'+cols.map(c=>'<th>'+c+'</th>').join("")+'</tr></thead><tbody>'+lim.map(row=>'<tr>'+cols.map(c=>'<td>'+fmtv(row[c]).replace(/</g,"&lt;")+'</td>').join("")+'</tr>').join("")+'</tbody></table>';}
}catch(e){out.className="err";out.textContent="Não consegui ligar o Postgres do navegador: "+e.message;console.error(e.message)}
window.__pronto=true;
<\/script></body></html>`, rid
    };
  }
  throw new Error("Tipo de laboratório desconhecido: " + tipo);
}
PW.montar = montar;

/* roteia mensagens dos iframes */
const OUVINTES = new Map();
addEventListener("message", ev => {
  const m = ev.data;
  if (!m || !m.__pw) return;
  const f = OUVINTES.get(m.rid);
  if (f) f(m);
});

/* ---------- Execução: iframe + console ---------- */
const ARQS = {
  web: [["html", "index.html", "html"], ["css", "style.css", "css"], ["js", "script.js", "js"]],
  js: [["js", "main.js", "js"]],
  ts: [["ts", "main.ts", "ts"]],
  react: [["jsx", "App.jsx", "jsx"], ["tsx", "App.tsx", "tsx"], ["css", "styles.css", "css"]],
  sql: [["sql", "consulta.sql", "sql"]],
};
const TIPONOME = { web: "HTML · CSS · JS", js: "JavaScript", ts: "TypeScript", react: "React 19", sql: "PostgreSQL (PGlite)" };
PW.TIPONOME = TIPONOME;

/* Componente genérico: usado pelo laboratório (com testes) e pelos blocos "live" */
function Bancada({ tipo, arquivos, setup, chave, mini, rotulo, aoRodar }) {
  const defs = ARQS[tipo].filter(([k]) => arquivos[k] != null);
  const salvo = chave && P.d.codigo[chave];
  const atual = {};
  for (const [k] of defs) atual[k] = salvo && salvo[k] != null ? salvo[k] : arquivos[k];
  let aba = defs[0][0];
  const guardar = () => { if (!chave) return; P.d.codigo[chave] = { ...atual }; P.salvar(); };

  const rodar = () => executar();
  const ed = Editor(atual[aba], defs[0][2], v => { atual[aba] = v; guardar(); if (auto) agendar(); }, rodar);
  const abas = el("div", { class: "tabs" }, defs.map(([k, nome, lang]) => el("button", {
    class: "tab" + (k === aba ? " on" : ""), "data-k": k,
    onclick: () => { aba = k; abas.querySelectorAll(".tab").forEach(b => b.classList.toggle("on", b.dataset.k === k)); trocarLang(lang); }
  }, nome)));
  /* troca de arquivo: novo editor com a linguagem certa */
  function trocarLang(lang) {
    const novo = Editor(atual[aba], lang, v => { atual[aba] = v; guardar(); if (auto) agendar(); }, rodar);
    edWrap.replaceChildren(novo.box);
    edRef.e = novo;
  }
  const edRef = { e: ed };
  const edWrap = el("div", { class: "ed-wrap" }, ed.box);

  const visual = tipo === "web" || tipo === "react" || tipo === "sql";
  const frame = el("iframe", { class: "out-frame", sandbox: "allow-scripts allow-modals allow-forms", title: "Resultado" });
  const cons = el("div", { class: "cons", role: "log" });
  const nCons = el("span", { class: "badge" });
  let nlog = 0;
  const btnRes = el("button", { class: "tab on" }, tipo === "sql" ? "Resultado" : "Visualização");
  const btnCon = el("button", { class: "tab" }, "Console ", nCons);
  const mostra = q => {
    btnRes.classList.toggle("on", q === "res"); btnCon.classList.toggle("on", q === "con");
    frame.hidden = q !== "res"; cons.hidden = q !== "con";
  };
  btnRes.onclick = () => mostra("res"); btnCon.onclick = () => mostra("con");
  const abasOut = el("div", { class: "tabs" }, visual ? btnRes : null, visual ? btnCon : el("span", { class: "tab on" }, "Console"));
  const estado = el("span", { class: "estado" });
  const out = el("div", { class: "out" }, abasOut, frame, cons);
  if (!visual) frame.hidden = true; else cons.hidden = true;

  let auto = false, timer = 0, rid = 0, ouvinteRes = null;
  const agendar = () => { clearTimeout(timer); timer = setTimeout(executar, 600); };

  function logar(n, txt) {
    cons.querySelector(".vazio")?.remove();
    cons.append(el("div", { class: "ln " + n }, txt));
    cons.scrollTop = cons.scrollHeight;
    nlog++; nCons.textContent = nlog;
    if (n === "error") nCons.classList.add("err");
  }
  let iniciado = false, geracao = 0;
  async function executar() {
    iniciado = true;
    const g = ++geracao;
    cons.replaceChildren(el("div", { class: "vazio" }, "Nada no console ainda. Use console.log(…) para ver valores aqui."));
    nlog = 0; nCons.textContent = ""; nCons.classList.remove("err");
    if (rid) OUVINTES.delete(rid);
    rid = 0;
    estado.textContent = tipo === "react" || tipo === "ts" ? "compilando…" : "rodando…";
    let doc;
    try { doc = await montar(tipo, atual, setup); }
    catch (e) {
      estado.textContent = "erro";
      logar("error", e.message);
      if (visual) mostra("con");
      frame.srcdoc = "<!doctype html><body></body>";
      return null;
    }
    if (g !== geracao) return null; /* outra execução começou enquanto esta compilava: vale a mais nova */
    const meu = rid = doc.rid;
    OUVINTES.set(meu, m => {
      if (m.t === "log") logar(m.n, m.txt);
      if (m.t === "res" && ouvinteRes) ouvinteRes(m.res);
    });
    await new Promise(r => { frame.addEventListener("load", r, { once: true }); frame.srcdoc = doc.html; });
    if (g !== geracao) return null;
    estado.textContent = "";
    aoRodar && aoRodar();
    return meu;
  }
  function testar(testes) {
    return new Promise(async ok => {
      const r = await executar();
      if (r == null) { ok(testes.map(() => ({ ok: false, msg: "O código nem chegou a rodar: veja o erro no console." }))); return; }
      const lim = setTimeout(() => { ouvinteRes = null; ok(testes.map(() => ({ ok: false, msg: "A verificação demorou demais (loop infinito?)." }))); }, tipo === "sql" ? 70000 : 30000);
      ouvinteRes = res => { clearTimeout(lim); ouvinteRes = null; ok(res); };
      frame.contentWindow.postMessage({ t: "testar", testes: testes.map(x => x.f), src: { ...atual } }, "*");
    });
  }
  function definir(arqs) { for (const [k] of defs) atual[k] = arqs[k] ?? atual[k]; guardar(); edRef.e.valor = atual[aba]; }
  function resetar() { for (const [k] of defs) atual[k] = arquivos[k]; if (chave) { delete P.d.codigo[chave]; P.salvar(); } edRef.e.valor = atual[aba]; }

  const btnRun = el("button", { class: "btn run", onclick: rodar, title: "Ctrl+Enter" }, "▶ Rodar");
  const barra = el("div", { class: "bar" }, btnRun, estado);
  const box = el("div", { class: "bancada" + (mini ? " mini" : "") + " t-" + tipo },
    el("div", { class: "b-ed" }, el("div", { class: "b-hd" }, abas, el("span", { class: "tipo" }, rotulo || TIPONOME[tipo])), edWrap, barra),
    el("div", { class: "b-out" }, out)
  );
  if (tipo === "web") {
    const chk = el("label", { class: "auto" }, el("input", { type: "checkbox", onchange: e => { auto = e.target.checked; if (auto) executar(); } }), " atualizar ao digitar");
    barra.append(chk);
  }
  /* roda sozinho quando aparece na tela (exceto SQL, que baixa o Postgres) */
  if (tipo !== "sql") {
    const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); if (!iniciado) executar(); } }, { rootMargin: "200px" });
    io.observe(box);
  } else {
    const aviso = el("div", { class: "out-aviso", html: "Aperte <b>▶ Rodar</b> para executar no Postgres do navegador." });
    frame.hidden = true; frame.before(aviso);
    btnRun.addEventListener("click", () => { aviso.remove(); mostra("res"); }, { once: true });
    const antigo = executar;
    executar = async () => { if (aviso.isConnected) { aviso.remove(); mostra("res"); } return antigo(); };
  }
  return { box, barra, testar, executar, definir, resetar, atual };
}
PW.Bancada = Bancada;

/* bloco ~~~live dentro do texto */
function Vivo(tipo, codigo, rotulo, ctx) {
  const k = { web: "html", js: "js", ts: "ts", react: "jsx", tsx: "tsx", sql: "sql" }[tipo] || "html";
  const t = tipo === "tsx" ? "react" : tipo;
  const n = (ctx.nvivo = (ctx.nvivo || 0) + 1);
  const b = Bancada({ tipo: t, arquivos: { [k]: codigo }, setup: ctx.setup && ctx.setup[t], chave: ctx.aula ? `${ctx.aula}#v${n}` : null, mini: true, rotulo });
  b.barra.append(el("button", { class: "btn ghost", onclick: () => b.resetar() }, "↺ original"));
  return el("div", { class: "vivo" }, b.box);
}

/* ---------- laboratório com testes ---------- */
function Lab(lab, idAula, aoPassar) {
  const tipo = lab.tipo;
  const b = Bancada({ tipo, arquivos: lab.arquivos, setup: lab.setup, chave: idAula + "#lab", rotulo: TIPONOME[tipo] });
  const lista = el("ol", { class: "testes" }, lab.testes.map(x => el("li", {}, el("span", { class: "ic" }, "○"), el("span", { html: inline(x.d) }))));
  const msg = el("div", { class: "lab-msg" });
  let tentativas = 0;
  const verificar = async () => {
    btnV.disabled = true; btnV.textContent = "conferindo…";
    msg.textContent = "";
    const res = await b.testar(lab.testes);
    tentativas++;
    btnV.disabled = false; btnV.textContent = "✓ Verificar";
    let ok = 0;
    res.forEach((r, i) => {
      const li = lista.children[i];
      li.className = r.ok ? "ok" : "no";
      li.querySelector(".ic").textContent = r.ok ? "✔" : "✘";
      li.querySelector(".det")?.remove();
      if (!r.ok && r.msg) li.append(el("div", { class: "det", html: inline(r.msg) }));
      if (r.ok) ok++;
    });
    if (ok === res.length) {
      msg.className = "lab-msg ok"; msg.textContent = "Tudo certo! Laboratório concluído. 🎉";
      P.d.labs[idAula] = Date.now(); P.salvar(); aoPassar && aoPassar();
      btnSol.hidden = false;
      box.classList.add("feito"); const st = box.querySelector(".lab-hd span"); if (st) st.textContent = "concluído ✔";
    } else {
      msg.className = "lab-msg no"; msg.textContent = `${ok} de ${res.length} verificações passaram. Leia o que falta, ajuste e verifique de novo.`;
      if (tentativas >= 2) btnSol.hidden = false;
    }
  };
  const btnV = el("button", { class: "btn ok", onclick: verificar }, "✓ Verificar");
  const btnDica = lab.dica ? el("button", { class: "btn ghost", onclick: () => { dica.hidden = !dica.hidden; } }, "💡 Dica") : null;
  const dica = el("div", { class: "lab-dica", hidden: true });
  if (lab.dica) dica.append(md(lab.dica));
  const btnSol = el("button", { class: "btn ghost", hidden: !P.d.labs[idAula], onclick: () => { if (confirm("Trocar o seu código pela solução? (o seu será perdido)")) b.definir(lab.sol); } }, "👁 Ver solução");
  const btnReset = el("button", { class: "btn ghost", onclick: () => { if (confirm("Voltar o código ao início do exercício?")) b.resetar(); } }, "↺ Recomeçar");
  b.barra.append(btnV, btnDica, btnReset, btnSol);
  const feito = P.d.labs[idAula];
  const box = el("section", { class: "lab" + (feito ? " feito" : "") },
    el("div", { class: "lab-hd" }, el("b", {}, "🧪 Laboratório"), el("span", {}, feito ? "concluído ✔" : "com correção automática")),
    el("div", { class: "lab-enun" }, md(lab.enun)),
    b.box, msg, dica,
    el("div", { class: "lab-tst" }, el("b", {}, "O que será verificado"), lista)
  );
  return box;
}
PW.Lab = Lab;

/* ---------- quiz de fixação ---------- */
function Quiz(qs, idAula) {
  const box = el("section", { class: "quiz" }, el("h3", {}, "Fixação"));
  const resp = P.d.quiz[idAula] ||= [];
  qs.forEach((q, i) => {
    const fb = el("div", { class: "q-fb" });
    const opts = el("div", { class: "q-opts" });
    const marcar = (j, salvar) => {
      opts.querySelectorAll("button").forEach((b, k) => { b.disabled = true; b.classList.toggle("certa", k === q.c); b.classList.toggle("errada", k === j && j !== q.c); });
      fb.className = "q-fb " + (j === q.c ? "ok" : "no");
      fb.replaceChildren(el("b", {}, j === q.c ? "Isso! " : "Não é essa. "), md(q.exp || ""));
      if (salvar) { resp[i] = j; P.salvar(); }
    };
    q.o.forEach((o, j) => opts.append(el("button", { class: "q-o", onclick: () => marcar(j, true), html: inline(o) })));
    const item = el("div", { class: "q" }, el("p", { class: "q-p", html: `<b>${i + 1}.</b> ` + inline(q.p) }), opts, fb);
    box.append(item);
    if (resp[i] != null) marcar(resp[i], false);
  });
  box.append(el("button", { class: "btn ghost small", onclick: () => { P.d.quiz[idAula] = []; P.salvar(); box.replaceWith(Quiz(qs, idAula)); } }, "↺ refazer perguntas"));
  return box;
}
PW.Quiz = Quiz;
