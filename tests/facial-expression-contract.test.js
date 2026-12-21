/**
 * @file tests/facial-expression-contract.test.js
 * Comprehensive unit test suite for Skill 22 standalone pure-data Facial
 * Expression Contract (`src/content/packs/shared/FacialExpressionContract.js`)
 * and `docs/voxel_v3_skills/22_HUMANOID_CRAFT_AND_EXPRESSION_STANDARD.md`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  EXPRESSION_CONTRACT_VERSION,
  CANONICAL_EXPRESSION_PRESETS,
  CANONICAL_EXPRESSION_ORDER,
  CANONICAL_RPG_PRESET_KEYS,
  CANONICAL_BLINK_PRESET_KEYS,
  CANONICAL_MOUTH_POSES,
  CANONICAL_LASH_STYLES,
  CANONICAL_HUMANOID_BONES,
  EXPRESSION_MATERIAL_CHANNELS,
  computeBrowColumnOffsetsV,
  evaluateBlinkMultiplier,
  validateExpressionSpec,
  resolveExpressionState,
  createDefaultHumanoidExpressionSpec,
} from '../src/content/packs/shared/FacialExpressionContract.js';
import { detectThreeImports } from '../scripts/engineering/check-no-new-pack-three.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import { validateTextHygiene } from '../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const CONTRACT_REL = 'src/content/packs/shared/FacialExpressionContract.js';
const SKILL22_REL = 'docs/voxel_v3_skills/22_HUMANOID_CRAFT_AND_EXPRESSION_STANDARD.md';
const TEST_REL = 'tests/facial-expression-contract.test.js';

const EMOJI_PATTERN = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDLE_DOT_PATTERN = /\s\u00b7|\u00b7\s/;

function approxEqual(actual, expected, eps = 1e-6) {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `Expected ${actual} to be within ${eps} of ${expected}`
  );
}

test('contract constants expose exact version, 12 presets, 9 mouth poses, 6 lash styles, and 20+5 bones', () => {
  assert.equal(EXPRESSION_CONTRACT_VERSION, 1);
  assert.equal(CANONICAL_RPG_PRESET_KEYS.length, 10);
  assert.equal(CANONICAL_BLINK_PRESET_KEYS.length, 2);
  assert.equal(CANONICAL_EXPRESSION_ORDER.length, 12);
  assert.equal(Object.keys(CANONICAL_EXPRESSION_PRESETS).length, 12);
  assert.equal(CANONICAL_MOUTH_POSES.length, 9);
  assert.equal(CANONICAL_LASH_STYLES.length, 6);
  assert.equal(CANONICAL_HUMANOID_BONES.body.length, 20);
  assert.equal(CANONICAL_HUMANOID_BONES.facial.length, 5);

  assert.deepEqual(CANONICAL_MOUTH_POSES, [
    'neutral',
    'smile_warm',
    'smirk_side',
    'frown_stern',
    'grimace_tense',
    'open_talk_small',
    'open_talk_wide',
    'gasp_o',
    'calm_rest',
  ]);
  assert.deepEqual(CANONICAL_LASH_STYLES, [
    'straight_wing',
    'closed_flat',
    'glare_slant',
    'droop_soft',
    'wince_chevron',
    'sleepy_soft',
  ]);
  assert.deepEqual(CANONICAL_HUMANOID_BONES.facial, [
    'jaw',
    'eyelid.L',
    'eyelid.R',
    'brow.L',
    'brow.R',
  ]);
  assert.equal(EXPRESSION_MATERIAL_CHANNELS.eyeCornea.id, 30);
  assert.equal(EXPRESSION_MATERIAL_CHANNELS.eyelidSkin.id, 31);
  assert.equal(EXPRESSION_MATERIAL_CHANNELS.livingSkin.id, 32);

  assert.ok(Object.isFrozen(CANONICAL_EXPRESSION_PRESETS));
  assert.ok(Object.isFrozen(CANONICAL_EXPRESSION_PRESETS.angry.eyelids));
  assert.ok(Object.isFrozen(CANONICAL_MOUTH_POSES));
  assert.ok(Object.isFrozen(CANONICAL_LASH_STYLES));
});

test('createDefaultHumanoidExpressionSpec builds valid frozen JSON-serializable Tier C and Tier B specs', () => {
  const tierC = createDefaultHumanoidExpressionSpec();
  const resC = validateExpressionSpec(tierC);
  assert.equal(resC.ok, true, JSON.stringify(resC.errors));
  assert.equal(resC.errors.length, 0);
  assert.equal(resC.warnings.length, 0);
  assert.equal(tierC.voxelSizeMeters, 0.010);
  assert.equal(tierC.channels.eyelids.eyeWidthV, 4);
  assert.equal(tierC.channels.eyelids.eyeHeightV, 2);
  assert.equal(tierC.channels.eyelids.recessDepthV, 1);
  assert.ok(Object.isFrozen(tierC));
  assert.ok(Object.isFrozen(tierC.channels.mouth.poses));

  // Round-trip pure JSON serialization
  const roundTripped = JSON.parse(JSON.stringify(tierC));
  assert.equal(validateExpressionSpec(roundTripped).ok, true);

  // Tier B (0.012m) bearded dwarf blacksmith override with numeric hex normalization
  const brenSpec = createDefaultHumanoidExpressionSpec({
    voxelSizeMeters: 0.012,
    channels: {
      eyelids: { lashHex: 0x261d18, eyelidHex: 0xc88d68 },
      brows: {
        restOffset: { raiseV: 0, tiltDeg: 6 },
        parts: [
          { thicknessV: 2, reliefZ: 1, hex: 0xcc5622 },
          { thicknessV: 2, reliefZ: 1, hex: 0xcc5622 },
        ],
      },
      mouth: {
        bone: 'jaw',
        preserveMustache: true,
        lipHex: 0x9d5342,
        lipCornerHex: 0x76372b,
        backingHex: 0x2c1210,
      },
      overlays: {
        cheekBounds: null,
      },
    },
  });
  const resBren = validateExpressionSpec(brenSpec);
  assert.equal(resBren.ok, true, JSON.stringify(resBren.errors));
  assert.equal(resBren.warnings.length, 0);
  assert.equal(brenSpec.voxelSizeMeters, 0.012);
  assert.equal(brenSpec.channels.mouth.preserveMustache, true);
  assert.equal(brenSpec.channels.mouth.bone, 'jaw');
  assert.equal(brenSpec.channels.mouth.lipHex, '#9d5342');
  assert.equal(brenSpec.channels.brows.restOffset.tiltDeg, 6);
  assert.equal(brenSpec.channels.brows.parts[0].hex, '#cc5622');
  assert.equal(brenSpec.channels.overlays.cheekBounds, null);
});

test('validateExpressionSpec fails closed on invalid roots, versions, voxel sizes, decoupling, and functions', () => {
  for (const bad of [null, undefined, 'bad', 42, []]) {
    const r = validateExpressionSpec(bad);
    assert.equal(r.ok, false);
    assert.ok(r.errors.some((e) => e.code === 'INVALID_SPEC_ROOT'));
  }

  const badVer = createDefaultHumanoidExpressionSpec({ version: 2 });
  assert.ok(validateExpressionSpec(badVer).errors.some((e) => e.code === 'UNSUPPORTED_VERSION'));

  const badTarget = createDefaultHumanoidExpressionSpec({ rigTarget: 'quadruped_face' });
  assert.ok(validateExpressionSpec(badTarget).errors.some((e) => e.code === 'INVALID_RIG_TARGET'));

  const coarseVoxel = createDefaultHumanoidExpressionSpec({ voxelSizeMeters: 0.036 });
  assert.ok(
    validateExpressionSpec(coarseVoxel).errors.some((e) => e.code === 'VOXEL_SIZE_OUT_OF_RANGE')
  );

  // 0.016m is within hard ceiling [0.005..0.020] but triggers advisory warning above Tier B
  const midVoxel = createDefaultHumanoidExpressionSpec({ voxelSizeMeters: 0.016 });
  const midRes = validateExpressionSpec(midVoxel);
  assert.equal(midRes.ok, true);
  assert.ok(midRes.warnings.some((w) => w.code === 'VOXEL_SIZE_ABOVE_TIER_B'));

  // Decoupling guard: must not embed eyeSockets or motionFit
  const coupledEye = createDefaultHumanoidExpressionSpec({ eyeSockets: [] });
  assert.ok(
    validateExpressionSpec(coupledEye).errors.some((e) => e.code === 'COUPLED_FORBIDDEN_FIELD')
  );

  const coupledMotion = createDefaultHumanoidExpressionSpec({ motionFit: { version: 1 } });
  assert.ok(
    validateExpressionSpec(coupledMotion).errors.some((e) => e.code === 'COUPLED_FORBIDDEN_FIELD')
  );

  // Functions forbidden inside pure-data spec
  const withFn = createDefaultHumanoidExpressionSpec({ customHook: () => {} });
  assert.ok(
    validateExpressionSpec(withFn).errors.some((e) => e.code === 'NON_DATA_FUNCTION_FORBIDDEN')
  );
});

test('validateExpressionSpec rejects 2v skull pits, Disney 5x4 eyes, brow overhang, floating brow columns, and invalid mouth/presets', () => {
  const skullPit = createDefaultHumanoidExpressionSpec({
    channels: { eyelids: { recessDepthV: 2 } },
  });
  assert.ok(validateExpressionSpec(skullPit).errors.some((e) => e.code === 'INVALID_RECESS_DEPTH'));

  const flatEye = createDefaultHumanoidExpressionSpec({
    channels: { eyelids: { recessDepthV: 0 } },
  });
  assert.ok(validateExpressionSpec(flatEye).errors.some((e) => e.code === 'INVALID_RECESS_DEPTH'));

  const disneyEye = createDefaultHumanoidExpressionSpec({
    channels: { eyelids: { eyeWidthV: 5, eyeHeightV: 4 } },
  });
  assert.ok(
    validateExpressionSpec(disneyEye).errors.some((e) => e.code === 'FORBIDDEN_OVERSIZED_DISNEY_EYE')
  );

  const badShutter = createDefaultHumanoidExpressionSpec({
    channels: { eyelids: { shutterMode: 'smooth_scale' } },
  });
  assert.ok(
    validateExpressionSpec(badShutter).errors.some((e) => e.code === 'INVALID_SHUTTER_MODE')
  );

  const badLash = createDefaultHumanoidExpressionSpec({
    channels: { eyelids: { lashStyle: 'anime_sparkle' } },
  });
  assert.ok(validateExpressionSpec(badLash).errors.some((e) => e.code === 'INVALID_LASH_STYLE'));

  const browOverhang = createDefaultHumanoidExpressionSpec({
    channels: {
      brows: {
        parts: [{ reliefZ: 3 }, { reliefZ: 0 }],
      },
    },
  });
  assert.ok(
    validateExpressionSpec(browOverhang).errors.some((e) => e.code === 'BROW_RELIEF_OVERHANG')
  );

  const floatingBrow = createDefaultHumanoidExpressionSpec({
    channels: {
      brows: {
        parts: [{ columnOffsetsV: [0, 0, 2, 0, 0] }, { columnOffsetsV: [0, 0, 0, 0, 0] }],
      },
    },
  });
  assert.ok(
    validateExpressionSpec(floatingBrow).errors.some((e) => e.code === 'BROW_CONNECTIVITY_VIOLATION')
  );

  const badMouthBone = createDefaultHumanoidExpressionSpec({
    channels: { mouth: { bone: 'chest' } },
  });
  assert.ok(
    validateExpressionSpec(badMouthBone).errors.some((e) => e.code === 'INVALID_MOUTH_BONE')
  );

  const missingMouthPose = createDefaultHumanoidExpressionSpec({
    channels: { mouth: { poses: ['neutral', 'smile_warm'] } },
  });
  assert.ok(
    validateExpressionSpec(missingMouthPose).errors.some(
      (e) => e.code === 'MISSING_CANONICAL_MOUTH_POSE'
    )
  );

  const badHex = createDefaultHumanoidExpressionSpec({
    channels: { mouth: { backingHex: 'dark_red' } },
  });
  assert.ok(validateExpressionSpec(badHex).errors.some((e) => e.code === 'INVALID_HEX_COLOR'));

  const badBounds = createDefaultHumanoidExpressionSpec({
    channels: { mouth: { bounds: { min: [1, 0, 0], max: [0, 1, 1] } } },
  });
  assert.ok(validateExpressionSpec(badBounds).errors.some((e) => e.code === 'INVALID_BOUNDS'));

  // Missing canonical preset fails closed
  const missingPreset = JSON.parse(JSON.stringify(createDefaultHumanoidExpressionSpec()));
  delete missingPreset.presets.angry;
  assert.ok(
    validateExpressionSpec(missingPreset).errors.some((e) => e.code === 'MISSING_CANONICAL_PRESET')
  );

  // Character hygiene inside spec strings fails closed
  const badDotSpec = JSON.parse(JSON.stringify(createDefaultHumanoidExpressionSpec()));
  badDotSpec.presets.blink_half.zh = '眨眼中 \u00b7 半闭';
  assert.ok(
    validateExpressionSpec(badDotSpec).errors.some((e) => e.code === 'SPACED_DOT_FORBIDDEN')
  );

  const badEmojiSpec = JSON.parse(JSON.stringify(createDefaultHumanoidExpressionSpec()));
  badEmojiSpec.presets.happy.zh = '微笑\u{1F600}';
  assert.ok(validateExpressionSpec(badEmojiSpec).errors.some((e) => e.code === 'EMOJI_FORBIDDEN'));

  // Additional edge cases: duplicate socketRefs, non-integer gazeOffsetV, out-of-range open01,
  // duplicate brow side, non-boolean preserveMustache, cyclic reference
  const dupSocket = createDefaultHumanoidExpressionSpec({
    channels: { eyelids: { socketRefs: ['L', 'L'] } },
  });
  assert.ok(validateExpressionSpec(dupSocket).errors.some((e) => e.code === 'INVALID_SOCKET_REFS'));

  const badGaze = createDefaultHumanoidExpressionSpec({
    channels: { eyelids: { gazeOffsetV: [0.5, 2] } },
  });
  assert.ok(validateExpressionSpec(badGaze).errors.some((e) => e.code === 'OUT_OF_RANGE'));

  const badOpen = createDefaultHumanoidExpressionSpec({
    channels: { eyelids: { open01: 1.5 } },
  });
  assert.ok(validateExpressionSpec(badOpen).errors.some((e) => e.code === 'OUT_OF_RANGE'));

  const dupBrowSide = createDefaultHumanoidExpressionSpec({
    channels: {
      brows: {
        parts: [{ side: 'L' }, { id: 'brow_R2', side: 'L' }],
      },
    },
  });
  assert.ok(validateExpressionSpec(dupBrowSide).errors.some((e) => e.code === 'INVALID_BROW_PARTS'));

  const badMustacheFlag = createDefaultHumanoidExpressionSpec({
    channels: { mouth: { preserveMustache: 'yes' } },
  });
  assert.ok(
    validateExpressionSpec(badMustacheFlag).errors.some((e) => e.code === 'INVALID_MOUTH_FLAG')
  );

  const cyclic = JSON.parse(JSON.stringify(createDefaultHumanoidExpressionSpec()));
  cyclic.self = cyclic;
  assert.ok(validateExpressionSpec(cyclic).errors.some((e) => e.code === 'CYCLIC_SPEC_REFERENCE'));
});

test('resolveExpressionState cleanly evaluates all 12 canonical presets and clamps extreme inputs', () => {
  const spec = createDefaultHumanoidExpressionSpec();
  const mouthSet = new Set(CANONICAL_MOUTH_POSES);
  const lashSet = new Set(CANONICAL_LASH_STYLES);

  for (const key of CANONICAL_EXPRESSION_ORDER) {
    const state = resolveExpressionState(spec, { preset: key, blend01: 1.0 });
    assert.equal(state.version, EXPRESSION_CONTRACT_VERSION);
    assert.equal(state.preset, key);
    assert.equal(state.fallbackUsed, false);
    assert.ok(mouthSet.has(state.mouth), `Invalid mouth for ${key}: ${state.mouth}`);
    assert.ok(lashSet.has(state.eyelids.lashStyle), `Invalid lash for ${key}`);
    assert.ok(state.eyelids.open01 >= 0 && state.eyelids.open01 <= 1);
    assert.ok(state.eyelids.L >= 0 && state.eyelids.L <= 1);
    assert.ok(state.eyelids.R >= 0 && state.eyelids.R <= 1);
    assert.ok(state.brows.L.raiseV >= -1 && state.brows.L.raiseV <= 1);
    assert.ok(state.brows.R.raiseV >= -1 && state.brows.R.raiseV <= 1);
    assert.ok(state.brows.L.tiltDeg >= -18 && state.brows.L.tiltDeg <= 18);
    assert.ok(state.brows.R.tiltDeg >= -18 && state.brows.R.tiltDeg <= 18);
    assert.ok(state.overlays.cheekFlush01 >= 0 && state.overlays.cheekFlush01 <= 1);
    assert.ok(state.overlays.eyeGlow01 >= 0 && state.overlays.eyeGlow01 <= 1);
  }

  // Clamping out-of-range blend01 and explicit gazeOffsetV override
  const clamped = resolveExpressionState(spec, {
    preset: 'happy',
    blend01: 2.5,
    gazeOffsetV: [-4, 3],
  });
  assert.equal(clamped.blend01, 1.0);
  assert.deepEqual(clamped.eyelids.gazeOffsetV, [-1, 1]);

  const negBlend = resolveExpressionState(spec, { preset: 'happy', blend01: -0.5 });
  assert.equal(negBlend.blend01, 0.0);
  assert.equal(negBlend.mouth, 'neutral');
});

test('resolveExpressionState interpolates continuous channels, discrete switches at 0.5, and applies brow restOffset', () => {
  const heroSpec = createDefaultHumanoidExpressionSpec();

  // Full angry preset at blend01 = 1
  const angryFull = resolveExpressionState(heroSpec, { preset: 'angry', blend01: 1.0 });
  assert.equal(angryFull.preset, 'angry');
  assert.equal(angryFull.fallbackUsed, false);
  approxEqual(angryFull.eyelids.open01, 0.5);
  assert.equal(angryFull.eyelids.shutterState, 'half');
  assert.equal(angryFull.eyelids.lashStyle, 'glare_slant');
  assert.deepEqual(angryFull.eyelids.gazeOffsetV, [0, -1]);
  assert.equal(angryFull.brows.L.raiseV, -1);
  assert.equal(angryFull.brows.L.tiltDeg, 18);
  assert.equal(angryFull.mouth, 'grimace_tense');
  approxEqual(angryFull.overlays.cheekFlush01, 0.34);
  approxEqual(angryFull.overlays.eyeGlow01, 0.45);

  // Blend at 0.49 stays on neutral discrete mouth & lashStyle, while continuous weights interpolate
  const angryLow = resolveExpressionState(heroSpec, { preset: 'angry', blend01: 0.49 });
  assert.equal(angryLow.mouth, 'neutral');
  assert.equal(angryLow.eyelids.lashStyle, 'straight_wing');
  approxEqual(angryLow.eyelids.open01, 1.0 + (0.5 - 1.0) * 0.49);
  approxEqual(angryLow.brows.L.tiltDeg, 18 * 0.49);
  approxEqual(angryLow.overlays.eyeGlow01, 0.45 * 0.49);

  // Blend at 0.50 switches discrete mouth & lashStyle cleanly
  const angryMid = resolveExpressionState(heroSpec, { preset: 'angry', blend01: 0.50 });
  assert.equal(angryMid.mouth, 'grimace_tense');
  assert.equal(angryMid.eyelids.lashStyle, 'glare_slant');
  approxEqual(angryMid.eyelids.open01, 0.75);
  assert.equal(angryMid.eyelids.shutterState, 'open');
  approxEqual(angryMid.brows.L.tiltDeg, 9);

  // Blend at 0.0 returns neutral
  const angryZero = resolveExpressionState(heroSpec, { preset: 'angry', blend01: 0.0 });
  assert.equal(angryZero.mouth, 'neutral');
  approxEqual(angryZero.eyelids.open01, 1.0);
  assert.equal(angryZero.brows.L.raiseV, 0);
  assert.equal(angryZero.brows.L.tiltDeg, 0);
  assert.deepEqual(angryZero.eyelids.gazeOffsetV, [0, 0]);

  // Asymmetric smirk eyelids & brows
  const smirk = resolveExpressionState(heroSpec, { preset: 'smirk', blend01: 1.0 });
  approxEqual(smirk.eyelids.L, 1.0);
  approxEqual(smirk.eyelids.R, 0.5);
  assert.equal(smirk.eyelids.shutterStateL, 'open');
  assert.equal(smirk.eyelids.shutterStateR, 'half');
  assert.equal(smirk.brows.L.raiseV, 1);
  assert.equal(smirk.brows.L.tiltDeg, -6);
  assert.equal(smirk.brows.R.raiseV, 0);
  assert.equal(smirk.brows.R.tiltDeg, 12);
  assert.equal(smirk.mouth, 'smirk_side');

  // Brow restOffset composes cleanly and clamps to [-18, +18]
  const brenSpec = createDefaultHumanoidExpressionSpec({
    channels: { brows: { restOffset: { raiseV: 0, tiltDeg: 6 } } },
  });
  const brenNeutral = resolveExpressionState(brenSpec, { preset: 'neutral', blend01: 1.0 });
  assert.equal(brenNeutral.brows.L.tiltDeg, 6);
  const brenAngry = resolveExpressionState(brenSpec, { preset: 'angry', blend01: 1.0 });
  assert.equal(brenAngry.brows.L.tiltDeg, 18); // clamped from 24 -> 18
  const brenSad = resolveExpressionState(brenSpec, { preset: 'sad', blend01: 1.0 });
  assert.equal(brenSad.brows.L.tiltDeg, -10); // -16 + 6
});

test('resolveExpressionState blink shutter curve seals cleanly at 0.35..0.55 and respects already-closed eyes', () => {
  const spec = createDefaultHumanoidExpressionSpec();

  // Direct blink multiplier curve verification
  approxEqual(evaluateBlinkMultiplier(null), 1.0);
  approxEqual(evaluateBlinkMultiplier(0.0), 1.0);
  approxEqual(evaluateBlinkMultiplier(0.175), 0.5);
  approxEqual(evaluateBlinkMultiplier(0.35), 0.0);
  approxEqual(evaluateBlinkMultiplier(0.45), 0.0);
  approxEqual(evaluateBlinkMultiplier(0.55), 0.0);
  approxEqual(evaluateBlinkMultiplier(0.775), 0.5);
  approxEqual(evaluateBlinkMultiplier(1.0), 1.0);

  // Neutral blink cycle: open -> half -> closed (zero leak!) -> half -> open
  const closingHalf = resolveExpressionState(spec, { preset: 'neutral', blinkPhase01: 0.175 });
  approxEqual(closingHalf.eyelids.open01, 0.5);
  assert.equal(closingHalf.eyelids.shutterState, 'half');

  const sealed = resolveExpressionState(spec, { preset: 'neutral', blinkPhase01: 0.45 });
  approxEqual(sealed.eyelids.open01, 0.0);
  approxEqual(sealed.eyelids.L, 0.0);
  approxEqual(sealed.eyelids.R, 0.0);
  assert.equal(sealed.eyelids.shutterState, 'closed');
  assert.equal(sealed.eyelids.lashStyle, 'closed_flat');

  // Asymmetric smirk during blink hold seals BOTH eyes to 0.0 (zero iris leak)
  const smirkBlink = resolveExpressionState(spec, { preset: 'smirk', blinkPhase01: 0.45 });
  approxEqual(smirkBlink.eyelids.L, 0.0);
  approxEqual(smirkBlink.eyelids.R, 0.0);
  assert.equal(smirkBlink.eyelids.shutterStateL, 'closed');
  assert.equal(smirkBlink.eyelids.shutterStateR, 'closed');

  // Already-closed presets (hurt, sleepy) stay closed and preserve specialized lashStyle
  for (const [closedPreset, expectedLash] of [
    ['hurt', 'wince_chevron'],
    ['sleepy', 'sleepy_soft'],
  ]) {
    for (const phase of [0.0, 0.2, 0.45, 0.8, 1.0]) {
      const s = resolveExpressionState(spec, { preset: closedPreset, blinkPhase01: phase });
      approxEqual(s.eyelids.open01, 0.0);
      assert.equal(s.eyelids.shutterState, 'closed');
      assert.equal(s.eyelids.lashStyle, expectedLash);
    }
  }
});

test('resolveExpressionState talkAmplitude01 lip-sync overrides only mouth channel at exact thresholds', () => {
  const spec = createDefaultHumanoidExpressionSpec();

  const silent = resolveExpressionState(spec, { preset: 'happy', talkAmplitude01: 0.0 });
  assert.equal(silent.mouth, 'smile_warm');
  assert.equal(silent.talkOverrideApplied, false);

  const belowThreshold = resolveExpressionState(spec, { preset: 'happy', talkAmplitude01: 0.179 });
  assert.equal(belowThreshold.mouth, 'smile_warm');
  assert.equal(belowThreshold.talkOverrideApplied, false);

  const smallTalk = resolveExpressionState(spec, { preset: 'happy', talkAmplitude01: 0.18 });
  assert.equal(smallTalk.mouth, 'open_talk_small');
  assert.equal(smallTalk.talkOverrideApplied, true);
  // Eyelids, brows, and overlays untouched by lip-sync override
  approxEqual(smallTalk.eyelids.lowerLidLift01, 1.0);
  assert.equal(smallTalk.brows.L.raiseV, 1);
  approxEqual(smallTalk.overlays.cheekFlush01, 0.36);

  const midSmallTalk = resolveExpressionState(spec, { preset: 'determined', talkAmplitude01: 0.59 });
  assert.equal(midSmallTalk.mouth, 'open_talk_small');
  assert.equal(midSmallTalk.talkOverrideApplied, true);

  const wideTalk = resolveExpressionState(spec, { preset: 'determined', talkAmplitude01: 0.60 });
  assert.equal(wideTalk.mouth, 'open_talk_wide');
  assert.equal(wideTalk.talkOverrideApplied, true);
  assert.equal(wideTalk.brows.L.tiltDeg, 12);
  approxEqual(wideTalk.overlays.eyeGlow01, 0.55);
});

test('resolveExpressionState falls back safely to neutral on unknown, prototype, or non-string presets', () => {
  const spec = createDefaultHumanoidExpressionSpec();

  for (const badPreset of ['unknown_mood', 'constructor', 'toString', '__proto__', 123, null]) {
    const state = resolveExpressionState(spec, { preset: badPreset, blend01: 1.0 });
    assert.equal(state.preset, 'neutral');
    assert.equal(state.fallbackUsed, true);
    assert.equal(state.mouth, 'neutral');
    approxEqual(state.eyelids.open01, 1.0);
    assert.equal(state.eyelids.lashStyle, 'straight_wing');
  }

  // Null/undefined spec still resolves safely via canonical presets
  const fromNull = resolveExpressionState(null, { preset: 'surprised', blend01: 1.0 });
  assert.equal(fromNull.preset, 'surprised');
  assert.equal(fromNull.fallbackUsed, false);
  assert.equal(fromNull.mouth, 'gasp_o');
});

test('computeBrowColumnOffsetsV guarantees strict |deltaY| <= 1 adjacent connectivity across all widths and tilts', () => {
  for (const widthV of [3, 4, 5, 6, 7]) {
    for (const side of ['L', 'R']) {
      for (let tilt = -18; tilt <= 18; tilt += 1) {
        const offsets = computeBrowColumnOffsetsV(widthV, side, tilt);
        assert.equal(offsets.length, widthV);
        for (let i = 1; i < offsets.length; i += 1) {
          assert.ok(
            Math.abs(offsets[i] - offsets[i - 1]) <= 1,
            `Floating brow step detected for width=${widthV}, side=${side}, tilt=${tilt}: ${JSON.stringify(offsets)}`
          );
        }
      }
    }
  }

  // Verify opposite tilt signs mirror inner vs outer slant direction
  const angryL = computeBrowColumnOffsetsV(5, 'L', 18);
  const sadL = computeBrowColumnOffsetsV(5, 'L', -16);
  assert.equal(angryL[4], -1); // inner col dips down on L
  assert.equal(sadL[4], 1); // inner col lifts up on L
});

test('zero three imports and strict character/IP hygiene across contract module, Skill 22 doc, and test file', () => {
  const contractSrc = fs.readFileSync(path.join(REPO_ROOT, CONTRACT_REL), 'utf8');
  const skill22Src = fs.readFileSync(path.join(REPO_ROOT, SKILL22_REL), 'utf8');
  const testSrc = fs.readFileSync(path.join(REPO_ROOT, TEST_REL), 'utf8');

  // 1. ZERO three imports in FacialExpressionContract.js
  const threeHits = detectThreeImports(contractSrc);
  assert.equal(threeHits.length, 0, `Unexpected three imports: ${JSON.stringify(threeHits)}`);

  // 2. Copy & IP scanner: zero errors on contract module & test file
  const contractCopyIssues = scanSourceForCopyAndIp(contractSrc, CONTRACT_REL);
  assert.equal(
    contractCopyIssues.filter((i) => i.severity === 'error').length,
    0,
    JSON.stringify(contractCopyIssues)
  );
  const testCopyIssues = scanSourceForCopyAndIp(testSrc, TEST_REL);
  assert.equal(
    testCopyIssues.filter((i) => i.severity === 'error').length,
    0,
    JSON.stringify(testCopyIssues)
  );

  // 3. Zero spaced middle dot and zero Unicode emoji in contract source, Skill 22 doc, and test source
  assert.equal(SPACED_MIDDLE_DOT_PATTERN.test(contractSrc), false, 'Spaced middle dot in contract');
  assert.equal(EMOJI_PATTERN.test(contractSrc), false, 'Emoji in contract');
  assert.equal(SPACED_MIDDLE_DOT_PATTERN.test(skill22Src), false, 'Spaced middle dot in Skill 22');
  assert.equal(EMOJI_PATTERN.test(skill22Src), false, 'Emoji in Skill 22');
  assert.equal(SPACED_MIDDLE_DOT_PATTERN.test(testSrc), false, 'Spaced middle dot in test file');
  assert.equal(EMOJI_PATTERN.test(testSrc), false, 'Emoji in test file');

  // 4. Built-in contract text hygiene validator passes on default spec & presets
  const hygiene = validateTextHygiene(createDefaultHumanoidExpressionSpec(), 'expressionSpec');
  assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
});
