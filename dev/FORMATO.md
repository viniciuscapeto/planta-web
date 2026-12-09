# Planta Web: formato dos módulos de aula

Plataforma estática (GitHub Pages) para estudar **frontend e full stack moderno** (2026). Público:
1. principal: um profissional (hoje DBA, PT-BR) que **já foi dev com tecnologias antigas** (PHP, jQuery, ASP/WebForms, HTML com tabelas, FTP) e quer entender o desenvolvimento web moderno, com React, Next.js e full stack;
2. qualquer pessoa que queira aprender do começo. O texto não pode exigir conhecimento prévio de web moderna, mas pode supor lógica de programação.

Idioma: **português do Brasil**, tom direto e amigável, tratando o leitor por "você". Frases claras, sem enrolação, sem emojis no meio do texto (só nos rótulos já previstos). Nomes técnicos em inglês quando são o nome real (hook, props, build, deploy), explicados na primeira vez.

## Arquivo

Cada módulo é um arquivo `aulas/<id-do-arquivo>.js` com exatamente este esqueleto:

```js
{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];
M.push({
  id: "react",                 // id do módulo (curto, sem espaços)
  n: 6,                        // número de ordem (0..13)
  t: "React: fundamentos",     // título
  zona: "react",               // zona da Planta (lista abaixo)
  fase: 3,                     // fase do plano (lista abaixo)
  resumo: "Uma frase sobre o que o módulo ensina.",
  aulas: [ /* aulas */ ]
});
}
```

O bloco `{ ... }` externo isola as constantes. Os arquivos são carregados com `<script>` comum, **não** como módulo ES.

## Aula

```js
{
  id: "react-3",               // único em toda a plataforma: <id do módulo>-<n>
  t: "Estado com useState",    // título
  min: 30,                     // minutos estimados (leitura + laboratório)
  zona: "estado",              // opcional: zona específica se diferente da do módulo
  body: R`...markdown...`,     // explicação
  lab: { ... },                // opcional (mas desejado): exercício com correção automática
  quiz: [ { p: "pergunta", o: ["opção A", "opção B", "opção C"], c: 1, exp: "por que a B" } ],
  pc: [ "passo no computador (markdown curto)", "..." ],   // opcional: tarefas fora do navegador
  links: [ { t: "react.dev: useState", u: "https://react.dev/reference/react/useState" } ]  // documentação oficial
}
```

### ARMADILHAS de String.raw (importante)
- Use **quebras de linha reais**. Dentro de R`...`, `\n` NÃO vira quebra de linha; fica uma barra e um n literais.
- **Crase (`) não pode aparecer** dentro de R`...`, porque fecha a string. Para código inline no texto use **‹código›** (aspas angulares simples U+2039/U+203A). Em blocos de código use `~~~`.
- Se o código de um laboratório precisar de template literal JS (crase), monte a string concatenando: `R`const s = ` + "`" + R`Olá ${nome}` + "`" + R`;`` ou, melhor, evite template literal no código do aluno.
- `${` dentro de R`...` é interpolação! Para escrever `${x}` literal, use `${"${"}x}`: ou seja, `R`Olá ${"${"}nome}``. Evite quando der (prefira concatenação com + no exemplo).

## Markdown suportado no `body`, no `enun` e no `exp`

- `## Título`, `### Subtítulo`. Não use `#` sozinho, porque o título da aula já é o h1.
- parágrafos (linhas seguidas viram um parágrafo; linha em branco separa)
- listas `- item` e `1. item`; checklist `- [ ] item`
- `**negrito**`, `*itálico*`, `‹código›`, `[texto](https://url)`
- tabelas com barras: `| A | B |` + `|---|---|` + linhas
- chamadas (a linha começa com `>`):
  - `> texto`: nota
  - `>! texto`: atenção/armadilha
  - `>⏳ texto`: **Antes × hoje**. Use bastante: compare com o jeito antigo (jQuery, PHP, ASP, FTP, tabelas de layout, XMLHttpRequest, var, Grunt/Gulp, Bower etc.)
  - `>💡 texto`: dica
  - linhas seguintes começando com `> ` continuam a mesma chamada
- bloco de código estático: ~~~lang | rótulo opcional (lang: html, css, js, jsx, ts, tsx, sql, bash, json, txt)
  - rótulo com "antes"/"antigamente"/ano 19xx-2019 fica com estilo de código antigo; com "hoje"/"moderno"/"2026" fica com estilo moderno, ideal para comparar lado a lado.
- **bloco executável**: ~~~live <tipo> | rótulo opcional. O leitor edita e roda. Tipos:
  - `web`: um documento HTML só (pode ter `<style>` e `<script>` dentro). É mostrado renderizado + console.
  - `js`: JavaScript clássico; mostra o console. Use console.log para mostrar resultados.
  - `ts`: TypeScript. O código roda com os tipos removidos (Babel), mas a página também roda o **compilador TypeScript de verdade** (modo strict) e mostra os erros de tipo embaixo do bloco. O validador exige que todo bloco `live ts` passe sem erro de tipo; se o objetivo for mostrar um erro de propósito, ponha "erro" ou "errado" no rótulo (`~~~live ts | erro de propósito`).
  - `react`: um arquivo App.jsx com `export default function App()`. Pode importar de "react" (useState, useEffect…). **Não** pode importar outros pacotes nem arquivos.
  - `tsx`: igual ao react, em TypeScript.
  - `sql`: PostgreSQL real (PGlite) rodando no navegador. O banco começa vazio: crie as tabelas no próprio bloco. Só roda quando o leitor aperta Rodar.
  Blocos `live` (exceto sql) rodam sozinhos ao aparecer. **Não podem gerar erro no console** (o validador acusa), a menos que o objetivo seja mostrar um erro; nesse caso use bloco estático.

Use blocos `live` com generosidade: o leitor deve **mexer** no código. Ideal: 1 a 3 por aula.

## Laboratório (`lab`)

```js
lab: {
  tipo: "react",                      // web | js | ts | react | sql
  enun: R`O que fazer (markdown). Seja específico: nomes de elementos, textos e funções que serão verificados.`,
  arquivos: { jsx: R`código inicial` },  // ponto de partida (deve FALHAR em pelo menos um teste)
  sol: { jsx: R`solução completa` },     // deve PASSAR em todos os testes
  setup: R`...`,                         // opcional (ver abaixo)
  dica: R`dica em markdown`,             // opcional, recomendado
  testes: [ { d: "descrição curta do que é verificado", f: R`corpo de função async que recebe t` } ]
}
```

### Labs `ts` e `react` em `.tsx`: checagem de tipos

Num lab `tipo: "ts"`, ou num lab `tipo: "react"` cujos arquivos usam a chave `tsx`, a lista de itens começa com um item automático, **"Sem erros de tipo (strict)"**: o código do aluno passa pelo compilador TypeScript (strict) na página. Depois vêm os itens de `tipos` (opcional) e, por fim, os `testes` de comportamento.

```js
tipos: [
  { d: "soma('a', 1) é erro de tipo", codigo: R`soma("a", 1);`, espera: "erro", erroTS: 2345 },
  { d: "soma(1, 2) é number", codigo: R`const n: number = soma(1, 2);`, espera: "ok" },
  { d: "sem any escrito à mão", semAny: true },        // ou semAny: "nomeDaFuncao" (ou uma lista)
],
dts: R`declare function buscar(id: number): Promise<string>;`, // opcional: declarações extras visíveis ao aluno
```

- `codigo`: um trecho que é colado **depois** do código do aluno (num bloco próprio) e checado junto. Serve para provar que os tipos do aluno estão certos: o que deve compilar (`espera: "ok"`, o padrão) e o que deve ser recusado (`espera: "erro"`).
- `erroTS`: opcional, o código (ou lista de códigos) do erro esperado, ex.: 2345 (argumento de tipo errado), 2322 (atribuição), 2339 (propriedade não existe). Sem ele, qualquer erro no trecho conta.
- `semAny`: confere que não há `any` escrito à mão no arquivo todo (`true`) ou nas declarações com esses nomes.
- `msg`: opcional, troca a mensagem padrão de falha.
- O código inicial normalmente compila mas tem tipos frouxos (sem anotação, `any`), e falha em algum item de `tipos`.
- Em `.tsx`, a página baixa os tipos reais do React (`@types/react` 19.1 e `csstype`, só quando um lab `.tsx` roda), com `jsx: react-jsx` e `moduleResolution: bundler`, como num projeto Vite. Nos trechos de `tipos` pode haver JSX, por exemplo ``codigo: R`const c = <Cartao />;`, espera: "erro", erroTS: 2741`` (falta uma prop obrigatória).

Chaves de `arquivos`/`sol` por tipo:
- `web`: `html` (conteúdo do body OU documento inteiro), `css`, `js`. Inclua só as que o exercício usa, mas **a mesma chave em arquivos e sol**. Ex.: `{ html: ..., css: ... }`.
- `js`: `js` (pode ter `html` também, que vira o body)
- `ts`: `ts`
- `react`: `jsx` (ou `tsx`), `css` opcional
- `sql`: `sql`

`setup` (opcional):
- web/js/ts/react: JavaScript clássico executado **antes** do código do aluno. Útil para simular uma API: sobrescreva `window.fetch` com dados falsos (não dependa de APIs externas nos labs).
- sql: SQL executado antes da consulta do aluno (cria e popula as tabelas). O aluno não vê o setup, então **descreva as tabelas no enunciado**.

### Testes
Cada `f` é o corpo de uma **função async** que recebe `t` e deve `return true` (passou) ou `return "mensagem explicando o que falta"` (falhou). `false`/undefined também falham (com a descrição `d`). Exceções viram falha com a mensagem do erro. Rodam dentro do iframe, depois que o código do aluno executou.

Ajudantes em `t`:
- `t.$(sel)`, `t.$$(sel)` (array), `t.text(sel)` (texto sem espaços repetidos), `t.css(sel, "propriedade")` (estilo calculado)
- `await t.click(sel)`, `await t.type(sel, "valor")` (funciona com React), `await t.submit(sel_do_form)`, `await t.wait(ms)`
- `await t.until(() => condição, ms)`: espera algo ficar verdadeiro (até ms; padrão 3000)
- `t.logs` (array de textos do console), `t.has("trecho" | /regex/)`: algo foi logado; `t.erros` (erros de execução)
- `t.src`: código do aluno, `{ html, css, js, jsx, ts, sql }`, para checagens como "usou const" ou "não usou var". Use com moderação; prefira testar comportamento.
- js/ts: funções e variáveis de topo do aluno são acessíveis pelo nome (`return soma(2,3) === 5`).
- sql: `t.results` = array de resultados de cada comando (`.rows`, `.fields`, `.affectedRows`); `await t.db.query("select ...")` consulta o banco depois da execução.
- `t.doc`, `t.win`

Boas práticas:
- 2 a 5 testes por lab, do mais simples ao mais completo, com mensagens úteis em PT-BR.
- Teste **comportamento** (o que aparece, o que acontece ao clicar), não a forma exata do código. Seja tolerante com espaços, maiúsculas e ordem de atributos.
- O código inicial deve rodar sem erro de sintaxe (com comentários `// TODO` mostrando onde mexer) e falhar em pelo menos um teste.
- Labs devem caber em 10–25 minutos.

## Zonas da Planta (campo `zona`)
`html` (HTML e acessibilidade) · `css` (CSS e layout) · `js` (JavaScript) · `ts` (TypeScript) · `react` (componentes) · `estado` (estado e dados no cliente) · `ui` (design system, Tailwind, componentes prontos) · `rotas` (roteamento e Next.js) · `render` (renderização: CSR/SSR/SSG/RSC) · `api` (APIs, HTTP, Server Actions) · `auth` (autenticação e segurança) · `validacao` (Zod, validação) · `banco` (PostgreSQL, SQL) · `orm` (Drizzle/Prisma) · `cache` (cache, CDN, revalidação) · `build` (Node, npm/pnpm, Vite, Turbopack) · `qualidade` (Git, ESLint/Biome, Prettier) · `testes` (Vitest, Testing Library, Playwright) · `deploy` (Vercel, Docker, CI) · `observ` (performance, Web Vitals, logs, monitoramento) · `ia` (IA no desenvolvimento e na aplicação)

## Fases do plano (campo `fase`)
0 Reorientação · 1 Fundamentos do navegador · 2 Ferramentas e tipos · 3 React · 4 Interface · 5 Full stack com Next.js · 6 Qualidade e produção · 7 Projeto final

## Módulos (arquivo → id, n, fase, zona)
| arquivo | id | n | fase | zona | tema |
|---|---|---|---|---|---|
| m00-comece.js | comece | 0 | 0 | render | Comece aqui: a web em 2026 |
| m01-html.js | html | 1 | 1 | html | HTML semântico, formulários e acessibilidade |
| m02-css.js | css | 2 | 1 | css | CSS moderno: layout, responsivo, animação |
| m03-js.js | js | 3 | 1 | js | JavaScript moderno (ES2015 → 2025) |
| m04-ts.js | ts | 4 | 2 | ts | TypeScript |
| m05-ferramentas.js | ferramentas | 5 | 2 | build | Node, pnpm, Vite, Git, lint |
| m06-react.js | react | 6 | 3 | react | React: fundamentos |
| m07-react-pratica.js | reactpro | 7 | 3 | estado | React na prática: efeitos, dados, estado, React 19 |
| m08-ui.js | ui | 8 | 4 | ui | Interface: Tailwind, design system, acessibilidade de componentes |
| m09-next.js | next | 9 | 5 | rotas | Next.js (App Router, Server Components, Server Actions) |
| m10-backend.js | backend | 10 | 5 | api | Backend: HTTP, APIs, Postgres, ORM, validação, autenticação, segurança |
| m11-testes.js | testes | 11 | 6 | testes | Testes |
| m12-producao.js | producao | 12 | 6 | deploy | Produção: deploy, CI, performance, observabilidade, IA |
| m13-projeto.js | projeto | 13 | 7 | deploy | Projeto-guia full stack no seu PC |

## Versões de referência (dezembro de 2026)
React 19.x (Actions, useActionState, useOptimistic, use, React Compiler estável) · Next.js 16 (App Router; Turbopack é o bundler padrão; `proxy.ts` substituiu `middleware.ts`; Cache Components com a diretiva "use cache"; Server Actions) · Tailwind CSS v4 (configuração no CSS com `@import "tailwindcss"` e `@theme`, sem tailwind.config.js obrigatório) · Vite 7 · TypeScript 5.x · Node 24 LTS · pnpm 10 · ESLint 9 (flat config, eslint.config.js) e Biome 2 · Zod 4 · Drizzle ORM e Prisma · TanStack Query v5 · Vitest · Playwright · Auth.js / Better Auth.
Se não tiver certeza de um detalhe de versão, ensine o conceito sem cravar o número. **Não invente APIs.** Prefira o que está na documentação oficial.

## Limites do navegador
Next.js, Node, Prisma, Docker etc. **não rodam** nos labs. Para eles:
- explique com blocos estáticos (estrutura de pastas, código de exemplo comentado);
- use labs que exercitem o **conceito** com o que roda (React puro simulando Suspense/Actions, PGlite para SQL, fetch simulado via setup, um mini `test/expect` feito no setup para ensinar testes);
- coloque as tarefas reais em `pc` (passo a passo para fazer no computador).

## Validação
Depois de escrever, rode (no diretório do projeto):

    node dev/validar.mjs m06-react

O validador abre o módulo num Chrome headless, renderiza cada aula, roda os blocos `live` (acusa erros no console), confere os quizzes, roda a **solução** de cada lab (deve passar em tudo) e o **código inicial** (não pode passar em tudo). Corrija até sair "Tudo certo.". Labs de SQL demoram (o Postgres do navegador baixa ~5 MB).

Referência de formato funcionando: `dev/_teste.js` (um exemplo de cada tipo).
