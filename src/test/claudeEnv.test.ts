import { test } from "node:test";
import * as assert from "node:assert/strict";
import { claudeEnv } from "../claudeEnv";

test("env dla LM Studio", () => {
  const e = claudeEnv({
    baseUrl: "http://192.168.88.11:1234/v1",
    apiKey: "lm-studio",
    model: "qwen4-35b-a3b",
    ctxMax: 131072,
    configDir: "C:/p/.claude-cli",
  });
  assert.equal(e.ANTHROPIC_BASE_URL, "http://192.168.88.11:1234");
  assert.equal(e.ANTHROPIC_AUTH_TOKEN, "lm-studio");
  assert.equal(e.ANTHROPIC_API_KEY, null);
  assert.equal(e.CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC, "1");
  for (const k of [
    "ANTHROPIC_MODEL",
    "ANTHROPIC_DEFAULT_OPUS_MODEL",
    "ANTHROPIC_DEFAULT_SONNET_MODEL",
    "ANTHROPIC_DEFAULT_HAIKU_MODEL",
    "ANTHROPIC_DEFAULT_FABLE_MODEL",
    "CLAUDE_CODE_SUBAGENT_MODEL",
  ]) {
    assert.equal(e[k], "qwen4-35b-a3b", k);
  }
  assert.equal(e.CLAUDE_CODE_MAX_CONTEXT_TOKENS, "131072");
  assert.equal(e.CLAUDE_CONFIG_DIR, "C:/p/.claude-cli");
});

test("IPv6, https i brak okna kontekstu", () => {
  const e = claudeEnv({ baseUrl: "https://[::1]:8443/v1", apiKey: "x", model: "m", configDir: "/p/.claude-cli" });
  assert.equal(e.ANTHROPIC_BASE_URL, "https://[::1]:8443");
  assert.ok(!("CLAUDE_CODE_MAX_CONTEXT_TOKENS" in e));
});
