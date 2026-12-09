{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];

/* API falsa usada no laboratório de classe → função (atrasos diferentes para provocar corrida) */
const SETUP_USUARIOS = R`
(function () {
  var USUARIOS = {
    1: { id: 1, nome: "Ana Souza", cidade: "Recife", atraso: 150 },
    2: { id: 2, nome: "Bruno Lima", cidade: "Curitiba", atraso: 300 },
    3: { id: 3, nome: "Carla Dias", cidade: "Manaus", atraso: 900 }
  };
  window.fetch = function (url) {
    var m = String(url).match(/\/api\/usuarios\/(\d+)/);
    var u = m ? USUARIOS[Number(m[1])] : null;
    return new Promise(function (ok) {
      setTimeout(function () {
        var h = { "Content-Type": "application/json" };
        if (u) ok(new Response(JSON.stringify({ id: u.id, nome: u.nome, cidade: u.cidade }), { status: 200, headers: h }));
        else ok(new Response(JSON.stringify({ erro: "Não encontrado" }), { status: 404, headers: h }));
      }, u ? u.atraso : 100);
    });
  };
})();
`;

/* "Plugin jQuery" simulado para o laboratório de ilhas */
const SETUP_WIDGET = R`
(function () {
  window.__vivos = 0;
  window.WidgetLegado = function (el, op) {
    op = op || {};
    var valor = op.valor || 0;
    var box = document.createElement("div");
    box.className = "widget-legado";
    box.style.cssText = "border:2px dashed #b45309;padding:8px;margin:8px 0;background:#fff7ed";
    var span = document.createElement("span");
    span.className = "wl-valor";
    var btn = document.createElement("button");
    btn.className = "wl-mais";
    btn.textContent = "+1 (legado)";
    btn.style.marginLeft = "8px";
    function pinta() { span.textContent = "Legado: " + valor; }
    btn.addEventListener("click", function () { valor++; pinta(); if (op.aoMudar) op.aoMudar(valor); });
    box.appendChild(span); box.appendChild(btn);
    el.appendChild(box);
    window.__vivos++;
    pinta();
    return {
      definirValor: function (v) { valor = v; pinta(); },
      destruir: function () { box.remove(); window.__vivos--; }
    };
  };
})();
`;

M.push({
  id: "legado",
  n: 14,
  t: "Código legado e código alheio",
  zona: "qualidade",
  fase: 6,
  resumo: "O que você encontra no primeiro emprego: componentes de classe, Error Boundaries, Next com Pages Router, Redux, jQuery convivendo com React, repositórios desconhecidos e Git em equipe.",
  aulas: [

/* ------------------------------------------------------------------ */
{
  id: "legado-1",
  t: "Por que estudar código legado",
  min: 25,
  body: R`
## O emprego real não começa num projeto novo

Os módulos anteriores ensinaram o jeito de 2026: React 19 com funções e hooks, Next.js 16 com App Router, Server Components, TanStack Query. É o certo para começar algo hoje. Só que, no primeiro emprego, a chance de você **criar** um projeto do zero é pequena. O mais comum é cair num sistema que já existe, escrito por várias pessoas ao longo de anos, e que precisa continuar funcionando enquanto evolui.

**Código legado** não é código ruim. É código que **está em produção, dá dinheiro** e foi escrito com as ferramentas e as convenções da época. Ele merece respeito: sobreviveu.

O que costuma aparecer numa vaga de júnior ou pleno:

| você vai encontrar | desde quando | o equivalente moderno |
|---|---|---|
| componentes de **classe** (‹class X extends Component›) | 2015–2019 | funções com hooks |
| **Next 12 a 14** com a pasta ‹pages/› (Pages Router) | 2016–2023 | App Router (‹app/›) |
| **Redux** com ‹connect›, actions e reducers à mão | 2015–2019 | Redux Toolkit, Zustand, TanStack Query |
| **Create React App** (‹react-scripts›) | 2016–2022 | Vite ou um framework (descontinuado em 2025) |
| **jQuery** num sistema server-side (PHP, ASP.NET, JSP) com "ilhas" de React | sempre | migração aos poucos |
| ‹moment›, ‹axios›, ‹enzyme›, ‹webpack.config.js› gigante | 2014–2020 | ‹Intl›/date-fns, ‹fetch›, Testing Library, Vite |

>⏳ Antes de 2019 (hooks), um app React profissional era quase sempre: classes + Redux + Create React App ou webpack configurado à mão. Entre 2020 e 2023, Next com Pages Router virou o padrão para sites com SEO. Muitas empresas ainda estão exatamente aí, porque reescrever tudo custa caro e não entrega nada novo para o cliente.

## O que muda na sua postura

1. **Leia antes de julgar.** Aquele código "estranho" pode estar protegendo um caso que você ainda não conhece.
2. **Siga o padrão do projeto**, mesmo que você conheça um melhor. Um arquivo com três estilos diferentes é pior do que um arquivo com um estilo antigo consistente.
3. **Modernize aos poucos**, com testes, uma parte de cada vez, combinando com o time. Reescrever tudo do zero é a decisão que mais quebra empresas de software.
4. **Saiba as duas linguagens**: entender o antigo é o que permite migrar para o novo sem quebrar nada.

>💡 Na entrevista, "sei ler componentes de classe e Pages Router e sei como migrar aos poucos" vale muito. Mostra que você vai ser útil na primeira semana, e não só quando aparecer um projeto novo.

## O primeiro diagnóstico: o package.json

Antes de abrir qualquer componente, abra o ‹package.json›. Ele conta a idade e a arquitetura do projeto em segundos:

~~~json | um package.json de 2021 (que ainda está em produção)
{
  "name": "portal-clientes",
  "scripts": { "dev": "next dev", "build": "next build", "start": "next start" },
  "dependencies": {
    "next": "^12.3.4",
    "react": "^17.0.2",
    "react-dom": "^17.0.2",
    "redux": "^4.2.0",
    "react-redux": "^7.2.9",
    "axios": "^0.27.2",
    "moment": "^2.29.4"
  }
}
~~~

Lendo só isso, você já sabe: Next 12 (logo, **Pages Router**: não existe ‹app/› antes do 13), React 17 (sem os recursos do 18 e 19, e provavelmente com algumas classes), **Redux clássico** sem o Toolkit, ‹axios› para HTTP e ‹moment› para datas. No laboratório, você vai automatizar esse diagnóstico.

>! Os números vêm com prefixos: ‹^12.3.4› aceita qualquer 12.x.y acima disso; ‹~12.3.4› aceita só 12.3.y; sem prefixo é a versão exata. Para saber a versão **instalada de fato**, olhe o lockfile (‹pnpm-lock.yaml›, ‹package-lock.json›, ‹yarn.lock›) ou rode ‹pnpm list next›.
`,
  lab: {
    tipo: "js",
    enun: R`Escreva um "detetive de package.json".

1. ‹major(versao)›: devolve o número **major** de uma faixa de versão. ‹major("^14.2.3")› é ‹14›, ‹major("~12.1.0")› é ‹12›, ‹major("13.4.19")› é ‹13›, ‹major(">=16.8.0")› é ‹16›.
2. ‹diagnosticar(pkg)›: recebe o objeto do package.json e devolve um **array** com as etiquetas encontradas, olhando ‹dependencies› **e** ‹devDependencies› juntas:
   - ‹"next-pages"›: tem ‹next› com major **até 12** (só existia o Pages Router);
   - ‹"next-transicao"›: tem ‹next› com major **13 ou 14** (os dois roteadores podem conviver);
   - ‹"react-antigo"›: tem ‹react› com major **menor que 18**;
   - ‹"cra"›: tem ‹react-scripts› (Create React App);
   - ‹"redux-toolkit"›: tem ‹@reduxjs/toolkit›;
   - ‹"redux-classico"›: tem ‹redux› ou ‹react-redux›, mas **não** tem ‹@reduxjs/toolkit›;
   - ‹"jquery"›: tem ‹jquery›.

A ordem das etiquetas no array não importa. Um projeto moderno (Next 16, React 19) devolve ‹[]›.`,
    arquivos: { js: R`function major(versao) {
  // "^14.2.3" → 14   "~12.1.0" → 12   ">=16.8.0" → 16
  // TODO
  return 0;
}

function diagnosticar(pkg) {
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  const achados = [];
  // TODO: as outras regras do enunciado
  if (deps.jquery) achados.push("jquery");
  return achados;
}

console.log(diagnosticar({ dependencies: { next: "^12.3.4", react: "^17.0.2", redux: "^4.2.0" } }));
` },
    sol: { js: R`function major(versao) {
  const m = String(versao).match(/\d+/);
  return m ? Number(m[0]) : 0;
}

function diagnosticar(pkg) {
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  const achados = [];
  if (deps.next) {
    const v = major(deps.next);
    if (v <= 12) achados.push("next-pages");
    else if (v <= 14) achados.push("next-transicao");
  }
  if (deps.react && major(deps.react) < 18) achados.push("react-antigo");
  if (deps["react-scripts"]) achados.push("cra");
  if (deps["@reduxjs/toolkit"]) achados.push("redux-toolkit");
  else if (deps.redux || deps["react-redux"]) achados.push("redux-classico");
  if (deps.jquery) achados.push("jquery");
  return achados;
}

console.log(diagnosticar({ dependencies: { next: "^12.3.4", react: "^17.0.2", redux: "^4.2.0" } }));
` },
    dica: R`Para o major, a primeira sequência de dígitos resolve: ‹String(versao).match(/\d+/)›. Para o Redux, verifique primeiro se há ‹@reduxjs/toolkit› e use ‹else if› para o clássico. Lembre que nomes com ‹@› ou ‹-› precisam de colchetes: ‹deps["react-scripts"]›.`,
    testes: [
      { d: "major() lê os prefixos de versão", f: R`const casos = [["^14.2.3", 14], ["~12.1.0", 12], ["13.4.19", 13], [">=16.8.0", 16]]; for (const [v, e] of casos) { const r = major(v); if (r !== e) return "major('" + v + "') devolveu " + r + ", esperava " + e; } return true;` },
      { d: "reconhece a era do Next e do React", f: R`const a = diagnosticar({ dependencies: { next: "12.3.4", react: "17.0.2" } }); if (!a.includes("next-pages") || !a.includes("react-antigo")) return "Next 12 + React 17 deveria ter next-pages e react-antigo; recebi " + JSON.stringify(a); const b = diagnosticar({ dependencies: { next: "^14.2.5", react: "^18.3.1" } }); if (!b.includes("next-transicao") || b.includes("react-antigo") || b.includes("next-pages")) return "Next 14 + React 18 deveria ter só next-transicao; recebi " + JSON.stringify(b); const c = diagnosticar({ dependencies: { next: "16.0.1", react: "19.2.0" } }); if (c.length) return "Next 16 + React 19 não tem etiquetas; recebi " + JSON.stringify(c); return true;` },
      { d: "diferencia Redux clássico de Redux Toolkit", f: R`const a = diagnosticar({ dependencies: { redux: "^4.2.0", "react-redux": "^7.2.9" } }); if (JSON.stringify(a) !== '["redux-classico"]') return "redux + react-redux deveria dar só redux-classico; recebi " + JSON.stringify(a); const b = diagnosticar({ dependencies: { "@reduxjs/toolkit": "^2.5.0", "react-redux": "^9.2.0" } }); if (JSON.stringify(b) !== '["redux-toolkit"]') return "Com @reduxjs/toolkit deveria dar só redux-toolkit; recebi " + JSON.stringify(b); return true;` },
      { d: "olha também devDependencies (cra, jquery)", f: R`const a = diagnosticar({ dependencies: { jquery: "3.7.1" }, devDependencies: { "react-scripts": "5.0.1" } }); if (!a.includes("cra") || !a.includes("jquery")) return "Esperava cra e jquery; recebi " + JSON.stringify(a); const b = diagnosticar({ dependencies: {} }); return (Array.isArray(b) && b.length === 0) || "Sem dependências, deveria devolver []";` }
    ]
  },
  quiz: [
    { p: "O package.json tem ‹\"next\": \"^12.3.4\"›. O que você espera encontrar?", o: ["A pasta app/ com Server Components", "Um projeto Vite", "Um projeto Next.js com Turbopack e proxy.ts", "A pasta pages/ com getServerSideProps/getStaticProps"], c: 3, exp: "O App Router só chegou no Next 13. No 12, todas as rotas ficam em ‹pages/›." },
    { p: "Você entrou num projeto com componentes de classe bem organizados. Qual a melhor primeira atitude?", o: ["Reescrever tudo em hooks no primeiro PR", "Misturar estilos para mostrar que conhece hooks", "Converter só os componentes que você achar mais feios", "Entender o padrão, seguir o estilo do projeto e propor migrações pequenas e testadas"], c: 3, exp: "Consistência e mudanças pequenas com testes. Reescrever tudo de uma vez é caro e arriscado." },
    { p: "Onde você confirma a versão realmente instalada de uma dependência?", o: ["Só no package.json", "No README", "Na pasta .next", "No lockfile (ou com ‹pnpm list›/‹npm ls›)"], c: 3, exp: "O package.json guarda a faixa aceita (‹^12.3.4›); o lockfile guarda a versão exata que foi instalada." }
  ],
  pc: [
    "Abra no GitHub um projeto open source popular com alguns anos (procure por um template de Next 12 ou um app React com Redux) e leia só o ‹package.json›: tente adivinhar a arquitetura antes de abrir o código.",
    "Num projeto seu, rode ‹pnpm outdated› (ou ‹npm outdated›) e veja quais dependências estão atrás. Não atualize ainda: só observe o tamanho do salto de cada uma.",
    "Rode ‹pnpm why react› (ou ‹npm ls react›) para ver quem depende de quê."
  ],
  links: [
    { t: "react.dev: APIs legadas do React", u: "https://react.dev/reference/react/legacy" },
    { t: "react.dev: Sunsetting Create React App (2025)", u: "https://react.dev/blog/2025/02/14/sunsetting-create-react-app" },
    { t: "nextjs.org: documentação do Pages Router", u: "https://nextjs.org/docs/pages" },
    { t: "npm: semver e faixas de versão", u: "https://docs.npmjs.com/about-semantic-versioning" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "legado-2",
  t: "Componentes de classe e o ciclo de vida",
  min: 45,
  zona: "react",
  body: R`
## Como era um componente antes dos hooks

Até 2019, um componente que tinha estado ou efeitos **precisava** ser uma classe. Funções serviam só para componentes "burros" (sem estado). Hoje é o contrário, mas o React 19 continua suportando classes, e você vai ler muitas.

~~~jsx | antes (classe, 2017)
import React, { Component } from "react";

class Contador extends Component {
  constructor(props) {
    super(props);
    this.state = { n: 0, passo: 1 };
    this.somar = this.somar.bind(this); // sem isso, "this" é undefined no clique
  }
  somar() {
    this.setState(anterior => ({ n: anterior.n + anterior.passo }));
  }
  render() {
    return <button onClick={this.somar}>{this.props.rotulo}: {this.state.n}</button>;
  }
}
~~~

~~~jsx | hoje (função com hooks)
import { useState } from "react";

function Contador({ rotulo }) {
  const [n, setN] = useState(0);
  const [passo] = useState(1);
  return <button onClick={() => setN(x => x + passo)}>{rotulo}: {n}</button>;
}
~~~

O que traduzir na cabeça quando ler uma classe:

| classe | função |
|---|---|
| ‹this.props.rotulo› | ‹props.rotulo› (ou desestruturado: ‹{ rotulo }›) |
| ‹this.state = { n: 0, passo: 1 }› (um objeto só) | um ‹useState› por valor |
| ‹this.setState({ n: 5 })› **mescla** com o estado atual | ‹setN(5)› **substitui** o valor |
| ‹this.setState(ant => ...)› | ‹setN(n => ...)› |
| ‹this.metodo = this.metodo.bind(this)› ou ‹metodo = () => {...}› (campo de classe) | função normal dentro do componente |
| ‹render() { return ... }› | o ‹return› da função |

>! Duas armadilhas clássicas de classes: **esquecer o bind** (o clique quebra com "Cannot read properties of undefined") e **ler ‹this.state› logo depois de ‹setState›** esperando o valor novo. ‹setState› é assíncrono e agrupado, como o setter do ‹useState›; quando o novo valor depende do anterior, use a forma com função.

## O ciclo de vida

Classes organizam efeitos por **momento**, e não por **assunto**:

| método | quando roda | equivalente com hooks |
|---|---|---|
| ‹componentDidMount()› | depois da primeira renderização | ‹useEffect(() => {...}, [])› |
| ‹componentDidUpdate(prevProps, prevState)› | depois de cada atualização | ‹useEffect(() => {...}, [deps])› |
| ‹componentWillUnmount()› | antes de sair da tela | a **limpeza** devolvida pelo ‹useEffect› |
| ‹shouldComponentUpdate()› / ‹PureComponent› | decide se renderiza | ‹memo()› |
| ‹static getDerivedStateFromProps› | raro, estado derivado de props | calcular na renderização ou usar ‹key› |
| ‹componentWillMount›, ‹componentWillReceiveProps› | **obsoletos** (hoje ‹UNSAFE_›) | não use; migre |

O problema clássico: buscar dados no ‹componentDidMount› e **esquecer** o ‹componentDidUpdate›. Quando a prop ‹id› muda, a tela continua mostrando o usuário antigo. Com classe, o correto exigia comparar à mão:

~~~jsx | antes (classe, 2018)
componentDidMount() { this.carregar(); }
componentDidUpdate(prevProps) {
  if (prevProps.id !== this.props.id) this.carregar(); // fácil de esquecer
}
componentWillUnmount() { this.cancelado = true; }   // e isso também
~~~

~~~jsx | hoje (o mesmo, num lugar só)
useEffect(() => {
  let ignorar = false;
  buscar(id).then(u => { if (!ignorar) setUsuario(u); });
  return () => { ignorar = true; };
}, [id]); // o React compara para você
~~~

>⏳ Antes dos hooks, o mesmo assunto (assinar e cancelar algo) ficava espalhado em três métodos, e reaproveitar lógica entre componentes exigia **HOCs** (‹withRouter(withAuth(Componente))›) ou **render props**. Os hooks juntaram cada assunto num lugar e viraram hooks próprios. Quando você vir ‹export default connect(...)(withRouter(Pagina))›, é essa época.

Rode o bloco abaixo e acompanhe o console: monte, atualize e desmonte o componente.

~~~live react | ciclo de vida de uma classe
import { Component, useState } from "react";

class Relogio extends Component {
  state = { segundos: 0 };           // campo de classe: dispensa o constructor
  componentDidMount() {
    console.log("componentDidMount: liguei o timer");
    this.id = setInterval(() => this.setState(s => ({ segundos: s.segundos + 1 })), 1000);
  }
  componentDidUpdate(prevProps) {
    if (prevProps.cor !== this.props.cor) console.log("componentDidUpdate: cor mudou para " + this.props.cor);
  }
  componentWillUnmount() {
    console.log("componentWillUnmount: desliguei o timer");
    clearInterval(this.id);
  }
  render() {
    return <p style={{ color: this.props.cor, fontSize: 22 }}>{this.state.segundos} s</p>;
  }
}

export default function App() {
  const [visivel, setVisivel] = useState(true);
  const [cor, setCor] = useState("teal");
  return (
    <div>
      <button onClick={() => setVisivel(v => !v)}>{visivel ? "Desmontar" : "Montar"}</button>{" "}
      <button onClick={() => setCor(c => (c === "teal" ? "crimson" : "teal"))}>Trocar cor</button>
      {visivel && <Relogio cor={cor} />}
    </div>
  );
}
~~~

## Converter classe em função, passo a passo

1. Troque ‹class X extends Component› por ‹function X(props)› e o ‹render()› pelo ‹return›.
2. Cada chave de ‹this.state› vira um ‹useState›; cada ‹this.setState({ a })› vira ‹setA(...)›.
3. Métodos viram funções internas; apague os ‹bind›.
4. ‹componentDidMount› + ‹componentDidUpdate› + ‹componentWillUnmount› do mesmo assunto viram **um** ‹useEffect› com limpeza e dependências.
5. Troque ‹this.props.x› por ‹x›. Procure por ‹this.› até não sobrar nenhum.
6. Rode os testes (ou teste na mão) antes de passar para o próximo componente.

>💡 Não converta por converter. Classe que funciona e ninguém mexe pode ficar como está. Converta quando for alterar aquele componente, ou quando precisar usar um hook (de uma biblioteca, por exemplo), que só funciona em função.
`,
  lab: {
    tipo: "react",
    setup: SETUP_USUARIOS,
    enun: R`O componente ‹Perfil› abaixo é uma classe com o bug mais comum do ciclo de vida: ele busca o usuário no ‹componentDidMount›, mas ninguém escreveu o ‹componentDidUpdate›. Quando você clica em **Próximo**, o id muda e o nome não.

**Converta ‹Perfil› para um componente de função** com ‹useState› e ‹useEffect›:

- a busca é ‹fetch("/api/usuarios/" + id)› (já simulada) e devolve ‹{ id, nome, cidade }›;
- enquanto carrega, ‹<p id="nome">› mostra ‹Carregando…›; depois mostra ‹Nome (Cidade)›, por exemplo ‹Ana Souza (Recife)›;
- quando ‹id› mudar, busque de novo;
- trate a **corrida**: o usuário 3 demora 900 ms e o usuário 1 só 150 ms. Se o usuário clicar rápido de 2 para 3 e de 3 para 1, a resposta atrasada do 3 **não** pode sobrescrever o 1 (use uma variável ‹ignorar› na limpeza do efeito);
- não pode sobrar nenhum ‹extends Component› no arquivo.`,
    arquivos: { jsx: R`import { Component, useState } from "react";

// TODO: transformar em função com useState + useEffect
class Perfil extends Component {
  state = { usuario: null, carregando: true };

  componentDidMount() {
    this.carregar();
  }

  // BUG: faltou o componentDidUpdate (e cancelar respostas atrasadas)

  carregar() {
    this.setState({ carregando: true });
    fetch("/api/usuarios/" + this.props.id)
      .then(r => r.json())
      .then(u => this.setState({ usuario: u, carregando: false }));
  }

  render() {
    if (this.state.carregando) return <p id="nome">Carregando…</p>;
    const u = this.state.usuario;
    return <p id="nome">{u.nome} ({u.cidade})</p>;
  }
}

export default function App() {
  const [id, setId] = useState(1);
  return (
    <div>
      <button id="proximo" onClick={() => setId(i => (i === 3 ? 1 : i + 1))}>Próximo</button>
      <span id="id" style={{ marginLeft: 8 }}>{id}</span>
      <Perfil id={id} />
    </div>
  );
}` },
    sol: { jsx: R`import { useState, useEffect } from "react";

function Perfil({ id }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ignorar = false;
    setCarregando(true);
    fetch("/api/usuarios/" + id)
      .then(r => r.json())
      .then(u => {
        if (ignorar) return;
        setUsuario(u);
        setCarregando(false);
      });
    return () => { ignorar = true; };
  }, [id]);

  if (carregando) return <p id="nome">Carregando…</p>;
  return <p id="nome">{usuario.nome} ({usuario.cidade})</p>;
}

export default function App() {
  const [id, setId] = useState(1);
  return (
    <div>
      <button id="proximo" onClick={() => setId(i => (i === 3 ? 1 : i + 1))}>Próximo</button>
      <span id="id" style={{ marginLeft: 8 }}>{id}</span>
      <Perfil id={id} />
    </div>
  );
}` },
    dica: R`Estrutura: ‹function Perfil({ id }) { const [usuario, setUsuario] = useState(null); const [carregando, setCarregando] = useState(true); useEffect(() => { let ignorar = false; ...; return () => { ignorar = true; }; }, [id]); ... }›. Dentro do ‹.then›, só chame os setters se ‹!ignorar›. Troque o import para ‹useState, useEffect›.`,
    testes: [
      { d: "mostra o usuário 1 ao abrir", f: R`const ok = await t.until(() => t.text("#nome").includes("Ana Souza (Recife)"), 3000); return !!ok || "Esperava 'Ana Souza (Recife)' em #nome, achei '" + t.text("#nome") + "'";` },
      { d: "busca de novo quando o id muda", f: R`await t.click("#proximo"); const ok = await t.until(() => t.text("#nome").includes("Bruno Lima"), 3000); return !!ok || "Depois de Próximo (id 2), #nome deveria mostrar Bruno Lima; está '" + t.text("#nome") + "'. Faltou reagir à mudança de id?";` },
      { d: "resposta atrasada não sobrescreve a mais nova", f: R`await t.click("#proximo"); await t.click("#proximo"); if (t.text("#id") !== "1") return "Depois de dois cliques a partir do 2, o id deveria ser 1 (está " + t.text("#id") + ")"; await t.wait(1400); const n = t.text("#nome"); return n.includes("Ana Souza") || "A resposta lenta do usuário 3 sobrescreveu o usuário 1: #nome mostra '" + n + "'. Use a variável ignorar na limpeza do efeito.";` },
      { d: "não sobrou componente de classe", f: R`const src = t.src.jsx || ""; if (/extends\s+(React\.)?Component/.test(src)) return "Ainda há 'extends Component' no arquivo: converta Perfil para função."; return /useEffect/.test(src) || "Use useEffect para a busca.";` }
    ]
  },
  quiz: [
    { p: "Numa classe, ‹this.state = { a: 1, b: 2 }› e você chama ‹this.setState({ a: 5 })›. Como fica o estado?", o: ["‹{ a: 5 }›", "‹{ a: 5, b: 2 }›", "Dá erro", "‹{ a: 1, b: 2, a: 5 }›"], c: 1, exp: "O ‹setState› de classe mescla (rasamente) com o estado atual. O setter do ‹useState› substitui o valor inteiro." },
    { p: "Qual a tradução de ‹componentDidMount› + ‹componentWillUnmount› de um mesmo assunto?", o: ["Dois useEffect separados", "useMemo", "Um useEffect com [] que devolve uma função de limpeza", "useState com valor inicial"], c: 2, exp: "O corpo do efeito faz o papel do DidMount, e a função devolvida faz o do WillUnmount." },
    { p: "O clique num método de classe dá ‹Cannot read properties of undefined (reading 'setState')›. Causa provável?", o: ["React 19 não suporta classes", "Faltou o bind do método (ou usar arrow function como campo de classe)", "Faltou o key", "O componente não chamou super(props) no render"], c: 1, exp: "Métodos de classe passados como callback perdem o ‹this›. Resolve-se com ‹this.metodo = this.metodo.bind(this)› no constructor ou ‹metodo = () => {...}›." }
  ],
  pc: [
    "Num projeto React seu, crie um componente de classe com ‹componentDidMount› e ‹componentWillUnmount› logando no console. Monte e desmonte com um botão.",
    "Ative o ‹<StrictMode>› e observe a montagem dupla também nas classes (DidMount, WillUnmount, DidMount).",
    "Procure no GitHub por ‹\"extends React.Component\" componentDidUpdate› e leia como projetos reais comparam ‹prevProps›.",
    "Se o projeto tiver o React Compiler ou ESLint com ‹react-hooks›, converta uma classe e veja o lint apontar dependências que faltam."
  ],
  links: [
    { t: "react.dev: Component (classes)", u: "https://react.dev/reference/react/Component" },
    { t: "react.dev: migrar componentes de classe para função", u: "https://react.dev/reference/react/Component#alternatives" },
    { t: "react.dev: Synchronizing with Effects", u: "https://react.dev/learn/synchronizing-with-effects" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "legado-3",
  t: "Error Boundaries: a classe que continua viva",
  min: 30,
  zona: "react",
  body: R`
## Um erro derruba a árvore inteira

Se um componente lança um erro **durante a renderização**, o React desmonta a árvore inteira e a tela fica em branco. Um gráfico com dado inválido derruba o painel todo, inclusive o menu. Para evitar isso existe o **Error Boundary** (fronteira de erro): um componente que "pega" erros dos filhos e mostra uma tela alternativa (fallback) só naquele pedaço.

E aqui está o detalhe que faz esta aula pertencer ao módulo de legado: **até hoje, no React 19, Error Boundary só existe como classe.** Não há hook equivalente. Mesmo num projeto 100% moderno, alguém escreveu (ou instalou) uma classe para isso.

~~~jsx | o Error Boundary mínimo
import { Component } from "react";

class ErrorBoundary extends Component {
  state = { erro: null };

  // 1. durante a renderização: troca o estado para mostrar o fallback
  static getDerivedStateFromError(erro) {
    return { erro };
  }

  // 2. depois: efeitos colaterais, como mandar para o Sentry
  componentDidCatch(erro, info) {
    console.log("Erro registrado: " + erro.message, info.componentStack);
  }

  render() {
    if (this.state.erro) return <p role="alert">Algo deu errado.</p>;
    return this.props.children;
  }
}

// uso
<ErrorBoundary>
  <Grafico />
</ErrorBoundary>
~~~

- ‹static getDerivedStateFromError(erro)›: **puro**, só devolve o novo estado.
- ‹componentDidCatch(erro, info)›: lugar de registrar o erro (log, Sentry, Datadog). ‹info.componentStack› mostra em qual componente foi.
- Ponha boundaries **por região**: um em volta de cada widget do painel, um em volta do conteúdo da página. Um só na raiz é melhor que nada, mas derruba tudo junto.

>! Error Boundary **não** pega: erros em **handlers de eventos** (use try/catch ali), código **assíncrono** (‹setTimeout›, promessas fora da renderização), erros no **servidor** (SSR) e erros do próprio boundary. Ele pega erros de renderização, dos métodos de ciclo de vida e dos efeitos dos filhos.

## Na prática você raramente escreve a classe

- A biblioteca **react-error-boundary** dá um componente ‹<ErrorBoundary FallbackComponent={...} onReset={...}>› pronto, com um hook ‹useErrorBoundary› para lançar erros assíncronos para a fronteira.
- No **Next.js App Router**, o arquivo ‹error.tsx› de uma pasta **é** um Error Boundary em volta daquela rota (o Next cria a classe por você). No Pages Router, existem ‹pages/_error.js›, ‹404.js› e ‹500.js›.
- No React 19, ‹createRoot› aceita ‹onCaughtError› e ‹onUncaughtError› para registrar erros de forma central.

>⏳ Antes do React 16 (2017), um erro de renderização deixava a árvore num estado corrompido e imprevisível. O React 16 trouxe os Error Boundaries junto com a regra atual: erro não tratado desmonta tudo. Por isso ainda é uma classe: nasceu antes dos hooks e nunca ganhou versão em função.

Clique em "Quebrar o gráfico" abaixo e veja que só o pedaço protegido troca pelo fallback.

~~~live react | um boundary em volta de um widget
import { Component, useState } from "react";

class Fronteira extends Component {
  state = { erro: null };
  static getDerivedStateFromError(erro) { return { erro }; }
  render() {
    if (this.state.erro) {
      return (
        <div role="alert" style={{ border: "2px solid crimson", padding: 8 }}>
          Este widget falhou: {this.state.erro.message}
        </div>
      );
    }
    return this.props.children;
  }
}

function Grafico({ quebrado }) {
  if (quebrado) throw new Error("dados inválidos");
  return <div style={{ fontSize: 28 }}>▁▃▅▇▅▃</div>;
}

export default function App() {
  const [quebrado, setQuebrado] = useState(false);
  return (
    <div>
      <button onClick={() => setQuebrado(true)}>Quebrar o gráfico</button>
      <Fronteira><Grafico quebrado={quebrado} /></Fronteira>
      <p>O resto da página continua de pé.</p>
    </div>
  );
}
~~~
`,
  lab: {
    tipo: "react",
    enun: R`Complete a classe ‹ErrorBoundary› para que um erro no ‹Grafico› não derrube o painel inteiro.

- Estado inicial ‹{ erro: null }›.
- ‹static getDerivedStateFromError(erro)› devolve ‹{ erro }›.
- ‹componentDidCatch(erro)› faz ‹console.log("Erro registrado: " + erro.message)›.
- Com erro, o ‹render› mostra ‹<div role="alert">› contendo o texto ‹Algo deu errado: › seguido da mensagem do erro e um botão ‹<button id="tentar">Tentar de novo</button>›.
- O botão **Tentar de novo** limpa o erro (‹this.setState({ erro: null })›) **e** chama ‹this.props.onReset()› (que o ‹App› já passa), para o gráfico voltar.
- O título ‹#titulo› e o parágrafo ‹#outro› precisam continuar na tela quando o gráfico quebrar.`,
    arquivos: { jsx: R`import { Component, useState } from "react";

class ErrorBoundary extends Component {
  // TODO: estado inicial { erro: null }

  // TODO: static getDerivedStateFromError(erro) { ... }

  // TODO: componentDidCatch(erro) { console.log("Erro registrado: " + erro.message); }

  render() {
    // TODO: se houver erro, mostre o fallback com role="alert" e o botão #tentar
    return this.props.children;
  }
}

function Grafico({ quebrado }) {
  if (quebrado) throw new Error("Dados inválidos no gráfico");
  return <div id="grafico">Vendas do mês: ▁▃▅▇▅</div>;
}

export default function App() {
  const [quebrado, setQuebrado] = useState(false);
  return (
    <div>
      <h1 id="titulo">Painel</h1>
      <button id="quebrar" onClick={() => setQuebrado(true)}>Simular dado ruim</button>
      <ErrorBoundary onReset={() => setQuebrado(false)}>
        <Grafico quebrado={quebrado} />
      </ErrorBoundary>
      <p id="outro">Os outros widgets continuam aqui.</p>
    </div>
  );
}` },
    sol: { jsx: R`import { Component, useState } from "react";

class ErrorBoundary extends Component {
  state = { erro: null };

  static getDerivedStateFromError(erro) {
    return { erro };
  }

  componentDidCatch(erro) {
    console.log("Erro registrado: " + erro.message);
  }

  tentar = () => {
    this.setState({ erro: null });
    if (this.props.onReset) this.props.onReset();
  };

  render() {
    if (this.state.erro) {
      return (
        <div role="alert">
          <p>Algo deu errado: {this.state.erro.message}</p>
          <button id="tentar" onClick={this.tentar}>Tentar de novo</button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Grafico({ quebrado }) {
  if (quebrado) throw new Error("Dados inválidos no gráfico");
  return <div id="grafico">Vendas do mês: ▁▃▅▇▅</div>;
}

export default function App() {
  const [quebrado, setQuebrado] = useState(false);
  return (
    <div>
      <h1 id="titulo">Painel</h1>
      <button id="quebrar" onClick={() => setQuebrado(true)}>Simular dado ruim</button>
      <ErrorBoundary onReset={() => setQuebrado(false)}>
        <Grafico quebrado={quebrado} />
      </ErrorBoundary>
      <p id="outro">Os outros widgets continuam aqui.</p>
    </div>
  );
}` },
    dica: R`Use campo de classe para o estado (‹state = { erro: null };›) e uma arrow function para o clique (‹tentar = () => { ... }›), assim não precisa de ‹bind›. No ‹render›, ‹if (this.state.erro) return (...)›; senão, ‹return this.props.children›.`,
    testes: [
      { d: "o gráfico aparece normalmente", f: R`return !!t.$("#grafico") || "Não encontrei #grafico na tela inicial";` },
      { d: "o erro fica contido no boundary", f: R`await t.click("#quebrar"); const ok = await t.until(() => t.$("[role=alert]"), 2000); if (!ok) return "Depois de quebrar, esperava um elemento com role='alert'. O painel inteiro sumiu?"; if (!t.$("#titulo") || !t.$("#outro")) return "#titulo e #outro deveriam continuar na tela: o erro derrubou mais do que o gráfico."; return t.text("[role=alert]").includes("Algo deu errado") || "O fallback deveria conter 'Algo deu errado'";` },
      { d: "o fallback mostra a mensagem do erro", f: R`return t.text("[role=alert]").includes("Dados inválidos no gráfico") || "O fallback deveria mostrar a mensagem do erro; está '" + t.text("[role=alert]") + "'";` },
      { d: "componentDidCatch registra o erro", f: R`return t.has("Erro registrado: Dados inválidos no gráfico") || "Esperava um console.log com 'Erro registrado: Dados inválidos no gráfico'";` },
      { d: "Tentar de novo traz o gráfico de volta", f: R`if (!t.$("#tentar")) return "Não encontrei o botão #tentar"; await t.click("#tentar"); const ok = await t.until(() => t.$("#grafico") && !t.$("[role=alert]"), 2000); return !!ok || "Depois de Tentar de novo, o #grafico deveria voltar e o alerta sumir. Chamou this.props.onReset()?";` }
    ]
  },
  quiz: [
    { p: "Por que você ainda encontra componentes de classe num projeto React 19 todo em hooks?", o: ["Por descuido", "Porque classes são mais rápidas", "Porque Error Boundary só pode ser escrito como classe", "Porque hooks não funcionam dentro de layouts"], c: 2, exp: "Não existe hook para capturar erros de renderização. A classe existe direta ou indiretamente (react-error-boundary, error.tsx do Next)." },
    { p: "Um erro lançado dentro de um ‹onClick› é capturado pelo Error Boundary?", o: ["Sim, sempre", "Só no StrictMode", "Sim, se o botão estiver dentro do Boundary", "Não: erros em handlers de eventos precisam de try/catch"], c: 3, exp: "Boundaries pegam erros de renderização, ciclo de vida e efeitos. Em handlers, o React não está renderizando; trate com try/catch (ou use ‹showBoundary› da react-error-boundary)." },
    { p: "Qual método é o lugar certo para enviar o erro ao Sentry?", o: ["componentDidCatch", "getDerivedStateFromError", "render", "constructor"], c: 0, exp: "‹getDerivedStateFromError› deve ser puro (só devolve estado). Efeitos colaterais, como log remoto, ficam no ‹componentDidCatch›." }
  ],
  pc: [
    "Instale ‹react-error-boundary› num projeto e envolva um componente com ‹<ErrorBoundary fallback={<p>Falhou</p>}>›. Force um erro e veja o resultado.",
    "Num projeto Next com App Router, crie ‹app/painel/error.tsx› (com ‹\"use client\"›) e lance um erro em ‹app/painel/page.tsx›. Compare com uma rota sem ‹error.tsx›.",
    "Abra o DevTools e veja que, em desenvolvimento, o erro ainda aparece no console e na sobreposição do Next, mesmo capturado. Em produção, só o fallback aparece."
  ],
  links: [
    { t: "react.dev: capturar erros com Error Boundary", u: "https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary" },
    { t: "react-error-boundary (GitHub)", u: "https://github.com/bvaughn/react-error-boundary" },
    { t: "nextjs.org: tratamento de erros (error.js)", u: "https://nextjs.org/docs/app/getting-started/error-handling" },
    { t: "react.dev: createRoot (onCaughtError)", u: "https://react.dev/reference/react-dom/client/createRoot" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "legado-4",
  t: "Next.js com Pages Router e a migração para o App Router",
  min: 45,
  zona: "rotas",
  body: R`
## A pasta pages/

Até o Next 12 (2022), todo projeto Next usava o **Pages Router**: cada arquivo dentro de ‹pages/› vira uma rota. O Next 13 lançou o App Router (‹app/›), mas o Pages Router **continua suportado** no Next 16, e boa parte dos projetos em produção ainda usa.

~~~txt | estrutura típica (Pages Router)
pages/
  _app.tsx              envolve TODAS as páginas (layout global, providers, CSS global)
  _document.tsx         o <html> e o <body> (só no servidor; raro mexer)
  index.tsx             →  /
  sobre.tsx             →  /sobre
  blog/
    index.tsx           →  /blog
    [slug].tsx          →  /blog/:slug        (rota dinâmica)
  docs/
    [...partes].tsx     →  /docs/*            (catch-all: /docs/a/b/c)
  api/
    usuarios.ts         →  /api/usuarios      (API route: roda só no servidor)
  404.tsx               página de não encontrado
public/                 arquivos estáticos
~~~

Compare com o App Router, que você já conhece:

| assunto | Pages Router (‹pages/›) | App Router (‹app/›) |
|---|---|---|
| página | qualquer arquivo: ‹pages/sobre.tsx› | ‹app/sobre/page.tsx› |
| layout global | ‹_app.tsx› e ‹_document.tsx› | ‹app/layout.tsx› (layouts aninhados) |
| componentes | **todos** são Client Components | Server Components por padrão |
| dados no servidor | ‹getServerSideProps›, ‹getStaticProps› | ‹async› no componente, ‹fetch›, ‹"use cache"› |
| rotas estáticas dinâmicas | ‹getStaticPaths› | ‹generateStaticParams› |
| API | ‹pages/api/x.ts› com ‹(req, res)› | ‹app/api/x/route.ts› com ‹GET(request)› |
| roteador no cliente | ‹useRouter› de ‹next/router› | ‹useRouter› de ‹next/navigation› |
| ‹<title>› e meta | ‹<Head>› de ‹next/head› | ‹export const metadata› |
| loading e erro | à mão | ‹loading.tsx›, ‹error.tsx› |

## Buscando dados: as três funções

No Pages Router, a página é um componente comum que recebe **props**. Quem preenche essas props é uma função exportada no mesmo arquivo, que roda **só no servidor** (nunca vai para o navegador, então pode falar com o banco).

~~~tsx | getServerSideProps: a cada requisição (SSR)
// pages/pedidos.tsx
export async function getServerSideProps(context) {
  const sessao = await lerSessao(context.req);          // tem acesso a cookies e headers
  if (!sessao) return { redirect: { destination: "/login", permanent: false } };
  const pedidos = await db.pedidos.doUsuario(sessao.userId);
  return { props: { pedidos } };                         // vira as props da página
}

export default function Pedidos({ pedidos }) {
  return <ul>{pedidos.map(p => <li key={p.id}>{p.total}</li>)}</ul>;
}
~~~

~~~tsx | getStaticProps + getStaticPaths: no build (SSG), com ISR opcional
// pages/blog/[slug].tsx
export async function getStaticPaths() {
  const posts = await cms.listar();
  return {
    paths: posts.map(p => ({ params: { slug: p.slug } })),
    fallback: "blocking",                  // slugs novos: gera na primeira visita
  };
}

export async function getStaticProps({ params }) {
  const post = await cms.buscar(params.slug);
  if (!post) return { notFound: true };
  return { props: { post }, revalidate: 3600 }; // ISR: regenera no máximo 1x por hora
}

export default function Post({ post }) {
  return <article><h1>{post.titulo}</h1></article>;
}
~~~

Como escolher, na hora de manter uma página:

| a página... | use |
|---|---|
| é igual para todo mundo e quase nunca muda (sobre, termos) | ‹getStaticProps› |
| é igual para todo mundo e muda de vez em quando (blog, catálogo) | ‹getStaticProps› com ‹revalidate› (ISR) |
| depende de quem está logado ou precisa estar fresca a cada segundo | ‹getServerSideProps› |
| é um painel interativo que busca no navegador | nenhuma: busque no cliente (SWR/TanStack Query) |

>⏳ Antes do Next 9.3 (2020) existia só o ‹getInitialProps›, que roda no servidor na primeira carga e **no navegador** nas navegações seguintes. Você ainda vai ver em projetos antigos, principalmente no ‹_app›. Ele desliga a otimização estática da página; em código novo do Pages Router, prefira as funções acima.

~~~ts | API route no Pages Router
// pages/api/usuarios.ts
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") return res.status(405).json({ erro: "Método não permitido" });
  res.status(200).json(await db.usuarios.listar());
}
~~~

## Migração incremental: os dois convivem

Você **não** precisa migrar tudo de uma vez. A partir do Next 13, ‹pages/› e ‹app/› funcionam **no mesmo projeto**. A estratégia que a própria documentação recomenda:

1. Atualize o Next (e o React) mantendo tudo em ‹pages/›. Faça o build passar e teste.
2. Crie ‹app/layout.tsx› com o equivalente do ‹_app› e do ‹_document›.
3. Mova **uma rota por vez** de ‹pages/› para ‹app/›, começando pelas mais simples (páginas estáticas). A mesma rota não pode existir nos dois lugares: o build reclama.
4. Troque ‹next/router› por ‹next/navigation›, ‹next/head› por ‹metadata›, e ‹getServerSideProps› por um componente ‹async›.
5. Componentes com estado e eventos ganham ‹"use client"›.
6. Repita, com deploy entre um passo e outro. O ‹_app› só some quando a última página sair de ‹pages/›.

>! Durante a convivência, navegar entre uma página de ‹pages/› e uma de ‹app/› faz um carregamento completo (como um link comum), e não uma navegação de SPA. É normal e some quando as duas rotas estiverem no mesmo roteador.

>💡 O laboratório simula duas tarefas do dia a dia de quem mantém Pages Router: descobrir qual URL um arquivo atende (para achar "quem responde por ‹/blog/meu-post›?") e escolher a função de dados certa.
`,
  lab: {
    tipo: "js",
    enun: R`Implemente duas funções.

1. ‹rotaDoArquivo(caminho)›: recebe o caminho de um arquivo do Pages Router e devolve a rota que ele atende:
   - ‹"pages/index.tsx"› → ‹"/"›; ‹"pages/sobre.js"› → ‹"/sobre"›; ‹"pages/blog/index.jsx"› → ‹"/blog"›;
   - extensões aceitas: ‹.js›, ‹.jsx›, ‹.ts›, ‹.tsx› (somem na rota);
   - segmento dinâmico ‹[slug]› vira ‹:slug› (‹"pages/blog/[slug].tsx"› → ‹"/blog/:slug"›);
   - catch-all ‹[...partes]› vira ‹*partes› (‹"pages/docs/[...partes].js"› → ‹"/docs/*partes"›);
   - API continua igual: ‹"pages/api/usuarios.ts"› → ‹"/api/usuarios"›;
   - arquivos especiais que começam com ‹_› (‹_app›, ‹_document›, ‹_error›) e caminhos fora de ‹pages/› devolvem ‹null›.
2. ‹escolherBusca(pagina)›: recebe ‹{ porUsuario, atualiza }›, onde ‹porUsuario› é booleano e ‹atualiza› é ‹"nunca"›, ‹"horas"› ou ‹"segundos"›. Devolve:
   - ‹"getServerSideProps"› se a página depende do usuário **ou** precisa estar fresca a cada segundo;
   - ‹"getStaticProps + revalidate"› se muda a cada algumas horas;
   - ‹"getStaticProps"› se nunca muda.`,
    arquivos: { js: R`function rotaDoArquivo(caminho) {
  // TODO: index, extensões, [slug], [...partes], arquivos _especiais e null
  return caminho.replace("pages", "").replace(/\.(jsx?|tsx?)$/, "");
}

function escolherBusca(pagina) {
  // TODO
  return "getServerSideProps";
}

console.log(rotaDoArquivo("pages/blog/[slug].tsx"));
` },
    sol: { js: R`function rotaDoArquivo(caminho) {
  if (!caminho.startsWith("pages/")) return null;
  const partes = caminho.slice("pages/".length).replace(/\.(jsx?|tsx?)$/, "").split("/");
  if (partes.some(p => p.startsWith("_"))) return null;
  if (partes[partes.length - 1] === "index") partes.pop();
  const convertidas = partes.map(p => {
    let m = p.match(/^\[\.\.\.(\w+)\]$/);
    if (m) return "*" + m[1];
    m = p.match(/^\[(\w+)\]$/);
    if (m) return ":" + m[1];
    return p;
  });
  return "/" + convertidas.join("/");
}

function escolherBusca(pagina) {
  if (pagina.porUsuario || pagina.atualiza === "segundos") return "getServerSideProps";
  if (pagina.atualiza === "horas") return "getStaticProps + revalidate";
  return "getStaticProps";
}

console.log(rotaDoArquivo("pages/blog/[slug].tsx"));
` },
    dica: R`Tire o prefixo ‹pages/› e a extensão, quebre em segmentos com ‹split("/")›, remova um ‹index› no final e converta cada segmento com regex: ‹/^\[\.\.\.(\w+)\]$/› para catch-all (teste antes!) e ‹/^\[(\w+)\]$/› para dinâmico. Junte com ‹"/" + partes.join("/")›: se não sobrar nada, dá ‹"/"›.`,
    testes: [
      { d: "rotas simples e index", f: R`const casos = [["pages/index.tsx", "/"], ["pages/sobre.js", "/sobre"], ["pages/blog/index.jsx", "/blog"], ["pages/api/usuarios.ts", "/api/usuarios"], ["pages/conta/editar.tsx", "/conta/editar"]]; for (const [c, e] of casos) { const r = rotaDoArquivo(c); if (r !== e) return c + " deveria virar " + e + ", recebi " + JSON.stringify(r); } return true;` },
      { d: "segmentos dinâmicos e catch-all", f: R`const casos = [["pages/blog/[slug].tsx", "/blog/:slug"], ["pages/docs/[...partes].js", "/docs/*partes"], ["pages/lojas/[loja]/produtos/[id].tsx", "/lojas/:loja/produtos/:id"]]; for (const [c, e] of casos) { const r = rotaDoArquivo(c); if (r !== e) return c + " deveria virar " + e + ", recebi " + JSON.stringify(r); } return true;` },
      { d: "arquivos especiais e fora de pages/ dão null", f: R`for (const c of ["pages/_app.tsx", "pages/_document.js", "pages/_error.jsx", "components/Botao.tsx", "lib/pages/x.ts"]) { const r = rotaDoArquivo(c); if (r !== null) return c + " deveria dar null, recebi " + JSON.stringify(r); } return true;` },
      { d: "escolhe a função de dados certa", f: R`const casos = [[{ porUsuario: true, atualiza: "nunca" }, "getServerSideProps"], [{ porUsuario: false, atualiza: "segundos" }, "getServerSideProps"], [{ porUsuario: false, atualiza: "horas" }, "getStaticProps + revalidate"], [{ porUsuario: false, atualiza: "nunca" }, "getStaticProps"]]; for (const [p, e] of casos) { const r = escolherBusca(p); if (r !== e) return JSON.stringify(p) + " deveria dar '" + e + "', recebi '" + r + "'"; } return true;` }
    ]
  },
  quiz: [
    { p: "No Pages Router, onde ficam o provider do Redux e o CSS global que valem para todas as páginas?", o: ["‹pages/index.tsx›", "‹pages/_app.tsx›", "‹next.config.js›", "‹pages/_document.tsx›, que roda no navegador"], c: 1, exp: "O ‹_app› envolve todas as páginas. No App Router, esse papel é do ‹app/layout.tsx›." },
    { p: "A página de pedidos mostra os pedidos de quem está logado. Qual função usar no Pages Router?", o: ["getServerSideProps", "getStaticProps", "getStaticPaths", "getInitialProps no _document.tsx"], c: 0, exp: "Depende da requisição (cookie de sessão), então precisa rodar a cada pedido: ‹getServerSideProps›." },
    { p: "Dá para ter ‹pages/› e ‹app/› no mesmo projeto?", o: ["Não, é preciso migrar tudo de uma vez", "Sim, desde o Next 13; migra-se rota por rota, sem a mesma rota nos dois", "Só com um plugin", "Sim, mas as duas pastas precisam ter as mesmas rotas"], c: 1, exp: "É a estratégia oficial de migração incremental. Só não pode haver a mesma URL definida nos dois roteadores." }
  ],
  pc: [
    "Crie um projeto de estudo com Pages Router: ‹pnpm create next-app@latest legado-pages› e, quando perguntar, **não** escolha o App Router (ou crie a pasta ‹pages/› à mão num projeto vazio).",
    "Faça ‹pages/index.tsx› com ‹getStaticProps› e ‹pages/hora.tsx› com ‹getServerSideProps› mostrando ‹new Date().toISOString()›. Rode ‹pnpm build› e veja no resumo qual página é estática (○/●) e qual é dinâmica (ƒ).",
    "Crie ‹pages/api/ping.ts› e acesse ‹/api/ping›.",
    "Agora crie ‹app/layout.tsx› e ‹app/novidades/page.tsx› no mesmo projeto. Confirme que as duas rotas funcionam juntas e tente criar ‹app/hora/page.tsx›: leia o erro de rota duplicada."
  ],
  links: [
    { t: "nextjs.org: Pages Router", u: "https://nextjs.org/docs/pages" },
    { t: "nextjs.org: getServerSideProps", u: "https://nextjs.org/docs/pages/api-reference/functions/get-server-side-props" },
    { t: "nextjs.org: getStaticProps", u: "https://nextjs.org/docs/pages/api-reference/functions/get-static-props" },
    { t: "nextjs.org: migrar do Pages para o App Router", u: "https://nextjs.org/docs/app/guides/migrating/app-router-migration" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "legado-5",
  t: "Redux e Redux Toolkit",
  min: 45,
  zona: "estado",
  body: R`
## Por que o Redux existiu (e ainda existe)

Em 2015 não havia Context fácil nem hooks. Compartilhar estado entre componentes distantes (o carrinho no cabeçalho e na página do produto) era um pesadelo de props. O **Redux** resolveu com uma ideia simples e rígida:

- todo o estado global fica num objeto só, a **store**;
- ninguém altera a store diretamente: você **despacha** (‹dispatch›) uma **action**, um objeto que descreve o que aconteceu, como ‹{ type: "carrinho/adicionar", payload: produto }›;
- um **reducer**, uma função **pura** ‹(estadoAtual, action) => novoEstado›, calcula o próximo estado;
- quem se interessa **assina** a store e é avisado quando muda.

~~~live js | uma store Redux em 20 linhas
function createStore(reducer) {
  let estado = reducer(undefined, { type: "@@init" });
  const ouvintes = [];
  return {
    getState: () => estado,
    dispatch(action) {
      estado = reducer(estado, action);
      ouvintes.forEach(f => f());
    },
    subscribe(f) { ouvintes.push(f); }
  };
}

function contador(state = { valor: 0 }, action) {
  switch (action.type) {
    case "somar": return { ...state, valor: state.valor + action.payload };
    case "zerar": return { ...state, valor: 0 };
    default: return state;   // ação desconhecida: devolve o MESMO objeto
  }
}

const store = createStore(contador);
store.subscribe(() => console.log("mudou:", store.getState()));
store.dispatch({ type: "somar", payload: 5 });
store.dispatch({ type: "somar", payload: 2 });
store.dispatch({ type: "zerar" });
~~~

**Reducer puro** quer dizer: não altera o estado recebido (cria um novo com spread), não chama API, não usa ‹Date.now()› nem ‹Math.random()›. É por isso que o Redux DevTools consegue "voltar no tempo": cada estado é um objeto novo e imutável.

## O Redux "clássico" que você vai encontrar

~~~jsx | antes (Redux clássico, 2017)
// actions/types.js
export const ADICIONAR = "ADICIONAR_AO_CARRINHO";
// actions/carrinho.js
export const adicionar = produto => ({ type: ADICIONAR, payload: produto });
// reducers/carrinho.js
export default function carrinho(state = { itens: [] }, action) {
  switch (action.type) {
    case ADICIONAR: return { ...state, itens: [...state.itens, action.payload] };
    default: return state;
  }
}
// components/Cabecalho.jsx
function Cabecalho({ qtd }) { return <span>Carrinho ({qtd})</span>; }
const mapStateToProps = state => ({ qtd: state.carrinho.itens.length });
export default connect(mapStateToProps)(Cabecalho);
~~~

Três arquivos para uma ação, ‹connect› com ‹mapStateToProps› e ‹mapDispatchToProps›, e para chamadas assíncronas mais uma camada: **redux-thunk** ou **redux-saga** (com generators, ‹yield call(...)›). É verboso, mas previsível.

## Redux Toolkit: o Redux de hoje

Desde 2019 a recomendação oficial é o **Redux Toolkit** (RTK). Ele mantém as ideias e corta a cerimônia:

~~~jsx | hoje (Redux Toolkit + hooks)
import { createSlice, configureStore } from "@reduxjs/toolkit";
import { useSelector, useDispatch } from "react-redux";

const carrinhoSlice = createSlice({
  name: "carrinho",
  initialState: { itens: [] },
  reducers: {
    adicionar(state, action) {
      state.itens.push(action.payload);   // parece mutação, mas o Immer gera um estado novo
    },
    limpar(state) { state.itens = []; },
  },
});

export const { adicionar, limpar } = carrinhoSlice.actions; // action creators prontos
export const store = configureStore({ reducer: { carrinho: carrinhoSlice.reducer } });

function Cabecalho() {
  const qtd = useSelector(state => state.carrinho.itens.length);
  return <span>Carrinho ({qtd})</span>;
}
function BotaoComprar({ produto }) {
  const dispatch = useDispatch();
  return <button onClick={() => dispatch(adicionar(produto))}>Comprar</button>;
}
~~~

- ‹createSlice› gera os **tipos** (‹"carrinho/adicionar"›), os **action creators** e o **reducer** de uma vez.
- Dentro do ‹createSlice›, "mutar" o ‹state› é permitido, porque o **Immer** transforma isso numa cópia. **Fora** dele, mutar continua proibido.
- ‹useSelector› e ‹useDispatch› substituem o ‹connect›.
- **RTK Query** (dentro do RTK) cuida de buscar e cachear dados de API, no mesmo papel do TanStack Query.

>⏳ A linha do tempo: Flux (2014) → Redux (2015) com ‹connect› → redux-thunk/saga para assíncrono → hooks ‹useSelector› (2019) → Redux Toolkit como padrão oficial (2019/2020) → RTK Query (2021). Muitos projetos estão em algum ponto dessa linha, às vezes em vários ao mesmo tempo.

## Quando (e se) trocar

O Redux não está "morto"; ele é ótimo em apps grandes com muito estado de cliente e equipes grandes. Mas metade do que se colocava no Redux era **dado do servidor** (lista de produtos, usuário logado), e para isso existem ferramentas melhores:

| o que está no Redux | caminho moderno |
|---|---|
| dados vindos da API, com loading e erro à mão | **TanStack Query** ou **RTK Query** (cache, revalidação, deduplicação) |
| estado de interface global e pequeno (tema, modal aberto) | **Zustand**, Context ou ‹useState› no lugar certo |
| estado de formulário | ‹useState›/‹useActionState›, React Hook Form |
| estado complexo de cliente (editor, planilha) | continue no Redux Toolkit |
| Redux clássico que funciona | migre para RTK **aos poucos**: ‹configureStore› aceita os reducers antigos |

>💡 A migração recomendada pela documentação do Redux é gradual: troque ‹createStore› por ‹configureStore› (os reducers antigos continuam funcionando), depois converta um reducer por vez para ‹createSlice› e troque ‹connect› por hooks quando mexer em cada componente.
`,
  lab: {
    tipo: "js",
    enun: R`Duas partes.

**1. Um reducer puro de carrinho**, ‹carrinhoReducer(state, action)›, com estado inicial ‹{ itens: [] }› (quando ‹state› vier ‹undefined›). Cada item é ‹{ id, nome, preco, qtd }›.
- ‹"carrinho/adicionar"› com ‹payload: { id, nome, preco }›: se o id não está no carrinho, entra com ‹qtd: 1›; se já está, a ‹qtd› desse item sobe 1;
- ‹"carrinho/remover"› com ‹payload: id›: tira o item;
- ‹"carrinho/limpar"›: volta para ‹{ itens: [] }›;
- ação desconhecida: devolve **o mesmo objeto** ‹state›;
- **nunca** altere o estado recebido (os testes congelam o estado com ‹Object.freeze›: mutar gera erro).

E ‹selecionarTotal(state)›: soma ‹preco * qtd› de todos os itens.

**2. Um ‹criarSlice› simplificado**, ‹criarSlice({ name, initialState, reducers })›, que devolve ‹{ name, reducer, actions }›:
- para cada chave de ‹reducers›, ‹actions[chave](payload)› devolve ‹{ type: name + "/" + chave, payload }›, e ‹actions[chave].type› é essa mesma string;
- ‹reducer(state, action)› usa ‹initialState› se ‹state› for ‹undefined›, chama ‹reducers[chave](state, action)› quando o ‹type› é ‹name/chave›, e devolve ‹state› sem mudança para qualquer outra ação.

(Nossa versão não tem Immer: os reducers do slice **devolvem** o novo estado.)`,
    arquivos: { js: R`const inicial = { itens: [] };

function carrinhoReducer(state = inicial, action) {
  switch (action.type) {
    case "carrinho/adicionar":
      // BUG: isto MUTA o estado. Reescreva de forma imutável e trate o item repetido.
      state.itens.push({ ...action.payload, qtd: 1 });
      return state;
    // TODO: remover e limpar
    default:
      return state;
  }
}

function selecionarTotal(state) {
  // TODO
  return 0;
}

function criarSlice({ name, initialState, reducers }) {
  // TODO
  return { name, reducer: (state = initialState) => state, actions: {} };
}
` },
    sol: { js: R`const inicial = { itens: [] };

function carrinhoReducer(state = inicial, action) {
  switch (action.type) {
    case "carrinho/adicionar": {
      const p = action.payload;
      const existe = state.itens.some(i => i.id === p.id);
      if (existe) {
        return { ...state, itens: state.itens.map(i => (i.id === p.id ? { ...i, qtd: i.qtd + 1 } : i)) };
      }
      return { ...state, itens: [...state.itens, { ...p, qtd: 1 }] };
    }
    case "carrinho/remover":
      return { ...state, itens: state.itens.filter(i => i.id !== action.payload) };
    case "carrinho/limpar":
      return { itens: [] };
    default:
      return state;
  }
}

function selecionarTotal(state) {
  return state.itens.reduce((soma, i) => soma + i.preco * i.qtd, 0);
}

function criarSlice({ name, initialState, reducers }) {
  const actions = {};
  for (const chave of Object.keys(reducers)) {
    const type = name + "/" + chave;
    const criador = payload => ({ type, payload });
    criador.type = type;
    actions[chave] = criador;
  }
  function reducer(state = initialState, action) {
    const fatia = action.type.slice(0, name.length + 1);
    const chave = action.type.slice(name.length + 1);
    if (fatia === name + "/" && Object.prototype.hasOwnProperty.call(reducers, chave)) {
      return reducers[chave](state, action);
    }
    return state;
  }
  return { name, reducer, actions };
}
` },
    dica: R`Para não mutar: ‹[...state.itens, novo]› para adicionar, ‹state.itens.map(i => i.id === id ? { ...i, qtd: i.qtd + 1 } : i)› para incrementar e ‹filter› para remover. No ‹criarSlice›, percorra ‹Object.keys(reducers)›; uma função pode ter propriedades: ‹criador.type = type›.`,
    testes: [
      { d: "adicionar é imutável e soma a quantidade", f: R`const congela = o => { Object.freeze(o); Object.values(o).forEach(v => { if (v && typeof v === "object" && !Object.isFrozen(v)) congela(v); }); return o; }; const s0 = carrinhoReducer(undefined, { type: "@@init" }); if (!s0 || !Array.isArray(s0.itens) || s0.itens.length) return "Com state undefined, deveria devolver { itens: [] }"; const a = congela({ itens: [] }); const s1 = carrinhoReducer(a, { type: "carrinho/adicionar", payload: { id: 1, nome: "Caneca", preco: 30 } }); if (s1 === a) return "adicionar devolveu o mesmo objeto: crie um estado novo"; congela(s1); const s2 = carrinhoReducer(s1, { type: "carrinho/adicionar", payload: { id: 1, nome: "Caneca", preco: 30 } }); if (s2.itens.length !== 1 || s2.itens[0].qtd !== 2) return "Adicionar o mesmo id duas vezes deveria dar 1 item com qtd 2; recebi " + JSON.stringify(s2.itens); if (s1.itens[0].qtd !== 1) return "O estado anterior foi alterado"; return true;` },
      { d: "remover, limpar e ação desconhecida", f: R`const s = Object.freeze({ itens: Object.freeze([Object.freeze({ id: 1, nome: "A", preco: 10, qtd: 1 }), Object.freeze({ id: 2, nome: "B", preco: 5, qtd: 3 })]) }); const r = carrinhoReducer(s, { type: "carrinho/remover", payload: 1 }); if (r.itens.length !== 1 || r.itens[0].id !== 2) return "remover(1) deveria deixar só o id 2; recebi " + JSON.stringify(r.itens); const l = carrinhoReducer(s, { type: "carrinho/limpar" }); if (!l.itens || l.itens.length !== 0) return "limpar deveria dar { itens: [] }"; const x = carrinhoReducer(s, { type: "outra/coisa" }); return x === s || "Ação desconhecida deveria devolver o MESMO objeto state";` },
      { d: "selecionarTotal soma preço × quantidade", f: R`const t1 = selecionarTotal({ itens: [{ id: 1, preco: 10, qtd: 2 }, { id: 2, preco: 5.5, qtd: 1 }] }); const t2 = selecionarTotal({ itens: [] }); return (t1 === 25.5 && t2 === 0) || "Esperava 25.5 e 0; recebi " + t1 + " e " + t2;` },
      { d: "criarSlice gera action creators com type", f: R`const s = criarSlice({ name: "tema", initialState: { escuro: false }, reducers: { alternar: st => ({ ...st, escuro: !st.escuro }), definir: (st, a) => ({ ...st, escuro: a.payload }) } }); if (!s.actions || typeof s.actions.definir !== "function") return "actions.definir deveria ser uma função"; const a = s.actions.definir(true); if (a.type !== "tema/definir" || a.payload !== true) return "actions.definir(true) deveria dar { type: 'tema/definir', payload: true }; recebi " + JSON.stringify(a); return s.actions.alternar.type === "tema/alternar" || "actions.alternar.type deveria ser 'tema/alternar'";` },
      { d: "o reducer do slice responde só às próprias ações", f: R`const s = criarSlice({ name: "tema", initialState: { escuro: false }, reducers: { alternar: st => ({ ...st, escuro: !st.escuro }), definir: (st, a) => ({ ...st, escuro: a.payload }) } }); const e0 = s.reducer(undefined, { type: "@@init" }); if (!e0 || e0.escuro !== false) return "Com state undefined, o reducer deveria usar initialState"; const e1 = s.reducer(e0, s.actions.alternar()); if (e1.escuro !== true) return "alternar deveria inverter escuro"; const e2 = s.reducer(e1, s.actions.definir(false)); if (e2.escuro !== false) return "definir(false) deveria pôr escuro = false"; const e3 = s.reducer(e2, { type: "carrinho/alternar" }); return e3 === e2 || "Ação de outro slice deveria devolver o mesmo state";` }
    ]
  },
  quiz: [
    { p: "Por que um reducer Redux não pode fazer ‹state.itens.push(x); return state›?", o: ["Porque push é lento", "Porque arrays não são permitidos na store", "Porque muta o estado anterior: o React-Redux compara referências e não percebe a mudança, e o DevTools perde o histórico", "Porque o Redux só aceita objetos congelados com Object.freeze"], c: 2, exp: "Reducers devem ser puros e imutáveis. Mesmo objeto devolvido = 'nada mudou' para quem compara referências." },
    { p: "Dentro de um ‹createSlice› do Redux Toolkit, ‹state.itens.push(x)› é permitido?", o: ["Não, nunca", "Só em produção", "Só se o slice usar createAsyncThunk", "Sim, porque o Immer converte a 'mutação' num estado novo"], c: 3, exp: "O RTK usa Immer dentro do createSlice. Fora dele (num reducer escrito à mão), mutar continua errado." },
    { p: "O Redux de um projeto guarda principalmente listas vindas da API, com flags de loading e erro escritas à mão. Qual a melhoria mais natural?", o: ["Trocar tudo por Context", "Mover esses dados para TanStack Query ou RTK Query", "Usar localStorage", "Juntar tudo num único reducer gigante"], c: 1, exp: "Dado do servidor precisa de cache, revalidação e deduplicação; é exatamente o que essas bibliotecas fazem." }
  ],
  pc: [
    "Num projeto Vite + React, instale ‹@reduxjs/toolkit› e ‹react-redux›, crie um slice de contador, o ‹configureStore› e o ‹<Provider store={store}>›.",
    "Instale a extensão **Redux DevTools** no navegador e veja cada action despachada, o diff do estado e o 'time travel'.",
    "Escreva um reducer no estilo clássico (switch) e registre no mesmo ‹configureStore› junto com o slice: os dois convivem.",
    "Refaça o mesmo contador com Zustand (‹create((set) => ({ ... }))›) e compare o tamanho do código."
  ],
  links: [
    { t: "Redux: guia de início", u: "https://redux.js.org/introduction/getting-started" },
    { t: "Redux Toolkit: createSlice", u: "https://redux-toolkit.js.org/api/createSlice" },
    { t: "Redux: migrando para o Redux moderno", u: "https://redux.js.org/usage/migrating-to-modern-redux" },
    { t: "React Redux: hooks (useSelector, useDispatch)", u: "https://react-redux.js.org/api/hooks" },
    { t: "Zustand: documentação", u: "https://zustand.docs.pmnd.rs/" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "legado-6",
  t: "jQuery e React no mesmo sistema: ilhas e strangler fig",
  min: 40,
  zona: "react",
  body: R`
## O cenário mais comum de todos

Um sistema interno em PHP, ASP.NET WebForms, JSP ou Rails, com páginas geradas no servidor e muito jQuery: ‹$("#cliente").autocomplete(...)›, ‹$.ajax›, plugins de datepicker e de tabela. A empresa quer telas novas em React, mas não pode parar tudo para reescrever. A resposta é fazer os dois **conviverem**.

>⏳ Em 2010, "interatividade" era jQuery mexendo direto no DOM que o servidor mandou. Hoje o React desenha a partir do estado. Os dois funcionam, mas com uma regra de ouro: **cada pedaço do DOM tem um dono só.** Se o React e o jQuery mexem no mesmo elemento, um desfaz o que o outro fez.

## Ilhas: React só onde precisa

Você não precisa de um app React inteiro. O React pode ser montado em **vários pontos** de uma página que o servidor gerou:

~~~html | página do sistema antigo com duas ilhas
<!-- gerado pelo PHP/ASP como sempre -->
<div id="menu-antigo">...</div>
<div id="ilha-carrinho" data-usuario="42"></div>
<table id="tabela-jquery">...</table>
<div id="ilha-busca"></div>
<script src="/js/jquery.min.js"></script>
<script src="/dist/ilhas.js"></script>  <!-- bundle gerado pelo Vite -->
~~~

~~~jsx | ilhas.jsx (entrada do Vite)
import { createRoot } from "react-dom/client";
import Carrinho from "./Carrinho";
import Busca from "./Busca";

const el = document.getElementById("ilha-carrinho");
if (el) createRoot(el).render(<Carrinho usuarioId={el.dataset.usuario} />);

const busca = document.getElementById("ilha-busca");
if (busca) createRoot(busca).render(<Busca />);
~~~

- Dados do servidor chegam por **atributos ‹data-›** ou por um ‹<script type="application/json">› na página.
- Para o código antigo e as ilhas conversarem, use **eventos do navegador** (‹CustomEvent›), que os dois lados entendem:

~~~live web | código antigo e ilha nova conversando por eventos
<div style="display:flex;gap:16px">
  <fieldset><legend>Antigo (script solto)</legend>
    <button id="antigo">Adicionar produto</button>
  </fieldset>
  <fieldset><legend>Ilha nova</legend>
    <p id="ilha">Carrinho: 0 itens</p>
  </fieldset>
</div>
<script>
  // lado antigo: só dispara um evento, não sabe nada de React
  var botao = document.getElementById("antigo");
  botao.addEventListener("click", function () {
    window.dispatchEvent(new CustomEvent("carrinho:adicionar", { detail: { id: Date.now() } }));
  });

  // lado novo (num componente React, isto ficaria num useEffect com limpeza)
  var qtd = 0;
  function aoAdicionar(e) {
    qtd++;
    document.getElementById("ilha").textContent = "Carrinho: " + qtd + (qtd === 1 ? " item" : " itens");
    console.log("ilha recebeu", e.detail);
  }
  window.addEventListener("carrinho:adicionar", aoAdicionar);
</script>
~~~

## Plugin jQuery dentro de um componente React

O caminho inverso também acontece: uma tela nova em React precisa daquele datepicker ou da tabela jQuery que o time já conhece. A receita é sempre a mesma:

1. o React renderiza uma ‹<div ref={caixa}>› **vazia** e nunca mais mexe no conteúdo dela;
2. num ‹useEffect› com ‹[]›, você cria o plugin dentro de ‹caixa.current›;
3. a **limpeza** destrói o plugin (‹$(el).datepicker("destroy")›), senão sobram listeners e elementos quando o componente sai da tela;
4. mudanças de props vão para o plugin por outro efeito (‹plugin.definirValor(valor)›);
5. eventos do plugin voltam para o React por callback (‹aoMudar: setValor›).

~~~jsx | o padrão "embrulhar um plugin"
function DataAntiga({ valor, aoMudar }) {
  const caixa = useRef(null);
  const plugin = useRef(null);

  useEffect(() => {
    const $el = $(caixa.current).datepicker({ onSelect: aoMudar });
    plugin.current = $el;
    return () => $el.datepicker("destroy");      // limpeza obrigatória
  }, []);

  useEffect(() => {
    plugin.current?.datepicker("setDate", valor); // React → plugin
  }, [valor]);

  return <div ref={caixa} />;
}
~~~

>! O StrictMode monta, desmonta e monta de novo em desenvolvimento. Se a limpeza não destruir o plugin, você verá **dois** datepickers. Isso é o React avisando que a limpeza está faltando.

## Strangler fig: modernizar sem parar o sistema

O nome vem de uma figueira que cresce em volta de uma árvore antiga até substituí-la. Aplicado a software (termo de Martin Fowler):

1. coloque algo **na frente** do sistema antigo que decide para onde vai cada URL: um proxy reverso, o próprio Next com ‹rewrites›, ou o servidor antigo incluindo ilhas;
2. reescreva **uma funcionalidade por vez** no sistema novo (comece por algo pequeno e visível, com testes);
3. desvie aquela rota para o novo; o resto continua no antigo;
4. repita até o antigo não atender mais nada, e então desligue.

~~~js | next.config.js: o que o Next não conhece vai para o sistema antigo
module.exports = {
  async rewrites() {
    return {
      fallback: [{ source: "/:path*", destination: "https://sistema-antigo.interno/:path*" }],
    };
  },
};
~~~

>💡 A tentação é "reescrever do zero em seis meses". Quase sempre leva dois anos, o antigo continua recebendo correções nesse meio tempo e o novo nasce desatualizado. A migração em fatias entrega valor desde a primeira semana e pode parar a qualquer momento sem prejuízo.
`,
  lab: {
    tipo: "react",
    setup: SETUP_WIDGET,
    enun: R`Na página existe um "plugin jQuery" antigo: ‹window.WidgetLegado(elemento, { valor, aoMudar })›. Ele desenha um contador com o texto ‹Legado: N› (classe ‹.wl-valor›) e um botão ‹.wl-mais›, e devolve ‹{ definirValor(v), destruir() }›. Quando o botão do widget é clicado, ele chama ‹aoMudar(novoValor)›.

Complete o componente ‹ContadorLegado› para embrulhar o widget:

1. ao montar, crie o widget dentro de ‹caixa.current›, passando ‹valor› e ‹aoMudar›, e guarde o retorno em ‹widget.current›;
2. na **limpeza**, chame ‹widget.current.destruir()› (o teste conta quantos widgets estão vivos);
3. quando ‹valor› mudar (botão ‹#mais›, do React), chame ‹widget.current.definirValor(valor)›;
4. o clique no botão do widget já chama ‹aoMudar›, que atualiza ‹#valor-react›: confira que funciona.`,
    arquivos: { jsx: R`import { useState, useEffect, useRef } from "react";

// window.WidgetLegado(elemento, { valor, aoMudar }) já existe na página.
// Ele devolve { definirValor(v), destruir() }.

function ContadorLegado({ valor, aoMudar }) {
  const caixa = useRef(null);
  const widget = useRef(null);

  // TODO 1: ao montar, crie o widget dentro de caixa.current e guarde em widget.current
  // TODO 2: na limpeza, destrua o widget
  // TODO 3: quando "valor" mudar, avise o widget com definirValor

  return <div id="area" ref={caixa}></div>;
}

export default function App() {
  const [valor, setValor] = useState(5);
  const [visivel, setVisivel] = useState(true);
  return (
    <div>
      <p id="valor-react">React: {valor}</p>
      <button id="mais" onClick={() => setValor(v => v + 1)}>+1 (React)</button>{" "}
      <button id="alternar" onClick={() => setVisivel(v => !v)}>{visivel ? "Esconder" : "Mostrar"} widget</button>
      {visivel && <ContadorLegado valor={valor} aoMudar={setValor} />}
    </div>
  );
}` },
    sol: { jsx: R`import { useState, useEffect, useRef } from "react";

function ContadorLegado({ valor, aoMudar }) {
  const caixa = useRef(null);
  const widget = useRef(null);

  useEffect(() => {
    const w = window.WidgetLegado(caixa.current, { valor, aoMudar });
    widget.current = w;
    return () => {
      w.destruir();
      widget.current = null;
    };
  }, []);

  useEffect(() => {
    if (widget.current) widget.current.definirValor(valor);
  }, [valor]);

  return <div id="area" ref={caixa}></div>;
}

export default function App() {
  const [valor, setValor] = useState(5);
  const [visivel, setVisivel] = useState(true);
  return (
    <div>
      <p id="valor-react">React: {valor}</p>
      <button id="mais" onClick={() => setValor(v => v + 1)}>+1 (React)</button>{" "}
      <button id="alternar" onClick={() => setVisivel(v => !v)}>{visivel ? "Esconder" : "Mostrar"} widget</button>
      {visivel && <ContadorLegado valor={valor} aoMudar={setValor} />}
    </div>
  );
}` },
    dica: R`Primeiro efeito, com ‹[]›: ‹const w = window.WidgetLegado(caixa.current, { valor, aoMudar }); widget.current = w; return () => w.destruir();›. Segundo efeito, com ‹[valor]›: ‹if (widget.current) widget.current.definirValor(valor);›.`,
    testes: [
      { d: "o widget aparece dentro de #area", f: R`const ok = await t.until(() => t.$("#area .widget-legado"), 2000); if (!ok) return "Não encontrei o widget (.widget-legado) dentro de #area. Criou no useEffect?"; if (window.__vivos !== 1) return "Esperava 1 widget vivo, há " + window.__vivos; return t.text(".wl-valor") === "Legado: 5" || "O widget deveria começar com 'Legado: 5'; está '" + t.text(".wl-valor") + "'";` },
      { d: "React → widget: #mais atualiza o widget", f: R`await t.click("#mais"); const ok = await t.until(() => t.text(".wl-valor") === "Legado: 6", 1500); return !!ok || "Depois de +1 (React), o widget deveria mostrar 'Legado: 6'; está '" + t.text(".wl-valor") + "'. Faltou o efeito com definirValor?";` },
      { d: "widget → React: o botão do widget atualiza o estado", f: R`await t.click(".wl-mais"); const ok = await t.until(() => t.text("#valor-react") === "React: 7", 1500); return !!ok || "Depois do +1 do widget, #valor-react deveria ser 'React: 7'; está '" + t.text("#valor-react") + "'";` },
      { d: "a limpeza destrói o widget (sem vazamento)", f: R`await t.click("#alternar"); await t.wait(100); if (window.__vivos !== 0) return "Depois de esconder, deveria haver 0 widgets vivos, há " + window.__vivos + ". Faltou chamar destruir() na limpeza?"; await t.click("#alternar"); const ok = await t.until(() => t.$("#area .widget-legado"), 1500); if (!ok) return "Ao mostrar de novo, o widget deveria ser recriado"; return (window.__vivos === 1 && t.text(".wl-valor") === "Legado: 7") || "Ao remontar, esperava 1 widget com 'Legado: 7'; há " + window.__vivos + " e o texto é '" + t.text(".wl-valor") + "'";` }
    ]
  },
  quiz: [
    { p: "Qual a regra de ouro ao misturar jQuery e React na mesma tela?", o: ["Carregar o jQuery depois do React", "Usar só jQuery 3", "Cada pedaço do DOM tem um dono só: o React não mexe dentro da div do plugin, e o plugin não mexe no que o React desenha", "Envolver o plugin em dangerouslySetInnerHTML"], c: 2, exp: "Se os dois alteram o mesmo nó, um desfaz o trabalho do outro e o React perde o controle do que está na tela." },
    { p: "Em desenvolvimento aparecem dois datepickers iguais no componente que embrulha o plugin. Causa mais provável?", o: ["Bug do jQuery", "Faltou key", "O StrictMode montou duas vezes e a limpeza não destruiu o plugin", "O plugin foi importado duas vezes no package.json"], c: 2, exp: "A montagem dupla do StrictMode existe para revelar exatamente isso: efeito sem limpeza correta." },
    { p: "O que é a estratégia strangler fig?", o: ["Reescrever tudo e trocar num fim de semana", "Congelar o sistema antigo para sempre", "Rodar o sistema antigo e o novo lado a lado para sempre, sem desligar nenhum", "Substituir o sistema antigo por partes, desviando rota por rota para o novo até o antigo não atender mais nada"], c: 3, exp: "Migração incremental, com valor entregue desde o começo e risco pequeno a cada passo." }
  ],
  pc: [
    "Crie uma página HTML simples com jQuery (via CDN) e um ‹<div id=\"ilha\">›. Num projeto Vite separado, gere um bundle com um componente React montado em ‹#ilha› e inclua o ‹.js› gerado na página.",
    "Faça o código jQuery disparar ‹window.dispatchEvent(new CustomEvent(\"x\", { detail }))› e o componente React ouvir esse evento num ‹useEffect› com limpeza.",
    "Embrulhe um plugin real (por exemplo, o datepicker do jQuery UI) num componente com ‹useRef› e ‹useEffect›, ligue o StrictMode e confirme que não aparecem dois.",
    "Leia o texto de Martin Fowler sobre strangler fig e pense em qual seria a primeira 'fatia' de um sistema que você conhece."
  ],
  links: [
    { t: "react.dev: adicionar React a um projeto existente", u: "https://react.dev/learn/add-react-to-an-existing-project" },
    { t: "react.dev: manipular o DOM com refs", u: "https://react.dev/learn/manipulating-the-dom-with-refs" },
    { t: "react.dev: conectar a um widget de terceiros (efeitos)", u: "https://react.dev/learn/synchronizing-with-effects#controlling-non-react-widgets" },
    { t: "Martin Fowler: Strangler Fig Application", u: "https://martinfowler.com/bliki/StranglerFigApplication.html" },
    { t: "nextjs.org: rewrites (fallback)", u: "https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "legado-7",
  t: "Ler código alheio e depurar: repositório desconhecido, hidratação e logs",
  min: 40,
  body: R`
## O roteiro dos primeiros 30 minutos

Você recebeu acesso ao repositório e uma tarefa: "o botão Exportar da tela de pedidos está gerando CSV sem a coluna de data". Ninguém lê um projeto de ponta a ponta. Você **investiga**, como um detetive, do geral para o específico:

1. **README** e ‹CONTRIBUTING›: como rodar, variáveis de ambiente, convenções. Se não existir, essa é sua primeira contribuição.
2. **‹package.json›**: a seção ‹scripts› diz como rodar (‹dev›, ‹build›, ‹test›, ‹lint›); as dependências dizem a arquitetura (aula 1 deste módulo); ‹engines› diz a versão do Node.
3. **O lockfile** diz o gerenciador: ‹pnpm-lock.yaml› → pnpm, ‹yarn.lock› → yarn, ‹package-lock.json› → npm. Use o mesmo, senão você gera um lockfile novo e briga com o time.
4. **‹.env.example›**: quais variáveis você precisa pedir.
5. **Estrutura de pastas**: ‹app/› ou ‹pages/›? onde ficam ‹components/›, ‹lib/›, ‹services/›, ‹store/›?
6. **Rode o projeto** antes de mudar qualquer coisa. Se não sobe, anote o que você precisou fazer: vira melhoria no README.

## Achar o código da tela: busque pelo texto

A técnica mais eficiente que existe: **procure o texto que aparece na tela**. O rótulo "Exportar CSV" está em algum arquivo; dali você puxa o fio.

~~~bash | buscar no repositório
# VS Code: Ctrl+Shift+F (respeita o .gitignore, ignora node_modules)
git grep -n "Exportar CSV"          # busca só nos arquivos versionados
rg -n "Exportar CSV" src/           # ripgrep, muito rápido
~~~

Daí em diante: **Ir para definição** (F12) e **Localizar referências** (Shift+F12) no VS Code levam você da tela ao handler, do handler ao serviço, do serviço à API.

>💡 Se o texto não aparece no código, ele vem de outro lugar: arquivo de tradução (i18n, ‹pt-BR.json›), do banco, de um CMS. Busque por um pedaço menor ou pela chave de tradução.

## A história do código: git log e git blame

O código diz **o quê**; o histórico diz **por quê**.

~~~bash | arqueologia com Git
git log --oneline -- src/pedidos/exportar.ts   # commits que mexeram neste arquivo
git log -p -S "dataPedido"                     # commits que adicionaram/removeram esse texto
git blame -w src/pedidos/exportar.ts           # quem mudou cada linha, e em que commit
git show 3f2a91c                               # o commit inteiro (e a mensagem!)
git bisect start                               # busca binária pelo commit que quebrou algo
~~~

‹blame› não é para culpar ninguém: é para achar o commit, ler a mensagem, o PR e a tarefa ligada a ele. Muitas vezes a "linha estranha" corrige um bug que voltaria se você a apagasse.

## Erro de hidratação no Next

O erro mais típico de quem começa num projeto Next: **"Hydration failed because the server rendered HTML didn't match the client"** (o texto exato varia com a versão). Lembre o que acontece: o servidor gera o HTML, o navegador recebe e o React "hidrata", ou seja, renderiza de novo no navegador e **liga** os eventos ao HTML existente. Se o resultado no navegador for diferente do HTML que veio do servidor, o React reclama.

| causa | exemplo | correção |
|---|---|---|
| valor que muda entre servidor e cliente | ‹new Date().toLocaleTimeString()›, ‹Math.random()› na renderização | calcular no ‹useEffect›, ou gerar no servidor e passar como prop |
| código que só existe no navegador | ‹typeof window !== "undefined" ? ... : ...›, ‹localStorage› na renderização | ler depois de montar (‹useEffect›) |
| fuso horário e idioma diferentes | ‹toLocaleDateString()› sem fixar ‹timeZone› | fixar ‹timeZone›/locale ou formatar no cliente |
| HTML inválido | ‹<div>› dentro de ‹<p>›, ‹<a>› dentro de ‹<a>› | corrigir o aninhamento |
| extensões do navegador | tradutores e gerenciadores de senha alteram o DOM | testar em aba anônima |

~~~live react | o padrão "só depois de montar" (sem diferença na hidratação)
import { useState, useEffect } from "react";

export default function App() {
  const [montado, setMontado] = useState(false);
  useEffect(() => setMontado(true), []);   // só roda no navegador

  return (
    <p>
      Hora local: {montado ? new Date().toLocaleTimeString("pt-BR") : "carregando…"}
    </p>
  );
}
~~~

No servidor e na primeira renderização do navegador, o texto é "carregando…" (iguais, sem erro); depois o efeito troca pela hora. Para um texto pontual que **vai** diferir (um horário), existe também ‹suppressHydrationWarning› no elemento.

## Onde aparece o meu console.log?

| código | onde o log aparece |
|---|---|
| Server Component, Server Action, ‹route.ts›, ‹proxy.ts› (App Router) | no **terminal** onde roda ‹pnpm dev› (em produção, nos logs do servidor/Vercel) |
| ‹getServerSideProps›, ‹getStaticProps›, ‹pages/api› (Pages Router) | no **terminal** |
| corpo de um Client Component | no **terminal** (na renderização do servidor) **e** no **navegador** |
| ‹useEffect›, handlers de clique | só no **navegador** (F12 → Console) |

>! "Meu console.log não aparece!" quase sempre significa que você está olhando o lugar errado. Em desenvolvimento, versões recentes do Next também repetem no console do navegador os logs dos Server Components, marcados como vindos do servidor, mas a fonte da verdade é o terminal.

>⏳ No PHP você fazia ‹var_dump($x); die;› e o resultado aparecia na página. Agora há dois "lados" executando o mesmo projeto. Saber de que lado cada linha roda é metade da depuração em Next.
`,
  lab: {
    tipo: "js",
    enun: R`Automatize dois passos da investigação de um repositório.

1. ‹comoRodar(pkg, arquivos)›: recebe o ‹package.json› (objeto) e a lista de arquivos da raiz. Devolve o comando para subir o projeto em desenvolvimento:
   - gerenciador pelo lockfile: ‹pnpm-lock.yaml› → ‹pnpm›; ‹yarn.lock› → ‹yarn›; senão ‹npm›;
   - script: ‹dev› se existir; senão ‹start›; se nenhum existir, devolva ‹null›;
   - formato: ‹"pnpm dev"›, ‹"yarn dev"›, ‹"pnpm start"›; no npm, ‹"npm run dev"› para ‹dev› e ‹"npm start"› para ‹start›.
2. ‹buscarTexto(repo, texto)›: ‹repo› é um objeto ‹{ "caminho": "conteúdo" }›. Devolva um array de strings ‹"caminho:linha"› (linha começando em 1) de cada linha que contém o texto, **sem diferenciar maiúsculas de minúsculas**, na ordem dos arquivos e das linhas. Ignore arquivos dentro de ‹node_modules/›, ‹.next/› e ‹dist/› (como o ‹git grep› e o VS Code fazem).`,
    arquivos: { js: R`function comoRodar(pkg, arquivos) {
  // TODO: descobrir o gerenciador pelo lockfile e o script (dev ou start)
  return "npm run dev";
}

function buscarTexto(repo, texto) {
  const achados = [];
  // TODO: percorra Object.keys(repo), quebre o conteúdo em linhas e compare sem diferenciar maiúsculas
  return achados;
}

const repo = {
  "app/pedidos/page.tsx": "export default function Page() {\n  return <BotaoExportar />;\n}",
  "components/BotaoExportar.tsx": "export function BotaoExportar() {\n  return <button>Exportar CSV</button>;\n}",
};
console.log(buscarTexto(repo, "exportar csv"));
` },
    sol: { js: R`function comoRodar(pkg, arquivos) {
  const scripts = (pkg && pkg.scripts) || {};
  const script = scripts.dev ? "dev" : scripts.start ? "start" : null;
  if (!script) return null;
  let gerenciador = "npm";
  if (arquivos.includes("pnpm-lock.yaml")) gerenciador = "pnpm";
  else if (arquivos.includes("yarn.lock")) gerenciador = "yarn";
  if (gerenciador === "npm") return script === "start" ? "npm start" : "npm run " + script;
  return gerenciador + " " + script;
}

function buscarTexto(repo, texto) {
  const achados = [];
  const alvo = texto.toLowerCase();
  const ignorados = ["node_modules/", ".next/", "dist/"];
  for (const caminho of Object.keys(repo)) {
    if (ignorados.some(p => caminho.startsWith(p) || caminho.includes("/" + p))) continue;
    repo[caminho].split("\n").forEach((linha, i) => {
      if (linha.toLowerCase().includes(alvo)) achados.push(caminho + ":" + (i + 1));
    });
  }
  return achados;
}

const repo = {
  "app/pedidos/page.tsx": "export default function Page() {\n  return <BotaoExportar />;\n}",
  "components/BotaoExportar.tsx": "export function BotaoExportar() {\n  return <button>Exportar CSV</button>;\n}",
};
console.log(buscarTexto(repo, "exportar csv"));
` },
    dica: R`Em ‹comoRodar›, descubra primeiro o script (‹pkg.scripts.dev›, depois ‹start›) e devolva ‹null› cedo se não houver. Em ‹buscarTexto›, use ‹conteudo.split("\n").forEach((linha, i) => ...)› e compare ‹linha.toLowerCase().includes(texto.toLowerCase())›; a linha é ‹i + 1›.`,
    testes: [
      { d: "descobre o gerenciador pelo lockfile", f: R`const pkg = { scripts: { dev: "next dev", build: "next build" } }; const a = comoRodar(pkg, ["package.json", "pnpm-lock.yaml"]), b = comoRodar(pkg, ["package.json", "yarn.lock"]), c = comoRodar(pkg, ["package.json", "package-lock.json"]); return (a === "pnpm dev" && b === "yarn dev" && c === "npm run dev") || "Esperava pnpm dev, yarn dev, npm run dev; recebi " + [a, b, c].join(", ");` },
      { d: "usa start quando não há dev, e null sem scripts", f: R`const pkg = { scripts: { start: "react-scripts start" } }; const a = comoRodar(pkg, ["package-lock.json"]), b = comoRodar(pkg, ["pnpm-lock.yaml"]), c = comoRodar({ scripts: { build: "tsc" } }, ["yarn.lock"]), d = comoRodar({}, []); return (a === "npm start" && b === "pnpm start" && c === null && d === null) || "Esperava npm start, pnpm start, null, null; recebi " + JSON.stringify([a, b, c, d]);` },
      { d: "acha o texto com arquivo e linha", f: R`const repo = { "app/page.tsx": "import x from 'y';\nexport default function P() {\n  return <h1>Pedidos</h1>;\n}", "components/Exportar.tsx": "// botão\nexport function Exportar() {\n  return <button>Exportar CSV</button>;\n}\n// exportar csv também no menu" }; const r = buscarTexto(repo, "exportar csv"); return JSON.stringify(r) === JSON.stringify(["components/Exportar.tsx:3", "components/Exportar.tsx:5"]) || "Esperava [components/Exportar.tsx:3, components/Exportar.tsx:5]; recebi " + JSON.stringify(r);` },
      { d: "ignora node_modules, .next e dist", f: R`const repo = { "node_modules/lib/index.js": "Exportar CSV", ".next/server/app.js": "Exportar CSV", "dist/main.js": "Exportar CSV", "src/a.ts": "nada\nExportar CSV" }; const r = buscarTexto(repo, "Exportar CSV"); return JSON.stringify(r) === JSON.stringify(["src/a.ts:2"]) || "Só src/a.ts:2 deveria aparecer; recebi " + JSON.stringify(r);` }
    ]
  },
  quiz: [
    { p: "Você precisa achar o código do botão \"Gerar boleto\" num repositório desconhecido. Qual o primeiro passo mais eficiente?", o: ["Ler todos os componentes em ordem alfabética", "Perguntar ao time antes de olhar", "Buscar o texto \"Gerar boleto\" no projeto (Ctrl+Shift+F ou git grep)", "Rodar o projeto e clicar em tudo até achar"], c: 2, exp: "O texto da tela é o fio da meada. Se não aparecer, procure por pedaços ou pela chave de tradução." },
    { p: "Um Client Component mostra ‹{new Date().toLocaleTimeString()}› e o Next acusa erro de hidratação. Por quê?", o: ["A hora calculada no servidor é diferente da calculada no navegador alguns instantes depois", "Client Components não podem usar Date", "Faltou \"use server\"", "O Next não suporta toLocaleTimeString no servidor"], c: 0, exp: "O HTML do servidor e a renderização do cliente divergem. Calcule depois de montar (useEffect) ou use suppressHydrationWarning nesse texto." },
    { p: "Onde aparece um ‹console.log› escrito dentro de um Server Component?", o: ["No console do navegador apenas", "No terminal onde o Next está rodando (logs do servidor)", "Em lugar nenhum", "Na aba Network do DevTools"], c: 1, exp: "Server Components rodam no servidor. Em desenvolvimento o Next pode repetir o log no navegador, mas a origem é o terminal." }
  ],
  pc: [
    "Escolha um repositório open source de Next.js que você nunca viu. Em 30 minutos, sem rodar nada, responda: qual gerenciador, qual roteador (‹app/› ou ‹pages/›), onde ficam os componentes e como se roda.",
    "Clone e rode esse projeto. Escolha um texto da tela e encontre o componente com ‹git grep -n \"texto\"›.",
    "Rode ‹git log --oneline -- caminho/do/arquivo› e ‹git blame› nele. Abra um commit com ‹git show› e leia a mensagem.",
    "Provoque um erro de hidratação de propósito (‹Math.random()› num Client Component), leia a mensagem completa no navegador e corrija com o padrão 'só depois de montar'.",
    "Coloque um ‹console.log› num Server Component e outro num ‹useEffect›: confira onde cada um aparece."
  ],
  links: [
    { t: "nextjs.org: erro de hidratação (causas e soluções)", u: "https://nextjs.org/docs/messages/react-hydration-error" },
    { t: "react.dev: hydrateRoot", u: "https://react.dev/reference/react-dom/client/hydrateRoot" },
    { t: "Git: git blame", u: "https://git-scm.com/docs/git-blame" },
    { t: "Git: git log (opção -S)", u: "https://git-scm.com/docs/git-log" },
    { t: "VS Code: buscar em todos os arquivos", u: "https://code.visualstudio.com/docs/editing/codebasics#_search-across-files" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "legado-8",
  t: "Git em equipe: pull request, code review, conflitos e rebase",
  min: 40,
  body: R`
## O fluxo de um time

No módulo de ferramentas você viu os comandos. Aqui o foco é o que muda quando há **outras pessoas** mexendo no mesmo código ao mesmo tempo.

1. Uma tarefa = uma **branch** curta: ‹feat/exportar-com-data›, ‹fix/total-negativo›. Siga o padrão de nomes do time.
2. **PR pequeno**: até umas 300 linhas é revisável com atenção; 2.000 linhas recebem um "LGTM" (looks good to me) sem ninguém ler de verdade.
3. **Descrição do PR**: o que mudou, por quê (link da tarefa), como testar, prints se for visual. Abra como **Draft** se ainda não está pronto, para receber opinião cedo.
4. **CI verde** antes de pedir revisão: testes, lint, build.
5. Revisão, ajustes, aprovação, **merge** (muitas vezes "Squash and merge", que junta os commits do PR em um só na ‹main›).

## Code review: os dois lados

Quem **revisa** procura: a mudança faz o que a tarefa pede? Tem caso não tratado (lista vazia, erro da API, usuário sem permissão)? Tem teste? Segue o padrão do projeto? Dá para entender daqui a seis meses?

Quem **é revisado**: responda todo comentário (com mudança ou com explicação), não leve para o lado pessoal e não force merge com comentário pendente.

| comentário ruim | comentário bom |
|---|---|
| "Isso está errado." | "Se ‹itens› vier vazio, ‹itens[0].data› quebra. Que tal um retorno antecipado?" |
| "Por que não usou X?" | "sugestão (não bloqueia): ‹Intl.DateTimeFormat› evita a dependência do moment aqui." |
| aprovar sem ler | "Testei localmente o fluxo de exportação; só um ponto abaixo." |

>💡 Prefixos como **nit:** (detalhe, não bloqueia), **sugestão:** e **dúvida:** deixam claro o peso de cada comentário. Elogiar o que ficou bom também faz parte da revisão.

## Conflitos de merge na prática

Enquanto você trabalhava, alguém mudou a mesma linha na ‹main›. Ao atualizar sua branch, o Git para e marca o arquivo:

~~~txt | um conflito com contexto (estilo diff3)
function limitePorPagina() {
<<<<<<< HEAD
  return 20;
||||||| base
  return 10;
=======
  return Number(process.env.LIMITE ?? 50);
>>>>>>> origin/main
}
~~~

- entre ‹<<<<<<<› e ‹|||||||› (ou ‹=======›): a versão **atual** da sua branch (‹HEAD›, "ours");
- entre ‹|||||||› e ‹=======›: como era **antes** das duas mudanças (só aparece com ‹git config --global merge.conflictStyle diff3›, e ajuda muito a entender a intenção de cada lado);
- entre ‹=======› e ‹>>>>>>>›: a versão que está **chegando** ("theirs").

A resolução certa raramente é "fica o meu" ou "fica o deles": aqui, talvez seja ‹Number(process.env.LIMITE ?? 20)›. Você edita, apaga **todos** os marcadores, roda os testes, ‹git add› no arquivo e conclui (‹git commit› no merge, ‹git rebase --continue› no rebase). Desistiu? ‹git merge --abort› ou ‹git rebase --abort› voltam tudo como estava.

## Merge ou rebase?

Os dois trazem as mudanças da ‹main› para a sua branch. A diferença é o desenho do histórico:

~~~txt | merge: preserva tudo, cria um commit de junção
main:     A---B---C---F
               \       \
sua:            D---E---M      (M = merge commit)
~~~

~~~txt | rebase: reaplica seus commits em cima da main (histórico linear)
main:     A---B---C---F
                       \
sua:                    D'--E'  (D' e E' são commits NOVOS, com outro hash)
~~~

~~~bash | atualizar sua branch com rebase
git fetch origin
git rebase origin/main          # resolve conflitos commit a commit
git push --force-with-lease     # a branch remota precisa ser reescrita
~~~

| | merge | rebase |
|---|---|---|
| histórico | real, com bifurcações | linear, mais fácil de ler |
| reescreve commits? | não | sim (hashes novos) |
| conflitos | resolvidos uma vez | podem aparecer em cada commit reaplicado |
| seguro em branch compartilhada? | sim | **não** |

>! A regra de ouro do rebase: **nunca reescreva commits que outras pessoas já baixaram** (‹main›, ‹develop›, a branch de um colega). Na sua branch pessoal, rebase é ótimo. E prefira ‹--force-with-lease› a ‹--force›: ele recusa o push se alguém tiver enviado algo que você ainda não viu.

>⏳ No SVN, atualizar era ‹svn update› e todo mundo commitava direto no tronco; um conflito podia travar o time inteiro. Com branches baratas e PRs, cada pessoa trabalha isolada e a integração acontece em pedaços pequenos e revisados.

>💡 Se algo der muito errado (rebase que apagou trabalho, reset no commit errado), ‹git reflog› lista por onde o seu ‹HEAD› passou nos últimos dias. Quase nada se perde de verdade no Git enquanto você não apaga a pasta.
`,
  lab: {
    tipo: "js",
    enun: R`Escreva um resolvedor de conflitos simples (o que os botões "Accept Current / Incoming / Both" do VS Code fazem).

1. ‹contarConflitos(texto)›: quantos blocos de conflito existem (cada bloco começa numa linha que começa com ‹<<<<<<<›).
2. ‹resolverConflitos(texto, estrategia)›: devolve o texto **sem nenhum marcador**, escolhendo em cada bloco:
   - ‹"nosso"›: só as linhas da parte atual (entre ‹<<<<<<<› e ‹=======›, ou até ‹|||||||› se houver);
   - ‹"deles"›: só as linhas da parte que chega (entre ‹=======› e ‹>>>>>>>›);
   - ‹"ambos"›: as linhas do nosso e, em seguida, as do deles.
   - Se houver a seção base (‹|||||||› até ‹=======›, estilo diff3), ela é **descartada**.
   - Linhas fora dos conflitos ficam como estão. Quebre e junte o texto com ‹"\n"›.`,
    arquivos: { js: R`function contarConflitos(texto) {
  // TODO
  return 0;
}

function resolverConflitos(texto, estrategia) {
  // TODO: percorra as linhas guardando em que parte do conflito você está
  return texto;
}

const exemplo = [
  "const a = 1;",
  "<<<<<<< HEAD",
  "const limite = 20;",
  "=======",
  "const limite = 50;",
  ">>>>>>> feat/paginacao",
  "const b = 2;",
].join("\n");
console.log(contarConflitos(exemplo));
console.log(resolverConflitos(exemplo, "deles"));
` },
    sol: { js: R`function contarConflitos(texto) {
  return texto.split("\n").filter(l => l.startsWith("<<<<<<<")).length;
}

function resolverConflitos(texto, estrategia) {
  const saida = [];
  let parte = null; // null | "nosso" | "base" | "deles"
  let nosso = [];
  let deles = [];
  for (const linha of texto.split("\n")) {
    if (linha.startsWith("<<<<<<<")) { parte = "nosso"; nosso = []; deles = []; continue; }
    if (parte && linha.startsWith("|||||||")) { parte = "base"; continue; }
    if (parte && linha.startsWith("=======")) { parte = "deles"; continue; }
    if (parte && linha.startsWith(">>>>>>>")) {
      if (estrategia === "nosso") saida.push(...nosso);
      else if (estrategia === "deles") saida.push(...deles);
      else saida.push(...nosso, ...deles);
      parte = null;
      continue;
    }
    if (parte === "nosso") nosso.push(linha);
    else if (parte === "deles") deles.push(linha);
    else if (parte === null) saida.push(linha);
  }
  return saida.join("\n");
}

const exemplo = [
  "const a = 1;",
  "<<<<<<< HEAD",
  "const limite = 20;",
  "=======",
  "const limite = 50;",
  ">>>>>>> feat/paginacao",
  "const b = 2;",
].join("\n");
console.log(contarConflitos(exemplo));
console.log(resolverConflitos(exemplo, "deles"));
` },
    dica: R`Uma variável ‹parte› com os valores ‹null›, ‹"nosso"›, ‹"base"› e ‹"deles"› resolve: cada marcador muda a parte, e ao chegar no ‹>>>>>>>› você empurra para a saída as linhas guardadas conforme a estratégia. Linhas com ‹parte === null› vão direto para a saída.`,
    testes: [
      { d: "conta os blocos de conflito", f: R`const t1 = ["a", "<<<<<<< HEAD", "x", "=======", "y", ">>>>>>> b", "c", "<<<<<<< HEAD", "z", "=======", "w", ">>>>>>> b"].join("\n"); const a = contarConflitos(t1), b = contarConflitos("sem conflito\nnenhum"); return (a === 2 && b === 0) || "Esperava 2 e 0; recebi " + a + " e " + b;` },
      { d: "nosso e deles", f: R`const tx = ["inicio", "<<<<<<< HEAD", "const limite = 20;", "=======", "const limite = 50;", "const extra = true;", ">>>>>>> feat/x", "fim"].join("\n"); const n = resolverConflitos(tx, "nosso"), d = resolverConflitos(tx, "deles"); if (n !== "inicio\nconst limite = 20;\nfim") return "nosso deveria dar 3 linhas: inicio / const limite = 20; / fim. Recebi: " + JSON.stringify(n); return d === "inicio\nconst limite = 50;\nconst extra = true;\nfim" || "deles deveria manter as duas linhas que chegam. Recebi: " + JSON.stringify(d);` },
      { d: "ambos, com vários conflitos", f: R`const tx = ["<<<<<<< HEAD", "import A from 'a';", "=======", "import B from 'b';", ">>>>>>> main", "meio", "<<<<<<< HEAD", "x()", "=======", "y()", ">>>>>>> main"].join("\n"); const r = resolverConflitos(tx, "ambos"); if (/<{7}|={7}|>{7}/.test(r)) return "Sobrou marcador no resultado: " + JSON.stringify(r); return r === "import A from 'a';\nimport B from 'b';\nmeio\nx()\ny()" || "Recebi: " + JSON.stringify(r);` },
      { d: "descarta a seção base do diff3", f: R`const tx = ["function f() {", "<<<<<<< HEAD", "  return 20;", "||||||| base", "  return 10;", "=======", "  return 50;", ">>>>>>> origin/main", "}"].join("\n"); const n = resolverConflitos(tx, "nosso"), a = resolverConflitos(tx, "ambos"); if (n !== "function f() {\n  return 20;\n}") return "Com diff3, nosso deveria ignorar a base. Recebi: " + JSON.stringify(n); return a === "function f() {\n  return 20;\n  return 50;\n}" || "Com diff3, ambos não deveria incluir 'return 10'. Recebi: " + JSON.stringify(a);` }
    ]
  },
  quiz: [
    { p: "Você fez rebase da sua branch pessoal, que já estava no GitHub. Como enviar?", o: ["‹git push› normal", "Apagar a branch remota e criar outra", "‹git push --set-upstream› de novo", "‹git push --force-with-lease›"], c: 3, exp: "O rebase criou commits novos; a branch remota precisa ser reescrita. O ‹--force-with-lease› recusa se alguém tiver enviado algo que você não viu." },
    { p: "Quando NÃO fazer rebase?", o: ["Na sua branch local antes de abrir o PR", "Nunca há problema", "Em commits que outras pessoas já baixaram, como a main", "Em branches com mais de 10 commits"], c: 2, exp: "Rebase reescreve hashes. Em branch compartilhada, isso bagunça o histórico de todo mundo." },
    { p: "Qual comentário de code review é mais útil?", o: ["\"Se a lista vier vazia, itens[0] quebra; sugiro um retorno antecipado.\"", "\"Não gostei.\"", "Aprovar sem comentar para não atrasar", "\"Eu faria diferente.\""], c: 0, exp: "Comentário bom aponta o problema concreto, o impacto e uma sugestão." }
  ],
  pc: [
    "Rode ‹git config --global merge.conflictStyle diff3› (ou ‹zdiff3› em Git 2.35+) e provoque um conflito: veja a seção base aparecer.",
    "Numa branch sua com dois commits, faça ‹git rebase origin/main› e compare os hashes antes e depois com ‹git log --oneline›.",
    "Teste ‹git rebase --abort› e ‹git merge --abort› no meio de um conflito. Depois rode ‹git reflog› e veja o histórico de tudo o que você fez.",
    "Abra um PR num repositório seu com descrição (o quê, por quê, como testar) e revise o próprio PR pela aba 'Files changed', comentando uma linha.",
    "Configure ‹git config --global pull.rebase true› se o seu time preferir histórico linear (pergunte antes)."
  ],
  links: [
    { t: "Pro Git: rebase (em português)", u: "https://git-scm.com/book/pt-br/v2/Branches-no-Git-Rebase" },
    { t: "Git: git rebase", u: "https://git-scm.com/docs/git-rebase" },
    { t: "GitHub Docs: sobre revisões de pull request", u: "https://docs.github.com/pt/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/about-pull-request-reviews" },
    { t: "GitHub Docs: resolver conflito na linha de comando", u: "https://docs.github.com/pt/pull-requests/collaborating-with-pull-requests/addressing-merge-conflicts/resolving-a-merge-conflict-using-the-command-line" },
    { t: "Git: git reflog", u: "https://git-scm.com/docs/git-reflog" }
  ]
}

  ]
});
}
