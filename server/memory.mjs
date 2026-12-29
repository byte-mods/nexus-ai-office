/**
 * How much of its conversation an agent carries along. A CLI sends the whole conversation again at every step, so a
 * long one is paid for hundreds of times. Every CLI can sum up the older part, but by default does so only when the
 * model is nearly full: at 168,000 tokens or more. Here it happens at NEXUS_MEMORY_TOKENS (80,000; 0 leaves it to the CLI).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { modelLimit } from './catalog-service.mjs';

const wanted = Number(process.env.NEXUS_MEMORY_TOKENS ?? 80000);
export const MEMORY_TOKENS = Number.isFinite(wanted) && wanted > 0 ? Math.max(20000, Math.round(wanted)) : 0;

/** Claude Code sums up 33,000 tokens before the window it is given is full, and takes no window below 100,000. */
const CLAUDE_ROOM = 33000;
/** OpenCode keeps this much of a model's input free (less if the model answers with less). */
const OPENCODE_ROOM = 20000;
const OPENCODE_ANSWER = 32000;
/** Gemini CLI takes a share of the window, which is the same for all its models. */
const GEMINI_WINDOW = 1048576;
const GEMINI_DEFAULTS = {
  darwin: '/Library/Application Support/GeminiCli/system-defaults.json',
  win32: 'C:\\ProgramData\\gemini-cli\\system-defaults.json',
}[process.platform] || '/etc/gemini-cli/system-defaults.json';

/** Codex: extra arguments. */
export const codexMemory = (tokens = MEMORY_TOKENS) => (tokens ? ['-c', `model_auto_compact_token_limit=${tokens}`] : []);

/** The others: extra environment. What the user has set for these programs stays as it is. */
export function memoryEnv(model, env = process.env, tokens = MEMORY_TOKENS) {
  if (!tokens) return {};
  if (model.provider === 'claude') {
    return env.CLAUDE_CODE_AUTO_COMPACT_WINDOW ? {} : { CLAUDE_CODE_AUTO_COMPACT_WINDOW: String(Math.max(100000, tokens + CLAUDE_ROOM)) };
  }
  if (model.provider === 'gemini') {
    // The lowest layer of its settings: a threshold in the user's or the project's settings.json still counts.
    if (env.GEMINI_CLI_SYSTEM_DEFAULTS_PATH || fs.existsSync(GEMINI_DEFAULTS)) return {};
    const file = path.join(os.tmpdir(), `nexus-gemini-memory-${tokens}-${process.pid}.json`);
    fs.writeFileSync(file, JSON.stringify({ model: { compressionThreshold: Math.min(0.5, Number((tokens / GEMINI_WINDOW).toFixed(4))) } }));
    return { GEMINI_CLI_SYSTEM_DEFAULTS_PATH: file };
  }
  if (model.provider === 'opencode') {
    const limit = modelLimit(model.modelArg);
    if (!limit?.context || !limit.output) return {}; // a model of the user's own: only they know its size
    const input = tokens + Math.min(OPENCODE_ROOM, limit.output, OPENCODE_ANSWER);
    if (input >= (limit.input || limit.context - Math.min(limit.output, OPENCODE_ANSWER))) return {}; // a small model sums up earlier anyway
    let config = {};
    try {
      if (env.OPENCODE_CONFIG_CONTENT) config = JSON.parse(env.OPENCODE_CONFIG_CONTENT);
    } catch {
      return {};
    }
    const slash = model.modelArg.indexOf('/');
    const [upstream, name] = [model.modelArg.slice(0, slash), model.modelArg.slice(slash + 1)];
    const provider = config.provider?.[upstream] || {};
    const own = provider.models?.[name] || {};
    if (own.limit) return {};
    return {
      OPENCODE_CONFIG_CONTENT: JSON.stringify({
        ...config,
        provider: { ...config.provider, [upstream]: { ...provider, models: { ...provider.models, [name]: { ...own, limit: { context: limit.context, input, output: limit.output } } } } },
      }),
    };
  }
  return {};
}
