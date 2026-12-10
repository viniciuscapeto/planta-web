{
const R = String.raw;
const M = window.MODULOS = window.MODULOS || [];

/* Mini Vitest para os laboratórios: describe/it/test/expect/vi/beforeEach.
   Escrito como função de verdade e convertido em texto (vira o "setup" dos labs). */
function MINI_VITEST() {
  const fila = [], prefixo = [];
  /* ganchos por describe, como no Vitest: o beforeEach de um describe só vale para os testes de dentro dele */
  let resultados = [], silencioso = false, rodando = null, raiz = { antes: [], depois: [], pai: null }, atual = raiz;
  class Falha extends Error {}
  const fmt = v => {
    try {
      if (typeof v === "function") return v._mock ? "mock" : "função";
      if (v instanceof Error) return "Error(" + JSON.stringify(v.message) + ")";
      if (v === undefined) return "undefined";
      return JSON.stringify(v);
    } catch (_) { return String(v); }
  };
  /* igualdade profunda como a do Vitest (dev/vitest-real/bateria.mjs compara caso a caso): toEqual ignora
     propriedades undefined e a classe; toStrictEqual (estrito) não ignora. Datas, regex, Map e Set pelo conteúdo. */
  const tipo = o => Object.prototype.toString.call(o);
  const igual = (a, b, estrito) => {
    if (Object.is(a, b)) return true;
    if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
    if (tipo(a) !== tipo(b)) return false;
    if (estrito && Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
    if (a instanceof Date) return Object.is(a.getTime(), b.getTime());
    if (a instanceof RegExp) return a.source === b.source && a.flags === b.flags;
    if (a instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && igual(v, b.get(k), estrito));
    if (a instanceof Set) return a.size === b.size && [...a].every(v => b.has(v) || [...b].some(w => igual(v, w, estrito)));
    if (Array.isArray(a) && a.length !== b.length) return false;
    const chaves = o => Object.keys(o).filter(k => estrito || o[k] !== undefined);
    const ka = chaves(a), kb = chaves(b);
    return ka.length === kb.length && ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && igual(a[k], b[k], estrito));
  };
  const casaErro = (erro, e) => {
    if (e == null) return true;
    const msg = erro && erro.message != null ? erro.message : String(erro);
    if (typeof e === "string") return msg.includes(e);
    if (e instanceof RegExp) return e.test(msg);
    if (typeof e === "function") return erro instanceof e;
    /* um objeto Error: o lançado tem de ser igual (mesmo nome, como TypeError, e mesma mensagem inteira) */
    if (e instanceof Error) return !!erro && erro.name === e.name && erro.message === e.message;
    return true;
  };
  const numero = (v, quem) => { if (typeof v !== "number" && typeof v !== "bigint") throw new Falha(quem + " precisa ser um número, recebeu " + fmt(v)); };
  const exigeMock = v => { if (!v || !v._mock) throw new Falha("o valor passado para expect não é um mock: crie com vi.fn()"); };
  function matchers(valor, neg) {
    const ok = (cond, msg, msgNeg) => { if (neg ? cond : !cond) throw new Falha(neg ? msgNeg : msg); };
    return {
      toBe: e => ok(Object.is(valor, e), "esperava " + fmt(e) + ", recebeu " + fmt(valor), "esperava algo diferente de " + fmt(e)),
      toEqual: e => ok(igual(valor, e), "esperava " + fmt(e) + ", recebeu " + fmt(valor), "esperava algo diferente de " + fmt(e)),
      toStrictEqual: e => ok(igual(valor, e, true), "esperava " + fmt(e) + ", recebeu " + fmt(valor) + " (toStrictEqual também compara a classe e as propriedades undefined)", "esperava algo diferente de " + fmt(e)),
      toBeTruthy: () => ok(!!valor, "esperava um valor verdadeiro, recebeu " + fmt(valor), "esperava um valor falso, recebeu " + fmt(valor)),
      toBeFalsy: () => ok(!valor, "esperava um valor falso, recebeu " + fmt(valor), "esperava um valor verdadeiro, recebeu " + fmt(valor)),
      toBeNull: () => ok(valor === null, "esperava null, recebeu " + fmt(valor), "esperava algo diferente de null"),
      toBeUndefined: () => ok(valor === undefined, "esperava undefined, recebeu " + fmt(valor), "esperava algo definido"),
      toBeDefined: () => ok(valor !== undefined, "esperava algo definido, recebeu undefined", "esperava undefined"),
      /* texto: contém o pedaço; array: tem o item com === (um objeto igual noutra referência não conta) */
      toContain: e => {
        if (valor == null || (typeof valor !== "string" && typeof valor[Symbol.iterator] !== "function")) throw new Falha("toContain precisa de um texto ou array, recebeu " + fmt(valor));
        ok(typeof valor === "string" ? valor.includes(e) : Array.from(valor).indexOf(e) !== -1, fmt(valor) + " não contém " + fmt(e) + (typeof e === "object" && e ? " (com objetos, use toContainEqual no Vitest)" : ""), fmt(valor) + " contém " + fmt(e));
      },
      toHaveLength: n => ok(valor != null && valor.length === n, "esperava tamanho " + n + ", recebeu " + (valor && valor.length), "esperava tamanho diferente de " + n),
      toBeGreaterThan: n => { numero(valor, "o valor"); numero(n, "o esperado"); ok(valor > n, "esperava " + fmt(valor) + " > " + n, "esperava " + fmt(valor) + " <= " + n); },
      toBeGreaterThanOrEqual: n => { numero(valor, "o valor"); numero(n, "o esperado"); ok(valor >= n, "esperava " + fmt(valor) + " >= " + n, "esperava " + fmt(valor) + " < " + n); },
      toBeLessThan: n => { numero(valor, "o valor"); numero(n, "o esperado"); ok(valor < n, "esperava " + fmt(valor) + " < " + n, "esperava " + fmt(valor) + " >= " + n); },
      toBeLessThanOrEqual: n => { numero(valor, "o valor"); numero(n, "o esperado"); ok(valor <= n, "esperava " + fmt(valor) + " <= " + n, "esperava " + fmt(valor) + " > " + n); },
      toMatch: re => {
        if (typeof valor !== "string") throw new Falha("toMatch precisa de um texto, recebeu " + fmt(valor));
        ok(typeof re === "string" ? valor.includes(re) : re.test(valor), fmt(valor) + " não casa com " + re, fmt(valor) + " casa com " + re);
      },
      toThrow: e => {
        if (typeof valor !== "function") throw new Falha("toThrow precisa receber uma função: expect(() => f(x)).toThrow()");
        let erro = null;
        try { valor(); } catch (x) { erro = x || new Error("erro"); }
        ok(erro !== null && casaErro(erro, e),
          erro === null ? "esperava que lançasse um erro, mas não lançou" : "lançou " + fmt(erro) + ", esperava " + fmt(e),
          "esperava que NÃO lançasse erro, mas lançou " + fmt(erro));
      },
      toHaveBeenCalled: () => { exigeMock(valor); ok(valor.mock.calls.length > 0, "esperava que o mock fosse chamado, mas não foi", "esperava que o mock NÃO fosse chamado"); },
      toHaveBeenCalledTimes: n => { exigeMock(valor); ok(valor.mock.calls.length === n, "esperava " + n + " chamada(s), houve " + valor.mock.calls.length, "esperava número de chamadas diferente de " + n); },
      toHaveBeenCalledWith: (...args) => { exigeMock(valor); ok(valor.mock.calls.some(c => igual(c, args)), "nenhuma chamada com " + fmt(args) + "; chamadas: " + fmt(valor.mock.calls), "houve chamada com " + fmt(args)); },
    };
  }
  window.expect = valor => {
    const m = matchers(valor, false);
    m.not = matchers(valor, true);
    m.rejects = {
      toThrow: async e => {
        let erro = null;
        try { await valor; } catch (x) { erro = x || new Error("erro"); }
        if (erro === null) throw new Falha("esperava que a promise fosse rejeitada, mas ela resolveu");
        if (!casaErro(erro, e)) throw new Falha("rejeitou com " + fmt(erro) + ", esperava " + fmt(e));
      },
    };
    m.resolves = new Proxy({}, { get: (_, nome) => async (...a) => matchers(await valor, false)[nome](...a) });
    return m;
  };
  const registra = (nome, ok, erro) => {
    resultados.push({ nome, ok, erro });
    if (!silencioso) console.log((ok ? "✓ " : "✗ ") + nome + (ok ? "" : "  →  " + erro));
  };
  async function rodar() {
    while (fila.length) {
      const c = fila.shift();
      const cadeia = [];
      for (let s = c.escopo; s; s = s.pai) cadeia.unshift(s);
      let erro = null;
      try {
        for (const s of cadeia) for (const f of s.antes) await f();
        await c.fn();
      } catch (e) { erro = e; }
      /* o afterEach roda mesmo quando o teste falha (de dentro para fora) */
      for (const s of cadeia.slice().reverse()) for (const f of s.depois) { try { await f(); } catch (e) { erro = erro || e; } }
      if (!erro) registra(c.nome, true);
      else registra(c.nome, false, erro instanceof Falha ? erro.message : (erro && erro.name ? erro.name + ": " + erro.message : String(erro)));
    }
    rodando = null;
    if (!silencioso) {
      const p = resultados.filter(r => r.ok).length;
      console.log("Resumo: " + p + " passou/passaram, " + (resultados.length - p) + " falhou/falharam");
    }
  }
  window.describe = (n, fn) => {
    prefixo.push(n); const fora = atual; atual = { antes: [], depois: [], pai: fora };
    try { fn(); } finally { prefixo.pop(); atual = fora; }
  };
  window.it = window.test = (n, fn) => {
    fila.push({ nome: prefixo.concat([n]).join(" › "), fn, escopo: atual });
    if (!rodando) rodando = new Promise(r => setTimeout(r, 0)).then(rodar);
  };
  window.beforeEach = fn => { atual.antes.push(fn); };
  window.afterEach = fn => { atual.depois.push(fn); };
  window.vi = {
    fn: impl => {
      /* mock.results guarda { type, value }, como no Vitest: type "return" ou "throw" */
      const f = function (...a) {
        f.mock.calls.push(a);
        let r;
        try { r = f._impl ? f._impl.apply(this, a) : undefined; } catch (e) { f.mock.results.push({ type: "throw", value: e }); throw e; }
        f.mock.results.push({ type: "return", value: r });
        return r;
      };
      f._mock = true;
      f._impl = impl;
      f.mock = { calls: [], results: [] };
      f.mockImplementation = i => { f._impl = i; return f; };
      f.mockReturnValue = v => { f._impl = () => v; return f; };
      f.mockResolvedValue = v => { f._impl = () => Promise.resolve(v); return f; };
      f.mockRejectedValue = v => { f._impl = () => Promise.reject(v); return f; };
      f.mockClear = () => { f.mock.calls = []; f.mock.results = []; return f; };
      return f;
    },
    spyOn: (obj, k) => {
      const orig = obj[k];
      const f = window.vi.fn((...a) => orig.apply(obj, a));
      f.mockRestore = () => { obj[k] = orig; };
      obj[k] = f;
      return f;
    },
  };
  window.__esperar = async () => {
    await new Promise(r => setTimeout(r, 0));
    while (rodando) await rodando;
    return resultados;
  };
  /* roda o código de testes do aluno de novo, trocando funções globais (ex.: por versões com bug) */
  window.__reexecutar = async (codigo, troca) => {
    await window.__esperar();
    const guardados = {};
    for (const k in troca) { guardados[k] = window[k]; window[k] = troca[k]; }
    const salvo = { resultados, raiz };
    resultados = []; raiz = atual = { antes: [], depois: [], pai: null }; silencioso = true; fila.length = 0;
    try { new Function(codigo)(); } catch (e) { resultados.push({ nome: "(código)", ok: false, erro: String(e) }); }
    await window.__esperar();
    const r = resultados;
    resultados = salvo.resultados; raiz = atual = salvo.raiz; silencioso = false;
    for (const k in troca) window[k] = guardados[k];
    return r;
  };
}
const RUNNER = "(" + MINI_VITEST.toString() + ")();\n";

/* Mini Testing Library: consultas por papel e por rótulo, como o usuário enxerga a tela */
function MINI_TL() {
  /* como a Testing Library (dev/vitest-real/bateria.mjs compara cada consulta e cada papel com a de verdade) */
  const limpa = s => String(s || "").replace(/\s+/g, " ").trim();
  /* escondido para quem usa leitor de tela: hidden, aria-hidden, display: none ou visibility: hidden (nele ou acima) */
  const escondido = el => {
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      if (e.hidden || e.getAttribute("aria-hidden") === "true") return true;
      const s = getComputedStyle(e);
      if (s.display === "none" || s.visibility === "hidden") return true;
    }
    return false;
  };
  /* o papel: o role escrito no elemento ganha do papel que a tag já tem */
  const papelDe = el => {
    const r = (el.getAttribute("role") || "").trim().split(/\s+/)[0];
    if (r) return r;
    const t = el.tagName, tipo = (el.getAttribute("type") || "text").toLowerCase();
    if (t === "BUTTON") return "button";
    if (t === "A" || t === "AREA") return el.hasAttribute("href") ? "link" : null;
    if (/^H[1-6]$/.test(t)) return "heading";
    if (t === "UL" || t === "OL" || t === "MENU") return "list";
    if (t === "LI") return "listitem";
    if (t === "TEXTAREA") return "textbox";
    if (t === "SELECT") return el.multiple || el.size > 1 ? "listbox" : "combobox";
    if (t === "IMG") return el.getAttribute("alt") === "" ? "presentation" : "img";
    if (t === "INPUT") return { button: "button", submit: "button", reset: "button", image: "button", checkbox: "checkbox", radio: "radio",
      search: "searchbox", number: "spinbutton", range: "slider", email: "textbox", tel: "textbox", url: "textbox", text: "textbox" }[tipo] || null;
    return null;
  };
  /* papéis cujo nome vem do texto de dentro (o de um li ou de um textbox, não) */
  const DO_CONTEUDO = new Set(["button", "link", "heading", "checkbox", "radio", "tab", "menuitem", "option", "cell", "columnheader", "rowheader", "tooltip", "switch", "treeitem"]);
  const textoDe = n => {
    if (n.nodeType === 3) return n.data;
    if (n.nodeType !== 1 || escondido(n)) return "";
    if (n.getAttribute("aria-label")) return " " + n.getAttribute("aria-label") + " ";
    if (n.tagName === "IMG") return " " + (n.getAttribute("alt") || "") + " ";
    return [...n.childNodes].map(textoDe).join("");
  };
  const nomeAcessivel = el => {
    const lb = el.getAttribute("aria-labelledby");
    if (lb) return limpa(lb.split(/\s+/).map(id => { const x = document.getElementById(id); return x ? textoDe(x) : ""; }).join(" "));
    if (el.getAttribute("aria-label") && limpa(el.getAttribute("aria-label"))) return limpa(el.getAttribute("aria-label"));
    if (el.labels && el.labels.length) return limpa([...el.labels].map(l => [...l.childNodes].filter(n => n !== el).map(textoDe).join("")).join(" "));
    if (el.tagName === "IMG") return limpa(el.getAttribute("alt"));
    if (el.tagName === "INPUT" && /^(submit|button|reset)$/i.test(el.type)) return limpa(el.value || ({ submit: "Submit", reset: "Reset" })[el.type.toLowerCase()]);
    if (DO_CONTEUDO.has(papelDe(el))) { const t = limpa(textoDe(el)); if (t) return t; }
    return limpa(el.getAttribute("title"));
  };
  /* os papéis que a mini-TL conhece pela tag (os outros só com role escrito no elemento) */
  const PAPEIS = {
    button: "button, input", textbox: "input, textarea", searchbox: "input", spinbutton: "input", combobox: "select",
    list: "ul, ol, menu", listitem: "li", heading: "h1, h2, h3, h4, h5, h6", checkbox: "input", link: "a, area",
  };
  /* texto exato, diferenciando maiúsculas */
  const casa = (txt, alvo) => alvo == null || (alvo instanceof RegExp ? alvo.test(txt) : txt === String(alvo));
  /* queryBy*: nada é null, um é o elemento, mais de um é erro (como na Testing Library) */
  const um = (lista, descr) => {
    if (lista.length > 1) throw new Error("Found multiple elements " + descr + " (achei " + lista.length + ": use queryAllBy...)");
    return lista[0] || null;
  };
  const tl = {
    nomeAcessivel,
    queryAllByRole: (papel, op) => [...document.querySelectorAll((PAPEIS[papel] ? PAPEIS[papel] + ", " : "") + "[role]")]
      .filter(e => papelDe(e) === papel && !escondido(e) && casa(nomeAcessivel(e), (op || {}).name)),
    queryByRole: (papel, op) => um(tl.queryAllByRole(papel, op), "with the role " + JSON.stringify(papel)),
    queryByLabelText: txt => um([...document.querySelectorAll("input, textarea, select")].filter(e => (e.getAttribute("aria-label") || (e.labels && e.labels.length) || e.getAttribute("aria-labelledby")) && casa(nomeAcessivel(e), txt)), "with the label text " + JSON.stringify(String(txt))),
  };
  window.tl = tl;
}
const TL = "(" + MINI_TL.toString() + ")();\n";

/* Mini Playwright: page.goto/getByRole/getByLabel/getByText/locator, fill/click/selectOption e um expect
   que espera sozinho (auto-waiting), como o @playwright/test. Usa o MINI_TL para achar os elementos. */
function MINI_PW() {
  /* esperas com MessageChannel, não setTimeout: num iframe escondido (a aba Console do lab), o Chrome
     atrasa cada setTimeout para cerca de 1 s, e um teste E2E faz dezenas de esperas curtas */
  const tique = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
  const dorme = async ms => { const fim = Date.now() + ms; do { await tique(); } while (Date.now() < fim); };
  window.__dorme = dorme;
  const LIMITE = 1500;
  const esperar = async cond => { const fim = Date.now() + LIMITE; for (;;) { const r = cond(); if (r) return r; if (Date.now() > fim) return null; await dorme(25); } };
  const limpa = s => String(s || "").replace(/\s+/g, " ").trim();
  const casaTexto = (txt, alvo, exato) => alvo instanceof RegExp ? alvo.test(txt) : exato ? txt === alvo : txt.toLowerCase().includes(String(alvo).toLowerCase());
  const visivel = el => el.isConnected && !el.closest("[hidden]") && getComputedStyle(el).display !== "none" && getComputedStyle(el).visibility !== "hidden";
  function locator(achar, descr) {
    async function um() {
      const els = await esperar(() => { const a = achar(); return a.length ? a : null; });
      if (!els) throw new Error("não achei " + descr + " na página (esperei " + LIMITE / 1000 + " s)");
      if (els.length > 1) throw new Error(descr + " achou " + els.length + " elementos: no Playwright, uma ação exige um só (use .first() ou .filter())");
      return els[0];
    }
    const disparar = (el, tipo) => el.dispatchEvent(new Event(tipo, { bubbles: true }));
    return {
      _achar: achar, _descr: descr,
      async click() { const el = await um(); el.click(); await dorme(0); },
      async fill(v) { const el = await um(); el.value = v; disparar(el, "input"); disparar(el, "change"); },
      async selectOption(o) {
        const el = await um();
        const op = [...(el.options || [])].find(x => typeof o === "string" ? x.value === o || limpa(x.textContent) === o : o.label != null ? limpa(x.textContent) === o.label : x.value === o.value);
        if (!op) throw new Error("a opção " + JSON.stringify(o) + " não existe em " + descr);
        el.value = op.value; disparar(el, "input"); disparar(el, "change");
      },
      async textContent() { return (await um()).textContent; },
      async count() { return achar().length; },
      filter({ hasText }) { return locator(() => achar().filter(e => casaTexto(limpa(e.textContent), hasText)), descr + ".filter({ hasText: " + JSON.stringify(String(hasText)) + " })"); },
      first() { return locator(() => achar().slice(0, 1), descr + ".first()"); },
      nth(i) { return locator(() => achar().slice(i, i + 1), descr + ".nth(" + i + ")"); },
    };
  }
  /* getByText como o Playwright: o elemento cujo texto (com o dos filhos) casa, e nenhum filho dele casa sozinho;
     assim "Arroz 5 kg" acha o <li>Arroz <b>5 kg</b></li>, e "5 kg" acha o <b> */
  const porTexto = (txt, exato) => [...document.body.querySelectorAll("*")].filter(e => !["SCRIPT", "STYLE", "TEMPLATE"].includes(e.tagName)
    && casaTexto(limpa(e.textContent), txt, exato) && ![...e.children].some(f => casaTexto(limpa(f.textContent), txt, exato)));
  const page = {
    async goto() { window.montarApp(); await dorme(0); },
    /* como o Playwright: o texto (name, label, text) casa sem diferenciar maiúsculas e pode ser só um pedaço;
       com { exact: true }, tem de ser igual (dev/playwright-real/conferir.mjs compara com o de verdade) */
    getByRole: (papel, op) => locator(() => tl.queryAllByRole(papel).filter(e => !op || op.name == null || casaTexto(tl.nomeAcessivel(e), op.name, !!op.exact)), "getByRole(" + JSON.stringify(papel) + (op ? ", " + JSON.stringify(op) : "") + ")"),
    getByLabel: (txt, op) => locator(() => [...document.querySelectorAll("input, textarea, select")].filter(e => (e.labels && e.labels.length || e.getAttribute("aria-label") || e.getAttribute("aria-labelledby")) && casaTexto(tl.nomeAcessivel(e), txt, !!(op && op.exact))), "getByLabel(" + JSON.stringify(txt) + ")"),
    getByText: (txt, op) => locator(() => porTexto(txt, !!(op && op.exact)), "getByText(" + JSON.stringify(txt) + ")"),
    locator: css => locator(() => [...document.querySelectorAll(css)], "locator(" + JSON.stringify(css) + ")"),
  };
  /* expect(locator) é assíncrono e tenta de novo até o limite; expect(valor) continua o do Vitest */
  const base = window.expect;
  function pw(loc, neg) {
    const confere = async (cond, msg) => {
      const ok = await esperar(() => { try { return !!cond() !== neg; } catch (_) { return false; } });
      if (!ok) throw new Error((neg ? "esperava que NÃO: " : "") + msg + " (esperei " + LIMITE / 1000 + " s)");
    };
    const textos = () => loc._achar().map(e => limpa(e.textContent));
    return {
      toBeVisible: () => confere(() => loc._achar().some(visivel), loc._descr + " deveria estar visível"),
      toHaveText: e => confere(() => { const x = textos(); return x.length === 1 && casaTexto(x[0], e, true); }, loc._descr + " deveria ter o texto " + JSON.stringify(String(e)) + "; tem " + JSON.stringify(textos())),
      toContainText: e => confere(() => textos().some(x => e instanceof RegExp ? e.test(x) : x.includes(String(e))), loc._descr + " deveria conter " + JSON.stringify(String(e)) + "; tem " + JSON.stringify(textos())),
      toHaveCount: n => confere(() => loc._achar().length === n, loc._descr + " deveria achar " + n + " elemento(s); achou " + loc._achar().length),
      toHaveValue: v => confere(() => { const a = loc._achar(); return a.length === 1 && a[0].value === String(v); }, loc._descr + " deveria ter o valor " + JSON.stringify(String(v))),
    };
  }
  window.expect = v => {
    if (v && v._achar) { const m = pw(v, false); m.not = pw(v, true); return m; }
    return base(v);
  };
  window.page = page;
  /* test("...", async ({ page }) => { ... }), como no @playwright/test */
  window.test = (nome, fn) => window.it(nome, () => fn({ page }));
}
const PW_SHIM = "(" + MINI_PW.toString() + ")();\n";

M.push({
  id: "testes",
  n: 11,
  t: "Testes",
  zona: "testes",
  fase: 6,
  resumo: "Como testar aplicações modernas: testes unitários com Vitest, componentes com Testing Library, mocks e MSW, ponta a ponta com Playwright e TDD na prática.",
  aulas: [

/* ------------------------------------------------------------------ */
{
  id: "testes-1",
  t: "Por que testar: pirâmide, troféu e confiança",
  min: 20,
  body: R`
## O problema que os testes resolvem

Você muda uma linha numa função de cálculo de desconto. Funciona na tela que você abriu. Duas semanas depois, alguém descobre que o relatório mensal, que usa a mesma função, ficou errado desde aquela mudança. Ninguém clicou naquela tela.

Teste automatizado é **código que confere o seu código**. Em vez de você abrir o navegador e clicar em tudo depois de cada mudança, um programa faz isso em segundos, sempre do mesmo jeito, sem esquecer nenhum caso. O ganho não é "ter testes": é **poder mudar o código sem medo**.

>⏳ **Antes:** o "teste" era o desenvolvedor dando F5 no navegador, ou um analista seguindo uma planilha de casos de teste antes de cada subida por FTP. Mudanças grandes eram adiadas ("não mexe que funciona").
> **Hoje:** cada push no GitHub roda centenas de testes em minutos (CI). Se algo quebra, o pull request fica vermelho e nem chega à produção.

## Os tipos de teste

| Tipo | O que testa | Ferramenta típica | Velocidade |
|---|---|---|---|
| Estático | erros de digitação, tipos, padrões ruins | TypeScript, ESLint, Biome | instantâneo |
| Unitário | uma função ou módulo isolado | Vitest | milissegundos |
| Integração / componente | várias peças juntas, ex.: um componente React com seus filhos | Vitest + Testing Library | milissegundos a segundos |
| Ponta a ponta (E2E) | o sistema inteiro, num navegador de verdade | Playwright | segundos |

## Pirâmide ou troféu?

A **pirâmide de testes** (popularizada nos anos 2000) diz: muitos testes unitários na base, alguns de integração no meio e poucos de ponta a ponta no topo, porque os de cima são lentos e frágeis.

O **troféu de testes** (proposto por Kent C. Dodds, criador da Testing Library) ajusta isso para o frontend moderno:

~~~txt | o troféu de testes
        ___________
       |   E2E     |      poucos: fluxos críticos (login, compra)
       |___________|
      /             \
     |  INTEGRAÇÃO   |    a maior parte: componentes + lógica juntos
      \_____________/
         | UNIT |         funções puras com regras de negócio
        _|______|_
       | ESTÁTICO |       TypeScript + ESLint: de graça, sempre ligados
~~~

A ideia central do troféu: **quanto mais o teste se parece com o jeito que o software é usado, mais confiança ele dá**. Um teste unitário que confere se um estado interno virou ‹true› não garante que o botão aparece na tela. Um teste de componente que clica no botão e lê o texto resultante garante.

Na prática, em 2026, o equilíbrio saudável num app React/Next.js costuma ser:

- **TypeScript e lint** pegando a classe inteira de erros bobos (nome errado, ‹undefined›);
- **testes unitários** para regras de negócio puras: cálculo de prazos, formatação, validação;
- **testes de componente** para o comportamento das telas, consultando a interface como o usuário a vê;
- **alguns E2E** para os caminhos que não podem quebrar de jeito nenhum: cadastro, login, o fluxo principal.

## Anatomia de um teste

Todo teste tem três partes, conhecidas como **AAA**:

1. **Arrange** (preparar): monte os dados e o cenário;
2. **Act** (agir): chame a função ou faça a ação;
3. **Assert** (afirmar): confira o resultado esperado.

Antes de usar uma ferramenta, veja que um teste é só código comum. Mexa no bloco abaixo: quebre a função ‹soma› (troque ‹+› por ‹-›) e veja o teste acusar.

~~~live js | um teste feito à mão
function soma(a, b) {
  return a + b;
}

function confere(descricao, obtido, esperado) {
  if (obtido === esperado) console.log("✓ " + descricao);
  else console.log("✗ " + descricao + ": esperava " + esperado + ", veio " + obtido);
}

// Arrange + Act + Assert numa linha só
confere("2 + 3 dá 5", soma(2, 3), 5);
confere("soma com negativo", soma(10, -4), 6);
confere("zero é neutro", soma(7, 0), 7);
~~~

Ferramentas como o Vitest fazem exatamente isso, só que com muito mais conforto: descobrem os arquivos de teste sozinhas, mostram diferenças coloridas, rodam em paralelo, observam mudanças nos arquivos e se integram ao editor.

## O que um bom teste tem

- **Falha pelo motivo certo.** Se você quebrar a regra, o teste fica vermelho. Se você só renomear uma variável interna, ele continua verde.
- **É determinístico.** Roda mil vezes e dá o mesmo resultado. Nada de depender da hora atual, da internet ou da ordem dos testes.
- **É legível.** O nome do teste descreve um comportamento: "mostra erro quando o e-mail é inválido", não "teste 3".
- **É rápido.** Testes lentos deixam de ser rodados.

>! Cobertura de código (o percentual de linhas executadas pelos testes) é um **indicador**, não uma meta. 100% de cobertura com testes que não conferem nada (sem ‹expect›) não protege coisa alguma. Prefira poucos testes que verificam comportamentos importantes.

>💡 Comece pelo que dói: o bug que já apareceu duas vezes, a regra de negócio que ninguém entende, o fluxo que dá prejuízo se quebrar. Escreva um teste que reproduz o problema e só depois corrija. Esse teste vira uma guarda permanente.

Nas próximas aulas você vai escrever testes de verdade com a sintaxe do Vitest, testar componentes React como um usuário, simular APIs e, por fim, automatizar um navegador com Playwright.
`,
  lab: {
    tipo: "js",
    enun: R`Seu primeiro conjunto de testes, ainda sem ferramenta: só a função ‹confere(descricao, obtido, esperado)› desta aula (já carregada na página). A função ‹precoComCupom(preco, cupom)› também já existe, e segue esta regra:

| Cupom | O que faz |
|---|---|
| ‹"DEZ"› | 10% de desconto |
| ‹"VINTE"› | 20% de desconto, **só** em compras de 100 ou mais (abaixo disso, preço cheio) |
| qualquer outro, ou ‹""› | preço cheio |

O resultado é arredondado a 2 casas. Escreva chamadas de ‹confere› (Arrange, Act e Assert numa linha) que:

1. sejam pelo menos **4**, todas passando com a função correta;
2. **peguem bugs**: o verificador vai rodar o seu código contra três versões quebradas da função (uma que tira 10 reais em vez de 10%, uma que dá os 20% em qualquer compra e uma que dá desconto para qualquer cupom). Em cada uma, pelo menos um ‹confere› seu precisa falhar.

Não declare ‹precoComCupom› nem ‹confere›: só use. O console mostra ✓ e ✗ de cada linha.`,
    setup: RUNNER + R`
window.confere = function (descricao, obtido, esperado) {
  it(descricao, function () { expect(obtido).toBe(esperado); });
};
var arred = function (x) { return Math.round(x * 100) / 100; };
window.precoComCupom = function (preco, cupom) {
  if (cupom === "DEZ") return arred(preco * 0.9);
  if (cupom === "VINTE" && preco >= 100) return arred(preco * 0.8);
  return arred(preco);
};
window.__bugs = {
  dezReais: function (preco, cupom) {
    if (cupom === "DEZ") return arred(preco - 10);
    if (cupom === "VINTE" && preco >= 100) return arred(preco * 0.8);
    return arred(preco);
  },
  vinteSempre: function (preco, cupom) {
    if (cupom === "DEZ") return arred(preco * 0.9);
    if (cupom === "VINTE") return arred(preco * 0.8);
    return arred(preco);
  },
  qualquerCupom: function (preco, cupom) {
    if (cupom === "VINTE" && preco >= 100) return arred(preco * 0.8);
    if (cupom) return arred(preco * 0.9);
    return arred(preco);
  }
};
`,
    arquivos: { js: R`// precoComCupom(preco, cupom) e confere(descricao, obtido, esperado) já existem nesta página.
// Cada confere é um teste: Arrange + Act + Assert numa linha.

confere("sem cupom, preço cheio", precoComCupom(80, ""), 80);

// TODO: cupom DEZ (10% de desconto)
// TODO: cupom VINTE numa compra de 100 ou mais, e numa de menos de 100
// TODO: um cupom que não existe
` },
    sol: { js: R`confere("sem cupom, preço cheio", precoComCupom(80, ""), 80);
confere("DEZ dá 10% de desconto", precoComCupom(50, "DEZ"), 45);
confere("VINTE dá 20% a partir de 100", precoComCupom(150, "VINTE"), 120);
confere("VINTE abaixo de 100 não dá desconto", precoComCupom(99, "VINTE"), 99);
confere("cupom que não existe: preço cheio", precoComCupom(80, "BLACKFRIDAY"), 80);
` },
    dica: R`Para pegar o bug dos "10 reais", use um preço em que 10% **não** dá 10, como ‹precoComCupom(50, "DEZ")› → ‹45›. Para o do VINTE, teste uma compra **abaixo** de 100. Para o terceiro, teste um cupom inventado, que deve dar o preço cheio.`,
    testes: [
      { d: "Há pelo menos 4 confere", f: R`const r = await __esperar(); return r.length >= 4 || "Encontrei " + r.length + " confere. Escreva pelo menos 4."` },
      { d: "Todos passam com a função correta", f: R`const r = await __esperar(); const f = r.filter(x => !x.ok); if (!r.length) return "Nenhum confere rodou."; return f.length === 0 || "Com a função correta, estes falharam: " + f.map(x => x.nome + " (" + x.erro + ")").join("; ")` },
      { d: "Pegam o bug dos **10 reais** (DEZ tira R$ 10, não 10%)", f: R`const r = await __reexecutar(t.src.js, { precoComCupom: __bugs.dezReais }); return r.some(x => !x.ok) || "Com a versão bugada, tudo passou. Teste o DEZ num preço em que 10% não dá 10 reais, como 50."` },
      { d: "Pegam o bug do **VINTE sem mínimo**", f: R`const r = await __reexecutar(t.src.js, { precoComCupom: __bugs.vinteSempre }); return r.some(x => !x.ok) || "Com a versão bugada, tudo passou. Teste o VINTE numa compra abaixo de 100."` },
      { d: "Pegam o bug do **cupom qualquer**", f: R`const r = await __reexecutar(t.src.js, { precoComCupom: __bugs.qualquerCupom }); return r.some(x => !x.ok) || "Com a versão bugada, tudo passou. Teste um cupom que não existe: o preço tem que ficar cheio."` },
    ],
  },
  quiz: [
    { p: "Qual é a ideia central do \"troféu de testes\"?", o: ["Ter 100% de cobertura de código", "Escrever só testes ponta a ponta", "Ter mais testes de integração que de unidade, sempre", "Quanto mais o teste se parece com o uso real, mais confiança ele dá"], c: 3, exp: "O troféu prioriza testes de integração/componente, que exercitam o software como o usuário o usa, sem o custo de testar tudo ponta a ponta." },
    { p: "O que significa AAA na estrutura de um teste?", o: ["Arrange, Act, Assert", "Async, Await, Assert", "API, Auth, Accessibility", "Assert, Act, Arrange"], c: 0, exp: "Preparar o cenário (Arrange), executar a ação (Act) e conferir o resultado (Assert)." },
    { p: "Um teste que às vezes passa e às vezes falha sem mudança no código provavelmente:", o: ["Está correto, é normal", "Precisa de mais cobertura", "Depende de algo não determinístico, como hora atual, rede ou ordem dos testes", "Está lento e precisa de um timeout maior"], c: 2, exp: "Testes \"flaky\" (instáveis) quase sempre dependem de tempo, rede ou estado compartilhado. Eles minam a confiança na suíte e devem ser corrigidos." },
  ],
  links: [
    { t: "Vitest: Getting Started", u: "https://vitest.dev/guide/" },
    { t: "Testing Library: Guiding Principles", u: "https://testing-library.com/docs/guiding-principles" },
    { t: "Playwright: documentação", u: "https://playwright.dev/docs/intro" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "testes-2",
  t: "Testes unitários com Vitest",
  min: 35,
  body: R`
## Vitest em uma frase

O **Vitest** é o executor de testes do ecossistema Vite: entende TypeScript e JSX sem configuração extra, usa a mesma configuração do seu projeto e tem uma API compatível com o Jest (o executor mais usado na década passada). Se você vir tutoriais de Jest, quase tudo vale para o Vitest.

>⏳ **Antes:** Mocha + Chai + Sinon + Karma + Babel, cada um com sua configuração, e testes que levavam minutos para começar. Ou, mais comum ainda, nenhum teste.
> **Hoje:** ‹pnpm add -D vitest›, um arquivo ‹*.test.ts› e ‹pnpm vitest›. Ele fica observando os arquivos e roda de novo, em milissegundos, só os testes afetados pela sua mudança.

## Instalação e primeiro teste

~~~bash | no terminal do projeto
pnpm add -D vitest
~~~

~~~json | package.json (trecho)
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run"
  }
}
~~~

‹pnpm test› roda em modo observação (ótimo enquanto você programa). ‹pnpm test:run› roda uma vez e sai, que é o que o CI usa.

~~~ts | lib/formatar.ts
export function formatarDuracao(minutos: number): string {
  if (!Number.isInteger(minutos) || minutos < 0) {
    throw new Error("Duração inválida: " + minutos);
  }
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h === 0) return m + "min";
  if (m === 0) return h + "h";
  return h + "h " + m + "min";
}
~~~

~~~ts | lib/formatar.test.ts
import { describe, it, expect } from "vitest";
import { formatarDuracao } from "./formatar";

describe("formatarDuracao", () => {
  it("mostra só minutos quando é menos de 1 hora", () => {
    expect(formatarDuracao(45)).toBe("45min");
  });

  it("mostra só horas quando é hora exata", () => {
    expect(formatarDuracao(120)).toBe("2h");
  });

  it("rejeita valores negativos", () => {
    expect(() => formatarDuracao(-5)).toThrow("Duração inválida");
  });
});
~~~

- ‹describe› agrupa testes relacionados (aparece como título no relatório);
- ‹it› (ou o sinônimo ‹test›) define um caso, com uma frase que descreve o comportamento;
- ‹expect(valor)› cria uma **afirmação**, e o *matcher* depois do ponto diz o que se espera.

## Os matchers que você mais vai usar

| Matcher | Uso |
|---|---|
| ‹toBe(x)› | igualdade estrita (‹Object.is›): números, textos, booleanos, mesma referência |
| ‹toEqual(obj)› | igualdade **profunda**: compara o conteúdo de objetos e arrays |
| ‹toContain(item)› | array contém o item, ou texto contém o trecho |
| ‹toHaveLength(n)› | tamanho de array ou texto |
| ‹toThrow(msg?)› | a função lança erro (passe uma **função**: ‹() => f(x)›) |
| ‹toBeTruthy()› / ‹toBeNull()› | verdadeiro / null |
| ‹toMatch(/re/)› | texto casa com a expressão regular |
| ‹.not› | inverte: ‹expect(x).not.toBe(0)› |

>! Erro clássico: ‹expect({ a: 1 }).toBe({ a: 1 })› **falha**, porque são dois objetos diferentes na memória. Para comparar conteúdo, use ‹toEqual›.

>! Outro clássico: ‹expect(formatarDuracao(-5)).toThrow()›. Aqui a função é chamada **antes** do ‹expect›, o erro estoura e o teste quebra por outro motivo. Embrulhe numa arrow function: ‹expect(() => formatarDuracao(-5)).toThrow()›.

## Por dentro: um expect de brinquedo

Para tirar a mágica, veja como um ‹expect› poderia ser escrito. Mexa nos valores esperados e observe a mensagem de falha.

~~~live js | como o expect funciona por dentro
function expect(obtido) {
  return {
    toBe(esperado) {
      if (!Object.is(obtido, esperado)) {
        throw new Error("esperava " + JSON.stringify(esperado) + ", recebeu " + JSON.stringify(obtido));
      }
    },
    toEqual(esperado) {
      if (JSON.stringify(obtido) !== JSON.stringify(esperado)) {
        throw new Error("conteúdo diferente: " + JSON.stringify(obtido));
      }
    },
  };
}

function it(nome, fn) {
  try { fn(); console.log("✓ " + nome); }
  catch (e) { console.log("✗ " + nome + " → " + e.message); }
}

it("toBe com números", () => expect(2 * 3).toBe(6));
it("toBe com objetos falha", () => expect({ a: 1 }).toBe({ a: 1 }));
it("toEqual compara conteúdo", () => expect({ a: 1 }).toEqual({ a: 1 }));
~~~

## O que vale testar com teste unitário

Funções **puras** (mesma entrada, mesma saída, sem efeitos colaterais) são o alvo perfeito: formatação, cálculos, validações, conversão de dados. Pense em **classes de entrada**:

- o caso comum (90 minutos);
- os limites (0, 59, 60, 61);
- as entradas inválidas (negativo, decimal, texto);
- o caso vazio (lista vazia, texto vazio).

Um bom conjunto de testes não é o que tem mais linhas: é o que **pegaria os bugs prováveis**. No laboratório abaixo, o motor vai rodar os seus testes contra versões da função com bugs plantados. Se os seus testes continuarem verdes com a função quebrada, eles não estão protegendo nada.

>💡 Vitest também roda no navegador e tem uma interface visual (‹pnpm vitest --ui›). No editor, a extensão oficial do Vitest para o VS Code mostra um botão de "play" ao lado de cada teste.
`,
  lab: {
    tipo: "js",
    enun: R`A função ‹formatarDuracao(minutos)› **já existe** (está carregada na página, como se viesse de um ‹import›). Ela segue esta regra:

| Entrada | Saída |
|---|---|
| ‹45› | ‹"45min"› |
| ‹60› | ‹"1h"› |
| ‹90› | ‹"1h 30min"› |
| ‹0› | ‹"0min"› |
| negativo ou não inteiro (‹-5›, ‹1.5›) | lança erro com a mensagem ‹"Duração inválida: ..."› |

Escreva testes com ‹describe›, ‹it› e ‹expect› (a mesma API do Vitest, já disponível aqui). Requisitos:

1. pelo menos **4 testes**, todos passando com a função correta;
2. seus testes devem **pegar bugs**: o verificador vai rodar o seu código contra três versões quebradas da função (uma que erra hora exata, uma que esquece o espaço entre horas e minutos e uma que não valida entradas). Em cada uma, pelo menos um teste seu precisa falhar.

Não declare a função ‹formatarDuracao› no seu código: só teste. O console mostra ✓ e ✗ de cada teste.`,
    setup: RUNNER + R`
window.formatarDuracao = function (minutos) {
  if (!Number.isInteger(minutos) || minutos < 0) throw new Error("Duração inválida: " + minutos);
  var h = Math.floor(minutos / 60), m = minutos % 60;
  if (h === 0) return m + "min";
  if (m === 0) return h + "h";
  return h + "h " + m + "min";
};
window.__bugs = {
  horaExata: function (minutos) {
    if (!Number.isInteger(minutos) || minutos < 0) throw new Error("Duração inválida: " + minutos);
    var h = Math.floor(minutos / 60), m = minutos % 60;
    if (h === 0) return m + "min";
    return h + "h " + m + "min";
  },
  semEspaco: function (minutos) {
    if (!Number.isInteger(minutos) || minutos < 0) throw new Error("Duração inválida: " + minutos);
    var h = Math.floor(minutos / 60), m = minutos % 60;
    if (h === 0) return m + "min";
    if (m === 0) return h + "h";
    return h + "h" + m + "min";
  },
  semValidar: function (minutos) {
    var h = Math.floor(minutos / 60), m = minutos % 60;
    if (h <= 0) return m + "min";
    if (m === 0) return h + "h";
    return h + "h " + m + "min";
  }
};
`,
    arquivos: { js: R`// A função formatarDuracao(minutos) já existe nesta página.
// Escreva os testes abaixo. Já tem um de exemplo.

describe("formatarDuracao", () => {
  it("mostra só minutos quando é menos de 1 hora", () => {
    expect(formatarDuracao(45)).toBe("45min");
  });

  // TODO: hora exata (ex.: 60 vira "1h")
  // TODO: horas e minutos (ex.: 90 vira "1h 30min")
  // TODO: valor inválido lança erro: expect(() => formatarDuracao(-5)).toThrow(...)
});
` },
    sol: { js: R`describe("formatarDuracao", () => {
  it("mostra só minutos quando é menos de 1 hora", () => {
    expect(formatarDuracao(45)).toBe("45min");
  });

  it("mostra só horas quando é hora exata", () => {
    expect(formatarDuracao(60)).toBe("1h");
    expect(formatarDuracao(120)).toBe("2h");
  });

  it("mostra horas e minutos separados por espaço", () => {
    expect(formatarDuracao(90)).toBe("1h 30min");
  });

  it("aceita zero", () => {
    expect(formatarDuracao(0)).toBe("0min");
  });

  it("rejeita negativos e decimais", () => {
    expect(() => formatarDuracao(-5)).toThrow("Duração inválida");
    expect(() => formatarDuracao(1.5)).toThrow("Duração inválida");
  });
});
` },
    dica: R`Para pegar o bug da hora exata, teste ‹60› ou ‹120›. Para o do espaço, teste um valor com horas **e** minutos, como ‹90›. Para o da validação, use ‹expect(() => formatarDuracao(-5)).toThrow("Duração inválida")›.`,
    testes: [
      { d: "Há pelo menos 4 testes", f: R`const r = await __esperar(); return r.length >= 4 || "Encontrei " + r.length + " teste(s). Escreva pelo menos 4 chamadas de it(...)."` },
      { d: "Todos passam com a função correta", f: R`const r = await __esperar(); const f = r.filter(x => !x.ok); if (!r.length) return "Nenhum teste rodou."; return f.length === 0 || "Com a função correta, estes falharam: " + f.map(x => x.nome + " (" + x.erro + ")").join("; ")` },
      { d: "Pegam o bug da **hora exata** (60 vira \"1h 0min\")", f: R`const r = await __reexecutar(t.src.js, { formatarDuracao: __bugs.horaExata }); return r.some(x => !x.ok) || "Com a versão bugada, todos os seus testes passaram. Teste uma hora exata, como 60 ou 120."` },
      { d: "Pegam o bug do **espaço** (90 vira \"1h30min\")", f: R`const r = await __reexecutar(t.src.js, { formatarDuracao: __bugs.semEspaco }); return r.some(x => !x.ok) || "Com a versão bugada, todos os seus testes passaram. Teste um valor com horas e minutos, como 90."` },
      { d: "Pegam o bug da **validação** (negativo não lança erro)", f: R`const r = await __reexecutar(t.src.js, { formatarDuracao: __bugs.semValidar }); return r.some(x => !x.ok) || "Com a versão bugada, todos os seus testes passaram. Teste que um valor negativo lança erro, com toThrow."` },
    ],
  },
  quiz: [
    { p: "Qual matcher usar para comparar dois objetos pelo conteúdo?", o: ["toBe", "toContain", "toEqual", "toStrictBe"], c: 2, exp: "‹toBe› compara identidade (mesma referência). ‹toEqual› compara o conteúdo recursivamente." },
    { p: "Como testar que uma função lança erro?", o: ["expect(() => f(-1)).toThrow()", "expect(f(-1)).toThrow()", "expect(f).toBe(Error)", "expect(f(-1)).toBe(undefined)"], c: 0, exp: "O ‹expect› precisa receber uma função para chamá-la dentro de um try/catch. Se você chamar ‹f(-1)› direto, o erro estoura antes do ‹expect›." },
    { p: "Qual comando é o mais indicado para rodar os testes no CI?", o: ["vitest run", "vitest (modo observação)", "vitest --ui", "vitest --watch"], c: 0, exp: "‹vitest run› executa uma vez e termina com código de saída 0 ou 1, que é o que o CI precisa. O modo observação fica esperando mudanças para sempre." },
  ],
  pc: [
    "Num projeto Vite ou Next.js, instale: ‹pnpm add -D vitest›.",
    "Adicione os scripts ‹\"test\": \"vitest\"› e ‹\"test:run\": \"vitest run\"› no ‹package.json›.",
    "Crie ‹lib/formatar.ts› e ‹lib/formatar.test.ts› com o código desta aula e rode ‹pnpm test›.",
    "Quebre a função de propósito e veja o teste ficar vermelho; depois conserte.",
    "Instale a extensão **Vitest** no VS Code e rode um teste pelo botão ao lado dele.",
  ],
  links: [
    { t: "Vitest: Getting Started", u: "https://vitest.dev/guide/" },
    { t: "Vitest: expect (todos os matchers)", u: "https://vitest.dev/api/expect.html" },
    { t: "Vitest: API de testes (describe, it)", u: "https://vitest.dev/api/" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "testes-3",
  t: "Testando componentes com Testing Library",
  min: 35,
  body: R`
## Teste como o usuário usa

A **Testing Library** (‹@testing-library/react› para React) parte de um princípio simples: *quanto mais os seus testes se parecem com o jeito que o software é usado, mais confiança eles dão*. Por isso ela **não** deixa você mexer no estado interno do componente. Você renderiza, procura elementos como um usuário procuraria (pelo papel, pelo rótulo, pelo texto) e interage.

>⏳ **Antes:** testes de interface com seletores frágeis (‹$("#form > div:nth-child(3) .btn")›) ou, no React antigo, o Enzyme, que inspecionava estado e props internos. Qualquer refatoração quebrava os testes, mesmo sem mudar nada para o usuário.
> **Hoje:** ‹screen.getByRole("button", { name: "Salvar" })›. Se o botão continua existindo com esse nome, o teste continua passando, não importa como o componente foi reescrito por dentro.

## Configuração com Vitest

~~~bash | instalar
pnpm add -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom @vitejs/plugin-react
~~~

~~~ts | vitest.config.mts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",          // um DOM simulado no Node
    setupFiles: ["./vitest.setup.ts"],
  },
});
~~~

~~~ts | vitest.setup.ts
import "@testing-library/jest-dom/vitest"; // matchers como toBeInTheDocument, toHaveTextContent
~~~

## Um teste de componente completo

~~~tsx | components/lista-topicos.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ListaTopicos } from "./lista-topicos";

describe("ListaTopicos", () => {
  it("adiciona um tópico digitado", async () => {
    const user = userEvent.setup();
    render(<ListaTopicos />);

    await user.type(screen.getByLabelText("Tópico"), "React");
    await user.click(screen.getByRole("button", { name: "Adicionar" }));

    expect(screen.getByRole("listitem")).toHaveTextContent("React");
  });

  it("remove um tópico pelo botão com nome acessível", async () => {
    const user = userEvent.setup();
    render(<ListaTopicos iniciais={["HTML"]} />);

    await user.click(screen.getByRole("button", { name: "Remover HTML" }));

    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
  });
});
~~~

## As consultas, em ordem de preferência

| Consulta | Quando usar |
|---|---|
| ‹getByRole("button", { name: "Salvar" })› | **primeira opção**: botões, links, campos, títulos, listas |
| ‹getByLabelText("E-mail")› | campos de formulário (pelo ‹label›) |
| ‹getByPlaceholderText(...)› | só se não houver label (e aí, corrija o componente) |
| ‹getByText("Bem-vindo")› | textos que não são interativos |
| ‹getByTestId("grafico")› | último recurso, quando nada visível identifica o elemento |

Variações: ‹getBy...› lança erro se não achar (use quando o elemento **deve** existir); ‹queryBy...› devolve ‹null› (use para afirmar que **não** existe); ‹findBy...› espera aparecer (para coisas assíncronas, com ‹await›).

## Testes de componente forçam acessibilidade

Repare no efeito colateral: para o teste conseguir achar o campo com ‹getByLabelText("Tópico")›, o campo **precisa** ter um ‹label› de verdade. Para achar ‹getByRole("button", { name: "Remover HTML" })›, o ícone de lixeira precisa ser um ‹button› com nome acessível (‹aria-label›). Um ‹div› com ‹onClick› não tem papel de botão, não recebe foco pelo teclado e é invisível para leitores de tela. E também é invisível para o teste.

Ou seja: **se o teste não acha, o usuário de leitor de tela também não acha**. Escrever testes nesse estilo melhora o seu HTML.

~~~live react | label e botão de verdade
import { useState } from "react";

export default function App() {
  const [nome, setNome] = useState("");
  const [enviado, setEnviado] = useState("");
  return (
    <form onSubmit={e => { e.preventDefault(); setEnviado(nome); }}>
      <label htmlFor="nome">Seu nome</label>{" "}
      <input id="nome" value={nome} onChange={e => setNome(e.target.value)} />{" "}
      <button>Enviar</button>
      <p role="status">{enviado ? "Olá, " + enviado + "!" : "Ninguém enviou ainda."}</p>
    </form>
  );
}
~~~

Clique no texto "Seu nome": o foco vai para o campo. Isso é o ‹label› ligado ao ‹input› pelo ‹htmlFor›/‹id›, e é exatamente essa ligação que o ‹getByLabelText› usa.

## userEvent em vez de fireEvent

‹fireEvent.click(botao)› dispara **um** evento. ‹userEvent.click(botao)› simula a sequência completa que um usuário real provoca (pointerdown, mousedown, focus, pointerup, mouseup, click) e respeita regras como "botão desabilitado não recebe clique". ‹user.type(campo, "abc")› digita tecla por tecla. Prefira ‹userEvent›; lembre-se de usar ‹await›.

>💡 Componentes do Next.js que são **Server Components assíncronos** ainda não são bem suportados pelo Vitest. Teste a lógica deles em funções separadas (unitário) e o fluxo completo com Playwright (aula 5). Componentes cliente (‹"use client"›) se testam normalmente com a Testing Library.

## Laboratório: torne o componente testável

No laboratório, o componente funciona com o mouse, mas foi escrito com ‹div›s clicáveis e sem rótulos. O verificador usa consultas no estilo da Testing Library (por papel e por label). Conserte o HTML para que um teste e um leitor de tela consigam usá-lo.
`,
  lab: {
    tipo: "react",
    enun: R`Este componente funciona com o mouse, mas é inacessível e impossível de testar "como o usuário". Reescreva o JSX (a lógica pode ficar igual) para que:

1. o título "Meus tópicos" seja um **título de verdade** (‹h2›, por exemplo);
2. o campo de texto tenha um **label** "Tópico" ligado a ele (‹label› com ‹htmlFor› + ‹id›, ou o ‹input› dentro do ‹label›);
3. o "+" vire um ‹button› com o nome acessível **"Adicionar"** (pode ser o texto do botão);
4. os tópicos fiquem numa **lista** (‹ul› com ‹li›);
5. cada item tenha um ‹button› com nome acessível **"Remover NOME"** (ex.: "Remover HTML"), usando ‹aria-label› se o texto visível for só "×".

O verificador digita "React" no campo achado pelo label, clica no botão "Adicionar" e confere a lista.`,
    setup: TL,
    arquivos: { jsx: R`import { useState } from "react";

export default function App() {
  const [texto, setTexto] = useState("");
  const [topicos, setTopicos] = useState(["HTML"]);

  function adicionar() {
    if (!texto.trim()) return;
    setTopicos([...topicos, texto.trim()]);
    setTexto("");
  }

  // TODO: troque as divs por elementos com significado (h2, label, button, ul/li)
  return (
    <div>
      <div className="titulo">Meus tópicos</div>
      <input placeholder="Tópico" value={texto} onChange={e => setTexto(e.target.value)} />
      <div className="botao" onClick={adicionar}>+</div>
      <div>
        {topicos.map(t => (
          <div key={t} className="item">
            {t} <span onClick={() => setTopicos(topicos.filter(x => x !== t))}>×</span>
          </div>
        ))}
      </div>
    </div>
  );
}
`, css: R`.titulo { font-weight: bold; font-size: 1.3rem; }
.botao, button { display: inline-block; padding: 2px 10px; border: 1px solid #889; border-radius: 6px; cursor: pointer; background: #f4f6fa; }
.item, li { margin: 4px 0; }
` },
    sol: { jsx: R`import { useState } from "react";

export default function App() {
  const [texto, setTexto] = useState("");
  const [topicos, setTopicos] = useState(["HTML"]);

  function adicionar(e) {
    e.preventDefault();
    if (!texto.trim()) return;
    setTopicos([...topicos, texto.trim()]);
    setTexto("");
  }

  return (
    <section>
      <h2>Meus tópicos</h2>
      <form onSubmit={adicionar}>
        <label htmlFor="topico">Tópico</label>{" "}
        <input id="topico" value={texto} onChange={e => setTexto(e.target.value)} />{" "}
        <button type="submit">Adicionar</button>
      </form>
      <ul>
        {topicos.map(t => (
          <li key={t}>
            {t}{" "}
            <button type="button" aria-label={"Remover " + t} onClick={() => setTopicos(topicos.filter(x => x !== t))}>×</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
`, css: R`.titulo { font-weight: bold; font-size: 1.3rem; }
.botao, button { display: inline-block; padding: 2px 10px; border: 1px solid #889; border-radius: 6px; cursor: pointer; background: #f4f6fa; }
.item, li { margin: 4px 0; }
` },
    dica: R`Para o botão de remover: ‹<button type="button" aria-label={"Remover " + t}>×</button>›. Para o campo: ‹<label htmlFor="topico">Tópico</label>› e ‹<input id="topico" ... />›. Se usar um ‹form› com ‹onSubmit›, chame ‹e.preventDefault()›.`,
    testes: [
      { d: "Existe um título (heading) \"Meus tópicos\"", f: R`return !!tl.queryByRole("heading", { name: "Meus tópicos" }) || "Não achei um título com o texto Meus tópicos. Use h2 (ou h1, h3...)."` },
      { d: "O campo é encontrado pelo label \"Tópico\"", f: R`return !!tl.queryByLabelText("Tópico") || "Não achei um campo com label Tópico. Placeholder não é label: use <label htmlFor=...>."` },
      { d: "Existe um botão de verdade chamado \"Adicionar\"", f: R`const b = tl.queryByRole("button", { name: "Adicionar" }); if (!b) return "Não achei um botão com nome acessível Adicionar."; return b.tagName === "BUTTON" || "Use o elemento <button>, não um div com role."` },
      { d: "Digitar e clicar em Adicionar coloca o tópico numa lista", f: R`const campo = tl.queryByLabelText("Tópico"); const b = tl.queryByRole("button", { name: "Adicionar" }); if (!campo || !b) return "Preciso do campo (label Tópico) e do botão Adicionar."; await t.type(campo, "React"); await t.click(b); const itens = tl.queryAllByRole("listitem").filter(li => li.closest("ul, ol")); return itens.some(li => /React/.test(li.textContent)) || "Depois de adicionar, não achei um li com React dentro de uma ul/ol."` },
      { d: "Cada item tem um botão \"Remover NOME\" que funciona", f: R`const b = tl.queryByRole("button", { name: "Remover HTML" }); if (!b) return "Não achei o botão com nome acessível Remover HTML (use aria-label)."; if (b.tagName !== "BUTTON") return "O botão de remover deve ser um <button>."; await t.click(b); return !tl.queryAllByRole("listitem").some(li => /HTML/.test(li.textContent)) || "Cliquei em Remover HTML, mas o item continua na lista."` },
    ],
  },
  quiz: [
    { p: "Qual consulta da Testing Library deve ser a primeira opção?", o: ["getByRole", "getByTestId", "querySelector com classe CSS", "getByClassName"], c: 0, exp: "‹getByRole› procura pelo papel acessível e pelo nome, do jeito que tecnologias assistivas e usuários enxergam a página." },
    { p: "Para afirmar que um elemento NÃO está na tela, use:", o: ["queryByText (devolve null)", "getByText (lança erro se não achar)", "findByText", "findByText (espera aparecer)"], c: 0, exp: "‹getBy› lança erro quando não acha, então não serve para afirmar ausência. ‹queryBy› devolve ‹null› e combina com ‹expect(...).not.toBeInTheDocument()›." },
    { p: "Por que preferir userEvent a fireEvent?", o: ["É mais rápido", "Funciona sem jsdom", "Funciona também no Playwright", "Simula a sequência completa de eventos de um usuário real"], c: 3, exp: "userEvent dispara foco, ponteiro, teclado e clique na ordem real, respeitando elementos desabilitados. fireEvent dispara um evento isolado." },
  ],
  pc: [
    "Instale ‹vitest jsdom @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom @vitejs/plugin-react› como dependências de desenvolvimento.",
    "Crie ‹vitest.config.mts› e ‹vitest.setup.ts› como na aula.",
    "Escreva um componente ‹ListaTopicos› e o teste ‹lista-topicos.test.tsx›; rode ‹pnpm test›.",
    "Troque o ‹label› por um ‹placeholder› e veja o teste com ‹getByLabelText› falhar: é o teste apontando um problema de acessibilidade.",
  ],
  links: [
    { t: "Testing Library: React Testing Library", u: "https://testing-library.com/docs/react-testing-library/intro/" },
    { t: "Testing Library: qual consulta usar", u: "https://testing-library.com/docs/queries/about#priority" },
    { t: "Testing Library: user-event", u: "https://testing-library.com/docs/user-event/intro" },
    { t: "Vitest: ambiente de testes (jsdom)", u: "https://vitest.dev/guide/environment.html" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "testes-4",
  t: "Mocks e MSW: simulando APIs",
  min: 35,
  body: R`
## O problema: código que fala com o mundo

A função abaixo busca as sessões de estudo de um usuário numa API e devolve um resumo:

~~~ts | lib/resumo.ts
export async function buscarResumo(usuarioId: number) {
  const res = await fetch("/api/sessoes?usuario=" + usuarioId);
  if (!res.ok) throw new Error("Falha ao carregar sessões");
  const sessoes: { minutos: number }[] = await res.json();
  const totalMinutos = sessoes.reduce((s, x) => s + x.minutos, 0);
  return { quantidade: sessoes.length, totalMinutos };
}
~~~

Testar isso chamando a API de verdade é ruim: o teste fica lento, depende de rede, de dados que mudam e de um servidor no ar. E como testar o caso de erro 500, se a API real quase nunca falha? A resposta é **substituir a dependência por uma versão controlada**: um *mock* (ou dublê de teste).

>⏳ **Antes:** bibliotecas como Sinon para criar "stubs", ou testes que dependiam de um banco de homologação compartilhado (que alguém sempre tinha apagado).
> **Hoje:** ‹vi.fn()› e ‹vi.spyOn()› já vêm no Vitest, e o **MSW** (Mock Service Worker) intercepta requisições de rede no navegador e no Node, com a mesma definição de API nos testes e no desenvolvimento.

## vi.fn: uma função que registra como foi chamada

~~~ts | lib/resumo.test.ts
import { describe, it, expect, vi, afterEach } from "vitest";
import { buscarResumo } from "./resumo";

afterEach(() => {
  vi.unstubAllGlobals(); // devolve o fetch original
});

describe("buscarResumo", () => {
  it("soma os minutos das sessões", async () => {
    const fetchFalso = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ minutos: 30 }, { minutos: 45 }],
    });
    vi.stubGlobal("fetch", fetchFalso);

    const resumo = await buscarResumo(7);

    expect(resumo).toEqual({ quantidade: 2, totalMinutos: 75 });
    expect(fetchFalso).toHaveBeenCalledWith("/api/sessoes?usuario=7");
  });

  it("lança erro quando a API falha", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    await expect(buscarResumo(7)).rejects.toThrow("Falha");
  });
});
~~~

Pontos importantes:

- ‹vi.fn()› cria uma função falsa. ‹.mockResolvedValue(x)› faz ela devolver uma Promise resolvida com ‹x› (como o ‹fetch› faz);
- ‹toHaveBeenCalledWith(...)› confere **com quais argumentos** o mock foi chamado: assim você testa que a URL foi montada certo;
- ‹await expect(promise).rejects.toThrow()› testa erros assíncronos. Esqueceu o ‹await›? O teste termina antes de conferir e passa sem verificar nada;
- ‹vi.stubGlobal›/‹vi.unstubAllGlobals› trocam e restauram globais. Sem restaurar, um teste vaza o mock para o próximo.

~~~live js | um mock por dentro
function criarMock(resposta) {
  const f = function (...args) {
    f.chamadas.push(args);
    return Promise.resolve(resposta);
  };
  f.chamadas = [];
  return f;
}

const fetchFalso = criarMock({ ok: true, json: async () => [{ minutos: 25 }] });

async function principal() {
  const res = await fetchFalso("/api/sessoes?usuario=3");
  console.log("resposta:", await res.json());
  console.log("chamadas registradas:", fetchFalso.chamadas);
}
principal();
~~~

## MSW: mock no nível da rede

Mockar o ‹fetch› diretamente funciona, mas acopla o teste ao **jeito** que o código faz a requisição. Se amanhã você trocar ‹fetch› por outra biblioteca, os testes quebram. O **MSW** intercepta a requisição HTTP em si: o seu código faz um ‹fetch› normal, e o MSW responde no lugar do servidor.

~~~ts | mocks/handlers.ts
import { http, HttpResponse } from "msw";

export const handlers = [
  http.get("https://api.exemplo.com/sessoes", ({ request }) => {
    const usuario = new URL(request.url).searchParams.get("usuario");
    return HttpResponse.json([
      { id: 1, usuario, minutos: 30 },
      { id: 2, usuario, minutos: 45 },
    ]);
  }),
];
~~~

~~~ts | vitest.setup.ts
import { beforeAll, afterEach, afterAll } from "vitest";
import { setupServer } from "msw/node";
import { handlers } from "./mocks/handlers";

export const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
~~~

Para testar um erro só num teste, sobrescreva o handler com ‹server.use›:

~~~ts | testando o caso de erro
import { http, HttpResponse } from "msw";
import { server } from "../vitest.setup";

it("mostra mensagem quando a API cai", async () => {
  server.use(
    http.get("https://api.exemplo.com/sessoes", () => new HttpResponse(null, { status: 500 })),
  );
  // renderize o componente e confira a mensagem de erro na tela
});
~~~

>💡 Os mesmos ‹handlers› podem rodar **no navegador** durante o desenvolvimento (com ‹setupWorker› de ‹msw/browser›), para você construir a tela antes de o backend existir.

## Quando mockar (e quando não)

- **Mocke** fronteiras do sistema: rede, relógio (‹vi.useFakeTimers()›), aleatoriedade, serviços pagos (e-mail, pagamento, IA).
- **Não mocke** o que você está testando, nem detalhes internos do seu próprio código. Mock demais gera testes que passam enquanto o sistema real está quebrado.
- Mocks devem **parecer a realidade**: se a API devolve ‹{ dados: [...] }›, o mock não pode devolver só ‹[...]›.

>! Um teste que mocka tudo testa só os mocks. Se você precisa de cinco ‹vi.fn()› para testar uma função, provavelmente ela faz coisas demais.

## Laboratório

No laboratório, ‹buscarResumo› (o código do topo desta aula) já existe na página e o ‹fetch› real não funciona. Escreva os testes usando ‹vi.fn()› para simular o ‹fetch›. O verificador roda os seus testes contra três versões com bug: uma que soma errado, uma que esquece o usuário na URL e uma que "engole" o erro da API.
`,
  lab: {
    tipo: "js",
    enun: R`A função ‹buscarResumo(usuarioId)› **já existe** nesta página:

~~~js
async function buscarResumo(usuarioId) {
  const res = await fetch("/api/sessoes?usuario=" + usuarioId);
  if (!res.ok) throw new Error("Falha ao carregar sessões");
  const sessoes = await res.json();
  const totalMinutos = sessoes.reduce((s, x) => s + x.minutos, 0);
  return { quantidade: sessoes.length, totalMinutos };
}
~~~

Escreva testes que simulem o ‹fetch› com ‹vi.fn()› (troque com ‹globalThis.fetch = vi.fn()...›). Estão disponíveis: ‹describe›, ‹it›, ‹expect›, ‹vi.fn›, ‹.mockResolvedValue›, ‹toEqual›, ‹toHaveBeenCalledWith›, ‹rejects.toThrow›.

Requisitos:
1. pelo menos **2 testes**, todos passando;
2. um teste de **sucesso** que confere o resumo (‹toEqual›) **e** a URL chamada (‹toHaveBeenCalledWith›);
3. um teste de **erro** (resposta com ‹ok: false›) que confere a rejeição com ‹await expect(...).rejects.toThrow(...)›.

O verificador roda seus testes contra versões com bug; em cada uma, algum teste seu deve falhar.`,
    setup: RUNNER + R`
window.buscarResumo = async function (usuarioId) {
  const res = await fetch("/api/sessoes?usuario=" + usuarioId);
  if (!res.ok) throw new Error("Falha ao carregar sessões");
  const sessoes = await res.json();
  const totalMinutos = sessoes.reduce((s, x) => s + x.minutos, 0);
  return { quantidade: sessoes.length, totalMinutos };
};
window.__bugs = {
  soma: async function (usuarioId) {
    const res = await fetch("/api/sessoes?usuario=" + usuarioId);
    if (!res.ok) throw new Error("Falha ao carregar sessões");
    const sessoes = await res.json();
    return { quantidade: sessoes.length, totalMinutos: Math.max(0, ...sessoes.map(x => x.minutos)) };
  },
  url: async function (usuarioId) {
    const res = await fetch("/api/sessoes");
    if (!res.ok) throw new Error("Falha ao carregar sessões");
    const sessoes = await res.json();
    return { quantidade: sessoes.length, totalMinutos: sessoes.reduce((s, x) => s + x.minutos, 0) };
  },
  engole: async function (usuarioId) {
    const res = await fetch("/api/sessoes?usuario=" + usuarioId);
    if (!res.ok) return { quantidade: 0, totalMinutos: 0 };
    const sessoes = await res.json();
    return { quantidade: sessoes.length, totalMinutos: sessoes.reduce((s, x) => s + x.minutos, 0) };
  }
};
`,
    arquivos: { js: R`describe("buscarResumo", () => {
  it("soma os minutos das sessões do usuário", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ minutos: 30 }, { minutos: 45 }],
    });

    const resumo = await buscarResumo(7);

    // TODO: confira o resumo com toEqual
    // TODO: confira que o fetch foi chamado com "/api/sessoes?usuario=7"
  });

  // TODO: crie um teste para quando a API responde com erro (ok: false)
  // e confira com: await expect(buscarResumo(7)).rejects.toThrow("Falha")
});
` },
    sol: { js: R`describe("buscarResumo", () => {
  it("soma os minutos das sessões do usuário", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ minutos: 30 }, { minutos: 45 }],
    });

    const resumo = await buscarResumo(7);

    expect(resumo).toEqual({ quantidade: 2, totalMinutos: 75 });
    expect(fetch).toHaveBeenCalledWith("/api/sessoes?usuario=7");
  });

  it("lança erro quando a API falha", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false });
    await expect(buscarResumo(7)).rejects.toThrow("Falha");
  });
});
` },
    dica: R`No teste de sucesso: ‹expect(resumo).toEqual({ quantidade: 2, totalMinutos: 75 })› e ‹expect(fetch).toHaveBeenCalledWith("/api/sessoes?usuario=7")›. No de erro: ‹globalThis.fetch = vi.fn().mockResolvedValue({ ok: false })› e depois ‹await expect(buscarResumo(7)).rejects.toThrow("Falha")›.`,
    testes: [
      { d: "Pelo menos 2 testes, todos passando", f: R`const r = await __esperar(); if (r.length < 2) return "Encontrei " + r.length + " teste(s); escreva pelo menos 2."; const f = r.filter(x => !x.ok); return f.length === 0 || "Falharam: " + f.map(x => x.nome + " (" + x.erro + ")").join("; ")` },
      { d: "Pegam o bug da **soma** errada", f: R`const r = await __reexecutar(t.src.js, { buscarResumo: __bugs.soma }); return r.some(x => !x.ok) || "A versão que soma errado passou nos seus testes. Confira o resumo inteiro com toEqual."` },
      { d: "Pegam o bug da **URL** sem o usuário", f: R`const r = await __reexecutar(t.src.js, { buscarResumo: __bugs.url }); return r.some(x => !x.ok) || "A versão que chama /api/sessoes sem ?usuario= passou. Use expect(fetch).toHaveBeenCalledWith(...)."` },
      { d: "Pegam o bug que **engole o erro** da API", f: R`const r = await __reexecutar(t.src.js, { buscarResumo: __bugs.engole }); return r.some(x => !x.ok) || "A versão que ignora ok: false passou. Crie um teste de erro com await expect(...).rejects.toThrow()."` },
    ],
  },
  quiz: [
    { p: "Por que mockar o fetch num teste unitário?", o: ["Para não depender de rede e controlar respostas, inclusive erros", "Para o teste ficar mais bonito", "Porque fetch não funciona em JavaScript", "Porque o Vitest bloqueia acesso à rede"], c: 0, exp: "Com um dublê você controla exatamente o que a \"API\" devolve, incluindo erros raros, e o teste fica rápido e determinístico." },
    { p: "Qual a vantagem do MSW em relação a mockar o fetch diretamente?", o: ["Ele é mais rápido que vi.fn", "Ele substitui o banco de dados", "Ele grava as respostas reais da API para reaproveitar", "Ele intercepta no nível da rede, sem acoplar o teste ao jeito que o código faz a requisição"], c: 3, exp: "O código continua fazendo requisições normais; o MSW responde no lugar do servidor. Trocar a biblioteca de HTTP não quebra os testes, e os mesmos handlers servem para o navegador." },
    { p: "O que acontece se você esquecer o await em expect(p).rejects.toThrow()?", o: ["O teste falha sempre", "Dá erro de sintaxe", "O teste pode terminar antes da conferência e passar sem verificar nada", "O Vitest espera a Promise sozinho, então não faz diferença"], c: 2, exp: "Sem ‹await›, o teste termina antes da Promise ser avaliada. Por isso sempre use ‹await expect(...).rejects...›." },
  ],
  pc: [
    "Instale o MSW: ‹pnpm add -D msw›.",
    "Crie ‹mocks/handlers.ts› e registre o ‹setupServer› no ‹vitest.setup.ts› como na aula.",
    "Escreva um teste de componente que mostra dados da API (com o handler padrão) e outro que mostra a mensagem de erro (com ‹server.use› devolvendo status 500).",
  ],
  links: [
    { t: "Vitest: Mocking", u: "https://vitest.dev/guide/mocking.html" },
    { t: "Vitest: vi (fn, spyOn, stubGlobal)", u: "https://vitest.dev/api/vi.html" },
    { t: "MSW: documentação", u: "https://mswjs.io/docs/" },
    { t: "MSW: integração com Node (setupServer)", u: "https://mswjs.io/docs/integrations/node" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "testes-5",
  t: "Ponta a ponta com Playwright",
  min: 30,
  body: R`
## Um robô usando o seu site

Testes de ponta a ponta (E2E, *end-to-end*) abrem um **navegador de verdade**, acessam o seu sistema rodando e fazem o que um usuário faria: digitar, clicar, navegar, esperar a resposta do servidor. Eles pegam o que os outros testes não pegam: rota quebrada, variável de ambiente faltando, migration não aplicada, CSS que esconde o botão.

O **Playwright** (da Microsoft) é a ferramenta dominante em 2026: controla Chromium, Firefox e WebKit (o motor do Safari), espera os elementos automaticamente, grava vídeo e "trace" de cada passo e roda testes em paralelo.

>⏳ **Antes:** Selenium com WebDriver, testes cheios de ‹sleep(3000)› para "esperar a página carregar", que quebravam toda semana. Muita empresa desistia de E2E.
> **Hoje:** o Playwright espera sozinho o elemento ficar visível e habilitado antes de clicar (*auto-waiting*), e as afirmações ‹expect(...)› tentam de novo até um tempo limite. Sem ‹sleep›.

## Instalação

~~~bash | no projeto
pnpm create playwright
# responda: TypeScript, pasta e2e, GitHub Actions (sim), instalar navegadores (sim)
pnpm exec playwright test          # roda tudo
pnpm exec playwright test --ui     # modo visual, ótimo para depurar
pnpm exec playwright codegen localhost:3000   # grava seus cliques e gera código
~~~

## Configuração para um app Next.js

~~~ts | playwright.config.ts (trecho importante)
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",       // grava o passo a passo quando um teste falha
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
~~~

O bloco ‹webServer› faz o Playwright **subir o servidor sozinho** antes dos testes (e reaproveitar o que já está rodando na sua máquina).

## Um teste E2E

~~~ts | e2e/registrar-sessao.spec.ts
import { test, expect } from "@playwright/test";

test("registra uma sessão de estudo", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Tópico").selectOption({ label: "React" });
  await page.getByLabel("Minutos").fill("45");
  await page.getByRole("button", { name: "Registrar" }).click();

  await expect(page.getByRole("status")).toHaveText("Sessão registrada!");
  await expect(page.getByRole("listitem").filter({ hasText: "React" }).first()).toBeVisible();
});
~~~

Repare como a API se parece com a da Testing Library: ‹getByRole›, ‹getByLabel›, ‹getByText›. São os **locators** recomendados, pelo mesmo motivo: encontram elementos como o usuário encontra. Seletores CSS (‹page.locator(".btn-primary")›) existem, mas quebram com qualquer mudança visual.

>! Parecida, mas não igual: no Playwright, ‹{ name: "registrar" }› acha o botão "Registrar sessão" (ele **ignora maiúsculas e aceita um pedaço** do texto; para exigir o texto inteiro, use ‹{ name: "Registrar", exact: true }›). Na Testing Library é o contrário: ‹getByRole("button", { name: "registrar" })› só acha um botão chamado exatamente "registrar", com as mesmas maiúsculas. E o ‹toContainText› do Playwright diferencia maiúsculas. Os labs seguem as duas regras, conferidas contra as ferramentas de verdade.

## Como o Playwright "enxerga" a página

O bloco abaixo lista os botões e campos da página com o **nome acessível** que um locator usaria. Mude os textos, tire o ‹aria-label› do botão "×" e veja o nome sumir.

~~~live web | o que os locators enxergam
<form>
  <label for="min">Minutos</label>
  <input id="min" type="number">
  <button>Registrar</button>
  <button type="button" aria-label="Fechar">×</button>
</form>
<script>
  document.querySelector("form").addEventListener("submit", e => e.preventDefault());
  for (const b of document.querySelectorAll("button")) {
    const nome = b.getAttribute("aria-label") || b.textContent.trim();
    console.log("getByRole('button', { name: '" + nome + "' })");
  }
  for (const i of document.querySelectorAll("input")) {
    const rotulo = i.labels.length ? i.labels[0].textContent : "(sem label!)";
    console.log("getByLabel('" + rotulo + "')");
  }
</script>
~~~

## Login uma vez só

Quase todo E2E precisa de um usuário logado. Fazer login pela tela em todo teste é lento. O Playwright permite um **projeto de setup** que faz o login uma vez e salva os cookies em arquivo (‹storageState›); os outros testes começam já autenticados.

~~~ts | e2e/auth.setup.ts
import { test as setup, expect } from "@playwright/test";

setup("faz login", async ({ page }) => {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("teste@exemplo.com");
  await page.getByLabel("Senha").fill(process.env.E2E_SENHA!);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Meu diário" })).toBeVisible();
  await page.context().storageState({ path: "e2e/.auth/usuario.json" });
});
~~~

Depois, no ‹playwright.config.ts›, crie um projeto ‹setup› e faça os outros dependerem dele com ‹dependencies: ["setup"]› e ‹use: { storageState: "e2e/.auth/usuario.json" }›. Coloque ‹e2e/.auth› no ‹.gitignore›.

## Boas práticas de E2E

- **Poucos e valiosos.** Cubra os fluxos que dão prejuízo se quebrarem: cadastro, login, a ação principal, pagamento.
- **Banco previsível.** Rode contra um banco de teste que é recriado (migrations + seed) antes da suíte; nunca contra produção.
- **Independentes.** Cada teste cria os dados de que precisa; nada de depender da ordem.
- **Sem sleeps.** Use ‹await expect(locator).toBeVisible()› e deixe o Playwright esperar.
- **Use o trace** quando falhar no CI: ‹pnpm exec playwright show-trace trace.zip› mostra cada passo, com captura de tela, rede e console.

>💡 O instalador do Playwright oferece criar um workflow do GitHub Actions. Aceite: o módulo 12 mostra como juntar lint, testes unitários, build e E2E num pipeline só.
`,
  lab: {
    tipo: "js",
    enun: R`O app de "registrar sessão" já está nesta página: um campo **Tópico** (lista de opções), um campo **Minutos**, o botão **Registrar**, uma mensagem com papel ‹status› e a lista de sessões. Como um servidor de verdade, ele demora um pouco para responder. ‹page.goto("/")› monta o app do zero.

O teste inicial funciona, mas usa seletores CSS (‹#topico›, ‹.btn-primario›) e não confere nada. Reescreva no estilo do Playwright (‹test›, ‹page›, ‹expect›, já disponíveis aqui):

1. pelo menos **2 testes**: um que registra uma sessão de 45 min de React e confere a mensagem **"Sessão registrada!"** e o item na lista; outro que tenta **0 minutos** e confere a mensagem **"Informe os minutos"** e a lista vazia;
2. use **locators como o usuário enxerga** (‹getByRole›, ‹getByLabel›, ‹getByText›), sem ‹page.locator(...)› com CSS;
3. nada de ‹setTimeout› para esperar: ‹await expect(locator)...› já espera.

O verificador roda os seus testes contra duas versões **com bug** (uma que mostra a mensagem mas não põe o item na lista, outra que aceita 0 minutos), em que algum teste precisa falhar, e contra uma versão **só com o visual mudado** (outras classes, ids e divs), em que todos precisam continuar passando.`,
    setup: RUNNER + TL + PW_SHIM + R`
function montar(versao) {
  var raiz = document.getElementById("app");
  if (!raiz) { raiz = document.createElement("div"); raiz.id = "app"; document.body.prepend(raiz); }
  var nova = versao === "visual";
  raiz.innerHTML = nova
    ? '<section class="card"><h1 class="t">Registrar sessão</h1><form class="f2"><div class="linha"><label for="sel-topico-2">Tópico</label><select id="sel-topico-2" class="s"><option>HTML</option><option>CSS</option><option>React</option></select></div><div class="linha"><label for="inp-minutos-2">Minutos</label><input id="inp-minutos-2" class="i" type="number"></div><div class="acoes"><button class="btn btn--azul">Registrar</button></div></form><div class="aviso" role="status"></div><ol class="historico"></ol></section>'
    : '<h2>Registrar sessão</h2><form class="form-sessao"><label for="topico">Tópico</label> <select id="topico"><option>HTML</option><option>CSS</option><option>React</option></select> <label for="min">Minutos</label> <input id="min" class="campo-min" type="number"> <button class="btn-primario">Registrar</button></form><p class="msg" role="status"></p><ul class="sessoes"></ul>';
  var form = raiz.querySelector("form"), sel = raiz.querySelector("select"), min = raiz.querySelector("input");
  var st = raiz.querySelector('[role="status"]'), lista = raiz.querySelector("ul, ol");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var n = Number(min.value), topico = sel.value;
    st.textContent = "";
    window.__dorme(150).then(function () {   /* o "servidor" responde depois de 150 ms */
      if (versao !== "aceitaZero" && !(n > 0)) { st.textContent = "Informe os minutos"; return; }
      st.textContent = "Sessão registrada!";
      if (versao !== "naoLista") { var li = document.createElement("li"); li.textContent = topico + ": " + n + " min"; lista.append(li); }
      min.value = "";
    });
  });
}
window.montarApp = function () { montar("certo"); };
window.__apps = {
  naoLista: function () { montar("naoLista"); },
  aceitaZero: function () { montar("aceitaZero"); },
  visual: function () { montar("visual"); }
};
window.montarApp();
`,
    arquivos: { js: R`// O app está montado nesta página; page.goto("/") monta de novo, do zero.
// test, page e expect funcionam como no @playwright/test.

test("registra uma sessão de estudo", async ({ page }) => {
  await page.goto("/");
  await page.locator("#topico").selectOption("React");
  await page.locator(".campo-min").fill("45");
  await page.locator(".btn-primario").click();
  // TODO: confira a mensagem (papel "status") e o item na lista
});

// TODO: um segundo teste com 0 minutos
` },
    sol: { js: R`test("registra uma sessão de estudo", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Tópico").selectOption("React");
  await page.getByLabel("Minutos").fill("45");
  await page.getByRole("button", { name: "Registrar" }).click();

  await expect(page.getByRole("status")).toHaveText("Sessão registrada!");
  await expect(page.getByRole("listitem").filter({ hasText: "React" })).toHaveCount(1);
});

test("não aceita 0 minutos", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Tópico").selectOption("CSS");
  await page.getByLabel("Minutos").fill("0");
  await page.getByRole("button", { name: "Registrar" }).click();

  await expect(page.getByRole("status")).toHaveText("Informe os minutos");
  await expect(page.getByRole("listitem")).toHaveCount(0);
});
` },
    dica: R`Os campos: ‹page.getByLabel("Tópico")› e ‹page.getByLabel("Minutos")›; o botão: ‹page.getByRole("button", { name: "Registrar" })›. A mensagem: ‹await expect(page.getByRole("status")).toHaveText("Sessão registrada!")›. O item: ‹await expect(page.getByRole("listitem").filter({ hasText: "React" })).toHaveCount(1)›. No teste dos 0 minutos, a lista vazia é ‹toHaveCount(0)›.`,
    testes: [
      { d: "Há pelo menos 2 testes", f: R`const r = await __esperar(); return r.length >= 2 || "Encontrei " + r.length + " teste(s). Escreva pelo menos 2 chamadas de test(...)."` },
      { d: "Todos passam com o app correto", f: R`const r = await __esperar(); const f = r.filter(x => !x.ok); if (!r.length) return "Nenhum teste rodou."; return f.length === 0 || "Com o app correto, estes falharam: " + f.map(x => x.nome + " (" + x.erro + ")").join("; ")` },
      { d: "Sem ‹page.locator(...)› com CSS: só ‹getByRole›, ‹getByLabel› e ‹getByText›", f: R`return !/\.locator\s*\(/.test(t.src.js) || "Ainda há page.locator(...) no seu código. Troque por getByRole, getByLabel ou getByText."` },
      { d: "Sem ‹setTimeout› ou ‹waitForTimeout› para esperar", f: R`return !/setTimeout|waitForTimeout/.test(t.src.js) || "Não espere com tempo fixo: await expect(locator) já tenta de novo até o elemento aparecer."` },
      { d: "Pegam o bug **mensagem sem item na lista**", f: R`const r = await __reexecutar(t.src.js, { montarApp: __apps.naoLista }); return r.some(x => !x.ok) || "Com a versão bugada, todos os seus testes passaram. Confira que o item entra na lista (getByRole('listitem'))."` },
      { d: "Pegam o bug **aceita 0 minutos**", f: R`const r = await __reexecutar(t.src.js, { montarApp: __apps.aceitaZero }); return r.some(x => !x.ok) || "Com a versão bugada, todos os seus testes passaram. Teste 0 minutos e confira a mensagem Informe os minutos."` },
      { d: "Continuam passando com o **visual mudado** (outras classes, ids e divs)", f: R`const r = await __reexecutar(t.src.js, { montarApp: __apps.visual }); if (!r.length) return "Nenhum teste rodou."; const f = r.filter(x => !x.ok); return f.length === 0 || "Só o visual mudou, mas estes falharam: " + f.map(x => x.nome + " (" + x.erro + ")").join("; ") + ". Locators por papel e label não dependem de classes."` },
    ],
  },
  quiz: [
    { p: "O que o \"auto-waiting\" do Playwright faz?", o: ["Espera 3 segundos antes de cada passo", "Espera o elemento estar pronto (visível, habilitado, estável) antes de agir", "Espera o usuário clicar", "Repete o teste até ele passar"], c: 1, exp: "Por isso não se usa ‹sleep› em Playwright: as ações e as afirmações esperam a condição certa até um tempo limite." },
    { p: "Qual locator é o mais recomendado?", o: ["page.getByRole(\"button\", { name: \"Registrar\" })", "page.locator(\".btn-primary\")", "page.locator(\"xpath=//form/div[3]/button\")", "page.locator(\"#botao-3\")"], c: 0, exp: "Locators por papel e nome acessível são resistentes a mudanças de estilo e estrutura, e ainda conferem acessibilidade." },
    { p: "Para que serve o bloco webServer no playwright.config.ts?", o: ["Hospedar o site em produção", "Configurar o banco de dados", "Subir o servidor do app automaticamente antes dos testes", "Simular a rede do usuário"], c: 2, exp: "O Playwright executa o comando (ex.: ‹pnpm dev›), espera a URL responder e só então roda os testes." },
  ],
  pc: [
    "No seu projeto Next.js, rode ‹pnpm create playwright› e aceite instalar os navegadores.",
    "Configure ‹webServer› e ‹baseURL› no ‹playwright.config.ts›.",
    "Use ‹pnpm exec playwright codegen localhost:3000› para gravar um fluxo e compare o código gerado com o desta aula.",
    "Escreva um teste em ‹e2e/› e rode com ‹pnpm exec playwright test --ui›.",
    "Quebre um texto de botão de propósito e veja o teste falhar; abra o relatório com ‹pnpm exec playwright show-report›.",
  ],
  links: [
    { t: "Playwright: Introdução", u: "https://playwright.dev/docs/intro" },
    { t: "Playwright: Locators", u: "https://playwright.dev/docs/locators" },
    { t: "Playwright: Autenticação", u: "https://playwright.dev/docs/auth" },
    { t: "Playwright: Web server", u: "https://playwright.dev/docs/test-webserver" },
    { t: "Playwright: Boas práticas", u: "https://playwright.dev/docs/best-practices" },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "testes-6",
  t: "TDD na prática e o que não testar",
  min: 30,
  body: R`
## Vermelho, verde, refatorar

**TDD** (*Test-Driven Development*, desenvolvimento guiado por testes) inverte a ordem: você escreve o teste **antes** do código. O ciclo é curto e se repete muitas vezes por hora:

1. **Vermelho:** escreva um teste pequeno para um comportamento que ainda não existe. Rode e veja falhar (isso prova que o teste testa alguma coisa).
2. **Verde:** escreva o código **mais simples** que faz o teste passar. Sem enfeite.
3. **Refatorar:** com o teste verde como rede de proteção, melhore nomes, tire duplicação, simplifique. Rode de novo: tem que continuar verde.

O benefício não é só ter testes no final. Escrever o teste antes obriga você a pensar na **interface** (como a função será chamada, o que devolve) e nos **casos** antes de mergulhar na implementação.

>⏳ **Antes:** especificação num documento do Word, código escrito semanas depois, teste manual no fim (se sobrasse tempo).
> **Hoje:** com o Vitest em modo observação, o ciclo vermelho-verde leva segundos. E assistentes de IA são ótimos em sugerir **casos de teste** que você esqueceu; você revisa e decide quais fazem sentido.

## Um ciclo completo

Regra de negócio: no Diário de Estudos (o projeto do módulo 13), queremos mostrar a **sequência** de dias seguidos de estudo, terminando hoje.

**Ciclo 1 (vermelho):** "sem nenhum dia estudado, a sequência é 0". **Verde:** ‹return 0›. Sim, é trapaça proposital: o próximo teste vai forçar a lógica real.

**Ciclo 2 (vermelho):** "só hoje dá 1". **Verde:** ‹return datas.includes(hoje) ? 1 : 0›.

**Ciclo 3 (vermelho):** "três dias seguidos terminando hoje dá 3". Agora precisamos andar para trás no calendário. **Verde:** um laço que volta um dia por vez enquanto a data estiver na lista.

**Ciclo 4 (vermelho):** "dias repetidos contam uma vez". Com o laço, talvez já passe. Se passa de primeira, ótimo: o teste documenta a regra e protege contra regressões.

**Refatorar:** trocar ‹includes› num array por um ‹Set› (consulta mais rápida), extrair a conversão de data. Os testes garantem que nada mudou.

~~~live js | ciclo vermelho → verde
function sequencia(datas, hoje) {
  // versão do ciclo 2: só sabe contar "hoje"
  return datas.includes(hoje) ? 1 : 0;
}

function it(nome, obtido, esperado) {
  console.log((obtido === esperado ? "✓ " : "✗ ") + nome + " (veio " + obtido + ")");
}

it("vazio dá 0", sequencia([], "2026-12-08"), 0);
it("só hoje dá 1", sequencia(["2026-12-08"], "2026-12-08"), 1);
it("três seguidos dá 3", sequencia(["2026-12-06", "2026-12-07", "2026-12-08"], "2026-12-08"), 3);
~~~

O terceiro teste está vermelho de propósito. É o seu próximo passo, e é exatamente o laboratório desta aula.

## Quando TDD brilha (e quando não)

TDD funciona muito bem para **regras de negócio** com entradas e saídas claras: cálculos, validações, transformação de dados, máquinas de estado. Funciona mal quando você ainda está **explorando**: desenhando uma tela, testando uma biblioteca nova, prototipando. Nesses casos, explore primeiro, jogue fora o protótipo e escreva os testes quando o comportamento estabilizar.

Também vale a variação "teste primeiro para bugs": antes de corrigir um bug, escreva o teste que o reproduz (vermelho), corrija (verde). O bug nunca mais volta sem alguém perceber.

## O que NÃO testar

Testes custam: tempo para escrever, tempo para rodar e, principalmente, tempo para **manter**. Evite:

- **Detalhes de implementação:** nome de estado interno, quantas vezes um ‹useEffect› rodou, classes CSS. Se o usuário não percebe, o teste não deveria quebrar quando muda.
- **Código de terceiros:** não teste se o React renderiza, se o Zod valida e-mail ou se o Drizzle monta SQL. Eles já têm testes. Teste o **seu uso** deles (o seu schema rejeita o que deveria?).
- **Código trivial:** um componente que só repassa props, um getter de uma linha. O TypeScript já cobre.
- **Snapshots gigantes:** ‹toMatchSnapshot()› de uma página inteira vira um "aprovar tudo" automático a cada mudança. Use snapshots pequenos, se usar.
- **Coisas que mudam sempre:** textos de marketing, layout exato, cores. Prefira testes visuais específicos (o Playwright tem comparação de capturas) só onde importa.

>! Teste que quebra a cada refatoração, sem que o comportamento mude, é pior do que nenhum teste: ensina o time a ignorar o vermelho.

## Checklist de um teste que vale a pena

- [ ] Descreve um comportamento que alguém se importa em manter
- [ ] Falha se esse comportamento quebrar (você viu ele vermelho alguma vez)
- [ ] Não falha se só a implementação mudar
- [ ] Roda rápido e sempre dá o mesmo resultado
- [ ] O nome explica o que deu errado sem precisar ler o código

## Laboratório: o ciclo completo

Os testes já estão escritos (estão vermelhos). Implemente ‹sequencia(datas, hoje)› até todos ficarem verdes. O verificador ainda roda casos extras que você não vê, como a virada de mês: se a sua implementação "decorou" as respostas, ele percebe.
`,
  lab: {
    tipo: "js",
    enun: R`Implemente ‹sequencia(datas, hoje)›: recebe um array de datas no formato ‹"AAAA-MM-DD"› (dias em que a pessoa estudou, em qualquer ordem, podendo repetir) e a data de hoje. Devolve quantos dias **seguidos** ela estudou **terminando hoje**. Se não estudou hoje, a sequência é ‹0›.

Os testes já estão no código (use-os como especificação; não apague nenhum). Rode, veja o vermelho, implemente, veja o verde, e então refatore.

Dica de datas: ‹new Date("2026-12-08T00:00:00Z")› cria a data em UTC; subtrair ‹86400000› ms volta um dia; ‹data.toISOString().slice(0, 10)› devolve ‹"AAAA-MM-DD"›.`,
    setup: RUNNER,
    arquivos: { js: R`function sequencia(datas, hoje) {
  // TODO: implemente até todos os testes ficarem verdes
  return 0;
}

describe("sequencia de dias estudados", () => {
  it("lista vazia dá 0", () => {
    expect(sequencia([], "2026-12-08")).toBe(0);
  });

  it("só hoje dá 1", () => {
    expect(sequencia(["2026-12-08"], "2026-12-08")).toBe(1);
  });

  it("três dias seguidos terminando hoje dá 3", () => {
    expect(sequencia(["2026-12-06", "2026-12-07", "2026-12-08"], "2026-12-08")).toBe(3);
  });

  it("um buraco interrompe a sequência", () => {
    expect(sequencia(["2026-12-05", "2026-12-07", "2026-12-08"], "2026-12-08")).toBe(2);
  });

  it("dias repetidos contam uma vez", () => {
    expect(sequencia(["2026-12-08", "2026-12-08", "2026-12-07"], "2026-12-08")).toBe(2);
  });

  it("se não estudou hoje, a sequência é 0", () => {
    expect(sequencia(["2026-12-06", "2026-12-07"], "2026-12-08")).toBe(0);
  });
});
` },
    sol: { js: R`const UM_DIA = 86400000;

function sequencia(datas, hoje) {
  const dias = new Set(datas);
  let atual = new Date(hoje + "T00:00:00Z");
  let n = 0;
  while (dias.has(atual.toISOString().slice(0, 10))) {
    n++;
    atual = new Date(atual.getTime() - UM_DIA);
  }
  return n;
}

describe("sequencia de dias estudados", () => {
  it("lista vazia dá 0", () => {
    expect(sequencia([], "2026-12-08")).toBe(0);
  });

  it("só hoje dá 1", () => {
    expect(sequencia(["2026-12-08"], "2026-12-08")).toBe(1);
  });

  it("três dias seguidos terminando hoje dá 3", () => {
    expect(sequencia(["2026-12-06", "2026-12-07", "2026-12-08"], "2026-12-08")).toBe(3);
  });

  it("um buraco interrompe a sequência", () => {
    expect(sequencia(["2026-12-05", "2026-12-07", "2026-12-08"], "2026-12-08")).toBe(2);
  });

  it("dias repetidos contam uma vez", () => {
    expect(sequencia(["2026-12-08", "2026-12-08", "2026-12-07"], "2026-12-08")).toBe(2);
  });

  it("se não estudou hoje, a sequência é 0", () => {
    expect(sequencia(["2026-12-06", "2026-12-07"], "2026-12-08")).toBe(0);
  });
});
` },
    dica: R`Coloque as datas num ‹Set›. Comece em ‹hoje› e, enquanto o conjunto tiver a data atual, some 1 e volte um dia: ‹atual = new Date(atual.getTime() - 86400000)›. Converta para texto com ‹atual.toISOString().slice(0, 10)›.`,
    testes: [
      { d: "Os 6 testes continuam no código", f: R`const r = await __esperar(); return r.length >= 6 || "Encontrei " + r.length + " teste(s). Não apague os testes: eles são a especificação."` },
      { d: "Todos os seus testes estão verdes", f: R`const r = await __esperar(); const f = r.filter(x => !x.ok); return f.length === 0 || "Ainda vermelhos: " + f.map(x => x.nome + " (" + x.erro + ")").join("; ")` },
      { d: "Caso extra: virada de mês (29/11, 30/11, 01/12)", f: R`const v = sequencia(["2026-11-29", "2026-11-30", "2026-12-01"], "2026-12-01"); return v === 3 || "Esperava 3, veio " + v + ". A sua conta de dias funciona na virada do mês?"` },
      { d: "Caso extra: datas fora de ordem e uma sequência longa", f: R`const v = sequencia(["2026-12-08", "2026-12-04", "2026-12-07", "2026-12-05", "2026-12-06", "2026-12-01"], "2026-12-08"); return v === 5 || "Esperava 5, veio " + v + "."` },
    ],
  },
  quiz: [
    { p: "No TDD, por que ver o teste falhar antes de implementar?", o: ["É só tradição", "Para o CI ficar vermelho", "Prova que o teste realmente detecta a ausência do comportamento", "Para medir a cobertura antes da implementação"], c: 2, exp: "Um teste que nunca falhou pode estar testando nada (ex.: sem ‹expect›, ou conferindo a coisa errada). Ver o vermelho primeiro confirma que ele funciona." },
    { p: "Qual destes é um bom candidato a NÃO ser testado?", o: ["Se o React renderiza um componente que só repassa props", "A regra que calcula o valor do frete", "O fluxo de login", "A validação dos dados do formulário de cadastro"], c: 0, exp: "Código trivial e código de terceiros já são cobertos pelo TypeScript e pelos testes das próprias bibliotecas." },
    { p: "Quando TDD costuma funcionar pior?", o: ["Em regras de negócio com entradas e saídas claras", "Na correção de bugs", "Em código que já tem testes de integração", "Na fase de exploração e prototipação, quando o comportamento ainda não está definido"], c: 3, exp: "Enquanto você ainda está descobrindo o que construir, escrever testes primeiro trava a exploração. Explore, depois escreva os testes quando estabilizar." },
  ],
  pc: [
    "Escolha uma regra de negócio de algum sistema seu (ex.: cálculo de prazo, desconto, validação de CPF).",
    "Com ‹pnpm test› em modo observação, faça 4 ou 5 ciclos vermelho-verde-refatorar, um caso por vez.",
    "Peça a um assistente de IA \"que casos de teste estou esquecendo para esta função?\" e avalie as sugestões criticamente.",
  ],
  links: [
    { t: "Vitest: modo watch e filtros", u: "https://vitest.dev/guide/cli.html" },
    { t: "Testing Library: evite detalhes de implementação", u: "https://testing-library.com/docs/guiding-principles" },
    { t: "Vitest: Snapshot", u: "https://vitest.dev/guide/snapshot.html" },
  ],
},

  ]
});
}
