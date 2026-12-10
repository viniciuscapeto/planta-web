/*
  O conferidor do projeto no navegador (ferramentas/conferir.html).
  As regras são as do conferir-next.mjs (o trecho entre as marcas REGRAS, lido do próprio arquivo), então o
  terminal e o navegador dizem sempre a mesma coisa. Aqui fica só o acesso à pasta: o navegador entrega a pasta
  que o aluno escolheu, e este módulo lê os arquivos que as regras olham e responde aos 4 comandos de git que
  elas usam, lendo o .git direto (o índice, as refs e os commits locais). Nada sai do computador.
  O dev/conferir_navegador.mjs roda este módulo no Node e compara, item por item, com o conferidor do terminal.
*/

/* pastas que as regras nunca olham por dentro e que podem ter milhares de arquivos */
const PULAR = new Set(["node_modules", ".next", ".turbo", ".vercel", ".pnpm-store", "coverage", "test-results", "playwright-report"]);
/* arquivos que as regras leem (os outros só precisam existir) */
const TEXTO = /\.(tsx?|jsx?|mjs|cjs|mts|cts|json|ya?ml|md|css|sql|toml|txt)$|^\.env|^\.gitignore$/;
const GRANDE = new Set(["pnpm-lock.yaml", "package-lock.json", "yarn.lock"]);
const dec = new TextDecoder();

/* a função regras(PASTA) do conferir-next.mjs, a partir do texto do arquivo */
export function regrasDoTexto(texto) {
  const ini = texto.indexOf("/* ==== REGRAS (início)"), fim = texto.indexOf("/* ==== REGRAS (fim)");
  if (ini < 0 || fim < ini) throw new Error("o conferir-next.mjs não tem as marcas REGRAS");
  return new Function(texto.slice(texto.indexOf("\n", ini) + 1, fim) + "\nreturn regras;")();
}

/*
  fonte: de onde vêm os arquivos (a pasta escolhida no navegador, ou o disco no teste do Node)
    listar(rel) → Promise<[{ nome, pasta: boolean }]> ou null, se a pasta não existe
    ler(rel)    → Promise<Uint8Array> ou null, se o arquivo não existe
  Devolve a "foto" da pasta: o que as regras precisam, pronto para ser lido sem esperar.
*/
export async function lerPasta(fonte, aviso = () => {}) {
  const arquivos = new Map(), pastas = new Map();
  let n = 0;
  async function anda(rel) {
    const itens = await fonte.listar(rel);
    if (!itens) return;
    pastas.set(rel, itens.map(i => i.nome));
    for (const i of itens) {
      const p = rel ? rel + "/" + i.nome : i.nome;
      if (i.pasta) { if (!PULAR.has(i.nome) && !(rel === "" && i.nome === ".git")) await anda(p); else pastas.set(p, null); continue; }
      arquivos.set(p, TEXTO.test(i.nome) && !GRANDE.has(i.nome) ? dec.decode(await fonte.ler(p)) : null);
      if (++n % 50 === 0) aviso(`${n} arquivos lidos…`);
    }
  }
  await anda("");
  return { arquivos, pastas, git: await lerGit(fonte) };
}

/* o acesso à pasta que as regras usam (as mesmas funções que o conferir-next.mjs monta com o fs e o git) */
export function pastaDaFoto(foto, versaoNode = null) {
  const { arquivos, pastas, git } = foto;
  return {
    existe: rel => arquivos.has(rel) || pastas.has(rel),
    ler: rel => arquivos.get(rel) ?? null,
    listar: rel => pastas.get(rel) ?? (pastas.has(rel) ? [] : null),
    procura(rel, re) {
      const achados = [];
      for (const [p, t] of arquivos) {
        if (t == null || (rel && !p.startsWith(rel + "/"))) continue;
        const partes = (rel ? p.slice(rel.length + 1) : p).split("/");
        if (partes.some(s => s === "node_modules" || s.startsWith("."))) continue;
        if (/\.(tsx?|jsx?|mjs)$/.test(partes[partes.length - 1]) && re.test(t)) achados.push({ p, t });
      }
      return achados;
    },
    git(cmd) {
      if (!git) return null;
      if (cmd === "rev-parse --is-inside-work-tree") return "true";
      if (cmd === "remote get-url origin") return git.origem;
      if (cmd === "status -sb") return git.status;
      const m = cmd.match(/^ls-files (.+)$/);
      if (m) return git.indice == null ? null : git.indice.filter(p => p === m[1] || p.startsWith(m[1] + "/")).join("\n");
      return null;
    },
    versaoNode,
  };
}

/* ---------- o .git, sem o programa git ---------- */
async function texto(fonte, rel) { const b = await fonte.ler(rel); return b == null ? null : dec.decode(b); }

/* config do git: { 'remote "origin"': { url }, 'branch "main"': { remote, merge } } */
function lerConfig(t) {
  const o = {}; let sec = null;
  for (const l of (t || "").split(/\r?\n/)) {
    const s = l.match(/^\s*\[\s*([^\s\]"]+)(?:\s+"([^"]*)")?\s*\]/);
    if (s) { sec = s[2] != null ? `${s[1].toLowerCase()} "${s[2]}"` : s[1].toLowerCase(); o[sec] ??= {}; continue; }
    const kv = l.match(/^\s*([A-Za-z][\w-]*)\s*=\s*(.*?)\s*$/);
    if (kv && sec) o[sec][kv[1].toLowerCase()] = kv[2].replace(/^"(.*)"$/, "$1");
  }
  return o;
}

/* o índice (.git/index): os caminhos que estão no Git, nas versões 2, 3 e 4 do formato */
export function lerIndice(b) {
  if (!b || b.length < 12) return [];
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (dec.decode(b.subarray(0, 4)) !== "DIRC") throw new Error("índice do git desconhecido");
  const versao = v.getUint32(4), total = v.getUint32(8);
  if (versao < 2 || versao > 4) throw new Error("versão do índice do git desconhecida: " + versao);
  const caminhos = []; let pos = 12, anterior = new Uint8Array(0);
  for (let i = 0; i < total; i++) {
    const inicio = pos;
    const flags = v.getUint16(pos + 60); pos += 62;
    if (versao >= 3 && flags & 0x4000) pos += 2;
    let nome;
    if (versao === 4) {
      /* o caminho vem comprimido: quantos bytes tirar do fim do anterior, e o resto */
      let c = b[pos++], tirar = c & 127;
      while (c & 128) { c = b[pos++]; tirar = ((tirar + 1) << 7) | (c & 127); }
      const fimNome = b.indexOf(0, pos);
      nome = new Uint8Array([...anterior.subarray(0, anterior.length - tirar), ...b.subarray(pos, fimNome)]);
      pos = fimNome + 1;
    } else {
      const fimNome = b.indexOf(0, pos);
      nome = b.subarray(pos, fimNome);
      pos = inicio + ((fimNome - inicio + 8) & ~7);   /* a entrada tem tamanho múltiplo de 8, com NULs no fim */
    }
    anterior = nome;
    caminhos.push(dec.decode(nome));
  }
  return caminhos;
}

async function lerGit(fonte) {
  const raiz = await fonte.listar(".git");
  if (!raiz) return (await fonte.ler(".git")) ? { origem: null, status: null, indice: null } : null;   /* .git em arquivo (worktree): só sabe que é repositório */
  const cfg = lerConfig(await texto(fonte, ".git/config"));
  const git = { origem: cfg['remote "origin"']?.url ?? null, status: null, indice: null };
  try { git.indice = lerIndice(await fonte.ler(".git/index")); } catch { git.indice = null; }
  try { git.status = await statusCurto(fonte, cfg); } catch { git.status = null; }
  return git;
}

/* o sha de uma ref: arquivo solto em .git/refs/... ou linha do .git/packed-refs */
async function ref(fonte, nome) {
  const solto = await texto(fonte, ".git/" + nome);
  if (solto != null) return solto.trim();
  for (const l of ((await texto(fonte, ".git/packed-refs")) || "").split(/\r?\n/)) {
    const m = l.match(/^([0-9a-f]{40,64}) (.+)$/);
    if (m && m[2] === nome) return m[1];
  }
  return null;
}

/* os pais de um commit, lendo o objeto solto (.git/objects/ab/cdef...); null se ele estiver num pack */
async function pais(fonte, sha) {
  const b = await fonte.ler(`.git/objects/${sha.slice(0, 2)}/${sha.slice(2)}`);
  if (!b) return null;
  const s = new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate"));
  const t = dec.decode(new Uint8Array(await new Response(s).arrayBuffer()));
  const corpo = t.slice(t.indexOf("\0") + 1, t.indexOf("\n\n"));
  return [...corpo.matchAll(/^parent ([0-9a-f]+)$/gm)].map(m => m[1]);
}

/* os commits que dá para alcançar a partir de "de" sem passar por "ate"; null se faltar algum objeto */
async function alcancaveis(fonte, de, ate, limite = 1000) {
  const vistos = new Set(), fila = [de];
  let achouAte = false;
  while (fila.length) {
    const sha = fila.shift();
    if (sha === ate) { achouAte = true; continue; }
    if (vistos.has(sha)) continue;
    vistos.add(sha);
    if (vistos.size > limite) return null;
    const ps = await pais(fonte, sha);
    if (ps == null) return null;
    fila.push(...ps);
  }
  return { vistos, achouAte };
}

/* a 1ª linha do "git status -sb", só com o que as regras usam: o ramo, o upstream e o [ahead N] */
async function statusCurto(fonte, cfg) {
  const head = ((await texto(fonte, ".git/HEAD")) || "").trim();
  const m = head.match(/^ref: refs\/heads\/(.+)$/);
  if (!m) return "## HEAD (no branch)";
  const ramo = m[1], sec = cfg[`branch "${ramo}"`] || {};
  const local = await ref(fonte, "refs/heads/" + ramo);
  if (!local) return `## No commits yet on ${ramo}`;
  if (!sec.remote || !sec.merge) return `## ${ramo}`;
  const nomeUp = sec.remote === "." ? sec.merge.replace(/^refs\/heads\//, "") : `${sec.remote}/${sec.merge.replace(/^refs\/heads\//, "")}`;
  const remoto = await ref(fonte, sec.remote === "." ? sec.merge : "refs/remotes/" + nomeUp);
  if (!remoto) return `## ${ramo}...${nomeUp} [gone]`;
  if (remoto === local) return `## ${ramo}...${nomeUp}`;
  const a = await alcancaveis(fonte, local, remoto);
  if (a == null) return null;
  if (a.achouAte) return `## ${ramo}...${nomeUp} [ahead ${a.vistos.size}]`;
  /* o remoto não está na história local: ou o local está atrás (só behind), ou os dois andaram */
  const r = await alcancaveis(fonte, remoto, local);
  if (r == null) return null;
  return r.achouAte ? `## ${ramo}...${nomeUp} [behind ${r.vistos.size}]` : `## ${ramo}...${nomeUp} [ahead ${a.vistos.size}, behind ${r.vistos.size}]`;
}

/* ---------- fontes do navegador ---------- */
/* a pasta escolhida com showDirectoryPicker (Chrome e Edge) */
export function fonteDoHandle(raiz) {
  async function achar(rel, tipo) {
    let h = raiz;
    const partes = rel ? rel.split("/") : [];
    try {
      for (let i = 0; i < partes.length; i++) {
        const ultima = i === partes.length - 1;
        h = ultima && tipo === "arquivo" ? await h.getFileHandle(partes[i]) : await h.getDirectoryHandle(partes[i]);
      }
      return h;
    } catch { return null; }
  }
  return {
    async listar(rel) {
      const h = await achar(rel, "pasta"); if (!h) return null;
      const itens = [];
      for await (const [nome, x] of h.entries()) itens.push({ nome, pasta: x.kind === "directory" });
      return itens;
    },
    async ler(rel) {
      const h = await achar(rel, "arquivo"); if (!h) return null;
      return new Uint8Array(await (await h.getFile()).arrayBuffer());
    },
  };
}

/* a pasta escolhida com <input type="file" webkitdirectory> (Firefox, Safari e o resto): vem a lista de arquivos */
export function fonteDaLista(files) {
  const mapa = new Map(), pastas = new Map([["", new Map()]]);
  for (const f of files) {
    const partes = f.webkitRelativePath.split("/").slice(1);   /* a 1ª parte é o nome da pasta escolhida */
    if (!partes.length) continue;
    mapa.set(partes.join("/"), f);
    for (let i = 0; i < partes.length; i++) {
      const pai = partes.slice(0, i).join("/");
      if (!pastas.has(pai)) pastas.set(pai, new Map());
      pastas.get(pai).set(partes[i], i < partes.length - 1);
    }
  }
  return {
    async listar(rel) { const p = pastas.get(rel); return p ? [...p].map(([nome, pasta]) => ({ nome, pasta })) : null; },
    async ler(rel) { const f = mapa.get(rel); return f ? new Uint8Array(await f.arrayBuffer()) : null; },
  };
}
