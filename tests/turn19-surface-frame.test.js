import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame } from '../src/domain/world/WorldContext.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import {
  SHADER_QUALITY_TIERS,
  ShaderCompileThrashGuard,
  resolveShaderQualityConfig,
} from '../src/engine/ShaderQuality.js';
import { surfaceFrame, readSurfaceFrame, sameSurfaceFrame } from '../src/core/asset_runtime/SurfaceFrame.js';
import { MaterialChannels } from '../src/core/asset_runtime/MaterialChannels.js';
import {
  SPECIAL_CHANNELS,
  SpecialMaterialChannels,
  resolveMaterialChannel,
  voxelSurfaceChannel,
} from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { PackAssetRuntime } from '../src/core/asset_runtime/PackAssetRuntime.js';
import { KineticAndWaterDriver } from '../src/core/asset_runtime/KineticAndWaterDriver.js';
import { desktopProfiles } from '../src/core/asset_runtime/DesktopRenderBudgetManager.js';
import { buildWearableAvatarExemplar } from '../src/avatar/WearableAvatarExemplar.js';

const WORLD_ID = 'world_turn19_materials';
const DAY_SUN = Object.freeze({ x: 0, y: 0.8, z: 0.6 });
const NIGHT_SUN = Object.freeze({ x: 0, y: -0.6, z: 0.8 });
const DUSK_SUN = Object.freeze({ x: 1, y: 0, z: 0 });

const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

function makeFrame({ tick = 1, simMs = 2500, hour = 12, paused = false, authority = 'solo', round = 0 } = {}) {
  const clock = new WorldClock({ totalGameSeconds: Math.floor(hour * 3600) });
  const result = readFrame({ worldId: WORLD_ID, authority, clock, tick, simMs, round, paused });
  assert.notEqual(result.ok, false);
  return result;
}

function makeSample({
  position = { x: 4, y: 0, z: -2 },
  climate01 = 0.5,
  hour = 12,
  weather = 'rain',
  shelter = 0,
  wind = { x: 8, z: 0 },
  heatSources = [],
} = {}) {
  const result = sampleEnvironment({ position, climate01, hour, weather, shelter, wind, heatSources });
  assert.notEqual(result.ok, false);
  return result;
}

function makeZone(root, zoneKey = 'quay') {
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

function makeAnchoredClothGeometry(cols = 4, rows = 4) {
  const geo = new THREE.PlaneGeometry(1, 1.2, cols - 1, rows - 1);
  const count = geo.attributes.position.count;
  const flow = new Float32Array(count * 4);
  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / cols);
    flow[i * 4] = row === 0 ? 0 : 1;
  }
  geo.setAttribute('aFlow', new THREE.BufferAttribute(flow, 4));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3).fill(1), 3));
  return geo;
}

test('surfaceFrame produces a frozen 9-key pure snapshot and preserves shelter, heat and pause', () => {
  const frame = makeFrame({ tick: 7, simMs: 4250, hour: 18, paused: false });
  const sample = makeSample({
    weather: 'rain',
    shelter: 0.5,
    wind: { x: 10, z: -4 },
    heatSources: [{ key: 'hearth_1', position: { x: 4, y: 0, z: -2 }, radiusM: 5, deltaC: 12 }],
  });
  const sf = surfaceFrame({ frame, sample, tier: 'standard', sunDirection: DAY_SUN });
  assert.deepEqual(Object.keys(sf).sort(), [
    'ambientC',
    'heatC',
    'rain01',
    'seconds',
    'shelter01',
    'sunDirection',
    'tick',
    'tier',
    'wind',
  ]);
  assert.ok(Object.isFrozen(sf));
  assert.ok(Object.isFrozen(sf.sunDirection));
  assert.ok(Object.isFrozen(sf.wind));
  assert.equal(Object.getPrototypeOf(sf), Object.prototype);
  assert.equal(Object.getPrototypeOf(sf.sunDirection), Object.prototype);
  assert.equal(sf.sunDirection instanceof THREE.Vector3, false);
  assert.equal(sf.tick, 7);
  assert.equal(sf.seconds, 4.25);
  assert.equal(sf.tier, SHADER_QUALITY_TIERS.MEDIUM);
  assert.deepEqual(sf.sunDirection, DAY_SUN);
  // Preserves already-damped sampleEnvironment outputs without double-damping or double-adding heat.
  assert.equal(sf.ambientC, sample.ambientC);
  assert.equal(sf.rain01, sample.rain01);
  assert.equal(sf.shelter01, 0.5);
  assert.equal(sf.heatC, 12);
  assert.deepEqual(sf.wind, sample.wind);

  // Accepted ShaderQuality and performance tier aliases normalize canonically.
  for (const [raw, expected] of [
    ['low', 'LOW'],
    ['LOW', 'LOW'],
    ['medium', 'MEDIUM'],
    ['MEDIUM', 'MEDIUM'],
    ['standard', 'MEDIUM'],
    ['balanced', 'MEDIUM'],
    ['high', 'HIGH'],
    ['HIGH', 'HIGH'],
  ]) {
    assert.equal(surfaceFrame({ frame, sample, tier: raw, sunDirection: DAY_SUN }).tier, expected);
  }

  // Negative zeros are normalized to +0 and paused frames retain identical seconds.
  const pausedFrame = makeFrame({ tick: 8, simMs: 4250, paused: true });
  const pausedSf = surfaceFrame({
    frame: pausedFrame,
    sample: { ambientC: -0, rain01: -0, shelter01: -0, wind: { x: -0, z: -0 }, heatC: -0 },
    tier: 'LOW',
    sunDirection: { x: -0, y: 1, z: -0 },
  });
  assert.equal(pausedSf.seconds, sf.seconds);
  assert.equal(Object.is(pausedSf.ambientC, 0), true);
  assert.equal(Object.is(pausedSf.wind.x, 0), true);
  assert.equal(Object.is(pausedSf.sunDirection.x, 0), true);

  // readSurfaceFrame returns the same frozen reference without allocating.
  assert.equal(readSurfaceFrame(sf), sf);
  assert.equal(sameSurfaceFrame(sf, { ...sf, sunDirection: { ...sf.sunDirection }, wind: { ...sf.wind } }), true);
  assert.equal(sameSurfaceFrame(sf, pausedSf), false);
});

test('surfaceFrame rejects malformed, non-unit, non-plain, dangerous and accessor inputs', () => {
  const frame = makeFrame();
  const sample = makeSample();
  let getterCalled = 0;
  const withGetter = {
    frame,
    sample,
    tier: 'MEDIUM',
    get sunDirection() {
      getterCalled += 1;
      return DAY_SUN;
    },
  };
  assert.equal(surfaceFrame(withGetter).ok, false);
  assert.equal(getterCalled, 0);

  const dangerous = JSON.parse('{"__proto__":{},"frame":null,"sample":null,"tier":"LOW","sunDirection":null}');
  assert.deepEqual(surfaceFrame(dangerous), { ok: false, reason: 'dangerous_property' });

  const withSymbol = { frame, sample, tier: 'LOW', sunDirection: DAY_SUN, [Symbol('x')]: 1 };
  assert.equal(surfaceFrame(withSymbol).ok, false);

  const nonEnum = { frame, sample, tier: 'LOW', sunDirection: DAY_SUN };
  Object.defineProperty(nonEnum, 'hidden', { value: 1, enumerable: false });
  assert.equal(surfaceFrame(nonEnum).ok, false);

  const badInputs = [
    null,
    undefined,
    [],
    { frame, sample, tier: 'LOW', sunDirection: DAY_SUN, extra: 1 },
    { frame: { ok: false, reason: 'invalid_clock' }, sample, tier: 'LOW', sunDirection: DAY_SUN },
    { frame: { ...frame, tick: -1 }, sample, tier: 'LOW', sunDirection: DAY_SUN },
    { frame: { ...frame, tick: 1.5 }, sample, tier: 'LOW', sunDirection: DAY_SUN },
    { frame: { ...frame, simMs: -10 }, sample, tier: 'LOW', sunDirection: DAY_SUN },
    { frame: { ...frame, simMs: Number.NaN }, sample, tier: 'LOW', sunDirection: DAY_SUN },
    { frame: { ...frame, hour: 24 }, sample, tier: 'LOW', sunDirection: DAY_SUN },
    { frame: { ...frame, paused: 'no' }, sample, tier: 'LOW', sunDirection: DAY_SUN },
    { frame, sample: { ...sample, rain01: 1.2 }, tier: 'LOW', sunDirection: DAY_SUN },
    { frame, sample: { ...sample, shelter01: -0.1 }, tier: 'LOW', sunDirection: DAY_SUN },
    { frame, sample: { ...sample, wind: { x: 1, z: Number.POSITIVE_INFINITY } }, tier: 'LOW', sunDirection: DAY_SUN },
    { frame, sample: { ambientC: 20, rain01: 0, shelter01: 0, wind: { x: 0, z: 0 } }, tier: 'LOW', sunDirection: DAY_SUN },
    { frame, sample, tier: 'bogus', sunDirection: DAY_SUN },
    { frame, sample, tier: 'ultra', sunDirection: DAY_SUN },
    { frame, sample, tier: '', sunDirection: DAY_SUN },
    { frame, sample, tier: 1, sunDirection: DAY_SUN },
    { frame, sample, tier: 'LOW', sunDirection: new THREE.Vector3(0, 1, 0) },
    { frame, sample, tier: 'LOW', sunDirection: { x: 0, y: 0, z: 0 } },
    { frame, sample, tier: 'LOW', sunDirection: { x: 2, y: 0, z: 0 } },
    { frame, sample, tier: 'LOW', sunDirection: { x: 0.54, y: 0.64, z: 0.55 } },
    { frame, sample, tier: 'LOW', sunDirection: { x: Number.NaN, y: 1, z: 0 } },
  ];
  for (const bad of badInputs) {
    const res = surfaceFrame(bad);
    assert.equal(res.ok, false);
    assert.equal(typeof res.reason, 'string');
    assert.ok(res.reason.length > 0);
  }

  assert.deepEqual(readSurfaceFrame(null), { ok: false, reason: 'missing_frame' });
  assert.deepEqual(readSurfaceFrame(undefined), { ok: false, reason: 'missing_frame' });
  assert.equal(readSurfaceFrame({ ...surfaceFrame({ frame, sample, tier: 'LOW', sunDirection: DAY_SUN }), tier: 'low' }).ok, false);
});

test('exemplar: exposed cloth flutters and wets under rain/wind while sheltered stays calm and unanchored cloth stays static', (t) => {
  const exposed = new SpecialMaterialChannels();
  const sheltered = new SpecialMaterialChannels();
  t.after(() => {
    exposed.dispose();
    sheltered.dispose();
  });

  const frame = makeFrame({ tick: 12, simMs: 6000, hour: 15 });
  const rawWeather = { weather: 'thunderstorm', wind: { x: 9, z: 3 }, hour: 15 };
  const exposedSf = surfaceFrame({
    frame,
    sample: makeSample({ ...rawWeather, shelter: 0 }),
    tier: 'HIGH',
    sunDirection: DAY_SUN,
  });
  const shelteredSf = surfaceFrame({
    frame,
    sample: makeSample({ ...rawWeather, shelter: 1 }),
    tier: 'HIGH',
    sunDirection: DAY_SUN,
  });

  assert.deepEqual(exposed.applySurfaceFrame(exposedSf), { ok: true, applied: true });
  assert.deepEqual(sheltered.applySurfaceFrame(shelteredSf), { ok: true, applied: true });

  const eu = exposed.base.uniforms;
  const su = sheltered.base.uniforms;
  assert.ok(eu.uWindScale.value > 0.7);
  assert.equal(eu.uRain01.value, 1);
  assert.equal(eu.uWetness.value, 1);
  assert.equal(eu.uShelter01.value, 0);
  assert.equal(eu.uWind.value.x, 9);
  assert.equal(eu.uWind.value.y, 3);

  assert.equal(su.uWindScale.value, 0);
  assert.equal(su.uRain01.value, 0);
  assert.equal(su.uWetness.value, 0);
  assert.equal(su.uShelter01.value, 1);
  assert.equal(su.uWind.value.x, 0);
  assert.equal(su.uWind.value.y, 0);

  // Applying to sheltered registry does not leak into exposed registry.
  assert.ok(eu.uWetness.value === 1 && eu.uWindScale.value > 0.7);

  // Solid cloth block without aFlow anchor degrades to static opaque_voxel with explicit gap.
  const solidBox = new THREE.BoxGeometry(1, 1, 0.2);
  const solidMesh = new THREE.Mesh(solidBox);
  const solidReport = exposed.bind(solidMesh, 'cloth_wind');
  t.after(() => solidBox.dispose());
  assert.equal(solidReport.ok, false);
  assert.equal(solidReport.degraded, true);
  assert.equal(solidReport.motionEnabled, false);
  assert.equal(solidReport.resolved, 'opaque_voxel');
  assert.equal(solidMesh.material, exposed.get('opaque_voxel'));
  assert.ok(solidReport.gaps.some((g) => g.reason === 'missing_anchor' && g.attribute === 'aFlow'));

  // Raw voxel cloth block missing both uv and aFlow degrades with both gaps.
  const rawGeo = new THREE.BufferGeometry();
  rawGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
  rawGeo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  const rawMesh = new THREE.Mesh(rawGeo);
  const rawReport = exposed.bind(rawMesh, 'cloth_wearable');
  t.after(() => rawGeo.dispose());
  assert.equal(rawReport.resolved, 'opaque_voxel');
  assert.deepEqual(
    rawReport.gaps.map((g) => `${g.reason}:${g.attribute}`).sort(),
    ['missing_anchor:aFlow', 'missing_attribute:uv']
  );

  // Anchored cloth sheet retains cloth_wind and shares the registry's live environment uniforms.
  const bannerGeo = makeAnchoredClothGeometry();
  const bannerMesh = new THREE.Mesh(bannerGeo);
  const bannerReport = exposed.bind(bannerMesh, 'cloth_wind');
  t.after(() => bannerGeo.dispose());
  assert.equal(bannerReport.ok, true);
  assert.equal(bannerReport.degraded, false);
  assert.equal(bannerReport.motionEnabled, true);
  assert.equal(bannerMesh.material, exposed.get('cloth_wind'));
  assert.equal(bannerMesh.material.uniforms.uWindScale, eu.uWindScale);
  assert.equal(bannerMesh.material.uniforms.uWetness, eu.uWetness);

  // Real WearableMounts cloak panel stays bound to cloth_wind with no gap.
  const avatarExample = buildWearableAvatarExemplar();
  t.after(() => avatarExample.dispose());
  const cloakMesh = avatarExample.mounts.equipped.get('cloak_backpiece').cloth[0].mesh;
  assert.equal(cloakMesh.material.name, 'cloth_wind');
  assert.equal(cloakMesh.userData.materialBinding.ok, true);
  assert.equal(cloakMesh.userData.materialBinding.motionEnabled, true);

  // Degrading a broken mesh must not mutate the shared cloth_wind material.
  assert.equal(exposed.get('cloth_wind').name, 'cloth_wind');
  assert.equal(exposed.get('cloth_wind').uniforms.uWindScale.value, eu.uWindScale.value);
});

test('nine-channel capability table, degradation, transparent ordering, water anchors and shader quality', (t) => {
  const base = new MaterialChannels();
  const table = new SpecialMaterialChannels({ base });
  t.after(() => {
    table.dispose();
    base.dispose();
  });

  const caps = table.getCapabilities();
  assert.deepEqual(Object.keys(caps).sort(), [...SPECIAL_CHANNELS].sort());
  assert.ok(Object.isFrozen(caps));
  assert.equal(new Set(SPECIAL_CHANNELS.map((k) => caps[k].opticalModel)).size, 9);
  for (const ch of SPECIAL_CHANNELS) {
    assert.equal(caps[ch].sharedExposurePolicy, true);
    assert.equal(caps[ch].forceSinglePass, true);
    assert.equal(table.getCapabilities(ch), caps[ch]);
  }
  assert.equal(table.getCapabilities('iron'), caps.metallic_forged);
  assert.equal(resolveMaterialChannel('brass_unknown'), 'opaque_voxel');

  // Raw voxel channel routing follows the capability table (no unanchored cloth/water).
  assert.equal(voxelSurfaceChannel('opaque_voxel'), null);
  assert.equal(voxelSurfaceChannel('cloth_wind'), null);
  assert.equal(voxelSurfaceChannel('cloth_wearable'), null);
  assert.equal(voxelSurfaceChannel('water_surface'), null);
  assert.equal(voxelSurfaceChannel('iron'), 'metallic_forged');

  // Transparent ordering, depthWrite and shadow flags across all 9 channels.
  const box = new THREE.BoxGeometry(1, 2, 1);
  const mesh = new THREE.Mesh(box);
  t.after(() => box.dispose());
  for (const ch of SPECIAL_CHANNELS) {
    const report = table.bind(mesh, ch);
    const expectedOrder = { translucent_crystal: 1, glass_window: 1, translucent_gel: 2, water_surface: 2 }[ch] ?? 0;
    assert.equal(mesh.renderOrder, expectedOrder);
    assert.equal(mesh.material.transparent, expectedOrder > 0);
    assert.equal(mesh.castShadow, expectedOrder === 0);
    assert.equal(mesh.material.depthWrite, expectedOrder === 0 || ch === 'translucent_crystal');
    assert.equal(mesh.material.forceSinglePass, true);
    if (ch === 'translucent_gel') {
      assert.equal(report.ok, true);
      assert.ok(report.synthesized.includes('aGel') || box.hasAttribute('aGel'));
    }
    if (ch === 'cloth_wind') {
      assert.equal(report.degraded, true);
      assert.equal(report.resolved, 'opaque_voxel');
    }
    if (ch === 'water_surface') {
      assert.equal(report.degraded, true);
      assert.equal(report.motionEnabled, false);
      assert.equal(mesh.material.name, 'water_surface');
      // Water displacement remains zero at pinned/zero limit (anchor constraint preserved).
      assert.equal(mesh.material.sampleDisplacement([0.3, 0, 0.2], [0, 0.2, 0, 0.1], 4, 0), 0);
      assert.equal(mesh.material.sampleDisplacement([0.3, 0, 0.2], [0, 0, 0.02, 0.1], 4, 0), 0);
    }
  }
  // Unanchored cloth_wind degraded to opaque_voxel without eagerly allocating the cloth shader.
  assert.deepEqual(table.stats(), { channels: 8, owned: 5, borrowed: 3 });

  // LOW tier inspection reports static mode for gel and steady mode for emissive rune.
  assert.equal(table.inspectBinding(mesh, 'translucent_gel', 'LOW').motionEnabled, false);
  assert.equal(table.inspectBinding(mesh, 'emissive_rune', 'LOW').motionEnabled, false);

  // Invalid aGel attribute size degrades instead of overwriting caller's buffer.
  const badGelGeo = new THREE.BoxGeometry(1, 1, 1);
  const badGelAttr = new THREE.BufferAttribute(new Float32Array(badGelGeo.attributes.position.count * 2), 2);
  badGelGeo.setAttribute('aGel', badGelAttr);
  const badGelMesh = new THREE.Mesh(badGelGeo);
  t.after(() => badGelGeo.dispose());
  const badGelReport = table.bind(badGelMesh, 'translucent_gel');
  assert.equal(badGelReport.degraded, true);
  assert.equal(badGelReport.resolved, 'opaque_voxel');
  assert.equal(badGelGeo.getAttribute('aGel'), badGelAttr);
  assert.ok(badGelReport.gaps.some((g) => g.reason === 'invalid_anchor' && g.attribute === 'aGel'));

  // Instanced cloth passes with matching InstancedBufferAttribute and degrades if undersized.
  const instGeo = new THREE.PlaneGeometry(1, 1);
  instGeo.setAttribute('aFlow', new THREE.InstancedBufferAttribute(new Float32Array(8), 4));
  const instMesh = new THREE.InstancedMesh(instGeo, undefined, 2);
  t.after(() => {
    instMesh.dispose();
    instGeo.dispose();
  });
  assert.equal(table.bind(instMesh, 'cloth_wind').ok, true);
  assert.deepEqual(table.stats(), { channels: 9, owned: 6, borrowed: 3 });
  const smallInstGeo = new THREE.PlaneGeometry(1, 1);
  smallInstGeo.setAttribute('aFlow', new THREE.InstancedBufferAttribute(new Float32Array(4), 4));
  const smallInstMesh = new THREE.InstancedMesh(smallInstGeo, undefined, 3);
  t.after(() => {
    smallInstMesh.dispose();
    smallInstGeo.dispose();
  });
  assert.equal(table.bind(smallInstMesh, 'cloth_wind').degraded, true);
  assert.equal(smallInstMesh.material, table.get('opaque_voxel'));

  // onBeforeCompile hooks bind shared uniform cells and keep legacy optical/gel markers.
  for (const key of ['gel', 'ice_crystal', 'emissive_core', 'carapace_irid']) {
    const shader = { ...THREE.ShaderLib.standard, uniforms: {} };
    table.get(key).onBeforeCompile(shader);
    assert.equal(shader.uniforms.uTime, base.uniforms.uTime);
    assert.equal(shader.uniforms.uQualityLevel, base.uniforms.uQualityLevel);
    assert.equal(shader.uniforms.uExposureMax, base.uniforms.uExposureMax);
    assert.equal(shader.uniforms.uSunDir, base.uniforms.uSunDir);
    assert.match(shader.fragmentShader, /rim|1\.85/);
    if (key === 'gel') assert.match(shader.vertexShader, /inversesqrt/);
  }
});

test('night glow, missing/invalid frame preservation, same-frame dedup, tier policy and time-free shader keys', (t) => {
  const base = new MaterialChannels();
  const table = new SpecialMaterialChannels({ base });
  t.after(() => {
    table.dispose();
    base.dispose();
  });

  const guard = new ShaderCompileThrashGuard({ throwOnViolation: true });
  const glass = table.get('glass_window');
  const cloth = table.get('cloth_wind');
  const baseCloth = base.get('cloth_wind');
  const poolLow = base.fixture('pool', 'LOW', 0x429aab);
  const poolHigh = base.fixture('pool', 'HIGH', 0x2088aa);
  const poolHighAltTint = base.fixture('pool', 'HIGH', 0x993322);
  const specialMats = ['iridescent_scale', 'emissive_rune', 'translucent_gel', 'translucent_crystal'].map((k) =>
    table.get(k)
  );
  const tracked = [glass, cloth, baseCloth, poolLow, poolHigh, poolHighAltTint, ...specialMats];
  for (const m of tracked) {
    if (m.isShaderMaterial) guard.protectMaterial(m, m.defines ?? {}, { name: m.name });
  }
  const initialVersions = new Map(tracked.map((m) => [m, m.version]));
  const initialKeys = new Map(tracked.map((m) => [m, m.customProgramCacheKey()]));
  const initialCount = base.materials.size + table.materials.size;

  // Water program key ignores tint and includes tier/role, never time.
  assert.equal(poolHigh.customProgramCacheKey(), poolHighAltTint.customProgramCacheKey());
  assert.notEqual(poolLow.customProgramCacheKey(), poolHigh.customProgramCacheKey());

  // Legacy update still drives night glow and time.
  table.update(3, 0, { x: 1, y: 2, z: 3 });
  assert.equal(base.uniforms.uTime.value, 3);
  assert.ok(glass.emissiveIntensity > 1);
  table.update(4, 12);
  assert.equal(glass.emissiveIntensity, 0);

  const sample = makeSample({ weather: 'rain', shelter: 0, wind: { x: 6, z: 0 } });
  const nightSf = surfaceFrame({
    frame: makeFrame({ tick: 20, simMs: 123456 }),
    sample,
    tier: 'LOW',
    sunDirection: NIGHT_SUN,
  });

  guard.beginFrame(20);
  assert.deepEqual(table.applySurfaceFrame(nightSf), { ok: true, applied: true });
  guard.endFrame();

  assert.equal(base.uniforms.uTime.value, 123.456);
  assert.equal(poolLow.uniforms.uSunDir, base.uniforms.uSunDir);
  assert.deepEqual(poolLow.uniforms.uSunDir.value.toArray(), [0, -0.6, 0.8]);
  assert.equal(base.uniforms.uQualityLevel.value, 0);
  const lowCfg = resolveShaderQualityConfig('LOW');
  assert.equal(base.uniforms.uExposureMax.value, lowCfg.effects.bloom.exposureClamp[1]);
  assert.equal(base.uniforms.uBloomCeiling.value, lowCfg.water.specularClamp.bloomSafeCeiling);
  near(glass.emissiveIntensity, 1.45);

  // Same-frame repeat (same ref and equal-value clone) is a no-op with zero material allocations.
  assert.deepEqual(table.applySurfaceFrame(nightSf), { ok: true, applied: false });
  assert.deepEqual(base.applySurfaceFrame(nightSf), { ok: true, applied: false });
  const cloned = {
    ...nightSf,
    sunDirection: { ...nightSf.sunDirection },
    wind: { ...nightSf.wind },
  };
  assert.deepEqual(table.applySurfaceFrame(cloned), { ok: true, applied: false });
  assert.equal(base.materials.size + table.materials.size, initialCount);

  // Missing and invalid frames leave prior appearance completely intact.
  assert.deepEqual(table.applySurfaceFrame(null), { ok: false, reason: 'missing_frame' });
  assert.deepEqual(table.applySurfaceFrame(undefined), { ok: false, reason: 'missing_frame' });
  assert.equal(table.applySurfaceFrame({ tick: 99, seconds: 999 }).ok, false);
  assert.equal(base.uniforms.uTime.value, 123.456);
  near(glass.emissiveIntensity, 1.45);
  assert.equal(base.tier, 'LOW');

  // Dusk gives intermediate glow; daytime resets glow to 0 and updates tier policy.
  const duskSf = surfaceFrame({
    frame: makeFrame({ tick: 21, simMs: 124000 }),
    sample,
    tier: 'MEDIUM',
    sunDirection: DUSK_SUN,
  });
  guard.beginFrame(21);
  assert.deepEqual(table.applySurfaceFrame(duskSf), { ok: true, applied: true });
  guard.endFrame();
  assert.ok(glass.emissiveIntensity > 0 && glass.emissiveIntensity < 1.45);

  const daySf = surfaceFrame({
    frame: makeFrame({ tick: 22, simMs: 987654 }),
    sample: makeSample({ weather: 'clear', shelter: 0, wind: { x: 0, z: 0 } }),
    tier: 'HIGH',
    sunDirection: DAY_SUN,
  });
  guard.beginFrame(22);
  assert.deepEqual(table.applySurfaceFrame(daySf), { ok: true, applied: true });
  guard.endFrame();
  assert.equal(glass.emissiveIntensity, 0);
  assert.equal(base.uniforms.uQualityLevel.value, 2);
  assert.equal(base.materials.size + table.materials.size, initialCount);

  // After a legacy update, re-applying an earlier SurfaceFrame takes effect again.
  base.update(55, 0);
  assert.ok(glass.emissiveIntensity > 1);
  assert.deepEqual(base.applySurfaceFrame(daySf), { ok: true, applied: true });
  assert.equal(glass.emissiveIntensity, 0);

  // Shader program cache keys never change and never contain time/tick values.
  for (const m of tracked) {
    const key = m.customProgramCacheKey();
    assert.equal(key, initialKeys.get(m));
    assert.equal(m.version, initialVersions.get(m));
    for (const forbidden of ['123456', '123.456', '987654', '987.654', '20', '22']) {
      assert.equal(key.includes(forbidden), false, `key "${key}" leaked "${forbidden}"`);
    }
  }
  assert.equal(guard.assertZeroPerFrameRecompiles(), true);
});

test('PackAssetRuntime integrates SurfaceFrame into update, LOD cadence, wind, repeat dedup, gaps and dispose', (t) => {
  const runtime = new PackAssetRuntime(undefined, { renderer3d: { getRenderQualityTier: () => 'high' } });
  const lockedRuntime = new PackAssetRuntime('low');
  t.after(() => {
    runtime.dispose();
    lockedRuntime.dispose();
  });

  // Raw voxel cloth and water meshes degrade cleanly to fallback and record deterministic gaps.
  const fallbackMat = new THREE.MeshStandardMaterial();
  const rawClothGeo = new THREE.BoxGeometry(1, 1, 1);
  const rawWaterGeo = new THREE.BoxGeometry(1, 0.2, 1);
  t.after(() => {
    fallbackMat.dispose();
    rawClothGeo.dispose();
    rawWaterGeo.dispose();
  });
  const m1 = runtime.surfaceMesh(rawClothGeo, 'cloth_wind', () => fallbackMat);
  const m2 = runtime.surfaceMesh(rawClothGeo, 'cloth_wearable', () => fallbackMat);
  const m3 = runtime.surfaceMesh(rawWaterGeo, 'water_surface', () => fallbackMat);
  assert.equal(m1.material, fallbackMat);
  assert.equal(m2.material, fallbackMat);
  assert.equal(m3.material, fallbackMat);
  const gaps = runtime.getMaterialGaps();
  assert.equal(gaps.length, 2);
  assert.equal(gaps[0].channel, 'cloth_wind');
  assert.equal(gaps[0].count, 2);
  assert.equal(gaps[0].reason, 'raw_voxel_no_anchors');
  assert.equal(gaps[1].channel, 'water_surface');
  assert.equal(gaps[1].count, 1);

  // Mount an assembly with a pose driver, wind rotor, clock hand and instanced cloth sheet.
  const root = new THREE.Group();
  const rotor = new THREE.Group();
  rotor.name = 'vane';
  const hand = new THREE.Group();
  hand.name = 'clock_hand';
  root.add(rotor, hand);
  const poseCalls = [];
  root.userData = {
    packEntry: {
      id: 'mill_test',
      kineticParts: [
        { mode: 'wind', node: 'vane', axis: [0, 0, 1], speed: 1 },
        { mode: 'clock', node: 'clock_hand', axis: [0, 0, 1], periodHours: 12 },
      ],
      clothParts: [{ position: [0, 2, 0], size: [1, 1.5], tint: 0xaa3333 }],
    },
    bindMotion: () => ({
      update: (seconds) => poseCalls.push(seconds),
    }),
    motionProfile: { id: 'mill_test' },
  };
  const zone = makeZone(root);
  runtime.mount(zone);
  t.after(() => zone.unload());

  // Static near/mid/far LOD registration on the runtime budget.
  const lodRoot = new THREE.Group();
  const levels = [new THREE.Mesh(rawClothGeo, fallbackMat), new THREE.Mesh(rawClothGeo, fallbackMat), new THREE.Mesh(rawClothGeo, fallbackMat)];
  lodRoot.add(...levels);
  const unregisterLod = runtime.budget.register({ root: lodRoot, levels });
  t.after(unregisterLod);

  const glass = runtime.materials.get('glass_window');
  const sf1 = surfaceFrame({
    frame: makeFrame({ tick: 1, simMs: 5000, hour: 3 }),
    sample: makeSample({ weather: 'rain', shelter: 0, wind: { x: 0, z: 12 } }),
    tier: 'LOW',
    sunDirection: NIGHT_SUN,
  });
  assert.deepEqual(runtime.applySurfaceFrame(sf1), { ok: true, applied: true });
  assert.equal(runtime.budget.caps, desktopProfiles.low);
  assert.deepEqual(lockedRuntime.applySurfaceFrame(sf1), { ok: true, applied: true });
  assert.equal(lockedRuntime.budget.caps, desktopProfiles.low);

  // applySurfaceFrame on lockedRuntime does not override its explicit profile on HIGH.
  const sfHigh = surfaceFrame({
    frame: makeFrame({ tick: 1, simMs: 5000, hour: 3 }),
    sample: makeSample(),
    tier: 'HIGH',
    sunDirection: NIGHT_SUN,
  });
  lockedRuntime.applySurfaceFrame(sfHigh);
  assert.equal(lockedRuntime.budget.caps, desktopProfiles.low);

  // update() uses sf1.seconds (5), NOT legacy elapsed (999), and keeps night glow from sunDirection.
  runtime.update(new THREE.Vector3(0, 0, 10), 999, 6);
  assert.deepEqual(poseCalls, [5]);
  assert.equal(runtime.materials.base.uniforms.uTime.value, 5);
  near(glass.emissiveIntensity, 1.45);
  // Clock hand still follows the real calendar hour (6h / 12h = -pi).
  near(hand.rotation.z, -Math.PI);
  assert.equal(levels.map((l) => l.visible).join(','), 'true,false,false');

  // Repeating the exact same SurfaceFrame updates focus/LOD without double-stepping pose or kinetics.
  assert.deepEqual(runtime.applySurfaceFrame(sf1), { ok: true, applied: false });
  runtime.update(new THREE.Vector3(0, 0, 50), 999, 6);
  assert.deepEqual(poseCalls, [5]);
  assert.equal(runtime.materials.base.uniforms.uFocus.value.z, 50);
  assert.equal(levels.map((l) => l.visible).join(','), 'false,true,false');

  // Newly mounted zone during the same frame initializes on the next update.
  const lateRoot = new THREE.Group();
  const lateCalls = [];
  lateRoot.userData = {
    packEntry: { id: 'late_prop' },
    bindMotion: () => ({ update: (s) => lateCalls.push(s) }),
    motionProfile: { id: 'late_prop' },
  };
  const lateZone = makeZone(lateRoot, 'pier');
  runtime.mount(lateZone);
  t.after(() => lateZone.unload());
  runtime.update(new THREE.Vector3(0, 0, 10), 999, 6);
  assert.deepEqual(lateCalls, [5]);
  lateZone.unload();

  // Farther focus steps through LOD2 and culled LOD3 while keeping simulation stopped.
  const poseCountBeforeFar = poseCalls.length;
  runtime.update(new THREE.Vector3(0, 0, 150), 999, 6);
  assert.equal(levels.map((l) => l.visible).join(','), 'false,false,true');
  runtime.update(new THREE.Vector3(0, 0, 300), 999, 6);
  assert.equal(levels.map((l) => l.visible).join(','), 'false,false,false');
  assert.equal(poseCalls.length, poseCountBeforeFar);

  // Missing frame preserves prior sf1.
  assert.deepEqual(runtime.applySurfaceFrame(undefined), { ok: false, reason: 'missing_frame' });
  assert.equal(runtime.surfaceFrame, sf1);

  // Paused tick (tick advances, simMs stays 5000) holds uTime and rotor angle steady.
  const sfPaused = surfaceFrame({
    frame: makeFrame({ tick: 2, simMs: 5000, paused: true }),
    sample: makeSample({ weather: 'rain', shelter: 0, wind: { x: 0, z: 12 } }),
    tier: 'LOW',
    sunDirection: NIGHT_SUN,
  });
  const rotorBefore = rotor.rotation.z;
  assert.deepEqual(runtime.applySurfaceFrame(sfPaused), { ok: true, applied: true });
  runtime.update(new THREE.Vector3(0, 0, 10), 1200, 6);
  assert.equal(runtime.materials.base.uniforms.uTime.value, 5);
  assert.equal(rotor.rotation.z, rotorBefore);

  // Advancing simMs steps time and drives wind rotor from sf.wind; tier switches budget to HIGH.
  const sf3 = surfaceFrame({
    frame: makeFrame({ tick: 3, simMs: 5200 }),
    sample: makeSample({ weather: 'clear', shelter: 0, wind: { x: 0, z: 12 } }),
    tier: 'HIGH',
    sunDirection: DAY_SUN,
  });
  assert.deepEqual(runtime.applySurfaceFrame(sf3), { ok: true, applied: true });
  assert.equal(runtime.budget.caps, desktopProfiles.high);
  runtime.update(new THREE.Vector3(0, 0, 10), 1500, 12);
  assert.equal(runtime.materials.base.uniforms.uTime.value, 5.2);
  assert.notEqual(rotor.rotation.z, rotorBefore);
  assert.equal(glass.emissiveIntensity, 0);

  // Idempotent dispose clears gaps and rejects subsequent applySurfaceFrame.
  runtime.dispose();
  runtime.dispose();
  assert.equal(runtime.getMaterialGaps().length, 0);
  assert.deepEqual(runtime.applySurfaceFrame(sf3), { ok: false, reason: 'disposed' });
});

test('disposal frees owned materials once and leaves borrowed base registry intact', () => {
  const base = new MaterialChannels();
  const table = new SpecialMaterialChannels({ base });
  const mats = SPECIAL_CHANNELS.map((k) => table.get(k));
  const driver = new KineticAndWaterDriver(table);
  const root = new THREE.Group();
  const binding = driver.bind(root, { clothParts: [{ position: [0, 1, 0], size: [1, 1], tint: 0xffffff }] });
  let disposed = 0;
  for (const m of mats) m.addEventListener('dispose', () => { disposed += 1; });

  const sf = surfaceFrame({
    frame: makeFrame({ tick: 1, simMs: 1000 }),
    sample: makeSample(),
    tier: 'MEDIUM',
    sunDirection: DAY_SUN,
  });

  binding.dispose();
  driver.dispose();
  table.dispose();
  table.dispose();
  assert.equal(disposed, 6);
  assert.deepEqual(table.applySurfaceFrame(sf), { ok: false, reason: 'disposed' });
  assert.equal(base.uniforms.uTime.value, 0);
  assert.deepEqual(base.applySurfaceFrame(sf), { ok: true, applied: true });
  assert.equal(base.uniforms.uTime.value, 1);

  base.dispose();
  base.dispose();
  assert.equal(disposed, 9);
  assert.deepEqual(base.applySurfaceFrame(sf), { ok: false, reason: 'disposed' });
  assert.throws(() => base.get('opaque_voxel'));
});
