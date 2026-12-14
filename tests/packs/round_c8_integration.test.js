/**
 * @file tests/packs/round_c8_integration.test.js
 * End-to-end integration & zero-warning verification for Wave 8 / Track C / Round C8:
 *  - Verifies all registered lazy-loadable packs (>= 70 packs across Rounds C1-C8+, >= 1,649
 *    total procedural micro-voxel & world-pool assets) load cleanly via PackRegistry + PackLoader
 *    into WorldContentRegistry with 0 global ID / iconRecipe collisions and 100%
 *    26-PolymorphicBaseClasses coverage.
 *  - Verifies all 316 Round C8 entries carry canonical `pack.c8.<domain>.<id>.{name,lore}`
 *    i18n keys, 2-6 char pure Chinese short names, and 25-60 char grounded lore.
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

const EXPECTED_C8_PACK_COUNTS = Object.freeze({
  pack_c8_random_biome_landmarks: 32,
  pack_c8_living_town_streets_and_squares: 28,
  pack_c8_interior_shops_and_guild_rooms: 28,
  pack_c8_seasonal_festivals_and_fairs: 24,
  pack_c8_ranch_livestock_pets_and_coops: 36,
  pack_c8_artisan_crafts_music_and_alchemy: 32,
  pack_c8_warfront_and_calamity_setpieces: 24,
  pack_c8_mh_subspecies_and_endgame_gear: 48,
  pack_c8_deepwell_boss_arenas_and_relics: 40,
  pack_c8_guild_commissions_and_chronicles: 24,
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

test('Round C8 full factory milestone: >= 70 packs / >= 1,649 assets load with 0 ID collisions, stable C8 i18nKey, and 100% 26-base-class coverage', async () => {
  const rootScope = new ResourceScope('test:round_c8_full_factory');
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, resourceScope: rootScope, sessionId: 'round_c8' });
  const worldRegistry = new WorldContentRegistry();

  const allManifestEntries = registry.listAll();
  assert.ok(
    allManifestEntries.length >= 70,
    'Manifest must register at least 70 lazy-loadable packs after Round C8'
  );

  const c8ManifestEntries = allManifestEntries.filter((e) => e.packId.startsWith('pack_c8_'));
  assert.equal(c8ManifestEntries.length, 10, 'Round C8 must register 10 brand-new pack_c8_* packs');

  const seenEntryIds = new Set();
  const seenRecipeIds = new Set();
  const seenC8I18nKeys = new Set();
  const coveredBaseClasses = new Set();

  let totalEntries = 0;
  let c8Entries = 0;

  for (const manifestEntry of allManifestEntries) {
    const rec = await loader.loadPack(manifestEntry.packId);
    const val = validateAssetPackDescriptor(rec.descriptor || rec.pack);
    assert.equal(val.ok, true, `${rec.packId} failed contract validation: ${JSON.stringify(val.errors)}`);

    const regSummary = rec.registerInto(worldRegistry);
    assert.equal(regSummary.registeredCount, rec.entries.length);

    totalEntries += rec.entries.length;
    const isC8 = EXPECTED_C8_PACK_COUNTS[rec.packId] !== undefined;
    if (isC8) {
      assert.equal(
        rec.entries.length,
        EXPECTED_C8_PACK_COUNTS[rec.packId],
        `${rec.packId} entry count mismatch`
      );
      c8Entries += rec.entries.length;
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

      if (isC8) {
        assert.equal(entry.i18nKey, `pack.c8.${entry.domain}.${entry.id}.name`);
        assert.equal(entry.i18nLoreKey, `pack.c8.${entry.domain}.${entry.id}.lore`);
        assert.ok(!seenC8I18nKeys.has(entry.i18nKey), `Duplicate C8 i18nKey: ${entry.i18nKey}`);
        seenC8I18nKeys.add(entry.i18nKey);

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

  assert.equal(c8Entries, 316, 'Round C8 must contribute 316 new low-repetition world-pool assets');
  assert.ok(
    totalEntries >= 1649,
    'Cumulative asset factory must have at least 1,649 total assets after Round C8'
  );
  assert.equal(coveredBaseClasses.size, POLYMORPHIC_BASE_CLASSES.length);

  loader.dispose();
  rootScope.dispose();
  assert.equal(rootScope.getStats().activeHandles, 0);
});

test('Round C8 Zero-Error & Zero-Warning Copy/IP Cleanliness Gate across 100% of src/content/packs/**', () => {
  const jsFiles = walkPackJsFiles(PACKS_ROOT);
  assert.ok(jsFiles.length >= 260, `Expected >= 260 JS source files under src/content/packs, got ${jsFiles.length}`);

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
