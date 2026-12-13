import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createPackRegistry,
  createPackLoader,
} from '../../src/content/packs/index.js';
import { POLYMORPHIC_BASE_CLASSES } from '../../src/contracts/validators.js';
import { WorldContentRegistry } from '../../src/registry/PolymorphicBaseClasses.js';
import { ResourceScope } from '../../src/core/ResourceScope.js';

const CANONICAL_POLITY_IDS = [
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
];

const EXPECTED_C3_CULTURE_PACK_IDS = [
  'pack_c3_culture_kingdom_morningstar',
  'pack_c3_culture_commonwealth_copperanvil',
  'pack_c3_culture_concord_emerald_bough',
  'pack_c3_culture_marches_ironthorn',
  'pack_c3_culture_steppe_nomad_khanate',
  'pack_c3_culture_greyharbor_south',
  'pack_c3_culture_astral_monastic_order',
  'pack_c3_culture_mistfen_apothecary_coven',
  'pack_c3_culture_clockwork_relic_expedition',
  'pack_c3_culture_pelagic_eight_isles',
];

test('Round C1 + C2 + C3 full factory integration: 30 packs (438 entries) lazy-load across all 9 canonical polities with 0 collisions and 0 leaks', async () => {
  const rootScope = new ResourceScope('test:round_c3_full_factory');
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, resourceScope: rootScope, sessionId: 'round_c3' });
  const worldRegistry = new WorldContentRegistry();

  const allManifestEntries = registry.listAll();
  assert.equal(allManifestEntries.length, 30, 'Manifest must register exactly 30 packs across Rounds C1, C2, and C3');
  assert.equal(registry.listDomains().length, 21, 'All 21 ASSET_PACK_DOMAINS must be active in PackRegistry');

  const cultureManifestEntries = registry.listByDomain('cultures');
  assert.equal(cultureManifestEntries.length, 10, 'PackRegistry domain "cultures" must contain 10 cultural packs');

  for (const polityId of CANONICAL_POLITY_IDS) {
    const hasDedicatedCulturePack = cultureManifestEntries.some((entry) => entry.polityIds.includes(polityId));
    assert.ok(hasDedicatedCulturePack, `Canonical polity ${polityId} must have at least one dedicated Round C3 cultural pack`);
  }

  const cultureRecords = await loader.loadByDomain('cultures');
  assert.equal(cultureRecords.length, 10, 'PackLoader.loadByDomain("cultures") must load all 10 Round C3 cultural expansion packs');

  const loadedCultureIds = cultureRecords.map((rec) => rec.packId);
  for (const expectedPackId of EXPECTED_C3_CULTURE_PACK_IDS) {
    assert.ok(loadedCultureIds.includes(expectedPackId), `Missing expected Round C3 cultural pack: ${expectedPackId}`);
  }

  const seenEntryIds = new Set();
  const seenRecipeIds = new Set();
  const coveredBaseClasses = new Set();
  let totalEntries = 0;
  let cultureEntries = 0;

  for (const manifestEntry of allManifestEntries) {
    const rec = await loader.loadPack(manifestEntry.packId);
    const regSummary = rec.registerInto(worldRegistry);
    assert.equal(regSummary.registeredCount, rec.entries.length);

    totalEntries += rec.entries.length;
    if (manifestEntry.domain === 'cultures') {
      assert.equal(rec.entries.length, 12, `Cultural pack ${rec.packId} must export 12 themed entries`);
      cultureEntries += rec.entries.length;

      const handle = rec.entries[0].buildVisual({
        scope: rec.scope,
        variantSeed: 37,
      });
      assert.ok(handle && handle.assetId === rec.entries[0].id);
      handle.dispose();
    }

    for (const entry of rec.entries) {
      assert.ok(!seenEntryIds.has(entry.id), `Duplicate global asset entry ID: ${entry.id}`);
      seenEntryIds.add(entry.id);

      assert.ok(!seenRecipeIds.has(entry.iconRecipe.recipeId), `Duplicate global iconRecipe ID: ${entry.iconRecipe.recipeId}`);
      seenRecipeIds.add(entry.iconRecipe.recipeId);

      coveredBaseClasses.add(entry.baseClass);
    }
  }

  assert.equal(cultureEntries, 120, 'Round C3 must contribute 120 cultural micro-voxel assets (10 packs x 12 assets)');
  assert.equal(totalEntries, 438, 'Rounds C1 (140) + C2 (178) + C3 (120) must total 438 distinct micro-voxel assets');
  assert.equal(coveredBaseClasses.size, POLYMORPHIC_BASE_CLASSES.length);

  loader.dispose();
  rootScope.dispose();
  assert.equal(rootScope.getStats().activeHandles, 0);
});
