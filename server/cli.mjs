import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PROVIDERS } from '../shared/catalog.js';

const isWin = process.platform === 'win32';
const cliPathCache = new Map();

/**
 * GUI apps launched from Finder/Dock get a minimal PATH
 * (/usr/bin:/bin:/usr/sbin:/sbin), so `which` cannot see Homebrew, npm or
 * user-local CLIs even though they work in a terminal. Search the usual
 * install folders as a fallback.
 */
function fallbackCliDirs() {
  const home = os.homedir();
  return [
    process.env.OPENCODE_INSTALL_DIR,
    path.join(home, '.opencode', 'bin'),
    path.join(home, '.local', 'bin'),
    path.join(home, '.cargo', 'bin'),
    path.join(home, '.npm-global', 'bin'),
    path.join(home, 'bin'),
    '/opt/homebrew/bin',
    '/usr/local/bin',
    '/usr/bin',
  ].filter(Boolean);
}

/** Child env for CLIs: GUI apps have a minimal PATH, but codex/claude are
 *  `#!/usr/bin/env node` scripts and need Homebrew/user bins on PATH too. */
function cliEnv(extra = {}) {
  const current = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  const merged = [...current];
  for (const dir of fallbackCliDirs()) {
    if (!merged.includes(dir)) merged.push(dir);
  }
  return { ...process.env, PATH: merged.join(path.delimiter), NO_COLOR: '1', FORCE_COLOR: '0', ...extra };
}

/** Quote a single argument for cmd.exe. All arguments we pass are server-controlled. */
function quoteWinArg(arg) {
  const s = String(arg);
  if (/^[A-Za-z0-9_\-=.:\\/@+]+$/.test(s)) return s;
  return `"${s.replace(/"/g, '\\"')}"`;
}

function buildWinCommand(exe, args) {
  const parts = [`"${exe}"`, ...args.map(quoteWinArg)];
  return `"${parts.join(' ')}"`;
}

/** Locate the real CLI shim/executable on this machine. */
export function findCli(cli) {
  if (cliPathCache.has(cli)) return cliPathCache.get(cli);
  let found = null;
  try {
    if (isWin) {
      const res = spawnSync('where.exe', [cli], { encoding: 'utf8', windowsHide: true, timeout: 8000 });
      const candidates = (res.stdout || '')
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter((p) => p && fs.existsSync(p));
      const score = (p) => {
        const ext = path.extname(p).toLowerCase();
        if (ext === '.exe') return 4;
        if (ext === '.cmd' || ext === '.bat') return 3;
        if (ext === '.com') return 2;
        return 1;
      };
      candidates.sort((a, b) => score(b) - score(a));
      found = candidates[0] || null;
    } else {
      try {
        const res = spawnSync('which', [cli], { encoding: 'utf8', timeout: 8000 });
        found = (res.stdout || '').split(/\r?\n/).map((s) => s.trim()).find(Boolean) || null;
      } catch {
        found = null;
      }
      if (!found) {
        for (const dir of fallbackCliDirs()) {
          const candidate = path.join(dir, cli);
          try {
            if (fs.statSync(candidate).isFile()) {
              fs.accessSync(candidate, fs.constants.X_OK);
              found = candidate;
              break;
            }
          } catch {
            /* keep looking */
          }
        }
      }
    }
  } catch {
    found = null;
  }
  if (found) cliPathCache.set(cli, found); // a missing one may be installed while Nexus runs
  return found;
}

/** Build spawn parameters that work for .cmd shims on Windows and plain binaries elsewhere. */
export function spawnSpec(cli, args, options = {}) {
  const exe = findCli(cli);
  if (!exe) {
    const err = new Error(`The "${cli}" CLI was not found on your PATH. Install it and restart Nexus.`);
    err.code = 'CLI_NOT_FOUND';
    throw err;
  }
  if (isWin) {
    return {
      command: process.env.ComSpec || 'cmd.exe',
      args: ['/d', '/s', '/c', buildWinCommand(exe, args)],
      options: { windowsVerbatimArguments: true, windowsHide: true, ...options },
    };
  }
  const opts = { windowsHide: true, ...options };
  opts.env = cliEnv(options.env || {});
  return { command: exe, args, options: opts };
}

/** Synchronous CLI call used for health/auth checks. */
export function runCliSync(cli, args, { timeout = 15000 } = {}) {
  const exe = findCli(cli);
  if (!exe) return { ok: false, status: null, stdout: '', stderr: '', missing: true };
  const spec = isWin
    ? {
        command: process.env.ComSpec || 'cmd.exe',
        args: ['/d', '/s', '/c', buildWinCommand(exe, args)],
        options: {
          windowsVerbatimArguments: true,
          windowsHide: true,
          encoding: 'utf8',
          timeout,
          cwd: os.homedir(),
          env: cliEnv(),
        },
      }
    : {
        command: exe,
        args,
        options: {
          windowsHide: true,
          encoding: 'utf8',
          timeout,
          cwd: os.homedir(),
          env: cliEnv(),
        },
      };
  const res = spawnSync(spec.command, spec.args, spec.options);
  return {
    ok: !res.error && res.status === 0,
    status: res.status,
    stdout: res.stdout || '',
    stderr: res.stderr || '',
    error: res.error || null,
    missing: false,
  };
}

/** Spawn a long-running headless agent CLI. Prompt is always delivered through stdin. */
export function spawnAgentCli(cli, args, options) {
  const spec = spawnSpec(cli, args, options);
  return spawn(spec.command, spec.args, spec.options);
}

/** Read Gemini CLI's own auth state: env vars, settings.json auth type, OAuth creds or API key. */
function geminiAuthState() {
  const env = process.env;
  const base = env.GEMINI_CLI_HOME || os.homedir();
  const home = path.join(base, '.gemini');
  const readJson = (file) => {
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch {
      return null;
    }
  };
  const settings = readJson(path.join(home, 'settings.json')) || {};
  const authCfg = settings.security?.auth || {};
  let hasStoredCreds = false;
  try {
    hasStoredCreds = fs.statSync(path.join(home, 'gemini-credentials.json')).size > 0;
  } catch {
    /* no encrypted credential store */
  }
  const envAuth =
    env.GOOGLE_GENAI_USE_GCA === 'true'
      ? 'oauth-personal'
      : env.GOOGLE_GENAI_USE_VERTEXAI === 'true'
        ? 'vertex-ai'
        : env.GOOGLE_GEMINI_BASE_URL
          ? 'gateway'
          : env.GEMINI_API_KEY
            ? 'gemini-api-key'
            : env.CLOUD_SHELL === 'true' || env.GEMINI_CLI_USE_COMPUTE_ADC === 'true'
              ? 'compute-default-credentials'
              : null;
  const authType = authCfg.selectedType || envAuth;
  if (!authType) return { authenticated: false, note: 'Sign in required' };
  if (authCfg.useExternal) return { authenticated: true, note: 'Configured' };
  if (authType === 'gemini-api-key') {
    const key = env.GEMINI_API_KEY || env.GOOGLE_API_KEY || settings.apiKey || authCfg.apiKey || '';
    return key || hasStoredCreds ? { authenticated: true, note: 'Signed in' } : { authenticated: false, note: 'API key missing' };
  }
  if (authType === 'oauth-personal') {
    const creds = readJson(path.join(home, 'oauth_creds.json'));
    const accounts = readJson(path.join(home, 'google_accounts.json'));
    const hasCreds = Boolean(creds && (creds.refresh_token || creds.access_token));
    const hasAccount = Boolean(accounts && accounts.active);
    const hasEnvToken = Boolean(env.GOOGLE_CLOUD_ACCESS_TOKEN);
    return hasCreds || hasAccount || hasStoredCreds || hasEnvToken
      ? { authenticated: true, note: 'Signed in' }
      : { authenticated: false, note: 'Sign in required' };
  }
  if (authType === 'vertex-ai') {
    const ok = Boolean(env.GOOGLE_CLOUD_PROJECT || env.GOOGLE_CLOUD_PROJECT_ID || env.GOOGLE_APPLICATION_CREDENTIALS);
    return ok ? { authenticated: true, note: 'Signed in' } : { authenticated: false, note: 'Vertex AI credentials missing' };
  }
  if (authType === 'gateway') return { authenticated: true, note: 'Gateway ready' };
  if (authType === 'compute-default-credentials' || authType === 'cloud-shell') return { authenticated: true, note: 'Configured' };
  return { authenticated: true, note: 'Configured' };
}

let providerCache = { at: 0, data: null };

export function detectProviders(force = false) {
  const now = Date.now();
  if (!force && providerCache.data && now - providerCache.at < 30000) return providerCache.data;
  const list = [];
  for (const provider of Object.values(PROVIDERS)) {
    const exe = findCli(provider.cli);
    const base = {
      id: provider.id,
      name: provider.name,
      vendor: provider.vendor,
      cli: provider.cli,
      accent: provider.accent,
      blurb: provider.blurb,
      installed: false,
      authenticated: false,
      ready: false,
      version: null,
      note: process.env.NEXUS_INSTALLING === provider.id ? 'Installing…' : 'Not installed',
    };
    if (!exe) {
      list.push(base);
      continue;
    }
    base.installed = true;
    base.note = 'Installed';
    try {
      const ver = runCliSync(provider.cli, ['--version'], { timeout: 10000 });
      const line = (ver.stdout || ver.stderr || '').split(/\r?\n/).map((s) => s.trim()).find(Boolean) || '';
      base.version = line.replace(/\s*\(Claude Code\)\s*$/i, '').trim() || null;
    } catch {
      /* ignore */
    }
    try {
      if (provider.id === 'claude') {
        const auth = runCliSync(provider.cli, ['auth', 'status'], { timeout: 12000 });
        const raw = (auth.stdout || '').trim();
        const start = raw.indexOf('{');
        if (start >= 0) {
          const json = JSON.parse(raw.slice(start));
          base.authenticated = Boolean(json.loggedIn);
          base.note = base.authenticated ? 'Signed in' : 'Sign in required';
        } else {
          base.note = 'Sign in required';
        }
      } else if (provider.id === 'opencode') {
        const auth = runCliSync(provider.cli, ['auth', 'list'], { timeout: 12000 });
        const authText = `${auth.stdout || ''}\n${auth.stderr || ''}`;
        const hasStored = /stored|ollama|anthropic|openai|api key/i.test(authText);
        let modelsOk = false;
        try {
          const models = runCliSync(provider.cli, ['models'], { timeout: 20000 });
          modelsOk = models.ok && models.stdout.trim().length > 0;
        } catch {
          modelsOk = false;
        }
        base.authenticated = hasStored || modelsOk;
        base.note = base.authenticated ? (hasStored ? 'Signed in' : 'Models ready') : 'Sign in required';
      } else if (provider.id === 'gemini') {
        const auth = geminiAuthState();
        base.authenticated = auth.authenticated;
        base.note = auth.note;
      } else {
        const auth = runCliSync(provider.cli, ['login', 'status'], { timeout: 12000 });
        const text = `${auth.stdout || ''}\n${auth.stderr || ''}`;
        base.authenticated = /logged in/i.test(text) && !/not logged in/i.test(text);
        base.note = base.authenticated ? 'Signed in' : 'Sign in required';
      }
    } catch {
      base.note = 'Installed · auth unknown';
    }
    base.ready = base.installed && base.authenticated;
    list.push(base);
  }
  providerCache = { at: now, data: list };
  return list;
}

export function providerStatus(id) {
  return detectProviders().find((p) => p.id === id) || null;
}

let standalone = null;
/**
 * OpenCode v2 runs go through a shared background service unless `--standalone`
 * is passed; the classic v1 CLI has no such flag (and runs in-process already).
 * Asked once per installed program: again after an update, or when it gave no answer.
 */
export function opencodeSupportsStandalone() {
  const file = findCli('opencode');
  const changed = (file && fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs) || 0;
  if (standalone?.file === file && standalone.changed === changed) return standalone.yes;
  const help = runCliSync('opencode', ['run', '--help'], { timeout: 20000 });
  const text = `${help.stdout || ''}\n${help.stderr || ''}`;
  const yes = /--standalone\b/.test(text);
  if (text.trim()) standalone = { file, changed, yes };
  return yes;
}

/** Kill a CLI process and all of its children (cmd shim -> node -> agent). */
export function killProcessTree(child, { force = false, graceMs = 2500 } = {}) {
  if (!child || !child.pid) return Promise.resolve();
  const pid = child.pid;
  if (isWin) {
    spawn('taskkill', ['/pid', String(pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
    return Promise.resolve();
  }
  // Runs are spawned detached, so the child is a process-group leader. Kill the
  // whole group even if the direct child already exited: OpenCode helpers can
  // outlive the CLI. `force` waits briefly, then SIGKILLs, so app quit does not
  // finish before the processes are really gone.
  const groupAlive = () => {
    try {
      process.kill(-pid, 0);
      return true;
    } catch {
      return false;
    }
  };
  if (child.exitCode !== null && !groupAlive()) return Promise.resolve();
  try {
    process.kill(-pid, 'SIGTERM');
  } catch {
    try {
      if (child.exitCode === null) child.kill('SIGTERM');
    } catch {
      /* already gone */
    }
  }
  const hardKill = () => {
    if (!groupAlive()) return;
    try {
      process.kill(-pid, 'SIGKILL');
    } catch {
      /* already gone */
    }
  };
  if (!force) {
    setTimeout(hardKill, graceMs).unref?.();
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const deadline = Date.now() + Math.min(graceMs, 1500);
    const tick = () => {
      if (!groupAlive() || Date.now() >= deadline) {
        hardKill();
        resolve();
        return;
      }
      setTimeout(tick, 75);
    };
    tick();
  });
}
