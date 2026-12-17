import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Euler, Vector3 } from 'three';

import * as habitModule from '../src/core/creature_motion/HabitPose.js';
import * as forageModule from '../src/core/creature_motion/ForagePose.js';
import * as postureModule from '../src/core/creature_motion/PostureCycle.js';
import { sampleHabitPose } from '../src/core/creature_motion/HabitPose.js';
import { solveForage } from '../src/core/creature_motion/ForagePose.js';
import { samplePosture } from '../src/core/creature_motion/PostureCycle.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import { jointLimits } from '../src/core/creature_motion/JointConstraints.js';
import { readMotionFit } from '../src/core/creature_motion/MotionFit.js';

import * as frogMod from '../src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_frog.js';
import * as fishMod from '../src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_brook_fish.js';
import * as spiderMod from '../src/content/packs/fauna/creature_families_hostiles/fam_spider_cave.js';
import * as batMod from '../src/content/packs/fauna/creature_families_hostiles/fam_bat_giant.js';
import * as slimeMod from '../src/content/packs/fauna/creature_families_core/b6_p2_slime_mire_gel.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOTION_DIR = path.resolve(__dirname, '../src/core/creature_motion');
const UP = [0, 1, 0];
const FWD = [0, 0, 1];
const DOWN = [0, -1, 0];

function pickEntry(mod) {
  return mod.entry ?? mod.ASSET_ENTRY ?? mod.default ?? Object.values(mod).find((v) => v && typeof v.buildVisual === 'function');
}

function makeOut() {
  const calls = [];
  const byIndex = new Map();
  return {
    calls,
    byIndex,
    add(jointIndex, rx, ry, rz, weight) {
      calls.push({ jointIndex, rx, ry, rz, weight });
      byIndex.set(jointIndex, [rx, ry, rz, weight]);
    },
    delta(jointIndex) {
      return byIndex.get(jointIndex) ?? [0, 0, 0, 0];
    },
  };
}

function makeQuadruped({ jawRy = 0, anchorId = 'muzzle', anchorAliases, headLimits, implementations = ['habit', 'social'] } = {}) {
  const joints = {};
  const names = [];
  const add = (name, parentId, pivotLocal, overrides) => {
    const main = name === 'pelvis';
    joints[name] = { name, parentId, pivotLocal, limits: jointLimits(name, main, overrides), main };
    names.push(name);
  };
  add('root', null, [0, 0, 0]);
  add('pelvis', 'root', [0, 0.8, -0.4]);
  add('torso', 'pelvis', [0, 0, 0.4]);
  add('neck_0', 'torso', [0, 0.05, 0.35]);
  add('head', 'neck_0', [0, 0.05, 0.45], headLimits);
  add('jaw', 'head', [0, -0.05, 0.1], jawRy > 0 ? { ry: [-jawRy, jawRy] } : undefined);
  add('ear_L', 'head', [-0.08, 0.08, 0]);
  add('ear_R', 'head', [0.08, 0.08, 0]);
  add('tail_0', 'pelvis', [0, 0, -0.15]);
  add('tail_1', 'tail_0', [0, -0.15, -0.1]);

  const contacts = ['FL', 'FR', 'BL', 'BR'].map((id) => {
    const front = id[0] === 'F';
    const side = id[1] === 'L' ? -1 : 1;
    const chain = [`leg_${id}_upper`, `leg_${id}_lower`, `hoof_${id}`];
    add(chain[0], front ? 'torso' : 'pelvis', [side * 0.22, 0, front ? 0.35 : 0]);
    add(chain[1], chain[0], [0, -0.33, 0]);
    add(chain[2], chain[1], [0, -0.39, 0]);
    return { id, chain, at: [0, -0.08, 0.025], up: UP, forward: FWD };
  });

  const anchors = [{ id: anchorId, bone: 'head', at: [0, -0.07, 0.36], up: UP, forward: FWD }];
  const motionFit = readMotionFit({ version: 1, preset: 'ungulate', contacts, anchors }, joints);
  const jointIndex = Object.fromEntries(names.map((n, i) => [n, i]));
  const binding = {
    archetype: 'quadruped',
    availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'graze', 'sleep', 'swim'],
    implementations,
    joints,
    jointIndex,
    motionFit,
    ...(anchorAliases ? { anchorAliases } : {}),
  };
  return { binding, joints, jointIndex, motionFit };
}

function makeBiped({ anchorId = 'seat', anchorAliases, pelvisLimits, implementations = ['habit', 'posture_cycle', 'social'] } = {}) {
  const joints = {};
  const names = [];
  const add = (name, parentId, x, y, z, overrides) => {
    const main = name === 'pelvis';
    joints[name] = { name, parentId, pivotLocal: [x, y, z], limits: jointLimits(name, main, overrides), main };
    names.push(name);
  };
  add('root', null, 0, 0, 0);
  add('pelvis', 'root', 0, 0.9, 0, pelvisLimits);
  add('torso', 'pelvis', 0, 0.14, 0);
  add('neck_0', 'torso', 0, 0.28, 0);
  add('head', 'neck_0', 0, 0.12, 0);
  add('jaw', 'head', 0, -0.04, 0.06);
  add('arm_L_upper', 'torso', -0.22, 0.24, 0);
  add('arm_L_lower', 'arm_L_upper', 0, -0.28, 0);
  add('arm_R_upper', 'torso', 0.22, 0.24, 0);
  add('arm_R_lower', 'arm_R_upper', 0, -0.28, 0);
  const contacts = ['L', 'R'].map((id) => {
    const s = id === 'L' ? -1 : 1;
    const chain = [`leg_${id}_upper`, `leg_${id}_lower`, `foot_${id}`];
    add(chain[0], 'pelvis', s * 0.12, 0, 0);
    add(chain[1], chain[0], 0, -0.4, 0);
    add(chain[2], chain[1], 0, -0.4, -0.02);
    return { id, chain, at: [0, -0.1, 0.02], up: UP, forward: FWD };
  });
  const motionFit = readMotionFit(
    {
      version: 1,
      preset: 'humanoid',
      contacts,
      anchors: [
        { id: anchorId, bone: 'pelvis', at: [0, -0.09, -0.04], up: UP, forward: FWD },
        { id: 'back', bone: 'torso', at: [0, 0.2, -0.12], up: UP, forward: FWD },
        { id: 'muzzle', bone: 'head', at: [0, -0.02, 0.12], up: UP, forward: FWD },
      ],
    },
    joints,
  );
  const jointIndex = Object.fromEntries(names.map((n, i) => [n, i]));
  return {
    binding: {
      archetype: 'biped',
      availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'sleep'],
      implementations,
      joints,
      jointIndex,
      motionFit,
      ...(anchorAliases ? { anchorAliases } : {}),
    },
    joints,
    jointIndex,
    motionFit,
  };
}

function makeBindingFromHandle(handle, extra = {}) {
  const names = Object.keys(handle.joints);
  const jointIndex = Object.fromEntries(names.map((n, i) => [n, i]));
  const binding = {
    archetype: handle.motionProfile?.archetype ?? handle.archetype,
    availableActions: [...handle.availableActions],
    implementations: ['habit', 'social', 'posture_cycle'],
    joints: handle.joints,
    jointIndex,
    ...(handle.motionFit ? { motionFit: handle.motionFit } : {}),
    ...extra,
  };
  return { binding, jointIndex, names };
}

function fkPoint(joints, rotationByName, bone, localAt, mainDelta = [0, 0, 0]) {
  const p = new Vector3(...localAt);
  let cur = bone;
  while (cur) {
    const j = joints[cur];
    const r = rotationByName[cur] ?? [0, 0, 0];
    p.applyEuler(new Euler(r[0], r[1], r[2], 'XYZ'));
    const pv = j.pivotLocal;
    p.add(new Vector3(pv.x ?? pv[0], pv.y ?? pv[1], pv.z ?? pv[2]));
    if (j.main) p.add(new Vector3(mainDelta[0], mainDelta[1], mainDelta[2]));
    cur = j.parentId;
  }
  return p;
}

function assertAllWithinLimits(binding, out, baseRotation = {}) {
  const joints = binding.joints;
  const byIdx = new Map(Object.entries(binding.jointIndex).map(([name, idx]) => [idx, name]));
  for (const call of out.calls) {
    assert.ok(Number.isInteger(call.jointIndex) && call.jointIndex >= 0);
    assert.ok(Number.isFinite(call.rx) && Number.isFinite(call.ry) && Number.isFinite(call.rz));
    assert.ok(Number.isFinite(call.weight) && call.weight > 0 && call.weight <= 1);
    const name = byIdx.get(call.jointIndex);
    assert.ok(name && name !== 'root', `unexpected or root jointIndex ${call.jointIndex}`);
    const lim = joints[name]?.limits;
    if (!lim) continue;
    const base = baseRotation[name] ?? [0, 0, 0];
    const x = base[0] + call.rx;
    const y = base[1] + call.ry;
    const z = base[2] + call.rz;
    assert.ok(x >= lim.rx[0] - 1e-9 && x <= lim.rx[1] + 1e-9, `${name}.rx=${x} outside [${lim.rx}]`);
    assert.ok(y >= lim.ry[0] - 1e-9 && y <= lim.ry[1] + 1e-9, `${name}.ry=${y} outside [${lim.ry}]`);
    assert.ok(z >= lim.rz[0] - 1e-9 && z <= lim.rz[1] + 1e-9, `${name}.rz=${z} outside [${lim.rz}]`);
    if (lim.bend != null) {
      assert.ok(Math.hypot(x, y) <= lim.bend + 1e-9, `${name} bend ${Math.hypot(x, y)} > ${lim.bend}`);
    }
  }
}

function assertNoRootMutation(handle, beforeRoot) {
  assert.deepEqual(
    { pos: { ...handle.joints.root.position }, rot: { ...handle.joints.root.rotation } },
    beforeRoot,
  );
}

test('single new named production export, zero new ForagePose/PostureCycle exports, and no reverse imports', () => {
  assert.deepEqual(Object.keys(habitModule), ['sampleHabitPose']);
  assert.deepEqual(Object.keys(forageModule), ['solveForage']);
  assert.deepEqual(Object.keys(postureModule), ['samplePosture']);

  for (const file of ['HabitPose.js', 'ForagePose.js', 'PostureCycle.js']) {
    const src = fs.readFileSync(path.join(MOTION_DIR, file), 'utf8');
    const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    for (const forbidden of [
      'CreatureMotionDriver',
      'FittedMotion',
      'VoxelV3RigKernel',
      'BodyBindings',
      'ActivityMatrix',
      'Math.random',
    ]) {
      assert.equal(code.includes(forbidden), false, `${file} must not reference ${forbidden}`);
    }
  }

  const { binding } = makeBiped();
  for (const key of ['look', 'speak', 'draw_bow', 'guard_shield', 'walk', 'idle', 'nonexistent_xyz', '__proto__', 'constructor', 'prototype']) {
    const out = makeOut();
    const res = sampleHabitPose({ key, binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null }, out);
    assert.equal(res.ok, false, key);
    assert.equal(out.calls.length, 0, key);
  }
});

test('all 27 habit primitives emit finite, limit-safe, distinct trajectories and respect enter(0)/exit(1)', () => {
  const { binding: quad, joints: qJoints, jointIndex: qIdx } = makeQuadruped({ jawRy: 0.14 });
  const { binding: biped } = makeBiped();
  const sipTarget = fkPoint(qJoints, { head: [0.22, 0, 0] }, 'head', [0, -0.07, 0.36]).toArray();
  const scratchPt = [0, 0.9, -0.2];
  const floorSurface = { at: [0, 0, 0], normal: UP, forward: FWD };
  const ceilingSurface = { at: [0, 2, 0], normal: DOWN, forward: FWD };

  // Build compact specialized fixtures for shell, wings, core, spine.
  const makeSimple = (archetype, boneList, extra = {}) => {
    const joints = {};
    const names = [];
    for (const [name, parentId, pivotLocal] of boneList) {
      joints[name] = { name, parentId, pivotLocal, limits: jointLimits(name, name === boneList[1]?.[0]) };
      names.push(name);
    }
    return {
      archetype,
      availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'swim', 'fly_flap'],
      implementations: ['habit', 'social'],
      joints,
      jointIndex: Object.fromEntries(names.map((n, i) => [n, i])),
      ...extra,
    };
  };

  const crab = makeSimple('crustacean_arachnid', [
    ['root', null, [0, 0, 0]],
    ['body', 'root', [0, 0.15, 0]],
    ['shell_0', 'body', [0, 0.08, 0]],
    ['leg_L1_upper', 'body', [-0.15, 0, 0.1]],
    ['leg_L1_lower', 'leg_L1_upper', [-0.1, -0.1, 0]],
    ['leg_R1_upper', 'body', [0.15, 0, 0.1]],
    ['leg_R1_lower', 'leg_R1_upper', [0.1, -0.1, 0]],
    ['leg_L2_upper', 'body', [-0.15, 0, -0.1]],
    ['leg_L2_lower', 'leg_L2_upper', [-0.1, -0.1, 0]],
    ['leg_R2_upper', 'body', [0.15, 0, -0.1]],
    ['leg_R2_lower', 'leg_R2_upper', [0.1, -0.1, 0]],
  ]);
  const bird = makeSimple('avian_winged', [
    ['root', null, [0, 0, 0]],
    ['torso', 'root', [0, 0.5, 0]],
    ['neck_0', 'torso', [0, 0.1, 0.1]],
    ['head', 'neck_0', [0, 0.1, 0.1]],
    ['tail_0', 'torso', [0, 0, -0.15]],
    ['wing_L_shoulder', 'torso', [-0.12, 0.05, 0]],
    ['wing_L_inner', 'wing_L_shoulder', [-0.18, 0, 0]],
    ['wing_L_wrist', 'wing_L_inner', [-0.18, 0, 0]],
    ['wing_L_tip', 'wing_L_wrist', [-0.14, 0, 0]],
    ['wing_R_shoulder', 'torso', [0.12, 0.05, 0]],
    ['wing_R_inner', 'wing_R_shoulder', [0.18, 0, 0]],
    ['wing_R_wrist', 'wing_R_inner', [0.18, 0, 0]],
    ['wing_R_tip', 'wing_R_wrist', [0.14, 0, 0]],
    ['leg_L_upper', 'torso', [-0.06, -0.1, 0]],
    ['leg_L_lower', 'leg_L_upper', [0, -0.2, 0]],
    ['leg_R_upper', 'torso', [0.06, -0.1, 0]],
    ['leg_R_lower', 'leg_R_upper', [0, -0.2, 0]],
  ]);
  const elemental = makeSimple('floating_ethereal', [
    ['root', null, [0, 0, 0]],
    ['torso', 'root', [0, 0.8, 0]],
    ['core', 'torso', [0, 0.1, 0]],
    ['tail_0', 'torso', [0, -0.2, 0]],
  ]);

  const cases = {
    sip: { binding: quad, targetLocal: sipTarget, surface: { at: sipTarget, normal: UP, forward: FWD }, u: 0.35 },
    chew: { binding: quad, context: { hasFood: true }, u: 0.3 },
    ruminate: { binding: quad, context: { hasFood: true }, u: 0.25 },
    peck: { binding: quad, targetLocal: sipTarget, surface: { at: sipTarget, normal: UP, forward: FWD }, u: 0.5 },
    root: { binding: quad, targetLocal: sipTarget, surface: { at: sipTarget, normal: UP, forward: FWD }, context: { environment: 'land' }, u: 0.25 },
    wake: { binding: biped, u: 0.5 },
    settle: { binding: quad, surface: floorSurface, context: { environment: 'land', hasSupport: true }, u: 0.5 },
    bask: { binding: bird, u: 0.25 },
    groom: { binding: biped, context: { environment: 'land' }, u: 0.3 },
    scratch: { binding: quad, targetLocal: scratchPt, surface: { at: scratchPt, normal: [1, 0, 0], forward: FWD }, u: 0.2 },
    startle: { binding: quad, targetLocal: [1, 0.8, 1], u: 0.15 },
    relax: { binding: quad, u: 0.4 },
    brace: { binding: biped, targetLocal: [0, 1, 2], u: 0.5 },
    huddle: { binding: quad, targetLocal: [0.6, 0.6, 0.2], u: 0.5 },
    pull: { binding: quad, context: { environment: 'land', hasLoad: true }, u: 0.3 },
    unload: { binding: biped, context: { environment: 'land', hasLoad: true }, u: 0.5 },
    refuse: { binding: quad, context: { environment: 'land' }, u: 0.2 },
    nest: { binding: bird, surface: floorSurface, context: { environment: 'land', nest: { id: 'n1' } }, u: 0.4 },
    hop: { binding: quad, surface: floorSurface, context: { environment: 'land', landing: [0, 0, 0.4] }, u: 0.45 },
    dig: { binding: biped, surface: floorSurface, context: { environment: 'land' }, u: 0.2 },
    shed: { binding: crab, context: { environment: 'land' }, u: 0.25 },
    weave: { binding: crab, targetLocal: [0.3, 0.3, 0.3], context: { environment: 'web', webAnchor: { id: 'w1' } }, u: 0.3 },
    hang: { binding: bird, surface: ceilingSurface, context: { environment: 'ceiling' }, u: 0.25 },
    fan: { binding: bird, u: 0.5 },
    coil: { binding: quad, u: 0.5 },
    drift: { binding: elemental, u: 0.25 },
    turn: { binding: quad, targetLocal: [1, 0.5, 0.5], u: 0.5 },
  };

  const habitKeys = Object.values(creatureVocabulary.primitives).filter((e) => e.solver === 'habit').map((e) => e.key);
  assert.equal(habitKeys.length, 27);
  assert.deepEqual(Object.keys(cases).sort(), [...habitKeys].sort());

  const signaturesByBinding = new Map();
  for (const [key, spec] of Object.entries(cases)) {
    const out = makeOut();
    const res = sampleHabitPose(
      { key, binding: spec.binding, basePose: null, phase: 'hold', u: spec.u, weight: 1, mask: null, targetLocal: spec.targetLocal, surface: spec.surface, context: spec.context },
      out,
    );
    assert.equal(res.ok, true, `${key} failed: ${res.reason}`);
    assert.ok(out.calls.length > 0, `${key} wrote zero deltas`);
    assertAllWithinLimits(spec.binding, out);

    // enter(0), exit(1), and weight=0 emit zero deltas.
    for (const [p, uu, w] of [['enter', 0, 1], ['exit', 1, 1], ['hold', spec.u, 0]]) {
      const zOut = makeOut();
      const zRes = sampleHabitPose(
        { key, binding: spec.binding, basePose: null, phase: p, u: uu, weight: w, mask: null, targetLocal: spec.targetLocal, surface: spec.surface, context: spec.context },
        zOut,
      );
      assert.equal(zRes.ok, true, `${key} ${p}(${uu}) w=${w} failed: ${zRes.reason}`);
      assert.equal(zOut.calls.length, 0, `${key} ${p}(${uu}) w=${w} should emit zero deltas`);
    }

    // Track trajectory fingerprint across three hold samples on same binding.
    const samples = [0.2, 0.5, 0.85].map((uu) => {
      const o = makeOut();
      sampleHabitPose(
        { key, binding: spec.binding, basePose: null, phase: 'hold', u: uu, weight: 1, mask: null, targetLocal: spec.targetLocal, surface: spec.surface, context: spec.context },
        o,
      );
      return o.calls.map((c) => `${c.jointIndex}:${c.rx.toFixed(4)},${c.ry.toFixed(4)},${c.rz.toFixed(4)}`).join('|');
    }).join(';;');
    let seen = signaturesByBinding.get(spec.binding);
    if (!seen) {
      seen = new Set();
      signaturesByBinding.set(spec.binding, seen);
    }
    assert.equal(seen.has(samples), false, `${key} collided with another primitive trajectory on the same rig`);
    seen.add(samples);
  }
  assert.ok(qIdx.root === 0);
});

test('muzzle-to-target CCD reach, explicit anchor alias mapping, residual and foot-slip rejection', () => {
  const { binding, joints, jointIndex, motionFit } = makeQuadruped();
  const target = fkPoint(joints, { neck_0: [0.18, 0, 0], head: [0.28, 0, 0] }, 'head', [0, -0.07, 0.36]).toArray();
  const out = makeOut();
  const res = sampleHabitPose(
    { key: 'sip', binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: target, surface: { at: target, normal: UP, forward: FWD } },
    out,
  );
  assert.equal(res.ok, true, res.reason);
  assert.equal(res.anchorId, 'muzzle');
  assert.ok(res.residualM <= 0.001, `residualM=${res.residualM}`);
  assert.equal(res.planted, true);

  // Independently verify FK muzzle hits target and all four feet stay planted.
  const rot = {};
  for (const [name, idx] of Object.entries(jointIndex)) {
    const [rx, ry, rz] = out.delta(idx);
    rot[name] = [rx, ry, rz];
  }
  const actualMuzzle = fkPoint(joints, rot, 'head', [0, -0.07, 0.36]);
  assert.ok(actualMuzzle.distanceTo(new Vector3(...target)) <= 0.001);
  for (const c of motionFit.contacts) {
    const restFoot = fkPoint(joints, {}, c.chain.at(-1), c.at);
    const nowFoot = fkPoint(joints, rot, c.chain.at(-1), c.at);
    assert.ok(restFoot.distanceTo(nowFoot) <= 0.001, `${c.id} drifted ${restFoot.distanceTo(nowFoot)}`);
  }

  // Unreachable target is rejected with residual_exceeded and zero writes.
  const farOut = makeOut();
  const farRes = sampleHabitPose(
    { key: 'sip', binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: [0, -3, 3], surface: { at: [0, -3, 3], normal: UP, forward: FWD } },
    farOut,
  );
  assert.equal(farRes.ok, false);
  assert.equal(farRes.reason, 'residual_exceeded');
  assert.equal(farRes.fallback, 'look');
  assert.ok(farRes.residualM > 2);
  assert.equal(farOut.calls.length, 0);

  // Masking out neck prevents reaching the target -> rejected after re-verification.
  const maskOut = makeOut();
  const maskRes = sampleHabitPose(
    { key: 'sip', binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: { neck: 0, head: 0, torso: 0 }, targetLocal: target, surface: { at: target, normal: UP, forward: FWD } },
    maskOut,
  );
  assert.equal(maskRes.ok, false);
  assert.equal(maskRes.reason, 'residual_exceeded');
  assert.equal(maskOut.calls.length, 0);

  // Masking out legs succeeds when neck and head alone can reach the target.
  const noLegsOut = makeOut();
  const noLegsRes = sampleHabitPose(
    { key: 'sip', binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: { legs: 0 }, targetLocal: target, surface: { at: target, normal: UP, forward: FWD } },
    noLegsOut,
  );
  assert.equal(noLegsRes.ok, true, noLegsRes.reason);
  const byIdx = new Map(Object.entries(jointIndex).map(([n, i]) => [i, n]));
  assert.equal(noLegsOut.calls.some((c) => /^(leg|hoof)_/.test(byIdx.get(c.jointIndex))), false);

  // Displaced support that a foot cannot reach triggers foot_slip_exceeded with zero writes.
  const slipSupports = motionFit.contacts.map((c) => ({
    id: c.id,
    stance: true,
    weight: 1,
    at: c.id === 'FL' ? [-0.22, -0.5, 0.35] : fkPoint(joints, {}, c.chain.at(-1), c.at).toArray(),
    normal: UP,
  }));
  const slipOut = makeOut();
  const slipRes = sampleHabitPose(
    { key: 'sip', binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: target, supports: slipSupports },
    slipOut,
  );
  assert.equal(slipRes.ok, false);
  assert.equal(slipRes.reason, 'foot_slip_exceeded');
  assert.equal(slipOut.calls.length, 0);

  // Explicit calibrated alias mapping (`snout` -> `muzzle`, `muzzle_tip` -> `muzzle`).
  for (const aliasId of ['snout', 'muzzle_tip', 'beak_tip', 'nose_tip']) {
    const unmapped = makeQuadruped({ anchorId: aliasId });
    const badOut = makeOut();
    const badRes = sampleHabitPose(
      { key: 'sip', binding: unmapped.binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: target },
      badOut,
    );
    assert.equal(badRes.ok, false, `${aliasId} should require explicit alias`);
    assert.equal(badRes.reason, 'missing_anchor');
    assert.equal(badOut.calls.length, 0);

    const mapped = makeQuadruped({ anchorId: aliasId, anchorAliases: { [aliasId]: 'muzzle' } });
    const okOut = makeOut();
    const okRes = sampleHabitPose(
      { key: 'sip', binding: mapped.binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: target },
      okOut,
    );
    assert.equal(okRes.ok, true, `${aliasId} with explicit alias failed: ${okRes.reason}`);
    assert.equal(okRes.anchorId, aliasId);
    assert.ok(okRes.residualM <= 0.001);
  }

  // `solveForage` with allowMain: false keeps mainDelta zero and supports non-deer `neck` in browseTime.
  const neckRig = makeQuadruped({ anchorId: 'muzzle_tip' });
  const direct = solveForage({
    fit: neckRig.motionFit,
    joints: neckRig.joints,
    pose: { mainDelta: [0, 0, 0], rotation: {} },
    target,
    normal: UP,
    anchorAliases: { muzzle_tip: 'muzzle' },
    allowMain: false,
  });
  assert.equal(direct.reachable, true);
  assert.equal(direct.anchorId, 'muzzle_tip');
  assert.deepEqual(direct.pose.mainDelta, [0, 0, 0]);
  const browse = solveForage({
    fit: neckRig.motionFit,
    joints: neckRig.joints,
    pose: { mainDelta: [0, 0, 0], rotation: {} },
    target,
    normal: UP,
    anchorAliases: { muzzle_tip: 'muzzle' },
    browseTime: 0.5,
  });
  assert.equal(browse.stage, 'lower');
  assert.ok(Number.isFinite(browse.residualM));

  // Unverified support is rejected with zero writes.
  const supOut = makeOut();
  const supRes = sampleHabitPose(
    {
      key: 'sip',
      binding,
      basePose: null,
      phase: 'hold',
      u: 0.5,
      weight: 1,
      mask: null,
      targetLocal: target,
      supports: [{ id: 'FL', stance: true, weight: 1, status: 'unverified' }],
    },
    supOut,
  );
  assert.equal(supRes.ok, false);
  assert.equal(supRes.reason, 'missing_support');
  assert.equal(supOut.calls.length, 0);
});

test('forage verification uses basePose mainDelta space and still rejects real foot slip', () => {
  const { binding, joints, jointIndex, motionFit } = makeQuadruped();
  const mainDelta = [0.05, -0.08, 0.04];
  const basePose = { mainDelta: [...mainDelta], rotation: { neck_0: [0.06, 0, 0] } };
  const target = fkPoint(joints, { neck_0: [0.22, 0.04, 0], head: [0.26, -0.02, 0] }, 'head', [0, -0.07, 0.36], mainDelta).toArray();

  // Stationary supporting feet with non-zero mainDelta pass without false foot_slip_exceeded.
  for (const key of ['sip', 'peck', 'root']) {
    const out = makeOut();
    const res = sampleHabitPose(
      { key, binding, basePose, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: target, surface: { at: target, normal: UP, forward: FWD } },
      out,
    );
    assert.equal(res.ok, true, `${key} failed with non-zero mainDelta: ${res.reason}`);
    assert.equal(res.planted, true, key);
    assert.ok(res.residualM <= 0.001, `${key} residualM=${res.residualM}`);
    assert.equal(res.footResiduals.length, motionFit.contacts.length, key);
    for (const fr of res.footResiduals) {
      assert.ok(fr.distanceM <= 0.001, `${key} ${fr.id} distanceM=${fr.distanceM}`);
    }
    if (key === 'sip') {
      const rot = {};
      for (const [name, idx] of Object.entries(jointIndex)) {
        const base = basePose.rotation[name] ?? [0, 0, 0];
        const [rx, ry, rz] = out.delta(idx);
        rot[name] = [base[0] + rx, base[1] + ry, base[2] + rz];
      }
      const actualMuzzle = fkPoint(joints, rot, 'head', [0, -0.07, 0.36], mainDelta);
      assert.ok(actualMuzzle.distanceTo(new Vector3(...target)) <= 0.001);
      for (const c of motionFit.contacts) {
        const restFoot = fkPoint(joints, basePose.rotation, c.chain.at(-1), c.at, mainDelta);
        const nowFoot = fkPoint(joints, rot, c.chain.at(-1), c.at, mainDelta);
        assert.ok(restFoot.distanceTo(nowFoot) <= 0.001, `${c.id} drifted ${restFoot.distanceTo(nowFoot)}`);
      }
    }
  }
  assert.deepEqual(basePose.mainDelta, mainDelta);

  // Explicit supports aligned to the mainDelta-shifted feet also pass.
  const alignedSupports = motionFit.contacts.map((c) => ({
    id: c.id,
    stance: true,
    weight: 1,
    at: fkPoint(joints, basePose.rotation, c.chain.at(-1), c.at, mainDelta).toArray(),
    normal: UP,
  }));
  const alignedOut = makeOut();
  const alignedRes = sampleHabitPose(
    { key: 'sip', binding, basePose, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: target, supports: alignedSupports },
    alignedOut,
  );
  assert.equal(alignedRes.ok, true, alignedRes.reason);
  assert.equal(alignedRes.planted, true);
  assert.ok(alignedRes.footResiduals.every((fr) => fr.distanceM <= 0.001));

  // Real slip just above the default 1 mm tolerance (2 mm drop across all four
  // extended legs, unreachable without main translation) is still rejected.
  const slipDownSupports = alignedSupports.map((s) => (
    { ...s, at: [s.at[0], s.at[1] - 0.002, s.at[2]] }
  ));
  const slipDownOut = makeOut();
  const slipDownRes = sampleHabitPose(
    { key: 'sip', binding, basePose, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: target, supports: slipDownSupports },
    slipDownOut,
  );
  assert.equal(slipDownRes.ok, false);
  assert.equal(slipDownRes.reason, 'foot_slip_exceeded');
  assert.equal(slipDownOut.calls.length, 0);
  const flDown = slipDownRes.footResiduals.find((fr) => fr.id === 'FL');
  assert.ok(flDown && flDown.distanceM > 0.001, `expected FL slip > 0.001, got ${flDown?.distanceM}`);

  // With legs masked out (so solveForage freezes loaded chains), verifyFrame catches a 2 mm lateral slip.
  const slipLatSupports = alignedSupports.map((s) => (
    s.id === 'FL' ? { ...s, at: [s.at[0] + 0.002, s.at[1], s.at[2]] } : s
  ));
  const slipLatOut = makeOut();
  const slipLatRes = sampleHabitPose(
    { key: 'sip', binding, basePose, phase: 'hold', u: 0.5, weight: 1, mask: { legs: 0 }, targetLocal: target, supports: slipLatSupports },
    slipLatOut,
  );
  assert.equal(slipLatRes.ok, false);
  assert.equal(slipLatRes.reason, 'foot_slip_exceeded');
  assert.equal(slipLatOut.calls.length, 0);
  const flLat = slipLatRes.footResiduals.find((fr) => fr.id === 'FL');
  assert.ok(flLat && flLat.distanceM > 0.001, `expected FL lateral slip > 0.001, got ${flLat?.distanceM}`);

  // Unshifted supports (from mainDelta = [0, 0, 0]) are rejected when legs are masked, proving mainDelta is applied.
  const unshiftedSupports = motionFit.contacts.map((c) => ({
    id: c.id,
    stance: true,
    weight: 1,
    at: fkPoint(joints, basePose.rotation, c.chain.at(-1), c.at).toArray(),
    normal: UP,
  }));
  const unshiftedOut = makeOut();
  const unshiftedRes = sampleHabitPose(
    { key: 'sip', binding, basePose, phase: 'hold', u: 0.5, weight: 1, mask: { legs: 0 }, targetLocal: target, supports: unshiftedSupports },
    unshiftedOut,
  );
  assert.equal(unshiftedRes.ok, false);
  assert.equal(unshiftedRes.reason, 'foot_slip_exceeded');
  assert.equal(unshiftedOut.calls.length, 0);
});

test('ruminate differs from chew and sip with lateral grinding, pause/swallow, and limit-safe fallback', () => {
  const { binding: rum, joints, jointIndex } = makeQuadruped({ jawRy: 0.14 });
  const waterTarget = fkPoint(joints, { neck_0: [0.3, 0, 0], head: [0.3, 0, 0] }, 'head', [0, -0.07, 0.36]).toArray();

  const rumBurst = makeOut();
  const rumBurstRes = sampleHabitPose({ key: 'ruminate', binding: rum, basePose: null, phase: 'hold', u: 0.25, weight: 1, mask: null, context: { hasFood: true } }, rumBurst);
  assert.equal(rumBurstRes.ok, true);
  assert.equal(rumBurstRes.stage, 'grind');
  assert.ok(Math.abs(rumBurst.delta(jointIndex.jaw)[1]) > 0.05, 'ruminate should grind jaw laterally when limits allow');

  const rumPause = makeOut();
  const rumPauseRes = sampleHabitPose({ key: 'ruminate', binding: rum, basePose: null, phase: 'hold', u: 0.94, weight: 1, mask: null, context: { hasFood: true } }, rumPause);
  assert.equal(rumPauseRes.ok, true);
  assert.equal(rumPauseRes.stage, 'pause');
  assert.ok(Math.abs(rumPause.delta(jointIndex.jaw)[0]) < 1e-3);
  assert.ok(Math.abs(rumPause.delta(jointIndex.jaw)[1]) < 1e-3);

  const rumSwallow = makeOut();
  const rumSwallowRes = sampleHabitPose({ key: 'ruminate', binding: rum, basePose: null, phase: 'hold', u: 0.78, weight: 1, mask: null, context: { hasFood: true } }, rumSwallow);
  assert.equal(rumSwallowRes.stage, 'swallow');
  assert.ok(rumSwallow.delta(jointIndex.neck_0)[0] > 0.04);

  const chewAtPause = makeOut();
  sampleHabitPose({ key: 'chew', binding: rum, basePose: null, phase: 'hold', u: 0.94, weight: 1, mask: null, context: { hasFood: true } }, chewAtPause);
  assert.ok(chewAtPause.delta(jointIndex.jaw)[0] > 0.02, 'chew continues vertically where ruminate pauses');
  assert.equal(chewAtPause.delta(jointIndex.jaw)[1], 0, 'chew has no lateral jaw grind');

  const sipOut = makeOut();
  sampleHabitPose({ key: 'sip', binding: rum, basePose: null, phase: 'hold', u: 0.25, weight: 1, mask: null, targetLocal: waterTarget }, sipOut);
  assert.ok(sipOut.delta(jointIndex.neck_0)[0] > 0.2, 'sip lowers neck to water target');
  assert.equal(sipOut.delta(jointIndex.jaw)[1], 0, 'sip has no lateral jaw grind');
  assert.ok(Math.abs(rumBurst.delta(jointIndex.neck_0)[0]) < 0.05, 'ruminate stays upright without lowering to water');

  // Default jaw.limits.ry = [0, 0]: lateral jaw stays clamped, flagged in diagnostics, still distinct from chew.
  const { binding: def, jointIndex: defIdx } = makeQuadruped({ jawRy: 0 });
  const defRum = makeOut();
  const defRumRes = sampleHabitPose({ key: 'ruminate', binding: def, basePose: null, phase: 'hold', u: 0.25, weight: 1, mask: null, context: { hasFood: true } }, defRum);
  assert.equal(defRumRes.ok, true);
  assert.equal(defRumRes.diagnostics?.lateralJawClamped, true);
  assert.equal(defRum.delta(defIdx.jaw)[1], 0);
  assert.ok(Math.abs(defRum.delta(defIdx.head)[2]) > 0.01);

  // Missing food rejects chew and ruminate.
  for (const key of ['chew', 'ruminate']) {
    const o = makeOut();
    const r = sampleHabitPose({ key, binding: rum, basePose: null, phase: 'hold', u: 0.3, weight: 1, mask: null, context: { hasFood: false } }, o);
    assert.equal(r.ok, false);
    assert.equal(r.reason, 'missing_food');
    assert.equal(o.calls.length, 0);
  }
});

test('real bat wing chain fan/hang, duplicate bilateral wing rejection, and no horn-to-wing inference', () => {
  const bat = pickEntry(batMod).buildVisual({ lodLevel: 1 });
  try {
    const beforeRoot = { pos: { ...bat.joints.root.position }, rot: { ...bat.joints.root.rotation } };
    const { binding, jointIndex } = makeBindingFromHandle(bat);
    const fanOut = makeOut();
    const fanRes = sampleHabitPose({ key: 'fan', binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null }, fanOut);
    assert.equal(fanRes.ok, true, fanRes.reason);
    assert.ok(fanRes.usedChains.includes('wings'));
    for (const seg of ['shoulder', 'inner', 'wrist', 'tip']) {
      const l = fanOut.delta(jointIndex[`wing_L_${seg}`])[2];
      const r = fanOut.delta(jointIndex[`wing_R_${seg}`])[2];
      assert.ok(l !== 0 && r !== 0, `wing ${seg} should move`);
      assert.ok(l * r < 0, `wing ${seg} should flare symmetrically`);
    }
    assertAllWithinLimits(binding, fanOut);

    // Hang succeeds with ceiling downward normal, rejects upward floor normal and missing support.
    const hangOut = makeOut();
    const hangRes = sampleHabitPose(
      { key: 'hang', binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, surface: { at: [0, 2, 0], normal: DOWN, forward: FWD }, context: { environment: 'ceiling' } },
      hangOut,
    );
    assert.equal(hangRes.ok, true, hangRes.reason);
    assert.ok(hangOut.delta(jointIndex.leg_BL_upper)[0] > 0);
    assertAllWithinLimits(binding, hangOut);

    const floorHangOut = makeOut();
    const floorHangRes = sampleHabitPose(
      { key: 'hang', binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, surface: { at: [0, 0, 0], normal: UP, forward: FWD }, context: { environment: 'ceiling' } },
      floorHangOut,
    );
    assert.equal(floorHangRes.ok, false);
    assert.equal(floorHangRes.reason, 'invalid_ceiling_surface');
    assert.equal(floorHangOut.calls.length, 0);

    const noSupOut = makeOut();
    const noSupRes = sampleHabitPose(
      { key: 'hang', binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, context: { environment: 'air' } },
      noSupOut,
    );
    assert.equal(noSupRes.ok, false);
    assert.equal(noSupRes.reason, 'missing_support');
    assert.equal(noSupRes.fallback, 'fly_flap');
    assert.equal(noSupOut.calls.length, 0);

    // Duplicate bilateral wing bone is rejected.
    const dupBinding = {
      ...binding,
      chains: { wing_L: ['wing_L_shoulder'], wing_R: ['wing_L_shoulder'] },
    };
    const dupOut = makeOut();
    const dupRes = sampleHabitPose({ key: 'fan', binding: dupBinding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null }, dupOut);
    assert.equal(dupRes.ok, false);
    assert.equal(dupRes.reason, 'duplicate_bilateral_bone');
    assert.equal(dupOut.calls.length, 0);

    // Broken wing is rejected.
    const brokenOut = makeOut();
    const brokenRes = sampleHabitPose({ key: 'fan', binding: { ...binding, brokenParts: ['wing_L'] }, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null }, brokenOut);
    assert.equal(brokenRes.ok, false);
    assert.equal(brokenRes.reason, 'broken_limb');
    assert.equal(brokenOut.calls.length, 0);

    assertNoRootMutation(bat, beforeRoot);
  } finally {
    bat.dispose();
  }

  // Horned biped (dragonkin-style) without wing joints must not be granted `fan`.
  const horned = makeBiped();
  horned.joints.horn_L = { name: 'horn_L', parentId: 'head', pivotLocal: [-0.05, 0.1, 0], limits: jointLimits('horn_L', false) };
  horned.joints.horn_R = { name: 'horn_R', parentId: 'head', pivotLocal: [0.05, 0.1, 0], limits: jointLimits('horn_R', false) };
  horned.binding.jointIndex.horn_L = Object.keys(horned.binding.jointIndex).length;
  horned.binding.jointIndex.horn_R = Object.keys(horned.binding.jointIndex).length;
  const hOut = makeOut();
  const hRes = sampleHabitPose({ key: 'fan', binding: horned.binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null }, hOut);
  assert.equal(hRes.ok, false);
  assert.equal(hRes.reason, 'missing_chain');
  assert.equal(hRes.fallback, 'brace');
  assert.equal(hOut.calls.length, 0);
});

test('real slime floating core drift succeeds and non-core biped rejects drift', () => {
  const slime = pickEntry(slimeMod).buildVisual({ lodLevel: 1 });
  try {
    const beforeRoot = { pos: { ...slime.joints.root.position }, rot: { ...slime.joints.root.rotation } };
    const { binding, jointIndex } = makeBindingFromHandle(slime);
    const out = makeOut();
    const res = sampleHabitPose({ key: 'drift', binding, basePose: null, phase: 'hold', u: 0.25, weight: 1, mask: null }, out);
    assert.equal(res.ok, true, res.reason);
    assert.ok(res.usedChains.includes('core'));
    assert.ok(Math.hypot(...out.delta(jointIndex.core).slice(0, 3)) > 0.05);
    assertAllWithinLimits(binding, out);
    assertNoRootMutation(slime, beforeRoot);
  } finally {
    slime.dispose();
  }

  const { binding: biped } = makeBiped();
  const out = makeOut();
  const res = sampleHabitPose({ key: 'drift', binding: biped, basePose: null, phase: 'hold', u: 0.25, weight: 1, mask: null }, out);
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'missing_chain');
  assert.equal(out.calls.length, 0);
});

test('exemplar: real frog land hop compresses, pushes off, tucks, recovers, and exits to swim on water', () => {
  const frog = pickEntry(frogMod).buildVisual({ lodLevel: 1 });
  try {
    const beforeRoot = { pos: { ...frog.joints.root.position }, rot: { ...frog.joints.root.rotation } };
    const { binding, jointIndex } = makeBindingFromHandle(frog, {
      availableActions: [...new Set([...frog.availableActions, 'swim'])],
    });
    const floor = { at: [0, 0, 0], normal: UP, forward: FWD };
    const sample = (phase, u) => {
      const o = makeOut();
      const r = sampleHabitPose(
        { key: 'hop', binding, basePose: null, phase, u, weight: 1, mask: null, surface: floor, context: { environment: 'land', landing: [0, 0, 0.35] } },
        o,
      );
      return { r, o };
    };

    const compress = sample('enter', 1);
    const holdStart = sample('hold', 0);
    const push = sample('hold', 0.45);
    const tuck = sample('hold', 1);
    const exitStart = sample('exit', 0);
    const recover = sample('exit', 1);

    assert.equal(compress.r.ok, true, compress.r.reason);
    assert.equal(compress.r.stage, 'compress');
    assert.equal(push.r.stage, 'push');
    assert.equal(tuck.r.stage, 'tuck');
    assert.equal(recover.r.stage, 'recover');
    assert.equal(recover.r.done, true);

    const bl = jointIndex.leg_BL_upper;
    assert.ok(compress.o.delta(bl)[0] < -0.5, 'hind leg compresses in enter');
    assert.ok(push.o.delta(bl)[0] > 0.5, 'hind leg extends during push-off');
    assert.ok(tuck.o.delta(bl)[0] < -0.2, 'hind leg tucks in late hold');
    assert.equal(recover.o.calls.length, 0, 'recover returns cleanly to zero at exit(1)');

    // Exact continuity across phase boundaries.
    assert.deepEqual(compress.o.calls, holdStart.o.calls);
    assert.deepEqual(tuck.o.calls, exitStart.o.calls);

    // Entering water exits hop and falls back to swim.
    for (const ctx of [{ environment: 'water', landing: [0, 0, 0.3] }, { environment: 'land', landing: [0, 0, 0.3], enteredWater: true }]) {
      const wOut = makeOut();
      const wRes = sampleHabitPose({ key: 'hop', binding, basePose: null, phase: 'hold', u: 0.4, weight: 1, mask: null, context: ctx }, wOut);
      assert.equal(wRes.ok, false);
      assert.equal(wRes.reason, 'entered_water');
      assert.equal(wRes.exit, true);
      assert.equal(wRes.resetPose, true);
      assert.equal(wRes.fallback, 'swim');
      assert.equal(wOut.calls.length, 0);
    }

    // Missing landing receipt or missing ground is rejected.
    const noLand = makeOut();
    assert.equal(
      sampleHabitPose({ key: 'hop', binding, basePose: null, phase: 'enter', u: 0.5, weight: 1, mask: null, surface: floor, context: { environment: 'land' } }, noLand).reason,
      'missing_landing',
    );
    assert.equal(noLand.calls.length, 0);

    const noGround = makeOut();
    assert.equal(
      sampleHabitPose({ key: 'hop', binding, basePose: null, phase: 'enter', u: 0.5, weight: 1, mask: null, surface: null, context: { environment: 'land', landing: [0, 0, 0.3] } }, noGround).reason,
      'missing_support',
    );
    assert.equal(noGround.calls.length, 0);

    assertAllWithinLimits(binding, push.o);
    assertNoRootMutation(frog, beforeRoot);
  } finally {
    frog.dispose();
  }
});

test('exemplar: real fish turn and real spider weave use disjoint bone chains', () => {
  const fish = pickEntry(fishMod).buildVisual({ lodLevel: 1 });
  const spider = pickEntry(spiderMod).buildVisual({ lodLevel: 1 });
  try {
    const fBind = makeBindingFromHandle(fish, { anchorAliases: { snout: 'muzzle' } });
    const fOut = makeOut();
    const fRes = sampleHabitPose(
      { key: 'turn', binding: fBind.binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: [1, 0, 0.5], context: { environment: 'water' } },
      fOut,
    );
    assert.equal(fRes.ok, true, fRes.reason);
    const fNames = new Set(fOut.calls.map((c) => fBind.names[c.jointIndex]));
    assert.ok(fNames.has('tail_fin') && fNames.has('spine_3') && fNames.has('head'));
    assert.equal([...fNames].some((n) => n.startsWith('leg_')), false);
    assertAllWithinLimits(fBind.binding, fOut);

    // Fish snout -> muzzle explicit alias also works for peck on a gel-base rig.
    const snoutAnchor = fish.motionFit.anchors.find((a) => a.id === 'snout');
    const peckTarget = fkPoint(fish.joints, { head: [0.15, 0.1, 0] }, 'head', snoutAnchor.at).toArray();
    const pOut = makeOut();
    const pRes = sampleHabitPose(
      { key: 'peck', binding: fBind.binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: peckTarget },
      pOut,
    );
    assert.equal(pRes.ok, true, pRes.reason);
    assert.equal(pRes.anchorId, 'snout');
    assert.ok(pRes.residualM <= 0.001);

    const sBind = makeBindingFromHandle(spider);
    const sOut = makeOut();
    const sRes = sampleHabitPose(
      { key: 'weave', binding: sBind.binding, basePose: null, phase: 'hold', u: 0.2, weight: 1, mask: null, targetLocal: [0.3, 0.2, 0.4], context: { environment: 'web', webAnchor: { id: 'strand_1' } } },
      sOut,
    );
    assert.equal(sRes.ok, true, sRes.reason);
    const sNames = new Set(sOut.calls.map((c) => sBind.names[c.jointIndex]));
    assert.equal([...sNames].some((n) => n.startsWith('spine_') || n === 'tail_fin'), false);
    const leg1 = sOut.delta(sBind.jointIndex.leg_L_1_upper)[0];
    const leg2 = sOut.delta(sBind.jointIndex.leg_L_2_upper)[0];
    const leg3 = sOut.delta(sBind.jointIndex.leg_L_3_upper)[0];
    assert.ok(Math.abs(leg1 - leg2) > 0.02 || Math.abs(leg2 - leg3) > 0.02, 'spider legs should probe sequentially with staggered phase');
    assertAllWithinLimits(sBind.binding, sOut);

    // Spider weave rejects missing web anchor.
    const noWeb = makeOut();
    assert.equal(
      sampleHabitPose({ key: 'weave', binding: sBind.binding, basePose: null, phase: 'hold', u: 0.2, weight: 1, mask: null, context: { environment: 'web' } }, noWeb).reason,
      'missing_anchor',
    );
    assert.equal(noWeb.calls.length, 0);
  } finally {
    fish.dispose();
    spider.dispose();
  }
});

test('PostureCycle alias mapping, saddle exclusion, preview gauge rejection, and limit residual check', () => {
  const seatSurface = { at: [0, 0.45, -0.2], normal: UP, forward: FWD };
  const gaugeSurface = { ...seatSurface, previewGauge: true };

  // Preview gauge rejected unless allowPreviewGauge: true.
  const base = makeBiped();
  assert.deepEqual(
    samplePosture({ fit: base.motionFit, key: 'sit', stage: 'hold', u: 1, surface: gaugeSurface, joints: base.joints }),
    { ok: false, reason: 'preview_only_surface' },
  );
  assert.equal(
    samplePosture({ fit: base.motionFit, key: 'sit', stage: 'hold', u: 1, surface: gaugeSurface, joints: base.joints, allowPreviewGauge: true }).ok,
    true,
  );

  // Explicit `saddle -> seat` alias is always rejected so mounts never authorize sit.
  const saddleRig = makeBiped({ anchorId: 'saddle', anchorAliases: { saddle: 'seat' } });
  assert.deepEqual(
    samplePosture({ fit: saddleRig.motionFit, key: 'sit', stage: 'hold', u: 1, surface: seatSurface, joints: saddleRig.joints, anchorAliases: { saddle: 'seat' } }),
    { ok: false, reason: 'disallowed_anchor_alias' },
  );
  const sadOut = makeOut();
  assert.equal(
    sampleHabitPose({ key: 'sit', binding: saddleRig.binding, basePose: null, phase: 'hold', u: 1, weight: 1, mask: null, surface: seatSurface }, sadOut).reason,
    'disallowed_anchor_alias',
  );
  assert.equal(sadOut.calls.length, 0);

  // Valid explicit alias `bench_seat -> seat` works in both samplePosture and sampleHabitPose.
  const benchRig = makeBiped({ anchorId: 'bench_seat', anchorAliases: { bench_seat: 'seat' } });
  const benchRes = sampleHabitPose(
    { key: 'sit', binding: benchRig.binding, basePose: null, phase: 'hold', u: 1, weight: 1, mask: null, surface: seatSurface },
    makeOut(),
  );
  assert.equal(benchRes.ok, true, benchRes.reason);

  // Locked pelvis on tilted seat causes residual rejection when maxResidualM is supplied.
  const locked = makeBiped({ pelvisLimits: { rx: [0, 0], ry: [0, 0], rz: [0, 0] } });
  const tilted = { at: [0, 0.45, -0.2], normal: [0.6, 0.8, 0], forward: FWD };
  const rej = samplePosture({ fit: locked.motionFit, key: 'sit', stage: 'hold', u: 1, surface: tilted, joints: locked.joints, maxResidualM: 0.001 });
  assert.equal(rej.ok, false);
  assert.equal(rej.reason, 'residual_exceeded');
  assert.ok(rej.residualM > 0.001);
});

test('missing ground, preview gauge, form-change exit, mask formats, caching, determinism, and immutability', () => {
  const { binding, jointIndex } = makeQuadruped({ jawRy: 0.14 });
  const snapshot = structuredClone({
    key: 'chew',
    binding: { ...binding, formId: 'wolf_base', revision: 3 },
    basePose: { mainDelta: [0, 0, 0], rotation: { head: [0.05, 0, 0] } },
    phase: 'hold',
    u: 0.35,
    weight: 0.8,
    mask: { legs: 0 },
    context: { hasFood: true },
  });
  const frozenBinding = Object.freeze({ ...snapshot.binding });
  const out1 = makeOut();
  const out2 = makeOut();
  const r1 = sampleHabitPose({ ...snapshot, binding: frozenBinding }, out1);
  const r2 = sampleHabitPose({ ...snapshot, binding: frozenBinding }, out2);
  assert.equal(r1.ok, true);
  assert.deepEqual(out1.calls, out2.calls);
  assert.deepEqual(r1, r2);

  // Input immutability.
  const before = structuredClone(snapshot);
  sampleHabitPose(snapshot, makeOut());
  assert.deepEqual(snapshot, before);

  // Phase stagger is deterministic and alters loop oscillation.
  const st1 = makeOut();
  const st2 = makeOut();
  sampleHabitPose({ key: 'chew', binding: frozenBinding, basePose: null, phase: 'hold', u: 0.25, phaseRad: 0, weight: 1, mask: null, context: { hasFood: true } }, st1);
  sampleHabitPose({ key: 'chew', binding: frozenBinding, basePose: null, phase: 'hold', u: 0.25, phaseRad: Math.PI / 2, weight: 1, mask: null, context: { hasFood: true } }, st2);
  assert.notEqual(st1.delta(jointIndex.jaw)[0], st2.delta(jointIndex.jaw)[0]);

  // Missing ground rejects settle and dig.
  for (const [key, extra] of [
    ['settle', { surface: null }],
    ['settle', { context: { hasSupport: false } }],
    ['settle', { surface: { at: [0, 0, 0], normal: UP, status: 'unverified' } }],
    ['settle', { context: { environment: 'air' } }],
    ['dig', { surface: null }],
    ['dig', { surface: { at: [0, 0, 0], normal: UP, previewGauge: true } }],
  ]) {
    const o = makeOut();
    const r = sampleHabitPose({ key, binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, ...extra }, o);
    assert.equal(r.ok, false, `${key} ${JSON.stringify(extra)}`);
    assert.equal(o.calls.length, 0);
  }

  // Form-change / revision mismatch / disposal / interruption exit cleanly with zero writes.
  for (const [extra, expectedReason] of [
    [{ formChanged: true }, 'form_change'],
    [{ exitReason: 'form_change' }, 'form_change'],
    [{ expectedFormId: 'werewolf_shifted' }, 'form_change'],
    [{ expectedRevision: 99 }, 'form_change'],
    [{ disposed: true }, 'despawn'],
    [{ interrupted: true }, 'interrupted'],
    [{ damaged: true }, 'damage'],
  ]) {
    const o = makeOut();
    const r = sampleHabitPose({ key: 'chew', binding: frozenBinding, basePose: null, phase: 'hold', u: 0.4, weight: 1, mask: null, context: { hasFood: true }, ...extra }, o);
    assert.equal(r.ok, false);
    assert.equal(r.reason, expectedReason);
    assert.equal(r.exit, true);
    assert.equal(r.resetPose, true);
    assert.equal(o.calls.length, 0);
  }

  // Explicit implementations: [] is rejected.
  const noImpl = makeOut();
  assert.equal(
    sampleHabitPose({ key: 'chew', binding: { ...binding, implementations: [] }, basePose: null, phase: 'hold', u: 0.4, weight: 1, mask: null, context: { hasFood: true } }, noImpl).reason,
    'unregistered_implementation',
  );
  assert.equal(noImpl.calls.length, 0);

  // Mask formats and masked_out rejection.
  const allowJaw = makeOut();
  assert.equal(
    sampleHabitPose({ key: 'chew', binding, basePose: null, phase: 'hold', u: 0.3, weight: 1, mask: new Set(['jaw']), context: { hasFood: true } }, allowJaw).ok,
    true,
  );
  assert.deepEqual(allowJaw.calls.map((c) => c.jointIndex), [jointIndex.jaw]);

  const emptyMask = makeOut();
  assert.equal(
    sampleHabitPose({ key: 'chew', binding, basePose: null, phase: 'hold', u: 0.3, weight: 1, mask: [], context: { hasFood: true } }, emptyMask).reason,
    'masked_out',
  );
  assert.equal(emptyMask.calls.length, 0);

  // Timeline derivation without explicit phase/u.
  const tlOut = makeOut();
  const tlRes = sampleHabitPose({
    key: 'chew',
    binding,
    basePose: null,
    timeline: { startMs: 1000, activeAtMs: 1200, recoverAtMs: 2000, endMs: 2200, elapsedMs: 600 },
    weight: 1,
    mask: null,
    context: { hasFood: true },
  }, tlOut);
  assert.equal(tlRes.ok, true);
  assert.equal(tlRes.phase, 'hold');
  assert.equal(tlRes.u, 0.5);

  // Malformed inputs reject without throwing.
  for (const bad of [
    null,
    { key: 'chew', binding, phase: 'bogus', u: 0.5, weight: 1 },
    { key: 'chew', binding, phase: 'hold', u: 1.5, weight: 1 },
    { key: 'chew', binding, phase: 'hold', u: NaN, weight: 1 },
    { key: 'chew', binding, phase: 'hold', u: 0.5, weight: -0.1 },
    { key: 'chew', binding, phase: 'hold', u: 0.5, weight: 1.1 },
    { key: 'chew', binding, phase: 'hold', u: 0.5, weight: 1, targetLocal: [NaN, 0, 0] },
    { key: 'chew', binding, phase: 'hold', u: 0.5, weight: 1, surface: { at: [0, 0, 0], normal: [0, 0, 0] } },
    { key: 'chew', binding, phase: 'hold', u: 0.5, weight: 1, mask: [2] },
    { key: 'chew', binding, phase: 'hold', u: 0.5, weight: 1, basePose: { rotation: { head: [NaN, 0, 0] } } },
  ]) {
    const o = makeOut();
    assert.equal(sampleHabitPose(bad, o).ok, false);
    assert.equal(o.calls.length, 0);
  }
  assert.equal(sampleHabitPose({ key: 'chew', binding, phase: 'hold', u: 0.5, weight: 1 }, null).reason, 'invalid_output');
});
