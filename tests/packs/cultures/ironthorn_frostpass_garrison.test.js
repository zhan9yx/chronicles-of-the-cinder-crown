/**
 * @file tests/packs/cultures/ironthorn_frostpass_garrison.test.js
 * Verification suite for Track C C4-04 (`pack_c4_culture_ironthorn_frostpass_garrison`).
 *
 * Run with:
 *   node --test tests/packs/cultures/ironthorn_frostpass_garrison.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/cultures/ironthorn_frostpass_garrison/index.js';
import { BODY_REGIONS, validateAssetPackDescriptor } from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { WorldContentRegistry } from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/cultures/ironthorn_frostpass_garrison');

const EXPECTED_IDS = [
  'c4_it_bld_frostpass_portcullis_tollgate',
  'c4_it_bld_timber_hotspring_bath_barracks',
  'c4_it_furn_castiron_potbelly_coal_stove',
  'c4_it_furn_halberd_shield_armory_stand',
  'c4_it_garment_bearskin_earflap_ushanka_helm',
  'c4_it_garment_tattered_marchwarden_fur_cloak',
  'c4_it_wep_spiked_ironwood_pavise_shield',
  'c4_it_inst_rawskin_march_wardrum',
  'c4_it_dish_smoked_arctic_char_slate_platter',
  'c4_it_dish_pine_needle_butter_hot_broth',
  'c4_it_faction_frostspine_beacon_patrol',
  'c4_it_mon_rimehide_crag_wendigo_brute',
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

test('pack_c4_culture_ironthorn_frostpass_garrison passes validateAssetPackDescriptor 100%', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c4_culture_ironthorn_frostpass_garrison');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.deepEqual(pack.polityIds, ['marches_ironthorn']);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 12);

  const actualBaseClasses = new Set(pack.entries.map((e) => e.baseClass));
  assert.equal(pack.baseClassesUsed.length, 6);
  assert.deepEqual(new Set(pack.baseClassesUsed), actualBaseClasses);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );

  assert.deepEqual(pack.entries.map((e) => e.id), EXPECTED_IDS);

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'cultures');
    assert.ok(entry.id.startsWith('c4_it_'));
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c4_it_'));
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
  }
});

test('auditPackJsSource scans all JS files in cultures/ironthorn_frostpass_garrison with 0 violations', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));

  for (const file of jsFiles) {
    const absPath = path.join(PACK_DIR, file);
    const relFromPacks = `cultures/ironthorn_frostpass_garrison/${file}`;
    const repoRelPath = `src/content/packs/cultures/ironthorn_frostpass_garrison/${file}`;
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

test('registerIntoWorldContentRegistry dispatches all 12 entries across all 6 polymorphic base classes', () => {
  const registry = new WorldContentRegistry();
  const res = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(res.packId, 'pack_c4_culture_ironthorn_frostpass_garrison');
  assert.equal(res.domain, 'cultures');
  assert.equal(res.registeredCount, 12);

  assert.equal(registry.architecturalMassingArchetypes.size, 2);
  assert.equal(registry.interiorFurnishings.size, 2);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 4);
  assert.equal(registry.monsterCulinaryEntries.size, 2);
  assert.equal(registry.factions.size, 1);
  assert.equal(registry.isekaiMonsterEcologies.size, 1);
});

test('all 12 frostpass garrison buildings, furnishings, garments, weapons, dishes, faction sand-table, and wendigo brute satisfy domain contracts', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));

  // 1-2. Buildings (T_junction & L_wing, bounds.min.y = -2.5, door >= 1.4m)
  for (const [bldId, expectedTopo] of [
    ['c4_it_bld_frostpass_portcullis_tollgate', 'T_junction'],
    ['c4_it_bld_timber_hotspring_bath_barracks', 'L_wing'],
  ]) {
    const entry = byId.get(bldId);
    assert.equal(entry.category, 'building');
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.bounds.min.y, -2.5);
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.4);
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);

    const inst = entry.createInstance();
    assert.equal(inst.massingTopology, expectedTopo);
    const mass = inst.computeMassingSubVolumes(0);
    assert.ok(mass.subVolumeCount >= 2);

    const portal = entry.buildingMeta.portals[0];
    assert.ok(portal.width >= 1.4);
    const doorBox = {
      min: { x: portal.center.x - 0.68, y: 0.02, z: portal.center.z - 0.5 },
      max: { x: portal.center.x + 0.68, y: 2.25, z: portal.center.z + 0.5 },
    };
    for (const col of entry.buildingMeta.colliders) {
      assert.equal(aabbOverlaps(doorBox, col.bounds), false, `Collider ${col.id} blocks doorway`);
    }
  }

  // 3-4. Furnishings (1x1 potbelly coal stove + 2x1 armory stand)
  const stove = byId.get('c4_it_furn_castiron_potbelly_coal_stove');
  assert.equal(stove.bounds.min.y, 0);
  assert.equal(stove.furnishingMeta.functionalSlotType, 'cooking_hearth');
  assert.equal(stove.furnishingMeta.footprintW, 1);
  assert.equal(stove.furnishingMeta.footprintD, 1);
  assert.ok(stove.furnishingMeta.interactionSockets.length >= 1);
  assert.equal(stove.createInstance().canPlaceInPremisesGrid({ gridW: 10, gridD: 10, ceilingH: 3.2 }, 2, 2, 0).allowed, true);

  const armoryStand = byId.get('c4_it_furn_halberd_shield_armory_stand');
  assert.equal(armoryStand.bounds.min.y, 0);
  assert.equal(armoryStand.furnishingMeta.functionalSlotType, 'display_shelf');
  assert.equal(armoryStand.furnishingMeta.footprintW, 2);
  assert.equal(armoryStand.furnishingMeta.footprintD, 1);
  assert.ok(armoryStand.furnishingMeta.interactionSockets.length >= 1);
  assert.equal(armoryStand.createInstance().canPlaceInPremisesGrid({ gridW: 10, gridD: 10, ceilingH: 3.2 }, 2, 2, 0).allowed, true);

  // 5-6. Garments (headwear_hat shellLayer 3 0.032m + cloak_backpiece shellLayer 4 0.064m)
  const ushanka = byId.get('c4_it_garment_bearskin_earflap_ushanka_helm');
  assert.equal(ushanka.bounds.min.y, 0);
  assert.equal(ushanka.garmentMeta.slot, 'headwear_hat');
  assert.equal(ushanka.garmentMeta.shellLayer, 3);
  assert.equal(ushanka.garmentMeta.shellOffsetMeters, 0.032);
  assert.ok(ushanka.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
  assert.equal(ushanka.garmentMeta.dyeChannels.primary, true);
  assert.equal(ushanka.garmentMeta.dyeChannels.secondary, true);

  const cloak = byId.get('c4_it_garment_tattered_marchwarden_fur_cloak');
  assert.equal(cloak.bounds.min.y, 0);
  assert.equal(cloak.garmentMeta.slot, 'cloak_backpiece');
  assert.equal(cloak.garmentMeta.shellLayer, 4);
  assert.equal(cloak.garmentMeta.shellOffsetMeters, 0.064);
  assert.ok(cloak.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
  assert.equal(cloak.garmentMeta.dyeChannels.primary, true);
  assert.equal(cloak.garmentMeta.dyeChannels.secondary, true);

  // 7-8. Weapon & Wardrum (unit-quaternion attachmentProfile)
  const pavise = byId.get('c4_it_wep_spiked_ironwood_pavise_shield');
  assert.equal(pavise.bounds.min.y, 0);
  assert.equal(pavise.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(pavise.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(pavise.attachmentProfile.stowSocket, 'back.high');
  assertUnitQuaternion(pavise.attachmentProfile.primaryGrip.rotation, 'pavise.primaryGrip');
  assertUnitQuaternion(pavise.attachmentProfile.secondaryGrip.rotation, 'pavise.secondaryGrip');
  assertUnitQuaternion(pavise.attachmentProfile.stowGrip.rotation, 'pavise.stowGrip');

  const wardrum = byId.get('c4_it_inst_rawskin_march_wardrum');
  assert.equal(wardrum.bounds.min.y, 0);
  assert.equal(wardrum.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(wardrum.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(wardrum.attachmentProfile.stowSocket, 'back.low');
  assertUnitQuaternion(wardrum.attachmentProfile.primaryGrip.rotation, 'wardrum.primaryGrip');
  assertUnitQuaternion(wardrum.attachmentProfile.secondaryGrip.rotation, 'wardrum.secondaryGrip');
  assertUnitQuaternion(wardrum.attachmentProfile.stowGrip.rotation, 'wardrum.stowGrip');

  // 9-10. Dishes & Tableware (declaredDrawCalls === 1)
  for (const dishId of [
    'c4_it_dish_smoked_arctic_char_slate_platter',
    'c4_it_dish_pine_needle_butter_hot_broth',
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

  // 11. Faction Territory Sand-Table Prop
  const sandTable = byId.get('c4_it_faction_frostspine_beacon_patrol');
  assert.equal(sandTable.category, 'prop');
  assert.equal(sandTable.baseClass, 'FactionTerritoryBase');
  assert.equal(sandTable.bounds.min.y, 0);
  const factionInst = sandTable.createInstance();
  assert.equal(factionInst.containsWorldPoint(-320, -410), true);
  assert.ok(factionInst.patrolRoutes.length >= 1);

  // 12. Frost-Crag Wendigo Brute (AC 16, fire weakness & harvestable culinary anatomy)
  const wendigoEntry = byId.get('c4_it_mon_rimehide_crag_wendigo_brute');
  assert.equal(wendigoEntry.category, 'creature');
  assert.equal(wendigoEntry.baseClass, 'IsekaiMonsterEcologyArchetypeBase');
  assert.equal(wendigoEntry.bounds.min.y, 0);
  assert.equal(wendigoEntry.creatureMeta.plainNamingVerified, true);

  const wendigo = wendigoEntry.createInstance();
  assert.equal(wendigo.combatStats.ac, 16);
  const fireCheck = wendigo.evaluateEcologicalWeaknessTrigger({ element: 'fire', skillRoll: 16 });
  assert.equal(fireCheck.triggered, true);
  assert.equal(fireCheck.allChecksPassed, true);
  assert.ok(fireCheck.effectiveDamageMultiplier >= 1.6);

  const harvest = wendigo.getHarvestableCulinaryParts(16, { usedEcologicalWeakness: true });
  assert.ok(harvest.totalPartsCount >= 3);
  assert.equal(harvest.magicStoneDrop.intact, true);
});

test('buildVisual produces 0-floating-voxel greedy micro-voxel meshes within budgets across all 12 assets', () => {
  const scope = new ResourceScope('test_frostpass_garrison');

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ scope, variantSeed: 13 });
    assert.equal(handle.assetId, entry.id);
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
        variantSeed: 31,
      });
      assert.equal(ruinedHandle.object3D.voxelStats.floatingVoxelCount, 0);
      assert.equal(ruinedHandle.object3D.voxelStats.zeroFloatingVoxelsVerified, true);
    }
  }

  const report = scope.dispose();
  assert.equal(report.errors.length, 0);
  assert.equal(scope.disposed, true);
});
