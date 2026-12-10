// Prova que os labs de teste do módulo Testes (aulas/m11-testes.js) se comportam como as ferramentas de verdade:
//   - labs com o mini-Vitest (testes-1, testes-2, testes-4 e testes-6): o MESMO código de teste roda no mini-Vitest
//     (o executor dos labs, aqui no Node) e no Vitest de verdade, contra a função certa e contra cada versão com bug
//     que o verificador do lab usa. O resultado de cada teste (passou ou falhou) tem de ser igual nos dois;
//   - lab React (testes-3): as 5 verificações do lab rodam com a mini-Testing Library e com a @testing-library/react
//     de verdade (jsdom), em várias versões do componente. A resposta de cada verificação tem de ser igual nas duas.
// Além da solução e do código inicial de cada lab, entram erros clássicos de aluno (os "extras" abaixo).
// Uso: npm install (nesta pasta), depois node conferir.mjs
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aqui, "../..");
const tmp = join(aqui, ".tmp");
const anota = (titulo, texto) => { if (process.env.GITHUB_ACTIONS) console.log(`::error title=${titulo}::${String(texto).replace(/%/g, "%25").replace(/\r?\n/g, "%0A")}`); };

const janela = {};
for (const m of ["aulas/m11-testes.js", "aulas/m13-projeto.js"]) new Function("window", readFileSync(join(raiz, m), "utf8"))(janela);
const aulas = janela.MODULOS.flatMap(m => m.aulas);
const lab = id => aulas.find(a => a.id === id).lab;
const RUNNER = lab("testes-6").setup;   // o testes-6 usa só o executor; os outros labs são executor + o que vem depois
if (!RUNNER.startsWith("(function MINI_VITEST")) { console.error("O setup do testes-6 não é o mini-Vitest puro."); process.exit(2); }
// a prova vale para o React que os labs usam: o do js/lab.js (jsdelivr) tem de ser o mesmo deste package.json
{
  const lab = readFileSync(join(raiz, "js/lab.js"), "utf8");
  const noLab = { react: lab.match(/npm\/react@([\d.]+)\/\+esm/)?.[1], "react-dom": lab.match(/npm\/react-dom@([\d.]+)\/client/)?.[1] };
  for (const [p, v] of Object.entries(noLab)) {
    const prova = JSON.parse(readFileSync(join(aqui, "node_modules", p, "package.json"), "utf8")).version;
    if (v !== prova) { console.error(`O js/lab.js usa ${p}@${v}, e esta prova usa ${p}@${prova}: deixe os dois iguais.`); anota("Versão do React", `${p}: lab ${v}, prova ${prova}`); process.exit(1); }
  }
  console.log(`React dos labs (js/lab.js) e desta prova: ${noLab.react}`);
}
// o lab projeto-8 (aulas/m13-projeto.js) tem uma cópia do mini-Vitest (cada módulo é carregado sozinho): tem de ser igual
const funcao = arq => { const t = readFileSync(join(raiz, arq), "utf8").replace(/\r\n/g, "\n"); const i = t.indexOf("function MINI_VITEST() {"); return i < 0 ? null : t.slice(i, t.indexOf("\nconst RUNNER = ", i)).trimEnd(); };
if (funcao("aulas/m13-projeto.js") !== funcao("aulas/m11-testes.js")) {
  console.error("O MINI_VITEST de aulas/m13-projeto.js é diferente do de aulas/m11-testes.js: copie o do m11 para o m13.");
  anota("Mini-Vitest do m13", "a cópia em aulas/m13-projeto.js é diferente da de aulas/m11-testes.js"); process.exit(1);
}

// erros clássicos de aluno, para a comparação não ficar só no caminho feliz
const EXTRAS = {
  "testes-2": {
    "toBe com objetos": `describe("matchers", () => {
  it("toBe com objetos falha", () => { expect({ a: 1 }).toBe({ a: 1 }); });
  it("toEqual compara o conteúdo", () => { expect({ a: 1, b: [1, 2] }).toEqual({ a: 1, b: [1, 2] }); });
  it("not, toContain e toMatch", () => { expect(formatarDuracao(90)).not.toBe("1h30min"); expect([1, 2]).toContain(2); expect(formatarDuracao(90)).toMatch(/^1h \\d+min$/); });
});`,
    "toThrow sem a função": `it("chama antes do expect", () => { expect(formatarDuracao(-5)).toThrow("Duração inválida"); });
it("toThrow com a mensagem errada", () => { expect(() => formatarDuracao(-5)).toThrow("outra coisa"); });
it("toThrow com regex", () => { expect(() => formatarDuracao(1.5)).toThrow(/inválida/); });`,
  },
  "testes-4": {
    "mock e chamadas": `describe("mocks", () => {
  it("conta as chamadas", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [{ minutos: 10 }] });
    await buscarResumo(1); await buscarResumo(2);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch).toHaveBeenCalledWith("/api/sessoes?usuario=2");
  });
  it("URL errada no toHaveBeenCalledWith", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] });
    await buscarResumo(3);
    expect(fetch).toHaveBeenCalledWith("/api/sessoes?usuario=4");
  });
  it("resolves", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [{ minutos: 5 }, { minutos: 7 }] });
    await expect(buscarResumo(1)).resolves.toEqual({ quantidade: 2, totalMinutos: 12 });
  });
  it("rejects em quem não rejeita", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] });
    await expect(buscarResumo(1)).rejects.toThrow("Falha");
  });
});`,
  },
};

// ---------- mini-Vitest, no Node: o setup do lab num contexto novo, como o iframe do lab ----------
async function rodarMini(setup, troca, codigo) {
  const ctx = vm.createContext({ console: { log() {}, error() {}, warn() {} }, setTimeout, clearTimeout });
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.runInContext(setup, ctx);
  if (troca) vm.runInContext(`Object.assign(window, ${troca})`, ctx);
  try { vm.runInContext(codigo, ctx); } catch (e) { return [{ nome: "(erro ao carregar)", ok: false }]; }
  return (await ctx.window.__esperar()).map(r => ({ nome: r.nome, ok: r.ok }));
}

// ---------- os casos ----------
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
const casos = [];   // { arquivo, lab, codigo, versao, mini }
for (const id of ["testes-1", "testes-2", "testes-4", "testes-6", "projeto-8"]) {   // o projeto-8 (m13) usa a mesma cópia do mini
  const l = lab(id);
  const resto = l.setup.slice(RUNNER.length);
  const versoes = [["certa", null], ...l.testes.map(t => t.f.match(/__reexecutar\(t\.src\.js,\s*(\{[^}]*\})\)/)).filter(Boolean).map(m => [m[1].match(/__bugs\.(\w+)/)?.[1] || m[1], m[1]])];
  const codigos = { solução: l.sol.js, inicial: l.arquivos.js, ...(EXTRAS[id] || {}) };
  for (const [nomeCod, codigo] of Object.entries(codigos)) for (const [versao, troca] of versoes) {
    const arquivo = `c${casos.length}.test.mjs`;
    writeFileSync(join(tmp, arquivo), `import { describe, it, test, expect, vi, beforeEach, afterEach } from "vitest";
globalThis.window = globalThis;
${resto}
${troca ? `Object.assign(globalThis, ${troca});` : ""}
${codigo}
`);
    casos.push({ arquivo, lab: id, codigo: nomeCod, versao, mini: await rodarMini(l.setup, troca, codigo) });
  }
}

// ---------- lab React (testes-3): as verificações do lab com a mini-TL e com a Testing Library real ----------
const l3 = lab("testes-3");
const sol3 = l3.sol.jsx;
const COMPONENTES = {
  solução: sol3,
  inicial: l3.arquivos.jsx,
  "input dentro do label": sol3.replace(`<label htmlFor="topico">Tópico</label>{" "}\n        <input id="topico" value={texto} onChange={e => setTexto(e.target.value)} />`, `<label>Tópico <input value={texto} onChange={e => setTexto(e.target.value)} /></label>`),
  "botão em minúsculas": sol3.replace(`<button type="submit">Adicionar</button>`, `<button type="submit">adicionar</button>`),
  "título em minúsculas": sol3.replace("<h2>Meus tópicos</h2>", "<h2>meus tópicos</h2>"),
  "label com outro texto": sol3.replace(`<label htmlFor="topico">Tópico</label>`, `<label htmlFor="topico">Tópico novo</label>`),
  "div com role=button": sol3.replace(`<button type="submit">Adicionar</button>`, `<div role="button" tabIndex={0} onClick={adicionar}>Adicionar</div>`),
  "aria-label no input": sol3.replace(`<label htmlFor="topico">Tópico</label>{" "}\n        <input id="topico"`, `<input aria-label="Tópico"`),
  "só placeholder": sol3.replace(`<label htmlFor="topico">Tópico</label>{" "}\n        <input id="topico"`, `<input placeholder="Tópico"`),
  "li fora de lista": sol3.replace("<ul>", "<div>").replace("</ul>", "</div>"),
};
for (const [nome, jsx] of Object.entries(COMPONENTES)) if (nome !== "solução" && nome !== "inicial" && jsx === sol3) { console.error(`A variante "${nome}" não mudou o componente.`); process.exit(2); }
writeFileSync(join(tmp, "mini-tl.js"), `export function instalar() { ${l3.setup} return window.tl; }\n`);
const reactCasos = [];
Object.entries(COMPONENTES).forEach(([nome, jsx], i) => {
  writeFileSync(join(tmp, `App${i}.jsx`), jsx);
  const arquivo = `r${i}.test.jsx`;
  writeFileSync(join(tmp, arquivo), `// @vitest-environment jsdom
import { it, afterAll } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { writeFileSync } from "node:fs";
import { instalar } from "./mini-tl.js";
import App from "./App${i}.jsx";
const tl = instalar();
// as 5 verificações do lab testes-3, uma vez com a mini-TL (tl) e outra com a Testing Library real (screen)
const real = {
  queryByRole: (p, o) => screen.queryByRole(p, o), queryAllByRole: (p, o) => screen.queryAllByRole(p, o),
  queryByLabelText: t => screen.queryByLabelText(t),
};
const V = {
  "título": q => !!q.queryByRole("heading", { name: "Meus tópicos" }),
  "label": q => !!q.queryByLabelText("Tópico"),
  "botão": q => { const b = q.queryByRole("button", { name: "Adicionar" }); return !!b && b.tagName === "BUTTON"; },
  "adicionar": async (q, u) => { const c = q.queryByLabelText("Tópico"), b = q.queryByRole("button", { name: "Adicionar" }); if (!c || !b) return false; await u.type(c, "React"); await u.click(b); return q.queryAllByRole("listitem").filter(li => li.closest("ul, ol")).some(li => /React/.test(li.textContent)); },
  "remover": async (q, u) => { const b = q.queryByRole("button", { name: "Remover HTML" }); if (!b || b.tagName !== "BUTTON") return false; await u.click(b); return !q.queryAllByRole("listitem").some(li => /HTML/.test(li.textContent)); },
};
const res = {};
for (const [k, f] of Object.entries(V)) it(k, async () => {
  render(<App />); const mini = await f(tl, userEvent.setup()); cleanup();
  render(<App />); const verdade = await f(real, userEvent.setup()); cleanup();
  res[k] = { mini, real: verdade };
});
afterAll(() => writeFileSync(${JSON.stringify(join(tmp, `r${i}.json`))}, JSON.stringify(res)));
`);
  reactCasos.push({ nome, json: join(tmp, `r${i}.json`) });
});

// ---------- a bateria: tudo o que o mini-Vitest e a mini-TL têm, não só o que os labs usam ----------
const { BATERIA_VT, API_VT, HTML_TL, CONSULTAS_TL, API_TL, PAPEIS_TL } = await import("./bateria.mjs");
writeFileSync(join(tmp, "bateria.test.mjs"), `import { describe, it, test, expect, vi, beforeEach, afterEach } from "vitest";\n${BATERIA_VT}`);
const bateriaMini = await rodarMini(RUNNER, null, BATERIA_VT);
// as consultas como código (com as regex)
const consultasJS = "[" + CONSULTAS_TL.map(c => "[" + c.map(x => x instanceof RegExp ? String(x) : x && x.name instanceof RegExp ? `{ name: ${x.name} }` : JSON.stringify(x)).join(", ") + "]").join(",\n  ") + "]";
writeFileSync(join(tmp, "tl-bateria.test.mjs"), `// @vitest-environment jsdom
import { it } from "vitest";
import { screen } from "@testing-library/react";
import { writeFileSync } from "node:fs";
import { instalar } from "./mini-tl.js";
const tl = instalar();
const resumo = r => r == null ? "nada" : Array.isArray(r) ? r.length + ": " + r.map(resumo).join(", ") : r.tagName ? r.tagName.toLowerCase() + "(" + (r.textContent || r.getAttribute("aria-label") || "").trim() + ")" : String(r);
const roda = f => { try { return resumo(f()); } catch (e) { return "erro"; } };   // a mensagem é diferente de propósito (em português no mini)
it("consultas", () => {
  document.body.innerHTML = ${JSON.stringify(HTML_TL)};
  const res = ${consultasJS}.map(([f, ...a]) => ({ c: f + "(" + a.map(x => x && x.name instanceof RegExp ? "{name:" + x.name + "}" : JSON.stringify(x)).join(", ") + ")", mini: roda(() => tl[f](...a)), real: roda(() => screen[f](...a)) }));
  writeFileSync(${JSON.stringify(join(tmp, "tl-bateria.json"))}, JSON.stringify(res));
});
`);
// o que o mini tem de verdade (lido dele, não da lista), para a lista da bateria não ficar para trás
const apiMini = (() => {
  const ctx = vm.createContext({ console: { log() {} }, setTimeout, clearTimeout }); ctx.window = ctx; ctx.globalThis = ctx;
  const antes = new Set(Object.keys(ctx)); vm.runInContext(RUNNER, ctx);
  const f = ctx.vi.fn(), s = ctx.vi.spyOn({ g() {} }, "g");
  return {
    matchers: Object.keys(ctx.expect(1)).filter(k => !["not", "resolves", "rejects"].includes(k)),
    expect: Object.keys(ctx.expect(1)).filter(k => ["not", "resolves", "rejects"].includes(k)),
    globais: Object.keys(ctx).filter(k => !antes.has(k) && !k.startsWith("__")),
    vi: Object.keys(ctx.vi),
    mock: [...new Set([...Object.keys(f), ...Object.keys(s)])].filter(k => !k.startsWith("_")),
  };
})();
const apiTL = (() => { const t = l3.setup.match(/const tl = \{([\s\S]*?)\n  \};/); return t ? [...t[1].matchAll(/^\s+(\w+)[,:]/gm)].map(m => m[1]) : []; })();
const papeisTL = (() => { const t = l3.setup.match(/const PAPEIS = \{([\s\S]*?)\};/); return t ? [...t[1].matchAll(/(\w+):\s*"/g)].map(m => m[1]) : []; })();

writeFileSync(join(tmp, "vitest.config.mjs"), `import react from "@vitejs/plugin-react";
export default { plugins: [react()], test: { include: ["*.test.mjs", "*.test.jsx"], testTimeout: 15000, isolate: true, sequence: { concurrent: false } } };
`);

// ---------- o Vitest de verdade ----------
const saida = join(tmp, "resultado.json");
await new Promise(r => spawn(process.execPath, [join(aqui, "node_modules/vitest/vitest.mjs"), "run", "--root", tmp, "--reporter=json", `--outputFile=${saida}`],
  { cwd: tmp, stdio: ["ignore", "ignore", "inherit"] }).on("exit", r));
if (!existsSync(saida)) { console.error("O Vitest não gerou o resultado."); anota("Vitest de verdade", "sem resultado.json"); process.exit(1); }
const rel = JSON.parse(readFileSync(saida, "utf8"));
const porArquivo = {};
for (const f of rel.testResults) {
  const lista = f.assertionResults.map(a => ({ nome: [...a.ancestorTitles, a.title].join(" › "), ok: a.status === "passed" }));
  porArquivo[f.name.replace(/\\/g, "/").split("/").pop()] = lista.length ? lista : [{ nome: "(erro ao carregar)", ok: false }];
}

const chave = l => l.map(x => `${x.ok ? "✔" : "✘"} ${x.nome}`).sort().join(" | ");
let falhas = 0; const resumo = [];
console.log("Labs com o mini-Vitest x Vitest " + JSON.parse(readFileSync(join(aqui, "node_modules/vitest/package.json"), "utf8")).version);
let labAtual = "";
for (const c of casos) {
  if (c.lab !== labAtual) { labAtual = c.lab; console.log(`  ${c.lab}`); }
  const real = porArquivo[c.arquivo] || [{ nome: "(o Vitest não rodou o arquivo)", ok: false }];
  const igual = chave(c.mini) === chave(real);
  const passou = c.mini.filter(x => x.ok).length;
  console.log(`    ${igual ? "✔" : "✘"} ${c.codigo}, função ${c.versao}: ${passou} de ${c.mini.length} passam${igual ? " nos dois" : ""}`);
  if (!igual) { falhas++; const d = `mini: ${chave(c.mini)}\n       real: ${chave(real)}`; console.log("       " + d); resumo.push(`${c.lab} (${c.codigo}, ${c.versao}): ${d}`); }
}
console.log("Lab testes-3: mini-Testing Library x @testing-library/react");
for (const c of reactCasos) {
  let res = {};
  try { res = JSON.parse(readFileSync(c.json, "utf8")); } catch { falhas++; resumo.push(`testes-3 (${c.nome}): o teste não rodou`); console.log(`  ✘ ${c.nome}: o teste não rodou`); continue; }
  const dif = Object.entries(res).filter(([, v]) => v.mini !== v.real);
  const txt = Object.entries(res).map(([k, v]) => `${k} ${v.real ? "sim" : "não"}${v.mini !== v.real ? ` (mini: ${v.mini ? "sim" : "não"})` : ""}`).join(", ");
  console.log(`  ${dif.length || Object.keys(res).length !== 5 ? "✘" : "✔"} ${c.nome}: ${txt}`);
  if (dif.length || Object.keys(res).length !== 5) { falhas++; resumo.push(`testes-3 (${c.nome}): ${txt}`); }
}
console.log("Bateria: tudo o que os minis têm, caso a caso (não só o que os labs usam)");
{
  const real = porArquivo["bateria.test.mjs"] || [{ nome: "(o Vitest não rodou a bateria)", ok: false }];
  const r = new Map(real.map(x => [x.nome, x.ok])), m = new Map(bateriaMini.map(x => [x.nome, x.ok]));
  const dif = [...new Set([...r.keys(), ...m.keys()])].filter(n => r.get(n) !== m.get(n));
  console.log(`  ${dif.length ? "✘" : "✔"} mini-Vitest: ${real.length} casos, ${real.filter(x => x.ok).length} passam e ${real.filter(x => !x.ok).length} falham${dif.length ? "" : " nos dois"}`);
  for (const n of dif) { falhas++; const d = `${n}: real ${r.has(n) ? (r.get(n) ? "passa" : "falha") : "não tem"}, mini ${m.has(n) ? (m.get(n) ? "passa" : "falha") : "não tem"}`; console.log("       " + d); resumo.push("bateria mini-Vitest · " + d); }
  let tlr = [];
  try { tlr = JSON.parse(readFileSync(join(tmp, "tl-bateria.json"), "utf8")); } catch { falhas++; resumo.push("bateria mini-TL: não rodou"); console.log("  ✘ mini-Testing Library: a bateria não rodou"); }
  const difTL = tlr.filter(x => x.mini !== x.real);
  if (tlr.length) console.log(`  ${difTL.length ? "✘" : "✔"} mini-Testing Library: ${tlr.length} consultas no mesmo HTML${difTL.length ? "" : ", mesmo resultado nas duas"}`);
  for (const x of difTL) { falhas++; const d = `${x.c}: real ${x.real} · mini ${x.mini}`; console.log("       " + d); resumo.push("bateria mini-TL · " + d); }
  // a bateria cobre tudo o que os minis têm?
  const faltam = [];
  for (const [grupo, nomes] of Object.entries(apiMini)) for (const n of nomes) {
    if (!API_VT[grupo]?.includes(n)) faltam.push(`mini-Vitest tem ${grupo}.${n}, que não está na lista API_VT da bateria`);
    else if (!new RegExp(`\\b${n}\\b`).test(BATERIA_VT)) faltam.push(`mini-Vitest: nenhum caso da bateria usa ${n}`);
  }
  for (const n of apiTL) if (!API_TL.includes(n)) faltam.push(`mini-TL tem ${n}, que não está na lista API_TL`); else if (n !== "nomeAcessivel" && !CONSULTAS_TL.some(c => c[0] === n)) faltam.push(`mini-TL: nenhuma consulta da bateria usa ${n}`);
  for (const p of papeisTL) if (!PAPEIS_TL.includes(p)) faltam.push(`mini-TL tem o papel ${p}, que não está em PAPEIS_TL`); else if (!CONSULTAS_TL.some(c => c[1] === p)) faltam.push(`mini-TL: nenhuma consulta da bateria usa o papel ${p}`);
  if (!apiTL.length || !papeisTL.length) faltam.push("não consegui ler as consultas e os papéis da mini-TL no setup do testes-3");
  console.log(`  ${faltam.length ? "✘" : "✔"} a bateria cobre tudo: ${Object.values(apiMini).flat().length} nomes do mini-Vitest, ${apiTL.length} consultas e ${papeisTL.length} papéis da mini-TL`);
  for (const f of faltam) { falhas++; console.log("       " + f); resumo.push(f); }
}

if (!process.env.MANTER) rmSync(tmp, { recursive: true, force: true });
if (resumo.length) anota("Vitest e Testing Library de verdade x labs de teste", resumo.join("\n"));
console.log(falhas ? `\n${falhas} diferença(s).` : "\nTudo certo: os labs se comportam como o Vitest e a Testing Library de verdade.");
process.exit(falhas ? 1 : 0);
