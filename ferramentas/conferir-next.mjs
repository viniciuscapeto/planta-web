#!/usr/bin/env node
/*
  Conferidor dos projetos Next.js da Planta Web.
  https://viniciuscapeto.github.io/planta-web/ferramentas/conferir-next.mjs

  Salve este arquivo na pasta do seu projeto e rode no terminal, dentro dela:

    node conferir-next.mjs            confere o Diário de Estudos (projeto-guia), aula por aula
    node conferir-next.mjs --loja     confere o projeto de treino do módulo Next.js (minha-loja)
    node conferir-next.mjs --rodar    também roda lint, typecheck, testes e build (demora mais)
    node conferir-next.mjs --tudo     mostra todas as aulas, sem parar na primeira pendente
    node conferir-next.mjs --pasta C:\dev\diario-estudos   confere outra pasta

  Ele só LÊ os arquivos do projeto (nada é alterado nem enviado para lugar nenhum).
  Para na primeira aula que ainda não está pronta e diz o que falta.
  Precisa do Node 20 ou mais novo. Não usa nenhuma biblioteca.

  Sem terminal: a página https://viniciuscapeto.github.io/planta-web/ferramentas/conferir.html
  faz as mesmas conferências no navegador, com a pasta que você escolher (só não roda os comandos do --rodar).
*/
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve, relative, sep } from "node:path";
import { execSync, spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const tem = f => args.includes(f);
const iPasta = args.indexOf("--pasta");
const RAIZ = resolve(iPasta >= 0 && args[iPasta + 1] ? args[iPasta + 1] : process.cwd());
const MODO = tem("--loja") ? "loja" : "diario";
const RODAR = tem("--rodar"), TUDO = tem("--tudo") || tem("--json");

if (tem("--ajuda") || tem("-h") || tem("--help")) {
  console.log(readFileSync(new URL(import.meta.url), "utf8").split("*/")[0].replace(/^[^]*?\/\*/, "").trim());
  process.exit(0);
}

/* ---------- saída ---------- */
const cor = process.stdout.isTTY && !process.env.NO_COLOR;
const c = (n, s) => (cor ? `\x1b[${n}m${s}\x1b[0m` : s);
const verde = s => c(32, s), vermelho = s => c(31, s), amarelo = s => c(33, s), cinza = s => c(90, s), negrito = s => c(1, s);

/* ---------- acesso à pasta do projeto, no terminal ----------
   As regras (mais abaixo) só enxergam o projeto por estas funções, sempre com caminhos relativos à pasta.
   A página ferramentas/conferir.html roda as MESMAS regras no navegador (ela lê este arquivo e usa o trecho
   entre as marcas REGRAS), com funções equivalentes que leem a pasta escolhida pelo aluno, inclusive o .git. */
const PASTA = {
  existe: rel => existsSync(join(RAIZ, rel)),
  ler: rel => { try { return readFileSync(join(RAIZ, rel), "utf8"); } catch { return null; } },
  listar: rel => { try { return readdirSync(join(RAIZ, rel)); } catch { return null; } },
  /* os .ts/.tsx/.js/.jsx/.mjs de uma pasta (e subpastas) cujo texto bate com a regex: [{ p: caminho relativo, t: texto }] */
  procura(rel, re) {
    const achados = [];
    const anda = d => {
      let itens; try { itens = readdirSync(d); } catch { return; }
      for (const n of itens) {
        if (n === "node_modules" || n.startsWith(".")) continue;
        const p = join(d, n);
        let s; try { s = statSync(p); } catch { continue; }
        if (s.isDirectory()) anda(p);
        else if (/\.(tsx?|jsx?|mjs)$/.test(n)) { const t = readFileSync(p, "utf8"); if (re.test(t)) achados.push({ p: relative(RAIZ, p).split(sep).join("/"), t }); }
      }
    };
    anda(join(RAIZ, rel));
    return achados;
  },
  /* só estes comandos: rev-parse --is-inside-work-tree, remote get-url origin, status -sb e ls-files <caminho> */
  git: cmd => { try { return execSync("git " + cmd, { cwd: RAIZ, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return null; } },
  versaoNode: process.versions.node,
};

/* ==== REGRAS (início): daqui até a marca do fim, o código roda também no navegador (ferramentas/conferir.html) ==== */
function regras(PASTA) {
  /* O guia usa as pastas na raiz, mas aceita quem escolheu "src/" no create-next-app. */
  const SRC = PASTA.existe("src/app") ? "src/" : "";
  const naRaiz = new Set(["package.json", ".gitignore", ".env.example", ".env.local", "docker-compose.yml", "compose.yml", "drizzle.config.ts",
    "next.config.ts", "next.config.mjs", "next.config.js", "vitest.config.mts", "vitest.setup.ts", "playwright.config.ts", "components.json", "pnpm-lock.yaml"]);
  const caminho = rel => {
    const primeira = rel.split("/")[0];
    if (SRC && !naRaiz.has(rel) && !["drizzle", "e2e", ".github", "db"].includes(primeira)) {
      if (PASTA.existe(SRC + rel)) return SRC + rel;
    }
    return rel;
  };
  const existe = rel => PASTA.existe(caminho(rel));
  const ler = rel => PASTA.ler(caminho(rel));
  const procura = (pasta, re) => PASTA.procura(caminho(pasta), re);
  const git = PASTA.git;
  const json = rel => { try { return JSON.parse(ler(rel)); } catch { return null; } };
  const PKG = json("package.json") || {};
  const deps = { ...(PKG.dependencies || {}), ...(PKG.devDependencies || {}) };
  const script = n => (PKG.scripts || {})[n];
  const versaoMaior = v => { const m = String(v || "").match(/(\d+)/); return m ? +m[1] : 0; };
  const env = rel => {
    const t = ler(rel); if (t == null) return null;
    const o = {};
    for (const l of t.split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"#]*)"?/); if (m) o[m[1]] = m[2].trim(); }
    return o;
  };

  /* ---------- itens de verificação ----------
     Cada item: [descrição, função que devolve true | texto do que falta]
     Um item com "aviso: true" não reprova a aula, só alerta. */
  const arquivo = (rel, extra) => [`arquivo ${rel}`, () => existe(rel) || `crie ${rel}${extra ? " " + extra : ""}`];
  const contem = (rel, re, oque) => [`${rel}: ${oque}`, () => {
    const t = ler(rel);
    if (t == null) return `crie ${rel}`;
    return re.test(t) || `${rel} ainda não tem ${oque}`;
  }];
  const exporta = (rel, ...nomes) => [`${rel} exporta ${nomes.join(", ")}`, () => {
    const t = ler(rel);
    if (t == null) return `crie ${rel}`;
    const faltam = nomes.filter(n => !new RegExp(`export\\s+(default\\s+)?(async\\s+)?(function|const|let|class)\\s+${n}\\b|export\\s*\\{[^}]*\\b${n}\\b`).test(t));
    return !faltam.length || `${rel} ainda não exporta: ${faltam.join(", ")}`;
  }];
  const dep = (...nomes) => [`dependências: ${nomes.join(", ")}`, () => {
    const faltam = nomes.filter(n => !deps[n]);
    return !faltam.length || `instale: pnpm add ${faltam.join(" ")}  (ou -D, conforme a aula)`;
  }];
  const scripts = (...nomes) => [`scripts no package.json: ${nomes.join(", ")}`, () => {
    const faltam = nomes.filter(n => !script(n));
    return !faltam.length || `acrescente em "scripts" do package.json: ${faltam.join(", ")}`;
  }];
  const ignora = (...padroes) => [`.gitignore com ${padroes.join(", ")}`, () => {
    const t = ler(".gitignore") || "";
    const ls = t.split(/\r?\n/).map(s => s.trim());
    const faltam = padroes.filter(p => !ls.some(l => l === p || l === p.replace(/\/$/, "") || l === "/" + p || l === "/" + p.replace(/\/$/, "")));
    return !faltam.length || `acrescente ao .gitignore: ${faltam.join(", ")}`;
  }];
  const aviso = item => (item.aviso = true, item);

  /* ================= Diário de Estudos (módulo Projeto-guia) ================= */
  const DIARIO = [
    { aula: "projeto-2", t: "Criar o projeto e subir no GitHub", itens: [
      ["package.json do projeto Next", () => (PKG.dependencies && PKG.dependencies.next) ? true : "não achei um projeto Next aqui: rode este arquivo dentro da pasta diario-estudos (ou use --pasta)"],
      ["Next 16 ou mais novo", () => versaoMaior(deps.next) >= 16 || `o package.json pede next ${deps.next}; este guia usa o Next 16`],
      /* no navegador não dá para saber a versão do Node do PC: lá este aviso não aparece */
      aviso(["Node 24 LTS", () => PASTA.versaoNode == null || versaoMaior(PASTA.versaoNode) >= 24 || `você está no Node ${PASTA.versaoNode}; o guia usa o 24 LTS (funciona, mas instale o 24 quando puder)`]),
      ["App Router (pasta app/)", () => existe("app/layout.tsx") || "não achei app/layout.tsx: o projeto precisa usar o App Router"],
      arquivo("app/page.tsx"),
      ["pnpm como gerenciador", () => existe("pnpm-lock.yaml") || "não achei pnpm-lock.yaml: instale as dependências com pnpm install (e apague package-lock.json, se houver)"],
      ["campo packageManager", () => /^pnpm@/.test(PKG.packageManager || "") || "rode corepack use pnpm@latest (ou escreva \"packageManager\": \"pnpm@<versão>\" no package.json)"],
      scripts("dev", "build", "lint", "typecheck"),
      ["typecheck usa tsc --noEmit", () => /tsc\b.*--noEmit/.test(script("typecheck") || "") || "o script typecheck deve ser: tsc --noEmit"],
      arquivo(".env.example"),
      ignora("node_modules", ".env*", "!.env.example"),
      ["repositório git", () => git("rev-parse --is-inside-work-tree") === "true" || "a pasta não é um repositório git: git init"],
      ["remoto no GitHub", () => /github\.com/.test(git("remote get-url origin") || "") || "falta o remoto: git remote add origin https://github.com/<você>/diario-estudos.git"],
      aviso(["tudo enviado (push)", () => {
        const s = git("status -sb"); if (s == null) return "não consegui ler o git status";
        return !/\[ahead \d+/.test(s.split("\n")[0]) || "há commits que ainda não foram enviados: git push";
      }]),
    ], rodar: ["lint", "typecheck", "build"] },

    { aula: "projeto-3", t: "Layout, Tailwind e componentes", itens: [
      ["shadcn/ui inicializado", () => existe("components.json") || "rode pnpm dlx shadcn@latest init"],
      ["componentes do shadcn", () => {
        const faltam = ["button", "card", "input", "label", "textarea"].filter(n => !existe(`components/ui/${n}.tsx`));
        return !faltam.length || `rode pnpm dlx shadcn@latest add ${faltam.join(" ")}`;
      }],
      exporta("lib/formatar.ts", "formatarDuracao", "formatarData"),
      exporta("components/cabecalho.tsx", "Cabecalho"),
      exporta("components/progresso-topico.tsx", "ProgressoTopico"),
      ["ProgressoTopico é Server Component", () => !/^\s*["']use client["']/m.test(ler("components/progresso-topico.tsx") || "") || "components/progresso-topico.tsx não precisa de \"use client\" (não tem estado nem eventos)"],
      contem("app/layout.tsx", /Cabecalho/, "o <Cabecalho /> no layout"),
      contem("app/layout.tsx", /export\s+const\s+metadata/, "export const metadata"),
    ], rodar: ["lint", "typecheck"] },

    { aula: "projeto-4", t: "Banco: schema Drizzle, migrations e seed", itens: [
      ["docker-compose.yml (ou banco no Neon)", () => existe("docker-compose.yml") || existe("compose.yml") || /neon\.tech/.test((env(".env.local") || {}).DATABASE_URL || "") || "crie docker-compose.yml com o Postgres (ou use um banco no Neon e ponha a URL no .env.local)"],
      ["DATABASE_URL no .env.local", () => { const e = env(".env.local"); return e == null ? "crie .env.local com DATABASE_URL" : (/^postgres(ql)?:\/\//.test(e.DATABASE_URL || "") || "o .env.local precisa de DATABASE_URL=postgres://..."); }],
      [".env.local fora do Git", () => {
        const r = git("ls-files .env.local"); if (r == null) return true;
        return r === "" || "o .env.local está no Git! Rode git rm --cached .env.local, confira o .gitignore e troque as senhas que estavam nele";
      }],
      dep("drizzle-orm", "postgres", "drizzle-kit", "tsx"),
      contem("db/schema.ts", /pgTable\(\s*["']topicos["']/, "a tabela topicos"),
      contem("db/schema.ts", /pgTable\(\s*["']sessoes["']/, "a tabela sessoes"),
      exporta("db/index.ts", "db"),
      arquivo("drizzle.config.ts"),
      arquivo("db/seed.ts"),
      scripts("db:generate", "db:migrate", "db:seed", "db:studio"),
      ["migration gerada (pasta drizzle/)", () => {
        const l = PASTA.listar("drizzle");
        return l ? (l.some(n => n.endsWith(".sql")) || "rode pnpm db:generate") : "rode pnpm db:generate (ela cria a pasta drizzle/ com o SQL)";
      }],
      aviso(["migrations no Git", () => {
        const r = git("ls-files drizzle"); if (r == null) return true;
        return r !== "" || "a pasta drizzle/ ainda não foi commitada: as migrations fazem parte do código";
      }]),
    ], rodar: ["typecheck"] },

    { aula: "projeto-5", t: "Listar e criar: Server Components, Server Actions e Zod", itens: [
      dep("server-only", "zod"),
      exporta("lib/usuario.ts", "exigirUsuarioId"),
      exporta("lib/datas.ts", "inicioDaSemana", "hojeISO"),
      exporta("lib/consultas.ts", "listarTopicos", "progressoDaSemana", "listarSessoes"),
      contem("lib/consultas.ts", /import\s+["']server-only["']/, "import \"server-only\""),
      exporta("lib/validacao.ts", "sessaoSchema", "topicoSchema"),
      contem("app/actions.ts", /^\s*["']use server["']/m, "\"use server\" na primeira linha"),
      exporta("app/actions.ts", "criarSessao"),
      contem("app/actions.ts", /revalidatePath\s*\(/, "revalidatePath depois de gravar"),
      contem("app/actions.ts", /safeParse|\.parse\s*\(/, "validação com o Zod"),
      exporta("components/form-sessao.tsx", "FormSessao"),
      contem("components/form-sessao.tsx", /useActionState/, "useActionState"),
      exporta("components/lista-sessoes.tsx", "ListaSessoes"),
      aviso(["desafio: tópicos", () => (existe("components/form-topico.tsx") && existe("app/topicos/page.tsx")) || "desafio da aula: crie components/form-topico.tsx e app/topicos/page.tsx (e a action criarTopico)"]),
    ], rodar: ["typecheck", "build"] },

    { aula: "projeto-6", t: "Editar, excluir, otimismo e estados de carregamento", itens: [
      exporta("app/actions.ts", "atualizarSessao", "excluirSessao"),
      exporta("lib/consultas.ts", "buscarSessao"),
      arquivo("app/sessoes/[id]/editar/page.tsx"),
      contem("app/sessoes/[id]/editar/page.tsx", /await\s+params|use\(\s*params\s*\)/, "await params (no Next 16, params é uma Promise)"),
      contem("components/lista-sessoes.tsx", /useOptimistic/, "useOptimistic (versão final da lista)"),
      contem("components/lista-sessoes.tsx", /^\s*["']use client["']/m, "\"use client\""),
      arquivo("app/loading.tsx"),
      contem("app/error.tsx", /^\s*["']use client["']/m, "\"use client\" (error.tsx precisa ser Client Component)"),
    ], rodar: ["typecheck", "build"] },

    { aula: "projeto-7", t: "Autenticação e dados por usuário", itens: [
      dep("better-auth"),
      ["BETTER_AUTH_SECRET forte no .env.local", () => { const e = env(".env.local") || {}; return (e.BETTER_AUTH_SECRET || "").length >= 32 || "o .env.local precisa de BETTER_AUTH_SECRET com 32 caracteres ou mais (gere com o comando da aula)"; }],
      ["BETTER_AUTH_URL no .env.local", () => !!(env(".env.local") || {}).BETTER_AUTH_URL || "acrescente BETTER_AUTH_URL=http://localhost:3000 ao .env.local"],
      [".env.example sem segredo real", () => {
        const ex = env(".env.example") || {}, lo = env(".env.local") || {};
        if (!("BETTER_AUTH_SECRET" in ex)) return "acrescente BETTER_AUTH_SECRET e BETTER_AUTH_URL ao .env.example (com valores de exemplo)";
        return !lo.BETTER_AUTH_SECRET || ex.BETTER_AUTH_SECRET !== lo.BETTER_AUTH_SECRET || "o .env.example tem o MESMO segredo do .env.local: troque por um texto de exemplo e gere um segredo novo";
      }],
      exporta("lib/auth.ts", "auth"),
      exporta("lib/auth-client.ts", "authClient"),
      arquivo("app/api/auth/[...all]/route.ts"),
      ["schema de autenticação", () => existe("db/auth-schema.ts") || /pgTable\(\s*["']user["']/.test(ler("db/schema.ts") || "") || "gere db/auth-schema.ts com o CLI do Better Auth (veja a aula)"],
      contem("lib/usuario.ts", /getSession|auth\.api/, "a versão final (que lê a sessão do Better Auth)"),
      exporta("components/form-entrar.tsx", "FormEntrar"),
      arquivo("app/entrar/page.tsx"),
      exporta("components/botao-sair.tsx", "BotaoSair"),
      ["proxy.ts (o antigo middleware.ts)", () => {
        if (existe("proxy.ts")) return /export\s+(async\s+)?function\s+proxy\b|export\s+default/.test(ler("proxy.ts")) || "o proxy.ts precisa exportar a função proxy";
        return existe("middleware.ts") ? "no Next 16 o middleware.ts virou proxy.ts: renomeie o arquivo e a função para proxy" : "crie proxy.ts na raiz do projeto";
      }],
    ], rodar: ["typecheck", "build"] },

    { aula: "projeto-8", t: "Testes: Vitest, Testing Library e Playwright", itens: [
      dep("vitest", "@vitejs/plugin-react", "jsdom", "@testing-library/react", "@testing-library/jest-dom", "@playwright/test"),
      arquivo("vitest.config.mts"),
      arquivo("vitest.setup.ts"),
      scripts("test", "test:run", "e2e"),
      arquivo("lib/datas.test.ts"),
      arquivo("lib/validacao.test.ts"),
      arquivo("components/progresso-topico.test.tsx"),
      arquivo("playwright.config.ts"),
      arquivo("e2e/fluxo.spec.ts"),
      ignora("test-results/", "playwright-report/", "e2e/.auth/"),
    ], rodar: ["test:run"] },

    { aula: "projeto-9", t: "Deploy, CI e próximos passos", itens: [
      arquivo(".github/workflows/ci.yml"),
      ["CI roda as verificações", () => {
        const t = ler(".github/workflows/ci.yml") || "";
        const faltam = ["pnpm lint", "pnpm typecheck", "pnpm test:run", "pnpm build"].filter(s => !t.includes(s));
        return !faltam.length || `o ci.yml ainda não roda: ${faltam.join(", ")}`;
      }],
      contem(".github/workflows/ci.yml", /--frozen-lockfile/, "pnpm install --frozen-lockfile"),
      aviso(["ci.yml enviado ao GitHub", () => {
        const r = git("ls-files .github/workflows/ci.yml"); if (r == null) return true;
        if (r === "") return "o ci.yml ainda não foi commitado";
        const s = git("status -sb") || "";
        return !/\[ahead \d+/.test(s.split("\n")[0]) || "faça git push e acompanhe a aba Actions do GitHub";
      }]),
    ], rodar: ["lint", "typecheck", "test:run", "build"] },
  ];

  /* ================= minha-loja (módulo Next.js) ================= */
  const LOJA = [
    { aula: "next-1", t: "Por que um framework em cima do React", itens: [
      ["package.json do projeto Next", () => (PKG.dependencies && PKG.dependencies.next) ? true : "não achei um projeto Next aqui: rode dentro da pasta minha-loja (ou use --pasta)"],
      ["Next 16 ou mais novo", () => versaoMaior(deps.next) >= 16 || `o package.json pede next ${deps.next}; o módulo usa o Next 16`],
      arquivo("app/layout.tsx"),
      arquivo("app/page.tsx"),
    ], rodar: ["build"] },
    { aula: "next-2", t: "Rotas pelo sistema de arquivos", itens: [
      arquivo("app/produtos/page.tsx"),
      contem("app/produtos/[id]/page.tsx", /await\s+params|use\(\s*params\s*\)/, "await params (no Next 16, params é uma Promise)"),
      arquivo("app/produtos/loading.tsx"),
      arquivo("app/not-found.tsx"),
      contem("app/page.tsx", /<Link[^>]+href=\{?["'`]\/produtos/, "um <Link href=\"/produtos/...\"> (de next/link)"),
    ] },
    { aula: "next-3", t: "Server Components e Client Components", itens: [
      contem("app/produtos/botao-curtir.tsx", /^\s*["']use client["']/m, "\"use client\" na primeira linha"),
      ["o botão é usado numa página servidor", () => {
        const usa = procura("app", /botao-curtir/).filter(a => !/botao-curtir\.tsx$/.test(a.p));
        if (!usa.length) return "importe o botão de curtir em alguma página (por exemplo app/produtos/[id]/page.tsx)";
        return usa.some(a => !/^\s*["']use client["']/m.test(a.t)) || "a página que usa o botão também tem \"use client\": tire de lá; só o botão precisa";
      }],
    ] },
    { aula: "next-4", t: "Dados no servidor, cache e streaming", itens: [
      ["<Suspense> em alguma página", () => procura("app", /<Suspense\b/).length > 0 || "envolva um componente async lento em <Suspense fallback={...}>"],
      ["cacheComponents ligado", () => /cacheComponents\s*:\s*true/.test(ler("next.config.ts") || ler("next.config.mjs") || "") || "ligue cacheComponents: true no next.config.ts"],
      ["\"use cache\" com cacheLife", () => {
        const a = procura("app", /["']use cache["']/).concat(existe("lib") ? procura("lib", /["']use cache["']/) : []);
        if (!a.length) return "marque uma função de dados com \"use cache\"";
        return a.some(x => /cacheLife\s*\(/.test(x.t)) || "acrescente cacheLife(\"minutes\") junto do \"use cache\"";
      }],
    ] },
    { aula: "next-5", t: "Server Actions e formulários", itens: [
      contem("app/tarefas/actions.ts", /^\s*["']use server["']/m, "\"use server\" na primeira linha"),
      contem("app/tarefas/actions.ts", /revalidatePath\s*\(\s*["']\/tarefas["']/, "revalidatePath(\"/tarefas\")"),
      ["formulário com useActionState", () => procura("app/tarefas", /useActionState/).length > 0 || "crie o formulário cliente com useActionState em app/tarefas/"],
      arquivo("app/tarefas/page.tsx"),
    ] },
    { aula: "next-6", t: "Route Handlers, proxy.ts, metadata, imagens e fontes", itens: [
      contem("app/api/produtos/route.ts", /export\s+(async\s+)?function\s+GET\b/, "export async function GET"),
      contem("app/api/produtos/route.ts", /status\s*:\s*400/, "a resposta 400 para busca curta"),
      contem("app/layout.tsx", /template\s*:/, "metadata com title.template"),
      ["proxy.ts (o antigo middleware.ts)", () => {
        if (existe("proxy.ts")) return /sessao/.test(ler("proxy.ts")) || "o proxy.ts deve olhar o cookie sessao e redirecionar /painel para /login";
        return existe("middleware.ts") ? "no Next 16 o middleware.ts virou proxy.ts: renomeie o arquivo e a função" : "crie proxy.ts na raiz do projeto";
      }],
    ] },
    { aula: "next-7", t: "Estratégias de renderização: estático, dinâmico, ISR e PPR", itens: [
      ["uma página lê cookies()", () => procura("app", /await\s+cookies\s*\(/).length > 0 || "faça uma página ler await cookies() e compare o símbolo da rota no build"],
    ], rodar: ["build"] },
  ];

  /* confere uma aula: { falhas: [texto], avisos: [texto], itens: [{ d, r, aviso }] } */
  const conferir = A => {
    const falhas = [], avisos = [], itens = [];
    for (const item of A.itens) {
      let r; try { r = item[1](); } catch (e) { r = "erro ao conferir: " + e.message; }
      itens.push({ d: item[0], r, aviso: !!item.aviso });
      if (r === true) continue;
      (item.aviso ? avisos : falhas).push(r);
    }
    return { falhas, avisos, itens };
  };
  return { DIARIO, LOJA, SRC, script, conferir };
}
/* ==== REGRAS (fim) ==== */

/* ---------- comandos (só com --rodar) ---------- */
const { DIARIO, LOJA, SRC, script, conferir } = regras(PASTA);
function roda(nome) {
  if (!script(nome)) return `não há script "${nome}" no package.json`;
  process.stdout.write(cinza(`      rodando pnpm ${nome}... `));
  const r = spawnSync("pnpm", [nome], { cwd: RAIZ, shell: true, encoding: "utf8", env: { ...process.env, CI: "1", FORCE_COLOR: "0" } });
  if (r.status === 0) { console.log(verde("ok")); return true; }
  console.log(vermelho("falhou"));
  const saida = ((r.stdout || "") + (r.stderr || "")).trim().split(/\r?\n/).filter(Boolean).slice(-12).map(l => "        " + l).join("\n");
  return `pnpm ${nome} falhou. Últimas linhas:\n${saida}`;
}

/* ================= execução ================= */
const AULAS = MODO === "loja" ? LOJA : DIARIO;

/* --json: o resultado de cada item, para o teste que compara com a página do navegador (dev/conferir_navegador.mjs) */
if (tem("--json")) {
  console.log(JSON.stringify(AULAS.map(A => ({ aula: A.aula, itens: conferir(A).itens }))));
  process.exit(0);
}

const titulo = MODO === "loja" ? "minha-loja (módulo Next.js)" : "Diário de Estudos (projeto-guia)";
console.log(negrito(`\nConferindo: ${titulo}`));
console.log(cinza(`pasta: ${RAIZ}${SRC ? "  (código em src/)" : ""}\n`));

if (!existsSync(join(RAIZ, "package.json"))) {
  console.log(vermelho("✗ não achei package.json nesta pasta."));
  console.log(`  Entre na pasta do projeto (cd ${MODO === "loja" ? "minha-loja" : "diario-estudos"}) e rode de novo,\n  ou indique a pasta: node conferir-next.mjs --pasta C:\\caminho\\do\\projeto`);
  process.exit(1);
}

let prontas = 0, parou = null;
for (const A of AULAS) {
  const { falhas, avisos } = conferir(A);
  if (!falhas.length && RODAR && A.rodar) for (const n of A.rodar) { const r = roda(n); if (r !== true) { falhas.push(r); break; } }
  const link = `https://viniciuscapeto.github.io/planta-web/#/aula/${A.aula}`;
  if (!falhas.length) {
    prontas++;
    console.log(`${verde("✓")} ${A.aula}  ${A.t}`);
    for (const a of avisos) console.log(`    ${amarelo("!")} ${a}`);
    continue;
  }
  console.log(`${vermelho("✗")} ${negrito(A.aula + "  " + A.t)}`);
  for (const f of falhas) console.log(`    ${vermelho("•")} ${f}`);
  for (const a of avisos) console.log(`    ${amarelo("!")} ${a}`);
  console.log(cinza(`    aula: ${link}`));
  if (!parou) parou = A;
  if (!TUDO) break;
}

console.log();
if (!parou) {
  console.log(verde(negrito(`Tudo pronto: ${prontas} de ${AULAS.length} aulas conferidas.`)));
  if (!RODAR) console.log(cinza("Dica: rode com --rodar para também executar lint, typecheck, testes e build."));
} else {
  console.log(`${prontas} de ${AULAS.length} aulas prontas. Próximo passo: ${negrito(parou.aula)} (${parou.t}).`);
  if (!TUDO) console.log(cinza("Use --tudo para ver as pendências de todas as aulas."));
  process.exitCode = 1;
}
