/** Every CLI is told to sum up its conversation at about 80,000 tokens, and what the user has set stays. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { after } from 'node:test';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-memory-'));
after(() => fs.rmSync(dir, { recursive: true, force: true }));
delete process.env.NEXUS_MEMORY_TOKENS;
const { configureCatalog, modelLimit } = await import('../server/catalog-service.mjs');
const { MEMORY_TOKENS, codexMemory, memoryEnv } = await import('../server/memory.mjs');
fs.mkdirSync(path.join(dir, 'catalog'));
fs.writeFileSync(path.join(dir, 'catalog', 'models-dev.json'), JSON.stringify({ fetchedAt: Date.now(), data: { 'ollama-cloud': { models: {
  'big:1': { name: 'Big', limit: { context: 1000000, input: null, output: 384000 } },
  small: { name: 'Small', limit: { context: 100000, input: null, output: 32000 } },
  old: { name: 'Kept from an older Nexus' },
} } } }));
configureCatalog({ storageDir: dir });
const opencode = (name) => ({ provider: 'opencode', modelArg: `ollama-cloud/${name}` });

test('80,000 tokens unless set otherwise; 0 leaves it to the CLIs', () => {
  assert.equal(MEMORY_TOKENS, 80000);
  assert.deepEqual(codexMemory(), ['-c', 'model_auto_compact_token_limit=80000']);
  assert.deepEqual(codexMemory(0), []);
  for (const provider of ['claude', 'gemini', 'opencode', 'codex']) assert.deepEqual(memoryEnv({ provider, modelArg: 'ollama-cloud/big:1' }, {}, 0), {});
});

test('Claude Code gets a window that is 33,000 larger, never below its smallest', () => {
  assert.deepEqual(memoryEnv({ provider: 'claude' }, {}), { CLAUDE_CODE_AUTO_COMPACT_WINDOW: '113000' });
  assert.equal(memoryEnv({ provider: 'claude' }, {}, 30000).CLAUDE_CODE_AUTO_COMPACT_WINDOW, '100000');
  assert.deepEqual(memoryEnv({ provider: 'claude' }, { CLAUDE_CODE_AUTO_COMPACT_WINDOW: '400000' }), {});
});

test('Gemini CLI gets a share of its window in the lowest layer of settings', () => {
  const { GEMINI_CLI_SYSTEM_DEFAULTS_PATH: file } = memoryEnv({ provider: 'gemini' }, {});
  if (!file) return; // this computer has company defaults, which stay
  assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).model.compressionThreshold, 0.0763);
  fs.rmSync(file);
  assert.deepEqual(memoryEnv({ provider: 'gemini' }, { GEMINI_CLI_SYSTEM_DEFAULTS_PATH: '/x' }), {});
});

test('OpenCode gets the limit for its model only, beside what the user has set', () => {
  assert.equal(modelLimit('ollama-cloud/big:1').context, 1000000);
  const set = memoryEnv(opencode('big:1'), { OPENCODE_CONFIG_CONTENT: JSON.stringify({ theme: 'x', provider: { 'ollama-cloud': { options: { a: 1 }, models: { other: {} } } } }) });
  assert.deepEqual(JSON.parse(set.OPENCODE_CONFIG_CONTENT), { theme: 'x', provider: { 'ollama-cloud': { options: { a: 1 }, models: { other: {}, 'big:1': { limit: { context: 1000000, input: 100000, output: 384000 } } } } } });
  for (const name of ['small', 'old', 'unknown']) assert.deepEqual(memoryEnv(opencode(name), {}), {}, name);
  assert.deepEqual(memoryEnv(opencode('big:1'), { OPENCODE_CONFIG_CONTENT: 'not json' }), {});
  const own = JSON.stringify({ provider: { 'ollama-cloud': { models: { 'big:1': { limit: { context: 5, output: 5 } } } } } });
  assert.deepEqual(memoryEnv(opencode('big:1'), { OPENCODE_CONFIG_CONTENT: own }), {});
});
