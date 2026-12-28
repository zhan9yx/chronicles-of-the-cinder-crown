import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { activityMatrix } from '../src/ai/ecology/families/ActivityMatrix.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import { familyBindings } from '../src/core/creature_motion/FamilyBindings.js';
import {
  BASELINE_SHA,
  DEFAULT_OUTPUT_PATH,
  REPO_ROOT,
  createMotionFixturePayload,
} from '../scripts/export/export-motion.mjs';
import {
  BODY_CHANNEL_COUNT,
  EMERGENT_PRIMITIVE_COUNT,
  FAMILY_CARD_COUNT,
  LEGACY_WRAPPER_KEYS,
  VOCABULARY_KEY_COUNT,
  canonicalJson,
  compileMotionContract,
  extractPackMotionProfiles,
  resolveMotionActivity,
  separateBilateralAndAppendageChains,
  sha256Hex,
} from '../scripts/export/lib/motion-contract.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE_PATH = DEFAULT_OUTPUT_PATH;

test('311B: parity against CreatureVocabulary, ActivityMatrix, FamilyBindings, and BodyBindings', () => {
  assert.equal(Object.keys(creatureVocabulary.entries).length, VOCABULARY_KEY_COUNT);
  assert.equal(VOCABULARY_KEY_COUNT, 86);
  assert.equal(creatureVocabulary.channels.length, BODY_CHANNEL_COUNT);
  assert.equal(BODY_CHANNEL_COUNT, 14);
  assert.equal(EMERGENT_PRIMITIVE_COUNT, 43);
  assert.equal(Object.keys(creatureVocabulary.legacyWrappers).length, LEGACY_WRAPPER_KEYS.length);
  assert.equal(Object.keys(activityMatrix).length, FAMILY_CARD_COUNT);
  assert.equal(FAMILY_CARD_COUNT, 51);

  const familyDefs = familyBindings.filter((b) => Boolean(b.familyId));
  assert.equal(familyDefs.length, 51);
  const compiledBindings = compileBodyBindings(familyBindings);
  assert.equal(typeof compiledBindings.resolve, 'function');

  // Verify real pack Turn 25 motionProfile & motionFit extraction (read-only)
  const profiles = extractPackMotionProfiles(REPO_ROOT);
  assert.ok(profiles.length > 0, 'must extract real motionProfile/motionFit records from src/content/packs');
  for (const item of profiles.slice(0, 20)) {
    assert.ok(item.motionProfile.anatomicalPreset, 'anatomicalPreset required');
    assert.ok(item.motionProfile.bendSign === 1 || item.motionProfile.bendSign === -1, 'bendSign must be +1 or -1');
    assert.ok(item.motionProfile.wingBind === 'spread' || item.motionProfile.wingBind === 'folded', 'wingBind valid');
    assert.ok(typeof item.motionProfile.attackStyle === 'string' && item.motionProfile.attackStyle.length > 0);
    assert.equal(item.motionFit.version, 1);
  }
});

test('311B: five explicit rejection reasons, private wrappers, serpentine swim, and ethereal charge', () => {
  const payload = createMotionFixturePayload(REPO_ROOT);
  const c = payload.counterexamples;

  assert.equal(c.missingChain.kind, 'gap');
  assert.equal(c.missingChain.reasonCode, 'missing_chain');

  assert.equal(c.limbBroken.kind, 'gap');
  assert.equal(c.limbBroken.reasonCode, 'limb_broken');

  assert.equal(c.missingJaw.kind, 'gap');
  assert.equal(c.missingJaw.reasonCode, 'missing_jaw');

  assert.equal(c.missingAnchor.kind, 'gap');
  assert.equal(c.missingAnchor.reasonCode, 'missing_anchor');

  assert.equal(c.missingSkill.kind, 'gap');
  assert.equal(c.missingSkill.reasonCode, 'missing_skill');

  assert.equal(c.unprovenWrapper.kind, 'gap');
  assert.equal(c.unprovenWrapper.reasonCode, 'unproven_wrapper');

  assert.equal(c.serpentineSwimDenied.kind, 'gap');
  assert.equal(c.serpentineSwimDenied.reasonCode, 'serpentine_swim_denied');

  assert.equal(c.etherealChargeDenied.kind, 'gap');
  assert.equal(c.etherealChargeDenied.reasonCode, 'ethereal_charge_denied');

  assert.equal(c.etherealChargeWrapperDenied.kind, 'gap');
  assert.equal(c.etherealChargeWrapperDenied.reasonCode, 'ethereal_charge_denied');

  // Positive proven wrapper & Turn 25 folded wing preen
  assert.equal(payload.vectors.goblinDrawBow.kind, 'cue');
  assert.equal(payload.vectors.goblinProvenDashWrapper.kind, 'cue');
  assert.equal(payload.vectors.goblinProvenDashWrapper.provenWrapper, 'dash');
  assert.equal(payload.vectors.sparrowPreenFoldedWing.kind, 'cue');
  assert.equal(payload.vectors.sparrowPreenFoldedWing.bendSign, -1);
  assert.equal(payload.vectors.sparrowPreenFoldedWing.wingBind, 'folded');

  // Serpentine with explicit swim proof + water surface succeeds
  const serpProven = compileMotionContract(
    { familyId: 'cinder_viper', archetype: 'serpentine', modelId: 'cfam_serpentine_viper', activities: ['swim'] },
    { archetype: 'serpentine', chains: { torso: ['spine_0'] } },
    { explicitSwimProof: true }
  );
  const serpSwimOk = resolveMotionActivity(serpProven, 'swim', { surface: 'water' });
  assert.equal(serpSwimOk.kind, 'cue');

  // Bilateral chain & appendage root separation
  const sep = separateBilateralAndAppendageChains({
    bones: [
      { name: 'torso', parent: null },
      { name: 'pincer_L_0', parent: 'torso' },
      { name: 'pincer_L_1', parent: 'pincer_L_0' },
      { name: 'pincer_R_0', parent: 'torso' },
      { name: 'pincer_R_1', parent: 'pincer_R_0' },
    ],
    chains: {
      arm_L: ['arm_L_upper', 'arm_L_lower'],
      arm_R: ['arm_R_upper', 'arm_R_lower'],
      leg_L: ['leg_L_upper', 'leg_R_lower'],
    },
    appendageChains: [
      { rootBone: 'pincer_L_0', side: 'left', bones: ['pincer_L_0', 'pincer_L_1'] },
      { rootBone: 'pincer_R_0', side: 'right', bones: ['pincer_R_0', 'pincer_R_1'] },
    ],
  });
  assert.deepEqual(sep.bilateralLeft, ['arm_L']);
  assert.deepEqual(sep.bilateralRight, ['arm_R']);
  assert.equal(sep.validAppendages.length, 2);
  assert.equal(sep.gaps.length, 1);
  assert.equal(sep.gaps[0].reasonCode, 'invalid_appendage_chain');
});

test('311B: double-record SHA-256 determinism and negative tamper detection', () => {
  const first = createMotionFixturePayload(REPO_ROOT);
  const second = createMotionFixturePayload(REPO_ROOT);
  assert.equal(first.sha256, second.sha256);
  assert.equal(first.baseSha, BASELINE_SHA);
  assert.equal(first.familyCards.length, 51);

  // Verify live payload self-digest
  const { sha256: liveSha, ...liveRest } = first;
  assert.equal(sha256Hex(canonicalJson(liveRest)), liveSha);

  const onDisk = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  assert.equal(onDisk.ticket, '311B');
  if (
    onDisk.familyCards.length === first.familyCards.length &&
    onDisk.packMotionProfilesCount === first.packMotionProfilesCount
  ) {
    assert.equal(onDisk.sha256, first.sha256);
  }

  // Recompute on-disk digest without sha256 field
  const { sha256, ...rest } = onDisk;
  assert.equal(sha256Hex(canonicalJson(rest)), sha256);

  // Negative tamper detection
  const tampered = structuredClone(rest);
  tampered.vocabularyStats.vocabularyKeyCount = 85;
  assert.notEqual(sha256Hex(canonicalJson(tampered)), sha256);
});

test('311B: Rust static safety checks and red-line enforcement', () => {
  const rustFiles = [
    path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'action_vocab.rs'),
    path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'body_capability.rs'),
  ];
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}]/u;

  for (const filePath of rustFiles) {
    const src = fs.readFileSync(filePath, 'utf8');
    const nonTest = src.split('#[cfg(test)]')[0];
    assert.equal(nonTest.includes('.unwrap('), false, `forbid .unwrap() in ${filePath}`);
    assert.equal(nonTest.includes('.expect('), false, `forbid .expect() in ${filePath}`);
    assert.equal(/\bunsafe\b/.test(nonTest), false, `forbid unsafe in ${filePath}`);
    assert.equal(nonTest.includes('std::time'), false, `forbid std::time in ${filePath}`);
    assert.equal(src.includes(' \u00b7 '), false, `forbid spaced middle dot in ${filePath}`);
    assert.equal(emojiRe.test(src), false, `forbid emoji in ${filePath}`);
  }

  const allWriteLocked = [
    ...rustFiles,
    path.join(REPO_ROOT, 'scripts', 'export', 'export-motion.mjs'),
    path.join(REPO_ROOT, 'scripts', 'export', 'lib', 'motion-contract.mjs'),
    path.join(REPO_ROOT, 'rust', 'seed_core', 'tests', 'wp_311b.rs'),
    path.join(REPO_ROOT, 'tests', 'seed-311b.test.js'),
    FIXTURE_PATH,
  ];
  for (const filePath of allWriteLocked) {
    const src = fs.readFileSync(filePath, 'utf8');
    assert.equal(src.includes(' \u00b7 '), false, `forbid spaced middle dot in ${filePath}`);
    assert.equal(emojiRe.test(src), false, `forbid emoji in ${filePath}`);
  }
});
