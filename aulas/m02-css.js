{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];
M.push({
  id: "css",
  n: 2,
  t: "CSS moderno: layout, responsivo, animação",
  zona: "css",
  fase: 1,
  resumo: "O CSS de 2026: cascata e camadas, variáveis e nesting nativos, seletores como :has, Flexbox e Grid, responsivo com clamp e container queries, animações respeitosas e tema claro/escuro.",
  aulas: [
/* ------------------------------------------------------------------ */
{
  id: "css-1",
  t: "Cascata, especificidade, box model e @layer",
  min: 40,
  body: R`
## Por que o CSS "não obedece"

Quase toda frustração com CSS vem de um ponto: várias regras se aplicam ao mesmo elemento e você não sabe qual vence. A **cascata** é o algoritmo que decide. Entendê-la acaba com o reflexo de sair colocando ‹!important›.

Quando duas declarações disputam a mesma propriedade do mesmo elemento, o navegador compara, nesta ordem:

1. **Origem e importância**: estilos do navegador < seus estilos < seus ‹!important›.
2. **Camada** (‹@layer›): estilos fora de camada vencem os de dentro; entre camadas, a declarada por último vence.
3. **Especificidade** do seletor.
4. **Ordem no código**: empatou em tudo, vence a que aparece por último.

## Especificidade: a "pontuação" do seletor

Pense em três colunas (A, B, C), comparadas da esquerda para a direita:

| Seletor | A (ids) | B (classes, atributos, pseudo-classes) | C (tags, pseudo-elementos) |
|---|---|---|---|
| ‹p› | 0 | 0 | 1 |
| ‹.card p› | 0 | 1 | 1 |
| ‹.card .titulo› | 0 | 2 | 0 |
| ‹#menu a› | 1 | 0 | 1 |
| ‹#menu a:hover› | 1 | 1 | 1 |
| ‹style="..."› | vence todos (exceto !important) | | |

Um único id (1,0,0) vence qualquer quantidade de classes (0,15,0). Por isso a recomendação moderna é **evitar ids no CSS** e trabalhar com classes de especificidade baixa e parecida.

~~~live web | quem vence? mude a ordem e os seletores
<div id="caixa" class="caixa">
  <p class="texto">De que cor eu fico?</p>
</div>
<style>
  #caixa p { color: crimson; }      /* (1,0,1) */
  .caixa .texto { color: seagreen; } /* (0,2,0) */
  p { color: royalblue; }            /* (0,0,1) */
</style>
<script>
  console.log("cor calculada:", getComputedStyle(document.querySelector(".texto")).color);
</script>
~~~

Apague a primeira regra e rode de novo: agora a classe vence a tag.

>⏳ Antes: folhas de estilo com milhares de linhas, seletores como ‹#conteudo div.box ul li a span› e uma escalada de ‹!important› para "ganhar a briga". Hoje: classes simples, componentes que trazem o próprio CSS, ‹@layer› para organizar prioridades e ‹:where()› para zerar especificidade quando convém.

## Box model e box-sizing

Todo elemento é uma caixa: **conteúdo**, **padding** (espaço interno), **border** e **margin** (espaço externo). A pegadinha histórica: por padrão (‹box-sizing: content-box›), o ‹width› vale só para o conteúdo. Uma caixa com ‹width: 200px›, ‹padding: 20px› e borda de 2px ocupa **244px**.

Com ‹box-sizing: border-box›, o ‹width› inclui padding e borda. É o comportamento intuitivo, e todo projeto moderno começa com:

~~~css | o reset que todo projeto tem
*, *::before, *::after {
  box-sizing: border-box;
}
~~~

~~~live web | content-box × border-box
<div class="a">content-box</div>
<div class="b">border-box</div>
<style>
  div { width: 200px; padding: 20px; border: 2px solid #334155; margin-bottom: 8px; background: #e0e7ff; }
  .a { box-sizing: content-box; }
  .b { box-sizing: border-box; }
</style>
<script>
  for (const d of document.querySelectorAll("div"))
    console.log(d.className, "ocupa", d.getBoundingClientRect().width + "px");
</script>
~~~

>⏳ Esse era o famoso "box model do IE": o IE5 em quirks mode usava, por engano, o comportamento de ‹border-box›, e todo mundo escrevia hacks para corrigir. Ironia da história: o "jeito errado" do IE virou a preferência de todos, agora de forma explícita.

Lembre também do **colapso de margens**: margens verticais de blocos vizinhos não somam, prevalece a maior. Dentro de containers flex e grid isso não acontece, outro motivo para preferir ‹gap›.

## @layer: prioridade explícita

Com ‹@layer› você declara camadas e a ordem delas. Uma regra numa camada posterior vence uma regra de camada anterior **mesmo com especificidade menor**. E estilos fora de qualquer camada vencem todas as camadas.

~~~css | organização em camadas
@layer reset, base, componentes, utilitarios;

@layer base {
  #app button { background: gray; }   /* especificidade alta, camada baixa */
}

@layer componentes {
  .btn-primario { background: royalblue; } /* vence: camada posterior */
}
~~~

Isso é ótimo para integrar CSS de terceiros: coloque a biblioteca numa camada baixa e seu código sempre vence, sem guerra de especificidade. O Tailwind v4 usa camadas exatamente assim.

>! ‹!important› inverte a ordem das camadas (um ‹!important› numa camada baixa vence o de uma camada alta). Mais um motivo para reservá-lo a casos realmente excepcionais.

>💡 No DevTools, aba Elements, painel Styles: as regras aparecem ordenadas por prioridade, e as declarações que perderam ficam riscadas. É o melhor jeito de depurar a cascata.
`,
  lab: {
    tipo: "web",
    enun: R`Dois problemas clássicos para resolver **só no CSS**:

1. O ‹.card› tem ‹width: 240px›, mas por causa do padding e da borda ocupa mais que isso. Faça **todos os elementos** usarem ‹box-sizing: border-box› (com ‹*, *::before, *::after›), de modo que o card ocupe exatamente 240px.
2. O botão ‹.btn-primario› deveria ser ‹royalblue›, mas a regra ‹#app button› vence por especificidade. Resolva **sem ‹!important›** e sem mudar o HTML. Sugestão: coloque a regra ‹#app button› dentro de ‹@layer base { ... }› (estilos fora de camada vencem os de dentro), ou crie camadas para as duas.`,
    arquivos: {
      html: R`<div id="app">
  <div class="card">Card de 240px</div>
  <button class="btn-primario">Comprar</button>
</div>`,
      css: R`/* TODO 1: box-sizing: border-box para todos os elementos */

.card { width: 240px; padding: 20px; border: 2px solid #334155; margin-bottom: 12px; }

/* TODO 2: esta regra vence a de baixo por especificidade */
#app button { background: gray; color: white; border: 0; padding: 8px 16px; }

.btn-primario { background: royalblue; }
`
    },
    sol: {
      html: R`<div id="app">
  <div class="card">Card de 240px</div>
  <button class="btn-primario">Comprar</button>
</div>`,
      css: R`*, *::before, *::after { box-sizing: border-box; }

.card { width: 240px; padding: 20px; border: 2px solid #334155; margin-bottom: 12px; }

@layer base {
  #app button { background: gray; color: white; border: 0; padding: 8px 16px; }
}

.btn-primario { background: royalblue; }
`
    },
    dica: R`‹getBoundingClientRect().width› do card deve dar 240. Para o botão: o que está **fora** de camada vence o que está **dentro** de qualquer ‹@layer›, independentemente da especificidade.`,
    testes: [
      { d: "o card ocupa exatamente 240px", f: R`const w = t.$(".card").getBoundingClientRect().width; return Math.abs(w - 240) < 0.5 || "O card ocupa " + w + "px; use box-sizing: border-box"` },
      { d: "border-box aplicado a todos (não só ao card)", f: R`return t.css("#app", "boxSizing") === "border-box" || "Aplique o box-sizing com o seletor universal *"` },
      { d: "o botão ficou royalblue", f: R`const c = t.css(".btn-primario", "backgroundColor"); return c === "rgb(65, 105, 225)" || "Cor atual do botão: " + c` },
      { d: "sem !important", f: R`return !/!\s*important/i.test(t.src.css || "") || "Resolva sem !important (use @layer ou ajuste os seletores)"` }
    ]
  },
  quiz: [
    { p: "Qual seletor vence: ‹#menu a› ou ‹.nav .item .link›?", o: [".nav .item .link, porque tem mais partes", "O que vier por último", "Os dois empatam, então vence o primeiro do arquivo", "#menu a, porque um id pesa mais que qualquer número de classes"], c: 3, exp: "Especificidade compara colunas da esquerda para a direita: (1,0,1) vence (0,3,0)." },
    { p: "Com ‹box-sizing: border-box›, ‹width: 200px› e ‹padding: 20px›, quanto a caixa ocupa (sem borda)?", o: ["240px", "160px", "220px", "200px"], c: 3, exp: "Em border-box o width inclui padding e borda; o conteúdo é que encolhe para 160px." },
    { p: "Uma regra fora de qualquer ‹@layer› e uma dentro de ‹@layer componentes›, com especificidade maior. Quem vence?", o: ["A de dentro da camada, pela especificidade", "A de fora da camada", "Depende da ordem no arquivo", "As duas se anulam e nenhuma é aplicada"], c: 1, exp: "Camada é comparada antes da especificidade, e estilos sem camada ficam acima de todas as camadas." }
  ],
  links: [
    { t: "MDN: cascata, especificidade e herança", u: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Styling_basics/Handling_conflicts" },
    { t: "MDN: box model", u: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Styling_basics/Box_model" },
    { t: "MDN: @layer", u: "https://developer.mozilla.org/en-US/docs/Web/CSS/@layer" },
    { t: "web.dev: cascade layers", u: "https://web.dev/learn/css/cascade" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "css-2",
  t: "Variáveis, nesting e seletores modernos",
  min: 40,
  body: R`
## Custom properties: variáveis nativas

Variáveis CSS (oficialmente *custom properties*) começam com dois hifens e são lidas com ‹var()›:

~~~css | variáveis no :root
:root {
  --cor-marca: #7c3aed;
  --raio: 12px;
  --espaco: 1rem;
}

.btn {
  background: var(--cor-marca);
  border-radius: var(--raio);
  padding: calc(var(--espaco) / 2) var(--espaco);
}
~~~

A diferença para variáveis de pré-processador é fundamental: **elas existem em tempo de execução**. Seguem a cascata, são herdadas pelos filhos, podem ser redefinidas dentro de um seletor e alteradas por JavaScript.

>⏳ Antes: ‹$cor-marca: #7c3aed;› no Sass, compilado para um valor fixo. Mudar o tema exigia gerar outro CSS. Hoje: ‹--cor-marca› pode valer uma coisa no site e outra dentro de ‹.promo›, ou mudar quando o usuário escolhe o tema escuro, sem recompilar nada.

~~~live web | variáveis herdadas e redefinidas
<div class="card">Card normal <button class="btn">Comprar</button></div>
<div class="card promo">Card promocional <button class="btn">Aproveitar</button></div>
<button id="trocar">Trocar a cor da marca via JS</button>
<style>
  :root { --cor-marca: #7c3aed; }
  .promo { --cor-marca: #db2777; }
  .card { border: 2px solid var(--cor-marca); padding: .6rem; margin-bottom: .5rem; border-radius: 10px; }
  .btn { background: var(--cor-marca); color: white; border: 0; padding: .3rem .7rem; border-radius: 6px; }
</style>
<script>
  document.querySelector("#trocar").addEventListener("click", () => {
    document.documentElement.style.setProperty("--cor-marca", "#059669");
    console.log("--cor-marca agora é", getComputedStyle(document.documentElement).getPropertyValue("--cor-marca"));
  });
</script>
~~~

Repare: o card promocional continua rosa, porque redefine a variável localmente. ‹var(--x, valor)› aceita um valor reserva se a variável não existir.

## Nesting nativo

Agora o CSS aceita regras aninhadas, como no Sass:

~~~css | nesting nativo (2026)
.card {
  padding: 1rem;

  & h2 { font-size: 1.25rem; }      /* .card h2 */
  &:hover { box-shadow: 0 2px 8px #0002; }  /* .card:hover */
  &.destaque { border-color: gold; } /* .card.destaque */

  @media (width >= 600px) {
    padding: 2rem;
  }
}
~~~

O ‹&› representa o seletor de fora. Para seletores de descendente simples (‹h2›, ‹.titulo›) o ‹&› é opcional, mas usá-lo deixa a intenção clara. Repare também na sintaxe de intervalo ‹(width >= 600px)› nas media queries, mais legível que ‹min-width›.

>! Não aninhe demais. Três níveis já viram um seletor longo e específico, exatamente o problema que queremos evitar.

## Seletores modernos

### :is() e :where()

Agrupam seletores. A diferença está na especificidade: ‹:is()› assume a do item mais específico; ‹:where()› tem especificidade **zero**, ótimo para estilos base fáceis de sobrescrever.

~~~css | menos repetição
/* antes */
article h2, article h3, aside h2, aside h3 { line-height: 1.2; }
/* hoje */
:is(article, aside) :is(h2, h3) { line-height: 1.2; }
/* base que qualquer classe sobrescreve */
:where(ul, ol)[class] { list-style: none; padding: 0; }
~~~

### :has(): o "seletor pai"

Durante 20 anos a pergunta "como estilizo o pai se o filho X existe?" tinha uma resposta: JavaScript. ‹:has()› resolve:

~~~live web | :has reagindo ao estado dos filhos
<label class="opcao"><input type="checkbox"> Receber novidades</label>
<label class="opcao"><input type="checkbox"> Aceito os termos</label>
<form class="form">
  <input required placeholder="Campo obrigatório">
</form>
<style>
  .opcao { display: block; padding: .5rem; border: 2px solid #cbd5e1; border-radius: 8px; margin: .3rem 0; }
  .opcao:has(input:checked) { border-color: #16a34a; background: #f0fdf4; }
  .form:has(input:invalid) { outline: 2px dashed #f59e0b; outline-offset: 4px; }
  body:has(.opcao input:checked) { background: #fafaf9; }
</style>
~~~

>⏳ Antes: ‹$("input").on("change", function () { $(this).closest(".opcao").toggleClass("ativa", this.checked); })›. Hoje: uma linha de CSS, sem JavaScript, sem risco de o estado visual e o estado real se desencontrarem.

### :focus-visible

Mostra o anel de foco só quando faz sentido (navegação por teclado), e não a cada clique do mouse. É a forma correta de "tirar aquele contorno feio" sem prejudicar a acessibilidade:

~~~css | foco acessível
button:focus { outline: none; }               /* não faça só isso */
button:focus-visible { outline: 3px solid var(--cor-marca); outline-offset: 2px; }
~~~

### Outros que valem conhecer

- ‹:not(.a, .b)› aceita listas.
- ‹:nth-child(2 of .ativo)› conta só os que casam com o seletor.
- ‹:user-invalid› estiliza campo inválido só depois da interação.
- ‹::marker› estiliza o marcador de listas; ‹::placeholder›, o placeholder.
`,
  lab: {
    tipo: "web",
    enun: R`Refatore o CSS dos cards de plano:

1. Em ‹:root›, crie a variável ‹--cor-marca: #7c3aed›.
2. Use ‹var(--cor-marca)› no fundo de ‹.btn› e na cor do ‹h2› do card, escrevendo a regra do ‹h2› **aninhada dentro de ‹.card›** (nesting nativo).
3. No card ‹.promo›, redefina ‹--cor-marca› para ‹#db2777›: o botão dele deve ficar rosa sem nenhuma regra extra para ‹.btn›.
4. Com ‹:has()›: quando o checkbox de um card estiver marcado, a borda **desse card** fica com ‹3px solid var(--cor-marca)›.`,
    arquivos: {
      html: R`<article class="card" id="c1">
  <h2>Plano Pro</h2>
  <label><input type="checkbox" id="escolher1"> Escolher</label>
  <a class="btn" href="#">Assinar</a>
</article>
<article class="card promo" id="c2">
  <h2>Plano Black Friday</h2>
  <label><input type="checkbox" id="escolher2"> Escolher</label>
  <a class="btn" href="#">Aproveitar</a>
</article>`,
      css: R`/* TODO 1: variável --cor-marca no :root */

.card {
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 12px;
  margin-bottom: 10px;
}

/* TODO 2: aninhe esta regra dentro de .card e use a variável */
.card h2 { color: #7c3aed; margin: 0 0 8px; }

.btn {
  display: inline-block;
  margin-top: 8px;
  background: #7c3aed; /* TODO: use a variável */
  color: white;
  padding: 6px 12px;
  border-radius: 6px;
  text-decoration: none;
}

/* TODO 3: no .promo, redefina a variável */
/* TODO 4: borda de 3px quando o card tiver o checkbox marcado (:has) */
`
    },
    sol: {
      html: R`<article class="card" id="c1">
  <h2>Plano Pro</h2>
  <label><input type="checkbox" id="escolher1"> Escolher</label>
  <a class="btn" href="#">Assinar</a>
</article>
<article class="card promo" id="c2">
  <h2>Plano Black Friday</h2>
  <label><input type="checkbox" id="escolher2"> Escolher</label>
  <a class="btn" href="#">Aproveitar</a>
</article>`,
      css: R`:root { --cor-marca: #7c3aed; }

.card {
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 12px;
  margin-bottom: 10px;

  & h2 { color: var(--cor-marca); margin: 0 0 8px; }

  &:has(input:checked) { border: 3px solid var(--cor-marca); }
}

.promo { --cor-marca: #db2777; }

.btn {
  display: inline-block;
  margin-top: 8px;
  background: var(--cor-marca);
  color: white;
  padding: 6px 12px;
  border-radius: 6px;
  text-decoration: none;
}
`
    },
    dica: R`Dentro de ‹.card { ... }› escreva ‹& h2 { ... }› e ‹&:has(input:checked) { ... }›. Como a variável é herdada, basta ‹.promo { --cor-marca: #db2777; }› para o botão do card promocional mudar.`,
    testes: [
      { d: "variável --cor-marca definida no :root", f: R`const v = getComputedStyle(t.doc.documentElement).getPropertyValue("--cor-marca").trim().toLowerCase(); return v === "#7c3aed" || "Defina --cor-marca: #7c3aed no :root (valor atual: '" + v + "')"` },
      { d: "h2 aninhado em .card e usando var()", f: R`const css = t.src.css || ""; if (!/var\(\s*--cor-marca/.test(css)) return "Use var(--cor-marca)"; if (!/\.card\s*\{[^}]*?(&\s*)?h2\s*\{/.test(css)) return "Escreva a regra do h2 dentro do bloco de .card (nesting)"; return t.css("#c1 h2", "color") === "rgb(124, 58, 237)" || "O h2 do primeiro card deve ficar roxo"` },
      { d: "o botão do .promo fica rosa pela variável", f: R`const c = t.css("#c2 .btn", "backgroundColor"); if (c !== "rgb(219, 39, 119)") return "O botão do card promocional está com " + c; return t.css("#c1 .btn", "backgroundColor") === "rgb(124, 58, 237)" || "O botão do primeiro card deve continuar roxo"` },
      { d: ":has deixa a borda de 3px no card marcado", f: R`if (t.css("#c1", "borderTopWidth") === "3px") return "A borda não deveria ter 3px antes de marcar"; await t.click("#escolher1"); const w = t.css("#c1", "borderTopWidth"), c = t.css("#c1", "borderTopColor"), w2 = t.css("#c2", "borderTopWidth"); await t.click("#escolher1"); if (w !== "3px") return "Depois de marcar, a borda deveria ter 3px (tem " + w + ")"; if (c !== "rgb(124, 58, 237)") return "A borda deveria usar a cor da marca"; return w2 !== "3px" || "Só o card marcado deve mudar"` }
    ]
  },
  quiz: [
    { p: "Qual a principal diferença entre ‹--cor› (CSS) e ‹$cor› (Sass)?", o: ["Nenhuma, só a sintaxe", "A do Sass funciona em mais navegadores", "A variável CSS só aceita cores", "A variável CSS existe em tempo de execução: herda, pode ser redefinida por seletor e alterada por JS"], c: 3, exp: "Variáveis Sass somem na compilação; custom properties vivem no navegador e participam da cascata." },
    { p: "Qual a especificidade de ‹:where(.menu a)›?", o: ["Zero", "A mesma de .menu a", "A de um id", "A de uma classe"], c: 0, exp: ":where sempre contribui com especificidade zero, ótimo para estilos base fáceis de sobrescrever. Já :is assume a do argumento mais específico." },
    { p: "Como estilizar um ‹label› quando o checkbox dentro dele está marcado, sem JavaScript?", o: ["label:checked", "input:checked + label", "label:has(input:checked)", "label[checked]"], c: 2, exp: ":has seleciona o elemento que contém algo que casa com o argumento. O seletor de irmão (+) não serve quando o input está dentro do label." }
  ],
  links: [
    { t: "MDN: custom properties", u: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties" },
    { t: "MDN: CSS nesting", u: "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Nesting/Using" },
    { t: "MDN: :has()", u: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/:has" },
    { t: "MDN: :focus-visible", u: "https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "css-3",
  t: "Flexbox: layout em uma dimensão",
  min: 40,
  body: R`
## O fim do float

Por mais de uma década, "colocar coisas lado a lado" significava ‹float: left› (criado para texto contornar imagens, não para layout), ‹clearfix› para o container não colapsar, e ‹display: table-cell› para centralizar na vertical. Flexbox foi feito para isso.

>⏳ Antes: centralizar algo na vertical era uma pergunta clássica de entrevista, resolvida com ‹position: absolute; top: 50%; margin-top: -metade-da-altura› ou uma tabela. Hoje: ‹display: flex; align-items: center; justify-content: center›. Três linhas, qualquer tamanho.

## Os dois eixos

Ao aplicar ‹display: flex› num elemento (o **container**), os filhos diretos (os **itens**) se alinham num eixo:

- **eixo principal**: definido por ‹flex-direction› (‹row›, o padrão, é horizontal; ‹column› é vertical);
- **eixo cruzado**: o perpendicular.

| Propriedade (no container) | Eixo | O que faz |
|---|---|---|
| ‹justify-content› | principal | distribui: ‹flex-start›, ‹center›, ‹space-between›, ‹space-around›, ‹space-evenly› |
| ‹align-items› | cruzado | alinha: ‹stretch› (padrão), ‹center›, ‹flex-start›, ‹flex-end›, ‹baseline› |
| ‹gap› | ambos | espaço entre itens (adeus margem no último filho) |
| ‹flex-wrap› | | permite quebrar em várias linhas |

Mexa nos valores e veja:

~~~live web | brinque com justify-content e align-items
<div class="box">
  <div class="item">A</div>
  <div class="item alto">B</div>
  <div class="item">C</div>
</div>
<style>
  .box {
    display: flex;
    justify-content: space-between; /* troque: center, flex-end, space-evenly */
    align-items: center;            /* troque: flex-start, stretch, baseline */
    gap: 8px;
    height: 140px;
    padding: 8px;
    background: #f1f5f9;
    border-radius: 8px;
  }
  .item { background: #6366f1; color: white; padding: 12px 18px; border-radius: 6px; }
  .alto { padding-block: 32px; }
</style>
~~~

## Como os itens crescem e encolhem

Cada item tem três propriedades, quase sempre usadas juntas pelo atalho ‹flex›:

- ‹flex-grow›: quanto do espaço **sobrando** o item pega (0 = nada);
- ‹flex-shrink›: quanto ele aceita **encolher** quando falta espaço (1 = encolhe);
- ‹flex-basis›: o tamanho de partida (‹auto› = o do conteúdo).

Atalhos que resolvem 90% dos casos:

| Valor | Significado | Uso típico |
|---|---|---|
| ‹flex: 1› | cresce e encolhe por igual, partindo de 0 | colunas de mesma largura |
| ‹flex: none› | tamanho fixo, não cresce nem encolhe | ícone, avatar |
| ‹flex: 1 1 200px› | parte de 200px e se ajusta | cards que quebram linha com ‹flex-wrap› |
| ‹margin-left: auto› (num item) | empurra o item para o fim | botão "Sair" à direita do menu |

~~~live web | a barra de navegação clássica
<header class="barra">
  <strong>Planta</strong>
  <nav>
    <a href="#">Aulas</a>
    <a href="#">Plano</a>
  </nav>
  <button class="sair">Sair</button>
</header>
<style>
  .barra { display: flex; align-items: center; gap: 16px; padding: 8px 12px; background: #0f172a; color: white; border-radius: 8px; }
  .barra nav { display: flex; gap: 12px; }
  .barra a { color: #c7d2fe; }
  .sair { margin-left: auto; }
</style>
~~~

## O caso do "sticky footer"

Página curta com o rodapé grudado embaixo: antes exigia alturas calculadas. Com flex em coluna:

~~~css | rodapé sempre no fim
body { min-height: 100dvh; display: flex; flex-direction: column; margin: 0; }
main { flex: 1; } /* o main estica e empurra o footer para baixo */
~~~

## Flex ou Grid?

Regra prática: **Flexbox para uma dimensão** (uma linha ou uma coluna de coisas, com tamanhos que vêm do conteúdo: menus, barras de ferramentas, um botão com ícone e texto). **Grid para duas dimensões** (linhas e colunas alinhadas ao mesmo tempo: o layout da página, galerias, formulários em colunas). Na próxima aula, Grid.

>! ‹align-items: stretch› (o padrão) faz os itens ocuparem a altura toda. Se uma imagem dentro de um container flex ficar deformada, é ele: use ‹align-items: flex-start› ou ‹align-self› no item.

>💡 O DevTools mostra um selo **flex** ao lado do elemento na aba Elements. Clique nele para ver as linhas e espaços desenhados na página. Existe um igual para **grid**.

>⏳ Em vez de ‹margin-right: 10px› em cada item e ‹:last-child { margin-right: 0 }›, use ‹gap› no container. Funciona em flex desde 2021 em todos os navegadores principais.
`,
  lab: {
    tipo: "web",
    enun: R`Monte dois layouts com Flexbox:

1. **Barra**: ‹.barra› com o logo à esquerda e os links (‹.links›) à direita, centralizados na vertical (‹display: flex›, ‹justify-content: space-between›, ‹align-items: center›).
2. ‹.links› também em flex, com ‹gap› de pelo menos 12px entre os links.
3. **Cards**: os três ‹.card› dentro de ‹.cards› lado a lado, **com a mesma largura** e ocupando toda a largura do container, com ‹gap›. Dica: ‹flex: 1› nos cards.`,
    arquivos: {
      html: R`<header class="barra">
  <a class="logo" href="#">Planta</a>
  <nav class="links">
    <a href="#">Aulas</a>
    <a href="#">Plano</a>
  </nav>
</header>

<div class="cards">
  <div class="card">HTML</div>
  <div class="card">CSS com um texto mais comprido</div>
  <div class="card">JS</div>
</div>`,
      css: R`.barra {
  padding: 8px 12px;
  background: #0f172a;
  border-radius: 8px;
  margin-bottom: 12px;
  /* TODO: flex, space-between, align-items */
}
.barra a { color: white; text-decoration: none; }
.logo { font-weight: bold; font-size: 1.2rem; }

.links {
  /* TODO: flex com gap */
}

.cards {
  /* TODO: flex com gap */
}
.card {
  background: #e0e7ff;
  padding: 12px;
  border-radius: 8px;
  /* TODO: mesma largura para todos */
}
`
    },
    sol: {
      html: R`<header class="barra">
  <a class="logo" href="#">Planta</a>
  <nav class="links">
    <a href="#">Aulas</a>
    <a href="#">Plano</a>
  </nav>
</header>

<div class="cards">
  <div class="card">HTML</div>
  <div class="card">CSS com um texto mais comprido</div>
  <div class="card">JS</div>
</div>`,
      css: R`.barra {
  padding: 8px 12px;
  background: #0f172a;
  border-radius: 8px;
  margin-bottom: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.barra a { color: white; text-decoration: none; }
.logo { font-weight: bold; font-size: 1.2rem; }

.links {
  display: flex;
  gap: 12px;
}

.cards {
  display: flex;
  gap: 8px;
}
.card {
  background: #e0e7ff;
  padding: 12px;
  border-radius: 8px;
  flex: 1;
}
`
    },
    dica: R`‹flex: 1› faz todos os itens partirem de tamanho zero e dividirem o espaço igualmente, mesmo com textos de tamanhos diferentes.`,
    testes: [
      { d: "logo e links na mesma linha, centralizados", f: R`if (t.css(".barra", "display") !== "flex") return ".barra precisa de display: flex"; const l = t.$(".logo").getBoundingClientRect(), n = t.$(".links").getBoundingClientRect(); if (l.right > n.left) return "O logo deve ficar à esquerda dos links, na mesma linha"; const cl = l.top + l.height / 2, cn = n.top + n.height / 2; return Math.abs(cl - cn) < 3 || "Centralize na vertical com align-items: center"` },
      { d: "links encostados à direita", f: R`const b = t.$(".barra").getBoundingClientRect(), n = t.$(".links").getBoundingClientRect(); const limite = b.right - parseFloat(t.css(".barra", "paddingRight")); return Math.abs(n.right - limite) < 2 || "Os links devem ir para a direita (justify-content: space-between)"` },
      { d: ".links em flex com gap de 12px ou mais", f: R`if (t.css(".links", "display") !== "flex") return ".links precisa de display: flex"; const g = parseFloat(t.css(".links", "columnGap")) || 0; return g >= 12 || "Use gap de pelo menos 12px (atual: " + g + ")"` },
      { d: "três cards lado a lado, mesma largura, ocupando tudo", f: R`const cs = t.$$(".card").map(c => c.getBoundingClientRect()); if (!cs.every(r => Math.abs(r.top - cs[0].top) < 1)) return "Os cards devem ficar na mesma linha"; if (Math.max(...cs.map(r => r.width)) - Math.min(...cs.map(r => r.width)) > 1) return "Os cards devem ter a mesma largura (flex: 1)"; const c = t.$(".cards").getBoundingClientRect(); return Math.abs(cs[2].right - c.right) < 2 || "Os cards devem ocupar toda a largura do container"` }
    ]
  },
  quiz: [
    { p: "Num container com ‹flex-direction: row›, qual propriedade alinha os itens na vertical?", o: ["justify-content", "flex-wrap", "align-content", "align-items"], c: 3, exp: "Em row, o eixo principal é horizontal (justify-content) e o cruzado é vertical (align-items)." },
    { p: "O que ‹flex: 1› faz em cada item?", o: ["Fixa a largura em 1px", "Impede que o item encolha", "Faz os itens dividirem o espaço disponível por igual", "Deixa cada item com 1/10 da largura"], c: 2, exp: "flex: 1 equivale a flex-grow 1, flex-shrink 1, flex-basis 0: todos partem de zero e crescem igualmente." },
    { p: "Para empurrar só o último item de uma barra flex para a direita, o mais simples é...", o: ["float: right", "position: absolute", "justify-content: flex-end no container", "margin-left: auto no item"], c: 3, exp: "Uma margem automática num item flex absorve todo o espaço livre daquele lado." }
  ],
  links: [
    { t: "MDN: Flexbox (conceitos básicos)", u: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/Guides/Flexible_box_layout/Basic_concepts" },
    { t: "web.dev: Flexbox", u: "https://web.dev/learn/css/flexbox" },
    { t: "Flexbox Froggy (jogo)", u: "https://flexboxfroggy.com/#pt-br" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "css-4",
  t: "Grid: layout em duas dimensões",
  min: 40,
  body: R`
## Finalmente, um sistema de layout de verdade

CSS Grid divide um container em **linhas e colunas** e posiciona os filhos nessa grade. É o que as tabelas de layout tentavam ser, só que sem misturar estrutura com aparência, e com o poder de reorganizar tudo por media query.

>⏳ Antes: ‹<table>› com ‹colspan›, ‹rowspan› e imagens ‹spacer.gif›; depois, frameworks como o grid de 12 colunas do Bootstrap 3, feito com floats e classes ‹col-md-4›. Hoje: ‹display: grid› e três linhas de CSS fazem o layout de página inteiro, e a mesma estrutura HTML pode virar outro layout no celular.

## O básico

~~~css | colunas e linhas
.grade {
  display: grid;
  grid-template-columns: 200px 1fr 1fr; /* 3 colunas */
  grid-template-rows: auto 1fr auto;    /* 3 linhas */
  gap: 16px;
}
~~~

- ‹fr› é uma **fração do espaço livre**. ‹1fr 2fr› dá um terço e dois terços.
- ‹repeat(3, 1fr)› é igual a ‹1fr 1fr 1fr›.
- ‹minmax(200px, 1fr)›: no mínimo 200px, no máximo uma fração.
- Itens podem ocupar várias células: ‹grid-column: 1 / 3› (da linha 1 à 3) ou ‹grid-column: span 2›.

## grid-template-areas: o layout desenhado em texto

A forma mais legível de montar o layout de uma página. Você "desenha" as áreas com nomes e depois diz a cada filho em qual área ele vai:

~~~live web | layout de página com áreas nomeadas
<div class="pagina">
  <header>Topo</header>
  <aside>Menu</aside>
  <main>Conteúdo principal</main>
  <footer>Rodapé</footer>
</div>
<style>
  .pagina {
    display: grid;
    grid-template-columns: 100px 1fr;
    grid-template-areas:
      "topo   topo"
      "lado   conteudo"
      "rodape rodape";
    gap: 8px;
    min-height: 220px;
  }
  header { grid-area: topo; }
  aside  { grid-area: lado; }
  main   { grid-area: conteudo; }
  footer { grid-area: rodape; }
  .pagina > * { background: #e0e7ff; padding: 8px; border-radius: 6px; }

  /* em telas estreitas, tudo em uma coluna: mude a largura e veja */
  @media (width < 300px) {
    .pagina {
      grid-template-columns: 1fr;
      grid-template-areas: "topo" "conteudo" "lado" "rodape";
    }
  }
</style>
~~~

Repare que no celular o menu vai para **depois** do conteúdo, sem mexer no HTML. Um ponto (‹.›) nas áreas deixa uma célula vazia.

>! Mudar a ordem visual com Grid não muda a ordem do HTML, e leitores de tela e o Tab seguem o HTML. Reorganize para melhorar o layout, mas mantenha a ordem do HTML lógica.

## A galeria responsiva sem media query

O truque mais famoso do Grid: colunas que se ajustam sozinhas à largura disponível.

~~~live web | auto-fit + minmax: arraste a borda para redimensionar
<div class="moldura">
  <ul class="galeria">
    <li>1</li><li>2</li><li>3</li><li>4</li><li>5</li><li>6</li><li>7</li>
  </ul>
</div>
<style>
  .moldura { resize: horizontal; overflow: auto; border: 2px dashed #94a3b8; padding: 6px; max-width: 100%; }
  .galeria {
    list-style: none; margin: 0; padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));
    gap: 8px;
  }
  .galeria li { background: #c7d2fe; padding: 20px 0; text-align: center; border-radius: 6px; }
</style>
~~~

Leia ‹repeat(auto-fit, minmax(90px, 1fr))› assim: "crie quantas colunas couberem, cada uma com no mínimo 90px, e divida o que sobrar igualmente". ‹auto-fill› é parecido, mas mantém colunas vazias quando há poucos itens; ‹auto-fit› estica os itens existentes.

## Alinhamento

As mesmas ideias do Flexbox valem aqui: ‹justify-items› e ‹align-items› alinham o conteúdo dentro de cada célula; ‹place-items: center› faz as duas coisas. O jeito mais curto de centralizar qualquer coisa em 2026:

~~~css | centralizar tudo
.centro { display: grid; place-items: center; }
~~~

## Subgrid

Quando cards lado a lado têm títulos de tamanhos diferentes, os botões ficam desalinhados. Com ‹grid-template-rows: subgrid›, os filhos de cada card usam as linhas da grade do pai, e todos os títulos, textos e botões se alinham entre os cards. É um recurso mais avançado, mas vale saber que existe e que já é Baseline.

>💡 Comece pelo Grid para o esqueleto da página e use Flexbox dentro das áreas para os componentes. Os dois foram feitos para trabalhar juntos.
`,
  lab: {
    tipo: "web",
    enun: R`Monte o layout com Grid:

1. ‹.pagina›: ‹display: grid›, com as áreas:
~~~txt
"topo   topo"
"lado   conteudo"
"rodape rodape"
~~~
   duas colunas (o lado com ‹80px› e o conteúdo com ‹1fr›) e ‹gap›. Associe ‹.topo›, ‹.lado›, ‹.conteudo› e ‹.rodape› às áreas com ‹grid-area›.
2. ‹.galeria›: grid com ‹repeat(auto-fit, minmax(70px, 1fr))› e ‹gap›, para que os itens se distribuam em várias colunas automaticamente.`,
    arquivos: {
      html: R`<div class="pagina">
  <header class="topo">Topo</header>
  <aside class="lado">Menu</aside>
  <main class="conteudo">Conteúdo</main>
  <footer class="rodape">Rodapé</footer>
</div>

<ul class="galeria">
  <li>1</li><li>2</li><li>3</li><li>4</li><li>5</li><li>6</li>
</ul>`,
      css: R`.pagina {
  /* TODO: grid com áreas */
  margin-bottom: 12px;
}
.pagina > * { background: #e0e7ff; padding: 8px; border-radius: 6px; }

/* TODO: grid-area de cada parte */

.galeria {
  list-style: none;
  margin: 0;
  padding: 0;
  /* TODO: grid com auto-fit e minmax */
}
.galeria li { background: #c7d2fe; padding: 16px 0; text-align: center; border-radius: 6px; }
`
    },
    sol: {
      html: R`<div class="pagina">
  <header class="topo">Topo</header>
  <aside class="lado">Menu</aside>
  <main class="conteudo">Conteúdo</main>
  <footer class="rodape">Rodapé</footer>
</div>

<ul class="galeria">
  <li>1</li><li>2</li><li>3</li><li>4</li><li>5</li><li>6</li>
</ul>`,
      css: R`.pagina {
  display: grid;
  grid-template-columns: 80px 1fr;
  grid-template-areas:
    "topo   topo"
    "lado   conteudo"
    "rodape rodape";
  gap: 8px;
  margin-bottom: 12px;
}
.pagina > * { background: #e0e7ff; padding: 8px; border-radius: 6px; }

.topo { grid-area: topo; }
.lado { grid-area: lado; }
.conteudo { grid-area: conteudo; }
.rodape { grid-area: rodape; }

.galeria {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(70px, 1fr));
  gap: 8px;
}
.galeria li { background: #c7d2fe; padding: 16px 0; text-align: center; border-radius: 6px; }
`
    },
    dica: R`Os nomes em ‹grid-template-areas› precisam bater com os de ‹grid-area›. Cada linha das áreas é uma string entre aspas e todas devem ter o mesmo número de colunas.`,
    testes: [
      { d: ".pagina é grid e o topo ocupa a largura toda", f: R`if (t.css(".pagina", "display") !== "grid") return ".pagina precisa de display: grid"; const p = t.$(".pagina").getBoundingClientRect(), h = t.$(".topo").getBoundingClientRect(); return Math.abs(h.width - p.width) < 2 || "O topo deve ocupar as duas colunas"` },
      { d: "menu à esquerda do conteúdo, na mesma linha", f: R`const l = t.$(".lado").getBoundingClientRect(), c = t.$(".conteudo").getBoundingClientRect(), h = t.$(".topo").getBoundingClientRect(); if (l.top < h.bottom - 1) return "O menu deve ficar abaixo do topo"; if (Math.abs(l.top - c.top) > 1) return "Menu e conteúdo devem ficar na mesma linha"; if (Math.abs(l.width - 80) > 1) return "A coluna do menu deve ter 80px (tem " + l.width + ")"; return l.right <= c.left || "O menu deve ficar à esquerda do conteúdo"` },
      { d: "rodapé embaixo, na largura toda", f: R`const p = t.$(".pagina").getBoundingClientRect(), f = t.$(".rodape").getBoundingClientRect(), c = t.$(".conteudo").getBoundingClientRect(); if (f.top < c.bottom - 1) return "O rodapé deve ficar abaixo do conteúdo"; return Math.abs(f.width - p.width) < 2 || "O rodapé deve ocupar as duas colunas"` },
      { d: "galeria com auto-fit/minmax e várias colunas", f: R`if (t.css(".galeria", "display") !== "grid") return ".galeria precisa de display: grid"; if (!/repeat\(\s*auto-(fit|fill)\s*,\s*minmax\(/.test(t.src.css || "")) return "Use repeat(auto-fit, minmax(...))"; const lis = t.$$(".galeria li").map(li => li.getBoundingClientRect().top); return lis.filter(y => Math.abs(y - lis[0]) < 1).length >= 2 || "Os itens deveriam se distribuir em mais de uma coluna"` }
    ]
  },
  quiz: [
    { p: "O que significa ‹1fr›?", o: ["1 pixel fixo", "100% da largura da tela", "1em, o tamanho da fonte", "Uma fração do espaço livre do container"], c: 3, exp: "fr divide o espaço que sobra depois das trilhas de tamanho fixo. 1fr 1fr são duas metades iguais." },
    { p: "O que ‹repeat(auto-fit, minmax(200px, 1fr))› faz?", o: ["Cria sempre 200 colunas", "Cria quantas colunas de no mínimo 200px couberem e divide o resto igualmente", "Cria uma coluna de 200px e outra de 1fr", "Cria colunas de exatamente 200px e deixa sobra à direita"], c: 1, exp: "É o padrão de galeria responsiva sem media query: o número de colunas se adapta à largura." },
    { p: "Ao reorganizar visualmente com grid-template-areas, o que acontece com a ordem do Tab?", o: ["Segue a ordem visual", "Continua seguindo a ordem do HTML", "O Tab para de funcionar", "Segue a ordem alfabética das áreas"], c: 1, exp: "Grid muda só a posição visual. Leitores de tela e teclado seguem o DOM, por isso a ordem do HTML deve continuar lógica." }
  ],
  links: [
    { t: "MDN: CSS Grid (conceitos básicos)", u: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/Guides/Grid_layout/Basic_concepts" },
    { t: "MDN: grid-template-areas", u: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/grid-template-areas" },
    { t: "web.dev: Grid", u: "https://web.dev/learn/css/grid" },
    { t: "Grid Garden (jogo)", u: "https://cssgridgarden.com/#pt-br" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "css-5",
  t: "Responsivo moderno: mobile-first, clamp() e container queries",
  min: 45,
  body: R`
## Do "site mobile" ao design que se adapta

>⏳ Antes: um site para desktop e outro em ‹m.site.com›, detecção de navegador pelo *user agent* e, depois, dezenas de media queries por breakpoint (‹@media (max-width: 768px)›, ‹(max-width: 480px)›...). Hoje: layouts intrínsecos (Grid com ‹auto-fit›, Flexbox com wrap), tamanhos fluidos com ‹clamp()›, e **container queries** para componentes que se adaptam ao espaço onde estão, não à tela.

## Mobile-first

Escreva primeiro o CSS para a tela pequena (geralmente uma coluna simples) e acrescente regras para telas maiores com ‹min-width› (ou, na sintaxe nova, ‹width >=›):

~~~css | mobile-first
.produtos { display: grid; gap: 1rem; }            /* celular: 1 coluna */

@media (width >= 640px) {
  .produtos { grid-template-columns: 1fr 1fr; }    /* tablet */
}
@media (width >= 1024px) {
  .produtos { grid-template-columns: repeat(4, 1fr); } /* desktop */
}
~~~

Por que nessa ordem? O CSS base fica simples, celulares não carregam regras que desfazem o layout de desktop, e você é forçado a pensar no conteúdo essencial primeiro.

Media queries também consultam **preferências**, não só tamanho: ‹(prefers-color-scheme: dark)›, ‹(prefers-reduced-motion: reduce)›, ‹(hover: hover)› (o dispositivo tem mouse?), ‹(pointer: coarse)› (tela de toque).

## Unidades: rem, viewport e as novas dvh/svh

| Unidade | Relativa a | Uso |
|---|---|---|
| ‹rem› | tamanho da fonte do ‹html› (normalmente 16px) | fontes e espaçamentos; respeita o zoom do usuário |
| ‹em› | fonte do próprio elemento | espaço proporcional ao texto (padding de botão) |
| ‹%› | o elemento pai | larguras |
| ‹vw› / ‹vh› | 1% da largura / altura da janela | seções de tela cheia |
| ‹dvh› | altura **dinâmica** da janela | tela cheia que acompanha a barra do navegador no celular |
| ‹svh› / ‹lvh› | menor / maior altura possível | quando você quer estabilidade |
| ‹ch› | largura do caractere "0" | limitar linhas de texto: ‹max-width: 65ch› |
| ‹cqi› | 1% da largura do **container** | tamanhos dentro de container queries |

>! ‹height: 100vh› no celular costuma ficar maior que a área visível, porque a barra de endereço aparece e some. Use ‹min-height: 100dvh› (ou ‹100svh›).

## clamp(): tamanho fluido com limites

‹clamp(mínimo, ideal, máximo)› devolve o valor ideal, mas nunca abaixo do mínimo nem acima do máximo. É perfeito para títulos que crescem com a tela sem precisar de media query:

~~~live web | título fluido: redimensione a moldura
<div class="moldura">
  <h1>Promoções da semana</h1>
  <p>O título acompanha a largura, mas para em 1.5rem e em 3rem.</p>
</div>
<style>
  .moldura { resize: horizontal; overflow: auto; border: 2px dashed #94a3b8; padding: 8px; width: 260px; max-width: 100%; container-type: inline-size; }
  h1 { font-size: clamp(1.5rem, 8cqi, 3rem); margin: 0 0 .5rem; }
</style>
~~~

No site real a fórmula comum é ‹clamp(1.5rem, 1rem + 3vw, 3rem)›: somar um valor em ‹rem› garante que o zoom do usuário continue funcionando.

## Container queries: o componente decide

Media queries perguntam "qual a largura da **tela**?". Mas um card de produto pode aparecer numa coluna estreita na lateral e numa área larga no centro, na mesma tela. **Container queries** perguntam "qual a largura do **meu container**?".

Dois passos:

1. marque o container: ‹container-type: inline-size› (opcionalmente com nome: ‹container-name: cartao›);
2. escreva ‹@container (min-width: 400px) { ... }› para os filhos.

~~~live web | o mesmo card, dois espaços diferentes
<div class="estreito area"><article class="card"><div class="foto"></div><div><h3>Café Serra Azul</h3><p>Torra média, 500 g.</p></div></article></div>
<div class="largo area"><article class="card"><div class="foto"></div><div><h3>Café Serra Azul</h3><p>Torra média, 500 g.</p></div></article></div>
<style>
  .area { container-type: inline-size; border: 1px dashed #94a3b8; margin-bottom: 8px; padding: 6px; resize: horizontal; overflow: auto; }
  .estreito { width: 160px; }
  .largo { width: 100%; max-width: 480px; }
  .card { display: flex; flex-direction: column; gap: 8px; }
  .foto { background: linear-gradient(135deg, #a78bfa, #f472b6); border-radius: 8px; height: 70px; flex: none; }
  .card h3, .card p { margin: 0; }
  @container (min-width: 300px) {
    .card { flex-direction: row; align-items: center; }
    .foto { width: 100px; }
  }
</style>
~~~

Arraste o canto das caixas: cada card muda de forma conforme o **seu** espaço.

>⏳ Antes: o card precisava de classes como ‹.card--horizontal› e quem usava o componente tinha que saber qual aplicar em cada lugar, ou usar JavaScript com ‹ResizeObserver›. Hoje o componente carrega sua própria regra de adaptação. Isso combina perfeitamente com a mentalidade de componentes do React.

## Imagens e texto responsivos

- Imagens: ‹max-width: 100%; height: auto› e ‹srcset› (visto no módulo de HTML).
- Texto: limite a largura das linhas para leitura confortável: ‹max-width: 65ch›.
- ‹aspect-ratio: 16 / 9› reserva a proporção de vídeos e cards de imagem.

>💡 No DevTools, o **modo dispositivo** (Ctrl+Shift+M) simula telas de celular. Mas teste também num celular de verdade: toque, barra de endereço e teclado virtual mudam muita coisa.
`,
  lab: {
    tipo: "web",
    enun: R`Deixe a página responsiva com técnicas modernas:

1. O título ‹.titulo› deve ter tamanho **fluido** com ‹clamp()›, por exemplo ‹clamp(1.5rem, 1rem + 3vw, 3rem)›. O tamanho calculado deve ficar entre 24px e 48px.
2. Transforme ‹.area› num container de consulta: ‹container-type: inline-size›.
3. O ‹.card› já é flex em coluna. Escreva uma **container query**: quando ‹.area› tiver **400px ou mais**, o ‹.card› passa para ‹flex-direction: row›. Abaixo disso, continua em coluna.

O teste vai mudar a largura de ‹.area› para conferir.`,
    arquivos: {
      html: R`<h1 class="titulo">Promoções da semana</h1>
<div class="area">
  <article class="card">
    <div class="foto"></div>
    <div class="texto">
      <h2>Café Serra Azul</h2>
      <p>Torra média, notas de chocolate. 500 g.</p>
    </div>
  </article>
</div>`,
      css: R`.titulo {
  font-size: 40px; /* TODO: tamanho fluido com clamp() */
  margin: 0 0 12px;
}

.area {
  border: 1px dashed #94a3b8;
  padding: 8px;
  /* TODO: container-type */
}

.card {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.foto { background: linear-gradient(135deg, #a78bfa, #f472b6); border-radius: 8px; min-height: 80px; flex: 1; }
.texto { flex: 2; }
.texto h2, .texto p { margin: 0; }

/* TODO: @container (min-width: 400px) { ... } */
`
    },
    sol: {
      html: R`<h1 class="titulo">Promoções da semana</h1>
<div class="area">
  <article class="card">
    <div class="foto"></div>
    <div class="texto">
      <h2>Café Serra Azul</h2>
      <p>Torra média, notas de chocolate. 500 g.</p>
    </div>
  </article>
</div>`,
      css: R`.titulo {
  font-size: clamp(1.5rem, 1rem + 3vw, 3rem);
  margin: 0 0 12px;
}

.area {
  border: 1px dashed #94a3b8;
  padding: 8px;
  container-type: inline-size;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.foto { background: linear-gradient(135deg, #a78bfa, #f472b6); border-radius: 8px; min-height: 80px; flex: 1; }
.texto { flex: 2; }
.texto h2, .texto p { margin: 0; }

@container (min-width: 400px) {
  .card { flex-direction: row; }
}
`
    },
    dica: R`A container query vale para os **descendentes** do container: o ‹.card› está dentro de ‹.area›, então ‹@container (min-width: 400px) { .card { flex-direction: row; } }› funciona assim que ‹.area› tiver ‹container-type›.`,
    testes: [
      { d: "título com clamp() entre 24px e 48px", f: R`if (!/\.titulo\s*\{[^}]*clamp\(/.test(t.src.css || "")) return "Use clamp() no font-size de .titulo"; const fs = parseFloat(t.css(".titulo", "fontSize")); return (fs >= 24 && fs <= 48) || "O tamanho calculado é " + fs + "px; deveria ficar entre 24 e 48"` },
      { d: ".area é um container (inline-size)", f: R`return t.css(".area", "containerType") === "inline-size" || "Coloque container-type: inline-size em .area"` },
      { d: "em 300px o card fica em coluna", f: R`const a = t.$(".area"); a.style.width = "300px"; await t.wait(60); const d = t.css(".card", "flexDirection"); a.style.width = ""; return d === "column" || "Com .area em 300px o card deveria estar em coluna (está " + d + ")"` },
      { d: "em 600px o card fica em linha", f: R`const a = t.$(".area"); a.style.width = "600px"; await t.wait(60); const d = t.css(".card", "flexDirection"); a.style.width = ""; return d === "row" || "Com .area em 600px o card deveria estar em linha (está " + d + "). Escreveu a @container?"` }
    ]
  },
  quiz: [
    { p: "Qual a diferença entre media query e container query?", o: ["Container query só funciona com Grid; media query com qualquer layout", "Container query só funciona em celular", "Nenhuma: são dois nomes para a mesma coisa", "Media query olha a janela; container query olha o tamanho do container do componente"], c: 3, exp: "Container queries deixam o componente se adaptar ao espaço onde foi colocado, independentemente do tamanho da tela." },
    { p: "O que ‹clamp(1rem, 4vw, 2rem)› devolve numa tela muito larga?", o: ["4vw, sem limite", "1rem", "2rem", "O valor do meio, 4vw, convertido para rem"], c: 2, exp: "clamp limita o valor ideal entre o mínimo e o máximo; numa tela larga 4vw passaria de 2rem, então vale 2rem." },
    { p: "Por que preferir ‹100dvh› a ‹100vh› para seções de tela cheia no celular?", o: ["dvh é mais antigo e compatível", "vh não funciona em celular", "dvh acompanha a altura visível real, considerando a barra do navegador que aparece e some", "dvh ignora a barra de rolagem da página"], c: 2, exp: "100vh costuma corresponder à maior altura possível e o conteúdo fica escondido atrás da barra; dvh se ajusta dinamicamente." }
  ],
  links: [
    { t: "MDN: container queries", u: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/Guides/Containment/Container_queries" },
    { t: "MDN: clamp()", u: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/clamp" },
    { t: "web.dev: design responsivo", u: "https://web.dev/learn/design" },
    { t: "web.dev: unidades de viewport", u: "https://web.dev/blog/viewport-units" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "css-6",
  t: "Transições, animações e View Transitions",
  min: 40,
  body: R`
## Movimento com propósito

Animação boa explica: mostra de onde algo veio, confirma uma ação, chama atenção para uma mudança. Animação ruim atrasa o usuário e pode até causar enjoo em pessoas com distúrbios vestibulares. Por isso, toda aula de animação começa com um compromisso: **respeitar ‹prefers-reduced-motion›**.

>⏳ Antes: ‹$("#painel").slideDown(400)› e ‹.animate({ left: "200px" })›, com o jQuery mudando estilos a cada quadro pelo JavaScript. Hoje: o CSS anima sozinho (e o navegador pode usar a GPU), a API ‹element.animate()› cobre os casos dinâmicos, e a **View Transitions API** anima até a troca de página inteira.

## Transições: de um estado para outro

‹transition› anima a mudança de uma propriedade quando o valor muda (por ‹:hover›, por uma classe adicionada, etc.):

~~~live web | transição no hover e no foco
<button class="btn">Passe o mouse</button>
<style>
  .btn {
    background: #4f46e5; color: white; border: 0;
    padding: .7rem 1.2rem; border-radius: 10px;
    transition: background-color .2s ease, transform .2s ease, box-shadow .2s ease;
  }
  .btn:hover, .btn:focus-visible {
    background: #7c3aed;
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgb(0 0 0 / .2);
  }
  .btn:active { transform: translateY(0); }
</style>
~~~

Sintaxe: ‹transition: propriedade duração curva atraso›. Evite ‹transition: all›: anima coisas que você não esperava e custa mais.

### O que é barato de animar

Prefira animar ‹transform› (mover, escalar, girar) e ‹opacity›. O navegador anima essas duas sem recalcular layout. Animar ‹width›, ‹height›, ‹top› ou ‹margin› força layout a cada quadro e pode engasgar em celulares.

## Animações com @keyframes

Para movimentos com várias etapas ou que começam sozinhos:

~~~live web | keyframes: aparecer e girar
<p class="aviso">Pedido confirmado!</p>
<div class="carregando" aria-label="Carregando" role="status"></div>
<style>
  @keyframes aparecer {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: none; }
  }
  @keyframes girar { to { transform: rotate(1turn); } }

  .aviso { animation: aparecer .5s ease-out; background: #dcfce7; padding: .6rem; border-radius: 8px; }
  .carregando {
    width: 28px; height: 28px; border-radius: 50%;
    border: 3px solid #c7d2fe; border-top-color: #4f46e5;
    animation: girar 1s linear infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    .aviso { animation: none; }
    .carregando { animation-duration: 3s; }
  }
</style>
~~~

Propriedades úteis: ‹animation-iteration-count› (‹infinite›), ‹animation-direction: alternate›, ‹animation-fill-mode: both› (mantém o estado final), ‹animation-delay›.

## prefers-reduced-motion

Usuários podem pedir menos movimento nas configurações do sistema. Respeite:

~~~css | duas formas de respeitar
/* 1. desligar o que é decorativo */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* 2. melhor ainda: só animar quando o usuário NÃO pediu redução */
@media (prefers-reduced-motion: no-preference) {
  .card { transition: transform .3s; }
}
~~~

Reduzir não é proibir tudo: um esmaecimento suave (opacity) costuma ser aceitável; o que incomoda são deslocamentos grandes, zoom e paralaxe.

## @starting-style: animar a entrada

Uma transição precisa de um "antes". Quando um elemento acaba de aparecer (foi inserido no DOM ou saiu de ‹display: none›), não existe "antes", e por isso historicamente não dava para fazer transição na entrada sem JavaScript. ‹@starting-style› define esse estado inicial:

~~~live web | entrada suave de um popover
<button popovertarget="dica">Mostrar dica</button>
<div id="dica" popover>Use gap em vez de margin entre itens!</div>
<style>
  [popover] {
    border: 0; border-radius: 10px; padding: 1rem; background: #fef3c7;
    opacity: 1; transform: scale(1);
    transition: opacity .25s, transform .25s, display .25s allow-discrete, overlay .25s allow-discrete;
  }
  @starting-style {
    [popover]:popover-open { opacity: 0; transform: scale(.9); }
  }
  [popover]:not(:popover-open) { opacity: 0; transform: scale(.9); }
</style>
~~~

O ‹allow-discrete› permite que ‹display› participe da transição, esperando a animação de saída terminar antes de esconder. É avançado: o importante é saber que entrada e saída de elementos já podem ser animadas só com CSS.

## View Transitions: animar a mudança de "tela"

A **View Transitions API** tira uma "foto" do estado antes, aplica sua mudança no DOM e anima entre a foto antiga e a nova. Dentro de uma página, com JavaScript:

~~~live web | view transition entre dois estados
<button id="trocar">Trocar layout</button>
<div id="caixa" class="lista">
  <div class="item" style="view-transition-name: a">A</div>
  <div class="item" style="view-transition-name: b">B</div>
  <div class="item" style="view-transition-name: c">C</div>
</div>
<style>
  #caixa { display: flex; gap: 8px; margin-top: 10px; }
  #caixa.coluna { flex-direction: column; width: 120px; }
  .item { background: #c7d2fe; padding: 14px 22px; border-radius: 8px; }
</style>
<script>
  document.querySelector("#trocar").addEventListener("click", () => {
    const mudar = () => document.querySelector("#caixa").classList.toggle("coluna");
    if (document.startViewTransition) document.startViewTransition(mudar);
    else mudar(); // navegadores sem suporte: muda sem animar
    console.log("trocou");
  });
</script>
~~~

Também existe a versão **entre páginas** de um site (navegação comum, sem SPA), ativada no CSS com ‹@view-transition { navigation: auto; }›. Verifique o suporte no Baseline antes de depender dela, e trate como melhoria progressiva: sem suporte, a página simplesmente troca sem animação.

>! Sempre teste animações com ‹prefers-reduced-motion› ligado. No DevTools: menu ⋮ → More tools → Rendering → "Emulate CSS media feature prefers-reduced-motion".

>💡 Durações curtas parecem mais rápidas: 150 a 250ms para feedback de interface, até 400ms para entradas. Acima disso o usuário sente que está esperando a animação.
`,
  lab: {
    tipo: "web",
    enun: R`Dê vida aos elementos, com responsabilidade:

1. O ‹.btn› deve ter **transição** na cor de fundo (por exemplo ‹transition: background-color .2s ease›) e mudar de cor no ‹:hover›.
2. Crie ‹@keyframes aparecer› que vai de ‹opacity: 0› (e, se quiser, ‹translateY(8px)›) até ‹opacity: 1›.
3. Aplique a animação ‹aparecer› ao ‹.aviso› (por exemplo ‹animation: aparecer .4s ease-out›).
4. Dentro de ‹@media (prefers-reduced-motion: reduce)›, desligue a animação do ‹.aviso› (‹animation: none›).`,
    arquivos: {
      html: R`<button class="btn">Comprar</button>
<p class="aviso">Pedido confirmado!</p>`,
      css: R`.btn {
  background: #4f46e5;
  color: white;
  border: 0;
  padding: 10px 18px;
  border-radius: 8px;
  /* TODO: transição */
}
/* TODO: .btn:hover com outra cor */

/* TODO: @keyframes aparecer */

.aviso {
  background: #dcfce7;
  padding: 10px;
  border-radius: 8px;
  /* TODO: animation */
}

/* TODO: prefers-reduced-motion */
`
    },
    sol: {
      html: R`<button class="btn">Comprar</button>
<p class="aviso">Pedido confirmado!</p>`,
      css: R`.btn {
  background: #4f46e5;
  color: white;
  border: 0;
  padding: 10px 18px;
  border-radius: 8px;
  transition: background-color .2s ease;
}
.btn:hover { background: #7c3aed; }

@keyframes aparecer {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}

.aviso {
  background: #dcfce7;
  padding: 10px;
  border-radius: 8px;
  animation: aparecer .4s ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .aviso { animation: none; }
}
`
    },
    dica: R`A ‹@media (prefers-reduced-motion: reduce)› fica no nível de cima do CSS (ou aninhada dentro de ‹.aviso›), com ‹.aviso { animation: none; }› dentro.`,
    testes: [
      { d: "o botão tem transição", f: R`const d = t.css(".btn", "transitionDuration"); if (!d || d.split(",").every(x => parseFloat(x) === 0)) return "Adicione uma transition com duração ao .btn"; const p = t.css(".btn", "transitionProperty"); return /background|all/.test(p) || "A transição deve incluir a cor de fundo (background-color)"` },
      { d: "existe @keyframes aparecer com opacity", f: R`for (const s of t.doc.styleSheets) { for (const r of s.cssRules) { if (r.type === CSSRule.KEYFRAMES_RULE && r.name === "aparecer") return /opacity/.test(r.cssText) || "Os keyframes devem mexer na opacity"; } } return "Não achei @keyframes aparecer"` },
      { d: ".aviso usa a animação aparecer", f: R`const n = t.css(".aviso", "animationName"); return n === "aparecer" || "animation-name de .aviso é '" + n + "'"` },
      { d: "respeita prefers-reduced-motion", f: R`const css = t.src.css || ""; if (!/prefers-reduced-motion\s*:\s*reduce/.test(css)) return "Crie a @media (prefers-reduced-motion: reduce)"; return /prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{[\s\S]*animation(-name)?\s*:\s*none/.test(css) || "Dentro dela, use animation: none no .aviso"` }
    ]
  },
  quiz: [
    { p: "Quais propriedades são mais baratas de animar?", o: ["width e height", "margin e top", "box-shadow e border-radius", "transform e opacity"], c: 3, exp: "transform e opacity podem ser animadas sem recalcular layout, muitas vezes na GPU. As outras forçam layout a cada quadro." },
    { p: "Para que serve ‹@starting-style›?", o: ["Carregar CSS antes do HTML", "Definir o estilo inicial de um elemento que acaba de aparecer, permitindo transição na entrada", "Definir a fonte padrão", "Definir a primeira regra que o navegador lê no arquivo"], c: 1, exp: "Sem um estado anterior não há transição. @starting-style fornece esse estado para elementos recém-inseridos ou que saem de display: none." },
    { p: "Como tratar a View Transitions API em navegadores sem suporte?", o: ["Como melhoria progressiva: verificar se existe e, se não, aplicar a mudança sem animar", "Bloquear o acesso ao site", "Carregar jQuery", "Usar um polyfill que reescreve a página em canvas"], c: 0, exp: "if (document.startViewTransition) ... else mudar(): sem suporte, a interface funciona igual, só que sem a animação." }
  ],
  links: [
    { t: "MDN: transições CSS", u: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/Guides/Transitions/Using" },
    { t: "MDN: animações CSS", u: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/Guides/Animations/Using" },
    { t: "MDN: prefers-reduced-motion", u: "https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion" },
    { t: "MDN: View Transition API", u: "https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API" },
    { t: "MDN: @starting-style", u: "https://developer.mozilla.org/en-US/docs/Web/CSS/@starting-style" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "css-7",
  t: "Tema claro e escuro",
  min: 35,
  body: R`
## O usuário escolhe

Sistemas operacionais têm modo escuro há anos, e o usuário espera que os sites acompanhem. O CSS moderno tem três peças para isso: a media query ‹prefers-color-scheme›, a propriedade ‹color-scheme› e a função ‹light-dark()›.

>⏳ Antes: dois arquivos CSS (‹tema-claro.css› e ‹tema-escuro.css›), trocados por JavaScript mudando o ‹href› do ‹<link>›, com um "piscar" branco ao carregar. Ou Sass gerando duas folhas inteiras. Hoje: variáveis CSS com ‹light-dark()›, uma linha de ‹color-scheme› e, se quiser um botão de alternar, um atributo no ‹<html>›.

## 1. color-scheme: avisar o navegador

~~~css | uma linha que muda muita coisa
:root { color-scheme: light dark; }
~~~

Isso diz: "esta página suporta os dois esquemas". O navegador então adapta sozinho o que é dele: fundo padrão, cor do texto padrão, barras de rolagem, campos de formulário, checkboxes, o calendário do ‹input type="date"›. Sem isso, você estiliza tudo de escuro e o ‹select› continua branco brilhando.

## 2. prefers-color-scheme: ler a preferência

~~~css | o jeito clássico, com media query
:root { --fundo: #ffffff; --texto: #0f172a; }

@media (prefers-color-scheme: dark) {
  :root { --fundo: #0f172a; --texto: #e2e8f0; }
}

body { background: var(--fundo); color: var(--texto); }
~~~

Funciona bem e ainda é muito usado. O inconveniente é declarar cada cor em dois lugares.

## 3. light-dark(): as duas cores juntas

‹light-dark(cor-clara, cor-escura)› devolve uma ou outra conforme o esquema **em uso** no elemento, que vem de ‹color-scheme›. Exige ‹color-scheme› definido.

~~~live web | light-dark com alternância manual
<button id="alternar">Alternar tema</button>
<section class="painel">
  <h2>Painel</h2>
  <p>Este texto e o fundo seguem o tema. Os controles nativos também:</p>
  <input type="checkbox" checked> <input type="date"> <select><option>opção</option></select>
</section>
<style>
  :root {
    color-scheme: light dark;
    --fundo: light-dark(#ffffff, #0f172a);
    --texto: light-dark(#0f172a, #e2e8f0);
    --cartao: light-dark(#f1f5f9, #1e293b);
    --marca: light-dark(#4f46e5, #a5b4fc);
  }
  :root[data-tema="claro"] { color-scheme: light; }
  :root[data-tema="escuro"] { color-scheme: dark; }

  body { background: var(--fundo); color: var(--texto); }
  .painel { background: var(--cartao); padding: 1rem; border-radius: 10px; margin-top: .6rem; }
  h2 { color: var(--marca); margin-top: 0; }
</style>
<script>
  const raiz = document.documentElement;
  document.querySelector("#alternar").addEventListener("click", () => {
    const atual = raiz.dataset.tema || (matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro");
    raiz.dataset.tema = atual === "escuro" ? "claro" : "escuro";
    console.log("tema:", raiz.dataset.tema);
  });
</script>
~~~

A estratégia completa:

1. Por padrão, ‹color-scheme: light dark› segue o sistema.
2. Se o usuário escolher manualmente, um atributo ‹data-tema› no ‹<html>› força ‹color-scheme: light› ou ‹dark›.
3. Todas as cores são variáveis com ‹light-dark()›, definidas uma vez.
4. Guarde a escolha (‹localStorage›) e aplique o atributo **antes** da página pintar, com um pequeno script no ‹<head>›, para evitar o "piscar" de tema errado.

~~~html | script no head para não piscar
<script>
  const t = localStorage.getItem("tema");
  if (t) document.documentElement.dataset.tema = t;
</script>
~~~

## Desenhando um bom tema escuro

- **Não inverta as cores** simplesmente. Use fundos cinza-azulados escuros (‹#0f172a›, ‹#111827›), não preto puro, e texto levemente acinzentado, não branco puro: o contraste extremo cansa.
- **Reduza a saturação** das cores de destaque: um roxo vibrante no claro pode virar um lilás mais claro no escuro, para manter contraste.
- **Sombras quase não aparecem** no escuro. Diferencie camadas com fundos um pouco mais claros (o "cartão" sobre o fundo).
- **Confira o contraste** nos dois temas (4,5:1 para texto normal).
- Imagens muito claras podem ganhar ‹filter: brightness(.9)› no escuro.

>! ‹light-dark()› só aceita **cores**. Para trocar outras coisas (uma imagem de fundo, uma sombra inteira) use a media query ‹prefers-color-scheme› ou seletores com ‹[data-tema]›.

>💡 No Tailwind v4 o mesmo conceito aparece como a variante ‹dark:› (por exemplo ‹bg-white dark:bg-slate-900›). Entender as peças nativas ajuda a configurar o modo de alternância manual por lá.
`,
  lab: {
    tipo: "web",
    enun: R`Implemente tema claro/escuro com alternância manual. O JS (já pronto) alterna o atributo ‹data-tema› do ‹<html>› entre ‹"escuro"› e ‹"claro"› a cada clique em ‹#alternar›.

No CSS:
1. Em ‹:root›: ‹color-scheme: light dark› e as variáveis ‹--fundo› e ‹--texto› definidas com ‹light-dark()› (fundo claro ‹#ffffff› / escuro ‹#0f172a›; texto claro ‹#0f172a› / escuro ‹#e2e8f0›).
2. ‹body› usa ‹var(--fundo)› no fundo e ‹var(--texto)› na cor.
3. ‹:root[data-tema="escuro"]› força ‹color-scheme: dark› e ‹:root[data-tema="claro"]› força ‹color-scheme: light›.`,
    arquivos: {
      html: R`<button id="alternar">Alternar tema</button>
<main class="painel">
  <h2>Painel</h2>
  <p>O fundo e o texto devem seguir o tema.</p>
</main>`,
      css: R`:root {
  /* TODO: color-scheme e variáveis com light-dark() */
}

/* TODO: forçar o esquema conforme data-tema */

body {
  background: #ffffff; /* TODO: var(--fundo) */
  color: #0f172a;      /* TODO: var(--texto) */
}
`,
      js: R`const raiz = document.documentElement;
document.querySelector("#alternar").addEventListener("click", () => {
  raiz.dataset.tema = raiz.dataset.tema === "escuro" ? "claro" : "escuro";
});
`
    },
    sol: {
      html: R`<button id="alternar">Alternar tema</button>
<main class="painel">
  <h2>Painel</h2>
  <p>O fundo e o texto devem seguir o tema.</p>
</main>`,
      css: R`:root {
  color-scheme: light dark;
  --fundo: light-dark(#ffffff, #0f172a);
  --texto: light-dark(#0f172a, #e2e8f0);
}

:root[data-tema="escuro"] { color-scheme: dark; }
:root[data-tema="claro"] { color-scheme: light; }

body {
  background: var(--fundo);
  color: var(--texto);
}
`,
      js: R`const raiz = document.documentElement;
document.querySelector("#alternar").addEventListener("click", () => {
  raiz.dataset.tema = raiz.dataset.tema === "escuro" ? "claro" : "escuro";
});
`
    },
    dica: R`‹light-dark()› escolhe a cor conforme o ‹color-scheme› em uso. Ao mudar ‹color-scheme› para ‹dark› no ‹<html>›, todas as variáveis com ‹light-dark()› passam a devolver a segunda cor.`,
    testes: [
      { d: "color-scheme: light dark no :root e uso de light-dark()", f: R`const cs = t.css("html", "colorScheme"); if (!/light/.test(cs) || !/dark/.test(cs)) return "Defina color-scheme: light dark no :root (atual: " + cs + ")"; return /light-dark\(/.test(t.src.css || "") || "Use light-dark() nas variáveis"` },
      { d: "sem escolha manual, segue a preferência do sistema", f: R`const escuro = t.win.matchMedia("(prefers-color-scheme: dark)").matches; const esperado = escuro ? "rgb(15, 23, 42)" : "rgb(255, 255, 255)"; const bg = t.css("body", "backgroundColor"); return bg === esperado || "Seu sistema está no modo " + (escuro ? "escuro" : "claro") + ": o fundo deveria ser " + esperado + " (está " + bg + "). Use var(--fundo) com light-dark()"` },
      { d: "ao alternar fica escuro (fundo e texto)", f: R`await t.click("#alternar"); const bg = t.css("body", "backgroundColor"), tx = t.css("body", "color"); const s = c => c.match(/\d+/g).slice(0, 3).map(Number).reduce((a, b) => a + b, 0); if (bg !== "rgb(15, 23, 42)") return "No tema escuro o fundo deveria ser #0f172a (está " + bg + ")"; return s(tx) > 600 || "No tema escuro o texto deveria ser claro (está " + tx + ")"` },
      { d: "alternando de novo volta ao claro", f: R`if (t.doc.documentElement.dataset.tema !== "escuro") await t.click("#alternar"); await t.click("#alternar"); const bg = t.css("body", "backgroundColor"); return bg === "rgb(255, 255, 255)" || "Ao voltar para claro o fundo deveria ser branco (está " + bg + ")"` }
    ]
  },
  quiz: [
    { p: "O que ‹color-scheme: light dark› faz?", o: ["Força o tema escuro", "Inverte todas as cores", "Troca o tema a cada recarga da página", "Informa que a página suporta os dois esquemas, e o navegador adapta controles nativos, rolagem e cores padrão"], c: 3, exp: "Com color-scheme o navegador ajusta o que é dele (inputs, scrollbars, fundo padrão) e light-dark() passa a funcionar." },
    { p: "Qual é a condição para ‹light-dark()› funcionar?", o: ["Ter JavaScript", "Usar Sass", "Estar dentro de uma media query prefers-color-scheme", "Ter color-scheme definido (light dark, light ou dark)"], c: 3, exp: "light-dark escolhe a cor conforme o esquema em uso, que vem da propriedade color-scheme." },
    { p: "Como evitar que a página \"pisque\" no tema errado ao carregar?", o: ["Usar setTimeout", "Carregar o CSS no fim do body", "Aplicar a escolha salva num script pequeno no head, antes da pintura", "Esconder o body até o tema carregar com display: none"], c: 2, exp: "Se o atributo do tema for aplicado só depois da pintura, o usuário vê o tema padrão por um instante. Um script síncrono no head evita isso." }
  ],
  links: [
    { t: "MDN: color-scheme", u: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/color-scheme" },
    { t: "MDN: light-dark()", u: "https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark" },
    { t: "MDN: prefers-color-scheme", u: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/@media/prefers-color-scheme" },
    { t: "web.dev: color-scheme", u: "https://web.dev/articles/color-scheme" }
  ]
}
  ]
});
}
