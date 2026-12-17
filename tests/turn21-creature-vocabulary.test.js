import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as vocabModule from '../src/core/creature_motion/CreatureVocabulary.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import { actionAliases, actionNames, actionsFor } from '../src/core/creature_motion/CreatureActions.js';
import { variantNames } from '../src/core/creature_motion/MotionVariants.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { rig } from '../src/core/VoxelV3RigKernel.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VOCAB_PATH = path.resolve(__dirname, '../src/core/creature_motion/CreatureVocabulary.js');

const CORE_FIVE = ['idle', 'walk', 'run', 'attack', 'special'];
const VALID_SURFACE = { at: [0, 0.45, 0], normal: [0, 1, 0], forward: [0, 0, 1] };
const VALID_TIMELINE = { startMs: 1000, activeAtMs: 1300, recoverAtMs: 1600, endMs: 2000, elapsedMs: 150 };

function makeQuadrupedBinding(overrides = {}) {
  return {
    archetype: 'quadruped',
    availableActions: [...CORE_FIVE, 'graze', 'sleep', 'prowl', 'backstep', 'attack_charge', 'attack_bite', 'roar'],
    implementations: ['social', 'habit', 'hearing', 'fitted_motion'],
    joints: {
      root: { parentId: null },
      torso: { parentId: 'root' },
      neck_0: { parentId: 'torso' },
      head: { parentId: 'neck_0' },
      jaw: { parentId: 'head' },
      tail_0: { parentId: 'torso' },
      leg_FL_upper: { parentId: 'torso' },
      leg_FL_lower: { parentId: 'leg_FL_upper' },
      leg_FR_upper: { parentId: 'torso' },
      leg_FR_lower: { parentId: 'leg_FR_upper' },
      leg_BL_upper: { parentId: 'torso' },
      leg_BL_lower: { parentId: 'leg_BL_upper' },
      leg_BR_upper: { parentId: 'torso' },
      leg_BR_lower: { parentId: 'leg_BR_upper' },
    },
    ...overrides,
  };
}

function makeBipedBinding(overrides = {}) {
  return {
    archetype: 'biped',
    availableActions: [...CORE_FIVE, 'backstep', 'attack_charge', 'attack_stomp', 'roar', 'sleep'],
    implementations: ['social', 'habit', 'equipment', 'hand_action', 'posture_cycle'],
    joints: {
      root: { parentId: null },
      pelvis: { parentId: 'root' },
      torso: { parentId: 'pelvis' },
      neck_0: { parentId: 'torso' },
      head: { parentId: 'neck_0' },
      jaw: { parentId: 'head' },
      arm_L_upper: { parentId: 'torso' },
      arm_L_lower: { parentId: 'arm_L_upper' },
      arm_R_upper: { parentId: 'torso' },
      arm_R_lower: { parentId: 'arm_R_upper' },
      leg_L_upper: { parentId: 'pelvis' },
      leg_L_lower: { parentId: 'leg_L_upper' },
      leg_R_upper: { parentId: 'pelvis' },
      leg_R_lower: { parentId: 'leg_R_upper' },
    },
    motionFit: {
      version: 1,
      preset: 'humanoid',
      contacts: [
        { id: 'L', chain: ['leg_L_upper', 'leg_L_lower'], at: [0, 0, 0], up: [0, 1, 0], forward: [0, 0, 1] },
        { id: 'R', chain: ['leg_R_upper', 'leg_R_lower'], at: [0, 0, 0], up: [0, 1, 0], forward: [0, 0, 1] },
      ],
      anchors: [],
    },
    sockets: ['weapon_r', 'shield_l', 'hand_r', 'hand_l', 'horn'],
    ...overrides,
  };
}

function makeAvianBinding(overrides = {}) {
  return {
    archetype: 'avian_winged',
    availableActions: [...CORE_FIVE, 'takeoff', 'fly_flap', 'fly_glide', 'land', 'attack_wing_gust', 'sleep'],
    implementations: ['social', 'habit', 'driver_idle'],
    joints: {
      root: { parentId: null },
      torso: { parentId: 'root' },
      neck_0: { parentId: 'torso' },
      head: { parentId: 'neck_0' },
      wing_L_shoulder: { parentId: 'torso' },
      wing_L_inner: { parentId: 'wing_L_shoulder' },
      wing_R_shoulder: { parentId: 'torso' },
      wing_R_inner: { parentId: 'wing_R_shoulder' },
      leg_L_upper: { parentId: 'torso' },
      leg_R_upper: { parentId: 'torso' },
    },
    anchors: ['beak_tip'],
    ...overrides,
  };
}

test('single named export, pure imports (no reverse driver deps), and frozen tables', () => {
  assert.deepEqual(Object.keys(vocabModule), ['creatureVocabulary']);
  assert.equal(Object.isFrozen(creatureVocabulary), true);
  assert.equal(Object.isFrozen(creatureVocabulary.base), true);
  assert.equal(Object.isFrozen(creatureVocabulary.conditional), true);
  assert.equal(Object.isFrozen(creatureVocabulary.variants), true);
  assert.equal(Object.isFrozen(creatureVocabulary.primitives), true);
  assert.equal(Object.isFrozen(creatureVocabulary.legacyWrappers), true);
  assert.equal(Object.isFrozen(creatureVocabulary.entries), true);
  assert.equal(Object.isFrozen(creatureVocabulary.aliases), true);
  assert.equal(Object.isFrozen(creatureVocabulary.labels), true);
  assert.equal(Object.isFrozen(creatureVocabulary.channels), true);
  assert.equal(Object.isFrozen(creatureVocabulary.phases), true);
  assert.equal(Object.isFrozen(creatureVocabulary.layers), true);
  assert.equal(Object.isFrozen(creatureVocabulary.anchorAliases), true);
  assert.equal(Object.hasOwn(creatureVocabulary.anchorAliases, 'saddle'), false);

  const source = fs.readFileSync(VOCAB_PATH, 'utf8');
  const codeOnly = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const imports = [...codeOnly.matchAll(/^\s*import\s+[^'"]*from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]);
  assert.deepEqual(imports.sort(), ['./CreatureActions.js', './MotionVariants.js']);
  for (const forbidden of ['CreatureMotionDriver', 'FittedMotion', 'VoxelV3RigKernel', 'BodyBindings', 'FamilyVisuals', 'phase2Wire', 'MotionPreview', "'three'", '"three"']) {
    assert.equal(codeOnly.includes(forbidden), false, `unexpected reference to ${forbidden}`);
  }
});

test('preserves 31 base keys, 5 legacy slots, 4 aliases, 6 conditional, 6 variants, and 43 primitives', () => {
  const baseKeys = Object.keys(creatureVocabulary.base);
  const actionKeys = Object.keys(actionNames);
  assert.equal(baseKeys.length, 31);
  assert.equal(actionKeys.length, 31);
  assert.deepEqual([...baseKeys].sort(), [...actionKeys].sort());
  assert.deepEqual(creatureVocabulary.legacySlots, CORE_FIVE);
  assert.deepEqual(creatureVocabulary.aliases, actionAliases);

  for (const key of actionKeys) {
    assert.equal(creatureVocabulary.base[key].label, actionNames[key]);
    assert.equal(creatureVocabulary.labels[key], actionNames[key]);
    assert.equal(creatureVocabulary.categoryOf(key), 'base');
    assert.equal(creatureVocabulary.isBase(key), true);
    assert.equal(creatureVocabulary.isKnown(key), true);
  }

  assert.deepEqual(
    Object.keys(creatureVocabulary.conditional).sort(),
    ['crouch', 'gallop', 'lie_down', 'preen', 'sit', 'trot']
  );
  assert.deepEqual(
    Object.keys(creatureVocabulary.variants).sort(),
    Object.keys(variantNames).sort()
  );
  assert.equal(Object.keys(creatureVocabulary.primitives).length, 43);
  assert.equal(Object.keys(creatureVocabulary.entries).length, 86);
  assert.equal(Object.keys(creatureVocabulary.legacyWrappers).length, 7);

  // Verify every canonical key has frozen entry, valid timing, acyclic fallbacks, and clean label.
  const allEntries = Object.values(creatureVocabulary.entries);
  for (const entry of allEntries) {
    assert.equal(Object.isFrozen(entry), true);
    assert.equal(Object.isFrozen(entry.timing), true);
    assert.equal(Object.isFrozen(entry.fallbacks), true);
    assert.equal(creatureVocabulary.labels[entry.key].length > 0, true);
    assert.equal(/\s\u00b7|\u00b7\s/.test(creatureVocabulary.labels[entry.key]), false);
    assert.equal(entry.timing.duration >= 0 && Number.isFinite(entry.timing.duration), true);
    assert.equal(entry.fallbacks.includes(entry.key), false);
  }

  // Priority ordering from plan §5.2: death > stagger > hit_flinch > combat > contact/locomotion > social > perception > idle.
  const p = (k) => creatureVocabulary.get(k).priority;
  assert.ok(p('death') > p('stagger'));
  assert.ok(p('stagger') > p('hit_flinch'));
  assert.ok(p('hit_flinch') > p('attack'));
  assert.ok(p('attack') > p('sit'));
  assert.ok(p('sit') > p('walk'));
  assert.ok(p('walk') > p('speak'));
  assert.ok(p('speak') > p('listen'));
  assert.ok(p('listen') > p('idle'));

  // All 14 legacy wrapper entries exist (5+2+2+1+1+1 + 2 deer rest).
  const wrapperCount = Object.values(creatureVocabulary.legacyWrappers)
    .reduce((sum, spec) => sum + Object.keys(spec.allowedEntries).length, 0);
  assert.equal(wrapperCount, 14);
});

test('exemplar: quadruped with head only turns head to listen without claiming ear motion', () => {
  const noEars = makeQuadrupedBinding();
  const snapshot = JSON.stringify(noEars);
  const res = creatureVocabulary.resolve({ key: 'listen', binding: noEars, context: { target: [2, 0, 1] } });
  assert.equal(res.ok, true);
  assert.equal(res.key, 'listen');
  assert.equal(res.baseClip, 'idle');
  assert.equal(res.channels.includes('head'), true);
  assert.equal(res.channels.includes('neck'), true);
  assert.equal(res.channels.includes('ears'), false);
  assert.equal(res.omittedChannels.includes('ears'), true);
  assert.equal(Object.isFrozen(res), true);
  assert.equal(Object.isFrozen(res.channels), true);
  assert.equal(JSON.stringify(noEars), snapshot, 'binding must never be mutated');

  // Single ear alone is not independent bilateral ear motion.
  const oneEar = makeQuadrupedBinding({
    joints: { ...noEars.joints, ear_L: { parentId: 'head' } },
  });
  const oneRes = creatureVocabulary.resolve({ key: 'listen', binding: oneEar });
  assert.equal(oneRes.ok, true);
  assert.equal(oneRes.channels.includes('ears'), false);

  // Single bone reused for both ears is rejected as independent ears.
  const sharedEar = makeQuadrupedBinding({
    hearing: 'deer',
    joints: { ...noEars.joints, ear_shared: { parentId: 'head' } },
    chains: { head: ['head'], ear_L: ['ear_shared'], ear_R: ['ear_shared'] },
  });
  const sharedListen = creatureVocabulary.resolve({ key: 'listen', binding: sharedEar });
  assert.equal(sharedListen.ok, true);
  assert.equal(sharedListen.channels.includes('ears'), false);
  const sharedAlert = creatureVocabulary.resolve({ key: 'alert', binding: sharedEar });
  assert.equal(sharedAlert.ok, false);
  assert.equal(sharedAlert.reason, 'duplicate_bilateral_bone');
  assert.equal(sharedAlert.fallback, 'listen');

  // Independent bilateral ears with independentEars: false still suppresses ear channel.
  const suppressed = makeQuadrupedBinding({
    independentEars: false,
    joints: { ...noEars.joints, ear_L: { parentId: 'head' }, ear_R: { parentId: 'head' } },
  });
  const supRes = creatureVocabulary.resolve({ key: 'listen', binding: suppressed });
  assert.equal(supRes.ok, true);
  assert.equal(supRes.channels.includes('ears'), false);

  // Independent bilateral ears ARE claimed when present.
  const withEars = makeQuadrupedBinding({
    joints: { ...noEars.joints, ear_L: { parentId: 'head' }, ear_R: { parentId: 'head' } },
  });
  const earedRes = creatureVocabulary.resolve({ key: 'listen', binding: withEars });
  assert.equal(earedRes.ok, true);
  assert.equal(earedRes.channels.includes('ears'), true);

  // Lost source degrades listen to scan.
  const lost = creatureVocabulary.resolve({ key: 'listen', binding: noEars, context: { sourceLost: true } });
  assert.equal(lost.ok, false);
  assert.equal(lost.reason, 'missing_source');
  assert.equal(lost.fallback, 'scan');

  // Headless unoriented slime cannot listen and falls back to idle.
  const slime = {
    archetype: 'floating_ethereal',
    availableActions: [...CORE_FIVE],
    implementations: ['social'],
    joints: { torso: { parentId: null }, core: { parentId: 'torso' } },
  };
  const slimeListen = creatureVocabulary.resolve({ key: 'listen', binding: slime });
  assert.equal(slimeListen.ok, false);
  assert.equal(slimeListen.reason, 'missing_chain');
  assert.equal(slimeListen.fallback, 'idle');
});

test('all 6 conditional actions enforce exact gait, body chain, anchor, surface, and wing-neck gates', () => {
  const ungulate = makeQuadrupedBinding({ motionFit: { version: 1, preset: 'ungulate', contacts: [], anchors: [] } });
  const canid = makeQuadrupedBinding({ motionFit: { version: 1, preset: 'canid', contacts: [], anchors: [] } });

  // 1. trot
  assert.equal(creatureVocabulary.resolve({ key: 'trot', binding: ungulate }).ok, true);
  assert.equal(creatureVocabulary.resolve({ key: 'trot', binding: ungulate }).baseClip, 'walk');
  const canidTrot = creatureVocabulary.resolve({ key: 'trot', binding: canid });
  assert.equal(canidTrot.ok, false);
  assert.equal(canidTrot.reason, 'missing_preset');
  assert.equal(canidTrot.fallback, 'walk');
  const unregTrot = creatureVocabulary.resolve({ key: 'trot', binding: { ...ungulate, implementations: [] } });
  assert.equal(unregTrot.ok, false);
  assert.equal(unregTrot.reason, 'unregistered_implementation');
  assert.equal(unregTrot.fallback, 'walk');
  assert.equal(creatureVocabulary.resolve({ key: 'trot', binding: ungulate, context: { environment: 'water' } }).reason, 'incompatible_environment');

  // 2. gallop
  const gallopOk = creatureVocabulary.resolve({ key: 'gallop', binding: ungulate });
  assert.equal(gallopOk.ok, true);
  assert.equal(gallopOk.baseClip, 'run');
  const canidGallop = creatureVocabulary.resolve({ key: 'gallop', binding: canid });
  assert.equal(canidGallop.ok, false);
  assert.equal(canidGallop.reason, 'missing_preset');
  assert.equal(canidGallop.fallback, 'run');

  // 3. crouch
  const humanoid = makeBipedBinding();
  assert.equal(creatureVocabulary.resolve({ key: 'crouch', binding: humanoid }).ok, true);
  assert.equal(creatureVocabulary.resolve({ key: 'crouch', binding: ungulate }).reason, 'unregistered_implementation');
  assert.equal(
    creatureVocabulary.resolve({ key: 'crouch', binding: { ...ungulate, implementations: ['posture_cycle'] } }).reason,
    'missing_preset'
  );
  const noTorso = makeBipedBinding({ chains: { torso: [], legs: ['leg_L_upper', 'leg_R_upper'] } });
  const badCrouch = creatureVocabulary.resolve({ key: 'crouch', binding: noTorso });
  assert.equal(badCrouch.ok, false);
  assert.equal(badCrouch.reason, 'missing_chain');
  assert.equal(badCrouch.fallback, 'idle');

  // 4. sit
  const saddleOnly = makeBipedBinding({ anchors: ['saddle'] });
  const sitNoSeat = creatureVocabulary.resolve({ key: 'sit', binding: saddleOnly, context: { surface: VALID_SURFACE } });
  assert.equal(sitNoSeat.ok, false);
  assert.equal(sitNoSeat.reason, 'missing_anchor');
  assert.equal(sitNoSeat.fallback, 'crouch');

  const withSeat = makeBipedBinding({ anchors: ['seat'] });
  const sitNoSurface = creatureVocabulary.resolve({ key: 'sit', binding: withSeat });
  assert.equal(sitNoSurface.ok, false);
  assert.equal(sitNoSurface.reason, 'missing_surface');
  assert.equal(sitNoSurface.fallback, 'crouch');

  const sitGaugeBlocked = creatureVocabulary.resolve({
    key: 'sit',
    binding: withSeat,
    context: { surface: { ...VALID_SURFACE, previewGauge: true } },
  });
  assert.equal(sitGaugeBlocked.ok, false);
  assert.equal(sitGaugeBlocked.reason, 'preview_only_surface');
  assert.equal(sitGaugeBlocked.fallback, 'crouch');

  const sitGaugeAllowed = creatureVocabulary.resolve({
    key: 'sit',
    binding: withSeat,
    context: { surface: { ...VALID_SURFACE, previewGauge: true }, allowPreviewGauge: true },
  });
  assert.equal(sitGaugeAllowed.ok, true);
  assert.equal(sitGaugeAllowed.previewOnly, true);

  const sitOk = creatureVocabulary.resolve({ key: 'sit', binding: withSeat, context: { surface: VALID_SURFACE } });
  assert.equal(sitOk.ok, true);
  assert.equal(sitOk.previewOnly, false);

  // 5. lie_down
  const lieNoBack = creatureVocabulary.resolve({ key: 'lie_down', binding: withSeat, context: { surface: VALID_SURFACE } });
  assert.equal(lieNoBack.ok, false);
  assert.equal(lieNoBack.reason, 'missing_anchor');
  assert.equal(lieNoBack.fallback, 'sit');

  const withBack = makeBipedBinding({ anchors: ['back'] });
  const lieNoSurface = creatureVocabulary.resolve({ key: 'lie_down', binding: withBack });
  assert.equal(lieNoSurface.ok, false);
  assert.equal(lieNoSurface.reason, 'missing_surface');
  assert.equal(lieNoSurface.fallback, 'crouch');

  assert.equal(creatureVocabulary.resolve({ key: 'lie_down', binding: withBack, context: { surface: VALID_SURFACE } }).ok, true);

  // 6. preen
  const bird = makeAvianBinding();
  const preenOk = creatureVocabulary.resolve({ key: 'preen', binding: bird, context: { environment: 'perch' } });
  assert.equal(preenOk.ok, true);
  assert.deepEqual(preenOk.channels, ['head', 'neck', 'wings']);
  const preenAir = creatureVocabulary.resolve({ key: 'preen', binding: bird, context: { environment: 'air' } });
  assert.equal(preenAir.ok, false);
  assert.equal(preenAir.reason, 'incompatible_environment');
  assert.equal(preenAir.fallback, 'fly_glide');
  const preenNoWings = creatureVocabulary.resolve({ key: 'preen', binding: { ...ungulate, implementations: ['driver_idle'] } });
  assert.equal(preenNoWings.ok, false);
  assert.equal(preenNoWings.reason, 'missing_chain');
  const preenNoNeck = makeAvianBinding({
    joints: {
      torso: { parentId: null },
      head: { parentId: 'torso' },
      wing_L_shoulder: { parentId: 'torso' },
      wing_R_shoulder: { parentId: 'torso' },
    },
  });
  assert.equal(creatureVocabulary.resolve({ key: 'preen', binding: preenNoNeck }).reason, 'missing_chain');
  assert.equal(creatureVocabulary.resolve({ key: 'preen', binding: { ...bird, implementations: [] } }).reason, 'unregistered_implementation');
});

test('all 6 motion variants enforce real hearing and handAction bindings and arm chains', () => {
  const noEarDeer = makeQuadrupedBinding({ hearing: 'deer' });
  const earedDeer = makeQuadrupedBinding({
    hearing: 'deer',
    joints: { ...noEarDeer.joints, ear_L: { parentId: 'head' }, ear_R: { parentId: 'head' } },
  });
  const earedCat = { ...earedDeer, hearing: 'cat' };

  // 1. alert
  const deerAlert = creatureVocabulary.resolve({ key: 'alert', binding: earedDeer });
  assert.equal(deerAlert.ok, true);
  assert.equal(deerAlert.channels.includes('ears'), true);
  assert.equal(deerAlert.channels.includes('tail'), false);
  const catAlert = creatureVocabulary.resolve({ key: 'alert', binding: earedCat });
  assert.equal(catAlert.ok, true);
  assert.equal(catAlert.channels.includes('tail'), true);

  const noEarAlert = creatureVocabulary.resolve({ key: 'alert', binding: noEarDeer });
  assert.equal(noEarAlert.ok, false);
  assert.equal(noEarAlert.reason, 'missing_independent_ears');
  assert.equal(noEarAlert.fallback, 'listen');

  assert.equal(creatureVocabulary.resolve({ key: 'alert', binding: { ...earedDeer, hearing: null } }).reason, 'missing_hearing');
  assert.equal(creatureVocabulary.resolve({ key: 'alert', binding: { ...earedDeer, hearing: 'wyvern' } }).reason, 'missing_hearing');
  assert.equal(creatureVocabulary.resolve({ key: 'alert', binding: makeBipedBinding({ hearing: 'deer', implementations: ['hearing'] }) }).reason, 'incompatible_archetype');
  assert.equal(creatureVocabulary.resolve({ key: 'alert', binding: { ...earedDeer, implementations: [] } }).reason, 'unregistered_implementation');

  // 2-6. attack_thrust, attack_sweep, attack_cleave, attack_smash, attack_cast
  const sword = makeBipedBinding({ handAction: 'sword' });
  const spear = makeBipedBinding({ handAction: 'spear' });
  const hammer = makeBipedBinding({ handAction: 'hammer', shield: true });
  const staff = makeBipedBinding({ handAction: 'staff' });
  const bare = makeBipedBinding();

  assert.equal(creatureVocabulary.resolve({ key: 'attack_thrust', binding: spear }).ok, true);
  assert.equal(creatureVocabulary.resolve({ key: 'attack_thrust', binding: sword }).ok, true);
  assert.equal(creatureVocabulary.resolve({ key: 'attack_thrust', binding: hammer }).reason, 'incompatible_hand_action');

  assert.equal(creatureVocabulary.resolve({ key: 'attack_sweep', binding: sword }).ok, true);
  assert.equal(creatureVocabulary.resolve({ key: 'attack_sweep', binding: staff }).ok, true);
  assert.equal(creatureVocabulary.resolve({ key: 'attack_sweep', binding: spear }).reason, 'incompatible_hand_action');

  assert.equal(creatureVocabulary.resolve({ key: 'attack_cleave', binding: sword }).ok, true);
  assert.equal(creatureVocabulary.resolve({ key: 'attack_cleave', binding: staff }).reason, 'incompatible_hand_action');

  const smashOk = creatureVocabulary.resolve({ key: 'attack_smash', binding: hammer });
  assert.equal(smashOk.ok, true);
  assert.equal(smashOk.channels.includes('arm_L'), true);
  assert.equal(creatureVocabulary.resolve({ key: 'attack_smash', binding: sword }).reason, 'incompatible_hand_action');

  const castOk = creatureVocabulary.resolve({ key: 'attack_cast', binding: staff });
  assert.equal(castOk.ok, true);
  assert.equal(castOk.channels.includes('arm_L'), false);
  assert.equal(creatureVocabulary.resolve({ key: 'attack_cast', binding: hammer }).reason, 'incompatible_hand_action');

  assert.equal(creatureVocabulary.resolve({ key: 'attack_thrust', binding: bare }).reason, 'missing_hand_action');
  assert.equal(creatureVocabulary.resolve({ key: 'attack_thrust', binding: { ...sword, implementations: [] } }).reason, 'unregistered_implementation');
  assert.equal(creatureVocabulary.resolve({ key: 'attack_thrust', binding: { ...sword, brokenParts: ['arm_r'] } }).reason, 'broken_limb');
  assert.equal(creatureVocabulary.resolve({ key: 'attack_thrust', binding: { ...noEarDeer, handAction: 'sword', implementations: ['hand_action'] } }).reason, 'incompatible_archetype');

  // Detached arm_R_lower from a real VoxelV3RigKernel handle must be rejected as broken_chain.
  const r = rig('test_detached_biped', 0.02, 'biped', {
    motionProfile: { archetype: 'biped' },
    availableActions: [...CORE_FIVE],
  });
  const dot = (g) => g.box(0, 0, 0, 0, 0, 0, 0x887766);
  r.bone('root', null, [0, 0, 0]);
  r.bone('torso', 'root', [0, 10, 0], [2, 2, 2], [0, 0, 0], dot);
  r.bone('arm_R_upper', 'torso', [2, 12, 0], [1, 2, 1], [0, 0, 0], dot);
  r.bone('arm_R_lower', 'torso', [2, 9, 0], [1, 2, 1], [0, 0, 0], dot);
  const handle = r.complete();
  const detachedRes = creatureVocabulary.resolve({
    key: 'attack_sweep',
    binding: {
      archetype: handle.archetype,
      availableActions: handle.availableActions,
      joints: handle.joints,
      handAction: 'sword',
      implementations: ['hand_action'],
    },
  });
  assert.equal(detachedRes.ok, false);
  assert.equal(detachedRes.reason, 'broken_chain');
  assert.equal(detachedRes.fallback, 'attack');
  handle.dispose();
});

test('all 12 legacy wrapper entries and 2 deer rest aliases require exact proof (no ID regex)', () => {
  const wrapperCases = [
    ['dash', 'c6_mhe_abyss_lantern_shark', 'run', 'aquatic'],
    ['dash', 'c7_life_blueback_mackerel', 'run', 'aquatic'],
    ['dash', 'c7_life_goldwhisker_river_carp', 'run', 'aquatic'],
    ['dash', 'c7_life_redspot_brook_trout', 'run', 'aquatic'],
    ['dash', 'c10_amb_stream_red_koi', 'run', 'aquatic'],
    ['curl', 'c2_fauna_thicket_hedgehog', 'sleep', 'quadruped'],
    ['curl', 'c5_fau_thicket_hedgehog', 'sleep', 'quadruped'],
    ['pulse', 'cfam_slime_mire_gel', 'special', 'floating_ethereal'],
    ['pulse', 'c6_mhe_gloomglow_medusa', 'idle', 'floating_ethereal'],
    ['headbutt', 'c5_fau_cliff_mountain_goat', 'attack_charge', 'quadruped'],
    ['stand', 'c2_fauna_mountain_brown_bear', 'roar', 'quadruped'],
    ['charge', 'c2_fauna_plow_water_ox', 'attack_charge', 'quadruped'],
  ];

  for (const [key, entryId, target, archetype] of wrapperCases) {
    const binding = {
      entryId,
      archetype,
      special: key === 'pulse' && target === 'special' ? 'pulse' : 'graze',
      availableActions: [...CORE_FIVE, 'sleep', 'roar', 'attack_charge'],
      legacyWrappers: { [key]: { verified: true, target } },
    };
    const ctx = archetype === 'aquatic' ? { environment: 'water' } : undefined;
    const ok = creatureVocabulary.resolve({ key, binding, context: ctx });
    assert.equal(ok.ok, true, `${entryId} ${key} should pass`);
    assert.equal(ok.key, key);
    assert.equal(ok.baseClip, target);
    assert.equal(ok.category, 'legacy_wrapper');

    // Missing proof rejected.
    const noProof = creatureVocabulary.resolve({ key, binding: { ...binding, legacyWrappers: undefined }, context: ctx });
    assert.equal(noProof.ok, false);
    assert.equal(noProof.reason, 'unproven_wrapper');

    // Unverified proof rejected.
    const unverified = creatureVocabulary.resolve({
      key,
      binding: { ...binding, legacyWrappers: { [key]: { verified: false, target } } },
    });
    assert.equal(unverified.ok, false);
    assert.equal(unverified.reason, 'unproven_wrapper');

    // Wrong target rejected.
    const wrongTarget = target === 'idle' ? 'special' : 'idle';
    const mismatch = creatureVocabulary.resolve({
      key,
      binding: { ...binding, legacyWrappers: { [key]: { verified: true, target: wrongTarget } } },
    });
    assert.equal(mismatch.ok, false);
    assert.equal(mismatch.reason, 'unproven_wrapper');
  }

  // Regex spoofing must be rejected.
  assert.equal(
    creatureVocabulary.verifyLegacyWrapper('dash', {
      entryId: 'custom_abyss_shark',
      legacyWrappers: { dash: { verified: true, target: 'run' } },
    }).ok,
    false
  );
  // Slime pulse with mismatched special slot must be rejected.
  assert.equal(
    creatureVocabulary.verifyLegacyWrapper('pulse', {
      entryId: 'cfam_slime_mire_gel',
      special: 'graze',
      legacyWrappers: { pulse: { verified: true, target: 'special' } },
    }).ok,
    false
  );

  // Two proven deer entries accept rest -> sleep alias.
  for (const deerId of ['c2_fauna_forest_sika_deer', 'c5_fau_forest_spotted_deer']) {
    const binding = {
      entryId: deerId,
      availableActions: ['idle', 'sleep'],
      legacyWrappers: { rest: { verified: true, target: 'sleep' } },
    };
    const res = creatureVocabulary.resolve({ key: 'rest', binding });
    assert.equal(res.ok, true);
    assert.equal(res.key, 'sleep');
    assert.equal(res.baseClip, 'sleep');
    assert.equal(res.resolvedFrom, 'rest');
    assert.deepEqual(res.aliasChain, ['rest', 'sleep']);

    // Deer mapping rest -> idle is rejected.
    assert.equal(
      creatureVocabulary.resolve({
        key: 'rest',
        binding: { ...binding, legacyWrappers: { rest: { verified: true, target: 'idle' } } },
      }).reason,
      'unproven_wrapper'
    );

    // Deer missing sleep clip fails with idle fallback.
    const noSleep = creatureVocabulary.resolve({
      key: 'rest',
      binding: { ...binding, availableActions: ['idle'] },
    });
    assert.equal(noSleep.ok, false);
    assert.equal(noSleep.reason, 'not_available');
    assert.equal(noSleep.fallback, 'idle');
  }

  // Third deer and non-deer are rejected even with verified rest -> sleep.
  for (const otherId of ['c2_fauna_wildlife_deer', 'cfam_deer_base', 'cfam_goblin_base']) {
    const res = creatureVocabulary.resolve({
      key: 'rest',
      binding: {
        entryId: otherId,
        availableActions: ['idle', 'sleep'],
        legacyWrappers: { rest: { verified: true, target: 'sleep' } },
      },
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'unproven_wrapper');
  }
});

test('aliases, standard-key shadowing, alias cycles, unknown keys, and dangerous inputs', () => {
  const baseBinding = {
    availableActions: [...CORE_FIVE, 'attack_breath', 'attack_breach_slam', 'attack_tail_sweep', 'attack_bite'],
  };

  for (const [alias, target] of Object.entries(actionAliases)) {
    const res = creatureVocabulary.resolve({ key: alias, binding: baseBinding });
    assert.equal(res.ok, true);
    assert.equal(res.key, target);
    assert.equal(res.baseClip, target);
    assert.equal(res.resolvedFrom, alias);
    assert.deepEqual(res.aliasChain, [alias, target]);
  }

  // Chained custom alias to standard alias.
  const chained = creatureVocabulary.resolve({
    key: 'quick_snap',
    binding: { ...baseBinding, aliases: { quick_snap: 'bite' } },
  });
  assert.equal(chained.ok, true);
  assert.equal(chained.key, 'attack_bite');
  assert.deepEqual(chained.aliasChain, ['quick_snap', 'bite', 'attack_bite']);

  // Standard, conditional, variant, primitive, and standard-alias shadowing rejected.
  for (const reserved of ['walk', 'trot', 'alert', 'look', 'bite']) {
    const res = creatureVocabulary.resolve({
      key: reserved,
      binding: { ...baseBinding, aliases: { [reserved]: 'idle' } },
    });
    assert.equal(res.ok, false, `shadowing ${reserved} must fail`);
    assert.equal(res.reason, 'alias_shadows_standard');
    assert.equal(res.fallback, null);
  }

  // Mapping override shadowing a canonical key rejected.
  const shadowMap = creatureVocabulary.resolve({
    key: 'idle',
    binding: { ...baseBinding, actions: { mappings: { idle: { id: 'idle', baseClip: 'idle' } } } },
  });
  assert.equal(shadowMap.ok, false);
  assert.equal(shadowMap.reason, 'override_shadows_standard');

  // Alias cycles and excessive depth rejected.
  const selfLoop = creatureVocabulary.resolve({ key: 'spin', binding: { ...baseBinding, aliases: { spin: 'spin' } } });
  assert.equal(selfLoop.ok, false);
  assert.equal(selfLoop.reason, 'alias_cycle');
  assert.equal(selfLoop.fallback, null);

  const twoCycle = creatureVocabulary.resolve({ key: 'a', binding: { ...baseBinding, aliases: { a: 'b', b: 'a' } } });
  assert.equal(twoCycle.reason, 'alias_cycle');

  const threeCycle = creatureVocabulary.resolve({
    key: 'a',
    binding: { ...baseBinding, aliases: { a: 'b', b: 'c', c: 'a' } },
  });
  assert.equal(threeCycle.reason, 'alias_cycle');

  const deepAliases = {};
  for (let i = 0; i < 12; i += 1) deepAliases[`k${i}`] = `k${i + 1}`;
  deepAliases.k12 = 'idle';
  assert.equal(creatureVocabulary.resolve({ key: 'k0', binding: { ...baseBinding, aliases: deepAliases } }).reason, 'alias_cycle');

  // validateAliases.
  assert.equal(creatureVocabulary.validateAliases({ snap: 'bite' }).ok, true);
  assert.equal(creatureVocabulary.validateAliases({ walk: 'run' }).reason, 'alias_shadows_standard');
  assert.equal(creatureVocabulary.validateAliases({ a: 'b', b: 'a' }).reason, 'alias_cycle');
  assert.equal(creatureVocabulary.validateAliases({ ghost_key: 'no_such_action' }).reason, 'unknown_action');

  // Unknown key rejected even when smuggled into availableActions and implementations.
  const unknown = creatureVocabulary.resolve({
    key: 'fly_to_moon',
    binding: { availableActions: ['idle', 'fly_to_moon'], implementations: ['fly_to_moon', 'social'] },
  });
  assert.equal(unknown.ok, false);
  assert.equal(unknown.reason, 'unknown_action');
  assert.equal(unknown.fallback, null);

  // Dangerous / malformed / thenable inputs.
  for (const badKey of ['__proto__', 'constructor', 'prototype']) {
    assert.equal(creatureVocabulary.resolve({ key: badKey, binding: baseBinding }).reason, 'dangerous_key');
  }
  assert.equal(creatureVocabulary.resolve(null).reason, 'invalid_request');
  assert.equal(creatureVocabulary.resolve({ key: ' idle ', binding: baseBinding }).reason, 'invalid_request');
  assert.equal(creatureVocabulary.resolve({ key: 'idle', binding: null }).reason, 'invalid_binding');
  assert.equal(creatureVocabulary.resolve({ key: 'idle', binding: { then() {} } }).reason, 'invalid_binding');
  assert.equal(creatureVocabulary.resolve({ key: 'idle', binding: baseBinding, context: { then() {} } }).reason, 'invalid_context');
  assert.equal(creatureVocabulary.resolve({ key: 'idle', binding: JSON.parse('{"__proto__":{"walk":"run"}}') }).reason, 'invalid_binding');
  assert.equal(
    creatureVocabulary.resolve({ key: 'idle', binding: { ...baseBinding, aliases: JSON.parse('{"__proto__":"run"}') } }).reason,
    'dangerous_key'
  );
  assert.equal(creatureVocabulary.resolve({ key: 'idle', baseClip: 'bogus', binding: baseBinding }).reason, 'invalid_base_clip');
  assert.equal(creatureVocabulary.resolve({ key: 'idle', binding: baseBinding, context: { phase: 'bogus' } }).reason, 'invalid_phase');
  assert.equal(creatureVocabulary.resolve({ key: 'idle', binding: baseBinding, context: { u: 1.5 } }).reason, 'invalid_phase');
  assert.equal(creatureVocabulary.resolve({ key: 'idle', binding: baseBinding, context: { elapsed: -1 } }).reason, 'invalid_phase');

  // Empty binding and wagon.
  assert.equal(creatureVocabulary.resolve({ key: 'idle', binding: {} }).reason, 'unregistered_implementation');
  assert.equal(creatureVocabulary.resolve({ key: 'idle', binding: { archetype: 'wagon', availableActions: [] } }).reason, 'not_available');
});

test('social, habit, and equipment primitives enforce occupancy, visibility, calibration, and timelines', () => {
  const biped = makeBipedBinding();
  const deer = makeQuadrupedBinding({ anchors: ['nose_tip'] });

  // look visibility & glance public-tell requirement.
  assert.equal(creatureVocabulary.resolve({ key: 'look', binding: biped, context: { target: [0, 0, 1], targetVisible: false } }).reason, 'target_not_visible');
  assert.equal(creatureVocabulary.resolve({ key: 'look', binding: biped, context: { target: [0, 0, 1], targetVisible: false } }).fallback, 'scan');
  assert.equal(creatureVocabulary.resolve({ key: 'glance', binding: biped, context: { target: [1, 0, 0], isPublic: false } }).reason, 'target_not_public');
  assert.equal(creatureVocabulary.resolve({ key: 'glance', binding: biped, context: { target: [1, 0, 0], isPublic: true } }).ok, true);

  // speak: jawless uses free hand; both hands occupied falls back to nod (never roar).
  const { jaw: _omittedJaw, ...jawlessJoints } = biped.joints;
  const jawless = makeBipedBinding({ joints: jawlessJoints });
  const speakHand = creatureVocabulary.resolve({ key: 'speak', binding: jawless, context: { targetId: 'npc_1' } });
  assert.equal(speakHand.ok, true);
  assert.equal(speakHand.channels.includes('jaw'), false);
  assert.equal(speakHand.channels.includes('arm_R'), true);
  // Explicit empty jaw chain also overrides inferred jaw joint.
  const explicitNoJaw = makeBipedBinding({ chains: { jaw: [] } });
  const speakExplicitNoJaw = creatureVocabulary.resolve({ key: 'speak', binding: explicitNoJaw, context: { targetId: 'npc_1' } });
  assert.equal(speakExplicitNoJaw.ok, true);
  assert.equal(speakExplicitNoJaw.channels.includes('jaw'), false);
  const speakBlocked = creatureVocabulary.resolve({
    key: 'speak',
    binding: jawless,
    context: { targetId: 'npc_1', occupiedHands: ['L', 'R'] },
  });
  assert.equal(speakBlocked.ok, false);
  assert.equal(speakBlocked.reason, 'hand_occupied');
  assert.equal(speakBlocked.fallback, 'nod');

  // offer selects only the unoccupied hand.
  const offerLeft = creatureVocabulary.resolve({
    key: 'offer',
    binding: biped,
    context: { targetId: 'npc_1', occupiedHands: ['R'] },
  });
  assert.equal(offerLeft.ok, true);
  assert.equal(offerLeft.channels.includes('arm_L'), true);
  assert.equal(offerLeft.channels.includes('arm_R'), false);

  // horn requires equipment + socket + free hand; missing horn falls back to signal.
  const noHorn = creatureVocabulary.resolve({ key: 'horn', binding: biped });
  assert.equal(noHorn.ok, false);
  assert.equal(noHorn.reason, 'missing_equipment');
  assert.equal(noHorn.fallback, 'signal');
  assert.equal(creatureVocabulary.resolve({ key: 'horn', binding: { ...biped, equipment: ['horn'] } }).ok, true);

  // Walk-and-sniff overlay preserves walk baseClip and leaves legs free; rejects underwater walk baseClip.
  const walkSniff = creatureVocabulary.resolve({ key: 'sniff', baseClip: 'walk', binding: deer });
  assert.equal(walkSniff.ok, true);
  assert.equal(walkSniff.baseClip, 'walk');
  assert.equal(walkSniff.channels.includes('legs'), false);
  assert.equal(creatureVocabulary.resolve({ key: 'sniff', baseClip: 'walk', binding: deer, context: { environment: 'water' } }).reason, 'incompatible_environment');

  // Explicit anchor alias calibration for sip; uncalibrated nose_tip is rejected.
  assert.equal(creatureVocabulary.resolve({ key: 'sip', binding: deer, context: { surface: VALID_SURFACE } }).reason, 'missing_anchor');
  const calibratedDeer = { ...deer, anchorAliases: { nose_tip: 'muzzle' } };
  assert.equal(creatureVocabulary.resolve({ key: 'sip', binding: calibratedDeer, context: { surface: VALID_SURFACE } }).ok, true);
  const unreachableSip = creatureVocabulary.resolve({
    key: 'sip',
    binding: calibratedDeer,
    context: { surface: VALID_SURFACE, reachable: false },
  });
  assert.equal(unreachableSip.ok, false);
  assert.equal(unreachableSip.reason, 'target_unreachable');
  assert.equal(unreachableSip.fallback, 'look');

  // Special body habits: hop, hang, shed, weave, fan, drift, pull.
  assert.equal(creatureVocabulary.resolve({ key: 'hop', binding: deer }).reason, 'missing_landing');
  assert.equal(creatureVocabulary.resolve({ key: 'hop', binding: deer, context: { landing: [1, 0, 0] } }).ok, true);

  const bat = makeAvianBinding();
  assert.equal(creatureVocabulary.resolve({ key: 'hang', binding: bat, context: { environment: 'air' } }).reason, 'missing_support');
  assert.equal(creatureVocabulary.resolve({ key: 'hang', binding: bat, context: { environment: 'air' } }).fallback, 'fly_flap');
  assert.equal(creatureVocabulary.resolve({ key: 'hang', binding: bat, context: { environment: 'ceiling', ceilingSupport: true } }).ok, true);

  assert.equal(creatureVocabulary.resolve({ key: 'shed', binding: deer }).reason, 'missing_chain');
  assert.equal(creatureVocabulary.resolve({ key: 'shed', binding: { ...deer, joints: { ...deer.joints, carapace: { parentId: 'torso' } } } }).ok, true);

  assert.equal(creatureVocabulary.resolve({ key: 'weave', binding: deer }).reason, 'missing_anchor');
  assert.equal(creatureVocabulary.resolve({ key: 'weave', binding: deer, context: { webAnchor: [0, 1, 0] } }).ok, true);

  // Dragonkin with horns only (no wing chains) cannot fan.
  const hornedBiped = makeBipedBinding({ joints: { ...biped.joints, horn_L: { parentId: 'head' }, horn_R: { parentId: 'head' } } });
  const fanNoWing = creatureVocabulary.resolve({ key: 'fan', binding: hornedBiped });
  assert.equal(fanNoWing.ok, false);
  assert.equal(fanNoWing.reason, 'missing_chain');
  assert.equal(fanNoWing.fallback, 'brace');
  assert.equal(creatureVocabulary.resolve({ key: 'fan', binding: bat }).ok, true);

  // Single bone reused for both wings is rejected.
  const dupWing = makeAvianBinding({
    joints: { torso: { parentId: null }, wing_shared: { parentId: 'torso' } },
    chains: { wing_L: ['wing_shared'], wing_R: ['wing_shared'] },
  });
  assert.equal(creatureVocabulary.resolve({ key: 'fan', binding: dupWing }).reason, 'duplicate_bilateral_bone');

  // Explicit empty core cannot drift.
  const emptyCoreGhost = {
    archetype: 'floating_ethereal',
    availableActions: [...CORE_FIVE],
    implementations: ['habit'],
    chains: { core: [] },
  };
  assert.equal(creatureVocabulary.resolve({ key: 'drift', binding: emptyCoreGhost }).reason, 'missing_chain');
  assert.equal(creatureVocabulary.resolve({ key: 'drift', binding: { ...emptyCoreGhost, chains: { core: ['core_0'] } } }).ok, true);

  // pull requires load.
  const pullEmpty = creatureVocabulary.resolve({ key: 'pull', binding: deer });
  assert.equal(pullEmpty.ok, false);
  assert.equal(pullEmpty.reason, 'missing_load');
  assert.equal(pullEmpty.fallback, 'walk');
  assert.equal(creatureVocabulary.resolve({ key: 'pull', binding: deer, context: { hasLoad: true } }).ok, true);

  // draw_bow: requires bow, bow_projectile, socket, both intact arms, timeline, no conflicting occupied hand.
  const archer = makeBipedBinding({ equipment: ['bow'], authorizedSkills: ['bow_projectile'] });
  const bowOk = creatureVocabulary.resolve({
    key: 'draw_bow',
    baseClip: 'walk',
    binding: archer,
    context: { timeline: VALID_TIMELINE, occupiedHands: { L: 'bow', R: 'bow' } },
  });
  assert.equal(bowOk.ok, true);
  assert.equal(bowOk.baseClip, 'walk');
  assert.equal(bowOk.phase, 'enter');
  assert.equal(bowOk.u, 0.5);
  assert.deepEqual(bowOk.channels, ['head', 'arm_L', 'arm_R', 'torso']);

  const bowNoWeapon = creatureVocabulary.resolve({ key: 'draw_bow', binding: { ...archer, equipment: [] }, context: { timeline: VALID_TIMELINE } });
  assert.equal(bowNoWeapon.reason, 'missing_equipment');
  assert.equal(bowNoWeapon.fallback, 'idle');

  const bowBrokenArm = creatureVocabulary.resolve({ key: 'draw_bow', binding: { ...archer, brokenParts: ['arm_r'] }, context: { timeline: VALID_TIMELINE } });
  assert.equal(bowBrokenArm.reason, 'broken_limb');
  assert.equal(bowBrokenArm.fallback, 'idle');

  const bowOccupied = creatureVocabulary.resolve({ key: 'draw_bow', binding: archer, context: { timeline: VALID_TIMELINE, occupiedHands: ['L'] } });
  assert.equal(bowOccupied.reason, 'hand_occupied');
  assert.equal(bowOccupied.fallback, 'idle');

  assert.equal(creatureVocabulary.resolve({ key: 'draw_bow', binding: { ...archer, authorizedSkills: [] }, context: { timeline: VALID_TIMELINE } }).reason, 'unauthorized_skill');
  assert.equal(creatureVocabulary.resolve({ key: 'draw_bow', binding: archer }).reason, 'missing_timeline');

  // Fake socket attached to nonexistent bone is ignored.
  const fakeSocketArcher = makeBipedBinding({
    equipment: ['bow'],
    authorizedSkills: ['bow_projectile'],
    sockets: [{ socketId: 'weapon_r', parentBoneId: 'phantom_bone' }],
  });
  assert.equal(creatureVocabulary.resolve({ key: 'draw_bow', binding: fakeSocketArcher, context: { timeline: VALID_TIMELINE } }).reason, 'missing_socket');

  // guard_shield.
  const tank = makeBipedBinding({ equipment: ['shield'], authorizedSkills: ['shield_guard_parry'] });
  assert.equal(creatureVocabulary.resolve({ key: 'guard_shield', binding: tank, context: { timeline: VALID_TIMELINE } }).ok, true);
  assert.equal(creatureVocabulary.resolve({ key: 'guard_shield', binding: { ...tank, brokenParts: ['arm_l'] }, context: { timeline: VALID_TIMELINE } }).fallback, 'brace');
});

test('samplePhase handles once, loop, phase stagger, sim time, and timeline cleanly', () => {
  // nod is once: enter 0.15, hold 0.25, exit 0.2 (duration 0.6).
  assert.equal(creatureVocabulary.samplePhase('nod', { elapsed: 0.075 }).phase, 'enter');
  assert.equal(creatureVocabulary.samplePhase('nod', { elapsed: 0.2 }).phase, 'hold');
  assert.equal(creatureVocabulary.samplePhase('nod', { elapsed: 0.5 }).phase, 'exit');
  const done = creatureVocabulary.samplePhase('nod', { elapsed: 5.0 });
  assert.equal(done.phase, 'exit');
  assert.equal(done.u, 1);
  assert.equal(done.done, true);

  // Absolute simulation milliseconds.
  const sim = creatureVocabulary.samplePhase('nod', { startSimMs: 2000, nowSimMs: 2200 });
  assert.equal(sim.ok, true);
  assert.equal(sim.phase, 'hold');

  // Loop wraps and staggers with phaseOffset / phaseRad.
  const a = creatureVocabulary.samplePhase('scan', { elapsed: 0.1, phaseOffset: 0 });
  const b = creatureVocabulary.samplePhase('scan', { elapsed: 0.1, phaseOffset: 0.5 });
  assert.notEqual(a.phase, b.phase);
  const wrapped = creatureVocabulary.samplePhase('scan', { elapsed: 100 });
  assert.equal(wrapped.done, false);
  assert.ok(wrapped.cycle > 10);

  // Timeline mapping.
  assert.equal(creatureVocabulary.samplePhase('draw_bow', { timeline: { ...VALID_TIMELINE, elapsedMs: 450 } }).phase, 'hold');
  assert.equal(creatureVocabulary.samplePhase('draw_bow', { timeline: { ...VALID_TIMELINE, elapsedMs: 800 } }).phase, 'exit');
  assert.equal(creatureVocabulary.samplePhase('draw_bow', { timeline: { ...VALID_TIMELINE, elapsedMs: 1200 } }).done, true);
  assert.equal(creatureVocabulary.samplePhase('draw_bow', { timeline: { startMs: 10, activeAtMs: 5, recoverAtMs: 6, endMs: 8, elapsedMs: 0 } }).reason, 'invalid_timeline');
});

test('partitionActions, listSupported, and BodyBindings custom exclusive action interoperability', () => {
  const part = creatureVocabulary.partitionActions([
    'idle',
    'walk',
    'trot',
    'alert',
    'listen',
    'bite',
    'dash',
    'rest',
    'idle',
    'unknown_move',
    '__proto__',
  ]);
  assert.equal(part.ok, false);
  assert.deepEqual(part.base, ['idle', 'walk']);
  assert.deepEqual(part.conditional, ['trot']);
  assert.deepEqual(part.variants, ['alert']);
  assert.deepEqual(part.primitives, ['listen']);
  assert.deepEqual(part.aliases, ['bite']);
  assert.deepEqual(part.legacyWrappers, ['dash', 'rest']);
  assert.deepEqual(part.duplicates, ['idle']);
  assert.deepEqual(part.unknown, ['unknown_move']);
  assert.deepEqual(part.invalid, ['__proto__']);

  // Passing only part.base to legacy actionsFor stays strictly compatible.
  assert.ok(actionsFor('quadruped', [], part.base).includes('walk'));

  // listSupported partitions all 86 canonical + 7 legacy wrapper keys without overlap.
  const biped = makeBipedBinding();
  const listed = creatureVocabulary.listSupported(biped, { target: [0, 0, 1] });
  assert.equal(listed.ok, true);
  assert.equal(listed.supported.length + listed.rejected.length, 93);
  const okKeys = new Set(listed.supported.map((r) => r.resolvedFrom));
  assert.equal(okKeys.has('idle'), true);
  assert.equal(okKeys.has('crouch'), true);
  assert.equal(okKeys.has('listen'), true);
  assert.equal(okKeys.has('trot'), false);
  assert.equal(okKeys.has('alert'), false);

  // Interop with compiled BodyBindings exclusive action.
  const compiled = compileBodyBindings([
    {
      id: 'goblin_bindings',
      archetype: 'biped',
      actions: [
        {
          id: 'goblin_taunt',
          label: '挑衅',
          baseClip: 'roar',
          requiredJoints: ['head', 'arm_R_upper'],
          requiredChains: [['arm_R_upper', 'arm_R_lower']],
          aliases: ['jeer'],
        },
      ],
    },
  ]);
  const nodes = Object.entries(biped.joints).map(([name, info]) => ({ name, parentId: info.parentId }));
  const bound = compiled.resolve({
    entry: {
      id: 'test_goblin',
      motionProfile: { archetype: 'biped' },
      availableActions: [...CORE_FIVE, 'roar'],
    },
    nodes,
  });
  const mergedBinding = {
    ...biped,
    actions: bound.actions,
  };
  const taunt = creatureVocabulary.resolve({ key: 'jeer', binding: mergedBinding });
  assert.equal(taunt.ok, true);
  assert.equal(taunt.key, 'goblin_taunt');
  assert.equal(taunt.baseClip, 'roar');
  assert.equal(taunt.category, 'custom');
  assert.deepEqual(taunt.aliasChain, ['jeer', 'goblin_taunt']);

  // Detached arm chain invalidates the bound custom mapping cleanly.
  const brokenTaunt = creatureVocabulary.resolve({
    key: 'jeer',
    binding: {
      ...mergedBinding,
      joints: { ...biped.joints, arm_R_lower: { parentId: 'torso' } },
    },
  });
  assert.equal(brokenTaunt.ok, false);
  assert.equal(brokenTaunt.reason, 'broken_chain');
  assert.equal(brokenTaunt.fallback, 'roar');
});

test('per-frame ctx.brokenParts merges cleanly with binding.brokenParts without mutating inputs', () => {
  const biped = makeBipedBinding({
    handAction: 'sword',
    equipment: ['bow', 'shield'],
    authorizedSkills: ['bow_projectile', 'shield_guard_parry'],
    brokenParts: [],
  });
  const bird = makeAvianBinding();
  const hammer = makeBipedBinding({ handAction: 'hammer', shield: true });

  // Empty/omitted binding.brokenParts with ctx.brokenParts rejects broken_limb and picks fallback.
  const thrustBroken = creatureVocabulary.resolve({
    key: 'attack_thrust',
    binding: biped,
    context: { brokenParts: ['arm_R'] },
  });
  assert.equal(thrustBroken.ok, false);
  assert.equal(thrustBroken.reason, 'broken_limb');
  assert.equal(thrustBroken.fallback, 'attack');

  const bowBroken = creatureVocabulary.resolve({
    key: 'draw_bow',
    binding: biped,
    context: { timeline: VALID_TIMELINE, brokenParts: ['arm_R'] },
  });
  assert.equal(bowBroken.ok, false);
  assert.equal(bowBroken.reason, 'broken_limb');
  assert.equal(bowBroken.fallback, 'idle');

  const shieldBroken = creatureVocabulary.resolve({
    key: 'guard_shield',
    binding: biped,
    context: { timeline: VALID_TIMELINE, brokenParts: new Set(['arm_L']) },
  });
  assert.equal(shieldBroken.ok, false);
  assert.equal(shieldBroken.reason, 'broken_limb');
  assert.equal(shieldBroken.fallback, 'brace');

  const preenBroken = creatureVocabulary.resolve({
    key: 'preen',
    binding: bird,
    context: { environment: 'perch', brokenParts: ['wing_L'] },
  });
  assert.equal(preenBroken.ok, false);
  assert.equal(preenBroken.reason, 'broken_limb');
  assert.equal(preenBroken.fallback, 'groom');

  // Fallback selection also respects ctx.brokenParts (broken legs skip groom on perch -> idle).
  const preenNoGroom = creatureVocabulary.resolve({
    key: 'preen',
    binding: bird,
    context: { environment: 'perch', brokenParts: ['wing_L', 'leg_L_upper'] },
  });
  assert.equal(preenNoGroom.ok, false);
  assert.equal(preenNoGroom.reason, 'broken_limb');
  assert.equal(preenNoGroom.fallback, 'idle');

  const fanBrokenSet = creatureVocabulary.resolve({
    key: 'fan',
    binding: bird,
    context: { brokenParts: new Set(['wing_L']) },
  });
  assert.equal(fanBrokenSet.ok, false);
  assert.equal(fanBrokenSet.reason, 'broken_limb');
  assert.equal(fanBrokenSet.fallback, 'brace');

  // Optional channels and free-hand selection also honor ctx.brokenParts.
  const offerLeft = creatureVocabulary.resolve({
    key: 'offer',
    binding: biped,
    context: { targetId: 'npc_1', brokenParts: ['arm_R'] },
  });
  assert.equal(offerLeft.ok, true);
  assert.equal(offerLeft.channels.includes('arm_L'), true);
  assert.equal(offerLeft.channels.includes('arm_R'), false);

  const smashNoShieldArm = creatureVocabulary.resolve({
    key: 'attack_smash',
    binding: hammer,
    context: { brokenParts: ['arm_L'] },
  });
  assert.equal(smashNoShieldArm.ok, true);
  assert.equal(smashNoShieldArm.channels.includes('arm_L'), false);
  assert.equal(smashNoShieldArm.omittedChannels.includes('arm_L'), true);

  // Union of binding.brokenParts and ctx.brokenParts across Array and Set combinations.
  const bindingPartsArr = ['arm_R'];
  const ctxPartsSet = new Set(['arm_L']);
  const rightBrokenBinding = Object.freeze({ ...biped, brokenParts: bindingPartsArr });
  const leftBrokenCtx = Object.freeze({ targetId: 'npc_1', timeline: VALID_TIMELINE, brokenParts: ctxPartsSet });

  const offerOneArm = creatureVocabulary.resolve({
    key: 'offer',
    binding: rightBrokenBinding,
    context: { targetId: 'npc_1', brokenParts: [] },
  });
  assert.equal(offerOneArm.ok, true);
  assert.deepEqual(offerOneArm.channels, ['head', 'arm_L', 'torso']);

  const offerBothBroken = creatureVocabulary.resolve({
    key: 'offer',
    binding: rightBrokenBinding,
    context: leftBrokenCtx,
  });
  assert.equal(offerBothBroken.ok, false);
  assert.equal(offerBothBroken.reason, 'broken_limb');
  assert.equal(offerBothBroken.fallback, 'nod');

  const shieldUnion = creatureVocabulary.resolve({
    key: 'guard_shield',
    binding: rightBrokenBinding,
    context: leftBrokenCtx,
  });
  assert.equal(shieldUnion.ok, false);
  assert.equal(shieldUnion.reason, 'broken_limb');
  assert.equal(shieldUnion.fallback, 'brace');

  const setBindingUnion = creatureVocabulary.resolve({
    key: 'offer',
    binding: { ...biped, brokenParts: new Set(['arm_R']) },
    context: { targetId: 'npc_1', brokenParts: ['arm_L'] },
  });
  assert.equal(setBindingUnion.ok, false);
  assert.equal(setBindingUnion.reason, 'broken_limb');
  assert.equal(setBindingUnion.fallback, 'nod');

  // Empty ctx.brokenParts preserves binding.brokenParts.
  const bindingKept = creatureVocabulary.resolve({
    key: 'attack_thrust',
    binding: rightBrokenBinding,
    context: { brokenParts: [] },
  });
  assert.equal(bindingKept.ok, false);
  assert.equal(bindingKept.reason, 'broken_limb');

  // Caller inputs are never mutated.
  assert.deepEqual(bindingPartsArr, ['arm_R']);
  assert.deepEqual([...ctxPartsSet], ['arm_L']);

  // Null-prototype binding and context records work cleanly.
  const nullProtoBinding = Object.assign(Object.create(null), biped, { brokenParts: ['arm_R'] });
  const nullProtoCtx = Object.assign(Object.create(null), { targetId: 'npc_1', brokenParts: ['arm_L'] });
  const nullProtoRes = creatureVocabulary.resolve({ key: 'offer', binding: nullProtoBinding, context: nullProtoCtx });
  assert.equal(nullProtoRes.ok, false);
  assert.equal(nullProtoRes.reason, 'broken_limb');

  // Bound custom mapping with a variant also respects ctx.brokenParts.
  const customBinding = {
    ...biped,
    actions: {
      mappings: {
        lunge_feint: {
          id: 'lunge_feint',
          baseClip: 'attack',
          variant: 'attack_thrust',
        },
      },
    },
  };
  assert.equal(creatureVocabulary.resolve({ key: 'lunge_feint', binding: customBinding }).ok, true);
  const customBroken = creatureVocabulary.resolve({
    key: 'lunge_feint',
    binding: customBinding,
    context: { brokenParts: ['arm_R'] },
  });
  assert.equal(customBroken.ok, false);
  assert.equal(customBroken.reason, 'broken_limb');
  assert.equal(customBroken.fallback, 'attack');

  // Recovery on the next frame once ctx.brokenParts is withdrawn (resolve and listSupported).
  const frame1 = creatureVocabulary.resolve({ key: 'draw_bow', binding: biped, context: { timeline: VALID_TIMELINE } });
  const frame2 = creatureVocabulary.resolve({ key: 'draw_bow', binding: biped, context: { timeline: VALID_TIMELINE, brokenParts: ['arm_R'] } });
  const frame3 = creatureVocabulary.resolve({ key: 'draw_bow', binding: biped, context: { timeline: VALID_TIMELINE } });
  const frame4 = creatureVocabulary.resolve({ key: 'draw_bow', binding: biped, context: { timeline: VALID_TIMELINE, brokenParts: null } });
  assert.equal(frame1.ok, true);
  assert.equal(frame2.ok, false);
  assert.equal(frame2.reason, 'broken_limb');
  assert.equal(frame3.ok, true);
  assert.equal(frame4.ok, true);

  const listBroken = creatureVocabulary.listSupported(biped, { timeline: VALID_TIMELINE, brokenParts: ['arm_R'] });
  assert.equal(listBroken.ok, true);
  assert.equal(listBroken.rejected.some((r) => r.key === 'draw_bow' && r.reason === 'broken_limb'), true);
  assert.equal(listBroken.supported.some((r) => r.key === 'draw_bow'), false);

  const listRecovered = creatureVocabulary.listSupported(biped, { timeline: VALID_TIMELINE });
  assert.equal(listRecovered.ok, true);
  assert.equal(listRecovered.supported.some((r) => r.key === 'draw_bow'), true);
});

test('invalid, getter-backed, and malformed brokenParts inputs fail closed without invoking getters', () => {
  const biped = makeBipedBinding({
    entryId: 'c2_fauna_mountain_brown_bear',
    equipment: ['bow'],
    authorizedSkills: ['bow_projectile'],
  });
  let getterHits = 0;

  // Enumerable and non-enumerable getters on ctx.brokenParts.
  for (const enumerable of [true, false]) {
    const ctxGetter = { timeline: VALID_TIMELINE };
    Object.defineProperty(ctxGetter, 'brokenParts', {
      enumerable,
      get() {
        getterHits += 1;
        return ['arm_R'];
      },
    });
    const res = creatureVocabulary.resolve({ key: 'draw_bow', binding: biped, context: ctxGetter });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'invalid_context');
    assert.equal(res.fallback, null);

    const listed = creatureVocabulary.listSupported(biped, ctxGetter);
    assert.equal(listed.ok, false);
    assert.equal(listed.reason, 'invalid_context');

    const phased = creatureVocabulary.samplePhase('nod', ctxGetter);
    assert.equal(phased.ok, false);
    assert.equal(phased.reason, 'invalid_context');
  }

  // Non-enumerable data property on ctx.brokenParts is rejected.
  const hiddenCtx = { timeline: VALID_TIMELINE };
  Object.defineProperty(hiddenCtx, 'brokenParts', { enumerable: false, value: ['arm_R'] });
  assert.equal(
    creatureVocabulary.resolve({ key: 'draw_bow', binding: biped, context: hiddenCtx }).reason,
    'invalid_context'
  );

  // Getter on binding.brokenParts fails closed without invocation.
  const bindingGetter = { ...biped };
  Object.defineProperty(bindingGetter, 'brokenParts', {
    enumerable: true,
    get() {
      getterHits += 1;
      return ['arm_R'];
    },
  });
  assert.equal(
    creatureVocabulary.resolve({ key: 'draw_bow', binding: bindingGetter, context: { timeline: VALID_TIMELINE } }).reason,
    'invalid_binding'
  );
  assert.equal(creatureVocabulary.listSupported(bindingGetter).reason, 'invalid_binding');
  assert.equal(creatureVocabulary.verifyLegacyWrapper('stand', bindingGetter).reason, 'invalid_binding');

  // Getters on request.context, request.binding, and ctx.then fail closed without invocation.
  const reqCtxGetter = { key: 'draw_bow', binding: biped };
  Object.defineProperty(reqCtxGetter, 'context', {
    enumerable: true,
    get() {
      getterHits += 1;
      return { brokenParts: ['arm_R'] };
    },
  });
  assert.equal(creatureVocabulary.resolve(reqCtxGetter).reason, 'invalid_request');

  const reqBindingGetter = { key: 'draw_bow' };
  Object.defineProperty(reqBindingGetter, 'binding', {
    enumerable: true,
    get() {
      getterHits += 1;
      return biped;
    },
  });
  assert.equal(creatureVocabulary.resolve(reqBindingGetter).reason, 'invalid_request');

  const thenGetterCtx = {};
  Object.defineProperty(thenGetterCtx, 'then', {
    enumerable: true,
    get() {
      getterHits += 1;
      return undefined;
    },
  });
  assert.equal(
    creatureVocabulary.resolve({ key: 'idle', binding: biped, context: thenGetterCtx }).reason,
    'invalid_context'
  );

  // Array element getter, extra property getter, sparse array, and subclass.
  const elemGetterArr = [];
  Object.defineProperty(elemGetterArr, 0, {
    enumerable: true,
    get() {
      getterHits += 1;
      return 'arm_R';
    },
  });
  const extraGetterArr = ['arm_R'];
  Object.defineProperty(extraGetterArr, 'extra', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 1;
    },
  });
  const nonEnumElemArr = [];
  Object.defineProperty(nonEnumElemArr, 0, { enumerable: false, value: 'arm_R' });
  const sparseArr = new Array(1);
  // eslint-disable-next-line no-sparse-arrays
  const holeArr = ['arm_R', ,];
  class SubArray extends Array {}
  const subArr = new SubArray('arm_R');

  // Set with own Symbol.iterator/values getter, forged prototype, and subclass.
  const iterGetterSet = new Set(['arm_R']);
  Object.defineProperty(iterGetterSet, Symbol.iterator, {
    enumerable: false,
    get() {
      getterHits += 1;
      return () => ({ next: () => ({ done: true }) });
    },
  });
  const valuesGetterSet = new Set(['arm_R']);
  Object.defineProperty(valuesGetterSet, 'values', {
    enumerable: true,
    get() {
      getterHits += 1;
      return () => ({ next: () => ({ done: true }) });
    },
  });
  const forgedSet = Object.create(Set.prototype);
  class SubSet extends Set {}
  const subSet = new SubSet(['arm_R']);

  const invalidValues = [
    'arm_R',
    '',
    123,
    true,
    { arm_R: true },
    { then() {} },
    new Map([['arm_R', true]]),
    ['__proto__'],
    ['constructor'],
    ['prototype'],
    [''],
    ['   '],
    [' arm_R '],
    [123],
    [null],
    [undefined],
    new Set(['__proto__']),
    new Set([' arm_R ']),
    new Set([42]),
    elemGetterArr,
    extraGetterArr,
    nonEnumElemArr,
    sparseArr,
    holeArr,
    subArr,
    iterGetterSet,
    valuesGetterSet,
    forgedSet,
    subSet,
  ];

  for (const bad of invalidValues) {
    const ctxRes = creatureVocabulary.resolve({
      key: 'draw_bow',
      binding: biped,
      context: { timeline: VALID_TIMELINE, brokenParts: bad },
    });
    assert.equal(ctxRes.ok, false);
    assert.equal(ctxRes.reason, 'invalid_context');
    assert.equal(ctxRes.fallback, null);

    const bindRes = creatureVocabulary.resolve({
      key: 'draw_bow',
      binding: { ...biped, brokenParts: bad },
      context: { timeline: VALID_TIMELINE },
    });
    assert.equal(bindRes.ok, false);
    assert.equal(bindRes.reason, 'invalid_binding');
    assert.equal(bindRes.fallback, null);
  }

  assert.equal(getterHits, 0, 'no getter may ever be invoked while validating brokenParts');
});
