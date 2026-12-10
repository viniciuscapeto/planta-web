// Bateria do mini-Playwright: cada coisa que ele tem (as 5 consultas do page, os 8 métodos do locator e os 5
// matchers, com e sem .not) num caso que passa e num que falha, numa página feita para isso (texto em pedaços,
// elementos escondidos, aria-labelledby, select, um texto que só aparece depois). O conferir.mjs roda tudo no
// mini (jsdom) e no Playwright de verdade e compara caso a caso, e confere que a bateria cobre tudo o que o mini tem.

// a página: o mesmo código monta a tela no Chromium (Playwright de verdade) e no jsdom (o mini, como no lab)
export function montarBateria() {
  document.body.innerHTML = `
<h1>Bateria</h1>
<h2 hidden>Escondido</h2>
<p style="display:none">Texto invisível</p>
<p style="visibility:hidden">Texto sem visibilidade</p>
<button id="salvar">Salvar</button>
<button aria-label="Fechar">X</button>
<button>Remover item</button><button>Remover tudo</button>
<label for="nome">Nome completo</label><input id="nome">
<span id="lbl">Cidade</span><input id="cidade" aria-labelledby="lbl">
<input aria-label="Busca" type="search">
<label for="tema">Tema</label><select id="tema"><option value="c">Claro</option><option value="e">Escuro</option></select>
<p id="saida">Nada   salvo</p>
<ul><li>Arroz <b>5 kg</b></li><li>Feijão 2 kg</li><li>Café</li></ul>
<div class="card"><span>Total:</span> <strong>R$ 10</strong></div>`;
  document.getElementById("salvar").addEventListener("click", () => {
    document.getElementById("saida").textContent = "Salvo: " + document.getElementById("nome").value;
    setTimeout(() => { const p = document.createElement("p"); p.textContent = "Chegou depois"; document.body.append(p); }, 300);
  });
}

export const BATERIA_PW = String.raw`
test("getByRole: pedaço do nome, em minúsculas", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Nome completo").fill("Ana");
  await page.getByRole("button", { name: "salv" }).click();
  await expect(page.locator("#saida")).toHaveText("Salvo: Ana");
});
test("getByRole: exact com o nome inteiro", async ({ page }) => { await page.goto("/"); await expect(page.getByRole("button", { name: "Salvar", exact: true })).toHaveCount(1); });
test("getByRole: exact com pedaço", async ({ page }) => { await page.goto("/"); await expect(page.getByRole("button", { name: "Salv", exact: true })).toHaveCount(1); });
test("getByRole: regex no nome", async ({ page }) => { await page.goto("/"); await expect(page.getByRole("button", { name: /^Remover/ })).toHaveCount(2); });
test("getByRole: nome pelo aria-label", async ({ page }) => { await page.goto("/"); await expect(page.getByRole("button", { name: "Fechar" })).toHaveCount(1); });
test("getByRole: o texto de dentro não é o nome quando há aria-label", async ({ page }) => { await page.goto("/"); await expect(page.getByRole("button", { name: "X", exact: true })).toHaveCount(1); });
test("getByRole: título escondido não conta", async ({ page }) => { await page.goto("/"); await expect(page.getByRole("heading")).toHaveCount(1); });
test("getByRole: searchbox", async ({ page }) => { await page.goto("/"); await expect(page.getByRole("searchbox", { name: "Busca" })).toHaveCount(1); });
test("getByRole: combobox", async ({ page }) => { await page.goto("/"); await expect(page.getByRole("combobox", { name: "Tema" })).toHaveCount(1); });
test("getByRole: modo estrito no click", async ({ page }) => { await page.goto("/"); await page.getByRole("button", { name: "Remover" }).click(); });
test("getByLabel: pelo aria-labelledby", async ({ page }) => { await page.goto("/"); await page.getByLabel("Cidade").fill("Recife"); await expect(page.getByLabel("Cidade")).toHaveValue("Recife"); });
test("getByLabel: pelo aria-label", async ({ page }) => { await page.goto("/"); await page.getByLabel("Busca").fill("react"); await expect(page.getByLabel("Busca")).toHaveValue("react"); });
test("getByLabel: pedaço em minúsculas", async ({ page }) => { await page.goto("/"); await page.getByLabel("nome").fill("Bia"); await expect(page.locator("#nome")).toHaveValue("Bia"); });
test("getByLabel: exact com pedaço", async ({ page }) => { await page.goto("/"); await page.getByLabel("Nome", { exact: true }).fill("Bia"); });
test("getByText: pedaço", async ({ page }) => { await page.goto("/"); await expect(page.getByText("Feijão")).toHaveCount(1); });
test("getByText: exact com pedaço", async ({ page }) => { await page.goto("/"); await expect(page.getByText("Feijão", { exact: true })).toHaveCount(1); });
test("getByText: texto que atravessa um elemento", async ({ page }) => { await page.goto("/"); await expect(page.getByText("Arroz 5 kg")).toHaveCount(1); });
test("getByText: o pedaço de dentro", async ({ page }) => { await page.goto("/"); await expect(page.getByText("5 kg")).toHaveText("5 kg"); });
test("getByText: regex", async ({ page }) => { await page.goto("/"); await expect(page.getByText(/^caf/i)).toHaveCount(1); });
test("getByText: espaços repetidos", async ({ page }) => { await page.goto("/"); await expect(page.getByText("Nada salvo")).toHaveCount(1); });
test("getByText: Total em dois elementos", async ({ page }) => { await page.goto("/"); await expect(page.getByText("Total: R$ 10")).toHaveCount(1); });
test("toBeVisible: display none", async ({ page }) => { await page.goto("/"); await expect(page.getByText("Texto invisível")).toBeVisible(); });
test("not.toBeVisible: display none", async ({ page }) => { await page.goto("/"); await expect(page.getByText("Texto invisível")).not.toBeVisible(); });
test("not.toBeVisible: visibility hidden", async ({ page }) => { await page.goto("/"); await expect(page.getByText("Texto sem visibilidade")).not.toBeVisible(); });
test("toBeVisible: espera o texto que aparece depois", async ({ page }) => { await page.goto("/"); await page.getByRole("button", { name: "Salvar" }).click(); await expect(page.getByText("Chegou depois")).toBeVisible(); });
test("not.toBeVisible: de quem aparece depois", async ({ page }) => { await page.goto("/"); await page.getByRole("button", { name: "Salvar" }).click(); await page.getByText("Chegou depois").textContent(); await expect(page.getByText("Chegou depois")).not.toBeVisible(); });
test("toHaveText: espaços normalizados", async ({ page }) => { await page.goto("/"); await expect(page.locator("#saida")).toHaveText("Nada salvo"); });
test("toHaveText: pedaço não basta", async ({ page }) => { await page.goto("/"); await expect(page.locator("#saida")).toHaveText("Nada"); });
test("toHaveText: regex", async ({ page }) => { await page.goto("/"); await expect(page.locator("#saida")).toHaveText(/salvo$/); });
test("not.toHaveText", async ({ page }) => { await page.goto("/"); await expect(page.locator("#saida")).not.toHaveText("Salvo"); });
test("toContainText: pedaço", async ({ page }) => { await page.goto("/"); await expect(page.locator(".card")).toContainText("R$ 10"); });
test("toContainText: maiúsculas", async ({ page }) => { await page.goto("/"); await expect(page.locator(".card")).toContainText("total"); });
test("toContainText: regex", async ({ page }) => { await page.goto("/"); await expect(page.locator(".card")).toContainText(/R\$ \d+/); });
test("not.toContainText", async ({ page }) => { await page.goto("/"); await expect(page.locator(".card")).not.toContainText("R$ 20"); });
test("toHaveCount", async ({ page }) => { await page.goto("/"); await expect(page.getByRole("listitem")).toHaveCount(3); });
test("not.toHaveCount", async ({ page }) => { await page.goto("/"); await expect(page.getByRole("listitem")).not.toHaveCount(3); });
test("filter com hasText", async ({ page }) => { await page.goto("/"); await expect(page.getByRole("listitem").filter({ hasText: "kg" })).toHaveCount(2); });
test("filter com regex", async ({ page }) => { await page.goto("/"); await expect(page.getByRole("listitem").filter({ hasText: /^feij/i })).toHaveCount(1); });
test("filter em minúsculas", async ({ page }) => { await page.goto("/"); await expect(page.getByRole("listitem").filter({ hasText: "café" })).toHaveCount(1); });
test("first e nth", async ({ page }) => { await page.goto("/"); expect(await page.getByRole("listitem").first().textContent()).toBe("Arroz 5 kg"); expect(await page.getByRole("listitem").nth(1).textContent()).toBe("Feijão 2 kg"); });
test("count", async ({ page }) => { await page.goto("/"); expect(await page.getByRole("listitem").count()).toBe(3); expect(await page.getByText("Não existe").count()).toBe(0); });
test("textContent com vários: modo estrito", async ({ page }) => { await page.goto("/"); await page.getByRole("listitem").textContent(); });
test("click em quem não existe", async ({ page }) => { await page.goto("/"); await page.getByRole("button", { name: "Não existe" }).click(); });
test("fill e toHaveValue", async ({ page }) => { await page.goto("/"); await page.locator("#nome").fill("Caio"); await expect(page.locator("#nome")).toHaveValue("Caio"); });
test("toHaveValue errado", async ({ page }) => { await page.goto("/"); await page.locator("#nome").fill("Caio"); await expect(page.locator("#nome")).toHaveValue("Cai"); });
test("not.toHaveValue", async ({ page }) => { await page.goto("/"); await expect(page.locator("#nome")).not.toHaveValue("x"); });
test("selectOption pelo value", async ({ page }) => { await page.goto("/"); await page.getByLabel("Tema").selectOption("e"); await expect(page.getByLabel("Tema")).toHaveValue("e"); });
test("selectOption pelo texto", async ({ page }) => { await page.goto("/"); await page.getByLabel("Tema").selectOption("Escuro"); await expect(page.getByLabel("Tema")).toHaveValue("e"); });
test("selectOption com label", async ({ page }) => { await page.goto("/"); await page.getByLabel("Tema").selectOption({ label: "Escuro" }); await expect(page.getByLabel("Tema")).toHaveValue("e"); });
test("selectOption com value", async ({ page }) => { await page.goto("/"); await page.getByLabel("Tema").selectOption({ value: "c" }); await expect(page.getByLabel("Tema")).toHaveValue("c"); });
test("selectOption que não existe", async ({ page }) => { await page.goto("/"); await page.getByLabel("Tema").selectOption("Sépia"); });
test("expect de valor comum continua o do Vitest", async ({ page }) => { await page.goto("/"); expect(await page.locator("#saida").textContent()).toBe("Nada   salvo"); });
`;

// tudo o que o mini-Playwright tem: a bateria precisa citar cada nome (como ".nome(")
export const API_PW = {
  page: ["goto", "getByRole", "getByLabel", "getByText", "locator"],
  locator: ["click", "fill", "selectOption", "textContent", "count", "filter", "first", "nth"],
  matchers: ["toBeVisible", "toHaveText", "toContainText", "toHaveCount", "toHaveValue"],
};
