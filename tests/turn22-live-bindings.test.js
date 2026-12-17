/**
 * @file tests/turn22-live-bindings.test.js
 * WP-22N verification suite (AC2): unified live socket and appendage chain
 * evidence across raw handles, bindMotion clones, CreatureMotionDriver, and
 * FamilyVisuals mounts.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import * as driverMod from '../src/core/creature_motion/CreatureMotionDriver.js';
import * as visualsMod from '../src/core/creature_motion/FamilyVisuals.js';
import { rig } from '../src/core/VoxelV3RigKernel.js';
import { SpecialMaterialChannels } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { familyBindings } from '../src/core/creature_motion/FamilyBindings.js';
import { readSocketBindings } from '../src/core/creature_motion/SocketBindings.js';
import { resolveAppendages } from '../src/core/creature_motion/AppendageChains.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { familyLook } from '../src/ai/ecology/FamilyProfile.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';

const { CreatureMotionDriver } = driverMod;
const { FamilyVisuals } = visualsMod;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOTION_DIR = path.resolve(__dirname, '../src/core/creature_motion');
const compiledFamilyBindings = compileBodyBindings(familyBindings);

const unitBox = (g) => {
  g.set(0, 0, 0, 0x8b6239);
  g.set(1, 0, 0, 0x8b6239);
};

function makeTimeline(elapsedMs = 300) {
  return Object.freeze({
    startMs: 0,
    activeAtMs: 160,
    recoverAtMs: 700,
    endMs: 1000,
    elapsedMs,
  });
}

function makeProp(name, channels) {
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.1, 0.1),
    channels ? channels.get('opaque_voxel') : new THREE.MeshBasicMaterial(),
  );
  mesh.name = name;
  group.add(mesh);
  return {
    group,
    dispose() {
      mesh.geometry.dispose();
      if (!channels) mesh.material.dispose();
    },
  };
}

function buildHierarchyFromHandle(handle) {
  const group = new THREE.Group();
  const nodes = new Map();
  const raw = Array.isArray(handle.joints) ? handle.joints : Object.values(handle.joints);
  for (const j of raw) {
    const obj = new THREE.Group();
    obj.name = j.name;
    if (j.pivotLocal) obj.position.set(j.pivotLocal.x, j.pivotLocal.y, j.pivotLocal.z);
    nodes.set(j.name, obj);
  }
  for (const j of raw) {
    const obj = nodes.get(j.name);
    if (j.parentId && nodes.has(j.parentId)) nodes.get(j.parentId).add(obj);
    else group.add(obj);
  }
  return { group, nodes };
}

function buildBipedHandle(id = 't22n_biped', { withDna = true, withEars = false, withArms = true, availableActions } = {}) {
  const opts = {
    ...(withDna ? { motionProfile: { archetype: 'biped', strideHz: 1.2, idle: 'guard' } } : {}),
    ...(availableActions ? { availableActions } : {}),
  };
  const r = rig(id, 0.05, 'biped', {}, opts);
  r.bone('root', null, [0, 0, 0]);
  r.bone('pelvis', 'root', [0, 14, 0], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('torso', 'pelvis', [0, 20, 0], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('neck_0', 'torso', [0, 25, 0], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('head', 'neck_0', [0, 28, 0], [2, 2, 2], [0, 0, 0], unitBox);
  r.bone('jaw', 'head', [0, 27, 2], [2, 2, 2], [0, 0, 0], unitBox);
  if (withEars) {
    r.bone('ear_L', 'head', [-2, 30, 0], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone('ear_R', 'head', [2, 30, 0], [2, 2, 2], [0, 0, 0], unitBox);
  }
  if (withArms) {
    for (const [side, sx] of [['L', -4], ['R', 4]]) {
      r.bone(`arm_${side}_upper`, 'torso', [sx, 23, 0], [2, 2, 2], [0, 0, 0], unitBox);
      r.bone(`arm_${side}_lower`, `arm_${side}_upper`, [sx, 17, 0], [2, 2, 2], [0, 0, 0], unitBox);
    }
  }
  for (const [side, sx] of [['L', -2], ['R', 2]]) {
    r.bone(`leg_${side}_upper`, 'pelvis', [sx, 12, 0], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone(`leg_${side}_lower`, `leg_${side}_upper`, [sx, 6, 0], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone(`foot_${side}`, `leg_${side}_lower`, [sx, 1, 0], [2, 2, 2], [0, 0, 0], unitBox);
  }
  return r.complete();
}

function buildCrabHandle(id = 't22n_crab', { mode = 'quad', withLegs = true, availableActions } = {}) {
  const r = rig(id, 0.05, 'crustacean_arachnid', {}, {
    motionProfile: { archetype: 'crustacean_arachnid', strideHz: 1.5, idle: 'forage' },
    ...(availableActions ? { availableActions } : {}),
  });
  r.bone('root', null, [0, 0, 0]);
  r.bone('torso', 'root', [0, 8, 0], [4, 2, 4], [2, 1, 2], unitBox);
  r.bone('head', 'torso', [0, 9, 3], [2, 2, 2], [1, 1, 1], unitBox);
  if (mode === 'quad') {
    r.bone('pincer_L_base', 'torso', [-4, 8, 2], [2, 2, 2], [1, 1, 1], unitBox);
    r.bone('pincer_L_tip', 'pincer_L_base', [-6, 8, 4], [2, 2, 2], [1, 1, 1], unitBox);
    r.bone('pincer_R_base', 'torso', [4, 8, 2], [2, 2, 2], [1, 1, 1], unitBox);
    r.bone('pincer_R_tip', 'pincer_R_base', [6, 8, 4], [2, 2, 2], [1, 1, 1], unitBox);
    r.bone('antenna_L', 'head', [-1, 11, 4], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone('antenna_R', 'head', [1, 11, 4], [2, 2, 2], [0, 0, 0], unitBox);
  } else if (mode === 'tri') {
    r.bone('tentacle_1_a', 'torso', [-3, 8, 3], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone('tentacle_1_b', 'tentacle_1_a', [-5, 8, 5], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone('tentacle_2_a', 'torso', [0, 8, 4], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone('tentacle_3_a', 'torso', [3, 8, 3], [2, 2, 2], [0, 0, 0], unitBox);
    r.bone('tentacle_3_b', 'tentacle_3_a', [5, 8, 5], [2, 2, 2], [0, 0, 0], unitBox);
  }
  if (withLegs) {
    for (const [side, sx] of [['L', -3], ['R', 3]]) {
      r.bone(`leg_F${side}_upper`, 'torso', [sx, 6, 1], [2, 2, 2], [0, 0, 0], unitBox);
      r.bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [sx, 2, 1], [2, 2, 2], [0, 0, 0], unitBox);
      r.bone(`leg_B${side}_upper`, 'torso', [sx, 6, -2], [2, 2, 2], [0, 0, 0], unitBox);
      r.bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [sx, 2, -2], [2, 2, 2], [0, 0, 0], unitBox);
    }
  }
  return r.complete();
}

function buildSerpentineHandle(id = 't22n_plant', { rooted = false, availableActions } = {}) {
  const opts = {
    motionProfile: { archetype: 'serpentine', rooted, strideHz: 0.9, idle: 'coil' },
    ...(availableActions ? { availableActions } : {}),
  };
  const r = rig(id, 0.05, 'serpentine', { rooted }, opts);
  r.bone('root', null, [0, 0, 0]);
  r.bone('torso', 'root', [0, 4, 0], [3, 3, 3], [1, 0, 1], unitBox);
  r.bone('spine_1', 'torso', [0, 8, 0], [2, 3, 2], [1, 0, 1], unitBox);
  r.bone('spine_2', 'spine_1', [0, 12, 0], [2, 3, 2], [1, 0, 1], unitBox);
  r.bone('neck_0', 'spine_2', [0, 16, 0], [2, 2, 2], [1, 0, 1], unitBox);
  r.bone('head', 'neck_0', [0, 19, 1], [3, 3, 3], [1, 0, 1], unitBox);
  r.bone('jaw', 'head', [0, 18, 3], [2, 2, 2], [1, 0, 0], unitBox);
  return r.complete();
}

function buildFloatingHandle(id = 't22n_wisp', { availableActions } = {}) {
  const opts = {
    motionProfile: { archetype: 'floating_ethereal', strideHz: 0.5, idle: 'perch' },
    ...(availableActions ? { availableActions } : {}),
  };
  const r = rig(id, 0.05, 'floating_ethereal', {}, opts);
  r.bone('root', null, [0, 0, 0]);
  r.bone('core', 'root', [0, 12, 0], [3, 3, 3], [1, 1, 1], unitBox);
  r.bone('shard_L', 'core', [-5, 14, 0], [2, 2, 2], [1, 1, 1], unitBox);
  r.bone('shard_R', 'core', [5, 14, 0], [2, 2, 2], [1, 1, 1], unitBox);
  return r.complete();
}

function findSpec(key) {
  return families.byCard[key] ?? families.profiles[key] ?? families.expansion?.byCard?.[key] ?? families.expansion?.profiles?.[key] ?? null;
}

function morphForForm(spec, form, actorId = 'a/1', tier = 0) {
  for (let i = 0; i < 128; i += 1) {
    const hash = i.toString(16).padStart(8, '0');
    if (familyLook(spec, appearance(actorId, spec.speciesId, spec.biomes[0], tier, hash, [])).form === form) return hash;
  }
  return '00000000';
}

function rotDiff(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

test('WP-22N export budget, direct B imports, and zero static cycles', () => {
  assert.deepEqual(Object.keys(driverMod).sort(), ['CreatureMotionDriver']);
  assert.deepEqual(Object.keys(visualsMod).sort(), ['FamilyVisuals']);

  const readImports = (file) => {
    const src = fs.readFileSync(path.join(MOTION_DIR, file), 'utf8');
    const clean = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    return [...clean.matchAll(/^\s*import\s+[^'"]*from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]).sort();
  };

  const driverImports = readImports('CreatureMotionDriver.js');
  assert.ok(driverImports.includes('./SocketBindings.js'));
  assert.ok(driverImports.includes('./AppendageChains.js'));
  assert.ok(readImports('FamilyVisuals.js').includes('./SocketBindings.js'));

  const files = fs.readdirSync(MOTION_DIR).filter((f) => f.endsWith('.js'));
  const graph = new Map();
  for (const file of files) {
    graph.set(file, readImports(file).filter((s) => s.startsWith('./') && s.endsWith('.js')).map((s) => s.slice(2)));
  }
  const state = new Map();
  const visit = (node, trail) => {
    const st = state.get(node) ?? 0;
    if (st === 1) assert.fail(`static cycle: ${[...trail, node].join(' -> ')}`);
    if (st === 2) return;
    state.set(node, 1);
    for (const next of graph.get(node) ?? []) visit(next, [...trail, node]);
    state.set(node, 2);
  };
  for (const file of files) visit(file, []);
});

test('two clones from one source isolate live Map/dict sockets, swap in place, reject cross-clone/rootless/getters', (t) => {
  const source = buildBipedHandle('exemplar_guard', { withDna: false });
  t.after(() => { if (!source.disposed) source.dispose(); });

  const scene = new THREE.Scene();
  const rigA = buildHierarchyFromHandle(source);
  const rigB = buildHierarchyFromHandle(source);
  scene.add(rigA.group, rigB.group);

  const hornNodeA = new THREE.Object3D();
  hornNodeA.name = 'horn_grip_a';
  rigA.nodes.get('arm_R_lower').add(hornNodeA);
  const shieldNodeA = new THREE.Object3D();
  shieldNodeA.name = 'shield_grip_a';
  rigA.nodes.get('arm_L_lower').add(shieldNodeA);

  const hornNodeB = new THREE.Object3D();
  hornNodeB.name = 'horn_grip_b';
  rigB.nodes.get('arm_R_lower').add(hornNodeB);
  const shieldNodeB = new THREE.Object3D();
  shieldNodeB.name = 'shield_grip_b';
  rigB.nodes.get('arm_L_lower').add(shieldNodeB);

  // Shared Map containing only rigA's node grants horn to cloneA only, never cloneB.
  source.sockets = new Map([['horn', hornNodeA]]);
  const cloneA = source.bindMotion(rigA.group, { archetype: 'biped' }, 'same_id');
  const cloneB = source.bindMotion(rigB.group, { archetype: 'biped' }, 'same_id');
  t.after(() => { cloneA.dispose(); cloneB.dispose(); });
  assert.deepEqual([...cloneA.capabilities.sockets], ['horn']);
  assert.deepEqual([...cloneB.capabilities.sockets], []);
  assert.ok(cloneB.capabilities.socketDiagnostics.some((g) => g.target === 'horn' && g.reason === 'detached_socket'));

  // Distinct live Maps: cloneA holds horn, cloneB holds shield_l.
  const mapA = new Map([['horn', hornNodeA]]);
  const mapB = new Map([['shield_l', shieldNodeB]]);
  cloneA.handle.sockets = mapA;
  cloneB.handle.sockets = mapB;

  const hornCtx = { equipment: ['horn'], publicEvidence: true };
  const shieldCtx = { equipment: ['shield'], authorizedSkills: ['guard_parry'], timeline: makeTimeline(300) };

  assert.equal(cloneA.resolveAction('horn', hornCtx).ok, true);
  assert.equal(cloneA.resolveAction('guard_shield', shieldCtx).reason, 'missing_socket');
  assert.equal(cloneB.resolveAction('guard_shield', shieldCtx).ok, true);
  assert.equal(cloneB.resolveAction('horn', hornCtx).reason, 'missing_socket');

  // Execute both and confirm steady-state compileCount stays flat across 30 frames.
  cloneA.update(0.5, 'idle', { overlays: [{ key: 'horn', phase: 'hold', u: 0.5, ...hornCtx }] });
  cloneB.update(0.5, 'idle', { overlays: [{ key: 'guard_shield', ...shieldCtx }] });
  assert.equal(cloneA.motionState.composition.applied[0]?.key, 'horn');
  assert.equal(cloneB.motionState.composition.applied[0]?.key, 'guard_shield');
  const armLBeforeA = rigA.nodes.get('arm_L_upper').rotation.clone();
  const armLBeforeB = rigB.nodes.get('arm_L_upper').rotation.clone();

  const cA0 = cloneA.compileCount;
  const cB0 = cloneB.compileCount;
  for (let i = 1; i <= 30; i += 1) {
    cloneA.update(0.5 + i * 0.02, 'idle', { overlays: [{ key: 'horn', phase: 'hold', u: 0.5, ...hornCtx }] });
    cloneB.update(0.5 + i * 0.02, 'idle', { overlays: [{ key: 'guard_shield', ...shieldCtx }] });
  }
  assert.equal(cloneA.compileCount, cA0);
  assert.equal(cloneB.compileCount, cB0);

  // In-place Map replacement on cloneA switches cloneA to shield_l without touching cloneB.
  mapA.delete('horn');
  mapA.set('shield_l', shieldNodeA);
  assert.equal(cloneA.resolveAction('horn', hornCtx).reason, 'missing_socket');
  assert.equal(cloneA.resolveAction('guard_shield', shieldCtx).ok, true);
  assert.equal(cloneA.compileCount, cA0 + 1);
  assert.equal(cloneB.compileCount, cB0);

  cloneA.clearOverlays();
  cloneA.update(1.2, 'idle', { overlays: [{ key: 'guard_shield', ...shieldCtx }] });
  cloneB.update(1.2, 'idle', { overlays: [{ key: 'guard_shield', ...shieldCtx }] });
  assert.equal(cloneA.motionState.composition.applied[0]?.key, 'guard_shield');
  assert.ok(rotDiff(rigA.nodes.get('arm_L_upper').rotation, armLBeforeA) > 0.05);
  assert.ok(rotDiff(rigB.nodes.get('arm_L_upper').rotation, armLBeforeB) < 0.05);
  assert.equal(cloneB.resolveAction('horn', hornCtx).reason, 'missing_socket');

  // Cross-clone node even inside the same THREE.Scene is rejected as detached_socket.
  cloneA.handle.sockets = new Map([['horn', hornNodeB]]);
  assert.deepEqual([...cloneA.capabilities.sockets], []);
  assert.ok(cloneA.capabilities.socketDiagnostics.some((g) => g.target === 'horn' && g.reason === 'detached_socket'));

  // Detaching shieldNodeB from its parent bone invalidates cloneB without mutating mapB.
  const cB1 = cloneB.compileCount;
  rigB.nodes.get('arm_L_lower').remove(shieldNodeB);
  assert.equal(cloneB.resolveAction('guard_shield', shieldCtx).reason, 'missing_socket');
  assert.equal(cloneB.compileCount, cB1 + 1);
  assert.ok(cloneB.capabilities.socketDiagnostics.some((g) => g.target === 'shield_l' && g.reason === 'detached_socket'));

  // Plain-object dict supports in-place mutation and rejects getter properties with 0 getter hits.
  let getterHits = 0;
  const dictA = { horn: hornNodeA };
  cloneA.handle.sockets = dictA;
  assert.deepEqual([...cloneA.capabilities.sockets], ['horn']);
  const cADict = cloneA.compileCount;
  for (let i = 1; i <= 10; i += 1) cloneA.update(2.0 + i * 0.02, 'idle');
  assert.equal(cloneA.compileCount, cADict);

  Object.defineProperty(dictA, 'trap', {
    enumerable: true,
    get() {
      getterHits += 1;
      return shieldNodeA;
    },
  });
  assert.deepEqual([...cloneA.capabilities.sockets], ['horn']);
  assert.equal(getterHits, 0);
  assert.equal(cloneA.compileCount, cADict + 1);
  assert.ok(cloneA.capabilities.socketDiagnostics.some((g) => g.target === 'trap' && g.reason === 'invalid_live_sockets'));

  delete dictA.horn;
  assert.deepEqual([...cloneA.capabilities.sockets], []);
  assert.equal(cloneA.compileCount, cADict + 2);

  // Descriptor object inside plain dict is rejected as invalid_live_sockets.
  cloneA.handle.sockets = { horn: { socketId: 'horn', parentBoneId: 'head' } };
  assert.deepEqual([...cloneA.capabilities.sockets], []);
  assert.ok(cloneA.capabilities.socketDiagnostics.some((g) => g.target === 'horn' && g.reason === 'invalid_live_sockets'));

  // Renamed bone pivot still maps via joint.object3D identity.
  const headPivot = rigA.nodes.get('head');
  headPivot.name = 'custom_renamed_head';
  const crownNode = new THREE.Object3D();
  headPivot.add(crownNode);
  cloneA.handle.sockets = new Map([['horn', crownNode]]);
  assert.deepEqual([...cloneA.capabilities.sockets], ['horn']);
  assert.equal(cloneA.resolveAction('horn', hornCtx).ok, true);

  // No-DNA VoxelV3RigKernel proxy reads live sockets getter cleanly: rootless returns [], binding joint.object3D resolves tree root.
  const rawRig = buildHierarchyFromHandle(source);
  const rawHorn = new THREE.Object3D();
  rawRig.nodes.get('head').add(rawHorn);
  source.sockets = new Map([['horn', rawHorn]]);
  assert.deepEqual([...source.capabilities.sockets], [], 'rootless no-DNA handle must not claim live sockets');
  for (const [name, j] of Object.entries(source.joints)) j.object3D = rawRig.nodes.get(name);
  assert.deepEqual([...source.capabilities.sockets], ['horn']);
  assert.equal(source.resolveAction('horn', hornCtx).ok, true);

  // DNA VoxelV3RigKernel handle (direct handle without proxy) reads handle.group directly and rejects rootless live claims.
  const dnaSource = buildBipedHandle('exemplar_dna_guard', { withDna: true });
  t.after(() => dnaSource.dispose());
  const dnaRig = buildHierarchyFromHandle(dnaSource);
  const dnaHorn = new THREE.Object3D();
  dnaRig.nodes.get('head').add(dnaHorn);
  dnaSource.sockets = new Map([['horn', dnaHorn]]);
  assert.deepEqual([...dnaSource.capabilities.sockets], [], 'rootless DNA handle must not claim live sockets');
  dnaSource.group = dnaRig.group;
  assert.deepEqual([...dnaSource.capabilities.sockets], ['horn']);
  assert.equal(dnaSource.resolveAction('horn', hornCtx).ok, true);

  // Disposing source leaves cloneA alive and marks disposed source live sockets invalid.
  source.dispose();
  assert.equal(source.animate(3.0, 'idle'), false);
  assert.equal(cloneA.update(3.0, 'idle'), true);
});

test('descriptor arrays, bad containers, numeric keys, duplicates, and real fam_ice_elemental_elite reject cleanly', async (t) => {
  const { ASSET_ENTRY: iceElite } = await import('../src/content/packs/fauna/creature_families_expansion/fam_ice_elemental_elite.js');
  const rawIce = iceElite.buildVisual({ lodLevel: 0 });
  t.after(() => { if (!rawIce.disposed) rawIce.dispose(); });

  assert.equal(Array.isArray(rawIce.sockets), true);
  assert.deepEqual([...rawIce.capabilities.sockets], []);
  assert.equal(rawIce.capabilities.sockets.includes('0'), false);
  assert.ok(rawIce.capabilities.socketDiagnostics.some((g) => g.reason === 'invalid_live_sockets'));
  assert.equal(rawIce.capabilities.socketDiagnostics.some((g) => g.reason === 'detached_socket'), false);

  // Special 5th slot works on both raw handle and bindMotion clone and differs from idle.
  const iceRig = buildHierarchyFromHandle(rawIce);
  const iceClone = rawIce.bindMotion(iceRig.group, { archetype: 'floating_ethereal' }, 'ice_1');
  t.after(() => iceClone.dispose());
  assert.equal(iceClone.resolveAction('special', {}).ok, true);
  iceClone.update(0.4, 'idle');
  const idleY = iceRig.nodes.get('core')?.position.y ?? 0;
  const idleRot = [...iceRig.nodes.values()].map((n) => n.rotation.toArray());
  iceClone.update(0.4, 'special');
  const specRot = [...iceRig.nodes.values()].map((n) => n.rotation.toArray());
  const changed = specRot.some((r, i) => Math.hypot(r[0] - idleRot[i][0], r[1] - idleRot[i][1], r[2] - idleRot[i][2]) > 1e-4) ||
    Math.abs((iceRig.nodes.get('core')?.position.y ?? 0) - idleY) > 1e-4;
  assert.equal(changed, true);

  // FamilyVisuals mount on ice_elemental_elite: invalid_live_sockets, zero numeric detached_socket, independent authored kept.
  const iceSpec = findSpec('ice_elemental');
  assert.ok(iceSpec);
  const channels = new SpecialMaterialChannels();
  t.after(() => channels.dispose());
  const eliteHash = morphForForm(iceSpec, iceSpec.family.lookTable?.tiers?.[3]?.defaultForm ?? 'base', 'ice/e', 3);
  const iceApp = appearance('ice/e', iceSpec.speciesId, iceSpec.biomes[0], 3, eliteHash, []);
  const iceView = new FamilyVisuals({ resolveEntry: () => iceElite, channels }).mount(iceSpec, iceApp, 0);
  t.after(() => iceView.dispose());
  assert.ok(iceView.gaps.some((g) => g.reason === 'invalid_live_sockets'));
  assert.equal(iceView.gaps.some((g) => g.reason === 'detached_socket'), false);
  assert.equal(iceView.gaps.some((g) => ['0', '1', '2', '3'].includes(g.target)), false);
  assert.equal(iceView.capabilities.sockets.includes('0'), false);

  // Same elite with creatureMeta.sockets stripped grants zero sockets and rejects equipping.
  const strippedIce = { ...iceElite, creatureMeta: { ...iceElite.creatureMeta, sockets: [] } };
  let wearCalls = 0;
  const iceEqApp = appearance('ice/e2', iceSpec.speciesId, iceSpec.biomes[0], 3, eliteHash, ['frost_crown']);
  const strippedView = new FamilyVisuals({
    resolveEntry: () => strippedIce,
    channels,
    wear() { wearCalls += 1; return null; },
  }).mount(iceSpec, iceEqApp, 0);
  t.after(() => strippedView.dispose());
  assert.equal(wearCalls, 0);
  assert.deepEqual([...strippedView.capabilities.sockets], []);
  assert.ok(strippedView.gaps.some((g) => g.reason === 'invalid_live_sockets'));
  assert.equal(strippedView.missingEquipment[0]?.code, 'missing_socket');

  // Native FamilyVisuals mount checks: bad containers, numeric keys, rig root, duplicates, bad transforms, detached.
  const goblin = families.camps.goblin_scavenger;
  const goblinApp = appearance('g/bad', goblin.speciesId, goblin.biomes[0], 0, morphForForm(goblin, 'base', 'g/bad'), ['cap']);
  const makeNative = (sockets, authored = []) => {
    const entry = {
      id: 'gob_native_sock',
      creatureFamily: { version: 1, id: 'goblin', ranks: [...goblin.family.ranks], forms: [...goblin.family.forms] },
      motionProfile: { archetype: 'biped' },
      availableActions: [...goblin.availableActions],
      creatureMeta: { sockets: authored },
      buildVisual(ctx) {
        const body = makeProp('body', ctx.channels);
        const root = new THREE.Group();
        root.name = 'root';
        const head = new THREE.Group();
        head.name = 'head';
        root.add(head);
        head.add(body.group.children[0]);
        body.group.add(root);
        const sVal = typeof sockets === 'function' ? sockets({ group: body.group, root, head }) : sockets;
        return {
          group: body.group,
          sockets: sVal,
          availableActions: this.availableActions,
          animate() {},
          dispose() { body.dispose(); },
        };
      },
    };
    let called = 0;
    const view = new FamilyVisuals({
      resolveEntry: () => entry,
      channels,
      wear(itemId, ctx) {
        called += 1;
        const p = makeProp(itemId, ctx.channels);
        return { itemId, socketId: ctx.socketIds[0], group: p.group, dispose: p.dispose };
      },
    }).mount(goblin, goblinApp, 0);
    t.after(() => view.dispose());
    return { view, called };
  };

  // Descriptor array + Set + descriptor object + numeric key + root + display stand.
  for (const bad of [
    [{ socketId: 'hat', parentBoneId: 'head', position: { x: 0, y: 0.1, z: 0 } }],
    new Set(['hat']),
    { socketId: 'hat', parentBoneId: 'head' },
    ({ head }) => new Map([['0', head]]),
    ({ root }) => new Map([['hat', root]]),
    ({ group }) => new Map([['hat', group]]),
    ({ head }) => {
      const n = new THREE.Object3D();
      n.position.x = Number.NaN;
      head.add(n);
      return new Map([['hat', n]]);
    },
    () => new Map([['hat', new THREE.Object3D()]]),
  ]) {
    const { view, called } = makeNative(bad);
    assert.equal(called, 0);
    assert.equal(view.mountedEquipment.length, 0);
    assert.equal(view.capabilities.sockets.length, 0);
    assert.ok(view.gaps.some((g) => g.scope === 'socket'));
  }

  // Display stand inside a mounted group is rejected outright by FamilyVisuals and by CreatureMotionDriver.
  assert.throws(() => makeNative(({ head }) => {
    const stand = new THREE.Group();
    stand.name = '__display_stand';
    head.add(stand);
    const n = new THREE.Object3D();
    stand.add(n);
    return new Map([['hat', n]]);
  }), /Missing or invalid creature group/);
  const standGroup = new THREE.Group();
  const standNode = new THREE.Group();
  standNode.name = '__display_stand';
  standGroup.add(standNode);
  const underStand = new THREE.Object3D();
  standNode.add(underStand);
  const standDriver = new CreatureMotionDriver({
    assetId: 'stand_drv',
    archetype: 'biped',
    group: standGroup,
    joints: {
      root: { name: 'root', parentId: null, pivotLocal: { x: 0, y: 0, z: 0 }, position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
      head: { name: 'head', parentId: 'root', pivotLocal: { x: 0, y: 1, z: 0 }, position: { x: 0, y: 1, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
    },
    sockets: new Map([['hat', underStand]]),
    animate() {},
  }, { archetype: 'biped' }, 'st1');
  t.after(() => standDriver.dispose());
  assert.deepEqual([...standDriver.capabilities.sockets], []);
  assert.ok(standDriver.capabilities.socketDiagnostics.some((g) => g.target === 'hat' && g.reason === 'invalid_live_sockets'));

  // Duplicate authored socket closes a conflicting live socket of the same name.
  const dupAuth = [
    { socketId: 'hat', parentBoneId: 'head', position: { x: 0, y: 0.1, z: 0 } },
    { socketId: 'hat', parentBoneId: 'head', position: { x: 0, y: 0.2, z: 0 } },
  ];
  const dupRes = makeNative(({ head }) => {
    const n = new THREE.Object3D();
    n.name = 'hat';
    head.add(n);
    return new Map([['hat', n]]);
  }, dupAuth);
  assert.equal(dupRes.called, 0);
  assert.ok(dupRes.view.gaps.some((g) => g.target === 'hat' && g.reason === 'duplicate_socket'));

  // Duplicate live socket node name in mounted tree also blocks independent authored socket of the same name.
  const singleAuth = [{ socketId: 'hat', parentBoneId: 'head', position: { x: 0, y: 0.1, z: 0 } }];
  const dupTree = makeNative(({ head }) => {
    const a = new THREE.Object3D();
    a.name = 'hat';
    const b = new THREE.Object3D();
    b.name = 'hat';
    head.add(a, b);
    return new Map([['hat', a]]);
  }, singleAuth);
  assert.equal(dupTree.called, 0);
  assert.ok(dupTree.view.gaps.some((g) => g.target === 'hat' && g.reason === 'duplicate_socket'));

  // Invalid live array with independent valid authored socket still mounts onto the authored socket and logs invalid_live_sockets.
  const fallbackAuth = makeNative([{ socketId: 'bad', parentBoneId: 'head', position: { x: 0, y: 0, z: 0 } }], singleAuth);
  assert.equal(fallbackAuth.called, 1);
  assert.equal(fallbackAuth.view.mountedEquipment.length, 1);
  assert.ok(fallbackAuth.view.gaps.some((g) => g.reason === 'invalid_live_sockets'));
  assert.equal(fallbackAuth.view.gaps.some((g) => g.reason === 'detached_socket'), false);

  // Confirm readSocketBindings result aligns with driver diagnostics for an orphan socket.
  const grp = new THREE.Group();
  const orphan = new THREE.Object3D();
  const directB = readSocketBindings({ sockets: new Map([['hat', orphan]]) }, grp);
  assert.ok(directB.gaps.some((g) => g.target === 'hat' && g.reason === 'detached_socket'));
});

test('compiled bodyBinding reconciles live socket hot-swap additions, removals, and wrong-bone moves', (t) => {
  const goblin = families.camps.goblin_scavenger;
  const src = buildBipedHandle('hotswap_gob', { availableActions: [...goblin.availableActions] });
  t.after(() => src.dispose());
  const rigTree = buildHierarchyFromHandle(src);
  const handR = new THREE.Object3D();
  handR.name = 'hand_r_sock';
  rigTree.nodes.get('arm_R_lower').add(handR);
  const shieldL = new THREE.Object3D();
  shieldL.name = 'shield_l_sock';
  rigTree.nodes.get('arm_L_lower').add(shieldL);
  const wrongHead = new THREE.Object3D();
  wrongHead.name = 'head_sock';
  rigTree.nodes.get('head').add(wrongHead);

  const liveMap = new Map([['hand.R', handR], ['shield_l', shieldL]]);
  const entry = {
    id: 'hotswap_gob',
    creatureFamily: { version: 1, id: 'goblin' },
    motionProfile: { archetype: 'biped' },
    availableActions: [...goblin.availableActions],
    creatureMeta: { loftVerified: true, sockets: [] },
  };
  const compiled = compiledFamilyBindings.resolve({
    entry,
    variant: { familyId: 'goblin' },
    nodes: { root: rigTree.group, bones: src.joints, sockets: liveMap },
  });
  const driver = src.bindMotion(rigTree.group, { archetype: 'biped' }, 'hs1');
  t.after(() => driver.dispose());
  driver.handle.sockets = liveMap;
  driver.setBodyBinding(compiled, { sceneRoot: rigTree.group });

  const tl = makeTimeline(300);
  const bowCtx = { equipment: ['bow'], authorizedSkills: ['bow_projectile'], timeline: tl };
  const shieldCtx = { equipment: ['shield'], authorizedSkills: ['guard_parry'], timeline: tl };
  const hornCtx = { equipment: ['horn'], publicEvidence: true };
  assert.equal(driver.resolveAction('draw_bow', bowCtx).ok, true);
  assert.equal(driver.resolveAction('guard_shield', shieldCtx).ok, true);
  assert.equal(driver.resolveAction('horn', hornCtx).ok, true);

  // Removing hand.R revokes bow/horn/hand_r/weapon_r/tool while shield_l (and its hand_l alias) remains bound.
  liveMap.delete('hand.R');
  assert.deepEqual([...driver.capabilities.sockets], ['hand_l', 'offhand', 'shield', 'shield_l']);
  driver.update(0.3, 'idle', { overlays: [{ key: 'draw_bow', ...bowCtx }] });
  assert.ok(driver.motionState.composition.rejected.some((r) => r.key === 'draw_bow' && r.reason === 'missing_socket'));
  assert.equal(driver.resolveAction('guard_shield', shieldCtx).ok, true);

  // Removing shield_l as well clears all sockets and revokes bow, horn, and guard_shield.
  liveMap.delete('shield_l');
  assert.deepEqual([...driver.capabilities.sockets], []);
  assert.equal(driver.resolveAction('draw_bow', bowCtx).reason, 'missing_socket');
  assert.equal(driver.resolveAction('horn', hornCtx).reason, 'missing_socket');
  assert.equal(driver.resolveAction('guard_shield', shieldCtx).reason, 'missing_socket');

  // Re-adding hand.R on head (wrong bone) keeps bow slot unbound and draw_bow rejected.
  liveMap.set('hand.R', wrongHead);
  assert.equal(driver.resolveAction('draw_bow', bowCtx).reason, 'missing_socket');
  driver.update(0.4, 'idle', { overlays: [{ key: 'draw_bow', ...bowCtx }] });
  assert.ok(driver.motionState.composition.rejected.some((r) => r.key === 'draw_bow' && r.reason === 'missing_socket'));

  // Moving hand.R back to arm_R_lower restores draw_bow and horn.
  liveMap.set('hand.R', handR);
  assert.equal(driver.resolveAction('draw_bow', bowCtx).ok, true);
  assert.equal(driver.resolveAction('horn', hornCtx).ok, true);

  // Starting from an empty compiled live Map and adding sockets later promotes bow/shield/horn cleanly.
  const emptyMap = new Map();
  const emptyCompiled = compiledFamilyBindings.resolve({
    entry,
    variant: { familyId: 'goblin' },
    nodes: { root: rigTree.group, bones: src.joints, sockets: emptyMap },
  });
  driver.handle.sockets = emptyMap;
  driver.setBodyBinding(emptyCompiled, { sceneRoot: rigTree.group });
  assert.equal(driver.resolveAction('draw_bow', bowCtx).reason, 'missing_socket');
  assert.equal(driver.resolveAction('guard_shield', shieldCtx).reason, 'missing_socket');
  emptyMap.set('hand.R', handR);
  emptyMap.set('shield_l', shieldL);
  assert.equal(driver.resolveAction('draw_bow', bowCtx).ok, true);
  assert.equal(driver.resolveAction('guard_shield', shieldCtx).ok, true);
  assert.equal(driver.resolveAction('horn', hornCtx).ok, true);
});

test('appendageChains via resolveAppendages: dual pincers, 3 tentacles, single linear, broken/wrong-parent/cycle/getter, and dynamic brokenParts', (t) => {
  const crab = buildCrabHandle('reef_crab', { mode: 'quad' });
  t.after(() => crab.dispose());
  const compiler = compileBodyBindings([
    { id: 'crab_def', archetype: 'crustacean_arachnid', capabilities: { implementations: ['social', 'habit'] } },
  ]);
  const crabEntry = {
    id: 'reef_crab',
    motionProfile: { archetype: 'crustacean_arachnid' },
    availableActions: [...crab.availableActions],
    creatureMeta: { loftVerified: true },
  };
  const compiled = compiler.resolve({ entry: crabEntry, nodes: Object.values(crab.joints) });
  crab.setBodyBinding(compiled);

  const expectedQuad = [
    ['antenna_L'],
    ['antenna_R'],
    ['pincer_L_base', 'pincer_L_tip'],
    ['pincer_R_base', 'pincer_R_tip'],
  ];
  assert.deepEqual(crab.capabilities.appendageChains, expectedQuad);
  assert.deepEqual(crab.capabilities.chains.appendages, [
    'antenna_L', 'antenna_R', 'pincer_L_base', 'pincer_L_tip', 'pincer_R_base', 'pincer_R_tip',
  ]);
  assert.deepEqual(resolveAppendages(compiled).chains, expectedQuad);

  // signal, dig, weave all pass on raw handle and bindMotion clone and match creatureVocabulary.
  const crabRig = buildHierarchyFromHandle(crab);
  const crabClone = crab.bindMotion(crabRig.group, { archetype: 'crustacean_arachnid' }, 'crab_c1');
  t.after(() => crabClone.dispose());
  for (const [key, ctx] of [
    ['signal', {}],
    ['dig', { surface: { at: [0, 0, 0] } }],
    ['weave', { webAnchor: [0, 1, 0] }],
  ]) {
    assert.equal(crab.resolveAction(key, ctx).ok, true, `raw ${key}`);
    assert.equal(crabClone.resolveAction(key, ctx).ok, true, `clone ${key}`);
    assert.equal(creatureVocabulary.resolve({ key, binding: compiled, context: ctx }).ok, true, `vocab ${key}`);
  }

  // Three non-bilateral tentacles decompose into 3 disjoint chains (neutral VoxelV3RigKernel isBone=true side=1 handled).
  const tri = buildCrabHandle('tri_squid', { mode: 'tri' });
  t.after(() => tri.dispose());
  assert.deepEqual(tri.capabilities.appendageChains, [
    ['tentacle_1_a', 'tentacle_1_b'],
    ['tentacle_2_a'],
    ['tentacle_3_a', 'tentacle_3_b'],
  ]);
  assert.equal(tri.resolveAction('signal', {}).ok, true);
  assert.equal(tri.resolveAction('weave', { webAnchor: [0, 1, 0] }).ok, true);

  // Dynamic brokenParts: breaking pincer_L masks only pincer_L while pincer_R still moves.
  const refCrab = buildCrabHandle('reef_crab_ref', { mode: 'quad' });
  t.after(() => refCrab.dispose());
  refCrab.setBodyBinding(compiled);
  const refRig = buildHierarchyFromHandle(refCrab);
  const refClone = refCrab.bindMotion(refRig.group, { archetype: 'crustacean_arachnid' }, 'crab_c1');
  t.after(() => refClone.dispose());

  refClone.update(0.8, 'idle');
  crabClone.update(0.8, 'idle', {
    overlays: [{ key: 'signal', phase: 'hold', u: 0.5 }],
    brokenParts: ['pincer_L'],
  });
  assert.equal(crabClone.motionState.composition.applied[0]?.key, 'signal');
  assert.ok(rotDiff(crabRig.nodes.get('pincer_L_base').rotation, refRig.nodes.get('pincer_L_base').rotation) < 1e-6);
  assert.ok(rotDiff(crabRig.nodes.get('pincer_R_base').rotation, refRig.nodes.get('pincer_R_base').rotation) > 0.01);

  // Broad prefix 'pincer' leaves antennae intact so signal still applies with pincers masked to 0.
  crabClone.clearOverlays();
  refClone.update(1.0, 'idle');
  crabClone.update(1.0, 'idle', {
    overlays: [{ key: 'signal', phase: 'hold', u: 0.5 }],
    brokenParts: ['pincer'],
  });
  assert.equal(crabClone.motionState.composition.applied[0]?.key, 'signal');
  assert.ok(rotDiff(crabRig.nodes.get('pincer_R_base').rotation, refRig.nodes.get('pincer_R_base').rotation) < 1e-6);
  assert.ok(rotDiff(crabRig.nodes.get('antenna_L').rotation, refRig.nodes.get('antenna_L').rotation) > 0.01);

  // Breaking all 4 chains rejects signal with broken_limb on the legged crab (while legs still allow dig/weave).
  const allBroken = ['pincer_L', 'pincer_R', 'antenna_L', 'antenna_R'];
  assert.equal(crabClone.resolveAction('signal', { brokenParts: allBroken }).reason, 'broken_limb');
  assert.equal(crabClone.resolveAction('dig', { surface: { at: [0, 0, 0] }, brokenParts: allBroken }).ok, true);
  assert.equal(crabClone.resolveAction('weave', { webAnchor: [0, 1, 0], brokenParts: allBroken }).ok, true);

  // On a legless appendage-only crab, breaking all 4 chains rejects signal, dig, and weave with broken_limb.
  const leglessCrab = buildCrabHandle('legless_crab', { mode: 'quad', withLegs: false });
  t.after(() => leglessCrab.dispose());
  const leglessCompiled = compiler.resolve({ entry: { ...crabEntry, id: 'legless_crab' }, nodes: Object.values(leglessCrab.joints) });
  leglessCrab.setBodyBinding(leglessCompiled);
  assert.equal(leglessCrab.resolveAction('dig', { surface: { at: [0, 0, 0] }, brokenParts: ['pincer_L'] }).ok, true);
  assert.equal(leglessCrab.resolveAction('weave', { webAnchor: [0, 1, 0], brokenParts: ['pincer_L'] }).ok, true);
  assert.equal(leglessCrab.resolveAction('signal', { brokenParts: allBroken }).reason, 'broken_limb');
  assert.equal(leglessCrab.resolveAction('dig', { surface: { at: [0, 0, 0] }, brokenParts: allBroken }).reason, 'broken_limb');
  assert.equal(leglessCrab.resolveAction('weave', { webAnchor: [0, 1, 0], brokenParts: allBroken }).reason, 'broken_limb');
  crabClone.clearOverlays();
  crabClone.update(1.2, 'idle', {
    overlays: [{ key: 'signal', phase: 'hold', u: 0.5 }],
    brokenParts: allBroken,
  });
  assert.ok(crabClone.motionState.composition.rejected.some((r) => r.key === 'signal' && r.reason === 'broken_limb'));

  // Union of static binding.brokenParts + per-frame brokenParts breaks all 4 -> broken_limb.
  crabClone.setBodyBinding({ ...compiled, brokenParts: ['pincer_L', 'pincer_R'] });
  crabClone.update(1.4, 'idle', {
    overlays: [{ key: 'signal', phase: 'hold', u: 0.5 }],
    brokenParts: ['antenna_L', 'antenna_R'],
  });
  assert.ok(crabClone.motionState.composition.rejected.some((r) => r.key === 'signal' && r.reason === 'broken_limb'));

  // Clearing static & per-frame brokenParts recovers signal.
  crabClone.setBodyBinding(compiled);
  crabClone.update(1.6, 'idle', {
    overlays: [{ key: 'signal', phase: 'hold', u: 0.5 }],
    brokenParts: [],
  });
  assert.equal(crabClone.motionState.composition.applied[0]?.key, 'signal');

  // Non-compiled self-reported single linear chain passes; flat multi-limb array without appendageChains fails broken_chain.
  crabClone.setBodyBinding({ chains: { appendages: ['pincer_L_base', 'pincer_L_tip'] } });
  assert.deepEqual(crabClone.capabilities.appendageChains, [['pincer_L_base', 'pincer_L_tip']]);
  assert.equal(crabClone.resolveAction('signal', {}).ok, true);

  crabClone.setBodyBinding({ chains: { appendages: ['pincer_L_base', 'pincer_L_tip', 'pincer_R_base', 'pincer_R_tip'] } });
  assert.deepEqual(crabClone.capabilities.appendageChains, []);
  assert.ok(crabClone.capabilities.brokenChains.includes('appendages'));
  assert.equal(crabClone.resolveAction('signal', {}).reason, 'broken_chain');

  // Boolean true is rejected.
  crabClone.setBodyBinding({ chains: { appendages: true } });
  assert.deepEqual(crabClone.capabilities.appendageChains, []);
  assert.equal(crabClone.resolveAction('signal', {}).reason, 'broken_chain');

  // Coverage mismatch is rejected.
  crabClone.setBodyBinding({ ...compiled, appendageChains: expectedQuad.slice(0, 2) });
  assert.deepEqual(crabClone.capabilities.appendageChains, []);
  assert.ok(crabClone.capabilities.chainDiagnostics.some((g) => g.reason === 'coverage_mismatch'));
  assert.equal(crabClone.resolveAction('signal', {}).reason, 'broken_chain');

  // Accessor getter on appendageChains / chains.appendages fails closed with 0 getter hits.
  let hits = 0;
  const getterBinding = { chains: {} };
  Object.defineProperty(getterBinding.chains, 'appendages', { enumerable: true, get() { hits += 1; return ['antenna_L']; } });
  crabClone.setBodyBinding(getterBinding);
  assert.equal(hits, 0);
  assert.equal(crabClone.resolveAction('signal', {}).reason, 'broken_chain');

  // Stale compiled appendageChains after wrong-parent mutation on clone auto-invalidates without re-calling setBodyBinding.
  crabClone.setBodyBinding(compiled);
  assert.equal(crabClone.resolveAction('signal', {}).ok, true);
  const tipJoint = crabClone.handle.joints.find((j) => j.name === 'pincer_L_tip');
  tipJoint.parentId = 'torso';
  assert.equal(crabClone.resolveAction('signal', {}).reason, 'broken_chain');
  assert.deepEqual(crabClone.capabilities.appendageChains, []);
  assert.ok(crabClone.capabilities.brokenChains.includes('appendages'));

  // Parent cycle, shared reference, and empty bone are rejected.
  const shared = { name: 'antenna_shared', parentId: 'head', pivotLocal: { x: 0, y: 0, z: 0 }, position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } };
  const sharedDriver = new CreatureMotionDriver({
    assetId: 'shared_app',
    archetype: 'crustacean_arachnid',
    joints: {
      root: { name: 'root', parentId: null, pivotLocal: { x: 0, y: 0, z: 0 }, position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
      head: { name: 'head', parentId: 'root', pivotLocal: { x: 0, y: 0.2, z: 0 }, position: { x: 0, y: 0.2, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
      antenna_L: shared,
      antenna_R: shared,
    },
    chains: { appendages: ['antenna_L', 'antenna_R'] },
    appendageChains: [['antenna_L'], ['antenna_R']],
    animate() {},
  }, { archetype: 'crustacean_arachnid' }, 'sh1');
  t.after(() => sharedDriver.dispose());
  assert.equal(sharedDriver.resolveAction('signal', {}).reason, 'broken_chain');
  assert.ok(sharedDriver.capabilities.chainDiagnostics.some((g) => g.reason === 'duplicate_bone'));

  const cycDriver = new CreatureMotionDriver({
    assetId: 'cyc_app',
    archetype: 'crustacean_arachnid',
    joints: {
      root: { name: 'root', parentId: null, pivotLocal: { x: 0, y: 0, z: 0 }, position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
      antenna_L: { name: 'antenna_L', parentId: 'antenna_L', pivotLocal: { x: 0, y: 0, z: 0 }, position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
    },
    chains: { appendages: ['antenna_L'] },
    animate() {},
  }, { archetype: 'crustacean_arachnid' }, 'cy1');
  t.after(() => cycDriver.dispose());
  assert.equal(cycDriver.resolveAction('signal', {}).reason, 'broken_chain');
  assert.ok(cycDriver.capabilities.chainDiagnostics.some((g) => g.reason === 'parent_cycle'));

  // FamilyVisuals forwards brokenParts into cue resolution for appendages (broken_limb).
  const channels = new SpecialMaterialChannels();
  t.after(() => channels.dispose());
  const spiderSpec = findSpec('giant_spider') ?? findSpec('crab') ?? Object.values(families.byCard).find((s) => s.family.archetype === 'crustacean_arachnid');
  if (spiderSpec) {
    const t0 = spiderSpec.family.lookTable?.tiers?.[0];
    const entry = {
      id: 'fv_crab',
      creatureFamily: {
        version: 1,
        id: spiderSpec.family.id,
        ranks: [t0?.rank ?? spiderSpec.family.ranks[0]],
        forms: [t0?.defaultForm ?? 'base'],
      },
      motionProfile: { archetype: 'crustacean_arachnid' },
      availableActions: [...spiderSpec.availableActions],
      creatureMeta: { loftVerified: true, sockets: [] },
      buildVisual() { return buildCrabHandle('fv_crab', { mode: 'quad', availableActions: [...spiderSpec.availableActions] }); },
    };
    const app = appearance('c/1', spiderSpec.speciesId, spiderSpec.biomes[0], 0, morphForForm(spiderSpec, 'base', 'c/1'), []);
    const view = new FamilyVisuals({ resolveEntry: () => entry, channels, bodyBindings: compiler }).mount(spiderSpec, app, 0);
    t.after(() => view.dispose());
    assert.deepEqual(view.capabilities.appendageChains, expectedQuad);
    const sigCue = { sourceId: 's1', primitive: 'signal', phase: 'hold', startSimMs: 0, endSimMs: 5000 };
    view.animate(0.5, 'idle', { cue: sigCue, nowSimMs: 500 });
    assert.equal(view.motionState.composition.applied[0]?.key, 'signal');
    view.animate(0.7, 'idle', { cue: sigCue, nowSimMs: 700, brokenParts: allBroken });
    assert.equal(view.lastCueReport.fallbacks[0]?.reason, 'broken_limb');
  }
});

test('fixedRoot locks bone.main translation, family locomotor rejection holds, 5 composites & throttling stay intact', (t) => {
  // Rooted serpentine locks root and main translation even if bindMotion requests rooted: false.
  const plant = buildSerpentineHandle('t22n_rooted_plant', { rooted: true });
  t.after(() => plant.dispose());
  const plantRig = buildHierarchyFromHandle(plant);
  const plantClone = plant.bindMotion(plantRig.group, { archetype: 'serpentine', rooted: false }, 'pl1');
  t.after(() => plantClone.dispose());
  assert.equal(plantClone.capabilities.fixedRoot, true);
  assert.equal(plantClone.capabilities.rigArchetype, 'serpentine');

  const rootPivot = plant.joints.root.pivotLocal;
  const mainPivot = plant.joints.torso.pivotLocal;
  let movedRot = false;
  for (const [ti, clip] of ['idle', 'walk', 'run', 'attack', 'special'].entries()) {
    plantClone.update(0.3 + ti * 0.25, clip);
    const rn = plantRig.nodes.get('root');
    const mn = plantRig.nodes.get('torso');
    assert.ok(Math.hypot(rn.position.x - rootPivot.x, rn.position.y - rootPivot.y, rn.position.z - rootPivot.z) < 1e-9);
    assert.ok(Math.hypot(mn.position.x - mainPivot.x, mn.position.y - mainPivot.y, mn.position.z - mainPivot.z) < 1e-9, `${clip} main translated`);
    if (plantRig.nodes.get('spine_2').rotation.lengthSq?.() > 1e-6 || Math.hypot(
      plantRig.nodes.get('spine_2').rotation.x,
      plantRig.nodes.get('spine_2').rotation.y,
      plantRig.nodes.get('spine_2').rotation.z,
    ) > 1e-3) {
      movedRot = true;
    }
  }
  assert.equal(movedRot, true);

  // binding.fixedRoot on floating_ethereal suppresses vertical hover while default floating hovers.
  const wispFree = buildFloatingHandle('wisp_free');
  const wispPinned = buildFloatingHandle('wisp_pinned');
  t.after(() => { wispFree.dispose(); wispPinned.dispose(); });
  wispPinned.setBodyBinding({ fixedRoot: true });
  const corePivotY = wispPinned.joints.core.pivotLocal.y;
  wispFree.animate(0.6, 'idle');
  wispPinned.animate(0.6, 'idle');
  assert.ok(Math.abs(wispFree.joints.core.position.y - corePivotY) > 0.01);
  assert.ok(Math.abs(wispPinned.joints.core.position.y - corePivotY) < 1e-9);

  // FamilyVisuals strictly rejects locomotor mismatches and accepts matching serpentine & floating_ethereal.
  const channels = new SpecialMaterialChannels();
  t.after(() => channels.dispose());
  const plantSpec = findSpec('man_eating_plant');
  const iceSpec = findSpec('ice_elemental');
  const harpySpec = findSpec('harpy');
  const baseFamilyMeta = (spec) => {
    const t0 = spec.family.lookTable?.tiers?.[0];
    return {
      version: 1,
      id: spec.family.id,
      ranks: [t0?.rank ?? spec.family.ranks[0]],
      forms: [t0?.defaultForm ?? 'base'],
    };
  };
  if (plantSpec) {
    const pApp = appearance('p/1', plantSpec.speciesId, plantSpec.biomes[0], 0, morphForForm(plantSpec, 'base', 'p/1'), []);
    const badFishEntry = {
      id: 'bad_fish_as_plant',
      creatureFamily: baseFamilyMeta(plantSpec),
      motionProfile: { archetype: 'aquatic' },
      availableActions: [...plantSpec.availableActions],
      buildVisual() {
        const r = rig('bad_fish_as_plant', 0.05, 'serpentine_aquatic', {}, { motionProfile: { archetype: 'aquatic' }, availableActions: [...plantSpec.availableActions] });
        r.bone('root', null, [0, 0, 0]);
        r.bone('torso', 'root', [0, 4, 0], [2, 2, 2], [0, 0, 0], unitBox);
        r.bone('tail_0', 'torso', [0, 4, -4], [2, 2, 2], [0, 0, 0], unitBox);
        r.bone('tail_1', 'tail_0', [0, 4, -8], [2, 2, 2], [0, 0, 0], unitBox);
        r.bone('head', 'torso', [0, 4, 4], [2, 2, 2], [0, 0, 0], unitBox);
        r.bone('jaw', 'head', [0, 3, 6], [2, 2, 2], [0, 0, 0], unitBox);
        r.bone('fin_0', 'torso', [0, 6, 0], [2, 2, 2], [0, 0, 0], unitBox);
        return r.complete();
      },
    };
    assert.throws(() => new FamilyVisuals({ resolveEntry: () => badFishEntry, channels }).mount(plantSpec, pApp, 0), /locomotor mismatch/);

    const goodPlantEntry = {
      id: 'good_plant',
      creatureFamily: baseFamilyMeta(plantSpec),
      motionProfile: { archetype: 'serpentine', rooted: true },
      availableActions: [...plantSpec.availableActions],
      creatureMeta: { loftVerified: true, sockets: [] },
      buildVisual() { return buildSerpentineHandle('good_plant', { rooted: true, availableActions: [...plantSpec.availableActions] }); },
    };
    const pv = new FamilyVisuals({ resolveEntry: () => goodPlantEntry, channels }).mount(plantSpec, pApp, 0);
    t.after(() => pv.dispose());
    assert.equal(pv.capabilities.archetype, 'serpentine');
    assert.equal(pv.capabilities.fixedRoot, true);
  }
  if (iceSpec) {
    const iApp = appearance('i/1', iceSpec.speciesId, iceSpec.biomes[0], 0, morphForForm(iceSpec, 'base', 'i/1'), []);
    const badBiped = {
      id: 'bad_biped_as_ice',
      creatureFamily: baseFamilyMeta(iceSpec),
      motionProfile: { archetype: 'biped' },
      availableActions: [...iceSpec.availableActions],
      buildVisual() { return buildBipedHandle('bad_biped_as_ice', { availableActions: [...iceSpec.availableActions] }); },
    };
    assert.throws(() => new FamilyVisuals({ resolveEntry: () => badBiped, channels }).mount(iceSpec, iApp, 0), /locomotor mismatch/);
  }
  if (harpySpec) {
    const hApp = appearance('h/1', harpySpec.speciesId, harpySpec.biomes[0], 0, morphForForm(harpySpec, 'base', 'h/1'), []);
    const badBiped = {
      id: 'bad_biped_as_harpy',
      creatureFamily: baseFamilyMeta(harpySpec),
      motionProfile: { archetype: 'biped' },
      availableActions: [...harpySpec.availableActions],
      buildVisual() { return buildBipedHandle('bad_biped_as_harpy', { availableActions: [...harpySpec.availableActions] }); },
    };
    assert.throws(() => new FamilyVisuals({ resolveEntry: () => badBiped, channels }).mount(harpySpec, hApp, 0), /locomotor mismatch/);
  }

  // Distance throttling remains intact on steady frames and immediately refreshes on live socket Map mutation.
  const throttleSrc = buildBipedHandle('thr_guard');
  t.after(() => throttleSrc.dispose());
  const thrRig = buildHierarchyFromHandle(throttleSrc);
  const thrNode = new THREE.Object3D();
  thrRig.nodes.get('arm_R_lower').add(thrNode);
  const thrMap = new Map();
  const thrDriver = throttleSrc.bindMotion(thrRig.group, { archetype: 'biped' }, 't1');
  t.after(() => thrDriver.dispose());
  thrDriver.handle.sockets = thrMap;

  assert.equal(thrDriver.update(1.0, 'walk', { distance: 50 }), true);
  assert.equal(thrDriver.update(1.02, 'walk', { distance: 50 }), false);
  const cThr = thrDriver.compileCount;
  assert.equal(thrDriver.update(1.1, 'walk', { distance: 50 }), true);
  assert.equal(thrDriver.compileCount, cThr);
  assert.equal(thrDriver.update(2.0, 'walk', { distance: 95 }), false);

  // Live socket Map swap marks overlays changed so update runs immediately even within throttle window.
  thrMap.set('horn', thrNode);
  assert.equal(thrDriver.update(1.11, 'walk', { distance: 50 }), true);
  assert.equal(thrDriver.compileCount, cThr + 1);
  assert.equal(thrDriver.update(1.12, 'walk', { distance: 50 }), false);
});
