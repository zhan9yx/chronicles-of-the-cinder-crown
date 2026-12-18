import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Euler, Matrix4, Vector3 } from 'three';

import * as habitModule from '../src/core/creature_motion/HabitPose.js';
import * as fittedModule from '../src/core/creature_motion/FittedMotion.js';
import { sampleHabitPose } from '../src/core/creature_motion/HabitPose.js';
import { createFittedMotion } from '../src/core/creature_motion/FittedMotion.js';
import { poseWorldByBone, solveGroundPose } from '../src/core/creature_motion/ContactSolve.js';
import { resolveSupportTargets } from '../src/core/creature_motion/SupportTargets.js';
import { jointLimits } from '../src/core/creature_motion/JointConstraints.js';
import { readMotionFit } from '../src/core/creature_motion/MotionFit.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { familyBindings } from '../src/core/creature_motion/FamilyBindings.js';

import { ASSET_ENTRY as boarfolkBase } from '../src/content/packs/fauna/creature_families_expansion/fam_boarfolk_base.js';
import { ASSET_ENTRY as boarfolkElite } from '../src/content/packs/fauna/creature_families_expansion/fam_boarfolk_elite.js';
import { ASSET_ENTRY as trollBase } from '../src/content/packs/fauna/creature_families_expansion/fam_troll_base.js';
import { ASSET_ENTRY as skeletonWarden } from '../src/content/packs/fauna/creature_families_core/b6_p2_skeleton_crypt_warden.js';
import { ASSET_ENTRY as pondFrog } from '../src/content/packs/fauna/b6_p2_pond_green_frog.js';
import { ASSET_ENTRY as wildlifeFrog } from '../src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_frog.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const UP = [0, 1, 0];
const FWD = [0, 0, 1];
const IDENTITY = new Matrix4().elements;
const FLAT = ([x, , z]) => ({ at: [x, 0, z], normal: UP });
const ONE_MM = 0.001;
const compiledFamilyBindings = compileBodyBindings(familyBindings);

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}

function makeOut() {
  const calls = [];
  const byIndex = new Map();
  return {
    calls,
    add(jointIndex, rx, ry, rz, weight) {
      calls.push({ jointIndex, rx, ry, rz, weight });
      byIndex.set(jointIndex, [rx, ry, rz, weight]);
    },
    delta(jointIndex) {
      return byIndex.get(jointIndex) ?? [0, 0, 0, 0];
    },
    has(jointIndex) {
      return byIndex.has(jointIndex);
    },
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
  return { binding, names, jointIndex };
}

function readBackWorld({ joints, pose, actorWorld = IDENTITY }) {
  const source = Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
  const rootMat = new Matrix4().fromArray(actorWorld);
  const out = Object.create(null);
  const visit = (id) => {
    if (out[id]) return out[id];
    const { pivotLocal: p, parentId, main } = source[id];
    const r = pose.rotation[id] ?? [0, 0, 0];
    const local = new Matrix4().makeRotationFromEuler(new Euler(r[0], r[1], r[2], 'XYZ'));
    const v = new Vector3(p.x ?? p[0], p.y ?? p[1], p.z ?? p[2]);
    if (main) v.add(new Vector3(pose.mainDelta[0], pose.mainDelta[1], pose.mainDelta[2]));
    const parentMat = parentId == null || !source[parentId] ? rootMat : visit(parentId);
    out[id] = local.setPosition(v).premultiply(parentMat);
    return out[id];
  };
  for (const id of Object.keys(source)) visit(id);
  return out;
}

function snapHandlePose(handle) {
  const main = Object.values(handle.joints).find((j) => j.main);
  const mainDelta = main
    ? [
        main.position.x - main.pivotLocal.x,
        main.position.y - main.pivotLocal.y,
        main.position.z - main.pivotLocal.z,
      ]
    : [0, 0, 0];
  const rotation = Object.create(null);
  for (const [name, j] of Object.entries(handle.joints)) {
    rotation[name] = [j.rotation.x, j.rotation.y, j.rotation.z];
  }
  return { mainDelta, rotation };
}

function assertFootPadsPlanted(handle, supports, actorWorld = IDENTITY, maxDriftM = ONE_MM, label = '') {
  const pose = snapHandlePose(handle);
  const world = readBackWorld({ joints: handle.joints, pose, actorWorld });
  for (const row of supports) {
    if (!row.stance || !(row.weight > 0) || !row.at || row.status === 'unverified') continue;
    const contact = handle.motionFit.contacts.find((c) => c.id === row.id);
    assert.ok(contact, `${label} missing contact ${row.id}`);
    const endBone = contact.chain[contact.chain.length - 1];
    const pad = new Vector3(...contact.at).applyMatrix4(world[endBone]);
    const target = new Vector3(...row.at);
    const drift = pad.distanceTo(target);
    assert.ok(
      Number.isFinite(drift) && drift <= maxDriftM + 1e-9,
      `${label} ${row.id} foot pad drift ${(drift * 1000).toFixed(4)} mm > ${(maxDriftM * 1000).toFixed(4)} mm`,
    );
  }
}

function assertRootLocked(handle, expectedPos, label = '') {
  assert.deepEqual(
    [handle.joints.root.position.x, handle.joints.root.position.y, handle.joints.root.position.z],
    expectedPos,
    `${label} root position mutated`,
  );
  assert.deepEqual(
    [handle.joints.root.rotation.x, handle.joints.root.rotation.y, handle.joints.root.rotation.z],
    [0, 0, 0],
    `${label} root rotation mutated`,
  );
}

function assertWithinLimits(joints, rotation, tol = 1e-9, label = '') {
  for (const [name, angles] of Object.entries(rotation)) {
    const j = joints[name];
    if (!j || name === 'root') continue;
    for (const a of angles) assert.ok(Number.isFinite(a), `${label} ${name} non-finite`);
    const lim = j.limits;
    if (!lim) continue;
    assert.ok(angles[0] >= lim.rx[0] - tol && angles[0] <= lim.rx[1] + tol, `${label} ${name}.rx=${angles[0]}`);
    assert.ok(angles[1] >= lim.ry[0] - tol && angles[1] <= lim.ry[1] + tol, `${label} ${name}.ry=${angles[1]}`);
    assert.ok(angles[2] >= lim.rz[0] - tol && angles[2] <= lim.rz[1] + tol, `${label} ${name}.rz=${angles[2]}`);
    if (lim.bend != null) {
      assert.ok(Math.hypot(angles[0], angles[1]) <= lim.bend + tol, `${label} ${name} bend=${Math.hypot(angles[0], angles[1])}`);
    }
  }
}

function makeSyntheticBiped({ withTorso = false, withSpine = false, withSeat = false, withBack = false, withMuzzle = false, lowerLimits = { rx: [-0.18, 0.98], ry: [-0.16, 0.16], rz: [-0.16, 0.16] } } = {}) {
  const joints = {};
  const names = [];
  const add = (name, parentId, x, y, z, overrides, isMain = false) => {
    joints[name] = {
      name,
      parentId,
      pivotLocal: { x, y, z },
      position: { x, y, z },
      rotation: { x: 0, y: 0, z: 0 },
      limits: jointLimits(name, isMain, overrides),
      main: isMain,
    };
    names.push(name);
  };
  add('root', null, 0, 0, 0);
  add('pelvis', 'root', 0, 0.684, 0, { rx: [-0.34, 0.36], ry: [-0.32, 0.32], rz: [-0.24, 0.24] }, true);
  let upperParent = 'pelvis';
  if (withTorso) {
    add('torso', 'pelvis', 0, 0.114, 0, { rx: [-0.32, 0.36], ry: [-0.38, 0.38], rz: [-0.24, 0.24], bend: 0.45 });
    upperParent = 'torso';
  } else if (withSpine) {
    add('spine_0', 'pelvis', 0, 0.114, 0, { rx: [-0.32, 0.36], ry: [-0.38, 0.38], rz: [-0.24, 0.24], bend: 0.45 });
    upperParent = 'spine_0';
  }
  add('neck', upperParent, 0, 0.16, 0, { rx: [-0.32, 0.44], ry: [-0.46, 0.46], rz: [-0.22, 0.22] });
  add('head', 'neck', 0, 0.12, 0.02, { rx: [-0.36, 0.46], ry: [-0.52, 0.52], rz: [-0.24, 0.24] });
  add('ear_L', 'head', -0.09, 0.08, 0);
  add('ear_R', 'head', 0.09, 0.08, 0);
  for (const id of ['L', 'R']) {
    const s = id === 'L' ? -1 : 1;
    add(`leg_${id}_upper`, 'pelvis', s * 0.152, -0.019, 0, { rx: [-0.88, 0.78], ry: [-0.24, 0.24], rz: [-0.22, 0.22] });
    add(`leg_${id}_lower`, `leg_${id}_upper`, 0, -0.323, 0, lowerLimits);
  }
  const contacts = ['L', 'R'].map((id) => ({
    id,
    chain: [`leg_${id}_upper`, `leg_${id}_lower`],
    at: [0, -0.342, 0.019],
    up: UP,
    forward: FWD,
  }));
  const anchors = [];
  if (withSeat) anchors.push({ id: 'seat', bone: 'pelvis', at: [0, -0.06, -0.03], up: UP, forward: FWD });
  if (withBack) anchors.push({ id: 'back', bone: 'pelvis', at: [0, 0, -0.08], up: UP, forward: FWD });
  if (withMuzzle) anchors.push({ id: 'muzzle', bone: 'head', at: [0, -0.02, 0.12], up: UP, forward: FWD });
  const fit = readMotionFit({ version: 1, preset: 'humanoid', contacts, anchors }, joints);
  const jointIndex = Object.fromEntries(names.map((n, i) => [n, i]));
  const binding = {
    archetype: 'biped',
    availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'graze', 'sleep'],
    implementations: ['habit', 'posture_cycle', 'social'],
    joints,
    jointIndex,
    motionFit: fit,
  };
  return { joints, nodes: Object.values(joints), fit, binding, names, jointIndex };
}

test('export budget preserved and zero species-name branches in HabitPose and FittedMotion', () => {
  assert.deepEqual(Object.keys(habitModule), ['sampleHabitPose']);
  assert.deepEqual(Object.keys(fittedModule), ['createFittedMotion']);

  const habitSrc = fs.readFileSync(path.join(ROOT, 'src/core/creature_motion/HabitPose.js'), 'utf8');
  const fittedSrc = fs.readFileSync(path.join(ROOT, 'src/core/creature_motion/FittedMotion.js'), 'utf8');
  const codeOnly = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  for (const [label, src] of [['HabitPose.js', habitSrc], ['FittedMotion.js', fittedSrc]]) {
    const code = codeOnly(src);
    for (const species of ['boarfolk', 'frog', 'troll', 'skeleton', 'goblin', 'wolf', 'spider']) {
      assert.equal(code.toLowerCase().includes(species), false, `${label} must not branch on species ${species}`);
    }
    assert.equal(/\s\u00b7|\u00b7\s/.test(src), false, `${label} contains spaced middle dot`);
  }
});

test('reproduces legacy 10.5/42.3 mm boarfolk startle failure and verifies fixed LOD0/1 across phases and left/right directions', async (t) => {
  const b0 = await boarfolkBase.buildVisual({ lodLevel: 0, instanceId: 't22p_boar_0' });
  const b1 = await boarfolkBase.buildVisual({ lodLevel: 1, instanceId: 't22p_boar_1' });
  t.after(() => {
    b0.dispose();
    b1.dispose();
  });

  // Reproduce the two pre-fix failure modes directly on the real boarfolk skeleton.
  const restSupports = resolveSupportTargets({
    fit: b0.motionFit,
    worldByBone: poseWorldByBone({ joints: b0.joints, pose: { mainDelta: [0, 0, 0], rotation: {} } }),
    phase: b0.motionFit.contacts.map((c) => ({ id: c.id, stance: true, weight: 1 })),
    sampleGround: FLAT,
  }).supports;

  // 1) Pre-fix pelvis roll 0.07 rad (half of 0.14 rad) lifts right hip > 10 mm under allowMain: false.
  const oldRoll = solveGroundPose({
    fit: b0.motionFit,
    pose: { mainDelta: [0, 0, 0], rotation: { pelvis: [-0.13, 0, 0.07] } },
    joints: b0.joints,
    supports: restSupports,
    allowMain: false,
  });
  assert.ok(oldRoll.residuals[0].distanceM <= 1e-6);
  assert.ok(oldRoll.residuals[1].distanceM > 0.01 && oldRoll.residuals[1].distanceM < 0.012,
    `expected ~10.46 mm right hip-lift, got ${(oldRoll.residuals[1].distanceM * 1000).toFixed(2)} mm`);

  // 2) Full 0.14 rad pelvis roll lifts right hip > 21 mm under allowMain: false.
  const fullRoll = solveGroundPose({
    fit: b0.motionFit,
    pose: { mainDelta: [0, 0, 0], rotation: { pelvis: [0, 0, 0.14] } },
    joints: b0.joints,
    supports: restSupports,
    allowMain: false,
  });
  assert.ok(fullRoll.residuals[1].distanceM > 0.02 && fullRoll.residuals[1].distanceM < 0.022);

  // 3) Legacy wrong knee pole (locked to [-0.18, 0]) under old pelvis tilt causes ~42.3 mm left-foot gap.
  const legacyPoleJoints = Object.fromEntries(
    Object.entries(b0.joints).map(([k, v]) => [
      k,
      k.startsWith('leg_') && k.endsWith('_lower')
        ? { ...v, limits: jointLimits(k, false, { rx: [-0.18, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }) }
        : v,
    ]),
  );
  const legacyPole = solveGroundPose({
    fit: b0.motionFit,
    pose: { mainDelta: [0, 0, 0], rotation: { pelvis: [-0.13, 0, 0.07] } },
    joints: legacyPoleJoints,
    supports: restSupports,
    allowMain: false,
  });
  assert.ok(legacyPole.residuals[0].distanceM > 0.04 && legacyPole.residuals[0].distanceM < 0.045,
    `expected ~42.3 mm legacy wrong-pole left gap, got ${(legacyPole.residuals[0].distanceM * 1000).toFixed(2)} mm`);

  // Verify fixed startle on both LOD0 and LOD1 (raw and bound) across all three phases and left/right/center directions.
  const look = { familyId: 'boarfolk', rank: 'common', specialty: null, form: 'base', regional: null };
  for (const [lod, handle] of [[0, b0], [1, b1]]) {
    const resolved = compiledFamilyBindings.resolve({
      entry: boarfolkBase,
      variant: look,
      nodes: Object.values(handle.joints),
    });
    handle.setBodyBinding(resolved);
    const { binding, names, jointIndex } = makeBindingFromHandle(handle);

    const rootPos = [handle.joints.root.position.x, handle.joints.root.position.y, handle.joints.root.position.z];
    const yawByDir = new Map();

    for (const [dirLabel, targetLocal] of [
      ['center', undefined],
      ['left', [-2, 0.5, 1]],
      ['right', [2, 0.5, 1]],
    ]) {
      for (const [phase, u] of [
        ['enter', 0],
        ['enter', 0.2],
        ['enter', 0.5],
        ['enter', 1],
        ['hold', 0.15],
        ['hold', 0.5],
        ['hold', 0.85],
        ['exit', 0.2],
        ['exit', 0.5],
        ['exit', 0.8],
        ['exit', 1],
      ]) {
        const tag = `LOD${lod} ${dirLabel} ${phase}(${u})`;

        // Direct sampleHabitPose keeps loaded pelvis at zero delta and passes allowMain: false within 1 mm.
        const out = makeOut();
        const res = sampleHabitPose(
          { key: 'startle', binding, basePose: null, phase, u, weight: 1, mask: null, ...(targetLocal ? { targetLocal } : {}) },
          out,
        );
        assert.equal(res.ok, true, `${tag} ${res.reason}`);
        assert.equal(out.has(jointIndex.pelvis), false, `${tag} loaded pelvis must not receive startle tilt when torso is free`);
        const directPose = { mainDelta: [0, 0, 0], rotation: {} };
        for (const c of out.calls) directPose.rotation[names[c.jointIndex]] = [c.rx * c.weight, c.ry * c.weight, c.rz * c.weight];
        const noMain = solveGroundPose({
          fit: handle.motionFit,
          pose: directPose,
          joints: handle.joints,
          supports: restSupports,
          allowMain: false,
        });
        for (const row of noMain.residuals) {
          assert.ok(row.distanceM <= ONE_MM, `${tag} direct allowMain=false ${row.id} drift ${row.distanceM}`);
        }
        assertWithinLimits(handle.joints, directPose.rotation, 1e-9, tag);

        // Full handle.animate path stays planted without dropping pelvis or moving root.
        handle.clearOverlays();
        handle.animate(1.0, 'idle');
        const idlePelvisPos = { ...handle.joints.pelvis.position };
        const idlePelvisRot = { ...handle.joints.pelvis.rotation };
        const idleTorsoRot = { ...handle.joints.torso.rotation };
        const idleNeckRot = { ...handle.joints.neck.rotation };
        const idleEarLRot = { ...handle.joints.ear_L.rotation };
        const idleEarRRot = { ...handle.joints.ear_R.rotation };

        handle.animate(1.0, 'idle', {
          overlays: [{ key: 'startle', phase, u, weight: 1, ...(targetLocal ? { targetLocal } : {}) }],
        });
        const comp = handle.motionState.composition;
        assert.equal(comp.applied[0]?.key, 'startle', `${tag} applied`);
        assert.deepEqual(comp.rejected, [], `${tag} rejected`);
        if (comp.contactCheck) assert.equal(comp.contactCheck.reverted, false, `${tag} reverted`);
        assertFootPadsPlanted(handle, handle.motionState.supports, IDENTITY, ONE_MM, tag);
        assertRootLocked(handle, rootPos, tag);
        assert.deepEqual(handle.joints.pelvis.position, idlePelvisPos, `${tag} pelvis must not drop`);
        assert.ok(Math.abs(handle.joints.pelvis.rotation.z - idlePelvisRot.z) < 1e-12, `${tag} pelvis roll unchanged`);

        if (phase === 'hold' && u === 0.5) {
          const dTorsoX = handle.joints.torso.rotation.x - idleTorsoRot.x;
          const dTorsoY = handle.joints.torso.rotation.y - idleTorsoRot.y;
          const dTorsoZ = handle.joints.torso.rotation.z - idleTorsoRot.z;
          const dNeckX = handle.joints.neck.rotation.x - idleNeckRot.x;
          const dEarLX = handle.joints.ear_L.rotation.x - idleEarLRot.x;
          const dEarRX = handle.joints.ear_R.rotation.x - idleEarRRot.x;
          const dEarLZ = handle.joints.ear_L.rotation.z - idleEarLRot.z;
          const dEarRZ = handle.joints.ear_R.rotation.z - idleEarRRot.z;
          assert.ok(dTorsoX < -0.18, `${tag} chest recoil pitch too small: ${dTorsoX}`);
          assert.ok(dTorsoZ > 0.1, `${tag} chest roll flinch too small: ${dTorsoZ}`);
          assert.ok(dNeckX < -0.1, `${tag} neck recoil pitch too small: ${dNeckX}`);
          assert.ok(Math.abs(dEarLX) > 0.25 && Math.abs(dEarRX) > 0.25, `${tag} ears must move visibly`);
          assert.ok(dEarLZ * dEarRZ < 0, `${tag} ears must flare symmetrically`);
          yawByDir.set(dirLabel, dTorsoY);
        }
      }
    }

    assert.ok(yawByDir.get('left') < -0.15, `LOD${lod} left startle yaw=${yawByDir.get('left')}`);
    assert.ok(yawByDir.get('right') > 0.15, `LOD${lod} right startle yaw=${yawByDir.get('right')}`);
    assert.ok(Math.abs(yawByDir.get('left') + yawByDir.get('right')) < 1e-6, `LOD${lod} left/right yaw must match`);

    // Verify rotated and translated actorWorld remains planted within 1 mm.
    const actorWorld = new Matrix4().makeRotationY(0.83).setPosition(3.5, 0, -2.25).elements;
    handle.clearOverlays();
    handle.animate(1.0, 'idle', { actorWorld, sampleGround: FLAT });
    handle.animate(1.0, 'idle', { actorWorld, sampleGround: FLAT, overlays: [{ key: 'startle', phase: 'hold', u: 0.5, weight: 1 }] });
    assert.equal(handle.motionState.composition.applied[0]?.key, 'startle');
    assertFootPadsPlanted(handle, handle.motionState.supports, actorWorld, ONE_MM, `LOD${lod} world`);

    // Clone independence and disposal safety.
    const clone = handle.bindMotion(null, undefined, `t22p_clone_${lod}`);
    t.after(() => clone.dispose());
    assert.equal(clone.update(1.0, 'idle', { overlays: [{ key: 'startle', phase: 'hold', u: 0.5, weight: 1 }] }), true);
    assert.equal(clone.motionState.composition.applied[0]?.key, 'startle');
  }
});

test('species-agnostic loaded-bone constraint handles multi-rig bipeds, single-bone loaded axial rigs, masked torso, spine fallback, and swing-free states', async (t) => {
  // Real rigs across multiple archetypes stay within 1 mm under default tolerance (including single-torso wildlife frog).
  for (const [label, entry] of [
    ['boarfolk_elite', boarfolkElite],
    ['troll_base', trollBase],
    ['skeleton_warden', skeletonWarden],
    ['pond_frog', pondFrog],
    ['wildlife_frog', wildlifeFrog],
  ]) {
    const h = await entry.buildVisual({ lodLevel: 1, instanceId: `t22p_ag_${label}` });
    t.after(() => h.dispose());
    for (const targetLocal of [undefined, [-2, 0.5, 1], [2, 0.5, 1]]) {
      for (const [phase, u] of [['enter', 0.5], ['hold', 0.15], ['hold', 0.5], ['exit', 0.5]]) {
        h.clearOverlays();
        h.animate(1.0, 'idle');
        const main = Object.values(h.joints).find((j) => j.main);
        const beforeY = main.position.y;
        const rootPos = [h.joints.root.position.x, h.joints.root.position.y, h.joints.root.position.z];
        h.animate(1.0, 'idle', {
          overlays: [{ key: 'startle', phase, u, weight: 1, ...(targetLocal ? { targetLocal } : {}) }],
        });
        assert.equal(h.motionState.composition.applied[0]?.key, 'startle', `${label} ${phase}(${u}) applied`);
        assert.deepEqual(h.motionState.composition.rejected, [], `${label} ${phase}(${u}) rejected`);
        assert.equal(main.position.y, beforeY, `${label} ${phase}(${u}) main Y shifted`);
        assertRootLocked(h, rootPos, `${label} ${phase}(${u})`);
        assertFootPadsPlanted(h, h.motionState.supports, IDENTITY, ONE_MM, `${label} ${phase}(${u})`);
      }
    }
  }

  // Single-bone pelvis biped (no free torso): preserves pitch recoil, symmetric yaw, and clamps roll strictly inside 1 mm.
  const single = makeSyntheticBiped({ withTorso: false });
  const supports = resolveSupportTargets({
    fit: single.fit,
    worldByBone: poseWorldByBone({ joints: single.joints, pose: { mainDelta: [0, 0, 0], rotation: {} } }),
    phase: [{ id: 'L', stance: true, weight: 1 }, { id: 'R', stance: true, weight: 1 }],
    sampleGround: FLAT,
  }).supports;

  const sampleSingle = (targetLocal, extra = {}) => {
    const out = makeOut();
    const res = sampleHabitPose(
      { key: 'startle', binding: single.binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, ...(targetLocal ? { targetLocal } : {}), ...extra },
      out,
    );
    assert.equal(res.ok, true, res.reason);
    const pose = { mainDelta: [0, 0, 0], rotation: {} };
    for (const c of out.calls) pose.rotation[single.names[c.jointIndex]] = [c.rx * c.weight, c.ry * c.weight, c.rz * c.weight];
    const solved = solveGroundPose({ fit: single.fit, pose, joints: single.joints, supports, allowMain: false });
    return { out, res, pose, solved };
  };

  const sCenter = sampleSingle(undefined);
  const sLeft = sampleSingle([-2, 0.5, 1]);
  const sRight = sampleSingle([2, 0.5, 1]);
  for (const [lbl, s] of [['center', sCenter], ['left', sLeft], ['right', sRight]]) {
    for (const r of s.solved.residuals) {
      assert.ok(r.distanceM <= ONE_MM, `single ${lbl} ${r.id} drift ${(r.distanceM * 1000).toFixed(4)} mm`);
    }
    assert.ok(s.pose.rotation.pelvis[0] < -0.2, `single ${lbl} retains recoil pitch`);
    assert.ok(Math.abs(s.pose.rotation.pelvis[2]) < 0.01, `single ${lbl} clamps excessive roll`);
  }
  assert.ok(sLeft.pose.rotation.pelvis[1] < 0 && sRight.pose.rotation.pelvis[1] > 0);
  assert.ok(Math.abs(sLeft.pose.rotation.pelvis[1] + sRight.pose.rotation.pelvis[1]) < 1e-9);

  // When all supports are explicitly in swing (airborne), full axial roll is permitted.
  const airborne = sampleSingle(undefined, {
    supports: [{ id: 'L', stance: false, weight: 0 }, { id: 'R', stance: false, weight: 0 }],
  });
  assert.ok(Math.abs(airborne.out.delta(single.jointIndex.pelvis)[2] - 0.14) < 1e-9);

  // Unverified or unreachable explicit support fails closed to zero loaded pelvis delta.
  const unverified = sampleSingle(undefined, {
    supports: [{ id: 'L', stance: true, weight: 1, status: 'unverified' }, supports[1]],
  });
  assert.equal(unverified.out.has(single.jointIndex.pelvis), false);

  const farSupport = sampleSingle(undefined, {
    supports: [{ id: 'L', stance: true, weight: 1, at: [-0.152, -0.5, 0], normal: UP }, supports[1]],
  });
  assert.equal(farSupport.out.has(single.jointIndex.pelvis), false);

  // Rig with pelvis-only torso chain and unloaded spine_0 routes tilt onto spine_0 instead of loaded pelvis.
  const spined = makeSyntheticBiped({ withSpine: true });
  const spineOut = makeOut();
  const spineRes = sampleHabitPose(
    { key: 'startle', binding: spined.binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null },
    spineOut,
  );
  assert.equal(spineRes.ok, true);
  assert.equal(spineOut.has(spined.jointIndex.pelvis), false);
  assert.ok(Math.abs(spineOut.delta(spined.jointIndex.spine_0)[2] - 0.14) < 1e-9);
  assert.ok(spineRes.usedChains.includes('spine'));

  // Masking out torso on a pelvis+torso biped clamps pelvis directly via support check.
  const full = makeSyntheticBiped({ withTorso: true });
  const maskedOut = makeOut();
  const maskedRes = sampleHabitPose(
    { key: 'startle', binding: full.binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: { pelvis: 1, torso: 0, head: 1, neck: 1 } },
    maskedOut,
  );
  assert.equal(maskedRes.ok, true);
  assert.equal(maskedOut.has(full.jointIndex.torso), false);
  const maskedPose = { mainDelta: [0, 0, 0], rotation: {} };
  for (const c of maskedOut.calls) maskedPose.rotation[full.names[c.jointIndex]] = [c.rx * c.weight, c.ry * c.weight, c.rz * c.weight];
  const maskedSolve = solveGroundPose({ fit: full.fit, pose: maskedPose, joints: full.joints, supports, allowMain: false });
  assert.ok(maskedSolve.residuals.every((r) => r.distanceM <= ONE_MM));

  // Deep-frozen inputs are never mutated and repeat calls are bit-identical.
  const frozenInput = deepFreeze({
    key: 'startle',
    binding: structuredClone(single.binding),
    basePose: { mainDelta: [0, -0.005, 0], rotation: { pelvis: [0.01, -0.005, 0.002] } },
    phase: 'hold',
    u: 0.5,
    weight: 1,
    mask: { pelvis: 1, head: 1, neck: 1, ears: 1, legs: 1 },
    targetLocal: [1.2, 0.4, 1.0],
    supports: structuredClone(supports.map((s) => ({ ...s, at: [s.at[0], s.at[1] - 0.005, s.at[2]] }))),
  });
  const snap = structuredClone(frozenInput);
  const fOut1 = makeOut();
  const fOut2 = makeOut();
  const fRes1 = sampleHabitPose(frozenInput, fOut1);
  const fRes2 = sampleHabitPose(frozenInput, fOut2);
  assert.deepEqual(fRes1, fRes2);
  assert.deepEqual(fOut1.calls, fOut2.calls);
  assert.deepEqual(frozenInput, snap);
});

test('FittedMotion preserves locked-trunk constraints, strict 1 mm default, fail-closed invalid tolerances, and exact safe-base reversion', async (t) => {
  const b = await boarfolkBase.buildVisual({ lodLevel: 0, instanceId: 't22p_lock' });
  t.after(() => b.dispose());

  // 1) Unlocked trunk rejects extreme unreachable pelvis roll (beyond lowerToReach 0.2 * reach) and reverts completely.
  b.animate(1.0, 'idle');
  const rootPos = [b.joints.root.position.x, b.joints.root.position.y, b.joints.root.position.z];
  const basePose = snapHandlePose(b);
  const baseRes = b.motionState.residuals;
  let revertReport = null;
  b.fitted.finish(1.0, 'idle', {}, b.motionProfile, 0, 0, {
    applyOverlays(pose) {
      pose.rotation.pelvis[2] += 1.2;
      pose.rotation.head[0] -= 0.2;
      return {
        applied: true,
        touchedLegs: false,
        touchedLoaded: true,
        onRevert(_failures, report) { revertReport = report; },
      };
    },
  });
  assert.ok(revertReport && revertReport.ok === false && revertReport.reverted === true);
  assert.ok(revertReport.failures.some((f) => f.reason === 'unplanted_foot' && f.maxFootDriftM === ONE_MM));
  assert.deepEqual(snapHandlePose(b).mainDelta, basePose.mainDelta);
  assert.ok(Math.abs(b.joints.head.rotation.x - basePose.rotation.head[0]) < 1e-12);
  assert.equal(b.motionState.residuals.length, baseRes.length);
  for (let i = 0; i < baseRes.length; i += 1) {
    assert.equal(b.motionState.residuals[i].id, baseRes[i].id);
    assert.ok(Math.abs(b.motionState.residuals[i].distanceM - baseRes[i].distanceM) <= 1e-12);
    assert.ok(Math.abs(b.motionState.residuals[i].angleRad - baseRes[i].angleRad) <= 1e-12);
  }
  assertRootLocked(b, rootPos, 'extreme revert');

  // 2) Locked trunk via contactChecks prevents lowerToReach even on 10.5 mm hip lift that allowMain=true could fix.
  let lockedReport = null;
  b.fitted.finish(1.0, 'idle', {}, b.motionProfile, 0, 0, {
    applyOverlays(pose) {
      pose.rotation.pelvis[0] -= 0.13;
      pose.rotation.pelvis[2] += 0.07;
      return {
        applied: true,
        touchedLegs: false,
        touchedLoaded: true,
        contactChecks: [{ id: 'c1', key: 'peck', anchorId: 'nonexistent', targetLocal: [0, 0, 0], maxResidualM: ONE_MM, enforce: false }],
        onRevert(_failures, report) { lockedReport = report; },
      };
    },
  });
  assert.ok(lockedReport && lockedReport.reverted === true);
  assert.ok(lockedReport.failures.some((f) => f.reason === 'unplanted_foot' && f.distanceM > 0.009));
  assert.deepEqual(snapHandlePose(b).mainDelta, basePose.mainDelta);

  // 3) Invalid/non-finite/negative maxFootDriftM and maxResidualM fail closed without lowering main.
  for (const badTol of [Number.NaN, Number.POSITIVE_INFINITY, -0.001]) {
    let badReport = null;
    b.fitted.finish(1.0, 'idle', {}, b.motionProfile, 0, 0, {
      applyOverlays(pose) {
        pose.rotation.torso[0] -= 0.1;
        return {
          applied: true,
          touchedLegs: false,
          touchedLoaded: true,
          maxFootDriftM: badTol,
          onRevert(_failures, report) { badReport = report; },
        };
      },
    });
    assert.ok(badReport && badReport.reverted === true, `maxFootDriftM=${badTol} must fail closed`);
    assert.ok(badReport.failures.some((f) => f.reason === 'unplanted_foot'));
    assert.deepEqual(snapHandlePose(b).mainDelta, basePose.mainDelta);
  }

  // 4) Locked trunk during humanoid sit, lie_down, and graze rejects hip-lifting pelvis roll without moving mainDelta.
  const rig = makeSyntheticBiped({ withTorso: true, withSeat: true, withBack: true, withMuzzle: true });
  const fitted = createFittedMotion({
    fit: rig.fit,
    nodes: rig.nodes,
    bounds: { min: { y: 0 }, max: { y: 1.1 } },
  });
  const dna = { strideHz: 1.2 };
  const seatSurface = { at: [0, 0.624, -0.03], normal: UP, forward: FWD };
  const backSurface = { at: [0, 0.684, -0.08], normal: UP, forward: FWD };

  for (const [clip, params] of [
    ['sit', { stage: 'enter', u: 0.25, surface: seatSurface }],
    ['lie_down', { stage: 'enter', u: 0.25, surface: backSurface }],
    ['graze', { forageTarget: { at: [0, 1.0, 0.14], normal: UP } }],
  ]) {
    for (const j of rig.nodes) {
      j.rotation.x = j.rotation.y = j.rotation.z = 0;
      j.position.x = j.pivotLocal.x;
      j.position.y = j.pivotLocal.y;
      j.position.z = j.pivotLocal.z;
    }
    fitted.finish(0.5, clip, params, dna, 0.8);
    const refMain = [
      rig.joints.pelvis.position.x - rig.joints.pelvis.pivotLocal.x,
      rig.joints.pelvis.position.y - rig.joints.pelvis.pivotLocal.y,
      rig.joints.pelvis.position.z - rig.joints.pelvis.pivotLocal.z,
    ];
    let rep = null;
    for (const j of rig.nodes) {
      j.rotation.x = j.rotation.y = j.rotation.z = 0;
      j.position.x = j.pivotLocal.x;
      j.position.y = j.pivotLocal.y;
      j.position.z = j.pivotLocal.z;
    }
    fitted.finish(0.5, clip, params, dna, 0.8, 0, {
      applyOverlays(pose) {
        pose.rotation.pelvis[2] = (pose.rotation.pelvis[2] ?? 0) + 0.14;
        return {
          applied: true,
          touchedLegs: false,
          touchedLoaded: true,
          onRevert(_f, r) { rep = r; },
        };
      },
    });
    assert.ok(rep && rep.reverted === true, `${clip} locked trunk must revert unplanted pelvis roll`);
    assert.ok(rep.failures.some((f) => f.reason === 'unplanted_foot'), `${clip} reason unplanted_foot`);
    const afterMain = [
      rig.joints.pelvis.position.x - rig.joints.pelvis.pivotLocal.x,
      rig.joints.pelvis.position.y - rig.joints.pelvis.pivotLocal.y,
      rig.joints.pelvis.position.z - rig.joints.pelvis.pivotLocal.z,
    ];
    assert.deepEqual(afterMain, refMain, `${clip} locked trunk mainDelta must remain unchanged`);
  }

  // Non-finite contactCheck maxResidualM also fails closed.
  for (const j of rig.nodes) {
    j.rotation.x = j.rotation.y = j.rotation.z = 0;
    j.position.x = j.pivotLocal.x;
    j.position.y = j.pivotLocal.y;
    j.position.z = j.pivotLocal.z;
  }
  let resTolRep = null;
  fitted.finish(0.5, 'idle', {}, dna, 0, 0, {
    applyOverlays(pose) {
      pose.rotation.head[0] = 0.05;
      return {
        applied: true,
        touchedLegs: false,
        touchedLoaded: false,
        contactChecks: [{ id: 'p', key: 'peck', anchorId: 'muzzle', targetLocal: [0, 5, 5], maxResidualM: Number.POSITIVE_INFINITY, enforce: true }],
        onRevert(_f, r) { resTolRep = r; },
      };
    },
  });
  assert.ok(resTolRep && resTolRep.reverted === true && resTolRep.failures[0].reason === 'residual_exceeded');
});

test('both real frogs pass 5-phase hop on LOD0/1, reject unreachable peck [0,0.09,0.145] without relaxing to 3 cm, and accept reachable sphere target + mainDelta', async (t) => {
  const fivePhases = [
    ['enter', 0.5],
    ['hold', 0.2],
    ['hold', 0.45],
    ['hold', 0.5],
    ['exit', 0.5],
  ];

  for (const [label, entry] of [['pond', pondFrog], ['wildlife', wildlifeFrog]]) {
    for (const lod of [0, 1]) {
      const instId = `u2_${label === 'pond' ? 'pond' : 'wild'}_lod${lod}`;
      const f = await entry.buildVisual({ lodLevel: lod, instanceId: instId });
      t.after(() => f.dispose());

      const boundEntry = label === 'pond'
        ? { ...entry, creatureFamily: { version: 1, id: 'frog', ranks: ['adult'], forms: ['base'] } }
        : entry;
      f.setBodyBinding(compiledFamilyBindings.resolve({
        entry: boundEntry,
        variant: {},
        nodes: Object.values(f.joints),
      }));
      f.animate(1.0, 'idle');
      const rootPos = [f.joints.root.position.x, f.joints.root.position.y, f.joints.root.position.z];
      const legRx = [];
      const legLowerRx = [];

      // 1) All 5 hop phases pass within 1 mm without moving root and drive hind legs.
      for (const [phase, u] of fivePhases) {
        f.clearOverlays();
        f.animate(1.0, 'idle', {
          overlays: [{ key: 'hop', phase, u, weight: 1, landing: [0, 0, 0.4], grounded: true }],
        });
        assert.equal(f.motionState.composition.applied[0]?.key, 'hop', `${label} LOD${lod} hop ${phase}(${u})`);
        assert.deepEqual(f.motionState.composition.rejected, [], `${label} LOD${lod} hop ${phase}(${u}) rejected`);
        assertRootLocked(f, rootPos, `${label} LOD${lod} hop ${phase}(${u})`);
        assertFootPadsPlanted(f, f.motionState.supports, IDENTITY, ONE_MM, `${label} LOD${lod} hop ${phase}(${u})`);
        legRx.push(f.joints.leg_BL_upper.rotation.x);
        legLowerRx.push(f.joints.leg_BL_lower.rotation.x);
      }
      assert.ok(
        Math.abs(legRx[2] - legRx[0]) + Math.abs(legLowerRx[2] - legLowerRx[0]) > 0.05,
        `${label} LOD${lod} hop push rotates hind leg`,
      );

      // Direct stage verification & exact phase-boundary continuity on hop.
      const { binding } = makeBindingFromHandle(f);
      const hopSample = (phase, u) => {
        const out = makeOut();
        const res = sampleHabitPose(
          { key: 'hop', binding, basePose: null, phase, u, weight: 1, mask: null, surface: { at: [0, 0, 0], normal: UP, forward: FWD }, context: { environment: 'land', landing: [0, 0, 0.35] } },
          out,
        );
        return { res, out };
      };
      const hEnterEnd = hopSample('enter', 1);
      const hHoldStart = hopSample('hold', 0);
      const hPush = hopSample('hold', 0.45);
      const hTuck = hopSample('hold', 1);
      const hExitStart = hopSample('exit', 0);
      const hRecover = hopSample('exit', 1);
      assert.equal(hEnterEnd.res.stage, 'compress');
      assert.equal(hPush.res.stage, 'push');
      assert.equal(hTuck.res.stage, 'tuck');
      assert.equal(hRecover.res.stage, 'recover');
      assert.deepEqual(hEnterEnd.out.calls, hHoldStart.out.calls);
      assert.deepEqual(hTuck.out.calls, hExitStart.out.calls);

      // 2) After landing, unreachable peck [0, 0.09, 0.145] is rejected under strict 1 mm default (no 3 cm override).
      f.clearOverlays();
      f.animate(1.0, 'idle');
      const idlePose = snapHandlePose(f);
      const muzzle = f.motionFit.anchors.find((a) => a.id === 'muzzle');
      const headPos = new Vector3().setFromMatrixPosition({ elements: f.motionState.worldByBone.head });
      const radius = new Vector3(...muzzle.at).length();

      f.animate(1.0, 'idle', {
        overlays: [{ key: 'peck', phase: 'hold', u: 0.5, weight: 1, targetLocal: [0, 0.09, 0.145], reachable: true }],
      });
      const peckRej = f.motionState.composition.rejected.find((r) => r.key === 'peck');
      assert.ok(peckRej, `${label} LOD${lod} must reject [0, 0.09, 0.145]`);
      assert.equal(peckRej.reason, 'residual_exceeded');
      assert.equal(peckRej.fallback, 'look');
      assert.equal(peckRej.maxResidualM, ONE_MM);
      assert.ok(peckRej.residualM > 0.004, `${label} LOD${lod} expected > 4 mm residual, got ${peckRej.residualM}`);
      if (label === 'pond' && lod === 0) {
        const exFrog = await pondFrog.buildVisual({ lodLevel: 0, instanceId: 'frog_ex_0' });
        try {
          exFrog.animate(1.0, 'idle');
          const exHead = new Vector3().setFromMatrixPosition({ elements: exFrog.motionState.worldByBone.head });
          const exExcess = exHead.distanceTo(new Vector3(0, 0.09, 0.145)) - radius;
          // W300 S1 grounded idle keeps breath off the pelvis, so the head sits ~8.72 mm outside (was ~4.58 mm).
          assert.ok(exExcess > 0.008 && exExcess < 0.0095, `frog_ex_0 rigid sphere excess=${(exExcess * 1000).toFixed(3)} mm`);
        } finally {
          exFrog.dispose();
        }
      }
      // Safe base pose preserved on rejection.
      assert.ok(Math.abs(f.joints.head.rotation.x - idlePose.rotation.head[0]) < 1e-12);
      assert.deepEqual(snapHandlePose(f).mainDelta, idlePose.mainDelta);

      // 3) Reachable rotated target on the rigid head -> muzzle sphere passes under strict 1 mm default.
      const muzzleWorld = new Vector3(...muzzle.at).applyMatrix4({ elements: f.motionState.worldByBone.head });
      const aimDir = muzzleWorld.clone().sub(headPos).normalize();
      const sphereDir = new Vector3(aimDir.x + 0.1, aimDir.y - 0.12, aimDir.z).normalize();
      const reachableTarget = headPos.clone().addScaledVector(sphereDir, radius).toArray();

      f.clearOverlays();
      f.animate(1.0, 'idle', {
        overlays: [{ key: 'peck', phase: 'hold', u: 0.5, weight: 1, targetLocal: reachableTarget, reachable: true }],
      });
      const peckOk = f.motionState.composition.applied.find((a) => a.key === 'peck');
      assert.ok(peckOk, `${label} LOD${lod} reachable sphere target must pass`);
      assert.ok(peckOk.residualM <= ONE_MM, `${label} LOD${lod} residual=${peckOk.residualM}`);
      assert.ok(Math.hypot(
        f.joints.head.rotation.x - idlePose.rotation.head[0],
        f.joints.head.rotation.y - idlePose.rotation.head[1],
      ) > 0.05, `${label} LOD${lod} head must rotate toward reachable target`);
      assertFootPadsPlanted(f, f.motionState.supports, IDENTITY, ONE_MM, `${label} LOD${lod} peck`);

      // 4) Just 1.5 mm beyond the same rigid sphere ray is rejected under strict 1 mm default.
      const nearMiss = headPos.clone().addScaledVector(sphereDir, radius + 0.0015).toArray();
      f.clearOverlays();
      f.animate(1.0, 'idle', {
        overlays: [{ key: 'peck', phase: 'hold', u: 0.5, weight: 1, targetLocal: nearMiss, reachable: true }],
      });
      assert.equal(f.motionState.composition.rejected[0]?.reason, 'residual_exceeded');
      assert.equal(f.motionState.composition.rejected[0]?.maxResidualM, ONE_MM);

      // 5) W300 S1: grounded idle no longer bobs the pelvis with breath, so the t=0.6 base matches t=1.0 and
      // the wildlife frog hop push stays inside ContactSolve's 0.2 * reach cap (pre-S1 it failed closed here).
      if (label === 'wildlife' && lod === 0) {
        f.clearOverlays();
        f.animate(1.0, 'idle');
        const restIdle = snapHandlePose(f);
        f.animate(0.6, 'idle');
        const peakIdle = snapHandlePose(f);
        assert.deepEqual(peakIdle.mainDelta, restIdle.mainDelta);
        f.animate(0.6, 'idle', {
          overlays: [{ key: 'hop', phase: 'hold', u: 0.45, weight: 1, landing: [0, 0, 0.4], grounded: true }],
        });
        assert.equal(f.motionState.composition.contactCheck?.reverted, false);
        assert.ok(f.motionState.composition.applied.some((a) => a.key === 'hop'));
        assert.ok(!f.motionState.composition.rejected.some((r) => r.reason === 'unplanted_foot'));
      }
    }
  }

  // Direct forage verification with non-zero basePose.mainDelta keeps base and verify frames in the same space.
  const rig = makeSyntheticBiped({ withTorso: true, withMuzzle: true });
  const mainDelta = [0.03, -0.04, 0.02];
  const basePose = { mainDelta: [...mainDelta], rotation: { neck: [0.04, 0, 0] } };
  const worldAtBase = readBackWorld({ joints: rig.joints, pose: basePose });
  const alignedSupports = rig.fit.contacts.map((c) => {
    const pad = new Vector3(...c.at).applyMatrix4(worldAtBase[c.chain.at(-1)]);
    return { id: c.id, stance: true, weight: 1, at: pad.toArray(), normal: UP };
  });
  const targetWorld = readBackWorld({
    joints: rig.joints,
    pose: { mainDelta, rotation: { neck: [0.18, 0.06, 0], head: [0.22, -0.04, 0] } },
  });
  const foodTarget = new Vector3(0, -0.02, 0.12).applyMatrix4(targetWorld.head).toArray();

  const okOut = makeOut();
  const okRes = sampleHabitPose(
    { key: 'peck', binding: rig.binding, basePose, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: foodTarget, supports: alignedSupports },
    okOut,
  );
  assert.equal(okRes.ok, true, okRes.reason);
  assert.equal(okRes.planted, true);
  assert.ok(okRes.residualM <= ONE_MM);
  assert.ok(okRes.footResiduals.every((r) => r.distanceM <= ONE_MM));

  // Unshifted supports (from mainDelta = [0, 0, 0]) are rejected when legs are masked, proving mainDelta consistency.
  const worldUnshifted = readBackWorld({ joints: rig.joints, pose: { mainDelta: [0, 0, 0], rotation: basePose.rotation } });
  const unshiftedSupports = rig.fit.contacts.map((c) => ({
    id: c.id,
    stance: true,
    weight: 1,
    at: new Vector3(...c.at).applyMatrix4(worldUnshifted[c.chain.at(-1)]).toArray(),
    normal: UP,
  }));
  const badOut = makeOut();
  const badRes = sampleHabitPose(
    { key: 'peck', binding: rig.binding, basePose, phase: 'hold', u: 0.5, weight: 1, mask: { legs: 0 }, targetLocal: foodTarget, supports: unshiftedSupports },
    badOut,
  );
  assert.equal(badRes.ok, false);
  assert.equal(badRes.reason, 'foot_slip_exceeded');
  assert.equal(badOut.calls.length, 0);
});
