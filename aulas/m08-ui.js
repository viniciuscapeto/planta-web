{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];
const TW = R`<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>`;

M.push({
  id: "ui",
  n: 8,
  t: "Interface: Tailwind, design system e acessibilidade de componentes",
  zona: "ui",
  fase: 4,
  resumo: "Tailwind CSS v4, tokens de design, bibliotecas de componentes como shadcn/ui, componentes acessíveis com teclado, ícones, modo escuro e formulários bem-feitos.",
  aulas: [

/* ------------------------------------------------------------------ */
{
  id: "ui-1",
  t: "Tailwind CSS v4: utility-first",
  min: 40,
  body: R`
## O problema do CSS que só cresce

Todo projeto antigo tem aquele ‹style.css› de 6 mil linhas. Ninguém apaga nada, porque ninguém sabe se ‹.box-destaque-2› ainda é usada em alguma página. Para não quebrar o que existe, cada mudança vira uma classe nova, mais específica, às vezes com ‹!important›. Metodologias como **BEM** (‹.cartao__titulo--grande›) ajudaram a organizar, mas o problema de fundo continua: o CSS e o HTML vivem separados e se desencontram.

O **Tailwind CSS** inverte a lógica: em vez de inventar um nome de classe e escrever o CSS dela, você usa **classes utilitárias** prontas, pequenas, cada uma fazendo uma coisa, direto no HTML (ou JSX):

~~~html | antes: classe semântica + CSS separado
<div class="cartao-produto">...</div>
<!-- style.css -->
<!-- .cartao-produto { padding: 24px; border-radius: 12px; display: flex; gap: 16px; ... } -->
~~~

~~~html | hoje: utilitários do Tailwind
<div class="p-6 rounded-xl flex gap-4 bg-white shadow">...</div>
~~~

À primeira vista parece "CSS inline com outro nome". A diferença está nos detalhes:

- os valores vêm de uma **escala** (‹p-4› = 1rem, ‹p-6› = 1,5rem...), então a interface fica consistente sem esforço;
- existem **variantes** que o ‹style=""› não tem: ‹hover:›, ‹focus-visible:›, ‹md:› (responsivo), ‹dark:›, ‹disabled:›;
- o build gera **só o CSS das classes que você usou**. O arquivo final costuma ser pequeno e não cresce para sempre;
- apagar um componente apaga o estilo dele junto. Acabou o medo de remover CSS.

>⏳ Em 2014, a moda era o **Bootstrap 3**: você ganhava componentes prontos (‹.btn .btn-primary›, ‹.col-md-6›), mas todo site ficava com a mesma cara, e customizar exigia brigar com a especificidade do CSS do Bootstrap. O Tailwind não traz componentes: traz **blocos de construção** para você montar o seu visual.

## Experimente

O Tailwind tem uma versão que roda **no navegador** (só para testes e protótipos; em produção use o build). Mexa nas classes abaixo:

~~~live web | troque p-6 por p-2, rounded-xl por rounded-none, blue por emerald
${TW}
<div class="max-w-sm mx-auto p-6 rounded-xl bg-white shadow-lg flex items-center gap-4 border border-slate-200">
  <div class="size-14 shrink-0 rounded-full bg-blue-600 text-white grid place-items-center text-xl font-bold">AS</div>
  <div>
    <h2 class="text-lg font-semibold text-slate-900">Ana Souza</h2>
    <p class="text-sm text-slate-500">Desenvolvedora full stack</p>
    <button class="mt-2 px-3 py-1 rounded-md bg-blue-600 text-white text-sm hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
      Seguir
    </button>
  </div>
</div>
~~~

## Lendo as classes

| classe | CSS gerado (aprox.) |
|---|---|
| ‹p-6› / ‹px-3› / ‹mt-2› | ‹padding: 1.5rem› / padding horizontal 0.75rem / ‹margin-top: 0.5rem› |
| ‹flex items-center gap-4› | ‹display:flex; align-items:center; gap:1rem› |
| ‹grid place-items-center› | grid centralizando o conteúdo |
| ‹text-sm› / ‹text-lg› / ‹font-semibold› | tamanho e peso da fonte |
| ‹bg-blue-600› / ‹text-slate-500› | cores da paleta (50 a 950, do mais claro ao mais escuro) |
| ‹rounded-xl› / ‹rounded-full› | ‹border-radius› |
| ‹size-14› | largura e altura iguais |
| ‹max-w-sm mx-auto› | largura máxima e centralizado |

## Variantes: estados e telas

Um prefixo com dois-pontos aplica a classe só numa condição:

- ‹hover:bg-blue-700›: ao passar o mouse; ‹focus-visible:outline-2›: com foco do teclado; ‹disabled:opacity-50›;
- ‹md:flex-row›: a partir da largura ‹md› (48rem). O Tailwind é **mobile-first**: sem prefixo vale para todas as telas, e ‹sm: md: lg: xl:› valem *daquela largura para cima*;
- ‹dark:bg-slate-900›: no modo escuro (aula 5).

~~~html
<!-- coluna no celular, linha a partir de md -->
<div class="flex flex-col md:flex-row gap-4">...</div>
~~~

## Configuração na v4: tudo no CSS

O Tailwind v4 (2025) simplificou muito a instalação. Não há mais ‹tailwind.config.js› obrigatório: você importa o Tailwind no seu CSS e personaliza com ‹@theme›.

~~~css | src/index.css (hoje, Tailwind v4)
@import "tailwindcss";

@theme {
  --color-marca-500: oklch(0.62 0.19 255);
  --color-marca-700: oklch(0.48 0.18 255);
  --font-display: "Inter", system-ui, sans-serif;
  --breakpoint-3xl: 120rem;
}
/* agora existem bg-marca-500, text-marca-700, font-display, 3xl:... */
~~~

Cada variável dentro de ‹@theme› vira **token** e gera utilitários: ‹--color-marca-500› cria ‹bg-marca-500›, ‹text-marca-500›, ‹border-marca-500› etc. E todas ficam disponíveis como variáveis CSS (‹var(--color-marca-500)›) para quando você precisar escrever CSS comum. A detecção de quais classes você usou é automática.

>⏳ No Tailwind v3 era preciso um ‹tailwind.config.js› com a lista de arquivos (‹content›) e o tema em JavaScript, além de PostCSS configurado. Na v4, com Vite, é um plugin (‹@tailwindcss/vite›) e uma linha de CSS.

## Críticas comuns (e respostas)

- **"O HTML fica poluído."** Fica mais longo, sim. A resposta é **componentizar**: a lista de classes do botão mora dentro de ‹<Botao>›, escrita uma vez só.
- **"E se eu repetir as mesmas classes em vários lugares?"** Extraia um componente React. Só em último caso use ‹@apply› no CSS.
- **"Não é CSS de verdade."** É, sim: cada classe é CSS comum, e saber CSS (módulo 2) continua essencial para entender o que ‹flex›, ‹grid› e ‹gap› fazem.

>💡 Instale a extensão **Tailwind CSS IntelliSense** no VS Code: ela autocompleta as classes e mostra o CSS gerado ao passar o mouse. E o plugin do Prettier para Tailwind ordena as classes automaticamente.
`,
  lab: {
    tipo: "web",
    enun: R`Use **só classes do Tailwind** (o script do Tailwind já está no HTML) para estilizar o cartão:

- ‹#card›: espaçamento interno ‹p-6›, cantos ‹rounded-xl›, ‹flex› com ‹items-center› e ‹gap-4›, e fundo/sombra a seu gosto.
- ‹#avatar›: ‹size-16› (64 px) e ‹rounded-full›.
- ‹#nome›: ‹text-xl› e ‹font-bold›.
- ‹#seguir›: escolha uma cor de fundo e uma cor de fundo diferente no **hover** (algo como ‹hover:bg-...›).

Não escreva CSS: o teste confere os estilos calculados que o Tailwind gera.`,
    arquivos: { html: TW + R`
<!-- TODO: adicione as classes do Tailwind -->
<div id="card">
  <div id="avatar" class="bg-indigo-500"></div>
  <div>
    <h2 id="nome">Bruno Lima</h2>
    <p>Designer de produto</p>
    <button id="seguir">Seguir</button>
  </div>
</div>` },
    sol: { html: TW + R`
<div id="card" class="p-6 rounded-xl flex items-center gap-4 bg-white shadow-lg border border-slate-200 max-w-sm">
  <div id="avatar" class="size-16 rounded-full bg-indigo-500"></div>
  <div>
    <h2 id="nome" class="text-xl font-bold text-slate-900">Bruno Lima</h2>
    <p class="text-slate-500">Designer de produto</p>
    <button id="seguir" class="mt-2 px-3 py-1 rounded-md bg-indigo-600 text-white hover:bg-indigo-700">Seguir</button>
  </div>
</div>` },
    dica: R`Exemplo: ‹<div id="card" class="p-6 rounded-xl flex items-center gap-4 bg-white shadow">›. O Tailwind no navegador leva alguns milissegundos para gerar o CSS depois que a página aparece.`,
    testes: [
      { d: "#card com p-6 (24px)", f: R`const ok = await t.until(() => t.css("#card", "paddingTop") === "24px", 6000); return !!ok || "O #card deveria ter padding de 24px (p-6); está " + t.css("#card", "paddingTop")` },
      { d: "#card em flex com gap de 16px", f: R`if (t.css("#card", "display") !== "flex") return "O #card deveria ter display flex (classe flex)"; if (t.css("#card", "alignItems") !== "center") return "Faltou items-center no #card"; return t.css("#card", "columnGap") === "16px" || "O gap deveria ser 16px (gap-4), está " + t.css("#card", "columnGap")` },
      { d: "#card com cantos rounded-xl (12px)", f: R`return t.css("#card", "borderTopLeftRadius") === "12px" || "O raio dos cantos deveria ser 12px (rounded-xl), está " + t.css("#card", "borderTopLeftRadius")` },
      { d: "#avatar 64x64 e redondo", f: R`if (t.css("#avatar", "width") !== "64px" || t.css("#avatar", "height") !== "64px") return "O #avatar deveria ter 64x64 (size-16)"; return parseFloat(t.css("#avatar", "borderTopLeftRadius")) >= 32 || "O #avatar deveria ser redondo (rounded-full)"` },
      { d: "#nome text-xl font-bold e botão com hover:", f: R`if (t.css("#nome", "fontSize") !== "20px") return "O #nome deveria ter 20px (text-xl), está " + t.css("#nome", "fontSize"); if (t.css("#nome", "fontWeight") !== "700") return "O #nome deveria ser negrito (font-bold)"; const c = t.$("#seguir").className; return (/\bbg-/.test(c) && /hover:bg-/.test(c)) || "Dê ao #seguir uma cor de fundo (bg-...) e outra no hover (hover:bg-...)"` }
    ]
  },
  quiz: [
    { p: "Por que o CSS final de um projeto com Tailwind costuma ser pequeno?", o: ["Porque o build gera apenas o CSS das classes realmente usadas no código", "Porque o Tailwind comprime as imagens", "Porque o Tailwind não usa CSS", "Porque o Tailwind carrega o CSS de uma CDN só quando precisa"], c: 0, exp: "O Tailwind varre o projeto, encontra as classes usadas e gera só elas. Classe não usada não vai para o arquivo final." },
    { p: "No Tailwind, o que significa ‹md:flex-row›?", o: ["Aplicar flex-row a partir da largura md (mobile-first)", "Aplicar flex-row só em telas menores que md", "Aplicar flex-row só no modo escuro", "Aplicar flex-row só quando o elemento tem tamanho médio"], c: 0, exp: "Prefixos de tela valem daquela largura para cima. Sem prefixo, a classe vale para todas as telas." },
    { p: "Como se personaliza o tema no Tailwind v4?", o: ["Só com tailwind.config.js", "No próprio CSS, com @import \"tailwindcss\" e variáveis dentro de @theme", "Editando o arquivo do Tailwind em node_modules", "Com um arquivo tailwind.json na raiz"], c: 1, exp: "Na v4 a configuração vive no CSS: cada variável do @theme (como --color-marca-500) gera utilitários e vira variável CSS." }
  ],
  pc: [
    "No seu projeto Vite + React: ‹pnpm add tailwindcss @tailwindcss/vite›.",
    "Em ‹vite.config.ts›, importe ‹tailwindcss› de ‹@tailwindcss/vite› e adicione ‹tailwindcss()› na lista de ‹plugins›.",
    "No ‹src/index.css›, apague tudo e escreva ‹@import \"tailwindcss\";›. Use algumas classes no App e rode ‹pnpm dev›.",
    "Adicione um bloco ‹@theme› com uma cor sua (‹--color-marca-500›) e use ‹bg-marca-500› num botão."
  ],
  links: [
    { t: "tailwindcss.com: Instalação com Vite", u: "https://tailwindcss.com/docs/installation/using-vite" },
    { t: "tailwindcss.com: Styling with utility classes", u: "https://tailwindcss.com/docs/styling-with-utility-classes" },
    { t: "tailwindcss.com: Theme variables (@theme)", u: "https://tailwindcss.com/docs/theme" },
    { t: "tailwindcss.com: Responsive design", u: "https://tailwindcss.com/docs/responsive-design" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ui-2",
  t: "Design system e tokens",
  min: 35,
  body: R`
## Por que telas ficam "estranhas"

Sabe aquela sensação de que um sistema interno parece amador, mesmo sem nada "errado"? Quase sempre é inconsistência: o azul do botão da tela A é diferente do azul da tela B; um cartão tem 15 px de espaçamento, outro 18, outro 20; há sete tamanhos de fonte diferentes. Cada decisão isolada fazia sentido; juntas, viram ruído.

Um **design system** é o antídoto: um conjunto de **decisões tomadas uma vez** (cores, espaçamentos, tipografia, raios, sombras) e de **componentes** construídos com elas, usados por todo mundo.

## Tokens: as decisões com nome

**Tokens de design** são essas decisões guardadas com um nome. Em vez de ‹#2563eb› espalhado em 40 lugares, existe ‹--cor-primaria›. Em vez de ‹padding: 13px›, ‹var(--espaco-3)›.

Uma boa organização tem duas camadas:

| camada | exemplo | quem usa |
|---|---|---|
| **primitivos** (a paleta crua) | ‹--azul-600: #2563eb›, ‹--cinza-900: #0f172a› | só os tokens semânticos |
| **semânticos** (o papel) | ‹--cor-primaria: var(--azul-600)›, ‹--cor-texto›, ‹--cor-fundo›, ‹--cor-perigo› | os componentes |

Os componentes usam **só os semânticos**. Assim, para criar um modo escuro ou um tema de cliente, você troca o que os semânticos apontam, e todos os componentes acompanham.

~~~live web | troque o atributo data-tema para "escuro" e veja
<div data-tema="claro" id="app">
  <div class="cartao">
    <h3>Pedido aprovado</h3>
    <p>Seu pedido 1042 foi aprovado e será enviado amanhã.</p>
    <button class="btn">Ver pedido</button>
    <button class="btn btn-perigo">Cancelar</button>
  </div>
</div>
<style>
  :root {
    /* primitivos */
    --azul-600: #2563eb; --azul-400: #60a5fa;
    --cinza-50: #f8fafc; --cinza-200: #e2e8f0; --cinza-800: #1e293b; --cinza-900: #0f172a;
    --vermelho-600: #dc2626;
    /* escala de espaço e raio */
    --espaco-2: 8px; --espaco-3: 12px; --espaco-4: 16px; --raio: 10px;
  }
  [data-tema="claro"] {
    --cor-fundo: white; --cor-superficie: var(--cinza-50); --cor-texto: var(--cinza-900);
    --cor-borda: var(--cinza-200); --cor-primaria: var(--azul-600); --cor-perigo: var(--vermelho-600);
  }
  [data-tema="escuro"] {
    --cor-fundo: var(--cinza-900); --cor-superficie: var(--cinza-800); --cor-texto: var(--cinza-200);
    --cor-borda: #334155; --cor-primaria: var(--azul-400); --cor-perigo: #f87171;
  }
  #app { background: var(--cor-fundo); color: var(--cor-texto); padding: var(--espaco-4); }
  .cartao { background: var(--cor-superficie); border: 1px solid var(--cor-borda); border-radius: var(--raio); padding: var(--espaco-4); }
  .btn { background: var(--cor-primaria); color: var(--cor-fundo); border: 0; border-radius: var(--raio);
         padding: var(--espaco-2) var(--espaco-4); margin-right: var(--espaco-2); font-weight: 600; }
  .btn-perigo { background: var(--cor-perigo); }
</style>
~~~

>⏳ Antes das variáveis CSS (bem suportadas a partir de 2017), tokens viviam em variáveis do **Sass/LESS** (‹$cor-primaria›), que somem no build: trocar o tema exigia gerar outro arquivo CSS inteiro. O Bootstrap 3 era customizado assim, recompilando o LESS. As **custom properties** existem no navegador em tempo de execução, então um atributo ‹data-tema› troca tudo na hora.

## As escalas

- **Espaçamento**: uma escala com passo fixo (4 px é o mais comum: 4, 8, 12, 16, 24, 32, 48...). No Tailwind, ‹p-1› = 4 px, ‹p-2› = 8 px, ‹p-4› = 16 px. Proibir valores "quebrados" é o que dá ritmo à tela.
- **Tipografia**: poucos tamanhos (por exemplo 12, 14, 16, 20, 24, 30, 36), cada um com altura de linha definida; uma ou duas famílias de fonte; dois ou três pesos.
- **Cor**: uma paleta de 10 a 11 tons por cor (50 a 950), e tokens semânticos para os papéis: primária, texto, texto suave, fundo, superfície, borda, sucesso, alerta, perigo.
- **Raios e sombras**: dois ou três níveis de cada, no máximo.

>💡 Para cores, o Tailwind v4 usa **oklch**, um espaço de cor em que "mesma luminosidade" realmente parece igualmente clara para o olho humano. Isso facilita criar paletas harmônicas e manter contraste. Você pode escrever ‹oklch(0.62 0.19 255)› direto no CSS.

## Tokens no Tailwind

No Tailwind v4, os tokens moram no ‹@theme›, e você pode criar os semânticos apontando para variáveis que mudam com o tema:

~~~css | tokens semânticos com Tailwind v4
@import "tailwindcss";

@theme {
  --color-primaria: var(--primaria);
  --color-superficie: var(--superficie);
  --radius-card: 0.75rem;
}

:root { --primaria: oklch(0.55 0.2 260); --superficie: oklch(0.98 0 0); }
.dark { --primaria: oklch(0.75 0.14 260); --superficie: oklch(0.25 0.02 260); }

/* uso: <div class="bg-superficie rounded-card"><button class="bg-primaria">... */
~~~

É exatamente o que o **shadcn/ui** faz (próxima aula): variáveis como ‹--primary›, ‹--background›, ‹--muted› e ‹--destructive›, trocadas no modo escuro.

## O design system é mais que CSS

Um design system maduro inclui também: componentes documentados (com exemplos de uso), regras de acessibilidade, tom de voz dos textos, ícones, e normalmente um arquivo no **Figma** espelhando os mesmos tokens. Ferramentas como o **Storybook** mostram cada componente isolado, com seus estados. Você não precisa de tudo isso no começo: **tokens + meia dúzia de componentes bem-feitos** já mudam a cara de um sistema.
`,
  lab: {
    tipo: "web",
    enun: R`O HTML e o JS já estão prontos (um botão troca ‹data-tema› no ‹<html>›). Escreva o **CSS com tokens**:

1. Em ‹:root›, defina: ‹--cor-primaria: #2563eb›, ‹--cor-fundo: #ffffff›, ‹--cor-texto: #0f172a›, ‹--espaco-2: 8px›, ‹--espaco-4: 16px›, ‹--raio: 8px›.
2. Em ‹[data-tema="escuro"]›, troque: ‹--cor-fundo: #0f172a›, ‹--cor-texto: #e2e8f0›, ‹--cor-primaria: #60a5fa›.
3. ‹body› usa ‹var(--cor-fundo)› no fundo e ‹var(--cor-texto)› no texto.
4. ‹.btn› usa ‹var(--cor-primaria)› no fundo, padding ‹var(--espaco-2) var(--espaco-4)› e ‹border-radius: var(--raio)›.

Nenhuma cor "solta" fora dos tokens: os componentes só usam ‹var(...)›.`,
    arquivos: {
      html: R`<h1>Painel</h1>
<p>Texto de exemplo com as cores do tema.</p>
<button class="btn" id="principal">Salvar</button>
<button id="alternar">Alternar tema</button>`,
      css: R`/* TODO: tokens em :root */

/* TODO: tema escuro em [data-tema="escuro"] */

/* TODO: body e .btn usando var(...) */
.btn { color: white; border: 0; }`,
      js: R`document.getElementById("alternar").onclick = function () {
  const html = document.documentElement;
  html.dataset.tema = html.dataset.tema === "escuro" ? "claro" : "escuro";
};`
    },
    sol: {
      html: R`<h1>Painel</h1>
<p>Texto de exemplo com as cores do tema.</p>
<button class="btn" id="principal">Salvar</button>
<button id="alternar">Alternar tema</button>`,
      css: R`:root {
  --cor-primaria: #2563eb;
  --cor-fundo: #ffffff;
  --cor-texto: #0f172a;
  --espaco-2: 8px;
  --espaco-4: 16px;
  --raio: 8px;
}

[data-tema="escuro"] {
  --cor-fundo: #0f172a;
  --cor-texto: #e2e8f0;
  --cor-primaria: #60a5fa;
}

body {
  background: var(--cor-fundo);
  color: var(--cor-texto);
}

.btn {
  color: white;
  border: 0;
  background: var(--cor-primaria);
  padding: var(--espaco-2) var(--espaco-4);
  border-radius: var(--raio);
}`,
      js: R`document.getElementById("alternar").onclick = function () {
  const html = document.documentElement;
  html.dataset.tema = html.dataset.tema === "escuro" ? "claro" : "escuro";
};`
    },
    dica: R`Variáveis CSS se declaram com dois hífens (‹--cor-primaria: #2563eb;›) e se usam com ‹var(--cor-primaria)›. Redefinir as variáveis dentro de ‹[data-tema="escuro"]› basta para o tema mudar.`,
    testes: [
      { d: "tema claro: fundo branco e texto escuro", f: R`delete document.documentElement.dataset.tema; await t.wait(30); if (t.css("body", "backgroundColor") !== "rgb(255, 255, 255)") return "O body deveria ter fundo var(--cor-fundo) = #ffffff (está " + t.css("body", "backgroundColor") + ")"; return t.css("body", "color") === "rgb(15, 23, 42)" || "O texto do body deveria ser var(--cor-texto) = #0f172a"` },
      { d: ".btn com cor primária, espaçamento e raio dos tokens", f: R`if (t.css(".btn", "backgroundColor") !== "rgb(37, 99, 235)") return "O .btn deveria ter fundo #2563eb (está " + t.css(".btn", "backgroundColor") + ")"; if (t.css(".btn", "paddingTop") !== "8px" || t.css(".btn", "paddingLeft") !== "16px") return "O padding do .btn deveria ser 8px 16px (var(--espaco-2) var(--espaco-4))"; return t.css(".btn", "borderTopLeftRadius") === "8px" || "O .btn deveria ter border-radius var(--raio) = 8px"` },
      { d: "tema escuro troca os tokens", f: R`await t.click("#alternar"); await t.wait(30); const ok = t.css("body", "backgroundColor") === "rgb(15, 23, 42)" && t.css("body", "color") === "rgb(226, 232, 240)" && t.css(".btn", "backgroundColor") === "rgb(96, 165, 250)"; await t.click("#alternar"); return ok || "Com data-tema=\"escuro\", esperava fundo #0f172a, texto #e2e8f0 e botão #60a5fa"` },
      { d: "componentes usam var(...)", f: R`const css = (t.src.css || "").replace(/\s+/g, " "); const btn = (css.match(/\.btn\s*\{[^}]*\}/g) || []).join(" "); return (/var\(\s*--cor-primaria\s*\)/.test(btn) && /var\(\s*--raio\s*\)/.test(btn)) || "No .btn, use var(--cor-primaria) e var(--raio) em vez de valores fixos"` }
    ]
  },
  quiz: [
    { p: "Qual a vantagem de tokens **semânticos** (‹--cor-perigo›) sobre usar a paleta direto (‹--vermelho-600›) nos componentes?", o: ["Nenhuma, é só outro nome", "Dá para trocar o tema (escuro, outra marca) mudando só para onde os tokens semânticos apontam", "Ocupam menos bytes", "Funcionam em navegadores antigos que não têm variáveis CSS"], c: 1, exp: "O componente diz o papel da cor; o tema decide qual cor cumpre aquele papel." },
    { p: "Por que variáveis CSS são melhores que variáveis do Sass para temas?", o: ["Porque são mais curtas", "Porque o Sass não tem variáveis", "Porque o Sass não funciona com Tailwind", "Porque existem no navegador em tempo de execução e podem mudar sem recompilar o CSS"], c: 3, exp: "As do Sass somem no build; as custom properties podem ser redefinidas por um seletor (como [data-tema=escuro]) na hora." },
    { p: "Para que serve uma escala de espaçamento (4, 8, 12, 16, 24...)?", o: ["Para economizar CSS", "É exigência do navegador", "Para dar consistência e ritmo visual, evitando valores aleatórios", "Para converter px em rem automaticamente"], c: 2, exp: "Poucas opções bem escolhidas fazem a tela parecer coesa e facilitam decisões." }
  ],
  links: [
    { t: "MDN: Usando propriedades personalizadas (variáveis CSS)", u: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/Using_CSS_custom_properties" },
    { t: "tailwindcss.com: Theme variables", u: "https://tailwindcss.com/docs/theme" },
    { t: "ui.shadcn.com: Theming", u: "https://ui.shadcn.com/docs/theming" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ui-3",
  t: "Bibliotecas de componentes: shadcn/ui, Radix e Base UI",
  min: 40,
  zona: "ui",
  body: R`
## Não reinvente o menu suspenso

Um botão é fácil. Agora pense num **menu suspenso** de verdade: abre com clique e com teclado, as setas navegam entre as opções, Esc fecha e devolve o foco para o botão, clicar fora fecha, ele não pode sair da tela, o leitor de tela precisa anunciar "menu, 5 itens"... Um **modal**: prender o foco dentro dele, bloquear a rolagem da página, fechar com Esc, devolver o foco ao fechar. Um **seletor de data**, então, nem se fala.

Fazer isso direito leva semanas, e quase todo mundo que tenta faz errado. Por isso, em 2026, ninguém sensato escreve esses componentes do zero: usa uma biblioteca.

>⏳ Antes havia o **jQuery UI** (‹$("#data").datepicker()›) e os componentes do **Bootstrap 3** (‹data-toggle="modal"›). Funcionavam, mas vinham com o visual pronto, difícil de mudar, e a acessibilidade era irregular. Depois vieram as bibliotecas React "completas", como Material UI e Ant Design: tudo pronto, mas com cara de Google ou de painel chinês, e customizar fundo era uma batalha contra o tema delas.

## Headless: comportamento sem visual

A grande virada foram as bibliotecas **headless** ("sem cabeça", sem visual): elas entregam **comportamento e acessibilidade** (teclado, foco, ARIA, posicionamento) e deixam a aparência 100% com você.

- **Radix UI** (Primitives): a mais popular; componentes como ‹Dialog›, ‹DropdownMenu›, ‹Tabs›, ‹Popover›, ‹Tooltip›.
- **Base UI**: do time que criou o Material UI e o Radix, com a mesma proposta headless; chegou à versão estável recentemente e é uma alternativa forte.
- **React Aria** (Adobe): hooks e componentes com acessibilidade muito cuidadosa.

~~~tsx | headless: o Radix cuida do comportamento, você cuida do visual
import * as Dialog from "@radix-ui/react-dialog";

export function ConfirmarExclusao() {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="rounded-md bg-red-600 px-3 py-2 text-white">Excluir</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6">
          <Dialog.Title className="text-lg font-semibold">Excluir conta?</Dialog.Title>
          <Dialog.Description>Essa ação não pode ser desfeita.</Dialog.Description>
          <Dialog.Close className="mt-4 rounded-md border px-3 py-2">Cancelar</Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
// foco preso no modal, Esc fecha, foco volta ao botão, aria-modal, título anunciado: tudo de graça
~~~

## shadcn/ui: o código vem para o seu projeto

O **shadcn/ui** é o fenômeno dos últimos anos, e tem uma ideia diferente: **não é uma dependência que você instala**. É uma coleção de componentes prontos (feitos com Radix + Tailwind) que um comando **copia para dentro do seu projeto**:

~~~bash
pnpm dlx shadcn@latest init        # configura o projeto (tokens, utilitário cn, pasta de componentes)
pnpm dlx shadcn@latest add button dialog dropdown-menu
# cria components/ui/button.tsx, components/ui/dialog.tsx ... no SEU código
~~~

Por que isso é bom:

- o código é **seu**: quer mudar o botão? Edite ‹components/ui/button.tsx›. Sem brigar com tema de biblioteca;
- nada de atualização de versão quebrando seu visual;
- é um ótimo material de estudo: dá para ler como um componente profissional é feito.

O preço: as atualizações também são sua responsabilidade (você pode rodar o ‹add› de novo e comparar).

## Por dentro de um botão do shadcn

Os componentes usam **variantes** (com a biblioteca ‹class-variance-authority›, a "cva") e um utilitário ‹cn()› que junta classes e resolve conflitos do Tailwind (com ‹clsx› + ‹tailwind-merge›). Simplificado:

~~~tsx | components/ui/button.tsx (resumido)
const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium focus-visible:ring-2 disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        outline: "border bg-background hover:bg-accent",
        ghost: "hover:bg-accent",
      },
      size: { default: "h-9 px-4", sm: "h-8 px-3", lg: "h-10 px-6" },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

function Button({ className, variant, size, ...props }) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

// uso:
<Button variant="destructive" size="sm" onClick={excluir}>Excluir</Button>
~~~

Três padrões que você vai ver em toda biblioteca boa, e que o laboratório pratica:

1. **variantes nomeadas** em vez de combinações livres de classes;
2. **‹className› extra** mesclado no fim, para ajustes pontuais;
3. **‹...props›** repassadas ao elemento nativo (‹disabled›, ‹type›, ‹onClick›, ‹aria-*›), para o componente se comportar como um ‹<button>› de verdade.

~~~live react | variantes simples sem biblioteca
const VARIANTES = {
  padrao: { background: "#2563eb", color: "white" },
  contorno: { background: "white", color: "#2563eb", border: "1px solid #2563eb" },
  perigo: { background: "#dc2626", color: "white" },
};

function Botao({ variante = "padrao", style, ...props }) {
  return <button style={{ border: 0, borderRadius: 8, padding: "8px 14px", marginRight: 8, ...VARIANTES[variante], ...style }} {...props} />;
}

export default function App() {
  return (
    <div>
      <Botao>Salvar</Botao>
      <Botao variante="contorno">Cancelar</Botao>
      <Botao variante="perigo" disabled style={{ opacity: 0.5 }}>Excluir</Botao>
    </div>
  );
}
~~~

## Como escolher

| precisa de... | escolha comum |
|---|---|
| visual próprio, Tailwind, controle total | **shadcn/ui** (Radix por baixo) |
| só o comportamento, com seu CSS | **Radix**, **Base UI** ou **React Aria** |
| painel administrativo rápido, visual pronto | Material UI, Mantine, Ant Design |

>💡 Mesmo usando biblioteca, você continua responsável pelo que coloca dentro: textos claros, rótulos nos campos, contraste das cores escolhidas. A biblioteca resolve o difícil; o básico é seu (próxima aula).
`,
  lab: {
    tipo: "react",
    enun: R`Implemente o componente ‹Botao› no estilo das bibliotecas modernas. O ‹App› já usa o componente; mexa só no ‹Botao›.

- Props ‹variante› (padrão ‹"padrao"›) e ‹tamanho› (padrão ‹"md"›).
- O ‹<button>› recebe as classes ‹btn btn-VARIANTE btn-TAMANHO›, mais a ‹className› extra recebida, se houver. Ex.: ‹<Botao variante="perigo" tamanho="sm">› vira ‹class="btn btn-perigo btn-sm"›.
- **Todas as outras props** (‹id›, ‹disabled›, ‹onClick›, ‹type›...) são repassadas para o ‹<button>› (use ‹...resto›).
- O conteúdo (‹children›) aparece dentro do botão.`,
    arquivos: { jsx: R`import { useState } from "react";

function Botao({ children }) {
  // TODO: variante, tamanho, className e ...resto
  return <button className="btn">{children}</button>;
}

export default function App() {
  const [n, setN] = useState(0);
  return (
    <div className="linha">
      <Botao id="salvar">Salvar</Botao>
      <Botao id="excluir" variante="perigo">Excluir</Botao>
      <Botao id="detalhes" variante="contorno" tamanho="sm">Detalhes</Botao>
      <Botao id="indisponivel" className="largo" disabled>Indisponível</Botao>
      <Botao id="contar" variante="fantasma" onClick={() => setN(n + 1)}>Clicado {n}</Botao>
    </div>
  );
}`, css: R`.linha { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.btn { border: 1px solid transparent; border-radius: 8px; font: inherit; font-weight: 600; cursor: pointer; }
.btn:disabled { opacity: .5; cursor: not-allowed; }
.btn-md { padding: 8px 16px; }
.btn-sm { padding: 4px 10px; font-size: 13px; }
.btn-padrao { background: #2563eb; color: white; }
.btn-perigo { background: #dc2626; color: white; }
.btn-contorno { background: white; color: #2563eb; border-color: #2563eb; }
.btn-fantasma { background: transparent; color: #334155; }
.largo { min-width: 160px; }` },
    sol: { jsx: R`import { useState } from "react";

function Botao({ variante = "padrao", tamanho = "md", className = "", children, ...resto }) {
  const classes = ["btn", "btn-" + variante, "btn-" + tamanho, className].filter(Boolean).join(" ");
  return <button className={classes} {...resto}>{children}</button>;
}

export default function App() {
  const [n, setN] = useState(0);
  return (
    <div className="linha">
      <Botao id="salvar">Salvar</Botao>
      <Botao id="excluir" variante="perigo">Excluir</Botao>
      <Botao id="detalhes" variante="contorno" tamanho="sm">Detalhes</Botao>
      <Botao id="indisponivel" className="largo" disabled>Indisponível</Botao>
      <Botao id="contar" variante="fantasma" onClick={() => setN(n + 1)}>Clicado {n}</Botao>
    </div>
  );
}`, css: R`.linha { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.btn { border: 1px solid transparent; border-radius: 8px; font: inherit; font-weight: 600; cursor: pointer; }
.btn:disabled { opacity: .5; cursor: not-allowed; }
.btn-md { padding: 8px 16px; }
.btn-sm { padding: 4px 10px; font-size: 13px; }
.btn-padrao { background: #2563eb; color: white; }
.btn-perigo { background: #dc2626; color: white; }
.btn-contorno { background: white; color: #2563eb; border-color: #2563eb; }
.btn-fantasma { background: transparent; color: #334155; }
.largo { min-width: 160px; }` },
    dica: R`‹function Botao({ variante = "padrao", tamanho = "md", className = "", children, ...resto })›. Monte as classes com um array: ‹["btn", "btn-" + variante, "btn-" + tamanho, className].filter(Boolean).join(" ")› e espalhe ‹{...resto}› no ‹<button>›.`,
    testes: [
      { d: "repassa o id (…resto)", f: R`return !!t.$("button#salvar") || "Não achei button#salvar: repasse as outras props com {...resto}"` },
      { d: "variante e tamanho padrão", f: R`const b = t.$("#salvar"); if (!b) return "Sem #salvar"; const c = b.classList; return (c.contains("btn") && c.contains("btn-padrao") && c.contains("btn-md")) || "#salvar deveria ter 'btn btn-padrao btn-md', tem '" + b.className + "'"` },
      { d: "variante e tamanho informados", f: R`const e = t.$("#excluir"), d = t.$("#detalhes"); if (!e || !d) return "Faltam #excluir ou #detalhes"; if (!e.classList.contains("btn-perigo")) return "#excluir deveria ter btn-perigo"; return (d.classList.contains("btn-contorno") && d.classList.contains("btn-sm") && !d.classList.contains("btn-md")) || "#detalhes deveria ter btn-contorno e btn-sm (e não btn-md), tem '" + d.className + "'"` },
      { d: "className extra e disabled", f: R`const b = t.$("#indisponivel"); if (!b) return "Sem #indisponivel"; if (!b.classList.contains("largo") || !b.classList.contains("btn")) return "A className extra (largo) deve se somar às classes do componente"; return b.disabled || "O disabled deveria chegar ao <button>"` },
      { d: "onClick repassado", f: R`const b = t.$("#contar"); if (!b) return "Sem #contar"; await t.click("#contar"); await t.click("#contar"); return t.text("#contar") === "Clicado 2" || "O onClick deveria funcionar: esperava 'Clicado 2', achei '" + t.text("#contar") + "'"` }
    ]
  },
  quiz: [
    { p: "O que caracteriza o shadcn/ui?", o: ["É um pacote npm fechado que você atualiza como qualquer dependência", "É um framework que substitui o React", "Os componentes são copiados para dentro do seu projeto, e o código passa a ser seu", "É um tema pronto do Tailwind, aplicado só com classes"], c: 2, exp: "O CLI do shadcn copia o código do componente (Radix + Tailwind) para a sua pasta de componentes. Você edita à vontade." },
    { p: "O que uma biblioteca **headless** como Radix ou Base UI entrega?", o: ["Só o visual, sem comportamento", "Comportamento e acessibilidade (teclado, foco, ARIA), deixando o visual com você", "Um servidor sem interface", "Componentes prontos com visual fixo, que não aceitam estilo"], c: 1, exp: "Headless = sem visual. A parte difícil (interação e acessibilidade) vem pronta; a aparência é sua." },
    { p: "Por que um componente ‹Botao› deve repassar ‹...props› para o ‹<button>›?", o: ["Para aceitar tudo que um botão nativo aceita (disabled, type, onClick, aria-*), sem precisar prever cada prop", "Para ficar mais rápido", "Porque o React exige", "Para o botão herdar o estilo do componente pai"], c: 0, exp: "Repassar o resto faz o componente se comportar como o elemento nativo e evita reinventar cada atributo." }
  ],
  pc: [
    "Num projeto Vite + React + Tailwind v4 (ou Next.js), rode ‹pnpm dlx shadcn@latest init› e siga as perguntas.",
    "Adicione componentes: ‹pnpm dlx shadcn@latest add button dialog›. Abra ‹components/ui/button.tsx› e leia o código.",
    "Use ‹<Dialog>› para uma confirmação de exclusão. Teste só com o teclado: Tab até o botão, Enter abre, Tab circula dentro do modal, Esc fecha e o foco volta para o botão."
  ],
  links: [
    { t: "ui.shadcn.com: Introduction", u: "https://ui.shadcn.com/docs" },
    { t: "Radix Primitives", u: "https://www.radix-ui.com/primitives" },
    { t: "Base UI", u: "https://base-ui.com/" },
    { t: "React Aria", u: "https://react-spectrum.adobe.com/react-aria/" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ui-4",
  t: "Acessibilidade de componentes: teclado, foco e ARIA",
  min: 50,
  zona: "html",
  body: R`
## Acessível não é extra

Acessibilidade é fazer a interface funcionar para quem usa **teclado**, **leitor de tela** (NVDA, VoiceOver), **ampliação**, **comandos de voz**, ou simplesmente para quem está com o braço engessado, no sol forte ou num celular velho. Em vários países (e em sites públicos no Brasil, pela LBI) é também obrigação legal. E quase tudo que ajuda acessibilidade ajuda testes automatizados, SEO e usabilidade em geral.

## Regra 1: use o elemento certo

O erro número um dos componentes caseiros:

~~~jsx | errado
<div className="botao" onClick={salvar}>Salvar</div>
~~~

Parece um botão, mas: não recebe foco com Tab, não responde a Enter nem Espaço, e o leitor de tela anuncia "Salvar" como texto comum. Para "consertar" seria preciso ‹role="button"›, ‹tabIndex={0}› e um ‹onKeyDown› tratando Enter e Espaço. Ou simplesmente:

~~~jsx | certo
<button type="button" onClick={salvar}>Salvar</button>
~~~

- **Ação na página** (abrir, salvar, alternar): ‹<button>›.
- **Navegação para outro endereço**: ‹<a href>›.
- Campos com ‹<label>›, listas com ‹<ul>›, títulos em ordem (‹h1›, ‹h2›...), regiões com ‹<nav>›, ‹<main>›, ‹<header>›.

>⏳ Na era do jQuery era comum ‹<a href="#" onclick="...">› para tudo, e ‹<div>› clicável com ‹cursor: pointer›. Com SPAs e componentes caseiros, o problema piorou: interfaces inteiras impossíveis de usar sem mouse. Hoje existem **linters** (eslint-plugin-jsx-a11y), testes com **Testing Library** (que busca elementos pelo papel acessível, como ‹getByRole("button")›) e bibliotecas headless que tornaram o certo também o mais fácil.

## Regra 2: foco visível e ordem lógica

Quem navega com teclado precisa **ver** onde está o foco. Nunca faça ‹outline: none› sem pôr outra coisa no lugar. Use ‹:focus-visible›, que mostra o anel só para quem está no teclado:

~~~css
button:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }
~~~

A ordem do Tab segue a ordem do HTML. Evite ‹tabIndex› positivo (1, 2, 3...): ele bagunça a ordem. Só use ‹tabIndex={0}› (entra na ordem natural) e ‹tabIndex={-1}› (focável por código, mas fora do Tab).

## Regra 3: teclado em componentes compostos

Componentes como **abas**, **menus**, **listas de opções** e **grupos de rádio** seguem padrões descritos no **ARIA Authoring Practices Guide (APG)**. A ideia geral:

- **Tab** entra e sai do componente como **um único ponto de parada**;
- **setas** movem entre os itens dentro dele;
- **Home/End** vão para o primeiro/último; **Esc** fecha menus e modais.

A técnica para "um único ponto de parada" chama-se **roving tabindex**: o item ativo tem ‹tabIndex={0}›, os outros ‹tabIndex={-1}›, e as setas movem o foco (com ‹ref.focus()›) e trocam quem tem o 0.

Para **modais**: ao abrir, o foco vai para dentro; Tab circula só dentro dele; Esc fecha; ao fechar, o foco **volta** para o botão que abriu. O elemento nativo ‹<dialog>› com ‹showModal()› já faz boa parte disso.

## Regra 4: ARIA só quando o HTML não basta

**ARIA** são atributos que informam às tecnologias assistivas o **papel** (‹role›), o **estado** (‹aria-expanded›, ‹aria-selected›, ‹aria-pressed›, ‹aria-invalid›) e as **relações** (‹aria-controls›, ‹aria-labelledby›, ‹aria-describedby›) de um elemento. A primeira regra do ARIA: **se existe um elemento HTML nativo que faz isso, use-o**. ARIA não adiciona comportamento: ‹role="button"› não faz a div responder ao Enter. E ARIA errado é pior que nenhum.

~~~live react | acordeão acessível: botão + aria-expanded + aria-controls
import { useState } from "react";

const PERGUNTAS = [
  { id: "prazo", p: "Qual o prazo de entrega?", r: "De 3 a 7 dias úteis." },
  { id: "troca", p: "Posso trocar o produto?", r: "Sim, em até 30 dias." },
];

export default function App() {
  const [aberta, setAberta] = useState(null);
  return (
    <div>
      {PERGUNTAS.map(q => {
        const aberto = aberta === q.id;
        return (
          <div key={q.id}>
            <h3 style={{ margin: "6px 0" }}>
              <button
                aria-expanded={aberto}
                aria-controls={"resp-" + q.id}
                onClick={() => setAberta(aberto ? null : q.id)}
                style={{ width: "100%", textAlign: "left", padding: 8 }}
              >
                {aberto ? "▾ " : "▸ "}{q.p}
              </button>
            </h3>
            <div id={"resp-" + q.id} hidden={!aberto} style={{ padding: "0 8px" }}>{q.r}</div>
          </div>
        );
      })}
    </div>
  );
}
~~~

Repare: o cabeçalho é um ‹<button>› de verdade (Tab e Enter funcionam de graça), ‹aria-expanded› diz se está aberto, ‹aria-controls› liga o botão ao painel.

## Regra 5: contraste e não depender só de cor

- Texto normal precisa de contraste de pelo menos **4,5:1** com o fundo (WCAG AA); texto grande, 3:1. Cinza-claro sobre branco é o clássico reprovado. O DevTools do Chrome mostra o contraste ao inspecionar a cor.
- Não comunique informação **só** pela cor: campo com erro tem borda vermelha **e** mensagem; status tem cor **e** texto ou ícone.
- Respeite ‹prefers-reduced-motion› para quem passa mal com animação.

>💡 Teste rápido que pega metade dos problemas: desconecte o mouse e tente usar sua tela só com Tab, Shift+Tab, Enter, Espaço, setas e Esc. Depois rode o **Lighthouse** (aba Acessibilidade) ou a extensão **axe DevTools**.
`,
  lab: {
    tipo: "react",
    enun: R`Transforme as abas em um componente **acessível** seguindo o padrão *Tabs* do APG.

1. Um contêiner ‹role="tablist"› com ‹aria-label="Configurações"›.
2. Cada aba é um ‹<button role="tab">› com ‹id="tab-ID"›, ‹aria-selected› (true/false) e ‹aria-controls="painel-ID"›.
3. **Roving tabindex**: a aba selecionada tem ‹tabIndex={0}›, as outras ‹tabIndex={-1}›.
4. O painel visível é ‹<div role="tabpanel" id="painel-ID" aria-labelledby="tab-ID">› com o conteúdo da aba selecionada.
5. Clique seleciona a aba.
6. Teclado (no tablist): **ArrowRight** vai para a próxima (da última volta à primeira), **ArrowLeft** para a anterior (da primeira vai à última), **Home** para a primeira, **End** para a última. A aba nova fica selecionada **e recebe o foco** (‹ref.focus()›).`,
    arquivos: { jsx: R`import { useState, useRef } from "react";

const ABAS = [
  { id: "perfil", rotulo: "Perfil", conteudo: "Nome, foto e biografia." },
  { id: "seguranca", rotulo: "Segurança", conteudo: "Senha e verificação em duas etapas." },
  { id: "avisos", rotulo: "Avisos", conteudo: "E-mails e notificações." },
];

export default function App() {
  const [ativa, setAtiva] = useState(0);
  // TODO: refs para focar as abas e tratamento de teclado

  return (
    <div>
      <div className="abas">
        {ABAS.map((a, i) => (
          <div key={a.id} className={i === ativa ? "aba ativa" : "aba"} onClick={() => setAtiva(i)}>
            {a.rotulo}
          </div>
        ))}
      </div>
      <div className="painel">{ABAS[ativa].conteudo}</div>
    </div>
  );
}` },
    sol: { jsx: R`import { useState, useRef } from "react";

const ABAS = [
  { id: "perfil", rotulo: "Perfil", conteudo: "Nome, foto e biografia." },
  { id: "seguranca", rotulo: "Segurança", conteudo: "Senha e verificação em duas etapas." },
  { id: "avisos", rotulo: "Avisos", conteudo: "E-mails e notificações." },
];

export default function App() {
  const [ativa, setAtiva] = useState(0);
  const refs = useRef([]);

  function selecionar(i) {
    setAtiva(i);
    if (refs.current[i]) refs.current[i].focus();
  }

  function teclado(e) {
    const n = ABAS.length;
    let novo = null;
    if (e.key === "ArrowRight") novo = (ativa + 1) % n;
    else if (e.key === "ArrowLeft") novo = (ativa - 1 + n) % n;
    else if (e.key === "Home") novo = 0;
    else if (e.key === "End") novo = n - 1;
    if (novo === null) return;
    e.preventDefault();
    selecionar(novo);
  }

  const aba = ABAS[ativa];
  return (
    <div>
      <div role="tablist" aria-label="Configurações" onKeyDown={teclado}>
        {ABAS.map((a, i) => (
          <button
            key={a.id}
            ref={el => { refs.current[i] = el; }}
            role="tab"
            id={"tab-" + a.id}
            aria-selected={i === ativa}
            aria-controls={"painel-" + a.id}
            tabIndex={i === ativa ? 0 : -1}
            onClick={() => setAtiva(i)}
          >
            {a.rotulo}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={"painel-" + aba.id} aria-labelledby={"tab-" + aba.id} tabIndex={0}>
        {aba.conteudo}
      </div>
    </div>
  );
}` },
    dica: R`Guarde as abas num ‹useRef([])› com ‹ref={el => { refs.current[i] = el; }}›. No ‹onKeyDown› do tablist calcule o novo índice: próxima ‹(ativa + 1) % n›, anterior ‹(ativa - 1 + n) % n›; depois ‹setAtiva(novo)› e ‹refs.current[novo].focus()›.`,
    testes: [
      { d: "tablist com 3 tabs e a primeira selecionada", f: R`const tl = t.$("[role=tablist]"); if (!tl) return "Falta o contêiner role=\"tablist\""; if (tl.getAttribute("aria-label") !== "Configurações") return "O tablist precisa de aria-label=\"Configurações\""; const tabs = t.$$("[role=tab]"); if (tabs.length !== 3) return "Esperava 3 elementos role=\"tab\", achei " + tabs.length; if (tabs.some(b => b.tagName !== "BUTTON")) return "Use <button> para as abas"; const sel = tabs.map(b => b.getAttribute("aria-selected")); return sel.join() === "true,false,false" || "aria-selected deveria ser true,false,false; está " + sel.join()` },
      { d: "roving tabindex e painel ligado à aba", f: R`const ti = t.$$("[role=tab]").map(b => b.getAttribute("tabindex")); if (ti.join() !== "0,-1,-1") return "tabIndex deveria ser 0,-1,-1; está " + ti.join(); const p = t.$("[role=tabpanel]"); if (!p) return "Falta o painel role=\"tabpanel\""; const tab = t.$("[role=tab]"); if (tab.getAttribute("aria-controls") !== p.id) return "aria-controls da aba deveria apontar para o id do painel (" + p.id + ")"; if (p.getAttribute("aria-labelledby") !== tab.id) return "O painel precisa de aria-labelledby com o id da aba"; return /Nome, foto/.test(p.textContent) || "O painel deveria mostrar o conteúdo da aba Perfil"` },
      { d: "clique seleciona", f: R`await t.click(t.$$("[role=tab]")[1]); const tabs = t.$$("[role=tab]"); if (tabs[1].getAttribute("aria-selected") !== "true" || tabs[0].getAttribute("aria-selected") !== "false") return "Depois de clicar em Segurança, ela deveria ficar aria-selected=true (e Perfil false)"; const p = t.$("[role=tabpanel]"); return (/Senha/.test(p.textContent) && p.getAttribute("aria-labelledby") === "tab-seguranca" && tabs[1].getAttribute("tabindex") === "0") || "O painel e o tabIndex deveriam acompanhar a aba Segurança"` },
      { d: "setas mudam a aba e movem o foco (com volta)", f: R`const focadas = []; t.$$("[role=tab]").forEach(b => { b.addEventListener("focus", () => focadas.push(b.id)); const o = b.focus; b.focus = function () { focadas.push(b.id); return o.apply(this, arguments); }; }); const tecla = async k => { const at = t.$("[role=tab][aria-selected=true]"); at.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })); await t.wait(80); return t.$("[role=tab][aria-selected=true]").id; }; let id = await tecla("ArrowRight"); if (id !== "tab-avisos") return "ArrowRight a partir de Segurança deveria ir para Avisos (foi para " + id + ")"; if (!focadas.includes("tab-avisos")) return "A aba nova deveria receber o foco (ref.focus())"; id = await tecla("ArrowRight"); if (id !== "tab-perfil") return "ArrowRight na última deveria voltar à primeira"; id = await tecla("ArrowLeft"); return id === "tab-avisos" || "ArrowLeft na primeira deveria ir para a última"` },
      { d: "Home e End", f: R`const tecla = async k => { const at = t.$("[role=tab][aria-selected=true]"); at.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })); await t.wait(80); return t.$("[role=tab][aria-selected=true]").id; }; const a = await tecla("Home"); const b = await tecla("End"); return (a === "tab-perfil" && b === "tab-avisos") || "Home deveria ir para Perfil e End para Avisos"` }
    ]
  },
  quiz: [
    { p: "Por que ‹<div onClick>› é um botão ruim?", o: ["Porque não recebe foco com Tab, não responde a Enter/Espaço e não é anunciado como botão", "Porque div não aceita onClick", "Porque é mais lento", "Porque a div não pode ter texto dentro"], c: 0, exp: "O <button> nativo traz foco, teclado e semântica de graça. A div exige recriar tudo isso à mão." },
    { p: "O que é **roving tabindex**?", o: ["Remover o foco de todos os elementos", "Usar tabIndex 1, 2, 3 para definir a ordem", "Trocar o foco sozinho a cada poucos segundos", "Deixar só o item ativo de um grupo com tabIndex 0 (os outros -1) e mover o foco entre eles com as setas"], c: 3, exp: "Assim o grupo vira uma única parada no Tab, e as setas navegam dentro dele, como em abas e menus nativos." },
    { p: "Qual é a primeira regra do ARIA?", o: ["Colocar role em todos os elementos", "Se existe um elemento HTML nativo com a semântica e o comportamento que você precisa, use-o em vez de ARIA", "Usar aria-label em tudo", "Usar role=\"presentation\" nos elementos interativos"], c: 1, exp: "ARIA só descreve, não adiciona comportamento. HTML nativo bem usado resolve a maior parte, e ARIA errado atrapalha." }
  ],
  links: [
    { t: "WAI-ARIA APG: Tabs Pattern", u: "https://www.w3.org/WAI/ARIA/apg/patterns/tabs/" },
    { t: "WAI-ARIA APG: Dialog (Modal) Pattern", u: "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/" },
    { t: "MDN: ARIA", u: "https://developer.mozilla.org/pt-BR/docs/Web/Accessibility/ARIA" },
    { t: "react.dev: Accessibility (ref e foco)", u: "https://react.dev/learn/manipulating-the-dom-with-refs" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ui-5",
  t: "Ícones, imagens e modo escuro",
  min: 40,
  body: R`
## Ícones: SVG, e não fonte

Ícones hoje são **SVG**: vetores que ficam nítidos em qualquer tela, podem ser coloridos com CSS e têm tamanho mínimo. Escritos direto no HTML (SVG inline), herdam a cor do texto se usarem ‹currentColor›:

~~~live web | o mesmo ícone em três cores, via CSS
<style>
  .icone { width: 24px; height: 24px; vertical-align: middle; }
  .azul { color: #2563eb; } .verde { color: #15803d; } .cinza { color: #64748b; }
  button { display: inline-flex; gap: 6px; align-items: center; padding: 6px 12px; margin: 4px; }
</style>
<p class="azul">
  <svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
  Buscar
</p>
<p class="verde">
  <svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
  Concluído
</p>
<button class="cinza" aria-label="Fechar">
  <svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
</button>
~~~

Duas regras de acessibilidade para ícones:

1. **Ícone decorativo** (ao lado de um texto que já diz tudo): ‹aria-hidden="true"› no SVG, para o leitor de tela não ler lixo.
2. **Botão só com ícone** (sem texto visível): o botão precisa de um nome, com ‹aria-label="Fechar"› (ou um texto escondido visualmente).

>⏳ Por volta de 2013-2018 a moda eram **fontes de ícones** (Font Awesome, Glyphicons do Bootstrap 3): ‹<i class="fa fa-search">›. Funcionava, mas carregava a fonte inteira (centenas de ícones) por causa de cinco, falhava quando a fonte não carregava (aparecia um quadradinho) e confundia leitores de tela. Antes disso, eram **sprites** PNG com ‹background-position›. Hoje, SVG.

Em React, a biblioteca mais usada é a **Lucide** (‹lucide-react›), que é o padrão do shadcn/ui. Cada ícone é um componente, e o build inclui **só os que você importa**:

~~~tsx | lucide-react
import { Search, Trash2 } from "lucide-react";

<button className="inline-flex items-center gap-2">
  <Search className="size-4" aria-hidden="true" /> Buscar
</button>
<button aria-label="Excluir item">
  <Trash2 className="size-4" aria-hidden="true" />
</button>
~~~

## Imagens que não atrapalham

- **‹alt› sempre**: descreve a imagem para quem não a vê. Imagem puramente decorativa: ‹alt=""› (vazio, não ausente).
- **‹width› e ‹height›**: informe as dimensões para o navegador reservar o espaço e a página não "pular" quando a imagem chega (isso afeta a métrica CLS).
- **‹loading="lazy"›** nas imagens fora da primeira dobra: só baixam quando o usuário rola perto delas.
- **Formatos modernos**: **AVIF** e **WebP** são bem menores que JPEG/PNG com a mesma qualidade.
- **Tamanhos responsivos**: ‹srcset› e ‹sizes› deixam o navegador escolher o arquivo certo para a tela.

~~~html | imagem responsiva moderna
<img
  src="/fotos/cafe-800.avif"
  srcset="/fotos/cafe-400.avif 400w, /fotos/cafe-800.avif 800w, /fotos/cafe-1600.avif 1600w"
  sizes="(min-width: 768px) 50vw, 100vw"
  width="800" height="600"
  alt="Xícara de café sobre uma mesa de madeira"
  loading="lazy"
/>
~~~

>💡 No Next.js, o componente ‹<Image>› (módulo 9) faz quase tudo isso sozinho: gera os tamanhos, converte o formato, exige ‹alt› e as dimensões.

## Modo escuro

Há dois jeitos de decidir o tema, e os bons sites combinam os dois: **seguir o sistema** (o que a pessoa configurou no celular ou no Windows) e **deixar escolher** com um botão.

Seguir o sistema é só CSS, com a media query ‹prefers-color-scheme›. E a propriedade ‹color-scheme› avisa o navegador para ajustar as barras de rolagem e os campos nativos:

~~~css
:root { color-scheme: light dark; --fundo: #ffffff; --texto: #0f172a; }
@media (prefers-color-scheme: dark) {
  :root { --fundo: #0f172a; --texto: #e2e8f0; }
}
body { background: var(--fundo); color: var(--texto); }
/* CSS moderno também tem light-dark(): color: light-dark(#0f172a, #e2e8f0); */
~~~

Para ter **botão**, o padrão é colocar uma classe (‹dark›) ou atributo no ‹<html>› e deixar o CSS reagir. No Tailwind v4, a variante ‹dark:› segue o sistema por padrão; para controlar por classe, você declara uma variante customizada:

~~~css | Tailwind v4: modo escuro por classe
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
/* agora <html class="dark"> ativa todas as classes dark:bg-slate-900, dark:text-white... */
~~~

Em React, a classe no ‹<html>› é um **sistema externo** (fora da árvore do React), então sincronizá-la é um caso legítimo de ‹useEffect›:

~~~jsx
const [escuro, setEscuro] = useState(() => matchMedia("(prefers-color-scheme: dark)").matches);
useEffect(() => {
  document.documentElement.classList.toggle("dark", escuro);
  localStorage.setItem("tema", escuro ? "escuro" : "claro"); // lembra a escolha
}, [escuro]);
~~~

>! Para o site não "piscar" claro antes de ficar escuro, a classe precisa ser aplicada **antes** de o React carregar: normalmente com um pequeno script inline no ‹<head>› que lê o ‹localStorage›. No Next.js, a biblioteca **next-themes** faz isso para você.

No modo escuro, não basta inverter: use fundos cinza-azulados escuros (não preto puro), diminua a saturação das cores fortes e confira o **contraste** de novo, porque ele muda.
`,
  lab: {
    tipo: "react",
    enun: R`Faça um botão de **modo escuro** acessível, só com ícone.

- ‹<button id="tema">› sem texto visível, contendo um ‹<svg>› com ‹aria-hidden="true"› (pode usar os SVGs de sol e lua já prontos).
- O botão tem ‹aria-label› **Ativar modo escuro** quando o tema está claro, e **Ativar modo claro** quando está escuro.
- O botão tem ‹aria-pressed› ‹true› quando o modo escuro está ligado (‹false› quando não).
- Clicar alterna a classe ‹dark› no ‹<html>› (‹document.documentElement›), sincronizada por um ‹useEffect›. O CSS já pinta ‹html.dark body› de escuro.
- O tema começa **claro**.`,
    arquivos: { jsx: R`import { useState, useEffect } from "react";

function Sol() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function Lua() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

export default function App() {
  // TODO: estado escuro, efeito na classe do <html>, aria-label e aria-pressed
  return (
    <div>
      <h1>Minha página</h1>
      <button id="tema">Tema</button>
    </div>
  );
}`, css: R`body { transition: background .2s, color .2s; }
html.dark body { background: #0f172a; color: #e2e8f0; }
#tema { display: inline-grid; place-items: center; width: 40px; height: 40px; border-radius: 999px; border: 1px solid #94a3b8; background: transparent; color: inherit; cursor: pointer; }
#tema:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }` },
    sol: { jsx: R`import { useState, useEffect } from "react";

function Sol() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function Lua() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

export default function App() {
  const [escuro, setEscuro] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", escuro);
  }, [escuro]);

  return (
    <div>
      <h1>Minha página</h1>
      <button
        id="tema"
        aria-label={escuro ? "Ativar modo claro" : "Ativar modo escuro"}
        aria-pressed={escuro}
        onClick={() => setEscuro(e => !e)}
      >
        {escuro ? <Sol /> : <Lua />}
      </button>
    </div>
  );
}`, css: R`body { transition: background .2s, color .2s; }
html.dark body { background: #0f172a; color: #e2e8f0; }
#tema { display: inline-grid; place-items: center; width: 40px; height: 40px; border-radius: 999px; border: 1px solid #94a3b8; background: transparent; color: inherit; cursor: pointer; }
#tema:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }` },
    dica: R`‹const [escuro, setEscuro] = useState(false);› e ‹useEffect(() => { document.documentElement.classList.toggle("dark", escuro); }, [escuro]);›. No botão: ‹aria-label={escuro ? "Ativar modo claro" : "Ativar modo escuro"}› e ‹aria-pressed={escuro}›.`,
    testes: [
      { d: "botão só com ícone e nome acessível", f: R`const b = t.$("#tema"); const svg = b.querySelector("svg"); if (!svg) return "Coloque um <svg> dentro do botão"; if (svg.getAttribute("aria-hidden") !== "true") return "O svg deve ter aria-hidden=\"true\""; if (b.textContent.trim() !== "") return "O botão não deve ter texto visível (só o ícone); o nome vem do aria-label"; return b.getAttribute("aria-label") === "Ativar modo escuro" || "No tema claro, aria-label deveria ser 'Ativar modo escuro'"` },
      { d: "começa claro, com aria-pressed false", f: R`if (document.documentElement.classList.contains("dark")) return "O tema deve começar claro (sem a classe dark)"; return t.$("#tema").getAttribute("aria-pressed") === "false" || "aria-pressed deveria ser 'false' no início"` },
      { d: "clicar liga o modo escuro", f: R`await t.click("#tema"); await t.wait(50); if (!document.documentElement.classList.contains("dark")) return "Depois do clique, o <html> deveria ter a classe dark"; const b = t.$("#tema"); if (b.getAttribute("aria-pressed") !== "true") return "aria-pressed deveria virar 'true'"; return b.getAttribute("aria-label") === "Ativar modo claro" || "No escuro, aria-label deveria ser 'Ativar modo claro'"` },
      { d: "clicar de novo volta ao claro", f: R`await t.click("#tema"); await t.wait(50); return (!document.documentElement.classList.contains("dark") && t.$("#tema").getAttribute("aria-pressed") === "false") || "O segundo clique deveria remover a classe dark e voltar aria-pressed para false"` }
    ]
  },
  quiz: [
    { p: "Um botão tem só um ícone SVG de lixeira. O que ele precisa para ser acessível?", o: ["Um nome acessível, como aria-label=\"Excluir\", e o SVG com aria-hidden=\"true\"", "Nada, o ícone já explica", "Um title no SVG e cursor:pointer", "Um ‹alt=\"lixeira\"› no ‹<button>›"], c: 0, exp: "Sem texto, o leitor de tela anunciaria só 'botão'. O aria-label dá o nome; o aria-hidden evita ler o desenho." },
    { p: "Por que informar ‹width› e ‹height› em ‹<img>›?", o: ["Para a imagem baixar mais rápido", "É obrigatório no HTML5", "Para o navegador reservar o espaço e o layout não pular quando a imagem carregar", "Para o leitor de tela anunciar o tamanho da imagem"], c: 2, exp: "Com as dimensões, o navegador calcula a proporção antes do download e evita mudanças de layout (CLS)." },
    { p: "Como o CSS descobre que o sistema do usuário está no modo escuro?", o: ["Lendo um cookie", "Não é possível", "Com a media query prefers-color-scheme: dark", "Com a media query prefers-contrast: more"], c: 2, exp: "‹@media (prefers-color-scheme: dark)› reflete a preferência do sistema operacional. Um botão de tema complementa isso com uma classe no html." }
  ],
  links: [
    { t: "Lucide: ícones", u: "https://lucide.dev/" },
    { t: "tailwindcss.com: Dark mode", u: "https://tailwindcss.com/docs/dark-mode" },
    { t: "MDN: prefers-color-scheme", u: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/@media/prefers-color-scheme" },
    { t: "MDN: Imagens responsivas", u: "https://developer.mozilla.org/pt-BR/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ui-6",
  t: "Formulários bonitos e acessíveis",
  min: 45,
  body: R`
## O formulário é onde o usuário desiste

Cadastro, checkout, busca, login: é nos formulários que as pessoas mais erram, se frustram e abandonam. Um formulário bom é **claro** (o que preencher), **tolerante** (aceita formatos variados), **avisa bem** (o que deu errado e como corrigir) e funciona com **teclado e leitor de tela**.

## O básico que resolve 80%

- **Todo campo tem ‹<label>› visível**, ligado ao campo (‹htmlFor› = ‹id› no React). Clicar no rótulo foca o campo, e o leitor de tela anuncia o nome. **Placeholder não é rótulo**: some quando a pessoa digita e costuma ter contraste baixo.
- **O tipo certo**: ‹type="email"›, ‹"tel"›, ‹"number"›, ‹"date"›, ‹"password"›. No celular, isso troca o teclado.
- **‹autocomplete›**: ‹autoComplete="email"›, ‹"name"›, ‹"new-password"›, ‹"postal-code"›. O navegador preenche sozinho, e gerenciadores de senha funcionam.
- **Dicas antes do erro**: "mínimo de 8 caracteres" escrito abaixo do campo, **antes** de a pessoa errar.
- **Botão de enviar** claro: ‹type="submit"› com um verbo ("Criar conta", não "OK").

>⏳ Em 2005 a validação era um ‹alert("Preencha o campo e-mail!")› no ‹onsubmit›, ou o servidor devolvendo a página inteira com um texto vermelho no topo e os campos **apagados**. Depois veio o plugin jQuery Validate. Hoje juntamos validação nativa, mensagens ao lado de cada campo, ARIA e, no servidor, a **mesma** validação (com Zod, módulo 10), porque validação no cliente é conforto, não segurança.

## Mensagens de erro acessíveis

Uma mensagem de erro precisa ser **vista** e **ouvida**. A receita:

1. ‹aria-invalid="true"› no campo com erro (o leitor anuncia "inválido", e você pode estilizar com ‹[aria-invalid="true"]›);
2. a mensagem num elemento com ‹id›, ligada ao campo por ‹aria-describedby› (o leitor lê a mensagem ao focar o campo). ‹aria-describedby› aceita **vários ids** separados por espaço: dica + erro;
3. ao enviar com erros, **mova o foco para o primeiro campo inválido**;
4. erro com **texto**, não só borda vermelha;
5. mensagem de sucesso num elemento com ‹role="status"› (é anunciada sem roubar o foco).

~~~live react | tente enviar vazio, depois com dados
import { useState } from "react";

export default function App() {
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState(false);

  function enviar(e) {
    e.preventDefault();
    if (nome.trim().length < 2) { setErro("Digite seu nome completo."); setOk(false); return; }
    setErro(""); setOk(true);
  }

  return (
    <form onSubmit={enviar} noValidate style={{ display: "grid", gap: 6, maxWidth: 320 }}>
      <label htmlFor="nome" style={{ fontWeight: 600 }}>Nome</label>
      <input
        id="nome"
        value={nome}
        onChange={e => setNome(e.target.value)}
        autoComplete="name"
        aria-invalid={erro ? "true" : "false"}
        aria-describedby={erro ? "nome-erro" : undefined}
        style={{ padding: 8, borderRadius: 6, border: "2px solid " + (erro ? "#b3261e" : "#94a3b8") }}
      />
      {erro && <p id="nome-erro" style={{ color: "#b3261e", margin: 0 }}>{erro}</p>}
      <button type="submit" style={{ padding: 8 }}>Continuar</button>
      {ok && <p role="status" style={{ color: "#15803d" }}>Tudo certo, {nome}!</p>}
    </form>
  );
}
~~~

## Quando validar

- **Ao enviar**: sempre.
- **Ao sair do campo** (‹onBlur›): bom para formatos (e-mail, CPF), depois que a pessoa terminou de digitar.
- **Enquanto digita**: só para *remover* um erro que já apareceu, ou para coisas como força da senha. Gritar "e-mail inválido" na primeira letra é irritante.

## Visual: estados claros

Um campo tem vários estados, e todos precisam ser distinguíveis: normal, **foco** (anel visível), **erro**, **desabilitado**, **somente leitura**. Com Tailwind, as variantes deixam isso direto:

~~~html | campo com Tailwind
<input
  class="w-full rounded-md border border-slate-300 px-3 py-2
         focus-visible:outline-2 focus-visible:outline-blue-600
         aria-[invalid=true]:border-red-600 aria-[invalid=true]:outline-red-600
         disabled:bg-slate-100 disabled:text-slate-500"
/>
~~~

## Bibliotecas

Em formulários grandes, o padrão de mercado é **React Hook Form** + **Zod**: o Zod descreve as regras (o mesmo esquema serve no servidor), e o React Hook Form cuida de estado, erros, foco no primeiro erro e desempenho. O shadcn/ui tem componentes de formulário prontos que já ligam ‹label›, ‹aria-describedby› e ‹aria-invalid› para você. Com Next.js, Server Actions + ‹useActionState› (módulo 7) também são um caminho muito usado.

~~~tsx | React Hook Form + Zod (no seu projeto)
const esquema = z.object({
  email: z.email("Informe um e-mail válido"),
  senha: z.string().min(8, "A senha precisa de pelo menos 8 caracteres"),
});

const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(esquema) });
// <input {...register("email")} aria-invalid={!!errors.email} />
~~~

>💡 Teste seu formulário com o leitor de tela do sistema (Narrador no Windows: Ctrl+Win+Enter; VoiceOver no Mac: Cmd+F5). Preencha errado e ouça o que é anunciado.
`,
  lab: {
    tipo: "react",
    enun: R`Deixe o formulário de cadastro acessível.

1. Ligue cada ‹<label>› ao seu campo com ‹htmlFor› (‹email› e ‹senha›).
2. O campo ‹#senha› tem sempre a dica ‹<p id="senha-dica">Mínimo de 8 caracteres.</p>› ligada por ‹aria-describedby›.
3. Ao enviar (‹#cadastro›), valide: e-mail precisa ter ‹@› (erro: ‹Informe um e-mail válido›); senha precisa de 8+ caracteres (erro: ‹A senha precisa de pelo menos 8 caracteres›).
4. Campo com erro: ‹aria-invalid="true"› e mensagem em ‹<p id="email-erro">› / ‹<p id="senha-erro">›, incluída no ‹aria-describedby› do campo (na senha, junto com a dica: ‹"senha-dica senha-erro"›). Sem erro: ‹aria-invalid="false"› e sem o ‹<p>› de erro.
5. Com erros, **foque o primeiro campo inválido** (use refs).
6. Sem erros, mostre ‹<p role="status" id="sucesso">Conta criada!</p>›.`,
    arquivos: { jsx: R`import { useState, useRef } from "react";

export default function App() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  // TODO: estado de erros, sucesso e refs

  function enviar(e) {
    e.preventDefault();
    // TODO: validar, marcar erros e focar o primeiro inválido
  }

  return (
    <form id="cadastro" onSubmit={enviar} noValidate>
      <label>E-mail</label>
      <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} />

      <label>Senha</label>
      <input id="senha" type="password" value={senha} onChange={e => setSenha(e.target.value)} />

      <button type="submit">Criar conta</button>
    </form>
  );
}`, css: R`form { display: grid; gap: 6px; max-width: 320px; }
label { font-weight: 600; margin-top: 6px; }
input { padding: 8px; border: 2px solid #94a3b8; border-radius: 6px; font: inherit; }
input[aria-invalid="true"] { border-color: #b3261e; }
input:focus-visible { outline: 3px solid #2563eb; outline-offset: 1px; }
[id$="-erro"] { color: #b3261e; margin: 0; }
#senha-dica { color: #475569; margin: 0; font-size: 14px; }
button { margin-top: 10px; padding: 10px; border: 0; border-radius: 6px; background: #2563eb; color: white; font-weight: 600; }` },
    sol: { jsx: R`import { useState, useRef } from "react";

export default function App() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState({});
  const [sucesso, setSucesso] = useState(false);
  const emailRef = useRef(null);
  const senhaRef = useRef(null);

  function enviar(e) {
    e.preventDefault();
    const novos = {};
    if (!email.includes("@")) novos.email = "Informe um e-mail válido";
    if (senha.length < 8) novos.senha = "A senha precisa de pelo menos 8 caracteres";
    setErros(novos);
    setSucesso(Object.keys(novos).length === 0);
    if (novos.email) emailRef.current.focus();
    else if (novos.senha) senhaRef.current.focus();
  }

  return (
    <form id="cadastro" onSubmit={enviar} noValidate>
      <label htmlFor="email">E-mail</label>
      <input
        id="email" ref={emailRef} type="email" autoComplete="email"
        value={email} onChange={e => setEmail(e.target.value)}
        aria-invalid={erros.email ? "true" : "false"}
        aria-describedby={erros.email ? "email-erro" : undefined}
      />
      {erros.email && <p id="email-erro">{erros.email}</p>}

      <label htmlFor="senha">Senha</label>
      <input
        id="senha" ref={senhaRef} type="password" autoComplete="new-password"
        value={senha} onChange={e => setSenha(e.target.value)}
        aria-invalid={erros.senha ? "true" : "false"}
        aria-describedby={erros.senha ? "senha-dica senha-erro" : "senha-dica"}
      />
      <p id="senha-dica">Mínimo de 8 caracteres.</p>
      {erros.senha && <p id="senha-erro">{erros.senha}</p>}

      <button type="submit">Criar conta</button>
      {sucesso && <p role="status" id="sucesso">Conta criada!</p>}
    </form>
  );
}`, css: R`form { display: grid; gap: 6px; max-width: 320px; }
label { font-weight: 600; margin-top: 6px; }
input { padding: 8px; border: 2px solid #94a3b8; border-radius: 6px; font: inherit; }
input[aria-invalid="true"] { border-color: #b3261e; }
input:focus-visible { outline: 3px solid #2563eb; outline-offset: 1px; }
[id$="-erro"] { color: #b3261e; margin: 0; }
#senha-dica { color: #475569; margin: 0; font-size: 14px; }
button { margin-top: 10px; padding: 10px; border: 0; border-radius: 6px; background: #2563eb; color: white; font-weight: 600; }` },
    dica: R`Guarde os erros num objeto (‹{ email: "...", senha: "..." }›). No input: ‹aria-invalid={erros.email ? "true" : "false"}› e ‹aria-describedby={erros.email ? "email-erro" : undefined}›. Para focar: ‹const emailRef = useRef(null)›, ‹ref={emailRef}› e ‹emailRef.current.focus()›.`,
    testes: [
      { d: "labels ligados aos campos e dica da senha", f: R`if (!t.$("label[for=email]") || !t.$("label[for=senha]")) return "Ligue os labels com htmlFor=\"email\" e htmlFor=\"senha\""; if (t.text("#senha-dica") !== "Mínimo de 8 caracteres.") return "Falta <p id=\"senha-dica\">Mínimo de 8 caracteres.</p>"; return (t.$("#senha").getAttribute("aria-describedby") || "").split(/\s+/).includes("senha-dica") || "O campo #senha deve ter aria-describedby incluindo senha-dica"` },
      { d: "enviar vazio marca os dois campos inválidos", f: R`await t.submit("#cadastro"); const e = t.$("#email"), s = t.$("#senha"); if (e.getAttribute("aria-invalid") !== "true" || s.getAttribute("aria-invalid") !== "true") return "Com os campos vazios, os dois devem ter aria-invalid=\"true\""; if (t.text("#email-erro") !== "Informe um e-mail válido") return "Faltou <p id=\"email-erro\">Informe um e-mail válido</p>"; return t.text("#senha-erro") === "A senha precisa de pelo menos 8 caracteres" || "Faltou <p id=\"senha-erro\"> com a mensagem da senha"` },
      { d: "aria-describedby aponta para as mensagens", f: R`const de = (t.$("#email").getAttribute("aria-describedby") || "").split(/\s+/); const ds = (t.$("#senha").getAttribute("aria-describedby") || "").split(/\s+/); if (!de.includes("email-erro")) return "O #email com erro deve ter aria-describedby com email-erro"; return (ds.includes("senha-dica") && ds.includes("senha-erro")) || "O #senha com erro deve ter aria-describedby com senha-dica e senha-erro"` },
      { d: "foca o primeiro campo inválido", f: R`await t.type("#email", "ana@exemplo.com"); const s = t.$("#senha"), e = t.$("#email"); const focados = []; [e, s].forEach(el => { const o = el.focus; el.focus = function () { focados.push(el.id); return o.apply(this, arguments); }; el.addEventListener("focus", () => focados.push(el.id)); }); await t.submit("#cadastro"); if (t.$("#email").getAttribute("aria-invalid") !== "false") return "Com e-mail válido, #email deveria ter aria-invalid=\"false\""; if (t.$("#email-erro")) return "Com e-mail válido, #email-erro deveria sumir"; return (focados[0] === "senha") || "Só a senha está inválida: o foco deveria ir para #senha (focados: " + focados.join(",") + ")"` },
      { d: "tudo válido mostra Conta criada! com role=status", f: R`await t.type("#senha", "segredo123"); await t.submit("#cadastro"); const p = t.$("#sucesso"); if (!p) return "Com tudo válido, mostre <p role=\"status\" id=\"sucesso\">Conta criada!</p>"; if (p.getAttribute("role") !== "status") return "A mensagem de sucesso precisa de role=\"status\""; return (t.text("#sucesso") === "Conta criada!" && t.$("#senha").getAttribute("aria-invalid") === "false" && !t.$("#senha-erro")) || "Sem erros, os campos devem ficar aria-invalid=\"false\" e a mensagem 'Conta criada!'"` }
    ]
  },
  quiz: [
    { p: "Por que o placeholder não substitui o ‹<label>›?", o: ["Porque placeholder não funciona em React", "Porque é mais lento", "Porque some quando a pessoa digita, costuma ter pouco contraste e não é um rótulo confiável para leitores de tela", "Porque o label só funciona dentro de um form"], c: 2, exp: "O label continua visível, é clicável e é o nome acessível do campo. O placeholder serve no máximo como exemplo." },
    { p: "Para que serve ‹aria-describedby› num campo com erro?", o: ["Para ligar o campo à mensagem (e à dica), que o leitor de tela lê ao focar o campo", "Para mudar a cor do campo", "Para validar o campo automaticamente", "Para impedir o envio do formulário"], c: 0, exp: "aria-describedby aponta para um ou mais ids cujo texto descreve o campo. É assim que o erro é ouvido, e não só visto." },
    { p: "A validação feita no navegador garante que dados inválidos não chegam ao banco?", o: ["Sim, sempre", "Só se usar Zod", "Sim, se o campo tiver o atributo pattern", "Não: é conforto para o usuário; o servidor precisa validar de novo"], c: 3, exp: "Qualquer um pode enviar requisições direto ao servidor. A validação no cliente melhora a experiência; a do servidor garante a segurança (módulo 10)." }
  ],
  links: [
    { t: "MDN: aria-describedby", u: "https://developer.mozilla.org/pt-BR/docs/Web/Accessibility/ARIA/Attributes/aria-describedby" },
    { t: "MDN: aria-invalid", u: "https://developer.mozilla.org/pt-BR/docs/Web/Accessibility/ARIA/Attributes/aria-invalid" },
    { t: "W3C WAI: Forms Tutorial", u: "https://www.w3.org/WAI/tutorials/forms/" },
    { t: "React Hook Form", u: "https://react-hook-form.com/" },
    { t: "ui.shadcn.com: Forms", u: "https://ui.shadcn.com/docs/forms" }
  ]
}

  ]
});
}
