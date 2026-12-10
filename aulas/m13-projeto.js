{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];
const BT = "`";   /* crase, para trechos de código que precisam dela */
const D = "${";   /* início de interpolação literal */

/* Mini Vitest para o laboratório de testes: CÓPIA EXATA do MINI_VITEST de aulas/m11-testes.js (cada módulo é carregado sozinho).
   O dev/vitest-real/conferir.mjs confere que as duas são iguais; mude lá e copie para cá. */
function MINI_VITEST() {
  const fila = [], prefixo = [];
  /* ganchos por describe, como no Vitest: o beforeEach de um describe só vale para os testes de dentro dele */
  let resultados = [], silencioso = false, rodando = null, raiz = { antes: [], depois: [], pai: null }, atual = raiz;
  class Falha extends Error {}
  const fmt = v => {
    try {
      if (typeof v === "function") return v._mock ? "mock" : "função";
      if (v instanceof Error) return "Error(" + JSON.stringify(v.message) + ")";
      if (v === undefined) return "undefined";
      return JSON.stringify(v);
    } catch (_) { return String(v); }
  };
  /* igualdade profunda como a do Vitest (dev/vitest-real/bateria.mjs compara caso a caso): toEqual ignora
     propriedades undefined e a classe; toStrictEqual (estrito) não ignora. Datas, regex, Map e Set pelo conteúdo. */
  const tipo = o => Object.prototype.toString.call(o);
  const igual = (a, b, estrito) => {
    if (Object.is(a, b)) return true;
    if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
    if (tipo(a) !== tipo(b)) return false;
    if (estrito && Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
    if (a instanceof Date) return Object.is(a.getTime(), b.getTime());
    if (a instanceof RegExp) return a.source === b.source && a.flags === b.flags;
    if (a instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && igual(v, b.get(k), estrito));
    if (a instanceof Set) return a.size === b.size && [...a].every(v => b.has(v) || [...b].some(w => igual(v, w, estrito)));
    if (Array.isArray(a) && a.length !== b.length) return false;
    const chaves = o => Object.keys(o).filter(k => estrito || o[k] !== undefined);
    const ka = chaves(a), kb = chaves(b);
    return ka.length === kb.length && ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && igual(a[k], b[k], estrito));
  };
  const casaErro = (erro, e) => {
    if (e == null) return true;
    const msg = erro && erro.message != null ? erro.message : String(erro);
    if (typeof e === "string") return msg.includes(e);
    if (e instanceof RegExp) return e.test(msg);
    if (typeof e === "function") return erro instanceof e;
    /* um objeto Error: o lançado tem de ser igual (mesmo nome, como TypeError, e mesma mensagem inteira) */
    if (e instanceof Error) return !!erro && erro.name === e.name && erro.message === e.message;
    return true;
  };
  const numero = (v, quem) => { if (typeof v !== "number" && typeof v !== "bigint") throw new Falha(quem + " precisa ser um número, recebeu " + fmt(v)); };
  const exigeMock = v => { if (!v || !v._mock) throw new Falha("o valor passado para expect não é um mock: crie com vi.fn()"); };
  function matchers(valor, neg) {
    const ok = (cond, msg, msgNeg) => { if (neg ? cond : !cond) throw new Falha(neg ? msgNeg : msg); };
    return {
      toBe: e => ok(Object.is(valor, e), "esperava " + fmt(e) + ", recebeu " + fmt(valor), "esperava algo diferente de " + fmt(e)),
      toEqual: e => ok(igual(valor, e), "esperava " + fmt(e) + ", recebeu " + fmt(valor), "esperava algo diferente de " + fmt(e)),
      toStrictEqual: e => ok(igual(valor, e, true), "esperava " + fmt(e) + ", recebeu " + fmt(valor) + " (toStrictEqual também compara a classe e as propriedades undefined)", "esperava algo diferente de " + fmt(e)),
      toBeTruthy: () => ok(!!valor, "esperava um valor verdadeiro, recebeu " + fmt(valor), "esperava um valor falso, recebeu " + fmt(valor)),
      toBeFalsy: () => ok(!valor, "esperava um valor falso, recebeu " + fmt(valor), "esperava um valor verdadeiro, recebeu " + fmt(valor)),
      toBeNull: () => ok(valor === null, "esperava null, recebeu " + fmt(valor), "esperava algo diferente de null"),
      toBeUndefined: () => ok(valor === undefined, "esperava undefined, recebeu " + fmt(valor), "esperava algo definido"),
      toBeDefined: () => ok(valor !== undefined, "esperava algo definido, recebeu undefined", "esperava undefined"),
      /* texto: contém o pedaço; array: tem o item com === (um objeto igual noutra referência não conta) */
      toContain: e => {
        if (valor == null || (typeof valor !== "string" && typeof valor[Symbol.iterator] !== "function")) throw new Falha("toContain precisa de um texto ou array, recebeu " + fmt(valor));
        ok(typeof valor === "string" ? valor.includes(e) : Array.from(valor).indexOf(e) !== -1, fmt(valor) + " não contém " + fmt(e) + (typeof e === "object" && e ? " (com objetos, use toContainEqual no Vitest)" : ""), fmt(valor) + " contém " + fmt(e));
      },
      toHaveLength: n => ok(valor != null && valor.length === n, "esperava tamanho " + n + ", recebeu " + (valor && valor.length), "esperava tamanho diferente de " + n),
      toBeGreaterThan: n => { numero(valor, "o valor"); numero(n, "o esperado"); ok(valor > n, "esperava " + fmt(valor) + " > " + n, "esperava " + fmt(valor) + " <= " + n); },
      toBeGreaterThanOrEqual: n => { numero(valor, "o valor"); numero(n, "o esperado"); ok(valor >= n, "esperava " + fmt(valor) + " >= " + n, "esperava " + fmt(valor) + " < " + n); },
      toBeLessThan: n => { numero(valor, "o valor"); numero(n, "o esperado"); ok(valor < n, "esperava " + fmt(valor) + " < " + n, "esperava " + fmt(valor) + " >= " + n); },
      toBeLessThanOrEqual: n => { numero(valor, "o valor"); numero(n, "o esperado"); ok(valor <= n, "esperava " + fmt(valor) + " <= " + n, "esperava " + fmt(valor) + " > " + n); },
      toMatch: re => {
        if (typeof valor !== "string") throw new Falha("toMatch precisa de um texto, recebeu " + fmt(valor));
        ok(typeof re === "string" ? valor.includes(re) : re.test(valor), fmt(valor) + " não casa com " + re, fmt(valor) + " casa com " + re);
      },
      toThrow: e => {
        if (typeof valor !== "function") throw new Falha("toThrow precisa receber uma função: expect(() => f(x)).toThrow()");
        let erro = null;
        try { valor(); } catch (x) { erro = x || new Error("erro"); }
        ok(erro !== null && casaErro(erro, e),
          erro === null ? "esperava que lançasse um erro, mas não lançou" : "lançou " + fmt(erro) + ", esperava " + fmt(e),
          "esperava que NÃO lançasse erro, mas lançou " + fmt(erro));
      },
      toHaveBeenCalled: () => { exigeMock(valor); ok(valor.mock.calls.length > 0, "esperava que o mock fosse chamado, mas não foi", "esperava que o mock NÃO fosse chamado"); },
      toHaveBeenCalledTimes: n => { exigeMock(valor); ok(valor.mock.calls.length === n, "esperava " + n + " chamada(s), houve " + valor.mock.calls.length, "esperava número de chamadas diferente de " + n); },
      toHaveBeenCalledWith: (...args) => { exigeMock(valor); ok(valor.mock.calls.some(c => igual(c, args)), "nenhuma chamada com " + fmt(args) + "; chamadas: " + fmt(valor.mock.calls), "houve chamada com " + fmt(args)); },
    };
  }
  window.expect = valor => {
    const m = matchers(valor, false);
    m.not = matchers(valor, true);
    m.rejects = {
      toThrow: async e => {
        let erro = null;
        try { await valor; } catch (x) { erro = x || new Error("erro"); }
        if (erro === null) throw new Falha("esperava que a promise fosse rejeitada, mas ela resolveu");
        if (!casaErro(erro, e)) throw new Falha("rejeitou com " + fmt(erro) + ", esperava " + fmt(e));
      },
    };
    m.resolves = new Proxy({}, { get: (_, nome) => async (...a) => matchers(await valor, false)[nome](...a) });
    return m;
  };
  const registra = (nome, ok, erro) => {
    resultados.push({ nome, ok, erro });
    if (!silencioso) console.log((ok ? "✓ " : "✗ ") + nome + (ok ? "" : "  →  " + erro));
  };
  async function rodar() {
    while (fila.length) {
      const c = fila.shift();
      const cadeia = [];
      for (let s = c.escopo; s; s = s.pai) cadeia.unshift(s);
      let erro = null;
      try {
        for (const s of cadeia) for (const f of s.antes) await f();
        await c.fn();
      } catch (e) { erro = e; }
      /* o afterEach roda mesmo quando o teste falha (de dentro para fora) */
      for (const s of cadeia.slice().reverse()) for (const f of s.depois) { try { await f(); } catch (e) { erro = erro || e; } }
      if (!erro) registra(c.nome, true);
      else registra(c.nome, false, erro instanceof Falha ? erro.message : (erro && erro.name ? erro.name + ": " + erro.message : String(erro)));
    }
    rodando = null;
    if (!silencioso) {
      const p = resultados.filter(r => r.ok).length;
      console.log("Resumo: " + p + " passou/passaram, " + (resultados.length - p) + " falhou/falharam");
    }
  }
  window.describe = (n, fn) => {
    prefixo.push(n); const fora = atual; atual = { antes: [], depois: [], pai: fora };
    try { fn(); } finally { prefixo.pop(); atual = fora; }
  };
  window.it = window.test = (n, fn) => {
    fila.push({ nome: prefixo.concat([n]).join(" › "), fn, escopo: atual });
    if (!rodando) rodando = new Promise(r => setTimeout(r, 0)).then(rodar);
  };
  window.beforeEach = fn => { atual.antes.push(fn); };
  window.afterEach = fn => { atual.depois.push(fn); };
  window.vi = {
    fn: impl => {
      /* mock.results guarda { type, value }, como no Vitest: type "return" ou "throw" */
      const f = function (...a) {
        f.mock.calls.push(a);
        let r;
        try { r = f._impl ? f._impl.apply(this, a) : undefined; } catch (e) { f.mock.results.push({ type: "throw", value: e }); throw e; }
        f.mock.results.push({ type: "return", value: r });
        return r;
      };
      f._mock = true;
      f._impl = impl;
      f.mock = { calls: [], results: [] };
      f.mockImplementation = i => { f._impl = i; return f; };
      f.mockReturnValue = v => { f._impl = () => v; return f; };
      f.mockResolvedValue = v => { f._impl = () => Promise.resolve(v); return f; };
      f.mockRejectedValue = v => { f._impl = () => Promise.reject(v); return f; };
      f.mockClear = () => { f.mock.calls = []; f.mock.results = []; return f; };
      return f;
    },
    spyOn: (obj, k) => {
      const orig = obj[k];
      const f = window.vi.fn((...a) => orig.apply(obj, a));
      f.mockRestore = () => { obj[k] = orig; };
      obj[k] = f;
      return f;
    },
  };
  window.__esperar = async () => {
    await new Promise(r => setTimeout(r, 0));
    while (rodando) await rodando;
    return resultados;
  };
  /* roda o código de testes do aluno de novo, trocando funções globais (ex.: por versões com bug) */
  window.__reexecutar = async (codigo, troca) => {
    await window.__esperar();
    const guardados = {};
    for (const k in troca) { guardados[k] = window[k]; window[k] = troca[k]; }
    const salvo = { resultados, raiz };
    resultados = []; raiz = atual = { antes: [], depois: [], pai: null }; silencioso = true; fila.length = 0;
    try { new Function(codigo)(); } catch (e) { resultados.push({ nome: "(código)", ok: false, erro: String(e) }); }
    await window.__esperar();
    const r = resultados;
    resultados = salvo.resultados; raiz = atual = salvo.raiz; silencioso = false;
    for (const k in troca) window[k] = guardados[k];
    return r;
  };
}
const RUNNER = "(" + MINI_VITEST.toString() + ")();\n";

/* banco do laboratório de SQL: o MESMO schema do app */
const SCHEMA_SQL = R`create table topicos (
  id serial primary key,
  usuario_id text not null,
  nome text not null,
  cor text not null default '#2563eb',
  meta_semanal_min integer not null default 120,
  criado_em timestamptz not null default now(),
  constraint topicos_usuario_nome_unq unique (usuario_id, nome)
);

create table sessoes (
  id serial primary key,
  usuario_id text not null,
  topico_id integer not null references topicos(id) on delete cascade,
  data date not null,
  minutos integer not null,
  anotacao text,
  criado_em timestamptz not null default now(),
  constraint sessoes_minutos_positivos check (minutos > 0)
);

create index sessoes_usuario_data_idx on sessoes (usuario_id, data);`;

const DADOS_SQL = R`
insert into topicos (usuario_id, nome, cor, meta_semanal_min) values
  ('demo', 'React',  '#0ea5e9', 180),
  ('demo', 'SQL',    '#f59e0b', 120),
  ('demo', 'Inglês', '#10b981', 150),
  ('demo', 'Docker', '#6366f1', 60),
  ('outro', 'React', '#ef4444', 100);

insert into sessoes (usuario_id, topico_id, data, minutos, anotacao) values
  ('demo', 1, '2026-12-08', 50, 'useOptimistic e Server Actions'),
  ('demo', 1, '2026-12-07', 40, 'Server Components'),
  ('demo', 2, '2026-12-07', 30, 'left join e group by'),
  ('demo', 3, '2026-12-08', 25, 'listening'),
  ('demo', 1, '2026-12-05', 60, 'semana passada'),
  ('demo', 4, '2026-12-03', 45, 'semana passada'),
  ('outro', 5, '2026-12-08', 999, 'de outro usuário');`;

M.push({
  id: "projeto",
  n: 13,
  t: "Projeto-guia: Diário de Estudos (full stack)",
  zona: "deploy",
  fase: 7,
  resumo: "Construa no seu PC, passo a passo, um app full stack completo: Next.js 16, TypeScript, Tailwind v4, shadcn/ui, Drizzle + PostgreSQL, Zod, Better Auth, testes com Vitest e Playwright, e deploy na Vercel com GitHub Actions.",
  aulas: [

/* ------------------------------------------------------------------ */
{
  id: "projeto-1",
  t: "Visão geral e arquitetura do Diário de Estudos",
  min: 25,
  zona: "render",
  body: R`
## O que você vai construir

Um app para registrar o que você estuda (inclusive este curso): o **Diário de Estudos**. Cada pessoa tem a própria conta, cria **tópicos** (React, SQL, Inglês...) com uma **meta semanal** em minutos, registra **sessões de estudo** (tópico, data, minutos, anotação) e acompanha o **progresso da semana** num painel.

É um projeto pequeno de propósito, mas com tudo o que um app real tem: banco de dados, validação, autenticação, dados por usuário, testes, CI e deploy. Ao final, você terá um endereço público para mostrar no portfólio.

>⏳ **Antes:** um projeto assim seria PHP + MySQL num servidor compartilhado: ‹index.php› misturando HTML e SQL, ‹$_SESSION› para login, FTP para publicar.
> **Hoje:** o mesmo raciocínio (página no servidor que consulta o banco e devolve HTML), só que com tipos de ponta a ponta, componentes, validação declarativa, migrations versionadas e deploy automático a cada push.

## As funcionalidades

- [ ] cadastro e login com e-mail e senha
- [ ] criar tópicos com cor e meta semanal
- [ ] registrar, editar e excluir sessões de estudo
- [ ] painel "Esta semana": minutos por tópico × meta, com barra de progresso
- [ ] lista das sessões recentes
- [ ] cada usuário só vê e altera os próprios dados
- [ ] testes unitários, de componente e ponta a ponta
- [ ] CI no GitHub e deploy na Vercel

## A stack e o papel de cada peça

| Peça | Papel | Módulo onde você estudou |
|---|---|---|
| **Next.js 16** (App Router) | rotas, Server Components, Server Actions | 9 |
| **TypeScript** | tipos do banco até a tela | 4 |
| **Tailwind CSS v4** + **shadcn/ui** | estilo e componentes acessíveis | 8 |
| **PostgreSQL** (Docker local; Neon em produção) | os dados | 10 |
| **Drizzle ORM** + drizzle-kit | schema em TypeScript, consultas tipadas, migrations | 10 |
| **Zod** | validação das entradas no servidor | 10 |
| **Better Auth** | cadastro, login, sessões | 10 |
| **Vitest** + **Testing Library** / **Playwright** | testes | 11 |
| **GitHub Actions** + **Vercel** | CI e deploy | 12 |

>💡 Se preferir, troque o Better Auth pelo **Auth.js** (o antigo NextAuth). O formato do projeto continua o mesmo: só muda o arquivo ‹lib/auth.ts› e a função que descobre o usuário logado.

## Arquitetura: quem fala com quem

~~~txt | fluxo de uma requisição
Navegador
  │  GET /            (HTML pronto, gerado no servidor)
  │  POST (Server Action: criarSessao, excluirSessao...)
  ▼
Next.js (Vercel)
  ├─ proxy.ts ........ sem cookie de sessão? redireciona para /entrar
  ├─ app/page.tsx .... Server Component: lê o usuário e consulta o banco
  ├─ app/actions.ts .. Server Actions: valida com Zod, grava com Drizzle
  └─ lib/auth.ts ..... Better Auth (cadastro, login, sessão)
  │
  ▼
PostgreSQL (Docker no PC / Neon em produção)
  user, session, account, verification   ← tabelas do Better Auth
  topicos, sessoes                       ← tabelas do app
~~~

Repare que **não existe uma API REST separada**. As páginas buscam dados direto do banco (no servidor) e os formulários chamam Server Actions. A única rota de API é a do Better Auth (‹/api/auth/...›), que ele mesmo implementa.

## O modelo de dados

| Tabela | Colunas principais | Observação |
|---|---|---|
| ‹user› | id, name, email | criada pelo Better Auth |
| ‹topicos› | id, usuario_id, nome, cor, meta_semanal_min | nome único por usuário |
| ‹sessoes› | id, usuario_id, topico_id, data, minutos, anotacao | minutos > 0; apagar o tópico apaga as sessões |

## A estrutura de pastas final

~~~txt | diario-estudos/
diario-estudos/
├─ app/
│  ├─ layout.tsx                 layout raiz (cabeçalho, fonte, metadata)
│  ├─ globals.css                Tailwind v4 + tema do shadcn
│  ├─ page.tsx                   painel: progresso, formulário, lista
│  ├─ loading.tsx / error.tsx    estados de carregamento e erro
│  ├─ actions.ts                 Server Actions (criar, editar, excluir)
│  ├─ topicos/page.tsx           gerenciar tópicos
│  ├─ sessoes/[id]/editar/page.tsx
│  ├─ entrar/page.tsx            login e cadastro
│  └─ api/auth/[...all]/route.ts rotas do Better Auth
├─ components/
│  ├─ ui/                        componentes do shadcn (button, card, input...)
│  ├─ cabecalho.tsx
│  ├─ progresso-topico.tsx
│  ├─ form-sessao.tsx
│  ├─ form-topico.tsx
│  ├─ lista-sessoes.tsx
│  └─ form-entrar.tsx
├─ db/
│  ├─ index.ts                   conexão (Drizzle + postgres.js)
│  ├─ schema.ts                  tabelas do app
│  ├─ auth-schema.ts             tabelas do Better Auth (geradas)
│  └─ seed.ts                    dados de exemplo
├─ drizzle/                      migrations SQL geradas
├─ lib/
│  ├─ formatar.ts  datas.ts  validacao.ts   (+ arquivos .test.ts)
│  ├─ consultas.ts               leituras do banco (server-only)
│  ├─ usuario.ts                 exigirUsuarioId()
│  ├─ auth.ts  auth-client.ts
├─ e2e/fluxo.spec.ts             teste ponta a ponta
├─ proxy.ts                      proteção das rotas
├─ docker-compose.yml  drizzle.config.ts  vitest.config.mts  playwright.config.ts
└─ .github/workflows/ci.yml
~~~

## Como seguir este módulo

Cada aula tem: a explicação, **blocos de código completos para colar** (o rótulo diz o caminho do arquivo), um **checklist "no seu computador"** e, quando dá para praticar no navegador, um **laboratório** com uma parte do app.

- Faça um **commit ao fim de cada aula** (ex.: ‹git commit -m "aula 4: banco e seed"›). Se algo der errado, você volta.
- Os nomes de arquivos, tabelas e funções são os mesmos em todas as aulas. Se você mudar um nome, mude em todos os lugares.
- As versões das bibliotecas andam rápido. Se um comando ou opção mudou, a documentação oficial (links em cada aula) é a referência.

## O conferidor

Os laboratórios do navegador corrigem sozinhos, mas o projeto de verdade fica no seu PC. Para saber se cada aula ficou pronta, use o **conferidor**: um arquivo só, sem dependências, que lê a pasta do projeto e diz, aula por aula, o que já está certo e o que falta. Ele não altera nem envia nada.

Depois de criar o projeto (aula 2), baixe-o para dentro da pasta ‹diario-estudos›:

~~~bash | no terminal, dentro da pasta do projeto
# Windows (PowerShell): use curl.exe, com o .exe
curl.exe -O https://viniciuscapeto.github.io/planta-web/ferramentas/conferir-next.mjs
# Mac e Linux
curl -O https://viniciuscapeto.github.io/planta-web/ferramentas/conferir-next.mjs
~~~

(Ou abra [o arquivo](https://viniciuscapeto.github.io/planta-web/ferramentas/conferir-next.mjs) no navegador e salve com Ctrl+S.) Para rodar:

~~~bash | conferindo
node conferir-next.mjs           # para na primeira aula pendente e diz o que falta
node conferir-next.mjs --tudo    # mostra as pendências de todas as aulas
node conferir-next.mjs --rodar   # também roda lint, typecheck, testes e build
~~~

Ao fim de cada aula, rode o conferidor antes do commit: a aula que você acabou de fazer deve aparecer com ✓. Os itens com **!** são avisos (não reprovam a aula).

**Sem terminal:** a página [Conferidor no navegador](ferramentas/conferir.html) faz as mesmas conferências (as regras são lidas do próprio ‹conferir-next.mjs›). Clique em "Escolher a pasta do projeto" e escolha a pasta ‹diario-estudos›. O navegador pede permissão para ler a pasta, e nada sai do seu computador. Ela também lê o ‹.git› (o que está commitado e se falta ‹git push›). Só o ‹--rodar› precisa do terminal. No Chrome e no Edge, o botão "Conferir de novo" relê a pasta sem precisar escolher outra vez.

>! Requisitos no PC: **Node 24 LTS**, **pnpm 10**, **Git**, **VS Code** e **Docker Desktop** (para o Postgres local). Sem Docker, você pode usar um banco gratuito no **Neon** desde o início: só troca a ‹DATABASE_URL›.
`,
  lab: {
    tipo: "ts",
    enun: R`Antes de qualquer tela, o modelo de dados. Escreva em TypeScript os tipos e as três regras da tabela da aula:

1. ‹type Topico›: ‹id› (number), ‹usuarioId› (string), ‹nome› (string), ‹cor› (string) e ‹metaSemanalMin› (number).
2. ‹type Sessao›: ‹id› (number), ‹usuarioId› (string), ‹topicoId› (number), ‹data› (string, ‹"AAAA-MM-DD"›), ‹minutos› (number) e ‹anotacao› **opcional** (string).
3. ‹nomeDisponivel(topicos, usuarioId, nome)›: ‹false› se **esse usuário** já tem um tópico com esse nome, ignorando maiúsculas e espaços nas pontas (‹" react "› bate com ‹"React"›). Outro usuário pode ter o mesmo nome.
4. ‹sessaoValida(s)›: ‹true› só se ‹minutos› for um **inteiro maior que 0**.
5. ‹excluirTopico(topicos, sessoes, topicoId)›: devolve ‹{ topicos, sessoes }› **novos**, sem o tópico e sem as sessões dele (o "apagar o tópico apaga as sessões" do banco). Não altere os arrays recebidos.`,
    arquivos: { ts: R`// TODO: os tipos do modelo de dados (veja a tabela "O modelo de dados")
type Topico = any;
type Sessao = any;

function nomeDisponivel(topicos: Topico[], usuarioId: string, nome: string): boolean {
  // TODO: nome único por usuário
  return true;
}

function sessaoValida(s: Omit<Sessao, "id">): boolean {
  // TODO: minutos > 0
  return true;
}

function excluirTopico(topicos: Topico[], sessoes: Sessao[], topicoId: number) {
  // TODO: apagar o tópico apaga as sessões dele
  return { topicos, sessoes };
}
` },
    sol: { ts: R`type Topico = {
  id: number;
  usuarioId: string;
  nome: string;
  cor: string;
  metaSemanalMin: number;
};

type Sessao = {
  id: number;
  usuarioId: string;
  topicoId: number;
  data: string;
  minutos: number;
  anotacao?: string;
};

function nomeDisponivel(topicos: Topico[], usuarioId: string, nome: string): boolean {
  const alvo = nome.trim().toLowerCase();
  return !topicos.some((t) => t.usuarioId === usuarioId && t.nome.trim().toLowerCase() === alvo);
}

function sessaoValida(s: Omit<Sessao, "id">): boolean {
  return Number.isInteger(s.minutos) && s.minutos > 0;
}

function excluirTopico(topicos: Topico[], sessoes: Sessao[], topicoId: number): { topicos: Topico[]; sessoes: Sessao[] } {
  return {
    topicos: topicos.filter((t) => t.id !== topicoId),
    sessoes: sessoes.filter((s) => s.topicoId !== topicoId),
  };
}
` },
    dica: R`Os tipos são objetos simples; o opcional é ‹anotacao?: string›. Em ‹nomeDisponivel›, compare ‹t.usuarioId === usuarioId› **e** ‹t.nome.trim().toLowerCase()› com o nome normalizado, dentro de um ‹some›. Em ‹sessaoValida›, ‹Number.isInteger(s.minutos) && s.minutos > 0›. Em ‹excluirTopico›, dois ‹filter›, que já devolvem arrays novos.`,
    tipos: [
      { d: "um tópico completo é aceito como ‹Topico›", codigo: R`const t: Topico = { id: 1, usuarioId: "ana", nome: "React", cor: "#61dafb", metaSemanalMin: 120 };`, espera: "ok" },
      { d: "sessão sem ‹anotacao› é aceita (ela é opcional)", codigo: R`const s: Sessao = { id: 1, usuarioId: "ana", topicoId: 1, data: "2026-12-07", minutos: 30 };`, espera: "ok" },
      { d: "‹minutos: \"30\"› é erro: minutos é number", codigo: R`const s: Sessao = { id: 1, usuarioId: "ana", topicoId: 1, data: "2026-12-07", minutos: "30" };`, espera: "erro", erroTS: 2322 },
      { d: "tópico sem ‹metaSemanalMin› é erro", codigo: R`const t: Topico = { id: 1, usuarioId: "ana", nome: "SQL", cor: "#000" };`, espera: "erro", erroTS: 2741 },
      { d: "‹excluirTopico(...).sessoes› é ‹Sessao[]›", codigo: R`const r = excluirTopico([], [], 1);
const ss: Sessao[] = r.sessoes;
const n: number = r.topicos.length;`, espera: "ok" },
      { d: "nenhum ‹any› escrito à mão", semAny: true },
    ],
    testes: [
      { d: "nomeDisponivel: nome único por usuário, ignorando maiúsculas e espaços", f: R`const ts = [{ id: 1, usuarioId: "ana", nome: "React", cor: "", metaSemanalMin: 60 }, { id: 2, usuarioId: "bia", nome: "SQL", cor: "", metaSemanalMin: 60 }];
if (nomeDisponivel(ts, "ana", " react ") !== false) return "A ana já tem React: ' react ' deveria dar false.";
if (nomeDisponivel(ts, "ana", "SQL") !== true) return "SQL é da bia: para a ana, deveria dar true.";
if (nomeDisponivel(ts, "bia", "React") !== true) return "React é da ana: para a bia, deveria dar true.";
return true;` },
      { d: "sessaoValida: minutos inteiro maior que 0", f: R`const base = { usuarioId: "ana", topicoId: 1, data: "2026-12-07" };
const casos = [[30, true], [0, false], [-5, false], [1.5, false]];
for (const [m, esp] of casos) if (sessaoValida({ ...base, minutos: m }) !== esp) return "Com minutos = " + m + ", esperava " + esp + ".";
return true;` },
      { d: "excluirTopico: tira o tópico e as sessões dele, sem alterar os originais", f: R`const ts = [{ id: 1, usuarioId: "ana", nome: "React", cor: "", metaSemanalMin: 60 }, { id: 2, usuarioId: "ana", nome: "SQL", cor: "", metaSemanalMin: 60 }];
const ss = [{ id: 10, usuarioId: "ana", topicoId: 1, data: "2026-12-07", minutos: 30 }, { id: 11, usuarioId: "ana", topicoId: 2, data: "2026-12-08", minutos: 20 }, { id: 12, usuarioId: "ana", topicoId: 1, data: "2026-12-09", minutos: 15 }];
const r = excluirTopico(ts, ss, 1);
if (!r || !Array.isArray(r.topicos) || !Array.isArray(r.sessoes)) return "Devolva { topicos, sessoes }.";
if (JSON.stringify(r.topicos.map(t => t.id)) !== "[2]") return "Sobrou o tópico errado: " + JSON.stringify(r.topicos.map(t => t.id));
if (JSON.stringify(r.sessoes.map(s => s.id)) !== "[11]") return "As sessões do tópico 1 deveriam sair; sobraram " + JSON.stringify(r.sessoes.map(s => s.id));
if (ts.length !== 2 || ss.length !== 3) return "Você alterou os arrays recebidos. Use filter, que cria arrays novos.";
return true;` },
    ],
  },
  quiz: [
    { p: "Neste projeto, como as páginas obtêm os dados do banco?", o: ["Chamando uma API REST separada com fetch", "Pelo navegador, conectando no Postgres", "Diretamente no servidor, em Server Components que usam o Drizzle", "Por GraphQL, numa camada separada no navegador"], c: 2, exp: "Server Components rodam no servidor e podem consultar o banco diretamente. Formulários chamam Server Actions. Não há API REST própria além da do Better Auth." },
    { p: "Para que serve a coluna usuario_id em topicos e sessoes?", o: ["Para ordenar os registros", "É exigida pelo Drizzle", "Para que cada usuário veja e altere só os próprios dados", "Para guardar quem criou a tabela"], c: 2, exp: "Toda consulta e alteração filtra pelo usuário logado. Isso é a autorização no nível dos dados." },
    { p: "O que acontece com as sessões quando um tópico é apagado?", o: ["Ficam órfãs no banco", "O banco impede apagar o tópico", "São apagadas junto (on delete cascade)", "Passam para um tópico chamado \"sem tópico\""], c: 2, exp: "A chave estrangeira ‹topico_id› tem ‹on delete cascade›: apagar o tópico remove as sessões dele." },
  ],
  pc: [
    "Confira as versões: ‹node -v› (24.x), ‹pnpm -v› (10.x), ‹git --version›, ‹docker --version›.",
    "Se faltar o pnpm: ‹npm install -g pnpm› (ou ‹corepack enable pnpm›).",
    "Crie uma conta no GitHub (se ainda não tiver) e uma na Vercel entrando com o GitHub.",
    "Separe uma pasta de projetos (ex.: ‹C:\\dev›) fora de pastas sincronizadas (OneDrive), que atrapalham o ‹node_modules›.",
  ],
  links: [
    { t: "Next.js: documentação", u: "https://nextjs.org/docs" },
    { t: "Drizzle ORM: documentação", u: "https://orm.drizzle.team/docs/overview" },
    { t: "Better Auth: documentação", u: "https://www.better-auth.com/docs/introduction" },
    { t: "Auth.js: documentação", u: "https://authjs.dev/" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "projeto-2",
  t: "Criar o projeto e subir no GitHub",
  min: 30,
  zona: "build",
  body: R`
## Criando o app

O ‹create-next-app› gera o esqueleto com TypeScript, ESLint, Tailwind e App Router já configurados.

~~~bash | no terminal, na sua pasta de projetos
pnpm create next-app@latest diario-estudos
~~~

Responda às perguntas assim (os nomes exatos podem variar entre versões; na dúvida, aceite o recomendado):

| Pergunta | Resposta |
|---|---|
| TypeScript? | **Sim** |
| Linter? | **ESLint** (ou Biome, se preferir) |
| Tailwind CSS? | **Sim** |
| Código dentro de ‹src/›? | **Não** (este guia usa as pastas na raiz) |
| App Router? | **Sim** |
| Alias de importação? | o padrão, ‹@/*› |

~~~bash | rodando pela primeira vez
cd diario-estudos
pnpm dev
~~~

Abra ‹http://localhost:3000›. A página inicial padrão do Next aparece. O servidor de desenvolvimento usa o **Turbopack** e atualiza a tela a cada arquivo salvo.

>⏳ **Antes:** criar um projeto era baixar o XAMPP, copiar uma pasta "modelo" de outro projeto e ajustar caminhos. Ou configurar Webpack + Babel à mão por uma tarde inteira.
> **Hoje:** um comando gera um projeto com compilador, servidor de desenvolvimento, lint, CSS e tipos funcionando, e com o Git já iniciado.

## O que foi criado

~~~txt | estrutura inicial
diario-estudos/
├─ app/
│  ├─ layout.tsx       layout raiz (html, body)
│  ├─ page.tsx         a rota "/"
│  └─ globals.css      @import "tailwindcss"
├─ public/             arquivos estáticos (imagens, favicon)
├─ eslint.config.mjs   ESLint 9 (flat config)
├─ next.config.ts
├─ package.json        scripts e dependências
├─ pnpm-lock.yaml      versões exatas (vai para o Git!)
├─ postcss.config.mjs  plugin do Tailwind
└─ tsconfig.json       inclui o alias "@/*"
~~~

Os scripts principais do ‹package.json›:

| Script | O que faz |
|---|---|
| ‹pnpm dev› | servidor de desenvolvimento |
| ‹pnpm build› | build de produção (o mesmo que roda no deploy) |
| ‹pnpm start› | roda o build de produção localmente |
| ‹pnpm lint› | ESLint |

>💡 Rode ‹pnpm build› de vez em quando, e não só ‹pnpm dev›. O build é mais rigoroso (checa tipos e pré-renderiza páginas), e é melhor descobrir um erro no seu PC do que no deploy.

## Ajustes iniciais

**1. Fixe o gerenciador de pacotes.** O campo ‹packageManager› diz ao CI e à Vercel qual pnpm usar:

~~~bash | no terminal
corepack use pnpm@latest
~~~

Isso grava algo como ‹"packageManager": "pnpm@10.x.x"› no ‹package.json›. (Se o ‹corepack› não estiver disponível, adicione o campo à mão com a versão de ‹pnpm -v›.)

**2. Script de verificação de tipos.** Adicione ao ‹package.json›:

~~~json | package.json (trecho de "scripts")
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "typecheck": "tsc --noEmit"
  }
}
~~~

(Mantenha o script ‹lint› que o create-next-app gerou, se for diferente.)

**3. Limpe a página inicial.** Substitua o conteúdo de ‹app/page.tsx› por algo mínimo, só para saber que é o seu app:

~~~tsx | app/page.tsx (provisório)
export default function Painel() {
  return (
    <div className="grid gap-2">
      <h1 className="text-2xl font-bold">Meu diário</h1>
      <p className="text-muted-foreground">Em construção.</p>
    </div>
  );
}
~~~

**4. Crie o .env.example** (documenta as variáveis que o projeto vai precisar; sem segredos):

~~~bash | .env.example
DATABASE_URL=postgres://diario:diario@localhost:5432/diario
BETTER_AUTH_SECRET=troque-por-um-segredo-com-32-caracteres-ou-mais
BETTER_AUTH_URL=http://localhost:3000
~~~

Confira que o ‹.gitignore› tem uma linha ‹.env*›. Se tiver, o ‹.env.example› também seria ignorado: adicione uma exceção logo abaixo:

~~~txt | .gitignore (trecho)
.env*
!.env.example
~~~

## Subindo no GitHub

O create-next-app já fez ‹git init› e um primeiro commit. Falta o repositório remoto:

1. No GitHub, clique em **New repository**, nome ‹diario-estudos›, **sem** README nem .gitignore (o projeto já tem).
2. No terminal:

~~~bash | conectando e enviando
git add .
git commit -m "aula 2: projeto criado"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/diario-estudos.git
git push -u origin main
~~~

Atualize a página do repositório: o código está lá. Daqui em diante, o ciclo é: alterar → ‹git add› → ‹git commit› → ‹git push›.

>! Antes do primeiro ‹git push›, rode ‹git status› e confira que **nenhum** ‹.env.local› aparece na lista. Segredo commitado é segredo vazado, mesmo que você apague depois.

## Configurando o editor

Extensões do VS Code que ajudam muito neste projeto:

- **ESLint** (mostra os avisos no código);
- **Tailwind CSS IntelliSense** (autocompleta classes);
- **Pretty TypeScript Errors** (erros de tipo legíveis);
- **Vitest** e **Playwright Test for VSCode** (para as aulas de testes).
`,
  lab: {
    tipo: "js",
    enun: R`Antes do primeiro ‹git push›, a pergunta que importa é: **qual arquivo vai para o GitHub?** Escreva ‹vaiProCommit(caminho, gitignore)›, que recebe um caminho como ‹"app/page.tsx"› e o texto do ‹.gitignore›, e devolve ‹true› se o arquivo vai para o commit ou ‹false› se é ignorado. Use as regras reais do Git (simplificadas):

1. linha vazia ou começando com ‹#› não conta;
2. padrão terminado em ‹/› (‹node_modules/›) casa se **alguma pasta** do caminho tem esse nome;
3. os outros padrões casam com o **nome do arquivo** (a parte depois da última ‹/›), e ‹*› vale qualquer sequência de caracteres (‹.env*› casa ‹.env›, ‹.env.local› e ‹.env.example›);
4. padrão com ‹!› na frente **desfaz**: o arquivo volta a ir para o commit;
5. vale o **último** padrão que casar. Se nenhum casar, o arquivo vai.

Depois guarde em ‹resultado› o que acontece com cada arquivo de ‹ARQUIVOS›, usando o ‹GITIGNORE› da aula.`,
    arquivos: { js: R`const GITIGNORE = [
  "# dependências e build",
  "node_modules/",
  ".next/",
  "",
  "# variáveis de ambiente",
  ".env*",
  "!.env.example",
  "*.log",
].join("\n");

const ARQUIVOS = ["app/page.tsx", ".env.local", ".env.example", "node_modules/react/index.js", ".next/server/app.js", "erro.log", "package.json"];

function vaiProCommit(caminho, gitignore) {
  // TODO: percorra as linhas; o último padrão que casar decide
  return true;
}

const resultado = Object.fromEntries(ARQUIVOS.map((a) => [a, vaiProCommit(a, GITIGNORE)]));
console.log(resultado);
` },
    sol: { js: R`const GITIGNORE = [
  "# dependências e build",
  "node_modules/",
  ".next/",
  "",
  "# variáveis de ambiente",
  ".env*",
  "!.env.example",
  "*.log",
].join("\n");

const ARQUIVOS = ["app/page.tsx", ".env.local", ".env.example", "node_modules/react/index.js", ".next/server/app.js", "erro.log", "package.json"];

function casaNome(padrao, nome) {
  const re = new RegExp("^" + padrao.split("*").map((p) => p.replace(/[.+?^$(){}|[\]\\]/g, "\\$&")).join(".*") + "$");
  return re.test(nome);
}

function vaiProCommit(caminho, gitignore) {
  const partes = caminho.split("/");
  const nome = partes[partes.length - 1];
  const pastas = partes.slice(0, -1);
  let ignorado = false;
  for (const bruta of gitignore.split("\n")) {
    const linha = bruta.trim();
    if (!linha || linha.startsWith("#")) continue;
    const nega = linha.startsWith("!");
    const padrao = nega ? linha.slice(1) : linha;
    const casa = padrao.endsWith("/") ? pastas.includes(padrao.slice(0, -1)) : casaNome(padrao, nome);
    if (casa) ignorado = !nega;
  }
  return !ignorado;
}

const resultado = Object.fromEntries(ARQUIVOS.map((a) => [a, vaiProCommit(a, GITIGNORE)]));
console.log(resultado);
` },
    dica: R`Separe o nome do arquivo (‹caminho.split("/").pop()›) das pastas. Para o ‹*›, monte uma expressão regular: escape os pontos e troque ‹*› por ‹.*›, com ‹^› e ‹$› nas pontas. Guarde ‹ignorado› numa variável e, a cada padrão que casar, faça ‹ignorado = !nega›: assim o último vence.`,
    testes: [
      { d: "o código do app vai: ‹app/page.tsx› e ‹package.json›", f: R`return (vaiProCommit("app/page.tsx", GITIGNORE) === true && vaiProCommit("package.json", GITIGNORE) === true) || "Arquivos que nenhum padrão casa vão para o commit (true).";` },
      { d: "segredo não vai: ‹.env.local› e ‹.env› são ignorados", f: R`return (vaiProCommit(".env.local", GITIGNORE) === false && vaiProCommit(".env", GITIGNORE) === false) || ".env* casa .env e .env.local: devolva false.";` },
      { d: "a exceção funciona: ‹.env.example› vai (o ‹!› desfaz)", f: R`return vaiProCommit(".env.example", GITIGNORE) === true || ".env.example casa .env*, mas o !.env.example vem depois e desfaz: devolva true.";` },
      { d: "pastas: nada dentro de ‹node_modules/› ou ‹.next/› vai", f: R`const r = [vaiProCommit("node_modules/react/index.js", GITIGNORE), vaiProCommit(".next/server/app.js", GITIGNORE), vaiProCommit("pacotes/node_modules/x.js", GITIGNORE)];
return r.every(x => x === false) || "Um padrão terminado em / casa qualquer pasta com esse nome no caminho. Veio " + JSON.stringify(r);` },
      { d: "o último padrão vence (‹!› antes do padrão não adianta)", f: R`const g = "!.env.example\n.env*";
return vaiProCommit(".env.example", g) === false || "Aqui o .env* vem depois do !.env.example, então ele vence: devolva false.";` },
      { d: "‹resultado› tem a resposta para cada arquivo de ‹ARQUIVOS›", f: R`const esp = { "app/page.tsx": true, ".env.local": false, ".env.example": true, "node_modules/react/index.js": false, ".next/server/app.js": false, "erro.log": false, "package.json": true };
return JSON.stringify(resultado) === JSON.stringify(esp) || "resultado deveria ser " + JSON.stringify(esp) + "; veio " + JSON.stringify(resultado);` },
    ],
  },
  quiz: [
    { p: "Por que o pnpm-lock.yaml deve ir para o Git?", o: ["Não deve, é um arquivo temporário", "Porque o GitHub exige", "Porque a Vercel só aceita projetos com lockfile do npm", "Porque guarda as versões exatas instaladas, garantindo o mesmo resultado no CI e no deploy"], c: 3, exp: "Com o lockfile, ‹pnpm install --frozen-lockfile› instala exatamente as mesmas versões em qualquer máquina." },
    { p: "Qual a diferença entre pnpm dev e pnpm build?", o: ["‹pnpm build› roda o app em produção; ‹pnpm dev› só compila", "dev é o servidor de desenvolvimento com atualização instantânea; build gera a versão de produção, com checagens mais rigorosas", "build só funciona na Vercel", "Nenhuma, são apelidos para o mesmo comando"], c: 1, exp: "O build checa tipos, pré-renderiza páginas e otimiza tudo. Rodá-lo localmente antecipa erros que apareceriam no deploy." },
    { p: "Para que serve o campo packageManager no package.json?", o: ["Escolher o nome do pacote", "Informar a versão do pnpm que o projeto usa, para CI e Vercel usarem a mesma", "Listar dependências", "Definir o script que roda no ‹pnpm dev›"], c: 1, exp: "Ferramentas como ‹pnpm/action-setup› e a Vercel leem esse campo para instalar a versão certa do gerenciador." },
  ],
  pc: [
    "Rode ‹pnpm create next-app@latest diario-estudos› com as respostas da tabela.",
    "Rode ‹pnpm dev› e abra ‹http://localhost:3000›.",
    "Rode ‹corepack use pnpm@latest› e adicione o script ‹typecheck›.",
    "Troque ‹app/page.tsx› pela versão provisória e crie ‹.env.example› (com a exceção no ‹.gitignore›).",
    "Rode ‹pnpm lint›, ‹pnpm typecheck› e ‹pnpm build›: tudo deve passar.",
    "Crie o repositório no GitHub e faça o ‹git push›.",
    "Baixe o conferidor para a pasta do projeto (‹curl.exe -O https://viniciuscapeto.github.io/planta-web/ferramentas/conferir-next.mjs›, veja a aula 1) e rode ‹node conferir-next.mjs›: **projeto-2** deve aparecer com ✓.",
  ],
  links: [
    { t: "Next.js: Installation", u: "https://nextjs.org/docs/app/getting-started/installation" },
    { t: "Next.js: Project structure", u: "https://nextjs.org/docs/app/getting-started/project-structure" },
    { t: "GitHub: criar um repositório", u: "https://docs.github.com/repositories/creating-and-managing-repositories/creating-a-new-repository" },
    { t: "pnpm: documentação", u: "https://pnpm.io/motivation" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "projeto-3",
  t: "Layout, Tailwind e componentes",
  min: 45,
  zona: "ui",
  body: R`
## Tailwind v4 já está ligado

O create-next-app configurou o Tailwind v4: o ‹app/globals.css› começa com ‹@import "tailwindcss";› e não existe ‹tailwind.config.js›. Personalizações vão no próprio CSS, com ‹@theme›.

## Instalando o shadcn/ui

O **shadcn/ui** não é uma biblioteca instalada como dependência: ele **copia** o código de cada componente para ‹components/ui/›, e o código passa a ser seu. Por baixo, usa primitivas acessíveis (foco, teclado, ARIA) e Tailwind.

~~~bash | no terminal do projeto
pnpm dlx shadcn@latest init
pnpm dlx shadcn@latest add button card input label textarea
~~~

O ‹init› pergunta a cor base (escolha a que quiser), cria ‹components.json›, ‹lib/utils.ts› (a função ‹cn› que junta classes) e acrescenta ao ‹globals.css› as **variáveis de tema** (‹--background›, ‹--primary›, ‹--muted›...) e o modo escuro. Por isso você vai ver classes como ‹bg-background›, ‹text-muted-foreground› e ‹bg-muted› neste projeto: elas vêm do tema do shadcn.

>⏳ **Antes:** Bootstrap inteiro via CDN, sobrescrito por um ‹estilo.css› de 3 mil linhas cheio de ‹!important›. Componentes de UI eram plugins jQuery com HTML pouco acessível.
> **Hoje:** utilitários do Tailwind direto no JSX, tema em variáveis CSS e componentes acessíveis cujo código fica no seu projeto para você ajustar.

## Funções de formatação (lógica pura)

Antes dos componentes, duas funções que serão usadas em várias telas. Funções puras assim são fáceis de testar (aula 8).

~~~ts | lib/formatar.ts
export function formatarDuracao(minutos: number): string {
  if (!Number.isInteger(minutos) || minutos < 0) {
    throw new Error("Duração inválida: " + minutos);
  }
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h === 0) return m + "min";
  if (m === 0) return h + "h";
  return h + "h " + m + "min";
}

/** "2026-12-08" -> "08/12/2026" */
export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.split("-");
  return dia + "/" + mes + "/" + ano;
}
~~~

## O layout raiz e o cabeçalho

~~~tsx | app/layout.tsx
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Cabecalho } from "@/components/cabecalho";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });

export const metadata: Metadata = {
  title: { default: "Diário de Estudos", template: "%s | Diário de Estudos" },
  description: "Registre suas sessões de estudo e acompanhe seu progresso por tópico.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={geist.variable + " min-h-dvh bg-background font-sans text-foreground antialiased"}>
        <Cabecalho />
        <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
~~~

~~~tsx | components/cabecalho.tsx
import Link from "next/link";

export function Cabecalho() {
  return (
    <header className="border-b">
      <nav className="mx-auto flex max-w-4xl items-center gap-6 px-4 py-3" aria-label="Principal">
        <Link href="/" className="font-semibold">Diário de Estudos</Link>
        <Link href="/topicos" className="text-sm text-muted-foreground hover:text-foreground">Tópicos</Link>
        {/* na aula 7: e-mail do usuário e botão Sair */}
      </nav>
    </header>
  );
}
~~~

Para a fonte funcionar nas classes ‹font-sans›, ligue a variável no tema. Acrescente ao final do ‹app/globals.css› (se o shadcn já tiver criado um bloco ‹@theme inline› com ‹--font-sans›, ajuste lá em vez de duplicar):

~~~css | app/globals.css (acréscimo)
@theme inline {
  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
}
~~~

## O cartão de progresso

O componente central do painel: nome do tópico, "1h 30min de 3h", uma barra de progresso **acessível** (‹role="progressbar"› com ‹aria-valuenow›) e o aviso "Meta batida!".

~~~tsx | components/progresso-topico.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatarDuracao } from "@/lib/formatar";

type Props = { nome: string; cor: string; total: number; meta: number };

export function ProgressoTopico({ nome, cor, total, meta }: Props) {
  const pct = meta > 0 ? Math.min(100, Math.round((total / meta) * 100)) : 0;
  const batida = total >= meta;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="size-3 rounded-full" style={{ backgroundColor: cor }} aria-hidden="true" />
          {nome}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-2">
        <p className="text-sm text-muted-foreground">
          {formatarDuracao(total)} de {formatarDuracao(meta)}
        </p>
        <div
          role="progressbar"
          aria-label={"Progresso em " + nome}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className="h-2 overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full transition-all" style={{ width: pct + "%", backgroundColor: cor }} />
        </div>
        {batida && <p className="text-sm font-medium text-emerald-600">Meta batida!</p>}
      </CardContent>
    </Card>
  );
}
~~~

Repare: este componente **não** tem ‹"use client"›. Ele não usa estado nem eventos, então é um Server Component e não envia JavaScript nenhum para o navegador. A cor de cada tópico vem do banco, por isso vai em ‹style› (classes do Tailwind precisam existir no código no momento do build; valores dinâmicos vão em ‹style›).

## Testando o visual com dados fixos

Enquanto o banco não existe (aula 4), use dados fixos para ver o layout:

~~~tsx | app/page.tsx (provisório, com dados fixos)
import { ProgressoTopico } from "@/components/progresso-topico";

const exemplo = [
  { id: 1, nome: "React", cor: "#0ea5e9", total: 90, meta: 180 },
  { id: 2, nome: "SQL", cor: "#f59e0b", total: 200, meta: 120 },
  { id: 3, nome: "Inglês", cor: "#10b981", total: 0, meta: 150 },
];

export default function Painel() {
  return (
    <div className="grid gap-8">
      <h1 className="text-2xl font-bold">Meu diário</h1>
      <section aria-labelledby="titulo-semana">
        <h2 id="titulo-semana" className="mb-4 text-lg font-semibold">Esta semana</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exemplo.map((t) => (
            <ProgressoTopico key={t.id} nome={t.nome} cor={t.cor} total={t.total} meta={t.meta} />
          ))}
        </div>
      </section>
    </div>
  );
}
~~~

>💡 Redimensione a janela: com ‹sm:grid-cols-2 lg:grid-cols-3›, os cartões ficam em 1, 2 ou 3 colunas conforme a largura. É o *mobile first* do Tailwind: a classe sem prefixo vale para todas as telas, e ‹sm:›/‹lg:› a partir de cada largura.

## Laboratório

No laboratório você escreve o ‹ProgressoTopico› em React puro (sem Tailwind nem shadcn, que não rodam aqui). A lógica e a acessibilidade são as mesmas do arquivo do projeto.
`,
  lab: {
    tipo: "react",
    enun: R`Complete o componente ‹ProgressoTopico({ nome, cor, total, meta })›. A função ‹formatarDuracao› já está no arquivo. Para cada tópico, o componente deve renderizar:

1. um ‹h3› com o nome;
2. um parágrafo com o texto **"‹duração total› de ‹duração da meta›"**, usando ‹formatarDuracao› (ex.: "1h 30min de 3h");
3. uma barra com ‹role="progressbar"›, ‹aria-valuemin={0}›, ‹aria-valuemax={100}› e ‹aria-valuenow› igual ao percentual **arredondado e limitado a 100**;
4. dentro da barra, um ‹div› cuja largura (‹style={{ width: pct + "%" }}›) é o percentual;
5. o texto **"Meta batida!"** só quando ‹total >= meta›.

O ‹App› já renderiza três tópicos: React (90 de 180), SQL (200 de 120) e Inglês (0 de 150).`,
    arquivos: {
      jsx: R`function formatarDuracao(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h === 0) return m + "min";
  if (m === 0) return h + "h";
  return h + "h " + m + "min";
}

function ProgressoTopico({ nome, cor, total, meta }) {
  // TODO: calcule o percentual (arredondado, no máximo 100)
  // TODO: h3, texto "X de Y", barra com role="progressbar" e "Meta batida!"
  return (
    <article className="card">
      <p>{nome}</p>
    </article>
  );
}

const dados = [
  { nome: "React", cor: "#0ea5e9", total: 90, meta: 180 },
  { nome: "SQL", cor: "#f59e0b", total: 200, meta: 120 },
  { nome: "Inglês", cor: "#10b981", total: 0, meta: 150 },
];

export default function App() {
  return (
    <section className="grade">
      {dados.map(d => <ProgressoTopico key={d.nome} {...d} />)}
    </section>
  );
}
`,
      css: R`.grade { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
.card { border: 1px solid #d5dbe3; border-radius: 10px; padding: 12px; }
.card h3 { margin: 0 0 6px; font-size: 1rem; }
.card p { margin: 4px 0; font-size: .9rem; color: #475569; }
.barra { height: 8px; background: #e2e8f0; border-radius: 99px; overflow: hidden; }
.barra > div { height: 100%; border-radius: 99px; }
.ok { color: #059669 !important; font-weight: 600; }
`,
    },
    sol: {
      jsx: R`function formatarDuracao(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h === 0) return m + "min";
  if (m === 0) return h + "h";
  return h + "h " + m + "min";
}

function ProgressoTopico({ nome, cor, total, meta }) {
  const pct = meta > 0 ? Math.min(100, Math.round((total / meta) * 100)) : 0;
  const batida = total >= meta;
  return (
    <article className="card">
      <h3>{nome}</h3>
      <p>{formatarDuracao(total)} de {formatarDuracao(meta)}</p>
      <div
        className="barra"
        role="progressbar"
        aria-label={"Progresso em " + nome}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <div style={{ width: pct + "%", backgroundColor: cor }} />
      </div>
      {batida && <p className="ok">Meta batida!</p>}
    </article>
  );
}

const dados = [
  { nome: "React", cor: "#0ea5e9", total: 90, meta: 180 },
  { nome: "SQL", cor: "#f59e0b", total: 200, meta: 120 },
  { nome: "Inglês", cor: "#10b981", total: 0, meta: 150 },
];

export default function App() {
  return (
    <section className="grade">
      {dados.map(d => <ProgressoTopico key={d.nome} {...d} />)}
    </section>
  );
}
`,
      css: R`.grade { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
.card { border: 1px solid #d5dbe3; border-radius: 10px; padding: 12px; }
.card h3 { margin: 0 0 6px; font-size: 1rem; }
.card p { margin: 4px 0; font-size: .9rem; color: #475569; }
.barra { height: 8px; background: #e2e8f0; border-radius: 99px; overflow: hidden; }
.barra > div { height: 100%; border-radius: 99px; }
.ok { color: #059669 !important; font-weight: 600; }
`,
    },
    dica: R`‹const pct = Math.min(100, Math.round((total / meta) * 100));›. Para o texto: ‹<p>{formatarDuracao(total)} de {formatarDuracao(meta)}</p>›. Para o aviso: ‹{total >= meta && <p>Meta batida!</p>}›.`,
    testes: [
      { d: "Um h3 com o nome de cada tópico", f: R`const hs = t.$$("h3").map(h => h.textContent.trim()); return ["React", "SQL", "Inglês"].every(n => hs.includes(n)) || "Encontrei estes h3: " + JSON.stringify(hs)` },
      { d: "Textos \"X de Y\" com formatarDuracao", f: R`const txt = t.text("body"); const falta = ["1h 30min de 3h", "3h 20min de 2h", "0min de 2h 30min"].filter(s => !txt.includes(s)); return falta.length === 0 || "Não encontrei: " + falta.join(" | ")` },
      { d: "Barras com role=progressbar e aria-valuenow 50, 100 e 0", f: R`const pb = t.$$('[role="progressbar"]'); if (pb.length !== 3) return "Esperava 3 elementos com role=progressbar, achei " + pb.length + "."; const v = pb.map(p => p.getAttribute("aria-valuenow")); if (v.join(",") !== "50,100,0") return "aria-valuenow esperados 50,100,0; vieram " + v.join(","); return pb.every(p => p.getAttribute("aria-valuemin") === "0" && p.getAttribute("aria-valuemax") === "100") || "Faltam aria-valuemin=0 e aria-valuemax=100."` },
      { d: "A barra interna tem a largura do percentual", f: R`const w = t.$$('[role="progressbar"]').map(p => p.firstElementChild ? p.firstElementChild.style.width : "(sem div interna)"); return w.join(",") === "50%,100%,0%" || "Larguras: " + w.join(", ") + " (esperava 50%, 100%, 0%)."` },
      { d: "\"Meta batida!\" só no tópico SQL", f: R`const cards = t.$$("h3").map(h => h.parentElement); const com = cards.filter(c => /Meta batida!/.test(c.textContent)).map(c => c.querySelector("h3").textContent.trim()); return com.join(",") === "SQL" || "Meta batida! apareceu em: " + (com.join(", ") || "nenhum")` },
    ],
  },
  quiz: [
    { p: "Por que o ProgressoTopico não precisa de \"use client\"?", o: ["Porque usa Tailwind", "Porque não tem estado nem eventos: pode ser Server Component e não envia JS ao navegador", "Porque está na pasta components", "Porque é importado só por páginas"], c: 1, exp: "Só componentes interativos (estado, efeitos, eventos) precisam de ‹\"use client\"›. Os demais renderizam no servidor." },
    { p: "Por que a cor do tópico vai em style e não numa classe do Tailwind?", o: ["Por gosto", "O valor vem do banco em tempo de execução; classes do Tailwind precisam existir no código no build", "O Tailwind não suporta cores", "Porque style é mais rápido que classes"], c: 1, exp: "O Tailwind gera o CSS das classes que encontra no código-fonte. Uma classe montada com um valor do banco não existe no build." },
    { p: "Como o shadcn/ui é distribuído?", o: ["Como pacote npm fechado", "Por CDN", "O CLI copia o código dos componentes para o seu projeto", "Como componentes Web carregados em iframe"], c: 2, exp: "Os componentes ficam em ‹components/ui/› e você pode editá-los livremente." },
  ],
  pc: [
    "Rode ‹pnpm dlx shadcn@latest init› e ‹pnpm dlx shadcn@latest add button card input label textarea›.",
    "Crie ‹lib/formatar.ts›, ‹components/cabecalho.tsx› e ‹components/progresso-topico.tsx›.",
    "Atualize ‹app/layout.tsx› e o ‹app/globals.css›; use a versão provisória de ‹app/page.tsx› com dados fixos.",
    "Abra no navegador, teste em várias larguras e navegue com Tab pelo cabeçalho.",
    "Commit: ‹git commit -am \"aula 3: layout e componentes\"› (use ‹git add .› antes, para os arquivos novos) e ‹git push›.",
    "Rode ‹node conferir-next.mjs›: tudo até **projeto-3** deve aparecer com ✓.",
  ],
  links: [
    { t: "shadcn/ui: instalação no Next.js", u: "https://ui.shadcn.com/docs/installation/next" },
    { t: "Tailwind CSS: tema (@theme)", u: "https://tailwindcss.com/docs/theme" },
    { t: "Next.js: Layouts and Pages", u: "https://nextjs.org/docs/app/getting-started/layouts-and-pages" },
    { t: "Next.js: Fonts", u: "https://nextjs.org/docs/app/getting-started/fonts" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "projeto-4",
  t: "Banco: schema Drizzle, migrations e seed",
  min: 50,
  zona: "orm",
  body: R`
## Subindo o Postgres com Docker

~~~txt | docker-compose.yml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: diario
      POSTGRES_PASSWORD: diario
      POSTGRES_DB: diario
    ports:
      - "5432:5432"
    volumes:
      - dados:/var/lib/postgresql/data

volumes:
  dados:
~~~

~~~bash | no terminal
docker compose up -d
~~~

Crie o ‹.env.local› (ele **não** vai para o Git):

~~~bash | .env.local
DATABASE_URL=postgres://diario:diario@localhost:5432/diario
~~~

>💡 Sem Docker? Crie um projeto gratuito no **Neon** (neon.tech), copie a *connection string* e use-a como ‹DATABASE_URL›. Todo o resto do guia é igual.

## Instalando o Drizzle

~~~bash | dependências
pnpm add drizzle-orm postgres
pnpm add -D drizzle-kit tsx dotenv
~~~

- ‹drizzle-orm›: o ORM (consultas tipadas);
- ‹postgres›: o driver (postgres.js) que fala com o banco;
- ‹drizzle-kit›: a ferramenta de migrations;
- ‹tsx›: roda arquivos TypeScript direto (para o seed); ‹dotenv›: lê o ‹.env.local› no config do drizzle-kit.

>⏳ **Antes:** um arquivo ‹banco.sql› que cada desenvolvedor rodava à mão, e um ‹ALTER TABLE› executado direto em produção numa sexta à noite. Ninguém sabia qual versão do schema estava em cada ambiente.
> **Hoje:** o schema é **código TypeScript**. O drizzle-kit compara o schema com as migrations existentes e gera o SQL da diferença; as migrations ficam no Git e são aplicadas na mesma ordem em todo ambiente.

## O schema

~~~ts | db/schema.ts
import { sql } from "drizzle-orm";
import { check, date, index, integer, pgTable, serial, text, timestamp, unique } from "drizzle-orm/pg-core";

export const topicos = pgTable(
  "topicos",
  {
    id: serial("id").primaryKey(),
    usuarioId: text("usuario_id").notNull(), // na aula 7 vira referência para user.id
    nome: text("nome").notNull(),
    cor: text("cor").notNull().default("#2563eb"),
    metaSemanalMin: integer("meta_semanal_min").notNull().default(120),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique("topicos_usuario_nome_unq").on(t.usuarioId, t.nome)],
);

export const sessoes = pgTable(
  "sessoes",
  {
    id: serial("id").primaryKey(),
    usuarioId: text("usuario_id").notNull(),
    topicoId: integer("topico_id")
      .notNull()
      .references(() => topicos.id, { onDelete: "cascade" }),
    data: date("data").notNull(), // string "AAAA-MM-DD"
    minutos: integer("minutos").notNull(),
    anotacao: text("anotacao"),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("sessoes_usuario_data_idx").on(t.usuarioId, t.data),
    check("sessoes_minutos_positivos", sql${BT}${D}t.minutos} > 0${BT}),
  ],
);

export type Topico = typeof topicos.$inferSelect;
export type Sessao = typeof sessoes.$inferSelect;
~~~

Os nomes em TypeScript são *camelCase* (‹usuarioId›) e no banco *snake_case* (‹usuario_id›): o primeiro argumento de cada coluna é o nome real no Postgres. Os tipos ‹Topico› e ‹Sessao› saem do schema automaticamente: mudou uma coluna, o TypeScript aponta todo lugar afetado.

## A conexão

~~~ts | db/index.ts
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Em desenvolvimento, o Next recarrega módulos a cada alteração.
// Guardar o cliente no globalThis evita abrir uma conexão nova a cada reload.
const global = globalThis as unknown as { pg?: ReturnType<typeof postgres> };

const client = global.pg ?? postgres(process.env.DATABASE_URL!, { prepare: false });
if (process.env.NODE_ENV !== "production") global.pg = client;

export const db = drizzle({ client, schema });
~~~

## Configuração e scripts do drizzle-kit

~~~ts | drizzle.config.ts
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env.local" });

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
~~~

~~~json | package.json (acrescente em "scripts")
{
  "scripts": {
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:studio": "drizzle-kit studio",
    "db:seed": "tsx --env-file=.env.local db/seed.ts"
  }
}
~~~

~~~bash | gerar e aplicar a primeira migration
pnpm db:generate     # cria drizzle/0000_xxx.sql a partir do schema
pnpm db:migrate      # aplica no banco da DATABASE_URL
pnpm db:studio       # abre um visualizador do banco no navegador
~~~

Abra o arquivo SQL gerado em ‹drizzle/›: é SQL comum, legível. Leia antes de aplicar, sempre. A regra de ouro: **nunca edite uma migration já aplicada**; para mudar algo, altere o schema e gere uma nova.

## Seed: dados de exemplo

~~~ts | db/seed.ts
import { eq } from "drizzle-orm";
import { db } from "./index";
import { sessoes, topicos } from "./schema";

const USUARIO = "demo"; // na aula 7 vira o id de um usuário real

function diasAtras(n: number) {
  return new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);
}

async function main() {
  // apaga os tópicos do usuário (as sessões vão junto, por causa do cascade)
  await db.delete(topicos).where(eq(topicos.usuarioId, USUARIO));

  const [react, sqlT, ingles] = await db
    .insert(topicos)
    .values([
      { usuarioId: USUARIO, nome: "React", cor: "#0ea5e9", metaSemanalMin: 180 },
      { usuarioId: USUARIO, nome: "SQL", cor: "#f59e0b", metaSemanalMin: 120 },
      { usuarioId: USUARIO, nome: "Inglês", cor: "#10b981", metaSemanalMin: 150 },
    ])
    .returning();

  await db.insert(sessoes).values([
    { usuarioId: USUARIO, topicoId: react.id, data: diasAtras(0), minutos: 50, anotacao: "Server Actions" },
    { usuarioId: USUARIO, topicoId: react.id, data: diasAtras(1), minutos: 40, anotacao: "Server Components" },
    { usuarioId: USUARIO, topicoId: sqlT.id, data: diasAtras(1), minutos: 30, anotacao: "left join e group by" },
    { usuarioId: USUARIO, topicoId: ingles.id, data: diasAtras(2), minutos: 25, anotacao: "listening" },
  ]);

  const total = await db.select().from(sessoes).where(eq(sessoes.usuarioId, USUARIO));
  console.log("Seed concluído: " + total.length + " sessões.");
  process.exit(0);
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
~~~

~~~bash | rodar o seed
pnpm db:seed
~~~

## O SQL que o Drizzle gera, para você mexer

O bloco abaixo cria **as mesmas tabelas** no Postgres do navegador. Aperte Rodar e experimente: insira uma sessão com ‹minutos = 0› e veja o ‹check› recusar; apague um tópico e veja as sessões irem junto.

~~~live sql | o schema do Diário em SQL
${SCHEMA_SQL}

insert into topicos (usuario_id, nome, meta_semanal_min) values ('demo', 'React', 180);
insert into sessoes (usuario_id, topico_id, data, minutos) values ('demo', 1, '2026-12-08', 50);

select s.data, t.nome, s.minutos
from sessoes s
join topicos t on t.id = s.topico_id
where s.usuario_id = 'demo';
~~~

## A consulta do painel

O painel precisa, para cada tópico do usuário, do **total de minutos desde segunda-feira**, incluindo tópicos sem nenhuma sessão na semana (total 0). Isso pede um ‹LEFT JOIN› com o filtro de data **dentro do ‹ON›**. Se o filtro de data ficar no ‹WHERE›, os tópicos sem sessão desaparecem do resultado, porque as colunas de ‹sessoes› viram ‹NULL› e não passam no filtro. É a armadilha mais comum de SQL em painéis.

Na aula 5 essa mesma consulta será escrita com o Drizzle. Antes, pratique em SQL no laboratório.
`,
  lab: {
    tipo: "sql",
    enun: R`O banco já tem as tabelas do Diário (‹topicos› e ‹sessoes›, iguais ao bloco da aula) com dados de dois usuários: ‹'demo'› e ‹'outro'›. A semana atual começa na segunda-feira **2026-12-07**.

Escreva a consulta do painel para o usuário ‹'demo'›. Colunas, nesta ordem e com estes nomes:

| coluna | conteúdo |
|---|---|
| ‹nome› | nome do tópico |
| ‹meta› | ‹meta_semanal_min› |
| ‹total› | soma dos minutos com ‹data >= '2026-12-07'›, **0** quando não houver sessão (use ‹coalesce(sum(...), 0)::int›) |

Regras: todos os tópicos de ‹'demo'› devem aparecer (inclusive os sem sessão na semana), nada de ‹'outro'›, ordenado por ‹nome›.`,
    setup: SCHEMA_SQL + DADOS_SQL,
    arquivos: { sql: R`-- Painel "Esta semana" do usuário demo
-- (tem um problema: falta um tópico no resultado. Descubra qual e por quê.)
select t.nome, t.meta_semanal_min as meta, sum(s.minutos) as total
from topicos t
left join sessoes s on s.topico_id = t.id
where t.usuario_id = 'demo'
  and s.data >= '2026-12-07'
group by t.id
order by t.nome;
` },
    sol: { sql: R`select t.nome,
       t.meta_semanal_min as meta,
       coalesce(sum(s.minutos), 0)::int as total
from topicos t
left join sessoes s
       on s.topico_id = t.id
      and s.data >= '2026-12-07'
where t.usuario_id = 'demo'
group by t.id
order by t.nome;
` },
    dica: R`Troque ‹join› por ‹left join› e coloque a condição de data **no ‹on›**: ‹left join sessoes s on s.topico_id = t.id and s.data >= '2026-12-07'›. Depois, ‹coalesce(sum(s.minutos), 0)::int as total›.`,
    testes: [
      { d: "Colunas nome, meta e total", f: R`const r = t.results.at(-1); if (!r || !r.fields) return "A última instrução deve ser o select."; const c = r.fields.map(f => f.name).join(","); return c === "nome,meta,total" || "Colunas: " + c + " (esperava nome,meta,total)"` },
      { d: "Os 4 tópicos de demo aparecem (inclusive Docker, sem sessão na semana)", f: R`const r = t.results.at(-1); const n = r.rows.map(x => x.nome); if (n.length !== 4) return "Vieram " + n.length + " linhas: " + n.join(", ") + ". Use left join com a data no on."; return n.includes("Docker") || "Docker não apareceu."` },
      { d: "Totais só da semana atual e só do usuário demo", f: R`const r = t.results.at(-1); const m = {}; r.rows.forEach(x => m[x.nome] = Number(x.total)); const esp = { Docker: 0, "Inglês": 25, React: 90, SQL: 30 }; const errados = Object.keys(esp).filter(k => m[k] !== esp[k]); return errados.length === 0 || "Totais esperados: Docker 0, Inglês 25, React 90, SQL 30. Vieram: " + JSON.stringify(m)` },
      { d: "Ordenado por nome", f: R`const n = t.results.at(-1).rows.map(x => x.nome); return n.join(",") === "Docker,Inglês,React,SQL" || "Ordem: " + n.join(", ")` },
    ],
  },
  quiz: [
    { p: "O que o comando drizzle-kit generate faz?", o: ["Aplica o schema direto no banco, sem arquivos", "Compara o schema TypeScript com as migrations existentes e gera um novo arquivo SQL com a diferença", "Apaga e recria o banco", "Gera os tipos TypeScript a partir do banco"], c: 1, exp: "As migrations geradas ficam em ‹drizzle/› e vão para o Git. O ‹migrate› aplica na ordem, registrando quais já rodaram." },
    { p: "Num LEFT JOIN, por que o filtro de data das sessões vai no ON e não no WHERE?", o: ["Por desempenho apenas", "O Postgres não aceita no WHERE", "Porque no ON a consulta não precisa de índice", "No WHERE, as linhas de tópicos sem sessão (colunas NULL) seriam descartadas, sumindo do painel"], c: 3, exp: "No ‹ON›, o filtro só decide quais sessões se juntam; o tópico continua no resultado com total 0." },
    { p: "Uma migration já aplicada em produção precisa mudar. O que fazer?", o: ["Alterar o schema e gerar uma nova migration", "Editar o arquivo SQL dela", "Rodar o SQL na mão em produção", "Apagar a migration antiga e gerar tudo de novo"], c: 0, exp: "Migrations aplicadas são histórico. Mudanças viram novas migrations, aplicadas em todos os ambientes na mesma ordem." },
  ],
  pc: [
    "Crie ‹docker-compose.yml› e rode ‹docker compose up -d› (ou crie um banco no Neon).",
    "Crie ‹.env.local› com a ‹DATABASE_URL› e confira que ele não aparece no ‹git status›.",
    "Instale as dependências e crie ‹db/schema.ts›, ‹db/index.ts›, ‹drizzle.config.ts› e ‹db/seed.ts›.",
    "Adicione os scripts ‹db:*› e rode ‹pnpm db:generate›, leia o SQL gerado e rode ‹pnpm db:migrate›.",
    "Rode ‹pnpm db:seed› e confira os dados com ‹pnpm db:studio›.",
    "Commit e push (inclusive a pasta ‹drizzle/› com as migrations).",
    "Rode ‹node conferir-next.mjs›: tudo até **projeto-4** deve aparecer com ✓.",
  ],
  links: [
    { t: "Drizzle: Get started com PostgreSQL", u: "https://orm.drizzle.team/docs/get-started/postgresql-new" },
    { t: "Drizzle: schema (tabelas, índices, constraints)", u: "https://orm.drizzle.team/docs/indexes-constraints" },
    { t: "Drizzle: migrations", u: "https://orm.drizzle.team/docs/migrations" },
    { t: "Neon: documentação", u: "https://neon.com/docs/introduction" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "projeto-5",
  t: "Listar e criar: Server Components, Server Actions e Zod",
  min: 55,
  zona: "api",
  body: R`
## O usuário (provisório)

Toda leitura e escrita precisa saber **quem** é o usuário. A autenticação chega na aula 7; até lá, uma função devolve o usuário ‹"demo"› do seed. O resto do código já chama essa função, então na aula 7 só ela muda.

~~~ts | lib/usuario.ts (provisório)
import "server-only";
import { connection } from "next/server";

export async function exigirUsuarioId(): Promise<string> {
  // connection() marca a rota como dinâmica (renderizada a cada requisição),
  // como acontecerá de verdade quando ler o cookie de login na aula 7.
  await connection();
  return "demo";
}
~~~

~~~bash | pacote server-only
pnpm add server-only zod
~~~

## Datas e consultas

~~~ts | lib/datas.ts
const UM_DIA = 86_400_000;

/** Segunda-feira da semana de uma data "AAAA-MM-DD". */
export function inicioDaSemana(data: string): string {
  const d = new Date(data + "T00:00:00Z");
  const voltar = (d.getUTCDay() + 6) % 7; // segunda = 0 ... domingo = 6
  return new Date(d.getTime() - voltar * UM_DIA).toISOString().slice(0, 10);
}

/** Hoje no fuso do Brasil, como "AAAA-MM-DD". */
export function hojeISO(fuso = "America/Sao_Paulo"): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: fuso }).format(new Date());
}
~~~

>! Datas são a maior fonte de bugs sutis. O servidor da Vercel roda em UTC: às 22h de Brasília já é "amanhã" em UTC. Por isso ‹hojeISO› usa o fuso explicitamente. A aula 8 cria testes para ‹inicioDaSemana›.

~~~ts | lib/consultas.ts
import "server-only";
import { and, desc, eq, gte, sum } from "drizzle-orm";
import { db } from "@/db";
import { sessoes, topicos } from "@/db/schema";
import { hojeISO, inicioDaSemana } from "@/lib/datas";

export async function listarTopicos(usuarioId: string) {
  return db.select().from(topicos).where(eq(topicos.usuarioId, usuarioId)).orderBy(topicos.nome);
}

export async function progressoDaSemana(usuarioId: string) {
  const inicio = inicioDaSemana(hojeISO());
  const linhas = await db
    .select({
      id: topicos.id,
      nome: topicos.nome,
      cor: topicos.cor,
      meta: topicos.metaSemanalMin,
      total: sum(sessoes.minutos),
    })
    .from(topicos)
    .leftJoin(sessoes, and(eq(sessoes.topicoId, topicos.id), gte(sessoes.data, inicio)))
    .where(eq(topicos.usuarioId, usuarioId))
    .groupBy(topicos.id)
    .orderBy(topicos.nome);
  // sum() do Postgres vem como texto (ou null quando não há linhas)
  return linhas.map((l) => ({ ...l, total: Number(l.total ?? 0) }));
}

export async function listarSessoes(usuarioId: string, limite = 20) {
  return db
    .select({
      id: sessoes.id,
      data: sessoes.data,
      minutos: sessoes.minutos,
      anotacao: sessoes.anotacao,
      topico: topicos.nome,
      cor: topicos.cor,
    })
    .from(sessoes)
    .innerJoin(topicos, eq(sessoes.topicoId, topicos.id))
    .where(eq(sessoes.usuarioId, usuarioId))
    .orderBy(desc(sessoes.data), desc(sessoes.id))
    .limit(limite);
}

export type SessaoListada = Awaited<ReturnType<typeof listarSessoes>>[number];

export async function buscarSessao(usuarioId: string, id: number) {
  const [sessao] = await db
    .select()
    .from(sessoes)
    .where(and(eq(sessoes.id, id), eq(sessoes.usuarioId, usuarioId)));
  return sessao ?? null;
}
~~~

Compare ‹progressoDaSemana› com o SQL do laboratório da aula 4: é a mesma consulta, agora tipada. Se você renomear uma coluna no schema, o TypeScript acusa aqui.

## Validação com Zod

~~~ts | lib/validacao.ts
import { z } from "zod";

export const sessaoSchema = z.object({
  topicoId: z.coerce.number().int().positive({ error: "Escolha um tópico" }),
  data: z.iso.date({ error: "Data inválida" }),
  minutos: z.coerce
    .number()
    .int({ error: "Use minutos inteiros" })
    .min(5, { error: "Mínimo de 5 minutos" })
    .max(720, { error: "Máximo de 720 minutos (12h)" }),
  anotacao: z.string().trim().max(500, { error: "Máximo de 500 caracteres" }).optional(),
});

export const topicoSchema = z.object({
  nome: z.string().trim().min(2, { error: "Nome muito curto" }).max(40, { error: "Nome muito longo" }),
  cor: z.string().regex(/^#[0-9a-fA-F]{6}$/, { error: "Cor inválida" }),
  metaSemanalMin: z.coerce.number().int().min(15, { error: "Meta mínima: 15 min" }).max(3000),
});
~~~

‹z.coerce.number()› converte o texto que vem do formulário (‹"45"›) em número antes de validar. Um ‹select› vazio vira ‹0› e cai em "Escolha um tópico".

## As Server Actions

~~~ts | app/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { sessoes, topicos } from "@/db/schema";
import { exigirUsuarioId } from "@/lib/usuario";
import { sessaoSchema, topicoSchema } from "@/lib/validacao";

export type EstadoForm = {
  ok: boolean;
  mensagem?: string;
  erros?: Record<string, string[] | undefined>;
  valores?: Record<string, string>;
};

/** devolve o que foi digitado, para o formulário não perder os dados num erro */
function valoresDe(formData: FormData) {
  const v: Record<string, string> = {};
  formData.forEach((valor, chave) => {
    if (!chave.startsWith("$")) v[chave] = String(valor);
  });
  return v;
}

async function topicoDoUsuario(usuarioId: string, topicoId: number) {
  const [t] = await db
    .select({ id: topicos.id })
    .from(topicos)
    .where(and(eq(topicos.id, topicoId), eq(topicos.usuarioId, usuarioId)));
  return t ?? null;
}

export async function criarSessao(_anterior: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const usuarioId = await exigirUsuarioId();

  const resultado = sessaoSchema.safeParse(Object.fromEntries(formData));
  if (!resultado.success) {
    return { ok: false, erros: z.flattenError(resultado.error).fieldErrors, valores: valoresDe(formData) };
  }
  const dados = resultado.data;

  // nunca confie no id que veio do navegador: o tópico é mesmo deste usuário?
  if (!(await topicoDoUsuario(usuarioId, dados.topicoId))) {
    return { ok: false, mensagem: "Tópico não encontrado.", valores: valoresDe(formData) };
  }

  await db.insert(sessoes).values({ ...dados, anotacao: dados.anotacao || null, usuarioId });
  revalidatePath("/");
  return { ok: true, mensagem: "Sessão registrada!" };
}

export async function criarTopico(_anterior: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const usuarioId = await exigirUsuarioId();

  const resultado = topicoSchema.safeParse(Object.fromEntries(formData));
  if (!resultado.success) {
    return { ok: false, erros: z.flattenError(resultado.error).fieldErrors, valores: valoresDe(formData) };
  }

  const criados = await db
    .insert(topicos)
    .values({ ...resultado.data, usuarioId })
    .onConflictDoNothing()
    .returning({ id: topicos.id });
  if (criados.length === 0) {
    return { ok: false, mensagem: "Você já tem um tópico com esse nome.", valores: valoresDe(formData) };
  }

  revalidatePath("/");
  revalidatePath("/topicos");
  return { ok: true, mensagem: "Tópico criado!" };
}
~~~

Três camadas de proteção em cada action: **quem é** (‹exigirUsuarioId›), **o que veio** é válido (Zod) e **pode mexer nisso** (o tópico pertence ao usuário). A validação no navegador (‹required›, ‹min›) é só conforto: a que vale é a do servidor.

>⏳ **Antes:** ‹$_POST['minutos']› direto num ‹INSERT› montado com concatenação, validação em JavaScript só no navegador (desligável), e um ‹header("Location: ...")› no fim.
> **Hoje:** a action recebe o ‹FormData›, valida com um schema, grava com consultas parametrizadas e o ‹revalidatePath› faz o Next renderizar a página de novo com os dados atualizados.

## O formulário (componente cliente)

~~~tsx | components/form-sessao.tsx
"use client";

import { useActionState } from "react";
import type { EstadoForm } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  topicos: { id: number; nome: string }[];
  acao: (anterior: EstadoForm, formData: FormData) => Promise<EstadoForm>;
  hoje: string;
  inicial?: { topicoId: number; data: string; minutos: number; anotacao: string | null };
  rotulo?: string;
};

export function FormSessao({ topicos, acao, hoje, inicial, rotulo = "Registrar" }: Props) {
  const [estado, enviar, pendente] = useActionState(acao, { ok: false });
  const v = estado.valores;

  return (
    <form action={enviar} className="grid gap-4 sm:grid-cols-3">
      <div className="grid gap-2">
        <Label htmlFor="topicoId">Tópico</Label>
        <select
          id="topicoId"
          name="topicoId"
          defaultValue={v?.topicoId ?? inicial?.topicoId ?? ""}
          aria-invalid={!!estado.erros?.topicoId}
          className="h-9 rounded-md border bg-transparent px-3 text-sm"
        >
          <option value="">Escolha…</option>
          {topicos.map((t) => (
            <option key={t.id} value={t.id}>{t.nome}</option>
          ))}
        </select>
        <Erro mensagens={estado.erros?.topicoId} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="data">Data</Label>
        <Input id="data" name="data" type="date" defaultValue={v?.data ?? inicial?.data ?? hoje} />
        <Erro mensagens={estado.erros?.data} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="minutos">Minutos</Label>
        <Input id="minutos" name="minutos" type="number" min={5} max={720}
          defaultValue={v?.minutos ?? inicial?.minutos} aria-invalid={!!estado.erros?.minutos} />
        <Erro mensagens={estado.erros?.minutos} />
      </div>

      <div className="grid gap-2 sm:col-span-3">
        <Label htmlFor="anotacao">Anotação (opcional)</Label>
        <Textarea id="anotacao" name="anotacao" rows={2} defaultValue={v?.anotacao ?? inicial?.anotacao ?? ""} />
        <Erro mensagens={estado.erros?.anotacao} />
      </div>

      <div className="flex items-center gap-3 sm:col-span-3">
        <Button type="submit" disabled={pendente}>{pendente ? "Salvando…" : rotulo}</Button>
        <p role="status" className="text-sm">{estado.mensagem}</p>
      </div>
    </form>
  );
}

function Erro({ mensagens }: { mensagens?: string[] }) {
  if (!mensagens?.length) return null;
  return <p className="text-sm text-destructive">{mensagens[0]}</p>;
}
~~~

‹useActionState› guarda o retorno da action (erros, mensagem) e informa ‹pendente› enquanto ela roda. O formulário recebe a action por prop (‹acao›) para ser reaproveitado na edição (aula 6). No React 19, um formulário com ‹action› é limpo depois do envio; os ‹defaultValue› com ‹estado.valores› recolocam o que foi digitado quando há erro.

## A página do painel

~~~tsx | app/page.tsx
import Link from "next/link";
import { criarSessao } from "@/app/actions";
import { FormSessao } from "@/components/form-sessao";
import { ListaSessoes } from "@/components/lista-sessoes";
import { ProgressoTopico } from "@/components/progresso-topico";
import { listarSessoes, listarTopicos, progressoDaSemana } from "@/lib/consultas";
import { hojeISO } from "@/lib/datas";
import { exigirUsuarioId } from "@/lib/usuario";

export default async function Painel() {
  const usuarioId = await exigirUsuarioId();
  const [topicos, progresso, recentes] = await Promise.all([
    listarTopicos(usuarioId),
    progressoDaSemana(usuarioId),
    listarSessoes(usuarioId),
  ]);

  return (
    <div className="grid gap-10">
      <h1 className="text-2xl font-bold">Meu diário</h1>

      <section aria-labelledby="titulo-semana">
        <h2 id="titulo-semana" className="mb-4 text-lg font-semibold">Esta semana</h2>
        {progresso.length === 0 ? (
          <p className="text-muted-foreground">
            Você ainda não tem tópicos. <Link href="/topicos" className="underline">Crie o primeiro</Link>.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {progresso.map((p) => (
              <ProgressoTopico key={p.id} nome={p.nome} cor={p.cor} total={p.total} meta={p.meta} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="titulo-registrar">
        <h2 id="titulo-registrar" className="mb-4 text-lg font-semibold">Registrar sessão</h2>
        <FormSessao topicos={topicos} acao={criarSessao} hoje={hojeISO()} />
      </section>

      <section aria-labelledby="titulo-recentes">
        <h2 id="titulo-recentes" className="mb-4 text-lg font-semibold">Sessões recentes</h2>
        <ListaSessoes sessoes={recentes} />
      </section>
    </div>
  );
}
~~~

E uma lista simples por enquanto (na aula 6 ela ganha excluir e editar):

~~~tsx | components/lista-sessoes.tsx (versão inicial)
import type { SessaoListada } from "@/lib/consultas";
import { formatarData, formatarDuracao } from "@/lib/formatar";

export function ListaSessoes({ sessoes }: { sessoes: SessaoListada[] }) {
  if (sessoes.length === 0) {
    return <p className="text-muted-foreground">Nenhuma sessão ainda. Que tal registrar a primeira?</p>;
  }
  return (
    <ul className="divide-y rounded-lg border">
      {sessoes.map((s) => (
        <li key={s.id} className="p-3">
          <p className="font-medium">{s.topico} · {formatarDuracao(s.minutos)}</p>
          <p className="text-sm text-muted-foreground">
            {formatarData(s.data)}{s.anotacao ? " · " + s.anotacao : ""}
          </p>
        </li>
      ))}
    </ul>
  );
}
~~~

## Desafio: a página de tópicos

Com o mesmo padrão, crie ‹components/form-topico.tsx› (campos ‹nome› com label "Nome do tópico", ‹cor› com ‹type="color"› e label "Cor", ‹metaSemanalMin› com label "Meta semanal (min)" e botão "Criar tópico", usando ‹useActionState(criarTopico, { ok: false })›) e ‹app/topicos/page.tsx›, que lista os tópicos com ‹listarTopicos› e mostra o formulário. Os nomes dos labels importam: o teste E2E da aula 8 usa esses textos.

## Laboratório

O laboratório simula a Server Action no navegador (com um atraso artificial) para você praticar o lado do cliente: ‹useActionState›, mensagens de erro por campo e o estado pendente.
`,
  lab: {
    tipo: "react",
    enun: R`A função ‹criarSessao(estadoAnterior, formData)› simula a Server Action (demora 300 ms, valida e devolve o novo estado). Ligue o formulário a ela com ‹useActionState›:

1. ‹const [estado, enviar, pendente] = useActionState(criarSessao, inicial)› e ‹<form action={enviar}>› (tire o ‹onSubmit›);
2. mostre ‹estado.erros.topico› e ‹estado.erros.minutos› (quando existirem) perto dos campos;
3. mostre ‹estado.mensagem› num elemento com ‹role="status"›;
4. enquanto ‹pendente›, o botão fica **desabilitado** e com o texto **"Salvando…"**;
5. liste ‹estado.sessoes› numa ‹ul›, um ‹li› por sessão com o tópico e os minutos (ex.: "React: 45 min").

No app real, a lista viria do servidor (o ‹revalidatePath› renderiza a página de novo); aqui ela volta no próprio estado.`,
    arquivos: { jsx: R`import { useActionState } from "react";

// Simula a Server Action criarSessao (no app real ela roda no servidor).
async function criarSessao(estadoAnterior, formData) {
  await new Promise(r => setTimeout(r, 300));
  const topico = String(formData.get("topico") || "");
  const minutos = Number(formData.get("minutos"));
  const erros = {};
  if (!topico) erros.topico = "Escolha um tópico";
  if (!Number.isInteger(minutos) || minutos < 5) erros.minutos = "Mínimo de 5 minutos";
  if (Object.keys(erros).length) {
    return { ...estadoAnterior, ok: false, erros, mensagem: "" };
  }
  return {
    ok: true,
    erros: {},
    mensagem: "Sessão registrada!",
    sessoes: [...estadoAnterior.sessoes, { topico, minutos }],
  };
}

const inicial = { ok: false, erros: {}, mensagem: "", sessoes: [] };

export default function App() {
  // TODO: const [estado, enviar, pendente] = useActionState(criarSessao, inicial);

  return (
    <form onSubmit={e => e.preventDefault()}>
      <p>
        <label htmlFor="topico">Tópico</label>{" "}
        <select id="topico" name="topico">
          <option value="">Escolha…</option>
          <option value="React">React</option>
          <option value="SQL">SQL</option>
        </select>
      </p>
      <p>
        <label htmlFor="minutos">Minutos</label>{" "}
        <input id="minutos" name="minutos" type="number" />
      </p>
      <button type="submit">Registrar</button>
      {/* TODO: erros, mensagem (role="status") e lista de sessões */}
    </form>
  );
}
` },
    sol: { jsx: R`import { useActionState } from "react";

async function criarSessao(estadoAnterior, formData) {
  await new Promise(r => setTimeout(r, 300));
  const topico = String(formData.get("topico") || "");
  const minutos = Number(formData.get("minutos"));
  const erros = {};
  if (!topico) erros.topico = "Escolha um tópico";
  if (!Number.isInteger(minutos) || minutos < 5) erros.minutos = "Mínimo de 5 minutos";
  if (Object.keys(erros).length) {
    return { ...estadoAnterior, ok: false, erros, mensagem: "" };
  }
  return {
    ok: true,
    erros: {},
    mensagem: "Sessão registrada!",
    sessoes: [...estadoAnterior.sessoes, { topico, minutos }],
  };
}

const inicial = { ok: false, erros: {}, mensagem: "", sessoes: [] };

export default function App() {
  const [estado, enviar, pendente] = useActionState(criarSessao, inicial);

  return (
    <form action={enviar}>
      <p>
        <label htmlFor="topico">Tópico</label>{" "}
        <select id="topico" name="topico">
          <option value="">Escolha…</option>
          <option value="React">React</option>
          <option value="SQL">SQL</option>
        </select>
        {estado.erros.topico && <span className="erro"> {estado.erros.topico}</span>}
      </p>
      <p>
        <label htmlFor="minutos">Minutos</label>{" "}
        <input id="minutos" name="minutos" type="number" />
        {estado.erros.minutos && <span className="erro"> {estado.erros.minutos}</span>}
      </p>
      <button type="submit" disabled={pendente}>{pendente ? "Salvando…" : "Registrar"}</button>
      <p role="status">{estado.mensagem}</p>
      <ul>
        {estado.sessoes.map((s, i) => (
          <li key={i}>{s.topico}: {s.minutos} min</li>
        ))}
      </ul>
    </form>
  );
}
` },
    dica: R`Troque ‹onSubmit={...}› por ‹action={enviar}›. No botão: ‹disabled={pendente}› e ‹{pendente ? "Salvando…" : "Registrar"}›. Para os erros: ‹{estado.erros.minutos && <span>{estado.erros.minutos}</span>}›.`,
    testes: [
      { d: "Enviar vazio mostra os erros dos dois campos", f: R`await t.submit("form"); const ok = await t.until(() => /Escolha um tópico/.test(t.text("body")) && /Mínimo de 5 minutos/.test(t.text("body")), 2000); return !!ok || "Depois de enviar vazio, esperava ver \"Escolha um tópico\" e \"Mínimo de 5 minutos\"."` },
      { d: "Enquanto envia, o botão fica desabilitado com \"Salvando…\"", f: R`await t.wait(400); const sel = t.$("#topico"); sel.selectedIndex = [...sel.options].findIndex(o => o.textContent.trim() === "React"); sel.dispatchEvent(new Event("change", { bubbles: true })); await t.type("#minutos", "45"); await t.submit("form"); const b = t.$("button"); const durante = b.disabled && /Salvando/.test(b.textContent); await t.until(() => !t.$("button").disabled, 2000); return durante || "Logo após enviar, o botão deveria estar disabled e com o texto Salvando…"` },
      { d: "Sucesso mostra \"Sessão registrada!\" em role=status", f: R`await t.until(() => t.$('[role="status"]') && /Sessão registrada!/.test(t.text('[role="status"]')), 2000); return /Sessão registrada!/.test(t.text('[role="status"]')) || "Não achei \"Sessão registrada!\" num elemento com role=status."` },
      { d: "A sessão aparece na lista", f: R`const li = t.$$("ul li").map(x => x.textContent); return li.some(x => /React/.test(x) && /45/.test(x)) || "Esperava um li com React e 45. Itens: " + JSON.stringify(li)` },
    ],
  },
  quiz: [
    { p: "Por que a Server Action confere se o tópico pertence ao usuário, se o select só mostra os tópicos dele?", o: ["Por redundância desnecessária", "Porque qualquer pessoa pode enviar um POST com outro topicoId; o navegador não é confiável", "Porque o Zod exige", "Porque a action roda no navegador e precisa conferir de novo"], c: 1, exp: "A interface é só uma sugestão. Requisições podem ser forjadas; a autorização tem que ser checada no servidor." },
    { p: "O que revalidatePath(\"/\") faz depois do insert?", o: ["Recarrega o navegador inteiro", "Faz o Next renderizar a rota de novo com os dados atualizados, que chegam ao cliente na resposta da action", "Limpa o banco", "Apaga o cache do navegador do usuário"], c: 1, exp: "Depois da action, a página é renderizada novamente no servidor e a interface se atualiza sem recarregar." },
    { p: "Qual o papel do terceiro valor de useActionState (pendente)?", o: ["Indica se houve erro", "Indica que a action está em execução, para desabilitar o botão e mostrar feedback", "Guarda o FormData", "Guarda a última resposta da action"], c: 1, exp: "Com ‹pendente›, você evita cliques duplos e mostra \"Salvando…\"." },
  ],
  pc: [
    "Rode ‹pnpm add server-only zod› e crie ‹lib/usuario.ts›, ‹lib/datas.ts›, ‹lib/consultas.ts› e ‹lib/validacao.ts›.",
    "Crie ‹app/actions.ts›, ‹components/form-sessao.tsx› e ‹components/lista-sessoes.tsx›; substitua ‹app/page.tsx› pela versão desta aula.",
    "Registre sessões pelo formulário e veja o progresso mudar. Tente enviar com erro (minutos = 2) e veja a mensagem.",
    "Faça o desafio: ‹components/form-topico.tsx› e ‹app/topicos/page.tsx›.",
    "Rode ‹pnpm typecheck› e ‹pnpm build›; depois commit e push.",
    "Rode ‹node conferir-next.mjs›: tudo até **projeto-5** deve aparecer com ✓ (com ‹--rodar›, ele também roda typecheck, testes e build).",
  ],
  links: [
    { t: "Next.js: Updating data (Server Actions)", u: "https://nextjs.org/docs/app/getting-started/updating-data" },
    { t: "Next.js: Fetching data", u: "https://nextjs.org/docs/app/getting-started/fetching-data" },
    { t: "React: useActionState", u: "https://react.dev/reference/react/useActionState" },
    { t: "Drizzle: select, joins e agregações", u: "https://orm.drizzle.team/docs/select" },
    { t: "Zod: documentação", u: "https://zod.dev/" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "projeto-6",
  t: "Editar, excluir, otimismo e estados de carregamento",
  min: 50,
  zona: "estado",
  body: R`
## As actions de editar e excluir

Acrescente ao ‹app/actions.ts› (no topo, junto dos outros imports, inclua ‹redirect›):

~~~ts | app/actions.ts (acréscimos)
import { redirect } from "next/navigation";

export async function atualizarSessao(
  id: number,
  _anterior: EstadoForm,
  formData: FormData,
): Promise<EstadoForm> {
  const usuarioId = await exigirUsuarioId();

  const resultado = sessaoSchema.safeParse(Object.fromEntries(formData));
  if (!resultado.success) {
    return { ok: false, erros: z.flattenError(resultado.error).fieldErrors, valores: valoresDe(formData) };
  }
  const dados = resultado.data;
  if (!(await topicoDoUsuario(usuarioId, dados.topicoId))) {
    return { ok: false, mensagem: "Tópico não encontrado.", valores: valoresDe(formData) };
  }

  const alteradas = await db
    .update(sessoes)
    .set({ ...dados, anotacao: dados.anotacao || null })
    .where(and(eq(sessoes.id, id), eq(sessoes.usuarioId, usuarioId)))
    .returning({ id: sessoes.id });
  if (alteradas.length === 0) return { ok: false, mensagem: "Sessão não encontrada." };

  revalidatePath("/");
  redirect("/");
}

export async function excluirSessao(id: number) {
  const usuarioId = await exigirUsuarioId();
  await db.delete(sessoes).where(and(eq(sessoes.id, id), eq(sessoes.usuarioId, usuarioId)));
  revalidatePath("/");
}
~~~

O ‹where› com **id e usuário** é o que impede alguém de editar ou apagar a sessão de outra pessoa trocando o número na URL ou na requisição. O ‹redirect› dentro da action manda o navegador de volta ao painel depois de salvar.

## A página de edição (rota dinâmica)

~~~tsx | app/sessoes/[id]/editar/page.tsx
import { notFound } from "next/navigation";
import { atualizarSessao } from "@/app/actions";
import { FormSessao } from "@/components/form-sessao";
import { buscarSessao, listarTopicos } from "@/lib/consultas";
import { hojeISO } from "@/lib/datas";
import { exigirUsuarioId } from "@/lib/usuario";

export const metadata = { title: "Editar sessão" };

export default async function EditarSessao({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const numero = Number(id);
  if (!Number.isInteger(numero)) notFound();

  const usuarioId = await exigirUsuarioId();
  const [sessao, topicos] = await Promise.all([buscarSessao(usuarioId, numero), listarTopicos(usuarioId)]);
  if (!sessao) notFound();

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-bold">Editar sessão</h1>
      <FormSessao
        topicos={topicos}
        acao={atualizarSessao.bind(null, sessao.id)}
        hoje={hojeISO()}
        inicial={sessao}
        rotulo="Salvar alterações"
      />
    </div>
  );
}
~~~

Dois detalhes do Next.js moderno: ‹params› é uma **Promise** (por isso o ‹await›), e ‹atualizarSessao.bind(null, sessao.id)› cria uma nova action com o ‹id› já preenchido como primeiro argumento. O mesmo ‹FormSessao› serve para criar e editar.

## Excluir com interface otimista

Esperar a resposta do servidor para tirar o item da lista deixa a interface "pesada". Com ‹useOptimistic›, o item some **na hora**; se o servidor falhar, ele volta sozinho.

~~~tsx | components/lista-sessoes.tsx (versão final)
"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { excluirSessao } from "@/app/actions";
import { buttonVariants, Button } from "@/components/ui/button";
import type { SessaoListada } from "@/lib/consultas";
import { formatarData, formatarDuracao } from "@/lib/formatar";

export function ListaSessoes({ sessoes }: { sessoes: SessaoListada[] }) {
  const [otimistas, removerOtimista] = useOptimistic(
    sessoes,
    (atual, id: number) => atual.filter((s) => s.id !== id),
  );
  const [, startTransition] = useTransition();
  const [erro, setErro] = useState("");

  function excluir(id: number) {
    setErro("");
    startTransition(async () => {
      removerOtimista(id);
      try {
        await excluirSessao(id);
      } catch {
        setErro("Não foi possível excluir. Tente de novo.");
      }
    });
  }

  return (
    <div className="grid gap-3">
      {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
      {otimistas.length === 0 ? (
        <p className="text-muted-foreground">Nenhuma sessão ainda. Que tal registrar a primeira?</p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {otimistas.map((s) => (
            <li key={s.id} className="flex items-center gap-3 p-3">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: s.cor }} aria-hidden="true" />
              <div className="flex-1">
                <p className="font-medium">{s.topico} · {formatarDuracao(s.minutos)}</p>
                <p className="text-sm text-muted-foreground">
                  {formatarData(s.data)}{s.anotacao ? " · " + s.anotacao : ""}
                </p>
              </div>
              <Link
                href={"/sessoes/" + s.id + "/editar"}
                className={buttonVariants({ variant: "ghost", size: "sm" })}
                aria-label={"Editar sessão de " + s.topico}
              >
                Editar
              </Link>
              <Button variant="ghost" size="sm" onClick={() => excluir(s.id)} aria-label={"Excluir sessão de " + s.topico}>
                Excluir
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
~~~

Como funciona: dentro da transição, ‹removerOtimista(id)› mostra a lista sem o item. A action roda; com sucesso, o ‹revalidatePath› traz a lista nova do servidor (já sem o item) e o estado otimista é descartado em favor do real. Com falha, a transição termina, o estado otimista é descartado e a lista volta a ser a original: o item reaparece.

>⏳ **Antes:** ‹$.ajax({ type: "DELETE", success: function() { $("#linha-" + id).remove(); } })›, e se desse erro, cada um tratava de um jeito (ou não tratava). Interface otimista exigia guardar e restaurar o estado na mão.
> **Hoje:** ‹useOptimistic› + transição: o React cuida de aplicar e desfazer.

## Carregando e erro

Arquivos especiais do App Router cuidam dos estados da rota inteira:

~~~tsx | app/loading.tsx
export default function Carregando() {
  return (
    <div className="grid gap-4" aria-busy="true">
      <p className="sr-only" role="status">Carregando…</p>
      <div className="h-8 w-48 animate-pulse rounded bg-muted" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-28 animate-pulse rounded-lg bg-muted" />
        <div className="h-28 animate-pulse rounded-lg bg-muted" />
        <div className="h-28 animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  );
}
~~~

~~~tsx | app/error.tsx
"use client";

import { Button } from "@/components/ui/button";

export default function Erro({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="grid gap-3">
      <h2 className="text-lg font-semibold">Algo deu errado</h2>
      <p className="text-muted-foreground">Não conseguimos carregar seus dados. Tente de novo em instantes.</p>
      {error.digest && <p className="text-xs text-muted-foreground">Código: {error.digest}</p>}
      <Button onClick={() => reset()} className="w-fit">Tentar de novo</Button>
    </div>
  );
}
~~~

‹loading.tsx› vira automaticamente o *fallback* de um ‹Suspense› em volta da página: enquanto o servidor consulta o banco, o esqueleto aparece. ‹error.tsx› precisa ser componente cliente e captura erros da rota (banco fora do ar, por exemplo) sem derrubar o layout. Em produção, a mensagem real do erro não vai para o navegador, só o ‹digest›, que você procura nos logs.

>💡 Para testar: pare o banco (‹docker compose stop›) e recarregue a página. Depois ‹docker compose start› e clique em "Tentar de novo".

## Laboratório

No laboratório, a lista exclui só depois da resposta do "servidor" (800 ms). Torne-a otimista. A sessão de Inglês está programada para falhar: ela deve sumir e **voltar** com uma mensagem de erro.
`,
  lab: {
    tipo: "react",
    enun: R`A função ‹excluirSessao(id)› simula a Server Action: demora **800 ms** e **falha** para a sessão 3 (Inglês). Reescreva ‹excluir› para usar ‹useOptimistic› + ‹useTransition›:

1. ‹const [otimistas, removerOtimista] = useOptimistic(sessoes, (atual, id) => atual.filter(s => s.id !== id))›;
2. renderize ‹otimistas› (não ‹sessoes›) na lista;
3. em ‹excluir(id)›: ‹startTransition(async () => { removerOtimista(id); ... await excluirSessao(id); ... })›;
4. com sucesso, atualize o estado real (‹setSessoes›; dentro de ‹startTransition›, como recomenda a documentação para atualizações depois de um ‹await›);
5. com erro, mostre "Não foi possível excluir. Tente de novo." num elemento ‹role="alert"›. O item deve voltar sozinho.`,
    arquivos: { jsx: R`import { useState, useOptimistic, useTransition } from "react";

// Simula a Server Action excluirSessao: demora 800 ms e falha para a sessão 3.
async function excluirSessao(id) {
  await new Promise(r => setTimeout(r, 800));
  if (id === 3) throw new Error("Falha ao excluir");
}

const INICIAIS = [
  { id: 1, topico: "React", minutos: 50 },
  { id: 2, topico: "SQL", minutos: 30 },
  { id: 3, topico: "Inglês", minutos: 25 },
];

export default function App() {
  const [sessoes, setSessoes] = useState(INICIAIS);
  const [erro, setErro] = useState("");

  // TODO: versão otimista (some na hora; volta se der erro)
  async function excluir(id) {
    setErro("");
    try {
      await excluirSessao(id);
      setSessoes(atual => atual.filter(s => s.id !== id));
    } catch (e) {
      setErro("Não foi possível excluir. Tente de novo.");
    }
  }

  return (
    <div>
      {erro && <p role="alert">{erro}</p>}
      <ul>
        {sessoes.map(s => (
          <li key={s.id}>
            {s.topico}: {s.minutos} min{" "}
            <button onClick={() => excluir(s.id)} aria-label={"Excluir sessão de " + s.topico}>Excluir</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
` },
    sol: { jsx: R`import { useState, useOptimistic, useTransition } from "react";

async function excluirSessao(id) {
  await new Promise(r => setTimeout(r, 800));
  if (id === 3) throw new Error("Falha ao excluir");
}

const INICIAIS = [
  { id: 1, topico: "React", minutos: 50 },
  { id: 2, topico: "SQL", minutos: 30 },
  { id: 3, topico: "Inglês", minutos: 25 },
];

export default function App() {
  const [sessoes, setSessoes] = useState(INICIAIS);
  const [erro, setErro] = useState("");
  const [otimistas, removerOtimista] = useOptimistic(sessoes, (atual, id) => atual.filter(s => s.id !== id));
  const [, startTransition] = useTransition();

  function excluir(id) {
    setErro("");
    startTransition(async () => {
      removerOtimista(id);
      try {
        await excluirSessao(id);
        startTransition(() => setSessoes(atual => atual.filter(s => s.id !== id)));
      } catch (e) {
        setErro("Não foi possível excluir. Tente de novo.");
      }
    });
  }

  return (
    <div>
      {erro && <p role="alert">{erro}</p>}
      <ul>
        {otimistas.map(s => (
          <li key={s.id}>
            {s.topico}: {s.minutos} min{" "}
            <button onClick={() => excluir(s.id)} aria-label={"Excluir sessão de " + s.topico}>Excluir</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
` },
    dica: R`O corpo de ‹excluir› fica: ‹setErro(""); startTransition(async () => { removerOtimista(id); try { await excluirSessao(id); startTransition(() => setSessoes(...)); } catch { setErro("..."); } });›. E troque ‹sessoes.map› por ‹otimistas.map›.`,
    testes: [
      { d: "O item some na hora, antes da resposta do servidor", f: R`await t.click('[aria-label="Excluir sessão de React"]'); await t.wait(60); return !/React/.test(t.text("ul")) || "Logo após o clique, React ainda está na lista: a exclusão não é otimista."` },
      { d: "Depois da resposta, a exclusão se confirma", f: R`await t.wait(1100); return !/React/.test(t.text("ul")) || "Depois da resposta do servidor, React voltou para a lista: atualize o estado real (setSessoes) no sucesso."` },
      { d: "Na falha, o item some e volta com role=alert", f: R`await t.click('[aria-label="Excluir sessão de Inglês"]'); await t.wait(60); const sumiu = !/Inglês/.test(t.text("ul")); const voltou = await t.until(() => /Inglês/.test(t.text("ul")) && t.$('[role="alert"]'), 2500); if (!sumiu) return "Inglês deveria sumir na hora (otimista)."; if (!voltou) return "Depois da falha, Inglês deveria voltar e um role=alert aparecer."; return /Não foi possível excluir/.test(t.text('[role="alert"]')) || "A mensagem de erro não está no role=alert."` },
    ],
  },
  quiz: [
    { p: "Por que o where de excluirSessao filtra por id E por usuarioId?", o: ["Para o SQL ficar mais rápido", "Porque o Drizzle exige dois filtros", "Para que ninguém apague a sessão de outra pessoa enviando outro id", "Porque o id sozinho pode repetir entre tabelas"], c: 2, exp: "Sem o filtro de usuário, bastaria trocar o id na requisição para apagar dados alheios (falha conhecida como IDOR)." },
    { p: "O que acontece com o estado de useOptimistic quando a action falha?", o: ["Ao fim da transição, o estado otimista é descartado e a lista volta ao valor real", "O item fica removido para sempre", "A página recarrega", "O erro é ignorado e o item continua sumido até recarregar"], c: 0, exp: "O valor otimista só vale durante a transição. Sem atualização do estado real, a lista volta a ser a original." },
    { p: "Para que serve o arquivo app/loading.tsx?", o: ["Carregar o CSS", "Pré-carregar imagens", "Mostrar uma barra de progresso do build", "Mostrar um fallback (esqueleto) enquanto a página do servidor ainda está sendo gerada"], c: 3, exp: "O Next envolve a página num Suspense com esse componente como fallback." },
  ],
  pc: [
    "Acrescente ‹atualizarSessao› e ‹excluirSessao› ao ‹app/actions.ts›.",
    "Crie ‹app/sessoes/[id]/editar/page.tsx›, a versão final de ‹components/lista-sessoes.tsx›, ‹app/loading.tsx› e ‹app/error.tsx›.",
    "Teste editar uma sessão, excluir outra e, com o banco parado, veja a tela de erro.",
    "Nas DevTools (aba Network), coloque a rede em *Slow 4G* e observe o item sumir antes da resposta.",
    "Commit e push.",
    "Rode ‹node conferir-next.mjs›: tudo até **projeto-6** deve aparecer com ✓ (com ‹--rodar›, ele também roda typecheck, testes e build).",
  ],
  links: [
    { t: "React: useOptimistic", u: "https://react.dev/reference/react/useOptimistic" },
    { t: "React: useTransition", u: "https://react.dev/reference/react/useTransition" },
    { t: "Next.js: Error handling", u: "https://nextjs.org/docs/app/getting-started/error-handling" },
    { t: "Next.js: loading.js", u: "https://nextjs.org/docs/app/api-reference/file-conventions/loading" },
    { t: "Next.js: Dynamic routes", u: "https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "projeto-7",
  t: "Autenticação e dados por usuário",
  min: 55,
  zona: "auth",
  body: R`
## O plano

1. instalar e configurar o **Better Auth** com o adaptador do Drizzle;
2. gerar as tabelas de autenticação (‹user›, ‹session›, ‹account›, ‹verification›) e ligar ‹usuario_id› a ‹user.id›;
3. tela de entrar/cadastrar;
4. trocar o ‹exigirUsuarioId()› provisório pela sessão real;
5. proteger as rotas com ‹proxy.ts›.

O resto do app (consultas e actions) **não muda**: ele já filtra tudo por ‹usuarioId›.

>⏳ **Antes:** uma tabela ‹usuarios› com senha em MD5 (quando não em texto puro), ‹session_start()› e ‹$_SESSION["id"]›, e cada projeto reinventando "esqueci minha senha".
> **Hoje:** bibliotecas de autenticação cuidam de hash de senha forte, sessões em cookies seguros (httpOnly), proteção contra CSRF, login social e verificação de e-mail. Você configura, não reinventa.

## Instalação e configuração

~~~bash | dependência
pnpm add better-auth
~~~

Gere um segredo e acrescente ao ‹.env.local›:

~~~bash | .env.local (acréscimo)
BETTER_AUTH_SECRET=cole-aqui-um-segredo-aleatorio-de-32-ou-mais-caracteres
BETTER_AUTH_URL=http://localhost:3000
~~~

(Para gerar: ‹node -e "console.log(crypto.randomBytes(32).toString('base64'))"›.)

~~~ts | lib/auth.ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "../db";
import * as schema from "../db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  plugins: [nextCookies()], // deve ser o último plugin
});
~~~

~~~ts | app/api/auth/[...all]/route.ts
import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

export const { GET, POST } = toNextJsHandler(auth);
~~~

~~~ts | lib/auth-client.ts
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();
~~~

(Os imports relativos em ‹lib/auth.ts› facilitam a vida do CLI do passo seguinte, que lê esse arquivo fora do Next.)

## As tabelas de autenticação

O CLI do Better Auth lê a configuração e gera o schema do Drizzle das tabelas de que ele precisa:

~~~bash | gerar o schema de autenticação
pnpm dlx @better-auth/cli@latest generate --output db/auth-schema.ts
~~~

Agora ligue o schema do app ao do Better Auth. No ‹db/schema.ts›, acrescente no topo:

~~~ts | db/schema.ts (alterações)
import { user } from "./auth-schema";

export * from "./auth-schema"; // o Drizzle e o Better Auth enxergam todas as tabelas

// ...e nas DUAS tabelas, troque a coluna usuarioId por:
usuarioId: text("usuario_id")
  .notNull()
  .references(() => user.id, { onDelete: "cascade" }),
~~~

Os dados "demo" do seed não pertencem a nenhum usuário real e impediriam a nova chave estrangeira. Como é ambiente de desenvolvimento, recrie o banco do zero:

~~~bash | recriar o banco local e aplicar tudo
docker compose down -v
docker compose up -d
pnpm db:generate
pnpm db:migrate
~~~

>! ‹down -v› **apaga os dados** do volume. Só faça isso no banco local. Em produção, mudanças assim exigem uma migration que trate os dados existentes.

## Descobrindo o usuário logado

Esta é a única mudança no código que já existia:

~~~ts | lib/usuario.ts (versão final)
import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function exigirUsuarioId(): Promise<string> {
  const sessao = await auth.api.getSession({ headers: await headers() });
  if (!sessao) redirect("/entrar");
  return sessao.user.id;
}
~~~

Ler ‹headers()› já torna a rota dinâmica, então o ‹connection()› provisório sai. Toda página e toda action que chamam ‹exigirUsuarioId()› agora exigem login e recebem o id real.

## A tela de entrar e cadastrar

~~~tsx | components/form-entrar.tsx
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export function FormEntrar() {
  const router = useRouter();
  const [modo, setModo] = useState<"entrar" | "cadastrar">("entrar");
  const [erro, setErro] = useState("");
  const [pendente, setPendente] = useState(false);

  async function enviar(formData: FormData) {
    setErro("");
    setPendente(true);
    const email = String(formData.get("email"));
    const password = String(formData.get("senha"));
    const { error } =
      modo === "entrar"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({ email, password, name: String(formData.get("nome")) });
    setPendente(false);
    if (error) {
      setErro(error.message ?? "Não foi possível continuar.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <form action={enviar} className="grid max-w-sm gap-4">
      {modo === "cadastrar" && (
        <div className="grid gap-2">
          <Label htmlFor="nome">Nome</Label>
          <Input id="nome" name="nome" required autoComplete="name" />
        </div>
      )}
      <div className="grid gap-2">
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="senha">Senha</Label>
        <Input id="senha" name="senha" type="password" required minLength={8}
          autoComplete={modo === "entrar" ? "current-password" : "new-password"} />
      </div>
      {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
      <Button type="submit" disabled={pendente}>
        {pendente ? "Aguarde…" : modo === "entrar" ? "Entrar" : "Criar conta"}
      </Button>
      <Button type="button" variant="link" onClick={() => setModo(modo === "entrar" ? "cadastrar" : "entrar")}>
        {modo === "entrar" ? "Não tem conta? Cadastre-se" : "Já tem conta? Entrar"}
      </Button>
    </form>
  );
}
~~~

~~~tsx | app/entrar/page.tsx
import { FormEntrar } from "@/components/form-entrar";

export const metadata = { title: "Entrar" };

export default function Entrar() {
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-bold">Entrar no Diário</h1>
      <FormEntrar />
    </div>
  );
}
~~~

## Cabeçalho com o usuário e o botão Sair

~~~tsx | components/botao-sair.tsx
"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function BotaoSair() {
  const router = useRouter();
  return (
    <Button variant="ghost" size="sm" onClick={async () => {
      await authClient.signOut();
      router.push("/entrar");
      router.refresh();
    }}>
      Sair
    </Button>
  );
}
~~~

~~~tsx | components/cabecalho.tsx (versão final)
import Link from "next/link";
import { headers } from "next/headers";
import { BotaoSair } from "@/components/botao-sair";
import { auth } from "@/lib/auth";

export async function Cabecalho() {
  const sessao = await auth.api.getSession({ headers: await headers() });
  return (
    <header className="border-b">
      <nav className="mx-auto flex max-w-4xl items-center gap-6 px-4 py-3" aria-label="Principal">
        <Link href="/" className="font-semibold">Diário de Estudos</Link>
        {sessao && (
          <>
            <Link href="/topicos" className="text-sm text-muted-foreground hover:text-foreground">Tópicos</Link>
            <span className="ml-auto text-sm text-muted-foreground">{sessao.user.email}</span>
            <BotaoSair />
          </>
        )}
      </nav>
    </header>
  );
}
~~~

## Proteção das rotas com proxy.ts

No Next.js 16, o antigo ‹middleware.ts› se chama ‹proxy.ts›. Ele roda antes de cada requisição e serve para um **redirecionamento rápido** de quem nem tem cookie de sessão:

~~~ts | proxy.ts (na raiz do projeto)
import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/entrar", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!entrar|api/auth|_next/static|_next/image|favicon.ico).*)"],
};
~~~

>! O ‹proxy.ts› só confere se **existe** um cookie, não se ele é válido. A verificação de verdade continua no servidor, em ‹exigirUsuarioId()›, em cada página e action. Nunca dependa só do proxy para proteger dados.

## O seed agora precisa de um usuário

~~~ts | db/seed.ts (trechos que mudam)
import { eq } from "drizzle-orm";
import { db } from "./index";
import { sessoes, topicos, user } from "./schema";

async function main() {
  const email = process.argv[2];
  if (!email) throw new Error("Uso: pnpm db:seed seu@email.com");
  const [dono] = await db.select().from(user).where(eq(user.email, email));
  if (!dono) throw new Error("Usuário não encontrado. Cadastre-se pela tela primeiro.");
  const USUARIO = dono.id;

  await db.delete(topicos).where(eq(topicos.usuarioId, USUARIO));
  // ...o resto igual à aula 4 (inserts com usuarioId: USUARIO)
}
~~~

Crie sua conta em ‹/entrar› e depois rode ‹pnpm db:seed seu@email.com›.

## Laboratório

O laboratório não tem Better Auth, mas tem o que mais importa: as **regras de autorização** que as suas funções precisam seguir, com um "banco" em memória e dois usuários.
`,
  lab: {
    tipo: "js",
    enun: R`Existe um "banco" em memória: ‹db.sessoes› é um array de objetos ‹{ id, usuarioId, topico, minutos }›, com sessões da **ana** (ids 1 e 3) e do **bruno** (id 2). Implemente:

1. ‹exigirUsuarioId(sessao)›: se ‹sessao› for ‹null›, lance ‹Error("Não autenticado")›; senão, devolva ‹sessao.user.id›;
2. ‹listarSessoes(usuarioId)›: só as sessões daquele usuário;
3. ‹excluirSessao(usuarioId, id)›: exclui (substituindo ‹db.sessoes› por um array sem ela) **só** se a sessão existir **e** for do usuário, devolvendo ‹true›. Caso contrário, lance ‹Error("Sessão não encontrada")›: a **mesma** mensagem para "não existe" e "é de outra pessoa", para não revelar que o id existe.`,
    setup: R`window.__resetDb = function () {
  window.db = {
    sessoes: [
      { id: 1, usuarioId: "ana", topico: "React", minutos: 30 },
      { id: 2, usuarioId: "bruno", topico: "SQL", minutos: 45 },
      { id: 3, usuarioId: "ana", topico: "Inglês", minutos: 20 }
    ]
  };
};
window.__resetDb();`,
    arquivos: { js: R`function exigirUsuarioId(sessao) {
  // TODO: sem sessão, lance Error("Não autenticado")
  return sessao.user.id;
}

function listarSessoes(usuarioId) {
  // TODO: só as do usuário
  return db.sessoes;
}

function excluirSessao(usuarioId, id) {
  // TODO: só exclui se existir E for do usuário
  db.sessoes = db.sessoes.filter(s => s.id !== id);
  return true;
}

console.log(listarSessoes("ana"));
` },
    sol: { js: R`function exigirUsuarioId(sessao) {
  if (!sessao) throw new Error("Não autenticado");
  return sessao.user.id;
}

function listarSessoes(usuarioId) {
  return db.sessoes.filter(s => s.usuarioId === usuarioId);
}

function excluirSessao(usuarioId, id) {
  const alvo = db.sessoes.find(s => s.id === id && s.usuarioId === usuarioId);
  if (!alvo) throw new Error("Sessão não encontrada");
  db.sessoes = db.sessoes.filter(s => s !== alvo);
  return true;
}

console.log(listarSessoes("ana"));
` },
    dica: R`Em ‹excluirSessao›, procure com as duas condições juntas: ‹db.sessoes.find(s => s.id === id && s.usuarioId === usuarioId)›. Se não achar, lance o erro; se achar, filtre.`,
    testes: [
      { d: "exigirUsuarioId devolve o id ou lança \"Não autenticado\"", f: R`__resetDb(); if (exigirUsuarioId({ user: { id: "ana" } }) !== "ana") return "Com sessão, devolva sessao.user.id."; try { exigirUsuarioId(null); return "Com sessão null, deveria lançar erro."; } catch (e) { return /Não autenticado/.test(e.message) || "A mensagem deve ser \"Não autenticado\" (veio: " + e.message + ")"; }` },
      { d: "listarSessoes mostra só as do usuário", f: R`__resetDb(); const ids = listarSessoes("ana").map(s => s.id).join(","); return ids === "1,3" || "Para ana esperava ids 1,3; vieram " + ids` },
      { d: "bruno NÃO consegue excluir a sessão da ana", f: R`__resetDb(); let erro = null; try { excluirSessao("bruno", 1); } catch (e) { erro = e; } if (!db.sessoes.some(s => s.id === 1)) return "A sessão 1 (da ana) foi apagada pelo bruno!"; return (erro && /Sessão não encontrada/.test(erro.message)) || "Deveria lançar Error(\"Sessão não encontrada\")."` },
      { d: "ana exclui a própria sessão", f: R`__resetDb(); const r = excluirSessao("ana", 3); if (r !== true) return "Deveria devolver true."; return (!db.sessoes.some(s => s.id === 3) && db.sessoes.length === 2) || "A sessão 3 deveria ter sido removida (e só ela)."` },
      { d: "id inexistente dá a MESMA mensagem", f: R`__resetDb(); try { excluirSessao("ana", 99); return "Com id inexistente, deveria lançar erro."; } catch (e) { return e.message === "Sessão não encontrada" || "Use exatamente a mesma mensagem: Sessão não encontrada"; }` },
    ],
  },
  quiz: [
    { p: "O proxy.ts verifica se existe o cookie de sessão. Isso basta para proteger os dados?", o: ["Sim, é a proteção principal", "Sim, desde que o matcher esteja certo", "Sim, porque roda antes de qualquer rota", "Não: ele só faz um redirecionamento rápido; a verificação real (getSession) fica no servidor, em cada página e action"], c: 3, exp: "Um cookie pode existir e estar expirado ou ser falso. Só o servidor, consultando a sessão, sabe se ela é válida." },
    { p: "Por que excluirSessao devolve a mesma mensagem para \"não existe\" e \"é de outro usuário\"?", o: ["Para não revelar a um atacante quais ids existem", "Para economizar código", "Porque o banco não sabe a diferença", "Porque o Drizzle só devolve um tipo de erro"], c: 0, exp: "Mensagens diferentes permitiriam descobrir, por tentativa, quais registros existem." },
    { p: "Por que foi preciso recriar o banco local ao ligar usuario_id a user.id?", o: ["Porque os dados \"demo\" não tinham usuário correspondente e violariam a nova chave estrangeira", "Porque o Better Auth apaga tudo", "Porque o Drizzle não faz alter table", "Porque o Postgres não aceita chaves estrangeiras para tabelas do Better Auth"], c: 0, exp: "Uma FK exige que todo ‹usuario_id› exista em ‹user›. No ambiente local, recriar é o caminho simples; em produção seria preciso migrar os dados." },
  ],
  pc: [
    "Instale ‹better-auth›, configure ‹BETTER_AUTH_SECRET› e ‹BETTER_AUTH_URL› no ‹.env.local› (e no ‹.env.example›, sem o valor real).",
    "Crie ‹lib/auth.ts›, ‹lib/auth-client.ts› e ‹app/api/auth/[...all]/route.ts›.",
    "Rode o CLI do Better Auth para gerar ‹db/auth-schema.ts›, altere ‹db/schema.ts› e recrie o banco local (‹down -v›, ‹up -d›, ‹db:generate›, ‹db:migrate›).",
    "Troque ‹lib/usuario.ts›, crie a tela ‹/entrar›, o ‹BotaoSair›, o cabeçalho final e o ‹proxy.ts›.",
    "Cadastre-se, rode ‹pnpm db:seed seu@email.com›, saia e entre de novo. Crie uma segunda conta e confira que ela não vê os dados da primeira.",
    "Commit e push.",
    "Rode ‹node conferir-next.mjs›: tudo até **projeto-7** deve aparecer com ✓ (com ‹--rodar›, ele também roda typecheck, testes e build).",
  ],
  links: [
    { t: "Better Auth: Installation", u: "https://www.better-auth.com/docs/installation" },
    { t: "Better Auth: Next.js", u: "https://www.better-auth.com/docs/integrations/next" },
    { t: "Better Auth: Drizzle adapter", u: "https://www.better-auth.com/docs/adapters/drizzle" },
    { t: "Next.js: Authentication", u: "https://nextjs.org/docs/app/guides/authentication" },
    { t: "Auth.js (alternativa)", u: "https://authjs.dev/getting-started" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "projeto-8",
  t: "Testes: Vitest, Testing Library e Playwright",
  min: 50,
  zona: "testes",
  body: R`
## O que testar neste app

Seguindo o "troféu" do módulo 11:

| Camada | O que | Arquivo |
|---|---|---|
| unitário | ‹formatarDuracao›, ‹inicioDaSemana›, schemas do Zod | ‹lib/*.test.ts› |
| componente | ‹ProgressoTopico› (percentual, acessibilidade, "Meta batida!") | ‹components/*.test.tsx› |
| ponta a ponta | cadastrar, criar tópico, registrar sessão | ‹e2e/fluxo.spec.ts› |

Server Components assíncronos (as páginas) e Server Actions ficam cobertos pelo E2E, que exercita o app de verdade com banco.

## Vitest

~~~bash | dependências
pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom vite-tsconfig-paths
~~~

~~~ts | vitest.config.mts
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["lib/**/*.test.ts", "components/**/*.test.tsx"],
  },
});
~~~

~~~ts | vitest.setup.ts
import "@testing-library/jest-dom/vitest";
~~~

~~~json | package.json (scripts)
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run",
    "e2e": "playwright test"
  }
}
~~~

O ‹vite-tsconfig-paths› faz o Vitest entender o alias ‹@/›. O ‹include› evita que o Vitest tente rodar os arquivos do Playwright.

## Testes unitários

~~~ts | lib/datas.test.ts
import { describe, expect, it } from "vitest";
import { inicioDaSemana } from "./datas";

describe("inicioDaSemana", () => {
  it("volta para a segunda-feira", () => {
    expect(inicioDaSemana("2026-12-10")).toBe("2026-12-07"); // quinta
  });
  it("segunda-feira é o próprio dia", () => {
    expect(inicioDaSemana("2026-12-07")).toBe("2026-12-07");
  });
  it("domingo pertence à semana que começou na segunda anterior", () => {
    expect(inicioDaSemana("2026-12-13")).toBe("2026-12-07");
  });
  it("atravessa a virada do mês", () => {
    expect(inicioDaSemana("2026-12-02")).toBe("2026-11-30");
  });
});
~~~

~~~ts | lib/validacao.test.ts
import { describe, expect, it } from "vitest";
import { sessaoSchema } from "./validacao";

const valida = { topicoId: "1", data: "2026-12-08", minutos: "45", anotacao: "" };

describe("sessaoSchema", () => {
  it("aceita uma sessão válida e converte os números", () => {
    const r = sessaoSchema.safeParse(valida);
    expect(r.success).toBe(true);
    expect(r.data?.minutos).toBe(45);
  });
  it("recusa menos de 5 minutos", () => {
    expect(sessaoSchema.safeParse({ ...valida, minutos: "3" }).success).toBe(false);
  });
  it("recusa tópico vazio", () => {
    expect(sessaoSchema.safeParse({ ...valida, topicoId: "" }).success).toBe(false);
  });
  it("recusa data inválida", () => {
    expect(sessaoSchema.safeParse({ ...valida, data: "31/12/2026" }).success).toBe(false);
  });
});
~~~

Copie também o ‹formatar.test.ts› do módulo 11 (aula de Vitest) para ‹lib/formatar.test.ts›.

## Teste de componente

~~~tsx | components/progresso-topico.test.tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressoTopico } from "./progresso-topico";

describe("ProgressoTopico", () => {
  it("mostra o percentual acessível e o texto do progresso", () => {
    render(<ProgressoTopico nome="React" cor="#0ea5e9" total={90} meta={180} />);
    expect(screen.getByRole("progressbar", { name: "Progresso em React" })).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByText("1h 30min de 3h")).toBeInTheDocument();
    expect(screen.queryByText("Meta batida!")).not.toBeInTheDocument();
  });

  it("limita a 100% e comemora a meta", () => {
    render(<ProgressoTopico nome="SQL" cor="#f59e0b" total={200} meta={120} />);
    expect(screen.getByRole("progressbar", { name: "Progresso em SQL" })).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText("Meta batida!")).toBeInTheDocument();
  });
});
~~~

~~~bash | rodar
pnpm test          # modo observação
pnpm test:run      # uma vez (CI)
~~~

## Playwright (ponta a ponta)

~~~bash | instalar
pnpm create playwright
# TypeScript; pasta: e2e; GitHub Actions: não (faremos na aula 9); instalar navegadores: sim
~~~

~~~ts | playwright.config.ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["html", { open: "never" }], ["list"]] : "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: process.env.CI ? "pnpm start" : "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
~~~

~~~ts | e2e/fluxo.spec.ts
import { expect, test } from "@playwright/test";

test("cadastro, tópico e sessão", async ({ page }) => {
  const email = "e2e-" + Date.now() + "@exemplo.com";

  // cadastro
  await page.goto("/entrar");
  await page.getByRole("button", { name: "Não tem conta? Cadastre-se" }).click();
  await page.getByLabel("Nome").fill("Pessoa de Teste");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill("senha-de-teste-123");
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(page.getByRole("heading", { name: "Meu diário" })).toBeVisible();

  // tópico
  await page.getByRole("link", { name: "Tópicos" }).click();
  await page.getByLabel("Nome do tópico").fill("Playwright");
  await page.getByLabel("Meta semanal (min)").fill("60");
  await page.getByRole("button", { name: "Criar tópico" }).click();
  await expect(page.getByText("Tópico criado!")).toBeVisible();

  // sessão
  await page.getByRole("link", { name: "Diário de Estudos" }).click();
  await page.getByLabel("Tópico").selectOption({ label: "Playwright" });
  await page.getByLabel("Minutos").fill("45");
  await page.getByRole("button", { name: "Registrar" }).click();
  await expect(page.getByRole("status")).toHaveText("Sessão registrada!");
  await expect(page.getByRole("progressbar", { name: "Progresso em Playwright" })).toHaveAttribute("aria-valuenow", "75");
});
~~~

Cada execução cria um usuário novo (e-mail com ‹Date.now()›), então o teste não depende de dados anteriores. Rode com o banco local no ar:

~~~bash | rodar o E2E
pnpm e2e
pnpm exec playwright test --ui     # modo visual
~~~

>💡 O teste usa os **labels** e **nomes de botões** do app. Se ele não acha "Minutos", um leitor de tela também não acharia. Testes E2E bem escritos são também uma revisão de acessibilidade.

## Laboratório

No laboratório, a função ‹inicioDaSemana› está pronta e você escreve os testes. O verificador roda seus testes contra três versões com bugs reais de datas (domingo, segunda-feira e virada de mês).
`,
  lab: {
    tipo: "js",
    enun: R`A função ‹inicioDaSemana(data)› (a mesma do ‹lib/datas.ts›) já existe nesta página: recebe ‹"AAAA-MM-DD"› e devolve a **segunda-feira** daquela semana. Calendário de referência: **2026-12-07 é segunda-feira**, 12-10 é quinta, 12-13 é domingo, 12-02 é quarta.

Escreva testes com ‹describe›, ‹it› e ‹expect(...).toBe(...)›:

1. pelo menos **4 testes**, todos passando;
2. eles devem **pegar três bugs**: uma versão que erra o **domingo**, uma que erra quando a data **já é segunda** e uma que quebra na **virada do mês**.

Não declare a função ‹inicioDaSemana›: só teste.`,
    setup: RUNNER + R`
window.inicioDaSemana = function (data) {
  var d = new Date(data + "T00:00:00Z");
  var voltar = (d.getUTCDay() + 6) % 7;
  return new Date(d.getTime() - voltar * 86400000).toISOString().slice(0, 10);
};
window.__bugs = {
  domingo: function (data) {
    var d = new Date(data + "T00:00:00Z");
    var voltar = d.getUTCDay() - 1;
    return new Date(d.getTime() - voltar * 86400000).toISOString().slice(0, 10);
  },
  segunda: function (data) {
    var d = new Date(data + "T00:00:00Z");
    var voltar = ((d.getUTCDay() + 6) % 7) || 7;
    return new Date(d.getTime() - voltar * 86400000).toISOString().slice(0, 10);
  },
  mes: function (data) {
    var d = new Date(data + "T00:00:00Z");
    var voltar = (d.getUTCDay() + 6) % 7;
    var dia = Number(data.slice(8, 10)) - voltar;
    return data.slice(0, 8) + String(dia).padStart(2, "0");
  }
};
`,
    arquivos: { js: R`describe("inicioDaSemana", () => {
  it("volta da quarta para a segunda", () => {
    expect(inicioDaSemana("2026-12-09")).toBe("2026-12-07");
  });

  // TODO: domingo (2026-12-13)
  // TODO: a própria segunda (2026-12-07)
  // TODO: virada do mês (2026-12-02 deve dar 2026-11-30)
});
` },
    sol: { js: R`describe("inicioDaSemana", () => {
  it("volta da quarta para a segunda", () => {
    expect(inicioDaSemana("2026-12-09")).toBe("2026-12-07");
  });

  it("domingo pertence à semana que começou na segunda anterior", () => {
    expect(inicioDaSemana("2026-12-13")).toBe("2026-12-07");
  });

  it("segunda-feira é o próprio dia", () => {
    expect(inicioDaSemana("2026-12-07")).toBe("2026-12-07");
  });

  it("atravessa a virada do mês", () => {
    expect(inicioDaSemana("2026-12-02")).toBe("2026-11-30");
  });
});
` },
    dica: R`Três testes resolvem: ‹inicioDaSemana("2026-12-13")› deve ser ‹"2026-12-07"›; ‹inicioDaSemana("2026-12-07")› deve ser ‹"2026-12-07"›; ‹inicioDaSemana("2026-12-02")› deve ser ‹"2026-11-30"›.`,
    testes: [
      { d: "Pelo menos 4 testes, todos passando", f: R`const r = await __esperar(); if (r.length < 4) return "Encontrei " + r.length + " teste(s); escreva pelo menos 4."; const f = r.filter(x => !x.ok); return f.length === 0 || "Falharam com a função correta: " + f.map(x => x.nome + " (" + x.erro + ")").join("; ")` },
      { d: "Pegam o bug do **domingo**", f: R`const r = await __reexecutar(t.src.js, { inicioDaSemana: __bugs.domingo }); return r.some(x => !x.ok) || "A versão que erra o domingo passou. Teste 2026-12-13."` },
      { d: "Pegam o bug da **segunda-feira**", f: R`const r = await __reexecutar(t.src.js, { inicioDaSemana: __bugs.segunda }); return r.some(x => !x.ok) || "A versão que erra quando a data já é segunda passou. Teste 2026-12-07."` },
      { d: "Pegam o bug da **virada do mês**", f: R`const r = await __reexecutar(t.src.js, { inicioDaSemana: __bugs.mes }); return r.some(x => !x.ok) || "A versão que quebra na virada do mês passou. Teste 2026-12-02."` },
    ],
  },
  quiz: [
    { p: "Por que o teste E2E cria um e-mail novo com Date.now() a cada execução?", o: ["Para deixar o teste mais lento", "Porque o Better Auth exige", "Porque o Playwright não aceita e-mails repetidos", "Para o teste não depender de dados de execuções anteriores (independência)"], c: 3, exp: "Testes que criam os próprios dados podem rodar em qualquer ordem, em paralelo e repetidas vezes." },
    { p: "Por que as Server Actions deste app são cobertas pelo E2E e não por testes de componente?", o: ["Porque não dá para testá-las", "Porque dependem de banco, sessão e do runtime do Next; o E2E exercita tudo isso de verdade", "Porque o Vitest não suporta TypeScript", "Porque Server Actions não podem ser importadas em testes"], c: 1, exp: "O Vitest não tem bom suporte a Server Components assíncronos e Server Actions; o caminho recomendado é testar a lógica pura em unitários e o fluxo completo com Playwright." },
    { p: "Para que serve o vite-tsconfig-paths na configuração do Vitest?", o: ["Para compilar CSS", "Para rodar o Playwright", "Para o Vitest entender o alias @/ definido no tsconfig", "Para o Vitest ler as variáveis do .env"], c: 2, exp: "Sem ele, imports como ‹@/lib/formatar› falham nos testes." },
  ],
  pc: [
    "Instale as dependências de teste e crie ‹vitest.config.mts› e ‹vitest.setup.ts›.",
    "Crie os testes de ‹lib/› e ‹components/›; rode ‹pnpm test:run›.",
    "Quebre ‹inicioDaSemana› de propósito (ex.: troque ‹+ 6› por ‹- 1›) e veja os testes acusarem.",
    "Instale o Playwright, crie ‹playwright.config.ts› e ‹e2e/fluxo.spec.ts›, e rode ‹pnpm e2e› com o banco local no ar.",
    "Adicione ‹test-results/›, ‹playwright-report/› e ‹e2e/.auth/› ao ‹.gitignore›. Commit e push.",
    "Rode ‹node conferir-next.mjs›: tudo até **projeto-8** deve aparecer com ✓ (com ‹--rodar›, ele também roda typecheck, testes e build).",
  ],
  links: [
    { t: "Next.js: Testing com Vitest", u: "https://nextjs.org/docs/app/guides/testing/vitest" },
    { t: "Next.js: Testing com Playwright", u: "https://nextjs.org/docs/app/guides/testing/playwright" },
    { t: "Vitest: Configuração", u: "https://vitest.dev/config/" },
    { t: "Testing Library: jest-dom", u: "https://testing-library.com/docs/ecosystem-jest-dom" },
    { t: "Playwright: Locators", u: "https://playwright.dev/docs/locators" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "projeto-9",
  t: "Deploy, CI e próximos passos",
  min: 50,
  zona: "deploy",
  body: R`
## O caminho até o ar

1. banco de produção no **Neon**;
2. **CI** no GitHub Actions (lint, tipos, testes, build, E2E);
3. projeto na **Vercel** com variáveis de ambiente e migrations no build;
4. proteção da ‹main›;
5. conferir em produção.

>⏳ **Antes:** "subir" o sistema era uma tarefa de sexta à noite, com uma lista de passos manuais num documento, e o banco alterado direto em produção.
> **Hoje:** a partir daqui, todo ‹git push› na main, se passar no CI, vira deploy em produção em poucos minutos. E todo pull request ganha um ambiente de preview.

## 1. Banco de produção (Neon)

1. Crie uma conta em **neon.tech** e um projeto (região próxima: São Paulo, se disponível, ou a mesma região das funções da Vercel).
2. Copie a *connection string* (a versão **pooled**, com ‹-pooler› no host, é a indicada para funções serverless).
3. Aplique as migrations nele uma primeira vez a partir do seu PC (temporariamente, aponte a variável para o Neon):

~~~bash | no PowerShell, só nesta janela
$env:DATABASE_URL="postgres://usuario:senha@ep-xxx-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require"
pnpm db:migrate
~~~

>💡 A Vercel tem integração com o Neon (no Marketplace do painel): ela cria o banco e preenche a ‹DATABASE_URL› sozinha, inclusive com um **branch do banco por preview**. Vale a pena usar.

## 2. CI no GitHub Actions

Um job só, com um Postgres descartável como serviço, rodando tudo do mais barato ao mais caro:

~~~txt | .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  ci:
    runs-on: ubuntu-latest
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
      BETTER_AUTH_SECRET: segredo-apenas-para-o-ci-com-mais-de-32-caracteres
      BETTER_AUTH_URL: http://localhost:3000
    steps:
      - uses: actions/checkout@v5
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v5
        with:
          node-version: 24
          cache: pnpm

      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm test:run
      - run: pnpm db:migrate
      - run: pnpm build
      - run: pnpm exec playwright install --with-deps chromium
      - run: pnpm e2e

      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: relatorio-playwright
          path: playwright-report/
          retention-days: 7
~~~

Os valores do ‹env› acima são de um banco **descartável** que só existe durante o job, por isso podem ficar no arquivo. Segredos reais (como a URL do Neon) nunca entram aqui; se algum dia o CI precisar deles, use ‹${D}{ secrets.NOME }}› e cadastre em **Settings → Secrets and variables → Actions**.

## 3. Projeto na Vercel

1. **Add New → Project**, importe o repositório ‹diario-estudos›. O preset "Next.js" é detectado.
2. Em **Environment Variables**, cadastre para **Production**:

| Variável | Valor |
|---|---|
| ‹DATABASE_URL› | a connection string pooled do Neon |
| ‹BETTER_AUTH_SECRET› | um segredo **novo** (não reaproveite o do seu PC) |
| ‹BETTER_AUTH_URL› | a URL de produção, ex.: ‹https://diario-estudos.vercel.app› |

3. Em **Build and Deployment → Build Command**, use ‹pnpm db:migrate && pnpm build›. Assim, cada deploy aplica as migrations pendentes antes do build.
4. Clique em **Deploy**. Em um ou dois minutos, o app está no ar.

>! Se usar a mesma ‹DATABASE_URL› em **Preview**, os previews vão aplicar migrations e gravar dados no banco de produção. Use um banco separado (ou a integração do Neon, que cria um branch por preview). Para o login funcionar nas URLs de preview, que mudam a cada deploy, veja as opções de ‹baseURL› e ‹trustedOrigins› na documentação do Better Auth.

## 4. Proteger a main

Em **Settings → Branches → Add rule** (ou *Rulesets*) no GitHub: para ‹main›, exija pull request e o status check **CI** antes do merge. A partir daí, o fluxo de trabalho é:

~~~bash | o ciclo de uma mudança
git switch -c melhora-painel
# ...altera, testa localmente...
git commit -am "painel: mostra sequência de dias"
git push -u origin melhora-painel
# abra o PR no GitHub: CI roda, Vercel comenta o link do preview
# revisou e está verde? merge -> deploy em produção
~~~

## 5. Conferir em produção

- [ ] cadastro, login e sair funcionam na URL de produção
- [ ] criar tópico, registrar, editar e excluir sessão
- [ ] uma segunda conta não vê os dados da primeira
- [ ] Lighthouse (Performance, Accessibility, SEO) acima de 90 no painel e no ‹/entrar›
- [ ] **Logs** da Vercel sem erros ao navegar
- [ ] se configurou o Sentry (módulo 12), um erro de teste chega ao painel

## Próximos passos: ideias de evolução

Cada ideia abaixo exercita uma parte do curso. Escolha uma por semana e faça num branch, com PR, CI e preview:

| Ideia | O que você pratica |
|---|---|
| **Sequência de dias** estudados no topo do painel (a função ‹sequencia› do laboratório de TDD do módulo 11) | TDD, consulta SQL de datas distintas |
| **Gráfico** de minutos por dia nas últimas 4 semanas | ‹generate_series› no Postgres, biblioteca de gráficos em componente cliente |
| **Filtros** na lista (por tópico, por período) guardados na URL (‹searchParams›) | Server Components, URL como estado |
| **Paginação** das sessões | ‹limit›/‹offset› ou cursor |
| **Exportar CSV** das sessões | Route Handler devolvendo ‹text/csv› |
| **Modo escuro** com alternância | variáveis de tema do shadcn, ‹next-themes› |
| **Login com GitHub** | provedor social do Better Auth |
| **Resumo da semana com IA** a partir das anotações | AI SDK no servidor, rate limit, chave só no servidor (módulo 12) |
| **PWA**: instalar no celular e registrar offline | manifest, service worker |
| **Lembrete por e-mail** se não estudou no dia | tarefa agendada (Vercel Cron), serviço de e-mail |

>💡 Coloque o link do app e do repositório no seu currículo e no LinkedIn, com um README que explique a stack, mostre uma captura de tela e liste como rodar localmente. Um projeto completo, testado e no ar diz mais do que qualquer lista de tecnologias.

Parabéns: você saiu do FTP e do ‹index.php› para um app full stack moderno, tipado, testado, com CI e deploy contínuo. O resto é prática.
`,
  lab: {
    tipo: "js",
    enun: R`Antes de clicar em **Deploy**, revise as variáveis de produção. Escreva ‹conferirVariaveis(prod, dev)›: recebe as variáveis de produção e as do seu PC (objetos ‹{ NOME: "valor" }›) e devolve a **lista de problemas**, nesta ordem:

1. para cada uma de ‹DATABASE_URL›, ‹BETTER_AUTH_SECRET› e ‹BETTER_AUTH_URL› que faltar (ou vier vazia): ‹"falta NOME"›;
2. ‹DATABASE_URL› com ‹localhost› ou ‹127.0.0.1›: ‹"DATABASE_URL aponta para o seu PC"›;
3. ‹DATABASE_URL› sem ‹-pooler› no endereço: ‹"DATABASE_URL não é a pooled do Neon"›;
4. ‹BETTER_AUTH_SECRET› com menos de 32 caracteres: ‹"BETTER_AUTH_SECRET curto"›;
5. ‹BETTER_AUTH_SECRET› igual ao do seu PC: ‹"BETTER_AUTH_SECRET reaproveitado do PC"›;
6. ‹BETTER_AUTH_URL› que não começa com ‹https://›: ‹"BETTER_AUTH_URL sem https"›;
7. cada variável que começa com ‹NEXT_PUBLIC_› e tem ‹SECRET›, ‹TOKEN› ou ‹KEY› no nome (em ordem alfabética): ‹"NOME vai parar no navegador"› (tudo que é ‹NEXT_PUBLIC_› entra no JavaScript que o navegador baixa).

As regras 2 a 6 só valem quando a variável existe. Guarde em ‹problemas› o resultado para ‹PROD› e ‹DEV›.`,
    arquivos: { js: R`const DEV = {
  DATABASE_URL: "postgres://diario:diario@localhost:5432/diario",
  BETTER_AUTH_SECRET: "segredo-de-desenvolvimento-com-mais-de-32-caracteres",
  BETTER_AUTH_URL: "http://localhost:3000",
};

const PROD = {
  DATABASE_URL: "postgres://usuario:senha@ep-calmo-rio-123456.sa-east-1.aws.neon.tech/diario",
  BETTER_AUTH_SECRET: "segredo-de-desenvolvimento-com-mais-de-32-caracteres",
  BETTER_AUTH_URL: "http://diario-estudos.vercel.app",
  NEXT_PUBLIC_STRIPE_SECRET_KEY: "sk_live_123",
};

function conferirVariaveis(prod, dev) {
  const problemas = [];
  // TODO: as 7 regras, nesta ordem
  return problemas;
}

const problemas = conferirVariaveis(PROD, DEV);
problemas.forEach((p) => console.log("✗ " + p));
` },
    sol: { js: R`const DEV = {
  DATABASE_URL: "postgres://diario:diario@localhost:5432/diario",
  BETTER_AUTH_SECRET: "segredo-de-desenvolvimento-com-mais-de-32-caracteres",
  BETTER_AUTH_URL: "http://localhost:3000",
};

const PROD = {
  DATABASE_URL: "postgres://usuario:senha@ep-calmo-rio-123456.sa-east-1.aws.neon.tech/diario",
  BETTER_AUTH_SECRET: "segredo-de-desenvolvimento-com-mais-de-32-caracteres",
  BETTER_AUTH_URL: "http://diario-estudos.vercel.app",
  NEXT_PUBLIC_STRIPE_SECRET_KEY: "sk_live_123",
};

function conferirVariaveis(prod, dev) {
  const problemas = [];
  for (const nome of ["DATABASE_URL", "BETTER_AUTH_SECRET", "BETTER_AUTH_URL"]) {
    if (!prod[nome]) problemas.push("falta " + nome);
  }
  const db = prod.DATABASE_URL, segredo = prod.BETTER_AUTH_SECRET, url = prod.BETTER_AUTH_URL;
  if (db && /localhost|127\.0\.0\.1/.test(db)) problemas.push("DATABASE_URL aponta para o seu PC");
  if (db && !db.includes("-pooler")) problemas.push("DATABASE_URL não é a pooled do Neon");
  if (segredo && segredo.length < 32) problemas.push("BETTER_AUTH_SECRET curto");
  if (segredo && segredo === dev.BETTER_AUTH_SECRET) problemas.push("BETTER_AUTH_SECRET reaproveitado do PC");
  if (url && !url.startsWith("https://")) problemas.push("BETTER_AUTH_URL sem https");
  for (const nome of Object.keys(prod).sort()) {
    if (nome.startsWith("NEXT_PUBLIC_") && /SECRET|TOKEN|KEY/.test(nome)) problemas.push(nome + " vai parar no navegador");
  }
  return problemas;
}

const problemas = conferirVariaveis(PROD, DEV);
problemas.forEach((p) => console.log("✗ " + p));
` },
    dica: R`Comece pelas que faltam, com um ‹for› sobre os três nomes e ‹if (!prod[nome])›. Depois, uma linha por regra, sempre com ‹if (db && ...)› para só conferir o que existe. Para a regra 7: ‹Object.keys(prod).sort()›, ‹nome.startsWith("NEXT_PUBLIC_")› e ‹/SECRET|TOKEN|KEY/.test(nome)›.`,
    testes: [
      { d: "acha os 4 problemas do ‹PROD› de exemplo, na ordem", f: R`const esp = ["DATABASE_URL não é a pooled do Neon", "BETTER_AUTH_SECRET reaproveitado do PC", "BETTER_AUTH_URL sem https", "NEXT_PUBLIC_STRIPE_SECRET_KEY vai parar no navegador"];
return JSON.stringify(problemas) === JSON.stringify(esp) || "Esperava " + JSON.stringify(esp) + "; veio " + JSON.stringify(problemas);` },
      { d: "um ambiente certo não tem problema nenhum", f: R`const ok = { DATABASE_URL: "postgres://u:s@ep-x-pooler.sa-east-1.aws.neon.tech/diario", BETTER_AUTH_SECRET: "x".repeat(40), BETTER_AUTH_URL: "https://diario.vercel.app", NEXT_PUBLIC_APP_NAME: "Diário" };
const r = conferirVariaveis(ok, DEV);
return r.length === 0 || "Este ambiente está certo (NEXT_PUBLIC_APP_NAME não é segredo), mas veio " + JSON.stringify(r);` },
      { d: "aponta o que falta e o banco no PC", f: R`const r = conferirVariaveis({ DATABASE_URL: "postgres://diario:diario@localhost:5432/diario-pooler" }, DEV);
const esp = ["falta BETTER_AUTH_SECRET", "falta BETTER_AUTH_URL", "DATABASE_URL aponta para o seu PC"];
return JSON.stringify(r) === JSON.stringify(esp) || "Esperava " + JSON.stringify(esp) + "; veio " + JSON.stringify(r) + ". Regras 2 a 6 só valem para variáveis que existem.";` },
      { d: "segredo curto e variável vazia", f: R`const r = conferirVariaveis({ DATABASE_URL: "", BETTER_AUTH_SECRET: "curto", BETTER_AUTH_URL: "https://a.app" }, DEV);
const esp = ["falta DATABASE_URL", "BETTER_AUTH_SECRET curto"];
return JSON.stringify(r) === JSON.stringify(esp) || "Esperava " + JSON.stringify(esp) + "; veio " + JSON.stringify(r) + ". Valor vazio conta como faltando.";` },
    ],
  },
  quiz: [
    { p: "Por que usar a connection string \"pooled\" do Neon na Vercel?", o: ["É mais barata", "É obrigatória para SSL", "Porque só ela aceita conexões fora dos Estados Unidos", "Funções serverless abrem muitas conexões curtas; o pooler evita esgotar o limite de conexões do Postgres"], c: 3, exp: "Cada instância de função pode abrir conexões. O pooler (PgBouncer) as reaproveita, protegendo o banco." },
    { p: "Qual o efeito do Build Command \"pnpm db:migrate && pnpm build\"?", o: ["Recria o banco a cada deploy", "Roda o seed em produção", "Roda as migrations só depois que o deploy estiver no ar", "Aplica as migrations pendentes antes de cada build de deploy"], c: 3, exp: "O drizzle-kit aplica só o que ainda não foi aplicado, na ordem. Se a migration falhar, o build para e o deploy anterior continua no ar." },
    { p: "Por que não usar a mesma DATABASE_URL de produção nos previews?", o: ["Porque a Vercel não deixa", "Porque o preview não tem internet", "Porque o banco de produção é lento demais para previews", "Porque previews rodariam migrations e gravariam dados de teste no banco de produção"], c: 3, exp: "Previews são para testar mudanças, inclusive de schema. Eles precisam de um banco isolado (ou um branch do Neon)." },
  ],
  pc: [
    "Crie o banco no Neon e rode ‹pnpm db:migrate› apontando para ele.",
    "Crie ‹.github/workflows/ci.yml›, faça push e acompanhe na aba **Actions** até ficar verde.",
    "Importe o projeto na Vercel, cadastre as variáveis de Production e o Build Command com as migrations; faça o deploy.",
    "Proteja a ‹main› exigindo o check **CI**.",
    "Percorra o checklist de produção e rode o Lighthouse na URL pública.",
    "Abra um PR com uma das ideias de evolução e veja CI + preview funcionando juntos.",
    "Rode ‹node conferir-next.mjs›: tudo até **projeto-9** deve aparecer com ✓ (com ‹--rodar›, ele também roda typecheck, testes e build).",
  ],
  links: [
    { t: "Vercel: Deploying Next.js", u: "https://vercel.com/docs/frameworks/full-stack/nextjs" },
    { t: "Vercel: Environment Variables", u: "https://vercel.com/docs/environment-variables" },
    { t: "Neon: conectar pela Vercel", u: "https://neon.com/docs/guides/vercel-overview" },
    { t: "GitHub Actions: documentação", u: "https://docs.github.com/actions" },
    { t: "Drizzle: migrations", u: "https://orm.drizzle.team/docs/migrations" },
    { t: "Better Auth: opções (baseURL, trustedOrigins)", u: "https://www.better-auth.com/docs/reference/options" },
  ],
},

  ]
});
}
