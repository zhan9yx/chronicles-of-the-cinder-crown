import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BODY_PROFILES,
  PROTECTED_PIVOT_BONES,
  buildRestBody,
} from '../scripts/export/lib/body-cage.mjs';
import {
  GarmentValidationError,
  MIN_CUFF_THICKNESS_M,
} from '../scripts/export/lib/garment-validation.mjs';
import {
  BASELINE_SHA,
  DEFAULT_OUTPUT_PATH,
  UNAUTHORIZED_LEGACY_WARDROBE_COUNT,
  canonicalJson,
  exportWearablesFixture,
  fit,
  makeSyntheticArmorCuirass,
  makeSyntheticCloak,
  makeSyntheticClosedHelm,
  sha256Hex,
} from '../scripts/export/fit-wearables.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

test('313A: fit(restBody, garment, profile) across tall/short/stout/lean with cloak, rigid armor, and closed helm', () => {
  for (const profileId of ['tall', 'short', 'stout', 'lean']) {
    assert.ok(BODY_PROFILES[profileId], `profile ${profileId} must exist`);
    const restBody = buildRestBody(profileId);

    const cloak = fit(restBody, makeSyntheticCloak(restBody), profileId);
    assert.equal(cloak.bindSpace.space, 'skeleton_local');
    assert.equal(cloak.pivotsPreserved, true);
    assert.equal(cloak.pins.length, 2);
    assert.equal(cloak.normals.length, cloak.vertices.length);
    assert.equal(cloak.tangents.length, cloak.vertices.length);
    assert.ok(cloak.cuffThicknessM >= MIN_CUFF_THICKNESS_M);

    const armor = fit(restBody, makeSyntheticArmorCuirass(restBody), profileId);
    assert.equal(armor.pivotsPreserved, true);
    for (const bone of PROTECTED_PIVOT_BONES) {
      assert.deepEqual(armor.bindSpace.pivots[bone], restBody.pivots[bone]);
    }
    for (const n of armor.normals) {
      const len = Math.hypot(n[0], n[1], n[2]);
      assert.ok(Math.abs(len - 1.0) < 1e-3, 'recomputed normal must be unit length');
    }

    const helm = fit(restBody, makeSyntheticClosedHelm(restBody), profileId);
    assert.equal(helm.crownClosed, true);
    assert.equal(helm.pivotsPreserved, true);
    assert.deepEqual(helm.declaredOpenings, ['neck', 'visor']);
  }
});

test('313A: mandatory counterexamples (topless hollow tube, per-face misalignment, negative weight, wrong pivot, undeclared opening, zero cuff thickness)', () => {
  const restBody = buildRestBody('standard');

  // 1. Topless hollow tube
  const openHelm = makeSyntheticClosedHelm(restBody);
  openHelm.crownClosed = false;
  openHelm.topCapFaceIndices = [];
  assert.throws(
    () => fit(restBody, openHelm, 'standard'),
    (err) => err instanceof GarmentValidationError && err.code === 'TOPLESS_HOLLOW_TUBE',
  );

  // 2. Per-face misalignment
  const misalignedArmor = makeSyntheticArmorCuirass(restBody);
  misalignedArmor.faceOffsets = [0.0, 0.015];
  assert.throws(
    () => fit(restBody, misalignedArmor, 'standard'),
    (err) => err instanceof GarmentValidationError && err.code === 'PER_FACE_MISALIGNMENT',
  );

  // 3. Negative weight
  const negCloak = makeSyntheticCloak(restBody);
  negCloak.weights[2] = [
    { bone: 'chest', weight: 1.2 },
    { bone: 'spine', weight: -0.2 },
  ];
  assert.throws(
    () => fit(restBody, negCloak, 'standard'),
    (err) => err instanceof GarmentValidationError && err.code === 'NEGATIVE_WEIGHT',
  );

  // 4. Wrong shoulder/hip pivot
  const wrongPivotArmor = makeSyntheticArmorCuirass(restBody);
  wrongPivotArmor.pivots['shoulder.L'] = [
    wrongPivotArmor.pivots['shoulder.L'][0] + 0.08,
    wrongPivotArmor.pivots['shoulder.L'][1],
    wrongPivotArmor.pivots['shoulder.L'][2],
  ];
  assert.throws(
    () => fit(restBody, wrongPivotArmor, 'standard'),
    (err) => err instanceof GarmentValidationError && err.code === 'WRONG_PIVOT',
  );

  // 5. Undeclared boundary opening
  const undeclared = makeSyntheticArmorCuirass(restBody);
  undeclared.boundaryOpenings.push('undeclared_side_gap');
  assert.throws(
    () => fit(restBody, undeclared, 'standard'),
    (err) => err instanceof GarmentValidationError && err.code === 'UNDECLARED_OPENING',
  );

  // 6. Zero cuff thickness
  const paperCuff = makeSyntheticCloak(restBody);
  paperCuff.cuffThicknessM = 0.0;
  assert.throws(
    () => fit(restBody, paperCuff, 'standard'),
    (err) => err instanceof GarmentValidationError && err.code === 'ZERO_CUFF_THICKNESS',
  );

  // 7. Forbidden preserve mask cull
  const badMask = makeSyntheticArmorCuirass(restBody);
  badMask.coverageMask.push('HEAD');
  assert.throws(
    () => fit(restBody, badMask, 'standard'),
    (err) => err instanceof GarmentValidationError && err.code === 'FORBIDDEN_PRESERVE_MASK_CULL',
  );
});

test('313A: 287 unauthorized legacy garments non-modification policy, double-record SHA-256 parity, and tamper detection', () => {
  assert.ok(fs.existsSync(DEFAULT_OUTPUT_PATH), '313a.json fixture must exist');
  const onDisk = JSON.parse(fs.readFileSync(DEFAULT_OUTPUT_PATH, 'utf8'));
  assert.equal(onDisk.ticket, '313A');
  assert.equal(onDisk.baselineSha, BASELINE_SHA);

  const policyCase = onDisk.cases.find((c) => c.name === 'legacy_wardrobe_287_non_modification_policy');
  assert.ok(policyCase, '287 legacy wardrobe non-modification policy must be recorded');
  assert.equal(policyCase.totalLegacyGarments, UNAUTHORIZED_LEGACY_WARDROBE_COUNT);
  assert.equal(policyCase.batchModificationAuthorized, false);
  assert.equal(policyCase.modifiedCount, 0);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-313a-'));
  try {
    const out1 = path.join(tmpDir, 'run1.json');
    const out2 = path.join(tmpDir, 'run2.json');
    const p1 = exportWearablesFixture(out1);
    const p2 = exportWearablesFixture(out2);
    assert.equal(p1.sha256, p2.sha256, 'double-record sha256 must match');
    assert.equal(p1.sha256, onDisk.sha256, 'recomputed sha256 must match committed 313a.json');

    // Tamper detection
    const tampered = structuredClone(onDisk);
    tampered.cases[1].modifiedCount = 1;
    const { sha256: claimedHash, ...tamperedCore } = tampered;
    assert.notEqual(
      sha256Hex(canonicalJson(tamperedCore)),
      claimedHash,
      'tampering with 313a.json must invalidate sha256',
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('313A: Rust static safety audit, M1/M2 backward compatibility check, and redline enforcement', () => {
  const outfitPath = path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'outfit.rs');
  const wpPath = path.join(REPO_ROOT, 'rust', 'seed_core', 'tests', 'wp_313a.rs');
  const outfitSrc = fs.readFileSync(outfitPath, 'utf8');

  // Non-test Rust safety redlines
  assert.equal(outfitSrc.includes('.unwrap('), false, 'outfit.rs must not contain .unwrap(');
  assert.equal(outfitSrc.includes('.expect('), false, 'outfit.rs must not contain .expect(');
  assert.equal(/\bunsafe\b/.test(outfitSrc), false, 'outfit.rs must not contain unsafe');
  assert.equal(outfitSrc.includes('std::time'), false, 'outfit.rs must not contain std::time');

  // Verify M1/M2 public API symbols remain intact alongside new 313A symbols
  for (const sym of [
    'pub const CANONICAL_HUMANOID_BONES',
    'pub const PROTECTED_PRESERVE_REGIONS',
    'pub enum BodyArchetype',
    'pub enum GarmentLayer',
    'pub struct ClothPanelSpec',
    'pub struct VoxelGarmentAsset',
    'pub fn fit_segmented_garment',
    'pub fn validate_hero_head_spec',
    'pub struct BodyProfile',
    'pub struct RestBody',
    'pub struct GarmentMesh',
    'pub struct Fit',
    'pub enum FitError',
    'pub fn fit(',
  ]) {
    assert.ok(outfitSrc.includes(sym), `outfit.rs must export ${sym}`);
  }

  // Zero spaced middle dot and zero Unicode emoji across all 313A files
  const emojiRe = /\p{Extended_Pictographic}/u;
  const all313aFiles = [
    outfitPath,
    wpPath,
    path.join(REPO_ROOT, 'scripts', 'export', 'lib', 'body-cage.mjs'),
    path.join(REPO_ROOT, 'scripts', 'export', 'lib', 'garment-validation.mjs'),
    path.join(REPO_ROOT, 'scripts', 'export', 'fit-wearables.mjs'),
  ];
  for (const filePath of all313aFiles) {
    const src = fs.readFileSync(filePath, 'utf8');
    assert.equal(src.includes(' \u00b7 '), false, `${filePath} must not contain spaced middle dot`);
    assert.equal(emojiRe.test(src), false, `${filePath} must not contain Unicode emoji`);
  }
});
