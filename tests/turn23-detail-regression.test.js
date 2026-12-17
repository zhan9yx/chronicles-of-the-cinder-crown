/**
 * @file tests/turn23-detail-regression.test.js
 * WP-23AX (Turn 23 / A17) verification for generic pre-intake same-ID detail
 * regression rejection (`scripts/engineering/lib/detail-regression.mjs` and
 * `scripts/engineering/check-detail-regression.mjs`).
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import * as detailLib from '../scripts/engineering/lib/detail-regression.mjs';
import {
  DETAIL_REGRESSION_SCHEMA_VERSION,
  compareDetail,
  formatDetailRegressionReport,
  runDetailRegressionSelfCheck,
} from '../scripts/engineering/lib/detail-regression.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const LIB_PATH = path.join(REPO_ROOT, 'scripts/engineering/lib/detail-regression.mjs');
const CLI_PATH = path.join(REPO_ROOT, 'scripts/engineering/check-detail-regression.mjs');
const TEST_PATH = fileURLToPath(import.meta.url);

const HASH_A = '1'.repeat(64);
const HASH_B = '2'.repeat(64);
const HASH_C = '3'.repeat(64);
const HASH_ART = 'a'.repeat(64);

function makeRecord(overrides = {}) {
  return Object.assign(
    {
      schemaVersion: 1,
      id: 'c3_stone_hall',
      lod: 0,
      measureVersion: 1,
      scale: 1,
      voxelSizeMeters: 0.0625,
      bounds: {
        min: { x: -5, y: 0, z: -4 },
        max: { x: 5, y: 8, z: 4 },
      },
      vertices: 100000,
      distinctColors: 2000,
      relief: { present: true, methods: ['wallFrame', 'archRing'] },
      paint: { present: true, presets: ['ashlar', 'timber'] },
      buildHash: HASH_A,
    },
    overrides
  );
}

function makeEvidence(overrides = {}) {
  return Object.assign(
    {
      id: 'c3_stone_hall',
      lod: 0,
      measureVersion: 1,
      scale: 1,
      equivalentFineness: true,
      metrics: ['vertices'],
      kind: 'mesher_dedup_proof',
      artifactRef: 'evidence/c3_stone_hall_lod0_parity.json',
      artifactSha256: HASH_ART,
      beforeDigest: HASH_A,
      afterDigest: HASH_B,
      summary: 'Merged concealed internal coplanar faces with verified exterior parity.',
    },
    overrides
  );
}

function runCli(args) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    timeout: 30000,
  });
}

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-detail-reg-'));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('Turn 23AX.1: module contract, export consumption, purity, and hygiene', async () => {
  assert.equal(DETAIL_REGRESSION_SCHEMA_VERSION, 1);

  const libSrc = fs.readFileSync(LIB_PATH, 'utf8');
  const cliSrc = fs.readFileSync(CLI_PATH, 'utf8');
  const testSrc = fs.readFileSync(TEST_PATH, 'utf8');

  // Library must NOT carry a shebang or perform filesystem/process/asset I/O.
  assert.equal(libSrc.startsWith('#!'), false);
  assert.equal(/\bfrom\s+['"](?:node:|\.\.\/\.\.\/src\/)/.test(libSrc), false);
  assert.equal(/\bimport\s*\(/.test(libSrc), false);

  // CLI must start with shebang, be strictly read-only, and export 0 bindings.
  assert.equal(cliSrc.startsWith('#!/usr/bin/env node\n'), true);
  assert.equal(/\b(?:writeFile|appendFile|mkdir|rmSync|unlinkSync|renameSync|symlinkSync)\b/.test(cliSrc), false);
  assert.equal(/^\s*export\b/m.test(cliSrc), false);

  const cliMod = await import(pathToFileURL(CLI_PATH).href);
  assert.deepEqual(Object.keys(cliMod), []);

  // Every named export of detail-regression.mjs must be imported and actually used in CLI.
  const libExports = Object.keys(detailLib).sort();
  assert.deepEqual(libExports, [
    'DETAIL_REGRESSION_SCHEMA_VERSION',
    'compareDetail',
    'formatDetailRegressionReport',
    'runDetailRegressionSelfCheck',
  ]);
  for (const name of libExports) {
    const matches = cliSrc.match(new RegExp(`\\b${name}\\b`, 'g')) || [];
    assert.ok(matches.length >= 2, `CLI must import and consume ${name} (found ${matches.length} occurrences)`);
  }

  // Character hygiene: no spaced middle dot or emoji in any of the 3 files.
  const spacedDot = /\s\u00b7|\u00b7\s/;
  const emojiRe = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
  for (const [label, content] of [
    ['lib', libSrc],
    ['cli', cliSrc],
    ['test', testSrc],
  ]) {
    assert.equal(spacedDot.test(content), false, `${label} contains spaced middle dot`);
    assert.equal(emojiRe.test(content), false, `${label} contains emoji`);
  }
});

test('Turn 23AX.2: normal passes, improvements, wrappers, aliases, and immutability', () => {
  const base = makeRecord();
  const baseSnap = JSON.stringify(base);

  const same = compareDetail(base, makeRecord(), {});
  assert.equal(same.ok, true);
  assert.equal(same.verdict, 'pass');
  assert.equal(same.comparable, true);
  assert.equal(same.reason, null);
  assert.equal(same.results[0].evidence.voxelSizeMeters.direction, 'same');
  assert.equal(Object.isFrozen(same), true);
  assert.equal(Object.isFrozen(same.results), true);
  assert.equal(Object.isFrozen(same.results[0].evidence.vertices), true);
  assert.equal(JSON.stringify(base), baseSnap);

  // Normal incremental edit within 8% bounds drift.
  const inc = makeRecord({
    bounds: {
      min: { x: -5.3, y: 0, z: -4.2 },
      max: { x: 5.3, y: 8.5, z: 4.2 },
      size: { x: 10.6, y: 8.5, z: 8.4 },
    },
    vertices: 112000,
    distinctColors: 2450,
    relief: { present: true, methods: ['wallFrame', 'archRing', 'steppedPier'], count: 18 },
    paint: { present: true, presets: ['ashlar', 'timber', 'tile'], count: 42 },
    buildHash: HASH_B,
  });
  const rInc = compareDetail(base, inc);
  assert.equal(rInc.ok, true);
  assert.equal(rInc.verdict, 'pass');
  assert.equal(rInc.summary.passCount, 1);

  // Finer voxel size and added relief/paint pass.
  const plainBefore = makeRecord({ relief: false, paint: false, voxelSizeMeters: 0.0625 });
  const plainAfter = makeRecord({
    relief: true,
    paint: true,
    voxelSizeMeters: 0.03125,
    vertices: 180000,
    distinctColors: 3200,
  });
  const rFiner = compareDetail(plainBefore, plainAfter);
  assert.equal(rFiner.ok, true);
  assert.equal(rFiner.results[0].evidence.voxelSizeMeters.direction, 'finer');

  // Both false relief/paint (no proven detail lost) passes.
  const rBothFalse = compareDetail(
    makeRecord({ relief: false, paint: false }),
    makeRecord({ relief: { present: false, methods: [] }, paint: { present: false, presets: [] } })
  );
  assert.equal(rBothFalse.ok, true);

  // Prototype-less plain object works.
  const nullProto = Object.assign(Object.create(null), makeRecord());
  assert.equal(compareDetail(nullProto, base).ok, true);

  // Observed metric wrappers work.
  const wrapped = makeRecord({
    status: 'observed',
    measured: true,
    error: null,
    voxelSizeMeters: { value: 0.0625, status: 'observed', unit: 'meters', source: 'v3-measure' },
    bounds: { value: { min: { x: -5, y: 0, z: -4 }, max: { x: 5, y: 8, z: 4 } }, status: 'observed', unit: 'm' },
    vertices: { value: 100000, status: 'observed', unit: 'vertices' },
    distinctColors: { value: 2000, status: 'observed', unit: 'colors' },
    relief: { present: true, status: 'observed', methods: ['wallFrame', 'archRing'] },
    paint: { present: true, status: 'observed', presets: ['ashlar', 'timber'] },
  });
  assert.equal(compareDetail(base, wrapped).ok, true);

  // Aliases work when unambiguous (and matching duplicate alias passes).
  const aliased = {
    entryId: 'c3_stone_hall',
    lodLevel: 0,
    measureVersion: 'v3-measure-1',
    scale: { units: 'meters', factor: 1.0, referenceMeters: 1.75 },
    voxelSizeMeters: 0.0625,
    bounds: { min: { x: -5, y: 0, z: -4 }, max: { x: 5, y: 8, z: 4 } },
    vertexCount: 100000,
    distinctColors: 2000,
    hasArchitecturalRelief: true,
    hasPaint: true,
  };
  const aliasedMatch = {
    id: 'c3_stone_hall',
    entryId: 'c3_stone_hall',
    lod: 0,
    measureVersion: 'v3-measure-1',
    scale: { units: 'meters', factor: 1, referenceMeters: 1.75 },
    voxelSizeMeters: 0.0625,
    bounds: { min: { x: -5, y: 0, z: -4 }, max: { x: 5, y: 8, z: 4 } },
    vertices: 100000,
    distinctColors: 2000,
    relief: true,
    paint: true,
  };
  assert.equal(compareDetail(aliased, aliasedMatch).ok, true);

  // Canonical string scale matches.
  assert.equal(
    compareDetail(makeRecord({ scale: 'world:1x' }), makeRecord({ scale: 'world:1x' })).ok,
    true
  );

  // Within voxel epsilon passes as same.
  const epsRes = compareDetail(base, makeRecord({ voxelSizeMeters: 0.0625 + 5e-7 }));
  assert.equal(epsRes.ok, true);
  assert.equal(epsRes.results[0].evidence.voxelSizeMeters.direction, 'same');

  // Collection mode sorts deterministically and pairs envelope vs array.
  const rA = makeRecord({ id: 'a_first' });
  const rB = makeRecord({ id: 'b_second', lod: 1 });
  const colRes = compareDetail(
    { schemaVersion: 1, packId: 'pack_c3_test', records: [rB, rA] },
    [rA, rB]
  );
  assert.equal(colRes.ok, true);
  assert.equal(colRes.mode, 'collection');
  assert.deepEqual(
    colRes.results.map((r) => r.key.id),
    ['a_first', 'b_second']
  );
});

test('Turn 23AX.3: reference exemplar, voxel coarsening, and relief/paint loss are blocked', () => {
  const base = makeRecord();
  const coarse = makeRecord({
    voxelSizeMeters: 0.1,
    vertices: 29000,
    distinctColors: 140,
    relief: false,
    paint: false,
    buildHash: HASH_B,
  });
  const res = compareDetail(base, coarse);
  assert.equal(res.ok, false);
  assert.equal(res.verdict, 'blocked');
  assert.equal(res.eligibleForReview, false);
  assert.equal(res.reason, 'detail_regression_blocked');
  assert.deepEqual(res.blockingReasons, [
    'distinct_colors_decreased',
    'paint_lost',
    'relief_lost',
    'vertices_decreased',
    'voxel_coarsened',
  ]);
  const ev = res.results[0].evidence;
  assert.equal(ev.voxelSizeMeters.before, 0.0625);
  assert.equal(ev.voxelSizeMeters.after, 0.1);
  assert.equal(ev.voxelSizeMeters.delta, 0.0375);
  assert.equal(ev.voxelSizeMeters.ratio, 1.6);
  assert.equal(ev.voxelSizeMeters.deltaPct, 60);
  assert.equal(ev.vertices.drop, 71000);
  assert.equal(ev.vertices.dropPct, 71);
  assert.equal(ev.vertices.dropRatio, 0.71);
  assert.equal(ev.vertices.ratio, 0.29);
  assert.equal(ev.distinctColors.drop, 1860);
  assert.equal(ev.distinctColors.dropPct, 93);

  // Coarsening slightly above epsilon is blocked.
  const tinyCoarse = compareDetail(base, makeRecord({ voxelSizeMeters: 0.0625 + 2e-6 }));
  assert.equal(tinyCoarse.ok, false);
  assert.deepEqual(tinyCoarse.blockingReasons, ['voxel_coarsened']);

  // Partial relief method loss is blocked.
  const lostMethod = compareDetail(base, makeRecord({ relief: { present: true, methods: ['wallFrame'] } }));
  assert.equal(lostMethod.ok, false);
  assert.deepEqual(lostMethod.blockingReasons, ['relief_methods_lost']);
  assert.deepEqual(lostMethod.results[0].evidence.relief.lostMethods, ['archRing']);

  // Downgrading structured relief to bare boolean hides proven methods -> blocked.
  const downgradedRelief = compareDetail(base, makeRecord({ relief: true }));
  assert.equal(downgradedRelief.ok, false);
  assert.deepEqual(downgradedRelief.blockingReasons, ['relief_methods_lost']);

  // Partial paint preset loss is blocked.
  const lostPreset = compareDetail(base, makeRecord({ paint: { present: true, presets: ['ashlar'] } }));
  assert.equal(lostPreset.ok, false);
  assert.deepEqual(lostPreset.blockingReasons, ['paint_presets_lost']);
  assert.deepEqual(lostPreset.results[0].evidence.paint.lostPresets, ['timber']);

  // Contradictory detail evidence rejected.
  for (const bad of [
    { relief: { present: false, methods: ['wallFrame'] } },
    { relief: { present: true, count: 0 } },
    { relief: { present: true, methods: [] } },
    { paint: { present: false, count: 3 } },
    { paint: { present: true, presets: [] } },
  ]) {
    const r = compareDetail(base, makeRecord(bad));
    assert.equal(r.ok, false);
    assert.ok(r.blockingReasons.includes('contradictory_detail_evidence'));
  }
});

test('Turn 23AX.4: vertex/color drops and verifiable equivalence evidence rules', () => {
  const base = makeRecord();

  // 71% drop without evidence is blocked.
  const rDrop = compareDetail(base, makeRecord({ vertices: 29000, buildHash: HASH_B }));
  assert.equal(rDrop.ok, false);
  assert.equal(rDrop.verdict, 'blocked');
  assert.equal(rDrop.eligibleForReview, false);
  assert.deepEqual(rDrop.blockingReasons, ['vertices_decreased']);
  assert.equal(rDrop.results[0].evidence.vertices.drop, 71000);
  assert.equal(rDrop.results[0].evidence.vertices.dropPct, 71);

  // Tiny 1-vertex drop on 10M vertices is still intercepted.
  const rOne = compareDetail(makeRecord({ vertices: 10000000 }), makeRecord({ vertices: 9999999 }));
  assert.equal(rOne.ok, false);
  assert.equal(rOne.results[0].evidence.vertices.drop, 1);

  // Distinct color drop without evidence is blocked.
  const rCol = compareDetail(base, makeRecord({ distinctColors: 1500, buildHash: HASH_B }));
  assert.equal(rCol.ok, false);
  assert.deepEqual(rCol.blockingReasons, ['distinct_colors_decreased']);
  assert.equal(rCol.results[0].evidence.distinctColors.drop, 500);
  assert.equal(rCol.results[0].evidence.distinctColors.dropPct, 25);

  // Valid equivalence evidence moves vertex drop to review_required (still ok: false).
  const rRev = compareDetail(
    base,
    makeRecord({ vertices: 29000, buildHash: HASH_B, equivalenceEvidence: makeEvidence() })
  );
  assert.equal(rRev.ok, false);
  assert.equal(rRev.verdict, 'review_required');
  assert.equal(rRev.eligibleForReview, true);
  assert.equal(rRev.reason, 'review_required');
  assert.deepEqual(rRev.blockingReasons, []);
  assert.deepEqual(rRev.reviewReasons, ['vertices_decreased']);

  // Both dropped, only vertices covered -> blocked.
  const rPartial = compareDetail(
    base,
    makeRecord({ vertices: 80000, distinctColors: 1800, buildHash: HASH_B, equivalenceEvidence: makeEvidence() })
  );
  assert.equal(rPartial.verdict, 'blocked');
  assert.equal(rPartial.eligibleForReview, false);
  assert.ok(rPartial.blockingReasons.includes('equivalence_evidence_incomplete_metrics'));

  // Both dropped, both covered -> review_required.
  const rBothRev = compareDetail(
    base,
    makeRecord({
      vertices: 80000,
      distinctColors: 1800,
      buildHash: HASH_B,
      equivalenceEvidence: makeEvidence({ metrics: ['vertices', 'distinctColors'] }),
    })
  );
  assert.equal(rBothRev.verdict, 'review_required');
  assert.equal(rBothRev.ok, false);
  assert.equal(rBothRev.eligibleForReview, true);

  // Evidence cannot override coarsening, relief loss, paint loss, or bounds drift.
  for (const patch of [
    { voxelSizeMeters: 0.1 },
    { relief: false },
    { paint: false },
    { bounds: { min: { x: -7, y: 0, z: -4 }, max: { x: 7, y: 8, z: 4 } } },
  ]) {
    const r = compareDetail(
      base,
      makeRecord(Object.assign({ vertices: 90000, buildHash: HASH_B, equivalenceEvidence: makeEvidence() }, patch))
    );
    assert.equal(r.verdict, 'blocked');
    assert.equal(r.eligibleForReview, false);
  }

  // Key and digest mismatches on evidence are blocked.
  for (const evPatch of [{ id: 'other_id' }, { lod: 1 }, { measureVersion: 2 }, { scale: 2 }]) {
    const r = compareDetail(
      base,
      makeRecord({ vertices: 90000, buildHash: HASH_B, equivalenceEvidence: makeEvidence(evPatch) })
    );
    assert.equal(r.verdict, 'blocked');
    assert.ok(r.blockingReasons.includes('equivalence_evidence_key_mismatch'));
  }
  const rBadBefore = compareDetail(
    base,
    makeRecord({ vertices: 90000, buildHash: HASH_B, equivalenceEvidence: makeEvidence({ beforeDigest: HASH_C }) })
  );
  assert.ok(rBadBefore.blockingReasons.includes('equivalence_evidence_digest_mismatch'));
  const rBadAfter = compareDetail(
    base,
    makeRecord({ vertices: 90000, buildHash: HASH_B, equivalenceEvidence: makeEvidence({ afterDigest: HASH_C }) })
  );
  assert.ok(rBadAfter.blockingReasons.includes('equivalence_evidence_digest_mismatch'));

  // Unused equivalenceEvidence with bad digest is still rejected.
  const rUnusedBad = compareDetail(
    base,
    makeRecord({ buildHash: HASH_B, equivalenceEvidence: makeEvidence({ afterDigest: HASH_C }) })
  );
  assert.equal(rUnusedBad.verdict, 'blocked');
  assert.ok(rUnusedBad.blockingReasons.includes('equivalence_evidence_digest_mismatch'));

  // Malformed equivalenceEvidence fields and wildcard IDs rejected.
  for (const evPatch of [
    { equivalentFineness: false },
    { artifactRef: '../escape.json' },
    { artifactRef: '/abs/path.json' },
    { artifactRef: 'https://example.invalid/a.json' },
    { artifactRef: 'a\\b.json' },
    { artifactSha256: 'not-a-hash' },
    { kind: 'trust_me' },
    { metrics: [] },
    { summary: 'short' },
    { id: '*' },
  ]) {
    const r = compareDetail(
      base,
      makeRecord({ vertices: 90000, buildHash: HASH_B, equivalenceEvidence: makeEvidence(evPatch) })
    );
    assert.equal(r.ok, false);
  }

  // Evidence attached to baseline (`before`) rejected.
  const rOnBefore = compareDetail(makeRecord({ equivalenceEvidence: makeEvidence() }), base);
  assert.equal(rOnBefore.ok, false);
  assert.ok(rOnBefore.blockingReasons.includes('unexpected_before_evidence'));
});

test('Turn 23AX.5: bounds validation, drift, and origin shift', () => {
  const base = makeRecord();

  const drift = compareDetail(
    base,
    makeRecord({ bounds: { min: { x: -6, y: 0, z: -4 }, max: { x: 6, y: 8, z: 4 } } })
  );
  assert.equal(drift.ok, false);
  assert.deepEqual(drift.blockingReasons, ['bounds_drift_exceeded']);

  // Identical size shifted vertically by 2m (25% of 8m).
  const shift = compareDetail(
    base,
    makeRecord({ bounds: { min: { x: -5, y: 2, z: -4 }, max: { x: 5, y: 10, z: 4 } } })
  );
  assert.equal(shift.ok, false);
  assert.deepEqual(shift.blockingReasons, ['bounds_shift_exceeded']);

  // Small axis (<= 0.05m) allows 1-voxel delta, blocks larger drift.
  const tinyBase = makeRecord({
    voxelSizeMeters: 0.01,
    bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0.04, y: 0.04, z: 0.04 } },
  });
  assert.equal(
    compareDetail(
      tinyBase,
      makeRecord({
        voxelSizeMeters: 0.01,
        bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0.05, y: 0.04, z: 0.04 } },
      })
    ).ok,
    true
  );
  assert.equal(
    compareDetail(
      tinyBase,
      makeRecord({
        voxelSizeMeters: 0.01,
        bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0.08, y: 0.04, z: 0.04 } },
      })
    ).ok,
    false
  );

  // Inverted, degenerate, and inconsistent bounds rejected.
  const inv = compareDetail(
    base,
    makeRecord({ bounds: { min: { x: 2, y: 0, z: 0 }, max: { x: -2, y: 8, z: 4 } } })
  );
  assert.ok(inv.blockingReasons.includes('invalid_bounds_inverted'));
  const deg = compareDetail(
    base,
    makeRecord({ bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 8, z: 4 } } })
  );
  assert.ok(deg.blockingReasons.includes('invalid_bounds_degenerate'));
  const incons = compareDetail(
    base,
    makeRecord({
      bounds: { min: { x: -5, y: 0, z: -4 }, max: { x: 5, y: 8, z: 4 }, size: { x: 9, y: 8, z: 8 } },
    })
  );
  assert.ok(incons.blockingReasons.includes('inconsistent_bounds_size'));
});

test('Turn 23AX.6: pairing mismatches, comparability, duplicates, and unmatched entries', () => {
  const base = makeRecord();

  assert.deepEqual(compareDetail(base, makeRecord({ id: 'other' })).blockingReasons, ['id_mismatch']);
  assert.deepEqual(compareDetail(base, makeRecord({ lod: 1 })).blockingReasons, ['lod_mismatch']);
  assert.deepEqual(compareDetail(base, makeRecord({ measureVersion: 2 })).blockingReasons, ['measure_version_mismatch']);
  assert.deepEqual(compareDetail(base, makeRecord({ measureVersion: 'v1' })).blockingReasons, [
    'measure_version_mismatch',
  ]);
  assert.deepEqual(compareDetail(base, makeRecord({ scale: 2 })).blockingReasons, ['scale_mismatch']);
  assert.deepEqual(compareDetail(base, makeRecord({ scale: 'world:1x' })).blockingReasons, ['scale_mismatch']);
  assert.deepEqual(
    compareDetail(
      makeRecord({ scale: { units: 'meters', factor: 1, referenceMeters: 1.75 } }),
      makeRecord({ scale: { units: 'meters', factor: 1, referenceMeters: 1.8 } })
    ).blockingReasons,
    ['scale_mismatch']
  );

  // Optional packId, category, and conditions comparability.
  const rPack = compareDetail(makeRecord({ packId: 'pack_a' }), makeRecord({ packId: 'pack_b' }));
  assert.equal(rPack.comparable, false);
  assert.deepEqual(rPack.blockingReasons, ['pack_id_mismatch']);

  const rCat = compareDetail(makeRecord({ category: 'building' }), makeRecord({ category: 'prop' }));
  assert.deepEqual(rCat.blockingReasons, ['category_mismatch']);

  const rCond = compareDetail(
    makeRecord({ conditions: { mesher: 'meshWithBakedAO', ao: 1 } }),
    makeRecord({ conditions: { mesher: 'meshWithBakedAO', ao: 0.5 } })
  );
  assert.deepEqual(rCond.blockingReasons, ['condition_mismatch']);

  const rCondOne = compareDetail(base, makeRecord({ conditions: { mesher: 'meshWithBakedAO' } }));
  assert.deepEqual(rCondOne.blockingReasons, ['condition_mismatch']);

  // Collection unmatched + nearMatch diagnostic.
  const colNear = compareDetail([base], [makeRecord({ measureVersion: 2 })]);
  assert.equal(colNear.ok, false);
  assert.equal(colNear.reason, 'unmatched_records');
  assert.equal(colNear.unmatchedBefore.length, 1);
  assert.equal(colNear.unmatchedAfter.length, 1);
  assert.equal(colNear.nearMatches.length, 1);
  assert.equal(colNear.nearMatches[0].mismatches[0].code, 'measure_version_mismatch');

  // Duplicates on either side.
  const dupBefore = compareDetail([base, base], [base]);
  assert.equal(dupBefore.reason, 'duplicate_record');
  assert.deepEqual(dupBefore.duplicatesBefore[0].indices, [0, 1]);

  const dupAfter = compareDetail([base], [base, makeRecord({ vertices: 120000 })]);
  assert.equal(dupAfter.reason, 'duplicate_record');
  assert.deepEqual(dupAfter.duplicatesAfter[0].indices, [0, 1]);

  // Shape mismatch and empty collections.
  assert.equal(compareDetail(base, [base]).reason, 'input_shape_mismatch');
  assert.equal(compareDetail([], [base]).reason, 'empty_records');
  assert.equal(compareDetail({ records: [base] }, { records: [] }).reason, 'empty_records');
});

test('Turn 23AX.7: missing fields, missing truth, coercion, versions, IDs, and global exemptions', () => {
  const base = makeRecord();

  const requiredFields = [
    'id',
    'lod',
    'measureVersion',
    'scale',
    'voxelSizeMeters',
    'bounds',
    'vertices',
    'distinctColors',
    'relief',
    'paint',
  ];
  for (const field of requiredFields) {
    const rec = makeRecord();
    delete rec[field];
    const r = compareDetail(base, rec);
    assert.equal(r.ok, false, `missing ${field} must fail`);
    assert.ok(r.blockingReasons.includes('missing_required_field'), `missing ${field} code`);
  }

  // Missing truth values.
  for (const patch of [
    { voxelSizeMeters: null },
    { vertices: { value: 100000, status: 'estimated' } },
    { distinctColors: { value: null, status: 'unknown' } },
    { vertices: { value: null, status: 'observed' } },
    { status: 'estimated' },
    { status: 'unknown' },
    { measured: false },
    { error: 'build_failed' },
  ]) {
    const r = compareDetail(base, makeRecord(patch));
    assert.equal(r.ok, false);
  }

  // Implicit numeric strings and wrong types.
  for (const patch of [
    { lod: '0' },
    { measureVersion: '1' },
    { scale: '1' },
    { voxelSizeMeters: '0.0625' },
    { vertices: '100000' },
    { distinctColors: '2000' },
  ]) {
    const r = compareDetail(base, makeRecord(patch));
    assert.ok(r.blockingReasons.includes('implicit_numeric_string'), JSON.stringify(patch));
  }
  assert.ok(compareDetail(base, makeRecord({ relief: 1 })).blockingReasons.includes('invalid_field_type'));
  assert.ok(compareDetail(base, makeRecord({ paint: 'true' })).blockingReasons.includes('invalid_field_type'));
  assert.ok(compareDetail(base, makeRecord({ lod: 0.5 })).blockingReasons.includes('invalid_field_type'));
  assert.ok(compareDetail(base, makeRecord({ lod: 9 })).blockingReasons.includes('invalid_field_value'));
  assert.ok(compareDetail(base, makeRecord({ vertices: 0 })).blockingReasons.includes('invalid_field_value'));
  assert.ok(compareDetail(base, makeRecord({ distinctColors: 0 })).blockingReasons.includes('invalid_field_value'));
  assert.ok(compareDetail(base, makeRecord({ voxelSizeMeters: 0 })).blockingReasons.includes('invalid_field_value'));
  assert.ok(compareDetail(base, makeRecord({ voxelSizeMeters: -0.05 })).blockingReasons.includes('invalid_field_value'));

  // Invalid entry IDs (including filenames and traversal).
  for (const badId of ['p3b_tavern.js', 'mod.mjs', 'dir/asset', '../asset', 'with space', '', ' lead', 'constructor']) {
    const r = compareDetail(base, makeRecord({ id: badId }));
    assert.equal(r.ok, false, `badId ${badId}`);
  }

  // Conflicting aliases.
  assert.ok(compareDetail(base, makeRecord({ entryId: 'other' })).blockingReasons.includes('conflicting_field_aliases'));
  assert.ok(compareDetail(base, makeRecord({ lodLevel: 1 })).blockingReasons.includes('conflicting_field_aliases'));
  assert.ok(compareDetail(base, makeRecord({ vertexCount: 99 })).blockingReasons.includes('conflicting_field_aliases'));
  assert.ok(compareDetail(base, makeRecord({ hasRelief: false })).blockingReasons.includes('conflicting_field_aliases'));
  assert.ok(compareDetail(base, makeRecord({ hasPaint: false })).blockingReasons.includes('conflicting_field_aliases'));

  // Unknown schema versions and envelope conflicts.
  assert.ok(compareDetail(base, makeRecord({ schemaVersion: 2 })).blockingReasons.includes('unknown_schema_version'));
  assert.equal(compareDetail({ schemaVersion: 2, records: [base] }, { schemaVersion: 1, records: [base] }).reason, 'unknown_schema_version');
  assert.equal(compareDetail({ schemaVersion: 1, version: 2, records: [base] }, { records: [base] }).reason, 'conflicting_schema_version');
  assert.equal(compareDetail({ records: [base], rows: [base] }, { records: [base] }).reason, 'conflicting_collection_fields');

  // Unknown field / option.
  assert.ok(compareDetail(base, makeRecord({ bogus: 1 })).blockingReasons.includes('unknown_field'));
  assert.equal(compareDetail(base, base, { extraOpt: true }).reason, 'unknown_option');

  // Global exemptions forbidden at every layer.
  assert.equal(compareDetail(base, base, { allowRegression: true }).reason, 'global_exemption_forbidden');
  assert.equal(compareDetail(base, base, { minVertexRetentionRatio: 0.5 }).reason, 'global_exemption_forbidden');
  assert.equal(compareDetail({ waiveAll: true, records: [base] }, { records: [base] }).reason, 'global_exemption_forbidden');
  assert.equal(compareDetail(base, makeRecord({ forcePass: true })).reason, 'global_exemption_forbidden');
  assert.equal(compareDetail(base, makeRecord({ conditions: { bypass: true } })).reason, 'global_exemption_forbidden');
  assert.equal(
    compareDetail(base, makeRecord({ equivalenceEvidence: makeEvidence({ scope: 'global' }) })).reason,
    'global_exemption_forbidden'
  );
});

test('Turn 23AX.8: unsafe inputs rejected without invoking getters', () => {
  const base = makeRecord();

  // Getter on record.
  let called = false;
  const getterRec = makeRecord();
  Object.defineProperty(getterRec, 'id', {
    enumerable: true,
    get() {
      called = true;
      return 'c3_stone_hall';
    },
  });
  assert.equal(compareDetail(base, getterRec).reason, 'accessor_forbidden');
  assert.equal(called, false);

  // Getter inside array.
  const getterArr = [base];
  Object.defineProperty(getterArr, '1', {
    enumerable: true,
    get() {
      called = true;
      return base;
    },
  });
  assert.equal(compareDetail(getterArr, [base, base]).reason, 'accessor_forbidden');
  assert.equal(called, false);

  // Getter on options.
  const getterOpt = {};
  Object.defineProperty(getterOpt, 'x', {
    enumerable: true,
    get() {
      called = true;
      return 1;
    },
  });
  assert.equal(compareDetail(base, base, getterOpt).reason, 'accessor_forbidden');
  assert.equal(called, false);

  // Setter-only property.
  const setterRec = makeRecord();
  Object.defineProperty(setterRec, 'extra', { enumerable: true, set() {} });
  assert.equal(compareDetail(base, setterRec).reason, 'accessor_forbidden');

  // Non-enumerable property.
  const hiddenRec = makeRecord();
  Object.defineProperty(hiddenRec, 'secret', { enumerable: false, value: 1 });
  assert.equal(compareDetail(base, hiddenRec).reason, 'non_enumerable_property');

  // Symbol key.
  const symRec = makeRecord();
  symRec[Symbol('tag')] = 1;
  assert.equal(compareDetail(base, symRec).reason, 'symbol_key_forbidden');

  // Dangerous keys.
  assert.equal(compareDetail(base, JSON.parse('{"__proto__":{"polluted":true}}')).reason, 'dangerous_key');
  assert.equal(compareDetail(base, makeRecord({ constructor: {} })).reason, 'dangerous_key');
  assert.equal(compareDetail(base, makeRecord({ prototype: {} })).reason, 'dangerous_key');

  // Non-plain objects.
  for (const bad of [new Date(), new Map(), new Set(), /re/, new Number(1), new Float32Array([1]), new (class X {})()]) {
    assert.equal(compareDetail(base, makeRecord({ conditions: bad })).reason, 'non_plain_object');
  }

  // Sparse array & extra property on array.
  const sparse = [base];
  sparse.length = 2;
  assert.equal(compareDetail(sparse, [base]).reason, 'sparse_array');
  const taggedArr = [base];
  taggedArr.extra = 1;
  assert.equal(compareDetail(taggedArr, [base]).reason, 'invalid_array_property');

  // Circular reference.
  const cyc = makeRecord();
  cyc.conditions = {};
  cyc.conditions.self = cyc.conditions;
  assert.equal(compareDetail(base, cyc).reason, 'circular_reference');

  // Max depth.
  let deep = {};
  let cur = deep;
  for (let i = 0; i < 30; i += 1) {
    cur.n = {};
    cur = cur.n;
  }
  assert.equal(compareDetail(base, makeRecord({ conditions: deep })).reason, 'max_depth_exceeded');

  // Non-finite numbers and disallowed primitive types.
  assert.equal(compareDetail(base, makeRecord({ vertices: Number.NaN })).reason, 'non_finite_number');
  assert.equal(compareDetail(base, makeRecord({ voxelSizeMeters: Number.POSITIVE_INFINITY })).reason, 'non_finite_number');
  assert.equal(compareDetail(base, makeRecord({ source: undefined })).reason, 'invalid_value_type');
  assert.equal(compareDetail(base, makeRecord({ source: () => {} })).reason, 'invalid_value_type');
  assert.equal(compareDetail(base, makeRecord({ vertices: 10n })).reason, 'invalid_value_type');
  assert.equal(compareDetail(base, makeRecord({ source: Symbol('s') })).reason, 'invalid_value_type');

  // Over-limit string, keys, array.
  assert.equal(compareDetail(base, makeRecord({ source: 'x'.repeat(5000) })).reason, 'string_too_long');
  const manyKeys = {};
  for (let i = 0; i < 140; i += 1) manyKeys[`k${i}`] = i;
  assert.equal(compareDetail(base, manyKeys).reason, 'object_too_many_keys');
  const longArr = new Array(10001).fill(0);
  assert.equal(compareDetail(longArr, [base]).reason, 'array_too_long');

  // Null / primitive root input.
  assert.equal(compareDetail(null, base).reason, 'invalid_input_type');
  assert.equal(compareDetail(base, 42).reason, 'invalid_input_type');
});

test('Turn 23AX.9: CLI --self-check, --before/--after, and strict error handling', () => {
  const sc = runDetailRegressionSelfCheck();
  assert.equal(sc.ok, true);
  assert.equal(sc.summary.passed, sc.summary.total);

  const cliSc = runCli(['--self-check']);
  assert.equal(cliSc.status, 0, cliSc.stderr);
  assert.match(cliSc.stdout, /Detail Regression Self-Check: ok=true/);

  const cliScJson = runCli(['--self-check', '--json']);
  assert.equal(cliScJson.status, 0);
  const scParsed = JSON.parse(cliScJson.stdout);
  assert.equal(scParsed.ok, true);
  assert.equal(scParsed.schemaVersion, 1);

  const helpRes = runCli(['--help']);
  assert.equal(helpRes.status, 0);
  assert.match(helpRes.stdout, /--before/);

  withTempDir((dir) => {
    const beforeFile = path.join(dir, 'before.json');
    const afterPassFile = path.join(dir, 'after-pass.json');
    const afterBlockFile = path.join(dir, 'after-block.json');
    const afterRevFile = path.join(dir, 'after-rev.json');
    const badJsonFile = path.join(dir, 'bad.json');
    const protoFile = path.join(dir, 'proto.json');

    fs.writeFileSync(beforeFile, JSON.stringify(makeRecord()), 'utf8');
    fs.writeFileSync(afterPassFile, JSON.stringify(makeRecord({ vertices: 105000 })), 'utf8');
    fs.writeFileSync(
      afterBlockFile,
      JSON.stringify(
        makeRecord({ voxelSizeMeters: 0.1, vertices: 29000, distinctColors: 140, relief: false, paint: false })
      ),
      'utf8'
    );
    fs.writeFileSync(
      afterRevFile,
      JSON.stringify(makeRecord({ vertices: 29000, buildHash: HASH_B, equivalenceEvidence: makeEvidence() })),
      'utf8'
    );
    fs.writeFileSync(badJsonFile, '{not valid json', 'utf8');
    fs.writeFileSync(protoFile, '{"__proto__":{"polluted":true}}', 'utf8');

    // Pass (text and --json and = syntax).
    const pText = runCli(['--before', beforeFile, '--after', afterPassFile]);
    assert.equal(pText.status, 0);
    assert.match(pText.stdout, /verdict=pass/);

    const pEq = runCli([`--before=${beforeFile}`, `--after=${afterPassFile}`, '--json']);
    assert.equal(pEq.status, 0);
    assert.equal(JSON.parse(pEq.stdout).verdict, 'pass');

    // Blocked exemplar.
    const bJson = runCli(['--before', beforeFile, '--after', afterBlockFile, '--json']);
    assert.equal(bJson.status, 1);
    const bParsed = JSON.parse(bJson.stdout);
    assert.equal(bParsed.verdict, 'blocked');
    assert.ok(bParsed.blockingReasons.includes('voxel_coarsened'));
    assert.ok(bParsed.blockingReasons.includes('relief_lost'));
    assert.ok(bParsed.blockingReasons.includes('paint_lost'));

    // Review required exits 1 (not auto-passed).
    const rJson = runCli(['--before', beforeFile, '--after', afterRevFile, '--json']);
    assert.equal(rJson.status, 1);
    const rParsed = JSON.parse(rJson.stdout);
    assert.equal(rParsed.verdict, 'review_required');
    assert.equal(rParsed.eligibleForReview, true);

    // Dangerous key in JSON file rejected.
    const protoRes = runCli(['--before', beforeFile, '--after', protoFile, '--json']);
    assert.equal(protoRes.status, 1);
    assert.equal(JSON.parse(protoRes.stdout).reason, 'dangerous_key');

    // File errors.
    assert.equal(
      JSON.parse(runCli(['--before', path.join(dir, 'missing.json'), '--after', afterPassFile, '--json']).stdout).reason,
      'before_not_found'
    );
    assert.equal(
      JSON.parse(runCli(['--before', beforeFile, '--after', dir, '--json']).stdout).reason,
      'after_not_a_file'
    );
    assert.equal(
      JSON.parse(runCli(['--before', badJsonFile, '--after', afterPassFile, '--json']).stdout).reason,
      'before_invalid_json'
    );
    assert.equal(
      JSON.parse(runCli(['--before', '', '--after', afterPassFile, '--json']).stdout).reason,
      'invalid_cli_path'
    );

    // CLI argument errors.
    assert.equal(JSON.parse(runCli(['--json']).stdout).reason, 'missing_mode');
    assert.equal(JSON.parse(runCli(['--self-check', '--before', beforeFile, '--json']).stdout).reason, 'mutually_exclusive_modes');
    assert.equal(JSON.parse(runCli(['--help', '--self-check', '--json']).stdout).reason, 'mutually_exclusive_modes');
    assert.equal(JSON.parse(runCli(['--before', beforeFile, '--json']).stdout).reason, 'compare_requires_before_and_after');
    assert.equal(JSON.parse(runCli(['--after', afterPassFile, '--json']).stdout).reason, 'compare_requires_before_and_after');
    assert.equal(
      JSON.parse(runCli(['--before', beforeFile, '--before', beforeFile, '--after', afterPassFile, '--json']).stdout).reason,
      'duplicate_cli_flag'
    );
    assert.equal(JSON.parse(runCli(['--self-check', '--self-check', '--json']).stdout).reason, 'duplicate_cli_flag');
    assert.equal(JSON.parse(runCli(['--allow-regression', '--json']).stdout).reason, 'invalid_cli_args');
    assert.equal(JSON.parse(runCli(['positional.json', '--json']).stdout).reason, 'invalid_cli_args');
  });

  // Formatter smoke coverage across shapes.
  assert.match(formatDetailRegressionReport({ ok: false, reason: 'custom_err', file: 'x.json' }), /custom_err/);
  assert.match(formatDetailRegressionReport(null), /invalid_report_payload/);
  assert.match(formatDetailRegressionReport(compareDetail(makeRecord(), makeRecord({ id: 'other' }))), /MISMATCH/);
});
