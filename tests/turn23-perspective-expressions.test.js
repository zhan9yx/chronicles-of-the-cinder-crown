/**
 * @file tests/turn23-perspective-expressions.test.js
 * Turn 23 WP-23J (A14): Unworn third-person facial expression visibility and
 * camera round-trip safety in `PlayerPerspective`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import * as PlayerPerspectiveMod from '../src/app/PlayerPerspective.js';
import { PlayerPerspective } from '../src/app/PlayerPerspective.js';
import { RENDER_DOMAINS, getObjectRenderDomain, tagRenderDomain } from '../src/engine/hybrid/RenderDomainPolicy.js';
import { pack as REAL_FACE_PACK } from '../src/content/packs/races_classes/race_facial_expressions/index.js';
import { liveExemplar } from '../src/dev/LiveExemplars.js';

const FACE_PACK_ID = 'pack_c7_race_facial_expressions';

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

async function flushMicrotasks(turns = 10) {
  for (let i = 0; i < turns; i += 1) {
    await Promise.resolve();
  }
}

function findFacialRoots(head) {
  if (!head || !Array.isArray(head.children)) return [];
  return head.children.filter((ch) => getObjectRenderDomain(ch) === RENDER_DOMAINS.FACIAL_EXPRESSION);
}

function findHeadMesh(head) {
  if (!head || !Array.isArray(head.children)) return null;
  return head.children.find((ch) => ch.isMesh && ch.userData?.bodyRegionId === 'HEAD') || null;
}

function findNodeByName(root, name) {
  let found = null;
  root.traverse((node) => {
    if (!found && node.name === name) found = node;
  });
  return found;
}

function trackGpuResources(root, counters) {
  const seenGeo = new Set();
  const seenMat = new Set();
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.geometry && !seenGeo.has(obj.geometry)) {
      seenGeo.add(obj.geometry);
      counters.geoAllocated += 1;
      obj.geometry.addEventListener('dispose', () => {
        counters.geoDisposed += 1;
      });
    }
    if (obj.material && !seenMat.has(obj.material)) {
      seenMat.add(obj.material);
      counters.matAllocated += 1;
      obj.material.addEventListener('dispose', () => {
        counters.matDisposed += 1;
      });
    }
  });
}

function assertSingleSilhouette(h, label) {
  const avatarVisible = Boolean(h.perspective.avatar?.root?.visible);
  const originalVisible = h.originalBody.visible;
  assert.notEqual(
    avatarVisible && originalVisible,
    true,
    `${label}: double silhouette (avatar.root and originalBody both visible)`
  );
  assert.equal(h.originalHidden.visible, false, `${label}: originally hidden node must stay hidden`);
  assert.equal(h.ringMesh.visible, true, `${label}: selection ring must stay visible`);
}

function makeCachedLoader(pack = REAL_FACE_PACK) {
  let loadCalls = 0;
  let disposed = 0;
  return {
    get loadCalls() { return loadCalls; },
    get disposed() { return disposed; },
    loader: {
      getLoaded: (id) => (id === FACE_PACK_ID ? pack : undefined),
      async loadPack(id) {
        loadCalls += 1;
        assert.equal(id, FACE_PACK_ID);
        return pack;
      },
      dispose() {
        disposed += 1;
      },
    },
  };
}

function makeDeferredLoader() {
  let loadCalls = 0;
  let disposed = 0;
  const pending = [];
  return {
    get loadCalls() { return loadCalls; },
    get disposed() { return disposed; },
    pending,
    loader: {
      getLoaded: () => undefined,
      async loadPack(id) {
        loadCalls += 1;
        assert.equal(id, FACE_PACK_ID);
        const def = createDeferred();
        pending.push(def);
        return def.promise;
      },
      dispose() {
        disposed += 1;
      },
    },
  };
}

function makeHarness(opts = {}) {
  const raceId = 'raceId' in opts ? opts.raceId : 'elf';
  const subraceId = opts.subraceId;
  const originId = opts.originId;
  const hp = 'hp' in opts ? opts.hp : 100;
  const maxHp = 'maxHp' in opts ? opts.maxHp : 100;
  const worldPorts = 'worldPorts' in opts ? opts.worldPorts : { avatarExpressions: true };
  const loader = opts.loader;
  const equippedItems = opts.equippedItems ?? [];
  const distance = 'distance' in opts ? opts.distance : 3.2;

  const unit = { id: opts.actorId ?? 'hero_1', hp, maxHp };
  if (raceId !== undefined) unit.raceId = raceId;
  if (subraceId !== undefined) unit.subraceId = subraceId;
  if (originId !== undefined) unit.originId = originId;

  const mesh = 'mesh' in opts ? opts.mesh : new THREE.Group();
  const originalBody = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.6, 0.3), new THREE.MeshBasicMaterial());
  originalBody.name = 'authored_body';
  const originalHidden = new THREE.Group();
  originalHidden.name = 'authored_hidden';
  originalHidden.visible = false;
  const ringMesh = new THREE.Group();
  ringMesh.name = 'selection_ring';
  if (mesh && typeof mesh.add === 'function') {
    mesh.add(originalBody);
    mesh.add(originalHidden);
    mesh.add(ringMesh);
  }

  const collider = Object.freeze({ kind: 'capsule', radius: 0.3, height: 1.75 });
  const entity = {
    id: unit.id,
    unit,
    mesh,
    ringMesh,
    animState: 'idle',
    collider,
  };

  let revision = 1;
  let slots = {};
  const itemById = new Map();
  for (const [slot, item] of equippedItems) {
    const id = item.garmentMeta?.id ?? item.itemId ?? item.id;
    slots[slot] = id;
    itemById.set(id, item);
  }

  const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.15, 200);
  const cameraController = {
    currentYaw: 0,
    currentPitch: 0.15,
    minPitch: -1.2,
    maxPitch: 1.2,
    currentDistance: distance,
    currentTarget: new THREE.Vector3(0, 1.0, 0),
    inDialogue: false,
    resolveCameraCollision: () => null,
  };

  const tacticalState = { active: false };
  const banners = [];
  const game = {
    worldPorts,
    renderer3d: {
      camera,
      cameraController,
      perspectiveRig: null,
      tacticalCombatCamera: {
        isActiveOrTransitioning: () => tacticalState.active,
      },
    },
    worldDirector: loader ? { packWorldHydrator: { loader } } : undefined,
    equipmentService: {
      getRevision: () => revision,
      getEquippedSlots: () => ({ ...slots }),
    },
    hud: {
      state: { mode: 'explore' },
      showRegionBanner(title, body) {
        banners.push({ title, body });
      },
    },
    interactiveDialogueUi: { _isOpen: false },
    worldClock: { getHourOfDayFloat: () => 12 },
  };
  if (opts.worldPortsGetter) {
    delete game.worldPorts;
    Object.defineProperty(game, 'worldPorts', {
      enumerable: true,
      configurable: true,
      get: opts.worldPortsGetter,
    });
  }

  const lookup = (id) => itemById.get(id) || null;
  const perspective = new PlayerPerspective(game, entity, lookup);
  let elapsed = 0;

  return {
    game,
    entity,
    mesh,
    unit,
    originalBody,
    originalHidden,
    ringMesh,
    collider,
    camera,
    cameraController,
    tacticalState,
    banners,
    perspective,
    step(dt = 0.016, blocked = false, timelines = []) {
      elapsed += dt;
      perspective.update(dt, elapsed, timelines, blocked);
    },
    setEquipped(nextPairs) {
      slots = {};
      itemById.clear();
      for (const [slot, item] of nextPairs) {
        const id = item.garmentMeta?.id ?? item.itemId ?? item.id;
        slots[slot] = id;
        itemById.set(id, item);
      }
      revision += 1;
    },
    cleanup() {
      perspective.dispose();
      originalBody.geometry.dispose();
      originalBody.material.dispose();
    },
  };
}

let cachedCoat = null;
async function getRealWearableCoat() {
  if (cachedCoat) return cachedCoat;
  const entry = await liveExemplar('exemplar_wearable_avatar');
  const model = entry.buildVisual({ lodLevel: 1 });
  const coat = model.descriptors.find((d) => d.garmentMeta.id === 'harbor_coat');
  cachedCoat = { coat, dispose: () => model.dispose() };
  return cachedCoat;
}

test('WP-23J.1 exact export budget stays unchanged', () => {
  assert.deepEqual(Object.keys(PlayerPerspectiveMod).sort(), ['PlayerPerspective']);
});

test('WP-23J.2 strict own enumerable avatarExpressions flag, revocation, and re-enable', async () => {
  let flagGetterHits = 0;
  const flagGetterPorts = {};
  Object.defineProperty(flagGetterPorts, 'avatarExpressions', {
    enumerable: true,
    get() {
      flagGetterHits += 1;
      return true;
    },
  });

  const inheritedPorts = Object.create({ avatarExpressions: true });
  const nonEnumerablePorts = {};
  Object.defineProperty(nonEnumerablePorts, 'avatarExpressions', {
    value: true,
    enumerable: false,
  });

  const invalidPorts = [
    undefined,
    null,
    {},
    { avatarExpressions: false },
    { avatarExpressions: 1 },
    { avatarExpressions: 'true' },
    { avatarExpressions: {} },
    inheritedPorts,
    nonEnumerablePorts,
    flagGetterPorts,
  ];

  for (const wp of invalidPorts) {
    const dl = makeDeferredLoader();
    const h = makeHarness({ worldPorts: wp, loader: dl.loader });
    try {
      h.step();
      await flushMicrotasks();
      assert.equal(h.perspective.expressionBinding, null);
      assert.equal(h.perspective.expressionDisabledReason, 'flag_disabled');
      assert.equal(dl.loadCalls, 0);
      assert.equal(h.perspective.avatar.root.visible, false);
      assert.equal(h.originalBody.visible, true);
      assertSingleSilhouette(h, 'invalid flag');
    } finally {
      h.cleanup();
    }
  }
  assert.equal(flagGetterHits, 0, 'avatarExpressions getter must never be invoked');

  let wpGetterHits = 0;
  const dlWp = makeDeferredLoader();
  const hWp = makeHarness({
    loader: dlWp.loader,
    worldPortsGetter() {
      wpGetterHits += 1;
      return { avatarExpressions: true };
    },
  });
  try {
    hWp.step();
    assert.equal(wpGetterHits, 0, 'game.worldPorts getter must never be invoked');
    assert.equal(hWp.perspective.expressionBinding, null);
    assert.equal(hWp.perspective.expressionDisabledReason, 'flag_disabled');
    assert.equal(hWp.perspective.avatar.root.visible, false);
    assert.equal(hWp.originalBody.visible, true);
  } finally {
    hWp.cleanup();
  }

  // Runtime revocation frees GPU resources and restores original mesh; re-enable recovers cleanly.
  const dl = makeDeferredLoader();
  const h = makeHarness({ loader: dl.loader });
  try {
    h.step();
    assert.equal(h.perspective.expressionBinding.getState().status, 'loading');
    await flushMicrotasks(2);
    assert.equal(dl.loadCalls, 1);
    dl.pending[0].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    h.step();
    assert.equal(h.perspective.avatar.root.visible, true);
    assert.equal(h.originalBody.visible, false);

    const facialRoot = findFacialRoots(h.perspective.avatar.bones.head)[0];
    const counters = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };
    trackGpuResources(facialRoot, counters);

    h.game.worldPorts.avatarExpressions = false;
    h.step();
    assert.equal(h.perspective.expressionBinding, null);
    assert.equal(h.perspective.expressionDisabledReason, 'flag_disabled');
    assert.equal(findFacialRoots(h.perspective.avatar.bones.head).length, 0);
    assert.equal(counters.geoDisposed, counters.geoAllocated);
    assert.equal(counters.matDisposed, counters.matAllocated);
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);
    assertSingleSilhouette(h, 'revoked flag');

    h.game.worldPorts.avatarExpressions = true;
    h.step();
    await flushMicrotasks(2);
    assert.equal(dl.loadCalls, 2);
    assert.equal(h.perspective.avatar.root.visible, false, 'stays on legacy mesh while reloading');
    dl.pending[1].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    h.step();
    assert.equal(h.perspective.avatar.root.visible, true);
    assert.equal(h.originalBody.visible, false);
    assert.equal(findFacialRoots(h.perspective.avatar.bones.head).length, 1);
    assertSingleSilhouette(h, 're-enabled flag');
  } finally {
    h.cleanup();
  }
});

test('WP-23J.3 unworn 3P loads lazily, waits for mount before showing, drives expressions, and honors LOD', async () => {
  const dl = makeDeferredLoader();
  const h = makeHarness({ raceId: 'elf', loader: dl.loader });
  const colliderBefore = { ...h.entity.collider };
  const profileBefore = { ...h.perspective.avatar.bodyProfile };
  const initialAvatar = h.perspective.avatar;
  const initialRoot = h.perspective.avatar.root;

  try {
    await flushMicrotasks(2);
    assert.equal(dl.loadCalls, 0, 'constructor must not eagerly load');
    assert.equal(h.perspective.expressionBinding.getState().status, 'idle');
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);
    assertSingleSilhouette(h, 'constructed');

    // First and second unblocked 3P ticks issue exactly one load while keeping legacy mesh visible.
    h.step();
    h.step();
    assert.equal(h.perspective.expressionBinding.getState().status, 'loading');
    await flushMicrotasks(2);
    assert.equal(dl.loadCalls, 1);
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);
    assertSingleSilhouette(h, 'loading');

    // Resolving does not reveal avatar out-of-band before the next update().
    dl.pending[0].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    assert.equal(h.perspective.expressionBinding.getState().ready, true);
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);
    const facialRoots = findFacialRoots(h.perspective.avatar.bones.head);
    assert.equal(facialRoots.length, 1);
    const facialRoot = facialRoots[0];
    assert.equal(facialRoot.visible, false);

    // Next update reveals avatar.root with mounted expression and hides authored body.
    h.step();
    assert.equal(h.perspective.avatar, initialAvatar);
    assert.equal(h.perspective.avatar.root, initialRoot);
    assert.equal(h.mesh.children.filter((c) => c === initialRoot).length, 1);
    assert.equal(h.perspective.avatar.root.visible, true);
    assert.equal(h.originalBody.visible, false);
    assert.equal(facialRoot.visible, true);
    assert.equal(findNodeByName(facialRoot, 'Sclera_L').visible, false);
    assert.equal(findNodeByName(facialRoot, 'Iris_L').visible, false);
    assertSingleSilhouette(h, 'mounted 3P');

    // Expressions respond to action and dialogue while unworn.
    const neutralBrowZ = findNodeByName(facialRoot, 'Brow_L').rotation.z;
    h.entity.animState = 'attack';
    for (let i = 0; i < 6; i += 1) h.step(0.05);
    assert.equal(h.perspective.expressionBinding.getState().expression, 'angry');
    assert.ok(Math.abs(findNodeByName(facialRoot, 'Brow_L').rotation.z - neutralBrowZ) > 0.01);

    h.entity.animState = 'idle';
    h.entity.isSpeaking = true;
    h.step(0.05);
    assert.equal(h.perspective.expressionBinding.getState().expression, 'talking');
    h.entity.isSpeaking = false;

    // Beyond facial LOD hide distance -> falls back to legacy projection; zoom in restores.
    h.cameraController.currentDistance = 25;
    h.step();
    assert.equal(facialRoot.visible, false);
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);
    assertSingleSilhouette(h, 'beyond LOD');

    h.cameraController.currentDistance = 3.2;
    h.step();
    assert.equal(facialRoot.visible, true);
    assert.equal(h.perspective.avatar.root.visible, true);
    assert.equal(h.originalBody.visible, false);
    assertSingleSilhouette(h, 'within LOD');

    assert.deepEqual(h.entity.collider, colliderBefore);
    assert.deepEqual(h.perspective.avatar.bodyProfile, profileBefore);
  } finally {
    h.cleanup();
  }
  assert.equal(dl.disposed, 0, 'borrowed packLoader must never be disposed');

  // Cached pack in getLoaded performs 0 loadPack calls.
  const cl = makeCachedLoader();
  const hc = makeHarness({ raceId: 'elf', subraceId: 'drow', loader: cl.loader });
  try {
    hc.step();
    await flushMicrotasks();
    hc.step();
    assert.equal(cl.loadCalls, 0);
    assert.equal(hc.perspective.expressionBinding.getState().entryId, 'c7_face_drow');
    assert.equal(hc.perspective.avatar.root.visible, true);
    assert.equal(hc.originalBody.visible, false);
  } finally {
    hc.cleanup();
  }
  assert.equal(cl.disposed, 0);
  // External binding.prepare() while unworn is adopted cleanly on the next update().
  const dlExt = makeDeferredLoader();
  const hExtPrep = makeHarness({ raceId: 'elf', loader: dlExt.loader });
  try {
    const prep = hExtPrep.perspective.expressionBinding.prepare();
    await flushMicrotasks(2);
    dlExt.pending[0].resolve(REAL_FACE_PACK);
    const res = await prep;
    assert.equal(res.ok, true);
    hExtPrep.step();
    assert.equal(hExtPrep.perspective.avatar.root.visible, true);
    assert.equal(hExtPrep.originalBody.visible, false);
    assert.equal(findFacialRoots(hExtPrep.perspective.avatar.bones.head).length, 1);
  } finally {
    hExtPrep.cleanup();
  }
});

test('WP-23J.4 unavailable, rejected, blocked, hidden, and spoofed expressions stay on legacy mesh', async () => {
  const cl = makeCachedLoader();

  // Missing raceId (with originId still ignored).
  const hMissing = makeHarness({ raceId: undefined, originId: 'human', loader: cl.loader });
  try {
    hMissing.step();
    await flushMicrotasks();
    hMissing.step();
    assert.equal(hMissing.perspective.expressionBinding, null);
    assert.equal(hMissing.perspective.expressionDisabledReason, 'missing_race_id');
    assert.equal(hMissing.perspective.avatar.root.visible, false);
    assert.equal(hMissing.originalBody.visible, true);
  } finally {
    hMissing.cleanup();
  }

  // Unmapped race.
  const hUnmapped = makeHarness({ raceId: 'beastkin_silverwolf_vanguard', loader: cl.loader });
  try {
    hUnmapped.step();
    await flushMicrotasks();
    hUnmapped.step();
    assert.equal(hUnmapped.perspective.expressionBinding.getState().status, 'rejected');
    assert.equal(hUnmapped.perspective.expressionBinding.getState().reason, 'unmapped_race');
    assert.equal(hUnmapped.perspective.expressionDisabledReason, 'unmapped_race');
    assert.equal(hUnmapped.perspective.avatar.root.visible, false);
    assert.equal(hUnmapped.originalBody.visible, true);
  } finally {
    hUnmapped.cleanup();
  }

  // Rejected pack load.
  const failLoader = {
    getLoaded: () => undefined,
    async loadPack() {
      throw new Error('offline');
    },
  };
  const hFail = makeHarness({ raceId: 'elf', loader: failLoader });
  try {
    hFail.step();
    await flushMicrotasks();
    hFail.step();
    assert.equal(hFail.perspective.expressionBinding.getState().status, 'rejected');
    assert.equal(hFail.perspective.expressionDisabledReason, 'load_failed');
    assert.equal(hFail.perspective.avatar.root.visible, false);
    assert.equal(hFail.originalBody.visible, true);
  } finally {
    hFail.cleanup();
  }

  // Wrong packId in cached loader.
  const wrongLoader = {
    getLoaded: () => ({ packId: 'pack_other' }),
    async loadPack() { return { packId: 'pack_other' }; },
  };
  const hWrong = makeHarness({ raceId: 'elf', loader: wrongLoader });
  try {
    hWrong.step();
    await flushMicrotasks();
    hWrong.step();
    assert.equal(hWrong.perspective.expressionBinding.getState().status, 'rejected');
    assert.equal(hWrong.perspective.expressionDisabledReason, 'pack_id_mismatch');
    assert.equal(hWrong.perspective.avatar.root.visible, false);
    assert.equal(hWrong.originalBody.visible, true);
  } finally {
    hWrong.cleanup();
  }

  // Foreign facial layer on head blocks mounting.
  const hForeign = makeHarness({ raceId: 'elf', loader: cl.loader });
  try {
    const foreign = new THREE.Group();
    tagRenderDomain(foreign, RENDER_DOMAINS.FACIAL_EXPRESSION);
    hForeign.perspective.avatar.bones.head.add(foreign);
    hForeign.step();
    await flushMicrotasks();
    hForeign.step();
    assert.equal(hForeign.perspective.expressionBinding.getState().reason, 'head_already_bound');
    assert.equal(hForeign.perspective.avatar.root.visible, false);
    assert.equal(hForeign.originalBody.visible, true);
  } finally {
    hForeign.cleanup();
  }

  // Hidden entity mesh, blocked, dialogue, occluded head, and tactical camera suppress loading before ready.
  const dl = makeDeferredLoader();
  const hGates = makeHarness({ raceId: 'elf', loader: dl.loader });
  try {
    hGates.mesh.visible = false;
    hGates.step();
    await flushMicrotasks(4);
    assert.equal(hGates.perspective.expressionBinding.getState().status, 'idle');
    assert.equal(dl.loadCalls, 0);
    hGates.mesh.visible = true;

    hGates.perspective.mounts.mask.partitionVisibility.HEAD = false;
    hGates.step();
    await flushMicrotasks(4);
    assert.equal(hGates.perspective.expressionBinding.getState().status, 'idle');
    assert.equal(dl.loadCalls, 0);
    hGates.perspective.mounts.mask.partitionVisibility.HEAD = true;

    hGates.step(0.016, true);
    await flushMicrotasks(4);
    assert.equal(hGates.perspective.expressionBinding.getState().status, 'idle');
    assert.equal(dl.loadCalls, 0);

    hGates.cameraController.inDialogue = true;
    hGates.step();
    await flushMicrotasks(4);
    assert.equal(hGates.perspective.expressionBinding.getState().status, 'idle');
    assert.equal(dl.loadCalls, 0);
    hGates.cameraController.inDialogue = false;

    hGates.tacticalState.active = true;
    hGates.step();
    await flushMicrotasks(4);
    assert.equal(hGates.perspective.expressionBinding.getState().status, 'idle');
    assert.equal(dl.loadCalls, 0);
    hGates.tacticalState.active = false;

    // Now allow load and mount.
    hGates.step();
    await flushMicrotasks(2);
    assert.equal(dl.loadCalls, 1);
    dl.pending[0].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    hGates.step();
    const facialRoot = findFacialRoots(hGates.perspective.avatar.bones.head)[0];
    assert.equal(hGates.perspective.avatar.root.visible, true);
    assert.equal(hGates.originalBody.visible, false);

    // Blocked / dialogue / tactical hide avatar and restore original mesh.
    hGates.step(0.016, true);
    assert.equal(hGates.perspective.avatar.root.visible, false);
    assert.equal(hGates.originalBody.visible, true);
    assert.equal(facialRoot.visible, false);

    hGates.cameraController.inDialogue = true;
    hGates.step();
    assert.equal(hGates.perspective.avatar.root.visible, false);
    assert.equal(hGates.originalBody.visible, true);
    hGates.cameraController.inDialogue = false;

    hGates.tacticalState.active = true;
    hGates.step();
    assert.equal(hGates.perspective.avatar.root.visible, false);
    assert.equal(hGates.originalBody.visible, true);
    hGates.tacticalState.active = false;

    hGates.step();
    assert.equal(hGates.perspective.avatar.root.visible, true);
    assert.equal(hGates.originalBody.visible, false);

    // Detaching facialRoot and swapping in a spoofed node is rejected for the same generation.
    facialRoot.removeFromParent();
    const spoof = new THREE.Group();
    tagRenderDomain(spoof, RENDER_DOMAINS.FACIAL_EXPRESSION);
    spoof.userData.boneId = 'head';
    spoof.userData.expressionBindingOwner = Symbol('spoof');
    const spoofMesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshBasicMaterial());
    spoof.add(spoofMesh);
    hGates.perspective.avatar.bones.head.add(spoof);
    hGates.step();
    assert.equal(hGates.perspective.avatar.root.visible, false);
    assert.equal(hGates.originalBody.visible, true);
    assert.equal(hGates.perspective.expressionDisabledReason, 'expression_detached');
    spoof.removeFromParent();
    spoofMesh.geometry.dispose();
    spoofMesh.material.dispose();

    // Reattaching original facialRoot restores visibility.
    hGates.perspective.avatar.bones.head.add(facialRoot);
    hGates.step();
    assert.equal(hGates.perspective.avatar.root.visible, true);
    assert.equal(hGates.originalBody.visible, false);
    assert.equal(hGates.perspective.expressionDisabledReason, null);
  } finally {
    hGates.cleanup();
  }

  // Foreign perspectiveRig owned by another perspective neither shows avatar nor gets cleared.
  const hOtherRig = makeHarness({ worldPorts: { avatarExpressions: false } });
  const foreignRig = { id: 'foreign' };
  try {
    hOtherRig.game.renderer3d.perspectiveRig = foreignRig;
    hOtherRig.step();
    assert.equal(hOtherRig.game.renderer3d.perspectiveRig, foreignRig);
    assert.equal(hOtherRig.perspective.avatar.root.visible, false);
    assert.equal(hOtherRig.originalBody.visible, true);
  } finally {
    hOtherRig.cleanup();
  }
});

test('WP-23J.5 camera round-trips (3P <-> 1P) suppress face with zero clipping and restore cleanly', async () => {
  const cl = makeCachedLoader();
  const h = makeHarness({ raceId: 'elf', loader: cl.loader });
  try {
    h.step();
    await flushMicrotasks();
    h.step();
    const head = h.perspective.avatar.bones.head;
    const headMesh = findHeadMesh(head);
    const facialRoot = findFacialRoots(head)[0];
    assert.equal(h.perspective.avatar.root.visible, true);
    assert.equal(h.originalBody.visible, false);
    assert.equal(facialRoot.visible, true);

    // Toggle to 1P (progress = 0): facial layer hides immediately, original stays hidden.
    h.perspective.rig.toggle();
    assert.equal(h.perspective.rig.first, true);
    h.step();
    assert.equal(h.game.renderer3d.perspectiveRig, h.perspective.rig);
    assert.equal(h.perspective.avatar.root.visible, true);
    assert.equal(h.originalBody.visible, false);
    assert.equal(facialRoot.visible, false);
    assertSingleSilhouette(h, '1P toggle progress=0');

    // Full 1P (progress = 1): head and facial meshes are masked out of main camera layer.
    h.perspective.rig.update(0.25);
    h.step();
    assert.equal(h.perspective.rig.showHands, true);
    assert.equal(facialRoot.visible, false);
    assert.equal(headMesh.layers.mask, 0);
    let facialProxies = 0;
    h.perspective.avatar.root.traverse((n) => {
      if (n.userData?.isShadowProxy && /Sclera|Iris|Eyelid|Brow|Mouth|Catchlight/.test(n.name)) {
        facialProxies += 1;
      }
    });
    assert.equal(facialProxies, 0);
    facialRoot.traverse((n) => {
      if (n.isMesh) {
        assert.equal(n.layers.mask, 0);
        assert.equal(n.castShadow, false);
      }
    });

    // Mid-transition back to 3P keeps face hidden until progress returns to 0.
    h.perspective.rig.toggle();
    assert.equal(h.perspective.rig.first, false);
    h.perspective.rig.update(0.05);
    h.step();
    assert.ok(h.perspective.rig.progress > 0);
    assert.equal(facialRoot.visible, false);
    assertSingleSilhouette(h, '1P -> 3P transition');

    // Complete transition back to 3P: expression and head layers restored.
    h.perspective.rig.update(0.3);
    h.step();
    assert.equal(h.game.renderer3d.perspectiveRig, null);
    assert.equal(h.perspective.rig.showHands, false);
    assert.equal(h.perspective.avatar.root.visible, true);
    assert.equal(h.originalBody.visible, false);
    assert.equal(facialRoot.visible, true);
    assert.equal(headMesh.layers.mask, 1);
    facialRoot.traverse((n) => {
      if (n.isMesh) assert.equal(n.layers.mask, 1);
    });
    assertSingleSilhouette(h, 'returned 3P');

    // Abrupt exit (first=false, progress=0 without rig.update) still suspends rig and restores 3P.
    h.perspective.rig.first = true;
    h.perspective.rig.update(0.25);
    h.step();
    assert.equal(h.perspective.rig.showHands, true);
    h.perspective.rig.first = false;
    h.perspective.rig.progress = 0;
    h.step();
    assert.equal(h.game.renderer3d.perspectiveRig, null);
    assert.equal(h.perspective.rig.showHands, false);
    assert.equal(facialRoot.visible, true);
    assert.equal(headMesh.layers.mask, 1);
  } finally {
    h.cleanup();
  }

  // Starting directly in 1P when flag is true does not trigger pack load until 3P.
  const dl = makeDeferredLoader();
  const hStart1p = makeHarness({ raceId: 'elf', loader: dl.loader });
  try {
    hStart1p.perspective.rig.first = true;
    hStart1p.perspective.rig.update(0.25);
    hStart1p.step();
    await flushMicrotasks(4);
    assert.equal(hStart1p.perspective.expressionBinding.getState().status, 'idle');
    assert.equal(dl.loadCalls, 0);
    assert.equal(hStart1p.perspective.avatar.root.visible, true);
    assert.equal(hStart1p.originalBody.visible, false);

    // Return to 3P -> stays on original until pack finishes loading, then shows.
    hStart1p.perspective.rig.first = false;
    hStart1p.perspective.rig.update(0.3);
    hStart1p.step();
    await flushMicrotasks(2);
    assert.equal(dl.loadCalls, 1);
    assert.equal(hStart1p.perspective.avatar.root.visible, false);
    assert.equal(hStart1p.originalBody.visible, true);
    dl.pending[0].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    hStart1p.step();
    assert.equal(hStart1p.perspective.avatar.root.visible, true);
    assert.equal(hStart1p.originalBody.visible, false);
  } finally {
    hStart1p.cleanup();
  }

  // Flag disabled: 3P original -> 1P avatar -> 3P original.
  const hOff = makeHarness({ worldPorts: { avatarExpressions: false } });
  try {
    hOff.step();
    assert.equal(hOff.perspective.avatar.root.visible, false);
    assert.equal(hOff.originalBody.visible, true);
    hOff.perspective.rig.first = true;
    hOff.perspective.rig.update(0.25);
    hOff.step();
    assert.equal(hOff.perspective.avatar.root.visible, true);
    assert.equal(hOff.originalBody.visible, false);
    hOff.perspective.rig.first = false;
    hOff.perspective.rig.update(0.3);
    hOff.step();
    assert.equal(hOff.perspective.avatar.root.visible, false);
    assert.equal(hOff.originalBody.visible, true);
  } finally {
    hOff.cleanup();
  }
});

test('WP-23J.6 equip/unequip preserves avatar identity, slotMask, occlusion, and wearable visibility', async () => {
  const { coat } = await getRealWearableCoat();
  const maskedCoat = {
    ...coat,
    garmentMeta: {
      ...coat.garmentMeta,
      id: 'harbor_coat_masked_23j',
      hybridRenderHints: { expressionSlotMask: ['brow', 'eyelid'] },
    },
  };
  const invalidItem = { garmentMeta: { id: 'bad_item_23j', slot: 'upper_outfit' } };

  const dl = makeDeferredLoader();
  const h = makeHarness({ raceId: 'elf', loader: dl.loader });
  const avatarRef = h.perspective.avatar;
  const rootRef = h.perspective.avatar.root;

  try {
    h.step();
    await flushMicrotasks(2);
    dl.pending[0].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    h.step();
    const bindingRef = h.perspective.expressionBinding;
    const facialRoot = findFacialRoots(h.perspective.avatar.bones.head)[0];
    const headMesh = findHeadMesh(h.perspective.avatar.bones.head);

    // Equipping coat reuses exact avatar, root, and binding without duplicate loads.
    h.setEquipped([['upper_outfit', coat]]);
    h.step();
    assert.equal(h.perspective.worn, true);
    assert.equal(h.perspective.avatar, avatarRef);
    assert.equal(h.perspective.avatar.root, rootRef);
    assert.equal(h.perspective.expressionBinding, bindingRef);
    assert.equal(dl.loadCalls, 1);
    assert.equal(h.perspective.avatar.root.visible, true);
    assert.equal(h.originalBody.visible, false);

    // Equipping masked coat hides mouth while keeping avatar visible.
    h.setEquipped([['upper_outfit', maskedCoat]]);
    h.step();
    const mouthGroup = findNodeByName(facialRoot, 'FacialMouth');
    assert.equal(mouthGroup.visible, false);

    // PlayerPerspective must never overwrite an individual wearable mesh's visibility.
    const equippedEntry = h.perspective.mounts.equipped.get('upper_outfit');
    assert.ok(equippedEntry && equippedEntry.nodes.length > 0);
    const garmentMesh = equippedEntry.nodes[0].mesh;
    garmentMesh.visible = false;
    h.step();
    assert.equal(garmentMesh.visible, false, 'wearable mesh visibility must not be overwritten');
    garmentMesh.visible = true;

    // Invalid outfit replacement keeps previous worn flag and visibility intact.
    h.setEquipped([['upper_outfit', invalidItem]]);
    h.step();
    assert.equal(h.perspective.worn, true);
    assert.ok(h.banners.length >= 1);
    assert.equal(h.perspective.avatar.root.visible, true);

    // While worn, HEAD occlusion hides facial layer but keeps worn avatar visible.
    h.setEquipped([['upper_outfit', coat]]);
    h.step();
    h.perspective.mounts.mask.partitionVisibility.HEAD = false;
    h.step();
    assert.equal(h.perspective.avatar.root.visible, true);
    assert.equal(facialRoot.visible, false);

    // Direct headMesh.visible = false while worn also suppresses face without hiding worn avatar.
    h.perspective.mounts.mask.partitionVisibility.HEAD = true;
    headMesh.visible = false;
    h.step();
    assert.equal(h.perspective.avatar.root.visible, true);
    assert.equal(facialRoot.visible, false);
    headMesh.visible = true;

    // Unequipping with expression ready keeps unworn 3P avatar visible and restores mouth.
    h.setEquipped([]);
    h.step();
    assert.equal(h.perspective.worn, false);
    assert.equal(h.perspective.avatar.root.visible, true);
    assert.equal(h.originalBody.visible, false);
    assert.equal(facialRoot.visible, true);
    assert.equal(mouthGroup.visible, true);

    // While unworn, HEAD occlusion and direct headMesh.visible = false fall back to original mesh.
    h.perspective.mounts.mask.partitionVisibility.HEAD = false;
    h.step();
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);
    assert.equal(facialRoot.visible, false);
    h.perspective.mounts.mask.partitionVisibility.HEAD = true;
    h.step();
    assert.equal(h.perspective.avatar.root.visible, true);

    headMesh.visible = false;
    h.step();
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);
    headMesh.visible = true;
    h.step();
    assert.equal(h.perspective.avatar.root.visible, true);

    // Equip, disable flag, then unequip -> reverts to original mesh cleanly.
    h.setEquipped([['upper_outfit', coat]]);
    h.step();
    h.game.worldPorts.avatarExpressions = false;
    h.step();
    assert.equal(h.perspective.avatar.root.visible, true, 'worn avatar stays visible when flag revoked');
    h.setEquipped([]);
    h.step();
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);
    assertSingleSilhouette(h, 'unequipped with flag off');
  } finally {
    h.cleanup();
  }
});

test('WP-23J.7 missing or detached root, head, and hidden ancestor bones degrade safely', async () => {
  // Missing mesh at construction time.
  const dlNull = makeDeferredLoader();
  const hNull = makeHarness({ mesh: null, loader: dlNull.loader });
  try {
    assert.equal(hNull.perspective.expressionBinding, null);
    assert.equal(hNull.perspective.expressionDisabledReason, 'missing_root');
    assert.equal(hNull.perspective.avatar.root.visible, false);
    hNull.step();
    hNull.perspective.show(true);
    assert.equal(hNull.perspective.avatar.root.visible, false);
    assert.equal(dlNull.loadCalls, 0);
  } finally {
    hNull.cleanup();
  }

  // Detaching avatar.root while mounted restores original, releases camera, disposes binding, and recovers on reattach.
  const dl = makeDeferredLoader();
  const h = makeHarness({ raceId: 'elf', loader: dl.loader });
  try {
    h.step();
    await flushMicrotasks(2);
    dl.pending[0].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    h.step();
    const facialRoot = findFacialRoots(h.perspective.avatar.bones.head)[0];
    const counters = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };
    trackGpuResources(facialRoot, counters);

    h.perspective.rig.first = true;
    h.step();
    assert.equal(h.game.renderer3d.perspectiveRig, h.perspective.rig);

    h.perspective.avatar.root.removeFromParent();
    h.step();
    assert.equal(h.game.renderer3d.perspectiveRig, null);
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);
    assert.equal(h.perspective.expressionBinding, null);
    assert.equal(h.perspective.expressionDisabledReason, 'missing_root');
    assert.equal(counters.geoDisposed, counters.geoAllocated);
    assert.equal(counters.matDisposed, counters.matAllocated);

    h.perspective.show(true);
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);

    // Reattach root and return to 3P -> recovers cleanly.
    h.perspective.rig.first = false;
    h.perspective.rig.progress = 0;
    h.mesh.add(h.perspective.avatar.root);
    h.step();
    await flushMicrotasks(2);
    assert.equal(dl.loadCalls, 2);
    dl.pending[1].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    h.step();
    assert.equal(h.perspective.avatar.root.visible, true);
    assert.equal(h.originalBody.visible, false);

    // Replacing entity.mesh without moving avatar.root treats root as detached.
    const nextMesh = new THREE.Group();
    const prevMesh = h.entity.mesh;
    h.entity.mesh = nextMesh;
    h.step();
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);
    assert.equal(h.perspective.expressionDisabledReason, 'missing_root');
    h.entity.mesh = prevMesh;
    h.step();
    await flushMicrotasks(2);
    dl.pending[2].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    h.step();
    assert.equal(h.perspective.avatar.root.visible, true);

    // Hidden intermediate ancestor bone (neck) restores original mesh while unworn.
    h.perspective.avatar.bones.neck.visible = false;
    h.step();
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);
    h.perspective.avatar.bones.neck.visible = true;
    h.step();
    assert.equal(h.perspective.avatar.root.visible, true);

    // Detaching head bone disposes binding; reattaching recovers.
    const head = h.perspective.avatar.bones.head;
    const neck = h.perspective.avatar.bones.neck;
    const headCounters = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };
    trackGpuResources(findFacialRoots(head)[0], headCounters);
    head.removeFromParent();
    h.step();
    assert.equal(h.perspective.expressionBinding, null);
    assert.equal(h.perspective.expressionDisabledReason, 'detached_head');
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);
    assert.equal(headCounters.geoDisposed, headCounters.geoAllocated);
    assert.equal(headCounters.matDisposed, headCounters.matAllocated);

    // Null and invalid head bone values are rejected safely.
    h.perspective.avatar.bones.head = null;
    h.step();
    assert.equal(h.perspective.expressionDisabledReason, 'missing_head');
    h.perspective.avatar.bones.head = { notObject3D: true };
    h.step();
    assert.equal(h.perspective.expressionDisabledReason, 'invalid_head');

    // Reattach valid head bone -> recovers.
    h.perspective.avatar.bones.head = head;
    neck.add(head);
    h.step();
    await flushMicrotasks(2);
    dl.pending[3].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    h.step();
    assert.equal(h.perspective.avatar.root.visible, true);
    assert.equal(h.originalBody.visible, false);

    // Nulling avatar.root hides the original root, restores original body, and disposes cleanly.
    const savedRoot = h.perspective.avatar.root;
    h.perspective.avatar.root = null;
    h.step();
    assert.equal(savedRoot.visible, false);
    assert.equal(h.originalBody.visible, true);
    assert.equal(h.perspective.expressionBinding, null);
    assert.equal(h.perspective.expressionDisabledReason, 'missing_root');
  } finally {
    h.cleanup();
  }
  assert.equal(h.mesh.children.includes(h.originalBody), true);
  assert.equal(h.mesh.children.length, 3, 'entity.mesh holds only originalBody, originalHidden, and ringMesh');
});

test('WP-23J.8 unit swap, late async replies, external avatar dispose, and double dispose leave zero leaks', async () => {
  // Unit swap with out-of-order late reply from old binding.
  const dl = makeDeferredLoader();
  const h = makeHarness({ raceId: 'elf', loader: dl.loader });
  try {
    h.step();
    await flushMicrotasks(2);
    assert.equal(dl.loadCalls, 1);

    // Swap elf -> elf/drow while elf load #0 is still in flight.
    h.entity.unit = { id: 'hero_1', raceId: 'elf', subraceId: 'drow', hp: 100, maxHp: 100 };
    h.step();
    await flushMicrotasks(2);
    assert.equal(dl.loadCalls, 2);
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);

    // Resolve stale elf load #0 first with failure -> must not overwrite active drow state.
    dl.pending[0].reject(new Error('stale failure'));
    await flushMicrotasks();
    assert.equal(h.perspective.expressionDisabledReason, null);
    assert.equal(findFacialRoots(h.perspective.avatar.bones.head).length, 0);

    // Resolve drow load #1 -> mounts drow cleanly.
    dl.pending[1].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    h.step();
    assert.equal(h.perspective.expressionBinding.getState().entryId, 'c7_face_drow');
    assert.equal(h.perspective.avatar.root.visible, true);
    assert.equal(h.originalBody.visible, false);
    assert.equal(findFacialRoots(h.perspective.avatar.bones.head).length, 1);

    // Swap to mismatched body race -> disposes drow and restores original.
    const drowCounters = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };
    trackGpuResources(findFacialRoots(h.perspective.avatar.bones.head)[0], drowCounters);
    h.entity.unit = { id: 'hero_1', raceId: 'dwarf', hp: 100, maxHp: 100 };
    h.step();
    await flushMicrotasks();
    h.step();
    assert.equal(drowCounters.geoDisposed, drowCounters.geoAllocated);
    assert.equal(drowCounters.matDisposed, drowCounters.matAllocated);
    assert.equal(h.perspective.expressionBinding.getState().reason, 'avatar_race_mismatch');
    assert.equal(h.perspective.avatar.root.visible, false);
    assert.equal(h.originalBody.visible, true);
  } finally {
    h.cleanup();
  }

  // Late reply after switching to 1P while unworn mounts hidden with mask 0.
  const dl1p = makeDeferredLoader();
  const h1p = makeHarness({ raceId: 'human', loader: dl1p.loader });
  try {
    h1p.step();
    await flushMicrotasks(2);
    assert.equal(dl1p.loadCalls, 1);
    h1p.perspective.rig.first = true;
    h1p.perspective.rig.update(0.25);
    h1p.step();
    dl1p.pending[0].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    const roots = findFacialRoots(h1p.perspective.avatar.bones.head);
    assert.equal(roots.length, 1);
    assert.equal(roots[0].visible, false);
    roots[0].traverse((n) => {
      if (n.isMesh) assert.equal(n.layers.mask, 0);
    });
    h1p.perspective.rig.first = false;
    h1p.perspective.rig.update(0.3);
    h1p.step();
    assert.equal(roots[0].visible, true);
    assert.equal(h1p.perspective.avatar.root.visible, true);
    assert.equal(h1p.originalBody.visible, false);
  } finally {
    h1p.cleanup();
  }

  // Late reply after flag revocation is discarded.
  const dlRev = makeDeferredLoader();
  const hRev = makeHarness({ raceId: 'human', loader: dlRev.loader });
  try {
    hRev.step();
    await flushMicrotasks(2);
    hRev.game.worldPorts.avatarExpressions = false;
    hRev.step();
    dlRev.pending[0].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    hRev.step();
    assert.equal(findFacialRoots(hRev.perspective.avatar.bones.head).length, 0);
    assert.equal(hRev.perspective.avatar.root.visible, false);
    assert.equal(hRev.originalBody.visible, true);
  } finally {
    hRev.cleanup();
  }

  // Late reply after detaching root or head while in flight is discarded.
  const dlDet = makeDeferredLoader();
  const hDet = makeHarness({ raceId: 'human', loader: dlDet.loader });
  try {
    hDet.step();
    await flushMicrotasks(2);
    hDet.perspective.avatar.bones.head.removeFromParent();
    hDet.step();
    dlDet.pending[0].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    assert.equal(findFacialRoots(hDet.perspective.avatar.bones.head).length, 0);
    assert.equal(hDet.perspective.avatar.root.visible, false);
    assert.equal(hDet.originalBody.visible, true);
    assert.equal(hDet.perspective.expressionDisabledReason, 'detached_head');
  } finally {
    hDet.cleanup();
  }

  // Late reply after detaching avatar.root while in flight is discarded.
  const dlDetRoot = makeDeferredLoader();
  const hDetRoot = makeHarness({ raceId: 'human', loader: dlDetRoot.loader });
  try {
    hDetRoot.step();
    await flushMicrotasks(2);
    hDetRoot.perspective.avatar.root.removeFromParent();
    hDetRoot.step();
    dlDetRoot.pending[0].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    assert.equal(findFacialRoots(hDetRoot.perspective.avatar.bones.head).length, 0);
    assert.equal(hDetRoot.perspective.avatar.root.visible, false);
    assert.equal(hDetRoot.originalBody.visible, true);
    assert.equal(hDetRoot.perspective.expressionDisabledReason, 'missing_root');
  } finally {
    hDetRoot.cleanup();
  }

  // Late reply while blocked stays hidden and keeps original mesh visible.
  const dlBlk = makeDeferredLoader();
  const hBlk = makeHarness({ raceId: 'human', loader: dlBlk.loader });
  try {
    hBlk.step();
    await flushMicrotasks(2);
    hBlk.step(0.016, true);
    dlBlk.pending[0].resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    hBlk.step(0.016, true);
    const roots = findFacialRoots(hBlk.perspective.avatar.bones.head);
    assert.equal(roots.length, 1);
    assert.equal(roots[0].visible, false);
    assert.equal(hBlk.perspective.avatar.root.visible, false);
    assert.equal(hBlk.originalBody.visible, true);
  } finally {
    hBlk.cleanup();
  }

  // Late reply after dispose and strict double-dispose idempotency.
  const dlDisp = makeDeferredLoader();
  const hDisp = makeHarness({ raceId: 'human', loader: dlDisp.loader });
  hDisp.step();
  await flushMicrotasks(2);
  const rootBefore = hDisp.perspective.avatar.root;
  const origRigDispose = hDisp.perspective.rig.dispose.bind(hDisp.perspective.rig);
  let rigDisposeCalls = 0;
  hDisp.perspective.rig.dispose = () => {
    rigDisposeCalls += 1;
    origRigDispose();
  };
  hDisp.perspective.dispose();
  hDisp.originalBody.visible = false;
  hDisp.perspective.dispose();
  assert.equal(rigDisposeCalls, 1, 'second dispose must be a strict no-op');
  assert.equal(hDisp.originalBody.visible, false, 'second dispose must not mutate restored nodes');
  assert.equal(rootBefore.parent, null);
  assert.equal(hDisp.mesh.children.includes(rootBefore), false);
  assert.equal(hDisp.game.renderer3d.perspectiveRig, null);

  dlDisp.pending[0].resolve(REAL_FACE_PACK);
  await flushMicrotasks();
  assert.equal(findFacialRoots(hDisp.perspective.avatar.bones.head).length, 0);
  hDisp.perspective.update(0.016, 10, [], false);
  hDisp.perspective.show(true);
  hDisp.perspective.syncOutfit();
  assert.equal(hDisp.perspective.expressionBinding, null);
  assert.equal(rootBefore.visible, false);
  hDisp.originalBody.geometry.dispose();
  hDisp.originalBody.material.dispose();

  // External avatar.dispose() restores original mesh, releases camera, and disposes rig.
  const cl = makeCachedLoader();
  const hExt = makeHarness({ raceId: 'elf', loader: cl.loader });
  hExt.step();
  await flushMicrotasks();
  hExt.step();
  hExt.perspective.rig.first = true;
  hExt.step();
  assert.equal(hExt.originalBody.visible, false);
  assert.equal(hExt.game.renderer3d.perspectiveRig, hExt.perspective.rig);

  hExt.perspective.avatar.dispose();
  assert.equal(hExt.originalBody.visible, true);
  assert.equal(hExt.game.renderer3d.perspectiveRig, null);
  assert.equal(hExt.perspective.expressionBinding, null);
  assert.equal(hExt.perspective.expressionDisabledReason, 'avatar_disposed');
  assert.equal(hExt.perspective.rig.disposed, true);
  hExt.perspective.dispose();
  hExt.originalBody.geometry.dispose();
  hExt.originalBody.material.dispose();

  // World-switch cleanup leaves no lingering avatar.root and second perspective works independently.
  const clSwitch = makeCachedLoader();
  const hWorld1 = makeHarness({ actorId: 'hero_1', raceId: 'elf', loader: clSwitch.loader });
  hWorld1.step();
  await flushMicrotasks();
  hWorld1.step();
  const world1Root = hWorld1.perspective.avatar.root;
  assert.equal(world1Root.visible, true);
  hWorld1.perspective.dispose();
  assert.deepEqual(hWorld1.mesh.children, [hWorld1.originalBody, hWorld1.originalHidden, hWorld1.ringMesh]);
  assert.equal(hWorld1.originalBody.visible, true);
  assert.equal(world1Root.parent, null);

  const pWorld2 = new PlayerPerspective(hWorld1.game, hWorld1.entity, () => null);
  try {
    pWorld2.update(0.016, 0.016, [], false);
    await flushMicrotasks();
    pWorld2.update(0.016, 0.032, [], false);
    assert.equal(pWorld2.avatar.root.visible, true);
    assert.notEqual(pWorld2.avatar.root, world1Root);
    assert.equal(hWorld1.originalBody.visible, false);
    assert.equal(hWorld1.mesh.children.length, 4);
  } finally {
    pWorld2.dispose();
    hWorld1.originalBody.geometry.dispose();
    hWorld1.originalBody.material.dispose();
  }
  assert.deepEqual(hWorld1.mesh.children, [hWorld1.originalBody, hWorld1.originalHidden, hWorld1.ringMesh]);
  assert.equal(hWorld1.originalBody.visible, true);
});

test.after(() => {
  if (cachedCoat) {
    cachedCoat.dispose();
    cachedCoat = null;
  }
});
