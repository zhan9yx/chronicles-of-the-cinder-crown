/**
 * @file tests/packs/round_c11_integration.test.js
 * End-to-end 100-pack factory milestone integration & zero-warning verification for
 * Wave 8 / Track C / Round C11:
 *  - Verifies >= 100 lazy-loadable packs (Rounds C1-C11, >= 2,661 total procedural
 *    micro-voxel & world-pool assets) load cleanly via PackRegistry + PackLoader into
 *    WorldContentRegistry with 0 global ID / iconRecipe collisions and 100%
 *    26-PolymorphicBaseClasses coverage.
 *  - Verifies all 10 Round C11 packs (`pack_c11_*`, 352 entries total) carry canonical
 *    `pack.c11.<domain>.<id>.{name,lore}` i18n keys, `discoveryMeta.schemaVersion === 1`
 *    passing `validateAssetDiscoveryMeta`, 2-6 pure Chinese short names, and 25-60 char lore,
 *    and release all handles cleanly (`rootScope.getStats().activeHandles === 0`).
 *  - Verifies repository-wide `src/content/packs/**` achieves `errors=0` AND `warnings=0`
 *    under `scripts/engineering/check-copy-and-ip.mjs`.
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

export const EXPECTED_C11_PACK_COUNTS = Object.freeze({
  pack_c11_17race_civilian_wardrobe_a: 36,
  pack_c11_17race_civilian_wardrobe_b: 36,
  pack_c11_artisan_workshops_and_machines: 32,
  pack_c11_music_arts_and_collectibles: 36,
  pack_c11_carriages_ships_and_airships: 28,
  pack_c11_mh_ecosystem_mid_tier_beasts: 48,
  pack_c11_mh_mid_tier_forged_arsenal: 32,
  pack_c11_tavern_banquets_and_regional_snacks: 36,
  pack_c11_deepwell_traps_puzzles_and_camps: 32,
  pack_c11_living_world_story_props_and_clues: 36,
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

test('Round C11 100-pack factory milestone: >= 100 packs / >= 2,661 assets (10 C11 packs / 352 entries) load with 0 ID collisions, valid C11 i18nKey & discoveryMeta, and 100% 26-base-class coverage', async () => {
  const rootScope = new ResourceScope('test:round_c11_full_factory');
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, resourceScope: rootScope, sessionId: 'round_c11' });
  const worldRegistry = new WorldContentRegistry();

  const allManifestEntries = registry.listAll();
  assert.ok(
    allManifestEntries.length >= 100,
    `Manifest must register >= 100 lazy-loadable packs across Rounds C1-C11, got ${allManifestEntries.length}`
  );

  const c11ManifestEntries = allManifestEntries.filter((e) => e.packId.startsWith('pack_c11_'));
  assert.equal(
    c11ManifestEntries.length,
    10,
    `Round C11 must register exactly 10 pack_c11_* packs, got ${c11ManifestEntries.length}`
  );

  const registeredC11Ids = new Set(c11ManifestEntries.map((e) => e.packId));
  for (const expectedPackId of Object.keys(EXPECTED_C11_PACK_COUNTS)) {
    assert.ok(
      registeredC11Ids.has(expectedPackId),
      `Manifest missing expected Round C11 pack: ${expectedPackId}`
    );
  }

  const seenEntryIds = new Set();
  const seenRecipeIds = new Set();
  const seenC11I18nKeys = new Set();
  const coveredBaseClasses = new Set();

  let totalEntries = 0;
  let c11Entries = 0;

  for (const manifestEntry of allManifestEntries) {
    const rec = await loader.loadPack(manifestEntry.packId);
    const val = validateAssetPackDescriptor(rec.descriptor || rec.pack);
    assert.equal(
      val.ok,
      true,
      `${rec.packId} failed contract validation: ${JSON.stringify(val.errors)}`
    );

    const regSummary = rec.registerInto(worldRegistry);
    assert.equal(
      regSummary.registeredCount,
      rec.entries.length,
      `${rec.packId} registeredCount (${regSummary.registeredCount}) must equal entries.length (${rec.entries.length})`
    );

    totalEntries += rec.entries.length;
    const isC11 = Object.prototype.hasOwnProperty.call(EXPECTED_C11_PACK_COUNTS, rec.packId);
    if (isC11) {
      assert.equal(
        rec.entries.length,
        EXPECTED_C11_PACK_COUNTS[rec.packId],
        `${rec.packId} entry count mismatch`
      );
      c11Entries += rec.entries.length;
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

      if (isC11) {
        assert.equal(entry.i18nKey, `pack.c11.${entry.domain}.${entry.id}.name`);
        assert.equal(entry.i18nLoreKey, `pack.c11.${entry.domain}.${entry.id}.lore`);
        assert.ok(!seenC11I18nKeys.has(entry.i18nKey), `Duplicate C11 i18nKey: ${entry.i18nKey}`);
        seenC11I18nKeys.add(entry.i18nKey);

        assert.ok(
          entry.discoveryMeta && typeof entry.discoveryMeta === 'object',
          `${entry.id} missing discoveryMeta`
        );
        assert.equal(
          entry.discoveryMeta.schemaVersion,
          1,
          `${entry.id} discoveryMeta.schemaVersion must equal 1`
        );
        const dmVal = validateAssetDiscoveryMeta(
          entry.discoveryMeta,
          `${entry.id}.discoveryMeta`
        );
        assert.equal(
          dmVal.ok,
          true,
          `${entry.id} discoveryMeta failed validation: ${JSON.stringify(dmVal.errors)}`
        );

        assert.ok(
          /^[\u4e00-\u9fff]{2,6}$/.test(entry.name),
          `${entry.id} name "${entry.name}" must be 2-6 pure Chinese chars`
        );
        const loreLen = [...entry.lore].length;
        assert.ok(
          loreLen >= 25 && loreLen <= 60,
          `${entry.id} lore length (${loreLen}) must be within [25, 60]`
        );
      }
    }
  }

  assert.equal(c11Entries, 352, 'Round C11 must contribute exactly 352 new assets across 10 packs');
  assert.ok(
    totalEntries >= 2661,
    `Cumulative C1-C11 100-pack asset factory must reach >= 2,661 total assets, got ${totalEntries}`
  );
  assert.equal(
    coveredBaseClasses.size,
    POLYMORPHIC_BASE_CLASSES.length,
    `Expected all ${POLYMORPHIC_BASE_CLASSES.length} polymorphic base classes covered, got ${coveredBaseClasses.size}`
  );

  loader.dispose();
  rootScope.dispose();
  assert.equal(rootScope.getStats().activeHandles, 0);
});

test('Round C11 Zero-Error & Zero-Warning Copy/IP Cleanliness Gate across 100% of src/content/packs/**', () => {
  const jsFiles = walkPackJsFiles(PACKS_ROOT);
  assert.ok(
    jsFiles.length >= 360,
    `Expected >= 360 JS source files under src/content/packs, got ${jsFiles.length}`
  );

  const allIssues = [];
  for (const abs of jsFiles) {
    const rel = path.relative(REPO_ROOT, abs);
    const content = fs.readFileSync(abs, 'utf8');
    allIssues.push(...scanSourceForCopyAndIp(content, rel));
  }

  const errors = allIssues.filter((i) => i.severity === 'error');
  const warnings = allIssues.filter((i) => i.severity !== 'error');
  assert.equal(
    errors.length,
    0,
    `Expected errors=0 across src/content/packs/**, found: ${JSON.stringify(errors, null, 2)}`
  );
  assert.equal(
    warnings.length,
    0,
    `Expected warnings=0 across src/content/packs/**, found: ${JSON.stringify(warnings, null, 2)}`
  );
  assert.deepEqual(allIssues, []);
});
