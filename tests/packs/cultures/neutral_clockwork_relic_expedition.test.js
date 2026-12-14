/**
 * @file tests/packs/cultures/neutral_clockwork_relic_expedition.test.js
 * Verification suite for Track C3-09 `pack_c3_culture_clockwork_relic_expedition`
 * (`domain: 'cultures'`, `polityIds: ['neutral_clockwork_relic_expedition']`):
 *   1. Contract & budget validation (`validateAssetPackDescriptor` & `validateAssetEntryDescriptor`)
 *   2. Static source hygiene & import isolation (`auditPackJsSource` across all pack files = 0 violations)
 *   3. Polymorphic registration (`registerIntoWorldContentRegistry` -> 12 cultural entries across 5 base classes)
 *   4. Cross-category polymorphic semantics (T_junction & turret_gable massing, 3x1/2x1 furnishings,
 *      dual-dye garments, unit-quaternion attachmentProfiles, 1-draw-call dishes, AC-17 automaton, S-rank relic)
 *   5. Lazy greedy micro-voxel `buildVisual(ctx)` bounds, draw-call/vertex budgets & zero-leak `dispose()`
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
  ArchitecturalMassingAndDecayBase,
  PlaceableInteriorFurnishingBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  ArticulatedCreatureSculptBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import defaultPack, {
  pack,
} from '../../../src/content/packs/cultures/neutral_clockwork_relic_expedition/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/cultures/neutral_clockwork_relic_expedition'
);

const EXPECTED_12_IDS = [
  'c3_cw_bld_skylight_truss_drafting_hall',
  'c3_cw_bld_pendulum_chronometer_bellhouse',
  'c3_cw_furn_pulley_tilt_drafting_workbench',
  'c3_cw_furn_relic_specimen_glass_vitrine',
  'c3_cw_garment_artificer_brass_buckle_vest',
  'c3_cw_garment_caliper_toolbelt_holster',
  'c3_cw_wep_ratchet_repeating_heavy_crossbow',
  'c3_cw_inst_brass_reed_portative_organ',
  'c3_cw_dish_siphon_copper_spiced_coffee_set',
  'c3_cw_dish_expedition_tin_braised_beef_pie',
  'c3_cw_mon_ruin_clockwork_survey_automaton',
  'c3_cw_relic_perpetual_escapement_core',
];

function isUnitQuaternion(q) {
  if (!q || typeof q !== 'object') return false;
  const normSq = q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w;
  return Math.abs(normSq - 1.0) < 1e-6;
}

test('pack_c3_culture_clockwork_relic_expedition exports canonical cultures metadata and passes validateAssetPackDescriptor', () => {
  assert.strictEqual(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c3_culture_clockwork_relic_expedition');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.deepEqual(pack.polityIds, ['neutral_clockwork_relic_expedition']);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 12);

  const expectedBaseClasses = [
    'ArchitecturalMassingAndDecayBase',
    'PlaceableInteriorFurnishingBase',
    'IsekaiRelicAndGuildArtifactBase',
    'MonsterCulinaryIngredientAndDishBase',
    'ArticulatedCreatureSculptBase',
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
    assert.ok(entry.id.startsWith('c3_cw_'), `Asset id must start with c3_cw_: ${entry.id}`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c3_cw_'),
      `iconRecipe.recipeId must start with icon_c3_cw_: ${entry.iconRecipe.recipeId}`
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

test('auditPackJsSource scans every JS module in cultures/neutral_clockwork_relic_expedition with 0 violations', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(files.includes('index.js'));
  assert.equal(files.length, 4);

  for (const fileName of files) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `cultures/neutral_clockwork_relic_expedition/${fileName}`;
    const repoRelPath = `src/content/packs/cultures/neutral_clockwork_relic_expedition/${fileName}`;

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

test('registerIntoWorldContentRegistry registers all 12 Clockwork Society cultural assets into WorldContentRegistry', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c3_culture_clockwork_relic_expedition');
  assert.equal(report.domain, 'cultures');
  assert.equal(report.registeredCount, 12);
  assert.deepEqual(report.byBaseClass, {
    ArchitecturalMassingAndDecayBase: 2,
    PlaceableInteriorFurnishingBase: 2,
    IsekaiRelicAndGuildArtifactBase: 5,
    MonsterCulinaryIngredientAndDishBase: 2,
    ArticulatedCreatureSculptBase: 1,
  });

  assert.equal(registry.architecturalMassingArchetypes.size, 2);
  assert.equal(registry.interiorFurnishings.size, 2);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 5);
  assert.equal(registry.monsterCulinaryEntries.size, 2);
  assert.equal(registry.creatureSculpts.size, 1);

  const scope = new ResourceScope('test_c3_cw_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 12);
  scope.dispose();
});

test('cross-category polymorphic contracts: buildings, furnishings, garments, weapons/instruments, dishes, AC-17 automaton & S-rank relic', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));

  // 1. Buildings (T_junction & turret_gable, bounds.min.y === -2.5, doorClearWidthM >= 1.4)
  const hallEntry = byId.get('c3_cw_bld_skylight_truss_drafting_hall');
  const bellEntry = byId.get('c3_cw_bld_pendulum_chronometer_bellhouse');
  for (const [entry, expectedTopo] of [
    [hallEntry, 'T_junction'],
    [bellEntry, 'turret_gable'],
  ]) {
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.bounds.min.y, -2.5);
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.4);
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
    const inst = entry.createInstance();
    assert.ok(inst instanceof ArchitecturalMassingAndDecayBase);
    assert.equal(inst.massingTopology, expectedTopo);
    const mass = inst.computeMassingSubVolumes(19);
    assert.equal(mass.isMatchboxSingleBox, false);
    assert.ok(mass.subVolumeCount >= 2);
  }

  // 2. Furnishings (3x1 workbench_anvil & 2x1 display_shelf, bounds.min.y === 0)
  const benchEntry = byId.get('c3_cw_furn_pulley_tilt_drafting_workbench');
  const vitrineEntry = byId.get('c3_cw_furn_relic_specimen_glass_vitrine');
  assert.equal(benchEntry.bounds.min.y, 0);
  assert.equal(benchEntry.furnishingMeta.functionalSlotType, 'workbench_anvil');
  assert.equal(benchEntry.furnishingMeta.footprintW, 3);
  assert.equal(benchEntry.furnishingMeta.footprintD, 1);
  assert.ok(benchEntry.furnishingMeta.interactionSockets.length >= 1);

  assert.equal(vitrineEntry.bounds.min.y, 0);
  assert.equal(vitrineEntry.furnishingMeta.functionalSlotType, 'display_shelf');
  assert.equal(vitrineEntry.furnishingMeta.footprintW, 2);
  assert.equal(vitrineEntry.furnishingMeta.footprintD, 1);

  const benchInst = benchEntry.createInstance();
  assert.ok(benchInst instanceof PlaceableInteriorFurnishingBase);
  const rotBox = benchInst.getRotatedFootprintBox(2, 2, 90);
  assert.equal(rotBox.spanW, 1);
  assert.equal(rotBox.spanD, 3);

  // 3. Garments (upper_outfit shellLayer 2 @ 0.025m & waist_ornament shellLayer 3 @ 0.036m, dual dye)
  const vestEntry = byId.get('c3_cw_garment_artificer_brass_buckle_vest');
  const beltEntry = byId.get('c3_cw_garment_caliper_toolbelt_holster');
  assert.equal(vestEntry.bounds.min.y, 0);
  assert.equal(vestEntry.garmentMeta.slot, 'upper_outfit');
  assert.equal(vestEntry.garmentMeta.shellLayer, 2);
  assert.equal(vestEntry.garmentMeta.shellOffsetMeters, 0.025);
  assert.equal(vestEntry.garmentMeta.dyeChannels.primary, true);
  assert.equal(vestEntry.garmentMeta.dyeChannels.secondary, true);
  assert.ok(vestEntry.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));

  assert.equal(beltEntry.bounds.min.y, 0);
  assert.equal(beltEntry.garmentMeta.slot, 'waist_ornament');
  assert.equal(beltEntry.garmentMeta.shellLayer, 3);
  assert.equal(beltEntry.garmentMeta.shellOffsetMeters, 0.036);
  assert.equal(beltEntry.garmentMeta.dyeChannels.primary, true);
  assert.equal(beltEntry.garmentMeta.dyeChannels.secondary, true);

  // 4. Weapons & Instruments (unit-quaternion attachmentProfile sockets)
  const xbowEntry = byId.get('c3_cw_wep_ratchet_repeating_heavy_crossbow');
  const organEntry = byId.get('c3_cw_inst_brass_reed_portative_organ');
  assert.equal(xbowEntry.bounds.min.y, 0);
  assert.equal(xbowEntry.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(xbowEntry.attachmentProfile.secondarySocket, 'grip.L');
  assert.equal(xbowEntry.attachmentProfile.stowSocket, 'back.high');
  assert.equal(isUnitQuaternion(xbowEntry.attachmentProfile.primaryGrip.rotation), true);
  assert.equal(isUnitQuaternion(xbowEntry.attachmentProfile.secondaryGrip.rotation), true);
  assert.equal(isUnitQuaternion(xbowEntry.attachmentProfile.stowGrip.rotation), true);

  assert.equal(organEntry.bounds.min.y, 0);
  assert.equal(organEntry.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(organEntry.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(organEntry.attachmentProfile.stowSocket, 'back.low');
  assert.equal(isUnitQuaternion(organEntry.attachmentProfile.primaryGrip.rotation), true);
  assert.equal(isUnitQuaternion(organEntry.attachmentProfile.secondaryGrip.rotation), true);
  assert.equal(isUnitQuaternion(organEntry.attachmentProfile.stowGrip.rotation), true);

  // 5. Culinary Dishes (`dish`, `declaredDrawCalls === 1`, `bounds.min.y === 0`)
  for (const dishId of [
    'c3_cw_dish_siphon_copper_spiced_coffee_set',
    'c3_cw_dish_expedition_tin_braised_beef_pie',
  ]) {
    const dishEntry = byId.get(dishId);
    assert.equal(dishEntry.bounds.min.y, 0);
    assert.equal(dishEntry.budget.declaredDrawCalls, 1);
    const dishInst = dishEntry.createInstance();
    assert.ok(dishInst instanceof MonsterCulinaryIngredientAndDishBase);
    assert.equal(dishInst.entryKind, 'dish');
    const cooked = dishInst.evaluatePrepAndCookingOutcome(18, { chefSkillBonus: 4 });
    assert.equal(cooked.safeToEat, true);
    assert.ok(cooked.effectiveNutrition.caloriesKcal > 400);
  }

  // 6. Clockwork Survey Automaton (`ArticulatedCreatureSculptBase`, `ac: 17`) & S-Rank Escapement Relic
  const autoEntry = byId.get('c3_cw_mon_ruin_clockwork_survey_automaton');
  assert.equal(autoEntry.bounds.min.y, 0);
  assert.equal(validateBodyProfile(autoEntry.creatureMeta.bodyProfile).ok, true);
  const autoInst = autoEntry.createInstance();
  assert.ok(autoInst instanceof ArticulatedCreatureSculptBase);
  assert.equal(autoInst.combatStats.ac, 17);

  const relicEntry = byId.get('c3_cw_relic_perpetual_escapement_core');
  assert.equal(relicEntry.bounds.min.y, 0);
  const relicInst = relicEntry.createInstance();
  assert.ok(relicInst instanceof IsekaiRelicAndGuildArtifactBase);
  assert.equal(relicInst.requiredGuildPlateRank, 'S');
  assert.equal(relicInst.canEquipWithGuildPlate('B', true).allowed, false);
  assert.equal(relicInst.canEquipWithGuildPlate('S', true).allowed, true);
  const trueEye = relicInst.attemptTrueEyeAppraisal({ hasTrueSight: true, arcanaRoll: 24 });
  assert.equal(trueEye.appraised, true);
  assert.equal(trueEye.view.rarity, 'legendary');
});

test('all 12 Clockwork Society entries build greedy micro-voxel meshes within strict draw-call/vertex budgets and dispose cleanly', () => {
  for (const entry of pack.entries) {
    const catCap = ASSET_BUDGETS[entry.category];
    const scope = new ResourceScope(`scope_${entry.id}`);

    const handle = entry.buildVisual({
      scope,
      prosperityState: 'prosperous',
      variantSeed: 11,
    });
    assert.equal(handle.assetId, entry.id);

    const group = handle.object3D;
    assert.ok(group && group.isObject3D === true);
    assert.ok(group.children.length >= 1);
    assert.ok(group.userData.solidVoxelCount > 0);
    assert.ok(group.userData.quadCount > 0);
    assert.ok(group.userData.vertexCount > 0);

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
    }

    let actualMinY = Infinity;
    let actualMaxY = -Infinity;
    for (const child of group.children) {
      assert.equal(child.isMesh, true);
      child.geometry.computeBoundingBox();
      actualMinY = Math.min(actualMinY, child.geometry.boundingBox.min.y);
      actualMaxY = Math.max(actualMaxY, child.geometry.boundingBox.max.y);
    }

    if (entry.category === 'building') {
      assert.ok(
        Math.abs(actualMinY - -2.5) <= 1e-4,
        `${entry.id} submerged building foundation actualMinY (${actualMinY}) must equal -2.5`
      );
    } else {
      assert.ok(
        Math.abs(actualMinY) <= 1e-4,
        `${entry.id} grounded asset actualMinY (${actualMinY}) must equal 0`
      );
    }
    assert.ok(actualMaxY > 0.3);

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

test('Resculpt Wave R2-10d V2 craft gate: all 12 Clockwork Society entries verify v2_sculpted, Baked AO, fine voxelSizeMeters, and category vertex bands', () => {
  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ prosperityState: 'prosperous', variantSeed: 11 });
    const ud = handle.object3D.userData;
    const vs = entry.budget.voxelSizeMeters;
    const v = ud.vertexCount;

    assert.equal(handle.craftTier, 'v2_sculpted', `${entry.id} must be v2_sculpted`);
    assert.equal(ud.hasBakedAO, true, `${entry.id} must bake 26-neighbor AO`);
    assert.ok(ud.stats.aoModulatedVertexRatio >= 0.12, `${entry.id} AO modulation ratio too low`);

    if (entry.category === 'building') {
      assert.ok(vs >= 0.09 && vs <= 0.12, `${entry.id} building vs ${vs} out of 0.09..0.12m`);
      assert.ok(v >= 4500 && v <= 13500, `${entry.id} building vertices ${v} out of 4500..13500`);
      assert.ok(entry.buildingMeta.doorClearWidthM >= 1.6, `${entry.id} doorClearWidthM < 1.6m`);
      assert.ok(handle.bounds.min.y <= -2.25, `${entry.id} foundation skirt must reach <= -2.25m`);
    } else if (entry.category === 'furnishing') {
      assert.ok(vs >= 0.025 && vs <= 0.042, `${entry.id} furnishing vs ${vs} out of 0.025..0.042m`);
      assert.ok(v >= 900 && v <= 4200, `${entry.id} furnishing vertices ${v} out of 900..4200`);
    } else if (entry.category === 'garment') {
      assert.ok(vs >= 0.02 && vs <= 0.03, `${entry.id} garment vs ${vs} out of 0.020..0.030m`);
      assert.ok(v >= 650 && v <= 2400, `${entry.id} garment vertices ${v} out of 650..2400`);
    } else if (entry.category === 'dish_tableware') {
      assert.ok(vs >= 0.014 && vs <= 0.018, `${entry.id} dish vs ${vs} out of 0.014..0.018m`);
      assert.ok(v >= 420 && v <= 2200, `${entry.id} dish vertices ${v} out of 420..2200`);
      assert.equal(ud.drawCalls, 1, `${entry.id} dish must use 1 DrawCall`);
    } else if (entry.category === 'creature') {
      assert.ok(vs >= 0.04 && vs <= 0.055, `${entry.id} automaton vs ${vs} out of 0.040..0.055m`);
      assert.ok(v >= 1800 && v <= 5200, `${entry.id} automaton vertices ${v} out of 1800..5200`);
    } else if (entry.category === 'relic' || entry.category === 'weapon_tool') {
      assert.ok(vs >= 0.014 && vs <= 0.022, `${entry.id} prop vs ${vs} out of 0.014..0.022m`);
      assert.ok(v >= 800 && v <= 2600, `${entry.id} prop vertices ${v} out of 800..2600`);
    }
    handle.dispose();
  }
});
