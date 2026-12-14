/**
 * @file tests/packs/cultures/clockwork_grand_orrery_foundry.test.js
 * Verification suite for Track C4-09 (Resculpt Wave R2-10h1) `pack_c4_culture_clockwork_grand_orrery_foundry`
 * (`domain: 'cultures'`, `polityIds: ['neutral_clockwork_relic_expedition']`):
 *   1. Contract & budget validation (`validateAssetPackDescriptor` & `validateAssetEntryDescriptor`)
 *   2. Static source hygiene & import isolation (`auditPackJsSource` across all pack files = 0 violations)
 *   3. Polymorphic registration (`registerIntoWorldContentRegistry` -> 12 cultural entries across 7 base classes)
 *   4. Cross-category polymorphic semantics (stepped-octagonal copper-dome rotunda min.y -2.6,
 *      68 GP/wk leasable tinker shop min.y -2.2 with 0 affinity number leak, 2x1 lathe & punchcard chest,
 *      dual-dye monocle & oilcloth coat, unit-quat halberd rod & hurdy-gurdy lute, 1-draw-call waffle & milk tea,
 *      plain-named '白鼬' companion with 0 affinity leak, 3-stage branching decryption quest)
 *   5. V2 `VoxelCraftKernel` baked-AO micro-voxel `buildVisual(ctx)` bounds, draw-call/vertex budgets & zero-leak `dispose()`
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  validateAssetEntryDescriptor,
  validateAssetPackDescriptor,
  validateBodyProfile,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  LeasablePremisesArchetypeBase,
  PlaceableInteriorFurnishingBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  TameablePetArchetypeBase,
  QuestChainGraphBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import defaultPack, {
  pack,
} from '../../../src/content/packs/cultures/clockwork_grand_orrery_foundry/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/cultures/clockwork_grand_orrery_foundry'
);

const EXPECTED_12_IDS = [
  'c4_cw_bld_grand_brass_orrery_rotunda',
  'c4_cw_prem_chronometer_lens_tinker_shop',
  'c4_cw_furn_pedal_gear_precision_lathe',
  'c4_cw_furn_punchcard_catalog_filing_chest',
  'c4_cw_garment_flip_loupe_artificer_monocle',
  'c4_cw_garment_oilcloth_gear_pocket_coat',
  'c4_cw_wep_telescopic_surveyor_halberd_rod',
  'c4_cw_inst_handcrank_hurdy_gurdy_lute',
  'c4_cw_dish_cogwheel_waffle_berry_brass_plate',
  'c4_cw_dish_vacuum_flask_earl_grey_milk_tea',
  'c4_cw_pet_tame_ferret_pocket_companion',
  'c4_cw_quest_unsealing_the_sunken_chronograph',
];

function isUnitQuaternion(q) {
  if (!q || typeof q !== 'object') return false;
  const normSq = q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w;
  return Math.abs(normSq - 1.0) < 1e-6;
}

test('pack_c4_culture_clockwork_grand_orrery_foundry exports canonical cultures metadata and passes validateAssetPackDescriptor', () => {
  assert.strictEqual(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c4_culture_clockwork_grand_orrery_foundry');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.deepEqual(pack.polityIds, ['neutral_clockwork_relic_expedition']);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 12);

  const expectedBaseClasses = [
    'ArchitecturalBuildingBase',
    'LeasablePremisesArchetypeBase',
    'PlaceableInteriorFurnishingBase',
    'IsekaiRelicAndGuildArtifactBase',
    'MonsterCulinaryIngredientAndDishBase',
    'TameablePetArchetypeBase',
    'QuestChainGraphBase',
  ];
  assert.deepEqual(pack.baseClassesUsed, expectedBaseClasses);
  const usedSet = new Set(pack.entries.map((e) => e.baseClass));
  assert.equal(usedSet.size, expectedBaseClasses.length);
  for (const cls of expectedBaseClasses) {
    assert.equal(usedSet.has(cls), true, `Missing baseClass ${cls}`);
  }

  const packVal = validateAssetPackDescriptor(pack);
  assert.equal(packVal.ok, true, JSON.stringify(packVal.errors, null, 2));
  assert.equal(packVal.errors.length, 0);

  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_12_IDS
  );

  const seenRecipes = new Set();
  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'cultures');
    assert.ok(entry.id.startsWith('c4_cw_'), `Asset id must start with c4_cw_: ${entry.id}`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c4_cw_'),
      `iconRecipe.recipeId must start with icon_c4_cw_: ${entry.iconRecipe.recipeId}`
    );
    assert.equal(seenRecipes.has(entry.iconRecipe.recipeId), false);
    seenRecipes.add(entry.iconRecipe.recipeId);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
    const entryVal = validateAssetEntryDescriptor(entry, entry.id);
    assert.equal(entryVal.ok, true, JSON.stringify(entryVal.errors, null, 2));
  }
});

test('auditPackJsSource scans every JS module in cultures/clockwork_grand_orrery_foundry with 0 violations', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(files.includes('index.js'));
  assert.equal(files.length, 4);

  for (const fileName of files) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `cultures/clockwork_grand_orrery_foundry/${fileName}`;
    const repoRelPath = `src/content/packs/cultures/clockwork_grand_orrery_foundry/${fileName}`;

    const hygiene = validateTextHygiene(source, relFromPacks);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `Middle dot forbidden in ${relFromPacks}`);

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(errors, [], `Violations in ${relFromPacks}: ${JSON.stringify(errors, null, 2)}`);
  }
});

test('registerIntoWorldContentRegistry registers all 12 Orrery & Chronometer cultural assets into WorldContentRegistry', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c4_culture_clockwork_grand_orrery_foundry');
  assert.equal(report.domain, 'cultures');
  assert.equal(report.registeredCount, 12);
  assert.deepEqual(report.byBaseClass, {
    ArchitecturalBuildingBase: 1,
    LeasablePremisesArchetypeBase: 1,
    PlaceableInteriorFurnishingBase: 2,
    IsekaiRelicAndGuildArtifactBase: 4,
    MonsterCulinaryIngredientAndDishBase: 2,
    TameablePetArchetypeBase: 1,
    QuestChainGraphBase: 1,
  });

  assert.equal(registry.buildingArchetypes.size, 1);
  assert.equal(registry.leasablePremisesArchetypes.size, 1);
  assert.equal(registry.interiorFurnishings.size, 2);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 4);
  assert.equal(registry.monsterCulinaryEntries.size, 2);
  assert.equal(registry.tameablePetArchetypes.size, 1);
  assert.equal(registry.questChains.size, 1);

  const registryDirect = new WorldContentRegistry();
  assert.equal(pack.registerInto(registryDirect), 12);
  assert.equal(registryDirect.tameablePetArchetypes.size, 1);
  assert.equal(registryDirect.questChains.size, 1);

  const scope = new ResourceScope('test_c4_cw_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 12);
  scope.dispose();
});

test('cross-category polymorphic contracts: rotunda, 68 GP/wk tinker shop, 2x1 lathe & chest, attire, tools, 1-DC dishes, plain-named 白鼬 & 3-stage quest', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));

  // 1A. Grand Brass Orrery Rotunda (`ArchitecturalBuildingBase`, min.y === -2.6, doorClearWidthM >= 1.6)
  const rotundaEntry = byId.get('c4_cw_bld_grand_brass_orrery_rotunda');
  assert.equal(rotundaEntry.allowSubmergedBelowZero, true);
  assert.equal(rotundaEntry.bounds.min.y, -2.6);
  assert.ok(rotundaEntry.buildingMeta.doorClearWidthM >= 1.6);
  assert.ok(rotundaEntry.buildingMeta.doorClearHeightM >= 2.2);
  assert.ok(rotundaEntry.buildingMeta.rooms.length >= 1);
  assert.ok(rotundaEntry.buildingMeta.portals.length >= 1);
  assert.equal(rotundaEntry.buildingMeta.zeroFloatingVoxelsVerified, true);
  const rotundaInst = rotundaEntry.createInstance();
  assert.ok(rotundaInst instanceof ArchitecturalBuildingBase);
  assert.ok(rotundaInst.stories >= 2);
  assert.equal(typeof ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels, 'function');

  // 1B. Leasable Chronometer & Lens Tinker Shop (`LeasablePremisesArchetypeBase`, min.y === -2.2, door >= 1.6, 68 GP/wk, 0 affinity leak)
  const shopEntry = byId.get('c4_cw_prem_chronometer_lens_tinker_shop');
  assert.equal(shopEntry.allowSubmergedBelowZero, true);
  assert.equal(shopEntry.bounds.min.y, -2.2);
  assert.ok(shopEntry.buildingMeta.doorClearWidthM >= 1.6);
  assert.equal(shopEntry.buildingMeta.zeroFloatingVoxelsVerified, true);
  const shopInst = shopEntry.createInstance();
  assert.ok(shopInst instanceof LeasablePremisesArchetypeBase);
  assert.equal(shopInst.leaseEconomySpec.weeklyRentGp, 68);
  const vacantSign = shopInst.resolveSignboardWorldState(
    { x: 10, y: 0, z: -4, rotationY: 0 },
    { isLeased: false }
  );
  assert.equal(vacantSign.isLeased, false);
  assert.equal(vacantSign.weeklyRentGp, 68);
  const leasedSign = shopInst.resolveSignboardWorldState(
    { x: 10, y: 0, z: -4, rotationY: 0 },
    { isLeased: true, customShopNameZh: '精密游丝透镜坊' }
  );
  assert.equal(leasedSign.isLeased, true);
  assert.equal(leasedSign.displayPlaqueZh, '精密游丝透镜坊');
  const leaseQuote = shopInst.evaluateLeaseTerms({ weeks: 2, landlordHiddenAffinity: 88 });
  assert.equal(leaseQuote.exposesRawAffinityNumber, false);
  assert.equal(leaseQuote.depositWaived, true);
  assert.equal('landlordHiddenAffinity' in leaseQuote, false);

  // 2. Furnishings (2x1 workbench_anvil lathe & 2x1 storage_chest punchcard cabinet)
  const latheEntry = byId.get('c4_cw_furn_pedal_gear_precision_lathe');
  const chestEntry = byId.get('c4_cw_furn_punchcard_catalog_filing_chest');
  assert.equal(latheEntry.bounds.min.y, 0);
  assert.equal(latheEntry.furnishingMeta.functionalSlotType, 'workbench_anvil');
  assert.equal(latheEntry.furnishingMeta.footprintW, 2);
  assert.equal(latheEntry.furnishingMeta.footprintD, 1);
  assert.ok(latheEntry.furnishingMeta.interactionSockets.length >= 1);

  assert.equal(chestEntry.bounds.min.y, 0);
  assert.equal(chestEntry.furnishingMeta.functionalSlotType, 'storage_chest');
  assert.equal(chestEntry.furnishingMeta.footprintW, 2);
  assert.equal(chestEntry.furnishingMeta.footprintD, 1);
  assert.ok(chestEntry.furnishingMeta.interactionSockets.length >= 1);

  const latheInst = latheEntry.createInstance();
  assert.ok(latheInst instanceof PlaceableInteriorFurnishingBase);
  const rotFoot = latheInst.getRotatedFootprintBox(1, 3, 90);
  assert.equal(rotFoot.spanW, 1);
  assert.equal(rotFoot.spanD, 2);

  // 3. Garments (`face_accessory` layer 3 @ 0.034m & `cloak_backpiece` layer 4 @ 0.058m, dual-dye)
  const monocleEntry = byId.get('c4_cw_garment_flip_loupe_artificer_monocle');
  const coatEntry = byId.get('c4_cw_garment_oilcloth_gear_pocket_coat');
  assert.equal(monocleEntry.bounds.min.y, 0);
  assert.equal(monocleEntry.garmentMeta.slot, 'face_accessory');
  assert.equal(monocleEntry.garmentMeta.shellLayer, 3);
  assert.equal(monocleEntry.garmentMeta.shellOffsetMeters, 0.034);
  assert.equal(monocleEntry.garmentMeta.dyeChannels.primary, true);
  assert.equal(monocleEntry.garmentMeta.dyeChannels.secondary, true);
  assert.ok(monocleEntry.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));

  assert.equal(coatEntry.bounds.min.y, 0);
  assert.equal(coatEntry.garmentMeta.slot, 'cloak_backpiece');
  assert.equal(coatEntry.garmentMeta.shellLayer, 4);
  assert.equal(coatEntry.garmentMeta.shellOffsetMeters, 0.058);
  assert.equal(coatEntry.garmentMeta.dyeChannels.primary, true);
  assert.equal(coatEntry.garmentMeta.dyeChannels.secondary, true);
  assert.ok(coatEntry.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));

  // 4. Weapon/Tool & Instrument (`attachmentProfile` unit quaternions)
  const rodEntry = byId.get('c4_cw_wep_telescopic_surveyor_halberd_rod');
  const luteEntry = byId.get('c4_cw_inst_handcrank_hurdy_gurdy_lute');
  assert.equal(rodEntry.bounds.min.y, 0);
  assert.equal(rodEntry.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(rodEntry.attachmentProfile.secondarySocket, 'grip.L');
  assert.equal(rodEntry.attachmentProfile.stowSocket, 'back.high');
  assert.equal(isUnitQuaternion(rodEntry.attachmentProfile.primaryGrip.rotation), true);
  assert.equal(isUnitQuaternion(rodEntry.attachmentProfile.secondaryGrip.rotation), true);
  assert.equal(isUnitQuaternion(rodEntry.attachmentProfile.stowGrip.rotation), true);

  assert.equal(luteEntry.bounds.min.y, 0);
  assert.equal(luteEntry.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(luteEntry.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(luteEntry.attachmentProfile.stowSocket, 'back.low');
  assert.equal(isUnitQuaternion(luteEntry.attachmentProfile.primaryGrip.rotation), true);
  assert.equal(isUnitQuaternion(luteEntry.attachmentProfile.secondaryGrip.rotation), true);
  assert.equal(isUnitQuaternion(luteEntry.attachmentProfile.stowGrip.rotation), true);
  assert.ok(rodEntry.createInstance() instanceof IsekaiRelicAndGuildArtifactBase);

  // 5. Culinary Dishes (`dish_tableware`, `declaredDrawCalls === 1`, `bounds.min.y === 0`)
  for (const dishId of [
    'c4_cw_dish_cogwheel_waffle_berry_brass_plate',
    'c4_cw_dish_vacuum_flask_earl_grey_milk_tea',
  ]) {
    const dishEntry = byId.get(dishId);
    assert.equal(dishEntry.bounds.min.y, 0);
    assert.equal(dishEntry.budget.declaredDrawCalls, 1);
    const dishInst = dishEntry.createInstance();
    assert.ok(dishInst instanceof MonsterCulinaryIngredientAndDishBase);
    assert.equal(dishInst.entryKind, 'dish');
    const cooked = dishInst.evaluatePrepAndCookingOutcome(17, { chefSkillBonus: 3 });
    assert.equal(cooked.safeToEat, true);
  }

  // 6A. Tame Ferret Pocket Companion (`TameablePetArchetypeBase`, strictly plain name '白鼬', 0 affinity leak)
  const ferretEntry = byId.get('c4_cw_pet_tame_ferret_pocket_companion');
  assert.equal(ferretEntry.bounds.min.y, 0);
  assert.equal(ferretEntry.name, '白鼬');
  assert.equal(ferretEntry.creatureMeta.plainNamingVerified, true);
  assert.equal(validateBodyProfile(ferretEntry.creatureMeta.bodyProfile).ok, true);
  const ferretInst = ferretEntry.createInstance();
  assert.ok(ferretInst instanceof TameablePetArchetypeBase);
  assert.equal(ferretInst.name, '白鼬');
  const namingCheck = ferretInst.validatePlainNamingContract();
  assert.equal(namingCheck.valid, true, JSON.stringify(namingCheck));
  const demeanor = ferretInst.resolveVisibleDemeanor(82);
  assert.equal(demeanor.exposesRawAffinityNumber, false);
  assert.equal(demeanor.demeanorTag, 'belly_roll_trust');
  assert.equal('bond' in demeanor, false);
  const feedRes = ferretInst.evaluateFeedingInteraction('boiled_quail_egg', 40);
  assert.equal(feedRes.acceptedBait, true);
  assert.equal(feedRes.isFavoriteBait, true);
  assert.equal(feedRes.exposesRawAffinityNumber, false);
  const shopKeep = ferretInst.evaluatePremisesHousekeepingEffect({
    internalLatentBond: 78,
    hasPetBed: true,
  });
  assert.equal(shopKeep.activeOnPremises, true);
  assert.ok(shopKeep.spoilageReductionPct > 0.7);

  // 6B. Three-Stage Decryption Quest (`QuestChainGraphBase`, 《沉没古天文钟擒纵复原考》)
  const questEntry = byId.get('c4_cw_quest_unsealing_the_sunken_chronograph');
  assert.equal(questEntry.bounds.min.y, 0);
  assert.equal(questEntry.category, 'prop');
  const questInst = questEntry.createInstance();
  assert.ok(questInst instanceof QuestChainGraphBase);
  assert.equal(questInst.stages.length, 3);
  assert.equal(questInst.startStageId, 'stage_1_cipher_box');
  const stage2 = questInst.getStage('stage_2_drowned_pendulum_vault');
  assert.ok(stage2 && Array.isArray(stage2.branches) && stage2.branches.length === 2);
  const stage3 = questInst.getStage('stage_3_orrery_synod_verdict');
  assert.ok(stage3 && Array.isArray(stage3.resolutions) && stage3.resolutions.length === 2);
});

test('all 12 Orrery & Chronometer entries build V2 VoxelCraftKernel baked-AO meshes within strict draw-call/vertex budgets and dispose cleanly', () => {
  const expectedMinYById = {
    c4_cw_bld_grand_brass_orrery_rotunda: -2.6,
    c4_cw_prem_chronometer_lens_tinker_shop: -2.2,
  };

  for (const entry of pack.entries) {
    const catCap = ASSET_BUDGETS[entry.category];
    const scope = new ResourceScope(`scope_${entry.id}`);

    const handle = entry.buildVisual({
      scope,
      prosperityState: 'flourishing',
      variantSeed: 17,
    });
    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);

    const group = handle.object3D;
    assert.ok(group && group.isObject3D === true);
    assert.equal(group.craftTier, 'v2_sculpted');
    assert.ok(group.children.length >= 1);
    assert.ok(group.userData.solidVoxelCount > 0);
    assert.ok(group.userData.quadCount > 0);
    assert.ok(group.userData.vertexCount > 0);
    assert.equal(group.userData.hasBakedAO, true);

    assert.ok(
      group.userData.vertexCount <= entry.budget.declaredVertices &&
        group.userData.vertexCount <= catCap.maxVertices,
      `${entry.id} vertexCount ${group.userData.vertexCount} exceeds budget ${entry.budget.declaredVertices} / cap ${catCap.maxVertices}`
    );
    assert.ok(
      group.userData.drawCalls <= entry.budget.declaredDrawCalls &&
        group.userData.drawCalls <= catCap.maxDrawCalls,
      `${entry.id} drawCalls ${group.userData.drawCalls} exceeds budget ${entry.budget.declaredDrawCalls} / cap ${catCap.maxDrawCalls}`
    );

    if (entry.category === 'dish_tableware') {
      assert.equal(group.userData.drawCalls, 1);
      assert.ok(group.userData.vertexCount >= 420 && group.userData.vertexCount <= 2200);
    }
    if (entry.category === 'pet') {
      assert.ok(group.userData.vertexCount >= 1600 && group.userData.vertexCount <= 5400);
    }

    let actualMinY = Infinity;
    let actualMaxY = -Infinity;
    for (const child of group.children) {
      assert.equal(child.isMesh, true);
      child.geometry.computeBoundingBox();
      actualMinY = Math.min(actualMinY, child.geometry.boundingBox.min.y);
      actualMaxY = Math.max(actualMaxY, child.geometry.boundingBox.max.y);
    }

    const targetMinY = expectedMinYById[entry.id] ?? 0;
    assert.ok(
      Math.abs(actualMinY - targetMinY) <= 1e-4,
      `${entry.id} actualMinY (${actualMinY}) must equal ${targetMinY}`
    );
    assert.ok(actualMaxY > 0.12);

    assert.ok(scope.getStats().activeHandles >= 2);
    handle.dispose();
    handle.dispose();
    assert.equal(group.userData.disposed, true);
    assert.equal(group.children.length, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(scope.getStats().totalEstimatedGpuBytes, 0);
    assert.equal(scope.getStats().errorsCount, 0);
    scope.dispose();
  }
});
