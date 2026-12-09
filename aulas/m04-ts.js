{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];
M.push({
  id: "ts",
  n: 4,
  t: "TypeScript",
  zona: "ts",
  fase: 2,
  resumo: "JavaScript com tipos: erros pegos enquanto você digita, autocompletar de verdade e contratos claros entre partes do código, de tipos básicos a generics, utility types e React.",
  aulas: [

/* ------------------------------------------------------------------ */
{
  id: "ts-1",
  t: "Por que TypeScript (e o que ele não faz)",
  min: 30,
  body: R`
TypeScript (TS) é **JavaScript com anotações de tipo**. Todo JavaScript válido é TypeScript válido; o TS só acrescenta uma camada que descreve "que formato cada coisa tem". Em 2026 ele é o padrão de fato: projetos novos em React, Next.js, Vite e Node começam em TypeScript, e as vagas pedem.

Como DBA, pense assim: o JavaScript puro é uma tabela sem tipos nas colunas, onde qualquer coisa entra. O TypeScript é o ‹CREATE TABLE› com ‹integer›, ‹text› e ‹not null›: o erro aparece **antes** de o dado ruim chegar lá.

## O que você ganha

1. **Erros em tempo de edição.** Digitou ‹usuario.nmoe›? Passou texto onde era número? Esqueceu de tratar o caso ‹null›? O VS Code sublinha em vermelho na hora, antes de rodar.
2. **Autocompletar de verdade.** O editor sabe que ‹pedido› tem ‹id›, ‹itens› e ‹total›, e sugere só isso. Você para de abrir outro arquivo para lembrar o nome do campo.
3. **Contrato e documentação.** A assinatura ‹function frete(cep: string, peso: number): Promise<number>› diz tudo sobre a função. Ao mudar um tipo, o editor aponta **todos** os lugares afetados: refatorar fica seguro.

>⏳ Antes: comentários JSDoc que ninguém atualizava, ‹typeof x !== "number"› espalhado por defesa, e bugs do tipo "undefined is not a function" descobertos em produção, pelo usuário. Outras tentativas (Flow, do Facebook; Closure Compiler, do Google) não pegaram. O TypeScript, lançado pela Microsoft em 2012, venceu.

## O que ele NÃO faz

Este ponto é fundamental: **os tipos somem na hora de rodar.** O navegador e o Node executam JavaScript; o TypeScript é "apagado" antes (por ‹tsc›, Vite, esbuild, Babel ou pelo próprio Node, que nas versões recentes consegue remover tipos sozinho). Consequências:

- Tipos **não validam dados em tempo de execução**. Se a API mandar ‹"42"› onde o tipo diz ‹number›, nada reclama em runtime. Para validar dados externos você usa uma biblioteca como o Zod (aula 5).
- Quem **checa** os tipos é o editor (VS Code) e o comando ‹tsc›, não o navegador.

>! Nesta plataforma acontecem as duas coisas, separadas como num projeto real: o **compilador TypeScript de verdade** (em modo ‹strict›) checa o seu código e lista os erros de tipo **abaixo do editor**, e, independentemente disso, os tipos são removidos e o JavaScript roda. Ou seja: um erro de tipo aparece como aviso, mas não impede de rodar. Nos laboratórios, o **✓ Verificar** só aprova código sem erros de tipo.

~~~live ts | os tipos são apagados: isto roda mesmo com erro de tipo
function dobro(x: number): number {
  return x * 2;
}

console.log(dobro(21));
// A linha abaixo tem um erro de tipo (veja o aviso abaixo do editor;
// no VS Code ela ficaria sublinhada em vermelho).
// Mesmo assim ela roda, porque os tipos foram removidos:
console.log(dobro("21"));
~~~

Repare: o JavaScript ainda deu ‹42›, porque ‹"21" * 2› converte o texto em número. Desta vez deu certo por sorte; com ‹"21" + 2› teria virado ‹"212"›. É esse tipo de surpresa que o TypeScript evita.

## Tipos básicos e inferência

| tipo | exemplos |
|---|---|
| ‹string›, ‹number›, ‹boolean› | ‹"Ana"›, ‹42›, ‹true› |
| ‹string[]› (ou ‹Array<string>›) | ‹["a", "b"]› |
| tupla ‹[string, number]› | ‹["Ana", 30]› (posições fixas) |
| ‹null›, ‹undefined› | ausência de valor |
| ‹unknown› | "não sei o que é": precisa checar antes de usar |
| ‹any› | desliga a checagem (evite) |
| ‹void› | função que não retorna nada |

A maior parte do tempo você **não escreve tipos**: o TS **infere**. ‹const total = 10› já é ‹number›; ‹const nomes = ["a", "b"]› já é ‹string[]›; o retorno de uma função é deduzido do ‹return›. Escreva tipos nos **parâmetros de função** e nas **fronteiras** (dados que entram de fora); deixe a inferência cuidar do resto.

~~~live ts | anotação × inferência
// anotado
const nome: string = "Ana";
// inferido (mesmo efeito; passe o mouse no VS Code para ver)
const idade = 30;
const tags = ["sql", "web"];          // string[]
const par: [string, number] = ["Ana", 30];

function saudacao(pessoa: string, vezes: number = 1): string {
  return ("Olá, " + pessoa + "! ").repeat(vezes);
}
console.log(saudacao(nome, 2), idade, tags, par);

// unknown obriga a checar antes de usar
const entrada: unknown = JSON.parse('{"x": 1}');
if (typeof entrada === "object" && entrada !== null && "x" in entrada) {
  console.log("tem x:", entrada.x);
}
~~~

>💡 ‹any› é uma saída de emergência: com ele, o TypeScript para de ajudar naquela variável e o "vírus" se espalha para tudo que usa o valor. Quando não souber o tipo, prefira ‹unknown› e verifique.

## Instalação em um minuto

Num projeto criado com Vite ou Next.js, o TypeScript já vem configurado. Para brincar avulso: ‹pnpm add -D typescript›, depois ‹pnpm tsc --init› cria o ‹tsconfig.json› e ‹pnpm tsc --noEmit› checa o projeto inteiro sem gerar arquivos. Veremos o ‹tsconfig› na última aula do módulo.
`,
  lab: {
    tipo: "ts",
    enun: R`Implemente, com tipos nos parâmetros e no retorno:

1. ‹formatarPreco(valor: number): string›: ‹formatarPreco(10.5)› retorna ‹"R$ 10,50"›; ‹formatarPreco(3)› retorna ‹"R$ 3,00"›.
2. ‹media(notas: number[]): number›: a média; para lista vazia, retorna ‹0›.
3. ‹lerNumero(texto: string): number | null›: aceita vírgula ou ponto como decimal (‹"12,5"› vira ‹12.5›); se não for número, retorna ‹null›.

O código inicial está **sem tipos**, e o Verificar usa o TypeScript em modo ‹strict›: parâmetro sem tipo vira erro (‹noImplicitAny›). Rode e veja os avisos abaixo do editor. Escreva os tipos como na assinatura acima, sem usar ‹any›.`,
    arquivos: { ts: R`// TODO: escreva os tipos dos parâmetros e do retorno
function formatarPreco(valor) {
  // TODO: duas casas decimais e vírgula
  return "R$ " + valor;
}

function media(notas) {
  // TODO: cuidado com a lista vazia
  return 0;
}

function lerNumero(texto) {
  // TODO
  return Number(texto);
}
` },
    sol: { ts: R`function formatarPreco(valor: number): string {
  return "R$ " + valor.toFixed(2).replace(".", ",");
}

function media(notas: number[]): number {
  if (notas.length === 0) return 0;
  return notas.reduce((s, n) => s + n, 0) / notas.length;
}

function lerNumero(texto: string): number | null {
  const n = Number(texto.trim().replace(",", "."));
  return texto.trim() === "" || Number.isNaN(n) ? null : n;
}

console.log(formatarPreco(10.5), media([7, 8, 9]), lerNumero("12,5"));
` },
    dica: R`Tipos: ‹function formatarPreco(valor: number): string›, ‹function media(notas: number[]): number›, ‹function lerNumero(texto: string): number | null›. ‹valor.toFixed(2)› dá ‹"10.50"›; troque o ponto com ‹.replace(".", ",")›. Na média, ‹reduce› e divisão, mas retorne 0 antes se ‹notas.length === 0›. Em ‹lerNumero›, troque a vírgula por ponto, converta com ‹Number› e teste com ‹Number.isNaN›.`,
    tipos: [
      { d: "‹formatarPreco(\"10\")› é erro de tipo (o parâmetro é number)", codigo: R`formatarPreco("10");`, espera: "erro" },
      { d: "‹media› só aceita lista de números: ‹media([\"a\"])› é erro", codigo: R`media(["a"]);`, espera: "erro" },
      { d: "o retorno de ‹lerNumero› inclui ‹null›: usar direto como number é erro", codigo: R`const n: number = lerNumero("1");`, espera: "erro", erroTS: 2322 },
      { d: "nenhum ‹any› escrito à mão", semAny: true }
    ],
    testes: [
      { d: "formatarPreco(10.5) e (3)", f: R`const a = formatarPreco(10.5), b = formatarPreco(3); return (a === "R$ 10,50" && b === "R$ 3,00") || "Recebi " + a + " e " + b;` },
      { d: "media funciona e trata lista vazia", f: R`const a = media([7, 8, 9]), b = media([]); return (a === 8 && b === 0) || "Recebi " + a + " e " + b;` },
      { d: "lerNumero aceita vírgula", f: R`const r = lerNumero("12,5"); return r === 12.5 || "lerNumero('12,5') retornou " + r;` },
      { d: "lerNumero retorna null para texto inválido", f: R`const r = lerNumero("abc"); return r === null || "lerNumero('abc') retornou " + r;` }
    ]
  },
  quiz: [
    { p: "Um objeto chega da API com ‹idade: \"30\"› (texto), mas o tipo diz ‹number›. O que o TypeScript faz em tempo de execução?", o: ["Nada: os tipos já foram removidos", "Lança um erro de tipo", "Converte para número", "Mostra um aviso amarelo no console do navegador"], c: 0, exp: "Os tipos existem só na edição e na compilação. Para checar dados externos em runtime, use validação (por exemplo, Zod)." },
    { p: "Quando você deve escrever tipos explicitamente?", o: ["Em toda variável", "Nunca, a inferência faz tudo", "Principalmente em parâmetros de função e nas fronteiras com dados externos", "Só em variáveis declaradas com let"], c: 2, exp: "Variáveis locais são inferidas. Parâmetros não têm de onde inferir, e dados externos precisam de um tipo declarado (e validado)." },
    { p: "Qual a diferença entre ‹any› e ‹unknown›?", o: ["‹unknown› só aceita valores nulos; ‹any› aceita qualquer coisa", "unknown é só para números", "any desliga a checagem; unknown exige verificar o tipo antes de usar", "Nenhuma: unknown é só o nome novo de any"], c: 2, exp: "Com ‹unknown› o TS não deixa você usar o valor até provar o que ele é (com ‹typeof›, ‹in› etc.). ‹any› aceita tudo, inclusive erros." }
  ],
  pc: [
    "No VS Code, crie uma pasta, rode ‹pnpm init› e ‹pnpm add -D typescript›, depois ‹pnpm tsc --init›.",
    "Crie ‹index.ts› com ‹function dobro(x: number) { return x * 2 }› e a linha ‹dobro(\"21\")›. Veja o sublinhado vermelho e a mensagem ao passar o mouse.",
    "Rode ‹pnpm tsc --noEmit› no terminal e veja o mesmo erro listado com arquivo e linha."
  ],
  links: [
    { t: "TypeScript: The Basics (handbook)", u: "https://www.typescriptlang.org/docs/handbook/2/basic-types.html" },
    { t: "TypeScript: Everyday Types", u: "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html" },
    { t: "TypeScript Playground", u: "https://www.typescriptlang.org/play" },
    { t: "TypeScript para programadores JavaScript", u: "https://www.typescriptlang.org/pt/docs/handbook/typescript-in-5-minutes.html" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ts-2",
  t: "Objetos: type, interface, union e literal types",
  min: 35,
  body: R`
A maior parte dos tipos que você vai escrever descreve **objetos**: um usuário, um pedido, as props de um componente. E boa parte do poder do TypeScript vem de dizer "este valor é **um destes**" (union) e "este texto só pode ser **exatamente** isto" (literal).

## Descrevendo objetos

~~~live ts | type e interface
type Usuario = {
  readonly id: number;   // não pode ser reatribuído
  nome: string;
  email?: string;        // opcional: pode faltar
};

interface Produto {
  sku: string;
  preco: number;
}

// interface pode estender outra (type usa &)
interface ProdutoComEstoque extends Produto {
  estoque: number;
}
type UsuarioAdmin = Usuario & { permissoes: string[] };

const u: Usuario = { id: 1, nome: "Ana" };
const p: ProdutoComEstoque = { sku: "TEC-01", preco: 150, estoque: 3 };
const adm: UsuarioAdmin = { id: 2, nome: "Bia", permissoes: ["tudo"] };

console.log(u.email ?? "sem e-mail", p.estoque, adm.permissoes);
~~~

**type ou interface?** Para objetos, os dois funcionam quase igual. Diferenças práticas: ‹interface› pode ser "reaberta" (declarar de novo acrescenta campos) e tem ‹extends›; ‹type› descreve **qualquer** coisa (unions, tuplas, funções), não só objetos. Uma convenção comum em 2026: use ‹type› por padrão e ‹interface› quando precisar estender ou quando a biblioteca pede. O importante é ser consistente no projeto.

>! Propriedade opcional (‹email?: string›) significa que o tipo dela é ‹string | undefined›. O TS vai exigir que você trate o ‹undefined› antes de chamar ‹email.toLowerCase()›: use ‹?.› ou um ‹if›.

O TypeScript é **estrutural**: o que importa é o formato, não o nome do tipo. Um objeto com ‹sku› e ‹preco› serve onde se pede ‹Produto›, mesmo que ninguém tenha escrito ‹: Produto› nele. (É o famoso "duck typing", agora verificado.)

## Union: um ou outro

‹string | number› significa "texto **ou** número". Unions estão em todo lugar: ‹Usuario | null› (pode não ter usuário), ‹"claro" | "escuro"›, respostas de sucesso **ou** erro.

## Literal types: valores exatos

Um tipo pode ser um valor específico. Combinado com union, vira uma lista fechada de opções, como um ‹CHECK (status IN (...))› no banco:

~~~live ts | literal types
type Status = "pendente" | "pago" | "enviado" | "cancelado";
type Tamanho = "P" | "M" | "G";

let s: Status = "pago";
// s = "pagou";  // no VS Code: Type '"pagou"' is not assignable to type 'Status'

const rotulos: Record<Status, string> = {
  pendente: "Aguardando pagamento",
  pago: "Pago",
  enviado: "A caminho",
  cancelado: "Cancelado",
};
console.log(rotulos[s]);

// "as const" congela um objeto/array e transforma valores em literais
const TAMANHOS = ["P", "M", "G"] as const;
type T2 = (typeof TAMANHOS)[number];   // "P" | "M" | "G"
const t: T2 = "M";
console.log(TAMANHOS, t);
~~~

O ‹Record<Status, string>› acima é um tipo utilitário (aula 5): "um objeto com uma chave para **cada** status". Se amanhã alguém adicionar ‹"devolvido"› ao ‹Status›, o editor aponta que falta o rótulo. É esse tipo de proteção que faz times grandes adotarem TS.

>⏳ Antes: constantes "mágicas" espalhadas (‹if (status == 2)›), ou objetos ‹STATUS = { PAGO: 2 }› sem garantia nenhuma. O TS também tem ‹enum›, que você vai ver em código mais antigo; hoje a preferência é union de literais, porque é só tipo (some na compilação) e funciona com qualquer ferramenta que apenas remove tipos.

## Arrays e objetos aninhados

Tipos se compõem livremente:

~~~ts | tipos compostos
type Item = { produto: string; qtd: number; preco: number };
type Pedido = {
  id: number;
  status: Status;
  itens: Item[];
  entrega: { cep: string; numero?: string } | null;
  criadoEm: Date;
};
~~~

>💡 Comece pelos tipos ao desenhar uma funcionalidade. Escrever o ‹type Pedido› antes do código é como desenhar o modelo de dados antes das consultas: força você a pensar no que é obrigatório, opcional e nulo.
`,
  lab: {
    tipo: "ts",
    enun: R`Use os tipos já declarados (‹Status› e ‹Pedido›) e implemente:

1. Uma constante ‹ROTULOS› com um texto para **cada** status: ‹"pendente"› → **"Aguardando pagamento"**, ‹"pago"› → **"Pago"**, ‹"enviado"› → **"A caminho"**, ‹"cancelado"› → **"Cancelado"**. Tipe com ‹Record<Status, string>› (ou use ‹satisfies Record<Status, string>›): assim o TypeScript reclama se faltar algum.
2. ‹rotuloStatus(s: Status): string›: devolve o rótulo de ‹ROTULOS›.
3. ‹podeCancelar(p: Pedido): boolean›: ‹true› só se o status for ‹"pendente"› ou ‹"pago"›.
4. ‹valorFinal(p: Pedido): number›: se o ‹cupom› (opcional) for ‹"DEZ"›, 10% de desconto; senão o ‹valor›.

As funções começam sem tipo nos parâmetros. Em modo ‹strict› isso é erro: anote ‹s: Status› e ‹p: Pedido›.`,
    arquivos: { ts: R`type Status = "pendente" | "pago" | "enviado" | "cancelado";

interface Pedido {
  id: number;
  status: Status;
  valor: number;
  cupom?: string;
}

// TODO: const ROTULOS: Record<Status, string> = { ... };

function rotuloStatus(s) {
  // TODO
  return s;
}

function podeCancelar(p) {
  // TODO
  return true;
}

function valorFinal(p) {
  // TODO
  return p.valor;
}
` },
    sol: { ts: R`type Status = "pendente" | "pago" | "enviado" | "cancelado";

interface Pedido {
  id: number;
  status: Status;
  valor: number;
  cupom?: string;
}

const ROTULOS: Record<Status, string> = {
  pendente: "Aguardando pagamento",
  pago: "Pago",
  enviado: "A caminho",
  cancelado: "Cancelado",
};

function rotuloStatus(s: Status): string {
  return ROTULOS[s];
}

function podeCancelar(p: Pedido): boolean {
  return p.status === "pendente" || p.status === "pago";
}

function valorFinal(p: Pedido): number {
  return p.cupom === "DEZ" ? p.valor * 0.9 : p.valor;
}
` },
    dica: R`‹const ROTULOS: Record<Status, string> = { pendente: "...", ... }› e ‹return ROTULOS[s]›. Para cancelar: ‹p.status === "pendente" || p.status === "pago"›. Nos parâmetros: ‹function rotuloStatus(s: Status): string›, ‹function podeCancelar(p: Pedido): boolean›.`,
    tipos: [
      { d: "‹ROTULOS› tem um rótulo para cada ‹Status›", codigo: R`const conferir: Record<Status, string> = ROTULOS;`, espera: "ok", msg: "Crie a constante ROTULOS com as 4 chaves de Status" },
      { d: "‹rotuloStatus(\"pagou\")› é erro (só os 4 status valem)", codigo: R`rotuloStatus("pagou");`, espera: "erro" },
      { d: "‹valorFinal› exige um ‹Pedido› completo: faltar ‹status› é erro", codigo: R`valorFinal({ id: 1, valor: 10 });`, espera: "erro" },
      { d: "‹cupom› é opcional: um Pedido sem cupom é aceito", codigo: R`const p: Pedido = { id: 1, status: "pago", valor: 10 };
const ok: boolean = podeCancelar(p);
const v: number = valorFinal(p);`, espera: "ok" }
    ],
    testes: [
      { d: "rotuloStatus para os 4 status", f: R`const r = ["pendente", "pago", "enviado", "cancelado"].map(rotuloStatus).join("|"); return r === "Aguardando pagamento|Pago|A caminho|Cancelado" || "Recebi: " + r;` },
      { d: "podeCancelar", f: R`const ok = podeCancelar({ id: 1, status: "pendente", valor: 1 }) && podeCancelar({ id: 2, status: "pago", valor: 1 }); const nao = !podeCancelar({ id: 3, status: "enviado", valor: 1 }) && !podeCancelar({ id: 4, status: "cancelado", valor: 1 }); return (ok && nao) || "Só pendente e pago podem ser cancelados";` },
      { d: "valorFinal com e sem cupom", f: R`const a = valorFinal({ id: 1, status: "pago", valor: 200, cupom: "DEZ" }), b = valorFinal({ id: 2, status: "pago", valor: 200 }); return (Math.abs(a - 180) < 1e-9 && b === 200) || "Recebi " + a + " e " + b;` }
    ]
  },
  quiz: [
    { p: "O que significa ‹email?: string› num tipo?", o: ["email pode faltar; seu tipo é string | undefined", "email é obrigatório", "email pode ser qualquer coisa", "email é somente leitura"], c: 0, exp: "O ‹?› marca a propriedade como opcional. Ao usar, você precisa tratar o caso ‹undefined›." },
    { p: "Qual a vantagem de ‹type Status = \"pago\" | \"pendente\"› sobre ‹status: string›?", o: ["Ocupa menos memória", "O editor só aceita os valores listados e avisa erros de digitação", "Permite valores numéricos", "O valor é validado em tempo de execução"], c: 1, exp: "Literal types fecham o conjunto de valores válidos, como um CHECK no banco, e o autocompletar sugere as opções." },
    { p: "O TypeScript é \"estrutural\". Isso quer dizer que:", o: ["Só classes podem ser tipadas", "Os tipos ficam salvos na estrutura do objeto em runtime", "O tipo é definido pela estrutura de pastas do projeto", "Um objeto é compatível com um tipo se tiver o formato exigido, independentemente do nome"], c: 3, exp: "O que conta é ter as propriedades certas com os tipos certos. Não é preciso declarar que o objeto \"implementa\" o tipo." }
  ],
  links: [
    { t: "TypeScript: Object Types", u: "https://www.typescriptlang.org/docs/handbook/2/objects.html" },
    { t: "TypeScript: Union Types", u: "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types" },
    { t: "TypeScript: Literal Types", u: "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-types" },
    { t: "TypeScript: type vs interface", u: "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#differences-between-type-aliases-and-interfaces" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ts-3",
  t: "Narrowing e discriminated unions",
  min: 35,
  body: R`
Se uma variável é ‹string | number›, o TypeScript não deixa você chamar ‹.toUpperCase()› nela: e se for número? Você precisa **provar** qual dos tipos ela é naquele ponto. O TS acompanha os seus ‹if› e vai "estreitando" (narrowing) o tipo. É uma das partes mais elegantes da linguagem e o motivo de o código ficar seguro sem ficar verboso.

## As formas de estreitar

~~~live ts | typeof, in, instanceof, igualdade
function formatar(x: string | number | Date | null): string {
  if (x === null) return "—";                 // igualdade: tirou o null
  if (typeof x === "string") return x.trim(); // aqui x é string
  if (typeof x === "number") return x.toFixed(2); // aqui x é number
  return x.toLocaleDateString("pt-BR");       // sobrou: Date
}
console.log(formatar("  oi  "), formatar(3.14159), formatar(new Date(2026, 0, 15)), formatar(null));

type Gato = { miar: () => string };
type Cachorro = { latir: () => string };
function som(a: Gato | Cachorro) {
  // "in": a propriedade existe?
  return "miar" in a ? a.miar() : a.latir();
}
console.log(som({ latir: () => "au" }));

// instanceof com classes e erros
try {
  JSON.parse("{quebrado");
} catch (e) {
  // em catch, e é unknown: verifique antes de usar
  console.log(e instanceof Error ? "Erro: " + e.name : "erro desconhecido");
}
~~~

Resumo:

| técnica | serve para |
|---|---|
| ‹typeof x === "string"› | primitivos: string, number, boolean, function… |
| ‹x === null›, ‹x !== undefined›, ‹if (x)› | tirar ‹null›/‹undefined› |
| ‹"campo" in x› | objetos de formatos diferentes |
| ‹x instanceof Classe› | instâncias de classes (‹Date›, ‹Error›…) |
| ‹Array.isArray(x)› | arrays |
| ‹x.tipo === "..."› | **discriminated unions** (a seguir) |

## Discriminated unions: o padrão mais útil

Dê a cada variante de uma union um campo com um **literal diferente** (o "discriminante", geralmente ‹tipo›, ‹kind› ou ‹status›). Basta checar esse campo para o TS saber exatamente qual variante você tem, com todos os campos dela.

~~~live ts | estado de uma requisição
type Estado =
  | { status: "carregando" }
  | { status: "sucesso"; dados: string[] }
  | { status: "erro"; mensagem: string };

function renderizar(e: Estado): string {
  switch (e.status) {
    case "carregando":
      return "Carregando…";
    case "sucesso":
      return "Itens: " + e.dados.join(", ");  // aqui existe e.dados
    case "erro":
      return "Falhou: " + e.mensagem;          // aqui existe e.mensagem
  }
}

console.log(renderizar({ status: "carregando" }));
console.log(renderizar({ status: "sucesso", dados: ["a", "b"] }));
console.log(renderizar({ status: "erro", mensagem: "timeout" }));
~~~

Compare com a alternativa comum em JavaScript: ‹{ carregando: boolean, dados?: string[], erro?: string }›. Nela, nada impede o estado absurdo "carregando **e** com erro **e** com dados". Com a discriminated union, **estados impossíveis não podem ser representados**. Você vai usar esse padrão em reducers do React, em respostas de API (‹{ ok: true, dados } | { ok: false, erro }›) e em Server Actions.

>⏳ Antes: flags booleanas soltas (‹isLoading›, ‹hasError›, ‹isEmpty›) que precisavam ser mantidas sincronizadas à mão, e ‹if›s que esqueciam algum caso. O switch sobre um discriminante tipado deixa o compilador conferir os casos para você.

## Checagem de exaustividade com never

‹never› é o tipo "que não pode acontecer". Se, no ‹default› do switch, você atribuir o valor a uma variável ‹never›, o TS reclama quando alguém adicionar uma variante nova e esquecer de tratar:

~~~ts | exaustividade
function assertNunca(x: never): never {
  throw new Error("Caso não tratado: " + JSON.stringify(x));
}

function icone(e: Estado) {
  switch (e.status) {
    case "carregando": return "⏳";
    case "sucesso": return "✔";
    case "erro": return "✘";
    default: return assertNunca(e); // se surgir status "vazio", erro aqui no editor
  }
}
~~~

## Type predicates: seus próprios guardas

Uma função que retorna ‹x is Tipo› ensina o TS a estreitar:

~~~ts | type predicate
function ehTexto(x: unknown): x is string {
  return typeof x === "string";
}
const valores: unknown[] = ["a", 1, "b"];
const textos = valores.filter(ehTexto); // string[]
~~~

>💡 Quando o TS reclamar que algo "possibly undefined" ou "is not assignable", não corra para o ‹as› (afirmação de tipo) nem para o ‹!› (non-null assertion). Primeiro tente um narrowing honesto: um ‹if›, um ‹?.›, um ‹??›. O ‹as› só "cala" o compilador; se você estiver errado, o bug volta em produção.
`,
  lab: {
    tipo: "ts",
    enun: R`Implemente:

1. ‹area(f: Forma): number› para a union discriminada abaixo (use ‹switch (f.tipo)›):
   - círculo: ‹Math.PI * raio * raio›
   - retângulo: ‹largura * altura›
   - triângulo: ‹base * altura / 2›
2. ‹descrever(x: string | number | string[]): string›:
   - texto → **"texto com N letras"**
   - número → **"número N"**
   - array → **"lista com N itens"**

Atenção: arrays também têm ‹length›, e ‹typeof []› é ‹"object"›. Use ‹Array.isArray›.

O código inicial tem **erros de tipo** de propósito: ele lê ‹f.raio› e ‹x.length› sem antes estreitar o tipo. Rode, leia os avisos abaixo do editor e resolva com narrowing (sem ‹as› e sem ‹any›).`,
    arquivos: { ts: R`type Forma =
  | { tipo: "circulo"; raio: number }
  | { tipo: "retangulo"; largura: number; altura: number }
  | { tipo: "triangulo"; base: number; altura: number };

function area(f: Forma): number {
  // TODO: switch (f.tipo). Sem estreitar, nem toda Forma tem raio:
  return Math.PI * f.raio * f.raio;
}

function descrever(x: string | number | string[]): string {
  // TODO: typeof e Array.isArray. Número não tem length:
  return "texto com " + x.length + " letras";
}
` },
    sol: { ts: R`type Forma =
  | { tipo: "circulo"; raio: number }
  | { tipo: "retangulo"; largura: number; altura: number }
  | { tipo: "triangulo"; base: number; altura: number };

function area(f: Forma): number {
  switch (f.tipo) {
    case "circulo":
      return Math.PI * f.raio * f.raio;
    case "retangulo":
      return f.largura * f.altura;
    case "triangulo":
      return (f.base * f.altura) / 2;
  }
}

function descrever(x: string | number | string[]): string {
  if (Array.isArray(x)) return "lista com " + x.length + " itens";
  if (typeof x === "string") return "texto com " + x.length + " letras";
  return "número " + x;
}
` },
    dica: R`Dentro de ‹case "circulo":› o TS já sabe que existe ‹f.raio›. Em ‹descrever›, teste ‹Array.isArray(x)› primeiro, depois ‹typeof x === "string"›; o que sobra é número.`,
    tipos: [
      { d: "uma forma que não existe é erro: ‹area({ tipo: \"quadrado\", lado: 2 })›", codigo: R`area({ tipo: "quadrado", lado: 2 });`, espera: "erro" },
      { d: "faltar um campo da variante é erro: círculo sem ‹raio›", codigo: R`area({ tipo: "circulo" });`, espera: "erro" },
      { d: "‹descrever› aceita texto, número e lista de textos, e recusa ‹true›", codigo: R`const a: string = descrever("a") + descrever(1) + descrever(["a"]);
// @ts-expect-error boolean não faz parte da union
descrever(true);`, espera: "ok" },
      { d: "sem ‹any› e sem ‹as› para calar o compilador", semAny: true }
    ],
    testes: [
      { d: "área do retângulo e do triângulo", f: R`const a = area({ tipo: "retangulo", largura: 3, altura: 4 }), b = area({ tipo: "triangulo", base: 6, altura: 2 }); return (a === 12 && b === 6) || "Recebi " + a + " e " + b;` },
      { d: "área do círculo", f: R`const r = area({ tipo: "circulo", raio: 2 }); return Math.abs(r - Math.PI * 4) < 1e-9 || "Recebi " + r;` },
      { d: "descrever texto e número", f: R`const a = descrever("casa"), b = descrever(42); return (a === "texto com 4 letras" && b === "número 42") || "Recebi '" + a + "' e '" + b + "'";` },
      { d: "descrever array", f: R`const r = descrever(["a", "b", "c"]); return r === "lista com 3 itens" || "Recebi '" + r + "'";` }
    ]
  },
  quiz: [
    { p: "O que torna uma union \"discriminada\"?", o: ["Cada variante ter um campo com um valor literal diferente (ex.: tipo: \"circulo\")", "Ter mais de dois tipos", "Usar a palavra-chave discriminated", "Todos os tipos da union serem objetos com os mesmos campos"], c: 0, exp: "O campo literal comum (o discriminante) permite ao TS saber qual variante está em uso só de checar esse campo." },
    { p: "Para que serve atribuir o valor a ‹never› no ‹default› de um switch?", o: ["Deixar o código mais rápido", "Fazer o editor acusar quando surgir uma variante não tratada", "Ignorar casos desconhecidos", "Lançar um erro em runtime para qualquer valor"], c: 1, exp: "Se todos os casos foram tratados, o valor no default tem tipo ‹never›. Se aparecer um caso novo, o tipo não é mais ‹never› e o TS mostra o erro." },
    { p: "Qual verificação distingue um array de um objeto comum?", o: ["‹typeof x === \"array\"›", "‹x.length > 0›", "‹x instanceof Object›", "‹Array.isArray(x)›"], c: 3, exp: "‹typeof› retorna ‹\"object\"› para arrays. ‹Array.isArray› é a forma correta (e o TS entende como narrowing)." }
  ],
  links: [
    { t: "TypeScript: Narrowing", u: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html" },
    { t: "TypeScript: Discriminated unions", u: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions" },
    { t: "TypeScript: Exhaustiveness checking", u: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking" },
    { t: "TypeScript: Type predicates", u: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ts-4",
  t: "Funções tipadas e generics",
  min: 35,
  body: R`
Funções são onde os tipos mais rendem: a assinatura vira um contrato que o editor confere em cada chamada. E os **generics** resolvem um problema que parece difícil: escrever uma função que funciona com qualquer tipo, **sem perder** a informação de qual tipo é.

## Tipando funções

~~~live ts | parâmetros, opcionais, padrões e retorno
// parâmetros e retorno
function somar(a: number, b: number): number {
  return a + b;
}

// opcional (?) e valor padrão
function cumprimentar(nome: string, titulo?: string, pontuacao = "!"): string {
  return "Olá, " + (titulo ? titulo + " " : "") + nome + pontuacao;
}

// arrow function tipada
const dobrar = (x: number): number => x * 2;

// o TIPO de uma função (útil para callbacks)
type Operacao = (a: number, b: number) => number;
const multiplicar: Operacao = (a, b) => a * b;   // a e b inferidos

// objeto de opções desestruturado
function paginar({ pagina = 1, tamanho = 20 }: { pagina?: number; tamanho?: number } = {}) {
  return { offset: (pagina - 1) * tamanho, limit: tamanho };
}

console.log(somar(2, 3), cumprimentar("Ana"), cumprimentar("Souza", "Dra."), dobrar(4), multiplicar(3, 3));
console.log(paginar({ pagina: 3 }));
~~~

Funções ‹async› retornam ‹Promise<T>›: ‹async function buscar(): Promise<Usuario[]>›. Funções que não retornam nada têm retorno ‹void›.

>💡 Em funções exportadas (a "API" de um módulo), escrever o tipo de retorno explícito ajuda: se você mudar o corpo por engano, o erro aparece na função, e não em dez lugares que a usam.

## O problema que generics resolvem

Imagine uma função que retorna o primeiro item de um array:

~~~ts | sem generics
function primeiroAny(xs: any[]): any { return xs[0]; }
const n = primeiroAny([1, 2, 3]); // any: perdeu a informação de que era number

function primeiroNum(xs: number[]): number | undefined { return xs[0]; }
// ...e precisaria de uma versão para string, outra para Usuario...
~~~

Com **generics**, você declara um "parâmetro de tipo" (por convenção, ‹T›). Quem chama decide o que ‹T› é, normalmente sem precisar escrever nada, porque o TS infere:

~~~live ts | generics
function primeiro<T>(xs: T[]): T | undefined {
  return xs[0];
}

const n = primeiro([1, 2, 3]);          // T = number → number | undefined
const s = primeiro(["a", "b"]);         // T = string
const u = primeiro([{ id: 1, nome: "Ana" }]); // T = { id: number; nome: string }
console.log(n, s, u?.nome);

// tipos genéricos também existem
type Resposta<T> = { ok: true; dados: T } | { ok: false; erro: string };
function dividir(a: number, b: number): Resposta<number> {
  return b === 0 ? { ok: false, erro: "divisão por zero" } : { ok: true, dados: a / b };
}
const r = dividir(10, 4);
console.log(r.ok ? r.dados : r.erro); // depois do "r.ok ?", o TS sabe qual dos dois lados é

// restrição: T precisa ter "id"
function porId<T extends { id: number }>(xs: T[], id: number): T | undefined {
  return xs.find((x) => x.id === id);
}
console.log(porId([{ id: 1, nome: "Ana" }, { id: 2, nome: "Bia" }], 2)?.nome);
~~~

Você já usa generics o tempo todo, talvez sem perceber: ‹Array<string>›, ‹Promise<Usuario>›, ‹Map<string, number>›, ‹useState<number>(0)› no React.

## keyof: tipos a partir de chaves

‹keyof T› é a union das chaves de ‹T›. Junto com generics, permite funções como "pegue o campo X de cada objeto", em que o editor só aceita campos que existem e já sabe o tipo do resultado:

~~~ts | keyof e T[K]
type Usuario = { id: number; nome: string; ativo: boolean };
type Chaves = keyof Usuario;  // "id" | "nome" | "ativo"

function pegar<T, K extends keyof T>(obj: T, chave: K): T[K] {
  return obj[chave];
}
const u: Usuario = { id: 1, nome: "Ana", ativo: true };
const nome = pegar(u, "nome");    // string
const ativo = pegar(u, "ativo");  // boolean
// pegar(u, "idade");             // erro: "idade" não é chave de Usuario
~~~

>⏳ Antes: em JavaScript puro, ‹obj[chave]› com uma chave digitada errada simplesmente retornava ‹undefined› e o bug aparecia longe dali. Em linguagens como Java e C#, generics existem há muito tempo; no TypeScript eles são mais flexíveis, porque trabalham sobre a forma dos objetos.

>! Não exagere. Generics são ótimos em funções utilitárias e bibliotecas. No código do dia a dia (componentes, regras de negócio), tipos concretos são mais legíveis. Se uma função tem ‹<T, U, V, W>›, provavelmente está fazendo coisa demais.
`,
  lab: {
    tipo: "ts",
    enun: R`Escreva três funções **genéricas**:

1. ‹ultimo<T>(xs: T[]): T | undefined›: o último item (ou ‹undefined› se vazio).
2. ‹pegarCampo<T, K extends keyof T>(xs: T[], chave: K): T[K][]›: os valores daquele campo, na ordem. Ex.: ‹pegarCampo(usuarios, "nome")› → ‹["Ana", "Bia"]›.
3. ‹agruparPor<T, K extends keyof T>(xs: T[], chave: K): Record<string, T[]>›: agrupa os itens pelo valor do campo (convertido para texto com ‹String(...)›). Ex.: agrupar pedidos por ‹"status"› → ‹{ pago: [...], pendente: [...] }›.`,
    arquivos: { ts: R`function ultimo<T>(xs: T[]): T | undefined {
  // TODO
  return undefined;
}

function pegarCampo<T, K extends keyof T>(xs: T[], chave: K): T[K][] {
  // TODO: map
  return [];
}

function agruparPor<T, K extends keyof T>(xs: T[], chave: K): Record<string, T[]> {
  // TODO: reduce (ou um for...of)
  return {};
}
` },
    sol: { ts: R`function ultimo<T>(xs: T[]): T | undefined {
  return xs.at(-1);
}

function pegarCampo<T, K extends keyof T>(xs: T[], chave: K): T[K][] {
  return xs.map((x) => x[chave]);
}

function agruparPor<T, K extends keyof T>(xs: T[], chave: K): Record<string, T[]> {
  const grupos: Record<string, T[]> = {};
  for (const x of xs) {
    const k = String(x[chave]);
    (grupos[k] ??= []).push(x);
  }
  return grupos;
}

console.log(agruparPor([{ s: "a" }, { s: "b" }, { s: "a" }], "s"));
` },
    dica: R`‹xs.at(-1)› pega o último. ‹xs.map(x => x[chave])›. Para agrupar: crie ‹const grupos: Record<string, T[]> = {}›, percorra com ‹for...of›, calcule ‹String(x[chave])› e faça ‹(grupos[k] ??= []).push(x)›.`,
    tipos: [
      { d: "‹ultimo([1, 2, 3])› é ‹number | undefined›: usar como texto é erro", codigo: R`const s: string = ultimo([1, 2, 3]);`, espera: "erro", erroTS: 2322 },
      { d: "‹pegarCampo› devolve o tipo do campo: ‹string[]› para ‹\"nome\"›", codigo: R`const nomes: string[] = pegarCampo([{ nome: "Ana", idade: 30 }], "nome");
const idades: number[] = pegarCampo([{ nome: "Ana", idade: 30 }], "idade");`, espera: "ok" },
      { d: "pedir um campo que não existe é erro: ‹pegarCampo(usuarios, \"email\")›", codigo: R`pegarCampo([{ nome: "Ana" }], "email");`, espera: "erro", erroTS: 2345 },
      { d: "‹agruparPor› mantém o tipo dos itens em cada grupo", codigo: R`const g: Record<string, { s: string; n: number }[]> = agruparPor([{ s: "a", n: 1 }], "s");`, espera: "ok" },
      { d: "nenhum ‹any› escrito à mão (os genéricos fazem o trabalho)", semAny: true }
    ],
    testes: [
      { d: "ultimo", f: R`const a = ultimo([1, 2, 3]), b = ultimo([]); return (a === 3 && b === undefined) || "Recebi " + a + " e " + b;` },
      { d: "pegarCampo", f: R`const r = pegarCampo([{ id: 1, nome: "Ana" }, { id: 2, nome: "Bia" }], "nome"); return JSON.stringify(r) === '["Ana","Bia"]' || "Recebi " + JSON.stringify(r);` },
      { d: "agruparPor", f: R`const ps = [{ id: 1, status: "pago" }, { id: 2, status: "pendente" }, { id: 3, status: "pago" }]; const g = agruparPor(ps, "status"); if (!g.pago || !g.pendente) return "Esperava as chaves pago e pendente, recebi " + JSON.stringify(Object.keys(g)); return (g.pago.map(p => p.id).join() === "1,3" && g.pendente.length === 1) || "Grupos errados: " + JSON.stringify(g);` },
      { d: "agruparPor com campo numérico", f: R`const g = agruparPor([{ n: 1 }, { n: 2 }, { n: 1 }], "n"); return (g["1"] && g["1"].length === 2 && g["2"].length === 1) || "Recebi " + JSON.stringify(g);` }
    ]
  },
  quiz: [
    { p: "Qual o tipo de ‹primeiro([\"a\", \"b\"])› se ‹function primeiro<T>(xs: T[]): T | undefined›?", o: ["any", "T", "string[]", "string | undefined"], c: 3, exp: "O TS infere ‹T = string› pelo argumento, então o retorno é ‹string | undefined›." },
    { p: "O que ‹K extends keyof T› garante?", o: ["Que K é um número", "Que T tem exatamente uma chave", "Que K é opcional em T", "Que K é uma das chaves de T"], c: 3, exp: "‹keyof T› é a união das chaves de T. Com a restrição, só nomes de campos existentes são aceitos." },
    { p: "Qual o tipo de retorno de ‹async function f() { return 1 }›?", o: ["number", "void", "Promise<number>", "Promise<void>"], c: 2, exp: "Toda função ‹async› retorna uma Promise do valor retornado." }
  ],
  links: [
    { t: "TypeScript: More on Functions", u: "https://www.typescriptlang.org/docs/handbook/2/functions.html" },
    { t: "TypeScript: Generics", u: "https://www.typescriptlang.org/docs/handbook/2/generics.html" },
    { t: "TypeScript: Keyof Type Operator", u: "https://www.typescriptlang.org/docs/handbook/2/keyof-types.html" },
    { t: "TypeScript: Indexed Access Types", u: "https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ts-5",
  t: "Utility types e dados de API",
  min: 40,
  body: R`
Uma regra de ouro do TypeScript é **não repetir tipos**. Se você já tem ‹Usuario›, o formulário de edição (tudo opcional), a listagem (só ‹id› e ‹nome›) e o cadastro (sem ‹id›) devem ser **derivados** dele. Assim, quando ‹Usuario› muda, tudo acompanha. Para isso existem os *utility types*, que vêm prontos na linguagem.

## Os utility types mais usados

| tipo | resultado |
|---|---|
| ‹Partial<T>› | todos os campos opcionais (ótimo para "atualizações") |
| ‹Required<T>› | todos obrigatórios |
| ‹Readonly<T>› | nada pode ser reatribuído |
| ‹Pick<T, "a">› | só os campos escolhidos |
| ‹Omit<T, "a">› | todos menos os escolhidos |
| ‹Record<K, V>› | objeto com chaves K e valores V |
| ‹ReturnType<typeof f>› | o tipo que a função ‹f› retorna |
| ‹Awaited<T>› | o valor "de dentro" de uma Promise |
| ‹NonNullable<T>› | tira ‹null› e ‹undefined› |

~~~live ts | derivando tipos
type Usuario = {
  id: number;
  nome: string;
  email: string;
  senhaHash: string;
  criadoEm: string;
};

type NovoUsuario = Omit<Usuario, "id" | "criadoEm">;   // cadastro
type UsuarioPublico = Omit<Usuario, "senhaHash">;       // o que a API devolve
type ItemLista = Pick<Usuario, "id" | "nome">;          // listagem
type Edicao = Partial<NovoUsuario>;                     // PATCH

function criarSessao(u: UsuarioPublico) {
  return { usuarioId: u.id, expira: Date.now() + 3600_000 };
}
type Sessao = ReturnType<typeof criarSessao>;           // { usuarioId: number; expira: number }

const mudanca: Edicao = { nome: "Ana Souza" };
const item: ItemLista = { id: 1, nome: "Ana" };
const s: Sessao = criarSessao({ id: 1, nome: "Ana", email: "a@x.com", criadoEm: "2026-01-01" });
console.log(mudanca, item, typeof s.expira);
~~~

>💡 Repare como isso lembra SQL: ‹Pick› é um ‹SELECT id, nome›, ‹Omit› é "todas as colunas menos a senha". Pensar nos tipos como **visões** de uma entidade ajuda muito.

## Tipando dados que vêm de fora

Aqui mora a pegadinha mais importante do TypeScript. Veja:

~~~ts | o jeito comum, e perigoso
const resp = await fetch("/api/usuarios/1");
const u = (await resp.json()) as Usuario; // "confia em mim"
console.log(u.email.toLowerCase());       // e se a API mudou e não manda email?
~~~

‹resp.json()› retorna ‹any›. O ‹as Usuario› só **afirma** o tipo; não verifica nada. Se o backend mudar, o TS continua feliz e o erro estoura em produção. O jeito seguro é tratar a resposta como ‹unknown› e **validar em tempo de execução**:

~~~live ts | validando com um type guard
type Produto = { id: number; nome: string; preco: number };

function ehProduto(x: unknown): x is Produto {
  return (
    typeof x === "object" && x !== null &&
    typeof (x as Produto).id === "number" &&
    typeof (x as Produto).nome === "string" &&
    typeof (x as Produto).preco === "number"
  );
}

// simulando o que chegou de uma API
const respostas: unknown[] = [
  JSON.parse('{"id": 1, "nome": "Teclado", "preco": 150}'),
  JSON.parse('{"id": "2", "nome": "Mouse"}'),
];

for (const r of respostas) {
  if (ehProduto(r)) console.log("válido:", r.nome, r.preco);
  else console.log("inválido, descartado:", r);
}
~~~

Escrever guardas na mão para cada tipo cansa. Por isso, no mundo real, usamos uma **biblioteca de validação**. A mais popular é o **Zod**: você descreve o esquema uma vez, ele valida em runtime **e** gera o tipo TypeScript:

~~~ts | prévia: Zod (detalhes no módulo de backend)
import { z } from "zod";

const ProdutoSchema = z.object({
  id: z.number(),
  nome: z.string().min(1),
  preco: z.number().positive(),
});
type Produto = z.infer<typeof ProdutoSchema>; // o tipo sai do esquema

const dados = ProdutoSchema.parse(await resp.json()); // lança erro se vier errado
~~~

>⏳ Antes: no PHP ou no ASP você validava formulário com uma pilha de ‹if (!isset(...))›, e no front repetia tudo com jQuery Validation, sem garantia de que as duas regras batiam. Hoje o mesmo esquema Zod pode validar o formulário no navegador, a entrada da API no servidor e ainda gerar os tipos.

## satisfies: checar sem perder a precisão

Às vezes você quer conferir que um objeto segue um tipo, mas manter os tipos específicos dos valores. É o papel do ‹satisfies›:

~~~ts | satisfies
type Rotas = Record<string, { caminho: string; publico: boolean }>;
const rotas = {
  inicio: { caminho: "/", publico: true },
  painel: { caminho: "/painel", publico: false },
} satisfies Rotas;
rotas.painel.caminho; // o TS sabe que "painel" existe (com ": Rotas" ele não saberia)
~~~

>! Toda vez que escrever ‹as› em dados externos, pergunte: "e se vier diferente?". Valide na **fronteira** (resposta de API, formulário, ‹localStorage›, variáveis de ambiente) e, dali para dentro, confie nos tipos.
`,
  lab: {
    tipo: "ts",
    enun: R`A API simulada responde em ‹/api/usuarios/ID›:

- ‹/api/usuarios/1›: um usuário válido ‹{ id: 1, nome: "Ana", email: "ana@exemplo.com" }›;
- ‹/api/usuarios/2›: um usuário **inválido** (o ‹id› veio como texto);
- qualquer outro id: ‹ok: false› com status 404.

Implemente:

1. ‹ehUsuario(x: unknown): x is Usuario›: ‹true› se ‹x› é objeto com ‹id› number, ‹nome› string e ‹email› string.
2. ‹buscarUsuario(id: number): Promise<Usuario>›: busca, e **lança erro** (‹throw new Error(...)›) se a resposta não for ok ou se os dados não passarem em ‹ehUsuario›.
3. ‹atualizar(u: Usuario, mudancas: Partial<Omit<Usuario, "id">>): Usuario›: retorna um **novo** usuário com as mudanças aplicadas (sem alterar o original e sem permitir trocar o ‹id›).`,
    setup: R`(function () {
  var dados = {
    "/api/usuarios/1": { id: 1, nome: "Ana", email: "ana@exemplo.com" },
    "/api/usuarios/2": { id: "2", nome: "Bruno", email: "bruno@exemplo.com" }
  };
  window.fetch = function (url) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        var ok = Object.prototype.hasOwnProperty.call(dados, url);
        resolve({ ok: ok, status: ok ? 200 : 404, json: function () { return Promise.resolve(ok ? JSON.parse(JSON.stringify(dados[url])) : { erro: "não encontrado" }); } });
      }, 30);
    });
  };
})();`,
    arquivos: { ts: R`type Usuario = { id: number; nome: string; email: string };

function ehUsuario(x: unknown): x is Usuario {
  // TODO: checar cada campo
  return true;
}

async function buscarUsuario(id: number): Promise<Usuario> {
  const resp = await fetch("/api/usuarios/" + id);
  const dados = await resp.json();
  return dados as Usuario; // TODO: nada de "as"! confira resp.ok e valide
}

function atualizar(u: Usuario, mudancas: Partial<Omit<Usuario, "id">>): Usuario {
  // TODO: novo objeto, id preservado
  return Object.assign(u, mudancas);
}
` },
    sol: { ts: R`type Usuario = { id: number; nome: string; email: string };

function ehUsuario(x: unknown): x is Usuario {
  if (typeof x !== "object" || x === null) return false;
  const o = x as Record<string, unknown>;
  return typeof o.id === "number" && typeof o.nome === "string" && typeof o.email === "string";
}

async function buscarUsuario(id: number): Promise<Usuario> {
  const resp = await fetch("/api/usuarios/" + id);
  if (!resp.ok) throw new Error("HTTP " + resp.status);
  const dados: unknown = await resp.json();
  if (!ehUsuario(dados)) throw new Error("Dados inválidos da API");
  return dados;
}

function atualizar(u: Usuario, mudancas: Partial<Omit<Usuario, "id">>): Usuario {
  return { ...u, ...mudancas, id: u.id };
}

buscarUsuario(1).then((u) => console.log(u.nome));
` },
    dica: R`Em ‹ehUsuario›: primeiro ‹typeof x === "object" && x !== null›, depois ‹const o = x as Record<string, unknown>› e confira ‹typeof o.id === "number"› etc. Em ‹buscarUsuario›: ‹if (!resp.ok) throw new Error(...)›, guarde o JSON como ‹unknown› e use ‹ehUsuario›. Em ‹atualizar›: ‹{ ...u, ...mudancas, id: u.id }›.`,
    tipos: [
      { d: "‹buscarUsuario› devolve ‹Promise<Usuario>›", codigo: R`const p: Promise<Usuario> = buscarUsuario(1);`, espera: "ok" },
      { d: "‹ehUsuario› é um type guard: depois do ‹if›, ‹v.email› é string", codigo: R`const v: unknown = JSON.parse("{}");
if (ehUsuario(v)) { const e: string = v.email; }`, espera: "ok" },
      { d: "‹atualizar› não aceita mudar o ‹id›", codigo: R`atualizar({ id: 1, nome: "Ana", email: "a@b.com" }, { id: 2 });`, espera: "erro" },
      { d: "‹atualizar› confere o tipo de cada campo: ‹{ nome: 5 }› é erro", codigo: R`atualizar({ id: 1, nome: "Ana", email: "a@b.com" }, { nome: 5 });`, espera: "erro", erroTS: 2322 },
      { d: "nenhum ‹any› escrito à mão (use ‹unknown› para o que vem da API)", semAny: true }
    ],
    testes: [
      { d: "ehUsuario aceita válido e recusa inválidos", f: R`if (!ehUsuario({ id: 1, nome: "A", email: "a@x" })) return "Recusou um usuário válido"; if (ehUsuario({ id: "1", nome: "A", email: "a@x" })) return "Aceitou id como texto"; if (ehUsuario(null)) return "Aceitou null"; return !ehUsuario({ id: 1, nome: "A" }) || "Aceitou sem email";` },
      { d: "buscarUsuario(1) retorna a Ana", f: R`const u = await buscarUsuario(1); return (u && u.nome === "Ana" && u.id === 1) || "Recebi " + JSON.stringify(u);` },
      { d: "buscarUsuario(2) rejeita dados inválidos", f: R`try { const u = await buscarUsuario(2); return "Deveria lançar erro, mas retornou " + JSON.stringify(u); } catch (e) { return true; }` },
      { d: "buscarUsuario(99) rejeita o 404", f: R`try { const u = await buscarUsuario(99); return "Deveria lançar erro, mas retornou " + JSON.stringify(u); } catch (e) { return true; }` },
      { d: "atualizar cria um novo objeto e preserva o id", f: R`const u = { id: 1, nome: "Ana", email: "a@x" }; const n = atualizar(u, { nome: "Ana Souza", id: 9 }); if (u.nome !== "Ana") return "O original foi alterado"; return (n.nome === "Ana Souza" && n.id === 1 && n.email === "a@x") || "Recebi " + JSON.stringify(n);` }
    ]
  },
  quiz: [
    { p: "Qual tipo representa \"Usuario sem o campo senhaHash\"?", o: ["‹Pick<Usuario, \"senhaHash\">›", "‹Omit<Usuario, \"senhaHash\">›", "‹Partial<Usuario>›", "‹Required<Usuario>›"], c: 1, exp: "‹Omit› remove os campos listados. ‹Pick› faria o contrário: só o ‹senhaHash›." },
    { p: "O que ‹(await resp.json()) as Usuario› garante em runtime?", o: ["Que os dados têm o formato de Usuario", "Nada: é só uma afirmação para o compilador", "Que a resposta foi 200", "Que os campos extras são removidos"], c: 1, exp: "‹as› não verifica nada. Para garantir, valide (type guard ou Zod) tratando o JSON como ‹unknown›." },
    { p: "Qual a vantagem principal do Zod sobre escrever só o ‹type›?", o: ["Ele deixa o código mais curto", "Valida em tempo de execução e gera o tipo a partir do mesmo esquema", "Ele substitui o TypeScript", "Ele roda mais rápido que o TypeScript"], c: 1, exp: "O esquema é a fonte única: valida dados reais em runtime e, com ‹z.infer›, fornece o tipo estático." }
  ],
  links: [
    { t: "TypeScript: Utility Types", u: "https://www.typescriptlang.org/docs/handbook/utility-types.html" },
    { t: "TypeScript: satisfies", u: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator" },
    { t: "Zod: documentação", u: "https://zod.dev/" },
    { t: "MDN: Response.json()", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/Response/json" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ts-6",
  t: "tsconfig, strict e TypeScript com React",
  min: 35,
  body: R`
Para fechar o módulo, duas coisas práticas: como o TypeScript é configurado num projeto real (o ‹tsconfig.json›) e como ele aparece no React, que é para onde você vai em seguida.

## O tsconfig.json

Todo projeto TS tem um ‹tsconfig.json› na raiz. Quando você cria um projeto com Vite ou Next.js, ele já vem pronto e raramente precisa mexer. Mas é bom saber ler:

~~~json | tsconfig.json típico de um app com bundler (2026)
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["src"]
}
~~~

| opção | o que faz |
|---|---|
| ‹strict› | liga o pacote de checagens rigorosas (veja abaixo). **Sempre ligado** em projeto novo. |
| ‹target› / ‹lib› | qual versão de JavaScript sai e quais APIs existem (DOM, ES2023…) |
| ‹module› / ‹moduleResolution: "bundler"› | usa ES modules e resolve imports como o Vite/Next resolvem |
| ‹jsx› | como tratar JSX (no React moderno, ‹react-jsx›) |
| ‹noEmit› | o ‹tsc› só checa; quem gera o JavaScript é o bundler |
| ‹noUncheckedIndexedAccess› | ‹lista[0]› passa a poder ser ‹undefined›, como é na vida real (pega muitos bugs) |
| ‹isolatedModules› | garante que cada arquivo pode ser compilado sozinho (exigência de esbuild, Babel, SWC) |
| ‹paths› | atalhos de import, como ‹@/components/Botao› |

## O que o strict liga

O mais importante é ‹strictNullChecks›: sem ele, ‹null› e ‹undefined› cabem em qualquer tipo, e o TS deixa passar o bug mais comum de todos. Com ele, ‹string› é **só** string; se pode faltar, o tipo precisa dizer ‹string | null›, e você é obrigado a tratar. O ‹strict› também liga ‹noImplicitAny› (parâmetro sem tipo vira erro, em vez de ‹any› silencioso), entre outros.

>! Migrando um projeto JavaScript antigo? Dá para ir aos poucos: ‹allowJs› deixa ‹.js› e ‹.ts› conviverem, e você renomeia arquivo por arquivo. Mas em projeto **novo**, comece com ‹strict: true›. Desligar depois é fácil; ligar depois, com mil erros acumulados, é doloroso.

## Quem checa, quem compila

Em 2026 o fluxo típico é dividido:

- **Compilar** (remover tipos e gerar JavaScript): Vite (com esbuild/Rolldown), Next.js (com SWC/Turbopack). Muito rápido, porque **não checa** tipos.
- **Checar**: o editor (VS Code, o tempo todo) e o comando ‹tsc --noEmit›, que você roda no terminal e no CI (integração contínua) antes do deploy.

O próprio Node, nas versões recentes, consegue executar arquivos ‹.ts› removendo os tipos (type stripping), também sem checar. A lição é sempre a mesma: **o ‹tsc› (ou o editor) é quem garante os tipos**.

>⏳ Antes: o TS era compilado inteiro pelo ‹tsc› a cada mudança, às vezes com plugins lentos no Webpack. Separar "remover tipos" (instantâneo) de "checar tipos" (no editor e no CI) é o que deixou o ciclo de desenvolvimento rápido.

## TypeScript com React: prévia

No React, cada componente é uma função que recebe um objeto ‹props›. Com TypeScript, você descreve esse objeto:

~~~live tsx | props tipadas
import { useState } from "react";

type BotaoProps = {
  rotulo: string;
  variante?: "primario" | "secundario";
  aoClicar: () => void;
};

function Botao({ rotulo, variante = "primario", aoClicar }: BotaoProps) {
  const estilo = variante === "primario"
    ? { background: "#0b6bcb", color: "white" }
    : { background: "#eef3f9", color: "#17212e" };
  return (
    <button onClick={aoClicar} style={{ ...estilo, border: 0, padding: "8px 14px", borderRadius: 6, marginRight: 8 }}>
      {rotulo}
    </button>
  );
}

export default function App() {
  const [n, setN] = useState<number>(0);
  return (
    <div>
      <p>Cliques: {n}</p>
      <Botao rotulo="Somar" aoClicar={() => setN(n + 1)} />
      <Botao rotulo="Zerar" variante="secundario" aoClicar={() => setN(0)} />
    </div>
  );
}
~~~

No VS Code, ao escrever ‹<Botao›, o editor lista as props, avisa se faltar ‹aoClicar› e recusa ‹variante="terciario"›. É documentação viva do componente. Você vai aprofundar isso no módulo de React; aqui o objetivo é reconhecer o padrão: ‹type XxxProps = {…}› + desestruturação no parâmetro.

>💡 ‹useState<number>(0)› mostra um generic na prática. Quase sempre o TS infere sozinho pelo valor inicial; escreva o tipo quando o valor inicial não diz tudo, como ‹useState<Usuario | null>(null)›.
`,
  lab: {
    tipo: "react",
    enun: R`Em TypeScript + React, crie o componente ‹Cartao› com as props tipadas:

- ‹titulo: string› (obrigatório), mostrado num ‹<h2>›;
- ‹descricao?: string› (opcional), mostrada num ‹<p>›; se não vier, mostre **"Sem descrição"**;
- ‹destaque?: boolean› (opcional, padrão ‹false›): quando verdadeiro, o elemento raiz recebe as classes ‹cartao destaque›; senão só ‹cartao›.

O ‹App› já renderiza dois cartões; ajuste só o ‹Cartao› e o tipo ‹CartaoProps›.`,
    arquivos: { tsx: R`type CartaoProps = {
  titulo: string;
  // TODO: descricao e destaque (opcionais)
};

function Cartao({ titulo }: CartaoProps) {
  return (
    <div className="cartao">
      <h2>{titulo}</h2>
    </div>
  );
}

export default function App() {
  return (
    <div>
      <Cartao titulo="Plano Pro" descricao="Tudo liberado" destaque />
      <Cartao titulo="Plano Básico" />
    </div>
  );
}
`, css: R`.cartao { border: 1px solid #c9d3df; border-radius: 8px; padding: 8px 14px; margin: 8px 0 }
.destaque { border-color: #0b6bcb; box-shadow: 0 0 0 2px #0b6bcb33 }
h2 { margin: 0 0 4px; font-size: 18px }` },
    sol: { tsx: R`type CartaoProps = {
  titulo: string;
  descricao?: string;
  destaque?: boolean;
};

function Cartao({ titulo, descricao, destaque = false }: CartaoProps) {
  return (
    <div className={destaque ? "cartao destaque" : "cartao"}>
      <h2>{titulo}</h2>
      <p>{descricao ?? "Sem descrição"}</p>
    </div>
  );
}

export default function App() {
  return (
    <div>
      <Cartao titulo="Plano Pro" descricao="Tudo liberado" destaque />
      <Cartao titulo="Plano Básico" />
    </div>
  );
}
`, css: R`.cartao { border: 1px solid #c9d3df; border-radius: 8px; padding: 8px 14px; margin: 8px 0 }
.destaque { border-color: #0b6bcb; box-shadow: 0 0 0 2px #0b6bcb33 }
h2 { margin: 0 0 4px; font-size: 18px }` },
    dica: R`Acrescente ‹descricao?: string› e ‹destaque?: boolean› ao tipo. No parâmetro: ‹{ titulo, descricao, destaque = false }›. Classe: ‹className={destaque ? "cartao destaque" : "cartao"}›. Texto: ‹{descricao ?? "Sem descrição"}›.`,
    tipos: [
      { d: "‹<Cartao titulo=\"…\" descricao=\"…\" destaque />› é aceito (as props opcionais existem)", codigo: R`const a = <Cartao titulo="Pro" descricao="Tudo" destaque />;
const b = <Cartao titulo="Básico" />;`, espera: "ok" },
      { d: "sem ‹titulo› é erro: ele é obrigatório", codigo: R`const c = <Cartao descricao="x" />;`, espera: "erro", erroTS: 2741 },
      { d: "‹titulo={1}› é erro: o título é texto", codigo: R`const d = <Cartao titulo={1} />;`, espera: "erro", erroTS: 2322 },
      { d: "‹destaque=\"sim\"› é erro: destaque é boolean", codigo: R`const e = <Cartao titulo="X" destaque="sim" />;`, espera: "erro", erroTS: 2322 },
      { d: "nenhum ‹any› escrito à mão", semAny: true }
    ],
    testes: [
      { d: "renderiza os dois cartões com títulos", f: R`const cs = t.$$(".cartao"); if (cs.length !== 2) return "Esperava 2 elementos .cartao, achei " + cs.length; return (t.text(cs[0].querySelector("h2")) === "Plano Pro" && t.text(cs[1].querySelector("h2")) === "Plano Básico") || "Títulos errados";` },
      { d: "mostra a descrição", f: R`const p = t.$$(".cartao")[0].querySelector("p"); return (p && t.text(p) === "Tudo liberado") || "O primeiro cartão deveria mostrar 'Tudo liberado'";` },
      { d: "\"Sem descrição\" quando não há descrição", f: R`const p = t.$$(".cartao")[1].querySelector("p"); return (p && t.text(p) === "Sem descrição") || "O segundo cartão deveria mostrar 'Sem descrição'";` },
      { d: "classe destaque só no primeiro", f: R`const cs = t.$$(".cartao"); return (cs[0].classList.contains("destaque") && !cs[1].classList.contains("destaque")) || "Só o primeiro cartão deve ter a classe destaque";` }
    ]
  },
  quiz: [
    { p: "O que ‹strictNullChecks› (parte do strict) muda?", o: ["Proíbe usar null", "Converte null em string vazia", "null e undefined deixam de caber em qualquer tipo; precisam ser declarados e tratados", "Avisa quando uma variável não é usada"], c: 2, exp: "Com ele, ‹string› não aceita ‹null›. Se o valor pode faltar, o tipo deve dizer (‹string | null›) e o TS obriga a tratar." },
    { p: "Num projeto Vite, quem checa os tipos?", o: ["O Vite, a cada build", "O navegador", "O editor e o comando tsc --noEmit (por exemplo, no CI)", "O React, ao montar os componentes"], c: 2, exp: "O Vite só remove os tipos (rápido). A checagem é feita pelo ‹tsc› e pelo editor." },
    { p: "Como se tipam as props de um componente React?", o: ["Com PropTypes obrigatoriamente", "Com um type/interface para o objeto de props, usado no parâmetro da função", "Não é possível tipar props", "Com comentários JSDoc obrigatórios em cada prop"], c: 1, exp: "Ex.: ‹function Botao({ rotulo }: BotaoProps)›. PropTypes era a checagem em runtime da era pré-TypeScript." }
  ],
  pc: [
    "Crie um projeto: ‹pnpm create vite meu-app --template react-ts›, entre na pasta, ‹pnpm install› e abra no VS Code (‹code .›).",
    "Abra os arquivos ‹tsconfig*.json› gerados e localize ‹strict›, ‹jsx› e ‹moduleResolution›.",
    "Em ‹src/App.tsx›, crie um componente com props tipadas e use-o faltando uma prop obrigatória. Veja o erro no editor e depois rode ‹pnpm tsc -b› (ou ‹pnpm tsc --noEmit›) no terminal."
  ],
  links: [
    { t: "TypeScript: TSConfig Reference", u: "https://www.typescriptlang.org/tsconfig/" },
    { t: "TypeScript: strict", u: "https://www.typescriptlang.org/tsconfig/#strict" },
    { t: "react.dev: Using TypeScript", u: "https://react.dev/learn/typescript" },
    { t: "Vite: TypeScript", u: "https://vite.dev/guide/features.html#typescript" }
  ]
}

  ]
});
}
