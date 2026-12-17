import test from 'node:test';
import assert from 'node:assert/strict';
import { Euler, Matrix4, Vector3 } from 'three';
import { jointLimits } from '../src/core/creature_motion/JointConstraints.js';
import { readMotionFit } from '../src/core/creature_motion/MotionFit.js';
import { resolveSupportTargets } from '../src/core/creature_motion/SupportTargets.js';
import { poseFrame, poseWorldByBone, solveGroundPose } from '../src/core/creature_motion/ContactSolve.js';
import { build as buildBoarfolkBase, VOXEL_SIZE as BOARFOLK_VS } from '../src/content/packs/fauna/creature_families_expansion/fam_boarfolk_base.js';

const UP = [0, 1, 0];
const FORWARD = [0, 0, 1];
const IDENTITY = new Matrix4().elements;
const REST_POSE = { mainDelta: [0, 0, 0], rotation: {} };
const FLAT = ([x, , z]) => ({ at: [x, 0, z], normal: UP });

const close = (a, b, tol = 1e-6, label = '') => {
  assert.ok(Number.isFinite(a) && Number.isFinite(b), `non-finite ${label}: ${a}, ${b}`);
  assert.ok(Math.abs(a - b) <= tol, `${label ? label + ': ' : ''}${a} differs from ${b} by ${Math.abs(a - b)} (> ${tol})`);
};

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}

function readBackWorld({ joints, pose, actorWorld = IDENTITY }) {
  const source = Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
  const rootMat = new Matrix4().fromArray(actorWorld);
  const out = Object.create(null);
  function visit(id) {
    if (out[id]) return out[id];
    const { pivotLocal: p, parentId, main } = source[id];
    const r = pose.rotation[id] ?? [0, 0, 0];
    const local = new Matrix4().makeRotationFromEuler(new Euler(r[0], r[1], r[2], 'XYZ'));
    const v = new Vector3(p.x, p.y, p.z);
    if (main) v.add(new Vector3(pose.mainDelta[0], pose.mainDelta[1], pose.mainDelta[2]));
    const parentMat = parentId == null || !source[parentId] ? rootMat : visit(parentId);
    out[id] = local.setPosition(v).premultiply(parentMat);
    return out[id];
  }
  for (const id of Object.keys(source)) visit(id);
  return out;
}

function assertWithinLimits(joints, pose, tol = 1e-9) {
  const source = Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
  for (const [id, angles] of Object.entries(pose.rotation)) {
    if (!source[id]) continue;
    assert.equal(angles.length, 3, `${id} rotation length`);
    for (const a of angles) assert.ok(Number.isFinite(a), `${id} non-finite angle ${a}`);
    const lim = source[id].limits;
    if (!lim) continue;
    assert.ok(angles[0] >= lim.rx[0] - tol && angles[0] <= lim.rx[1] + tol, `${id}.rx=${angles[0]} outside [${lim.rx}]`);
    assert.ok(angles[1] >= lim.ry[0] - tol && angles[1] <= lim.ry[1] + tol, `${id}.ry=${angles[1]} outside [${lim.ry}]`);
    assert.ok(angles[2] >= lim.rz[0] - tol && angles[2] <= lim.rz[1] + tol, `${id}.rz=${angles[2]} outside [${lim.rz}]`);
    if (lim.bend != null) {
      assert.ok(Math.hypot(angles[0], angles[1]) <= lim.bend + tol, `${id} bend=${Math.hypot(angles[0], angles[1])} > ${lim.bend}`);
    }
  }
}

function plantSupports(fit, joints, pose = REST_POSE, actorWorld = IDENTITY, ground = FLAT) {
  const phase = fit.contacts.map(({ id }) => ({ id, stance: true, weight: 1 }));
  return resolveSupportTargets({
    fit,
    worldByBone: poseWorldByBone({ joints, pose, actorWorld }),
    phase,
    sampleGround: ground,
  }).supports;
}

function makeBiped({
  upperY = -0.323,
  lowerY = -0.342,
  padZ = 0.019,
  hipX = 0.152,
  hipY = 0.665,
  upperLimits = { rx: [-0.88, 0.78], ry: [-0.24, 0.24], rz: [-0.22, 0.22] },
  lowerLimits = { rx: [-0.18, 0.98], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
  ankleLimits = null,
  ankleY = -0.08,
  anklePadZ = 0,
  separateAnkle = false,
} = {}) {
  const joints = {
    root: { name: 'root', parentId: null, pivotLocal: { x: 0, y: 0, z: 0 } },
    pelvis: {
      name: 'pelvis',
      parentId: 'root',
      pivotLocal: { x: 0, y: hipY, z: 0 },
      main: true,
      limits: jointLimits('pelvis', true, { rx: [-0.6, 0.6], ry: [-0.6, 0.6], rz: [-0.6, 0.6] }),
    },
  };
  const contacts = ['L', 'R'].map((id) => {
    const s = id === 'L' ? -1 : 1;
    const upper = `leg_${id}_upper`;
    const lower = `leg_${id}_lower`;
    joints[upper] = {
      name: upper,
      parentId: 'pelvis',
      pivotLocal: { x: s * hipX, y: 0, z: 0 },
      limits: jointLimits(upper, false, upperLimits),
    };
    joints[lower] = {
      name: lower,
      parentId: upper,
      pivotLocal: { x: 0, y: upperY, z: 0 },
      limits: jointLimits(lower, false, lowerLimits),
    };
    const chain = [upper, lower];
    let at = [0, lowerY, padZ];
    if (separateAnkle) {
      const foot = `foot_${id}`;
      joints[foot] = {
        name: foot,
        parentId: lower,
        pivotLocal: { x: 0, y: lowerY, z: padZ },
        limits: ankleLimits ? jointLimits(foot, false, ankleLimits) : jointLimits(foot, false),
      };
      chain.push(foot);
      at = [0, ankleY, anklePadZ];
    }
    return { id, chain, at, up: UP, forward: FORWARD };
  });
  return { joints, fit: readMotionFit({ version: 1, preset: 'humanoid', contacts }, joints) };
}

function makeQuadruped({
  frontLowerLimits = null,
  hindLowerLimits = null,
  frontPadZ = 0,
  hindPadZ = 0,
  extraHock = false,
} = {}) {
  const joints = {
    root: { name: 'root', parentId: null, pivotLocal: { x: 0, y: 0, z: 0 } },
    pelvis: { name: 'pelvis', parentId: 'root', pivotLocal: { x: 0, y: 1.0, z: -0.3 }, main: true, limits: jointLimits('pelvis', true) },
    torso: { name: 'torso', parentId: 'pelvis', pivotLocal: { x: 0, y: 0, z: 0.3 }, limits: jointLimits('torso', false) },
  };
  const contacts = ['FL', 'FR', 'BL', 'BR'].map((id) => {
    const front = id[0] === 'F';
    const side = id[1] === 'L' ? -1 : 1;
    const upper = `upper_${id}`;
    const lower = `lower_${id}`;
    const paw = `paw_${id}`;
    joints[upper] = {
      name: upper,
      parentId: front ? 'torso' : 'pelvis',
      pivotLocal: { x: side * 0.22, y: 0, z: front ? 0.3 : 0 },
      limits: jointLimits(upper, false),
    };
    const lowOv = front ? frontLowerLimits : hindLowerLimits;
    joints[lower] = {
      name: lower,
      parentId: upper,
      pivotLocal: { x: 0, y: extraHock ? -0.32 : -0.45, z: 0 },
      limits: lowOv ? jointLimits(lower, false, lowOv) : jointLimits(lower, false),
    };
    const chain = [upper, lower];
    if (extraHock) {
      const hock = `hock_${id}`;
      joints[hock] = {
        name: hock,
        parentId: lower,
        pivotLocal: { x: 0, y: -0.32, z: 0 },
        limits: jointLimits(hock, false),
      };
      chain.push(hock);
    }
    joints[paw] = {
      name: paw,
      parentId: chain.at(-1),
      pivotLocal: { x: 0, y: extraHock ? -0.26 : -0.45, z: front ? frontPadZ : hindPadZ },
      limits: jointLimits(paw, false),
    };
    chain.push(paw);
    return { id, chain, at: [0, -0.1, 0], up: UP, forward: FORWARD };
  });
  return { joints, fit: readMotionFit({ version: 1, preset: 'plantigrade', contacts }, joints) };
}

test('reverse pre-bend preserves unconstrained legacy pole and flips only when limit blocks pad', () => {
  const { joints, fit } = makeBiped({
    upperY: -17 * BOARFOLK_VS,
    lowerY: -18 * BOARFOLK_VS,
    padZ: 1 * BOARFOLK_VS,
    hipX: 8 * BOARFOLK_VS,
    hipY: 35 * BOARFOLK_VS,
  });
  const restCross = 0 - (1 * BOARFOLK_VS) * (17 * BOARFOLK_VS);
  close(restCross, -0.006137, 1e-12, 'boarfolk rest cross product');

  const actorWorld = new Matrix4().makeRotationY(0.83).setPosition(3.5, 0, -2.25).elements;
  const supports = plantSupports(fit, joints, REST_POSE, actorWorld);

  // At rest and tiny drop, legacy -1 pole stays strictly inside [-0.18, 0.98] and is preserved.
  const atRest = solveGroundPose({ fit, pose: REST_POSE, joints, actorWorld, supports, allowMain: false });
  close(atRest.residuals[0].distanceM, 0, 1e-9);
  close(atRest.pose.rotation.leg_L_lower[0], 0, 1e-9);
  assertWithinLimits(joints, atRest.pose);

  const tinyDrop = solveGroundPose({
    fit,
    pose: { mainDelta: [0, -0.002, 0], rotation: {} },
    joints,
    actorWorld,
    supports,
    allowMain: false,
  });
  close(tinyDrop.residuals[0].distanceM, 0, 1e-9);
  assert.ok(tinyDrop.pose.rotation.leg_L_lower[0] < -0.05 && tinyDrop.pose.rotation.leg_L_lower[0] > -0.18);
  assertWithinLimits(joints, tinyDrop.pose);

  // Once bending past -0.18, solver switches to +1 pole and lands strictly inside limits.
  for (const drop of [-0.005, -0.01, -0.025, -0.05]) {
    const pose = { mainDelta: [0, drop, 0], rotation: {} };
    const out = solveGroundPose({ fit, pose, joints, actorWorld, supports, allowMain: false });
    const world = readBackWorld({ joints, pose: out.pose, actorWorld });
    assertWithinLimits(joints, out.pose);
    for (const [idx, c] of fit.contacts.entries()) {
      const pad = new Vector3(...c.at).applyMatrix4(world[c.chain.at(-1)]);
      const target = new Vector3(...supports[idx].at);
      close(pad.distanceTo(target), 0, 1e-6, `drop=${drop} ${c.id}`);
      close(out.residuals[idx].distanceM, pad.distanceTo(target), 1e-9);
      assert.ok(out.pose.rotation[c.chain[1]][0] > 0.2, `drop=${drop} ${c.id} expected forward knee`);
    }
  }
});

test('real boarfolk LOD1 rig plants both feet under crouch and pelvic tilt without crossing limits', () => {
  const handle = buildBoarfolkBase({ lod: 1 });
  try {
    const { motionFit: fit, joints } = handle;
    const a = joints.leg_L_lower.pivotLocal;
    const b = fit.contacts[0].at;
    close(a.z * (-b[1]) - b[2] * (-a.y), -0.006137, 1e-12);
    const supports = plantSupports(fit, joints, REST_POSE, IDENTITY);

    const crouch = solveGroundPose({
      fit,
      pose: { mainDelta: [0, -0.03, 0], rotation: {} },
      joints,
      actorWorld: IDENTITY,
      supports,
      allowMain: false,
    });
    assertWithinLimits(joints, crouch.pose);
    for (const r of crouch.residuals) close(r.distanceM, 0, 1e-6, `boarfolk crouch ${r.id}`);
    assert.ok(crouch.pose.rotation.leg_L_lower[0] > 0.5);

    // Pelvic tilt with roll raises right hip; with allowMain=false L lands cleanly and R keeps exact true gap.
    const tiltNoMain = solveGroundPose({
      fit,
      pose: { mainDelta: [0, 0, 0], rotation: { pelvis: [-0.26, 0, 0.14] } },
      joints,
      actorWorld: IDENTITY,
      supports,
      allowMain: false,
    });
    assertWithinLimits(joints, tiltNoMain.pose);
    close(tiltNoMain.residuals[0].distanceM, 0, 1e-6, 'tilt L');
    assert.ok(tiltNoMain.residuals[1].distanceM > 0.015, 'raised R hip must report true unreachable residual');

    // With allowMain=true, lowering pelvis lets both feet land with zero drift and root stays untouched.
    const tiltMain = solveGroundPose({
      fit,
      pose: { mainDelta: [0, 0, 0], rotation: { pelvis: [-0.26, 0, 0.14] } },
      joints,
      actorWorld: IDENTITY,
      supports,
      allowMain: true,
    });
    assertWithinLimits(joints, tiltMain.pose);
    for (const r of tiltMain.residuals) close(r.distanceM, 0, 1e-6, `tilt allowMain ${r.id}`);
    assert.equal(tiltMain.pose.rotation.root, undefined);
  } finally {
    handle.dispose();
  }
});

test('non-zero cross-zero limits: opposite polarity, foreleg preservation, bend cap, hip and ankle stops', () => {
  // Positive rest cross product with tight upper limit [-0.98, 0.18] flips from +1 to -1.
  const rev = makeBiped({
    padZ: -0.019,
    lowerLimits: { rx: [-0.98, 0.18], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
  });
  const revSupports = plantSupports(rev.fit, rev.joints);
  const revDeep = solveGroundPose({
    fit: rev.fit,
    pose: { mainDelta: [0, -0.04, 0], rotation: {} },
    joints: rev.joints,
    supports: revSupports,
    allowMain: false,
  });
  assertWithinLimits(rev.joints, revDeep.pose);
  close(revDeep.residuals[0].distanceM, 0, 1e-6);
  assert.ok(revDeep.pose.rotation.leg_L_lower[0] < -0.5);

  // Quadruped forelegs keep legacy -1 orientation while unconstrained and flip only if clamped.
  const quadSym = makeQuadruped();
  const quadSymSupports = plantSupports(quadSym.fit, quadSym.joints);
  const quadSymOut = solveGroundPose({
    fit: quadSym.fit,
    pose: { mainDelta: [0, -0.15, 0], rotation: {} },
    joints: quadSym.joints,
    supports: quadSymSupports,
    allowMain: false,
  });
  for (const r of quadSymOut.residuals) close(r.distanceM, 0, 1e-6, `quadSym ${r.id}`);
  assert.ok(quadSymOut.pose.rotation.lower_FL[0] < -0.2, 'FL keeps legacy -1');
  assert.ok(quadSymOut.pose.rotation.lower_FR[0] < -0.2, 'FR keeps legacy -1');
  assert.ok(quadSymOut.pose.rotation.lower_BL[0] > 0.2, 'BL keeps legacy +1');
  assert.ok(quadSymOut.pose.rotation.lower_BR[0] > 0.2, 'BR keeps legacy +1');

  const quadAsym = makeQuadruped({ frontLowerLimits: { rx: [-0.22, 0.92], ry: [-0.14, 0.14], rz: [-0.14, 0.14] } });
  const quadAsymSupports = plantSupports(quadAsym.fit, quadAsym.joints);
  const quadShallow = solveGroundPose({
    fit: quadAsym.fit,
    pose: { mainDelta: [0, -0.002, 0], rotation: {} },
    joints: quadAsym.joints,
    supports: quadAsymSupports,
    allowMain: false,
  });
  assert.ok(quadShallow.pose.rotation.lower_FL[0] < 0, 'shallow FL keeps legacy -1');
  const quadDeep = solveGroundPose({
    fit: quadAsym.fit,
    pose: { mainDelta: [0, -0.06, 0], rotation: {} },
    joints: quadAsym.joints,
    supports: quadAsymSupports,
    allowMain: false,
  });
  assertWithinLimits(quadAsym.joints, quadDeep.pose);
  for (const r of quadDeep.residuals) close(r.distanceM, 0, 1e-6, `quadAsym deep ${r.id}`);
  assert.ok(quadDeep.pose.rotation.lower_FL[0] > 0.4, 'clamped FL switches to +1');

  // Combined bend cap stays respected after switching.
  const bendRig = makeBiped({
    lowerLimits: { rx: [-0.18, 0.72], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.48 },
  });
  const bendSupports = plantSupports(bendRig.fit, bendRig.joints);
  const bendOut = solveGroundPose({
    fit: bendRig.fit,
    pose: { mainDelta: [0, -0.015, 0], rotation: {} },
    joints: bendRig.joints,
    supports: bendSupports,
    allowMain: false,
  });
  assertWithinLimits(bendRig.joints, bendOut.pose);
  assert.ok(bendOut.pose.rotation.leg_L_lower[0] > 0.3);

  // Hip-only asymmetric stop forces opposite knee pole even with wide symmetric knee.
  const hipRig = makeBiped({
    padZ: 0,
    upperY: -0.4,
    lowerY: -0.4,
    hipY: 0.8,
    upperLimits: { rx: [-0.15, 1.0], ry: [-0.4, 0.4], rz: [-0.4, 0.4] },
    lowerLimits: { rx: [-1.5, 1.5], ry: [-0.2, 0.2], rz: [-0.2, 0.2] },
  });
  const hipSupports = plantSupports(hipRig.fit, hipRig.joints);
  const hipOut = solveGroundPose({
    fit: hipRig.fit,
    pose: { mainDelta: [0, -0.1, 0], rotation: {} },
    joints: hipRig.joints,
    supports: hipSupports,
    allowMain: false,
  });
  assertWithinLimits(hipRig.joints, hipOut.pose);
  close(hipOut.residuals[0].distanceM, 0, 1e-6);
  assert.ok(hipOut.pose.rotation.leg_L_lower[0] < -0.5);

  // Separate ankle limit constrains legacy +1 shin angle; opposite -1 pole allows flat landing.
  const ankleRig = makeBiped({
    padZ: 0,
    upperY: -0.4,
    lowerY: -0.4,
    ankleY: -0.1,
    hipY: 0.9,
    separateAnkle: true,
    upperLimits: { rx: [-1.5, 1.5], ry: [-0.4, 0.4], rz: [-0.4, 0.4] },
    lowerLimits: { rx: [-1.5, 1.5], ry: [-0.2, 0.2], rz: [-0.2, 0.2] },
    ankleLimits: { rx: [-0.05, 1.2], ry: [-0.2, 0.2], rz: [-0.2, 0.2] },
  });
  const ankleSupports = plantSupports(ankleRig.fit, ankleRig.joints);
  const ankleOut = solveGroundPose({
    fit: ankleRig.fit,
    pose: { mainDelta: [0, -0.08, 0], rotation: {} },
    joints: ankleRig.joints,
    supports: ankleSupports,
    allowMain: false,
  });
  assertWithinLimits(ankleRig.joints, ankleOut.pose);
  close(ankleOut.residuals[0].distanceM, 0, 1e-6);
  assert.ok(ankleOut.pose.rotation.leg_L_lower[0] < -0.5);
});

test('fully straight and one-way knee limits remain finite, exact when reachable, and clamped when blocked', () => {
  // Exact straight reach with straight bind pose and slight pre-bend bind pose.
  for (const padZ of [0, 0.019]) {
    const rig = makeBiped({ upperY: -0.35, lowerY: -0.35, padZ, hipY: 0.7 });
    const a = 0.35;
    const b = Math.hypot(0.35, padZ);
    const straightSupports = [
      { id: 'L', stance: true, weight: 1, at: [-0.152, 0.7 - (a + b), 0], normal: UP },
      { id: 'R', stance: true, weight: 1, at: [0.152, 0.7 - (a + b), 0], normal: UP },
    ];
    const out = solveGroundPose({ fit: rig.fit, pose: REST_POSE, joints: rig.joints, supports: straightSupports, allowMain: false });
    assertWithinLimits(rig.joints, out.pose);
    for (const r of out.residuals) close(r.distanceM, 0, 1e-6, `straight padZ=${padZ} ${r.id}`);
  }

  // Straight target when one-way negative knee cannot undo positive padZ pre-bend.
  const oneWayBlocked = makeBiped({
    padZ: 0.05,
    upperY: -0.35,
    lowerY: -0.35,
    hipY: 0.7,
    lowerLimits: { rx: [-1.0, 0], ry: [0, 0], rz: [0, 0] },
  });
  const reach = 0.35 + Math.hypot(0.35, 0.05);
  const blockedOut = solveGroundPose({
    fit: oneWayBlocked.fit,
    pose: REST_POSE,
    joints: oneWayBlocked.joints,
    supports: [
      { id: 'L', stance: true, weight: 1, at: [-0.152, 0.7 - reach, 0], normal: UP },
      { id: 'R', stance: true, weight: 1, at: [0.152, 0.7 - reach, 0], normal: UP },
    ],
    allowMain: false,
  });
  assertWithinLimits(oneWayBlocked.joints, blockedOut.pose);
  assert.ok(blockedOut.residuals[0].distanceM > 0.001);

  // One-way positive [0, 1.2] and one-way negative [-1.2, 0] under flexion.
  const posOnly = makeBiped({ padZ: 0.019, lowerLimits: { rx: [0, 1.2], ry: [-0.1, 0.1], rz: [-0.1, 0.1] } });
  const posSupports = plantSupports(posOnly.fit, posOnly.joints);
  const posOut = solveGroundPose({
    fit: posOnly.fit,
    pose: { mainDelta: [0, -0.05, 0], rotation: {} },
    joints: posOnly.joints,
    supports: posSupports,
    allowMain: false,
  });
  assertWithinLimits(posOnly.joints, posOut.pose);
  close(posOut.residuals[0].distanceM, 0, 1e-6);
  assert.ok(posOut.pose.rotation.leg_L_lower[0] > 0.5);

  const negOnly = makeBiped({ padZ: -0.019, lowerLimits: { rx: [-1.2, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1] } });
  const negSupports = plantSupports(negOnly.fit, negOnly.joints);
  const negOut = solveGroundPose({
    fit: negOnly.fit,
    pose: { mainDelta: [0, -0.05, 0], rotation: {} },
    joints: negOnly.joints,
    supports: negSupports,
    allowMain: false,
  });
  assertWithinLimits(negOnly.joints, negOut.pose);
  close(negOut.residuals[0].distanceM, 0, 1e-6);
  assert.ok(negOut.pose.rotation.leg_L_lower[0] < -0.5);

  // Locked knee [0, 0] remains strictly at 0 and matches independent forward kinematics;
  // locking both hip and knee keeps the rigid leg vertical with exact 0.05 m vertical residual.
  const locked = makeBiped({ padZ: 0, lowerLimits: { rx: [0, 0], ry: [0, 0], rz: [0, 0] } });
  const lockedSupports = plantSupports(locked.fit, locked.joints);
  const lockedOut = solveGroundPose({
    fit: locked.fit,
    pose: { mainDelta: [0, -0.05, 0], rotation: {} },
    joints: locked.joints,
    supports: lockedSupports,
    allowMain: false,
  });
  assertWithinLimits(locked.joints, lockedOut.pose);
  assert.deepEqual(lockedOut.pose.rotation.leg_L_lower, [0, 0, 0]);
  const lockedWorld = readBackWorld({ joints: locked.joints, pose: lockedOut.pose });
  const lockedPad = new Vector3(...locked.fit.contacts[0].at).applyMatrix4(lockedWorld.leg_L_lower);
  close(lockedOut.residuals[0].distanceM, lockedPad.distanceTo(new Vector3(...lockedSupports[0].at)), 1e-9);
  assert.ok(lockedOut.residuals[0].distanceM >= 0.05);

  const rigidLeg = makeBiped({
    padZ: 0,
    upperLimits: { rx: [0, 0], ry: [0, 0], rz: [0, 0] },
    lowerLimits: { rx: [0, 0], ry: [0, 0], rz: [0, 0] },
  });
  const rigidSupports = plantSupports(rigidLeg.fit, rigidLeg.joints);
  const rigidOut = solveGroundPose({
    fit: rigidLeg.fit,
    pose: { mainDelta: [0, -0.05, 0], rotation: {} },
    joints: rigidLeg.joints,
    supports: rigidSupports,
    allowMain: false,
  });
  assert.deepEqual(rigidOut.pose.rotation.leg_L_upper, [0, 0, 0]);
  assert.deepEqual(rigidOut.pose.rotation.leg_L_lower, [0, 0, 0]);
  close(rigidOut.residuals[0].distanceM, 0.05, 1e-6);
});

test('very short, degenerate, single-link and 3-link chains stay finite without NaN', () => {
  // Small but resolvable chain (1e-4 m links) still switches pole when limited.
  const micro = makeBiped({
    upperY: -1e-4,
    lowerY: -1e-4,
    padZ: 5e-6,
    hipX: 5e-5,
    hipY: 2e-4,
    lowerLimits: { rx: [-0.1, 1.2], ry: [-0.1, 0.1], rz: [-0.1, 0.1] },
  });
  const microSupports = plantSupports(micro.fit, micro.joints);
  const microOut = solveGroundPose({
    fit: micro.fit,
    pose: { mainDelta: [0, -2e-5, 0], rotation: {} },
    joints: micro.joints,
    supports: microSupports,
    allowMain: false,
  });
  assertWithinLimits(micro.joints, microOut.pose);
  close(microOut.residuals[0].distanceM, 0, 1e-9, 'micro chain');
  assert.ok(microOut.pose.rotation.leg_L_lower[0] > 0.5);

  // Sub-epsilon degenerate chain (1e-12 m links) stays finite.
  const subEps = makeBiped({ upperY: -1e-12, lowerY: -1e-12, padZ: 0, hipX: 1e-12, hipY: 2e-12 });
  const subSupports = [
    { id: 'L', stance: true, weight: 1, at: [-1e-12, 0, 0], normal: UP },
    { id: 'R', stance: true, weight: 1, at: [1e-12, 0, 0], normal: UP },
  ];
  const subOut = solveGroundPose({ fit: subEps.fit, pose: REST_POSE, joints: subEps.joints, supports: subSupports, allowMain: false });
  assertWithinLimits(subEps.joints, subOut.pose);
  assert.ok(Number.isFinite(subOut.residuals[0].distanceM));

  // Single-link gel contact and zero-tip 2-bone chain (separate=true, lengths.length=1).
  const gelJoints = {
    root: { name: 'root', parentId: null, pivotLocal: { x: 0, y: 0, z: 0 } },
    body: { name: 'body', parentId: 'root', pivotLocal: { x: 0, y: 0.3, z: 0 }, main: true, limits: jointLimits('body', true) },
  };
  const gelFit = readMotionFit({
    version: 1,
    preset: 'gel',
    contacts: [{ id: 'base', chain: ['body'], at: [0, -0.3, 0], up: UP, forward: FORWARD }],
  }, gelJoints);
  const gelOut = solveGroundPose({
    fit: gelFit,
    pose: REST_POSE,
    joints: gelJoints,
    supports: [{ id: 'base', stance: true, weight: 0.5, at: [0, 0, 0.05], normal: UP }],
    allowMain: false,
  });
  assertWithinLimits(gelJoints, gelOut.pose);
  assert.ok(Number.isFinite(gelOut.residuals[0].distanceM));

  const zeroTip = makeBiped({ separateAnkle: false, lowerY: 0, padZ: 0, hipY: 0.323 });
  const zeroTipSupports = plantSupports(zeroTip.fit, zeroTip.joints);
  const zeroTipOut = solveGroundPose({
    fit: zeroTip.fit,
    pose: { mainDelta: [0, -0.05, 0], rotation: {} },
    joints: zeroTip.joints,
    supports: zeroTipSupports,
    allowMain: false,
  });
  assertWithinLimits(zeroTip.joints, zeroTipOut.pose);
  assert.ok(Number.isFinite(zeroTipOut.residuals[0].distanceM));

  // 4-bone (3-link FABRIK) quadruped switches pole when front lower knee hits asymmetric stop.
  const hockQuad = makeQuadruped({
    extraHock: true,
    frontLowerLimits: { rx: [-0.15, 1.3], ry: [-0.2, 0.2], rz: [-0.2, 0.2] },
  });
  const hockSupports = plantSupports(hockQuad.fit, hockQuad.joints);
  const hockOut = solveGroundPose({
    fit: hockQuad.fit,
    pose: { mainDelta: [0, -0.08, 0], rotation: {} },
    joints: hockQuad.joints,
    supports: hockSupports,
    allowMain: false,
  });
  assertWithinLimits(hockQuad.joints, hockOut.pose);
  assert.ok(hockOut.residuals.every((r) => Number.isFinite(r.distanceM) && r.distanceM < 0.02));
});

test('unreachable tie-breaking follows pad residual, bend continuity, and fixed legacy order', () => {
  // Asymmetric both-clamped: pick side with strictly smaller residual, still report real gap.
  const asym = makeBiped({
    padZ: 0,
    upperY: -0.4,
    lowerY: -0.4,
    hipY: 0.8,
    lowerLimits: { rx: [-0.15, 0.45], ry: [-0.1, 0.1], rz: [-0.1, 0.1] },
  });
  const asymSupports = plantSupports(asym.fit, asym.joints);
  const asymOut = solveGroundPose({
    fit: asym.fit,
    pose: { mainDelta: [0, -0.25, 0], rotation: {} },
    joints: asym.joints,
    supports: asymSupports,
    allowMain: false,
  });
  assertWithinLimits(asym.joints, asymOut.pose);
  close(asymOut.pose.rotation.leg_L_lower[0], 0.45, 1e-6);
  assert.ok(asymOut.residuals[0].distanceM > 0.2, 'must keep true residual when both poles clamp');

  // Symmetric both-clamped: equal residual breaks tie by bend continuity with incoming knee pose.
  const sym = makeBiped({
    padZ: 0,
    upperY: -0.4,
    lowerY: -0.4,
    hipY: 0.8,
    lowerLimits: { rx: [-0.2, 0.2], ry: [-0.1, 0.1], rz: [-0.1, 0.1] },
  });
  const symSupports = plantSupports(sym.fit, sym.joints);
  const priorNeg = solveGroundPose({
    fit: sym.fit,
    pose: { mainDelta: [0, -0.15, 0], rotation: { leg_L_lower: [-0.15, 0, 0], leg_R_lower: [-0.15, 0, 0] } },
    joints: sym.joints,
    supports: symSupports,
    allowMain: false,
  });
  const priorPos = solveGroundPose({
    fit: sym.fit,
    pose: { mainDelta: [0, -0.15, 0], rotation: { leg_L_lower: [0.15, 0, 0], leg_R_lower: [0.15, 0, 0] } },
    joints: sym.joints,
    supports: symSupports,
    allowMain: false,
  });
  close(priorNeg.residuals[0].distanceM, priorPos.residuals[0].distanceM, 1e-9);
  close(priorNeg.pose.rotation.leg_L_lower[0], -0.2, 1e-6, 'continuity keeps negative bend');
  close(priorPos.pose.rotation.leg_L_lower[0], 0.2, 1e-6, 'continuity keeps positive bend');

  // Neutral incoming bend ties on both residual and continuity -> fixed order keeps legacy pole sign.
  const neutral = solveGroundPose({
    fit: sym.fit,
    pose: { mainDelta: [0, -0.15, 0], rotation: {} },
    joints: sym.joints,
    supports: symSupports,
    allowMain: false,
  });
  close(neutral.pose.rotation.leg_L_lower[0], 0.2, 1e-6, 'neutral tie retains legacy +1');

  const quadSym = makeQuadruped({
    frontLowerLimits: { rx: [-0.2, 0.2], ry: [-0.1, 0.1], rz: [-0.1, 0.1] },
    hindLowerLimits: { rx: [-0.2, 0.2], ry: [-0.1, 0.1], rz: [-0.1, 0.1] },
  });
  const quadSupports = plantSupports(quadSym.fit, quadSym.joints);
  const quadNeutral = solveGroundPose({
    fit: quadSym.fit,
    pose: { mainDelta: [0, -0.15, 0], rotation: {} },
    joints: quadSym.joints,
    supports: quadSupports,
    allowMain: false,
  });
  close(quadNeutral.pose.rotation.lower_FL[0], -0.2, 1e-6, 'neutral tie retains legacy FL -1');
  close(quadNeutral.pose.rotation.lower_BL[0], 0.2, 1e-6, 'neutral tie retains legacy BL +1');

  // Beyond rigid reach and inside minimum reach (|a - b|) report exact geometric floor.
  const unequal = makeBiped({ padZ: 0, upperY: -0.5, lowerY: -0.2, hipY: 0.7 });
  const farOut = solveGroundPose({
    fit: unequal.fit,
    pose: REST_POSE,
    joints: unequal.joints,
    supports: [
      { id: 'L', stance: true, weight: 1, at: [-0.152, -0.25, 0], normal: UP },
      { id: 'R', stance: true, weight: 1, at: [0.152, -0.25, 0], normal: UP },
    ],
    allowMain: false,
  });
  assertWithinLimits(unequal.joints, farOut.pose);
  close(farOut.residuals[0].distanceM, 0.25, 1e-6);

  const nearOut = solveGroundPose({
    fit: unequal.fit,
    pose: REST_POSE,
    joints: unequal.joints,
    supports: [
      { id: 'L', stance: true, weight: 1, at: [-0.152, 0.6, 0], normal: UP },
      { id: 'R', stance: true, weight: 1, at: [0.152, 0.6, 0], normal: UP },
    ],
    allowMain: false,
  });
  assertWithinLimits(unequal.joints, nearOut.pose);
  assert.ok(nearOut.residuals[0].distanceM >= 0.2 - 1e-6, 'cannot shrink inside |a - b|');
});

test('left/right mirror symmetry, order invariance, weight ramp stability, and zero input pollution', () => {
  const rig = makeBiped({
    padZ: 0.019,
    lowerLimits: { rx: [-0.18, 0.98], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
  });
  const baseSupports = plantSupports(rig.fit, rig.joints);

  // Mirror across YZ plane: negated pelvis ry/rz swaps L and R exact residuals and rx, negating ry/rz.
  const leftTilt = solveGroundPose({
    fit: rig.fit,
    pose: { mainDelta: [0, -0.02, 0], rotation: { pelvis: [-0.12, 0.06, 0.05] } },
    joints: rig.joints,
    supports: baseSupports,
    allowMain: true,
  });
  const rightTilt = solveGroundPose({
    fit: rig.fit,
    pose: { mainDelta: [0, -0.02, 0], rotation: { pelvis: [-0.12, -0.06, -0.05] } },
    joints: rig.joints,
    supports: baseSupports,
    allowMain: true,
  });
  close(leftTilt.residuals[0].distanceM, rightTilt.residuals[1].distanceM, 1e-9);
  close(leftTilt.residuals[1].distanceM, rightTilt.residuals[0].distanceM, 1e-9);
  for (const part of ['upper', 'lower']) {
    const aL = leftTilt.pose.rotation[`leg_L_${part}`];
    const bR = rightTilt.pose.rotation[`leg_R_${part}`];
    close(aL[0], bR[0], 1e-7, `mirror ${part}.rx`);
    close(aL[1], -bR[1], 1e-7, `mirror ${part}.ry`);
    close(aL[2], -bR[2], 1e-7, `mirror ${part}.rz`);
  }

  // Reversed joints and reversed supports produce bit-identical pose and matching per-id residuals.
  const reversed = solveGroundPose({
    fit: rig.fit,
    pose: { mainDelta: [0, -0.02, 0], rotation: { pelvis: [-0.12, 0.06, 0.05] } },
    joints: Object.values(rig.joints).reverse(),
    supports: [...baseSupports].reverse(),
    allowMain: true,
  });
  assert.deepEqual(reversed, leftTilt);

  // Weight handoff selects pole from full IK (consistent sign and monotonically decreasing residual).
  const ramp = [0.2, 0.5, 1.0].map((weight) => solveGroundPose({
    fit: rig.fit,
    pose: { mainDelta: [0, -0.03, 0], rotation: {} },
    joints: rig.joints,
    supports: baseSupports.map((s) => ({ ...s, weight })),
    allowMain: false,
  }));
  assert.ok(ramp[0].pose.rotation.leg_L_lower[0] > 0);
  assert.ok(ramp[1].pose.rotation.leg_L_lower[0] > ramp[0].pose.rotation.leg_L_lower[0]);
  assert.ok(ramp[2].pose.rotation.leg_L_lower[0] > ramp[1].pose.rotation.leg_L_lower[0]);
  assert.ok(ramp[0].residuals[0].distanceM > ramp[1].residuals[0].distanceM);
  assert.ok(ramp[1].residuals[0].distanceM > ramp[2].residuals[0].distanceM);
  close(ramp[2].residuals[0].distanceM, 0, 1e-6);

  // Deep-frozen inputs across alternate-accepted, alternate-rejected, and null-prototype rotation.
  for (const drop of [-0.03, -0.002]) {
    const input = {
      fit: rig.fit,
      joints: rig.joints,
      pose: { mainDelta: [0, drop, 0], rotation: { pelvis: [-0.1, 0, 0.02], leg_L_upper: [0.05, 0, 0] } },
      actorWorld: [...IDENTITY],
      supports: structuredClone(baseSupports),
      allowMain: false,
    };
    const copy = structuredClone(input);
    deepFreeze(input);
    const out1 = solveGroundPose(input);
    const out2 = solveGroundPose(input);
    assert.deepEqual(input, copy);
    assert.deepEqual(out1, out2);
    assert.equal(Object.hasOwn(input.pose.rotation, 'leg_L_lower'), false);
  }

  const nullRot = Object.create(null);
  nullRot.pelvis = [0, 0, 0];
  const nullOut = solveGroundPose({
    fit: rig.fit,
    joints: rig.joints,
    pose: { mainDelta: [0, -0.03, 0], rotation: nullRot },
    supports: baseSupports,
    allowMain: false,
  });
  close(nullOut.residuals[0].distanceM, 0, 1e-6);

  // Discarded alternate trial when primary wins (both clamped, primary better) stays unpolluted.
  const priWins = makeBiped({
    padZ: 0.019,
    lowerLimits: { rx: [-0.45, 0.15], ry: [-0.1, 0.1], rz: [-0.1, 0.1] },
  });
  const priSupports = plantSupports(priWins.fit, priWins.joints);
  const priInput = {
    fit: priWins.fit,
    joints: priWins.joints,
    pose: { mainDelta: [0, -0.25, 0], rotation: { leg_L_upper: [0.02, 0, 0] } },
    supports: priSupports,
    allowMain: false,
  };
  const priCopy = structuredClone(priInput);
  deepFreeze(priInput);
  const priOut = solveGroundPose(priInput);
  assert.deepEqual(priInput, priCopy);
  close(priOut.pose.rotation.leg_L_lower[0], -0.45, 1e-6);

  // poseFrame keeps its exact public API key set (no leaked internal rotation map).
  const frame = poseFrame({ joints: rig.joints, pose: REST_POSE });
  assert.deepEqual(
    Object.keys(frame).sort(),
    ['main', 'move', 'nodes', 'orient', 'refresh', 'result', 'set', 'update'],
  );
});

test('invalid inputs and unverified supports are rejected or skipped cleanly', () => {
  const rig = makeBiped();
  const supports = plantSupports(rig.fit, rig.joints);

  // Unverified support returns status unverified without altering pose.
  const unverified = solveGroundPose({
    fit: rig.fit,
    pose: REST_POSE,
    joints: rig.joints,
    supports: supports.map((s) => ({ ...s, at: null, normal: null, status: 'unverified' })),
  });
  assert.deepEqual(unverified.pose, REST_POSE);
  assert.deepEqual(unverified.residuals, [{ id: 'L', status: 'unverified' }, { id: 'R', status: 'unverified' }]);

  // Invalid weights, duplicate/unknown support ids, non-rigid matrix, non-unit normal, broken chain.
  assert.throws(() => solveGroundPose({
    fit: rig.fit,
    pose: REST_POSE,
    joints: rig.joints,
    supports: [{ ...supports[0], weight: 1.5 }, supports[1]],
  }), TypeError);
  assert.throws(() => solveGroundPose({
    fit: rig.fit,
    pose: REST_POSE,
    joints: rig.joints,
    supports: [supports[0], supports[0]],
  }), TypeError);
  assert.throws(() => solveGroundPose({
    fit: rig.fit,
    pose: REST_POSE,
    joints: rig.joints,
    actorWorld: new Matrix4().makeScale(2, 1, 1).elements,
    supports,
  }), RangeError);
  assert.throws(() => solveGroundPose({
    fit: rig.fit,
    pose: REST_POSE,
    joints: rig.joints,
    supports: [{ ...supports[0], normal: [0, 2, 0] }, supports[1]],
  }), RangeError);

  const cyclic = structuredClone(rig.joints);
  cyclic.leg_L_upper.parentId = 'leg_L_lower';
  assert.throws(() => solveGroundPose({ fit: rig.fit, pose: REST_POSE, joints: cyclic, supports }), TypeError);

  const brokenFit = {
    version: 1,
    preset: 'humanoid',
    contacts: [
      { id: 'L', chain: ['pelvis', 'leg_L_lower'], at: [0, -0.34, 0], up: UP, forward: FORWARD },
      rig.fit.contacts[1],
    ],
    anchors: [],
  };
  assert.throws(() => solveGroundPose({ fit: brokenFit, pose: REST_POSE, joints: rig.joints, supports }), TypeError);
});
