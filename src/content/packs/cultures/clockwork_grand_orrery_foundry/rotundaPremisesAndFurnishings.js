/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/rotundaPremisesAndFurnishings.js
 * Section 1 & 2 of Track C4-09 `pack_c4_culture_clockwork_grand_orrery_foundry`:
 *   1. c4_cw_bld_grand_brass_orrery_rotunda       (ArchitecturalBuildingBase, bounds.min.y = -2.6)
 *   2. c4_cw_prem_chronometer_lens_tinker_shop   (LeasablePremisesArchetypeBase, bounds.min.y = -2.2, 68 GP/wk)
 *   3. c4_cw_furn_pedal_gear_precision_lathe     (PlaceableInteriorFurnishingBase, workbench_anvil, 2x1)
 *   4. c4_cw_furn_punchcard_catalog_filing_chest  (PlaceableInteriorFurnishingBase, storage_chest, 2x1)
 */

import {
  ArchitecturalBuildingBase,
  LeasablePremisesArchetypeBase,
  PlaceableInteriorFurnishingBase,
  PROSPERITY_STATES,
  normalizeProsperityState,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ORRERY_PALETTE as PAL,
  OrreryVoxelGrid,
  MAT_BUCKET_MATTE,
  MAT_BUCKET_METAL,
  MAT_BUCKET_EMISSIVE,
  buildGreedyOrreryAssetHandle,
  makeAabbCollider,
  makeIconRecipe,
  makeInteractionSocket,
  makeSurfaceSpan,
  masonryCourseColor,
} from './voxelMesher.js';

/* ============================================================================
 * 1A. Grand Stepped-Octagonal Copper-Dome Orrery Rotunda (`bounds.min.y = -2.6`)
 * ========================================================================== */
function buildGrandBrassOrreryRotunda(ctx = {}) {
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  // 44x50x46 @ 0.26m -> X: [-5.72, 5.72], Y: [-2.60, 10.40], Z: [-5.98, 5.98]
  // vy = 0 is y = -2.60m; ground y = 0.0m is vy = 10.
  const grid = new OrreryVoxelGrid(44, 50, 46, 0.26);
  const cx = 21.5;
  const cz = 20.5;

  const stoneFn = (vx, vy, vz) =>
    masonryCourseColor(vx, vy, vz, PAL.plinthStoneA, PAL.plinthStoneB);
  const wallFn = (vx, vy, vz) =>
    masonryCourseColor(vx, vy, vz, PAL.ashlarPrimary, PAL.brickPrimary);

  // 1. Deep Stepped Octagonal Granite Plinth + Front Portico Foundation (vy = 0..11)
  grid.octagonalPrismY(cx, cz, 0, 9, 17, stoneFn, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(cx, cz, 10, 11, 16, PAL.plinthQuoin, MAT_BUCKET_MATTE);
  grid.box(15, 0, 32, 28, 11, 40, stoneFn, MAT_BUCKET_MATTE);
  grid.box(17, 10, 40, 26, 11, 42, PAL.plinthQuoin, MAT_BUCKET_MATTE);

  // 2. Octagonal Brick-and-Ashlar Rotunda Drum (vy = 12..27) & Hollow Planetarium Chamber
  grid.octagonalPrismY(cx, cz, 12, 27, 15, wallFn, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(cx, cz, 13, 27, 12, 0, 0);
  // Checkered marble-and-brass meridian floor at vy = 12
  grid.octagonalPrismY(cx, cz, 12, 12, 12, (vx, _vy, vz) =>
    ((((vx >> 1) + (vz >> 1)) & 1) === 0 ? PAL.ashlarPrimary : PAL.plinthStoneA),
    MAT_BUCKET_MATTE
  );

  // 8 Exterior Red-Copper Buttress Ribs & Upper Cornice Gear Ring
  for (const [rx, rz] of [
    [6, 17], [6, 24], [37, 17], [37, 24],
    [17, 5], [26, 5], [15, 35], [28, 35],
  ]) {
    grid.box(rx, 12, rz, rx, 28, rz, PAL.redCopper, MAT_BUCKET_METAL);
  }
  grid.octagonalPrismY(cx, cz, 27, 28, 16, PAL.redCopper, MAT_BUCKET_METAL);
  grid.octagonalPrismY(cx, cz, 27, 28, 13, 0, 0);

  // Projecting Front Entrance Portico (+Z, vx = 15..28, vz = 33..39, clear door 7 vox = 1.82m >= 1.45m!)
  grid.box(15, 12, 33, 28, 25, 39, wallFn, MAT_BUCKET_MATTE);
  grid.box(18, 13, 29, 24, 22, 40, 0, 0);
  // Stepped gable pediment & brass cogwheel relief over portico
  for (let s = 0; s <= 4; s += 1) {
    grid.box(15 + s, 26 + s, 33, 28 - s, 26 + s, 40, PAL.redCopper, MAT_BUCKET_METAL);
  }
  grid.steppedOctagonalCogwheel({
    cu: 21.5,
    cv: 25.5,
    w0: 40,
    w1: 40,
    radiusVox: 2,
    plane: 'xy',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });

  // Tall Mullioned Clerestory Windows on East, West & North Octagon Faces
  const winMat = state === PROSPERITY_STATES.RUINED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
  const winCol = state === PROSPERITY_STATES.RUINED ? PAL.darkIron : PAL.warmGlow;
  grid.box(6, 16, 19, 7, 23, 22, winCol, winMat);
  grid.box(36, 16, 19, 37, 23, 22, winCol, winMat);
  grid.box(20, 16, 5, 23, 23, 6, winCol, winMat);

  // 3. Interior Grand Mechanical Brass Planetary Orrery Mechanism (vy = 13..26)
  grid.octagonalPrismY(cx, cz, 13, 15, 3, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(21, 16, 20, 22, 23, 21, PAL.agedBrass, MAT_BUCKET_METAL);
  // Horizontal planetary gear arm & orbiting planet nodes
  grid.box(14, 19, 20, 29, 19, 21, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(21, 19, 13, 22, 19, 28, PAL.agedBrass, MAT_BUCKET_METAL);
  if (state !== PROSPERITY_STATES.RUINED) {
    grid.box(20, 22, 19, 23, 24, 22, PAL.aetherGold, MAT_BUCKET_EMISSIVE);
    grid.box(14, 20, 20, 15, 21, 21, PAL.lensCrystal, MAT_BUCKET_EMISSIVE);
    grid.box(28, 20, 20, 29, 21, 21, PAL.warmGlow, MAT_BUCKET_EMISSIVE);
  }

  // 4. Stepped Octagonal Ribbed Red-Copper Dome (`stepped_octagonal_copper_dome`, vy = 29..43)
  const domeRadii = [15, 15, 14, 14, 13, 12, 11, 10, 9, 8, 6, 5, 3, 2];
  for (let i = 0; i < domeRadii.length; i += 1) {
    const vy = 29 + i;
    const r = domeRadii[i];
    const col = (i % 3 === 0) ? PAL.redCopper : PAL.verdigrisPatina;
    grid.octagonalPrismY(cx, cz, vy, vy, r, col, MAT_BUCKET_METAL);
    if (r >= 5) {
      grid.octagonalPrismY(cx, cz, vy, vy, r - 2, 0, 0);
    }
  }
  // Carve astronomical telescope observation shutter slit on upper +Z dome quadrant (leaving continuous ring below & apex above)
  grid.box(20, 31, 23, 23, 38, 36, 0, 0);
  if (state !== PROSPERITY_STATES.RUINED) {
    // Refracting brass telescope barrel peeking through dome shutter
    for (let t = 0; t < 5; t += 1) {
      grid.box(21, 28 + t, 23 + t * 2, 22, 29 + t, 24 + t * 2, PAL.agedBrass, MAT_BUCKET_METAL);
    }
  }

  // Stepped Brass Armillary Finial Spire atop Dome Apex (vy = 43..49)
  grid.box(21, 42, 20, 22, 49, 21, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(19, 45, 20, 24, 46, 21, PAL.redCopper, MAT_BUCKET_METAL);

  if (state === PROSPERITY_STATES.RUINED) {
    grid.box(26, 30, 6, 40, 48, 20, 0);
  }

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_bld_grand_brass_orrery_rotunda', grid, ctx, {
    yOffset: -2.6,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 1B. Chronometer & Crystal-Lens Tinker Leasable Shop (`bounds.min.y = -2.2`, 68 GP/wk)
 * ========================================================================== */
function buildChronometerLensTinkerShop(ctx = {}) {
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  // 38x42x36 @ 0.22m -> X: [-4.18, 4.18], Y: [-2.20, 7.04], Z: [-3.96, 3.96]
  // vy = 0 is y = -2.20m; ground y = 0.0m is vy = 10.
  const grid = new OrreryVoxelGrid(38, 42, 36, 0.22);

  const stoneFn = (vx, vy, vz) =>
    masonryCourseColor(vx, vy, vz, PAL.plinthStoneA, PAL.plinthStoneB);
  const wallFn = (vx, vy, vz) =>
    masonryCourseColor(vx, vy, vz, PAL.ashlarPrimary, PAL.ashlarSecondary);

  // 1. Submerged Anti-Floating Masonry Plinth Skirt (vy = 0..11) for Main Shop + Lens Sunroom Wing
  grid.box(4, 0, 7, 26, 11, 27, stoneFn, MAT_BUCKET_MATTE);
  grid.box(25, 0, 10, 34, 11, 25, stoneFn, MAT_BUCKET_MATTE);
  // Front threshold stone steps (+Z, vx = 11..18)
  grid.box(11, 10, 28, 18, 11, 29, PAL.plinthQuoin, MAT_BUCKET_MATTE);

  // 2. Main Horology Tinker Shop Walls (vx = 5..25, vz = 8..26, vy = 12..25)
  grid.box(5, 12, 8, 25, 25, 26, wallFn, MAT_BUCKET_MATTE);
  grid.box(7, 13, 10, 23, 25, 24, 0, 0);
  // Carve front doorway (+Z, vx = 12..18 -> 7 voxels = 1.54m clear width >= 1.35m!)
  grid.box(12, 12, 24, 18, 21, 27, 0, 0);
  grid.box(11, 22, 26, 19, 22, 27, PAL.timberWalnut, MAT_BUCKET_MATTE);

  // Front Display Window & Diegetic Wooden Lease / Shop-Name Signboard Post beside Door
  const glowMat = state === PROSPERITY_STATES.RUINED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
  grid.box(7, 15, 26, 10, 20, 26, state === PROSPERITY_STATES.RUINED ? PAL.darkIron : PAL.warmGlow, glowMat);
  // Physical wooden lease signboard post anchored on front plinth (vx = 6..8, vz = 28)
  grid.box(6, 10, 28, 6, 19, 28, PAL.timberWalnut, MAT_BUCKET_MATTE);
  grid.box(6, 16, 28, 9, 18, 28, PAL.timberOak, MAT_BUCKET_MATTE);

  // Hanging 3D Brass Pocket-Watch & Crystal-Lens Trade Emblem Bracket above Doorway
  grid.box(19, 23, 26, 19, 23, 30, PAL.redCopper, MAT_BUCKET_METAL);
  grid.steppedOctagonalCogwheel({
    cu: 19,
    cv: 20,
    w0: 29,
    w1: 29,
    radiusVox: 2,
    plane: 'yz',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });
  if (state !== PROSPERITY_STATES.RUINED) {
    grid.set(19, 20, 29, PAL.lensCrystal, MAT_BUCKET_EMISSIVE);
  }

  // 3. Adjoining Sloped Copper-and-Crystal Optical Lens-Grinding Sunroom Wing (vx = 25..33, vz = 11..24)
  grid.box(25, 12, 11, 33, 18, 24, PAL.brickPrimary, MAT_BUCKET_MATTE);
  for (let step = 0; step <= 6; step += 1) {
    const vy = 19 + step;
    const glassCol = state === PROSPERITY_STATES.RUINED ? PAL.slateRoofB : PAL.lensCrystal;
    grid.box(25, vy, 11, Math.max(25, 33 - step), vy, 24, glassCol, glowMat);
    grid.box(Math.max(25, 33 - step), vy, 11, Math.max(25, 33 - step), vy, 11, PAL.redCopper, MAT_BUCKET_METAL);
    grid.box(Math.max(25, 33 - step), vy, 24, Math.max(25, 33 - step), vy, 24, PAL.redCopper, MAT_BUCKET_METAL);
  }

  // 4. Stepped Copper-Trimmed Gable Roof over Main Horology Workshop (vy = 26..36)
  for (let step = 0; step <= 8; step += 1) {
    const vy = 26 + step;
    const col = (step & 1) === 0 ? PAL.slateRoofA : PAL.slateRoofB;
    grid.box(4, vy, 7 + step, 26, vy, 27 - step, col, MAT_BUCKET_MATTE);
    if ((step & 1) === 0) {
      grid.box(4, vy + 1, 7 + step, 5, vy + 1, 7 + step, PAL.redCopper, MAT_BUCKET_METAL);
      grid.box(25, vy + 1, 7 + step, 26, vy + 1, 7 + step, PAL.redCopper, MAT_BUCKET_METAL);
    }
  }
  grid.box(4, 35, 17, 26, 36, 17, PAL.agedBrass, MAT_BUCKET_METAL);

  // Brick workshop chimney stack
  grid.box(7, 26, 10, 9, 40, 12, PAL.brickSecondary, MAT_BUCKET_MATTE);
  grid.box(6, 40, 9, 10, 41, 13, PAL.redCopper, MAT_BUCKET_METAL);

  if (state === PROSPERITY_STATES.RUINED) {
    grid.box(16, 28, 16, 27, 41, 28, 0);
  }

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_prem_chronometer_lens_tinker_shop', grid, ctx, {
    yOffset: -2.2,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 2A. Foot-Pedal Octagonal-Flywheel Precision Lathe (`workbench_anvil`, 2x1, `bounds.min.y = 0`)
 * ========================================================================== */
function buildPedalGearPrecisionLathe(ctx = {}) {
  // 20x16x10 @ 0.08m -> X: [-0.80, 0.80], Y: [0.0, 1.28], Z: [-0.40, 0.40]
  const grid = new OrreryVoxelGrid(20, 16, 10, 0.08);

  // Cast-iron A-frame end stanchions grounded at vy = 0
  for (const lx of [2, 17]) {
    grid.box(lx, 0, 2, lx, 9, 7, PAL.darkIron, MAT_BUCKET_METAL);
    grid.box(lx, 0, 1, lx, 1, 8, PAL.darkIron, MAT_BUCKET_METAL);
  }
  // Foot treadle pedal bar near floor (vy = 1..2) & axle bar (vy = 4)
  grid.box(3, 1, 6, 16, 1, 7, PAL.timberOak, MAT_BUCKET_MATTE);
  grid.box(3, 4, 4, 16, 4, 4, PAL.darkIron, MAT_BUCKET_METAL);

  // Stepped Octagonal Brass Flywheel (`stepped_octagonal_cogwheel`) on lower drive axle + leather belt
  grid.steppedOctagonalCogwheel({
    cu: 5,
    cv: 4,
    w0: 4,
    w1: 5,
    radiusVox: 2,
    plane: 'xy',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });
  grid.box(4, 5, 4, 6, 12, 5, PAL.saddleLeather, MAT_BUCKET_MATTE);

  // Thick Walnut Workbench Top & Cast-Iron Precision Bed Ways (vy = 9..11)
  grid.box(1, 9, 2, 18, 10, 7, PAL.timberWalnut, MAT_BUCKET_MATTE);
  grid.box(3, 11, 4, 16, 11, 5, PAL.steelGrey, MAT_BUCKET_METAL);

  // Left Red-Copper Geared Headstock, Brass Workpiece & Right Sliding Tailstock Handwheel
  grid.box(3, 11, 3, 6, 15, 6, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(7, 13, 4, 12, 13, 5, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(9, 11, 6, 11, 12, 7, PAL.darkIron, MAT_BUCKET_METAL);
  grid.box(13, 11, 3, 15, 14, 6, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(16, 12, 4, 17, 14, 5, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_furn_pedal_gear_precision_lathe', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 2B. Perforated-Copper Punchcard Catalog Filing Chest (`storage_chest`, 2x1, `bounds.min.y = 0`)
 * ========================================================================== */
function buildPunchcardCatalogFilingChest(ctx = {}) {
  // 20x18x10 @ 0.08m -> X: [-0.80, 0.80], Y: [0.0, 1.44], Z: [-0.40, 0.40]
  const grid = new OrreryVoxelGrid(20, 18, 10, 0.08);

  // Grounded walnut & red-copper corner-riveted archive chest body (vy = 0..13)
  grid.box(1, 0, 1, 18, 13, 7, PAL.timberWalnut, MAT_BUCKET_MATTE);
  grid.box(1, 0, 1, 2, 13, 7, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(17, 0, 1, 18, 13, 7, PAL.redCopper, MAT_BUCKET_METAL);

  // 3x3 Grid of Indexed Card-Catalog Drawer Faces & Brass Label Pulls on Front (+Z = 8)
  for (const dx of [3, 8, 13]) {
    for (const dy of [2, 6, 10]) {
      grid.box(dx, dy, 8, dx + 3, dy + 2, 8, PAL.timberOak, MAT_BUCKET_MATTE);
      grid.box(dx + 1, dy + 1, 8, dx + 2, dy + 1, 8, PAL.agedBrass, MAT_BUCKET_METAL);
    }
  }

  // Top Mechanical Pin-Reader Rack & Upright Perforated Brass Punchcards (vy = 14..17)
  grid.box(2, 14, 2, 17, 14, 6, PAL.redCopper, MAT_BUCKET_METAL);
  for (const px of [4, 8, 12, 15]) {
    grid.box(px, 15, 3, px + 1, 17, 5, PAL.agedBrass, MAT_BUCKET_METAL);
  }
  // Sorting rod handle on right side
  grid.box(18, 15, 4, 19, 15, 4, PAL.darkIron, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_furn_punchcard_catalog_filing_chest', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * Exported Descriptors (Items 1–4)
 * ========================================================================== */

const ROTUNDA_ID = 'c4_cw_bld_grand_brass_orrery_rotunda';
const TINKER_SHOP_ID = 'c4_cw_prem_chronometer_lens_tinker_shop';
const LATHE_ID = 'c4_cw_furn_pedal_gear_precision_lathe';
const FILING_CHEST_ID = 'c4_cw_furn_punchcard_catalog_filing_chest';

export const ROTUNDA_AND_PREMISES_ENTRIES = Object.freeze([
  (() => {
    const colliders = [
      makeAabbCollider(`${ROTUNDA_ID}_col_plinth`, ROTUNDA_ID, { x: -4.8, y: -2.6, z: -5.0 }, { x: 4.8, y: 0.52, z: 5.2 }, 0, false),
      makeAabbCollider(`${ROTUNDA_ID}_col_west_arc`, ROTUNDA_ID, { x: -4.4, y: 0.52, z: -4.2 }, { x: -1.2, y: 8.5, z: 4.2 }, 0, false),
      makeAabbCollider(`${ROTUNDA_ID}_col_east_arc`, ROTUNDA_ID, { x: 1.2, y: 0.52, z: -4.2 }, { x: 4.4, y: 8.5, z: 4.2 }, 0, false),
    ];
    const floors = [
      makeSurfaceSpan(1, 401, 0, 0.26, 0.52, 17),
      makeSurfaceSpan(2, 401, 1, 4.16, 4.42, 17),
    ];
    const portals = [
      {
        id: `${ROTUNDA_ID}_portal_portico`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: 0, y: 1.8, z: 4.6 },
        normal: { x: 0, y: 0, z: 1 },
        width: 1.82,
        height: 2.6,
        thresholdY: 0.52,
        doorState: 'open',
      },
    ];

    return Object.freeze({
      id: ROTUNDA_ID,
      name: '考工阶梯八角铜穹大天象仪博物院',
      nameEn: 'Clockwork Stepped-Octagonal Copper-Dome Grand Orrery Rotunda',
      lore: '发条遗迹考工学会天体机械学部核心殿堂，深扎二点六米八角花岗岩基座，红砖灰石鼓座之上覆阶梯八角氧化铜绿肋拱穹顶并开观星天窗，大厅中央运转着巨型黄铜多臂行星天象仪。',
      category: 'building',
      domain: 'cultures',
      baseClass: 'ArchitecturalBuildingBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'building', 'orrery_rotunda', 'stepped_octagonal_copper_dome'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      allowSubmergedBelowZero: true,
      bounds: {
        min: { x: -5.72, y: -2.6, z: -5.98 },
        max: { x: 5.72, y: 10.4, z: 5.98 },
      },
      colliders,
      interactionSockets: [
        makeInteractionSocket({
          id: `${ROTUNDA_ID}_sock_orrery_console`,
          entityId: ROTUNDA_ID,
          floorId: 0,
          actionId: 'align_grand_planetary_orrery',
          approachPos: { x: 0, y: 0.52, z: 5.2 },
          contactPos: { x: 0, y: 0.52, z: 4.4 },
          exitPos: { x: 0, y: 0.52, z: 5.4 },
        }),
      ],
      budget: {
        category: 'building',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 320,
        declaredPrimitives: 250,
        maxVertices: 24000,
        declaredVertices: 16500,
        maxDrawCalls: 6,
        declaredDrawCalls: 3,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal', 'mat_c4_cw_emissive'],
        instanced: false,
        voxelSizeMeters: 0.26,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(ROTUNDA_ID, 'mat_c4_cw_matte', 'mat_c4_cw_metal', {
        bakeResolutionPx: 512,
        outputSizePx: 128,
      }),
      buildingMeta: {
        buildingRole: 'clockwork_grand_orrery_rotunda',
        polityId: 'neutral_clockwork_relic_expedition',
        stories: 2,
        prosperityStatesSupported: ['ruined', 'weathered', 'flourishing', 'prosperous'],
        doorClearWidthM: 1.82,
        doorClearHeightM: 2.6,
        floors,
        colliders,
        portals,
        rooms: [
          {
            roomId: 1,
            floorId: 0,
            bounds: {
              center: { x: 0, y: 3.0, z: -0.4 },
              halfExtents: { x: 3.4, y: 2.6, z: 3.4 },
              orientation: { x: 0, y: 0, z: 0, w: 1 },
            },
            roofIds: [1],
            wallIds: [1, 2],
            adjacentPortals: [`${ROTUNDA_ID}_portal_portico`],
          },
        ],
        zeroFloatingVoxelsVerified: true,
      },
      createInstance: () =>
        new ArchitecturalBuildingBase({
          id: ROTUNDA_ID,
          name: '考工阶梯八角铜穹大天象仪博物院',
          nameEn: 'Clockwork Stepped-Octagonal Copper-Dome Grand Orrery Rotunda',
          lore: '覆阶梯八角铜穹顶并内置巨型黄铜多臂行星天象仪的考工博物院。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'orrery_rotunda'],
          icon: `icon_${ROTUNDA_ID}`,
          buildingRole: 'clockwork_grand_orrery_rotunda',
          voxelSize: 0.26,
          stories: 2,
          windowStyle: 'arched_brass',
        }),
      buildVisual: (ctx = {}) => buildGrandBrassOrreryRotunda(ctx),
    });
  })(),

  (() => {
    const colliders = [
      makeAabbCollider(`${TINKER_SHOP_ID}_col_plinth`, TINKER_SHOP_ID, { x: -3.8, y: -2.2, z: -3.4 }, { x: 3.8, y: 0.44, z: 3.2 }, 0, false),
      makeAabbCollider(`${TINKER_SHOP_ID}_col_sunroom`, TINKER_SHOP_ID, { x: 1.2, y: 0.44, z: -1.8 }, { x: 3.6, y: 4.2, z: 1.8 }, 0, false),
    ];
    const floors = [
      makeSurfaceSpan(1, 402, 0, 0.22, 0.44, 17),
      makeSurfaceSpan(2, 402, 1, 3.08, 3.3, 17),
    ];
    const portals = [
      {
        id: `${TINKER_SHOP_ID}_portal_front_door`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: -0.66, y: 1.65, z: 2.0 },
        normal: { x: 0, y: 0, z: 1 },
        width: 1.54,
        height: 2.4,
        thresholdY: 0.44,
        doorState: 'open',
      },
    ];

    return Object.freeze({
      id: TINKER_SHOP_ID,
      name: '精密钟表与水晶透镜修理可租工坊',
      nameEn: 'Leasable Chronometer and Crystal-Lens Tinker Workshop',
      lore: '位于考工街区黄金地段的可承租双层精工铺面，侧附采光斜顶磨镜花房，门外悬立体黄铜怀表透镜幌子与招租字号木牌，标准周租六十八金币，严守睦邻声望折让而绝不暴露任何好感数值。',
      category: 'building',
      domain: 'cultures',
      baseClass: 'LeasablePremisesArchetypeBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'building', 'leasable_premises', 'horology_lens_shop'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      allowSubmergedBelowZero: true,
      bounds: {
        min: { x: -4.18, y: -2.2, z: -3.96 },
        max: { x: 4.18, y: 7.04, z: 3.96 },
      },
      colliders,
      interactionSockets: [
        makeInteractionSocket({
          id: `${TINKER_SHOP_ID}_sock_lease_signboard`,
          entityId: TINKER_SHOP_ID,
          floorId: 0,
          actionId: 'inspect_premises_lease_signboard',
          approachPos: { x: -2.4, y: 0.44, z: 3.1 },
          contactPos: { x: -2.4, y: 0.44, z: 2.4 },
          exitPos: { x: -2.4, y: 0.44, z: 3.3 },
        }),
      ],
      budget: {
        category: 'building',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 320,
        declaredPrimitives: 225,
        maxVertices: 24000,
        declaredVertices: 14500,
        maxDrawCalls: 6,
        declaredDrawCalls: 3,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal', 'mat_c4_cw_emissive'],
        instanced: false,
        voxelSizeMeters: 0.22,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(TINKER_SHOP_ID, 'mat_c4_cw_matte', 'mat_c4_cw_metal', {
        bakeResolutionPx: 512,
        outputSizePx: 128,
      }),
      buildingMeta: {
        buildingRole: 'leasable_chronometer_lens_shop',
        polityId: 'neutral_clockwork_relic_expedition',
        stories: 2,
        prosperityStatesSupported: ['ruined', 'weathered', 'flourishing', 'prosperous'],
        doorClearWidthM: 1.54,
        doorClearHeightM: 2.4,
        floors,
        colliders,
        portals,
        rooms: [
          {
            roomId: 1,
            floorId: 0,
            bounds: {
              center: { x: 0, y: 1.9, z: 0 },
              halfExtents: { x: 3.5, y: 1.7, z: 2.8 },
              orientation: { x: 0, y: 0, z: 0, w: 1 },
            },
            roofIds: [1],
            wallIds: [1, 2],
            adjacentPortals: [`${TINKER_SHOP_ID}_portal_front_door`],
          },
        ],
        zeroFloatingVoxelsVerified: true,
      },
      createInstance: () =>
        new LeasablePremisesArchetypeBase({
          id: TINKER_SHOP_ID,
          name: '精密钟表与水晶透镜修理可租工坊',
          nameEn: 'Leasable Chronometer and Crystal-Lens Tinker Workshop',
          lore: '带采光磨镜玻璃侧厢与门前怀表幌子的可承租精密工坊。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'leasable_premises'],
          icon: `icon_${TINKER_SHOP_ID}`,
          premisesCategory: 'smithy_workshop',
          strictRentBounds: true,
          weeklyRentGp: 68,
          securityDepositGp: 136,
          minLeaseWeeks: 1,
          landlordNpcId: 'npc_clockwork_bursar_hendrik',
          interiorGridSpec: {
            gridW: 10,
            gridD: 8,
            ceilingH: 3.4,
            cellSizeM: 0.75,
          },
          signboardAnchorSpec: {
            vacantPlaqueTextZh: '考工吉铺招租 - 周租六十八金（押金与睦邻减免面议）',
            defaultShopPlaqueZh: '恒准钟表与光学透镜坊',
          },
          workstationAndTrafficSpec: {
            maxWorkstationSlots: 4,
            maxStaffHeadcount: 3,
            baseDailyCustomerFootfall: 18,
            maxConcurrentPatrons: 8,
            avgSpendPerCustomerGp: 2.4,
          },
        }),
      buildVisual: (ctx = {}) => buildChronometerLensTinkerShop(ctx),
    });
  })(),
]);

export const PRECISION_FURNISHING_ENTRIES = Object.freeze([
  (() => {
    const col = makeAabbCollider(
      `${LATHE_ID}_col_0`,
      LATHE_ID,
      { x: -0.76, y: 0, z: -0.36 },
      { x: 0.76, y: 1.25, z: 0.36 },
      0,
      false
    );
    const sock = makeInteractionSocket({
      id: `${LATHE_ID}_sock_turn_gear`,
      entityId: LATHE_ID,
      floorId: 0,
      actionId: 'machine_clockwork_pinion_lathe',
      approachPos: { x: 0, y: 0, z: 0.78 },
      contactPos: { x: 0, y: 0, z: 0.48 },
      exitPos: { x: 0, y: 0, z: 0.88 },
    });
    const iconRecipe = makeIconRecipe(LATHE_ID, 'mat_c4_cw_metal', 'mat_c4_cw_matte');

    return Object.freeze({
      id: LATHE_ID,
      name: '脚踏八角飞轮红铜精工车床台',
      nameEn: 'Foot-Pedal Octagonal-Flywheel Precision Copper Lathe',
      lore: '无需外接蒸汽管线即可独立切削微型擒纵轮轴的二格宽精工车床，脚踏木板驱动桌下八角阶梯黄铜飞轮，经皮带带动桌面红铜主轴箱高速旋转。',
      category: 'furnishing',
      domain: 'cultures',
      baseClass: 'PlaceableInteriorFurnishingBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'furnishing', 'workbench_anvil', 'stepped_octagonal_cogwheel', 'lathe'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.8, y: 0, z: -0.4 },
        max: { x: 0.8, y: 1.28, z: 0.4 },
      },
      colliders: [col],
      interactionSockets: [sock],
      budget: {
        category: 'furnishing',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 96,
        declaredPrimitives: 64,
        maxVertices: 4800,
        declaredVertices: 2500,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.08,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe,
      furnishingMeta: {
        functionalSlotType: 'workbench_anvil',
        footprintW: 2,
        footprintD: 1,
        heightM: 1.28,
        requiresFrontAccessClearance: true,
        colliders: [col],
        interactionSockets: [sock],
        contributionSpec: {
          comfortScoreDelta: 3,
          displaySlotCapacity: 1,
          storageSlotCapacity: 2,
          customerSeatCapacity: 0,
          lightRadiusM: 0,
        },
        iconRecipe,
      },
      createInstance: () =>
        new PlaceableInteriorFurnishingBase({
          id: LATHE_ID,
          name: '脚踏八角飞轮红铜精工车床台',
          nameEn: 'Foot-Pedal Octagonal-Flywheel Precision Copper Lathe',
          lore: '脚踏驱动桌下八角阶梯黄铜飞轮的精密红铜车床台。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'workbench_anvil'],
          icon: `icon_${LATHE_ID}`,
          functionalSlotType: 'workbench_anvil',
          footprintW: 2,
          footprintD: 1,
          heightM: 1.28,
          voxelSize: 0.08,
          purchaseCostGp: 94,
          contributionSpec: {
            comfortScoreDelta: 3,
            displaySlotCapacity: 1,
            storageSlotCapacity: 2,
            customerSeatCapacity: 0,
            lightRadiusM: 0,
          },
        }),
      buildVisual: (ctx = {}) => buildPedalGearPrecisionLathe(ctx),
    });
  })(),

  (() => {
    const col = makeAabbCollider(
      `${FILING_CHEST_ID}_col_0`,
      FILING_CHEST_ID,
      { x: -0.78, y: 0, z: -0.38 },
      { x: 0.78, y: 1.44, z: 0.38 },
      0,
      false
    );
    const sock = makeInteractionSocket({
      id: `${FILING_CHEST_ID}_sock_query_cards`,
      entityId: FILING_CHEST_ID,
      floorId: 0,
      actionId: 'open_punchcard_archive_chest',
      approachPos: { x: 0, y: 0, z: 0.78 },
      contactPos: { x: 0, y: 0, z: 0.48 },
      exitPos: { x: 0, y: 0, z: 0.88 },
    });
    const iconRecipe = makeIconRecipe(FILING_CHEST_ID, 'mat_c4_cw_matte', 'mat_c4_cw_metal');

    return Object.freeze({
      id: FILING_CHEST_ID,
      name: '打孔铜片古遗迹档案索引柜',
      nameEn: 'Perforated-Brass Punchcard Relic Archive Filing Chest',
      lore: '考工学会文献室独创的机械检索储物柜，九宫格胡桃木抽屉存放分类拓片，柜顶设插针分拣架，穿入钢针即可瞬间筛出对应地层年代的打孔黄铜铭牌。',
      category: 'furnishing',
      domain: 'cultures',
      baseClass: 'PlaceableInteriorFurnishingBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'furnishing', 'storage_chest', 'punchcard_archive'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.8, y: 0, z: -0.4 },
        max: { x: 0.8, y: 1.44, z: 0.4 },
      },
      colliders: [col],
      interactionSockets: [sock],
      budget: {
        category: 'furnishing',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 96,
        declaredPrimitives: 60,
        maxVertices: 4800,
        declaredVertices: 2400,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.08,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe,
      furnishingMeta: {
        functionalSlotType: 'storage_chest',
        footprintW: 2,
        footprintD: 1,
        heightM: 1.44,
        requiresFrontAccessClearance: true,
        colliders: [col],
        interactionSockets: [sock],
        contributionSpec: {
          comfortScoreDelta: 3,
          displaySlotCapacity: 2,
          storageSlotCapacity: 18,
          customerSeatCapacity: 0,
          lightRadiusM: 0,
        },
        iconRecipe,
      },
      createInstance: () =>
        new PlaceableInteriorFurnishingBase({
          id: FILING_CHEST_ID,
          name: '打孔铜片古遗迹档案索引柜',
          nameEn: 'Perforated-Brass Punchcard Relic Archive Filing Chest',
          lore: '柜顶带插针分拣架的胡桃木红铜包角打孔铜片档案索引储物柜。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'storage_chest'],
          icon: `icon_${FILING_CHEST_ID}`,
          functionalSlotType: 'storage_chest',
          footprintW: 2,
          footprintD: 1,
          heightM: 1.44,
          voxelSize: 0.08,
          purchaseCostGp: 82,
          contributionSpec: {
            comfortScoreDelta: 3,
            displaySlotCapacity: 2,
            storageSlotCapacity: 18,
            customerSeatCapacity: 0,
            lightRadiusM: 0,
          },
        }),
      buildVisual: (ctx = {}) => buildPunchcardCatalogFilingChest(ctx),
    });
  })(),
]);
