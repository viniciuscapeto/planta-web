{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];
M.push({
  id: "comece",
  n: 0,
  t: "Comece aqui: a web em 2026",
  zona: "render",
  fase: 0,
  resumo: "Como usar a plataforma, o que mudou na web desde os tempos de PHP e jQuery, como uma página chega na tela, quem é quem no ecossistema e como montar seu ambiente.",
  aulas: [
/* ------------------------------------------------------------------ */
{
  id: "comece-1",
  t: "Como estudar nesta plataforma",
  min: 20,
  body: R`
## Para quem é isto

Esta plataforma foi pensada para dois tipos de pessoa. A primeira já programou para a web "nos velhos tempos": montou páginas com ‹<table>›, escreveu PHP misturado com HTML, usou jQuery para tudo, publicou por FTP e talvez tenha brigado com o Internet Explorer 6. A segunda está começando do zero, sabe um pouco de lógica de programação e quer chegar ao desenvolvimento web moderno sem pular etapas.

Se você **nunca programou**, faça antes o módulo **Lógica de programação do zero**, logo depois deste: ele ensina, com JavaScript no navegador, o que as outras aulas supõem que você já sabe (variáveis, condições, repetição, funções, listas). Quem já programou pode pular esse módulo ou só revisá-lo rapidamente.

Se você é do primeiro grupo, boa notícia: **quase tudo que você sabia continua valendo como base**. HTTP ainda é HTTP, HTML ainda é HTML, SQL ainda é SQL. O que mudou foi a camada de ferramentas por cima e a forma de organizar o código. Ao longo das aulas você vai ver muitas caixas "Antes × hoje" fazendo essa ponte.

>⏳ Em 2008 você abria um arquivo ‹index.php›, misturava HTML com ‹<?php echo $nome; ?>›, salvava e subia por FTP. Em 2026 você escreve componentes React em arquivos ‹.tsx›, roda um servidor de desenvolvimento que atualiza a tela sozinho a cada Ctrl+S e publica com um ‹git push›. A ideia central (gerar HTML a partir de dados) é a mesma.

## As seções da plataforma

| Seção | O que você encontra | Quando usar |
|---|---|---|
| **Planta** | Um mapa visual do desenvolvimento web dividido em zonas (HTML, CSS, JS, React, rotas, banco, deploy...) | Para se localizar: "em que parte do sistema este assunto vive?" |
| **Simulador de renderização** | Uma simulação de como a página é montada: no servidor, no navegador, na hora do build | Quando os termos CSR, SSR, SSG e Server Components começarem a se misturar |
| **Máquina do tempo** | Comparações entre o jeito antigo e o jeito atual de fazer a mesma coisa | Para traduzir o que você já sabe para o vocabulário de hoje |
| **Plano** | Uma trilha em fases, da reorientação ao projeto final | Para saber o que estudar a seguir e marcar o progresso |
| **Aulas com laboratório** | Texto, exemplos executáveis, exercício corrigido automaticamente e quiz | O dia a dia do estudo |

## Como uma aula funciona

Cada aula tem quatro partes:

1. **Explicação**, com exemplos de código. Alguns blocos são **executáveis**: você edita e vê o resultado na hora, sem instalar nada.
2. **Laboratório**: um exercício com código inicial e testes automáticos. Você escreve, aperta para testar e vê quais verificações passaram.
3. **Quiz** de três perguntas, cada uma com a explicação da resposta certa.
4. **No seu computador** (quando faz sentido): tarefas para fazer fora do navegador, como instalar o Node ou criar um projeto Next.js.

Experimente agora. O bloco abaixo é executável: troque o texto, mude a cor, aperte Rodar.

~~~live web | seu primeiro bloco executável
<h2 id="titulo">Olá, web de 2026!</h2>
<button id="b">Clique aqui</button>
<p id="saida"></p>
<style>
  #titulo { color: #2563eb; }
  button { padding: .5rem 1rem; border-radius: 8px; }
</style>
<script>
  let cliques = 0;
  document.querySelector("#b").addEventListener("click", () => {
    cliques++;
    document.querySelector("#saida").textContent = "Você clicou " + cliques + " vez(es).";
    console.log("clique número", cliques);
  });
</script>
~~~

Repare em duas coisas: o resultado aparece renderizado, e o ‹console.log› aparece no console logo abaixo. Esse console é o mesmo conceito do console do DevTools do navegador (F12), que você vai usar muito.

## Um ritmo que funciona

- **Pouco e sempre** vence muito e raramente. Uma aula por dia, com o laboratório feito, rende mais do que um fim de semana inteiro de leitura.
- **Digite o código**, não copie. Os dedos aprendem junto com a cabeça, e os erros de digitação ensinam a ler mensagens de erro.
- **Quebre os exemplos de propósito.** Apague uma chave, troque um nome, veja o que acontece. Entender o erro é metade do ofício.
- **Faça as tarefas no PC.** O navegador é ótimo para conceitos, mas o trabalho real acontece num editor, num terminal e num repositório Git.
- **Volte ao Plano** ao final de cada módulo e marque o que fez. Ver o progresso ajuda a manter o ritmo.

>💡 Quando travar num laboratório, leia a mensagem do teste que falhou com calma. Ela diz o que era esperado. Se ainda assim não sair, abra a dica. Só depois olhe a solução.

## O caminho geral

O plano tem oito fases: reorientação (este módulo), fundamentos do navegador (HTML, CSS, JavaScript), ferramentas e tipos (TypeScript, Node, Git), React, interface (Tailwind, design system), full stack com Next.js, qualidade e produção (testes, deploy, observabilidade) e um projeto final que você monta no seu computador. Não pule os fundamentos: React e Next.js ficam muito mais fáceis quando HTML, CSS e JavaScript estão firmes.

> Se você já domina algum assunto, faça direto o laboratório e o quiz da aula. Se passar com facilidade, siga em frente.
`,
  lab: {
    tipo: "js",
    enun: R`Seu primeiro laboratório é só para conhecer a mecânica.

Escreva a função ‹saudacao(nome)› que **retorna** o texto ‹"Olá, NOME! Bem-vindo à web de 2026."›, trocando NOME pelo valor recebido. Depois chame a função com o seu nome e mostre o resultado com ‹console.log›.

Exemplo: ‹saudacao("Ana")› retorna ‹"Olá, Ana! Bem-vindo à web de 2026."›`,
    arquivos: { js: R`function saudacao(nome) {
  // TODO: retorne o texto pedido (use + para juntar os pedaços)
}

// TODO: chame saudacao com o seu nome e mostre com console.log
` },
    sol: { js: R`function saudacao(nome) {
  return "Olá, " + nome + "! Bem-vindo à web de 2026.";
}

console.log(saudacao("Vinicius"));
` },
    dica: R`Junte textos com ‹+›: ‹"Olá, " + nome + "!"›. Não esqueça o ‹return›: sem ele a função devolve ‹undefined›.`,
    testes: [
      { d: "saudacao é uma função", f: R`return typeof saudacao === "function" || "Não achei a função saudacao"` },
      { d: "saudacao(\"Ana\") retorna o texto certo", f: R`const r = saudacao("Ana"); return r === "Olá, Ana! Bem-vindo à web de 2026." || "Recebi: " + JSON.stringify(r)` },
      { d: "funciona com outro nome", f: R`return saudacao("Zé") === "Olá, Zé! Bem-vindo à web de 2026." || "Teste com outro nome falhou"` },
      { d: "mostrou o resultado no console", f: R`return t.has("Bem-vindo à web de 2026.") || "Use console.log(saudacao(...)) para mostrar"` }
    ]
  },
  quiz: [
    { p: "Qual é a ordem recomendada quando você trava num laboratório?", o: ["Olhar a solução direto", "Pular para a próxima aula", "Apagar o código e recomeçar o laboratório do zero", "Ler a mensagem do teste, depois a dica, e só então a solução"], c: 3, exp: "A mensagem do teste diz o que era esperado. Resolver com a menor ajuda possível é o que fixa o aprendizado." },
    { p: "Para que serve a seção Simulador de renderização?", o: ["Para entender onde e quando a página é montada (servidor, navegador, build)", "Para escrever CSS", "Para medir a velocidade da internet", "Para comparar a velocidade de frameworks diferentes"], c: 0, exp: "Os termos CSR, SSR, SSG e Server Components descrevem onde o HTML é gerado. O simulador mostra isso visualmente." },
    { p: "Por que fazer as tarefas marcadas como \"no seu computador\"?", o: ["Porque ferramentas reais (Node, Git, Next.js, banco) rodam fora do navegador", "Porque o navegador não roda JavaScript", "Porque os laboratórios não têm correção", "Porque o site não salva o progresso dos laboratórios"], c: 0, exp: "Os blocos executáveis ensinam conceitos. Projetos reais exigem terminal, editor, Node e Git na sua máquina." }
  ],
  links: [
    { t: "MDN: aprenda desenvolvimento web", u: "https://developer.mozilla.org/pt-BR/docs/Learn" },
    { t: "Chrome DevTools: visão geral", u: "https://developer.chrome.com/docs/devtools/overview" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "comece-2",
  t: "O que mudou desde a sua época",
  min: 30,
  body: R`
## A linha do tempo em uma página

Se você parou de acompanhar a web por volta de 2008 a 2012, o susto é grande: parece outra profissão. Não é. É a mesma profissão com ferramentas muito melhores. Vamos à linha do tempo resumida.

| Época | Como se fazia | O que marcou |
|---|---|---|
| 2000–2008 | PHP, ASP, JSP gerando HTML no servidor; layout com ‹<table>›; FTP | Cada clique recarregava a página inteira |
| 2006–2014 | jQuery, AJAX com XMLHttpRequest, plugins, CSS com float e clearfix | A página começa a mudar sem recarregar |
| 2010–2016 | Backbone, AngularJS, Grunt/Gulp, Bower, Node.js chega | Aplicações inteiras no navegador (SPA) |
| 2013–2020 | React, Vue, webpack, Babel, ES2015, npm domina | Componentes e estado; build vira obrigatório |
| 2020–2026 | Next.js, Server Components, Vite, TypeScript, Tailwind, deploy por git push | O servidor volta ao centro, agora junto com o React |

Repare no movimento de pêndulo: começamos gerando tudo no servidor, fomos para tudo no navegador e hoje voltamos a gerar a maior parte no servidor, só que com componentes React e com interatividade onde precisa.

## Comparações concretas

>⏳ **Manipular a página.** Antes: ‹$("#total").text(valor)›, com jQuery para contornar diferenças entre navegadores. Hoje: o próprio navegador tem ‹document.querySelector›, ‹classList›, ‹fetch›. E, em aplicações maiores, você nem mexe no DOM à mão: descreve a interface em função do estado e o React atualiza a tela.

>⏳ **Buscar dados.** Antes: ‹new XMLHttpRequest()›, ‹onreadystatechange›, ‹readyState === 4›. Hoje: ‹const r = await fetch("/api/pedidos")›. Em Next.js, muitas vezes o componente busca os dados direto no servidor, sem API intermediária.

>⏳ **Layout.** Antes: tabelas aninhadas, ‹float: left›, ‹clearfix›, imagens espaçadoras de 1 pixel. Hoje: Flexbox e Grid, que foram feitos exatamente para layout.

>⏳ **Compatibilidade.** Antes: comentários condicionais para IE, hacks com ‹*zoom: 1›, testar em cinco navegadores. Hoje: os navegadores atualizam sozinhos e o projeto **Baseline** diz quais recursos já funcionam em todos os principais.

>⏳ **Publicar.** Antes: FileZilla, arrastar arquivos para o servidor, torcer para não sobrescrever nada. Hoje: ‹git push› dispara um pipeline (CI) que testa, gera o build e publica. Cada branch pode ganhar uma URL de pré-visualização.

>⏳ **Dependências.** Antes: baixar ‹jquery-1.4.2.min.js› e colar na pasta ‹js/›. Hoje: ‹pnpm add zod› registra a dependência no ‹package.json› com a versão exata travada num arquivo de lock.

## Veja a diferença rodando

O exemplo abaixo faz o que um site de 2009 faria com jQuery: filtra uma lista enquanto você digita. Só que com JavaScript nativo, sem biblioteca nenhuma.

~~~live web | filtro com JavaScript nativo (sem jQuery)
<input id="busca" placeholder="Filtrar linguagens..." />
<ul id="lista">
  <li>PHP</li><li>JavaScript</li><li>TypeScript</li><li>Java</li><li>Python</li><li>SQL</li>
</ul>
<script>
  const busca = document.querySelector("#busca");
  busca.addEventListener("input", () => {
    const termo = busca.value.toLowerCase();
    for (const li of document.querySelectorAll("#lista li")) {
      li.hidden = !li.textContent.toLowerCase().includes(termo);
    }
  });
  console.log("Itens na lista:", document.querySelectorAll("#lista li").length);
</script>
~~~

E aqui o mesmo raciocínio no estilo "interface como função do estado", que é o coração do React. Não se preocupe com os detalhes agora: repare que o código não procura elementos para esconder; ele **redesenha a lista** a partir do termo.

~~~live react | o mesmo filtro em React
import { useState } from "react";

const linguagens = ["PHP", "JavaScript", "TypeScript", "Java", "Python", "SQL"];

export default function App() {
  const [termo, setTermo] = useState("");
  const visiveis = linguagens.filter(l => l.toLowerCase().includes(termo.toLowerCase()));
  return (
    <div>
      <input value={termo} onChange={e => setTermo(e.target.value)} placeholder="Filtrar..." />
      <ul>{visiveis.map(l => <li key={l}>{l}</li>)}</ul>
    </div>
  );
}
~~~

## O que NÃO mudou

- **HTTP**: requisição, resposta, métodos GET e POST, códigos 200, 404, 500, cookies, cabeçalhos.
- **HTML e CSS** continuam sendo o que o navegador entende. Todo framework, no fim, gera HTML, CSS e JavaScript.
- **SQL e bancos relacionais**: PostgreSQL é hoje a escolha padrão de muitos projetos novos. Se você já trabalhou com banco de dados, esse conhecimento vale ouro no backend.
- **Separar responsabilidades**: dados, regras e apresentação. Os nomes mudaram, o princípio não.

>💡 Uma forma útil de pensar: React é o "PHP do componente". Você escreve uma função que recebe dados e devolve marcação. A diferença é que essa função pode rodar no servidor, no navegador ou nos dois.

## O vocabulário novo que você vai ouvir

- **SPA** (Single Page Application): o navegador carrega uma vez e o JavaScript troca as telas.
- **SSR** (Server-Side Rendering): o servidor gera o HTML a cada requisição. Parece PHP, e é parecido mesmo.
- **SSG** (Static Site Generation): o HTML é gerado no build e servido como arquivo estático.
- **Hidratação**: o navegador recebe o HTML pronto e o JavaScript "liga" a interatividade nele.
- **Server Components**: componentes React que rodam só no servidor e não enviam seu código para o navegador.
- **Build**: o passo que transforma seu código (TypeScript, JSX, CSS moderno) no que o navegador entende.

Cada um desses termos tem aula própria mais adiante. Por enquanto basta saber que existem.
`,
  lab: {
    tipo: "web",
    enun: R`Traduza um trecho "da sua época" para JavaScript nativo.

O código antigo (jQuery) era:

~~~js | antes (jQuery)
$("#somar").click(function () {
  var n = parseInt($("#contador").text(), 10);
  $("#contador").text(n + 1);
});
~~~

Na aba JS, sem jQuery, faça o botão ‹#somar› aumentar em 1 o número exibido em ‹#contador› a cada clique. Use ‹document.querySelector› e ‹addEventListener›. Use ‹const› ou ‹let›, não ‹var›.`,
    arquivos: {
      html: R`<p>Contador: <strong id="contador">0</strong></p>
<button id="somar">+1</button>`,
      js: R`// TODO: selecione o botão e o contador com document.querySelector
// TODO: no clique, leia o número atual, some 1 e escreva de volta
`
    },
    sol: {
      html: R`<p>Contador: <strong id="contador">0</strong></p>
<button id="somar">+1</button>`,
      js: R`const botao = document.querySelector("#somar");
const contador = document.querySelector("#contador");

botao.addEventListener("click", () => {
  const n = Number(contador.textContent);
  contador.textContent = n + 1;
});
`
    },
    dica: R`‹contador.textContent› lê e escreve o texto. ‹Number("3")› vira 3. Sem a conversão, ‹"3" + 1› vira ‹"31"›.`,
    testes: [
      { d: "começa em 0", f: R`return t.text("#contador") === "0" || "O contador deveria começar em 0"` },
      { d: "um clique vira 1", f: R`await t.click("#somar"); return t.text("#contador") === "1" || "Depois de 1 clique: " + t.text("#contador")` },
      { d: "mais dois cliques viram 3 (soma, não concatena)", f: R`await t.click("#somar"); await t.click("#somar"); return t.text("#contador") === "3" || "Esperava 3, veio " + t.text("#contador") + ". Converteu o texto para número?"` },
      { d: "não usa jQuery nem var", f: R`const js = t.src.js || ""; if (/\$\(/.test(js)) return "Nada de $(...): use document.querySelector"; if (/\bvar\s/.test(js)) return "Troque var por const ou let"; return true` }
    ]
  },
  quiz: [
    { p: "Qual destas é a forma moderna de buscar dados de uma API no navegador?", o: ["await fetch(url)", "new XMLHttpRequest()", "$.ajax(url)", "document.load(url)"], c: 0, exp: "fetch é nativo, baseado em Promises e funciona com async/await. XMLHttpRequest ainda existe, mas ninguém escreve código novo com ele." },
    { p: "O que a \"hidratação\" faz?", o: ["Liga a interatividade JavaScript num HTML que já veio pronto do servidor", "Comprime as imagens", "Atualiza o banco de dados", "Converte o JavaScript em HTML no navegador"], c: 0, exp: "O servidor manda HTML pronto (rápido de exibir) e depois o JavaScript anexa os eventos e o estado aos elementos." },
    { p: "Qual destas coisas praticamente NÃO mudou desde 2008?", o: ["A forma de publicar (FTP)", "O jeito de fazer layout com tabelas", "O jeito de guardar sessão no servidor com PHP", "O protocolo HTTP e seus métodos e códigos"], c: 3, exp: "HTTP com GET, POST, cabeçalhos e códigos de status continua a base de tudo. Publicação e layout mudaram muito." }
  ],
  links: [
    { t: "web.dev: Baseline", u: "https://web.dev/baseline" },
    { t: "MDN: Fetch API", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API" },
    { t: "You might not need jQuery", u: "https://youmightnotneedjquery.com/" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "comece-3",
  t: "Como uma página chega na tela",
  min: 35,
  body: R`
## Do endereço aos pixels

Entender esse caminho é o que separa "copiar receita" de "saber o que está fazendo". Todo o resto (SSR, cache, performance, hidratação) é uma variação deste fluxo.

1. **URL**. Você digita ‹https://loja.com.br/produtos?pagina=2›. O navegador separa protocolo, domínio, caminho e parâmetros.
2. **DNS**. O domínio vira um endereço IP. Pode vir do cache do navegador, do sistema operacional ou de um servidor DNS.
3. **Conexão**. TCP (ou QUIC, no HTTP/3) e o aperto de mão TLS que garante o cadeado do HTTPS.
4. **Requisição HTTP**. ‹GET /produtos?pagina=2› com cabeçalhos (cookies, idioma, o que o navegador aceita).
5. **Resposta**. Código de status (200, 301, 404...), cabeçalhos (tipo de conteúdo, regras de cache) e o corpo, normalmente HTML.
6. **Parse do HTML → DOM**. O navegador lê o HTML de cima para baixo e monta uma árvore de objetos: o **DOM** (Document Object Model).
7. **CSS → CSSOM**. Cada ‹<link rel="stylesheet">› e ‹<style>› vira outra árvore de regras.
8. **Árvore de renderização, layout e pintura**. DOM + CSSOM decidem o que aparece; o **layout** calcula posição e tamanho de cada caixa; a **pintura** (paint) transforma isso em pixels; a **composição** junta as camadas na tela.
9. **JavaScript**. Scripts podem ler e alterar o DOM e o CSSOM, o que pode disparar novo layout e nova pintura.

>⏳ Em 2008 o passo 5 quase sempre devolvia HTML gerado por PHP ou ASP, e o passo 9 era um jQuery pequeno. Nos anos 2010 muitas SPAs devolviam um HTML quase vazio (‹<div id="app"></div>›) e o JavaScript montava tudo no passo 9, o que deixava a primeira exibição lenta. Hoje o padrão é o servidor mandar HTML completo de novo, e o JavaScript só **hidratar** as partes interativas.

## O DOM é uma árvore viva

O HTML é texto. O DOM é o que o navegador constrói a partir dele, e é o DOM que o JavaScript manipula. Rode o bloco abaixo: ele percorre a árvore e imprime cada elemento com recuo.

~~~live web | percorrendo o DOM
<header>
  <h1>Loja</h1>
  <nav><a href="#">Início</a> <a href="#">Produtos</a></nav>
</header>
<main>
  <article><h2>Cadeira</h2><p>R$ 450</p></article>
</main>
<script>
  function mostrar(no, nivel) {
    console.log("  ".repeat(nivel) + no.tagName.toLowerCase());
    for (const filho of no.children) mostrar(filho, nivel + 1);
  }
  mostrar(document.body, 0);
</script>
~~~

Note que o ‹script› também aparece na árvore: ele é um elemento como qualquer outro.

## Bloqueios: por que a ordem importa

O parser de HTML para quando encontra um ‹<script>› comum: baixa, executa e só depois continua. Por isso, antigamente, a recomendação era colocar scripts no fim do ‹body›. Hoje existem atributos para isso:

| Forma | Baixa | Executa | Uso típico |
|---|---|---|---|
| ‹<script src>› | bloqueando | na hora | quase nunca, hoje |
| ‹<script defer src>› | em paralelo | depois do parse, na ordem | scripts da página |
| ‹<script async src>› | em paralelo | assim que chegar | analytics, coisas independentes |
| ‹<script type="module" src>› | em paralelo | como ‹defer› | código moderno com import |

O CSS também bloqueia a pintura: o navegador não mostra nada até ter o CSS da página, para não exibir conteúdo sem estilo e depois "pular".

## Mudando o DOM e vendo o efeito

O JavaScript pode criar elementos a qualquer momento. Cada mudança pode causar novo layout. Mexa no exemplo e aumente o número de itens.

~~~live web | criando elementos
<ul id="lista"></ul>
<script>
  const lista = document.querySelector("#lista");
  const nomes = ["DNS", "HTTP", "DOM", "CSSOM", "Layout", "Paint"];
  for (const nome of nomes) {
    const li = document.createElement("li");
    li.textContent = nome;
    lista.append(li);
  }
  console.log("Total de itens:", lista.children.length);
</script>
~~~

## Onde o HTML é gerado: o resumo que você vai rever muitas vezes

| Estratégia | Quem gera o HTML | Quando | Equivalente antigo |
|---|---|---|---|
| CSR (client-side) | o JavaScript no navegador | depois de baixar o JS | a SPA dos anos 2010 |
| SSR | o servidor | a cada requisição | PHP, ASP clássico |
| SSG | o build | uma vez, antes do deploy | gerar HTML estático e subir por FTP |
| Server Components | o servidor, por componente | a cada requisição ou em cache | um PHP que só manda o resultado, nunca o código |

Em todas, depois que o HTML chega, partes interativas são **hidratadas**: o React percorre o HTML existente e anexa estado e eventos, em vez de recriar tudo.

>💡 Abra o DevTools (F12) em qualquer site, aba **Network**, e recarregue. Você vê cada requisição, o tempo de DNS, conexão e download. Na aba **Elements**, vê o DOM atual, que pode ser diferente do HTML original se o JavaScript mexeu nele.

>! "Ver código-fonte" (Ctrl+U) mostra o HTML que veio do servidor. A aba Elements mostra o DOM depois do JavaScript. Quando eles diferem muito, a página depende de renderização no cliente.
`,
  lab: {
    tipo: "web",
    enun: R`Use JavaScript para alterar o DOM depois que a página carregou.

Na aba JS:
1. Crie um elemento ‹p› com o texto **Criado pelo JavaScript** e coloque-o dentro de ‹#saida›.
2. Adicione a classe ‹destaque› a esse parágrafo.
3. Mostre no console quantos elementos ‹li› existem na página (use ‹document.querySelectorAll›), no formato ‹itens: 3›.`,
    arquivos: {
      html: R`<ul><li>DNS</li><li>HTTP</li><li>DOM</li></ul>
<div id="saida"></div>`,
      css: R`.destaque { color: #b45309; font-weight: bold; }`,
      js: R`// TODO 1: crie o <p> com document.createElement e coloque em #saida
// TODO 2: adicione a classe "destaque"
// TODO 3: console.log("itens:", ...)
`
    },
    sol: {
      html: R`<ul><li>DNS</li><li>HTTP</li><li>DOM</li></ul>
<div id="saida"></div>`,
      css: R`.destaque { color: #b45309; font-weight: bold; }`,
      js: R`const p = document.createElement("p");
p.textContent = "Criado pelo JavaScript";
p.classList.add("destaque");
document.querySelector("#saida").append(p);

console.log("itens:", document.querySelectorAll("li").length);
`
    },
    dica: R`‹document.createElement("p")› cria; ‹elemento.textContent = "..."› põe o texto; ‹pai.append(filho)› insere; ‹elemento.classList.add("x")› põe a classe.`,
    testes: [
      { d: "existe um p dentro de #saida", f: R`return !!t.$("#saida p") || "Não achei um <p> dentro de #saida"` },
      { d: "o texto está certo", f: R`return t.text("#saida p") === "Criado pelo JavaScript" || "Texto encontrado: " + t.text("#saida p")` },
      { d: "tem a classe destaque (e o estilo aplicou)", f: R`const p = t.$("#saida p"); return (p && p.classList.contains("destaque") && t.css("#saida p", "fontWeight") === "700") || "O parágrafo precisa da classe destaque"` },
      { d: "logou a quantidade de itens", f: R`return t.has(/itens:?\s*3/) || "Esperava ver 'itens: 3' no console"` }
    ]
  },
  quiz: [
    { p: "O que é o DOM?", o: ["O arquivo HTML no servidor", "Um banco de dados do navegador", "A árvore de objetos que o navegador monta a partir do HTML e que o JavaScript manipula", "O CSS já aplicado, pronto para desenhar a página"], c: 2, exp: "O HTML é texto; o DOM é a estrutura viva em memória. Quando o JS muda o DOM, a tela é atualizada." },
    { p: "Qual a diferença entre ‹defer› e ‹async› num script?", o: ["‹defer› baixa o script só depois do HTML; ‹async› baixa junto", "defer executa depois do parse e na ordem; async executa assim que baixar, sem ordem garantida", "async só funciona em HTTPS", "Nenhuma: as duas executam o script na mesma hora"], c: 1, exp: "Ambos baixam em paralelo. defer preserva a ordem e espera o HTML terminar; async roda assim que chega." },
    { p: "Na hidratação, o React...", o: ["Recria toda a página do zero", "Envia o HTML de volta para o servidor", "Anexa estado e eventos ao HTML que já veio do servidor", "Troca o HTML do servidor por uma versão gerada no navegador"], c: 2, exp: "Hidratar é reaproveitar o HTML existente e só ligar a interatividade, por isso a página aparece rápido." }
  ],
  links: [
    { t: "MDN: como os navegadores funcionam", u: "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work" },
    { t: "MDN: introdução ao DOM", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/Document_Object_Model/Introduction" },
    { t: "web.dev: renderização na web", u: "https://web.dev/articles/rendering-on-the-web" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "comece-4",
  t: "O ecossistema: quem é quem",
  min: 30,
  body: R`
## Muitos nomes, poucas funções

O ecossistema JavaScript assusta pela quantidade de nomes. A boa notícia: cada nome ocupa um papel, e os papéis são poucos. Quando aparecer uma ferramenta nova, pergunte "que papel ela ocupa?" e ela se encaixa no mapa.

| Ferramenta | Para que serve | Equivalente antigo |
|---|---|---|
| **Node.js** | Roda JavaScript fora do navegador: servidores, scripts, ferramentas de build | o interpretador PHP, o IIS rodando ASP |
| **npm / pnpm** | Gerenciador de pacotes: instala e versiona dependências | baixar .zip de bibliotecas, PEAR, Bower |
| **package.json** | Lista dependências e scripts do projeto | um README com "copie estes arquivos" |
| **TypeScript** | JavaScript com tipos, checados antes de rodar | Java/C# na disciplina de tipos; ninguém tinha isso no front |
| **React** | Biblioteca para montar interfaces com componentes | jQuery + templates, partials do PHP |
| **Next.js** | Framework full stack sobre o React: rotas, servidor, build, cache | um framework PHP (Laravel) + o servidor web |
| **Vite** | Servidor de desenvolvimento rápido e build para apps no navegador | Grunt/Gulp, webpack configurado à mão |
| **Turbopack** | Bundler do Next.js, padrão nas versões atuais | webpack |
| **Tailwind CSS** | Classes utilitárias de CSS direto no HTML | Bootstrap, arquivos CSS gigantes |
| **ESLint / Biome** | Apontam erros e más práticas no código | JSLint, revisão de código manual |
| **Prettier / Biome** | Formatam o código automaticamente | discussões sobre tabs × espaços |
| **Vitest / Playwright** | Testes unitários / testes no navegador real | testar clicando à mão, Selenium |
| **Git + GitHub** | Versionamento e colaboração | SVN, pastas ‹site_v2_final_AGORA_VAI› |
| **Vercel** (e similares) | Hospedagem com deploy automático a cada git push | hospedagem compartilhada + FTP |
| **PostgreSQL** | Banco relacional | o mesmo, ou MySQL / SQL Server |
| **Drizzle / Prisma** | ORM: acessa o banco com TypeScript tipado | ADO, PDO, Hibernate |
| **Zod** | Valida dados (formulários, APIs) com esquemas | ‹if (empty($_POST['email']))› espalhado |

>⏳ Em 2010 você colocava ‹<script src="jquery.js">› e pronto: zero ferramentas. Hoje um projeto novo tem um passo de **build** obrigatório (TypeScript e JSX precisam ser transformados). Parece complicação, mas o comando ‹pnpm create next-app› já entrega tudo configurado.

## As camadas, de baixo para cima

1. **Plataforma**: o navegador (HTML, CSS, JS, APIs web) e o Node.js no servidor.
2. **Linguagem**: JavaScript, com TypeScript por cima.
3. **Biblioteca de UI**: React.
4. **Framework**: Next.js (ou alternativas como Remix/React Router, Astro, SvelteKit, Nuxt).
5. **Estilo**: CSS moderno, quase sempre com Tailwind por cima.
6. **Dados**: PostgreSQL + ORM + validação.
7. **Ferramentas**: pnpm, Git, ESLint/Biome, testes.
8. **Infraestrutura**: Vercel, Docker, CI.

Esta plataforma segue mais ou menos essa ordem.

## O package.json, o coração do projeto

Todo projeto Node tem um ‹package.json›. Ele é só um JSON, e você pode lê-lo como qualquer objeto. Rode e modifique:

~~~live js | lendo um package.json
const pkg = {
  name: "minha-loja",
  version: "0.1.0",
  scripts: { dev: "next dev", build: "next build", start: "next start", test: "vitest" },
  dependencies: { next: "^16.0.0", react: "^19.0.0", "react-dom": "^19.0.0", zod: "^4.0.0" },
  devDependencies: { typescript: "^5.0.0", vitest: "^3.0.0", tailwindcss: "^4.0.0" }
};

console.log("Projeto:", pkg.name);
console.log("Scripts disponíveis:", Object.keys(pkg.scripts));
console.log("Dependências de produção:", Object.keys(pkg.dependencies).length);
console.log("Ferramentas de desenvolvimento:", Object.keys(pkg.devDependencies));
~~~

- ‹scripts›: comandos do projeto. ‹pnpm dev› roda ‹next dev›, ‹pnpm build› roda ‹next build›.
- ‹dependencies›: o que a aplicação precisa para funcionar.
- ‹devDependencies›: o que só é usado durante o desenvolvimento (tipos, testes, lint).
- ‹^19.0.0›: "aceite atualizações compatíveis da 19". As versões exatas ficam no arquivo de lock (‹pnpm-lock.yaml›), que vai para o Git.

>! Nunca edite a pasta ‹node_modules› nem a coloque no Git. Ela é gerada pelo ‹pnpm install› a partir do ‹package.json› e do lock.

## npm, pnpm, yarn... qual usar?

Os três fazem a mesma coisa. O **npm** vem junto com o Node. O **pnpm** é mais rápido e economiza disco (guarda cada pacote uma vez só e faz links). Nesta plataforma usamos pnpm, mas os comandos se traduzem quase um para um: ‹npm install› ↔ ‹pnpm install›, ‹npm run dev› ↔ ‹pnpm dev›, ‹npx› ↔ ‹pnpm dlx›.

## React × Next.js: a confusão mais comum

**React** só sabe transformar dados em interface. Ele não sabe de rotas, servidor, banco ou deploy. **Next.js** é um framework que usa o React e acrescenta: rotas baseadas em pastas, renderização no servidor, Server Components, Server Actions (funções do servidor chamadas pelo formulário), cache, otimização de imagens e build. Comparando com o mundo antigo: React é a camada de templates; Next.js é o framework inteiro.

>💡 Quando não precisar de servidor (um painel interno que consome uma API pronta, por exemplo), **Vite + React** é uma opção mais simples que o Next.js.
`,
  lab: {
    tipo: "js",
    enun: R`Escreva a função ‹todasDependencias(pkg)› que recebe um objeto no formato de ‹package.json› e **retorna um array com os nomes** de todas as dependências (‹dependencies› e ‹devDependencies› juntas), **em ordem alfabética**.

Cuidados:
- um dos dois campos pode não existir no objeto;
- se não houver nenhum, retorne um array vazio.

Exemplo: ‹{ dependencies: { react: "^19" }, devDependencies: { vitest: "^3", eslint: "^9" } }› → ‹["eslint", "react", "vitest"]›.`,
    arquivos: { js: R`function todasDependencias(pkg) {
  // TODO: junte as chaves de pkg.dependencies e pkg.devDependencies
  // TODO: ordene e retorne
  return [];
}

console.log(todasDependencias({ dependencies: { react: "^19" }, devDependencies: { vitest: "^3", eslint: "^9" } }));
` },
    sol: { js: R`function todasDependencias(pkg) {
  const prod = Object.keys(pkg.dependencies || {});
  const dev = Object.keys(pkg.devDependencies || {});
  return [...prod, ...dev].sort();
}

console.log(todasDependencias({ dependencies: { react: "^19" }, devDependencies: { vitest: "^3", eslint: "^9" } }));
` },
    dica: R`‹Object.keys(obj)› devolve os nomes das chaves. ‹obj.campo || {}› evita erro quando o campo não existe. ‹[...a, ...b]› junta dois arrays e ‹.sort()› ordena textos.`,
    testes: [
      { d: "exemplo do enunciado", f: R`const r = todasDependencias({ dependencies: { react: "^19" }, devDependencies: { vitest: "^3", eslint: "^9" } }); return JSON.stringify(r) === '["eslint","react","vitest"]' || "Recebi " + JSON.stringify(r)` },
      { d: "sem devDependencies", f: R`const r = todasDependencias({ dependencies: { zod: "^4", next: "^16" } }); return JSON.stringify(r) === '["next","zod"]' || "Recebi " + JSON.stringify(r)` },
      { d: "sem nenhuma dependência", f: R`const r = todasDependencias({ name: "vazio" }); return Array.isArray(r) && r.length === 0 || "Esperava [] e recebi " + JSON.stringify(r)` }
    ]
  },
  quiz: [
    { p: "Qual é a relação entre React e Next.js?", o: ["São concorrentes", "React é o backend do Next.js", "Next.js é um framework que usa o React e acrescenta rotas, servidor, cache e build", "Next.js é uma versão nova do React, que o substitui"], c: 2, exp: "React cuida da interface. Next.js monta a aplicação em volta: rotas, renderização no servidor, Server Actions e mais." },
    { p: "Para que serve o Node.js?", o: ["Para estilizar páginas", "É um banco de dados", "Para rodar JavaScript fora do navegador", "Para compilar páginas HTML em CSS"], c: 2, exp: "Node executa JavaScript no servidor e na sua máquina: é a base de servidores, ferramentas de build e gerenciadores de pacotes." },
    { p: "O que deve ir para o Git?", o: ["A pasta node_modules", "Nenhum dos dois", "O package.json e o arquivo de lock", "A pasta .next com o build"], c: 2, exp: "package.json e o lock descrevem exatamente o que instalar; node_modules é recriado com pnpm install." }
  ],
  links: [
    { t: "Node.js: documentação", u: "https://nodejs.org/pt" },
    { t: "pnpm: motivação", u: "https://pnpm.io/motivation" },
    { t: "react.dev", u: "https://react.dev" },
    { t: "Next.js: documentação", u: "https://nextjs.org/docs" }
  ]
},
/* ------------------------------------------------------------------ */
{
  id: "comece-5",
  t: "Montando seu ambiente",
  min: 40,
  body: R`
## O kit básico

Para acompanhar a parte prática você precisa de quatro coisas instaladas. Todas são gratuitas e funcionam em Windows, macOS e Linux.

| Ferramenta | Para quê | Como conferir |
|---|---|---|
| **VS Code** | Editor de código (com terminal embutido) | abrir o programa |
| **Node.js 24 LTS** | Rodar JavaScript fora do navegador | ‹node --version› |
| **pnpm** | Gerenciador de pacotes | ‹pnpm --version› |
| **Git** | Controle de versão | ‹git --version› |

LTS significa *Long Term Support*: a versão estável, com correções por bastante tempo. Prefira sempre a LTS para trabalhar.

>⏳ Antes: Dreamweaver ou Notepad++, um XAMPP/WAMP com Apache + PHP + MySQL e um cliente FTP. Hoje: VS Code, Node e Git. O "servidor local" é um comando (‹pnpm dev›) que sobe em ‹http://localhost:3000› e recarrega a tela a cada vez que você salva.

## O terminal deixa de ser opcional

Quase tudo no desenvolvimento moderno começa por um comando. No Windows, use o terminal integrado do VS Code (Ctrl+') com PowerShell. Os comandos que você mais vai usar:

~~~bash | comandos do dia a dia
node --version           # confere o Node
pnpm create next-app     # cria um projeto Next.js
pnpm install             # instala as dependências do package.json
pnpm dev                 # sobe o servidor de desenvolvimento
pnpm build               # gera a versão de produção
git status               # o que mudou desde o último commit
git add . ; git commit -m "mensagem"
git push                 # envia para o GitHub (e dispara o deploy)
~~~

## Instalando o pnpm pelo Corepack

O Node vem com o **Corepack**, que ativa o pnpm na versão certa para cada projeto. Em vez de instalar o pnpm globalmente à mão, faça:

~~~bash | ativar o pnpm
corepack enable
pnpm --version
~~~

Se o Corepack não estiver disponível na sua versão do Node, ‹npm install -g pnpm› resolve.

>! Em redes corporativas com proxy, o ‹pnpm install› pode falhar com erro de certificado ou de conexão. Configure o proxy (‹pnpm config set proxy http://...›) ou estude em casa. Não desligue a verificação de certificados como "solução" permanente.

## Extensões úteis do VS Code

- **ESLint**: mostra problemas de código enquanto você digita.
- **Prettier** ou **Biome**: formata o arquivo ao salvar.
- **Tailwind CSS IntelliSense**: autocompleta as classes do Tailwind.
- **Error Lens**: mostra os erros na própria linha.
- **GitLens** (opcional): mostra quem alterou cada linha e quando.

Ative "Format on Save" nas configurações (Ctrl+,) e nunca mais discuta formatação.

## Configurando o Git pela primeira vez

O Git precisa saber quem você é para assinar os commits:

~~~bash | identidade do Git
git config --global user.name "Seu Nome"
git config --global user.email "voce@exemplo.com"
git config --global init.defaultBranch main
~~~

Crie também uma conta no GitHub: é lá que ficam seus repositórios e de onde a Vercel faz o deploy.

## O navegador como ferramenta

O DevTools (F12) é seu segundo editor. As abas mais importantes:

- **Elements**: o DOM atual e o CSS aplicado a cada elemento. Dá para editar ao vivo.
- **Console**: mensagens, erros e um lugar para testar JavaScript.
- **Network**: cada requisição, com tempo, tamanho e cabeçalhos.
- **Application**: cookies, localStorage, service workers.
- **Lighthouse / Performance**: medições de desempenho e acessibilidade.

Teste aqui mesmo o que o navegador informa sobre o ambiente:

~~~live js | o que o navegador sabe sobre você
console.log("Idioma:", navigator.language);
console.log("Fuso horário:", Intl.DateTimeFormat().resolvedOptions().timeZone);
console.log("Agora:", new Date().toLocaleString("pt-BR"));
console.log("Tela:", screen.width + "x" + screen.height);
~~~

## Organização de pastas

Crie uma pasta só para estudos, por exemplo ‹C:\dev\estudos›, fora de pastas sincronizadas (OneDrive pode travar arquivos do ‹node_modules›). Um projeto por pasta, cada um com seu próprio repositório Git.

>💡 Se o computador da empresa bloquear instalações, quase tudo dos módulos 1 a 8 funciona dentro desta plataforma. Deixe as tarefas "no seu computador" para quando tiver uma máquina liberada.
`,
  lab: {
    tipo: "js",
    enun: R`Antes de começar o curso, um script confere se a sua máquina está pronta. Ele já rodou os três comandos e guardou a saída de cada um em ‹saidas›. Escreva ‹conferirAmbiente(saidas)›, que devolve a **lista de problemas** (vazia se estiver tudo certo), nesta ordem:

1. **Node**: a saída é como ‹v24.11.0›. Se faltar (‹null›), o problema é ‹"Node não instalado"›. Se a versão principal for menor que 24, ‹"Node 22 é antigo: instale o 24 LTS"› (com o número que veio). Se for 24 ou mais mas **ímpar** (as ímpares não são LTS), ‹"Node 25 não é LTS: use uma versão par"›.
2. **pnpm**: a saída é como ‹10.20.0›. Se faltar, ‹"pnpm não instalado: rode corepack enable"›. Se a principal for menor que 10, ‹"pnpm 9 é antigo: atualize para o 10"›.
3. **Git**: a saída é como ‹git version 2.51.0.windows.1›. Se faltar, ‹"Git não instalado"›.

Dica de leitura: ‹"v24.11.0".replace("v", "").split(".")› dá ‹["24", "11", "0"]›, e ‹Number("24")› dá 24.`,
    arquivos: { js: R`function conferirAmbiente(saidas) {
  const problemas = [];
  // TODO: Node, pnpm e Git, nesta ordem
  return problemas;
}

const minhaMaquina = { node: "v24.11.0", pnpm: "10.20.0", git: "git version 2.51.0.windows.1" };
console.log(conferirAmbiente(minhaMaquina));
console.log(conferirAmbiente({ node: "v22.12.0", pnpm: null, git: null }));
` },
    sol: { js: R`function principal(versao) {
  return Number(versao.replace("v", "").split(".")[0]);
}

function conferirAmbiente(saidas) {
  const problemas = [];
  if (!saidas.node) problemas.push("Node não instalado");
  else {
    const n = principal(saidas.node);
    if (n < 24) problemas.push("Node " + n + " é antigo: instale o 24 LTS");
    else if (n % 2 === 1) problemas.push("Node " + n + " não é LTS: use uma versão par");
  }
  if (!saidas.pnpm) problemas.push("pnpm não instalado: rode corepack enable");
  else if (principal(saidas.pnpm) < 10) problemas.push("pnpm " + principal(saidas.pnpm) + " é antigo: atualize para o 10");
  if (!saidas.git) problemas.push("Git não instalado");
  return problemas;
}

const minhaMaquina = { node: "v24.11.0", pnpm: "10.20.0", git: "git version 2.51.0.windows.1" };
console.log(conferirAmbiente(minhaMaquina));
console.log(conferirAmbiente({ node: "v22.12.0", pnpm: null, git: null }));
` },
    dica: R`Crie uma função ‹principal(versao)› que devolve ‹Number(versao.replace("v", "").split(".")[0])›. Para o Node: ‹if (!saidas.node)› → não instalado; senão compare ‹n < 24› e depois ‹n % 2 === 1› (ímpar). O pnpm é igual, com 10. O Git só precisa existir.`,
    testes: [
      { d: "Máquina pronta: nenhum problema", f: R`const r = conferirAmbiente({ node: "v24.11.0", pnpm: "10.20.0", git: "git version 2.51.0.windows.1" }); return (Array.isArray(r) && r.length === 0) || "Com Node 24, pnpm 10 e Git, a lista deveria vir vazia. Veio: " + JSON.stringify(r)` },
      { d: "Node antigo ou não LTS", f: R`const a = conferirAmbiente({ node: "v22.12.0", pnpm: "10.1.0", git: "git version 2.40.0" }); if (JSON.stringify(a) !== JSON.stringify(["Node 22 é antigo: instale o 24 LTS"])) return "Com Node v22.12.0, esperava ['Node 22 é antigo: instale o 24 LTS']. Veio: " + JSON.stringify(a); const b = conferirAmbiente({ node: "v25.2.1", pnpm: "10.1.0", git: "git version 2.40.0" }); return JSON.stringify(b) === JSON.stringify(["Node 25 não é LTS: use uma versão par"]) || "Com Node v25.2.1 (ímpar), esperava ['Node 25 não é LTS: use uma versão par']. Veio: " + JSON.stringify(b)` },
      { d: "Node 26 (par e mais novo) também serve", f: R`const r = conferirAmbiente({ node: "v26.0.0", pnpm: "11.0.0", git: "git version 2.52.0" }); return r.length === 0 || "Node 26 e pnpm 11 são mais novos e servem. Veio: " + JSON.stringify(r)` },
      { d: "pnpm ausente ou antigo", f: R`const a = conferirAmbiente({ node: "v24.1.0", pnpm: null, git: "git version 2.40.0" }); if (JSON.stringify(a) !== JSON.stringify(["pnpm não instalado: rode corepack enable"])) return "Sem pnpm, esperava ['pnpm não instalado: rode corepack enable']. Veio: " + JSON.stringify(a); const b = conferirAmbiente({ node: "v24.1.0", pnpm: "9.15.4", git: "git version 2.40.0" }); return JSON.stringify(b) === JSON.stringify(["pnpm 9 é antigo: atualize para o 10"]) || "Com pnpm 9.15.4, esperava ['pnpm 9 é antigo: atualize para o 10']. Veio: " + JSON.stringify(b)` },
      { d: "Tudo faltando, na ordem Node, pnpm, Git", f: R`const r = conferirAmbiente({ node: null, pnpm: null, git: null }); return JSON.stringify(r) === JSON.stringify(["Node não instalado", "pnpm não instalado: rode corepack enable", "Git não instalado"]) || "Esperava os três problemas, na ordem Node, pnpm, Git. Veio: " + JSON.stringify(r)` },
    ],
  },
  quiz: [
    { p: "Por que preferir a versão LTS do Node?", o: ["Porque é a estável, com suporte e correções por mais tempo", "Porque é a mais nova", "Porque é a única gratuita", "Porque instala sozinha o pnpm e o Git"], c: 0, exp: "LTS (Long Term Support) é a linha recomendada para trabalho: estável e mantida por bastante tempo." },
    { p: "Qual comando sobe o servidor de desenvolvimento de um projeto Next.js com pnpm?", o: ["pnpm build", "pnpm dev", "git push", "pnpm start"], c: 1, exp: "pnpm dev roda o script \"dev\" do package.json, que em projetos Next.js é \"next dev\"." },
    { p: "O que o Corepack faz?", o: ["Compila TypeScript", "Faz deploy na Vercel", "Ativa gerenciadores de pacotes como o pnpm na versão definida pelo projeto", "Atualiza o Node.js para a versão LTS"], c: 2, exp: "Corepack vem com o Node e gerencia pnpm/yarn, respeitando o campo packageManager do package.json." }
  ],
  pc: [
    "Instale o **VS Code** (code.visualstudio.com) e abra o terminal integrado com Ctrl+'.",
    "Instale o **Node.js 24 LTS** (nodejs.org) e confira com ‹node --version›.",
    "Rode ‹corepack enable› e depois ‹pnpm --version›.",
    "Instale o **Git** (git-scm.com), configure ‹user.name› e ‹user.email› e crie uma conta no GitHub.",
    "Instale as extensões ESLint, Prettier (ou Biome), Tailwind CSS IntelliSense e Error Lens. Ative *Format on Save*.",
    "Crie a pasta ‹C:\\dev\\estudos› e, dentro dela, rode ‹pnpm create vite@latest ola --template react-ts›, depois ‹cd ola›, ‹pnpm install› e ‹pnpm dev›. Abra o endereço mostrado no terminal.",
    "Com o servidor rodando, edite ‹src/App.tsx›, salve e veja a página atualizar sozinha."
  ],
  links: [
    { t: "Node.js: download", u: "https://nodejs.org/pt/download" },
    { t: "pnpm: instalação", u: "https://pnpm.io/installation" },
    { t: "VS Code: documentação", u: "https://code.visualstudio.com/docs" },
    { t: "Git: primeiros passos", u: "https://git-scm.com/book/pt-br/v2/Come%C3%A7ando-Configura%C3%A7%C3%A3o-Inicial-do-Git" }
  ]
}
  ]
});
}
