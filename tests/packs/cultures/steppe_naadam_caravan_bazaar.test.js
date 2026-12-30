/**
 * @file tests/packs/cultures/steppe_naadam_caravan_bazaar.test.js
 * Verification suite for Track C C4-05 (`pack_c4_culture_steppe_naadam_caravan_bazaar`, domain: `cultures`).
 *
 * Run with:
 *   node --test tests/packs/cultures/steppe_naadam_caravan_bazaar.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  PACK_POLITY_IDS,
  BASE_CLASSES_USED,
  NAADAM_BAZAAR_ENTRIES,
} from '../../../src/content/packs/cultures/steppe_naadam_caravan_bazaar/index.js';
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
  LeasablePremisesArchetypeBase,
  MonsterCulinaryIngredientAndDishBase,
  NaturalFaunaSizeTierArchetypeBase,
  PlaceableInteriorFurnishingBase,
  PROSPERITY_STATE_ORDER,
  QuestChainGraphBase,
  WorldContentRegistry,
  validatePlainNaturalFaunaName,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/cultures/steppe_naadam_caravan_bazaar'
);

const RAW_AFFINITY_NUMBER_LEAK_REGEX = /(?:好感度?\s*[+\-><=≥≤:]\s*\d+|affinity\s*(?:>=|<=|==|[+\-:])\s*\d+)/i;

const EXPECTED_ASSETS = [
  {
    id: 'c4_sk_bld_caravan_camel_wool_exchange',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
  },
  {
    id: 'c4_sk_prem_feltweaver_saddle_yurt_shop',
    category: 'building',
    baseClass: 'LeasablePremisesArchetypeBase',
  },
  {
    id: 'c4_sk_furn_argal_iron_tea_hearth_brazier',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
  },
  {
    id: 'c4_sk_furn_embroidered_felt_wall_divan',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
  },
  {
    id: 'c4_sk_garment_wrestler_studded_zodog_vest',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
  },
  {
    id: 'c4_sk_garment_silver_turquoise_tengri_belt',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
  },
  {
    id: 'c4_sk_wep_horn_sinew_steppe_composite_bow',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
  },
  {
    id: 'c4_sk_inst_carved_stallion_morin_khuur',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
  },
  {
    id: 'c4_sk_dish_salted_butter_millet_milk_tea_pot',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
  },
  {
    id: 'c4_sk_dish_dried_curd_boortsog_wooden_platter',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
  },
  {
    id: 'c4_sk_fauna_bactrian_wool_camel',
    category: 'fauna',
    baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  },
  {
    id: 'c4_sk_quest_great_sky_eagle_relay_race',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
  },
];

function collectJsFilesInDir(dir) {
  const out = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, item.name);
    if (item.isDirectory()) {
      out.push(...collectJsFilesInDir(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

function assertUnitQuaternion(quat, label) {
  assert.ok(quat && typeof quat === 'object', `Missing quaternion on ${label}`);
  const norm = Math.hypot(quat.x, quat.y, quat.z, quat.w);
  assert.ok(Math.abs(norm - 1.0) < 1e-4, `Non-unit quaternion norm=${norm} on ${label}`);
}

function floatArraysDiffer(a, b) {
  if (a.length !== b.length) return true;
  for (let i = 0; i < a.length; i += 1) {
    if (Math.abs(a[i] - b[i]) > 1e-5) return true;
  }
  return false;
}

test('pack_c4_culture_steppe_naadam_caravan_bazaar passes validateAssetPackDescriptor and exact 7-baseClass rules', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c4_culture_steppe_naadam_caravan_bazaar');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, ['neutral_steppe_nomad_khanate']);
  assert.deepEqual(pack.polityIds, PACK_POLITY_IDS);
  assert.equal(pack.baseClassesUsed.length, 7);
  assert.deepEqual(pack.baseClassesUsed, BASE_CLASSES_USED);
  assert.equal(pack.entries.length, 12);
  assert.equal(pack.entries.length, NAADAM_BAZAAR_ENTRIES.length);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  const usedClasses = new Set();
  for (let i = 0; i < EXPECTED_ASSETS.length; i += 1) {
    const exp = EXPECTED_ASSETS[i];
    const entry = pack.entries[i];
    const bv = entry.budgetVariant;
    assert.equal(entry.craftTier, 'v3_mastercraft', `${entry.id} must report v3_mastercraft craftTier`);
    assert.ok(bv, `${entry.id} must preserve original v2_sculpted entry on budgetVariant`);
    assert.equal(bv.id, NAADAM_BAZAAR_ENTRIES[i].id, `${entry.id} budgetVariant id must match NAADAM_BAZAAR_ENTRIES`);
    assert.equal(bv.category, NAADAM_BAZAAR_ENTRIES[i].category);
    assert.equal(bv.baseClass, NAADAM_BAZAAR_ENTRIES[i].baseClass);
    assert.equal(entry.id, exp.id);
    assert.equal(entry.category, exp.category);
    assert.equal(entry.baseClass, exp.baseClass);
    assert.equal(entry.domain, 'cultures');
    assert.ok(entry.id.startsWith('c4_sk_'));
    assert.equal(entry.iconRecipe.recipeId, `icon_${exp.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c4_sk_'));
    assert.equal(entry.iconRecipe.geometryId, `geo_${exp.id}`);
    usedClasses.add(entry.baseClass);

    const cap = ASSET_BUDGETS[entry.category];
    for (const target of [entry, bv]) {
      assert.ok(target.budget.maxPrimitives <= cap.maxPrimitives);
      assert.ok(target.budget.declaredPrimitives <= target.budget.maxPrimitives);
      assert.ok(target.budget.maxVertices <= cap.maxVertices);
      assert.ok(target.budget.declaredVertices <= target.budget.maxVertices);
      assert.ok(target.budget.maxDrawCalls <= cap.maxDrawCalls);
      assert.ok(target.budget.declaredDrawCalls <= target.budget.maxDrawCalls);
      assert.equal(target.budget.usesSmoothPrimitives, false);
      assert.deepEqual(target.budget.geometryPrimitives, [
        'greedy_voxel_quads',
        'stepped_micro_voxel_boxes',
      ]);
    }
  }

  assert.equal(usedClasses.size, 7);
  assert.deepEqual(Array.from(usedClasses).sort(), [...pack.baseClassesUsed].sort());
});

test('auditPackJsSource scans all JS files in cultures/steppe_naadam_caravan_bazaar with 0 violations and 0 raw affinity leaks', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.ok(jsFiles.length >= 3);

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
    assert.equal(errors.length, 0, `Violations in ${repoRelPath}: ${JSON.stringify(errors, null, 2)}`);
    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
    assert.equal(
      RAW_AFFINITY_NUMBER_LEAK_REGEX.test(source),
      false,
      `Forbidden raw affinity number pattern found in ${repoRelPath}`
    );
  }
});

test('registerIntoWorldContentRegistry registers all 12 Naadam & Caravan entries across 7 base classes', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c4_culture_steppe_naadam_caravan_bazaar');
  assert.equal(report.domain, 'cultures');
  assert.equal(report.registeredCount, 12);
  assert.deepEqual(report.byBaseClass, {
    ArchitecturalMassingAndDecayBase: 1,
    LeasablePremisesArchetypeBase: 1,
    PlaceableInteriorFurnishingBase: 2,
    IsekaiRelicAndGuildArtifactBase: 4,
    MonsterCulinaryIngredientAndDishBase: 2,
    NaturalFaunaSizeTierArchetypeBase: 1,
    QuestChainGraphBase: 1,
  });

  const counts = registry.getSummaryCounts();
  assert.equal(counts.architecturalMassingArchetypes, 1);
  assert.equal(counts.leasablePremisesArchetypes, 1);
  assert.equal(counts.interiorFurnishings, 2);
  assert.equal(counts.isekaiRelicsAndArtifacts, 4);
  assert.equal(counts.monsterCulinaryEntries, 2);
  assert.equal(counts.naturalFaunaArchetypes, 1);
  assert.equal(counts.questChains, 1);

  const exchange = registry.architecturalMassingArchetypes.get('c4_sk_bld_caravan_camel_wool_exchange');
  assert.ok(exchange instanceof ArchitecturalMassingAndDecayBase);
  assert.equal(exchange.computeMassingSubVolumes(11).isMatchboxSingleBox, false);

  const yurtShop = registry.leasablePremisesArchetypes.get('c4_sk_prem_feltweaver_saddle_yurt_shop');
  assert.ok(yurtShop instanceof LeasablePremisesArchetypeBase);
  assert.equal(yurtShop.leaseEconomySpec.weeklyRentGp, 42);
  const terms = yurtShop.evaluateLeaseTerms({ weeks: 2, landlordHiddenAffinity: 82 });
  assert.equal(terms.exposesRawAffinityNumber, false);
  assert.equal(terms.depositWaived, true);
  const board = yurtShop.resolveSignboardWorldState({ x: 0, y: 0, z: 0 }, { isLeased: false });
  assert.equal(RAW_AFFINITY_NUMBER_LEAK_REGEX.test(board.displayPlaqueZh), false);

  for (const f of registry.interiorFurnishings.values()) {
    assert.ok(f instanceof PlaceableInteriorFurnishingBase);
  }
  for (const r of registry.isekaiRelicsAndArtifacts.values()) {
    assert.ok(r instanceof IsekaiRelicAndGuildArtifactBase);
  }
  for (const d of registry.monsterCulinaryEntries.values()) {
    assert.ok(d instanceof MonsterCulinaryIngredientAndDishBase);
    assert.equal(d.evaluatePrepAndCookingOutcome(15).safeToEat, true);
  }

  const camel = registry.naturalFaunaArchetypes.get('c4_sk_fauna_bactrian_wool_camel');
  assert.ok(camel instanceof NaturalFaunaSizeTierArchetypeBase);
  assert.equal(camel.name, '双峰绒驼');
  assert.equal(camel.sizeTier, 'large_beast');
  assert.equal(validatePlainNaturalFaunaName(camel.name).valid, true);

  const quest = registry.questChains.get('c4_sk_quest_great_sky_eagle_relay_race');
  assert.ok(quest instanceof QuestChainGraphBase);
  assert.ok(quest.stages.length >= 3);
  const startStage = quest.getStage(quest.startStageId);
  assert.ok(startStage && startStage.nextStageIds.length === 2);

  const scope = new ResourceScope('test_naadam_culture_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 12);
  scope.dispose();
});

test('category-specific contracts: -2.2m exchange & 42GP yurt shop, 2x2 hearth & 3x1 divan, L3 zodog & belt dyes, unit-quat bow & morin khuur, 1-DC tea dishes, camel & 3-stage quest', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));

  // 1. Caravan Exchange (doorClearWidthM >= 1.4) & Leasable Yurt Shop (doorClearWidthM >= 1.35, 42 GP)
  // Top-level v3_mastercraft buildings use 14 * 0.0625m = -0.875m plinths; preserved v2_sculpted budgetVariants retain -2.2m.
  const exchange = byId.get('c4_sk_bld_caravan_camel_wool_exchange');
  assert.equal(exchange.allowSubmergedBelowZero, true);
  assert.equal(exchange.bounds.min.y, -0.875);
  assert.equal(exchange.budgetVariant.allowSubmergedBelowZero, true);
  assert.equal(exchange.budgetVariant.bounds.min.y, -2.2);
  assert.ok(exchange.buildingMeta.doorClearWidthM >= 1.4);

  const yurtShop = byId.get('c4_sk_prem_feltweaver_saddle_yurt_shop');
  assert.equal(yurtShop.allowSubmergedBelowZero, true);
  assert.equal(yurtShop.bounds.min.y, -0.875);
  assert.equal(yurtShop.budgetVariant.allowSubmergedBelowZero, true);
  assert.equal(yurtShop.budgetVariant.bounds.min.y, -2.2);
  assert.ok(yurtShop.buildingMeta.doorClearWidthM >= 1.35);

  for (const bEntry of [exchange, yurtShop]) {
    assert.equal(bEntry.buildingMeta.zeroFloatingVoxelsVerified, true);
    const bv = bEntry.budgetVariant;
    assert.equal(bv.buildingMeta.zeroFloatingVoxelsVerified, true);
    for (const state of PROSPERITY_STATE_ORDER) {
      const h = bv.buildVisual({ prosperityState: state, variantSeed: 55 });
      assert.equal(h.object3D.voxelStats.floatingVoxelsAfterPrune, 0);
      assert.equal(h.object3D.voxelStats.boundsMinY, -2.2);
      assert.ok(h.object3D.voxelStats.vertexCount <= bv.budget.maxVertices);
      h.dispose();
    }
    const hv3 = bEntry.buildVisual({ prosperityState: 'prosperous', variantSeed: 55 });
    assert.equal(hv3.craftTier, 'v3_mastercraft');
    assert.equal(hv3.stats.hasBakedAO, true);
    assert.equal(hv3.bounds.min.y, -0.875);
    assert.ok(hv3.stats.vertexCount > 0);
    hv3.dispose();
  }

  // 2. Furnishings (2x2 cooking_hearth & 3x1 bed_rest)
  const hearth = byId.get('c4_sk_furn_argal_iron_tea_hearth_brazier');
  assert.equal(hearth.bounds.min.y, 0);
  assert.equal(hearth.furnishingMeta.functionalSlotType, 'cooking_hearth');
  assert.equal(hearth.furnishingMeta.footprintW, 2);
  assert.equal(hearth.furnishingMeta.footprintD, 2);
  assert.ok(hearth.furnishingMeta.interactionSockets.length >= 1);

  const divan = byId.get('c4_sk_furn_embroidered_felt_wall_divan');
  assert.equal(divan.bounds.min.y, 0);
  assert.equal(divan.furnishingMeta.functionalSlotType, 'bed_rest');
  assert.equal(divan.furnishingMeta.footprintW, 3);
  assert.equal(divan.furnishingMeta.footprintD, 1);
  assert.ok(divan.furnishingMeta.interactionSockets.length >= 1);

  // 3. Garments (budgetVariant preserves shellOffsetMeters 0.034 & 0.035; Wave 9c/10c top-level use 0.028 & 0.042)
  const zodog = byId.get('c4_sk_garment_wrestler_studded_zodog_vest');
  const belt = byId.get('c4_sk_garment_silver_turquoise_tengri_belt');
  assert.equal(zodog.garmentMeta.slot, 'upper_outfit');
  assert.equal(zodog.garmentMeta.shellLayer, 3);
  assert.equal(zodog.garmentMeta.shellOffsetMeters, 0.028);
  assert.equal(zodog.budgetVariant.garmentMeta.shellOffsetMeters, 0.034);
  assert.equal(belt.garmentMeta.slot, 'waist_ornament');
  assert.equal(belt.garmentMeta.shellLayer, 3);
  assert.equal(belt.garmentMeta.shellOffsetMeters, 0.042);
  assert.equal(belt.budgetVariant.garmentMeta.shellOffsetMeters, 0.035);

  for (const gEntry of [zodog, belt]) {
    assert.equal(gEntry.bounds.min.y, 0);
    assert.equal(gEntry.budgetVariant.bounds.min.y, 0);
    assert.ok(gEntry.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
    const bv = gEntry.budgetVariant;
    const h0 = bv.buildVisual({});
    const h1 = bv.buildVisual({ primaryDyeHex: 0x991b1b, secondaryDyeHex: '#10b981' });
    const fab0 = h0.object3D.mesh.subMeshes.find((m) => m.channelRole === 'dyeable_fabric');
    const fab1 = h1.object3D.mesh.subMeshes.find((m) => m.channelRole === 'dyeable_fabric');
    const hw0 = h0.object3D.mesh.subMeshes.find((m) => m.channelRole === 'hardware_fixed');
    const hw1 = h1.object3D.mesh.subMeshes.find((m) => m.channelRole === 'hardware_fixed');
    assert.equal(floatArraysDiffer(fab0.colors, fab1.colors), true);
    assert.deepEqual(Array.from(hw0.colors), Array.from(hw1.colors));
    h0.dispose();
    h1.dispose();
  }

  // 4. Composite Bow (grip.L + grip.R, stow back.high) & Morin Khuur (grip.L + grip.R, stow back.low)
  const bow = byId.get('c4_sk_wep_horn_sinew_steppe_composite_bow');
  assert.equal(bow.bounds.min.y, 0);
  assert.equal(bow.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(bow.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(bow.attachmentProfile.stowSocket, 'back.high');
  assertUnitQuaternion(bow.attachmentProfile.primaryGrip.rotation, 'bow.primaryGrip');
  assertUnitQuaternion(bow.attachmentProfile.secondaryGrip.rotation, 'bow.secondaryGrip');
  assertUnitQuaternion(bow.attachmentProfile.stowGrip.rotation, 'bow.stowGrip');

  const morin = byId.get('c4_sk_inst_carved_stallion_morin_khuur');
  assert.equal(morin.bounds.min.y, 0);
  assert.equal(morin.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(morin.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(morin.attachmentProfile.stowSocket, 'back.low');
  assertUnitQuaternion(morin.attachmentProfile.primaryGrip.rotation, 'morin.primaryGrip');
  assertUnitQuaternion(morin.attachmentProfile.secondaryGrip.rotation, 'morin.secondaryGrip');
  assertUnitQuaternion(morin.attachmentProfile.stowGrip.rotation, 'morin.stowGrip');

  // 5. Tea & Curd Dishes (preserved v2_sculpted budgetVariant enforces declaredDrawCalls === 1 and actual drawCalls === 1)
  for (const dId of [
    'c4_sk_dish_salted_butter_millet_milk_tea_pot',
    'c4_sk_dish_dried_curd_boortsog_wooden_platter',
  ]) {
    const dish = byId.get(dId);
    const bv = dish.budgetVariant;
    assert.equal(dish.bounds.min.y, 0);
    assert.equal(bv.bounds.min.y, 0);
    assert.equal(bv.budget.declaredDrawCalls, 1);
    const hd = bv.buildVisual({});
    assert.equal(hd.object3D.voxelStats.drawCalls, 1);
    assert.ok(hd.object3D.voxelStats.vertexCount <= 2400);
    hd.dispose();
    const hv3 = dish.buildVisual({});
    assert.equal(hv3.craftTier, 'v3_mastercraft');
    assert.equal(hv3.stats.hasBakedAO, true);
    assert.ok(hv3.stats.vertexCount > 0 && hv3.stats.drawCalls >= 1);
    hv3.dispose();
  }

  // 6. Plain Bactrian Wool Camel & 3-Stage Relay Quest Prop
  const camel = byId.get('c4_sk_fauna_bactrian_wool_camel');
  assert.equal(camel.bounds.min.y, 0);
  assert.equal(camel.name, '双峰绒驼');
  assert.equal(camel.creatureMeta.plainNamingVerified, true);
  assert.equal(camel.creatureMeta.sizeTier, 'large_beast');

  const questProp = byId.get('c4_sk_quest_great_sky_eagle_relay_race');
  assert.equal(questProp.bounds.min.y, 0);
  assert.equal(questProp.category, 'prop');
  const qInst = questProp.createInstance();
  assert.ok(qInst.getStage('stage_1_naadam_oath_and_mount_check'));
  assert.ok(qInst.getStage('stage_2_gale_canyon_falcon_shortcut'));
  assert.ok(qInst.getStage('stage_2_caravan_sandstorm_detour'));
  assert.equal(qInst.getStage('stage_3_golden_arrow_kurultai_finale').isTerminal, true);
});

test('all 12 Naadam & Caravan assets buildVisual respect v2 budgetVariant caps, v3_mastercraft contracts, and release ResourceScope cleanly', () => {
  for (const asset of pack.entries) {
    assert.equal(asset.craftTier, 'v3_mastercraft', `${asset.id} top-level entry must report v3_mastercraft craftTier`);
    assert.ok(asset.budgetVariant, `${asset.id} must expose preserved v2_sculpted budgetVariant`);

    const entry = asset.budgetVariant;
    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope });
    const stats = handle.object3D.voxelStats;

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.object3D.isGroup, true);
    assert.equal(stats.boundsMinY, entry.bounds.min.y);
    assert.ok(stats.vertexCount > 0 && stats.vertexCount <= entry.budget.maxVertices);
    assert.ok(stats.drawCalls >= 1 && stats.drawCalls <= entry.budget.maxDrawCalls);
    assert.ok(scope.getStats().activeHandles > 0);

    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.children.length, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    handle.dispose();
    scope.dispose();

    const v3Scope = new ResourceScope(`scope_v3_${asset.id}`);
    const v3Handle = asset.buildVisual({ scope: v3Scope });
    assert.equal(v3Handle.assetId, asset.id);
    const expectedHandleTier = asset.category === 'garment' ? 'v2_sculpted' : 'v3_mastercraft';
    assert.equal(v3Handle.craftTier, expectedHandleTier);
    assert.equal(v3Handle.stats.hasBakedAO, true);
    assert.ok(v3Handle.stats.vertexCount > 0);
    assert.ok(v3Handle.stats.drawCalls >= 1);
    assert.ok(
      Math.abs(v3Handle.bounds.min.y - asset.bounds.min.y) <= 0.001,
      `${asset.id} v3 bounds.min.y ${v3Handle.bounds.min.y} !== ${asset.bounds.min.y}`
    );
    v3Handle.dispose();
    const isV3Disposed = asset.category === 'garment'
      ? (typeof v3Handle.isDisposed === 'function' ? v3Handle.isDisposed() : v3Handle.isDisposed)
      : v3Handle.disposed;
    assert.equal(isV3Disposed, true, `${asset.id} v3 handle must report disposed state`);
    assert.equal(v3Scope.getStats().activeHandles, 0);
    v3Handle.dispose();
    v3Scope.dispose();
  }
});
