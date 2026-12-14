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

const EXPECTED_C4_CULTURE_PACK_IDS = [
  'pack_c4_culture_morningstar_harvest_tourney',
  'pack_c4_culture_copperanvil_deepforge_railworks',
  'pack_c4_culture_emerald_bough_starlight_sanctum',
  'pack_c4_culture_ironthorn_frostpass_garrison',
  'pack_c4_culture_steppe_naadam_caravan_bazaar',
  'pack_c4_culture_greyharbor_shipyard_admiralty',
  'pack_c4_culture_astral_order_scriptorium_sanctuary',
  'pack_c4_culture_mistfen_spore_alchemists_market',
  'pack_c4_culture_clockwork_grand_orrery_foundry',
  'pack_c4_culture_pelagic_coral_sanctuary_regatta',
];

test('Round C1 + C2 + C3 + C4 factory integration: 40 packs lazy-load across all 9 polities with >=2 cultural packs per polity, 0 collisions, and 0 leaks', async () => {
  const rootScope = new ResourceScope('test:round_c4_full_factory');
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, resourceScope: rootScope, sessionId: 'round_c4' });
  const worldRegistry = new WorldContentRegistry();

  const allManifestEntries = registry.listAll();
  assert.ok(allManifestEntries.length >= 40, 'Manifest must register at least 40 packs after Round C4');
  assert.equal(registry.listDomains().length, 21, 'All 21 ASSET_PACK_DOMAINS must be active in PackRegistry');

  const allCultureEntries = registry.listByDomain('cultures');
  assert.ok(allCultureEntries.length >= 20, 'Domain "cultures" must contain at least 20 cultural packs across C3 + C4');

  const c4ManifestEntries = allCultureEntries.filter((entry) => entry.packId.startsWith('pack_c4_'));
  assert.equal(c4ManifestEntries.length, 10, 'Round C4 must register exactly 10 tier-2 cultural packs');

  for (const expectedPackId of EXPECTED_C4_CULTURE_PACK_IDS) {
    assert.ok(c4ManifestEntries.some((e) => e.packId === expectedPackId), `Missing expected Round C4 cultural pack: ${expectedPackId}`);
  }

  for (const polityId of CANONICAL_POLITY_IDS) {
    const dedicatedPacks = allCultureEntries.filter((entry) => entry.polityIds.includes(polityId));
    assert.ok(
      dedicatedPacks.length >= 2,
      `Canonical polity ${polityId} must have at least 2 dedicated cultural packs across C3 + C4, found ${dedicatedPacks.length}`
    );
  }

  const targetEntries = allManifestEntries.filter(
    (e) => !e.packId.startsWith('pack_c6_') && (e.domain !== 'cultures' || e.packId.startsWith('pack_c3_') || e.packId.startsWith('pack_c4_'))
  );
  assert.equal(targetEntries.length, 40);

  const seenEntryIds = new Set();
  const seenRecipeIds = new Set();
  const coveredBaseClasses = new Set();
  let totalEntries = 0;
  let c4CultureEntries = 0;

  for (const manifestEntry of targetEntries) {
    const rec = await loader.loadPack(manifestEntry.packId);
    const regSummary = rec.registerInto(worldRegistry);
    assert.equal(regSummary.registeredCount, rec.entries.length);

    totalEntries += rec.entries.length;
    if (manifestEntry.packId.startsWith('pack_c4_')) {
      assert.equal(rec.entries.length, 12, `Round C4 cultural pack ${rec.packId} must export 12 themed entries`);
      c4CultureEntries += rec.entries.length;

      const handle = rec.entries[0].buildVisual({
        scope: rec.scope,
        variantSeed: 41,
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

  assert.equal(c4CultureEntries, 120, 'Round C4 must contribute 120 tier-2 cultural micro-voxel assets (10 packs x 12 assets)');
  assert.ok(totalEntries >= 558, `Rounds C1..C4 packs must total at least 558 distinct micro-voxel assets, got ${totalEntries}`);
  assert.equal(coveredBaseClasses.size, POLYMORPHIC_BASE_CLASSES.length);

  loader.dispose();
  rootScope.dispose();
  assert.equal(rootScope.getStats().activeHandles, 0);
});
