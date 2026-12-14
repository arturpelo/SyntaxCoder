import * as fs from "fs/promises";
import { existsSync } from "fs";
import * as path from "path";
import * as vscode from "vscode";
import { claudeEnv } from "./claudeEnv";
import { getConfig, workspaceRoot } from "./config";
import { t } from "./i18n";
import { checkServer, modelInfo } from "./lmStudio";

const CONFIG_DIR = ".claude-cli";

// Terminal z poleceniem claude podłączonym do modelu z LM Studio z ustawień SyntaxCoder.
// Dane Claude Code (sesje, historia, pluginy) trafiają do <projekt>/.claude-cli, nie do profilu systemu.
export async function openClaudeCode(): Promise<void> {
  const root = workspaceRoot();
  if (!root) {
    void vscode.window.showWarningMessage(t("cliNoFolder"));
    return;
  }
  let model: string;
  try {
    model = await checkServer();
  } catch (err) {
    void vscode.window.showErrorMessage(err instanceof Error ? err.message : String(err));
    return;
  }
  // Tylko kontekst załadowanego modelu: maksimum z katalogu bywa dużo większe i Claude Code nie kompaktowałby rozmowy.
  const { ctxLoaded } = await modelInfo(model);

  const configDir = path.join(root, CONFIG_DIR);
  try {
    await fs.mkdir(configDir, { recursive: true });
    // Historia nie trafia do repozytorium projektu; istniejącego pliku nie nadpisujemy.
    await fs.writeFile(path.join(configDir, ".gitignore"), "*\n", { flag: "wx" }).catch((err: NodeJS.ErrnoException) => {
      if (err.code !== "EEXIST") {
        throw err;
      }
    });
  } catch (err) {
    void vscode.window.showErrorMessage(err instanceof Error ? err.message : String(err));
    return;
  }

  if (!onPath("claude")) {
    const install =
      process.platform === "win32"
        ? "irm https://claude.ai/install.ps1 | iex"
        : "curl -fsSL https://claude.ai/install.sh | bash";
    void vscode.window.showWarningMessage(t("cliNotInstalled", install));
  }

  const { baseUrl, apiKey } = getConfig();
  const terminal = vscode.window.createTerminal({
    name: "Claude Code (LM Studio)",
    cwd: root,
    env: claudeEnv({ baseUrl, apiKey, model, ctxMax: ctxLoaded, configDir }),
    // Na Windows zawsze PowerShell: domyślny WSL nie dostałby tych zmiennych, a cmd nie zna polecenia instalacji.
    shellPath: process.platform === "win32" ? "powershell.exe" : undefined,
    // Bez zapisu terminala (razem z tokenem w env) przy zamknięciu okna; komputer może być publiczny.
    isTransient: true,
  });
  terminal.show();
  terminal.sendText("claude");
}

function onPath(cmd: string): boolean {
  const exts = process.platform === "win32" ? ["", ".exe", ".cmd", ".bat"] : [""];
  return (process.env.PATH ?? "")
    .split(path.delimiter)
    .filter(Boolean)
    .some((dir) => exts.some((ext) => existsSync(path.join(dir, cmd + ext))));
}
