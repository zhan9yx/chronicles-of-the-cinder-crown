/**
 * @file tests/packs/subterranean/subterranean.test.js
 * Unit & contract verification suite for Track C Carbon Subagent C1-03 (`subterranean`):
 * `pack_c1_subterranean_six_strata` (12 subterranean biome wonders across Strata 1..6).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/subterranean/index.js';
import {
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  SubterraneanStratumBiomeBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/subterranean');

const EXPECTED_IDS = [
  'c1_sub_s1_sunlit_sinkhole_meadow',
  'c1_sub_s1_ivy_colonnade_shaft',
  'c1_sub_s2_travertine_karst_river',
  'c1_sub_s2_glowworm_curtain_grotto',
  'c1_sub_s3_sunken_golden_pasture',
  'c1_sub_s3_drowned_belfry_lake_isle',
  'c1_sub_s4_giant_biolum_canopy_forest',
  'c1_sub_s4_mycelium_spore_bridge_fen',
  'c1_sub_s5_frozen_crystal_aquifer_vault',
  'c1_sub_s5_rime_stalagmite_echo_hall',
  'c1_sub_s6_magma_abyss_basalt_crucible',
  'c1_sub_s6_obsidian_vent_arch_rift',
];

function collectJsFilesRecursive(dirPath) {
  const out = [];
  for (const item of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const abs = path.join(dirPath, item.name);
    if (item.isDirectory()) {
      out.push(...collectJsFilesRecursive(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

test('pack_c1_subterranean_six_strata passes validateAssetPackDescriptor and satisfies all metadata invariants', () => {
  assert.equal(pack, defaultPack, 'Named export `pack` and default export must reference the same frozen pack');
  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c1_subterranean_six_strata');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'subterranean');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, [
    'commonwealth_copperanvil',
    'neutral_mistfen_apothecary_coven',
    'neutral_astral_monastic_order',
    'marches_ironthorn',
  ]);
  assert.deepEqual(pack.baseClassesUsed, ['SubterraneanStratumBiomeBase']);

  assert.equal(pack.entries.length, 12);
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_IDS
  );

  for (const entry of pack.entries) {
    assert.equal(entry.category, 'biome_wonder');
    assert.equal(entry.domain, 'subterranean');
    assert.equal(entry.baseClass, 'SubterraneanStratumBiomeBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0, `bounds.min.y must be 0 for ${entry.id}`);

    assert.ok(Array.isArray(entry.colliders) && entry.colliders.length >= 3);
    for (const col of entry.colliders) {
      assert.equal(col.kind, 'aabb', `Collider ${col.id} must use aabb`);
      assert.equal(col.ownerId, entry.id);
    }

    const b = entry.budget;
    assert.equal(b.category, 'biome_wonder');
    assert.equal(b.geometryMode, 'greedy_micro_voxel');
    assert.equal(b.maxPrimitives, 240);
    assert.ok(b.declaredPrimitives >= 60 && b.declaredPrimitives <= 210);
    assert.equal(b.maxVertices, 18000);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= 18000);
    assert.equal(b.maxDrawCalls, 4);
    assert.ok(b.declaredDrawCalls >= 1 && b.declaredDrawCalls <= 3);
    assert.deepEqual(b.sharedMaterialKeys, [
      'voxel_subterranean_rock_shared',
      'voxel_subterranean_emissive_shared',
    ]);
    assert.equal(b.instanced, false);
    assert.equal(b.voxelSizeMeters, 0.034);
    assert.ok(b.voxelSizeMeters <= 0.035);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);

    const ir = entry.iconRecipe;
    assert.equal(ir.recipeId, `icon_${entry.id}`);
    assert.ok(ir.recipeId.startsWith('icon_c1_sub_'));
    assert.equal(ir.assetId, entry.id);
    assert.equal(ir.track, 'atlas');
    assert.equal(ir.projection, 'orthographic');
    assert.equal(ir.geometryId, `geo_${entry.id}`);
    assert.equal(ir.bakeResolutionPx, 256);
    assert.equal(ir.outputSizePx, 128);
    assert.equal(ir.cameraFramingRatio, 0.82);
    assert.equal(ir.safePaddingRatio, 0.08);
    assert.deepEqual(ir.tintChannels, ['primary', 'secondary', 'fixed']);
  }
});

test('all JS source files under src/content/packs/subterranean pass auditPackJsSource and strict import isolation with 0 violations', () => {
  const jsFiles = collectJsFilesRecursive(PACK_DIR);
  assert.ok(jsFiles.length >= 3, 'Expected subterranean pack JS modules');

  const allowedResolvedImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path.relative(path.join(REPO_ROOT, 'src/content/packs'), absFile).split(path.sep).join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `Source audit failed for ${repoRelPath}: ${JSON.stringify(auditErrors)}`);

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot characters`);

    const smoothCheck = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smoothCheck.ok, true, JSON.stringify(smoothCheck.errors));

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    assert.equal(parsedImports.dynamicImports.length, 0, `${repoRelPath} should have no unapproved dynamic imports`);
    for (const imp of parsedImports.staticImports) {
      assert.ok(imp.resolved, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      const isSameDomain = imp.resolved.startsWith('src/content/packs/subterranean/');
      const isWhitelistedShared = allowedResolvedImports.has(imp.resolved);
      assert.equal(
        isSameDomain || isWhitelistedShared,
        true,
        `Disallowed import "${imp.resolved}" (${imp.specifier}) in ${repoRelPath}`
      );
    }
  }
});

test('registerIntoWorldContentRegistry registers all 12 subterranean strata biomes across Strata 1..6', async () => {
  const registry = new WorldContentRegistry();
  const result = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(result.packId, 'pack_c1_subterranean_six_strata');
  assert.equal(result.domain, 'subterranean');
  assert.equal(result.registeredCount, 12);
  assert.deepEqual(result.entryIds, EXPECTED_IDS);
  assert.deepEqual(result.byBaseClass, { SubterraneanStratumBiomeBase: 12 });
  assert.equal(registry.subterraneanStrataBiomes.size, 12);

  const countByStratum = new Map();
  for (const id of EXPECTED_IDS) {
    const inst = registry.subterraneanStrataBiomes.get(id);
    assert.ok(inst instanceof SubterraneanStratumBiomeBase, `${id} must be an instance of SubterraneanStratumBiomeBase`);
    countByStratum.set(inst.stratumIndex, (countByStratum.get(inst.stratumIndex) || 0) + 1);
  }

  for (let s = 1; s <= 6; s += 1) {
    assert.equal(countByStratum.get(s), 2, `Stratum ${s} must contain exactly 2 registered biomes`);
  }

  // Verify pack.load(scope) lifecycle helper
  const loadScope = new ResourceScope('test_pack_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.packId, 'pack_c1_subterranean_six_strata');
  assert.equal(loaded.instances.length, 12);
  loadScope.dispose();
  assert.equal(loadScope.disposed, true);
});

test('Strata 1..6 sampleSubterraneanHeightAndMoisture(16, -12, "seed") is deterministic and Stratum 6 identifies hasLavaRift', () => {
  for (const entry of pack.entries) {
    const instA = entry.createInstance();
    const instB = entry.createInstance();

    const sampleA1 = instA.sampleSubterraneanHeightAndMoisture(16, -12, 'seed');
    const sampleA2 = instA.sampleSubterraneanHeightAndMoisture(16, -12, 'seed');
    const sampleB1 = instB.sampleSubterraneanHeightAndMoisture(16, -12, 'seed');

    assert.deepEqual(sampleA1, sampleA2, `Repeated sampling must be deterministic for ${entry.id}`);
    assert.deepEqual(sampleA1, sampleB1, `Fresh instances must sample identically for ${entry.id}`);
    assert.ok(Number.isFinite(sampleA1.heightY));
    assert.ok(Number.isFinite(sampleA1.ceilingY));
    assert.ok(sampleA1.headroomM >= 3.5);
    assert.ok(sampleA1.moisture >= 0.02 && sampleA1.moisture <= 1.0);
    assert.ok(sampleA1.temperature >= 0.0 && sampleA1.temperature <= 1.0);

    // Elevation delta & geological wonder painter stamper determinism
    const elev1 = instA.sampleElevationDelta(16, -12);
    const elev2 = instB.sampleElevationDelta(16, -12);
    assert.equal(elev1, elev2);

    const paintedVoxels = [];
    instA.stampGeologicalWonder(paintedVoxels, 16, -40, -12, 7);
    assert.ok(paintedVoxels.length > 40, `stampGeologicalWonder must stamp voxels for ${entry.id}`);
    assert.ok(paintedVoxels.some((v) => v.emissive === true), `${entry.id} wonder stamp must include emissive voxels`);

    if (instA.stratumIndex < 6) {
      assert.equal(instA.terrainMorphology.hasLavaRift, false, `${entry.id} must have hasLavaRift === false`);
      assert.equal(sampleA1.isLavaRift, false);
    } else {
      assert.equal(instA.stratumIndex, 6);
      assert.equal(instA.terrainMorphology.hasLavaRift, true, `${entry.id} must declare hasLavaRift === true`);
      assert.equal(instA.lightingProfile.mode, 'magma_upglow');
      assert.equal(sampleA1.waterDepthM, 0, 'Stratum 6 magma biome must have 0 water depth');

      // Scan across Z transect at X = 16 to confirm active magma fissure rift detection
      let hitLavaRift = false;
      for (let z = -24; z <= 24; z += 1) {
        const transectSample = instA.sampleSubterraneanHeightAndMoisture(16, z, 'seed');
        if (transectSample.isLavaRift && transectSample.landformTag === 'magma_fissure_rift') {
          hitLavaRift = true;
          break;
        }
      }
      assert.equal(hitLavaRift, true, `Stratum 6 biome ${entry.id} must carve an active magma_fissure_rift`);
    }
  }
});

test('buildVisual(ctx) constructs grounded greedy micro-voxel rock + emissive meshes with LOD support and zero-leak disposal', () => {
  const scope = new ResourceScope('test_subterranean_visuals');

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ scope, variantSeed: 19, lod: 0 });
    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.isDisposed(), false);

    const root = handle.object3D;
    assert.equal(root.isObject3D, true);
    assert.equal(root.isGroup, true);
    assert.equal(root.children.length, 2, `${entry.id} should emit rock + emissive greedy mesh layers`);

    const statsLod0 = handle.stats;
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(statsLod0.hasBakedAO, true);
    assert.equal(statsLod0.voxelSizeMeters, 0.034);
    assert.ok(statsLod0.vertexCount >= 420 && statsLod0.vertexCount <= 6000);
    assert.ok(statsLod0.rockVoxelCount > 0, `${entry.id} must contain rock voxels`);
    assert.ok(statsLod0.emissiveVoxelCount > 0, `${entry.id} must contain emissive voxels`);
    assert.ok(
      statsLod0.steppedPrimitives > 0 && statsLod0.steppedPrimitives <= entry.budget.declaredPrimitives,
      `${entry.id} steppedPrimitives (${statsLod0.steppedPrimitives}) must be <= declaredPrimitives (${entry.budget.declaredPrimitives})`
    );
    assert.ok(
      statsLod0.vertexCount > 0 && statsLod0.vertexCount <= entry.budget.declaredVertices,
      `${entry.id} vertexCount (${statsLod0.vertexCount}) must be <= declaredVertices (${entry.budget.declaredVertices})`
    );
    assert.ok(
      statsLod0.drawCalls >= 1 && statsLod0.drawCalls <= entry.budget.declaredDrawCalls,
      `${entry.id} drawCalls (${statsLod0.drawCalls}) must be <= declaredDrawCalls (${entry.budget.declaredDrawCalls})`
    );
    assert.equal(statsLod0.bounds.min.y, 0, `${entry.id} greedy visual mesh must sit grounded at y = 0`);

    const [rockMesh, emissiveMesh] = root.children;
    assert.equal(rockMesh.geometry.isBufferGeometry, true);
    assert.equal(emissiveMesh.geometry.isBufferGeometry, true);
    assert.ok(rockMesh.geometry.attributes.position.array instanceof Float32Array);
    assert.ok(emissiveMesh.geometry.attributes.color.array instanceof Float32Array);

    // Switch LOD 0 -> LOD 1 -> LOD 2 and verify vertex reduction + grounded y = 0 + old geometry disposal
    const prevRockGeo = rockMesh.geometry;
    const statsLod1 = handle.setLod(1);
    assert.equal(prevRockGeo.disposed, true, 'Switching LOD must dispose previous LOD BufferGeometry');
    assert.equal(handle.lodLevel, 1);
    assert.ok(
      statsLod1.vertexCount < statsLod0.vertexCount,
      `LOD 1 vertexCount (${statsLod1.vertexCount}) must be smaller than LOD 0 (${statsLod0.vertexCount}) for ${entry.id}`
    );
    assert.equal(statsLod1.bounds.min.y, 0);

    const statsLod2 = handle.setLod('low');
    assert.equal(handle.lodLevel, 2);
    assert.ok(statsLod2.vertexCount <= statsLod1.vertexCount && statsLod2.vertexCount > 0);
    assert.equal(statsLod2.bounds.min.y, 0);

    // Dispose visual handle and verify zero leaked resources in scope
    const lastGeos = root.children.map((m) => m.geometry);
    handle.dispose();
    handle.dispose(); // Idempotent double-dispose check
    assert.equal(handle.isDisposed(), true);
    assert.equal(root.disposed, true);
    assert.equal(root.children.length, 0);
    for (const g of lastGeos) {
      assert.equal(g.disposed, true);
    }
    assert.equal(
      scope.getStats().activeHandles,
      0,
      `Disposing ${entry.id} handle must leave 0 active handles in ResourceScope`
    );
  }

  // Also verify external sharedMaterials are respected and NOT disposed when handle.dispose() runs
  let externalRockDisposed = false;
  let externalEmissiveDisposed = false;
  const externalSharedMaterials = {
    voxel_subterranean_rock_shared: {
      isMaterial: true,
      dispose() {
        externalRockDisposed = true;
      },
    },
    voxel_subterranean_emissive_shared: {
      isMaterial: true,
      dispose() {
        externalEmissiveDisposed = true;
      },
    },
  };
  const standaloneHandle = pack.entries[10].buildVisual({
    sharedMaterials: externalSharedMaterials,
    variantSeed: 3,
  });
  assert.equal(standaloneHandle.object3D.children[0].material, externalSharedMaterials.voxel_subterranean_rock_shared);
  standaloneHandle.dispose();
  assert.equal(externalRockDisposed, false);
  assert.equal(externalEmissiveDisposed, false);

  scope.dispose();
  assert.equal(scope.getStats().errorsCount, 0);
});
