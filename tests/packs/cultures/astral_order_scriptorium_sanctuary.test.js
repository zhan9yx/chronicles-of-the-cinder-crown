/**
 * @file tests/packs/cultures/astral_order_scriptorium_sanctuary.test.js
 * Comprehensive contract, hygiene, 7-baseClass polymorphic registration, 6-BFS anti-floating,
 * Stratum-3 sparse enclave siting, dual-channel garment dye, unit-quaternion attachment,
 * single-DrawCall culinary, landform wonder, 12 GP/day zero-affinity-leak scribe contract,
 * and ResourceScope disposal test suite for Track C C4-07:
 * `pack_c4_culture_astral_order_scriptorium_sanctuary` (12 assets).
 *
 * Run with:
 *   node --test tests/packs/cultures/astral_order_scriptorium_sanctuary.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import packDefault, {
  pack,
  PACK_ID,
  PACK_DOMAIN,
  POLITY_ID,
  BASE_CLASSES_USED,
  SCRIPTORIUM_CULTURE_ENTRIES,
} from '../../../src/content/packs/cultures/astral_order_scriptorium_sanctuary/index.js';
import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  validateAssetPackDescriptor,
} from '../../../src/contracts/validators.js';
import {
  ArchitecturalMassingAndDecayBase,
  BiomeAndLandformBase,
  HiredNpcStaffContractBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  SubterraneanSparseEnclaveBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/PackLoader.js';
import { PackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SCRIPTORIUM_PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/cultures/astral_order_scriptorium_sanctuary'
);

const EXPECTED_ENTRIES = [
  { id: 'c4_as_bld_celestial_sundial_scriptorium', category: 'building', baseClass: 'ArchitecturalMassingAndDecayBase' },
  { id: 'c4_as_lab_starfall_resonator_vault', category: 'building', baseClass: 'SubterraneanSparseEnclaveBase' },
  { id: 'c4_as_furn_illuminated_vellum_copyist_desk', category: 'furnishing', baseClass: 'PlaceableInteriorFurnishingBase' },
  { id: 'c4_as_furn_meteor_sand_clepsydra_stand', category: 'furnishing', baseClass: 'PlaceableInteriorFurnishingBase' },
  { id: 'c4_as_garment_silver_thread_monastic_cowl', category: 'garment', baseClass: 'IsekaiRelicAndGuildArtifactBase' },
  { id: 'c4_as_garment_pleated_midnight_tabard_skirt', category: 'garment', baseClass: 'IsekaiRelicAndGuildArtifactBase' },
  { id: 'c4_as_wep_astrolabe_censer_flail_mace', category: 'weapon_tool', baseClass: 'IsekaiRelicAndGuildArtifactBase' },
  { id: 'c4_as_inst_hanging_meteoric_tubular_chimes', category: 'weapon_tool', baseClass: 'IsekaiRelicAndGuildArtifactBase' },
  { id: 'c4_as_dish_osmanthus_crystal_mooncake_tray', category: 'dish_tableware', baseClass: 'MonsterCulinaryIngredientAndDishBase' },
  { id: 'c4_as_dish_chamomile_star_anise_herbal_infusion', category: 'dish_tableware', baseClass: 'MonsterCulinaryIngredientAndDishBase' },
  { id: 'c4_as_wonder_fallen_star_obelisk_crater', category: 'biome_wonder', baseClass: 'BiomeAndLandformBase' },
  { id: 'c4_as_staff_astral_cartographer_scribe', category: 'prop', baseClass: 'HiredNpcStaffContractBase' },
];

function assertUnitQuaternion(q, label) {
  assert.ok(q && typeof q === 'object', `${label}: quaternion object required`);
  const norm = Math.hypot(q.x, q.y, q.z, q.w);
  assert.ok(Math.abs(norm - 1.0) < 1e-4, `${label}: expected unit quaternion (|q|=1), got ${norm}`);
}

test('pack_c4_culture_astral_order_scriptorium_sanctuary exports canonical LazyAssetPack and passes validateAssetPackDescriptor', () => {
  assert.equal(pack, packDefault);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c4_culture_astral_order_scriptorium_sanctuary');
  assert.equal(PACK_ID, 'pack_c4_culture_astral_order_scriptorium_sanctuary');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.equal(PACK_DOMAIN, 'cultures');
  assert.deepEqual(pack.polityIds, ['neutral_astral_monastic_order']);
  assert.equal(POLITY_ID, 'neutral_astral_monastic_order');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 12);
  assert.equal(SCRIPTORIUM_CULTURE_ENTRIES.length, 12);

  // Verify exact 7 baseClassesUsed matching actual entry baseClasses
  const actualClasses = new Set(pack.entries.map((e) => e.baseClass));
  assert.equal(actualClasses.size, 7);
  assert.equal(pack.baseClassesUsed.length, 7);
  for (const cls of actualClasses) {
    assert.ok(BASE_CLASSES_USED.includes(cls), `Missing ${cls} in pack.baseClassesUsed`);
  }

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);
});

test('auditPackJsSource scans all JS files in cultures/astral_order_scriptorium_sanctuary/** with 0 violations', () => {
  const files = fs
    .readdirSync(SCRIPTORIUM_PACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(files.includes('index.js'));
  assert.ok(files.length >= 3);

  for (const filename of files) {
    const absPath = path.join(SCRIPTORIUM_PACK_DIR, filename);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `cultures/astral_order_scriptorium_sanctuary/${filename}`;
    const repoRelPath = `src/content/packs/cultures/astral_order_scriptorium_sanctuary/${filename}`;

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });

    assert.deepEqual(
      errors,
      [],
      `Expected 0 static hygiene/isolation violations in ${repoRelPath}, got: ${JSON.stringify(errors, null, 2)}`
    );
    assert.equal(
      source.includes('\u00b7'),
      false,
      `${repoRelPath} must contain zero middle-dot characters`
    );
  }
});

test('all 12 entries match exact IDs, domain === cultures, icon_c4_as_ recipes, grounded/submerged bounds, and budgets', () => {
  const actualList = pack.entries.map((e) => ({
    id: e.id,
    category: e.category,
    baseClass: e.baseClass,
  }));
  assert.deepEqual(actualList, EXPECTED_ENTRIES);

  const seenIds = new Set();
  const seenRecipeIds = new Set();

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'cultures');
    assert.ok(entry.id.startsWith('c4_as_'));
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c4_as_'));
    assert.equal(entry.iconRecipe.assetId, entry.id);

    assert.equal(seenIds.has(entry.id), false);
    seenIds.add(entry.id);
    assert.equal(seenRecipeIds.has(entry.iconRecipe.recipeId), false);
    seenRecipeIds.add(entry.iconRecipe.recipeId);

    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });

    if (entry.id === 'c4_as_bld_celestial_sundial_scriptorium') {
      assert.equal(entry.allowSubmergedBelowZero, true);
      assert.equal(entry.bounds.min.y, -2.5);
    } else if (entry.id === 'c4_as_lab_starfall_resonator_vault') {
      assert.equal(entry.allowSubmergedBelowZero, true);
      assert.equal(entry.bounds.min.y, -2.4);
    } else {
      assert.equal(entry.bounds.min.y, 0);
    }

    const cap = ASSET_BUDGETS[entry.category];
    const b = entry.budget;
    assert.equal(b.category, entry.category);
    assert.equal(b.maxPrimitives, cap.maxPrimitives);
    assert.ok(b.declaredPrimitives > 0 && b.declaredPrimitives <= cap.maxPrimitives);
    assert.equal(b.maxVertices, cap.maxVertices);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= cap.maxVertices);
    assert.equal(b.maxDrawCalls, cap.maxDrawCalls);
    assert.ok(b.declaredDrawCalls >= 1 && b.declaredDrawCalls <= cap.maxDrawCalls);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
});

test('registerIntoWorldContentRegistry and PackLoader register all 12 entries across 7 WorldContentRegistry maps', async () => {
  const worldRegistry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(summary.packId, 'pack_c4_culture_astral_order_scriptorium_sanctuary');
  assert.equal(summary.domain, 'cultures');
  assert.equal(summary.registeredCount, 12);
  assert.deepEqual(summary.byBaseClass, {
    ArchitecturalMassingAndDecayBase: 1,
    SubterraneanSparseEnclaveBase: 1,
    PlaceableInteriorFurnishingBase: 2,
    IsekaiRelicAndGuildArtifactBase: 4,
    MonsterCulinaryIngredientAndDishBase: 2,
    BiomeAndLandformBase: 1,
    HiredNpcStaffContractBase: 1,
  });

  assert.equal(worldRegistry.architecturalMassingArchetypes.size, 1);
  assert.equal(worldRegistry.subterraneanSparseEnclaves.size, 1);
  assert.equal(worldRegistry.interiorFurnishings.size, 2);
  assert.equal(worldRegistry.isekaiRelicsAndArtifacts.size, 4);
  assert.equal(worldRegistry.monsterCulinaryEntries.size, 2);
  assert.equal(worldRegistry.biomes.size, 1);
  assert.equal(worldRegistry.hiredNpcStaffContracts.size, 1);

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c4_culture_astral_order_scriptorium_sanctuary',
          domain: 'cultures',
          modulePath: './cultures/astral_order_scriptorium_sanctuary/index.js',
          loader: () =>
            import('../../../src/content/packs/cultures/astral_order_scriptorium_sanctuary/index.js'),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test_astral_c4_07' });
  const loaded = await loader.loadPack('pack_c4_culture_astral_order_scriptorium_sanctuary');
  assert.equal(loaded.loaded.instances.length, 12);
  loader.dispose();
  assert.equal(loader.disposed, true);
});

test('courtyard_compound scriptorium (-2.5m) and Stratum-3 sparse enclave (-2.4m, >=280m spacing, <=0.25 density) pass 6-BFS', () => {
  const scriptoriumEntry = pack.entries.find((e) => e.id === 'c4_as_bld_celestial_sundial_scriptorium');
  const vaultEntry = pack.entries.find((e) => e.id === 'c4_as_lab_starfall_resonator_vault');

  // 1. Courtyard Scriptorium Building
  assert.equal(scriptoriumEntry.bounds.min.y, -2.5);
  assert.ok(scriptoriumEntry.buildingMeta.doorClearWidthM >= 1.35);
  assert.equal(scriptoriumEntry.buildingMeta.zeroFloatingVoxelsVerified, true);
  const scriptoriumInst = scriptoriumEntry.createInstance();
  assert.ok(scriptoriumInst instanceof ArchitecturalMassingAndDecayBase);
  assert.equal(scriptoriumInst.massingTopology, 'courtyard_compound');
  const massing = scriptoriumInst.computeMassingSubVolumes(19);
  assert.equal(massing.isMatchboxSingleBox, false);
  assert.equal(massing.subVolumeCount, 4);

  // 2. Stratum-3 Subterranean Sparse Enclave Vault
  assert.equal(vaultEntry.bounds.min.y, -2.4);
  assert.ok(vaultEntry.buildingMeta.doorClearWidthM >= 1.35);
  assert.equal(vaultEntry.buildingMeta.zeroFloatingVoxelsVerified, true);
  const vaultInst = vaultEntry.createInstance();
  assert.ok(vaultInst instanceof SubterraneanSparseEnclaveBase);
  assert.ok(vaultInst.minEnclaveSpacingM >= 280, `Expected spacing >= 280m, got ${vaultInst.minEnclaveSpacingM}`);
  assert.ok(
    vaultInst.coverageDensityRatioVsSurface <= 0.25,
    `Expected density <= 0.25, got ${vaultInst.coverageDensityRatioVsSurface}`
  );
  assert.deepEqual(vaultInst.targetStratumIndices, [3]);

  const tooCloseSiting = vaultInst.evaluateSubterraneanEnclaveSiting(
    {
      x: 180,
      z: 60,
      stratumIndex: 3,
      proposedBuildingFootprintM2: 90,
      surfaceReferenceCoverage: 0.42,
      headroomM: 15,
    },
    [{ x: 0, z: 0, minEnclaveSpacingM: 280 }]
  );
  assert.equal(tooCloseSiting.valid, false);
  assert.ok(tooCloseSiting.reasons.includes('violates_min_260m_sparse_enclave_spacing'));

  const validSiting = vaultInst.evaluateSubterraneanEnclaveSiting(
    {
      x: 320,
      z: 80,
      stratumIndex: 3,
      proposedBuildingFootprintM2: 90,
      surfaceReferenceCoverage: 0.42,
      headroomM: 15,
    },
    [{ x: 0, z: 0, minEnclaveSpacingM: 280 }]
  );
  assert.equal(validSiting.valid, true);
  assert.equal(vaultInst.getEnclaveTradeAndRestAnchors({ x: 320, y: -64, z: 80 }).length, 3);

  // Verify 6-BFS 0 floating voxels across all 4 prosperity states on both structures
  for (const [bEntry, expectedMinY] of [
    [scriptoriumEntry, -2.5],
    [vaultEntry, -2.4],
  ]) {
    for (const prosperityState of ['ruined', 'weathered', 'flourishing', 'prosperous']) {
      const h = bEntry.buildVisual({ prosperityState });
      assert.equal(h.object3D.bounds.min.y, expectedMinY);
      assert.equal(h.object3D.stats.floatingVoxelCount, 0);
      h.dispose();
    }
  }
});

test('furnishings, dual-dye monastic garments, and unit-quaternion scepter/chimes pass domain contracts', () => {
  // 1. Furnishings (2x1 copyist desk & 1x1 clepsydra stand)
  const deskEntry = pack.entries.find((e) => e.id === 'c4_as_furn_illuminated_vellum_copyist_desk');
  const clepsydraEntry = pack.entries.find((e) => e.id === 'c4_as_furn_meteor_sand_clepsydra_stand');
  assert.equal(deskEntry.furnishingMeta.functionalSlotType, 'workbench_anvil');
  assert.equal(deskEntry.furnishingMeta.footprintW, 2);
  assert.equal(deskEntry.furnishingMeta.footprintD, 1);
  assert.equal(clepsydraEntry.furnishingMeta.functionalSlotType, 'display_shelf');
  assert.equal(clepsydraEntry.furnishingMeta.footprintW, 1);
  assert.equal(clepsydraEntry.furnishingMeta.footprintD, 1);

  for (const fe of [deskEntry, clepsydraEntry]) {
    assert.ok(fe.interactionSockets.length >= 1);
    assert.deepEqual(fe.furnishingMeta.interactionSockets, fe.interactionSockets);
    const inst = fe.createInstance();
    assert.ok(inst instanceof PlaceableInteriorFurnishingBase);
  }

  // 2. Garments (headwear_hat & lower_outfit)
  const cowl = pack.entries.find((e) => e.id === 'c4_as_garment_silver_thread_monastic_cowl');
  const skirt = pack.entries.find((e) => e.id === 'c4_as_garment_pleated_midnight_tabard_skirt');
  assert.equal(cowl.garmentMeta.slot, 'headwear_hat');
  assert.equal(cowl.garmentMeta.shellLayer, 2);
  assert.equal(cowl.garmentMeta.shellOffsetMeters, 0.024);
  assert.equal(skirt.garmentMeta.slot, 'lower_outfit');
  assert.equal(skirt.garmentMeta.shellLayer, 2);
  assert.equal(skirt.garmentMeta.shellOffsetMeters, 0.022);

  for (const ge of [cowl, skirt]) {
    assert.ok(ge.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
    const h1 = ge.buildVisual({ primaryDyeHex: 0x1e1b4b, secondaryDyeHex: 0xf1f5f9 });
    const h2 = ge.buildVisual({ primaryDyeHex: 0x7c2d12, secondaryDyeHex: 0xfef08a });
    assert.notDeepEqual(
      Array.from(h1.object3D.children[0].geometry.attributes.color.array),
      Array.from(h2.object3D.children[0].geometry.attributes.color.array)
    );
    assert.deepEqual(
      Array.from(h1.object3D.children[1].geometry.attributes.color.array),
      Array.from(h2.object3D.children[1].geometry.attributes.color.array)
    );
    h1.dispose();
    h2.dispose();
  }

  // 3. Weapon & Instrument: unit-quaternion attachmentProfile
  const mace = pack.entries.find((e) => e.id === 'c4_as_wep_astrolabe_censer_flail_mace');
  const chimes = pack.entries.find((e) => e.id === 'c4_as_inst_hanging_meteoric_tubular_chimes');

  assert.equal(mace.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(mace.attachmentProfile.stowSocket, 'belt.R');
  assertUnitQuaternion(mace.attachmentProfile.primaryGrip.rotation, 'mace.primaryGrip');
  assertUnitQuaternion(mace.attachmentProfile.stowGrip.rotation, 'mace.stowGrip');

  assert.equal(chimes.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(chimes.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(chimes.attachmentProfile.stowSocket, 'back.low');
  assertUnitQuaternion(chimes.attachmentProfile.primaryGrip.rotation, 'chimes.primaryGrip');
  assertUnitQuaternion(chimes.attachmentProfile.secondaryGrip.rotation, 'chimes.secondaryGrip');
  assertUnitQuaternion(chimes.attachmentProfile.stowGrip.rotation, 'chimes.stowGrip');
});

test('single-DrawCall refectory dishes, fallen-star crater wonder, 12 GP/day zero-leak scribe contract, and disposal', () => {
  // 1. Single-DrawCall monastic delicacies
  for (const dishId of [
    'c4_as_dish_osmanthus_crystal_mooncake_tray',
    'c4_as_dish_chamomile_star_anise_herbal_infusion',
  ]) {
    const entry = pack.entries.find((e) => e.id === dishId);
    assert.equal(entry.budget.declaredDrawCalls, 1);
    const inst = entry.createInstance();
    assert.ok(inst instanceof MonsterCulinaryIngredientAndDishBase);
    const master = inst.evaluatePrepAndCookingOutcome(22, {
      cookwareType: inst.cookwareAndHeatSpec.cookwareType,
      heatLevel: inst.cookwareAndHeatSpec.heatLevel,
      chefSkillBonus: 3,
    });
    assert.equal(master.dishQuality, 'senshi_masterpiece_feast');
    const dubious = inst.evaluatePrepAndCookingOutcome(2);
    assert.equal(dubious.dishQuality, 'dubious_monster_stew');
  }

  // 2. Fallen-Star Crater & Calendar Obelisk Wonder (BiomeAndLandformBase)
  const wonderEntry = pack.entries.find((e) => e.id === 'c4_as_wonder_fallen_star_obelisk_crater');
  const wonderInst = wonderEntry.createInstance();
  assert.ok(wonderInst instanceof BiomeAndLandformBase);
  assert.ok(wonderInst.sampleElevationDelta(0, 0) > 1.5, 'Central obelisk plinth raises elevation');
  assert.ok(wonderInst.sampleElevationDelta(2.2, 0) < 0, 'Vitrified crater basin depresses elevation');
  assert.ok(wonderInst.sampleElevationDelta(3.8, 0) > 0.5, 'Crater impact rim raises elevation');

  // 3. Astral Cartographer Scribe Staff Contract (12 GP/day, 0 raw affinity numeric leak)
  const scribeEntry = pack.entries.find((e) => e.id === 'c4_as_staff_astral_cartographer_scribe');
  const scribeInst = scribeEntry.createInstance();
  assert.ok(scribeInst instanceof HiredNpcStaffContractBase);
  assert.equal(scribeInst.baseDailyWageGp, 12);
  assert.equal(scribeInst.requiredFurnishingSlotType, 'workbench_anvil');
  assert.equal(scribeInst.getStaffDutyStateAtHour(10, 1).onDuty, true);

  for (const score of [-15, 20, 68, 92]) {
    const offer = scribeInst.evaluateHiddenAffinityContractOffer({ hiddenAffinityScore: score });
    assert.equal(offer.exposesRawAffinityNumber, false);
    assert.equal('hiddenAffinityScore' in offer, false);
    assert.equal('score' in offer, false);
  }
  const standardOffer = scribeInst.evaluateHiddenAffinityContractOffer({ hiddenAffinityScore: 20 });
  const warmOffer = scribeInst.evaluateHiddenAffinityContractOffer({ hiddenAffinityScore: 68 });
  assert.equal(standardOffer.effectiveDailyWageGp, 12);
  assert.equal(warmOffer.depositWaived, true);
  assert.ok(warmOffer.effectiveDailyWageGp < 12);

  // 4. Full 12-asset buildVisual budget & ResourceScope deterministic disposal
  const scope = new ResourceScope('test_scriptorium_all_12_visuals');
  const handles = [];
  for (const entry of pack.entries) {
    const h = entry.buildVisual({ scope });
    handles.push(h);
    const stats = h.object3D.stats;
    assert.equal(h.craftTier, 'v2_sculpted');
    assert.equal(stats.hasBakedAO, true);
    assert.equal(stats.floatingVoxelCount, 0, `${entry.id} must have 0 floating voxels`);
    assert.equal(stats.primitiveCount, entry.budget.declaredPrimitives);
    assert.ok(stats.vertexCount > 0 && stats.vertexCount <= entry.budget.declaredVertices);
    assert.equal(stats.drawCalls, entry.budget.declaredDrawCalls);

    if (entry.category === 'building') {
      assert.ok(entry.buildingMeta.doorClearWidthM >= 1.6);
      assert.ok(entry.budget.voxelSizeMeters >= 0.09 && entry.budget.voxelSizeMeters <= 0.125);
      assert.ok(stats.vertexCount >= 4500 && stats.vertexCount <= 13500);
      const xP = new Set();
      const yP = new Set();
      const zP = new Set();
      for (const b of h.object3D.buffers) {
        for (let vi = 0; vi < b.positions.length / 3; vi += 1) {
          if (Math.abs(b.normals[vi * 3]) > 0.7) xP.add(Math.round(b.positions[vi * 3] * 50));
          if (Math.abs(b.normals[vi * 3 + 1]) > 0.7) yP.add(Math.round(b.positions[vi * 3 + 1] * 50));
          if (Math.abs(b.normals[vi * 3 + 2]) > 0.7) zP.add(Math.round(b.positions[vi * 3 + 2] * 50));
        }
      }
      assert.ok(xP.size >= 8 && zP.size >= 8 && yP.size >= 10);
    } else if (entry.category === 'furnishing') {
      assert.ok(entry.budget.voxelSizeMeters >= 0.025 && entry.budget.voxelSizeMeters <= 0.042);
      assert.ok(stats.vertexCount >= 900 && stats.vertexCount <= 4200);
    } else if (entry.category === 'garment') {
      assert.ok(entry.budget.voxelSizeMeters >= 0.02 && entry.budget.voxelSizeMeters <= 0.03);
      assert.ok(stats.vertexCount >= 650 && stats.vertexCount <= 2400);
    } else if (entry.category === 'dish_tableware') {
      assert.ok(entry.budget.voxelSizeMeters >= 0.014 && entry.budget.voxelSizeMeters <= 0.018);
      assert.ok(stats.vertexCount <= 2200);
    } else {
      assert.ok(entry.budget.voxelSizeMeters <= 0.035);
      assert.ok(stats.vertexCount >= 800 && stats.vertexCount <= 4800);
    }
  }

  assert.ok(scope.getStats().activeHandles > 0);
  scope.dispose();
  assert.equal(scope.getStats().activeHandles, 0);
  assert.equal(scope.getStats().totalEstimatedGpuBytes, 0);
  for (const h of handles) {
    assert.equal(h.disposed, true);
  }
});
