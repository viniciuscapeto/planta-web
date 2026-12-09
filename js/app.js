/* Planta Web: aplicação (rotas e páginas) */
"use strict";
(() => {
const { el, esc, md, inline, P } = PW;
const $ = s => document.querySelector(s);
const app = $("#app");
const HUB = "https://viniciuscapeto.github.io/";

/* ---------- catálogo de aulas ---------- */
const MODS = (window.MODULOS || []).slice().sort((a, b) => a.n - b.n);
const MOD = {}, AULA = {}, ORDEM = [];
for (const m of MODS) { MOD[m.id] = m; for (const a of m.aulas) { a.mod = m; AULA[a.id] = a; ORDEM.push(a); } }
const zonaDe = a => a.zona || a.mod.zona;
const feita = id => !!P.d.feitas[id];
const progMod = m => { const t = m.aulas.length, f = m.aulas.filter(a => feita(a.id)).length; return { t, f, pct: t ? f / t : 0 }; };
const proxima = () => ORDEM.find(a => !feita(a.id));
const aulasDaZona = z => ORDEM.filter(a => zonaDe(a) === z);
const minutosFeitos = () => ORDEM.filter(a => feita(a.id)).reduce((s, a) => s + (a.min || 0), 0);
const fmtH = min => min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? " " + (min % 60) + " min" : ""}`;

/* ---------- roteador ---------- */
const TITULO = document.title;
const ROTAS = {"": inicio, inicio, planta, simulador, tempo, plano, aulas, aula, dicionario, revisar };
function ir() {
  const [rota, ...resto] = location.hash.replace(/^#\/?/, "").split("/");
  const [nome, qs] = rota.split("?");
  const params = new URLSearchParams(qs || (resto.join("/").split("?")[1] || ""));
  const arg = decodeURIComponent((resto.join("/").split("?")[0]) || "");
  const f = ROTAS[nome] || inicio;
  document.querySelectorAll(".nav a").forEach(a => a.classList.toggle("on", a.dataset.r === (nome === "aula" ? "aulas" : nome || "inicio")));
  app.replaceChildren();
  app.className = "";
  document.title = TITULO;
  f(arg, params);
  pintaNavRev();
  PW.redimensionar(app);
  window.scrollTo(0, 0);
}
addEventListener("hashchange", ir);

/* ---------- desenho do logo/hero ---------- */
function heroSvg() {
  const s = `<svg class="hero-svg" viewBox="0 0 520 380" role="img" aria-label="Desenho técnico de uma aplicação: navegador, servidor e banco de dados">
  <g fill="none" stroke="#8cc4ff" stroke-width="1.5">
    <rect class="tr" x="10" y="20" width="220" height="200" rx="4"/>
    <rect class="tr" x="290" y="20" width="220" height="140" rx="4"/>
    <rect class="tr" x="290" y="200" width="220" height="90" rx="4"/>
    <rect class="tr" x="10" y="250" width="220" height="110" rx="4"/>
    <rect class="tr" x="28" y="56" width="88" height="44"/><rect class="tr" x="126" y="56" width="88" height="44"/>
    <rect class="tr" x="28" y="112" width="186" height="44"/><rect class="tr" x="28" y="168" width="186" height="34"/>
    <rect class="tr" x="306" y="56" width="90" height="44"/><rect class="tr" x="406" y="56" width="90" height="44"/>
    <rect class="tr" x="306" y="110" width="190" height="34"/>
    <ellipse class="tr" cx="400" cy="232" rx="60" ry="12"/><path class="tr" d="M340 232 V268 A60 12 0 0 0 460 268 V232"/>
  </g>
  <g stroke="#ffc94d" stroke-width="1.6" fill="none" stroke-dasharray="6 6"><path d="M230 110 H290"><animate attributeName="stroke-dashoffset" from="0" to="-24" dur="1s" repeatCount="indefinite"/></path><path d="M400 160 V200"><animate attributeName="stroke-dashoffset" from="0" to="-24" dur="1s" repeatCount="indefinite"/></path><path d="M120 250 V220"/></g>
  <g font-family="JetBrains Mono, monospace" font-size="10" fill="#9fbbd9" letter-spacing="1.5">
    <text x="18" y="40">NAVEGADOR</text><text x="298" y="40">SERVIDOR</text><text x="298" y="194">DADOS</text><text x="18" y="270">OFICINA</text>
  </g>
  <g font-family="Space Grotesk, sans-serif" font-size="13" font-weight="700" fill="#e8f3ff">
    <text x="40" y="83">HTML</text><text x="140" y="83">CSS</text><text x="40" y="139">Componentes React</text><text x="40" y="190">Estado</text>
    <text x="318" y="83">Render</text><text x="418" y="83">API</text><text x="318" y="132">Acesso a dados</text><text x="372" y="256">Postgres</text>
    <text x="30" y="300">TypeScript · Vite · Git</text><text x="30" y="326">Testes · Deploy</text>
  </g>
  <g font-family="JetBrains Mono, monospace" font-size="10" fill="#ffdd8a"><text x="236" y="104">HTTP</text><text x="406" y="184">SQL</text></g>
  <g font-family="JetBrains Mono, monospace" font-size="9" fill="#9fbbd9"><rect x="290" y="310" width="220" height="50" fill="#0c2340" stroke="#5d9ee6"/><text x="300" y="328">PROJETO  APLICAÇÃO WEB MODERNA</text><text x="300" y="345">FOLHA 01/01 · REV. 2026 · ESC 1:1</text></g>
  </svg>`;
  return el("div", { html: s });
}

/* ================= INÍCIO ================= */
function inicio() {
  app.className = "bp";
  const w = el("div", { class: "wrap" });
  const prox = proxima();
  const feitas = ORDEM.filter(a => feita(a.id)).length;
  const labs = Object.keys(P.d.labs).length;
  w.append(el("section", { class: "hero" },
    el("div", {},
      el("div", { class: "eyebrow" }, "Frontend · Full stack · 2026"),
      el("h1", { html: "A web moderna, <em>desenhada camada por camada</em>." }),
      el("p", { class: "lead" }, "Uma planta técnica de uma aplicação de verdade, do HTML ao deploy. Explore cada cômodo, veja como a página chega à tela, compare o jeito antigo com o de hoje e aprenda com laboratórios que rodam React, TypeScript e até PostgreSQL aqui no navegador."),
      el("div", { class: "acoes" },
        prox ? el("a", { class: "btn amber", href: `#/aula/${prox.id}` }, feitas ? `▶ Continuar: ${prox.t}` : "▶ Começar a primeira aula") : el("a", { class: "btn amber", href: "#/aulas" }, "Ver as aulas"),
        el("a", { class: "btn linha", href: "#/planta" }, "Explorar a planta"),
        el("a", { class: "btn linha", href: "#/plano" }, "Montar meu plano")),
      el("div", { class: "stats" },
        el("div", {}, el("b", {}, `${feitas}/${ORDEM.length}`), "aulas concluídas"),
        el("div", {}, el("b", {}, String(labs)), "laboratórios feitos"),
        el("div", {}, el("b", {}, fmtH(minutosFeitos())), "de estudo"),
        el("div", {}, el("b", {}, String(MODS.length)), "módulos"))),
    heroSvg()));

  const cards = [
    ["01 · PLANTA", "A planta da aplicação", "Clique em cada cômodo: o que é, por que existe, o que se usa em 2026 e o que se usava antes.", "#/planta"],
    ["02 · SIMULADOR", "Como a página chega à tela", "CSR, SSR, SSG, ISR e Server Components animados, passo a passo, com métricas.", "#/simulador"],
    ["03 · MÁQUINA DO TEMPO", "De 2004 a 2026", "A mesma lista de tarefas escrita em PHP, jQuery, AngularJS, React e Next.js com Server Actions.", "#/tempo"],
    ["04 · PLANO", "Seu plano de estudos", "8 fases com projeto prático, calculadas pelo seu ritmo semanal e pelo seu perfil.", "#/plano"],
    ["05 · AULAS", "Aulas com laboratório", "Explicação, código editável e exercícios com correção automática.", "#/aulas"],
    ["06 · DICIONÁRIO", "Você conhecia → hoje se usa", "Tradução rápida do vocabulário antigo para o moderno.", "#/dicionario"],
  ];
  w.append(el("div", { class: "cards" }, cards.map(([i, b, s, h]) => el("a", { class: "card-bp", href: h }, el("i", {}, i), el("b", {}, b), el("span", {}, s)))));

  const perf = el("section", { class: "perfil" }, el("h3", {}, "De onde você vem?"), el("p", { class: "lead", style: "font-size:15px;margin:0" }, "Isso ajusta o plano de estudos (o que dá para revisar rápido e quanto tempo reservar)."));
  const opcs = el("div", { class: "opcs" });
  const pintaPerf = () => opcs.querySelectorAll(".opc").forEach(b => b.classList.toggle("on", b.dataset.p === (P.d.plano.perfil || "exdev")));
  PW.PERFIS.forEach(p => opcs.append(el("button", { class: "opc", "data-p": p.id, onclick: () => { P.d.plano.perfil = p.id; P.salvar(); pintaPerf(); } }, p.nome, el("small", {}, p.desc))));
  perf.append(opcs); pintaPerf();
  w.append(perf);
  w.append(el("p", { class: "rodape" }, "Planta Web · feito para estudar no seu ritmo. O progresso fica salvo neste navegador. ", el("a", { href: HUB }, "Ver todos os estudos ↗")));
  app.append(w);
}

/* ================= PLANTA ================= */
const COR_SALA = { cliente: "var(--line)", rede: "var(--amber)", servidor: "var(--lilac)", oficina: "var(--mint)", dados: "var(--coral)", entrega: "var(--amber2)" };
function planta(_, params) {
  app.className = "bp";
  const w = el("div", { class: "wrap" });
  w.append(el("div", { class: "eyebrow" }, "Folha 01 · Planta da aplicação"),
    el("h1", {}, "A planta de uma aplicação web moderna"),
    el("p", { class: "lead" }, "Cada retângulo é uma parte de um app full stack. Clique para ver o que é, as ferramentas de hoje, o jeito antigo e as aulas que cobrem aquele cômodo. A barrinha verde mostra o seu progresso."));
  const fil = el("div", { class: "filtros", role: "group", "aria-label": "Filtrar por fase" });
  const fases = [{ n: -1, nome: "Tudo" }, ...PW.FASES];
  fases.forEach(f => fil.append(el("button", { "data-f": f.n, onclick: () => filtrar(f.n) }, f.n < 0 ? "Tudo" : `Fase ${f.n} · ${f.nome}`)));
  w.append(fil);

  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 1200 860");
  svg.setAttribute("class", "planta-svg");
  svg.setAttribute("role", "group");
  svg.setAttribute("aria-label", "Planta da aplicação");
  let h = "";
  h += `<defs><marker id="seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#ffc94d"/></marker></defs>`;
  for (const s of PW.SALAS) h += `<rect class="sala" x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="6"/><text class="sala-rot" x="${s.x + 14}" y="${s.y + 24}">${s.rot}</text>`;
  /* cotas (linhas de medida, puro charme de planta) */
  h += `<path class="cota" d="M30 30 H530 M30 24 V36 M530 24 V36"/><text class="cota-rot" x="240" y="22">cliente · roda no navegador</text>`;
  h += `<path class="cota" d="M700 30 H1170 M700 24 V36 M1170 24 V36"/><text class="cota-rot" x="880" y="22">servidor · roda na nuvem</text>`;
  for (const f of PW.FLUXOS) {
    h += `<path class="fluxo" d="${f.d}" marker-end="url(#seta)"/>`;
  }
  h += `<text class="cota-rot" x="560" y="320">HTTP</text><text class="cota-rot" x="812" y="512">SQL</text><text class="cota-rot" x="652" y="790">git push → CI → deploy</text><text class="cota-rot" x="1058" y="490">publica</text>`;
  for (const z of PW.ZONAS) {
    const as = aulasDaZona(z.zonaAulas || z.id), tot = as.length, ok = as.filter(a => feita(a.id)).length;
    const bw = z.w - 24;
    h += `<g class="zona" data-z="${z.id}" tabindex="0" role="button" aria-label="${esc(z.nome)}: ${esc(z.sub)}">`;
    h += `<rect class="z" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="5"/>`;
    if (z.vertical) {
      h += `<text class="z-nome" x="${z.x + z.w / 2}" y="${z.y + 34}" text-anchor="middle">${esc(z.nome)}</text>`;
      z.sub.split(" · ").forEach((p, i) => h += `<text class="z-sub" x="${z.x + z.w / 2}" y="${z.y + 56 + i * 15}" text-anchor="middle">${esc(p)}</text>`);
    } else {
      h += `<text class="z-nome" x="${z.x + 12}" y="${z.y + 26}">${esc(z.nome)}</text>`;
      h += `<text class="z-sub" x="${z.x + 12}" y="${z.y + 44}">${esc(z.sub)}</text>`;
    }
    if (tot) {
      const by = z.y + z.h - 14;
      h += `<rect class="z-bar" x="${z.x + 12}" y="${by}" width="${bw}" height="4" rx="2"/><rect class="z-barf" x="${z.x + 12}" y="${by}" width="${bw * ok / tot}" height="4" rx="2"/>`;
      if (!z.vertical) h += `<text class="z-sub" x="${z.x + z.w - 12}" y="${z.y + 26}" text-anchor="end">${ok}/${tot}</text>`;
    }
    h += `</g>`;
  }
  h += `<g class="carimbo"><rect x="850" y="778" width="320" height="66"/><text class="ct" x="864" y="800">Aplicação web moderna</text><text x="864" y="818">PLANTA WEB · FOLHA 01 · REV. 2026</text><text x="864" y="834">ESCALA 1:1 · DESENHO: VOCÊ</text></g>`;
  svg.innerHTML = h;

  const painel = el("aside", { class: "painel", "aria-live": "polite", tabindex: "-1" });
  /* celular: cartões de zonas agrupados por sala (o SVG fica opcional, com rolagem horizontal) */
  const lista = el("div", { class: "zonas-lista" }, PW.SALAS.map(s => {
    const zs = PW.ZONAS.filter(z => z.sala === s.id);
    if (!zs.length) return null;
    return el("section", { class: "zl-sala", style: `--cor:${COR_SALA[s.id] || "var(--line)"}` },
      el("h3", {}, s.rot),
      el("div", { class: "zl-grade" }, zs.map(z => {
        const as = aulasDaZona(z.zonaAulas || z.id), tot = as.length, ok = as.filter(a => feita(a.id)).length;
        return el("button", { class: "zl-card", "data-z": z.id, onclick: () => mostrar(z.id, true) },
          el("b", {}, z.nome), el("small", {}, z.sub),
          tot ? el("span", { class: "zl-prog", title: `${ok}/${tot} aulas` }, el("i", { style: `width:${ok / tot * 100}%` })) : null,
          tot ? el("span", { class: "zl-n" }, `${ok}/${tot}`) : null);
      })));
  }));
  const svgBox = el("div", { class: "planta-svg-box" }, svg);
  const btnSvg = el("button", { class: "btn linha small ver-svg", onclick: () => { const v = svgBox.classList.toggle("aberto"); btnSvg.textContent = v ? "Esconder o desenho da planta" : "Ver o desenho da planta (role para o lado →)"; } }, "Ver o desenho da planta (role para o lado →)");
  const grid = el("div", { class: "planta-grid" }, el("div", {}, lista, btnSvg, svgBox, el("div", { class: "legenda" }, el("span", {}, "fluxo de dados"), " ▮ verde = seu progresso na zona")), painel);
  w.append(grid);
  app.append(w);
  const estreito = () => matchMedia("(max-width: 700px)").matches;

  function mostrar(id, rolar) {
    const z = PW.ZONAS.find(x => x.id === id);
    svg.querySelectorAll(".zona").forEach(g => g.classList.toggle("on", g.dataset.z === id));
    lista.querySelectorAll(".zl-card").forEach(b => { b.classList.toggle("on", b.dataset.z === id); b.setAttribute("aria-pressed", b.dataset.z === id); });
    if (!z) { painelInicial(); return; }
    if (rolar && estreito()) requestAnimationFrame(() => { painel.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); painel.focus({ preventScroll: true }); });
    history.replaceState(null, "", `#/planta?z=${id}`);
    const as = aulasDaZona(z.zonaAulas || z.id);
    painel.replaceChildren(
      el("button", { class: "btn linha small so-cel voltar-zonas", onclick: () => { const c = lista.querySelector(`.zl-card[data-z="${id}"]`); if (c) { c.scrollIntoView({ block: "center" }); c.focus({ preventScroll: true }); } } }, "↑ Voltar às zonas"),
      el("div", { class: "eyebrow" }, PW.SALAS.find(s => s.id === z.sala).rot),
      el("h2", {}, z.nome),
      el("p", {}, z.oque),
      el("h4", {}, "Por que existe"), el("p", {}, z.porque),
      el("h4", {}, "Ferramentas em 2026"),
      el("div", { class: "chips" }, z.techs.map(([n, s, top]) => el("span", { class: "chip" + (top ? " top" : "") }, n, el("small", {}, s)))),
      el("h4", {}, "Antigamente"), el("div", { class: "antes-box" }, z.antes),
      el("h4", {}, z.zonaAulas ? "Aulas relacionadas" : "Aulas desta zona"),
      as.length ? el("ol", { class: "aulas-z" }, as.map(a => el("li", {}, el("a", { href: `#/aula/${a.id}`, class: feita(a.id) ? "ok" : "" }, el("span", { class: "ck" }, feita(a.id) ? "✔" : "○"), el("span", {}, a.t, el("small", { style: "color:var(--bmute)" }, ` · ${a.mod.t}`)))))) : el("p", { class: "vazio" }, "As aulas desta zona ainda estão sendo preparadas.")
    );
  }
  function painelInicial() {
    painel.replaceChildren(
      el("div", { class: "eyebrow" }, "Como ler esta planta"),
      el("h2", {}, "Escolha um cômodo"),
      el("p", {}, "À esquerda, o que roda no navegador do usuário. À direita, o que roda no servidor. No meio, a rede (e a CDN). Embaixo, a sua oficina (as ferramentas de desenvolvimento), os dados e a entrega em produção."),
      el("p", {}, "As setas amarelas mostram o caminho dos dados: o navegador fala HTTP com o servidor, o servidor fala SQL com o banco, e o seu código sai da oficina para a produção por git push."),
      el("p", {}, "Use os filtros de fase para ver o que estudar em cada etapa do ", el("a", { href: "#/plano" }, "plano"), "."));
  }
  function filtrar(n) {
    fil.querySelectorAll("button").forEach(b => b.classList.toggle("on", +b.dataset.f === n));
    const zs = new Set();
    if (n >= 0) for (const id of PW.FASES[n].mods) { const m = MOD[id]; if (m) { zs.add(m.zona); m.aulas.forEach(a => zs.add(zonaDe(a))); } }
    if (n >= 0 && PW.FASES[n].mods.includes("ferramentas")) zs.add("runtime");
    svg.querySelectorAll(".zona").forEach(g => g.classList.toggle("dim", n >= 0 && !zs.has(g.dataset.z)));
    lista.querySelectorAll(".zl-card").forEach(b => b.classList.toggle("dim", n >= 0 && !zs.has(b.dataset.z)));
  }
  svg.addEventListener("click", e => { const g = e.target.closest(".zona"); if (g) mostrar(g.dataset.z, true); });
  svg.addEventListener("keydown", e => { const g = e.target.closest(".zona"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); mostrar(g.dataset.z, true); } });
  filtrar(-1);
  const z0 = params.get("z");
  if (z0) mostrar(z0); else painelInicial();
}

/* ================= SIMULADOR ================= */
function simulador() {
  app.className = "bp";
  const w = el("div", { class: "wrap" });
  w.append(el("div", { class: "eyebrow" }, "Folha 02 · Simulador de renderização"),
    el("h1", {}, "Como a página chega à tela"),
    el("p", { class: "lead" }, "A mesma página (uma lista de tarefas vinda do banco) entregue de cinco jeitos. Aperte ▶ e acompanhe quem fala com quem, o que o usuário vê a cada momento e quando a página fica clicável. Os tempos são ilustrativos, mas as proporções são realistas."));
  const st = { modo: P.d.vistas.simModo || "rsc", lenta: false, vel: 1, rodando: false, i: 0, t: 0, raf: 0, cancel: null };
  const modos = el("div", { class: "sim-modos", role: "tablist" });
  PW.SIM_MODOS.forEach(m => modos.append(el("button", { role: "tab", "data-m": m.id, onclick: () => trocar(m.id) }, el("b", {}, m.nome), el("small", {}, m.resumo))));
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "sim-svg");
  const relogio = el("b", { style: "font:700 15px var(--f-mono);color:var(--amber2)" }, "0 ms");
  const btnPlay = el("button", { class: "btn amber", onclick: () => st.rodando ? pausar() : tocar() }, "▶ Rodar");
  const btnPasso = el("button", { class: "btn linha", onclick: () => { pausar(); passo(true); } }, "⏭ Próximo passo");
  const btnReset = el("button", { class: "btn linha", onclick: () => reiniciar() }, "↺ Reiniciar");
  const vel = el("select", { onchange: e => st.vel = +e.target.value, "aria-label": "Velocidade" }, [["0.5", "lento"], ["1", "normal"], ["2", "rápido"]].map(([v, t]) => el("option", { value: v, selected: v === "1" }, t)));
  const lenta = el("input", { type: "checkbox", onchange: e => { st.lenta = e.target.checked; reiniciar(); tabela(); } });
  const ctl = el("div", { class: "sim-ctl" }, btnPlay, btnPasso, btnReset, el("label", {}, "velocidade ", vel), el("label", {}, lenta, "rede lenta (3G)"), el("span", { style: "margin-left:auto" }, "tempo do usuário: ", relogio));
  const tela = el("div", { class: "browser-tela" });
  const browser = el("div", { class: "browser" }, el("div", { class: "browser-bar" }, el("i"), el("i"), el("i"), el("span", {}, "app.exemplo.com/tarefas")), tela);
  const narra = el("div", { class: "narra", "aria-live": "polite" });
  const tab = el("table", { class: "metricas" });
  const lado = el("div", { class: "sim-lado" }, browser, narra);
  /* celular: o diagrama vira uma lista vertical de passos, com os atores como colunas compactas */
  const lista = el("div", { class: "sim-lista" });
  const listaPassos = el("div", { class: "sl-passos" });
  w.append(modos, el("div", { class: "sim-grid" }, el("div", { class: "sim-palco" }, svg, lista, ctl), lado));
  const cmp = el("section", { style: "margin-top:26px" }, el("h3", {}, "Comparando as cinco estratégias"), el("p", { class: "lead", style: "font-size:15px" }, "Tempo até o conteúdo aparecer (LCP) e até a página responder a cliques, mais o JavaScript enviado. Ligue a rede lenta e compare de novo."), el("div", { style: "overflow-x:auto" }, tab));
  w.append(cmp);
  const sobre = el("div", { class: "sim-sobre" });
  w.append(sobre);
  w.append(el("div", { class: "sim-sobre" },
    el("div", {}, el("h3", {}, "TTFB"), "Time To First Byte: quanto demora para chegar o primeiro pedaço da resposta."),
    el("div", {}, el("h3", {}, "FCP"), "First Contentful Paint: o primeiro desenho na tela (mesmo que seja só a moldura)."),
    el("div", {}, el("h3", {}, "LCP"), "Largest Contentful Paint: quando o conteúdo principal aparece. É um dos Core Web Vitals (bom: até 2,5 s)."),
    el("div", {}, el("h3", {}, "Interativo"), "Quando clicar funciona. Antes disso, a página pode estar visível mas 'morta'. Tem relação com o INP, outro Core Web Vital.")));
  app.append(w);

  const X = { nav: 90, cdn: 280, srv: 470, db: 660 };
  const ms = p => p.ms * (st.lenta && p.rede ? 3.2 : 1);
  function metricas(m) {
    let t = 0; const r = {};
    for (const p of m.passos) { if (!p.bg) t += ms(p); for (const k of [p.marca, p.marca2]) if (k) for (const kk of k.split(" · ")) r[kk] ??= t; }
    r.LCP ??= r.FCP; return r;
  }
  function tabela() {
    const linhas = PW.SIM_MODOS.map(m => ({ m, r: metricas(m) }));
    const max = Math.max(...linhas.map(l => l.r.INTERATIVO));
    tab.innerHTML = ""; delete tab.dataset.rz;
    tab.append(el("thead", {}, el("tr", {}, ["Estratégia", "TTFB", "FCP", "LCP", "Interativo", "", "JS"].map(h => el("th", {}, h)))));
    tab.append(el("tbody", {}, linhas.map(({ m, r }) => el("tr", { class: m.id === st.modo ? "on" : "" },
      el("td", {}, el("b", {}, m.nome)), ...["TTFB", "FCP", "LCP", "INTERATIVO"].map(k => el("td", { class: "v" }, `${Math.round(r[k])} ms`)),
      el("td", { style: "min-width:160px" }, el("span", { class: "cmp-bar", style: `width:${r.LCP / max * 140}px;background:var(--mint)`, title: "até ver" }), el("br"), el("span", { class: "cmp-bar", style: `width:${r.INTERATIVO / max * 140}px;background:var(--amber)`, title: "até clicar" })),
      el("td", { class: "v" }, `${m.js} KB`)))));
    PW.redimensionar(cmp);
  }
  function desenharTela(estado) {
    tela.className = "browser-tela";
    const itens = ["Revisar backup do Oracle", "Estudar Server Components", "Fazer o lab de useState"];
    if (!estado || estado === "branca") { tela.replaceChildren(el("div", { class: "branca" }, estado ? "(tela em branco)" : "aguardando…")); return; }
    const hd = el("div", { class: "hd" }, "✓ Tarefas");
    if (estado === "shell") { tela.replaceChildren(hd, el("div", { class: "sk", style: "width:70%" }), el("div", { class: "sk" }), el("div", { class: "sk", style: "width:85%" }), el("div", { class: "selo" }, "carregando…")); return; }
    const lista = itens.map(t => el("div", { class: "item" }, el("span", {}, t), el("button", { tabindex: -1 }, "feita")));
    if (estado === "conteudo") tela.classList.add("inerte");
    tela.replaceChildren(hd, ...lista, el("div", { class: "selo" + (estado === "interativo" ? " ok" : "") }, estado === "interativo" ? "⚡ interativo" : "visível, mas ainda não responde a cliques"));
  }
  function montar() {
    const m = PW.SIM_MODOS.find(x => x.id === st.modo);
    const nb = m.build ? m.build.length : 0;
    const y0 = 80 + (nb ? nb * 30 + 40 : 0);
    const H = y0 + m.passos.length * 46 + 30;
    svg.setAttribute("viewBox", `0 0 760 ${H}`);
    let h = `<defs><marker id="ps" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#8cc4ff"/></marker><marker id="pa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#ffc94d"/></marker></defs>`;
    for (const a of PW.SIM_ATORES) {
      h += `<line class="lane" x1="${X[a.id]}" y1="56" x2="${X[a.id]}" y2="${H - 10}"/>`;
      h += `<g class="lane-hd"><rect x="${X[a.id] - 70}" y="8" width="140" height="44" rx="6"/><text x="${X[a.id]}" y="28" text-anchor="middle">${a.nome}</text><text class="sub" x="${X[a.id]}" y="43" text-anchor="middle">${a.sub}</text></g>`;
    }
    if (nb) {
      h += `<g class="fase-build"><rect x="12" y="64" width="736" height="${nb * 30 + 22}" rx="6"/><text x="22" y="80">ANTES: NO BUILD / DEPLOY</text></g>`;
      m.build.forEach((p, i) => { const y = 96 + i * 30; h += seta(p, y, "build"); });
    }
    h += `<g id="passos"></g><circle class="pacote" r="6" cx="-20" cy="-20"/>`;
    svg.innerHTML = h;
    st.y0 = y0; st.m = m;
    listaPassos.replaceChildren();
    lista.replaceChildren(...[ /* replaceChildren escreve "null" como texto: filtra antes */
      el("div", { class: "sl-hd" }, PW.SIM_ATORES.map(a => el("div", {}, el("b", {}, a.nome), el("small", {}, a.sub)))),
      nb ? el("div", { class: "sl-build" }, el("div", { class: "sl-build-t" }, "Antes: no build / deploy"), m.build.map(p => linhaLista(p, "build"))) : null,
      listaPassos].filter(Boolean));
    sobre.replaceChildren(
      el("div", {}, el("h3", {}, m.nome2), el("b", {}, "Bom para: "), m.bom),
      el("div", {}, el("h3", {}, "Cuidado"), m.ruim));
  }
  function seta(p, y, cls) {
    const x1 = X[p.de], x2 = X[p.para];
    if (x1 === x2) return `<path class="msg self" d="M${x1} ${y - 10} h34 v18 h-30" marker-end="url(#ps)"/><text class="msg-rot" x="${x1 + 42}" y="${y + 3}">${esc(p.rot)}</text>`;
    const dir = x2 > x1 ? 1 : -1;
    const mid = (x1 + x2) / 2;
    return `<line class="msg ${cls || ""}" x1="${x1 + dir * 4}" y1="${y}" x2="${x2 - dir * 6}" y2="${y}" marker-end="url(#${cls === "rede" ? "pa" : "ps"})"/><text class="msg-rot" x="${mid}" y="${y - 7}" text-anchor="middle">${esc(p.rot)}</text>`;
  }
  const COL = {}; PW.SIM_ATORES.forEach((a, i) => COL[a.id] = (i + .5) / PW.SIM_ATORES.length * 100);
  function linhaLista(p, cls, tempo, marcas) {
    const a = COL[p.de], b = COL[p.para];
    const trilho = el("div", { class: "sl-trilho" },
      a === b ? el("span", { class: "sl-self", style: `left:${a}%` }, "↻")
        : el("span", { class: `sl-seta ${b > a ? "dir" : "esq"}`, style: `left:${Math.min(a, b)}%;width:${Math.abs(b - a)}%` }));
    return el("div", { class: "sl-p" + (cls ? " " + cls : "") }, trilho,
      el("div", { class: "sl-rot" }, el("span", {}, p.rot), marcas ? el("span", { class: "sl-marco" }, marcas) : null, tempo ? el("span", { class: "sl-t" }, tempo) : null));
  }
  const rolaLista = () => { listaPassos.scrollTop = listaPassos.scrollHeight; };
  function reiniciar() {
    pausar(); st.i = 0; st.t = 0;
    montar(); desenharTela(null); relogio.textContent = "0 ms";
    narra.replaceChildren(el("b", {}, st.m.nome2), el("p", { style: "margin:6px 0 0" }, "Aperte ▶ Rodar para ver a sequência, ou ⏭ para ir passo a passo."));
    btnPlay.textContent = "▶ Rodar";
  }
  function trocar(id) {
    st.modo = id; P.d.vistas.simModo = id; P.salvar();
    modos.querySelectorAll("button").forEach(b => { b.classList.toggle("on", b.dataset.m === id); b.setAttribute("aria-selected", b.dataset.m === id); });
    reiniciar(); tabela();
  }
  function pausar() { st.rodando = false; cancelAnimationFrame(st.raf); if (st.cancel) st.cancel(); btnPlay.textContent = st.i >= (st.m?.passos.length || 0) ? "▶ Rodar de novo" : "▶ Continuar"; }
  async function tocar() {
    if (st.i >= st.m.passos.length) reiniciar();
    st.rodando = true; btnPlay.textContent = "⏸ Pausar";
    while (st.rodando && st.i < st.m.passos.length) await passo(false);
    if (st.i >= st.m.passos.length) { st.rodando = false; btnPlay.textContent = "▶ Rodar de novo"; }
  }
  function passo(instantaneo) {
    const m = st.m, p = m.passos[st.i];
    if (!p) return Promise.resolve();
    const y = st.y0 + st.i * 46 + 20;
    const g = svg.querySelector("#passos");
    const pac = svg.querySelector(".pacote");
    if (p.nota) narra.replaceChildren(el("b", {}, `Passo ${st.i + 1} de ${m.passos.length}`), el("p", { style: "margin:6px 0 0" }, p.nota));
    const dur = instantaneo || matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms(p) * 4 / st.vel;
    listaPassos.querySelectorAll(".andando").forEach(x => x.remove());
    return new Promise(ok => {
      const fim = () => {
        pac.setAttribute("cx", -20);
        g.insertAdjacentHTML("beforeend", seta(p, y, p.rede ? "rede" : ""));
        if (!p.bg) st.t += ms(p);
        const tempo = p.bg ? "2º plano" : Math.round(st.t) + " ms";
        g.insertAdjacentHTML("beforeend", `<text class="msg-t" x="752" y="${y + 4}" text-anchor="end">${tempo}</text>`);
        const marcas = [p.marca, p.marca2].filter(Boolean).join(" · ");
        if (marcas) g.insertAdjacentHTML("beforeend", `<g class="marco"><line x1="${X.nav - 60}" y1="${y + 12}" x2="${X.nav + 60}" y2="${y + 12}"/><text x="8" y="${y + 16}">${esc(marcas)}</text></g>`);
        listaPassos.querySelectorAll(".andando").forEach(x => x.remove());
        listaPassos.append(linhaLista(p, (p.rede ? "rede" : "") + " novo", tempo, marcas));
        rolaLista();
        if (p.tela) desenharTela(p.tela);
        relogio.textContent = Math.round(st.t) + " ms";
        st.i++;
        if (st.i >= m.passos.length) narra.append(el("p", { style: "margin:10px 0 0;color:var(--mint)" }, `Fim: conteúdo visível em ${Math.round(metricas(m).LCP)} ms e interativo em ${Math.round(metricas(m).INTERATIVO)} ms.`));
        st.cancel = null; ok();
      };
      if (!dur) { fim(); return; }
      const x1 = X[p.de], x2 = X[p.para], t0 = performance.now();
      const linhaAnd = linhaLista(p, (p.rede ? "rede" : "") + " andando");
      const pacL = el("span", { class: "sl-pac", style: `left:${COL[p.de]}%` });
      linhaAnd.querySelector(".sl-trilho").append(pacL);
      listaPassos.append(linhaAnd); rolaLista();
      st.cancel = () => { cancelAnimationFrame(st.raf); pac.setAttribute("cx", -20); linhaAnd.remove(); ok(); };
      const anima = agora => {
        if (!svg.isConnected) { st.rodando = false; st.cancel = null; ok(); return; } /* saiu da página: para a animação */
        const k = Math.min(1, (agora - t0) / dur);
        pacL.style.left = (COL[p.de] + (COL[p.para] - COL[p.de]) * k) + "%";
        if (x1 === x2) { const a = k * Math.PI * 2; pac.setAttribute("cx", x1 + 16 + Math.cos(a - Math.PI) * 16); pac.setAttribute("cy", y + Math.sin(a - Math.PI) * 9); }
        else { pac.setAttribute("cx", x1 + (x2 - x1) * k); pac.setAttribute("cy", y); }
        if (k < 1) st.raf = requestAnimationFrame(anima); else fim();
      };
      st.raf = requestAnimationFrame(anima);
    });
  }
  trocar(st.modo);
}

/* ================= MÁQUINA DO TEMPO ================= */
function tempo(_, params) {
  app.className = "bp";
  const w = el("div", { class: "wrap" });
  w.append(el("div", { class: "eyebrow" }, "Folha 03 · Máquina do tempo"),
    el("h1", {}, "A mesma tela, de 2004 a 2026"),
    el("p", { class: "lead" }, "Uma lista de tarefas vinda do banco, com um botão para marcar como feita. Veja como ela era escrita em cada época, o que doía e o que ficou. Use as setas ← → do teclado para viajar."));
  const regua = el("div", { class: "regua", role: "tablist" });
  const corpo = el("div");
  let atual = Math.max(0, PW.ERAS.findIndex(e => String(e.ano) === params.get("ano")));
  if (!params.get("ano")) atual = P.d.vistas.era ?? 0;
  PW.ERAS.forEach((e, i) => regua.append(el("button", { role: "tab", onclick: () => mostrar(i) }, String(e.ano), el("small", {}, e.curto))));
  w.append(regua, corpo);
  w.append(el("section", { class: "tempo-sobre" },
    el("h2", {}, "O que mudou de verdade"),
    el("div", { class: "sim-sobre" },
      el("div", {}, el("h3", {}, "De imperativo para declarativo"), "Antes: achar o elemento e mudar na mão. Hoje: descrever como a tela deve ficar para cada estado, e o React faz as mudanças."),
      el("div", {}, el("h3", {}, "O pêndulo servidor ↔ navegador"), "Tudo no servidor (PHP) → tudo no navegador (SPA) → o melhor dos dois (Server Components). A barra de cada era mostra esse pêndulo."),
      el("div", {}, el("h3", {}, "Segurança por padrão"), "Consultas parametrizadas, escape automático de HTML no JSX, cookies httpOnly. Os erros clássicos de 2004 hoje dão trabalho para cometer."),
      el("div", {}, el("h3", {}, "Ferramentas que trabalham por você"), "TypeScript avisa antes de rodar, o lint aponta bugs, o CI testa e publica. Muito do 'cuidado' virou automático.")),
    el("p", { style: "margin-top:20px" }, "Quer a tradução termo a termo? Veja o ", el("a", { href: "#/dicionario" }, "dicionário Antes → Hoje"), ".")));
  app.append(w);
  function mostrar(i) {
    atual = i; P.d.vistas.era = i; P.salvar();
    const e = PW.ERAS[i];
    regua.querySelectorAll("button").forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-selected", k === i); });
    const abas = el("div", { class: "tabs", style: "margin-bottom:-14px" });
    const codigo = el("div");
    const verArq = k => {
      abas.querySelectorAll(".tab").forEach((b, j) => b.classList.toggle("on", j === k));
      const [nome, lang, src] = e.arquivos[k];
      codigo.replaceChildren(md("~~~" + lang + " | " + nome + "\n" + src + "\n~~~"));
    };
    e.arquivos.forEach(([nome], k) => abas.append(el("button", { class: "tab", style: "color:var(--bmute)", onclick: () => verArq(k) }, nome)));
    corpo.replaceChildren(el("div", { class: "era" },
      el("div", {},
        el("div", { class: "eyebrow" }, String(e.ano)),
        el("h2", {}, e.nome),
        el("div", { class: "stack" }, e.stack.map(s => el("span", {}, s))),
        el("p", {}, e.como),
        el("div", { class: "onde" }, el("small", {}, "Onde o HTML é montado"), el("div", { class: "barra" }, el("div", { class: "srv", style: `flex:${e.srv}` }, e.srv > 12 ? "servidor" : ""), el("div", { class: "cli", style: `flex:${100 - e.srv}` }, 100 - e.srv > 12 ? "navegador" : ""))),
        el("h4", {}, "O que doía"), el("ul", {}, e.dores.map(d => el("li", {}, d))),
        el("h4", {}, "O que ficou"), el("p", {}, e.fica),
        el("div", { style: "display:flex;gap:8px;margin-top:16px" },
          i > 0 ? el("button", { class: "btn linha", onclick: () => mostrar(i - 1) }, `← ${PW.ERAS[i - 1].ano}`) : null,
          i < PW.ERAS.length - 1 ? el("button", { class: "btn amber", onclick: () => mostrar(i + 1) }, `${PW.ERAS[i + 1].ano} →`) : el("a", { class: "btn amber", href: "#/plano" }, "Montar meu plano →"))),
      el("div", { class: "era-code" }, e.arquivos.length > 1 ? abas : null, codigo)));
    verArq(0);
  }
  const tecla = ev => {
    if (!document.body.contains(regua)) { removeEventListener("keydown", tecla); return; }
    if (ev.target.closest("input,textarea,select")) return;
    if (ev.key === "ArrowRight" && atual < PW.ERAS.length - 1) mostrar(atual + 1);
    if (ev.key === "ArrowLeft" && atual > 0) mostrar(atual - 1);
  };
  addEventListener("keydown", tecla);
  mostrar(Math.min(atual, PW.ERAS.length - 1));
}

/* ================= PLANO ================= */
const HORAS_PROJETO = [2, 10, 8, 12, 6, 16, 10, 20];
function plano() {
  app.className = "papel";
  const w = el("div", { class: "wrap" });
  const pl = P.d.plano;
  const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  pl.perfil ??= "exdev"; pl.ritmo ??= 6; pl.proj ??= {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pl.inicio || "")) pl.inicio = hoje();
  w.append(el("div", { class: "eyebrow" }, "Plano de estudos"),
    el("h1", {}, "Do zero ao full stack, em 8 fases"),
    el("p", { class: "lead" }, "Cada fase tem módulos de aula e um projeto prático. O cronograma se ajusta ao seu ritmo e ao seu perfil; o progresso vem das aulas que você conclui."));
  const selPerf = el("select", { onchange: e => { pl.perfil = e.target.value; P.salvar(); calc(); } }, PW.PERFIS.map(p => el("option", { value: p.id, selected: p.id === pl.perfil }, p.nome)));
  const selRit = el("select", { onchange: e => { pl.ritmo = +e.target.value; P.salvar(); calc(); } }, [3, 5, 6, 8, 10, 15].map(h => el("option", { value: h, selected: h === pl.ritmo }, `${h} h por semana`)));
  const inIni = el("input", { type: "date", value: pl.inicio, onchange: e => { pl.inicio = e.target.value || hoje(); e.target.value = pl.inicio; P.salvar(); calc(); } });
  const res = el("div", { class: "res" });
  w.append(el("div", { class: "plano-ctl" }, el("label", {}, "Perfil", selPerf), el("label", {}, "Ritmo", selRit), el("label", {}, "Começo", inIni), res));
  const gantt = el("div", { class: "gantt" });
  const cards = el("div");
  w.append(gantt, cards);
  app.append(w);

  function calc() {
    const perf = PW.PERFIS.find(p => p.id === pl.perfil) || PW.PERFIS[0];
    let acc = 0;
    const fs = PW.FASES.map((f, i) => {
      let min = 0, tot = 0, ok = 0;
      for (const id of f.mods) {
        const m = MOD[id]; if (!m) continue;
        const k = perf.rapido.includes(id) ? 0.5 : 1;
        for (const a of m.aulas) { min += (a.min || 30) * k; tot++; if (feita(a.id)) ok++; }
      }
      const horas = (min / 60) * perf.fator * 1.5 + HORAS_PROJETO[i];
      const sem = Math.max(1, horas / pl.ritmo);
      const r = { f, horas, sem, ini: acc, fim: acc + sem, tot, ok };
      acc += sem;
      return r;
    });
    const totalSem = acc;
    const d0 = new Date(pl.inicio + "T12:00:00");
    const data = s => { const d = new Date(d0); d.setDate(d.getDate() + Math.round(s * 7)); return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }); };
    const totAulas = fs.reduce((s, x) => s + x.tot, 0), okAulas = fs.reduce((s, x) => s + x.ok, 0);
    res.replaceChildren(el("b", {}, `${Math.ceil(totalSem)} semanas`), el("span", {}, `≈ ${Math.round(fs.reduce((s, x) => s + x.horas, 0))} h · término previsto ${data(totalSem)} · ${okAulas}/${totAulas} aulas feitas`));
    const semPx = `calc((100% - 0px) / ${Math.ceil(totalSem)})`;
    gantt.replaceChildren(el("div", { class: "gantt-l gantt-hd" }, el("span", {}, "Fase"), el("span", {}, `semanas 1 a ${Math.ceil(totalSem)}`)));
    for (const x of fs) {
      const left = x.ini / totalSem * 100, wid = x.sem / totalSem * 100;
      gantt.append(el("div", { class: "gantt-l" }, el("span", {}, `${x.f.n} · ${x.f.nome}`),
        el("div", { class: "trilho", style: `--sem:${semPx}` },
          el("div", { class: "seg", "data-fim": left + wid, style: `left:${left}%;width:${wid}%`, title: `${data(x.ini)} → ${data(x.fim)}` }, el("i", { style: `width:${x.tot ? x.ok / x.tot * 100 : 0}%` }), el("span", {}, `${x.sem.toFixed(1)} sem`)))));
    }
    rotulosGantt();
    cards.replaceChildren(...fs.map(x => {
      const ms = x.f.mods.map(id => MOD[id]).filter(Boolean);
      const prim = ms.flatMap(m => m.aulas).find(a => !feita(a.id));
      const chk = el("input", { type: "checkbox", checked: !!pl.proj[x.f.n], onchange: e => { pl.proj[x.f.n] = e.target.checked; P.salvar(); } });
      return el("section", { class: "fase-card" },
        el("div", { class: "lat" }, el("b", {}, String(x.f.n)), el("span", {}, `${data(x.ini)}`), el("span", {}, `→ ${data(x.fim)}`), el("span", {}, `${Math.round(x.horas)} h · ${x.sem.toFixed(1)} sem`)),
        el("div", {},
          el("h3", {}, x.f.nome), el("p", { style: "margin:0;color:var(--mute)" }, x.f.objetivo),
          el("ul", { class: "ms" }, x.f.mods.map(id => {
            const m = MOD[id];
            if (!m) return el("li", { style: "color:var(--mute)" }, `${id} (em preparação)`);
            const pg = progMod(m);
            return el("li", {}, el("a", { href: `#/aula/${(m.aulas.find(a => !feita(a.id)) || m.aulas[0]).id}` },
              el("span", { class: "mod-n" }, String(m.n).padStart(2, "0")), m.t,
              (PW.PERFIS.find(p => p.id === pl.perfil)?.rapido || []).includes(id) ? el("span", { class: "rapido" }, "revisão rápida") : null,
              el("span", { class: "mini-prog", title: `${pg.f}/${pg.t}` }, el("i", { style: `width:${pg.pct * 100}%` })), el("small", { style: "color:var(--mute)" }, `${pg.f}/${pg.t}`)));
          })),
          el("div", { class: "proj" }, el("b", {}, "Projeto da fase: "), x.f.projeto, el("label", { style: "display:flex;gap:8px;margin-top:8px;font-size:14px" }, chk, "projeto concluído")),
          prim ? el("p", { style: "margin:10px 0 0" }, el("a", { class: "btn small", href: `#/aula/${prim.id}` }, `▶ ${prim.t}`)) : null));
    }));
  }
  /* rótulo que não cabe no segmento vai para fora dele: à esquerda perto da borda direita, senão à direita */
  function rotulosGantt() {
    gantt.querySelectorAll(".seg").forEach(s => {
      s.classList.remove("fora", "fora-esq");
      const sp = s.querySelector("span");
      if (sp.offsetWidth + 14 > s.clientWidth) s.classList.add("fora", ...(+s.dataset.fim > 55 ? ["fora-esq"] : []));
    });
  }
  new ResizeObserver(() => { if (gantt.isConnected) rotulosGantt(); }).observe(gantt);
  calc();
}

/* ================= AULAS (índice) ================= */
function aulas() {
  app.className = "papel";
  const w = el("div", { class: "wrap" });
  const prox = proxima();
  w.append(el("div", { class: "eyebrow" }, "Aulas"),
    el("h1", {}, "Todas as aulas"),
    el("p", { class: "lead" }, `${ORDEM.length} aulas em ${MODS.length} módulos, na ordem do plano. Cada aula tem explicação com código para mexer e, na maioria, um laboratório com correção automática.`));
  const busca = el("input", { class: "busca", type: "search", placeholder: "Buscar aula (ex.: useState, grid, Server Actions)…", "aria-label": "Buscar aula" });
  const nrev = revHoje().length;
  w.append(el("div", { style: "display:flex;gap:12px;flex-wrap:wrap;align-items:center" }, busca, prox ? el("a", { class: "btn run", href: `#/aula/${prox.id}` }, `▶ Continuar: ${prox.t}`) : null,
    nrev ? el("a", { class: "btn amber", href: "#/revisar" }, `↻ Revisar o que errei (${nrev})`) : null));
  const lista = el("div");
  w.append(lista);
  app.append(w);
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function pinta() {
    const q = norm(busca.value.trim());
    lista.replaceChildren();
    for (const f of PW.FASES) {
      const ms = f.mods.map(id => MOD[id]).filter(Boolean);
      const blocos = ms.map(m => {
        const as = m.aulas.filter(a => !q || norm(a.t + " " + m.t + " " + a.body).includes(q));
        if (q && !as.length) return null;
        const pg = progMod(m);
        return el("article", { class: "mod" },
          el("div", { class: "mod-hd" }, el("span", { class: "mod-n" }, String(m.n).padStart(2, "0")), el("div", {}, el("h3", {}, m.t))),
          el("p", {}, m.resumo),
          el("ol", {}, as.map(a => el("li", {}, el("a", { href: `#/aula/${a.id}`, class: feita(a.id) ? "ok" : "" }, el("span", { class: "ck" }, feita(a.id) ? "✔" : "○"), el("span", {}, a.t, a.lab ? " 🧪" : ""), el("span", { class: "m" }, `${a.min}′`))))),
          el("div", { class: "prog" }, el("i", { style: `width:${pg.pct * 100}%` })),
          el("div", { class: "mod-pe" }, el("span", {}, `${pg.f}/${pg.t} aulas`), el("span", {}, fmtH(m.aulas.reduce((s, a) => s + (a.min || 0), 0)))));
      }).filter(Boolean);
      if (!blocos.length && (q || ms.length)) continue;
      lista.append(el("section", { class: "fase-bloco" },
        el("div", { class: "fase-hd" }, el("span", { class: "n" }, `FASE ${f.n}`), el("h2", {}, f.nome), el("span", { class: "sem" }, f.objetivo)),
        blocos.length ? el("div", { class: "mods" }, blocos) : el("p", { style: "color:var(--mute)" }, "Módulos em preparação.")));
    }
    if (!lista.childElementCount) lista.append(el("p", {}, "Nenhuma aula encontrada."));
  }
  busca.addEventListener("input", pinta);
  pinta();
}

/* ================= AULA ================= */
function aula(id, params) {
  const a = AULA[id];
  if (!a) { location.hash = "#/aulas"; return; }
  app.className = "papel";
  P.d.vistas.ultima = id; P.salvar();
  const m = a.mod;
  const idx = ORDEM.indexOf(a), ant = ORDEM[idx - 1], prox = ORDEM[idx + 1];
  const z = PW.ZONAS.find(x => x.id === zonaDe(a));

  const sel = el("select", { "aria-label": "Módulo", onchange: e => { const mm = MOD[e.target.value]; location.hash = `#/aula/${mm.aulas[0].id}`; } },
    MODS.map(x => el("option", { value: x.id, selected: x === m }, `${String(x.n).padStart(2, "0")} · ${x.t}`)));
  const lat = el("nav", { class: "lateral", "aria-label": "Aulas do módulo" }, sel,
    el("h4", { class: "mod-prog" }, `Módulo ${m.n} · ${progMod(m).f}/${m.aulas.length}`),
    el("div", { class: "lista-mod" }, m.aulas.map(x => el("a", { href: `#/aula/${x.id}`, class: (x === a ? "on " : "") + (feita(x.id) ? "ok" : "") }, el("span", { class: "ck" }, feita(x.id) ? "✔" : "○"), el("span", {}, x.t)))),
    el("h4", {}, "Atalhos"),
    el("a", { href: "#/aulas" }, "☰ Todas as aulas"), el("a", { href: "#/plano" }, "▦ Meu plano"), z ? el("a", { href: `#/planta?z=${z.id}` }, `⌂ Ver "${z.nome}" na planta`) : null);

  const ctx = { aula: a.id };
  const prosa = el("article", { class: "prosa" }, md(a.body, ctx));
  const btnConc = el("button", { class: "btn ok concluir" });
  const pintaConc = () => {
    if (feita(a.id)) { btnConc.className = "btn ghost concluir"; btnConc.textContent = "✔ Aula concluída (desmarcar)"; }
    else { btnConc.className = "btn ok concluir"; btnConc.textContent = `✓ Concluir aula (+${a.min} min)`; }
  };
  btnConc.onclick = () => {
    const d = new Date(), dia = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    P.d.log ??= {};
    if (feita(a.id)) { delete P.d.feitas[a.id]; P.d.log[dia] = Math.max(0, (P.d.log[dia] || 0) - (a.min || 0)); }
    else { P.d.feitas[a.id] = Date.now(); P.d.log[dia] = (P.d.log[dia] || 0) + (a.min || 0); }
    P.salvar(); pintaConc();
    lat.querySelectorAll(".lista-mod a").forEach((x, i) => { const f = feita(m.aulas[i].id); x.classList.toggle("ok", f); x.querySelector(".ck").textContent = f ? "✔" : "○"; });
    lat.querySelector(".mod-prog").textContent = `Módulo ${m.n} · ${progMod(m).f}/${m.aulas.length}`;
  };
  pintaConc();

  const corpo = el("div", { class: "aula" },
    el("header", { class: "aula-hd" },
      el("div", { class: "eyebrow" }, `Módulo ${m.n} · ${m.t}`),
      el("h1", {}, a.t),
      el("div", { class: "meta" }, el("span", {}, `⏱ ${a.min} min`), a.lab ? el("span", {}, `🧪 laboratório ${PW.TIPONOME[a.lab.tipo]}`) : null,
        z ? el("a", { class: "tag z", href: `#/planta?z=${z.id}` }, z.nome) : null, el("span", {}, `aula ${idx + 1} de ${ORDEM.length}`))),
    prosa);
  if (a.lab) corpo.append(PW.Lab(a.lab, a.id, () => { if (!feita(a.id)) { btnConc.classList.add("pisca"); } }));
  if (a.quiz && a.quiz.length) corpo.append(PW.Quiz(a.quiz, a.id));
  if (a.pc && a.pc.length) {
    P.d.pc ??= {};
    const feitos = P.d.pc[a.id] ||= [];
    corpo.append(el("section", { class: "pc" }, el("h3", {}, "💻 No seu computador"),
      el("ol", {}, a.pc.map((t, i) => el("li", {}, el("label", {}, el("input", { type: "checkbox", checked: !!feitos[i], onchange: e => { feitos[i] = e.target.checked; P.salvar(); } }), el("div", {}, md(t))))))));
  }
  if (a.links && a.links.length) corpo.append(el("section", { class: "links-aula" }, el("h3", {}, "Documentação oficial"), el("ul", {}, a.links.map(l => el("li", {}, el("a", { href: l.u, target: "_blank", rel: "noopener" }, l.t + " ↗"))))));
  corpo.append(el("div", { class: "fim-aula" },
    ant ? el("a", { class: "btn ghost", href: `#/aula/${ant.id}` }, `← ${ant.t}`) : el("span"),
    btnConc,
    prox ? el("a", { class: "btn run", href: `#/aula/${prox.id}` }, `${prox.t} →`) : el("a", { class: "btn run", href: "#/plano" }, "Ver meu plano →")));
  app.append(el("div", { class: "aula-grid" }, lat, corpo));
  document.title = `${a.t} · Planta Web`;
  if (params && params.get("lab")) setTimeout(() => { const l = corpo.querySelector(".lab"); if (l) l.scrollIntoView({ block: "start" }); }, 60);
}

/* ================= REVISÃO ESPAÇADA ================= */
function itemRev(k) {
  const [tipo, id, qi] = k.split("|"), a = AULA[id];
  if (!a) return null;
  if (tipo === "q") return a.quiz && a.quiz[+qi] ? { k, tipo, a, q: a.quiz[+qi] } : null;
  return tipo === "lab" && a.lab ? { k, tipo, a } : null;
}
const itensRev = () => Object.keys(PW.Rev.d).map(itemRev).filter(Boolean);
const revHoje = () => itensRev().filter(x => PW.Rev.d[x.k].d <= PW.Rev.dia());
function pintaNavRev() {
  const n = revHoje().length, a = document.querySelector('.nav a[data-r="revisar"]');
  if (a) a.textContent = n ? `Revisar (${n})` : "Revisar";
}
PW.aoMudarRevisao = pintaNavRev;
const ddmm = d => d.slice(8, 10) + "/" + d.slice(5, 7);

function revisar() {
  app.className = "papel";
  const w = el("div", { class: "wrap estreito" });
  const hoje = PW.Rev.dia(), it = itensRev(), vence = it.filter(x => PW.Rev.d[x.k].d <= hoje);
  w.append(el("div", { class: "eyebrow" }, "Revisão espaçada"), el("h1", {}, "Revisar o que errei"),
    el("p", { class: "lead", html: "Cada pergunta de fixação que você errou e cada laboratório que não passou na verificação voltam aqui <b>1 dia</b> depois. Acertou na revisão? Ele volta em <b>3</b>, <b>7</b> e <b>14 dias</b> e então sai da lista. Errou de novo, volta para 1 dia. Lembrar depois de um intervalo é o que fixa." }));
  if (!vence.length) w.append(el("p", { class: "vazio" }, it.length ? "Nada para revisar hoje." : "Nada para revisar ainda. Quando você errar uma pergunta de fixação ou um laboratório não passar na verificação, ele aparece aqui."));
  const qs = vence.filter(x => x.tipo === "q");
  if (qs.length) {
    const box = el("section", { class: "quiz" }, el("h3", {}, `Perguntas para hoje (${qs.length})`));
    qs.forEach((x, i) => {
      const { q } = x, fb = el("div", { class: "q-fb" }), opts = el("div", { class: "q-opts" });
      const ordem = q.o.map((_, j) => j).sort(() => Math.random() - .5);
      const marcar = j => {
        opts.querySelectorAll("button").forEach(b => { const k = +b.dataset.o; b.disabled = true; b.classList.toggle("certa", k === q.c); b.classList.toggle("errada", k === j && j !== q.c); });
        fb.className = "q-fb " + (j === q.c ? "ok" : "no");
        fb.replaceChildren(el("b", {}, j === q.c ? "Isso! " : "Não é essa. "), md(q.exp || ""));
        if (j === q.c) PW.Rev.acertou(x.k); else PW.Rev.errou(x.k);
      };
      for (const j of ordem) opts.append(el("button", { class: "q-o", "data-o": j, onclick: () => marcar(j), html: inline(q.o[j]) }));
      box.append(el("div", { class: "q" }, el("p", { class: "q-de" }, "da aula ", el("a", { href: `#/aula/${x.a.id}` }, x.a.t)),
        el("p", { class: "q-p", html: `<b>${i + 1}.</b> ` + inline(q.p) }), opts, fb));
    });
    w.append(box);
  }
  const labs = vence.filter(x => x.tipo === "lab");
  if (labs.length) {
    w.append(el("section", { class: "quiz" }, el("h3", {}, `Laboratórios para refazer (${labs.length})`),
      el("p", {}, "Abra e resolva do zero, sem olhar a solução. Quando a verificação passar, a revisão conta."),
      el("ul", { class: "rev-labs" }, labs.map(x => el("li", {}, el("span", {}, x.a.t, el("small", {}, ` · ${x.a.mod.t}`)),
        el("button", { class: "btn run small", onclick: () => { delete P.d.codigo[x.a.id + "#lab"]; P.salvar(); location.hash = `#/aula/${x.a.id}?lab=1`; } }, "Refazer do zero"))))));
  }
  const fut = {};
  for (const x of it) { const d = PW.Rev.d[x.k].d; if (d > hoje) fut[d] = (fut[d] || 0) + 1; }
  const ds = Object.keys(fut).sort();
  if (ds.length) w.append(el("p", { class: "q-de" }, "Próximas revisões: " + ds.slice(0, 8).map(d => `${ddmm(d)} (${fut[d]})`).join(" · ") + (ds.length > 8 ? " …" : "")));
  app.append(w);
  document.title = "Revisar · Planta Web";
}

/* ================= DICIONÁRIO ================= */
function dicionario() {
  app.className = "papel";
  const w = el("div", { class: "wrap estreito" });
  w.append(el("div", { class: "eyebrow" }, "Dicionário"),
    el("h1", {}, "Você conhecia → hoje se usa"),
    el("p", { class: "lead" }, "Para quem programou em outra época: a tradução rápida do vocabulário. Arraste a borda dos títulos para ajustar a largura das colunas."));
  const busca = el("input", { class: "busca", type: "search", placeholder: "Filtrar (ex.: ajax, session, ftp)…", "aria-label": "Filtrar dicionário" });
  const tb = el("tbody");
  const t = el("table", { class: "tab dic" }, el("thead", {}, el("tr", {}, ["Você conhecia", "Hoje se usa", "Por quê", "Aula"].map(h => el("th", {}, h)))), tb);
  w.append(busca, el("div", { class: "tab-wrap" }, t));
  app.append(w);
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const pinta = () => {
    const q = norm(busca.value);
    tb.replaceChildren(...PW.DICIONARIO.filter(r => !q || norm(r.join(" ")).includes(q)).map(([a, b, c, mid]) => {
      const m = MOD[mid];
      return el("tr", {}, el("td", {}, a), el("td", {}, b), el("td", {}, c), el("td", {}, m ? el("a", { href: `#/aula/${m.aulas[0].id}` }, m.t) : ""));
    }));
  };
  busca.addEventListener("input", pinta);
  pinta();
}

/* ---------- partida ---------- */
document.querySelector(".topo .hub").href = HUB;
/* "Pular para o conteúdo": sem mudar o hash (o roteador trataria "#app" como rota e voltaria ao início) */
document.querySelector("a.sr")?.addEventListener("click", e => { e.preventDefault(); app.focus(); });
if (!MODS.length) console.warn("Nenhum módulo de aula carregado.");
ir();
})();
