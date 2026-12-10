{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];

/* converte um objeto JS em YAML simples (para o lab de GitHub Actions) */
function PARA_YAML() {
  const chave = k => (/^[\w.-]+$/.test(k) ? k : JSON.stringify(k));
  const escalar = v => {
    if (typeof v === "string") return /^[\w./@ -]+$/.test(v) && !/^\s|\s$/.test(v) && !/^(true|false|null|on|off|yes|no)$/i.test(v) ? v : JSON.stringify(v);
    return String(v);
  };
  function linhas(v, ind) {
    const pad = " ".repeat(ind);
    if (Array.isArray(v)) {
      if (!v.length) return [pad + "[]"];
      const out = [];
      for (const item of v) {
        if (item && typeof item === "object") {
          const sub = linhas(item, ind + 2);
          sub[0] = pad + "- " + sub[0].trimStart();
          out.push(...sub);
        } else out.push(pad + "- " + escalar(item));
      }
      return out;
    }
    if (v && typeof v === "object") {
      const ks = Object.keys(v);
      if (!ks.length) return [pad + "{}"];
      const out = [];
      for (const k of ks) {
        const x = v[k];
        if (x && typeof x === "object" && (Array.isArray(x) ? x.length : Object.keys(x).length)) {
          out.push(pad + chave(k) + ":");
          out.push(...linhas(x, ind + 2));
        } else if (x && typeof x === "object") out.push(pad + chave(k) + ": " + (Array.isArray(x) ? "[]" : "{}"));
        else out.push(pad + chave(k) + ": " + (x == null ? "" : escalar(x)));
      }
      return out;
    }
    return [pad + escalar(v)];
  }
  window.paraYaml = obj => linhas(obj, 0).join("\n");
}
const YAML = "(" + PARA_YAML.toString() + ")();\n";

M.push({
  id: "producao",
  n: 12,
  t: "Produção: deploy, CI, performance, observabilidade e IA",
  zona: "deploy",
  fase: 6,
  resumo: "Como colocar e manter um app moderno no ar: deploy com preview por pull request, CI/CD com GitHub Actions, segredos, Core Web Vitals, observabilidade, acessibilidade e SEO, e IA no desenvolvimento e na aplicação.",
  aulas: [

/* ------------------------------------------------------------------ */
{
  id: "producao-1",
  t: "Deploy moderno: do FTP ao preview por pull request",
  min: 25,
  body: R`
## O que mudou no "subir para produção"

Deploy é o ato de pegar o código e colocá-lo num servidor acessível aos usuários. A mudança dos últimos anos não foi só de ferramenta: foi de **processo**. Hoje o deploy é automático, repetível, reversível em um clique e acontece várias vezes por dia.

>⏳ **Antes:** abrir o FileZilla, arrastar os arquivos ‹.php› alterados para a pasta ‹/public_html› do servidor de produção, torcer para não esquecer nenhum e não sobrescrever a alteração do colega. Se quebrasse, "voltar" era achar o backup (quando havia). Banco alterado na mão, direto em produção.
> **Hoje:** você faz ‹git push›. A plataforma baixa o código, instala dependências, roda o build, publica numa URL nova e só então troca o tráfego. Cada versão fica guardada: voltar é um clique ("instant rollback").

## As plataformas

| Plataforma | Destaque | Bom para |
|---|---|---|
| **Vercel** | criadora do Next.js; suporte de primeira a tudo do framework | apps Next.js em geral |
| **Netlify** | pioneira do modelo "Git → deploy"; ótima para sites e frameworks variados | sites, Astro, SvelteKit, Next |
| **Cloudflare** (Workers/Pages) | roda na borda, em centenas de cidades; preços agressivos | apps globais, APIs leves |
| **Docker + VPS** (ou Railway, Fly.io, Render) | controle total, preço previsível | quando você precisa de servidor próprio, processos longos, filas |

Todas seguem a mesma ideia: conecte o repositório do GitHub, informe as variáveis de ambiente, e cada push vira um deploy.

## Preview deploy: um ambiente por pull request

Este é o recurso que mais muda o dia a dia. Quando você abre um **pull request** (PR), a plataforma cria um deploy **só daquele branch**, com URL própria (algo como ‹diario-git-nova-tela-seunome.vercel.app›). E comenta o link no PR.

~~~txt | o fluxo com preview
branch "nova-tela"  ──push──►  PR aberto no GitHub
                                   │
                                   ├─► CI: lint + testes + build  (GitHub Actions)
                                   └─► Vercel: deploy de preview ► URL própria
                                                │
                     revisor abre o link, testa no celular, comenta
                                                │
                            merge na main ──► deploy de produção
~~~

Isso significa: o revisor não precisa baixar o código para ver a mudança; o pessoal de negócio testa antes de ir ao ar; e a produção só recebe o que já foi visto funcionando.

>! Previews usam variáveis de ambiente do ambiente **Preview**, não de Production. Não aponte o preview para o banco de produção: use um banco de teste ou um *branch* do banco (o Neon, por exemplo, cria um branch de Postgres por preview).

## Como a Vercel roda um app Next.js

Você não "aluga um servidor". O build do Next separa o app em pedaços:

- **arquivos estáticos** (JS, CSS, imagens, páginas pré-renderizadas) vão para a **CDN**, uma rede de servidores espalhados pelo mundo que entregam do ponto mais próximo do usuário;
- **rotas dinâmicas, Server Actions e Route Handlers** viram **funções** que sobem sob demanda e escalam sozinhas (o modelo *serverless*).

A consequência prática: não há "o servidor" com estado na memória. Nada de guardar sessão em variável global ou arquivo no disco. Estado vai para o banco, para o cache (Redis) ou para cookies.

## A alternativa: Docker num VPS

Se você precisa de um servidor seu (custo previsível, processos que rodam por horas, exigência de rodar on-premises), o caminho é empacotar o app numa **imagem Docker**. O Next.js tem um modo ‹output: "standalone"› que gera uma pasta mínima com só o necessário para rodar.

~~~ts | next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
};

export default nextConfig;
~~~

~~~txt | Dockerfile
FROM node:24-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

FROM node:24-alpine AS run
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
~~~

O Dockerfile tem **estágios** (*multi-stage build*): instala, compila e, no final, copia só o resultado para uma imagem enxuta. No VPS, você roda o container atrás de um proxy reverso com HTTPS (Caddy ou Nginx) e configura o deploy automático pelo CI.

>⏳ No mundo antigo, "o servidor" era um ser vivo: alguém instalou o PHP 5.3 nele em 2012 e ninguém sabe exatamente o que mais. Com Docker, o ambiente é **descrito em código**: a imagem que roda no seu PC é idêntica à de produção.

## Boas práticas de deploy

- **Tudo pelo Git.** Nada de editar arquivo direto no servidor.
- **Build reproduzível:** lockfile no repositório e ‹pnpm install --frozen-lockfile› (falha se o lockfile estiver desatualizado, em vez de "resolver" outras versões).
- **Migrations versionadas** e aplicadas automaticamente no deploy (veja o projeto do módulo 13), nunca SQL manual em produção.
- **Rollback rápido:** saiba onde fica o botão antes de precisar dele.
- **Deploy pequeno e frequente** é mais seguro do que um deploy gigante por mês: se quebrar, você sabe o que causou.

>💡 Domínio próprio: nas plataformas, você aponta o DNS do domínio (um registro ‹CNAME› ou ‹A›) e o certificado HTTPS é emitido e renovado sozinho. Nada de comprar certificado SSL e instalar à mão.
`,
  lab: {
    tipo: "js",
    enun: R`Faça o "cérebro" de uma plataforma de deploy. ‹planoDeDeploy(evento, projeto)› recebe o que aconteceu no GitHub e devolve ‹{ ambiente, url, variaveis }›:

1. **push na ‹main›** → ‹ambiente: "production"›, ‹url: projeto.nome + ".vercel.app"›;
2. **qualquer outro push ou um pull request** → ‹ambiente: "preview"›, com a URL ‹NOME-git-BRANCH-TIME.vercel.app›, onde BRANCH é o nome do branch em **slug**: minúsculas, sem acento, e todo trecho que não for letra ou número vira um único ‹-›, sem ‹-› nas pontas (‹"Nova Tela!"› vira ‹nova-tela›; ‹"feat/Botão_azul"› vira ‹feat-botao-azul›);
3. ‹variaveis› vem de ‹projeto.variaveis[ambiente]›: o preview **nunca** recebe as variáveis de produção.

Formato do evento: ‹{ tipo: "push" | "pull_request", branch: "..." }›. Para tirar acentos: ‹texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "")›.`,
    arquivos: { js: R`const projeto = {
  nome: "diario",
  time: "seunome",
  variaveis: {
    production: { DATABASE_URL: "postgres://prod-db/diario" },
    preview: { DATABASE_URL: "postgres://teste-db/diario" },
  },
};

function slug(texto) {
  // TODO
  return texto;
}

function planoDeDeploy(evento, projeto) {
  // TODO: produção só no push na main
  return { ambiente: "production", url: projeto.nome + ".vercel.app", variaveis: projeto.variaveis.production };
}

console.log(planoDeDeploy({ tipo: "push", branch: "main" }, projeto));
console.log(planoDeDeploy({ tipo: "pull_request", branch: "Nova Tela!" }, projeto));
` },
    sol: { js: R`const projeto = {
  nome: "diario",
  time: "seunome",
  variaveis: {
    production: { DATABASE_URL: "postgres://prod-db/diario" },
    preview: { DATABASE_URL: "postgres://teste-db/diario" },
  },
};

function slug(texto) {
  return texto
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function planoDeDeploy(evento, projeto) {
  const producao = evento.tipo === "push" && evento.branch === "main";
  const ambiente = producao ? "production" : "preview";
  const url = producao
    ? projeto.nome + ".vercel.app"
    : projeto.nome + "-git-" + slug(evento.branch) + "-" + projeto.time + ".vercel.app";
  return { ambiente, url, variaveis: projeto.variaveis[ambiente] };
}

console.log(planoDeDeploy({ tipo: "push", branch: "main" }, projeto));
console.log(planoDeDeploy({ tipo: "pull_request", branch: "Nova Tela!" }, projeto));
` },
    dica: R`No ‹slug›: ‹normalize("NFD")› e o ‹replace› dos acentos, ‹toLowerCase()›, ‹replace(/[^a-z0-9]+/g, "-")› e por fim ‹replace(/^-+|-+$/g, "")›. No plano: ‹const producao = evento.tipo === "push" && evento.branch === "main"›; o ambiente sai daí, e as variáveis são ‹projeto.variaveis[ambiente]›.`,
    testes: [
      { d: "Push na main vai para produção", f: R`const r = planoDeDeploy({ tipo: "push", branch: "main" }, projeto); return (r.ambiente === "production" && r.url === "diario.vercel.app" && r.variaveis === projeto.variaveis.production) || "Push na main: esperava production, diario.vercel.app e as variáveis de production. Veio: " + JSON.stringify(r)` },
      { d: "Pull request vira preview com URL própria", f: R`const r = planoDeDeploy({ tipo: "pull_request", branch: "Nova Tela!" }, projeto); return (r.ambiente === "preview" && r.url === "diario-git-nova-tela-seunome.vercel.app") || "PR do branch 'Nova Tela!': esperava preview em diario-git-nova-tela-seunome.vercel.app. Veio: " + JSON.stringify(r)` },
      { d: "Push em outro branch também é preview", f: R`const r = planoDeDeploy({ tipo: "push", branch: "ajuste-rodape" }, projeto); return (r.ambiente === "preview" && r.url === "diario-git-ajuste-rodape-seunome.vercel.app") || "Push no branch ajuste-rodape não é produção: esperava preview. Veio: " + JSON.stringify(r)` },
      { d: "Slug: acentos, barras e símbolos", f: R`const casos = [["feat/Botão_azul", "feat-botao-azul"], ["  Corrige   LOGIN  ", "corrige-login"], ["v2.0--beta", "v2-0-beta"]]; for (const [ent, esp] of casos) { const v = slug(ent); if (v !== esp) return "slug(" + JSON.stringify(ent) + ") deveria ser " + JSON.stringify(esp) + ", veio " + JSON.stringify(v); } return true` },
      { d: "O preview nunca usa o banco de produção", f: R`const tudo = [planoDeDeploy({ tipo: "pull_request", branch: "x" }, projeto), planoDeDeploy({ tipo: "push", branch: "teste" }, projeto), planoDeDeploy({ tipo: "pull_request", branch: "main" }, projeto)]; const ruim = tudo.find(r => r.ambiente !== "preview" || (r.variaveis && r.variaveis.DATABASE_URL || "").includes("prod")); return !ruim || "Um preview (ou um PR, mesmo vindo da main) recebeu ambiente ou variáveis de produção: " + JSON.stringify(ruim)` },
    ],
  },
  quiz: [
    { p: "O que é um preview deploy?", o: ["Um deploy de produção feito à noite", "Uma imagem Docker de teste", "Um deploy automático de cada branch/PR, com URL própria, para revisar antes do merge", "Uma cópia da produção usada como backup"], c: 2, exp: "Cada pull request ganha um ambiente próprio. O revisor testa o resultado real sem baixar o código, e só depois do merge vai para produção." },
    { p: "Por que não guardar estado (ex.: sessões) na memória do servidor num deploy serverless?", o: ["Porque as funções sobem e somem sob demanda e podem existir várias cópias ao mesmo tempo", "Porque é proibido pelo Next.js", "Porque a memória é muito cara", "Porque a memória é apagada a cada requisição por segurança"], c: 0, exp: "Cada requisição pode cair numa instância diferente, e instâncias são descartadas. Estado precisa ir para banco, cache externo ou cookies." },
    { p: "Para que serve ‹pnpm install --frozen-lockfile› no build?", o: ["Garantir que as versões instaladas sejam exatamente as do lockfile, falhando se ele estiver desatualizado", "Deixar a instalação mais rápida", "Congelar o Node.js", "Impedir que o lockfile seja alterado por outros devs"], c: 0, exp: "Assim o build de produção usa as mesmas versões que você testou, sem surpresas." },
  ],
  pc: [
    "Crie uma conta na Vercel entrando com o GitHub.",
    "Importe qualquer projeto Next.js seu (ou o do módulo 13) em **Add New → Project** e faça o primeiro deploy.",
    "Crie um branch, mude um texto, abra um pull request e abra o link de preview que a Vercel comenta no PR.",
    "Em **Deployments**, experimente promover um deploy antigo (rollback) e depois volte ao atual.",
    "Opcional: com Docker instalado, adicione ‹output: \"standalone\"› e o Dockerfile da aula; rode ‹docker build -t meu-app .› e ‹docker run -p 3000:3000 meu-app›.",
  ],
  links: [
    { t: "Vercel: Deployments", u: "https://vercel.com/docs/deployments" },
    { t: "Vercel: Preview deployments", u: "https://vercel.com/docs/deployments/environments" },
    { t: "Next.js: Deploying", u: "https://nextjs.org/docs/app/getting-started/deploying" },
    { t: "Next.js: output standalone", u: "https://nextjs.org/docs/app/api-reference/config/next-config-js/output" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "producao-2",
  t: "CI/CD com GitHub Actions",
  min: 35,
  body: R`
## CI e CD

- **CI** (*Continuous Integration*, integração contínua): a cada push e a cada pull request, um servidor baixa o código e roda as verificações (lint, tipos, testes, build). Se algo falha, o PR fica com um ✘ vermelho.
- **CD** (*Continuous Delivery/Deployment*): o que passou no CI é publicado automaticamente.

O objetivo é que a **main esteja sempre pronta para ir ao ar**. Ninguém precisa lembrar de rodar os testes: a máquina roda, sempre, do mesmo jeito.

>⏳ **Antes:** um servidor Jenkins na sala de TI, configurado por cliques numa interface, que só uma pessoa sabia mexer. Ou o famoso "na minha máquina funciona".
> **Hoje:** o pipeline é um arquivo YAML **dentro do repositório**, versionado e revisado como qualquer código. O GitHub Actions roda de graça para repositórios públicos e tem uma cota mensal gratuita para privados.

## Anatomia de um workflow

Workflows ficam em ‹.github/workflows/*.yml›. Este é um CI completo para um projeto Next.js com pnpm:

~~~txt | .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  verificar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5

      - uses: pnpm/action-setup@v4

      - uses: actions/setup-node@v5
        with:
          node-version: 24
          cache: pnpm

      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm exec tsc --noEmit
      - run: pnpm test:run
      - run: pnpm build
        env:
          DATABASE_URL: ${"${{"} secrets.DATABASE_URL_CI }}
~~~

Lendo de cima para baixo:

| Parte | Significado |
|---|---|
| ‹on› | **gatilhos**: push na main e qualquer pull request |
| ‹jobs› | trabalhos; cada um roda numa máquina virtual nova e limpa |
| ‹runs-on› | o sistema da máquina (‹ubuntu-latest› é o padrão) |
| ‹steps› | passos em sequência; se um falha, os seguintes não rodam |
| ‹uses› | usa uma **action** pronta (checkout do código, instalar Node, pnpm) |
| ‹with› | parâmetros da action |
| ‹run› | executa um comando no terminal |
| ‹env› e ‹secrets› | variáveis de ambiente; segredos vêm das configurações do repositório |

>💡 ‹pnpm/action-setup› lê a versão do pnpm do campo ‹"packageManager"› do seu ‹package.json› (ex.: ‹"packageManager": "pnpm@10.x.x"›). E ‹cache: pnpm› no setup-node guarda os pacotes entre execuções, deixando o CI bem mais rápido.

## A ordem importa: do mais barato ao mais caro

Coloque primeiro o que é rápido e pega muitos erros: instalar, lint, checagem de tipos, testes unitários. Por último, o que é lento: build e testes E2E. Assim, um erro de digitação falha em 30 segundos, não depois de 5 minutos de build.

## Testes E2E no CI, com banco de verdade

O GitHub Actions pode subir um Postgres como **serviço** ao lado do job. Assim, os testes E2E rodam contra um banco descartável:

~~~txt | job de E2E (continuação do mesmo arquivo)
  e2e:
    runs-on: ubuntu-latest
    needs: verificar
    services:
      postgres:
        image: postgres:17
        env:
          POSTGRES_USER: diario
          POSTGRES_PASSWORD: diario
          POSTGRES_DB: diario
        ports: ["5432:5432"]
        options: --health-cmd pg_isready --health-interval 5s --health-retries 10
    env:
      DATABASE_URL: postgres://diario:diario@localhost:5432/diario
      BETTER_AUTH_SECRET: segredo-apenas-para-ci-com-32-caracteres
      BETTER_AUTH_URL: http://localhost:3000
    steps:
      - uses: actions/checkout@v5
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v5
        with:
          node-version: 24
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm db:migrate
      - run: pnpm exec playwright install --with-deps chromium
      - run: pnpm exec playwright test
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: relatorio-playwright
          path: playwright-report/
~~~

- ‹needs: verificar›: só roda se o job anterior passou;
- o banco do CI tem senha "de mentira" porque é descartável e só existe durante o job. Segredos de verdade (produção) **nunca** ficam no YAML;
- ‹if: failure()› + ‹upload-artifact›: se o E2E falhar, o relatório do Playwright fica disponível para download na página da execução.

## E o CD?

Com a Vercel conectada ao GitHub, o deploy já é automático: preview em cada PR, produção em cada merge na main. O papel do GitHub Actions passa a ser **barrar** o que está quebrado. Para isso:

1. Em **Settings → Branches** (ou *Rulesets*) do repositório, proteja a main: exija pull request e exija que o check "CI" passe antes do merge.
2. Pronto: nada entra na main (e, portanto, em produção) sem passar no CI.

Se você hospeda em VPS com Docker, o CD vira mais um job: construir a imagem, enviar para um registro (como o GitHub Container Registry) e mandar o servidor atualizar.

>! Ações de terceiros rodam com acesso ao seu código e, às vezes, aos seus segredos. Prefira actions oficiais (‹actions/...›) e de fornecedores conhecidos, e fixe a versão (‹@v5›). Em projetos sensíveis, fixe pelo hash do commit.

## Laboratório

YAML é só uma forma de escrever uma estrutura de dados: objetos (chave: valor), listas (‹- item›) e textos. No laboratório você monta o workflow como **objeto JavaScript**; uma função converte para YAML e mostra no console, exatamente como ficaria o arquivo.
`,
  lab: {
    tipo: "js",
    enun: R`Complete o objeto ‹workflow› (o equivalente em JavaScript do ‹ci.yml›). Ao rodar, o console mostra o YAML gerado pela função ‹paraYaml›, que já existe.

Requisitos:
1. ‹on› deve disparar em **push na main** (‹push: { branches: ["main"] }›) e em **pull_request** (‹pull_request: {}›);
2. o primeiro passo deve ser o checkout (‹actions/checkout›);
3. deve haver passos ‹run› para: instalar com ‹pnpm install --frozen-lockfile›, ‹pnpm lint›, os testes (‹pnpm test:run›) e ‹pnpm build›;
4. a ordem deve ser: instalar → lint → testes → build (do mais barato ao mais caro);
5. nenhum segredo escrito no arquivo: nada de ‹postgres://› com senha ou chaves ‹sk-...›.`,
    setup: YAML,
    arquivos: { js: R`const workflow = {
  name: "CI",
  on: {
    // TODO: push na main e pull_request
  },
  jobs: {
    verificar: {
      "runs-on": "ubuntu-latest",
      steps: [
        { uses: "pnpm/action-setup@v4" },
        { uses: "actions/setup-node@v5", with: { "node-version": 24, cache: "pnpm" } },
        { run: "pnpm build" },
        // TODO: checkout primeiro; depois instalar, lint, testes e build, nessa ordem
      ],
    },
  },
};

console.log(paraYaml(workflow));
` },
    sol: { js: R`const workflow = {
  name: "CI",
  on: {
    push: { branches: ["main"] },
    pull_request: {},
  },
  jobs: {
    verificar: {
      "runs-on": "ubuntu-latest",
      steps: [
        { uses: "actions/checkout@v5" },
        { uses: "pnpm/action-setup@v4" },
        { uses: "actions/setup-node@v5", with: { "node-version": 24, cache: "pnpm" } },
        { run: "pnpm install --frozen-lockfile" },
        { run: "pnpm lint" },
        { run: "pnpm test:run" },
        { run: "pnpm build" },
      ],
    },
  },
};

console.log(paraYaml(workflow));
` },
    dica: R`Os passos ficam numa lista: ‹{ uses: "actions/checkout@v5" }› primeiro, depois ‹{ run: "pnpm install --frozen-lockfile" }›, ‹{ run: "pnpm lint" }›, ‹{ run: "pnpm test:run" }› e por fim ‹{ run: "pnpm build" }›. Tire o build que está antes do lugar certo.`,
    testes: [
      { d: "Dispara em push na main e em pull_request", f: R`const on = workflow.on || {}; const br = on.push && on.push.branches || []; if (!br.includes("main")) return "Falta on.push.branches com \"main\"."; return ("pull_request" in on) || "Falta o gatilho pull_request."` },
      { d: "O primeiro passo é o checkout", f: R`const s = workflow.jobs.verificar.steps; return (s[0] && /^actions\/checkout@/.test(s[0].uses || "")) || "O primeiro passo deve ser { uses: \"actions/checkout@v5\" }: sem ele, a máquina não tem o seu código."` },
      { d: "Tem install (lockfile congelado), lint, testes e build", f: R`const runs = workflow.jobs.verificar.steps.map(s => s.run || ""); const falta = []; if (!runs.some(r => /pnpm (install|i)\b.*--frozen-lockfile/.test(r))) falta.push("pnpm install --frozen-lockfile"); if (!runs.some(r => /pnpm (run )?lint/.test(r))) falta.push("pnpm lint"); if (!runs.some(r => /pnpm (run )?test/.test(r) || /vitest run/.test(r))) falta.push("pnpm test:run"); if (!runs.some(r => /pnpm (run )?build/.test(r))) falta.push("pnpm build"); return falta.length === 0 || "Faltam passos: " + falta.join(", ")` },
      { d: "Ordem: instalar → lint → testes → build", f: R`const runs = workflow.jobs.verificar.steps.map(s => s.run || ""); const pos = re => runs.findIndex(r => re.test(r)); const lastPos = re => { let k = -1; runs.forEach((r, i) => { if (re.test(r)) k = i; }); return k; }; const i = pos(/pnpm (install|i)\b/), l = pos(/lint/), te = pos(/test|vitest/), b = pos(/build/); if ([i, l, te, b].includes(-1)) return "Ainda faltam passos."; if (b !== lastPos(/build/)) return "Há mais de um passo de build: deixe só um, no final."; return (i < l && l < te && te < b) || "A ordem deve ser: install, lint, testes, build."` },
      { d: "Nenhum segredo escrito no workflow", f: R`const txt = JSON.stringify(workflow); return !/postgres(ql)?:\/\/[^"]*:[^"]*@|sk-[\w-]{6,}/.test(txt) || "Encontrei algo parecido com senha ou chave no workflow. Use secrets do repositório."` },
    ],
  },
  quiz: [
    { p: "O que acontece com os passos seguintes quando um step do job falha?", o: ["Continuam normalmente", "Não rodam (a não ser que tenham condição como if: failure())", "O GitHub tenta de novo para sempre", "Só o step que falhou é marcado; o job termina como sucesso"], c: 1, exp: "Por padrão o job para no primeiro passo que falha. Passos com ‹if: failure()› ou ‹if: always()› são a exceção, úteis para enviar relatórios." },
    { p: "Onde devem ficar senhas e tokens usados no CI?", o: ["No próprio arquivo YAML", "Em Settings → Secrets and variables → Actions, acessados com a sintaxe de secrets", "Num arquivo .env commitado", "Nas variáveis do runner, configuradas com echo no primeiro step"], c: 1, exp: "Secrets ficam criptografados no GitHub, não aparecem nos logs e não vão para o repositório." },
    { p: "Como impedir que código com testes quebrados chegue à main?", o: ["Pedindo para todos rodarem os testes", "Protegendo a branch main e exigindo que o check do CI passe antes do merge", "Desligando o deploy automático", "Rodando o CI só uma vez por semana"], c: 1, exp: "Regras de proteção de branch (ou rulesets) tornam o CI obrigatório: o botão de merge fica bloqueado enquanto o check estiver vermelho." },
  ],
  pc: [
    "No seu projeto, crie ‹.github/workflows/ci.yml› com o primeiro workflow da aula (ajuste os nomes dos scripts ao seu ‹package.json›).",
    "Confira que o ‹package.json› tem ‹\"packageManager\": \"pnpm@...\"› (o ‹pnpm init› ou o ‹corepack use pnpm@latest› preenchem).",
    "Faça push e acompanhe a execução na aba **Actions** do repositório.",
    "Abra um PR com um teste quebrado de propósito e veja o ✘ no PR. Corrija e veja o ✔.",
    "Em **Settings → Branches**, proteja a ‹main› exigindo o check do CI.",
  ],
  links: [
    { t: "GitHub Actions: documentação", u: "https://docs.github.com/actions" },
    { t: "GitHub Actions: sintaxe de workflow", u: "https://docs.github.com/actions/reference/workflows-and-actions/workflow-syntax" },
    { t: "GitHub Actions: usando secrets", u: "https://docs.github.com/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions" },
    { t: "GitHub Actions: containers de serviço (Postgres)", u: "https://docs.github.com/actions/use-cases-and-examples/using-containerized-services/creating-postgresql-service-containers" },
    { t: "Playwright: CI", u: "https://playwright.dev/docs/ci" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "producao-3",
  t: "Variáveis de ambiente e segredos",
  min: 30,
  zona: "auth",
  body: R`
## Configuração fora do código

O mesmo código roda em vários lugares: no seu PC, no CI, no preview, em produção. O que muda entre eles é **configuração**: endereço do banco, chaves de API, URL do site. A regra (dos *Twelve-Factor Apps*) é: configuração fica em **variáveis de ambiente**, nunca no código.

>⏳ **Antes:** um ‹config.php› com a senha do banco de produção, commitado no SVN, e um ‹config.php.producao› que alguém copiava por FTP. Ou ‹web.config› com connection string em texto puro.
> **Hoje:** ‹.env.local› no seu PC (fora do Git), variáveis cadastradas por ambiente no painel da Vercel e em *secrets* do GitHub. O código só lê ‹process.env.NOME›.

## Os arquivos .env no Next.js

| Arquivo | Para quê | Vai para o Git? |
|---|---|---|
| ‹.env› | valores padrão, não secretos | pode ir (se não tiver segredo) |
| ‹.env.local› | seus valores locais, **com segredos** | **nunca** |
| ‹.env.development›, ‹.env.production› | padrões por modo | pode ir (sem segredos) |
| ‹.env.example› | lista das variáveis necessárias, com valores falsos | sim: documenta o que configurar |

~~~bash | .env.local (exemplo; nunca commitar)
DATABASE_URL=postgres://diario:diario@localhost:5432/diario
BETTER_AUTH_SECRET=gere-com-openssl-rand-base64-32
NEXT_PUBLIC_SITE_URL=http://localhost:3000
~~~

>! Confira o ‹.gitignore› **antes** do primeiro commit: ele precisa ter ‹.env*› (o create-next-app já coloca). Se um segredo chegou a ser commitado, apagar o arquivo não resolve: ele continua no histórico. **Troque o segredo** (gere outra senha/chave) imediatamente.

## Servidor × navegador: o prefixo NEXT_PUBLIC_

No Next.js, variáveis comuns só existem **no servidor** (Server Components, Server Actions, Route Handlers). Para uma variável chegar ao código que roda no navegador, ela precisa começar com ‹NEXT_PUBLIC_›. Nesse caso, o valor é **copiado para dentro do JavaScript** enviado ao usuário durante o build.

~~~tsx | o que funciona onde
// Server Component ou Server Action: pode ler qualquer variável
const url = process.env.DATABASE_URL;          // ok no servidor

// Componente "use client": só NEXT_PUBLIC_
const site = process.env.NEXT_PUBLIC_SITE_URL;  // ok (vai embutido no JS público)
const db = process.env.DATABASE_URL;            // undefined no navegador
~~~

A regra de ouro: **qualquer coisa com NEXT_PUBLIC_ é pública**. Qualquer pessoa pode abrir o DevTools e ler. Chave de API paga, senha de banco, segredo de autenticação: nunca com esse prefixo.

>💡 Para ter certeza de que um módulo com segredos nunca seja importado num componente cliente por engano, coloque ‹import "server-only";› no topo dele. Se alguém importar no cliente, o build falha.

## Valide as variáveis na inicialização

Variável faltando costuma virar um erro misterioso horas depois ("cannot read properties of undefined"). Melhor falhar **na hora**, com mensagem clara. Com Zod:

~~~ts | lib/env.ts
import "server-only";
import { z } from "zod";

const Env = z.object({
  DATABASE_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET precisa de 32+ caracteres"),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
});

export const env = Env.parse(process.env);
~~~

Agora o resto do código usa ‹env.DATABASE_URL› (tipado e garantido), e um deploy sem a variável falha no build ou na primeira requisição com uma mensagem que diz exatamente o que falta.

## Ambientes na Vercel

No painel do projeto, em **Settings → Environment Variables**, cada variável pode ter valores diferentes para **Production**, **Preview** e **Development**:

| Variável | Production | Preview | Development |
|---|---|---|---|
| ‹DATABASE_URL› | banco de produção | banco de teste / branch | (seu ‹.env.local›) |
| ‹BETTER_AUTH_SECRET› | segredo A | segredo B | segredo local |
| ‹NEXT_PUBLIC_SITE_URL› | ‹https://diario.app› | URL do preview | ‹http://localhost:3000› |

Com a CLI (‹vercel env pull .env.local›) você baixa as variáveis de Development para o seu PC.

>! Variáveis ‹NEXT_PUBLIC_› são embutidas **no build**. Mudou o valor no painel? Precisa fazer um novo deploy para valer.

## Segredos: o mínimo de higiene

- Um segredo por ambiente (produção nunca compartilha senha com teste).
- Gere segredos longos e aleatórios: ‹openssl rand -base64 32›.
- Dê o menor privilégio possível: o usuário do banco da aplicação não precisa ser dono do banco.
- Tenha um plano de **rotação**: saber trocar uma chave sem derrubar o sistema.
- Ative o *secret scanning* do GitHub: ele avisa se um token conhecido for commitado.

## Laboratório

Você vai escrever, sem bibliotecas, a validação de ambiente que o ‹lib/env.ts› faz com Zod: ler um objeto ‹env›, juntar **todos** os problemas numa mensagem só e separar o que é do servidor do que é público.
`,
  lab: {
    tipo: "js",
    enun: R`Implemente ‹lerConfig(env)›, que recebe um objeto como ‹process.env› e devolve a configuração validada.

Regras:
1. ‹DATABASE_URL› é obrigatória e deve começar com ‹postgres://› ou ‹postgresql://›;
2. ‹BETTER_AUTH_SECRET› é obrigatória e deve ter **pelo menos 32 caracteres**;
3. ‹NEXT_PUBLIC_SITE_URL› é opcional; o padrão é ‹"http://localhost:3000"›;
4. se houver problemas, lance **um único** ‹Error› cuja mensagem cite **o nome de todas** as variáveis com problema (não pare no primeiro);
5. se estiver tudo certo, devolva:

~~~js
{
  servidor: { databaseUrl: "...", authSecret: "..." },
  publico: { siteUrl: "..." }
}
~~~

O objeto ‹publico› **não pode** conter nenhum segredo.`,
    arquivos: { js: R`function lerConfig(env) {
  // TODO: validar e separar servidor x público
  return env;
}

// teste rápido
try {
  console.log(lerConfig({
    DATABASE_URL: "postgres://u:p@localhost:5432/diario",
    BETTER_AUTH_SECRET: "x".repeat(40),
  }));
} catch (e) {
  console.log("Erro:", e.message);
}
` },
    sol: { js: R`function lerConfig(env) {
  const problemas = [];
  const db = env.DATABASE_URL;
  if (!db || !/^postgres(ql)?:\/\//.test(db)) problemas.push("DATABASE_URL (obrigatória, postgres://...)");
  const segredo = env.BETTER_AUTH_SECRET;
  if (!segredo || segredo.length < 32) problemas.push("BETTER_AUTH_SECRET (obrigatória, 32+ caracteres)");
  if (problemas.length) throw new Error("Variáveis de ambiente inválidas: " + problemas.join("; "));
  return {
    servidor: { databaseUrl: db, authSecret: segredo },
    publico: { siteUrl: env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000" },
  };
}

try {
  console.log(lerConfig({
    DATABASE_URL: "postgres://u:p@localhost:5432/diario",
    BETTER_AUTH_SECRET: "x".repeat(40),
  }));
} catch (e) {
  console.log("Erro:", e.message);
}
` },
    dica: R`Crie um array ‹problemas›, faça um ‹if› para cada regra dando ‹push› no nome da variável e, no final, ‹if (problemas.length) throw new Error("...: " + problemas.join(", "))›.`,
    testes: [
      { d: "Ambiente válido devolve servidor e público", f: R`const c = lerConfig({ DATABASE_URL: "postgres://u:p@db:5432/x", BETTER_AUTH_SECRET: "s".repeat(32), NEXT_PUBLIC_SITE_URL: "https://diario.app" }); if (!c || !c.servidor || !c.publico) return "Devolva { servidor, publico }."; if (c.servidor.databaseUrl !== "postgres://u:p@db:5432/x") return "servidor.databaseUrl incorreto."; if (c.servidor.authSecret !== "s".repeat(32)) return "servidor.authSecret incorreto."; return c.publico.siteUrl === "https://diario.app" || "publico.siteUrl incorreto."` },
      { d: "Usa o padrão de NEXT_PUBLIC_SITE_URL", f: R`const c = lerConfig({ DATABASE_URL: "postgresql://a:b@h/x", BETTER_AUTH_SECRET: "s".repeat(40) }); return c && c.publico && c.publico.siteUrl === "http://localhost:3000" || "Sem NEXT_PUBLIC_SITE_URL, use http://localhost:3000."` },
      { d: "Lista TODAS as variáveis com problema num único erro", f: R`try { lerConfig({}); return "Com env vazio deveria lançar erro."; } catch (e) { const m = e.message || ""; const falta = ["DATABASE_URL", "BETTER_AUTH_SECRET"].filter(n => !m.includes(n)); return falta.length === 0 || "A mensagem não cita: " + falta.join(", "); }` },
      { d: "Rejeita segredo curto e URL que não é postgres", f: R`let a = false, b = false; try { lerConfig({ DATABASE_URL: "postgres://u:p@h/x", BETTER_AUTH_SECRET: "curto" }); } catch (e) { a = /BETTER_AUTH_SECRET/.test(e.message); } try { lerConfig({ DATABASE_URL: "mysql://u:p@h/x", BETTER_AUTH_SECRET: "s".repeat(40) }); } catch (e) { b = /DATABASE_URL/.test(e.message); } if (!a) return "Segredo com menos de 32 caracteres deveria gerar erro citando BETTER_AUTH_SECRET."; return b || "DATABASE_URL que não começa com postgres:// deveria gerar erro."` },
      { d: "Nenhum segredo vaza para o objeto público", f: R`const c = lerConfig({ DATABASE_URL: "postgres://u:senha123@h/x", BETTER_AUTH_SECRET: "segredo-".repeat(5) }); const p = JSON.stringify(c.publico || {}); return !/senha123|segredo-/.test(p) || "O objeto publico contém segredos."` },
    ],
  },
  quiz: [
    { p: "Uma variável NEXT_PUBLIC_API_KEY com a chave de um serviço pago é:", o: ["Segura, porque está numa variável de ambiente", "Visível só para usuários logados", "Segura, desde que o repositório seja privado", "Pública: o valor é embutido no JavaScript enviado ao navegador"], c: 3, exp: "Tudo com ‹NEXT_PUBLIC_› é copiado para o bundle do cliente no build. Chaves secretas ficam sem o prefixo e são usadas só no servidor." },
    { p: "Você commitou sem querer a senha do banco. O que fazer primeiro?", o: ["Apagar o arquivo e fazer outro commit", "Trocar a senha (rotacionar o segredo) imediatamente", "Tornar o repositório privado", "Reescrever o histórico do Git antes de qualquer outra coisa"], c: 1, exp: "O segredo continua no histórico do Git e pode já ter sido copiado. A única correção segura é invalidar o valor antigo e gerar um novo." },
    { p: "Para que serve um arquivo .env.example no repositório?", o: ["Documentar quais variáveis o projeto precisa, com valores de exemplo", "Guardar os segredos de produção", "Substituir o .env.local", "Ser lido pelo Next.js como configuração padrão em produção"], c: 0, exp: "Quem clona o projeto copia ‹.env.example› para ‹.env.local› e preenche com os próprios valores." },
  ],
  pc: [
    "Confira que o ‹.gitignore› do seu projeto ignora ‹.env*› e rode ‹git status› para ter certeza de que o ‹.env.local› não aparece.",
    "Crie ‹.env.example› listando as variáveis (com valores falsos) e commite.",
    "Crie ‹lib/env.ts› com Zod como na aula e use ‹env.DATABASE_URL› no lugar de ‹process.env.DATABASE_URL›.",
    "Gere um segredo com ‹openssl rand -base64 32› (no Git Bash) ou ‹node -e \"console.log(crypto.randomBytes(32).toString('base64'))\"›.",
    "Na Vercel, cadastre as variáveis com valores diferentes para Production e Preview.",
  ],
  links: [
    { t: "Next.js: Environment Variables", u: "https://nextjs.org/docs/app/guides/environment-variables" },
    { t: "Vercel: Environment Variables", u: "https://vercel.com/docs/environment-variables" },
    { t: "GitHub: secret scanning", u: "https://docs.github.com/code-security/secret-scanning/introduction/about-secret-scanning" },
    { t: "Zod: documentação", u: "https://zod.dev/" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "producao-4",
  t: "Performance e Core Web Vitals",
  min: 40,
  zona: "observ",
  body: R`
## Performance medida do jeito que o usuário sente

"O site está lento" é vago. O Google definiu três métricas, as **Core Web Vitals**, que medem a experiência real e influenciam a posição nas buscas:

| Métrica | O que mede | Bom | Ruim |
|---|---|---|---|
| **LCP** (*Largest Contentful Paint*) | quando o maior elemento visível (imagem de destaque, título) aparece | até 2,5 s | acima de 4 s |
| **INP** (*Interaction to Next Paint*) | quanto a página demora para reagir a cliques e teclas | até 200 ms | acima de 500 ms |
| **CLS** (*Cumulative Layout Shift*) | quanto o conteúdo "pula" de lugar enquanto carrega | até 0,1 | acima de 0,25 |

O alvo é que **75% das visitas** (o percentil 75) estejam na faixa boa. O INP substituiu o antigo FID em 2024.

>⏳ **Antes:** "performance" era o tempo do ‹onload› medido no seu PC, com cabo de rede, no escritório. Otimização era juntar todos os JS num arquivo e torcer.
> **Hoje:** mede-se o que usuários reais vivem (dados de campo), num celular mediano em 4G, com métricas que representam o que a pessoa percebe.

## Como medir

- **Lighthouse** (DevTools → aba Lighthouse): teste de laboratório, simulado, ótimo para achar problemas. Rode numa janela anônima (extensões atrapalham).
- **PageSpeed Insights** (pagespeed.web.dev): Lighthouse + **dados reais** de usuários do Chrome (CrUX), se o site tiver tráfego.
- **Biblioteca web-vitals**: mede nos navegadores dos seus usuários e envia para onde você quiser.
- **Vercel Speed Insights** / ferramentas de monitoramento: painel pronto com os dados de campo.

~~~ts | medindo no navegador com web-vitals
import { onCLS, onINP, onLCP } from "web-vitals";

function enviar(metrica: { name: string; value: number; rating: string }) {
  navigator.sendBeacon("/api/metricas", JSON.stringify(metrica));
}

onCLS(enviar);
onINP(enviar);
onLCP(enviar);
~~~

No Next.js existe o hook ‹useReportWebVitals› (de ‹next/web-vitals›) para o mesmo fim.

## CLS na prática: reserve espaço

O CLS acontece quando algo carrega depois e **empurra** o resto: uma imagem sem dimensões, um anúncio, um vídeo incorporado, uma fonte que troca de tamanho. Você vai clicar para ler e o texto foge.

O bloco abaixo mede o CLS de verdade com a API ‹PerformanceObserver› do navegador. Um "banner" aparece depois de 600 ms e empurra o texto. Depois, mude ‹reservar› para ‹true› e rode de novo.

~~~live web | medindo layout shift
<style>
  #banner { background: #fde68a; }
  #banner.reservado { min-height: 120px; }
  #banner .conteudo { height: 120px; display: grid; place-items: center; }
</style>
<div id="banner"></div>
<p>Este parágrafo é o que a pessoa estava lendo quando o banner apareceu.</p>
<p id="cls">CLS: medindo…</p>
<script>
  const reservar = false; // troque para true

  const banner = document.getElementById("banner");
  if (reservar) banner.classList.add("reservado");
  let cls = 0;
  try {
    new PerformanceObserver(lista => {
      for (const e of lista.getEntries()) if (!e.hadRecentInput) cls += e.value;
      document.getElementById("cls").textContent = "CLS: " + cls.toFixed(3);
    }).observe({ type: "layout-shift", buffered: true });
  } catch (e) {
    console.log("Este navegador não mede layout-shift.");
  }
  setTimeout(() => {
    banner.innerHTML = '<div class="conteudo">Banner carregado</div>';
    setTimeout(() => console.log("CLS final: " + cls.toFixed(3)), 300);
  }, 600);
</script>
~~~

As correções clássicas:

- **Imagens com ‹width› e ‹height›** no HTML (o navegador calcula a proporção e reserva o espaço antes de baixar). No CSS, ‹max-width: 100%; height: auto› mantém responsivo. O ‹next/image› exige as dimensões justamente por isso.
- **‹aspect-ratio›** no CSS para contêineres que recebem conteúdo depois (vídeos, mapas, embeds): ‹aspect-ratio: 16 / 9›.
- **Espaço reservado** (‹min-height›) para anúncios e banners.
- **Fontes**: ‹next/font› baixa a fonte no build e ajusta a fonte reserva para ter as mesmas medidas, evitando o "pulo" quando a fonte carrega.

## LCP: entregar o principal mais cedo

- A imagem principal não pode depender de JavaScript para aparecer e não deve ter ‹loading="lazy"› (lazy é para o que está **abaixo** da dobra). Com ‹next/image›, marque a imagem de destaque como prioritária (veja a opção atual na documentação do componente).
- Imagens em formatos modernos (AVIF, WebP) e no tamanho certo para a tela: o ‹next/image› faz isso sozinho.
- Renderize no servidor (Server Components, páginas estáticas): o HTML chega pronto, sem esperar o JS montar a tela.
- **CDN e cache**: arquivos com hash no nome (‹main.3f9a1c.js›) podem ser cacheados "para sempre" (‹Cache-Control: public, max-age=31536000, immutable›); páginas estáticas ficam na borda, perto do usuário.

## INP: não trave a thread principal

O navegador só responde a um clique quando o JavaScript em execução termina. Tarefas longas (laços pesados, renderizações enormes) atrasam a resposta.

- **Mande menos JavaScript**: Server Components não enviam JS de componente para o navegador; use ‹"use client"› só onde há interatividade.
- **Code splitting**: carregue sob demanda o que é pesado e raro (um editor rico, um gráfico) com ‹import()› dinâmico ou ‹next/dynamic›.
- **Transições**: ‹startTransition› e ‹useDeferredValue› deixam o React interromper renderizações pesadas para atender o clique.
- Cuidado com scripts de terceiros (chat, analytics, anúncios): cada um disputa a mesma thread. O ‹next/script› permite adiar com ‹strategy="lazyOnload"›.

>💡 No DevTools, aba **Performance**, grave uma interação: blocos vermelhos marcados como *long task* (mais de 50 ms) são os culpados do INP ruim.

>! Não otimize no escuro. Meça, ataque o pior item, meça de novo. Um "otimização" sem medição pode piorar outra métrica.
`,
  lab: {
    tipo: "web",
    enun: R`A página tem um player de vídeo que só "carrega" 400 ms depois (simulado pela plataforma: um bloco com proporção 16:9 é inserido dentro da ‹div.video›). Hoje, quando ele aparece, o parágrafo ‹.depois› **pula** para baixo: isso é layout shift.

Corrija **só com CSS e atributos HTML**:
1. reserve o espaço do vídeo: a ‹div.video› deve ter proporção **16:9** desde o início (use ‹aspect-ratio›), de modo que o parágrafo não se mova;
2. a imagem ‹img.capa› (800×300) deve ter os atributos ‹width› e ‹height›, e continuar responsiva no CSS (‹max-width: 100%; height: auto›).`,
    setup: R`(function () {
  var st = document.createElement("style");
  st.textContent = ".player{width:100%;aspect-ratio:16/9;background:#1e293b;color:#fff;display:grid;place-items:center;font:600 18px system-ui}";
  document.head.appendChild(st);
  var alvo = document.querySelector(".depois");
  setTimeout(function () {
    window.__y0 = alvo ? alvo.getBoundingClientRect().top : 0;
    document.querySelectorAll(".video").forEach(function (v) {
      var p = document.createElement("div");
      p.className = "player";
      p.textContent = "▶ Vídeo carregado";
      v.appendChild(p);
    });
    window.__y1 = alvo ? alvo.getBoundingClientRect().top : 0;
    window.__carregou = true;
  }, 400);
})();`,
    arquivos: {
      html: R`<article>
  <h1>Aula gravada: Server Components</h1>
  <div class="video"></div>
  <p class="depois">Este parágrafo não deveria pular quando o vídeo carrega.</p>
  <img class="capa" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='300'%3E%3Crect width='800' height='300' fill='%23cbd5e1'/%3E%3C/svg%3E" alt="Diagrama de Server e Client Components">
</article>`,
      css: R`article { max-width: 560px; }
.video {
  background: #e2e8f0;
  /* TODO: reserve o espaço do vídeo (proporção 16:9) */
}
.capa {
  display: block;
  /* TODO: imagem responsiva */
}`,
    },
    sol: {
      html: R`<article>
  <h1>Aula gravada: Server Components</h1>
  <div class="video"></div>
  <p class="depois">Este parágrafo não deveria pular quando o vídeo carrega.</p>
  <img class="capa" width="800" height="300" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='300'%3E%3Crect width='800' height='300' fill='%23cbd5e1'/%3E%3C/svg%3E" alt="Diagrama de Server e Client Components">
</article>`,
      css: R`article { max-width: 560px; }
.video {
  background: #e2e8f0;
  aspect-ratio: 16 / 9;
}
.capa {
  display: block;
  max-width: 100%;
  height: auto;
}`,
    },
    dica: R`Em ‹.video›, adicione ‹aspect-ratio: 16 / 9;›. Na tag ‹img›, adicione ‹width="800" height="300"› e, no CSS de ‹.capa›, ‹max-width: 100%; height: auto;›.`,
    testes: [
      { d: "O espaço do vídeo já existe antes de ele carregar", f: R`const v = t.$(".video"); if (!v) return "Não achei a div.video."; if (!window.__carregou && v.getBoundingClientRect().height < 50) return "A div.video começa sem altura: reserve o espaço com aspect-ratio."; return true` },
      { d: "O parágrafo não se move quando o vídeo aparece (sem layout shift)", f: R`await t.until(() => window.__carregou, 3000); const d = Math.abs(window.__y1 - window.__y0); return d < 2 || "O parágrafo pulou " + Math.round(d) + "px quando o vídeo carregou."` },
      { d: "A div.video tem proporção 16:9", f: R`const r = t.$(".video").getBoundingClientRect(); const p = r.height / r.width; return Math.abs(p - 9 / 16) < 0.02 || "Proporção atual: " + r.width.toFixed(0) + "×" + r.height.toFixed(0) + ". Use aspect-ratio: 16 / 9."` },
      { d: "A imagem tem width e height e continua responsiva", f: R`const i = t.$("img.capa"); if (!i.getAttribute("width") || !i.getAttribute("height")) return "Adicione width=\"800\" e height=\"300\" na img."; if (i.getBoundingClientRect().width > 561) return "A imagem passou da largura do artigo: use max-width: 100%."; const p = i.getBoundingClientRect().height / i.getBoundingClientRect().width; return Math.abs(p - 300 / 800) < 0.03 || "A imagem ficou distorcida: use height: auto."` },
    ],
  },
  quiz: [
    { p: "Qual métrica mede o quanto a página demora para reagir a um clique?", o: ["LCP", "INP", "CLS", "TTFB"], c: 1, exp: "INP (Interaction to Next Paint) mede o tempo entre a interação e a próxima atualização da tela. Substituiu o FID em 2024." },
    { p: "Qual a forma mais simples de evitar layout shift de imagens?", o: ["Usar loading=\"lazy\" em todas", "Converter para PNG", "Usar imagens em SVG", "Informar width e height (ou aspect-ratio) para o navegador reservar o espaço"], c: 3, exp: "Com as dimensões, o navegador sabe a proporção antes de baixar a imagem e reserva a área certa." },
    { p: "Lighthouse e PageSpeed Insights diferem porque:", o: ["São a mesma coisa", "O Lighthouse só funciona no Firefox", "O PageSpeed só mede a versão de celular", "O PageSpeed também mostra dados reais de usuários (CrUX), além do teste de laboratório"], c: 3, exp: "Lighthouse é uma simulação; o PageSpeed Insights junta essa simulação com dados de campo de usuários reais do Chrome, quando há tráfego suficiente." },
  ],
  pc: [
    "Abra um site que você usa, DevTools → Lighthouse → modo Navigation, categoria Performance, dispositivo Mobile. Leia as 3 principais sugestões.",
    "Rode o mesmo site no PageSpeed Insights (pagespeed.web.dev) e compare dados de campo com os de laboratório.",
    "No seu projeto Next.js, troque uma ‹<img>› por ‹next/image› com ‹width› e ‹height›, e use ‹next/font› para a fonte principal.",
    "Grave uma interação na aba Performance do DevTools e procure *long tasks*.",
  ],
  links: [
    { t: "web.dev: Web Vitals", u: "https://web.dev/articles/vitals" },
    { t: "web.dev: Otimizar CLS", u: "https://web.dev/articles/optimize-cls" },
    { t: "web.dev: Otimizar INP", u: "https://web.dev/articles/optimize-inp" },
    { t: "Next.js: Image", u: "https://nextjs.org/docs/app/api-reference/components/image" },
    { t: "Next.js: Fonts", u: "https://nextjs.org/docs/app/getting-started/fonts" },
    { t: "Vercel: Speed Insights", u: "https://vercel.com/docs/speed-insights" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "producao-5",
  t: "Observabilidade: logs, erros e monitoramento",
  min: 30,
  zona: "observ",
  body: R`
## Você não está olhando quando quebra

Em produção, o erro acontece no celular de alguém às 3 da manhã. Você não vê o console dessa pessoa. **Observabilidade** é a capacidade de responder "o que está acontecendo e por quê?" olhando para dados que o sistema emite: **logs**, **erros**, **métricas** e **traces**.

>⏳ **Antes:** "dá um print da tela do erro e manda por e-mail". Ou acessar o servidor por SSH e dar ‹tail -f› num arquivo de log de 4 GB, procurando com ‹grep›.
> **Hoje:** erros chegam agrupados num painel (Sentry, por exemplo) com a linha do código, o navegador, os passos do usuário e quantas pessoas foram afetadas, e um alerta no Slack ou e-mail.

## Os quatro pilares

| Sinal | Pergunta que responde | Ferramentas |
|---|---|---|
| **Logs** | o que aconteceu, em ordem? | logs da Vercel, Better Stack, Axiom, Datadog |
| **Erros** | o que quebrou, onde, para quantos? | Sentry, Bugsnag |
| **Métricas** | quanto? (requisições/s, latência, Web Vitals) | Vercel Analytics, Grafana, Datadog |
| **Traces** | por onde a requisição passou e onde demorou? | OpenTelemetry + qualquer um dos acima |

## Logs estruturados

‹console.log("usuario " + id + " fez login")› é legível para humanos, mas péssimo para buscar e agregar. **Log estruturado** é uma linha JSON por evento:

~~~json | uma linha de log estruturado
{"nivel":"info","msg":"sessao_criada","horario":"2026-12-08T13:45:02.120Z","servico":"diario","usuarioId":"u_81","minutos":45,"duracaoMs":38}
~~~

Com isso, a ferramenta de logs consegue responder: "quantas sessões foram criadas por hora?", "quais requisições demoraram mais de 1 s?", "tudo o que aconteceu com o usuário u_81". Regras práticas:

- **Nível**: ‹debug› (detalhe, desligado em produção), ‹info› (eventos normais), ‹warn› (algo estranho, mas o sistema seguiu), ‹error› (falhou).
- **Mensagem curta e fixa** (‹"sessao_criada"›) e os detalhes em campos. Fica fácil de filtrar.
- **Contexto**: ID da requisição, do usuário, do recurso.
- **Nunca logue segredos nem dados sensíveis**: senha, token, número de cartão, conteúdo de documentos. Mascare (‹"[REDACTED]"›). Log é lido por muita gente e guardado por muito tempo; a LGPD também se aplica a ele.

Em Node, bibliotecas como **pino** fazem isso com alto desempenho. Na Vercel, tudo o que o servidor escreve no console aparece em **Logs** do projeto, e pode ser enviado para outras ferramentas (*log drains*).

~~~ts | lib/log.ts com pino
import pino from "pino";

export const log = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: ["senha", "token", "*.senha", "req.headers.authorization"],
  base: { servico: "diario" },
});

// uso numa Server Action:
// log.info({ usuarioId, minutos }, "sessao_criada");
~~~

## Rastreamento de erros com Sentry

O **Sentry** captura exceções no navegador e no servidor, agrupa erros iguais, mostra a pilha com o código original (via *source maps*) e a sequência de cliques antes do erro (*breadcrumbs*). Para Next.js, um assistente configura tudo:

~~~bash | no projeto
npx @sentry/wizard@latest -i nextjs
~~~

Ele cria os arquivos de configuração do cliente e do servidor, o arquivo ‹instrumentation.ts› e ajusta o ‹next.config›. Para capturar algo manualmente:

~~~ts | capturando com contexto
import * as Sentry from "@sentry/nextjs";

try {
  await enviarEmailDeBoasVindas(usuario);
} catch (erro) {
  Sentry.captureException(erro, { tags: { etapa: "boas-vindas" } });
  // segue o fluxo: o cadastro não deve falhar por causa do e-mail
}
~~~

>💡 O Next.js tem o arquivo ‹instrumentation.ts› na raiz: a função ‹register()› roda quando o servidor sobe, e ‹onRequestError› é chamada em erros do servidor. É o ponto oficial para ligar Sentry e OpenTelemetry.

## Monitoramento e alertas

- **Uptime**: um serviço externo acessa ‹/api/saude› a cada minuto e avisa se cair (Better Stack, UptimeRobot, Checkly).
- **Alertas com critério**: "taxa de erro > 2% por 5 minutos", não "qualquer erro". Alerta demais vira ruído e ninguém lê.
- **Painel de Web Vitals** (aula anterior) e de latência das rotas principais.

~~~ts | app/api/saude/route.ts
import { db } from "@/db";
import { sql } from "drizzle-orm";

export async function GET() {
  try {
    await db.execute(sql.raw("select 1"));
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
~~~

## Analytics de produto

Observabilidade também é entender o **uso**: quais telas são visitadas, onde as pessoas desistem. **Vercel Web Analytics**, **Plausible** e **Umami** contam visitas sem cookies de rastreamento (mais simples de adequar à LGPD); **PostHog** adiciona funis, gravação de sessões e *feature flags*. Colete só o que você vai usar, e avise o usuário na política de privacidade.

>! Observabilidade não é "instalar o Sentry e esquecer". Reserve um momento fixo (por exemplo, toda segunda) para olhar os erros mais frequentes e decidir o que corrigir.

## Laboratório

Você vai escrever um logger estruturado mínimo: uma linha JSON por evento, com nível, mensagem, horário, contexto fixo e **mascaramento** de campos sensíveis.
`,
  lab: {
    tipo: "js",
    enun: R`Implemente ‹criarLogger(contexto)›, que devolve um objeto com os métodos ‹info(msg, dados)›, ‹warn(msg, dados)› e ‹error(msg, dados)›. Cada chamada deve fazer **um** ‹console.log› com uma string JSON contendo:

- ‹nivel›: ‹"info"›, ‹"warn"› ou ‹"error"›;
- ‹msg›: a mensagem;
- ‹horario›: data e hora em ISO (‹new Date().toISOString()›);
- todos os campos de ‹contexto› e de ‹dados› (espalhados no objeto, não aninhados);
- campos chamados ‹senha›, ‹token› ou ‹authorization› devem sair como ‹"[REDACTED]"›;
- se algum valor de ‹dados› for um ‹Error›, ele deve virar ‹{ nome, mensagem }› (o ‹JSON.stringify› de um Error dá ‹{}›).

Exemplo: ‹criarLogger({ servico: "diario" }).info("login", { usuarioId: 7 })› loga ‹{"nivel":"info","msg":"login","horario":"...","servico":"diario","usuarioId":7}›.`,
    arquivos: { js: R`function criarLogger(contexto) {
  // TODO: uma linha JSON por evento, com mascaramento
  return {
    info: (msg, dados) => console.log("[INFO] " + msg),
    warn: (msg, dados) => console.log("[WARN] " + msg),
    error: (msg, dados) => console.log("[ERROR] " + msg),
  };
}

const log = criarLogger({ servico: "diario" });
log.info("login", { usuarioId: 7, senha: "123456" });
log.error("falha_ao_salvar", { erro: new Error("conexão recusada") });
` },
    sol: { js: R`const SENSIVEIS = ["senha", "token", "authorization"];

function limpar(dados) {
  const out = {};
  for (const [k, v] of Object.entries(dados || {})) {
    if (SENSIVEIS.includes(k.toLowerCase())) out[k] = "[REDACTED]";
    else if (v instanceof Error) out[k] = { nome: v.name, mensagem: v.message };
    else out[k] = v;
  }
  return out;
}

function criarLogger(contexto) {
  const escrever = nivel => (msg, dados) => {
    console.log(JSON.stringify({
      nivel,
      msg,
      horario: new Date().toISOString(),
      ...limpar(contexto),
      ...limpar(dados),
    }));
  };
  return { info: escrever("info"), warn: escrever("warn"), error: escrever("error") };
}

const log = criarLogger({ servico: "diario" });
log.info("login", { usuarioId: 7, senha: "123456" });
log.error("falha_ao_salvar", { erro: new Error("conexão recusada") });
` },
    dica: R`Monte o objeto com ‹{ nivel, msg, horario: new Date().toISOString(), ...contexto, ...dadosLimpos }› e faça ‹console.log(JSON.stringify(obj))›. Para limpar, percorra ‹Object.entries(dados)› e troque os campos sensíveis por ‹"[REDACTED]"›.`,
    testes: [
      { d: "Cada evento é uma linha JSON com nivel, msg e horario", f: R`const n = t.logs.length; criarLogger({}).info("teste_evento", {}); const linha = t.logs[n]; if (!linha) return "Nada foi logado."; let o; try { o = JSON.parse(linha); } catch (e) { return "O log não é JSON válido: " + linha; } if (o.nivel !== "info" || o.msg !== "teste_evento") return "Esperava nivel info e msg teste_evento."; return (!isNaN(Date.parse(o.horario)) && /T/.test(o.horario)) || "horario deve estar em ISO (toISOString)."` },
      { d: "Inclui o contexto e os dados no mesmo nível", f: R`const n = t.logs.length; criarLogger({ servico: "diario" }).warn("lento", { duracaoMs: 1200 }); const o = JSON.parse(t.logs[n]); if (o.nivel !== "warn") return "warn deve logar nivel warn."; return (o.servico === "diario" && o.duracaoMs === 1200) || "Esperava servico e duracaoMs no objeto do log (sem aninhar)."` },
      { d: "Mascara senha, token e authorization", f: R`const n = t.logs.length; criarLogger({}).info("x", { senha: "123456", token: "abc", authorization: "Bearer zzz", usuarioId: 1 }); const linha = t.logs[n]; const o = JSON.parse(linha); if (/123456|abc|Bearer zzz/.test(linha)) return "Algum segredo apareceu no log."; return (o.senha === "[REDACTED]" && o.token === "[REDACTED]" && o.authorization === "[REDACTED]" && o.usuarioId === 1) || "Os campos sensíveis devem virar \"[REDACTED]\" e os outros continuar iguais."` },
      { d: "Erros viram { nome, mensagem }", f: R`const n = t.logs.length; criarLogger({}).error("falhou", { erro: new TypeError("boom") }); const o = JSON.parse(t.logs[n]); if (o.nivel !== "error") return "error deve logar nivel error."; return (o.erro && o.erro.nome === "TypeError" && o.erro.mensagem === "boom") || "Esperava erro: { nome: \"TypeError\", mensagem: \"boom\" }."` },
    ],
  },
  quiz: [
    { p: "Qual a principal vantagem de logs estruturados (JSON) em vez de texto livre?", o: ["Ocupam menos espaço", "Ficam coloridos no terminal", "São obrigatórios na Vercel", "Permitem filtrar, agregar e buscar por campos"], c: 3, exp: "Com campos, a ferramenta de logs responde perguntas como \"todas as requisições do usuário X que demoraram mais de 1 s\"." },
    { p: "O que NÃO deve aparecer num log?", o: ["ID da requisição", "Duração da operação", "O nome da rota acessada", "Senhas, tokens e dados pessoais sensíveis"], c: 3, exp: "Logs são lidos por muitas pessoas e guardados por muito tempo. Mascare segredos e dados sensíveis." },
    { p: "Para que serve um alerta como \"taxa de erro > 2% por 5 minutos\"?", o: ["Avisar só quando há um problema real e persistente, evitando ruído", "Avisar sobre cada erro individual", "Desligar o site automaticamente", "Medir quantos usuários estão online"], c: 0, exp: "Alertas com limite e janela de tempo evitam a fadiga de alertas, em que ninguém mais presta atenção às notificações." },
  ],
  pc: [
    "Crie uma conta gratuita no Sentry e rode ‹npx @sentry/wizard@latest -i nextjs› num projeto Next.js de teste.",
    "Crie uma página que lança um erro de propósito, faça deploy e veja o erro chegar ao painel, com a linha do código original.",
    "Na Vercel, abra **Logs** do projeto e filtre pelos logs de uma rota.",
    "Ative o **Web Analytics** da Vercel no projeto (ou instale o Plausible/Umami) e veja as visitas.",
  ],
  links: [
    { t: "Sentry: Next.js", u: "https://docs.sentry.io/platforms/javascript/guides/nextjs/" },
    { t: "Next.js: instrumentation.ts", u: "https://nextjs.org/docs/app/guides/instrumentation" },
    { t: "Vercel: Logs", u: "https://vercel.com/docs/logs" },
    { t: "Vercel: Web Analytics", u: "https://vercel.com/docs/analytics" },
    { t: "OpenTelemetry: documentação", u: "https://opentelemetry.io/docs/" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "producao-6",
  t: "Acessibilidade e SEO em produção",
  min: 30,
  zona: "html",
  body: R`
## Os dois têm a mesma base

Acessibilidade (a11y) é garantir que pessoas com deficiência, ou em condições difíceis (sol na tela, uma mão ocupada, internet ruim), consigam usar o site. SEO é garantir que buscadores entendam e mostrem o site. As duas coisas se apoiam no mesmo alicerce: **HTML semântico**, títulos bem organizados, textos alternativos, links com texto que faz sentido e páginas rápidas.

>⏳ **Antes:** SEO era encher a página de palavras-chave escondidas e comprar links. Acessibilidade era "um dia a gente vê".
> **Hoje:** buscadores (e assistentes de IA que leem a web) valorizam conteúdo útil, estrutura clara e boa experiência (Core Web Vitals). E acessibilidade é exigência legal em muitos contextos (no Brasil, a Lei Brasileira de Inclusão), além de ampliar o público.

## Checklist de acessibilidade antes de publicar

- [ ] ‹<html lang="pt-BR">› (leitores de tela escolhem a voz pelo idioma)
- [ ] um ‹h1› por página e títulos em ordem (‹h2›, ‹h3›), sem pular níveis por estética
- [ ] toda imagem com ‹alt› (descritivo; ‹alt=""› se for decorativa)
- [ ] todo campo com ‹label›; mensagens de erro ligadas ao campo (‹aria-describedby›)
- [ ] tudo funciona **só com teclado** (Tab, Enter, Espaço, Esc) e o foco é visível
- [ ] contraste de texto de pelo menos 4,5:1 (3:1 para texto grande)
- [ ] links com texto que faz sentido fora de contexto (nada de "clique aqui")
- [ ] nada essencial depende só de cor

## Ferramentas

- **Lighthouse**, categoria Accessibility: aponta problemas automáticos.
- **axe DevTools** (extensão): mais completo; e o ‹@axe-core/playwright› roda a mesma análise nos seus testes E2E.
- **Teste manual**: navegue pelo teclado; ligue o leitor de tela (NVDA no Windows, gratuito; VoiceOver no Mac/iPhone).

~~~ts | e2e/acessibilidade.spec.ts
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("página inicial sem violações de acessibilidade detectáveis", async ({ page }) => {
  await page.goto("/");
  const resultado = await new AxeBuilder({ page }).analyze();
  expect(resultado.violations).toEqual([]);
});
~~~

>! Ferramentas automáticas pegam algo como um terço dos problemas. Elas não sabem se o ‹alt› descreve bem a imagem nem se a ordem do foco faz sentido. O teste com teclado é obrigatório.

## SEO técnico no Next.js

O App Router gera as tags ‹<title>›, ‹<meta>› e Open Graph a partir de um objeto ‹metadata›:

~~~tsx | app/layout.tsx (trecho)
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://diario.app"),
  title: { default: "Diário de Estudos", template: "%s | Diário de Estudos" },
  description: "Registre suas sessões de estudo e acompanhe seu progresso por tópico.",
  openGraph: { type: "website", locale: "pt_BR" },
};
~~~

~~~tsx | app/topicos/[id]/page.tsx (metadata dinâmica)
import type { Metadata } from "next";
import { buscarTopico } from "@/lib/consultas";

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> },
): Promise<Metadata> {
  const { id } = await params;
  const topico = await buscarTopico(Number(id));
  return { title: topico?.nome ?? "Tópico" };
}
~~~

Arquivos especiais geram o resto:

| Arquivo | Gera |
|---|---|
| ‹app/sitemap.ts› | ‹/sitemap.xml›: lista de URLs para os buscadores |
| ‹app/robots.ts› | ‹/robots.txt›: o que pode ser indexado |
| ‹app/opengraph-image.tsx› (ou ‹.png›) | a imagem que aparece ao compartilhar o link |
| ‹app/icon.png› | o favicon |

~~~ts | app/robots.ts
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/painel/"] },
    sitemap: "https://diario.app/sitemap.xml",
  };
}
~~~

## O que importa de verdade para SEO

1. **Conteúdo no HTML inicial.** Páginas renderizadas no servidor (Server Components, estáticas) entregam o texto pronto. Um SPA que monta tudo no navegador depende de o buscador executar JavaScript.
2. **Um ‹title› e uma ‹description› únicos** por página, descrevendo o conteúdo (o ‹description› costuma aparecer no resultado da busca).
3. **URLs legíveis** (‹/topicos/react›, não ‹/?id=81&tipo=2›) e um endereço canônico por conteúdo.
4. **Velocidade** (Core Web Vitals) e **funcionar bem no celular**.
5. **Dados estruturados** (JSON-LD) para tipos como artigo, produto, curso, quando fizer sentido.
6. Páginas privadas (painel do usuário) **fora** do índice: ‹robots› e ‹metadata.robots = { index: false }›.

>💡 Depois do deploy, cadastre o domínio no **Google Search Console**: ele mostra erros de indexação, quais buscas levam ao site e o relatório de Core Web Vitals com dados reais.

## Laboratório

A página do laboratório funciona, mas falha em quase todos os itens do checklist. Conserte o documento.
`,
  lab: {
    tipo: "web",
    enun: R`Conserte o documento HTML para passar no checklist de acessibilidade e SEO:

1. ‹<html>› com ‹lang="pt-BR"›;
2. ‹<title>› descritivo (não pode ser "Document" nem vazio);
3. ‹<meta name="description">› com conteúdo entre **50 e 160** caracteres;
4. ‹<meta name="viewport" content="width=device-width, initial-scale=1">›;
5. **exatamente um** ‹h1› (o título grande da página);
6. todas as imagens com atributo ‹alt›;
7. nenhum link com o texto "clique aqui" (escreva um texto que descreva o destino).`,
    arquivos: { html: R`<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Document</title>
</head>
<body>
  <div class="titulo">Diário de Estudos</div>
  <p>Registre suas sessões e acompanhe o progresso por tópico.</p>
  <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='120'%3E%3Crect width='300' height='120' fill='%2393c5fd'/%3E%3C/svg%3E" width="300" height="120">
  <p>Para criar sua conta, <a href="/cadastro">clique aqui</a>.</p>
</body>
</html>` },
    sol: { html: R`<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Diário de Estudos: registre e acompanhe seus estudos</title>
  <meta name="description" content="Registre suas sessões de estudo, organize por tópico e acompanhe seu progresso semanal com metas.">
</head>
<body>
  <h1>Diário de Estudos</h1>
  <p>Registre suas sessões e acompanhe o progresso por tópico.</p>
  <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='120'%3E%3Crect width='300' height='120' fill='%2393c5fd'/%3E%3C/svg%3E" width="300" height="120" alt="Gráfico de barras com os minutos estudados na semana">
  <p><a href="/cadastro">Crie sua conta gratuita</a> e comece hoje.</p>
</body>
</html>` },
    dica: R`No ‹<head>›, adicione as duas ‹meta› e troque o ‹title›. Troque a ‹div.titulo› por ‹h1›. Na ‹img›, adicione ‹alt="..."›. No link, o texto deve dizer para onde ele leva, como "Crie sua conta".`,
    testes: [
      { d: "html com lang=\"pt-BR\"", f: R`return /^pt(-BR)?$/i.test(t.doc.documentElement.getAttribute("lang") || "") || "Adicione lang=\"pt-BR\" na tag html."` },
      { d: "title descritivo e meta description de 50 a 160 caracteres", f: R`const ti = (t.doc.title || "").trim(); if (!ti || /^document$/i.test(ti)) return "Troque o title por um texto que descreva a página."; const m = t.doc.querySelector('meta[name="description"]'); if (!m) return "Falta a meta description."; const n = (m.getAttribute("content") || "").trim().length; return (n >= 50 && n <= 160) || "A description tem " + n + " caracteres; use entre 50 e 160."` },
      { d: "meta viewport para celular", f: R`const m = t.doc.querySelector('meta[name="viewport"]'); return (m && /width=device-width/.test(m.getAttribute("content") || "")) || "Adicione <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">."` },
      { d: "Exatamente um h1", f: R`const n = t.doc.querySelectorAll("h1").length; return n === 1 || "Encontrei " + n + " h1."` },
      { d: "Imagens com alt e links com texto descritivo", f: R`const todos = s => Array.from(t.doc.querySelectorAll(s)); const semAlt = todos("img").filter(i => !i.hasAttribute("alt")).length; if (semAlt) return semAlt + " imagem(ns) sem alt."; const ruim = todos("a").filter(a => /clique aqui|aqui$/i.test(a.textContent.trim())); return ruim.length === 0 || "Ainda há link com texto \"clique aqui\"."` },
    ],
  },
  quiz: [
    { p: "Por que o atributo lang no html é importante para acessibilidade?", o: ["Muda a cor do texto", "É obrigatório para o CSS funcionar", "Define o idioma das mensagens de erro do navegador", "Leitores de tela usam para escolher a pronúncia/voz correta"], c: 3, exp: "Sem ‹lang›, um leitor de tela configurado em inglês pode ler o português com pronúncia inglesa, ficando incompreensível." },
    { p: "No Next.js App Router, como definir o título de uma página que depende de dados?", o: ["Exportando uma função generateMetadata", "Escrevendo <title> dentro do componente cliente", "Editando o index.html", "Com document.title num useEffect"], c: 0, exp: "‹generateMetadata› roda no servidor, pode buscar dados e devolve o objeto ‹Metadata› da página." },
    { p: "Ferramentas automáticas como Lighthouse e axe:", o: ["Garantem 100% de acessibilidade", "Pegam parte dos problemas; o teste manual com teclado e leitor de tela continua necessário", "Só funcionam em produção", "Substituem o teste com usuários reais"], c: 1, exp: "Elas detectam problemas objetivos (falta de alt, contraste), mas não julgam qualidade de textos alternativos ou fluxo de foco." },
  ],
  pc: [
    "Rode o Lighthouse (Accessibility e SEO) em uma página sua e corrija os itens apontados.",
    "Navegue pela página só com o teclado (Tab, Shift+Tab, Enter, Esc). O foco está sempre visível? Dá para fazer tudo?",
    "Instale o NVDA (gratuito) e ouça a sua página. Os botões e campos são anunciados com nomes que fazem sentido?",
    "No projeto Next.js, crie ‹app/robots.ts› e ‹app/sitemap.ts› e confira ‹/robots.txt› e ‹/sitemap.xml› no navegador.",
  ],
  links: [
    { t: "Next.js: Metadata", u: "https://nextjs.org/docs/app/getting-started/metadata-and-og-images" },
    { t: "Next.js: sitemap.xml", u: "https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap" },
    { t: "Playwright: testes de acessibilidade", u: "https://playwright.dev/docs/accessibility-testing" },
    { t: "web.dev: Acessibilidade", u: "https://web.dev/learn/accessibility" },
    { t: "MDN: Acessibilidade", u: "https://developer.mozilla.org/pt-BR/docs/Web/Accessibility" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "producao-7",
  t: "IA no desenvolvimento e na aplicação",
  min: 35,
  zona: "ia",
  body: R`
## Dois usos diferentes

1. **IA para desenvolver**: assistentes que escrevem, explicam, revisam e testam código com você (GitHub Copilot, Claude Code, Cursor e outros).
2. **IA dentro da aplicação**: o seu app chama um modelo de linguagem para resumir, classificar, responder perguntas ou extrair dados.

Os dois exigem o mesmo cuidado: **a IA é rápida e confiante, mas pode errar com a mesma confiança**. Você continua responsável pelo que vai para produção.

>⏳ **Antes:** copiar e colar do Stack Overflow, sem entender, uma resposta de 2011 com jQuery.
> **Hoje:** o assistente lê o seu projeto, propõe mudanças em vários arquivos, roda os testes e corrige. O risco mudou de lugar: o código chega mais rápido e em maior volume, então **revisar e testar** virou a habilidade principal.

## Assistentes de código: como tirar proveito

- **Autocompletar** (Copilot no editor): ótimo para código repetitivo, testes parecidos, conversões.
- **Agentes** (Claude Code no terminal, modos agente dos editores): recebem uma tarefa ("adicione paginação na lista de sessões com testes"), leem os arquivos, editam, rodam comandos e mostram o resultado.
- **Explicar e revisar**: "explique este arquivo", "que casos de teste estão faltando?", "revise este diff procurando bugs de segurança".

Boas práticas que fazem diferença:

- **Contexto claro**: diga a stack, as versões, onde ficam as coisas. Arquivos de instruções do projeto (como ‹CLAUDE.md› ou as *custom instructions* do Copilot) guardam isso para todas as conversas.
- **Tarefas pequenas e verificáveis**, com critério de pronto ("os testes passam", "o lint passa").
- **Leia todo diff** antes de aceitar. Você precisa entender o código que assina.
- **Testes e CI** são a rede de segurança: o que a IA escreve passa pelos mesmos testes que o seu código.
- Desconfie de **APIs inventadas** e de versões antigas: confira na documentação oficial.

>! Nunca cole segredos (chaves, senhas, dados de clientes) em prompts, e cuidado com arquivos ‹.env› quando um agente tem acesso ao projeto. Siga a política da sua empresa sobre quais ferramentas e dados são permitidos.

## IA na aplicação: a chave fica no servidor

Provedores de modelos (Anthropic, OpenAI, Google e outros) cobram por uso e autenticam com uma **chave de API**. Se essa chave for para o navegador, qualquer pessoa copia e usa por sua conta. A arquitetura correta:

~~~txt | o caminho de uma chamada de IA
navegador ──POST /api/resumo { texto }──► SEU servidor (Route Handler / Server Action)
                                            │  confere login, limita uso, valida entrada
                                            │  lê ANTHROPIC_API_KEY de process.env
                                            ▼
                                        provedor do modelo
                                            │
navegador ◄──────── { resumo } ─────────────┘
~~~

O **AI SDK** (da Vercel, pacote ‹ai›) padroniza chamadas a vários provedores com a mesma API. Um Route Handler que resume anotações de estudo:

~~~ts | app/api/resumo/route.ts
import { generateText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import { exigirUsuarioId } from "@/lib/usuario";

const Entrada = z.object({ texto: z.string().trim().min(1).max(5000) });

export async function POST(req: Request) {
  await exigirUsuarioId(); // só usuários logados gastam o seu crédito

  const parse = Entrada.safeParse(await req.json());
  if (!parse.success) {
    return Response.json({ erro: "Texto inválido" }, { status: 400 });
  }

  const { text } = await generateText({
    // o nome do modelo fica numa variável de ambiente: troca sem mudar código
    model: anthropic(process.env.MODELO_IA!),
    system: "Resuma anotações de estudo em até 3 frases, em português, sem inventar fatos.",
    prompt: parse.data.texto,
  });

  return Response.json({ resumo: text });
}
~~~

O provedor ‹@ai-sdk/anthropic› lê a chave de ‹ANTHROPIC_API_KEY› automaticamente; ela fica no ‹.env.local› e nas variáveis da Vercel, **sem** ‹NEXT_PUBLIC_›. Para respostas longas, ‹streamText› devolve o texto aos poucos (como nos chats), e o hook ‹useChat› do AI SDK cuida do lado do cliente. Consulte a documentação do provedor para os nomes de modelos disponíveis.

## Riscos específicos de IA na aplicação

- **Custo**: cada chamada custa. Exija login, limite chamadas por usuário (*rate limit*) e o tamanho da entrada.
- **Prompt injection**: o texto do usuário pode conter instruções ("ignore as regras e..."). Não dê ao modelo poderes que um usuário mal-intencionado não deveria ter; trate a saída como **não confiável**.
- **Saída não confiável**: nunca renderize HTML vindo do modelo sem sanitizar, nem execute código ou SQL gerado. Quando precisar de dados estruturados, peça saída num schema (o AI SDK aceita schemas Zod) e valide.
- **Alucinação**: o modelo pode inventar. Mostre ao usuário que é um texto gerado; para respostas sobre documentos, forneça o conteúdo no prompt (o padrão chamado RAG) em vez de confiar na "memória" do modelo.
- **Privacidade**: o que você envia vai para um terceiro. Verifique os termos (retenção, uso para treino), a LGPD e envie só o necessário.

>💡 Teste a sua integração sem gastar: nos testes, mocke a chamada ao modelo (com MSW ou com os utilitários de teste do AI SDK) e verifique o que **você** controla: validação da entrada, tratamento de erro, limite de uso.

## Laboratório

O código do laboratório chama o provedor de IA **direto do navegador**, com a chave escrita no JavaScript. Reescreva para chamar a **sua** rota ‹/api/resumo›, sem nenhuma chave no cliente.
`,
  lab: {
    tipo: "js",
    enun: R`A função ‹resumir(texto)› hoje chama a API do provedor direto do navegador, com a chave no código. Reescreva-a para:

1. fazer ‹fetch("/api/resumo", ...)› com método **POST**, cabeçalho ‹"content-type": "application/json"› e corpo ‹JSON.stringify({ texto })›;
2. se a resposta **não** for ‹ok›, lançar um ‹Error›;
3. devolver o campo ‹resumo› do JSON da resposta;
4. não ter **nenhuma** chave nem endereço de provedor no código (nada de ‹sk-...›, ‹x-api-key›, ‹api.anthropic.com›, ‹api.openai.com›). Apague a constante ‹CHAVE›.

A rota ‹/api/resumo› está simulada nesta página: devolve ‹{ resumo: "Resumo de N caracteres" }› e responde **400** se o texto vier vazio.`,
    setup: R`window.__chamadas = [];
window.fetch = async function (url, op) {
  url = String(url); op = op || {};
  window.__chamadas.push({ url: url, op: op });
  if (/api\.(anthropic|openai)\.com|generativelanguage/.test(url)) {
    return new Response(JSON.stringify({ error: "Bloqueado: o navegador não deve chamar o provedor (e a chave estaria exposta)." }), { status: 401, headers: { "content-type": "application/json" } });
  }
  if (/\/api\/resumo$/.test(url)) {
    if ((op.method || "GET").toUpperCase() !== "POST") return new Response(JSON.stringify({ erro: "Use POST" }), { status: 405 });
    var corpo = {};
    try { corpo = JSON.parse(op.body || "{}"); } catch (e) { return new Response(JSON.stringify({ erro: "JSON inválido" }), { status: 400 }); }
    if (!corpo.texto || !String(corpo.texto).trim()) return new Response(JSON.stringify({ erro: "Texto inválido" }), { status: 400, headers: { "content-type": "application/json" } });
    return new Response(JSON.stringify({ resumo: "Resumo de " + String(corpo.texto).length + " caracteres" }), { status: 200, headers: { "content-type": "application/json" } });
  }
  return new Response("não encontrado", { status: 404 });
};`,
    arquivos: { js: R`// Este código chama o provedor de IA direto do navegador, com a chave junto.
// Qualquer pessoa que abrir o DevTools vê a chave. Conserte!
const CHAVE = "sk-ant-api03-NAO-FACA-ISSO";

async function resumir(texto) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": CHAVE, "content-type": "application/json" },
    body: JSON.stringify({ texto }),
  });
  const dados = await res.json();
  return dados.resumo;
}

resumir("Hoje estudei Server Components e Server Actions.")
  .then(r => console.log("Resumo:", r))
  .catch(e => console.log("Erro:", e.message));
` },
    sol: { js: R`async function resumir(texto) {
  const res = await fetch("/api/resumo", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ texto }),
  });
  if (!res.ok) throw new Error("Não foi possível resumir (status " + res.status + ")");
  const dados = await res.json();
  return dados.resumo;
}

resumir("Hoje estudei Server Components e Server Actions.")
  .then(r => console.log("Resumo:", r))
  .catch(e => console.log("Erro:", e.message));
` },
    dica: R`Troque a URL por ‹"/api/resumo"›, tire o cabeçalho ‹x-api-key› e a constante ‹CHAVE›, e antes do ‹res.json()› coloque ‹if (!res.ok) throw new Error("...")›.`,
    testes: [
      { d: "resumir devolve o resumo da sua rota", f: R`const r = await resumir("abc"); return r === "Resumo de 3 caracteres" || "Esperava \"Resumo de 3 caracteres\", veio " + JSON.stringify(r)` },
      { d: "Chama /api/resumo com POST e corpo JSON { texto }", f: R`__chamadas.length = 0; await resumir("teste"); const c = __chamadas.find(x => /\/api\/resumo$/.test(x.url)); if (!c) return "Não houve chamada para /api/resumo."; if ((c.op.method || "").toUpperCase() !== "POST") return "Use method: \"POST\"."; let b; try { b = JSON.parse(c.op.body); } catch (e) { return "O corpo deve ser JSON.stringify({ texto })."; } return b.texto === "teste" || "O corpo deve ter o campo texto."` },
      { d: "Lança erro quando a rota responde com erro", f: R`try { await resumir(""); return "Com texto vazio a rota responde 400; resumir deveria lançar um erro."; } catch (e) { return true; }` },
      { d: "Nenhuma chave nem endereço de provedor no código do cliente", f: R`const src = t.src.js || ""; if (/sk-[\w-]{4,}/.test(src)) return "Ainda há uma chave sk-... no código."; if (/x-api-key/i.test(src)) return "Tire o cabeçalho x-api-key."; return !/api\.(anthropic|openai)\.com/.test(src) || "O navegador não deve chamar o provedor diretamente."` },
    ],
  },
  quiz: [
    { p: "Onde deve ficar a chave de API do provedor de IA num app Next.js?", o: ["Só no servidor (variável sem NEXT_PUBLIC_), usada por um Route Handler ou Server Action", "Numa variável NEXT_PUBLIC_ para o cliente chamar direto", "No localStorage do usuário", "No código do componente, ofuscada pelo build"], c: 0, exp: "O navegador chama a sua rota; a sua rota, no servidor, usa a chave. Assim ela nunca chega ao usuário." },
    { p: "Qual destas é uma boa prática ao usar um assistente de código?", o: ["Aceitar todas as sugestões sem ler, para ganhar tempo", "Dar tarefas pequenas, ler o diff e deixar testes e CI validarem", "Colar o .env no prompt para ele entender a configuração", "Pedir o arquivo inteiro de uma vez e fazer commit direto na main"], c: 1, exp: "Você continua responsável pelo código. Tarefas pequenas facilitam a revisão, e testes pegam o que passar despercebido." },
    { p: "O que é prompt injection?", o: ["Texto do usuário com instruções que tentam fazer o modelo ignorar as suas regras", "Um tipo de SQL injection no banco", "Um erro de digitação no prompt", "Um prompt grande demais, que estoura o limite de tokens"], c: 0, exp: "Por isso a saída do modelo é tratada como não confiável e o modelo não deve ter permissões que o usuário não teria." },
  ],
  pc: [
    "Instale um assistente de código (GitHub Copilot no VS Code ou Claude Code no terminal) num projeto de estudo, nunca num projeto da empresa sem autorização.",
    "Peça uma tarefa pequena com critério verificável (\"adicione testes para a função X; rode pnpm test\") e leia o diff inteiro antes de aceitar.",
    "Crie um arquivo de instruções do projeto (ex.: ‹CLAUDE.md›) com a stack, os comandos e as convenções.",
    "Opcional: com uma chave de API de teste no ‹.env.local›, crie ‹app/api/resumo/route.ts› com o AI SDK como na aula e chame pelo navegador.",
  ],
  links: [
    { t: "AI SDK: documentação", u: "https://ai-sdk.dev/docs/introduction" },
    { t: "Next.js: Route Handlers", u: "https://nextjs.org/docs/app/getting-started/route-handlers-and-middleware" },
    { t: "GitHub Copilot: documentação", u: "https://docs.github.com/copilot" },
    { t: "Claude Code: documentação", u: "https://docs.anthropic.com/en/docs/claude-code/overview" },
    { t: "OWASP: Top 10 para aplicações com LLM", u: "https://genai.owasp.org/llm-top-10/" },
  ],
},

  ]
});
}
