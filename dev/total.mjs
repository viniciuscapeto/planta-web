// Conta módulos/aulas/labs e grava total.json (lido pela página central de estudos)
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of readdirSync(join(raiz, "aulas")).filter(f => f.endsWith(".js")).sort()) vm.runInContext(readFileSync(join(raiz, "aulas", f), "utf8"), ctx, { filename: f });
const mods = (ctx.window.MODULOS || []).sort((a, b) => a.n - b.n);
const aulas = mods.flatMap(m => m.aulas);
const r = { modulos: mods.length, aulas: aulas.length, labs: aulas.filter(a => a.lab).length, minutos: aulas.reduce((s, a) => s + (a.min || 0), 0) };
writeFileSync(join(raiz, "total.json"), JSON.stringify(r) + "\n");
for (const m of mods) console.log(String(m.n).padStart(2), m.id.padEnd(12), String(m.aulas.length).padStart(2), "aulas", String(m.aulas.filter(a => a.lab).length).padStart(2), "labs ·", m.t);
console.log(r);
