/**
 * @file tests/turn22-binding-evidence.test.js
 * WP-22B verification suite (AC2): live socket binding evidence vs authored
 * declarations (`readSocketBindings`) and composite appendage chain compilation
 * and proof validation (`appendageChains`, `resolveAppendages`, `BodyBindings`,
 * and `CreatureVocabulary`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import * as BodyBindingsMod from '../src/core/creature_motion/BodyBindings.js';
import * as VocabMod from '../src/core/creature_motion/CreatureVocabulary.js';
import * as AppendageMod from '../src/core/creature_motion/AppendageChains.js';
import * as SocketMod from '../src/core/creature_motion/SocketBindings.js';

const { compileBodyBindings } = BodyBindingsMod;
const { creatureVocabulary } = VocabMod;
const { resolveAppendages } = AppendageMod;
const { readSocketBindings } = SocketMod;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOTION_DIR = path.resolve(__dirname, '../src/core/creature_motion');

function makeCrabNodes() {
  return [
    { name: 'root', parentId: null },
    { name: 'torso', parentId: 'root' },
    { name: 'head', parentId: 'torso' },
    { name: 'pincer_L_base', parentId: 'torso' },
    { name: 'pincer_L_tip', parentId: 'pincer_L_base' },
    { name: 'pincer_R_base', parentId: 'torso' },
    { name: 'pincer_R_tip', parentId: 'pincer_R_base' },
    { name: 'antenna_L', parentId: 'head' },
    { name: 'antenna_R', parentId: 'head' },
  ];
}

function makeCrabEntry(overrides = {}) {
  return {
    id: 'test_reef_crab',
    motionProfile: { archetype: 'crustacean_arachnid' },
    availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'swim'],
    creatureMeta: { loftVerified: true, ...(overrides.creatureMeta ?? {}) },
    ...overrides,
  };
}

function makeTreeRig() {
  const root = new THREE.Group();
  root.name = 'root';
  const torso = new THREE.Group();
  torso.name = 'torso';
  const head = new THREE.Group();
  head.name = 'head';
  const armLUpper = new THREE.Group();
  armLUpper.name = 'arm_L_upper';
  const armLLower = new THREE.Group();
  armLLower.name = 'arm_L_lower';
  const armRUpper = new THREE.Group();
  armRUpper.name = 'arm_R_upper';
  const armRLower = new THREE.Group();
  armRLower.name = 'arm_R_lower';
  root.add(torso);
  torso.add(head, armLUpper, armRUpper);
  armLUpper.add(armLLower);
  armRUpper.add(armRLower);
  const bones = { root, torso, head, arm_L_upper: armLUpper, arm_L_lower: armLLower, arm_R_upper: armRUpper, arm_R_lower: armRLower };
  return { root, torso, head, armLUpper, armLLower, armRUpper, armRLower, bones };
}

test('WP-22B export budget, purity, and zero static cycles across creature_motion', () => {
  assert.deepEqual(Object.keys(BodyBindingsMod).sort(), [
    'compileBodyBindings',
    'inspectWearableDescriptor',
    'sortBodyGaps',
    'validateWearableBuffer',
  ]);
  assert.deepEqual(Object.keys(VocabMod), ['creatureVocabulary']);
  assert.deepEqual(Object.keys(AppendageMod), ['resolveAppendages']);
  assert.deepEqual(Object.keys(SocketMod), ['readSocketBindings']);

  const readImports = (file) => {
    const src = fs.readFileSync(path.join(MOTION_DIR, file), 'utf8');
    const clean = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    return [...clean.matchAll(/^\s*import\s+[^'"]*from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]).sort();
  };

  assert.deepEqual(readImports('CreatureVocabulary.js'), ['./CreatureActions.js', './MotionVariants.js']);
  assert.deepEqual(readImports('AppendageChains.js'), ['./CreatureVocabulary.js']);
  assert.deepEqual(readImports('SocketBindings.js'), []);

  // Verify no static import cycle inside src/core/creature_motion.
  const files = fs.readdirSync(MOTION_DIR).filter((f) => f.endsWith('.js'));
  const graph = new Map();
  for (const file of files) {
    const localDeps = readImports(file)
      .filter((spec) => spec.startsWith('./') && spec.endsWith('.js'))
      .map((spec) => spec.slice(2));
    graph.set(file, localDeps);
  }
  const state = new Map(); // 0=unvisited, 1=visiting, 2=done
  const visit = (node, trail) => {
    const st = state.get(node) ?? 0;
    if (st === 1) assert.fail(`static cycle detected: ${[...trail, node].join(' -> ')}`);
    if (st === 2) return;
    state.set(node, 1);
    for (const next of graph.get(node) ?? []) {
      visit(next, [...trail, node]);
    }
    state.set(node, 2);
  };
  for (const file of files) visit(file, []);
});

test('readSocketBindings accepts valid Map/dict live Object3D sockets, stays read-only, and tracks in-place Map mutation', () => {
  const { root, head, armRLower, armLLower } = makeTreeRig();
  const handRSock = new THREE.Object3D();
  handRSock.name = 'hand.R';
  handRSock.position.set(0.1, -0.2, 0.05);
  armRLower.add(handRSock);

  const handLSock = new THREE.Object3D();
  handLSock.name = 'grip_node_l';
  handLSock.userData.inheritScale = true;
  armLLower.add(handLSock);

  const crownSock = new THREE.Object3D();
  crownSock.userData.canonicalBoneId = 'head';
  head.add(crownSock);

  const map = new Map([
    ['hand.R', handRSock],
    ['hand.L', handLSock],
    ['head.crown', crownSock],
    ['hat', head],
  ]);
  const res = readSocketBindings({ sockets: map }, root);
  assert.equal(Object.isFrozen(res), true);
  assert.equal(Object.isFrozen(res.live), true);
  assert.equal(Object.isFrozen(res.gaps), true);
  assert.equal(Object.getPrototypeOf(res.live), null);
  assert.deepEqual(res.gaps, []);
  assert.deepEqual(Object.keys(res.live), ['hand.L', 'hand.R', 'hat', 'head.crown']);
  assert.equal(res.live['hand.R'].node, handRSock);
  assert.equal(res.live['hand.R'].parentBoneId, 'arm_R_lower');
  assert.equal(res.live['hand.R'].rigid, true);
  assert.equal(res.live['hand.R'].source, 'live');
  assert.equal(res.live['hand.L'].parentBoneId, 'arm_L_lower');
  assert.equal(res.live['hand.L'].rigid, false);
  assert.equal(res.live['head.crown'].parentBoneId, 'head');
  assert.equal(res.live.hat.node, head);
  assert.equal(res.live.hat.parentBoneId, 'torso');
  assert.equal(map.size, 4);

  assert.throws(() => {
    res.live.extra = null;
  }, TypeError);

  // Plain dictionary and null-prototype dictionary are also accepted.
  const dict = { 'hand.R': handRSock };
  const dictRes = readSocketBindings({ sockets: dict }, root);
  assert.deepEqual(Object.keys(dictRes.live), ['hand.R']);
  assert.deepEqual(dictRes.gaps, []);

  const nullDict = Object.assign(Object.create(null), { 'hand.R': handRSock });
  const nullDictRes = readSocketBindings({ sockets: nullDict }, root);
  assert.deepEqual(Object.keys(nullDictRes.live), ['hand.R']);
  assert.deepEqual(nullDictRes.gaps, []);

  // In-place Map mutation (replace node and delete key) is reflected immediately.
  const altSock = new THREE.Object3D();
  altSock.name = 'alt_hand_r';
  armRLower.add(altSock);
  map.set('hand.R', altSock);
  map.delete('hat');
  const updated = readSocketBindings({ sockets: map }, root);
  assert.equal(updated.live['hand.R'].node, altSock);
  assert.equal('hat' in updated.live, false);

  // Missing/null sockets produce empty result with zero gaps.
  assert.deepEqual(Object.keys(readSocketBindings(null, root).live), []);
  assert.deepEqual(readSocketBindings({}, root).gaps, []);
  assert.deepEqual(readSocketBindings({ sockets: null }, root).gaps, []);
});

test('readSocketBindings distinguishes invalid_live_sockets from detached_socket and rejects bad containers, arrays, descriptors, and numeric keys', () => {
  const { root, head, armRLower } = makeTreeRig();
  const validNode = new THREE.Object3D();
  armRLower.add(validNode);

  // Descriptor array (elite CREATURE_SOCKETS shape) -> invalid_live_sockets, never numeric IDs or detached_socket.
  const descriptorArray = [
    { socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: { x: 0.1, y: -0.4, z: 0.2 }, inheritScale: false },
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.4, z: 0 }, inheritScale: false },
  ];
  for (const badContainer of [
    descriptorArray,
    [],
    { socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: { x: 0, y: 0, z: 0 } },
    new Set([validNode]),
    new WeakMap(),
    new Date(),
    42,
    'hand.R',
    true,
    root,
    { isObject3D: true, name: 'fake' },
    new (class SubMap extends Map {})([['hand.R', validNode]]),
    Object.assign(new Map([['hand.R', validNode]]), { extra: 1 }),
    Object.setPrototypeOf({}, Map.prototype),
    JSON.parse('{"__proto__":{"x":1},"hand.R":{}}'),
  ]) {
    const res = readSocketBindings({ sockets: badContainer }, root);
    assert.deepEqual(Object.keys(res.live), [], 'bad container must yield empty live sockets');
    assert.equal('0' in res.live, false, 'must never synthesize numeric socket ID 0');
    assert.ok(res.gaps.some((g) => g.reason === 'invalid_live_sockets'), `expected invalid_live_sockets for ${String(badContainer)}`);
    assert.equal(res.gaps.some((g) => g.reason === 'detached_socket'), false, 'bad container must not emit detached_socket');
  }

  // Descriptor object, null, primitive, and invalid keys inside a Map or dict -> invalid_live_sockets.
  const mixedMap = new Map([
    ['hand.R', validNode],
    ['desc_entry', { socketId: 'desc_entry', parentBoneId: 'head', position: { x: 0, y: 0, z: 0 } }],
    ['null_entry', null],
    ['num_entry', 123],
    ['0', validNode],
    [0, validNode],
    ['root', validNode],
    ['__display_stand', validNode],
    [' padded ', validNode],
    ['', validNode],
    ['__proto__', validNode],
  ]);
  const mixedRes = readSocketBindings({ sockets: mixedMap }, root);
  assert.deepEqual(Object.keys(mixedRes.live), ['hand.R']);
  assert.equal(mixedRes.gaps.some((g) => g.reason === 'detached_socket'), false);
  assert.ok(mixedRes.gaps.some((g) => g.target === 'desc_entry' && g.reason === 'invalid_live_sockets'));
  assert.ok(mixedRes.gaps.some((g) => g.target === '0' && g.reason === 'invalid_live_sockets'));
  assert.ok(mixedRes.gaps.some((g) => g.target === 'root' && g.reason === 'invalid_live_sockets'));

  // Root itself, display stand, userData.socketId mismatch, and cyclic parent -> invalid_live_sockets.
  const stand = new THREE.Group();
  stand.name = '__display_stand';
  const underStand = new THREE.Object3D();
  stand.add(underStand);
  root.add(stand);

  const mismatch = new THREE.Object3D();
  mismatch.userData.socketId = 'other.socket';
  head.add(mismatch);

  const cycleA = { isObject3D: true, name: 'a', userData: {} };
  const cycleB = { isObject3D: true, name: 'b', userData: {} };
  cycleA.parent = cycleB;
  cycleB.parent = cycleA;
  const selfCycle = { isObject3D: true, name: 's', userData: {} };
  selfCycle.parent = selfCycle;

  const specialRes = readSocketBindings(
    {
      sockets: new Map([
        ['root_ref', root],
        ['stand_ref', stand],
        ['under_stand', underStand],
        ['mismatch', mismatch],
        ['cycle_ab', cycleA],
        ['cycle_self', selfCycle],
      ]),
    },
    root
  );
  assert.deepEqual(Object.keys(specialRes.live), []);
  for (const id of ['root_ref', 'stand_ref', 'under_stand', 'mismatch', 'cycle_ab', 'cycle_self']) {
    assert.ok(specialRes.gaps.some((g) => g.target === id && g.reason === 'invalid_live_sockets'), `${id} should be invalid_live_sockets`);
  }

  // Disposed handle -> invalid_live_sockets.
  const disposedRes = readSocketBindings({ disposed: true, sockets: new Map([['hand.R', validNode]]) }, root);
  assert.deepEqual(Object.keys(disposedRes.live), []);
  assert.ok(disposedRes.gaps.some((g) => g.reason === 'invalid_live_sockets'));

  // Non-enumerable and symbol keys in plain dict -> rejected, valid sibling kept.
  const trickyDict = { 'hand.R': validNode };
  Object.defineProperty(trickyDict, 'hidden', { enumerable: false, value: validNode });
  trickyDict[Symbol('sym')] = validNode;
  const trickyRes = readSocketBindings({ sockets: trickyDict }, root);
  assert.deepEqual(Object.keys(trickyRes.live), ['hand.R']);
  assert.ok(trickyRes.gaps.some((g) => g.target === 'hidden' && g.reason === 'invalid_live_sockets'));
  assert.ok(trickyRes.gaps.some((g) => g.target === null && g.reason === 'invalid_live_sockets'));
});

test('readSocketBindings rejects detached, external-tree, stale-clone, unlinked, bad-transform, duplicate-name, rootless, and accessor inputs', () => {
  const rigA = makeTreeRig();
  const rigB = makeTreeRig();
  const orphan = new THREE.Object3D();
  const cloneNode = new THREE.Object3D();
  rigB.head.add(cloneNode);
  const unlinked = { isObject3D: true, name: 'unlinked', parent: rigA.head, userData: {} };
  const validNode = new THREE.Object3D();
  rigA.head.add(validNode);

  const detRes = readSocketBindings(
    { sockets: new Map([['orphan', orphan], ['stale_clone', cloneNode], ['unlinked', unlinked], ['ok', validNode]]) },
    rigA.root
  );
  assert.deepEqual(Object.keys(detRes.live), ['ok']);
  for (const id of ['orphan', 'stale_clone', 'unlinked']) {
    assert.ok(detRes.gaps.some((g) => g.target === id && g.reason === 'detached_socket'), `${id} should be detached_socket`);
  }

  // Missing scene root: never claims live attachment, never emits false detached_socket; still flags bad containers.
  const rootlessValid = readSocketBindings({ sockets: new Map([['ok', validNode], ['orphan', orphan]]) }, null);
  assert.deepEqual(Object.keys(rootlessValid.live), []);
  assert.deepEqual(rootlessValid.gaps, []);
  const rootlessBad = readSocketBindings({ sockets: [{ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: { x: 0, y: 0, z: 0 } }] }, undefined);
  assert.deepEqual(Object.keys(rootlessBad.live), []);
  assert.ok(rootlessBad.gaps.some((g) => g.reason === 'invalid_live_sockets'));

  // Invalid non-null root.
  const badRoot = readSocketBindings({ sockets: new Map([['ok', validNode]]) }, { isObject3D: false });
  assert.deepEqual(Object.keys(badRoot.live), []);
  assert.ok(badRoot.gaps.some((g) => g.reason === 'invalid_live_sockets'));

  // Bad transforms on socket node itself.
  const makeBad = (mut) => {
    const n = new THREE.Object3D();
    rigA.head.add(n);
    mut(n);
    return n;
  };
  const badTransforms = new Map([
    ['nan_pos', makeBad((n) => { n.position.x = Number.NaN; })],
    ['inf_pos', makeBad((n) => { n.position.y = Number.POSITIVE_INFINITY; })],
    ['zero_quat', makeBad((n) => { n.quaternion.set(0, 0, 0, 0); })],
    ['zero_scale', makeBad((n) => { n.scale.set(0, 1, 1); })],
    ['neg_scale', makeBad((n) => { n.scale.set(-1, -1, -1); })],
    ['nonuniform_scale', makeBad((n) => { n.scale.set(2, 1, 1); })],
    ['sheared_mat', makeBad((n) => { n.matrixAutoUpdate = false; n.matrix.makeShear(0.5, 0, 0, 0, 0, 0); })],
    ['bad_affine', makeBad((n) => { n.matrixAutoUpdate = false; n.matrix.elements[15] = 0; })],
    ['nan_mat', makeBad((n) => { n.matrix.elements[0] = Number.NaN; })],
  ]);
  const txRes = readSocketBindings({ sockets: badTransforms }, rigA.root);
  assert.deepEqual(Object.keys(txRes.live), []);
  for (const id of badTransforms.keys()) {
    assert.ok(txRes.gaps.some((g) => g.target === id && g.reason === 'invalid_socket_transform'), `${id} should be invalid_socket_transform`);
  }

  // Non-uniform ancestor scale is allowed (rigid mounts strip ancestor scale); NaN ancestor fails.
  const scaledRig = makeTreeRig();
  scaledRig.torso.scale.set(1.3, 0.9, 1.0);
  const scaledSock = new THREE.Object3D();
  scaledRig.head.add(scaledSock);
  assert.deepEqual(Object.keys(readSocketBindings({ sockets: { hat: scaledSock } }, scaledRig.root).live), ['hat']);

  scaledRig.torso.position.z = Number.NaN;
  const nanAnc = readSocketBindings({ sockets: { hat: scaledSock } }, scaledRig.root);
  assert.deepEqual(Object.keys(nanAnc.live), []);
  assert.ok(nanAnc.gaps.some((g) => g.target === 'hat' && g.reason === 'invalid_socket_transform'));

  // Same-name collision in mounted tree (duplicate socket node name & duplicate parent bone name).
  const dupRig = makeTreeRig();
  const s1 = new THREE.Object3D();
  s1.name = 'hat';
  const s2 = new THREE.Object3D();
  s2.name = 'hat';
  dupRig.head.add(s1, s2);
  const dupSockRes = readSocketBindings({ sockets: { hat: s1 } }, dupRig.root);
  assert.deepEqual(Object.keys(dupSockRes.live), []);
  assert.ok(dupSockRes.gaps.some((g) => g.target === 'hat' && g.reason === 'duplicate_socket'));

  const dupBoneRig = makeTreeRig();
  const head2 = new THREE.Group();
  head2.name = 'head';
  dupBoneRig.torso.add(head2);
  const underHead = new THREE.Object3D();
  dupBoneRig.head.add(underHead);
  const dupBoneRes = readSocketBindings({ sockets: { crown: underHead } }, dupBoneRig.root);
  assert.deepEqual(Object.keys(dupBoneRes.live), []);
  assert.ok(dupBoneRes.gaps.some((g) => g.target === 'crown' && g.reason === 'ambiguous_parent_bone'));

  // Tagged socket child sharing its parent bone name (PlayableAvatarRig convention) is allowed when unique; a second tagged socket with the same id is rejected.
  const taggedRig = makeTreeRig();
  const headSock = new THREE.Group();
  headSock.name = 'head';
  headSock.userData.socketId = 'head';
  taggedRig.head.add(headSock);
  const taggedOk = readSocketBindings({ sockets: { head: headSock } }, taggedRig.root);
  assert.deepEqual(Object.keys(taggedOk.live), ['head']);
  assert.equal(taggedOk.live.head.parentBoneId, 'head');
  assert.deepEqual(taggedOk.gaps, []);
  const headSockDup = new THREE.Group();
  headSockDup.name = 'head';
  headSockDup.userData.socketId = 'head';
  taggedRig.head.add(headSockDup);
  const taggedBad = readSocketBindings({ sockets: { head: headSock } }, taggedRig.root);
  assert.deepEqual(Object.keys(taggedBad.live), []);
  assert.ok(taggedBad.gaps.some((g) => g.target === 'head' && g.reason === 'duplicate_socket'));

  // Accessors / getters fail closed with zero invocations.
  let getterHits = 0;
  const handleGetter = {};
  Object.defineProperty(handleGetter, 'sockets', { enumerable: true, get() { getterHits += 1; return {}; } });
  assert.ok(readSocketBindings(handleGetter, rigA.root).gaps.some((g) => g.reason === 'invalid_live_sockets'));

  const protoWithGetter = {};
  Object.defineProperty(protoWithGetter, 'sockets', { enumerable: true, get() { getterHits += 1; return {}; } });
  assert.ok(readSocketBindings(Object.create(protoWithGetter), rigA.root).gaps.some((g) => g.reason === 'invalid_live_sockets'));

  const disposedGetter = { sockets: { ok: validNode } };
  Object.defineProperty(disposedGetter, 'disposed', { enumerable: true, get() { getterHits += 1; return false; } });
  assert.ok(readSocketBindings(disposedGetter, rigA.root).gaps.some((g) => g.reason === 'invalid_live_sockets'));

  const dictWithGetter = { ok: validNode };
  Object.defineProperty(dictWithGetter, 'trap', { enumerable: true, get() { getterHits += 1; return validNode; } });
  const dictGetterRes = readSocketBindings({ sockets: dictWithGetter }, rigA.root);
  assert.deepEqual(Object.keys(dictGetterRes.live), ['ok']);
  assert.ok(dictGetterRes.gaps.some((g) => g.target === 'trap' && g.reason === 'invalid_live_sockets'));

  const nodeWithParentGetter = { isObject3D: true, userData: {} };
  Object.defineProperty(nodeWithParentGetter, 'parent', { enumerable: true, get() { getterHits += 1; return rigA.head; } });
  const nodeWithUdGetter = { isObject3D: true, parent: rigA.head, userData: {} };
  Object.defineProperty(nodeWithUdGetter.userData, 'canonicalBoneId', { enumerable: true, get() { getterHits += 1; return 'head'; } });
  const nodeWithPosGetter = { isObject3D: true, parent: rigA.head, userData: {}, position: {} };
  Object.defineProperty(nodeWithPosGetter.position, 'x', { enumerable: true, get() { getterHits += 1; return 0; } });
  const nodeGetterRes = readSocketBindings(
    { sockets: new Map([['p', nodeWithParentGetter], ['u', nodeWithUdGetter], ['x', nodeWithPosGetter]]) },
    rigA.root
  );
  assert.deepEqual(Object.keys(nodeGetterRes.live), []);
  assert.equal(getterHits, 0, 'no getter may ever be invoked by readSocketBindings');
});

test('BodyBindings keeps independent authored sockets when live sockets array is invalid, omits live sockets without root, and closes duplicate authored names', () => {
  const bindings = compileBodyBindings([
    {
      id: 'biped_test',
      archetype: 'biped',
      equipmentSlots: {
        main_hand: { sockets: ['hand.R'], requiredChain: 'arm_R', side: 'R' },
        off_hand: { sockets: ['hand.L'], requiredChain: 'arm_L', side: 'L' },
      },
    },
  ]);

  const { root, head, armRLower, bones } = makeTreeRig();
  const authored = [
    { socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: { x: 0.1, y: -0.2, z: 0.05 }, inheritScale: false },
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.2, z: 0 }, inheritScale: false },
  ];

  // Elite-style array assigned to live handle.sockets without authored declarations grants zero sockets and zero numeric IDs.
  const noAuthored = bindings.resolve({
    entry: { id: 'elite_bad_only', motionProfile: { archetype: 'biped' }, creatureMeta: {} },
    nodes: { root, bones, sockets: authored },
  });
  assert.deepEqual(noAuthored.wearable.socketIds, []);
  assert.equal(noAuthored.sockets.includes('0'), false);
  assert.equal(noAuthored.equipmentSlots.slots.main_hand.bound, false);
  assert.ok(noAuthored.gaps.some((g) => g.reason === 'invalid_live_sockets'));
  assert.equal(noAuthored.gaps.some((g) => g.reason === 'detached_socket'), false);

  // Same invalid array alongside independent valid entry.creatureMeta.sockets keeps the authored sockets (source='entry') while recording invalid_live_sockets.
  const withAuthored = bindings.resolve({
    entry: { id: 'elite_with_authored', motionProfile: { archetype: 'biped' }, creatureMeta: { sockets: authored } },
    nodes: { root, bones, sockets: authored },
  });
  assert.deepEqual(withAuthored.wearable.socketIds, ['hand.R', 'head']);
  assert.equal(withAuthored.wearable.sockets.every((s) => s.source === 'entry'), true);
  assert.equal(withAuthored.wearable.ready, false);
  assert.ok(withAuthored.gaps.some((g) => g.reason === 'invalid_live_sockets'));

  // Without scene root (root: null), live socket is NOT claimed as connected, while authored declaration remains.
  const liveHand = new THREE.Object3D();
  armRLower.add(liveHand);
  const rootless = bindings.resolve({
    entry: { id: 'rootless_rig', motionProfile: { archetype: 'biped' }, creatureMeta: { sockets: authored.slice(1) } },
    nodes: { root: null, bones, sockets: new Map([['hand.R', liveHand]]) },
  });
  assert.equal(rootless.wearable.socketIds.includes('hand.R'), false);
  assert.equal(rootless.wearable.socketIds.includes('head'), true);
  assert.equal(rootless.equipmentSlots.slots.main_hand.bound, false);

  // Duplicate authored socket closes the conflicting socketId even when a live socket shares the same name.
  const liveHat = new THREE.Object3D();
  head.add(liveHat);
  const dupAuthored = bindings.resolve({
    entry: {
      id: 'dup_authored_rig',
      motionProfile: { archetype: 'biped' },
      creatureMeta: {
        sockets: [
          { socketId: 'hat', parentBoneId: 'head', position: { x: 0, y: 0.1, z: 0 } },
          { socketId: 'hat', parentBoneId: 'head', position: { x: 0, y: 0.2, z: 0 } },
        ],
      },
    },
    nodes: { root, bones, sockets: new Map([['hat', liveHat]]) },
  });
  assert.equal(dupAuthored.wearable.socketIds.includes('hat'), false);
  assert.ok(dupAuthored.gaps.some((g) => g.target === 'hat' && g.reason === 'duplicate_socket'));
});

test('appendageChains compiles two pincers and two antennae into four disjoint chains and preserves signal/dig/weave', () => {
  const compiler = compileBodyBindings([
    { id: 'crab_def', archetype: 'crustacean_arachnid', capabilities: { implementations: ['social', 'habit'] } },
  ]);
  const compiled = compiler.resolve({ entry: makeCrabEntry(), nodes: makeCrabNodes() });
  assert.deepEqual(compiled.appendageChains, [
    ['antenna_L'],
    ['antenna_R'],
    ['pincer_L_base', 'pincer_L_tip'],
    ['pincer_R_base', 'pincer_R_tip'],
  ]);
  assert.deepEqual(compiled.chains.appendages, [
    'antenna_L',
    'antenna_R',
    'pincer_L_base',
    'pincer_L_tip',
    'pincer_R_base',
    'pincer_R_tip',
  ]);
  assert.deepEqual(compiled.gaps, []);

  // resolveAppendages matches creatureVocabulary.resolveAppendages identically.
  const proof = resolveAppendages(compiled);
  assert.deepEqual(proof, creatureVocabulary.resolveAppendages(compiled));
  assert.equal(proof.ok, true);
  assert.equal(proof.source, 'compiled');
  assert.equal(proof.chains.length, 4);
  assert.equal(proof.intactChains.length, 4);
  assert.equal(proof.brokenChains.length, 0);
  assert.equal(proof.bones.length, 6);

  // Also works when passed without skeleton (as preview/CLI normalized binding) as long as appendageChains + joints are present.
  const previewBinding = {
    entryId: compiled.entryId,
    archetype: compiled.archetype,
    implementations: ['base', 'social', 'habit'],
    availableActions: compiled.actions.available,
    joints: compiled.joints,
    chains: compiled.chains,
    appendageChains: compiled.appendageChains,
  };
  assert.equal(resolveAppendages(previewBinding).ok, true);
  assert.equal(resolveAppendages(previewBinding).source, 'explicit');

  for (const [key, context] of [
    ['signal', {}],
    ['dig', { surface: { at: [0, 0, 0] } }],
    ['weave', { webAnchor: [0, 1, 0] }],
  ]) {
    const rCompiled = creatureVocabulary.resolve({ key, binding: compiled, context });
    assert.equal(rCompiled.ok, true, `compiled ${key} should pass: ${rCompiled.reason}`);
    assert.ok(rCompiled.usedChains.includes('appendages'), `${key} should use appendages`);
    const rPreview = creatureVocabulary.resolve({ key, binding: previewBinding, context });
    assert.equal(rPreview.ok, true, `preview ${key} should pass: ${rPreview.reason}`);
  }

  // Non-bilateral (3 tentacles) and branching (1 base + 2 tips) decompose cleanly without overlapping.
  const triNodes = [
    { name: 'root', parentId: null },
    { name: 'torso', parentId: 'root' },
    { name: 'tentacle_1_a', parentId: 'torso' },
    { name: 'tentacle_1_b', parentId: 'tentacle_1_a' },
    { name: 'tentacle_2_a', parentId: 'torso' },
    { name: 'tentacle_3_a', parentId: 'torso' },
    { name: 'tentacle_3_b', parentId: 'tentacle_3_a' },
  ];
  const triCompiled = compiler.resolve({ entry: makeCrabEntry({ id: 'tri_tentacle' }), nodes: triNodes });
  assert.deepEqual(triCompiled.appendageChains, [
    ['tentacle_1_a', 'tentacle_1_b'],
    ['tentacle_2_a'],
    ['tentacle_3_a', 'tentacle_3_b'],
  ]);
  assert.equal(resolveAppendages(triCompiled).ok, true);

  const branchNodes = [
    { name: 'root', parentId: null },
    { name: 'torso', parentId: 'root' },
    { name: 'pincer_L_base', parentId: 'torso' },
    { name: 'pincer_L_dactyl', parentId: 'pincer_L_base' },
    { name: 'pincer_L_pollex', parentId: 'pincer_L_base' },
  ];
  const branchProof = resolveAppendages({ joints: branchNodes });
  assert.equal(branchProof.ok, true);
  assert.equal(branchProof.source, 'inferred');
  assert.deepEqual(branchProof.chains, [
    ['pincer_L_base', 'pincer_L_dactyl'],
    ['pincer_L_pollex'],
  ]);
  assert.deepEqual(branchProof.bones, ['pincer_L_base', 'pincer_L_dactyl', 'pincer_L_pollex']);

  // Without nodes, appendageChains is null.
  const noNodes = compiler.resolve({ entry: makeCrabEntry(), nodes: null });
  assert.equal(noNodes.appendageChains, null);
});

test('appendage validation distinguishes explicit self-reported, compiled, and inferred; rejects missing parent, cycles, duplicates, side-mismatch, coverage drift, and accessors', () => {
  const compiler = compileBodyBindings([
    { id: 'crab_def', archetype: 'crustacean_arachnid', capabilities: { implementations: ['social', 'habit'] } },
  ]);
  const crabNodes = makeCrabNodes();
  const compiled = compiler.resolve({ entry: makeCrabEntry(), nodes: crabNodes });

  // Non-compiled self-reported 1D flat array without appendageChains -> strict linear check rejects multi-limb array.
  const selfReportedFlat = {
    entryId: 'raw_crab',
    archetype: 'crustacean_arachnid',
    implementations: ['base', 'social', 'habit'],
    joints: compiled.joints,
    chains: { appendages: ['pincer_L_base', 'pincer_L_tip', 'pincer_R_base', 'pincer_R_tip'] },
  };
  assert.equal(resolveAppendages(selfReportedFlat).reason, 'broken_chain');
  assert.equal(creatureVocabulary.resolve({ key: 'signal', binding: selfReportedFlat }).reason, 'broken_chain');

  // Non-compiled self-reported 1D contiguous single chain -> accepted as explicit.
  const selfReportedLinear = {
    joints: compiled.joints,
    chains: { appendages: ['pincer_L_base', 'pincer_L_tip'] },
  };
  const linProof = resolveAppendages(selfReportedLinear);
  assert.equal(linProof.ok, true);
  assert.equal(linProof.source, 'explicit');
  assert.deepEqual(linProof.chains, [['pincer_L_base', 'pincer_L_tip']]);

  // Boolean true is rejected (never bypasses proof).
  const boolTrue = { joints: compiled.joints, chains: { appendages: true } };
  assert.equal(resolveAppendages(boolTrue).reason, 'invalid_chain');
  assert.equal(creatureVocabulary.resolve({ key: 'signal', binding: { ...selfReportedFlat, chains: { appendages: true } } }).reason, 'broken_chain');

  // Explicit definition subset compiles only declared bones; explicit broken definition rejects entire appendages without re-inferring.
  const explicitSubCompiler = compileBodyBindings([
    { id: 'explicit_sub', archetype: 'crustacean_arachnid', chains: { appendages: ['pincer_L_base', 'pincer_L_tip'] }, capabilities: { implementations: ['social'] } },
  ]);
  const subCompiled = explicitSubCompiler.resolve({ entry: makeCrabEntry(), nodes: crabNodes });
  assert.deepEqual(subCompiled.appendageChains, [['pincer_L_base', 'pincer_L_tip']]);
  assert.deepEqual(subCompiled.chains.appendages, ['pincer_L_base', 'pincer_L_tip']);

  const detachedNodes = crabNodes.map((n) => (n.name === 'pincer_R_base' ? { ...n, parentId: 'phantom' } : n));
  const explicitAllCompiler = compileBodyBindings([
    {
      id: 'explicit_all',
      archetype: 'crustacean_arachnid',
      chains: { appendages: ['pincer_L_base', 'pincer_L_tip', 'pincer_R_base', 'pincer_R_tip'] },
      capabilities: { implementations: ['social'] },
    },
  ]);
  const explicitBad = explicitAllCompiler.resolve({ entry: makeCrabEntry(), nodes: detachedNodes });
  assert.deepEqual(explicitBad.appendageChains, []);
  assert.equal(explicitBad.chains.appendages, null);
  assert.equal(resolveAppendages(explicitBad).reason, 'broken_chain');
  assert.equal(creatureVocabulary.resolve({ key: 'signal', binding: explicitBad }).reason, 'broken_chain');

  // Inferred mode isolates the detached right pincer (both base & tip excluded) and keeps left pincer + antennae intact.
  const inferredIsolated = compiler.resolve({ entry: makeCrabEntry(), nodes: detachedNodes });
  assert.deepEqual(inferredIsolated.appendageChains, [
    ['antenna_L'],
    ['antenna_R'],
    ['pincer_L_base', 'pincer_L_tip'],
  ]);
  assert.deepEqual(inferredIsolated.chains.appendages, ['antenna_L', 'antenna_R', 'pincer_L_base', 'pincer_L_tip']);
  assert.ok(inferredIsolated.gaps.some((g) => g.target === 'pincer_R_base' && g.reason === 'missing_parent'));
  assert.equal(resolveAppendages(inferredIsolated).ok, true);

  // Coverage mismatch rejections.
  assert.equal(
    resolveAppendages({ ...compiled, appendageChains: compiled.appendageChains.slice(0, 3) }).reason,
    'coverage_mismatch'
  );
  assert.equal(
    resolveAppendages({ ...compiled, chains: { appendages: ['antenna_L'] } }).reason,
    'coverage_mismatch'
  );
  assert.equal(
    resolveAppendages({ ...compiled, appendageChains: [] }).reason,
    'coverage_mismatch'
  );
  assert.equal(
    resolveAppendages({ ...compiled, chains: { appendages: null } }).reason,
    'coverage_mismatch'
  );
  assert.equal(
    resolveAppendages({ ...compiled, chains: {} }).reason,
    'coverage_mismatch'
  );

  // Duplicate bone in chains / across chains / duplicated joint name / shared object reference.
  assert.equal(
    resolveAppendages({
      joints: compiled.joints,
      chains: { appendages: ['antenna_L', 'antenna_R'] },
      appendageChains: [['antenna_L'], ['antenna_L']],
    }).reason,
    'duplicate_bone'
  );
  const dupJointArr = [...crabNodes, { name: 'antenna_L', parentId: 'head' }];
  assert.equal(
    resolveAppendages({ joints: dupJointArr, chains: { appendages: ['antenna_L'] }, appendageChains: [['antenna_L']] }).reason,
    'duplicate_bone'
  );
  const sharedObj = { parentId: 'head' };
  const sharedJoints = { root: { parentId: null }, head: { parentId: 'root' }, antenna_L: sharedObj, antenna_R: sharedObj };
  assert.equal(
    resolveAppendages({ joints: sharedJoints, chains: { appendages: ['antenna_L', 'antenna_R'] }, appendageChains: [['antenna_L'], ['antenna_R']] }).reason,
    'duplicate_bone'
  );
  const sharedWithArm = {
    root: { parentId: null },
    torso: { parentId: 'root' },
    arm_L_lower: sharedObj,
    pincer_R_tip: sharedObj,
  };
  assert.equal(
    resolveAppendages({ joints: sharedWithArm, chains: { appendages: ['pincer_R_tip'] } }).reason,
    'duplicate_bone'
  );

  // Cycles (self-loop, 2-node, ancestor).
  assert.equal(
    resolveAppendages({
      joints: { root: { parentId: null }, antenna_L: { parentId: 'antenna_L' } },
      chains: { appendages: ['antenna_L'] },
    }).reason,
    'parent_cycle'
  );
  assert.equal(
    resolveAppendages({
      joints: { root: { parentId: null }, antenna_L: { parentId: 'antenna_R' }, antenna_R: { parentId: 'antenna_L' } },
      chains: { appendages: ['antenna_L', 'antenna_R'] },
    }).reason,
    'parent_cycle'
  );
  assert.equal(
    resolveAppendages({
      joints: { root: { parentId: null }, x: { parentId: 'y' }, y: { parentId: 'x' }, antenna_L: { parentId: 'x' } },
      chains: { appendages: ['antenna_L'] },
    }).reason,
    'parent_cycle'
  );

  // Missing parent: null rootless appendage, disconnected from root, string-only joints without parentId.
  assert.equal(
    resolveAppendages({
      joints: { root: { parentId: null }, antenna_L: { parentId: null } },
      chains: { appendages: ['antenna_L'] },
    }).reason,
    'missing_parent'
  );
  assert.equal(
    resolveAppendages({
      joints: { root: { parentId: null }, head: { parentId: null }, antenna_L: { parentId: 'head' } },
      chains: { appendages: ['antenna_L'] },
    }).reason,
    'missing_parent'
  );
  assert.equal(
    resolveAppendages({ joints: ['head', 'antenna_L'], chains: { appendages: ['antenna_L'] } }).reason,
    'missing_parent'
  );
  assert.equal(
    resolveAppendages({ chains: { appendages: ['antenna_L'] } }).reason,
    'missing_joints'
  );

  // Empty bone and empty parent bone.
  const emptyNodes = crabNodes.map((n) => (n.name === 'antenna_L' ? { ...n, empty: true } : n));
  assert.equal(
    resolveAppendages({ joints: emptyNodes, chains: { appendages: ['antenna_L'] } }).reason,
    'empty_bone'
  );
  const emptyParentNodes = crabNodes.map((n) => (n.name === 'pincer_L_base' ? { ...n, vertexCount: 0 } : n));
  assert.equal(
    resolveAppendages({ joints: emptyParentNodes, chains: { appendages: ['pincer_L_tip'] } }).reason,
    'empty_bone'
  );

  // Skipped intermediate parent (pincer_L_base -> pincer_L_mid -> pincer_L_tip, missing mid).
  const midNodes = [
    { name: 'root', parentId: null },
    { name: 'torso', parentId: 'root' },
    { name: 'pincer_L_base', parentId: 'torso' },
    { name: 'pincer_L_mid', parentId: 'pincer_L_base' },
    { name: 'pincer_L_tip', parentId: 'pincer_L_mid' },
  ];
  assert.equal(
    resolveAppendages({
      joints: midNodes,
      chains: { appendages: ['pincer_L_base', 'pincer_L_tip'] },
      appendageChains: [['pincer_L_base'], ['pincer_L_tip']],
    }).reason,
    'broken_chain'
  );

  // Cross-side mixing (right child on left parent, and via neutral intermediate).
  const crossNodes = [
    { name: 'root', parentId: null },
    { name: 'torso', parentId: 'root' },
    { name: 'pincer_L_base', parentId: 'torso' },
    { name: 'pincer_R_tip', parentId: 'pincer_L_base' },
  ];
  assert.equal(
    resolveAppendages({ joints: crossNodes, chains: { appendages: ['pincer_L_base', 'pincer_R_tip'] } }).reason,
    'side_mismatch'
  );
  const crossMidNodes = [
    { name: 'root', parentId: null },
    { name: 'torso', parentId: 'root' },
    { name: 'pincer_L_base', parentId: 'torso' },
    { name: 'bridge_mid', parentId: 'pincer_L_base' },
    { name: 'pincer_R_tip', parentId: 'bridge_mid' },
  ];
  assert.equal(
    resolveAppendages({
      joints: crossMidNodes,
      chains: { appendages: ['pincer_L_base', 'bridge_mid', 'pincer_R_tip'] },
      appendageChains: [['pincer_L_base', 'bridge_mid', 'pincer_R_tip']],
    }).reason,
    'side_mismatch'
  );

  // Stale compiled appendageChains after a clone detaches pincer_L_tip onto torso -> broken_chain.
  const mutatedJoints = { ...compiled.joints, pincer_L_tip: { ...compiled.joints.pincer_L_tip, parentId: 'torso' } };
  assert.equal(resolveAppendages({ ...compiled, joints: mutatedJoints }).reason, 'broken_chain');

  // Root bone rejected inside appendages.
  assert.equal(
    resolveAppendages({ joints: compiled.joints, chains: { appendages: ['root'] } }).reason,
    'invalid_chain'
  );

  // parentIndex array format and Map format (CreatureMotionDriver jointByName shape).
  const idxJoints = [
    { name: 'torso', parentIndex: -1 },
    { name: 'head', parentIndex: 0 },
    { name: 'antenna_L', parentIndex: 1, side: -1 },
    { name: 'antenna_R', parentIndex: 1, side: 1 },
  ];
  const idxProof = resolveAppendages({ joints: idxJoints });
  assert.equal(idxProof.ok, true);
  assert.deepEqual(idxProof.chains, [['antenna_L'], ['antenna_R']]);

  const driverMap = new Map([
    ['root', { joint: { name: 'root', parentId: null } }],
    ['head', { joint: { name: 'head', parentId: 'root' } }],
    ['antenna_L', { joint: { name: 'antenna_L', parentId: 'head' } }],
  ]);
  const mapProof = resolveAppendages({ joints: driverMap });
  assert.equal(mapProof.ok, true);
  assert.deepEqual(mapProof.chains, [['antenna_L']]);

  // Accessors on binding/chains/appendageChains/joints fail closed with zero getter hits.
  let hits = 0;
  const g1 = {};
  Object.defineProperty(g1, 'appendageChains', { enumerable: true, get() { hits += 1; return []; } });
  assert.equal(resolveAppendages(g1).reason, 'invalid_binding');
  assert.equal(creatureVocabulary.resolve({ key: 'signal', binding: g1 }).reason, 'invalid_binding');

  const g2Chains = {};
  Object.defineProperty(g2Chains, 'appendages', { enumerable: true, get() { hits += 1; return ['antenna_L']; } });
  assert.equal(resolveAppendages({ joints: compiled.joints, chains: g2Chains }).reason, 'invalid_binding');
  assert.equal(creatureVocabulary.resolve({ key: 'signal', binding: { joints: compiled.joints, chains: g2Chains } }).reason, 'invalid_binding');

  const g3Joints = { root: { parentId: null }, head: { parentId: 'root' } };
  Object.defineProperty(g3Joints, 'antenna_L', { enumerable: true, get() { hits += 1; return { parentId: 'head' }; } });
  assert.equal(resolveAppendages({ joints: g3Joints }).reason, 'invalid_binding');
  assert.equal(creatureVocabulary.resolve({ key: 'signal', binding: { joints: g3Joints } }).reason, 'invalid_binding');

  const g4Arr = [];
  Object.defineProperty(g4Arr, 0, { enumerable: true, get() { hits += 1; return ['antenna_L']; } });
  assert.equal(resolveAppendages({ joints: compiled.joints, appendageChains: g4Arr }).reason, 'invalid_chain');
  assert.equal(hits, 0, 'no getter may ever be invoked while validating appendages');
});

test('dynamic brokenParts isolate single injured appendages and reject signal/dig/weave with broken_limb when all are broken', () => {
  const compiler = compileBodyBindings([
    { id: 'crab_def', archetype: 'crustacean_arachnid', capabilities: { implementations: ['social', 'habit'] } },
  ]);
  const compiled = compiler.resolve({ entry: makeCrabEntry(), nodes: makeCrabNodes() });

  // Single injured pincer leaves 3 intact chains; signal/dig/weave remain available.
  const oneBroken = resolveAppendages({ ...compiled, brokenParts: ['pincer_L_base'] });
  assert.equal(oneBroken.ok, true);
  assert.equal(oneBroken.chains.length, 4);
  assert.deepEqual(oneBroken.brokenChains, [['pincer_L_base', 'pincer_L_tip']]);
  assert.deepEqual(oneBroken.intactChains, [['antenna_L'], ['antenna_R'], ['pincer_R_base', 'pincer_R_tip']]);
  assert.equal(creatureVocabulary.resolve({ key: 'signal', binding: compiled, context: { brokenParts: ['pincer_L'] } }).ok, true);

  // Left-side injury keeps right-side chains intact.
  const leftBroken = resolveAppendages({ ...compiled, brokenParts: ['appendage_L'] });
  assert.equal(leftBroken.ok, true);
  assert.deepEqual(leftBroken.intactChains, [['antenna_R'], ['pincer_R_base', 'pincer_R_tip']]);

  // Proximal injury in a branching appendage disables downstream sibling branch too.
  const branchJoints = [
    { name: 'root', parentId: null },
    { name: 'torso', parentId: 'root' },
    { name: 'pincer_L_base', parentId: 'torso' },
    { name: 'pincer_L_dactyl', parentId: 'pincer_L_base' },
    { name: 'pincer_L_pollex', parentId: 'pincer_L_base' },
  ];
  const branchBroken = resolveAppendages({ joints: branchJoints, brokenParts: ['pincer_L_base'] });
  assert.equal(branchBroken.ok, false);
  assert.equal(branchBroken.reason, 'broken_limb');
  assert.equal(branchBroken.intactChains.length, 0);
  assert.equal(branchBroken.chains.length, 2);

  // Union of binding.brokenParts and ctx.brokenParts breaks all 4 chains -> broken_limb without mutating inputs.
  const staticBroken = Object.freeze({ ...compiled, brokenParts: Object.freeze(['pincer_L', 'pincer_R']) });
  const ctxBroken = Object.freeze({ brokenParts: new Set(['antenna_L', 'antenna_R']) });
  for (const [key, extraCtx] of [
    ['signal', {}],
    ['dig', { surface: { at: [0, 0, 0] } }],
    ['weave', { webAnchor: [0, 1, 0] }],
  ]) {
    const res = creatureVocabulary.resolve({ key, binding: staticBroken, context: { ...extraCtx, brokenParts: ctxBroken.brokenParts } });
    assert.equal(res.ok, false, `${key} should fail when all appendages broken`);
    assert.equal(res.reason, 'broken_limb', `${key} should fail with broken_limb`);
  }

  // Whole-set 'appendages' in ctx.brokenParts also yields broken_limb and omits optional appendages channel on swim.
  const allBrokenSig = creatureVocabulary.resolve({ key: 'signal', binding: compiled, context: { brokenParts: ['appendages'] } });
  assert.equal(allBrokenSig.reason, 'broken_limb');
  assert.equal(allBrokenSig.fallback, 'scan');
  const allBrokenSigTarget = creatureVocabulary.resolve({
    key: 'signal',
    binding: compiled,
    context: { target: [1, 0, 0], brokenParts: ['appendages'] },
  });
  assert.equal(allBrokenSigTarget.reason, 'broken_limb');
  assert.equal(allBrokenSigTarget.fallback, 'look');

  const swimBroken = creatureVocabulary.resolve({ key: 'swim', binding: compiled, context: { environment: 'water', brokenParts: ['appendages'] } });
  assert.equal(swimBroken.ok, true);
  assert.equal(swimBroken.channels.includes('appendages'), false);
  assert.equal(swimBroken.omittedChannels.includes('appendages'), true);

  // Recovery when ctx.brokenParts is cleared on the next frame.
  const recovered = creatureVocabulary.resolve({ key: 'signal', binding: compiled, context: { brokenParts: [] } });
  assert.equal(recovered.ok, true);

  // Appendage-less deer does not falsely report broken_limb for signal when ctx.brokenParts has ['appendages'].
  const deer = compiler.resolve({
    entry: { id: 'deer', motionProfile: { archetype: 'quadruped' }, creatureMeta: { loftVerified: true } },
    nodes: [{ name: 'root', parentId: null }, { name: 'torso', parentId: 'root' }, { name: 'head', parentId: 'torso' }],
  });
  const deerSig = creatureVocabulary.resolve({
    key: 'signal',
    binding: { ...deer, implementations: ['base', 'social'] },
    context: { brokenParts: ['appendages'] },
  });
  assert.equal(deerSig.reason, 'missing_chain');
});
