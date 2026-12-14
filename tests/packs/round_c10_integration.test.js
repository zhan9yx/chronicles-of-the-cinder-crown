/**
 * @file tests/packs/round_c10_integration.test.js
 * End-to-end integration & world-density verification for Wave 8 / Track C / Round C10:
 *  - Verifies >= 90 lazy-loadable packs (Rounds C1-C10+, >= 2,309 total procedural micro-voxel
 *    & world-pool assets) load cleanly via PackRegistry + PackLoader into WorldContentRegistry
 *    with 0 global ID / iconRecipe collisions and 100% 26-PolymorphicBaseClasses coverage.
 *  - Verifies all 10 Round C10 packs (328 new natural flora, landforms, roads/bridges/waystations,
 *    farmlands, street clutter, ambient wildlife, and ancient ruins assets) carry canonical
 *    `pack.c10.<domain>.<id>.{name,lore}` i18n keys, valid `discoveryMeta` (`schemaVersion === 1`),
 *    2-6 char pure Chinese short names, and 25-60 char grounded lore.
 *  - Verifies repository-wide `src/content/packs/**` achieves `errorCount === 0` AND
 *    `warnCount === 0` under `scripts/engineering/check-copy-and-ip.mjs`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  POLYMORPHIC_BASE_CLASSES,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
} from '../../src/contracts/validators.js';
import { ResourceScope } from '../../src/core/ResourceScope.js';
import { WorldContentRegistry } from '../../src/registry/PolymorphicBaseClasses.js';
import { createPackRegistry } from '../../src/content/packs/PackRegistry.js';
import { createPackLoader } from '../../src/content/packs/PackLoader.js';
import { scanSourceForCopyAndIp } from '../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const PACKS_ROOT = path.join(REPO_ROOT, 'src/content/packs');

const EXPECTED_C10_PACK_COUNTS = Object.freeze({
  pack_c10_temperate_and_birch_forests: 36,
  pack_c10_alpine_snow_and_highland_flora: 32,
  pack_c10_coastal_saltmarsh_and_reefs: 32,
  pack_c10_desert_oasis_and_volcanic_landforms: 32,
  pack_c10_underdark_fungi_and_crystals: 32,
  pack_c10_roads_bridges_and_waystations: 32,
  pack_c10_farmlands_pastures_and_fences: 32,
  pack_c10_urban_streets_lanterns_and_clutter: 36,
  pack_c10_ambient_wildlife_and_critters: 32,
  pack_c10_ancient_ruins_and_shrines: 32,
});

function walkPackJsFiles(dir) {
  const out = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    if (item.name.startsWith('.')) continue;
    const full = path.join(dir, item.name);
    if (item.isDirectory()) {
      out.push(...walkPackJsFiles(full));
    } else if (item.isFile() && (item.name.endsWith('.js') || item.name.endsWith('.mjs'))) {
      out.push(full);
    }
  }
  return out.sort();
}

test('Round C10 full factory milestone: >= 90 packs / >= 2,309 assets load with 0 ID collisions, C10 discoveryMeta & i18nKey, and 100% 26-base-class coverage', async () => {
  const rootScope = new ResourceScope('test:round_c10_full_factory');
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, resourceScope: rootScope, sessionId: 'round_c10' });
  const worldRegistry = new WorldContentRegistry();

  const allManifestEntries = registry.listAll();
  assert.ok(
    allManifestEntries.length >= 90,
    `Manifest must register at least 90 lazy-loadable packs after Round C10, got ${allManifestEntries.length}`
  );

  const c10ManifestEntries = allManifestEntries.filter((e) => e.packId.startsWith('pack_c10_'));
  assert.equal(c10ManifestEntries.length, 10, 'Round C10 must register 10 brand-new pack_c10_* packs');

  const seenEntryIds = new Set();
  const seenRecipeIds = new Set();
  const seenC10I18nKeys = new Set();
  const coveredBaseClasses = new Set();

  let totalEntries = 0;
  let c10Entries = 0;

  for (const manifestEntry of allManifestEntries) {
    const rec = await loader.loadPack(manifestEntry.packId);
    const val = validateAssetPackDescriptor(rec.descriptor || rec.pack);
    assert.equal(val.ok, true, `${rec.packId} failed contract validation: ${JSON.stringify(val.errors)}`);

    const regSummary = rec.registerInto(worldRegistry);
    assert.equal(regSummary.registeredCount, rec.entries.length);

    totalEntries += rec.entries.length;
    const isC10 = EXPECTED_C10_PACK_COUNTS[rec.packId] !== undefined;
    if (isC10) {
      assert.equal(
        rec.entries.length,
        EXPECTED_C10_PACK_COUNTS[rec.packId],
        `${rec.packId} entry count mismatch`
      );
      c10Entries += rec.entries.length;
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

      if (isC10) {
        assert.equal(entry.i18nKey, `pack.c10.${entry.domain}.${entry.id}.name`);
        assert.equal(entry.i18nLoreKey, `pack.c10.${entry.domain}.${entry.id}.lore`);
        assert.ok(!seenC10I18nKeys.has(entry.i18nKey), `Duplicate C10 i18nKey: ${entry.i18nKey}`);
        seenC10I18nKeys.add(entry.i18nKey);

        assert.ok(
          /^[\u4e00-\u9fa5]{2,6}$/.test(entry.name),
          `${entry.id} name "${entry.name}" must be 2-6 pure Chinese chars`
        );
        assert.ok(
          entry.lore.length >= 25 && entry.lore.length <= 60,
          `${entry.id} lore length (${entry.lore.length}) must be within [25, 60]`
        );

        assert.ok(entry.discoveryMeta && typeof entry.discoveryMeta === 'object', `${entry.id} missing discoveryMeta`);
        assert.equal(entry.discoveryMeta.schemaVersion, 1, `${entry.id} discoveryMeta.schemaVersion must be 1`);
        const dmVal = validateAssetDiscoveryMeta(entry.discoveryMeta);
        assert.equal(
          dmVal.ok,
          true,
          `${entry.id} discoveryMeta failed validation: ${JSON.stringify(dmVal.errors)}`
        );
      }
    }
  }

  assert.equal(c10Entries, 328, 'Round C10 must contribute 328 new biome, road-network, farmland & street-clutter assets');
  assert.ok(
    totalEntries >= 2309,
    `Cumulative C1-C10 asset factory must reach at least 2,309 total assets, got ${totalEntries}`
  );
  assert.equal(coveredBaseClasses.size, POLYMORPHIC_BASE_CLASSES.length);

  loader.dispose();
  rootScope.dispose();
  assert.equal(rootScope.getStats().activeHandles, 0);
});

test('Round C10 Zero-Error & Zero-Warning Copy/IP Cleanliness Gate across 100% of src/content/packs/**', () => {
  const jsFiles = walkPackJsFiles(PACKS_ROOT);
  assert.ok(jsFiles.length >= 340, `Expected >= 340 JS source files under src/content/packs, got ${jsFiles.length}`);

  const allIssues = [];
  for (const abs of jsFiles) {
    const rel = path.relative(REPO_ROOT, abs);
    const content = fs.readFileSync(abs, 'utf8');
    allIssues.push(...scanSourceForCopyAndIp(content, rel));
  }

  assert.deepEqual(
    allIssues,
    [],
    `Expected errors=0 AND warnings=0 across src/content/packs/**, found: ${JSON.stringify(allIssues, null, 2)}`
  );
});
