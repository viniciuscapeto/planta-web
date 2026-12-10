// Prova que o mini-Playwright do lab testes-5 (aulas/m11-testes.js) se comporta como o Playwright de verdade.
// Monta as 4 versões do app do lab (certo, as 2 com bug e a de visual mudado), cada uma servida em "/", e:
//   1. roda com o @playwright/test real o que o lab promete:
//      - os testes da SOLUÇÃO passam no app certo e no visual mudado, e algum falha em cada versão com bug;
//      - o código INICIAL (seletores CSS) quebra no visual mudado;
//   2. compara, teste por teste, o mini-Playwright (rodando no jsdom, como no lab) com o Playwright de verdade:
//      a solução, o código inicial e códigos extras que exercitam as regras de texto (maiúsculas, pedaços,
//      exact, toContainText e toHaveText) e o modo estrito, nas 4 versões do app. Passou ou falhou tem de bater.
// Uso: npm install (nesta pasta), depois node conferir.mjs
//   PW_CHANNEL=chrome usa o Chrome instalado no PC, em vez do Chromium do Playwright (npx playwright install chromium).
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MessageChannel } from "node:worker_threads";
import { JSDOM, VirtualConsole } from "jsdom";

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aqui, "../..");
const tmp = join(aqui, ".tmp");
const anota = (titulo, texto) => { if (process.env.GITHUB_ACTIONS) console.log(`::error title=${titulo}::${String(texto).replace(/%/g, "%25").replace(/\r?\n/g, "%0A")}`); };

// o lab, lido do arquivo da aula (o mesmo que o site usa)
const janela = {};
new Function("window", readFileSync(join(raiz, "aulas/m11-testes.js"), "utf8"))(janela);
const lab = janela.MODULOS.flatMap(m => m.aulas).find(a => a.id === "testes-5").lab;
const app = lab.setup.slice(lab.setup.indexOf("function montar(versao)")).replace(/window\.montarApp\(\);\s*$/, "");
if (!app.startsWith("function montar")) { console.error("Não achei o app (function montar) no setup do lab."); process.exit(2); }

const VERSOES = ["certo", "visual", "naoLista", "aceitaZero"];
// códigos extras: as regras de texto do Playwright e o modo estrito
const EXTRAS = {
  "maiúsculas, pedaços e exact": `test("nome e label em minúsculas e pela metade", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("tópico").selectOption("React");
  await page.getByLabel("minutos").fill("30");
  await page.getByRole("button", { name: "registrar" }).click();
  await expect(page.getByRole("status")).toContainText("registrada");
});
test("exact: true com o nome pela metade", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Regist", exact: true }).click();
});
test("exact: true com o nome inteiro", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Minutos", { exact: true }).fill("15");
  await page.getByRole("button", { name: "Registrar", exact: true }).click();
  await expect(page.getByText("Sessão registrada!", { exact: true })).toBeVisible();
});`,
  "toContainText e toHaveText": `test("toContainText diferencia maiúsculas", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Minutos").fill("10");
  await page.getByRole("button", { name: "Registrar" }).click();
  await expect(page.getByRole("status")).toContainText("REGISTRADA");
});
test("toHaveText exige o texto inteiro", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Minutos").fill("10");
  await page.getByRole("button", { name: "Registrar" }).click();
  await expect(page.getByRole("status")).toHaveText("Sessão registrada");
});
test("not.toBeVisible de quem não existe", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Informe os minutos")).not.toBeVisible();
});`,
  "modo estrito": `test("dois itens e um clique sem first()", async ({ page }) => {
  await page.goto("/");
  for (const m of ["10", "20"]) {
    await page.getByLabel("Minutos").fill(m);
    await page.getByRole("button", { name: "Registrar" }).click();
    await expect(page.getByRole("status")).toHaveText("Sessão registrada!");
  }
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await page.getByRole("listitem").click();
});
test("filter e first resolvem o modo estrito", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Minutos").fill("25");
  await page.getByRole("button", { name: "Registrar" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "25 min" }).first()).toBeVisible();
});`,
};
const CODIGOS = { solução: lab.sol.js, inicial: lab.arquivos.js, ...EXTRAS };

// a bateria: tudo o que o mini-Playwright tem, numa página própria (a "versão" bateria)
const { montarBateria, BATERIA_PW, API_PW } = await import("./bateria-pw.mjs");
CODIGOS.bateria = BATERIA_PW;

const pagina = versao => versao === "bateria"
  ? `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Bateria</title></head><body><script>(${montarBateria})();</script></body></html>`
  : `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Registrar sessão</title></head><body>
<script>window.__dorme = ms => new Promise(r => setTimeout(r, ms));
${app}
montar(${JSON.stringify(versao)});</script></body></html>`;

let versaoAtual = "certo";
const servidor = createServer((req, res) => { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end(pagina(versaoAtual)); });
await new Promise(r => servidor.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${servidor.address().port}`;

rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
const cabecalho = `import { test, expect } from "@playwright/test";\n\n`;
const arquivoDe = {};
Object.entries(CODIGOS).forEach(([nome, codigo], i) => { arquivoDe[nome] = `c${i}.spec.mjs`; writeFileSync(join(tmp, arquivoDe[nome]), cabecalho + codigo); });
writeFileSync(join(tmp, "playwright.config.mjs"), `export default {
  testDir: ".", outputDir: "saida", workers: 1, retries: 0, timeout: 15000,
  expect: { timeout: 3000 },
  reporter: [["json", { outputFile: "resultado.json" }]],
  use: { actionTimeout: 3000, baseURL: ${JSON.stringify(base)}${process.env.PW_CHANNEL ? `, channel: ${JSON.stringify(process.env.PW_CHANNEL)}` : ""} },
};\n`);

// roda um arquivo de teste contra uma versão do app e devolve [{ nome, ok, erro }]
async function rodar(arquivo, versao) {
  versaoAtual = versao;
  rmSync(join(tmp, "resultado.json"), { force: true });
  const cli = join(aqui, "node_modules/@playwright/test/cli.js");
  await new Promise(r => spawn(process.execPath, [cli, "test", arquivo, "--config", "playwright.config.mjs"], { cwd: tmp, stdio: "ignore" }).on("exit", r));
  let rel;
  try { rel = JSON.parse(readFileSync(join(tmp, "resultado.json"), "utf8")); } catch { return [{ nome: "(o Playwright não gerou resultado)", ok: false, erro: "sem resultado.json" }]; }
  const lista = [];
  const visita = s => { for (const sp of s.specs || []) for (const t of sp.tests) { const r = t.results.at(-1) || {}; lista.push({ nome: sp.title, ok: r.status === "passed", erro: (r.error?.message || "").replace(/\u001b\[[0-9;]*m/g, "").split("\n")[0] }); } (s.suites || []).forEach(visita); };
  (rel.suites || []).forEach(visita);
  if (!lista.length && rel.errors?.length) lista.push({ nome: "(erro ao carregar)", ok: false, erro: rel.errors[0].message?.split("\n")[0] });
  return lista;
}

// o mini-Playwright do lab, no jsdom: o setup do lab, a versão do app trocada como o verificador faz, e o código
async function rodarMini(codigo, versao) {
  const dom = new JSDOM("<!doctype html><html><body></body></html>", { runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
  const w = dom.window;
  if (!w.MessageChannel) w.MessageChannel = MessageChannel;
  w.eval(lab.setup);
  if (versao === "bateria") w.eval(`window.montarApp = ${montarBateria};`);
  else if (versao !== "certo") w.eval(`window.montarApp = window.__apps.${versao};`);
  let r;
  try { w.eval(codigo); r = await w.__esperar(); } catch (e) { r = [{ nome: "(erro ao carregar)", ok: false, erro: String(e) }]; }
  w.close();
  return r.map(x => ({ nome: x.nome, ok: x.ok, erro: x.erro || "" }));
}

let falhas = 0; const resumo = [];
const reais = {};   // "código|versão" -> resultado do Playwright de verdade
const real = async (nome, versao) => (reais[`${nome}|${versao}`] ??= await rodar(arquivoDe[nome], versao));

console.log("1. O que o lab promete, no Playwright de verdade");
const casos = [
  ["solução", "certo", "todos passam", r => r.length >= 2 && r.every(x => x.ok)],
  ["solução", "visual", "todos passam (só o visual mudou)", r => r.length >= 2 && r.every(x => x.ok)],
  ["solução", "naoLista", "algum falha (mensagem sem item na lista)", r => r.length >= 2 && r.some(x => !x.ok)],
  ["solução", "aceitaZero", "algum falha (aceita 0 minutos)", r => r.length >= 2 && r.some(x => !x.ok)],
  ["inicial", "visual", "o código inicial (seletores CSS) quebra", r => r.length >= 1 && r.some(x => !x.ok)],
];
for (const [nome, versao, espera, ok] of casos) {
  const r = await real(nome, versao);
  const passou = ok(r);
  const detalhe = r.map(x => `${x.ok ? "✔" : "✘"} ${x.nome}${x.ok ? "" : " (" + x.erro.slice(0, 120) + ")"}`).join("; ");
  console.log(`  ${passou ? "✔" : "✘"} ${nome} no app "${versao}": ${espera}\n       ${detalhe}`);
  if (!passou) { falhas++; resumo.push(`${nome} no app "${versao}": esperava "${espera}". ${detalhe}`); }
}

console.log("\n2. Mini-Playwright do lab (jsdom) x Playwright " + JSON.parse(readFileSync(join(aqui, "node_modules/@playwright/test/package.json"), "utf8")).version + ", teste por teste");
const chave = l => l.map(x => `${x.ok ? "✔" : "✘"} ${x.nome}`).sort().join(" | ");
for (const nome of Object.keys(CODIGOS)) {
  console.log(`  ${nome}`);
  for (const versao of nome === "bateria" ? ["bateria"] : VERSOES) {
    const [m, r] = [await rodarMini(CODIGOS[nome], versao), await real(nome, versao)];
    const igual = chave(m) === chave(r);
    console.log(`    ${igual ? "✔" : "✘"} app "${versao}": ${r.filter(x => x.ok).length} de ${r.length} passam${igual ? " nos dois" : ""}`);
    if (!igual) {
      falhas++;
      const d = `mini: ${m.map(x => `${x.ok ? "✔" : "✘"} ${x.nome}${x.ok ? "" : " (" + x.erro.slice(0, 100) + ")"}`).join("; ")}\n         real: ${r.map(x => `${x.ok ? "✔" : "✘"} ${x.nome}${x.ok ? "" : " (" + x.erro.slice(0, 100) + ")"}`).join("; ")}`;
      console.log("         " + d); resumo.push(`${nome} no app "${versao}": ${d}`);
    }
  }
}
// a bateria cobre tudo o que o mini-Playwright tem? (lido do próprio mini, no jsdom)
{
  const dom = new JSDOM("<!doctype html><html><body></body></html>", { runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
  const w = dom.window; if (!w.MessageChannel) w.MessageChannel = MessageChannel;
  w.eval(lab.setup);
  const loc = w.page.locator("x");
  const tem = { page: Object.keys(w.page), locator: Object.keys(loc).filter(k => !k.startsWith("_")), matchers: Object.keys(w.expect(loc)).filter(k => k !== "not") };
  w.close();
  const faltam = [];
  for (const [grupo, nomes] of Object.entries(tem)) for (const n of nomes) {
    if (!API_PW[grupo]?.includes(n)) faltam.push(`o mini-Playwright tem ${grupo}.${n}, que não está na lista API_PW da bateria`);
    else if (!new RegExp(`\\.${n}\\(`).test(BATERIA_PW)) faltam.push(`nenhum caso da bateria usa .${n}(`);
  }
  console.log(`\n3. ${faltam.length ? "✘" : "✔"} a bateria cobre tudo o que o mini-Playwright tem: ${Object.values(tem).flat().length} nomes (page, locator e matchers)`);
  for (const f of faltam) { falhas++; console.log("     " + f); resumo.push(f); }
}
servidor.close();
rmSync(tmp, { recursive: true, force: true });
if (resumo.length) anota("Playwright de verdade x lab testes-5", resumo.join("\n"));
console.log(falhas ? `\n${falhas} problema(s).` : "\nTudo certo: o lab se comporta como o Playwright de verdade.");
process.exit(falhas ? 1 : 0);
