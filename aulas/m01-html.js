{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];
M.push({
  id: "html",
  n: 1,
  t: "HTML semântico, formulários e acessibilidade",
  zona: "html",
  fase: 1,
  resumo: "HTML moderno de verdade: estrutura semântica, imagens responsivas, formulários com validação nativa, acessibilidade, elementos nativos como dialog e popover, e metadados para SEO e redes sociais.",
  aulas: [
/* ------------------------------------------------------------------ */
{
  id: "html-1",
  t: "HTML semântico e hierarquia de títulos",
  min: 30,
  body: R`
## Marcação que diz o que o conteúdo é

HTML semântico é escolher a tag pelo **significado** do conteúdo, não pela aparência. Um título é ‹<h2>› porque é um título de seção, não porque você quer letra grande. Um menu é ‹<nav>› porque é navegação, não um ‹<div class="menu">›.

Isso importa por três motivos bem práticos:

1. **Acessibilidade**: leitores de tela anunciam "navegação", "principal", "artigo", "título nível 2" e deixam a pessoa pular direto para essas regiões.
2. **SEO**: buscadores entendem melhor a estrutura e o que é conteúdo principal.
3. **Manutenção**: ‹<footer>› é mais legível que ‹<div class="rodape-wrapper-2">›.

>⏳ Em 2005 o layout era uma ‹<table>› gigante com células de navegação, conteúdo e rodapé, cheia de ‹<td width="180" bgcolor="#eee">›. Depois veio a "div-ite": tudo virou ‹<div>› com classes. O HTML5 (por volta de 2014) trouxe as tags de seção, e hoje usá-las é o básico esperado de qualquer página.

## As tags de estrutura

| Tag | Significado | Observação |
|---|---|---|
| ‹<header>› | cabeçalho da página ou de uma seção | pode haver vários (um por artigo, por exemplo) |
| ‹<nav>› | bloco de navegação principal | não precisa envolver todo link solto, só menus |
| ‹<main>› | o conteúdo principal da página | **um só** por página visível |
| ‹<article>› | conteúdo independente, que faria sentido sozinho | post, notícia, card de produto, comentário |
| ‹<section>› | uma seção temática, normalmente com título | se não tem título, talvez seja só uma ‹div› |
| ‹<aside>› | conteúdo relacionado, mas secundário | barra lateral, "leia também" |
| ‹<footer>› | rodapé da página ou de uma seção | autoria, direitos, links secundários |
| ‹<div>› | sem significado | para agrupar só por estilo, ainda é a escolha certa |

~~~html | estrutura típica de uma página em 2026
<body>
  <header>
    <a href="/">Loja do Zé</a>
    <nav aria-label="Principal">
      <a href="/produtos">Produtos</a>
      <a href="/contato">Contato</a>
    </nav>
  </header>

  <main>
    <h1>Cadeiras de escritório</h1>
    <article>
      <h2>Cadeira Ergo 3000</h2>
      <p>Encosto ajustável, apoio lombar.</p>
    </article>
  </main>

  <footer>© 2026 Loja do Zé</footer>
</body>
~~~

## Hierarquia de títulos

Os títulos ‹<h1>› a ‹<h6>› formam o **sumário** da página. Usuários de leitores de tela navegam por eles como você bate o olho num índice. Regras práticas:

- **Um ‹<h1>› por página**, descrevendo o assunto principal.
- **Não pule níveis** descendo: depois de ‹h2› vem ‹h3›, não ‹h4›. Subir pode pular (de ‹h4› voltar para ‹h2›).
- Escolha o nível pela estrutura, e o tamanho visual pelo CSS.

O bloco abaixo monta o "sumário" da própria página a partir dos títulos, como um leitor de tela faria. Experimente trocar um ‹h3› por ‹h4› e veja o aviso.

~~~live web | o sumário que o leitor de tela enxerga
<h1>Guia do café</h1>
<h2>Métodos</h2>
<h3>Coado</h3>
<h3>Prensa francesa</h3>
<h2>Grãos</h2>
<h3>Arábica</h3>
<script>
  let anterior = 0;
  for (const h of document.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
    const nivel = Number(h.tagName[1]);
    const aviso = nivel > anterior + 1 ? "  <- pulou nível!" : "";
    console.log("  ".repeat(nivel - 1) + h.tagName + " " + h.textContent + aviso);
    anterior = nivel;
  }
</script>
~~~

## Texto com significado

Dentro do conteúdo, as mesmas ideias valem para trechos menores:

- ‹<strong>› é importância; ‹<em>› é ênfase. ‹<b>› e ‹<i>› ainda existem, mas só para destaque visual sem significado.
- ‹<time datetime="2026-12-08">8 de dezembro</time>› deixa a data legível por máquinas.
- ‹<ul>›/‹<ol>› para listas de verdade, inclusive menus.
- ‹<button>› para ações e ‹<a href>› para navegação. Essa distinção aparece de novo na aula de acessibilidade.
- ‹<figure>› com ‹<figcaption>› para imagens, gráficos ou trechos de código com legenda.

>! Semântica não muda a aparência. Um ‹<article>› sem CSS é idêntico a um ‹<div>›. O ganho é invisível para quem enxerga a tela, e enorme para quem usa teclado, leitor de tela ou para o Google.

>💡 No DevTools do Chrome, a aba **Elements** tem um painel **Accessibility** que mostra a "árvore de acessibilidade": é a versão da página que tecnologias assistivas recebem. Compare uma página com ‹div› e outra com tags semânticas.

## Quando usar section e quando usar div

Use ‹<section>› quando o bloco tem um tema e, normalmente, um título próprio ("Depoimentos", "Perguntas frequentes"). Se você só precisa de uma caixa para aplicar Flexbox ou uma cor de fundo, use ‹<div>›. Não existe pecado em usar ‹div›: o pecado é usar ‹div› onde existe uma tag com significado.
`,
  lab: {
    tipo: "web",
    enun: R`A página abaixo é uma "sopa de divs". Reescreva o HTML com tags semânticas, **mantendo os textos**:

- ‹<header>› contendo um ‹<h1>› com "Blog do Café" e um ‹<nav>› com os três links;
- um único ‹<main>› com os dois posts, cada um num ‹<article>› com o título em ‹<h2>›;
- os subtítulos "Ingredientes" e "Modo de preparo" viram ‹<h3>› (hoje estão como ‹h4›, o que pula um nível);
- o rodapé num ‹<footer>›.

Deve existir **um só** ‹h1› e nenhum salto de nível descendo.`,
    arquivos: {
      html: R`<div class="cabecalho">
  <div class="titulo">Blog do Café</div>
  <div class="menu">
    <a href="#">Início</a> <a href="#">Receitas</a> <a href="#">Contato</a>
  </div>
</div>
<div class="conteudo">
  <div class="post">
    <div class="post-titulo">Café coado perfeito</div>
    <h4>Ingredientes</h4>
    <p>Café moído médio e água a 92 °C.</p>
    <h4>Modo de preparo</h4>
    <p>Escalde o filtro e despeje a água em círculos.</p>
  </div>
  <div class="post">
    <div class="post-titulo">Prensa francesa</div>
    <p>Moagem grossa e quatro minutos de infusão.</p>
  </div>
</div>
<div class="rodape">© 2026 Blog do Café</div>`
    },
    sol: {
      html: R`<header>
  <h1>Blog do Café</h1>
  <nav>
    <a href="#">Início</a> <a href="#">Receitas</a> <a href="#">Contato</a>
  </nav>
</header>
<main>
  <article>
    <h2>Café coado perfeito</h2>
    <h3>Ingredientes</h3>
    <p>Café moído médio e água a 92 °C.</p>
    <h3>Modo de preparo</h3>
    <p>Escalde o filtro e despeje a água em círculos.</p>
  </article>
  <article>
    <h2>Prensa francesa</h2>
    <p>Moagem grossa e quatro minutos de infusão.</p>
  </article>
</main>
<footer>© 2026 Blog do Café</footer>`
    },
    dica: R`Troque as ‹div› uma a uma: ‹.cabecalho› vira ‹header›, ‹.titulo› vira ‹h1›, ‹.menu› vira ‹nav›, ‹.conteudo› vira ‹main›, cada ‹.post› vira ‹article›, ‹.post-titulo› vira ‹h2›, ‹h4› vira ‹h3›, ‹.rodape› vira ‹footer›.`,
    testes: [
      { d: "header com h1 \"Blog do Café\" e nav com 3 links", f: R`const h = t.$("header"); if (!h) return "Falta o <header>"; const h1 = h.querySelector("h1"); if (!h1 || !/blog do caf/i.test(h1.textContent)) return "O <h1> com 'Blog do Café' deve ficar dentro do <header>"; const nav = h.querySelector("nav"); return (nav && nav.querySelectorAll("a").length === 3) || "Coloque os 3 links dentro de um <nav> no <header>"` },
      { d: "um único main com dois article, cada um com h2", f: R`if (t.$$("main").length !== 1) return "Deve haver exatamente um <main>"; const arts = t.$$("main article"); if (arts.length !== 2) return "Esperava 2 <article> dentro do <main>, achei " + arts.length; return arts.every(a => a.querySelector("h2")) || "Cada <article> precisa de um <h2>"` },
      { d: "um só h1 e nenhum nível pulado", f: R`if (t.$$("h1").length !== 1) return "Use exatamente um <h1>"; let ant = 0; for (const h of t.$$("h1,h2,h3,h4,h5,h6")) { const n = Number(h.tagName[1]); if (n > ant + 1) return h.tagName + " '" + h.textContent.trim() + "' pulou um nível"; ant = n; } return true` },
      { d: "rodapé em footer e textos mantidos", f: R`const f = t.$("footer"); if (!f || !/2026/.test(f.textContent)) return "Coloque o texto do rodapé num <footer>"; return (t.$$("h3").length === 2 && /prensa francesa/i.test(t.doc.body.textContent)) || "Mantenha os textos e transforme os dois subtítulos em <h3>"` }
    ]
  },
  quiz: [
    { p: "Quantos ‹<main>› visíveis uma página deve ter?", o: ["Quantos quiser", "Um", "Nenhum, é opcional e obsoleto", "Um por seção da página"], c: 1, exp: "O <main> marca o conteúdo principal; tecnologias assistivas usam-no para pular direto para ele. Deve haver um só visível." },
    { p: "Depois de um ‹<h2>›, qual o próximo nível correto para um subtítulo?", o: ["<h4>, porque é menor", "Outro ‹<h2>› com fonte menor no CSS", "Um ‹<h1>›, para reiniciar a hierarquia", "<h3>"], c: 3, exp: "Descendo, não se pulam níveis. O tamanho visual se ajusta no CSS, não trocando o nível do título." },
    { p: "Quando usar ‹<div>› é a escolha certa?", o: ["Nunca, div é coisa antiga", "Quando você só precisa agrupar para estilo, sem significado próprio", "Sempre que houver texto", "Para marcar a navegação principal do site"], c: 1, exp: "div continua útil como caixa neutra. O problema é usá-la onde existe uma tag com significado (nav, main, button...)." }
  ],
  links: [
    { t: "MDN: elementos HTML", u: "https://developer.mozilla.org/pt-BR/docs/Web/HTML/Element" },
    { t: "MDN: estrutura de documentos e sites", u: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Structuring_documents" },
    { t: "web.dev: HTML semântico", u: "https://web.dev/learn/html/semantic-html" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "html-2",
  t: "Textos, links e imagens responsivas",
  min: 30,
  body: R`
## Links: o hipertexto ainda é a base

‹<a href>› é o elemento mais importante da web. Alguns detalhes modernos:

- Texto do link **descritivo**: "Veja a tabela de preços", não "clique aqui". Leitores de tela listam os links fora de contexto.
- Link para outro site em nova aba: ‹target="_blank"› com ‹rel="noopener noreferrer"›. O ‹noopener› impede que a página aberta controle a sua via ‹window.opener›. Navegadores atuais já aplicam ‹noopener› por padrão com ‹_blank›, mas escrever explicitamente não custa e documenta a intenção.
- ‹href="mailto:..."›, ‹href="tel:+5524..."› abrem e-mail e discador no celular.
- ‹download› sugere baixar em vez de abrir.

>⏳ Antes: ‹<a href="javascript:void(0)" onclick="abrir()">›. Hoje: se a coisa **navega**, é ‹<a href>›; se **faz uma ação** na página, é ‹<button>›. Misturar os dois quebra o teclado, o botão do meio do mouse e o "abrir em nova aba".

## Imagens: alt, tamanho e carregamento

Toda ‹<img>› precisa de ‹alt›:

- imagem com informação: descreva o que importa ("Gráfico: vendas subiram 30% em novembro");
- imagem decorativa: ‹alt=""› (vazio, mas presente), e o leitor de tela a ignora;
- nunca repita "imagem de...": o leitor já diz que é imagem.

Informe ‹width› e ‹height› (em pixels, sem unidade). O navegador usa a proporção para reservar o espaço antes da imagem chegar, e o texto não "pula" quando ela carrega. Esse pulo é medido pela métrica **CLS** (Cumulative Layout Shift), que afeta SEO.

Use ‹loading="lazy"› em imagens abaixo da dobra: elas só baixam quando o usuário rola perto delas. **Não** use na imagem principal do topo (a maior da primeira tela), que deve carregar o quanto antes.

~~~live web | o alt aparece quando a imagem falha
<img src="foto-que-nao-existe.jpg" alt="Xícara de café sobre mesa de madeira" width="300" height="160">
<p>Repare no texto alternativo no lugar da imagem.</p>
<style>img { border: 2px dashed #94a3b8; max-width: 100%; height: auto; }</style>
~~~

## Imagens responsivas com srcset e sizes

Um celular não precisa baixar a foto de 2000 pixels do desktop. Com ‹srcset› você oferece versões e o navegador escolhe a melhor para a tela e a densidade de pixels:

~~~html | a mesma foto em três tamanhos
<img
  src="cafe-800.jpg"
  srcset="cafe-400.jpg 400w, cafe-800.jpg 800w, cafe-1600.jpg 1600w"
  sizes="(max-width: 600px) 100vw, 50vw"
  alt="Xícara de café sobre mesa de madeira"
  width="800" height="533"
  loading="lazy" decoding="async">
~~~

- ‹400w› diz "este arquivo tem 400 pixels de largura".
- ‹sizes› diz que largura a imagem vai **ocupar na tela**: em telas até 600px, a largura toda (‹100vw›); acima disso, metade.
- O ‹src› fica como reserva para navegadores antigos.

Para trocar de **recorte** ou de **formato**, use ‹<picture>›:

~~~html | formatos modernos com reserva
<picture>
  <source srcset="banner.avif" type="image/avif">
  <source srcset="banner.webp" type="image/webp">
  <img src="banner.jpg" alt="Promoção de Natal" width="1200" height="400">
</picture>
~~~

>⏳ Antes: um JPEG de 1 MB para todo mundo e ‹<img width="100%">›. Hoje: AVIF/WebP com várias larguras, ‹loading="lazy"› nativo (antes exigia plugin jQuery de lazy load) e frameworks como o Next.js gerando tudo isso sozinhos com o componente ‹<Image>›.

## CSS mínimo para imagens não estourarem

~~~css | regra que todo projeto tem
img {
  max-width: 100%;
  height: auto;
}
~~~

Com ‹width›/‹height› no HTML e essa regra no CSS, a imagem encolhe em telas pequenas sem distorcer e sem pular.

## Textos: os elementos certos

~~~live web | elementos de texto com significado
<p>O prazo é <time datetime="2026-12-20">20 de dezembro</time>.</p>
<p><strong>Atenção:</strong> o pagamento vence <em>hoje</em>.</p>
<p>Use <kbd>Ctrl</kbd> + <kbd>S</kbd> para salvar e <code>pnpm dev</code> para rodar.</p>
<p><abbr title="Cascading Style Sheets">CSS</abbr> define a aparência.</p>
<blockquote cite="https://www.w3.org/">
  <p>A web é para todos.</p>
</blockquote>
<p>Preço: <del>R$ 500</del> <ins>R$ 450</ins></p>
<p>Fórmula: H<sub>2</sub>O, área em m<sup>2</sup>.</p>
~~~

>💡 Fontes de texto, ícones e imagens são o que mais pesa numa página. Antes de otimizar JavaScript, confira se as imagens têm tamanho adequado. É o ganho mais barato que existe.
`,
  lab: {
    tipo: "web",
    enun: R`Melhore a página de produto:

1. Na imagem ‹#foto› (principal, topo da página): coloque ‹alt› descritivo (pelo menos 10 caracteres), ‹width="800"› e ‹height="600"›, e um ‹srcset› com **pelo menos duas** versões: ‹cafe-400.jpg 400w› e ‹cafe-800.jpg 800w›, mais um atributo ‹sizes›.
2. Na imagem ‹#detalhe› (lá embaixo na página): ‹alt› descritivo e ‹loading="lazy"›.
3. A imagem ‹#enfeite› é só decorativa: ‹alt› vazio (presente, mas vazio).
4. O link ‹#fabricante› abre em nova aba: ‹target="_blank"› com ‹rel› contendo ‹noopener›. Troque também o texto "clique aqui" por um texto descritivo que contenha a palavra **fabricante**.`,
    arquivos: {
      html: R`<h1>Café Especial Serra Azul</h1>
<img id="foto" src="cafe-800.jpg">
<p>Torra média, notas de chocolate e caramelo.</p>
<img id="enfeite" src="ramo.svg">
<p>Para saber mais, <a id="fabricante" href="https://exemplo.com">clique aqui</a>.</p>
<h2>Detalhes da embalagem</h2>
<img id="detalhe" src="embalagem.jpg">`,
      css: R`img { max-width: 100%; height: auto; display: block; }`
    },
    sol: {
      html: R`<h1>Café Especial Serra Azul</h1>
<img id="foto" src="cafe-800.jpg"
  srcset="cafe-400.jpg 400w, cafe-800.jpg 800w"
  sizes="(max-width: 600px) 100vw, 800px"
  alt="Pacote do Café Serra Azul ao lado de uma xícara"
  width="800" height="600">
<p>Torra média, notas de chocolate e caramelo.</p>
<img id="enfeite" src="ramo.svg" alt="">
<p>Para saber mais, <a id="fabricante" href="https://exemplo.com" target="_blank" rel="noopener noreferrer">visite o site do fabricante</a>.</p>
<h2>Detalhes da embalagem</h2>
<img id="detalhe" src="embalagem.jpg" alt="Verso da embalagem com tabela nutricional" loading="lazy" width="800" height="600">`,
      css: R`img { max-width: 100%; height: auto; display: block; }`
    },
    dica: R`Atributos podem ficar em várias linhas. Para o alt vazio escreva ‹alt=""›: a presença do atributo é o que diz "decorativa".`,
    testes: [
      { d: "#foto com alt, width e height", f: R`const i = t.$("#foto"); if ((i.getAttribute("alt") || "").trim().length < 10) return "Coloque um alt descritivo (10+ caracteres) em #foto"; return (i.getAttribute("width") === "800" && i.getAttribute("height") === "600") || "Informe width=\"800\" e height=\"600\" em #foto"` },
      { d: "#foto com srcset (2+ versões) e sizes", f: R`const i = t.$("#foto"); const ss = (i.getAttribute("srcset") || "").split(",").filter(s => /\d+w\s*$/.test(s.trim())); if (ss.length < 2) return "O srcset precisa de pelo menos 2 versões no formato 'arquivo 400w'"; return !!i.getAttribute("sizes") || "Com descritores w, informe também o atributo sizes"` },
      { d: "#detalhe com alt e loading lazy", f: R`const i = t.$("#detalhe"); if ((i.getAttribute("alt") || "").trim().length < 5) return "Coloque um alt descritivo em #detalhe"; return i.getAttribute("loading") === "lazy" || "Use loading=\"lazy\" em #detalhe"` },
      { d: "#enfeite com alt vazio", f: R`const i = t.$("#enfeite"); return (i.hasAttribute("alt") && i.getAttribute("alt").trim() === "") || "Imagem decorativa: alt presente e vazio (alt=\"\")"` },
      { d: "link #fabricante seguro e descritivo", f: R`const a = t.$("#fabricante"); if (a.getAttribute("target") !== "_blank") return "Use target=\"_blank\""; if (!/noopener/.test(a.getAttribute("rel") || "")) return "Inclua noopener no rel"; if (/clique aqui/i.test(a.textContent)) return "Troque 'clique aqui' por um texto descritivo"; return /fabricante/i.test(a.textContent) || "O texto do link deve mencionar o fabricante"` }
    ]
  },
  quiz: [
    { p: "Qual o alt correto para uma imagem puramente decorativa?", o: ["Omitir o atributo alt", "alt=\"imagem decorativa\"", "alt com o nome do arquivo da imagem", "alt=\"\" (presente e vazio)"], c: 3, exp: "alt vazio avisa as tecnologias assistivas para ignorar a imagem. Sem o atributo, alguns leitores leem o nome do arquivo." },
    { p: "Para que servem width e height numa ‹<img>› hoje?", o: ["Para o navegador reservar o espaço com a proporção certa e evitar que a página pule", "Para forçar o tamanho fixo em todas as telas", "Nada, estão obsoletos", "Para o navegador baixar uma versão menor da imagem"], c: 0, exp: "Com a proporção conhecida e o CSS max-width:100%; height:auto, o espaço é reservado antes do download e o CLS cai." },
    { p: "Em qual imagem NÃO se deve usar loading=\"lazy\"?", o: ["Nas fotos do rodapé", "Na imagem principal do topo da página", "Em miniaturas de uma galeria longa", "Em imagens dentro de artigos longos, abaixo da dobra"], c: 1, exp: "A imagem principal da primeira tela deve carregar o quanto antes; adiá-la piora o LCP (tempo até o maior conteúdo aparecer)." }
  ],
  links: [
    { t: "MDN: imagens responsivas", u: "https://developer.mozilla.org/pt-BR/docs/Web/HTML/Guides/Responsive_images" },
    { t: "web.dev: imagens", u: "https://web.dev/learn/html/images" },
    { t: "web.dev: lazy loading de imagens", u: "https://web.dev/articles/browser-level-image-lazy-loading" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "html-3",
  t: "Formulários modernos e validação nativa",
  min: 40,
  body: R`
## O formulário faz muito mais sozinho do que você lembra

Boa parte do JavaScript de formulário que se escrevia em 2009 hoje é um atributo. O navegador valida e-mail, número mínimo, campo obrigatório, padrão de texto, e ainda mostra a mensagem de erro no idioma do usuário.

>⏳ Antes: um plugin ‹jquery.validate.js›, ‹if (email.indexOf("@") == -1) alert("E-mail inválido")› e máscaras com plugin. Hoje: ‹<input type="email" required>›. E no servidor você valida **de novo**, porque a validação do navegador é só conforto para o usuário, não segurança.

## Tipos de input

| Tipo | O que oferece |
|---|---|
| ‹email› | valida formato; teclado com @ no celular |
| ‹tel› | teclado numérico de telefone (não valida formato) |
| ‹url› | valida endereço com protocolo |
| ‹number› | setas, ‹min›, ‹max›, ‹step› |
| ‹date›, ‹time›, ‹datetime-local›, ‹month› | seletor de data nativo |
| ‹password› | oculta o texto; gerenciadores de senha reconhecem |
| ‹search› | campo de busca (com botão de limpar em alguns navegadores) |
| ‹checkbox›, ‹radio› | escolhas; radio agrupado pelo mesmo ‹name› |
| ‹range›, ‹color›, ‹file› | controle deslizante, seletor de cor, upload |

## Label: obrigatório, não enfeite

Todo campo precisa de um rótulo associado. Duas formas:

~~~html | duas formas de associar label
<label for="email">E-mail</label>
<input id="email" name="email" type="email">

<label>
  Nome
  <input name="nome">
</label>
~~~

O ‹label› associado faz o leitor de tela anunciar o nome do campo e torna o texto clicável (ótimo para checkbox no celular). ‹placeholder› **não** substitui label: some quando o usuário digita e costuma ter contraste baixo.

## Validação nativa

- ‹required›: obrigatório.
- ‹minlength› / ‹maxlength›: tamanho do texto.
- ‹min› / ‹max› / ‹step›: números e datas.
- ‹pattern›: expressão regular que o valor inteiro deve casar, por exemplo ‹pattern="[0-9]{5}-?[0-9]{3}"› para CEP.
- ‹autocomplete›: ‹email›, ‹name›, ‹new-password›, ‹postal-code›... ajuda o navegador a preencher.

Experimente: tente enviar vazio, depois com e-mail inválido, depois com CEP errado.

~~~live web | validação sem JavaScript de validação
<form id="f">
  <label for="em">E-mail</label>
  <input id="em" name="email" type="email" required autocomplete="email">
  <label for="cep">CEP</label>
  <input id="cep" name="cep" required pattern="[0-9]{5}-?[0-9]{3}" placeholder="00000-000">
  <button>Enviar</button>
</form>
<style>
  form { display: grid; gap: .4rem; max-width: 260px; }
  input:user-invalid { border: 2px solid crimson; }
  input:user-valid { border: 2px solid seagreen; }
</style>
<script>
  document.querySelector("#f").addEventListener("submit", e => {
    e.preventDefault();
    console.log("Passou na validação nativa!");
  });
</script>
~~~

Repare nas pseudo-classes ‹:user-invalid› e ‹:user-valid›: elas só se aplicam **depois** que o usuário interagiu com o campo, então o formulário não começa todo vermelho.

## Agrupar com fieldset e legend

Grupos de opções (como "Forma de pagamento") vão num ‹<fieldset>› com ‹<legend>›. O leitor de tela anuncia a legenda junto com cada opção.

~~~html | grupo de radio
<fieldset>
  <legend>Forma de pagamento</legend>
  <label><input type="radio" name="pag" value="pix" checked> Pix</label>
  <label><input type="radio" name="pag" value="cartao"> Cartão</label>
</fieldset>
~~~

## Lendo os dados com FormData

Não é preciso ler campo por campo. ‹new FormData(form)› pega tudo que tem ‹name›, e ‹Object.fromEntries› transforma num objeto comum:

~~~live web | FormData em ação
<form id="pedido">
  <label>Produto <input name="produto" value="Café 500g"></label>
  <label>Quantidade <input name="qtd" type="number" value="2" min="1"></label>
  <label><input type="checkbox" name="presente" checked> Embalar para presente</label>
  <button>Fazer pedido</button>
</form>
<script>
  const form = document.querySelector("#pedido");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const dados = Object.fromEntries(new FormData(form));
    console.log(dados);
  });
  form.requestSubmit();
</script>
~~~

>! Campos **sem ‹name›** não entram no FormData nem no envio tradicional. Esse é o erro número um de "meu campo não chega no servidor".

>💡 Esse mesmo ‹FormData› é o que as **Server Actions** do Next.js recebem: ‹<form action={criarPedido}>› entrega um FormData para uma função que roda no servidor. Aprender o formulário nativo agora paga dividendos lá na frente.

## Mensagens personalizadas

Se precisar de mensagem própria, use ‹campo.setCustomValidity("Mensagem")› (e ‹setCustomValidity("")› para limpar). Para conferir no código: ‹form.checkValidity()› devolve ‹true› ou ‹false›; ‹campo.validity› diz qual regra falhou (‹valueMissing›, ‹typeMismatch›, ‹patternMismatch›...).
`,
  lab: {
    tipo: "web",
    enun: R`Transforme o formulário de cadastro num formulário moderno:

1. Cada campo (‹#nome›, ‹#email›, ‹#senha›, ‹#plano›) precisa de um ‹<label>› associado (use ‹for› + ‹id›).
2. ‹#nome›: obrigatório. ‹#email›: ‹type="email"› e obrigatório. ‹#senha›: ‹type="password"›, obrigatório, mínimo de 8 caracteres.
3. Na aba JS, no envio, monte um ‹FormData› a partir do formulário, converta com ‹Object.fromEntries› e mostre o objeto com ‹console.log›.

Os testes vão tentar enviar o formulário vazio (não pode passar) e depois preenchido.`,
    arquivos: {
      html: R`<form id="cadastro">
  <input id="nome" name="nome" placeholder="Nome">
  <input id="email" name="email" placeholder="E-mail">
  <input id="senha" name="senha" placeholder="Senha">
  <select id="plano" name="plano">
    <option value="gratis">Grátis</option>
    <option value="pro">Pro</option>
  </select>
  <button>Criar conta</button>
</form>`,
      css: R`form { display: grid; gap: .5rem; max-width: 280px; }`,
      js: R`const form = document.querySelector("#cadastro");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  // TODO: crie um FormData do form, converta com Object.fromEntries e mostre com console.log
});
`
    },
    sol: {
      html: R`<form id="cadastro">
  <label for="nome">Nome</label>
  <input id="nome" name="nome" required autocomplete="name">
  <label for="email">E-mail</label>
  <input id="email" name="email" type="email" required autocomplete="email">
  <label for="senha">Senha</label>
  <input id="senha" name="senha" type="password" required minlength="8" autocomplete="new-password">
  <label for="plano">Plano</label>
  <select id="plano" name="plano">
    <option value="gratis">Grátis</option>
    <option value="pro">Pro</option>
  </select>
  <button>Criar conta</button>
</form>`,
      css: R`form { display: grid; gap: .5rem; max-width: 280px; }`,
      js: R`const form = document.querySelector("#cadastro");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const dados = Object.fromEntries(new FormData(form));
  console.log(dados);
});
`
    },
    dica: R`‹<label for="email">E-mail</label>› liga ao campo com ‹id="email"›. A senha usa ‹minlength="8"›. No JS: ‹Object.fromEntries(new FormData(form))›.`,
    testes: [
      { d: "todos os campos têm label", f: R`for (const id of ["nome", "email", "senha", "plano"]) { const c = t.$("#" + id); if (!c.labels || !c.labels.length || !c.labels[0].textContent.trim()) return "O campo #" + id + " está sem <label> associado"; } return true` },
      { d: "tipos e regras certos", f: R`const e = t.$("#email"), s = t.$("#senha"), n = t.$("#nome"); if (e.type !== "email" || !e.required) return "#email precisa de type=\"email\" e required"; if (!n.required) return "#nome precisa de required"; if (s.type !== "password" || !s.required || s.minLength !== 8) return "#senha: type=\"password\", required e minlength=\"8\""; return true` },
      { d: "formulário vazio ou com e-mail inválido não passa", f: R`const f = t.$("#cadastro"); if (f.checkValidity()) return "O formulário vazio não deveria ser válido"; await t.type("#nome", "Ana"); await t.type("#email", "ana"); await t.type("#senha", "12345678"); const ok = f.checkValidity(); await t.type("#email", ""); return !ok || "Um e-mail 'ana' (sem @) não deveria ser aceito"` },
      { d: "envio válido mostra os dados com FormData", f: R`await t.type("#nome", "Ana"); await t.type("#email", "ana@exemplo.com"); await t.type("#senha", "segredo123"); t.$("#plano").value = "pro"; await t.submit("#cadastro"); return (t.has("ana@exemplo.com") && t.has("pro")) || "Depois do envio, esperava ver no console o objeto com email e plano"` }
    ]
  },
  quiz: [
    { p: "Por que validar de novo no servidor se o navegador já valida?", o: ["Não precisa", "Porque a validação do navegador pode ser contornada; ela é conforto, não segurança", "Porque o navegador só valida em inglês", "Porque o servidor valida mais rápido que o navegador"], c: 1, exp: "Qualquer pessoa pode desligar a validação ou mandar uma requisição direto. O servidor sempre confere." },
    { p: "Um campo sem atributo ‹name›...", o: ["É enviado com o id", "Gera erro no console", "Não entra no FormData nem no envio do formulário", "É enviado com o texto do label como nome"], c: 2, exp: "O name é a chave do par nome/valor enviado. Sem ele, o campo é ignorado." },
    { p: "O ‹placeholder› pode substituir o ‹label›?", o: ["Sim, é a forma moderna", "Não: some ao digitar, tem pouco contraste e nem sempre é anunciado", "Só em celulares", "Sim, desde que tenha um title"], c: 1, exp: "placeholder é dica de formato. O nome do campo vai sempre num label associado." }
  ],
  links: [
    { t: "MDN: validação de formulários", u: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Extensions/Forms/Form_validation" },
    { t: "MDN: FormData", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/FormData" },
    { t: "web.dev: formulários", u: "https://web.dev/learn/forms" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "html-4",
  t: "Acessibilidade na prática",
  min: 40,
  body: R`
## A11y: para quem é

**a11y** é a abreviação de *accessibility* (a + 11 letras + y). Acessibilidade é fazer a página funcionar para quem usa leitor de tela, quem navega só pelo teclado, quem tem baixa visão, daltonismo, tremor nas mãos, ou simplesmente está no sol com o celular. Além de ser o certo, é exigência legal em muitos contextos (no Brasil, a Lei Brasileira de Inclusão) e melhora o produto para todo mundo.

O padrão de referência é o **WCAG** (Web Content Accessibility Guidelines), nível AA.

## Regra de ouro: semântica antes de ARIA

ARIA (*Accessible Rich Internet Applications*) são atributos como ‹role›, ‹aria-label› e ‹aria-expanded› que descrevem o significado de elementos para tecnologias assistivas. São úteis, mas a primeira regra do ARIA é: **se existe um elemento nativo, use o nativo**.

~~~html | antes: div fingindo ser botão
<div class="btn" onclick="salvar()">Salvar</div>
~~~

~~~html | hoje: botão de verdade
<button type="button" onclick="salvar()">Salvar</button>
~~~

O ‹<div>› não recebe foco pelo Tab, não responde a Enter nem Espaço, e o leitor de tela não diz que é botão. Para "consertar" seria preciso ‹role="button"›, ‹tabindex="0"› e um tratador de teclado. O ‹<button>› já vem com tudo isso de graça.

>⏳ Nos anos 2000 a acessibilidade era "colocar alt nas imagens", e as SPAs dos anos 2010 pioraram muito o cenário com ‹div› clicável por toda parte. Hoje os frameworks e bibliotecas de componentes (Radix, React Aria, shadcn/ui) tratam acessibilidade como requisito, e auditorias automáticas (Lighthouse, axe) fazem parte do CI.

## Teclado e foco

Teste sua página **sem mouse**: Tab avança, Shift+Tab volta, Enter ativa links e botões, Espaço ativa botões e checkboxes, setas mudam radio e select, Esc fecha diálogos.

- Elementos interativos nativos (‹a href›, ‹button›, ‹input›, ‹select›, ‹textarea›) já entram na ordem do Tab.
- ‹tabindex="0"› coloca um elemento personalizado na ordem; ‹tabindex="-1"› permite focar via JavaScript sem entrar no Tab. **Evite** valores positivos (‹tabindex="3"›), que bagunçam a ordem.
- **Nunca** remova o contorno de foco sem substituir: ‹outline: none› sozinho deixa quem usa teclado perdido. Use ‹:focus-visible› para mostrar o anel só quando o foco vem do teclado.

~~~live web | navegue com Tab e Shift+Tab
<button>Botão nativo</button>
<a href="#x">Link</a>
<div class="falso" onclick="console.log('clicou na div')">Div "botão" (não recebe foco)</div>
<input placeholder="Campo">
<style>
  :focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }
  .falso { display: inline-block; padding: 4px 8px; background: #e2e8f0; cursor: pointer; }
  body > * { margin: 4px; }
</style>
<script>
  document.addEventListener("focusin", e => console.log("foco em:", e.target.tagName.toLowerCase()));
</script>
~~~

Clique dentro do resultado e use Tab: a ‹div› é pulada.

## Nome acessível

Todo controle precisa de um **nome** que o leitor de tela anuncie. Ele vem, em ordem: do conteúdo de texto, do ‹label› associado, do ‹alt› da imagem, ou de ‹aria-label› / ‹aria-labelledby›.

O caso típico de ‹aria-label›: botão só com ícone.

~~~html | botão de ícone
<button type="button" aria-label="Fechar">✕</button>
<button type="button" aria-label="Buscar">
  <svg aria-hidden="true" width="16" height="16">...</svg>
</button>
~~~

‹aria-hidden="true"› esconde o ícone decorativo do leitor de tela.

## Avisar mudanças: aria-live

Quando algo muda sem recarregar ("Salvo!", "3 resultados encontrados", "Erro ao enviar"), quem não enxerga a tela não percebe. Uma **região viva** faz o leitor anunciar mudanças de texto:

- ‹role="status"› (ou ‹aria-live="polite"›): anuncia quando o leitor terminar o que está falando;
- ‹role="alert"› (ou ‹aria-live="assertive"›): interrompe, para erros importantes.

A região deve **existir na página antes** da mudança; só o texto dentro dela muda.

~~~live web | região viva
<button id="salvar">Salvar</button>
<p id="status" role="status"></p>
<script>
  document.querySelector("#salvar").addEventListener("click", () => {
    document.querySelector("#status").textContent = "Alterações salvas às " + new Date().toLocaleTimeString("pt-BR");
    console.log("Um leitor de tela anunciaria:", document.querySelector("#status").textContent);
  });
</script>
~~~

## Contraste e cor

- Texto normal precisa de contraste de pelo menos **4,5:1** com o fundo (AA); texto grande, 3:1. O DevTools mostra a razão ao inspecionar uma cor.
- **Não use só cor** para transmitir informação: campo com erro em vermelho também precisa de texto ("E-mail inválido") ou ícone.
- Respeite o zoom: use ‹rem› para fontes e não bloqueie o zoom no ‹meta viewport›.

## Checklist rápido

- [ ] Uma estrutura semântica (header, nav, main, footer) e títulos em ordem
- [ ] Toda imagem com ‹alt› adequado
- [ ] Todo campo com ‹label›
- [ ] Tudo funciona só com teclado, com foco visível
- [ ] Botões de ícone com nome acessível
- [ ] Mensagens dinâmicas numa região ‹role="status"›
- [ ] Contraste AA e informação que não depende só de cor
- [ ] Atributo ‹lang› no ‹<html>› (o leitor escolhe a voz pelo idioma)

>💡 Instale um leitor de tela e experimente: NVDA (gratuito, Windows) ou VoiceOver (já vem no Mac e iPhone). Dez minutos navegando um site de olhos fechados ensinam mais que qualquer texto.
`,
  lab: {
    tipo: "web",
    enun: R`Esta tela de configurações tem cinco problemas de acessibilidade. Corrija todos:

1. "Salvar" é uma ‹div› clicável: troque por um ‹<button>› de verdade (mantendo o ‹onclick="salvar()"› ou ligando o evento no JS).
2. O campo ‹#apelido› não tem rótulo: adicione um ‹<label>› associado com o texto "Apelido".
3. O botão ‹.fechar› só tem o ícone ✕: dê a ele o nome acessível "Fechar" com ‹aria-label›.
4. A mensagem em ‹#status› aparece sem aviso: transforme o parágrafo numa região viva (‹role="status"› ou ‹aria-live="polite"›).
5. A imagem do avatar não tem ‹alt›: adicione um texto alternativo.`,
    arquivos: {
      html: R`<h2>Configurações</h2>
<img src="avatar.png" width="48" height="48">
<input id="apelido" placeholder="Apelido">
<div class="botao" onclick="salvar()">Salvar</div>
<button class="fechar" onclick="fechar()">✕</button>
<p id="status"></p>`,
      css: R`.botao { display: inline-block; padding: 6px 12px; background: #2563eb; color: white; cursor: pointer; }
button { padding: 6px 12px; }`,
      js: R`function salvar() {
  document.querySelector("#status").textContent = "Salvo!";
}
function fechar() {
  console.log("fechando");
}
`
    },
    sol: {
      html: R`<h2>Configurações</h2>
<img src="avatar.png" width="48" height="48" alt="Sua foto de perfil">
<label for="apelido">Apelido</label>
<input id="apelido">
<button type="button" class="botao" onclick="salvar()">Salvar</button>
<button type="button" class="fechar" onclick="fechar()" aria-label="Fechar">✕</button>
<p id="status" role="status"></p>`,
      css: R`.botao { display: inline-block; padding: 6px 12px; background: #2563eb; color: white; cursor: pointer; }
button { padding: 6px 12px; }`,
      js: R`function salvar() {
  document.querySelector("#status").textContent = "Salvo!";
}
function fechar() {
  console.log("fechando");
}
`
    },
    dica: R`Troque ‹<div class="botao" ...>Salvar</div>› por ‹<button type="button" class="botao" ...>Salvar</button>›. Para o rótulo: ‹<label for="apelido">Apelido</label>›.`,
    testes: [
      { d: "Salvar é um button de verdade", f: R`const b = t.$$("button").find(x => x.textContent.trim() === "Salvar"); if (!b) return "Não achei um <button> com o texto Salvar"; return !t.$$("div").some(d => d.textContent.trim() === "Salvar") || "Remova a <div> que finge ser botão"` },
      { d: "#apelido tem label \"Apelido\"", f: R`const c = t.$("#apelido"); return (c.labels && c.labels.length && /apelido/i.test(c.labels[0].textContent)) || "Associe um <label> com o texto Apelido ao campo #apelido"` },
      { d: "botão de fechar tem nome acessível", f: R`const b = t.$(".fechar"); return /fechar/i.test(b.getAttribute("aria-label") || "") || "Coloque aria-label=\"Fechar\" no botão .fechar"` },
      { d: "#status é região viva e recebe a mensagem", f: R`const s = t.$("#status"); const viva = s.getAttribute("role") === "status" || s.getAttribute("role") === "alert" || /polite|assertive/.test(s.getAttribute("aria-live") || ""); if (!viva) return "Use role=\"status\" ou aria-live=\"polite\" em #status"; const b = t.$$("button").find(x => x.textContent.trim() === "Salvar"); if (!b) return "Falta o botão Salvar"; b.click(); await t.wait(80); return t.text("#status") === "Salvo!" || "Clicar em Salvar deveria escrever 'Salvo!' em #status"` },
      { d: "imagem com alt", f: R`const i = t.$("img"); return (i.hasAttribute("alt") && i.getAttribute("alt").trim().length > 0) || "Descreva o avatar no alt"` }
    ]
  },
  quiz: [
    { p: "Qual é a primeira regra do ARIA?", o: ["Use role em todos os elementos", "Se existe um elemento HTML nativo com o comportamento, use o nativo", "Sempre prefira aria-label ao texto visível", "Prefira ‹<div role=\"button\">› a ‹<button>›, porque é mais flexível"], c: 1, exp: "Elementos nativos já trazem foco, teclado e semântica. ARIA serve para o que o HTML não cobre." },
    { p: "Como manter o anel de foco para teclado sem mostrá-lo a cada clique do mouse?", o: ["Estilizar :focus-visible", "outline: none", "tabindex=\"-1\" em tudo", "Usar :hover no lugar de :focus"], c: 0, exp: ":focus-visible aplica o estilo quando o navegador julga que o foco deve ser visível, tipicamente na navegação por teclado." },
    { p: "Uma mensagem \"3 resultados encontrados\" que muda sem recarregar deve ficar...", o: ["Num alert() do JavaScript", "Num title do documento", "Numa região com role=\"status\" que já existe na página", "Num console.log, que os leitores de tela anunciam"], c: 2, exp: "Regiões vivas (role=status / aria-live) fazem o leitor de tela anunciar a mudança de texto sem tirar o foco do usuário." }
  ],
  links: [
    { t: "MDN: acessibilidade", u: "https://developer.mozilla.org/pt-BR/docs/Web/Accessibility" },
    { t: "web.dev: Learn Accessibility", u: "https://web.dev/learn/accessibility" },
    { t: "W3C: WCAG 2.2 (referência rápida)", u: "https://www.w3.org/WAI/WCAG22/quickref/" },
    { t: "MDN: ARIA live regions", u: "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "html-5",
  t: "Elementos nativos modernos: dialog, details, popover e template",
  min: 40,
  body: R`
## Componentes que vinham de plugin agora vêm no navegador

Modal, acordeão, menu suspenso, tooltip: durante anos tudo isso exigia jQuery UI, Bootstrap JS ou código próprio cheio de bugs de foco e teclado. Hoje o HTML tem elementos nativos que resolvem a parte difícil (foco, tecla Esc, camada por cima de tudo, acessibilidade).

>⏳ Antes: ‹$("#modal").modal("show")›, um ‹<div class="overlay">› com ‹z-index: 99999›, e o foco do teclado escapando para trás do modal. Hoje: ‹dialog.showModal()›. O navegador põe o diálogo na *top layer* (acima de tudo, sem guerra de z-index), deixa o resto da página inerte e fecha com Esc.

## details e summary: o acordeão sem JavaScript

~~~live web | acordeão nativo
<details open>
  <summary>O que é o Baseline?</summary>
  <p>Uma indicação de que um recurso funciona em todos os navegadores principais.</p>
</details>
<details name="faq">
  <summary>Preciso de jQuery?</summary>
  <p>Não. O navegador moderno já faz quase tudo que ele fazia.</p>
</details>
<details name="faq">
  <summary>E de JavaScript?</summary>
  <p>Para este acordeão, não!</p>
</details>
<style>
  details { border: 1px solid #cbd5e1; border-radius: 8px; padding: .5rem .8rem; margin: .4rem 0; }
  summary { cursor: pointer; font-weight: 600; }
</style>
~~~

O atributo ‹name› compartilhado faz os ‹details› se comportarem como grupo exclusivo: abrir um fecha os outros. O ‹open› deixa aberto de início.

## dialog: modais de verdade

- ‹dialog.showModal()›: abre como **modal** (fundo inerte, Esc fecha, foco preso dentro).
- ‹dialog.show()›: abre sem bloquear o resto.
- ‹dialog.close(valor)›: fecha; o valor vai para ‹dialog.returnValue›.
- Um ‹<form method="dialog">› dentro do diálogo fecha-o ao enviar, sem JavaScript, e o ‹value› do botão usado vira o ‹returnValue›.
- O pseudo-elemento ‹::backdrop› estiliza o fundo.

~~~live web | dialog modal com resposta
<button id="abrir">Excluir arquivo</button>
<dialog id="confirma">
  <p>Tem certeza que deseja excluir?</p>
  <form method="dialog">
    <button value="nao">Cancelar</button>
    <button value="sim">Excluir</button>
  </form>
</dialog>
<style>
  dialog { border: none; border-radius: 12px; padding: 1.2rem; }
  dialog::backdrop { background: rgb(0 0 0 / .4); }
</style>
<script>
  const d = document.querySelector("#confirma");
  document.querySelector("#abrir").addEventListener("click", () => d.showModal());
  d.addEventListener("close", () => console.log("Resposta:", d.returnValue));
</script>
~~~

## popover: menus e dicas sem uma linha de JS

O atributo ‹popover› transforma qualquer elemento num painel flutuante na top layer. Um botão com ‹popovertarget› abre e fecha. Com ‹popover› (equivale a ‹popover="auto"›), clicar fora ou apertar Esc fecha automaticamente.

~~~live web | popover nativo
<button popovertarget="menu">Menu ▾</button>
<div id="menu" popover>
  <a href="#">Perfil</a><br>
  <a href="#">Configurações</a><br>
  <a href="#">Sair</a>
</div>
<style>
  [popover] { border: 1px solid #cbd5e1; border-radius: 8px; padding: .6rem 1rem; }
</style>
<script>
  document.querySelector("#menu").addEventListener("toggle", e => console.log("popover:", e.newState));
</script>
~~~

Diferença prática: **dialog** é para interações que exigem atenção (confirmar, preencher); **popover** é para coisas leves e descartáveis (menus, dicas, notificações).

>! Popover ainda não resolve o **posicionamento** ao lado do botão por conta própria: por padrão ele aparece no centro. Para "grudar" no botão existe o CSS **anchor positioning**, que já chegou aos principais navegadores, mas é recente. Confira o Baseline e teste nos navegadores que seu público usa.

## template: HTML que não renderiza

‹<template>› guarda um pedaço de HTML que o navegador lê mas **não exibe**. O JavaScript clona esse molde para cada item de uma lista. É o ancestral nativo dos componentes.

~~~live web | lista a partir de um template
<ul id="lista"></ul>
<template id="tpl">
  <li><strong class="nome"></strong>: <span class="preco"></span></li>
</template>
<script>
  const produtos = [
    { nome: "Café", preco: 32 },
    { nome: "Filtro", preco: 9.5 },
    { nome: "Caneca", preco: 45 }
  ];
  const tpl = document.querySelector("#tpl");
  for (const p of produtos) {
    const li = tpl.content.cloneNode(true);
    li.querySelector(".nome").textContent = p.nome;
    li.querySelector(".preco").textContent = p.preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    document.querySelector("#lista").append(li);
  }
  console.log("itens criados:", produtos.length);
</script>
~~~

>⏳ Antes: concatenar strings de HTML (‹"<li>" + nome + "</li>"›) e jogar no ‹innerHTML›, abrindo brecha para XSS quando o dado vinha do usuário. Com ‹template› + ‹textContent›, o texto nunca é interpretado como HTML. Em React, essa segurança vem de fábrica.

>💡 Ainda vale usar bibliotecas de componentes em projetos React (muitas, inclusive, usam ‹dialog› e ‹popover› por baixo). Mas conhecer o nativo ajuda a entender o que elas fazem e a não carregar 50 KB de JS para um acordeão.
`,
  lab: {
    tipo: "web",
    enun: R`Monte uma vitrine com modal e lista gerada a partir de template.

1. O botão ‹#abrir› deve abrir o ‹<dialog id="detalhes">› **como modal** (‹showModal()›).
2. O botão ‹#fechar›, dentro do diálogo, deve fechá-lo. Faça isso sem JavaScript: coloque-o dentro de um ‹<form method="dialog">›.
3. Usando o ‹<template id="tpl-item">›, crie um ‹li› em ‹#lista› para cada produto do array ‹produtos› (já está no JS), preenchendo ‹strong› com o nome e ‹span› com o preço.`,
    arquivos: {
      html: R`<button id="abrir">Ver detalhes</button>
<dialog id="detalhes">
  <p>Frete grátis acima de R$ 100.</p>
  <button id="fechar">Fechar</button>
</dialog>

<ul id="lista"></ul>
<template id="tpl-item">
  <li class="item"><strong></strong> <span></span></li>
</template>`,
      js: R`const produtos = [
  { nome: "Café", preco: "R$ 32" },
  { nome: "Filtro", preco: "R$ 9" },
  { nome: "Caneca", preco: "R$ 45" }
];

// TODO 1: ao clicar em #abrir, abra o dialog como modal

// TODO 3: para cada produto, clone o template e coloque em #lista
`
    },
    sol: {
      html: R`<button id="abrir">Ver detalhes</button>
<dialog id="detalhes">
  <p>Frete grátis acima de R$ 100.</p>
  <form method="dialog">
    <button id="fechar">Fechar</button>
  </form>
</dialog>

<ul id="lista"></ul>
<template id="tpl-item">
  <li class="item"><strong></strong> <span></span></li>
</template>`,
      js: R`const produtos = [
  { nome: "Café", preco: "R$ 32" },
  { nome: "Filtro", preco: "R$ 9" },
  { nome: "Caneca", preco: "R$ 45" }
];

const dialogo = document.querySelector("#detalhes");
document.querySelector("#abrir").addEventListener("click", () => dialogo.showModal());

const tpl = document.querySelector("#tpl-item");
const lista = document.querySelector("#lista");
for (const p of produtos) {
  const item = tpl.content.cloneNode(true);
  item.querySelector("strong").textContent = p.nome;
  item.querySelector("span").textContent = p.preco;
  lista.append(item);
}
`
    },
    dica: R`‹tpl.content.cloneNode(true)› devolve uma cópia do conteúdo. Preencha com ‹querySelector(...).textContent› e use ‹lista.append(copia)›.`,
    testes: [
      { d: "#abrir abre o dialog como modal", f: R`await t.click("#abrir"); const d = t.$("#detalhes"); if (!d.open) return "O dialog não abriu"; return d.matches(":modal") || "Abra com showModal(), não show()"` },
      { d: "#fechar fecha o dialog", f: R`const d = t.$("#detalhes"); if (!d.open) d.showModal(); await t.click("#fechar"); return !d.open || "Clicar em #fechar deveria fechar o dialog (use form method=\"dialog\")"` },
      { d: "a lista tem 3 itens do template", f: R`const itens = t.$$("#lista li.item"); return itens.length === 3 || "Esperava 3 li.item em #lista, achei " + itens.length` },
      { d: "nomes e preços preenchidos", f: R`const itens = t.$$("#lista li.item"); if (itens.length !== 3) return "Crie os itens primeiro"; const s = itens.map(li => li.querySelector("strong").textContent.trim() + "|" + li.querySelector("span").textContent.trim()).join(","); return s === "Café|R$ 32,Filtro|R$ 9,Caneca|R$ 45" || "Conteúdo encontrado: " + s` }
    ]
  },
  quiz: [
    { p: "Qual a diferença entre ‹show()› e ‹showModal()› num dialog?", o: ["‹showModal()› só funciona dentro de um ‹<form>›", "show só funciona em celular", "Nenhuma: showModal é só o nome antigo de show", "showModal deixa o resto da página inerte, prende o foco e fecha com Esc"], c: 3, exp: "showModal abre na top layer como modal de verdade; show abre um diálogo não modal, e a página continua interativa." },
    { p: "Para que serve ‹<form method=\"dialog\">›?", o: ["Enviar o formulário para o servidor", "Fechar o dialog ao enviar, guardando o value do botão em returnValue", "Validar campos", "Abrir o dialog automaticamente ao carregar a página"], c: 1, exp: "É a forma nativa de botões de Cancelar/Confirmar fecharem o diálogo sem JavaScript." },
    { p: "Quando preferir popover em vez de dialog modal?", o: ["Para confirmações de exclusão", "Nunca, popover é obsoleto", "Para formulários longos com vários campos", "Para menus e dicas leves que fecham ao clicar fora"], c: 3, exp: "popover=\"auto\" é ideal para coisas descartáveis; ações que exigem decisão ficam num dialog modal." }
  ],
  links: [
    { t: "MDN: <dialog>", u: "https://developer.mozilla.org/pt-BR/docs/Web/HTML/Reference/Elements/dialog" },
    { t: "MDN: Popover API", u: "https://developer.mozilla.org/en-US/docs/Web/API/Popover_API" },
    { t: "MDN: <details>", u: "https://developer.mozilla.org/pt-BR/docs/Web/HTML/Reference/Elements/details" },
    { t: "MDN: <template>", u: "https://developer.mozilla.org/pt-BR/docs/Web/HTML/Reference/Elements/template" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "html-6",
  t: "Meta tags, SEO e Open Graph",
  min: 30,
  body: R`
## O que vai no head

O ‹<head>› não aparece na página, mas decide como ela é lida por navegadores, buscadores, redes sociais e leitores de tela. Um ‹head› moderno típico:

~~~html | head completo em 2026
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Café Serra Azul: torra média, notas de chocolate | Grão Mineiro</title>
  <meta name="description" content="Café especial de torra média com notas de chocolate e caramelo. Frete grátis acima de R$ 100.">
  <link rel="canonical" href="https://graomineiro.com.br/cafe-serra-azul">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">

  <meta property="og:type" content="product">
  <meta property="og:title" content="Café Serra Azul">
  <meta property="og:description" content="Torra média, notas de chocolate e caramelo.">
  <meta property="og:image" content="https://graomineiro.com.br/og/serra-azul.jpg">
  <meta property="og:url" content="https://graomineiro.com.br/cafe-serra-azul">
  <meta name="twitter:card" content="summary_large_image">

  <link rel="stylesheet" href="/estilo.css">
  <script type="module" src="/app.js"></script>
</head>
~~~

Linha por linha:

- ‹<!doctype html>›: modo padrão. Sem ele o navegador entra em *quirks mode*, imitando bugs antigos.
- ‹lang="pt-BR"›: leitores de tela escolhem a pronúncia; tradutores e buscadores sabem o idioma.
- ‹charset="utf-8"›: acentos corretos. Deve vir no começo do head.
- ‹viewport›: sem ele, o celular finge ter 980px de largura e encolhe tudo. **Não** use ‹user-scalable=no›, que bloqueia o zoom.
- ‹<title>›: aparece na aba e como título azul no Google. Único por página, com o assunto antes da marca.
- ‹description›: o resumo que o buscador costuma exibir. Entre 50 e 160 caracteres funciona bem.
- ‹canonical›: diz qual é a URL "oficial" quando a mesma página é acessível por vários endereços (com ‹?utm=...›, com e sem ‹www›).

>⏳ Antes: ‹<meta name="keywords" content="café, café barato, melhor café...">›, lotado de palavras. O Google ignora a tag ‹keywords› há mais de quinze anos. Hoje SEO técnico é: HTML semântico, títulos e descrições únicos, páginas rápidas (Core Web Vitals), URLs limpas, conteúdo renderizado no servidor e dados estruturados.

## Open Graph: o "cartão" ao compartilhar

Quando alguém cola seu link no WhatsApp, LinkedIn ou Slack, o aplicativo lê as tags ‹og:› para montar a prévia com título, descrição e imagem. Sem elas, a prévia sai pobre ou errada.

- ‹og:title›, ‹og:description›, ‹og:image›, ‹og:url›, ‹og:type› são o essencial.
- ‹og:image› deve ser uma **URL absoluta** (com ‹https://›), e uma imagem de 1200×630 é o tamanho mais usado.
- ‹twitter:card› ajusta a prévia no X/Twitter.

Note que Open Graph usa ‹property›, não ‹name›.

## Lendo o head com JavaScript

O head é DOM como qualquer outro. Este bloco lê os metadados da própria página de exemplo, como um robô de rede social faria:

~~~live web | um "robô" lendo as meta tags
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>Receita de pão de queijo | Cozinha Mineira</title>
  <meta name="description" content="Pão de queijo crocante por fora e macio por dentro, com polvilho azedo.">
  <meta property="og:title" content="Pão de queijo perfeito">
  <meta property="og:image" content="https://exemplo.com/pao.jpg">
</head>
<body>
  <h1>Pão de queijo</h1>
  <script>
    const meta = (sel) => document.querySelector(sel)?.getAttribute("content") ?? "(ausente)";
    console.log("Título:", document.title);
    console.log("Idioma:", document.documentElement.lang);
    console.log("Descrição:", meta('meta[name="description"]'));
    console.log("og:title:", meta('meta[property="og:title"]'));
    console.log("og:image:", meta('meta[property="og:image"]'));
    console.log("og:description:", meta('meta[property="og:description"]'));
  </script>
</body>
</html>
~~~

## Dados estruturados

Para resultados ricos no Google (estrelas de avaliação, preço, receita com tempo de preparo), use **JSON-LD** com o vocabulário schema.org num ‹<script type="application/ld+json">›. Ele não afeta a página, só descreve o conteúdo para máquinas.

~~~html | JSON-LD de um produto
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Café Serra Azul",
  "offers": { "@type": "Offer", "price": "32.00", "priceCurrency": "BRL" }
}
</script>
~~~

## E nos frameworks?

Em Next.js você quase não escreve essas tags à mão: exporta um objeto ‹metadata› (ou a função ‹generateMetadata›) em cada página e o framework gera o head. Mas o que ele gera é exatamente o que você viu aqui, e é isso que você vai conferir no "Ver código-fonte".

>! Conteúdo que só aparece depois de JavaScript no navegador pode demorar a ser indexado, e robôs de redes sociais **não executam JavaScript**: as tags ‹og:› precisam estar no HTML que vem do servidor. É um dos motivos de frameworks com renderização no servidor.

>💡 Para conferir a prévia de um link antes de publicar, use os depuradores das próprias redes (o Sharing Debugger do Facebook, o Post Inspector do LinkedIn).
`,
  lab: {
    tipo: "web",
    enun: R`Complete o ‹head› da página da cafeteria para SEO e compartilhamento:

1. ‹<html lang="pt-BR">›.
2. ‹<meta name="viewport" content="width=device-width, initial-scale=1">›.
3. Um ‹<title>› que contenha **Grão Mineiro** (troque o "Página").
4. ‹<meta name="description">› com conteúdo entre **50 e 160 caracteres**.
5. Open Graph: ‹og:title›, ‹og:description› e ‹og:image› (esta com URL absoluta ‹https://...›).
6. ‹<link rel="canonical">› com URL absoluta ‹https://›.`,
    arquivos: {
      html: R`<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Página</title>
  <!-- TODO: viewport, description, Open Graph e canonical -->
</head>
<body>
  <h1>Cafeteria Grão Mineiro</h1>
  <p>Cafés especiais do Sul de Minas, torrados toda semana.</p>
</body>
</html>`
    },
    sol: {
      html: R`<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Cafés especiais do Sul de Minas | Grão Mineiro</title>
  <meta name="description" content="Cafés especiais do Sul de Minas torrados toda semana. Compre online com frete grátis acima de R$ 100.">
  <link rel="canonical" href="https://graomineiro.com.br/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Cafeteria Grão Mineiro">
  <meta property="og:description" content="Cafés especiais do Sul de Minas, torrados toda semana.">
  <meta property="og:image" content="https://graomineiro.com.br/og/capa.jpg">
</head>
<body>
  <h1>Cafeteria Grão Mineiro</h1>
  <p>Cafés especiais do Sul de Minas, torrados toda semana.</p>
</body>
</html>`
    },
    dica: R`Open Graph usa ‹property›, não ‹name›: ‹<meta property="og:title" content="...">›. Conte os caracteres da description: uma frase e meia costuma dar certo.`,
    testes: [
      { d: "lang e viewport", f: R`if (!/^pt(-br)?$/i.test(t.doc.documentElement.lang)) return "Coloque lang=\"pt-BR\" na tag <html>"; const v = t.doc.querySelector('meta[name="viewport"]'); return (v && /width=device-width/.test(v.content)) || "Falta o meta viewport com width=device-width"` },
      { d: "title com Grão Mineiro", f: R`return /gr[aã]o mineiro/i.test(t.doc.title) || "O <title> deve conter Grão Mineiro (atual: " + t.doc.title + ")"` },
      { d: "description entre 50 e 160 caracteres", f: R`const d = t.doc.querySelector('meta[name="description"]'); if (!d) return "Falta <meta name=\"description\">"; const n = d.content.trim().length; return (n >= 50 && n <= 160) || "A description tem " + n + " caracteres; use entre 50 e 160"` },
      { d: "og:title, og:description e og:image absoluta", f: R`const g = p => { const m = t.doc.querySelector('meta[property="og:' + p + '"]'); return m ? m.content.trim() : ""; }; if (!g("title")) return "Falta og:title (use property=, não name=)"; if (!g("description")) return "Falta og:description"; return /^https:\/\//.test(g("image")) || "og:image precisa de URL absoluta com https://"` },
      { d: "canonical absoluto", f: R`const c = t.doc.querySelector('link[rel="canonical"]'); return (c && /^https:\/\//.test(c.getAttribute("href") || "")) || "Falta <link rel=\"canonical\" href=\"https://...\">"` }
    ]
  },
  quiz: [
    { p: "Por que as tags og: precisam estar no HTML vindo do servidor?", o: ["Porque são grandes demais para o JavaScript", "Porque o navegador apaga as que o JS cria", "Porque só o servidor sabe gerar imagens de prévia", "Porque os robôs das redes sociais normalmente não executam JavaScript"], c: 3, exp: "WhatsApp, LinkedIn e afins leem só o HTML inicial. Tags inseridas por JavaScript não aparecem na prévia." },
    { p: "O que faz ‹<link rel=\"canonical\">›?", o: ["Indica a URL oficial de uma página acessível por vários endereços", "Carrega um CSS", "Bloqueia a indexação", "Redireciona o visitante para outra página"], c: 0, exp: "Evita conteúdo duplicado: buscadores consolidam a relevância na URL canônica." },
    { p: "A tag ‹meta name=\"keywords\"› ajuda no Google hoje?", o: ["Não, o Google a ignora há muitos anos", "Sim, é a mais importante", "Só se tiver mais de 50 palavras", "Só em sites com menos de 10 páginas"], c: 0, exp: "Ela foi abusada até perder o valor. Títulos, descrições, conteúdo e desempenho é que contam." }
  ],
  links: [
    { t: "MDN: o que vai no head", u: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Structuring_content/Webpage_metadata" },
    { t: "The Open Graph protocol", u: "https://ogp.me/" },
    { t: "Google Search Central: fundamentos de SEO", u: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide?hl=pt-br" },
    { t: "Next.js: Metadata", u: "https://nextjs.org/docs/app/getting-started/metadata-and-og-images" }
  ]
}
  ]
});
}
