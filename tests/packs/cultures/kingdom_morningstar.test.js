/**
 * @file tests/packs/cultures/kingdom_morningstar.test.js
 * Unit and contract verification suite for Track C Carbon Subagent C3-01:
 * `pack_c3_culture_kingdom_morningstar` (Morningstar Crown Lands 12-piece cultural asset pack).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/cultures/kingdom_morningstar/index.js';
import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  validateAssetPackDescriptor,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  QuestChainGraphBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(__dirname, '../../../src/content/packs/cultures/kingdom_morningstar');

const EXPECTED_IDS = [
  'c3_ms_bld_griffin_chancery_manor',
  'c3_ms_bld_abbey_meadery_cloister',
  'c3_ms_furn_royal_seal_oak_high_desk',
  'c3_ms_furn_stained_heraldic_hearth',
  'c3_ms_garment_suncrest_chancellor_surcoat',
  'c3_ms_garment_griffin_coronet_circlet',
  'c3_ms_wep_sunblade_ceremonial_claymore',
  'c3_ms_inst_abbey_chime_psaltery',
  'c3_ms_dish_gilded_venison_wellington',
  'c3_ms_dish_spiced_abbey_mead_carafe',
  'c3_ms_relic_first_king_sun_signet',
  'c3_ms_quest_charter_of_wheatwind_valley',
];

test('pack_c3_culture_kingdom_morningstar satisfies LazyAssetPack contract and validateAssetPackDescriptor', () => {
  assert.equal(pack, defaultPack, 'named pack and default export must reference identical object');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c3_culture_kingdom_morningstar');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.deepEqual(pack.polityIds, ['kingdom_morningstar']);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 12);

  const actualIds = pack.entries.map((entry) => entry.id);
  assert.deepEqual(actualIds, EXPECTED_IDS);

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c3_ms_'), `entry id must start with c3_ms_: ${entry.id}`);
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

test('all JS modules in src/content/packs/cultures/kingdom_morningstar pass static hygiene gate', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(jsFiles.includes('index.js'));
  assert.ok(jsFiles.includes('voxelCultureEngine.js'));

  for (const fileName of jsFiles) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relLabel = `src/content/packs/cultures/kingdom_morningstar/${fileName}`;
    const errors = auditPackJsSource(source, relLabel);
    assert.deepEqual(errors, [], `Static hygiene audit failed for ${relLabel}`);
  }
});

test('category-specific Morningstar cultural domain invariants and polymorphic methods hold across all 12 entries', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));
  const validBodyRegions = new Set(BODY_REGIONS);

  // 1. Buildings (2)
  for (const [bldId, expectedTopology] of [
    ['c3_ms_bld_griffin_chancery_manor', 'jettied_upper'],
    ['c3_ms_bld_abbey_meadery_cloister', 'courtyard_compound'],
  ]) {
    const entry = byId.get(bldId);
    assert.equal(entry.category, 'building');
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.bounds.min.y, -2.4);
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.35);
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);

    const inst = entry.createInstance();
    assert.ok(inst instanceof ArchitecturalMassingAndDecayBase);
    assert.equal(inst.massingTopology, expectedTopology);
    const massing = inst.computeMassingSubVolumes();
    assert.ok(massing && typeof massing === 'object');
    const decay = inst.resolveDecaySurfaceModifiers('prosperous_dressed_stone');
    assert.ok(decay.dressedAshlarPolishRate >= 0);
  }

  // 2. Interior Furnishings (2)
  for (const [furnId, slotType, w, d] of [
    ['c3_ms_furn_royal_seal_oak_high_desk', 'counter', 3, 1],
    ['c3_ms_furn_stained_heraldic_hearth', 'cooking_hearth', 2, 2],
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
    const box = inst.getRotatedFootprintBox(0);
    assert.equal(box.spanW, w);
    assert.equal(box.spanD, d);
    const placement = inst.canPlaceInPremisesGrid({ gridW: 8, gridD: 8 }, 1, 1, 0);
    assert.ok(placement && typeof placement === 'object');
    const contrib = inst.getPremisesContribution();
    assert.ok(contrib.comfortScoreDelta > 0);
  }

  // 3. Cultural Garments (2)
  for (const [garmentId, slot, layer, offset] of [
    ['c3_ms_garment_suncrest_chancellor_surcoat', 'upper_outfit', 3, 0.036],
    ['c3_ms_garment_griffin_coronet_circlet', 'headwear_hat', 2, 0.024],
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

  // 4. Ceremonial Weapon & Musical Instrument (2)
  for (const [armId, primarySock, secondarySock, stowSock] of [
    ['c3_ms_wep_sunblade_ceremonial_claymore', 'grip.R', 'grip.L', 'back.high'],
    ['c3_ms_inst_abbey_chime_psaltery', 'grip.L', 'grip.R', 'back.low'],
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

  // 5. Royal Cuisine & Tableware (2)
  for (const dishId of [
    'c3_ms_dish_gilded_venison_wellington',
    'c3_ms_dish_spiced_abbey_mead_carafe',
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

  // 6. A-Rank Royal Signet Relic (1)
  const relicEntry = byId.get('c3_ms_relic_first_king_sun_signet');
  assert.equal(relicEntry.category, 'relic');
  assert.equal(relicEntry.bounds.min.y, 0);
  const relicInst = relicEntry.createInstance();
  assert.ok(relicInst instanceof IsekaiRelicAndGuildArtifactBase);
  assert.equal(relicInst.requiredGuildPlateRank, 'A');
  assert.equal(relicInst.canEquipWithGuildPlate('B').allowed, false);
  assert.equal(relicInst.canEquipWithGuildPlate('A').allowed, true);

  // 7. 3-Stage Branching Autonomy Charter Quest (1)
  const questEntry = byId.get('c3_ms_quest_charter_of_wheatwind_valley');
  assert.equal(questEntry.category, 'prop');
  assert.equal(questEntry.bounds.min.y, 0);
  const questInst = questEntry.createInstance();
  assert.ok(questInst instanceof QuestChainGraphBase);
  assert.equal(questInst.stages.length, 3);
  const stage1 = questInst.getStage('stage_1_chancery_audit');
  const stage3 = questInst.getStage('stage_3_charter_adjudication');
  assert.equal(stage1.id, 'stage_1_chancery_audit');
  assert.equal(stage3.branches.length, 3);
});

test('registerIntoWorldContentRegistry registers all 12 Morningstar assets across 5 base-class maps', () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c3_culture_kingdom_morningstar');
  assert.equal(report.domain, 'cultures');
  assert.equal(report.registeredCount, 12);
  assert.equal(registry.architecturalMassingArchetypes.size, 2);
  assert.equal(registry.interiorFurnishings.size, 2);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 5);
  assert.equal(registry.monsterCulinaryEntries.size, 2);
  assert.equal(registry.questChains.size, 1);
});

test('lazy buildVisual constructs 3-LOD greedy micro-voxel meshes within budgets and disposes cleanly via ResourceScope', async () => {
  const scope = new ResourceScope('test:pack_c3_culture_kingdom_morningstar');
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

    const expectedMinY = entry.category === 'building' ? -2.4 : 0;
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

    // Verify outward CCW winding matches vertex normal on first triangle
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

    // Verify strictly monotonic 3-LOD quad reduction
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
    // Idempotent second dispose call
    handle.dispose();
  }
  pack.dispose();
});
