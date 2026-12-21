import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { PINNED_ENGINE } from '../scripts/export/lib/platform-manifest.mjs';
import {
  buildDeltaAndRollbackTables,
  checkContentIntegrity,
} from '../scripts/engineering/check-content-integrity.mjs';
import {
  DEFAULT_FIXTURE_PATH,
  buildCleanRoomStageSample,
  runPackageVerificationSuite,
  verifyPackage,
  verify_package,
} from '../scripts/engineering/check-seed-package.mjs';

const LINUX_TARGET = {
  engine: { ...PINNED_ENGINE },
  platform: 'linux',
  arch: 'x86_64',
  rustTriple: 'x86_64-unknown-linux-gnu',
  libraryName: 'libseed_gdext.so',
  stagedLibraryPath: 'res://bin/linux-x86_64/libseed_gdext.so',
};

const BASE_MANIFEST = {
  engine: LINUX_TARGET.engine,
  stagedLibraryPath: LINUX_TARGET.stagedLibraryPath,
  enabledPacks: ['pack_c9_world_event_and_estate_blueprints'],
};

test('verify_package passes on valid staged package and produces deltaUpgradeTable & rollbackTable', () => {
  assert.equal(verifyPackage, verify_package);
  const stage = buildCleanRoomStageSample(LINUX_TARGET);
  const res = verify_package(stage, PINNED_ENGINE.mainScene, PINNED_ENGINE.gdextAbi, BASE_MANIFEST);
  assert.equal(res.ok, true, `Unexpected errors: ${res.errors.join('; ')}`);
  assert.ok(res.visitedCount >= 5);
  assert.ok(res.chunkCount >= 1);
  assert.equal(res.deltaUpgradeTable.length, res.chunkCount);
  assert.equal(res.rollbackTable.length, res.chunkCount);

  // Delta upgrade + rollback between modified chunk versions
  const nextChunks = res.chunks.map((c, idx) =>
    idx === 0 ? { ...c, sha256: 'a'.repeat(64) } : c
  );
  const tables = buildDeltaAndRollbackTables(res.chunks, nextChunks);
  assert.equal(tables.deltaUpgradeTable.length, 1);
  assert.equal(tables.deltaUpgradeTable[0].action, 'replace');
  assert.equal(tables.rollbackTable.length, 1);
  assert.equal(tables.rollbackTable[0].action, 'restore');
  assert.equal(tables.rollbackTable[0].toSha256, res.chunks[0].sha256);
});

test('verify_package rejects missing dynamic library, broken res:// link, case mismatch, debug entry, disabled pack, and checksum corruption', () => {
  // 1. Missing dynamic library
  const noLib = buildCleanRoomStageSample(LINUX_TARGET);
  delete noLib.files['res://bin/linux-x86_64/libseed_gdext.so'];
  const r1 = verify_package(noLib, PINNED_ENGINE.mainScene, PINNED_ENGINE.gdextAbi, BASE_MANIFEST);
  assert.equal(r1.ok, false);
  assert.ok(r1.errors.some((e) => e.includes('Missing required dynamic library')));

  // 2. Broken res:// link
  const broken = buildCleanRoomStageSample(LINUX_TARGET);
  delete broken.files['res://scripts/desktop_services.gd'];
  const r2 = verify_package(broken, PINNED_ENGINE.mainScene, PINNED_ENGINE.gdextAbi, BASE_MANIFEST);
  assert.equal(r2.ok, false);
  assert.ok(r2.errors.some((e) => e.includes('Broken res:// link')));

  // 3. Case-sensitivity mismatch (Linux safety)
  const badCase = buildCleanRoomStageSample(LINUX_TARGET);
  badCase.files['res://scripts/Desktop_Services.gd'] = badCase.files['res://scripts/desktop_services.gd'];
  delete badCase.files['res://scripts/desktop_services.gd'];
  const r3 = verify_package(badCase, PINNED_ENGINE.mainScene, PINNED_ENGINE.gdextAbi, BASE_MANIFEST);
  assert.equal(r3.ok, false);
  assert.ok(r3.errors.some((e) => e.includes('Case-sensitivity mismatch')));

  // 4. Accidental debug/spike root entrypoint
  const dbg = buildCleanRoomStageSample(LINUX_TARGET);
  const r4 = verify_package(dbg, 'res://scenes/spike_main.tscn', PINNED_ENGINE.gdextAbi, BASE_MANIFEST);
  assert.equal(r4.ok, false);
  assert.ok(r4.errors.some((e) => e.includes('Accidental debug/spike root entrypoint')));

  // 5. Disabled pack accidentally enabled
  const disabledStage = buildCleanRoomStageSample(LINUX_TARGET);
  const r5 = verify_package(disabledStage, PINNED_ENGINE.mainScene, PINNED_ENGINE.gdextAbi, {
    ...BASE_MANIFEST,
    enabledPacks: ['pack_disabled_legacy_38'],
  });
  assert.equal(r5.ok, false);
  assert.ok(r5.errors.some((e) => e.includes('Disabled pack accidentally enabled')));

  // 6. Checksum corruption
  const corrupt = buildCleanRoomStageSample(LINUX_TARGET);
  corrupt.files['res://data/semantic_material_table.json'].sha256 = 'f'.repeat(64);
  const r6 = verify_package(corrupt, PINNED_ENGINE.mainScene, PINNED_ENGINE.gdextAbi, BASE_MANIFEST);
  assert.equal(r6.ok, false);
  assert.ok(r6.errors.some((e) => e.includes('Checksum corruption')));
});

test('checkContentIntegrity verifies real pack manifest & semantic_material_table.json', () => {
  const res = checkContentIntegrity();
  assert.equal(res.ok, true, `Content integrity errors: ${res.errors.join('; ')}`);
  assert.ok(res.packCount >= 1);
  assert.ok(res.chunkCount >= 1);
  assert.match(res.integritySha256, /^[0-9a-f]{64}$/);
});

test('414b.json fixture exists and matches deterministic runPackageVerificationSuite output', () => {
  assert.ok(fs.existsSync(DEFAULT_FIXTURE_PATH), 'rust/seed_core/fixtures/native/414b.json must exist');
  const data = JSON.parse(fs.readFileSync(DEFAULT_FIXTURE_PATH, 'utf8'));
  assert.equal(data.ticket, '414B');
  assert.equal(data.contentIntegrity.ok, true);
  assert.equal(data.negativeGuards.missingDynamicLibRejected, true);
  assert.equal(data.negativeGuards.brokenResLinkRejected, true);
  assert.equal(data.negativeGuards.caseMismatchRejected, true);
  assert.equal(data.negativeGuards.debugEntryRejected, true);
  assert.equal(data.negativeGuards.checksumCorruptionRejected, true);

  const rerun = runPackageVerificationSuite({ write: false });
  assert.equal(rerun.ok, true);
  assert.equal(rerun.fixture.sha256, data.sha256);
});
