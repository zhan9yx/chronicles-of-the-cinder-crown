import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { rig } from '../src/core/VoxelV3RigKernel.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { familyLook } from '../src/ai/ecology/FamilyProfile.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { SpecialMaterialChannels } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { actionKey, actionNames, actionsFor } from '../src/core/creature_motion/CreatureActions.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { CreatureMotionDriver } from '../src/core/creature_motion/CreatureMotionDriver.js';
import { FamilyVisuals } from '../src/core/creature_motion/FamilyVisuals.js';
import { FamilyRuntime } from '../src/app/FamilyRuntime.js';
import { createPlayableAvatar } from '../src/avatar/PlayableAvatarRig.js';
import { WearableMounts } from '../src/avatar/WearableMounts.js';
import { buildWearablePreview } from '../src/avatar/WearablePreview.js';
import { subjectKey } from '../src/domain/world/WorldContext.js';

const cube = (g, ax, ay, az) => {
  const x0 = Math.max(0, Math.min(g.dimX - 1, ax));
  const y0 = Math.max(0, Math.min(g.dimY - 1, ay));
  const z0 = Math.max(0, Math.min(g.dimZ - 1, az));
  g.box(x0, y0, z0, x0, y0, z0, 0x8b6239);
};

function buildTinyDeerRig(id, { vs = 0.02, withEars = true, motionProfile, availableActions } = {}) {
  const r = rig(id, vs, 'quadruped', { motionProfile, availableActions });
  r.bone('root', null, [0, 0, 0]);
  r.bone('torso', 'root', [0, 10, 0], [3, 3, 4], [1, 1, 2], cube);
  r.bone('neck_0', 'torso', [0, 14, 4], [2, 3, 2], [1, 0, 1], cube);
  r.bone('head', 'neck_0', [0, 18, 6], [3, 3, 3], [1, 1, 1], cube);
  if (withEars) {
    r.bone('ear_L', 'head', [-2, 20, 5], [1, 2, 1], [0, 0, 0], cube);
    r.bone('ear_R', 'head', [2, 20, 5], [1, 2, 1], [0, 0, 0], cube);
  }
  for (const [side, sx] of [['L', -2], ['R', 2]]) {
    for (const [end, sz] of [['F', 3], ['B', -3]]) {
      const upper = `leg_${end}${side}_upper`;
      const lower = `leg_${end}${side}_lower`;
      r.bone(upper, 'torso', [sx, 8, sz], [1, 4, 1], [0, 3, 0], cube);
      r.bone(lower, upper, [sx, 4, sz], [1, 4, 1], [0, 3, 0], cube);
    }
  }
  return r.complete();
}

function buildTinyBipedRig(id, { withLeftArm = true, detachRightLower = false } = {}) {
  const r = rig(id, 0.02, 'biped', {
    motionProfile: { archetype: 'biped' },
    availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'hit_flinch', 'stagger', 'sleep', 'death'],
  });
  r.bone('root', null, [0, 0, 0]);
  r.bone('pelvis', 'root', [0, 8, 0], [3, 2, 2], [1, 1, 1], cube);
  r.bone('torso', 'pelvis', [0, 11, 0], [3, 4, 2], [1, 0, 1], cube);
  r.bone('head', 'torso', [0, 16, 0], [2, 2, 2], [1, 0, 1], cube);
  r.bone('arm_R_upper', 'torso', [3, 14, 0], [1, 3, 1], [0, 2, 0], cube);
  r.bone('arm_R_lower', detachRightLower ? 'torso' : 'arm_R_upper', [3, 11, 0], [1, 3, 1], [0, 2, 0], cube);
  if (withLeftArm) {
    r.bone('arm_L_upper', 'torso', [-3, 14, 0], [1, 3, 1], [0, 2, 0], cube);
    r.bone('arm_L_lower', 'arm_L_upper', [-3, 11, 0], [1, 3, 1], [0, 2, 0], cube);
  }
  r.bone('leg_L_upper', 'pelvis', [-1, 7, 0], [1, 4, 1], [0, 3, 0], cube);
  r.bone('leg_L_lower', 'leg_L_upper', [-1, 3, 0], [1, 3, 1], [0, 2, 0], cube);
  r.bone('leg_R_upper', 'pelvis', [1, 7, 0], [1, 4, 1], [0, 3, 0], cube);
  r.bone('leg_R_lower', 'leg_R_upper', [1, 3, 0], [1, 3, 1], [0, 2, 0], cube);
  return r.complete();
}

function makeCrownBuffer() {
  return {
    positions: new Float32Array([
      -0.08, 0.02, -0.06,
      0.08, 0.02, -0.06,
      0.0, 0.12, 0.08,
    ]),
    colors: new Float32Array([
      0.7, 0.6, 0.3,
      0.7, 0.6, 0.3,
      0.9, 0.8, 0.4,
    ]),
    materialKey: 'metallic_forged',
  };
}

function makeCrownDescriptor(overrides = {}) {
  return {
    rigSchema: 'voxel_v3_wearable',
    itemId: 'iron_circlet',
    lodLevel: 0,
    garmentMeta: {
      id: 'iron_circlet',
      slot: 'headwear_hat',
      layer: 2,
      bodyMask: [],
      preserveMask: ['HEAD', 'NECK', 'HAND_L', 'HAND_R'],
      requiredBones: ['head'],
    },
    wearableParts: {
      'head.crown': [makeCrownBuffer()],
    },
    ...overrides,
  };
}

function findMorphHashForForm(spec, targetForm, actorId = 'actor/1', biomeId = spec.biomes[0], tier = 0) {
  for (let i = 0; i < 64; i += 1) {
    const morphHash = i.toString(16).padStart(8, '0');
    const look = familyLook(spec, appearance(actorId, spec.speciesId, biomeId, tier, morphHash, []));
    if (look.form === targetForm) return morphHash;
  }
  throw new Error('Could not find morphHash for form ' + targetForm);
}

test('compileBodyBindings validates pure data strictly, preserves 31 actions, and ignores ID regex', () => {
  assert.equal(Object.keys(actionNames).length, 31);
  assert.equal(Object.keys(actionNames).filter((k) => k.startsWith('attack_')).length, 10);
  assert.equal(actionKey('bite'), 'attack_bite');
  assert.throws(() => actionsFor('quadruped', [], ['not_a_real_action']), RangeError);

  assert.throws(() => compileBodyBindings('bad'), /plain array/);
  assert.throws(() => compileBodyBindings([null]), /plain object/);
  assert.throws(() => compileBodyBindings([{ id: ' ' }]), /id/);
  assert.throws(() => compileBodyBindings([{ id: 'dup' }, { id: 'dup' }]), /dup.*id.*duplicate/);
  assert.throws(() => compileBodyBindings([{ id: 'bad_field', extra: 1 }]), /bad_field.*extra/);
  const withGetter = { id: 'getter_def' };
  Object.defineProperty(withGetter, 'priority', { enumerable: true, get: () => 1 });
  assert.throws(() => compileBodyBindings([withGetter]), /getter_def.*priority.*accessor/);
  const withProto = JSON.parse('{"id":"proto_def","__proto__":{"polluted":true}}');
  assert.throws(() => compileBodyBindings([withProto]), /proto_def.*__proto__.*forbidden/);
  assert.throws(
    () => compileBodyBindings([{ id: 'bad_base', actions: [{ id: 'x', baseClip: 'fly_moon' }] }]),
    /bad_base.*baseClip/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'shadow', actions: [{ id: 'walk', baseClip: 'walk' }] }]),
    /shadow.*walk/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'shadow_alias', actions: [{ id: 'bite', baseClip: 'attack' }] }]),
    /shadow_alias.*bite/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'bad_var', actions: [{ id: 'x', baseClip: 'idle', variant: 'spin' }] }]),
    /bad_var.*variant/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'bad_hear', actions: [{ id: 'x', baseClip: 'idle', hearing: 'deer' }] }]),
    /bad_hear.*hearing/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'bad_shield', actions: [{ id: 'x', baseClip: 'attack', shield: true }] }]),
    /bad_shield.*shield/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'bad_speed', actions: [{ id: 'x', baseClip: 'walk', speedScale: NaN }] }]),
    /bad_speed.*speedScale/
  );
  assert.throws(
    () => compileBodyBindings([{ id: 'bad_time', actions: [{ id: 'x', baseClip: 'attack', timing: { windup: 0 } }] }]),
    /bad_time.*timing\.windup/
  );
  assert.throws(
    () =>
      compileBodyBindings([
        { id: 'c1', familyId: 'deer', actions: [{ id: 'peek', baseClip: 'idle', speedScale: 1 }] },
        { id: 'c2', familyId: 'deer', actions: [{ id: 'peek', baseClip: 'idle', speedScale: 2 }] },
      ]),
    /c2.*peek.*conflicts/
  );
  assert.throws(
    () =>
      compileBodyBindings([
        { id: 'bad_sock', sockets: [{ socketId: 'h', parentBoneId: 'head', localMatrix: [1, 0] }] },
      ]),
    /bad_sock.*localMatrix/
  );
  assert.throws(
    () =>
      compileBodyBindings([
        { id: 'bad_fit', motionFit: { version: 1, preset: 'gel', contacts: [] } },
      ]),
    /bad_fit.*motionFit/
  );

  // Order-independent precedence: specificity > priority > id.
  const defs = [
    { id: 'gen_a', archetype: 'quadruped', actions: [{ id: 'hop_step', baseClip: 'walk', speedScale: 1.1 }] },
    { id: 'fam_b', familyId: 'deer', actions: [{ id: 'hop_step', baseClip: 'walk', speedScale: 1.5 }] },
  ];
  const r1 = compileBodyBindings(defs);
  const r2 = compileBodyBindings([...defs].reverse());
  const sampleEntry = { id: 'plain_quad', creatureFamily: { id: 'deer' }, motionProfile: { archetype: 'quadruped' }, createInstance() {} };
  const out1 = r1.resolve({ entry: sampleEntry });
  const out2 = r2.resolve({ entry: sampleEntry });
  assert.equal(out1.actions.mappings.hop_step.speedScale, 1.5);
  assert.deepEqual(out1, out2);
  assert.ok(Object.isFrozen(out1));
  assert.ok(Object.isFrozen(out1.gaps));

  // Runtime rejection returns frozen { ok: false, reason } without throwing.
  assert.equal(r1.resolve(null).ok, false);
  assert.equal(r1.resolve({ entry: 'nope' }).reason, 'invalid_entry');
  assert.equal(r1.resolve({ entry: sampleEntry, unknown: 1 }).reason, 'unknown_field');
  assert.equal(r1.resolve({ entry: sampleEntry, variant: { bad: 1 } }).reason, 'invalid_variant');
  assert.equal(r1.resolve({ entry: sampleEntry, nodes: 42 }).reason, 'invalid_nodes');
  assert.equal(r1.resolve({ entry: sampleEntry, lodStep: 0 }).reason, 'invalid_lod_step');

  // ID naming alone never grants deer/whale/wolf capabilities.
  const empty = compileBodyBindings([]);
  const wolfName = empty.resolve({
    entry: { id: 'wolf_deer_whale_dragon', motionProfile: { archetype: 'quadruped' }, createInstance() {} },
  });
  assert.equal(wolfName.actions.standard.includes('roar'), false);
  assert.equal(wolfName.actions.standard.includes('surface'), false);
  assert.equal(wolfName.actions.exclusive.length, 0);

  // Confirm Wave 1 canonical subjectKey compatibility for actor ids used below.
  assert.equal(typeof subjectKey({ worldId: 'w1', kind: 'actor', id: 'deer/adult' }), 'string');
});

test('two body sizes of the same family share walk; only the variant with required joints can alert_look_back', (t) => {
  const deerSpec = families.wild.deer;
  const biomeId = deerSpec.biomes[0];
  const forms = deerSpec.family.forms;
  assert.ok(forms.length >= 2, 'deer family needs at least two forms');
  const [formA, formB] = forms;

  const baseActions = Object.freeze([...deerSpec.availableActions]);
  const baseProfile = Object.freeze({ archetype: 'quadruped', idle: 'graze', strideHz: 1.4 });
  const entryA = {
    id: 'test_deer_adult_eared',
    creatureFamily: { version: 1, id: 'deer', ranks: [...deerSpec.family.ranks], forms: [formA] },
    motionProfile: baseProfile,
    availableActions: baseActions,
    createInstance() { return { id: this.id }; },
    buildVisual() {
      return buildTinyDeerRig(this.id, { vs: 0.022, withEars: true, motionProfile: baseProfile, availableActions: baseActions });
    },
  };
  const entryB = {
    id: 'test_deer_small_earless',
    creatureFamily: { version: 1, id: 'deer', ranks: [...deerSpec.family.ranks], forms: [formB] },
    motionProfile: baseProfile,
    availableActions: baseActions,
    createInstance() { return { id: this.id }; },
    buildVisual() {
      return buildTinyDeerRig(this.id, { vs: 0.013, withEars: false, motionProfile: baseProfile, availableActions: baseActions });
    },
  };

  const bindings = compileBodyBindings([
    {
      id: 'deer_alert_look',
      familyId: 'deer',
      sharedActions: ['walk'],
      actions: [
        {
          id: 'alert_look_back',
          label: '警觉回头',
          baseClip: 'idle',
          variant: 'alert',
          hearing: 'deer',
          requiredJoints: ['head', 'neck_0', 'ear_L', 'ear_R'],
          aliases: ['glance_back'],
          params: { alertYaw: 0.45 },
        },
      ],
    },
  ]);

  // Catalog-time resolution without nodes refuses joint-gated exclusive action.
  const noNodes = bindings.resolve({ entry: entryA, variant: { familyId: 'deer', form: formA } });
  assert.equal(noNodes.actions.exclusive.includes('alert_look_back'), false);
  assert.ok(noNodes.gaps.some((g) => g.target === 'alert_look_back' && g.reason === 'missing_nodes'));

  const runtime = new FamilyRuntime(
    { familyEntries: [entryA, entryB], bodyBindings: bindings },
    () => 0.5
  );
  t.after(() => runtime.dispose());

  const appA = appearance('deer/adult', 'deer', biomeId, 0, findMorphHashForForm(deerSpec, formA, 'deer/adult', biomeId), []);
  const appB = appearance('deer/small', 'deer', biomeId, 0, findMorphHashForForm(deerSpec, formB, 'deer/small', biomeId), []);
  const viewA = runtime.visual(appA, 0);
  const viewB = runtime.visual(appB, 0);
  t.after(() => { viewA?.dispose(); viewB?.dispose(); });

  assert.ok(viewA && viewB);
  assert.ok(viewA.availableActions.includes('walk'));
  assert.ok(viewB.availableActions.includes('walk'));

  // Both variants genuinely walk.
  for (const view of [viewA, viewB]) {
    view.animate(0.0, 'walk');
    const leg = view.group.getObjectByName('leg_FL_upper');
    const a0 = leg.rotation.x;
    view.animate(0.25, 'walk');
    assert.notEqual(leg.rotation.x, a0);
  }

  // Variant A (eared) exposes and actually drives alert_look_back through hearingPose/applyHearing.
  assert.ok(viewA.availableActions.includes('alert_look_back'));
  viewA.animate(0.8, 'idle', { actionElapsed: 0.8 });
  const idleHeadY = viewA.group.getObjectByName('head').rotation.y;
  const idleEarL = viewA.group.getObjectByName('ear_L').rotation.z;
  viewA.animate(0.8, 'alert_look_back', { actionElapsed: 0.8 });
  const rightHeadY = viewA.group.getObjectByName('head').rotation.y;
  const rightEarL = viewA.group.getObjectByName('ear_L').rotation.z;
  assert.equal(viewA.group.userData.clip, 'alert_look_back');
  assert.ok(rightHeadY > 0.15, `expected head yaw > 0.15, got ${rightHeadY}`);
  assert.notEqual(rightHeadY, idleHeadY);
  assert.notEqual(rightEarL, idleEarL);

  viewA.animate(0.8, 'alert_look_back', { actionElapsed: 0.8, alertYaw: -0.45 });
  const leftHeadY = viewA.group.getObjectByName('head').rotation.y;
  assert.ok(leftHeadY < -0.15, `expected head yaw < -0.15, got ${leftHeadY}`);

  // Alias maps to the same real pose on CreatureMotionDriver.
  const rawA = entryA.buildVisual();
  t.after(() => rawA.dispose());
  const resolvedA = bindings.resolve({ entry: entryA, variant: familyLook(deerSpec, appA), nodes: rawA.joints });
  const driverA = new CreatureMotionDriver(rawA, baseProfile, 'alias-check');
  driverA.setBodyBinding(resolvedA);
  driverA.update(0.8, 'alert_look_back', { actionElapsed: 0.8, alertYaw: 0.45 });
  const canonicalYaw = rawA.joints.head.rotation.y;
  driverA.update(0.8, 'glance_back', { actionElapsed: 0.8, alertYaw: 0.45 });
  assert.equal(rawA.joints.head.rotation.y, canonicalYaw);

  // Variant B (missing ear_L / ear_R) rejects alert_look_back and reports exact missing joints.
  assert.equal(viewB.availableActions.includes('alert_look_back'), false);
  const gap = viewB.gaps.find((g) => g.scope === 'action' && g.target === 'alert_look_back');
  assert.ok(gap);
  assert.equal(gap.reason, 'missing_action_joint');
  assert.equal(gap.detail, 'ear_L, ear_R');
  assert.throws(() => viewB.animate(0.8, 'alert_look_back'), /Unsupported/);

  // Even direct CreatureMotionDriver refuses to activate an unverified exclusive action.
  const rawB = entryB.buildVisual();
  t.after(() => rawB.dispose());
  const driverB = new CreatureMotionDriver(rawB, baseProfile, 'direct-b');
  driverB.setBodyBinding(resolvedA);
  driverB.update(0.8, 'alert_look_back', { actionElapsed: 0.8 });
  assert.notEqual(driverB.clip, 'alert');
});

test('hand-attack exclusive action checks arm chain and left-arm shield availability', (t) => {
  const bindings = compileBodyBindings([
    {
      id: 'biped_thrust',
      archetype: 'biped',
      actions: [
        {
          id: 'lunge_thrust',
          baseClip: 'attack',
          variant: 'attack_thrust',
          shield: true,
          timing: { windup: 0.25, strike: 0.15, recovery: 0.3 },
        },
      ],
    },
  ]);

  const good = buildTinyBipedRig('b_good', { withLeftArm: true });
  const oneArm = buildTinyBipedRig('b_one', { withLeftArm: false });
  const broken = buildTinyBipedRig('b_broken', { detachRightLower: true });
  t.after(() => { good.dispose(); oneArm.dispose(); broken.dispose(); });

  const entry = { id: 'b_good', motionProfile: { archetype: 'biped' }, createInstance() {} };
  const resGood = bindings.resolve({ entry, nodes: good.joints });
  assert.ok(resGood.actions.exclusive.includes('lunge_thrust'));
  assert.equal(resGood.actions.mappings.lunge_thrust.shield, true);

  const driver = new CreatureMotionDriver(good, { archetype: 'biped' }, 'g1');
  driver.setBodyBinding(resGood);
  driver.update(0.35, 'lunge_thrust', { actionElapsed: 0.35 });
  assert.equal(driver.clip, 'attack_thrust');
  assert.ok(Math.abs(good.joints.arm_R_lower.rotation.x) > 0.2);

  const resOne = bindings.resolve({ entry: { ...entry, id: 'b_one' }, nodes: oneArm.joints });
  assert.ok(resOne.actions.exclusive.includes('lunge_thrust'));
  assert.equal(resOne.actions.mappings.lunge_thrust.shield, false);
  assert.ok(resOne.gaps.some((g) => g.reason === 'missing_action_joint' && g.detail.includes('arm_L')));

  const resBroken = bindings.resolve({ entry: { ...entry, id: 'b_broken' }, nodes: broken.joints });
  assert.equal(resBroken.actions.exclusive.includes('lunge_thrust'), false);
  assert.ok(resBroken.gaps.some((g) => g.target === 'lunge_thrust' && g.reason === 'missing_action_joint'));
});

test('independent headwear follows across body shapes in WearablePreview, WearableMounts, and FamilyVisuals, with specific gaps and clean disposal', (t) => {
  const sourceBuf = makeCrownBuffer();
  let sourceDisposals = 0;
  const crownEntry = {
    id: 'iron_circlet',
    category: 'garment',
    garmentMeta: { slot: 'headwear_hat', requiredBones: ['head'] },
    buildVisual({ mode }) {
      assert.equal(mode, 'wearable');
      return makeCrownDescriptor({
        wearableParts: { 'head.crown': [sourceBuf] },
        dispose() { sourceDisposals += 1; },
      });
    },
  };

  // Gallery preview on two distinct body sizes.
  const dwarf = buildWearablePreview({ entry: crownEntry, packId: 'pack_test' }, { raceId: 'dwarf', heightScale: 0.88 });
  const goliath = buildWearablePreview({ entry: crownEntry, packId: 'pack_test' }, { raceId: 'goliath', heightScale: 1.14 });
  t.after(() => { dwarf.handle.dispose(); goliath.handle.dispose(); });
  assert.equal(sourceDisposals, 2);
  assert.equal(dwarf.wearableGap, false);
  assert.equal(goliath.wearableGap, false);

  const dwarfMesh = dwarf.handle.mounts.equipped.get('headwear_hat').nodes[0].mesh;
  const goliathMesh = goliath.handle.mounts.equipped.get('headwear_hat').nodes[0].mesh;
  assert.notEqual(dwarfMesh.geometry, goliathMesh.geometry);
  assert.equal(dwarfMesh.parent, dwarf.handle.avatar.sockets['head.crown']);
  assert.equal(goliathMesh.parent, goliath.handle.avatar.sockets['head.crown']);

  const dwarfY = dwarfMesh.getWorldPosition(new THREE.Vector3()).y;
  const goliathY = goliathMesh.getWorldPosition(new THREE.Vector3()).y;
  assert.ok(goliathY > dwarfY + 0.3, `expected goliathY (${goliathY}) > dwarfY (${dwarfY})`);

  // Headwear follows animation and does not share mutable buffers.
  const before = dwarfMesh.matrixWorld.clone();
  dwarf.handle.animate(0.35, 'crouch');
  dwarf.handle.group.updateMatrixWorld(true);
  assert.ok(!dwarfMesh.matrixWorld.equals(before));
  assert.ok(dwarfMesh.matrixWorld.equals(dwarf.handle.avatar.sockets['head.crown'].matrixWorld));

  const origX = goliathMesh.geometry.attributes.position.getX(0);
  dwarfMesh.geometry.attributes.position.setX(0, 99);
  assert.equal(goliathMesh.geometry.attributes.position.getX(0), origX);
  assert.notEqual(sourceBuf.positions[0], 99);

  let dwarfGeoFreed = 0;
  let goliathGeoFreed = 0;
  dwarfMesh.geometry.addEventListener('dispose', () => { dwarfGeoFreed += 1; });
  goliathMesh.geometry.addEventListener('dispose', () => { goliathGeoFreed += 1; });
  dwarf.handle.dispose();
  dwarf.handle.dispose();
  assert.equal(dwarfGeoFreed, 1);
  assert.equal(goliathGeoFreed, 0);
  assert.equal(goliathMesh.parent, goliath.handle.avatar.sockets['head.crown']);

  // Missing socket reports exact socket target and still disposes temporary source.
  const beforeFail = sourceDisposals;
  assert.throws(
    () => buildWearablePreview({ entry: crownEntry, packId: 'pack_test' }, { headSockets: false }),
    (err) => err.code === 'MISSING_SOCKET' && err.reason === 'missing_socket' && err.target === 'head.crown'
  );
  assert.equal(sourceDisposals, beforeFail + 1);

  // WearableMounts direct rejections name exact missing bone, missing socket, and static legacy garment.
  const avatar = createPlayableAvatar({ actorId: 'hero/1', headSockets: false });
  const mounts = new WearableMounts({ avatar });
  t.after(() => avatar.dispose());
  const missSock = mounts.equip(makeCrownDescriptor());
  assert.equal(missSock.ok, false);
  assert.equal(missSock.code, 'MISSING_SOCKET');
  assert.equal(missSock.reason, 'missing_socket');
  assert.equal(missSock.target, 'head.crown');
  assert.ok(missSock.reasonZh.includes('head.crown'));

  const missBone = mounts.equip(
    makeCrownDescriptor({
      wearableParts: { head: [makeCrownBuffer()] },
      garmentMeta: { id: 'iron_circlet', slot: 'headwear_hat', requiredBones: ['tail'] },
    })
  );
  assert.equal(missBone.code, 'MISSING_BONE');
  assert.equal(missBone.reason, 'missing_bone');
  assert.equal(missBone.target, 'tail');

  const legacyRes = mounts.equip({ id: 'old_hat', garmentMeta: { id: 'old_hat', slot: 'headwear_hat' } });
  assert.equal(legacyRes.ok, false);
  assert.equal(legacyRes.code, 'INVALID_DESCRIPTOR');
  assert.equal(legacyRes.reason, 'static_legacy_garment');
  assert.equal(legacyRes.target, 'old_hat');

  const badBuf = mounts.equip(
    makeCrownDescriptor({
      wearableParts: { head: [{ positions: [NaN, 0, 0, 1, 0, 0, 0, 1, 0] }] },
    })
  );
  assert.equal(badBuf.code, 'INVALID_BUFFER');
  assert.equal(badBuf.target, 'head');

  const standBuf = mounts.equip(
    makeCrownDescriptor({
      wearableParts: { head: [{ name: '__display_stand', positions: [0, 0, 0, 1, 0, 0, 0, 1, 0] }] },
    })
  );
  assert.equal(standBuf.code, 'INVALID_BUFFER');
  assert.equal(mounts.replace('not_array').code, 'INVALID_DESCRIPTOR');
  assert.equal(mounts.applyAppearance({ actorId: 'hero/1', equippedIds: ['x'] }, null).code, 'LOOKUP_FAILED');

  // Same voxel_v3_wearable descriptor reused on FamilyVisuals across two creature body sizes.
  const deerSpec = families.wild.deer;
  const biomeId = deerSpec.biomes[0];
  const baseActions = Object.freeze([...deerSpec.availableActions]);
  const baseProfile = Object.freeze({ archetype: 'quadruped' });
  const crownBindings = compileBodyBindings([
    {
      id: 'deer_crown_socket',
      familyId: 'deer',
      sockets: [{ socketId: 'head.crown', parentBoneId: 'head', position: { x: 0, y: 0.08, z: 0 }, inheritScale: false }],
    },
  ]);
  const makeDeerEntry = (id, vs, forms) => ({
    id,
    creatureFamily: { version: 1, id: 'deer', ranks: [...deerSpec.family.ranks], forms },
    motionProfile: baseProfile,
    availableActions: baseActions,
    createInstance() { return { id }; },
    buildVisual() { return buildTinyDeerRig(id, { vs, motionProfile: baseProfile, availableActions: baseActions }); },
  });
  const [formA, formB] = deerSpec.family.forms;
  const bigEntry = makeDeerEntry('deer_big', 0.025, [formA]);
  const smallEntry = makeDeerEntry('deer_small', 0.012, [formB]);
  const channels = new SpecialMaterialChannels();
  t.after(() => channels.dispose());
  let creaturePieceDisposed = 0;
  const visuals = new FamilyVisuals({
    resolveEntry: (look) => (look.form === formA ? bigEntry : smallEntry),
    channels,
    bodyBindings: crownBindings,
    wear(itemId) {
      if (itemId === 'iron_circlet') {
        return makeCrownDescriptor({
          wearableParts: { 'head.crown': [sourceBuf] },
          dispose() { creaturePieceDisposed += 1; },
        });
      }
      if (itemId === 'legacy_cloak') {
        return { id: 'legacy_cloak', category: 'garment', garmentMeta: { slot: 'cloak_backpiece' } };
      }
      if (itemId === 'missing_bone_hat') {
        return makeCrownDescriptor({
          itemId: 'missing_bone_hat',
          garmentMeta: { id: 'missing_bone_hat', slot: 'headwear_hat', requiredBones: ['missing_crest'] },
        });
      }
      if (itemId === 'cloth_cape') {
        return makeCrownDescriptor({
          itemId: 'cloth_cape',
          garmentMeta: { id: 'cloth_cape', slot: 'cloak_backpiece' },
          clothPanels: [{ socketId: 'head.crown', pinnedEdge: 'top', buffer: { cols: 6, rows: 8, width: 0.2, length: 0.3 } }],
        });
      }
      return null;
    },
  });

  const bigView = visuals.mount(
    deerSpec,
    appearance('d/big', 'deer', biomeId, 0, findMorphHashForForm(deerSpec, formA, 'd/big', biomeId), ['iron_circlet']),
    0
  );
  const smallView = visuals.mount(
    deerSpec,
    appearance('d/small', 'deer', biomeId, 0, findMorphHashForForm(deerSpec, formB, 'd/small', biomeId), ['iron_circlet']),
    0
  );
  t.after(() => { bigView.dispose(); smallView.dispose(); });
  assert.equal(creaturePieceDisposed, 2);
  assert.equal(bigView.group.userData.missingEquipment, undefined);
  assert.equal(smallView.group.userData.missingEquipment, undefined);

  const bigCrown = bigView.group.getObjectByName('iron_circlet/head.crown');
  const smallCrown = smallView.group.getObjectByName('iron_circlet/head.crown');
  assert.ok(bigCrown && smallCrown);
  assert.notEqual(bigCrown.geometry, smallCrown.geometry);
  assert.equal(bigCrown.parent.parent.name, 'head');

  // Rigid compensation keeps crown unscaled under non-uniform parent scaling.
  bigView.group.scale.set(1.25, 0.8, 1.15);
  bigView.animate(0.5, 'walk');
  smallView.animate(0.5, 'walk');
  const bigCrownWorld = bigCrown.getWorldPosition(new THREE.Vector3());
  const smallCrownWorld = smallCrown.getWorldPosition(new THREE.Vector3());
  assert.ok(bigCrownWorld.y > smallCrownWorld.y);
  assert.ok(bigCrown.getWorldScale(new THREE.Vector3()).distanceTo(new THREE.Vector3(1, 1, 1)) < 1e-6);

  // Rejections on creature mount report specific gaps.
  const badView = visuals.mount(
    deerSpec,
    appearance('d/bad', 'deer', biomeId, 0, findMorphHashForForm(deerSpec, formA, 'd/bad', biomeId), [
      'legacy_cloak',
      'missing_bone_hat',
      'cloth_cape',
    ]),
    0
  );
  t.after(() => badView.dispose());
  const missReasons = new Map(badView.group.userData.missingEquipment.map((r) => [r.itemId, r]));
  assert.equal(missReasons.get('legacy_cloak').code, 'static_legacy_garment');
  assert.equal(missReasons.get('missing_bone_hat').code, 'missing_bone');
  assert.equal(missReasons.get('missing_bone_hat').target, 'missing_crest');
  assert.equal(missReasons.get('cloth_cape').code, 'unsupported_cloth_panel');
});

test('WearablePreview preserves static legacy garment handle and rejects missing buildVisual', () => {
  let disposed = false;
  const legacyEntry = {
    id: 'old_tunic',
    category: 'garment',
    garmentMeta: { slot: 'upper_outfit' },
    buildVisual() {
      return { dispose() { disposed = true; } };
    },
  };
  const preview = buildWearablePreview({ entry: legacyEntry, packId: 'pack_old' }, {});
  assert.equal(preview.wearableGap, true);
  assert.equal(preview.reason, 'static_legacy_garment');
  assert.ok(preview.gaps.some((g) => g.target === 'old_tunic' && g.reason === 'static_legacy_garment'));
  assert.equal(disposed, false);
  preview.handle.dispose();
  assert.equal(disposed, true);

  assert.throws(
    () => buildWearablePreview({ entry: { id: 'no_factory' } }, {}),
    (err) => err.code === 'MISSING_BUILD_VISUAL' && err.reason === 'missing_build_visual'
  );
});

test('FamilyRuntime reports missing_create_instance and duplicates without blocking buildVisual mounts, and BodyBindings enforces motionFit precedence', (t) => {
  const deerSpec = families.wild.deer;
  const biomeId = deerSpec.biomes[0];
  const baseActions = Object.freeze([...deerSpec.availableActions]);
  const baseProfile = Object.freeze({ archetype: 'quadruped' });
  const form = deerSpec.family.forms[0];

  const noCreateInstance = {
    id: 'test_missing_create_instance',
    creatureFamily: { version: 1, id: 'deer', ranks: [...deerSpec.family.ranks], forms: [form] },
    motionProfile: baseProfile,
    availableActions: baseActions,
    buildVisual() {
      return buildTinyDeerRig(this.id, { vs: 0.02, motionProfile: baseProfile, availableActions: baseActions });
    },
  };
  const duplicateEntry = { ...noCreateInstance };
  const noBuildVisual = {
    id: 'test_no_build',
    creatureFamily: { version: 1, id: 'deer', ranks: [...deerSpec.family.ranks], forms: [form] },
    createInstance() { return {}; },
  };
  const unknownFamily = {
    id: 'test_unknown_fam',
    creatureFamily: { version: 1, id: 'nonexistent_card' },
    buildVisual() { return {}; },
    createInstance() { return {}; },
  };

  const callbackGaps = [];
  const runtime = new FamilyRuntime(
    {
      familyEntries: [null, noCreateInstance, duplicateEntry, noBuildVisual, unknownFamily],
      onFamilyGap: (id, msg) => callbackGaps.push([id, msg]),
    },
    () => 0.5
  );
  t.after(() => runtime.dispose());

  assert.deepEqual(callbackGaps, []);
  assert.ok(runtime.gaps.some((g) => g.reason === 'invalid_entry'));
  assert.ok(runtime.gaps.some((g) => g.target === 'test_missing_create_instance' && g.reason === 'missing_create_instance'));
  assert.ok(runtime.gaps.some((g) => g.target === 'test_missing_create_instance' && g.reason === 'duplicate_entry'));
  assert.ok(runtime.gaps.some((g) => g.target === 'test_no_build' && g.reason === 'missing_build_visual'));
  assert.ok(runtime.gaps.some((g) => g.target === 'test_unknown_fam' && g.reason === 'unknown_family'));

  const app = appearance('d/ok', 'deer', biomeId, 0, findMorphHashForForm(deerSpec, form, 'd/ok', biomeId), []);
  const mounted = runtime.visual(app, 0);
  t.after(() => mounted?.dispose());
  assert.ok(mounted);
  assert.deepEqual(callbackGaps, []);
  assert.ok(mounted.gaps.some((g) => g.reason === 'missing_create_instance'));

  // Duplicate nodes and duplicate authored sockets are rejected cleanly.
  const bindings = compileBodyBindings([
    {
      id: 'dup_check',
      archetype: 'quadruped',
      actions: [{ id: 'nod_check', baseClip: 'idle', requiredJoints: ['head'] }],
    },
  ]);
  const dupRes = bindings.resolve({
    entry: {
      id: 'dup_rig',
      motionProfile: { archetype: 'quadruped' },
      creatureMeta: {
        sockets: [
          { socketId: 'hat', parentBoneId: 'head', position: { x: 0, y: 0.1, z: 0 } },
          { socketId: 'hat', parentBoneId: 'head', position: { x: 0, y: 0.2, z: 0 } },
        ],
      },
      createInstance() {},
    },
    nodes: [
      { name: 'root', parentId: null },
      { name: 'head', parentId: 'root' },
      { name: 'head', parentId: 'root' },
    ],
  });
  assert.equal(dupRes.actions.exclusive.length, 0);
  assert.ok(dupRes.gaps.some((g) => g.scope === 'skeleton' && g.target === 'head' && g.reason === 'duplicate_node'));
  assert.ok(dupRes.gaps.some((g) => g.scope === 'socket' && g.target === 'hat' && g.reason === 'duplicate_socket'));
  assert.equal(dupRes.wearable.socketIds.length, 0);

  // motionFit precedence: entry.motionFit > def.motionFit > exact ReviewedMotionFits.
  const gelFitEntry = {
    version: 1,
    preset: 'gel',
    contacts: [{ id: 'base', chain: ['torso'], at: [0, 0.05, 0], up: [0, 1, 0], forward: [0, 0, 1] }],
  };
  const gelFitDef = {
    version: 1,
    preset: 'gel',
    contacts: [{ id: 'base', chain: ['torso'], at: [0, 0.02, 0], up: [0, 1, 0], forward: [0, 0, 1] }],
  };
  const slimeNodes = [
    { name: 'root', parentId: null, pivotLocal: { x: 0, y: 0, z: 0 } },
    { name: 'torso', parentId: 'root', pivotLocal: { x: 0, y: 0, z: 0 } },
  ];
  const fitBindings = compileBodyBindings([{ id: 'slime_def', archetype: 'slime_elemental', motionFit: gelFitDef }]);
  const fromEntry = fitBindings.resolve({
    entry: { id: 'cfam_slime_mire_gel', motionProfile: { archetype: 'slime_elemental' }, motionFit: gelFitEntry, createInstance() {} },
    nodes: slimeNodes,
    lodStep: 1,
  });
  assert.deepEqual(fromEntry.motionFit.contacts[0].at, [0, 0.05, 0]);

  const fromDef = fitBindings.resolve({
    entry: { id: 'cfam_slime_mire_gel', motionProfile: { archetype: 'slime_elemental' }, createInstance() {} },
    nodes: slimeNodes,
    lodStep: 1,
  });
  assert.deepEqual(fromDef.motionFit.contacts[0].at, [0, 0.02, 0]);

  const emptyBindings = compileBodyBindings([]);
  const fromLegacy = emptyBindings.resolve({
    entry: { id: 'cfam_slime_mire_gel', motionProfile: { archetype: 'slime_elemental' }, createInstance() {} },
    nodes: slimeNodes,
    lodStep: 1,
  });
  assert.deepEqual(fromLegacy.motionFit.contacts[0].at, [0, 0, 0]);

  const renamedLegacy = emptyBindings.resolve({
    entry: { id: 'cfam_slime_mire_gel_v2', motionProfile: { archetype: 'slime_elemental' }, createInstance() {} },
    nodes: slimeNodes,
    lodStep: 1,
  });
  assert.equal(renamedLegacy.motionFit, null);

  // Broken declared motionFit reports invalid_motion_fit instead of masking with legacy.
  const brokenFit = emptyBindings.resolve({
    entry: {
      id: 'cfam_slime_mire_gel',
      motionProfile: { archetype: 'slime_elemental' },
      motionFit: { version: 1, preset: 'gel', contacts: [{ id: 'base', chain: ['missing_bone'], at: [0, 0, 0], up: [0, 1, 0], forward: [0, 0, 1] }] },
      createInstance() {},
    },
    nodes: slimeNodes,
    lodStep: 1,
  });
  assert.equal(brokenFit.motionFit, null);
  assert.ok(brokenFit.gaps.some((g) => g.scope === 'motionFit' && g.reason === 'invalid_motion_fit'));

  // Exact legacy ReviewedMotionFits trait lookup preserves spotted deer hearing only for matching ID + origins.
  const deerLegacyNodes = [
    { name: 'root', parentId: null },
    { name: 'pelvis', parentId: 'root', origin: [0, 33, -15] },
    { name: 'head', parentId: 'pelvis', origin: [0, 53, 23] },
    { name: 'ear_L', parentId: 'head', origin: [-4, 58, 22] },
    { name: 'ear_R', parentId: 'head', origin: [4, 58, 22] },
  ];
  const exactDeer = emptyBindings.resolve({
    entry: { id: 'c5_fau_forest_spotted_deer', motionProfile: { archetype: 'quadruped' }, createInstance() {} },
    nodes: deerLegacyNodes,
  });
  assert.equal(exactDeer.actions.variants.hearing, 'deer');
  assert.deepEqual(exactDeer.actions.variants.browseAt, [0, 0.06, 0.45]);

  const shiftedDeer = emptyBindings.resolve({
    entry: { id: 'c5_fau_forest_spotted_deer', motionProfile: { archetype: 'quadruped' }, createInstance() {} },
    nodes: deerLegacyNodes.map((n) => (n.name === 'head' ? { ...n, origin: [0, 50, 23] } : n)),
  });
  assert.equal(shiftedDeer.actions.variants.browseAt, undefined);
});
