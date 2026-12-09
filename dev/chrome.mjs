// Acha o Chrome (ou o Edge) deste PC ou do runner do GitHub Actions. A variável CHROME tem prioridade.
import { existsSync } from "node:fs";
export const CHROME = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find(p => p && existsSync(p));
if (!CHROME) { console.error("Não achei o Chrome. Informe o caminho na variável CHROME."); process.exit(2); }
// no Linux do CI o sandbox do Chrome não funciona sem privilégios
export const EXTRA = process.platform === "linux" ? ["--no-sandbox"] : [];
// Fecha o Chrome e todos os processos filhos. No Windows, ch.kill() mata só o processo principal
// e deixa os filhos vivos; repetido muitas vezes, isso acumula dezenas de processos e trava o PC.
import { spawnSync } from "node:child_process";
export function fecharChrome(ch) {
  if (!ch || ch.exitCode !== null) return;
  if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(ch.pid), "/T", "/F"], { stdio: "ignore" });
  else ch.kill("SIGKILL");
}
