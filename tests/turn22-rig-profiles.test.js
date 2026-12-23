import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import * as rigMod from '../src/core/VoxelV3RigKernel.js';
import { profiles, rig } from '../src/core/VoxelV3RigKernel.js';
import * as dnaMod from '../src/core/creature_motion/CreatureMotionDNA.js';
import { locomotors, motionDNA } from '../src/core/creature_motion/CreatureMotionDNA.js';
import * as actionsMod from '../src/core/creature_motion/CreatureActions.js';
import {
  actionDefaults,
  actionKey,
  actionNames,
  actionsFor,
} from '../src/core/creature_motion/CreatureActions.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { familyBindings } from '../src/core/creature_motion/FamilyBindings.js';
import { FamilyVisuals } from '../src/core/creature_motion/FamilyVisuals.js';
import { SpecialMaterialChannels } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { MASTER } from '../src/core/VoxelV3SurfaceCraft.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { previewClips, previewTiming } from '../src/dev/MotionPreview.js';
import { measure } from '../scripts/engineering/lib/v3-measure.mjs';

import * as iceEliteMod from '../src/content/packs/fauna/creature_families_expansion/fam_ice_elemental_elite.js';
import * as iceBaseMod from '../src/content/packs/fauna/creature_families_expansion/fam_ice_elemental_base.js';
import * as fireBaseMod from '../src/content/packs/fauna/creature_families_expansion/fam_fire_elemental_base.js';
import * as ghostBaseMod from '../src/content/packs/fauna/creature_families_expansion/fam_ghost_base.js';
import * as harpyBaseMod from '../src/content/packs/fauna/creature_families_expansion/fam_harpy_base.js';
import * as plantBaseMod from '../src/content/packs/fauna/creature_families_expansion/fam_man_eating_plant_base.js';
import * as plantEliteMod from '../src/content/packs/fauna/creature_families_expansion/fam_man_eating_plant_elite.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(REPO_ROOT, 'src/content/packs/manifest.json');

const FIVE_SLOTS = ['idle', 'walk', 'run', 'attack', 'special'];
const SAMPLE_TIMES = [0.08, 0.27, 0.53, 0.74, 1.05, 1.38];

const fillCube = (color = 0x558866) => (g) => {
  g.box(0, 0, 0, g.dimX - 1, g.dimY - 1, g.dimZ - 1, color);
};

function makeSerpentineRig(id = 'test_serpentine_chain', ctx = {}, options = {}) {
  const r = rig(id, 0.02, 'serpentine', ctx, options);
  r.bone('root', null, [0, 0, 0]);
  r.bone('segment_0', 'root', [0, 0, 0], [4, 4, 4], [2, 0, 2], fillCube(0x3a6b44));
  r.bone('segment_1', 'segment_0', [0, 4, 0], [4, 4, 4], [2, 0, 2], fillCube(0x41784c));
  r.bone('segment_2', 'segment_1', [0, 8, 0], [4, 4, 4], [2, 0, 2], fillCube(0x488554));
  r.bone('segment_3', 'segment_2', [0, 12, 0], [4, 4, 4], [2, 0, 2], fillCube(0x4f925c));
  r.bone('segment_4', 'segment_3', [0, 16, 0], [4, 4, 4], [2, 0, 2], fillCube(0x569f64));
  r.bone('segment_5', 'segment_4', [0, 20, 0], [4, 4, 4], [2, 0, 2], fillCube(0x5dac6c));
  return r.complete();
}

function makePlantStyleSerpentineRig(id = 'test_plant_stalk', ctx = {}, options = {}) {
  const r = rig(id, 0.02, 'serpentine', ctx, options);
  r.bone('root', null, [0, 0, 0]);
  r.bone('pelvis', 'root', [0, 2, 0], [6, 4, 6], [3, 2, 3], fillCube(0x3d2e20));
  r.bone('torso', 'pelvis', [0, 4, 0], [4, 6, 4], [2, 0, 2], fillCube(0x396e2f));
  r.bone('neck', 'torso', [0, 10, 0], [4, 5, 4], [2, 0, 2], fillCube(0x427c36));
  r.bone('head', 'neck', [0, 15, 0], [5, 5, 5], [2, 0, 2], fillCube(0xa62c3a));
  r.bone('vine_L', 'torso', [-2, 7, 0], [4, 3, 3], [3, 1, 1], fillCube(0x4f8e3b));
  r.bone('vine_R', 'torso', [2, 7, 0], [4, 3, 3], [0, 1, 1], fillCube(0x4f8e3b));
  return r.complete();
}

function makeFloatingRig(id = 'test_floating_core', ctx = {}, options = {}) {
  const r = rig(id, 0.02, 'floating_ethereal', ctx, options);
  r.bone('root', null, [0, 0, 0]);
  r.bone('core', 'root', [0, 4, 0], [6, 6, 6], [3, 3, 3], fillCube(0x4ca6e8));
  r.bone('shard_L', 'core', [-3, 4, 0], [3, 5, 3], [2, 2, 1], fillCube(0x9bd7ff));
  r.bone('shard_R', 'core', [3, 4, 0], [3, 5, 3], [0, 2, 1], fillCube(0x9bd7ff));
  r.bone('halo_0', 'core', [0, 7, 0], [5, 3, 3], [2, 0, 1], fillCube(0xc8ecff));
  return r.complete();
}

function makeMinimalFloatingRig(id = 'test_floating_min', ctx = {}, options = {}) {
  const r = rig(id, 0.02, 'floating_ethereal', ctx, options);
  r.bone('root', null, [0, 0, 0]);
  r.bone('core', 'root', [0, 3, 0], [4, 4, 4], [2, 2, 2], fillCube(0x55aadd));
  r.bone('shard_0', 'core', [2, 3, 0], [3, 4, 3], [0, 2, 1], fillCube(0xaaddff));
  return r.complete();
}

function makeFishRig(id = 'test_fish_legacy', ctx = {}, options = {}) {
  const r = rig(id, 0.02, 'serpentine_aquatic', ctx, options);
  r.bone('root', null, [0, 0, 0]);
  r.bone('pelvis', 'root', [0, 2, 0], [4, 4, 4], [2, 2, 2], fillCube(0x2e6488));
  r.bone('torso', 'pelvis', [0, 2, 4], [4, 4, 4], [2, 2, 0], fillCube(0x367299));
  r.bone('head', 'torso', [0, 2, 8], [4, 4, 4], [2, 2, 0], fillCube(0x3e80aa));
  r.bone('tail_0', 'pelvis', [0, 2, -4], [4, 4, 4], [2, 2, 3], fillCube(0x2a5a7a));
  r.bone('tail_1', 'tail_0', [0, 2, -8], [4, 4, 4], [2, 2, 3], fillCube(0x244e6b));
  r.bone('tail_2', 'tail_1', [0, 2, -12], [4, 4, 4], [2, 2, 3], fillCube(0x1f435c));
  return r.complete();
}

function makeMirrorGroup(handle) {
  const group = new THREE.Group();
  const byName = new Map();
  const build = (joint, parent) => {
    const node = new THREE.Group();
    node.name = joint.name;
    node.position.set(joint.pivotLocal.x, joint.pivotLocal.y, joint.pivotLocal.z);
    parent.add(node);
    byName.set(joint.name, node);
    for (const child of joint.children) build(child, node);
  };
  build(handle.object3D, group);
  return { group, byName };
}

function attachCommitCounters(nodes) {
  const counts = new Map();
  for (const n of nodes) {
    const obj = n.object3D ?? new THREE.Group();
    obj.name = n.name;
    n.object3D = obj;
    const origRot = obj.rotation.set.bind(obj.rotation);
    const origPos = obj.position.set.bind(obj.position);
    counts.set(n.name, { rot: 0, pos: 0 });
    obj.rotation.set = (...args) => {
      counts.get(n.name).rot += 1;
      return origRot(...args);
    };
    obj.position.set = (...args) => {
      counts.get(n.name).pos += 1;
      return origPos(...args);
    };
  }
  return {
    counts,
    reset() {
      for (const c of counts.values()) {
        c.rot = 0;
        c.pos = 0;
      }
    },
  };
}

function getJointsList(target) {
  const src = target.handle ? target.handle.joints : target.joints;
  return Array.isArray(src) ? src : Object.values(src);
}

function samplePose(target, t, clip, params) {
  if (typeof target.update === 'function') target.update(t, clip, params);
  else target.animate(t, clip, params);
  return getJointsList(target).map((n) => ({
    name: n.name,
    rx: n.rotation.x,
    ry: n.rotation.y,
    rz: n.rotation.z,
    px: n.position.x,
    py: n.position.y,
    pz: n.position.z,
  }));
}

function maxDiff(a, b) {
  let best = 0;
  for (let i = 0; i < a.length; i += 1) {
    for (const k of ['rx', 'ry', 'rz', 'px', 'py', 'pz']) {
      best = Math.max(best, Math.abs(a[i][k] - b[i][k]));
    }
  }
  return best;
}

function assertJointInvariants(target, label) {
  const list = getJointsList(target);
  const root = list.find((n) => n.name === 'root');
  assert.ok(root, `${label}: missing root`);
  for (const k of ['x', 'y', 'z']) {
    assert.equal(root.position[k], root.pivotLocal[k], `${label}: root.position.${k} drifted`);
    assert.equal(root.rotation[k], 0, `${label}: root.rotation.${k} non-zero`);
  }
  for (const n of list) {
    for (const k of ['x', 'y', 'z']) {
      assert.ok(Number.isFinite(n.rotation[k]), `${label}: ${n.name}.rotation.${k} non-finite`);
      assert.ok(Number.isFinite(n.position[k]), `${label}: ${n.name}.position.${k} non-finite`);
    }
    if (!n.main && n.pivotLocal) {
      for (const k of ['x', 'y', 'z']) {
        assert.ok(
          Math.abs(n.position[k] - n.pivotLocal[k]) <= 1e-12,
          `${label}: non-main ${n.name}.position.${k} dislocated`
        );
      }
    }
    if (n.limits) {
      assert.ok(n.rotation.x >= n.limits.rx[0] - 1e-9 && n.rotation.x <= n.limits.rx[1] + 1e-9, `${label}: ${n.name} rx out of limits`);
      assert.ok(n.rotation.y >= n.limits.ry[0] - 1e-9 && n.rotation.y <= n.limits.ry[1] + 1e-9, `${label}: ${n.name} ry out of limits`);
      assert.ok(n.rotation.z >= n.limits.rz[0] - 1e-9 && n.rotation.z <= n.limits.rz[1] + 1e-9, `${label}: ${n.name} rz out of limits`);
      if (n.limits.bend != null) {
        assert.ok(Math.hypot(n.rotation.x, n.rotation.y) <= n.limits.bend + 1e-9, `${label}: ${n.name} bend out of limits`);
      }
    }
  }
}

function assertFiveSlotsLive(target, label) {
  for (const clip of FIVE_SLOTS) {
    if (clip === 'attack') samplePose(target, 0.0, 'attack', { actionElapsed: 0.0 });
    const samples = SAMPLE_TIMES.map((t) => {
      const p = samplePose(target, t, clip, clip === 'attack' ? { actionElapsed: 0.45 + t * 0.1 } : undefined);
      assertJointInvariants(target, `${label}[${clip}@${t}]`);
      return p;
    });
    let maxMove = 0;
    for (let i = 1; i < samples.length; i += 1) {
      maxMove = Math.max(maxMove, maxDiff(samples[i - 1], samples[i]));
    }
    assert.ok(maxMove > 1e-4, `${label}: slot ${clip} static across timestamps (${maxMove})`);
  }
  const idle74 = samplePose(target, 0.74, 'idle');
  const walk74 = samplePose(target, 0.74, 'walk');
  const run74 = samplePose(target, 0.74, 'run');
  const atk74 = samplePose(target, 0.74, 'attack', { actionElapsed: 0.5 });
  const spc74 = samplePose(target, 0.74, 'special');
  assert.ok(maxDiff(walk74, idle74) > 1e-4, `${label}: walk equals idle`);
  assert.ok(maxDiff(run74, idle74) > 1e-4, `${label}: run equals idle`);
  assert.ok(maxDiff(run74, walk74) > 1e-4, `${label}: run equals walk`);
  assert.ok(maxDiff(atk74, idle74) > 1e-4, `${label}: attack equals idle`);
  assert.ok(maxDiff(spc74, idle74) > 1e-4, `${label}: special equals idle`);
  assert.ok(maxDiff(spc74, atk74) > 1e-4, `${label}: special equals attack`);
}

function cosineSim(xs, ys) {
  let dot = 0;
  let nx = 0;
  let ny = 0;
  for (let i = 0; i < xs.length; i += 1) {
    dot += xs[i] * ys[i];
    nx += xs[i] * xs[i];
    ny += ys[i] * ys[i];
  }
  return dot / Math.sqrt(nx * ny);
}

function withNoRandom(fn) {
  const orig = Math.random;
  Math.random = () => {
    throw new Error('Animation must never consume Math.random');
  };
  try {
    return fn();
  } finally {
    Math.random = orig;
  }
}

test('export budget, counts, aliases, and enabled expansion manifest are preserved', () => {
  assert.deepEqual(Object.keys(rigMod).sort(), ['profiles', 'rig']);
  assert.deepEqual(Object.keys(dnaMod).sort(), [
    'ATTACK_STYLES',
    'computeMassScale',
    'inferAttackStyle',
    'inferClade',
    'locomotors',
    'motionDNA',
    'phaseFor',
  ]);
  assert.deepEqual(Object.keys(actionsMod).sort(), [
    'ActionPose',
    'actionAliases',
    'actionDefaults',
    'actionKey',
    'actionNames',
    'actionsFor',
    'applyCladeAttackDifferentiation',
    'isFrontLimb',
    'jawAngle',
  ]);
  assert.equal(Object.keys(actionNames).length, 31);
  assert.equal(Object.keys(locomotors).length, 8);
  assert.equal(Object.keys(creatureVocabulary.entries).length, 86);

  assert.deepEqual(profiles.quadruped, { bones: 16, special: 'graze', pace: 5 });
  assert.deepEqual(profiles.biped, { bones: 12, special: 'roar', pace: 4 });
  assert.deepEqual(profiles.winged_drake, { bones: 18, special: 'fly', pace: 3 });
  assert.deepEqual(profiles.avian, { bones: 10, special: 'fly', pace: 7 });
  assert.deepEqual(profiles.serpentine_aquatic, { bones: 7, special: 'swim', pace: 3 });
  assert.deepEqual(profiles.arachnid, { bones: 18, special: 'scuttle', pace: 8 });
  assert.deepEqual(profiles.slime_elemental, { bones: 3, special: 'pulse', pace: 4 });
  assert.deepEqual(profiles.wagon, { bones: 5, special: 'roll', pace: 4 });

  assert.deepEqual(profiles.serpentine, { bones: 7, special: 'special', pace: 3 });
  assert.deepEqual(profiles.floating_ethereal, { bones: 3, special: 'special', pace: 4 });
  assert.ok(Object.isFrozen(profiles.serpentine));
  assert.ok(Object.isFrozen(profiles.floating_ethereal));

  assert.equal(motionDNA({}, 'serpentine_aquatic').archetype, 'aquatic');
  assert.equal(motionDNA({}, 'serpentine').archetype, 'serpentine');
  assert.equal(motionDNA({}, 'slime_elemental').archetype, 'floating_ethereal');
  assert.equal(motionDNA({}, 'floating_ethereal').archetype, 'floating_ethereal');
  assert.equal(motionDNA({}, 'avian').archetype, 'avian_winged');
  assert.equal(motionDNA({}, 'winged_drake').archetype, 'avian_winged');
  assert.equal(motionDNA({}, 'arachnid').archetype, 'crustacean_arachnid');
  assert.throws(() => motionDNA({}, 'toString'), RangeError);
  assert.throws(() => motionDNA({ archetype: 'serpentine', rooted: 'yes' }), TypeError);

  const rootedDna = motionDNA({ archetype: 'serpentine', rooted: true, lateral: 0.25 });
  assert.equal(rootedDna.rooted, true);
  assert.equal(rootedDna.lateral, 0);

  assert.deepEqual(actionDefaults('serpentine_aquatic'), ['swim', 'dive', 'attack_charge']);
  assert.deepEqual(actionDefaults('slime_elemental'), ['attack_charge']);
  assert.deepEqual(actionDefaults('serpentine'), []);
  assert.deepEqual(actionDefaults('floating_ethereal'), []);
  assert.deepEqual(actionDefaults('constructor'), []);

  assert.equal(actionKey('special', 'special'), 'special');
  assert.equal(actionKey('special', ''), 'special');
  assert.equal(actionKey('special', 'swim'), 'swim');
  assert.equal(actionKey('special', 'pulse'), 'pulse');

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const expPack = manifest.packs.find((p) => p.packId === 'pack_fauna_creature_families_expansion');
  assert.ok(expPack);
  assert.equal(expPack.enabled, true);
});

test('serpentine shares sampling across handle and two clones with segmented coil-unfurl special and no swim grant', (t) => {
  const handle = makeSerpentineRig('serp_free');
  const dnaHandle = makeSerpentineRig('serp_dna', {}, { motionProfile: { archetype: 'serpentine' } });
  const m1 = makeMirrorGroup(handle);
  const m2 = makeMirrorGroup(handle);
  const clone1 = handle.bindMotion(m1.group, { archetype: 'serpentine' }, 'clone_alpha');
  const clone2 = handle.bindMotion(m2.group, { archetype: 'serpentine' }, 'clone_beta');
  t.after(() => {
    clone1.dispose();
    clone2.dispose();
    handle.dispose();
    dnaHandle.dispose();
  });

  assert.deepEqual(handle.clips, FIVE_SLOTS);
  assert.equal(handle.special, 'special');
  assert.equal(handle.availableActions.includes('swim'), false);
  assert.equal(handle.availableActions.includes('dive'), false);
  assert.equal(handle.availableActions.includes('pulse'), false);
  assert.equal(handle.resolveAction('special').ok, true);
  assert.equal(handle.resolveAction('coil').ok, true);

  const choices = previewClips(handle);
  assert.deepEqual(choices.primary.map((c) => c.key), FIVE_SLOTS);
  const timing = previewTiming(handle, 'special', 0.4);
  assert.notEqual(timing.ok, false);
  assert.ok(typeof timing.phase === 'string');

  withNoRandom(() => {
    assertFiveSlotsLive(handle, 'serp_raw');
    assertFiveSlotsLive(dnaHandle, 'serp_dna');
    assertFiveSlotsLive(clone1, 'serp_clone1');
    assertFiveSlotsLive(clone2, 'serp_clone2');
  });

  // Segmented tighten-then-unfurl: both signs of excursion and distal > proximal amplitude.
  let minTipX = Infinity;
  let maxTipX = -Infinity;
  let maxProxX = 0;
  let maxDistX = 0;
  for (let i = 0; i < 40; i += 1) {
    const sec = i * 0.1;
    handle.animate(sec, 'special');
    const prox = handle.joints.segment_1.rotation.x;
    const dist = handle.joints.segment_5.rotation.x;
    minTipX = Math.min(minTipX, dist);
    maxTipX = Math.max(maxTipX, dist);
    maxProxX = Math.max(maxProxX, Math.abs(prox));
    maxDistX = Math.max(maxDistX, Math.abs(dist));
  }
  assert.ok(minTipX < -0.25 && maxTipX > 0.10, `expected tighten and unfurl range, got [${minTipX}, ${maxTipX}]`);
  assert.ok(maxDistX > maxProxX * 1.5, `expected distal amplitude (${maxDistX}) > proximal (${maxProxX})`);

  // Single commit per unique bone per frame on raw handle and clone.
  const rawCounters = attachCommitCounters(Object.values(handle.joints));
  const cloneCounters = attachCommitCounters(clone1.handle.joints);
  rawCounters.reset();
  handle.animate(0.42, 'special');
  for (const [name, c] of rawCounters.counts) {
    assert.equal(c.rot, 1, `raw ${name} committed rotation ${c.rot} times`);
    assert.equal(c.pos, 1, `raw ${name} committed position ${c.pos} times`);
  }
  cloneCounters.reset();
  clone1.update(0.42, 'special');
  for (const [name, c] of cloneCounters.counts) {
    assert.equal(c.rot, 1, `clone1 ${name} committed rotation ${c.rot} times`);
    assert.equal(c.pos, 1, `clone1 ${name} committed position ${c.pos} times`);
  }

  // Isolation between clone1, clone2, and source handle.
  const beforeSrc = samplePose(handle, 0.5, 'idle');
  clone1.update(0.5, 'special');
  clone2.update(0.5, 'run');
  const afterSrc = getJointsList(handle).map((n) => ({
    name: n.name,
    rx: n.rotation.x, ry: n.rotation.y, rz: n.rotation.z,
    px: n.position.x, py: n.position.y, pz: n.position.z,
  }));
  assert.equal(maxDiff(beforeSrc, afterSrc), 0, 'clones must not mutate source handle');
  const c1Tip = clone1.handle.joints.find((j) => j.name === 'segment_5').rotation;
  const c2Tip = clone2.handle.joints.find((j) => j.name === 'segment_5').rotation;
  assert.ok(Math.hypot(c1Tip.x - c2Tip.x, c1Tip.y - c2Tip.y) > 0.05, 'clones must maintain distinct poses');

  // Clones survive source handle disposal.
  handle.dispose();
  assert.equal(handle.animate(0.9, 'special'), false);
  assert.equal(clone1.update(0.9, 'special'), true);
  assert.equal(clone2.update(0.9, 'walk'), true);
});

test('rooted serpentine forbids all main-bone translation and keeps walk/run as in-place alert cadence', (t) => {
  const handle = makePlantStyleSerpentineRig('plant_rooted', {}, {
    rooted: true,
    motionProfile: { archetype: 'serpentine' },
  });
  const m1 = makeMirrorGroup(handle);
  const m2 = makeMirrorGroup(handle);
  const clone1 = handle.bindMotion(m1.group, { archetype: 'serpentine' }, 'root_c1');
  // Attempting to clear rooted on a clone must be ignored.
  const clone2 = handle.bindMotion(m2.group, { archetype: 'serpentine', rooted: false }, 'root_c2');
  t.after(() => {
    clone1.dispose();
    clone2.dispose();
    handle.dispose();
  });

  assert.equal(handle.fixedRoot, true);
  assert.equal(clone1.handle.fixedRoot, true);
  assert.equal(clone1.dna.rooted, true);
  assert.equal(clone2.dna.rooted, true);
  assert.equal(handle.availableActions.includes('swim'), false);
  assert.equal(handle.availableActions.includes('prowl'), false);
  assert.equal(handle.availableActions.includes('backstep'), false);
  // Plant-style rig has pelvis->torso->neck->head (no spine/tail chain), so coil stays unavailable.
  assert.equal(handle.resolveAction('coil').ok, false);

  const clipsToCheck = [...FIVE_SLOTS, 'backstep', 'prowl', 'attack_bite', 'attack_charge', 'stagger', 'sleep', 'death'];
  for (const [label, target] of [['handle', handle], ['clone1', clone1], ['clone2', clone2]]) {
    const main = getJointsList(target).find((n) => n.name === 'pelvis');
    const bind = { ...main.pivotLocal };
    for (const clip of clipsToCheck) {
      for (const sec of [0.1, 0.35, 0.65, 0.95]) {
        samplePose(target, sec, clip, { actionElapsed: 0.45 });
        for (const k of ['x', 'y', 'z']) {
          assert.ok(
            Math.abs(main.position[k] - bind[k]) <= 1e-12,
            `${label} rooted main translated on ${clip}@${sec}: ${k}=${main.position[k]} vs ${bind[k]}`
          );
        }
        assertJointInvariants(target, `${label}[${clip}@${sec}]`);
      }
    }
    const i74 = samplePose(target, 0.74, 'idle');
    const w74 = samplePose(target, 0.74, 'walk');
    const r74 = samplePose(target, 0.74, 'run');
    assert.ok(maxDiff(w74, i74) > 0.01, `${label}: rooted walk must show in-place alert cadence`);
    assert.ok(maxDiff(r74, w74) > 0.01, `${label}: rooted run must differ from walk`);
  }
});

test('floating_ethereal drives core and subordinate nodes in anti-phase on special and keeps pulse rejected', (t) => {
  const handle = makeFloatingRig('float_raw');
  const minHandle = makeMinimalFloatingRig('float_min', {}, { motionProfile: { archetype: 'floating_ethereal' } });
  const m1 = makeMirrorGroup(handle);
  const m2 = makeMirrorGroup(handle);
  const clone1 = handle.bindMotion(m1.group, { archetype: 'floating_ethereal' }, 'f_c1');
  const clone2 = handle.bindMotion(m2.group, { archetype: 'floating_ethereal' }, 'f_c2');
  t.after(() => {
    clone1.dispose();
    clone2.dispose();
    handle.dispose();
    minHandle.dispose();
  });

  assert.deepEqual(handle.clips, FIVE_SLOTS);
  assert.equal(handle.special, 'special');
  assert.equal(handle.resolveAction('special').ok, true);
  assert.equal(handle.resolveAction('pulse').ok, false);
  assert.equal(handle.canPlay('pulse'), false);
  assert.equal(previewTiming(handle, 'pulse', 0.3).ok, false);
  assert.equal(handle.availableActions.includes('pulse'), false);
  assert.equal(handle.availableActions.includes('fly_flap'), false);

  const choices = previewClips(handle);
  assert.deepEqual(choices.primary.map((c) => c.key), FIVE_SLOTS);
  const timing = previewTiming(handle, 'special', 0.45);
  assert.notEqual(timing.ok, false);

  // Triggering unverified pulse records rejection rather than silently succeeding.
  handle.animate(0.3, 'pulse');
  assert.ok(
    handle.motionState?.composition?.rejected?.some((r) => r.key === 'pulse'),
    'floating_ethereal must reject unverified pulse wrapper'
  );

  withNoRandom(() => {
    assertFiveSlotsLive(handle, 'float_raw');
    assertFiveSlotsLive(minHandle, 'float_min_dna');
    assertFiveSlotsLive(clone1, 'float_clone1');
    assertFiveSlotsLive(clone2, 'float_clone2');
  });

  // Minimal 3-bone floating rig also differentiates attack during windup under driver.
  minHandle.animate(0.0, 'attack', { actionElapsed: 0.0 });
  const windupPose = samplePose(minHandle, 0.25, 'attack', { actionElapsed: 0.25 });
  const idleAt25 = samplePose(minHandle, 0.25, 'idle');
  assert.ok(maxDiff(windupPose, idleAt25) > 0.005, 'minimal floating rig must move during attack windup');

  // Verify strict anti-phase between core and outer shards on special (both raw and clone driver).
  for (const [label, target] of [['raw', handle], ['clone1', clone1]]) {
    const coreRx = [];
    const coreRy = [];
    const shardLRx = [];
    const shardLRy = [];
    const shardRRx = [];
    const shardLRz = [];
    const shardRRz = [];
    for (let i = 0; i < 20; i += 1) {
      const sec = 0.05 + i * 0.1;
      samplePose(target, sec, 'special');
      const list = getJointsList(target);
      const core = list.find((n) => n.name === 'core');
      const sL = list.find((n) => n.name === 'shard_L');
      const sR = list.find((n) => n.name === 'shard_R');
      coreRx.push(core.rotation.x);
      coreRy.push(core.rotation.y);
      shardLRx.push(sL.rotation.x);
      shardLRy.push(sL.rotation.y);
      shardRRx.push(sR.rotation.x);
      shardLRz.push(sL.rotation.z);
      shardRRz.push(sR.rotation.z);
    }
    assert.ok(Math.min(...coreRx) < -0.05 && Math.max(...coreRx) > 0.05, `${label}: core must sweep charge and release`);
    assert.ok(cosineSim(coreRx, shardLRx) < -0.95, `${label}: shard_L rx must be anti-phase with core`);
    assert.ok(cosineSim(coreRy, shardLRy) < -0.95, `${label}: shard_L ry must be anti-phase with core`);
    assert.ok(cosineSim(coreRx, shardRRx) < -0.95, `${label}: shard_R rx must be anti-phase with core`);
    assert.ok(cosineSim(shardLRz, shardRRz) < -0.95, `${label}: shard_L/R rz must flare symmetrically`);
  }

  // Single commit per unique bone per frame on clone.
  const cloneCounters = attachCommitCounters(clone2.handle.joints);
  cloneCounters.reset();
  clone2.update(0.61, 'special');
  for (const [name, c] of cloneCounters.counts) {
    assert.equal(c.rot, 1, `float clone2 ${name} committed rotation ${c.rot} times`);
    assert.equal(c.pos, 1, `float clone2 ${name} committed position ${c.pos} times`);
  }

  // Clones survive source handle disposal.
  handle.dispose();
  assert.equal(clone1.update(2.2, 'special'), true);
});

test('joint limits clamp extreme solver output and synthetic entries pass v3-measure with zero rig errors', (t) => {
  const clamped = makeFloatingRig('float_clamped', {}, {
    limits: {
      core: { rx: [-0.08, 0.08], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.09 },
      shard_L: { rx: [-0.15, 0.15], ry: [-0.15, 0.15], rz: [-0.15, 0.15], bend: 0.16 },
    },
    solve(n) {
      if (n.name === 'shard_L') {
        n.rotation.x += 5;
        n.rotation.y -= 5;
        n.position.y += 99;
      }
      if (n.name === 'root') {
        n.position.x = 50;
        n.rotation.y = 3;
      }
    },
  });
  t.after(() => clamped.dispose());
  clamped.animate(0.5, 'special');
  assertJointInvariants(clamped, 'float_clamped');
  assert.ok(Math.hypot(clamped.joints.shard_L.rotation.x, clamped.joints.shard_L.rotation.y) <= 0.16 + 1e-9);

  // Also test v3-measure countMesh path (empty positions arrays, positive solidVoxels/vertexCount).
  const makeEntry = (id, builder) => ({
    id,
    name: id,
    category: 'creature',
    craftTier: MASTER,
    tags: ['creature'],
    buildVisual: (ctx) => builder(id, ctx),
  });
  const serpMeasure = measure(
    makeEntry('synth_serp', (id, ctx) => makeSerpentineRig(id, ctx, { rooted: true })),
    'test_pack',
    true
  );
  assert.equal(serpMeasure.error, undefined, `serpMeasure error: ${serpMeasure.error}`);
  assert.deepEqual(serpMeasure.rig.errors, []);

  const floatMeasure = measure(
    makeEntry('synth_float', (id, ctx) => makeFloatingRig(id, ctx)),
    'test_pack',
    true
  );
  assert.equal(floatMeasure.error, undefined, `floatMeasure error: ${floatMeasure.error}`);
  assert.deepEqual(floatMeasure.rig.errors, []);
});

test('strict rejection for missing bones, broken chains, fake bones, empty fifth slot, non-finite inputs, and idle-only solves', () => {
  // Missing root.
  assert.throws(() => rig('no_root_s', 0.02, 'serpentine').complete(), RangeError);
  assert.throws(() => rig('no_root_f', 0.02, 'floating_ethereal').complete(), RangeError);

  // Serpentine under 7 nodes.
  assert.throws(() => {
    const r = rig('short_s', 0.02, 'serpentine');
    r.bone('root', null, [0, 0, 0]);
    for (let i = 0; i < 5; i += 1) {
      r.bone(`segment_${i}`, i === 0 ? 'root' : `segment_${i - 1}`, [0, i * 4, 0], [4, 4, 4], [2, 0, 2], fillCube());
    }
    r.complete();
  }, RangeError);

  // Serpentine star/fan hierarchy (no contiguous axial chain of length >= 3).
  assert.throws(() => {
    const r = rig('fan_s', 0.02, 'serpentine');
    r.bone('root', null, [0, 0, 0]);
    r.bone('pelvis', 'root', [0, 2, 0], [4, 4, 4], [2, 2, 2], fillCube());
    for (let i = 0; i < 5; i += 1) {
      r.bone(`segment_${i}`, 'pelvis', [i * 3, 2, 0], [3, 3, 3], [1, 1, 1], fillCube());
    }
    r.complete();
  }, RangeError);

  // Serpentine non-axial primary bone.
  assert.throws(() => {
    const r = rig('nonaxial_s', 0.02, 'serpentine');
    r.bone('root', null, [0, 0, 0]);
    for (let i = 0; i < 6; i += 1) {
      r.bone(`prop_${i}`, i === 0 ? 'root' : `prop_${i - 1}`, [0, i * 4, 0], [4, 4, 4], [2, 0, 2], fillCube());
    }
    r.complete();
  }, RangeError);

  // Serpentine broken axial chain (interrupted by non-axial bone).
  assert.throws(() => {
    const r = rig('broken_s', 0.02, 'serpentine');
    r.bone('root', null, [0, 0, 0]);
    r.bone('pelvis', 'root', [0, 2, 0], [4, 4, 4], [2, 0, 2], fillCube());
    r.bone('prop_gap', 'pelvis', [0, 6, 0], [4, 4, 4], [2, 0, 2], fillCube());
    for (let i = 0; i < 4; i += 1) {
      r.bone(`segment_${i}`, i === 0 ? 'prop_gap' : `segment_${i - 1}`, [0, 10 + i * 4, 0], [4, 4, 4], [2, 0, 2], fillCube());
    }
    r.complete();
  }, RangeError);

  // Serpentine locked distal tip.
  assert.throws(
    () => makeSerpentineRig('locked_tip', {}, { limits: { segment_5: { rx: [0, 0], ry: [0, 0], rz: [0, 0] } } }),
    RangeError
  );

  // Serpentine fake unsculpted bone.
  assert.throws(() => {
    const r = rig('fake_s', 0.02, 'serpentine');
    r.bone('root', null, [0, 0, 0]);
    for (let i = 0; i < 5; i += 1) {
      r.bone(`segment_${i}`, i === 0 ? 'root' : `segment_${i - 1}`, [0, i * 4, 0], [4, 4, 4], [2, 0, 2], fillCube());
    }
    r.bone('segment_5', 'segment_4', [0, 20, 0]);
    r.complete();
  }, RangeError);

  // Serpentine empty sculpted bone.
  assert.throws(() => {
    const r = rig('empty_s', 0.02, 'serpentine');
    r.bone('root', null, [0, 0, 0]);
    r.bone('segment_0', 'root', [0, 0, 0], [4, 4, 4], [2, 0, 2], () => {});
  }, Error);

  // Floating ethereal under 3 nodes (missing subordinate node).
  assert.throws(() => {
    const r = rig('short_f', 0.02, 'floating_ethereal');
    r.bone('root', null, [0, 0, 0]);
    r.bone('core', 'root', [0, 3, 0], [4, 4, 4], [2, 2, 2], fillCube());
    r.complete();
  }, RangeError);

  // Floating ethereal sibling under root (not subordinate to core).
  assert.throws(() => {
    const r = rig('sib_f', 0.02, 'floating_ethereal');
    r.bone('root', null, [0, 0, 0]);
    r.bone('core', 'root', [0, 3, 0], [4, 4, 4], [2, 2, 2], fillCube());
    r.bone('shard_0', 'root', [4, 3, 0], [3, 3, 3], [1, 1, 1], fillCube());
    r.complete();
  }, RangeError);

  // Floating ethereal non-core primary bone.
  assert.throws(() => {
    const r = rig('badcore_f', 0.02, 'floating_ethereal');
    r.bone('root', null, [0, 0, 0]);
    r.bone('leg_L_upper', 'root', [0, 3, 0], [4, 4, 4], [2, 2, 2], fillCube());
    r.bone('leg_L_lower', 'leg_L_upper', [0, 0, 0], [3, 3, 3], [1, 1, 1], fillCube());
    r.complete();
  }, RangeError);

  // Floating ethereal fake unsculpted subordinate bone.
  assert.throws(() => {
    const r = rig('fake_f', 0.02, 'floating_ethereal');
    r.bone('root', null, [0, 0, 0]);
    r.bone('core', 'root', [0, 3, 0], [4, 4, 4], [2, 2, 2], fillCube());
    r.bone('shard_0', 'core', [2, 3, 0]);
    r.complete();
  }, RangeError);

  // Floating ethereal locked subordinate bone.
  assert.throws(
    () => makeMinimalFloatingRig('locked_sub', {}, { limits: { shard_0: { rx: [0, 0], ry: [0, 0], rz: [0, 0] } } }),
    RangeError
  );

  // Empty, hijacked, or dangerous fifth slot and lowered bone floor.
  for (const badSpecial of ['', ' ', null, undefined, 'swim', 'pulse', 'fly', 'attack', 'constructor']) {
    assert.throws(() => rig('bad_slot_s', 0.02, 'serpentine', {}, { special: badSpecial }), RangeError);
    assert.throws(() => rig('bad_slot_f', 0.02, 'floating_ethereal', {}, { special: badSpecial }), RangeError);
  }
  assert.throws(() => rig('low_bones_s', 0.02, 'serpentine', {}, { bones: 5 }), RangeError);
  assert.throws(() => rig('low_bones_f', 0.02, 'floating_ethereal', {}, { bones: 2 }), RangeError);
  assert.throws(() => rig('bad_vs', NaN, 'serpentine'), RangeError);
  assert.throws(() => rig('bad_pace', 0.02, 'floating_ethereal', {}, { pace: 0 }), RangeError);
  assert.throws(() => rig('bad_orig', 0.02, 'floating_ethereal').bone('root', null, [0, Infinity, 0]), RangeError);
  assert.throws(() => rig('bad_name', 0.02, 'floating_ethereal').bone('constructor', null, [0, 0, 0]), RangeError);
  assert.throws(() => makeSerpentineRig('bad_rooted', {}, { rooted: 'yes' }), TypeError);
  assert.throws(() => makeSerpentineRig('bad_limits', {}, { limits: null }), RangeError);

  // Idle-only or static solve rejected at completion.
  assert.throws(
    () => makeMinimalFloatingRig('static_f', {}, {
      solve(n) {
        n.rotation.x = 0;
        n.rotation.y = 0;
        n.rotation.z = 0;
        n.position.x = n.pivotLocal.x;
        n.position.y = n.pivotLocal.y;
        n.position.z = n.pivotLocal.z;
      },
    }),
    RangeError
  );
  assert.throws(
    () => makeMinimalFloatingRig('same_idle_f', {}, {
      solve(n, t, clip) {
        if (clip === 'idle' || clip === 'special') {
          n.rotation.x = 0.05 * Math.sin(t);
          n.rotation.y = 0;
          n.rotation.z = 0;
          n.position.x = n.pivotLocal.x;
          n.position.y = n.pivotLocal.y;
          n.position.z = n.pivotLocal.z;
        }
      },
    }),
    RangeError
  );

  // Non-finite runtime inputs and solver NaN roll back pose with zero commits.
  let injectNaN = false;
  const h = makeMinimalFloatingRig('nan_guard', {}, {
    solve(n) {
      if (injectNaN && n.name === 'shard_0') n.rotation.x = Number.NaN;
    },
  });
  try {
    const counters = attachCommitCounters(Object.values(h.joints));
    const good = samplePose(h, 0.4, 'special');
    counters.reset();
    for (const badT of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      assert.throws(() => h.animate(badT, 'special'), RangeError);
    }
    assert.throws(() => h.animate(0.5, 'special', { actionElapsed: Number.NaN }), RangeError);
    assert.throws(() => h.animate(0.5, 'special', { headLook: { pitch: Number.POSITIVE_INFINITY } }), RangeError);
    injectNaN = true;
    assert.throws(() => h.animate(0.6, 'special'), RangeError);
    injectNaN = false;
    for (const [name, c] of counters.counts) {
      assert.equal(c.rot, 0, `${name} must not commit on rejected frame`);
      assert.equal(c.pos, 0, `${name} must not commit on rejected frame`);
    }
    const after = getJointsList(h).map((n) => ({
      name: n.name,
      rx: n.rotation.x, ry: n.rotation.y, rz: n.rotation.z,
      px: n.position.x, py: n.position.y, pz: n.position.z,
    }));
    assert.equal(maxDiff(good, after), 0, 'rejected frame must leave previous pose untouched');
  } finally {
    h.dispose();
  }
});

test('legacy fish and slime stay intact, migrated 6 expansion models mount cleanly while synthetic mismatch stays rejected, and ice elite gets special slot', (t) => {
  // Legacy serpentine_aquatic fish keeps swim slot and tail undulation.
  const fish = makeFishRig('legacy_fish');
  // Legacy 2-bone slime_elemental keeps pulse slot and remains buildable.
  const slimeBuilder = rig('legacy_slime', 0.02, 'slime_elemental');
  slimeBuilder.bone('root', null, [0, 0, 0]);
  slimeBuilder.bone('body', 'root', [0, 3, 0], [5, 5, 5], [2, 2, 2], fillCube(0x44ccaa));
  const slime = slimeBuilder.complete();
  t.after(() => {
    fish.dispose();
    slime.dispose();
  });

  assert.equal(fish.special, 'swim');
  assert.deepEqual(fish.clips, ['idle', 'walk', 'run', 'attack', 'swim']);
  assert.ok(actionsFor('serpentine_aquatic', Object.values(fish.joints)).includes('swim'));
  const fishA = samplePose(fish, 0.13, 'swim');
  const fishB = samplePose(fish, 0.74, 'swim');
  const fishIdle = samplePose(fish, 0.74, 'idle');
  assert.ok(maxDiff(fishA, fishB) > 0.01);
  assert.ok(maxDiff(fishB, fishIdle) > 0.01);

  assert.equal(slime.special, 'pulse');
  assert.deepEqual(slime.clips, ['idle', 'walk', 'run', 'attack', 'pulse']);
  assert.equal(slime.canPlay('pulse'), true);

  // The 6 previously mismatched expansion models have migrated onto matching rig profiles and mount cleanly.
  const channels = new SpecialMaterialChannels();
  const compiled = compileBodyBindings(familyBindings);
  const migratedMods = [
    fireBaseMod,
    ghostBaseMod,
    harpyBaseMod,
    iceBaseMod,
    plantBaseMod,
    plantEliteMod,
  ];
  const entries = migratedMods.map((m) => m.ASSET_ENTRY);
  const visuals = new FamilyVisuals({
    resolveEntry: (look) => entries.find(
      (e) => e.creatureFamily.id === look.familyId && e.creatureFamily.ranks.includes(look.rank)
    ),
    channels,
    bodyBindings: compiled,
  });
  t.after(() => channels.dispose());
  for (const entry of entries) {
    const spec = families.byCard[entry.creatureFamily.id];
    const side = entry.id.endsWith('_base') ? 'base' : 'elite';
    const slot = spec.family.lookTable.tiers.find((row) => row && row.model === side);
    const app = appearance(`t22_${entry.id}`, spec.speciesId, spec.biomes[0], slot.tier, '00000001', []);
    const mounted = visuals.mount(spec, app, 0);
    try {
      assert.equal(mounted.animate(0.25, 'idle'), true, `expected migrated ${entry.id} to mount and animate`);
    } finally {
      mounted.dispose();
    }
  }

  // Synthetic mismatched locomotor fixture remains strictly rejected by FamilyVisuals.mount.
  const plantSpec = families.byCard.man_eating_plant;
  const mismatchedPlantEntry = {
    ...plantBaseMod.ASSET_ENTRY,
    motionFit: undefined,
    buildVisual: (ctx = {}) => {
      const { motionFit: _ignored, ...cleanCtx } = ctx;
      return makeFishRig(plantBaseMod.ASSET_ENTRY.id, cleanCtx, {
        motionProfile: { ...plantBaseMod.ASSET_ENTRY.motionProfile, archetype: 'aquatic' },
        availableActions: plantBaseMod.ASSET_ENTRY.availableActions,
      });
    },
  };
  const badVisuals = new FamilyVisuals({
    resolveEntry: () => mismatchedPlantEntry,
    channels,
    bodyBindings: compiled,
  });
  const plantSlot = plantSpec.family.lookTable.tiers.find((row) => row && row.model === 'base');
  const plantApp = appearance('t22_mismatch_fixture', plantSpec.speciesId, plantSpec.biomes[0], plantSlot.tier, '00000001', []);
  assert.throws(
    () => badVisuals.mount(plantSpec, plantApp, 0),
    /Creature rig locomotor mismatch/,
    'synthetic locomotor mismatch must remain rejected'
  );

  // Real ice elemental elite now resolves fifth slot `special` (not undefined or pulse).
  const iceEntry = iceEliteMod.ASSET_ENTRY;
  const iceHandle = iceEntry.buildVisual({ lodLevel: 0 });
  t.after(() => iceHandle.dispose());
  assert.deepEqual(iceHandle.clips, FIVE_SLOTS);
  assert.equal(iceHandle.special, 'special');
  assert.equal(iceHandle.resolveAction('special').ok, true);
  assert.equal(iceHandle.resolveAction('pulse').ok, false);
  const iceTiming = previewTiming(iceHandle, 'special', 0.4);
  assert.notEqual(iceTiming.ok, false);

  const icePelvisDy = [];
  const iceShardLRz = [];
  const iceShardRRz = [];
  for (let i = 0; i < 16; i += 1) {
    const sec = 0.05 + i * 0.1;
    iceHandle.animate(sec, 'special');
    icePelvisDy.push(iceHandle.joints.pelvis.position.y - iceHandle.joints.pelvis.pivotLocal.y);
    iceShardLRz.push(iceHandle.joints.shard_L.rotation.z);
    iceShardRRz.push(iceHandle.joints.shard_R.rotation.z);
  }
  assert.ok(
    Math.max(...icePelvisDy) - Math.min(...icePelvisDy) > 0.05,
    'ice elite pelvis core must levitate on special'
  );
  assert.ok(
    cosineSim(iceShardLRz, iceShardRRz) < -0.99,
    'ice elite shard_L and shard_R must flare in bilateral anti-phase on special'
  );

  const iceRow = measure(iceEntry, iceEntry.packId, true);
  assert.equal(iceRow.error, undefined);
  assert.deepEqual(iceRow.rig.errors, []);
});
