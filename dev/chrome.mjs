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
// Abre o Chrome headless com um perfil novo (pasta temporária única). Devolve o processo, com .perfil.
// O fechamento fica registrado na saída do node, então nem um erro nem um Ctrl+C deixam o Chrome vivo.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { join, basename } from "node:path";
import { tmpdir } from "node:os";
export function abrirChrome(args, prefixo = "pw-chrome-") {
  limparOrfaos(prefixo);
  const perfil = mkdtempSync(join(tmpdir(), prefixo));
  const ch = spawn(CHROME, [...EXTRA, "--headless=new", `--user-data-dir=${perfil}`, "--no-first-run", ...args], { stdio: "ignore" });
  ch.perfil = perfil;
  process.on("exit", () => fecharChrome(ch));
  for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => process.exit(130));
  return ch;
}
// Fecha o Chrome e TODOS os processos dele. No Windows, o chrome.exe que o node abre repassa o trabalho
// a outro processo e sai na hora: ch.kill() e taskkill /T no ch.pid não alcançam o navegador de verdade.
// Repetido muitas vezes, isso acumula dezenas de processos e trava o PC. Por isso fechamos pelo perfil:
// todo processo cuja linha de comando cita a pasta de perfil desta execução.
export function fecharChrome(ch) {
  if (!ch || ch.fechado) return;
  ch.fechado = true;
  const marca = ch.perfil ? basename(ch.perfil) : null;
  if (process.platform === "win32") {
    if (ch.exitCode === null) spawnSync("taskkill", ["/PID", String(ch.pid), "/T", "/F"], { stdio: "ignore" });
    if (marca) spawnSync("powershell", ["-NoProfile", "-NonInteractive", "-Command",
      `Get-CimInstance Win32_Process -Filter "name='${basename(CHROME)}'" | Where-Object { $_.CommandLine -like '*${marca}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`],
      { stdio: "ignore" });
  } else {
    if (ch.exitCode === null) ch.kill("SIGKILL");
    if (marca) spawnSync("pkill", ["-9", "-f", marca], { stdio: "ignore" });
  }
}
// Se o node morreu à força numa execução anterior (timeout, janela fechada), o Chrome dela ficou órfão.
// No Windows, fecha os Chromes headless com perfil deste prefixo cujo processo pai já não existe.
// Atenção: lá o pai é sempre o chrome.exe que saiu logo, então isto também fecha um teste que esteja
// rodando em paralelo. Rode UM teste de navegador por vez.
function limparOrfaos(prefixo) {
  if (process.platform !== "win32") return;
  spawnSync("powershell", ["-NoProfile", "-NonInteractive", "-Command",
    `Get-CimInstance Win32_Process -Filter "name='${basename(CHROME)}'" | Where-Object { $_.CommandLine -like '*--headless*${prefixo}*' -and $_.CommandLine -notlike '*--type=*' -and -not (Get-Process -Id $_.ParentProcessId -ErrorAction SilentlyContinue) } | ForEach-Object { taskkill /PID $_.ProcessId /T /F | Out-Null }`],
    { stdio: "ignore" });
}
