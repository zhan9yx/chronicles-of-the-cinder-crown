/**
 * @file tests/packs/round_c9_integration.test.js
 * End-to-end integration & discovery/hub contract verification for Wave 8 / Track C / Round C9:
 *  - Verifies >= 80 lazy-loadable packs (Rounds C1-C9+, >= 1,981 total procedural micro-voxel
 *    & world-pool assets) load cleanly via PackRegistry + PackLoader into WorldContentRegistry
 *    with 0 global ID / iconRecipe collisions and 100% 26-PolymorphicBaseClasses coverage.
 *  - Verifies all 10 Round C9 packs (332 new assets) carry canonical `pack.c9.<domain>.<id>.{name,lore}`
 *    i18n keys, valid `discoveryMeta` (`schemaVersion === 1`), 2-6 char pure Chinese short names,
 *    and 25-60 char grounded lore.
 *  - Verifies pack-specific Pre-B6 hubPlazaMeta & discoveryMeta flags:
 *      1) `pack_c9_grand_freeport_landmarks` (24): valid `hubPlazaMeta` (`hubId === 'hub_grand_freeport'`, `hubTier === 'grand_freeport'`)
 *      2) `pack_c9_grand_capital_core_plazas` (24): valid `hubPlazaMeta` (`hubTier === 'grand_capital_plaza'`)
 *      3) `pack_c9_signature_provenance_weapons` (36): `discoveryMeta.provenanceEligible === true`
 *      4) `pack_c9_rare_color_morph_companions` (28): `discoveryMeta.companionEligible === true`
 *      5) `pack_c9_world_event_and_estate_blueprints` (28): `discoveryMeta.blueprintEligible === true`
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

const EXPECTED_C9_PACK_COUNTS = Object.freeze({
  pack_c9_grand_freeport_landmarks: 24,
  pack_c9_grand_capital_core_plazas: 24,
  pack_c9_hub_social_exhibits_and_life: 32,
  pack_c9_rare_encounter_clue_sites: 36,
  pack_c9_signature_provenance_weapons: 36,
  pack_c9_signature_relics_and_garments: 32,
  pack_c9_rare_crops_orchards_and_crafts: 40,
  pack_c9_rare_color_morph_companions: 28,
  pack_c9_deepwell_secret_floors_and_bosses: 52,
  pack_c9_world_event_and_estate_blueprints: 28,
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

test('Round C9 full factory milestone: >= 80 packs / >= 1,981 assets load with 0 ID collisions, C9 hubPlazaMeta/discoveryMeta, and 100% 26-base-class coverage', async () => {
  const rootScope = new ResourceScope('test:round_c9_full_factory');
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, resourceScope: rootScope, sessionId: 'round_c9' });
  const worldRegistry = new WorldContentRegistry();

  const allManifestEntries = registry.listAll();
  assert.ok(
    allManifestEntries.length >= 80,
    `Manifest must register at least 80 lazy-loadable packs after Round C9, got ${allManifestEntries.length}`
  );

  const c9ManifestEntries = allManifestEntries.filter((e) => e.packId.startsWith('pack_c9_'));
  assert.equal(c9ManifestEntries.length, 10, 'Round C9 must register 10 brand-new pack_c9_* packs');

  const seenEntryIds = new Set();
  const seenRecipeIds = new Set();
  const seenC9I18nKeys = new Set();
  const coveredBaseClasses = new Set();

  let totalEntries = 0;
  let c9Entries = 0;

  for (const manifestEntry of allManifestEntries) {
    const rec = await loader.loadPack(manifestEntry.packId);
    const val = validateAssetPackDescriptor(rec.descriptor || rec.pack);
    assert.equal(val.ok, true, `${rec.packId} failed contract validation: ${JSON.stringify(val.errors)}`);

    const regSummary = rec.registerInto(worldRegistry);
    assert.equal(regSummary.registeredCount, rec.entries.length);

    totalEntries += rec.entries.length;
    const isC9 = EXPECTED_C9_PACK_COUNTS[rec.packId] !== undefined;
    if (isC9) {
      assert.equal(
        rec.entries.length,
        EXPECTED_C9_PACK_COUNTS[rec.packId],
        `${rec.packId} entry count mismatch`
      );
      c9Entries += rec.entries.length;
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

      if (isC9) {
        assert.equal(entry.i18nKey, `pack.c9.${entry.domain}.${entry.id}.name`);
        assert.equal(entry.i18nLoreKey, `pack.c9.${entry.domain}.${entry.id}.lore`);
        assert.ok(!seenC9I18nKeys.has(entry.i18nKey), `Duplicate C9 i18nKey: ${entry.i18nKey}`);
        seenC9I18nKeys.add(entry.i18nKey);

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

        if (rec.packId === 'pack_c9_grand_freeport_landmarks') {
          assert.ok(entry.hubPlazaMeta && typeof entry.hubPlazaMeta === 'object', `${entry.id} missing hubPlazaMeta`);
          assert.equal(entry.hubPlazaMeta.hubId, 'hub_grand_freeport');
          assert.equal(entry.hubPlazaMeta.hubTier, 'grand_freeport');
        } else if (rec.packId === 'pack_c9_grand_capital_core_plazas') {
          assert.ok(entry.hubPlazaMeta && typeof entry.hubPlazaMeta === 'object', `${entry.id} missing hubPlazaMeta`);
          assert.equal(entry.hubPlazaMeta.hubTier, 'grand_capital_plaza');
        } else if (rec.packId === 'pack_c9_signature_provenance_weapons') {
          assert.equal(entry.discoveryMeta.provenanceEligible, true, `${entry.id} provenanceEligible must be true`);
        } else if (rec.packId === 'pack_c9_rare_color_morph_companions') {
          assert.equal(entry.discoveryMeta.companionEligible, true, `${entry.id} companionEligible must be true`);
        } else if (rec.packId === 'pack_c9_world_event_and_estate_blueprints') {
          assert.equal(entry.discoveryMeta.blueprintEligible, true, `${entry.id} blueprintEligible must be true`);
        }
      }
    }
  }

  assert.equal(c9Entries, 332, 'Round C9 must contribute 332 new fixed-hub, provenance, companion & blueprint assets');
  assert.ok(
    totalEntries >= 1981,
    `Cumulative C1-C9 asset factory must reach at least 1,981 total assets, got ${totalEntries}`
  );
  assert.equal(coveredBaseClasses.size, POLYMORPHIC_BASE_CLASSES.length);

  loader.dispose();
  rootScope.dispose();
  assert.equal(rootScope.getStats().activeHandles, 0);
});

test('Round C9 Zero-Error & Zero-Warning Copy/IP Cleanliness Gate across 100% of src/content/packs/**', () => {
  const jsFiles = walkPackJsFiles(PACKS_ROOT);
  assert.ok(jsFiles.length >= 300, `Expected >= 300 JS source files under src/content/packs, got ${jsFiles.length}`);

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
