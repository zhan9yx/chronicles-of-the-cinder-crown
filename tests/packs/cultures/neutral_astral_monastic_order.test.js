/**
 * @file tests/packs/cultures/neutral_astral_monastic_order.test.js
 * Comprehensive contract, hygiene, polymorphic registration, 6-BFS anti-floating,
 * dual-channel garment dye, unit-quaternion attachment, culinary single-batch, SS relic,
 * volumetric weather curtain, and disposal test suite for Track C C3-07:
 * `pack_c3_culture_astral_monastic_order` (Starfall Astral Monastic Order, 12 assets).
 *
 * Run with:
 *   node --test tests/packs/cultures/neutral_astral_monastic_order.test.js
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
  ASTRAL_CULTURE_ENTRIES,
} from '../../../src/content/packs/cultures/neutral_astral_monastic_order/index.js';
import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  validateAssetPackDescriptor,
} from '../../../src/contracts/validators.js';
import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  VolumetricWeatherCurtainProfileBase,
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
const ASTRAL_PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/cultures/neutral_astral_monastic_order'
);

const EXPECTED_ENTRIES = [
  { id: 'c3_as_bld_alabaster_zenith_observatory', category: 'building', baseClass: 'ArchitecturalMassingAndDecayBase' },
  { id: 'c3_as_bld_starfall_vellum_cloister_library', category: 'building', baseClass: 'ArchitecturalMassingAndDecayBase' },
  { id: 'c3_as_furn_armillary_astrologer_lectern', category: 'furnishing', baseClass: 'PlaceableInteriorFurnishingBase' },
  { id: 'c3_as_furn_celestial_scroll_pigeonhole_rack', category: 'furnishing', baseClass: 'PlaceableInteriorFurnishingBase' },
  { id: 'c3_as_garment_indigo_constellation_vestment', category: 'garment', baseClass: 'IsekaiRelicAndGuildArtifactBase' },
  { id: 'c3_as_garment_prism_astrolabe_visor', category: 'garment', baseClass: 'IsekaiRelicAndGuildArtifactBase' },
  { id: 'c3_as_wep_meteoric_silver_quarterstaff', category: 'weapon_tool', baseClass: 'IsekaiRelicAndGuildArtifactBase' },
  { id: 'c3_as_inst_crystal_chime_celesta_box', category: 'weapon_tool', baseClass: 'IsekaiRelicAndGuildArtifactBase' },
  { id: 'c3_as_dish_starlight_lotus_seed_porridge', category: 'dish_tableware', baseClass: 'MonsterCulinaryIngredientAndDishBase' },
  { id: 'c3_as_dish_highland_frost_tea_astrolabe_set', category: 'dish_tableware', baseClass: 'MonsterCulinaryIngredientAndDishBase' },
  { id: 'c3_as_relic_meteor_glass_chronicle_prism', category: 'relic', baseClass: 'IsekaiRelicAndGuildArtifactBase' },
  { id: 'c3_as_weather_zenith_meteor_mana_curtain', category: 'weather_curtain', baseClass: 'VolumetricWeatherCurtainProfileBase' },
];

function assertUnitQuaternion(q, label) {
  assert.ok(q && typeof q === 'object', `${label}: quaternion object required`);
  const norm = Math.hypot(q.x, q.y, q.z, q.w);
  assert.ok(Math.abs(norm - 1.0) < 1e-4, `${label}: expected unit quaternion (|q|=1), got ${norm}`);
}

test('pack_c3_culture_astral_monastic_order exports canonical LazyAssetPack and passes validateAssetPackDescriptor', () => {
  assert.equal(pack, packDefault);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c3_culture_astral_monastic_order');
  assert.equal(PACK_ID, 'pack_c3_culture_astral_monastic_order');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.equal(PACK_DOMAIN, 'cultures');
  assert.deepEqual(pack.polityIds, ['neutral_astral_monastic_order']);
  assert.equal(POLITY_ID, 'neutral_astral_monastic_order');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 12);
  assert.equal(ASTRAL_CULTURE_ENTRIES.length, 12);

  const actualUsedClasses = new Set(pack.entries.map((e) => e.baseClass));
  assert.equal(pack.baseClassesUsed.length, actualUsedClasses.size);
  for (const cls of actualUsedClasses) {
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

test('auditPackJsSource scans all JS files in cultures/neutral_astral_monastic_order/** with 0 violations', () => {
  const files = fs
    .readdirSync(ASTRAL_PACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(files.includes('index.js'));
  assert.ok(files.length >= 3);

  for (const filename of files) {
    const absPath = path.join(ASTRAL_PACK_DIR, filename);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `cultures/neutral_astral_monastic_order/${filename}`;
    const repoRelPath = `src/content/packs/cultures/neutral_astral_monastic_order/${filename}`;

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

test('all 12 entries match exact IDs, domain === cultures, icon_c3_as_ recipes, and category budgets', () => {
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
    assert.ok(entry.id.startsWith('c3_as_'));
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c3_as_'));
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

    if (entry.category === 'building') {
      assert.equal(entry.allowSubmergedBelowZero, true);
      assert.equal(entry.bounds.min.y, -2.5);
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

test('registerIntoWorldContentRegistry and PackLoader register all 12 polymorphic instances across 5 registry maps', async () => {
  const worldRegistry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(summary.packId, 'pack_c3_culture_astral_monastic_order');
  assert.equal(summary.domain, 'cultures');
  assert.equal(summary.registeredCount, 12);
  assert.deepEqual(summary.byBaseClass, {
    ArchitecturalMassingAndDecayBase: 2,
    PlaceableInteriorFurnishingBase: 2,
    IsekaiRelicAndGuildArtifactBase: 5,
    MonsterCulinaryIngredientAndDishBase: 2,
    VolumetricWeatherCurtainProfileBase: 1,
  });

  assert.equal(worldRegistry.architecturalMassingArchetypes.size, 2);
  assert.equal(worldRegistry.interiorFurnishings.size, 2);
  assert.equal(worldRegistry.isekaiRelicsAndArtifacts.size, 5);
  assert.equal(worldRegistry.monsterCulinaryEntries.size, 2);
  assert.equal(worldRegistry.volumetricWeatherProfiles.size, 1);

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c3_culture_astral_monastic_order',
          domain: 'cultures',
          modulePath: './cultures/neutral_astral_monastic_order/index.js',
          loader: () => import('../../../src/content/packs/cultures/neutral_astral_monastic_order/index.js'),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test_astral_c3_07' });
  const loaded = await loader.loadPack('pack_c3_culture_astral_monastic_order');
  assert.equal(loaded.loaded.instances.length, 12);
  loader.dispose();
  assert.equal(loader.disposed, true);
});

test('buildings verify -2.5m submerged skirt, turret_gable & T_junction massing, doorClearWidthM >= 1.35, and 6-BFS 0 floating voxels', () => {
  const observatory = pack.entries.find((e) => e.id === 'c3_as_bld_alabaster_zenith_observatory');
  const library = pack.entries.find((e) => e.id === 'c3_as_bld_starfall_vellum_cloister_library');

  for (const [entry, expectedTopo] of [
    [observatory, 'turret_gable'],
    [library, 'T_junction'],
  ]) {
    assert.ok(entry);
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.bounds.min.y, -2.5);
    assert.equal(entry.buildingMeta.polityId, 'neutral_astral_monastic_order');
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.35);
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
    assert.ok(entry.buildingMeta.floors.length >= 2);
    assert.ok(entry.buildingMeta.portals.length >= 1);

    const inst = entry.createInstance();
    assert.ok(inst instanceof ArchitecturalMassingAndDecayBase);
    assert.equal(inst.massingTopology, expectedTopo);
    const massing = inst.computeMassingSubVolumes(42);
    assert.equal(massing.isMatchboxSingleBox, false);
    assert.ok(massing.subVolumeCount >= 2);

    for (const prosperityState of ['ruined', 'weathered', 'flourishing', 'prosperous']) {
      const handle = entry.buildVisual({ prosperityState });
      assert.equal(handle.object3D.bounds.min.y, -2.5);
      assert.equal(
        handle.object3D.stats.floatingVoxelCount,
        0,
        `${entry.id} (${prosperityState}) must have 0 floating voxels under 6-BFS`
      );
      assert.ok(handle.object3D.partTags.includes('stepped_octagonal_armillary_frame'));
      handle.dispose();
    }
  }
});

test('furnishings, garments (dual-channel dye), and weapons/instruments (unit-quaternion attachmentProfile) pass domain contracts', () => {
  // 1. Furnishings
  const lecternEntry = pack.entries.find((e) => e.id === 'c3_as_furn_armillary_astrologer_lectern');
  const rackEntry = pack.entries.find((e) => e.id === 'c3_as_furn_celestial_scroll_pigeonhole_rack');
  assert.equal(lecternEntry.furnishingMeta.functionalSlotType, 'workbench_anvil');
  assert.equal(rackEntry.furnishingMeta.functionalSlotType, 'display_shelf');

  for (const fe of [lecternEntry, rackEntry]) {
    assert.equal(fe.furnishingMeta.footprintW, 2);
    assert.equal(fe.furnishingMeta.footprintD, 1);
    assert.ok(fe.interactionSockets.length >= 1);
    assert.deepEqual(fe.furnishingMeta.interactionSockets, fe.interactionSockets);
    const inst = fe.createInstance();
    assert.ok(inst instanceof PlaceableInteriorFurnishingBase);
    const rot90 = inst.getRotatedFootprintBox(1, 2, 90);
    assert.equal(rot90.spanW, 1);
    assert.equal(rot90.spanD, 2);
  }

  // 2. Garments: canonical BODY_REGIONS & dual-channel dynamic dyeing with fixed hardware invariance
  const vestment = pack.entries.find((e) => e.id === 'c3_as_garment_indigo_constellation_vestment');
  const visor = pack.entries.find((e) => e.id === 'c3_as_garment_prism_astrolabe_visor');
  assert.equal(vestment.garmentMeta.slot, 'upper_outfit');
  assert.equal(vestment.garmentMeta.shellLayer, 2);
  assert.equal(vestment.garmentMeta.shellOffsetMeters, 0.025);
  assert.equal(visor.garmentMeta.slot, 'face_accessory');
  assert.equal(visor.garmentMeta.shellLayer, 3);
  assert.equal(visor.garmentMeta.shellOffsetMeters, 0.034);

  for (const ge of [vestment, visor]) {
    assert.ok(ge.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
    assert.deepEqual(ge.garmentMeta.dyeChannels, {
      primary: true,
      secondary: true,
      hardwareFixed: true,
    });

    const hA = ge.buildVisual({ primaryDyeHex: 0x1e293b, secondaryDyeHex: 0xf8fafc });
    const hB = ge.buildVisual({ primaryDyeHex: 0x7f1d1d, secondaryDyeHex: 0xfef08a });
    // Fabric mesh (index 0) colors change under dye, hardware metal/crystal mesh (index 1) stays identical!
    const fabricColorsA = Array.from(hA.object3D.children[0].geometry.attributes.color.array);
    const fabricColorsB = Array.from(hB.object3D.children[0].geometry.attributes.color.array);
    assert.notDeepEqual(fabricColorsA, fabricColorsB, `${ge.id}: fabric mesh must respond to dye channels`);

    const hwColorsA = Array.from(hA.object3D.children[1].geometry.attributes.color.array);
    const hwColorsB = Array.from(hB.object3D.children[1].geometry.attributes.color.array);
    assert.deepEqual(hwColorsA, hwColorsB, `${ge.id}: hardwareFixed channel must remain invariant under dyeing`);
    hA.dispose();
    hB.dispose();
  }

  // 3. Weapon & Instrument: unit-quaternion attachmentProfile & socket bindings
  const staff = pack.entries.find((e) => e.id === 'c3_as_wep_meteoric_silver_quarterstaff');
  const celesta = pack.entries.find((e) => e.id === 'c3_as_inst_crystal_chime_celesta_box');

  assert.equal(staff.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(staff.attachmentProfile.secondarySocket, 'grip.L');
  assert.equal(staff.attachmentProfile.stowSocket, 'back.high');

  assert.equal(celesta.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(celesta.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(celesta.attachmentProfile.stowSocket, 'back.low');

  for (const we of [staff, celesta]) {
    assertUnitQuaternion(we.attachmentProfile.primaryGrip.rotation, `${we.id}.primaryGrip`);
    assertUnitQuaternion(we.attachmentProfile.secondaryGrip.rotation, `${we.id}.secondaryGrip`);
    assertUnitQuaternion(we.attachmentProfile.stowGrip.rotation, `${we.id}.stowGrip`);
    assert.equal(we.attachmentProfile.primaryGrip.localMatrix.length, 16);
    assert.equal(we.attachmentProfile.stowGrip.localMatrix.length, 16);
  }
});

test('culinary single-DrawCall dishes, SS-plate chronicle prism relic, volumetric weather curtain, and ResourceScope disposal', () => {
  // 1. Monastic dishes: single DrawCall & prep/tasting mechanics
  for (const dishId of [
    'c3_as_dish_starlight_lotus_seed_porridge',
    'c3_as_dish_highland_frost_tea_astrolabe_set',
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
    const taste = inst.getCompanionTastingReaction('comp_elf_mage', master.dishQuality);
    assert.equal(taste.rating, 'love');
  }

  // 2. SS-Plate Chronicle Prism Relic: True-Eye appraisal & Guild Plate gating
  const relicEntry = pack.entries.find((e) => e.id === 'c3_as_relic_meteor_glass_chronicle_prism');
  const relicInst = relicEntry.createInstance();
  assert.ok(relicInst instanceof IsekaiRelicAndGuildArtifactBase);
  assert.equal(relicInst.requiredGuildPlateRank, 'SS');
  assert.equal(relicInst.requiresTrueSightEye, true);

  const blockedAppraisal = relicInst.attemptTrueEyeAppraisal({ arcanaRoll: 25, hasTrueSight: false });
  assert.equal(blockedAppraisal.appraised, false);

  const revealedAppraisal = relicInst.attemptTrueEyeAppraisal({ hasTrueSight: true });
  assert.equal(revealedAppraisal.appraised, true);
  assert.equal(revealedAppraisal.view.rarity, 'legendary');

  assert.equal(relicInst.canEquipWithGuildPlate('A', true).allowed, false);
  assert.equal(relicInst.canEquipWithGuildPlate('SS', true).allowed, true);

  // 3. Volumetric Weather Curtain: <= 32 prims, <= 1600 verts, rising/streaking mana trajectory
  const weatherEntry = pack.entries.find((e) => e.id === 'c3_as_weather_zenith_meteor_mana_curtain');
  assert.ok(weatherEntry.budget.declaredPrimitives <= 32);
  assert.ok(weatherEntry.budget.declaredVertices <= 1600);
  const weatherInst = weatherEntry.createInstance();
  assert.ok(weatherInst instanceof VolumetricWeatherCurtainProfileBase);
  const traj = weatherInst.sampleParticleTrajectoryOffset(5, 2.5);
  assert.ok(Number.isFinite(traj.vx) && Number.isFinite(traj.vy) && Number.isFinite(traj.vz));
  const accum = weatherInst.computeSurfaceTopNormalAccumulation(1.0, 1.0);
  assert.ok(accum.snowWeight > 0);

  // 4. Full 12-asset buildVisual budget & ResourceScope deterministic disposal
  const scope = new ResourceScope('test_astral_all_12_visuals');
  const handles = [];
  for (const entry of pack.entries) {
    const h = entry.buildVisual({ scope });
    handles.push(h);
    const stats = h.object3D.stats;
    assert.equal(stats.floatingVoxelCount, 0, `${entry.id} must have 0 floating voxels`);
    assert.equal(stats.primitiveCount, entry.budget.declaredPrimitives);
    assert.ok(stats.vertexCount > 0 && stats.vertexCount <= entry.budget.declaredVertices);
    assert.equal(stats.drawCalls, entry.budget.declaredDrawCalls);
  }

  assert.ok(scope.getStats().activeHandles > 0);
  scope.dispose();
  assert.equal(scope.getStats().activeHandles, 0);
  assert.equal(scope.getStats().totalEstimatedGpuBytes, 0);
  for (const h of handles) {
    assert.equal(h.disposed, true);
  }
});

test('Resculpt Wave R2-10d V2 craft gate: all 12 Astral Monastic Order entries verify v2_sculpted, Baked AO, fine voxelSizeMeters, and category vertex bands', () => {
  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ prosperityState: 'prosperous' });
    const stats = handle.object3D.stats;
    const vs = entry.budget.voxelSizeMeters;
    const v = stats.vertexCount;

    assert.equal(handle.craftTier, 'v2_sculpted', `${entry.id} must be v2_sculpted`);
    assert.equal(stats.hasBakedAO, true, `${entry.id} must bake 26-neighbor AO`);
    assert.ok(stats.aoModulatedVertexRatio >= 0.12, `${entry.id} AO modulation ratio too low`);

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
      assert.equal(stats.drawCalls, 1, `${entry.id} dish must use 1 DrawCall`);
    } else if (entry.category === 'relic') {
      assert.ok(vs >= 0.014 && vs <= 0.022, `${entry.id} relic vs ${vs} out of 0.014..0.022m`);
      assert.ok(v >= 800 && v <= 2600, `${entry.id} relic vertices ${v} out of 800..2600`);
    } else if (entry.category === 'weapon_tool') {
      assert.ok(vs >= 0.014 && vs <= 0.022, `${entry.id} weapon/instrument vs ${vs} out of 0.014..0.022m`);
      assert.ok(v >= 800 && v <= 2600, `${entry.id} weapon/instrument vertices ${v} out of 800..2600`);
    } else if (entry.category === 'weather_curtain') {
      assert.ok(vs <= 0.035, `${entry.id} weather curtain vs ${vs} > 0.035m`);
      assert.ok(v >= 420 && v <= 1600, `${entry.id} weather curtain vertices ${v} out of 420..1600`);
    }
    handle.dispose();
  }
});
