import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { rig } from '../src/core/VoxelV3RigKernel.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { activityMatrix } from '../src/ai/ecology/families/ActivityMatrix.js';
import { familyLook } from '../src/ai/ecology/FamilyProfile.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { SpecialMaterialChannels } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { locomotors } from '../src/core/creature_motion/CreatureMotionDNA.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import { FamilyVisuals } from '../src/core/creature_motion/FamilyVisuals.js';
import * as BodyBindingsMod from '../src/core/creature_motion/BodyBindings.js';
import * as FamilyBindingsMod from '../src/core/creature_motion/FamilyBindings.js';
import * as MotionVariantsMod from '../src/core/creature_motion/MotionVariants.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { familyBindings } from '../src/core/creature_motion/FamilyBindings.js';
import {
  applyHandAction,
  motionVariants,
  resolveMotionClip,
  sampleEquipmentPose,
  variantNames,
} from '../src/core/creature_motion/MotionVariants.js';
import { ASSET_ENTRY as GOBLIN_BASE_ENTRY } from '../src/content/packs/fauna/creature_families_core/fam_goblin_base.js';
import { ASSET_ENTRY as BOARFOLK_BASE_ENTRY } from '../src/content/packs/fauna/creature_families_expansion/fam_boarfolk_base.js';

const { Group } = await import('three');

const CORE_FIVE = Object.freeze(['idle', 'walk', 'run', 'attack', 'special']);
const TIMELINE_ENTER = Object.freeze({ startMs: 1000, activeAtMs: 1400, recoverAtMs: 1700, endMs: 2000, elapsedMs: 200 });
const TIMELINE_HOLD = Object.freeze({ startMs: 1000, activeAtMs: 1400, recoverAtMs: 1700, endMs: 2000, elapsedMs: 420 });
const TIMELINE_RELEASE = Object.freeze({ startMs: 1000, activeAtMs: 1400, recoverAtMs: 1700, endMs: 2000, elapsedMs: 650 });
const TIMELINE_EXIT = Object.freeze({ startMs: 1000, activeAtMs: 1400, recoverAtMs: 1700, endMs: 2000, elapsedMs: 850 });
const TIMELINE_START = Object.freeze({ startMs: 1000, activeAtMs: 1400, recoverAtMs: 1700, endMs: 2000, elapsedMs: 0 });
const TIMELINE_END = Object.freeze({ startMs: 1000, activeAtMs: 1400, recoverAtMs: 1700, endMs: 2000, elapsedMs: 1000 });

const cube = (g, ax, ay, az) => {
  const x = Math.max(0, Math.min(g.dimX - 1, ax));
  const y = Math.max(0, Math.min(g.dimY - 1, ay));
  const z = Math.max(0, Math.min(g.dimZ - 1, az));
  g.box(x, y, z, x, y, z, 0x7c5a38);
};

function makeRecorder(binding) {
  const writes = [];
  const byName = new Map();
  const joints = binding?.skeleton?.joints ?? [];
  return {
    writes,
    byName,
    add(jointIndex, rx, ry, rz, weight) {
      const name = joints[jointIndex]?.name ?? `#${jointIndex}`;
      const row = { jointIndex, name, rx, ry, rz, weight };
      writes.push(row);
      byName.set(name, row);
    },
    clear() {
      writes.length = 0;
      byName.clear();
    },
  };
}

function makeBipedNodes({ withLeftArm = true, withRightArm = true, withJaw = true, detachR = false, detachL = false } = {}) {
  const nodes = [
    { name: 'root', parentId: null },
    { name: 'pelvis', parentId: 'root', pivotLocal: { x: 0, y: 0.8, z: 0 } },
    { name: 'torso', parentId: 'pelvis', pivotLocal: { x: 0, y: 0.3, z: 0 } },
    { name: 'neck_0', parentId: 'torso', pivotLocal: { x: 0, y: 0.35, z: 0 } },
    { name: 'head', parentId: 'neck_0', pivotLocal: { x: 0, y: 0.15, z: 0 } },
    { name: 'leg_L_upper', parentId: 'pelvis', pivotLocal: { x: -0.1, y: -0.05, z: 0 } },
    { name: 'leg_L_lower', parentId: 'leg_L_upper', pivotLocal: { x: 0, y: -0.35, z: 0 } },
    { name: 'leg_R_upper', parentId: 'pelvis', pivotLocal: { x: 0.1, y: -0.05, z: 0 } },
    { name: 'leg_R_lower', parentId: 'leg_R_upper', pivotLocal: { x: 0, y: -0.35, z: 0 } },
  ];
  if (withJaw) nodes.push({ name: 'jaw', parentId: 'head', pivotLocal: { x: 0, y: -0.04, z: 0.08 } });
  if (withLeftArm) {
    nodes.push({ name: 'arm_L_upper', parentId: 'torso', pivotLocal: { x: -0.25, y: 0.25, z: 0 } });
    nodes.push({ name: 'arm_L_lower', parentId: detachL ? 'torso' : 'arm_L_upper', pivotLocal: { x: 0, y: -0.25, z: 0 } });
  }
  if (withRightArm) {
    nodes.push({ name: 'arm_R_upper', parentId: 'torso', pivotLocal: { x: 0.25, y: 0.25, z: 0 } });
    nodes.push({ name: 'arm_R_lower', parentId: detachR ? 'torso' : 'arm_R_upper', pivotLocal: { x: 0, y: -0.25, z: 0 } });
  }
  return nodes;
}

function makeQuadrupedNodes({ withEars = true, withHorns = false, withWings = false, withBogusArms = false } = {}) {
  const nodes = [
    { name: 'root', parentId: null },
    { name: 'torso', parentId: 'root', pivotLocal: { x: 0, y: 0.7, z: 0 } },
    { name: 'neck_0', parentId: 'torso', pivotLocal: { x: 0, y: 0.2, z: 0.35 } },
    { name: 'head', parentId: 'neck_0', pivotLocal: { x: 0, y: 0.25, z: 0.15 } },
    { name: 'jaw', parentId: 'head', pivotLocal: { x: 0, y: -0.04, z: 0.12 } },
    { name: 'leg_FL_upper', parentId: 'torso', pivotLocal: { x: -0.15, y: -0.1, z: 0.25 } },
    { name: 'leg_FL_lower', parentId: 'leg_FL_upper', pivotLocal: { x: 0, y: -0.3, z: 0 } },
    { name: 'leg_FR_upper', parentId: 'torso', pivotLocal: { x: 0.15, y: -0.1, z: 0.25 } },
    { name: 'leg_FR_lower', parentId: 'leg_FR_upper', pivotLocal: { x: 0, y: -0.3, z: 0 } },
    { name: 'leg_BL_upper', parentId: 'torso', pivotLocal: { x: -0.15, y: -0.1, z: -0.25 } },
    { name: 'leg_BL_lower', parentId: 'leg_BL_upper', pivotLocal: { x: 0, y: -0.3, z: 0 } },
    { name: 'leg_BR_upper', parentId: 'torso', pivotLocal: { x: 0.15, y: -0.1, z: -0.25 } },
    { name: 'leg_BR_lower', parentId: 'leg_BR_upper', pivotLocal: { x: 0, y: -0.3, z: 0 } },
  ];
  if (withEars) {
    nodes.push({ name: 'ear_L', parentId: 'head', pivotLocal: { x: -0.08, y: 0.1, z: -0.02 } });
    nodes.push({ name: 'ear_R', parentId: 'head', pivotLocal: { x: 0.08, y: 0.1, z: -0.02 } });
  }
  if (withHorns) {
    nodes.push({ name: 'horn_L', parentId: 'head', pivotLocal: { x: -0.06, y: 0.14, z: 0.02 } });
    nodes.push({ name: 'horn_R', parentId: 'head', pivotLocal: { x: 0.06, y: 0.14, z: 0.02 } });
  }
  if (withWings) {
    for (const side of ['L', 'R']) {
      const sx = side === 'L' ? -1 : 1;
      nodes.push({ name: `wing_${side}_shoulder`, parentId: 'torso', pivotLocal: { x: sx * 0.2, y: 0.2, z: 0.1 } });
      nodes.push({ name: `wing_${side}_inner`, parentId: `wing_${side}_shoulder`, pivotLocal: { x: sx * 0.3, y: 0, z: 0 } });
      nodes.push({ name: `wing_${side}_wrist`, parentId: `wing_${side}_inner`, pivotLocal: { x: sx * 0.3, y: 0, z: 0 } });
      nodes.push({ name: `wing_${side}_tip`, parentId: `wing_${side}_wrist`, pivotLocal: { x: sx * 0.3, y: 0, z: 0 } });
    }
  }
  if (withBogusArms) {
    nodes.push({ name: 'arm_R_upper', parentId: 'torso', pivotLocal: { x: 0.2, y: 0.1, z: 0.1 } });
    nodes.push({ name: 'arm_R_lower', parentId: 'arm_R_upper', pivotLocal: { x: 0, y: -0.2, z: 0 } });
  }
  return nodes;
}

function makeBipedEntry(familyId, { id = `test_${familyId}`, sockets, motionProfile = {}, availableActions } = {}) {
  const defaultSockets = [
    { socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: { x: 0, y: -0.2, z: 0.05 }, inheritScale: false },
    { socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: { x: 0, y: -0.2, z: 0.05 }, inheritScale: false },
  ];
  return {
    id,
    creatureFamily: familyId ? { version: 1, id: familyId, ranks: ['common'], forms: ['base'] } : undefined,
    motionProfile: { archetype: 'biped', ...motionProfile },
    availableActions: availableActions ?? [...CORE_FIVE, 'hit_flinch', 'stagger', 'sleep', 'death'],
    creatureMeta: { sockets: sockets ?? defaultSockets, loftVerified: true },
    createInstance() { return { id }; },
    buildVisual() { return { dispose() {} }; },
  };
}

function buildRigHandle(id, { withEars = true, withEmptyLeaf = false, limits } = {}) {
  const r = rig(id, 0.02, 'biped', {
    motionProfile: { archetype: 'biped' },
    availableActions: [...CORE_FIVE, 'hit_flinch', 'stagger', 'sleep', 'death'],
  }, limits ? { limits } : {});
  r.bone('root', null, [0, 0, 0]);
  r.bone('pelvis', 'root', [0, 8, 0], [3, 2, 2], [1, 1, 1], cube);
  r.bone('torso', 'pelvis', [0, 11, 0], [3, 4, 2], [1, 0, 1], cube);
  r.bone('head', 'torso', [0, 16, 0], [2, 2, 2], [1, 0, 1], cube);
  r.bone('jaw', 'head', [0, 15, 2], [2, 1, 2], [1, 0, 0], cube);
  if (withEars) {
    r.bone('ear_L', 'head', [-2, 17, 0], [1, 2, 1], [0, 0, 0], cube);
    r.bone('ear_R', 'head', [2, 17, 0], [1, 2, 1], [0, 0, 0], cube);
  }
  r.bone('arm_L_upper', 'torso', [-3, 14, 0], [1, 3, 1], [0, 2, 0], cube);
  r.bone('arm_L_lower', 'arm_L_upper', [-3, 11, 0], [1, 3, 1], [0, 2, 0], cube);
  r.bone('arm_R_upper', 'torso', [3, 14, 0], [1, 3, 1], [0, 2, 0], cube);
  r.bone('arm_R_lower', 'arm_R_upper', [3, 11, 0], [1, 3, 1], [0, 2, 0], cube);
  r.bone('leg_L_upper', 'pelvis', [-1, 7, 0], [1, 4, 1], [0, 3, 0], cube);
  r.bone('leg_L_lower', 'leg_L_upper', [-1, 3, 0], [1, 3, 1], [0, 2, 0], cube);
  r.bone('leg_R_upper', 'pelvis', [1, 7, 0], [1, 4, 1], [0, 3, 0], cube);
  r.bone('leg_R_lower', 'leg_R_upper', [1, 3, 0], [1, 3, 1], [0, 2, 0], cube);
  if (withEmptyLeaf) r.bone('phantom_leaf', 'head', [0, 19, 0]);
  return r.complete();
}

test('familyBindings export budget, purity, 8 archetypes, 49 families, and matrix/catalog parity', () => {
  assert.deepEqual(Object.keys(FamilyBindingsMod).sort(), ['familyBindings']);
  assert.deepEqual(Object.keys(BodyBindingsMod).sort(), [
    'compileBodyBindings',
    'inspectWearableDescriptor',
    'sortBodyGaps',
    'validateWearableBuffer',
  ]);
  assert.deepEqual(Object.keys(MotionVariantsMod).sort(), [
    'applyCoffer',
    'applyHandAction',
    'applyHearing',
    'hearingPose',
    'motionVariants',
    'resolveMotionClip',
    'sampleEquipmentPose',
    'variantNames',
  ]);
  assert.deepEqual(Object.keys(variantNames).sort(), [
    'alert',
    'attack_cast',
    'attack_cleave',
    'attack_smash',
    'attack_sweep',
    'attack_thrust',
  ]);

  // FamilyBindings is pure data with zero imports; MotionVariants has zero imports (no cycle with CreatureVocabulary).
  const fbSrc = fs.readFileSync(new URL('../src/core/creature_motion/FamilyBindings.js', import.meta.url), 'utf8');
  const mvSrc = fs.readFileSync(new URL('../src/core/creature_motion/MotionVariants.js', import.meta.url), 'utf8');
  assert.equal(/^\s*import\s/m.test(fbSrc), false, 'FamilyBindings must have zero imports');
  assert.equal(/^\s*import\s/m.test(mvSrc), false, 'MotionVariants must remain cycle-free with zero imports');

  assert.ok(Array.isArray(familyBindings));
  assert.ok(Object.isFrozen(familyBindings));
  assert.equal(familyBindings.length, 57, 'expected 8 archetype baselines + 49 family definitions');

  // Deeply frozen and compiles cleanly regardless of declaration order.
  const c1 = compileBodyBindings(familyBindings);
  const c2 = compileBodyBindings([...familyBindings].reverse());
  const sampleGoblin = makeBipedEntry('goblin');
  const gNodes = makeBipedNodes();
  assert.deepEqual(
    c1.resolve({ entry: sampleGoblin, variant: { familyId: 'goblin' }, nodes: gNodes }),
    c2.resolve({ entry: sampleGoblin, variant: { familyId: 'goblin' }, nodes: gNodes })
  );

  const archDefs = familyBindings.filter((d) => d.id.startsWith('arch_'));
  assert.deepEqual(archDefs.map((d) => d.archetype).sort(), Object.keys(locomotors).sort());

  const famDefs = familyBindings.filter((d) => d.id.startsWith('fam_'));
  const matrixIds = Object.keys(activityMatrix).sort();
  assert.equal(matrixIds.length, 49);
  assert.deepEqual(famDefs.map((d) => d.familyId).sort(), matrixIds);

  const byFam = new Map(famDefs.map((d) => [d.familyId, d]));
  const expectedBow = new Set();
  const expectedShield = new Set();
  const expectedHorn = new Set();
  for (const fid of matrixIds) {
    const row = activityMatrix[fid];
    const def = byFam.get(fid);
    assert.equal(def.archetype, row.archetype, `${fid} archetype mismatch vs ActivityMatrix`);
    if (def.anchorAliases) {
      assert.notEqual(def.anchorAliases.saddle, 'seat', `${fid} must not alias saddle -> seat`);
    }
    if (def.archetype !== 'biped') {
      assert.equal(def.capabilities?.handAction, undefined);
      assert.equal(def.equipmentSlots?.main_hand, undefined);
      assert.equal(def.equipmentSlots?.off_hand, undefined);
      assert.equal(def.equipmentSlots?.bow, undefined);
      assert.equal(def.equipmentSlots?.shield, undefined);
    }
    for (const bucket of ['social', 'routines', 'reactions']) {
      for (const item of row[bucket] ?? []) {
        if (item.primitive === 'draw_bow') expectedBow.add(fid);
        if (item.primitive === 'guard_shield') expectedShield.add(fid);
        if (item.primitive === 'horn') expectedHorn.add(fid);
      }
    }
  }
  assert.deepEqual(famDefs.filter((d) => d.equipmentSlots?.bow).map((d) => d.familyId).sort(), [...expectedBow].sort());
  assert.deepEqual(famDefs.filter((d) => d.equipmentSlots?.shield).map((d) => d.familyId).sort(), [...expectedShield].sort());
  assert.deepEqual(famDefs.filter((d) => d.equipmentSlots?.horn).map((d) => d.familyId).sort(), [...expectedHorn].sort());
  assert.equal(expectedBow.size, 9);
  assert.equal(expectedShield.size, 9);
  assert.equal(expectedHorn.size, 10);

  // Every legacy 30-family weaponClass in FamilyCatalog is preserved in FamilyBindings.
  for (const [cardId, spec] of Object.entries(families.byCard)) {
    const def = byFam.get(cardId);
    assert.ok(def, `missing family definition for ${cardId}`);
    for (const cls of spec.weaponClasses) {
      assert.ok(def.capabilities.weaponClasses.includes(cls), `${cardId} missing weaponClass ${cls}`);
    }
  }

  // Dragonkin never declares wing chains.
  assert.equal(byFam.get('dragonkin').chains?.wings, undefined);
});

test('compileBodyBindings strictly rejects pseudo-mappings, bilateral duplicates, side mismatches, bad overrides, and vocabulary shadowing', () => {
  assert.throws(() => compileBodyBindings([{ id: 'c', chains: { magic: ['head'] } }]), /unknown semantic chain/);
  assert.throws(() => compileBodyBindings([{ id: 'c', chains: { head: [] } }]), /non-empty/);
  assert.throws(() => compileBodyBindings([{ id: 'c', chains: { head: ['root'] } }]), /root/);
  assert.throws(() => compileBodyBindings([{ id: 'c', chains: { ears: ['ear_L'] } }]), /at least 2/);
  assert.throws(() => compileBodyBindings([{ id: 'c', chains: { head: ['head', 'head'] } }]), /duplicate bone/);
  assert.throws(
    () => compileBodyBindings([{ id: 'c', chains: { arm_L: ['arm_shared'], arm_R: ['arm_shared'] } }]),
    /duplicate bilateral bone/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'c', chains: { ear_L: ['ear_shared'], ear_R: ['ear_shared'] } }]),
    /duplicate bilateral bone/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'c', chains: { wing_L: ['w0'], wing_R: ['w0'] } }]),
    /duplicate bilateral bone/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'c', chains: { arm_L: ['arm_R_upper', 'arm_R_lower'] } }]),
    /side mismatch/
  );
  assert.throws(() => compileBodyBindings([{ id: 'c', chains: { ear_R: ['ear_L'] } }]), /side mismatch/);

  // Forbidden anchor pseudo-mappings and self-aliases.
  assert.throws(() => compileBodyBindings([{ id: 'a', anchorAliases: { saddle: 'seat' } }]), /pseudo-mapping/);
  assert.throws(() => compileBodyBindings([{ id: 'a', anchorAliases: { mount: 'seat' } }]), /pseudo-mapping/);
  assert.throws(() => compileBodyBindings([{ id: 'a', anchorAliases: { muzzle: 'muzzle' } }]), /itself/);
  assert.throws(() => compileBodyBindings([{ id: 'a', anchorAliases: { tip: 'nowhere' } }]), /unknown canonical/);

  // Axes validation.
  assert.throws(() => compileBodyBindings([{ id: 'x', axes: { forward: [0, 0, 2], up: [0, 1, 0] } }]), /unit length/);
  assert.throws(() => compileBodyBindings([{ id: 'x', axes: { forward: [0, 1, 0], up: [0, 1, 0] } }]), /orthogonal/);
  assert.throws(
    () => compileBodyBindings([{ id: 'x', axes: { forward: [0, 0, 1], up: [0, 1, 0], right: [-1, 0, 0] } }]),
    /right-handed/
  );

  // Limits and jointLimits compile validation.
  assert.throws(() => compileBodyBindings([{ id: 'l', limits: { head: {} } }]), /at least one/);
  assert.throws(() => compileBodyBindings([{ id: 'l', limits: { head: { rx: [0.2, 0.5] } } }]), /min <= 0 <= max/);
  assert.throws(() => compileBodyBindings([{ id: 'l', limits: { head: { rx: [-0.2, NaN] } } }]), /min <= 0 <= max/);
  assert.throws(() => compileBodyBindings([{ id: 'l', jointLimits: { head: { bend: 5 } } }]), /PI\/2/);
  assert.throws(() => compileBodyBindings([{ id: 'l', limits: { head: { extra: 1 } } }]), /unknown field/);

  // Unknown overrides and untested cross-archetype overrides.
  assert.throws(() => compileBodyBindings([{ id: 'o', overrides: { mystery: true } }]), /unknown override/);
  assert.throws(() => compileBodyBindings([{ id: 'o', overrides: { archetype: 'biped' } }]), /untested cross-archetype/);
  assert.throws(
    () => compileBodyBindings([{ id: 'o', overrides: { archetype: { from: 'quadruped', to: 'biped', verified: false, testRef: 't' } } }]),
    /untested cross-archetype/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'o', archetype: 'quadruped', capabilities: { handAction: 'sword' } }]),
    /untested cross-archetype/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'o', archetype: 'quadruped', capabilities: { shield: true } }]),
    /untested cross-archetype/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'o', archetype: 'quadruped', equipmentSlots: { main_hand: { sockets: ['hand.R'] } } }]),
    /untested cross-archetype/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'o', archetype: 'quadruped', actions: [{ id: 'horn_poke', baseClip: 'attack', variant: 'attack_thrust' }] }]),
    /untested cross-archetype/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'o', archetype: 'biped', capabilities: { hearing: 'deer' } }]),
    /untested cross-archetype/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'o', archetype: 'biped', actions: [{ id: 'ear_perk', baseClip: 'idle', variant: 'alert', hearing: 'deer' }] }]),
    /untested cross-archetype/
  );

  // Shadowing canonical vocabulary keys (conditional, variant, primitive) or aliases.
  for (const reserved of ['draw_bow', 'guard_shield', 'trot', 'alert', 'listen']) {
    assert.throws(
      () => compileBodyBindings([{ id: 's', actions: [{ id: reserved, baseClip: 'idle' }] }]),
      /shadow/
    );
    assert.throws(
      () => compileBodyBindings([{ id: 's', actions: [{ id: 'my_custom_act', baseClip: 'idle', aliases: [reserved] }] }]),
      /invalid alias/
    );
  }

  // Equipment slot schema rejections.
  assert.throws(() => compileBodyBindings([{ id: 'e', equipmentSlots: { bad_slot: { sockets: ['a'] } } }]), /unknown equipment slot/);
  assert.throws(() => compileBodyBindings([{ id: 'e', equipmentSlots: { main_hand: { sockets: ['root'] } } }]), /invalid socket/);
  assert.throws(
    () =>
      compileBodyBindings([
        {
          id: 'e',
          archetype: 'biped',
          equipmentSlots: {
            main_hand: { sockets: ['shared_hand'] },
            off_hand: { sockets: ['shared_hand'] },
          },
        },
      ]),
    /cannot share a single socket/
  );
  assert.throws(() => compileBodyBindings([{ id: 'e', lodRequirements: { lod0: ['magic'] } }]), /unknown lod feature/);
});

test('runtime rejects empty bones, bilateral ref duplicates, broken/cyclic chains, pseudo-sockets, and bilateral socket collisions', (t) => {
  const compiled = compileBodyBindings(familyBindings);

  // Invalid runtime fields return frozen { ok: false, reason }.
  const baseEntry = makeBipedEntry('goblin');
  assert.equal(compiled.resolve({ entry: baseEntry, lodLevel: 3 }).reason, 'invalid_lod_level');
  assert.equal(compiled.resolve({ entry: baseEntry, implementations: 42 }).reason, 'invalid_implementations');
  assert.equal(compiled.resolve({ entry: baseEntry, equipment: 'bow' }).reason, 'invalid_equipment');
  assert.equal(compiled.resolve({ entry: baseEntry, occupiedHands: JSON.parse('{"__proto__":true}') }).reason, 'dangerous_property');
  assert.equal(compiled.resolve({ entry: baseEntry, legacyWrappers: [] }).reason, 'invalid_legacy_wrappers');

  // Empty bone (synthetic and raw unsculpted rig leaf) is rejected; bindMotion clone after dispose is NOT falsely flagged.
  const emptyJawNodes = makeBipedNodes().map((n) => (n.name === 'jaw' ? { ...n, empty: true } : n));
  const emptyRes = compiled.resolve({ entry: baseEntry, variant: { familyId: 'goblin' }, nodes: emptyJawNodes });
  assert.ok(emptyRes.gaps.some((g) => g.target === 'jaw' && g.reason === 'empty_bone'));
  assert.equal(emptyRes.lod.jaw.present, false);
  assert.equal(emptyRes.lod.jaw.reason, 'empty_bone');

  const h = buildRigHandle('test_leaf', { withEmptyLeaf: true });
  t.after(() => h.dispose());
  const rawRes = compiled.resolve({ entry: baseEntry, variant: { familyId: 'goblin' }, nodes: h.joints });
  assert.ok(rawRes.skeleton.emptyBones.includes('phantom_leaf'));
  assert.equal(rawRes.skeleton.emptyBones.includes('arm_R_lower'), false);

  const cloneDriver = h.bindMotion(new Group(), { archetype: 'biped' }, 'clone/1');
  h.dispose();
  const cloneRes = compiled.resolve({ entry: baseEntry, variant: { familyId: 'goblin' }, nodes: cloneDriver.handle.joints });
  assert.equal(cloneRes.skeleton.emptyBones.length, 0);
  assert.equal(cloneRes.capabilities.hasArmR, true);

  // Same object reference reused for ear_L and ear_R is rejected.
  const sharedEar = { parentId: 'head' };
  const quadMap = {
    root: { parentId: null },
    torso: { parentId: 'root' },
    head: { parentId: 'torso' },
    ear_L: sharedEar,
    ear_R: sharedEar,
  };
  assert.equal(motionVariants(quadMap, 'quadruped', { hearing: 'deer' }, {}).hearing, undefined);
  const deerEntry = {
    id: 'test_deer',
    creatureFamily: { version: 1, id: 'deer' },
    motionProfile: { archetype: 'quadruped', hearing: 'deer' },
    availableActions: [...CORE_FIVE],
    createInstance() {},
    buildVisual() { return { dispose() {} }; },
  };
  const sharedEarRes = compiled.resolve({ entry: deerEntry, variant: { familyId: 'deer' }, nodes: quadMap });
  assert.equal(sharedEarRes.actions.variants.hearing, undefined);
  assert.equal(sharedEarRes.independentEars, false);
  assert.ok(sharedEarRes.gaps.some((g) => g.reason === 'duplicate_bilateral_bone'));

  // Cross-definition bilateral overlap and synthetic side mismatch.
  const crossDup = compileBodyBindings([
    { id: 'd_left', familyId: 'goblin', chains: { arm_L: ['shared_bone'] } },
    { id: 'd_right', familyId: 'goblin', chains: { arm_R: ['shared_bone'] } },
  ]);
  const crossNodes = [...makeBipedNodes(), { name: 'shared_bone', parentId: 'torso' }];
  const crossRes = crossDup.resolve({ entry: baseEntry, variant: { familyId: 'goblin' }, nodes: crossNodes });
  assert.ok(crossRes.skeleton.duplicateBilateral.includes('arm_L'));
  assert.ok(crossRes.skeleton.duplicateBilateral.includes('arm_R'));
  assert.equal(crossRes.actions.variants.arms, false);

  const sideBad = compileBodyBindings([{ id: 's_bad', familyId: 'goblin', chains: { arm_L: ['custom_limb'] } }]);
  const sideNodes = [...makeBipedNodes(), { name: 'custom_limb', parentId: 'torso', side: 1 }];
  const sideRes = sideBad.resolve({ entry: baseEntry, variant: { familyId: 'goblin' }, nodes: sideNodes });
  assert.ok(sideRes.gaps.some((g) => g.target === 'arm_L' && g.reason === 'side_mismatch'));

  // Broken parent chain and cyclic parent chain.
  const brokenRes = compiled.resolve({ entry: baseEntry, variant: { familyId: 'goblin' }, nodes: makeBipedNodes({ detachR: true }) });
  assert.ok(brokenRes.skeleton.brokenChains.includes('arm_R'));
  assert.equal(brokenRes.equipmentSlots.slots.main_hand.bound, false);
  assert.equal(brokenRes.equipmentSlots.slots.main_hand.reason, 'broken_chain');

  const cyclicNodes = [
    { name: 'root', parentId: null },
    { name: 'a', parentId: 'b' },
    { name: 'b', parentId: 'a' },
  ];
  const cycRes = compiled.resolve({ entry: baseEntry, nodes: cyclicNodes });
  assert.ok(cycRes.gaps.some((g) => g.reason === 'parent_cycle'));

  // Pseudo-sockets (root, torso, wing_R_lower) rejected and removed from sockets list.
  const pseudoBiped = makeBipedEntry('goblin', {
    sockets: [
      { socketId: 'hand_r', parentBoneId: 'torso', position: { x: 0, y: 0, z: 0 } },
      { socketId: 'hand.L', parentBoneId: 'root', position: { x: 0, y: 0, z: 0 } },
    ],
  });
  const pseudoRes = compiled.resolve({ entry: pseudoBiped, variant: { familyId: 'goblin' }, nodes: makeBipedNodes() });
  assert.equal(pseudoRes.equipmentSlots.slots.main_hand.bound, false);
  assert.equal(pseudoRes.equipmentSlots.slots.main_hand.reason, 'pseudo_socket_parent');
  assert.equal(pseudoRes.equipmentSlots.slots.off_hand.bound, false);
  assert.equal(pseudoRes.equipmentSlots.slots.off_hand.reason, 'pseudo_socket_parent');
  assert.equal(pseudoRes.sockets.includes('hand_r'), false);
  assert.equal(pseudoRes.sockets.includes('hand.L'), false);
  assert.ok(pseudoRes.gaps.some((g) => g.reason === 'pseudo_socket_parent'));

  // Harpy wing socket flagged as pseudo-socket, never bound as handheld.
  const harpyEntry = {
    id: 'test_harpy',
    creatureFamily: { version: 1, id: 'harpy' },
    motionProfile: { archetype: 'avian_winged' },
    availableActions: [...CORE_FIVE],
    creatureMeta: { sockets: [{ socketId: 'hand.R', parentBoneId: 'wing_R_lower', position: { x: 0, y: 0, z: 0 } }] },
    createInstance() {},
    buildVisual() { return { dispose() {} }; },
  };
  const harpyNodes = [
    { name: 'root', parentId: null },
    { name: 'torso', parentId: 'root' },
    { name: 'neck_0', parentId: 'torso' },
    { name: 'head', parentId: 'neck_0' },
    { name: 'wing_R_upper', parentId: 'torso' },
    { name: 'wing_R_lower', parentId: 'wing_R_upper' },
    { name: 'wing_L_upper', parentId: 'torso' },
    { name: 'wing_L_lower', parentId: 'wing_L_upper' },
  ];
  const harpyRes = compiled.resolve({ entry: harpyEntry, variant: { familyId: 'harpy' }, nodes: harpyNodes });
  assert.equal(harpyRes.equipmentSlots, null);
  assert.ok(harpyRes.gaps.some((g) => g.target === 'hand.R' && g.reason === 'pseudo_socket_parent'));

  // Bilateral socket duplication (hand.R and hand.L sharing the same socket or same parent bone).
  const dupSockEntry = compileBodyBindings([
    {
      id: 'dup_sock_def',
      familyId: 'goblin',
      archetype: 'biped',
      equipmentSlots: {
        main_hand: { sockets: ['grip.R', 'shared_grip'], side: 'R' },
        off_hand: { sockets: ['grip.L', 'shared_grip'], side: 'L' },
      },
    },
  ]);
  const dupSockRes = dupSockEntry.resolve({
    entry: makeBipedEntry('goblin', {
      sockets: [{ socketId: 'shared_grip', parentBoneId: 'arm_R_lower', position: { x: 0, y: 0, z: 0 } }],
    }),
    variant: { familyId: 'goblin' },
    nodes: makeBipedNodes(),
  });
  assert.equal(dupSockRes.equipmentSlots.slots.main_hand.bound, false);
  assert.equal(dupSockRes.equipmentSlots.slots.main_hand.reason, 'duplicate_bilateral_socket');
  assert.equal(dupSockRes.equipmentSlots.slots.off_hand.bound, false);
  assert.equal(dupSockRes.equipmentSlots.slots.off_hand.reason, 'duplicate_bilateral_socket');
  assert.equal(dupSockRes.sockets.includes('shared_grip'), false);
});

test('limits and legacy jointLimits compatibility emits diagnostics and never silently relaxes conflicts', () => {
  const compiled = compileBodyBindings(familyBindings);
  const entry = makeBipedEntry('goblin');
  const nodes = makeBipedNodes();

  // Legacy jointLimits alone is adopted with legacy_joint_limits_alias diagnostic.
  const compat = compiled.resolve({
    entry: { ...entry, motionProfile: { archetype: 'biped', jointLimits: { head: { rx: [-0.2, 0.2] }, ghost_bone: { rx: [-0.1, 0.1] } } } },
    variant: { familyId: 'goblin' },
    nodes,
  });
  assert.deepEqual(compat.skeleton.limits.head.rx, [-0.2, 0.2]);
  assert.equal(compat.joints.head.limitSource, 'jointLimits_compat');
  assert.ok(compat.gaps.some((g) => g.target === 'head' && g.reason === 'legacy_joint_limits_alias'));
  assert.ok(compat.skeleton.jointLimitsCompat.some((c) => c.joint === 'ghost_bone' && c.status === 'missing_bone'));

  // Wider jointLimits never relaxes tighter canonical limits.
  const wider = compiled.resolve({
    entry,
    variant: { familyId: 'goblin' },
    nodes,
    limits: { head: { rx: [-0.2, 0.2] } },
    jointLimits: { head: { rx: [-0.8, 0.8] } },
  });
  assert.deepEqual(wider.skeleton.limits.head.rx, [-0.2, 0.2]);
  assert.equal(wider.joints.head.limitSource, 'clamped_conflict');
  assert.ok(wider.gaps.some((g) => g.target === 'head' && g.reason === 'conflicting_joint_limits'));

  // Tighter jointLimits intersects without relaxing either bound.
  const tighter = compiled.resolve({
    entry,
    variant: { familyId: 'goblin' },
    nodes,
    limits: { head: { rx: [-0.5, 0.5] } },
    jointLimits: { head: { rx: [-0.15, 0.25] } },
  });
  assert.deepEqual(tighter.skeleton.limits.head.rx, [-0.15, 0.25]);
  assert.ok(tighter.gaps.some((g) => g.target === 'head' && g.reason === 'conflicting_joint_limits'));

  // Invalid jointLimits is rejected cleanly without throwing.
  const bad = compiled.resolve({
    entry,
    variant: { familyId: 'goblin' },
    nodes,
    jointLimits: { head: { rx: [0.5, 1.0] } },
  });
  assert.ok(bad.gaps.some((g) => g.target === 'head' && g.reason === 'invalid_joint_limit'));
});

test('per-LOD verification, dragonkin horns vs wings, griffin wing degradation, and horned quadruped exclusion', () => {
  const compiled = compileBodyBindings([
    ...familyBindings,
    {
      id: 'strict_lod_boarfolk',
      familyId: 'boarfolk',
      archetype: 'biped',
      priority: 20,
      lodRequirements: { lod0: ['ears', 'jaw', 'hand_L', 'hand_R'], lod1: ['jaw', 'hand_R'] },
    },
    {
      id: 'sneaky_deer_thrust',
      familyId: 'deer',
      priority: 20,
      actions: [{ id: 'antler_jab', baseClip: 'attack', variant: 'attack_thrust' }],
    },
  ]);

  // LOD0 has ears + jaw + both hands; LOD1 drops ears + hand.L.
  const lod0Nodes = [
    ...makeBipedNodes(),
    { name: 'ear_L', parentId: 'head' },
    { name: 'ear_R', parentId: 'head' },
  ];
  const bfEntry = makeBipedEntry('boarfolk');
  const r0 = compiled.resolve({ entry: bfEntry, variant: { familyId: 'boarfolk' }, nodes: lod0Nodes, lodStep: 1 });
  assert.equal(r0.lod.lodLevel, 0);
  assert.equal(r0.lod.ears.independent, true);
  assert.equal(r0.lod.handPoints.left.present, true);
  assert.equal(r0.lod.handPoints.right.present, true);
  assert.equal(r0.gaps.some((g) => g.scope === 'lod'), false);

  const lod1Entry = makeBipedEntry('boarfolk', {
    sockets: [{ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: { x: 0, y: -0.2, z: 0 } }],
  });
  const r1 = compiled.resolve({ entry: lod1Entry, variant: { familyId: 'boarfolk' }, nodes: makeBipedNodes(), lodStep: 2 });
  assert.equal(r1.lod.lodLevel, 1);
  assert.equal(r1.lod.ears.independent, false);
  assert.equal(r1.lod.handPoints.left.present, false);
  assert.equal(r1.lod.handPoints.right.present, true);
  assert.equal(r1.gaps.some((g) => g.scope === 'lod'), false);

  const r0Missing = compiled.resolve({ entry: lod1Entry, variant: { familyId: 'boarfolk' }, nodes: makeBipedNodes({ withJaw: false }), lodStep: 1 });
  const lodTargets = r0Missing.gaps.filter((g) => g.reason === 'missing_lod_capability').map((g) => g.target).sort();
  assert.deepEqual(lodTargets, ['ears', 'hand_L', 'jaw']);

  // Dragonkin with horns does NOT gain wings.
  const dkNodes = [...makeBipedNodes(), { name: 'horn_L', parentId: 'head' }, { name: 'horn_R', parentId: 'head' }];
  const dk = compiled.resolve({ entry: makeBipedEntry('dragonkin'), variant: { familyId: 'dragonkin' }, nodes: dkNodes });
  assert.equal(dk.lod.wings.independent, false);
  assert.equal(dk.chains.wings, undefined);

  // Griffin base (with wings) vs elite (without wings).
  const griffinEntry = {
    id: 'test_griffin',
    creatureFamily: { version: 1, id: 'griffin' },
    motionProfile: { archetype: 'quadruped' },
    availableActions: [...CORE_FIVE],
    createInstance() {},
    buildVisual() { return { dispose() {} }; },
  };
  const gBase = compiled.resolve({ entry: griffinEntry, variant: { familyId: 'griffin' }, nodes: makeQuadrupedNodes({ withWings: true }) });
  const gElite = compiled.resolve({ entry: griffinEntry, variant: { familyId: 'griffin' }, nodes: makeQuadrupedNodes({ withWings: false }) });
  assert.equal(gBase.lod.wings.independent, true);
  assert.equal(gBase.lod.wings.leftCount, 4);
  assert.equal(gElite.lod.wings.independent, false);
  assert.equal(gElite.lod.wings.reason, 'missing_independent_wings');

  // Horned quadruped never receives held-hand variants, even with bogus handAction & arm bones.
  const hornedDeerEntry = {
    id: 'test_horned_deer',
    creatureFamily: { version: 1, id: 'deer' },
    motionProfile: { archetype: 'quadruped', handAction: 'sword', shield: true },
    availableActions: [...CORE_FIVE],
    creatureMeta: { sockets: [{ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: { x: 0, y: 0, z: 0 } }] },
    createInstance() {},
    buildVisual() { return { dispose() {} }; },
  };
  const hornedNodes = makeQuadrupedNodes({ withEars: true, withHorns: true, withBogusArms: true });
  const hornedRes = compiled.resolve({
    entry: hornedDeerEntry,
    variant: { familyId: 'deer' },
    nodes: hornedNodes,
    equipment: ['bow', 'shield', 'sword'],
    authorizedSkills: ['bow_projectile', 'shield_guard_parry'],
  });
  assert.equal(hornedRes.actions.variants.arms, false);
  assert.equal(hornedRes.actions.variants.handAction, undefined);
  assert.equal(hornedRes.actions.variants.shield, false);
  assert.equal(hornedRes.actions.variants.hearing, 'deer');
  assert.equal(hornedRes.actions.exclusive.includes('antler_jab'), false);
  assert.ok(hornedRes.gaps.some((g) => g.target === 'antler_jab' && g.reason === 'untested_cross_archetype_override'));

  const out = makeRecorder(hornedRes);
  for (const key of ['draw_bow', 'guard_shield', 'attack_thrust', 'attack_sweep', 'attack_cleave', 'attack_smash', 'attack_cast']) {
    const res = sampleEquipmentPose(
      { key, binding: hornedRes, basePose: null, phase: 'enter', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_ENTER },
      out
    );
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'incompatible_archetype');
  }
  assert.equal(out.writes.length, 0);
});

test('archer draws bow with both arms, drops bow to stop, shield bearer blocks with left arm only, and family weapon classes gate access', () => {
  const compiled = compileBodyBindings(familyBindings);
  const goblinEntry = makeBipedEntry('goblin', {
    id: GOBLIN_BASE_ENTRY.id,
    sockets: GOBLIN_BASE_ENTRY.creatureMeta.sockets,
  });
  const archer = compiled.resolve({
    entry: goblinEntry,
    variant: { familyId: 'goblin' },
    nodes: makeBipedNodes(),
    equipment: ['bow'],
    authorizedSkills: ['bow_projectile'],
  });

  // Real grip.R / grip.L sockets bridge directly to CreatureVocabulary.
  assert.equal(archer.equipmentSlots.slots.bow.bound, true);
  assert.ok(archer.sockets.includes('hand_r'));
  assert.ok(archer.sockets.includes('bow'));
  const vocabOk = creatureVocabulary.resolve({
    key: 'draw_bow',
    baseClip: 'walk',
    binding: archer,
    context: { timeline: TIMELINE_ENTER, occupiedHands: { L: 'bow', R: 'bow' } },
  });
  assert.equal(vocabOk.ok, true);
  assert.equal(vocabOk.baseClip, 'walk');

  // Boarfolk hand.R / hand.L sockets from real expansion descriptor also bridge cleanly.
  const boarfolk = compiled.resolve({
    entry: makeBipedEntry('boarfolk', {
      id: BOARFOLK_BASE_ENTRY.id,
      sockets: BOARFOLK_BASE_ENTRY.creatureMeta.sockets,
    }),
    variant: { familyId: 'boarfolk' },
    nodes: makeBipedNodes(),
    equipment: ['bow'],
    authorizedSkills: ['bow_projectile'],
  });
  assert.equal(boarfolk.equipmentSlots.slots.bow.bound, true);
  assert.equal(creatureVocabulary.resolve({ key: 'draw_bow', binding: boarfolk, context: { timeline: TIMELINE_ENTER } }).ok, true);

  // Sample bow draw across start / enter / hold / release / exit / end.
  const out = makeRecorder(archer);
  const tlCopy = { ...TIMELINE_HOLD };
  const sEnter = sampleEquipmentPose(
    { key: 'draw_bow', binding: archer, basePose: null, phase: 'enter', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_ENTER },
    out
  );
  assert.equal(sEnter.ok, true);
  assert.deepEqual([...sEnter.usedChains].sort(), ['arm_L', 'arm_R', 'head', 'torso']);
  assert.equal(sEnter.written, 6);
  const enterL = { ...out.byName.get('arm_L_upper') };
  const enterR = { ...out.byName.get('arm_R_upper') };
  assert.ok(Math.abs(enterL.rx) > 0.5, 'left bow arm should raise');
  assert.ok(Math.abs(out.byName.get('arm_R_lower').rx) > 0.3, 'right draw forearm should flex back');
  assert.notDeepEqual([enterL.rx, enterL.ry, enterL.rz], [enterR.rx, enterR.ry, enterR.rz], 'bow draw must be asymmetric');
  // Never touches legs, pelvis, or root.
  for (const row of out.writes) {
    assert.equal(/^(leg_|pelvis|root)/.test(row.name), false);
    assert.ok(Number.isFinite(row.rx) && Number.isFinite(row.ry) && Number.isFinite(row.rz));
    const lim = archer.joints[row.name].limits;
    assert.ok(row.rx >= lim.rx[0] - 1e-9 && row.rx <= lim.rx[1] + 1e-9);
    assert.ok(row.ry >= lim.ry[0] - 1e-9 && row.ry <= lim.ry[1] + 1e-9);
    assert.ok(row.rz >= lim.rz[0] - 1e-9 && row.rz <= lim.rz[1] + 1e-9);
  }

  out.clear();
  const sHold = sampleEquipmentPose(
    { key: 'draw_bow', binding: archer, basePose: null, phase: 'hold', u: 0.1, weight: 1, mask: null, timeline: TIMELINE_HOLD },
    out
  );
  assert.equal(sHold.ok, true);
  assert.deepEqual(TIMELINE_HOLD, tlCopy, 'timeline must remain unmutated');
  const holdR = out.byName.get('arm_R_lower').rx;

  out.clear();
  const sRel = sampleEquipmentPose(
    { key: 'draw_bow', binding: archer, basePose: null, phase: 'hold', u: 0.8, weight: 1, mask: null, timeline: TIMELINE_RELEASE },
    out
  );
  assert.equal(sRel.ok, true);
  assert.notEqual(out.byName.get('arm_R_lower').rx, holdR, 'release must differ from full draw');

  out.clear();
  sampleEquipmentPose(
    { key: 'draw_bow', binding: archer, basePose: null, phase: 'enter', u: 0, weight: 1, mask: null, timeline: TIMELINE_START },
    out
  );
  for (const row of out.writes) {
    assert.equal(row.rx, 0);
    assert.equal(row.ry, 0);
    assert.equal(row.rz, 0);
  }

  out.clear();
  const sExit = sampleEquipmentPose(
    { key: 'draw_bow', binding: archer, basePose: null, phase: 'exit', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_EXIT },
    out
  );
  assert.equal(sExit.ok, true);
  assert.equal(sExit.phase, 'exit');

  out.clear();
  const sEnd = sampleEquipmentPose(
    { key: 'draw_bow', binding: archer, basePose: null, phase: 'exit', u: 1, weight: 1, mask: null, timeline: TIMELINE_END },
    out
  );
  assert.equal(sEnd.ok, true);
  assert.equal(sEnd.done, true);
  assert.equal(sEnd.written, 0);
  assert.equal(out.writes.length, 0);

  // Target aim steering shifts yaw/pitch deterministically within limits.
  out.clear();
  sampleEquipmentPose(
    { key: 'draw_bow', binding: archer, basePose: null, phase: 'enter', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_ENTER, targetLocal: [2, 0.5, 4] },
    out
  );
  assert.ok(out.byName.get('arm_L_upper').ry > enterL.ry);
  out.clear();
  assert.equal(
    sampleEquipmentPose(
      { key: 'draw_bow', binding: archer, basePose: null, phase: 'enter', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_ENTER, targetLocal: [NaN, 0, 1] },
      out
    ).reason,
    'invalid_target'
  );
  assert.equal(out.writes.length, 0);

  // Dropping bow, broken limb, unauthorized skill, occupied hand, and missing/invalid/cancelled timeline immediately reject with 0 writes.
  const rejectCases = [
    [{ equipment: [] }, 'missing_equipment', 'idle'],
    [{ brokenParts: ['arm_r'] }, 'broken_limb', 'idle'],
    [{ brokenParts: ['arm_l'] }, 'broken_limb', 'idle'],
    [{ authorizedSkills: [] }, 'unauthorized_skill', 'idle'],
    [{ occupiedHands: ['L'] }, 'hand_occupied', 'idle'],
    [{ timeline: null }, 'missing_timeline', 'idle'],
    [{ timeline: { startMs: 10, activeAtMs: 5, recoverAtMs: 6, endMs: 8, elapsedMs: 0 } }, 'invalid_timeline', 'idle'],
    [{ timeline: { ...TIMELINE_ENTER, cancelled: true } }, 'timeline_cancelled', 'idle'],
  ];
  for (const [patch, reason, fb] of rejectCases) {
    out.clear();
    const res = sampleEquipmentPose(
      { key: 'draw_bow', binding: archer, basePose: null, phase: 'enter', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_ENTER, ...patch },
      out
    );
    assert.equal(res.ok, false, `expected reject ${reason}`);
    assert.equal(res.reason, reason);
    assert.equal(res.fallback, fb);
    assert.equal(res.written, 0);
    assert.equal(out.writes.length, 0);
  }

  // Shield bearer blocks with left arm only; right arm stays untouched even if broken.
  const tank = compiled.resolve({
    entry: goblinEntry,
    variant: { familyId: 'goblin' },
    nodes: makeBipedNodes(),
    equipment: ['shield'],
    authorizedSkills: ['shield_guard_parry'],
  });
  out.clear();
  const guard = sampleEquipmentPose(
    { key: 'guard_shield', binding: tank, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_HOLD },
    out
  );
  assert.equal(guard.ok, true);
  assert.deepEqual([...guard.usedChannels].sort(), ['arm_L', 'head', 'torso']);
  assert.equal(out.byName.has('arm_R_upper'), false);
  assert.equal(out.byName.has('arm_R_lower'), false);
  assert.ok(out.byName.get('arm_L_upper').rx < -0.5);

  // guard_parry alias skill also accepted; broken arm_r still allowed; broken arm_l rejected with fallback brace.
  out.clear();
  assert.equal(
    sampleEquipmentPose(
      { key: 'guard_shield', binding: tank, authorizedSkills: ['guard_parry'], brokenParts: ['arm_r'], basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_HOLD },
      out
    ).ok,
    true
  );
  out.clear();
  const brokenShield = sampleEquipmentPose(
    { key: 'guard_shield', binding: tank, brokenParts: ['arm_l'], basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_HOLD },
    out
  );
  assert.equal(brokenShield.reason, 'broken_limb');
  assert.equal(brokenShield.fallback, 'brace');
  assert.equal(out.writes.length, 0);

  // Missing shield rejects; pseudo-socket rejects.
  out.clear();
  assert.equal(
    sampleEquipmentPose(
      { key: 'guard_shield', binding: tank, equipment: [], basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_HOLD },
      out
    ).reason,
    'missing_equipment'
  );
  assert.equal(out.writes.length, 0);

  // Family weapon-class gates: kobold bow-only (no shield), vampire shield-only (no bow), zombie neither.
  const kobold = compiled.resolve({
    entry: makeBipedEntry('kobold'),
    variant: { familyId: 'kobold' },
    nodes: makeBipedNodes(),
    equipment: ['bow', 'shield'],
    authorizedSkills: ['bow_projectile', 'shield_guard_parry'],
  });
  out.clear();
  assert.equal(sampleEquipmentPose({ key: 'draw_bow', binding: kobold, basePose: null, phase: 'enter', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_ENTER }, out).ok, true);
  assert.equal(sampleEquipmentPose({ key: 'guard_shield', binding: kobold, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_HOLD }, out).reason, 'disallowed_equipment');

  const vampire = compiled.resolve({
    entry: makeBipedEntry('vampire'),
    variant: { familyId: 'vampire' },
    nodes: makeBipedNodes(),
    equipment: ['bow', 'shield'],
    authorizedSkills: ['bow_projectile', 'shield_guard_parry'],
  });
  assert.equal(sampleEquipmentPose({ key: 'guard_shield', binding: vampire, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_HOLD }, out).ok, true);
  assert.equal(sampleEquipmentPose({ key: 'draw_bow', binding: vampire, basePose: null, phase: 'enter', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_ENTER }, out).reason, 'disallowed_equipment');

  const zombie = compiled.resolve({
    entry: makeBipedEntry('zombie'),
    variant: { familyId: 'zombie' },
    nodes: makeBipedNodes(),
    equipment: ['bow', 'shield'],
    authorizedSkills: ['bow_projectile', 'shield_guard_parry'],
  });
  assert.equal(sampleEquipmentPose({ key: 'draw_bow', binding: zombie, basePose: null, phase: 'enter', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_ENTER }, out).reason, 'disallowed_equipment');
  assert.equal(sampleEquipmentPose({ key: 'guard_shield', binding: zombie, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_HOLD }, out).reason, 'disallowed_equipment');

  // Mask, weight=0, and malformed inputs.
  out.clear();
  const masked = sampleEquipmentPose(
    { key: 'draw_bow', binding: archer, basePose: null, phase: 'enter', u: 0.5, weight: 0.5, mask: { arm_L: 1, arm_R: 0.5 }, timeline: TIMELINE_ENTER },
    out
  );
  assert.equal(masked.ok, true);
  assert.deepEqual([...masked.usedChannels].sort(), ['arm_L', 'arm_R']);
  assert.equal(out.byName.get('arm_L_upper').weight, 0.5);
  assert.equal(out.byName.get('arm_R_upper').weight, 0.25);

  out.clear();
  const zeroW = sampleEquipmentPose(
    { key: 'draw_bow', binding: archer, basePose: null, phase: 'enter', u: 0.5, weight: 0, mask: null, timeline: TIMELINE_ENTER },
    out
  );
  assert.equal(zeroW.ok, true);
  assert.equal(zeroW.written, 0);

  out.clear();
  assert.equal(sampleEquipmentPose({ key: 'draw_bow', binding: archer, basePose: null, phase: 'bad', u: 0.5, weight: 1, mask: null, timeline: TIMELINE_ENTER }, out).reason, 'invalid_phase');
  assert.equal(sampleEquipmentPose({ key: 'draw_bow', binding: archer, basePose: null, phase: 'enter', u: 2, weight: 1, mask: null, timeline: TIMELINE_ENTER }, out).reason, 'invalid_phase');
  assert.equal(sampleEquipmentPose({ key: 'draw_bow', binding: archer, basePose: null, phase: 'enter', u: 0.5, weight: 1.5, mask: null, timeline: TIMELINE_ENTER }, out).reason, 'invalid_weight');
  assert.equal(sampleEquipmentPose({ key: 'draw_bow', binding: archer, basePose: null, phase: 'enter', u: 0.5, weight: 1, mask: { arm_L: NaN }, timeline: TIMELINE_ENTER }, out).reason, 'invalid_mask');
  assert.equal(sampleEquipmentPose({ key: 'idle', binding: archer, basePose: null, phase: 'enter', u: 0.5, weight: 1, mask: null }, out).reason, 'unsupported_equipment_key');
  assert.equal(sampleEquipmentPose(null, out).reason, 'invalid_input');
  assert.equal(sampleEquipmentPose({ key: 'draw_bow' }, null).reason, 'invalid_out');
  assert.equal(out.writes.length, 0);
});

test('all 6 MotionVariants stay compatible, sampleEquipmentPose matches applyHandAction, and FamilyVisuals accepts familyBindings directly', (t) => {
  const compiled = compileBodyBindings(familyBindings);
  const curves = new Set();
  for (const [handAction, keys] of [
    ['sword', ['attack_sweep', 'attack_thrust', 'attack_cleave']],
    ['spear', ['attack_thrust']],
    ['hammer', ['attack_smash']],
    ['staff', ['attack_cast', 'attack_sweep']],
  ]) {
    const fighter = compiled.resolve({
      entry: makeBipedEntry('goblin', { motionProfile: { handAction, shield: handAction === 'sword' } }),
      variant: { familyId: 'goblin' },
      nodes: makeBipedNodes(),
    });
    assert.deepEqual([...fighter.actions.variants.clips].sort(), [...keys].sort());
    for (const key of keys) {
      const out = makeRecorder(fighter);
      const res = sampleEquipmentPose(
        { key, binding: fighter, basePose: null, phase: 'enter', u: 0.6, weight: 1, mask: null },
        out
      );
      assert.equal(res.ok, true);
      const rUpper = out.byName.get('arm_R_upper');
      const rLower = out.byName.get('arm_R_lower');
      assert.ok(rUpper && rLower);
      curves.add(`${rUpper.rx.toFixed(4)},${rLower.rx.toFixed(4)},${rUpper.ry.toFixed(4)}`);

      // Matches applyHandAction identically for load = ease(0.6), force = 0.
      const load = 0.6 * 0.6 * (3 - 2 * 0.6);
      const refUpper = { role: 'arm', side: 1, lower: false, joint: { rotation: { x: 0, y: 0, z: 0 } } };
      applyHandAction(refUpper, { key, load, force: 0 }, handAction === 'sword');
      assert.ok(Math.abs(rUpper.rx - refUpper.joint.rotation.x) < 1e-12);
      assert.ok(Math.abs(rUpper.ry - refUpper.joint.rotation.y) < 1e-12);
      assert.ok(Math.abs(rUpper.rz - refUpper.joint.rotation.z) < 1e-12);
      if (handAction === 'sword') {
        assert.ok(out.byName.has('arm_L_upper'), 'sword+shield should brace arm_L');
      } else {
        assert.equal(out.byName.has('arm_L_upper'), false);
      }
    }
    // Incompatible variant rejected.
    const badKey = handAction === 'hammer' ? 'attack_thrust' : 'attack_smash';
    const out = makeRecorder(fighter);
    assert.equal(
      sampleEquipmentPose({ key: badKey, binding: fighter, basePose: null, phase: 'enter', u: 0.5, weight: 1, mask: null }, out).reason,
      'incompatible_hand_action'
    );
    assert.equal(out.writes.length, 0);
  }
  assert.ok(curves.size >= 5, 'all 5 hand-attack variants must produce distinct deltas');

  // 6th variant (alert) stays compatible via resolveMotionClip + BodyBindings.
  const earedDeer = compiled.resolve({
    entry: {
      id: 'test_deer_alert',
      creatureFamily: { version: 1, id: 'deer' },
      motionProfile: { archetype: 'quadruped' },
      availableActions: [...CORE_FIVE],
      createInstance() {},
      buildVisual() { return { dispose() {} }; },
    },
    variant: { familyId: 'deer' },
    nodes: makeQuadrupedNodes({ withEars: true }),
  });
  assert.equal(earedDeer.actions.variants.hearing, 'deer');
  assert.equal(resolveMotionClip('idle', earedDeer.actions.variants, { activity: 'listen' }), 'alert');
  assert.equal(resolveMotionClip('attack', { arms: true, handAction: 'sword', clips: ['attack_cleave'] }, { skillId: 'sword_heavy_cleave' }), 'attack_cleave');

  // FamilyVisuals compiles familyBindings directly, and explicit injection overrides it.
  const goblinSpec = families.camps.goblin_scavenger;
  const form = goblinSpec.family.forms[0];
  let morphHash = '00000000';
  for (let i = 0; i < 64; i += 1) {
    const cand = i.toString(16).padStart(8, '0');
    if (familyLook(goblinSpec, appearance('g/1', goblinSpec.speciesId, goblinSpec.biomes[0], 0, cand, [])).form === form) {
      morphHash = cand;
      break;
    }
  }
  const entry = {
    id: 'test_goblin_fv',
    creatureFamily: { version: 1, id: 'goblin', ranks: [...goblinSpec.family.ranks], forms: [form] },
    motionProfile: { archetype: 'biped' },
    availableActions: [...goblinSpec.availableActions],
    creatureMeta: { sockets: GOBLIN_BASE_ENTRY.creatureMeta.sockets },
    createInstance() { return { id: this.id }; },
    buildVisual() {
      const h = rig(this.id, 0.02, 'biped', {
        motionProfile: this.motionProfile,
        availableActions: this.availableActions,
      });
      h.bone('root', null, [0, 0, 0]);
      h.bone('pelvis', 'root', [0, 8, 0], [3, 2, 2], [1, 1, 1], cube);
      h.bone('torso', 'pelvis', [0, 11, 0], [3, 4, 2], [1, 0, 1], cube);
      h.bone('head', 'torso', [0, 16, 0], [2, 2, 2], [1, 0, 1], cube);
      h.bone('arm_L_upper', 'torso', [-3, 14, 0], [1, 3, 1], [0, 2, 0], cube);
      h.bone('arm_L_lower', 'arm_L_upper', [-3, 11, 0], [1, 3, 1], [0, 2, 0], cube);
      h.bone('arm_R_upper', 'torso', [3, 14, 0], [1, 3, 1], [0, 2, 0], cube);
      h.bone('arm_R_lower', 'arm_R_upper', [3, 11, 0], [1, 3, 1], [0, 2, 0], cube);
      return h.complete();
    },
  };
  const channels = new SpecialMaterialChannels();
  t.after(() => channels.dispose());
  const visuals = new FamilyVisuals({
    resolveEntry: () => entry,
    channels,
    bodyBindings: familyBindings,
  });
  const view = visuals.mount(goblinSpec, appearance('g/1', goblinSpec.speciesId, goblinSpec.biomes[0], 0, morphHash, []), 0);
  t.after(() => view.dispose());
  assert.equal(view.bodyBinding.equipmentSlots.slots.bow.bound, true);
  assert.equal(view.bodyBinding.equipmentSlots.slots.shield.bound, true);
  assert.equal(view.bodyBinding.equipmentSlots.slots.horn.bound, true);
});
