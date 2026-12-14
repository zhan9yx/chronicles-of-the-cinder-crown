/**
 * @file tests/packs/cultures/concord_emerald_bough.test.js
 * Unit & contract verification suite for Track C Carbon Subagent C3-03
 * (`cultures/concord_emerald_bough` — 翠环精灵林间古盟 12 件套全品类文化微体素资产).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/cultures/concord_emerald_bough/index.js';
import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  NaturalFaunaSizeTierArchetypeBase,
  PlaceableInteriorFurnishingBase,
  validatePlainNaturalFaunaName,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/cultures/concord_emerald_bough');

const EXPECTED_ENTRY_IDS = [
  'c3_eb_bld_heartwood_moonwell_pavilion',
  'c3_eb_bld_canopy_herb_tea_house',
  'c3_eb_furn_vine_inlaid_silk_display_rack',
  'c3_eb_furn_moonstone_lotus_hanging_lamp',
  'c3_eb_garment_silverleaf_evening_mantle',
  'c3_eb_garment_antler_blossom_diadem',
  'c3_eb_wep_moonbeam_twin_leafblade',
  'c3_eb_inst_elderwood_pan_flute',
  'c3_eb_dish_chanterelle_blossom_clear_broth',
  'c3_eb_dish_honeyed_pinecone_berry_tart',
  'c3_eb_relic_ancient_bough_seed_lantern',
  'c3_eb_fauna_silver_crest_songbird',
];

function collectJsFilesRecursive(dirPath) {
  const out = [];
  for (const item of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const abs = path.join(dirPath, item.name);
    if (item.isDirectory()) {
      out.push(...collectJsFilesRecursive(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

function assertUnitQuaternion(q, label) {
  assert.ok(q && typeof q === 'object', `Missing quaternion on ${label}`);
  const normSq = q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w;
  assert.ok(Math.abs(normSq - 1.0) < 1e-6, `Quaternion on ${label} must have unit norm, got ${normSq}`);
}

test('pack_c3_culture_concord_emerald_bough passes validateAssetPackDescriptor and pack-level invariants', () => {
  assert.equal(pack, defaultPack);
  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c3_culture_concord_emerald_bough');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.deepEqual(pack.polityIds, ['concord_emerald_bough']);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, [
    'ArchitecturalMassingAndDecayBase',
    'PlaceableInteriorFurnishingBase',
    'IsekaiRelicAndGuildArtifactBase',
    'MonsterCulinaryIngredientAndDishBase',
    'NaturalFaunaSizeTierArchetypeBase',
  ]);

  assert.equal(pack.entries.length, 12);
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_ENTRY_IDS
  );

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'cultures', `Entry ${entry.id} must declare domain === "cultures"`);
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c3_eb_'));
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
});

test('all JS files under src/content/packs/cultures/concord_emerald_bough pass auditPackJsSource and 4-level relative import isolation', () => {
  const jsFiles = collectJsFilesRecursive(PACK_DIR);
  assert.ok(jsFiles.length >= 3);

  const allowedResolvedImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path.relative(path.join(REPO_ROOT, 'src/content/packs'), absFile).split(path.sep).join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `Source audit failed for ${repoRelPath}: ${JSON.stringify(auditErrors)}`);

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot characters`);

    const smoothCheck = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smoothCheck.ok, true, JSON.stringify(smoothCheck.errors));

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    assert.equal(parsedImports.dynamicImports.length, 0);
    for (const imp of parsedImports.staticImports) {
      assert.ok(imp.resolved, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      const isSameSubdir = imp.resolved.startsWith('src/content/packs/cultures/concord_emerald_bough/');
      const isWhitelisted = allowedResolvedImports.has(imp.resolved);
      assert.equal(
        isSameSubdir || isWhitelisted,
        true,
        `Disallowed import "${imp.resolved}" (${imp.specifier}) in ${repoRelPath}`
      );
    }
  }
});

test('all 6 cultural asset categories satisfy domain-specific architectural, furnishing, garment, attachment, culinary, S-relic, and plain-fauna contracts', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));

  // 1. Buildings: turret_gable & L_wing, bounds.min.y = -2.4, doorClearWidthM >= 1.35, 6-BFS 0 floating voxels
  for (const [bldId, expectedTopo] of [
    ['c3_eb_bld_heartwood_moonwell_pavilion', 'turret_gable'],
    ['c3_eb_bld_canopy_herb_tea_house', 'L_wing'],
  ]) {
    const entry = byId.get(bldId);
    assert.equal(entry.category, 'building');
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.bounds.min.y, -2.4);
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.35);
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);

    const inst = entry.createInstance();
    assert.ok(inst instanceof ArchitecturalMassingAndDecayBase);
    assert.equal(inst.massingTopology, expectedTopo);
    const massing = inst.computeMassingSubVolumes(17);
    assert.equal(massing.isMatchboxSingleBox, false);
    assert.ok(massing.subVolumeCount >= 2);
  }

  // 2. Furnishings: display_shelf (2x1) & lighting (1x1) with interactionSockets
  const rack = byId.get('c3_eb_furn_vine_inlaid_silk_display_rack');
  const lamp = byId.get('c3_eb_furn_moonstone_lotus_hanging_lamp');
  assert.equal(rack.bounds.min.y, 0);
  assert.equal(lamp.bounds.min.y, 0);
  assert.equal(rack.furnishingMeta.functionalSlotType, 'display_shelf');
  assert.equal(rack.furnishingMeta.footprintW, 2);
  assert.equal(rack.furnishingMeta.footprintD, 1);
  assert.ok(rack.furnishingMeta.interactionSockets.length >= 1);
  assert.equal(lamp.furnishingMeta.functionalSlotType, 'lighting');
  assert.equal(lamp.furnishingMeta.footprintW, 1);
  assert.equal(lamp.furnishingMeta.footprintD, 1);
  assert.ok(lamp.furnishingMeta.contributionSpec.lightRadiusM >= 5.5);
  assert.ok(lamp.furnishingMeta.interactionSockets.length >= 1);

  const rackInst = rack.createInstance();
  assert.ok(rackInst instanceof PlaceableInteriorFurnishingBase);
  const placeRes = rackInst.canPlaceInPremisesGrid({ gridW: 10, gridD: 10, ceilingH: 3.2 }, 2, 2, 90, new Set());
  assert.equal(placeRes.allowed, true);
  assert.equal(placeRes.box.spanW, 1);
  assert.equal(placeRes.box.spanD, 2);

  // 3. Garments: cloak_backpiece (layer 4, 0.064m) & headwear_hat (layer 2, 0.022m), dual dye channels
  const mantle = byId.get('c3_eb_garment_silverleaf_evening_mantle');
  assert.equal(mantle.bounds.min.y, 0);
  assert.equal(mantle.garmentMeta.slot, 'cloak_backpiece');
  assert.equal(mantle.garmentMeta.shellLayer, 4);
  assert.equal(mantle.garmentMeta.shellOffsetMeters, 0.064);
  assert.ok(mantle.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
  assert.equal(mantle.garmentMeta.dyeChannels.primary, true);
  assert.equal(mantle.garmentMeta.dyeChannels.secondary, true);

  const diadem = byId.get('c3_eb_garment_antler_blossom_diadem');
  assert.equal(diadem.bounds.min.y, 0);
  assert.equal(diadem.garmentMeta.slot, 'headwear_hat');
  assert.equal(diadem.garmentMeta.shellLayer, 2);
  assert.equal(diadem.garmentMeta.shellOffsetMeters, 0.022);
  assert.ok(diadem.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
  assert.equal(diadem.garmentMeta.dyeChannels.primary, true);
  assert.equal(diadem.garmentMeta.dyeChannels.secondary, true);

  // 4. Weapon & Musical Instrument: unit-quaternion attachmentProfile
  const blade = byId.get('c3_eb_wep_moonbeam_twin_leafblade');
  assert.equal(blade.bounds.min.y, 0);
  assert.equal(blade.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(blade.attachmentProfile.stowSocket, 'belt.L');
  assertUnitQuaternion(blade.attachmentProfile.primaryGrip.rotation, 'leafblade.primaryGrip');
  assertUnitQuaternion(blade.attachmentProfile.stowGrip.rotation, 'leafblade.stowGrip');

  const panFlute = byId.get('c3_eb_inst_elderwood_pan_flute');
  assert.equal(panFlute.bounds.min.y, 0);
  assert.equal(panFlute.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(panFlute.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(panFlute.attachmentProfile.stowSocket, 'belt.R');
  assertUnitQuaternion(panFlute.attachmentProfile.primaryGrip.rotation, 'panFlute.primaryGrip');
  assertUnitQuaternion(panFlute.attachmentProfile.secondaryGrip.rotation, 'panFlute.secondaryGrip');
  assertUnitQuaternion(panFlute.attachmentProfile.stowGrip.rotation, 'panFlute.stowGrip');

  // 5. Dishes & Tableware: declaredDrawCalls === 1 & culinary prep/cooking evaluation
  for (const dishId of [
    'c3_eb_dish_chanterelle_blossom_clear_broth',
    'c3_eb_dish_honeyed_pinecone_berry_tart',
  ]) {
    const dishEntry = byId.get(dishId);
    assert.equal(dishEntry.category, 'dish_tableware');
    assert.equal(dishEntry.bounds.min.y, 0);
    assert.equal(dishEntry.budget.declaredDrawCalls, 1);
    const dishInst = dishEntry.createInstance();
    assert.ok(dishInst instanceof MonsterCulinaryIngredientAndDishBase);
    assert.equal(dishInst.entryKind, 'dish');
    const cookOutcome = dishInst.evaluatePrepAndCookingOutcome(16, { chefSkillBonus: 2 });
    assert.equal(cookOutcome.safeToEat, true);
    assert.equal(cookOutcome.dishQuality, 'senshi_masterpiece_feast');
  }

  // 6. Sacred S-Rank Relic & Plain Natural Songbird
  const seedLantern = byId.get('c3_eb_relic_ancient_bough_seed_lantern');
  assert.equal(seedLantern.category, 'relic');
  assert.equal(seedLantern.bounds.min.y, 0);
  const relicInst = seedLantern.createInstance();
  assert.ok(relicInst instanceof IsekaiRelicAndGuildArtifactBase);
  assert.equal(relicInst.requiredGuildPlateRank, 'S');
  assert.equal(relicInst.canEquipWithGuildPlate('A', true).allowed, false);
  assert.equal(relicInst.canEquipWithGuildPlate('S', true).allowed, true);
  const appraisal = relicInst.attemptTrueEyeAppraisal({ hasTrueSight: true, arcanaRoll: 24 });
  assert.equal(appraisal.appraised, true);

  const songbird = byId.get('c3_eb_fauna_silver_crest_songbird');
  assert.equal(songbird.category, 'fauna');
  assert.equal(songbird.name, '银冠林莺');
  assert.equal(songbird.bounds.min.y, 0);
  assert.equal(songbird.creatureMeta.plainNamingVerified, true);
  assert.equal(validatePlainNaturalFaunaName(songbird.name).valid, true);
  const birdInst = songbird.createInstance();
  assert.ok(birdInst instanceof NaturalFaunaSizeTierArchetypeBase);
  assert.equal(birdInst.sizeTier, 'tiny_critter');
  assert.equal(birdInst.ecologicalCycleSpec.canPerchInTrees, true);
});

test('registerIntoWorldContentRegistry registers all 12 Concord of the Emerald Bough entries across 5 polymorphic maps', async () => {
  const registry = new WorldContentRegistry();
  const res = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(res.packId, 'pack_c3_culture_concord_emerald_bough');
  assert.equal(res.domain, 'cultures');
  assert.equal(res.registeredCount, 12);
  assert.deepEqual(res.entryIds, EXPECTED_ENTRY_IDS);
  assert.deepEqual(res.byBaseClass, {
    ArchitecturalMassingAndDecayBase: 2,
    PlaceableInteriorFurnishingBase: 2,
    IsekaiRelicAndGuildArtifactBase: 5,
    MonsterCulinaryIngredientAndDishBase: 2,
    NaturalFaunaSizeTierArchetypeBase: 1,
  });

  const counts = registry.getSummaryCounts();
  assert.equal(counts.architecturalMassingArchetypes, 2);
  assert.equal(counts.interiorFurnishings, 2);
  assert.equal(counts.isekaiRelicsAndArtifacts, 5);
  assert.equal(counts.monsterCulinaryEntries, 2);
  assert.equal(counts.naturalFaunaArchetypes, 1);

  const loadScope = new ResourceScope('test_eb_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 12);
  loadScope.dispose();
  assert.equal(loadScope.disposed, true);
});

test('buildVisual(ctx) verifies 6-BFS zero floating voxels on buildings, 1-draw-call dishes, budget compliance, LOD, and leak-free dispose()', () => {
  const scope = new ResourceScope('test_emerald_bough_visuals');

  for (const entry of pack.entries) {
    const catCap = ASSET_BUDGETS[entry.category];
    const handle = entry.buildVisual({ scope, variantSeed: 7, lod: 0 });
    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.isDisposed(), false);

    const s0 = handle.stats;
    assert.ok(
      s0.steppedPrimitives > 0 &&
        s0.steppedPrimitives <= entry.budget.declaredPrimitives &&
        s0.steppedPrimitives <= catCap.maxPrimitives,
      `${entry.id} steppedPrimitives (${s0.steppedPrimitives}) exceeds declared/cap (${entry.budget.declaredPrimitives}/${catCap.maxPrimitives})`
    );
    assert.ok(
      s0.vertexCount > 0 &&
        s0.vertexCount <= entry.budget.declaredVertices &&
        s0.vertexCount <= catCap.maxVertices,
      `${entry.id} vertexCount (${s0.vertexCount}) exceeds declared/cap (${entry.budget.declaredVertices}/${catCap.maxVertices})`
    );
    assert.ok(
      s0.drawCalls >= 1 &&
        s0.drawCalls <= entry.budget.declaredDrawCalls &&
        s0.drawCalls <= catCap.maxDrawCalls,
      `${entry.id} drawCalls (${s0.drawCalls}) exceeds declared/cap (${entry.budget.declaredDrawCalls}/${catCap.maxDrawCalls})`
    );

    if (entry.category === 'building') {
      assert.equal(s0.bounds.min.y, -2.4, `${entry.id} building skirt must ground at y = -2.4m`);
      assert.equal(s0.floatingVoxelCount, 0, `${entry.id} must have 0 floating voxels via 6-neighbor BFS`);
      assert.equal(s0.zeroFloatingVerified, true);
    } else {
      assert.equal(s0.bounds.min.y, 0, `${entry.id} must ground at y = 0m`);
    }

    if (entry.category === 'dish_tableware') {
      assert.equal(s0.drawCalls, 1, `${entry.id} dish_tableware must execute in 1 draw call`);
    }

    // Verify LOD switch & cleanup
    const prevGeo = handle.object3D.children[0].geometry;
    const s1 = handle.setLod(1);
    assert.equal(prevGeo.disposed, true);
    assert.ok(s1.vertexCount <= s0.vertexCount && s1.vertexCount > 0);
    assert.equal(s1.bounds.min.y, entry.category === 'building' ? -2.4 : 0);

    const activeGeos = handle.object3D.children.map((m) => m.geometry);
    handle.dispose();
    handle.dispose();
    assert.equal(handle.isDisposed(), true);
    assert.equal(handle.object3D.disposed, true);
    for (const g of activeGeos) {
      assert.equal(g.disposed, true);
    }
    assert.equal(
      scope.getStats().activeHandles,
      0,
      `Disposing ${entry.id} must leave 0 active handles in ResourceScope`
    );
  }

  scope.dispose();
  assert.equal(scope.getStats().errorsCount, 0);
});
