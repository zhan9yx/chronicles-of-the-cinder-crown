/**
 * @file tests/packs/cultures/greyharbor_shipyard_admiralty.test.js
 * Contract, source hygiene, 7-base-class polymorphic registration, zero-affinity-leak,
 * and 6-BFS micro-voxel mesh test suite for Track C C4-06
 * (`pack_c4_culture_greyharbor_shipyard_admiralty`).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import defaultPack, {
  GREYHARBOR_ADMIRALTY_ENTRIES,
  pack,
} from '../../../src/content/packs/cultures/greyharbor_shipyard_admiralty/index.js';
import {
  BODY_REGIONS,
  validateAssetPackDescriptor,
} from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  SeafaringVesselArchetypeBase,
  TameablePetArchetypeBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/cultures/greyharbor_shipyard_admiralty'
);

const EXPECTED_ENTRIES = [
  ['c4_gh_bld_drydock_gantry_ropewalk_shed', 'building', 'ArchitecturalMassingAndDecayBase', -2.8],
  ['c4_gh_bld_maritime_prize_auction_rotunda', 'building', 'ArchitecturalBuildingBase', -2.6],
  ['c4_gh_furn_auctioneer_gavel_rostrum_podium', 'furnishing', 'PlaceableInteriorFurnishingBase', 0],
  ['c4_gh_furn_oak_rum_cask_cradle_rack', 'furnishing', 'PlaceableInteriorFurnishingBase', 0],
  ['c4_gh_garment_plumed_cocked_bicorne_hat', 'garment', 'IsekaiRelicAndGuildArtifactBase', 0],
  ['c4_gh_garment_tarred_canvas_deck_turnboots', 'garment', 'IsekaiRelicAndGuildArtifactBase', 0],
  ['c4_gh_wep_brass_basket_naval_cutlass', 'weapon_tool', 'IsekaiRelicAndGuildArtifactBase', 0],
  ['c4_gh_inst_hexagonal_sea_shanty_concertina', 'weapon_tool', 'IsekaiRelicAndGuildArtifactBase', 0],
  ['c4_gh_dish_saffron_lobster_seafood_bisque', 'dish_tableware', 'MonsterCulinaryIngredientAndDishBase', 0],
  ['c4_gh_dish_sea_salt_lemon_oyster_ice_platter', 'dish_tableware', 'MonsterCulinaryIngredientAndDishBase', 0],
  ['c4_gh_vessel_gilded_merchant_brigantine', 'vessel', 'SeafaringVesselArchetypeBase', -2.3],
  ['c4_gh_pet_harbor_scarlet_macaw', 'pet', 'TameablePetArchetypeBase', 0],
];

function assertUnitQuaternion(q, label) {
  const len = Math.hypot(q.x, q.y, q.z, q.w);
  assert.ok(Math.abs(len - 1.0) < 1e-5, `${label}: expected unit quaternion, got ${len}`);
}

test('pack_c4_culture_greyharbor_shipyard_admiralty passes validateAssetPackDescriptor 100% with exact 7 baseClassesUsed', () => {
  assert.equal(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c4_culture_greyharbor_shipyard_admiralty');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.deepEqual(pack.polityIds, ['kingdom_greyharbor_south']);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 12);
  assert.equal(GREYHARBOR_ADMIRALTY_ENTRIES.length, 12);
  assert.equal(pack.baseClassesUsed.length, 7);

  assert.deepEqual(pack.baseClassesUsed, [
    'ArchitecturalMassingAndDecayBase',
    'ArchitecturalBuildingBase',
    'PlaceableInteriorFurnishingBase',
    'IsekaiRelicAndGuildArtifactBase',
    'MonsterCulinaryIngredientAndDishBase',
    'SeafaringVesselArchetypeBase',
    'TameablePetArchetypeBase',
  ]);

  const res = validateAssetPackDescriptor(pack);
  assert.equal(
    res.ok,
    true,
    `Expected 0 validation errors, got: ${JSON.stringify(res.errors)}`
  );
  assert.equal(res.errors.length, 0);

  const seenRecipeIds = new Set();
  const actualBaseClasses = new Set();

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const [expId, expCat, expBase, expMinY] = EXPECTED_ENTRIES[i];

    assert.equal(entry.id, expId);
    assert.ok(entry.id.startsWith('c4_gh_'));
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c4_gh_'));
    assert.equal(seenRecipeIds.has(entry.iconRecipe.recipeId), false);
    seenRecipeIds.add(entry.iconRecipe.recipeId);

    assert.equal(entry.domain, 'cultures');
    assert.equal(entry.category, expCat);
    assert.equal(entry.baseClass, expBase);
    assert.equal(entry.bounds.min.y, expMinY);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
    actualBaseClasses.add(entry.baseClass);
  }

  assert.deepEqual([...actualBaseClasses].sort(), [...pack.baseClassesUsed].sort());
});

test('auditPackJsSource scans all JS modules in cultures/greyharbor_shipyard_admiralty with 0 violations', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.equal(jsFiles.length, 4);

  for (const fileName of jsFiles) {
    const abs = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(abs, 'utf8');
    const relFromPacks = `cultures/greyharbor_shipyard_admiralty/${fileName}`;
    const repoRelPath = `src/content/packs/cultures/greyharbor_shipyard_admiralty/${fileName}`;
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

test('registerIntoWorldContentRegistry registers all 12 assets across 7 polymorphic maps and enforces domain rules', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c4_culture_greyharbor_shipyard_admiralty');
  assert.equal(report.domain, 'cultures');
  assert.equal(report.registeredCount, 12);

  assert.equal(registry.architecturalMassingArchetypes.size, 1);
  assert.equal(registry.buildingArchetypes.size, 1);
  assert.equal(registry.interiorFurnishings.size, 2);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 4);
  assert.equal(registry.monsterCulinaryEntries.size, 2);
  assert.equal(registry.seafaringVessels.size, 1);
  assert.equal(registry.tameablePetArchetypes.size, 1);

  // 1. Buildings: T_junction ropewalk shed (-2.8m) & stepped octagonal auction rotunda (-2.6m)
  const ropewalk = registry.architecturalMassingArchetypes.get('c4_gh_bld_drydock_gantry_ropewalk_shed');
  const rotunda = registry.buildingArchetypes.get('c4_gh_bld_maritime_prize_auction_rotunda');
  assert.ok(ropewalk instanceof ArchitecturalMassingAndDecayBase);
  assert.ok(rotunda instanceof ArchitecturalBuildingBase);
  assert.equal(ropewalk.massingTopology, 'T_junction');
  const ropewalkMass = ropewalk.computeMassingSubVolumes(11);
  assert.equal(ropewalkMass.subVolumeCount, 2);
  assert.equal(ropewalkMass.boundingBox.foundationBottomY, -2.8);
  for (const bEntry of pack.entries.slice(0, 2)) {
    assert.ok(bEntry.buildingMeta.doorClearWidthM >= 1.5);
    assert.equal(bEntry.buildingMeta.zeroFloatingVoxelsVerified, true);
  }

  // 2. Furnishings: 2x1 counter rostrum podium & 2x1 storage_chest oak rum cask rack
  const podium = registry.interiorFurnishings.get('c4_gh_furn_auctioneer_gavel_rostrum_podium');
  const caskRack = registry.interiorFurnishings.get('c4_gh_furn_oak_rum_cask_cradle_rack');
  assert.ok(podium instanceof PlaceableInteriorFurnishingBase);
  assert.ok(caskRack instanceof PlaceableInteriorFurnishingBase);
  assert.equal(podium.functionalSlotType, 'counter');
  assert.equal(podium.footprintW, 2);
  assert.equal(podium.footprintD, 1);
  assert.equal(caskRack.functionalSlotType, 'storage_chest');
  assert.equal(caskRack.footprintW, 2);
  assert.equal(caskRack.footprintD, 1);
  assert.ok(caskRack.getPremisesContribution().storageSlotCapacity >= 12);

  // 3. Garments: headwear_hat & footwear_shoes (shellLayer: 2, shellOffsetMeters: 0.024, dual-channel dye)
  const bicorne = pack.entries.find((e) => e.id === 'c4_gh_garment_plumed_cocked_bicorne_hat');
  const boots = pack.entries.find((e) => e.id === 'c4_gh_garment_tarred_canvas_deck_turnboots');
  assert.equal(bicorne.garmentMeta.slot, 'headwear_hat');
  assert.equal(bicorne.garmentMeta.shellLayer, 2);
  assert.equal(bicorne.garmentMeta.shellOffsetMeters, 0.024);
  assert.equal(boots.garmentMeta.slot, 'footwear_shoes');
  assert.equal(boots.garmentMeta.shellLayer, 2);
  assert.equal(boots.garmentMeta.shellOffsetMeters, 0.024);
  for (const gEntry of [bicorne, boots]) {
    assert.equal(gEntry.garmentMeta.dyeChannels.primary, true);
    assert.equal(gEntry.garmentMeta.dyeChannels.secondary, true);
    assert.ok(gEntry.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
  }

  // 4. Cutlass (grip.R -> belt.L) & Hexagonal Concertina (grip.L + grip.R -> belt.R)
  const cutlass = pack.entries.find((e) => e.id === 'c4_gh_wep_brass_basket_naval_cutlass');
  const concertina = pack.entries.find((e) => e.id === 'c4_gh_inst_hexagonal_sea_shanty_concertina');
  assert.equal(cutlass.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(cutlass.attachmentProfile.stowSocket, 'belt.L');
  assertUnitQuaternion(cutlass.attachmentProfile.primaryGrip.rotation, 'cutlass.primary');
  assertUnitQuaternion(cutlass.attachmentProfile.stowGrip.rotation, 'cutlass.stow');

  assert.equal(concertina.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(concertina.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(concertina.attachmentProfile.stowSocket, 'belt.R');
  assertUnitQuaternion(concertina.attachmentProfile.primaryGrip.rotation, 'concertina.primary');
  assertUnitQuaternion(concertina.attachmentProfile.secondaryGrip.rotation, 'concertina.secondary');
  assertUnitQuaternion(concertina.attachmentProfile.stowGrip.rotation, 'concertina.stow');
  for (const hEntry of [cutlass, concertina]) {
    assert.ok(registry.isekaiRelicsAndArtifacts.get(hEntry.id) instanceof IsekaiRelicAndGuildArtifactBase);
    assert.ok(hEntry.equipmentMeta.enchantmentBonus <= 3);
    assert.ok(hEntry.equipmentMeta.sellPrice <= 0.75 * hEntry.equipmentMeta.buyPrice);
  }

  // 5. Harbor Banquet: saffron lobster bisque ('dish') & oyster ice platter ('combo_feast')
  const bisque = registry.monsterCulinaryEntries.get('c4_gh_dish_saffron_lobster_seafood_bisque');
  const oysters = registry.monsterCulinaryEntries.get('c4_gh_dish_sea_salt_lemon_oyster_ice_platter');
  assert.ok(bisque instanceof MonsterCulinaryIngredientAndDishBase);
  assert.ok(oysters instanceof MonsterCulinaryIngredientAndDishBase);
  assert.equal(bisque.entryKind, 'dish');
  assert.equal(oysters.entryKind, 'combo_feast');
  assert.equal(bisque.evaluatePrepAndCookingOutcome(16).safeToEat, true);
  assert.equal(oysters.evaluatePrepAndCookingOutcome(15).safeToEat, true);

  // 6A. Twin-Mast Armed Merchant Brigantine (draftDepthM = 2.30, helm/sail_trim/crew_deck/pet_station)
  const brig = registry.seafaringVessels.get('c4_gh_vessel_gilded_merchant_brigantine');
  assert.ok(brig instanceof SeafaringVesselArchetypeBase);
  assert.equal(brig.draftDepthM, 2.3);
  assert.equal(brig.propulsionRigType, 'twin_mast_square_brig');
  const roles = new Set(brig.getDeckStationAnchors().map((s) => s.role));
  assert.ok(roles.has('helm'));
  assert.ok(roles.has('sail_trim'));
  assert.ok(roles.has('crew_deck'));
  assert.ok(roles.has('pet_station'));
  const tailwindMult = brig.evaluateWindSailPolarMultiplier(0, 1.0);
  const headwindMult = brig.evaluateWindSailPolarMultiplier(Math.PI, 0.0);
  assert.ok(tailwindMult > headwindMult);
  assert.equal(brig.simulateVoyageProvisionsAndDraft({ seaDepthM: 2.1 }).groundedOnShoal, true);
  assert.equal(brig.simulateVoyageProvisionsAndDraft({ seaDepthM: 9.0 }).groundedOnShoal, false);

  // 6B. Scarlet Macaw Companion Pet: strict plain name '红羽金刚鹦鹉' & ZERO raw numeric affinity exposure
  const macawEntry = pack.entries.find((e) => e.id === 'c4_gh_pet_harbor_scarlet_macaw');
  const macaw = registry.tameablePetArchetypes.get('c4_gh_pet_harbor_scarlet_macaw');
  assert.ok(macaw instanceof TameablePetArchetypeBase);
  assert.equal(macaw.name, '红羽金刚鹦鹉');
  assert.equal(macawEntry.creatureMeta.plainNamingVerified, true);
  assert.equal(macaw.validatePlainNamingContract().valid, true);
  assert.equal(macaw.followGaitSpec.canBoardSeafaringVessel, true);

  const demeanorView = macaw.resolveVisibleDemeanor(65);
  assert.equal(demeanorView.exposesRawAffinityNumber, false);
  assert.equal(demeanorView.demeanorTag, 'loyal_trot');
  assert.equal('affinity' in demeanorView, false);
  assert.equal('bondScore' in demeanorView, false);

  const petRuntimeState = {};
  const feedRes = macaw.evaluateFeedingInteraction('tropical_almond_nut', 40);
  assert.equal(feedRes.isFavoriteBait, true);
  assert.equal(feedRes.exposesRawAffinityNumber, false);
  feedRes.applyInternalStateUpdate(petRuntimeState);
  assert.equal(Object.keys(petRuntimeState).includes('_hiddenBondLatent'), false);
  assert.equal(petRuntimeState.demeanorTag, 'loyal_trot');

  const loadScope = new ResourceScope('test_c4_gh_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 12);
  loadScope.dispose();
});

test('buildVisual lazily builds 6-BFS zero-floating micro-voxel meshes with 0 pruned voxels across all 12 entries', () => {
  const scope = new ResourceScope('test_c4_gh_visuals');
  const handles = [];

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const expectedMinY = EXPECTED_ENTRIES[i][3];
    const handle = entry.buildVisual({ scope, prosperityState: 'flourishing' });
    handles.push(handle);

    assert.equal(handle.assetId, entry.id);
    const ud = handle.object3D.userData;
    assert.equal(ud.zeroFloatingVoxelsVerified, true);
    assert.equal(ud.floatingVoxelCount, 0);
    assert.equal(ud.prunedFloatingVoxels, 0, `${entry.id} had unexpected disconnected voxels pruned`);
    assert.equal(
      ud.computedBounds.min.y,
      expectedMinY,
      `${entry.id}: expected mesh min.y ${expectedMinY}, got ${ud.computedBounds.min.y}`
    );

    assert.ok(
      ud.primitiveCount >= 8 &&
        ud.primitiveCount <= entry.budget.declaredPrimitives &&
        ud.primitiveCount <= entry.budget.maxPrimitives,
      `${entry.id}: primitiveCount ${ud.primitiveCount} out of budget ${entry.budget.declaredPrimitives}`
    );
    assert.ok(
      ud.vertexCount >= 100 &&
        ud.vertexCount <= entry.budget.declaredVertices &&
        ud.vertexCount <= entry.budget.maxVertices,
      `${entry.id}: vertexCount ${ud.vertexCount} out of budget ${entry.budget.declaredVertices}`
    );
    assert.ok(
      ud.drawCallCount >= 1 &&
        ud.drawCallCount <= entry.budget.declaredDrawCalls &&
        ud.drawCallCount <= entry.budget.maxDrawCalls
    );

    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);

    if (entry.category === 'building') {
      assert.ok(entry.buildingMeta.doorClearWidthM >= 1.6);
      assert.ok(entry.budget.voxelSizeMeters >= 0.09 && entry.budget.voxelSizeMeters <= 0.125);
      assert.ok(ud.vertexCount >= 4500 && ud.vertexCount <= 13500);
      const xP = new Set();
      const yP = new Set();
      const zP = new Set();
      for (const b of handle.object3D.buffers) {
        for (let vi = 0; vi < b.positions.length / 3; vi += 1) {
          if (Math.abs(b.normals[vi * 3]) > 0.7) xP.add(Math.round(b.positions[vi * 3] * 50));
          if (Math.abs(b.normals[vi * 3 + 1]) > 0.7) yP.add(Math.round(b.positions[vi * 3 + 1] * 50));
          if (Math.abs(b.normals[vi * 3 + 2]) > 0.7) zP.add(Math.round(b.positions[vi * 3 + 2] * 50));
        }
      }
      assert.ok(xP.size >= 8 && zP.size >= 8 && yP.size >= 10);
    } else if (entry.category === 'furnishing') {
      assert.ok(entry.budget.voxelSizeMeters >= 0.025 && entry.budget.voxelSizeMeters <= 0.042);
      assert.ok(ud.vertexCount >= 900 && ud.vertexCount <= 4200);
    } else if (entry.category === 'garment') {
      assert.ok(entry.budget.voxelSizeMeters >= 0.02 && entry.budget.voxelSizeMeters <= 0.03);
      assert.ok(ud.vertexCount >= 650 && ud.vertexCount <= 2400);
      const hDyeA = entry.buildVisual({ primaryDyeHex: 0x1e3a8a, secondaryDyeHex: 0xf8fafc });
      const hDyeB = entry.buildVisual({ primaryDyeHex: 0x7f1d1d, secondaryDyeHex: 0xfef08a });
      assert.notDeepEqual(
        Array.from(hDyeA.object3D.children[0].geometry.attributes.color.array),
        Array.from(hDyeB.object3D.children[0].geometry.attributes.color.array)
      );
      assert.deepEqual(
        Array.from(hDyeA.object3D.children[1].geometry.attributes.color.array),
        Array.from(hDyeB.object3D.children[1].geometry.attributes.color.array)
      );
      hDyeA.dispose();
      hDyeB.dispose();
    } else if (entry.category === 'dish_tableware') {
      assert.equal(entry.budget.declaredDrawCalls, 1);
      assert.equal(ud.drawCallCount, 1);
      assert.ok(entry.budget.voxelSizeMeters >= 0.014 && entry.budget.voxelSizeMeters <= 0.018);
      assert.ok(ud.vertexCount <= 2200);
    }
  }

  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  for (const h of handles) {
    assert.equal(h.disposed, true);
  }
});
