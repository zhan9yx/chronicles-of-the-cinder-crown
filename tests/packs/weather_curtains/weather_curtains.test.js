/**
 * @file tests/packs/weather_curtains/weather_curtains.test.js
 * Verification suite for Track C Subagent C1-10 (`pack_c1_weather_curtains_volumetric`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/weather_curtains/index.js';
import {
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  TWELVE_CANONICAL_VOLUMETRIC_WEATHER_STATES,
  VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES,
  VolumetricWeatherCurtainProfileBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/PackLoader.js';
import { PackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/weather_curtains');

const EXPECTED_SIXTEEN_IDS = Object.freeze([
  'c1_weather_spring_sakura_breeze',
  'c1_weather_summer_sunlit_pollen',
  'c1_weather_autumn_maple_gust',
  'c1_weather_monsoon_slanted_rain',
  'c1_weather_thunder_tempest_deluge',
  'c1_weather_coastal_tradewind_spray',
  'c1_weather_winter_gentle_snowfall',
  'c1_weather_frostspine_polar_blizzard',
  'c1_weather_volcanic_cinder_ashfall',
  'c1_weather_badland_dust_squall',
  'c1_weather_astral_mana_aurora_spore',
  'c1_weather_blighted_crimson_miasma',
  'c1_weather_subterranean_biolum_spore_drift',
  'c1_weather_mistfen_herbal_morning_fog',
  'c1_weather_steppe_golden_dandelion_gale',
  'c1_weather_glacier_diamond_dust_halo',
]);

const RISING_SPORE_IDS = new Set([
  'c1_weather_astral_mana_aurora_spore',
  'c1_weather_subterranean_biolum_spore_drift',
]);

test('Contract Gate: validateAssetPackDescriptor passes 100% with 16 canonical & regional weather curtains', () => {
  assert.strictEqual(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c1_weather_curtains_volumetric');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'weather_curtains');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, ['VolumetricWeatherCurtainProfileBase']);
  assert.equal(pack.polityIds.length, 9, 'Must declare full list of 9 canonical polities');

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors)}`
  );
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.entries.length, 16);
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_SIXTEEN_IDS
  );

  const seenRecipeIds = new Set();
  const seenGeometryIds = new Set();

  for (const entry of pack.entries) {
    assert.equal(entry.id.startsWith('c1_weather_'), true);
    assert.equal(entry.category, 'weather_curtain');
    assert.equal(entry.domain, 'weather_curtains');
    assert.equal(entry.baseClass, 'VolumetricWeatherCurtainProfileBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.bounds.max.y >= 12);

    // Trigger AABB collider check
    assert.equal(entry.colliders.length, 1);
    const col = entry.colliders[0];
    assert.equal(col.kind, 'aabb');
    assert.equal(col.layerMask, 2);
    assert.equal(col.isTrigger, true);
    assert.equal(col.ownerId, entry.id);
    assert.equal(col.floorId, 0);
    assert.equal(col.revision, 1);
    assert.equal(col.bounds.min.y, 0);

    // Budget cap check against ASSET_BUDGETS.weather_curtain (32 prims, 1600 verts, 2 draw calls)
    const b = entry.budget;
    assert.equal(b.category, 'weather_curtain');
    assert.equal(b.geometryMode, 'instanced_micro_voxel');
    assert.equal(b.maxPrimitives, ASSET_BUDGETS.weather_curtain.maxPrimitives);
    assert.ok(b.declaredPrimitives >= 4 && b.declaredPrimitives <= 24 && b.declaredPrimitives <= 32);
    assert.equal(b.maxVertices, ASSET_BUDGETS.weather_curtain.maxVertices);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= 1600);
    assert.equal(b.maxDrawCalls, ASSET_BUDGETS.weather_curtain.maxDrawCalls);
    assert.ok(b.declaredDrawCalls >= 1 && b.declaredDrawCalls <= 2);
    assert.deepEqual(b.sharedMaterialKeys, ['voxel_weather_particle_instanced']);
    assert.equal(b.instanced, true);
    assert.equal(b.voxelSizeMeters, 0.024);
    assert.ok(b.voxelSizeMeters <= 0.035);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, ['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);

    // IconRecipe check
    const ir = entry.iconRecipe;
    assert.equal(ir.recipeId, `icon_${entry.id}`);
    assert.equal(ir.recipeId.startsWith('icon_c1_weather_'), true);
    assert.equal(ir.assetId, entry.id);
    assert.equal(ir.track, 'atlas');
    assert.equal(ir.projection, 'orthographic');
    assert.equal(ir.geometryId, `geo_${entry.id}`);
    assert.equal(ir.bakeResolutionPx, 256);
    assert.equal(ir.outputSizePx, 96);
    assert.equal(ir.cameraFramingRatio, 0.85);
    assert.equal(ir.safePaddingRatio, 0.08);
    assert.deepEqual(ir.tintChannels, ['primary', 'secondary', 'fixed']);

    assert.equal(seenRecipeIds.has(ir.recipeId), false);
    assert.equal(seenGeometryIds.has(ir.geometryId), false);
    seenRecipeIds.add(ir.recipeId);
    seenGeometryIds.add(ir.geometryId);
  }
});

test('Source Hygiene & Import Isolation Gate: auditPackJsSource reports 0 violations across all pack JS files', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(files.length >= 1, 'Expected JS files in src/content/packs/weather_curtains');

  const allowedResolvedImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  for (const fileName of files) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `weather_curtains/${fileName}`;
    const repoRelPath = `src/content/packs/weather_curtains/${fileName}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      auditErrors,
      [],
      `Expected 0 auditPackJsSource violations in ${repoRelPath}, got: ${JSON.stringify(auditErrors)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    const allImports = [...parsedImports.staticImports, ...parsedImports.dynamicImports];
    for (const imp of allImports) {
      const isSameDir =
        typeof imp.resolved === 'string' &&
        imp.resolved.startsWith('src/content/packs/weather_curtains/');
      assert.equal(
        isSameDir || allowedResolvedImports.has(imp.resolved),
        true,
        `Disallowed import "${imp.specifier}" (resolved: "${imp.resolved}") in ${repoRelPath}`
      );
    }
  }

  // Self-hygiene check on this test file itself
  const testSelfSource = fs.readFileSync(__filename, 'utf8');
  assert.equal(validateTextHygiene(testSelfSource, 'weather_curtains.test.js').ok, true);
});

test('Registry Bridge & PackLoader Gate: registerIntoWorldContentRegistry registers all 16 profiles & covers all 12 canonical states', async () => {
  const worldRegistry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(summary.packId, 'pack_c1_weather_curtains_volumetric');
  assert.equal(summary.domain, 'weather_curtains');
  assert.equal(summary.registeredCount, 16);
  assert.equal(summary.byBaseClass.VolumetricWeatherCurtainProfileBase, 16);
  assert.equal(worldRegistry.volumetricWeatherProfiles.size, 16);

  const coveredWeatherStates = new Set();
  const coveredMorphologies = new Set();

  for (const id of EXPECTED_SIXTEEN_IDS) {
    const inst = worldRegistry.volumetricWeatherProfiles.get(id);
    assert.ok(inst instanceof VolumetricWeatherCurtainProfileBase, `Missing instance for ${id}`);
    coveredWeatherStates.add(inst.weatherStateKey);
    coveredMorphologies.add(inst.particleCurtainSpec.morphology);
  }

  for (const canonicalState of TWELVE_CANONICAL_VOLUMETRIC_WEATHER_STATES) {
    assert.equal(
      coveredWeatherStates.has(canonicalState),
      true,
      `Missing canonical volumetric weather state "${canonicalState}"`
    );
  }

  for (const canonicalMorph of Object.values(VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES)) {
    assert.equal(
      coveredMorphologies.has(canonicalMorph),
      true,
      `Missing canonical particle morphology "${canonicalMorph}"`
    );
  }

  // Verify lazy loading through PackRegistry + PackLoader
  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: pack.packId,
          domain: pack.domain,
          packVersion: pack.packVersion,
          loader: async () => ({ pack, default: pack }),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test-weather-curtains' });
  const loadedRecord = await loader.loadPack(pack.packId);
  assert.equal(loadedRecord.loaded.instances.length, 16);

  const worldRegistryViaLoader = new WorldContentRegistry();
  const summaryViaLoader = loadedRecord.registerInto(worldRegistryViaLoader);
  assert.equal(summaryViaLoader.registeredCount, 16);
  assert.equal(worldRegistryViaLoader.volumetricWeatherProfiles.size, 16);

  loader.dispose();
  assert.equal(loader.isLoaded(pack.packId), false);
});

test('Trajectory & Top-Normal Physics Gate: rising spores vy > 0 vs precipitation/petals vy < 0, and ny = 0.98 vs ny = 0.05 accumulation', () => {
  const instancesById = new Map();
  for (const entry of pack.entries) {
    const inst = entry.createInstance();
    assert.ok(inst instanceof VolumetricWeatherCurtainProfileBase);
    instancesById.set(entry.id, inst);

    for (let pIdx = 0; pIdx < 24; pIdx += 1) {
      const sample = inst.sampleParticleTrajectoryOffset(pIdx, 1.25);
      assert.equal(Number.isFinite(sample.vx), true);
      assert.equal(Number.isFinite(sample.vy), true);
      assert.equal(Number.isFinite(sample.vz), true);
      assert.ok(sample.scaleM >= 0.02);

      if (RISING_SPORE_IDS.has(entry.id)) {
        assert.ok(
          sample.vy > 0,
          `Rising spore curtain ${entry.id} must have vy > 0, received ${sample.vy}`
        );
      } else {
        assert.ok(
          sample.vy < 0,
          `Falling curtain ${entry.id} must have vy < 0, received ${sample.vy}`
        );
      }
    }
  }

  // Snow accumulation: top flat surface (ny = 0.98) vs vertical wall (ny = 0.05)
  for (const snowId of [
    'c1_weather_winter_gentle_snowfall',
    'c1_weather_frostspine_polar_blizzard',
    'c1_weather_glacier_diamond_dust_halo',
  ]) {
    const prof = instancesById.get(snowId);
    const topAcc = prof.computeSurfaceTopNormalAccumulation(0.98, 1.0);
    const wallAcc = prof.computeSurfaceTopNormalAccumulation(0.05, 1.0);
    assert.ok(topAcc.snowWeight > 0.5, `${snowId} top snowWeight should be > 0.5, got ${topAcc.snowWeight}`);
    assert.equal(wallAcc.snowWeight, 0, `${snowId} vertical wall snowWeight must be 0`);
  }

  // Ash & grit accumulation: top flat surface (ny = 0.98) vs vertical wall (ny = 0.05)
  for (const ashId of [
    'c1_weather_volcanic_cinder_ashfall',
    'c1_weather_badland_dust_squall',
    'c1_weather_blighted_crimson_miasma',
  ]) {
    const prof = instancesById.get(ashId);
    const topAcc = prof.computeSurfaceTopNormalAccumulation(0.98, 1.0);
    const wallAcc = prof.computeSurfaceTopNormalAccumulation(0.05, 1.0);
    assert.ok(topAcc.ashWeight > 0.4, `${ashId} top ashWeight should be > 0.4, got ${topAcc.ashWeight}`);
    assert.equal(wallAcc.ashWeight, 0, `${ashId} vertical wall ashWeight must be 0`);
  }

  // Rain & mist puddles: top flat surface (ny = 0.98) vs vertical wall (ny = 0.05)
  for (const rainId of [
    'c1_weather_monsoon_slanted_rain',
    'c1_weather_thunder_tempest_deluge',
    'c1_weather_coastal_tradewind_spray',
    'c1_weather_mistfen_herbal_morning_fog',
  ]) {
    const prof = instancesById.get(rainId);
    const topAcc = prof.computeSurfaceTopNormalAccumulation(0.98, 1.0);
    const wallAcc = prof.computeSurfaceTopNormalAccumulation(0.05, 1.0);
    assert.ok(
      topAcc.puddleSplashWeight > 0.25,
      `${rainId} top puddleSplashWeight should be > 0.25, got ${topAcc.puddleSplashWeight}`
    );
    assert.equal(wallAcc.puddleSplashWeight, 0, `${rainId} vertical wall puddleSplashWeight must be 0`);
    assert.ok(topAcc.wetnessWeight > wallAcc.wetnessWeight);
    assert.ok(topAcc.effectiveRoughnessMultiplier < 1.0);
  }

  // Petal & leaf litter: top flat surface (ny = 0.98) vs vertical wall (ny = 0.05)
  for (const litterId of [
    'c1_weather_spring_sakura_breeze',
    'c1_weather_autumn_maple_gust',
    'c1_weather_steppe_golden_dandelion_gale',
  ]) {
    const prof = instancesById.get(litterId);
    const topAcc = prof.computeSurfaceTopNormalAccumulation(0.98, 1.0);
    const wallAcc = prof.computeSurfaceTopNormalAccumulation(0.05, 1.0);
    assert.ok(topAcc.litterWeight > 0.45, `${litterId} top litterWeight should be > 0.45`);
    assert.equal(wallAcc.litterWeight, 0, `${litterId} vertical wall litterWeight must be 0`);
  }
});

test('Visual Prototype & Memory Lifecycle Gate: buildVisual(ctx) matches exact budgets, castShadow: false, outward normals, and zero-leak dispose()', () => {
  const scope = new ResourceScope('weather_curtains_visual_test');
  let sharedMatDisposed = false;
  const sharedMaterial = {
    isMaterial: true,
    name: 'shared_voxel_weather_particle_instanced',
    dispose() {
      sharedMatDisposed = true;
    },
  };

  for (const entry of pack.entries) {
    // 1. Build with owned materials and ResourceScope tracking
    const handle = entry.buildVisual({
      scope,
      variantSeed: 42,
      polityId: 'kingdom_morningstar',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.disposed, false);
    const root = handle.object3D;
    assert.equal(root.isObject3D, true);
    assert.equal(root.castShadow, false);
    assert.equal(root.receiveShadow, false);
    assert.deepEqual(root.position, { x: 0, y: 0, z: 0 });

    const stats = root.userData.stats;
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(stats.hasBakedAO, true);
    assert.equal(stats.primitiveCount, entry.budget.declaredPrimitives);
    assert.equal(stats.vertexCount, entry.budget.declaredVertices);
    assert.equal(stats.drawCallCount, entry.budget.declaredDrawCalls);
    assert.ok(stats.primitiveCount <= 32);
    assert.ok(stats.vertexCount <= 1600);
    assert.ok(stats.drawCallCount <= 2);

    const layerGeometries = [];
    const layerMaterials = [];

    for (const child of root.children) {
      assert.equal(child.isInstancedMesh, true);
      assert.equal(child.castShadow, false);
      assert.equal(child.receiveShadow, false);
      assert.ok(child.count >= 16);

      const geo = child.geometry;
      layerGeometries.push(geo);
      layerMaterials.push(child.material);

      // Verify outward right-handed triangle winding against vertex normals
      const pos = geo.attributes.position.array;
      const norm = geo.attributes.normal.array;
      const idx = geo.index.array;
      assert.equal(idx.length % 3, 0);
      for (let t = 0; t < idx.length; t += 3) {
        const i0 = idx[t] * 3;
        const i1 = idx[t + 1] * 3;
        const i2 = idx[t + 2] * 3;
        const ux = pos[i1] - pos[i0];
        const uy = pos[i1 + 1] - pos[i0 + 1];
        const uz = pos[i1 + 2] - pos[i0 + 2];
        const vx = pos[i2] - pos[i0];
        const vy = pos[i2 + 1] - pos[i0 + 1];
        const vz = pos[i2 + 2] - pos[i0 + 2];
        const cx = uy * vz - uz * vy;
        const cy = uz * vx - ux * vz;
        const cz = ux * vy - uy * vx;
        const dot = cx * norm[i0] + cy * norm[i0 + 1] + cz * norm[i0 + 2];
        assert.ok(dot > 0, `Inward or degenerate triangle winding on ${entry.id}`);
      }

      // Verify all sampled particle coordinates sit inside entry.bounds (with min.y >= 0)
      const pf = child.particleField;
      for (let i = 0; i < pf.sampleCount; i += 1) {
        const px = pf.positions[i * 3];
        const py = pf.positions[i * 3 + 1];
        const pz = pf.positions[i * 3 + 2];
        assert.ok(px >= entry.bounds.min.x && px <= entry.bounds.max.x);
        assert.ok(py >= entry.bounds.min.y && py <= entry.bounds.max.y && py >= 0);
        assert.ok(pz >= entry.bounds.min.z && pz <= entry.bounds.max.z);

        if (RISING_SPORE_IDS.has(entry.id)) {
          assert.ok(pf.velocities[i * 3 + 1] > 0);
        } else {
          assert.ok(pf.velocities[i * 3 + 1] < 0);
        }
      }
    }

    assert.ok(scope.getStats().activeHandles > 0);

    // Determinism check: identical variantSeed yields identical particle field positions
    const handleSameSeed = entry.buildVisual({ variantSeed: 42 });
    assert.deepEqual(
      Array.from(handleSameSeed.object3D.children[0].particleField.positions.slice(0, 12)),
      Array.from(root.children[0].particleField.positions.slice(0, 12))
    );
    handleSameSeed.dispose();

    // Dispose releases all owned handles from ResourceScope with zero leaks
    handle.dispose();
    handle.dispose(); // Idempotent double-dispose check
    assert.equal(handle.disposed, true);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(root.children.length, 0);
    for (const geo of layerGeometries) {
      assert.equal(geo.disposed, true);
    }
    for (const mat of layerMaterials) {
      assert.equal(mat.disposed, true);
    }

    // 2. Build with caller-supplied sharedMaterials: dispose() must NOT dispose shared material
    const sharedHandle = entry.buildVisual({
      scope,
      sharedMaterials: { voxel_weather_particle_instanced: sharedMaterial },
    });
    sharedHandle.dispose();
    assert.equal(sharedMatDisposed, false, 'Shared material must not be disposed by individual handle');
    assert.equal(scope.getStats().activeHandles, 0);
  }

  scope.dispose();
  assert.equal(scope.disposed, true);
});
