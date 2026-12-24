/**
 * Gemini CLI provider against a real Nexus server with a stand-in `gemini` CLI:
 * model discovery, office-wide CLI switch, stream-json events (init/message/tool_use/tool_result/result),
 * thought cloud mapping, session resume with --resume, and usage stats.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';

const isWin = process.platform === 'win32';
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-gemini-'));
const LOG = path.join(root, 'calls.jsonl');
const SESSION_ID = '11111111-2222-3333-4444-555555555555';

const STUB = `#!/usr/bin/env node
import fs from 'node:fs';
const args = process.argv.slice(2);
if (args.includes('--version')) { console.log('0.74.1'); process.exit(0); }
if (args[0] === 'models' && args.includes('json')) {
  console.log(JSON.stringify([
    { modelId: 'auto', id: 'auto', name: 'Auto', displayName: 'Auto', description: 'Let Gemini CLI decide the best model for the task.' },
    { modelId: 'gemini-2.5-pro', id: 'gemini-2.5-pro', displayName: 'gemini-2.5-pro', description: '' },
    { modelId: 'gemini-3.5-flash', id: 'gemini-3.5-flash', displayName: 'gemini-3.5-flash', description: '' },
    { modelId: 'gemini-3.1-flash-lite', id: 'gemini-3.1-flash-lite', displayName: 'gemini-3.1-flash-lite', description: '' },
  ]));
  process.exit(0);
}
let prompt = '';
const out = (o) => console.log(JSON.stringify(o));
process.stdin.on('data', (d) => (prompt += d)).on('end', () => {
  if (process.env.GEMINI_STUB_LOG) {
    fs.appendFileSync(process.env.GEMINI_STUB_LOG, JSON.stringify({ args, prompt }) + '\\n');
  }
  const resumed = args.includes('--resume');
  out({ type: 'init', timestamp: new Date().toISOString(), session_id: '${SESSION_ID}', model: 'gemini-3.5-flash' });
  out({ type: 'message', timestamp: new Date().toISOString(), role: 'user', content: prompt });
  if (!resumed) {
    out({ type: 'tool_use', timestamp: new Date().toISOString(), tool_name: 'write_file', tool_id: 'tool-1', parameters: { file_path: 'proof.txt', content: 'hello' } });
    out({ type: 'tool_result', timestamp: new Date().toISOString(), tool_id: 'tool-1', status: 'success', output: 'ok' });
    out({ type: 'message', timestamp: new Date().toISOString(), role: 'assistant', content: 'All done: **PONG**', delta: true });
  } else {
    out({ type: 'message', timestamp: new Date().toISOString(), role: 'assistant', content: 'Resumed and done.', delta: true });
  }
  out({ type: 'result', timestamp: new Date().toISOString(), status: 'success', stats: { total_tokens: 20, input_tokens: 15, output_tokens: 5, cached: 3, tool_calls: 1, duration_ms: 12 } });
});
`;

let server;
const call = async (p, body, method) => {
  const res = await fetch(`${server.url}/api${p}`, {
    method: method || (body ? 'POST' : 'GET'),
    headers: { 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* ignore */
  }
  return { status: res.status, body: json };
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

before(async () => {
  const bin = path.join(root, 'bin');
  fs.mkdirSync(bin, { recursive: true });
  fs.writeFileSync(path.join(bin, 'stub-gemini.mjs'), STUB);
  if (isWin) {
    fs.writeFileSync(path.join(bin, 'gemini.cmd'), '@echo off\r\nnode "%~dp0stub-gemini.mjs" %*\r\n');
  } else {
    fs.writeFileSync(path.join(bin, 'gemini'), '#!/usr/bin/env sh\nexec node "$(dirname "$0")/stub-gemini.mjs" "$@"\n', { mode: 0o755 });
  }
  process.env.PATH = `${bin}${path.delimiter}${process.env.PATH}`;
  process.env.GEMINI_API_KEY = 'stub-gemini-key';
  process.env.GEMINI_CLI_HOME = path.join(root, 'home');
  process.env.GEMINI_STUB_LOG = LOG;
  process.env.NEXUS_MODELS_DEV_OFFLINE = '1';
  process.env.NEXUS_MAX_CONCURRENCY = '4';
  const { startNexusServer } = await import('../server/app.mjs');
  server = await startNexusServer({ storageDir: path.join(root, 'store'), port: 0 });
});

after(async () => {
  await server?.close();
  try {
    fs.rmSync(root, { recursive: true, force: true });
  } catch {
    /* Windows may briefly hold a handle */
  }
});

const waitRun = async (pid, agentId, count) => {
  const end = Date.now() + 15000;
  let last = null;
  while (Date.now() < end) {
    const d = (await call(`/projects/${pid}`)).body;
    const msgs = d.chats[agentId] || [];
    last = { active: d.activeRuns.filter((r) => r.agentId === agentId).length, msgs, project: d.project };
    if (last.active === 0 && msgs.length > count && msgs[msgs.length - 1]?.role === 'assistant') return last;
    await sleep(120);
  }
  throw new Error('timed out: ' + JSON.stringify({ msgs: last?.msgs?.slice(-1), active: last?.active }));
};

test('Gemini CLI provider: discovered models, stream-json run, thoughts, usage and session resume', async () => {
  const catalog = (await call('/catalog?refresh=1')).body;
  const geminiModels = catalog.models.filter((m) => m.provider === 'gemini');
  for (const wanted of ['gemini-3.5-flash', 'gemini-2.5-pro', 'gemini-3.1-flash-lite', 'auto']) {
    assert.ok(geminiModels.some((m) => m.modelArg === wanted), `missing ${wanted}`);
  }
  assert.ok(geminiModels.some((m) => m.recommended), 'a recommended Gemini model is set');
  assert.equal(catalog.sources.gemini, 'cli');
  const provider = catalog.providers.find((p) => p.id === 'gemini');
  assert.equal(provider.installed, true);
  assert.equal(provider.authenticated, true);
  assert.equal(provider.version, '0.74.1');

  const folder = path.join(root, 'office');
  fs.mkdirSync(folder, { recursive: true });
  const { project } = (await call('/projects', { name: 'Gemini Office', description: 'Gemini CLI integration test', folder })).body;
  const pid = project.id;

  // Switching the office CLI to Gemini picks the recommended Gemini model for everyone.
  const switched = await call(`/projects/${pid}`, { cli: 'gemini' }, 'PATCH');
  assert.equal(switched.status, 200, JSON.stringify(switched.body));
  assert.equal(switched.body.cli, 'gemini');
  assert.match(switched.body.agents.frontend.modelId, /^gemini:/);
  assert.equal(switched.body.agents.frontend.effort, 'default');

  const first = await call(`/projects/${pid}/agents/frontend/run`, { message: 'Write proof.txt and reply PONG' });
  assert.equal(first.status, 202, JSON.stringify(first.body));
  const done = await waitRun(pid, 'frontend', 0);
  const msg = done.msgs[done.msgs.length - 1];
  assert.equal(msg.status, 'done');
  assert.match(msg.content, /All done: \*\*PONG\*\*/);
  assert.ok(msg.steps.some((s) => /Writing proof\.txt/.test(s.text)), JSON.stringify(msg.steps));
  assert.ok(msg.steps.some((s) => /Saved proof\.txt/.test(s.text)), JSON.stringify(msg.steps));
  assert.equal(msg.usage.inputTokens, 15);
  assert.equal(msg.usage.outputTokens, 5);
  assert.equal(msg.usage.cachedInputTokens, 3);
  assert.equal(msg.usage.toolCalls, 1);
  assert.equal(done.project.agents.frontend.sessions.gemini.id, SESSION_ID);

  const calls = fs.readFileSync(LOG, 'utf8').trim().split(/\r?\n/).map((l) => JSON.parse(l));
  assert.equal(calls.length, 1);
  assert.ok(calls[0].args.includes('--output-format') && calls[0].args.includes('stream-json'));
  const modelIdx = calls[0].args.indexOf('--model');
  assert.ok(modelIdx >= 0 && calls[0].args[modelIdx + 1] === switched.body.agents.frontend.modelId.slice('gemini:'.length));
  assert.ok(calls[0].args.includes('--yolo'));
  assert.ok(calls[0].args.includes('--skip-trust'));
  assert.ok(!calls[0].args.includes('--resume'));
  assert.match(calls[0].prompt, /Write proof\.txt and reply PONG/);

  // Second task resumes the saved Gemini session.
  const second = await call(`/projects/${pid}/agents/frontend/run`, { message: 'Continue please' });
  assert.equal(second.status, 202, JSON.stringify(second.body));
  const done2 = await waitRun(pid, 'frontend', 2);
  const msg2 = done2.msgs[done2.msgs.length - 1];
  assert.equal(msg2.status, 'done');
  assert.match(msg2.content, /Resumed and done\./);
  const calls2 = fs.readFileSync(LOG, 'utf8').trim().split(/\r?\n/).map((l) => JSON.parse(l));
  assert.equal(calls2.length, 2);
  const idx = calls2[1].args.indexOf('--resume');
  assert.ok(idx >= 0 && calls2[1].args[idx + 1] === SESSION_ID, JSON.stringify(calls2[1].args));
});
