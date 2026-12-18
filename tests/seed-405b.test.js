/**
 * @file tests/seed-405b.test.js
 * Acceptance `J` test suite for M4 Wave W405 Seat 405B:
 * - Double-record SHA-256 determinism matching `rust/seed_core/fixtures/native/405b.json`
 * - Exact 143 source path ledger reconciliation with separate `admitted` and `rework` lists
 * - Exact baseline audit counts (393 buildings, 303 legacy candidates, 285 A/B, 337 legacy creatures, 38 disabled)
 * - Counterexample 1: adding a new entry to frozen allowlist is rejected (`ALLOWLIST_NEW_ENTRY`)
 * - Counterexample 2: category upgrade (`math_only` -> `namespace_or_geometry`) is rejected (`CATEGORY_UPGRADE_FORBIDDEN`)
 * - Counterexample 3: source undercount is rejected (`SOURCE_UNDERCOUNT`)
 * - Counterexample 4: deleting allowlist row before removing source import is rejected (`PREMATURE_ALLOWLIST_REMOVAL`)
 * - Counterexample 5: shim-only claiming zero dependency is rejected (`SHIM_ONLY_FALSE_ZERO`)
 * - Counterexample 6: fabricated ID not present in source is rejected (`FABRICATED_ID_FORBIDDEN`)
 * - Redline check: zero spaced middle dot and zero Unicode emoji across all 5 files
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  BASELINE_AUDIT_COUNTS,
  reconcile,
  runLiveNeutralAdmission,
} from '../scripts/engineering/check-neutral-admission.mjs';
import {
  BASELINE_SHA,
  SCHEMA_VERSION_405B,
  buildMigrationLedger,
  canonicalJson,
  sha256Hex,
} from '../scripts/export/emit-migration-ledger.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '405b.json');
// Rework rows track the live allowlist; every other source path is admitted.
const ALLOWLIST = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, 'docs', 'architecture_research', 'pack_three_allowlist.json'), 'utf8'),
);
const SOURCE_PATHS = 143;
const REWORK_COUNT = ALLOWLIST.totalCount;
const ADMITTED_COUNT = SOURCE_PATHS - REWORK_COUNT;

function buildSyntheticBase() {
  const baselineAllowlist = new Map([
    ['src/content/packs/a_math.js', { path: 'src/content/packs/a_math.js', category: 'math_only' }],
    [
      'src/content/packs/b_geom.js',
      { path: 'src/content/packs/b_geom.js', category: 'namespace_or_geometry' },
    ],
  ]);
  const source = [
    { path: 'src/content/packs/a_math.js', category: 'math_only', hasSourceThreeImport: true },
    {
      path: 'src/content/packs/b_geom.js',
      category: 'namespace_or_geometry',
      hasSourceThreeImport: true,
    },
    { path: 'src/content/packs/c_clean.js', category: 'pure_neutral', hasSourceThreeImport: false },
  ];
  const converted = [
    { path: 'src/content/packs/a_math.js', shimOnly: false, claimedCleared: false, parityVerified: false },
    { path: 'src/content/packs/b_geom.js', shimOnly: true, claimedCleared: false, parityVerified: false },
    { path: 'src/content/packs/c_clean.js', shimOnly: false, claimedCleared: true, parityVerified: true },
  ];
  const activated = [
    { path: 'src/content/packs/a_math.js', active: false, blocked: false },
    { path: 'src/content/packs/b_geom.js', active: false, blocked: false },
    { path: 'src/content/packs/c_clean.js', active: true, blocked: false },
  ];
  return { baselineAllowlist, source, converted, activated };
}

test('405B double-record SHA-256 determinism matches committed fixture 405b.json and 143-path ledger', () => {
  const run1 = buildMigrationLedger(REPO_ROOT);
  const run2 = buildMigrationLedger(REPO_ROOT);

  assert.equal(run1.ok, true);
  assert.equal(run1.fixture_sha256, run2.fixture_sha256);
  assert.equal(run1.ticket, '405B');
  assert.equal(run1.base_sha, BASELINE_SHA);
  assert.equal(run1.schema_version, SCHEMA_VERSION_405B);
  assert.equal(run1.zero_three_source_claimed, false);
  assert.equal(run1.counts.source_paths, SOURCE_PATHS);
  assert.equal(run1.counts.admitted_count, ADMITTED_COUNT);
  assert.equal(run1.counts.rework_count, REWORK_COUNT);
  assert.equal(run1.counts.buildings_mapping, 393);
  assert.equal(run1.counts.legacy_candidates, 303);
  assert.equal(run1.counts.ab_pairs, 285);
  assert.equal(run1.counts.legacy_creatures, 337);
  assert.equal(run1.counts.disabled_entries, 38);
  assert.equal(run1.admitted.length, ADMITTED_COUNT);
  assert.equal(run1.rework.length, REWORK_COUNT);

  const disk = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  assert.equal(disk.fixture_sha256, run1.fixture_sha256);
  const { fixture_sha256, ...rest } = disk;
  assert.equal(sha256Hex(canonicalJson(rest)), fixture_sha256);
});

test('405B live neutral admission gate passes with separate admitted and rework lists', () => {
  const res = runLiveNeutralAdmission(REPO_ROOT);
  assert.equal(res.ok, true);
  assert.equal(res.violations.length, 0);
  assert.equal(res.liveScanSummary.ok, true);
  assert.equal(res.liveScanSummary.allowlistTotal, REWORK_COUNT);
  assert.equal(res.admitted.length + res.rework.length, SOURCE_PATHS);
});

test('405B counterexamples: allowlist addition, category upgrade, undercount, premature deletion, shim-only false zero, fabricated ID', () => {
  // 1. New entry added to frozen allowlist -> rejected.
  {
    const { baselineAllowlist, source, converted, activated } = buildSyntheticBase();
    const expanded = new Map(baselineAllowlist);
    expanded.set('src/content/packs/sneaky_new.js', {
      path: 'src/content/packs/sneaky_new.js',
      category: 'math_only',
    });
    const res = reconcile(source, converted, activated, {
      baselineAllowlist,
      candidateAllowlist: expanded,
      expectedSourceCount: 3,
      auditCounts: BASELINE_AUDIT_COUNTS,
    });
    assert.equal(res.ok, false);
    assert.ok(res.violations.some((v) => v.code === 'ALLOWLIST_NEW_ENTRY'));
  }

  // 2. Category upgrade (math_only -> namespace_or_geometry) -> rejected.
  {
    const { baselineAllowlist, source, converted, activated } = buildSyntheticBase();
    const upgraded = new Map(baselineAllowlist);
    upgraded.set('src/content/packs/a_math.js', {
      path: 'src/content/packs/a_math.js',
      category: 'namespace_or_geometry',
    });
    const res = reconcile(source, converted, activated, {
      baselineAllowlist,
      candidateAllowlist: upgraded,
      expectedSourceCount: 3,
      auditCounts: BASELINE_AUDIT_COUNTS,
    });
    assert.equal(res.ok, false);
    assert.ok(res.violations.some((v) => v.code === 'CATEGORY_UPGRADE_FORBIDDEN'));
  }

  // 3. Source undercount -> rejected.
  {
    const { baselineAllowlist, source, converted, activated } = buildSyntheticBase();
    const res = reconcile(source.slice(0, 2), converted.slice(0, 2), activated.slice(0, 2), {
      baselineAllowlist,
      candidateAllowlist: baselineAllowlist,
      expectedSourceCount: 3,
      auditCounts: BASELINE_AUDIT_COUNTS,
    });
    assert.equal(res.ok, false);
    assert.ok(res.violations.some((v) => v.code === 'SOURCE_UNDERCOUNT'));
  }

  // 4. Premature allowlist removal while source still imports three -> rejected.
  {
    const { baselineAllowlist, source, converted, activated } = buildSyntheticBase();
    const shrunk = new Map(baselineAllowlist);
    shrunk.delete('src/content/packs/a_math.js');
    const res = reconcile(source, converted, activated, {
      baselineAllowlist,
      candidateAllowlist: shrunk,
      expectedSourceCount: 3,
      auditCounts: BASELINE_AUDIT_COUNTS,
    });
    assert.equal(res.ok, false);
    assert.ok(res.violations.some((v) => v.code === 'PREMATURE_ALLOWLIST_REMOVAL'));
  }

  // 5. Shim-only masquerading as cleared / claiming zero dependency -> rejected.
  {
    const { baselineAllowlist, source, converted, activated } = buildSyntheticBase();
    converted[1] = {
      path: 'src/content/packs/b_geom.js',
      shimOnly: true,
      claimedCleared: true,
      parityVerified: true,
    };
    const res = reconcile(source, converted, activated, {
      baselineAllowlist,
      candidateAllowlist: baselineAllowlist,
      expectedSourceCount: 3,
      auditCounts: BASELINE_AUDIT_COUNTS,
      claimZeroThree: true,
    });
    assert.equal(res.ok, false);
    assert.ok(res.violations.some((v) => v.code === 'SHIM_ONLY_FALSE_ZERO'));
  }

  // 6. Fabricated ID not present in source -> rejected.
  {
    const { baselineAllowlist, source, converted, activated } = buildSyntheticBase();
    converted.push({
      path: 'src/content/packs/fabricated_ghost.js',
      shimOnly: false,
      claimedCleared: true,
      parityVerified: true,
    });
    const res = reconcile(source, converted, activated, {
      baselineAllowlist,
      candidateAllowlist: baselineAllowlist,
      expectedSourceCount: 3,
      auditCounts: BASELINE_AUDIT_COUNTS,
    });
    assert.equal(res.ok, false);
    assert.ok(res.violations.some((v) => v.code === 'FABRICATED_ID_FORBIDDEN'));
  }
});

test('405B redline check: zero spaced middle dots and zero Unicode emoji across all 5 files', () => {
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  for (const rel of [
    'scripts/engineering/check-neutral-admission.mjs',
    'scripts/export/emit-migration-ledger.mjs',
    'docs/architecture_research/pack_three_allowlist.json',
    'tests/seed-405b.test.js',
    'rust/seed_core/fixtures/native/405b.json',
  ]) {
    const body = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(body.includes(' \u00b7 '), false, `no spaced middle dot in ${rel}`);
    assert.equal(emojiRegex.test(body), false, `no unicode emoji in ${rel}`);
  }
});
