{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];
const BT = "`";   /* crase, para exemplos de template literal */
const D = "${";   /* abre interpolação literal dentro de exemplos */
M.push({
  id: "js",
  n: 3,
  t: "JavaScript moderno (ES2015 → 2025)",
  zona: "js",
  fase: 1,
  resumo: "O JavaScript que se escreve hoje: const/let, arrow functions, desestruturação, métodos de array, classes, módulos, async/await e DOM sem jQuery.",
  aulas: [

/* ------------------------------------------------------------------ */
{
  id: "js-1",
  t: "Do var ao const: a sintaxe que mudou tudo",
  min: 30,
  body: R`
Se a última vez que você escreveu JavaScript foi com jQuery, ‹var› e ‹function() {}› em todo lugar, a boa notícia é que a linguagem ficou **muito** mais agradável. Em 2015 saiu o ES2015 (também chamado ES6), a maior atualização da história do JavaScript, e desde então sai uma versão nova por ano (ES2016, ES2017… ES2025). Os navegadores atuais suportam tudo isso sem precisar de nenhuma ferramenta.

Nesta aula vamos ver as três mudanças que você vai encontrar em **qualquer** código moderno: ‹const›/‹let›, arrow functions e template literals.

## const e let: adeus, var

O ‹var› tinha dois problemas sérios:

1. **Escopo de função, não de bloco.** Uma variável criada dentro de um ‹if› ou de um ‹for› "vazava" para a função inteira.
2. **Hoisting confuso.** A declaração era "içada" para o topo da função; você podia usar a variável antes da linha em que ela foi declarada e receber ‹undefined› em silêncio, sem erro.

Hoje usamos:

- ‹const›: para valores que **não serão reatribuídos**. É o padrão; use sempre que puder.
- ‹let›: quando você realmente precisa reatribuir (um contador, um acumulador).
- ‹var›: nunca mais em código novo.

>⏳ Antes, o clássico bug do laço: ‹for (var i = 0; i < 3; i++) { setTimeout(function () { console.log(i) }, 0) }› imprimia 3, 3, 3, porque só existia **um** ‹i› para a função inteira. A gambiarra era uma IIFE (função que se executa na hora) para "prender" o valor. Com ‹let›, cada volta do laço ganha o seu próprio ‹i› e o código imprime 0, 1, 2.

~~~live js | var × let no laço
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log("var:", i), 0);
}
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log("let:", j), 0);
}
~~~

>! ‹const› impede **reatribuir** a variável, não impede **mudar o conteúdo** de um objeto ou array. ‹const lista = []; lista.push(1)› funciona. O que dá erro é ‹lista = [2]›.

Com ‹let› e ‹const› existe a "zona morta temporal" (TDZ): usar a variável antes da linha da declaração gera um erro claro (‹ReferenceError›), em vez do ‹undefined› silencioso do ‹var›. Isso é bom: o erro aparece onde está o problema.

## Arrow functions

A arrow function (função seta) é uma forma curta de escrever funções:

~~~js | antes (ES5)
var dobrar = function (x) {
  return x * 2;
};
var nomes = usuarios.map(function (u) { return u.nome; });
~~~

~~~js | hoje
const dobrar = (x) => x * 2;
const nomes = usuarios.map((u) => u.nome);
~~~

Regras rápidas:

- Um parâmetro: os parênteses são opcionais (‹x => x * 2›). Zero ou vários: obrigatórios (‹() => 42›, ‹(a, b) => a + b›).
- Corpo de **uma expressão**: o resultado é retornado automaticamente, sem ‹return›.
- Corpo com **chaves**: precisa de ‹return› explícito.
- Para retornar um objeto direto, envolva em parênteses: ‹() => ({ ok: true })›.

A diferença mais importante: arrow functions **não têm o próprio ‹this›**. Elas usam o ‹this› de onde foram escritas.

>⏳ No jQuery era comum ver ‹var self = this;› (ou ‹var that = this›) antes de um callback, porque dentro do ‹function› o ‹this› mudava. Também existia o ‹.bind(this)›. Com arrow function isso desaparece: o ‹this› de fora continua valendo dentro dela.

Use arrow functions para callbacks e funções pequenas. Para funções "principais" de um arquivo, tanto ‹function nome() {}› quanto ‹const nome = () => {}› são aceitos; muitos times preferem ‹function› pela clareza e porque ela pode ser chamada antes da linha onde foi declarada.

## Template literals

Strings com **crase** permitem interpolar valores com ‹${D}…}› e quebrar linhas sem truque nenhum:

~~~live js | template literals
const nome = "Ana";
const itens = 3;
const total = 59.9;

// antes: concatenação com +
console.log("Olá, " + nome + "! Você tem " + itens + " itens.");

// hoje: template literal
console.log(${BT}Olá, ${D}nome}! Você tem ${D}itens} itens.${BT});
console.log(${BT}Total: R$ ${D}total.toFixed(2)}${BT});

const html = ${BT}
<li class="item">
  ${D}nome.toUpperCase()}
</li>${BT};
console.log(html);
~~~

Dentro de ‹${D}…}› vale qualquer expressão: contas, chamadas de função, operador ternário. Template literals são a base de muitas bibliotecas (por exemplo, consultas SQL e CSS-in-JS usam "tagged templates", funções que recebem o template em pedaços).

>! Montar HTML com template literal e jogar em ‹innerHTML› com dados vindos do usuário abre brecha para XSS (injeção de script). Na aula de DOM você verá a forma segura (‹textContent› e ‹createElement›). No React, isso é tratado para você.

## Ponto e vírgula, aspas e estilo

O JavaScript insere ponto e vírgula automaticamente na maioria dos casos, e há times que escrevem com e times que escrevem sem. Não perca tempo com isso: um formatador (Prettier ou Biome, que você verá no módulo de ferramentas) decide por você e padroniza o código do time inteiro.

>💡 Regra prática para começar: ‹const› em tudo; troque para ‹let› só quando o editor reclamar que você reatribuiu. Arrow functions em callbacks. Crase sempre que houver variável no meio do texto.
`,
  lab: {
    tipo: "js",
    enun: R`Modernize a função ‹saudacao(nome, hora)›. Ela deve:

- retornar **"Bom dia, NOME!"** se ‹hora› for menor que 12;
- **"Boa tarde, NOME!"** se for de 12 a 17;
- **"Boa noite, NOME!"** a partir de 18.

Também crie a arrow function ‹iniciais› (com ‹const›) que recebe um nome completo e retorna as iniciais em maiúsculas: ‹iniciais("ana maria souza")› retorna ‹"AMS"›.

Regras: **não use ‹var›**. Use template literal (crase) na ‹saudacao›.`,
    arquivos: { js: R`// Código "de 2012" para modernizar
var saudacao = function (nome, hora) {
  var periodo;
  if (hora < 12) {
    periodo = "Bom dia";
  }
  // TODO: tratar tarde e noite, usar const/let e template literal
  return periodo + ", " + nome + "!";
};

// TODO: const iniciais = (nomeCompleto) => ...
` },
    sol: { js: R`function saudacao(nome, hora) {
  let periodo = "Boa noite";
  if (hora < 12) periodo = "Bom dia";
  else if (hora < 18) periodo = "Boa tarde";
  return ${BT}${D}periodo}, ${D}nome}!${BT};
}

const iniciais = (nomeCompleto) =>
  nomeCompleto
    .split(" ")
    .filter((p) => p)
    .map((p) => p[0].toUpperCase())
    .join("");

console.log(saudacao("Ana", 9), iniciais("ana maria souza"));
` },
    dica: R`Use ‹let periodo = "Boa noite"› e troque o valor com ‹if / else if›. No final: ‹return› com crase e ‹${D}periodo}›. Para as iniciais: ‹split(" ")› gera um array de palavras; ‹map(p => p[0].toUpperCase())› pega a primeira letra; ‹join("")› junta tudo.`,
    testes: [
      { d: "‹saudacao(\"Ana\", 9)› retorna \"Bom dia, Ana!\"", f: R`const r = saudacao("Ana", 9); return r === "Bom dia, Ana!" || "Recebi: " + r;` },
      { d: "tarde (14h) e noite (20h)", f: R`const a = saudacao("Bia", 14), b = saudacao("Caio", 20); return (a === "Boa tarde, Bia!" && b === "Boa noite, Caio!") || ("Recebi: " + a + " / " + b);` },
      { d: "‹iniciais(\"ana maria souza\")› retorna \"AMS\"", f: R`if (typeof iniciais !== "function") return "Não encontrei a função iniciais"; const r = iniciais("ana maria souza"); return r === "AMS" || "Recebi: " + r;` },
      { d: "não usa ‹var› e usa template literal", f: R`const s = t.src.js.replace(/\/\/.*$/gm, ""); if (/\bvar\s/.test(s)) return "Ainda tem var no código"; return s.includes("${BT}") || "Use template literal (crase) na saudacao";` }
    ]
  },
  quiz: [
    { p: "O que acontece com ‹const lista = [1]; lista.push(2);›?", o: ["Erro: const não pode mudar", "Cria uma nova constante", "Funciona: lista vira [1, 2]", "Erro só se a lista tiver mais de um item"], c: 2, exp: "‹const› impede **reatribuir** a variável (‹lista = ...›), mas o conteúdo do array ou objeto pode ser alterado." },
    { p: "Qual arrow function retorna um objeto ‹{ ok: true }›?", o: ["‹() => { ok: true }›", "‹() => ({ ok: true })›", "‹=> { return ok }›", "‹() => return { ok: true }›"], c: 1, exp: "Sem parênteses, as chaves viram o corpo da função (e ‹ok:› vira um rótulo). Envolver em parênteses diz que é uma expressão de objeto." },
    { p: "Por que o laço com ‹var› e ‹setTimeout› imprime 3, 3, 3?", o: ["Porque setTimeout é lento", "Porque arrow functions não enxergam var", "Porque var tem escopo de função: existe um único i compartilhado", "Porque o setTimeout roda antes do laço começar"], c: 2, exp: "Com ‹var› há um único ‹i› para todas as voltas; quando os callbacks rodam, o laço já terminou e ‹i› vale 3. Com ‹let›, cada volta tem o seu ‹i›." }
  ],
  links: [
    { t: "MDN: let", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/let" },
    { t: "MDN: const", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/const" },
    { t: "MDN: Arrow functions", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Functions/Arrow_functions" },
    { t: "MDN: Template literals", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Template_literals" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "js-2",
  t: "Desestruturação, spread, padrões, ?. e ??",
  min: 35,
  body: R`
Código moderno (e principalmente código React) é cheio de chaves e reticências: ‹const { nome, idade } = usuario›, ‹{ ...config, tema: "escuro" }›, ‹usuario?.endereco?.cidade ?? "—"›. Parece hieróglifo no começo, mas são só **atalhos** para coisas que você já fazia à mão.

## Desestruturação

Tirar valores de objetos e arrays direto para variáveis:

~~~js | antes
var nome = usuario.nome;
var idade = usuario.idade;
var primeiro = lista[0];
var segundo = lista[1];
~~~

~~~js | hoje
const { nome, idade } = usuario;
const [primeiro, segundo] = lista;
~~~

Variações úteis:

- **Renomear**: ‹const { nome: nomeCliente } = usuario›.
- **Valor padrão**: ‹const { pais = "Brasil" } = usuario› (usado quando a propriedade é ‹undefined›).
- **Aninhado**: ‹const { endereco: { cidade } } = usuario›.
- **Em parâmetros de função**: ‹function Cartao({ titulo, descricao }) { … }›. É exatamente assim que componentes React recebem props.
- **Trocar valores**: ‹[a, b] = [b, a]›.

## Spread e rest: as reticências

As mesmas ‹...› fazem duas coisas opostas, dependendo de onde aparecem:

- **Spread** (espalhar): abre um array ou objeto dentro de outro. ‹[...a, ...b]› junta arrays; ‹{ ...padrao, ...escolhas }› mescla objetos (quem vem **depois** vence).
- **Rest** (o resto): junta "o que sobrou" numa variável. ‹const { senha, ...publico } = usuario› separa a senha do resto; ‹function soma(...numeros)› recebe quantos argumentos vierem, como array.

>⏳ Antes: ‹$.extend({}, padrao, opcoes)› no jQuery, ‹Object.assign›, ‹Array.prototype.slice.call(arguments)› para pegar argumentos variáveis, ‹a.concat(b)› para juntar arrays. Hoje, ‹...› resolve tudo isso com uma sintaxe só.

~~~live js | desestruturação, spread e rest
const usuario = { id: 7, nome: "Ana", senha: "123", endereco: { cidade: "Volta Redonda" } };

const { nome, endereco: { cidade }, pais = "Brasil" } = usuario;
console.log(nome, cidade, pais);

// rest: tira a senha, fica com o resto
const { senha, ...publico } = usuario;
console.log(publico);

// spread: cópia com alteração (o original não muda)
const atualizado = { ...usuario, nome: "Ana Souza" };
console.log(usuario.nome, "→", atualizado.nome);

const soma = (...nums) => nums.reduce((a, b) => a + b, 0);
console.log(soma(1, 2, 3, 4));
~~~

>! O spread faz uma cópia **rasa**: objetos aninhados continuam compartilhados. Em ‹atualizado.endereco === usuario.endereco› o resultado é ‹true›. Para cópia profunda existe ‹structuredClone›, que você verá na próxima aula.

## Parâmetros com valor padrão

~~~js | antes
function paginar(pagina, tamanho) {
  pagina = pagina || 1;      // bug: se pagina for 0, vira 1!
  tamanho = tamanho || 20;
}
~~~

~~~js | hoje
function paginar(pagina = 1, tamanho = 20) { /* ... */ }
function buscar({ termo = "", limite = 10 } = {}) { /* ... */ }
~~~

O segundo exemplo combina desestruturação e padrões: a função recebe um objeto de opções, e o ‹= {}› no final permite chamar ‹buscar()› sem argumento nenhum.

## Optional chaining (?.) e nullish coalescing (??)

Dois operadores que acabaram com cadeias de ‹&&›:

- ‹a?.b›: se ‹a› for ‹null› ou ‹undefined›, o resultado é ‹undefined› em vez de erro. Funciona com chamadas (‹obj.metodo?.()›) e índices (‹lista?.[0]›).
- ‹a ?? b›: usa ‹b› **só** se ‹a› for ‹null› ou ‹undefined›. Diferente de ‹||›, que também troca ‹0›, ‹""› e ‹false›.

~~~live js | ?. e ??
const pedido = { cliente: { nome: "Bia" }, desconto: 0, obs: "" };

// antes: pedido && pedido.cliente && pedido.cliente.endereco && pedido.cliente.endereco.cep
console.log(pedido.cliente?.endereco?.cep);        // undefined, sem erro

console.log(pedido.desconto || 10);  // 10 (errado! o desconto era 0)
console.log(pedido.desconto ?? 10);  // 0  (certo)
console.log(pedido.obs ?? "sem observação");   // "" (vazio é um valor)
console.log(pedido.obs || "sem observação");   // troca o vazio

// atribuição curta: só preenche se estiver null/undefined
pedido.frete ??= 15;
console.log(pedido.frete);
~~~

>💡 Use ‹??› para "valor padrão" e ‹||› só quando quiser tratar ‹0›, ‹""› e ‹false› como "vazio". Na dúvida, ‹??›.

## Atalhos de objeto

Mais dois que você vai ver o tempo todo:

- **Propriedade abreviada**: se a variável tem o mesmo nome da chave, ‹{ nome, idade }› equivale a ‹{ nome: nome, idade: idade }›.
- **Chave calculada**: ‹{ [campo]: valor }› usa o valor da variável ‹campo› como nome da chave. Muito usado em formulários: ‹setDados({ ...dados, [e.target.name]: e.target.value })›.
`,
  lab: {
    tipo: "js",
    enun: R`Implemente duas funções:

1. ‹mesclarConfig(padrao, escolhas)›: retorna um **novo** objeto com tudo de ‹padrao› sobrescrito pelo que veio em ‹escolhas›. Não pode alterar ‹padrao›. Se ‹escolhas› não for passado, retorna uma cópia de ‹padrao›.
2. ‹resumo(pedido)›: recebe um objeto como ‹{ id: 1, cliente: { nome: "Ana" }, desconto: 0 }› e retorna a string **"Pedido 1 de Ana (desconto 0)"**.
   - se não houver ‹cliente› ou ‹cliente.nome›, use **"cliente anônimo"**;
   - se ‹desconto› for ‹null›/‹undefined›, use **5**. Atenção: desconto ‹0› é válido e deve aparecer como 0.

Use desestruturação, spread, ‹?.› e ‹??›.`,
    arquivos: { js: R`function mesclarConfig(padrao, escolhas) {
  // TODO: usar spread, sem alterar "padrao"
  return Object.assign(padrao, escolhas);
}

function resumo(pedido) {
  // TODO: desestruturar, usar ?. e ??
  return "Pedido " + pedido.id + " de " + pedido.cliente.nome + " (desconto " + (pedido.desconto || 5) + ")";
}
` },
    sol: { js: R`function mesclarConfig(padrao, escolhas = {}) {
  return { ...padrao, ...escolhas };
}

function resumo(pedido) {
  const { id, cliente, desconto } = pedido;
  const nome = cliente?.nome ?? "cliente anônimo";
  return "Pedido " + id + " de " + nome + " (desconto " + (desconto ?? 5) + ")";
}

console.log(resumo({ id: 1, cliente: { nome: "Ana" }, desconto: 0 }));
` },
    dica: R`‹return { ...padrao, ...escolhas }› já resolve a primeira (spread de ‹undefined› dentro de objeto não dá erro, mas um padrão ‹escolhas = {}› deixa a intenção clara). Na segunda: ‹const { id, cliente, desconto } = pedido›, depois ‹cliente?.nome ?? "cliente anônimo"› e ‹desconto ?? 5›.`,
    testes: [
      { d: "mesclarConfig sobrescreve e mantém o resto", f: R`const r = mesclarConfig({ tema: "claro", fonte: 16 }, { tema: "escuro" }); return (r.tema === "escuro" && r.fonte === 16) || "Recebi: " + JSON.stringify(r);` },
      { d: "mesclarConfig não altera o objeto padrão", f: R`const p = { tema: "claro" }; const r = mesclarConfig(p, { tema: "escuro" }); if (p.tema !== "claro") return "O objeto padrao foi alterado"; return r !== p || "Retorne um objeto novo";` },
      { d: "resumo com desconto 0", f: R`const r = resumo({ id: 1, cliente: { nome: "Ana" }, desconto: 0 }); return r === "Pedido 1 de Ana (desconto 0)" || "Recebi: " + r;` },
      { d: "resumo sem cliente e sem desconto", f: R`const r = resumo({ id: 2 }); return r === "Pedido 2 de cliente anônimo (desconto 5)" || "Recebi: " + r;` }
    ]
  },
  quiz: [
    { p: "Quanto vale ‹0 || 10› e ‹0 ?? 10›?", o: ["10 e 10", "10 e 0", "0 e 0", "0 e 10"], c: 1, exp: "‹||› troca qualquer valor \"falso\" (0, \"\", false, null, undefined). ‹??› só troca ‹null› e ‹undefined›, então ‹0 ?? 10› é 0." },
    { p: "Em ‹const { senha, ...resto } = usuario›, o que é ‹resto›?", o: ["Um objeto com todas as propriedades menos senha", "Um array com os valores", "Uma cópia completa de usuario", "O valor da propriedade senha"], c: 0, exp: "É o **rest** em desestruturação de objeto: junta num objeto novo as propriedades que não foram desestruturadas por nome." },
    { p: "Em ‹{ ...a, ...b }›, se ambos têm a chave ‹cor›, qual valor fica?", o: ["O de b", "O de a", "Dá erro de chave duplicada", "Os dois, num array"], c: 0, exp: "As propriedades são copiadas na ordem: a última a escrever ‹cor› (a de ‹b›) vence. Por isso o padrão vem primeiro e as escolhas depois." }
  ],
  links: [
    { t: "MDN: Atribuição via desestruturação", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment" },
    { t: "MDN: Sintaxe de espalhamento (spread)", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Spread_syntax" },
    { t: "MDN: Encadeamento opcional (?.)", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Optional_chaining" },
    { t: "MDN: Coalescência nula (??)", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "js-3",
  t: "Arrays sem for: map, filter, reduce e imutabilidade",
  min: 35,
  body: R`
Abra qualquer código React e você vai ver ‹.map(...)› renderizando listas, ‹.filter(...)› aplicando buscas e quase nenhum ‹for (var i = 0; …)›. Os métodos de array deixam o código mais curto e, principalmente, mais **declarativo**: você diz *o que* quer, não *como* percorrer.

>⏳ Antes: ‹for› com índice, ‹$.each›, ‹$.map›, ‹$.grep›, ou a biblioteca Underscore/Lodash para ter ‹_.filter› e ‹_.sortBy›. Hoje quase tudo isso está na própria linguagem.

## Os métodos que você vai usar todo dia

| método | retorna | para quê |
|---|---|---|
| ‹map(fn)› | array novo, mesmo tamanho | transformar cada item |
| ‹filter(fn)› | array novo, menor ou igual | manter só quem passa no teste |
| ‹find(fn)› | o primeiro item (ou ‹undefined›) | achar um |
| ‹findIndex(fn)› | o índice (ou -1) | achar a posição |
| ‹some(fn)› / ‹every(fn)› | ‹true›/‹false› | "algum?" / "todos?" |
| ‹includes(v)› | ‹true›/‹false› | contém o valor? |
| ‹reduce(fn, inicial)› | um valor qualquer | somar, agrupar, montar objeto |
| ‹at(-1)› | um item | índice negativo conta do fim |

~~~live js | o básico
const produtos = [
  { nome: "Teclado", preco: 150, estoque: 4 },
  { nome: "Mouse", preco: 80, estoque: 0 },
  { nome: "Monitor", preco: 900, estoque: 2 },
];

const nomes = produtos.map((p) => p.nome);
const disponiveis = produtos.filter((p) => p.estoque > 0);
const monitor = produtos.find((p) => p.nome === "Monitor");
const temEsgotado = produtos.some((p) => p.estoque === 0);
const valorEstoque = produtos.reduce((soma, p) => soma + p.preco * p.estoque, 0);

console.log(nomes);
console.log(disponiveis.length, monitor.preco, temEsgotado);
console.log("Valor em estoque:", valorEstoque);

// encadeando: nomes dos produtos disponíveis, em maiúsculas
console.log(produtos.filter((p) => p.estoque > 0).map((p) => p.nome.toUpperCase()));
~~~

## Entendendo o reduce

O ‹reduce› assusta, mas a ideia é simples: ele carrega um **acumulador** ao longo do array. A função recebe ‹(acumulador, itemAtual)› e retorna o novo acumulador. O segundo argumento é o valor inicial. Sempre passe o valor inicial; sem ele, o primeiro item vira o acumulador e arrays vazios dão erro.

Para agrupar existe hoje um atalho pronto: ‹Object.groupBy(lista, fn)› (ES2024), que devolve um objeto com uma chave por grupo.

~~~live js | reduce e groupBy
const vendas = [
  { setor: "Aciaria", valor: 10 },
  { setor: "Laminação", valor: 5 },
  { setor: "Aciaria", valor: 7 },
];

const porSetor = vendas.reduce((acc, v) => {
  acc[v.setor] = (acc[v.setor] ?? 0) + v.valor;
  return acc;
}, {});
console.log(porSetor);

console.log(Object.groupBy(vendas, (v) => v.setor));
~~~

## Imutabilidade: não mexa no original

Alguns métodos antigos **alteram** o array original: ‹sort›, ‹reverse›, ‹splice›, ‹push›, ‹pop›. Isso causa bugs difíceis: você ordena uma lista "para exibir" e, sem querer, muda os dados de outra parte do programa. No React isso é ainda pior, porque o React compara referências para saber se algo mudou: se você altera o mesmo array, ele pode não perceber.

Desde 2023 existem versões que **retornam cópias**:

| altera o original | retorna cópia |
|---|---|
| ‹sort()› | ‹toSorted()› |
| ‹reverse()› | ‹toReversed()› |
| ‹splice()› | ‹toSpliced()› |
| ‹arr[i] = x› | ‹with(i, x)› |
| ‹push(x)› | ‹[...arr, x]› |

E para copiar uma estrutura inteira, com tudo que tem dentro, use ‹structuredClone(objeto)›, que faz cópia **profunda** (antes era o truque ‹JSON.parse(JSON.stringify(x))›, que perdia datas e quebrava com ‹undefined›).

~~~live js | sort × toSorted
const notas = [10, 2, 33, 4];

const ordenadas = notas.toSorted((a, b) => a - b);
console.log("original:", notas, "ordenada:", ordenadas);

// cuidado: sem função de comparação, sort ordena como TEXTO
console.log([5, 1, 10].toSorted());   // [1, 10, 5]

const config = { tema: "claro", atalhos: { salvar: "Ctrl+S" } };
const copia = structuredClone(config);
copia.atalhos.salvar = "Cmd+S";
console.log(config.atalhos.salvar, copia.atalhos.salvar);
~~~

>! Sem função de comparação, ‹sort› e ‹toSorted› comparam os itens **como texto**: ‹[5, 1, 10]› vira ‹[1, 10, 5]›, porque o texto "10" vem antes de "5". Sempre passe ‹(a, b) => a - b› para números e ‹(a, b) => a.localeCompare(b)› para textos em português (acentos ordenam certo).

>💡 Quando o encadeamento ficar comprido, quebre em variáveis com nome: ‹const ativos = …; const nomes = …›. Código legível vale mais que uma linha esperta.
`,
  lab: {
    tipo: "js",
    enun: R`Você recebe listas de produtos no formato ‹{ nome, preco, estoque }›. Implemente, **sem laços ‹for›** e **sem alterar o array recebido**:

1. ‹nomesDisponiveis(lista)›: array com os nomes dos produtos com ‹estoque > 0›.
2. ‹valorTotal(lista)›: soma de ‹preco * estoque› de todos.
3. ‹maisBarato(lista)›: o **objeto** do produto de menor preço (ou ‹undefined› se a lista estiver vazia).
4. ‹ordenarPorPreco(lista)›: um **novo** array ordenado do mais barato ao mais caro.`,
    arquivos: { js: R`function nomesDisponiveis(lista) {
  // TODO: filter + map
  return [];
}

function valorTotal(lista) {
  // TODO: reduce
  return 0;
}

function maisBarato(lista) {
  // TODO
}

function ordenarPorPreco(lista) {
  return lista.sort((a, b) => a.preco - b.preco); // cuidado: isso altera o original!
}
` },
    sol: { js: R`const nomesDisponiveis = (lista) => lista.filter((p) => p.estoque > 0).map((p) => p.nome);

const valorTotal = (lista) => lista.reduce((soma, p) => soma + p.preco * p.estoque, 0);

const ordenarPorPreco = (lista) => lista.toSorted((a, b) => a.preco - b.preco);

const maisBarato = (lista) => ordenarPorPreco(lista)[0];
` },
    setup: R`window.__base = () => [
  { nome: "Teclado", preco: 150, estoque: 4 },
  { nome: "Mouse", preco: 80, estoque: 0 },
  { nome: "Monitor", preco: 900, estoque: 2 },
  { nome: "Cabo", preco: 20, estoque: 10 }
];`,
    dica: R`‹filter› primeiro, ‹map› depois. ‹reduce((soma, p) => soma + p.preco * p.estoque, 0)›. Para ordenar sem mexer no original: ‹toSorted›. O mais barato é o primeiro da lista ordenada.`,
    testes: [
      { d: "nomesDisponiveis", f: R`const r = nomesDisponiveis(__base()); return JSON.stringify(r) === JSON.stringify(["Teclado", "Monitor", "Cabo"]) || "Recebi: " + JSON.stringify(r);` },
      { d: "valorTotal", f: R`const r = valorTotal(__base()); return r === 150*4 + 900*2 + 20*10 || "Recebi: " + r;` },
      { d: "maisBarato", f: R`const r = maisBarato(__base()); if (!r || r.nome !== "Cabo") return "Esperava o Cabo, recebi: " + JSON.stringify(r); return maisBarato([]) === undefined || "Com lista vazia, retorne undefined";` },
      { d: "ordenarPorPreco não altera o original", f: R`const b = __base(); const r = ordenarPorPreco(b); if (r.map(p => p.preco).join() !== "20,80,150,900") return "Ordem errada: " + r.map(p => p.preco).join(); return b[0].nome === "Teclado" || "O array original foi alterado (use toSorted)";` }
    ]
  },
  quiz: [
    { p: "Qual método retorna **um único item** (o primeiro que passa no teste)?", o: ["filter", "some", "find", "map"], c: 2, exp: "‹find› retorna o item (ou ‹undefined›). ‹filter› retorna um array; ‹some› retorna ‹true›/‹false›." },
    { p: "Por que preferir ‹toSorted› a ‹sort› no código moderno?", o: ["É mais rápido", "Ordena números sem função de comparação", "Não altera o array original, evitando efeitos colaterais", "Funciona em arrays de objetos, e sort não"], c: 2, exp: "‹sort› altera o array no lugar. ‹toSorted› devolve uma cópia ordenada; você ainda precisa da função ‹(a, b) => a - b› para números." },
    { p: "O que ‹structuredClone(obj)› faz?", o: ["Cópia profunda, incluindo objetos aninhados", "Cópia rasa, igual ao spread", "Congela o objeto para não ser alterado", "Transforma o objeto num texto JSON"], c: 0, exp: "Ele copia a estrutura inteira (inclusive objetos e arrays aninhados, datas, Map, Set). O spread copia só o primeiro nível." }
  ],
  links: [
    { t: "MDN: Array", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array" },
    { t: "MDN: Array.prototype.reduce", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce" },
    { t: "MDN: Array.prototype.toSorted", u: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted" },
    { t: "MDN: structuredClone", u: "https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "js-4",
  t: "Objetos, classes e módulos ES",
  min: 35,
  body: R`
Objetos são o coração do JavaScript: configurações, respostas de API, props de componentes, tudo é objeto. Nesta aula você vai ver as ferramentas modernas para trabalhar com eles, a sintaxe de classes e, principalmente, os **módulos ES**, que mudaram a forma de organizar código em arquivos.

## Percorrendo objetos

~~~live js | Object.entries e amigos
const precos = { cafe: 5, pao: 1.5, suco: 8 };

console.log(Object.keys(precos));     // nomes das chaves
console.log(Object.values(precos));   // valores
for (const [item, preco] of Object.entries(precos)) {
  console.log(item, "custa", preco);
}

// e o caminho de volta: de pares para objeto
const comAumento = Object.fromEntries(
  Object.entries(precos).map(([k, v]) => [k, v * 1.1])
);
console.log(comAumento);
~~~

O ‹for…of› percorre **valores** de arrays, strings, Map e Set. O antigo ‹for…in› percorre **chaves** e ainda pega propriedades herdadas; prefira ‹Object.entries› com ‹for…of›.

Para "dicionários" de verdade, existem ‹Map› (chaves de qualquer tipo, mantém ordem, tem ‹.size›) e ‹Set› (valores sem repetição: ‹[...new Set(lista)]› remove duplicados).

## Classes

>⏳ Antes de 2015, "classe" em JavaScript era uma função construtora com métodos pendurados em ‹Construtor.prototype.metodo = function () {…}›, e herança exigia um ritual com ‹Object.create›. A palavra ‹class› é a mesma coisa por baixo (protótipos), com uma sintaxe que qualquer pessoa vinda de Java, C# ou PHP reconhece.

~~~live js | classe com campo privado
class Conta {
  #saldo = 0;            // campo privado: só a classe enxerga
  static taxa = 2;       // pertence à classe, não às instâncias

  constructor(titular) {
    this.titular = titular;
  }
  depositar(valor) {
    if (valor <= 0) throw new Error("Valor inválido");
    this.#saldo += valor;
    return this;         // permite encadear
  }
  get saldo() {          // getter: lido como propriedade
    return this.#saldo;
  }
}

class ContaPremium extends Conta {
  depositar(valor) {
    return super.depositar(valor + 1); // bônus de 1
  }
}

const c = new ContaPremium("Ana");
c.depositar(10).depositar(5);
console.log(c.titular, c.saldo, Conta.taxa);
console.log(c instanceof Conta);
~~~

O ‹#› torna o campo **realmente** privado (antes era só convenção com ‹_saldo›). Tentar ler ‹c.#saldo› de fora nem compila.

>💡 No React moderno você quase não escreve classes: componentes são funções. Mas classes aparecem em bibliotecas, em erros personalizados (‹class ErroDeValidacao extends Error›) e em código de backend. Saber ler é essencial.

## Módulos ES: import e export

Este é talvez o ponto mais importante da aula. Antes, cada ‹<script>› jogava suas variáveis no **escopo global**. Se dois arquivos tinham uma função ‹formatar›, o último carregado vencia. A ordem das tags ‹<script>› importava, e ninguém sabia quem dependia de quem.

>⏳ A comunidade inventou várias soluções: o "padrão módulo" com IIFE, o RequireJS (formato AMD, ‹define([...], function () {…})›), o CommonJS do Node (‹require› e ‹module.exports›) e ferramentas como Browserify. Desde 2015 a própria linguagem tem módulos, os **ES modules** (ESM), e hoje eles funcionam nativamente em todos os navegadores e no Node.

~~~js | utils/moeda.js
// export nomeado: pode haver vários por arquivo
export const MOEDA = "BRL";

export function formatar(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: MOEDA });
}

// export default: no máximo um por arquivo
export default function arredondar(valor) {
  return Math.round(valor * 100) / 100;
}
~~~

~~~js | app.js
import arredondar, { formatar, MOEDA } from "./utils/moeda.js";
import * as moeda from "./utils/moeda.js";    // tudo num objeto
import { formatar as fmt } from "./utils/moeda.js"; // renomeando

console.log(formatar(arredondar(10.456)), MOEDA, moeda.MOEDA, fmt(1));

// import dinâmico: carrega sob demanda (retorna uma Promise)
const { gerarPdf } = await import("./pdf.js");
~~~

~~~html | no HTML
<script type="module" src="app.js"></script>
~~~

O que os módulos garantem:

- **Escopo próprio**: nada vaza para o global. Só sai o que tem ‹export›.
- **Dependências explícitas**: cada arquivo diz de onde vem o que ele usa. Ferramentas (e você) conseguem montar o grafo de dependências.
- **Estáticos**: ‹import› fica no topo e não depende de ‹if›. Isso permite ao bundler remover código não usado (tree shaking).
- **Modo estrito** automático e execução adiada (como ‹defer›).
- **Import de pacotes**: ‹import { useState } from "react"› (o nome sem ‹./› é um pacote do ‹node_modules›; quem resolve isso é o Vite, o Next ou um import map, assunto do módulo de ferramentas).

>! Os laboratórios desta plataforma rodam como **script clássico** (sem ‹import›/‹export›), para que os testes enxerguem suas funções. Em projetos reais, cada arquivo é um módulo. Em ‹import›, o caminho relativo precisa começar com ‹./› ou ‹../›.

Uma regra de ouro: **um módulo, uma responsabilidade**. Funções utilitárias num arquivo, chamadas à API em outro, componentes em outro. Você vai ver essa organização na prática no módulo de ferramentas e no projeto-guia.
`,
  lab: {
    tipo: "js",
    enun: R`Crie a classe ‹Carrinho›:

- ‹adicionar(nome, preco, qtd = 1)›: adiciona um item. Se já existir item com o mesmo nome, **soma a quantidade**. Retorna ‹this› (para encadear).
- ‹remover(nome)›: remove o item com esse nome.
- getter ‹total›: soma de ‹preco * qtd›.
- getter ‹quantidade›: soma das quantidades.
- ‹itens()›: retorna uma **cópia** do array de itens no formato ‹{ nome, preco, qtd }› (mexer na cópia não pode alterar o carrinho).

Guarde os itens num campo privado ‹#itens›.`,
    arquivos: { js: R`class Carrinho {
  // TODO: campo privado #itens

  adicionar(nome, preco, qtd = 1) {
    // TODO
    return this;
  }

  remover(nome) {
    // TODO
  }

  get total() {
    return 0; // TODO
  }

  get quantidade() {
    return 0; // TODO
  }

  itens() {
    return []; // TODO
  }
}
` },
    sol: { js: R`class Carrinho {
  #itens = [];

  adicionar(nome, preco, qtd = 1) {
    const existente = this.#itens.find((i) => i.nome === nome);
    if (existente) existente.qtd += qtd;
    else this.#itens.push({ nome, preco, qtd });
    return this;
  }

  remover(nome) {
    this.#itens = this.#itens.filter((i) => i.nome !== nome);
  }

  get total() {
    return this.#itens.reduce((s, i) => s + i.preco * i.qtd, 0);
  }

  get quantidade() {
    return this.#itens.reduce((s, i) => s + i.qtd, 0);
  }

  itens() {
    return structuredClone(this.#itens);
  }
}

const c = new Carrinho().adicionar("Café", 5, 2).adicionar("Pão", 1.5);
console.log(c.total, c.quantidade, c.itens());
` },
    dica: R`Use ‹this.#itens.find(...)› para saber se o item já existe. ‹total› e ‹quantidade› são ‹reduce›. Para ‹itens()›, ‹structuredClone(this.#itens)› ou ‹this.#itens.map(i => ({ ...i }))›.`,
    testes: [
      { d: "adicionar e total", f: R`const c = new Carrinho(); c.adicionar("Café", 5, 2); c.adicionar("Pão", 1.5); return c.total === 11.5 || "Total esperado 11.5, recebi " + c.total;` },
      { d: "mesmo nome soma quantidade e adicionar encadeia", f: R`const c = new Carrinho().adicionar("Café", 5).adicionar("Café", 5, 3); if (!c || typeof c.adicionar !== "function") return "adicionar precisa retornar this"; return (c.quantidade === 4 && c.itens().length === 1) || "Esperava 1 item com qtd 4; quantidade=" + c.quantidade + ", itens=" + JSON.stringify(c.itens());` },
      { d: "remover", f: R`const c = new Carrinho().adicionar("A", 1).adicionar("B", 2); c.remover("A"); return (c.total === 2 && c.quantidade === 1) || "Depois de remover A, total=" + c.total;` },
      { d: "itens() devolve cópia e o campo é privado", f: R`const c = new Carrinho().adicionar("A", 10); const xs = c.itens(); xs[0].qtd = 99; xs.push({ nome: "B", preco: 1, qtd: 1 }); if (c.total !== 10) return "Mexer na cópia alterou o carrinho"; return !/#itens/.test(t.src.js) ? "Use o campo privado #itens" : true;` }
    ]
  },
  quiz: [
    { p: "Qual a diferença entre ‹export default› e ‹export› nomeado?", o: ["Não há diferença", "Nomeados só funcionam no Node", "Default é um por arquivo e importado sem chaves; nomeados podem ser vários e vão entre chaves", "Default só pode exportar funções; nomeados, qualquer coisa"], c: 2, exp: "‹import x from \"./a.js\"› pega o default (o nome é livre). ‹import { y } from \"./a.js\"› pega o export nomeado ‹y› (o nome precisa bater, ou use ‹as›)." },
    { p: "Que problema os módulos ES resolveram?", o: ["Deixar o JavaScript mais rápido", "Permitir usar classes", "Variáveis globais colidindo e dependências implícitas entre scripts", "Rodar JavaScript no servidor"], c: 2, exp: "Cada módulo tem escopo próprio e declara o que importa e exporta, então não há colisão no global nem dependência da ordem das tags ‹<script>›." },
    { p: "O que o ‹#› em ‹#saldo› significa numa classe?", o: ["Comentário", "Campo privado, inacessível fora da classe", "Campo estático", "Campo que só pode ser lido, não alterado"], c: 1, exp: "Campos com ‹#› são privados de verdade (garantido pela linguagem). Estático é ‹static›." }
  ],
  links: [
    { t: "MDN: Módulos JavaScript", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Modules" },
    { t: "MDN: Classes", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Classes" },
    { t: "MDN: Object.entries", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Object/entries" },
    { t: "MDN: Map", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Map" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "js-5",
  t: "Assíncrono: do callback ao async/await",
  min: 40,
  body: R`
Buscar dados de uma API, esperar um timer, ler um arquivo: tudo isso **demora**, e o JavaScript não pode ficar parado esperando, senão a página congela. Entender como o código assíncrono funciona é obrigatório para React, Next.js e qualquer backend em Node.

## O event loop em uma frase

O JavaScript roda **uma coisa de cada vez** (uma única thread). Quando você pede algo demorado (um ‹fetch›, um ‹setTimeout›), o navegador cuida disso por fora e, quando termina, coloca o "continue daqui" numa fila. Quando a pilha de execução fica vazia, o event loop pega o próximo item da fila.

Existem duas filas: a de **microtarefas** (continuações de Promises) tem prioridade sobre a de **tarefas** (timers, eventos). Veja a ordem:

~~~live js | adivinhe a ordem antes de ler o console
console.log("1. início");
setTimeout(() => console.log("4. setTimeout (tarefa)"), 0);
Promise.resolve().then(() => console.log("3. promise (microtarefa)"));
console.log("2. fim do código síncrono");
~~~

## Da pirâmide de callbacks às Promises

>⏳ Antes: ‹XMLHttpRequest› com ‹onreadystatechange› e checagem de ‹readyState === 4›, ou ‹$.ajax({ url, success: function (dados) {…}, error: function () {…} })›. Cada passo dependente ia dentro do callback do anterior, formando a "pirâmide da desgraça" (callback hell), com tratamento de erro repetido em cada nível.

~~~js | antes: callbacks aninhados
$.ajax({ url: "/api/usuario", success: function (u) {
  $.ajax({ url: "/api/pedidos?u=" + u.id, success: function (pedidos) {
    $.ajax({ url: "/api/frete/" + pedidos[0].id, success: function (frete) {
      mostrar(frete);
    }, error: tratar });
  }, error: tratar });
}, error: tratar });
~~~

Uma **Promise** é um objeto que representa um valor que vai chegar no futuro. Ela está em um de três estados: pendente, cumprida (com um valor) ou rejeitada (com um erro). Você encadeia com ‹.then› e trata erros uma vez só com ‹.catch›.

## async/await: assíncrono com cara de síncrono

‹async/await› é açúcar sintático sobre Promises: dentro de uma função ‹async›, ‹await promessa› "pausa" a função até a Promise resolver (sem travar a página) e devolve o valor. Erros viram exceções normais, tratadas com ‹try/catch›.

~~~js | hoje: fetch + async/await
async function carregarFrete() {
  try {
    const resp = await fetch("/api/usuario");
    if (!resp.ok) throw new Error("HTTP " + resp.status);
    const usuario = await resp.json();

    const pedidos = await (await fetch("/api/pedidos?u=" + usuario.id)).json();
    const frete = await (await fetch("/api/frete/" + pedidos[0].id)).json();
    mostrar(frete);
  } catch (erro) {
    tratar(erro);
  } finally {
    esconderCarregando();
  }
}
~~~

Dois detalhes do ‹fetch› que pegam todo mundo:

1. ‹fetch› **não rejeita** em erro HTTP (404, 500). Ele só rejeita se a rede falhar. Você precisa conferir ‹resp.ok› (ou ‹resp.status›).
2. O corpo vem em outro passo: ‹await resp.json()› (ou ‹.text()›). Para enviar dados: ‹fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados) })›.

## Em paralelo: Promise.all

Se as chamadas **não dependem** uma da outra, não espere uma terminar para começar a outra. ‹Promise.all› dispara todas juntas e espera todas:

~~~live js | sequencial × paralelo (com uma API simulada)
// simula uma chamada que demora "ms" milissegundos
const esperar = (ms, valor) => new Promise((resolve) => setTimeout(() => resolve(valor), ms));

async function sequencial() {
  const t0 = performance.now();
  const a = await esperar(300, "clientes");
  const b = await esperar(300, "produtos");
  console.log("sequencial:", a, b, Math.round(performance.now() - t0), "ms");
}

async function paralelo() {
  const t0 = performance.now();
  const [a, b] = await Promise.all([esperar(300, "clientes"), esperar(300, "produtos")]);
  console.log("paralelo:", a, b, Math.round(performance.now() - t0), "ms");
}

// (aqui é script clássico, então encadeamos com then em vez de await no topo)
sequencial().then(paralelo);
~~~

Se uma das Promises de ‹Promise.all› falhar, o todo falha. Quando você quer o resultado de todas, mesmo das que falharam, use ‹Promise.allSettled›. Existe também ‹Promise.race› (a primeira que terminar) e ‹Promise.any› (a primeira que der certo).

>! Esquecer o ‹await› é o bug assíncrono número 1: ‹const dados = buscar()› guarda uma **Promise**, não os dados. Se aparecer ‹Promise { … }› no console ou ‹[object Promise]› na tela, procure o ‹await› que faltou. E lembre: ‹await› só funciona dentro de função ‹async› (ou no topo de um módulo).

>💡 No React você raramente vai chamar ‹fetch› "na mão" dentro de componentes: usará Server Components no Next.js ou bibliotecas como TanStack Query. Mas por baixo é tudo isto aqui: Promises e ‹async/await›.
`,
  lab: {
    tipo: "js",
    enun: R`Existe uma API simulada (o ‹fetch› desta página é falso, mas se comporta como o real):

- ‹GET /api/usuarios› → ‹[{ id, nome }, …]›
- ‹GET /api/pedidos› → ‹[{ id, usuarioId, valor }, …]›
- qualquer outra URL → resposta com ‹ok: false› e ‹status: 404›

Implemente com ‹async/await›:

1. ‹nomesDosUsuarios()›: retorna o array de nomes.
2. ‹painel()›: busca usuários e pedidos **em paralelo** (‹Promise.all›) e retorna ‹{ usuarios: quantidade, pedidos: quantidade, total: soma dos valores }›.
3. ‹buscarSeguro(url)›: retorna os dados (JSON) se ‹resp.ok›; se não, retorna ‹null›. Nunca deve rejeitar.`,
    setup: R`(function () {
  var dados = {
    "/api/usuarios": [{ id: 1, nome: "Ana" }, { id: 2, nome: "Bruno" }, { id: 3, nome: "Carla" }],
    "/api/pedidos": [{ id: 10, usuarioId: 1, valor: 100 }, { id: 11, usuarioId: 1, valor: 50 }, { id: 12, usuarioId: 3, valor: 25 }]
  };
  window.fetch = function (url) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        var ok = Object.prototype.hasOwnProperty.call(dados, url);
        resolve({
          ok: ok,
          status: ok ? 200 : 404,
          json: function () { return Promise.resolve(ok ? JSON.parse(JSON.stringify(dados[url])) : { erro: "não encontrado" }); }
        });
      }, 40);
    });
  };
})();`,
    arquivos: { js: R`async function nomesDosUsuarios() {
  const resp = fetch("/api/usuarios"); // TODO: faltou algo aqui?
  return [];
}

async function painel() {
  // TODO: Promise.all com as duas chamadas
  return { usuarios: 0, pedidos: 0, total: 0 };
}

async function buscarSeguro(url) {
  // TODO: conferir resp.ok
}
` },
    sol: { js: R`async function nomesDosUsuarios() {
  const resp = await fetch("/api/usuarios");
  const usuarios = await resp.json();
  return usuarios.map((u) => u.nome);
}

async function painel() {
  const [usuarios, pedidos] = await Promise.all([
    fetch("/api/usuarios").then((r) => r.json()),
    fetch("/api/pedidos").then((r) => r.json()),
  ]);
  return {
    usuarios: usuarios.length,
    pedidos: pedidos.length,
    total: pedidos.reduce((s, p) => s + p.valor, 0),
  };
}

async function buscarSeguro(url) {
  try {
    const resp = await fetch(url);
    if (!resp.ok) return null;
    return await resp.json();
  } catch {
    return null;
  }
}

nomesDosUsuarios().then((n) => console.log(n));
` },
    dica: R`Faltou o ‹await› antes do ‹fetch›, e depois outro ‹await resp.json()›. No painel: ‹const [usuarios, pedidos] = await Promise.all([...])›, onde cada item pode ser ‹fetch(url).then(r => r.json())›.`,
    testes: [
      { d: "nomesDosUsuarios retorna os nomes", f: R`const r = await nomesDosUsuarios(); return JSON.stringify(r) === '["Ana","Bruno","Carla"]' || "Recebi: " + JSON.stringify(r);` },
      { d: "painel calcula os números", f: R`const r = await painel(); return (r && r.usuarios === 3 && r.pedidos === 2 + 1 && r.total === 175) || "Recebi: " + JSON.stringify(r);` },
      { d: "painel usa Promise.all", f: R`return /Promise\.all/.test(t.src.js) || "Use Promise.all para buscar em paralelo";` },
      { d: "buscarSeguro: dados quando ok, null quando 404", f: R`const a = await buscarSeguro("/api/usuarios"); const b = await buscarSeguro("/api/nada"); if (!Array.isArray(a)) return "Para /api/usuarios esperava o array, recebi " + JSON.stringify(a); return b === null || "Para URL inexistente esperava null, recebi " + JSON.stringify(b);` }
    ]
  },
  quiz: [
    { p: "Um ‹fetch› recebe resposta 404. O que acontece?", o: ["A Promise é rejeitada e cai no catch", "O navegador mostra um alerta", "A Promise é cumprida; você precisa checar resp.ok", "O fetch tenta de novo automaticamente"], c: 2, exp: "‹fetch› só rejeita em falha de rede. Respostas HTTP de erro chegam normalmente, com ‹resp.ok === false›." },
    { p: "No código ‹setTimeout(A, 0); Promise.resolve().then(B); C();›, qual a ordem?", o: ["C, B, A", "A, B, C", "C, A, B", "B, C, A"], c: 0, exp: "Primeiro o código síncrono (C), depois as microtarefas (Promises: B), depois as tarefas (timers: A)." },
    { p: "Duas chamadas independentes: qual a forma mais rápida?", o: ["await uma, depois await a outra", "await Promise.all([a(), b()])", "Usar dois setTimeout", "Chamar as duas sem await"], c: 1, exp: "Com ‹Promise.all› as duas começam juntas; o tempo total é o da mais lenta, não a soma." }
  ],
  links: [
    { t: "MDN: Usando promises", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Using_promises" },
    { t: "MDN: async function", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/async_function" },
    { t: "MDN: Usando a Fetch API", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API/Using_Fetch" },
    { t: "MDN: Promise.all", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Promise/all" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "js-6",
  t: "DOM e eventos sem jQuery",
  min: 40,
  body: R`
O jQuery nasceu em 2006 para resolver dois problemas: os navegadores eram incompatíveis entre si e a API do DOM era verbosa. Os dois problemas acabaram. Hoje tudo que o jQuery fazia tem equivalente nativo, curto e rápido. E, mesmo que você vá usar React (que manipula o DOM por você), entender o DOM nativo é o que faz você entender o que o React faz por baixo.

>⏳ Antes × hoje, lado a lado:

| jQuery | nativo (hoje) |
|---|---|
| ‹$("#menu")› | ‹document.querySelector("#menu")› |
| ‹$(".item")› | ‹document.querySelectorAll(".item")› |
| ‹$(el).on("click", fn)› | ‹el.addEventListener("click", fn)› |
| ‹$(el).addClass("ativo")› | ‹el.classList.add("ativo")› |
| ‹$(el).toggleClass("ativo")› | ‹el.classList.toggle("ativo")› |
| ‹$(el).text("Oi")› | ‹el.textContent = "Oi"› |
| ‹$(el).attr("data-id")› | ‹el.dataset.id› |
| ‹$(el).append(novo)› | ‹el.append(novo)› |
| ‹$(el).remove()› | ‹el.remove()› |
| ‹$(el).closest("li")› | ‹el.closest("li")› |
| ‹$(document).ready(fn)› | ‹<script type="module">› ou ‹defer› |
| ‹$.ajax(…)› | ‹fetch(…)› |

## Selecionar e alterar

‹querySelector› aceita **qualquer seletor CSS** e retorna o primeiro elemento (ou ‹null›). ‹querySelectorAll› retorna uma ‹NodeList›, que tem ‹forEach› e pode virar array com ‹[...lista]›.

Para texto, use ‹textContent›. Para classes, ‹classList› (‹add›, ‹remove›, ‹toggle›, ‹contains›). Para atributos ‹data-*›, ‹dataset›: ‹data-produto-id="7"› vira ‹el.dataset.produtoId›.

## Criar elementos com segurança

~~~live web | criando elementos
<ul id="lista"></ul>
<script>
  const nomes = ["Ana", "<img src=x onerror=alert(1)>", "Carla"];
  const ul = document.querySelector("#lista");

  for (const nome of nomes) {
    const li = document.createElement("li");
    li.textContent = nome;          // texto puro: o HTML malicioso aparece como texto
    li.dataset.nome = nome;
    ul.append(li);
  }
  console.log("itens:", ul.children.length);
</script>
~~~

>! ‹innerHTML = "<li>" + nome + "</li>"› com dado vindo de usuário é a porta de entrada do **XSS**: o texto vira HTML e scripts podem rodar. Com ‹textContent› (ou ‹createElement›) o navegador trata como texto. O React faz isso automaticamente em ‹{variavel}›.

## Eventos e delegação

‹addEventListener(tipo, funcao)› liga um ouvinte. A função recebe o objeto **evento**: ‹e.target› é o elemento clicado, ‹e.preventDefault()› cancela o comportamento padrão (por exemplo, o envio do formulário que recarregaria a página).

**Delegação** é colocar **um** ouvinte no pai em vez de um em cada filho. Funciona porque os eventos "sobem" (bubbling) do elemento clicado até o documento. Vantagens: elementos criados depois também funcionam, e há menos ouvintes na memória.

~~~live web | delegação de eventos
<ul id="menu">
  <li data-acao="salvar">Salvar</li>
  <li data-acao="abrir">Abrir</li>
  <li data-acao="sair">Sair</li>
</ul>
<p id="saida">Clique numa opção.</p>
<style>
  li { cursor: pointer; padding: 4px } li:hover { background: #eef3f9 }
  .ativo { font-weight: bold; color: #0b6bcb }
</style>
<script>
  const menu = document.querySelector("#menu");
  menu.addEventListener("click", (e) => {
    const li = e.target.closest("li[data-acao]");
    if (!li) return;
    menu.querySelectorAll("li").forEach((x) => x.classList.remove("ativo"));
    li.classList.add("ativo");
    document.querySelector("#saida").textContent = "Ação: " + li.dataset.acao;
    console.log("clicou em", li.dataset.acao);
  });
  // um item criado depois também funciona, sem novo ouvinte
  const novo = document.createElement("li");
  novo.dataset.acao = "ajuda";
  novo.textContent = "Ajuda";
  menu.append(novo);
</script>
~~~

## Formulários

O evento certo é ‹submit› no ‹<form>› (e não ‹click› no botão): ele dispara também com Enter. Para ler os campos, ‹new FormData(form)› pega tudo pelo atributo ‹name›; ‹Object.fromEntries(new FormData(form))› vira um objeto.

>💡 ‹e.target.closest("seletor")› é o melhor amigo da delegação: mesmo que o clique caia num ‹<span>› dentro do ‹<li>›, você sobe até o ‹<li>›.

No React você não vai usar ‹querySelector› nem ‹addEventListener› quase nunca: escreverá ‹onClick={…}› e o estado decidirá o que aparece. Mas a lógica (eventos, alvo, ‹preventDefault›, formulários) é exatamente esta.
`,
  lab: {
    tipo: "web",
    enun: R`Faça uma lista de tarefas com JavaScript puro (sem jQuery). O HTML já existe.

1. Ao **enviar** o formulário ‹#form-tarefa›, crie um ‹<li>› dentro de ‹#lista› com o texto digitado em ‹#nova› e, dentro dele, um ‹<button class="remover">› com o texto "x". Não recarregue a página. Limpe o campo depois. Texto vazio (ou só espaços) não deve criar item.
2. Use **delegação** (um ouvinte só, em ‹#lista›): clicar no ‹<li>› alterna a classe ‹feita›; clicar no botão ‹.remover› remove o ‹<li>›.
3. Mantenha ‹#contador› com o número de tarefas **não feitas**.`,
    arquivos: {
      html: R`<form id="form-tarefa">
  <input id="nova" placeholder="Nova tarefa" autocomplete="off">
  <button>Adicionar</button>
</form>
<p>Pendentes: <span id="contador">0</span></p>
<ul id="lista"></ul>
<style>.feita { text-decoration: line-through; color: #888 } li { cursor: pointer }</style>`,
      js: R`const form = document.querySelector("#form-tarefa");
const campo = document.querySelector("#nova");
const lista = document.querySelector("#lista");
const contador = document.querySelector("#contador");

form.addEventListener("submit", (e) => {
  e.preventDefault(); // impede o recarregamento da página
  // TODO: criar o li com o texto e o botão .remover, limpar o campo
});

// TODO: delegação em "lista" (toggle "feita" e remover)

function atualizarContador() {
  // TODO: contar li sem a classe "feita"
}
`
    },
    sol: {
      html: R`<form id="form-tarefa">
  <input id="nova" placeholder="Nova tarefa" autocomplete="off">
  <button>Adicionar</button>
</form>
<p>Pendentes: <span id="contador">0</span></p>
<ul id="lista"></ul>
<style>.feita { text-decoration: line-through; color: #888 } li { cursor: pointer }</style>`,
      js: R`const form = document.querySelector("#form-tarefa");
const campo = document.querySelector("#nova");
const lista = document.querySelector("#lista");
const contador = document.querySelector("#contador");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const texto = campo.value.trim();
  if (!texto) return;
  const li = document.createElement("li");
  const span = document.createElement("span");
  span.textContent = texto + " ";
  const btn = document.createElement("button");
  btn.className = "remover";
  btn.type = "button";
  btn.textContent = "x";
  li.append(span, btn);
  lista.append(li);
  campo.value = "";
  atualizarContador();
});

lista.addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (!li) return;
  if (e.target.closest(".remover")) li.remove();
  else li.classList.toggle("feita");
  atualizarContador();
});

function atualizarContador() {
  contador.textContent = lista.querySelectorAll("li:not(.feita)").length;
}
`
    },
    dica: R`No ‹submit›: ‹e.preventDefault()›, ‹campo.value.trim()›, ‹document.createElement("li")›, ‹li.append(...)›. Na delegação: ‹const li = e.target.closest("li")›; se ‹e.target.closest(".remover")› existir, ‹li.remove()›, senão ‹li.classList.toggle("feita")›. Contador: ‹lista.querySelectorAll("li:not(.feita)").length›.`,
    testes: [
      { d: "enviar o formulário cria o item", f: R`await t.type("#nova", "Comprar pão"); await t.submit("#form-tarefa"); const lis = t.$$("#lista li"); return (lis.length === 1 && t.text(lis[0]).includes("Comprar pão")) || "Esperava 1 li com 'Comprar pão', achei " + lis.length;` },
      { d: "limpa o campo e ignora texto vazio", f: R`if (t.$("#nova").value !== "") return "O campo não foi limpo"; await t.type("#nova", "   "); await t.submit("#form-tarefa"); return t.$$("#lista li").length === 1 || "Texto vazio criou item";` },
      { d: "cada item tem botão .remover e o contador conta", f: R`await t.type("#nova", "Lavar louça"); await t.submit("#form-tarefa"); if (t.$$("#lista li .remover").length !== 2) return "Cada li precisa de um button.remover"; return t.text("#contador") === "2" || "Contador mostra " + t.text("#contador") + ", esperava 2";` },
      { d: "clicar no item alterna 'feita' (contador cai)", f: R`await t.click("#lista li"); if (!t.$("#lista li").classList.contains("feita")) return "O primeiro li não ganhou a classe feita"; return t.text("#contador") === "1" || "Contador mostra " + t.text("#contador") + ", esperava 1";` },
      { d: "botão .remover remove o item", f: R`const b = t.$$("#lista li .remover")[1]; if (!b) return "Não achei o segundo botão .remover"; b.click(); await t.wait(80); if (t.$$("#lista li").length !== 1) return "Esperava 1 item depois de remover"; return t.text("#contador") === "0" || "Contador mostra " + t.text("#contador") + ", esperava 0";` }
    ]
  },
  quiz: [
    { p: "Qual o equivalente nativo de ‹$(\".item\")›?", o: ["‹document.getElementById(\"item\")›", "‹document.find(\".item\")›", "‹document.querySelectorAll(\".item\")›", "‹document.querySelector(\".item\")›"], c: 2, exp: "‹querySelectorAll› aceita qualquer seletor CSS e retorna todos os elementos que casam. ‹querySelector› retorna só o primeiro." },
    { p: "Por que a delegação de eventos funciona?", o: ["Porque eventos sobem (bubbling) do alvo até os ancestrais", "Porque o navegador copia o ouvinte para os filhos", "Porque usa setTimeout", "Porque o ouvinte é adicionado a cada elemento novo automaticamente"], c: 0, exp: "O clique num ‹<li>› também é percebido pelo ‹<ul>›, pelo ‹<body>› etc. Um ouvinte no pai, com ‹e.target.closest(...)›, atende todos os filhos, inclusive os criados depois." },
    { p: "Qual é a forma segura de mostrar um nome digitado pelo usuário?", o: ["‹el.innerHTML = nome›", "‹document.write(nome)›", "‹el.textContent = nome›", "‹el.outerHTML = nome›"], c: 2, exp: "‹textContent› trata o valor como texto puro, então HTML ou scripts embutidos não são interpretados (evita XSS)." }
  ],
  links: [
    { t: "MDN: Document.querySelector", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/Document/querySelector" },
    { t: "MDN: EventTarget.addEventListener", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/EventTarget/addEventListener" },
    { t: "MDN: Element.classList", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/Element/classList" },
    { t: "MDN: HTMLElement.dataset", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/HTMLElement/dataset" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "js-7",
  t: "Erros comuns e depuração com DevTools",
  min: 35,
  body: R`
Todo mundo escreve bugs. A diferença entre quem sofre e quem resolve rápido está em **ler a mensagem de erro** e saber usar as ferramentas do navegador. Nesta aula você vai conhecer os erros que mais aparecem e o fluxo de depuração moderno.

>⏳ Antes: ‹alert(variavel)› espalhado pelo código, ou ‹document.write› para "ver o que está acontecendo", e o Firebug como extensão à parte. Hoje todo navegador traz o **DevTools** (F12 ou Ctrl+Shift+I), com console, depurador passo a passo, inspetor de rede e muito mais.

## Lendo uma mensagem de erro

| mensagem | o que quase sempre significa |
|---|---|
| ‹Cannot read properties of undefined (reading 'nome')› | você fez ‹x.nome› e ‹x› é ‹undefined›. Olhe de onde veio o ‹x›. Talvez falte ‹?.› ou os dados ainda não chegaram. |
| ‹x is not a function› | nome errado, import errado, ou você chamou algo que não é função (ex.: esqueceu que era uma propriedade). |
| ‹x is not defined› | variável inexistente nesse escopo: erro de digitação ou ‹import› faltando. |
| ‹Cannot access 'x' before initialization› | usou um ‹let›/‹const› antes da linha da declaração (TDZ). |
| ‹Assignment to constant variable› | reatribuiu um ‹const›. Troque para ‹let› se for intencional. |
| ‹Unexpected token› | erro de sintaxe: parêntese, chave ou vírgula sobrando ou faltando. |
| ‹NaN› aparecendo em contas | alguma parte é ‹undefined› ou texto que não vira número. |
| ‹[object Promise]› | faltou ‹await›. |

A mensagem sempre vem com **arquivo e linha** (o "stack trace"). Clique nele no DevTools e você vai direto ao ponto.

## As armadilhas clássicas da linguagem

~~~live js | surpresas do JavaScript
console.log("10" + 5);        // "105": + com texto concatena
console.log("10" - 5);        // 5: - converte para número
console.log(0.1 + 0.2);       // 0.30000000000000004 (ponto flutuante)
console.log(0 == "");         // true!  == converte tipos
console.log(0 === "");        // false: === compara tipo e valor
console.log([5, 1, 10].toSorted());  // [1, 10, 5]: ordena como texto
console.log(Number("12,5"), Number("12.5"));  // vírgula não é decimal
console.log(typeof null, Array.isArray([]));
~~~

Regras que evitam a maioria desses problemas:

- Use **sempre** ‹===› e ‹!==›. O ‹==› faz conversões que ninguém lembra.
- Converta entradas de formulário: tudo que vem de ‹input.value› é **texto**. Use ‹Number(x)› e confira com ‹Number.isNaN›.
- Dinheiro: trabalhe em centavos (inteiros) ou arredonde na exibição com ‹toFixed(2)› ou ‹toLocaleString›.
- Não altere arrays e objetos recebidos: copie (‹toSorted›, spread, ‹structuredClone›).

## O console é mais que console.log

~~~live js | ferramentas do console
const usuarios = [
  { id: 1, nome: "Ana", setor: "TI" },
  { id: 2, nome: "Bruno", setor: "RH" },
];
console.table(usuarios);                 // tabela no DevTools
console.log({ usuarios });               // truque: o nome da variável aparece junto
console.warn("Atenção: estoque baixo");
console.group("Pedido 42");
console.log("itens: 3");
console.log("total: 120");
console.groupEnd();
console.time("laço");
let s = 0; for (let i = 0; i < 1e6; i++) s += i;
console.timeEnd("laço");
~~~

>💡 ‹console.log({ x, y })› (com chaves) mostra os nomes das variáveis junto dos valores. Simples e muito útil.

## Breakpoints: pare o código e olhe em volta

Logs resolvem muita coisa, mas o depurador é mais poderoso: você **pausa** a execução numa linha e inspeciona todas as variáveis naquele instante.

1. Abra o DevTools (F12) e vá na aba **Sources** (Fontes).
2. Ache o arquivo (Ctrl+P) e clique no número da linha: aparece um marcador azul, o **breakpoint**.
3. Faça a ação na página. Quando a execução chegar na linha, tudo congela.
4. Passe o mouse sobre as variáveis, veja o painel **Scope** e a **Call Stack** (quem chamou quem).
5. Avance: **Step over** (F10) executa a linha; **Step into** (F11) entra na função; **Resume** (F8) continua.

Também dá para escrever ‹debugger;› no código: com o DevTools aberto, a execução para ali. Outros recursos que valem ouro: breakpoints **condicionais** (clique direito na linha: só para quando ‹id === 42›), "pause on exceptions" e, na aba **Network** (Rede), ver cada requisição, o status e a resposta da API.

>! Não deixe ‹debugger› nem ‹console.log› de depuração no código que vai para produção. Um linter (próximo módulo) avisa sobre isso.

## Um método para depurar

1. **Reproduza** o erro de forma confiável.
2. **Leia** a mensagem inteira e vá à linha indicada.
3. **Formule uma hipótese** ("acho que ‹pedido› chega vazio") e verifique com log ou breakpoint.
4. **Reduza** o problema: isole a função, teste com dados mínimos.
5. Corrija **uma coisa por vez** e confirme.

Explicar o problema em voz alta (o famoso "pato de borracha") ou para uma IA também ajuda, desde que você envie a mensagem de erro **completa** e o trecho de código.
`,
  lab: {
    tipo: "js",
    enun: R`As quatro funções abaixo têm bugs clássicos. Rode, leia o console e corrija:

1. ‹media([7, 8, 9])› deve dar ‹8› (está dando ‹NaN›).
2. ‹nomeCompleto({ nome: "Ana" })› deve dar ‹"Ana"›, e ‹nomeCompleto({ nome: "Ana", sobrenome: "Souza" })›, ‹"Ana Souza"› (está aparecendo "undefined").
3. ‹somarPrecos([{ preco: "10.50" }, { preco: "4.50" }])› deve dar o **número** ‹15› (os preços chegam como texto, de um formulário).
4. ‹ordenarNumeros([10, 2, 33])› deve retornar ‹[2, 10, 33]› **sem alterar** o array recebido.`,
    arquivos: { js: R`function media(notas) {
  let soma = 0;
  for (let i = 0; i <= notas.length; i++) {
    soma += notas[i];
  }
  return soma / notas.length;
}

function nomeCompleto(p) {
  return p.nome + " " + p.sobrenome;
}

function somarPrecos(itens) {
  return itens.reduce((total, item) => total + item.preco, 0);
}

function ordenarNumeros(xs) {
  return xs.sort();
}

console.log(media([7, 8, 9]));
console.log(nomeCompleto({ nome: "Ana" }));
console.log(somarPrecos([{ preco: "10.50" }, { preco: "4.50" }]));
console.log(ordenarNumeros([10, 2, 33]));
` },
    sol: { js: R`function media(notas) {
  const soma = notas.reduce((s, n) => s + n, 0);
  return soma / notas.length;
}

function nomeCompleto(p) {
  return [p.nome, p.sobrenome].filter(Boolean).join(" ");
}

function somarPrecos(itens) {
  return itens.reduce((total, item) => total + Number(item.preco), 0);
}

function ordenarNumeros(xs) {
  return xs.toSorted((a, b) => a - b);
}

console.log(media([7, 8, 9]));
console.log(nomeCompleto({ nome: "Ana" }));
console.log(somarPrecos([{ preco: "10.50" }, { preco: "4.50" }]));
console.log(ordenarNumeros([10, 2, 33]));
` },
    dica: R`1) O laço vai até ‹<= length›: o último ‹notas[i]› é ‹undefined›. 2) ‹[p.nome, p.sobrenome].filter(Boolean).join(" ")›. 3) Converta com ‹Number(item.preco)›. 4) ‹toSorted((a, b) => a - b)›.`,
    testes: [
      { d: "media([7, 8, 9]) é 8", f: R`const r = media([7, 8, 9]); return r === 8 || "Recebi " + r;` },
      { d: "nomeCompleto sem e com sobrenome", f: R`const a = nomeCompleto({ nome: "Ana" }), b = nomeCompleto({ nome: "Ana", sobrenome: "Souza" }); return (a === "Ana" && b === "Ana Souza") || "Recebi '" + a + "' e '" + b + "'";` },
      { d: "somarPrecos retorna o número 15", f: R`const r = somarPrecos([{ preco: "10.50" }, { preco: "4.50" }]); return r === 15 || "Recebi " + JSON.stringify(r) + " (" + typeof r + ")";` },
      { d: "ordenarNumeros ordena como número e não altera o original", f: R`const xs = [10, 2, 33]; const r = ordenarNumeros(xs); if (JSON.stringify(r) !== "[2,10,33]") return "Recebi " + JSON.stringify(r); return JSON.stringify(xs) === "[10,2,33]" || "O array original foi alterado";` }
    ]
  },
  quiz: [
    { p: "‹Cannot read properties of undefined (reading 'email')› quer dizer que:", o: ["O objeto antes de .email é undefined", "A propriedade email não existe no objeto", "O email está vazio", "O email não passou na validação"], c: 0, exp: "O erro é ler uma propriedade **de** ‹undefined›: em ‹usuario.email›, quem é ‹undefined› é o ‹usuario›. Se só ‹email› não existisse, o resultado seria ‹undefined›, sem erro." },
    { p: "Quanto é ‹\"10\" + 5› em JavaScript?", o: ["\"105\"", "15", "NaN", "\"10 5\""], c: 0, exp: "Se um dos lados do ‹+› é texto, ele concatena. Converta antes com ‹Number(\"10\")›." },
    { p: "O que faz a instrução ‹debugger;›?", o: ["Liga um modo de depuração permanente", "Pausa a execução ali, se o DevTools estiver aberto", "Mostra todas as variáveis no console", "Desliga as mensagens de erro do console"], c: 1, exp: "Funciona como um breakpoint escrito no código. Sem o DevTools aberto, é ignorada." }
  ],
  pc: [
    "Abra qualquer site, aperte **F12** e explore as abas **Elements**, **Console**, **Sources** e **Network**.",
    "Na aba **Network**, recarregue a página e clique numa requisição: veja **Headers**, **Response** e o tempo em **Timing**.",
    "Crie um arquivo ‹teste.html› com um ‹<script>› contendo um laço e a linha ‹debugger;›. Abra no navegador com o DevTools aberto e use F10/F11 para andar linha a linha, observando o painel **Scope**."
  ],
  links: [
    { t: "Chrome DevTools: depurar JavaScript", u: "https://developer.chrome.com/docs/devtools/javascript" },
    { t: "MDN: console", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/console" },
    { t: "MDN: Referência de erros JavaScript", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Errors" },
    { t: "MDN: Igualdade estrita (===)", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Strict_equality" }
  ]
}

  ]
});
}
