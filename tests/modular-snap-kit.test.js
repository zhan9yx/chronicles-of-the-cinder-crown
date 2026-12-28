import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ALLOWED_FAMILIES,
  ALLOWED_JOIN_RULES,
  ALLOWED_SOCKET_ROLES,
  CANONICAL_PROFILES,
  STAIR_FROZEN,
  buildReferenceFixtures,
  runSelfTest,
  validateModularKitPiece,
  validateModularKitSet,
} from '../scripts/engineering/check-modular-snap-kit.mjs';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const SCHEMA_PATH = path.join(REPO_ROOT, 'data/asset_standards/modular_snap_kit.v1.schema.json');
const SPEC_PATH = path.join(REPO_ROOT, 'specs/assets/MODULAR_SNAP_KIT_SPEC.md');
const GATE_PATH = path.join(REPO_ROOT, 'scripts/engineering/check-modular-snap-kit.mjs');

test('modular_snap_kit.v1.schema.json parses and locks required sidecar fields', () => {
  const schema = JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf8'));
  assert.equal(schema.$schema, 'https://json-schema.org/draft/2020-12/schema');
  assert.equal(schema.type, 'object');
  assert.equal(schema.additionalProperties, false);

  for (const field of [
    'schemaVersion',
    'family',
    'kitId',
    'cultureId',
    'role',
    'profileId',
    'spanM',
    'widthM',
    'voxelPitchM',
    'originMode',
    'joinRule',
    'deckY',
    'snapSockets',
    'walkableSurfaces',
    'solidColliders',
    'hollowClearances',
  ]) {
    assert.ok(schema.required.includes(field), `schema.required missing ${field}`);
  }

  for (const optionalPierField of ['pierExtenderId', 'pierFootId', 'pierStepM', 'stairSpec']) {
    assert.ok(schema.properties[optionalPierField], `schema.properties missing ${optionalPierField}`);
  }

  assert.deepEqual(schema.$defs.family.enum, [...ALLOWED_FAMILIES]);
  assert.deepEqual(schema.$defs.joinRule.enum, [...ALLOWED_JOIN_RULES]);
  assert.deepEqual(schema.$defs.socketRole.enum, [...ALLOWED_SOCKET_ROLES]);
  assert.equal(schema.$defs.stairSpec.properties.riserM.const, STAIR_FROZEN.riserM);
  assert.equal(schema.$defs.stairSpec.properties.treadM.const, STAIR_FROZEN.treadM);
  assert.equal(schema.$defs.stairSpec.properties.riserCount.maximum, STAIR_FROZEN.maxRisers);
});

test('MODULAR_SNAP_KIT_SPEC.md exists, documents all 6 families, and passes copy hygiene', () => {
  const md = fs.readFileSync(SPEC_PATH, 'utf8');
  for (const fam of ALLOWED_FAMILIES) {
    assert.ok(md.includes(fam), `spec missing family '${fam}'`);
  }
  for (const prof of Object.keys(CANONICAL_PROFILES)) {
    assert.ok(md.includes(prof), `spec missing canonical profile '${prof}'`);
  }
  assert.equal(md.includes(' \u00b7 '), false, 'spec must not contain spaced middot');
  assert.equal(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(md), false, 'spec must not contain emoji');
  assert.equal(md.includes('ParticleProcessMaterial'), false, 'spec must not reference ParticleProcessMaterial');
});

test('all 6 reference infrastructure families validate cleanly individually and as a set', () => {
  const fx = buildReferenceFixtures();
  const list = Object.values(fx);
  assert.ok(list.length >= 6);

  for (const item of list) {
    const res = validateModularKitPiece(item.modularKit, { entryId: item.entryId, boundsM: item.boundsM });
    assert.equal(res.ok, true, `${item.entryId} failed: ${res.errors.join('; ')}`);
  }

  const setRes = validateModularKitSet(list);
  assert.equal(setRes.ok, true, `set validation failed: ${setRes.errors.join('; ')}`);
  assert.equal(setRes.pieceCount, list.length);
});

test('gate rejects legacy voxel pitches, off-grid spans, and wrong join rules', () => {
  const fx = buildReferenceFixtures();

  const badPitch05 = structuredClone(fx.bridgeMid.modularKit);
  badPitch05.voxelPitchM = 0.05;
  assert.equal(validateModularKitPiece(badPitch05).ok, false);

  const badPitch04 = structuredClone(fx.ruralFence.modularKit);
  badPitch04.voxelPitchM = 0.04;
  assert.equal(validateModularKitPiece(badPitch04).ok, false);

  const badSpan604 = structuredClone(fx.quayPier.modularKit);
  badSpan604.spanM = 6.04;
  assert.equal(validateModularKitPiece(badSpan604, { boundsM: [6.04, 2.25, 4.0] }).ok, false);

  const badSpan575 = structuredClone(fx.arcadeBay.modularKit);
  badSpan575.spanM = 5.75;
  assert.equal(validateModularKitPiece(badSpan575).ok, false);

  const badMacroJoin = structuredClone(fx.bridgeMid.modularKit);
  badMacroJoin.joinRule = 'left_post_mortise';
  assert.equal(validateModularKitPiece(badMacroJoin).ok, false);

  const badFenceJoin = structuredClone(fx.ruralFence.modularKit);
  badFenceJoin.joinRule = 'half_pier_symmetric';
  assert.equal(validateModularKitPiece(badFenceJoin).ok, false);
});

test('gate rejects hollow clearance intrusion, overhang protrusion, and broken pier contracts', () => {
  const fx = buildReferenceFixtures();

  // Solid full-box collider blocking bridge arch
  const blockedBridge = structuredClone(fx.bridgeMid.modularKit);
  blockedBridge.solidColliders = [{ id: 'full_box', min: [-4.0, 0.0, -5.0], max: [4.0, 4.125, 5.0] }];
  const rBlocked = validateModularKitPiece(blockedBridge);
  assert.equal(rBlocked.ok, false);
  assert.ok(rBlocked.errors.some((e) => e.includes('intrudes into hollowClearance')));

  // Overhang past +-spanM/2
  const overhangBay = structuredClone(fx.arcadeBay.modularKit);
  overhangBay.solidColliders.push({ id: 'cornice_overhang', min: [1.5, 4.5, -1.75], max: [2.25, 5.0, 1.75] });
  const rOverhang = validateModularKitPiece(overhangBay);
  assert.equal(rOverhang.ok, false);
  assert.ok(rOverhang.errors.some((e) => e.includes('overhangs')));

  // Pier_down missing pierExtenderId and shallow minEmbedM < 1.5
  const badPier = structuredClone(fx.bridgeMid.modularKit);
  badPier.pierExtenderId = null;
  badPier.snapSockets[2].minEmbedM = 0.5;
  const rPier = validateModularKitPiece(badPier);
  assert.equal(rPier.ok, false);
  assert.ok(rPier.errors.some((e) => e.includes('pierExtenderId')));
  assert.ok(rPier.errors.some((e) => e.includes('minEmbedM')));

  // Non-orthogonal socket vectors
  const badSock = structuredClone(fx.arcadeBay.modularKit);
  badSock.snapSockets[0].up = [-1, 0, 0];
  const rSock = validateModularKitPiece(badSock);
  assert.equal(rSock.ok, false);
  assert.ok(rSock.errors.some((e) => e.includes('orthogonal')));
});

test('gate enforces SeedStreetBuilder frozen stair geometry and cross-piece deckY parity', () => {
  const fx = buildReferenceFixtures();

  const badRiser = structuredClone(fx.stairFlight.modularKit);
  badRiser.stairSpec.riserM = 0.25;
  assert.equal(validateModularKitPiece(badRiser).ok, false);

  const tooManyRisers = structuredClone(fx.stairFlight.modularKit);
  tooManyRisers.stairSpec.riserCount = 18;
  tooManyRisers.stairSpec.riseM = 18 * 0.1875;
  tooManyRisers.stairSpec.runM = 18 * 0.375;
  assert.equal(validateModularKitPiece(tooManyRisers).ok, false);

  // Cross-piece deckY mismatch within same kitId + profileId
  const mismatched = structuredClone(fx.bridgeMid);
  mismatched.entryId = 'mod_brg_greyharbor_mismatched_end';
  mismatched.modularKit.deckY = 3.125;
  mismatched.modularKit.snapSockets[0].deckY = 3.125;
  mismatched.modularKit.snapSockets[1].deckY = 3.125;
  mismatched.modularKit.walkableSurfaces[0].max[1] = 3.125;
  const rSet = validateModularKitSet([fx.bridgeMid, mismatched]);
  assert.equal(rSet.ok, false);
  assert.ok(rSet.errors.some((e) => e.includes('deckY mismatch')));

  // strictPierRefs catches missing pierExtenderId in bundle
  const rMissingPier = validateModularKitSet([fx.bridgeMid], { strictPierRefs: true });
  assert.equal(rMissingPier.ok, false);
  assert.ok(rMissingPier.errors.some((e) => e.includes('missing pierExtenderId')));

  // Complete bridge bundle passes strictPierRefs
  const rCompleteBridge = validateModularKitSet(
    [fx.bridgeMid, fx.bridgePierShaft, fx.bridgePierFoot],
    { strictPierRefs: true }
  );
  assert.equal(rCompleteBridge.ok, true, rCompleteBridge.errors.join('; '));
});

test('check-modular-snap-kit.mjs --self-test CLI exits 0 with all checks passing', () => {
  const selfRes = runSelfTest();
  assert.equal(selfRes.ok, true);
  assert.equal(selfRes.failed, 0);

  const rawOut = execFileSync(process.execPath, [GATE_PATH, '--self-test', '--json'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const parsed = JSON.parse(rawOut);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.failed, 0);
  assert.ok(parsed.passed >= 8);
});
