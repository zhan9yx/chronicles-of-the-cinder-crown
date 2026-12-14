/**
 * @file tests/packs/cultures/emerald_bough_starlight_sanctum.test.js
 * Unit & contract verification suite for Track C Carbon Subagent C4-03
 * (`cultures/emerald_bough_starlight_sanctum` — 翠环星露织造圣所与树冠弓术苑专包).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/cultures/emerald_bough_starlight_sanctum/index.js';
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
  PlaceableInteriorFurnishingBase,
  TameablePetArchetypeBase,
  validatePlainNaturalFaunaName,
  VolumetricWeatherCurtainProfileBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/cultures/emerald_bough_starlight_sanctum');

const EXPECTED_ENTRY_IDS = [
  'c4_eb_bld_silverloom_brocade_atelier',
  'c4_eb_prem_moonpetal_perfumery_boutique',
  'c4_eb_furn_heartwood_jacquard_silk_loom',
  'c4_eb_furn_moss_canopy_cradle_daybed',
  'c4_eb_garment_starweave_ranger_tunic',
  'c4_eb_garment_mossstep_soft_calf_boots',
  'c4_eb_wep_yew_heart_recurve_longbow',
  'c4_eb_inst_moonwillow_curved_lyre_harp',
  'c4_eb_dish_elderflower_nectar_crystal_ewerset',
  'c4_eb_dish_wild_fern_truffle_leaf_rolls',
  'c4_eb_pet_emerald_glade_fawn',
  'c4_eb_weather_moonblossom_pollen_drift',
];

const EXPECTED_BASE_CLASSES = [
  'ArchitecturalMassingAndDecayBase',
  'LeasablePremisesArchetypeBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'TameablePetArchetypeBase',
  'VolumetricWeatherCurtainProfileBase',
];

function collectJsFilesRecursive(dirPath) {
  const out = [];
  for (const item of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const abs = path.join(dirPath, item.name);
    if (item.isDirectory()) {
      out.push(...collectJsFilesRecursive(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

function assertUnitQuaternion(q, label) {
  assert.ok(q && typeof q === 'object', `Missing quaternion on ${label}`);
  const normSq = q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w;
  assert.ok(Math.abs(normSq - 1.0) < 1e-6, `Quaternion on ${label} must have unit norm, got ${normSq}`);
}

test('pack_c4_culture_emerald_bough_starlight_sanctum passes validateAssetPackDescriptor and exact 7-base-class metadata checks', () => {
  assert.equal(pack, defaultPack);
  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c4_culture_emerald_bough_starlight_sanctum');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.deepEqual(pack.polityIds, ['concord_emerald_bough']);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, EXPECTED_BASE_CLASSES);

  const actualUsed = new Set(pack.entries.map((e) => e.baseClass));
  assert.equal(actualUsed.size, 7);
  for (const cls of EXPECTED_BASE_CLASSES) {
    assert.equal(actualUsed.has(cls), true, `Expected baseClass ${cls} to be actively used`);
  }

  assert.equal(pack.entries.length, 12);
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_ENTRY_IDS
  );

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'cultures', `${entry.id} must declare domain === 'cultures'`);
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c4_eb_'));
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
});

test('all JS files under src/content/packs/cultures/emerald_bough_starlight_sanctum pass auditPackJsSource and 4-level relative import isolation', () => {
  const jsFiles = collectJsFilesRecursive(PACK_DIR);
  assert.ok(jsFiles.length >= 3);

  const allowedResolvedImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
    'src/core/VoxelV3SurfaceCraft.js',
  ]);

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path.relative(path.join(REPO_ROOT, 'src/content/packs'), absFile).split(path.sep).join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `Source audit failed for ${repoRelPath}: ${JSON.stringify(auditErrors)}`);

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot characters`);

    const smoothCheck = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smoothCheck.ok, true, JSON.stringify(smoothCheck.errors));

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    assert.equal(parsedImports.dynamicImports.length, 0);
    for (const imp of parsedImports.staticImports) {
      assert.ok(imp.resolved, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      const isSameSubdir = imp.resolved.startsWith('src/content/packs/cultures/emerald_bough_starlight_sanctum/');
      const isWhitelisted = allowedResolvedImports.has(imp.resolved);
      assert.equal(
        isSameSubdir || isWhitelisted,
        true,
        `Disallowed import "${imp.resolved}" (${imp.specifier}) in ${repoRelPath}`
      );
    }
  }
});

test('all 12 entries satisfy architecture, 64 GP leasable premises, furnishing, ranger garment, <=+3 longbow/lyre, 1-draw-call dish, zero-numeric-affinity fawn pet, and weather curtain contracts', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));

  // 1a. Courtyard compound atelier building (bounds.min.y = -2.4, doorClearWidthM >= 1.6)
  const atelier = byId.get('c4_eb_bld_silverloom_brocade_atelier');
  assert.equal(atelier.category, 'building');
  assert.equal(atelier.allowSubmergedBelowZero, true);
  assert.equal(atelier.bounds.min.y, -2.4);
  assert.ok(atelier.buildingMeta.doorClearWidthM >= 1.6);
  assert.equal(atelier.buildingMeta.zeroFloatingVoxelsVerified, true);
  const atelierInst = atelier.createInstance();
  assert.ok(atelierInst instanceof ArchitecturalMassingAndDecayBase);
  assert.equal(atelierInst.massingTopology, 'courtyard_compound');
  const massing = atelierInst.computeMassingSubVolumes(23);
  assert.equal(massing.isMatchboxSingleBox, false);

  // 1b. Leasable perfumery boutique (bounds.min.y = -2.2, 64 GP/week, 0 raw numeric affinity exposure)
  const boutique = byId.get('c4_eb_prem_moonpetal_perfumery_boutique');
  assert.equal(boutique.category, 'building');
  assert.equal(boutique.allowSubmergedBelowZero, true);
  assert.equal(boutique.bounds.min.y, -2.2);
  assert.ok(boutique.buildingMeta.doorClearWidthM >= 1.6);
  assert.equal(boutique.buildingMeta.zeroFloatingVoxelsVerified, true);
  const boutiqueInst = boutique.createInstance();
  assert.ok(boutiqueInst instanceof LeasablePremisesArchetypeBase);
  assert.equal(boutiqueInst.leaseEconomySpec.weeklyRentGp, 64);
  const leaseTerms = boutiqueInst.evaluateLeaseTerms({ weeks: 2, landlordHiddenAffinity: 68 });
  assert.equal(leaseTerms.exposesRawAffinityNumber, false);
  assert.equal('landlordHiddenAffinity' in leaseTerms, false);
  assert.equal('score' in leaseTerms, false);
  const signView = boutiqueInst.resolveSignboardWorldState(
    { x: 10, y: 0, z: -5, rotationY: 0 },
    { isLeased: true, customShopNameZh: '星露月兰香坊' }
  );
  assert.equal(signView.displayPlaqueZh, '星露月兰香坊');

  // 2. Weaving & living furnishings: workbench_anvil (2x2) & bed_rest (2x3)
  const loom = byId.get('c4_eb_furn_heartwood_jacquard_silk_loom');
  assert.equal(loom.bounds.min.y, 0);
  assert.equal(loom.furnishingMeta.functionalSlotType, 'workbench_anvil');
  assert.equal(loom.furnishingMeta.footprintW, 2);
  assert.equal(loom.furnishingMeta.footprintD, 2);
  assert.ok(loom.furnishingMeta.interactionSockets.length >= 1);

  const daybed = byId.get('c4_eb_furn_moss_canopy_cradle_daybed');
  assert.equal(daybed.bounds.min.y, 0);
  assert.equal(daybed.furnishingMeta.functionalSlotType, 'bed_rest');
  assert.equal(daybed.furnishingMeta.footprintW, 2);
  assert.equal(daybed.furnishingMeta.footprintD, 3);
  assert.ok(daybed.furnishingMeta.interactionSockets.length >= 1);
  const daybedInst = daybed.createInstance();
  assert.ok(daybedInst instanceof PlaceableInteriorFurnishingBase);
  const rotBox = daybedInst.getRotatedFootprintBox(1, 1, 90);
  assert.equal(rotBox.spanW, 3);
  assert.equal(rotBox.spanD, 2);

  // 3. Woodland ranger garments: upper_outfit (layer 2, 0.024m) & footwear_shoes (layer 2, 0.022m)
  const tunic = byId.get('c4_eb_garment_starweave_ranger_tunic');
  assert.equal(tunic.bounds.min.y, 0);
  assert.equal(tunic.garmentMeta.slot, 'upper_outfit');
  assert.equal(tunic.garmentMeta.shellLayer, 2);
  assert.equal(tunic.garmentMeta.shellOffsetMeters, 0.024);
  assert.ok(tunic.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
  assert.equal(tunic.garmentMeta.dyeChannels.primary, true);
  assert.equal(tunic.garmentMeta.dyeChannels.secondary, true);

  const boots = byId.get('c4_eb_garment_mossstep_soft_calf_boots');
  assert.equal(boots.bounds.min.y, 0);
  assert.equal(boots.garmentMeta.slot, 'footwear_shoes');
  assert.equal(boots.garmentMeta.shellLayer, 2);
  assert.equal(boots.garmentMeta.shellOffsetMeters, 0.022);
  assert.ok(boots.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
  assert.equal(boots.garmentMeta.dyeChannels.primary, true);
  assert.equal(boots.garmentMeta.dyeChannels.secondary, true);

  // 4. Recurve longbow & curved lyre harp: unit quaternions & numeric bonuses <= +3
  const longbow = byId.get('c4_eb_wep_yew_heart_recurve_longbow');
  assert.equal(longbow.bounds.min.y, 0);
  assert.equal(longbow.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(longbow.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(longbow.attachmentProfile.stowSocket, 'back.high');
  assertUnitQuaternion(longbow.attachmentProfile.primaryGrip.rotation, 'longbow.primaryGrip');
  assertUnitQuaternion(longbow.attachmentProfile.secondaryGrip.rotation, 'longbow.secondaryGrip');
  assertUnitQuaternion(longbow.attachmentProfile.stowGrip.rotation, 'longbow.stowGrip');
  const bowInst = longbow.createInstance();
  assert.ok(bowInst instanceof IsekaiRelicAndGuildArtifactBase);
  assert.ok(bowInst.revealedTrueState.trueStats.attackBonus <= 3);
  assert.ok(bowInst.revealedTrueState.trueStats.damageBonus <= 3);

  const lyre = byId.get('c4_eb_inst_moonwillow_curved_lyre_harp');
  assert.equal(lyre.bounds.min.y, 0);
  assert.equal(lyre.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(lyre.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(lyre.attachmentProfile.stowSocket, 'back.low');
  assertUnitQuaternion(lyre.attachmentProfile.primaryGrip.rotation, 'lyre.primaryGrip');
  assertUnitQuaternion(lyre.attachmentProfile.secondaryGrip.rotation, 'lyre.secondaryGrip');
  assertUnitQuaternion(lyre.attachmentProfile.stowGrip.rotation, 'lyre.stowGrip');
  const lyreInst = lyre.createInstance();
  assert.ok(lyreInst instanceof IsekaiRelicAndGuildArtifactBase);
  assert.ok(lyreInst.revealedTrueState.trueStats.performanceBonus <= 3);
  assert.ok(lyreInst.revealedTrueState.trueStats.bardicSpellSaveBonus <= 3);

  // 5. Floral dew banquet dishes: declaredDrawCalls === 1
  for (const dishId of [
    'c4_eb_dish_elderflower_nectar_crystal_ewerset',
    'c4_eb_dish_wild_fern_truffle_leaf_rolls',
  ]) {
    const dish = byId.get(dishId);
    assert.equal(dish.category, 'dish_tableware');
    assert.equal(dish.bounds.min.y, 0);
    assert.equal(dish.budget.declaredDrawCalls, 1);
    const dishInst = dish.createInstance();
    assert.ok(dishInst instanceof MonsterCulinaryIngredientAndDishBase);
    assert.equal(dishInst.entryKind, 'dish');
    assert.equal(dishInst.evaluatePrepAndCookingOutcome(16, { chefSkillBonus: 2 }).safeToEat, true);
  }

  // 6a. Tameable pet fawn: plain name '梅花幼鹿' & strictly zero numeric affinity exposure
  const fawn = byId.get('c4_eb_pet_emerald_glade_fawn');
  assert.equal(fawn.category, 'pet');
  assert.equal(fawn.name, '梅花幼鹿');
  assert.equal(fawn.bounds.min.y, 0);
  assert.equal(fawn.creatureMeta.plainNamingVerified, true);
  assert.equal(validatePlainNaturalFaunaName(fawn.name).valid, true);
  const fawnInst = fawn.createInstance();
  assert.ok(fawnInst instanceof TameablePetArchetypeBase);
  const waryDemeanor = fawnInst.resolveVisibleDemeanor(12);
  assert.equal(waryDemeanor.demeanorTag, 'wary_sniff');
  assert.equal(waryDemeanor.exposesRawAffinityNumber, false);
  assert.equal('score' in waryDemeanor, false);
  const feedRes = fawnInst.evaluateFeedingInteraction('honeyed_clover_sprig', 40);
  assert.equal(feedRes.isFavoriteBait, true);
  assert.equal(feedRes.demeanorTag, 'loyal_trot');
  assert.equal(feedRes.exposesRawAffinityNumber, false);
  assert.equal('score' in feedRes, false);

  // 6b. Weather curtain: moonblossom pollen drift (declaredPrimitives <= 32, declaredVertices <= 1600)
  const weather = byId.get('c4_eb_weather_moonblossom_pollen_drift');
  assert.equal(weather.category, 'weather_curtain');
  assert.equal(weather.bounds.min.y, 0);
  assert.ok(weather.budget.declaredPrimitives <= 32);
  assert.ok(weather.budget.declaredVertices <= 1600);
  const weatherInst = weather.createInstance();
  assert.ok(weatherInst instanceof VolumetricWeatherCurtainProfileBase);
  const traj = weatherInst.sampleParticleTrajectoryOffset(2, 1.5);
  assert.ok(traj.vy < 0);
  const topOverlay = weatherInst.computeSurfaceTopNormalAccumulation(0.95, 1.0);
  assert.ok(topOverlay.litterWeight > 0.4);
});

test('registerIntoWorldContentRegistry registers all 12 Starlight Sanctum entries across 7 polymorphic maps', async () => {
  const registry = new WorldContentRegistry();
  const res = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(res.packId, 'pack_c4_culture_emerald_bough_starlight_sanctum');
  assert.equal(res.domain, 'cultures');
  assert.equal(res.registeredCount, 12);
  assert.deepEqual(res.entryIds, EXPECTED_ENTRY_IDS);
  assert.deepEqual(res.byBaseClass, {
    ArchitecturalMassingAndDecayBase: 1,
    LeasablePremisesArchetypeBase: 1,
    PlaceableInteriorFurnishingBase: 2,
    IsekaiRelicAndGuildArtifactBase: 4,
    MonsterCulinaryIngredientAndDishBase: 2,
    TameablePetArchetypeBase: 1,
    VolumetricWeatherCurtainProfileBase: 1,
  });

  const counts = registry.getSummaryCounts();
  assert.equal(counts.architecturalMassingArchetypes, 1);
  assert.equal(counts.leasablePremisesArchetypes, 1);
  assert.equal(counts.interiorFurnishings, 2);
  assert.equal(counts.isekaiRelicsAndArtifacts, 4);
  assert.equal(counts.monsterCulinaryEntries, 2);
  assert.equal(counts.tameablePetArchetypes, 1);
  assert.equal(counts.volumetricWeatherProfiles, 1);

  const loadScope = new ResourceScope('test_sanctum_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 12);
  loadScope.dispose();
  assert.equal(loadScope.disposed, true);
});

test('buildVisual(ctx) verifies V2 Baked AO, 6-BFS zero floating voxels on buildings/premises, exact grounded min.y, 1-draw-call dishes, LOD, and leak-free dispose()', () => {
  const scope = new ResourceScope('test_starlight_sanctum_visuals');

  // Exercise every original budget renderer, including the dual-tier entries.
  for (const asset of pack.entries) {
    const entry = asset.budgetVariant ?? asset;
    const catCap = ASSET_BUDGETS[entry.category];
    const handle = entry.buildVisual({ scope, variantSeed: 5, lod: 0 });
    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.isDisposed(), false);

    const s0 = handle.stats;
    assert.equal(s0.hasBakedAO, true);
    assert.ok(
      s0.steppedPrimitives > 0 &&
        s0.steppedPrimitives <= entry.budget.declaredPrimitives &&
        s0.steppedPrimitives <= catCap.maxPrimitives,
      `${entry.id} steppedPrimitives (${s0.steppedPrimitives}) exceeds declared/cap (${entry.budget.declaredPrimitives}/${catCap.maxPrimitives})`
    );
    assert.ok(
      s0.vertexCount > 0 &&
        s0.vertexCount <= entry.budget.declaredVertices &&
        s0.vertexCount <= catCap.maxVertices,
      `${entry.id} vertexCount (${s0.vertexCount}) exceeds declared/cap (${entry.budget.declaredVertices}/${catCap.maxVertices})`
    );
    assert.ok(
      s0.drawCalls >= 1 &&
        s0.drawCalls <= entry.budget.declaredDrawCalls &&
        s0.drawCalls <= catCap.maxDrawCalls,
      `${entry.id} drawCalls (${s0.drawCalls}) exceeds declared/cap (${entry.budget.declaredDrawCalls}/${catCap.maxDrawCalls})`
    );

    if (entry.id === 'c4_eb_bld_silverloom_brocade_atelier') {
      assert.equal(s0.bounds.min.y, -2.4);
      assert.equal(s0.floatingVoxelCount, 0);
      assert.equal(s0.zeroFloatingVerified, true);
    } else if (entry.id === 'c4_eb_prem_moonpetal_perfumery_boutique') {
      assert.equal(s0.bounds.min.y, -2.2);
      assert.equal(s0.floatingVoxelCount, 0);
      assert.equal(s0.zeroFloatingVerified, true);
    } else {
      assert.equal(s0.bounds.min.y, 0, `${entry.id} must sit grounded at y = 0`);
    }

    if (entry.category === 'dish_tableware') {
      assert.equal(s0.drawCalls, 1, `${entry.id} dish_tableware must execute in 1 draw call`);
    }

    // Verify LOD switch & cleanup
    const prevGeo = handle.object3D.children[0].geometry;
    const s1 = handle.setLod(1);
    assert.equal(prevGeo.disposed, true);
    assert.ok(s1.vertexCount <= s0.vertexCount && s1.vertexCount > 0);

    const activeGeos = handle.object3D.children.map((m) => m.geometry);
    handle.dispose();
    handle.dispose();
    assert.equal(handle.isDisposed(), true);
    assert.equal(handle.object3D.disposed, true);
    for (const g of activeGeos) {
      assert.equal(g.disposed, true);
    }
    assert.equal(
      scope.getStats().activeHandles,
      0,
      `Disposing ${entry.id} must leave 0 active handles in ResourceScope`
    );
  }

  scope.dispose();
  assert.equal(scope.getStats().errorsCount, 0);
});
