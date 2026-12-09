{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];

/* API falsa usada no laboratório de busca de dados */
const SETUP_FETCH = R`
(function () {
  var USUARIOS = { 1: { id: 1, nome: "Ana Souza", cidade: "Recife" }, 2: { id: 2, nome: "Bruno Lima", cidade: "Curitiba" } };
  window.fetch = function (url, opcoes) {
    opcoes = opcoes || {};
    var m = String(url).match(/\/api\/usuarios\/(\d+)/);
    var id = m ? Number(m[1]) : 0;
    var atraso = id === 1 ? 700 : 250;
    return new Promise(function (ok, falha) {
      var sinal = opcoes.signal;
      if (sinal && sinal.aborted) return falha(new DOMException("A requisição foi cancelada", "AbortError"));
      var h = { "Content-Type": "application/json" };
      var tm = setTimeout(function () {
        if (id === 3) ok(new Response(JSON.stringify({ erro: "Falha no servidor" }), { status: 500, headers: h }));
        else if (USUARIOS[id]) ok(new Response(JSON.stringify(USUARIOS[id]), { status: 200, headers: h }));
        else ok(new Response(JSON.stringify({ erro: "Não encontrado" }), { status: 404, headers: h }));
      }, atraso);
      if (sinal) sinal.addEventListener("abort", function () {
        clearTimeout(tm);
        falha(new DOMException("A requisição foi cancelada", "AbortError"));
      });
    });
  };
})();
`;

M.push({
  id: "reactpro",
  n: 7,
  t: "React na prática: efeitos, dados, estado e React 19",
  zona: "estado",
  fase: 3,
  resumo: "useEffect sem exageros, busca de dados com loading/erro/cancelamento, refs, reducer, Context, hooks próprios, as novidades do React 19 e performance.",
  aulas: [

/* ------------------------------------------------------------------ */
{
  id: "reactpro-1",
  t: "useEffect: sincronizar com o mundo de fora",
  min: 40,
  body: R`
## Para que serve um efeito

Um componente React, idealmente, é uma função **pura**: recebe props e estado, devolve JSX, sem mexer em nada fora dele. Mas aplicações reais precisam conversar com coisas que o React não controla: um timer, o título da aba, um ‹addEventListener› na janela, um WebSocket, um mapa do Google, um widget jQuery antigo. Para isso existe o ‹useEffect›.

> **Efeito = sincronizar o componente com um sistema externo.** "Enquanto este componente estiver na tela com estes valores, mantenha aquele sistema de fora em sincronia."

~~~jsx
useEffect(() => {
  // 1. conecta / começa (roda DEPOIS que a tela foi atualizada)
  const id = setInterval(tick, 1000);
  // 2. limpeza: desconecta / para
  return () => clearInterval(id);
}, [/* 3. dependências */]);
~~~

1. o corpo roda **depois** da renderização (a tela já está pintada);
2. a função devolvida é a **limpeza**: roda antes do efeito rodar de novo e quando o componente sai da tela;
3. as **dependências** dizem quando ressincronizar: o efeito roda de novo só se algum desses valores mudou.

| dependências | quando o efeito roda |
|---|---|
| ‹[]› | só depois da primeira renderização (e limpa ao desmontar) |
| ‹[a, b]› | na primeira vez e sempre que ‹a› ou ‹b› mudar |
| sem o array | depois de **toda** renderização (raramente é o que você quer) |

~~~live react | um relógio: efeito com limpeza
import { useState, useEffect } from "react";

function Relogio() {
  const [agora, setAgora] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(id); // sem isso, o timer continuaria rodando para sempre
  }, []);
  return <p style={{ fontSize: 28, margin: 4 }}>{agora.toLocaleTimeString("pt-BR")}</p>;
}

export default function App() {
  const [visivel, setVisivel] = useState(true);
  return (
    <div>
      <button onClick={() => setVisivel(v => !v)}>{visivel ? "Esconder" : "Mostrar"} relógio</button>
      {visivel && <Relogio />}
    </div>
  );
}
~~~

>⏳ Em jQuery você fazia ‹$(document).ready(...)› e ‹setInterval› soltos, sem nunca limpar, porque a página era recarregada a cada clique. Numa SPA a página **não recarrega**: um timer ou listener esquecido continua vivo, vaza memória e atualiza componentes que nem existem mais. A função de limpeza é a resposta do React para isso. Nos componentes de classe antigos (até 2019), essa lógica ficava espalhada entre ‹componentDidMount›, ‹componentDidUpdate› e ‹componentWillUnmount›.

## Dependências não são opcionais

Tudo o que o efeito **usa** de props, estado ou funções do componente precisa estar no array. Se você "esconder" uma dependência para o efeito não rodar, ele vai usar um valor velho (o famoso *stale closure*). O ESLint com o plugin ‹react-hooks› avisa quando falta algo. Se o efeito roda demais, o caminho é **mudar o código**, não mentir nas dependências: atualização funcional (‹setN(n => n + 1)›), mover funções para dentro do efeito, ou perceber que aquilo nem deveria ser efeito.

>! Em desenvolvimento, com ‹<StrictMode>› (que o Vite e o Next ligam por padrão), o React **monta, desmonta e monta de novo** cada componente, rodando efeito, limpeza e efeito. É de propósito: se a sua limpeza estiver errada, você descobre na hora. Não "conserte" isso com uma variável global; conserte a limpeza.

## Você provavelmente não precisa de um efeito

A documentação tem um capítulo inteiro chamado **You Might Not Need an Effect**. Os erros mais comuns:

**1. Calcular dado derivado.** Não use efeito para manter um estado "sincronizado" com outro.

~~~jsx | antes (desnecessário)
const [nomeCompleto, setNomeCompleto] = useState("");
useEffect(() => {
  setNomeCompleto(nome + " " + sobrenome);
}, [nome, sobrenome]); // renderiza duas vezes e pode ficar dessincronizado
~~~

~~~jsx | hoje (calcule na renderização)
const nomeCompleto = nome + " " + sobrenome;
~~~

**2. Reagir a um evento do usuário.** Se algo acontece *porque o usuário clicou*, faça no handler do clique, e não num efeito que observa um estado.

~~~jsx
// ruim: efeito vigiando "comprou" para mostrar aviso e mandar analytics
// bom:
function comprar() {
  adicionarAoCarrinho(produto);
  mostrarAviso("Adicionado!");
  registrarEvento("compra");
}
~~~

**3. Resetar estado quando uma prop muda.** Em vez de um efeito que zera o formulário quando ‹usuarioId› muda, passe uma **key**: ‹<Perfil key={usuarioId} />›. Key diferente, componente novo, estado novo.

Regra prática: se não existe um **sistema externo** na história, você provavelmente não precisa de efeito.

>💡 Buscar dados de uma API até é sincronizar com um sistema externo, mas tem tantas armadilhas que merece a próxima aula inteira (e, em projetos reais, uma biblioteca).
`,
  lab: {
    tipo: "react",
    enun: R`Faça um cronômetro com efeito e limpeza.

- ‹<p id="tempo">› mostra o tempo em segundos com uma casa decimal e " s", por exemplo ‹0.0 s›, ‹1.3 s› (use um estado ‹decimos›, inteiro, e mostre ‹(decimos / 10).toFixed(1) + " s"›).
- ‹#iniciar› começa a contar: **a cada 100 ms**, soma 1 décimo (use ‹setInterval› dentro de um ‹useEffect› que depende de ‹rodando›).
- ‹#pausar› para de contar (a **limpeza** do efeito precisa chamar ‹clearInterval›).
- ‹#zerar› volta para 0.
- Mantenha o **título da aba** sincronizado: ‹document.title› deve ser ‹Cronômetro: › seguido do mesmo texto de ‹#tempo› (ex.: ‹Cronômetro: 1.3 s›).`,
    arquivos: { jsx: R`import { useState, useEffect } from "react";

export default function App() {
  const [decimos, setDecimos] = useState(0);
  const [rodando, setRodando] = useState(false);
  const texto = (decimos / 10).toFixed(1) + " s";

  // TODO: efeito que cria o setInterval quando rodando for true (e limpa!)

  // TODO: efeito que atualiza document.title

  return (
    <div>
      <p id="tempo">{texto}</p>
      <button id="iniciar" onClick={() => setRodando(true)}>Iniciar</button>
      <button id="pausar" onClick={() => setRodando(false)}>Pausar</button>
      <button id="zerar" onClick={() => setDecimos(0)}>Zerar</button>
    </div>
  );
}` },
    sol: { jsx: R`import { useState, useEffect } from "react";

export default function App() {
  const [decimos, setDecimos] = useState(0);
  const [rodando, setRodando] = useState(false);
  const texto = (decimos / 10).toFixed(1) + " s";

  useEffect(() => {
    if (!rodando) return;
    const id = setInterval(() => setDecimos(d => d + 1), 100);
    return () => clearInterval(id);
  }, [rodando]);

  useEffect(() => {
    document.title = "Cronômetro: " + texto;
  }, [texto]);

  return (
    <div>
      <p id="tempo">{texto}</p>
      <button id="iniciar" onClick={() => setRodando(true)}>Iniciar</button>
      <button id="pausar" onClick={() => setRodando(false)}>Pausar</button>
      <button id="zerar" onClick={() => setDecimos(0)}>Zerar</button>
    </div>
  );
}` },
    dica: R`Dentro do efeito: ‹if (!rodando) return;› e depois ‹const id = setInterval(() => setDecimos(d => d + 1), 100); return () => clearInterval(id);›. Dependências: ‹[rodando]›. Use a atualização funcional para não precisar de ‹decimos› nas dependências.`,
    testes: [
      { d: "começa em 0.0 s", f: R`return t.text("#tempo") === "0.0 s" || "Esperava '0.0 s', achei '" + t.text("#tempo") + "'"` },
      { d: "Iniciar faz o tempo andar", f: R`await t.click("#iniciar"); const ok = await t.until(() => parseFloat(t.text("#tempo")) >= 0.3, 6000); return !!ok || "Depois de Iniciar, o tempo deveria andar (está " + t.text("#tempo") + ")"` },
      { d: "Pausar para o tempo (limpeza do efeito)", f: R`await t.click("#pausar"); await t.wait(150); const a = t.text("#tempo"); await t.wait(1500); const b = t.text("#tempo"); return a === b || "Depois de pausar, o tempo continuou andando (" + a + " → " + b + "). Faltou o clearInterval na limpeza?"` },
      { d: "Zerar volta para 0.0 s", f: R`await t.click("#zerar"); return t.text("#tempo") === "0.0 s" || "Depois de pausar e zerar, esperava '0.0 s', achei '" + t.text("#tempo") + "'"` },
      { d: "document.title acompanha o tempo", f: R`await t.wait(50); const esperado = "Cronômetro: " + t.text("#tempo"); return document.title === esperado || "document.title deveria ser '" + esperado + "', está '" + document.title + "'"` }
    ]
  },
  quiz: [
    { p: "Quando a função devolvida pelo useEffect (a limpeza) é executada?", o: ["Só quando a página é recarregada", "Imediatamente depois do efeito", "Antes de o efeito rodar de novo e quando o componente sai da tela", "Só na primeira vez que o componente aparece"], c: 2, exp: "A limpeza desfaz a sincronização anterior: roda antes da próxima execução do efeito e na desmontagem." },
    { p: "Você tem ‹preco› e ‹quantidade› no estado e quer mostrar o total. O que fazer?", o: ["Um useEffect que faz setTotal(preco * quantidade)", "Guardar total num useRef", "Calcular ‹const total = preco * quantidade› durante a renderização", "Guardar total num estado e atualizar no onChange dos dois campos"], c: 2, exp: "Dado derivado se calcula na renderização. Efeito para isso causa renderização extra e risco de dessincronia." },
    { p: "Em desenvolvimento, seu efeito roda duas vezes ao montar. Por quê?", o: ["Bug do React", "Porque faltou o array de dependências", "Porque o navegador recarrega o componente ao abrir o DevTools", "O StrictMode monta, desmonta e monta de novo para revelar limpezas erradas"], c: 3, exp: "É intencional, só em desenvolvimento. Se a limpeza estiver correta, o resultado final é o mesmo." }
  ],
  links: [
    { t: "react.dev: Synchronizing with Effects", u: "https://react.dev/learn/synchronizing-with-effects" },
    { t: "react.dev: You Might Not Need an Effect", u: "https://react.dev/learn/you-might-not-need-an-effect" },
    { t: "react.dev: useEffect", u: "https://react.dev/reference/react/useEffect" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "reactpro-2",
  t: "Buscar dados: loading, erro e cancelamento",
  min: 45,
  body: R`
## Os três (na verdade quatro) estados de uma requisição

Toda chamada a uma API passa por: **carregando**, **sucesso** (com dados) e **erro**. E há um quarto caso que quase todo mundo esquece: **a resposta chegou tarde demais** porque o usuário já pediu outra coisa. Uma tela profissional trata os quatro.

>⏳ Em 2008 era ‹XMLHttpRequest› com ‹onreadystatechange›; depois ‹$.ajax({ success, error })› do jQuery, que colocava o HTML direto na página. Hoje usamos ‹fetch› (nativo, com Promises e ‹async/await›) e guardamos o resultado no **estado**, deixando o React desenhar.

## A versão correta com useEffect

~~~jsx
function Usuario({ id }) {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    const controle = new AbortController();
    setCarregando(true);
    setErro(null);
    setDados(null);

    fetch("/api/usuarios/" + id, { signal: controle.signal })
      .then(r => {
        if (!r.ok) throw new Error("HTTP " + r.status); // fetch NÃO rejeita em 404/500
        return r.json();
      })
      .then(json => { setDados(json); setCarregando(false); })
      .catch(e => {
        if (e.name === "AbortError") return; // cancelado de propósito: ignore
        setErro(e.message);
        setCarregando(false);
      });

    return () => controle.abort(); // id mudou ou componente saiu: cancela a anterior
  }, [id]);

  if (carregando) return <p>Carregando…</p>;
  if (erro) return <p className="erro">Erro: {erro}</p>;
  return <h2>{dados.nome}</h2>;
}
~~~

Três detalhes que separam o código de tutorial do código de produção:

1. **‹fetch› só rejeita em falha de rede.** Uma resposta 404 ou 500 chega no ‹then› normalmente. Confira ‹r.ok› e jogue o erro você mesmo.
2. **Condição de corrida.** O usuário clica no usuário 1 (resposta demora 2 s) e logo no usuário 2 (resposta em 0,3 s). Sem cancelamento, a resposta do 1 chega **depois** e sobrescreve a tela: você vê o usuário 2 selecionado e os dados do 1. O ‹AbortController› na limpeza do efeito resolve: quando ‹id› muda, a requisição anterior é cancelada.
3. **‹AbortError› não é erro para o usuário.** Cancelamos de propósito; não mostre mensagem.

~~~live react | API simulada: clique rápido em 1 e depois em 2
import { useState, useEffect } from "react";

const DADOS = { 1: "Ana (resposta lenta)", 2: "Bruno (resposta rápida)" };
function apiFalsa(id, signal) {
  return new Promise((ok, falha) => {
    const tm = setTimeout(() => ok(DADOS[id]), id === 1 ? 1500 : 300);
    signal.addEventListener("abort", () => { clearTimeout(tm); falha(new DOMException("cancelada", "AbortError")); });
  });
}

export default function App() {
  const [id, setId] = useState(null);
  const [nome, setNome] = useState("");
  const [log, setLog] = useState([]);

  useEffect(() => {
    if (id === null) return;
    const c = new AbortController();
    setNome("Carregando…");
    apiFalsa(id, c.signal)
      .then(n => setNome(n))
      .catch(e => { if (e.name === "AbortError") setLog(l => [...l, "cancelou a busca anterior"]); });
    return () => c.abort();
  }, [id]);

  return (
    <div>
      <button onClick={() => setId(1)}>Usuário 1</button>{" "}
      <button onClick={() => setId(2)}>Usuário 2</button>
      <p><b>{nome}</b></p>
      <small>{log.join(" · ")}</small>
    </div>
  );
}
~~~

## Por que, na vida real, se usa TanStack Query

O código acima funciona, mas repare em quanta coisa **ainda falta**: cache (voltar para o usuário 1 não deveria buscar de novo), evitar duas requisições iguais ao mesmo tempo, refazer em caso de falha, atualizar os dados quando a aba volta ao foco, paginação, "dados velhos enquanto busca os novos", invalidar a lista depois de salvar... Escrever isso à mão em cada tela é pedir bug.

A biblioteca **TanStack Query** (antigo React Query, versão 5) resolve tudo isso. Você diz **o que** buscar e **com qual chave**, e ela cuida do resto:

~~~tsx | hoje: TanStack Query v5 (no seu projeto, não roda no lab)
import { useQuery, QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

function Usuario({ id }: { id: number }) {
  const { data, isPending, error } = useQuery({
    queryKey: ["usuario", id],               // a chave identifica o dado no cache
    queryFn: async ({ signal }) => {         // o signal já vem pronto para cancelamento
      const r = await fetch("/api/usuarios/" + id, { signal });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    },
    staleTime: 60_000,                       // por 1 minuto, o dado é considerado fresco
  });

  if (isPending) return <p>Carregando…</p>;
  if (error) return <p>Erro: {error.message}</p>;
  return <h2>{data.nome}</h2>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Usuario id={1} />
    </QueryClientProvider>
  );
}
~~~

Para salvar dados existe o ‹useMutation›, que depois de concluir pode invalidar consultas (‹queryClient.invalidateQueries({ queryKey: ["usuario"] })›) para a tela buscar a versão nova.

>💡 E no Next.js? Com **Server Components** (módulo 9), boa parte das leituras acontece no servidor, antes de a página chegar ao navegador, e o problema de loading/corrida no cliente simplesmente some. TanStack Query continua ótimo para dados que mudam muito no cliente (painéis, buscas, rolagem infinita) e em aplicações Vite só de cliente.

>! Evite buscar dados com ‹useEffect› em produção sem pensar em cancelamento e cache. A própria documentação do React recomenda usar o mecanismo do seu framework ou uma biblioteca de dados.
`,
  lab: {
    tipo: "react",
    setup: SETUP_FETCH,
    enun: R`Existe uma API (simulada) em ‹/api/usuarios/ID›:

- ‹/api/usuarios/1› devolve ‹{ id, nome: "Ana Souza", cidade }› mas é **lenta** (700 ms);
- ‹/api/usuarios/2› devolve ‹{ nome: "Bruno Lima", ... }› em 250 ms;
- ‹/api/usuarios/3› responde com **status 500**.
- A API respeita ‹{ signal }› de um ‹AbortController› (rejeita com ‹AbortError› ao cancelar).

Os botões ‹#u1›, ‹#u2› e ‹#u3› mudam o ‹id›. Faça o efeito de busca tratar tudo:

1. Enquanto carrega, mostre ‹<p id="status">Carregando…</p>› (e esconda dados/erro antigos).
2. No sucesso, mostre ‹<h2 id="nome">› com o nome.
3. Se ‹r.ok› for falso, mostre ‹<p id="erro">Erro: HTTP 500</p>› (formato ‹"Erro: HTTP " + status›).
4. **Cancele** a requisição anterior na limpeza do efeito e ignore o ‹AbortError›: clicar em ‹#u1› e logo em ‹#u2› deve terminar mostrando **Bruno Lima**.`,
    arquivos: { jsx: R`import { useState, useEffect } from "react";

export default function App() {
  const [id, setId] = useState(null);
  const [usuario, setUsuario] = useState(null);
  // TODO: estados de carregando e erro

  useEffect(() => {
    if (id === null) return;
    // TODO: loading, r.ok, erro, AbortController e limpeza
    fetch("/api/usuarios/" + id)
      .then(r => r.json())
      .then(dados => setUsuario(dados));
  }, [id]);

  return (
    <div>
      <button id="u1" onClick={() => setId(1)}>Usuário 1</button>
      <button id="u2" onClick={() => setId(2)}>Usuário 2</button>
      <button id="u3" onClick={() => setId(3)}>Usuário 3</button>
      {id === null && <p>Escolha um usuário.</p>}
      {usuario && <h2 id="nome">{usuario.nome}</h2>}
    </div>
  );
}` },
    sol: { jsx: R`import { useState, useEffect } from "react";

export default function App() {
  const [id, setId] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    if (id === null) return;
    const controle = new AbortController();
    setCarregando(true);
    setErro(null);
    setUsuario(null);
    fetch("/api/usuarios/" + id, { signal: controle.signal })
      .then(r => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(dados => {
        setUsuario(dados);
        setCarregando(false);
      })
      .catch(e => {
        if (e.name === "AbortError") return;
        setErro(e.message);
        setCarregando(false);
      });
    return () => controle.abort();
  }, [id]);

  return (
    <div>
      <button id="u1" onClick={() => setId(1)}>Usuário 1</button>
      <button id="u2" onClick={() => setId(2)}>Usuário 2</button>
      <button id="u3" onClick={() => setId(3)}>Usuário 3</button>
      {id === null && <p>Escolha um usuário.</p>}
      {carregando && <p id="status">Carregando…</p>}
      {erro && <p id="erro">Erro: {erro}</p>}
      {usuario && <h2 id="nome">{usuario.nome}</h2>}
    </div>
  );
}` },
    dica: R`Comece o efeito com ‹const controle = new AbortController();›, passe ‹{ signal: controle.signal }› para o fetch e termine com ‹return () => controle.abort();›. No ‹.catch›, faça ‹if (e.name === "AbortError") return;› antes de guardar o erro.`,
    testes: [
      { d: "mostra Carregando… e depois o nome", f: R`await t.click("#u2"); if (!/Carregando/.test(t.text("#status"))) return "Logo depois do clique deveria aparecer <p id=\"status\">Carregando…</p>"; const ok = await t.until(() => t.text("#nome") === "Bruno Lima", 2000); if (!ok) return "Depois de carregar, #nome deveria mostrar Bruno Lima"; return !t.$("#status") || "Depois de carregar, #status deveria sumir"` },
      { d: "status 500 vira mensagem de erro", f: R`await t.click("#u3"); const ok = await t.until(() => t.$("#erro"), 2000); if (!ok) return "Para o usuário 3 (status 500), mostre <p id=\"erro\">"; if (t.text("#erro") !== "Erro: HTTP 500") return "Esperava 'Erro: HTTP 500', achei '" + t.text("#erro") + "'"; return !t.$("#nome") || "Com erro, o nome antigo não deveria continuar na tela"` },
      { d: "a resposta lenta não sobrescreve a mais nova", f: R`await t.click("#u1"); await t.click("#u2"); await t.wait(1100); return t.text("#nome") === "Bruno Lima" || "Clicando em 1 e logo em 2, a tela deveria terminar com Bruno Lima (achei '" + t.text("#nome") + "'). Cancele a busca anterior na limpeza do efeito."` },
      { d: "cancelamento não aparece como erro", f: R`return !t.$("#erro") || "O AbortError deve ser ignorado, mas apareceu: " + t.text("#erro")` },
      { d: "usuário 1 sozinho carrega", f: R`await t.click("#u1"); const ok = await t.until(() => t.text("#nome") === "Ana Souza", 2000); return !!ok || "Clicando só no usuário 1, deveria aparecer Ana Souza"` }
    ]
  },
  quiz: [
    { p: "O servidor respondeu 404. O que o ‹fetch› faz?", o: ["Rejeita a Promise e cai no catch", "Resolve normalmente; você precisa checar ‹r.ok›", "Tenta de novo automaticamente", "Devolve undefined no lugar da resposta"], c: 1, exp: "fetch só rejeita em falha de rede (ou cancelamento). Status de erro HTTP chega no then; confira r.ok ou r.status." },
    { p: "Para que serve o ‹controle.abort()› na limpeza do efeito?", o: ["Para liberar memória do navegador", "Para cancelar a requisição anterior quando o id muda ou o componente sai, evitando que uma resposta velha sobrescreva a nova", "Para impedir o StrictMode de rodar o efeito duas vezes", "Para desligar o efeito na próxima renderização"], c: 1, exp: "É o antídoto da condição de corrida: só a resposta da requisição atual pode atualizar o estado." },
    { p: "Qual destas coisas o TanStack Query faz e o useEffect manual não faz sozinho?", o: ["Renderizar JSX", "Cache por chave, deduplicação, nova tentativa e revalidação", "Substituir o fetch por XMLHttpRequest", "Fazer requisições em paralelo com Promise.all"], c: 1, exp: "TanStack Query é uma camada de cache e sincronização de dados do servidor; o fetch continua sendo seu." }
  ],
  pc: [
    "No seu projeto Vite + React, instale: ‹pnpm add @tanstack/react-query›.",
    "Envolva o App com ‹<QueryClientProvider client={queryClient}>› em ‹src/main.tsx›.",
    "Troque um efeito de busca por ‹useQuery› usando uma API pública (ex.: https://jsonplaceholder.typicode.com/users/1) e observe na aba Rede do DevTools que voltar para um usuário já visto não faz nova requisição dentro do staleTime."
  ],
  links: [
    { t: "react.dev: Fetching data (You Might Not Need an Effect)", u: "https://react.dev/learn/you-might-not-need-an-effect#fetching-data" },
    { t: "MDN: AbortController", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/AbortController" },
    { t: "TanStack Query: Overview", u: "https://tanstack.com/query/latest/docs/framework/react/overview" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "reactpro-3",
  t: "useRef e useReducer",
  min: 40,
  body: R`
## useRef: uma caixa que o React não vigia

‹useRef(valorInicial)› devolve um objeto ‹{ current: valorInicial }› que **sobrevive entre renderizações** (como o estado), mas **alterar ‹ref.current› não causa nova renderização**. Dois usos principais:

**1. Acessar um elemento do DOM.** Para focar um campo, rolar até um item, medir tamanho, tocar um vídeo, integrar uma biblioteca que precisa de um nó real.

~~~live react | foco com ref
import { useRef } from "react";

export default function App() {
  const campo = useRef(null);
  return (
    <div>
      <input ref={campo} placeholder="Busque aqui" />{" "}
      <button onClick={() => campo.current.focus()}>Ir para a busca</button>
    </div>
  );
}
~~~

**2. Guardar um valor que não aparece na tela.** Um id de timer, a posição anterior do scroll, uma instância de um gráfico, "já enviei o analytics?".

>⏳ ‹campo.current› é o equivalente do antigo ‹document.getElementById("busca")› ou ‹$("#busca")[0]›. A diferença: você não depende de ids globais nem de seletores que quebram quando alguém muda o HTML. Em React, **mexer no DOM na mão deve ser exceção** (foco, medidas, integrações), nunca o jeito normal de atualizar a tela.

>! Não leia nem escreva ‹ref.current› durante a renderização (no corpo do componente fora de handlers e efeitos). Se o valor precisa aparecer na tela, ele é **estado**, não ref.

No React 19, ‹ref› virou uma prop comum: um componente seu pode receber ‹ref› e repassar para o ‹<input>› de dentro, sem o antigo ‹forwardRef›.

## useReducer: quando o estado tem regras

Quando o estado é um objeto com várias partes que mudam juntas, e há várias ações possíveis (adicionar, remover, limpar, aplicar cupom...), os ‹setAlgo› espalhados pelos handlers ficam difíceis de seguir. O ‹useReducer› concentra **todas as regras de mudança** numa função só:

~~~jsx
function reducer(estado, acao) {
  switch (acao.tipo) {
    case "adicionar": return { ...estado, itens: [...estado.itens, acao.item] };
    case "limpar":    return { ...estado, itens: [] };
    default:          return estado;
  }
}

const [estado, despachar] = useReducer(reducer, { itens: [] });
despachar({ tipo: "adicionar", item: { id: 1, nome: "Café" } });
~~~

- O **reducer** é uma função pura: recebe o estado atual e uma ação, devolve o **próximo** estado (sem mutar o atual).
- Os componentes só **despacham ações** dizendo *o que aconteceu* ("adicionar"), não *como* o estado muda.
- Fica fácil de testar: é só chamar ‹reducer(estado, acao)› e conferir o resultado, sem React nenhum.

~~~live react | reducer de um placar com histórico
import { useReducer } from "react";

function placar(estado, acao) {
  switch (acao.tipo) {
    case "ponto":
      return { ...estado, [acao.time]: estado[acao.time] + 1, lances: [...estado.lances, acao.time] };
    case "desfazer": {
      const ultimo = estado.lances.at(-1);
      if (!ultimo) return estado;
      return { ...estado, [ultimo]: estado[ultimo] - 1, lances: estado.lances.slice(0, -1) };
    }
    default:
      return estado;
  }
}

export default function App() {
  const [e, despachar] = useReducer(placar, { casa: 0, fora: 0, lances: [] });
  return (
    <div>
      <h2>Casa {e.casa} × {e.fora} Fora</h2>
      <button onClick={() => despachar({ tipo: "ponto", time: "casa" })}>Ponto casa</button>{" "}
      <button onClick={() => despachar({ tipo: "ponto", time: "fora" })}>Ponto fora</button>{" "}
      <button onClick={() => despachar({ tipo: "desfazer" })} disabled={e.lances.length === 0}>Desfazer</button>
    </div>
  );
}
~~~

>⏳ Se você ouviu falar de **Redux** (muito usado de 2015 a 2020), é exatamente essa ideia: reducer + ações. O Redux colocava tudo num *store* global com bastante cerimônia. Hoje o ‹useReducer› traz o padrão para dentro do componente, e para estado global há opções mais leves (próxima aula). O Redux Toolkit ainda existe e é usado em sistemas grandes.

## useState ou useReducer?

| situação | escolha |
|---|---|
| valores independentes e simples (um texto, um booleano) | ‹useState› |
| várias partes que mudam juntas, muitas ações, regras de negócio | ‹useReducer› |
| quer testar as regras sem renderizar nada | ‹useReducer› |

Não é uma decisão para sempre: dá para começar com ‹useState› e migrar quando os handlers ficarem confusos.
`,
  lab: {
    tipo: "react",
    enun: R`Faça um carrinho com **useReducer** e um campo de cupom com **useRef**.

1. Escreva ‹carrinhoReducer(estado, acao)›. O estado é um array de itens ‹{ id, nome, preco, qtd }›. A ação ‹{ tipo: "adicionar", produto }› soma 1 em ‹qtd› se o produto já está no carrinho, ou o coloca com ‹qtd: 1›; ‹{ tipo: "remover", id }› tira o item; ‹{ tipo: "limpar" }› esvazia.
2. Cada ‹<li>› de ‹#itens› mostra ‹Nome x Qtd› (ex.: ‹Café x 2›) e um ‹<button className="remover">›.
3. ‹#total› mostra ‹Total: R$ N› (soma de preco × qtd, sem casas decimais).
4. O botão ‹#tenho-cupom› põe o **foco** no ‹<input id="cupom">› usando ‹useRef›.

Os botões de produtos (‹button.add›) e o ‹#limpar› já existem.`,
    arquivos: { jsx: R`import { useReducer, useRef } from "react";

const PRODUTOS = [
  { id: 1, nome: "Café", preco: 10 },
  { id: 2, nome: "Pão", preco: 2 },
  { id: 3, nome: "Bolo", preco: 15 },
];

function carrinhoReducer(estado, acao) {
  // TODO: trate "adicionar", "remover" e "limpar"
  return estado;
}

export default function App() {
  const [itens, despachar] = useReducer(carrinhoReducer, []);
  const total = 0; // TODO: calcule a partir dos itens
  // TODO: ref para o campo de cupom

  return (
    <div>
      {PRODUTOS.map(p => (
        <button key={p.id} className="add" onClick={() => despachar({ tipo: "adicionar", produto: p })}>
          + {p.nome}
        </button>
      ))}
      <ul id="itens">
        {itens.map(i => (
          <li key={i.id}>{i.nome} x {i.qtd} <button className="remover">remover</button></li>
        ))}
      </ul>
      <p id="total">Total: R$ {total}</p>
      <button id="limpar" onClick={() => despachar({ tipo: "limpar" })}>Limpar</button>
      <hr />
      <button id="tenho-cupom">Tenho um cupom</button>
      <input id="cupom" placeholder="Código do cupom" />
    </div>
  );
}` },
    sol: { jsx: R`import { useReducer, useRef } from "react";

const PRODUTOS = [
  { id: 1, nome: "Café", preco: 10 },
  { id: 2, nome: "Pão", preco: 2 },
  { id: 3, nome: "Bolo", preco: 15 },
];

function carrinhoReducer(estado, acao) {
  switch (acao.tipo) {
    case "adicionar": {
      const existe = estado.find(i => i.id === acao.produto.id);
      if (existe) return estado.map(i => i.id === acao.produto.id ? { ...i, qtd: i.qtd + 1 } : i);
      return [...estado, { ...acao.produto, qtd: 1 }];
    }
    case "remover":
      return estado.filter(i => i.id !== acao.id);
    case "limpar":
      return [];
    default:
      return estado;
  }
}

export default function App() {
  const [itens, despachar] = useReducer(carrinhoReducer, []);
  const total = itens.reduce((soma, i) => soma + i.preco * i.qtd, 0);
  const cupom = useRef(null);

  return (
    <div>
      {PRODUTOS.map(p => (
        <button key={p.id} className="add" onClick={() => despachar({ tipo: "adicionar", produto: p })}>
          + {p.nome}
        </button>
      ))}
      <ul id="itens">
        {itens.map(i => (
          <li key={i.id}>{i.nome} x {i.qtd} <button className="remover" onClick={() => despachar({ tipo: "remover", id: i.id })}>remover</button></li>
        ))}
      </ul>
      <p id="total">Total: R$ {total}</p>
      <button id="limpar" onClick={() => despachar({ tipo: "limpar" })}>Limpar</button>
      <hr />
      <button id="tenho-cupom" onClick={() => cupom.current.focus()}>Tenho um cupom</button>
      <input id="cupom" ref={cupom} placeholder="Código do cupom" />
    </div>
  );
}` },
    dica: R`No "adicionar", use ‹estado.find› para saber se já existe; se existir, ‹estado.map(i => i.id === id ? { ...i, qtd: i.qtd + 1 } : i)›; senão ‹[...estado, { ...acao.produto, qtd: 1 }]›. Total: ‹itens.reduce((s, i) => s + i.preco * i.qtd, 0)›.`,
    testes: [
      { d: "adicionar soma quantidade", f: R`const adds = t.$$("button.add"); await t.click(adds[0]); await t.click(adds[0]); const lis = t.$$("#itens li"); if (lis.length !== 1) return "Adicionando Café duas vezes, esperava 1 item no carrinho, achei " + lis.length; return /Café x 2/.test(lis[0].textContent) || "Esperava 'Café x 2', achei '" + lis[0].textContent.trim() + "'"` },
      { d: "total calculado", f: R`await t.click(t.$$("button.add")[1]); return t.text("#total") === "Total: R$ 22" || "Com 2 cafés (10) e 1 pão (2), esperava 'Total: R$ 22', achei '" + t.text("#total") + "'"` },
      { d: "remover tira o item", f: R`await t.click("#itens li button.remover"); const lis = t.$$("#itens li"); return (lis.length === 1 && /Pão x 1/.test(lis[0].textContent) && t.text("#total") === "Total: R$ 2") || "Removendo o Café, deveria sobrar só 'Pão x 1' e total R$ 2"` },
      { d: "limpar esvazia", f: R`await t.click(t.$$("button.add")[2]); await t.click("#limpar"); return (t.$$("#itens li").length === 0 && t.text("#total") === "Total: R$ 0") || "Limpar deveria esvaziar o carrinho e o total ir a R$ 0"` },
      { d: "Tenho um cupom foca o campo (useRef)", f: R`const el = t.$("#cupom"); let focou = false; const orig = el.focus; el.focus = function () { focou = true; return orig.apply(this, arguments); }; el.addEventListener("focus", () => { focou = true; }); await t.click("#tenho-cupom"); el.focus = orig; if (!focou && document.activeElement !== el) return "Depois do clique, o foco deveria estar em #cupom"; return /useRef\s*\(/.test(t.src.jsx || "") || "Use useRef para guardar a referência do campo"` }
    ]
  },
  quiz: [
    { p: "Qual a diferença principal entre ‹useRef› e ‹useState›?", o: ["Mudar ref.current não causa nova renderização; mudar o estado causa", "useRef só funciona com elementos do DOM", "useState não sobrevive entre renderizações", "useRef é assíncrono e useState é síncrono"], c: 0, exp: "Ambos persistem entre renderizações, mas só o estado avisa o React para redesenhar." },
    { p: "O que um reducer deve fazer?", o: ["Chamar a API e salvar no banco", "Alterar o DOM diretamente", "Receber o estado atual e uma ação e devolver o próximo estado, sem mutar e sem efeitos colaterais", "Buscar dados e devolver uma Promise com o estado novo"], c: 2, exp: "Reducer é função pura: mesma entrada, mesma saída. Efeitos (API, DOM) ficam fora dele." },
    { p: "Quando o ‹useReducer› costuma ser melhor que vários ‹useState›?", o: ["Quando há várias partes de estado que mudam juntas e muitas ações com regras", "Quando o estado é um único booleano", "Sempre, useState está obsoleto", "Quando o estado precisa ser lido por outro componente"], c: 0, exp: "Reducer centraliza regras complexas. Para valores simples e independentes, useState continua ótimo." }
  ],
  links: [
    { t: "react.dev: Referencing Values with Refs", u: "https://react.dev/learn/referencing-values-with-refs" },
    { t: "react.dev: Manipulating the DOM with Refs", u: "https://react.dev/learn/manipulating-the-dom-with-refs" },
    { t: "react.dev: Extracting State Logic into a Reducer", u: "https://react.dev/learn/extracting-state-logic-into-a-reducer" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "reactpro-4",
  t: "Context e estado global",
  min: 40,
  body: R`
## O problema: prop drilling

O usuário logado aparece no cabeçalho, no menu lateral, no rodapé e no botão de comentar lá no fundo da página. Com o que você sabe até aqui, o estado mora no ‹App› e desce por props... passando por ‹Layout›, ‹Pagina›, ‹Artigo›, ‹Comentarios›, que nem usam o dado, só repassam. Isso é o **prop drilling** (perfuração de props): verboso e frágil.

## Context: um canal direto

O **Context** deixa um componente lá em cima **oferecer** um valor, e qualquer componente abaixo dele **ler** esse valor diretamente, sem passar pelos intermediários.

~~~jsx
import { createContext, useContext, useState } from "react";

// 1. crie o contexto (com um valor padrão)
const UsuarioContext = createContext(null);

// 2. ofereça um valor (React 19: o próprio contexto é o provedor)
export default function App() {
  const [usuario, setUsuario] = useState({ nome: "Ana" });
  return (
    <UsuarioContext value={usuario}>
      <Layout />
    </UsuarioContext>
  );
}

// 3. leia em qualquer lugar abaixo
function Avatar() {
  const usuario = useContext(UsuarioContext);
  return <span>{usuario.nome}</span>;
}
~~~

>⏳ Até o React 18 escrevia-se ‹<UsuarioContext.Provider value={...}>›. No React 19, ‹<UsuarioContext value={...}>› basta (o ‹.Provider› ainda funciona). Antes dos hooks (2019), ler contexto exigia o padrão "render props" com ‹<Consumer>›, bem mais verboso. E antes do React, o "estado global" era uma variável no ‹window› ou dados guardados no DOM com ‹$.data()›.

Quando o valor do contexto muda, **todos os componentes que o leem** renderizam de novo. Para permitir que os filhos também *alterem* o valor, passe no contexto o estado **e** as funções:

~~~live react | tema com Context: os componentes do meio não sabem de nada
import { createContext, useContext, useState } from "react";

const TemaContext = createContext({ tema: "claro", alternar: () => {} });

function BotaoTema() {
  const { tema, alternar } = useContext(TemaContext);
  return <button onClick={alternar}>Mudar para {tema === "claro" ? "escuro" : "claro"}</button>;
}

function Cartao({ children }) {
  const { tema } = useContext(TemaContext);
  const escuro = tema === "escuro";
  return <div style={{ padding: 12, borderRadius: 8, background: escuro ? "#1e293b" : "#f1f5f9", color: escuro ? "#e2e8f0" : "#0f172a" }}>{children}</div>;
}

function Pagina() {
  return (
    <Cartao>
      <p>Esta página não recebe nenhuma prop de tema.</p>
      <BotaoTema />
    </Cartao>
  );
}

export default function App() {
  const [tema, setTema] = useState("claro");
  const alternar = () => setTema(t => (t === "claro" ? "escuro" : "claro"));
  return (
    <TemaContext value={{ tema, alternar }}>
      <Pagina />
    </TemaContext>
  );
}
~~~

## Context + reducer

Um padrão muito usado: um ‹useReducer› no topo e o contexto distribuindo o estado e o ‹despachar›. Você ganha um "mini Redux" sem biblioteca. É comum embrulhar isso num componente provedor e num hook:

~~~jsx
const CarrinhoContext = createContext(null);

export function CarrinhoProvider({ children }) {
  const [itens, despachar] = useReducer(carrinhoReducer, []);
  return <CarrinhoContext value={{ itens, despachar }}>{children}</CarrinhoContext>;
}

export function useCarrinho() {
  const ctx = useContext(CarrinhoContext);
  if (!ctx) throw new Error("useCarrinho precisa estar dentro de <CarrinhoProvider>");
  return ctx;
}
~~~

## Quando Context não é a melhor ferramenta

- **Antes de usar Context, tente composição.** Muitas vezes, passar ‹children› resolve o prop drilling sem contexto nenhum.
- Context é ótimo para dados que **mudam pouco** e são lidos em muitos lugares: tema, idioma, usuário logado, permissões.
- Para estado que **muda muito** e é lido em muitos lugares (um editor, um carrinho com dezenas de componentes, filtros de um painel), cada mudança renderiza todos os leitores. Aí entram as bibliotecas de estado global.
- **Dados do servidor** (listas, detalhes, resultados de busca) não são "estado global": são cache. Use TanStack Query ou os recursos do framework (aula anterior).

## Zustand: estado global sem cerimônia

O **Zustand** é a biblioteca de estado global mais popular hoje pela simplicidade: um hook criado com ‹create›, sem provedor, e cada componente assina **só o pedaço** que usa (o seletor), renderizando apenas quando aquele pedaço muda.

~~~tsx | hoje: Zustand (no seu projeto; não roda no lab)
import { create } from "zustand";

type Item = { id: number; nome: string };
type CarrinhoState = {
  itens: Item[];
  adicionar: (item: Item) => void;
  limpar: () => void;
};

export const useCarrinho = create<CarrinhoState>()((set) => ({
  itens: [],
  adicionar: (item) => set((s) => ({ itens: [...s.itens, item] })),
  limpar: () => set({ itens: [] }),
}));

// em qualquer componente, sem Provider:
function IconeCarrinho() {
  const quantidade = useCarrinho((s) => s.itens.length); // só renderiza se a quantidade mudar
  return <span>{quantidade}</span>;
}
~~~

Outras opções que você vai encontrar: **Redux Toolkit** (sistemas grandes, muito legado), **Jotai** (estado em "átomos"), e o estado na **URL** (filtros e paginação em ‹?pagina=2&busca=café›, que sobrevivem ao recarregar e podem ser compartilhados; o Next.js facilita muito isso).

>💡 Ordem de preferência para decidir onde um estado mora: (1) local no componente; (2) elevado ao pai comum; (3) URL, se faz sentido compartilhar o link; (4) Context, se é lido em muitos lugares e muda pouco; (5) biblioteca global, se muda muito e é lido em muitos lugares. Dado do servidor: cache (TanStack Query / framework).
`,
  lab: {
    tipo: "react",
    enun: R`Distribua o **tema** com Context, sem passar props pelos componentes do meio.

1. Crie ‹TemaContext› com ‹createContext›.
2. No ‹App›, guarde ‹tema› no estado (‹"claro"› no início) e ofereça ‹{ tema, alternar }› pelo contexto.
3. ‹BotaoTema› (‹#alternar›) lê o contexto, mostra ‹Tema: claro› ou ‹Tema: escuro› e, ao clicar, chama ‹alternar›.
4. ‹Cartao› lê o contexto e coloca o atributo ‹data-tema={tema}› na ‹<div className="cartao">›.

‹Layout› e ‹Conteudo› **não** devem receber props de tema.`,
    arquivos: { jsx: R`import { createContext, useContext, useState } from "react";

// TODO: crie o TemaContext

function BotaoTema() {
  // TODO: leia { tema, alternar } do contexto
  return <button id="alternar">Tema: ?</button>;
}

function Cartao() {
  // TODO: leia o tema do contexto
  return <div className="cartao" data-tema="claro">Conteúdo do cartão</div>;
}

function Conteudo() {
  return <main><Cartao /></main>;
}

function Layout() {
  return (
    <div>
      <header><BotaoTema /></header>
      <Conteudo />
    </div>
  );
}

export default function App() {
  // TODO: estado do tema e o provedor do contexto
  return <Layout />;
}` },
    sol: { jsx: R`import { createContext, useContext, useState } from "react";

const TemaContext = createContext({ tema: "claro", alternar: () => {} });

function BotaoTema() {
  const { tema, alternar } = useContext(TemaContext);
  return <button id="alternar" onClick={alternar}>Tema: {tema}</button>;
}

function Cartao() {
  const { tema } = useContext(TemaContext);
  return <div className="cartao" data-tema={tema}>Conteúdo do cartão</div>;
}

function Conteudo() {
  return <main><Cartao /></main>;
}

function Layout() {
  return (
    <div>
      <header><BotaoTema /></header>
      <Conteudo />
    </div>
  );
}

export default function App() {
  const [tema, setTema] = useState("claro");
  const alternar = () => setTema(t => (t === "claro" ? "escuro" : "claro"));
  return (
    <TemaContext value={{ tema, alternar }}>
      <Layout />
    </TemaContext>
  );
}` },
    dica: R`‹const TemaContext = createContext(null);› No App: ‹<TemaContext value={{ tema, alternar }}><Layout /></TemaContext>›. Nos filhos: ‹const { tema, alternar } = useContext(TemaContext);›.`,
    testes: [
      { d: "começa no tema claro", f: R`if (t.text("#alternar") !== "Tema: claro") return "O botão deveria mostrar 'Tema: claro', mostra '" + t.text("#alternar") + "'"; return t.$(".cartao").getAttribute("data-tema") === "claro" || "O cartão deveria ter data-tema=\"claro\""` },
      { d: "clicar muda botão e cartão para escuro", f: R`await t.click("#alternar"); if (t.text("#alternar") !== "Tema: escuro") return "Depois do clique, o botão deveria mostrar 'Tema: escuro'"; return t.$(".cartao").getAttribute("data-tema") === "escuro" || "Depois do clique, o cartão (que está longe do botão) deveria ter data-tema=\"escuro\""` },
      { d: "clicar de novo volta ao claro", f: R`await t.click("#alternar"); return (t.text("#alternar") === "Tema: claro" && t.$(".cartao").getAttribute("data-tema") === "claro") || "O segundo clique deveria voltar ao tema claro"` },
      { d: "usou createContext e useContext", f: R`const s = t.src.jsx || ""; if (!/createContext\s*\(/.test(s)) return "Crie o contexto com createContext"; if ((s.match(/useContext\s*\(/g) || []).length < 2) return "Leia o contexto com useContext no BotaoTema e no Cartao"; return /function\s+Layout\s*\(\s*\)/.test(s) || "Layout não deve receber props: use o contexto"` }
    ]
  },
  quiz: [
    { p: "Que problema o Context resolve?", o: ["Busca de dados no servidor", "Deixar a renderização mais rápida em qualquer caso", "Guardar valores entre recargas da página", "Passar um valor por muitos níveis de componentes que não o usam (prop drilling)"], c: 3, exp: "Context leva um valor do provedor a qualquer descendente sem passar pelos intermediários." },
    { p: "Quando o valor de um Context muda, o que acontece?", o: ["Nada, o Context é estático", "A página inteira recarrega", "Todos os componentes que leem aquele contexto renderizam de novo", "Só o componente que criou o Provider renderiza de novo"], c: 2, exp: "Por isso Context é ideal para valores que mudam pouco. Para estado que muda muito e tem muitos leitores, use bibliotecas com seletores, como o Zustand." },
    { p: "A lista de produtos vinda da API, usada em várias telas, deve ficar em:", o: ["Um Context global com useEffect", "Uma variável no window", "O estado local do primeiro componente que usar a lista", "Um cache de dados do servidor, como o TanStack Query (ou o mecanismo do framework)"], c: 3, exp: "Dado do servidor é cache, com regras próprias (revalidar, invalidar, deduplicar). Bibliotecas de dados resolvem isso melhor que estado global." }
  ],
  links: [
    { t: "react.dev: Passing Data Deeply with Context", u: "https://react.dev/learn/passing-data-deeply-with-context" },
    { t: "react.dev: Scaling Up with Reducer and Context", u: "https://react.dev/learn/scaling-up-with-reducer-and-context" },
    { t: "Zustand: documentação", u: "https://zustand.docs.pmnd.rs/" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "reactpro-5",
  t: "Hooks customizados",
  min: 35,
  body: R`
## Reaproveitar lógica, não só interface

Componentes reaproveitam **interface**. E quando duas telas precisam da mesma **lógica com estado**, como "saber se está online", "guardar no localStorage", "esperar o usuário parar de digitar"? Você extrai um **hook customizado**: uma função cujo nome começa com ‹use› e que usa outros hooks por dentro.

~~~jsx
function useOnline() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const liga = () => setOnline(true);
    const desliga = () => setOnline(false);
    window.addEventListener("online", liga);
    window.addEventListener("offline", desliga);
    return () => {
      window.removeEventListener("online", liga);
      window.removeEventListener("offline", desliga);
    };
  }, []);
  return online;
}

// em qualquer componente:
const online = useOnline();
~~~

O componente fica limpo ("estou online?") e o detalhe de listeners e limpeza mora num lugar só.

>⏳ Antes dos hooks (React 16.8, 2019), reaproveitar lógica exigia padrões complicados: **mixins** (abandonados), **Higher-Order Components** (‹withRouter(connect(...)(Componente))›, o "inferno de wrappers") e **render props**. No jQuery, o equivalente era o plugin, que misturava lógica e DOM. Hooks customizados são só funções: fáceis de ler, compor e testar.

## As regras continuam valendo

- O nome **precisa** começar com ‹use› (é assim que o React e o ESLint sabem que ali dentro há hooks).
- Chame-o no topo do componente, nunca dentro de ‹if› ou ‹for›.
- **Cada componente que usa o hook ganha o seu próprio estado.** Hooks compartilham *lógica*, não *dados*. Dois componentes chamando ‹useContador()› têm dois contadores independentes. Para compartilhar dados, eleve o estado ou use Context.

~~~live react | um hook, dois componentes, estados independentes
import { useState } from "react";

function useAlternar(inicial = false) {
  const [ligado, setLigado] = useState(inicial);
  const alternar = () => setLigado(v => !v);
  return [ligado, alternar];
}

function Lampada({ nome }) {
  const [acesa, alternar] = useAlternar();
  return (
    <p>
      <button onClick={alternar}>{nome}</button>{" "}
      <span style={{ fontSize: 22 }}>{acesa ? "acesa" : "apagada"}</span>
    </p>
  );
}

export default function App() {
  return (
    <div>
      <Lampada nome="Sala" />
      <Lampada nome="Cozinha" />
    </div>
  );
}
~~~

## Um clássico: debounce

Numa busca que consulta a API a cada tecla, digitar "react" dispara 5 requisições. O **debounce** espera o usuário **parar de digitar** por um tempo (ex.: 400 ms) antes de usar o valor. Como hook:

~~~jsx
function useDebounce(valor, atraso) {
  const [atrasado, setAtrasado] = useState(valor);
  useEffect(() => {
    const id = setTimeout(() => setAtrasado(valor), atraso);
    return () => clearTimeout(id); // nova tecla antes do prazo? cancela o timer anterior
  }, [valor, atraso]);
  return atrasado;
}
~~~

A mágica está na limpeza: cada mudança de ‹valor› cancela o timer anterior e começa outro. Só quando o valor fica parado pelo tempo todo é que ‹atrasado› é atualizado.

## Onde encontrar hooks prontos

Você não precisa escrever tudo. Coleções como **usehooks-ts** e as próprias bibliotecas trazem hooks: ‹useQuery› (TanStack Query), ‹useForm› (React Hook Form), ‹useNavigate›/‹useRouter› (roteadores). Saber escrever o seu ajuda a entender e a depurar os delas.

>💡 Um bom sinal de que vale extrair um hook: você copiou o mesmo ‹useState› + ‹useEffect› para o segundo componente. Um mau sinal: o hook só esconde uma linha (‹useContador› que só chama ‹useState›). Extraia quando der um nome claro a uma ideia.

>! Não crie hooks que apenas "imitam" ciclo de vida, como ‹useMount(fn)›. Prefira hooks com propósito concreto (‹useOnline›, ‹useDebounce›, ‹useIntervalo›). Eles deixam claro *o que* o componente faz, e não *quando*.
`,
  lab: {
    tipo: "react",
    enun: R`Escreva o hook ‹useDebounce(valor, atraso)› e use-o numa busca.

- O ‹<input id="busca">› já é controlado (estado ‹texto›).
- ‹const termo = useDebounce(texto, 400);› deve devolver o valor de ‹texto› só depois que ele ficar **400 ms sem mudar**.
- ‹<p id="termo">› mostra ‹Buscando por: TERMO›.
- Já existe um efeito que conta as "buscas" (simulando chamadas à API) sempre que ‹termo› muda e não está vazio; ‹<p id="buscas">› mostra ‹Buscas: N›. Digitando "rea" rapidinho, deve haver **1** busca só, e não 3.`,
    arquivos: { jsx: R`import { useState, useEffect } from "react";

function useDebounce(valor, atraso) {
  // TODO: devolva o valor só depois de "atraso" ms sem mudanças
  // (useState + useEffect com setTimeout e clearTimeout na limpeza)
  return valor;
}

export default function App() {
  const [texto, setTexto] = useState("");
  const [buscas, setBuscas] = useState(0);
  const termo = useDebounce(texto, 400);

  useEffect(() => {
    if (termo === "") return;
    setBuscas(b => b + 1); // aqui iria o fetch para a API
  }, [termo]);

  return (
    <div>
      <input id="busca" value={texto} onChange={e => setTexto(e.target.value)} placeholder="Buscar…" />
      <p id="termo">Buscando por: {termo}</p>
      <p id="buscas">Buscas: {buscas}</p>
    </div>
  );
}` },
    sol: { jsx: R`import { useState, useEffect } from "react";

function useDebounce(valor, atraso) {
  const [atrasado, setAtrasado] = useState(valor);
  useEffect(() => {
    const id = setTimeout(() => setAtrasado(valor), atraso);
    return () => clearTimeout(id);
  }, [valor, atraso]);
  return atrasado;
}

export default function App() {
  const [texto, setTexto] = useState("");
  const [buscas, setBuscas] = useState(0);
  const termo = useDebounce(texto, 400);

  useEffect(() => {
    if (termo === "") return;
    setBuscas(b => b + 1);
  }, [termo]);

  return (
    <div>
      <input id="busca" value={texto} onChange={e => setTexto(e.target.value)} placeholder="Buscar…" />
      <p id="termo">Buscando por: {termo}</p>
      <p id="buscas">Buscas: {buscas}</p>
    </div>
  );
}` },
    dica: R`Dentro do hook: um estado ‹atrasado›; um efeito com ‹const id = setTimeout(() => setAtrasado(valor), atraso)› e ‹return () => clearTimeout(id)›, dependendo de ‹[valor, atraso]›. Devolva ‹atrasado›.`,
    testes: [
      { d: "enquanto digita, o termo ainda não muda", f: R`await t.type("#busca", "r"); await t.type("#busca", "re"); await t.type("#busca", "rea"); return t.text("#termo") === "Buscando por:" || "Logo depois de digitar, o termo deveria continuar vazio (está '" + t.text("#termo") + "'). O valor precisa esperar 400 ms."` },
      { d: "depois da pausa, o termo aparece", f: R`const ok = await t.until(() => t.text("#termo") === "Buscando por: rea", 1500); return !!ok || "Depois de ~400 ms parado, #termo deveria mostrar 'Buscando por: rea'"` },
      { d: "só 1 busca para 'rea'", f: R`await t.wait(100); return t.text("#buscas") === "Buscas: 1" || "Digitando rápido, deveria haver 1 busca só; achei '" + t.text("#buscas") + "'"` },
      { d: "o hook se chama useDebounce e usa clearTimeout", f: R`const s = t.src.jsx || ""; return (/function\s+useDebounce|const\s+useDebounce/.test(s) && /clearTimeout/.test(s)) || "Mantenha o hook useDebounce e limpe o timer com clearTimeout"` }
    ]
  },
  quiz: [
    { p: "Dois componentes chamam o mesmo hook ‹useContador()›. Eles compartilham o contador?", o: ["Sim, hooks são globais", "Só se estiverem no mesmo arquivo", "Não, cada componente tem seu próprio estado; hooks compartilham lógica, não dados", "Sim, se o hook usar useRef em vez de useState"], c: 2, exp: "Cada chamada de hook cria estado próprio para aquele componente. Para compartilhar dados, eleve o estado ou use Context." },
    { p: "Por que o nome do hook customizado precisa começar com ‹use›?", o: ["Para o React e o ESLint reconhecerem que ali há hooks e aplicarem as regras dos hooks", "É só estética", "Para ele rodar no servidor", "Para o hook ser importado automaticamente"], c: 0, exp: "A convenção permite que as ferramentas verifiquem as regras (topo do componente, ordem fixa)." },
    { p: "No ‹useDebounce›, qual linha faz o atraso 'reiniciar' a cada tecla?", o: ["‹useState(valor)›", "‹return atrasado›", "A limpeza ‹return () => clearTimeout(id)›", "O ‹useEffect› sem array de dependências"], c: 2, exp: "Quando o valor muda, o React roda a limpeza do efeito anterior (cancelando o timer) antes de criar um novo." }
  ],
  links: [
    { t: "react.dev: Reusing Logic with Custom Hooks", u: "https://react.dev/learn/reusing-logic-with-custom-hooks" },
    { t: "react.dev: Rules of Hooks", u: "https://react.dev/reference/rules/rules-of-hooks" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "reactpro-6",
  t: "React 19: Actions, useActionState, useOptimistic, use e Suspense",
  min: 50,
  body: R`
## O que mudou no React 19

O React 19 (dezembro de 2024) mudou bastante o jeito de lidar com **formulários e operações assíncronas**. A ideia central são as **Actions**: funções (normalmente ‹async›) disparadas por uma interação, para as quais o React gerencia automaticamente o estado de "pendente", erros, atualizações otimistas e o reset do formulário.

>⏳ O roteiro antigo de um formulário: ‹useState› para cada campo, ‹useState› para ‹carregando›, ‹useState› para ‹erro›, ‹onSubmit› com ‹e.preventDefault()›, ‹try/catch/finally› ligando e desligando o carregando... Antes disso, no PHP, era o ‹<form method="post">› recarregando a página inteira. As Actions trazem de volta a simplicidade do ‹<form action>›, só que sem recarregar a página.

## form action + useActionState

No React 19, ‹<form action={funcao}>› aceita uma **função**. Ela recebe o ‹FormData› do formulário. Combinada com o hook ‹useActionState›, você ganha o resultado da última execução e um booleano de pendente:

~~~jsx
const [estado, acaoDoForm, pendente] = useActionState(minhaAcao, estadoInicial);
// minhaAcao(estadoAnterior, formData) => novo estado (pode ser async)
~~~

~~~live react | Action com estado de pendente e erro
import { useActionState } from "react";

const espera = ms => new Promise(r => setTimeout(r, ms));

async function inscrever(anterior, formData) {
  await espera(800); // aqui iria a chamada ao servidor
  const email = String(formData.get("email") || "");
  if (!email.includes("@")) return { erro: "E-mail inválido", ok: null };
  return { erro: null, ok: "Inscrito: " + email };
}

export default function App() {
  const [estado, acao, pendente] = useActionState(inscrever, { erro: null, ok: null });
  return (
    <form action={acao}>
      <input name="email" placeholder="seu@email.com" />{" "}
      <button disabled={pendente}>{pendente ? "Enviando…" : "Inscrever"}</button>
      {estado.erro && <p style={{ color: "#b3261e" }}>{estado.erro}</p>}
      {estado.ok && <p style={{ color: "#15803d" }}>{estado.ok}</p>}
    </form>
  );
}
~~~

Repare no que **não** existe: nenhum ‹useState› de campo, nenhum ‹preventDefault›, nenhum ‹setCarregando(true/false)›. Depois de uma Action bem-sucedida, o React ainda **reseta** os campos não controlados do formulário.

No Next.js, a função pode ser uma **Server Action** (‹"use server"›): o formulário chama código que roda no servidor, e funciona até antes de o JavaScript carregar. Você verá isso no módulo 9.

## useFormStatus

Para um botão de enviar reaproveitável saber se o formulário *em volta dele* está enviando, existe o ‹useFormStatus›, que vem do pacote ‹react-dom› (não está disponível nos labs daqui, que só importam de ‹"react"›):

~~~jsx
import { useFormStatus } from "react-dom";

function BotaoEnviar({ children }) {
  const { pending } = useFormStatus(); // lê o <form> pai mais próximo
  return <button disabled={pending}>{pending ? "Enviando…" : children}</button>;
}
~~~

## useOptimistic: a tela não espera o servidor

Curtir um post e o coração ficar vermelho **na hora**, antes de o servidor confirmar: isso é atualização otimista. ‹useOptimistic› mostra um estado provisório enquanto a Action roda; quando ela termina, o estado volta a ser o "real" (e, se der erro, o provisório some sozinho).

~~~live react | mensagem aparece na hora, com "enviando…"
import { useOptimistic, useState } from "react";

const espera = ms => new Promise(r => setTimeout(r, ms));
let proximoId = 2;

export default function App() {
  const [mensagens, setMensagens] = useState([{ id: 1, texto: "Bom dia!" }]);
  const [visiveis, adicionarOtimista] = useOptimistic(
    mensagens,
    (atuais, nova) => [...atuais, { ...nova, enviando: true }]
  );

  async function enviar(formData) {
    const nova = { id: proximoId++, texto: String(formData.get("texto") || "...") };
    adicionarOtimista(nova);       // aparece já
    await espera(1200);            // "servidor"
    setMensagens(m => [...m, nova]); // confirmado
  }

  return (
    <div>
      <ul>
        {visiveis.map(m => (
          <li key={m.id} style={{ opacity: m.enviando ? 0.5 : 1 }}>
            {m.texto} {m.enviando && <small>(enviando…)</small>}
          </li>
        ))}
      </ul>
      <form action={enviar}>
        <input name="texto" placeholder="Mensagem" /> <button>Enviar</button>
      </form>
    </div>
  );
}
~~~

## use() e Suspense: esperar dados de forma declarativa

‹<Suspense fallback={...}>› mostra um conteúdo provisório enquanto algum componente dentro dele está "suspenso" esperando algo. E o novo ‹use(promessa)› lê o valor de uma Promise **dentro da renderização**: se ela ainda não resolveu, o componente suspende e o ‹Suspense› mais próximo mostra o fallback.

~~~live react | use() + Suspense
import { Suspense, use, useState } from "react";

const cache = new Map();
function buscarCitacao(n) {
  if (!cache.has(n)) {
    cache.set(n, new Promise(r => setTimeout(() => r("Citação número " + n + ": menos é mais."), 900)));
  }
  return cache.get(n); // a MESMA promise para o mesmo n
}

function Citacao({ n }) {
  const texto = use(buscarCitacao(n));
  return <blockquote>{texto}</blockquote>;
}

export default function App() {
  const [n, setN] = useState(1);
  return (
    <div>
      <button onClick={() => setN(x => x + 1)}>Próxima</button>
      <Suspense fallback={<p>Carregando citação…</p>}>
        <Citacao n={n} />
      </Suspense>
    </div>
  );
}
~~~

>! A Promise passada para ‹use› precisa ser **estável** (cacheada, ou criada fora da renderização). Criar ‹fetch(...)› direto no corpo do componente gera uma Promise nova a cada renderização, e o componente suspende para sempre. Na prática, as Promises vêm de um framework (Next.js passa Promises de Server Components para Client Components) ou de uma biblioteca de dados. ‹use› também lê **Context** (‹use(TemaContext)›), e pode ser chamado dentro de ‹if›, ao contrário dos outros hooks.

## Resumo

| recurso | de onde | para quê |
|---|---|---|
| ‹<form action={fn}>› | react-dom | formulário chama uma Action com FormData |
| ‹useActionState› | react | resultado + pendente de uma Action |
| ‹useFormStatus› | react-dom | botão sabe se o form pai está enviando |
| ‹useOptimistic› | react | estado provisório durante a Action |
| ‹use› | react | ler Promise (com Suspense) ou Context |
| ‹useTransition› | react | marcar atualizações como não urgentes / pendente manual |
`,
  lab: {
    tipo: "react",
    enun: R`Faça um formulário de perfil com **useActionState**.

- ‹<form id="perfil" action={...}>› com ‹<input id="nome" name="nome">› (não controlado: sem ‹value›).
- A Action ‹salvarNome(estadoAnterior, formData)› espera 300 ms (use a função ‹espera› pronta) e:
  - se o nome (sem espaços nas pontas) tiver menos de 2 letras, devolve o erro ‹Informe pelo menos 2 letras›;
  - senão, devolve o sucesso ‹Salvo: NOME›.
- Mostre o erro em ‹<p id="erro">› e o sucesso em ‹<p id="ok">›.
- Enquanto a Action roda, o ‹<button>› fica **desabilitado** e com o texto ‹Salvando…› (senão, ‹Salvar›).`,
    arquivos: { jsx: R`import { useActionState } from "react";

const espera = ms => new Promise(r => setTimeout(r, ms));

async function salvarNome(estadoAnterior, formData) {
  await espera(300);
  // TODO: leia formData.get("nome") e devolva { erro, ok }
  return estadoAnterior;
}

export default function App() {
  // TODO: const [estado, acao, pendente] = useActionState(...)
  return (
    <form id="perfil" onSubmit={e => e.preventDefault()}>
      <label htmlFor="nome">Nome</label>
      <input id="nome" name="nome" />
      <button>Salvar</button>
    </form>
  );
}` },
    sol: { jsx: R`import { useActionState } from "react";

const espera = ms => new Promise(r => setTimeout(r, ms));

async function salvarNome(estadoAnterior, formData) {
  await espera(300);
  const nome = String(formData.get("nome") || "").trim();
  if (nome.length < 2) return { erro: "Informe pelo menos 2 letras", ok: null };
  return { erro: null, ok: "Salvo: " + nome };
}

export default function App() {
  const [estado, acao, pendente] = useActionState(salvarNome, { erro: null, ok: null });
  return (
    <form id="perfil" action={acao}>
      <label htmlFor="nome">Nome</label>
      <input id="nome" name="nome" />
      <button disabled={pendente}>{pendente ? "Salvando…" : "Salvar"}</button>
      {estado.erro && <p id="erro">{estado.erro}</p>}
      {estado.ok && <p id="ok">{estado.ok}</p>}
    </form>
  );
}` },
    dica: R`‹const [estado, acao, pendente] = useActionState(salvarNome, { erro: null, ok: null });› e ‹<form id="perfil" action={acao}>›. Na Action: ‹const nome = String(formData.get("nome") || "").trim();›.`,
    testes: [
      { d: "enquanto salva, botão desabilitado com 'Salvando…'", f: R`await t.submit("#perfil"); const b = t.$("#perfil button"); return (b.disabled && b.textContent.trim() === "Salvando…") || "Logo depois de enviar, o botão deveria estar desabilitado e dizer 'Salvando…' (está '" + b.textContent.trim() + "', disabled=" + b.disabled + ")"` },
      { d: "nome vazio mostra o erro", f: R`const ok = await t.until(() => t.$("#erro"), 2000); if (!ok) return "Com o nome vazio, mostre <p id=\"erro\">"; return t.text("#erro") === "Informe pelo menos 2 letras" || "Texto do erro: '" + t.text("#erro") + "'"` },
      { d: "botão volta a 'Salvar' quando termina", f: R`const b = t.$("#perfil button"); return (!b.disabled && b.textContent.trim() === "Salvar") || "Depois da Action, o botão deveria voltar a 'Salvar' e habilitado"` },
      { d: "nome válido mostra Salvo e some o erro", f: R`await t.type("#nome", "  Ana "); await t.submit("#perfil"); const ok = await t.until(() => t.text("#ok") === "Salvo: Ana", 2000); if (!ok) return "Com o nome 'Ana', esperava <p id=\"ok\">Salvo: Ana</p> (achei '" + t.text("#ok") + "')"; return !t.$("#erro") || "Com sucesso, o erro antigo deveria sumir"` }
    ]
  },
  quiz: [
    { p: "O que ‹useActionState(acao, inicial)› devolve?", o: ["O estado atual (resultado da última execução), a função para usar no form e um booleano de pendente", "Só o resultado da ação", "Uma Promise", "Uma função para desfazer a última ação"], c: 0, exp: "‹const [estado, acaoDoForm, pendente] = useActionState(...)›: resultado, ação para o ‹<form action>› e se está rodando." },
    { p: "Para que serve ‹useOptimistic›?", o: ["Para evitar renderizações", "Para fazer cache de requisições", "Para repetir a Action automaticamente se ela falhar", "Para mostrar na hora um estado provisório enquanto a Action roda, voltando ao real quando ela termina"], c: 3, exp: "É a atualização otimista: a interface responde imediatamente e se corrige se o servidor falhar." },
    { p: "Por que ‹use(fetch(url))› direto no corpo do componente é um problema?", o: ["Porque cada renderização cria uma Promise nova e o componente nunca sai da suspensão", "Porque use só lê Context", "Porque fetch não devolve Promise", "Porque use só funciona dentro de useEffect"], c: 0, exp: "A Promise precisa ser estável (cacheada ou vinda de fora, por exemplo de um Server Component)." }
  ],
  links: [
    { t: "react.dev: React 19 (blog)", u: "https://react.dev/blog/2024/12/05/react-19" },
    { t: "react.dev: useActionState", u: "https://react.dev/reference/react/useActionState" },
    { t: "react.dev: useOptimistic", u: "https://react.dev/reference/react/useOptimistic" },
    { t: "react.dev: use", u: "https://react.dev/reference/react/use" },
    { t: "react.dev: useFormStatus", u: "https://react.dev/reference/react-dom/hooks/useFormStatus" }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "reactpro-7",
  t: "Performance: renderizações, memo e o React Compiler",
  min: 40,
  zona: "observ",
  body: R`
## Quando um componente renderiza

Um componente renderiza (a função roda de novo) quando:

1. o **estado** dele muda;
2. o **pai** renderiza (por padrão, todos os filhos renderizam junto, mesmo com as mesmas props);
3. um **Context** que ele lê muda.

Renderizar **não é** mexer no DOM. O React roda as funções, compara o JSX novo com o anterior e só toca no DOM onde há diferença. Na maior parte das telas, renderizar de novo é barato e você não precisa fazer nada.

>⏳ No jQuery, "performance" era evitar mexer no DOM dentro de laços (montar uma string gigante e fazer um ‹.html()› só) e cuidar de ‹$(".classe")› repetidos. Com React, o DOM é atualizado de forma mínima automaticamente. O custo que sobra é o de **rodar componentes pesados à toa**, e é disso que esta aula trata.

## Primeiro meça

Antes de otimizar, descubra se há problema: instale a extensão **React Developer Tools** e use a aba **Profiler** (grava as renderizações e mostra quanto tempo cada componente levou). Em produção, olhe as métricas reais (módulo 12: Web Vitals, em especial o INP, que mede a demora para responder a interações).

## As ferramentas manuais: memo, useMemo, useCallback

- ‹memo(Componente)›: o componente **pula** a renderização se as props forem iguais às anteriores (comparação rasa, com ‹Object.is›).
- ‹useMemo(() => calculo, [deps])›: guarda o **resultado** de um cálculo entre renderizações e só recalcula quando as dependências mudam.
- ‹useCallback(fn, [deps])›: guarda a **mesma função** entre renderizações.

Por que os três andam juntos? Porque o ‹memo› compara props por referência. Se o pai cria ‹itens.filter(...)› ou ‹() => ...› a cada renderização, as props são **objetos novos** toda vez, e o ‹memo› nunca pula nada.

~~~live react | abra e clique: veja quantas vezes cada lista renderiza
import { useState, memo, useCallback } from "react";

let contaA = 0, contaB = 0;

function ListaA({ onClicar }) {
  contaA++;
  return <p>Lista sem memo: renderizou {contaA} vez(es) <button onClick={onClicar}>ok</button></p>;
}

const ListaB = memo(function ListaB({ onClicar }) {
  contaB++;
  return <p>Lista com memo + useCallback: renderizou {contaB} vez(es) <button onClick={onClicar}>ok</button></p>;
});

export default function App() {
  const [n, setN] = useState(0);
  const clicar = useCallback(() => {}, []);
  return (
    <div>
      <button onClick={() => setN(n + 1)}>Renderizar o pai ({n})</button>
      <ListaA onClicar={() => {}} />
      <ListaB onClicar={clicar} />
    </div>
  );
}
~~~

>! Isso tem custo: código mais poluído, dependências para manter e comparações extras. Usar ‹useMemo› e ‹useCallback› "em tudo, por via das dúvidas" era um vício comum até 2024.

## O React Compiler

O **React Compiler** (estável desde 2025) é uma etapa de build que analisa seus componentes e **aplica a memoização automaticamente**, de forma mais fina do que a feita à mão. Com ele ligado, na grande maioria dos casos você **não precisa** escrever ‹memo›, ‹useMemo› nem ‹useCallback›. Ele exige que o código siga as regras do React (componentes puros, sem mutar props/estado), o que é mais um motivo para segui-las.

~~~bash | no seu projeto Vite (exemplo)
pnpm add -D babel-plugin-react-compiler
# e ligue o plugin na configuração do @vitejs/plugin-react; no Next.js, a opção reactCompiler no next.config
~~~

Os hooks manuais continuam existindo para casos específicos (código fora do alcance do compilador, bibliotecas, ou quando o Profiler mostra um gargalo). Mas, hoje, a ordem é: **escreva simples, ligue o compilador, meça**.

## Outras alavancas que valem mais que memo

- **Coloque o estado perto de quem usa.** Se só o campo de busca usa o texto, o estado mora nele, e o resto da página nem renderiza.
- **Passe children.** ‹<Moldura>{conteudoPesado}</Moldura>›: se a Moldura muda de estado, o ‹children› (criado pelo pai) não renderiza de novo.
- **Keys corretas** em listas evitam recriar elementos e perder estado.
- **Listas enormes**: virtualize (só renderize o que aparece na tela), com bibliotecas como TanStack Virtual.
- **Código sob demanda**: ‹lazy› carrega um componente só quando ele vai aparecer, diminuindo o JavaScript inicial.

~~~jsx | carregamento sob demanda com lazy
import { lazy, Suspense } from "react";

const GraficoPesado = lazy(() => import("./GraficoPesado")); // vira um arquivo .js separado no build

function Painel({ mostrar }) {
  return mostrar ? (
    <Suspense fallback={<p>Carregando gráfico…</p>}>
      <GraficoPesado />
    </Suspense>
  ) : null;
}
~~~

- **useTransition / useDeferredValue**: marcam atualizações como "não urgentes", para que digitar num campo continue fluido enquanto uma lista grande é recalculada.
`,
  lab: {
    tipo: "react",
    enun: R`A ‹ListaPesada› renderiza de novo toda vez que você clica no contador ‹#contar›, mesmo sem nada mudar para ela (cada renderização soma 1 em ‹window.rendersLista›).

Faça com que clicar em ‹#contar› **não** renderize a lista de novo:

1. Envolva ‹ListaPesada› com ‹memo›.
2. Estabilize as props que o ‹App› passa: a lista filtrada (‹useMemo›) e a função ‹escolher› (‹useCallback›).

O resto deve continuar funcionando: clicar num produto mostra ‹Escolhido: NOME› em ‹#escolhido›.

(Num projeto com o React Compiler ligado, isso seria feito automaticamente; aqui você vê o que ele faz por baixo.)`,
    arquivos: { jsx: R`import { useState, memo, useMemo, useCallback } from "react";

window.rendersLista = 0;

const PRODUTOS = [
  { id: 1, nome: "Teclado", ativo: true },
  { id: 2, nome: "Mouse", ativo: true },
  { id: 3, nome: "Monitor CRT", ativo: false },
  { id: 4, nome: "Webcam", ativo: true },
];

function ListaPesada({ itens, onEscolher }) {
  window.rendersLista++;
  return (
    <ul id="lista">
      {itens.map(i => (
        <li key={i.id}><button onClick={() => onEscolher(i.nome)}>{i.nome}</button></li>
      ))}
    </ul>
  );
}

export default function App() {
  const [cliques, setCliques] = useState(0);
  const [escolhido, setEscolhido] = useState("nenhum");

  const itens = PRODUTOS.filter(p => p.ativo); // TODO: useMemo
  function escolher(nome) {                    // TODO: useCallback
    setEscolhido(nome);
  }

  return (
    <div>
      <button id="contar" onClick={() => setCliques(c => c + 1)}>Cliques: {cliques}</button>
      <p id="escolhido">Escolhido: {escolhido}</p>
      <ListaPesada itens={itens} onEscolher={escolher} />
    </div>
  );
}` },
    sol: { jsx: R`import { useState, memo, useMemo, useCallback } from "react";

window.rendersLista = 0;

const PRODUTOS = [
  { id: 1, nome: "Teclado", ativo: true },
  { id: 2, nome: "Mouse", ativo: true },
  { id: 3, nome: "Monitor CRT", ativo: false },
  { id: 4, nome: "Webcam", ativo: true },
];

const ListaPesada = memo(function ListaPesada({ itens, onEscolher }) {
  window.rendersLista++;
  return (
    <ul id="lista">
      {itens.map(i => (
        <li key={i.id}><button onClick={() => onEscolher(i.nome)}>{i.nome}</button></li>
      ))}
    </ul>
  );
});

export default function App() {
  const [cliques, setCliques] = useState(0);
  const [escolhido, setEscolhido] = useState("nenhum");

  const itens = useMemo(() => PRODUTOS.filter(p => p.ativo), []);
  const escolher = useCallback(nome => {
    setEscolhido(nome);
  }, []);

  return (
    <div>
      <button id="contar" onClick={() => setCliques(c => c + 1)}>Cliques: {cliques}</button>
      <p id="escolhido">Escolhido: {escolhido}</p>
      <ListaPesada itens={itens} onEscolher={escolher} />
    </div>
  );
}` },
    dica: R`‹const ListaPesada = memo(function ListaPesada(props) { ... });› No App: ‹const itens = useMemo(() => PRODUTOS.filter(p => p.ativo), []);› e ‹const escolher = useCallback(nome => setEscolhido(nome), []);›.`,
    testes: [
      { d: "mostra 3 produtos ativos", f: R`const n = t.$$("#lista li").length; return n === 3 || "Esperava 3 produtos ativos na lista, achei " + n` },
      { d: "o contador funciona", f: R`await t.click("#contar"); return t.text("#contar") === "Cliques: 1" || "O contador deveria mostrar 'Cliques: 1'"` },
      { d: "clicar no contador não renderiza a lista", f: R`const antes = window.rendersLista; await t.click("#contar"); await t.click("#contar"); await t.click("#contar"); const d = window.rendersLista - antes; return d === 0 || "A lista renderizou " + d + " vez(es) a mais com 3 cliques no contador. Use memo + useMemo + useCallback."` },
      { d: "escolher um produto continua funcionando", f: R`await t.click("#lista li:nth-child(2) button"); return t.text("#escolhido") === "Escolhido: Mouse" || "Clicando em Mouse, esperava 'Escolhido: Mouse', achei '" + t.text("#escolhido") + "'"` }
    ]
  },
  quiz: [
    { p: "Por que ‹memo(Lista)› sozinho não adianta se o pai passa ‹onClicar={() => ...}›?", o: ["Porque memo só funciona com classes", "Porque a arrow function é recriada a cada renderização, então a prop é sempre 'nova' na comparação", "Porque funções não podem ser props", "Porque memo compara as props por texto, e funções viram texto vazio"], c: 1, exp: "memo compara props por referência. Uma função nova a cada renderização quebra a comparação; useCallback (ou o React Compiler) mantém a mesma referência." },
    { p: "O que o React Compiler faz?", o: ["Aplica memoização automaticamente no build, dispensando memo/useMemo/useCallback na maioria dos casos", "Transforma React em Vue", "Remove o Virtual DOM", "Converte componentes de função em classes, que são mais rápidas"], c: 0, exp: "Ele analisa os componentes e insere a memoização sozinho, desde que o código siga as regras do React." },
    { p: "Qual é o primeiro passo antes de otimizar um componente lento?", o: ["Envolver tudo com useMemo", "Medir com o Profiler do React DevTools para achar o gargalo real", "Trocar React por jQuery", "Ativar o StrictMode para achar o problema sozinho"], c: 1, exp: "Otimização sem medição costuma mirar no lugar errado e só deixa o código mais complexo." }
  ],
  pc: [
    "Instale a extensão React Developer Tools no seu navegador.",
    "No seu projeto Vite, abra a aba Profiler, clique em gravar, interaja com a tela e pare. Veja quais componentes renderizaram e por quê (ative 'Record why each component rendered').",
    "Siga o guia oficial de instalação do React Compiler (link abaixo) e compare o Profiler antes e depois."
  ],
  links: [
    { t: "react.dev: memo", u: "https://react.dev/reference/react/memo" },
    { t: "react.dev: useMemo", u: "https://react.dev/reference/react/useMemo" },
    { t: "react.dev: React Compiler", u: "https://react.dev/learn/react-compiler" },
    { t: "react.dev: lazy", u: "https://react.dev/reference/react/lazy" }
  ]
}

  ]
});
}
