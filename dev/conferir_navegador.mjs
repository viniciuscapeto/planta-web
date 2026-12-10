// O conferidor no navegador (ferramentas/conferir.html) diz o mesmo que o do terminal (ferramentas/conferir-next.mjs)?
// Monta o projeto do m13 (dev/montar_fixture.js) e um minha-loja, passa por vários estados (sem git, arquivos
// faltando, src/, .env.local no Git, índice v4, à frente do GitHub, atrás, divergente, depois de um git gc) e, em
// cada um, compara item por item: o terminal (--json, com o git de verdade) e o módulo do navegador
// (ferramentas/conferir-pasta.mjs, lendo a pasta e o .git sem o programa git).
// Uso: node dev/conferir_navegador.mjs        (precisa do git)
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, renameSync, readdirSync, readFileSync, unlinkSync, existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CONFERIDOR = join(raiz, "ferramentas", "conferir-next.mjs");
const { regrasDoTexto, lerPasta, pastaDaFoto } = await import(pathToFileURL(join(raiz, "ferramentas", "conferir-pasta.mjs")));
const regras = regrasDoTexto(readFileSync(CONFERIDOR, "utf8"));
const anota = (titulo, texto) => { if (process.env.GITHUB_ACTIONS) console.log(`::error title=${titulo}::${String(texto).replace(/%/g, "%25").replace(/\r?\n/g, "%0A")}`); };

const base = mkdtempSync(join(tmpdir(), "conferir-nav-"));
process.on("exit", () => rmSync(base, { recursive: true, force: true }));
const git = (dir, ...a) => execFileSync("git", ["-c", "user.name=ci", "-c", "user.email=ci@exemplo.com", "-c", "core.autocrlf=false", ...a], { cwd: dir, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
const escreve = (dir, rel, t) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), t); };

// a pasta pelo disco, do mesmo jeito que o navegador entrega (listar e ler)
const fonteDoDisco = dir => ({
  async listar(rel) { try { return (await readdir(join(dir, rel), { withFileTypes: true })).map(d => ({ nome: d.name, pasta: d.isDirectory() })); } catch { return null; } },
  async ler(rel) { try { return new Uint8Array(await readFile(join(dir, rel))); } catch { return null; } },
});

let falhas = 0, conferidos = 0;
async function compara(nome, dir, espera) {
  const foto = await lerPasta(fonteDoDisco(dir));
  const nav = regras(pastaDaFoto(foto, process.versions.node));
  const problemas = [];
  let pendentes = 0;
  for (const modo of ["diario", "loja"]) {
    const cli = JSON.parse(execFileSync(process.execPath, [CONFERIDOR, "--pasta", dir, "--json", ...(modo === "loja" ? ["--loja"] : [])]).toString());
    const aulas = modo === "loja" ? nav.LOJA : nav.DIARIO;
    for (const a of cli) {
      const n = nav.conferir(aulas.find(x => x.aula === a.aula)).itens;
      a.itens.forEach((it, i) => {
        conferidos++;
        if (it.r !== true) pendentes++;
        if (JSON.stringify(it) !== JSON.stringify(n[i])) problemas.push(`${a.aula} · ${it.d}\n       terminal:  ${JSON.stringify(it.r)}\n       navegador: ${JSON.stringify(n[i]?.r)}`);
      });
    }
    // o estado tem de mexer no que ele quer testar (senão a comparação não prova nada)
    if (espera && modo === espera.modo) {
      const it = cli.flatMap(a => a.itens).find(x => x.d === espera.item);
      const ok = it && (espera.r instanceof RegExp ? espera.r.test(String(it.r)) : it.r === espera.r);
      if (!ok) problemas.push(`o estado não ficou como o teste quer: "${espera.item}" deu ${JSON.stringify(it?.r)}`);
    }
  }
  if (problemas.length) { falhas++; console.log(`  ✘ ${nome}`); problemas.forEach(p => console.log("     - " + p)); anota(`Conferidor no navegador: ${nome}`, problemas.join("\n")); }
  else console.log(`  ✔ ${nome} (${pendentes} itens pendentes, iguais nos dois)`);
}

// ---------- Diário de Estudos ----------
console.log("Diário de Estudos (o projeto do m13):");
const D = join(base, "diario-estudos");
execFileSync(process.execPath, [join(raiz, "dev", "montar_fixture.js"), raiz, D], { stdio: "ignore" });
const semGit = join(base, "sem-git");
execFileSync(process.execPath, [join(raiz, "dev", "montar_fixture.js"), raiz, semGit], { stdio: "ignore" });
await compara("sem repositório git", semGit, { modo: "diario", item: "repositório git", r: /git init/ });

git(D, "init", "-q", "-b", "main"); git(D, "add", "-A"); git(D, "commit", "-qm", "fixture");
await compara("repositório sem remoto", D, { modo: "diario", item: "remoto no GitHub", r: /git remote add/ });
git(D, "remote", "add", "origin", "https://github.com/exemplo/diario-estudos.git");
await compara("como o CI (commit e remoto, sem upstream)", D, { modo: "diario", item: "tudo enviado (push)", r: true });

// arquivos faltando, numa cópia
const F = join(base, "faltando");
execFileSync(process.execPath, [join(raiz, "dev", "montar_fixture.js"), raiz, F], { stdio: "ignore" });
for (const f of ["app/error.tsx", "components/ui/card.tsx", ".env.local", "drizzle/0000_inicio.sql", "e2e/fluxo.spec.ts"]) unlinkSync(join(F, f));
escreve(F, "middleware.ts", "export function middleware() {}"); unlinkSync(join(F, "proxy.ts"));
git(F, "init", "-q", "-b", "main");
await compara("arquivos faltando (e middleware.ts no lugar do proxy.ts)", F, { modo: "diario", item: "proxy.ts (o antigo middleware.ts)", r: /renomeie/ });

// o código em src/ (opção do create-next-app)
const S = join(base, "com-src");
execFileSync(process.execPath, [join(raiz, "dev", "montar_fixture.js"), raiz, S], { stdio: "ignore" });
mkdirSync(join(S, "src"));
for (const p of ["app", "components", "lib"]) renameSync(join(S, p), join(S, "src", p));
git(S, "init", "-q", "-b", "main"); git(S, "add", "-A"); git(S, "commit", "-qm", "src");
await compara("código em src/", S, { modo: "diario", item: "App Router (pasta app/)", r: true });

// o que está ou não no Git (ls-files)
git(D, "add", "-f", ".env.local"); git(D, "rm", "-r", "-q", "--cached", "drizzle"); git(D, "commit", "-qm", "env no git");
await compara(".env.local no Git e drizzle/ fora", D, { modo: "diario", item: ".env.local fora do Git", r: /git rm --cached/ });
git(D, "update-index", "--index-version", "4");
await compara("o mesmo, com o índice na versão 4", D, { modo: "diario", item: "migrations no Git", r: /ainda não foi commitada/ });
git(D, "update-index", "--index-version", "3");
git(D, "rm", "-q", "--cached", ".env.local"); git(D, "add", "drizzle"); git(D, "commit", "-qm", "conserta");

// push: à frente, atrás e divergente do GitHub (a ref do remoto é posta à mão: não há rede no teste)
git(D, "config", "branch.main.remote", "origin"); git(D, "config", "branch.main.merge", "refs/heads/main");
git(D, "update-ref", "refs/remotes/origin/main", "HEAD");
await compara("tudo enviado", D, { modo: "diario", item: "tudo enviado (push)", r: true });
for (const n of [1, 2]) { escreve(D, `lib/extra${n}.ts`, `export const x${n} = ${n};`); git(D, "add", "-A"); git(D, "commit", "-qm", "extra " + n); }
await compara("2 commits sem push", D, { modo: "diario", item: "tudo enviado (push)", r: /git push/ });
git(D, "update-ref", "refs/remotes/origin/main", "HEAD"); git(D, "update-ref", "refs/heads/main", "HEAD~1");
await compara("atrás do GitHub (só falta o pull)", D, { modo: "diario", item: "tudo enviado (push)", r: true });
escreve(D, "lib/extra3.ts", "export const x3 = 3;"); git(D, "add", "-A"); git(D, "commit", "-qm", "diverge");
await compara("divergente (um commit de cada lado)", D, { modo: "diario", item: "tudo enviado (push)", r: /git push/ });
git(D, "update-ref", "refs/remotes/origin/main", "HEAD"); git(D, "gc", "-q");
if (!existsSync(join(D, ".git", "packed-refs"))) git(D, "pack-refs", "--all");
await compara("depois de um git gc (objetos e refs empacotados)", D, { modo: "diario", item: "tudo enviado (push)", r: true });

// ---------- minha-loja ----------
console.log("minha-loja (módulo Next.js):");
const L = join(base, "minha-loja");
const loja = {
  "package.json": JSON.stringify({ name: "minha-loja", dependencies: { next: "16.0.7", react: "19.2.0" } }),
  "next.config.ts": "export default { cacheComponents: true };",
  "app/layout.tsx": "export const metadata = { title: { template: '%s | Loja', default: 'Loja' } };",
  "app/page.tsx": "import Link from 'next/link';\nexport default function P() { return <Link href=\"/produtos/1\">um</Link>; }",
  "app/not-found.tsx": "export default function N() { return null; }",
  "app/produtos/page.tsx": "import { Suspense } from 'react';\nexport default function P() { return <Suspense fallback={null}><Lista /></Suspense>; }",
  "app/produtos/loading.tsx": "export default function L() { return null; }",
  "app/produtos/[id]/page.tsx": "import BotaoCurtir from '../botao-curtir';\nexport default async function P({ params }) { const { id } = await params; return <BotaoCurtir />; }",
  "app/produtos/botao-curtir.tsx": "\"use client\";\nexport default function BotaoCurtir() { return null; }",
  "lib/dados.ts": "export async function produtos() { \"use cache\"; cacheLife(\"minutes\"); return []; }",
  "app/tarefas/actions.ts": "\"use server\";\nimport { revalidatePath } from 'next/cache';\nexport async function criar() { revalidatePath(\"/tarefas\"); }",
  "app/tarefas/form.tsx": "\"use client\";\nimport { useActionState } from 'react';",
  "app/tarefas/page.tsx": "export default function T() { return null; }",
  "app/api/produtos/route.ts": "export async function GET() { return Response.json({}, { status: 400 }); }",
  "proxy.ts": "export function proxy(req) { req.cookies.get('sessao'); }",
  "app/painel/page.tsx": "import { cookies } from 'next/headers';\nexport default async function P() { const c = await cookies(); return null; }",
  // o que a busca nos arquivos tem de pular, nos dois: node_modules e pastas com ponto
  "app/node_modules/pacote/index.tsx": "\"use client\";\nimport b from 'botao-curtir';",
  "app/.rascunho/velho.tsx": "\"use client\";\nimport b from './botao-curtir';",
};
for (const [p, t] of Object.entries(loja)) escreve(L, p, t);
await compara("minha-loja completa", L, { modo: "loja", item: "o botão é usado numa página servidor", r: true });
writeFileSync(join(L, "app/produtos/[id]/page.tsx"), "\"use client\";\n" + loja["app/produtos/[id]/page.tsx"]);
unlinkSync(join(L, "lib/dados.ts")); escreve(L, "app/dados.ts", "export async function p() { \"use cache\"; return []; }");
unlinkSync(join(L, "next.config.ts")); escreve(L, "next.config.mjs", "export default { cacheComponents: true };");
await compara("minha-loja com erros (\"use client\" na página, sem cacheLife, next.config.mjs)", L, { modo: "loja", item: "o botão é usado numa página servidor", r: /tire de lá/ });
mkdirSync(join(L, "src")); renameSync(join(L, "app"), join(L, "src", "app"));
await compara("minha-loja em src/", L, { modo: "loja", item: "arquivo app/layout.tsx", r: true });

console.log(`\n${falhas ? `${falhas} estado(s) com diferença` : "Tudo igual"}: ${conferidos} itens comparados.`);
process.exit(falhas ? 1 : 0);
