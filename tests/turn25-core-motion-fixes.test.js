import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ATTACK_STYLES,
  computeMassScale,
  inferAttackStyle,
  motionDNA,
} from '../src/core/creature_motion/CreatureMotionDNA.js';
import {
  ActionPose,
  isFrontLimb,
  jawAngle,
} from '../src/core/creature_motion/CreatureActions.js';
import { createFittedMotion } from '../src/core/creature_motion/FittedMotion.js';
import {
  isHeavyPawEligible,
  sampleHeavyStrike,
} from '../src/core/creature_motion/HeavyStrike.js';
import { sampleGelCycle } from '../src/core/creature_motion/GelCycle.js';
import { readMotionFit } from '../src/core/creature_motion/MotionFit.js';
import { sampleBipedSwing } from '../src/core/creature_motion/BipedSwing.js';
import { solveGroundPose } from '../src/core/creature_motion/ContactSolve.js';
import { jointLimits } from '../src/core/creature_motion/JointConstraints.js';
import { rig } from '../src/core/VoxelV3RigKernel.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const RAD2DEG = 180 / Math.PI;
const UP = [0, 1, 0];
const FWD = [0, 0, 1];

function cosineSimilarity(a, b) {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < n; i += 1) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na <= 1e-12 || nb <= 1e-12) return 0;
  return dot / Math.sqrt(na * nb);
}

function makeBoxPainter(color = 0x808080) {
  return (g, ax, ay, az) => {
    for (let x = -1; x <= 1; x += 1) {
      for (let y = -1; y <= 1; y += 1) {
        for (let z = -1; z <= 1; z += 1) {
          g.set(ax + x, ay + y, az + z, color);
        }
      }
    }
  };
}

function buildTestBiped({ id = 'test_biped', archetype = 'biped', withArms = true, withWings = false, wingPivotX = 1, motionProfile = {}, motionFit = null } = {}) {
  const box = makeBoxPainter();
  const b = rig(id, 0.04, archetype, {}, { motionProfile, ...(motionFit ? { motionFit } : {}) });
  b.bone('root', null, [0, 0, 0], [1, 1, 1], [0, 0, 0], null);
  b.bone('pelvis', 'root', [0, 14, 0], [5, 5, 5], [2, 2, 2], box);
  b.bone('torso', 'pelvis', [0, 6, 0], [5, 5, 5], [2, 2, 2], box);
  b.bone('neck', 'torso', [0, 5, 0], [3, 3, 3], [1, 1, 1], box);
  b.bone('head', 'neck', [0, 4, 1], [5, 5, 5], [2, 2, 2], box);
  b.bone('jaw', 'head', [0, -1, 2], [3, 3, 3], [1, 1, 1], box);
  b.bone('leg_L_upper', 'pelvis', [-3, -1, 0], [3, 7, 3], [1, 6, 1], box);
  b.bone('leg_L_lower', 'leg_L_upper', [0, -6, 0], [3, 7, 3], [1, 6, 1], box);
  b.bone('leg_R_upper', 'pelvis', [3, -1, 0], [3, 7, 3], [1, 6, 1], box);
  b.bone('leg_R_lower', 'leg_R_upper', [0, -6, 0], [3, 7, 3], [1, 6, 1], box);
  if (withArms) {
    b.bone('arm_L_upper', 'torso', [-4, 4, 0], [3, 6, 3], [1, 5, 1], box);
    b.bone('arm_L_lower', 'arm_L_upper', [0, -5, 0], [3, 6, 3], [1, 5, 1], box);
    b.bone('arm_R_upper', 'torso', [4, 4, 0], [3, 6, 3], [1, 5, 1], box);
    b.bone('arm_R_lower', 'arm_R_upper', [0, -5, 0], [3, 6, 3], [1, 5, 1], box);
  }
  if (withWings) {
    b.bone('wing_L_shoulder', 'torso', [-3, 3, 0], [3, 3, 3], [1, 1, 1], box);
    b.bone('wing_L_wrist', 'wing_L_shoulder', [-wingPivotX, 0, -1], [3, 3, 3], [1, 1, 1], box);
    b.bone('wing_R_shoulder', 'torso', [3, 3, 0], [3, 3, 3], [1, 1, 1], box);
    b.bone('wing_R_wrist', 'wing_R_shoulder', [wingPivotX, 0, -1], [3, 3, 3], [1, 1, 1], box);
  }
  return b.complete();
}

function makeSyntheticQuadruped(preset = 'heavy') {
  const joints = {};
  const add = (name, parentId, pivotLocal, main = false) => {
    joints[name] = {
      name,
      parentId,
      pivotLocal: { x: pivotLocal[0], y: pivotLocal[1], z: pivotLocal[2] },
      position: { x: pivotLocal[0], y: pivotLocal[1], z: pivotLocal[2] },
      rotation: { x: 0, y: 0, z: 0 },
      limits: jointLimits(name, main),
      main,
    };
  };
  add('root', null, [0, 0, 0]);
  add('pelvis', 'root', [0, 0.8, -0.4], true);
  add('torso', 'pelvis', [0, 0, 0.4]);
  add('neck_0', 'torso', [0, 0.05, 0.35]);
  add('head', 'neck_0', [0, 0.05, 0.45]);
  const contacts = ['FL', 'FR', 'BL', 'BR'].map((id) => {
    const front = id[0] === 'F';
    const chain = [`leg_${id}_upper`, `leg_${id}_lower`, `pad_${id}`];
    add(chain[0], front ? 'torso' : 'pelvis', [id[1] === 'L' ? -0.22 : 0.22, 0, front ? 0.35 : 0]);
    add(chain[1], chain[0], [0, -0.33, 0]);
    add(chain[2], chain[1], [0, -0.39, 0]);
    return { id, chain, at: [0, -0.08, 0.025], up: UP, forward: FWD };
  });
  const anchors = [{ id: 'muzzle', bone: 'head', at: [0, -0.07, 0.36], up: UP, forward: FWD }];
  const fit = readMotionFit({ version: 1, preset, contacts, anchors }, joints);
  return { joints, nodes: Object.values(joints), fit, bounds: { min: { x: -0.4, y: 0, z: -0.9 }, max: { x: 0.4, y: 1.4, z: 0.9 } } };
}

function makeActionRigBones(heightM = 1.0, lengthM = 1.0) {
  const mk = (name, role, opts = {}) => ({
    joint: {
      name,
      pivotLocal: { x: 0, y: opts.pivotY ?? heightM * 0.5, z: 0 },
      position: { x: 0, y: opts.pivotY ?? heightM * 0.5, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      phase: opts.phase ?? 0,
      limits: { rx: [-1.5, 1.5], ry: [-1.5, 1.5], rz: [-1.5, 1.5] },
    },
    role,
    segment: opts.segment ?? 0,
    side: opts.side ?? 1,
    fold: opts.fold ?? 0,
    tuck: opts.tuck ?? 0.48,
    rest: opts.rest ?? -2.48,
    stroke: opts.stroke ?? 0.45,
    main: Boolean(opts.main),
    front: opts.front ?? true,
    end: Boolean(opts.end),
    lower: Boolean(opts.lower),
    body: Boolean(opts.body),
    rear: Boolean(opts.rear),
    limb: Boolean(opts.limb),
    share: opts.share ?? 1,
    sweepShare: opts.sweepShare ?? 1,
    bendSign: opts.bendSign,
  });
  return [
    mk('pelvis', 'pelvis', { main: true, body: true, rear: true, pivotY: heightM * 0.48 }),
    mk('torso', 'torso', { body: true, pivotY: heightM * 0.2 }),
    mk('neck', 'neck', { share: 0.5, pivotY: heightM * 0.14 }),
    mk('head', 'head', { share: 0.5, pivotY: heightM * 0.12 }),
    mk('jaw', 'jaw', { pivotY: -0.04 }),
    mk('arm_L_upper', 'arm', { limb: true, side: -1, front: true }),
    mk('arm_L_lower', 'arm', { limb: true, side: -1, front: true, lower: true }),
    mk('arm_R_upper', 'arm', { limb: true, side: 1, front: true }),
    mk('arm_R_lower', 'arm', { limb: true, side: 1, front: true, lower: true }),
    mk('leg_FL_upper', 'leg', { limb: true, side: -1, front: true, phase: 0 }),
    mk('leg_BL_upper', 'leg', { limb: true, side: -1, front: false, phase: Math.PI }),
    mk('wing_L_wrist', 'wing', { side: -1, fold: 2, rest: -2.48 }),
    mk('tail_0', 'tail', { segment: 0, sweepShare: 1 }),
  ];
}

function sampleStyleSignature(style, archetype = 'quadruped', heightM = 1.2, lengthM = 1.4) {
  const dna = motionDNA({ attackStyle: style }, archetype, { heightM, lengthM });
  const action = new ActionPose();
  const bones = makeActionRigBones(heightM, lengthM);
  const byName = Object.fromEntries(bones.map((b) => [b.joint.name, b.joint]));
  const sig = [];
  for (let i = 0; i < 12; i += 1) {
    const t = (i / 11) * (dna.windup + dna.strike + dna.recovery);
    for (const b of bones) {
      b.joint.position.x = b.joint.pivotLocal.x;
      b.joint.position.y = b.joint.pivotLocal.y;
      b.joint.position.z = b.joint.pivotLocal.z;
      b.joint.rotation.x = 0;
      b.joint.rotation.y = 0;
      b.joint.rotation.z = 0;
    }
    action.sample('attack', t, t * 5, dna, { heightM, lengthM });
    for (const b of bones) action.apply(b, { heightM, lengthM });
    const dyNorm = (byName.pelvis.position.y - byName.pelvis.pivotLocal.y) / heightM;
    const dzNorm = (byName.pelvis.position.z - byName.pelvis.pivotLocal.z) / lengthM;
    const tRx = byName.pelvis.rotation.x + byName.torso.rotation.x;
    const tRy = byName.pelvis.rotation.y + byName.torso.rotation.y;
    const hRx = byName.neck.rotation.x + byName.head.rotation.x;
    const hRy = byName.neck.rotation.y + byName.head.rotation.y;
    const jRx = byName.jaw.rotation.x;
    const legRx = byName.leg_FL_upper.rotation.x;
    const tailRy = byName.tail_0.rotation.y;
    const armRx = byName.arm_R_upper.rotation.x;
    sig.push(dyNorm, dzNorm, tRx, tRy, hRx, hRy, jRx, legRx, tailRy, armRx);
  }
  return sig;
}

// ============================================================================
// S1: Grounded idle pelvis drift ~0 and breathing moved to torso/chest
// ============================================================================
test('S1: grounded idle keeps pelvis vertical/lateral drift near zero and routes breathing to torso', (t) => {
  const h = buildTestBiped({ id: 't25_s1_biped', archetype: 'biped', motionProfile: { archetype: 'biped' } });
  t.after(() => h.dispose());

  let maxDyMm = 0;
  let maxDxMm = 0;
  let minTorsoRx = Infinity;
  let maxTorsoRx = -Infinity;
  for (let f = 0; f < 75; f += 1) {
    h.animate(f / 30, 'idle', { distance: 5 });
    const pelvis = h.joints.pelvis;
    const torso = h.joints.torso;
    maxDyMm = Math.max(maxDyMm, Math.abs((pelvis.position.y - pelvis.pivotLocal.y) * 1000));
    maxDxMm = Math.max(maxDxMm, Math.abs((pelvis.position.x - pelvis.pivotLocal.x) * 1000));
    minTorsoRx = Math.min(minTorsoRx, torso.rotation.x);
    maxTorsoRx = Math.max(maxTorsoRx, torso.rotation.x);
  }
  assert.ok(maxDyMm <= 3.0, `S1 grounded idle pelvis vertical drift ${maxDyMm.toFixed(3)} mm > 3.0 mm`);
  assert.ok(maxDxMm <= 3.0, `S1 grounded idle pelvis lateral drift ${maxDxMm.toFixed(3)} mm > 3.0 mm`);
  assert.ok(maxTorsoRx - minTorsoRx > 0.005, `S1 breathing must animate torso pitch, got range ${(maxTorsoRx - minTorsoRx).toFixed(5)} rad`);
});

// ============================================================================
// S2: Elbow flexion <= 0 and leg bendSign respected without -primary flip
// ============================================================================
test('S2: elbow flexion stays <= 0 across walk/run/attack and ContactSolve never flips leg bendSign', (t) => {
  // 2a: Direct ActionPose & FittedMotion forearm flexion <= 0.
  const dna = motionDNA({ archetype: 'biped', attackStyle: 'club_overhead' }, 'biped', { heightM: 2.2, lengthM: 1.0 });
  const action = new ActionPose();
  const bones = makeActionRigBones(2.2, 1.0);
  const armR = bones.find((b) => b.joint.name === 'arm_R_lower');
  for (const clip of ['walk', 'run', 'attack', 'attack_charge']) {
    for (let f = 0; f < 30; f += 1) {
      armR.joint.rotation.x = 0;
      action.sample(clip, f / 30, f * 0.4, dna, { heightM: 2.2, lengthM: 1.0 });
      action.apply(armR, { heightM: 2.2, lengthM: 1.0 });
      assert.ok(armR.joint.rotation.x <= 1e-6, `S2 ActionPose ${clip} elbow bent backward: ${armR.joint.rotation.x}`);
    }
  }

  // 2b: Full biped rig walk/run elbow flexion <= 0.
  const h = buildTestBiped({ id: 't25_s2_biped', archetype: 'biped', withArms: true, motionProfile: { archetype: 'biped' } });
  t.after(() => h.dispose());
  for (const clip of ['walk', 'run']) {
    for (let f = 0; f < 45; f += 1) {
      h.animate(f / 30, clip, { distance: 5 });
      for (const name of ['arm_L_lower', 'arm_R_lower']) {
        const deg = h.joints[name].rotation.x * RAD2DEG;
        assert.ok(deg <= 3.0, `S2 ${clip} ${name} bent backward to +${deg.toFixed(2)} deg`);
      }
    }
  }

  // 2c: ContactSolve respects bendSign without flipping to -primary.
  const quad = makeSyntheticQuadruped('canid');
  const fitNeg = {
    ...quad.fit,
    bendSign: -1,
    contacts: quad.fit.contacts.map((c) => ({ ...c, bendSign: -1 })),
  };
  const solved = solveGroundPose({
    fit: fitNeg,
    joints: quad.joints,
    pose: { mainDelta: [0, -0.04, 0], rotation: {} },
    supports: fitNeg.contacts.map((c) => ({ id: c.id, stance: true, weight: 1, at: [0, 0, 0], normal: UP })),
    allowMain: false,
  });
  for (const c of fitNeg.contacts) {
    const knee = solved.pose.rotation[c.chain[1]]?.[0] ?? 0;
    assert.ok(knee <= 0.05, `S2 ContactSolve flipped negative bendSign on ${c.chain[1]}: ${knee}`);
  }
});

// ============================================================================
// S3: avian & digitigrade_biped presets in MotionFit, BipedSwing kneeSign = -1, no human crouch
// ============================================================================
test('S3: MotionFit supports avian & digitigrade_biped with bendSign, avian kneeSign = -1, no human crouch', () => {
  const joints = {
    root: { name: 'root', parentId: null, pivotLocal: { x: 0, y: 0, z: 0 }, position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
    pelvis: { name: 'pelvis', parentId: 'root', pivotLocal: { x: 0, y: 0.6, z: 0 }, position: { x: 0, y: 0.6, z: 0 }, rotation: { x: 0, y: 0, z: 0 }, main: true, limits: jointLimits('pelvis', true) },
    leg_L_upper: { name: 'leg_L_upper', parentId: 'pelvis', pivotLocal: { x: -0.1, y: -0.02, z: 0 }, position: { x: -0.1, y: -0.02, z: 0 }, rotation: { x: 0, y: 0, z: 0 }, limits: jointLimits('leg_L_upper', false) },
    leg_L_lower: { name: 'leg_L_lower', parentId: 'leg_L_upper', pivotLocal: { x: 0, y: -0.28, z: 0 }, position: { x: 0, y: -0.28, z: 0 }, rotation: { x: 0, y: 0, z: 0 }, limits: jointLimits('leg_L_lower', false, { rx: [-1.1, 0.15] }) },
    leg_R_upper: { name: 'leg_R_upper', parentId: 'pelvis', pivotLocal: { x: 0.1, y: -0.02, z: 0 }, position: { x: 0.1, y: -0.02, z: 0 }, rotation: { x: 0, y: 0, z: 0 }, limits: jointLimits('leg_R_upper', false) },
    leg_R_lower: { name: 'leg_R_lower', parentId: 'leg_R_upper', pivotLocal: { x: 0, y: -0.28, z: 0 }, position: { x: 0, y: -0.28, z: 0 }, rotation: { x: 0, y: 0, z: 0 }, limits: jointLimits('leg_R_lower', false, { rx: [-1.1, 0.15] }) },
  };
  const contacts = ['L', 'R'].map((id) => ({
    id,
    chain: [`leg_${id}_upper`, `leg_${id}_lower`],
    at: [0, -0.3, 0.02],
    up: UP,
    forward: FWD,
  }));

  for (const preset of ['avian', 'digitigrade_biped']) {
    const fit = readMotionFit({ version: 1, preset, bendSign: -1, contacts, anchors: [] }, joints);
    assert.equal(fit.preset, preset, `S3 MotionFit must accept ${preset}`);

    // BipedSwing must drive avian/digitigrade knee with kneeSign = -1 (<= 0 during swing).
    let minKnee = Infinity;
    for (let i = 0; i < 20; i += 1) {
      const step = sampleBipedSwing({ fit, phase: i / 20, speedMps: 1.5, legM: 0.58, strideM: 0.7 });
      minKnee = Math.min(minKnee, step.pose.rotation.leg_L_lower[0], step.pose.rotation.leg_R_lower[0]);
      assert.ok(step.pose.rotation.leg_L_lower[0] <= 1e-6, `S3 ${preset} leg_L_lower must bend <= 0`);
    }
    assert.ok(minKnee < -0.1, `S3 ${preset} swing knee must flex negatively, got ${minKnee}`);
  }

  // FittedMotion must NOT run humanoid posture_cycle (crouch) on avian preset.
  const avianFit = readMotionFit({ version: 1, preset: 'avian', contacts, anchors: [] }, joints);
  const fitted = createFittedMotion({ fit: avianFit, nodes: Object.values(joints), bounds: { min: { y: 0 }, max: { y: 0.9 } } });
  const dna = motionDNA({ archetype: 'avian_winged' }, 'avian');
  fitted.finish(0.5, 'crouch', { stage: 'hold', u: 1 }, dna, 0.5);
  assert.ok(Math.abs(joints.pelvis.position.y - joints.pelvis.pivotLocal.y) < 0.01, 'S3 avian must not execute humanoid crouch drop');
});

// ============================================================================
// S4: Avian preen unilateral wing lift >= 15 deg, neck/head dip >= 20 deg, beak peck >= 6 deg
// ============================================================================
test('S4: avian preen lifts one wing >= 15 deg, dips neck/head >= 20 deg, pecks beak >= 6 deg, distinct from idle', (t) => {
  // Verify ActionPose preserves preen wing angles instead of overwriting with rest fold.
  const action = new ActionPose();
  const dna = motionDNA({ archetype: 'avian_winged', wingBind: 'folded' }, 'avian');
  const wingBone = makeActionRigBones(0.6, 0.5).find((b) => b.joint.name === 'wing_L_wrist');
  wingBone.joint.rotation.z = 0.52;
  action.sample('preen', 0.4, 2.0, dna);
  action.apply(wingBone);
  assert.equal(wingBone.joint.rotation.z, 0.52, 'S4 ActionPose must not overwrite wing rotation during preen');

  // Full avian rig preen articulation check (requires 300A CreatureMotionDriver S4).
  const bird = buildTestBiped({
    id: 't25_s4_crane',
    archetype: 'avian',
    withArms: false,
    withWings: true,
    motionProfile: { archetype: 'avian_winged', idle: 'preen' },
  });
  t.after(() => bird.dispose());

  let idleWingMean = 0;
  let idleHeadX = 0;
  const frames = 60;
  for (let f = 0; f < frames; f += 1) {
    bird.animate(f / 30, 'idle', { distance: 5 });
    idleWingMean += (bird.joints.wing_L_shoulder.rotation.z * RAD2DEG) / frames;
    idleHeadX += (bird.joints.head.rotation.x * RAD2DEG) / frames;
  }

  let maxWingDiff = 0;
  let maxHeadNeckDiff = 0;
  let minBeak = Infinity;
  let maxBeak = -Infinity;
  for (let f = 0; f < frames; f += 1) {
    bird.animate(f / 30, 'preen', { distance: 5 });
    const wL = Math.abs(bird.joints.wing_L_shoulder.rotation.z * RAD2DEG - idleWingMean);
    const wR = Math.abs(bird.joints.wing_R_shoulder.rotation.z * RAD2DEG + idleWingMean);
    maxWingDiff = Math.max(maxWingDiff, wL, wR);
    const hn = Math.hypot(
      bird.joints.head.rotation.x * RAD2DEG - idleHeadX,
      bird.joints.head.rotation.y * RAD2DEG,
      bird.joints.neck.rotation.x * RAD2DEG,
      bird.joints.neck.rotation.y * RAD2DEG,
    );
    maxHeadNeckDiff = Math.max(maxHeadNeckDiff, hn);
    const jawDeg = bird.joints.jaw.rotation.x * RAD2DEG;
    minBeak = Math.min(minBeak, jawDeg);
    maxBeak = Math.max(maxBeak, jawDeg);
  }
  assert.ok(maxWingDiff >= 15.0, `S4 preen unilateral wing lift ${maxWingDiff.toFixed(2)} deg < 15 deg`);
  assert.ok(maxHeadNeckDiff >= 20.0, `S4 preen neck/head dip ${maxHeadNeckDiff.toFixed(2)} deg < 20 deg`);
  assert.ok(maxBeak - minBeak >= 6.0, `S4 preen beak micro-peck ${(maxBeak - minBeak).toFixed(2)} deg < 6 deg`);
});

// ============================================================================
// S5: wingBind 'folded' | 'spread' eliminates -142 deg chest clip
// ============================================================================
test('S5: wingBind folded/spread prevents -142 deg wrist overfold clip and preserves fly_flap range', () => {
  const dnaFolded = motionDNA({ archetype: 'avian_winged', wingBind: 'folded' }, 'avian');
  const dnaSpread = motionDNA({ archetype: 'avian_winged', wingBind: 'spread' }, 'avian');
  assert.equal(dnaFolded.wingBind, 'folded');
  assert.equal(dnaSpread.wingBind, 'spread');
  assert.throws(() => motionDNA({ archetype: 'avian_winged', wingBind: 'broken' }, 'avian'), RangeError);

  const action = new ActionPose();
  for (const [label, dna] of [['folded', dnaFolded], ['spread', dnaSpread]]) {
    const bone = makeActionRigBones(0.8, 0.7).find((b) => b.joint.name === 'wing_L_wrist');
    bone.rest = -2.48; // legacy -142.1 deg overfold value
    action.sample('idle', 0.5, 1.2, dna);
    action.apply(bone);
    const absIdleDeg = Math.abs(bone.joint.rotation.z * RAD2DEG);
    assert.ok(absIdleDeg <= 45.0, `S5 ${label} idle wing wrist |rz|=${absIdleDeg.toFixed(2)} deg > 45 deg`);

    let minFlap = Infinity;
    let maxFlap = -Infinity;
    for (let f = 0; f < 40; f += 1) {
      action.sample('fly_flap', f / 30, (f / 30) * 6, dna);
      action.apply(bone);
      const deg = bone.joint.rotation.z * RAD2DEG;
      minFlap = Math.min(minFlap, deg);
      maxFlap = Math.max(maxFlap, deg);
    }
    assert.ok(maxFlap - minFlap >= 25.0, `S5 ${label} fly_flap range ${(maxFlap - minFlap).toFixed(2)} deg < 25 deg`);
  }
});

// ============================================================================
// S6: attack_charge run base (>= 35 deg leg swing), dimensionless offsets, non-biting guard, biped front guard
// ============================================================================
test('S6: attack_charge uses run base with >= 35 deg leg swing, dimensionless offsets prevent frog sink, bites & front guarded', (t) => {
  const action = new ActionPose();
  const quadDna = motionDNA({ archetype: 'quadruped', attackStyle: 'canid_lunge_bite' }, 'quadruped', { heightM: 0.96, lengthM: 1.3 });
  assert.equal(action.sample('attack_charge', 0.25, 1.5, quadDna), 'run', 'S6 attack_charge must return run base clip');

  // Verify real running leg swing >= 35 deg on a full rig during attack_charge.
  const runner = buildTestBiped({ id: 't25_s6_runner', archetype: 'biped', motionProfile: { archetype: 'biped' } });
  t.after(() => runner.dispose());
  let minLeg = Infinity;
  let maxLeg = -Infinity;
  for (let f = 0; f < 60; f += 1) {
    runner.animate(f / 30, 'attack_charge', { distance: 5, actionElapsed: f / 30 });
    const deg = runner.joints.leg_L_upper.rotation.x * RAD2DEG;
    minLeg = Math.min(minLeg, deg);
    maxLeg = Math.max(maxLeg, deg);
  }
  assert.ok(maxLeg - minLeg >= 35.0, `S6 attack_charge leg swing ${(maxLeg - minLeg).toFixed(2)} deg < 35 deg`);

  // Dimensionless frog attack_pounce / sleep / death sink must stay >= -0.14 * H (attacks) and >= -0.20 * H (sleep/death).
  const frogH = 0.198;
  const frogL = 0.24;
  const frogDna = motionDNA({ archetype: 'quadruped', attackStyle: 'tongue_snap' }, 'quadruped', { heightM: frogH, lengthM: frogL });
  const frogPelvis = makeActionRigBones(frogH, frogL).find((b) => b.main);
  let minAttackDropFrac = 0;
  let maxLungeFrac = 0;
  for (const clip of ['attack', 'attack_pounce', 'attack_charge', 'attack_bite', 'attack_stomp']) {
    for (let f = 0; f < 40; f += 1) {
      frogPelvis.joint.position.y = frogPelvis.joint.pivotLocal.y;
      frogPelvis.joint.position.z = frogPelvis.joint.pivotLocal.z;
      action.sample(clip, f / 30, f * 0.3, frogDna, { heightM: frogH, lengthM: frogL });
      action.apply(frogPelvis, { heightM: frogH, lengthM: frogL });
      minAttackDropFrac = Math.min(minAttackDropFrac, (frogPelvis.joint.position.y - frogPelvis.joint.pivotLocal.y) / frogH);
      maxLungeFrac = Math.max(maxLungeFrac, Math.abs(frogPelvis.joint.position.z - frogPelvis.joint.pivotLocal.z) / frogL);
    }
  }
  assert.ok(minAttackDropFrac >= -0.14 - 1e-6, `S6 frog attack sink ${(minAttackDropFrac * 100).toFixed(2)}% H < -14% H`);
  assert.ok(maxLungeFrac <= 0.55 + 1e-6, `S6 frog lunge ${(maxLungeFrac * 100).toFixed(2)}% L > 55% L`);

  for (const clip of ['sleep', 'death']) {
    frogPelvis.joint.position.y = frogPelvis.joint.pivotLocal.y;
    action.sample(clip, 1.0, 2.0, frogDna, { heightM: frogH, lengthM: frogL });
    action.apply(frogPelvis, { heightM: frogH, lengthM: frogL });
    const dropFrac = (frogPelvis.joint.position.y - frogPelvis.joint.pivotLocal.y) / frogH;
    assert.ok(dropFrac >= -0.20 - 1e-6, `S6 frog ${clip} sink ${(dropFrac * 100).toFixed(2)}% H < -20% H`);
  }

  // Herbivore and humanoid excluded from biting jaw gape on attack_charge and generic attack.
  const cattleDna = motionDNA({ archetype: 'quadruped', idle: 'graze', attackStyle: 'horn_butt' }, 'quadruped');
  const goblinDna = motionDNA({ archetype: 'biped', attackStyle: 'nimble_stab' }, 'biped');
  const wolfDna = motionDNA({ archetype: 'quadruped', idle: 'prowl', attackStyle: 'canid_lunge_bite' }, 'quadruped');
  assert.equal(jawAngle('attack_charge', 0.25, 0.72, 0.02, wolfDna), 0.02, 'S6 attack_charge excluded from bites');
  assert.equal(jawAngle('attack', 0.25, 0.72, 0.02, cattleDna), 0.02, 'S6 herbivore attack must not bite-gape');
  assert.equal(jawAngle('attack', 0.20, 0.72, 0.02, goblinDna), 0.02, 'S6 humanoid attack must not bite-gape');
  assert.ok(jawAngle('attack', 0.25, 0.72, 0.02, wolfDna) > 0.1, 'S6 predator canid attack still opens jaw');

  // isFrontLimb must exclude biped leg_L / leg_R (not forepaws).
  assert.equal(isFrontLimb({ role: 'leg', front: true, joint: { name: 'leg_L_upper' } }, goblinDna), false);
  assert.equal(isFrontLimb({ role: 'leg', front: true, joint: { name: 'leg_R_lower' } }, goblinDna), false);
  assert.equal(isFrontLimb({ role: 'arm', front: true, joint: { name: 'arm_R_upper' } }, goblinDna), true);
  assert.equal(isFrontLimb({ role: 'leg', front: true, joint: { name: 'leg_FL_upper' } }, wolfDna), true);
  assert.equal(isFrontLimb({ role: 'leg', front: true, joint: { name: 'leg_BL_upper' } }, wolfDna), false);
});

// ============================================================================
// S7: massScale timing (ogre >= 1.45x goblin) & 16 AttackStyle clade differentiation (< 0.90 cosine)
// ============================================================================
test('S7: massScale scales ogre windup >= 1.45x goblin and all 16 AttackStyles align with Rust with < 0.90 cross-clade cosine', () => {
  // Verify exact 16 AttackStyle parity with rust/seed_core/src/action_vocab.rs.
  const rustSrc = fs.readFileSync(path.join(ROOT, 'rust/seed_core/src/action_vocab.rs'), 'utf8');
  const styleKeys = Object.keys(ATTACK_STYLES);
  assert.equal(styleKeys.length, 16, 'S7 must define exactly 16 AttackStyle variants');
  for (const key of styleKeys) {
    assert.ok(rustSrc.includes(`"${key}"`), `S7 AttackStyle ${key} missing from rust/seed_core/src/action_vocab.rs`);
  }

  // Verify computeMassScale formula clamp((H * L)^0.28, 0.5, 2.2).
  assert.equal(computeMassScale(0.05, 0.05), 0.5);
  assert.equal(computeMassScale(20.0, 20.0), 2.2);
  const goblinScale = computeMassScale(1.12, 0.406);
  const ogreScale = computeMassScale(2.575, 1.15);
  assert.ok(ogreScale > goblinScale * 1.4, `S7 ogre massScale ${ogreScale} vs goblin ${goblinScale}`);

  // Verify ogre windup >= 1.45x goblin windup.
  const goblinDna = motionDNA({ archetype: 'biped' }, 'biped', { id: 'cfam_goblin_camp_scavenger', heightM: 1.12, lengthM: 0.406 });
  const ogreDna = motionDNA({ archetype: 'biped' }, 'biped', { id: 'cfam_ogre_crag_brute', heightM: 2.575, lengthM: 1.15 });
  assert.equal(goblinDna.attackStyle, 'nimble_stab');
  assert.equal(ogreDna.attackStyle, 'club_overhead');
  const ratio = ogreDna.windup / goblinDna.windup;
  assert.ok(ratio >= 1.45, `S7 ogre/goblin windup ratio ${ratio.toFixed(3)}x < 1.45x (${ogreDna.windup}s / ${goblinDna.windup}s)`);

  // Verify cross-clade attack pose cosine similarity < 0.90 across representative clades.
  const cladeSamples = [
    ['canid', inferAttackStyle('c2_fauna_northern_grey_wolf', 'quadruped'), 'quadruped', 0.96, 1.3],
    ['ursine', inferAttackStyle('c2_fauna_mountain_brown_bear', 'quadruped'), 'quadruped', 1.40, 1.7],
    ['cervid', inferAttackStyle('c5_fau_forest_spotted_deer', 'quadruped'), 'quadruped', 1.68, 1.5],
    ['bovid', inferAttackStyle('c4_wildlife_cattle', 'quadruped'), 'quadruped', 1.38, 1.9],
    ['equine', inferAttackStyle('c4_wildlife_horse', 'quadruped'), 'quadruped', 1.65, 2.1],
    ['suine', inferAttackStyle('c2_fauna_bramble_wild_boar', 'quadruped'), 'quadruped', 0.90, 1.2],
    ['avian', inferAttackStyle('c4_wildlife_duck', 'avian'), 'avian', 0.47, 0.55],
    ['raptor', inferAttackStyle('c2_fauna_golden_eagle', 'avian'), 'avian', 0.85, 0.95],
    ['amphibian', inferAttackStyle('c2_fauna_pond_green_frog', 'quadruped'), 'quadruped', 0.20, 0.24],
    ['arachnid', inferAttackStyle('cfam_spider_cave_weaver', 'arachnid'), 'arachnid', 0.65, 0.95],
    ['slime', inferAttackStyle('c2_mon_emerald_slime', 'slime_elemental'), 'slime_elemental', 0.70, 0.70],
    ['reptile', inferAttackStyle('c2_fauna_swamp_crocodile', 'serpentine_aquatic'), 'serpentine_aquatic', 0.55, 2.2],
    ['brute', inferAttackStyle('cfam_ogre_crag_brute', 'biped'), 'biped', 2.58, 1.15],
    ['humanoid', inferAttackStyle('cfam_goblin_camp_scavenger', 'biped'), 'biped', 1.12, 0.41],
    ['warden', inferAttackStyle('c2_mon_colonial_living_plate_armor', 'biped'), 'biped', 1.90, 0.75],
    ['feline', inferAttackStyle('c2_fauna_mountain_lynx', 'quadruped'), 'quadruped', 0.75, 1.1],
  ];

  const sigs = cladeSamples.map(([clade, style, arch, h, l]) => ({
    clade,
    style,
    sig: sampleStyleSignature(style, arch, h, l),
  }));

  for (let i = 0; i < sigs.length; i += 1) {
    for (let j = i + 1; j < sigs.length; j += 1) {
      const sim = cosineSimilarity(sigs[i].sig, sigs[j].sig);
      assert.ok(
        sim < 0.90,
        `S7 cross-clade cosine ${sigs[i].clade}(${sigs[i].style}) vs ${sigs[j].clade}(${sigs[j].style}) = ${sim.toFixed(3)} >= 0.90`,
      );
    }
  }
});

// ============================================================================
// S8: HeavyStrike bear-only guard + Slime GelCycle attack/attack_charge launch-compression
// ============================================================================
test('S8: HeavyStrike blocks cattle/rhino/pig and allows bear_maul; GelCycle deforms slime attack & attack_charge', () => {
  const heavyRig = makeSyntheticQuadruped('heavy');
  const bearDna = motionDNA({ archetype: 'quadruped', idle: 'prowl', attackStyle: 'bear_maul' }, 'quadruped', { heightM: 1.4, lengthM: 1.7 });
  const cattleDna = motionDNA({ archetype: 'quadruped', idle: 'graze', attackStyle: 'horn_butt' }, 'quadruped', { heightM: 1.38, lengthM: 1.9 });
  const rhinoDna = motionDNA({ archetype: 'quadruped', idle: 'graze', attackStyle: 'horn_butt' }, 'quadruped', { heightM: 1.65, lengthM: 2.6 });
  const pigDna = motionDNA({ archetype: 'quadruped', idle: 'graze', attackStyle: 'tusk_gore' }, 'quadruped', { heightM: 0.75, lengthM: 1.1 });

  assert.equal(isHeavyPawEligible(heavyRig.fit, bearDna), true, 'S8 bear must be eligible for HeavyStrike');
  assert.equal(isHeavyPawEligible(heavyRig.fit, cattleDna), false, 'S8 cattle must not trigger HeavyStrike');
  assert.equal(isHeavyPawEligible(heavyRig.fit, rhinoDna), false, 'S8 rhino must not trigger HeavyStrike');
  assert.equal(isHeavyPawEligible(heavyRig.fit, pigDna), false, 'S8 pig must not trigger HeavyStrike');

  assert.throws(
    () => sampleHeavyStrike({ fit: heavyRig.fit, side: 'L', elapsed: 0.3, dna: cattleDna, pose: { mainDelta: [0, 0, 0], rotation: {} }, joints: heavyRig.joints }),
    TypeError,
  );

  // FittedMotion guard: cattle/rhino/pig on preset:'heavy' do NOT trigger HeavyStrike stage='windup'/'strike'.
  const fitted = createFittedMotion({ fit: heavyRig.fit, nodes: heavyRig.nodes, bounds: heavyRig.bounds });
  for (const [label, dna] of [['cattle', cattleDna], ['rhino', rhinoDna], ['pig', pigDna]]) {
    fitted.finish(0.3, 'attack', {}, dna, 0.3);
    assert.equal(fitted.state.stage, undefined, `S8 ${label} must not enter HeavyStrike stage`);
  }
  fitted.finish(0.3, 'attack', {}, bearDna, 0.3);
  assert.equal(fitted.state.stage, 'windup', 'S8 bear_maul must enter HeavyStrike windup');

  // Slime GelCycle attack and attack_charge launch-compression deformation.
  for (const clip of ['attack', 'attack_charge']) {
    const squish = sampleGelCycle({ phase: 0.24, heightM: 0.8, clip, contact: true, normal: UP });
    const launch = sampleGelCycle({ phase: 0.41, heightM: 0.8, clip, contact: true, normal: UP });
    const strike = sampleGelCycle({ phase: 0.57, heightM: 0.8, clip, contact: true, normal: UP });
    const land = sampleGelCycle({ phase: 0.83, heightM: 0.8, clip, contact: true, normal: UP });
    const recover = sampleGelCycle({ phase: 0.90, heightM: 0.8, clip, contact: true, normal: UP });

    assert.equal(squish.stage, 'compress');
    assert.ok(squish.scale[1] < 0.72, `S8 slime ${clip} squish windup sy=${squish.scale[1]} must compress < 0.72`);
    assert.ok(squish.scale[0] > 1.15, `S8 slime ${clip} squish windup spread=${squish.scale[0]} must bulge > 1.15`);

    assert.equal(launch.stage, 'launch');
    assert.ok(launch.scale[1] > 1.30, `S8 slime ${clip} elastic launch sy=${launch.scale[1]} must stretch > 1.30`);

    assert.equal(strike.stage, 'strike');
    assert.ok(strike.offsetM[1] > 0.15, `S8 slime ${clip} strike apex lift=${strike.offsetM[1]} must launch upward`);
    assert.ok(strike.offsetM[2] > 0.15, `S8 slime ${clip} strike lunge=${strike.offsetM[2]} must lunge forward`);

    assert.equal(land.stage, 'land');
    assert.ok(land.scale[1] < 0.68, `S8 slime ${clip} impact squish sy=${land.scale[1]} must compress < 0.68`);

    assert.equal(recover.stage, 'recover');

    // Volume preservation & boundary continuity across the full cycle.
    for (const edge of [0, 0.25, 0.42, 0.72, 0.84]) {
      const a = sampleGelCycle({ phase: (edge + 1 - 1e-7) % 1, heightM: 0.8, clip, contact: true, normal: UP });
      const b = sampleGelCycle({ phase: edge + 1e-7, heightM: 0.8, clip, contact: true, normal: UP });
      const volA = a.scale[0] * a.scale[1] * a.scale[2];
      assert.ok(Math.abs(volA - 1) < 1e-6, `S8 slime ${clip} volume drift ${volA}`);
      for (let i = 0; i < 3; i += 1) {
        assert.ok(Math.abs(a.scale[i] - b.scale[i]) < 1e-4, `S8 slime ${clip} scale seam discontinuity at ${edge}`);
        assert.ok(Math.abs(a.offsetM[i] - b.offsetM[i]) < 1e-4, `S8 slime ${clip} offset seam discontinuity at ${edge}`);
      }
    }
  }
});
