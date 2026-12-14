// Zmienne, z którymi Claude Code (polecenie claude) rozmawia z LM Studio zamiast z Anthropic.
// LM Studio ma endpoint /v1/messages w formacie Anthropic; Claude Code sam dopisuje /v1.
export function claudeEnv(o: {
  baseUrl: string;
  apiKey: string;
  model: string;
  ctxMax?: number;
  configDir: string;
}): Record<string, string | null> {
  const env: Record<string, string | null> = {
    ANTHROPIC_BASE_URL: o.baseUrl.replace(/\/v1\/?$/, ""),
    // Token zastępuje logowanie claude.ai; null usuwa ANTHROPIC_API_KEY ze środowiska terminala, żeby nie wygrał.
    ANTHROPIC_AUTH_TOKEN: o.apiKey,
    ANTHROPIC_API_KEY: null,
    // Aliasy (opus, sonnet, haiku, fable) i subagenci też idą do modelu z LM Studio.
    ANTHROPIC_MODEL: o.model,
    ANTHROPIC_DEFAULT_OPUS_MODEL: o.model,
    ANTHROPIC_DEFAULT_SONNET_MODEL: o.model,
    ANTHROPIC_DEFAULT_HAIKU_MODEL: o.model,
    ANTHROPIC_DEFAULT_FABLE_MODEL: o.model,
    CLAUDE_CODE_SUBAGENT_MODEL: o.model,
    // Sesje, historia i pluginy w folderze projektu, nie we wspólnym profilu systemu.
    CLAUDE_CONFIG_DIR: o.configDir,
    // Bez telemetrii i sprawdzania aktualizacji w Anthropic: rozmowa idzie tylko do LM Studio.
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
  };
  if (o.ctxMax) {
    env.CLAUDE_CODE_MAX_CONTEXT_TOKENS = String(o.ctxMax);
  }
  return env;
}
