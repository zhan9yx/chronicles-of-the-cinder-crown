/**
 * @file tests/packs/cultures/kingdom_greyharbor_south.test.js
 * Contract, source hygiene, polymorphic registry, and 6-category behavioral unit
 * test suite for Track C C3-06 (`pack_c3_culture_greyharbor_south`, V2 Sculpted).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import defaultPack, {
  GREYHARBOR_CULTURE_ENTRIES,
  pack,
} from '../../../src/content/packs/cultures/kingdom_greyharbor_south/index.js';
import {
  BODY_REGIONS,
  validateAssetPackDescriptor,
} from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  SeafaringVesselArchetypeBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/cultures/kingdom_greyharbor_south'
);

const EXPECTED_ENTRIES = [
  ['c3_gh_bld_coral_arcade_customs_house', 'building', 'ArchitecturalMassingAndDecayBase', -2.6],
  ['c3_gh_bld_shiprib_cantilever_sailor_inn', 'building', 'ArchitecturalMassingAndDecayBase', -2.6],
  ['c3_gh_furn_mahogany_sextant_chart_table', 'furnishing', 'PlaceableInteriorFurnishingBase', 0],
  ['c3_gh_furn_shipwheel_brass_lantern_chandelier', 'furnishing', 'PlaceableInteriorFurnishingBase', 0],
  ['c3_gh_garment_corsair_admiral_sea_coat', 'garment', 'IsekaiRelicAndGuildArtifactBase', 0],
  ['c3_gh_garment_compass_buckle_baldric_sash', 'garment', 'IsekaiRelicAndGuildArtifactBase', 0],
  ['c3_gh_wep_whalebone_boarding_harpoon', 'weapon_tool', 'IsekaiRelicAndGuildArtifactBase', 0],
  ['c3_gh_inst_bosun_brass_bell_fife', 'weapon_tool', 'IsekaiRelicAndGuildArtifactBase', 0],
  ['c3_gh_dish_charred_octopus_lime_coral_bowl', 'dish_tableware', 'MonsterCulinaryIngredientAndDishBase', 0],
  ['c3_gh_dish_spiced_black_rum_pewter_flagon', 'dish_tableware', 'MonsterCulinaryIngredientAndDishBase', 0],
  ['c3_gh_vessel_spice_clipper_schooner', 'vessel', 'SeafaringVesselArchetypeBase', -1.75],
  ['c3_gh_relic_sunken_armada_pearl_crown', 'relic', 'IsekaiRelicAndGuildArtifactBase', 0],
];

function assertUnitQuat(q, label) {
  const len = Math.hypot(q.x, q.y, q.z, q.w);
  assert.ok(Math.abs(len - 1.0) < 1e-5, `${label}: expected unit quaternion, got ${len}`);
}

test('pack_c3_culture_greyharbor_south passes validateAssetPackDescriptor 100%', () => {
  assert.equal(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c3_culture_greyharbor_south');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.deepEqual(pack.polityIds, ['kingdom_greyharbor_south']);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 12);
  assert.equal(GREYHARBOR_CULTURE_ENTRIES.length, 12);

  assert.deepEqual(pack.baseClassesUsed, [
    'ArchitecturalMassingAndDecayBase',
    'PlaceableInteriorFurnishingBase',
    'IsekaiRelicAndGuildArtifactBase',
    'MonsterCulinaryIngredientAndDishBase',
    'SeafaringVesselArchetypeBase',
  ]);

  const res = validateAssetPackDescriptor(pack);
  assert.equal(
    res.ok,
    true,
    `Expected 0 validation errors, got: ${JSON.stringify(res.errors)}`
  );
  assert.equal(res.errors.length, 0);

  const seenRecipes = new Set();
  const usedBaseClasses = new Set();

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const [expId, expCat, expBase, expMinY] = EXPECTED_ENTRIES[i];

    assert.equal(entry.id, expId);
    assert.ok(entry.id.startsWith('c3_gh_'));
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c3_gh_'));
    assert.equal(seenRecipes.has(entry.iconRecipe.recipeId), false);
    seenRecipes.add(entry.iconRecipe.recipeId);

    assert.equal(entry.domain, 'cultures');
    assert.equal(entry.category, expCat);
    assert.equal(entry.baseClass, expBase);
    assert.equal(entry.bounds.min.y, expMinY);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
    usedBaseClasses.add(entry.baseClass);
  }

  assert.deepEqual([...usedBaseClasses].sort(), [...pack.baseClassesUsed].sort());
});

test('auditPackJsSource scans all JS modules in cultures/kingdom_greyharbor_south with 0 violations', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.equal(jsFiles.length, 4);

  for (const fileName of jsFiles) {
    const abs = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(abs, 'utf8');
    const relFromPacks = `cultures/kingdom_greyharbor_south/${fileName}`;
    const repoRelPath = `src/content/packs/cultures/kingdom_greyharbor_south/${fileName}`;
    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      errors,
      [],
      `Expected 0 violations in ${repoRelPath}, got: ${JSON.stringify(errors)}`
    );
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot characters`);
  }
});

test('registerIntoWorldContentRegistry registers all 12 Greyharbor assets across 5 polymorphic domains', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c3_culture_greyharbor_south');
  assert.equal(report.domain, 'cultures');
  assert.equal(report.registeredCount, 12);

  assert.equal(registry.architecturalMassingArchetypes.size, 2);
  assert.equal(registry.interiorFurnishings.size, 2);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 5);
  assert.equal(registry.monsterCulinaryEntries.size, 2);
  assert.equal(registry.seafaringVessels.size, 1);

  // 1. Verify buildings (L_wing & jettied_upper, doorClearWidthM >= 1.6, -2.6m skirt)
  const customs = registry.architecturalMassingArchetypes.get('c3_gh_bld_coral_arcade_customs_house');
  const inn = registry.architecturalMassingArchetypes.get('c3_gh_bld_shiprib_cantilever_sailor_inn');
  assert.ok(customs instanceof ArchitecturalMassingAndDecayBase);
  assert.ok(inn instanceof ArchitecturalMassingAndDecayBase);
  assert.equal(customs.massingTopology, 'L_wing');
  assert.equal(inn.massingTopology, 'jettied_upper');
  const customsMass = customs.computeMassingSubVolumes(7);
  const innMass = inn.computeMassingSubVolumes(7);
  assert.equal(customsMass.subVolumeCount, 3);
  assert.equal(customsMass.boundingBox.foundationBottomY, -2.6);
  assert.equal(innMass.subVolumes.some((v) => v.isJettiedUpper === true), true);
  assert.equal(innMass.boundingBox.foundationBottomY, -2.6);
  for (const bEntry of pack.entries.slice(0, 2)) {
    assert.ok(bEntry.buildingMeta.doorClearWidthM >= 1.6);
    assert.ok(bEntry.budget.voxelSizeMeters <= 0.125);
    assert.equal(bEntry.buildingMeta.zeroFloatingVoxelsVerified, true);
  }

  // 2. Verify furnishings (3x2 counter chart table & 1x1 lighting shipwheel)
  const chartTable = registry.interiorFurnishings.get('c3_gh_furn_mahogany_sextant_chart_table');
  const wheelLight = registry.interiorFurnishings.get('c3_gh_furn_shipwheel_brass_lantern_chandelier');
  assert.ok(chartTable instanceof PlaceableInteriorFurnishingBase);
  assert.ok(wheelLight instanceof PlaceableInteriorFurnishingBase);
  assert.equal(chartTable.functionalSlotType, 'counter');
  assert.equal(chartTable.footprintW, 3);
  assert.equal(chartTable.footprintD, 2);
  assert.equal(wheelLight.functionalSlotType, 'lighting');
  assert.equal(wheelLight.footprintW, 1);
  assert.equal(wheelLight.footprintD, 1);
  const placeCheck = chartTable.canPlaceInPremisesGrid({ gridW: 8, gridD: 8, ceilingH: 3.2 }, 2, 2, 1);
  assert.equal(placeCheck.allowed, true);
  assert.equal(placeCheck.box.spanW, 2);
  assert.equal(placeCheck.box.spanD, 3);

  // 3. Verify garments (shellLayer 3, 0.036 & 0.035 offsets, legal BODY_REGIONS, dual-channel dye)
  const coatEntry = pack.entries.find((e) => e.id === 'c3_gh_garment_corsair_admiral_sea_coat');
  const sashEntry = pack.entries.find((e) => e.id === 'c3_gh_garment_compass_buckle_baldric_sash');
  assert.equal(coatEntry.garmentMeta.slot, 'upper_outfit');
  assert.equal(coatEntry.garmentMeta.shellLayer, 3);
  assert.equal(coatEntry.garmentMeta.shellOffsetMeters, 0.036);
  assert.equal(sashEntry.garmentMeta.slot, 'waist_ornament');
  assert.equal(sashEntry.garmentMeta.shellLayer, 3);
  assert.equal(sashEntry.garmentMeta.shellOffsetMeters, 0.035);
  for (const gEntry of [coatEntry, sashEntry]) {
    assert.equal(gEntry.garmentMeta.dyeChannels.primary, true);
    assert.equal(gEntry.garmentMeta.dyeChannels.secondary, true);
    assert.ok(gEntry.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
  }

  // 4. Verify weapon & instrument attachmentProfiles
  const harpoon = pack.entries.find((e) => e.id === 'c3_gh_wep_whalebone_boarding_harpoon');
  const fife = pack.entries.find((e) => e.id === 'c3_gh_inst_bosun_brass_bell_fife');
  assert.equal(harpoon.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(harpoon.attachmentProfile.secondarySocket, 'grip.L');
  assert.equal(harpoon.attachmentProfile.stowSocket, 'back.high');
  assert.equal(fife.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(fife.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(fife.attachmentProfile.stowSocket, 'belt.R');
  for (const hEntry of [harpoon, fife]) {
    assertUnitQuat(hEntry.attachmentProfile.primaryGrip.rotation, `${hEntry.id}.primary`);
    assertUnitQuat(hEntry.attachmentProfile.secondaryGrip.rotation, `${hEntry.id}.secondary`);
    assertUnitQuat(hEntry.attachmentProfile.stowGrip.rotation, `${hEntry.id}.stow`);
    assert.ok(hEntry.equipmentMeta.enchantmentBonus <= 3);
    assert.ok(hEntry.equipmentMeta.sellPrice <= 0.75 * hEntry.equipmentMeta.buyPrice);
  }

  // 5. Verify harbor seafood & black rum dishes (declaredDrawCalls: 1)
  const octopus = registry.monsterCulinaryEntries.get('c3_gh_dish_charred_octopus_lime_coral_bowl');
  const rum = registry.monsterCulinaryEntries.get('c3_gh_dish_spiced_black_rum_pewter_flagon');
  assert.ok(octopus instanceof MonsterCulinaryIngredientAndDishBase);
  assert.ok(rum instanceof MonsterCulinaryIngredientAndDishBase);
  assert.equal(octopus.entryKind, 'dish');
  assert.equal(rum.entryKind, 'dish');
  const cookRes = octopus.evaluatePrepAndCookingOutcome(16, {
    cookwareType: 'skewered_campfire',
    heatLevel: 'roaring_sear',
  });
  assert.equal(cookRes.safeToEat, true);

  // 6. Verify spice clipper schooner (draftDepthM: 1.75, helm/sail_trim/pet_station) & S-rank pearl crown
  const schooner = registry.seafaringVessels.get('c3_gh_vessel_spice_clipper_schooner');
  assert.ok(schooner instanceof SeafaringVesselArchetypeBase);
  assert.equal(schooner.draftDepthM, 1.75);
  const stationRoles = new Set(schooner.getDeckStationAnchors().map((s) => s.role));
  assert.ok(stationRoles.has('helm'));
  assert.ok(stationRoles.has('sail_trim'));
  assert.ok(stationRoles.has('pet_station'));
  assert.equal(schooner.simulateVoyageProvisionsAndDraft({ seaDepthM: 1.2 }).groundedOnShoal, true);
  assert.equal(schooner.simulateVoyageProvisionsAndDraft({ seaDepthM: 8.5 }).groundedOnShoal, false);

  const crown = registry.isekaiRelicsAndArtifacts.get('c3_gh_relic_sunken_armada_pearl_crown');
  assert.ok(crown instanceof IsekaiRelicAndGuildArtifactBase);
  assert.equal(crown.requiredGuildPlateRank, 'S');
  assert.equal(crown.canEquipWithGuildPlate('A', true).allowed, false);
  assert.equal(crown.canEquipWithGuildPlate('S', true).allowed, true);
  const crownAppraisal = crown.attemptTrueEyeAppraisal({ hasTrueSight: true });
  assert.equal(crownAppraisal.appraised, true);
  assert.ok(crownAppraisal.view.stats.enchantmentBonus <= 3);
  assert.ok(crownAppraisal.view.stats.sellPrice <= 0.75 * crownAppraisal.view.stats.buyPrice);

  const loadScope = new ResourceScope('test_c3_gh_pack_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 12);
  loadScope.dispose();
});

test('buildVisual lazily builds V2 Baked-AO 6-BFS zero-floating micro-voxel meshes across all 12 cultural entries and disposes cleanly', () => {
  const scope = new ResourceScope('test_c3_gh_visuals');
  const handles = [];

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const expectedMinY = EXPECTED_ENTRIES[i][3];
    const handle = entry.buildVisual({ scope, prosperityState: 'flourishing' });
    handles.push(handle);

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    const ud = handle.object3D.userData;
    assert.equal(ud.craftTier, 'v2_sculpted');
    assert.equal(ud.hasBakedAO, true);
    assert.equal(ud.zeroFloatingVoxelsVerified, true);
    assert.equal(ud.floatingVoxelCount, 0);
    assert.equal(
      ud.computedBounds.min.y,
      expectedMinY,
      `${entry.id}: expected mesh min.y ${expectedMinY}, got ${ud.computedBounds.min.y}`
    );

    assert.ok(
      ud.primitiveCount <= entry.budget.declaredPrimitives &&
        ud.primitiveCount <= entry.budget.maxPrimitives,
      `${entry.id}: primitiveCount ${ud.primitiveCount} exceeded budget ${entry.budget.declaredPrimitives}`
    );
    assert.ok(
      ud.vertexCount <= entry.budget.declaredVertices &&
        ud.vertexCount <= entry.budget.maxVertices,
      `${entry.id}: vertexCount ${ud.vertexCount} exceeded budget ${entry.budget.declaredVertices}`
    );
    assert.ok(
      ud.drawCallCount >= 1 &&
        ud.drawCallCount <= entry.budget.declaredDrawCalls &&
        ud.drawCallCount <= entry.budget.maxDrawCalls
    );

    if (entry.category === 'dish_tableware') {
      assert.equal(entry.budget.declaredDrawCalls, 1);
      assert.equal(ud.drawCallCount, 1);
      assert.ok(ud.vertexCount <= 2200);
    }
  }

  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  for (const h of handles) {
    assert.equal(h.disposed, true);
  }
});
