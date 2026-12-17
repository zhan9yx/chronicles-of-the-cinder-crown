/**
 * @file tests/turn23-binding-defaults.test.js
 * Regression and rejection tests for Turn 23 WP-23G:
 * `BodyBindings` preserves distinct `serpentine` and `floating_ethereal` rig
 * archetypes and matches `CreatureActions.actionDefaults` when `availableActions`
 * is omitted, without borrowing `swim`, `dive`, or `attack_charge` from legacy
 * `serpentine_aquatic` / `slime_elemental`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import * as BodyBindingsMod from '../src/core/creature_motion/BodyBindings.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { actionDefaults, actionsFor } from '../src/core/creature_motion/CreatureActions.js';
import { CreatureMotionDriver } from '../src/core/creature_motion/CreatureMotionDriver.js';
import { familyBindings } from '../src/core/creature_motion/FamilyBindings.js';
import { previewClips, previewTiming } from '../src/dev/MotionPreview.js';

import { ASSET_ENTRY as brookFishEntry } from '../src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_brook_fish.js';
import { ASSET_ENTRY as slimeMireEntry } from '../src/content/packs/fauna/creature_families_core/b6_p2_slime_mire_gel.js';
import { ASSET_ENTRY as iceEliteEntry } from '../src/content/packs/fauna/creature_families_expansion/fam_ice_elemental_elite.js';
import { ASSET_ENTRY as plantBaseEntry } from '../src/content/packs/fauna/creature_families_expansion/fam_man_eating_plant_base.js';

const BASE_NINE = Object.freeze([
  'attack',
  'death',
  'hit_flinch',
  'idle',
  'run',
  'sleep',
  'special',
  'stagger',
  'walk',
]);

const compiledEmpty = compileBodyBindings([]);
const compiledFamily = compileBodyBindings(familyBindings);

function sorted(list) {
  return [...list].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function makeJoint(name, parentId, y = 0, main = false) {
  return {
    name,
    parentId,
    main,
    pivotLocal: { x: 0, y, z: 0 },
    position: { x: 0, y, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
  };
}

function makeDriverHandle(id, joints, extra = {}) {
  const byName = Object.fromEntries(joints.map((j) => [j.name, j]));
  return {
    assetId: id,
    joints: byName,
    animate() {},
    ...extra,
  };
}

function stripAvailableActions(entry) {
  const copy = { ...entry };
  delete copy.availableActions;
  if (copy.motionProfile && typeof copy.motionProfile === 'object') {
    const mp = { ...copy.motionProfile };
    delete mp.availableActions;
    copy.motionProfile = mp;
  }
  return copy;
}

test('BodyBindings keeps zero new named exports', () => {
  assert.deepEqual(Object.keys(BodyBindingsMod).sort(), [
    'compileBodyBindings',
    'inspectWearableDescriptor',
    'sortBodyGaps',
    'validateWearableBuffer',
  ]);
});

test('serpentine and floating_ethereal preserve distinct rigArchetype and omit legacy defaults across all archetype sources', () => {
  const cases = [
    { arch: 'serpentine', via: 'motionProfile', input: { entry: { id: 's_mp', motionProfile: { archetype: 'serpentine' } } } },
    { arch: 'serpentine', via: 'rigCategory', input: { entry: { id: 's_rc', creatureMeta: { rigCategory: 'serpentine' } } } },
    { arch: 'serpentine', via: 'variant', input: { entry: { id: 's_vr' }, variant: { archetype: 'serpentine' } } },
    { arch: 'floating_ethereal', via: 'motionProfile', input: { entry: { id: 'f_mp', motionProfile: { archetype: 'floating_ethereal' } } } },
    { arch: 'floating_ethereal', via: 'rigCategory', input: { entry: { id: 'f_rc', creatureMeta: { rigCategory: 'floating_ethereal' } } } },
    { arch: 'floating_ethereal', via: 'variant', input: { entry: { id: 'f_vr' }, variant: { archetype: 'floating_ethereal' } } },
  ];

  for (const [label, resolver] of [['empty', compiledEmpty], ['family', compiledFamily]]) {
    for (const c of cases) {
      const res = resolver.resolve(c.input);
      assert.notEqual(res.ok, false, `${label}:${c.arch}:${c.via} rejected: ${res.reason}`);
      assert.equal(res.archetype, c.arch, `${label}:${c.arch}:${c.via} locomotor`);
      assert.equal(res.rigArchetype, c.arch, `${label}:${c.arch}:${c.via} rigArchetype`);
      assert.equal(res.capabilities.archetype, c.arch);
      assert.equal(res.capabilities.rigArchetype, c.arch);
      assert.deepEqual(res.actions.standard, BASE_NINE, `${label}:${c.arch}:${c.via} standard`);
      assert.deepEqual(res.actions.available, sorted(actionsFor(c.arch, [])), `${label}:${c.arch}:${c.via} matches actionsFor`);
      for (const forbidden of ['swim', 'dive', 'attack_charge', 'pulse']) {
        assert.equal(res.actions.available.includes(forbidden), false, `${label}:${c.arch}:${c.via} must not borrow ${forbidden}`);
      }
      assert.equal(Object.isFrozen(res.actions), true);
      assert.equal(Object.isFrozen(res.actions.available), true);
      assert.equal(Object.isFrozen(res.capabilities), true);
    }
  }
});

test('serpentine and floating_ethereal match actionsFor tail sweep rule without leaking swim, dive, or attack_charge', () => {
  const segmentedNodes = [
    makeJoint('root', null, 0),
    makeJoint('segment_0', 'root', 0.1, true),
    makeJoint('segment_1', 'segment_0', 0.2),
  ];
  const spineNodes = [
    makeJoint('root', null, 0),
    makeJoint('spine_0', 'root', 0.1, true),
    makeJoint('spine_1', 'spine_0', 0.2),
  ];
  const plantNodes = [
    makeJoint('root', null, 0),
    makeJoint('pelvis', 'root', 0.05, true),
    makeJoint('torso', 'pelvis', 0.15),
    makeJoint('head', 'torso', 0.25),
    makeJoint('vine_L', 'torso', 0.15),
    makeJoint('vine_R', 'torso', 0.15),
  ];
  const floatingNodes = [
    makeJoint('root', null, 0),
    makeJoint('core', 'root', 0.2, true),
    makeJoint('shard_L', 'core', 0.2),
    makeJoint('shard_R', 'core', 0.2),
  ];

  for (const [arch, nodes, expectTail] of [
    ['serpentine', segmentedNodes, true],
    ['serpentine', spineNodes, true],
    ['serpentine', plantNodes, false],
    ['floating_ethereal', floatingNodes, false],
  ]) {
    const res = compiledFamily.resolve({
      entry: { id: `nodes_${arch}_${expectTail ? 'tail' : 'plain'}`, motionProfile: { archetype: arch } },
      nodes,
    });
    assert.equal(res.rigArchetype, arch);
    assert.deepEqual(res.actions.available, sorted(actionsFor(arch, nodes)));
    assert.equal(res.actions.available.includes('attack_tail_sweep'), expectTail);
    assert.equal(res.actions.available.includes('swim'), false);
    assert.equal(res.actions.available.includes('dive'), false);
    assert.equal(res.actions.available.includes('attack_charge'), false);
  }
});

test('legacy serpentine_aquatic, aquatic, slime_elemental, wagon, and other archetypes stay intact', () => {
  const matrix = [
    ['serpentine_aquatic', 'aquatic', 'serpentine_aquatic', ['swim', 'dive', 'attack_charge']],
    ['aquatic', 'aquatic', 'serpentine_aquatic', ['swim', 'dive', 'attack_charge']],
    ['slime_elemental', 'floating_ethereal', 'slime_elemental', ['attack_charge']],
    ['quadruped', 'quadruped', 'quadruped', [...actionDefaults('quadruped')]],
    ['biped', 'biped', 'biped', [...actionDefaults('biped')]],
    ['winged_drake', 'avian_winged', 'winged_drake', [...actionDefaults('winged_drake')]],
    ['avian', 'avian_winged', 'avian', [...actionDefaults('avian')]],
    ['avian_winged', 'avian_winged', 'avian', [...actionDefaults('avian')]],
    ['arachnid', 'crustacean_arachnid', 'arachnid', [...actionDefaults('arachnid')]],
    ['crustacean_arachnid', 'crustacean_arachnid', 'arachnid', [...actionDefaults('arachnid')]],
    ['colossal_boss', 'colossal_boss', 'biped', [...actionDefaults('biped')]],
  ];

  for (const [inputArch, expectedLoco, expectedRig, expectedExtras] of matrix) {
    const res = compiledEmpty.resolve({
      entry: { id: `legacy_${inputArch}`, motionProfile: { archetype: inputArch } },
    });
    assert.equal(res.archetype, expectedLoco, `${inputArch} locomotor`);
    assert.equal(res.rigArchetype, expectedRig, `${inputArch} rigArchetype`);
    assert.deepEqual(res.actions.standard, sorted(new Set([...BASE_NINE, ...expectedExtras])), `${inputArch} defaults`);
  }

  const slime = compiledFamily.resolve({
    entry: { id: 'legacy_slime_rc', creatureMeta: { rigCategory: 'slime_elemental' } },
  });
  assert.equal(slime.rigArchetype, 'slime_elemental');
  assert.equal(slime.actions.available.includes('attack_charge'), true);
  assert.equal(slime.actions.available.includes('swim'), false);
  assert.equal(slime.actions.available.includes('dive'), false);

  const wagon = compiledEmpty.resolve({
    entry: { id: 'legacy_wagon', creatureMeta: { rigCategory: 'wagon' } },
  });
  assert.equal(wagon.rigArchetype, 'wagon');
  assert.deepEqual(wagon.actions.standard, []);
  assert.deepEqual(wagon.actions.available, []);
});

test('explicit legal availableActions, empty declarations, and matched shared/exclusive actions are preserved', () => {
  const serpExplicit = compiledFamily.resolve({
    entry: {
      id: 'serp_swimmer',
      motionProfile: { archetype: 'serpentine' },
      availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'swim', 'dive'],
    },
  });
  assert.equal(serpExplicit.rigArchetype, 'serpentine');
  assert.deepEqual(serpExplicit.actions.available, ['attack', 'dive', 'idle', 'run', 'special', 'swim', 'walk']);
  assert.equal(serpExplicit.actions.available.includes('attack_charge'), false);

  const floatExplicit = compiledFamily.resolve({
    entry: {
      id: 'float_charger',
      motionProfile: { archetype: 'floating_ethereal' },
      availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'attack_charge'],
    },
  });
  assert.equal(floatExplicit.rigArchetype, 'floating_ethereal');
  assert.deepEqual(floatExplicit.actions.available, ['attack', 'attack_charge', 'idle', 'run', 'special', 'walk']);

  const emptyExplicit = compiledEmpty.resolve({
    entry: {
      id: 'float_none',
      motionProfile: { archetype: 'floating_ethereal' },
      availableActions: [],
    },
  });
  assert.deepEqual(emptyExplicit.actions.available, []);

  const custom = compileBodyBindings([
    {
      id: 'float_custom_grant',
      entryId: 'float_shared_target',
      sharedActions: ['attack_charge'],
      actions: [
        {
          id: 'frost_surge',
          baseClip: 'special',
          requiredJoints: ['core'],
        },
      ],
    },
  ]);
  const granted = custom.resolve({
    entry: { id: 'float_shared_target', motionProfile: { archetype: 'floating_ethereal' } },
    nodes: [makeJoint('root', null, 0), makeJoint('core', 'root', 0.2, true)],
  });
  assert.deepEqual(granted.actions.shared, ['attack_charge']);
  assert.deepEqual(granted.actions.exclusive, ['frost_surge']);
  assert.equal(granted.actions.available.includes('attack_charge'), true);
  assert.equal(granted.actions.available.includes('frost_surge'), true);
});

test('rejects invalid actions, unknown/dangerous archetypes, and cross-matching serpentine with serpentine_aquatic', () => {
  const badActions = compiledEmpty.resolve({
    entry: {
      id: 'bad_action_entry',
      motionProfile: { archetype: 'serpentine' },
      availableActions: ['idle', 'idle', ' swim ', 'not_real', '__proto__', 'constructor', 'pulse'],
    },
  });
  assert.deepEqual(badActions.actions.available, ['idle']);
  assert.ok(badActions.gaps.some((g) => g.reason === 'duplicate_action' && g.target === 'idle'));
  assert.ok(badActions.gaps.some((g) => g.reason === 'unknown_action' && g.target === 'not_real'));
  assert.ok(badActions.gaps.some((g) => g.reason === 'unknown_action' && g.target === '__proto__'));
  assert.ok(badActions.gaps.some((g) => g.reason === 'unknown_action' && g.target === 'constructor'));
  assert.ok(badActions.gaps.some((g) => g.reason === 'unknown_action' && g.target === 'pulse'));

  for (const badArch of ['__proto__', 'constructor', 'toString', 'bogus_rig', '']) {
    const res = compiledEmpty.resolve({
      entry: { id: 'bad_arch_entry', motionProfile: { archetype: badArch } },
    });
    assert.equal(res.archetype, null, `badArch=${badArch}`);
    assert.equal(res.rigArchetype, null, `badArch=${badArch}`);
    assert.deepEqual(res.actions.available, [], `badArch=${badArch}`);
    assert.ok(res.gaps.some((g) => g.reason === 'unsupported_archetype'), `badArch=${badArch} gap`);
  }

  const scoped = compileBodyBindings([
    { id: 'aquatic_only', archetype: 'serpentine_aquatic', sharedActions: ['swim'] },
    { id: 'serp_only', archetype: 'serpentine', sharedActions: ['roar'] },
  ]);
  const landSerp = scoped.resolve({
    entry: { id: 'land_serp', motionProfile: { archetype: 'serpentine' } },
  });
  assert.equal(landSerp.actions.available.includes('swim'), false);
  assert.equal(landSerp.actions.available.includes('roar'), true);

  const waterSerp = scoped.resolve({
    entry: { id: 'water_serp', motionProfile: { archetype: 'serpentine_aquatic' } },
  });
  assert.equal(waterSerp.actions.available.includes('swim'), true);
  assert.equal(waterSerp.actions.available.includes('roar'), false);

  const badVariant = compiledEmpty.resolve({
    entry: { id: 'float_hearing', motionProfile: { archetype: 'floating_ethereal', hearing: 'deer' } },
    nodes: [makeJoint('root', null, 0), makeJoint('core', 'root', 0.2, true)],
  });
  const gap = badVariant.gaps.find((g) => g.target === 'alert' && g.reason === 'unsupported_archetype');
  assert.ok(gap);
  assert.ok(gap.detail.includes('floating_ethereal'), `expected floating_ethereal in detail, got: ${gap.detail}`);
});

test('real catalog entries, CreatureMotionDriver, and MotionPreview honor corrected defaults without spoofing pulse', (t) => {
  const plantDefault = compiledFamily.resolve({ entry: stripAvailableActions(plantBaseEntry) });
  assert.equal(plantDefault.rigArchetype, 'serpentine');
  assert.deepEqual(plantDefault.actions.available, BASE_NINE);
  assert.equal(plantDefault.actions.available.includes('swim'), false);
  assert.equal(plantDefault.actions.available.includes('dive'), false);
  assert.equal(plantDefault.actions.available.includes('attack_charge'), false);

  const iceDefault = compiledFamily.resolve({ entry: stripAvailableActions(iceEliteEntry) });
  assert.equal(iceDefault.rigArchetype, 'floating_ethereal');
  assert.deepEqual(iceDefault.actions.available, BASE_NINE);
  assert.equal(iceDefault.actions.available.includes('attack_charge'), false);

  const iceDeclared = compiledFamily.resolve({ entry: iceEliteEntry });
  assert.equal(iceDeclared.rigArchetype, 'floating_ethereal');
  assert.equal(iceDeclared.actions.available.includes('attack_charge'), true);

  const fishDefault = compiledFamily.resolve({ entry: stripAvailableActions(brookFishEntry) });
  assert.equal(fishDefault.rigArchetype, 'serpentine_aquatic');
  assert.equal(fishDefault.actions.available.includes('swim'), true);
  assert.equal(fishDefault.actions.available.includes('dive'), true);
  assert.equal(fishDefault.actions.available.includes('attack_charge'), true);

  const slimeDefault = compiledFamily.resolve({ entry: stripAvailableActions(slimeMireEntry) });
  assert.equal(slimeDefault.rigArchetype, 'slime_elemental');
  assert.equal(slimeDefault.actions.available.includes('attack_charge'), true);
  assert.equal(slimeDefault.actions.available.includes('swim'), false);

  // CreatureMotionDriver inherits rigArchetype and clean defaults when handle omits archetype/availableActions.
  const floatHandle = makeDriverHandle('wisp_drv', [
    makeJoint('root', null, 0),
    makeJoint('core', 'root', 0.25, true),
    makeJoint('shard_L', 'core', 0.25),
  ]);
  const floatDriver = new CreatureMotionDriver(floatHandle, { archetype: 'floating_ethereal' }, 'wisp_1');
  t.after(() => floatDriver.dispose());
  floatDriver.setBodyBinding(iceDefault);
  assert.equal(floatDriver.capabilities.rigArchetype, 'floating_ethereal');
  assert.equal(floatDriver.capabilities.availableActions.includes('attack_charge'), false);

  const serpHandle = makeDriverHandle('vine_drv', [
    makeJoint('root', null, 0),
    makeJoint('torso', 'root', 0.2, true),
    makeJoint('head', 'torso', 0.35),
  ]);
  const serpDriver = new CreatureMotionDriver(serpHandle, { archetype: 'serpentine' }, 'vine_1');
  t.after(() => serpDriver.dispose());
  serpDriver.setBodyBinding(plantDefault);
  assert.equal(serpDriver.capabilities.rigArchetype, 'serpentine');
  assert.equal(serpDriver.capabilities.availableActions.includes('swim'), false);
  assert.equal(serpDriver.capabilities.availableActions.includes('dive'), false);
  assert.equal(serpDriver.capabilities.availableActions.includes('attack_charge'), false);

  // MotionPreview does not treat a floating_ethereal binding as slime_elemental for the legacy pulse slot.
  const spoofHandle = makeDriverHandle(
    'wisp_preview',
    [makeJoint('root', null, 0), makeJoint('core', 'root', 0.25, true), makeJoint('shard_L', 'core', 0.25)],
    { special: 'pulse', clips: ['idle', 'walk', 'run', 'attack', 'pulse'] },
  );
  const floatPulse = previewTiming(spoofHandle, 'pulse', 0.2, null, { bodyBinding: iceDefault });
  assert.equal(floatPulse.ok, false);
  const floatChoices = previewClips(spoofHandle, { bodyBinding: iceDefault });
  const floatClipKeys = [...floatChoices.primary, ...floatChoices.extra].map((c) => c.key);
  assert.equal(floatClipKeys.includes('attack_charge'), false);

  const serpChoices = previewClips(serpHandle, { bodyBinding: plantDefault });
  const serpClipKeys = [...serpChoices.primary, ...serpChoices.extra].map((c) => c.key);
  assert.equal(serpClipKeys.includes('swim'), false);
  assert.equal(serpClipKeys.includes('dive'), false);
  assert.equal(serpClipKeys.includes('attack_charge'), false);

  const slimePreviewHandle = makeDriverHandle(
    'slime_preview',
    [makeJoint('root', null, 0), makeJoint('torso', 'root', 0.15, true)],
    { special: 'pulse', clips: ['idle', 'walk', 'run', 'attack', 'pulse'] },
  );
  const slimePulse = previewTiming(slimePreviewHandle, 'pulse', 0.2, null, { bodyBinding: slimeDefault });
  assert.notEqual(slimePulse.ok, false);
});
