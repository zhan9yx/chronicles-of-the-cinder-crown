/**
 * @file tests/packs/cultures/morningstar_harvest_tourney.test.js
 * Unit and contract verification suite for Track C Carbon Subagent C4-01:
 * `pack_c4_culture_morningstar_harvest_tourney` (Morningstar Harvest Tourney &
 * Golden-Ear Fair 12-piece cultural asset pack).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/cultures/morningstar_harvest_tourney/index.js';
import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  validateAssetPackDescriptor,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ArchitecturalMassingAndDecayBase,
  InterconnectedSagaThreadNodeBase,
  IsekaiRelicAndGuildArtifactBase,
  LeasablePremisesArchetypeBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.resolve(REPO_ROOT, 'src/content/packs/cultures/morningstar_harvest_tourney');

const EXPECTED_IDS = [
  'c4_ms_bld_royal_jousting_grandstand_pavilion',
  'c4_ms_prem_sunwheat_bakery_teahouse',
  'c4_ms_furn_brick_dome_bread_oven',
  'c4_ms_furn_heraldic_lance_armor_rack',
  'c4_ms_garment_tourney_champion_plate_cuirass',
  'c4_ms_garment_harvest_wheat_ribbon_breeches',
  'c4_ms_wep_blunted_coronet_tourney_lance',
  'c4_ms_inst_royal_herald_banner_trumpet',
  'c4_ms_dish_braided_honey_brioche_basket',
  'c4_ms_dish_cinnamon_baked_apple_cider_mug',
  'c4_ms_relic_golden_sheaf_champion_chalice',
  'c4_ms_saga_oath_of_the_cinder_lists',
];

const EXPECTED_BASE_CLASSES = [
  'ArchitecturalMassingAndDecayBase',
  'LeasablePremisesArchetypeBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'InterconnectedSagaThreadNodeBase',
];

test('pack_c4_culture_morningstar_harvest_tourney satisfies LazyAssetPack contract and validateAssetPackDescriptor', () => {
  assert.equal(pack, defaultPack, 'named pack and default export must reference identical object');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c4_culture_morningstar_harvest_tourney');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.deepEqual(pack.polityIds, ['kingdom_morningstar']);
  assert.deepEqual(pack.baseClassesUsed, EXPECTED_BASE_CLASSES);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 12);

  const actualIds = pack.entries.map((entry) => entry.id);
  assert.deepEqual(actualIds, EXPECTED_IDS);

  const usedSet = new Set(pack.entries.map((e) => e.baseClass));
  assert.equal(usedSet.size, EXPECTED_BASE_CLASSES.length);
  for (const cls of EXPECTED_BASE_CLASSES) {
    assert.ok(usedSet.has(cls), `baseClassesUsed entry ${cls} must be actually used`);
  }

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c4_ms_'), `entry id must start with c4_ms_: ${entry.id}`);
    assert.equal(entry.domain, 'cultures', `entry.domain must be cultures: ${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.assetId, entry.id);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors)}`
  );
  assert.equal(validation.errors.length, 0);
});

test('all JS modules in src/content/packs/cultures/morningstar_harvest_tourney pass static hygiene and import isolation gates', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(jsFiles.includes('index.js'));
  assert.ok(jsFiles.includes('voxelTourneyEngine.js'));

  const rawAffinityPattern = /好感度?\s*[+:：=-]?\s*\d+/u;

  for (const fileName of jsFiles) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const repoRelPath = `src/content/packs/cultures/morningstar_harvest_tourney/${fileName}`;
    const relFromPacks = `cultures/morningstar_harvest_tourney/${fileName}`;
    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(errors, [], `Static hygiene audit failed for ${repoRelPath}`);
    assert.equal(
      rawAffinityPattern.test(source),
      false,
      `Raw numeric affinity exposure forbidden in ${repoRelPath}`
    );
  }
});

test('all 12 Morningstar Harvest Tourney entries satisfy domain invariants and polymorphic base class behaviors', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));
  const validBodyRegions = new Set(BODY_REGIONS);

  // 1a. Royal Jousting Grandstand Pavilion
  const grandstandEntry = byId.get('c4_ms_bld_royal_jousting_grandstand_pavilion');
  assert.equal(grandstandEntry.category, 'building');
  assert.equal(grandstandEntry.allowSubmergedBelowZero, true);
  assert.equal(grandstandEntry.bounds.min.y, -2.4);
  assert.ok(grandstandEntry.buildingMeta.doorClearWidthM >= 1.4);
  assert.equal(grandstandEntry.buildingMeta.zeroFloatingVoxelsVerified, true);
  const grandstandInst = grandstandEntry.createInstance();
  assert.ok(grandstandInst instanceof ArchitecturalMassingAndDecayBase);
  assert.equal(grandstandInst.massingTopology, 'courtyard_compound');
  assert.ok(grandstandInst.computeMassingSubVolumes());
  assert.ok(grandstandInst.resolveDecaySurfaceModifiers('prosperous_dressed_stone'));

  // 1b. Sunwheat Bakery & Teahouse Leasable Premises (48 GP/week, zero raw affinity exposure)
  const bakeryEntry = byId.get('c4_ms_prem_sunwheat_bakery_teahouse');
  assert.equal(bakeryEntry.category, 'building');
  assert.equal(bakeryEntry.allowSubmergedBelowZero, true);
  assert.equal(bakeryEntry.bounds.min.y, -2.2);
  assert.ok(bakeryEntry.buildingMeta.doorClearWidthM >= 1.35);
  assert.equal(bakeryEntry.buildingMeta.zeroFloatingVoxelsVerified, true);
  const bakeryInst = bakeryEntry.createInstance();
  assert.ok(bakeryInst instanceof LeasablePremisesArchetypeBase);
  assert.equal(bakeryInst.leaseEconomySpec.weeklyRentGp, 48);
  const vacantBoard = bakeryInst.resolveSignboardWorldState(
    { x: 4, y: 0, z: -2, rotationY: 0 },
    { isLeased: false }
  );
  assert.equal(vacantBoard.isLeased, false);
  assert.equal(vacantBoard.weeklyRentGp, 48);
  const leasedBoard = bakeryInst.resolveSignboardWorldState(
    { x: 4, y: 0, z: -2, rotationY: 0 },
    { isLeased: true, customShopNameZh: '晨星金穗蜜香茶坊' }
  );
  assert.equal(leasedBoard.isLeased, true);
  assert.equal(leasedBoard.displayPlaqueZh, '晨星金穗蜜香茶坊');
  const terms = bakeryInst.evaluateLeaseTerms({ weeks: 3, landlordHiddenAffinity: 82 });
  assert.equal(terms.exposesRawAffinityNumber, false);
  assert.equal(terms.depositWaived, true);
  assert.ok(terms.effectiveWeeklyRentGp < 48);

  // 2. Market & Workshop Furnishings (2) + premises placement check
  const placedFurnishings = [];
  for (const [furnId, slotType, w, d, gx, gz] of [
    ['c4_ms_furn_brick_dome_bread_oven', 'cooking_hearth', 2, 2, 1, 1],
    ['c4_ms_furn_heraldic_lance_armor_rack', 'display_shelf', 2, 1, 6, 1],
  ]) {
    const entry = byId.get(furnId);
    assert.equal(entry.category, 'furnishing');
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.furnishingMeta.functionalSlotType, slotType);
    assert.equal(entry.furnishingMeta.footprintW, w);
    assert.equal(entry.furnishingMeta.footprintD, d);
    assert.ok(entry.interactionSockets.length >= 1);

    const inst = entry.createInstance();
    assert.ok(inst instanceof PlaceableInteriorFurnishingBase);
    const check = inst.canPlaceInPremisesGrid(bakeryInst.interiorGridSpec, gx, gz, 0);
    assert.equal(check.allowed, true, `${furnId} should fit inside Sunwheat Bakery interior grid`);
    placedFurnishings.push(inst);
  }
  const operating = bakeryInst.computeOperatingCapacityAndFootfall(placedFurnishings, []);
  assert.ok(operating && typeof operating === 'object');

  // 3. Tourney & Harvest Garments (2)
  for (const [garmentId, slot, layer, offset] of [
    ['c4_ms_garment_tourney_champion_plate_cuirass', 'upper_outfit', 3, 0.038],
    ['c4_ms_garment_harvest_wheat_ribbon_breeches', 'lower_outfit', 2, 0.024],
  ]) {
    const entry = byId.get(garmentId);
    assert.equal(entry.category, 'garment');
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.garmentMeta.slot, slot);
    assert.equal(entry.garmentMeta.shellLayer, layer);
    assert.equal(entry.garmentMeta.shellOffsetMeters, offset);
    assert.equal(entry.garmentMeta.dyeChannels.primary, true);
    assert.equal(entry.garmentMeta.dyeChannels.secondary, true);
    for (const region of entry.garmentMeta.bodyMask) {
      assert.ok(validBodyRegions.has(region), `invalid bodyMask region: ${region}`);
    }
    for (const region of entry.garmentMeta.preserveMask) {
      assert.ok(validBodyRegions.has(region), `invalid preserveMask region: ${region}`);
    }
    assert.ok(entry.createInstance() instanceof IsekaiRelicAndGuildArtifactBase);
  }

  // 4. Tourney Lance & Herald Banner Trumpet (2)
  for (const [armId, primarySock, secondarySock, stowSock] of [
    ['c4_ms_wep_blunted_coronet_tourney_lance', 'grip.R', 'grip.L', 'back.high'],
    ['c4_ms_inst_royal_herald_banner_trumpet', 'grip.R', 'grip.L', 'back.low'],
  ]) {
    const entry = byId.get(armId);
    assert.equal(entry.category, 'weapon_tool');
    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.interactionSockets.length >= 1);
    assert.equal(entry.attachmentProfile.primarySocket, primarySock);
    assert.equal(entry.attachmentProfile.secondarySocket, secondarySock);
    assert.equal(entry.attachmentProfile.stowSocket, stowSock);

    for (const grip of [
      entry.attachmentProfile.primaryGrip,
      entry.attachmentProfile.secondaryGrip,
      entry.attachmentProfile.stowGrip,
    ]) {
      const q = grip.rotation;
      const normSq = q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w;
      assert.ok(Math.abs(normSq - 1) < 1e-6, `grip quaternion must be unit length: ${armId}`);
    }

    const inst = entry.createInstance();
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.ok(inst.revealedTrueState.trueStats.enhancementBonus <= 3);
  }

  // 5. Harvest Fair Delicacies (2)
  for (const dishId of [
    'c4_ms_dish_braided_honey_brioche_basket',
    'c4_ms_dish_cinnamon_baked_apple_cider_mug',
  ]) {
    const entry = byId.get(dishId);
    assert.equal(entry.category, 'dish_tableware');
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.budget.declaredDrawCalls, 1);

    const inst = entry.createInstance();
    assert.ok(inst instanceof MonsterCulinaryIngredientAndDishBase);
    assert.equal(inst.entryKind, 'dish');
    const cooked = inst.evaluatePrepAndCookingOutcome(18);
    assert.ok(cooked && typeof cooked === 'object');
  }

  // 6. S-Rank Champion Chalice Relic (1)
  const chaliceEntry = byId.get('c4_ms_relic_golden_sheaf_champion_chalice');
  assert.equal(chaliceEntry.category, 'relic');
  assert.equal(chaliceEntry.bounds.min.y, 0);
  const chaliceInst = chaliceEntry.createInstance();
  assert.ok(chaliceInst instanceof IsekaiRelicAndGuildArtifactBase);
  assert.equal(chaliceInst.requiredGuildPlateRank, 'S');
  assert.equal(chaliceInst.canEquipWithGuildPlate('A').allowed, false);
  assert.equal(chaliceInst.canEquipWithGuildPlate('S').allowed, true);

  // 7. Cross-Act Saga Node Oath of the Cinder Lists (1)
  const sagaEntry = byId.get('c4_ms_saga_oath_of_the_cinder_lists');
  assert.equal(sagaEntry.category, 'prop');
  assert.equal(sagaEntry.bounds.min.y, 0);
  const sagaInst = sagaEntry.createInstance();
  assert.ok(sagaInst instanceof InterconnectedSagaThreadNodeBase);
  assert.equal(sagaInst.canTriggerSagaEcho({}).eligible, false);
  const readyState = {
    worldFlags: { morningstar_harvest_tourney_opened: true },
    appraisedRelics: ['c4_ms_relic_golden_sheaf_champion_chalice'],
    tastedDishes: ['c4_ms_dish_braided_honey_brioche_basket'],
    echoResonanceScore: 2,
  };
  assert.equal(sagaInst.canTriggerSagaEcho(readyState).eligible, true);
  const ripples = sagaInst.applyWorldEchoRipples(readyState);
  assert.equal(ripples.worldFlags.oath_of_cinder_lists_sworn, true);
  assert.ok(ripples.discoveredExhibits.includes('exhibit_cinder_lists_oath_rubbing'));
});

test('registerIntoWorldContentRegistry registers all 12 entries across 6 polymorphic base-class maps', () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c4_culture_morningstar_harvest_tourney');
  assert.equal(report.domain, 'cultures');
  assert.equal(report.registeredCount, 12);
  assert.equal(registry.architecturalMassingArchetypes.size, 1);
  assert.equal(registry.leasablePremisesArchetypes.size, 1);
  assert.equal(registry.interiorFurnishings.size, 2);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 5);
  assert.equal(registry.monsterCulinaryEntries.size, 2);
  assert.equal(registry.interconnectedSagaNodes.size, 1);
});

test('lazy buildVisual constructs 3-LOD greedy micro-voxel meshes within budgets and disposes cleanly via ResourceScope', async () => {
  const scope = new ResourceScope('test:pack_c4_culture_morningstar_harvest_tourney');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 12);
  assert.equal(loaded.disposed, false);

  const handles = [];
  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    const handle = entry.buildVisual({
      scope,
      variantSeed: 7,
      polityId: 'kingdom_morningstar',
      prosperityState: 'prosperous',
    });
    handles.push(handle);

    const obj = handle.object3D;
    assert.equal(obj.isMicroVoxelConstruct, true);
    assert.equal(obj.castShadow, true);
    assert.equal(obj.receiveShadow, true);
    assert.equal(obj.domain, 'cultures');
    assert.equal(obj.polityId, 'kingdom_morningstar');

    const expectedMinY = entry.bounds.min.y;
    assert.ok(
      Math.abs(obj.bounds.min.y - expectedMinY) < 1e-5,
      `${entry.id}: expected grounded min.y=${expectedMinY}, got ${obj.bounds.min.y}`
    );

    const { quadCount, vertexCount, positions, normals, indices } = obj.geometryData;
    assert.ok(quadCount > 0 && quadCount <= cap.maxPrimitives, `${entry.id}: quadCount=${quadCount}`);
    assert.ok(
      quadCount <= entry.budget.declaredPrimitives,
      `${entry.id}: quadCount ${quadCount} exceeds declaredPrimitives ${entry.budget.declaredPrimitives}`
    );
    assert.equal(vertexCount, quadCount * 4);
    assert.ok(vertexCount <= cap.maxVertices);

    // Verify outward CCW triangle winding matches vertex normal
    const i0 = indices[0] * 3;
    const i1 = indices[1] * 3;
    const i2 = indices[2] * 3;
    const e1x = positions[i1] - positions[i0];
    const e1y = positions[i1 + 1] - positions[i0 + 1];
    const e1z = positions[i1 + 2] - positions[i0 + 2];
    const e2x = positions[i2] - positions[i0];
    const e2y = positions[i2 + 1] - positions[i0 + 1];
    const e2z = positions[i2 + 2] - positions[i0 + 2];
    const cx = e1y * e2z - e1z * e2y;
    const cy = e1z * e2x - e1x * e2z;
    const cz = e1x * e2y - e1y * e2x;
    const cLen = Math.hypot(cx, cy, cz);
    assert.ok(cLen > 0, `${entry.id}: degenerate triangle`);
    const dot = (cx / cLen) * normals[i0] + (cy / cLen) * normals[i0 + 1] + (cz / cLen) * normals[i0 + 2];
    assert.ok(dot > 0.99, `${entry.id}: triangle winding does not match outward normal (dot=${dot})`);

    // Verify strict monotonic 3-LOD quad reduction
    assert.equal(obj.lodLevels.length, 3);
    const [lod0, lod1, lod2] = obj.lodLevels;
    assert.ok(
      lod0.quadCount > lod1.quadCount && lod1.quadCount > lod2.quadCount && lod2.quadCount > 0,
      `${entry.id}: expected strict LOD reduction lod0 > lod1 > lod2 > 0, got [${lod0.quadCount}, ${lod1.quadCount}, ${lod2.quadCount}]`
    );
  }

  scope.dispose();
  assert.equal(loaded.disposed, true);
  for (const handle of handles) {
    assert.equal(handle.object3D.disposed, true);
    assert.equal(handle.object3D.geometryData.quadCount, 0);
    assert.equal(handle.object3D.geometryData.positions.length, 0);
    handle.dispose();
  }
  pack.dispose();
});
