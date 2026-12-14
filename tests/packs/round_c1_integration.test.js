import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createPackRegistry,
  createPackLoader,
} from '../../src/content/packs/index.js';
import { WorldContentRegistry } from '../../src/registry/PolymorphicBaseClasses.js';
import { ResourceScope } from '../../src/core/ResourceScope.js';

const EXPECTED_C1_DOMAINS = [
  'biomes',
  'flora',
  'subterranean',
  'buildings_rural',
  'buildings_civic',
  'labyrinth_structures',
  'furnishings',
  'premises',
  'settlement_layouts',
  'weather_curtains',
];

test('Round C1 integration: PackLoader lazy-loads all 10 domain packs into WorldContentRegistry cleanly', async () => {
  const rootScope = new ResourceScope('test:round_c1_all');
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, resourceScope: rootScope, sessionId: 'round_c1' });
  const worldRegistry = new WorldContentRegistry();

  let totalEntries = 0;
  for (const domain of EXPECTED_C1_DOMAINS) {
    const records = await loader.loadByDomain(domain);
    assert.ok(records.length >= 1, `Expected at least 1 pack for domain ${domain}`);
    for (const rec of records) {
      const regSummary = rec.registerInto(worldRegistry);
      assert.equal(regSummary.registeredCount, rec.entries.length);
      totalEntries += rec.entries.length;

      const sampleHandle = rec.entries[0].buildVisual({
        scope: rec.scope,
        variantSeed: 19,
        prosperityState: 'flourishing',
      });
      assert.ok(sampleHandle && sampleHandle.assetId === rec.entries[0].id);
      sampleHandle.dispose();
    }
  }

  assert.ok(totalEntries >= 140, `Round C1 domains must register at least 140 procedural micro-voxel assets, got ${totalEntries}`);
  const counts = worldRegistry.getSummaryCounts();
  assert.ok(counts.biomes >= 28);
  assert.ok(counts.subterraneanStrataBiomes >= 12);
  assert.ok(counts.architecturalMassingArchetypes >= 16);
  assert.ok(counts.architecturalComplexes >= 5);
  assert.ok(counts.buildingArchetypes >= 9);
  assert.ok(counts.labyrinthInhabitedStructures >= 8);
  assert.ok(counts.subterraneanSparseEnclaves >= 4);
  assert.ok(counts.interiorFurnishings >= 16);
  assert.ok(counts.leasablePremisesArchetypes >= 12);
  assert.ok(counts.polities >= 9);
  assert.ok(counts.settlementPlanners >= 5);
  assert.ok(counts.volumetricWeatherProfiles >= 16);

  loader.dispose();
  rootScope.dispose();
  assert.equal(rootScope.getStats().activeHandles, 0);
});
