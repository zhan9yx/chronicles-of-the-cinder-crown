/**
 * @file tests/packs/cultures/marches_ironthorn.test.js
 * Verification suite for Track C C3-04 (`pack_c3_culture_marches_ironthorn`).
 *
 * Run with:
 *   node --test tests/packs/cultures/marches_ironthorn.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/cultures/marches_ironthorn/index.js';
import { BODY_REGIONS, validateAssetPackDescriptor } from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { WorldContentRegistry } from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/cultures/marches_ironthorn');

const EXPECTED_IDS = [
  'c3_it_bld_crenellated_signal_watchhouse',
  'c3_it_bld_smoked_larch_pelt_storehouse',
  'c3_it_furn_ironbound_pine_feast_bench_table',
  'c3_it_furn_wolfpelt_bunk_alcove_bed',
  'c3_it_garment_frostwolf_collar_greatcoat',
  'c3_it_garment_ironthorn_brigandine_greaves',
  'c3_it_wep_blackiron_bearded_halberd',
  'c3_it_inst_antler_bowed_tagelharpa',
  'c3_it_dish_juniper_venison_iron_cauldron',
  'c3_it_dish_spiced_rye_firewater_horn_cup',
  'c3_it_relic_unyielding_bastion_iron_seal',
  'c3_it_pet_frostspine_watch_mastiff',
];

function aabbOverlaps(a, b) {
  return (
    a.min.x < b.max.x &&
    a.max.x > b.min.x &&
    a.min.y < b.max.y &&
    a.max.y > b.min.y &&
    a.min.z < b.max.z &&
    a.max.z > b.min.z
  );
}

function assertUnitQuaternion(q, label) {
  assert.ok(q && typeof q === 'object', `Missing quaternion on ${label}`);
  const norm = Math.hypot(q.x, q.y, q.z, q.w);
  assert.ok(Math.abs(norm - 1.0) < 1e-6, `Expected unit quaternion on ${label}, norm=${norm}`);
}

test('pack_c3_culture_marches_ironthorn passes validateAssetPackDescriptor 100%', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c3_culture_marches_ironthorn');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.deepEqual(pack.polityIds, ['marches_ironthorn']);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 12);

  const usedSet = new Set(pack.entries.map((e) => e.baseClass));
  assert.deepEqual(new Set(pack.baseClassesUsed), usedSet);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );

  assert.deepEqual(pack.entries.map((e) => e.id), EXPECTED_IDS);

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'cultures');
    assert.ok(entry.id.startsWith('c3_it_'));
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c3_it_'));
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
  }
});

test('auditPackJsSource scans all JS files in cultures/marches_ironthorn with 0 violations', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));

  for (const file of jsFiles) {
    const absPath = path.join(PACK_DIR, file);
    const relFromPacks = `cultures/marches_ironthorn/${file}`;
    const repoRelPath = `src/content/packs/cultures/marches_ironthorn/${file}`;
    const source = fs.readFileSync(absPath, 'utf8');
    const violations = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      violations,
      [],
      `Expected 0 hygiene/isolation violations in ${repoRelPath}, got: ${JSON.stringify(violations)}`
    );
  }
});

test('registerIntoWorldContentRegistry dispatches all 12 entries across all 5 polymorphic base classes', () => {
  const registry = new WorldContentRegistry();
  const res = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(res.packId, 'pack_c3_culture_marches_ironthorn');
  assert.equal(res.domain, 'cultures');
  assert.equal(res.registeredCount, 12);

  assert.equal(registry.architecturalMassingArchetypes.size, 2);
  assert.equal(registry.interiorFurnishings.size, 2);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 5);
  assert.equal(registry.monsterCulinaryEntries.size, 2);
  assert.equal(registry.tameablePetArchetypes.size, 1);
});

test('buildings, furnishings, garments, weapons/instruments, dishes, A-rank relic, and mastiff satisfy cultural specs', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));

  // 1-2. Buildings
  for (const [bldId, expectedTopo] of [
    ['c3_it_bld_crenellated_signal_watchhouse', 'turret_gable'],
    ['c3_it_bld_smoked_larch_pelt_storehouse', 'lean_to_shed'],
  ]) {
    const entry = byId.get(bldId);
    assert.equal(entry.category, 'building');
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.bounds.min.y, -2.5);
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.35);
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);

    const inst = entry.createInstance();
    assert.equal(inst.massingTopology, expectedTopo);
    const mass = inst.computeMassingSubVolumes(0);
    assert.ok(mass.subVolumeCount >= 2);

    const portal = entry.buildingMeta.portals[0];
    assert.ok(portal.width >= 1.35);
    const doorBox = {
      min: { x: portal.center.x - 0.65, y: 0.02, z: portal.center.z - 0.5 },
      max: { x: portal.center.x + 0.65, y: 2.25, z: portal.center.z + 0.5 },
    };
    for (const col of entry.buildingMeta.colliders) {
      assert.equal(aabbOverlaps(doorBox, col.bounds), false, `Collider ${col.id} blocks doorway`);
    }
  }

  // 3-4. Furnishings
  const feastTable = byId.get('c3_it_furn_ironbound_pine_feast_bench_table');
  assert.equal(feastTable.bounds.min.y, 0);
  assert.equal(feastTable.furnishingMeta.functionalSlotType, 'dining_table');
  assert.equal(feastTable.furnishingMeta.footprintW, 3);
  assert.equal(feastTable.furnishingMeta.footprintD, 2);
  assert.equal(feastTable.furnishingMeta.interactionSockets.length, 4);
  assert.equal(feastTable.createInstance().canPlaceInPremisesGrid({ gridW: 10, gridD: 10, ceilingH: 3.2 }, 2, 2, 0).allowed, true);

  const wolfBunk = byId.get('c3_it_furn_wolfpelt_bunk_alcove_bed');
  assert.equal(wolfBunk.bounds.min.y, 0);
  assert.equal(wolfBunk.furnishingMeta.functionalSlotType, 'bed_rest');
  assert.equal(wolfBunk.furnishingMeta.footprintW, 2);
  assert.equal(wolfBunk.furnishingMeta.footprintD, 3);
  assert.ok(wolfBunk.furnishingMeta.interactionSockets.length >= 2);
  assert.equal(wolfBunk.createInstance().canPlaceInPremisesGrid({ gridW: 10, gridD: 10, ceilingH: 3.2 }, 2, 2, 0).allowed, true);

  // 5-6. Garments
  const coat = byId.get('c3_it_garment_frostwolf_collar_greatcoat');
  assert.equal(coat.bounds.min.y, 0);
  assert.equal(coat.garmentMeta.slot, 'upper_outfit');
  assert.equal(coat.garmentMeta.shellLayer, 3);
  assert.equal(coat.garmentMeta.shellOffsetMeters, 0.04);
  assert.ok(coat.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
  assert.equal(coat.garmentMeta.dyeChannels.primary, true);
  assert.equal(coat.garmentMeta.dyeChannels.secondary, true);

  const greaves = byId.get('c3_it_garment_ironthorn_brigandine_greaves');
  assert.equal(greaves.bounds.min.y, 0);
  assert.equal(greaves.garmentMeta.slot, 'lower_outfit');
  assert.equal(greaves.garmentMeta.shellLayer, 3);
  assert.equal(greaves.garmentMeta.shellOffsetMeters, 0.032);
  assert.ok(greaves.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
  assert.equal(greaves.garmentMeta.dyeChannels.primary, true);
  assert.equal(greaves.garmentMeta.dyeChannels.secondary, true);

  // 7-8. Weapon & Instrument attachmentProfile + unit quaternion
  const halberd = byId.get('c3_it_wep_blackiron_bearded_halberd');
  assert.equal(halberd.bounds.min.y, 0);
  assert.equal(halberd.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(halberd.attachmentProfile.secondarySocket, 'grip.L');
  assert.equal(halberd.attachmentProfile.stowSocket, 'back.high');
  assertUnitQuaternion(halberd.attachmentProfile.primaryGrip.rotation, 'halberd.primaryGrip');
  assertUnitQuaternion(halberd.attachmentProfile.secondaryGrip.rotation, 'halberd.secondaryGrip');
  assertUnitQuaternion(halberd.attachmentProfile.stowGrip.rotation, 'halberd.stowGrip');

  const tagelharpa = byId.get('c3_it_inst_antler_bowed_tagelharpa');
  assert.equal(tagelharpa.bounds.min.y, 0);
  assert.equal(tagelharpa.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(tagelharpa.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(tagelharpa.attachmentProfile.stowSocket, 'back.low');
  assertUnitQuaternion(tagelharpa.attachmentProfile.primaryGrip.rotation, 'tagelharpa.primaryGrip');
  assertUnitQuaternion(tagelharpa.attachmentProfile.secondaryGrip.rotation, 'tagelharpa.secondaryGrip');
  assertUnitQuaternion(tagelharpa.attachmentProfile.stowGrip.rotation, 'tagelharpa.stowGrip');

  // 9-10. Dishes & Tableware (declaredDrawCalls === 1)
  for (const dishId of [
    'c3_it_dish_juniper_venison_iron_cauldron',
    'c3_it_dish_spiced_rye_firewater_horn_cup',
  ]) {
    const dishEntry = byId.get(dishId);
    assert.equal(dishEntry.bounds.min.y, 0);
    assert.equal(dishEntry.budget.declaredDrawCalls, 1);
    const dishInst = dishEntry.createInstance();
    assert.equal(dishInst.entryKind, 'dish');
    const cook = dishInst.evaluatePrepAndCookingOutcome(16, { chefSkillBonus: 2 });
    assert.equal(cook.safeToEat, true);
    assert.ok(cook.effectiveNutrition.resistancesGranted.includes('cold'));
  }

  // 11. Rank-A Relic
  const seal = byId.get('c3_it_relic_unyielding_bastion_iron_seal');
  assert.equal(seal.bounds.min.y, 0);
  const sealInst = seal.createInstance();
  assert.equal(sealInst.requiredGuildPlateRank, 'A');
  assert.equal(sealInst.canEquipWithGuildPlate('C', true).allowed, false);
  assert.equal(sealInst.canEquipWithGuildPlate('A', true).allowed, true);
  assert.equal(sealInst.attemptTrueEyeAppraisal({ arcanaRoll: 20 }).appraised, true);

  // 12. Companion Mastiff (0 numeric affinity leak)
  const mastiffEntry = byId.get('c3_it_pet_frostspine_watch_mastiff');
  assert.equal(mastiffEntry.name, '北境巡防獒犬');
  assert.equal(mastiffEntry.bounds.min.y, 0);
  assert.equal(mastiffEntry.creatureMeta.plainNamingVerified, true);
  const mastiff = mastiffEntry.createInstance();
  assert.equal(mastiff.validatePlainNamingContract().valid, true);
  const feedRes = mastiff.evaluateFeedingInteraction('venison_marrow_shank', 60);
  assert.equal(feedRes.demeanorTag, 'belly_roll_trust');
  assert.equal(feedRes.exposesRawAffinityNumber, false);
  for (const k of Object.keys(feedRes)) {
    assert.notEqual(typeof feedRes[k], 'number', `Numeric leak "${k}" on mastiff feeding result`);
  }
});

test('buildVisual produces 0-floating-voxel greedy micro-voxel meshes within budgets across all 12 assets', () => {
  const scope = new ResourceScope('test_ironthorn_culture');

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ scope, variantSeed: 11 });
    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.object3D.voxelStats.hasBakedAO, true);
    assert.equal(handle.object3D.voxelStats.floatingVoxelCount, 0);
    assert.equal(handle.object3D.voxelStats.zeroFloatingVoxelsVerified, true);
    assert.equal(handle.object3D.mesh.usesSmoothPrimitives, false);
    assert.ok(
      handle.object3D.mesh.totalVertices > 0 &&
        handle.object3D.mesh.totalVertices <= entry.budget.declaredVertices,
      `${entry.id} vertices (${handle.object3D.mesh.totalVertices}) exceed declared (${entry.budget.declaredVertices})`
    );
    assert.ok(
      handle.object3D.mesh.drawCallCount >= 1 &&
        handle.object3D.mesh.drawCallCount <= entry.budget.declaredDrawCalls,
      `${entry.id} drawCalls (${handle.object3D.mesh.drawCallCount}) exceed declared (${entry.budget.declaredDrawCalls})`
    );

    if (entry.category === 'building') {
      const ruinedHandle = entry.buildVisual({
        scope,
        prosperityState: 'ruined',
        variantSeed: 29,
      });
      assert.equal(ruinedHandle.object3D.voxelStats.floatingVoxelCount, 0);
      assert.equal(ruinedHandle.object3D.voxelStats.zeroFloatingVoxelsVerified, true);
    }
  }

  const report = scope.dispose();
  assert.equal(report.errors.length, 0);
  assert.equal(scope.disposed, true);
});
