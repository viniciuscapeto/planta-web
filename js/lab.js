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

/* ---------- revisão espaçada (chave própria; não mexe no progresso) ----------
   O que você errou volta em 1 dia; acertando na revisão, volta em 3, 7 e 14 dias e sai da lista.
   Errou de novo? Volta para 1 dia. Chaves: "q|aula|índice" (pergunta) e "lab|aula". */
PW.Rev = (() => {
  const K = "planta-web-revisao", GAP = [1, 3, 7, 14];
  let d; try { d = JSON.parse(localStorage.getItem(K)) || {}; } catch (_) { d = {}; }
  if (typeof d !== "object" || Array.isArray(d)) d = {};
  const salvar = () => { try { localStorage.setItem(K, JSON.stringify(d)); } catch (_) {} PW.aoMudarRevisao && PW.aoMudarRevisao(); };
  const dia = (n = 0) => { const x = new Date(); x.setDate(x.getDate() + n); return x.toLocaleDateString("sv"); };
  return {
    d, GAP, dia,
    errou(k) { d[k] = { n: 0, d: dia(GAP[0]) }; salvar(); },
    /* só conta quando a revisão já venceu */
    acertou(k) { const r = d[k]; if (!r || r.d > dia()) return; if (r.n >= GAP.length - 1) delete d[k]; else d[k] = { n: r.n + 1, d: dia(GAP[r.n + 1]) }; salvar(); },
  };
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
  let marcas = new Map(); /* linha → mensagem (erros de tipo) */
  const pinta = () => {
    pre.innerHTML = hl(ta.value, lang) + "\n";
    const n = ta.value.split("\n").length;
    if (gut.childElementCount !== n) gut.innerHTML = Array.from({ length: n }, (_, k) => `<span>${k + 1}</span>`).join("");
    if (marcas.size || gut.querySelector(".err")) [...gut.children].forEach((s, k) => { const m = marcas.get(k + 1); s.classList.toggle("err", !!m); s.title = m || ""; });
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
  return {
    box, get valor() { return ta.value; }, set valor(v) { ta.value = v; pinta(); }, foco: () => ta.focus(),
    marcar(m) { marcas = m || new Map(); pinta(); },
    ir(lin, col) {
      const ls = ta.value.split("\n");
      let i = 0;
      for (let k = 0; k < Math.min(lin - 1, ls.length); k++) i += ls[k].length + 1;
      i += Math.max(0, col - 1);
      ta.focus(); ta.setSelectionRange(i, i);
      ta.scrollTop = Math.max(0, (lin - 3) * 20.9);
    },
  };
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

/* ---------- checagem de tipos: o compilador TypeScript de verdade, na página (não no iframe) ----------
   Só é baixado quando um bloco/lab "ts" roda. Programa em memória com strict, ES2022 + DOM.
   Os arquivos lib*.d.ts vêm do mesmo pacote no jsdelivr, seguindo os /// <reference lib="…">. */
const TSV = "5.9.3";
CDN.ts = `https://cdn.jsdelivr.net/npm/typescript@${TSV}/lib/typescript.min.js`;
CDN.tsLib = `https://cdn.jsdelivr.net/npm/typescript@${TSV}/lib/`;
const TS_LIBS = ["lib.es2022.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"];
let tsP = null;
function carregarTS() {
  return tsP ??= (async () => {
    const ts = window.ts && window.ts.createProgram ? window.ts : await new Promise((ok, erro) => {
      const s = el("script", { src: CDN.ts });
      s.onload = () => window.ts && window.ts.createProgram ? ok(window.ts) : erro(new Error("O compilador TypeScript baixou, mas não iniciou."));
      s.onerror = () => { s.remove(); erro(new Error("Não consegui baixar o compilador TypeScript para checar os tipos. Verifique a internet e tente de novo.")); };
      document.head.append(s);
    });
    const libs = new Map();
    const baixar = async nome => {
      if (libs.has(nome)) return;
      libs.set(nome, null);
      const r = await fetch(CDN.tsLib + nome);
      if (!r.ok) throw new Error(`Não consegui baixar ${nome} (HTTP ${r.status}).`);
      const txt = await r.text();
      libs.set(nome, ts.createSourceFile("/lib/" + nome, txt, ts.ScriptTarget.ES2022));
      await Promise.all([...txt.matchAll(/\/\/\/\s*<reference\s+lib\s*=\s*"([^"]+)"/g)].map(m => baixar(`lib.${m[1].toLowerCase()}.d.ts`)));
    };
    await Promise.all(TS_LIBS.map(baixar));
    PW.tsPronto = true;
    return criarChecador(ts, libs);
  })().catch(e => { tsP = null; throw e; });
}
PW.carregarTS = carregarTS;

/* tipos do React (@types/react + csstype), para checar labs em .tsx. Só são baixados quando um lab .tsx roda.
   Ficam num node_modules em memória: o import "react" (e o "react/jsx-runtime" do JSX) resolve para eles. */
const TIPOS_REACT = {
  "/node_modules/@types/react/index.d.ts": "https://cdn.jsdelivr.net/npm/@types/react@19.1.17/index.d.ts",
  "/node_modules/@types/react/global.d.ts": "https://cdn.jsdelivr.net/npm/@types/react@19.1.17/global.d.ts",
  "/node_modules/@types/react/jsx-runtime.d.ts": "https://cdn.jsdelivr.net/npm/@types/react@19.1.17/jsx-runtime.d.ts",
  "/node_modules/csstype/index.d.ts": "https://cdn.jsdelivr.net/npm/csstype@3.2.4/index.d.ts",
};
let tiposReactP = null;
function carregarTiposReact(ts) {
  return tiposReactP ??= Promise.all(Object.entries(TIPOS_REACT).map(async ([caminho, url]) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`Não consegui baixar os tipos do React (${url.split("/npm/")[1]}, HTTP ${r.status}).`);
    return [caminho, ts.createSourceFile(caminho, await r.text(), ts.ScriptTarget.ES2022, true)];
  })).then(lista => new Map(lista)).catch(e => { tiposReactP = null; throw e; });
}

function criarChecador(ts, libs) {
  const base = {
    strict: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
    /* cada arquivo é um módulo: evita colisão com globais do DOM (name, status, length…) */
    moduleDetection: ts.ModuleDetectionKind.Force,
    lib: TS_LIBS, types: [], noEmit: true, skipLibCheck: true, libReplacement: false,
  };
  /* .tsx: JSX do React 17+ (sem import React) e resolução de módulos como no Vite */
  const comJsx = { ...base, jsx: ts.JsxEmit.ReactJSX, moduleResolution: ts.ModuleResolutionKind.Bundler };
  const dirs = new Set(["/", "/lib", "/node_modules", "/node_modules/@types", "/node_modules/@types/react", "/node_modules/csstype"]);
  let antigo;
  /* arquivos: { "/main.ts" (ou "/main.tsx"): código, "/globais.d.ts": declarações extras }; extras: Map de .d.ts (tipos do React) */
  return function checar(arquivos, extras) {
    const fontes = new Map(Object.entries(arquivos).map(([n, txt]) => [n, ts.createSourceFile(n, txt, ts.ScriptTarget.ES2022, true)]));
    const principal = fontes.has("/main.tsx") ? "/main.tsx" : "/main.ts";
    const opcoes = principal === "/main.tsx" ? comJsx : base;
    const pega = n => fontes.get(n) || extras?.get(n) || (n.startsWith("/lib/") ? libs.get(n.slice(5)) : undefined);
    const host = {
      getSourceFile: n => pega(n),
      getDefaultLibFileName: () => "/lib/lib.d.ts",
      getDefaultLibLocation: () => "/lib",
      writeFile: () => {}, getCurrentDirectory: () => "/", getDirectories: () => [],
      getCanonicalFileName: f => f, useCaseSensitiveFileNames: () => true, getNewLine: () => "\n",
      fileExists: n => !!pega(n), readFile: n => pega(n)?.text,
      directoryExists: d => dirs.has(d.replace(/\/$/, "") || "/"),
    };
    const prog = ts.createProgram({ rootNames: [...fontes.keys()], options: opcoes, host, oldProgram: antigo });
    antigo = prog;
    const sf = prog.getSourceFile(principal);
    const diags = [...prog.getSyntacticDiagnostics(sf), ...prog.getSemanticDiagnostics(sf)];
    return { ts, prog, sf, diags };
  };
}

/* tradução das mensagens mais comuns; o que não estiver aqui fica como o TS escreveu */
const TS_PT = [
  [/^Parameter '(.+)' implicitly has an '(.+)' type\.?$/, "O parâmetro '$1' está sem tipo (vira '$2' implícito). Anote, ex.: ($1: number)."],
  [/^Binding element '(.+)' implicitly has an '(.+)' type\.?$/, "'$1' está sem tipo (vira '$2' implícito). Anote o tipo do objeto desestruturado."],
  [/^(?:Variable|Member) '(.+)' implicitly has (?:an )?'(.+)' type\.?$/, "'$1' fica com tipo '$2' implícito. Anote o tipo."],
  [/^Rest parameter '(.+)' implicitly has an 'any\[\]' type\.?$/, "O parâmetro '...$1' está sem tipo. Anote, ex.: ...$1: number[]."],
  [/^'(.+)', which lacks return-type annotation, implicitly has an '(.+)' return type\.?$/, "'$1' não tem tipo de retorno anotado e ele vira '$2'. Anote o retorno."],
  [/^Element implicitly has an 'any' type because expression of type '(.+)' can't be used to index type '(.+)'\.?$/, "Indexar '$2' com um valor do tipo '$1' dá 'any' implícito. Use um tipo de chave adequado (ex.: Record ou keyof)."],
  [/^Argument of type '(.+)' is not assignable to parameter of type '(.+)'\.?$/, "Argumento do tipo '$1' não serve para o parâmetro do tipo '$2'."],
  [/^Type '(.+)' is not assignable to type '(.+)'\.?$/, "O tipo '$1' não pode ser atribuído ao tipo '$2'."],
  [/^Property '(.+)' does not exist on type '(.+)'\. Did you mean '(.+)'\?$/, "A propriedade '$1' não existe no tipo '$2'. Você quis dizer '$3'?"],
  [/^Property '(.+)' does not exist on type '(.+)'\.?$/, "A propriedade '$1' não existe no tipo '$2'."],
  [/^Property '(.+)' is missing in type '(.+)' but required in type '(.+)'\.?$/, "Falta a propriedade '$1': ela é obrigatória em '$3'."],
  [/^Object literal may only specify known properties, and '(.+)' does not exist in type '(.+)'\.?$/, "'$1' não existe no tipo '$2' (objeto literal com propriedade a mais)."],
  [/^'(.+)' is possibly 'null' or 'undefined'\.?$/, "'$1' pode ser null ou undefined: trate esse caso antes (if, ?. ou ??)."],
  [/^'(.+)' is possibly '(null|undefined)'\.?$/, "'$1' pode ser $2: trate esse caso antes (if, ?. ou ??)."],
  [/^Object is possibly '(null|undefined)'\.?$/, "O valor pode ser $1: trate esse caso antes (if, ?. ou ??)."],
  [/^Cannot find name '(.+)'\. Did you mean '(.+)'\?$/, "Não existe nada chamado '$1'. Você quis dizer '$2'?"],
  [/^Cannot find name '(.+)'\.?$/, "Não existe nada chamado '$1'."],
  [/^Expected (\d+(?:-\d+)?) arguments?, but got (\d+)\.?$/, "Esperava $1 argumento(s), mas recebeu $2."],
  [/^A function whose declared type is neither 'undefined', 'void', nor 'any' must return a value\.?$/, "A função declara um tipo de retorno, mas não retorna nada."],
  [/^Function lacks ending return statement and return type does not include 'undefined'\.?$/, "A função pode terminar sem return, e o tipo de retorno não inclui undefined."],
  [/^Not all code paths return a value\.?$/, "Nem todos os caminhos da função retornam um valor."],
  [/^Cannot redeclare block-scoped variable '(.+)'\.?$/, "'$1' já foi declarada antes."],
  [/^Duplicate identifier '(.+)'\.?$/, "Nome repetido: '$1'."],
  [/^Cannot assign to '(.+)' because it is a read-only property\.?$/, "'$1' é somente leitura (readonly)."],
  [/^Cannot assign to '(.+)' because it is a constant\.?$/, "'$1' é const: não pode receber outro valor."],
  [/^This comparison appears to be unintentional because the types '(.+)' and '(.+)' have no overlap\.?$/, "Esta comparação nunca é verdadeira: os tipos '$1' e '$2' não têm valor em comum."],
  [/^'(.+)' is of type 'unknown'\.?$/, "'$1' é do tipo unknown: verifique o tipo (typeof, in, instanceof…) antes de usar."],
  [/^Type '(.+)' does not satisfy the expected type '(.+)'\.?$/, "O tipo '$1' não satisfaz o tipo esperado '$2' (satisfies)."],
  [/^No overload matches this call\.?$/, "Nenhuma versão (overload) desta função aceita esses argumentos."],
  [/^'(.+)' expected\.?$/, "Esperava '$1' aqui (erro de sintaxe)."],
];
function traduzirTS(txt) {
  for (const [re, pt] of TS_PT) if (re.test(txt)) return txt.replace(re, pt);
  return txt;
}
/* diagnósticos → [{lin, col, cod, msg}] (só os que caem entre ini e fim do arquivo principal) */
function listarDiags(r, ini = 0, fim = Infinity, base = 0) {
  const { ts, sf } = r;
  return r.diags.filter(d => d.category === ts.DiagnosticCategory.Error && (d.file ? d.file === sf && d.start >= ini && d.start < fim : ini === 0))
    .map(d => {
      const linhas = ts.flattenDiagnosticMessageText(d.messageText, "\n").split("\n").map(s => s.trim()).filter(Boolean);
      const pos = d.file ? sf.getLineAndCharacterOfPosition(d.start) : { line: -1, character: -1 };
      let msg = traduzirTS(linhas[0]);
      if (linhas.length > 1) msg += " " + traduzirTS(linhas[linhas.length - 1]);
      return { lin: pos.line + 1 - base, col: pos.character + 1, cod: d.code, msg };
    });
}
const fmtDiag = e => (e.lin > 0 ? `linha ${e.lin}, col ${e.col}: ` : "") + e.msg + ` (TS${e.cod})`;
PW.fmtDiag = fmtDiag;

/* checagem simples do código do aluno (usada no Rodar) */
async function checarTipos(codigo, dts, tsx = false) {
  const checar = await carregarTS();
  const arqs = { [tsx ? "/main.tsx" : "/main.ts"]: codigo };
  if (dts) arqs["/globais.d.ts"] = dts;
  return listarDiags(checar(arqs, tsx ? await carregarTiposReact(window.ts) : null));
}
PW.checarTipos = checarTipos;

/* itens automáticos + "tipos" do lab, na ordem em que aparecem na lista */
const ITEM_STRICT = "Sem erros de tipo (strict)";
/* labs com checagem de tipos: os "ts" e os "react" escritos em .tsx */
const labComTipos = lab => lab.tipo === "ts" || (lab.tipo === "react" && lab.arquivos?.tsx != null);
PW.labComTipos = labComTipos;
PW.itensLab = lab => [
  ...(labComTipos(lab) ? [{ d: ITEM_STRICT, auto: true }, ...(lab.tipos || [])] : []),
  ...lab.testes,
];

/* procura um "any" escrito à mão (na declaração chamada `nome`, ou no arquivo todo se nome === true) */
function acharAny(ts, sf, nome) {
  let alvos = [sf];
  if (nome !== true) {
    alvos = [];
    const nomes = [].concat(nome);
    for (const st of sf.statements) {
      if (ts.isVariableStatement(st)) { for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name) && nomes.includes(d.name.text)) alvos.push(st); }
      else if (st.name && ts.isIdentifier(st.name) && nomes.includes(st.name.text)) alvos.push(st);
    }
    if (!alvos.length) return { faltou: true };
  }
  const achados = [];
  const visita = n => { if (n.kind === ts.SyntaxKind.AnyKeyword) achados.push(sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1); ts.forEachChild(n, visita); };
  alvos.forEach(visita);
  return { linhas: achados };
}

/* resultado dos itens de tipo de um lab: [{ok, msg, lista}] alinhado com PW.itensLab(lab) */
async function verificarTiposLab(codigo, lab, tsx = false) {
  const tipos = lab.tipos || [];
  let checar, react = null;
  try { checar = await carregarTS(); if (tsx) react = await carregarTiposReact(window.ts); }
  catch (e) { return [{ ok: false, msg: e.message }, ...tipos.map(() => ({ ok: false, msg: e.message }))]; }
  const extra = lab.dts ? { "/globais.d.ts": lab.dts } : {};
  const MAIN = tsx ? "/main.tsx" : "/main.ts";
  const r0 = checar({ [MAIN]: codigo, ...extra }, react);
  const erros = listarDiags(r0);
  const res = [erros.length
    ? { ok: false, msg: `${erros.length} erro(s) de tipo: ` + erros.slice(0, 3).map(fmtDiag).join(" · "), lista: erros.slice(0, 8).map(fmtDiag).concat(erros.length > 8 ? [`… e mais ${erros.length - 8}`] : []) }
    : { ok: true }];
  for (const it of tipos) {
    try {
      if (it.semAny != null) {
        const a = acharAny(r0.ts, r0.sf, it.semAny);
        if (a.faltou) res.push({ ok: false, msg: it.msg || `Não encontrei a declaração ${[].concat(it.semAny).join(", ")} no seu código.` });
        else res.push(a.linhas.length ? { ok: false, msg: it.msg || `Ainda tem ‹any› escrito à mão (linha ${[...new Set(a.linhas)].join(", ")}). Troque por um tipo de verdade (ou ‹unknown›).` } : { ok: true });
        continue;
      }
      const pre = codigo + "\n;{\n", fim = "\n}\n";
      const r = checar({ [MAIN]: pre + it.codigo + fim, ...extra }, react);
      const base = pre.split("\n").length - 1;
      const noTrecho = listarDiags(r, pre.length, pre.length + it.codigo.length + 1, base);
      const cods = it.erroTS == null ? null : [].concat(it.erroTS);
      const trecho = it.codigo.trim().split("\n")[0].slice(0, 80);
      if ((it.espera || "ok") === "erro") {
        const bate = noTrecho.filter(e => !cods || cods.includes(e.cod));
        res.push(bate.length ? { ok: true } : { ok: false, msg: it.msg || `O TypeScript deveria recusar ‹${trecho}›, mas aceitou${noTrecho.length ? " (com outro erro: " + noTrecho[0].msg + ")" : ""}. Faltam tipos mais precisos no seu código?` });
      } else {
        res.push(noTrecho.length ? { ok: false, msg: it.msg ? it.msg + " (" + noTrecho[0].msg + ")" : `O TypeScript deveria aceitar ‹${trecho}›, mas acusou: ` + noTrecho.slice(0, 2).map(e => `${e.msg} (TS${e.cod})`).join(" · ") } : { ok: true });
      }
    } catch (e) { res.push({ ok: false, msg: "Erro ao checar os tipos: " + (e && e.message || e) }); }
  }
  return res;
}
PW.verificarTiposLab = verificarTiposLab;

/* estilos da checagem de tipos (injetados uma vez) */
function cssTipos() {
  if (document.getElementById("pw-ts-css")) return;
  document.head.append(el("style", { id: "pw-ts-css" }, `
.ts-diag{font:12.5px/1.5 var(--f-mono,ui-monospace,monospace);padding:6px 10px;border-top:1px solid #dde2e8;background:#fff8ea;color:#5d4a1a;max-height:160px;overflow:auto}
.ts-diag.ok{background:#eef8f2;color:var(--green,#1a8a55)}
.ts-diag.carga{background:#f6f8fa;color:var(--mute,#5d6977)}
.ts-diag .ts-hd{font-weight:600;color:var(--gold,#a86b00)}
.ts-diag .ts-e{display:block;width:100%;text-align:left;background:none;border:0;padding:1px 0;font:inherit;color:var(--red,#b8322a);cursor:pointer;text-decoration:underline wavy rgba(184,50,42,.45);text-underline-offset:3px}
.ts-diag .ts-e:hover{background:rgba(184,50,42,.06)}
.ts-diag .ts-pos{color:var(--mute,#5d6977);margin-right:6px;text-decoration:none;display:inline-block}
.ed-gut span.err{color:#fff;background:var(--red,#b8322a);border-radius:3px}
.testes .auto-tag{color:var(--mute,#5d6977);font-size:12px}
.testes .det-l{grid-column:2;font:12.5px/1.5 var(--f-mono,ui-monospace,monospace);color:var(--red,#b8322a)}
`));
}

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
function Bancada({ tipo, arquivos, setup, dts, chave, mini, rotulo, aoRodar }) {
  const defs = ARQS[tipo].filter(([k]) => arquivos[k] != null);
  const salvo = chave && P.d.codigo[chave];
  const atual = {};
  for (const [k] of defs) atual[k] = salvo && salvo[k] != null ? salvo[k] : arquivos[k];
  let aba = defs[0][0];
  const guardar = () => { if (!chave) return; P.d.codigo[chave] = { ...atual }; P.salvar(); };

  /* TypeScript: erros de tipo aparecem abaixo do editor (não impedem de rodar) */
  const tsx = tipo === "react" && arquivos.tsx != null;
  const comTipos = tipo === "ts" || tsx;
  const abaCodigo = tsx ? "tsx" : "ts";
  const tsDiag = comTipos ? el("div", { class: "ts-diag", hidden: true, role: "status" }) : null;
  let gTipos = 0, timerTipos = 0;
  if (comTipos) cssTipos();
  async function mostrarTipos() {
    const g = ++gTipos;
    if (!PW.tsPronto) { tsDiag.hidden = false; tsDiag.className = "ts-diag carga"; tsDiag.textContent = "Baixando o compilador TypeScript para checar os tipos…"; }
    let erros;
    try { erros = await checarTipos((tsx ? atual.tsx : atual.ts) ?? "", dts, tsx); }
    catch (e) { if (g === gTipos) { tsDiag.hidden = false; tsDiag.className = "ts-diag carga"; tsDiag.textContent = e.message; } return; }
    if (g !== gTipos) return;
    tsDiag.hidden = false;
    const marcas = new Map();
    for (const e of erros) if (e.lin > 0 && !marcas.has(e.lin)) marcas.set(e.lin, e.msg);
    /* num lab .tsx há também a aba do CSS: as marcas só valem no editor do código */
    edRef.e.marcar(aba === abaCodigo ? marcas : new Map());
    if (!erros.length) { tsDiag.className = "ts-diag ok"; tsDiag.textContent = "✔ Sem erros de tipo (strict)"; return; }
    tsDiag.className = "ts-diag";
    tsDiag.replaceChildren(
      el("div", { class: "ts-hd" }, `⚠ ${erros.length} erro(s) de tipo (strict). O código roda mesmo assim; no VS Code isto apareceria sublinhado em vermelho.`),
      ...erros.slice(0, 12).map(e => el("button", { class: "ts-e", type: "button", title: "Ir para a linha", onclick: () => { if (aba !== abaCodigo) abas.querySelector(`[data-k="${abaCodigo}"]`)?.click(); edRef.e.ir(e.lin, e.col); } },
        el("span", { class: "ts-pos" }, e.lin > 0 ? `${e.lin}:${e.col}` : "—"), `${e.msg} (TS${e.cod})`)),
      erros.length > 12 ? el("div", {}, `… e mais ${erros.length - 12}`) : null
    );
  }
  const mudou = v => { atual[aba] = v; guardar(); if (auto) agendar(); if (comTipos && PW.tsPronto) { clearTimeout(timerTipos); timerTipos = setTimeout(mostrarTipos, 700); } };

  const rodar = () => executar();
  const ed = Editor(atual[aba], defs[0][2], mudou, rodar);
  const abas = el("div", { class: "tabs" }, defs.map(([k, nome, lang]) => el("button", {
    class: "tab" + (k === aba ? " on" : ""), "data-k": k,
    onclick: () => { aba = k; abas.querySelectorAll(".tab").forEach(b => b.classList.toggle("on", b.dataset.k === k)); trocarLang(lang); }
  }, nome)));
  /* troca de arquivo: novo editor com a linguagem certa */
  function trocarLang(lang) {
    const novo = Editor(atual[aba], lang, mudou, rodar);
    edWrap.replaceChildren(novo.box);
    edRef.e = novo;
    if (comTipos && PW.tsPronto) mostrarTipos();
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
    if (comTipos) mostrarTipos();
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
  /* testar(testes, lab): em labs "ts", a lista de resultados começa com a checagem strict e os itens lab.tipos
     (mesma ordem de PW.itensLab(lab)); depois vêm os testes que rodam no iframe */
  async function testar(testes, lab) {
    const pre = comTipos ? await verificarTiposLab((tsx ? atual.tsx : atual.ts) ?? "", { dts, ...(lab || {}) }, tsx) : [];
    return [...pre, ...await testarIframe(testes)];
  }
  function testarIframe(testes) {
    return new Promise(async ok => {
      const r = await executar();
      if (r == null) { ok(testes.map(() => ({ ok: false, msg: "O código nem chegou a rodar: veja o erro no console." }))); return; }
      const lim = setTimeout(() => { ouvinteRes = null; ok(testes.map(() => ({ ok: false, msg: "A verificação demorou demais (loop infinito?)." }))); }, tipo === "sql" ? 70000 : 30000);
      ouvinteRes = res => { clearTimeout(lim); ouvinteRes = null; ok(res); };
      frame.contentWindow.postMessage({ t: "testar", testes: testes.map(x => x.f), src: { ...atual } }, "*");
    });
  }
  const reTipos = () => { if (comTipos && PW.tsPronto) mostrarTipos(); };
  function definir(arqs) { for (const [k] of defs) atual[k] = arqs[k] ?? atual[k]; guardar(); edRef.e.valor = atual[aba]; reTipos(); }
  function resetar() { for (const [k] of defs) atual[k] = arquivos[k]; if (chave) { delete P.d.codigo[chave]; P.salvar(); } edRef.e.valor = atual[aba]; reTipos(); }

  const btnRun = el("button", { class: "btn run", onclick: rodar, title: "Ctrl+Enter" }, "▶ Rodar");
  const barra = el("div", { class: "bar" }, btnRun, estado);
  const box = el("div", { class: "bancada" + (mini ? " mini" : "") + " t-" + tipo },
    el("div", { class: "b-ed" }, el("div", { class: "b-hd" }, abas, el("span", { class: "tipo" }, rotulo || TIPONOME[tipo])), edWrap, tsDiag, barra),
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
  const b = Bancada({ tipo, arquivos: lab.arquivos, setup: lab.setup, dts: lab.dts, chave: idAula + "#lab", rotulo: TIPONOME[tipo] });
  const itens = PW.itensLab(lab);
  const lista = el("ol", { class: "testes" }, itens.map(x => el("li", {}, el("span", { class: "ic" }, "○"), el("span", { html: inline(x.d) + (x.auto ? ' <small class="auto-tag">(automático)</small>' : "") }))));
  const msg = el("div", { class: "lab-msg" });
  let tentativas = 0;
  const verificar = async () => {
    btnV.disabled = true; btnV.textContent = "conferindo…";
    msg.textContent = "";
    const res = await b.testar(lab.testes, lab);
    tentativas++;
    btnV.disabled = false; btnV.textContent = "✓ Verificar";
    let ok = 0;
    res.forEach((r, i) => {
      const li = lista.children[i];
      li.className = r.ok ? "ok" : "no";
      li.querySelector(".ic").textContent = r.ok ? "✔" : "✘";
      li.querySelectorAll(".det, .det-l").forEach(x => x.remove());
      if (!r.ok && r.lista) r.lista.forEach(x => li.append(el("div", { class: "det-l" }, x)));
      else if (!r.ok && r.msg) li.append(el("div", { class: "det", html: inline(r.msg) }));
      if (r.ok) ok++;
    });
    if (ok === res.length) {
      msg.className = "lab-msg ok"; msg.textContent = "Tudo certo! Laboratório concluído. 🎉";
      P.d.labs[idAula] = Date.now(); P.salvar(); aoPassar && aoPassar(); PW.Rev.acertou(`lab|${idAula}`);
      btnSol.hidden = false;
      box.classList.add("feito"); const st = box.querySelector(".lab-hd span"); if (st) st.textContent = "concluído ✔";
    } else {
      msg.className = "lab-msg no"; msg.textContent = `${ok} de ${res.length} verificações passaram. Leia o que falta, ajuste e verifique de novo.`;
      if (tentativas >= 2) btnSol.hidden = false;
      PW.Rev.errou(`lab|${idAula}`);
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
      if (salvar) { resp[i] = j; P.salvar(); if (j === q.c) PW.Rev.acertou(`q|${idAula}|${i}`); else PW.Rev.errou(`q|${idAula}|${i}`); }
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
