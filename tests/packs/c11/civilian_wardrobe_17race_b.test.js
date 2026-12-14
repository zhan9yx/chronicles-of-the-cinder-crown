/**
 * @file tests/packs/c11/civilian_wardrobe_17race_b.test.js
 * Verification suite for Wave 8 Track C Round C11 — Subagent 2/10:
 * `pack_c11_17race_civilian_wardrobe_b` (36 ethnic & civilian micro-voxel garments
 * across 10 distinctive playable races).
 *
 * Run with:
 *   node --test tests/packs/c11/civilian_wardrobe_17race_b.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  PACK_ID,
  WARDROBE_17RACE_B_POLITY_IDS,
  SUPPORTED_10_RACE_IDS,
  WARDROBE_17RACE_B_ENTRIES,
  SHELL_LAYER_BANDS,
} from '../../../src/content/packs/wardrobe/civilian_wardrobe_17race_b/index.js';
import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  FASHION_SLOTS,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { RouteCPackAdapter } from '../../../src/engine/hybrid/RouteCPackAdapter.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/wardrobe/civilian_wardrobe_17race_b'
);

const CANONICAL_BONES = new Set([
  'root',
  'pelvis',
  'spine',
  'chest',
  'neck',
  'head',
  'shoulder.L',
  'shoulder.R',
  'upperArm.L',
  'upperArm.R',
  'forearm.L',
  'forearm.R',
  'hand.L',
  'hand.R',
  'thigh.L',
  'thigh.R',
  'shin.L',
  'shin.R',
  'foot.L',
  'foot.R',
]);

const FORBIDDEN_DISCOVERY_KEYS = [
  'dropRate',
  'dropProbability',
  'worldUniqueGuaranteed',
  'combatDamageBonus',
  'verifiedSignature',
  'provenanceStamp',
  'grantWeightOverride',
];

const FORBIDDEN_IP_REGEX =
  /\u5409斯洋基|\u0047ithyanki|\u9b54索布莱城|\u004denzoberranzan|\u593a心魔|Mind\s*Flayer|\u0049llithid|\u4e09维试衣|\u004dithril|\u5251湾|Sword\s*Coast|博德|Baldur|\u827e恩葛朗特|\u0041incrad|\u8ff7宫饭|Dungeon\s*Meshi|\u9646行鸟|\u0043hocobo/i;

function floatArraysDiffer(arrA, arrB) {
  if (arrA.length !== arrB.length) return true;
  for (let i = 0; i < arrA.length; i += 1) {
    if (Math.abs(arrA[i] - arrB[i]) > 1e-5) return true;
  }
  return false;
}

test('pack_c11_17race_civilian_wardrobe_b passes validateAssetPackDescriptor and 36-garment 10-race breakdown gates', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c11_17race_civilian_wardrobe_b');
  assert.equal(PACK_ID, 'pack_c11_17race_civilian_wardrobe_b');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'wardrobe');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(WARDROBE_17RACE_B_POLITY_IDS.length, 9);
  assert.deepEqual(pack.polityIds, WARDROBE_17RACE_B_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(pack.entries.length, 36);
  assert.equal(pack.entries, WARDROBE_17RACE_B_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  const countsByGroup = {};
  const countsByRace = {};
  const seenIds = new Set();
  const seenRecipes = new Set();
  const seenGeos = new Set();

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c11_wdb_'), `Invalid id prefix: ${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c11_wdb_'));
    assert.equal(entry.iconRecipe.geometryId, `geo_${entry.id}`);
    assert.equal(entry.domain, 'wardrobe');
    assert.equal(entry.category, 'garment');
    assert.equal(entry.baseClass, 'IsekaiRelicAndGuildArtifactBase');

    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenRecipes.has(entry.iconRecipe.recipeId), false);
    assert.equal(seenGeos.has(entry.iconRecipe.geometryId), false);
    seenIds.add(entry.id);
    seenRecipes.add(entry.iconRecipe.recipeId);
    seenGeos.add(entry.iconRecipe.geometryId);

    countsByGroup[entry.racialGroup] = (countsByGroup[entry.racialGroup] ?? 0) + 1;
    countsByRace[entry.raceId] = (countsByRace[entry.raceId] ?? 0) + 1;
  }

  assert.deepEqual(countsByGroup, {
    group1_drow_duergar: 8,
    group2_dragonborn_tiefling: 8,
    group3_catfolk_lizardfolk: 8,
    group4_clifferry_lampborn_giants: 12,
  });

  assert.equal(SUPPORTED_10_RACE_IDS.length, 10);
  for (const raceId of SUPPORTED_10_RACE_IDS) {
    assert.ok((countsByRace[raceId] ?? 0) >= 2, `Expected >= 2 garments for ${raceId}`);
  }
  assert.equal(countsByRace.drow, 4);
  assert.equal(countsByRace.duergar, 4);
  assert.equal(countsByRace.dragonborn, 4);
  assert.equal(countsByRace.tiefling, 4);
  assert.equal(countsByRace.catfolk, 4);
  assert.equal(countsByRace.lizardfolk, 4);
  assert.equal(countsByRace.clifferry_folk, 4);
  assert.equal(countsByRace.lampborn, 4);
  assert.equal(countsByRace.ridgeborn, 2);
  assert.equal(countsByRace.woodland_giant, 2);
});

test('source files pass auditPackJsSource, import isolation, text hygiene, no-smooth-primitives, and copy/IP rules', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort()
    .map((f) => path.join(PACK_DIR, f));
  assert.equal(jsFiles.length, 3);

  for (const absPath of jsFiles) {
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absPath)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.equal(errors.length, 0, `Violations in ${repoRelPath}: ${JSON.stringify(errors)}`);

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));

    const noSmooth = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(noSmooth.ok, true, JSON.stringify(noSmooth.errors));

    assert.equal(source.includes('\u00b7'), false, `Forbidden middle dot in ${repoRelPath}`);
    assert.equal(FORBIDDEN_IP_REGEX.test(source), false, `Forbidden IP term in ${repoRelPath}`);
  }

  for (const entry of pack.entries) {
    assert.match(entry.name, /^[\u4e00-\u9fa5]{2,6}$/, `Invalid Chinese name: ${entry.name}`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id}: lore length ${entry.lore.length} out of [25, 60]`
    );
    assert.equal(FORBIDDEN_IP_REGEX.test(entry.name), false);
    assert.equal(FORBIDDEN_IP_REGEX.test(entry.nameEn), false);
    assert.equal(FORBIDDEN_IP_REGEX.test(entry.lore), false);
  }
});

test('all 36 garments mount valid C11 i18nKey, i18nLoreKey, and validateAssetDiscoveryMeta metadata', () => {
  for (const entry of pack.entries) {
    const expectedNameKey = `pack.c11.wardrobe.${entry.id}.name`;
    const expectedLoreKey = `pack.c11.wardrobe.${entry.id}.lore`;

    assert.equal(entry.i18nKey, expectedNameKey);
    assert.equal(entry.i18nLoreKey, expectedLoreKey);

    const dm = entry.discoveryMeta;
    assert.ok(dm && typeof dm === 'object');
    const dmRes = validateAssetDiscoveryMeta(dm);
    assert.equal(dmRes.ok, true, `${entry.id}: ${JSON.stringify(dmRes.errors)}`);

    assert.equal(dm.schemaVersion, 1);
    assert.ok([1, 2, 3].includes(dm.rarityTier), `${entry.id}: rarityTier=${dm.rarityTier}`);
    assert.equal(dm.provenanceEligible, false);
    assert.equal(dm.rewardCategory, 'signature_appearance');
    assert.equal(dm.hybridProfileId, 'route_c_v2_cloth');
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, expectedNameKey);
    assert.equal(dm.i18nLoreKey, expectedLoreKey);
    assert.ok(Array.isArray(dm.biomeTags) && dm.biomeTags.length >= 1);
    assert.ok(Array.isArray(dm.cultureTags) && dm.cultureTags.length >= 1);

    for (const forbidden of FORBIDDEN_DISCOVERY_KEYS) {
      assert.equal(
        Object.prototype.hasOwnProperty.call(dm, forbidden),
        false,
        `${entry.id} must not expose core-adjudicated field ${forbidden}`
      );
    }
  }
});

test('garmentMeta slots, shellLayer bands, canonical bones, and WorldContentRegistry registration pass for all 36 garments', async () => {
  const countsBySlot = {};
  const cap = ASSET_BUDGETS.garment;

  for (const entry of pack.entries) {
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.bounds.max.y >= 0.25);

    assert.equal(entry.budget.maxPrimitives, cap.maxPrimitives);
    assert.equal(entry.budget.maxVertices, cap.maxVertices);
    assert.equal(entry.budget.maxDrawCalls, cap.maxDrawCalls);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.ok(
      entry.budget.voxelSizeMeters >= 0.018 && entry.budget.voxelSizeMeters <= 0.036,
      `${entry.id}: voxelSizeMeters=${entry.budget.voxelSizeMeters}`
    );

    const gm = entry.garmentMeta;
    assert.ok(FASHION_SLOTS.includes(gm.slot));
    countsBySlot[gm.slot] = (countsBySlot[gm.slot] ?? 0) + 1;

    const band = SHELL_LAYER_BANDS[gm.shellLayer];
    assert.ok(band, `Invalid shellLayer ${gm.shellLayer}`);
    assert.ok(gm.shellOffsetMeters >= band.min && gm.shellOffsetMeters <= band.max);
    assert.ok(gm.shellOffsetMeters > 0 && gm.shellOffsetMeters <= 0.12);

    for (const reg of gm.bodyMask) {
      assert.ok(BODY_REGIONS.includes(reg));
      assert.equal(gm.clearanceByRegion[reg], gm.shellOffsetMeters);
    }
    for (const reg of gm.preserveMask) {
      assert.ok(BODY_REGIONS.includes(reg));
    }
    for (const bone of gm.requiredBones) {
      assert.ok(CANONICAL_BONES.has(bone), `Non-canonical bone ${bone} in ${entry.id}`);
    }
    assert.deepEqual(gm.dyeChannels, {
      primary: true,
      secondary: true,
      hardwareFixed: true,
    });
  }

  // All 7 FASHION_SLOTS are represented across the 36 garments
  for (const slot of FASHION_SLOTS) {
    assert.ok((countsBySlot[slot] ?? 0) >= 2, `Expected >= 2 garments in slot ${slot}`);
  }

  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.packId, 'pack_c11_17race_civilian_wardrobe_b');
  assert.equal(report.registeredCount, 36);
  assert.deepEqual(report.byBaseClass, { IsekaiRelicAndGuildArtifactBase: 36 });

  for (const inst of registry.isekaiRelicsAndArtifacts.values()) {
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.equal(inst.inspectArtifactView(false).isAppraised, false);
    assert.equal(inst.attemptTrueEyeAppraisal({ roll: 18 }).appraised, true);
  }

  const scope = new ResourceScope('test_c11_wdb_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 36);
  assert.equal(loaded.disposed, false);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 36 garments pass micro-voxel precision, 6-BFS grounded connectivity, >= 10 exposed colors, <= 84 greedy boxes, and dual-channel dyeing', () => {
  for (const entry of pack.entries) {
    const scope = new ResourceScope(`test_vis_${entry.id}`);
    const baseVis = entry.buildVisual({ scope });
    const stats = baseVis.object3D.voxelStats;

    assert.ok(stats.voxelSizeMeters >= 0.018 && stats.voxelSizeMeters <= 0.036);
    assert.equal(stats.boundsMinY, 0, `${entry.id}: boundsMinY must equal 0`);
    assert.equal(stats.floatingVoxels, 0, `${entry.id}: floatingVoxels must equal 0`);
    assert.ok(
      stats.exposedDistinctColors >= 10,
      `${entry.id}: exposedDistinctColors ${stats.exposedDistinctColors} < 10`
    );
    assert.ok(
      stats.mergedBoxCount <= 84,
      `${entry.id}: mergedBoxCount ${stats.mergedBoxCount} > 84`
    );
    assert.ok(
      stats.vertexCount <= 4200,
      `${entry.id}: vertexCount ${stats.vertexCount} > 4200`
    );
    assert.equal(stats.drawCalls, 2);
    assert.equal(baseVis.craftTier, 'v2_sculpted');
    assert.equal(stats.hasBakedAO, true);
    assert.ok(
      stats.vertexCount >= 650 && stats.vertexCount <= 2300,
      `${entry.id}: V2 vertexCount ${stats.vertexCount} must be within 650..2300`
    );

    const clothBase = baseVis.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'dyeable_cloth_body'
    );
    const trimBase = baseVis.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'fixed_trim'
    );
    assert.ok(clothBase && trimBase);

    // Recolor primary channel only
    const priVis = entry.buildVisual({ primaryDyeHex: 0x12b8e6 });
    const clothPri = priVis.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'dyeable_cloth_body'
    );
    const trimPri = priVis.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'fixed_trim'
    );
    assert.equal(
      floatArraysDiffer(clothBase.colors, clothPri.colors),
      true,
      `${entry.id}: primary dye change must update cloth vertex colors`
    );
    assert.equal(
      floatArraysDiffer(trimBase.colors, trimPri.colors),
      false,
      `${entry.id}: fixed hardware trim must remain invariant under primary dye`
    );

    // Recolor secondary channel only
    const secVis = entry.buildVisual({ secondaryDyeHex: 0xf24e1e });
    const clothSec = secVis.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'dyeable_cloth_body'
    );
    const trimSec = secVis.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'fixed_trim'
    );
    assert.equal(
      floatArraysDiffer(clothBase.colors, clothSec.colors),
      true,
      `${entry.id}: secondary dye change must update cloth vertex colors`
    );
    assert.equal(
      floatArraysDiffer(trimBase.colors, trimSec.colors),
      false,
      `${entry.id}: fixed hardware trim must remain invariant under secondary dye`
    );

    priVis.dispose();
    secVis.dispose();
    scope.dispose();
    assert.equal(baseVis.disposed, true);
  }
});

test('all 36 garments build live Route C v2 soft-cloth attachments via RouteCPackAdapter.buildSoftClothFromC7Part', async () => {
  const adapter = new RouteCPackAdapter();

  for (const entry of pack.entries) {
    assert.equal(entry.hybridRenderHints.mode, 'route_c_v2');
    assert.equal(entry.hybridRenderHints.routeVersion, 'route_c_v2');

    const bundle = await adapter.buildSoftClothFromC7Part(entry);
    assert.equal(bundle.entryId, entry.id);
    assert.equal(bundle.slot, entry.garmentMeta.slot);
    assert.equal(bundle.routeVersion, 'route_c_v2');
    assert.ok(Array.isArray(bundle.attachments) && bundle.attachments.length >= 1);
    assert.equal(bundle.dualDyeMask.primaryChannel, true);
    assert.equal(bundle.dualDyeMask.secondaryChannel, true);

    bundle.update(0.016, { windX: 0.45, windZ: -0.25 });
    bundle.setLod(1);
    bundle.setColors(0x28568f, 0xe4b04a);
    assert.equal(bundle.disposed, false);
    bundle.dispose();
    assert.equal(bundle.disposed, true);
  }

  adapter.dispose();
});
