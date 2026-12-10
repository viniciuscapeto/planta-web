{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];
M.push({
  id: "next",
  n: 9,
  t: "Next.js: App Router, Server Components e Server Actions",
  zona: "rotas",
  fase: 5,
  resumo: "Como o Next.js 16 junta rotas por pastas, renderização no servidor, busca de dados, cache e formulários num só projeto full stack em cima do React.",
  aulas: [

/* ------------------------------------------------------------------ */
{
  id: "next-1",
  t: "Por que um framework em cima do React",
  min: 30,
  body: R`
## O React sozinho resolve só uma parte

Nos módulos anteriores você usou o React para desenhar interface: componentes, props, estado, efeitos. Só que um site de verdade precisa de muito mais do que isso, e o React (de propósito) não responde a nenhuma destas perguntas:

- **Roteamento**: quando o usuário abre ‹/produtos/42›, que componente aparece? Como o botão Voltar do navegador funciona?
- **Renderização no servidor**: o Google e o WhatsApp (na prévia do link) recebem um HTML com conteúdo ou uma página em branco esperando o JavaScript?
- **Dados**: de onde vêm os produtos? Quem fala com o banco? Onde fica a senha do banco, que *não pode* ir para o navegador?
- **Build**: como juntar centenas de arquivos TypeScript, CSS e imagens em algo pequeno e rápido para produção?

Um **framework** (Next.js, React Router, Astro...) é a camada que responde a essas perguntas com convenções. Você escreve componentes React; ele cuida do resto.

>⏳ Em 2008 você tinha uma pasta com ‹index.php›, ‹produto.php?id=42› e ‹contato.php›. Cada arquivo era uma página, o servidor montava o HTML (com o banco ali do lado) e o navegador só exibia. Depois vieram as SPAs (Single Page Applications: um HTML vazio e um JavaScript enorme que desenha tudo no navegador), com ótima interatividade, mas com tela branca no começo, SEO ruim e a API separada. Os frameworks modernos fecharam o círculo: **arquivo vira rota e o servidor volta a gerar HTML**, só que agora com componentes React e interatividade onde precisa.

## Uma SPA "na unha"

Veja abaixo um roteador feito à mão com estado. Funciona, mas repare em tudo o que falta: a URL não muda, o botão Voltar não funciona, o título da aba não muda, nada é gerado no servidor e o Google veria uma página vazia.

~~~live react | roteador caseiro (o que o framework faz por você)
import { useState } from "react";

const paginas = {
  inicio: { titulo: "Início", texto: "Bem-vindo à loja." },
  produtos: { titulo: "Produtos", texto: "Caneca, camiseta e boné." },
  contato: { titulo: "Contato", texto: "Fale com a gente." },
};

export default function App() {
  const [atual, setAtual] = useState("inicio");
  const p = paginas[atual];
  return (
    <div>
      <nav style={{ display: "flex", gap: 8 }}>
        {Object.keys(paginas).map((k) => (
          <button key={k} onClick={() => setAtual(k)} aria-current={k === atual}>
            {paginas[k].titulo}
          </button>
        ))}
      </nav>
      <h1>{p.titulo}</h1>
      <p>{p.texto}</p>
    </div>
  );
}
~~~

## Next.js em uma frase

O **Next.js** (da Vercel, código aberto) é o framework React mais usado. Na versão 16, o modelo principal é o **App Router**: as pastas dentro de ‹app/› viram rotas, os componentes rodam **no servidor por padrão**, você busca dados direto do banco dentro do componente, envia formulários com **Server Actions** e o empacotador padrão é o **Turbopack** (o sucessor do Webpack, bem mais rápido).

~~~txt | estrutura mínima de um projeto Next.js 16
minha-loja/
├─ app/
│  ├─ layout.tsx        ← moldura de todas as páginas (html, body, menu)
│  ├─ page.tsx          ← a rota /
│  ├─ globals.css
│  └─ produtos/
│     ├─ page.tsx       ← a rota /produtos
│     └─ [id]/
│        └─ page.tsx    ← /produtos/1, /produtos/42 ...
├─ public/              ← arquivos servidos como estão (favicon, imagens)
├─ next.config.ts
├─ package.json
└─ tsconfig.json
~~~

~~~tsx | app/page.tsx: uma página completa (roda no servidor)
export default function Home() {
  return (
    <main>
      <h1>Minha loja</h1>
      <p>Este HTML sai pronto do servidor.</p>
    </main>
  );
}
~~~

## As alternativas

Next.js não é a única escolha, e é bom saber o que existe:

| Framework | Base | Ponto forte | Quando pensar nele |
|---|---|---|---|
| **Next.js 16** | React | Server Components, Server Actions, cache integrado, ecossistema enorme | Aplicação full stack em React; padrão de mercado |
| **React Router 7** (ex-Remix) | React | "Modo framework" com loaders e actions, muito apegado aos padrões web | Quem quer algo mais simples e explícito, ou já usa React Router |
| **TanStack Start** | React | Roteamento totalmente tipado, server functions | Times que já usam TanStack Query/Router |
| **Astro** | Qualquer (React, Vue, Svelte...) | Sites de conteúdo com quase zero JavaScript; "ilhas" interativas | Blogs, documentação, sites institucionais |
| **Nuxt / SvelteKit** | Vue / Svelte | O "Next.js" de cada ecossistema | Se o time escolheu Vue ou Svelte |

> Os conceitos deste módulo (rotas por arquivo, servidor gerando HTML, actions, streaming) aparecem em todos eles com nomes parecidos. Aprendendo bem um, os outros ficam fáceis.

>💡 O Next.js não roda no navegador desta plataforma. Nas aulas você vai ver o código real em blocos estáticos e exercitar os conceitos com React puro nos laboratórios. As tarefas "no seu computador" trazem o passo a passo de verdade.

## O laboratório

Antes de deixar o framework trabalhar, sinta a dor: complete o roteador caseiro para que ele também atualize o **título da aba**, algo que no Next.js é só exportar um ‹metadata›.
`,
  lab: {
    tipo: "react",
    enun: R`Complete o roteador caseiro:

1. Os botões **Início** e **Sobre** trocam a página: o ‹h1› deve mostrar o título da página atual ("Início" ou "Sobre").
2. Sempre que a página mudar, o título da aba (‹document.title›) deve virar ‹<título> | Minha loja› (por exemplo ‹Sobre | Minha loja›). Use ‹useEffect›.`,
    arquivos: { jsx: R`import { useState, useEffect } from "react";

export default function App() {
  const [pagina, setPagina] = useState("Início");

  // TODO: quando "pagina" mudar, atualize document.title

  return (
    <div>
      <nav>
        <button onClick={() => setPagina("Início")}>Início</button>
        {/* TODO: botão Sobre */}
      </nav>
      <h1>{pagina}</h1>
    </div>
  );
}` },
    sol: { jsx: R`import { useState, useEffect } from "react";

export default function App() {
  const [pagina, setPagina] = useState("Início");

  useEffect(() => {
    document.title = pagina + " | Minha loja";
  }, [pagina]);

  return (
    <div>
      <nav>
        <button onClick={() => setPagina("Início")}>Início</button>
        <button onClick={() => setPagina("Sobre")}>Sobre</button>
      </nav>
      <h1>{pagina}</h1>
    </div>
  );
}` },
    dica: R`‹useEffect(() => { document.title = pagina + " | Minha loja"; }, [pagina]);› roda depois de cada renderização em que ‹pagina› mudou.`,
    testes: [
      { d: "existe um botão Sobre", f: R`const b = t.$$("button").find(b => /sobre/i.test(b.textContent)); return !!b || "Não encontrei um botão com o texto Sobre."` },
      { d: "clicar em Sobre troca o h1", f: R`const b = t.$$("button").find(b => /sobre/i.test(b.textContent)); if (!b) return "Falta o botão Sobre."; b.click(); await t.wait(100); return t.text("h1") === "Sobre" || "Depois de clicar, o h1 mostra: " + t.text("h1")` },
      { d: "o título da aba acompanha a página", f: R`const b = t.$$("button").find(b => /sobre/i.test(b.textContent)); if (b) { b.click(); await t.wait(100); } if (t.doc.title !== "Sobre | Minha loja") return "document.title está: " + JSON.stringify(t.doc.title); t.$$("button")[0].click(); await t.wait(100); return t.doc.title === "Início | Minha loja" || "Ao voltar para Início, o título ficou: " + t.doc.title` },
    ],
  },
  quiz: [
    { p: "Qual destas tarefas o React sozinho NÃO resolve e um framework como o Next.js resolve?", o: ["Atualizar a tela quando o estado muda", "Reaproveitar componentes com props", "Mostrar uma lista com map e key", "Mapear a URL /produtos/42 para um componente e gerar o HTML no servidor"], c: 3, exp: "O React cuida da interface. Rotas, renderização no servidor, dados e build são justamente o que o framework acrescenta." },
    { p: "No Next.js 16 com App Router, onde os componentes rodam por padrão?", o: ["No navegador", "Num Web Worker", "Na Edge, sempre", "No servidor"], c: 3, exp: "No App Router todo componente é um Server Component até você marcar o arquivo com ‹\"use client\"›." },
    { p: "Um site de documentação com pouquíssima interatividade, que precisa ser muito leve. Qual alternativa da tabela foi feita para isso?", o: ["Astro", "TanStack Start", "Nuxt", "Next.js com \"use client\" em todas as páginas"], c: 0, exp: "O Astro manda quase zero JavaScript e só hidrata as \"ilhas\" interativas, ideal para sites de conteúdo." },
  ],
  pc: [
    "Instale o Node 24 LTS e o pnpm (‹corepack enable› ou ‹npm i -g pnpm›), se ainda não fez no módulo de ferramentas.",
    "Crie o projeto: ‹pnpm create next-app@latest minha-loja›. Aceite os padrões recomendados (TypeScript, ESLint, Tailwind, App Router, Turbopack, alias ‹@/*›).",
    "Entre na pasta e rode ‹pnpm dev›. Abra http://localhost:3000 e edite ‹app/page.tsx›: a página atualiza sozinha (Fast Refresh).",
    "Abra o código-fonte da página (Ctrl+U) e confirme que o texto já vem no HTML, ao contrário de uma SPA pura.",
    "Opcional: baixe o conferidor para a pasta ‹minha-loja› (‹curl.exe -O https://viniciuscapeto.github.io/planta-web/ferramentas/conferir-next.mjs›; no Mac/Linux, ‹curl -O›) e rode ‹node conferir-next.mjs --loja›. Ele diz, aula por aula deste módulo, o que já está feito no seu projeto. Sem terminal, a página [Conferidor no navegador](ferramentas/conferir.html) faz o mesmo: marque minha-loja e escolha a pasta.",
  ],
  links: [
    { t: "nextjs.org: documentação do App Router", u: "https://nextjs.org/docs/app" },
    { t: "nextjs.org: instalação", u: "https://nextjs.org/docs/app/getting-started/installation" },
    { t: "react.dev: frameworks recomendados", u: "https://react.dev/learn/creating-a-react-app" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "next-2",
  t: "Rotas pelo sistema de arquivos",
  min: 35,
  body: R`
## A pasta é a rota

No App Router, **cada pasta dentro de ‹app/› é um segmento da URL**, e uma pasta só vira página acessível quando tem um arquivo ‹page.tsx›. Os outros arquivos com nomes especiais definem o comportamento daquele trecho da rota.

~~~txt | app/ de uma loja
app/
├─ layout.tsx              ← layout raiz (obrigatório: tem <html> e <body>)
├─ page.tsx                → /
├─ not-found.tsx           ← página 404 personalizada
├─ sobre/
│  └─ page.tsx             → /sobre
├─ produtos/
│  ├─ layout.tsx           ← moldura só das páginas de produtos
│  ├─ page.tsx             → /produtos
│  ├─ loading.tsx          ← mostrado enquanto a página carrega
│  ├─ error.tsx            ← mostrado se der erro (precisa de "use client")
│  └─ [id]/
│     └─ page.tsx          → /produtos/1, /produtos/abc ...
├─ blog/
│  └─ [...slug]/
│     └─ page.tsx          → /blog/a, /blog/a/b/c (pega vários segmentos)
├─ (marketing)/            ← GRUPO: os parênteses não entram na URL
│  ├─ layout.tsx
│  └─ precos/page.tsx      → /precos
└─ api/
   └─ produtos/
      └─ route.ts          → /api/produtos (API, não página)
~~~

| Arquivo | Para que serve |
|---|---|
| ‹page.tsx› | O conteúdo da rota. Sem ele a pasta não é acessível. |
| ‹layout.tsx› | Moldura que envolve a página e as subpastas. **Não re-renderiza** ao navegar entre as filhas: o menu fica, só o miolo troca. |
| ‹loading.tsx› | Tela de carregamento automática (por baixo é um Suspense, que você vai ver adiante). |
| ‹error.tsx› | Tela de erro daquele trecho, com botão para tentar de novo. É um Client Component. |
| ‹not-found.tsx› | O que aparece quando você chama ‹notFound()› ou a rota não existe. |
| ‹route.ts› | Um endpoint HTTP (GET, POST...) em vez de uma página. |

>⏳ No PHP, ‹produto.php?id=42› lia ‹$_GET['id']›. No ASP.NET WebForms havia ‹Produto.aspx› e às vezes um "URL Rewrite" no IIS para ficar bonito. No Next a URL bonita (‹/produtos/42›) é o padrão: a pasta ‹[id]› captura o valor.

## Layouts aninhados

~~~tsx | app/layout.tsx (o layout raiz)
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <header>Minha loja</header>
        {children}
        <footer>© 2026</footer>
      </body>
    </html>
  );
}
~~~

‹children› é a página (ou o layout da subpasta). Layouts se encaixam como bonecas russas: raiz → ‹produtos/layout.tsx› → ‹produtos/[id]/page.tsx›.

## Rotas dinâmicas e o "params" assíncrono

~~~tsx | app/produtos/[id]/page.tsx
import { notFound } from "next/navigation";
import { buscarProduto } from "@/lib/produtos";

export default async function Produto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;              // no Next 15+ params é uma Promise
  const produto = await buscarProduto(id);  // roda no servidor
  if (!produto) notFound();                 // mostra o not-found.tsx
  return <h1>{produto.nome}</h1>;
}
~~~

>! A partir do Next 15, ‹params› e ‹searchParams› chegam como **Promise**: você precisa de ‹await params›. Muito tutorial antigo na internet ainda mostra ‹params.id› direto.

## Navegar entre páginas

Use o componente ‹Link›: ele gera um ‹<a href>› de verdade (funciona sem JavaScript, abre em nova aba com Ctrl+clique), mas quando o JavaScript já carregou, a navegação acontece sem recarregar a página e o Next ainda **pré-carrega** as rotas dos links visíveis.

~~~tsx | navegação
import Link from "next/link";

<Link href="/produtos/42">Ver caneca</Link>
~~~

Para navegar por código (depois de salvar algo, por exemplo) existe ‹useRouter()› de ‹next/navigation› em Client Components, e ‹redirect("/destino")› no servidor.

## Grupos de rotas

Pastas com parênteses, como ‹(marketing)› e ‹(loja)›, **organizam sem mudar a URL**. Servem para dar layouts diferentes a partes do site (a área logada com menu lateral, as páginas públicas com outro cabeçalho) sem enfiar ‹/marketing› no endereço.

## Brinque com o "roteador"

O bloco abaixo imita o que o Next faz por baixo: transforma rotas com ‹[id]› em expressões regulares e procura qual casa com a URL.

~~~live js | casando URLs com rotas
const rotas = ["/", "/sobre", "/produtos", "/produtos/[id]", "/blog/[...slug]"];

function casar(url) {
  for (const r of rotas) {
    const re = new RegExp("^" + r
      .replace(/\[\.\.\.(\w+)\]/g, "(?<$1>.+)")
      .replace(/\[(\w+)\]/g, "(?<$1>[^/]+)") + "$");
    const m = url.match(re);
    if (m) return { rota: r, params: { ...m.groups } };
  }
  return "404";
}

console.log(casar("/produtos/42"));
console.log(casar("/blog/2026/12/next-16"));
console.log(casar("/carrinho"));
~~~

No laboratório você faz o caminho contrário: dado o caminho de um arquivo ‹page.tsx›, descobrir a URL.
`,
  lab: {
    tipo: "js",
    enun: R`Escreva a função ‹rotaDe(arquivo)› que recebe o caminho de um ‹page.tsx› e devolve a URL que ele atende:

- remova o ‹app/› do começo e o ‹/page.tsx› (ou ‹page.tsx›) do fim;
- **grupos** entre parênteses, como ‹(loja)›, somem da URL;
- segmentos dinâmicos ‹[id]› viram ‹:id› (como no Express);
- a raiz deve ser ‹"/"›.

Exemplos: ‹rotaDe("app/page.tsx")› → ‹"/"›; ‹rotaDe("app/(loja)/produtos/[id]/page.tsx")› → ‹"/produtos/:id"›.`,
    arquivos: { js: R`function rotaDe(arquivo) {
  const partes = arquivo.split("/");
  // partes começa com "app" e termina com "page.tsx"
  // TODO: tire "app" e "page.tsx", remova grupos (xxx) e troque [id] por :id
  return "/" + partes.join("/");
}

console.log(rotaDe("app/page.tsx"));
console.log(rotaDe("app/(loja)/produtos/[id]/page.tsx"));` },
    sol: { js: R`function rotaDe(arquivo) {
  const partes = arquivo.split("/").slice(1, -1)
    .filter(p => !(p.startsWith("(") && p.endsWith(")")))
    .map(p => p.startsWith("[") && p.endsWith("]") ? ":" + p.slice(1, -1) : p);
  return "/" + partes.join("/");
}

console.log(rotaDe("app/page.tsx"));
console.log(rotaDe("app/(loja)/produtos/[id]/page.tsx"));` },
    dica: R`‹arquivo.split("/").slice(1, -1)› tira o primeiro e o último pedaço. Depois use ‹filter› para os grupos e ‹map› para os colchetes.`,
    testes: [
      { d: "a raiz vira /", f: R`return rotaDe("app/page.tsx") === "/" || "rotaDe('app/page.tsx') devolveu " + JSON.stringify(rotaDe("app/page.tsx"))` },
      { d: "rota simples", f: R`const r = rotaDe("app/sobre/page.tsx"); return r === "/sobre" || "Esperava /sobre, veio " + JSON.stringify(r)` },
      { d: "segmento dinâmico vira :id", f: R`const r = rotaDe("app/produtos/[id]/page.tsx"); return r === "/produtos/:id" || "Esperava /produtos/:id, veio " + JSON.stringify(r)` },
      { d: "grupos somem da URL", f: R`const r = rotaDe("app/(loja)/produtos/[id]/page.tsx"); const r2 = rotaDe("app/(marketing)/precos/page.tsx"); return (r === "/produtos/:id" && r2 === "/precos") || "Veio " + JSON.stringify(r) + " e " + JSON.stringify(r2)` },
    ],
  },
  quiz: [
    { p: "Você criou a pasta app/contato/ com um arquivo formulario.tsx dentro. O que acontece ao abrir /contato?", o: ["Abre o formulario.tsx", "404: a pasta só vira rota com um page.tsx", "O Next usa o layout.tsx da raiz como página", "O Next cria a rota /contato/formulario"], c: 1, exp: "Só o arquivo ‹page.tsx› torna o segmento acessível. Outros arquivos na pasta podem existir (componentes, utilitários) sem virar rota." },
    { p: "Para que serve a pasta (admin) em app/(admin)/usuarios/page.tsx?", o: ["Faz a URL ser /admin/usuarios", "Protege a rota com login", "Faz o grupo carregar só para administradores", "Agrupa rotas (por exemplo, para um layout próprio) sem aparecer na URL, que fica /usuarios"], c: 3, exp: "Parênteses criam um grupo de rotas: organizam e permitem layouts diferentes, mas não entram no endereço. Login é outra conversa (proxy.ts e checagens no servidor)." },
    { p: "Por que o menu do layout.tsx não pisca ao navegar entre /produtos/1 e /produtos/2?", o: ["Porque o layout é preservado entre as páginas filhas; só o children é trocado", "Porque o navegador guarda o HTML em cache", "Porque o layout é um Client Component", "Porque o Next recarrega a página inteira bem rápido"], c: 0, exp: "Layouts mantêm estado e não re-renderizam na navegação entre rotas filhas. Só o segmento que mudou é buscado e trocado." },
  ],
  pc: [
    "No projeto criado, faça ‹app/produtos/page.tsx› (lista) e ‹app/produtos/[id]/page.tsx› (detalhe com ‹await params›).",
    "Crie ‹app/produtos/loading.tsx› com um texto 'Carregando…' e ‹app/not-found.tsx›. Teste uma URL inexistente.",
    "Coloque um ‹<Link href=\"/produtos/1\">› na página inicial e veja, na aba Rede do DevTools, que a navegação não recarrega o documento.",
    "Rode ‹node conferir-next.mjs --loja›: tudo até **next-2** deve aparecer com ✓.",
  ],
  links: [
    { t: "nextjs.org: layouts e páginas", u: "https://nextjs.org/docs/app/getting-started/layouts-and-pages" },
    { t: "nextjs.org: convenções de arquivos do projeto", u: "https://nextjs.org/docs/app/getting-started/project-structure" },
    { t: "nextjs.org: rotas dinâmicas", u: "https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes" },
    { t: "nextjs.org: grupos de rotas", u: "https://nextjs.org/docs/app/api-reference/file-conventions/route-groups" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "next-3",
  t: "Server Components e Client Components",
  min: 35,
  zona: "render",
  body: R`
## Dois tipos de componente no mesmo projeto

No App Router existem dois "lados":

- **Server Components** (o padrão): rodam **só no servidor**, durante a requisição ou no build. Podem ser ‹async›, ler o banco, ler arquivos e usar segredos. O resultado é enviado pronto ao navegador, e **o código deles não vai para o navegador**.
- **Client Components**: marcados com ‹"use client"› no topo do arquivo. São o React que você já conhece: ‹useState›, ‹useEffect›, ‹onClick›, acesso a ‹window› e ‹localStorage›. Eles também são pré-renderizados em HTML no servidor, mas o código deles **vai para o navegador** para ficar interativo (a "hidratação").

>⏳ É o **círculo completo**. Em 2005 o PHP ou o ASP montavam o HTML no servidor, consultando o banco ali mesmo, e o navegador só exibia; a interatividade vinha de pedaços de jQuery. Em 2015 tudo foi para o navegador (SPA). Em 2026 os Server Components voltam a renderizar no servidor, com acesso direto aos dados, e os Client Components são o "jQuery bem feito": ilhas interativas, só onde precisa, com o mesmo modelo de componentes dos dois lados.

## O que roda onde

| | Server Component | Client Component |
|---|---|---|
| Marcação | nenhuma (padrão) | ‹"use client"› no topo do arquivo |
| Pode ser ‹async› e usar ‹await› direto | sim | não (use ‹use()› ou bibliotecas de dados) |
| Acesso a banco, arquivos, segredos | sim | **não**: tudo nele é público |
| ‹useState›, ‹useEffect›, eventos (‹onClick›) | não | sim |
| APIs do navegador (‹window›, ‹localStorage›) | não | sim (dentro de efeitos/eventos) |
| JavaScript enviado ao navegador | zero | o código do componente e de tudo que ele importa |

## Um exemplo completo

~~~tsx | app/produtos/page.tsx (Server Component)
import { db } from "@/lib/db";
import { BotaoCurtir } from "./botao-curtir";

export default async function Produtos() {
  const produtos = await db.query.produtos.findMany(); // direto no banco!
  return (
    <ul>
      {produtos.map((p) => (
        <li key={p.id}>
          {p.nome}: R$ {p.preco}
          <BotaoCurtir produtoId={p.id} />   {/* ilha interativa */}
        </li>
      ))}
    </ul>
  );
}
~~~

~~~tsx | app/produtos/botao-curtir.tsx (Client Component)
"use client";
import { useState } from "react";

export function BotaoCurtir({ produtoId }: { produtoId: number }) {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>♥ {n}</button>;
}
~~~

O que chega ao navegador: o HTML da lista inteira, mais o JavaScript **só do botão**. A consulta ao banco, o driver do Postgres e a lógica de listagem ficam no servidor.

## As regras de fronteira

1. ‹"use client"› marca uma **fronteira**: o arquivo e tudo o que ele importa viram código de cliente. Por isso coloque a diretiva o mais "para baixo" possível na árvore (no botão, não na página inteira).
2. Um Server Component pode renderizar um Client Component e passar **props serializáveis** (texto, número, objetos simples, datas, Promises). **Funções não** (exceto Server Actions, que você verá adiante).
3. Um Client Component **não pode importar** um Server Component, mas pode recebê-lo pronto como ‹children›. É assim que um ‹<Modal>› interativo envolve conteúdo gerado no servidor.
4. Para garantir que um módulo com segredos nunca vá parar no cliente, importe ‹"server-only"› nele: o build falha se alguém tentar.

>! ‹"use client"› **não** significa "só roda no cliente": o componente também é renderizado no servidor para gerar o HTML inicial. Por isso ‹window› só pode ser usado dentro de ‹useEffect› ou de eventos.

>💡 Na dúvida, comece tudo como Server Component. Quando o editor (ou o build) reclamar de ‹useState› ou ‹onClick›, extraia **só aquele pedaço** para um arquivo com ‹"use client"›.

## Ilhas na prática

No bloco abaixo, ‹Pagina› faz o papel do Server Component (só monta a estrutura) e ‹Contador› é a ilha com estado. Repare que cada ilha tem **o seu** estado.

~~~live react | uma página "de servidor" com ilhas "de cliente"
import { useState } from "react";

// imagine: "use client" neste componente
function Contador({ rotulo }) {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{rotulo}: {n}</button>;
}

// imagine: Server Component (sem estado, só estrutura e dados)
export default function Pagina() {
  const secoes = ["Notícias", "Esportes", "Clima"];
  return (
    <main>
      <h1>Portal</h1>
      {secoes.map((s) => (
        <section key={s}>
          <h2>{s}</h2>
          <Contador rotulo="Curtidas" />
        </section>
      ))}
    </main>
  );
}
~~~

No laboratório você vai consertar uma página que guardou o estado no lugar errado: no "servidor".
`,
  lab: {
    tipo: "react",
    enun: R`A página abaixo lista 3 produtos. O estado de curtidas foi colocado no componente da página (que, num app Next, seria o Server Component), então **um clique curte todos os produtos**.

Corrija:
1. Crie um componente ‹BotaoCurtir› (a "ilha de cliente") com o **próprio** ‹useState›.
2. Cada ‹li.produto› deve ter um ‹button.curtir› que começa com o texto ‹♥ 0› e soma 1 a cada clique, **independente** dos outros.
3. ‹App› não deve mais ter estado.`,
    arquivos: { jsx: R`import { useState } from "react";

const produtos = [
  { id: 1, nome: "Caneca" },
  { id: 2, nome: "Camiseta" },
  { id: 3, nome: "Boné" },
];

// TODO: crie function BotaoCurtir() com o próprio estado

export default function App() {
  const [curtidas, setCurtidas] = useState(0); // estado no lugar errado
  return (
    <ul>
      {produtos.map((p) => (
        <li key={p.id} className="produto">
          {p.nome}{" "}
          <button className="curtir" onClick={() => setCurtidas(curtidas + 1)}>
            ♥ {curtidas}
          </button>
        </li>
      ))}
    </ul>
  );
}` },
    sol: { jsx: R`import { useState } from "react";

const produtos = [
  { id: 1, nome: "Caneca" },
  { id: 2, nome: "Camiseta" },
  { id: 3, nome: "Boné" },
];

// num app Next, este ficaria num arquivo com "use client"
function BotaoCurtir() {
  const [n, setN] = useState(0);
  return <button className="curtir" onClick={() => setN(n + 1)}>♥ {n}</button>;
}

export default function App() {
  return (
    <ul>
      {produtos.map((p) => (
        <li key={p.id} className="produto">
          {p.nome} <BotaoCurtir />
        </li>
      ))}
    </ul>
  );
}` },
    dica: R`Mova o ‹useState› e o ‹button› para dentro de ‹function BotaoCurtir()›, e no ‹map› use ‹<BotaoCurtir />›.`,
    testes: [
      { d: "3 produtos, cada um com botão ♥ 0", f: R`const li = t.$$("li.produto"); if (li.length !== 3) return "Esperava 3 li.produto, achei " + li.length; return li.every(l => l.querySelector("button.curtir") && /♥\s*0/.test(l.querySelector("button.curtir").textContent)) || "Cada li.produto precisa de um button.curtir com ♥ 0"` },
      { d: "clicar soma 1", f: R`const b = t.$$("button.curtir")[0]; b.click(); await t.wait(80); return /♥\s*1/.test(b.textContent) || "Depois de 1 clique o botão mostra " + b.textContent` },
      { d: "cada botão tem o próprio estado", f: R`const bs = t.$$("button.curtir"); bs[2].click(); await t.wait(60); bs[2].click(); await t.wait(80); const tx = t.$$("button.curtir").map(b => b.textContent.replace(/\s+/g, "")); return (tx[1] === "♥0" && tx[2] === "♥2") || "Os botões ficaram assim: " + tx.join(", ") + ". Um clique não deveria mexer nos outros."` },
    ],
  },
  quiz: [
    { p: "Um componente mostra a lista de pedidos lida do Postgres e não tem nenhum clique. Ele precisa de \"use client\"?", o: ["Não: como Server Component ele pode ser async e consultar o banco direto, sem mandar JS ao navegador", "Sim, todo componente com dados precisa", "Só se usar TypeScript", "Sim, porque Server Components não podem ser async"], c: 0, exp: "Sem estado e sem eventos, ele é o candidato perfeito a Server Component: consulta no servidor, HTML pronto, zero JavaScript no cliente." },
    { p: "Você colocou \"use client\" no app/layout.tsx raiz. Qual a consequência?", o: ["O layout passa a renderizar duas vezes, mas o resto do app não muda", "Toda a árvore importada a partir dali vira código de cliente, e você perde os benefícios dos Server Components (e o acesso direto a dados)", "O site deixa de ter HTML gerado no servidor", "Só o layout vira cliente; as páginas continuam no servidor"], c: 1, exp: "A diretiva marca uma fronteira: tudo o que o arquivo importa entra no pacote do cliente. Por isso ela deve ficar nas folhas (botões, formulários), não no topo." },
    { p: "Qual destas props um Server Component NÃO pode passar para um Client Component?", o: ["Um objeto { id: 1, nome: \"Ana\" }", "Uma string com o título", "Um número, como total={42}", "Uma função comum como onSalvar={() => ...}"], c: 3, exp: "Props que cruzam a fronteira precisam ser serializáveis. Funções comuns não são; a exceção são as Server Actions (funções com \"use server\"), que viram uma referência a um endpoint." },
  ],
  pc: [
    "Crie ‹app/produtos/botao-curtir.tsx› com ‹\"use client\"› e use-o dentro de uma página que é Server Component.",
    "Rode ‹pnpm build› e observe que a página continua estática/servidor; depois coloque ‹\"use client\"› na página inteira e compare o tamanho do JavaScript na aba Rede.",
    "Experimente usar ‹useState› num arquivo sem a diretiva e leia a mensagem de erro do Next: ela diz exatamente o que fazer.",
    "Rode ‹node conferir-next.mjs --loja›: tudo até **next-3** deve aparecer com ✓.",
  ],
  links: [
    { t: "nextjs.org: Server e Client Components", u: "https://nextjs.org/docs/app/getting-started/server-and-client-components" },
    { t: "react.dev: \"use client\"", u: "https://react.dev/reference/rsc/use-client" },
    { t: "react.dev: Server Components", u: "https://react.dev/reference/rsc/server-components" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "next-4",
  t: "Dados no servidor, cache e streaming",
  min: 40,
  zona: "cache",
  body: R`
## Buscar dados: só um await

Em Server Components não existe ‹useEffect› para buscar dados: o componente é ‹async› e você faz ‹await› no que quiser, seja ‹fetch› numa API, seja uma consulta direta ao banco com um ORM.

~~~tsx | app/pedidos/page.tsx
import { db } from "@/lib/db";
import { pedidos } from "@/lib/schema";
import { desc } from "drizzle-orm";

export default async function Pedidos() {
  const lista = await db.select().from(pedidos).orderBy(desc(pedidos.criadoEm)).limit(20);
  const cotacao = await fetch("https://api.exemplo.com/dolar").then((r) => r.json());
  return (
    <section>
      <p>Dólar: {cotacao.valor}</p>
      <ul>{lista.map((p) => <li key={p.id}>#{p.id}: {p.total}</li>)}</ul>
    </section>
  );
}
~~~

>⏳ Em ASP clássico ou PHP você abria a conexão no topo da página, fazia o ‹SELECT› e iterava com ‹while› no meio do HTML. A ideia é a mesma (dados e marcação juntos, no servidor), só que com componentes, tipagem e sem misturar a conexão com o template. Na fase SPA o caminho era bem mais longo: tela → ‹useEffect› → ‹fetch('/api/pedidos')› → rota de API → banco → JSON → estado → tela.

>! Duas consultas com ‹await› em sequência esperam uma pela outra. Se forem independentes, dispare as duas juntas: ‹const [a, b] = await Promise.all([buscarA(), buscarB()])›.

## Cache: não refazer trabalho à toa

Gerar a página consultando o banco a cada visita é correto, mas caro. Por isso o Next tem várias camadas de cache. No Next 16 o modelo recomendado é o de **Cache Components**: você liga a opção no ‹next.config.ts› e marca explicitamente o que pode ser guardado com a diretiva ‹"use cache"›.

~~~ts | next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
};

export default nextConfig;
~~~

~~~ts | lib/produtos.ts: uma função com cache
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

export async function listarProdutos() {
  "use cache";
  cacheLife("hours");      // por quanto tempo o resultado vale
  cacheTag("produtos");    // uma etiqueta para invalidar depois
  return db.query.produtos.findMany();
}
~~~

O resultado fica guardado; quem chamar ‹listarProdutos()› recebe a cópia até ela expirar ou ser invalidada. A diretiva pode ir numa função, num componente ou no topo de um arquivo inteiro.

### Invalidar quando o dado muda

Quando alguém cadastra um produto (normalmente numa Server Action, assunto da próxima aula), você avisa o Next que o cache ficou velho:

- ‹revalidatePath("/produtos")›: refaz o que estiver associado àquele caminho.
- ‹revalidateTag("produtos", ...)›: invalida tudo que recebeu a etiqueta ‹produtos›, em qualquer página. No Next 16 ela recebe também um perfil de ‹cacheLife› como segundo argumento (por exemplo ‹"max"›), servindo o conteúdo antigo enquanto o novo é gerado.
- ‹updateTag("produtos")›: variação para usar **dentro de Server Actions** quando o usuário precisa ver a própria alteração imediatamente.

> Cache é o assunto mais mutável do Next: mudou bastante entre as versões 13, 14, 15 e 16. Guarde o **conceito** (marcar o que pode ser guardado, etiquetar, invalidar quando muda) e confirme a sintaxe na documentação da versão que você estiver usando.

>⏳ Antigamente isso era um cache manual no Memcached ou no ‹Application["cache"]› do ASP, com a eterna pergunta de "quando eu limpo?". As etiquetas resolvem exatamente isso: você limpa pelo significado ("produtos"), não por chave.

## Streaming com Suspense

E se uma parte da página é lenta (recomendações personalizadas, um relatório pesado)? Você não precisa segurar a página inteira. Envolva a parte lenta em ‹<Suspense>›: o servidor manda **primeiro** o HTML do resto, com um ‹fallback› no lugar, e depois **continua a mesma resposta** enviando o pedaço que faltava quando ele fica pronto. Isso é **streaming**.

~~~tsx | streaming numa página
import { Suspense } from "react";

export default function Painel() {
  return (
    <main>
      <h1>Painel</h1>                         {/* sai na hora */}
      <Suspense fallback={<p>Carregando vendas…</p>}>
        <Vendas />                            {/* async e lento: chega depois */}
      </Suspense>
    </main>
  );
}
~~~

O ‹loading.tsx› que você viu nas rotas é exatamente isso: um ‹Suspense› automático em volta da página.

No navegador, o mesmo mecanismo existe com o hook ‹use(promise)›: o componente "suspende" até a Promise resolver e o ‹Suspense› mais próximo mostra o fallback. Repare abaixo que as duas partes chegam em tempos diferentes, sem uma bloquear a outra.

~~~live react | duas partes lentas, cada uma no seu Suspense
import { Suspense, use } from "react";

const atraso = (ms, valor) => new Promise((r) => setTimeout(() => r(valor), ms));
const vendas = atraso(800, "R$ 12.430");
const clima = atraso(2000, "28 °C, sol");

function Valor({ promessa }) {
  return <strong>{use(promessa)}</strong>;
}

export default function App() {
  return (
    <main>
      <h1>Painel</h1>
      <p>Vendas: <Suspense fallback={<em>carregando…</em>}><Valor promessa={vendas} /></Suspense></p>
      <p>Clima: <Suspense fallback={<em>carregando…</em>}><Valor promessa={clima} /></Suspense></p>
    </main>
  );
}
~~~

>! A Promise passada para ‹use› precisa ser criada **fora** da renderização (no módulo, num cache, ou recebida pronta de um Server Component). Criar ‹fetch()› dentro do corpo do componente gera uma Promise nova a cada renderização.

>💡 Um padrão muito útil no Next: o Server Component inicia a busca **sem** ‹await› e passa a Promise como prop para um Client Component, que usa ‹use(promessa)› dentro de um ‹Suspense›. A busca começa cedo no servidor e o resultado chega por streaming.
`,
  lab: {
    tipo: "react",
    setup: R`window.buscarPosts = function () {
  return new Promise(function (ok) {
    setTimeout(function () {
      ok([{ id: 1, titulo: "Server Components" }, { id: 2, titulo: "Streaming" }, { id: 3, titulo: "Cache" }]);
    }, 1200);
  });
};
window.__viuFallback = false;
new MutationObserver(function () {
  if (document.querySelector(".carregando")) window.__viuFallback = true;
}).observe(document.documentElement, { childList: true, subtree: true });`,
    enun: R`Existe uma função global ‹window.buscarPosts()› que devolve uma Promise com 3 posts ‹{ id, titulo }› (demora pouco mais de 1 segundo, como um banco lento).

Monte um blog com streaming:
1. O ‹h1› "Blog" aparece **na hora**.
2. Crie a Promise **uma vez, fora do componente**: ‹const promessa = window.buscarPosts();›.
3. Um componente ‹Posts› usa ‹use(promessa)› e mostra cada post num ‹li› dentro de um ‹ul›.
4. ‹Posts› fica dentro de ‹<Suspense>› com fallback ‹<p className="carregando">Carregando posts…</p>›.`,
    arquivos: { jsx: R`import { Suspense, use } from "react";

// TODO: crie a promessa aqui, fora dos componentes

// TODO: function Posts() { ... use(promessa) ... }

export default function App() {
  return (
    <main>
      <h1>Blog</h1>
      {/* TODO: <Suspense fallback={...}><Posts /></Suspense> */}
    </main>
  );
}` },
    sol: { jsx: R`import { Suspense, use } from "react";

const promessa = window.buscarPosts();

function Posts() {
  const posts = use(promessa);
  return (
    <ul>
      {posts.map((p) => <li key={p.id}>{p.titulo}</li>)}
    </ul>
  );
}

export default function App() {
  return (
    <main>
      <h1>Blog</h1>
      <Suspense fallback={<p className="carregando">Carregando posts…</p>}>
        <Posts />
      </Suspense>
    </main>
  );
}` },
    dica: R`‹use› vem de ‹"react"›. Se a lista nunca aparece ou fica recarregando, confira se a Promise foi criada fora de ‹Posts›.`,
    testes: [
      { d: "o h1 e o fallback aparecem antes dos dados", f: R`if (t.text("h1") !== "Blog") return "O h1 deveria ser Blog"; return t.win.__viuFallback || "Enquanto os dados não chegam, deveria aparecer o p.carregando (fallback do Suspense)."` },
      { d: "os 3 posts aparecem", f: R`const ok = await t.until(() => t.$$("ul li").length === 3, 4000); return !!ok || "Depois de esperar, esperava 3 li dentro de um ul; achei " + t.$$("ul li").length` },
      { d: "o fallback some e os títulos estão certos", f: R`await t.until(() => t.$$("li").length === 3, 4000); if (t.$(".carregando")) return "O fallback deveria sumir depois que os posts chegam."; return /Server Components/.test(t.text("ul")) || "Os títulos não apareceram"` },
    ],
  },
  quiz: [
    { p: "Num Server Component, qual é o jeito certo de buscar os produtos do banco?", o: ["Deixar o componente async e fazer await na consulta direto", "useEffect com fetch para uma rota de API", "Usar useState com a consulta como valor inicial", "Importar o banco num Client Component com \"use client\""], c: 0, exp: "Server Components podem ser ‹async›. A consulta roda no servidor e o HTML já sai com os dados." },
    { p: "Uma página tem cabeçalho, lista de produtos (rápida) e recomendações (lentas). Como evitar que tudo espere as recomendações?", o: ["Colocar \"use client\" na página", "Aumentar o timeout do servidor", "Envolver as recomendações em <Suspense> com um fallback (streaming)", "Buscar tudo num useEffect depois da página carregar"], c: 2, exp: "Com Suspense o servidor envia o resto imediatamente e completa a mesma resposta com as recomendações quando ficarem prontas." },
    { p: "Um administrador alterou o preço de um produto e a lista em cache (com cacheTag(\"produtos\")) mostra o valor antigo. O que a Server Action de edição deveria fazer?", o: ["Reiniciar o servidor", "Mandar o usuário apertar F5", "Invalidar a etiqueta \"produtos\" (updateTag/revalidateTag) ou o caminho (revalidatePath)", "Esperar o tempo de cache acabar sozinho"], c: 2, exp: "Quem muda o dado avisa o cache: invalidando a etiqueta, todas as páginas que usam aquela informação são refeitas." },
  ],
  pc: [
    "Numa página do seu projeto, faça um componente ‹async› que espera 3 segundos (‹await new Promise(r => setTimeout(r, 3000))›) e envolva-o em ‹<Suspense>›. Abra a página e veja o fallback e depois o conteúdo.",
    "Crie ‹loading.tsx› na mesma pasta e compare com o Suspense manual.",
    "Ative ‹cacheComponents: true› no ‹next.config.ts›, marque uma função de dados com ‹\"use cache\"› e ‹cacheLife(\"minutes\")› e observe, com logs no terminal, quando ela realmente executa.",
    "Rode ‹node conferir-next.mjs --loja›: tudo até **next-4** deve aparecer com ✓.",
  ],
  links: [
    { t: "nextjs.org: buscando dados", u: "https://nextjs.org/docs/app/getting-started/fetching-data" },
    { t: "nextjs.org: cache e revalidação", u: "https://nextjs.org/docs/app/getting-started/caching-and-revalidating" },
    { t: "nextjs.org: diretiva use cache", u: "https://nextjs.org/docs/app/api-reference/directives/use-cache" },
    { t: "react.dev: Suspense", u: "https://react.dev/reference/react/Suspense" },
    { t: "react.dev: use", u: "https://react.dev/reference/react/use" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "next-5",
  t: "Server Actions e formulários",
  min: 40,
  zona: "api",
  body: R`
## Um formulário que chama uma função no servidor

Até pouco tempo, salvar um formulário numa aplicação React era: estado para cada campo, ‹onSubmit› com ‹preventDefault›, ‹fetch("/api/tarefas", { method: "POST", body: JSON.stringify(...) })›, uma rota de API do outro lado, tratamento de erro, estado de "salvando"... Com **Server Actions** você escreve uma função ‹async› marcada com ‹"use server"› e a passa para o ‹action› do formulário. O Next cria o endpoint, serializa os dados e chama a função por você.

>⏳ Lembra do ‹<form method="post" action="salvar.php">› com ‹$_POST['titulo']› do outro lado? É quase isso de novo. O formulário funciona até **sem JavaScript** (aprimoramento progressivo), e quando o JS carregou, o envio acontece sem recarregar a página. No ASP.NET WebForms havia o PostBack com o ViewState gigante; aqui não há estado escondido indo e voltando.

~~~ts | app/tarefas/actions.ts
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { tarefas } from "@/lib/schema";
import { obterSessao } from "@/lib/auth";

const NovaTarefa = z.object({
  titulo: z.string().trim().min(3, "O título precisa de pelo menos 3 letras."),
});

export type Estado = { erro: string | null };

export async function criarTarefa(anterior: Estado, formData: FormData): Promise<Estado> {
  const sessao = await obterSessao();               // 1. quem está chamando?
  if (!sessao) return { erro: "Faça login." };

  const r = NovaTarefa.safeParse({ titulo: formData.get("titulo") });   // 2. validar
  if (!r.success) return { erro: r.error.issues[0].message };

  await db.insert(tarefas).values({ titulo: r.data.titulo, donoId: sessao.userId }); // 3. gravar
  revalidatePath("/tarefas");                       // 4. atualizar a página
  return { erro: null };
}
~~~

~~~tsx | app/tarefas/form-tarefa.tsx
"use client";
import { useActionState } from "react";
import { criarTarefa } from "./actions";

export function FormTarefa() {
  const [estado, acao, pendente] = useActionState(criarTarefa, { erro: null });
  return (
    <form action={acao}>
      <input name="titulo" aria-label="Título" />
      <button disabled={pendente}>{pendente ? "Salvando…" : "Adicionar"}</button>
      {estado.erro && <p role="alert">{estado.erro}</p>}
    </form>
  );
}
~~~

## Peça por peça

- **‹"use server"›** no topo do arquivo: todas as funções exportadas viram Server Actions. (Também dá para colocar a diretiva dentro de uma função num Server Component.)
- **‹useActionState(acao, estadoInicial)›** (do React 19) devolve ‹[estado, acaoEnvolvida, pendente]›. A sua função recebe o **estado anterior** e o ‹FormData›; o que ela devolve vira o novo estado. ‹pendente› é ‹true› enquanto a chamada está em andamento: perfeito para desabilitar o botão.
- **‹FormData›** é o objeto padrão do navegador com os campos pelo atributo ‹name›. Nada de um ‹useState› por campo.
- **‹revalidatePath›** / **‹updateTag›** dizem ao Next para refazer a página com os dados novos; a lista atualiza sem você mexer no estado do cliente.
- **‹redirect("/tarefas")›** (de ‹next/navigation›) manda o usuário para outra página ao final, se fizer sentido.

>! **Uma Server Action é um endpoint público.** Qualquer pessoa pode chamá-la com uma requisição POST montada à mão, com os dados que quiser. Por isso, **dentro** de toda action: confira a sessão, confira a permissão (esse usuário pode mexer *nessa* tarefa?) e valide a entrada com Zod. Esconder o botão na interface não é segurança.

## Validação dos dois lados

Atributos HTML como ‹required› e ‹minLength› dão retorno imediato no navegador, mas são só conforto: a validação que vale é a do servidor (com Zod, no módulo de backend). Uma prática comum é devolver os erros por campo no estado, para mostrar cada mensagem ao lado do seu input.

## Atualização otimista

Para a interface responder antes do servidor confirmar (curtir, marcar tarefa como feita), o React 19 tem ‹useOptimistic›: você mostra o resultado esperado na hora e, se a action falhar, o valor volta sozinho. Use com moderação, em ações que quase nunca falham.

## Experimente

O bloco abaixo usa ‹useActionState› de verdade, com uma "action" que só espera 700 ms (no Next ela rodaria no servidor). Envie vazio e com texto.

~~~live react | useActionState com uma action simulada
import { useActionState } from "react";

async function inscrever(anterior, formData) {
  await new Promise((r) => setTimeout(r, 700)); // finge a ida ao servidor
  const email = String(formData.get("email") || "");
  if (!email.includes("@")) return { msg: "E-mail inválido", ok: false };
  return { msg: "Inscrito: " + email, ok: true };
}

export default function App() {
  const [estado, acao, pendente] = useActionState(inscrever, { msg: "", ok: false });
  return (
    <form action={acao}>
      <input name="email" placeholder="seu@email.com" />{" "}
      <button disabled={pendente}>{pendente ? "Enviando…" : "Inscrever"}</button>
      <p style={{ color: estado.ok ? "green" : "crimson" }}>{estado.msg}</p>
    </form>
  );
}
~~~
`,
  lab: {
    tipo: "react",
    enun: R`Monte uma lista de tarefas com ‹useActionState›.

A função ‹criarTarefa(estado, formData)› já existe e simula a ida ao servidor (400 ms). Ela ainda não valida nem guarda nada. Faça:

1. Na action: leia ‹formData.get("titulo")›, tire os espaços (‹trim›). Se tiver **menos de 3 letras**, devolva o estado com ‹erro: "O título precisa de pelo menos 3 letras."›. Senão, devolva ‹{ erro: null, tarefas: [...estado.tarefas, titulo] }›.
2. No componente: use ‹const [estado, acao, pendente] = useActionState(criarTarefa, { erro: null, tarefas: [] })› e ‹<form action={acao}>›.
3. O ‹button› fica **desabilitado** e com o texto "Salvando…" enquanto ‹pendente›.
4. Mostre o erro num ‹<p role="alert">› e as tarefas em ‹li› dentro de um ‹ul›.`,
    arquivos: { jsx: R`import { useActionState } from "react";

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function criarTarefa(estado, formData) {
  await esperar(400); // finge a ida ao servidor
  // TODO: validar o título e devolver o novo estado
  return estado;
}

export default function App() {
  // TODO: useActionState(criarTarefa, { erro: null, tarefas: [] })
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <input name="titulo" aria-label="Título" />
      <button>Adicionar</button>
      <ul></ul>
    </form>
  );
}` },
    sol: { jsx: R`import { useActionState } from "react";

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function criarTarefa(estado, formData) {
  await esperar(400); // finge a ida ao servidor
  const titulo = String(formData.get("titulo") || "").trim();
  if (titulo.length < 3) {
    return { ...estado, erro: "O título precisa de pelo menos 3 letras." };
  }
  return { erro: null, tarefas: [...estado.tarefas, titulo] };
}

export default function App() {
  const [estado, acao, pendente] = useActionState(criarTarefa, { erro: null, tarefas: [] });
  return (
    <form action={acao}>
      <input name="titulo" aria-label="Título" />
      <button disabled={pendente}>{pendente ? "Salvando…" : "Adicionar"}</button>
      {estado.erro && <p role="alert">{estado.erro}</p>}
      <ul>
        {estado.tarefas.map((t, i) => <li key={i}>{t}</li>)}
      </ul>
    </form>
  );
}` },
    dica: R`A action precisa **sempre** devolver um estado completo (‹{ erro, tarefas }›). Para manter as tarefas quando dá erro, use ‹{ ...estado, erro: "..." }›.`,
    testes: [
      { d: "título curto mostra o erro", f: R`await t.type("input[name=titulo]", "ab"); await t.submit("form"); const ok = await t.until(() => /3 letras/.test(t.text("[role=alert]")), 2500); return !!ok || "Depois de enviar 'ab', esperava um p[role=alert] com a mensagem de 3 letras."` },
      { d: "botão desabilitado enquanto salva", f: R`await t.type("input[name=titulo]", "Comprar pão"); await t.submit("form"); const b = t.$("button"); const ok = b.disabled && /Salvando/.test(b.textContent); await t.until(() => !t.$("button").disabled, 2500); return ok || "Logo depois de enviar, o botão deveria estar disabled com o texto Salvando…"` },
      { d: "a tarefa aparece na lista", f: R`await t.until(() => !t.$("button").disabled, 2500); if (!t.$$("ul li").some(li => /Comprar pão/.test(li.textContent))) { await t.type("input[name=titulo]", "Comprar pão"); await t.submit("form"); } const ok = await t.until(() => t.$$("ul li").some(li => /Comprar pão/.test(li.textContent)), 2500); return !!ok || "A tarefa 'Comprar pão' não apareceu num li."` },
      { d: "o erro some depois de um envio válido", f: R`await t.until(() => !t.$("button").disabled, 2500); return !t.$("[role=alert]") || "Depois de um envio válido, o p[role=alert] deveria sumir (erro: null)."` },
    ],
  },
  quiz: [
    { p: "O que a diretiva \"use server\" faz num arquivo actions.ts?", o: ["Faz o arquivo rodar só no build", "Impede que o arquivo seja importado por Client Components", "Faz o arquivo rodar na Edge em vez do Node", "Transforma as funções exportadas em Server Actions: o cliente pode chamá-las e elas executam no servidor"], c: 3, exp: "Cada função exportada vira uma ação que o Next expõe como endpoint. Client Components podem importá-la e passá-la para um form ou chamá-la direto." },
    { p: "Por que você deve conferir a sessão e validar os dados DENTRO da Server Action, mesmo que o formulário só apareça para usuários logados?", o: ["Porque o React exige", "Não precisa: se o botão está escondido, ninguém chama", "Porque a action é um endpoint público que pode ser chamado diretamente, com qualquer dado", "Porque o Next não guarda cookies dentro de actions"], c: 2, exp: "Interface escondida não protege nada. Trate toda Server Action como uma rota de API pública: autenticação, autorização e validação lá dentro." },
    { p: "O que o terceiro valor de useActionState (pendente) informa?", o: ["Se o formulário tem erros", "Quantas vezes o formulário foi enviado", "O último erro retornado pela action", "Se a action está em execução naquele momento"], c: 3, exp: "‹pendente› fica ‹true› enquanto a action roda; ideal para desabilitar o botão e mostrar \"Salvando…\"." },
  ],
  pc: [
    "No seu projeto, crie ‹app/tarefas/actions.ts› com ‹\"use server\"› e uma ação que guarda as tarefas num array em memória (o banco vem no próximo módulo).",
    "Crie o formulário cliente com ‹useActionState› e a página que lista as tarefas; chame ‹revalidatePath(\"/tarefas\")› na action e veja a lista atualizar.",
    "Desative o JavaScript no DevTools (Ctrl+Shift+P → Disable JavaScript) e envie o formulário: ele continua funcionando, com recarga de página.",
    "Rode ‹node conferir-next.mjs --loja›: tudo até **next-5** deve aparecer com ✓.",
  ],
  links: [
    { t: "nextjs.org: atualizando dados (Server Actions)", u: "https://nextjs.org/docs/app/getting-started/updating-data" },
    { t: "nextjs.org: formulários", u: "https://nextjs.org/docs/app/guides/forms" },
    { t: "react.dev: useActionState", u: "https://react.dev/reference/react/useActionState" },
    { t: "react.dev: \"use server\"", u: "https://react.dev/reference/rsc/use-server" },
    { t: "MDN: FormData", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/FormData" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "next-6",
  t: "Route Handlers, proxy.ts, metadata, imagens e fontes",
  min: 35,
  zona: "api",
  body: R`
## Route Handlers: a sua API dentro do Next

Server Actions servem para a **sua própria interface** mutar dados. Mas às vezes você precisa de um endpoint HTTP "de verdade": um app de celular, um webhook do meio de pagamento, outro sistema da empresa. Para isso existe o **Route Handler**: um arquivo ‹route.ts› que exporta funções com o nome do método HTTP.

~~~ts | app/api/produtos/route.ts
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  const lista = await db.query.produtos.findMany(/* filtro por q */);
  return Response.json(lista);
}

export async function POST(request: Request) {
  const dados = await request.json();
  // validar com Zod, conferir a sessão, gravar...
  return Response.json({ id: 123 }, { status: 201 });
}
~~~

~~~ts | app/api/produtos/[id]/route.ts
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // ...
  return Response.json({ id });
}
~~~

O detalhe mais bonito: ‹Request› e ‹Response› são os **objetos padrão da web**, os mesmos do ‹fetch› no navegador. O que você aprende aqui vale para Hono, Remix, Deno, Bun e Cloudflare Workers. Dá até para testar no navegador, como neste bloco:

~~~live js | Request e Response são padrões da web
const req = new Request("https://loja.com/api/produtos?q=caneca&pagina=2");
const url = new URL(req.url);
console.log(req.method, url.pathname, url.searchParams.get("q"), url.searchParams.get("pagina"));

const res = Response.json({ erro: "não encontrado" }, { status: 404 });
console.log(res.status, res.headers.get("content-type"));
res.json().then((corpo) => console.log(corpo));
~~~

>⏳ Antes, a API ficava num projeto separado (um Web Service SOAP em ASP.NET, um ‹api.php› com ‹switch($_SERVER['REQUEST_METHOD'])›) e o frontend morava em outro servidor. Hoje ela pode morar no mesmo projeto, no mesmo deploy, com os mesmos tipos.

>💡 Regra de bolso: formulário e botões da sua aplicação → **Server Action**. Quem chama de fora (app mobile, webhook, integração) → **Route Handler**. Leitura de dados para as suas páginas → direto no **Server Component**, sem API no meio.

## proxy.ts (o antigo middleware.ts)

O ‹proxy.ts›, na raiz do projeto (ou em ‹src/›), roda **antes** de cada requisição chegar à rota. Ele pode redirecionar, reescrever a URL, mexer em cabeçalhos e cookies. Até o Next 15 o arquivo se chamava ‹middleware.ts› e a função ‹middleware›; no Next 16 o nome mudou para deixar claro o papel: ele é uma camada na frente do app.

~~~ts | proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (!request.cookies.has("sessao")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/painel/:path*"],   // só roda para estas rotas
};
~~~

>! Use o proxy para checagens rápidas e otimistas (existe cookie? redireciona). A verificação **de verdade** (a sessão é válida? o usuário pode ver *este* pedido?) fica perto dos dados: na página, na action, no route handler. Em 2025 uma falha no middleware do Next permitia pular essas checagens com um cabeçalho forjado; quem só confiava nele ficou exposto. E em dezembro de 2025 apareceu uma falha crítica nos React Server Components (CVE-2025-55182) que permitia executar código no servidor. A lição das duas: mantenha **Next e React sempre atualizados** com as correções de segurança (o Dependabot do GitHub avisa).

## Metadata e SEO

Título, descrição e imagem de compartilhamento são exportados pela página ou pelo layout. O Next monta as tags ‹<title>› e ‹<meta>› no ‹<head>›.

~~~tsx | metadata estático e dinâmico
import type { Metadata } from "next";

// estático (num layout ou page)
export const metadata: Metadata = {
  title: { default: "Minha loja", template: "%s | Minha loja" },
  description: "Canecas, camisetas e bonés.",
};

// dinâmico (em app/produtos/[id]/page.tsx)
export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const { id } = await params;
  const p = await buscarProduto(id);
  return { title: p.nome, openGraph: { images: [p.foto] } };
}
~~~

Também existem arquivos especiais: ‹app/sitemap.ts›, ‹app/robots.ts›, ‹app/icon.png› e ‹app/opengraph-image.tsx›.

## Imagens e fontes

~~~tsx | next/image e next/font
import Image from "next/image";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] }); // baixada no build, servida do seu domínio

export default function Capa() {
  return (
    <div className={inter.className}>
      <Image src="/caneca.jpg" alt="Caneca branca com logo" width={800} height={600} />
    </div>
  );
}
~~~

- ‹next/image› gera versões redimensionadas e em formatos modernos (AVIF/WebP), usa ‹loading="lazy"› e exige ‹width›/‹height› (ou ‹fill›) para reservar o espaço e evitar que a página "pule" ao carregar.
- ‹next/font› baixa a fonte no build e a serve do seu próprio domínio: sem requisição ao Google na visita e sem o texto trocando de fonte depois de carregado.

>⏳ Antes: ‹<img src="foto_grande.jpg" width="200">› (baixando a imagem de 3 MB para mostrar 200 px) e ‹<link href="https://fonts.googleapis.com/...">› no head. O Next automatiza as duas boas práticas.
`,
  lab: {
    tipo: "js",
    enun: R`Escreva um Route Handler ‹GET(request)› como se fosse o ‹app/api/produtos/route.ts› (aqui é JavaScript puro, mas ‹Request› e ‹Response› são os mesmos do Next).

1. Leia o parâmetro ‹q› da URL (‹new URL(request.url).searchParams.get("q")›).
2. Sem ‹q›: devolva todos os produtos com ‹Response.json(lista)› (status 200).
3. Com ‹q› de **1 letra só**: devolva status **400** com ‹{ erro: "Use pelo menos 2 letras" }›.
4. Com ‹q› de 2 letras ou mais: devolva só os produtos cujo ‹nome› contém ‹q›, **sem diferenciar maiúsculas**.`,
    arquivos: { js: R`const produtos = [
  { id: 1, nome: "Caneca", preco: 39.9 },
  { id: 2, nome: "Camiseta", preco: 79.9 },
  { id: 3, nome: "Boné", preco: 59.9 },
];

async function GET(request) {
  // TODO: ler q, validar e filtrar
  return Response.json(produtos);
}

GET(new Request("http://localhost/api/produtos?q=ca"))
  .then((r) => r.json())
  .then((dados) => console.log(dados));` },
    sol: { js: R`const produtos = [
  { id: 1, nome: "Caneca", preco: 39.9 },
  { id: 2, nome: "Camiseta", preco: 79.9 },
  { id: 3, nome: "Boné", preco: 59.9 },
];

async function GET(request) {
  const q = (new URL(request.url).searchParams.get("q") || "").toLowerCase();
  if (q.length === 1) {
    return Response.json({ erro: "Use pelo menos 2 letras" }, { status: 400 });
  }
  const lista = produtos.filter((p) => p.nome.toLowerCase().includes(q));
  return Response.json(lista);
}

GET(new Request("http://localhost/api/produtos?q=ca"))
  .then((r) => r.json())
  .then((dados) => console.log(dados));` },
    dica: R`‹"".includes("")› é ‹true›, então com ‹q› vazio o mesmo ‹filter› devolve todos. Para o 400: ‹Response.json({ erro: "..." }, { status: 400 })›.`,
    testes: [
      { d: "sem q devolve os 3", f: R`const r = await GET(new Request("http://localhost/api/produtos")); const d = await r.json(); return (r.status === 200 && d.length === 3) || "Sem q, esperava status 200 e 3 produtos; veio status " + r.status` },
      { d: "q=ca filtra (sem diferenciar maiúsculas)", f: R`const r = await GET(new Request("http://localhost/api/produtos?q=ca")); const d = await r.json(); if (!Array.isArray(d)) return "Esperava uma lista"; const nomes = d.map(p => p.nome).sort().join(","); return nomes === "Camiseta,Caneca" || "Com q=ca esperava Caneca e Camiseta, veio: " + nomes` },
      { d: "q=BO acha o Boné", f: R`const r = await GET(new Request("http://localhost/api/produtos?q=BO")); const d = await r.json(); return (Array.isArray(d) && d.length === 1 && d[0].nome === "Boné") || "Com q=BO esperava só o Boné"` },
      { d: "q de 1 letra devolve 400", f: R`const r = await GET(new Request("http://localhost/api/produtos?q=c")); if (r.status !== 400) return "Com q=c esperava status 400, veio " + r.status; const d = await r.json(); return /2 letras/.test(d.erro || "") || "O corpo deveria ter { erro: 'Use pelo menos 2 letras' }"` },
    ],
  },
  quiz: [
    { p: "Um app Android da empresa precisa listar os pedidos do usuário. O que você cria no Next?", o: ["Uma Server Action", "Um Client Component", "Um Route Handler em app/api/pedidos/route.ts", "Uma página em app/pedidos/page.tsx que o app lê como HTML"], c: 2, exp: "Clientes externos precisam de um endpoint HTTP estável: Route Handler. Server Actions são pensadas para a própria interface do Next." },
    { p: "No Next 16, onde fica a lógica que redireciona para /login quem não tem o cookie de sessão, antes de a rota rodar?", o: ["middleware.ts com a função middleware", "proxy.ts com a função proxy", "next.config.ts", "No layout.tsx raiz, com um useEffect"], c: 1, exp: "O ‹middleware.ts› foi renomeado para ‹proxy.ts› no Next 16. A checagem nele é otimista; a autorização real continua perto dos dados." },
    { p: "Por que o next/image exige width e height (ou fill)?", o: ["Porque o HTML exige", "Para cobrar por imagem", "Para reservar o espaço da imagem e evitar que o layout pule (CLS)", "Para converter a imagem para PNG"], c: 2, exp: "Sabendo a proporção, o navegador reserva o espaço antes de a imagem chegar. Isso melhora a métrica CLS dos Web Vitals." },
  ],
  pc: [
    "Crie ‹app/api/produtos/route.ts› com um ‹GET› e abra http://localhost:3000/api/produtos?q=ca no navegador.",
    "Teste no terminal com ‹curl -i \"http://localhost:3000/api/produtos?q=c\"› e veja o status 400 e os cabeçalhos.",
    "Adicione ‹export const metadata› ao layout com um ‹title.template› e confira o título de cada página na aba do navegador.",
    "Crie ‹proxy.ts› que redireciona ‹/painel› para ‹/login› quando não há cookie ‹sessao›.",
    "Rode ‹node conferir-next.mjs --loja›: tudo até **next-6** deve aparecer com ✓.",
  ],
  links: [
    { t: "nextjs.org: Route Handlers", u: "https://nextjs.org/docs/app/getting-started/route-handlers" },
    { t: "nextjs.org: proxy.ts", u: "https://nextjs.org/docs/app/api-reference/file-conventions/proxy" },
    { t: "nextjs.org: metadata e imagens OG", u: "https://nextjs.org/docs/app/getting-started/metadata-and-og-images" },
    { t: "nextjs.org: otimização de imagens", u: "https://nextjs.org/docs/app/getting-started/images" },
    { t: "nextjs.org: fontes", u: "https://nextjs.org/docs/app/getting-started/fonts" },
    { t: "MDN: Response", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/Response" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "next-7",
  t: "Estratégias de renderização: estático, dinâmico, ISR e PPR",
  min: 35,
  zona: "render",
  body: R`
## Quando o HTML é gerado?

Toda página precisa virar HTML em algum momento. A grande decisão de arquitetura no Next é **quando** isso acontece, e a resposta pode ser diferente para cada rota (e até para pedaços da mesma rota).

| Estratégia | Quando o HTML é gerado | Bom para | Custo |
|---|---|---|---|
| **Estático (SSG)** | No build, uma vez | Páginas iguais para todos e que mudam pouco: institucional, blog, documentação | Mínimo: é só um arquivo na CDN |
| **ISR** (regeneração incremental) | No build e de novo de tempos em tempos (ou quando invalidado) | Catálogo de produtos, notícias: iguais para todos, mudam às vezes | Baixo |
| **Dinâmico (SSR)** | A cada requisição | Conteúdo por usuário: carrinho, painel, resultados de busca | Servidor trabalha a cada visita |
| **Streaming** | A cada requisição, enviado em partes | Páginas dinâmicas com trechos lentos | Igual ao dinâmico, mas o usuário vê algo antes |
| **PPR** (Partial Prerendering) | Casca estática no build + "buracos" dinâmicos por requisição | Página de produto com preço fixo e "seu carrinho" personalizado | O melhor dos dois |
| **CSR** (só no cliente) | No navegador, depois do JS | Telas muito interativas atrás de login (editor, mapa) | Tela vazia até o JS chegar |

>💡 Abra o [Simulador de renderização](#/simulador) da plataforma e compare as estratégias lado a lado: o que chega primeiro, quando o conteúdo aparece e quando a página fica interativa.

>⏳ Em 2005 tudo era "dinâmico": o ‹.php› rodava a cada visita. Quem queria velocidade gerava HTML estático com um script e subia por FTP, ou colocava um cache na frente (Squid, Varnish). Em 2015 o padrão virou CSR (SPA). Hoje você escolhe **por rota e por componente**, e o framework faz o trabalho pesado.

## Como o Next decide

Você não escreve "esta página é estática". O Next **descobre** olhando o que a rota usa:

- Usou ‹cookies()›, ‹headers()›, ‹searchParams› ou dados sem cache? Isso depende da requisição, então aquele trecho é dinâmico.
- Todo o resto (dados marcados com ‹"use cache"›, conteúdo fixo) pode ser pré-renderizado no build.

Com **Cache Components** ligado (Next 16), essa lógica vale por componente: a casca estática da página é gerada no build, e os trechos que dependem da requisição precisam estar dentro de um ‹<Suspense>›, virando "buracos" preenchidos por streaming. Isso é o **Partial Prerendering** na prática: o usuário recebe a casca instantaneamente da CDN, e o conteúdo personalizado chega na mesma resposta.

~~~tsx | app/produtos/[id]/page.tsx com PPR
import { Suspense } from "react";
import { cookies } from "next/headers";

async function DetalhesProduto({ id }: { id: string }) {
  "use cache";                                 // igual para todos: entra na casca
  const p = await buscarProduto(id);
  return <article><h1>{p.nome}</h1><p>{p.descricao}</p></article>;
}

async function SeuCarrinho() {
  const sessao = (await cookies()).get("sessao"); // depende de quem pediu: dinâmico
  const itens = await carrinhoDe(sessao?.value);
  return <aside>{itens.length} itens no carrinho</aside>;
}

// diz ao build quais ids existem: cada um vira uma casca estática pronta
export async function generateStaticParams() {
  const produtos = await listarProdutosMaisVistos();
  return produtos.map((p) => ({ id: String(p.id) }));
}

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <DetalhesProduto id={id} />
      <Suspense fallback={<aside>Carregando carrinho…</aside>}>
        <SeuCarrinho />
      </Suspense>
    </>
  );
}
~~~

>! Rota com parâmetro (‹[id]›) e Cache Components: sem ‹generateStaticParams›, o ‹params› só é conhecido quando chega a requisição. Ele passa a contar como dado dinâmico, e a casca deixa de ser estática (o build avisa). Com ‹generateStaticParams›, os ids listados são gerados no build; ids novos são gerados no primeiro acesso e ficam em cache. Se o ‹await params› precisar ficar dinâmico, mova-o para dentro de um componente envolto em ‹<Suspense>›.

## ISR no dia a dia

O "I" de incremental é o pulo do gato: você não precisa refazer o site inteiro quando um produto muda. Com ‹cacheLife("hours")› o trecho é regerado no máximo de hora em hora; com ‹revalidateTag›/‹revalidatePath› numa Server Action, ele é regerado assim que o dado muda. Enquanto a versão nova é gerada, os visitantes continuam recebendo a anterior (o padrão chamado *stale-while-revalidate*). No modelo antigo (sem Cache Components) o mesmo efeito vinha de ‹export const revalidate = 3600› no arquivo da página.

## Lendo o resultado do build

Ao rodar ‹pnpm build›, o Next imprime a lista de rotas com um símbolo para cada uma. Algo como:

~~~txt | saída (resumida) de pnpm build
Route (app)
┌ ○ /                      ← estática
├ ○ /sobre
├ ◐ /produtos/[id]         ← pré-renderização parcial (casca + buracos)
├ ƒ /painel                ← dinâmica, gerada a cada requisição
└ ƒ /api/produtos

○  (Static)   prerendered as static content
◐  (Partial Prerender)
ƒ  (Dynamic)  server-rendered on demand
~~~

>! Uma rota que você achava estática virou ‹ƒ›? Procure quem está lendo ‹cookies()›, ‹headers()› ou ‹searchParams› fora de um ‹Suspense›, ou um fetch sem cache. Esse é o diagnóstico mais comum de "minha página ficou lenta".

## Brinque com a decisão

~~~live js | qual estratégia? (mude os dados)
const paginas = [
  { rota: "/sobre", porUsuario: false, muda: "quase nunca" },
  { rota: "/produtos", porUsuario: false, muda: "algumas vezes por dia" },
  { rota: "/painel", porUsuario: true, muda: "o tempo todo" },
];
for (const p of paginas) {
  const e = p.porUsuario ? "dinâmico" : p.muda === "quase nunca" ? "estático" : "ISR";
  console.log(p.rota.padEnd(10), "→", e);
}
~~~

No laboratório você transforma esse raciocínio numa função, incluindo o caso PPR.
`,
  lab: {
    tipo: "js",
    enun: R`Escreva ‹estrategia(p)› que recomenda como renderizar uma página. ‹p› tem:

- ‹mesmoParaTodos› (boolean): o conteúdo **principal** é igual para todos os visitantes?
- ‹atualiza›: ‹"nunca"›, ‹"periodicamente"› ou ‹"sempre"› (a cada acesso);
- ‹trechoPessoal› (boolean): existe um **pedaço** personalizado (carrinho, "olá, Ana")?

Regras (nesta ordem):
1. Se ‹mesmoParaTodos› e ‹trechoPessoal› → ‹"ppr"› (casca estática + buraco dinâmico).
2. Se ‹mesmoParaTodos› e ‹atualiza === "nunca"› → ‹"estatico"›.
3. Se ‹mesmoParaTodos› e ‹atualiza === "periodicamente"› → ‹"isr"›.
4. Qualquer outro caso → ‹"dinamico"›.`,
    arquivos: { js: R`function estrategia(p) {
  // TODO: aplique as regras na ordem
  return "dinamico";
}

console.log(estrategia({ mesmoParaTodos: true, atualiza: "nunca", trechoPessoal: false }));` },
    sol: { js: R`function estrategia(p) {
  if (p.mesmoParaTodos && p.trechoPessoal) return "ppr";
  if (p.mesmoParaTodos && p.atualiza === "nunca") return "estatico";
  if (p.mesmoParaTodos && p.atualiza === "periodicamente") return "isr";
  return "dinamico";
}

console.log(estrategia({ mesmoParaTodos: true, atualiza: "nunca", trechoPessoal: false }));` },
    testes: [
      { d: "página institucional → estatico", f: R`const r = estrategia({ mesmoParaTodos: true, atualiza: "nunca", trechoPessoal: false }); return r === "estatico" || "Veio " + JSON.stringify(r)` },
      { d: "catálogo → isr", f: R`const r = estrategia({ mesmoParaTodos: true, atualiza: "periodicamente", trechoPessoal: false }); return r === "isr" || "Veio " + JSON.stringify(r)` },
      { d: "produto com carrinho → ppr", f: R`const r = estrategia({ mesmoParaTodos: true, atualiza: "periodicamente", trechoPessoal: true }); return r === "ppr" || "Veio " + JSON.stringify(r)` },
      { d: "painel do usuário e notícia ao vivo → dinamico", f: R`const a = estrategia({ mesmoParaTodos: false, atualiza: "sempre", trechoPessoal: true }); const b = estrategia({ mesmoParaTodos: true, atualiza: "sempre", trechoPessoal: false }); return (a === "dinamico" && b === "dinamico") || "Vieram " + a + " e " + b` },
    ],
  },
  quiz: [
    { p: "Uma página de produto tem nome, fotos e descrição iguais para todos, e um bloco \"seu carrinho\" por usuário. Qual estratégia aproveita melhor as duas coisas?", o: ["Tudo dinâmico", "CSR", "SSG puro, gerando uma página por usuário no build", "Partial Prerendering: casca estática + o carrinho num Suspense dinâmico"], c: 3, exp: "Com PPR a parte comum vem pronta da CDN e só o carrinho é gerado por requisição, chegando por streaming." },
    { p: "Depois do build, uma rota que deveria ser estática aparece com ƒ. Qual a causa mais provável?", o: ["O arquivo é .tsx em vez de .jsx", "Faltou o next/font", "A rota tem um Client Component", "Algum componente lê cookies(), headers() ou searchParams (ou busca dados sem cache) fora de um Suspense"], c: 3, exp: "Ler dados da requisição torna o trecho dinâmico. Isole essa leitura num componente dentro de Suspense ou use cache onde fizer sentido." },
    { p: "O que caracteriza o ISR?", o: ["Gerar a página no navegador", "Gerar a página a cada requisição", "Servir uma versão pré-gerada e regenerá-la de tempos em tempos ou quando invalidada, sem rebuild do site inteiro", "Gerar todas as páginas a cada deploy e nunca mais atualizar"], c: 2, exp: "Incremental Static Regeneration: estático com prazo de validade ou invalidação por evento; os visitantes recebem a versão anterior enquanto a nova é gerada." },
  ],
  pc: [
    "Rode ‹pnpm build› no seu projeto e leia a tabela de rotas: identifique ○, ◐ e ƒ.",
    "Faça uma página ler ‹await cookies()› e rode o build de novo: veja a rota mudar de símbolo (ou o Next pedir um Suspense, com Cache Components ligado).",
    "Rode ‹pnpm start› (servidor de produção) e compare o tempo de resposta de uma rota estática e de uma dinâmica na aba Rede.",
    "Rode ‹node conferir-next.mjs --loja›: tudo até **next-7** deve aparecer com ✓.",
  ],
  links: [
    { t: "Simulador de renderização (nesta plataforma)", u: "#/simulador" },
    { t: "nextjs.org: Cache Components", u: "https://nextjs.org/docs/app/getting-started/cache-components" },
    { t: "nextjs.org: Partial Prerendering", u: "https://nextjs.org/docs/app/getting-started/partial-prerendering" },
    { t: "nextjs.org: ISR", u: "https://nextjs.org/docs/app/guides/incremental-static-regeneration" },
  ],
},

  ]
});
}
