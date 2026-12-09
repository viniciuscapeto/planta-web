{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];
M.push({
  id: "react",
  n: 6,
  t: "React: fundamentos",
  zona: "react",
  fase: 3,
  resumo: "Pensar em componentes: JSX, props, estado, eventos, listas, formulários controlados e fluxo de dados de cima para baixo.",
  aulas: [

/* ------------------------------------------------------------------ */
{
  id: "react-1",
  t: "Pensar em componentes: UI = f(estado)",
  min: 30,
  body: R`
## O problema que o React resolve

Se você já fez tela com jQuery, conhece o roteiro: o HTML chega pronto do servidor e o JavaScript fica "remendando" a página. Clicou no botão? Procura o contador com ‹$("#total")›, lê o texto, soma um, escreve de volta. Adicionou item no carrinho? Cria um ‹<li>› na mão, faz ‹append›, atualiza o total, esconde a mensagem "carrinho vazio", habilita o botão "Finalizar"... Cada ação precisa lembrar de **todos** os lugares da tela que dependem dela.

Isso se chama programação **imperativa**: você descreve *os passos* para mudar a tela. Funciona em telas pequenas, mas, quando a interface cresce, os passos se multiplicam e a tela começa a mentir (o total diz 3, a lista mostra 2, o botão continua desabilitado).

~~~js | jQuery, por volta de 2012 (antes)
// imperativo: eu mando no DOM, passo a passo
let qtd = 0;
$("#add").on("click", function () {
  qtd++;
  $("#lista").append("<li>Item " + qtd + "</li>");
  $("#total").text(qtd);
  if (qtd > 0) $("#vazio").hide();
  $("#finalizar").prop("disabled", qtd === 0);
});
~~~

## O jeito React: declarativo

No React você descreve **como a tela deve ser para um determinado estado**, e a biblioteca descobre sozinha o que mudar no DOM. A ideia cabe numa fórmula:

> **UI = f(estado)**. A interface é uma função dos dados. Mudou o dado, o React chama a função de novo e aplica no DOM só a diferença.

~~~jsx | React (hoje)
function Carrinho({ itens }) {
  return (
    <div>
      {itens.length === 0 && <p>Carrinho vazio</p>}
      <ul>{itens.map(i => <li key={i.id}>{i.nome}</li>)}</ul>
      <p>Total: {itens.length}</p>
      <button disabled={itens.length === 0}>Finalizar</button>
    </div>
  );
}
~~~

Repare: não existe "esconder a mensagem" nem "habilitar o botão". Existe a descrição: *se a lista estiver vazia, mostre a mensagem; o botão fica desabilitado quando a lista estiver vazia*. Quem acerta o DOM é o React.

>⏳ Antes, a fonte da verdade era o **próprio DOM** (você lia o texto de um ‹span› para saber o total). Hoje a fonte da verdade são os **dados em JavaScript** (o estado) e o DOM é só um reflexo deles. Backbone e AngularJS (2010-2016) já tentavam separar dados de tela, com "models", "views" e two-way binding; o React simplificou: dados descem, eventos sobem, e a tela é redesenhada a partir dos dados.

## Componente = função que devolve interface

Um componente React é **uma função JavaScript que devolve JSX** (aquele HTML dentro do JS, que você vai ver em detalhes na próxima aula). Regras básicas:

- o nome começa com **letra maiúscula** (‹Cabecalho›, não ‹cabecalho›). É assim que o React distingue um componente seu de uma tag HTML;
- devolve **um** elemento raiz (pode ser um fragmento ‹<>...</>›);
- é usado como se fosse uma tag: ‹<Cabecalho />›.

~~~live react | brinque: troque textos, crie outro componente
function Cabecalho() {
  return <h1>Padaria do Bairro</h1>;
}

function Destaque() {
  return <p>Pão de queijo saindo às 16h!</p>;
}

export default function App() {
  return (
    <main>
      <Cabecalho />
      <Destaque />
      <Destaque />
    </main>
  );
}
~~~

Componentes são como peças de Lego: você monta peças pequenas (botão, cartão, campo de busca) e depois peças maiores feitas dessas (barra de busca, lista de produtos, página). Cada componente cuida de um pedaço da tela e pode ser **reaproveitado** quantas vezes quiser.

## Por que isso escala

- **Previsibilidade**: dado o mesmo estado, a tela sai sempre igual. Fica fácil de testar e de raciocinar.
- **Encapsulamento**: o HTML, a lógica e (com as ferramentas certas) o estilo de um pedaço da tela ficam juntos, no mesmo componente, em vez de espalhados entre um arquivo ‹.html›, um ‹.js› cheio de seletores e um ‹.css› gigante.
- **Reaproveitamento**: o mesmo ‹<Cartao>› serve para produto, usuário e notícia.
- **Ecossistema**: Next.js, React Native, bibliotecas de componentes, ferramentas de teste... tudo fala "componente".

>💡 Uma boa pergunta para se fazer o tempo todo: *quais dados esta tela mostra, e quem é o dono de cada dado?* O resto do módulo é, basicamente, aprender a responder isso.

## O que o React não é

O React cuida **da interface**. Ele não é um framework completo: não traz roteamento, acesso a banco, nem regras de como organizar pastas. Por isso, em projetos reais, ele costuma vir dentro de algo maior, como o **Next.js** (módulo 9) ou um projeto **Vite** (para aplicações só de cliente). Neste módulo e no próximo, ficamos no React puro, que é a base de tudo.

>! Não confunda: o React não "substitui o HTML". Ele **gera** HTML. No fim, o navegador recebe ‹<h1>›, ‹<ul>›, ‹<button>› comuns, e tudo o que você aprendeu de HTML semântico e acessibilidade continua valendo.
`,
  lab: {
    tipo: "react",
    enun: R`Monte a página de uma loja com **componentes**.

1. Crie o componente ‹Cabecalho›, que devolve um ‹<h1>› com o texto **Minha loja**.
2. Crie o componente ‹ListaDeProdutos›, que devolve um ‹<ul>› com **3** ‹<li>› (os nomes dos produtos você escolhe).
3. No ‹App›, use os dois: ‹<Cabecalho />› e depois ‹<ListaDeProdutos />›.`,
    arquivos: { jsx: R`// TODO: crie aqui o componente Cabecalho

// TODO: crie aqui o componente ListaDeProdutos

export default function App() {
  return (
    <main>
      {/* TODO: use os componentes aqui */}
      <p>Em construção</p>
    </main>
  );
}` },
    sol: { jsx: R`function Cabecalho() {
  return <h1>Minha loja</h1>;
}

function ListaDeProdutos() {
  return (
    <ul>
      <li>Caderno</li>
      <li>Caneta</li>
      <li>Mochila</li>
    </ul>
  );
}

export default function App() {
  return (
    <main>
      <Cabecalho />
      <ListaDeProdutos />
    </main>
  );
}` },
    dica: R`Um componente é só uma função com nome em maiúscula que faz ‹return› de JSX: ‹function Cabecalho() { return <h1>Minha loja</h1>; }›. Para usar, escreva ‹<Cabecalho />› dentro do JSX do App.`,
    testes: [
      { d: "existe um h1 com 'Minha loja'", f: R`return t.text("h1") === "Minha loja" || "Não achei um <h1> com o texto Minha loja (achei: '" + t.text("h1") + "')"` },
      { d: "a lista tem 3 itens", f: R`const n = t.$$("ul li").length; return n === 3 || "Esperava 3 <li> dentro de um <ul>, achei " + n` },
      { d: "usou os componentes Cabecalho e ListaDeProdutos", f: R`const s = t.src.jsx || ""; if (!/function\s+Cabecalho|const\s+Cabecalho/.test(s)) return "Crie o componente Cabecalho"; if (!/function\s+ListaDeProdutos|const\s+ListaDeProdutos/.test(s)) return "Crie o componente ListaDeProdutos"; return (/<Cabecalho\s*\/>/.test(s) && /<ListaDeProdutos\s*\/>/.test(s)) || "Use <Cabecalho /> e <ListaDeProdutos /> dentro do App"` }
    ]
  },
  quiz: [
    { p: "O que significa dizer que o React é **declarativo**?", o: ["Você escreve cada passo para alterar o DOM, como no jQuery", "Você descreve como a tela deve ficar para um estado e o React aplica as mudanças no DOM", "Você declara as variáveis com const em vez de var", "O React só funciona com HTML declarado no index.html"], c: 1, exp: "Declarativo é descrever o resultado (a tela para aquele estado), e não os passos. O React compara o resultado novo com o anterior e altera no DOM só o necessário." },
    { p: "Por que ‹function cabecalho()› não funciona como componente em ‹<cabecalho />›?", o: ["Porque componentes precisam ser classes", "Porque falta importar o React", "Porque falta o ‹export default›", "Porque nomes em minúscula são tratados como tags HTML; componentes começam com maiúscula"], c: 3, exp: "No JSX, ‹<cabecalho />› em minúscula vira uma tag HTML chamada cabecalho (que não existe). Com maiúscula, ‹<Cabecalho />›, o JSX entende que é o seu componente." },
    { p: "Na fórmula UI = f(estado), qual é a fonte da verdade?", o: ["Os dados (estado) em JavaScript; a tela é derivada deles", "O DOM: o React lê os textos da página para saber os valores", "O CSS", "As props do componente raiz"], c: 0, exp: "No jeito antigo, o DOM era a fonte da verdade. No React, os dados são a fonte da verdade e a tela é só o reflexo deles." }
  ],
  pc: [
    "Crie um projeto React com Vite e TypeScript: ‹pnpm create vite@latest minha-loja -- --template react-ts› (ou ‹npm create vite@latest›).",
    "Entre na pasta, rode ‹pnpm install› e depois ‹pnpm dev›. Abra o endereço que aparecer (geralmente http://localhost:5173).",
    "Abra ‹src/App.tsx›, apague o conteúdo e recrie os componentes ‹Cabecalho› e ‹ListaDeProdutos› do laboratório. Salve e veja a página atualizar sozinha (HMR)."
  ],
  links: [
    { t: "react.dev: Your First Component", u: "https://react.dev/learn/your-first-component" },
    { t: "react.dev: Reacting to Input with State (imperativo × declarativo)", u: "https://react.dev/learn/reacting-to-input-with-state" },
    { t: "Vite: começando", u: "https://vite.dev/guide/" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "react-2",
  t: "JSX: HTML dentro do JavaScript (quase)",
  min: 30,
  body: R`
## JSX não é HTML

JSX é uma **extensão de sintaxe** do JavaScript. O navegador não entende JSX: antes de rodar, uma ferramenta (Babel, esbuild, SWC, o compilador do TypeScript) transforma cada tag numa chamada de função. Isto:

~~~jsx
const el = <h1 className="titulo">Olá, {nome}!</h1>;
~~~

vira, mais ou menos, isto:

~~~js
const el = React.createElement("h1", { className: "titulo" }, "Olá, ", nome, "!");
~~~

Ou seja: um elemento JSX é só um **objeto JavaScript** que descreve um pedaço da tela. Por isso você pode guardar JSX em variável, devolver de função, colocar num array, passar como argumento.

>⏳ Em 2013, quando o React apareceu, misturar "HTML" no JavaScript parecia heresia: a regra era separar HTML, CSS e JS em arquivos diferentes. Na prática, a lógica de exibição já vivia misturada (templates PHP cheios de ‹if› e ‹foreach›, ou jQuery montando strings de HTML com ‹+›). O JSX assume essa mistura, mas com o compilador conferindo a sintaxe e sem concatenar strings, o que também elimina boa parte dos problemas de XSS.

## Chaves: a janela para o JavaScript

Dentro do JSX, **‹{ }› abre uma janela para qualquer expressão JavaScript**: variável, conta, chamada de função, operador ternário.

~~~live react | mude os dados e veja a tela mudar
const produto = { nome: "Café especial", preco: 32.5, estoque: 4 };

function formataPreco(v) {
  return "R$ " + v.toFixed(2).replace(".", ",");
}

export default function App() {
  const disponivel = produto.estoque > 0;
  return (
    <article className="cartao">
      <h2>{produto.nome.toUpperCase()}</h2>
      <p>{formataPreco(produto.preco)}</p>
      <p>{disponivel ? "Em estoque: " + produto.estoque : "Esgotado"}</p>
      <p>Total de 3 unidades: {formataPreco(produto.preco * 3)}</p>
    </article>
  );
}
~~~

>! Só **expressões** cabem nas chaves. ‹if›, ‹for› e ‹switch› são *instruções* e não funcionam ali dentro. Use o ternário ‹cond ? a : b›, o ‹&&›, ou faça o ‹if› antes do ‹return› e guarde o resultado numa variável.

## As diferenças que pegam todo mundo

| HTML | JSX | por quê |
|---|---|---|
| ‹class="x"› | ‹className="x"› | ‹class› é palavra reservada do JS |
| ‹for="email"› | ‹htmlFor="email"› | ‹for› também é reservada |
| ‹onclick="..."› | ‹onClick={funcao}› | eventos em camelCase, recebem **função** |
| ‹style="color: red"› | ‹style={{ color: "red" }}› | style recebe um **objeto** |
| ‹<br>›, ‹<img ...>› | ‹<br />›, ‹<img ... />› | toda tag precisa fechar |
| ‹tabindex›, ‹maxlength› | ‹tabIndex›, ‹maxLength› | atributos em camelCase |

Exceções: ‹aria-*› e ‹data-*› continuam com hífen, como no HTML (‹aria-label›, ‹data-id›).

O ‹style={{ ... }}› tem chaves duplas: as de fora são "janela para o JS", as de dentro são o objeto. As propriedades CSS também ficam em camelCase: ‹backgroundColor›, ‹fontSize›.

## Uma raiz só (e os fragmentos)

Um componente devolve **um** elemento. Como ‹return <h1/><p/>› seriam dois valores, isso não compila. Se você não quer criar uma ‹<div>› só para embrulhar, use um **fragmento**, que não aparece no DOM:

~~~jsx
function Titulo() {
  return (
    <>
      <h1>Relatório</h1>
      <p>Atualizado hoje</p>
    </>
  );
}
~~~

Os parênteses em volta do JSX de várias linhas não são obrigatórios, mas evitam a armadilha do ‹return› seguido de quebra de linha (que devolveria ‹undefined›).

## O que aparece e o que some

- strings e números aparecem como texto;
- ‹true›, ‹false›, ‹null› e ‹undefined› **não aparecem** (útil para renderização condicional);
- arrays de elementos aparecem um após o outro (útil para listas);
- objetos comuns **não** podem ser renderizados (‹{usuario}› dá erro; use ‹{usuario.nome}›).

Cuidado com o número zero: ‹{lista.length && <p>tem itens</p>}› mostra um "0" na tela quando a lista está vazia, porque ‹0› é um número e números aparecem. Prefira ‹{lista.length > 0 && ...}›.

## Segurança de brinde

Todo texto colocado com ‹{ }› é **escapado** automaticamente. Se ‹nome› for ‹<script>alert(1)</script>›, o usuário vê esse texto, e nenhum script roda. No PHP antigo você precisava lembrar de ‹htmlspecialchars› em cada ‹echo›; no jQuery, de usar ‹.text()› em vez de ‹.html()›. A porta de escape existe (‹dangerouslySetInnerHTML›), e o nome é longo e assustador de propósito.
`,
  lab: {
    tipo: "react",
    enun: R`Mostre o produto do objeto ‹produto› usando JSX de verdade (nada de texto fixo):

1. Um ‹<article>› com **className** ‹cartao›.
2. Dentro dele, um ‹<h2>› com o **nome** do produto.
3. Um ‹<p className="preco">› com o texto ‹R$ 19,90›, calculado a partir de ‹produto.preco› (dica: ‹toFixed(2)› e trocar o ponto por vírgula).
4. Um ‹<p className="status">› que mostra **Disponível** se ‹produto.estoque› for maior que 0, ou **Esgotado** caso contrário (use o objeto, não escreva o texto fixo: experimente trocar o estoque para 0).`,
    arquivos: { jsx: R`const produto = { nome: "Caneca azul", preco: 19.9, estoque: 3 };

export default function App() {
  // TODO: use as chaves { } para mostrar os dados do produto
  return (
    <article>
      <h2>nome aqui</h2>
      <p>preço aqui</p>
    </article>
  );
}` },
    sol: { jsx: R`const produto = { nome: "Caneca azul", preco: 19.9, estoque: 3 };

function formata(v) {
  return "R$ " + v.toFixed(2).replace(".", ",");
}

export default function App() {
  return (
    <article className="cartao">
      <h2>{produto.nome}</h2>
      <p className="preco">{formata(produto.preco)}</p>
      <p className="status">{produto.estoque > 0 ? "Disponível" : "Esgotado"}</p>
    </article>
  );
}` },
    dica: R`Para o status, use o ternário dentro das chaves: ‹{produto.estoque > 0 ? "Disponível" : "Esgotado"}›. Para o preço: ‹"R$ " + produto.preco.toFixed(2).replace(".", ",")›.`,
    testes: [
      { d: "article.cartao com o nome no h2", f: R`if (!t.$("article.cartao")) return "Não achei <article className=\"cartao\">"; return t.text(".cartao h2") === "Caneca azul" || "O h2 deveria mostrar Caneca azul (vindo de produto.nome)"` },
      { d: "preço formatado R$ 19,90", f: R`return t.text("p.preco") === "R$ 19,90" || "Esperava 'R$ 19,90' em p.preco, achei '" + t.text("p.preco") + "'"` },
      { d: "status Disponível", f: R`return t.text("p.status") === "Disponível" || "Com estoque 3, p.status deveria dizer Disponível"` },
      { d: "status vem do objeto (usa ternário/condição)", f: R`const s = t.src.jsx || ""; return /estoque/.test(s.split("export default")[1] || "") || "Use produto.estoque dentro do App para decidir o status"` }
    ]
  },
  quiz: [
    { p: "Em que o JSX ‹<p className=\"a\">Oi</p>› é transformado?", o: ["Numa string de HTML que vai para innerHTML", "Num arquivo .html separado", "Num template que o navegador entende sem conversão", "Numa chamada como ‹React.createElement(\"p\", { className: \"a\" }, \"Oi\")›"], c: 3, exp: "O compilador troca cada tag por uma chamada de função que cria um objeto descrevendo o elemento. Nada de string de HTML." },
    { p: "Qual destas linhas é JSX válido dentro de ‹return ( ... )›?", o: ["‹<div class=\"box\" style=\"color:red\">›", "‹<div className=box style={color: red}>›", "‹<div className=\"box\" style={{ color: \"red\" }}>›", "‹<div className=\"box\" style=\"{color: 'red'}\">›"], c: 2, exp: "No JSX usamos className, e style recebe um objeto JS, por isso as chaves duplas." },
    { p: "Com ‹itens = []›, o que aparece na tela com ‹{itens.length && <p>Há itens</p>}›?", o: ["O número 0", "Nada", "Um erro", "A palavra false"], c: 0, exp: "‹0 && ...› vale 0, e números são renderizados. Use ‹itens.length > 0 && ...› para não aparecer o 0." }
  ],
  links: [
    { t: "react.dev: Writing Markup with JSX", u: "https://react.dev/learn/writing-markup-with-jsx" },
    { t: "react.dev: JavaScript in JSX with Curly Braces", u: "https://react.dev/learn/javascript-in-jsx-with-curly-braces" },
    { t: "react.dev: Fragment", u: "https://react.dev/reference/react/Fragment" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "react-3",
  t: "Props e composição",
  min: 35,
  body: R`
## Props: os parâmetros do componente

Se componente é função, **props** são os argumentos. Você passa props como atributos na tag, e o componente recebe um **objeto** com todos eles. O costume é desestruturar direto na assinatura:

~~~jsx
function Saudacao({ nome, idade }) {
  return <p>Olá, {nome}! Você tem {idade} anos.</p>;
}

// uso:
<Saudacao nome="Ana" idade={31} />
~~~

Strings podem ir entre aspas; qualquer outra coisa (número, booleano, objeto, array, função) vai entre chaves. ‹idade="31"› passaria a string "31", não o número.

>⏳ No jQuery, "componente reutilizável" costumava ser um plugin: ‹$(".x").meuPlugin({ cor: "azul" })›, que recebia opções e mexia no DOM. No PHP, um ‹include› com variáveis "soltas" no escopo. As props formalizam isso: entradas explícitas, com nome, que o componente lê e transforma em tela.

## Props são somente leitura

Um componente **nunca altera as próprias props**. Ele recebe, lê e desenha. Se algo precisa mudar com o tempo, isso é **estado** (próxima aula), e quem é dono do dado é quem muda. Essa regra é o que deixa o React previsível: o mesmo conjunto de props gera sempre a mesma tela.

~~~jsx
function Preco({ valor }) {
  valor = valor * 1.1; // NÃO: reatribuir prop é confuso e quebra a previsibilidade
  const comTaxa = valor * 1.1; // SIM: crie uma variável nova
}
~~~

## Valores padrão e repasse

Com a desestruturação, valor padrão é natural: ‹function Botao({ variante = "primario" })›. E quando você quer repassar o resto das props para um elemento HTML (por exemplo ‹disabled›, ‹type›, ‹onClick›), use o *rest/spread*:

~~~jsx
function Botao({ variante = "primario", ...resto }) {
  return <button className={"btn btn-" + variante} {...resto} />;
}
~~~

## children: composição

Tudo o que você coloca **entre** a tag de abertura e a de fechamento chega numa prop especial chamada ‹children›. É assim que se monta "moldura + conteúdo":

~~~live react | um Cartao que aceita qualquer conteúdo
function Cartao({ titulo, children }) {
  return (
    <section style={{ border: "1px solid #c9d3df", borderRadius: 10, padding: 12, marginBottom: 10 }}>
      <h3 style={{ marginTop: 0 }}>{titulo}</h3>
      {children}
    </section>
  );
}

function Selo({ cor = "#2563eb", children }) {
  return <span style={{ background: cor, color: "white", padding: "2px 8px", borderRadius: 99 }}>{children}</span>;
}

export default function App() {
  return (
    <>
      <Cartao titulo="Pedido 1042">
        <p>2 cafés, 1 pão de queijo</p>
        <Selo cor="#15803d">Pago</Selo>
      </Cartao>
      <Cartao titulo="Pedido 1043">
        <Selo cor="#b45309">Aguardando pagamento</Selo>
      </Cartao>
    </>
  );
}
~~~

Composição é o grande truque do React. Em vez de um componente "faz-tudo" com vinte props (‹mostrarTitulo›, ‹mostrarRodape›, ‹tipoDeIcone›...), você cria peças pequenas e as **encaixa**. O ‹Cartao› não precisa saber o que vai dentro dele.

## Passando funções como props

Props podem ser funções. É assim que um componente filho avisa o pai que algo aconteceu: o pai passa ‹onExcluir={...}›, o filho chama ‹onExcluir()› quando o botão for clicado. A convenção é começar com ‹on›. Você vai usar muito isso nas próximas aulas.

~~~jsx
function ItemDaLista({ texto, onExcluir }) {
  return (
    <li>
      {texto} <button onClick={onExcluir}>excluir</button>
    </li>
  );
}
~~~

## Fluxo de dados de mão única

Os dados descem do pai para o filho pelas props; os avisos sobem do filho para o pai pelas funções. É o chamado **fluxo de dados unidirecional**. Contraste com o *two-way binding* do AngularJS 1.x, em que qualquer ponta podia alterar o mesmo dado e ficava difícil descobrir quem mudou o quê.

>💡 Com TypeScript, você descreve as props num tipo: ‹type BotaoProps = { variante?: "primario" | "perigo"; children: React.ReactNode }›. O editor passa a avisar quando alguém usa o componente errado. Nos projetos do seu PC, use sempre.
`,
  lab: {
    tipo: "react",
    enun: R`Crie dois componentes reutilizáveis e use-os no ‹App›:

1. ‹Botao›, que recebe ‹variante› e ‹children›. Ele devolve um ‹<button>› com className ‹btn btn-VARIANTE› (por exemplo ‹btn btn-perigo›) e com o ‹children› como texto. Se ‹variante› não for passada, use ‹primario›.
2. ‹Cartao›, que recebe ‹titulo› e ‹children› e devolve ‹<section className="cartao">› com um ‹<h3>› contendo o título e, abaixo, o ‹children›.
3. No ‹App›, renderize **dois** cartões: o primeiro com título **Conta** e um ‹Botao› sem variante com o texto **Salvar**; o segundo com título **Perigo** e um ‹Botao variante="perigo"› com o texto **Excluir conta**.`,
    arquivos: { jsx: R`function Botao(props) {
  // TODO: use props.variante e props.children
  return <button className="btn">botão</button>;
}

function Cartao(props) {
  // TODO: section.cartao com h3 (titulo) e o children
  return <section></section>;
}

export default function App() {
  return (
    <main>
      {/* TODO: dois Cartao, cada um com um Botao dentro */}
    </main>
  );
}` },
    sol: { jsx: R`function Botao({ variante = "primario", children }) {
  return <button className={"btn btn-" + variante}>{children}</button>;
}

function Cartao({ titulo, children }) {
  return (
    <section className="cartao">
      <h3>{titulo}</h3>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <main>
      <Cartao titulo="Conta">
        <Botao>Salvar</Botao>
      </Cartao>
      <Cartao titulo="Perigo">
        <Botao variante="perigo">Excluir conta</Botao>
      </Cartao>
    </main>
  );
}` },
    dica: R`Desestruture com valor padrão: ‹function Botao({ variante = "primario", children })›. A classe pode ser montada com ‹"btn btn-" + variante›.`,
    testes: [
      { d: "dois section.cartao com títulos Conta e Perigo", f: R`const hs = t.$$("section.cartao h3").map(h => h.textContent.trim()); return (hs.length === 2 && hs[0] === "Conta" && hs[1] === "Perigo") || "Esperava 2 cartões com h3 Conta e Perigo, achei: " + JSON.stringify(hs)` },
      { d: "botão Salvar com variante padrão (btn-primario)", f: R`const b = t.$$("section.cartao button")[0]; if (!b) return "Não achei botão dentro do primeiro cartão"; if (b.textContent.trim() !== "Salvar") return "O primeiro botão deveria dizer Salvar"; return (b.classList.contains("btn") && b.classList.contains("btn-primario")) || "Sem variante, a classe deveria ser 'btn btn-primario' (achei '" + b.className + "')"` },
      { d: "botão Excluir conta com btn-perigo", f: R`const b = t.$$("section.cartao")[1] && t.$$("section.cartao")[1].querySelector("button"); if (!b) return "Não achei botão no segundo cartão"; return (b.textContent.trim() === "Excluir conta" && b.classList.contains("btn-perigo")) || "Esperava botão 'Excluir conta' com classe btn-perigo (achei '" + b.className + "')"` }
    ]
  },
  quiz: [
    { p: "Como passar o **número** 3 para a prop ‹quantidade›?", o: ["‹quantidade=\"3\"›", "‹quantidade=3›", "‹quantidade={3}›", "‹quantidade={\"3\"}›"], c: 2, exp: "Entre aspas vai uma string. Para número, booleano, objeto ou função, use chaves: ‹quantidade={3}›." },
    { p: "O que é a prop ‹children›?", o: ["A lista de componentes filhos registrados no App", "Um hook para criar componentes filhos", "O estado herdado do componente pai", "O conteúdo colocado entre a tag de abertura e a de fechamento do componente"], c: 3, exp: "Tudo que fica entre ‹<Cartao>› e ‹</Cartao>› chega em ‹props.children›. É a base da composição." },
    { p: "Um filho precisa avisar o pai que o usuário clicou em excluir. Qual é o jeito React?", o: ["O pai passa uma função (ex.: ‹onExcluir›) por props e o filho a chama", "O filho altera a prop recebida", "O filho usa document.querySelector para achar o pai", "O filho chama setState do pai diretamente pelo nome"], c: 0, exp: "Dados descem por props, avisos sobem chamando funções recebidas por props. Props nunca são alteradas pelo filho." }
  ],
  links: [
    { t: "react.dev: Passing Props to a Component", u: "https://react.dev/learn/passing-props-to-a-component" },
    { t: "react.dev: children", u: "https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "react-4",
  t: "Estado com useState e eventos",
  min: 40,
  zona: "estado",
  body: R`
## Por que uma variável comum não basta

Experimente pensar num contador com uma variável normal: ‹let n = 0› e um botão que faz ‹n++›. O valor até muda, mas a tela não. O React só redesenha um componente quando **sabe** que algo mudou, e ele não vigia variáveis soltas. Além disso, a cada renderização a função do componente roda de novo do zero, e o ‹let n = 0› voltaria a ser zero.

Para guardar um valor **entre renderizações** e **avisar o React** que ele mudou, usamos **estado**, com o hook ‹useState›:

~~~live react | clique e observe
import { useState } from "react";

export default function App() {
  const [curtidas, setCurtidas] = useState(0);
  return (
    <div>
      <p>{curtidas} curtida(s)</p>
      <button onClick={() => setCurtidas(curtidas + 1)}>Curtir</button>
      <button onClick={() => setCurtidas(0)}>Zerar</button>
    </div>
  );
}
~~~

‹useState(0)› devolve um par: o **valor atual** e uma **função para trocá-lo**. Quando você chama ‹setCurtidas(5)›, o React guarda o 5, roda a função ‹App› de novo, recebe o JSX novo e atualiza no DOM só o texto que mudou.

>⏳ No jQuery, o "estado" morava espalhado no DOM e em variáveis globais, e cada handler atualizava a tela na mão. Aqui o handler só **muda o dado**; o redesenho é automático. Você nunca mais escreve ‹$("#total").text(...)›.

## Hooks: regras do jogo

Funções que começam com ‹use› são **hooks**. Duas regras:

1. chame hooks só no **topo** do componente (nunca dentro de ‹if›, ‹for› ou funções internas);
2. chame hooks só dentro de **componentes** ou de outros hooks.

O React identifica cada estado pela **ordem** das chamadas, por isso a ordem não pode mudar entre uma renderização e outra.

## Eventos

Eventos usam camelCase (‹onClick›, ‹onChange›, ‹onSubmit›, ‹onKeyDown›) e recebem uma **função**, não uma chamada:

~~~jsx
<button onClick={salvar}>Salvar</button>          // certo: passa a função
<button onClick={salvar()}>Salvar</button>        // ERRADO: chama salvar durante a renderização
<button onClick={() => remover(id)}>Remover</button> // certo: função que chama com argumento
~~~

O handler recebe um objeto de evento (‹e›), parecido com o do DOM: ‹e.target›, ‹e.preventDefault()›, ‹e.key›.

## O estado é uma foto

Este é o ponto que mais confunde. Dentro de uma renderização, ‹curtidas› é uma **constante**: o valor daquela "foto". Chamar ‹setCurtidas› não muda a variável na hora; ele **agenda** uma nova renderização com o valor novo.

~~~jsx
function maisTres() {
  setCurtidas(curtidas + 1); // curtidas vale 0 aqui: pede 1
  setCurtidas(curtidas + 1); // curtidas ainda vale 0: pede 1
  setCurtidas(curtidas + 1); // pede 1 de novo
} // resultado: 1, e não 3
~~~

Quando o novo valor depende do anterior, use a **atualização funcional**: passe uma função que recebe o valor mais recente.

~~~jsx
function maisTres() {
  setCurtidas(c => c + 1);
  setCurtidas(c => c + 1);
  setCurtidas(c => c + 1);
} // resultado: 3
~~~

O React enfileira as funções e aplica uma após a outra. É um hábito seguro sempre que o próximo valor é calculado a partir do atual.

## Imutabilidade: objetos e arrays

Estado pode ser objeto ou array, mas **nunca o altere no lugar**. O React compara a referência antiga com a nova (‹Object.is›); se você muda o mesmo objeto, a referência é igual e a tela pode não atualizar. Sempre crie uma **cópia nova**:

~~~live react | arrays e objetos sem mutação
import { useState } from "react";

export default function App() {
  const [pessoa, setPessoa] = useState({ nome: "Ana", pontos: 0 });
  const [historico, setHistorico] = useState([]);

  function ganhar() {
    setPessoa(p => ({ ...p, pontos: p.pontos + 10 }));      // objeto novo
    setHistorico(h => [...h, "ganhou 10"]);                   // array novo
  }
  function desfazer() {
    setHistorico(h => h.slice(0, -1));                        // slice também cria array novo
  }

  return (
    <div>
      <p>{pessoa.nome}: {pessoa.pontos} pontos</p>
      <button onClick={ganhar}>+10</button>
      <button onClick={desfazer}>Remover último registro</button>
      <p>Registros: {historico.length}</p>
    </div>
  );
}
~~~

| quero... | evite (muta) | prefira (cria novo) |
|---|---|---|
| adicionar | ‹lista.push(x)› | ‹[...lista, x]› |
| remover | ‹lista.splice(i, 1)› | ‹lista.filter(item => item.id !== id)› |
| trocar um | ‹lista[i].feito = true› | ‹lista.map(item => item.id === id ? { ...item, feito: true } : item)› |
| mudar campo | ‹obj.nome = "B"› | ‹{ ...obj, nome: "B" }› |

## Estado é local e privado

Cada uso de um componente tem o **seu** estado. Dois ‹<Contador />› na mesma tela contam de forma independente. Se dois componentes precisam do mesmo dado, ele sobe para o pai comum (veremos em "elevar o estado").

>💡 Guarde no estado o **mínimo**. Se um valor pode ser calculado a partir de outro (total a partir dos itens, nome completo a partir de nome e sobrenome), calcule durante a renderização em vez de criar mais um estado.
`,
  lab: {
    tipo: "react",
    enun: R`Faça um placar com estado.

- Um ‹<p id="placar">› mostrando **Pontos: N** (começa em 0).
- Botão ‹#mais1› soma 1.
- Botão ‹#mais3› soma **3 de uma vez**. Ele deve chamar a função de atualização **três vezes** somando 1 em cada (pratique a atualização funcional: com ‹setPontos(pontos + 1)› três vezes, o resultado errado será só 1).
- Botão ‹#zerar› volta para 0.

Os botões já existem; falta ligar tudo.`,
    arquivos: { jsx: R`import { useState } from "react";

export default function App() {
  let pontos = 0; // TODO: isso precisa virar estado com useState

  function mais3() {
    // TODO: chame a função de atualização 3 vezes, somando 1 em cada
  }

  return (
    <div>
      <p id="placar">Pontos: {pontos}</p>
      <button id="mais1">+1</button>
      <button id="mais3" onClick={mais3}>+3</button>
      <button id="zerar">Zerar</button>
    </div>
  );
}` },
    sol: { jsx: R`import { useState } from "react";

export default function App() {
  const [pontos, setPontos] = useState(0);

  function mais3() {
    setPontos(p => p + 1);
    setPontos(p => p + 1);
    setPontos(p => p + 1);
  }

  return (
    <div>
      <p id="placar">Pontos: {pontos}</p>
      <button id="mais1" onClick={() => setPontos(p => p + 1)}>+1</button>
      <button id="mais3" onClick={mais3}>+3</button>
      <button id="zerar" onClick={() => setPontos(0)}>Zerar</button>
    </div>
  );
}` },
    dica: R`‹const [pontos, setPontos] = useState(0);› Para somar 1 a partir do valor mais recente: ‹setPontos(p => p + 1)›.`,
    testes: [
      { d: "começa em Pontos: 0", f: R`return t.text("#placar") === "Pontos: 0" || "Esperava 'Pontos: 0', achei '" + t.text("#placar") + "'"` },
      { d: "+1 soma um", f: R`await t.click("#mais1"); await t.click("#mais1"); return t.text("#placar") === "Pontos: 2" || "Depois de 2 cliques em +1: '" + t.text("#placar") + "'"` },
      { d: "+3 soma três (atualização funcional)", f: R`await t.click("#zerar"); await t.click("#mais3"); const s = t.text("#placar"); if (s === "Pontos: 1") return "Deu 1: você usou setPontos(pontos + 1)? Use setPontos(p => p + 1)"; return s === "Pontos: 3" || "Depois de zerar e clicar +3: '" + s + "'"` },
      { d: "zerar volta para 0", f: R`await t.click("#mais1"); await t.click("#zerar"); return t.text("#placar") === "Pontos: 0" || "Zerar deveria voltar para Pontos: 0"` },
      { d: "+3 chama a atualização 3 vezes", f: R`const partes = (t.src.jsx || "").split(/function\s+mais3/); const corpo = partes.length > 1 ? partes[1].split("return")[0] : ""; return (corpo.match(/setPontos\s*\(/g) || []).length >= 3 || "Dentro de mais3, chame setPontos três vezes (com p => p + 1)"` }
    ]
  },
  quiz: [
    { p: "Por que ‹let n = 0; ... onClick={() => n++}› não atualiza a tela?", o: ["Porque o React não sabe que n mudou e, a cada renderização, n volta a 0", "Porque let não funciona em React", "Porque precisa usar var", "Porque o onClick só aceita funções com nome"], c: 0, exp: "Só o set do estado avisa o React para renderizar de novo, e só o estado sobrevive entre renderizações." },
    { p: "Com ‹n = 5›, o que acontece com ‹setN(n + 1); setN(n + 1);›?", o: ["n vira 6", "n vira 7", "Dá erro", "n vira 5, porque o set só vale no próximo clique"], c: 0, exp: "Nas duas chamadas, n vale 5 (é a foto daquela renderização). Ambas pedem 6. Use ‹setN(x => x + 1)› para encadear." },
    { p: "Qual é o jeito certo de adicionar um item a um array no estado?", o: ["‹setLista([...lista, item])›", "‹lista.push(item); setLista(lista)›", "‹lista[lista.length] = item›", "‹setLista(lista.push(item))›"], c: 0, exp: "Crie sempre um array novo. Mutar o mesmo array mantém a referência e o React pode não perceber a mudança." }
  ],
  links: [
    { t: "react.dev: State: A Component's Memory", u: "https://react.dev/learn/state-a-components-memory" },
    { t: "react.dev: State as a Snapshot", u: "https://react.dev/learn/state-as-a-snapshot" },
    { t: "react.dev: Updating Arrays in State", u: "https://react.dev/learn/updating-arrays-in-state" },
    { t: "react.dev: Responding to Events", u: "https://react.dev/learn/responding-to-events" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "react-5",
  t: "Renderização condicional e listas com key",
  min: 35,
  body: R`
## Mostrar ou não mostrar

Como o componente é uma função, "mostrar algo só se..." é só JavaScript. Três formas, da mais geral para a mais curta:

~~~jsx
// 1) if antes do return (bom para casos inteiros diferentes)
function Painel({ carregando, erro, dados }) {
  if (carregando) return <p>Carregando…</p>;
  if (erro) return <p className="erro">{erro}</p>;
  return <Tabela dados={dados} />;
}

// 2) ternário: uma coisa OU outra
{logado ? <Perfil /> : <BotaoEntrar />}

// 3) &&: uma coisa OU nada
{naoLidas > 0 && <span className="badge">{naoLidas}</span>}
~~~

Lembre: ‹null›, ‹false› e ‹undefined› não aparecem. Um componente pode até devolver ‹null› para não mostrar nada.

>⏳ Antigamente, "esconder" era ‹$("#aviso").hide()› ou ‹style="display:none"› (o elemento continuava lá, só invisível). No React, quando a condição é falsa, o elemento simplesmente **não existe** no DOM. Se você quiser só esconder visualmente e manter o elemento, aí sim use CSS ou o atributo ‹hidden›.

## Listas: map

Para transformar um array de dados num array de elementos, use ‹map›:

~~~live react | adicione e remova itens
import { useState } from "react";

const INICIAIS = [
  { id: 1, texto: "Comprar café", feito: true },
  { id: 2, texto: "Estudar React", feito: false },
  { id: 3, texto: "Ligar para a Ana", feito: false },
];

export default function App() {
  const [tarefas, setTarefas] = useState(INICIAIS);
  const pendentes = tarefas.filter(t => !t.feito).length;

  function alternar(id) {
    setTarefas(ts => ts.map(t => t.id === id ? { ...t, feito: !t.feito } : t));
  }

  return (
    <div>
      <p>{pendentes === 0 ? "Tudo feito!" : pendentes + " pendente(s)"}</p>
      <ul>
        {tarefas.map(t => (
          <li key={t.id} onClick={() => alternar(t.id)} style={{ cursor: "pointer", textDecoration: t.feito ? "line-through" : "none" }}>
            {t.texto}
          </li>
        ))}
      </ul>
    </div>
  );
}
~~~

## A tal da key

Cada item de uma lista precisa de uma prop ‹key› **única entre os irmãos** e **estável**. É com ela que o React sabe qual item é qual entre uma renderização e outra: se você remove o segundo item, ele sabe que deve tirar *aquele* ‹<li>›, e não reaproveitar elementos de forma errada.

- **Use o id do dado** (do banco, ou gerado na criação com ‹crypto.randomUUID()›).
- **Evite o índice** (‹key={i}›) em listas que mudam de ordem, recebem inserções ou remoções. Se um item sai do meio, os índices "escorregam" e o React pode associar o estado de um item (um campo digitado, um checkbox) ao item errado.
- **Nunca** gere a key na hora da renderização (‹key={Math.random()}›): a cada renderização seria tudo "novo", e o React recriaria todos os elementos.

A key fica no elemento **de fora** do ‹map›. Se você extrair um componente ‹<Tarefa />›, a key vai nele, e não no ‹<li>› de dentro: ‹tarefas.map(t => <Tarefa key={t.id} tarefa={t} />)›.

>! Sem key, o React avisa no console ("Each child in a list should have a unique key prop") e a lista até funciona, mas você está sujeito a bugs estranhos de estado trocado. Trate o aviso como erro.

## Filtrar e ordenar: derive, não duplique

Um erro comum é criar um segundo estado com a "lista filtrada". Não precisa: guarde a lista original e o **critério** (o filtro), e calcule o resultado durante a renderização:

~~~jsx
const [filtro, setFiltro] = useState("todos");
const visiveis = filtro === "pendentes" ? tarefas.filter(t => !t.feito) : tarefas;
~~~

Assim nunca há duas versões da verdade para manter em sincronia. Em listas muito grandes, se o cálculo pesar, existe o ‹useMemo› (módulo 7), mas comece sempre pelo simples.

## Mensagem de lista vazia

Toda lista precisa de um "estado vazio" decente: "Nenhum resultado para esse filtro", "Você ainda não tem pedidos". É uma linha com ‹&&› ou ternário e faz muita diferença para quem usa.
`,
  lab: {
    tipo: "react",
    enun: R`Complete a lista de filmes. Os filmes ficam no **estado** (‹useState(FILMES)›), porque vão mudar.

1. Renderize cada filme como um ‹<li>› dentro de ‹<ul id="filmes">›, com ‹key={filme.id}›. Dentro do ‹<li>›: ‹<span className="titulo">› com o título e, **só se o filme ainda não foi visto**, um ‹<button className="marcar">Vi</button>›.
2. Clicar em **Vi** marca aquele filme como ‹visto: true› (sem mutar: use ‹map› e crie objetos novos).
3. O botão ‹#filtro› alterna entre mostrar **todos** e **só os não vistos**. O texto dele é ‹Só não vistos› quando mostra todos, e ‹Mostrar todos› quando está filtrando.
4. Quando a lista visível estiver vazia, mostre ‹<p id="vazio">Nada para ver aqui</p>› (e não mostre esse ‹<p>› quando houver filmes).`,
    arquivos: { jsx: R`import { useState } from "react";

const FILMES = [
  { id: 1, titulo: "Central do Brasil", visto: true },
  { id: 2, titulo: "Cidade de Deus", visto: false },
  { id: 3, titulo: "O Auto da Compadecida", visto: true },
  { id: 4, titulo: "Bacurau", visto: false },
];

export default function App() {
  // TODO: estado com os filmes e estado para saber se está filtrando
  // TODO: calcule a lista visível

  return (
    <div>
      <button id="filtro">Só não vistos</button>
      <ul id="filmes">
        {/* TODO: map com key */}
      </ul>
    </div>
  );
}` },
    sol: { jsx: R`import { useState } from "react";

const FILMES = [
  { id: 1, titulo: "Central do Brasil", visto: true },
  { id: 2, titulo: "Cidade de Deus", visto: false },
  { id: 3, titulo: "O Auto da Compadecida", visto: true },
  { id: 4, titulo: "Bacurau", visto: false },
];

export default function App() {
  const [filmes, setFilmes] = useState(FILMES);
  const [soNaoVistos, setSoNaoVistos] = useState(false);
  const visiveis = soNaoVistos ? filmes.filter(f => !f.visto) : filmes;

  function marcar(id) {
    setFilmes(fs => fs.map(f => f.id === id ? { ...f, visto: true } : f));
  }

  return (
    <div>
      <button id="filtro" onClick={() => setSoNaoVistos(v => !v)}>
        {soNaoVistos ? "Mostrar todos" : "Só não vistos"}
      </button>
      <ul id="filmes">
        {visiveis.map(f => (
          <li key={f.id}>
            <span className="titulo">{f.titulo}</span>{" "}
            {!f.visto && <button className="marcar" onClick={() => marcar(f.id)}>Vi</button>}
          </li>
        ))}
      </ul>
      {visiveis.length === 0 && <p id="vazio">Nada para ver aqui</p>}
    </div>
  );
}` },
    dica: R`Dois estados: ‹filmes› e ‹soNaoVistos›. A lista visível é calculada: ‹const visiveis = soNaoVistos ? filmes.filter(f => !f.visto) : filmes;›. Para marcar: ‹setFilmes(fs => fs.map(f => f.id === id ? { ...f, visto: true } : f))›.`,
    testes: [
      { d: "mostra os 4 filmes com o título em .titulo", f: R`const ts = t.$$("#filmes li .titulo").map(s => s.textContent.trim()); return ts.length === 4 || "Esperava 4 <li> com <span className=\"titulo\"> em #filmes, achei " + ts.length` },
      { d: "botão Vi só nos não vistos; sem #vazio", f: R`const n = t.$$("#filmes li button.marcar").length; if (n !== 2) return "Esperava 2 botões .marcar (só nos filmes não vistos), achei " + n; return !t.$("#vazio") || "Com filmes na tela, #vazio não deveria aparecer"` },
      { d: "filtro mostra só os não vistos", f: R`await t.click("#filtro"); const ts = t.$$("#filmes li .titulo").map(l => l.textContent.trim()); if (t.text("#filtro") !== "Mostrar todos") return "Filtrando, o botão deveria dizer 'Mostrar todos'"; return ts.join() === "Cidade de Deus,Bacurau" || "Filtrando, esperava Cidade de Deus e Bacurau; achei: " + ts.join(", ")` },
      { d: "marcar como visto tira do filtro e mostra o vazio", f: R`await t.click("#filmes li button.marcar"); if (t.$$("#filmes li").length !== 1) return "Depois de marcar um filme como visto (filtrando), deveria sobrar 1"; await t.click("#filmes li button.marcar"); return !!(await t.until(() => t.$("#vazio") && t.text("#vazio") === "Nada para ver aqui", 1000)) || "Sem filmes no filtro, mostre <p id=\"vazio\">Nada para ver aqui</p>"` },
      { d: "mostrar todos volta aos 4, todos vistos", f: R`await t.click("#filtro"); return (t.$$("#filmes li").length === 4 && t.$$("button.marcar").length === 0 && t.text("#filtro") === "Só não vistos") || "Mostrando todos, esperava 4 filmes, nenhum botão Vi e o texto 'Só não vistos'"` }
    ]
  },
  quiz: [
    { p: "Qual é a melhor key para itens vindos do banco de dados?", o: ["O índice do map", "Math.random()", "O nome do item", "O id do registro"], c: 3, exp: "A key deve ser única e estável. O id do dado é perfeito; o índice muda quando a lista muda, e Math.random muda a cada renderização." },
    { p: "Quando ‹logado› é false, o que ‹{logado && <Perfil />}› faz?", o: ["Renderiza o Perfil escondido com display:none", "Mostra a palavra false", "Não renderiza nada naquele lugar", "Mostra o Perfil desabilitado"], c: 2, exp: "false não é renderizado. O Perfil simplesmente não existe no DOM." },
    { p: "Você precisa mostrar uma lista filtrada por um campo de busca. O que guardar no estado?", o: ["A lista original e também a lista filtrada", "Só a lista filtrada", "Só a lista original, filtrando com um useEffect que altera o DOM", "O texto da busca; a lista filtrada é calculada na renderização"], c: 3, exp: "Guarde o mínimo e derive o resto. A lista filtrada é função da lista e do texto: calcule durante a renderização." }
  ],
  links: [
    { t: "react.dev: Conditional Rendering", u: "https://react.dev/learn/conditional-rendering" },
    { t: "react.dev: Rendering Lists", u: "https://react.dev/learn/rendering-lists" },
    { t: "react.dev: Choosing the State Structure", u: "https://react.dev/learn/choosing-the-state-structure" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "react-6",
  t: "Formulários controlados",
  min: 40,
  body: R`
## O campo e o estado andando juntos

Num formulário HTML comum, o valor digitado mora **dentro do input** (no DOM). Você lê na hora de enviar. No React, o padrão mais comum é o **componente controlado**: o valor mora no **estado**, o input só mostra esse valor, e cada tecla atualiza o estado.

~~~live react | digite e veja o estado em tempo real
import { useState } from "react";

export default function App() {
  const [nome, setNome] = useState("");
  return (
    <div>
      <label htmlFor="nome">Seu nome</label>{" "}
      <input id="nome" value={nome} onChange={e => setNome(e.target.value)} />
      <p>Olá, {nome || "visitante"}! ({nome.length} letras)</p>
      <button onClick={() => setNome("")}>Limpar</button>
    </div>
  );
}
~~~

Dois detalhes fazem o controle funcionar:

- ‹value={nome}›: o input mostra **exatamente** o que está no estado;
- ‹onChange={e => setNome(e.target.value)}›: cada digitação atualiza o estado.

O ‹onChange› do React dispara **a cada tecla** (como o evento ‹input› do DOM), e não só ao sair do campo.

>! Se você colocar ‹value› sem ‹onChange›, o campo fica "travado": o React sempre devolve o valor do estado, que nunca muda. O console avisa. Se quiser só um valor inicial, sem controlar, use ‹defaultValue›.

>⏳ No jQuery, validação ao vivo era ‹$("#email").on("keyup", ...)› lendo ‹.val()› e mexendo em classes de erro. No ASP.NET WebForms, havia o ViewState guardando o valor dos campos entre postbacks. Com campo controlado, o valor está sempre à mão no estado: dá para validar, formatar, habilitar botões e mostrar prévias sem consultar o DOM.

## Vários campos

Com vários campos, você pode ter um estado por campo, ou um objeto. Com objeto, use o atributo ‹name› para atualizar o campo certo:

~~~jsx
const [form, setForm] = useState({ nome: "", email: "" });

function mudar(e) {
  const { name, value } = e.target;
  setForm(f => ({ ...f, [name]: value }));
}

<input name="nome" value={form.nome} onChange={mudar} />
<input name="email" value={form.email} onChange={mudar} />
~~~

## Cada tipo de campo

| campo | lê/escreve | evento |
|---|---|---|
| texto, e-mail, número, textarea | ‹value› / ‹e.target.value› | ‹onChange› |
| checkbox | ‹checked› / ‹e.target.checked› | ‹onChange› |
| select | ‹value› no ‹<select>› / ‹e.target.value› | ‹onChange› |
| radio | ‹checked={cor === "azul"}› | ‹onChange› |

Note que no ‹<textarea>› e no ‹<select>› o React usa ‹value› em vez de colocar o texto dentro ou marcar ‹selected› na opção. Fica tudo uniforme.

Atenção: ‹e.target.value› é **sempre string**, mesmo num ‹type="number"›. Converta com ‹Number(...)› se for fazer conta.

## Enviando

Coloque os campos dentro de um ‹<form>› e trate ‹onSubmit›. Assim o Enter no campo também envia, o botão ‹type="submit"› funciona, e leitores de tela entendem que aquilo é um formulário. Chame ‹e.preventDefault()› para o navegador não recarregar a página:

~~~live react | formulário com validação simples
import { useState } from "react";

export default function App() {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(null);
  const valido = email.includes("@") && email.includes(".");

  function enviar(e) {
    e.preventDefault();
    setEnviado(email);
    setEmail("");
  }

  return (
    <form onSubmit={enviar}>
      <label htmlFor="em">E-mail para a newsletter</label><br />
      <input id="em" type="email" value={email} onChange={e => setEmail(e.target.value)} />
      <button type="submit" disabled={!valido}>Assinar</button>
      {email && !valido && <p style={{ color: "#b3261e" }}>Digite um e-mail completo.</p>}
      {enviado && <p>Pronto! Enviaremos para {enviado}.</p>}
    </form>
  );
}
~~~

>💡 Repare que ‹valido› não é estado: é calculado a partir de ‹email› em cada renderização. Mesmo princípio da aula de listas.

## E o React 19?

O React 19 trouxe as **Actions**: você pode passar uma função para ‹<form action={...}>› e receber um ‹FormData›, com estados de "enviando" automáticos (‹useActionState›). Isso brilha com Next.js e Server Actions, e você verá no módulo 7. Os campos controlados continuam úteis sempre que você precisa reagir **enquanto** a pessoa digita (validação ao vivo, máscaras, prévias, busca). Para formulários grandes, bibliotecas como **React Hook Form** com validação pelo **Zod** são o padrão do mercado.
`,
  lab: {
    tipo: "react",
    enun: R`Crie um formulário de cadastro controlado.

- ‹<form id="cadastro">› com dois campos controlados: ‹<input id="nome">› e ‹<input id="email">›.
- O botão ‹<button type="submit">Cadastrar</button>› fica **desabilitado** enquanto o nome tiver menos de 2 caracteres **ou** o e-mail não tiver ‹@›.
- Ao enviar: não recarregue a página (‹preventDefault›), mostre ‹<p id="ok">Obrigado, NOME!</p>› (com o nome digitado) e **limpe** os dois campos.`,
    arquivos: { jsx: R`import { useState } from "react";

export default function App() {
  // TODO: estados para nome e email

  function enviar(e) {
    // TODO
  }

  return (
    <form id="cadastro" onSubmit={enviar}>
      <label htmlFor="nome">Nome</label>
      <input id="nome" />
      <label htmlFor="email">E-mail</label>
      <input id="email" type="email" />
      <button type="submit">Cadastrar</button>
    </form>
  );
}` },
    sol: { jsx: R`import { useState } from "react";

export default function App() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [obrigado, setObrigado] = useState("");
  const valido = nome.trim().length >= 2 && email.includes("@");

  function enviar(e) {
    e.preventDefault();
    if (!valido) return;
    setObrigado(nome);
    setNome("");
    setEmail("");
  }

  return (
    <form id="cadastro" onSubmit={enviar}>
      <label htmlFor="nome">Nome</label>
      <input id="nome" value={nome} onChange={e => setNome(e.target.value)} />
      <label htmlFor="email">E-mail</label>
      <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
      <button type="submit" disabled={!valido}>Cadastrar</button>
      {obrigado && <p id="ok">Obrigado, {obrigado}!</p>}
    </form>
  );
}` },
    dica: R`Crie ‹const valido = nome.trim().length >= 2 && email.includes("@");› e use ‹disabled={!valido}›. Lembre de guardar o nome em outro estado antes de limpar o campo, para usar na mensagem.`,
    testes: [
      { d: "botão começa desabilitado", f: R`return t.$("button[type=submit]").disabled || "Com os campos vazios, o botão deveria estar desabilitado"` },
      { d: "campos controlados habilitam o botão", f: R`await t.type("#nome", "Ana"); await t.type("#email", "ana@exemplo.com"); return !t.$("button[type=submit]").disabled || "Com nome 'Ana' e e-mail válido, o botão deveria habilitar"` },
      { d: "e-mail sem @ desabilita", f: R`await t.type("#email", "ana.exemplo.com"); const d = t.$("button[type=submit]").disabled; await t.type("#email", "ana@exemplo.com"); return d || "Sem @ no e-mail, o botão deveria ficar desabilitado"` },
      { d: "enviar mostra Obrigado e limpa", f: R`await t.submit("#cadastro"); if (t.text("#ok") !== "Obrigado, Ana!") return "Depois de enviar, esperava 'Obrigado, Ana!' em #ok, achei '" + t.text("#ok") + "'"; return (t.$("#nome").value === "" && t.$("#email").value === "") || "Depois de enviar, os campos deveriam ficar vazios"` }
    ]
  },
  quiz: [
    { p: "O que caracteriza um input **controlado**?", o: ["Ter o atributo required", "Estar dentro de um form", "Ter value vindo do estado e onChange atualizando esse estado", "Ter um ref ligado com useRef"], c: 2, exp: "Controlado = o estado do React é a fonte da verdade do valor, e o onChange mantém o estado atualizado." },
    { p: "Qual o efeito de ‹<input value={nome} />› sem onChange?", o: ["Funciona normalmente", "O React ignora o value", "O campo fica travado, sempre mostrando o valor do estado", "O campo fica vazio"], c: 2, exp: "O React força o valor do estado; como nada o altera, o que você digita é desfeito. Use defaultValue para valor inicial não controlado." },
    { p: "Por que usar ‹<form onSubmit>› em vez de só ‹onClick› no botão?", o: ["Por nenhum motivo, é igual", "Porque onClick não existe em botões", "Porque onSubmit valida o formulário no servidor automaticamente", "Enter nos campos envia, o botão submit funciona naturalmente e a semântica fica correta para acessibilidade"], c: 3, exp: "O form dá de graça o envio com Enter, a semântica e a integração com tecnologias assistivas. Lembre do e.preventDefault()." }
  ],
  links: [
    { t: "react.dev: <input>", u: "https://react.dev/reference/react-dom/components/input" },
    { t: "react.dev: Reacting to Input with State", u: "https://react.dev/learn/reacting-to-input-with-state" },
    { t: "MDN: elemento form", u: "https://developer.mozilla.org/pt-BR/docs/Web/HTML/Element/form" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "react-7",
  t: "Elevar o estado e Pensando em React",
  min: 45,
  body: R`
## Quando dois componentes precisam do mesmo dado

Imagine uma tela com uma barra de busca e uma tabela de produtos. O texto digitado vive na barra, mas quem precisa dele para filtrar é a tabela. Irmãos não conversam diretamente no React. A solução é **elevar o estado** (*lifting state up*): mover o estado para o **pai comum mais próximo** e distribuí-lo para baixo por props.

~~~txt | o dado desce, o aviso sobe
App  (dono do estado: texto)
├── BarraDeBusca   recebe: texto, onTextoChange
└── TabelaDeProdutos   recebe: texto
~~~

- A ‹BarraDeBusca› **mostra** ‹texto› e, quando a pessoa digita, **chama** ‹onTextoChange(novoTexto)›.
- O ‹App› atualiza o estado; o React renderiza de novo; a ‹TabelaDeProdutos› recebe o texto novo e filtra.

Isso é o **fluxo de dados de cima para baixo**. Toda mudança tem um dono claro, e você sempre sabe onde procurar.

>⏳ No jQuery, a barra de busca faria ‹$("#tabela tr").each(...)› escondendo linhas, acoplando os dois pedaços pelo DOM. No AngularJS 1.x, um ‹$scope› compartilhado e o two-way binding deixavam qualquer um mudar qualquer coisa, e um bug virava uma caça ao culpado. Com o estado no pai e props descendo, o caminho do dado é visível no código.

## Pensando em React: o método em 5 passos

A documentação oficial do React tem um texto clássico, **Thinking in React**, que é o melhor roteiro para começar qualquer tela. Resumido:

1. **Quebre a tela em componentes.** Pegue o desenho (ou um print) e circule cada pedaço. Um componente deve fazer **uma coisa**. Se ele cresce demais, divida. Muitas vezes a hierarquia de componentes espelha a estrutura dos dados.
2. **Faça uma versão estática.** Só props, sem estado nenhum. Componentes que recebem dados e desenham. É mais fácil digitar primeiro e pensar depois.
3. **Ache o estado mínimo.** Pergunte de cada dado: ele muda com o tempo? Vem do pai por props? Dá para calcular a partir de outra coisa? Se a resposta for "não muda", "vem do pai" ou "dá para calcular", **não** é estado.
4. **Decida onde o estado mora.** Ache todos os componentes que usam aquele dado, e coloque o estado no pai comum mais próximo deles.
5. **Adicione o fluxo inverso.** Passe funções (‹onAlgumaCoisa›) para os filhos atualizarem o estado do pai.

Para a tela de produtos com busca e checkbox "só em estoque":

| dado | é estado? |
|---|---|
| lista original de produtos | não: vem de props (ou da API) |
| texto da busca | **sim**: muda e não dá para calcular |
| checkbox "só em estoque" | **sim** |
| lista filtrada | não: calcula a partir dos três acima |

~~~live react | estado no pai, filhos sem estado
import { useState } from "react";

const PRODUTOS = [
  { id: 1, nome: "Maçã", preco: 2, estoque: true },
  { id: 2, nome: "Manga", preco: 4, estoque: false },
  { id: 3, nome: "Banana", preco: 1, estoque: true },
];

function Busca({ texto, onTexto }) {
  return <input placeholder="Buscar…" value={texto} onChange={e => onTexto(e.target.value)} />;
}

function Lista({ itens }) {
  if (itens.length === 0) return <p>Nada encontrado.</p>;
  return <ul>{itens.map(p => <li key={p.id}>{p.nome}: R$ {p.preco}</li>)}</ul>;
}

export default function App() {
  const [texto, setTexto] = useState("");
  const visiveis = PRODUTOS.filter(p => p.nome.toLowerCase().includes(texto.toLowerCase()));
  return (
    <div>
      <Busca texto={texto} onTexto={setTexto} />
      <p>{visiveis.length} produto(s)</p>
      <Lista itens={visiveis} />
    </div>
  );
}
~~~

Repare que ‹Busca› e ‹Lista› não têm estado. São componentes "burros" (ou de apresentação): fáceis de testar e de reaproveitar. Só o ‹App› sabe das regras.

## Estado perto de quem usa

Elevar não quer dizer "jogar tudo no topo". Se só um componente usa um dado (um menu aberto/fechado, o texto de um campo que ninguém mais lê), deixe o estado **nele**. Suba apenas até o pai comum de quem realmente precisa. Estado alto demais faz muita coisa renderizar à toa e transforma o componente raiz num depósito.

Quando um dado é necessário em muitos lugares distantes (usuário logado, tema, idioma), passar props por dez níveis vira o chamado *prop drilling*. Para isso existe o **Context** e as bibliotecas de estado global, que você verá no módulo 7.

>💡 Componentes de apresentação recebem tudo por props; componentes "contêiner" guardam o estado e as regras. Não é uma regra rígida, mas pensar assim ajuda a decidir onde cada coisa mora.

## Checklist para a sua próxima tela

- [ ] desenhei a hierarquia de componentes
- [ ] fiz a versão estática só com props
- [ ] listei o estado mínimo (e descartei o que é derivado)
- [ ] coloquei cada estado no pai comum mais próximo
- [ ] passei funções ‹on...› para os filhos avisarem mudanças
`,
  lab: {
    tipo: "react",
    enun: R`Monte a tabela filtrável de produtos com o estado **no App**.

Já existem ‹PRODUTOS›, o componente ‹BarraDeBusca› e o ‹TabelaDeProdutos›, mas nada está ligado.

1. No ‹App›, crie o estado do **texto da busca** e do checkbox **só em estoque**.
2. ‹BarraDeBusca› deve receber esses valores e funções para alterá-los (o ‹<input id="busca">› e o ‹<input id="estoque" type="checkbox">› devem ser controlados).
3. ‹TabelaDeProdutos› recebe a lista **já filtrada** e mostra um ‹<tr>› por produto no ‹<tbody>›.
4. Filtro: o nome contém o texto (sem diferenciar maiúsculas); se "só em estoque" estiver marcado, mostre apenas ‹estoque: true›.`,
    arquivos: { jsx: R`import { useState } from "react";

const PRODUTOS = [
  { id: 1, nome: "Maçã", categoria: "Frutas", estoque: true },
  { id: 2, nome: "Manga", categoria: "Frutas", estoque: false },
  { id: 3, nome: "Mamão", categoria: "Frutas", estoque: true },
  { id: 4, nome: "Alface", categoria: "Verduras", estoque: true },
  { id: 5, nome: "Abóbora", categoria: "Verduras", estoque: false },
];

function BarraDeBusca() {
  // TODO: receba props e controle os dois campos
  return (
    <div>
      <input id="busca" placeholder="Buscar…" />
      <label>
        <input id="estoque" type="checkbox" /> Só em estoque
      </label>
    </div>
  );
}

function TabelaDeProdutos({ produtos }) {
  return (
    <table>
      <thead><tr><th>Nome</th><th>Categoria</th></tr></thead>
      <tbody>
        {produtos.map(p => (
          <tr key={p.id}><td>{p.nome}</td><td>{p.categoria}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

export default function App() {
  // TODO: estados aqui e filtro calculado
  return (
    <div>
      <BarraDeBusca />
      <TabelaDeProdutos produtos={PRODUTOS} />
    </div>
  );
}` },
    sol: { jsx: R`import { useState } from "react";

const PRODUTOS = [
  { id: 1, nome: "Maçã", categoria: "Frutas", estoque: true },
  { id: 2, nome: "Manga", categoria: "Frutas", estoque: false },
  { id: 3, nome: "Mamão", categoria: "Frutas", estoque: true },
  { id: 4, nome: "Alface", categoria: "Verduras", estoque: true },
  { id: 5, nome: "Abóbora", categoria: "Verduras", estoque: false },
];

function BarraDeBusca({ texto, onTexto, soEstoque, onSoEstoque }) {
  return (
    <div>
      <input id="busca" placeholder="Buscar…" value={texto} onChange={e => onTexto(e.target.value)} />
      <label>
        <input id="estoque" type="checkbox" checked={soEstoque} onChange={e => onSoEstoque(e.target.checked)} /> Só em estoque
      </label>
    </div>
  );
}

function TabelaDeProdutos({ produtos }) {
  return (
    <table>
      <thead><tr><th>Nome</th><th>Categoria</th></tr></thead>
      <tbody>
        {produtos.map(p => (
          <tr key={p.id}><td>{p.nome}</td><td>{p.categoria}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

export default function App() {
  const [texto, setTexto] = useState("");
  const [soEstoque, setSoEstoque] = useState(false);
  const filtrados = PRODUTOS.filter(p =>
    p.nome.toLowerCase().includes(texto.toLowerCase()) && (!soEstoque || p.estoque)
  );
  return (
    <div>
      <BarraDeBusca texto={texto} onTexto={setTexto} soEstoque={soEstoque} onSoEstoque={setSoEstoque} />
      <TabelaDeProdutos produtos={filtrados} />
    </div>
  );
}` },
    dica: R`No App: ‹const filtrados = PRODUTOS.filter(p => p.nome.toLowerCase().includes(texto.toLowerCase()) && (!soEstoque || p.estoque));›. No checkbox, use ‹checked› e ‹e.target.checked›.`,
    testes: [
      { d: "mostra os 5 produtos no início", f: R`const n = t.$$("tbody tr").length; return n === 5 || "Esperava 5 linhas, achei " + n` },
      { d: "busca 'ma' filtra (sem diferenciar maiúsculas)", f: R`await t.type("#busca", "MA"); const nomes = t.$$("tbody tr td:first-child").map(td => td.textContent.trim()); return nomes.join() === "Maçã,Manga,Mamão" || "Buscando 'MA', esperava Maçã, Manga, Mamão; achei: " + nomes.join(", ")` },
      { d: "checkbox controla 'só em estoque'", f: R`await t.click("#estoque"); if (!t.$("#estoque").checked) return "O checkbox deveria ficar marcado depois do clique (é controlado?)"; const nomes = t.$$("tbody tr td:first-child").map(td => td.textContent.trim()); return nomes.join() === "Maçã,Mamão" || "Com 'MA' e só em estoque, esperava Maçã e Mamão; achei: " + nomes.join(", ")` },
      { d: "limpar a busca mantém o filtro de estoque", f: R`await t.type("#busca", ""); const n = t.$$("tbody tr").length; return n === 3 || "Só em estoque e sem texto: esperava 3 produtos, achei " + n` }
    ]
  },
  quiz: [
    { p: "Dois componentes irmãos precisam do mesmo dado. Onde o estado deve ficar?", o: ["Duplicado em cada um, sincronizado com efeitos", "No pai comum mais próximo, descendo por props", "Numa variável global do window", "No componente que renderizar primeiro"], c: 1, exp: "Elevar o estado: o pai comum é o dono, os filhos recebem por props e avisam mudanças chamando funções." },
    { p: "No passo 3 do Thinking in React, qual destes NÃO é estado?", o: ["O texto digitado na busca", "Se o menu está aberto", "A lista de itens que veio da API", "O total do carrinho, que dá para calcular a partir dos itens"], c: 3, exp: "Se dá para calcular a partir de outros dados, não é estado. Calcule durante a renderização." },
    { p: "Qual é o primeiro passo recomendado para construir uma tela nova em React?", o: ["Criar todos os estados", "Instalar uma biblioteca de estado global", "Quebrar a tela em uma hierarquia de componentes", "Escrever o CSS da tela inteira"], c: 2, exp: "Primeiro a hierarquia de componentes, depois a versão estática, só então o estado mínimo e onde ele mora." }
  ],
  links: [
    { t: "react.dev: Thinking in React", u: "https://react.dev/learn/thinking-in-react" },
    { t: "react.dev: Sharing State Between Components", u: "https://react.dev/learn/sharing-state-between-components" }
  ]
}

  ]
});
}
