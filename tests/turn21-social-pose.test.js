import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as socialModule from '../src/core/creature_motion/SocialPose.js';
import { sampleSocialPose } from '../src/core/creature_motion/SocialPose.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import { jointLimits } from '../src/core/creature_motion/JointConstraints.js';
import { rig } from '../src/core/VoxelV3RigKernel.js';
import { activityMatrix } from '../src/ai/ecology/families/ActivityMatrix.js';
import { openParley } from '../src/ai/ecology/MonsterParley.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SOCIAL_PATH = path.resolve(__dirname, '../src/core/creature_motion/SocialPose.js');

const SOCIAL_PRIMITIVES = Object.values(creatureVocabulary.primitives)
  .filter((e) => e.solver === 'social')
  .map((e) => e.key);

const VALID_TIMELINE = { startMs: 1000, activeAtMs: 1200, recoverAtMs: 1800, endMs: 2100, elapsedMs: 300 };

function createSink() {
  const calls = [];
  const byJoint = new Map();
  return {
    calls,
    byJoint,
    add(jointIndex, rx, ry, rz, weight) {
      calls.push({ jointIndex, rx, ry, rz, weight });
      byJoint.set(jointIndex, { jointIndex, rx, ry, rz, weight });
    },
    reset() {
      calls.length = 0;
      byJoint.clear();
    },
    norm() {
      let s = 0;
      for (const c of calls) {
        s += (c.rx * c.weight) ** 2 + (c.ry * c.weight) ** 2 + (c.rz * c.weight) ** 2;
      }
      return Math.sqrt(s);
    },
    vector(jointCount = 16) {
      const out = new Float64Array(jointCount * 3);
      for (const c of calls) {
        const off = c.jointIndex * 3;
        out[off] = c.rx * c.weight;
        out[off + 1] = c.ry * c.weight;
        out[off + 2] = c.rz * c.weight;
      }
      return out;
    },
  };
}

function makeBipedBinding(overrides = {}) {
  const joints = [
    { name: 'root', parentIndex: -1 },
    { name: 'pelvis', parentIndex: 0, main: true },
    { name: 'torso', parentIndex: 1 },
    { name: 'neck_0', parentIndex: 2 },
    { name: 'head', parentIndex: 3 },
    { name: 'jaw', parentIndex: 4 },
    { name: 'arm_L_upper', parentIndex: 2, side: -1 },
    { name: 'arm_L_lower', parentIndex: 6, side: -1 },
    { name: 'arm_R_upper', parentIndex: 2, side: 1 },
    { name: 'arm_R_lower', parentIndex: 8, side: 1 },
    { name: 'leg_L_upper', parentIndex: 1, side: -1 },
    { name: 'leg_L_lower', parentIndex: 10, side: -1 },
    { name: 'leg_R_upper', parentIndex: 1, side: 1 },
    { name: 'leg_R_lower', parentIndex: 12, side: 1 },
  ];
  return {
    archetype: 'biped',
    implementations: ['social'],
    joints,
    sockets: ['weapon_r', 'shield_l', 'hand_r', 'hand_l', 'horn'],
    ...overrides,
  };
}

function makeQuadrupedBinding(overrides = {}) {
  const joints = [
    { name: 'root', parentIndex: -1 },
    { name: 'torso', parentIndex: 0, main: true },
    { name: 'neck_0', parentIndex: 1 },
    { name: 'neck_1', parentIndex: 2 },
    { name: 'head', parentIndex: 3 },
    { name: 'jaw', parentIndex: 4 },
    { name: 'ear_L', parentIndex: 4, side: -1 },
    { name: 'ear_R', parentIndex: 4, side: 1 },
    { name: 'leg_FL_upper', parentIndex: 1, side: -1 },
    { name: 'leg_FL_lower', parentIndex: 8, side: -1 },
    { name: 'leg_FR_upper', parentIndex: 1, side: 1 },
    { name: 'leg_FR_lower', parentIndex: 10, side: 1 },
    { name: 'leg_BL_upper', parentIndex: 1, side: -1 },
    { name: 'leg_BL_lower', parentIndex: 12, side: -1 },
    { name: 'leg_BR_upper', parentIndex: 1, side: 1 },
    { name: 'leg_BR_lower', parentIndex: 14, side: 1 },
  ];
  return {
    archetype: 'quadruped',
    implementations: ['social'],
    joints,
    ...overrides,
  };
}

function idxOf(binding, name) {
  return binding.joints.findIndex((j) => j.name === name);
}

function deepFreeze(obj, seen = new WeakSet()) {
  if (obj === null || typeof obj !== 'object' || seen.has(obj)) return obj;
  seen.add(obj);
  for (const val of Object.values(obj)) deepFreeze(val, seen);
  return Object.freeze(obj);
}

function defaultInputFor(key, binding, phase = 'hold', u = 0.5) {
  const input = {
    key,
    binding: key === 'horn' ? { ...binding, equipment: ['horn'] } : binding,
    basePose: null,
    phase,
    u,
    weight: 1,
    mask: null,
  };
  if (['look', 'speak', 'nod', 'offer', 'claim', 'parley', 'check', 'signal'].includes(key)) {
    input.targetLocal = [0.6, 0.1, 1.4];
  }
  if (key === 'glance') {
    input.targetLocal = [-1.5, 0.0, -0.4];
    input.context = { isPublic: true };
  }
  if (key === 'check') {
    input.surface = { at: [0.2, 0.3, 0.7], normal: [0, 0, -1], kind: 'bell' };
    input.context = { activity: 'maintain_bell' };
  }
  return input;
}

function assertWithinLimits(sink, binding, basePose = null) {
  const seen = new Set();
  let prev = -1;
  for (const c of sink.calls) {
    assert.ok(Number.isSafeInteger(c.jointIndex) && c.jointIndex >= 0);
    assert.ok(c.jointIndex > prev, `expected ascending jointIndex, got ${c.jointIndex} after ${prev}`);
    assert.equal(seen.has(c.jointIndex), false, `duplicate write to joint ${c.jointIndex}`);
    seen.add(c.jointIndex);
    prev = c.jointIndex;
    assert.ok(Number.isFinite(c.rx) && Number.isFinite(c.ry) && Number.isFinite(c.rz));
    assert.ok(Number.isFinite(c.weight) && c.weight > 0 && c.weight <= 1);
    const j = binding.joints[c.jointIndex];
    const lim = j?.limits ?? jointLimits(j?.name ?? 'limb', Boolean(j?.main));
    assert.ok(c.rx >= lim.rx[0] - 1e-9 && c.rx <= lim.rx[1] + 1e-9, `${j?.name} rx=${c.rx} outside ${lim.rx}`);
    assert.ok(c.ry >= lim.ry[0] - 1e-9 && c.ry <= lim.ry[1] + 1e-9, `${j?.name} ry=${c.ry} outside ${lim.ry}`);
    assert.ok(c.rz >= lim.rz[0] - 1e-9 && c.rz <= lim.rz[1] + 1e-9, `${j?.name} rz=${c.rz} outside ${lim.rz}`);
    if (lim.bend != null) {
      assert.ok(Math.hypot(c.rx, c.ry) <= lim.bend + 1e-7, `${j?.name} bend exceeded`);
    }
    if (Array.isArray(basePose) && basePose[c.jointIndex]) {
      const [bx, by, bz] = basePose[c.jointIndex];
      const sx = bx + c.rx;
      const sy = by + c.ry;
      const sz = bz + c.rz;
      if (bx >= lim.rx[0] && bx <= lim.rx[1]) {
        assert.ok(sx >= lim.rx[0] - 1e-9 && sx <= lim.rx[1] + 1e-9);
      }
      if (by >= lim.ry[0] && by <= lim.ry[1]) {
        assert.ok(sy >= lim.ry[0] - 1e-9 && sy <= lim.ry[1] + 1e-9);
      }
      if (bz >= lim.rz[0] && bz <= lim.rz[1]) {
        assert.ok(sz >= lim.rz[0] - 1e-9 && sz <= lim.rz[1] + 1e-9);
      }
      if (lim.bend != null && Math.hypot(bx, by) <= lim.bend + 1e-9) {
        assert.ok(Math.hypot(sx, sy) <= lim.bend + 1e-3);
      }
    }
  }
}

test('single named export, pure imports, and rejects non-social or unsafe keys', () => {
  assert.deepEqual(Object.keys(socialModule), ['sampleSocialPose']);
  assert.equal(SOCIAL_PRIMITIVES.length, 14);

  const src = fs.readFileSync(SOCIAL_PATH, 'utf8');
  const imports = [...src.matchAll(/^\s*import\s+[\s\S]*?from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]);
  assert.deepEqual(imports.sort(), ['./CreatureVocabulary.js', './JointConstraints.js']);
  assert.equal(/Math\.random|Date\.now|performance\.now/.test(src), false);

  const binding = makeBipedBinding();
  for (const key of ['chew', 'draw_bow', 'guard_shield', 'roar', 'walk', 'idle', 'alert', 'sit']) {
    const out = createSink();
    const res = sampleSocialPose({ key, binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null }, out);
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'unsupported_solver');
    assert.equal(res.fallback, null);
    assert.equal(out.calls.length, 0);
    assert.ok(Object.isFrozen(res));
  }

  for (const badKey of ['nonexistent_pose', ' ', '', null, 42]) {
    const out = createSink();
    const res = sampleSocialPose({ key: badKey, binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null }, out);
    assert.equal(res.ok, false);
    assert.equal(out.calls.length, 0);
  }

  for (const danger of ['__proto__', 'constructor', 'prototype']) {
    const out = createSink();
    const res = sampleSocialPose({ key: danger, binding, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null }, out);
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'dangerous_key');
    assert.equal(out.calls.length, 0);
  }

  // Alias cycle and standard-key shadowing are rejected.
  const outCycle = createSink();
  const resCycle = sampleSocialPose(
    {
      key: 'loop_a',
      binding: { ...binding, aliases: { loop_a: 'loop_b', loop_b: 'loop_a' } },
      basePose: null,
      phase: 'hold',
      u: 0.5,
      weight: 1,
      mask: null,
    },
    outCycle
  );
  assert.equal(resCycle.ok, false);
  assert.equal(resCycle.reason, 'alias_cycle');
  assert.equal(outCycle.calls.length, 0);

  const outShadow = createSink();
  const resShadow = sampleSocialPose(
    {
      key: 'look',
      binding: { ...binding, aliases: { look: 'scan' } },
      basePose: null,
      phase: 'hold',
      u: 0.5,
      weight: 1,
      mask: null,
    },
    outShadow
  );
  assert.equal(resShadow.ok, false);
  assert.equal(resShadow.reason, 'alias_shadows_standard');
  assert.equal(outShadow.calls.length, 0);

  // Valid custom alias resolves to canonical social primitive.
  const outAlias = createSink();
  const resAlias = sampleSocialPose(
    {
      key: 'keep_watch',
      binding: { ...binding, aliases: { keep_watch: 'scan' } },
      basePose: null,
      phase: 'hold',
      u: 0.2,
      weight: 1,
      mask: null,
    },
    outAlias
  );
  assert.equal(resAlias.ok, true);
  assert.equal(resAlias.key, 'scan');
  assert.equal(resAlias.resolvedFrom, 'keep_watch');
  assert.ok(outAlias.calls.length > 0);
});

test('all 14 primitives succeed within limits, align with 49-family activityMatrix, and are pairwise distinct', () => {
  const binding = makeBipedBinding();
  const matrixSocialPrims = new Set();
  const familyKeys = Object.keys(activityMatrix);
  assert.equal(familyKeys.length, 49);
  for (const fam of familyKeys) {
    const row = activityMatrix[fam];
    assert.ok(typeof row.social === 'string');
    for (const sec of ['routines', 'reactions']) {
      assert.ok(Array.isArray(row[sec]));
      for (const item of row[sec]) {
        if (item.primitive && creatureVocabulary.get(item.primitive)?.solver === 'social') {
          matrixSocialPrims.add(item.primitive);
        }
      }
    }
  }
  assert.deepEqual([...matrixSocialPrims].sort(), [...SOCIAL_PRIMITIVES].sort());

  const signatures = new Map();
  for (const key of SOCIAL_PRIMITIVES) {
    const out25 = createSink();
    const res25 = sampleSocialPose(defaultInputFor(key, binding, 'hold', 0.25), out25);
    assert.equal(res25.ok, true, `expected ${key} to succeed, got ${res25.reason}`);
    assert.ok(Object.isFrozen(res25));
    assert.ok(out25.calls.length > 0);
    assertWithinLimits(out25, binding);

    const out50 = createSink();
    const res50 = sampleSocialPose(defaultInputFor(key, binding, 'hold', 0.5), out50);
    assert.equal(res50.ok, true);
    assertWithinLimits(out50, binding);

    const v1 = out25.vector(14);
    const v2 = out50.vector(14);
    signatures.set(key, [...v1, ...v2]);
  }

  for (let i = 0; i < SOCIAL_PRIMITIVES.length; i += 1) {
    for (let j = i + 1; j < SOCIAL_PRIMITIVES.length; j += 1) {
      const a = signatures.get(SOCIAL_PRIMITIVES[i]);
      const b = signatures.get(SOCIAL_PRIMITIVES[j]);
      let distSq = 0;
      for (let k = 0; k < a.length; k += 1) distSq += (a[k] - b[k]) ** 2;
      assert.ok(
        Math.sqrt(distSq) > 0.08,
        `${SOCIAL_PRIMITIVES[i]} and ${SOCIAL_PRIMITIVES[j]} pose trajectories are too similar (${Math.sqrt(distSq).toFixed(4)})`
      );
    }
  }
});

test('exemplar: speaker jaw and gesture, listener nod, and negotiator glances only at public side route', () => {
  const biped = makeBipedBinding();
  const jawIdx = idxOf(biped, 'jaw');
  const headIdx = idxOf(biped, 'head');
  const armRUpper = idxOf(biped, 'arm_R_upper');
  const armLUpper = idxOf(biped, 'arm_L_upper');

  // Speaker opens jaw intermittently (below roar 0.72) and gestures with free right hand.
  const jawSamples = [0.05, 0.16, 0.35, 0.5, 0.67, 0.85].map((u) => {
    const out = createSink();
    const res = sampleSocialPose(
      { key: 'speak', binding: biped, basePose: null, phase: 'hold', u, weight: 1, mask: null, targetLocal: [0, 0, 2] },
      out
    );
    assert.equal(res.ok, true);
    assert.deepEqual(res.usedHands, ['arm_R']);
    assert.equal(res.substitutions.length, 0);
    return out.byJoint.get(jawIdx).rx;
  });
  const minJaw = Math.min(...jawSamples);
  const maxJaw = Math.max(...jawSamples);
  assert.ok(maxJaw > 0.18 && maxJaw < 0.45, `speak jaw peak should be conversational, got ${maxJaw}`);
  assert.ok(maxJaw - minJaw > 0.12, `speak jaw should be intermittent with pauses, got min=${minJaw} max=${maxJaw}`);

  // Listener nods without opening jaw or lifting arms.
  const nodMid = createSink();
  const nodRes = sampleSocialPose(
    { key: 'nod', binding: biped, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: [0, 0, 2] },
    nodMid
  );
  assert.equal(nodRes.ok, true);
  assert.equal(nodMid.byJoint.has(jawIdx), false);
  assert.equal(nodMid.byJoint.has(armRUpper), false);
  assert.equal(nodMid.byJoint.has(armLUpper), false);
  assert.ok(nodMid.byJoint.get(headIdx).rx > 0.15, 'listener nod should pitch head downward');

  // Negotiator parley with MonsterParley.js real output: private tell text never unlocks glance.
  const parley = openParley(
    { actorId: 'bandit_chief', tier: 3, int: 14, cunning: 0.9, deceptionDC: 12, hpRatio: 0.8 },
    {
      simMs: 1000,
      firstContact: true,
      roll: () => 0.1,
      insight: 10,
      sceneEvidence: [{ kind: 'side_route' }],
    }
  );
  assert.ok(parley && parley.privateState.bluff === true);
  assert.ok(typeof parley.dialogue.tellZh === 'string' && parley.dialogue.tellZh.length > 0);

  // Without explicit isPublic/publicEvidence, parley_tell rejects even if bluff/tellZh are passed.
  const secretGlanceOut = createSink();
  const secretGlance = sampleSocialPose(
    {
      key: 'glance',
      binding: biped,
      basePose: null,
      phase: 'hold',
      u: 0.5,
      weight: 1,
      mask: null,
      targetLocal: [-1.8, 0, -0.5],
      context: {
        activity: 'parley_tell',
        bluff: parley.privateState.bluff,
        tellZh: parley.dialogue.tellZh,
      },
    },
    secretGlanceOut
  );
  assert.equal(secretGlance.ok, false);
  assert.equal(secretGlance.reason, 'target_not_public');
  assert.equal(secretGlance.fallback, 'parley');
  assert.equal(secretGlanceOut.calls.length, 0);

  // With explicit isPublic: true, negotiator glances toward the public side route (negative x -> negative yaw).
  const publicGlanceOut = createSink();
  const publicGlance = sampleSocialPose(
    {
      key: 'glance',
      binding: biped,
      basePose: null,
      phase: 'hold',
      u: 0.5,
      weight: 1,
      mask: null,
      targetLocal: [-1.8, 0, -0.5],
      context: { activity: 'parley_tell', isPublic: true },
    },
    publicGlanceOut
  );
  assert.equal(publicGlance.ok, true);
  assert.ok(publicGlanceOut.byJoint.get(headIdx).ry < -0.25);

  // Glance ramps faster than steady look during enter.
  const glanceEnter = createSink();
  const lookEnter = createSink();
  const gRes = sampleSocialPose(
    { key: 'glance', binding: biped, basePose: null, phase: 'enter', u: 0.4, weight: 1, mask: null, targetLocal: [1, 0, 2], context: { isPublic: true } },
    glanceEnter
  );
  const lRes = sampleSocialPose(
    { key: 'look', binding: biped, basePose: null, phase: 'enter', u: 0.4, weight: 1, mask: null, targetLocal: [1, 0, 2] },
    lookEnter
  );
  assert.ok(gRes.envelope > lRes.envelope + 0.15);

  // Non-parley glance still rejects explicit private/non-public flags.
  for (const ctx of [{ isPublic: false }, { public: false }, { private: true }, { publicEvidence: false }, { visibility: 'private' }]) {
    const out = createSink();
    const res = sampleSocialPose(
      { key: 'glance', binding: biped, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: [1, 0, 1], context: ctx },
      out
    );
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'target_not_public');
    assert.equal(res.fallback, 'scan');
    assert.equal(out.calls.length, 0);
  }
});

test('three-phase timing: monotonic enter/exit, C0 continuity, clean rest on exit(1), and done flag', () => {
  const biped = makeBipedBinding();
  for (const key of SOCIAL_PRIMITIVES) {
    const e0 = createSink();
    const re0 = sampleSocialPose(defaultInputFor(key, biped, 'enter', 0), e0);
    assert.equal(re0.ok, true);
    assert.equal(re0.envelope, 0);
    assert.equal(re0.writtenCount, 0);
    assert.equal(re0.done, false);

    const e1 = createSink();
    sampleSocialPose(defaultInputFor(key, biped, 'enter', 1), e1);
    const h0 = createSink();
    sampleSocialPose(defaultInputFor(key, biped, 'hold', 0), h0);
    assert.deepEqual(e1.vector(14), h0.vector(14), `${key} enter(1) must match hold(0)`);

    const h1 = createSink();
    sampleSocialPose(defaultInputFor(key, biped, 'hold', 1), h1);
    const x0 = createSink();
    sampleSocialPose(defaultInputFor(key, biped, 'exit', 0), x0);
    assert.deepEqual(h1.vector(14), x0.vector(14), `${key} hold(1) must match exit(0)`);

    const x1 = createSink();
    const rx1 = sampleSocialPose(defaultInputFor(key, biped, 'exit', 1), x1);
    assert.equal(rx1.ok, true);
    assert.equal(rx1.envelope, 0);
    assert.equal(rx1.writtenCount, 0);
    assert.equal(rx1.done, creatureVocabulary.get(key).mode === 'once');
  }

  for (const key of ['look', 'offer', 'parley', 'horn', 'scan']) {
    const enterNorms = [0, 0.25, 0.5, 0.75, 1].map((u) => {
      const s = createSink();
      sampleSocialPose(defaultInputFor(key, biped, 'enter', u), s);
      return s.norm();
    });
    for (let i = 1; i < enterNorms.length; i += 1) {
      assert.ok(enterNorms[i] > enterNorms[i - 1], `${key} enter norm should rise monotonically`);
    }
    const exitNorms = [0, 0.25, 0.5, 0.75, 1].map((u) => {
      const s = createSink();
      sampleSocialPose(defaultInputFor(key, biped, 'exit', u), s);
      return s.norm();
    });
    for (let i = 1; i < exitNorms.length; i += 1) {
      assert.ok(exitNorms[i] < exitNorms[i - 1], `${key} exit norm should decay monotonically`);
    }
  }

  // Scan sweeps both right (+) and left (-) across hold.
  const headIdx = idxOf(biped, 'head');
  const scan0 = createSink();
  const scan5 = createSink();
  sampleSocialPose(defaultInputFor('scan', biped, 'hold', 0), scan0);
  sampleSocialPose(defaultInputFor('scan', biped, 'hold', 0.5), scan5);
  assert.ok(scan0.byJoint.get(headIdx).ry > 0.15);
  assert.ok(scan5.byJoint.get(headIdx).ry < -0.15);

  // Sniff lowers head and pulses.
  const sniffPeak = createSink();
  const sniffPause = createSink();
  sampleSocialPose(defaultInputFor('sniff', biped, 'hold', 1 / 6), sniffPeak);
  sampleSocialPose(defaultInputFor('sniff', biped, 'hold', 1 / 3), sniffPause);
  assert.ok(sniffPeak.byJoint.get(headIdx).rx > 0.08);
  assert.ok(sniffPause.byJoint.get(headIdx).rx > sniffPeak.byJoint.get(headIdx).rx + 0.02);

  // Invalid phase/u/weight reject cleanly.
  for (const patch of [{ phase: 'idle' }, { phase: '' }, { u: -0.01 }, { u: 1.01 }, { u: NaN }, { weight: -0.1 }, { weight: 1.1 }, { weight: Infinity }]) {
    const out = createSink();
    const res = sampleSocialPose({ ...defaultInputFor('scan', biped), ...patch }, out);
    assert.equal(res.ok, false);
    assert.equal(out.calls.length, 0);
  }
});

test('hand occupancy, parley dual/single hand, horn evidence, broken chains, and bilateral duplicates', () => {
  const biped = makeBipedBinding();
  const armR = idxOf(biped, 'arm_R_upper');
  const armL = idxOf(biped, 'arm_L_upper');
  const jawIdx = idxOf(biped, 'jaw');

  // offer picks arm_R, switches to arm_L when R occupied, rejects when both occupied.
  const offR = createSink();
  const rOffR = sampleSocialPose(defaultInputFor('offer', biped), offR);
  assert.deepEqual(rOffR.usedHands, ['arm_R']);
  assert.equal(offR.byJoint.has(armL), false);

  const offL = createSink();
  const rOffL = sampleSocialPose(
    { ...defaultInputFor('offer', biped), context: { occupiedHands: { R: 'sword' } } },
    offL
  );
  assert.deepEqual(rOffL.usedHands, ['arm_L']);
  assert.equal(offL.byJoint.has(armR), false);

  const offNone = createSink();
  const rOffNone = sampleSocialPose(
    { ...defaultInputFor('offer', biped), context: { occupiedHands: ['L', 'R'] } },
    offNone
  );
  assert.equal(rOffNone.ok, false);
  assert.equal(rOffNone.reason, 'hand_occupied');
  assert.equal(rOffNone.fallback, 'nod');
  assert.equal(offNone.calls.length, 0);

  // parley raises both free hands, or only the free hand when the other holds a weapon.
  const parBoth = createSink();
  assert.deepEqual(sampleSocialPose(defaultInputFor('parley', biped), parBoth).usedHands, ['arm_R', 'arm_L']);
  const parOne = createSink();
  const rParOne = sampleSocialPose(
    { ...defaultInputFor('parley', biped), context: { occupiedHands: { R: 'axe' } } },
    parOne
  );
  assert.deepEqual(rParOne.usedHands, ['arm_L']);
  assert.equal(parOne.byJoint.has(armR), false);

  // Jawed speaker with both hands occupied still speaks using jaw + head only.
  const spkBusy = createSink();
  const rSpkBusy = sampleSocialPose(
    { ...defaultInputFor('speak', biped), context: { occupiedHands: { L: 'shield', R: 'sword' } } },
    spkBusy
  );
  assert.equal(rSpkBusy.ok, true);
  assert.deepEqual(rSpkBusy.usedHands, []);
  assert.equal(spkBusy.byJoint.has(jawIdx), true);
  assert.equal(spkBusy.byJoint.has(armR), false);
  assert.equal(spkBusy.byJoint.has(armL), false);

  // claim and yield differ sharply from offer and still work when both hands are occupied.
  const claimOut = createSink();
  const yieldOut = createSink();
  sampleSocialPose(defaultInputFor('claim', biped), claimOut);
  sampleSocialPose(defaultInputFor('yield', biped), yieldOut);
  assert.ok(offR.byJoint.get(armR).rx < -0.5, 'offer reaches forward');
  assert.ok(claimOut.byJoint.get(armR).rz < -0.1, 'claim sweeps inward');
  assert.ok(yieldOut.byJoint.get(armR).rx > 0.1, 'yield retracts hand back');

  const claimBusy = createSink();
  const yieldBusy = createSink();
  assert.equal(
    sampleSocialPose({ ...defaultInputFor('claim', biped), context: { occupiedHands: ['L', 'R'] } }, claimBusy).ok,
    true
  );
  assert.equal(
    sampleSocialPose({ ...defaultInputFor('yield', biped), context: { occupiedHands: ['L', 'R'] } }, yieldBusy).ok,
    true
  );
  assert.equal(claimBusy.byJoint.has(armR) || claimBusy.byJoint.has(armL), false);
  assert.equal(yieldBusy.byJoint.has(armR) || yieldBusy.byJoint.has(armL), false);

  // horn requires equipment + socket + public evidence + allowed hand.
  const noHorn = createSink();
  const rNoHorn = sampleSocialPose({ ...defaultInputFor('horn', biped), binding: biped }, noHorn);
  assert.equal(rNoHorn.ok, false);
  assert.equal(rNoHorn.reason, 'missing_equipment');
  assert.equal(rNoHorn.fallback, 'signal');
  assert.equal(noHorn.calls.length, 0);

  const fakeSock = createSink();
  const rFakeSock = sampleSocialPose(
    {
      ...defaultInputFor('horn', biped),
      binding: { ...biped, equipment: ['horn'], sockets: [{ socketId: 'horn', parentBoneId: 'phantom_bone' }] },
    },
    fakeSock
  );
  assert.equal(rFakeSock.ok, false);
  assert.equal(rFakeSock.reason, 'missing_socket');
  assert.equal(rFakeSock.fallback, 'signal');

  const hornNoEv = createSink();
  assert.equal(
    sampleSocialPose({ ...defaultInputFor('horn', biped), context: { publicEvidence: false } }, hornNoEv).reason,
    'missing_evidence'
  );

  // Hand holding 'horn' is preferred and allowed for horn, but still blocked for offer.
  const hornLeftHeld = createSink();
  const rHornLeft = sampleSocialPose(
    { ...defaultInputFor('horn', biped), context: { occupiedHands: { R: 'sword', L: 'horn' } } },
    hornLeftHeld
  );
  assert.equal(rHornLeft.ok, true);
  assert.deepEqual(rHornLeft.usedHands, ['arm_L']);
  assert.equal(hornLeftHeld.byJoint.has(armR), false);

  const offerWithHorn = createSink();
  assert.equal(
    sampleSocialPose({ ...defaultInputFor('offer', biped), context: { occupiedHands: { R: 'sword', L: 'horn' } } }, offerWithHorn).reason,
    'hand_occupied'
  );

  const hornBothBusy = createSink();
  const rHornBusy = sampleSocialPose(
    { ...defaultInputFor('horn', biped), context: { occupiedHands: { R: 'sword', L: 'shield' } } },
    hornBothBusy
  );
  assert.equal(rHornBusy.ok, false);
  assert.equal(rHornBusy.reason, 'hand_occupied');
  assert.equal(rHornBusy.fallback, 'scan');

  // Detached arm_R chain excludes arm_R and uses arm_L; without arm_L rejects broken_chain.
  const detachedJoints = biped.joints.map((j) => (j.name === 'arm_R_lower' ? { ...j, parentIndex: 2 } : j));
  const detachedOut = createSink();
  const rDetached = sampleSocialPose(defaultInputFor('offer', { ...biped, joints: detachedJoints }), detachedOut);
  assert.equal(rDetached.ok, true);
  assert.deepEqual(rDetached.usedHands, ['arm_L']);

  const detachedOnly = createSink();
  const rDetachedOnly = sampleSocialPose(
    defaultInputFor('offer', { ...biped, joints: detachedJoints, chains: { arm_L: [] } }),
    detachedOnly
  );
  assert.equal(rDetachedOnly.ok, false);
  assert.equal(rDetachedOnly.reason, 'broken_chain');

  // Duplicate bilateral arm bone rejected.
  const dupArmOut = createSink();
  const rDupArm = sampleSocialPose(
    defaultInputFor('offer', { ...biped, chains: { arm_L: [8, 9], arm_R: [8, 9] } }),
    dupArmOut
  );
  assert.equal(rDupArm.ok, false);
  assert.equal(rDupArm.reason, 'duplicate_bilateral_bone');
  assert.equal(dupArmOut.calls.length, 0);

  // Broken limbs.
  const brokenOut = createSink();
  const rBroken = sampleSocialPose(
    defaultInputFor('offer', { ...biped, brokenParts: ['arm_r', 'arm_l'] }),
    brokenOut
  );
  assert.equal(rBroken.ok, false);
  assert.equal(rBroken.reason, 'broken_limb');
});

test('jawless substitution uses free hand without jaw or roar, and rejects when hands unavailable', () => {
  const biped = makeBipedBinding();
  const jawIdx = idxOf(biped, 'jaw');
  const armR = idxOf(biped, 'arm_R_upper');

  const jawedOut = createSink();
  sampleSocialPose(defaultInputFor('speak', biped, 'hold', 0.25), jawedOut);

  const jawless = makeBipedBinding({ chains: { jaw: [] } });
  const jawlessOut = createSink();
  const rJawless = sampleSocialPose(defaultInputFor('speak', jawless, 'hold', 0.25), jawlessOut);
  assert.equal(rJawless.ok, true);
  assert.equal(rJawless.channels.includes('jaw'), false);
  assert.equal(rJawless.usedChains.includes('jaw'), false);
  assert.equal(jawlessOut.byJoint.has(jawIdx), false);
  assert.deepEqual(rJawless.substitutions, ['jaw->free_hand']);
  assert.ok(
    Math.abs(jawlessOut.byJoint.get(armR).rx) > Math.abs(jawedOut.byJoint.get(armR).rx),
    'jawless speaker should amplify hand gesture'
  );

  // Jawless with both hands occupied falls back to nod, never roar.
  const blockedOut = createSink();
  const rBlocked = sampleSocialPose(
    { ...defaultInputFor('speak', jawless), context: { occupiedHands: ['L', 'R'] } },
    blockedOut
  );
  assert.equal(rBlocked.ok, false);
  assert.equal(rBlocked.reason, 'hand_occupied');
  assert.equal(rBlocked.fallback, 'nod');
  assert.notEqual(rBlocked.fallback, 'roar');
  assert.equal(blockedOut.calls.length, 0);

  // Jawless and armless falls back to nod, never roar.
  const armlessJawless = makeBipedBinding({ chains: { jaw: [], arm_L: [], arm_R: [] } });
  const rNone = sampleSocialPose(defaultInputFor('speak', armlessJawless), createSink());
  assert.equal(rNone.ok, false);
  assert.equal(rNone.reason, 'missing_chain');
  assert.equal(rNone.fallback, 'nod');

  // Broken jaw also substitutes free hand.
  const brokenJawOut = createSink();
  const rBrokenJaw = sampleSocialPose(defaultInputFor('speak', { ...biped, brokenParts: ['jaw'] }), brokenJawOut);
  assert.equal(rBrokenJaw.ok, true);
  assert.equal(brokenJawOut.byJoint.has(jawIdx), false);
  assert.deepEqual(rBrokenJaw.substitutions, ['jaw->free_hand']);
});

test('missing bell or prop rejects check without striking, and preview gauge is rejected by default', () => {
  const biped = makeBipedBinding();
  const armRLower = idxOf(biped, 'arm_R_lower');

  // maintain_bell without bell evidence.
  const noBell = createSink();
  const rNoBell = sampleSocialPose(
    {
      key: 'check',
      binding: biped,
      basePose: null,
      phase: 'hold',
      u: 0.25,
      weight: 1,
      mask: null,
      targetLocal: [0.2, 0.3, 0.7],
      context: { activity: 'maintain_bell' },
    },
    noBell
  );
  assert.equal(rNoBell.ok, false);
  assert.equal(rNoBell.reason, 'missing_bell');
  assert.equal(rNoBell.fallback, 'look');
  assert.equal(noBell.calls.length, 0);

  // maintain_bell with unverified bell surface or plain non-bell surface.
  for (const surface of [
    { at: [0.2, 0.3, 0.7], normal: [0, 0, -1] },
    { at: [0.2, 0.3, 0.7], normal: [0, 0, -1], kind: 'bell', verified: false },
  ]) {
    const out = createSink();
    const res = sampleSocialPose(
      { key: 'check', binding: biped, basePose: null, phase: 'hold', u: 0.25, weight: 1, mask: null, surface, context: { activity: 'maintain_bell' } },
      out
    );
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'missing_bell');
    assert.equal(out.calls.length, 0);
  }

  // Explicit hasBell: false overrides socket.
  const deniedBell = createSink();
  const rDenied = sampleSocialPose(
    {
      key: 'check',
      binding: { ...biped, sockets: [...biped.sockets, 'bell'] },
      basePose: null,
      phase: 'hold',
      u: 0.25,
      weight: 1,
      mask: null,
      targetLocal: [0.2, 0.3, 0.7],
      context: { prop: 'bell', hasBell: false },
    },
    deniedBell
  );
  assert.equal(rDenied.ok, false);
  assert.equal(rDenied.reason, 'missing_bell');

  // Verified bell surface allows tapping pulse.
  const tap0 = createSink();
  const tap1 = createSink();
  sampleSocialPose(defaultInputFor('check', biped, 'hold', 0), tap0);
  const rTap1 = sampleSocialPose(defaultInputFor('check', biped, 'hold', 0.125), tap1);
  assert.equal(rTap1.ok, true);
  assert.ok(Math.abs(tap1.byJoint.get(armRLower).rx - tap0.byJoint.get(armRLower).rx) > 0.15);

  // Bell socket + targetLocal also works.
  const sockBell = sampleSocialPose(
    {
      key: 'check',
      binding: { ...biped, sockets: [...biped.sockets, 'bell'] },
      basePose: null,
      phase: 'hold',
      u: 0.125,
      weight: 1,
      mask: null,
      targetLocal: [0.2, 0.3, 0.7],
      context: { activity: 'maintain_bell' },
    },
    createSink()
  );
  assert.equal(sockBell.ok, true);

  // Generic requiresProp and reachability and preferredHand.
  assert.equal(
    sampleSocialPose(
      { key: 'check', binding: biped, basePose: null, phase: 'hold', u: 0.2, weight: 1, mask: null, targetLocal: [0, 0, 0.6], context: { requiresProp: 'rack' } },
      createSink()
    ).reason,
    'missing_prop'
  );
  assert.equal(
    sampleSocialPose(
      { key: 'check', binding: biped, basePose: null, phase: 'hold', u: 0.2, weight: 1, mask: null, targetLocal: [0, 0, 4.0], context: { maxReachM: 1.2 } },
      createSink()
    ).reason,
    'target_unreachable'
  );
  assert.equal(
    sampleSocialPose(
      {
        key: 'check',
        binding: biped,
        basePose: null,
        phase: 'hold',
        u: 0.2,
        weight: 1,
        mask: null,
        targetLocal: [0, 0, 0.6],
        context: { occupiedHands: ['R'], preferredHand: 'R', allowOffhand: false },
      },
      createSink()
    ).reason,
    'hand_occupied'
  );

  // Preview gauge rejected unless allowPreviewGauge: true.
  const gaugeOut = createSink();
  const rGauge = sampleSocialPose(
    {
      key: 'check',
      binding: biped,
      basePose: null,
      phase: 'hold',
      u: 0.2,
      weight: 1,
      mask: null,
      surface: { at: [0, 0.5, 0.6], previewGauge: true },
    },
    gaugeOut
  );
  assert.equal(rGauge.ok, false);
  assert.equal(rGauge.reason, 'preview_only_surface');
  assert.equal(gaugeOut.calls.length, 0);

  const gaugeOk = sampleSocialPose(
    {
      key: 'check',
      binding: biped,
      basePose: null,
      phase: 'hold',
      u: 0.2,
      weight: 1,
      mask: null,
      surface: { at: [0, 0.5, 0.6], previewGauge: true },
      context: { allowPreviewGauge: true },
    },
    createSink()
  );
  assert.equal(gaugeOk.ok, true);
  assert.equal(gaugeOk.previewOnly, true);
});

test('no target means no pointing, visibility is enforced, and sourceLost falls back to scan', () => {
  const biped = makeBipedBinding();
  const armR = idxOf(biped, 'arm_R_upper');
  const headIdx = idxOf(biped, 'head');
  const torsoIdx = idxOf(biped, 'torso');

  // look rejects missing / zero / hidden target.
  for (const patch of [{ targetLocal: null }, { targetLocal: [0, 0, 0] }, { targetLocal: [1, 0, 1], context: { targetLost: true } }]) {
    const out = createSink();
    const res = sampleSocialPose({ key: 'look', binding: biped, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, ...patch }, out);
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'missing_target');
    assert.equal(res.fallback, 'scan');
    assert.equal(out.calls.length, 0);
  }
  const hiddenLook = sampleSocialPose(
    { key: 'look', binding: biped, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: [1, 0, 1], context: { targetVisible: false } },
    createSink()
  );
  assert.equal(hiddenLook.reason, 'target_not_visible');
  assert.equal(hiddenLook.fallback, 'scan');

  // listen / sniff reject lost source and fall back to scan.
  for (const key of ['listen', 'sniff']) {
    const out = createSink();
    const res = sampleSocialPose(
      { key, binding: biped, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, context: { sourceLost: true } },
      out
    );
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'missing_source');
    assert.equal(res.fallback, 'scan');
    assert.equal(out.calls.length, 0);
  }

  // signal requiring a point target rejects when target is missing.
  for (const ctx of [{ activity: 'dispatch' }, { intent: 'point' }, { point: true }, { requireTarget: true }, { targetLost: true }]) {
    const out = createSink();
    const res = sampleSocialPose({ key: 'signal', binding: biped, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, context: ctx }, out);
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'missing_target');
    assert.equal(res.fallback, 'scan');
    assert.equal(out.calls.length, 0);
  }

  // signal with hidden target rejects target_not_visible.
  assert.equal(
    sampleSocialPose(
      { key: 'signal', binding: biped, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: [2, 0, 1], context: { targetVisible: false } },
      createSink()
    ).reason,
    'target_not_visible'
  );

  // signal without target does a pure vertical rally raise (pointing: false, zero yaw).
  const rallyOut = createSink();
  const rRally = sampleSocialPose(
    { key: 'signal', binding: biped, basePose: null, phase: 'hold', u: 0.25, weight: 1, mask: null },
    rallyOut
  );
  assert.equal(rRally.ok, true);
  assert.equal(rRally.pointing, false);
  assert.equal(rallyOut.byJoint.get(armR).ry, 0);
  assert.equal(rallyOut.byJoint.get(headIdx).ry, 0);
  assert.equal(rallyOut.byJoint.get(torsoIdx).ry, 0);

  // signal with visible targets points right vs left distinctly.
  const ptRight = createSink();
  const ptLeft = createSink();
  const rRight = sampleSocialPose(
    { key: 'signal', binding: biped, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: [3, 0.2, 2] },
    ptRight
  );
  const rLeft = sampleSocialPose(
    { key: 'signal', binding: biped, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: [-3, 0.2, 2] },
    ptLeft
  );
  assert.equal(rRight.pointing, true);
  assert.equal(rLeft.pointing, true);
  assert.ok(ptRight.byJoint.get(headIdx).ry > 0.2);
  assert.ok(ptLeft.byJoint.get(headIdx).ry < -0.2);
  assert.ok(ptRight.byJoint.get(armR).rz > ptLeft.byJoint.get(armR).rz + 0.5);

  // Missing target rejects on all target-gated social primitives.
  for (const key of ['offer', 'claim', 'nod', 'speak', 'parley', 'check', 'glance']) {
    const out = createSink();
    const res = sampleSocialPose({ key, binding: biped, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null }, out);
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'missing_target');
    assert.equal(out.calls.length, 0);
  }

  // eyeHeight adjusts pitch sign relative to actor-origin targetLocal.
  const lowTargetNoEye = createSink();
  const lowTargetWithEye = createSink();
  sampleSocialPose(
    { key: 'look', binding: biped, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: new Float32Array([0, 0.2, 1.0]) },
    lowTargetNoEye
  );
  sampleSocialPose(
    { key: 'look', binding: { ...biped, eyeHeight: 1.4 }, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: { x: 0, y: 0.2, z: 1.0 } },
    lowTargetWithEye
  );
  assert.ok(lowTargetNoEye.byJoint.get(headIdx).rx < 0, 'above zero looks up');
  assert.ok(lowTargetWithEye.byJoint.get(headIdx).rx > 0.15, 'below eyeHeight looks down');

  // Armless creature with appendages can signal via appendages.
  const ant = {
    archetype: 'crustacean_arachnid',
    joints: [
      { name: 'torso', parentIndex: -1 },
      { name: 'head', parentIndex: 0 },
      { name: 'antenna_L', parentIndex: 1, side: -1 },
      { name: 'antenna_R', parentIndex: 1, side: 1 },
    ],
  };
  const antOut = createSink();
  const rAnt = sampleSocialPose({ key: 'signal', binding: ant, basePose: null, phase: 'hold', u: 0.25, weight: 1, mask: null }, antOut);
  assert.equal(rAnt.ok, true);
  assert.ok(rAnt.usedChains.includes('appendages'));
  assert.equal(rAnt.pointing, false);
});

test('independent ears, oriented torso, wagon rejection, and unregistered implementation gate', () => {
  const deer = makeQuadrupedBinding();
  const earL = idxOf(deer, 'ear_L');
  const earR = idxOf(deer, 'ear_R');

  const listenEars = createSink();
  const rEars = sampleSocialPose(
    { key: 'listen', binding: deer, basePose: null, phase: 'enter', u: 0.5, weight: 1, mask: null, targetLocal: [2, 0, 1] },
    listenEars
  );
  assert.equal(rEars.ok, true);
  assert.ok(rEars.usedChains.includes('ears'));
  assert.ok(rEars.channels.includes('ears'));
  assert.ok(Math.abs(listenEars.byJoint.get(earR).rz) > Math.abs(listenEars.byJoint.get(earL).rz), 'near ear leads');

  // No ears when independentEars: false or duplicate ear bone or single ear.
  for (const patch of [
    { independentEars: false },
    { chains: { ear_L: [earL], ear_R: [earL] } },
    { chains: { ear_L: [earL], ear_R: [] } },
  ]) {
    const out = createSink();
    const res = sampleSocialPose(
      { key: 'listen', binding: { ...deer, ...patch }, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: [1, 0, 1] },
      out
    );
    assert.equal(res.ok, true);
    assert.equal(res.channels.includes('ears'), false);
    assert.equal(out.byJoint.has(earL), false);
    assert.equal(out.byJoint.has(earR), false);
  }

  // Oriented torso / core for headless floating creature.
  const orb = {
    archetype: 'floating_ethereal',
    joints: [{ name: 'core_0', parentIndex: -1 }],
  };
  assert.equal(
    sampleSocialPose({ key: 'look', binding: orb, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: [1, 0, 1] }, createSink()).reason,
    'missing_chain'
  );
  const orbOut = createSink();
  const rOrb = sampleSocialPose(
    { key: 'look', binding: { ...orb, orientedTorso: true }, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null, targetLocal: [1, 0, 1] },
    orbOut
  );
  assert.equal(rOrb.ok, true);
  assert.ok(rOrb.usedChains.includes('oriented_torso'));
  assert.ok(orbOut.byJoint.get(0).ry > 0.1);

  // Wagon and unregistered implementation are rejected.
  assert.equal(
    sampleSocialPose({ key: 'scan', binding: { ...makeBipedBinding(), archetype: 'wagon' }, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null }, createSink()).reason,
    'incompatible_archetype'
  );
  assert.equal(
    sampleSocialPose({ key: 'scan', binding: makeBipedBinding({ implementations: [] }), basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null }, createSink()).reason,
    'unregistered_implementation'
  );
});

test('locomotion lower-body isolation, environment check, and mask modes', () => {
  const biped = makeBipedBinding({
    chains: {
      torso: [1, 2, 10], // Hostile attempt to sneak pelvis (1) and leg_L_upper (10) into torso.
    },
  });
  const forbidden = new Set([0, 1, 10, 11, 12, 13]);
  const walkRotations = new Float32Array(14 * 3);
  walkRotations[10 * 3] = 0.4;
  walkRotations[12 * 3] = -0.4;

  for (const key of SOCIAL_PRIMITIVES) {
    const out = createSink();
    const res = sampleSocialPose(
      {
        ...defaultInputFor(key, biped.chains ? biped : makeBipedBinding()),
        binding: key === 'horn' ? { ...biped, equipment: ['horn'] } : biped,
        basePose: { clip: 'walk', rotations: walkRotations },
      },
      out
    );
    assert.equal(res.ok, true, `${key} failed during walk: ${res.reason}`);
    assert.equal(res.baseClip, 'walk');
    for (const c of out.calls) {
      assert.equal(forbidden.has(c.jointIndex), false, `${key} wrote to lower-body joint ${c.jointIndex}`);
    }
  }

  // Non-aquatic walk baseClip rejected in water, allowed for aquatic.
  const deer = makeQuadrupedBinding();
  assert.equal(
    sampleSocialPose(
      { key: 'sniff', binding: deer, basePose: { clip: 'walk' }, phase: 'hold', u: 0.5, weight: 1, mask: null, context: { environment: 'water' } },
      createSink()
    ).reason,
    'incompatible_environment'
  );
  assert.equal(
    sampleSocialPose(
      { key: 'sniff', binding: { ...deer, archetype: 'aquatic' }, basePose: { clip: 'walk' }, phase: 'hold', u: 0.5, weight: 1, mask: null, context: { environment: 'water' } },
      createSink()
    ).ok,
    true
  );

  // Mask modes: denylist swaps offer hand, allowlist mutes other channels, typed array scales weight, empty rejects.
  const cleanBiped = makeBipedBinding();
  const swapOut = createSink();
  const rSwap = sampleSocialPose({ ...defaultInputFor('offer', cleanBiped), mask: { arm_R: 0 } }, swapOut);
  assert.equal(rSwap.ok, true);
  assert.deepEqual(rSwap.usedHands, ['arm_L']);

  const maskedOffer = sampleSocialPose({ ...defaultInputFor('offer', cleanBiped), mask: { head: 1 } }, createSink());
  assert.equal(maskedOffer.ok, false);
  assert.equal(maskedOffer.reason, 'masked_out');
  assert.equal(maskedOffer.fallback, 'nod');

  const emptyMask = sampleSocialPose({ ...defaultInputFor('look', cleanBiped), mask: [] }, createSink());
  assert.equal(emptyMask.ok, false);
  assert.equal(emptyMask.reason, 'masked_out');

  const typedMask = new Float32Array(14);
  typedMask[idxOf(cleanBiped, 'head')] = 0.5;
  const typedOut = createSink();
  const rTyped = sampleSocialPose(
    { ...defaultInputFor('look', cleanBiped), weight: 0.8, mask: typedMask },
    typedOut
  );
  assert.equal(rTyped.ok, true);
  assert.equal(typedOut.calls.length, 1);
  assert.ok(Math.abs(typedOut.calls[0].weight - 0.4) < 1e-6);

  const zeroWeight = createSink();
  const rZero = sampleSocialPose({ ...defaultInputFor('look', cleanBiped), weight: 0 }, zeroWeight);
  assert.equal(rZero.ok, true);
  assert.equal(rZero.writtenCount, 0);
  assert.equal(zeroWeight.calls.length, 0);

  // speak masked down to head only rejects masked_out with fallback nod.
  const maskedSpeak = sampleSocialPose({ ...defaultInputFor('speak', cleanBiped), mask: { head: 1 } }, createSink());
  assert.equal(maskedSpeak.ok, false);
  assert.equal(maskedSpeak.reason, 'masked_out');
  assert.equal(maskedSpeak.fallback, 'nod');

  const structOut = createSink();
  const rStruct = sampleSocialPose(
    { ...defaultInputFor('look', cleanBiped), mask: { allow: ['head', 'neck'], deny: ['neck'] } },
    structOut
  );
  assert.equal(rStruct.ok, true);
  assert.deepEqual(rStruct.usedJoints, [idxOf(cleanBiped, 'head')]);
});

test('same-frame idempotency, zero mutation, atomic rejection, clamping, and real rig handle compatibility', () => {
  const binding = makeBipedBinding();
  const frozenInput = deepFreeze({
    key: 'speak',
    binding,
    basePose: Array.from({ length: 14 }, () => [0, 0, 0]),
    phase: 'hold',
    u: 0.42,
    weight: 0.75,
    mask: { head: 1, neck: 0.5, jaw: 1, arm_R: 1 },
    targetLocal: [0.5, 0.2, 1.5],
    timeline: { ...VALID_TIMELINE },
    context: { isPublic: true },
  });

  const out1 = createSink();
  const out2 = createSink();
  const r1 = sampleSocialPose(frozenInput, out1);
  const r2 = sampleSocialPose(frozenInput, out2);
  assert.equal(r1.ok, true);
  assert.deepEqual(r1, r2);
  assert.deepEqual(out1.calls, out2.calls);

  // Non-frozen binding changes take effect immediately (no stale cache).
  const mutableBinding = makeBipedBinding({ occupiedHands: [] });
  assert.deepEqual(sampleSocialPose(defaultInputFor('offer', mutableBinding), createSink()).usedHands, ['arm_R']);
  mutableBinding.occupiedHands.push('R');
  assert.deepEqual(sampleSocialPose(defaultInputFor('offer', mutableBinding), createSink()).usedHands, ['arm_L']);

  // Atomic rejection: NaN in basePose on arm_R_lower produces ZERO out.add calls (not even head).
  const badBase = Array.from({ length: 14 }, () => [0, 0, 0]);
  badBase[idxOf(binding, 'arm_R_lower')] = [NaN, 0, 0];
  const badBaseOut = createSink();
  const rBadBase = sampleSocialPose({ ...defaultInputFor('offer', binding), basePose: badBase }, badBaseOut);
  assert.equal(rBadBase.ok, false);
  assert.equal(rBadBase.reason, 'invalid_base_pose');
  assert.equal(badBaseOut.calls.length, 0);

  // Throwing out.add does not poison subsequent call's staging buffer.
  assert.throws(() => {
    sampleSocialPose(defaultInputFor('offer', binding), {
      add() {
        throw new Error('sink_boom');
      },
    });
  }, /sink_boom/);
  const afterThrow = createSink();
  const rAfter = sampleSocialPose(defaultInputFor('look', binding), afterThrow);
  assert.equal(rAfter.ok, true);
  assert.equal(afterThrow.byJoint.has(idxOf(binding, 'arm_R_upper')), false);

  // Extreme target + near-limit basePose stays strictly within joint limits & bend cone.
  const tightBase = Array.from({ length: 14 }, () => [0, 0, 0]);
  tightBase[idxOf(binding, 'head')] = [0.30, 0.30, 0.20];
  const clampOut = createSink();
  const rClamp = sampleSocialPose(
    { ...defaultInputFor('look', binding), basePose: tightBase, targetLocal: [100, -100, -100] },
    clampOut
  );
  assert.equal(rClamp.ok, true);
  assertWithinLimits(clampOut, binding, tightBase);

  // Already-over-limit basePose is not pushed further outside socket limits.
  const overBase = Array.from({ length: 14 }, () => [0, 0, 0]);
  overBase[idxOf(binding, 'head')] = [0.60, 0.60, 0.40];
  const overOut = createSink();
  const rOver = sampleSocialPose(
    { ...defaultInputFor('look', binding), basePose: overBase, targetLocal: [10, -10, 1] },
    overOut
  );
  assert.equal(rOver.ok, true);
  const headOver = overOut.byJoint.get(idxOf(binding, 'head'));
  assert.ok(headOver.rx <= 0 && headOver.ry <= 0 && headOver.rz <= 0);

  // Indexed binding without joints array, and object-map joints with jointIndex, and wheel bone safety.
  const bareIndexedOut = createSink();
  const rBare = sampleSocialPose(
    {
      key: 'speak',
      binding: { chains: { head: [2], jaw: [3] }, jointCount: 4 },
      basePose: null,
      phase: 'hold',
      u: 0.2,
      weight: 1,
      mask: null,
      targetLocal: [0, 0, 1],
    },
    bareIndexedOut
  );
  assert.equal(rBare.ok, true);
  assert.deepEqual(rBare.usedJoints, [2, 3]);

  const mapBindingOut = createSink();
  const rMap = sampleSocialPose(
    {
      key: 'scan',
      binding: {
        joints: {
          head: { parentId: null },
          wheel_aux: { parentId: null, limits: { rx: [-Infinity, Infinity], ry: [0, 0], rz: [0, 0] } },
        },
        jointIndex: { head: 0, wheel_aux: 1 },
      },
      basePose: null,
      phase: 'hold',
      u: 0.1,
      weight: 1,
      mask: null,
    },
    mapBindingOut
  );
  assert.equal(rMap.ok, true);
  assert.deepEqual(rMap.usedJoints, [0]);

  // Real VoxelV3RigKernel handle works directly without mutating rig rotations or root position.
  const cube = (g, ax, ay, az) => g.box(ax, ay, az, ax, ay, az, 0x8b6239);
  const builder = rig('test_social_biped', 0.02, 'biped', {
    motionProfile: { archetype: 'biped' },
    availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'hit_flinch', 'stagger', 'sleep', 'death'],
  });
  builder.bone('root', null, [0, 0, 0]);
  builder.bone('pelvis', 'root', [0, 8, 0], [3, 2, 2], [1, 1, 1], cube);
  builder.bone('torso', 'pelvis', [0, 11, 0], [3, 4, 2], [1, 0, 1], cube);
  builder.bone('neck_0', 'torso', [0, 15, 0], [2, 2, 2], [1, 0, 1], cube);
  builder.bone('head', 'neck_0', [0, 17, 0], [3, 3, 3], [1, 0, 1], cube);
  builder.bone('jaw', 'head', [0, 17, 1], [2, 1, 2], [1, 0, 1], cube);
  builder.bone('arm_R_upper', 'torso', [3, 14, 0], [1, 3, 1], [0, 2, 0], cube);
  builder.bone('arm_R_lower', 'arm_R_upper', [3, 11, 0], [1, 3, 1], [0, 2, 0], cube);
  builder.bone('leg_L_upper', 'pelvis', [-1, 7, 0], [1, 4, 1], [0, 3, 0], cube);
  builder.bone('leg_L_lower', 'leg_L_upper', [-1, 3, 0], [1, 3, 1], [0, 2, 0], cube);
  const handle = builder.complete();
  const rootPosBefore = { ...handle.joints.root.position };
  const rigNodes = Object.values(handle.joints);
  const rigBinding = { archetype: handle.archetype, joints: rigNodes, sockets: ['hand_r'] };
  const rigOut = createSink();
  const rRig = sampleSocialPose(
    { key: 'speak', binding: rigBinding, basePose: null, phase: 'hold', u: 0.25, weight: 1, mask: null, targetLocal: [0.4, 0, 1.5] },
    rigOut
  );
  assert.equal(rRig.ok, true);
  assertWithinLimits(rigOut, rigBinding);
  assert.deepEqual(handle.joints.root.position, rootPosBefore);
  for (const n of rigNodes) {
    assert.deepEqual(n.rotation, { x: 0, y: 0, z: 0 });
  }
  handle.dispose();

  // Structural invalid inputs, accessors, thenables, and dangerous payloads reject cleanly.
  assert.equal(sampleSocialPose(null, createSink()).reason, 'invalid_input');
  assert.equal(sampleSocialPose(defaultInputFor('scan', binding), null).reason, 'invalid_output');
  assert.equal(sampleSocialPose({ ...defaultInputFor('scan', binding), extra: 1 }, createSink()).reason, 'invalid_input');
  assert.equal(sampleSocialPose({ ...defaultInputFor('scan', binding), then() {} }, createSink()).reason, 'invalid_input');
  const withGetter = { ...defaultInputFor('scan', binding) };
  Object.defineProperty(withGetter, 'weight', { enumerable: true, get: () => 1 });
  assert.equal(sampleSocialPose(withGetter, createSink()).reason, 'invalid_input');
  const withProto = JSON.parse('{"key":"scan","__proto__":{"polluted":1}}');
  assert.equal(sampleSocialPose(withProto, createSink()).reason, 'dangerous_key');
  assert.equal(sampleSocialPose({ ...defaultInputFor('scan', binding), targetLocal: [1, NaN, 0] }, createSink()).reason, 'invalid_target');
  assert.equal(sampleSocialPose({ ...defaultInputFor('scan', binding), surface: { at: [1, 2] } }, createSink()).reason, 'invalid_surface');
  assert.equal(sampleSocialPose({ ...defaultInputFor('scan', binding), timeline: { startMs: 2, activeAtMs: 1, recoverAtMs: 2, endMs: 3, elapsedMs: 0 } }, createSink()).reason, 'invalid_timeline');
  assert.equal(sampleSocialPose({ ...defaultInputFor('scan', binding), mask: { head: 2 } }, createSink()).reason, 'invalid_mask');
  assert.equal(sampleSocialPose({ ...defaultInputFor('scan', binding), basePose: 123 }, createSink()).reason, 'invalid_base_pose');
  assert.equal(sampleSocialPose({ ...defaultInputFor('scan', binding), context: 'bad' }, createSink()).reason, 'invalid_context');
  assert.equal(sampleSocialPose({ ...defaultInputFor('scan', binding), binding: { joints: { head: { parentId: null } } } }, createSink()).reason, 'invalid_binding');
});
