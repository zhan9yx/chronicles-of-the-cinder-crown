import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame } from '../src/domain/world/WorldContext.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { surfaceFrame } from '../src/core/asset_runtime/SurfaceFrame.js';
import { MaterialChannels } from '../src/core/asset_runtime/MaterialChannels.js';
import {
  SPECIAL_CHANNELS,
  SpecialMaterialChannels,
  copyVoxelGeometry,
  resolveMaterialChannel,
  voxelSurfaceChannel,
} from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { PackAssetRuntime } from '../src/core/asset_runtime/PackAssetRuntime.js';
import { desktopProfiles } from '../src/core/asset_runtime/DesktopRenderBudgetManager.js';

const WORLD_ID = 'world_turn21_material_rejection';
const DAY_SUN = Object.freeze({ x: 0, y: 0.8, z: 0.6 });
const NIGHT_SUN = Object.freeze({ x: 0, y: -0.6, z: 0.8 });

function makeSurfaceFrame({
  tick = 1,
  simMs = 4000,
  hour = 23,
  tier = 'HIGH',
  sunDirection = NIGHT_SUN,
  weather = 'clear',
  shelter = 0,
  wind = { x: 2, z: 1 },
} = {}) {
  const clock = new WorldClock({ totalGameSeconds: Math.floor(hour * 3600) });
  const frame = readFrame({
    worldId: WORLD_ID,
    authority: 'solo',
    clock,
    tick,
    simMs,
    round: 0,
    paused: false,
  });
  assert.notEqual(frame.ok, false);
  const sample = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.5,
    hour,
    weather,
    shelter,
    wind,
    heatSources: [],
  });
  assert.notEqual(sample.ok, false);
  const sf = surfaceFrame({ frame, sample, tier, sunDirection });
  assert.notEqual(sf.ok, false);
  return sf;
}

function attachBorrowedBase(runtime, base) {
  const previous = runtime.materials;
  const wrapped = new SpecialMaterialChannels({ base });
  runtime.materials = wrapped;
  runtime.driver.materials = wrapped;
  previous.dispose();
  return wrapped;
}

function trackCapsWrites(budget) {
  let current = budget.caps;
  const writes = [];
  Object.defineProperty(budget, 'caps', {
    configurable: true,
    enumerable: true,
    get() {
      return current;
    },
    set(next) {
      writes.push(next);
      current = next;
    },
  });
  return {
    writes,
    restore() {
      Object.defineProperty(budget, 'caps', {
        configurable: true,
        enumerable: true,
        writable: true,
        value: current,
      });
    },
  };
}

function makeZone(root, zoneKey = 'lantern_lane') {
  const disposers = [];
  const group = new THREE.Group();
  group.add(root);
  return {
    group,
    zoneKey,
    scope: {
      trackDisposable: (fn) => disposers.push(fn),
      track: (res) => disposers.push(() => res.dispose?.()),
    },
    unload() {
      for (const fn of disposers.splice(0).reverse()) fn();
    },
  };
}

test('A2: emissive_lamp aliases to existing emissive_rune without new channels, lights or retinting', (t) => {
  const base = new MaterialChannels();
  const table = new SpecialMaterialChannels({ base });
  t.after(() => {
    table.dispose();
    base.dispose();
  });

  assert.equal(SPECIAL_CHANNELS.length, 9);
  assert.equal(resolveMaterialChannel('emissive_lamp'), 'emissive_rune');
  assert.equal(resolveMaterialChannel(' EMISSIVE_LAMP '), 'emissive_rune');
  assert.equal(voxelSurfaceChannel('emissive_lamp'), 'emissive_rune');
  assert.equal(table.getCapabilities('emissive_lamp'), table.getCapabilities('emissive_rune'));

  // Exact alias matching only; unrelated lamp keys stay on opaque_voxel.
  for (const key of ['lamp', 'emissive_lamp_extra', 'my_emissive_lamp', 'lantern', '', null, undefined]) {
    assert.equal(resolveMaterialChannel(key), 'opaque_voxel');
    assert.equal(voxelSurfaceChannel(key), null);
  }

  const lampMat = table.get('emissive_lamp');
  const runeMat = table.get('emissive_rune');
  assert.equal(lampMat, runeMat);
  assert.equal(lampMat.name, 'emissive_rune');
  assert.equal(lampMat.customProgramCacheKey(), 'emissive_rune');
  assert.equal(lampMat.vertexColors, true);
  assert.equal(lampMat.transparent, false);
  assert.equal(lampMat.depthWrite, true);
  assert.equal(lampMat.forceSinglePass, true);
  assert.equal(lampMat.color.getHex(), 0xffffff);
  assert.equal(lampMat.emissive.getHex(), 0x000000);
  assert.equal(lampMat.emissiveIntensity, 1);
  assert.deepEqual(table.stats(), { channels: 1, owned: 1, borrowed: 0 });

  const shader = { ...THREE.ShaderLib.standard, uniforms: {} };
  lampMat.onBeforeCompile(shader);
  assert.equal(shader.uniforms.uTime, base.uniforms.uTime);
  assert.equal(shader.uniforms.uQualityLevel, base.uniforms.uQualityLevel);
  assert.equal(shader.uniforms.uExposureMax, base.uniforms.uExposureMax);
  assert.equal(shader.uniforms.uSunDir, base.uniforms.uSunDir);
  assert.match(shader.fragmentShader, /diffuseColor\.rgb \* 1\.85 \* pulse \* uExposureMax/);

  // Night frame drives shared exposure and quality tier policy for emissive_lamp.
  const nightHigh = makeSurfaceFrame({ tick: 10, simMs: 7500, hour: 1, tier: 'HIGH', sunDirection: NIGHT_SUN });
  const nightLow = makeSurfaceFrame({ tick: 11, simMs: 8000, hour: 1, tier: 'LOW', sunDirection: NIGHT_SUN });
  assert.deepEqual(table.applySurfaceFrame(nightHigh), { ok: true, applied: true });
  const box = new THREE.BoxGeometry(0.2, 0.2, 0.2);
  const mesh = new THREE.Mesh(box);
  t.after(() => box.dispose());
  const highReport = table.bind(mesh, 'emissive_lamp');
  assert.equal(highReport.ok, true);
  assert.equal(highReport.degraded, false);
  assert.equal(highReport.requested, 'emissive_rune');
  assert.equal(highReport.resolved, 'emissive_rune');
  assert.equal(highReport.mode, 'pulse_emissive');
  assert.equal(highReport.motionEnabled, true);
  assert.equal(mesh.material, runeMat);
  assert.equal(mesh.renderOrder, 0);
  assert.equal(mesh.castShadow, true);
  assert.equal(mesh.receiveShadow, true);
  assert.equal(mesh.userData.materialBinding, highReport);

  assert.deepEqual(table.applySurfaceFrame(nightLow), { ok: true, applied: true });
  const lowReport = table.inspectBinding(mesh, 'emissive_lamp');
  assert.equal(lowReport.ok, true);
  assert.equal(lowReport.resolved, 'emissive_rune');
  assert.equal(lowReport.mode, 'steady_emissive');
  assert.equal(lowReport.motionEnabled, false);
});

test('A2: real voxel emissive_lamp buffer binds in PackAssetRuntime and missing attributes degrade explicitly', (t) => {
  const runtime = new PackAssetRuntime();
  t.after(() => runtime.dispose());

  // Missing geometry and missing/invalid attributes must degrade to opaque_voxel without allocating emissive_rune.
  const nullReport = runtime.materials.inspectBinding(null, 'emissive_lamp');
  assert.equal(nullReport.ok, false);
  assert.equal(nullReport.degraded, true);
  assert.equal(nullReport.requested, 'emissive_rune');
  assert.equal(nullReport.resolved, 'opaque_voxel');
  assert.equal(nullReport.mode, 'static_fallback');
  assert.equal(nullReport.motionEnabled, false);
  assert.deepEqual(nullReport.gaps, [{ reason: 'missing_geometry', attribute: null }]);

  const emptyGeo = new THREE.BufferGeometry();
  const posOnlyGeo = new THREE.BufferGeometry();
  posOnlyGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
  const badSizeGeo = new THREE.BufferGeometry();
  badSizeGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
  badSizeGeo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 2));
  const badCountGeo = new THREE.BufferGeometry();
  badCountGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
  badCountGeo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 3));
  const fallbackMat = new THREE.MeshStandardMaterial();
  t.after(() => {
    emptyGeo.dispose();
    posOnlyGeo.dispose();
    badSizeGeo.dispose();
    badCountGeo.dispose();
    fallbackMat.dispose();
  });

  const emptyReport = runtime.materials.inspectBinding(emptyGeo, 'emissive_lamp');
  assert.deepEqual(
    emptyReport.gaps.map((g) => `${g.reason}:${g.attribute}`).sort(),
    ['missing_attribute:normal', 'missing_attribute:position']
  );
  assert.equal(runtime.materials.inspectBinding(badSizeGeo, 'emissive_lamp').gaps[0].reason, 'invalid_attribute');
  assert.equal(runtime.materials.inspectBinding(badCountGeo, 'emissive_lamp').gaps[0].reason, 'invalid_attribute');

  let fallbackCalls = 0;
  const degradedMesh = runtime.surfaceMesh(posOnlyGeo, 'emissive_lamp', () => {
    fallbackCalls += 1;
    return fallbackMat;
  });
  assert.equal(fallbackCalls, 0);
  assert.equal(degradedMesh.material, runtime.materials.get('opaque_voxel'));
  assert.equal(degradedMesh.userData.materialBinding.degraded, true);
  assert.equal(degradedMesh.userData.materialBinding.resolved, 'opaque_voxel');
  assert.equal(runtime.materials.materials.has('emissive_rune'), false);
  assert.deepEqual(runtime.getMaterialGaps(), [
    {
      channel: 'emissive_rune',
      resolved: 'opaque_voxel',
      reason: 'missing_attribute',
      missing: ['normal'],
      count: 1,
    },
  ]);

  // Real VoxelCraftGrid buffer using emissive_lamp (same contract as VoxelV3Architecture and assetViewerApp).
  const grid = new VoxelCraftGrid(4, 4, 4, 0.1);
  grid.set(1, 1, 1, 0xffc959, 'emissive_lamp');
  const lampBuffer = grid.meshWithBakedAO().buffers.find((b) => b.materialKey === 'emissive_lamp');
  assert.ok(lampBuffer);
  const lampGeo = copyVoxelGeometry(lampBuffer);
  t.after(() => lampGeo.dispose());
  assert.equal(Boolean(lampGeo.getAttribute('color')), true);

  const lampMesh = runtime.surfaceMesh(lampGeo, lampBuffer.materialKey, () => {
    fallbackCalls += 1;
    return fallbackMat;
  });
  assert.equal(fallbackCalls, 0);
  assert.equal(lampMesh.material, runtime.materials.get('emissive_rune'));
  assert.equal(lampMesh.material.name, 'emissive_rune');
  assert.equal(lampMesh.userData.materialBinding.ok, true);
  assert.equal(runtime.materials.materials.has('emissive_rune'), true);
  assert.equal(lampMesh.children.length, 0);
  assert.equal(runtime.getMaterialGaps().length, 1);

  // Degrading another broken emissive_lamp mesh leaves the shared emissive_rune material untouched.
  const brokenMesh = new THREE.Mesh(badSizeGeo);
  const brokenReport = runtime.materials.bind(brokenMesh, 'emissive_lamp');
  assert.equal(brokenReport.degraded, true);
  assert.equal(brokenMesh.material, runtime.materials.get('opaque_voxel'));
  assert.equal(lampMesh.material.name, 'emissive_rune');
});

test('A6: borrowed registry rejection and throw preserve prior frame and budget, supporting repeat and retry', (t) => {
  const base = new MaterialChannels();
  const runtime = new PackAssetRuntime(undefined, { renderer3d: { getRenderQualityTier: () => 'high' } });
  const wrapped = attachBorrowedBase(runtime, base);
  const capsTracker = trackCapsWrites(runtime.budget);
  t.after(() => {
    capsTracker.restore();
    runtime.dispose();
    base.dispose();
  });

  const poseCalls = [];
  const root = new THREE.Group();
  root.userData = {
    packEntry: { id: 'watch_lantern' },
    bindMotion: () => ({ update: (seconds) => poseCalls.push(seconds) }),
    motionProfile: { id: 'watch_lantern' },
  };
  const zone = makeZone(root);
  runtime.mount(zone);
  t.after(() => zone.unload());

  const sfHigh = makeSurfaceFrame({ tick: 1, simMs: 5000, hour: 2, tier: 'HIGH', sunDirection: NIGHT_SUN });
  const sfLow = makeSurfaceFrame({ tick: 2, simMs: 6000, hour: 2, tier: 'LOW', sunDirection: NIGHT_SUN });
  const sfMed = makeSurfaceFrame({ tick: 3, simMs: 7000, hour: 12, tier: 'MEDIUM', sunDirection: DAY_SUN });

  const originalApply = base.applySurfaceFrame.bind(base);
  const observed = [];
  let mode = 'allow';
  const rejection = Object.freeze({ ok: false, reason: 'registry_locked' });
  let customReturn = null;
  let applyCalls = 0;
  base.applySurfaceFrame = (parsed) => {
    applyCalls += 1;
    observed.push({
      tier: parsed.tier,
      capsDuringCall: runtime.budget.caps,
      frameDuringCall: runtime.surfaceFrame,
    });
    if (mode === 'reject') return rejection;
    if (mode === 'throw') throw new Error('registry_boom');
    if (mode === 'custom') return customReturn;
    return originalApply(parsed);
  };

  // Initial valid HIGH frame commits caps and surfaceFrame only after registry returns ok.
  assert.deepEqual(runtime.applySurfaceFrame(sfHigh), { ok: true, applied: true });
  assert.equal(runtime.budget.caps, desktopProfiles.high);
  assert.equal(runtime.surfaceFrame, sfHigh);
  assert.deepEqual(observed[0], {
    tier: 'HIGH',
    capsDuringCall: desktopProfiles.balanced,
    frameDuringCall: null,
  });
  assert.deepEqual(capsTracker.writes, [desktopProfiles.high]);

  runtime.update(new THREE.Vector3(0, 0, 4), 100, 2);
  assert.deepEqual(poseCalls, [5]);
  assert.equal(runtime.budget.frame.profile, desktopProfiles.high.name);

  // Rejection on downgrade keeps prior HIGH frame and caps, with zero caps writes.
  capsTracker.writes.length = 0;
  mode = 'reject';
  const callsBeforeReject = applyCalls;
  assert.equal(runtime.applySurfaceFrame(sfLow), rejection);
  assert.equal(applyCalls, callsBeforeReject + 1);
  assert.equal(runtime.budget.caps, desktopProfiles.high);
  assert.equal(runtime.surfaceFrame, sfHigh);
  assert.equal(base.tier, 'HIGH');
  assert.equal(base.uniforms.uTime.value, 5);
  assert.deepEqual(capsTracker.writes, []);

  // update() after rejection still runs under the previous valid HIGH frame without double-stepping.
  runtime.update(new THREE.Vector3(0, 0, 12), 999, 12);
  assert.equal(runtime.budget.caps, desktopProfiles.high);
  assert.equal(runtime.budget.frame.profile, desktopProfiles.high.name);
  assert.deepEqual(poseCalls, [5]);
  assert.equal(base.uniforms.uFocus.value.z, 12);
  assert.equal(base.uniforms.uTime.value, 5);

  // Repeating the still-active frame (same ref and clone) is deduplicated without hitting the registry.
  capsTracker.writes.length = 0;
  const callsBeforeRepeat = applyCalls;
  const sfHighClone = { ...sfHigh, sunDirection: { ...sfHigh.sunDirection }, wind: { ...sfHigh.wind } };
  assert.deepEqual(runtime.applySurfaceFrame(sfHigh), { ok: true, applied: false });
  assert.deepEqual(runtime.applySurfaceFrame(sfHighClone), { ok: true, applied: false });
  assert.equal(applyCalls, callsBeforeRepeat);
  assert.deepEqual(capsTracker.writes, []);

  // Retrying the rejected downgrade calls the registry again and still preserves state while locked.
  assert.equal(runtime.applySurfaceFrame(sfLow), rejection);
  assert.equal(applyCalls, callsBeforeRepeat + 1);
  assert.equal(runtime.budget.caps, desktopProfiles.high);
  assert.equal(runtime.surfaceFrame, sfHigh);
  assert.deepEqual(capsTracker.writes, []);

  // Throwing propagates unchanged and preserves prior frame and caps.
  mode = 'throw';
  assert.throws(() => runtime.applySurfaceFrame(sfLow), /registry_boom/);
  assert.equal(runtime.budget.caps, desktopProfiles.high);
  assert.equal(runtime.surfaceFrame, sfHigh);
  assert.equal(base.tier, 'HIGH');
  assert.deepEqual(capsTracker.writes, []);

  // Malformed, non-boolean and thenable results reject cleanly without mutating budget or frame.
  mode = 'custom';
  const malformed = [
    null,
    undefined,
    false,
    0,
    'ok',
    { ok: 1 },
    { ok: 'yes' },
    Promise.resolve({ ok: true }),
    { ok: true, then() {} },
    { ok: false, then() {} },
  ];
  for (const bad of malformed) {
    customReturn = bad;
    const res = runtime.applySurfaceFrame(sfLow);
    assert.deepEqual(res, { ok: false, reason: 'invalid_material_result' });
    assert.equal(Object.isFrozen(res), true);
    assert.equal(runtime.budget.caps, desktopProfiles.high);
    assert.equal(runtime.surfaceFrame, sfHigh);
    assert.deepEqual(capsTracker.writes, []);
  }
  const bareFalse = { ok: false };
  customReturn = bareFalse;
  assert.equal(runtime.applySurfaceFrame(sfLow), bareFalse);
  assert.equal(runtime.budget.caps, desktopProfiles.high);
  assert.equal(runtime.surfaceFrame, sfHigh);
  assert.deepEqual(capsTracker.writes, []);

  // Unlocking and retrying sfLow commits LOW caps and sfLow together after registry success.
  mode = 'allow';
  assert.deepEqual(runtime.applySurfaceFrame(sfLow), { ok: true, applied: true });
  assert.deepEqual(observed[observed.length - 1], {
    tier: 'LOW',
    capsDuringCall: desktopProfiles.high,
    frameDuringCall: sfHigh,
  });
  assert.equal(runtime.budget.caps, desktopProfiles.low);
  assert.equal(runtime.surfaceFrame, sfLow);
  assert.equal(base.tier, 'LOW');
  assert.deepEqual(capsTracker.writes, [desktopProfiles.low]);

  // Repeating sfLow after successful retry does not re-call the registry or rewrite caps.
  const callsAfterRetry = applyCalls;
  const sfLowClone = { ...sfLow, sunDirection: { ...sfLow.sunDirection }, wind: { ...sfLow.wind } };
  assert.deepEqual(runtime.applySurfaceFrame(sfLow), { ok: true, applied: false });
  assert.deepEqual(runtime.applySurfaceFrame(sfLowClone), { ok: true, applied: false });
  assert.equal(applyCalls, callsAfterRetry);
  assert.deepEqual(capsTracker.writes, [desktopProfiles.low]);

  // If another consumer already advanced the shared borrowed base to sfMed (applied: false),
  // PackAssetRuntime still adopts sfMed and updates its own budget caps.
  assert.deepEqual(originalApply(sfMed), { ok: true, applied: true });
  assert.deepEqual(wrapped.applySurfaceFrame(sfMed), { ok: true, applied: false });
  assert.deepEqual(runtime.applySurfaceFrame(sfMed), { ok: true, applied: true });
  assert.equal(runtime.budget.caps, desktopProfiles.balanced);
  assert.equal(runtime.surfaceFrame, sfMed);
  assert.deepEqual(runtime.applySurfaceFrame(sfMed), { ok: true, applied: false });
});

test('A6: initial failure and explicit locked profile keep budget caps invariant', (t) => {
  const base = new MaterialChannels();
  const runtime = new PackAssetRuntime();
  const locked = new PackAssetRuntime('low');
  attachBorrowedBase(runtime, base);
  t.after(() => {
    runtime.dispose();
    locked.dispose();
    base.dispose();
  });

  const sfLow = makeSurfaceFrame({ tick: 1, simMs: 1000, tier: 'LOW' });
  const sfHigh = makeSurfaceFrame({ tick: 2, simMs: 2000, tier: 'HIGH', sunDirection: DAY_SUN });

  const original = base.applySurfaceFrame.bind(base);
  base.applySurfaceFrame = () => ({ ok: false, reason: 'not_ready' });
  assert.deepEqual(runtime.applySurfaceFrame(sfLow), { ok: false, reason: 'not_ready' });
  assert.equal(runtime.surfaceFrame, null);
  assert.equal(runtime.budget.caps, desktopProfiles.balanced);

  base.applySurfaceFrame = () => {
    throw new Error('init_fail');
  };
  assert.throws(() => runtime.applySurfaceFrame(sfHigh), /init_fail/);
  assert.equal(runtime.surfaceFrame, null);
  assert.equal(runtime.budget.caps, desktopProfiles.balanced);

  base.applySurfaceFrame = original;
  assert.deepEqual(runtime.applySurfaceFrame(sfHigh), { ok: true, applied: true });
  assert.equal(runtime.surfaceFrame, sfHigh);
  assert.equal(runtime.budget.caps, desktopProfiles.high);

  // Explicit profile never changes on rejection, throw or success.
  const lockedOriginal = locked.materials.applySurfaceFrame.bind(locked.materials);
  locked.materials.applySurfaceFrame = () => ({ ok: false, reason: 'denied' });
  assert.deepEqual(locked.applySurfaceFrame(sfHigh), { ok: false, reason: 'denied' });
  assert.equal(locked.surfaceFrame, null);
  assert.equal(locked.budget.caps, desktopProfiles.low);

  locked.materials.applySurfaceFrame = () => {
    throw new Error('locked_boom');
  };
  assert.throws(() => locked.applySurfaceFrame(sfHigh), /locked_boom/);
  assert.equal(locked.surfaceFrame, null);
  assert.equal(locked.budget.caps, desktopProfiles.low);

  locked.materials.applySurfaceFrame = lockedOriginal;
  assert.deepEqual(locked.applySurfaceFrame(sfHigh), { ok: true, applied: true });
  assert.equal(locked.surfaceFrame, sfHigh);
  assert.equal(locked.budget.caps, desktopProfiles.low);
});

test('A6: borrowed registry disposal, wrapper disposal, runtime disposal and re-entrant disposal stay safe', () => {
  const sfHigh = makeSurfaceFrame({ tick: 1, simMs: 3000, tier: 'HIGH' });
  const sfLow = makeSurfaceFrame({ tick: 2, simMs: 4000, tier: 'LOW' });

  // Case 1: Borrowed base disposed before update() and before downgrade attempt.
  {
    const base = new MaterialChannels();
    const runtime = new PackAssetRuntime();
    attachBorrowedBase(runtime, base);
    const glass = runtime.materials.get('glass_window');
    const lamp = runtime.materials.get('emissive_lamp');
    let glassDisposed = 0;
    let lampDisposed = 0;
    glass.addEventListener('dispose', () => { glassDisposed += 1; });
    lamp.addEventListener('dispose', () => { lampDisposed += 1; });

    assert.deepEqual(runtime.applySurfaceFrame(sfHigh), { ok: true, applied: true });
    base.dispose();
    assert.equal(base.surfaceFrame, null);
    assert.deepEqual(runtime.applySurfaceFrame(sfLow), { ok: false, reason: 'disposed' });
    assert.equal(runtime.surfaceFrame, sfHigh);
    assert.equal(runtime.budget.caps, desktopProfiles.high);

    // update() must not resurrect surfaceFrame or mutate uFocus on the disposed borrowed base.
    base.uniforms.uFocus.value.set(1, 2, 3);
    runtime.update(new THREE.Vector3(9, 0, 9), 999, 12);
    assert.equal(runtime.budget.caps, desktopProfiles.high);
    assert.equal(base.surfaceFrame, null);
    assert.deepEqual(base.uniforms.uFocus.value.toArray(), [1, 2, 3]);
    // Second update() takes the same-_lastUpdatedFrame branch and still leaves disposed base untouched.
    runtime.update(new THREE.Vector3(20, 0, 20), 999, 12);
    assert.deepEqual(base.uniforms.uFocus.value.toArray(), [1, 2, 3]);

    runtime.dispose();
    assert.equal(glassDisposed, 1);
    assert.equal(lampDisposed, 1);
  }

  // Case 2: Runtime disposed while borrowed base remains alive and usable.
  {
    const base = new MaterialChannels();
    const runtime = new PackAssetRuntime();
    attachBorrowedBase(runtime, base);
    const glass = runtime.materials.get('glass_window');
    const lamp = runtime.materials.get('emissive_lamp');
    let glassDisposed = 0;
    let lampDisposed = 0;
    glass.addEventListener('dispose', () => { glassDisposed += 1; });
    lamp.addEventListener('dispose', () => { lampDisposed += 1; });

    assert.deepEqual(runtime.applySurfaceFrame(sfHigh), { ok: true, applied: true });
    runtime.dispose();
    runtime.dispose();
    assert.equal(lampDisposed, 1);
    assert.equal(glassDisposed, 0);
    assert.equal(base.disposed, false);
    assert.deepEqual(runtime.applySurfaceFrame(sfLow), { ok: false, reason: 'disposed' });
    assert.deepEqual(base.applySurfaceFrame(sfLow), { ok: true, applied: true });
    assert.equal(base.tier, 'LOW');
    base.dispose();
    assert.equal(glassDisposed, 1);
  }

  // Case 3: Wrapper SpecialMaterialChannels disposed directly while runtime is alive and base is borrowed.
  {
    const base = new MaterialChannels();
    const runtime = new PackAssetRuntime();
    attachBorrowedBase(runtime, base);
    assert.deepEqual(runtime.applySurfaceFrame(sfHigh), { ok: true, applied: true });
    runtime.materials.dispose();

    assert.deepEqual(runtime.applySurfaceFrame(sfLow), { ok: false, reason: 'disposed' });
    assert.equal(runtime.surfaceFrame, sfHigh);
    assert.equal(runtime.budget.caps, desktopProfiles.high);
    assert.equal(base.tier, 'HIGH');
    assert.equal(base.surfaceFrame, sfHigh);

    runtime.update(new THREE.Vector3(7, 0, 7), 999, 12);
    assert.deepEqual(base.uniforms.uFocus.value.toArray(), [0, 0, 0]);
    runtime.dispose();
    base.dispose();
  }

  // Case 4: Re-entrant runtime.dispose() during materials.applySurfaceFrame must not install frame or caps.
  {
    const runtime = new PackAssetRuntime();
    const capsBefore = runtime.budget.caps;
    const original = runtime.materials.applySurfaceFrame.bind(runtime.materials);
    runtime.materials.applySurfaceFrame = (parsed) => {
      const res = original(parsed);
      runtime.dispose();
      return res;
    };
    assert.deepEqual(runtime.applySurfaceFrame(sfHigh), { ok: false, reason: 'disposed' });
    assert.equal(runtime.disposed, true);
    assert.equal(runtime.surfaceFrame, null);
    assert.equal(runtime.budget.caps, capsBefore);
  }
});
