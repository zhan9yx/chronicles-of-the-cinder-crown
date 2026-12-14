/**
 * @file tests/packs/cultures/copperanvil_deepforge_railworks.test.js
 * Contract, source hygiene, 4-level import isolation, 6-BFS zero-floating-voxel,
 * 7-base-class WorldContentRegistry integration, zero-raw-affinity-number audit,
 * and micro-voxel budget verification for Track C Carbon Subagent C4-02
 * (`pack_c4_culture_copperanvil_deepforge_railworks`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  DEEPFORGE_BASE_CLASSES_USED,
  DEEPFORGE_POLITY_IDS,
} from '../../../src/content/packs/cultures/copperanvil_deepforge_railworks/index.js';
import { DEEPFORGE_ASSET_SPECS } from '../../../src/content/packs/cultures/copperanvil_deepforge_railworks/deepforgeCatalog.js';
import { verifyZeroFloatingVoxels6Bfs } from '../../../src/content/packs/cultures/copperanvil_deepforge_railworks/deepforgeMesher.js';
import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  validateAssetPackDescriptor,
  validateBodyProfile,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  ArchitecturalMassingAndDecayBase,
  ArticulatedCreatureSculptBase,
  HiredNpcStaffContractBase,
  IsekaiRelicAndGuildArtifactBase,
  LabyrinthInhabitedStructureBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/cultures/copperanvil_deepforge_railworks'
);

const EXPECTED_12_IDS = [
  'c4_ca_bld_blast_furnace_trip_hammer_foundry',
  'c4_ca_lab_minecart_turntable_switchhouse',
  'c4_ca_furn_double_horn_mithril_anvil_station',
  'c4_ca_furn_basalt_quenching_oil_trough',
  'c4_ca_garment_welder_amber_goggle_mask',
  'c4_ca_garment_steelcap_foundry_sabaton_boots',
  'c4_ca_wep_runic_forge_maul_hammer',
  'c4_ca_inst_resonant_basalt_lithophone',
  'c4_ca_dish_coal_baked_mushroom_meat_pasty',
  'c4_ca_dish_molten_cheese_stout_fondue_pot',
  'c4_ca_mon_steam_slag_furnace_golem',
  'c4_ca_staff_master_assay_forgesmith',
];

function assertUnitQuaternion(q, label) {
  const normSq = q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w;
  assert.ok(Math.abs(normSq - 1) < 1e-6, `${label} must be a unit quaternion, got norm^2=${normSq}`);
}

test('validateAssetPackDescriptor passes 100% for all 12 Deepforge Railworks entries across 7 base classes', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c4_culture_copperanvil_deepforge_railworks');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, DEEPFORGE_POLITY_IDS);
  assert.deepEqual(pack.polityIds, ['commonwealth_copperanvil']);
  assert.equal(pack.baseClassesUsed.length, 7);
  assert.deepEqual(pack.baseClassesUsed, DEEPFORGE_BASE_CLASSES_USED);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.entries.length, 12);
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_12_IDS
  );

  // Exact 1-to-1 coverage of all 7 base classes
  const usedBaseClasses = new Set(pack.entries.map((e) => e.baseClass));
  assert.equal(usedBaseClasses.size, 7);
  for (const cls of pack.baseClassesUsed) {
    assert.equal(usedBaseClasses.has(cls), true, `baseClass ${cls} must be used by entries`);
  }

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c4_ca_'));
    assert.equal(entry.domain, 'cultures');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c4_ca_'));
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }

  // Specific grounding & doorway bounds for the 2 buildings
  const foundry = pack.entries.find((e) => e.id === 'c4_ca_bld_blast_furnace_trip_hammer_foundry');
  assert.equal(foundry.allowSubmergedBelowZero, true);
  assert.equal(foundry.bounds.min.y, -2.6);
  assert.ok(foundry.buildingMeta.doorClearWidthM >= 1.45);
  assert.equal(foundry.buildingMeta.zeroFloatingVoxelsVerified, true);

  const switchhouse = pack.entries.find((e) => e.id === 'c4_ca_lab_minecart_turntable_switchhouse');
  assert.equal(switchhouse.allowSubmergedBelowZero, true);
  assert.equal(switchhouse.bounds.min.y, -2.4);
  assert.ok(switchhouse.buildingMeta.doorClearWidthM >= 1.4);
  assert.equal(switchhouse.buildingMeta.zeroFloatingVoxelsVerified, true);

  for (const entry of pack.entries) {
    if (entry.category !== 'building') {
      assert.equal(Object.is(entry.bounds.min.y, 0), true, `${entry.id} bounds.min.y must be 0`);
    }
  }
});

test('auditPackJsSource and 4-level relative import isolation pass with 0 violations', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(jsFiles.includes('index.js'));

  const allowedTargets = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
    ...jsFiles.map((f) => `src/content/packs/cultures/copperanvil_deepforge_railworks/${f}`),
  ]);

  for (const fileName of jsFiles) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `cultures/copperanvil_deepforge_railworks/${fileName}`;
    const repoRelPath = `src/content/packs/cultures/copperanvil_deepforge_railworks/${fileName}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `auditPackJsSource failed on ${repoRelPath}`);

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot chars`);

    const smooth = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smooth.ok, true, JSON.stringify(smooth.errors));

    const imports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    for (const imp of [...imports.staticImports, ...imports.dynamicImports]) {
      assert.equal(imp.exists, true, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      assert.equal(
        allowedTargets.has(imp.resolved),
        true,
        `Forbidden import "${imp.specifier}" -> "${imp.resolved}" in ${repoRelPath}`
      );
    }
  }
});

test('6-BFS zero-floating-voxel audit, 7-base-class registry dispatch, and zero-raw-affinity rules pass', async () => {
  // 1. 6-connected BFS 0-floating-voxel check across all 12 sculpts
  for (const spec of DEEPFORGE_ASSET_SPECS) {
    const bfs = verifyZeroFloatingVoxels6Bfs(spec.id);
    assert.equal(bfs.ok, true, `${spec.id} failed V2 6-BFS connectivity`);
    assert.equal(bfs.floatingVoxelCount, 0, `${spec.id} has floating voxels`);
    const boxBfs = verifyZeroFloatingVoxels6Bfs(spec.boxes);
    assert.equal(boxBfs.ok, true, `${spec.id} boxes failed 6-BFS connectivity`);
  }

  // 2. Register into WorldContentRegistry across all 7 maps
  const registry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(summary.packId, 'pack_c4_culture_copperanvil_deepforge_railworks');
  assert.equal(summary.domain, 'cultures');
  assert.equal(summary.registeredCount, 12);

  assert.equal(registry.architecturalMassingArchetypes.size, 1);
  assert.equal(registry.labyrinthInhabitedStructures.size, 1);
  assert.equal(registry.interiorFurnishings.size, 2);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 4);
  assert.equal(registry.monsterCulinaryEntries.size, 2);
  assert.equal(registry.creatureSculpts.size, 1);
  assert.equal(registry.hiredNpcStaffContracts.size, 1);

  // Building 1: T_junction Trip-Hammer Foundry
  const foundry = registry.architecturalMassingArchetypes.get(
    'c4_ca_bld_blast_furnace_trip_hammer_foundry'
  );
  assert.ok(foundry instanceof ArchitecturalMassingAndDecayBase);
  assert.equal(foundry.massingTopology, 'T_junction');
  assert.equal(foundry.computeMassingSubVolumes(11).isMatchboxSingleBox, false);

  // Building 2: Subterranean Labyrinth Switchhouse (-2.4m skirt + journal anchor)
  const switchhouse = registry.labyrinthInhabitedStructures.get(
    'c4_ca_lab_minecart_turntable_switchhouse'
  );
  assert.ok(switchhouse instanceof LabyrinthInhabitedStructureBase);
  const fp = switchhouse.getStructureFootprintAndJournalAnchor({ x: 20, y: -30, z: 15, rotationY: 0 });
  assert.equal(fp.foundationSkirtDepthM, 2.4);
  assert.equal(fp.foundationBottomLocalY, -2.4);
  assert.equal(fp.isEnterableInterior, true);
  assert.ok(fp.primaryJournalAnchor && fp.primaryJournalAnchor.titleZh.includes('转盘'));

  // Furnishings: 2x1 workbench_anvil & 2x1 storage_chest quenching trough
  const anvil = registry.interiorFurnishings.get('c4_ca_furn_double_horn_mithril_anvil_station');
  const trough = registry.interiorFurnishings.get('c4_ca_furn_basalt_quenching_oil_trough');
  assert.ok(anvil instanceof PlaceableInteriorFurnishingBase);
  assert.ok(trough instanceof PlaceableInteriorFurnishingBase);
  assert.equal(anvil.functionalSlotType, 'workbench_anvil');
  assert.equal(anvil.footprintW, 2);
  assert.equal(anvil.footprintD, 1);
  assert.equal(trough.functionalSlotType, 'storage_chest');
  assert.equal(trough.footprintW, 2);
  assert.equal(trough.footprintD, 1);

  // Garments: face_accessory & footwear_shoes
  const maskEntry = pack.entries.find((e) => e.id === 'c4_ca_garment_welder_amber_goggle_mask');
  const bootsEntry = pack.entries.find((e) => e.id === 'c4_ca_garment_steelcap_foundry_sabaton_boots');
  assert.equal(maskEntry.garmentMeta.slot, 'face_accessory');
  assert.equal(maskEntry.garmentMeta.shellLayer, 3);
  assert.equal(maskEntry.garmentMeta.shellOffsetMeters, 0.034);
  assert.equal(bootsEntry.garmentMeta.slot, 'footwear_shoes');
  assert.equal(bootsEntry.garmentMeta.shellLayer, 3);
  assert.equal(bootsEntry.garmentMeta.shellOffsetMeters, 0.03);
  for (const g of [maskEntry, bootsEntry]) {
    assert.ok(g.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
    assert.deepEqual(g.garmentMeta.dyeChannels, {
      primary: true,
      secondary: true,
      hardwareFixed: true,
    });
  }

  // Weapons & Lithophone: unit quaternions, socket order, and bonuses <= +3
  const maulEntry = pack.entries.find((e) => e.id === 'c4_ca_wep_runic_forge_maul_hammer');
  const lithoEntry = pack.entries.find((e) => e.id === 'c4_ca_inst_resonant_basalt_lithophone');
  assert.equal(maulEntry.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(maulEntry.attachmentProfile.secondarySocket, 'grip.L');
  assert.equal(maulEntry.attachmentProfile.stowSocket, 'back.high');
  assert.equal(lithoEntry.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(lithoEntry.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(lithoEntry.attachmentProfile.stowSocket, 'back.low');
  for (const item of [maulEntry, lithoEntry]) {
    assertUnitQuaternion(item.attachmentProfile.primaryGrip.rotation, `${item.id}.primaryGrip`);
    assertUnitQuaternion(item.attachmentProfile.secondaryGrip.rotation, `${item.id}.secondaryGrip`);
    assertUnitQuaternion(item.attachmentProfile.stowGrip.rotation, `${item.id}.stowGrip`);
    const artifact = registry.isekaiRelicsAndArtifacts.get(item.id);
    assert.ok(artifact instanceof IsekaiRelicAndGuildArtifactBase);
    for (const [statKey, val] of Object.entries(artifact.revealedTrueState.trueStats)) {
      if (typeof val === 'number' && statKey.toLowerCase().includes('bonus')) {
        assert.ok(val <= 3, `${item.id} ${statKey} (${val}) must be <= +3`);
      }
    }
  }

  // Hearth Dishes: 1 draw call + dwarf chef tasting reaction
  for (const dId of [
    'c4_ca_dish_coal_baked_mushroom_meat_pasty',
    'c4_ca_dish_molten_cheese_stout_fondue_pot',
  ]) {
    const dEntry = pack.entries.find((e) => e.id === dId);
    assert.equal(dEntry.budget.declaredDrawCalls, 1);
    const dish = registry.monsterCulinaryEntries.get(dId);
    assert.ok(dish instanceof MonsterCulinaryIngredientAndDishBase);
    const cook = dish.evaluatePrepAndCookingOutcome(17, { chefSkillBonus: 3 });
    assert.equal(cook.safeToEat, true);
    assert.equal(cook.dishQuality, 'senshi_masterpiece_feast');
  }

  // Steam Slag Furnace Golem: ac === 19, valid creatureMeta & articulated rig animation
  const golemEntry = pack.entries.find((e) => e.id === 'c4_ca_mon_steam_slag_furnace_golem');
  assert.equal(golemEntry.combatStats.ac, 19);
  assert.equal(validateBodyProfile(golemEntry.creatureMeta.bodyProfile).ok, true);
  const golemInst = registry.creatureSculpts.get('c4_ca_mon_steam_slag_furnace_golem');
  assert.ok(golemInst instanceof ArticulatedCreatureSculptBase);
  const golemRig = golemInst.buildThreeRig(null, 5);
  assert.equal(golemRig.children.length, 6);
  golemInst.animateThreeRig(golemRig, 'attack', 0.4, 0.016);
  assert.equal(golemRig.animState, 'attack');

  // Master Assay Forgesmith Staff Contract: 14 GP/day, 0 raw affinity number exposure
  const staff = registry.hiredNpcStaffContracts.get('c4_ca_staff_master_assay_forgesmith');
  assert.ok(staff instanceof HiredNpcStaffContractBase);
  assert.equal(staff.staffRole, 'artisan');
  assert.equal(staff.baseDailyWageGp, 14);
  assert.equal(staff.requiredFurnishingSlotType, 'workbench_anvil');
  const stdOffer = staff.evaluateHiddenAffinityContractOffer({ hiddenAffinityScore: 20 });
  const warmOffer = staff.evaluateHiddenAffinityContractOffer({
    hiddenAffinityScore: 70,
    sharedNeighborhoodDeeds: 1,
  });
  const swornOffer = staff.evaluateHiddenAffinityContractOffer({
    hiddenAffinityScore: 88,
    sharedNeighborhoodDeeds: 2,
  });
  for (const offer of [stdOffer, warmOffer, swornOffer]) {
    assert.equal(offer.exposesRawAffinityNumber, false);
    assert.equal('hiddenAffinityScore' in offer, false);
    assert.equal('affinityScore' in offer, false);
    assert.equal('score' in offer, false);
  }
  assert.equal(warmOffer.depositWaived, true);
  assert.ok(warmOffer.effectiveDailyWageGp < 14);
  assert.equal(swornOffer.voluntaryAidShiftAvailable, true);
  assert.equal(staff.getStaffDutyStateAtHour(10, 1).onDuty, true);

  const scope = new ResourceScope('deepforge_load_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 12);
  scope.dispose();
});

test('all 12 entries buildVisual fit within category budgets and dispose buffers cleanly', () => {
  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({
      scope,
      variantSeed: 19,
      polityId: 'commonwealth_copperanvil',
      prosperityState: 'flourishing',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.equal(handle.disposed, false);
    assert.deepEqual(handle.bounds, entry.bounds);

    const obj = handle.object3D;
    assert.equal(obj.drawCalls, entry.budget.declaredDrawCalls);
    assert.ok(obj.drawCalls <= cap.maxDrawCalls);
    assert.equal(obj.primitiveCount, entry.budget.declaredPrimitives);
    assert.ok(obj.primitiveCount <= cap.maxPrimitives);
    assert.ok(obj.vertexCount > 0 && obj.vertexCount <= entry.budget.declaredVertices);
    assert.ok(obj.vertexCount <= cap.maxVertices);
    assert.ok(obj.lod0.attributes.position instanceof Float32Array);
    assert.ok(obj.lod0.indices instanceof Uint32Array);
    assert.ok(
      obj.lod1.vertexCount < obj.lod0.vertexCount,
      `${entry.id} lod1.vertexCount (${obj.lod1.vertexCount}) must be < lod0 (${obj.lod0.vertexCount})`
    );
    assert.equal(obj.lod1.bounds.min.y, entry.bounds.min.y);

    if (entry.category === 'creature') {
      handle.animate('walk', 0.5, 0.016);
      assert.equal(obj.animState, 'walk');
    }

    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(obj.lod0.attributes, null);
    assert.equal(obj.lod0.indices, null);
    assert.equal(obj.lod1.attributes, null);
    assert.equal(obj.lod1.indices, null);

    handle.dispose();
    scope.dispose();
    assert.equal(scope.disposed, true);
  }
});
