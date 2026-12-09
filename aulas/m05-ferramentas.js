{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];
M.push({
  id: "ferramentas",
  n: 5,
  t: "Ferramentas: Node, pnpm, Vite, Git e lint",
  zona: "build",
  fase: 2,
  resumo: "A caixa de ferramentas do dev web de 2026: Node.js e terminal, pnpm e package.json, Vite, Git e GitHub, linters e formatadores, estrutura de projeto e variáveis de ambiente.",
  aulas: [

/* ------------------------------------------------------------------ */
{
  id: "ferramentas-1",
  t: "Node.js e o terminal",
  min: 30,
  body: R`
Até aqui tudo rodou no navegador. Mas o desenvolvimento web moderno acontece, em boa parte, **no terminal**: instalar pacotes, subir o servidor de desenvolvimento, rodar testes, gerar o build. Quem faz isso tudo funcionar é o **Node.js**.

## O que é um runtime

JavaScript é só a linguagem. Para ela rodar, alguém precisa de um **motor** (que entende e executa o código) e de **APIs** (o que o código pode pedir ao mundo de fora). O conjunto é o *runtime*.

| | navegador | Node.js |
|---|---|---|
| motor | V8 (Chrome/Edge), SpiderMonkey, JavaScriptCore | V8 (o mesmo do Chrome) |
| APIs | DOM, ‹window›, ‹localStorage›, ‹fetch› | arquivos (‹fs›), rede (‹http›), processos, ‹process.env›, ‹fetch› |
| roda onde | na máquina do usuário, numa sandbox | no seu PC ou no servidor, com acesso ao sistema |
| para quê | interface | ferramentas (Vite, ESLint…), servidores, scripts |

O Node pegou o motor V8 do Chrome em 2009 e o colocou fora do navegador. Resultado: a mesma linguagem no front e no back, e um ecossistema enorme de ferramentas escritas em JavaScript. Mesmo que você nunca escreva um servidor em Node, vai usá-lo todo dia, porque **Vite, Next.js, ESLint, TypeScript e pnpm rodam em Node**.

>⏳ Antes: o "backend" era PHP no Apache, ASP no IIS ou Java no Tomcat, e o front era só HTML com jQuery, sem ferramenta nenhuma além de um editor e um cliente FTP. Hoje, mesmo um site puramente estático passa por um processo de build rodando em Node.

Existem alternativas: **Deno** e **Bun** são runtimes mais novos, compatíveis com boa parte do ecossistema. O padrão do mercado continua sendo o Node, e você deve usar sempre uma versão **LTS** (suporte de longo prazo, número par). Em dezembro de 2026 são LTS a **Node 24** (a que estas aulas usam) e a **Node 26**, que virou LTS em outubro. Qualquer uma das duas serve.

~~~live js | este código roda no navegador. Repare no que existe e no que não existe
console.log("window existe?", typeof window !== "undefined");
console.log("document existe?", typeof document !== "undefined");
console.log("process (do Node) existe?", typeof process !== "undefined");
console.log("fetch existe?", typeof fetch === "function");
console.log("globalThis é o objeto global em qualquer runtime:", globalThis === window);
~~~

## O terminal sem medo

O terminal é só outra forma de pedir coisas ao computador. No Windows você tem o **PowerShell** (e o Terminal do Windows para abrir abas); no Mac e no Linux, ‹bash› ou ‹zsh›. No VS Code, Ctrl+' abre um terminal já na pasta do projeto.

| tarefa | PowerShell | bash/zsh |
|---|---|---|
| onde estou? | ‹pwd› | ‹pwd› |
| listar arquivos | ‹ls› (ou ‹dir›) | ‹ls -la› |
| entrar numa pasta | ‹cd projeto› | ‹cd projeto› |
| voltar uma pasta | ‹cd ..› | ‹cd ..› |
| criar pasta | ‹mkdir src› | ‹mkdir -p src› |
| limpar a tela | ‹cls› ou ‹clear› | ‹clear› |
| parar o que está rodando | Ctrl+C | Ctrl+C |

>💡 Tab completa nomes de arquivos e pastas; seta para cima repete comandos anteriores. Essas duas teclas economizam metade da digitação.

## Rodando JavaScript com Node

~~~bash | primeiros comandos
node --version          # v24.x
node                    # abre o REPL: digite 1 + 1, Enter. Saia com .exit ou Ctrl+D
node ola.js             # executa um arquivo
node --watch ola.js     # reexecuta sozinho a cada vez que você salva
~~~

~~~js | ola.js
import { readFile } from "node:fs/promises";

const nome = process.argv[2] ?? "mundo";      // argumentos da linha de comando
console.log("Olá, " + nome + "!");
console.log("Ambiente:", process.env.NODE_ENV ?? "não definido");

const texto = await readFile("ola.js", "utf8"); // ler arquivo: impossível no navegador
console.log("Este arquivo tem", texto.split("\n").length, "linhas");
~~~

Ao rodar ‹node ola.js Ana›, ‹process.argv› é ‹["/caminho/do/node", "/caminho/ola.js", "Ana"]›: os dois primeiros são sempre o Node e o script. É isso que você vai simular no laboratório.

## CommonJS × ES modules no Node

O Node nasceu antes dos módulos ES e criou o seu próprio sistema, o **CommonJS**: ‹const fs = require("fs")› e ‹module.exports = …›. Você ainda vai ver muito isso em tutoriais e pacotes antigos. Hoje, o padrão é ES modules (‹import›/‹export›), o mesmo do navegador. Para o Node tratar ‹.js› como ESM, o ‹package.json› do projeto declara ‹"type": "module"› (ou use a extensão ‹.mjs›). Projetos criados por Vite e Next já vêm assim.

>! Instale o Node pelo site oficial (versão LTS) ou, melhor ainda, por um gerenciador de versões como **fnm**, **nvm** (nvm-windows no Windows) ou **Volta**. Eles permitem ter várias versões e trocar por projeto. Evite instalar pacotes globais com ‹npm install -g› para tudo: prefira dependências do projeto e ‹pnpm dlx›/‹npx› (próxima aula).
`,
  lab: {
    tipo: "js",
    enun: R`Ferramentas de linha de comando precisam interpretar ‹process.argv›. Escreva ‹lerArgs(argv)› que recebe o array completo (incluindo os dois primeiros itens, que devem ser ignorados) e retorna um objeto:

- ‹--chave=valor› → ‹chave: "valor"›
- ‹--chave valor› (o próximo item não começa com ‹--›) → ‹chave: "valor"›
- ‹--chave› sozinha (no fim, ou seguida de outra ‹--opção›) → ‹chave: true›
- qualquer outro item vai, na ordem, para o array ‹_›

Exemplo: ‹lerArgs(["node", "cli.js", "build", "--porta=3000", "--verbose", "--nome", "Ana"])› → ‹{ _: ["build"], porta: "3000", verbose: true, nome: "Ana" }›.`,
    arquivos: { js: R`function lerArgs(argv) {
  const resultado = { _: [] };
  const itens = argv.slice(2);
  // TODO: percorrer "itens" e preencher "resultado"
  return resultado;
}

console.log(lerArgs(["node", "cli.js", "build", "--porta=3000", "--verbose", "--nome", "Ana"]));
` },
    sol: { js: R`function lerArgs(argv) {
  const resultado = { _: [] };
  const itens = argv.slice(2);
  for (let i = 0; i < itens.length; i++) {
    const item = itens[i];
    if (!item.startsWith("--")) {
      resultado._.push(item);
      continue;
    }
    const corpo = item.slice(2);
    const igual = corpo.indexOf("=");
    if (igual >= 0) {
      resultado[corpo.slice(0, igual)] = corpo.slice(igual + 1);
    } else if (i + 1 < itens.length && !itens[i + 1].startsWith("--")) {
      resultado[corpo] = itens[i + 1];
      i++;
    } else {
      resultado[corpo] = true;
    }
  }
  return resultado;
}

console.log(lerArgs(["node", "cli.js", "build", "--porta=3000", "--verbose", "--nome", "Ana"]));
` },
    dica: R`Use um ‹for› com índice (precisa olhar o próximo item). Se ‹item.startsWith("--")›: com ‹=›, divida em chave e valor; senão, se o próximo existe e não começa com ‹--›, ele é o valor (e pule-o com ‹i++›); senão, ‹true›. O resto vai para ‹resultado._›.`,
    testes: [
      { d: "ignora os dois primeiros e junta posicionais em _", f: R`const r = lerArgs(["node", "x.js", "a", "b"]); return JSON.stringify(r) === '{"_":["a","b"]}' || "Recebi " + JSON.stringify(r);` },
      { d: "--chave=valor", f: R`const r = lerArgs(["node", "x.js", "--porta=3000"]); return r.porta === "3000" || "Recebi " + JSON.stringify(r);` },
      { d: "--chave valor e --flag", f: R`const r = lerArgs(["node", "x.js", "--verbose", "--nome", "Ana", "--debug"]); return (r.verbose === true && r.nome === "Ana" && r.debug === true) || "Recebi " + JSON.stringify(r);` },
      { d: "exemplo completo", f: R`const r = lerArgs(["node", "cli.js", "build", "--porta=3000", "--verbose", "--nome", "Ana"]); return JSON.stringify(r) === JSON.stringify({ _: ["build"], porta: "3000", verbose: true, nome: "Ana" }) || "Recebi " + JSON.stringify(r);` }
    ]
  },
  quiz: [
    { p: "O que é o Node.js?", o: ["Um framework de frontend", "Um runtime que executa JavaScript fora do navegador, com acesso a arquivos, rede e processos", "Um banco de dados", "Uma extensão do navegador para depurar JavaScript"], c: 1, exp: "Node = motor V8 + APIs do sistema. Ele roda servidores e quase todas as ferramentas de desenvolvimento web." },
    { p: "Em ‹node app.js --x›, o que é ‹process.argv[2]›?", o: ["\"node\"", "\"app.js\"", "\"--x\"", "\"app.js --x\""], c: 2, exp: "Os dois primeiros itens são o executável do Node e o script; os argumentos do usuário começam no índice 2." },
    { p: "Por que você usa Node mesmo fazendo só frontend?", o: ["Porque o navegador precisa dele", "Porque o React só funciona com Node", "Porque o CSS moderno é compilado pelo Node no navegador", "Porque as ferramentas (Vite, ESLint, TypeScript, pnpm) rodam em Node"], c: 3, exp: "O código final roda no navegador, mas todo o ferramental de desenvolvimento e build roda em Node." }
  ],
  pc: [
    "Instale o Node 24 LTS (pelo site oficial ou por um gerenciador como fnm/nvm-windows) e confira com ‹node --version›.",
    "Crie uma pasta ‹teste-node›, um arquivo ‹ola.js› com ‹console.log(\"Olá, \" + (process.argv[2] ?? \"mundo\"))› e rode ‹node ola.js› e ‹node ola.js Ana›.",
    "Abra o REPL com ‹node›, teste ‹[1, 2, 3].map(x => x * 2)› e ‹process.version›; saia com ‹.exit›.",
    "Rode ‹node --watch ola.js›, altere o arquivo e salve: veja a reexecução automática. Pare com Ctrl+C."
  ],
  links: [
    { t: "Node.js: Introdução", u: "https://nodejs.org/en/learn/getting-started/introduction-to-nodejs" },
    { t: "Node.js: Download", u: "https://nodejs.org/en/download" },
    { t: "Node.js: process.argv", u: "https://nodejs.org/api/process.html#processargv" },
    { t: "Node.js: ECMAScript modules", u: "https://nodejs.org/api/esm.html" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ferramentas-2",
  t: "npm e pnpm: package.json, dependências e semver",
  min: 35,
  body: R`
Nenhum projeto moderno é escrito do zero: você usa **pacotes** (bibliotecas) que outras pessoas publicaram, como React, Zod, date-fns. O registro público é o **npm** (npmjs.com), com milhões de pacotes. Para baixá-los e gerenciá-los você usa um **gerenciador de pacotes**: ‹npm› (vem com o Node), ‹pnpm› ou ‹yarn›.

>⏳ Antes: você baixava o ‹jquery.min.js› do site, copiava para a pasta ‹js/›, e torcia para lembrar de qual versão era. Depois veio o **Bower**, um gerenciador só para front, que morreu quando o npm passou a servir front e back. Hoje um comando instala o pacote, as dependências dele e registra a versão exata.

## Por que pnpm

Nesta trilha usamos o **pnpm** (versão 10). Ele usa os mesmos pacotes do registro npm, mas guarda cada versão **uma vez só** no disco (num repositório global) e cria links para os projetos. É mais rápido, ocupa muito menos espaço e é mais rigoroso: o seu código só enxerga as dependências que você declarou. O ‹npm› também funciona; os comandos são parecidos.

| tarefa | pnpm | npm |
|---|---|---|
| criar ‹package.json› | ‹pnpm init› | ‹npm init -y› |
| instalar tudo do projeto | ‹pnpm install› (ou ‹pnpm i›) | ‹npm install› |
| adicionar pacote | ‹pnpm add zod› | ‹npm install zod› |
| adicionar ferramenta de dev | ‹pnpm add -D vitest› | ‹npm install -D vitest› |
| remover | ‹pnpm remove zod› | ‹npm uninstall zod› |
| rodar um script | ‹pnpm dev› | ‹npm run dev› |
| executar sem instalar | ‹pnpm dlx create-vite› | ‹npx create-vite› |
| ver o que está desatualizado | ‹pnpm outdated› | ‹npm outdated› |

>💡 Instale o pnpm com o **Corepack**, que vem com o Node: ‹corepack enable pnpm›. Ou siga as instruções em pnpm.io.

## O package.json

É a "ficha" do projeto: nome, scripts e dependências.

~~~json | package.json
{
  "name": "meu-app",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "test": "vitest"
  },
  "dependencies": {
    "react": "^19.2.0",
    "zod": "^4.1.0"
  },
  "devDependencies": {
    "typescript": "~5.9.2",
    "vite": "^7.1.0",
    "vitest": "^3.2.0"
  },
  "packageManager": "pnpm@10.18.0"
}
~~~

- **scripts**: atalhos. ‹pnpm dev› roda ‹vite›; ‹pnpm build› roda a checagem de tipos e o build. Os binários dos pacotes instalados ficam disponíveis aqui sem caminho.
- **dependencies**: o que o app precisa **para funcionar** (vai para o bundle ou para o servidor).
- **devDependencies**: o que você precisa **para desenvolver** (compilador, bundler, linter, testes). Não fazem parte do app em produção.
- **packageManager**: diz qual gerenciador e versão o projeto usa (o Corepack respeita isso).

## Semver: o que significam ^ e ~

Versões seguem o **versionamento semântico**: ‹MAJOR.MINOR.PATCH› (ex.: ‹4.1.3›).

- **PATCH** (4.1.**3**): correções, sem mudar nada que você usa.
- **MINOR** (4.**1**.0): novidades **compatíveis**.
- **MAJOR** (**4**.0.0): mudanças que **quebram** compatibilidade. Leia o guia de migração.

No ‹package.json›, a versão é uma **faixa**:

| faixa | aceita | exemplo: ‹1.4.2› aceita… |
|---|---|---|
| ‹^1.4.2› | mesmo MAJOR (padrão do ‹pnpm add›) | 1.4.2 até 1.x.x, não 2.0.0 |
| ‹~1.4.2› | mesmo MAJOR.MINOR | 1.4.2 até 1.4.x, não 1.5.0 |
| ‹1.4.2› | exatamente essa | só 1.4.2 |

>! Nas versões ‹0.x›, o ‹^› é mais conservador: ‹^0.4.2› aceita até ‹0.4.x›, porque antes do 1.0 qualquer minor pode quebrar.

~~~live js | lendo um package.json
const pkg = {
  name: "meu-app",
  scripts: { dev: "vite", build: "tsc -b && vite build", test: "vitest" },
  dependencies: { react: "^19.2.0", zod: "^4.1.0" },
  devDependencies: { typescript: "~5.9.2", vite: "^7.1.0", vitest: "^3.2.0" },
};

console.log("Scripts disponíveis:", Object.keys(pkg.scripts).map((s) => "pnpm " + s).join(", "));
console.table(
  Object.entries({ ...pkg.dependencies, ...pkg.devDependencies }).map(([nome, faixa]) => ({
    nome,
    faixa,
    tipo: nome in pkg.dependencies ? "produção" : "dev",
    regra: faixa.startsWith("^") ? "mesmo major" : faixa.startsWith("~") ? "mesmo minor" : "exata",
  }))
);
~~~

## Lockfile e node_modules

Se o ‹package.json› diz ‹^19.2.0›, qual versão foi instalada de fato? Quem registra é o **lockfile** (‹pnpm-lock.yaml›; no npm, ‹package-lock.json›): a versão **exata** de cada pacote e de cada dependência das dependências. Ele garante que você, o colega e o servidor de deploy instalem **a mesma coisa**.

- **Commite** o lockfile, sempre.
- **Nunca** commite a pasta ‹node_modules› (ela é recriada com ‹pnpm install›; coloque no ‹.gitignore›).
- No CI e no deploy, use ‹pnpm install --frozen-lockfile›: falha se o lockfile não bater com o ‹package.json›, em vez de atualizar escondido.

>💡 Antes de adicionar um pacote, pergunte: preciso mesmo? Cada dependência é código de terceiros rodando no seu projeto (e um possível risco de segurança). Para coisas pequenas, a própria linguagem já resolve (lembra de ‹toSorted›, ‹structuredClone›, ‹fetch›?).
`,
  lab: {
    tipo: "js",
    enun: R`Implemente as regras de semver (versões no formato ‹"MAJOR.MINOR.PATCH"›, só números):

1. ‹satisfaz(versao, faixa)› → ‹true›/‹false›:
   - faixa sem prefixo (‹"1.4.2"›): igual exatamente;
   - ‹"~1.4.2"›: mesmo major e minor, e versão ≥ 1.4.2;
   - ‹"^1.4.2"›: mesmo major, e versão ≥ 1.4.2. **Se o major for 0**, ‹^› se comporta como ‹~› (mesmo minor).
2. ‹tipoDeAtualizacao(de, para)› → ‹"major"›, ‹"minor"›, ‹"patch"› ou ‹"igual"›, conforme o primeiro número que mudou.

Dica: comece com uma função que transforma ‹"1.4.2"› em ‹[1, 4, 2]›.`,
    arquivos: { js: R`function partes(v) {
  return v.split(".").map(Number);
}

function satisfaz(versao, faixa) {
  // TODO: tratar "^", "~" e versão exata
  return versao === faixa;
}

function tipoDeAtualizacao(de, para) {
  // TODO
  return "igual";
}
` },
    sol: { js: R`function partes(v) {
  return v.split(".").map(Number);
}

function compara(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

function satisfaz(versao, faixa) {
  const v = partes(versao);
  const prefixo = faixa[0] === "^" || faixa[0] === "~" ? faixa[0] : "";
  const base = partes(prefixo ? faixa.slice(1) : faixa);
  if (!prefixo) return compara(v, base) === 0;
  if (compara(v, base) < 0) return false;
  if (v[0] !== base[0]) return false;
  if (prefixo === "~" || base[0] === 0) return v[1] === base[1];
  return true;
}

function tipoDeAtualizacao(de, para) {
  const a = partes(de), b = partes(para);
  if (a[0] !== b[0]) return "major";
  if (a[1] !== b[1]) return "minor";
  if (a[2] !== b[2]) return "patch";
  return "igual";
}

console.log(satisfaz("1.9.0", "^1.4.2"), satisfaz("1.5.0", "~1.4.2"), tipoDeAtualizacao("4.1.0", "4.2.0"));
` },
    dica: R`Escreva ‹compara(a, b)› que devolve negativo, zero ou positivo comparando os arrays posição a posição. Depois: versão menor que a base nunca satisfaz; major diferente nunca satisfaz; com ‹~› (ou ‹^› com major 0) o minor também tem de ser igual.`,
    testes: [
      { d: "versão exata", f: R`return (satisfaz("1.4.2", "1.4.2") && !satisfaz("1.4.3", "1.4.2")) || "Faixa sem prefixo deve aceitar só a mesma versão";` },
      { d: "^ aceita mesmo major e recusa major novo ou versão menor", f: R`const casos = [["1.9.0", "^1.4.2", true], ["1.4.2", "^1.4.2", true], ["2.0.0", "^1.4.2", false], ["1.4.1", "^1.4.2", false], ["1.10.0", "^1.4.2", true]]; for (const [v, f, e] of casos) if (satisfaz(v, f) !== e) return "satisfaz(" + v + ", " + f + ") deveria ser " + e; return true;` },
      { d: "~ aceita só o mesmo minor", f: R`const casos = [["1.4.9", "~1.4.2", true], ["1.5.0", "~1.4.2", false], ["1.4.1", "~1.4.2", false]]; for (const [v, f, e] of casos) if (satisfaz(v, f) !== e) return "satisfaz(" + v + ", " + f + ") deveria ser " + e; return true;` },
      { d: "^ com major 0 trava o minor", f: R`return (satisfaz("0.4.5", "^0.4.2") && !satisfaz("0.5.0", "^0.4.2")) || "^0.4.2 deve aceitar 0.4.5 e recusar 0.5.0";` },
      { d: "tipoDeAtualizacao", f: R`const r = [tipoDeAtualizacao("1.2.3", "2.0.0"), tipoDeAtualizacao("1.2.3", "1.3.0"), tipoDeAtualizacao("1.2.3", "1.2.4"), tipoDeAtualizacao("1.2.3", "1.2.3")].join(); return r === "major,minor,patch,igual" || "Recebi " + r;` }
    ]
  },
  quiz: [
    { p: "Onde deve ficar o Vitest (ferramenta de testes)?", o: ["dependencies", "Instalado globalmente", "devDependencies", "peerDependencies"], c: 2, exp: "É usado só para desenvolver; o app em produção não precisa dele. ‹pnpm add -D vitest›." },
    { p: "A faixa ‹^7.1.0› aceita qual destas versões?", o: ["7.4.2", "8.0.0", "7.0.9", "7.1.0 e nenhuma outra"], c: 0, exp: "‹^› aceita qualquer versão ≥ 7.1.0 com o mesmo major (7). 8.0.0 muda o major; 7.0.9 é menor que 7.1.0." },
    { p: "O que fazer com ‹pnpm-lock.yaml› e ‹node_modules›?", o: ["Commitar os dois", "Ignorar os dois", "Commitar o lockfile; ignorar node_modules", "Commitar node_modules; ignorar o lockfile"], c: 2, exp: "O lockfile garante instalações idênticas; ‹node_modules› é gerado a partir dele com ‹pnpm install›." }
  ],
  pc: [
    "Ative o pnpm: ‹corepack enable pnpm› e confira com ‹pnpm --version›.",
    "Numa pasta nova: ‹pnpm init›, depois ‹pnpm add zod› e ‹pnpm add -D typescript›. Abra o ‹package.json› e o ‹pnpm-lock.yaml› e encontre as versões.",
    "Adicione um script ‹\"ola\": \"node -e \\\"console.log('olá do script')\\\"\"› no ‹package.json› e rode ‹pnpm ola›.",
    "Rode ‹pnpm outdated› e ‹pnpm why zod› e leia a saída."
  ],
  links: [
    { t: "pnpm: Motivação", u: "https://pnpm.io/motivation" },
    { t: "pnpm: package.json", u: "https://pnpm.io/package_json" },
    { t: "Versionamento Semântico 2.0.0", u: "https://semver.org/lang/pt-BR/" },
    { t: "npm: about semantic versioning", u: "https://docs.npmjs.com/about-semantic-versioning" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ferramentas-3",
  t: "Bundlers e Vite",
  min: 35,
  body: R`
Você escreve dezenas (às vezes centenas) de arquivos: componentes em ‹.tsx›, estilos, imagens, pacotes do ‹node_modules›. O navegador precisa receber algo **rápido de baixar** e que ele **entenda**. A ponte entre os dois é o **bundler** (empacotador), e a ferramenta que domina essa função fora do Next.js em 2026 é o **Vite**.

## O que um bundler faz

1. **Resolve imports**: segue cada ‹import› a partir do arquivo de entrada e monta o **grafo de dependências** (quem importa quem).
2. **Transforma**: TypeScript e JSX viram JavaScript; CSS moderno pode ganhar prefixos; imagens viram URLs.
3. **Empacota**: junta os módulos em poucos arquivos (*chunks*), na ordem certa.
4. **Otimiza para produção**: **minifica** (remove espaços e encurta nomes), faz **tree shaking** (descarta exports que ninguém usa), divide o código (*code splitting*: a página de relatórios só é baixada quando o usuário entra nela) e põe um *hash* no nome do arquivo (‹index-a1b2c3.js›) para o cache do navegador.

>⏳ Antes: você colocava vinte tags ‹<script>› na ordem certa à mão (jQuery antes do plugin, plugin antes do seu código). Depois vieram os *task runners* **Grunt** e **Gulp**, que concatenavam e minificavam com dezenas de linhas de configuração, e depois o **Webpack**, poderoso mas lento e famoso pelos arquivos de configuração gigantes. O Vite simplificou tudo: configuração mínima e servidor de desenvolvimento instantâneo.

## Por que o Vite é rápido

O Vite tem dois modos:

- **Em desenvolvimento** (‹pnpm dev›): ele **não empacota**. Aproveita que os navegadores modernos entendem ‹import› nativamente e serve cada arquivo sob demanda, transformando só o que foi pedido. Subir o servidor leva milissegundos, mesmo em projeto grande.
- **HMR (Hot Module Replacement)**: ao salvar um arquivo, só aquele módulo é trocado na página aberta, **sem recarregar** e mantendo o estado (o formulário preenchido continua preenchido).
- **No build** (‹pnpm build›): aí sim ele empacota e otimiza tudo para a pasta ‹dist/›, pronta para qualquer hospedagem estática.

Por baixo, o Vite usa ferramentas escritas em linguagens rápidas (nas versões atuais, o Rolldown e o Oxc, em Rust; nas anteriores, esbuild e Rollup). Você não precisa configurar nada disso.

## Imports "nus" e import maps

Num módulo, ‹import { x } from "./util.js"› é um caminho. Mas ‹import { useState } from "react"› é um nome **nu** (bare specifier): o navegador não sabe onde está "react". Quem resolve é o bundler, que procura no ‹node_modules›. Sem bundler, existe o **import map**, que mapeia nomes para URLs. Veja funcionando (aqui o "pacote" é um módulo embutido numa URL ‹data:›, só para demonstrar):

~~~live web | import map: o navegador resolvendo nomes de pacotes
<script type="importmap">
{
  "imports": {
    "saudacao": "data:text/javascript,export function ola(n){return 'Olá, '+n+'!'}"
  }
}
</script>
<p id="saida">…</p>
<script type="module">
  import { ola } from "saudacao";
  document.querySelector("#saida").textContent = ola("módulos ES");
  console.log(ola("import map"));
</script>
~~~

Import maps são ótimos para protótipos e páginas simples (esta plataforma usa um para carregar o React nos laboratórios). Para aplicações reais, o bundler continua necessário por causa de TypeScript, JSX, otimização e milhares de módulos.

## Criando um projeto com Vite

~~~bash | criar e rodar
pnpm create vite meu-app --template react-ts
cd meu-app
pnpm install
pnpm dev          # http://localhost:5173 com HMR
pnpm build        # gera dist/
pnpm preview      # serve o dist/ localmente, para conferir o build
~~~

~~~txt | o que é criado
meu-app/
├─ index.html          ← a porta de entrada (sim, o HTML é a entrada no Vite)
├─ public/             ← arquivos copiados como estão (favicon, robots.txt)
├─ src/
│  ├─ main.tsx         ← monta o React na página
│  ├─ App.tsx
│  └─ assets/
├─ package.json
├─ tsconfig.json
└─ vite.config.ts      ← configuração (geralmente curtinha)
~~~

~~~ts | vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
});
~~~

## E o Next.js?

O Next.js tem o seu próprio bundler integrado: o **Turbopack** (em Rust), que é o padrão nas versões atuais, tanto no ‹next dev› quanto no ‹next build›. Você não configura Vite num projeto Next. A ideia é a mesma: dev server rápido, HMR, build otimizado. Regra prática: **SPA ou site estático com React → Vite**; **aplicação full stack com SSR e rotas no servidor → Next.js**. Os dois aparecem nesta trilha.

>! Tudo que está na pasta ‹dist/› (ou ‹.next/›) é **gerado**. Não edite à mão e não commite: coloque no ‹.gitignore›. A fonte da verdade é o ‹src/›.
`,
  lab: {
    tipo: "js",
    enun: R`Simule o primeiro passo de um bundler. O projeto é descrito por um **grafo**: cada arquivo aponta para a lista de arquivos que ele importa.

1. ‹ordemDeCarga(grafo, entrada)›: retorna a lista de arquivos alcançáveis a partir de ‹entrada›, em uma ordem em que **toda dependência aparece antes de quem a importa**, sem repetir arquivos. Percorra as dependências na ordem em que aparecem (busca em profundidade: visite as dependências e só depois adicione o arquivo).
2. ‹naoUsados(grafo, entrada)›: arquivos do grafo que **não** são alcançados a partir da entrada (código morto), em ordem alfabética.

Exemplo: com ‹{ "main.js": ["app.js", "util.js"], "app.js": ["api.js", "util.js"], "api.js": ["util.js"], "util.js": [], "velho.js": ["util.js"] }› e entrada ‹"main.js"›, a ordem é ‹["util.js", "api.js", "app.js", "main.js"]› e o não usado é ‹["velho.js"]›.`,
    arquivos: { js: R`function ordemDeCarga(grafo, entrada) {
  const ordem = [];
  // TODO: busca em profundidade com um Set de visitados
  return ordem;
}

function naoUsados(grafo, entrada) {
  // TODO: use ordemDeCarga
  return [];
}
` },
    sol: { js: R`function ordemDeCarga(grafo, entrada) {
  const ordem = [];
  const visitados = new Set();
  function visitar(arquivo) {
    if (visitados.has(arquivo)) return;
    visitados.add(arquivo);
    for (const dep of grafo[arquivo] ?? []) visitar(dep);
    ordem.push(arquivo);
  }
  visitar(entrada);
  return ordem;
}

function naoUsados(grafo, entrada) {
  const usados = new Set(ordemDeCarga(grafo, entrada));
  return Object.keys(grafo).filter((f) => !usados.has(f)).toSorted();
}

const g = { "main.js": ["app.js", "util.js"], "app.js": ["api.js", "util.js"], "api.js": ["util.js"], "util.js": [], "velho.js": ["util.js"] };
console.log(ordemDeCarga(g, "main.js"), naoUsados(g, "main.js"));
` },
    setup: R`window.__grafo = function () {
  return { "main.js": ["app.js", "util.js"], "app.js": ["api.js", "util.js"], "api.js": ["util.js"], "util.js": [], "velho.js": ["util.js"] };
};`,
    dica: R`Crie uma função interna ‹visitar(arquivo)›: se já visitou, sai; marca como visitado; chama ‹visitar› para cada dependência; **depois** faz ‹ordem.push(arquivo)›. O ‹Set› de visitados também evita loop infinito em importações circulares.`,
    testes: [
      { d: "ordem do exemplo", f: R`const r = ordemDeCarga(__grafo(), "main.js"); return JSON.stringify(r) === '["util.js","api.js","app.js","main.js"]' || "Recebi " + JSON.stringify(r);` },
      { d: "arquivo sem dependências", f: R`const r = ordemDeCarga(__grafo(), "util.js"); return JSON.stringify(r) === '["util.js"]' || "Recebi " + JSON.stringify(r);` },
      { d: "não trava com import circular", f: R`const r = ordemDeCarga({ "a.js": ["b.js"], "b.js": ["a.js"] }, "a.js"); return JSON.stringify(r) === '["b.js","a.js"]' || "Recebi " + JSON.stringify(r);` },
      { d: "naoUsados", f: R`const g = __grafo(); g["lixo.js"] = []; const r = naoUsados(g, "main.js"); return JSON.stringify(r) === '["lixo.js","velho.js"]' || "Recebi " + JSON.stringify(r);` }
    ]
  },
  quiz: [
    { p: "Por que o servidor de desenvolvimento do Vite sobe tão rápido?", o: ["Porque ele empacota tudo em paralelo", "Porque ele ignora o TypeScript", "Porque ele guarda o bundle pronto na nuvem", "Porque em dev ele não empacota: serve módulos ES nativos sob demanda"], c: 3, exp: "O navegador moderno entende ‹import›; o Vite só transforma cada arquivo quando ele é pedido. O empacotamento completo fica para o ‹build›." },
    { p: "O que é tree shaking?", o: ["Reordenar a árvore do DOM", "Atualizar dependências automaticamente", "Remover do bundle o código exportado que ninguém importa", "Dividir o bundle em vários arquivos por rota"], c: 2, exp: "Como os imports ES são estáticos, o bundler sabe o que é usado e descarta o resto, deixando o arquivo final menor." },
    { p: "Qual bundler o Next.js usa por padrão nas versões atuais?", o: ["Vite", "Grunt", "Webpack", "Turbopack"], c: 3, exp: "O Next.js traz o Turbopack integrado. Vite é a escolha comum para apps React sem Next." }
  ],
  pc: [
    "Crie um projeto: ‹pnpm create vite meu-app --template react-ts›, depois ‹cd meu-app›, ‹pnpm install› e ‹pnpm dev›. Abra o endereço mostrado.",
    "Com a página aberta, edite um texto em ‹src/App.tsx› e salve: veja o HMR trocar só aquilo, sem recarregar.",
    "Rode ‹pnpm build› e abra a pasta ‹dist/assets›: veja os nomes com hash e o JavaScript minificado. Depois ‹pnpm preview›."
  ],
  links: [
    { t: "Vite: Por que Vite", u: "https://vite.dev/guide/why.html" },
    { t: "Vite: Primeiros passos", u: "https://vite.dev/guide/" },
    { t: "MDN: Import maps", u: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap" },
    { t: "Next.js: Turbopack", u: "https://nextjs.org/docs/app/api-reference/turbopack" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ferramentas-4",
  t: "Git e GitHub de verdade",
  min: 40,
  zona: "qualidade",
  body: R`
Se existe uma ferramenta que todo dev usa, é o **Git**. Ele guarda o histórico completo do projeto, permite trabalhar em várias coisas ao mesmo tempo sem bagunça e é a base da colaboração: deploy, revisão de código e CI giram em torno dele. O **GitHub** (ou GitLab, Bitbucket) é onde os repositórios ficam hospedados e onde acontece a colaboração.

>⏳ Antes: "versionamento" era ‹site_v2_final_AGORA_VAI.zip›, ou uma pasta compartilhada na rede, e o deploy era arrastar arquivos por **FTP** para o servidor (e rezar para não sobrescrever a alteração do colega). Quem tinha controle de versão usava **SVN** ou Visual SourceSafe: centralizados, com "check-out" que travava o arquivo. O Git (2005) é **distribuído**: cada clone tem o histórico inteiro, criar ramos é instantâneo, e o deploy virou "dar push na branch principal".

## Os conceitos

- **Repositório**: a pasta do projeto com o histórico (fica na subpasta oculta ‹.git›).
- **Commit**: uma "foto" do projeto num instante, com autor, data e mensagem. É a unidade do histórico.
- **Staging (index)**: a área de preparação. Você escolhe **o que** entra no próximo commit com ‹git add›.
- **Branch**: uma linha de trabalho independente. A principal costuma se chamar ‹main›.
- **Merge**: juntar o trabalho de uma branch em outra.
- **Remote**: a cópia no servidor (GitHub), normalmente chamada ‹origin›. ‹push› envia, ‹pull› traz.

~~~bash | o ciclo diário
git status                    # o que mudou? (rode toda hora)
git diff                      # ver as mudanças linha a linha
git add src/App.tsx           # preparar um arquivo (ou: git add . para tudo)
git commit -m "feat: adiciona filtro por data"
git push                      # enviar para o GitHub
git pull                      # trazer o que os outros enviaram
git log --oneline --graph     # histórico resumido
~~~

## Branches e pull requests: o fluxo de trabalho

O fluxo mais usado em times (o "GitHub flow") é simples:

1. Atualize a ‹main›: ‹git switch main› e ‹git pull›.
2. Crie uma branch para a tarefa: ‹git switch -c feat/filtro-data›.
3. Trabalhe em commits pequenos e com mensagens claras.
4. Envie: ‹git push -u origin feat/filtro-data›.
5. No GitHub, abra um **pull request** (PR): o pedido para juntar sua branch na ‹main›. Ali acontecem a **revisão de código** (colegas comentam linha a linha) e o **CI** (testes e lint rodam automaticamente).
6. Aprovado e com o CI verde, o PR é **mergeado**. Muitas vezes o deploy acontece sozinho em seguida.
7. Apague a branch e volte ao passo 1.

>💡 ‹git switch› (trocar de branch) e ‹git restore› (desfazer mudanças em arquivos) são os comandos modernos que substituem os vários usos confusos do antigo ‹git checkout›. Você ainda vai ver ‹checkout› em tutoriais; ele continua funcionando.

## Conflitos

Se duas branches mudaram **as mesmas linhas**, o Git não adivinha qual vale e marca um **conflito** no arquivo:

~~~txt | um conflito
<<<<<<< HEAD
const limite = 20;
=======
const limite = 50;
>>>>>>> feat/paginacao
~~~

Você edita o arquivo deixando a versão certa (pode ser uma combinação), apaga os marcadores, faz ‹git add› e conclui o merge com ‹git commit›. O VS Code mostra botões "Accept Current / Incoming / Both" que ajudam muito. Conflito não é erro: é o Git pedindo uma decisão humana.

## .gitignore: o que NÃO vai para o repositório

~~~txt | .gitignore típico de projeto web
node_modules/
dist/
.next/
coverage/
.env
.env.*
!.env.example
*.log
.DS_Store
~~~

>! **Nunca commite segredos** (senhas, chaves de API, strings de conexão). O histórico do Git é para sempre: apagar o arquivo num commit seguinte **não** remove a senha dos commits antigos, e repositórios públicos são varridos por robôs em minutos. Se vazou, considere a chave comprometida e **troque-a**. Veja a última aula deste módulo.

## Mensagens de commit

Uma convenção muito usada é a **Conventional Commits**: ‹tipo(escopo opcional): descrição›. Tipos comuns: ‹feat› (funcionalidade), ‹fix› (correção), ‹docs›, ‹refactor›, ‹test›, ‹chore› (manutenção), ‹perf›, ‹style›, ‹build›, ‹ci›. Um ‹!› depois do tipo (‹feat!: …›) indica mudança que quebra compatibilidade. Além de deixar o histórico legível, ferramentas usam isso para gerar changelog e **calcular a próxima versão** automaticamente: ‹fix› sobe o patch, ‹feat› sobe o minor, ‹!› sobe o major. É exatamente o que você vai implementar no laboratório.

>💡 Commit bom é pequeno e conta **por quê**, não só o quê: "fix: evita total negativo quando o cupom é maior que o pedido" vale mais que "ajustes".
`,
  lab: {
    tipo: "js",
    enun: R`Implemente duas ferramentas de Conventional Commits:

1. ‹mensagemValida(msg)›: ‹true› se a **primeira linha** segue ‹tipo(escopo opcional)!opcional: descrição›, onde:
   - ‹tipo› é um de ‹feat›, ‹fix›, ‹docs›, ‹style›, ‹refactor›, ‹perf›, ‹test›, ‹build›, ‹ci›, ‹chore›;
   - o escopo, se houver, fica entre parênteses e não é vazio;
   - depois dos dois-pontos vem **um espaço** e uma descrição não vazia.
2. ‹proximaVersao(versao, mensagens)›: recebe a versão atual (‹"1.4.2"›) e uma lista de mensagens de commit e retorna a próxima versão:
   - alguma mensagem com ‹!› antes dos dois-pontos, ou contendo ‹BREAKING CHANGE›: sobe o **major** (‹2.0.0›);
   - senão, algum ‹feat›: sobe o **minor** (‹1.5.0›);
   - senão, algum ‹fix›: sobe o **patch** (‹1.4.3›);
   - senão, a versão não muda.`,
    arquivos: { js: R`const TIPOS = ["feat", "fix", "docs", "style", "refactor", "perf", "test", "build", "ci", "chore"];

function mensagemValida(msg) {
  const primeira = msg.split("\n")[0];
  // TODO: dica: uma expressão regular resolve
  return primeira.includes(":");
}

function proximaVersao(versao, mensagens) {
  const [major, minor, patch] = versao.split(".").map(Number);
  // TODO
  return versao;
}
` },
    sol: { js: R`const TIPOS = ["feat", "fix", "docs", "style", "refactor", "perf", "test", "build", "ci", "chore"];
const PADRAO = new RegExp("^(" + TIPOS.join("|") + ")(\\([^()\\s][^()]*\\))?(!)?: \\S");

function mensagemValida(msg) {
  const primeira = msg.split("\n")[0];
  return PADRAO.test(primeira);
}

function proximaVersao(versao, mensagens) {
  const [major, minor, patch] = versao.split(".").map(Number);
  const quebra = mensagens.some((m) => /^\w+(\([^)]*\))?!:/.test(m) || m.includes("BREAKING CHANGE"));
  if (quebra) return (major + 1) + ".0.0";
  if (mensagens.some((m) => /^feat(\(|!|:)/.test(m))) return major + "." + (minor + 1) + ".0";
  if (mensagens.some((m) => /^fix(\(|!|:)/.test(m))) return major + "." + minor + "." + (patch + 1);
  return versao;
}

console.log(mensagemValida("feat(api): adiciona filtro"), proximaVersao("1.4.2", ["fix: x", "feat: y"]));
` },
    dica: R`Uma regex para a primeira linha: ‹^(feat|fix|...)(\([^)]+\))?!?: \S›. Monte a lista de tipos com ‹TIPOS.join("|")› e ‹new RegExp(...)› (lembre de dobrar as barras dentro de string). Em ‹proximaVersao›, verifique na ordem: quebra, ‹feat›, ‹fix›.`,
    testes: [
      { d: "aceita mensagens válidas", f: R`const ok = ["feat: adiciona busca", "fix(api): corrige timeout", "chore!: remove Node 18", "docs(readme): instruções\n\ncorpo do commit"]; for (const m of ok) if (!mensagemValida(m)) return "Deveria aceitar: " + m.split("\n")[0]; return true;` },
      { d: "recusa mensagens inválidas", f: R`const ruins = ["ajustes", "feature: nova tela", "fix:sem espaço", "feat(): escopo vazio", "fix: ", "Fix: maiúscula"]; for (const m of ruins) if (mensagemValida(m)) return "Deveria recusar: '" + m + "'"; return true;` },
      { d: "feat sobe o minor e fix sobe o patch", f: R`const a = proximaVersao("1.4.2", ["fix: a", "feat(ui): b"]), b = proximaVersao("1.4.2", ["fix: a", "docs: b"]); return (a === "1.5.0" && b === "1.4.3") || "Recebi " + a + " e " + b;` },
      { d: "quebra de compatibilidade sobe o major", f: R`const a = proximaVersao("1.4.2", ["feat!: nova API"]), b = proximaVersao("1.4.2", ["fix: x\n\nBREAKING CHANGE: remove opção"]), c = proximaVersao("1.4.2", ["fix(core)!: muda retorno"]); return (a === "2.0.0" && b === "2.0.0" && c === "2.0.0") || "Recebi " + [a, b, c].join(", ");` },
      { d: "sem feat/fix, a versão não muda", f: R`const r = proximaVersao("1.4.2", ["docs: x", "chore: y"]); return r === "1.4.2" || "Recebi " + r;` }
    ]
  },
  quiz: [
    { p: "Você commitou uma chave de API e, no commit seguinte, apagou o arquivo. Está resolvido?", o: ["Sim, o arquivo sumiu", "Sim, desde que o repositório seja privado", "Não: a chave continua no histórico; é preciso trocá-la (revogar)", "Sim, se você fizer push com --force"], c: 2, exp: "O histórico guarda todas as versões. Considere a chave vazada, gere outra e, se necessário, limpe o histórico. E use ‹.env› + ‹.gitignore› daqui para frente." },
    { p: "Para que serve um pull request?", o: ["Baixar o código do GitHub", "Apagar branches antigas", "Propor juntar uma branch na principal, com revisão e CI antes do merge", "Criar uma cópia do repositório na sua conta"], c: 2, exp: "O PR é o ponto de revisão: colegas comentam, testes rodam, e só então o código entra na ‹main›." },
    { p: "Pelo Conventional Commits, qual mensagem indica nova funcionalidade sem quebrar compatibilidade?", o: ["‹feat: exporta CSV›", "‹fix: botão salvar›", "‹feat!: remove API v1›", "‹chore: exporta CSV›"], c: 0, exp: "‹feat› é funcionalidade (sobe o minor). O ‹!› sinaliza quebra (major); ‹fix› é correção (patch)." }
  ],
  pc: [
    "Instale o Git (git-scm.com) e configure: ‹git config --global user.name \"Seu Nome\"› e ‹git config --global user.email \"voce@exemplo.com\"›. Opcional: ‹git config --global init.defaultBranch main›.",
    "Numa pasta de teste: ‹git init›, crie um ‹README.md›, ‹git add .›, ‹git commit -m \"docs: cria readme\"›. Veja com ‹git log --oneline›.",
    "Crie uma branch (‹git switch -c feat/teste›), altere o README, commite, volte para a ‹main› (‹git switch main›) e faça ‹git merge feat/teste›.",
    "Provoque um conflito: altere a mesma linha em duas branches e faça o merge. Resolva pelo VS Code.",
    "Crie uma conta no GitHub, um repositório vazio e siga as instruções de ‹git remote add origin …› e ‹git push -u origin main›. Depois abra um pull request a partir de uma branch."
  ],
  links: [
    { t: "Git: livro Pro Git (em português)", u: "https://git-scm.com/book/pt-br/v2" },
    { t: "Git: documentação de referência", u: "https://git-scm.com/docs" },
    { t: "GitHub Docs: sobre pull requests", u: "https://docs.github.com/pt/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests" },
    { t: "Conventional Commits", u: "https://www.conventionalcommits.org/pt-br/v1.0.0/" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ferramentas-5",
  t: "Qualidade automática: ESLint, Prettier, Biome e EditorConfig",
  min: 30,
  zona: "qualidade",
  body: R`
Revisão de código não deveria gastar tempo discutindo aspas simples ou duplas, nem caçando um ‹==› esquecido. Isso é trabalho para máquina. Duas categorias de ferramenta cuidam disso:

- **Formatador**: decide a **aparência** (indentação, quebras de linha, aspas, ponto e vírgula). Não discute, só aplica. Ex.: **Prettier**.
- **Linter**: analisa o código procurando **problemas**: variável não usada, ‹==› em vez de ‹===›, ‹await› esquecido, regras de hooks do React violadas, possíveis bugs. Ex.: **ESLint**.
- **Biome** faz as duas coisas numa ferramenta só.

>⏳ Antes: guias de estilo em PDF que ninguém lia, discussões em revisão sobre espaços × tabs, e linters como JSLint e JSHint, com regras fixas e configuração limitada. Hoje a formatação é automática ao salvar e o linter aponta o problema no editor enquanto você digita.

## ESLint 9: flat config

O ESLint é o linter padrão do ecossistema, com milhares de regras e plugins (React, TypeScript, acessibilidade, Next.js). Desde a versão 9 a configuração é um arquivo JavaScript único, o **flat config** (‹eslint.config.js›), que substituiu o antigo ‹.eslintrc›:

~~~js | eslint.config.js (hoje)
import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";

export default defineConfig(
  globalIgnores(["dist"]),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      eqeqeq: "error",
      "no-console": "warn",
    },
  }
);
~~~

~~~json | .eslintrc.json (antes, formato legado)
{
  "extends": ["eslint:recommended", "plugin:react/recommended"],
  "env": { "browser": true },
  "rules": { "eqeqeq": "error" }
}
~~~

Você raramente escreve isso do zero: templates do Vite e do Next já trazem uma configuração. Cada regra tem nível ‹"off"›, ‹"warn"› ou ‹"error"›. Rode com ‹pnpm eslint .› (ou o script ‹pnpm lint›); muitas regras se corrigem sozinhas com ‹--fix›.

## Prettier

O Prettier reescreve o código num estilo único, com pouquíssimas opções (de propósito). Configuração típica num ‹.prettierrc›: ‹{ "semi": true, "singleQuote": false, "printWidth": 100 }›. Rode com ‹pnpm prettier --write .› ou, melhor, deixe o editor formatar ao salvar.

>! ESLint e Prettier juntos: deixe a **aparência** só com o Prettier. Regras de estilo do ESLint brigariam com ele; os presets atuais do ESLint já não incluem regras de formatação.

## Biome 2: tudo em um

O **Biome** (escrito em Rust) é formatador **e** linter numa ferramenta, com uma configuração só (‹biome.json›) e velocidade muito maior. Ele é compatível com o estilo do Prettier e implementa centenas de regras equivalentes às do ESLint, inclusive para React e TypeScript.

~~~bash | Biome em um projeto
pnpm add -D @biomejs/biome
pnpm biome init                # cria biome.json
pnpm biome check --write .     # formata, organiza imports e aplica correções seguras
~~~

**Qual escolher?** ESLint + Prettier é o combo mais difundido e com mais plugins (alguns frameworks dependem de regras específicas). Biome é mais simples e rápido, ótimo para projetos novos. O importante é o time usar **um** padrão, automatizado.

## EditorConfig e "format on save"

O arquivo ‹.editorconfig› combina o básico entre editores diferentes (VS Code, JetBrains, Vim): indentação, fim de linha, charset. Ajuda principalmente quem mistura Windows (CRLF) e Linux/Mac (LF).

~~~txt | .editorconfig
root = true

[*]
indent_style = space
indent_size = 2
end_of_line = lf
charset = utf-8
insert_final_newline = true
trim_trailing_whitespace = true
~~~

No VS Code, instale a extensão do Prettier ou do Biome (e a do ESLint, se usar) e ative **Format On Save** nas configurações. A partir daí, salvar = formatar. Combinado com o linter sublinhando problemas, metade dos comentários de revisão desaparece.

## O que um linter faz por dentro

Um linter lê o código, monta uma árvore sintática (AST) e aplica **regras**: cada regra procura um padrão e reporta arquivo, linha e mensagem. No laboratório você vai escrever um "linter de brinquedo" que trabalha linha a linha, com expressões regulares. Um linter de verdade usa a AST (por isso não confunde ‹==› dentro de uma string com código), mas a ideia é a mesma.

~~~live js | a mesma informação, formatada de jeitos diferentes
const config = {nome:"app",regras:{eqeqeq:"error","no-var":"error"},ignorar:["dist","node_modules"]};
console.log(JSON.stringify(config));          // "minificado"
console.log(JSON.stringify(config, null, 2)); // "formatado": mais fácil de revisar
~~~

>💡 Para garantir que ninguém envie código fora do padrão, o lint roda também no **CI**, em cada pull request (você verá no módulo de produção). Alguns times usam ainda um *pre-commit hook* (ferramentas como Husky ou Lefthook) para rodar o formatador antes de cada commit.
`,
  lab: {
    tipo: "js",
    enun: R`Escreva um linter de brinquedo. ‹lint(codigo)› recebe o código-fonte (texto) e retorna um array de problemas ‹{ linha, regra }› (linhas começam em **1**), ordenado por linha. Regras:

- ‹"no-var"›: a linha usa ‹var › (a palavra ‹var› seguida de espaço, como palavra inteira);
- ‹"eqeqeq"›: a linha usa ‹==› ou ‹!=› que **não** façam parte de ‹===› ou ‹!==›;
- ‹"no-debugger"›: a linha contém a palavra ‹debugger›.

Ignore linhas que começam (depois de espaços) com ‹//›. Se uma linha violar mais de uma regra, reporte todas, na ordem acima.`,
    arquivos: { js: R`function lint(codigo) {
  const problemas = [];
  const linhas = codigo.split("\n");
  // TODO: para cada linha, testar as regras
  return problemas;
}

const exemplo = [
  "var x = 1;",
  "if (x == 2) {",
  "  // var comentado não conta",
  "  debugger;",
  "}",
  "const ok = x === 3;",
].join("\n");
console.log(lint(exemplo));
` },
    sol: { js: R`const REGRAS = [
  { regra: "no-var", padrao: /\bvar\s/ },
  { regra: "eqeqeq", padrao: /(^|[^=!])[=!]=(?!=)/ },
  { regra: "no-debugger", padrao: /\bdebugger\b/ },
];

function lint(codigo) {
  const problemas = [];
  codigo.split("\n").forEach((texto, i) => {
    if (texto.trim().startsWith("//")) return;
    for (const { regra, padrao } of REGRAS) {
      if (padrao.test(texto)) problemas.push({ linha: i + 1, regra });
    }
  });
  return problemas;
}

const exemplo = [
  "var x = 1;",
  "if (x == 2) {",
  "  // var comentado não conta",
  "  debugger;",
  "}",
  "const ok = x === 3;",
].join("\n");
console.log(lint(exemplo));
` },
    dica: R`Percorra ‹codigo.split("\n")› com ‹forEach((texto, i) => …)› e use ‹i + 1› como linha. Regex úteis: ‹/\bvar\s/›, ‹/\bdebugger\b/› e, para ‹==›/‹!=› que não sejam parte de ‹===›: ‹/(^|[^=!])[=!]=(?!=)/›.`,
    testes: [
      { d: "detecta var e debugger com o número da linha", f: R`const r = lint("var a = 1;\nconst b = 2;\ndebugger;"); return JSON.stringify(r) === JSON.stringify([{ linha: 1, regra: "no-var" }, { linha: 3, regra: "no-debugger" }]) || "Recebi " + JSON.stringify(r);` },
      { d: "eqeqeq pega == e != mas não === nem !==", f: R`const r = lint("a == b\na === b\na != b\na !== b"); return JSON.stringify(r) === JSON.stringify([{ linha: 1, regra: "eqeqeq" }, { linha: 3, regra: "eqeqeq" }]) || "Recebi " + JSON.stringify(r);` },
      { d: "ignora comentários e palavras parecidas", f: R`const r = lint("  // var x == 1; debugger\nconst variavel = 1;\nconst invar = 2;"); return r.length === 0 || "Não deveria haver problemas, recebi " + JSON.stringify(r);` },
      { d: "várias regras na mesma linha, na ordem", f: R`const r = lint("var ok = a == b; debugger;"); return JSON.stringify(r.map(p => p.regra)) === '["no-var","eqeqeq","no-debugger"]' || "Recebi " + JSON.stringify(r);` }
    ]
  },
  quiz: [
    { p: "Qual a diferença entre formatador e linter?", o: ["O linter só roda no CI; o formatador só no editor", "Formatador cuida da aparência; linter aponta problemas e possíveis bugs", "Linter só funciona em TypeScript", "Nenhuma: o Prettier e o ESLint fazem as mesmas coisas"], c: 1, exp: "Prettier/Biome formatam (espaços, aspas, quebras). ESLint/Biome lint encontram ‹==›, variáveis não usadas, hooks mal usados etc." },
    { p: "Como se chama o arquivo de configuração do ESLint 9?", o: ["‹.eslintrc.json›", "‹eslint.config.js› (flat config)", "‹package.lock›", "‹eslint.json›"], c: 1, exp: "O ESLint 9 adotou o flat config, um arquivo JavaScript que exporta um array de configurações. ‹.eslintrc› é o formato legado." },
    { p: "Para que serve o ‹.editorconfig›?", o: ["Configurar o tema do VS Code", "Definir regras de lint", "Guardar as variáveis de ambiente do projeto", "Padronizar indentação, fim de linha e charset entre editores"], c: 3, exp: "É um padrão lido por vários editores para que todo mundo use, por exemplo, 2 espaços e LF, independentemente do editor ou sistema." }
  ],
  pc: [
    "No projeto Vite criado antes, rode ‹pnpm lint› (o template já traz ESLint) e veja a saída. Introduza um ‹var› ou uma variável não usada e rode de novo.",
    "Instale o Prettier (‹pnpm add -D prettier›) e a extensão do Prettier no VS Code. Em Configurações, marque **Format On Save** e defina o Prettier como formatador padrão. Bagunce a indentação de um arquivo e salve.",
    "Alternativa: num projeto de teste, experimente o Biome com ‹pnpm add -D @biomejs/biome›, ‹pnpm biome init› e ‹pnpm biome check --write .›.",
    "Crie um ‹.editorconfig› na raiz com o conteúdo da aula."
  ],
  links: [
    { t: "ESLint: Configuration Files (flat config)", u: "https://eslint.org/docs/latest/use/configure/configuration-files" },
    { t: "Prettier: documentação", u: "https://prettier.io/docs/" },
    { t: "Biome: Getting started", u: "https://biomejs.dev/guides/getting-started/" },
    { t: "EditorConfig", u: "https://editorconfig.org/" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ferramentas-6",
  t: "Estrutura de projeto e variáveis de ambiente",
  min: 30,
  body: R`
Para fechar o módulo, vamos juntar as peças: como é a cara de um projeto moderno e como lidar com **configuração** e **segredos** (endereços de API, chaves, senhas de banco) sem colocá-los no código.

## A estrutura de um projeto

Não existe uma única estrutura "certa", mas projetos Vite e Next seguem padrões parecidos:

~~~txt | um projeto React + Vite organizado
meu-app/
├─ .github/workflows/ci.yml   ← CI: lint, tipos e testes em cada PR
├─ public/                    ← estáticos servidos como estão
├─ src/
│  ├─ main.tsx                ← ponto de entrada
│  ├─ App.tsx
│  ├─ components/             ← componentes reutilizáveis (Botao, Modal…)
│  ├─ features/               ← uma pasta por funcionalidade (pedidos/, usuarios/)
│  ├─ lib/                    ← utilitários, cliente da API, formatação
│  └─ styles/
├─ .editorconfig
├─ .env.example               ← modelo das variáveis (commitado, SEM valores reais)
├─ .env.local                 ← valores reais da sua máquina (NUNCA commitado)
├─ .gitignore
├─ eslint.config.js
├─ index.html
├─ package.json
├─ pnpm-lock.yaml
├─ README.md                  ← como instalar, rodar e contribuir
├─ tsconfig.json
└─ vite.config.ts
~~~

>⏳ Antes: um ‹config.php› ou ‹web.config› com a senha do banco **dentro** do código, copiado por FTP para o servidor, e versões diferentes do arquivo em cada máquina "porque o meu é diferente". Hoje a regra é: o **código** é o mesmo em todo lugar; o que muda entre ambientes vem de **variáveis de ambiente**.

## Variáveis de ambiente

São pares ‹NOME=valor› que o sistema operacional entrega ao processo. No Node, ficam em ‹process.env.NOME›. Para não precisar exportá-las à mão, usamos arquivos ‹.env›:

~~~txt | .env.local (exemplo; não vai para o Git)
# banco local
DATABASE_URL=postgres://dev:dev@localhost:5432/meuapp
API_SECRET=troque-isto-por-um-valor-longo-e-aleatorio

# visível no navegador (prefixo VITE_)
VITE_API_URL=http://localhost:3000
~~~

Regras importantes:

- **Commite** um ‹.env.example› com os **nomes** das variáveis e valores falsos, para quem clonar saber o que configurar.
- **Não commite** ‹.env›, ‹.env.local› e afins (estão no ‹.gitignore› da aula de Git).
- Em produção, as variáveis são configuradas no painel da hospedagem (Vercel, servidor, Docker), nunca num arquivo no repositório.
- O Node lê ‹.env› sozinho com ‹node --env-file=.env app.js›; Vite e Next carregam esses arquivos automaticamente.

## O que vai para o navegador é público

Este é o ponto que mais causa vazamento. Tudo que o código do **frontend** usa acaba no JavaScript baixado pelo usuário, e qualquer pessoa pode ler. Por isso as ferramentas exigem um **prefixo** para expor uma variável ao navegador:

| ferramenta | no navegador | só no servidor |
|---|---|---|
| Vite | ‹import.meta.env.VITE_API_URL› (prefixo ‹VITE_›) | o Vite não expõe variáveis sem o prefixo |
| Next.js | ‹process.env.NEXT_PUBLIC_API_URL› (prefixo ‹NEXT_PUBLIC_›) | ‹process.env.DATABASE_URL› em código de servidor |

>! **Nunca** coloque segredo numa variável ‹VITE_› ou ‹NEXT_PUBLIC_›: ela será embutida no bundle. Chaves de API privadas, senha de banco e tokens ficam **só no servidor**. Se o frontend precisa de algo que exige segredo, ele chama **o seu backend**, e o backend chama o serviço com a chave.

~~~live js | simulando o que o Vite expõe ao navegador
const env = {
  DATABASE_URL: "postgres://dev:dev@localhost/app",
  API_SECRET: "super-secreto",
  VITE_API_URL: "http://localhost:3000",
  VITE_TEMA: "escuro",
};

// o Vite só deixa passar o que começa com VITE_
const publico = Object.fromEntries(
  Object.entries(env).filter(([nome]) => nome.startsWith("VITE_"))
);
console.log("vai para o bundle:", publico);
console.log("fica de fora:", Object.keys(env).filter((n) => !(n in publico)));
~~~

## Valide a configuração na partida

Variável faltando ou com valor errado costuma gerar erros estranhos longe da causa. Uma boa prática é **validar tudo ao iniciar** e falhar com uma mensagem clara: "Faltam as variáveis DATABASE_URL e API_SECRET". No módulo de backend você fará isso com Zod; no laboratório, à mão.

>💡 Um ‹README.md› com "Como rodar" (pré-requisitos, ‹pnpm install›, copiar ‹.env.example› para ‹.env.local›, ‹pnpm dev›) é o melhor presente para o colega que chega, e para você mesmo daqui a seis meses.
`,
  lab: {
    tipo: "js",
    enun: R`Implemente as peças de um carregador de configuração:

1. ‹lerEnv(texto)›: transforma o conteúdo de um arquivo ‹.env› num objeto.
   - uma variável por linha, no formato ‹NOME=valor›; espaços em volta do nome e do valor são removidos;
   - ignore linhas vazias e linhas que começam com ‹#›;
   - o valor pode conter ‹=› (só o **primeiro** ‹=› separa nome e valor);
   - se o valor estiver entre aspas duplas ou simples, remova as aspas.
2. ‹faltando(env, obrigatorias)›: lista (na ordem de ‹obrigatorias›) os nomes que não existem em ‹env› ou estão com valor vazio.
3. ‹publicas(env)›: objeto só com as variáveis que começam com ‹VITE_›.`,
    arquivos: { js: R`function lerEnv(texto) {
  const env = {};
  // TODO: percorrer as linhas
  return env;
}

function faltando(env, obrigatorias) {
  // TODO
  return [];
}

function publicas(env) {
  // TODO
  return env;
}
` },
    sol: { js: R`function lerEnv(texto) {
  const env = {};
  for (const bruta of texto.split("\n")) {
    const linha = bruta.trim();
    if (!linha || linha.startsWith("#")) continue;
    const i = linha.indexOf("=");
    if (i < 0) continue;
    const nome = linha.slice(0, i).trim();
    let valor = linha.slice(i + 1).trim();
    if (valor.length >= 2 && (valor[0] === '"' || valor[0] === "'") && valor.at(-1) === valor[0]) {
      valor = valor.slice(1, -1);
    }
    env[nome] = valor;
  }
  return env;
}

function faltando(env, obrigatorias) {
  return obrigatorias.filter((nome) => !env[nome]);
}

function publicas(env) {
  return Object.fromEntries(Object.entries(env).filter(([nome]) => nome.startsWith("VITE_")));
}

console.log(lerEnv("A=1\n# comentário\nB = \"dois\"\nURL=postgres://x?a=b"));
` },
    dica: R`Para cada linha: ‹trim()›, pule vazias e as que começam com ‹#›. Use ‹indexOf("=")› (não ‹split("=")›, que quebraria valores com ‹=›). Para as aspas: se o primeiro e o último caractere forem a mesma aspa, ‹slice(1, -1)›. ‹faltando›: ‹filter(nome => !env[nome])›. ‹publicas›: ‹Object.fromEntries› + ‹filter›.`,
    testes: [
      { d: "lê pares simples e ignora comentários e linhas vazias", f: R`const r = lerEnv("A=1\n\n# comentário\nB=dois\n"); return JSON.stringify(r) === '{"A":"1","B":"dois"}' || "Recebi " + JSON.stringify(r);` },
      { d: "remove espaços e aspas, e mantém = dentro do valor", f: R`const r = lerEnv("  NOME = \"Ana Souza\"  \nTEMA='escuro'\nDATABASE_URL=postgres://u:p@host/db?ssl=true"); return (r.NOME === "Ana Souza" && r.TEMA === "escuro" && r.DATABASE_URL === "postgres://u:p@host/db?ssl=true") || "Recebi " + JSON.stringify(r);` },
      { d: "faltando aponta ausentes e vazias", f: R`const r = faltando({ A: "1", B: "" }, ["A", "B", "C"]); return JSON.stringify(r) === '["B","C"]' || "Recebi " + JSON.stringify(r);` },
      { d: "publicas só com VITE_", f: R`const r = publicas({ VITE_API_URL: "x", API_SECRET: "y", VITE_TEMA: "z" }); return JSON.stringify(r) === '{"VITE_API_URL":"x","VITE_TEMA":"z"}' || "Recebi " + JSON.stringify(r);` }
    ]
  },
  quiz: [
    { p: "Onde guardar a chave secreta de um serviço de pagamento usada pelo seu app Next.js?", o: ["Em NEXT_PUBLIC_PAGAMENTO_KEY", "Direto no componente, num const", "Numa variável sem prefixo, usada só em código de servidor", "No ‹.env.example›, que vai para o repositório"], c: 2, exp: "Variáveis com ‹NEXT_PUBLIC_› (ou ‹VITE_›) vão para o navegador. Segredos ficam no servidor, que faz a chamada ao serviço." },
    { p: "Qual arquivo deve ir para o repositório?", o: ["‹.env.local›", "Nenhum arquivo .env", "‹.env.production›, com os valores reais", "‹.env.example›, com nomes e valores falsos"], c: 3, exp: "O ‹.env.example› documenta as variáveis necessárias sem expor valores reais. Os arquivos com valores ficam no ‹.gitignore›." },
    { p: "Por que validar as variáveis de ambiente na inicialização?", o: ["Para deixar o app mais rápido", "Porque o Node exige", "Para falhar cedo, com mensagem clara, em vez de erros estranhos depois", "Para o build ficar menor"], c: 2, exp: "Uma configuração faltando detectada na partida é fácil de corrigir; descoberta no meio de uma requisição, vira um mistério." }
  ],
  pc: [
    "No projeto Vite, crie ‹.env.local› com ‹VITE_TITULO=Meu app› e mostre ‹import.meta.env.VITE_TITULO› no ‹App.tsx›. Reinicie o ‹pnpm dev› e confira.",
    "Crie também ‹SEGREDO=123› (sem prefixo) e tente usar ‹import.meta.env.SEGREDO›: veja que vem ‹undefined›.",
    "Confirme que ‹.env.local› está no ‹.gitignore› (rode ‹git status› e veja que ele não aparece). Crie um ‹.env.example› com os nomes.",
    "Rode ‹pnpm build› e procure, nos arquivos de ‹dist/assets›, o texto de ‹VITE_TITULO›: ele está lá, público."
  ],
  links: [
    { t: "Vite: Env Variables and Modes", u: "https://vite.dev/guide/env-and-mode.html" },
    { t: "Next.js: Environment Variables", u: "https://nextjs.org/docs/app/guides/environment-variables" },
    { t: "Node.js: process.env", u: "https://nodejs.org/api/process.html#processenv" },
    { t: "Node.js: --env-file", u: "https://nodejs.org/api/cli.html#--env-fileconfig" }
  ]
}

  ]
});
}
