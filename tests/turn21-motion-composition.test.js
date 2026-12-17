import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Object3D, Vector3 } from 'three';
import * as driverMod from '../src/core/creature_motion/CreatureMotionDriver.js';
import * as fittedMod from '../src/core/creature_motion/FittedMotion.js';
import * as rigMod from '../src/core/VoxelV3RigKernel.js';
import { CreatureMotionDriver } from '../src/core/creature_motion/CreatureMotionDriver.js';
import { rig } from '../src/core/VoxelV3RigKernel.js';
import { sampleSocialPose } from '../src/core/creature_motion/SocialPose.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { familyBindings } from '../src/core/creature_motion/FamilyBindings.js';
import { jointLimits } from '../src/core/creature_motion/JointConstraints.js';
import { phaseFor } from '../src/core/creature_motion/CreatureMotionDNA.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';

const { set } = { set: (g, x, y, z) => g.set(x, y, z, 1) };
const unitBox = (g) => {
  set(g, 0, 0, 0);
  set(g, 1, 0, 0);
};

const compiledFamilyBindings = compileBodyBindings(familyBindings);

function makeGroupWithSpies(handle) {
  const group = new Group();
  const counts = new Map();
  const nodes = new Map();
  for (const name of Object.keys(handle.joints)) {
    const obj = new Object3D();
    obj.name = name;
    const origSet = obj.rotation.set.bind(obj.rotation);
    counts.set(name, 0);
    obj.rotation.set = function wrappedSet(...args) {
      counts.set(name, (counts.get(name) ?? 0) + 1);
      return origSet(...args);
    };
    nodes.set(name, obj);
    group.add(obj);
  }
  return {
    group,
    counts,
    nodes,
    reset() {
      for (const name of counts.keys()) counts.set(name, 0);
    },
  };
}

function makeQuadruped(id = 'test_wolf', { withDna = true, withFit = true, muzzleId = 'muzzle', options = {}, ctx = {} } = {}) {
  const vs = 0.05;
  const r = rig(id, vs, 'quadruped', ctx, {
    ...(withDna ? { motionProfile: { archetype: 'quadruped', strideHz: 1.4, idle: 'guard' } } : {}),
    ...(withFit
      ? {
          motionFit: {
            version: 1,
            preset: 'canid',
            contacts: [
              { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower', 'paw_FL'], at: [0, 0, 0], up: [0, 1, 0], forward: [0, 0, 1] },
              { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower', 'paw_FR'], at: [0, 0, 0], up: [0, 1, 0], forward: [0, 0, 1] },
              { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower', 'paw_BL'], at: [0, 0, 0], up: [0, 1, 0], forward: [0, 0, 1] },
              { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower', 'paw_BR'], at: [0, 0, 0], up: [0, 1, 0], forward: [0, 0, 1] },
            ],
            anchors: [
              { id: muzzleId, bone: 'head', at: [0, 0, 0.2], up: [0, 1, 0], forward: [0, 0, 1] },
              { id: 'saddle', bone: 'torso', at: [0, 0.1, 0], up: [0, 1, 0], forward: [0, 0, 1] },
            ],
          },
        }
      : {}),
    ...options,
  });
  r.bone('root', null, [0, 0, 0]);
  r.bone('pelvis', 'root', [0, 12, -5], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('torso', 'pelvis', [0, 12, 4], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('neck_0', 'torso', [0, 14, 9], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('head', 'neck_0', [0, 16, 13], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('jaw', 'head', [0, 15, 15], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('ear_L', 'head', [-2, 18, 12], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('ear_R', 'head', [2, 18, 12], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('tail_0', 'pelvis', [0, 12, -9], [2, 2, 2], [0, 0, 0], unitBox);
  for (const [side, sx] of [['L', -3], ['R', 3]]) {
    r.bone(`leg_F${side}_upper`, 'torso', [sx, 11, 6], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [sx, 6, 6], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone(`paw_F${side}`, `leg_F${side}_lower`, [sx, 1, 6], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone(`leg_B${side}_upper`, 'pelvis', [sx, 11, -6], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [sx, 6, -6], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone(`paw_B${side}`, `leg_B${side}_lower`, [sx, 1, -6], [2, 2, 2], [0, 0, 0], unitBox);
  }
  return r.complete();
}

function makeBiped(
  id = 'test_guard',
  { withDna = true, withFit = true, withArms = true, withEars = false, withJaw = true, withSockets = true, options = {}, ctx = {} } = {},
) {
  const vs = 0.05;
  const r = rig(id, vs, 'biped', ctx, {
    ...(withDna ? { motionProfile: { archetype: 'biped', strideHz: 1.2, idle: 'guard' } } : {}),
    ...(withFit
      ? {
          motionFit: {
            version: 1,
            preset: 'humanoid',
            contacts: [
              { id: 'L', chain: ['leg_L_upper', 'leg_L_lower', 'foot_L'], at: [0, -0.05, 0], up: [0, 1, 0], forward: [0, 0, 1] },
              { id: 'R', chain: ['leg_R_upper', 'leg_R_lower', 'foot_R'], at: [0, -0.05, 0], up: [0, 1, 0], forward: [0, 0, 1] },
            ],
            anchors: [
              { id: 'seat', bone: 'pelvis', at: [0, -0.05, 0], up: [0, 1, 0], forward: [0, 0, 1] },
              { id: 'muzzle', bone: 'head', at: [0, 0, 0.15], up: [0, 1, 0], forward: [0, 0, 1] },
            ],
          },
        }
      : {}),
    ...options,
  });
  r.bone('root', null, [0, 0, 0]);
  r.bone('pelvis', 'root', [0, 16, 0], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('torso', 'pelvis', [0, 22, 0], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('neck_0', 'torso', [0, 27, 0], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('head', 'neck_0', [0, 30, 0], [2, 2, 2], [0, 0, 0], unitBox);
  if (withJaw) r.bone('jaw', 'head', [0, 29, 2], [2, 2, 2], [0, 0, 0], unitBox);
  if (withEars) {
    r.bone('ear_L', 'head', [-2, 31, 0], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone('ear_R', 'head', [2, 31, 0], [2, 2, 2], [0, 0, 0], unitBox);
  }
  if (withArms) {
    for (const [side, sx] of [['L', -4], ['R', 4]]) {
      r.bone(`arm_${side}_upper`, 'torso', [sx, 25, 0], [2, 2, 2], [0, 0, 0], unitBox);
      r.bone(`arm_${side}_lower`, `arm_${side}_upper`, [sx, 19, 0], [2, 2, 2], [0, 0, 0], unitBox);
    }
  }
  for (const [side, sx] of [['L', -2], ['R', 2]]) {
    r.bone(`leg_${side}_upper`, 'pelvis', [sx, 14, 0], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone(`leg_${side}_lower`, `leg_${side}_upper`, [sx, 7, 0], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone(`foot_${side}`, `leg_${side}_lower`, [sx, 1, 0], [2, 2, 2], [0, 0, 0], unitBox);
  }
  const h = r.complete();
  if (withSockets) {
    const group = new Group();
    const nodes = new Map();
    for (const name of Object.keys(h.joints)) {
      const obj = new Object3D();
      obj.name = name;
      nodes.set(name, obj);
      h.joints[name].object3D = obj;
    }
    for (const [name, joint] of Object.entries(h.joints)) {
      const parent = joint.parentId ? nodes.get(joint.parentId) : null;
      (parent ?? group).add(nodes.get(name));
    }
    const sockets = new Map();
    for (const [socketId, parentBoneId] of [
      ['shield_l', 'arm_L_lower'],
      ['weapon_r', 'arm_R_lower'],
      ['hand_l', 'arm_L_lower'],
      ['hand_r', 'arm_R_lower'],
    ]) {
      const parentNode = nodes.get(parentBoneId);
      if (!parentNode) continue;
      const sock = new Object3D();
      sock.name = socketId;
      parentNode.add(sock);
      sockets.set(socketId, sock);
    }
    h.group = group;
    h.sockets = sockets;
  }
  return h;
}

function makeFish(id = 'test_brook_fish') {
  const vs = 0.05;
  const r = rig(id, vs, 'serpentine_aquatic', {}, {
    motionProfile: { archetype: 'aquatic', strideHz: 0.9 },
  });
  r.bone('root', null, [0, 0, 0]);
  r.bone('torso', 'root', [0, 6, 0], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('head', 'torso', [0, 6, 4], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('jaw', 'head', [0, 5, 6], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('tail_0', 'torso', [0, 6, -4], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('tail_1', 'tail_0', [0, 6, -8], [2, 2, 2], [0, 0, 0], unitBox);
  const h = r.complete();
  h.anchors = [{ id: 'snout', bone: 'head', at: [0, 0, 0.2], up: [0, 1, 0], forward: [0, 0, 1] }];
  h.orientedTorso = true;
  return h;
}

function makeTimeline(elapsedMs, overrides = {}) {
  return {
    startMs: 0,
    activeAtMs: 160,
    recoverAtMs: 900,
    endMs: 1120,
    elapsedMs,
    ...overrides,
  };
}

test('export budget: zero new named production exports across the three modified modules', () => {
  assert.deepEqual(Object.keys(driverMod).sort(), ['CreatureMotionDriver']);
  assert.deepEqual(Object.keys(fittedMod).sort(), ['createFittedMotion']);
  assert.deepEqual(Object.keys(rigMod).sort(), ['profiles', 'rig']);
});

test('walk + sniff preserves diagonal quadruped gait and does not double-multiply envelope', (t) => {
  const baseWolf = makeQuadruped('wolf_base', { ctx: { instanceId: 'same' } });
  const sniffWolf = makeQuadruped('wolf_sniff', { ctx: { instanceId: 'same' } });
  t.after(() => {
    baseWolf.dispose();
    sniffWolf.dispose();
  });

  const sampleT = 0.25;
  baseWolf.animate(sampleT, 'walk', { resetMotion: true });
  const baseLegFL = baseWolf.joints.leg_FL_upper.rotation.x;
  const baseLegFR = baseWolf.joints.leg_FR_upper.rotation.x;
  const baseLegBL = baseWolf.joints.leg_BL_upper.rotation.x;
  const baseLegBR = baseWolf.joints.leg_BR_upper.rotation.x;
  const baseHeadX = baseWolf.joints.head.rotation.x;
  const baseNeckX = baseWolf.joints.neck_0.rotation.x;

  // Verify base walk actually produces non-zero diagonal gait.
  assert.ok(Math.abs(baseLegFL - baseLegFR) > 0.05 || Math.abs(baseLegBL - baseLegBR) > 0.05);

  sniffWolf.animate(sampleT, 'walk', {
    resetMotion: true,
    overlays: [{ key: 'sniff', phase: 'enter', u: 0.5, weight: 1 }],
  });

  // Legs keep exact diagonal gait from walk (SocialPose never writes legs/pelvis and driver locks them).
  assert.ok(Math.abs(sniffWolf.joints.leg_FL_upper.rotation.x - baseLegFL) < 1e-9);
  assert.ok(Math.abs(sniffWolf.joints.leg_FR_upper.rotation.x - baseLegFR) < 1e-9);
  assert.ok(Math.abs(sniffWolf.joints.leg_BL_upper.rotation.x - baseLegBL) < 1e-9);
  assert.ok(Math.abs(sniffWolf.joints.leg_BR_upper.rotation.x - baseLegBR) < 1e-9);

  // Head/neck moved to sniff.
  assert.ok(
    Math.abs(sniffWolf.joints.head.rotation.x - baseHeadX) > 0.01 ||
      Math.abs(sniffWolf.joints.neck_0.rotation.x - baseNeckX) > 0.01,
  );
  assert.equal(sniffWolf.motionState.composition.applied.length, 1);
  assert.equal(sniffWolf.motionState.composition.applied[0].key, 'sniff');
  assert.equal(sniffWolf.motionState.composition.applied[0].solver, 'social');

  // Verify no double envelope: compare driver delta at enter(u=0.5) against direct sampleSocialPose.
  const noFit = makeBiped('nod_check', { withFit: false, ctx: { instanceId: 'nod' } });
  const direct = makeBiped('nod_ref', { withFit: false, ctx: { instanceId: 'nod' } });
  t.after(() => {
    noFit.dispose();
    direct.dispose();
  });
  direct.animate(1.0, 'idle');
  const names = Object.keys(direct.joints);
  const headIdx = names.indexOf('head');
  const basePose = new Float64Array(names.length * 3);
  for (let i = 0; i < names.length; i += 1) {
    const r = direct.joints[names[i]].rotation;
    basePose[i * 3] = r.x;
    basePose[i * 3 + 1] = r.y;
    basePose[i * 3 + 2] = r.z;
  }
  let expectedHeadRx = 0;
  let expectedHeadW = 0;
  const bindingForDirect = {
    archetype: 'biped',
    joints: names.map((name, i) => ({
      index: i,
      name,
      parentId: direct.joints[name].parentId,
      main: Boolean(direct.joints[name].main),
      limits: direct.joints[name].limits,
    })),
    implementations: ['social'],
  };
  const directRes = sampleSocialPose(
    {
      key: 'nod',
      binding: bindingForDirect,
      basePose,
      phase: 'enter',
      u: 0.5,
      weight: 1,
      mask: null,
      targetLocal: [0, 0, 1],
    },
    {
      add(idx, rx, _ry, _rz, w) {
        if (idx === headIdx) {
          expectedHeadRx += rx * w;
          expectedHeadW = w;
        }
      },
    },
  );
  assert.equal(directRes.ok, true);
  assert.ok(Math.abs(expectedHeadRx) > 0.01 && expectedHeadW === 1);

  noFit.animate(1.0, 'idle', {
    overlays: [{ key: 'nod', phase: 'enter', u: 0.5, weight: 1, targetLocal: [0, 0, 1] }],
  });
  const actualDeltaX = noFit.joints.head.rotation.x - direct.joints.head.rotation.x;
  assert.ok(Math.abs(actualDeltaX - expectedHeadRx) < 1e-6, `expected ${expectedHeadRx}, got ${actualDeltaX}`);
});

test('guard_shield smooth exit on removal and immediate return on interrupt, cancel, hit, lost gear, broken arm', (t) => {
  const h = makeBiped('shield_guard', { ctx: { instanceId: 'g1' } });
  const ref = makeBiped('shield_ref', { ctx: { instanceId: 'g1' } });
  t.after(() => {
    h.dispose();
    ref.dispose();
  });
  const shieldOverlay = (elapsedMs = 400, extra = {}) => ({
    key: 'guard_shield',
    timeline: makeTimeline(elapsedMs),
    equipment: ['shield'],
    authorizedSkills: ['guard_parry'],
    ...extra,
  });

  // Neutral idle reference.
  ref.animate(0.5, 'idle');
  const neutralArmLX = ref.joints.arm_L_upper.rotation.x;

  // Raise shield during hold.
  h.animate(0.5, 'idle', { overlays: [shieldOverlay(400)] });
  const raisedArmLX = h.joints.arm_L_upper.rotation.x;
  assert.ok(Math.abs(raisedArmLX - neutralArmLX) > 0.4, `expected raised arm_L, delta=${raisedArmLX - neutralArmLX}`);
  assert.equal(h.motionState.composition.applied[0].solver, 'equipment');

  // Remove overlay: enters smooth exit (exit duration = 0.22s).
  h.animate(0.61, 'idle', {});
  const midExitArmLX = h.joints.arm_L_upper.rotation.x;
  assert.ok(Math.abs(midExitArmLX - neutralArmLX) < Math.abs(raisedArmLX - neutralArmLX));
  assert.ok(Math.abs(midExitArmLX - neutralArmLX) > 0.05);

  // Advance past exit duration: arm returns cleanly to idle pose.
  ref.animate(0.85, 'idle');
  h.animate(0.85, 'idle', {});
  assert.ok(Math.abs(h.joints.arm_L_upper.rotation.x - ref.joints.arm_L_upper.rotation.x) < 1e-9);
  assert.equal(h.motionState.composition.active.length, 0);

  // Immediate withdrawal via interrupt: true.
  h.animate(1.0, 'idle', { overlays: [shieldOverlay(400)] });
  assert.ok(Math.abs(h.joints.arm_L_upper.rotation.x - raisedArmLX) < 0.25);
  ref.animate(1.05, 'idle');
  h.animate(1.05, 'idle', { interrupt: true });
  assert.ok(Math.abs(h.joints.arm_L_upper.rotation.x - ref.joints.arm_L_upper.rotation.x) < 1e-9);

  // Immediate withdrawal via timeline.cancelled.
  h.animate(1.2, 'idle', { overlays: [shieldOverlay(400)] });
  ref.animate(1.25, 'idle');
  h.animate(1.25, 'idle', { overlays: [shieldOverlay(400, { timeline: makeTimeline(400, { cancelled: true }) })] });
  assert.ok(Math.abs(h.joints.arm_L_upper.rotation.x - ref.joints.arm_L_upper.rotation.x) < 1e-9);
  assert.ok(h.motionState.composition.rejected.some((r) => r.reason === 'timeline_cancelled'));

  // Immediate withdrawal via hit_flinch preemption.
  h.animate(1.4, 'idle', { overlays: [shieldOverlay(400)] });
  ref.animate(1.45, 'hit_flinch');
  h.animate(1.45, 'hit_flinch', { overlays: [shieldOverlay(450)] });
  assert.ok(Math.abs(h.joints.arm_L_upper.rotation.x - ref.joints.arm_L_upper.rotation.x) < 1e-9);
  assert.ok(h.motionState.composition.rejected.some((r) => r.reason === 'preempted_by_hit_react'));

  // Immediate withdrawal via death preemption.
  h.animate(1.6, 'idle', { overlays: [shieldOverlay(400)] });
  h.animate(1.65, 'death', { overlays: [shieldOverlay(450)] });
  assert.ok(h.motionState.composition.rejected.some((r) => r.reason === 'preempted_by_death'));

  // Immediate withdrawal when shield is lost (per-frame equipment: []).
  h.animate(2.0, 'idle', { overlays: [shieldOverlay(400)] });
  ref.animate(2.05, 'idle');
  h.animate(2.05, 'idle', { overlays: [shieldOverlay(450, { equipment: [] })] });
  assert.ok(Math.abs(h.joints.arm_L_upper.rotation.x - ref.joints.arm_L_upper.rotation.x) < 1e-9);
  assert.ok(h.motionState.composition.rejected.some((r) => r.reason === 'missing_equipment'));

  // Immediate withdrawal when arm_L is broken.
  h.animate(2.2, 'idle', { overlays: [shieldOverlay(400)] });
  ref.animate(2.25, 'idle');
  h.animate(2.25, 'idle', { overlays: [shieldOverlay(450)], brokenParts: ['arm_L'] });
  assert.ok(Math.abs(h.joints.arm_L_upper.rotation.x - ref.joints.arm_L_upper.rotation.x) < 1e-9);
  assert.ok(h.motionState.composition.rejected.some((r) => r.reason === 'broken_limb'));

  // Isolated legacy array fixture: handle.sockets arrays emit invalid_live_sockets and never grant shield_l.
  const legacyArr = makeBiped('shield_arr_legacy', { withSockets: false, ctx: { instanceId: 'g_arr' } });
  t.after(() => legacyArr.dispose());
  legacyArr.sockets = [
    { socketId: 'shield_l', parentBoneId: 'arm_L_lower' },
    { socketId: 'weapon_r', parentBoneId: 'arm_R_lower' },
  ];
  assert.deepEqual([...legacyArr.capabilities.sockets], []);
  assert.ok(legacyArr.capabilities.socketDiagnostics.some((g) => g.reason === 'invalid_live_sockets'));
  assert.equal(legacyArr.capabilities.socketDiagnostics.some((g) => typeof g.target === 'string' && /^\d+$/.test(g.target)), false);
  assert.equal(
    legacyArr.resolveAction('guard_shield', {
      timeline: makeTimeline(400),
      equipment: ['shield'],
      authorizedSkills: ['guard_parry'],
    }).reason,
    'missing_socket',
  );
});

test('raw DNA handle, raw no-DNA handle, and bindMotion clones share capabilities and isolate phase and disposal', (t) => {
  const withDna = makeQuadruped('wolf_cap', { withDna: true, ctx: { instanceId: 'inst_a' } });
  const noDna = makeQuadruped('wolf_cap', { withDna: false, ctx: { instanceId: 'inst_a' } });
  const spyA = makeGroupWithSpies(withDna);
  const spyB = makeGroupWithSpies(withDna);
  const cloneA = withDna.bindMotion(spyA.group, withDna.motionProfile, 'inst_a');
  const cloneB = withDna.bindMotion(spyB.group, withDna.motionProfile, 'inst_b');
  t.after(() => {
    if (!withDna.disposed) withDna.dispose();
    noDna.dispose();
    cloneA.dispose();
    cloneB.dispose();
  });

  // Consistent capability judgment across all three.
  const pickCap = (c) => ({
    archetype: c.archetype,
    rigArchetype: c.rigArchetype,
    preset: c.preset,
    fitted: c.fitted,
    availableActions: c.availableActions,
    implementations: c.implementations,
    variants: c.variants,
    anchors: c.anchors,
    independentEars: c.independentEars,
  });
  assert.deepEqual(pickCap(withDna.capabilities), pickCap(noDna.capabilities));
  assert.deepEqual(pickCap(withDna.capabilities), pickCap(cloneA.capabilities));
  assert.equal(withDna.canPlay('sniff'), noDna.canPlay('sniff'));
  assert.equal(withDna.canPlay('sniff'), cloneA.canPlay('sniff'));
  assert.equal(withDna.canPlay('draw_bow'), false);
  assert.equal(cloneA.canPlay('draw_bow'), false);

  // Distinct instanceIds have distinct deterministic phases.
  assert.equal(cloneA.phase, phaseFor('inst_a'));
  assert.equal(cloneB.phase, phaseFor('inst_b'));
  assert.notEqual(cloneA.phase, cloneB.phase);

  // Driving loop overlay on cloneA and cloneB produces staggered phases and never cross-contaminates.
  cloneA.update(0.4, 'walk', { overlays: [{ key: 'sniff' }] });
  cloneB.update(0.4, 'walk', { overlays: [{ key: 'sniff' }] });
  const phaseA = cloneA.motionState.composition.applied[0];
  const phaseB = cloneB.motionState.composition.applied[0];
  assert.ok(phaseA.phase !== phaseB.phase || Math.abs(phaseA.u - phaseB.u) > 1e-4);

  // clone.handle.joints remains an Array for downstream compatibility.
  assert.equal(Array.isArray(cloneA.handle.joints), true);

  // Clones survive raw handle disposal independently.
  withDna.dispose();
  assert.equal(withDna.animate(0.5, 'walk'), false);
  assert.equal(cloneA.update(0.5, 'walk', { overlays: [{ key: 'sniff' }] }), true);
  assert.equal(cloneB.update(0.5, 'idle'), true);

  // Disposing cloneA stops only cloneA.
  cloneA.dispose();
  assert.equal(cloneA.update(0.6, 'walk'), false);
  assert.equal(cloneB.update(0.6, 'walk'), true);
});

test('no-DNA handle retains legacy 5-slot timing and routes overlays, primitives, and exits through cached driver', (t) => {
  const h = makeQuadruped('legacy_wolf', { withDna: false, withFit: false, ctx: { instanceId: 'leg1' } });
  const ref = makeQuadruped('legacy_wolf', { withDna: false, withFit: false, ctx: { instanceId: 'leg1' } });
  t.after(() => {
    h.dispose();
    ref.dispose();
  });

  // Plain 5-slot walk uses raw solver with identical result.
  h.animate(0.3, 'walk');
  ref.animate(0.3, 'walk');
  assert.deepEqual(h.joints.leg_FL_upper.rotation, ref.joints.leg_FL_upper.rotation);

  // Overlay routes to cached driver, and compileCount stays constant across frames.
  assert.equal(h.animate(0.4, 'walk', { overlays: [{ key: 'sniff', phase: 'hold', u: 0.5 }] }), true);
  const c0 = h.capabilities.compileCount;
  assert.equal(h.motionState.composition.applied[0].key, 'sniff');
  for (let i = 1; i <= 20; i += 1) {
    h.animate(0.4 + i * 0.05, 'walk', { overlays: [{ key: 'sniff', phase: 'hold', u: 0.5 }] });
  }
  assert.equal(h.capabilities.compileCount, c0);

  // Dropping overlay runs smooth exit until completed.
  h.animate(1.5, 'walk');
  assert.equal(h.motionState.composition.applied[0].exiting, true);
  h.animate(2.0, 'walk');
  assert.equal(h.motionState.composition.active.length, 0);

  // Direct primitive clip also works on no-DNA handle.
  assert.equal(h.animate(2.1, 'scan', { phase: 'hold', u: 0.25 }), true);
  assert.equal(h.motionState.composition.applied[0].key, 'scan');
});

test('FamilyBindings integration, layer priority, hand claiming, and masks work together', (t) => {
  const h = makeBiped('goblin_unit', { ctx: { instanceId: 'gob1' } });
  t.after(() => h.dispose());

  const entry = {
    id: 'goblin_unit',
    creatureFamily: { version: 1, id: 'goblin' },
    motionProfile: { archetype: 'biped' },
    motionFit: h.motionFit,
    availableActions: [...h.availableActions],
    creatureMeta: {
      loftVerified: true,
      sockets: [
        { socketId: 'shield_l', parentBoneId: 'arm_L_lower', position: { x: 0, y: -0.2, z: 0.05 }, inheritScale: false },
        { socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: { x: 0, y: -0.2, z: 0.05 }, inheritScale: false },
        { socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: { x: 0, y: -0.2, z: 0.05 }, inheritScale: false },
      ],
    },
  };
  const resolved = compiledFamilyBindings.resolve({
    entry,
    variant: { familyId: 'goblin' },
    nodes: h.joints,
  });
  assert.notEqual(resolved.ok, false);
  h.setBodyBinding(resolved);
  assert.equal(h.capabilities.hasBodyBinding, true);
  assert.ok(h.capabilities.implementations.includes('social'));
  assert.ok(h.capabilities.implementations.includes('habit'));
  assert.ok(h.capabilities.implementations.includes('equipment'));

  // Combat guard_shield (prio 74) + social offer (prio 43): guard_shield claims arm_L, offer uses free arm_R.
  h.animate(0.5, 'idle', {
    overlays: [
      { key: 'offer', phase: 'hold', u: 0.5, targetLocal: [0, 1.2, 1.0] },
      {
        key: 'guard_shield',
        timeline: makeTimeline(400),
        equipment: ['shield'],
        authorizedSkills: ['guard_parry'],
      },
    ],
  });
  const applied = h.motionState.composition.applied;
  assert.equal(applied.length, 2);
  assert.equal(applied[0].key, 'guard_shield');
  assert.equal(applied[1].key, 'offer');
  assert.ok(applied[0].channels.includes('arm_L'));
  assert.ok(applied[1].channels.includes('arm_R'));

  // If arm_R is also occupied while guard_shield holds arm_L, offer is rejected with hand_occupied.
  h.animate(0.6, 'idle', {
    occupiedHands: { R: 'sword', L: 'shield' },
    overlays: [
      { key: 'offer', phase: 'hold', u: 0.5, targetLocal: [0, 1.2, 1.0] },
      {
        key: 'guard_shield',
        timeline: makeTimeline(500),
        equipment: ['shield'],
        authorizedSkills: ['guard_parry'],
      },
    ],
  });
  assert.equal(h.motionState.composition.applied.some((a) => a.key === 'guard_shield'), true);
  assert.equal(h.motionState.composition.rejected.some((r) => r.key === 'offer' && r.reason === 'hand_occupied'), true);

  // Mask restricts sniff/nod to head only (neck untouched relative to idle).
  const ref = makeBiped('goblin_ref', { ctx: { instanceId: 'gob1' } });
  t.after(() => ref.dispose());
  ref.animate(1.0, 'idle');
  h.clearOverlays();
  h.animate(1.0, 'idle', {
    overlays: [{ key: 'nod', phase: 'hold', u: 0.5, targetLocal: [0, 1, 1], mask: ['head'] }],
  });
  assert.ok(Math.abs(h.joints.neck_0.rotation.x - ref.joints.neck_0.rotation.x) < 1e-9);
  assert.ok(Math.abs(h.joints.head.rotation.x - ref.joints.head.rotation.x) > 0.01);

  // Invalid mask is rejected cleanly.
  h.animate(1.1, 'idle', {
    overlays: [{ key: 'nod', phase: 'hold', u: 0.5, targetLocal: [0, 1, 1], mask: { head: 2.5 } }],
  });
  assert.ok(h.motionState.composition.rejected.some((r) => r.reason === 'invalid_mask'));
});

test('three-phase absolute sim-time once cue: pause freezes, split/merge matches, startSimMs preserved, expiry cleans up', (t) => {
  const a = makeBiped('cue_a', { withFit: false, ctx: { instanceId: 'c' } });
  const b = makeBiped('cue_b', { withFit: false, ctx: { instanceId: 'c' } });
  t.after(() => {
    a.dispose();
    b.dispose();
  });

  // nod timing: enter 0.15, hold 0.25, exit 0.20 (total 0.60s = 600ms).
  // Split stepping on a vs single jump on b to nowSimMs = 1200 (elapsed 200ms -> hold, u = 0.05/0.25 = 0.2).
  a.animate(1.0, 'idle', { nowSimMs: 1050, cue: { sourceId: 's1', primitive: 'nod', startSimMs: 1000, targetLocal: [0, 1, 1] } });
  // Continuing cue even if caller re-sends a later startSimMs preserves original 1000ms start.
  a.animate(1.0, 'idle', { nowSimMs: 1200, cue: { sourceId: 's1', primitive: 'nod', startSimMs: 1180, targetLocal: [0, 1, 1] } });
  b.animate(1.0, 'idle', { nowSimMs: 1200, cue: { sourceId: 's1', primitive: 'nod', startSimMs: 1000, targetLocal: [0, 1, 1] } });

  const rowA = a.motionState.composition.applied[0];
  const rowB = b.motionState.composition.applied[0];
  assert.equal(rowA.phase, 'hold');
  assert.equal(rowB.phase, 'hold');
  assert.ok(Math.abs(rowA.u - rowB.u) < 1e-9);
  assert.ok(Math.abs(a.joints.head.rotation.x - b.joints.head.rotation.x) < 1e-9);

  // Paused frame does not advance.
  const prevX = a.joints.head.rotation.x;
  assert.equal(
    a.animate(1.3, 'idle', { paused: true, nowSimMs: 1200, cue: { sourceId: 's1', primitive: 'nod', startSimMs: 1000, targetLocal: [0, 1, 1] } }),
    false,
  );
  assert.equal(a.joints.head.rotation.x, prevX);

  // Expiry at endSimMs removes active track.
  a.animate(1.0, 'idle', { nowSimMs: 1700, cue: { sourceId: 's1', primitive: 'nod', startSimMs: 1000, endSimMs: 1650, targetLocal: [0, 1, 1] } });
  assert.equal(a.motionState.composition.active.length, 0);
  assert.ok(a.motionState.composition.rejected.some((r) => r.reason === 'expired'));

  // Timeline object passed to draw_bow is never mutated.
  const tl = Object.freeze(makeTimeline(300));
  a.animate(1.0, 'idle', {
    overlays: [{ key: 'draw_bow', timeline: tl, equipment: ['bow'], authorizedSkills: ['bow_projectile'] }],
  });
  assert.equal(a.motionState.composition.applied.some((r) => r.key === 'draw_bow'), true);
});

test('explicit anchorAliases for muzzle_tip and snout work; saddle -> seat is rejected', (t) => {
  // Donkey-like rig using muzzle_tip without alias fails graze/sip; with alias succeeds.
  const donkeyNoAlias = makeQuadruped('donkey_no', { muzzleId: 'muzzle_tip' });
  const donkeyAliased = makeQuadruped('donkey_yes', {
    muzzleId: 'muzzle_tip',
    options: { anchorAliases: { muzzle_tip: 'muzzle' } },
  });
  t.after(() => {
    donkeyNoAlias.dispose();
    donkeyAliased.dispose();
  });

  donkeyNoAlias.animate(0, 'graze');
  assert.equal(donkeyNoAlias.motionState.forage, undefined);

  donkeyAliased.animate(0, 'graze');
  assert.ok(donkeyAliased.motionState.forage);
  assert.equal(donkeyAliased.motionState.forage.anchorId, 'muzzle_tip');

  // Fish-like rig using snout.
  const fish = makeFish('brook_fish_test');
  t.after(() => fish.dispose());
  assert.equal(fish.canPlay('peck', { targetLocal: [0, 0.3, 0.4] }), false);
  fish.setBodyBinding({ anchorAliases: { snout: 'muzzle' } });
  assert.equal(fish.capabilities.anchorAliases.snout, 'muzzle');
  assert.equal(fish.canPlay('peck', { targetLocal: [0, 0.3, 0.4] }), true);

  // Forbidden saddle -> seat alias is rejected on both driver capabilities and FittedMotion sit.
  const bad = makeBiped('bad_alias');
  t.after(() => bad.dispose());
  bad.setBodyBinding({ anchorAliases: { saddle: 'seat' } });
  assert.ok(bad.capabilities.anchorAliasDiagnostics.some((d) => d.reason === 'disallowed_anchor_alias'));
  bad.animate(0.5, 'sit', {
    surface: { at: [0, 0.4, 0], normal: [0, 1, 0], forward: [0, 0, 1] },
    anchorAliases: { saddle: 'seat' },
  });
  assert.equal(bad.motionState.reason, 'disallowed_anchor_alias');
});

test('post-clamp contact verification rejects unreachable sip and reverts to safe base pose; preview gauge gated', (t) => {
  const wolf = makeQuadruped('sip_wolf', { ctx: { instanceId: 'w1' } });
  const ref = makeQuadruped('sip_ref', { ctx: { instanceId: 'w1' } });
  t.after(() => {
    wolf.dispose();
    ref.dispose();
  });

  // Compute an unreachable far-away target.
  ref.animate(0.2, 'idle');
  wolf.animate(0.2, 'idle', {
    overlays: [{ key: 'sip', phase: 'hold', u: 0.5, targetLocal: [0, 0.05, 4.5] }],
  });
  assert.equal(wolf.motionState.composition.applied.length, 0);
  assert.ok(wolf.motionState.composition.rejected.some((r) => r.key === 'sip' && r.reason === 'residual_exceeded'));
  assert.ok(Math.abs(wolf.joints.head.rotation.x - ref.joints.head.rotation.x) < 1e-9);

  // Compute the exact reachable muzzle position at idle bind pose to verify sip succeeds.
  const muzzleWorld = new Vector3(...wolf.motionFit.anchors[0].at).applyMatrix4({
    elements: ref.motionState.worldByBone.head,
  });
  wolf.animate(0.2, 'idle', {
    overlays: [{ key: 'sip', phase: 'hold', u: 0.5, targetLocal: muzzleWorld.toArray(), maxResidualM: 0.005 }],
  });
  assert.equal(wolf.motionState.composition.applied.some((r) => r.key === 'sip'), true);

  // Also verify FittedMotion post-clamp contact reversion when an overlay exceeds tolerance.
  const customFit = wolf.fitted;
  const beforeHeadX = wolf.joints.head.rotation.x;
  let revertCalled = false;
  customFit.finish(0.3, 'idle', {}, wolf.motionProfile, 0, 0, {
    applyOverlays(pose) {
      pose.rotation.head = [0.25, 0, 0];
      return {
        applied: true,
        touchedLegs: false,
        touchedLoaded: false,
        contactChecks: [
          { id: 'sip', key: 'sip', anchorId: 'muzzle', targetLocal: [0, 0.05, 3.0], maxResidualM: 0.001, fallback: 'look', enforce: true },
        ],
        onRevert(_failures, report) {
          revertCalled = true;
          assert.equal(report.ok, false);
          assert.equal(report.reverted, true);
          assert.equal(report.failures[0].reason, 'residual_exceeded');
        },
        composition: { applied: [], rejected: [{ key: 'sip', reason: 'residual_exceeded' }], active: [], interrupted: [], contactCheck: null, occupiedChannels: [] },
      };
    },
  });
  assert.equal(revertCalled, true);
  assert.ok(Math.abs(wolf.joints.head.rotation.x - beforeHeadX) < 1e-3);

  // Preview gauge surface rejected unless allowPreviewGauge: true.
  const biped = makeBiped('gauge_biped');
  t.after(() => biped.dispose());
  biped.animate(0.5, 'sit', {
    stage: 'hold',
    u: 0.5,
    surface: { at: [0, 0.5, 0], normal: [0, 1, 0], forward: [0, 0, 1], previewGauge: true },
  });
  assert.equal(biped.motionState.reason, 'preview_only_surface');
});

test('limits vs misspelled jointLimits compatibility and tighter-intersection diagnostics', (t) => {
  // Adopted when canonical limits absent.
  const adopted = makeQuadruped('cow_adopted', {
    withFit: false,
    options: {
      jointLimits: {
        head: jointLimits('head', false, { rx: [-0.25, 0.3], ry: [-0.2, 0.2], rz: [-0.15, 0.15], bend: 0.3 }),
        phantom_bone: { rx: [-0.1, 0.1] },
      },
    },
  });
  t.after(() => adopted.dispose());
  assert.deepEqual([...adopted.joints.head.limits.rx], [-0.25, 0.3]);
  assert.ok(adopted.limitsDiagnostics.some((d) => d.target === 'head' && d.reason === 'legacy_joint_limits_alias'));
  assert.ok(adopted.jointLimitsCompat.some((c) => c.joint === 'head' && c.status === 'adopted'));
  assert.ok(adopted.jointLimitsCompat.some((c) => c.joint === 'phantom_bone' && c.status === 'missing_bone'));

  // Cloned driver inherits the exact adopted limits and diagnostics.
  const clone = adopted.bindMotion(new Group(), adopted.motionProfile, 'cow_c');
  t.after(() => clone.dispose());
  assert.deepEqual([...clone.handle.joints.find((j) => j.name === 'head').limits.rx], [-0.25, 0.3]);
  assert.equal(clone.capabilities.limitsDiagnostics.length, adopted.limitsDiagnostics.length);

  // Conflict keeps tighter intersection, never silently relaxing.
  const conflict = makeQuadruped('cow_conflict', {
    withFit: false,
    options: {
      limits: { head: { rx: [-0.2, 0.35], ry: [-0.3, 0.3], rz: [-0.2, 0.2], bend: 0.35 } },
      jointLimits: { head: { rx: [-0.5, 0.15], ry: [-0.1, 0.5], rz: [-0.2, 0.2], bend: 0.25 } },
    },
  });
  t.after(() => conflict.dispose());
  assert.deepEqual([...conflict.joints.head.limits.rx], [-0.2, 0.15]);
  assert.deepEqual([...conflict.joints.head.limits.ry], [-0.1, 0.3]);
  assert.equal(conflict.joints.head.limits.bend, 0.25);
  assert.ok(conflict.limitsDiagnostics.some((d) => d.target === 'head' && d.reason === 'conflicting_joint_limits'));
  assert.ok(conflict.jointLimitsCompat.some((c) => c.joint === 'head' && c.status === 'clamped_conflict'));

  // Invalid / dangerous jointLimits recorded without throwing.
  const bad = makeQuadruped('cow_bad', {
    withFit: false,
    options: { jointLimits: JSON.parse('{"__proto__":{"rx":[-1,1]}}') },
  });
  t.after(() => bad.dispose());
  assert.ok(bad.limitsDiagnostics.some((d) => d.reason === 'dangerous_key'));

  // Profile-level jointLimits in CreatureMotionDriver also diagnosed and intersected.
  const prof = makeQuadruped('prof_cow', {
    withFit: false,
    withDna: false,
  });
  t.after(() => prof.dispose());
  const drv = prof.bindMotion(new Group(), { archetype: 'quadruped', jointLimits: { jaw: { rx: [0, 0.25] } } }, 'pc');
  t.after(() => drv.dispose());
  assert.deepEqual([...drv.handle.joints.find((j) => j.name === 'jaw').limits.rx], [0, 0.25]);
  assert.ok(drv.capabilities.limitsDiagnostics.some((d) => d.target === 'jaw' && d.reason === 'legacy_joint_limits_alias'));
});

test('single commitJoint per bone per frame, root invariance, zero per-frame recompile, and distance throttling', (t) => {
  for (const withFit of [false, true]) {
    let solveRan = false;
    const h = makeBiped(`commit_${withFit}`, {
      withFit,
      options: {
        solve(n) {
          if (n.name === 'root') {
            solveRan = true;
            n.position.x += 99;
            n.rotation.y += 3;
          }
        },
      },
    });
    const spy = makeGroupWithSpies(h);
    const driver = h.bindMotion(spy.group, h.motionProfile, 'spy1');
    t.after(() => {
      driver.dispose();
      h.dispose();
    });

    const rootNode = driver.handle.joints.find((j) => j.name === 'root');
    const origRootPos = { ...rootNode.position };
    const origGroupPos = spy.group.position.clone();
    const c0 = driver.compileCount;

    spy.reset();
    const updated = driver.update(0.3, 'walk', {
      overlays: [
        { key: 'sniff', phase: 'hold', u: 0.5 },
        {
          key: 'guard_shield',
          timeline: makeTimeline(400),
          equipment: ['shield'],
          authorizedSkills: ['guard_parry'],
        },
      ],
    });
    assert.equal(updated, true);
    assert.equal(solveRan, true);

    // Every bone committed exactly once this frame.
    for (const [name, count] of spy.counts.entries()) {
      assert.equal(count, 1, `withFit=${withFit} bone ${name} committed ${count} times`);
    }

    // Root position and rotation remain invariant; scene group position untouched.
    assert.deepEqual(rootNode.position, origRootPos);
    assert.deepEqual(rootNode.rotation, { x: 0, y: 0, z: 0 });
    assert.deepEqual(spy.group.position.toArray(), origGroupPos.toArray());

    // 100 steady frames cause 0 recompilations.
    for (let i = 1; i <= 100; i += 1) {
      driver.update(0.3 + i * 0.016, 'walk', {
        overlays: [{ key: 'sniff', phase: 'hold', u: 0.5 }],
      });
    }
    assert.equal(driver.compileCount, c0);

    // Distance throttling: 12 Hz in [35, 95), stopped at >= 95m.
    assert.equal(driver.update(5.0, 'walk', { distance: 50 }), true);
    assert.equal(driver.update(5.02, 'walk', { distance: 50 }), false);
    assert.equal(driver.update(5.1, 'walk', { distance: 50 }), true);
    assert.equal(driver.update(6.0, 'walk', { distance: 95 }), false);
    assert.equal(driver.update(10.0, 'walk', { distance: 120 }), false);
  }
});

test('rejection paths: unregistered impl, dangerous keys, parley glance, maintain_bell, duplicate bones, wagon, wrappers', (t) => {
  const h = makeBiped('neg_biped', { withFit: false });
  t.after(() => h.dispose());

  // Unregistered implementation.
  h.setBodyBinding({ implementations: [] });
  h.animate(0.2, 'idle', { overlays: [{ key: 'scan', phase: 'hold', u: 0.5 }] });
  assert.ok(h.motionState.composition.rejected.some((r) => r.reason === 'unregistered_implementation'));
  h.animate(0.3, 'idle', {
    overlays: [{ key: 'guard_shield', timeline: makeTimeline(300), equipment: ['shield'], authorizedSkills: ['guard_parry'] }],
  });
  assert.ok(h.motionState.composition.rejected.some((r) => r.reason === 'unregistered_implementation'));

  // Restore implementations.
  h.setBodyBinding(null);

  // Unknown action and dangerous key.
  h.animate(0.4, 'totally_unknown_action');
  assert.equal(h.motionState.clip, 'idle');
  assert.ok(h.motionState.composition.rejected.some((r) => r.reason === 'unknown_action'));
  h.animate(0.5, 'idle', { overlays: [JSON.parse('{"key":"__proto__"}')] });
  assert.ok(h.motionState.composition.rejected.some((r) => r.reason === 'dangerous_key'));

  // parley_tell glance requires explicit public evidence.
  h.animate(0.6, 'idle', {
    overlays: [{ key: 'glance', phase: 'hold', u: 0.5, targetLocal: [2, 1, 1], context: { activity: 'parley_tell' } }],
  });
  assert.ok(h.motionState.composition.rejected.some((r) => r.reason === 'target_not_public'));
  h.animate(0.7, 'idle', {
    overlays: [{ key: 'glance', phase: 'hold', u: 0.5, targetLocal: [2, 1, 1], context: { activity: 'parley_tell', isPublic: true } }],
  });
  assert.ok(h.motionState.composition.applied.some((r) => r.key === 'glance'));

  // maintain_bell check requires bell binding/surface.
  h.animate(0.8, 'idle', {
    overlays: [{ key: 'check', phase: 'hold', u: 0.5, targetLocal: [0, 1, 1], context: { activity: 'maintain_bell' } }],
  });
  assert.equal(h.motionState.composition.rejected.length > 0, true);

  // Duplicate bilateral ears detected and rejected for hearing/alert.
  const sharedEar = { name: 'ear_shared', parentId: 'head', pivotLocal: { x: 0, y: 0.1, z: 0 }, position: { x: 0, y: 0.1, z: 0 }, rotation: { x: 0, y: 0, z: 0 } };
  const dupHandle = {
    assetId: 'dup_deer',
    archetype: 'quadruped',
    special: 'graze',
    joints: {
      root: { name: 'root', parentId: null, pivotLocal: { x: 0, y: 0, z: 0 }, position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
      torso: { name: 'torso', parentId: 'root', pivotLocal: { x: 0, y: 0.5, z: 0 }, position: { x: 0, y: 0.5, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
      head: { name: 'head', parentId: 'torso', pivotLocal: { x: 0, y: 0.2, z: 0.3 }, position: { x: 0, y: 0.2, z: 0.3 }, rotation: { x: 0, y: 0, z: 0 } },
      ear_L: sharedEar,
      ear_R: sharedEar,
    },
    animate() {},
  };
  const dupDriver = new CreatureMotionDriver(dupHandle, { archetype: 'quadruped' }, 'dup1');
  assert.ok(dupDriver.capabilities.duplicateBilateral.includes('ears'));
  assert.equal(dupDriver.capabilities.independentEars, false);

  // Wagon archetype rejects creature actions.
  const wr = rig('test_wagon', 0.1, 'wagon');
  wr.bone('root', null, [0, 0, 0]);
  wr.bone('body', 'root', [0, 4, 0], [2, 2, 2], [0, 0, 0], unitBox);
  const wagon = wr.complete();
  t.after(() => wagon.dispose());
  assert.equal(wagon.capabilities.archetype, 'wagon');
  assert.equal(wagon.canPlay('sniff'), false);

  // Unverified legacy wrapper rejected; proof-gated rest -> sleep accepted on deer entry.
  const deer = makeQuadruped('c2_fauna_forest_sika_deer', { withFit: false });
  t.after(() => deer.dispose());
  deer.animate(0.2, 'rest');
  assert.equal(deer.motionState.clip, 'idle');
  assert.ok(deer.motionState.composition.rejected.some((r) => r.reason === 'unproven_wrapper'));
  deer.legacyWrappers = Object.freeze({ rest: Object.freeze({ verified: true, target: 'sleep' }) });
  deer.animate(0.3, 'rest');
  assert.equal(deer.motionState.clip, 'sleep');

  // Verify creatureVocabulary still has exactly 31 base actions untouched.
  assert.equal(Object.keys(creatureVocabulary.base).length, 31);
});

test('real p3f_holstein_dairy_cow jointLimits compatibility check', async (t) => {
  const mod = await import('../src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_holstein_dairy_cow.js');
  const build = mod.buildVisual ?? mod.entry?.buildVisual ?? mod.ASSET_ENTRY?.buildVisual;
  assert.equal(typeof build, 'function');
  const cow = build({ lodLevel: 1 });
  t.after(() => cow.dispose());
  assert.ok(cow.limitsDiagnostics.some((d) => d.reason === 'legacy_joint_limits_alias'));
  assert.ok(cow.jointLimitsCompat.some((c) => c.joint === 'head' && c.status === 'adopted'));
  assert.deepEqual([...cow.joints.head.limits.rx], [-0.34, 0.42]);
});

test('composite bilateral chains (legs, hind_legs, arms, ears, wings) resolve cleanly on real frogs while rejecting broken, missing, and duplicate chains', async (t) => {
  const { ASSET_ENTRY: pondFrog } = await import('../src/content/packs/fauna/b6_p2_pond_green_frog.js');
  const { ASSET_ENTRY: wildFrog } = await import('../src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_frog.js');

  for (const [label, entry, lodLevel, wrap] of [
    ['pond_lod0', pondFrog, 0, true],
    ['pond_lod1', pondFrog, 1, true],
    ['wild_lod0', wildFrog, 0, false],
    ['wild_lod1', wildFrog, 1, false],
  ]) {
    const frog = await entry.buildVisual({ lodLevel, instanceId: `u2_${label}` });
    t.after(() => frog.dispose());
    const boundEntry = wrap ? { ...entry, creatureFamily: { version: 1, id: 'frog', ranks: ['adult'], forms: ['base'] } } : entry;
    const resolved = compiledFamilyBindings.resolve({ entry: boundEntry, variant: {}, nodes: Object.values(frog.joints) });
    frog.setBodyBinding(resolved);

    // Capabilities preserve full verified composite arrays alongside individual legs.
    assert.equal(frog.capabilities.chains.legs.length, 12, `${label} legs array preserved`);
    assert.equal(frog.capabilities.chains.hind_legs.length, 6, `${label} hind_legs array preserved`);
    assert.equal(Array.isArray(frog.capabilities.chains.leg_BL), true);
    assert.equal(Array.isArray(frog.capabilities.chains.leg_BR), true);

    // Vocabulary resolves hop cleanly without false broken_chain across concatenated sides.
    const hopRes = frog.resolveAction('hop', { landing: [0, 0, 0.4], grounded: true });
    assert.equal(hopRes.ok, true, `${label} hop resolve: ${hopRes.reason}`);
    assert.equal(frog.canPlay('hop', { landing: [0, 0, 0.4], grounded: true }), true);
    const clone = frog.bindMotion(null, undefined, `u2_clone_${label}`);
    t.after(() => clone.dispose());
    assert.equal(clone.resolveAction('hop', { landing: [0, 0, 0.4], grounded: true }).ok, true);
    assert.ok(clone.listCapabilities({ landing: [0, 0, 0.4], grounded: true }).supported.some((row) => row.key === 'hop'));

    // Full enter / hold / exit execution drives hind legs without moving root and stays within 1 mm.
    frog.animate(1.0, 'idle');
    const rootPos = { ...frog.joints.root.position };
    const legRx = [];
    for (const [phase, u] of [['enter', 0.5], ['hold', 0.2], ['hold', 0.45], ['hold', 0.5], ['exit', 0.5]]) {
      frog.clearOverlays();
      frog.animate(1.0, 'idle', { overlays: [{ key: 'hop', phase, u, weight: 1, landing: [0, 0, 0.4], grounded: true }] });
      assert.equal(frog.motionState.composition.applied[0]?.key, 'hop', `${label} hop ${phase}:${u} applied`);
      assert.deepEqual(frog.joints.root.position, rootPos, `${label} root unchanged on ${phase}:${u}`);
      for (const r of frog.motionState.residuals) {
        assert.ok(r.distanceM <= 0.001 + 1e-9, `${label} ${phase}:${u} ${r.id} drift ${r.distanceM}`);
      }
      legRx.push(frog.joints.leg_BL_upper.rotation.x);
    }
    assert.ok(Math.abs(legRx[2] - legRx[0]) > 0.05, `${label} push phase rotates hind leg`);
  }

  // Real broken chain: detached leg_BL_lower after compiling rejects hop with broken_chain.
  const brokenFrog = await pondFrog.buildVisual({ lodLevel: 0, instanceId: 'u2_broken_frog' });
  t.after(() => brokenFrog.dispose());
  const frogResolved = compiledFamilyBindings.resolve({
    entry: { ...pondFrog, creatureFamily: { version: 1, id: 'frog', ranks: ['adult'], forms: ['base'] } },
    variant: {},
    nodes: Object.values(brokenFrog.joints),
  });
  brokenFrog.joints.leg_BL_lower.parentId = 'pelvis';
  brokenFrog.setBodyBinding(frogResolved);
  assert.ok(brokenFrog.capabilities.brokenChains.includes('leg_BL'));
  assert.ok(brokenFrog.capabilities.brokenChains.includes('hind_legs'));
  assert.ok(brokenFrog.capabilities.brokenChains.includes('legs'));
  const brokenHop = brokenFrog.resolveAction('hop', { landing: [0, 0, 0.4], grounded: true });
  assert.equal(brokenHop.ok, false);
  assert.equal(brokenHop.reason, 'broken_chain');

  // Missing bone in composite array rejects with missing_chain; ad-hoc disconnected chain rejects broken_chain.
  const quad = makeQuadruped('u2_quad_chains', { withFit: false });
  t.after(() => quad.dispose());
  quad.setBodyBinding({ chains: { legs: ['leg_FL_upper', 'no_such_bone'] } });
  assert.equal(quad.resolveAction('hop', { landing: [0, 0, 0.4], grounded: true }).reason, 'missing_chain');
  quad.setBodyBinding({ chains: { legs: ['leg_FL_upper', 'head'] } });
  assert.equal(quad.resolveAction('hop', { landing: [0, 0, 0.4], grounded: true }).reason, 'broken_chain');
  quad.setBodyBinding({ chains: { legs: ['leg_BL_upper', 'leg_BL_upper'] } });
  assert.equal(quad.resolveAction('hop', { landing: [0, 0, 0.4], grounded: true }).reason, 'duplicate_bilateral_bone');

  // Valid member-backed ears composite passes alert; overlapping bilateral arms/legs reject duplicate_bilateral_bone.
  quad.variants = { hearing: 'deer', clips: ['alert'] };
  quad.setBodyBinding({
    chains: {
      ear_L: ['ear_L'],
      ear_R: ['ear_R'],
      ears: ['ear_L', 'ear_R'],
      leg_BL: ['leg_BL_upper', 'leg_BL_lower', 'paw_BL'],
      leg_BR: ['leg_BR_upper', 'leg_BR_lower', 'paw_BR'],
      hind_legs: ['leg_BL_upper', 'leg_BL_lower', 'paw_BL', 'leg_BR_upper', 'leg_BR_lower', 'paw_BR'],
    },
  });
  assert.equal(quad.resolveAction('alert', {}).ok, true);
  assert.equal(quad.resolveAction('hop', { landing: [0, 0, 0.4], grounded: true }).ok, true);

  quad.setBodyBinding({
    chains: {
      leg_BL: ['leg_BL_upper', 'leg_BL_lower'],
      leg_BR: ['leg_BL_upper', 'leg_BL_lower'],
      legs: ['leg_BL_upper', 'leg_BL_lower'],
    },
  });
  assert.equal(quad.resolveAction('hop', { landing: [0, 0, 0.4], grounded: true }).reason, 'duplicate_bilateral_bone');

  const biped = makeBiped('u2_biped_arms', { withFit: false });
  t.after(() => biped.dispose());
  biped.setBodyBinding({
    chains: {
      arm_L: ['arm_L_upper', 'arm_L_lower'],
      arm_R: ['arm_L_upper', 'arm_L_lower'],
      arms: ['arm_L_upper', 'arm_L_lower'],
    },
  });
  assert.equal(biped.resolveAction('offer', { targetLocal: [0, 1, 1] }).reason, 'duplicate_bilateral_bone');

  // Detached arm_R_lower breaks draw_bow while intact arm_L still serves one-handed offer.
  biped.joints.arm_R_lower.parentId = 'torso';
  biped.setBodyBinding({
    chains: {
      arm_L: ['arm_L_upper', 'arm_L_lower'],
      arm_R: ['arm_R_upper', 'arm_R_lower'],
      arms: ['arm_L_upper', 'arm_L_lower', 'arm_R_upper', 'arm_R_lower'],
    },
  });
  assert.equal(
    biped.resolveAction('draw_bow', { equipment: ['bow'], authorizedSkills: ['bow_projectile'], timeline: makeTimeline(300) }).reason,
    'broken_chain',
  );
  assert.equal(biped.resolveAction('offer', { targetLocal: [0, 1, 1] }).ok, true);

  // Valid wings composite passes fan; overlapping wing_L/wing_R rejects duplicate_bilateral_bone.
  const bird = rig('u2_bird', 0.05, 'avian_winged', {}, { motionProfile: { archetype: 'avian_winged', strideHz: 1.2 } });
  bird.bone('root', null, [0, 0, 0]);
  bird.bone('torso', 'root', [0, 6, 0], [2, 2, 2], [0, 0, 0], unitBox);
  bird.bone('wing_L_shoulder', 'torso', [-2, 6, 0], [2, 2, 2], [0, 0, 0], unitBox);
  bird.bone('wing_L_inner', 'wing_L_shoulder', [-4, 6, 0], [2, 2, 2], [0, 0, 0], unitBox);
  bird.bone('wing_R_shoulder', 'torso', [2, 6, 0], [2, 2, 2], [0, 0, 0], unitBox);
  bird.bone('wing_R_inner', 'wing_R_shoulder', [4, 6, 0], [2, 2, 2], [0, 0, 0], unitBox);
  const bh = bird.complete();
  t.after(() => bh.dispose());
  bh.setBodyBinding({
    chains: {
      wing_L: ['wing_L_shoulder', 'wing_L_inner'],
      wing_R: ['wing_R_shoulder', 'wing_R_inner'],
      wings: ['wing_L_shoulder', 'wing_L_inner', 'wing_R_shoulder', 'wing_R_inner'],
    },
  });
  assert.equal(bh.resolveAction('fan', {}).ok, true);
  bh.setBodyBinding({
    chains: {
      wing_L: ['wing_L_shoulder', 'wing_L_inner'],
      wing_R: ['wing_L_shoulder', 'wing_L_inner'],
    },
  });
  assert.equal(bh.resolveAction('fan', {}).reason, 'duplicate_bilateral_bone');
});

test('read-only Map and plain-object dictionary sockets reach CreatureVocabulary and SocialPose with strict validation', (t) => {
  const h = makeBiped('u2_map_sockets', { withFit: false, withSockets: false, ctx: { instanceId: 'ms1' } });
  t.after(() => h.dispose());

  // Without any horn socket, horn is rejected with missing_socket.
  const before = h.resolveAction('horn', { equipment: ['horn'], publicEvidence: true });
  assert.equal(before.ok, false);
  assert.equal(before.reason, 'missing_socket');

  // Legacy array container is rejected with invalid_live_sockets and exposes no sockets.
  h.sockets = [{ socketId: 'horn', parentBoneId: 'head' }];
  assert.deepEqual([...h.capabilities.sockets], []);
  assert.ok(h.capabilities.socketDiagnostics.some((g) => g.reason === 'invalid_live_sockets'));
  assert.equal(h.capabilities.socketDiagnostics.some((g) => typeof g.target === 'string' && /^\d+$/.test(g.target)), false);
  assert.equal(h.resolveAction('horn', { equipment: ['horn'], publicEvidence: true }).reason, 'missing_socket');

  // Build a scene rig with a live Object3D socket under the head bone.
  const sceneRig = makeGroupWithSpies(h);
  const headNode = sceneRig.nodes.get('head');
  assert.ok(headNode);
  const hornObj = new Object3D();
  hornObj.name = 'horn_tip';
  headNode.add(hornObj);
  const detachedObj = new Object3D();
  detachedObj.name = 'head';
  const cyclicObj = { isObject3D: true, name: 'head', userData: {} };
  cyclicObj.parent = cyclicObj;

  // Isolated rootless handle must not claim live sockets even when given a valid Object3D Map.
  const rootless = makeBiped('u2_rootless_sockets', { withFit: false, withSockets: false, ctx: { instanceId: 'ms_rootless' } });
  t.after(() => rootless.dispose());
  rootless.sockets = new Map([['horn', hornObj]]);
  assert.deepEqual([...rootless.capabilities.sockets], []);
  assert.equal(rootless.resolveAction('horn', { equipment: ['horn'], publicEvidence: true }).reason, 'missing_socket');

  // Mount scene root on h; attach a read-only Map alongside invalid entries and the scene root itself.
  h.group = sceneRig.group;
  const sockMap = new Map([
    ['horn', hornObj],
    ['weapon_r', detachedObj],
    ['hand_r', cyclicObj],
    ['__proto__', { socketId: '__proto__', parentBoneId: 'head' }],
    ['tool', { socketId: 'mismatch', parentBoneId: 'head' }],
    ['hand_l', { parentBoneId: 'missing_bone' }],
    ['shield_l', {}],
    ['root_target', sceneRig.group],
  ]);
  h.sockets = sockMap;
  assert.deepEqual([...h.capabilities.sockets], ['horn']);
  assert.equal(sockMap.size, 8);
  assert.ok(h.capabilities.socketDiagnostics.some((g) => g.target === 'weapon_r' && g.reason === 'detached_socket'));
  assert.ok(h.capabilities.socketDiagnostics.some((g) => g.target === 'root_target' && g.reason === 'invalid_live_sockets'));
  assert.ok(h.capabilities.socketDiagnostics.some((g) => g.target === 'tool' && g.reason === 'invalid_live_sockets'));

  // Vocabulary and SocialPose both see the Map-provided horn socket.
  assert.equal(h.resolveAction('horn', { equipment: ['horn'], publicEvidence: true }).ok, true);
  h.animate(0.5, 'idle', {
    overlays: [{ key: 'horn', phase: 'hold', u: 0.5, equipment: ['horn'], publicEvidence: true }],
  });
  assert.equal(h.motionState.composition.applied[0]?.key, 'horn');
  assert.equal(h.motionState.composition.applied[0]?.solver, 'social');

  // Steady frames cause 0 recompiles; in-place Map mutation refreshes capabilities cleanly.
  const c0 = h.capabilities.compileCount;
  for (let i = 1; i <= 10; i += 1) h.animate(0.5 + i * 0.05, 'idle');
  assert.equal(h.capabilities.compileCount, c0);
  sockMap.delete('horn');
  assert.equal(h.resolveAction('horn', { equipment: ['horn'], publicEvidence: true }).reason, 'missing_socket');
  assert.equal(h.capabilities.compileCount, c0 + 1);

  // Plain-object dictionary accepts mounted Object3D and rejects descriptor/accessor/dangerous keys without invoking getters.
  let getterCalled = 0;
  const dict = { horn: hornObj, desc_only: { socketId: 'desc_only', parentBoneId: 'head' } };
  Object.defineProperty(dict, 'hand_r', {
    enumerable: true,
    get() {
      getterCalled += 1;
      return hornObj;
    },
  });
  h.sockets = dict;
  assert.equal(getterCalled, 0);
  assert.deepEqual([...h.capabilities.sockets], ['horn']);
  assert.ok(h.capabilities.socketDiagnostics.some((g) => g.target === 'desc_only' && g.reason === 'invalid_live_sockets'));
  assert.ok(h.capabilities.socketDiagnostics.some((g) => g.target === 'hand_r' && g.reason === 'invalid_live_sockets'));
  assert.equal(h.resolveAction('horn', { equipment: ['horn'], publicEvidence: true }).ok, true);

  // Isolated descriptor-object fixtures (both as entry value and as container) reject with invalid_live_sockets.
  const descFixture = makeBiped('u2_desc_sockets', { withFit: false, withSockets: false, ctx: { instanceId: 'ms_desc' } });
  t.after(() => descFixture.dispose());
  descFixture.group = sceneRig.group;
  descFixture.sockets = { horn: { socketId: 'horn', parentBoneId: 'head' } };
  assert.deepEqual([...descFixture.capabilities.sockets], []);
  assert.ok(descFixture.capabilities.socketDiagnostics.some((g) => g.target === 'horn' && g.reason === 'invalid_live_sockets'));
  descFixture.sockets = { socketId: 'horn', parentBoneId: 'head' };
  assert.deepEqual([...descFixture.capabilities.sockets], []);
  assert.ok(descFixture.capabilities.socketDiagnostics.some((g) => g.reason === 'invalid_live_sockets'));

  const polluted = Object.assign(JSON.parse('{"__proto__":{"parentBoneId":"head"}}'), { horn: hornObj });
  h.sockets = polluted;
  assert.deepEqual([...h.capabilities.sockets], []);
  assert.ok(h.capabilities.socketDiagnostics.some((g) => g.target === '__proto__' && g.reason === 'invalid_live_sockets'));

  // Fake Map containers and forged parent pointers not in parent.children must be rejected.
  class FakeSocketMap extends Map {}
  h.sockets = new FakeSocketMap([['horn', hornObj]]);
  assert.deepEqual([...h.capabilities.sockets], []);
  assert.ok(h.capabilities.socketDiagnostics.some((g) => g.reason === 'invalid_live_sockets'));
  assert.equal(h.resolveAction('horn', { equipment: ['horn'], publicEvidence: true }).reason, 'missing_socket');

  h.sockets = Object.create(Map.prototype);
  assert.deepEqual([...h.capabilities.sockets], []);
  assert.ok(h.capabilities.socketDiagnostics.some((g) => g.reason === 'invalid_live_sockets'));

  const tamperedMap = new Map([['horn', hornObj]]);
  tamperedMap.entries = () => [['horn', hornObj]];
  h.sockets = tamperedMap;
  assert.deepEqual([...h.capabilities.sockets], []);
  assert.ok(h.capabilities.socketDiagnostics.some((g) => g.reason === 'invalid_live_sockets'));

  const forgedNode = { isObject3D: true, name: 'horn_tip', parent: headNode, userData: {} };
  h.sockets = new Map([['horn', forgedNode]]);
  assert.deepEqual([...h.capabilities.sockets], []);
  assert.ok(h.capabilities.socketDiagnostics.some((g) => g.target === 'horn' && g.reason === 'detached_socket'));

  // Detaching the scene root drops live sockets and rejects horn immediately.
  h.sockets = new Map([['horn', hornObj]]);
  assert.deepEqual([...h.capabilities.sockets], ['horn']);
  h.group = null;
  assert.deepEqual([...h.capabilities.sockets], []);
  assert.equal(h.resolveAction('horn', { equipment: ['horn'], publicEvidence: true }).reason, 'missing_socket');
  h.group = sceneRig.group;

  // Direct driver with handle.group rejects an Object3D parented to a separate unattached Group.
  const strayGroup = new Group();
  const strayHead = new Object3D();
  strayHead.name = 'head';
  const strayHorn = new Object3D();
  strayHead.add(strayHorn);
  strayGroup.add(strayHead);
  const directDriver = new CreatureMotionDriver(
    {
      assetId: 'u2_stray_group',
      archetype: 'biped',
      group: sceneRig.group,
      joints: h.joints,
      sockets: new Map([['horn', strayHorn], ['tool', hornObj]]),
      animate() {},
    },
    { archetype: 'biped' },
    'sg1',
  );
  t.after(() => directDriver.dispose());
  assert.deepEqual([...directDriver.capabilities.sockets], ['tool']);
});

test('non-clip cue inherits outer timeline, targetLocal, and surface without mutating cue or overriding embedded fields', (t) => {
  const h = makeBiped('u2_cue_fallback', { withFit: false, ctx: { instanceId: 'cf1' } });
  const ref = makeBiped('u2_cue_ref', { withFit: false, ctx: { instanceId: 'cf1' } });
  t.after(() => {
    h.dispose();
    ref.dispose();
  });

  // Frozen cue without embedded fields inherits outer timeline and targetLocal cleanly.
  const frozenGlance = Object.freeze({ sourceId: 'cue_g1', primitive: 'glance' });
  const outerTl = makeTimeline(400);
  ref.animate(1.0, 'idle');
  h.animate(1.0, 'idle', { cue: frozenGlance, timeline: outerTl, targetLocal: [2, 1, 1] });
  const appRight = h.motionState.composition.applied[0];
  assert.equal(appRight?.key, 'glance');
  assert.equal(appRight?.phase, 'hold');
  assert.deepEqual(Object.keys(frozenGlance), ['sourceId', 'primitive']);
  const yawRight = h.joints.head.rotation.y - ref.joints.head.rotation.y;
  assert.ok(Math.abs(yawRight) > 0.01);

  // Embedded cue timeline and targetLocal take precedence over outer params.
  h.clearOverlays();
  const embeddedGlance = Object.freeze({
    sourceId: 'cue_g2',
    primitive: 'glance',
    timeline: makeTimeline(80),
    targetLocal: [-2, 1, 1],
  });
  h.animate(1.0, 'idle', { cue: embeddedGlance, timeline: makeTimeline(400, { cancelled: true }), targetLocal: [2, 1, 1] });
  const appLeft = h.motionState.composition.applied[0];
  assert.equal(appLeft?.key, 'glance');
  assert.equal(appLeft?.phase, 'enter');
  const yawLeft = h.joints.head.rotation.y - ref.joints.head.rotation.y;
  assert.ok(yawRight * yawLeft < 0, `expected opposite yaw signs: right=${yawRight}, left=${yawLeft}`);

  // Outer cancelled timeline cancels a cue that has no embedded timeline.
  h.animate(1.1, 'idle', { cue: frozenGlance, timeline: makeTimeline(450, { cancelled: true }), targetLocal: [2, 1, 1] });
  assert.ok(h.motionState.composition.rejected.some((r) => r.key === 'glance' && r.reason === 'timeline_cancelled'));

  // Outer surface reaches a non-clip cue without embedded surface.
  const q = makeQuadruped('u2_cue_surface', { withFit: false, ctx: { instanceId: 'cs1' } });
  t.after(() => q.dispose());
  const frozenSettle = Object.freeze({ sourceId: 'cue_s1', primitive: 'settle' });
  q.animate(0.5, 'idle', { cue: frozenSettle, surface: { at: [0, 0, 0] } });
  assert.equal(q.motionState.composition.applied[0]?.key, 'settle');
  assert.deepEqual(Object.keys(frozenSettle), ['sourceId', 'primitive']);

  // Overlays array entries do not silently inherit outer targetLocal.
  h.clearOverlays();
  h.animate(1.2, 'idle', { overlays: [{ key: 'glance', phase: 'hold', u: 0.5 }], targetLocal: [2, 1, 1] });
  assert.ok(h.motionState.composition.rejected.some((r) => r.key === 'glance' && r.reason === 'missing_target'));
});

test('contact verification keeps strict 1 mm default tolerance while lowerToReach resolves boarfolk startle and fails closed on synthetic unplanted fixture', async (t) => {
  const { ASSET_ENTRY: boar } = await import('../src/content/packs/fauna/creature_families_expansion/fam_boarfolk_base.js');
  const { ASSET_ENTRY: pondFrog } = await import('../src/content/packs/fauna/b6_p2_pond_green_frog.js');

  const b0 = await boar.buildVisual({ lodLevel: 0, instanceId: 'u2_boar_0' });
  t.after(() => b0.dispose());
  b0.animate(1.0, 'idle');
  const boarRoot = { ...b0.joints.root.position };
  const idlePelvisPos = { ...b0.joints.pelvis.position };
  const idlePelvisRot = { ...b0.joints.pelvis.rotation };
  const idleTorsoX = b0.joints.torso.rotation.x;
  const legNames = ['leg_L_upper', 'leg_L_lower', 'leg_R_upper', 'leg_R_lower'];
  const idleLegYaw = {
    L: b0.joints.leg_L_upper.rotation.y,
    R: b0.joints.leg_R_upper.rotation.y,
  };
  for (const phase of ['enter', 'hold', 'exit']) {
    b0.clearOverlays();
    b0.animate(1.0, 'idle', { overlays: [{ key: 'startle', phase, u: 0.5, weight: 1 }] });
    assert.ok(b0.motionState.composition.applied.some((a) => a.key === 'startle'), `expected startle applied in ${phase}`);
    assert.deepEqual(b0.motionState.composition.rejected, []);
    assert.equal(b0.motionState.composition.contactCheck.ok, true);
    assert.equal(b0.motionState.composition.contactCheck.reverted, false);
    assert.deepEqual(b0.motionState.composition.contactCheck.failures, []);
    assert.deepEqual(b0.joints.root.position, boarRoot);
    assert.deepEqual(b0.joints.root.rotation, { x: 0, y: 0, z: 0 });
    assert.deepEqual(b0.joints.pelvis.position, idlePelvisPos);
    assert.deepEqual(b0.joints.pelvis.rotation, idlePelvisRot);
    assert.ok(b0.joints.torso.rotation.x < idleTorsoX - 0.1, `${phase} expected startle torso recoil`);
    for (const name of legNames) {
      const joint = b0.joints[name];
      assert.ok(joint, `missing leg joint ${name}`);
      for (const axis of ['x', 'y', 'z']) {
        assert.ok(Number.isFinite(joint.rotation[axis]), `${phase} ${name}.rotation.${axis} non-finite`);
        assert.ok(
          Math.abs(joint.position[axis] - joint.pivotLocal[axis]) <= 1e-12,
          `${phase} ${name}.position.${axis} dislocated`,
        );
      }
      if (joint.limits) {
        assert.ok(joint.rotation.x >= joint.limits.rx[0] - 1e-9 && joint.rotation.x <= joint.limits.rx[1] + 1e-9);
        assert.ok(joint.rotation.y >= joint.limits.ry[0] - 1e-9 && joint.rotation.y <= joint.limits.ry[1] + 1e-9);
        assert.ok(joint.rotation.z >= joint.limits.rz[0] - 1e-9 && joint.rotation.z <= joint.limits.rz[1] + 1e-9);
        if (joint.limits.bend != null) {
          assert.ok(Math.hypot(joint.rotation.x, joint.rotation.y) <= joint.limits.bend + 1e-9);
        }
      }
    }
    const dLegLY = b0.joints.leg_L_upper.rotation.y - idleLegYaw.L;
    const dLegRY = b0.joints.leg_R_upper.rotation.y - idleLegYaw.R;
    assert.ok(
      dLegLY * dLegRY < 0 && Math.abs(dLegLY) > 0.002 && Math.abs(dLegRY) > 0.002,
      `${phase} expected symmetric leg brace yaw, got L=${dLegLY}, R=${dLegRY}`,
    );
    let checked = 0;
    for (const row of b0.motionState.supports ?? []) {
      if (!row.stance || !(row.weight > 0) || !row.at || row.status === 'unverified') continue;
      const contact = b0.motionFit.contacts.find((c) => c.id === row.id);
      assert.ok(contact, `missing contact ${row.id}`);
      const endBone = contact.chain[contact.chain.length - 1];
      const pad = new Vector3(...contact.at).applyMatrix4({ elements: b0.motionState.worldByBone[endBone] });
      const driftM = pad.distanceTo(new Vector3(...row.at));
      assert.ok(Number.isFinite(driftM) && driftM <= 0.001 + 1e-9, `${phase} ${row.id} drift ${driftM} m > 0.001 m`);
      checked += 1;
    }
    assert.ok(checked >= 2, `expected both stance feet measured in ${phase}, got ${checked}`);
  }

  // Isolated synthetic fixture: unrecoverable pelvis roll beyond lowerToReach fails closed with unplanted_foot and reverts cleanly.
  const synthRig = rig('u2_unplanted_synth', 0.05, 'biped', { instanceId: 'us1' }, {
    motionProfile: { archetype: 'biped', strideHz: 1.2, idle: 'guard' },
    motionFit: {
      version: 1,
      preset: 'humanoid',
      contacts: [
        { id: 'L', chain: ['leg_L_upper', 'leg_L_lower', 'foot_L'], at: [0, -0.05, 0], up: [0, 1, 0], forward: [0, 0, 1] },
        { id: 'R', chain: ['leg_R_upper', 'leg_R_lower', 'foot_R'], at: [0, -0.05, 0], up: [0, 1, 0], forward: [0, 0, 1] },
      ],
    },
  });
  synthRig.bone('root', null, [0, 0, 0]);
  synthRig.bone('pelvis', 'root', [0, 16, 0], [2, 2, 2], [0, 0, 0], unitBox);
  synthRig.bone('torso', 'pelvis', [0, 22, 0], [2, 2, 2], [0, 0, 0], unitBox);
  synthRig.bone('head', 'torso', [0, 30, 0], [2, 2, 2], [0, 0, 0], unitBox);
  for (const [side, sx] of [['L', -6], ['R', 6]]) {
    synthRig.bone(`leg_${side}_upper`, 'pelvis', [sx, 14, 0], [2, 2, 2], [0, 0, 0], unitBox);
    synthRig.bone(`leg_${side}_lower`, `leg_${side}_upper`, [sx, 7, 0], [2, 2, 2], [0, 0, 0], unitBox);
    synthRig.bone(`foot_${side}`, `leg_${side}_lower`, [sx, 1, 0], [2, 2, 2], [0, 0, 0], unitBox);
  }
  const synth = synthRig.complete();
  t.after(() => synth.dispose());
  synth.animate(1.0, 'idle');
  const synthRoot = { ...synth.joints.root.position };
  const synthPelvisPos = { ...synth.joints.pelvis.position };
  const synthPelvisRot = { ...synth.joints.pelvis.rotation };
  const synthLegL = { ...synth.joints.leg_L_upper.rotation };
  const synthLegR = { ...synth.joints.leg_R_upper.rotation };
  let revertReport = null;
  synth.fitted.finish(1.0, 'idle', {}, synth.motionProfile, 0, 0, {
    applyOverlays(pose) {
      pose.rotation.pelvis[2] += 1.2;
      pose.rotation.head[0] -= 0.2;
      return {
        applied: true,
        touchedLegs: false,
        touchedLoaded: true,
        onRevert(_failures, report) {
          revertReport = report;
        },
      };
    },
  });
  assert.ok(revertReport && revertReport.ok === false && revertReport.reverted === true);
  assert.ok(
    revertReport.failures.length > 0 &&
      revertReport.failures.every((f) => f.reason === 'unplanted_foot' && f.maxFootDriftM === 0.001),
  );
  assert.deepEqual(synth.joints.root.position, synthRoot);
  assert.deepEqual(synth.joints.pelvis.position, synthPelvisPos);
  assert.deepEqual(synth.joints.pelvis.rotation, synthPelvisRot);
  for (const axis of ['x', 'y', 'z']) {
    assert.ok(Math.abs(synth.joints.leg_L_upper.rotation[axis] - synthLegL[axis]) <= 1e-12);
    assert.ok(Math.abs(synth.joints.leg_R_upper.rotation[axis] - synthLegR[axis]) <= 1e-12);
  }

  const f0 = await pondFrog.buildVisual({ lodLevel: 0, instanceId: 'f1' });
  t.after(() => f0.dispose());
  f0.animate(1.0, 'idle');
  const muzzleWorld = new Vector3(...f0.motionFit.anchors[0].at).applyMatrix4({
    elements: f0.motionState.worldByBone.head,
  });
  // Reachable point on the 0.09 m rigid head -> muzzle sphere passes under default 1 mm tolerance.
  f0.animate(1.0, 'idle', {
    overlays: [{ key: 'peck', phase: 'hold', u: 0.5, weight: 1, targetLocal: muzzleWorld.toArray(), reachable: true }],
  });
  assert.equal(f0.motionState.composition.applied[0]?.key, 'peck');
  assert.ok(f0.motionState.composition.applied[0].residualM <= 0.001);

  // Out-of-sphere point [0, 0.09, 0.145] still rejects residual_exceeded under default 1 mm tolerance.
  f0.clearOverlays();
  f0.animate(1.0, 'idle', {
    overlays: [{ key: 'peck', phase: 'hold', u: 0.5, weight: 1, targetLocal: [0, 0.09, 0.145], reachable: true }],
  });
  assert.ok(f0.motionState.composition.rejected.some((r) => r.key === 'peck' && r.reason === 'residual_exceeded' && r.maxResidualM === 0.001));
});
