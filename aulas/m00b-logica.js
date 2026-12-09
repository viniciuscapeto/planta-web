{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];
/* ajudante usado nos testes: compara textos sem ligar para acentos, maiúsculas e espaços nas pontas */
const NORM = R`const norm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();`;
M.push({
  id: "logica",
  n: 0,                         /* mesmo n do "comece": a ordenação é estável, então fica logo depois dele (ordem dos scripts) */
  t: "Lógica de programação do zero",
  zona: "js",
  fase: 0,
  resumo: "Para quem nunca programou: o que é um programa, variáveis, contas, condições, repetição, funções, listas e objetos, usando JavaScript no navegador.",
  aulas: [

/* ------------------------------------------------------------------ */
{
  id: "logica-1",
  t: "O que é um programa",
  min: 25,
  body: R`
Se você nunca programou, este módulo é o seu ponto de partida. Não precisa instalar nada: tudo roda aqui no navegador.

## Um programa é uma receita

Pense numa receita de bolo:

1. Ligue o forno em 180 graus.
2. Misture farinha, ovos e açúcar.
3. Coloque na forma.
4. Asse por 40 minutos.

Uma receita é uma **lista de passos**, em uma **ordem** certa. Um programa é exatamente isso: uma lista de instruções que o computador segue.

A diferença é que o computador é um cozinheiro **muito obediente e nada esperto**:

- ele faz **exatamente** o que está escrito, nem mais nem menos;
- ele não adivinha o que você quis dizer;
- ele lê **de cima para baixo**, uma linha de cada vez.

Se a receita disser "asse por 40 minutos" antes de "misture os ingredientes", ele vai assar a forma vazia. Sem reclamar.

## A linguagem: JavaScript

Para dar instruções ao computador, usamos uma **linguagem de programação**. Aqui vamos usar **JavaScript**, a linguagem que todo navegador entende. Tudo o que você aprender neste módulo (a lógica) vale para qualquer outra linguagem: Python, Java, C#. Muda a escrita, a ideia é a mesma.

## Sua primeira instrução: console.log

A instrução ‹console.log(...)› **mostra uma mensagem** na tela (numa área chamada *console*, que é como um caderno de anotações do programa). O texto vai entre aspas.

Aperte **Rodar** no bloco abaixo. Depois mude as frases, troque a ordem das linhas e rode de novo.

~~~live js | seu primeiro programa
console.log("Ligar o forno");
console.log("Misturar os ingredientes");
console.log("Assar por 40 minutos");
~~~

Repare: as mensagens aparecem **na mesma ordem** das linhas. É o computador seguindo a receita de cima para baixo.

## Contas e comentários

O computador também é uma calculadora. Sem aspas, ‹2 + 3› é uma conta; com aspas, ‹"2 + 3"› é só um texto.

~~~live js | conta × texto
// Linhas que começam com duas barras são COMENTÁRIOS.
// O computador ignora: servem para você deixar anotações.
console.log(2 + 3);        // faz a conta: mostra 5
console.log("2 + 3");      // é texto: mostra 2 + 3
console.log(10 * 4);       // o asterisco * é a multiplicação
~~~

>💡 Em programação, ‹*› é multiplicação e ‹/› é divisão. O "x" e o "÷" da escola não existem no teclado do programador.

## Quando o computador não entende

Se você escrever algo fora das regras da linguagem (esquecer uma aspa, errar o nome de uma instrução), o programa para e mostra um **erro**. Isso é normal e acontece com todo mundo, todo dia. O erro não quebra nada: é só o computador dizendo "não entendi esta linha".

~~~js | exemplo com erro (não roda)
consle.log("Oi");   // erro: "consle" não existe (faltou o o)
~~~

A mensagem seria algo como ‹ReferenceError: consle is not defined› ("consle não está definido"). Na aula 10 você vai aprender a ler essas mensagens com calma.

>! O computador diferencia maiúsculas de minúsculas: ‹Console.log› (com C maiúsculo) também dá erro.

## Desafio extra (opcional)

No primeiro bloco, escreva a receita completa de algo que você sabe fazer (um café, um miojo), com pelo menos 6 passos. Depois embaralhe as linhas e veja como o resultado fica sem sentido.
`,
  lab: {
    tipo: "js",
    enun: R`Este programa deveria mostrar a rotina da manhã, mas está **fora de ordem** e falta um passo.

Faça o console mostrar, **nesta ordem**, uma mensagem por linha:

1. ‹Acordar›
2. ‹Escovar os dentes›
3. ‹Tomar café›

Depois, numa quarta linha, mostre **quantos minutos** a rotina leva: são 5 minutos para acordar, 10 para escovar os dentes e 20 para o café. Deixe o computador fazer a conta: escreva ‹console.log(5 + 10 + 20)›.

Aperte **Testar** para conferir.`,
    arquivos: { js: R`// Rotina da manhã: arrume a ordem!
console.log("Tomar café");
console.log("Acordar");
// TODO: falta "Escovar os dentes"
// TODO: mostre a soma dos minutos (5 + 10 + 20)
` },
    sol: { js: R`console.log("Acordar");
console.log("Escovar os dentes");
console.log("Tomar café");
console.log(5 + 10 + 20);
` },
    dica: R`Você pode mover linhas: recorte (Ctrl+X) e cole (Ctrl+V) no lugar certo. Para o passo que falta, copie uma linha existente e troque só o texto entre as aspas.`,
    testes: [
      { d: "mostra os três passos", f: NORM + R`
const logs = t.logs.map(norm);
const falta = ["acordar", "escovar os dentes", "tomar cafe"].filter((p) => !logs.includes(p));
return falta.length === 0 || "Não encontrei no console: " + falta.join(", ") + ". Confira se escreveu igualzinho, entre aspas, dentro de console.log(...).";` },
      { d: "os passos estão na ordem certa", f: NORM + R`
const logs = t.logs.map(norm);
const a = logs.indexOf("acordar"), b = logs.indexOf("escovar os dentes"), c = logs.indexOf("tomar cafe");
if (a < 0 || b < 0 || c < 0) return "Primeiro faça os três passos aparecerem.";
return (a < b && b < c) || "A ordem está trocada. O computador lê de cima para baixo: a linha de Acordar tem que vir primeiro.";` },
      { d: "mostra o total de minutos (35)", f: R`
if (!t.logs.includes("35")) return "Não vi o número 35 no console. Escreva console.log(5 + 10 + 20) sem aspas, para ele fazer a conta.";
return !/["']\s*35\s*["']/.test(t.src.js) || "Deixe o computador fazer a conta: escreva 5 + 10 + 20, e não o 35 pronto.";` }
    ]
  },
  quiz: [
    { p: "Em que ordem o computador executa as linhas de um programa simples?", o: ["De cima para baixo, uma de cada vez", "Na ordem que ele achar melhor", "Todas ao mesmo tempo", "Primeiro as linhas mais curtas, depois as longas"], c: 0, exp: "Sem nenhuma instrução especial, o computador segue as linhas de cima para baixo, como uma receita." },
    { p: "O que ‹console.log(\"4 + 4\")› mostra?", o: ["8", "Um erro", "4 + 4", "\"4 + 4\" com as aspas"], c: 2, exp: "Com aspas é **texto**: o computador mostra exatamente o que está escrito. Sem aspas, ‹console.log(4 + 4)› mostraria 8." },
    { p: "Para que serve uma linha que começa com ‹//›?", o: ["É um comentário: o computador ignora", "Divide um número por outro", "Apaga a linha seguinte", "Marca a linha como a mais importante do programa"], c: 0, exp: "Comentários são anotações para pessoas. O computador pula essas linhas." }
  ],
  links: [
    { t: "MDN: O que é JavaScript?", u: "https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/First_steps/What_is_JavaScript" },
    { t: "MDN: console.log", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/console/log_static" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "logica-2",
  t: "Variáveis e tipos: guardando informação",
  min: 30,
  body: R`
Um programa precisa **lembrar** de coisas: o nome de quem está usando, o preço de um produto, se a pessoa já fez login. Para isso existem as **variáveis**.

## Uma variável é uma caixa com etiqueta

Imagine uma caixa com uma etiqueta escrita "idade". Dentro dela você guarda o número 30. Sempre que precisar da idade, você procura a caixa pela etiqueta.

~~~live js | criando variáveis
let idade = 30;
const nome = "Marina";

console.log(nome);
console.log(idade);
console.log(nome, "tem", idade, "anos");
~~~

Lendo em voz alta: "crie uma caixa chamada ‹idade› e guarde 30 nela". O sinal ‹=› aqui **não é** "igual" da matemática: ele quer dizer **guarde**. O valor da direita vai para a caixa da esquerda.

## let e const

Existem duas palavras para criar variáveis:

- ‹const›: a caixa é **lacrada**. Você guarda um valor e ele não muda mais (constante). Ex.: a data de nascimento de alguém.
- ‹let›: a caixa pode ser **aberta e trocada**. Ex.: o saldo da conta, que muda o tempo todo.

~~~live js | trocando o valor
let saldo = 100;
console.log("Saldo inicial:", saldo);

saldo = 150;              // troca o conteúdo da caixa
console.log("Depois do depósito:", saldo);

saldo = saldo - 30;       // pega o valor atual, tira 30 e guarda de volta
console.log("Depois da compra:", saldo);
~~~

A linha ‹saldo = saldo - 30› assusta no começo, mas leia da direita para a esquerda: "pegue o que está em ‹saldo› (150), tire 30 (dá 120) e guarde em ‹saldo›".

>💡 Regra prática: comece sempre com ‹const›. Se precisar trocar o valor depois, mude para ‹let›. Você talvez veja ‹var› em códigos antigos: é a forma antiga, não use.

## Nomes de variáveis

- Sem espaços e sem acento é mais seguro: ‹precoTotal›, ‹nomeCliente›.
- O costume em JavaScript é juntar as palavras com a primeira letra maiúscula a partir da segunda (‹valorDoFrete›). Isso se chama *camelCase*, porque parece as corcovas de um camelo.
- Não pode começar com número: ‹2nome› dá erro.
- Escolha nomes que expliquem: ‹x› não diz nada; ‹quantidadeDeAlunos› diz tudo.

## Tipos: o que vai dentro da caixa

Cada valor tem um **tipo**. Os três primeiros que você precisa conhecer:

| Tipo | Nome em JS | Exemplos | Para quê |
|---|---|---|---|
| Número | number | ‹30›, ‹-5›, ‹9.99› | contas, quantidades, preços |
| Texto | string | ‹"Marina"›, ‹"olá, tudo bem?"› | nomes, mensagens |
| Verdadeiro/falso | boolean | ‹true›, ‹false› | respostas de sim ou não |

>! Números com casas decimais usam **ponto**, não vírgula: ‹9.99›. E texto sempre vai entre aspas. ‹"30"› (com aspas) é um **texto** que parece número, não um número.

Para descobrir o tipo de um valor, use ‹typeof›:

~~~live js | typeof
console.log(typeof 30);          // number
console.log(typeof "30");        // string (tem aspas!)
console.log(typeof true);        // boolean
console.log(typeof "true");      // string de novo
~~~

O nome "string" vem do inglês "corda, fio": um fio de letras.

## Desafio extra (opcional)

Crie variáveis para descrever um filme de que você gosta: título (texto), ano (número), duração em minutos (número) e se você já assistiu mais de uma vez (booleano). Mostre tudo com ‹console.log›.
`,
  lab: {
    tipo: "js",
    enun: R`Crie três variáveis sobre você (pode inventar os valores):

- ‹nome›, com ‹const›, guardando um **texto** (ex.: ‹"Rafa"›);
- ‹idade›, com ‹let›, guardando um **número** (sem aspas!);
- ‹gostaDeCafe›, com ‹const›, guardando um **booleano** (‹true› ou ‹false›, sem aspas).

Depois, faça o aniversário: **aumente a idade em 1** usando a própria variável (‹idade = idade + 1›). Por fim, mostre no console o nome e a idade nova.`,
    arquivos: { js: R`// TODO: crie a variável nome (texto)

// TODO: crie a variável idade (número)

// TODO: crie a variável gostaDeCafe (true ou false)

// TODO: aniversário! aumente a idade em 1

// TODO: mostre o nome e a idade no console
` },
    sol: { js: R`const nome = "Rafa";
let idade = 29;
const gostaDeCafe = true;

idade = idade + 1;

console.log(nome, "agora tem", idade, "anos");
` },
    dica: R`Modelo: ‹let idade = 29;›. Para o aniversário, leia da direita para a esquerda: ‹idade = idade + 1;› pega a idade atual, soma 1 e guarda de volta. Se der erro "Assignment to constant variable", você criou ‹idade› com ‹const›: troque por ‹let›.`,
    testes: [
      { d: "‹nome› é um texto", f: R`
if (typeof nome === "undefined") return "Não encontrei a variável nome. Escreva: const nome = \"Seu nome\";";
return (typeof nome === "string" && nome.trim() !== "") || "nome deveria ser um texto (entre aspas) e não pode ficar vazio.";` },
      { d: "‹idade› é um número", f: R`
if (typeof idade === "undefined") return "Não encontrei a variável idade.";
if (typeof idade === "string") return "idade virou texto: tire as aspas do número.";
return (typeof idade === "number" && !isNaN(idade)) || "idade deveria ser um número.";` },
      { d: "‹gostaDeCafe› é true ou false", f: R`
if (typeof gostaDeCafe === "undefined") return "Não encontrei a variável gostaDeCafe (repare nas maiúsculas: gostaDeCafe).";
if (typeof gostaDeCafe === "string") return "Você escreveu \"true\" ou \"false\" com aspas: aí vira texto. Tire as aspas.";
return typeof gostaDeCafe === "boolean" || "gostaDeCafe deveria ser true ou false.";` },
      { d: "aumenta a idade em 1 e mostra no console", f: R`
const s = t.src.js.replace(/\/\/.*$/gm, "");
if (!/idade\s*(=\s*idade\s*\+\s*1\b|\+\+|\+=\s*1\b)/.test(s)) return "Faça o aniversário com a própria variável: idade = idade + 1;";
if (typeof idade === "undefined") return "Crie a variável idade primeiro.";
return t.logs.some((l) => l.includes(String(idade))) || "Mostre a idade nova no console (console.log(nome, idade)).";` }
    ]
  },
  quiz: [
    { p: "O que faz a linha ‹let pontos = 10;›?", o: ["Compara pontos com 10", "Mostra 10 na tela", "Cria uma variável chamada pontos e guarda 10 nela", "Soma 10 ao valor que já estava em pontos"], c: 2, exp: "‹let› cria a variável e o ‹=› guarda o valor da direita dentro dela." },
    { p: "Qual é o tipo de ‹\"42\"›?", o: ["number (número)", "boolean", "undefined", "string (texto)"], c: 3, exp: "As aspas transformam qualquer coisa em texto. ‹42› sem aspas é número." },
    { p: "Quando usar ‹let› em vez de ‹const›?", o: ["Sempre", "Quando o valor vai ser trocado depois", "Quando o valor é um texto", "Quando o valor é um número"], c: 1, exp: "‹const› não deixa trocar o valor. Se você precisa reatribuir (um contador, um saldo), use ‹let›." }
  ],
  links: [
    { t: "MDN: Variáveis (primeiros passos)", u: "https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/First_steps/Variables" },
    { t: "MDN: typeof", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/typeof" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "logica-3",
  t: "Operadores e expressões: fazendo contas",
  min: 30,
  body: R`
Uma **expressão** é qualquer pedaço de código que vira um valor. ‹2 + 3› vira 5. ‹preco * 2› vira o dobro do preço. Os símbolos que fazem as contas são os **operadores**.

## As quatro operações (e mais uma)

| Operador | Faz | Exemplo | Resultado |
|---|---|---|---|
| ‹+› | soma | ‹7 + 2› | 9 |
| ‹-› | subtração | ‹7 - 2› | 5 |
| ‹*› | multiplicação | ‹7 * 2› | 14 |
| ‹/› | divisão | ‹7 / 2› | 3.5 |
| ‹%› | resto da divisão | ‹7 % 2› | 1 |

O ‹%› (resto) parece estranho, mas é muito útil. Se 7 balas são divididas entre 2 crianças, cada uma ganha 3 e **sobra 1**. Esse 1 é o resto. Um número é par quando ‹numero % 2› dá 0.

~~~live js | operadores
const balas = 7;
const criancas = 2;

console.log("Divisão:", balas / criancas);
console.log("Sobram:", balas % criancas);
console.log("10 é par?", 10 % 2 === 0);
~~~

## A ordem das contas

Igual na escola: multiplicação e divisão vêm **antes** de soma e subtração. Para mudar a ordem, use **parênteses**.

~~~live js | a ordem importa
console.log(2 + 3 * 4);     // 14: primeiro 3 * 4, depois soma 2
console.log((2 + 3) * 4);   // 20: o parêntese vem primeiro
~~~

>💡 Na dúvida, coloque parênteses. Eles nunca atrapalham e deixam a intenção clara para quem lê.

## Contas com variáveis

O poder aparece quando você mistura operadores e variáveis: muda o valor da variável, e a conta inteira se ajusta sozinha.

~~~live js | conta do mercado
const precoArroz = 25.9;
const precoFeijao = 8.5;
const quantidadeFeijao = 3;

const total = precoArroz + precoFeijao * quantidadeFeijao;
console.log("Total:", total);
~~~

Experimente trocar a quantidade de feijão e rodar de novo.

## Cuidado: + com texto junta, não soma

Quando um dos lados do ‹+› é **texto**, o JavaScript **cola** os dois em vez de somar. Isso se chama *concatenar*.

~~~live js | soma × concatenação
console.log(2 + 2);         // 4
console.log("2" + "2");     // "22": juntou dois textos
console.log("Olá, " + "Ana");
console.log("Nota: " + 10); // juntou texto com número
~~~

Isso é ótimo para montar mensagens e péssimo quando você queria somar. Na próxima aula você vai ver como transformar texto em número.

## Contas com centavos

Computadores guardam números decimais de um jeito que às vezes gera resultados "quase certos":

~~~live js | o famoso 0.1 + 0.2
console.log(0.1 + 0.2);
console.log((0.1 + 0.2).toFixed(2));  // arredonda para 2 casas, como texto
~~~

Não é bug do JavaScript: acontece em quase todas as linguagens. Para mostrar dinheiro, use ‹.toFixed(2)›, que arredonda para duas casas decimais.

## Desafio extra (opcional)

Usando ‹%›, descubra se o ano 2028 é divisível por 4 e se 2026 é. Depois calcule quantas semanas completas e quantos dias sobram em 100 dias.
`,
  lab: {
    tipo: "js",
    enun: R`Um grupo de amigos pediu pizza. Os dados já estão no código: ‹precoPizza› (45), ‹quantidade› (3), ‹taxaEntrega› (8), ‹pessoas› (5) e ‹fatiasPorPizza› (8).

Crie, usando **as variáveis** (não escreva os resultados prontos):

1. ‹total›: o preço das pizzas vezes a quantidade, **mais** a taxa de entrega (deve dar 143);
2. ‹porPessoa›: o total dividido igualmente entre as pessoas (28.6);
3. ‹sobram›: as fatias que sobram quando todas as fatias são divididas igualmente entre as pessoas, sem cortar nenhuma (use ‹%›; deve dar 4).

Mostre os três valores no console.`,
    arquivos: { js: R`const precoPizza = 45;
const quantidade = 3;
const taxaEntrega = 8;
const pessoas = 5;
const fatiasPorPizza = 8;

// TODO: const total = ...
const total = 0;

// TODO: const porPessoa = ...
const porPessoa = 0;

// TODO: const sobram = ...  (dica: total de fatias % pessoas)
const sobram = 0;

console.log("Total:", total);
console.log("Por pessoa:", porPessoa);
console.log("Fatias que sobram:", sobram);
` },
    sol: { js: R`const precoPizza = 45;
const quantidade = 3;
const taxaEntrega = 8;
const pessoas = 5;
const fatiasPorPizza = 8;

const total = precoPizza * quantidade + taxaEntrega;
const porPessoa = total / pessoas;
const sobram = (fatiasPorPizza * quantidade) % pessoas;

console.log("Total:", total);
console.log("Por pessoa:", porPessoa);
console.log("Fatias que sobram:", sobram);
` },
    dica: R`Total: ‹precoPizza * quantidade + taxaEntrega›. Por pessoa: ‹total / pessoas›. Para as fatias, primeiro calcule quantas existem (‹fatiasPorPizza * quantidade›, que dá 24) e depois pegue o resto da divisão por ‹pessoas›. Use parênteses: ‹(fatiasPorPizza * quantidade) % pessoas›.`,
    testes: [
      { d: "‹total› é 143", f: R`
if (total === 495) return "Deu 495: você somou a taxa antes de multiplicar. Repare nos parênteses.";
if (typeof total === "string") return "total virou texto (\"" + total + "\"). Não use aspas nos números.";
return total === 143 || "total deveria ser 143, mas está " + total + ".";` },
      { d: "‹porPessoa› é 28.6", f: R`
if (Math.abs(porPessoa - 136.6) < 0.001) return "Deu 136.6: a divisão aconteceu antes da soma. Divida o total já calculado: total / pessoas.";
return Math.abs(porPessoa - 28.6) < 0.001 || "porPessoa deveria ser 28.6, mas está " + porPessoa + ".";` },
      { d: "‹sobram› é 4", f: R`
if (sobram === 4.8) return "Deu 4.8: isso é a divisão (/). O que sobra é o resto, com %.";
return sobram === 4 || "sobram deveria ser 4 (24 fatias entre 5 pessoas: cada uma come 4 e sobram 4). Está " + sobram + ".";` },
      { d: "usa as variáveis, não os números prontos", f: R`
const s = t.src.js.replace(/\/\/.*$/gm, "");
return !/\b(143|28\.6)\b/.test(s) || "Calcule com as variáveis em vez de escrever o resultado pronto: se o preço mudar, a conta tem que se ajustar sozinha.";` }
    ]
  },
  quiz: [
    { p: "Quanto vale ‹10 + 2 * 3›?", o: ["16", "36", "15", "18"], c: 0, exp: "Multiplicação primeiro: 2 * 3 = 6; depois 10 + 6 = 16. Para dar 36 seria preciso ‹(10 + 2) * 3›." },
    { p: "Quanto vale ‹17 % 5›?", o: ["3.4", "2", "3", "0"], c: 1, exp: "17 dividido por 5 dá 3 e sobram 2. O ‹%› devolve o que sobra." },
    { p: "O que aparece com ‹console.log(\"5\" + 5)›?", o: ["10", "Um erro", "55", "\"5 5\", com um espaço"], c: 2, exp: "Um dos lados é texto, então o ‹+› junta: \"5\" com 5 vira \"55\"." }
  ],
  links: [
    { t: "MDN: Matemática básica em JavaScript", u: "https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/First_steps/Math" },
    { t: "MDN: Precedência de operadores", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Operator_precedence" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "logica-4",
  t: "Entrada e saída: conversando com o programa",
  min: 30,
  body: R`
Quase todo programa faz três coisas: **recebe** dados (entrada), **processa** (as contas e decisões) e **mostra** um resultado (saída). Uma maquininha de cartão recebe o valor e a senha, confere com o banco e imprime o comprovante.

| Etapa | Na maquininha | No nosso código |
|---|---|---|
| Entrada | valor digitado, senha | variáveis com os dados recebidos |
| Processamento | confere saldo, calcula parcelas | contas, condições, repetições |
| Saída | comprovante impresso | ‹console.log›, texto na página |

## Saída: console.log com várias coisas

O ‹console.log› aceita vários valores separados por vírgula e coloca um espaço entre eles. Você também pode montar a frase com ‹+›.

~~~live js | duas formas de montar a mensagem
const produto = "Caderno";
const preco = 12.5;

console.log("Produto:", produto, "custa", preco);
console.log("Produto: " + produto + " custa R$ " + preco.toFixed(2));
~~~

Na segunda forma, lembre de colocar os **espaços dentro das aspas**: ‹"custa" + preco› sairia grudado ("custa12.5").

## Entrada: de onde vêm os dados

Num site de verdade, os dados chegam de um formulário que a pessoa preenche, de um arquivo ou da internet. Você vai ver isso nos próximos módulos. Por enquanto, nos laboratórios, **os dados já vêm prontos em variáveis**, como se alguém tivesse acabado de digitar. O enunciado diz o nome delas.

## Tudo que se digita é texto

Aqui está a pegadinha mais comum de quem começa: o que a pessoa digita num formulário chega como **texto**, mesmo que sejam números. ‹"31"› não é 31.

~~~live js | o problema
const idadeDigitada = "31";   // veio de um formulário: é texto!
console.log(idadeDigitada + 10);   // 3110 ?!
~~~

A solução é **converter** o texto em número com ‹Number(...)›:

~~~live js | a solução
const idadeDigitada = "31";
const idade = Number(idadeDigitada);

console.log(idade + 10);              // 41
console.log(typeof idadeDigitada, typeof idade);
console.log(Number("abc"));           // NaN: não deu para converter
~~~

‹NaN› quer dizer *Not a Number* ("não é um número"). Quando aparecer, é sinal de que alguma conversão ou conta recebeu algo que não era número.

O caminho contrário também existe: ‹String(41)› vira o texto ‹"41"›, e ‹numero.toFixed(2)› vira um texto com duas casas decimais.

>💡 Uma boa prática: converta **logo na entrada**, numa variável nova, e daí em diante use só a versão número.

## Desafio extra (opcional)

Crie ‹const alturaDigitada = "1.75"› e ‹const pesoDigitado = "70"›. Converta para número e calcule o IMC (peso dividido pela altura ao quadrado: ‹peso / (altura * altura)›). Mostre com duas casas decimais.
`,
  lab: {
    tipo: "js",
    setup: R`const nomeDigitado = "Carla";
const idadeDigitada = "31";`,
    enun: R`Imagine que alguém acabou de preencher um formulário. Os dados **já existem** em duas variáveis (você não as vê no código, mas pode usá-las):

- ‹nomeDigitado›: o nome digitado (texto), que é ‹"Carla"›;
- ‹idadeDigitada›: a idade digitada, que **também é texto**: ‹"31"›.

Faça o programa mostrar exatamente estas duas linhas no console:

1. ‹Olá, Carla!›
2. ‹Daqui a 10 anos, Carla terá 41 anos.›

Use as variáveis (não escreva "Carla" nem "41" direto no código) e converta a idade com ‹Number(...)›.`,
    arquivos: { js: R`// As variáveis nomeDigitado e idadeDigitada já existem.
console.log(nomeDigitado);   // confira o que chegou

// TODO: converta a idade para número
// TODO: mostre "Olá, Carla!"
// TODO: mostre "Daqui a 10 anos, Carla terá 41 anos."
console.log("Daqui a 10 anos, " + nomeDigitado + " terá " + (idadeDigitada + 10) + " anos.");
` },
    sol: { js: R`const idade = Number(idadeDigitada);
const idadeFutura = idade + 10;

console.log("Olá, " + nomeDigitado + "!");
console.log("Daqui a 10 anos, " + nomeDigitado + " terá " + idadeFutura + " anos.");
` },
    dica: R`Crie ‹const idade = Number(idadeDigitada);›. Monte as frases com ‹+›, cuidando dos espaços e da pontuação: ‹"Olá, " + nomeDigitado + "!"›. Se aparecer 3110, você somou o texto: use a variável convertida.`,
    testes: [
      { d: "mostra \"Olá, Carla!\"", f: R`
const ok = t.logs.some((l) => l.trim() === "Olá, Carla!");
if (ok) return true;
if (t.logs.some((l) => /ol[aá]/i.test(l) && l.includes("Carla"))) return "Quase: confira vírgula, espaço e ponto de exclamação. Deve ser exatamente: Olá, Carla!";
return "Não encontrei a linha Olá, Carla! no console.";` },
      { d: "soma a idade como número (41, e não 3110)", f: R`
if (t.has("3110")) return "Apareceu 3110: o + juntou textos. Converta antes: const idade = Number(idadeDigitada);";
return t.has("41") || "Não vi o 41 no console.";` },
      { d: "mostra a frase completa", f: R`
return t.logs.some((l) => l.trim() === "Daqui a 10 anos, Carla terá 41 anos.") || "Confira a frase letra por letra, com espaços e o ponto final: Daqui a 10 anos, Carla terá 41 anos.";` },
      { d: "usa as variáveis de entrada", f: R`
const s = t.src.js.replace(/\/\/.*$/gm, "");
if (/Carla/.test(s)) return "Não escreva Carla no código: use a variável nomeDigitado (se outra pessoa preencher o formulário, a frase tem que mudar).";
if (/\b41\b/.test(s)) return "Não escreva 41 pronto: calcule a partir de idadeDigitada.";
return /Number\s*\(/.test(s) || "Use Number(idadeDigitada) para converter o texto em número.";` }
    ]
  },
  quiz: [
    { p: "Um formulário entregou ‹\"8\"› (texto). O que dá ‹\"8\" + 2›?", o: ["10", "NaN", "\"82\"", "\"10\""], c: 2, exp: "Texto + número junta os dois. Converta antes: ‹Number(\"8\") + 2› dá 10." },
    { p: "O que significa ‹NaN›?", o: ["Número negativo", "Not a Number: uma conta ou conversão não resultou em número", "Variável vazia", "Um número grande demais para caber na variável"], c: 1, exp: "Aparece, por exemplo, em ‹Number(\"abc\")›. É um aviso de que algo não era número." },
    { p: "O que ‹(9.5).toFixed(2)› devolve?", o: ["O número 9.5", "O número 10", "O texto \"9.5\"", "O texto \"9.50\""], c: 3, exp: "‹toFixed› arredonda e devolve **texto** com aquela quantidade de casas decimais. Ótimo para mostrar dinheiro." }
  ],
  links: [
    { t: "MDN: Number()", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Number/Number" },
    { t: "MDN: Strings (primeiros passos)", u: "https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/First_steps/Strings" },
    { t: "MDN: toFixed", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Number/toFixed" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "logica-5",
  t: "Condições: tomando decisões",
  min: 35,
  body: R`
Até agora, o programa fazia sempre a mesma coisa. Mas a vida é cheia de decisões: **se** estiver chovendo, levo guarda-chuva; **senão**, levo óculos de sol. Em programação, isso é o ‹if› (se) e o ‹else› (senão).

~~~live js | if e else
const chovendo = true;

if (chovendo) {
  console.log("Leve o guarda-chuva");
} else {
  console.log("Leve os óculos de sol");
}
console.log("Bom passeio!");
~~~

Troque ‹true› por ‹false› e rode. O que está entre as chaves ‹{ }› só roda quando a condição é verdadeira. A última linha, fora do ‹if›, roda sempre.

## Comparações: perguntas de sim ou não

Uma condição é uma pergunta cuja resposta é ‹true› ou ‹false›:

| Operador | Pergunta | Exemplo verdadeiro |
|---|---|---|
| ‹===› | é igual? | ‹5 === 5› |
| ‹!==› | é diferente? | ‹5 !== 3› |
| ‹>› | é maior? | ‹7 > 3› |
| ‹<› | é menor? | ‹2 < 9› |
| ‹>=› | é maior ou igual? | ‹7 >= 7› |
| ‹<=› | é menor ou igual? | ‹6 <= 7› |

>! Um ‹=› **guarda** um valor; três ‹===› **comparam**. Escrever ‹if (idade = 18)› é um erro clássico: em vez de perguntar, você troca a idade para 18. Existe também o ‹==› (dois sinais), que compara de um jeito mais "frouxo"; prefira sempre o ‹===›.

## Mais de dois caminhos: else if

~~~live js | faixas de temperatura
const temperatura = 24;

if (temperatura >= 30) {
  console.log("Calor! Beba água.");
} else if (temperatura >= 18) {
  console.log("Clima agradável.");
} else {
  console.log("Frio: leve um casaco.");
}
~~~

O computador testa de cima para baixo e **para no primeiro que der verdadeiro**. Por isso a ordem importa: se a pergunta ‹>= 18› viesse primeiro, 35 graus seria "clima agradável".

## Juntando perguntas: e, ou, não

- ‹&&› (**e**): verdadeiro só se **as duas** forem verdadeiras. "Tem ingresso **e** tem mais de 16 anos."
- ‹||› (**ou**): verdadeiro se **pelo menos uma** for verdadeira. "É fim de semana **ou** é feriado."
- ‹!› (**não**): inverte. ‹!chovendo› é "não está chovendo".

~~~live js | && || !
const idade = 15;
const comResponsavel = true;
const fimDeSemana = false;
const feriado = true;

console.log("Pode entrar:", idade >= 16 || comResponsavel);
console.log("Dia de folga:", fimDeSemana || feriado);
console.log("Dia útil:", !(fimDeSemana || feriado));
console.log("Adulto e sozinho:", idade >= 18 && !comResponsavel);
~~~

## Uma prévia de função

Nos laboratórios a partir de agora, o código fica dentro de uma **função**: uma "máquina" com nome, que recebe valores (entre parênteses) e devolve uma resposta com ‹return›. Você vai estudar funções a fundo na aula 7. Por enquanto, basta saber:

~~~live js | uma máquina de decisão
function podeVotar(idade) {
  if (idade >= 16) {
    return "Pode votar";
  }
  return "Ainda não pode votar";
}

console.log(podeVotar(20));
console.log(podeVotar(12));
~~~

‹return› entrega a resposta e **encerra** a função ali mesmo: as linhas de baixo não rodam. Por isso o segundo ‹return› só acontece quando o ‹if› não entrou.

## Desafio extra (opcional)

Escreva uma condição que diga se um ano é bissexto: ele é divisível por 4 **e** não é divisível por 100, **ou** é divisível por 400. Teste com 2024, 1900 e 2000 (sim, não, sim).
`,
  lab: {
    tipo: "js",
    enun: R`Complete duas funções.

**1. ‹situacao(nota, faltas)›** devolve (com ‹return›) a situação de um aluno:

- mais de 10 faltas: ‹"Reprovado por faltas"› (vale mesmo com nota alta);
- senão, nota 7 ou mais: ‹"Aprovado"›;
- senão, nota 5 ou mais: ‹"Recuperação"›;
- senão: ‹"Reprovado"›.

**2. ‹podeEntrar(idade, comResponsavel)›** devolve ‹true› ou ‹false›: pode entrar quem tem **18 anos ou mais**, ou quem tem **14 anos ou mais e** está com responsável.`,
    arquivos: { js: R`function situacao(nota, faltas) {
  // TODO: falta tratar faltas e recuperação
  if (nota > 7) {
    return "Aprovado";
  }
  return "Reprovado";
}

function podeEntrar(idade, comResponsavel) {
  // TODO: use >=, && e ||
  return idade >= 18;
}

console.log(situacao(8, 2));
console.log(podeEntrar(15, true));
` },
    sol: { js: R`function situacao(nota, faltas) {
  if (faltas > 10) {
    return "Reprovado por faltas";
  } else if (nota >= 7) {
    return "Aprovado";
  } else if (nota >= 5) {
    return "Recuperação";
  } else {
    return "Reprovado";
  }
}

function podeEntrar(idade, comResponsavel) {
  return idade >= 18 || (idade >= 14 && comResponsavel);
}

console.log(situacao(8, 2));
console.log(podeEntrar(15, true));
` },
    dica: R`Comece pelo caso das faltas, porque ele vence todos os outros: ‹if (faltas > 10) { return "Reprovado por faltas"; }›. Depois use ‹else if› para as notas, da maior para a menor. Em ‹podeEntrar›, os parênteses ajudam: ‹idade >= 18 || (idade >= 14 && comResponsavel)›.`,
    testes: [
      { d: "nota 8 aprova, e nota 7 também", f: NORM + R`
if (norm(situacao(8, 2)) !== "aprovado") return "situacao(8, 2) deveria ser Aprovado, veio: " + situacao(8, 2);
return norm(situacao(7, 0)) === "aprovado" || "situacao(7, 0) deveria ser Aprovado, veio: " + situacao(7, 0) + ". Nota 7 também aprova: use >= em vez de >.";` },
      { d: "nota de 5 a 6.9 fica de recuperação", f: NORM + R`
const a = situacao(6, 3), b = situacao(5, 0);
return (norm(a) === "recuperacao" && norm(b) === "recuperacao") || "situacao(6, 3) e situacao(5, 0) deveriam ser Recuperação. Vieram: " + a + " e " + b;` },
      { d: "menos de 5 reprova", f: NORM + R`
return norm(situacao(3, 0)) === "reprovado" || "situacao(3, 0) deveria ser Reprovado, veio: " + situacao(3, 0);` },
      { d: "mais de 10 faltas reprova, mesmo com nota alta", f: NORM + R`
const r = situacao(9.5, 15);
if (norm(r) === "aprovado") return "situacao(9.5, 15) deu Aprovado. Teste as faltas ANTES das notas: o primeiro if verdadeiro vence.";
if (norm(situacao(9, 10)) !== "aprovado") return "Com exatamente 10 faltas ainda pode passar (a regra é MAIS de 10). situacao(9, 10) veio: " + situacao(9, 10);
return norm(r) === "reprovado por faltas" || "situacao(9.5, 15) deveria ser Reprovado por faltas, veio: " + r;` },
      { d: "‹podeEntrar› combina idade e responsável", f: R`
const casos = [[20, false, true], [18, false, true], [15, true, true], [14, true, true], [15, false, false], [12, true, false]];
for (const [idade, resp, esperado] of casos) {
  const r = podeEntrar(idade, resp);
  if (r !== esperado) return "podeEntrar(" + idade + ", " + resp + ") deveria ser " + esperado + ", veio " + r + ".";
}
return true;` }
    ]
  },
  quiz: [
    { p: "Qual a diferença entre ‹=› e ‹===›?", o: ["‹=› guarda um valor; ‹===› compara", "‹===› guarda o valor com o tipo; ‹=› guarda só o valor", "‹===› é só para textos", "Nenhuma: os dois comparam, mas ‹===› é mais rápido"], c: 0, exp: "‹x = 5› coloca 5 em x. ‹x === 5› pergunta se x vale 5 e devolve true ou false." },
    { p: "Com ‹idade = 16›, quanto vale ‹idade >= 18 || idade >= 16›?", o: ["false", "16", "true", "Um erro, porque ‹||› só aceita textos"], c: 2, exp: "Com ‹||› basta uma parte ser verdadeira. ‹16 >= 16› é verdadeiro." },
    { p: "Num ‹if / else if / else›, quantos blocos rodam?", o: ["Todos os verdadeiros", "Só o primeiro cuja condição é verdadeira (ou o else)", "Sempre o último", "Os dois primeiros que forem verdadeiros"], c: 1, exp: "Assim que uma condição dá verdadeira, o bloco dela roda e o resto é pulado. Por isso a ordem das perguntas importa." }
  ],
  links: [
    { t: "MDN: Tomando decisões no seu código", u: "https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/Building_blocks/conditionals" },
    { t: "MDN: if...else", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/if...else" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "logica-6",
  t: "Repetição: fazendo de novo sem copiar e colar",
  min: 35,
  body: R`
Imagine mostrar os números de 1 a 100. Escrever 100 linhas de ‹console.log› seria um tédio. Os **laços** (ou *loops*) mandam o computador repetir um bloco de código. É como a instrução de uma receita: "bata a massa **até ficar lisa**" ou "dê **10** voltas na quadra".

## for: quando você sabe quantas vezes

~~~live js | contando de 1 a 5
for (let i = 1; i <= 5; i++) {
  console.log("Volta número", i);
}
console.log("Acabou!");
~~~

O ‹for› tem três partes, separadas por ponto e vírgula:

1. ‹let i = 1›: **começo**. Cria um contador ‹i› valendo 1.
2. ‹i <= 5›: **condição para continuar**. Antes de cada volta, pergunta: "‹i› ainda é menor ou igual a 5?" Se não for, o laço termina.
3. ‹i++›: **passo**. Depois de cada volta, soma 1 em ‹i› (‹i++› é um atalho para ‹i = i + 1›).

Mude o 5 para 10, ou o ‹i++› para ‹i = i + 2›, e veja o que acontece.

## Acumulando: o padrão mais útil

Muitas vezes você usa o laço para **juntar** um resultado: uma soma, uma contagem. A receita é sempre a mesma: crie uma variável antes do laço, atualize dentro dele e use depois.

~~~live js | somando de 1 a 10
let soma = 0;                  // 1. começa vazio
for (let i = 1; i <= 10; i++) {
  soma = soma + i;             // 2. acumula a cada volta
}
console.log("Soma:", soma);    // 3. usa o resultado
~~~

## while: quando você não sabe quantas vezes

O ‹while› (enquanto) repete **enquanto** a condição for verdadeira. Use quando o número de voltas depende do que acontece: "enquanto não juntar o dinheiro, continue guardando".

~~~live js | juntando para uma bicicleta
const preco = 1200;
let guardado = 0;
let meses = 0;

while (guardado < preco) {
  guardado = guardado + 250;   // guarda 250 por mês
  meses = meses + 1;
}
console.log("Meses necessários:", meses);
console.log("Valor juntado:", guardado);
~~~

## Quando parar: o laço infinito

Todo laço precisa de um jeito de **terminar**. Se a condição nunca ficar falsa, ele roda para sempre e trava a página:

~~~js | NÃO rode isto
let n = 1;
while (n > 0) {
  console.log(n);
  n = n + 1;   // n só cresce: n > 0 é sempre verdade
}
~~~

>! Antes de rodar um laço, pergunte: "o que muda a cada volta, e isso leva a condição a ficar falsa?". Se você esquecer o ‹i++› ou o ‹meses = meses + 1›, o laço nunca termina. Se a página travar num laboratório, recarregue (F5): seu código fica salvo.

## Repetição com decisão

Dentro de um laço você pode usar ‹if›. Aqui, só os números pares:

~~~live js | for + if
for (let i = 1; i <= 10; i++) {
  if (i % 2 === 0) {
    console.log(i, "é par");
  }
}
~~~

## Desafio extra (opcional)

Mostre a tabuada do 7 (de 7 x 1 até 7 x 10) no formato ‹7 x 3 = 21›. Depois, faça uma contagem regressiva de 10 até 1 terminando com "Feliz Ano Novo!" (dica: comece em 10 e use ‹i--›).
`,
  lab: {
    tipo: "js",
    enun: R`Complete as duas funções usando laços.

**1. ‹somaAte(n)›** devolve a soma de todos os números de 1 até ‹n›. Exemplo: ‹somaAte(4)› é 1 + 2 + 3 + 4 = **10**. Use ‹for›. Se ‹n› for 0, devolve 0.

**2. ‹mesesParaJuntar(meta, porMes)›** devolve **quantos meses** leva para juntar pelo menos ‹meta› reais guardando ‹porMes› por mês. Exemplo: meta 1000 guardando 300 por mês leva **4** meses (300, 600, 900, 1200). Use ‹while›.

>! Cuidado com laço infinito: garanta que algo muda a cada volta.`,
    arquivos: { js: R`function somaAte(n) {
  let soma = 0;
  // TODO: um for de 1 até n, acumulando em soma
  return soma;
}

function mesesParaJuntar(meta, porMes) {
  let guardado = 0;
  let meses = 0;
  // TODO: while (guardado < meta) { ... }
  return meses;
}

console.log(somaAte(4));
console.log(mesesParaJuntar(1000, 300));
` },
    sol: { js: R`function somaAte(n) {
  let soma = 0;
  for (let i = 1; i <= n; i++) {
    soma = soma + i;
  }
  return soma;
}

function mesesParaJuntar(meta, porMes) {
  let guardado = 0;
  let meses = 0;
  while (guardado < meta) {
    guardado = guardado + porMes;
    meses = meses + 1;
  }
  return meses;
}

console.log(somaAte(4));
console.log(mesesParaJuntar(1000, 300));
` },
    dica: R`Para a soma: ‹for (let i = 1; i <= n; i++) { soma = soma + i; }›. Repare no ‹<=›: com ‹<› o último número fica de fora. No ‹while›, a cada volta some ‹porMes› ao ‹guardado› e 1 aos ‹meses›.`,
    testes: [
      { d: "‹somaAte(4)› é 10", f: R`
const r = somaAte(4);
if (r === 6) return "Deu 6: o 4 ficou de fora. Use i <= n em vez de i < n.";
return r === 10 || "somaAte(4) deveria ser 10, veio " + r + ".";` },
      { d: "‹somaAte› funciona com 100 e com 0", f: R`
const a = somaAte(100), b = somaAte(0);
return (a === 5050 && b === 0) || "somaAte(100) deveria ser 5050 (veio " + a + ") e somaAte(0) deveria ser 0 (veio " + b + ").";` },
      { d: "‹mesesParaJuntar(1000, 300)› é 4", f: R`
const r = mesesParaJuntar(1000, 300);
if (r === 3) return "Deu 3, mas com 3 meses você tem só 900. Continue enquanto guardado < meta.";
return r === 4 || "mesesParaJuntar(1000, 300) deveria ser 4, veio " + r + ".";` },
      { d: "conta certo quando bate exato ou basta 1 mês", f: R`
const a = mesesParaJuntar(900, 300), b = mesesParaJuntar(100, 500);
if (a === 4) return "mesesParaJuntar(900, 300) deu 4, mas com 3 meses você já tem 900, que é a meta. A condição deve ser guardado < meta (e não <=).";
return (a === 3 && b === 1) || "mesesParaJuntar(900, 300) deveria ser 3 (veio " + a + ") e mesesParaJuntar(100, 500) deveria ser 1 (veio " + b + ").";` }
    ]
  },
  quiz: [
    { p: "Quantas vezes roda ‹for (let i = 0; i < 3; i++)›?", o: ["2", "4", "Infinitas, porque i nunca chega a 3", "3"], c: 3, exp: "i vale 0, 1 e 2. Quando chega a 3, ‹3 < 3› é falso e o laço para: três voltas." },
    { p: "Quando o ‹while› é mais indicado que o ‹for›?", o: ["Quando o laço tem if dentro", "Nunca", "Quando é preciso percorrer uma lista", "Quando você não sabe de antemão quantas voltas serão"], c: 3, exp: "O ‹for› brilha quando o número de voltas é conhecido. O ‹while› repete até uma situação mudar." },
    { p: "Por que este laço nunca termina? ‹let x = 0; while (x < 5) { console.log(x); }›", o: ["Porque x começa em 0", "Porque falta um else", "Porque o while precisa de um for por dentro", "Porque x nunca muda, então x < 5 é sempre verdade"], c: 3, exp: "Nada dentro do laço altera ‹x›. Faltou ‹x++›." }
  ],
  links: [
    { t: "MDN: Laços de repetição", u: "https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/Building_blocks/Looping_code" },
    { t: "MDN: for", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/for" },
    { t: "MDN: while", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/while" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "logica-7",
  t: "Funções: dividindo o problema em pedaços",
  min: 35,
  body: R`
Uma **função** é um pedaço de código com nome, que você escreve uma vez e usa quantas vezes quiser. Pense num liquidificador: você coloca ingredientes (a **entrada**), ele faz o trabalho e devolve o suco (a **saída**). Você não precisa saber como o motor funciona toda vez que faz um suco.

## Anatomia de uma função

~~~live js | criando e usando
function dobro(numero) {
  const resultado = numero * 2;
  return resultado;
}

console.log(dobro(5));
console.log(dobro(21));
const x = dobro(dobro(3));   // a saída de uma vira entrada da outra
console.log(x);
~~~

- ‹function dobro›: cria uma função chamada ‹dobro›;
- ‹(numero)›: o **parâmetro**, a "vaga" para o valor que vai entrar;
- ‹return resultado›: **devolve** a resposta para quem chamou;
- ‹dobro(5)›: **chama** (usa) a função; o 5 é o **argumento**, o valor que ocupa a vaga ‹numero›.

Escrever a função não faz nada acontecer. Ela só roda quando alguém **chama** pelo nome, com parênteses.

## Vários parâmetros

~~~live js | dois parâmetros
function areaRetangulo(largura, altura) {
  return largura * altura;
}

console.log(areaRetangulo(3, 4));
console.log(areaRetangulo(10, 2.5));
~~~

A ordem importa: o primeiro valor vai para o primeiro parâmetro, o segundo para o segundo.

## return × console.log

Esta é a confusão número 1 de quem começa:

- ‹console.log› **mostra** na tela. É para pessoas lerem.
- ‹return› **devolve** o valor para o programa continuar usando.

~~~live js | a diferença
function somaQueMostra(a, b) {
  console.log(a + b);       // só mostra
}
function somaQueDevolve(a, b) {
  return a + b;             // devolve
}

const r1 = somaQueMostra(2, 3);
const r2 = somaQueDevolve(2, 3);
console.log("r1:", r1);     // undefined: nada foi devolvido!
console.log("r2:", r2);
~~~

Uma função sem ‹return› devolve ‹undefined› ("indefinido", nada). Se você precisa usar o resultado depois (numa conta, num ‹if›), use ‹return›.

## Por que dividir em funções

Problemas grandes ficam fáceis quando quebrados em pedaços pequenos, cada um com um nome claro. Compare:

~~~live js | um problema, três funções pequenas
function precoComDesconto(preco, porcentagem) {
  return preco - preco * porcentagem / 100;
}
function temFreteGratis(valor) {
  return valor >= 100;
}
function resumoDaCompra(preco) {
  const final = precoComDesconto(preco, 10);
  if (temFreteGratis(final)) {
    return "Paga " + final + " com frete grátis";
  }
  return "Paga " + final + " mais o frete";
}

console.log(resumoDaCompra(200));
console.log(resumoDaCompra(50));
~~~

Cada função faz **uma coisa só** e tem nome de verbo ou de pergunta. A função ‹resumoDaCompra› lê quase como português. Se a regra do frete mudar, você mexe num lugar só.

>💡 Uma boa função cabe na tela sem rolar, tem um nome que diz o que ela faz e não depende de variáveis "soltas" fora dela: tudo que ela precisa entra pelos parâmetros.

## Desafio extra (opcional)

Crie ‹celsiusParaFahrenheit(c)› (a fórmula é ‹c * 9 / 5 + 32›) e ‹estaFervendo(c)›, que devolve ‹true› se ‹c› for 100 ou mais. Depois use as duas numa terceira função que monta uma frase.
`,
  lab: {
    tipo: "js",
    enun: R`Uma loja online precisa de três funções. Todas devem **devolver** o resultado com ‹return› (não basta mostrar com ‹console.log›).

1. ‹aplicarDesconto(valor, porcentagem)›: devolve o valor com o desconto. ‹aplicarDesconto(100, 10)› é **90**.
2. ‹calcularFrete(valor)›: devolve **0** se o valor for 200 ou mais (frete grátis); senão, devolve **25**.
3. ‹totalDaCompra(preco, quantidade, porcentagem)›: multiplica preço por quantidade, aplica o desconto e soma o frete calculado sobre o valor **já com desconto**. **Use as duas funções anteriores** dentro dela.

Exemplo: ‹totalDaCompra(50, 2, 10)›: 50 x 2 = 100; com 10% de desconto, 90; frete 25; total **115**.`,
    arquivos: { js: R`function aplicarDesconto(valor, porcentagem) {
  // TODO: devolva o valor menos a porcentagem
  console.log(valor - valor * porcentagem / 100);
}

function calcularFrete(valor) {
  // TODO: 0 se valor >= 200, senão 25
}

function totalDaCompra(preco, quantidade, porcentagem) {
  // TODO: use aplicarDesconto e calcularFrete
}

console.log(totalDaCompra(50, 2, 10));
` },
    sol: { js: R`function aplicarDesconto(valor, porcentagem) {
  return valor - valor * porcentagem / 100;
}

function calcularFrete(valor) {
  if (valor >= 200) {
    return 0;
  }
  return 25;
}

function totalDaCompra(preco, quantidade, porcentagem) {
  const subtotal = preco * quantidade;
  const comDesconto = aplicarDesconto(subtotal, porcentagem);
  return comDesconto + calcularFrete(comDesconto);
}

console.log(totalDaCompra(50, 2, 10));
` },
    dica: R`Troque o ‹console.log(...)› de ‹aplicarDesconto› por ‹return ...›. Em ‹totalDaCompra›, faça em passos: ‹const subtotal = preco * quantidade;›, ‹const comDesconto = aplicarDesconto(subtotal, porcentagem);› e ‹return comDesconto + calcularFrete(comDesconto);›.`,
    testes: [
      { d: "‹aplicarDesconto› devolve o valor", f: R`
const r = aplicarDesconto(100, 10);
if (r === undefined) return "aplicarDesconto(100, 10) devolveu undefined: faltou o return? console.log só mostra, não devolve.";
if (r === 10) return "Deu 10: isso é o valor do desconto. Devolva o valor MENOS o desconto.";
return (r === 90 && aplicarDesconto(80, 25) === 60) || "aplicarDesconto(100, 10) deveria ser 90 (veio " + r + ") e aplicarDesconto(80, 25) deveria ser 60.";` },
      { d: "‹calcularFrete›: grátis a partir de 200", f: R`
const a = calcularFrete(250), b = calcularFrete(200), c = calcularFrete(199);
if (a === undefined) return "calcularFrete devolveu undefined: faltou o return?";
if (b === 25) return "calcularFrete(200) deu 25, mas 200 já tem frete grátis: use >=.";
return (a === 0 && b === 0 && c === 25) || "Esperava 0, 0 e 25 para 250, 200 e 199. Veio: " + a + ", " + b + ", " + c + ".";` },
      { d: "‹totalDaCompra(50, 2, 10)› é 115", f: R`
const r = totalDaCompra(50, 2, 10);
if (r === undefined) return "totalDaCompra devolveu undefined: faltou o return?";
if (r === 125) return "Deu 125: faltou aplicar o desconto.";
return r === 115 || "totalDaCompra(50, 2, 10) deveria ser 115, veio " + r + ".";` },
      { d: "frete calculado depois do desconto", f: R`
const a = totalDaCompra(100, 3, 0), b = totalDaCompra(110, 2, 20);
if (b === 176) return "totalDaCompra(110, 2, 20) deu 176: o frete foi calculado antes do desconto. Com desconto fica 176, que é menos de 200, então paga frete: 201.";
return (a === 300 && b === 201) || "totalDaCompra(100, 3, 0) deveria ser 300 (veio " + a + ") e totalDaCompra(110, 2, 20) deveria ser 201 (veio " + b + ").";` },
      { d: "‹totalDaCompra› reaproveita as outras funções", f: R`
const s = t.src.js.replace(/\/\/.*$/gm, "");
const corpo = s.slice(s.indexOf("function totalDaCompra"));
return (/aplicarDesconto\s*\(/.test(corpo) && /calcularFrete\s*\(/.test(corpo)) || "Dentro de totalDaCompra, chame aplicarDesconto(...) e calcularFrete(...) em vez de repetir as contas.";` }
    ]
  },
  quiz: [
    { p: "Em ‹function saudar(nome) { ... }› e ‹saudar(\"Lia\")›, o que é ‹nome›?", o: ["O argumento", "O retorno", "Uma variável global que vale \"Lia\" no programa todo", "O parâmetro: a vaga que recebe \"Lia\""], c: 3, exp: "O parâmetro é a variável declarada na função. O valor passado na chamada (\"Lia\") é o argumento." },
    { p: "O que uma função sem ‹return› devolve?", o: ["undefined", "0", "O último console.log", "null"], c: 0, exp: "Sem ‹return›, o resultado da chamada é ‹undefined›. Mostrar com ‹console.log› não é devolver." },
    { p: "Qual a principal vantagem de dividir um programa em funções pequenas?", o: ["Ele roda mais rápido", "Cada parte fica simples, com nome claro, e pode ser reaproveitada e testada separadamente", "Ocupa menos memória", "Esconde o código de quem for ler o programa"], c: 1, exp: "Funções organizam o raciocínio: você resolve pedaços pequenos e monta a solução juntando os pedaços." }
  ],
  links: [
    { t: "MDN: Funções (blocos reutilizáveis)", u: "https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/Building_blocks/Functions" },
    { t: "MDN: return", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/return" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "logica-8",
  t: "Listas (arrays): muitos valores numa variável só",
  min: 35,
  body: R`
E se você precisar guardar as notas de 30 alunos? Criar ‹nota1›, ‹nota2›... ‹nota30› seria um pesadelo. Para isso existe a **lista**, que em JavaScript se chama **array**. Pense numa lista de compras: um papel só, com vários itens um embaixo do outro.

~~~live js | criando uma lista
const compras = ["arroz", "feijão", "café"];
const notas = [7.5, 9, 6];

console.log(compras);
console.log("Quantos itens:", compras.length);
console.log("Primeiro:", compras[0]);
console.log("Último:", compras[compras.length - 1]);
~~~

- A lista fica entre colchetes ‹[ ]›, com os itens separados por vírgula.
- ‹.length› diz quantos itens ela tem.
- Cada item tem uma **posição** (índice), e a contagem **começa do zero**: o primeiro é ‹[0]›, o segundo é ‹[1]›.

>! Começar do zero confunde todo mundo no início. Numa lista de 3 itens, as posições são 0, 1 e 2. Pedir ‹compras[3]› dá ‹undefined›, porque não existe quarta posição.

## Mudando a lista

~~~live js | adicionar e trocar
const fila = ["Ana", "Bruno"];
fila.push("Carla");          // adiciona no final
console.log(fila);

fila[0] = "Ana Paula";       // troca o item da posição 0
console.log(fila, fila.length);
~~~

## Percorrendo: o laço encontra a lista

O par perfeito: um ‹for› que vai da posição 0 até a última. Como o último índice é ‹length - 1›, a condição é ‹i < lista.length›.

~~~live js | for com índice
const frutas = ["maçã", "banana", "uva"];
for (let i = 0; i < frutas.length; i++) {
  console.log(i, frutas[i]);
}
~~~

Quando você não precisa da posição, existe um jeito mais curto: o ‹for...of› ("para cada item de").

~~~live js | for...of
const frutas = ["maçã", "banana", "uva"];
for (const fruta of frutas) {
  console.log("Eu gosto de", fruta);
}
~~~

## Três receitas clássicas, feitas à mão

Somar, achar o maior e filtrar. Todas usam o padrão do acumulador da aula de repetição.

~~~live js | somar, maior e filtrar
const gastos = [30, 120, 45, 200, 15];

// somar: começa em 0 e vai juntando
let soma = 0;
for (const g of gastos) {
  soma = soma + g;
}
console.log("Soma:", soma);

// maior: começa com o primeiro e troca quando achar alguém maior
let maior = gastos[0];
for (const g of gastos) {
  if (g > maior) {
    maior = g;
  }
}
console.log("Maior:", maior);

// filtrar: começa com lista vazia e só adiciona o que interessa
const caros = [];
for (const g of gastos) {
  if (g >= 100) {
    caros.push(g);
  }
}
console.log("Caros:", caros);
~~~

>💡 Mais tarde (no módulo de JavaScript moderno) você vai ver atalhos prontos como ‹filter›, ‹map› e ‹reduce›. Eles fazem exatamente o que você fez aqui à mão. Entender a versão com laço deixa os atalhos fáceis.

## Desafio extra (opcional)

Escreva uma função ‹contar(lista, valor)› que diz quantas vezes ‹valor› aparece na lista. Teste com ‹contar(["a", "b", "a"], "a")›, que deve dar 2.
`,
  lab: {
    tipo: "js",
    enun: R`Escreva três funções que recebem uma lista de números. Faça **à mão**, com laço (é o objetivo do exercício).

1. ‹somar(lista)›: devolve a soma de todos os itens. Lista vazia soma 0.
2. ‹maior(lista)›: devolve o maior número da lista. Tem que funcionar também com números **negativos**: ‹maior([-5, -2, -9])› é ‹-2›.
3. ‹positivos(lista)›: devolve uma **nova lista** só com os números maiores que zero, na mesma ordem. ‹positivos([3, -1, 0, 5])› é ‹[3, 5]›. Não altere a lista original.`,
    arquivos: { js: R`function somar(lista) {
  let soma = 0;
  // TODO: percorra a lista somando
  return soma;
}

function maior(lista) {
  let maior = 0; // hum... e se todos forem negativos?
  // TODO: percorra a lista trocando quando achar um maior
  return maior;
}

function positivos(lista) {
  const resultado = [];
  // TODO: adicione (push) só os maiores que zero
  return resultado;
}

console.log(somar([1, 2, 3]), maior([3, 9, 2]), positivos([3, -1, 0, 5]));
` },
    sol: { js: R`function somar(lista) {
  let soma = 0;
  for (const n of lista) {
    soma = soma + n;
  }
  return soma;
}

function maior(lista) {
  let maior = lista[0];
  for (const n of lista) {
    if (n > maior) {
      maior = n;
    }
  }
  return maior;
}

function positivos(lista) {
  const resultado = [];
  for (const n of lista) {
    if (n > 0) {
      resultado.push(n);
    }
  }
  return resultado;
}

console.log(somar([1, 2, 3]), maior([3, 9, 2]), positivos([3, -1, 0, 5]));
` },
    dica: R`Para percorrer: ‹for (const n of lista) { ... }›. No ‹maior›, comece com o **primeiro item** (‹lista[0]›) em vez de 0: assim uma lista só de negativos funciona. No ‹positivos›, use ‹if (n > 0) { resultado.push(n); }›.`,
    testes: [
      { d: "‹somar› soma todos os itens", f: R`
const a = somar([1, 2, 3]), b = somar([10, -4, 0.5]), c = somar([]);
if (a === 0) return "somar([1, 2, 3]) deu 0: o laço ainda não está somando.";
return (a === 6 && b === 6.5 && c === 0) || "Esperava 6, 6.5 e 0. Veio: " + a + ", " + b + ", " + c + ".";` },
      { d: "‹maior› acha o maior", f: R`
const a = maior([3, 9, 2]), b = maior([12, 4, 7]);
return (a === 9 && b === 12) || "maior([3, 9, 2]) deveria ser 9 (veio " + a + ") e maior([12, 4, 7]) deveria ser 12 (veio " + b + ").";` },
      { d: "‹maior› funciona só com negativos", f: R`
const r = maior([-5, -2, -9]);
if (r === 0) return "maior([-5, -2, -9]) deu 0, que nem está na lista! Comece com o primeiro item: let maior = lista[0];";
return r === -2 || "maior([-5, -2, -9]) deveria ser -2, veio " + r + ".";` },
      { d: "‹positivos› filtra sem mexer na original", f: R`
const original = [3, -1, 0, 5];
const r = positivos(original);
if (!Array.isArray(r)) return "positivos deve devolver uma lista (array).";
if (JSON.stringify(r) === "[3,0,5]") return "O zero não é positivo: use n > 0 (e não >=).";
if (JSON.stringify(original) !== "[3,-1,0,5]") return "A lista original foi alterada. Crie uma lista nova e use push nela.";
return JSON.stringify(r) === "[3,5]" || "positivos([3, -1, 0, 5]) deveria ser [3, 5], veio " + JSON.stringify(r) + ".";` }
    ]
  },
  quiz: [
    { p: "Em ‹const cores = [\"azul\", \"verde\", \"rosa\"]›, quanto vale ‹cores[1]›?", o: ["\"azul\"", "\"rosa\"", "\"verde\"", "undefined, porque a contagem começa em 1"], c: 2, exp: "A contagem começa do zero: [0] é azul, [1] é verde, [2] é rosa." },
    { p: "Por que o laço usa ‹i < lista.length› e não ‹<=›?", o: ["Por costume", "Porque o último índice é length - 1; com <= o laço passaria do fim", "Porque length começa em 1", "Porque ‹<=› não funciona com listas"], c: 1, exp: "Numa lista de 3 itens, as posições vão de 0 a 2. ‹i <= 3› tentaria ler a posição 3, que não existe." },
    { p: "Para achar o maior valor, por que começar com ‹lista[0]› em vez de 0?", o: ["Porque o 0 deixa o laço mais lento", "Porque 0 dá erro", "Porque ‹lista[0]› é sempre o maior valor", "Porque se todos forem negativos, 0 seria a resposta errada"], c: 3, exp: "Começar com 0 inventa um valor que não está na lista. Começando com o primeiro item, a resposta é sempre um item real." }
  ],
  links: [
    { t: "MDN: Arrays (primeiros passos)", u: "https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/First_steps/Arrays" },
    { t: "MDN: for...of", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/for...of" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "logica-9",
  t: "Objetos: agrupando dados que andam juntos",
  min: 35,
  body: R`
Uma pessoa tem nome, idade e cidade. Um produto tem nome, preço e estoque. Guardar isso em variáveis soltas (‹nomeProduto›, ‹precoProduto›...) fica bagunçado. O **objeto** junta tudo numa ficha só, como uma ficha de cadastro com campos preenchidos.

~~~live js | uma ficha
const produto = {
  nome: "Caneta azul",
  preco: 2.5,
  estoque: 40,
  importado: false
};

console.log(produto);
console.log(produto.nome);
console.log("Valor do estoque:", produto.preco * produto.estoque);
~~~

- O objeto fica entre chaves ‹{ }›.
- Cada campo é um par **nome: valor**, separado por vírgula. Os campos se chamam **propriedades**.
- Para ler um campo, use o **ponto**: ‹produto.preco›.

## Mudando e acrescentando

~~~live js | alterar campos
const conta = { titular: "Rui", saldo: 100 };

conta.saldo = conta.saldo + 50;   // muda um campo
conta.limite = 500;               // cria um campo novo
console.log(conta);
console.log(conta.email);         // campo que não existe: undefined
~~~

>💡 Também dá para ler com colchetes e o nome em texto: ‹conta["saldo"]›. Isso é útil quando o nome do campo está numa variável: ‹const campo = "saldo"; conta[campo]›.

## Lista de objetos: a forma mais comum de dados

Na vida real, quase todo dado é uma **lista de fichas**: os produtos de uma loja, os alunos de uma turma, os pedidos do dia. Junte o que você aprendeu de listas com objetos:

~~~live js | lista de objetos
const turma = [
  { nome: "Ana", nota: 8.5 },
  { nome: "Bruno", nota: 5 },
  { nome: "Caio", nota: 9.5 }
];

for (const aluno of turma) {
  if (aluno.nota >= 7) {
    console.log(aluno.nome, "aprovado com", aluno.nota);
  }
}
console.log("Primeiro da lista:", turma[0].nome);
~~~

Leia ‹turma[0].nome› em partes: da lista ‹turma›, pegue o item da posição 0 (uma ficha) e, dessa ficha, o campo ‹nome›.

## Objetos em funções

Funções podem receber e devolver objetos. Isso evita listas enormes de parâmetros:

~~~live js | função que recebe um objeto
function etiqueta(produto) {
  return produto.nome + ": R$ " + produto.preco.toFixed(2);
}

console.log(etiqueta({ nome: "Borracha", preco: 1.2 }));
console.log(etiqueta({ nome: "Caderno", preco: 18 }));
~~~

>⏳ Este formato (listas de objetos com campos) é quase idêntico ao **JSON**, o formato que praticamente todos os sites usam para trocar dados pela internet. Você vai encontrá-lo o tempo todo nos próximos módulos.

## Desafio extra (opcional)

Monte um objeto ‹filme› com título, ano e uma **lista** de atores dentro dele (‹atores: ["...", "..."]›). Mostre o título e a quantidade de atores.
`,
  lab: {
    tipo: "js",
    enun: R`Uma papelaria guarda o estoque como uma lista de objetos com ‹nome›, ‹preco› e ‹estoque› (quantidade). Escreva:

1. ‹descrever(produto)›: devolve um texto no formato ‹Caneta: R$ 2.50 (10 em estoque)›. Use ‹preco.toFixed(2)› para as duas casas decimais.
2. ‹valorEmEstoque(produtos)›: devolve quanto vale todo o estoque (soma de preço vezes quantidade de cada produto).
3. ‹emFalta(produtos)›: devolve uma lista com os **nomes** dos produtos com estoque 0.

A lista ‹produtos› do código é só um exemplo: os testes usam outras listas.`,
    arquivos: { js: R`const produtos = [
  { nome: "Caneta", preco: 2.5, estoque: 10 },
  { nome: "Caderno", preco: 18, estoque: 0 },
  { nome: "Lápis", preco: 1, estoque: 25 }
];

function descrever(produto) {
  // TODO: "Caneta: R$ 2.50 (10 em estoque)"
  return produto.nome;
}

function valorEmEstoque(produtos) {
  let total = 0;
  // TODO: some preco * estoque de cada produto
  return total;
}

function emFalta(produtos) {
  const nomes = [];
  // TODO: adicione o NOME dos produtos com estoque 0
  return nomes;
}

console.log(descrever(produtos[0]));
console.log(valorEmEstoque(produtos));
console.log(emFalta(produtos));
` },
    sol: { js: R`const produtos = [
  { nome: "Caneta", preco: 2.5, estoque: 10 },
  { nome: "Caderno", preco: 18, estoque: 0 },
  { nome: "Lápis", preco: 1, estoque: 25 }
];

function descrever(produto) {
  return produto.nome + ": R$ " + produto.preco.toFixed(2) + " (" + produto.estoque + " em estoque)";
}

function valorEmEstoque(produtos) {
  let total = 0;
  for (const p of produtos) {
    total = total + p.preco * p.estoque;
  }
  return total;
}

function emFalta(produtos) {
  const nomes = [];
  for (const p of produtos) {
    if (p.estoque === 0) {
      nomes.push(p.nome);
    }
  }
  return nomes;
}

console.log(descrever(produtos[0]));
console.log(valorEmEstoque(produtos));
console.log(emFalta(produtos));
` },
    dica: R`Monte o texto com ‹+›, pedaço por pedaço: ‹produto.nome + ": R$ " + produto.preco.toFixed(2) + " (" + produto.estoque + " em estoque)"›. Nos outros dois, percorra com ‹for (const p of produtos)› e use ‹p.preco›, ‹p.estoque›, ‹p.nome›.`,
    testes: [
      { d: "‹descrever› monta o texto", f: R`
const r = descrever({ nome: "Régua", preco: 3, estoque: 7 });
if (r === "Régua: R$ 3 (7 em estoque)") return "Quase: o preço precisa de duas casas decimais (3.00). Use produto.preco.toFixed(2).";
return r === "Régua: R$ 3.00 (7 em estoque)" || "Para { nome: \"Régua\", preco: 3, estoque: 7 } esperava \"Régua: R$ 3.00 (7 em estoque)\", veio \"" + r + "\". Confira espaços e parênteses.";` },
      { d: "‹valorEmEstoque› soma preço x quantidade", f: R`
const lista = [{ nome: "A", preco: 2, estoque: 5 }, { nome: "B", preco: 10, estoque: 3 }, { nome: "C", preco: 7, estoque: 0 }];
const r = valorEmEstoque(lista);
if (r === 19) return "Deu 19: você somou só os preços. Multiplique cada preço pelo estoque.";
if (r === 8) return "Deu 8: você somou só as quantidades. Multiplique cada preço pelo estoque.";
return r === 40 || "Esperava 40 (2x5 + 10x3 + 7x0), veio " + r + ".";` },
      { d: "‹emFalta› devolve os nomes sem estoque", f: R`
const lista = [{ nome: "Cola", preco: 4, estoque: 0 }, { nome: "Tesoura", preco: 9, estoque: 2 }, { nome: "Clipes", preco: 3, estoque: 0 }];
const r = emFalta(lista);
if (!Array.isArray(r)) return "emFalta deve devolver uma lista.";
if (r.length && typeof r[0] === "object") return "Você colocou o objeto inteiro na lista. Coloque só o nome: nomes.push(p.nome).";
return JSON.stringify(r) === JSON.stringify(["Cola", "Clipes"]) || "Esperava [\"Cola\", \"Clipes\"], veio " + JSON.stringify(r) + ".";` },
      { d: "funciona com lista vazia", f: R`
const a = valorEmEstoque([]), b = emFalta([]);
return (a === 0 && Array.isArray(b) && b.length === 0) || "Com lista vazia, valorEmEstoque deve dar 0 e emFalta deve dar [].";` }
    ]
  },
  quiz: [
    { p: "Como ler o campo ‹cidade› de ‹const pessoa = { nome: \"Lu\", cidade: \"Recife\" }›?", o: ["‹pessoa.cidade›", "‹pessoa[1]›", "‹cidade.pessoa›", "‹pessoa(\"cidade\")›"], c: 0, exp: "Objetos são lidos pelo nome do campo, com ponto: ‹pessoa.cidade›. Índices numéricos são para listas." },
    { p: "Em ‹pedidos[2].total›, o que está acontecendo?", o: ["Soma 2 ao total", "Cria um campo chamado 2", "Pega o segundo objeto da lista e lê o campo total", "Pega o terceiro objeto da lista pedidos e lê o campo total dele"], c: 3, exp: "Primeiro ‹pedidos[2]› (posição 2, o terceiro item) e depois ‹.total› daquele objeto." },
    { p: "O que aparece ao ler um campo que não existe, como ‹produto.cor›?", o: ["Um erro que para o programa", "Um texto vazio", "null", "undefined"], c: 3, exp: "Ler um campo inexistente dá ‹undefined›. Erro só acontece se você tentar ir além dele, como ‹produto.cor.nome›." }
  ],
  links: [
    { t: "MDN: O básico sobre objetos", u: "https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/Objects/Basics" },
    { t: "MDN: Trabalhando com JSON", u: "https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/Objects/JSON" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "logica-10",
  t: "Como pensar um problema (e caçar erros)",
  min: 35,
  body: R`
Você já conhece as peças: variáveis, contas, condições, laços, funções, listas e objetos. Saber as peças não é o mesmo que saber montar. Esta aula é sobre o **jeito de pensar** que programadores usam todo dia.

## 1. Entenda o problema com exemplos

Antes de escrever código, escreva **exemplos** de entrada e saída. Se você não consegue dizer qual deve ser a resposta para um caso concreto, ainda não entendeu o problema.

Problema: "calcular a média de uma lista de notas".

| Entrada | Saída esperada |
|---|---|
| ‹[8, 6, 10]› | 8 |
| ‹[5]› | 5 |
| ‹[7, 8]› | 7.5 |
| ‹[]› (lista vazia) | ? (decida: 0? uma mensagem?) |

Esse último caso é um **caso de borda**: a situação estranha que quase todo mundo esquece. Pensar neles antes evita bugs.

## 2. Decomponha

Quebre o problema em passos pequenos, cada um fácil. "Calcular a média" vira:

1. somar todas as notas;
2. contar quantas notas existem;
3. dividir a soma pela quantidade.

Repare: o passo 1 você já sabe fazer (aula de listas). Problemas grandes são, quase sempre, vários problemas pequenos conhecidos.

## 3. Escreva em pseudocódigo

**Pseudocódigo** é o algoritmo escrito em português simples, sem se preocupar com a escrita exata da linguagem. É o rascunho.

~~~txt | pseudocódigo da média
função media(notas):
    se a lista estiver vazia, devolva 0
    soma começa em 0
    para cada nota da lista:
        soma recebe soma + nota
    devolva soma dividida pela quantidade de notas
~~~

Depois é só traduzir linha por linha:

~~~live js | do pseudocódigo para o código
function media(notas) {
  if (notas.length === 0) {
    return 0;
  }
  let soma = 0;
  for (const nota of notas) {
    soma = soma + nota;
  }
  return soma / notas.length;
}

// 4. teste com os exemplos da tabela
console.log(media([8, 6, 10]), "esperado 8");
console.log(media([5]), "esperado 5");
console.log(media([7, 8]), "esperado 7.5");
console.log(media([]), "esperado 0");
~~~

## 4. Teste com os exemplos

Rode o código com **cada** exemplo da sua tabela, inclusive os casos de borda. Os testes automáticos dos laboratórios fazem exatamente isso: chamam suas funções com vários exemplos e comparam com a resposta esperada.

## 5. Leia a mensagem de erro (ela quer ajudar)

Quando algo dá errado, o console mostra uma mensagem em inglês. Ela sempre tem um **tipo** e uma **descrição**, e muitas vezes a **linha**. Os três tipos mais comuns:

| Mensagem | Tradução | Causa comum |
|---|---|---|
| ‹ReferenceError: totl is not defined› | "totl não está definido" | nome escrito errado, ou variável usada antes de ser criada |
| ‹TypeError: Cannot read properties of undefined (reading 'nome')› | "não dá para ler 'nome' de undefined" | tentou ‹x.nome› mas ‹x› é undefined (ex.: posição que não existe na lista) |
| ‹SyntaxError: Unexpected token› | "símbolo inesperado" | faltou ou sobrou parêntese, chave, aspas ou vírgula |

~~~js | exemplos que geram esses erros (não rode)
const total = 10;
console.log(totl);           // ReferenceError: erro de digitação

const lista = [{ nome: "Ana" }];
console.log(lista[1].nome);  // TypeError: lista[1] não existe (só há a posição 0)

if (total > 5 {              // SyntaxError: faltou fechar o parêntese
~~~

>💡 Leia o erro com calma, procure a linha indicada e olhe também a linha **de cima**: às vezes o problema (um parêntese não fechado) está antes de onde o computador percebeu.

## 6. Depure com console.log

Quando não há erro mas o resultado está **errado**, espalhe ‹console.log› para ver o que está acontecendo por dentro, passo a passo. É como acender a luz de cada cômodo para achar onde está o vazamento.

~~~live js | espiando dentro do laço
function somaPares(lista) {
  let soma = 0;
  for (const n of lista) {
    console.log("olhando", n, "| soma até agora:", soma);
    if (n % 2 === 0) {
      soma = soma + n;
    }
  }
  return soma;
}
console.log("Resultado:", somaPares([1, 2, 3, 4]));
~~~

Quando achar o problema, apague os ‹console.log› de investigação.

>💡 Um resultado ‹NaN› quase sempre significa que algo ‹undefined› entrou numa conta. Procure de onde veio o ‹undefined›: um nome de campo errado, uma posição que não existe na lista.

## Desafio extra (opcional)

Escolha um problema do seu dia a dia (dividir a conta do bar, calcular horas trabalhadas na semana) e faça só os passos 1 a 3: tabela de exemplos, decomposição e pseudocódigo. Depois tente traduzir para JavaScript.
`,
  lab: {
    tipo: "js",
    enun: R`Este código foi escrito às pressas e tem **3 bugs**. Ele não mostra nenhum erro em vermelho, mas os resultados estão errados. Use ‹console.log› para investigar e conserte.

O que ele deveria fazer:

- ‹media(notas)›: a média das notas. ‹media([8, 6, 10])› é **8**.
- ‹conceito(m)›: ‹"A"› para 9 ou mais, ‹"B"› para 7 ou mais, ‹"C"› para 5 ou mais, ‹"D"› abaixo de 5.

Não reescreva tudo do zero: encontre e corrija as linhas com problema.`,
    arquivos: { js: R`function media(notas) {
  let soma = 0;
  for (let i = 1; i <= notas.length; i++) {
    soma = soma + notas[i];
  }
  return soma / notas.lenght;
}

function conceito(m) {
  if (m >= 9) {
    return "A";
  }
  if (m >= 7) {
    return "B";
  }
  if (m > 5) {
    return "C";
  }
  return "D";
}

// Use estes testes para investigar:
console.log(media([8, 6, 10]), "deveria ser 8");
console.log(conceito(5), "deveria ser C");
` },
    sol: { js: R`function media(notas) {
  let soma = 0;
  for (let i = 0; i < notas.length; i++) {
    soma = soma + notas[i];
  }
  return soma / notas.length;
}

function conceito(m) {
  if (m >= 9) {
    return "A";
  }
  if (m >= 7) {
    return "B";
  }
  if (m >= 5) {
    return "C";
  }
  return "D";
}

console.log(media([8, 6, 10]), "deveria ser 8");
console.log(conceito(5), "deveria ser C");
` },
    dica: R`Coloque ‹console.log(i, notas[i], soma)› dentro do laço e veja o que aparece. Lembre: a primeira posição de uma lista é 0, e a última é ‹length - 1›. Confira também a escrita de cada palavra na linha do ‹return›. No ‹conceito›, "5 ou mais" é ‹>=›.`,
    testes: [
      { d: "‹media› não dá mais NaN", f: R`
const r = media([8, 6, 10]);
if (Number.isNaN(r)) return "media([8, 6, 10]) ainda dá NaN: algum undefined entrou na conta. Investigue com console.log os valores de notas[i] e de notas.length.";
return typeof r === "number" || "media deveria devolver um número.";` },
      { d: "‹media([8, 6, 10])› é 8", f: R`
const r = media([8, 6, 10]);
if (r === 16 / 3) return "Deu 5.33: a soma começou na segunda nota (posição 1). O laço deve começar em 0.";
return r === 8 || "media([8, 6, 10]) deveria ser 8, veio " + r + ".";` },
      { d: "‹media› funciona com outras listas", f: R`
const a = media([5]), b = media([7, 8]);
return (a === 5 && b === 7.5) || "media([5]) deveria ser 5 (veio " + a + ") e media([7, 8]) deveria ser 7.5 (veio " + b + ").";` },
      { d: "‹conceito› acerta as faixas, inclusive 5", f: R`
if (conceito(5) === "D") return "conceito(5) deu D, mas 5 ou mais é C: troque > por >=.";
const casos = [[9.5, "A"], [9, "A"], [7, "B"], [5, "C"], [6.9, "C"], [4.9, "D"]];
for (const [m, esp] of casos) if (conceito(m) !== esp) return "conceito(" + m + ") deveria ser " + esp + ", veio " + conceito(m) + ".";
return true;` }
    ]
  },
  quiz: [
    { p: "Qual é o primeiro passo antes de programar a solução?", o: ["Escrever o código o mais rápido possível", "Escolher o nome das variáveis", "Entender o problema com exemplos de entrada e saída esperada", "Procurar um código pronto parecido"], c: 2, exp: "Se você não sabe qual resposta espera para um caso concreto, não tem como saber se o código está certo." },
    { p: "‹TypeError: Cannot read properties of undefined (reading 'preco')› indica o quê?", o: ["O preço é negativo", "Você tentou ler .preco de algo que é undefined", "Faltou um ponto e vírgula", "A variável preco foi declarada duas vezes"], c: 1, exp: "Algo como ‹lista[5].preco› quando a posição 5 não existe. Descubra por que o valor antes do ‹.preco› está undefined." },
    { p: "Uma conta deu ‹NaN›. Qual a suspeita mais provável?", o: ["O computador errou a conta", "Algum valor undefined ou texto não numérico entrou na conta", "O número é grande demais", "Faltou arredondar com toFixed"], c: 1, exp: "‹NaN› aparece quando a conta recebe algo que não é número, muitas vezes um ‹undefined› vindo de um nome de campo ou posição errados." }
  ],
  links: [
    { t: "MDN: O que deu errado? Solucionando problemas", u: "https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/First_steps/What_went_wrong" },
    { t: "MDN: Referência de erros do JavaScript", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Errors" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "logica-11",
  t: "Mini-projeto: controle de gastos",
  min: 45,
  body: R`
Hora de juntar tudo num programa de verdade: um **controle de gastos do mês**. Ele usa variáveis, contas, condições, laços, funções, listas e objetos. Se você chegou até aqui, tem todas as peças.

## O problema

Você recebe o salário e anota cada gasto com descrição, valor e categoria. No fim do mês quer saber: quanto gastou no total, quanto em cada categoria, qual foi o maior gasto e se sobrou ou faltou dinheiro.

## Os dados

Cada gasto é um objeto; o mês é uma lista deles.

~~~live js | os dados do mês
const gastos = [
  { descricao: "Aluguel", valor: 1200, categoria: "casa" },
  { descricao: "Mercado", valor: 650.4, categoria: "comida" },
  { descricao: "Ônibus", valor: 180, categoria: "transporte" },
  { descricao: "Pizza", valor: 89.9, categoria: "comida" },
  { descricao: "Conta de luz", valor: 140.25, categoria: "casa" }
];
console.log(gastos.length, "gastos registrados");
console.log("Primeiro:", gastos[0].descricao, gastos[0].valor);
~~~

## Pensando antes de programar

Aplique o método da aula anterior. A decomposição já está feita para você, como funções:

| Função | Recebe | Devolve | Exemplo com os dados acima |
|---|---|---|---|
| ‹totalGastos(lista)› | lista de gastos | soma dos valores | 2260.55 |
| ‹totalPorCategoria(lista, categoria)› | lista e um nome de categoria | soma só daquela categoria | ‹"comida"› dá 740.3 |
| ‹maiorGasto(lista)› | lista de gastos | o **objeto** do maior gasto | o do Aluguel |
| ‹resumo(salario, lista)› | salário e lista | uma frase | ver abaixo |

O ‹resumo› usa ‹totalGastos› e decide entre duas frases (valores com duas casas decimais):

- se sobrou dinheiro ou zerou: ‹Gastos: R$ 2260.55 | Sobrou: R$ 239.45›
- se gastou mais que o salário: ‹Gastos: R$ 2260.55 | Faltou: R$ 260.55›

Pseudocódigo do ‹maiorGasto›, para aquecer:

~~~txt | pseudocódigo
função maiorGasto(lista):
    maior começa com o primeiro gasto da lista
    para cada gasto da lista:
        se o valor do gasto for maior que o valor do maior:
            maior passa a ser esse gasto
    devolva maior
~~~

>💡 Faça uma função de cada vez e aperte **Testar** depois de cada uma. Os testes estão na ordem das funções. Ver os primeiros ficarem verdes dá ânimo para os próximos.

## Desafio extra (opcional, não é testado)

Quando terminar, tente acrescentar ao seu código:

1. ‹categorias(lista)›: devolve a lista de categorias **sem repetir** (‹["casa", "comida", "transporte"]›). Dica: antes de dar ‹push›, verifique se já está na lista com ‹resultado.includes(categoria)›.
2. Um relatório que mostra, para cada categoria, o total e a **porcentagem** do gasto total (‹comida: R$ 740.30 (32.7%)›).
3. Um alerta quando alguma categoria passar de 50% do salário.

Depois desse projeto, você está pronto para o módulo de HTML e, principalmente, para o de JavaScript moderno, que vai mostrar atalhos para muita coisa que você fez aqui à mão.
`,
  lab: {
    tipo: "js",
    enun: R`Complete as quatro funções do controle de gastos, conforme a tabela da aula:

1. ‹totalGastos(lista)›: soma dos valores.
2. ‹totalPorCategoria(lista, categoria)›: soma dos valores só da categoria pedida.
3. ‹maiorGasto(lista)›: devolve o **objeto** inteiro do gasto de maior valor.
4. ‹resumo(salario, lista)›: devolve ‹"Gastos: R$ X | Sobrou: R$ Y"› ou, se o total passar do salário, ‹"Gastos: R$ X | Faltou: R$ Y"›. Use ‹.toFixed(2)› nos valores e reaproveite ‹totalGastos›.

Os testes usam outras listas além da do exemplo, então não escreva resultados prontos.`,
    arquivos: { js: R`const gastos = [
  { descricao: "Aluguel", valor: 1200, categoria: "casa" },
  { descricao: "Mercado", valor: 650.4, categoria: "comida" },
  { descricao: "Ônibus", valor: 180, categoria: "transporte" },
  { descricao: "Pizza", valor: 89.9, categoria: "comida" },
  { descricao: "Conta de luz", valor: 140.25, categoria: "casa" }
];

function totalGastos(lista) {
  // TODO
  return 0;
}

function totalPorCategoria(lista, categoria) {
  // TODO: só some quando gasto.categoria === categoria
  return 0;
}

function maiorGasto(lista) {
  // TODO: devolva o objeto do maior gasto
  return lista[0];
}

function resumo(salario, lista) {
  // TODO: "Gastos: R$ 2260.55 | Sobrou: R$ 239.45" ou "... | Faltou: R$ ..."
  return "";
}

console.log(totalGastos(gastos));
console.log(totalPorCategoria(gastos, "comida"));
console.log(maiorGasto(gastos));
console.log(resumo(2500, gastos));
console.log(resumo(2000, gastos));
` },
    sol: { js: R`const gastos = [
  { descricao: "Aluguel", valor: 1200, categoria: "casa" },
  { descricao: "Mercado", valor: 650.4, categoria: "comida" },
  { descricao: "Ônibus", valor: 180, categoria: "transporte" },
  { descricao: "Pizza", valor: 89.9, categoria: "comida" },
  { descricao: "Conta de luz", valor: 140.25, categoria: "casa" }
];

function totalGastos(lista) {
  let total = 0;
  for (const g of lista) {
    total = total + g.valor;
  }
  return total;
}

function totalPorCategoria(lista, categoria) {
  let total = 0;
  for (const g of lista) {
    if (g.categoria === categoria) {
      total = total + g.valor;
    }
  }
  return total;
}

function maiorGasto(lista) {
  let maior = lista[0];
  for (const g of lista) {
    if (g.valor > maior.valor) {
      maior = g;
    }
  }
  return maior;
}

function resumo(salario, lista) {
  const total = totalGastos(lista);
  const diferenca = salario - total;
  if (diferenca >= 0) {
    return "Gastos: R$ " + total.toFixed(2) + " | Sobrou: R$ " + diferenca.toFixed(2);
  }
  return "Gastos: R$ " + total.toFixed(2) + " | Faltou: R$ " + (-diferenca).toFixed(2);
}

console.log(totalGastos(gastos));
console.log(totalPorCategoria(gastos, "comida"));
console.log(maiorGasto(gastos));
console.log(resumo(2500, gastos));
console.log(resumo(2000, gastos));
` },
    dica: R`Os três primeiros seguem as receitas da aula de listas, lendo ‹g.valor› e ‹g.categoria› de cada objeto. No ‹maiorGasto›, compare ‹g.valor > maior.valor› e guarde o **objeto** ‹g›. No ‹resumo›, calcule ‹diferenca = salario - total›; se for negativa, mostre ‹(-diferenca).toFixed(2)› (o sinal de menos inverte o número).`,
    testes: [
      { d: "‹totalGastos› soma os valores", f: R`
const lista = [{ descricao: "a", valor: 10, categoria: "x" }, { descricao: "b", valor: 25.5, categoria: "y" }];
const r = totalGastos(lista);
if (typeof r === "string") return "totalGastos devolveu texto (\"" + r + "\"). Some os números, sem toFixed aqui.";
return (r === 35.5 && totalGastos([]) === 0) || "Para valores 10 e 25.5 esperava 35.5 (veio " + r + "); para lista vazia, 0.";` },
      { d: "‹totalPorCategoria› soma só a categoria pedida", f: R`
const lista = [{ descricao: "a", valor: 10, categoria: "lazer" }, { descricao: "b", valor: 5, categoria: "casa" }, { descricao: "c", valor: 7, categoria: "lazer" }];
const a = totalPorCategoria(lista, "lazer"), b = totalPorCategoria(lista, "saude");
if (a === 22) return "Deu 22: somou todas. Só some quando g.categoria === categoria.";
return (a === 17 && b === 0) || "Esperava 17 para \"lazer\" (veio " + a + ") e 0 para uma categoria que não existe (veio " + b + ").";` },
      { d: "‹maiorGasto› devolve o objeto certo", f: R`
const lista = [{ descricao: "Cinema", valor: 40, categoria: "lazer" }, { descricao: "Dentista", valor: 300, categoria: "saude" }, { descricao: "Café", valor: 8, categoria: "comida" }];
const r = maiorGasto(lista);
if (typeof r === "number") return "maiorGasto devolveu só o número (" + r + "). Devolva o objeto inteiro: guarde o gasto, não o valor.";
if (!r || typeof r !== "object") return "maiorGasto deveria devolver um objeto, veio " + r + ".";
return r.descricao === "Dentista" || "O maior gasto é o Dentista (300), mas veio " + r.descricao + ".";` },
      { d: "‹resumo› quando sobra dinheiro", f: R`
const lista = [{ descricao: "a", valor: 1000, categoria: "x" }, { descricao: "b", valor: 234.5, categoria: "y" }];
const r = resumo(2000, lista);
const esp = "Gastos: R$ 1234.50 | Sobrou: R$ 765.50";
if (r === esp) return true;
if (typeof r === "string" && r.includes("1234.5 ")) return "Use toFixed(2) para mostrar 1234.50.";
return "resumo(2000, ...) deveria ser \"" + esp + "\", veio \"" + r + "\".";` },
      { d: "‹resumo› quando falta dinheiro", f: R`
const lista = [{ descricao: "a", valor: 900, categoria: "x" }, { descricao: "b", valor: 400, categoria: "y" }];
const r = resumo(1000, lista);
const esp = "Gastos: R$ 1300.00 | Faltou: R$ 300.00";
if (r === esp) return true;
if (typeof r === "string" && r.includes("-300")) return "O valor que faltou apareceu negativo. Mostre o número positivo: (-diferenca).toFixed(2), com a palavra Faltou.";
return "resumo(1000, ...) deveria ser \"" + esp + "\", veio \"" + r + "\".";` }
    ]
  },
  quiz: [
    { p: "Por que ‹resumo› deve chamar ‹totalGastos› em vez de repetir o laço?", o: ["Porque é obrigatório", "Para não duplicar lógica: se a regra do total mudar, muda num lugar só", "Porque o laço não funciona dentro de resumo", "Porque uma função não pode ter dois laços"], c: 1, exp: "Reaproveitar funções evita código repetido e bugs em dobro." },
    { p: "Para guardar 'o maior gasto' (com descrição e tudo), o que a variável ‹maior› deve guardar?", o: ["Só o valor", "O objeto inteiro do gasto", "A posição na lista como texto", "Só a descrição"], c: 1, exp: "Guardando o objeto, você tem acesso a ‹maior.descricao›, ‹maior.valor› e ‹maior.categoria› no final." },
    { p: "Qual destes NÃO é um bom caso de teste para ‹totalPorCategoria›?", o: ["Uma categoria que existe", "Uma categoria que não existe (deve dar 0)", "Uma lista vazia (deve dar 0)", "Uma lista com um número no lugar de objetos, sem explicar o que esperar"], c: 3, exp: "Um bom teste tem entrada clara e resposta esperada definida. Casos de borda (categoria inexistente, lista vazia) são ótimos." }
  ],
  links: [
    { t: "MDN: Guia de JavaScript (para continuar)", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide" },
    { t: "MDN: Array.prototype.includes", u: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/includes" }
  ]
}

  ]
});
}
