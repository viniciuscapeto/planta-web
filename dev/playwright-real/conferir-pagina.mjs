// A página ferramentas/conferir.html num navegador de verdade (Chromium do Playwright), com o projeto do m13
// (dev/montar_fixture.js, com git). As regras e a leitura do .git já são comparadas com o terminal, item por item,
// no dev/conferir_navegador.mjs; aqui o que se confere é a página: os dois jeitos de escolher a pasta e o resumo.
//   1. <input webkitdirectory> (Firefox e Safari): a pasta inteira, com o .git, pelo setInputFiles do Playwright;
//   2. showDirectoryPicker (Chrome e Edge): a pasta vai para o armazenamento do próprio navegador (OPFS), que dá
//      handles de pasta de verdade, e o seletor devolve esse handle (o seletor do sistema não abre num teste).
// Em cada um: o resumo tem de ser o mesmo do conferidor do terminal, e a troca para minha-loja tem de reconferir.
// Uso (dentro de dev/playwright-real, depois do npm install): node conferir-pagina.mjs   (PW_CHANNEL=chrome: o Chrome do PC)
import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, extname, join, normalize, relative, resolve, sep } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const anota = (titulo, texto) => { if (process.env.GITHUB_ACTIONS) console.log(`::error title=${titulo}::${String(texto).replace(/%/g, "%25").replace(/\r?\n/g, "%0A")}`); };

// o projeto, como no job "aulas" do CI
const tmp = mkdtempSync(join(tmpdir(), "conferir-pagina-"));
const D = join(tmp, "diario-estudos");
execFileSync(process.execPath, [join(raiz, "dev", "montar_fixture.js"), raiz, D], { stdio: "ignore" });
const git = (...a) => execFileSync("git", ["-c", "user.name=ci", "-c", "user.email=ci@exemplo.com", ...a], { cwd: D, stdio: "ignore" });
git("init", "-q", "-b", "main"); git("add", "-A"); git("commit", "-qm", "fixture");
git("remote", "add", "origin", "https://github.com/exemplo/diario-estudos.git");
const terminal = modo => {
  const r = (() => { try { return execFileSync(process.execPath, [join(raiz, "ferramentas", "conferir-next.mjs"), "--pasta", D, ...(modo === "loja" ? ["--loja"] : [])], { env: { ...process.env, NO_COLOR: "1" } }).toString(); } catch (e) { return e.stdout.toString(); } })();
  return r.trim().split(/\r?\n/).find(l => /aulas (prontas|conferidas)/.test(l)).trim();
};
const esperado = { diario: terminal("diario"), loja: terminal("loja") };

// o site, servido por HTTP (a página busca o conferir-next.mjs ao lado dela)
const TIPOS = { ".html": "text/html; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css" };
const servidor = createServer((req, res) => {
  const arq = normalize(join(raiz, decodeURIComponent(new URL(req.url, "http://x").pathname)));
  if (!arq.startsWith(raiz) || !existsSync(arq) || !statSync(arq).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TIPOS[extname(arq)] || "application/octet-stream" }); res.end(readFileSync(arq));
});
await new Promise(r => servidor.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${servidor.address().port}/ferramentas/conferir.html`;

const navegador = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
let falhas = 0;
const falha = (o, m) => { falhas++; console.log(`  ✘ ${o}\n     - ${m}`); anota(`Página do conferidor: ${o}`, m); };

async function resumo(page) {
  await page.waitForFunction(() => /aulas (prontas|conferidas)|Não consegui|package\.json/.test(document.querySelector("#resultado .resumo")?.textContent || document.getElementById("estado").textContent), null, { timeout: 30000 });
  return { r: (await page.textContent("#resultado .resumo").catch(() => ""))?.trim(), estado: await page.textContent("#estado") };
}
async function confere(nome, page) {
  const a = await resumo(page);
  if (a.r !== esperado.diario) return falha(nome, `resumo "${a.r}", o terminal diz "${esperado.diario}" (${a.estado})`);
  if (!/com o \.git/.test(a.estado)) return falha(nome, `a página não leu o .git: ${a.estado}`);
  await page.evaluate(() => { document.querySelector("#resultado").innerHTML = ""; });
  await page.check('input[value="loja"]');
  const b = await resumo(page);
  if (b.r !== esperado.loja) return falha(nome, `em minha-loja, resumo "${b.r}", o terminal diz "${esperado.loja}"`);
  console.log(`  ✔ ${nome}: "${a.r}" e, em minha-loja, "${b.r}" (iguais ao terminal)`);
}

try {
  console.log(`Página do conferidor · ${url}`);
  // 1. sem showDirectoryPicker: o <input webkitdirectory>
  {
    const ctx = await navegador.newContext(); const page = await ctx.newPage();
    const erros = []; page.on("pageerror", e => erros.push(e.message));
    await page.addInitScript(() => { delete window.showDirectoryPicker; });
    await page.goto(url);
    await page.setInputFiles("#lista", D);
    await confere("<input webkitdirectory>", page);
    if (erros.length) falha("<input webkitdirectory>", "erros de JavaScript: " + erros.join(" | "));
    await ctx.close();
  }
  // 2. showDirectoryPicker, com um handle de pasta de verdade (OPFS)
  {
    const ctx = await navegador.newContext(); const page = await ctx.newPage();
    const erros = []; page.on("pageerror", e => erros.push(e.message));
    await page.goto(url);
    const arquivos = [];
    const anda = d => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) anda(p); else arquivos.push([relative(D, p).split(sep).join("/"), readFileSync(p).toString("base64")]); } };
    anda(D);
    await page.evaluate(async arquivos => {
      const raizOpfs = await navigator.storage.getDirectory();
      const pasta = await raizOpfs.getDirectoryHandle("diario-estudos", { create: true });
      for (const [rel, b64] of arquivos) {
        let h = pasta; const partes = rel.split("/");
        for (const p of partes.slice(0, -1)) h = await h.getDirectoryHandle(p, { create: true });
        const w = await (await h.getFileHandle(partes.at(-1), { create: true })).createWritable();
        await w.write(Uint8Array.from(atob(b64), c => c.charCodeAt(0))); await w.close();
      }
      window.showDirectoryPicker = async () => pasta;
    }, arquivos);
    await page.click("#escolher");
    await confere(`showDirectoryPicker (${arquivos.length} arquivos, com o .git)`, page);
    // "Conferir de novo" lê a pasta outra vez: apaga um arquivo e a aula projeto-6 tem de cair
    await page.check('input[value="diario"]'); await resumo(page);
    await page.evaluate(async () => { const p = await (await navigator.storage.getDirectory()).getDirectoryHandle("diario-estudos"); await (await p.getDirectoryHandle("app")).removeEntry("error.tsx"); });
    await page.evaluate(() => { document.querySelector("#resultado").innerHTML = ""; });
    await page.click("#denovo");
    const c = await resumo(page);
    if (!/projeto-6/.test(c.r || "")) falha("Conferir de novo", `depois de apagar app/error.tsx, o resumo devia parar no projeto-6: "${c.r}"`);
    else console.log(`  ✔ Conferir de novo (sem app/error.tsx): "${c.r}"`);
    if (erros.length) falha("showDirectoryPicker", "erros de JavaScript: " + erros.join(" | "));
    await ctx.close();
  }
} catch (e) { falha("teste", e.stack || String(e)); }

await navegador.close(); servidor.close(); rmSync(tmp, { recursive: true, force: true });
console.log(`\n${falhas ? `${falhas} problema(s)` : "Tudo certo"}.`);
process.exit(falhas ? 1 : 0);
