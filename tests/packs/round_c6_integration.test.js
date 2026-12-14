/**
 * @file tests/packs/round_c6_integration.test.js
 * End-to-end integration test for Track C Round C6:
 *  - Verifies all 50 lazy-loadable packs (Rounds C1-C6, 1,000 total procedural micro-voxel assets)
 *    load cleanly via PackRegistry + PackLoader and register into WorldContentRegistry with
 *    0 global ID / iconRecipe collisions and 100% 26-PolymorphicBaseClasses coverage.
 *  - Verifies 1-to-1 Monster Hunter ecology <-> monster part/track <-> monster-forged weapon/armor
 *    linkage across all 24 original monsters between `pack_c6_mh_monster_ecology_parts` (48 entries)
 *    and `pack_c6_mh_monster_forged_gear` (32 entries).
 *  - Verifies Hybrid Rendering Route C `hybridRenderHints` pre-compatibility across all 44 C6
 *    garments, cloaks, hair clusters, face accessories, and monster-forged armors.
 *  - Verifies 10-layer 4-sided MagicaVoxel facade relief density across all 45 new Round C6
 *    homeland starter village buildings (21) and guild/frontier territory facilities (24).
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ASSET_BUDGETS,
  POLYMORPHIC_BASE_CLASSES,
  validateAssetPackDescriptor,
} from '../../src/contracts/validators.js';
import { ResourceScope } from '../../src/core/ResourceScope.js';
import { WorldContentRegistry } from '../../src/registry/PolymorphicBaseClasses.js';
import { createPackRegistry } from '../../src/content/packs/PackRegistry.js';
import { createPackLoader } from '../../src/content/packs/PackLoader.js';

const EXPECTED_C6_PACK_COUNTS = Object.freeze({
  pack_c6_homeland_spawns_villages: 28,
  pack_c6_guild_and_frontier_halls: 24,
  pack_c6_route_c_cloaks_hair_expressions: 36,
  pack_c6_mh_monster_ecology_parts: 48,
  pack_c6_mh_monster_forged_gear: 32,
  pack_c6_isekai_slow_life_homestead: 36,
  pack_c6_camp_feasts_and_tavern_dishes: 32,
  pack_c6_wow_mounts_caravans_companions: 24,
  pack_c6_labyrinth_floors_and_ff_crystals: 28,
  pack_c6_random_encounters_and_copy_audit: 32,
});

function extractGeometryBuffers(rootNode) {
  const buffers = [];
  const visited = new Set();

  function walk(node) {
    if (!node || typeof node !== 'object' || visited.has(node)) return;
    visited.add(node);

    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }

    const pos =
      node.positions ||
      node.attributes?.position?.array ||
      node.geometry?.positions ||
      node.geometry?.attributes?.position?.array;
    const norm =
      node.normals ||
      node.attributes?.normal?.array ||
      node.geometry?.normals ||
      node.geometry?.attributes?.normal?.array;
    const col =
      node.colors ||
      node.attributes?.color?.array ||
      node.geometry?.colors ||
      node.geometry?.attributes?.color?.array;

    if (pos && typeof pos.length === 'number' && pos.length >= 9) {
      buffers.push({ pos, norm, col });
      return;
    }

    if (Array.isArray(node.lods) && node.lods.length > 0) {
      walk(node.lods[0]);
      return;
    }
    if (node.lod0) {
      walk(node.lod0);
      return;
    }

    for (const key of ['meshes', 'batches', 'children', 'subMeshes', 'buckets', 'drawBatches']) {
      if (Array.isArray(node[key])) {
        for (const child of node[key]) walk(child);
      }
    }
    if (node.object3D) walk(node.object3D);
    if (node.mesh) walk(node.mesh);
  }

  walk(rootNode);
  return buffers;
}

test('Round C6 full factory milestone: 50 packs / 1,000 procedural micro-voxel assets load with 0 ID collisions and 100% 26-base-class coverage', async () => {
  const rootScope = new ResourceScope('test:round_c6_full_factory');
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, resourceScope: rootScope, sessionId: 'round_c6' });
  const worldRegistry = new WorldContentRegistry();

  const allManifestEntries = registry.listAll();
  assert.ok(allManifestEntries.length >= 50, 'Manifest must register at least 50 lazy-loadable packs after Round C6');

  const c6ManifestEntries = allManifestEntries.filter((e) => e.packId.startsWith('pack_c6_'));
  assert.equal(c6ManifestEntries.length, 10, 'Round C6 must register 10 brand-new pack_c6_* packs');

  const seenEntryIds = new Set();
  const seenRecipeIds = new Set();
  const coveredBaseClasses = new Set();
  let totalEntries = 0;
  let c6Entries = 0;

  for (const manifestEntry of allManifestEntries) {
    const rec = await loader.loadPack(manifestEntry.packId);
    const val = validateAssetPackDescriptor(rec.descriptor || rec.pack);
    assert.equal(val.ok, true, `${rec.packId} failed contract validation: ${JSON.stringify(val.errors)}`);

    const regSummary = rec.registerInto(worldRegistry);
    assert.equal(regSummary.registeredCount, rec.entries.length);

    totalEntries += rec.entries.length;
    if (EXPECTED_C6_PACK_COUNTS[rec.packId] !== undefined) {
      assert.equal(
        rec.entries.length,
        EXPECTED_C6_PACK_COUNTS[rec.packId],
        `${rec.packId} entry count mismatch`
      );
      c6Entries += rec.entries.length;
    }

    for (const entry of rec.entries) {
      assert.ok(!seenEntryIds.has(entry.id), `Duplicate global asset entry ID: ${entry.id}`);
      seenEntryIds.add(entry.id);

      assert.ok(
        !seenRecipeIds.has(entry.iconRecipe.recipeId),
        `Duplicate global iconRecipe ID: ${entry.iconRecipe.recipeId}`
      );
      seenRecipeIds.add(entry.iconRecipe.recipeId);
      coveredBaseClasses.add(entry.baseClass);
    }
  }

  assert.equal(c6Entries, 320, 'Round C6 must contribute 320 new micro-voxel & encounter assets');
  assert.ok(totalEntries >= 1000, 'Cumulative asset factory must have at least 1,000 total assets');
  assert.equal(coveredBaseClasses.size, POLYMORPHIC_BASE_CLASSES.length);

  loader.dispose();
  rootScope.dispose();
  assert.equal(rootScope.getStats().activeHandles, 0);
});

test('Round C6 cross-pack Monster Hunter ecology <-> forged gear linkage & Route C hybridRenderHints verification', async () => {
  const rootScope = new ResourceScope('test:round_c6_cross_pack');
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, resourceScope: rootScope, sessionId: 'round_c6_cross' });

  const ecologyPack = await loader.loadPack('pack_c6_mh_monster_ecology_parts');
  const forgedPack = await loader.loadPack('pack_c6_mh_monster_forged_gear');
  const routeCPack = await loader.loadPack('pack_c6_route_c_cloaks_hair_expressions');

  const monsterEntries = ecologyPack.entries.filter((e) => e.category === 'creature');
  const partAndTrackEntries = ecologyPack.entries.filter((e) => e.category !== 'creature');
  assert.equal(monsterEntries.length, 24);
  assert.equal(partAndTrackEntries.length, 24);

  const monsterSlugSet = new Set(monsterEntries.map((e) => e.ecologyMeta?.monsterSlug));
  assert.equal(monsterSlugSet.size, 24, 'Must define 24 distinct canonical monsterSlugs');

  for (const pt of partAndTrackEntries) {
    assert.ok(
      monsterSlugSet.has(pt.partMeta?.monsterSlug),
      `Part/track ${pt.id} references unknown monsterSlug ${pt.partMeta?.monsterSlug}`
    );
  }

  const forgedWeaponSlugs = new Set();
  for (const gear of forgedPack.entries) {
    const slug = gear.monsterForgeMeta?.sourceMonsterSlug;
    assert.ok(monsterSlugSet.has(slug), `Forged gear ${gear.id} references unknown monsterSlug ${slug}`);
    if (gear.category === 'weapon_tool') {
      forgedWeaponSlugs.add(slug);
    }
  }
  assert.equal(forgedWeaponSlugs.size, 24, 'All 24 original monsters must have a 1-to-1 monster-forged weapon');

  // Verify Route C hybridRenderHints on all 36 wardrobe items + 8 monster-forged armors = 44 garments
  const allRouteCGarments = [
    ...routeCPack.entries,
    ...forgedPack.entries.filter((e) => e.category === 'garment'),
  ];
  assert.equal(allRouteCGarments.length, 44);

  for (const garment of allRouteCGarments) {
    assert.equal(garment.category, 'garment');
    const hints = garment.hybridRenderHints;
    assert.ok(hints && typeof hints === 'object', `${garment.id} missing hybridRenderHints`);
    assert.ok(Array.isArray(hints.softClothZones), `${garment.id} hybridRenderHints.softClothZones must be an array`);
    assert.ok(
      Array.isArray(hints.expressionBlendTags) && hints.expressionBlendTags.length >= 2,
      `${garment.id} hybridRenderHints.expressionBlendTags must list compatible expression blend tags`
    );
    assert.ok(
      typeof hints.materialFinish === 'string' && hints.materialFinish.length > 0,
      `${garment.id} hybridRenderHints.materialFinish must be non-empty`
    );
  }

  loader.dispose();
  rootScope.dispose();
  assert.equal(rootScope.getStats().activeHandles, 0);
});

test('Round C6 10-layer 4-sided MagicaVoxel facade relief gate across all 45 new starter-village & guild/territory buildings', async () => {
  const rootScope = new ResourceScope('test:round_c6_buildings_relief');
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, resourceScope: rootScope, sessionId: 'round_c6_relief' });

  const archPackIds = ['pack_c6_homeland_spawns_villages', 'pack_c6_guild_and_frontier_halls'];
  let auditedCount = 0;

  for (const packId of archPackIds) {
    const rec = await loader.loadPack(packId);
    const buildings = rec.entries.filter((e) => e.category === 'building' || e.category === 'complex');

    for (const entry of buildings) {
      const cap = ASSET_BUDGETS[entry.category];
      assert.ok(entry.budget.declaredPrimitives <= cap.maxPrimitives);
      assert.ok(entry.budget.declaredVertices <= cap.maxVertices);
      assert.ok(entry.budget.declaredDrawCalls <= cap.maxDrawCalls);
      assert.equal(entry.allowSubmergedBelowZero, true, `${entry.id} must enable submerged foundation skirt`);
      assert.ok(entry.bounds.min.y <= -2.0, `${entry.id} foundation skirt must reach <= -2.0m`);
      assert.ok(entry.buildingMeta?.doorClearWidthM >= 1.6, `${entry.id} doorway must be >= 1.6m`);

      const handle = entry.buildVisual({ scope: rec.scope, variantSeed: 19, prosperityState: 'flourishing' });
      const buffers = extractGeometryBuffers(handle);
      assert.ok(buffers.length >= 1 && buffers.length <= entry.budget.declaredDrawCalls);

      let vertexCount = 0;
      const xPlanes = new Set();
      const yPlanes = new Set();
      const zPlanes = new Set();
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
            if (Math.abs(nx) > 0.7) xPlanes.add(Math.round(px * 50));
            if (Math.abs(ny) > 0.7) yPlanes.add(Math.round(py * 50));
            if (Math.abs(nz) > 0.7) zPlanes.add(Math.round(pz * 50));
          }
          if (col) {
            const scale = col[i * 3] <= 1.001 && col[i * 3 + 1] <= 1.001 && col[i * 3 + 2] <= 1.001 ? 255 : 1;
            distinctColors.add(
              `${Math.round(col[i * 3] * scale)},${Math.round(col[i * 3 + 1] * scale)},${Math.round(col[i * 3 + 2] * scale)}`
            );
          }
        }
      }

      assert.ok(
        vertexCount >= 2800 && vertexCount <= entry.budget.declaredVertices,
        `${entry.id} vertexCount (${vertexCount}) must be in [2800, ${entry.budget.declaredVertices}]`
      );
      assert.ok(
        xPlanes.size >= 8 && zPlanes.size >= 8 && yPlanes.size >= 10,
        `${entry.id} 4-sided relief planes insufficient (X:${xPlanes.size}, Y:${yPlanes.size}, Z:${zPlanes.size})`
      );
      assert.ok(distinctColors.size >= 12, `${entry.id} palette colors (${distinctColors.size}) < 12`);

      auditedCount += 1;
      handle.dispose();
    }
  }

  assert.equal(auditedCount, 45, 'Must audit all 45 new C6 homeland & guild/frontier buildings');
  loader.dispose();
  rootScope.dispose();
  assert.equal(rootScope.getStats().activeHandles, 0);
});
