# Planta Web

Plataforma de estudo de **frontend e full stack moderno**: HTML, CSS, JavaScript, TypeScript, React 19, Next.js 16, banco de dados, testes e deploy.
É um site estático, sem build e sem backend.

- No ar em **https://viniciuscapeto.github.io/planta-web/**
- Faz parte da página central de estudos: https://viniciuscapeto.github.io/

A ideia central é tratar uma aplicação web como a **planta baixa de uma casa**. Cada cômodo é uma camada (HTML, estado, rotas, cache, API, banco...), e você estuda um cômodo de cada vez, sempre sabendo onde ele fica no todo.

## Telas

| Rota | O que é |
|---|---|
| `#/` | Início, com perfis de entrada e um resumo do progresso |
| `#/planta` | Planta interativa (SVG) com 22 zonas, fluxos entre elas e filtro por fase. `#/planta?z=react` abre uma zona |
| `#/simulador` | Simulador de renderização: CSR, SSR, SSG, ISR e RSC animados como um diagrama de sequência, com navegador simulado, métricas e "rede lenta" |
| `#/tempo` | Máquina do tempo: o mesmo app em 2004 (PHP), 2009 (jQuery), 2013 (AngularJS), 2017 (React com classes), 2020 (Next pages) e 2026 (Next 16 + RSC). Use as setas do teclado |
| `#/plano` | Plano de estudos por perfil (ex-dev, do zero, vem de dados), ritmo e data de início, com gantt e fases |
| `#/aulas`, `#/aula/<id>` | 16 módulos, 113 aulas e 106 labs com correção automática (de lógica do zero a código legado), mais quiz, checklist "No seu PC" e links oficiais |
| `#/dicionario` | Dicionário do antigo para o novo (ex.: `$.ajax` → `fetch` + TanStack Query) |

## Estrutura

```
index.html         casca: menu e ordem dos scripts
css/app.css        tema "planta" (azul) e tema "papel" (claro)
js/lab.js          motor: markdown, realce de código, editor, labs, quiz, progresso (PW.P)
js/dados.js        dados das telas: zonas, fluxos, simulador, eras, dicionário, fases e perfis
aulas/m00…m14.js   módulos de aulas (cada um faz window.MODULOS.push); m00b = lógica do zero
ferramentas/       conferir-next.mjs: o aluno roda no próprio PC para conferir o projeto Next (m09 e m13);
                   conferir.html + conferir-pasta.mjs: o mesmo no navegador, com a pasta que o aluno escolhe
js/app.js          roteador por hash e todas as telas
total.json         totais (módulos, aulas, labs, minutos), lidos pela página central
dev/               ferramentas de quem escreve as aulas (não são usadas pelo site)
```

## Labs

Os labs rodam o código do aluno num **iframe sandbox** com origem opaca: dentro dele não existe `localStorage`. O iframe conversa com a página por `postMessage`. Há cinco tipos de lab:

| Tipo | Como roda |
|---|---|
| `web` | HTML, CSS e JS. Tailwind 4 disponível via `@tailwindcss/browser` |
| `js` | JavaScript puro, com saída de console |
| `ts` | TypeScript. O Babel remove os tipos para rodar, e o compilador TypeScript (strict, carregado do jsdelivr) checa os tipos na página. Labs ts podem ter itens `tipos` |
| `react` | React 19.3.1 via jsdelivr (`+esm`; o import map aponta para a mesma versão que o `react-dom` importa, então há um React só) e JSX pelo Babel standalone 7.29. O componente vem de `export default`. O `dev/vitest-real` falha se a versão dele ficar diferente da dos labs |
| `sql` | Postgres de verdade no navegador (PGlite) |

Cada lab tem **testes** em JavaScript. Um teste devolve `true` quando passa, ou uma string com a mensagem de erro. O objeto auxiliar `t` dá acesso a `$`, `$$`, `text`, `css`, `click`, `type`, `submit`, `wait`, `until`, `logs`, `has`, `erros`, `db` e `src`, entre outros.

O formato completo das aulas e do lab está em **[dev/FORMATO.md](dev/FORMATO.md)**.

## Progresso

O progresso fica no `localStorage`, na chave `planta-web`, como `{feitas, labs, quiz, codigo, plano, vistas, pc, log}`. Como o hub e as trilhas estão na mesma origem (`viniciuscapeto.github.io`), a página central lê essa chave para mostrar o andamento.

## Ferramentas de desenvolvimento (`dev/`)

São scripts para Node 24 e usam o Chrome ou o Edge em modo headless:

```
node dev/validar.mjs                # roda solução e código inicial de TODOS os labs
node dev/validar.mjs m06-react      # só um módulo
node dev/depurar.mjs …              # inspeciona uma aula
node dev/foto.mjs                   # screenshots (env BASE aponta para outra URL)
node dev/total.mjs                  # atualiza total.json; rode depois de mudar aulas
```

Para cada lab, `validar.mjs` confere que a **solução passa** em todos os testes e que o **código inicial não passa**.

O lab de Playwright (testes-5) roda num mini-Playwright dentro da página. Para provar que ele se comporta como o de verdade, `dev/playwright-real/conferir.mjs` roda os mesmos testes no `@playwright/test` e no mini-Playwright (no jsdom) e compara o resultado de cada teste, com a solução, o código inicial e códigos extras (maiúsculas, pedaços de texto, `exact`, `toContainText`, `toHaveText` e o modo estrito), nas 4 versões do app: `npm install` nessa pasta, depois `node conferir.mjs` (com `PW_CHANNEL=chrome`, usa o Chrome do PC). O CI roda isso no job `playwright-real`.

O conferidor do projeto tem duas portas: `node conferir-next.mjs` no terminal e a página `ferramentas/conferir.html` no navegador. As regras ficam só no `conferir-next.mjs`, numa função `regras(PASTA)` entre as marcas `REGRAS (início)` e `REGRAS (fim)`, que só enxerga o projeto pelas funções de `PASTA` (`existe`, `ler`, `listar`, `procura`, `git`). No terminal, elas usam o `fs` e o programa `git`. Na página, o `conferir-pasta.mjs` lê o trecho das regras do próprio arquivo e monta as mesmas funções a partir da pasta escolhida (`showDirectoryPicker` no Chrome e no Edge, `<input webkitdirectory>` nos outros), lendo o `.git` direto: o índice nas versões 2, 3 e 4 (para o `ls-files`), as refs soltas e o `packed-refs`, e os commits soltos (para o `[ahead N]` do `status -sb`). `node dev/conferir_navegador.mjs` compara os dois, item por item, em 15 estados do projeto (sem git, arquivos faltando, `src/`, `.env.local` no Git, índice v4, à frente, atrás, divergente, depois de um `git gc`, minha-loja com pastas que a busca tem de pular...). `dev/playwright-real/conferir-pagina.mjs` abre a página no Chromium e escolhe a pasta pelos dois caminhos. O CI roda os dois.

Os outros labs de teste rodam num mini-Vitest (testes-1, 2, 4 e 6) e numa mini-Testing Library (testes-3). `dev/vitest-real/conferir.mjs` roda o mesmo código no Vitest e na `@testing-library/react` de verdade (jsdom) e compara teste por teste, contra a função certa e contra cada versão com bug que o verificador do lab usa, inclusive erros clássicos de aluno: `npm install` nessa pasta, depois `node conferir.mjs`. O CI roda isso no job `vitest-real`. O lab projeto-8 (m13) usa uma cópia do mesmo mini-Vitest, que entra na comparação. O conferidor também falha se as duas cópias ficarem diferentes.

Além dos labs, cada conferidor tem uma **bateria** com tudo o que o mini tem, não só o que os labs usam: `dev/vitest-real/bateria.mjs` (116 casos do mini-Vitest, cada matcher com e sem `.not`, `resolves`, `rejects`, ganchos e `vi.fn`; 54 consultas da mini-Testing Library num HTML com elementos escondidos, `role` explícito, `aria-labelledby`, `alt` e `title`) e `dev/playwright-real/bateria-pw.mjs` (52 casos do mini-Playwright). Cada conferidor também lê do próprio mini a lista do que ele tem (matchers, consultas, papéis, métodos do locator) e falha se algum nome não aparecer na bateria: um matcher novo no mini sem caso na bateria quebra o CI.

Regra que os dois conferidores protegem: na Testing Library, o `name` é exato e diferencia maiúsculas; no Playwright, ignora maiúsculas e aceita um pedaço do texto (a não ser com `exact: true`).

## Adicionar ou alterar aulas

1. Siga o `dev/FORMATO.md`.
2. Rode `node dev/validar.mjs <módulo>` até aparecer `Tudo certo.`.
3. Rode `node dev/total.mjs`.
4. Dê push na `main` para publicar.

## Dependências externas (CDN)

Todas vêm do jsdelivr: React 19 e react-dom, `@babel/standalone` 7.27, `@electric-sql/pglite` 0.2.17, `@tailwindcss/browser` 4, `zod` 4 e o compilador `typescript` (só nas aulas de TypeScript). As fontes vêm do Google Fonts. O site precisa de internet.
