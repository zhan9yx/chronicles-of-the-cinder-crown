#!/usr/bin/env node
/**
 * @file scripts/engineering/check-detail-regression.mjs
 * Read-only CLI for Turn 23 (WP-23AX / A17) pre-intake same-ID detail
 * regression rejection (`docs/TURN23_WORLD_MODEL_PLAN.md` section 8).
 *
 * Modes:
 *   node scripts/engineering/check-detail-regression.mjs --self-check [--json]
 *   node scripts/engineering/check-detail-regression.mjs --before <file> --after <file> [--json]
 *   node scripts/engineering/check-detail-regression.mjs --help
 *
 * Guarantees:
 * - Strictly read-only: never writes files, never imports asset modules, and
 *   never runs batch asset builds or renders.
 * - Exports zero bindings.
 * - Exits 0 only on `--help`, passing `--self-check`, or `--before`/`--after`
 *   with `verdict: 'pass'`. Exits 1 on CLI errors, I/O or JSON errors,
 *   `blocked`, and `review_required` (separate review required).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import {
  DETAIL_REGRESSION_SCHEMA_VERSION,
  compareDetail,
  formatDetailRegressionReport,
  runDetailRegressionSelfCheck,
} from './lib/detail-regression.mjs';

const __filename = fileURLToPath(import.meta.url);
const MAX_REPORT_BYTES = 16 * 1024 * 1024;
const TRACKED_FLAGS = new Set(['--before', '--after', '--self-check', '--json', '--help']);
const VALUE_FLAGS = new Set(['--before', '--after']);

const USAGE = [
  `Usage: node scripts/engineering/check-detail-regression.mjs [options] (schema v${DETAIL_REGRESSION_SCHEMA_VERSION})`,
  '  --before <file>   Baseline measured detail report JSON (requires --after)',
  '  --after <file>    Candidate measured detail report JSON (requires --before)',
  '  --self-check      Run deterministic in-memory synthetic fixture checks',
  '  --json            Emit machine-readable JSON instead of plain text',
  '  --help            Show this usage text',
].join('\n');

function failPayload(reason, extra) {
  return Object.assign(
    {
      ok: false,
      schemaVersion: DETAIL_REGRESSION_SCHEMA_VERSION,
      reason,
    },
    extra || {}
  );
}

function emit(payload, asJson) {
  if (asJson) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatDetailRegressionReport(payload)}\n`);
  }
}

function findDuplicateFlag(argv) {
  const seen = new Set();
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--') break;
    let flag = arg;
    let hasInlineValue = false;
    const eqIdx = arg.indexOf('=');
    if (eqIdx > 0) {
      flag = arg.slice(0, eqIdx);
      hasInlineValue = true;
    }
    if (TRACKED_FLAGS.has(flag)) {
      if (seen.has(flag)) return flag;
      seen.add(flag);
      if (VALUE_FLAGS.has(flag) && !hasInlineValue) {
        i += 1;
      }
    }
  }
  return null;
}

function readJsonFile(rawPath, label) {
  if (typeof rawPath !== 'string' || rawPath.trim().length === 0 || rawPath.includes('\0')) {
    return { ok: false, reason: 'invalid_cli_path', flag: `--${label}` };
  }
  const abs = path.resolve(rawPath);
  let stat;
  try {
    stat = fs.statSync(abs);
  } catch {
    return { ok: false, reason: `${label}_not_found`, file: rawPath };
  }
  if (!stat.isFile()) {
    return { ok: false, reason: `${label}_not_a_file`, file: rawPath };
  }
  if (stat.size > MAX_REPORT_BYTES) {
    return {
      ok: false,
      reason: `${label}_file_too_large`,
      file: rawPath,
      bytes: stat.size,
      maxBytes: MAX_REPORT_BYTES,
    };
  }
  let text;
  try {
    text = fs.readFileSync(abs, 'utf8');
  } catch (err) {
    return {
      ok: false,
      reason: `${label}_read_error`,
      file: rawPath,
      detail: err instanceof Error ? err.message : String(err),
    };
  }
  try {
    return { ok: true, data: JSON.parse(text) };
  } catch (err) {
    return {
      ok: false,
      reason: `${label}_invalid_json`,
      file: rawPath,
      detail: err instanceof Error ? err.message : String(err),
    };
  }
}

function main() {
  const rawArgv = process.argv.slice(2);
  const rawWantsJson = rawArgv.includes('--json');

  const duplicate = findDuplicateFlag(rawArgv);
  if (duplicate !== null) {
    emit(failPayload('duplicate_cli_flag', { flag: duplicate }), rawWantsJson);
    process.exitCode = 1;
    return;
  }

  let values;
  try {
    ({ values } = parseArgs({
      args: rawArgv,
      options: {
        before: { type: 'string' },
        after: { type: 'string' },
        'self-check': { type: 'boolean' },
        json: { type: 'boolean' },
        help: { type: 'boolean' },
      },
      strict: true,
      allowPositionals: false,
    }));
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    emit(failPayload('invalid_cli_args', { detail }), rawWantsJson);
    process.stderr.write(`${USAGE}\n`);
    process.exitCode = 1;
    return;
  }

  const asJson = Boolean(values.json);
  const isHelp = Boolean(values.help);
  const isSelfCheck = Boolean(values['self-check']);
  const hasBefore = values.before !== undefined;
  const hasAfter = values.after !== undefined;
  const isCompare = hasBefore || hasAfter;

  if (isHelp && !isSelfCheck && !isCompare) {
    process.stdout.write(`${USAGE}\n`);
    return;
  }
  if (isHelp && (isSelfCheck || isCompare)) {
    emit(failPayload('mutually_exclusive_modes'), asJson);
    process.exitCode = 1;
    return;
  }

  const modeCount = Number(isSelfCheck) + Number(isCompare);
  if (modeCount === 0) {
    emit(failPayload('missing_mode'), asJson);
    process.stderr.write(`${USAGE}\n`);
    process.exitCode = 1;
    return;
  }
  if (modeCount > 1) {
    emit(failPayload('mutually_exclusive_modes'), asJson);
    process.exitCode = 1;
    return;
  }

  if (isSelfCheck) {
    const report = runDetailRegressionSelfCheck();
    emit(report, asJson);
    if (!report.ok) process.exitCode = 1;
    return;
  }

  if (!hasBefore || !hasAfter) {
    emit(failPayload('compare_requires_before_and_after'), asJson);
    process.exitCode = 1;
    return;
  }

  const beforeLoaded = readJsonFile(values.before, 'before');
  if (!beforeLoaded.ok) {
    emit(failPayload(beforeLoaded.reason, beforeLoaded), asJson);
    process.exitCode = 1;
    return;
  }
  const afterLoaded = readJsonFile(values.after, 'after');
  if (!afterLoaded.ok) {
    emit(failPayload(afterLoaded.reason, afterLoaded), asJson);
    process.exitCode = 1;
    return;
  }

  const report = compareDetail(beforeLoaded.data, afterLoaded.data);
  emit(report, asJson);
  if (!report.ok) process.exitCode = 1;
}

function tryRealpath(p) {
  try {
    return fs.realpathSync(p);
  } catch {
    return path.resolve(p);
  }
}

const isMain = Boolean(process.argv[1]) && tryRealpath(process.argv[1]) === tryRealpath(__filename);
if (isMain) {
  main();
}
