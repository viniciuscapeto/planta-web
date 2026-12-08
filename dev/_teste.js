{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];
M.push({
id: "teste", t: "Teste do motor", zona: "html", fase: 0, resumo: "x",
aulas: [
{ id: "t-web", t: "web", min: 5,
body: R`
## Título
Texto com ‹código›, **negrito** e [link](https://developer.mozilla.org).

~~~live web | exemplo
<button id="b">clique</button>
<script>document.getElementById("b").onclick=()=>console.log("oi")</script>
~~~

| A | B |
|---|---|
| 1 | 2 |
`,
lab: { tipo: "web", enun: R`Crie um ‹h1› com o texto Olá.`,
  arquivos: { html: R`<!-- escreva aqui -->`, css: R`h1{color:tomato}`, js: R`` },
  sol: { html: R`<h1>Olá</h1>`, css: R`h1{color:tomato}`, js: R`` },
  testes: [{ d: "existe um h1", f: R`return !!t.$("h1") || "Não achei o h1"` }, { d: "texto Olá", f: R`return t.text("h1")==="Olá"` }] } },
{ id: "t-react", t: "react", min: 5,
body: R`
~~~live react
import { useState } from "react";
export default function App() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Cliques: {n}</button>;
}
~~~
`,
lab: { tipo: "react", enun: R`Contador`,
  arquivos: { jsx: R`export default function App() {
  return <button>Cliques: 0</button>;
}` },
  sol: { jsx: R`import { useState } from "react";
export default function App() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Cliques: {n}</button>;
}` },
  testes: [{ d: "começa em 0", f: R`return t.text("button")==="Cliques: 0"` }, { d: "soma ao clicar", f: R`await t.click("button"); await t.click("button"); return t.text("button")==="Cliques: 2" || "Depois de 2 cliques: "+t.text("button")` }] } },
{ id: "t-js", t: "js", min: 5, body: R`~~~live js
const xs=[1,2,3]; console.log(xs.map(x=>x*2), {a:1});
~~~`,
lab: { tipo: "js", enun: R`função dobro`, arquivos: { js: R`function dobro(x) {
}` }, sol: { js: R`function dobro(x) { return x * 2 }
console.log(dobro(4))` },
  testes: [{ d: "dobro(4) é 8", f: R`return dobro(4)===8` }, { d: "loga", f: R`return t.has("8")` }] } },
{ id: "t-ts", t: "ts", min: 5, body: R`~~~live ts
type P = { nome: string };
const p: P = { nome: "Ana" };
console.log(p.nome);
~~~`,
lab: { tipo: "ts", enun: R`soma tipada`, arquivos: { ts: R`function soma(a, b) {
  return 0;
}` }, sol: { ts: R`function soma(a: number, b: number): number {
  return a + b;
}` },
  tipos: [
    { d: "soma('a', 1) é erro de tipo", codigo: R`soma("a", 1);`, espera: "erro", erroTS: 2345 },
    { d: "soma(1, 2) é number", codigo: R`const n: number = soma(1, 2);`, espera: "ok" },
    { d: "sem any escrito à mão", semAny: true }
  ],
  testes: [{ d: "soma(2,3)", f: R`return soma(2,3)===5` }] } },
{ id: "t-sql", t: "sql", min: 5, body: R`~~~live sql
select 1 + 1 as dois;
~~~`,
lab: { tipo: "sql", enun: R`selecione tudo`, setup: R`create table t(id int, nome text); insert into t values (1,'a'),(2,'b');`,
  arquivos: { sql: R`-- escreva a consulta` }, sol: { sql: R`select * from t order by id;` },
  testes: [{ d: "2 linhas", f: R`const r=t.results.at(-1); return r && r.rows.length===2 || "Esperava 2 linhas"` }, { d: "db funciona", f: R`const r=await t.db.query("select count(*)::int n from t"); return r.rows[0].n===2` }] } },
]});
}
