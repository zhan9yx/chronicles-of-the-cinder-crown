#!/usr/bin/env node
/**
 * @file scripts/export/emit-migration-ledger.mjs
 * Deterministic neutral migration ledger exporter (Blueprint §3.5 405B).
 *
 * Emits the complete 143-path reconciliation ledger with separate `admitted`
 * and `rework` lists, baseline audit counts (393 / 303 / 285 / 337 / 38),
 * allowlist status, and canonical SHA-256 to `rust/seed_core/fixtures/native/405b.json`.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BASELINE_AUDIT_COUNTS,
  runLiveNeutralAdmission,
} from '../engineering/check-neutral-admission.mjs';

export const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
export const SCHEMA_VERSION_405B = 'neutral_migration_ledger_v1';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const DEFAULT_OUT_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'native',
  '405b.json'
);

export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((v) => canonicalJson(v)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
}

export function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

export function buildMigrationLedger(repoRoot = REPO_ROOT) {
  const admission = runLiveNeutralAdmission(repoRoot);
  const payload = {
    ticket: '405B',
    base_sha: BASELINE_SHA,
    schema_version: SCHEMA_VERSION_405B,
    ok: admission.ok,
    zero_three_source_claimed: false,
    baseline_audit_counts: BASELINE_AUDIT_COUNTS,
    counts: admission.counts,
    live_scan_summary: admission.liveScanSummary,
    violations: admission.violations,
    admitted: admission.admitted,
    rework: admission.rework,
  };
  return {
    ...payload,
    fixture_sha256: sha256Hex(canonicalJson(payload)),
  };
}

export function writeFixture405b(repoRoot = REPO_ROOT, outPath = DEFAULT_OUT_PATH) {
  const ledger = buildMigrationLedger(repoRoot);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(ledger, null, 2)}\n`, 'utf8');
  return ledger;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outIdx = process.argv.indexOf('--out');
  const outPath =
    outIdx !== -1 && process.argv[outIdx + 1]
      ? path.resolve(process.argv[outIdx + 1])
      : DEFAULT_OUT_PATH;
  const ledger = writeFixture405b(REPO_ROOT, outPath);
  console.log(
    JSON.stringify({
      ok: ledger.ok,
      ticket: '405B',
      outPath,
      counts: ledger.counts,
      fixture_sha256: ledger.fixture_sha256,
    })
  );
  if (!ledger.ok) {
    process.exit(1);
  }
}
