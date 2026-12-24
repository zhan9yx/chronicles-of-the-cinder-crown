import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createPackRegistry,
  createPackLoader,
} from '../../src/content/packs/index.js';
import {
  ASSET_BUDGETS,
  POLYMORPHIC_BASE_CLASSES,
} from '../../src/contracts/validators.js';
import { WorldContentRegistry } from '../../src/registry/PolymorphicBaseClasses.js';
import { ResourceScope } from '../../src/core/ResourceScope.js';

const EXPECTED_C5_PACK_COUNTS = {
  pack_c1_biomes_surface_wonders: 20,
  pack_c1_flora_instanced_botany: 28,
  pack_c1_buildings_rural_massing: 20,
  pack_c1_buildings_civic_landmarks: 20,
  pack_c1_furnishings_interior_fixtures: 34,
  pack_c1_premises_leasable_blueprints: 18,
  pack_c2_fauna_natural_wildlife: 24,
  pack_c2_pets_companions: 20,
  pack_c2_wardrobe_fashion_dyes: 35,
  pack_c2_weapons_tools_instruments: 30,
  pack_c2_culinary_tableware_feasts: 26,
  pack_c2_relics_artifacts_curios: 21,
  pack_c2_quests_factions_contracts: 25,
};

const REWORKED_ARCHITECTURAL_PACK_IDS = [
  'pack_c1_buildings_rural_massing',
  'pack_c1_premises_leasable_blueprints',
  'pack_c1_buildings_civic_landmarks',
  'pack_c3_culture_steppe_nomad_khanate',
  'pack_c3_culture_pelagic_eight_isles',
  'pack_c3_culture_commonwealth_copperanvil',
  'pack_c3_culture_kingdom_morningstar',
  'pack_c3_culture_mistfen_apothecary_coven',
];

function extractLod0GeometryBuffers(rootNode) {
  const buffers = [];
  const seen = new Set();

  function pushBuf(posRaw, normRaw, colRaw) {
    const pos = posRaw?.array || posRaw;
    const norm = normRaw?.array || normRaw;
    const col = colRaw?.array || colRaw;
    if (!pos || !(pos.length >= 9) || seen.has(pos)) return;
    seen.add(pos);
    buffers.push({ pos, norm, col });
  }

  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (node.geometry?.attributes?.position) {
      pushBuf(
        node.geometry.attributes.position,
        node.geometry.attributes.normal,
        node.geometry.attributes.color
      );
    } else if (node.geometry?.positions) {
      pushBuf(node.geometry.positions, node.geometry.normals, node.geometry.colors);
    } else if (node.attributes?.position) {
      pushBuf(node.attributes.position, node.attributes.normal, node.attributes.color);
    } else if (node.positions && (node.normals || node.colors)) {
      pushBuf(node.positions, node.normals, node.colors);
    }

    if (Array.isArray(node.children) && node.children.length > 0) {
      for (const child of node.children) walk(child);
      return;
    }
    if (Array.isArray(node.subMeshes) && node.subMeshes.length > 0) {
      for (const sm of node.subMeshes) walk(sm);
      return;
    }
    if (node.mesh) {
      walk(node.mesh);
      return;
    }
    if (node.lod0) {
      walk(node.lod0);
      return;
    }
    if (node.geometryData) {
      walk(node.geometryData);
      return;
    }
    if (Array.isArray(node.lodLevels) && node.lodLevels[0]) {
      walk(node.lodLevels[0]);
      return;
    }
    if (Array.isArray(node.buckets)) {
      for (const b of node.buckets) walk(b);
    }
  }

  walk(rootNode);
  return buffers;
}

test('Round C5 full factory integration: 40 packs / 680 procedural micro-voxel assets load with 0 ID collisions and 100% 26-base-class coverage', async () => {
  const rootScope = new ResourceScope('test:round_c5_full_factory');
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, resourceScope: rootScope, sessionId: 'round_c5' });
  const worldRegistry = new WorldContentRegistry();

  const allManifestEntries = registry.listAll();
  assert.ok(allManifestEntries.length >= 40, 'Manifest must register at least 40 packs');

  const seenEntryIds = new Set();
  const seenRecipeIds = new Set();
  const coveredBaseClasses = new Set();
  let totalEntries = 0;
  let c5NewEntryCount = 0;

  for (const manifestEntry of allManifestEntries) {
    const rec = await loader.loadPack(manifestEntry.packId);
    const regSummary = rec.registerInto(worldRegistry);
    assert.equal(regSummary.registeredCount, rec.entries.length);
    totalEntries += rec.entries.length;

    if (EXPECTED_C5_PACK_COUNTS[rec.packId] !== undefined) {
      assert.equal(
        rec.entries.length,
        EXPECTED_C5_PACK_COUNTS[rec.packId],
        `Pack ${rec.packId} must reach ${EXPECTED_C5_PACK_COUNTS[rec.packId]} entries after Round C5`
      );
    }

    for (const entry of rec.entries) {
      assert.ok(!seenEntryIds.has(entry.id), `Duplicate global asset entry ID: ${entry.id}`);
      seenEntryIds.add(entry.id);

      assert.ok(!seenRecipeIds.has(entry.iconRecipe.recipeId), `Duplicate global iconRecipe ID: ${entry.iconRecipe.recipeId}`);
      seenRecipeIds.add(entry.iconRecipe.recipeId);

      coveredBaseClasses.add(entry.baseClass);
      if (entry.id.startsWith('c5_')) {
        c5NewEntryCount += 1;
      }
    }
  }

  assert.equal(c5NewEntryCount, 120, 'C5 contributes 120 active entries after retiring the duplicate hedgehog and fox');
  assert.ok(totalEntries >= 680, `Expected at least 680 total procedural micro-voxel assets after Round C5, got ${totalEntries}`);
  assert.equal(coveredBaseClasses.size, POLYMORPHIC_BASE_CLASSES.length);

  loader.dispose();
  rootScope.dispose();
  assert.equal(rootScope.getStats().activeHandles, 0);
});

test('Round C5 10-Layer MagicaVoxel Facade Relief Density Gate: all 69 reworked & new buildings/landmarks eliminate flat blank walls and satisfy budgets', async () => {
  const rootScope = new ResourceScope('test:round_c5_facade_relief');
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, resourceScope: rootScope, sessionId: 'round_c5_relief' });

  let auditedBuildingCount = 0;

  for (const packId of REWORKED_ARCHITECTURAL_PACK_IDS) {
    const rec = await loader.loadPack(packId);
    const architecturalEntries = rec.entries.filter(
      (e) => e.category === 'building' || e.category === 'complex' || e.id === 'c3_pi_island_sunken_navigator_monolith_atoll'
    );
    assert.ok(architecturalEntries.length >= 2, `Expected architectural entries in ${packId}`);

    for (const entry of architecturalEntries) {
      const catBudget = ASSET_BUDGETS[entry.category];
      assert.ok(entry.budget.declaredPrimitives <= catBudget.maxPrimitives);
      assert.ok(entry.budget.declaredVertices <= catBudget.maxVertices);
      assert.ok(entry.budget.declaredDrawCalls <= catBudget.maxDrawCalls);
      assert.equal(entry.allowSubmergedBelowZero, true, `${entry.id} must enable submerged anti-floating foundation`);
      assert.ok(entry.bounds.min.y <= -2.0, `${entry.id} foundation skirt must reach <= -2.0m`);

      if (entry.category === 'building' || entry.category === 'complex') {
        assert.ok(
          entry.buildingMeta && entry.buildingMeta.doorClearWidthM >= 1.6,
          `${entry.id} must guarantee unobstructed doorClearWidthM >= 1.6m, got ${entry.buildingMeta?.doorClearWidthM}`
        );
      }

      const handle = entry.buildVisual({
        scope: rec.scope,
        variantSeed: 29,
        prosperityState: 'flourishing',
      });
      const buffers = extractLod0GeometryBuffers(handle.object3D || handle);
      assert.ok(buffers.length >= 1, `${entry.id} must materialize non-empty LOD0 greedy micro-voxel buffers`);
      assert.ok(
        buffers.length <= entry.budget.declaredDrawCalls,
        `${entry.id} draw-call batch count (${buffers.length}) exceeds declaredDrawCalls (${entry.budget.declaredDrawCalls})`
      );

      let vertexCount = 0;
      const xDepthPlanes = new Set();
      const zDepthPlanes = new Set();
      const yElevationPlanes = new Set();
      const distinctColors = new Set();

      for (const { pos, norm, col } of buffers) {
        const vCount = pos.length / 3;
        vertexCount += vCount;
        for (let i = 0; i < vCount; i += 1) {
          const px = pos[i * 3];
          const py = pos[i * 3 + 1];
          const pz = pos[i * 3 + 2];
          if (norm) {
            const nx = norm[i * 3];
            const ny = norm[i * 3 + 1];
            const nz = norm[i * 3 + 2];
            if (Math.abs(nx) > 0.7) xDepthPlanes.add(Math.round(px * 50));
            if (Math.abs(ny) > 0.7) yElevationPlanes.add(Math.round(py * 50));
            if (Math.abs(nz) > 0.7) zDepthPlanes.add(Math.round(pz * 50));
          }
          if (col) {
            const cScale = col[i * 3] <= 1.001 && col[i * 3 + 1] <= 1.001 && col[i * 3 + 2] <= 1.001 ? 255 : 1;
            const r = Math.round(col[i * 3] * cScale);
            const g = Math.round(col[i * 3 + 1] * cScale);
            const b = Math.round(col[i * 3 + 2] * cScale);
            distinctColors.add(`${r},${g},${b}`);
          }
        }
      }

      assert.ok(
        vertexCount >= 2800 && vertexCount <= entry.budget.declaredVertices,
        `${entry.id} greedy vertex count (${vertexCount}) must demonstrate rich 10-layer relief (>= 2800) within declaredVertices (${entry.budget.declaredVertices})`
      );
      assert.ok(
        xDepthPlanes.size >= 8 && zDepthPlanes.size >= 8 && yElevationPlanes.size >= 10,
        `${entry.id} must exhibit multi-depth X/Y/Z facade relief planes (got X:${xDepthPlanes.size}, Y:${yElevationPlanes.size}, Z:${zDepthPlanes.size})`
      );
      assert.ok(
        distinctColors.size >= 12,
        `${entry.id} must exhibit >= 12 architectural material/shingle/trim/lantern palette colors, got ${distinctColors.size}`
      );

      auditedBuildingCount += 1;
      handle.dispose();
    }
  }

  assert.equal(auditedBuildingCount, 69, 'Must audit all 69 reworked & newly added rural, premises, civic, and C3 cultural buildings/landmarks');

  loader.dispose();
  rootScope.dispose();
  assert.equal(rootScope.getStats().activeHandles, 0);
});
