// Bateria do mini-Vitest e da mini-Testing Library: cada coisa que eles têm (cada matcher, com e sem .not,
// resolves e rejects, os ganchos, cada método do vi.fn, cada consulta e cada papel) num caso que passa e num
// que falha, inclusive os casos de canto em que é fácil errar. O conferir.mjs roda tudo no mini e no de verdade
// e compara caso a caso. Também confere que a bateria cobre TUDO o que os minis têm: um matcher novo no mini
// sem caso aqui faz o CI falhar (assim nenhum matcher diverge sem ninguém ver, mesmo que nenhum lab o use).

// ---------- mini-Vitest: cada it() roda no mini (no Node) e no Vitest de verdade; passou ou falhou tem de bater ----------
export const BATERIA_VT = String.raw`
class Ponto { constructor(x) { this.x = x; } }
describe("toBe", () => {
  it("números iguais", () => { expect(1).toBe(1); });
  it("objetos com o mesmo conteúdo", () => { expect({ a: 1 }).toBe({ a: 1 }); });
  it("a mesma referência", () => { const o = { a: 1 }; expect(o).toBe(o); });
  it("NaN é NaN", () => { expect(NaN).toBe(NaN); });
  it("0 e -0", () => { expect(0).toBe(-0); });
  it("not com valores diferentes", () => { expect("a").not.toBe("b"); });
  it("not com valores iguais", () => { expect("a").not.toBe("a"); });
});
describe("toEqual", () => {
  it("objetos aninhados", () => { expect({ a: [1, { b: 2 }] }).toEqual({ a: [1, { b: 2 }] }); });
  it("arrays em outra ordem", () => { expect([1, 2]).toEqual([2, 1]); });
  it("propriedade undefined de um lado só", () => { expect({ a: 1, b: undefined }).toEqual({ a: 1 }); });
  it("propriedade undefined do outro lado", () => { expect({ a: 1 }).toEqual({ a: 1, b: undefined }); });
  it("datas iguais", () => { expect(new Date(1000)).toEqual(new Date(1000)); });
  it("datas diferentes", () => { expect(new Date(1000)).toEqual(new Date(2000)); });
  it("Map diferentes", () => { expect(new Map([["a", 1]])).toEqual(new Map([["a", 2]])); });
  it("Map iguais", () => { expect(new Map([["a", 1]])).toEqual(new Map([["a", 1]])); });
  it("Set diferentes", () => { expect(new Set([1])).toEqual(new Set([2])); });
  it("Set iguais em outra ordem", () => { expect(new Set([1, 2])).toEqual(new Set([2, 1])); });
  it("regex diferentes", () => { expect(/a/).toEqual(/b/); });
  it("classe e objeto comum", () => { expect(new Ponto(1)).toEqual({ x: 1 }); });
  it("array e objeto com as mesmas chaves", () => { expect([1]).toEqual({ 0: 1 }); });
  it("0 e -0", () => { expect(0).toEqual(-0); });
  it("NaN", () => { expect([NaN]).toEqual([NaN]); });
  it("not com objetos diferentes", () => { expect({ a: 1 }).not.toEqual({ a: 2 }); });
});
describe("toStrictEqual", () => {
  it("iguais", () => { expect({ a: [1] }).toStrictEqual({ a: [1] }); });
  it("propriedade undefined de um lado só", () => { expect({ a: 1, b: undefined }).toStrictEqual({ a: 1 }); });
  it("classe e objeto comum", () => { expect(new Ponto(1)).toStrictEqual({ x: 1 }); });
  it("array com buraco", () => { expect([, 1]).toStrictEqual([undefined, 1]); });
  it("not", () => { expect({ a: 1 }).not.toStrictEqual({ a: 1, b: undefined }); });
});
describe("verdadeiro, falso, null e undefined", () => {
  it("toBeTruthy com []", () => { expect([]).toBeTruthy(); });
  it("toBeTruthy com 0", () => { expect(0).toBeTruthy(); });
  it("toBeFalsy com texto vazio", () => { expect("").toBeFalsy(); });
  it("toBeFalsy com '0'", () => { expect("0").toBeFalsy(); });
  it("not.toBeTruthy com null", () => { expect(null).not.toBeTruthy(); });
  it("toBeNull com undefined", () => { expect(undefined).toBeNull(); });
  it("toBeNull com null", () => { expect(null).toBeNull(); });
  it("toBeUndefined com null", () => { expect(null).toBeUndefined(); });
  it("toBeUndefined com undefined", () => { expect(undefined).toBeUndefined(); });
  it("toBeDefined com null", () => { expect(null).toBeDefined(); });
  it("toBeDefined com undefined", () => { expect(undefined).toBeDefined(); });
  it("not.toBeDefined com undefined", () => { expect(undefined).not.toBeDefined(); });
});
describe("toContain e toHaveLength", () => {
  it("pedaço de texto", () => { expect("planta web").toContain("ta w"); });
  it("item de array", () => { expect([1, 2, 3]).toContain(2); });
  it("objeto igual mas outra referência", () => { expect([{ a: 1 }]).toContain({ a: 1 }); });
  it("NaN no array", () => { expect([NaN]).toContain(NaN); });
  it("texto que não está", () => { expect("abc").toContain("d"); });
  it("not com item ausente", () => { expect([1]).not.toContain(2); });
  it("toContain em null", () => { expect(null).toContain(1); });
  it("toHaveLength de texto", () => { expect("abc").toHaveLength(3); });
  it("toHaveLength de array errado", () => { expect([1, 2]).toHaveLength(3); });
  it("toHaveLength de objeto sem length", () => { expect({ a: 1 }).toHaveLength(1); });
  it("not.toHaveLength", () => { expect([1]).not.toHaveLength(2); });
});
describe("comparações de número", () => {
  it("toBeGreaterThan", () => { expect(3).toBeGreaterThan(2); });
  it("toBeGreaterThan no limite", () => { expect(2).toBeGreaterThan(2); });
  it("toBeGreaterThanOrEqual no limite", () => { expect(2).toBeGreaterThanOrEqual(2); });
  it("toBeLessThan", () => { expect(1).toBeLessThan(2); });
  it("toBeLessThan no limite", () => { expect(2).toBeLessThan(2); });
  it("toBeLessThanOrEqual no limite", () => { expect(2).toBeLessThanOrEqual(2); });
  it("not.toBeGreaterThan", () => { expect(1).not.toBeGreaterThan(2); });
  it("texto em vez de número", () => { expect("10").toBeGreaterThan(9); });
  it("undefined em vez de número", () => { expect(undefined).not.toBeLessThan(1); });
});
describe("toMatch", () => {
  it("regex", () => { expect("2h 30min").toMatch(/^\d+h \d+min$/); });
  it("texto é pedaço", () => { expect("2h 30min").toMatch("30m"); });
  it("regex que não casa", () => { expect("abc").toMatch(/d/); });
  it("not.toMatch", () => { expect("abc").not.toMatch(/d/); });
  it("número em vez de texto", () => { expect(123).toMatch(/2/); });
});
describe("toThrow", () => {
  const falha = () => { throw new TypeError("Duração inválida: -5"); };
  it("sem argumento", () => { expect(falha).toThrow(); });
  it("pedaço da mensagem", () => { expect(falha).toThrow("inválida"); });
  it("mensagem errada", () => { expect(falha).toThrow("outra"); });
  it("regex", () => { expect(falha).toThrow(/-\d/); });
  it("a classe do erro", () => { expect(falha).toThrow(TypeError); });
  it("outra classe", () => { expect(falha).toThrow(RangeError); });
  it("objeto Error com a mesma mensagem", () => { expect(falha).toThrow(new Error("Duração inválida: -5")); });
  it("objeto Error com outra mensagem", () => { expect(falha).toThrow(new Error("outra")); });
  it("objeto Error com um pedaço da mensagem", () => { expect(falha).toThrow(new Error("inválida")); });
  it("objeto Error igual ao lançado (mesma classe e mensagem)", () => { expect(falha).toThrow(new TypeError("Duração inválida: -5")); });
  it("função que não lança", () => { expect(() => 1).toThrow(); });
  it("valor em vez de função", () => { expect(1).toThrow(); });
  it("not.toThrow sem erro", () => { expect(() => 1).not.toThrow(); });
  it("not.toThrow com erro", () => { expect(falha).not.toThrow(); });
  it("not.toThrow com outra mensagem", () => { expect(falha).not.toThrow("outra"); });
  it("lança um texto", () => { expect(() => { throw "texto solto"; }).toThrow("solto"); });
});
describe("mocks", () => {
  it("vi.fn com implementação e mock.calls", () => { const f = vi.fn(x => x * 2); expect(f(2)).toBe(4); expect(f.mock.calls).toEqual([[2]]); });
  it("mock.results guarda o tipo e o valor", () => { const f = vi.fn(() => 7); f(); expect(f.mock.results[0].value).toBe(7); });
  it("mock.results é um objeto, não o valor", () => { const f = vi.fn(() => 7); f(); expect(f.mock.results[0]).toBe(7); });
  it("mockImplementation", () => { const f = vi.fn().mockImplementation(() => "x"); expect(f()).toBe("x"); });
  it("mockReturnValue", () => { const f = vi.fn().mockReturnValue(3); expect(f() + f()).toBe(6); });
  it("mockResolvedValue", async () => { const f = vi.fn().mockResolvedValue("ok"); expect(await f()).toBe("ok"); });
  it("mockRejectedValue", async () => { const f = vi.fn().mockRejectedValue(new Error("caiu")); await expect(f()).rejects.toThrow("caiu"); });
  it("mockClear zera as chamadas", () => { const f = vi.fn(); f(1); f.mockClear(); expect(f).not.toHaveBeenCalled(); });
  it("toHaveBeenCalled sem chamada", () => { const f = vi.fn(); expect(f).toHaveBeenCalled(); });
  it("toHaveBeenCalledTimes", () => { const f = vi.fn(); f(); f(); expect(f).toHaveBeenCalledTimes(2); });
  it("toHaveBeenCalledTimes errado", () => { const f = vi.fn(); f(); expect(f).toHaveBeenCalledTimes(2); });
  it("not.toHaveBeenCalledTimes", () => { const f = vi.fn(); f(); expect(f).not.toHaveBeenCalledTimes(2); });
  it("toHaveBeenCalledWith com objeto", () => { const f = vi.fn(); f({ id: 1 }, "a"); expect(f).toHaveBeenCalledWith({ id: 1 }, "a"); });
  it("toHaveBeenCalledWith com argumento a menos", () => { const f = vi.fn(); f(1, 2); expect(f).toHaveBeenCalledWith(1); });
  it("toHaveBeenCalledWith com undefined a mais", () => { const f = vi.fn(); f(1, undefined); expect(f).toHaveBeenCalledWith(1); });
  it("not.toHaveBeenCalledWith", () => { const f = vi.fn(); f(1); expect(f).not.toHaveBeenCalledWith(2); });
  it("toHaveBeenCalled numa função comum", () => { expect(() => 1).toHaveBeenCalled(); });
  it("vi.spyOn chama a original", () => { const o = { soma: (a, b) => a + b }; const s = vi.spyOn(o, "soma"); expect(o.soma(1, 2)).toBe(3); expect(s).toHaveBeenCalledWith(1, 2); });
  it("mockRestore devolve a original", () => { const o = { f: () => 1 }; const orig = o.f; const s = vi.spyOn(o, "f"); s.mockRestore(); expect(o.f).toBe(orig); });
});
describe("promises", () => {
  const vai = v => Promise.resolve(v), cai = m => Promise.reject(new Error(m));
  it("resolves.toEqual", async () => { await expect(vai({ a: 1 })).resolves.toEqual({ a: 1 }); });
  it("resolves.toBe errado", async () => { await expect(vai(1)).resolves.toBe(2); });
  it("resolves numa promise rejeitada", async () => { await expect(cai("x")).resolves.toBe(1); });
  it("rejects.toThrow", async () => { await expect(cai("Falha na API")).rejects.toThrow("Falha"); });
  it("rejects.toThrow com a classe", async () => { await expect(cai("x")).rejects.toThrow(Error); });
  it("rejects numa promise resolvida", async () => { await expect(vai(1)).rejects.toThrow(); });
  it("rejects.toThrow com outra mensagem", async () => { await expect(cai("a")).rejects.toThrow("b"); });
  it("teste async que rejeita", async () => { await cai("sem expect"); });
});
describe("ganchos", () => {
  let n = 0;
  beforeEach(() => { n = 10; });
  afterEach(() => { n = -1; });
  it("beforeEach roda antes", () => { expect(n).toBe(10); n = 99; });
  it("e roda de novo antes do próximo", () => { expect(n).toBe(10); });
});
describe("escopo dos ganchos", () => {
  beforeEach(() => { globalThis.__marca = "rodou o beforeEach do describe"; });
  afterEach(() => { globalThis.__marca = "limpo"; });
  it("dentro do describe", () => { expect(globalThis.__marca).toBe("rodou o beforeEach do describe"); });
});
it("fora do describe, o beforeEach dele não roda", () => { expect(globalThis.__marca).toBe("limpo"); });
describe("afterEach depois de uma falha", () => {
  afterEach(() => { globalThis.__limpo = true; });
  it("falha de propósito", () => { globalThis.__limpo = false; expect(1).toBe(2); });
});
it("o afterEach rodou mesmo com a falha", () => { expect(globalThis.__limpo).toBe(true); });
test("test é o mesmo que it", () => { expect(1 + 1).toBe(2); });
describe("nível 1", () => { describe("nível 2", () => { it("nomes aninhados", () => { expect(true).toBe(true); }); }); });
`;

// tudo o que o mini-Vitest tem: a bateria precisa citar cada nome (como ".nome(" no código acima)
export const API_VT = {
  matchers: ["toBe", "toEqual", "toStrictEqual", "toBeTruthy", "toBeFalsy", "toBeNull", "toBeUndefined", "toBeDefined", "toContain", "toHaveLength",
    "toBeGreaterThan", "toBeGreaterThanOrEqual", "toBeLessThan", "toBeLessThanOrEqual", "toMatch", "toThrow", "toHaveBeenCalled", "toHaveBeenCalledTimes", "toHaveBeenCalledWith"],
  expect: ["not", "resolves", "rejects"],
  globais: ["describe", "it", "test", "beforeEach", "afterEach", "vi", "expect"],
  vi: ["fn", "spyOn"],
  mock: ["mockImplementation", "mockReturnValue", "mockResolvedValue", "mockRejectedValue", "mockClear", "mockRestore", "mock"],
};

// ---------- mini-Testing Library: cada consulta no mesmo HTML, com a mini e com a de verdade ----------
// O resultado é um resumo do que a consulta achou (quantos, a tag e o texto do primeiro) ou "erro".
export const HTML_TL = String.raw`
<h1>Planta Web</h1>
<h2 hidden>Escondido</h2>
<div role="heading" aria-level="3">Seção</div>
<button>Adicionar</button>
<button aria-label="Fechar janela">X</button>
<button><img src="data:," alt="Lixeira"></button>
<button style="display:none">Invisível</button>
<button>Remover HTML</button><button>Remover CSS</button>
<div role="button" tabindex="0">Div botão</div>
<input type="submit" value="Enviar">
<input type="button" value="Cancelar">
<button role="tab">Aba</button>
<label for="nome">Nome</label><input id="nome" type="text">
<label>E-mail <input type="email"></label>
<input aria-label="Busca" type="search">
<span id="r1">Senha</span><input type="password" aria-labelledby="r1">
<span id="t1">Telefone</span><span id="t2">celular</span><input type="tel" aria-labelledby="t1 t2">
<input type="url" aria-label="Site">
<input type="number" aria-label="Minutos">
<input placeholder="Só placeholder">
<input title="Só title">
<textarea aria-label="Anotações"></textarea>
<label for="tema">Tema</label><select id="tema"><option>Claro</option></select>
<label><input type="checkbox"> Concluído</label>
<a href="/aulas">Aulas</a>
<a>Sem href</a>
<ul><li>Um</li><li>Dois</li></ul>
<li>Solto</li>
<div role="list"><div role="listitem">Item ARIA</div></div>
`;
export const CONSULTAS_TL = [
  ["queryAllByRole", "heading"], ["queryByRole", "heading", { name: "Planta Web" }], ["queryByRole", "heading", { name: "Escondido" }],
  ["queryByRole", "heading", { name: "Seção" }], ["queryByRole", "heading", { name: "planta web" }], ["queryByRole", "heading", { name: /planta/i }],
  ["queryAllByRole", "button"], ["queryByRole", "button", { name: "Adicionar" }], ["queryByRole", "button", { name: "Fechar janela" }],
  ["queryByRole", "button", { name: "X" }], ["queryByRole", "button", { name: "Lixeira" }], ["queryByRole", "button", { name: "Invisível" }],
  ["queryByRole", "button", { name: /Remover/ }], ["queryAllByRole", "button", { name: /Remover/ }], ["queryByRole", "button", { name: "Div botão" }],
  ["queryByRole", "button", { name: "Enviar" }], ["queryByRole", "button", { name: "Cancelar" }], ["queryByRole", "button", { name: "Aba" }],
  ["queryByRole", "tab", { name: "Aba" }], ["queryByRole", "button", { name: "Adic" }],
  ["queryAllByRole", "textbox"], ["queryByRole", "textbox", { name: "Nome" }], ["queryByRole", "textbox", { name: "E-mail" }],
  ["queryByRole", "searchbox", { name: "Busca" }], ["queryByRole", "textbox", { name: "Busca" }], ["queryByRole", "textbox", { name: "Senha" }],
  ["queryByRole", "textbox", { name: "Telefone celular" }], ["queryByRole", "textbox", { name: "Site" }], ["queryByRole", "spinbutton", { name: "Minutos" }],
  ["queryByRole", "textbox", { name: "Minutos" }], ["queryByRole", "textbox", { name: "Só placeholder" }], ["queryByRole", "textbox", { name: "Só title" }],
  ["queryByRole", "textbox", { name: "Anotações" }], ["queryByRole", "combobox", { name: "Tema" }],
  ["queryByRole", "checkbox", { name: "Concluído" }], ["queryAllByRole", "checkbox"],
  ["queryAllByRole", "link"], ["queryByRole", "link", { name: "Aulas" }], ["queryByRole", "link", { name: "Sem href" }],
  ["queryAllByRole", "list"], ["queryAllByRole", "listitem"], ["queryByRole", "listitem", { name: "Item ARIA" }],
  ["queryByLabelText", "Nome"], ["queryByLabelText", "nome"], ["queryByLabelText", "E-mail"], ["queryByLabelText", "Busca"], ["queryByLabelText", "Senha"],
  ["queryByLabelText", "Telefone celular"], ["queryByLabelText", "Tema"], ["queryByLabelText", "Concluído"], ["queryByLabelText", "Só placeholder"],
  ["queryByLabelText", "Só title"], ["queryByLabelText", /mail/], ["queryByLabelText", "Nom"],
];
export const API_TL = ["queryAllByRole", "queryByRole", "queryByLabelText", "nomeAcessivel"];
export const PAPEIS_TL = ["button", "textbox", "searchbox", "spinbutton", "combobox", "list", "listitem", "heading", "checkbox", "link"];
