{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];
M.push({
  id: "backend",
  n: 10,
  t: "Backend: HTTP, APIs, Postgres, ORM, validação, autenticação e segurança",
  zona: "api",
  fase: 5,
  resumo: "O lado do servidor de uma aplicação moderna: HTTP de verdade, desenho de APIs, Zod, PostgreSQL visto pela aplicação, Drizzle e Prisma, login e as defesas do OWASP.",
  aulas: [

/* ------------------------------------------------------------------ */
{
  id: "backend-1",
  t: "HTTP de verdade",
  min: 35,
  body: R`
## A conversa que move a web

Tudo o que você fez até aqui (páginas, Server Actions, Route Handlers) termina em **HTTP**: o navegador manda uma **requisição** em texto e o servidor devolve uma **resposta**. Vale a pena olhar uma de perto, sem nenhuma biblioteca no meio.

~~~txt | uma requisição e uma resposta, como trafegam
POST /api/pedidos HTTP/1.1
Host: loja.com
Content-Type: application/json
Cookie: sessao=8f3a...
Accept: application/json

{"produtoId": 42, "quantidade": 2}

HTTP/1.1 201 Created
Content-Type: application/json
Location: /api/pedidos/981
Cache-Control: no-store

{"id": 981, "status": "aguardando_pagamento"}
~~~

Partes: **método** (POST), **caminho** (‹/api/pedidos›), **cabeçalhos** (metadados: tipo do conteúdo, cookies, cache, autenticação) e **corpo** (os dados). Na resposta, o **código de status** diz o que aconteceu. Hoje a maioria dos sites fala HTTP/2 ou HTTP/3 (binário, várias requisições na mesma conexão), mas o modelo é exatamente esse.

>⏳ No PHP você lia ‹$_GET›, ‹$_POST› e ‹$_SERVER['REQUEST_METHOD']›; no ASP, ‹Request.Form› e ‹Request.QueryString›. Quase tudo era GET ou POST, e a resposta era HTML. Hoje o corpo costuma ser **JSON**, os métodos são usados pelo significado, e ‹Request›/‹Response› são objetos padronizados, iguais no navegador, no Node e no Next.

## Métodos e idempotência

| Método | Uso | Seguro (não altera nada) | Idempotente |
|---|---|---|---|
| GET | Ler um recurso ou lista | sim | sim |
| POST | Criar, ou executar uma ação | não | **não** |
| PUT | Substituir o recurso inteiro | não | sim |
| PATCH | Alterar parte do recurso | não | não garantido |
| DELETE | Remover | não | sim |
| HEAD / OPTIONS | Só cabeçalhos / perguntar o que é permitido (CORS) | sim | sim |

**Idempotente** quer dizer que repetir a mesma requisição deixa o servidor no mesmo estado que fazer uma vez. ‹DELETE /pedidos/981› duas vezes: o pedido continua apagado. ‹POST /pedidos› duas vezes: **dois pedidos**. Isso importa porque redes falham: se a resposta se perdeu, o cliente pode repetir com segurança um PUT, mas não um POST. Para pagamentos, APIs sérias aceitam um cabeçalho ‹Idempotency-Key›: o servidor guarda a chave e, se ela chegar de novo, devolve a mesma resposta sem cobrar duas vezes.

>! GET **nunca** deve alterar dados. Um ‹<a href="/apagar?id=5">› é seguido por robôs, pré-carregamentos e antivírus de e-mail. Já houve sistema que perdeu a base inteira porque um buscador "clicou" em todos os links de apagar.

## Códigos de status que você vai usar

| Código | Significado | Exemplo |
|---|---|---|
| 200 OK | Deu certo, segue o corpo | GET de um produto |
| 201 Created | Criado (com ‹Location›) | POST de um pedido |
| 204 No Content | Deu certo, sem corpo | DELETE |
| 301 / 308 | Mudou de endereço para sempre | URL antiga |
| 304 Not Modified | Use o que você tem em cache | GET com ‹If-None-Match› |
| 400 Bad Request | Entrada inválida | JSON malformado, campo faltando |
| 401 Unauthorized | Não autenticado (quem é você?) | Sem sessão |
| 403 Forbidden | Autenticado, mas sem permissão | Ver pedido de outro cliente |
| 404 Not Found | Não existe | Produto 999 |
| 409 Conflict | Conflito com o estado atual | E-mail já cadastrado |
| 422 Unprocessable Content | Formato ok, regra de negócio falhou | Quantidade maior que o estoque |
| 429 Too Many Requests | Passou do limite | Rate limiting |
| 500 / 503 | Erro do servidor / indisponível | Exceção, banco fora |

Regra de bolso: **4xx = o cliente errou** (não adianta repetir igual), **5xx = o servidor errou** (pode valer tentar de novo depois).

## Cabeçalhos importantes

- ‹Content-Type›: o formato do corpo (‹application/json›, ‹text/html›, ‹multipart/form-data›).
- ‹Authorization›: credenciais, como ‹Bearer <token>›.
- ‹Cookie› / ‹Set-Cookie›: o mecanismo de sessão (aula de autenticação).
- ‹Cache-Control›, ‹ETag›: quem pode guardar a resposta e por quanto tempo.
- ‹Access-Control-Allow-Origin›: CORS (aula de segurança).

## REST em uma frase

REST é um estilo: **recursos** com URL própria (substantivos, no plural) e **métodos** dizendo a ação. ‹GET /pedidos/981›, não ‹GET /buscarPedido?id=981›. ‹POST /pedidos›, não ‹POST /criarPedido›.

## Requisições no navegador

~~~live js | montando requisições e lendo respostas
const req = new Request("https://loja.com/api/pedidos", {
  method: "POST",
  headers: { "Content-Type": "application/json", Accept: "application/json" },
  body: JSON.stringify({ produtoId: 42, quantidade: 2 }),
});
console.log(req.method, req.url, req.headers.get("content-type"));

const respostas = [
  Response.json({ id: 981 }, { status: 201 }),
  new Response(null, { status: 204 }),
  Response.json({ erro: "Produto não existe" }, { status: 404 }),
];
for (const r of respostas) {
  console.log(r.status, r.ok ? "ok" : "falhou", r.headers.get("content-type"));
}
~~~

>! ‹fetch› **não** rejeita a Promise em 404 ou 500: ele só falha se a rede cair. Quem decide se a resposta foi um erro é você, olhando ‹res.ok› (status 200 a 299) ou ‹res.status›. É o erro mais comum de quem vem do ‹$.ajax› com ‹error:›.
`,
  lab: {
    tipo: "js",
    setup: R`window.fetch = async function (url) {
  await new Promise(function (r) { setTimeout(r, 30); });
  var m = String(url).match(/\/api\/usuarios\/(\d+)$/);
  if (!m) return new Response("Rota não existe", { status: 404 });
  var id = Number(m[1]);
  if (id === 500) return Response.json({ erro: "falha interna" }, { status: 500 });
  var u = { 1: { id: 1, nome: "Ana" }, 2: { id: 2, nome: "Bruno" } }[id];
  if (!u) return Response.json({ erro: "usuário não encontrado" }, { status: 404 });
  return Response.json(u);
};`,
    enun: R`Existe uma API simulada em ‹/api/usuarios/:id› (os usuários 1 e 2 existem; o id 500 provoca um erro do servidor).

Escreva ‹async function carregarUsuario(id)› que:
1. faz ‹fetch("/api/usuarios/" + id)›;
2. se o status for **404**, devolve ‹null›;
3. se for qualquer outro erro (‹!res.ok›), **lança** um ‹Error› com o status na mensagem (ex.: ‹"HTTP 500"›);
4. senão devolve o JSON (o objeto do usuário).`,
    arquivos: { js: R`async function carregarUsuario(id) {
  const res = await fetch("/api/usuarios/" + id);
  // TODO: tratar 404 e outros erros antes de ler o JSON
  return res.json();
}

carregarUsuario(1).then((u) => console.log(u));` },
    sol: { js: R`async function carregarUsuario(id) {
  const res = await fetch("/api/usuarios/" + id);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

carregarUsuario(1).then((u) => console.log(u));` },
    dica: R`Confira ‹res.status === 404› primeiro e depois ‹!res.ok›. ‹throw new Error("HTTP " + res.status)›.`,
    testes: [
      { d: "usuário 2 existe", f: R`const u = await carregarUsuario(2); return (u && u.nome === "Bruno") || "carregarUsuario(2) devolveu " + JSON.stringify(u)` },
      { d: "404 devolve null", f: R`const u = await carregarUsuario(7); return u === null || "Para um usuário inexistente esperava null, veio " + JSON.stringify(u)` },
      { d: "500 lança erro", f: R`try { const u = await carregarUsuario(500); return "Com status 500 deveria lançar um erro, mas devolveu " + JSON.stringify(u); } catch (e) { return /500/.test(e.message) || "Lançou, mas a mensagem deveria citar o status 500: " + e.message }` },
    ],
  },
  quiz: [
    { p: "O cliente mandou um POST /pagamentos, a conexão caiu e ele não sabe se o servidor recebeu. Por que repetir é perigoso e qual a solução comum?", o: ["Não é perigoso, POST é idempotente", "Trocar por GET", "Não é perigoso, o navegador repete o POST sozinho só se for seguro", "POST não é idempotente (pode cobrar duas vezes); a solução é uma Idempotency-Key que o servidor reconhece"], c: 3, exp: "Repetir um POST pode criar dois recursos. Com uma chave de idempotência, o servidor detecta a repetição e devolve a resposta original." },
    { p: "Um usuário logado tenta ver o pedido de outra pessoa. Qual status faz mais sentido?", o: ["403 (ou 404, para nem revelar que o pedido existe)", "401", "500", "404, sempre, mesmo que o pedido não exista"], c: 0, exp: "401 é \"não sei quem você é\". Aqui sabemos quem é, mas ele não pode: 403. Muitas APIs devolvem 404 de propósito, para não confirmar a existência do recurso." },
    { p: "fetch(\"/api/x\") recebeu status 500. O que acontece com a Promise?", o: ["É resolvida normalmente; você precisa checar res.ok ou res.status", "É rejeitada, cai no catch", "Fica pendente para sempre", "A Promise é rejeitada só se o corpo vier vazio"], c: 0, exp: "O ‹fetch› só rejeita em falha de rede. Status de erro HTTP é uma resposta válida que você precisa tratar." },
  ],
  pc: [
    "No terminal, rode ‹curl -i https://api.github.com/users/octocat› e identifique status, cabeçalhos (‹content-type›, ‹etag›, ‹x-ratelimit-remaining›) e corpo.",
    "Abra o DevTools (F12) → Rede em qualquer site, clique numa requisição e leia Cabeçalhos, Payload e Resposta.",
    "Instale uma extensão como REST Client (VS Code) ou use o Bruno/Insomnia para mandar um POST com JSON para o Route Handler que você criou no módulo de Next.",
  ],
  links: [
    { t: "MDN: visão geral do HTTP", u: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Overview" },
    { t: "MDN: métodos HTTP", u: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Methods" },
    { t: "MDN: códigos de status", u: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Status" },
    { t: "MDN: usando Fetch", u: "https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API/Using_Fetch" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "backend-2",
  t: "Desenhando uma API",
  min: 35,
  body: R`
## Pense em recursos, não em funções

Uma API bem desenhada é previsível: quem viu duas rotas adivinha a terceira. O ponto de partida são os **recursos** (as "tabelas" do ponto de vista de quem consome) e as **relações** entre eles.

| Método e rota | O que faz | Resposta de sucesso |
|---|---|---|
| GET /api/produtos | Lista (com filtros e paginação) | 200 + lista |
| GET /api/produtos/42 | Um produto | 200, ou 404 |
| POST /api/produtos | Cria | 201 + o criado (+ Location) |
| PATCH /api/produtos/42 | Altera campos | 200 + o alterado |
| DELETE /api/produtos/42 | Remove | 204 |
| GET /api/clientes/7/pedidos | Pedidos de um cliente (sub-recurso) | 200 + lista |
| POST /api/pedidos/981/cancelamento | Uma ação que não é CRUD vira um recurso | 201 |

Convenções que poupam discussão: substantivos no plural, ‹kebab-case› nas URLs, JSON com ‹camelCase› (é o que o JavaScript usa), datas em ISO 8601 (‹"2026-12-08T13:00:00Z"›) e dinheiro em centavos inteiros ou string decimal, **nunca** em float.

>⏳ Nos anos 2000 o padrão corporativo era SOAP: um XML enorme descrito por um WSDL, tudo via POST para um único endereço. Depois vieram os ‹.ashx› e ‹api.php?acao=listar›. O REST com JSON venceu pela simplicidade; GraphQL e tRPC existem para casos específicos (muitos clientes diferentes, ou front e back TypeScript no mesmo repositório).

## Filtros, ordenação e paginação

Listas **sempre** paginadas: uma tabela pequena hoje tem um milhão de linhas amanhã.

~~~txt | parâmetros de consulta comuns
GET /api/produtos?categoria=canecas&ordem=-preco&limite=20
GET /api/produtos?limite=20&cursor=eyJpZCI6MTIwfQ
~~~

Duas formas de paginar:

- **Offset** (‹?pagina=5&limite=20› → ‹OFFSET 80 LIMIT 20›): simples e permite pular para a página 37. Mas o banco precisa ler e descartar as 80 primeiras linhas (fica lento lá no fundo) e, se alguém inserir um registro enquanto o usuário navega, itens se repetem ou somem entre as páginas.
- **Cursor / keyset** (‹?cursor=120› → ‹WHERE id > 120 ORDER BY id LIMIT 20›): usa o índice para ir direto ao ponto, desempenho constante em qualquer profundidade, estável com inserções. É o que você quer em feeds e rolagem infinita. A desvantagem: não dá para pular para uma página arbitrária.

~~~sql | paginação por cursor (keyset)
-- primeira página
select id, nome, preco from produtos order by id limit 21;  -- pede 1 a mais para saber se há próxima
-- próximas: o cliente manda o último id que recebeu
select id, nome, preco from produtos where id > $1 order by id limit 21;
-- ordenando por outra coluna, o cursor vira uma tupla (preco, id)
select id, nome, preco from produtos where (preco, id) > ($1, $2) order by preco, id limit 21;
~~~

>💡 Você, como DBA, já sabe por que o keyset ganha: o ‹OFFSET 100000› faz o Postgres percorrer cem mil linhas só para jogá-las fora. Explique isso ao time de frontend e você ganha amigos.

## Erros com formato padrão

Erros também são parte do contrato. Em vez de cada rota inventar um formato, use o padrão **Problem Details** (RFC 9457), com ‹Content-Type: application/problem+json›:

~~~json | 422 Unprocessable Content
{
  "type": "https://loja.com/erros/estoque-insuficiente",
  "title": "Estoque insuficiente",
  "status": 422,
  "detail": "Pedido de 5 unidades, há 2 em estoque.",
  "erros": [{ "campo": "quantidade", "mensagem": "máximo 2" }]
}
~~~

Nunca devolva a mensagem crua da exceção (‹duplicate key value violates unique constraint "usuarios_email_key"›): ela vaza detalhes internos e não ajuda o usuário. Registre o detalhe no log e devolva algo útil.

## A mesma rota em três "sabores"

~~~ts | Next.js: app/api/produtos/[id]/route.ts
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await buscarProduto(Number(id));
  if (!p) return Response.json({ title: "Produto não encontrado", status: 404 }, { status: 404 });
  return Response.json(p);
}
~~~

~~~ts | Hono (roda em Node, Bun, Deno, Cloudflare)
import { Hono } from "hono";

const app = new Hono();
app.get("/api/produtos/:id", async (c) => {
  const p = await buscarProduto(Number(c.req.param("id")));
  if (!p) return c.json({ title: "Produto não encontrado", status: 404 }, 404);
  return c.json(p);
});
export default app;
~~~

~~~js | Express 5 (o clássico do Node)
import express from "express";

const app = express();
app.use(express.json());
app.get("/api/produtos/:id", async (req, res) => {
  const p = await buscarProduto(Number(req.params.id));
  if (!p) return res.status(404).json({ title: "Produto não encontrado", status: 404 });
  res.json(p);
});
app.listen(3000);
~~~

Hono é leve, tipado e usa os mesmos ‹Request›/‹Response› padrão; Express tem o maior ecossistema e muito código legado. Num projeto Next, os Route Handlers costumam bastar.

## Versionamento e documentação

Quando o contrato precisa quebrar, crie ‹/api/v2/...› (ou negocie por cabeçalho) e mantenha a v1 por um tempo. Documente com **OpenAPI** (um arquivo que descreve rotas, parâmetros e respostas); dá para gerá-lo a partir dos esquemas Zod da próxima aula.

~~~live js | offset × cursor quando alguém insere no meio
let ids = Array.from({ length: 10 }, (_, i) => i + 1);
const pag1 = ids.slice(0, 5);                  // usuário vê 1..5
ids = [0, ...ids];                             // alguém insere um item novo no começo
const pag2Offset = ids.slice(5, 10);           // OFFSET 5
const pag2Cursor = ids.filter((id) => id > pag1.at(-1)).slice(0, 5);
console.log("página 1:", pag1);
console.log("página 2 por offset:", pag2Offset, "(o 5 repetiu!)");
console.log("página 2 por cursor:", pag2Cursor);
~~~
`,
  lab: {
    tipo: "js",
    enun: R`Implemente a paginação por cursor ‹paginar(itens, { limite, cursor })›.

- ‹itens› é um array ordenado por ‹id› crescente.
- ‹limite› padrão: 10. ‹cursor› padrão: ‹null› (primeira página).
- Com cursor, a página começa **depois** do item com aquele ‹id› (‹id > cursor›).
- Devolva ‹{ dados, proximoCursor }›: ‹proximoCursor› é o ‹id› do último item da página se **houver mais** itens depois dela, ou ‹null› se esta for a última.`,
    arquivos: { js: R`function paginar(itens, { limite = 10, cursor = null } = {}) {
  // TODO: filtrar pelo cursor e calcular proximoCursor
  return { dados: itens.slice(0, limite), proximoCursor: null };
}

const itens = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, nome: "Item " + (i + 1) }));
console.log(paginar(itens, { limite: 10 }));` },
    sol: { js: R`function paginar(itens, { limite = 10, cursor = null } = {}) {
  const resto = cursor == null ? itens : itens.filter((i) => i.id > cursor);
  const dados = resto.slice(0, limite);
  const temMais = resto.length > limite;
  return { dados, proximoCursor: temMais ? dados[dados.length - 1].id : null };
}

const itens = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, nome: "Item " + (i + 1) }));
console.log(paginar(itens, { limite: 10 }));` },
    dica: R`Primeiro filtre (‹itens.filter(i => i.id > cursor)›), depois corte com ‹slice(0, limite)›. Há mais itens se o array filtrado for maior que ‹limite›.`,
    testes: [
      { d: "primeira página", f: R`const it = Array.from({ length: 25 }, (_, i) => ({ id: i + 1 })); const p = paginar(it, { limite: 10 }); const ids = p.dados.map(x => x.id).join(","); if (ids !== "1,2,3,4,5,6,7,8,9,10") return "Primeira página veio: " + ids; return p.proximoCursor === 10 || "proximoCursor deveria ser 10, veio " + p.proximoCursor` },
      { d: "página seguinte pelo cursor", f: R`const it = Array.from({ length: 25 }, (_, i) => ({ id: i + 1 })); const p = paginar(it, { limite: 10, cursor: 10 }); const ids = p.dados.map(x => x.id); return (ids[0] === 11 && ids.length === 10 && p.proximoCursor === 20) || "Com cursor 10 esperava 11..20 e proximoCursor 20; veio " + ids.join(",") + " / " + p.proximoCursor` },
      { d: "última página tem proximoCursor null", f: R`const it = Array.from({ length: 25 }, (_, i) => ({ id: i + 1 })); const p = paginar(it, { limite: 10, cursor: 20 }); return (p.dados.length === 5 && p.proximoCursor === null) || "Com cursor 20 esperava 5 itens e proximoCursor null; veio " + p.dados.length + " itens / " + p.proximoCursor` },
      { d: "padrão é limite 10 e funciona com ids não contínuos", f: R`const it = [3, 8, 15, 16, 23, 42].map(id => ({ id })); const p = paginar(it, { cursor: 15, limite: 2 }); const ids = p.dados.map(x => x.id).join(","); if (ids !== "16,23" || p.proximoCursor !== 23) return "Com ids 3,8,15,16,23,42, cursor 15 e limite 2 esperava 16,23 e cursor 23; veio " + ids + " / " + p.proximoCursor; return paginar(Array.from({ length: 12 }, (_, i) => ({ id: i + 1 }))).dados.length === 10 || "Sem opções, o limite deveria ser 10"` },
    ],
  },
  quiz: [
    { p: "Qual rota segue melhor o estilo REST para cancelar o pedido 981?", o: ["GET /cancelarPedido?id=981", "POST /api/pedidos/981/cancelamento (ou PATCH /api/pedidos/981 com status)", "POST /api/cancelar", "DELETE /api/pedidos/981, apagando o pedido"], c: 1, exp: "Recursos como substantivos e o método dizendo a ação. GET nunca altera dados. Ações que não são CRUD costumam virar um sub-recurso." },
    { p: "Um feed com milhões de posts e rolagem infinita deve paginar como?", o: ["OFFSET/LIMIT", "Trazendo tudo e paginando no navegador", "Por cursor (keyset): WHERE id < $1 ORDER BY id DESC LIMIT n", "Por número de página, recalculando o total a cada página"], c: 2, exp: "Keyset usa o índice para ir direto ao ponto e não repete nem pula itens quando há inserções." },
    { p: "O que NÃO deveria ir no corpo de um erro 500 para o cliente?", o: ["Um título e um status", "Um identificador do erro para o suporte", "A mensagem crua da exceção com nome de tabela e constraint", "O código do erro HTTP"], c: 2, exp: "Detalhes internos ajudam atacantes e confundem usuários. Logue o detalhe; devolva um Problem Details genérico com um id de correlação." },
  ],
  pc: [
    "No seu projeto Next, crie ‹app/api/produtos/route.ts› (GET com ‹?limite=› e ‹?cursor=›, POST) e ‹app/api/produtos/[id]/route.ts› (GET, PATCH, DELETE).",
    "Padronize os erros num helper ‹problema(status, title, detail)› que devolve ‹Response.json(...)› com ‹Content-Type: application/problem+json›.",
    "Opcional: crie um projeto separado com ‹pnpm create hono@latest› e compare a mesma rota.",
  ],
  links: [
    { t: "nextjs.org: Route Handlers", u: "https://nextjs.org/docs/app/getting-started/route-handlers" },
    { t: "Hono: documentação", u: "https://hono.dev/docs/" },
    { t: "Express: guia de rotas", u: "https://expressjs.com/en/guide/routing.html" },
    { t: "RFC 9457: Problem Details", u: "https://www.rfc-editor.org/rfc/rfc9457" },
    { t: "MDN: HTTP (guias)", u: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "backend-3",
  t: "Validação com Zod 4",
  min: 35,
  zona: "validacao",
  body: R`
## Toda entrada é suspeita

Formulário, query string, corpo JSON, cabeçalho, resposta de API de terceiros, arquivo enviado: **tudo** que vem de fora chega como "qualquer coisa". O TypeScript não ajuda aqui, porque os tipos somem depois da compilação; um ‹const dados: Pedido = await req.json()› é só uma promessa sua, não uma verificação.

>⏳ Antes: uma pilha de ‹if (!isset($_POST['email']) || !filter_var(...))› em cada página, a mesma regra repetida em JavaScript no cliente (com jQuery Validate) e, de vez em quando, as duas discordando. Hoje você escreve o **esquema** uma vez e usa no servidor, no cliente e para gerar o tipo TypeScript.

## Zod em 2 minutos

**Zod** é uma biblioteca de esquemas para TypeScript. Você descreve o formato esperado; ela verifica em tempo de execução e devolve os dados já **limpos e tipados**.

~~~ts | lib/esquemas.ts
import { z } from "zod";

export const NovoPedido = z.object({
  produtoId: z.coerce.number().int().positive(),
  quantidade: z.coerce.number().int().min(1).max(10),
  email: z.email("E-mail inválido"),
  cupom: z.string().trim().toUpperCase().optional(),
  entrega: z.enum(["normal", "expressa"]).default("normal"),
});

export type NovoPedido = z.infer<typeof NovoPedido>;
// { produtoId: number; quantidade: number; email: string; cupom?: string; entrega: "normal" | "expressa" }
~~~

Pontos-chave:
- **‹parse›** devolve os dados ou **lança** um ‹ZodError›; **‹safeParse›** nunca lança, devolve ‹{ success: true, data }› ou ‹{ success: false, error }›. Em rotas e actions, prefira ‹safeParse›.
- **‹z.coerce.number()›** converte ‹"30"› em ‹30›. Essencial para ‹FormData› e query strings, que só têm texto.
- Campos que não estão no esquema são **descartados** do resultado (proteção contra alguém mandar ‹"admin": true› junto). Use ‹z.strictObject› para rejeitar em vez de descartar.
- **‹z.infer›** gera o tipo a partir do esquema: uma fonte de verdade só.
- No Zod 4 os formatos de texto viraram funções de topo: ‹z.email()›, ‹z.url()›, ‹z.uuid()›, ‹z.iso.date()›. O ‹z.string().email()› antigo ainda existe, mas está marcado como obsoleto.

## Usando no servidor

~~~ts | numa Server Action ou Route Handler
const r = NovoPedido.safeParse(await req.json());
if (!r.success) {
  return Response.json(
    { title: "Dados inválidos", status: 400, erros: z.flattenError(r.error).fieldErrors },
    { status: 400 }
  );
}
const pedido = r.data; // tipado e limpo
~~~

‹z.flattenError(erro)› transforma os problemas em ‹{ formErrors, fieldErrors }›, ótimo para mostrar uma mensagem ao lado de cada campo; ‹z.prettifyError(erro)› gera um texto legível para logs. E ‹r.error.issues› é a lista crua, com ‹path› e ‹message› de cada problema.

## Regras que envolvem vários campos

~~~ts | refine para regras entre campos
const Cadastro = z.object({
  senha: z.string().min(12, "Use pelo menos 12 caracteres"),
  confirmacao: z.string(),
}).refine((d) => d.senha === d.confirmacao, {
  message: "As senhas não conferem",
  path: ["confirmacao"],
});
~~~

>! Validar formato não é validar permissão nem regra de negócio no banco. "O e-mail tem formato válido" é Zod; "o e-mail ainda não está cadastrado" é uma consulta (e, no fim, uma constraint ‹UNIQUE› no banco, que é a garantia real).

## Experimente no navegador

O Zod é JavaScript puro, então roda aqui. Este bloco carrega o Zod 4 de uma CDN; digite valores e clique em Validar.

~~~live web | Zod 4 validando um formulário
<form id="f">
  <input name="email" placeholder="e-mail" value="ana@exemplo">
  <input name="idade" placeholder="idade" value="16" size="5">
  <button>Validar</button>
</form>
<pre id="saida">carregando o Zod…</pre>
<script type="module">
import { z } from "https://cdn.jsdelivr.net/npm/zod@4/+esm";

const Esquema = z.object({
  email: z.email("E-mail inválido"),
  idade: z.coerce.number().int().min(18, "Precisa ter 18 anos ou mais"),
});

const f = document.getElementById("f");
function validar() {
  const r = Esquema.safeParse(Object.fromEntries(new FormData(f)));
  document.getElementById("saida").textContent = r.success
    ? "OK: " + JSON.stringify(r.data)
    : JSON.stringify(z.flattenError(r.error).fieldErrors, null, 2);
}
f.addEventListener("submit", (e) => { e.preventDefault(); validar(); });
validar();
console.log("Zod carregado; tente ana@exemplo.com e 30");
</script>
~~~

>💡 Repare no resultado de sucesso: ‹idade› sai como **número** (30), não como texto. O esquema converte e valida de uma vez.

## O mesmo esquema nos dois lados

Num projeto Next, o esquema fica num arquivo comum (‹lib/esquemas.ts›), importado pela Server Action (validação que vale) e, se quiser, pelo formulário cliente (retorno instantâneo). Bibliotecas de formulário como React Hook Form e TanStack Form aceitam esquemas Zod diretamente, e Drizzle e Prisma têm geradores de esquemas Zod a partir das tabelas.

Alternativas com a mesma ideia: **Valibot** (menor, modular) e **ArkType**. Muitas bibliotecas aceitam qualquer uma delas pelo padrão comum *Standard Schema*.
`,
  lab: {
    tipo: "web",
    enun: R`Complete o esquema ‹Cadastro› (com Zod 4, já importado) e mantenha a função global ‹window.validar(dados)›, que devolve ‹Cadastro.safeParse(dados)›.

Regras:
- ‹nome›: texto, sem espaços nas pontas (‹trim›), com **pelo menos 2** caracteres;
- ‹email›: e-mail válido (‹z.email()›);
- ‹idade›: vem como texto de formulário; converta para número (‹z.coerce.number()›), **inteiro** e **no mínimo 18**.

Os testes chamam ‹validar({ nome, email, idade })› com vários valores.`,
    arquivos: { html: R`<p id="status">carregando o Zod…</p>
<script type="module">
import { z } from "https://cdn.jsdelivr.net/npm/zod@4/+esm";

const Cadastro = z.object({
  nome: z.string(),
  // TODO: email e idade; e melhore o nome
});

window.validar = (dados) => Cadastro.safeParse(dados);

const r = validar({ nome: "Ana", email: "ana@exemplo.com", idade: "30" });
console.log(r.success ? r.data : r.error.issues);
document.getElementById("status").textContent = "pronto";
</script>` },
    sol: { html: R`<p id="status">carregando o Zod…</p>
<script type="module">
import { z } from "https://cdn.jsdelivr.net/npm/zod@4/+esm";

const Cadastro = z.object({
  nome: z.string().trim().min(2, "Nome muito curto"),
  email: z.email("E-mail inválido"),
  idade: z.coerce.number().int().min(18, "Precisa ter 18 anos ou mais"),
});

window.validar = (dados) => Cadastro.safeParse(dados);

const r = validar({ nome: "Ana", email: "ana@exemplo.com", idade: "30" });
console.log(r.success ? r.data : r.error.issues);
document.getElementById("status").textContent = "pronto";
</script>` },
    dica: R`‹idade: z.coerce.number().int().min(18)›. Lembre que campos fora do esquema são descartados: se ‹idade› não estiver no esquema, ‹r.data.idade› fica ‹undefined›.`,
    testes: [
      { d: "o Zod carregou e validar existe", f: R`const ok = await t.until(() => typeof t.win.validar === "function", 8000); return !!ok || "window.validar não apareceu (o Zod carregou? veja o console)."` },
      { d: "dados válidos passam e a idade vira número", f: R`await t.until(() => t.win.validar, 8000); const r = t.win.validar({ nome: " Ana ", email: "ana@exemplo.com", idade: "30" }); if (!r.success) return "Dados válidos foram rejeitados: " + JSON.stringify(r.error.issues.map(i => i.message)); return (r.data.idade === 30 && r.data.nome === "Ana") || "Esperava idade 30 (número) e nome 'Ana' sem espaços; veio " + JSON.stringify(r.data)` },
      { d: "e-mail inválido é rejeitado", f: R`await t.until(() => t.win.validar, 8000); const r = t.win.validar({ nome: "Ana", email: "ana@", idade: "30" }); if (r.success) return "ana@ deveria ser rejeitado"; return r.error.issues.some(i => i.path[0] === "email") || "O erro deveria apontar o campo email"` },
      { d: "menor de 18 e nome curto são rejeitados", f: R`await t.until(() => t.win.validar, 8000); const a = t.win.validar({ nome: "Ana", email: "ana@exemplo.com", idade: "16" }); const b = t.win.validar({ nome: " A ", email: "ana@exemplo.com", idade: "40" }); const c = t.win.validar({ nome: "Ana", email: "ana@exemplo.com", idade: "18.5" }); return (!a.success && !b.success && !c.success) || "Idade 16, idade 18.5 e nome ' A ' deveriam ser rejeitados"` },
    ],
  },
  quiz: [
    { p: "Por que const dados: Pedido = await req.json() não é validação?", o: ["Porque os tipos TypeScript somem em tempo de execução; nada confere o que realmente chegou", "Porque req.json() é síncrono", "É validação, o TypeScript confere", "Porque falta o await no req.json()"], c: 0, exp: "A anotação de tipo só informa o compilador. Em tempo de execução chega qualquer coisa; só um validador como o Zod confere de verdade." },
    { p: "Qual a diferença entre parse e safeParse?", o: ["‹safeParse› ignora os campos inválidos e devolve o resto", "safeParse é mais seguro contra SQL injection", "Nenhuma: são dois nomes para a mesma função", "parse lança um erro quando os dados são inválidos; safeParse devolve { success, data | error } sem lançar"], c: 3, exp: "Em rotas e actions o ‹safeParse› deixa o fluxo explícito: você decide a resposta de erro sem try/catch." },
    { p: "Um atacante envia { nome: \"Eve\", admin: true } para um esquema z.object({ nome: z.string() }). O que vem em data?", o: ["{ nome: \"Eve\", admin: true }", "Um erro", "{ nome: \"Eve\" }: chaves desconhecidas são descartadas", "{ nome: \"Eve\", admin: false }"], c: 2, exp: "Por padrão o ‹z.object› remove as chaves que não conhece (com ‹z.strictObject› ele rejeitaria). Por isso grave no banco o ‹r.data›, nunca o corpo cru." },
  ],
  pc: [
    "No seu projeto Next: ‹pnpm add zod›.",
    "Crie ‹lib/esquemas.ts› com o esquema do formulário de tarefas e use ‹safeParse› dentro da Server Action, devolvendo ‹z.flattenError(r.error).fieldErrors› no estado.",
    "Mostre cada erro ao lado do seu campo no formulário com ‹useActionState›.",
  ],
  links: [
    { t: "zod.dev: documentação", u: "https://zod.dev/" },
    { t: "zod.dev: API básica", u: "https://zod.dev/basics" },
    { t: "zod.dev: formatando erros", u: "https://zod.dev/error-formatting" },
    { t: "zod.dev: novidades do Zod 4", u: "https://zod.dev/v4" },
    { t: "nextjs.org: validação em formulários", u: "https://nextjs.org/docs/app/guides/forms" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "backend-4",
  t: "PostgreSQL na aplicação: modelagem e relacionamentos",
  min: 40,
  zona: "banco",
  body: R`
## Você já sabe SQL. O que muda do lado da aplicação?

Esta aula é rápida no SQL básico e foca no que o desenvolvedor web precisa saber sobre o banco (e no que quem vem de banco de dados vai encontrar ao revisar um projeto moderno). O **PostgreSQL** virou a escolha padrão do full stack: serviços como Neon, Supabase, AWS RDS e Vercel Postgres oferecem Postgres gerenciado, e extensões como **pgvector** (busca por similaridade para IA) e o tipo **jsonb** cobrem casos que antes pediam outro banco.

>💡 Os blocos SQL desta aula rodam um **PostgreSQL de verdade no navegador** (PGlite, o Postgres compilado para WebAssembly). Aperte Rodar; o banco começa vazio a cada execução.

## Convenções que você vai ver em projetos modernos

~~~live sql | 1:N com identity, timestamptz e FK
create table clientes (
  id         int generated always as identity primary key,
  nome       text not null,
  email      text not null unique,
  criado_em  timestamptz not null default now()
);

create table pedidos (
  id          int generated always as identity primary key,
  cliente_id  int not null references clientes(id) on delete restrict,
  total       numeric(12,2) not null check (total >= 0),
  status      text not null default 'aberto'
              check (status in ('aberto', 'pago', 'enviado', 'cancelado')),
  criado_em   timestamptz not null default now()
);

insert into clientes (nome, email) values ('Ana', 'ana@exemplo.com'), ('Bruno', 'bruno@exemplo.com');
insert into pedidos (cliente_id, total, status) values (1, 120.50, 'pago'), (1, 39.90, 'aberto'), (2, 250.00, 'enviado');

select c.nome, count(p.id) as pedidos, sum(p.total) as gasto
from clientes c left join pedidos p on p.cliente_id = c.id
group by c.id, c.nome
order by gasto desc nulls last;
~~~

- **‹generated always as identity›** substitui o ‹serial› (padrão SQL, sem sequência "solta").
- **IDs: inteiro ou UUID?** Inteiros são menores e mais rápidos; **UUID v7** (ordenado no tempo, ‹uuidv7()› nativo a partir do Postgres 18) é comum quando o ID aparece na URL (não revela quantos pedidos você tem) ou é gerado fora do banco.
- **‹timestamptz›** sempre (guarda o instante em UTC; a aplicação converte para o fuso do usuário).
- **‹text›** em vez de ‹varchar(255)›: no Postgres não há diferença de desempenho; o limite, se existir, vira ‹check› ou validação no Zod.
- **‹numeric›** para dinheiro, nunca ‹float›.
- **Constraints são a última linha de defesa**: ‹not null›, ‹unique›, ‹check› e FKs valem mesmo quando a aplicação tem um bug.
- Nomes em ‹snake_case› no banco; o ORM traduz para ‹camelCase› no TypeScript.

>⏳ Em muitos sistemas antigos a integridade morava só na aplicação ("o ASP valida"), sem FKs "porque deixam lento". Hoje a recomendação é a oposta: deixe o banco garantir, e trate os erros de constraint (código ‹23505› para unique, ‹23503› para FK) para devolver um 409 amigável.

## N:N com tabela de ligação

~~~live sql | produtos e categorias (N:N)
create table produtos (id int generated always as identity primary key, nome text not null);
create table categorias (id int generated always as identity primary key, nome text not null unique);
create table produto_categoria (
  produto_id   int not null references produtos(id) on delete cascade,
  categoria_id int not null references categorias(id) on delete cascade,
  primary key (produto_id, categoria_id)
);
insert into produtos (nome) values ('Caneca'), ('Camiseta'), ('Boné');
insert into categorias (nome) values ('cozinha'), ('vestuário'), ('presente');
insert into produto_categoria values (1, 1), (1, 3), (2, 2), (2, 3), (3, 2);

select p.nome, string_agg(c.nome, ', ' order by c.nome) as categorias
from produtos p
join produto_categoria pc on pc.produto_id = p.id
join categorias c on c.id = pc.categoria_id
group by p.id, p.nome
order by p.nome;
~~~

## JSON direto do banco

A aplicação quase sempre quer **objetos aninhados** (um pedido com seus itens), e o SQL devolve linhas planas. O Postgres monta o JSON para você; vários ORMs fazem exatamente isto por baixo:

~~~live sql | json_agg: o formato que a API quer
create table posts (id int primary key, titulo text);
create table comentarios (id int primary key, post_id int references posts(id), texto text);
insert into posts values (1, 'Next 16'), (2, 'Zod 4');
insert into comentarios values (1, 1, 'Ótimo!'), (2, 1, 'Usei o proxy.ts'), (3, 2, 'Muito bom');

select p.id, p.titulo,
       coalesce(json_agg(json_build_object('id', c.id, 'texto', c.texto) order by c.id)
                filter (where c.id is not null), '[]') as comentarios
from posts p left join comentarios c on c.post_id = p.id
group by p.id order by p.id;
~~~

>! ‹jsonb› é ótimo para dados realmente flexíveis (preferências, payload de webhook, atributos variáveis de produto). Não use como desculpa para não modelar: se você filtra, junta ou valida um campo sempre, ele merece uma coluna.

No laboratório você junta as três ideias: 1:N, N:N e agregação, incluindo linhas sem correspondência.
`,
  lab: {
    tipo: "sql",
    setup: R`create table autores (id int primary key, nome text not null);
create table livros (id int primary key, titulo text not null, autor_id int not null references autores(id), ano int);
create table tags (id int primary key, nome text not null unique);
create table livro_tag (livro_id int references livros(id), tag_id int references tags(id), primary key (livro_id, tag_id));
insert into autores values (1, 'Machado de Assis'), (2, 'Clarice Lispector'), (3, 'Jorge Amado');
insert into livros values (1, 'Dom Casmurro', 1, 1899), (2, 'Memórias Póstumas de Brás Cubas', 1, 1881), (3, 'A Hora da Estrela', 2, 1977), (4, 'Capitães da Areia', 3, 1937);
insert into tags values (1, 'romance'), (2, 'clássico'), (3, 'realismo'), (4, 'modernismo');
insert into livro_tag values (1, 1), (1, 2), (1, 3), (2, 2), (2, 3), (3, 1), (3, 4);`,
    enun: R`O banco já tem estas tabelas (com dados):

- ‹autores(id, nome)›
- ‹livros(id, titulo, autor_id → autores, ano)›
- ‹tags(id, nome)›
- ‹livro_tag(livro_id → livros, tag_id → tags)› (N:N)

Escreva **uma** consulta que devolva uma linha por livro com as colunas:
- ‹titulo›;
- ‹autor› (o nome do autor);
- ‹tags›: os nomes das tags do livro em ordem alfabética, separados por vírgula e espaço (‹string_agg(..., ', ' order by ...)›).

**Todos** os livros devem aparecer, inclusive os que não têm tag (com ‹tags› nulo). Ordene por ‹titulo›.`,
    arquivos: { sql: R`-- TODO: junte autores e as tags (cuidado com livros sem tag)
select l.titulo
from livros l
order by l.titulo;` },
    sol: { sql: R`select l.titulo,
       a.nome as autor,
       string_agg(t.nome, ', ' order by t.nome) as tags
from livros l
join autores a on a.id = l.autor_id
left join livro_tag lt on lt.livro_id = l.id
left join tags t on t.id = lt.tag_id
group by l.id, l.titulo, a.nome
order by l.titulo;` },
    dica: R`Para não perder o livro sem tag, use ‹left join› em ‹livro_tag› **e** em ‹tags›. Depois ‹group by› o livro e o autor.`,
    testes: [
      { d: "colunas titulo, autor e tags", f: R`const r = t.results.at(-1); if (!r || !r.fields) return "A última instrução deveria ser um select"; const c = r.fields.map(f => f.name); return ["titulo", "autor", "tags"].every(x => c.includes(x)) || "Colunas encontradas: " + c.join(", ")` },
      { d: "os 4 livros aparecem (inclusive sem tag)", f: R`const r = t.results.at(-1); if (!r || r.rows.length !== 4) return "Esperava 4 linhas, vieram " + (r ? r.rows.length : 0) + ". Livro sem tag precisa de left join."; return r.rows.some(x => x.titulo === "Capitães da Areia") || "Faltou o livro sem tags"` },
      { d: "autor e tags corretos", f: R`const r = t.results.at(-1); const d = r && r.rows.find(x => x.titulo === "Dom Casmurro"); if (!d) return "Não achei Dom Casmurro"; if (d.autor !== "Machado de Assis") return "Autor de Dom Casmurro veio " + d.autor; return d.tags === "clássico, realismo, romance" || "Tags de Dom Casmurro vieram " + JSON.stringify(d.tags) + " (esperava 'clássico, realismo, romance')"` },
      { d: "ordenado por título", f: R`const r = t.results.at(-1); const ts = r.rows.map(x => x.titulo); return ts[0] === "A Hora da Estrela" && ts[3].startsWith("Memórias") || "Ordem veio: " + ts.join(" | ")` },
    ],
  },
  quiz: [
    { p: "Qual tipo usar para a data/hora em que um pedido foi criado numa aplicação com usuários em vários fusos?", o: ["timestamp (sem fuso)", "text no formato dd/mm/aaaa", "timestamptz", "date, para ocupar menos espaço"], c: 2, exp: "‹timestamptz› guarda o instante absoluto (em UTC). A aplicação formata no fuso de quem está vendo." },
    { p: "A aplicação já valida o e-mail duplicado antes de inserir. A constraint UNIQUE no banco ainda é necessária?", o: ["Não, é redundante", "Só em produção", "Sim: duas requisições simultâneas podem passar pela checagem; só a constraint garante", "Não, desde que a validação use transação no código"], c: 2, exp: "Checagem na aplicação tem condição de corrida. A constraint é a garantia; a aplicação captura o erro 23505 e devolve um 409 amigável." },
    { p: "Como modelar \"um produto pode ter várias categorias e uma categoria vários produtos\"?", o: ["Uma coluna categorias text[] em produtos, sempre", "Uma FK categoria_id em produtos", "Duas FKs cruzadas: categoria_id em produtos e produto_id em categorias", "Tabela de ligação produto_categoria com as duas FKs e chave primária composta"], c: 3, exp: "N:N clássico pede tabela de ligação, com FKs e PK composta (que também evita duplicatas)." },
  ],
  pc: [
    "Crie um banco gratuito no Neon ou no Supabase (ou rode ‹docker run -e POSTGRES_PASSWORD=dev -p 5432:5432 postgres:18›) e guarde a ‹DATABASE_URL›.",
    "Crie as tabelas ‹clientes› e ‹pedidos› desta aula com o seu cliente SQL preferido (psql, DBeaver, pgAdmin).",
    "Coloque a ‹DATABASE_URL› no ‹.env.local› do projeto Next (nunca no Git).",
  ],
  links: [
    { t: "postgresql.org: documentação", u: "https://www.postgresql.org/docs/current/" },
    { t: "postgresql.org: constraints", u: "https://www.postgresql.org/docs/current/ddl-constraints.html" },
    { t: "postgresql.org: funções JSON", u: "https://www.postgresql.org/docs/current/functions-json.html" },
    { t: "postgresql.org: funções de agregação", u: "https://www.postgresql.org/docs/current/functions-aggregate.html" },
    { t: "PGlite: Postgres no navegador", u: "https://pglite.dev/" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "backend-5",
  t: "Como a aplicação usa o banco: índices, transações, migrations, pool e N+1",
  min: 40,
  zona: "banco",
  body: R`
## Índices: o que a aplicação consulta, o banco indexa

Você conhece índices melhor do que a maioria dos desenvolvedores. O ponto novo é **de onde vêm as consultas**: elas são geradas por um ORM a partir de telas. Por isso, olhe as telas: "lista de pedidos do cliente, mais recentes primeiro" vira ‹where cliente_id = $1 order by criado_em desc limit 20›, que pede um índice composto ‹(cliente_id, criado_em desc)›.

>! O Postgres **não** cria índice automaticamente para colunas de FK. ‹pedidos.cliente_id› sem índice deixa lentos os JOINs e o ‹delete› em ‹clientes› (que precisa verificar os filhos). ORMs também não criam, a menos que você declare.

~~~live sql | EXPLAIN antes e depois do índice
create table pedidos (id int generated always as identity primary key, cliente_id int not null, total numeric(10,2), criado_em timestamptz not null);
insert into pedidos (cliente_id, total, criado_em)
select (random() * 1000)::int, (random() * 500)::numeric(10,2), now() - (g || ' minutes')::interval
from generate_series(1, 50000) g;
analyze pedidos;

explain select * from pedidos where cliente_id = 42 order by criado_em desc limit 20;
create index pedidos_cliente_criado_idx on pedidos (cliente_id, criado_em desc);
explain select * from pedidos where cliente_id = 42 order by criado_em desc limit 20;
~~~

## Transações na aplicação

Uma operação de negócio que mexe em mais de uma linha (debitar uma conta e creditar outra; criar o pedido e baixar o estoque) precisa ser **atômica**. Em SQL é o ‹begin›/‹commit› de sempre; na aplicação, o ORM oferece uma função que abre a transação, roda o seu código e faz ‹commit› (ou ‹rollback› se algo lançar exceção):

~~~ts | transação com Drizzle
await db.transaction(async (tx) => {
  await tx.update(contas).set({ saldo: sql` + "`" + R`${"${"}contas.saldo} - 200` + "`" + R` }).where(eq(contas.id, 1));
  await tx.update(contas).set({ saldo: sql` + "`" + R`${"${"}contas.saldo} + 200` + "`" + R` }).where(eq(contas.id, 2));
  // se qualquer linha lançar erro, tudo volta
});
~~~

(O ‹sql› do Drizzle é um *tagged template*: os valores interpolados viram parâmetros, nunca texto colado.) Para concorrência, as ferramentas que você conhece continuam valendo: ‹select ... for update›, níveis de isolamento, ou um ‹update ... where saldo >= 200› que confere e altera numa instrução só.

## Migrations: o esquema versionado no Git

Ninguém mais roda ‹ALTER TABLE› na mão em produção. Cada mudança de esquema vira um arquivo de **migration** numerado, versionado junto com o código e aplicado automaticamente no deploy:

~~~txt | pasta de migrations (Drizzle)
drizzle/
├─ 0000_criar_clientes.sql
├─ 0001_criar_pedidos.sql
├─ 0002_indice_pedidos_cliente.sql
└─ meta/_journal.json      ← quais já foram aplicadas
~~~

O fluxo: você altera o **schema em TypeScript**, o ORM compara com o estado anterior e **gera** o SQL da migration (‹drizzle-kit generate›, ‹prisma migrate dev›), você revisa o SQL (aqui o olho de DBA vale ouro) e o deploy aplica (‹drizzle-kit migrate›, ‹prisma migrate deploy›). Uma tabela de controle no banco registra quais migrations já rodaram.

>⏳ Antes: um ‹script_alteracoes_v2_FINAL_agora_vai.sql› mandado por e-mail ao DBA, aplicado à mão em homologação e (às vezes) esquecido em produção. Migrations transformam o esquema em código revisável, com histórico, igual ao resto do projeto.

>💡 Em tabelas grandes, revise o SQL gerado: ‹create index› sem ‹concurrently› trava escritas; adicionar coluna ‹not null› com default volátil reescreve a tabela; renomear coluna quebra a versão anterior da aplicação que ainda está no ar durante o deploy. O padrão seguro é "expandir e contrair": adiciona o novo, migra, e só depois remove o velho.

## Pool de conexões

Abrir uma conexão no Postgres custa caro (um processo por conexão). A aplicação mantém um **pool**: algumas conexões abertas e reaproveitadas.

~~~ts | lib/db.ts
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
export const db = drizzle({ client: pool });
~~~

O problema moderno é o **serverless**: na Vercel, cada requisição pode subir uma instância nova da função, cada uma com o seu pool. Cem instâncias × 10 conexões = mil conexões, e o ‹max_connections› estoura. A solução é um **pooler** na frente do banco (PgBouncer, Supavisor, o pooler do Neon) em modo transação, ou drivers HTTP feitos para serverless.

## O problema N+1

O bug de desempenho mais comum em aplicações com ORM: uma consulta para a lista e **mais uma para cada item**.

~~~live js | N+1 × uma consulta só (simulado)
let consultas = 0;
const banco = {
  posts: Array.from({ length: 50 }, (_, i) => ({ id: i + 1, autorId: (i % 5) + 1 })),
  autores: [1, 2, 3, 4, 5].map((id) => ({ id, nome: "Autor " + id })),
};
const query = (fn) => { consultas++; return fn(banco); };

// N+1: 1 consulta da lista + 1 por post
consultas = 0;
const posts = query((b) => b.posts);
for (const p of posts) p.autor = query((b) => b.autores.find((a) => a.id === p.autorId));
console.log("N+1:", consultas, "consultas");

// JOIN (ou o 'with'/'include' do ORM): 1 consulta
consultas = 0;
query((b) => b.posts.map((p) => ({ ...p, autor: b.autores.find((a) => a.id === p.autorId) })));
console.log("com JOIN:", consultas, "consulta");
~~~

Com 50 posts são 51 idas ao banco; cada ida tem latência de rede (1 a 5 ms numa nuvem), então a página fica lenta mesmo com consultas "rápidas". Em ORMs, use os recursos de relação (‹with› no Drizzle, ‹include› no Prisma), que geram um JOIN ou no máximo uma consulta por relação. Ferramentas de observabilidade e o ‹pg_stat_statements› mostram o padrão: a mesma consulta executada centenas de vezes por requisição.
`,
  lab: {
    tipo: "sql",
    setup: R`create table pedidos (id int generated always as identity primary key, cliente_id int not null, total numeric(10,2), criado_em timestamptz not null);
insert into pedidos (cliente_id, total, criado_em) select (g % 300) + 1, (g % 97) * 3.5, now() - (g || ' minutes')::interval from generate_series(1, 5000) g;
create table contas (id int primary key, titular text not null, saldo numeric(10,2) not null check (saldo >= 0));
insert into contas values (1, 'Ana', 500.00), (2, 'Bruno', 100.00);`,
    enun: R`O banco tem:
- ‹pedidos(id, cliente_id, total, criado_em)› com 5.000 linhas;
- ‹contas(id, titular, saldo)› com Ana (id 1, saldo 500) e Bruno (id 2, saldo 100), e um ‹check (saldo >= 0)›.

Faça, no mesmo script:
1. Crie um índice em ‹pedidos› que atenda à tela "pedidos do cliente, mais recentes primeiro": ‹where cliente_id = ? order by criado_em desc›.
2. Dentro de uma **transação** (‹begin› … ‹commit›), transfira **200,00** da conta da Ana para a do Bruno.
3. Termine com ‹select id, titular, saldo from contas order by id;›`,
    arquivos: { sql: R`-- 1. TODO: create index ...

-- 2. TODO: begin; update ...; update ...; commit;

select id, titular, saldo from contas order by id;` },
    sol: { sql: R`create index pedidos_cliente_criado_idx on pedidos (cliente_id, criado_em desc);

begin;
update contas set saldo = saldo - 200 where id = 1;
update contas set saldo = saldo + 200 where id = 2;
commit;

select id, titular, saldo from contas order by id;` },
    dica: R`Índice composto: ‹create index ... on pedidos (cliente_id, criado_em desc);›. A transferência são dois ‹update› entre ‹begin;› e ‹commit;›.`,
    testes: [
      { d: "existe índice com cliente_id em pedidos", f: R`const r = await t.db.query("select indexdef from pg_indexes where tablename = 'pedidos'"); const defs = r.rows.map(x => x.indexdef); return defs.some(d => /\(\s*cliente_id/i.test(d)) || "Não achei um índice em pedidos que comece por cliente_id. Índices: " + defs.join(" ; ")` },
      { d: "o índice também cobre criado_em", f: R`const r = await t.db.query("select indexdef from pg_indexes where tablename = 'pedidos'"); return r.rows.some(x => /cliente_id.*criado_em/i.test(x.indexdef)) || "Inclua criado_em no índice (depois de cliente_id) para o order by."` },
      { d: "saldos depois da transferência", f: R`const r = await t.db.query("select id, saldo::text as s from contas order by id"); const s = r.rows.map(x => Number(x.s)); return (s[0] === 300 && s[1] === 300) || "Saldos: Ana " + s[0] + ", Bruno " + s[1] + " (esperava 300 e 300)"` },
      { d: "usou uma transação", f: R`return /\bbegin\b|\bstart\s+transaction\b/i.test(t.src.sql) && /\bcommit\b/i.test(t.src.sql) || "Envolva os dois updates em begin; ... commit;"` },
    ],
  },
  quiz: [
    { p: "Uma página lista 30 pedidos e, para cada um, o ORM busca o cliente numa consulta separada. Quantas consultas e qual o nome do problema?", o: ["31; problema N+1", "1; consulta lenta", "2; produto cartesiano", "30; problema de paginação"], c: 0, exp: "1 consulta para a lista + 30 para os clientes = N+1. Resolva com JOIN ou com o recurso de relações do ORM (with/include)." },
    { p: "Por que aplicações serverless costumam precisar de um pooler (PgBouncer, Supavisor) na frente do Postgres?", o: ["Porque o Postgres não aceita conexões da nuvem", "Para criptografar a conexão", "Porque o Postgres só aceita uma conexão por vez", "Porque muitas instâncias, cada uma com seu pool, esgotam o max_connections"], c: 3, exp: "Cada instância abre as próprias conexões. Um pooler em modo transação multiplexa milhares de clientes em poucas conexões reais." },
    { p: "Qual é o fluxo correto de uma mudança de esquema num projeto moderno?", o: ["Alterar direto em produção e avisar o time", "Pedir para o ORM sincronizar automaticamente o banco de produção a cada start", "Rodar o SQL à mão em cada ambiente, sem versionar", "Alterar o schema no código, gerar a migration, revisar o SQL, versionar no Git e aplicar no deploy"], c: 3, exp: "Migrations versionadas tornam a mudança revisável e reproduzível em todos os ambientes. Sincronização automática (push) é útil só em desenvolvimento." },
  ],
  pc: [
    "No seu banco (Neon/Supabase/Docker), habilite ‹pg_stat_statements› e observe as consultas mais executadas enquanto navega no seu app.",
    "Rode ‹explain analyze› numa consulta da sua tela principal e crie o índice adequado.",
    "Configure ‹lib/db.ts› com um ‹Pool› do pacote ‹pg› (‹pnpm add pg drizzle-orm›) lendo ‹process.env.DATABASE_URL›.",
  ],
  links: [
    { t: "postgresql.org: índices", u: "https://www.postgresql.org/docs/current/indexes.html" },
    { t: "postgresql.org: usando EXPLAIN", u: "https://www.postgresql.org/docs/current/using-explain.html" },
    { t: "postgresql.org: transações", u: "https://www.postgresql.org/docs/current/tutorial-transactions.html" },
    { t: "orm.drizzle.team: migrations", u: "https://orm.drizzle.team/docs/migrations" },
    { t: "prisma.io: connection pooling", u: "https://www.prisma.io/docs/orm/prisma-client/setup-and-configuration/databases-connections/connection-pool" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "backend-6",
  t: "ORMs: Drizzle e Prisma",
  min: 40,
  zona: "orm",
  body: R`
## Por que um ORM (ou um query builder)?

Escrever SQL à mão funciona, mas na aplicação você perde três coisas: **tipos** (o resultado de ‹pool.query()› é ‹any›), **refatoração** (renomeou a coluna? boa sorte achando todas as strings) e **migrations geradas** a partir de uma fonte de verdade. Um ORM moderno em TypeScript resolve isso: você descreve as tabelas em código e as consultas ficam tipadas de ponta a ponta.

>⏳ Antes: ADO.NET com ‹DataSet›, ‹mysql_query("SELECT ...")› montado com concatenação, ou ORMs pesados como Hibernate e Entity Framework antigo, que escondiam o SQL e geravam consultas monstruosas. Os dois líderes atuais em TypeScript fazem o caminho oposto: o **Drizzle** é praticamente SQL tipado; o **Prisma** tem uma API própria, mais alto nível, mas fácil de inspecionar.

## O mesmo modelo nos dois

~~~ts | Drizzle: lib/schema.ts
import { pgTable, integer, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const usuarios = pgTable("usuarios", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  nome: text().notNull(),
  email: text().notNull().unique(),
  criadoEm: timestamp("criado_em", { withTimezone: true }).defaultNow().notNull(),
});

export const posts = pgTable("posts", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  titulo: text().notNull(),
  publicado: boolean().default(false).notNull(),
  autorId: integer("autor_id").notNull().references(() => usuarios.id),
  criadoEm: timestamp("criado_em", { withTimezone: true }).defaultNow().notNull(),
});

export type Usuario = typeof usuarios.$inferSelect;   // tipo de uma linha
~~~

~~~txt | Prisma: prisma/schema.prisma
model Usuario {
  id       Int      @id @default(autoincrement())
  nome     String
  email    String   @unique
  criadoEm DateTime @default(now()) @map("criado_em")
  posts    Post[]
  @@map("usuarios")
}

model Post {
  id        Int      @id @default(autoincrement())
  titulo    String
  publicado Boolean  @default(false)
  autor     Usuario  @relation(fields: [autorId], references: [id])
  autorId   Int      @map("autor_id")
  criadoEm  DateTime @default(now()) @map("criado_em")
  @@map("posts")
}
~~~

O Drizzle usa TypeScript puro; o Prisma tem a própria linguagem de schema (o arquivo ‹.prisma›) e **gera** um cliente tipado a partir dela (‹prisma generate›). Os blocos de ‹generator› e ‹datasource› do Prisma mudaram nas versões recentes; copie-os do guia oficial da versão que instalar.

## Consultas lado a lado com o SQL

~~~ts | Drizzle
import { eq, desc } from "drizzle-orm";

const ultimos = await db
  .select({ titulo: posts.titulo, autor: usuarios.nome })
  .from(posts)
  .innerJoin(usuarios, eq(posts.autorId, usuarios.id))
  .where(eq(posts.publicado, true))
  .orderBy(desc(posts.criadoEm))
  .limit(3);
// ultimos: { titulo: string; autor: string }[]
~~~

~~~ts | Prisma
const ultimos = await prisma.post.findMany({
  where: { publicado: true },
  select: { titulo: true, autor: { select: { nome: true } } },
  orderBy: { criadoEm: "desc" },
  take: 3,
});
// ultimos: { titulo: string; autor: { nome: string } }[]
~~~

~~~sql | o SQL equivalente
select p.titulo, u.nome as autor
from posts p
join usuarios u on u.id = p.autor_id
where p.publicado = true
order by p.criado_em desc
limit 3;
~~~

Outras operações, para você reconhecer:

| Operação | Drizzle | Prisma |
|---|---|---|
| Inserir e devolver | ‹db.insert(usuarios).values({ nome, email }).returning()› | ‹prisma.usuario.create({ data: { nome, email } })› |
| Atualizar | ‹db.update(posts).set({ publicado: true }).where(eq(posts.id, 5))› | ‹prisma.post.update({ where: { id: 5 }, data: { publicado: true } })› |
| Apagar | ‹db.delete(posts).where(eq(posts.id, 5))› | ‹prisma.post.delete({ where: { id: 5 } })› |
| Transação | ‹db.transaction(async (tx) => { ... })› | ‹prisma.$transaction(async (tx) => { ... })› |
| Relações sem N+1 | ‹db.query.posts.findMany({ with: { autor: true } })› (com relações declaradas) | ‹include: { autor: true }› |
| SQL cru quando precisar | ‹sql› (tagged template, parametrizado) | ‹prisma.$queryRaw› (tagged template, parametrizado) |

## Migrations

| Passo | Drizzle (drizzle-kit) | Prisma |
|---|---|---|
| Gerar a migration a partir do schema | ‹pnpm drizzle-kit generate› | ‹pnpm prisma migrate dev --name criar_posts› |
| Aplicar em produção | ‹pnpm drizzle-kit migrate› | ‹pnpm prisma migrate deploy› |
| Sincronizar direto (só dev) | ‹pnpm drizzle-kit push› | ‹pnpm prisma db push› |
| Ler um banco existente | ‹pnpm drizzle-kit pull› | ‹pnpm prisma db pull› |
| Ver os dados | ‹pnpm drizzle-kit studio› | ‹pnpm prisma studio› |

>💡 Para você, que tem um banco legado: os dois sabem **introspectar** (‹pull›) um banco existente e gerar o schema em código. É um ótimo jeito de colocar uma base antiga atrás de uma API moderna.

## Qual escolher?

- **Drizzle**: se você pensa em SQL (seu caso!), quer ver exatamente a consulta, quer algo leve que roda bem em serverless e edge.
- **Prisma**: API muito amigável para quem não domina SQL, ótima documentação, Prisma Studio, ecossistema grande.
- Outras opções: **Kysely** (query builder tipado, sem schema próprio) e SQL puro com ‹postgres› (postgres.js) ou ‹pg›, sempre parametrizado.

>! Nenhum ORM dispensa saber o que ele gera. Ligue o log de consultas em desenvolvimento (‹drizzle({ client, logger: true })›, ‹new PrismaClient({ log: ["query"] })›) e confira índices e N+1.

No laboratório, você faz o papel do ORM: traduz a consulta Drizzle para SQL.
`,
  lab: {
    tipo: "sql",
    setup: R`create table usuarios (id int primary key, nome text not null, email text not null unique);
create table posts (id int primary key, titulo text not null, publicado boolean not null default false, autor_id int not null references usuarios(id), criado_em date not null);
insert into usuarios values (1, 'Ana', 'ana@exemplo.com'), (2, 'Bruno', 'bruno@exemplo.com'), (3, 'Carla', 'carla@exemplo.com');
insert into posts values
 (1, 'Olá, mundo', true, 1, '2026-01-10'),
 (2, 'Rascunho secreto', false, 2, '2026-12-01'),
 (3, 'Zod 4 na prática', true, 2, '2026-11-20'),
 (4, 'Server Actions', true, 3, '2026-12-05'),
 (5, 'Drizzle ou Prisma?', true, 1, '2026-09-15'),
 (6, 'PGlite no navegador', true, 3, '2026-06-02');`,
    enun: R`Tabelas: ‹usuarios(id, nome, email)› e ‹posts(id, titulo, publicado, autor_id → usuarios, criado_em)›.

Escreva o SQL que esta consulta Drizzle gera:

~~~ts
db.select({ titulo: posts.titulo, autor: usuarios.nome })
  .from(posts)
  .innerJoin(usuarios, eq(posts.autorId, usuarios.id))
  .where(eq(posts.publicado, true))
  .orderBy(desc(posts.criadoEm))
  .limit(3);
~~~

O resultado deve ter exatamente as colunas ‹titulo› e ‹autor›.`,
    arquivos: { sql: R`-- traduza a consulta Drizzle
select *
from posts;` },
    sol: { sql: R`select p.titulo, u.nome as autor
from posts p
join usuarios u on u.id = p.autor_id
where p.publicado = true
order by p.criado_em desc
limit 3;` },
    dica: R`‹autor: usuarios.nome› vira ‹u.nome as autor›; ‹desc(posts.criadoEm)› vira ‹order by p.criado_em desc›.`,
    testes: [
      { d: "colunas titulo e autor", f: R`const r = t.results.at(-1); if (!r || !r.fields) return "A última instrução deveria ser um select"; const c = r.fields.map(f => f.name).join(","); return c === "titulo,autor" || "Colunas: " + c + " (esperava titulo,autor)"` },
      { d: "3 linhas, sem rascunho", f: R`const r = t.results.at(-1); if (r.rows.length !== 3) return "Esperava 3 linhas (limit 3), vieram " + r.rows.length; return !r.rows.some(x => /Rascunho/.test(x.titulo)) || "Post não publicado apareceu"` },
      { d: "mais recentes primeiro, com o autor", f: R`const r = t.results.at(-1); const s = r.rows.map(x => x.titulo + "/" + x.autor).join(" ; "); return s === "Server Actions/Carla ; Zod 4 na prática/Bruno ; Drizzle ou Prisma?/Ana" || "Veio: " + s` },
    ],
  },
  quiz: [
    { p: "Qual a principal vantagem de um ORM tipado sobre pool.query(\"select ...\") em TypeScript?", o: ["O resultado e os nomes de colunas são conferidos pelo compilador, e o schema gera as migrations", "As consultas ficam mais rápidas", "Não precisa mais de índices", "Dispensa a validação dos dados que chegam na API"], c: 0, exp: "Com o schema em código, o TypeScript sabe o formato de cada linha e acusa coluna errada antes de rodar. Desempenho continua dependendo do SQL e dos índices." },
    { p: "Qual comando NÃO deveria ser usado em produção?", o: ["prisma migrate deploy", "drizzle-kit migrate", "drizzle-kit generate", "drizzle-kit push / prisma db push"], c: 3, exp: "‹push› sincroniza o banco com o schema sem gerar migration versionada; é para prototipar em desenvolvimento." },
    { p: "Você tem um banco legado com 200 tabelas e quer usá-lo numa API nova em TypeScript. Por onde começar?", o: ["Reescrever as tabelas no schema à mão", "Converter tudo para MongoDB", "Introspectar com drizzle-kit pull ou prisma db pull para gerar o schema", "Criar uma API REST nova para cada tabela antes de tudo"], c: 2, exp: "A introspecção lê o catálogo do banco e gera o schema; você revisa e passa a ter consultas tipadas sem mexer no banco." },
  ],
  pc: [
    "Drizzle: ‹pnpm add drizzle-orm pg› e ‹pnpm add -D drizzle-kit @types/pg›. Crie ‹lib/schema.ts› e ‹drizzle.config.ts› (veja o guia 'Get started with PostgreSQL').",
    "Gere e aplique a primeira migration: ‹pnpm drizzle-kit generate› e ‹pnpm drizzle-kit migrate›. Abra o arquivo SQL gerado e revise.",
    "Use ‹db.select()› numa página Server Component e ‹db.insert()› numa Server Action do módulo de Next.",
    "Opcional: faça o mesmo com Prisma (‹pnpm dlx prisma init›) para comparar a experiência.",
  ],
  links: [
    { t: "orm.drizzle.team: documentação", u: "https://orm.drizzle.team/docs/overview" },
    { t: "orm.drizzle.team: começando com PostgreSQL", u: "https://orm.drizzle.team/docs/get-started/postgresql-new" },
    { t: "orm.drizzle.team: select", u: "https://orm.drizzle.team/docs/select" },
    { t: "prisma.io: documentação do ORM", u: "https://www.prisma.io/docs/orm" },
    { t: "prisma.io: Prisma schema", u: "https://www.prisma.io/docs/orm/prisma-schema/overview" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "backend-7",
  t: "Autenticação: sessões, cookies, JWT e OAuth",
  min: 40,
  zona: "auth",
  body: R`
## Autenticação × autorização

- **Autenticação**: provar **quem** é (senha, login com Google, chave de acesso).
- **Autorização**: decidir **o que** essa pessoa pode fazer (é dona do pedido? é admin?).

O HTTP não tem memória: cada requisição chega sozinha. Para "lembrar" que alguém fez login, o servidor entrega uma credencial que o navegador devolve a cada requisição. Há dois jeitos principais.

## Sessão com cookie (o padrão para sites)

1. O usuário envia e-mail e senha; o servidor confere.
2. O servidor cria uma **sessão** (uma linha numa tabela ‹sessoes› ou no Redis) com um id aleatório e longo.
3. A resposta traz ‹Set-Cookie: sessao=<id>; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800›.
4. O navegador devolve o cookie sozinho em toda requisição; o servidor procura o id e sabe quem é.

Cada atributo importa:

| Atributo | Para que serve |
|---|---|
| ‹HttpOnly› | O JavaScript da página **não consegue ler** o cookie: um XSS não rouba a sessão |
| ‹Secure› | Só trafega por HTTPS |
| ‹SameSite=Lax› | Não é enviado em POSTs vindos de outros sites (defesa contra CSRF) |
| ‹Max-Age› / ‹Expires› | Validade; sem isso o cookie morre ao fechar o navegador |
| ‹Path=/› | Vale para o site todo |

>⏳ É exatamente o ‹session_start()› e o ‹$_SESSION['usuario_id']› do PHP, ou o ‹Session["Usuario"]› do ASP: o servidor guardava os dados e o navegador carregava só o ‹PHPSESSID›. O conceito não mudou; mudaram os detalhes de segurança (HttpOnly, SameSite) e o lugar onde a sessão mora (banco ou Redis, porque hoje há vários servidores).

## JWT (token assinado)

Um **JWT** é um JSON assinado pelo servidor: ‹cabeçalho.payload.assinatura›, em base64url. O servidor não precisa guardar nada: confere a assinatura e confia no conteúdo.

~~~live js | um JWT é legível por qualquer um
const b64url = (s) => btoa(s).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
const token =
  b64url(JSON.stringify({ alg: "HS256", typ: "JWT" })) + "." +
  b64url(JSON.stringify({ sub: "42", nome: "Ana", admin: false, exp: 1798761600 })) +
  ".assinatura-que-o-servidor-confere";
console.log(token);

const [cab, carga] = token.split(".");
const ler = (s) => JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/")));
console.log("cabeçalho:", ler(cab));
console.log("payload:", ler(carga));
console.log("expira em:", new Date(ler(carga).exp * 1000).toISOString());
~~~

>! JWT é **assinado, não criptografado**: qualquer pessoa lê o payload. Nunca coloque segredos nele. E como o servidor não guarda nada, **não dá para revogar** um JWT antes de expirar (logout, senha trocada, conta bloqueada) sem montar uma lista de bloqueio, o que traz de volta o estado que se queria evitar.

| | Sessão (cookie com id) | JWT |
|---|---|---|
| Onde fica o estado | No servidor (banco/Redis) | No próprio token |
| Revogar (logout, bloqueio) | Apaga a linha: imediato | Difícil até expirar |
| Escala | Uma consulta por requisição (barata com índice/Redis) | Sem consulta |
| Bom para | Sites e apps web (a maioria) | APIs entre serviços, apps mobile, tokens de curta duração |

>💡 Para uma aplicação web, prefira **sessão em cookie HttpOnly**. Se usar JWT, guarde-o também num cookie HttpOnly, nunca no ‹localStorage› (qualquer XSS lê o ‹localStorage›).

## Senhas: nunca guarde, só o hash

Guarde um **hash lento com sal** da senha, feito com **Argon2id** (recomendação da OWASP) ou **bcrypt**. Algoritmos rápidos como MD5 e SHA-256 não servem: uma placa de vídeo testa bilhões por segundo.

~~~ts | hash e verificação com argon2 (Node)
import argon2 from "argon2";

const hash = await argon2.hash(senha);          // "$argon2id$v=19$m=65536,t=3,p=4$..."
const ok = await argon2.verify(hash, tentativa); // true ou false
~~~

O sal e os parâmetros ficam dentro da própria string do hash. Junte a isso: limite de tentativas de login, mensagem genérica ("e-mail ou senha inválidos"), e de preferência **2FA** ou **passkeys** (login com a biometria do aparelho, sem senha).

## OAuth: "Entrar com Google"

Com OAuth 2.0 / OpenID Connect, você não guarda senha nenhuma. O usuário é mandado ao Google, faz login lá e volta ao seu site com um **código**; o seu servidor troca o código (junto com um segredo, ou com PKCE) por tokens e descobre o e-mail e o id da pessoa. Daí em diante, você cria a **sua** sessão normalmente.

## Não escreva isso do zero

Bibliotecas maduras cuidam de cookies, CSRF, OAuth, verificação de e-mail e 2FA:

~~~ts | Better Auth (lib/auth.ts)
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  database: pool,                            // seu Postgres (ou adaptador Drizzle/Prisma)
  emailAndPassword: { enabled: true },
  socialProviders: {
    github: { clientId: process.env.GITHUB_CLIENT_ID!, clientSecret: process.env.GITHUB_CLIENT_SECRET! },
  },
});
~~~

~~~ts | Auth.js (auth.ts)
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { handlers, auth, signIn, signOut } = NextAuth({ providers: [GitHub] });
// app/api/auth/[...nextauth]/route.ts:  export const { GET, POST } = handlers;
~~~

**Auth.js** (ex-NextAuth) é o veterano do ecossistema Next; **Better Auth** é mais recente, completo em recursos (organizações, 2FA, passkeys) e guarda tudo no seu banco. Serviços como Clerk e Supabase Auth são alternativas gerenciadas. Seja qual for, **a autorização continua sendo sua**: em cada página, action e route handler, confira a sessão e se aquele usuário pode acessar aquele dado.
`,
  lab: {
    tipo: "js",
    enun: R`Implemente as peças de uma sessão com cookie. Já existem ‹sessoes› (um ‹Map› de id → ‹{ usuarioId, expira }›), ‹gerarId()› e ‹criarSessao(usuarioId, agora)›.

1. ‹cookieDeSessao(id)›: devolve o texto do cabeçalho ‹Set-Cookie›, começando com ‹sessao=<id>› e com os atributos ‹HttpOnly›, ‹Secure›, ‹SameSite=Lax›, ‹Path=/› e ‹Max-Age=604800›, separados por ‹"; "›.
2. ‹lerCookie(cabecalho, nome)›: recebe um cabeçalho ‹Cookie› como ‹"tema=escuro; sessao=abc; lang=pt"› e devolve o valor do cookie ‹nome›, ou ‹null› se não existir.
3. ‹usuarioDaRequisicao(cabecalho, agora = Date.now())›: lê o cookie ‹sessao›, procura em ‹sessoes› e devolve o ‹usuarioId›; devolve ‹null› se não houver cookie, se a sessão não existir ou se ‹expira› for menor que ‹agora›.`,
    arquivos: { js: R`const sessoes = new Map();
const SETE_DIAS = 7 * 24 * 60 * 60 * 1000;

function gerarId() {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}

function criarSessao(usuarioId, agora = Date.now()) {
  const id = gerarId();
  sessoes.set(id, { usuarioId, expira: agora + SETE_DIAS });
  return id;
}

function cookieDeSessao(id) {
  // TODO: acrescente os atributos de segurança
  return "sessao=" + id;
}

function lerCookie(cabecalho, nome) {
  // TODO: separe por ";" e procure "nome=valor"
  return null;
}

function usuarioDaRequisicao(cabecalho, agora = Date.now()) {
  // TODO: lerCookie + sessoes.get + conferir expiração
  return null;
}

const id = criarSessao(42);
console.log(cookieDeSessao(id));
console.log(usuarioDaRequisicao("tema=escuro; sessao=" + id));` },
    sol: { js: R`const sessoes = new Map();
const SETE_DIAS = 7 * 24 * 60 * 60 * 1000;

function gerarId() {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}

function criarSessao(usuarioId, agora = Date.now()) {
  const id = gerarId();
  sessoes.set(id, { usuarioId, expira: agora + SETE_DIAS });
  return id;
}

function cookieDeSessao(id) {
  return ["sessao=" + id, "HttpOnly", "Secure", "SameSite=Lax", "Path=/", "Max-Age=604800"].join("; ");
}

function lerCookie(cabecalho, nome) {
  for (const parte of (cabecalho || "").split(";")) {
    const [chave, ...resto] = parte.trim().split("=");
    if (chave === nome) return resto.join("=");
  }
  return null;
}

function usuarioDaRequisicao(cabecalho, agora = Date.now()) {
  const id = lerCookie(cabecalho, "sessao");
  if (!id) return null;
  const s = sessoes.get(id);
  if (!s || s.expira < agora) return null;
  return s.usuarioId;
}

const id = criarSessao(42);
console.log(cookieDeSessao(id));
console.log(usuarioDaRequisicao("tema=escuro; sessao=" + id));` },
    dica: R`Para ler: ‹cabecalho.split(";")›, depois ‹trim()› em cada parte e ‹split("=")›. Para a expiração: ‹if (!s || s.expira < agora) return null›.`,
    testes: [
      { d: "cookie com os atributos de segurança", f: R`const c = cookieDeSessao("abc"); if (!c.startsWith("sessao=abc")) return "Deveria começar com sessao=abc"; const falta = ["HttpOnly", "Secure", "SameSite=Lax", "Path=/", "Max-Age=604800"].filter(a => !c.toLowerCase().includes(a.toLowerCase())); return !falta.length || "Faltam: " + falta.join(", ")` },
      { d: "lerCookie acha o valor certo", f: R`const a = lerCookie("tema=escuro; sessao=xyz; lang=pt", "sessao"); const b = lerCookie("tema=escuro", "sessao"); return (a === "xyz" && b === null) || "lerCookie devolveu " + JSON.stringify(a) + " e " + JSON.stringify(b) + " (esperava 'xyz' e null)"` },
      { d: "sessão válida devolve o usuário", f: R`const id = criarSessao(7); const u = usuarioDaRequisicao("tema=escuro; sessao=" + id + "; lang=pt"); return u === 7 || "Esperava 7, veio " + JSON.stringify(u)` },
      { d: "sem cookie, id falso ou expirada devolve null", f: R`const velho = criarSessao(9, Date.now() - 8 * 24 * 60 * 60 * 1000); const a = usuarioDaRequisicao("sessao=" + velho); const b = usuarioDaRequisicao("sessao=inventado"); const c = usuarioDaRequisicao(""); return (a === null && b === null && c === null) || "Esperava null nos três casos; vieram " + JSON.stringify([a, b, c])` },
    ],
  },
  quiz: [
    { p: "Por que o cookie de sessão deve ter HttpOnly?", o: ["Para funcionar só em HTTP, não em HTTPS", "Para que o JavaScript da página não consiga lê-lo, e um XSS não roube a sessão", "Para o cookie durar mais", "Para o cookie ser enviado também para outros domínios"], c: 1, exp: "Com HttpOnly o cookie só viaja nas requisições; ‹document.cookie› não o enxerga." },
    { p: "Um usuário teve a conta invadida e você quer derrubar todos os acessos dele agora. Qual modelo facilita?", o: ["JWT de 30 dias sem lista de bloqueio", "Com JWT basta trocar a senha: os tokens antigos expiram na hora", "JWT guardado no localStorage", "Sessão no servidor: basta apagar as sessões dele"], c: 3, exp: "Com sessões guardadas no servidor a revogação é imediata. Um JWT continua válido até expirar." },
    { p: "Como guardar senhas?", o: ["Criptografadas com AES, para poder recuperar", "Hash SHA-256", "Hash lento com sal: Argon2id ou bcrypt", "Em texto puro numa tabela só acessível pelo administrador"], c: 2, exp: "Senha não deve ser recuperável. Hashes lentos e com sal tornam ataques de força bruta caros; SHA-256 é rápido demais." },
  ],
  pc: [
    "No seu projeto Next, siga o guia de instalação do Better Auth (ou do Auth.js) com login por e-mail e senha e por GitHub.",
    "Crie um OAuth App no GitHub (Settings → Developer settings) com a URL de callback local e coloque ‹GITHUB_CLIENT_ID› e ‹GITHUB_CLIENT_SECRET› no ‹.env.local›.",
    "Proteja a página ‹/painel›: leia a sessão no Server Component e chame ‹redirect(\"/login\")› se não houver. Confira também nas Server Actions.",
    "Abra o DevTools → Aplicativo → Cookies e confira os atributos do cookie de sessão criado.",
  ],
  links: [
    { t: "OWASP: Authentication Cheat Sheet", u: "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html" },
    { t: "OWASP: Password Storage Cheat Sheet", u: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html" },
    { t: "OWASP: Session Management Cheat Sheet", u: "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html" },
    { t: "MDN: cookies HTTP", u: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Cookies" },
    { t: "nextjs.org: autenticação", u: "https://nextjs.org/docs/app/guides/authentication" },
    { t: "Better Auth", u: "https://www.better-auth.com/docs" },
    { t: "Auth.js", u: "https://authjs.dev/" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "backend-8",
  t: "Segurança: o OWASP na prática",
  min: 45,
  zona: "auth",
  body: R`
## O mapa dos ataques

O **OWASP** (Open Worldwide Application Security Project) mantém o **Top 10**, a lista dos riscos mais comuns em aplicações web: controle de acesso quebrado, falhas de configuração, injeção, falhas criptográficas, componentes vulneráveis... Esta aula cobre os que você mais vai encontrar num app full stack.

## 1. SQL injection

O clássico: montar SQL concatenando texto do usuário.

~~~js | vulnerável (antes, e ainda hoje em muito código)
const sql = "select id, nome from usuarios where email = '" + email + "'";
// email = ' or '1'='1   →   where email = '' or '1'='1'   → devolve todo mundo
~~~

~~~ts | seguro (hoje): consulta parametrizada
await pool.query("select id, nome from usuarios where email = $1", [email]);
// ou com ORM: db.select().from(usuarios).where(eq(usuarios.email, email))
~~~

Com parâmetros, o texto e o valor viajam **separados** até o Postgres: o valor nunca é interpretado como SQL, não importa quantas aspas tenha. ORMs (Drizzle, Prisma) e os *tagged templates* ‹sql› deles parametrizam automaticamente. O perigo volta quando alguém usa as funções de SQL "cru sem escape" (‹sql.raw›, ‹$queryRawUnsafe›) com entrada do usuário.

>⏳ Lembra do ‹mysql_real_escape_string()› e do ‹addslashes()›? Eram tentativas de "limpar" a string, e várias vezes falharam (codificações, esquecimento). A solução certa, já existente na época, sempre foi o prepared statement. No lab você vai fazer isso no próprio Postgres com ‹PREPARE›.

>💡 Defesa em profundidade, velha conhecida de quem administra banco: o usuário do banco que a aplicação usa **não** deve ser dono das tabelas nem superusuário. Dê só ‹select/insert/update/delete› no que ela precisa, e deixe as migrations com outro usuário.

## 2. XSS (Cross-Site Scripting)

O atacante consegue que o **seu** site execute o JavaScript **dele** no navegador de outra pessoa (por exemplo, num comentário). Aí ele lê dados da página, faz ações como a vítima, rouba tokens do ‹localStorage›.

~~~live web | innerHTML × textContent
<p>Comentário enviado por um "usuário":</p>
<div id="perigoso"></div>
<div id="seguro"></div>
<script>
  const comentario = 'Adorei! <img src="x" onerror="console.log(\'script do atacante rodou!\')">';
  document.getElementById("perigoso").innerHTML = comentario;   // interpreta como HTML
  document.getElementById("seguro").textContent = comentario;   // só texto
</script>
~~~

Veja o console: o ‹innerHTML› executou o código. O ‹textContent› mostrou o texto como texto. **O React faz o papel do textContent por padrão**: tudo em ‹{chaves}› é escapado.

~~~live react | o React escapa sozinho
export default function App() {
  const comentario = '<img src="x" onerror="alert(1)"> Adorei!';
  return (
    <div>
      <p>Seguro (escapado pelo React):</p>
      <blockquote>{comentario}</blockquote>
    </div>
  );
}
~~~

Os buracos que sobram: ‹dangerouslySetInnerHTML› (o nome já avisa; se precisar exibir HTML de usuário, sanitize com DOMPurify), links ‹href={urlDoUsuario}› com ‹javascript:...› (valide que começa com ‹https://›) e bibliotecas que injetam HTML. Como camada extra, um cabeçalho **Content-Security-Policy** diz ao navegador de onde scripts podem vir.

## 3. CSRF (Cross-Site Request Forgery)

Um site malicioso faz o navegador da vítima, **com os cookies dela**, enviar um POST para o seu site (‹<form action="https://banco.com/transferir">› escondido). Defesas: cookies ‹SameSite=Lax› (defina explicitamente: só os navegadores baseados no Chromium aplicam Lax por padrão), não alterar nada em GET e, nas **Server Actions**, o Next compara os cabeçalhos ‹Origin› e ‹Host› e recusa chamadas de outra origem. Bibliotecas de autenticação acrescentam tokens anti-CSRF onde precisa.

## 4. CORS não é proteção do servidor

O navegador, por padrão, impede que o JavaScript de ‹site-a.com› **leia** respostas de ‹api.site-b.com› (a política de mesma origem). **CORS** é o jeito de o servidor liberar: ‹Access-Control-Allow-Origin: https://site-a.com›.

>! CORS protege o **usuário no navegador**, não a sua API. ‹curl›, um script Python ou outro servidor ignoram CORS completamente. Nunca use CORS como autenticação. E evite ‹Access-Control-Allow-Origin: *› em APIs que usam cookies.

## 5. Segredos fora do código

- Senhas, chaves de API e a ‹DATABASE_URL› ficam em **variáveis de ambiente** (‹.env.local› no desenvolvimento, painel do provedor em produção). O ‹.env*› vai no ‹.gitignore›.
- No Next, **só** variáveis com prefixo ‹NEXT_PUBLIC_› chegam ao navegador, e elas **ficam públicas** no JavaScript. ‹NEXT_PUBLIC_STRIPE_SECRET› é um vazamento.
- Vazou no Git? Trocar a chave é obrigatório: apagar o commit não basta, robôs varrem o GitHub em minutos.

>⏳ O ‹config.php› com ‹$senha_banco = "123"› subindo por FTP (e às vezes acessível pela URL) era o retrato da época. Hoje o código é público ou quase, e os segredos vivem fora dele.

## 6. Rate limiting

Sem limite de requisições, um atacante testa milhões de senhas, dispara seu envio de e-mails ou derruba a API. Limite por IP e por usuário, principalmente em login, cadastro, "esqueci a senha" e rotas caras. A ideia mais usada é o **balde de fichas**:

~~~live js | balde de fichas (token bucket)
function criarLimitador(capacidade, porSegundo) {
  const baldes = new Map();
  return function permitir(chave, agora) {
    const b = baldes.get(chave) || { fichas: capacidade, t: agora };
    b.fichas = Math.min(capacidade, b.fichas + ((agora - b.t) / 1000) * porSegundo);
    b.t = agora;
    const ok = b.fichas >= 1;
    if (ok) b.fichas -= 1;
    baldes.set(chave, b);
    return ok;
  };
}
const permitir = criarLimitador(5, 1); // rajada de 5, depois 1 por segundo
const r = [];
for (let i = 0; i < 8; i++) r.push(permitir("ip:1.2.3.4", 0) ? 200 : 429);
console.log("8 tentativas no mesmo instante:", r.join(" "));
console.log("2 segundos depois:", permitir("ip:1.2.3.4", 2000) ? 200 : 429);
~~~

Em produção o contador fica num lugar compartilhado entre servidores (Redis, Upstash) ou no próprio proxy/CDN (Vercel Firewall, Cloudflare).

## Checklist

- [ ] Consultas sempre parametrizadas (ORM ou ‹$1›).
- [ ] Toda entrada validada com Zod no servidor.
- [ ] Autorização conferida em cada página, action e route handler.
- [ ] Cookies ‹HttpOnly›, ‹Secure›, ‹SameSite›.
- [ ] Nada de ‹dangerouslySetInnerHTML› com conteúdo de usuário sem sanitizar.
- [ ] Segredos em variáveis de ambiente, nunca com ‹NEXT_PUBLIC_›.
- [ ] Rate limiting em login e rotas sensíveis.
- [ ] Dependências atualizadas (‹pnpm audit›, Dependabot/Renovate).
`,
  lab: {
    tipo: "sql",
    setup: R`create table usuarios (id int primary key, email text not null unique, nome text not null, admin boolean not null default false);
insert into usuarios values (1, 'ana@exemplo.com', 'Ana', false), (2, 'bruno@exemplo.com', 'Bruno', false), (3, 'root@exemplo.com', 'Administrador', true);`,
    enun: R`Tabela: ‹usuarios(id, email, nome, admin)› com 3 usuários.

A aplicação monta a consulta concatenando o e-mail digitado. Um atacante digitou ‹' or '1'='1› e a consulta resultante (já no editor) devolve **todos** os usuários.

Conserte usando uma consulta **parametrizada** direto no Postgres:
1. Crie o comando preparado ‹busca› com um parâmetro ‹text›: ‹prepare busca(text) as select id, nome from usuarios where email = $1;›
2. Execute com a entrada do atacante, como **valor**: ‹execute busca(''' or ''1''=''1');› (em SQL, cada aspa dentro de uma string é escrita dobrada). Deve devolver **0 linhas**.
3. Execute com um e-mail legítimo: ‹execute busca('ana@exemplo.com');› como **última** instrução. Deve devolver só a Ana.`,
    arquivos: { sql: R`-- o que a aplicação vulnerável gerou com a entrada do atacante:
select id, nome from usuarios where email = '' or '1'='1';

-- TODO: prepare busca(text) as ... where email = $1;
-- TODO: execute busca(...) com a entrada do atacante
-- TODO: execute busca('ana@exemplo.com');` },
    sol: { sql: R`prepare busca(text) as
  select id, nome from usuarios where email = $1;

-- a entrada do atacante vira só um valor (um e-mail esquisito que não existe)
execute busca(''' or ''1''=''1');

execute busca('ana@exemplo.com');` },
    dica: R`Apague o ‹select› vulnerável. No ‹prepare›, o ‹$1› é o lugar do valor. O literal ‹''' or ''1''=''1'› representa exatamente o texto ‹' or '1'='1› que o atacante digitou; o Postgres vai procurar um e-mail com esse texto (e não vai achar).`,
    testes: [
      { d: "o comando preparado busca existe", f: R`const r = await t.db.query("select name from pg_prepared_statements"); return r.rows.some(x => x.name === "busca") || "Não encontrei o prepared statement busca (use prepare busca(text) as ...)."` },
      { d: "nenhum resultado devolve todos os usuários", f: R`const vis = t.results.filter(r => r.fields && r.fields.length); if (!vis.length) return "Nenhuma consulta devolveu linhas"; return vis.every(r => r.rows.length < 3) || "Alguma consulta ainda devolve todos os usuários (a injeção funcionou)."` },
      { d: "a entrada do atacante devolve 0 linhas", f: R`const vis = t.results.filter(r => r.fields && r.fields.length); return (vis.length >= 2 && vis[0].rows.length === 0) || "O primeiro execute (com a entrada do atacante) deveria devolver 0 linhas."` },
      { d: "o e-mail legítimo devolve só a Ana", f: R`const r = t.results.at(-1); return (r && r.rows.length === 1 && r.rows[0].nome === "Ana") || "A última instrução deveria devolver só a Ana."` },
    ],
  },
  quiz: [
    { p: "Por que a consulta parametrizada (where email = $1) impede SQL injection?", o: ["Porque remove as aspas do texto", "Porque o Postgres bloqueia a palavra OR", "Porque o comando e o valor são enviados separados: o valor nunca é interpretado como SQL", "Porque o driver adiciona LIMIT 1 em todas as consultas"], c: 2, exp: "No protocolo de prepared statements o banco recebe a estrutura da consulta primeiro e os valores depois, como dados. Não há como o valor virar código." },
    { p: "Seu componente React exibe {comentario.texto}, com texto vindo de usuários. Há risco de XSS ali?", o: ["Sim, sempre", "Não nesse ponto: o React escapa o conteúdo das chaves. O risco aparece com dangerouslySetInnerHTML ou href com javascript:", "Só no Safari", "Sim, a não ser que o texto passe por encodeURIComponent"], c: 1, exp: "O React trata o conteúdo das chaves como texto. Os buracos estão nas saídas explícitas de HTML e em URLs não validadas." },
    { p: "Você configurou CORS permitindo só https://meusite.com. Isso impede que um script em Python chame sua API?", o: ["Sim", "Só se a API usar HTTPS", "Não: CORS é aplicado pelo navegador; outros clientes o ignoram. Proteja a API com autenticação e rate limiting", "Sim, desde que o servidor também responda com o cabeçalho Access-Control-Allow-Origin"], c: 2, exp: "CORS controla o que o JavaScript de outras origens pode ler no navegador. Não é autenticação nem firewall." },
  ],
  pc: [
    "Rode ‹pnpm audit› no seu projeto e leia o relatório. Ative o Dependabot ou o Renovate no repositório do GitHub.",
    "Confira o ‹.gitignore›: ‹.env*› precisa estar lá. Procure no código qualquer ‹NEXT_PUBLIC_› que guarde algo secreto.",
    "Crie no Postgres um usuário só para a aplicação, com ‹grant select, insert, update, delete› nas tabelas necessárias, e use-o na ‹DATABASE_URL›.",
    "Adicione um ‹Content-Security-Policy› seguindo o guia de CSP da documentação do Next e veja o que o navegador bloqueia no console.",
  ],
  links: [
    { t: "OWASP Top 10", u: "https://owasp.org/www-project-top-ten/" },
    { t: "OWASP: SQL Injection Prevention Cheat Sheet", u: "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html" },
    { t: "OWASP: XSS Prevention Cheat Sheet", u: "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html" },
    { t: "OWASP: CSRF Prevention Cheat Sheet", u: "https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html" },
    { t: "postgresql.org: PREPARE", u: "https://www.postgresql.org/docs/current/sql-prepare.html" },
    { t: "MDN: CORS", u: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP/CORS" },
    { t: "nextjs.org: segurança e Server Actions", u: "https://nextjs.org/blog/security-nextjs-server-components-actions" },
    { t: "nextjs.org: variáveis de ambiente", u: "https://nextjs.org/docs/app/guides/environment-variables" },
  ],
},

  ]
});
}
