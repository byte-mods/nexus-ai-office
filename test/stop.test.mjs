/**
 * Stop and pause really end the work: with real processes, real shell loops and stand-ins for the CLIs.
 * The shells matter: macOS hides the environment of its own programs, so once the CLI is gone nothing links them to a run.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';

const skip = process.platform === 'win32' && 'needs POSIX process groups';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-stop-'));
process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
const WORK = `
 const beat=(name)=>require('child_process').spawn('/bin/sh',['-c','echo $$ >> pids; while :; do echo x >> '+name+'; sleep 0.1; done'],{detached:true,stdio:'ignore'}).unref();
 const count=n=>{const f='.count-'+n;const v=+(fs.existsSync(f)?fs.readFileSync(f,'utf8'):0)+1;fs.writeFileSync(f,String(v));return v};
 const hang=()=>{beat('beat');setInterval(()=>{},1000)};`;
const CODEX = `#!/usr/bin/env node
const fs=require('fs');const a=process.argv.slice(2);const out=o=>console.log(JSON.stringify(o));
if(a[0]==='--version'){console.log('codex 0');process.exit()} if(a[0]==='login'){console.log('Logged in');process.exit()} if(a[0]!=='exec')process.exit(1);
let t='';process.stdin.on('data',d=>t+=d).on('end',()=>{${WORK}
 const say=(text)=>{out({type:'thread.started',thread_id:'t'.repeat(12)});out({type:'item.completed',item:{id:'m',type:'agent_message',text}});out({type:'turn.completed',usage:{}})};
 const block=o=>'[[nexus-goal]]\\n'+JSON.stringify(o)+'\\n[[/nexus-goal]]';
 const relay=(to,task)=>'[[nexus-relay]]\\n'+JSON.stringify({to,task,needsReply:false})+'\\n[[/nexus-relay]]';
 const task=t.split('# Your task').pop();
 if(/You did not lead/.test(t))return say(block({status:'reached',summary:'ok',criteria:[{text:'built',met:true}]}));
 if(/Your part of the team goal/.test(t)){fs.appendFileSync('starts',process.env.NEXUS_AGENT_ID+'\\n');return count(process.env.NEXUS_AGENT_ID)===1?hang():say('Work done')}
 if(/# Team goal/.test(t))return say(count('lead')===1?block({status:'continue',summary:'go',criteria:[{text:'built',met:false}],tasks:[{to:'backend',task:'api'},{to:'frontend',task:'ui'}]}):block({status:'reached',summary:'done',criteria:[{text:'built',met:true}]}));
 if(/TWO-RELAYS/.test(task))return say('Plan.'+relay('backend','FIRST piece')+relay('backend','SECOND piece'));
 if(/Relay from/.test(t)){fs.appendFileSync('relays','x\\n');return hang()}
 if(/HANG/.test(task))return hang();
 say('Done');
});
`;
// OpenCode 1 answers an option it does not know with its help text and does nothing; OpenCode 2 needs --standalone.
const OPENCODE = `#!/usr/bin/env node
const fs=require('fs');const a=process.argv.slice(2);const V=process.env.STUB_OPENCODE||'1.19.6';
if(a.includes('--help')){console.log('opencode run [message..]\\n --auto'+(V[0]==='1'?'':'\\n --standalone'));process.exit()}
if(a.includes('--version')){console.log(V);process.exit()} if(a[0]==='auth'){console.log('ollama-cloud stored');process.exit()}
if(a[0]==='models'){console.log('ollama-cloud/deepseek-v4.1-flash');process.exit()}
fs.writeFileSync('args.json',JSON.stringify(a));
if(V[0]==='1'&&a.includes('--standalone')){console.error('opencode run [message..]');process.exit(1)}
process.stdin.resume().on('end',()=>{console.log(JSON.stringify({type:'text',sessionID:'ses_stub_stop_01',part:{type:'text',text:'Done'}}))});
`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (ok, what, ms = 60000) => {
  for (const end = Date.now() + ms; Date.now() < end; await wait(60)) {
    const value = await ok();
    if (value) return value;
  }
  throw new Error(`timed out: ${what}`);
};
let server;
const folders = [];
const call = async (p, body, method) => {
  const res = await fetch(`${server.url}/api${p}`, { method: method || (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  return res.json();
};
const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};
const lines = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean) : []);
const office = async (cli = 'codex') => {
  const folder = fs.mkdtempSync(path.join(dir, 'office-'));
  folders.push(folder);
  const { project } = await call('/projects', { name: 'Office', description: 'x', folder });
  const at = `/projects/${project.id}`;
  await call(at, { cli }, 'PATCH');
  const beats = () => lines(path.join(folder, 'beat')).length;
  return {
    at,
    folder,
    working: () => until(() => beats() > 2, 'the shell to work'),
    /** Its shells are gone, and nothing is written any more. */
    silent: async () => {
      const pids = () => lines(path.join(folder, 'pids')).map(Number);
      await until(() => !pids().some(alive), 'the shells to stop', 20000);
      const before = beats();
      await wait(800);
      assert.equal(beats(), before, 'still working after the stop');
      assert.ok(!pids().some(alive));
    },
    runs: async () => (await call(at)).activeRuns.length,
  };
};

before(async () => {
  if (skip) return;
  fs.mkdirSync(path.join(dir, 'bin'));
  fs.writeFileSync(path.join(dir, 'bin', 'codex'), CODEX, { mode: 0o755 });
  fs.writeFileSync(path.join(dir, 'bin', 'opencode'), OPENCODE, { mode: 0o755 });
  process.env.PATH = `${path.join(dir, 'bin')}${path.delimiter}${process.env.PATH}`;
  process.env.NEXUS_MAX_CONCURRENCY = '12';
  // The efforts of a model come from this list, normally fetched from models.dev.
  const model = { id: 'deepseek-v4.1-flash', name: 'DeepSeek V4.1 Flash', reasoning_options: [{ type: 'effort', values: ['low', 'high'] }] };
  fs.mkdirSync(path.join(dir, 'store', 'catalog'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'store', 'catalog', 'models-dev.json'), JSON.stringify({ fetchedAt: Date.now(), data: { 'ollama-cloud': { id: 'ollama-cloud', name: 'Ollama Cloud', models: { [model.id]: model } } } }));
  const { startNexusServer } = await import('../server/app.mjs');
  server = await startNexusServer({ storageDir: path.join(dir, 'store'), port: 0 });
});
after(async () => {
  await server?.close();
  // A failed test must not leave its loops running.
  for (const pid of folders.flatMap((f) => lines(path.join(f, 'pids')))) {
    try {
      process.kill(-Number(pid), 'SIGKILL');
    } catch {
      /* gone, as it should be */
    }
  }
});

test('stopping a task ends the shell commands its CLI had started', { skip }, async () => {
  const o = await office();
  await call(`${o.at}/agents/backend/run`, { message: 'HANG' });
  await o.working();
  await call(`${o.at}/agents/backend/stop`, {});
  await o.silent();
  assert.equal(await o.runs(), 0);
});

test('pausing a goal ends the work at once; continuing gives the same tasks out again', { skip }, async () => {
  const o = await office();
  await call(`${o.at}/goal`, { text: 'Build the whole thing', leadAgentId: 'pm' });
  await until(() => lines(path.join(o.folder, 'starts')).length === 2, 'both to work');
  await o.working();
  const { goal } = await call(`${o.at}/goal`, { action: 'pause' });
  assert.equal(goal.status, 'paused');
  await o.silent();
  assert.equal(await o.runs(), 0);
  assert.equal(lines(path.join(o.folder, 'starts')).length, 2, 'nobody starts while paused');
  await call(`${o.at}/goal`, { action: 'resume' });
  const done = await until(async () => {
    const { goal: g } = await call(`${o.at}/goal`);
    return g.status === 'reached' && g;
  }, 'the goal');
  assert.deepEqual(done.tasks.map((t) => t.status), ['done', 'done']);
  assert.equal(lines(path.join(o.folder, 'starts')).length, 4);
});

test('continuing right after a pause does not pause again', { skip }, async () => {
  const o = await office();
  await call(`${o.at}/goal`, { text: 'Build the whole thing', leadAgentId: 'pm' });
  await until(() => lines(path.join(o.folder, 'starts')).length === 2, 'both to work');
  await call(`${o.at}/goal`, { action: 'pause' });
  await call(`${o.at}/goal`, { action: 'resume' });
  await until(async () => (await call(`${o.at}/goal`)).goal.status === 'reached', 'the goal');
});

test('stopping a goal ends the work of everybody', { skip }, async () => {
  const o = await office();
  await call(`${o.at}/goal`, { text: 'Build the whole thing', leadAgentId: 'pm' });
  await until(() => lines(path.join(o.folder, 'starts')).length === 2, 'both to work');
  await o.working();
  await call(`${o.at}/goal`, { action: 'stop' });
  await o.silent();
  assert.equal(await o.runs(), 0);
  assert.equal(lines(path.join(o.folder, 'starts')).length, 2);
});

test('somebody who is stopped does not start the next piece of the same team task', { skip }, async () => {
  const o = await office();
  await call(`${o.at}/team-task`, { message: 'TWO-RELAYS', leadAgentId: 'pm' });
  await until(() => lines(path.join(o.folder, 'relays')).length === 1, 'the first piece');
  await o.working();
  await call(`${o.at}/agents/backend/stop`, {});
  await o.silent();
  assert.equal(await o.runs(), 0);
  assert.equal(lines(path.join(o.folder, 'relays')).length, 1);
  const { teamTasks } = await call(o.at);
  assert.deepEqual(teamTasks[0].assignments.filter((a) => a.toAgentId === 'backend').map((a) => a.status), ['stopped', 'stopped']);
});

for (const [version, standalone] of [['1.19.6', false], ['2.0.19', true]]) {
  test(`OpenCode ${version} gets only options it knows`, { skip }, async () => {
    process.env.STUB_OPENCODE = version;
    fs.utimesSync(path.join(dir, 'bin', 'opencode'), new Date(), new Date(Date.now() + standalone * 5000)); // an update
    const o = await office('opencode');
    const { agent } = await call(o.at, { agent: { id: 'backend', effort: 'high' } }, 'PATCH');
    assert.equal(agent?.effort, 'high');
    await call(`${o.at}/agents/backend/run`, { message: 'hello' });
    await until(async () => !(await o.runs()), 'the run');
    const args = JSON.parse(fs.readFileSync(path.join(o.folder, 'args.json'), 'utf8'));
    assert.equal(args.includes('--standalone'), standalone);
    const model = args[args.indexOf('-m') + 1];
    assert.deepEqual([model.split('#')[1], args[args.indexOf('--variant') + 1]], standalone ? ['high', 'run'] : [undefined, 'high']);
    const { chats } = await call(o.at);
    assert.equal(chats.backend.at(-1).status, 'done');
  });
}

test('closing Nexus ends the shell commands too', { skip }, async () => {
  const o = await office();
  await call(`${o.at}/agents/backend/run`, { message: 'HANG' });
  await o.working();
  await server.close();
  server = null;
  await o.silent();
});
