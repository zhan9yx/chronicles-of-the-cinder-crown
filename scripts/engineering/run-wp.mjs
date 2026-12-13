#!/usr/bin/env node
/**
 * @file scripts/engineering/run-wp.mjs
 * WP-00-02 Unified Work Package Test Runner.
 *
 * Discovers and runs `node --test tests/wp/<WP-ID>/*.test.{js,mjs}` cleanly,
 * returning exit code 0 only when all discovered tests pass (and non-zero on
 * missing WP, missing tests, or test failure).
 *
 * Usage:
 *   node scripts/engineering/run-wp.mjs <WP-ID> [--with-gates] [--list] [--root <dir>] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');
export const DEFAULT_MANIFEST_REL = 'engineering/ownership/manifest.json';

function toPosix(p) {
  return p.split(path.sep).join('/');
}

/**
 * Load and resolve a WP entry by ID (case-insensitive) from manifest.json.
 */
export function resolveWpEntry(repoRoot, rawWpId) {
  const manifestPath = path.join(repoRoot, DEFAULT_MANIFEST_REL);
  if (!fs.existsSync(manifestPath)) {
    return { wp: null, manifestFound: false, canonicalId: rawWpId };
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const upper = String(rawWpId || '').trim().toUpperCase();
  const wp = (manifest.workPackages || []).find((w) => w.id.toUpperCase() === upper) || null;
  return {
    wp,
    manifestFound: true,
    canonicalId: wp ? wp.id : rawWpId,
  };
}

/**
 * Recursively find all `*.test.js` and `*.test.mjs` files under `tests/wp/<WP-ID>/`.
 */
export function discoverWpTests(repoRoot, wpId) {
  const wpTestDir = path.join(repoRoot, 'tests', 'wp', wpId);
  if (!fs.existsSync(wpTestDir) || !fs.statSync(wpTestDir).isDirectory()) {
    return [];
  }
  const results = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(abs);
      } else if (entry.isFile() && (entry.name.endsWith('.test.js') || entry.name.endsWith('.test.mjs'))) {
        results.push(toPosix(path.relative(repoRoot, abs)));
      }
    }
  }
  walk(wpTestDir);
  results.sort();
  return results;
}

/**
 * Execute all unit tests for `<wpId>` via `node --test`.
 */
export function runWp(rawWpId, options = {}) {
  const repoRoot = path.resolve(options.root || DEFAULT_REPO_ROOT);
  const capture = Boolean(options.capture);
  const allowEmpty = Boolean(options.allowEmpty);
  const listOnly = Boolean(options.list);
  const withGates = Boolean(options.withGates);

  if (!rawWpId || typeof rawWpId !== 'string') {
    return {
      ok: false,
      exitCode: 1,
      wpId: null,
      testFiles: [],
      error: 'Missing required <WP-ID> argument',
    };
  }

  const { wp, manifestFound, canonicalId } = resolveWpEntry(repoRoot, rawWpId);
  if (manifestFound && !wp && !options.allowUnknownWp) {
    return {
      ok: false,
      exitCode: 1,
      wpId: rawWpId,
      testFiles: [],
      error: `Unknown Work Package "${rawWpId}" (not found in ${DEFAULT_MANIFEST_REL})`,
    };
  }

  const testFiles = discoverWpTests(repoRoot, canonicalId);
  if (testFiles.length === 0) {
    return {
      ok: allowEmpty,
      exitCode: allowEmpty ? 0 : 1,
      wpId: canonicalId,
      testFiles: [],
      skippedEmpty: allowEmpty,
      error: allowEmpty ? null : `No *.test.js or *.test.mjs files found under tests/wp/${canonicalId}/`,
    };
  }

  if (listOnly) {
    return {
      ok: true,
      exitCode: 0,
      wpId: canonicalId,
      testFiles,
      listed: true,
    };
  }

  const childEnv = { ...process.env };
  delete childEnv.NODE_TEST_CONTEXT;

  const startMs = Date.now();
  const proc = spawnSync(process.execPath, ['--test', ...testFiles], {
    cwd: repoRoot,
    env: childEnv,
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
  });
  const durationMs = Date.now() - startMs;
  const exitCode = typeof proc.status === 'number' ? proc.status : 1;

  const result = {
    ok: exitCode === 0,
    exitCode,
    wpId: canonicalId,
    testFiles,
    durationMs,
    stdout: capture ? proc.stdout : undefined,
    stderr: capture ? proc.stderr : undefined,
    gates: [],
  };

  if (result.ok && withGates) {
    const gateCommands = [
      { name: 'check-contracts', args: [path.join(__dirname, 'check-contracts.mjs'), '--root', repoRoot] },
      { name: 'check-ownership', args: [path.join(__dirname, 'check-ownership.mjs'), canonicalId, '--root', repoRoot] },
    ];
    for (const gate of gateCommands) {
      const gProc = spawnSync(process.execPath, gate.args, {
        cwd: repoRoot,
        encoding: 'utf8',
        stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
      });
      const gCode = typeof gProc.status === 'number' ? gProc.status : 1;
      result.gates.push({ name: gate.name, ok: gCode === 0, exitCode: gCode });
      if (gCode !== 0) {
        result.ok = false;
        result.exitCode = gCode;
        break;
      }
    }
  }

  return result;
}

function parseCliArgs(argv) {
  const opts = {
    wpId: null,
    root: DEFAULT_REPO_ROOT,
    withGates: false,
    list: false,
    allowEmpty: false,
    allowUnknownWp: false,
    json: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--root' && argv[i + 1]) {
      opts.root = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--with-gates') {
      opts.withGates = true;
    } else if (arg === '--list') {
      opts.list = true;
    } else if (arg === '--allow-empty') {
      opts.allowEmpty = true;
    } else if (arg === '--allow-unknown') {
      opts.allowUnknownWp = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (!arg.startsWith('-') && !opts.wpId) {
      opts.wpId = arg;
    }
  }
  return opts;
}

function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  if (!opts.wpId) {
    console.error('Usage: node scripts/engineering/run-wp.mjs <WP-ID> [--with-gates] [--list] [--root <dir>] [--json]');
    process.exit(1);
  }

  const res = runWp(opts.wpId, {
    root: opts.root,
    withGates: opts.withGates,
    list: opts.list,
    allowEmpty: opts.allowEmpty,
    allowUnknownWp: opts.allowUnknownWp,
    capture: opts.json,
  });

  if (opts.json) {
    process.stdout.write(`${JSON.stringify(res, null, 2)}\n`);
  } else if (res.listed) {
    console.log(`[run-wp] ${res.wpId} test files (${res.testFiles.length}):`);
    for (const f of res.testFiles) console.log(`  - ${f}`);
  } else if (res.ok) {
    console.log(`[run-wp] PASS ${res.wpId} (${res.testFiles.length} test file(s), ${res.durationMs ?? 0}ms)`);
  } else {
    console.error(`[run-wp] FAIL ${res.wpId || opts.wpId}: ${res.error || `node --test exited with code ${res.exitCode}`}`);
  }

  process.exit(res.exitCode);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
