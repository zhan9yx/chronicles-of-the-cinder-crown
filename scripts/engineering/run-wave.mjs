#!/usr/bin/env node
/**
 * @file scripts/engineering/run-wave.mjs
 * WP-00-02 Wave-Level Regression Orchestrator.
 *
 * Loads all Work Packages belonging to a Wave (0..5) from
 * engineering/ownership/manifest.json in canonical execution order
 * (serial prerequisites -> parallel WPs -> serial integrator), runs every
 * available WP test suite via `run-wp.mjs` (`node --test tests/wp/<WP-ID>/*.test.js`),
 * and exits non-zero if any WP fails, if zero tests exist in the wave, or (in
 * `--strict` mode) if any WP in the wave is missing tests.
 *
 * Usage:
 *   node scripts/engineering/run-wave.mjs <0..5|wave-0|W0> [--strict] [--fail-fast] [--with-gates] [--root <dir>] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_MANIFEST_REL,
  DEFAULT_REPO_ROOT,
  discoverWpTests,
  runWp,
} from './run-wp.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Parse a wave identifier (`0`, `wave-0`, `W0`, `wave0`) to an integer 0..5.
 */
export function parseWaveNumber(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim().toLowerCase();
  const match = s.match(/^(?:wave[-_]?)?w?([0-9]+)$/);
  if (!match) return null;
  const num = Number.parseInt(match[1], 10);
  return Number.isInteger(num) ? num : null;
}

/**
 * Sort wave WPs into canonical execution order:
 *  1. Serial non-integrator WPs (e.g. WP-00-01)
 *  2. Parallel WPs sorted lexicographically
 *  3. Serial Integrator (I0..I5)
 */
export function sortWaveWorkPackages(wps) {
  return [...wps].sort((a, b) => {
    const rank = (w) => {
      if (w.role === 'integrator') return 2;
      if (w.mode === 'serial') return 0;
      return 1;
    };
    const rDiff = rank(a) - rank(b);
    if (rDiff !== 0) return rDiff;
    return a.id.localeCompare(b.id);
  });
}

/**
 * Run all Work Package test suites in a Wave.
 */
export function runWave(rawWave, options = {}) {
  const repoRoot = path.resolve(options.root || DEFAULT_REPO_ROOT);
  const strict = Boolean(options.strict);
  const failFast = Boolean(options.failFast);
  const withGates = Boolean(options.withGates);
  const capture = Boolean(options.capture);

  const waveNum = parseWaveNumber(rawWave);
  if (waveNum === null) {
    return {
      ok: false,
      exitCode: 1,
      wave: rawWave,
      error: `Invalid wave argument "${rawWave}". Expected integer wave number (e.g. 0..5 or wave-0).`,
      results: [],
      gates: [],
    };
  }

  const manifestPath = path.join(repoRoot, DEFAULT_MANIFEST_REL);
  if (!fs.existsSync(manifestPath)) {
    return {
      ok: false,
      exitCode: 1,
      wave: waveNum,
      error: `Ownership manifest not found at ${manifestPath}`,
      results: [],
      gates: [],
    };
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const waveWps = sortWaveWorkPackages(
    (manifest.workPackages || []).filter((w) => w.wave === waveNum)
  );

  if (waveWps.length === 0) {
    return {
      ok: false,
      exitCode: 1,
      wave: waveNum,
      error: `No Work Packages declared for Wave ${waveNum}`,
      results: [],
      gates: [],
    };
  }

  const results = [];
  let passedCount = 0;
  let failedCount = 0;
  let pendingCount = 0;
  const startMs = Date.now();

  for (const wp of waveWps) {
    const testFiles = discoverWpTests(repoRoot, wp.id);
    if (testFiles.length === 0) {
      if (strict) {
        failedCount += 1;
        results.push({
          wpId: wp.id,
          status: 'MISSING_TESTS',
          ok: false,
          exitCode: 1,
          testFiles: [],
          error: `Strict mode: missing tests under tests/wp/${wp.id}/`,
        });
        if (failFast) break;
      } else {
        pendingCount += 1;
        results.push({
          wpId: wp.id,
          status: 'PENDING',
          ok: true,
          exitCode: 0,
          testFiles: [],
        });
      }
      continue;
    }

    if (!capture) {
      console.log(`\n[run-wave] === Wave ${waveNum} / ${wp.id} (${testFiles.length} test file(s)) ===`);
    }

    const res = runWp(wp.id, { root: repoRoot, capture });
    if (res.ok) {
      passedCount += 1;
      results.push({
        wpId: wp.id,
        status: 'PASS',
        ok: true,
        exitCode: 0,
        testFiles: res.testFiles,
        durationMs: res.durationMs,
      });
    } else {
      failedCount += 1;
      results.push({
        wpId: wp.id,
        status: 'FAIL',
        ok: false,
        exitCode: res.exitCode,
        testFiles: res.testFiles,
        durationMs: res.durationMs,
        error: res.error || `Tests failed with exit code ${res.exitCode}`,
      });
      if (failFast) break;
    }
  }

  let ok = failedCount === 0 && passedCount > 0;
  let error = null;
  if (passedCount === 0 && failedCount === 0) {
    ok = false;
    error = `No executable WP test suites found for Wave ${waveNum} (${pendingCount} WP(s) pending tests)`;
  }

  const gates = [];
  if (ok && withGates) {
    const gateSpecs = [
      { name: 'check-contracts', args: [path.join(__dirname, 'check-contracts.mjs'), '--root', repoRoot] },
      { name: 'check-ownership-matrix', args: [path.join(__dirname, 'check-ownership.mjs'), '--check-matrix', '--root', repoRoot] },
      { name: 'validate-asset-packs', args: [path.join(__dirname, 'validate-asset-packs.mjs'), '--root', repoRoot] },
    ];
    for (const g of gateSpecs) {
      const gProc = spawnSync(process.execPath, g.args, {
        cwd: repoRoot,
        encoding: 'utf8',
        stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
      });
      const gCode = typeof gProc.status === 'number' ? gProc.status : 1;
      gates.push({ name: g.name, ok: gCode === 0, exitCode: gCode });
      if (gCode !== 0) {
        ok = false;
        error = `Wave ${waveNum} gate "${g.name}" failed with exit code ${gCode}`;
        break;
      }
    }
  }

  return {
    ok,
    exitCode: ok ? 0 : 1,
    wave: waveNum,
    strict,
    totalWorkPackages: waveWps.length,
    passedCount,
    failedCount,
    pendingCount,
    durationMs: Date.now() - startMs,
    error,
    results,
    gates,
  };
}

function parseCliArgs(argv) {
  const opts = {
    wave: null,
    root: DEFAULT_REPO_ROOT,
    strict: false,
    failFast: false,
    withGates: false,
    json: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--root' && argv[i + 1]) {
      opts.root = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--strict') {
      opts.strict = true;
    } else if (arg === '--fail-fast') {
      opts.failFast = true;
    } else if (arg === '--with-gates') {
      opts.withGates = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (!arg.startsWith('-') && opts.wave === null) {
      opts.wave = arg;
    }
  }
  return opts;
}

function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.wave === null) {
    console.error(
      'Usage: node scripts/engineering/run-wave.mjs <0..5|wave-0|W0> [--strict] [--fail-fast] [--with-gates] [--root <dir>] [--json]'
    );
    process.exit(1);
  }

  const report = runWave(opts.wave, {
    root: opts.root,
    strict: opts.strict,
    failFast: opts.failFast,
    withGates: opts.withGates,
    capture: opts.json,
  });

  if (opts.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    console.log(`\n[run-wave] Wave ${report.wave} Summary (${report.durationMs ?? 0}ms):`);
    for (const r of report.results) {
      console.log(`  - ${r.wpId.padEnd(10)} ${r.status}${r.testFiles.length > 0 ? ` (${r.testFiles.length} file(s))` : ''}`);
    }
    if (report.ok) {
      console.log(
        `[run-wave] PASS Wave ${report.wave}: ${report.passedCount} passed, ${report.pendingCount} pending, 0 failed.`
      );
    } else {
      console.error(
        `[run-wave] FAIL Wave ${report.wave}: ${report.error || `${report.failedCount} WP(s) failed.`}`
      );
    }
  }

  process.exit(report.exitCode);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
