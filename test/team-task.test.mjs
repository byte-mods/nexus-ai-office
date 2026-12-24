/**
 * Team task tracking against a real Nexus server with a stand-in OpenCode CLI:
 * lead plans and relays two assignments -> the team task exposes every member's task and live status
 * (lead done, one relay running, the other queued with one lane) -> all assignments complete.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';

const isWin = process.platform === 'win32';
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-team-task-'));

const STUB = `#!/usr/bin/env node
const args = process.argv.slice(2);
if (args.includes('--version')) { console.log('opencode 9.9.9-stub'); process.exit(0); }
if (args[0] === 'auth' && args[1] === 'list') { console.log('ollama-cloud stored'); process.exit(0); }
if (args[0] === 'models') { console.log('ollama-cloud/deepseek-v4.1-flash:1214'); process.exit(0); }
let prompt = '';
const finish = (text) => {
  console.log(JSON.stringify({ type: 'text', sessionID: 'ses_stub_team_01', part: { type: 'text', text } }));
  process.exit(0);
};
process.stdin.on('data', (d) => (prompt += d)).on('end', () => {
  if (prompt.includes('TEAM-TASK-PROBE')) {
    const relay = (o) => '[[nexus-relay]]\\n' + JSON.stringify(o) + '\\n[[/nexus-relay]]';
    finish(
      'Lead plan written.' +
        relay({ to: 'frontend', task: 'Build the UI proof file', needsReply: false }) +
        relay({ to: 'backend', task: 'Build the API proof file', needsReply: false })
    );
    return;
  }
  if (prompt.includes('Relay from')) {
    setTimeout(() => finish('Relay task finished.'), 700);
    return;
  }
  finish('OK');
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
  fs.writeFileSync(path.join(bin, 'stub-opencode.mjs'), STUB);
  if (isWin) {
    fs.writeFileSync(path.join(bin, 'opencode.cmd'), '@echo off\r\nnode "%~dp0stub-opencode.mjs" %*\r\n');
  } else {
    fs.writeFileSync(path.join(bin, 'opencode'), '#!/usr/bin/env sh\nexec node "$(dirname "$0")/stub-opencode.mjs" "$@"\n', { mode: 0o755 });
  }
  process.env.PATH = `${bin}${path.delimiter}${process.env.PATH}`;
  process.env.NEXUS_MAX_CONCURRENCY = '1';
  process.env.NEXUS_MODELS_DEV_OFFLINE = '1';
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

test('a team task shows every member assignment and live progress', async () => {
  const folder = path.join(root, 'office');
  fs.mkdirSync(folder, { recursive: true });
  const { project } = (await call('/projects', { name: 'Team Board Office', description: 'x', folder })).body;
  const pid = project.id;
  await call(`/projects/${pid}`, { cli: 'opencode' }, 'PATCH');

  const launched = await call(`/projects/${pid}/team-task`, { message: 'TEAM-TASK-PROBE: ship the feature with the team', leadAgentId: 'pm' });
  assert.equal(launched.status, 202, JSON.stringify(launched.body));

  let sawParallel = false;
  let final = null;
  const end = Date.now() + 15000;
  while (Date.now() < end) {
    await sleep(100);
    const detail = (await call(`/projects/${pid}`)).body;
    const team = detail.teamTasks?.[0];
    if (!team) continue;
    const lead = team.assignments.find((a) => a.kind === 'lead');
    const relays = team.assignments.filter((a) => a.kind === 'relay');
    if (lead?.status === 'done' && relays.some((a) => a.status === 'running') && relays.some((a) => a.status === 'queued')) {
      sawParallel = true;
    }
    if (team.status === 'done' && team.assignments.length >= 3 && team.assignments.every((a) => a.status === 'done')) {
      final = team;
      break;
    }
  }

  assert.ok(sawParallel, 'while one lane is busy, the second relay waits queued and both tasks are listed');
  assert.ok(final, 'the team task finishes with every assignment done');
  assert.equal(final.task, 'TEAM-TASK-PROBE: ship the feature with the team');
  assert.equal(final.leadAgentId, 'pm');
  assert.equal(final.assignments.length, 3);
  const lead = final.assignments.find((a) => a.kind === 'lead');
  assert.equal(lead.toAgentId, 'pm');
  assert.match(lead.summary, /Lead plan written/);
  const byAgent = Object.fromEntries(final.assignments.filter((a) => a.kind === 'relay').map((a) => [a.toAgentId, a]));
  assert.match(byAgent.frontend.task, /Build the UI proof file/);
  assert.match(byAgent.backend.task, /Build the API proof file/);
  assert.equal(byAgent.frontend.status, 'done');
  assert.equal(byAgent.backend.status, 'done');
  assert.match(byAgent.frontend.summary, /Relay task finished/);
  assert.ok(byAgent.frontend.durationMs >= 600, 'relay duration is recorded');
  assert.ok(final.assignments.every((a) => typeof a.startedAt === 'number' && typeof a.finishedAt === 'number'));
});
