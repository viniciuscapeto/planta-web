// Prova que o mini-Playwright do lab testes-5 (aulas/m11-testes.js) se comporta como o Playwright de verdade.
// Monta as 4 versões do app do lab (certo, as 2 com bug e a de visual mudado), cada uma servida em "/",
// e roda com o @playwright/test real:
//   - os testes da SOLUÇÃO: passam no app certo e no visual mudado; algum falha em cada versão com bug;
//   - o código INICIAL (seletores CSS): quebra no visual mudado, como o lab ensina.
// Uso: npm install (nesta pasta), depois node conferir.mjs
//   PW_CHANNEL=chrome usa o Chrome instalado no PC, em vez do Chromium do Playwright (npx playwright install chromium).
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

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

const pagina = versao => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Registrar sessão</title></head><body>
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
writeFileSync(join(tmp, "sol.spec.mjs"), cabecalho + lab.sol.js);
writeFileSync(join(tmp, "inicial.spec.mjs"), cabecalho + lab.arquivos.js);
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

const casos = [
  ["sol.spec.mjs", "certo", "todos passam", r => r.length >= 2 && r.every(x => x.ok)],
  ["sol.spec.mjs", "visual", "todos passam (só o visual mudou)", r => r.length >= 2 && r.every(x => x.ok)],
  ["sol.spec.mjs", "naoLista", "algum falha (mensagem sem item na lista)", r => r.length >= 2 && r.some(x => !x.ok)],
  ["sol.spec.mjs", "aceitaZero", "algum falha (aceita 0 minutos)", r => r.length >= 2 && r.some(x => !x.ok)],
  ["inicial.spec.mjs", "visual", "o código inicial (seletores CSS) quebra", r => r.length >= 1 && r.some(x => !x.ok)],
];
let falhas = 0; const resumo = [];
for (const [arquivo, versao, espera, ok] of casos) {
  const r = await rodar(arquivo, versao);
  const passou = ok(r);
  const detalhe = r.map(x => `${x.ok ? "✔" : "✘"} ${x.nome}${x.ok ? "" : " (" + x.erro.slice(0, 120) + ")"}`).join("; ");
  console.log(`${passou ? "✔" : "✘"} ${arquivo} no app "${versao}": ${espera}\n     ${detalhe}`);
  if (!passou) { falhas++; resumo.push(`${arquivo} no app "${versao}": esperava "${espera}". ${detalhe}`); }
}
servidor.close();
rmSync(tmp, { recursive: true, force: true });
if (resumo.length) anota("Playwright de verdade x lab testes-5", resumo.join("\n"));
console.log(falhas ? `\n${falhas} problema(s).` : "\nTudo certo: o lab se comporta como o Playwright de verdade.");
process.exit(falhas ? 1 : 0);
