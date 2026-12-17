import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { rig } from '../src/core/VoxelV3RigKernel.js';
import { SpecialMaterialChannels } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { FamilyVisuals } from '../src/core/creature_motion/FamilyVisuals.js';
import { familyCoverage } from '../src/core/creature_motion/FamilyCoverage.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { familyLook } from '../src/ai/ecology/FamilyProfile.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { AnimalBonds } from '../src/ai/ecology/families/AnimalBonds.js';
import { wildDefinitions } from '../src/ai/ecology/families/WildFamilies.js';
import { FamilyRuntime } from '../src/app/FamilyRuntime.js';
import { WildernessStream } from '../src/app/WildernessStream.js';
import { deriveCalendarDate, SECONDS_PER_DAY } from '../src/time/CalendarRules.js';
import * as visualsMod from '../src/core/creature_motion/FamilyVisuals.js';
import * as runtimeMod from '../src/app/FamilyRuntime.js';
import * as bondsMod from '../src/ai/ecology/families/AnimalBonds.js';

const fillBox = g => g.box(0, 0, 0, g.dimX - 1, g.dimY - 1, g.dimZ - 1, 0x8b6239);

const POS = Object.freeze({ x: 0, y: 0, z: 0 });
const makeFrame = ({ tick = 0, simMs = 0, dtMs = 50, day = 1, phase = 'morning', ...rest } = {}) => ({
  tick,
  simMs,
  dtMs,
  date: { ...deriveCalendarDate(day * SECONDS_PER_DAY + 8 * 3600), phase },
  weather: 'clear',
  ...rest,
});

function buildBipedRig(id, spec, {
  lodLevel = 0,
  withArms = true,
  withLeftArm = true,
  withJaw = true,
  withHead = true,
  motionProfile,
  availableActions,
} = {}) {
  const ctx = { lodLevel };
  const opts = {
    motionProfile: motionProfile ?? { archetype: 'biped' },
    availableActions: availableActions ?? [...spec.availableActions],
  };
  const r = rig(id, 0.02, 'biped', ctx, opts);
  r.bone('root', null, [0, 0, 0]);
  r.bone('pelvis', 'root', [0, 8, 0], [4, 4, 4], [2, 2, 2], fillBox);
  r.bone('torso', 'pelvis', [0, 11, 0], [4, 6, 4], [2, 0, 2], fillBox);
  if (withHead) {
    r.bone('neck_0', 'torso', [0, 15, 0], [2, 2, 2], [0, 0, 0], fillBox);
    r.bone('head', 'neck_0', [0, 17, 0], [4, 4, 4], [2, 0, 2], fillBox);
    if (withJaw) r.bone('jaw', 'head', [0, 16, 2], [2, 2, 2], [0, 0, 0], fillBox);
  }
  if (withArms) {
    r.bone('arm_R_upper', 'torso', [3, 14, 0], [2, 4, 2], [0, 2, 0], fillBox);
    r.bone('arm_R_lower', 'arm_R_upper', [3, 11, 0], [2, 4, 2], [0, 2, 0], fillBox);
    if (withLeftArm) {
      r.bone('arm_L_upper', 'torso', [-3, 14, 0], [2, 4, 2], [0, 2, 0], fillBox);
      r.bone('arm_L_lower', 'arm_L_upper', [-3, 11, 0], [2, 4, 2], [0, 2, 0], fillBox);
    }
  }
  r.bone('leg_L_upper', 'pelvis', [-1, 7, 0], [2, 4, 2], [0, 2, 0], fillBox);
  r.bone('leg_L_lower', 'leg_L_upper', [-1, 3, 0], [2, 4, 2], [0, 2, 0], fillBox);
  r.bone('leg_R_upper', 'pelvis', [1, 7, 0], [2, 4, 2], [0, 2, 0], fillBox);
  r.bone('leg_R_lower', 'leg_R_upper', [1, 3, 0], [2, 4, 2], [0, 2, 0], fillBox);
  return r.complete();
}

function buildQuadrupedRig(id, spec, { lodLevel = 0, withEars = true, withJaw = true } = {}) {
  const ctx = { lodLevel };
  const opts = {
    motionProfile: { archetype: 'quadruped' },
    availableActions: [...spec.availableActions],
  };
  const r = rig(id, 0.025, 'quadruped', ctx, opts);
  r.bone('root', null, [0, 0, 0]);
  r.bone('pelvis', 'root', [0, 10, -4], [4, 4, 4], [2, 2, 2], fillBox);
  r.bone('torso', 'pelvis', [0, 10, 2], [4, 4, 4], [2, 2, 2], fillBox);
  r.bone('neck_0', 'torso', [0, 13, 6], [2, 4, 2], [0, 0, 0], fillBox);
  r.bone('head', 'neck_0', [0, 16, 8], [4, 4, 4], [2, 2, 2], fillBox);
  if (withJaw) r.bone('jaw', 'head', [0, 15, 10], [2, 2, 2], [0, 0, 0], fillBox);
  if (withEars) {
    r.bone('ear_L', 'head', [-2, 19, 7], [2, 4, 2], [0, 0, 0], fillBox);
    r.bone('ear_R', 'head', [2, 19, 7], [2, 4, 2], [0, 0, 0], fillBox);
  }
  r.bone('tail_0', 'pelvis', [0, 10, -7], [2, 2, 2], [0, 0, 0], fillBox);
  for (const [side, sx] of [['L', -2], ['R', 2]]) {
    for (const [end, sz] of [['F', 4], ['B', -4]]) {
      const upper = `leg_${end}${side}_upper`;
      const lower = `leg_${end}${side}_lower`;
      r.bone(upper, end === 'F' ? 'torso' : 'pelvis', [sx, 8, sz], [2, 4, 2], [0, 2, 0], fillBox);
      r.bone(lower, upper, [sx, 4, sz], [2, 4, 2], [0, 2, 0], fillBox);
    }
  }
  return r.complete();
}

function makeProp(name, channels) {
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), channels.get('opaque_voxel'));
  mesh.name = name;
  group.add(mesh);
  return { group, dispose() { mesh.geometry.dispose(); } };
}

function makeBipedSockets() {
  return [
    { socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: { x: 0, y: -0.05, z: 0 } },
    { socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: { x: 0, y: -0.05, z: 0 } },
    { socketId: 'horn', parentBoneId: 'arm_R_lower', position: { x: 0, y: -0.04, z: 0.02 } },
    { socketId: 'bow', parentBoneId: 'arm_L_lower', position: { x: 0, y: -0.04, z: 0.02 } },
    { socketId: 'shield', parentBoneId: 'arm_L_lower', position: { x: -0.03, y: -0.02, z: 0.02 } },
  ];
}

function makeBipedEntry(id, spec, opts = {}) {
  return {
    id,
    creatureFamily: {
      version: 1,
      id: spec.family.id,
      ranks: opts.ranks ?? [...spec.family.ranks],
      forms: opts.forms ?? [...spec.family.forms],
      ...(opts.looks ? { looks: opts.looks } : {}),
    },
    motionProfile: opts.motionProfile ?? { archetype: 'biped' },
    availableActions: opts.availableActions ?? [...spec.availableActions],
    creatureMeta: { sockets: opts.sockets ?? makeBipedSockets() },
    createInstance() { return { id }; },
    buildVisual(ctx) {
      return buildBipedRig(id, spec, { lodLevel: ctx?.lodLevel ?? 0, ...opts.rig });
    },
  };
}

function makeQuadEntry(id, spec, opts = {}) {
  return {
    id,
    creatureFamily: {
      version: 1,
      id: spec.family.id,
      ranks: opts.ranks ?? [...spec.family.ranks],
      forms: opts.forms ?? [...spec.family.forms],
      ...(opts.looks ? { looks: opts.looks } : {}),
    },
    motionProfile: { archetype: 'quadruped' },
    availableActions: [...spec.availableActions],
    creatureMeta: { sockets: opts.sockets ?? [] },
    createInstance() { return { id }; },
    buildVisual(ctx) {
      return buildQuadrupedRig(id, spec, { lodLevel: ctx?.lodLevel ?? 0, ...opts.rig });
    },
  };
}

function morphForForm(spec, form, actorId = 'a/1', biomeId = spec.biomes[0], tier = 0) {
  for (let i = 0; i < 64; i += 1) {
    const hash = i.toString(16).padStart(8, '0');
    if (familyLook(spec, appearance(actorId, spec.speciesId, biomeId, tier, hash, [])).form === form) return hash;
  }
  throw new Error(`No morphHash for ${spec.speciesId} form ${form}`);
}

function rotTuple(group, name) {
  const n = group.getObjectByName(name);
  assert.ok(n, `missing bone ${name}`);
  return [n.rotation.x, n.rotation.y, n.rotation.z];
}

function rotDiff(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function allRotationsFinite(group) {
  let ok = true;
  group.traverse(n => {
    if (!Number.isFinite(n.rotation.x) || !Number.isFinite(n.rotation.y) || !Number.isFinite(n.rotation.z)) {
      ok = false;
    }
  });
  return ok;
}

test('zero new named production exports across AB modules', () => {
  assert.deepEqual(Object.keys(visualsMod).sort(), ['FamilyVisuals']);
  assert.deepEqual(Object.keys(runtimeMod).sort(), ['FamilyRuntime']);
  assert.deepEqual(Object.keys(bondsMod).sort(), ['AnimalBonds']);
});

test('FamilyVisuals and FamilyRuntime default to compiled familyBindings while explicit injection overrides', t => {
  const goblin = families.camps.goblin_scavenger;
  const entry = makeBipedEntry('goblin_default_test', goblin);
  const channels = new SpecialMaterialChannels();
  t.after(() => channels.dispose());
  const app = appearance('g/1', goblin.speciesId, goblin.biomes[0], 0, morphForForm(goblin, 'base', 'g/1'), []);

  // Default FamilyVisuals compiles familyBindings (binds bow/shield/horn slots and implementations).
  const defaultVisuals = new FamilyVisuals({ resolveEntry: () => entry, channels });
  const defaultView = defaultVisuals.mount(goblin, app, 0);
  t.after(() => defaultView.dispose());
  assert.equal(defaultView.bodyBinding.equipmentSlots.slots.bow.bound, true);
  assert.equal(defaultView.bodyBinding.equipmentSlots.slots.shield.bound, true);
  assert.equal(defaultView.bodyBinding.equipmentSlots.slots.horn.bound, true);
  assert.equal(defaultView.capabilities.equipmentSlots.horn.bound, true);
  assert.ok(defaultView.capabilities.implementations.includes('social'));
  assert.ok(defaultView.capabilities.implementations.includes('equipment'));
  assert.equal(defaultView.capabilities.anchorAliases.muzzle_tip, 'muzzle');

  // Default FamilyRuntime also compiles familyBindings.
  const defaultRuntime = new FamilyRuntime({ familyEntries: [entry], familyChannels: channels }, () => 0.5);
  t.after(() => defaultRuntime.dispose());
  const rtView = defaultRuntime.visual(app, 0);
  t.after(() => rtView?.dispose());
  assert.ok(rtView);
  assert.equal(rtView.capabilities.equipmentSlots.bow.bound, true);
  assert.equal(typeof defaultRuntime.bodyBindings.resolve, 'function');
  assert.equal(defaultRuntime.bodyBindings, defaultRuntime.visuals.bodyBindings);

  // Explicit empty array overrides default familyBindings (no family-defined equipmentSlots).
  const emptyVisuals = new FamilyVisuals({ resolveEntry: () => entry, channels, bodyBindings: [] });
  const emptyView = emptyVisuals.mount(goblin, app, 0);
  t.after(() => emptyView.dispose());
  assert.deepEqual(emptyView.capabilities.equipmentSlots, {});

  // Explicit compiled custom binding takes priority over familyBindings.
  const custom = compileBodyBindings([
    {
      id: 'custom_goblin_override',
      familyId: 'goblin',
      actions: [{ id: 'salute_check', baseClip: 'idle', requiredJoints: ['head', 'arm_R_upper', 'arm_R_lower'] }],
    },
  ]);
  const customRuntime = new FamilyRuntime({ familyEntries: [entry], familyChannels: channels, bodyBindings: custom }, () => 0.5);
  t.after(() => customRuntime.dispose());
  assert.equal(customRuntime.bodyBindings, custom);
  const customView = customRuntime.visual(app, 0);
  t.after(() => customView?.dispose());
  assert.ok(customView.availableActions.includes('salute_check'));
  assert.deepEqual(customView.capabilities.equipmentSlots, {});
});

test('same action uses distinct gesture when equipped vs empty-handed, and never infers class from itemId', t => {
  const goblin = families.camps.goblin_scavenger;
  const entry = makeBipedEntry('goblin_equip_test', goblin);
  const channels = new SpecialMaterialChannels();
  t.after(() => channels.dispose());
  const disposed = [];
  const visuals = new FamilyVisuals({
    resolveEntry: () => entry,
    channels,
    wear(itemId, ctx) {
      const p = makeProp(itemId, ctx.channels);
      const wrap = (socketId, extra = {}) => ({
        itemId,
        socketId,
        group: p.group,
        ...extra,
        dispose() { disposed.push(itemId); p.dispose(); },
      });
      if (itemId === 'war_horn') return wrap('horn', { weaponClass: 'horn' });
      if (itemId === 'horn_shaped_toy') return wrap('horn'); // No explicit weaponClass!
      if (itemId === 'oak_shield') return wrap('shield', { weaponClass: 'shield' });
      if (itemId === 'short_bow') return wrap('bow', { weaponClass: 'bow' });
      return null;
    },
  });

  const baseHash = morphForForm(goblin, 'base', 'g/horn');
  const armedHorn = visuals.mount(goblin, appearance('g/horn', goblin.speciesId, goblin.biomes[0], 0, baseHash, ['war_horn']), 0);
  const unarmed = visuals.mount(goblin, appearance('g/empty', goblin.speciesId, goblin.biomes[0], 0, morphForForm(goblin, 'base', 'g/empty'), []), 0);
  const toyHorn = visuals.mount(goblin, appearance('g/toy', goblin.speciesId, goblin.biomes[0], 0, morphForForm(goblin, 'base', 'g/toy'), ['horn_shaped_toy']), 0);
  const armedShield = visuals.mount(goblin, appearance('g/shield', goblin.speciesId, goblin.biomes[0], 0, morphForForm(goblin, 'base', 'g/shield'), ['oak_shield']), 0);
  const armedBow = visuals.mount(goblin, appearance('g/bow', goblin.speciesId, goblin.biomes[0], 0, morphForForm(goblin, 'base', 'g/bow'), ['short_bow']), 0);
  t.after(() => {
    armedHorn.dispose();
    unarmed.dispose();
    toyHorn.dispose();
    armedShield.dispose();
    armedBow.dispose();
  });

  // Capabilities reflect mounted explicit weaponClass only.
  assert.ok(armedHorn.capabilities.primitives.includes('horn'));
  assert.equal(unarmed.capabilities.primitives.includes('horn'), false);
  assert.equal(toyHorn.capabilities.primitives.includes('horn'), false);
  assert.equal(armedHorn.mountedEquipment.length, 1);
  assert.equal(armedHorn.mountedEquipment[0].weaponClass, 'horn');
  assert.equal(toyHorn.mountedEquipment[0].weaponClass, undefined);

  // Same horn cue: armed executes 'horn'; empty-handed falls back to 'signal' with distinct arm pose.
  const hornCue = { sourceId: 'horn:c1:1', startSimMs: 0, endSimMs: 2000, anchorId: null, targetId: null, phase: 'hold', primitive: 'horn', publicEvidence: true };
  assert.equal(armedHorn.animate(0.5, 'idle', { cue: hornCue, nowSimMs: 500 }), true);
  assert.equal(unarmed.animate(0.5, 'idle', { cue: hornCue, nowSimMs: 500 }), true);
  assert.equal(toyHorn.animate(0.5, 'idle', { cue: hornCue, nowSimMs: 500 }), true);

  assert.equal(armedHorn.motionState.composition.applied.some(r => r.key === 'horn'), true);
  assert.equal(armedHorn.lastCueReport.fallbacks.length, 0);
  assert.equal(unarmed.motionState.composition.applied.some(r => r.key === 'signal'), true);
  assert.equal(unarmed.lastCueReport.fallbacks[0].requested, 'horn');
  assert.equal(unarmed.lastCueReport.fallbacks[0].actual, 'signal');
  assert.equal(unarmed.lastCueReport.fallbacks[0].reason, 'missing_equipment');
  assert.equal(toyHorn.lastCueReport.fallbacks[0].actual, 'signal');
  assert.equal(toyHorn.lastCueReport.fallbacks[0].reason, 'missing_equipment');

  const hornArmR = rotTuple(armedHorn.group, 'arm_R_lower');
  const signalArmR = rotTuple(unarmed.group, 'arm_R_lower');
  assert.ok(rotDiff(hornArmR, signalArmR) > 0.2, `expected horn vs signal pose diff > 0.2, got ${rotDiff(hornArmR, signalArmR)}`);
  assert.ok(allRotationsFinite(armedHorn.group) && allRotationsFinite(unarmed.group));

  // Per-frame equipment override withdraws horn immediately even while mounted mesh remains.
  assert.equal(armedHorn.animate(0.6, 'idle', { cue: hornCue, nowSimMs: 600, equipment: [] }), true);
  assert.equal(armedHorn.lastCueReport.fallbacks[0].actual, 'signal');

  // Guard shield vs empty-handed brace.
  const timeline = { startMs: 0, activeAtMs: 160, recoverAtMs: 700, endMs: 1000, elapsedMs: 300 };
  const shieldCue = { sourceId: 'guard:1', startSimMs: 0, endSimMs: 1000, anchorId: null, targetId: null, phase: 'hold', primitive: 'guard_shield' };
  assert.equal(armedShield.animate(0.5, 'idle', { cue: shieldCue, nowSimMs: 300, timeline, authorizedSkills: ['guard_parry'] }), true);
  assert.equal(unarmed.animate(0.5, 'idle', { cue: shieldCue, nowSimMs: 300, timeline, authorizedSkills: ['guard_parry'] }), true);
  assert.equal(armedShield.motionState.composition.applied.some(r => r.key === 'guard_shield'), true);
  assert.equal(unarmed.motionState.composition.applied.some(r => r.key === 'brace'), true);
  assert.equal(unarmed.lastCueReport.fallbacks[0].actual, 'brace');
  assert.ok(rotDiff(rotTuple(armedShield.group, 'arm_L_upper'), rotTuple(unarmed.group, 'arm_L_upper')) > 0.05);

  // Draw bow succeeds with authorized skill and withdraws cleanly on broken arm or missing bow.
  const bowCue = { sourceId: 'bow:1', startSimMs: 0, endSimMs: 1000, anchorId: null, targetId: null, phase: 'hold', primitive: 'draw_bow' };
  assert.equal(armedBow.animate(0.5, 'idle', { cue: bowCue, nowSimMs: 300, timeline, authorizedSkills: ['bow_projectile'] }), true);
  assert.equal(armedBow.motionState.composition.applied.some(r => r.key === 'draw_bow'), true);
  assert.equal(armedBow.animate(0.6, 'idle', { cue: bowCue, nowSimMs: 400, timeline, authorizedSkills: ['bow_projectile'], brokenParts: ['arm_R'] }), true);
  assert.equal(armedBow.motionState.composition.applied.some(r => r.key === 'draw_bow'), false);
  assert.equal(armedBow.lastCueReport.fallbacks[0].reason, 'broken_limb');
  assert.equal(armedBow.lastCueReport.fallbacks[0].fallbackClip, 'idle');

  // Disallowed weaponClass on zombie does not unlock horn capability and records gap.
  const zombie = families.byCard.zombie;
  const zombieEntry = makeBipedEntry('zombie_disallowed_test', zombie);
  const zombieView = new FamilyVisuals({
    resolveEntry: () => zombieEntry,
    channels,
    wear(itemId, ctx) {
      const p = makeProp(itemId, ctx.channels);
      return { itemId, socketId: 'horn', group: p.group, weaponClass: 'horn', dispose() { p.dispose(); } };
    },
  }).mount(zombie, appearance('z/1', zombie.speciesId, zombie.biomes[0], 0, morphForForm(zombie, 'base', 'z/1'), ['war_horn']), 0);
  t.after(() => zombieView.dispose());
  assert.equal(zombieView.capabilities.primitives.includes('horn'), false);
  assert.ok(zombieView.gaps.some(g => g.scope === 'equipment' && g.reason === 'disallowed_weapon_class'));

  armedHorn.dispose();
  assert.ok(disposed.includes('war_horn'));
});

test('startled donkey stops with refuse cue and relaxes after soothing, with clean expiry and save isolation', t => {
  const donkeySpec = families.domestic.donkey;
  const donkeyEntry = makeQuadEntry('donkey_test', donkeySpec);
  const channels = new SpecialMaterialChannels();
  t.after(() => channels.dispose());
  let annReachable = true;
  const donkeyApp = appearance('donkey/1', 'donkey', donkeySpec.biomes[0], 0, morphForForm(donkeySpec, 'base', 'donkey/1'), []);
  const domesticList = [{ actorId: 'donkey/1', appearance: donkeyApp, pos: POS, alive: true }];
  const players = [{ actorId: 'ann', pos: { x: 1, y: 0, z: 0 }, alive: true }];

  const runtime = new FamilyRuntime({
    familyEntries: [donkeyEntry],
    familyChannels: channels,
    cues: true,
    animalReachable: (_, _pos, target) => target !== 'ann' || annReachable,
    canCare: () => true,
    domesticActors: () => domesticList,
  }, () => 0);
  t.after(() => runtime.dispose());

  const view = runtime.visual(donkeyApp, 0);
  t.after(() => view?.dispose());
  assert.ok(view);

  let seq = 0;
  const apply = (type, payload = {}) => {
    const res = runtime.bonds.apply({ eventId: `ev_${++seq}`, type, actorId: 'donkey/1', payload: { ownerId: 'ann', ...payload } });
    assert.equal(res.ok, true, res.reason);
    return res;
  };

  // Register, tame, recruit, and put to carry work.
  runtime.step(makeFrame({ tick: 1, simMs: 1000 }), players);
  apply('care');
  apply('care');
  apply('tame');
  const req = apply('recruit').events[0].payload.requestId;
  apply('slotResult', { requestId: req, accepted: true, slotId: 'party_1' });
  apply('work', { duty: 'carry' });

  // Wait past care reaction duration so carry cue is active.
  const carryStep = runtime.step(makeFrame({ tick: 2, simMs: 3500 }), players);
  assert.equal(carryStep.domestic.decisions[0].activity, 'carry');
  assert.equal(carryStep.domestic.decisions[0].clip, 'walk');
  assert.equal(carryStep.domestic.decisions[0].cue.primitive, 'pull');

  // Startle donkey -> stops (activity: refuse, clip: idle) with refuse cue.
  apply('startle', { ownerId: null });
  const scareStep1 = runtime.step(makeFrame({ tick: 3, simMs: 3800 }), players);
  const dScare1 = scareStep1.domestic.decisions[0];
  assert.equal(dScare1.activity, 'refuse');
  assert.equal(dScare1.clip, 'idle');
  assert.equal(dScare1.cue.primitive, 'refuse');
  assert.equal(dScare1.cue.startSimMs, 3500);
  assert.equal(dScare1.cue.endSimMs, null);
  assert.equal(runtime.attentionFor('donkey/1').cue.primitive, 'refuse');

  // Next tick preserves startSimMs while still frightened.
  const scareStep2 = runtime.step(makeFrame({ tick: 4, simMs: 4200 }), players);
  assert.equal(scareStep2.domestic.decisions[0].activity, 'refuse');
  assert.equal(scareStep2.domestic.decisions[0].cue.startSimMs, 3500);
  assert.equal(scareStep2.domestic.decisions[0].cue.phase, 'hold');

  assert.equal(view.animate(4.2, 'idle'), true);
  assert.equal(view.motionState.composition.applied.some(r => r.key === 'refuse'), true);
  const refusePose = ['head', 'torso', 'ear_L', 'leg_FL_upper'].map(name => rotTuple(view.group, name));

  // Soothe donkey -> clears frightened and emits relax cue.
  apply('soothe');
  const calmStep = runtime.step(makeFrame({ tick: 5, simMs: 4500 }), players);
  const dCalm = calmStep.domestic.decisions[0];
  assert.equal(dCalm.activity, 'carry');
  assert.equal(dCalm.cue.primitive, 'relax');
  assert.equal(dCalm.cue.targetId, 'ann');
  assert.equal(dCalm.cue.startSimMs, 4200);
  assert.equal(dCalm.cue.endSimMs, 6100);
  assert.equal(runtime.attentionFor('donkey/1').cue.primitive, 'relax');

  // Animate after refuse exit settles (or with resetMotion) to compare refuse vs relax posture.
  assert.equal(view.animate(4.2, 'idle', { resetMotion: true }), true);
  assert.equal(view.motionState.composition.applied.some(r => r.key === 'relax'), true);
  const relaxPose = ['head', 'torso', 'ear_L', 'leg_FL_upper'].map(name => rotTuple(view.group, name));
  const totalDiff = refusePose.reduce((sum, r, i) => sum + rotDiff(r, relaxPose[i]), 0);
  assert.ok(totalDiff > 0.3, `expected refuse vs relax posture diff > 0.3, got ${totalDiff}`);
  assert.ok(allRotationsFinite(view.group));

  // If caretaker becomes unreachable before soothe finishes, cue degrades to look with null targetId.
  annReachable = false;
  const unreachStep = runtime.step(makeFrame({ tick: 6, simMs: 5000 }), players);
  assert.equal(unreachStep.domestic.decisions[0].cue.targetId, null);
  assert.equal(unreachStep.domestic.decisions[0].cue.primitive, 'look');
  annReachable = true;

  // Serialize never persists cues or reactions.
  const save = runtime.serialize();
  assert.equal(JSON.stringify(save).includes('bond:soothe'), false);
  assert.equal(JSON.stringify(save).includes('relax'), false);

  // Past endSimMs (6100), soothe cue expires and normal work resumes.
  const afterStep = runtime.step(makeFrame({ tick: 7, simMs: 6500 }), players);
  assert.equal(afterStep.domestic.decisions[0].cue.primitive, 'pull');

  // Default AnimalBonds (cues: false) still stops startled donkey, omits cue, and stays restore-equal.
  const legacy = new AnimalBonds({
    profiles: families.domestic,
    roll: () => 0,
    canReach: () => true,
    canCare: () => true,
  });
  t.after(() => legacy.dispose());
  legacy.step(makeFrame({ tick: 0, simMs: 0 }), [{ actorId: 'd2', speciesId: 'donkey', pos: POS, alive: true }]);
  legacy.apply({ eventId: 'ls1', type: 'startle', actorId: 'd2', payload: {} });
  const legacyDec = legacy.step(makeFrame({ tick: 1, simMs: 100 }), [{ actorId: 'd2', speciesId: 'donkey', pos: POS, alive: true }]);
  assert.equal(legacyDec.decisions[0].activity, 'refuse');
  assert.equal(legacyDec.decisions[0].clip, 'idle');
  assert.equal(Object.hasOwn(legacyDec.decisions[0], 'cue'), false);
});

test('noteAttention deduplicates same-tick sources, preserves startSimMs, strips private data, and cleans across frames', t => {
  const goblin = families.camps.goblin_scavenger;
  const entry = makeBipedEntry('goblin_attn', goblin);
  const runtime = new FamilyRuntime({ familyEntries: [entry] }, () => 0.5);
  t.after(() => runtime.dispose());

  const f1 = makeFrame({ tick: 1, simMs: 1000, dtMs: 50 });
  runtime.noteAttention(f1, [
    {
      actorId: 'a/1',
      activity: 'guard',
      clip: 'idle',
      cue: {
        sourceId: 'src:shared',
        startSimMs: 900,
        endSimMs: 3000,
        anchorId: 'gate',
        targetId: 'p/1',
        phase: 'hold',
        primitive: 'scan',
        privateState: 'secret_bluff',
        tellKind: 'hidden_twitch',
        lineZh: 'do not leak',
      },
    },
    // Duplicate same-tick sourceId from same batch must be dropped.
    {
      actorId: 'a/1',
      activity: 'listen',
      clip: 'idle',
      cue: { sourceId: 'src:shared', startSimMs: 999, endSimMs: 3000, anchorId: null, targetId: null, phase: 'enter', primitive: 'listen' },
    },
    // Poisoned / accessor / missing sourceId / expired cues must be rejected.
    { actorId: 'a/1', activity: 'guard', clip: 'idle', cue: { startSimMs: 1000, phase: 'hold' } },
    { actorId: 'a/1', activity: 'guard', clip: 'idle', cue: JSON.parse('{"sourceId":"bad","__proto__":{"x":1}}') },
    { actorId: 'a/1', activity: 'guard', clip: 'idle', cue: { sourceId: 'expired:1', startSimMs: 100, endSimMs: 1000, phase: 'exit', primitive: 'nod' } },
  ]);
  const withGetter = { sourceId: 'getter:1' };
  Object.defineProperty(withGetter, 'phase', { enumerable: true, get: () => 'hold' });
  runtime.noteAttention(f1, [
    { actorId: 'a/1', activity: 'guard', clip: 'idle', cue: withGetter },
    // Duplicate across separate same-tick call (e.g. camp after wild) must be dropped.
    { actorId: 'a/1', activity: 'guard', clip: 'idle', cue: { sourceId: 'src:shared', startSimMs: 1000, endSimMs: 3000, anchorId: null, targetId: null, phase: 'hold', primitive: 'look' } },
    // Distinct sourceId on same tick is retained alongside first, with public tellKind allowed.
    { actorId: 'a/1', activity: 'parley_tell', clip: 'idle', cue: { sourceId: 'src:public', startSimMs: 1000, endSimMs: 2000, anchorId: null, targetId: 'p/1', phase: 'hold', primitive: 'glance', isPublic: true, publicEvidence: true, tellKind: 'side_eye' } },
  ]);

  // Legacy attention map still stores string 'guard' / 'listen' (last valid write wins, matching legacy behavior).
  assert.equal(runtime.attention.get('a/1'), 'guard');
  const hint1 = runtime.attentionFor('a/1');
  assert.equal(hint1.cues.length, 2);
  assert.equal(hint1.cues[0].sourceId, 'src:shared');
  assert.equal(hint1.cues[0].startSimMs, 900);
  assert.equal(hint1.cues[0].primitive, 'scan');
  assert.equal(Object.hasOwn(hint1.cues[0], 'privateState'), false);
  assert.equal(Object.hasOwn(hint1.cues[0], 'tellKind'), false);
  assert.equal(Object.hasOwn(hint1.cues[0], 'lineZh'), false);
  assert.equal(hint1.cues[1].sourceId, 'src:public');
  assert.equal(hint1.cues[1].tellKind, 'side_eye');
  assert.ok(Object.isFrozen(hint1) && Object.isFrozen(hint1.cues) && Object.isFrozen(hint1.cues[0]));

  // Paused, dtMs<=0, and stale tick calls do not advance or clear.
  runtime.noteAttention(makeFrame({ tick: 2, simMs: 1500, dtMs: 50, paused: true }), []);
  runtime.noteAttention(makeFrame({ tick: 2, simMs: 1500, dtMs: 0 }), []);
  runtime.noteAttention(makeFrame({ tick: 0, simMs: 500, dtMs: 50 }), []);
  assert.equal(runtime.attentionTick, 1);
  assert.equal(runtime.attentionFor('a/1').cues.length, 2);

  // Next tick preserves original startSimMs (900) for continuing sourceId, expires src:public at 2000.
  runtime.noteAttention(makeFrame({ tick: 2, simMs: 2100, dtMs: 50 }), [
    { actorId: 'a/1', activity: 'guard', clip: 'idle', cue: { sourceId: 'src:shared', startSimMs: 2100, endSimMs: 3000, anchorId: 'gate', targetId: 'p/1', phase: 'hold', primitive: 'scan' } },
    { actorId: 'a/1', activity: 'parley_tell', clip: 'idle', cue: { sourceId: 'src:public', startSimMs: 2100, endSimMs: 2000, anchorId: null, targetId: 'p/1', phase: 'exit', primitive: 'glance' } },
    { actorId: 'a/2', activity: 'guard', clip: 'idle', cue: { sourceId: 'src:two', startSimMs: 2100, endSimMs: null, anchorId: null, targetId: null, phase: 'enter', primitive: 'look' } },
  ]);
  const hint2 = runtime.attentionFor('a/1');
  assert.equal(hint2.cues.length, 1);
  assert.equal(hint2.cues[0].sourceId, 'src:shared');
  assert.equal(hint2.cues[0].startSimMs, 900);
  assert.ok(runtime.attentionFor('a/2'));

  // Death clears actor immediately; interrupted clears actor immediately.
  runtime.noteAttention(makeFrame({ tick: 2, simMs: 2100, dtMs: 50 }), [
    { actorId: 'a/2', activity: 'dead', clip: 'death' },
  ]);
  assert.equal(runtime.attentionFor('a/2'), null);

  // Remounting with changed appearanceHash clears stale attention cues.
  const app1 = appearance('a/1', goblin.speciesId, goblin.biomes[0], 0, '00000000', []);
  const app2 = appearance('a/1', goblin.speciesId, goblin.biomes[0], 0, '00000001', []);
  const v1 = runtime.visual(app1, 0);
  t.after(() => v1?.dispose());
  assert.ok(runtime.attentionFor('a/1'));
  const v2 = runtime.visual(app2, 0);
  t.after(() => v2?.dispose());
  assert.equal(runtime.attentionFor('a/1'), null);

  // Empty next tick clears across frames.
  runtime.noteAttention(makeFrame({ tick: 3, simMs: 2500, dtMs: 50 }), [
    { actorId: 'a/3', activity: 'guard', clip: 'idle' },
  ]);
  assert.equal(runtime.attention.get('a/3'), 'guard');
  runtime.noteAttention(makeFrame({ tick: 4, simMs: 2600, dtMs: 50 }), []);
  assert.equal(runtime.attention.size, 0);
  assert.equal(runtime.attentionCues.size, 0);
});

test('FamilyRuntime gates expansion pools and handles mixed-species camp duties per individual spec', t => {
  const antfolk = families.expansion.wild.antfolk;
  const antSite = {
    id: 'site_ant',
    biomeId: antfolk.biomes[0],
    habitatId: antfolk.family.habitats[0],
    center: POS,
    radiusM: 12,
    capacity: 2,
    anchors: [{ id: 'burrow_1', kind: 'burrow', slots: 2, pos: POS }],
  };
  const antRoster = {
    actors: [{ actorId: 'ant/1', pos: POS, alive: true, hpRatio: 1, parts: [...antfolk.parts], brokenParts: [], availableActions: [...antfolk.availableActions], equippedIds: [] }],
    appearances: [appearance('ant/1', 'antfolk', antfolk.biomes[0], 0, '00000000', [])],
  };

  // Without familyExpansion: rejects expansion wild site and rejects expansion camp duties.
  const legacy = new FamilyRuntime({ wildReachable: () => true }, () => 0.5);
  t.after(() => legacy.dispose());
  assert.throws(() => legacy.wild.mount(antSite, antRoster));

  // Passing profiles without definitions fails closed.
  const noDefs = new FamilyRuntime({
    wildReachable: () => true,
    familyExpansion: { profiles: { ...families.wild, ...families.expansion.wild } },
  }, () => 0.5);
  t.after(() => noDefs.dispose());
  assert.throws(() => noDefs.wild.mount(antSite, antRoster));

  // With familyExpansion enabled (also accepts pre-merged definitions without spurious duplicates).
  const expanded = new FamilyRuntime({
    wildReachable: () => true,
    familyExpansion: {
      profiles: { ...families.wild, ...families.expansion.wild },
      definitions: [...wildDefinitions, ...families.expansion.wildDefinitions],
      camps: families.expansion.camps,
    },
  }, () => 0.5);
  t.after(() => expanded.dispose());
  expanded.wild.mount(antSite, antRoster);
  assert.equal(expanded.hasWildActor('ant/1'), true);

  // Mixed camp: unknown species at index 0, lizardfolk_stalker native, dragonkin with verified residency,
  // and second dragonkin without residency proof (must be excluded).
  const liz = families.camps.lizardfolk_stalker;
  const drake = families.expansion.camps.dragonkin;
  const campBiome = 'swamp';
  const makeCampActor = (actorId, spec) => ({
    actorId,
    pos: POS,
    alive: true,
    hpRatio: 1,
    role: 'sentry',
    parts: [...spec.parts],
    brokenParts: [],
    availableActions: [...spec.availableActions],
    equippedIds: [],
  });
  const roster = {
    spawn: {
      campId: 'camp_marsh',
      center: POS,
      radiusM: 20,
      anchors: [
        { id: 'route_1', kind: 'route', slots: 4, pos: { x: 1, y: 0, z: 0 } },
        { id: 'lookout_1', kind: 'lookout', slots: 2, pos: { x: 2, y: 0, z: 0 } },
        { id: 'command_1', kind: 'command', slots: 1, pos: { x: 0, y: 0, z: 2 } },
        { id: 'reeds_1', kind: 'reeds', slots: 2, pos: { x: -1, y: 0, z: 0 } },
        { id: 'fire_1', kind: 'fire', slots: 4, pos: { x: 0, y: 0, z: 1 } },
      ],
    },
    actors: [
      { actorId: 'c/0_unknown', pos: POS, alive: true, hpRatio: 1, parts: [], brokenParts: [], availableActions: ['idle'], equippedIds: [] },
      makeCampActor('c/1_liz', liz),
      makeCampActor('c/2_drake_ok', drake),
      makeCampActor('c/3_drake_no_proof', drake),
    ],
    appearances: [
      appearance('c/0_unknown', 'nonexistent_species', campBiome, 0, '00000000', []),
      appearance('c/1_liz', liz.speciesId, campBiome, 0, '00000000', []),
      appearance('c/2_drake_ok', drake.speciesId, campBiome, 1, '00000000', []),
      appearance('c/3_drake_no_proof', drake.speciesId, campBiome, 1, '00000000', []),
    ],
    records: [
      { actorId: 'c/1_liz', memory: { state: 'ROUTINE' } },
      { actorId: 'c/2_drake_ok', memory: { state: 'ROUTINE' } },
      { actorId: 'c/3_drake_no_proof', memory: { state: 'ROUTINE' } },
    ],
    identities: [
      {
        actorId: 'c/2_drake_ok',
        residency: {
          verified: true,
          actorId: 'c/2_drake_ok',
          campId: 'camp_marsh',
          fromSpeciesId: liz.speciesId,
          toSpeciesId: drake.speciesId,
          version: 1,
          receiptId: 'rcpt_evo_1',
          lookBiomeId: 'volcanic',
        },
      },
    ],
    selections: [
      { actorId: 'c/2_drake_ok', roleId: 'warrior', tags: ['commander'] },
    ],
  };

  const f = makeFrame({ tick: 1, simMs: 100, day: 1, phase: 'morning' });
  const planned = expanded.duties(roster, f, () => true);
  const ids = planned.map(p => p.actorId).sort();
  assert.deepEqual(ids, ['c/1_liz', 'c/2_drake_ok']);

  // Without familyExpansion, dragonkin is excluded even with residency while native lizardfolk still works.
  const legacyPlanned = legacy.duties(roster, f, () => true);
  assert.deepEqual(legacyPlanned.map(p => p.actorId), ['c/1_liz']);

  // Expansion camp boarfolk works when familyExpansion is true, returns [] when disabled.
  const boar = families.expansion.camps.boarfolk;
  const boarRoster = {
    spawn: { campId: 'camp_boar', center: POS, radiusM: 15, anchors: [{ id: 'route_b', kind: 'route', slots: 2, pos: POS }] },
    actors: [makeCampActor('b/1', boar)],
    appearances: [appearance('b/1', 'boarfolk', boar.biomes[0], 0, '00000000', [])],
    records: [{ actorId: 'b/1', memory: { state: 'ROUTINE' } }],
  };
  assert.deepEqual(legacy.duties(boarRoster, f, () => true), []);
  const expandedBool = new FamilyRuntime({ familyExpansion: true }, () => 0.5);
  t.after(() => expandedBool.dispose());
  assert.equal(expandedBool.duties(boarRoster, f, () => true).length, 1);

  // Invalid familyExpansion fails loudly.
  assert.throws(() => new FamilyRuntime({ familyExpansion: 'yes' }, () => 0.5), TypeError);
});

test('expansion lookTable uses tier defaultForm (bandit), records requested vs actual diff, and honors selection', t => {
  const bandit = families.expansion.camps.bandit;
  const hoodedOnly = {
    id: 'bandit_hooded_only',
    creatureFamily: {
      version: 1,
      id: 'bandit',
      ranks: ['common'],
      forms: ['hooded_dagger'],
      looks: [{ familyId: 'bandit', rank: 'common', specialty: null, form: 'hooded_dagger', regional: null }],
    },
    motionProfile: { archetype: 'biped' },
    availableActions: [...bandit.availableActions],
    createInstance() { return { id: this.id }; },
    buildVisual(ctx) { return buildBipedRig(this.id, bandit, { lodLevel: ctx?.lodLevel ?? 0 }); },
  };
  const calls = [];
  const visuals = new FamilyVisuals({
    resolveEntry(look) {
      calls.push(look);
      return look.form === 'hooded_dagger' ? hoodedOnly : null;
    },
  });
  const maskedApp = appearance('bandit/1', 'bandit', bandit.biomes[0], 0, morphForForm(bandit, 'masked_axe', 'bandit/1'), []);
  const view = visuals.mount(bandit, maskedApp, 0);
  t.after(() => view.dispose());

  assert.deepEqual(calls.map(c => c.form), ['masked_axe', 'hooded_dagger']);
  assert.equal(view.requestedLook.form, 'masked_axe');
  assert.equal(view.look.form, 'hooded_dagger');
  assert.equal(view.lookFallbackReason, 'missing_form_fallback');
  assert.equal(view.group.userData.requestedLook.form, 'masked_axe');
  assert.equal(view.group.userData.familyLook.form, 'hooded_dagger');
  assert.equal(view.group.userData.lookFallbackReason, 'missing_form_fallback');
  assert.ok(view.gaps.some(g => g.scope === 'look' && g.target === 'masked_axe' && g.reason === 'missing_form_fallback'));
  assert.ok(familyCoverage(bandit, [hoodedOnly]).missing.some(r => r.form === 'masked_axe'));

  // boarfolk T1 veteran long_tusks + mud_bristle via selection on FamilyRuntime.visual.
  const boar = families.expansion.camps.boarfolk;
  const boarLook = { familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: 'mud_bristle' };
  const boarEntry = {
    id: 'boar_vet_test',
    creatureFamily: { version: 1, id: 'boarfolk', ranks: ['veteran'], forms: ['long_tusks'], looks: [boarLook] },
    motionProfile: { archetype: 'biped' },
    availableActions: [...boar.availableActions],
    createInstance() { return { id: this.id }; },
    buildVisual(ctx) { return buildBipedRig(this.id, boar, { lodLevel: ctx?.lodLevel ?? 0 }); },
  };
  const gapsReported = [];
  const runtime = new FamilyRuntime({
    familyEntries: [boarEntry],
    onFamilyGap: (id, msg, detail) => gapsReported.push({ id, msg, detail }),
  }, () => 0.5);
  t.after(() => runtime.dispose());
  const boarApp = appearance('boar/1', 'boarfolk', boar.biomes[0], 1, '00000000', []);
  const boarView = runtime.visual(boarApp, 0, { actorId: 'boar/1', form: 'long_tusks', regional: 'mud_bristle' });
  t.after(() => boarView?.dispose());
  assert.deepEqual(boarView.look, boarLook);
  assert.equal(boarView.lookFallbackReason, null);

  // dragonkin cross-biome residency uses selection.lookBiomeId without changing appearance.biomeId.
  const drake = families.expansion.camps.dragonkin;
  const drakeLook = { familyId: 'dragonkin', rank: 'common', specialty: null, form: 'base', regional: null };
  const drakeEntry = {
    id: 'drake_res_test',
    creatureFamily: { version: 1, id: 'dragonkin', ranks: ['common'], forms: ['base'], looks: [drakeLook] },
    motionProfile: { archetype: 'biped' },
    availableActions: [...drake.availableActions],
    createInstance() { return { id: this.id }; },
    buildVisual(ctx) { return buildBipedRig(this.id, drake, { lodLevel: ctx?.lodLevel ?? 0 }); },
  };
  const drakeView = new FamilyVisuals({ resolveEntry: () => drakeEntry }).mount(
    drake,
    appearance('drake/1', 'dragonkin', 'swamp', 0, '00000000', []),
    0,
    { lookBiomeId: 'volcanic' },
  );
  t.after(() => drakeView.dispose());
  assert.deepEqual(drakeView.look, drakeLook);

  // snow_leopard tier 2 (null slot) fails closed with missing_tier_slot reason.
  const leopard = families.expansion.wild.snow_leopard;
  assert.throws(
    () => new FamilyVisuals({ resolveEntry: () => null }).mount(
      leopard,
      appearance('leo/1', 'snow_leopard', leopard.biomes[0], 2, '00000000', []),
      0,
    ),
    err => err.reason === 'missing_tier_slot',
  );

  // Unresolved look through FamilyRuntime.visual returns null and reports structured reason.
  assert.equal(runtime.visual(appearance('boar/missing', 'boarfolk', boar.biomes[0], 0, '00000000', []), 0), null);
  assert.equal(gapsReported.at(-1).detail.reason, 'missing_model');
});

test('only driver-verified capabilities are published across dual LOD, clones, unarticulated handles, and legacy garments', t => {
  const goblin = families.camps.goblin_scavenger;
  const channels = new SpecialMaterialChannels();
  t.after(() => channels.dispose());
  const builtHandles = [];
  const drivers = [];
  const fullEntry = makeBipedEntry('goblin_lod_test', goblin);
  const visuals = new FamilyVisuals({
    resolveEntry: () => fullEntry,
    channels,
    build(entry, ctx) {
      const h = entry.buildVisual(ctx);
      const origBind = h.bindMotion;
      h.bindMotion = (...args) => {
        const d = origBind(...args);
        drivers.push(d);
        return d;
      };
      builtHandles.push(h);
      return h;
    },
    wear(itemId) {
      // Static legacy garment WITH a dispose function (must still be rejected and disposed once).
      return {
        id: itemId,
        category: 'garment',
        garmentMeta: { slot: 'cloak_backpiece' },
        dispose() { legacyGarmentDisposals += 1; },
      };
    },
  });
  let legacyGarmentDisposals = 0;

  // Dual LOD (0 and 1) and two independent instances sharing channels.
  const lod0 = visuals.mount(goblin, appearance('g/lod0', goblin.speciesId, goblin.biomes[0], 0, '00000000', ['static_cloak']), 0);
  const lod1 = visuals.mount(goblin, appearance('g/lod1', goblin.speciesId, goblin.biomes[0], 0, '00000000', []), 1);
  t.after(() => { lod0.dispose(); lod1.dispose(); });

  assert.equal(lod0.capabilities.lod, 0);
  assert.equal(lod0.capabilities.lodStep, 1);
  assert.equal(lod1.capabilities.lod, 1);
  assert.equal(lod1.capabilities.lodStep, 2);
  assert.equal(builtHandles[0].lodStep, 1);
  assert.equal(builtHandles[1].lodStep, 2);
  assert.equal(legacyGarmentDisposals, 1);
  assert.equal(lod0.missingEquipment.length, 1);
  assert.equal(lod0.missingEquipment[0].code, 'static_legacy_garment');
  assert.ok(lod0.gaps.some(g => g.reason === 'static_legacy_garment'));

  // Independent overlay states and steady-state compileCount delta === 0, root position locked.
  const d0 = drivers[0];
  const d1 = drivers[1];
  const compileBefore = d0.compileCount;
  const cueA = { sourceId: 'sig:a', startSimMs: 0, endSimMs: 2000, anchorId: null, targetId: null, phase: 'hold', primitive: 'signal' };
  const cueB = { sourceId: 'scan:b', startSimMs: 0, endSimMs: 2000, anchorId: null, targetId: null, phase: 'hold', primitive: 'scan' };
  lod0.animate(0.5, 'idle', { cue: cueA, nowSimMs: 500 });
  lod1.animate(0.5, 'idle', { cue: cueB, nowSimMs: 500 });
  lod0.animate(0.6, 'idle', { cue: cueA, nowSimMs: 600 });
  assert.equal(d0.compileCount, compileBefore);
  assert.equal(lod0.motionState.composition.applied.some(r => r.key === 'signal'), true);
  assert.equal(lod1.motionState.composition.applied.some(r => r.key === 'scan'), true);
  assert.equal(lod1.motionState.composition.applied.some(r => r.key === 'signal'), false);
  assert.deepEqual(lod0.group.position.toArray(), [0, 0, 0]);
  assert.deepEqual(lod1.group.position.toArray(), [0, 0, 0]);

  // Armless rig cannot claim signal/horn/equipment slots and reports driver_rejected_action when driver drops exclusive.
  const armlessEntry = makeBipedEntry('goblin_armless', goblin, { rig: { withArms: false }, sockets: [] });
  const armlessView = new FamilyVisuals({ resolveEntry: () => armlessEntry, channels }).mount(
    goblin,
    appearance('g/armless', goblin.speciesId, goblin.biomes[0], 0, '00000000', []),
    0,
  );
  t.after(() => armlessView.dispose());
  assert.equal(armlessView.capabilities.primitives.includes('signal'), false);
  assert.equal(armlessView.capabilities.equipmentSlots.main_hand.bound, false);
  armlessView.animate(0.5, 'idle', { cue: cueA, nowSimMs: 500 });
  assert.equal(armlessView.motionState.composition.applied.some(r => r.key === 'signal'), false);
  assert.equal(armlessView.lastCueReport.fallbacks[0].requested, 'signal');

  // Unarticulated native Three handle (no bindMotion / no driver) claims zero primitives or implementations.
  let nativeDisposed = 0;
  const nativeEntry = {
    id: 'goblin_unarticulated',
    creatureFamily: { version: 1, id: 'goblin', ranks: [...goblin.family.ranks], forms: ['base'] },
    motionProfile: { archetype: 'biped' },
    availableActions: [...goblin.availableActions],
    buildVisual(ctx) {
      const p = makeProp('shell', ctx.channels);
      return {
        group: p.group,
        availableActions: [...goblin.availableActions],
        animate() {},
        dispose() { nativeDisposed += 1; p.dispose(); },
      };
    },
  };
  const nativeView = new FamilyVisuals({ resolveEntry: () => nativeEntry, channels }).mount(
    goblin,
    appearance('g/native', goblin.speciesId, goblin.biomes[0], 0, morphForForm(goblin, 'base', 'g/native'), []),
    0,
  );
  assert.equal(nativeView.capabilities.hasDriver, false);
  assert.deepEqual(nativeView.capabilities.primitives, []);
  assert.deepEqual(nativeView.capabilities.implementations, []);
  assert.equal(nativeView.animate(0.5, 'idle', { cue: cueA }), true);
  assert.equal(nativeView.lastCueReport.fallbacks[0].reason, 'no_motion_driver');
  nativeView.dispose();
  nativeView.dispose();
  assert.equal(nativeDisposed, 1);
  assert.equal(nativeView.disposed, true);
  assert.equal(nativeView.animate(0.6, 'idle'), false);

  // Driver rejecting an exclusive action and narrowing availableActions publishes only confirmed capabilities.
  const exclBindings = compileBodyBindings([
    { id: 'excl_test', familyId: 'goblin', actions: [{ id: 'dropped_move', baseClip: 'idle', requiredJoints: ['head'] }] },
  ]);
  const narrowView = new FamilyVisuals({
    resolveEntry: () => fullEntry,
    channels,
    bodyBindings: exclBindings,
    build(entry, ctx) {
      const h = entry.buildVisual(ctx);
      h.bindMotion = () => ({
        handle: { availableActions: ['idle', 'walk'] },
        actionBindings: new Map(),
        capabilities: Object.freeze({ availableActions: Object.freeze(['idle', 'walk']) }),
        setBodyBinding() {},
        update() { return true; },
        dispose() {},
      });
      return h;
    },
  }).mount(goblin, appearance('g/narrow', goblin.speciesId, goblin.biomes[0], 0, '00000000', []), 0);
  t.after(() => narrowView.dispose());
  assert.deepEqual(narrowView.availableActions, ['idle', 'walk']);
  assert.equal(narrowView.availableActions.includes('dropped_move'), false);
  assert.ok(narrowView.gaps.some(g => g.scope === 'action' && g.target === 'dropped_move' && g.reason === 'driver_rejected_action'));

  // Disposing lod0 leaves lod1 and shared channels alive.
  const jawMesh0 = lod0.group.getObjectByName('jaw').children[0];
  let matDisposed = 0;
  jawMesh0.material.addEventListener('dispose', () => { matDisposed += 1; });
  lod0.dispose();
  lod0.dispose();
  assert.equal(builtHandles[0].disposed, true);
  assert.equal(d0.disposed, true);
  assert.equal(builtHandles[1].disposed, false);
  assert.equal(d1.disposed, false);
  assert.equal(matDisposed, 0);
  assert.equal(lod1.animate(0.8, 'walk'), true);
  lod1.dispose();
  assert.equal(matDisposed, 0);
  channels.dispose();
  assert.equal(matDisposed, 1);
});

test('parley_tell without publicEvidence is rejected and WildernessStream existing call path stays compatible', t => {
  const goblin = families.camps.goblin_scavenger;
  const entry = makeBipedEntry('goblin_ws', goblin);
  const channels = new SpecialMaterialChannels();
  t.after(() => channels.dispose());
  const view = new FamilyVisuals({ resolveEntry: () => entry, channels }).mount(
    goblin,
    appearance('g/p', goblin.speciesId, goblin.biomes[0], 0, '00000000', []),
    0,
  );
  t.after(() => view.dispose());

  // Unverified parley_tell glance is rejected and degrades to neutral parley (no leak of private bluff).
  view.animate(0.5, 'idle', {
    activity: 'parley_tell',
    cue: { sourceId: 'pt:1', startSimMs: 0, endSimMs: 2000, anchorId: null, targetId: 'hero', phase: 'hold', primitive: 'glance', isPublic: false, tellKind: 'bluff' },
    nowSimMs: 500,
  });
  assert.equal(view.motionState.composition.applied.some(r => r.key === 'glance'), false);
  assert.equal(view.lastCueReport.fallbacks[0].reason, 'missing_public_evidence');
  assert.equal(view.lastCueReport.fallbacks[0].actual, 'parley');

  // Public parley_tell without spatial targetLocal rejects with missing_target; with targetLocal succeeds.
  view.animate(0.8, 'idle');
  view.animate(1.2, 'idle', {
    activity: 'parley_tell',
    cue: { sourceId: 'pt:no_pos', startSimMs: 1000, endSimMs: 2000, anchorId: null, targetId: 'hero', phase: 'hold', primitive: 'glance', isPublic: true, publicEvidence: true, tellKind: 'side_eye' },
    nowSimMs: 1200,
  });
  assert.equal(view.motionState.composition.applied.some(r => r.key === 'glance'), false);
  assert.equal(view.lastCueReport.fallbacks[0].reason, 'missing_target');

  view.animate(1.3, 'idle', {
    activity: 'parley_tell',
    targetLocal: [1.5, 0, 1],
    cue: { sourceId: 'pt:2', startSimMs: 1000, endSimMs: 2000, anchorId: null, targetId: 'hero', phase: 'hold', primitive: 'glance', isPublic: true, publicEvidence: true, tellKind: 'side_eye' },
    nowSimMs: 1300,
  });
  assert.equal(view.motionState.composition.applied.some(r => r.key === 'glance'), true);

  // Cue omitting explicit primitive resolves its primitive through activityMatrix (goblin chat listener -> nod).
  view.animate(1.5, 'idle');
  view.animate(1.9, 'idle', {
    activity: 'chat',
    targetLocal: [0, 0, 1.5],
    cue: { sourceId: 'chat:1', startSimMs: 1800, endSimMs: 3000, anchorId: 'fire_1', targetId: 'g/speaker', phase: 'hold', socialRole: 'listener' },
    nowSimMs: 1900,
  });
  assert.equal(view.motionState.composition.applied.some(r => r.key === 'nod'), true);

  // WildernessStream compatibility (step, noteAttention, visual, animate, remove).
  const game = {
    seed: 11,
    combat: { inCombat: false },
    worldEntities: [],
    party: [{ position: new THREE.Vector3() }],
    _spawnUnitEntity(unit) {
      const ent = { id: unit.id, unit, mesh: new THREE.Group() };
      this.worldEntities.push(ent);
      return ent;
    },
  };
  const stream = new WildernessStream(game, {
    familyEntries: [entry],
    familyChannels: channels,
    makeMonster: () => ({ maxHp: 10, position: new THREE.Vector3() }),
  });
  t.after(() => stream.dispose());
  const a = appearance('ws/g1', goblin.speciesId, goblin.biomes[0], 0, '00000000', []);
  stream.spawn({
    actorId: a.actorId,
    appearance: a,
    hpRatio: 1,
    availableActions: [...goblin.availableActions],
    parts: [...goblin.parts],
    brokenParts: [],
    equippedIds: [],
  });
  assert.equal(game.worldEntities.length, 1);
  assert.ok(game.worldEntities[0].campVisual);
  stream.population.noteAttention(makeFrame({ tick: 1, simMs: 100, dtMs: 50 }), [
    { actorId: a.actorId, activity: 'guard', clip: 'idle', cue: { sourceId: 'ws:c1', startSimMs: 100, endSimMs: 1000, anchorId: null, targetId: null, phase: 'hold', primitive: 'scan' } },
  ]);
  stream.animate(0.016, 0.2, []);
  assert.equal(game.worldEntities[0].campVisual.motionState.composition.applied.some(r => r.key === 'scan'), true);
  stream.remove(a.actorId);
  assert.equal(game.worldEntities.length, 0);
});
