/**
 * @file tests/packs/round_c7_integration.test.js
 * End-to-end integration & milestone verification for Wave 7 / Track C / Round C7:
 *  - Verifies all 60 lazy-loadable packs (Rounds C1-C7, 1,333 total procedural micro-voxel
 *    & world-pool assets) load cleanly via PackRegistry + PackLoader into WorldContentRegistry
 *    with 0 global ID / iconRecipe collisions and 100% 26-PolymorphicBaseClasses coverage.
 *  - Verifies all 333 Round C7 entries carry canonical `i18nKey` and `i18nLoreKey`, 2-6 char
 *    pure Chinese short names, and 25-60 char grounded lore.
 *  - Verifies W7-A Route C cross-pack contracts:
 *      1) 17-race x 8-emotion `FacialExpressionLayer3D` parameter pack + alias resolver
 *      2) 32 detachable soft-cloth attachments (`route_c_v2` physics parameters)
 *      3) 100% rigid/soft zone index coverage across all historical C1-C6 garments + 20 new workwear outfits
 *      4) 24 continuous water Flow Map, multi-tier cascade, and seasonal height-fog / GPU particle recipes
 *  - Verifies 54 new 10-layer 4-sided MagicaVoxel relief buildings (`homeland_micro_villages_b` [24]
 *    + `territory_town_building_kits` [30]), 24 3-stage seasonal crops/orchards + 24 aquatic fish,
 *    32 single-DrawCall tavern dishes/brews, 16 apex monster x breakable part x forged gear triads,
 *    and 24 Deepwell (floors 1..100) strata/camps + 24 person-first 3-path living-NPC encounters.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  POLYMORPHIC_BASE_CLASSES,
  validateAssetPackDescriptor,
} from '../../src/contracts/validators.js';
import { ResourceScope } from '../../src/core/ResourceScope.js';
import { WorldContentRegistry } from '../../src/registry/PolymorphicBaseClasses.js';
import { createPackRegistry } from '../../src/content/packs/PackRegistry.js';
import { createPackLoader } from '../../src/content/packs/PackLoader.js';
import { resolveRaceFacialExpression } from '../../src/avatar/raceFacialExpressionData.js';
import {
  LEGACY_WARDROBE_ZONE_INDEX,
  resolveGarmentRigidSoftZones,
} from '../../src/content/packs/wardrobe/legacy_wardrobe_zone_meta/index.js';
import { resolveDeepwellStrataForFloor } from '../../src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/index.js';

const EXPECTED_C7_PACK_COUNTS = Object.freeze({
  pack_c7_route_c_soft_cloth_parts: 32,
  pack_c7_legacy_wardrobe_zone_meta: 24,
  pack_c7_water_cascade_weather_recipes: 24,
  pack_c7_homeland_micro_villages_b: 24,
  pack_c7_territory_town_building_kits: 30,
  pack_c7_seasonal_crops_orchards_fish: 54,
  pack_c7_tavern_feasts_brewing_crafts: 32,
  pack_c7_mh_apex_monsters_and_gear: 48,
  pack_c7_deepwell_biomes_and_living_npcs: 48,
});

test('Round C7 full factory milestone: 60 packs / 1,333 assets load with 0 ID collisions, stable C7 i18nKey, and 100% 26-base-class coverage', async () => {
  const rootScope = new ResourceScope('test:round_c7_full_factory');
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, resourceScope: rootScope, sessionId: 'round_c7' });
  const worldRegistry = new WorldContentRegistry();

  const allManifestEntries = registry.listAll();
  assert.ok(allManifestEntries.length >= 60, 'Manifest must register at least 60 lazy-loadable packs after Round C7');

  const c7ManifestEntries = allManifestEntries.filter((e) => e.packId.startsWith('pack_c7_'));
  assert.equal(c7ManifestEntries.length, 9, 'Round C7 must register 9 active pack_c7_* catalog packs (face-mask bust pack retired)');

  const seenEntryIds = new Set();
  const seenRecipeIds = new Set();
  const seenC7I18nKeys = new Set();
  const coveredBaseClasses = new Set();
  const historicalC1ToC6GarmentIds = [];

  let totalEntries = 0;
  let c7Entries = 0;

  for (const manifestEntry of allManifestEntries) {
    const rec = await loader.loadPack(manifestEntry.packId);
    const val = validateAssetPackDescriptor(rec.descriptor || rec.pack);
    assert.equal(val.ok, true, `${rec.packId} failed contract validation: ${JSON.stringify(val.errors)}`);

    const regSummary = rec.registerInto(worldRegistry);
    assert.equal(regSummary.registeredCount, rec.entries.length);

    totalEntries += rec.entries.length;
    const isC7 = EXPECTED_C7_PACK_COUNTS[rec.packId] !== undefined;
    if (isC7) {
      assert.equal(
        rec.entries.length,
        EXPECTED_C7_PACK_COUNTS[rec.packId],
        `${rec.packId} entry count mismatch`
      );
      c7Entries += rec.entries.length;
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

      if (/^pack_c[1-6]_/.test(rec.packId) && entry.category === 'garment') {
        historicalC1ToC6GarmentIds.push(entry.id);
      }

      if (isC7) {
        assert.equal(entry.i18nKey, `pack.c7.${entry.domain}.${entry.id}.name`);
        assert.equal(entry.i18nLoreKey, `pack.c7.${entry.domain}.${entry.id}.lore`);
        assert.ok(!seenC7I18nKeys.has(entry.i18nKey), `Duplicate C7 i18nKey: ${entry.i18nKey}`);
        seenC7I18nKeys.add(entry.i18nKey);

        assert.ok(
          /^[\u4e00-\u9fa5]{2,6}$/.test(entry.name),
          `${entry.id} name "${entry.name}" must be 2-6 pure Chinese chars`
        );
        assert.ok(
          entry.lore.length >= 25 && entry.lore.length <= 60,
          `${entry.id} lore length (${entry.lore.length}) must be within [25, 60]`
        );
      }
    }
  }

  assert.equal(c7Entries, 316, 'Round C7 must contribute 316 active micro-voxel & world-pool assets (17 disembodied face-mask busts retired)');
  assert.ok(totalEntries >= 1333, 'Cumulative asset factory must have at least 1,333 total assets');
  assert.equal(coveredBaseClasses.size, POLYMORPHIC_BASE_CLASSES.length);

  // Verify 100% of historical C1-C6 garments (119 items) are indexed in LEGACY_WARDROBE_ZONE_INDEX
  assert.equal(historicalC1ToC6GarmentIds.length, 119);
  for (const gid of historicalC1ToC6GarmentIds) {
    const zoneRec = resolveGarmentRigidSoftZones(gid);
    assert.ok(zoneRec, `Historical garment ${gid} missing from LEGACY_WARDROBE_ZONE_INDEX`);
    assert.ok(Array.isArray(zoneRec.rigidMicroVoxelZones));
    assert.ok(Array.isArray(zoneRec.routeCSoftClothZones));
  }
  assert.ok(Object.keys(LEGACY_WARDROBE_ZONE_INDEX).length >= 279);

  loader.dispose();
  rootScope.dispose();
  assert.equal(rootScope.getStats().activeHandles, 0);
});

test('Round C7 W7-A Route C expression resolver & Deepwell 1..100 floor strata coverage verification', () => {
  const lexiconRaces = [
    'human', 'elf', 'drow', 'dwarf', 'duergar', 'halfling', 'half_orc', 'half_elf',
    'gnome', 'saltcave_gnome', 'tiefling', 'dragonborn', 'clifferry_folk', 'lampborn',
    'ridgeborn', 'catfolk', 'woodland_giant',
  ];
  const requiredEmotions = ['calm', 'joy', 'anger', 'surprise', 'focus', 'fatigue', 'talk', 'hurt'];

  for (const rKey of lexiconRaces) {
    const prof = resolveRaceFacialExpression(rKey);
    assert.ok(prof, `Missing facial expression profile for race "${rKey}"`);
    for (const emo of requiredEmotions) {
      assert.ok(prof.emotions?.[emo], `Race "${rKey}" missing emotion "${emo}"`);
    }
  }

  // Legacy aliases resolve cleanly
  assert.equal(resolveRaceFacialExpression('aasimar')?.raceKey, 'lampborn');
  assert.equal(resolveRaceFacialExpression('tabaxi')?.raceKey, 'catfolk');

  // Deepwell floors 1..100 every floor maps to at least one heterogeneous stratum
  for (let floor = 1; floor <= 100; floor += 1) {
    const strataRes = resolveDeepwellStrataForFloor(floor);
    assert.ok(Array.isArray(strataRes.biomes) && strataRes.biomes.length >= 1, `Deepwell floor ${floor} has no stratum coverage`);
  }
});
