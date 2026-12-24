/**
 * @file tests/category-standard-checks.test.js
 * Comprehensive verification suite for WP-AC06:
 * - All 8 frozen category rule files (buildings, props, furnishings, creatures,
 *   flora, weapons, vehicles, surfaces) matching registry.v1.json slots with 0 errors/warnings
 * - VoxelV3Standards.js 100% backward compatibility + read-only frozen registry resolver
 * - Positive & negative machine checks across all 8 rule files
 * - 26-connected floating-voxel hygiene on real VoxelCraftGrid instances
 * - 3-tier AST + 3D anti-clone engine (color-blind SHA-256, 1-voxel evasion IoU + 6-view silhouette, AST)
 * - Strict zero-three, zero-middot, zero-emoji hygiene across all 11 WP-AC06 files
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import {
  categories,
  categoryIndex,
  standard,
  getFrozenStandardsRegistry,
  getCategoryRuleFile,
  getFrozenRuleById,
  listFrozenCategories,
  listFrozenStandardIds,
  resolveFrozenStandard,
  tryResolveFrozenStandard,
  FrozenStandardResolutionError,
  STANDARD_RESOLUTION_ERROR_CODES,
} from '../src/core/VoxelV3Standards.js';
import {
  DEFAULT_REPO_ROOT,
  DEFAULT_STANDARDS_DIR,
  loadAssetStandardRegistry,
  validateRegistry,
} from '../scripts/engineering/lib/asset-standard-registry.mjs';
import {
  WP_AC06_RULE_FILES,
  CATEGORY_CHECK_HANDLERS,
  analyzeConnectedComponents26,
  analyzeAssetFloatingVoxels,
  computeColorBlindOccupancyHash,
  computeNormalizedVoxelIoU,
  computeSixViewSilhouettes,
  computeMultiViewSilhouetteIoU,
  extractStructuralAstFingerprint,
  computeAstStructuralSimilarity,
  checkWaveAntiClone,
  checkSourceStaticRules,
  computeRelativeLuminance,
  detectFloraLollipopSphere,
  detectFloraFlatLeafSheets,
  detectFlatOvalGroundDisk,
  detectSlicedHalfCylinderCliff,
  validateCategoryRuleFiles,
  evaluateCategoryAsset,
} from '../scripts/engineering/lib/category-standard-checks.mjs';

const FROZEN_REGISTRY = loadAssetStandardRegistry({ dir: DEFAULT_STANDARDS_DIR });

function makeValidXpbdCloth(overrides = {}) {
  return {
    socketId: 'mast_main_yard',
    anchorBones: ['root'],
    anchorOffset: [0, 6.0, 0],
    widthM: 4.2,
    heightM: 5.5,
    pinnedEdge: 'top',
    gridSize: [12, 16],
    thicknessM: 0.02,
    minClearanceM: 0.03,
    maxBackwardPenetrationM: 0,
    collisionCapsules: [{ bone: 'root', radiusM: 0.2, start: [0, 0, 0], end: [0, 8, 0] }],
    stiffness: 0.85,
    damping: 0.08,
    windDrag: 0.65,
    materialId: 'fabric',
    ...overrides,
  };
}

function makeDryFluidContainer(overrides = {}) {
  return {
    id: 'main_basin',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 180,
    rimHeightM: 0.65,
    innerBounds: { min: { x: -0.6, y: 0.1, z: -0.6 }, max: { x: 0.6, y: 0.6, z: 0.6 } },
    ...overrides,
  };
}

function makeSolidGrid(dimX, dimY, dimZ, vs, matKey = 'ashlar', color = 0x8a8278) {
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, { voxelSizeMeters: vs, materialKeys: [matKey] });
  g.box(1, 0, 1, dimX - 2, dimY - 2, dimZ - 2, color, matKey);
  return g;
}

// ---------------------------------------------------------------------------
// 1. Registry & 8 Category Rule File Schema Integrity
// ---------------------------------------------------------------------------

test('all 8 WP-AC06 rule files validate cleanly against registry.v1.json with 0 errors and 0 warnings', () => {
  const regReport = validateRegistry(FROZEN_REGISTRY);
  assert.equal(regReport.ok, true, `Registry errors: ${JSON.stringify(regReport.errors)}`);
  assert.equal(regReport.errors.length, 0);
  assert.equal(regReport.warnings.length, 0);

  const catReport = validateCategoryRuleFiles({ registry: FROZEN_REGISTRY, dir: DEFAULT_STANDARDS_DIR });
  assert.equal(catReport.ok, true, `Category rule errors: ${JSON.stringify(catReport.errors)}`);
  assert.equal(catReport.errors.length, 0);
  assert.equal(catReport.warnings.length, 0);
  assert.equal(catReport.summary.wpAc06RuleFilesLoaded, 8);
  assert.ok(catReport.summary.totalCategoryRules >= 60, `Expected >=60 category rules, got ${catReport.summary.totalCategoryRules}`);
  assert.ok(catReport.summary.registeredCheckHandlers >= 50);

  for (const fileName of WP_AC06_RULE_FILES) {
    const rf = getCategoryRuleFile(fileName);
    assert.ok(rf, `Missing ${fileName} in VoxelV3Standards`);
    assert.equal(Object.isFrozen(rf), true);
    assert.equal(rf.schemaVersion, 1);
    assert.equal(rf.standardVersion, '1.0.0');
    assert.ok(Array.isArray(rf.categories) && rf.categories.length > 0);
    assert.ok(rf.standards && Object.keys(rf.standards).length > 0);
    assert.ok(Array.isArray(rf.rules) && rf.rules.length > 0);
  }
});

// ---------------------------------------------------------------------------
// 2. VoxelV3Standards.js Backward Compatibility + Frozen Registry Integration
// ---------------------------------------------------------------------------

test('VoxelV3Standards.js preserves 100% backward compatibility for categories, categoryIndex, and standard(e)', () => {
  assert.deepEqual(categories, [
    'buildings_and_architecture',
    'small_props_culinary_relics',
    'furnishings_and_interiors',
    'creatures_fauna_and_pets',
    'flora_and_landforms',
    'weapons_tools_and_wardrobe',
    'vehicles_ships_and_mechanisms',
  ]);

  assert.deepEqual(standard({ id: 'la01_inn', category: 'building' }), {
    index: 0,
    category: 'buildings_and_architecture',
    ceiling: 0.0625,
    minGrid: [120, 90, 96],
    colors: 24,
    maxVertices: 400000,
    maxDrawCalls: 6,
  });
  assert.equal(standard({ id: 'la99_citadel', category: 'complex' }).ceiling, 0.08);
  assert.equal(standard({ id: 'c1_prop_mug', category: 'prop' }).ceiling, 0.008);
  assert.equal(standard({ id: 'c1_furn_chair', category: 'furnishing' }).ceiling, 0.02);
  assert.equal(standard({ id: 'c1_prop_chair', category: 'prop', baseClass: 'PlaceableInteriorFurnishingBase' }).index, 2);
  assert.equal(standard({ id: 'c4_wildlife_deer', category: 'fauna' }).ceiling, 0.025);
  assert.equal(
    standard({ id: 'boss_titan', category: 'creature', creatureMeta: { sizeTier: 'colossal_megafauna' } }).ceiling,
    0.036
  );
  assert.equal(standard({ id: 'fl_oak', category: 'flora' }).ceiling, 0.05);
  assert.equal(standard({ id: 'wep_blade', category: 'weapon_tool' }).ceiling, 0.01);
  assert.equal(standard({ id: 'c2_sea_vessel_brig', category: 'vessel' }).ceiling, 0.04);
  assert.equal(categoryIndex({ id: 'wzone_atlas_01', category: 'narrative' }), 5);
  assert.equal(categoryIndex({ id: 'b_minecart_switch_01', category: 'building' }), 6);
  assert.equal(categoryIndex({ id: 'p_cart', category: 'prop', name: '橡木商车' }), 6);
});

test('VoxelV3Standards.js frozen registry resolver enforces read-only composition and strict rejections', () => {
  const reg = getFrozenStandardsRegistry();
  assert.equal(Object.isFrozen(reg), true);
  assert.equal(Object.isFrozen(reg.standards), true);
  assert.ok(listFrozenCategories().includes('quadruped'));
  assert.ok(listFrozenStandardIds('weapon_tool').includes('weapon.melee'));
  assert.equal(getCategoryRuleFile('quadruped').ruleFile, 'creatures.v1.json');
  assert.ok(getFrozenRuleById('CREATURE.AVIAN.Z_FOLD_REST_BIOMECHANICS'));

  const horse = resolveFrozenStandard({
    entryId: 'c6_mnt_dapple_saddle_horse',
    category: 'mount',
  });
  assert.equal(horse.ok, true);
  assert.equal(horse.standardId, 'creature.quadruped.mount');
  assert.equal(horse.maxVoxelSizeMeters, 0.016);
  assert.equal(horse.ruleFile, 'creatures.v1.json');
  assert.ok(horse.categoryRules.some((r) => r.ruleId === 'CREATURE.QUADRUPED.CANNON_MIN_VOXELS'));
  assert.equal(Object.isFrozen(horse), true);

  // Rejects implicit default fallback & regex guessing
  assert.throws(
    () => resolveFrozenStandard({ entryId: 'untyped_cart', name: '橡木商车' }),
    (err) =>
      err instanceof FrozenStandardResolutionError &&
      err.code === STANDARD_RESOLUTION_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN
  );
  assert.throws(
    () => resolveFrozenStandard({ entryId: 'regex_try', category: 'prop', inferCategory: true }),
    (err) =>
      err instanceof FrozenStandardResolutionError &&
      err.code === STANDARD_RESOLUTION_ERROR_CODES.REGEX_CATEGORY_GUESSING_FORBIDDEN
  );

  const badTry = tryResolveFrozenStandard({
    entryId: 'bad_fish',
    category: 'aquatic',
    features: ['option_b_eyes', 'honestly_eyeless'],
  });
  assert.equal(badTry.ok, false);
  assert.equal(badTry.errors[0].code, STANDARD_RESOLUTION_ERROR_CODES.CONTRADICTORY_FEATURES);
});

// ---------------------------------------------------------------------------
// 3. 26-Connected Floating-Voxel Hygiene Tests
// ---------------------------------------------------------------------------

test('26-connected floating-voxel hygiene allows diagonal contact and catches single detached specks', () => {
  // Diagonal 26-connected chain should be 1 connected component (0 floating)
  const diag = new VoxelCraftGrid(12, 12, 12, { voxelSizeMeters: 0.01, materialKeys: ['timber'] });
  diag.set(4, 0, 4, 0x8b5a2b, 'timber');
  diag.set(5, 1, 5, 0x8b5a2b, 'timber');
  diag.set(6, 2, 6, 0x8b5a2b, 'timber');
  const diagRes = analyzeConnectedComponents26(diag);
  assert.equal(diagRes.ok, true);
  assert.equal(diagRes.componentCount, 1);
  assert.equal(diagRes.floatingVoxelCount, 0);

  // Add one detached floating speck 2 voxels away
  diag.set(10, 9, 10, 0x8b5a2b, 'timber');
  const speckRes = analyzeConnectedComponents26(diag);
  assert.equal(speckRes.ok, false);
  assert.equal(speckRes.componentCount, 2);
  assert.equal(speckRes.floatingVoxelCount, 1);
  assert.equal(speckRes.isolatedSingletons, 1);

  // Multi-pillar grounded structure with allowMultipleGroundedComponents: true vs airborne speck
  const arch = new VoxelCraftGrid(16, 16, 16, { voxelSizeMeters: 0.0625, materialKeys: ['ashlar'] });
  arch.box(2, 0, 2, 4, 6, 4, 0x888888, 'ashlar');
  arch.box(10, 0, 10, 12, 6, 12, 0x888888, 'ashlar');
  const groundedOk = analyzeConnectedComponents26(arch, { allowMultipleGroundedComponents: true });
  assert.equal(groundedOk.ok, true);
  assert.equal(groundedOk.floatingVoxelCount, 0);

  arch.box(7, 11, 7, 8, 12, 8, 0x888888, 'ashlar');
  const airborneBad = analyzeConnectedComponents26(arch, { allowMultipleGroundedComponents: true });
  assert.equal(airborneBad.ok, false);
  assert.equal(airborneBad.floatingVoxelCount, 8);

  // Multi-part articulated asset check
  const parts = new Map([
    ['torso', diag],
  ]);
  const multi = analyzeAssetFloatingVoxels(parts);
  assert.equal(multi.ok, false);
  assert.equal(multi.floatingVoxelCount, 1);
});

// ---------------------------------------------------------------------------
// 4. AST + 3D Anti-Clone Engine Tests
// ---------------------------------------------------------------------------

test('3D anti-clone catches recolored shifted duplicates, 1-voxel evasion clones, and AST copy-paste clones', () => {
  // Base mug shape
  const g1 = new VoxelCraftGrid(24, 24, 24, { voxelSizeMeters: 0.008, materialKeys: ['glaze'] });
  g1.box(4, 0, 4, 15, 16, 15, 0xaa3322, 'glaze');
  g1.clearBox(6, 2, 6, 13, 16, 13);

  // Exact same shape, recolored blue AND shifted (+3, +2, +4) inside larger grid
  const g2 = new VoxelCraftGrid(32, 32, 32, { voxelSizeMeters: 0.008, materialKeys: ['brass'] });
  g2.box(7, 2, 8, 18, 18, 19, 0x2266cc, 'brass');
  g2.clearBox(9, 4, 10, 16, 18, 17);

  assert.equal(computeColorBlindOccupancyHash(g1), computeColorBlindOccupancyHash(g2));

  // 1-voxel "button" clone evasion: changes SHA-256 hash, but caught by normalized 3D IoU + 6-view silhouette IoU!
  const g3 = new VoxelCraftGrid(24, 24, 24, { voxelSizeMeters: 0.008, materialKeys: ['glaze'] });
  g3.box(4, 0, 4, 15, 16, 15, 0x33aa44, 'glaze');
  g3.clearBox(6, 2, 6, 13, 16, 13);
  g3.set(16, 8, 10, 0x33aa44, 'glaze'); // 1 extra button voxel!

  assert.notEqual(computeColorBlindOccupancyHash(g1), computeColorBlindOccupancyHash(g3));
  const iou3d = computeNormalizedVoxelIoU(g1, g3);
  const mv = computeMultiViewSilhouetteIoU(computeSixViewSilhouettes(g1), computeSixViewSilhouettes(g3), 0.98);
  assert.ok(iou3d > 0.97, `Expected near-clone 3D IoU > 0.97, got ${iou3d}`);
  assert.ok(mv.viewsOverThreshold >= 4, `Expected >=4 views > 0.98, got ${mv.viewsOverThreshold}`);

  // Distinct plate shape
  const gPlate = new VoxelCraftGrid(28, 12, 28, { voxelSizeMeters: 0.008, materialKeys: ['glaze'] });
  gPlate.box(2, 0, 2, 25, 3, 25, 0xddccaa, 'glaze');
  gPlate.clearBox(5, 2, 5, 22, 3, 22);
  assert.ok(computeNormalizedVoxelIoU(g1, gPlate) < 0.5);

  // AST structural fingerprint catches copy-pasted source with renamed vars, IDs, and palette hex colors
  const srcA = `
    export function buildCrimsonMug(ctx) {
      const canvas = new VoxelCraftGrid(24, 24, 24, { voxelSizeMeters: 0.008 });
      const baseHex = 0xaa2211;
      const rimHex = 0xffcc44;
      canvas.box(4, 0, 4, 15, 16, 15, baseHex, 'glaze');
      canvas.clearBox(6, 2, 6, 13, 16, 13);
      canvas.box(16, 4, 9, 18, 12, 11, rimHex, 'glaze');
      return buildCraftAssetHandle('crimson_mug', canvas, ctx);
    }
  `;
  const srcB = `
    // Recolored azure copy with renamed identifiers
    export function buildAzureMug(options) {
      const gridBuf = new VoxelCraftGrid(24, 24, 24, { voxelSizeMeters: 0.008 });
      const bodyColor = 0x1144bb;
      const trimColor = 0x99eeff;
      gridBuf.box(4, 0, 4, 15, 16, 15, bodyColor, 'glaze');
      gridBuf.clearBox(6, 2, 6, 13, 16, 13);
      gridBuf.box(16, 4, 9, 18, 12, 11, trimColor, 'glaze');
      return buildCraftAssetHandle('azure_mug', gridBuf, options);
    }
  `;
  const fpA = extractStructuralAstFingerprint(srcA);
  const fpB = extractStructuralAstFingerprint(srcB);
  assert.equal(fpA.hash, fpB.hash);
  assert.equal(computeAstStructuralSimilarity(fpA, fpB), 1);

  // Wave check rejects the clone pair and catches near-3D + AST clones
  const badWave = checkWaveAntiClone([
    { entryId: 'mug_red', grid: g1, sourceCode: srcA },
    { entryId: 'mug_blue', grid: g2, sourceCode: srcB },
    { entryId: 'mug_button', grid: g3 },
    { entryId: 'plate_01', grid: gPlate },
  ]);
  assert.equal(badWave.ok, false);
  assert.equal(badWave.status, 'failed');
  assert.equal(badWave.exact3dClonePairs.length, 1);
  assert.ok(badWave.near3dClonePairs.length >= 1);
  assert.equal(badWave.astClonePairs.length, 1);

  // Registered recolor variant excluded cleanly from original count
  const cleanWave = checkWaveAntiClone([
    { entryId: 'mug_red', grid: g1 },
    { entryId: 'mug_blue_recolor', grid: g2, sameShapeRecolorOf: 'mug_red' },
    { entryId: 'plate_01', grid: gPlate },
  ]);
  assert.equal(cleanWave.ok, true);
  assert.equal(cleanWave.registeredRecolorCount, 1);
  assert.equal(cleanWave.unique3dHashCount, 2);
});

// ---------------------------------------------------------------------------
// 5. Category 1: Buildings (buildings.v1.json)
// ---------------------------------------------------------------------------

test('buildings.v1.json checks accept valid 0.0625m relief/paint building and reject doorway/stair/water/flat-box defects', () => {
  const g = makeSolidGrid(24, 24, 24, 0.0625, 'ashlar', 0x8c8478);
  const goodSource = `
    import { wallFrame, archRing } from '../../../core/ArchitecturalRelief.js';
    import { paint } from '../../../core/VoxelV3SurfaceCraft.js';
    export function buildGuildHall(id, ctx) {
      const stone = paint('ashlar', 0x8c8478);
      return { wallFrame, archRing, stone };
    }
  `;
  const good = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'b_guild_hall',
        category: 'building',
        fluidContainers: [makeDryFluidContainer()],
      },
      grid: g,
      voxelSizeMeters: 0.0625,
      stats: { lod0Vertices: 165000, lod1Vertices: 48000 },
      sourceCode: goodSource,
      shellSpec: { rooms: [{ floorId: 0, ceiling: 3.1 }] },
      buildingMetrics: {
        doorways: [{ clearWidthM: 1.5, clearHeightM: 2.35 }],
        storyHeightsMeters: [3.2, 3.1],
        stair: { levelsDisconnected: 0, riserM: 0.18, treadM: 0.28, widthM: 1.1, headroomM: 2.2 },
      },
      waveItems: [{ entryId: 'b_guild_hall', grid: g }],
    },
    FROZEN_REGISTRY,
    { strict: true }
  );
  assert.equal(good.ok, true, `Unexpected failures: ${JSON.stringify(good.diagnostics.filter((d) => d.status !== 'passed'))}`);

  // Bad building: cramped 1.85m doorway, 2.1m ceiling, steep 0.29m stair + disconnected level, baked static blue water, flat box without relief/paint
  const wetGrid = new VoxelCraftGrid(20, 20, 20, { voxelSizeMeters: 0.0625, materialKeys: ['ashlar', 'water'] });
  wetGrid.box(2, 0, 2, 16, 14, 16, 0x8c8478, 'ashlar');
  wetGrid.box(5, 3, 5, 10, 5, 10, 0x2277cc, 'water');

  const bad = evaluateCategoryAsset(
    {
      entry: { entryId: 'b_bad_box', category: 'building' },
      grid: wetGrid,
      voxelSizeMeters: 0.1, // too coarse (> 0.0625)
      stats: { lod0Vertices: 360000, lod1Vertices: 360000 }, // over cap + LOD1 not lighter
      sourceCode: `export function buildBox() { return g.box(0,0,0,10,10,10,0x888888); }`,
      shellSpec: { rooms: [{ floorId: 0, ceiling: 2.1 }] },
      buildingMetrics: {
        doorways: [{ clearWidthM: 0.9, clearHeightM: 1.85 }],
        stair: { levelsDisconnected: 1, riserM: 0.29, treadM: 0.18, widthM: 0.7, headroomM: 1.7 },
      },
    },
    FROZEN_REGISTRY
  );
  assert.equal(bad.ok, false);
  const failedRules = new Set(bad.diagnostics.filter((d) => d.status === 'failed').map((d) => d.rule));
  for (const expected of [
    'REGISTRY.VOXEL_SIZE_BOUNDS',
    'REGISTRY.LOD0_VERTICES_MAX',
    'BUILDING.DOORWAY_CLEARANCE',
    'BUILDING.STORY_AND_CEILING_HEIGHT',
    'BUILDING.STAIR_GEOMETRY_CONFORMANCE',
    'BUILDING.NO_FLAT_PAINTED_BOX',
    'BUILDING.LOD1_STRICTLY_LIGHTER',
    'BUILDING.DRY_WATER_BASIN_SHELL',
  ]) {
    assert.ok(failedRules.has(expected), `Expected ${expected} to fail, got [${[...failedRules].join(', ')}]`);
  }
});

// ---------------------------------------------------------------------------
// 6. Category 2 & 3: Props (props.v1.json) & Furnishings (furnishings.v1.json)
// ---------------------------------------------------------------------------

test('props.v1.json and furnishings.v1.json catch giant mugs, matte_voxel, toy chairs, short beds, and vertical rugs', () => {
  // Valid ceramic mug (0.128 m tall @ 0.008 m)
  const mugGrid = new VoxelCraftGrid(16, 18, 16, { voxelSizeMeters: 0.008, materialKeys: ['glaze'] });
  mugGrid.box(2, 0, 2, 13, 15, 13, 0xb87333, 'glaze');
  mugGrid.clearBox(4, 2, 4, 11, 15, 11);

  const mugPass = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'c1_tavern_mug',
        category: 'dish_tableware',
        subType: 'mug_cup',
        bounds: { min: { x: -0.05, y: 0, z: -0.05 }, max: { x: 0.05, y: 0.13, z: 0.05 } },
        atomicSpec: { itemClass: 'drinkware', ports: [{ id: 'sip', position: [0, 0.12, 0] }] },
        fluidContainers: [makeDryFluidContainer({ capacityLiters: 0.45, rimHeightM: 0.125, innerBounds: { min: { x: -0.03, y: 0.015, z: -0.03 }, max: { x: 0.03, y: 0.12, z: 0.03 } } })],
      },
      grid: mugGrid,
      voxelSizeMeters: 0.008,
      stats: { lod0Vertices: 4800 },
      waveItems: [{ entryId: 'c1_tavern_mug', grid: mugGrid }],
    },
    FROZEN_REGISTRY,
    { strict: true }
  );
  assert.equal(mugPass.ok, true, JSON.stringify(mugPass.diagnostics.filter((d) => d.status !== 'passed')));

  // Giant 0.40 m mug using matte_voxel + ungrounded minY
  const giantMugGrid = makeSolidGrid(16, 16, 16, 0.008, 'matte_voxel', 0x777777);
  const mugFail = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'c1_giant_mug_bad',
        category: 'dish_tableware',
        subType: 'mug_cup',
        bounds: { min: { x: -0.15, y: 0.04, z: -0.15 }, max: { x: 0.15, y: 0.44, z: 0.15 } },
        atomicSpec: { itemClass: 'drinkware', ports: [{ id: 'out', position: [0, 2.0, 0] }] },
      },
      grid: giantMugGrid,
      voxelSizeMeters: 0.008,
    },
    FROZEN_REGISTRY
  );
  assert.equal(mugFail.ok, false);
  const propFailed = new Set(mugFail.diagnostics.filter((d) => d.status === 'failed').map((d) => d.rule));
  assert.ok(propFailed.has('PROP.TABLEWARE_SCALE_ENVELOPE'));
  assert.ok(propFailed.has('PROP.GROUNDING_PIVOT_ZERO'));
  assert.ok(propFailed.has('PROP.ATOMIC_SPEC_PORTS_IN_BOUNDS'));
  assert.ok(propFailed.has('PROP.SEMANTIC_MATERIALS_NO_FALLBACK'));

  // Furnishings: toy 0.25m chair + giant 1.15m table + short 1.4m bed + standing rug
  const furnGrid = makeSolidGrid(20, 20, 20, 0.02, 'timber', 0x6b4423);
  const badChair = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'f_bad_chair',
        category: 'furnishing',
        subType: 'chair',
        bounds: { min: { x: -0.25, y: 0, z: -0.25 }, max: { x: 0.25, y: 0.6, z: 0.25 } },
        furnishingMeta: { role: 'chair', seatY: 0.24, interactionSockets: [] },
      },
      grid: furnGrid,
      voxelSizeMeters: 0.02,
    },
    FROZEN_REGISTRY
  );
  const chairFailed = new Set(badChair.diagnostics.filter((d) => d.status === 'failed').map((d) => d.rule));
  assert.ok(chairFailed.has('FURNISHING.SEAT_HEIGHT_ERGONOMICS'));
  assert.ok(chairFailed.has('FURNISHING.INTERACTION_ANCHOR_TRIPLETS'));

  const badBed = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'f_short_bed',
        category: 'furnishing',
        subType: 'bed',
        bounds: { min: { x: -0.5, y: 0, z: -0.7 }, max: { x: 0.5, y: 0.6, z: 0.7 } },
        furnishingMeta: {
          role: 'bed',
          interactionSockets: [{ approachLocal: [0, 0, 1], contactLocal: [0, 0.5, 0], exitLocal: [0, 0, 1] }],
        },
      },
      grid: furnGrid,
      voxelSizeMeters: 0.02,
    },
    FROZEN_REGISTRY
  );
  assert.ok(badBed.diagnostics.some((d) => d.rule === 'FURNISHING.BED_MIN_LENGTH' && d.status === 'failed'));

  const badRug = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'f_vertical_rug',
        category: 'furnishing',
        subType: 'rug',
        bounds: { min: { x: -0.8, y: 0, z: -0.05 }, max: { x: 0.8, y: 1.2, z: 0.05 } },
        furnishingMeta: { role: 'rug' },
      },
      grid: furnGrid,
      voxelSizeMeters: 0.02,
    },
    FROZEN_REGISTRY
  );
  assert.ok(badRug.diagnostics.some((d) => d.rule === 'FURNISHING.RUG_FLAT_ORIENTATION' && d.status === 'failed'));
});

// ---------------------------------------------------------------------------
// 7. Category 4: Creatures (creatures.v1.json) — Quadruped V2 + Avian Z-Fold + Option B Eyes
// ---------------------------------------------------------------------------

test('creatures.v1.json locks QuadrupedAnatomyCore V2, Option B eyes, lateral facing, and avian Z-fold rest', () => {
  // Build horse head+body grid with real carved eye_cornea and eyelid_skin voxels
  const horseGrid = new VoxelCraftGrid(24, 24, 28, {
    voxelSizeMeters: 0.014,
    materialKeys: ['fur', 'eye_cornea', 'eyelid_skin'],
  });
  horseGrid.box(4, 0, 4, 19, 18, 22, 0x8f8a82, 'fur');
  horseGrid.set(4, 14, 20, 0xe8a838, 'eye_cornea');
  horseGrid.set(4, 15, 20, 0x6f6860, 'eyelid_skin');
  horseGrid.set(19, 14, 20, 0xe8a838, 'eye_cornea');
  horseGrid.set(19, 15, 20, 0x6f6860, 'eyelid_skin');

  assert.ok(computeRelativeLuminance(0xe8a838) >= 0.35);
  assert.ok(computeRelativeLuminance(0x111111) < 0.05);

  const horseSource = `
    import { loftAnatomical, sweepFrenetTube } from '../../../core/creature_motion/AnatomyLoft.js';
    export function buildHorse(ctx) {
      loftAnatomical(g, spine);
      sweepFrenetTube(g, neckCurve);
      return {};
    }
  `;

  const horsePass = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'c6_mnt_dapple_saddle_horse',
        category: 'mount',
        speciesClass: 'horse',
        restPolicy: 'standing_doze_primary',
        eyeSockets: [
          { side: 'L', facing: [-1, 0, 0], recessDepthV: 1, irisHex: 0xe8a838, pupilFillRatio: 0.42, hasCatchlight: true },
          { side: 'R', facing: [1, 0, 0], recessDepthV: 1, irisHex: 0xe8a838, pupilFillRatio: 0.42, hasCatchlight: true },
        ],
      },
      grid: horseGrid,
      voxelSizeMeters: 0.014,
      stats: { lod0Vertices: 206744, lod1Vertices: 58840 },
      sourceCode: horseSource,
      creatureMetrics: {
        speciesClass: 'horse',
        withersHeightMeters: 1.568,
        bellyToWithersRatio: 0.5,
        cannonBoneVoxels: 9,
        restPolicy: 'standing_doze_primary',
        oral: {
          exteriorPinkGumBleed: false,
          detachedBoxJawGap: false,
          raisedGoggleEyeFrame: false,
          duplicateEyes: false,
          buriedEyes: false,
          floatingEyes: false,
        },
        gait: {
          gallopPhases: { FL: 0.0, FR: 0.12, BL: 0.375, BR: 0.505 },
          idleLegJitterDeg: 1.2,
          kneeSignFlips: 0,
          rootFloatMeters: 0.0005,
        },
      },
      waveItems: [{ entryId: 'c6_mnt_dapple_saddle_horse', grid: horseGrid }],
    },
    FROZEN_REGISTRY,
    { strict: true }
  );
  assert.equal(horsePass.ok, true, JSON.stringify(horsePass.diagnostics.filter((d) => d.status !== 'passed')));

  // Bad quadruped: shrunken 1.18m pony, 4v toothpick legs, pure ellipsoid + cos(theta) neck, dummy eyes (no cornea voxels), black iris, forward facing, gum bleed, lockstep gallop, curl_sleep on horse
  const badHorseGrid = makeSolidGrid(20, 20, 20, 0.014, 'fur', 0x776655);
  const badHorse = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'bad_ellipsoid_pony',
        category: 'mount',
        speciesClass: 'horse',
        restPolicy: 'curl_sleep',
        eyeSockets: [
          { side: 'L', facing: [0, 0, 1], recessDepthV: 2, irisHex: 0x111111, pupilFillRatio: 0.85 },
        ],
      },
      grid: badHorseGrid,
      voxelSizeMeters: 0.014,
      sourceCode: `export function buildBadNeck(neck) { if (u * u + v * v <= 1) return Math.cos(theta); }`,
      creatureMetrics: {
        speciesClass: 'horse',
        withersHeightMeters: 1.18,
        bellyToWithersRatio: 0.65,
        cannonBoneVoxels: 4,
        restPolicy: 'curl_sleep',
        oral: { exteriorPinkGumBleed: true, detachedBoxJawGap: true, raisedGoggleEyeFrame: true },
        gait: {
          gallopPhases: { FL: 0.0, FR: 0.0, BL: 0.5, BR: 0.5 },
          idleLegJitterDeg: 9.0,
          kneeSignFlips: 2,
          rootFloatMeters: 0.02,
        },
      },
    },
    FROZEN_REGISTRY
  );
  assert.equal(badHorse.ok, false);
  const badHorseRules = new Set(badHorse.diagnostics.filter((d) => d.status === 'failed').map((d) => d.rule));
  for (const expected of [
    'CREATURE.QUADRUPED.REAL_WORLD_SCALE',
    'CREATURE.QUADRUPED.CANNON_MIN_VOXELS',
    'CREATURE.QUADRUPED.NON_ELLIPTICAL_AND_FRENET_NECK',
    'CREATURE.EYE.OPTION_B_CORNEA_AND_LUMINANCE',
    'CREATURE.EYE.LATERAL_VS_PREDATOR_FACING',
    'CREATURE.ORAL.NO_GUM_BLEED_OR_BOX_JAW',
    'CREATURE.QUADRUPED.NO_LOCKSTEP_GALLOP',
    'CREATURE.SPECIES_REST_POLICY_MATCH',
  ]) {
    assert.ok(badHorseRules.has(expected), `Expected ${expected} to fail, got [${[...badHorseRules].join(', ')}]`);
  }

  // Avian Z-fold rest biomechanics: PASS vs forward-kicking legs FAIL
  const gooseGrid = new VoxelCraftGrid(20, 20, 20, {
    voxelSizeMeters: 0.015,
    materialKeys: ['feather', 'eye_cornea', 'eyelid_skin'],
  });
  gooseGrid.box(4, 0, 4, 15, 16, 15, 0xf2f0eb, 'feather');
  gooseGrid.set(4, 14, 14, 0x62b8ff, 'eye_cornea');
  gooseGrid.set(4, 15, 14, 0xf2f0eb, 'eyelid_skin');

  const goosePass = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'c5_fau_pond_white_goose',
        category: 'avian',
        speciesClass: 'goose',
        restPolicy: 'ground_brood_and_water_float',
        eyeSockets: [
          { side: 'L', facing: [-1, 0, 0], recessDepthV: 1, irisHex: 0x62b8ff, pupilFillRatio: 0.4, hasCatchlight: true },
          { side: 'R', facing: [1, 0, 0], recessDepthV: 1, irisHex: 0x62b8ff, pupilFillRatio: 0.4, hasCatchlight: true },
        ],
      },
      grid: gooseGrid,
      voxelSizeMeters: 0.015,
      creatureMetrics: {
        speciesClass: 'goose',
        heightMeters: 0.65,
        restPolicy: 'ground_brood_and_water_float',
        avianRest: {
          feetAheadOfChestFrames: 0,
          visibleTibiaRatio: 0.08,
          legFoldDirection: 'backward_z_fold',
          humanoidSitFallback: false,
        },
        avianWing: {
          idleWingWristAbsDeg: 28,
          flyFlapAmpDeg: 42,
          preenChecked: true,
          preenWingDeltaDeg: 14,
          preenHeadNeckDeltaDeg: 24,
        },
      },
      waveItems: [{ entryId: 'c5_fau_pond_white_goose', grid: gooseGrid }],
    },
    FROZEN_REGISTRY,
    { strict: true }
  );
  assert.equal(goosePass.ok, true, JSON.stringify(goosePass.diagnostics.filter((d) => d.status !== 'passed')));

  const gooseKickFail = evaluateCategoryAsset(
    {
      entry: { entryId: 'bad_goose_kick', category: 'avian', speciesClass: 'goose' },
      grid: gooseGrid,
      voxelSizeMeters: 0.015,
      creatureMetrics: {
        speciesClass: 'goose',
        heightMeters: 0.65,
        avianRest: {
          feetAheadOfChestFrames: 12,
          visibleTibiaRatio: 0.48,
          legFoldDirection: 'forward_kick',
          humanoidSitFallback: true,
        },
      },
    },
    FROZEN_REGISTRY
  );
  assert.ok(gooseKickFail.diagnostics.some((d) => d.rule === 'CREATURE.AVIAN.Z_FOLD_REST_BIOMECHANICS' && d.status === 'failed'));

  // Non-avian monster illegally binding preen fails
  const badNonAvianPreen = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'wolf_with_preen',
        category: 'monster',
        availableActions: ['idle', 'walk', 'run', 'attack', 'preen'],
        eyeSockets: [{ side: 'L', facing: [0, 0, 1], recessDepthV: 1, irisHex: 0xe8a838 }],
      },
      grid: horseGrid,
      voxelSizeMeters: 0.014,
    },
    FROZEN_REGISTRY
  );
  assert.ok(badNonAvianPreen.diagnostics.some((d) => d.rule === 'CREATURE.AVIAN.PREEN_AND_WING_CONTRACT' && d.status === 'failed'));

  // Honestly eyeless aquatic cave fish passes without eye_cornea voxels
  const blindFishGrid = makeSolidGrid(16, 10, 22, 0.012, 'scale', 0xd8d2c8);
  const blindFishPass = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'c7_life_blind_cave_whitefish',
        category: 'aquatic',
        features: ['honestly_eyeless'],
        speciesClass: 'aquatic_fish',
        eyeSockets: [],
        eyelessReason: 'Troglobitic blind cave fish with vestigial eyeless head.',
      },
      grid: blindFishGrid,
      voxelSizeMeters: 0.012,
      creatureMetrics: { speciesClass: 'aquatic_fish', lengthMeters: 0.42 },
      waveItems: [{ entryId: 'c7_life_blind_cave_whitefish', grid: blindFishGrid }],
    },
    FROZEN_REGISTRY,
    { strict: true }
  );
  assert.equal(blindFishPass.ok, true, JSON.stringify(blindFishPass.diagnostics.filter((d) => d.status !== 'passed')));
});

// ---------------------------------------------------------------------------
// 8. Category 5: Flora & Biome Wonders (flora.v1.json) — Lollipop & Flat-Sheet Bans
// ---------------------------------------------------------------------------

test('flora.v1.json detects lollipop sphere trees, vertical flat leaf cross-planes, oval disks, and sliced cliffs', () => {
  // 1. Lollipop sphere tree (straight stick + dense symmetric sphere ball) -> MUST FAIL
  const lollipop = new VoxelCraftGrid(32, 48, 32, { voxelSizeMeters: 0.05, materialKeys: ['timber', 'foliage'] });
  lollipop.box(15, 0, 15, 16, 22, 16, 0x6b4423, 'timber');
  for (let y = 20; y <= 44; y += 1) {
    for (let z = 4; z <= 27; z += 1) {
      for (let x = 4; x <= 27; x += 1) {
        const dx = (x - 15.5) / 11;
        const dy = (y - 32) / 11;
        const dz = (z - 15.5) / 11;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          lollipop.set(x, y, z, 0x3b7a3b, 'foliage');
        }
      }
    }
  }
  const lolliDet = detectFloraLollipopSphere(lollipop);
  assert.equal(lolliDet.isLollipop, true, `Expected lollipop detection: ${JSON.stringify(lolliDet)}`);

  // 2. Vertical flat leaf cross-planes (X-cross cardboard sheets) -> MUST FAIL
  const flatSheets = new VoxelCraftGrid(32, 40, 32, { voxelSizeMeters: 0.05, materialKeys: ['timber', 'foliage'] });
  flatSheets.box(15, 0, 15, 16, 12, 16, 0x6b4423, 'timber');
  flatSheets.box(15, 10, 4, 16, 36, 27, 0x3d823d, 'foliage'); // 2v thin vertical plane along Z
  flatSheets.box(4, 10, 15, 27, 36, 16, 0x3d823d, 'foliage'); // 2v thin vertical plane along X
  const sheetDet = detectFloraFlatLeafSheets(flatSheets);
  assert.equal(sheetDet.isFlatLeafSheet, true, `Expected flat leaf sheet detection: ${JSON.stringify(sheetDet)}`);

  // 3. Flat oval ground coaster disk -> MUST FAIL
  const diskGrid = new VoxelCraftGrid(32, 32, 32, { voxelSizeMeters: 0.05, materialKeys: ['soil', 'timber'] });
  for (let z = 4; z <= 27; z += 1) {
    for (let x = 4; x <= 27; x += 1) {
      const u = (2 * x - 31) / 24;
      const v = (2 * z - 31) / 24;
      if (u * u + v * v <= 1) diskGrid.set(x, 0, z, 0x5c4632, 'soil');
    }
  }
  diskGrid.box(14, 1, 14, 17, 26, 17, 0x6b4423, 'timber');
  const diskDet = detectFlatOvalGroundDisk(diskGrid);
  assert.equal(diskDet.hasGroundDisk, true, `Expected ground disk detection: ${JSON.stringify(diskDet)}`);

  // 4. Guillotine-sliced half-cylinder cliff -> MUST FAIL
  const slicedCliff = new VoxelCraftGrid(24, 24, 24, { voxelSizeMeters: 0.05, materialKeys: ['stone'] });
  for (let y = 0; y < 22; y += 1) {
    for (let z = 2; z <= 20; z += 1) {
      for (let x = 12; x <= 21; x += 1) {
        const dx = (x - 12) / 9.5;
        const dz = (z - 11) / 9.5;
        if (dx * dx + dz * dz <= 1) slicedCliff.set(x, y, z, 0x777777, 'stone');
      }
    }
  }
  const cliffDet = detectSlicedHalfCylinderCliff(slicedCliff);
  assert.equal(cliffDet.isSlicedCliff, true, `Expected sliced cliff detection: ${JSON.stringify(cliffDet)}`);

  // 5. Natural asymmetric multi-cluster branching oak tree -> MUST PASS all flora checks!
  const oak = new VoxelCraftGrid(44, 48, 44, { voxelSizeMeters: 0.05, materialKeys: ['timber', 'foliage'] });
  // Flared roots + crooked trunk + 3 splayed limbs
  oak.box(18, 0, 18, 25, 2, 24, 0x5c3a21, 'timber');
  oak.box(20, 2, 20, 23, 18, 22, 0x6b4423, 'timber');
  oak.box(12, 16, 16, 22, 20, 21, 0x6b4423, 'timber'); // left bough
  oak.box(22, 18, 22, 33, 22, 27, 0x6b4423, 'timber'); // right bough
  oak.box(18, 19, 12, 23, 28, 22, 0x6b4423, 'timber'); // upper bough
  // 4 separated irregular foliage clusters leaving generous crown voids & 3D depth
  oak.box(5, 20, 10, 17, 30, 23, 0x2f6b2f, 'foliage');
  oak.clearBox(9, 23, 14, 13, 27, 18); // hollow breathability
  oak.box(25, 22, 22, 39, 34, 36, 0x3b7c34, 'foliage');
  oak.clearBox(30, 26, 27, 35, 30, 32);
  oak.box(14, 28, 6, 28, 44, 21, 0x458b3c, 'foliage');
  oak.clearBox(19, 34, 11, 24, 38, 16);
  oak.box(20, 36, 18, 32, 46, 30, 0x387832, 'foliage');

  const oakPass = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'fl_ancient_asymmetric_oak',
        category: 'flora',
        subType: 'adult_tree',
        bounds: { min: { x: -2.2, y: -0.25, z: -2.2 }, max: { x: 2.2, y: 7.4, z: 2.2 } },
        rootAnchor: { burialDepthM: 0.25 },
      },
      grid: oak,
      voxelSizeMeters: 0.05,
      stats: { lod0Vertices: 48000, lod1Vertices: 16000 },
      waveItems: [{ entryId: 'fl_ancient_asymmetric_oak', grid: oak }],
    },
    FROZEN_REGISTRY,
    { strict: true }
  );
  assert.equal(oakPass.ok, true, JSON.stringify(oakPass.diagnostics.filter((d) => d.status !== 'passed')));

  // Evaluating lollipop & flatSheets through evaluateCategoryAsset rejects them cleanly
  const lolliEval = evaluateCategoryAsset(
    { entry: { entryId: 'bad_lollipop', category: 'flora', subType: 'adult_tree' }, grid: lollipop, voxelSizeMeters: 0.05 },
    FROZEN_REGISTRY
  );
  assert.ok(lolliEval.diagnostics.some((d) => d.rule === 'FLORA.NO_LOLLIPOP_SPHERE_CANOPY' && d.status === 'failed'));

  const sheetEval = evaluateCategoryAsset(
    { entry: { entryId: 'bad_sheets', category: 'flora', subType: 'adult_tree' }, grid: flatSheets, voxelSizeMeters: 0.05 },
    FROZEN_REGISTRY
  );
  assert.ok(sheetEval.diagnostics.some((d) => d.rule === 'FLORA.NO_VERTICAL_FLAT_LEAF_SHEETS' && d.status === 'failed'));
});

// ---------------------------------------------------------------------------
// 9. Category 6: Weapons & Tools (weapons.v1.json)
// ---------------------------------------------------------------------------

test('weapons.v1.json enforces real-world lengths, grip sockets, secondary 2H grip, and combat class tags', () => {
  const spearGrid = new VoxelCraftGrid(8, 60, 8, { voxelSizeMeters: 0.01, materialKeys: ['timber', 'forged_metal'] });
  spearGrid.box(3, 0, 3, 4, 48, 4, 0x6b4423, 'timber');
  spearGrid.box(3, 49, 3, 4, 58, 4, 0xc0c8d0, 'forged_metal');

  const spearPass = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'wep_ashwood_spear',
        category: 'weapon_tool',
        standardId: 'weapon.melee',
        bounds: { min: { x: -0.04, y: 0, z: -0.04 }, max: { x: 0.04, y: 2.05, z: 0.04 } },
        weaponMeta: {
          weaponClass: 'spear',
          gripMode: 'two_hand',
          delivery: 'physical',
          gripDiameterMeters: 0.036,
          gripSocket: { parentBoneId: 'grip.R', position: [0, 0.75, 0], rotation: [0, 0, 0, 1] },
          secondaryGripSocket: { parentBoneId: 'grip.L', position: [0, 1.25, 0], rotation: [0, 0, 0, 1] },
          tipPoint: [0, 2.05, 0],
        },
      },
      grid: spearGrid,
      voxelSizeMeters: 0.01,
      waveItems: [{ entryId: 'wep_ashwood_spear', grid: spearGrid }],
    },
    FROZEN_REGISTRY,
    { strict: true }
  );
  assert.equal(spearPass.ok, true, JSON.stringify(spearPass.diagnostics.filter((d) => d.status !== 'passed')));

  // Bad melee sword: stubby 0.50m length, fat 0.09m grip, brick 0.10m blade, non-unit quat, missing secondary grip on 2H
  const badSword = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'wep_bad_brick_sword',
        category: 'weapon_tool',
        standardId: 'weapon.melee',
        bounds: { min: { x: -0.05, y: 0, z: -0.05 }, max: { x: 0.05, y: 0.5, z: 0.05 } },
        weaponMeta: {
          weaponClass: 'sword_2h',
          gripMode: 'two_hand',
          delivery: 'physical',
          gripDiameterMeters: 0.09,
          bladeThicknessMeters: 0.1,
          gripSocket: { parentBoneId: 'grip.R', position: [0, 0.1, 0], rotation: [1, 1, 1, 1] },
        },
      },
      grid: spearGrid,
      voxelSizeMeters: 0.01,
    },
    FROZEN_REGISTRY
  );
  assert.equal(badSword.ok, false);
  const wFailed = new Set(badSword.diagnostics.filter((d) => d.status === 'failed').map((d) => d.rule));
  for (const expected of [
    'WEAPON.REAL_WORLD_LENGTH_VS_HUMAN',
    'WEAPON.GRIP_HANDLE_DIAMETER',
    'WEAPON.GRIP_SOCKET_TRANSFORM_VALID',
    'WEAPON.TWO_HAND_SECONDARY_GRIP_REQUIRED',
    'WEAPON.NO_BRICK_BLADE_PROFILE',
  ]) {
    assert.ok(wFailed.has(expected), `Expected ${expected} to fail, got [${[...wFailed].join(', ')}]`);
  }

  // Mismatched class: bow under weapon.melee rejected
  const wrongClass = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'wep_bow_as_melee',
        category: 'weapon_tool',
        standardId: 'weapon.melee',
        weaponMeta: { weaponClass: 'bow', gripMode: 'bow', delivery: 'physical' },
      },
      grid: spearGrid,
      voxelSizeMeters: 0.01,
    },
    FROZEN_REGISTRY
  );
  assert.ok(wrongClass.diagnostics.some((d) => d.rule === 'WEAPON.COMBAT_CLASS_TAG_CANONICAL' && d.status === 'failed'));
});

// ---------------------------------------------------------------------------
// 10. Category 7: Vehicles & Vessels (vehicles.v1.json)
// ---------------------------------------------------------------------------

test('vehicles.v1.json enforces 10-35m ship hulls, walkable multi-deck, dry hollow bilges, and XPBD sails', () => {
  const hullGrid = makeSolidGrid(24, 16, 40, 0.04, 'timber', 0x6b4423);
  const brigPass = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'c2_sea_vessel_freeport_brig',
        category: 'vessel',
        features: ['xpbd_cloth'],
        bounds: { min: { x: -3.2, y: -1.8, z: -11.0 }, max: { x: 3.2, y: 12.0, z: 11.0 } },
        hullProfile: { lengthMeters: 22.0, beamMeters: 6.4, draftMeters: 1.8 },
        fluidContainers: [makeDryFluidContainer({ id: 'bilge_hold', capacityLiters: 12000, rimHeightM: 1.4 })],
        clothParts: [makeValidXpbdCloth()],
        vehicleMeta: {
          subType: 'ship',
          hullLengthMeters: 22.0,
          deckWalkwayWidthMeters: 1.4,
          deckHeadroomMeters: 2.25,
          deckCount: 2,
          multiDeckConnected: true,
          bilgeSolidFillRatio: 0.22,
          hasSails: true,
          waterlineY: 0.0,
        },
      },
      grid: hullGrid,
      voxelSizeMeters: 0.04,
      stats: { lod0Vertices: 240000, lod1Vertices: 82000 },
      waveItems: [{ entryId: 'c2_sea_vessel_freeport_brig', grid: hullGrid }],
    },
    FROZEN_REGISTRY,
    { strict: true }
  );
  assert.equal(brigPass.ok, true, JSON.stringify(brigPass.diagnostics.filter((d) => d.status !== 'passed')));

  // Bad toy ship (<6m), flooded bilge (water voxels + non-zero initialMass), perforated brick sails, waterline outside hull
  const wetHullGrid = new VoxelCraftGrid(20, 14, 28, { voxelSizeMeters: 0.04, materialKeys: ['timber', 'water'] });
  wetHullGrid.box(2, 0, 2, 17, 10, 25, 0x6b4423, 'timber');
  wetHullGrid.box(4, 2, 4, 15, 4, 23, 0x2277cc, 'water');

  const badShip = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'bad_toy_boat',
        category: 'vessel',
        features: ['xpbd_cloth'],
        bounds: { min: { x: -1.0, y: 0.0, z: -2.2 }, max: { x: 1.0, y: 2.5, z: 2.2 } },
        fluidContainers: [makeDryFluidContainer({ closedShell: false, initialMass: 45 })],
        clothParts: [{ socketId: 'mast', rotationY: 0.5, minClearanceM: 0.01, maxBackwardPenetrationM: 0.02 }],
        vehicleMeta: {
          subType: 'ship',
          hullLengthMeters: 4.4,
          deckWalkwayWidthMeters: 0.45,
          deckCount: 2,
          multiDeckConnected: false,
          bilgeSolidFillRatio: 0.85,
          hasSails: true,
          usesPerforatedVoxelBrickSails: true,
          waterlineY: 5.0,
        },
      },
      grid: wetHullGrid,
      voxelSizeMeters: 0.04,
      stats: { lod0Vertices: 380000, lod1Vertices: 380000 },
    },
    FROZEN_REGISTRY
  );
  assert.equal(badShip.ok, false);
  const vFailed = new Set(badShip.diagnostics.filter((d) => d.status === 'failed').map((d) => d.rule));
  for (const expected of [
    'REGISTRY.LOD0_VERTICES_MAX',
    'VEHICLE.VESSEL.REAL_WORLD_HULL_LENGTH',
    'VEHICLE.VESSEL.WALKABLE_DECK_CLEARANCE',
    'VEHICLE.VESSEL.DRY_HOLLOW_BILGE',
    'VEHICLE.VESSEL.XPBD_SAIL_CONTRACT',
    'VEHICLE.VESSEL.WATERLINE_INSIDE_HULL',
    'VEHICLE.LOD1_STRICTLY_LIGHTER',
  ]) {
    assert.ok(vFailed.has(expected), `Expected ${expected} to fail, got [${[...vFailed].join(', ')}]`);
  }
});

// ---------------------------------------------------------------------------
// 11. Category 8: Surfaces & Non-Physical (surfaces.v1.json)
// ---------------------------------------------------------------------------

test('surfaces.v1.json enforces dry fluidContainers, bans cardboard weather curtains, and locks canonical semantic keys', () => {
  const weatherPass = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'wc_coastal_mist_curtain',
        category: 'weather_curtain',
        weatherProfile: { mode: 'volumetric_fog', opacityMax: 0.55, windCoupled: true },
        previewAdapter: 'VolumetricWeatherPreview',
        fluidContainers: [makeDryFluidContainer()],
        materialKeys: ['glass', 'foliage', 'timber'],
        paintUsagePairs: [{ surfaceClass: 'fabric_or_leather', paintPreset: 'silk' }],
        glassPanes: [{ rotation: [0, 0, 0], tint: 0xaad4ee, opacity: 0.35, frameOffsetM: 0.02 }],
        clothParts: [makeValidXpbdCloth()],
      },
    },
    FROZEN_REGISTRY,
    { strict: true }
  );
  assert.equal(weatherPass.ok, true, JSON.stringify(weatherPass.diagnostics.filter((d) => d.status !== 'passed')));

  // Cardboard striped weather wall + wet fluidContainer + legacy glass rotationY + plaster on fabric + matte_voxel
  const cardboardWall = new VoxelCraftGrid(24, 24, 2, { voxelSizeMeters: 0.05, materialKeys: ['matte_voxel', 'water'] });
  cardboardWall.box(0, 0, 0, 23, 23, 0, 0x88bbdd, 'matte_voxel');
  cardboardWall.box(2, 2, 1, 8, 8, 1, 0x2266cc, 'water');

  const weatherFail = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'wc_bad_cardboard_rain',
        category: 'weather_curtain',
        weatherProfile: { mode: 'solid_box', opacityMax: 1.0, solidStaticRainSlab: true },
        fluidContainers: [makeDryFluidContainer({ closedShell: false, initialMass: 12 })],
        paintUsagePairs: [{ surfaceClass: 'fabric_or_leather', paintPreset: 'plaster' }],
        glassPanes: [{ rotationY: 1.57, tint: 'blue', opacity: 1.5, frameOffsetM: 0.002 }],
        clothParts: [makeValidXpbdCloth({ minClearanceM: 0.005, maxBackwardPenetrationM: 0.01 })],
      },
      grid: cardboardWall,
    },
    FROZEN_REGISTRY
  );
  assert.equal(weatherFail.ok, false);
  const sFailed = new Set(weatherFail.diagnostics.filter((d) => d.status === 'failed').map((d) => d.rule));
  for (const expected of [
    'SURFACE.FLUID.DRY_CONTAINER_INITIAL_MASS_ZERO',
    'SURFACE.FLUID.ZERO_STATIC_WATER_SLABS',
    'SURFACE.WEATHER.NO_CARDBOARD_CURTAIN',
    'SURFACE.MATERIAL.CANONICAL_SEMANTIC_KEYS',
    'SURFACE.MATERIAL.NO_CROSS_CATEGORY_PAINT_MISMATCH',
    'SURFACE.GLASS.CANONICAL_ROTATION_AND_OFFSET',
    'SURFACE.CLOTH.CANONICAL_XPBD_FIELDS',
  ]) {
    assert.ok(sFailed.has(expected), `Expected ${expected} to fail, got [${[...sFailed].join(', ')}]`);
  }

  // Non-physical narrative asset: 0 verts PASS vs fabricated geometry FAIL
  const narrativePass = evaluateCategoryAsset(
    {
      entry: {
        entryId: 'nar_chronicle_entry_01',
        category: 'narrative',
        previewAdapter: 'ChronicleTextAdapter',
        executableState: { chapterId: 'ch01', unlocked: true },
      },
      stats: { lod0Vertices: 0, drawCalls: 0 },
    },
    FROZEN_REGISTRY,
    { strict: true }
  );
  assert.equal(narrativePass.ok, true);

  const narrativeFakeMesh = evaluateCategoryAsset(
    {
      entry: { entryId: 'nar_fake_mesh', category: 'narrative' },
      stats: { lod0Vertices: 1200, drawCalls: 1 },
    },
    FROZEN_REGISTRY
  );
  assert.ok(narrativeFakeMesh.diagnostics.some((d) => d.rule === 'SURFACE.NON_PHYSICAL.ZERO_FABRICATED_GEOMETRY' && d.status === 'failed'));
});

// ---------------------------------------------------------------------------
// 12. Static Source Iron Laws & Strict Hygiene Across All 11 WP-AC06 Files
// ---------------------------------------------------------------------------

test('static source checker rejects three imports, top-level eager build, smooth primitives, and all 11 WP-AC06 files pass hygiene', () => {
  const badSrc = `
    import * as THREE from 'three';
    const mesh = new THREE.SphereGeometry(1, 8, 8);
    const g = new VoxelCraftGrid(8, 8, 8);
  `;
  const scan = checkSourceStaticRules(badSrc);
  assert.equal(scan.ok, false);
  const codes = new Set(scan.violations.map((v) => v.code));
  assert.ok(codes.has('PACK_THREE_IMPORT'));
  assert.ok(codes.has('TOP_LEVEL_EAGER_BUILD'));
  assert.ok(codes.has('FORBIDDEN_SMOOTH_PRIMITIVE'));

  // Verify every one of the 11 WP-AC06 write-locked files has zero middle-dot, zero emoji, and zero three import
  const wpAc06Files = [
    ...WP_AC06_RULE_FILES.map((f) => `data/asset_standards/${f}`),
    'src/core/VoxelV3Standards.js',
    'scripts/engineering/lib/category-standard-checks.mjs',
    'tests/category-standard-checks.test.js',
  ];
  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const rel of wpAc06Files) {
    const abs = path.join(DEFAULT_REPO_ROOT, rel);
    assert.equal(fs.existsSync(abs), true, `Missing WP-AC06 file: ${rel}`);
    const text = fs.readFileSync(abs, 'utf8');
    assert.equal(text.includes(' \u00b7 '), false, `Spaced middle-dot found in ${rel}`);
    assert.equal(text.includes('\u00b7'), false, `Middle-dot found in ${rel}`);
    assert.equal(emojiRe.test(text), false, `Unicode emoji found in ${rel}`);
  }

  // Confirm src/core/VoxelV3Standards.js has zero three imports and zero node:* imports
  const v3Src = fs.readFileSync(path.join(DEFAULT_REPO_ROOT, 'src/core/VoxelV3Standards.js'), 'utf8');
  assert.equal(/\bfrom\s*['"]three(?:\/[^'"]*)?['"]/.test(v3Src), false);
  assert.equal(/\bfrom\s*['"]node:/.test(v3Src), false);
});

test('retired source waivers cannot turn a forbidden pack import into a pass', () => {
  const sourcePath = 'src/content/packs/buildings_civic/mastercraftPart1.js';
  const registry = {
    ...FROZEN_REGISTRY,
    exemptions: {
      entries: [{
        scopeType: 'file',
        targetIds: [sourcePath],
        exemptRuleIds: ['COMMON.ZERO_PACK_THREE_IMPORT'],
        expiresAt: '2027-01-15',
      }],
    },
  };
  const report = evaluateCategoryAsset({
    entry: { entryId: 'building_with_forbidden_import', category: 'building', sourcePath },
    sourceCode: "import * as THREE from 'three';",
  }, registry);

  const finding = report.diagnostics.find((item) => item.rule === 'COMMON.ZERO_PACK_THREE_IMPORT');
  assert.equal(report.ok, false);
  assert.equal(finding?.status, 'failed');
  assert.equal(finding.sourcePath, sourcePath);
});
