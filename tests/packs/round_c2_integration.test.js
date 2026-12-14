import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createPackRegistry,
  createPackLoader,
} from '../../src/content/packs/index.js';
import { POLYMORPHIC_BASE_CLASSES } from '../../src/contracts/validators.js';
import { WorldContentRegistry } from '../../src/registry/PolymorphicBaseClasses.js';
import { ResourceScope } from '../../src/core/ResourceScope.js';

const EXPECTED_C2_DOMAINS = [
  'races_classes',
  'monsters',
  'fauna',
  'pets',
  'wardrobe',
  'weapons_tools',
  'culinary_tableware',
  'relics_artifacts',
  'maritime',
  'quests_factions',
];

test('Round C1 + C2 full 26-base-class coverage: PackLoader lazy-loads all 20 domain packs with 0 ID collisions', async () => {
  const rootScope = new ResourceScope('test:round_c2_all');
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, resourceScope: rootScope, sessionId: 'round_c2' });
  const worldRegistry = new WorldContentRegistry();

  const allManifestEntries = registry.listAll();
  assert.ok(allManifestEntries.length >= 20, 'Manifest must register at least 20 packs after Round C2');

  const coveredBaseClasses = new Set();
  let c1PlusC2Entries = 0;

  for (const manifestEntry of allManifestEntries) {
    if (manifestEntry.domain === 'cultures') continue;
    const rec = await loader.loadPack(manifestEntry.packId);
    const regSummary = rec.registerInto(worldRegistry);
    assert.equal(regSummary.registeredCount, rec.entries.length);
    c1PlusC2Entries += rec.entries.length;
    for (const entry of rec.entries) {
      coveredBaseClasses.add(entry.baseClass);
    }
  }

  for (const domain of EXPECTED_C2_DOMAINS) {
    const domainRecords = await loader.loadByDomain(domain);
    assert.ok(domainRecords.length >= 1, `Expected >= 1 pack in domain ${domain}`);
    const sampleHandle = domainRecords[0].entries[0].buildVisual({
      scope: domainRecords[0].scope,
      variantSeed: 23,
    });
    assert.ok(sampleHandle && sampleHandle.assetId === domainRecords[0].entries[0].id);
    sampleHandle.dispose();
  }

  assert.ok(c1PlusC2Entries >= 318, `Round C1 + Round C2 domains must total at least 318 distinct assets, got ${c1PlusC2Entries}`);
  assert.equal(
    coveredBaseClasses.size,
    POLYMORPHIC_BASE_CLASSES.length,
    `Expected 100% coverage of all 26 PolymorphicBaseClasses, got ${coveredBaseClasses.size}`
  );
  for (const cls of POLYMORPHIC_BASE_CLASSES) {
    assert.ok(coveredBaseClasses.has(cls), `Missing PolymorphicBaseClass coverage for ${cls}`);
  }

  loader.dispose();
  rootScope.dispose();
  assert.equal(rootScope.getStats().activeHandles, 0);
});
