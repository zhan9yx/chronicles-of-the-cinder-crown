/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/architectureAndLiving.js
 * V2 Sculpted Clockwork Relic Engineering Society (`neutral_clockwork_relic_expedition`)
 * cultural buildings (`ArchitecturalMassingAndDecayBase`), interior furnishings
 * (`PlaceableInteriorFurnishingBase`), and expedition culinary dishes
 * (`MonsterCulinaryIngredientAndDishBase`).
 */

import {
  ArchitecturalMassingAndDecayBase,
  PlaceableInteriorFurnishingBase,
  MonsterCulinaryIngredientAndDishBase,
  PROSPERITY_STATES,
  normalizeProsperityState,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { upgradeClockworkEntry } from './mastercraftPart1.js';
import {
  CLOCKWORK_PALETTE as PAL,
  ClockworkVoxelGrid,
  MAT_BUCKET_MATTE,
  MAT_BUCKET_METAL,
  MAT_BUCKET_EMISSIVE,
  buildGreedyClockworkAssetHandle,
  makeAabbCollider,
  makeIconRecipe,
  makeInteractionSocket,
  makeSurfaceSpan,
} from './voxelMesher.js';

/* ============================================================================
 * 1A. Skylight Copper-Truss Drafting Hall (`T_junction`, `bounds.min.y = -2.5`, `voxelSizeMeters = 0.12`)
 * ========================================================================== */
function buildSkylightTrussDraftingHall(ctx = {}) {
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  // 88x86x86 @ 0.12m -> ~10.2m x 10.3m x 10.0m; vy = 0 is y = -2.5m
  const grid = new ClockworkVoxelGrid(88, 86, 86, 0.12, { maxBuckets: 3 });

  // L1: T-Junction Submerged Foundation Plinth Skirt (vy = 0..22 -> -2.5m .. +0.14m) — ZERO random wall noise!
  grid.box(8, 0, 42, 79, 13, 73, PAL.plinthStoneB, MAT_BUCKET_MATTE);
  grid.box(9, 14, 43, 78, 22, 72, PAL.plinthStoneA, MAT_BUCKET_MATTE);
  grid.box(26, 0, 10, 61, 13, 46, PAL.plinthStoneB, MAT_BUCKET_MATTE);
  grid.box(27, 14, 11, 60, 22, 46, PAL.plinthStoneA, MAT_BUCKET_MATTE);
  // Corner dressed quoins & stepped front entry stair apron (vx = 34..53, vz = 73..79)
  for (const [qx, qz] of [[8, 42], [77, 42], [8, 71], [77, 71], [26, 10], [59, 10]]) {
    grid.box(qx, 0, qz, qx + 2, 23, qz + 2, PAL.plinthQuoin, MAT_BUCKET_MATTE);
  }
  grid.box(33, 0, 73, 54, 19, 79, PAL.plinthStoneB, MAT_BUCKET_MATTE);
  grid.box(34, 19, 73, 53, 22, 77, PAL.plinthQuoin, MAT_BUCKET_MATTE);

  // L2 & L3: Clean dressed ashlar & brick-course T-junction walls (vy = 23..52)
  grid.box(10, 23, 44, 77, 50, 71, PAL.ashlarPrimary, MAT_BUCKET_MATTE);
  grid.box(28, 23, 12, 59, 55, 47, PAL.ashlarSecondary, MAT_BUCKET_MATTE);
  // Horizontal brick & red-copper structural belt bands
  grid.box(9, 23, 43, 78, 26, 72, PAL.brickPrimary, MAT_BUCKET_MATTE);
  grid.box(27, 23, 11, 60, 26, 46, PAL.brickPrimary, MAT_BUCKET_MATTE);
  grid.box(9, 38, 43, 78, 39, 72, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(27, 38, 11, 60, 39, 46, PAL.redCopper, MAT_BUCKET_METAL);
  // Riveted red-copper corner & bay pilasters
  for (const [px, pz] of [[10, 44], [76, 44], [10, 70], [76, 70], [28, 12], [58, 12]]) {
    grid.box(px, 23, pz, px + 1, 51, pz + 1, PAL.redCopper, MAT_BUCKET_METAL);
  }
  for (const bx of [24, 62]) {
    grid.box(bx, 23, 70, bx + 1, 50, 72, PAL.brickSecondary, MAT_BUCKET_MATTE);
  }

  // L5, L7, L8, L10: Front arched doorway alcove (vx = 36..51 => 16 voxels = 1.92m unobstructed!), copper canopy, cogwheel crest & lamps
  grid.box(36, 23, 66, 51, 45, 73, 0);
  grid.box(36, 23, 65, 51, 45, 66, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(33, 23, 71, 35, 48, 74, PAL.brickPrimary, MAT_BUCKET_MATTE);
  grid.box(52, 23, 71, 54, 48, 74, PAL.brickPrimary, MAT_BUCKET_MATTE);
  grid.box(32, 46, 71, 55, 48, 76, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(39, 44, 75, 48, 46, 76, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.steppedOctagonalCogwheel({
    cu: 43.5,
    cv: 54,
    w0: 71,
    w1: 72,
    radiusVox: 5,
    plane: 'xy',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
  });

  const winKey = state === PROSPERITY_STATES.RUINED ? 'matte' : 'emissive';
  const winCol = state === PROSPERITY_STATES.RUINED ? PAL.darkIron : PAL.warmGlow;
  for (const lx of [31, 56]) {
    grid.box(lx, 44, 71, lx, 45, 75, PAL.darkIron, MAT_BUCKET_METAL);
    grid.box(lx, 40, 74, lx, 43, 75, winCol, state === PROSPERITY_STATES.RUINED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE);
  }
  // Wall-adjacent copper blueprint tube crate & survey tripod bench on front terrace (clear of doorway!)
  grid.box(14, 23, 72, 21, 27, 75, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(15, 27, 73, 20, 28, 74, PAL.agedBrass, MAT_BUCKET_METAL);

  // L4: 2-voxel-deep recessed mullioned drafting studio windows across all 4 facades
  for (const wx of [18, 30, 57, 69]) {
    grid.sculptRecessedWindow({
      axis: 'z', sign: 1, wallCoord: 71, uCenter: wx, yBottom: 29, width: 3, height: 8,
      frameColor: PAL.darkIron, glassColor: winCol, shutterColor: PAL.redCopper,
      frameMat: 'metal', glassMat: winKey,
    });
  }
  for (const wx of [18, 69]) {
    grid.sculptRecessedWindow({
      axis: 'z', sign: -1, wallCoord: 44, uCenter: wx, yBottom: 29, width: 3, height: 8,
      frameColor: PAL.darkIron, glassColor: winCol, shutterColor: null,
      frameMat: 'metal', glassMat: winKey,
    });
  }
  for (const wz of [20, 33]) {
    grid.sculptRecessedWindow({
      axis: 'x', sign: -1, wallCoord: 28, uCenter: wz, yBottom: 30, width: 3, height: 10,
      frameColor: PAL.darkIron, glassColor: winCol, shutterColor: null,
      frameMat: 'metal', glassMat: winKey,
    });
    grid.sculptRecessedWindow({
      axis: 'x', sign: 1, wallCoord: 59, uCenter: wz, yBottom: 30, width: 3, height: 10,
      frameColor: PAL.darkIron, glassColor: winCol, shutterColor: null,
      frameMat: 'metal', glassMat: winKey,
    });
  }

  // L6: Intersecting full-height pitched slate roofs with copper truss ribs & glowing skylight strips
  grid.sculptSolidPitchedRoof({
    x0: 10,
    x1: 77,
    yBase: 50,
    z0: 44,
    z1: 71,
    overhang: 1,
    pitchSlope: 0.56,
    ridgeAlongZ: false,
    shinglePrimary: PAL.slateRoofA,
    shingleSecondary: PAL.slateRoofA,
    trimColor: PAL.redCopper,
    gableFillColor: PAL.ashlarPrimary,
    roofBucket: MAT_BUCKET_MATTE,
    wallBucket: MAT_BUCKET_MATTE,
    trimBucket: MAT_BUCKET_METAL,
  });
  grid.sculptSolidPitchedRoof({
    x0: 28,
    x1: 59,
    yBase: 55,
    z0: 12,
    z1: 54,
    overhang: 1,
    pitchSlope: 0.56,
    ridgeAlongZ: true,
    shinglePrimary: PAL.slateRoofB,
    shingleSecondary: PAL.slateRoofB,
    trimColor: PAL.redCopper,
    gableFillColor: PAL.ashlarSecondary,
    roofBucket: MAT_BUCKET_MATTE,
    wallBucket: MAT_BUCKET_MATTE,
    trimBucket: MAT_BUCKET_METAL,
  });
  // Luminous skylight strip inset along rear studio ridge + brass lightning-rod escapement finial
  if (state !== PROSPERITY_STATES.RUINED) {
    grid.box(41, 63, 18, 46, 65, 42, PAL.skylightGlass, MAT_BUCKET_EMISSIVE);
  }
  grid.box(43, 64, 15, 44, 74, 16, PAL.agedBrass, MAT_BUCKET_METAL);

  if (state === PROSPERITY_STATES.RUINED) {
    grid.box(62, 46, 54, 80, 72, 76, 0);
  }

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_bld_skylight_truss_drafting_hall', grid, ctx, {
    yOffset: -2.5,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 1B. Pendulum Chronometer Bellhouse & Horology Shop (`turret_gable`, `bounds.min.y = -2.5`, `voxelSizeMeters = 0.12`)
 * ========================================================================== */
function buildPendulumChronometerBellhouse(ctx = {}) {
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  // 82x114x72 @ 0.12m -> ~9.8m x 13.7m x 8.6m; vy = 0 is y = -2.5m
  const grid = new ClockworkVoxelGrid(82, 114, 72, 0.12, { maxBuckets: 3 });

  // L1: Submerged -2.5m Foundation Plinth for Horology Shop + Octagonal Clock Turret (vy = 0..22)
  grid.box(8, 0, 16, 52, 13, 55, PAL.plinthStoneB, MAT_BUCKET_MATTE);
  grid.box(9, 14, 17, 51, 22, 54, PAL.plinthStoneA, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(60, 36, 0, 13, 14, PAL.plinthStoneB, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(60, 36, 14, 23, 13, PAL.plinthStoneA, MAT_BUCKET_MATTE);
  // Front stone entry steps leading to 1.80m shop portal (vx = 22..37 => 16 voxels = 1.92m >= 1.8m)
  grid.box(21, 0, 55, 38, 19, 61, PAL.plinthStoneB, MAT_BUCKET_MATTE);
  grid.box(22, 19, 55, 37, 22, 59, PAL.plinthQuoin, MAT_BUCKET_MATTE);

  // L2 & L3: 2-Story Horology Workshop Wing (vx = 10..50, vz = 18..53, vy = 23..52) — ZERO random wall noise!
  grid.box(10, 23, 18, 50, 52, 53, PAL.ashlarPrimary, MAT_BUCKET_MATTE);
  grid.box(9, 23, 17, 51, 26, 54, PAL.brickPrimary, MAT_BUCKET_MATTE);
  grid.box(9, 38, 17, 51, 39, 54, PAL.redCopper, MAT_BUCKET_METAL);
  for (const [px, pz] of [[10, 18], [49, 18], [10, 52], [49, 52]]) {
    grid.box(px, 23, pz, px + 1, 52, pz + 1, PAL.redCopper, MAT_BUCKET_METAL);
  }

  // L5, L7, L8, L10: Front workshop doorway alcove (vx = 22..37 => 1.92m clear width!), copper awning & horology sign
  grid.box(22, 23, 48, 37, 44, 55, 0);
  grid.box(22, 23, 47, 37, 44, 48, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(20, 44, 53, 39, 46, 58, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(26, 42, 57, 33, 44, 58, PAL.agedBrass, MAT_BUCKET_METAL);
  // Wall-adjacent exterior chronometer calibration pillar beside shop front
  grid.box(13, 23, 55, 17, 30, 58, PAL.plinthQuoin, MAT_BUCKET_MATTE);
  grid.box(14, 30, 56, 16, 33, 57, PAL.agedBrass, MAT_BUCKET_METAL);

  // L4: Recessed mullioned glowing workshop windows
  const winKey = state === PROSPERITY_STATES.RUINED ? 'matte' : 'emissive';
  const winCol = state === PROSPERITY_STATES.RUINED ? PAL.darkIron : PAL.warmGlow;
  for (const wx of [15, 43]) {
    grid.sculptRecessedWindow({
      axis: 'z', sign: 1, wallCoord: 53, uCenter: wx, yBottom: 29, width: 3, height: 7,
      frameColor: PAL.darkIron, glassColor: winCol, shutterColor: PAL.redCopper,
      frameMat: 'metal', glassMat: winKey,
    });
    grid.sculptRecessedWindow({
      axis: 'z', sign: 1, wallCoord: 53, uCenter: wx, yBottom: 42, width: 3, height: 7,
      frameColor: PAL.darkIron, glassColor: winCol, shutterColor: null,
      frameMat: 'metal', glassMat: winKey,
    });
  }
  for (const wx of [18, 38]) {
    grid.sculptRecessedWindow({
      axis: 'z', sign: -1, wallCoord: 18, uCenter: wx, yBottom: 30, width: 3, height: 8,
      frameColor: PAL.darkIron, glassColor: winCol, shutterColor: null,
      frameMat: 'metal', glassMat: winKey,
    });
  }
  for (const wz of [28, 42]) {
    grid.sculptRecessedWindow({
      axis: 'x', sign: -1, wallCoord: 10, uCenter: wz, yBottom: 30, width: 3, height: 8,
      frameColor: PAL.darkIron, glassColor: winCol, shutterColor: null,
      frameMat: 'metal', glassMat: winKey,
    });
  }

  // L6: Workshop pitched slate roof (`sculptSolidPitchedRoof`)
  grid.sculptSolidPitchedRoof({
    x0: 10,
    x1: 50,
    yBase: 52,
    z0: 18,
    z1: 53,
    overhang: 1,
    pitchSlope: 0.56,
    ridgeAlongZ: false,
    shinglePrimary: PAL.slateRoofA,
    shingleSecondary: PAL.slateRoofA,
    trimColor: PAL.redCopper,
    gableFillColor: PAL.ashlarPrimary,
    roofBucket: MAT_BUCKET_MATTE,
    wallBucket: MAT_BUCKET_MATTE,
    trimBucket: MAT_BUCKET_METAL,
  });

  // Asymmetric Stepped Octagonal Chronometer Bell-Turret (`turret_gable`, cx = 60, cz = 36, vy = 24..112)
  grid.octagonalPrismY(60, 36, 24, 88, 11, PAL.ashlarSecondary, MAT_BUCKET_MATTE);
  for (const bandY of [42, 62, 86]) {
    grid.octagonalPrismY(60, 36, bandY, bandY + 2, 12, PAL.brickPrimary, MAT_BUCKET_MATTE);
  }
  // Tall vertical glazed pendulum-inspection slot on front (+Z) face with brass pendulum bob
  const glowBucket = state === PROSPERITY_STATES.RUINED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
  grid.box(59, 32, 47, 61, 60, 48, state === PROSPERITY_STATES.RUINED ? PAL.darkIron : PAL.skylightGlass, glowBucket);
  grid.box(58, 37, 48, 62, 41, 49, PAL.agedBrass, MAT_BUCKET_METAL);

  // Exterior Stepped Octagonal Cogwheel Clock Dial (`stepped_octagonal_cogwheel`) at vy = 74
  grid.steppedOctagonalCogwheel({
    cu: 60,
    cv: 74,
    w0: 48,
    w1: 49,
    radiusVox: 7,
    plane: 'xy',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });
  if (state !== PROSPERITY_STATES.RUINED) {
    grid.box(59, 74, 50, 61, 80, 50, PAL.warmGlow, MAT_BUCKET_EMISSIVE);
    grid.box(60, 73, 50, 64, 75, 50, PAL.warmGlow, MAT_BUCKET_EMISSIVE);
  }

  // Open belfry brass bell lantern & stepped octagonal copper spire (vy = 89..112)
  grid.octagonalPrismY(60, 36, 89, 91, 13, PAL.redCopper, MAT_BUCKET_METAL);
  for (const [bx, bz] of [[52, 28], [68, 28], [52, 44], [68, 44]]) {
    grid.box(bx, 91, bz, bx + 1, 99, bz + 1, PAL.redCopper, MAT_BUCKET_METAL);
  }
  // Central bell yoke & hanging brass chronometer chime bell
  grid.box(52, 98, 35, 69, 99, 37, PAL.darkIron, MAT_BUCKET_METAL);
  grid.box(57, 93, 33, 63, 98, 39, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.octagonalPrismY(60, 36, 100, 102, 11, PAL.slateRoofB, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(60, 36, 103, 105, 8, PAL.redCopper, MAT_BUCKET_METAL);
  grid.octagonalPrismY(60, 36, 106, 108, 4, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(59, 109, 35, 61, 113, 37, PAL.agedBrass, MAT_BUCKET_METAL);

  if (state === PROSPERITY_STATES.RUINED) {
    grid.box(8, 54, 36, 30, 70, 56, 0);
  }

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_bld_pendulum_chronometer_bellhouse', grid, ctx, {
    yOffset: -2.5,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 2A. Pulley Tilt-Adjustable Drafting Workbench (`workbench_anvil`, 3x1, `voxelSizeMeters = 0.038`)
 * ========================================================================== */
function buildPulleyTiltDraftingWorkbench(ctx = {}) {
  // 58x42x24 @ 0.038m -> X: 1.862m (-0.931..0.931), Y: 1.558m, Z: 0.684m (-0.342..0.342)
  const grid = new ClockworkVoxelGrid(58, 42, 24, 0.038, { maxBuckets: 2 });

  // Heavy cast-iron shoe feet, walnut trestle uprights & diagonal iron knee braces
  for (const lx of [5, 50]) {
    grid.box(lx, 0, 3, lx + 2, 2, 20, PAL.darkIron, MAT_BUCKET_METAL);
    grid.box(lx, 2, 5, lx + 2, 21, 18, PAL.timberDark, MAT_BUCKET_MATTE);
  }
  grid.box(7, 6, 9, 50, 8, 14, PAL.timberWarm, MAT_BUCKET_MATTE);
  // Crisp 2-step diagonal iron knee braces under trestle frame
  for (let s = 0; s < 2; s += 1) {
    grid.box(7 + s * 3, 8 + s * 4, 11, 10 + s * 3, 12 + s * 4, 12, PAL.darkIron, MAT_BUCKET_METAL);
    grid.box(47 - s * 3, 8 + s * 4, 11, 50 - s * 3, 12 + s * 4, 12, PAL.darkIron, MAT_BUCKET_METAL);
  }
  // Rolled blueprint tube bundle on lower shelf + twin under-desk drawers with brass pulls
  grid.box(14, 9, 10, 36, 11, 13, PAL.porcelainCream, MAT_BUCKET_MATTE);
  grid.box(10, 16, 6, 27, 20, 18, PAL.timberWarm, MAT_BUCKET_MATTE);
  grid.box(30, 16, 6, 47, 20, 18, PAL.timberWarm, MAT_BUCKET_MATTE);
  grid.box(17, 17, 19, 20, 18, 19, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(37, 17, 19, 40, 18, 19, PAL.agedBrass, MAT_BUCKET_METAL);

  // Horizontal base tabletop frame (vy = 21..22) + 3-step inclined walnut drafting board (vy = 23..28)
  grid.box(4, 21, 4, 52, 22, 19, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(6, 23, 14, 50, 24, 19, PAL.timberWarm, MAT_BUCKET_MATTE);
  grid.box(6, 25, 9, 50, 26, 15, PAL.timberWarm, MAT_BUCKET_MATTE);
  grid.box(6, 27, 4, 50, 28, 10, PAL.timberWarm, MAT_BUCKET_MATTE);
  // Pinned ruin-section blueprint sheet, brass T-square ruler & copper inkpot
  grid.box(12, 27, 10, 42, 27, 14, PAL.porcelainCream, MAT_BUCKET_MATTE);
  grid.box(12, 29, 5, 42, 29, 9, PAL.porcelainCream, MAT_BUCKET_MATTE);
  grid.box(22, 28, 7, 24, 30, 15, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(45, 25, 15, 48, 27, 18, PAL.redCopper, MAT_BUCKET_METAL);

  // Side Stepped Octagonal Cogwheel Tilt-Gear (`stepped_octagonal_cogwheel`) & Overhead Pulley Gantry
  grid.steppedOctagonalCogwheel({
    cu: 21,
    cv: 12,
    w0: 4,
    w1: 4,
    radiusVox: 3,
    plane: 'yz',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });
  grid.box(6, 23, 5, 7, 39, 6, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(49, 23, 5, 50, 39, 6, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(6, 39, 5, 50, 40, 7, PAL.redCopper, MAT_BUCKET_METAL);
  // Hanging articulated brass drafting lamp & cast-iron counterweight cylinder
  grid.box(27, 34, 7, 30, 39, 9, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(46, 29, 4, 48, 38, 5, PAL.darkIron, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_furn_pulley_tilt_drafting_workbench', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 2B. Red-Copper Relic Specimen Glass Vitrine (`display_shelf`, 2x1, `voxelSizeMeters = 0.036`)
 * ========================================================================== */
function buildRelicSpecimenGlassVitrine(ctx = {}) {
  // 44x53x20 @ 0.036m -> X: ~1.44m, Y: ~1.91m, Z: ~0.61m
  const grid = new ClockworkVoxelGrid(44, 53, 20, 0.036, { maxBuckets: 2 });

  // Riveted red-copper bracket feet & walnut lower drawer chest (vy = 0..15)
  for (const [fx, fz] of [[3, 3], [38, 3], [3, 14], [38, 14]]) {
    grid.box(fx, 0, fz, fx + 2, 3, fz + 2, PAL.redCopper, MAT_BUCKET_METAL);
  }
  grid.box(3, 3, 3, 40, 15, 16, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(3, 3, 3, 4, 15, 16, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(39, 3, 3, 40, 15, 16, PAL.redCopper, MAT_BUCKET_METAL);
  // Twin raised drawer fronts with brass pulls
  grid.box(6, 5, 16, 20, 13, 17, PAL.timberWarm, MAT_BUCKET_MATTE);
  grid.box(23, 5, 16, 37, 13, 17, PAL.timberWarm, MAT_BUCKET_MATTE);
  grid.box(12, 8, 17, 14, 10, 18, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(29, 8, 17, 31, 10, 18, PAL.agedBrass, MAT_BUCKET_METAL);

  // Red-Copper Vitrine Corner Mullions, Glazed Back Panel & Two Interior Display Shelves (vy = 16..46)
  for (const [cx, cz] of [[3, 3], [40, 3], [3, 16], [40, 16]]) {
    grid.box(cx, 16, cz, cx, 46, cz, PAL.redCopper, MAT_BUCKET_METAL);
  }
  grid.box(21, 16, 16, 22, 46, 16, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(4, 16, 3, 39, 45, 4, PAL.skylightGlass, MAT_BUCKET_MATTE);
  grid.box(3, 26, 3, 40, 27, 16, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(3, 36, 3, 40, 37, 16, PAL.redCopper, MAT_BUCKET_METAL);

  // Displayed ancient clockwork gear specimens, escapement wheels & amber bearing cores on 3 tiers
  grid.steppedOctagonalCogwheel({
    cu: 13, cv: 20, w0: 9, w1: 10, radiusVox: 3, plane: 'xy',
    rimHex: PAL.agedBrass, toothHex: PAL.redCopper, matBucket: MAT_BUCKET_METAL, hollowSpokes: false,
  });
  grid.box(12, 16, 9, 14, 18, 10, PAL.darkIron, MAT_BUCKET_METAL);
  grid.box(27, 16, 8, 33, 22, 11, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(29, 22, 9, 31, 24, 10, PAL.aetherAmber, MAT_BUCKET_METAL);

  grid.box(10, 28, 8, 16, 33, 11, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(27, 28, 8, 32, 34, 11, PAL.aetherAmber, MAT_BUCKET_METAL);

  grid.box(11, 38, 8, 17, 42, 11, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(26, 38, 8, 33, 43, 11, PAL.agedBrass, MAT_BUCKET_METAL);

  // Molded walnut cornice & stepped brass gear pediment crest (vy = 46..52)
  grid.box(2, 46, 2, 41, 48, 17, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(12, 49, 14, 31, 50, 16, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(17, 50, 14, 26, 52, 16, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_furn_relic_specimen_glass_vitrine', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 5A. Siphon Copper Spiced Coffee & Gear-Biscuit Set (`dish_tableware`, `declaredDrawCalls: 1`, `voxelSizeMeters = 0.016`)
 * ========================================================================== */
function buildSiphonCopperSpicedCoffeeSet(ctx = {}) {
  // 28x24x20 @ 0.016m -> X: 0.384m, Y: 0.368m (> 0.3m!), Z: 0.256m
  const grid = new ClockworkVoxelGrid(28, 24, 20, 0.016, { maxBuckets: 1 });

  // 1. Grounded Brass-Rimmed Walnut Serving Tray (vy = 0..2)
  grid.box(2, 0, 2, 25, 1, 17, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(2, 2, 2, 25, 2, 2, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.box(2, 2, 17, 25, 2, 17, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.box(2, 2, 2, 2, 2, 17, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.box(25, 2, 2, 25, 2, 17, PAL.agedBrass, MAT_BUCKET_MATTE);

  // 2. Red-Copper Vacuum Siphon Brewer Stand, Spirit Lamp, Lower Carafe & Upper Infusion Bulb (vy = 2..22 -> 0.368m)
  grid.octagonalPrismY(9, 10, 2, 4, 4, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.box(8, 4, 9, 10, 6, 11, PAL.warmGlow, MAT_BUCKET_MATTE);
  grid.box(4, 2, 9, 5, 20, 11, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.box(5, 11, 9, 10, 12, 11, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(10, 10, 6, 11, 3, 0x3b2316, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(10, 10, 13, 20, 3, PAL.skylightGlass, MAT_BUCKET_MATTE);
  grid.box(9, 11, 9, 11, 14, 11, 0x3b2316, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(10, 10, 20, 21, 2, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.box(9, 21, 9, 11, 22, 11, PAL.agedBrass, MAT_BUCKET_MATTE);

  // 3. Twin Porcelain Demitasse Cups & Plate of Gear-Stamped Shortbread Biscuits
  for (const czCup of [5, 13]) {
    grid.box(16, 2, czCup, 19, 6, czCup + 3, PAL.porcelainCream, MAT_BUCKET_MATTE);
    grid.box(17, 5, czCup + 1, 18, 6, czCup + 2, 0x3b2316, MAT_BUCKET_MATTE);
  }
  grid.octagonalPrismY(22, 10, 2, 3, 3, PAL.porcelainCream, MAT_BUCKET_MATTE);
  grid.box(21, 3, 8, 23, 6, 11, 0xd4a04a, MAT_BUCKET_MATTE);
  grid.set(22, 6, 10, PAL.agedBrass, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_dish_siphon_copper_spiced_coffee_set', grid, ctx, {
    yOffset: 0,
    maxBuckets: 1,
    materialKeys: { matte: 'mat_c3_cw_tableware_single' },
  });
}

/* ============================================================================
 * 5B. Expedition Copper-Tin Braised Beef Pie (`dish_tableware`, `declaredDrawCalls: 1`, `voxelSizeMeters = 0.016`)
 * ========================================================================== */
function buildExpeditionTinBraisedBeefPie(ctx = {}) {
  // 24x22x22 @ 0.016m -> X: 0.320m, Y: 0.336m (> 0.3m!), Z: 0.288m
  const grid = new ClockworkVoxelGrid(24, 22, 22, 0.016, { maxBuckets: 1 });

  // Grounded Expedition Oak Trencher Board (vy = 0..1)
  grid.box(2, 0, 2, 21, 1, 19, PAL.timberDark, MAT_BUCKET_MATTE);

  // Double-Walled Insulated Red-Copper Mess Tin with Brass Toggle Latches (vy = 2..9)
  grid.box(3, 2, 6, 15, 8, 17, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.box(5, 4, 18, 6, 7, 18, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.box(12, 4, 18, 13, 7, 18, PAL.agedBrass, MAT_BUCKET_MATTE);

  // Rich Dark-Gravy Braised Beef Filling & Golden Crisscross Lattice Pastry Crust (vy = 7..11)
  grid.box(4, 7, 7, 14, 9, 16, 0x5c331e, MAT_BUCKET_MATTE);
  grid.box(4, 9, 7, 14, 10, 16, 0xd99f43, MAT_BUCKET_MATTE);
  for (const lx of [5, 8, 11, 13]) {
    grid.box(lx, 11, 7, lx, 11, 16, 0xb8762e, MAT_BUCKET_MATTE);
  }
  for (const lz of [8, 11, 14]) {
    grid.box(4, 11, lz, 14, 11, lz, 0xe6b85c, MAT_BUCKET_MATTE);
  }

  // Hinged Open Insulated Copper Lid propped upright at rear (vy = 8..19) + Tall Companion Copper Broth Flask (vy = 2..20 -> 0.336m > 0.3m!)
  grid.box(3, 8, 4, 15, 18, 5, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.box(7, 18, 4, 11, 19, 5, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(18, 8, 2, 18, 2, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.box(17, 18, 7, 19, 20, 9, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.box(17, 2, 13, 19, 3, 18, PAL.agedBrass, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_dish_expedition_tin_braised_beef_pie', grid, ctx, {
    yOffset: 0,
    maxBuckets: 1,
    materialKeys: { matte: 'mat_c3_cw_tableware_single' },
  });
}

/* ============================================================================
 * Exported Descriptors (Buildings 1-2, Furnishings 3-4, Dishes 9-10)
 * ========================================================================== */

const DRAFTING_HALL_ID = 'c3_cw_bld_skylight_truss_drafting_hall';
const BELLHOUSE_ID = 'c3_cw_bld_pendulum_chronometer_bellhouse';

export const ARCHITECTURE_ENTRIES = Object.freeze(
  [
  (() => {
    const colliders = [
      makeAabbCollider(`${DRAFTING_HALL_ID}_col_plinth`, DRAFTING_HALL_ID, { x: -4.32, y: -2.5, z: -4.2 }, { x: 4.32, y: 0.25, z: 4.2 }, 0, false),
      makeAabbCollider(`${DRAFTING_HALL_ID}_col_left_wing`, DRAFTING_HALL_ID, { x: -4.2, y: 0.25, z: 0.2 }, { x: -1.0, y: 4.5, z: 3.6 }, 0, false),
      makeAabbCollider(`${DRAFTING_HALL_ID}_col_right_wing`, DRAFTING_HALL_ID, { x: 1.0, y: 0.25, z: 0.2 }, { x: 4.2, y: 4.5, z: 3.6 }, 0, false),
    ];
    const floors = [
      makeSurfaceSpan(1, 301, 0, 0.0, 0.25, 17),
      makeSurfaceSpan(2, 301, 1, 3.0, 3.25, 17),
    ];
    const portals = [
      {
        id: `${DRAFTING_HALL_ID}_portal_front`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: 0, y: 1.5, z: 3.4 },
        normal: { x: 0, y: 0, z: 1 },
        width: 1.92,
        height: 2.64,
        thresholdY: 0.25,
        doorState: 'open',
      },
    ];
    return Object.freeze({
      id: DRAFTING_HALL_ID,
      name: '考工红铜桁架采光制图院',
      nameEn: 'Clockwork Society Copper-Truss Skylight Drafting Hall',
      lore: '发条遗迹考工学会总院标志性T字形测绘大厅，以防沉降灰岩深基承载耐火红砖拱墙、红铜铆接阶梯齿盘梁托与大跨度折线玻璃采光天窗。',
      category: 'building',
      domain: 'cultures',
      baseClass: 'ArchitecturalMassingAndDecayBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'building', 'T_junction', 'stepped_octagonal_cogwheel', 'drafting_hall'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      allowSubmergedBelowZero: true,
      bounds: {
        min: { x: -4.32, y: -2.5, z: -4.2 },
        max: { x: 4.32, y: 6.5, z: 4.2 },
      },
      colliders,
      interactionSockets: [
        makeInteractionSocket({
          id: `${DRAFTING_HALL_ID}_sock_entry`,
          entityId: DRAFTING_HALL_ID,
          floorId: 0,
          actionId: 'enter_drafting_hall',
          approachPos: { x: 0, y: 0.25, z: 4.4 },
          contactPos: { x: 0, y: 0.25, z: 3.5 },
          exitPos: { x: 0, y: 0.25, z: 4.6 },
        }),
      ],
      budget: {
        category: 'building',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 320,
        declaredPrimitives: 210,
        maxVertices: 24000,
        declaredVertices: 13500,
        maxDrawCalls: 6,
        declaredDrawCalls: 3,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal', 'mat_c3_cw_emissive'],
        instanced: false,
        voxelSizeMeters: 0.12,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(DRAFTING_HALL_ID, 'mat_c3_cw_matte', 'mat_c3_cw_metal', {
        bakeResolutionPx: 512,
        outputSizePx: 128,
      }),
      buildingMeta: {
        buildingRole: 'clockwork_drafting_institute',
        polityId: 'neutral_clockwork_relic_expedition',
        stories: 2,
        prosperityStatesSupported: ['ruined', 'weathered', 'flourishing', 'prosperous'],
        doorClearWidthM: 1.92,
        doorClearHeightM: 2.64,
        floors,
        colliders,
        portals,
        rooms: [
          {
            roomId: 1,
            floorId: 0,
            bounds: {
              center: { x: 0, y: 2.0, z: 0 },
              halfExtents: { x: 3.8, y: 1.8, z: 3.8 },
              orientation: { x: 0, y: 0, z: 0, w: 1 },
            },
            roofIds: [1],
            wallIds: [1, 2],
            adjacentPortals: [`${DRAFTING_HALL_ID}_portal_front`],
          },
        ],
        zeroFloatingVoxelsVerified: true,
      },
      createInstance: () =>
        new ArchitecturalMassingAndDecayBase({
          id: DRAFTING_HALL_ID,
          name: '考工红铜桁架采光制图院',
          nameEn: 'Clockwork Society Copper-Truss Skylight Drafting Hall',
          lore: '发条遗迹考工学会总院标志性T字形测绘大厅。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'T_junction'],
          icon: `icon_${DRAFTING_HALL_ID}`,
          buildingRole: 'clockwork_drafting_institute',
          massingTopology: 'T_junction',
          defaultConditionGrade: 'prosperous_dressed_stone',
          stories: 2,
          voxelSize: 0.12,
          primaryWidthM: 8.64,
          primaryDepthM: 8.4,
          foundationSkirtDepthM: 2.5,
        }),
      buildVisual: (ctx = {}) => buildSkylightTrussDraftingHall(ctx),
    });
  })(),

  (() => {
    const colliders = [
      makeAabbCollider(`${BELLHOUSE_ID}_col_plinth`, BELLHOUSE_ID, { x: -4.02, y: -2.5, z: -2.76 }, { x: 4.02, y: 0.25, z: 2.76 }, 0, false),
      makeAabbCollider(`${BELLHOUSE_ID}_col_turret`, BELLHOUSE_ID, { x: 1.2, y: 0.25, z: -1.8 }, { x: 3.9, y: 11.0, z: 1.8 }, 0, false),
    ];
    const floors = [
      makeSurfaceSpan(1, 302, 0, 0.0, 0.25, 17),
      makeSurfaceSpan(2, 302, 1, 3.0, 3.25, 17),
      makeSurfaceSpan(3, 302, 2, 8.2, 8.5, 1),
    ];
    const portals = [
      {
        id: `${BELLHOUSE_ID}_portal_shop_door`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: -1.2, y: 1.5, z: 2.1 },
        normal: { x: 0, y: 0, z: 1 },
        width: 1.92,
        height: 2.52,
        thresholdY: 0.25,
        doorState: 'open',
      },
    ];
    return Object.freeze({
      id: BELLHOUSE_ID,
      name: '摆锤精密报时塔楼与修表坊',
      nameEn: 'Pendulum Chronometer Bellhouse and Horology Workshop',
      lore: '结合双层钟表校修工坊与八角阶梯报时塔楼的非对称考工建筑，塔身嵌竖向长摆锤玻璃视窗与八角阶梯齿盘大钟面，整点鸣响校准全城工时。',
      category: 'building',
      domain: 'cultures',
      baseClass: 'ArchitecturalMassingAndDecayBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'building', 'turret_gable', 'stepped_octagonal_cogwheel', 'bellhouse'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      allowSubmergedBelowZero: true,
      bounds: {
        min: { x: -4.02, y: -2.5, z: -2.76 },
        max: { x: 4.02, y: 11.18, z: 2.76 },
      },
      colliders,
      interactionSockets: [
        makeInteractionSocket({
          id: `${BELLHOUSE_ID}_sock_horology_door`,
          entityId: BELLHOUSE_ID,
          floorId: 0,
          actionId: 'enter_horology_bellhouse',
          approachPos: { x: -1.2, y: 0.25, z: 3.1 },
          contactPos: { x: -1.2, y: 0.25, z: 2.2 },
          exitPos: { x: -1.2, y: 0.25, z: 3.3 },
        }),
      ],
      budget: {
        category: 'building',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 320,
        declaredPrimitives: 220,
        maxVertices: 24000,
        declaredVertices: 13500,
        maxDrawCalls: 6,
        declaredDrawCalls: 3,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal', 'mat_c3_cw_emissive'],
        instanced: false,
        voxelSizeMeters: 0.12,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(BELLHOUSE_ID, 'mat_c3_cw_matte', 'mat_c3_cw_metal', {
        bakeResolutionPx: 512,
        outputSizePx: 128,
      }),
      buildingMeta: {
        buildingRole: 'clockwork_chronometer_bellhouse',
        polityId: 'neutral_clockwork_relic_expedition',
        stories: 3,
        prosperityStatesSupported: ['ruined', 'weathered', 'flourishing', 'prosperous'],
        doorClearWidthM: 1.92,
        doorClearHeightM: 2.52,
        floors,
        colliders,
        portals,
        rooms: [
          {
            roomId: 1,
            floorId: 0,
            bounds: {
              center: { x: -0.8, y: 2.0, z: 0 },
              halfExtents: { x: 3.2, y: 1.8, z: 2.2 },
              orientation: { x: 0, y: 0, z: 0, w: 1 },
            },
            roofIds: [1],
            wallIds: [1, 2],
            adjacentPortals: [`${BELLHOUSE_ID}_portal_shop_door`],
          },
        ],
        zeroFloatingVoxelsVerified: true,
      },
      createInstance: () =>
        new ArchitecturalMassingAndDecayBase({
          id: BELLHOUSE_ID,
          name: '摆锤精密报时塔楼与修表坊',
          nameEn: 'Pendulum Chronometer Bellhouse and Horology Workshop',
          lore: '结合双层钟表校修工坊与八角阶梯报时塔楼的非对称考工建筑。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'turret_gable'],
          icon: `icon_${BELLHOUSE_ID}`,
          buildingRole: 'clockwork_chronometer_bellhouse',
          massingTopology: 'turret_gable',
          defaultConditionGrade: 'prosperous_dressed_stone',
          stories: 3,
          voxelSize: 0.12,
          primaryWidthM: 8.04,
          primaryDepthM: 5.52,
          foundationSkirtDepthM: 2.5,
        }),
      buildVisual: (ctx = {}) => buildPendulumChronometerBellhouse(ctx),
    });
  })(),
  ].map(upgradeClockworkEntry)
);

const WORKBENCH_ID = 'c3_cw_furn_pulley_tilt_drafting_workbench';
const VITRINE_ID = 'c3_cw_furn_relic_specimen_glass_vitrine';

export const FURNISHING_ENTRIES = Object.freeze(
  [
  (() => {
    const col = makeAabbCollider(
      `${WORKBENCH_ID}_col_0`,
      WORKBENCH_ID,
      { x: -0.931, y: 0, z: -0.342 },
      { x: 0.931, y: 1.558, z: 0.342 },
      0,
      false
    );
    const sock = makeInteractionSocket({
      id: `${WORKBENCH_ID}_sock_draft`,
      entityId: WORKBENCH_ID,
      floorId: 0,
      actionId: 'draft_clockwork_blueprint',
      approachPos: { x: 0, y: 0, z: 0.85 },
      contactPos: { x: 0, y: 0, z: 0.55 },
      exitPos: { x: 0, y: 0, z: 0.95 },
    });
    const iconRecipe = makeIconRecipe(WORKBENCH_ID, 'mat_c3_cw_matte', 'mat_c3_cw_metal');

    return Object.freeze({
      id: WORKBENCH_ID,
      name: '考工滑轮可调倾角绘图大工台',
      nameEn: 'Artificer Pulley Tilt-Adjustable Drafting Workbench',
      lore: '胡桃木与铸铁支腿结合的三格宽考工制图大桌，侧设八角阶梯齿盘倾角手轮与红铜配重滑轮龙门架，便于学者伏案测绘巨幅遗迹剖面图。',
      category: 'furnishing',
      domain: 'cultures',
      baseClass: 'PlaceableInteriorFurnishingBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'furnishing', 'workbench_anvil', 'stepped_octagonal_cogwheel'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.931, y: 0, z: -0.342 },
        max: { x: 0.931, y: 1.558, z: 0.342 },
      },
      colliders: [col],
      interactionSockets: [sock],
      budget: {
        category: 'furnishing',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 96,
        declaredPrimitives: 62,
        maxVertices: 4800,
        declaredVertices: 4000,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.038,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe,
      furnishingMeta: {
        functionalSlotType: 'workbench_anvil',
        footprintW: 3,
        footprintD: 1,
        heightM: 1.55,
        requiresFrontAccessClearance: true,
        colliders: [col],
        interactionSockets: [sock],
        contributionSpec: {
          comfortScoreDelta: 4,
          displaySlotCapacity: 2,
          storageSlotCapacity: 4,
          customerSeatCapacity: 0,
          lightRadiusM: 2.5,
        },
        iconRecipe,
      },
      createInstance: () =>
        new PlaceableInteriorFurnishingBase({
          id: WORKBENCH_ID,
          name: '考工滑轮可调倾角绘图大工台',
          nameEn: 'Artificer Pulley Tilt-Adjustable Drafting Workbench',
          lore: '胡桃木与铸铁支腿结合的三格宽考工制图大桌。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'workbench_anvil'],
          icon: `icon_${WORKBENCH_ID}`,
          functionalSlotType: 'workbench_anvil',
          footprintW: 3,
          footprintD: 1,
          heightM: 1.55,
          voxelSize: 0.038,
          purchaseCostGp: 88,
          contributionSpec: {
            comfortScoreDelta: 4,
            displaySlotCapacity: 2,
            storageSlotCapacity: 4,
            customerSeatCapacity: 0,
            lightRadiusM: 2.5,
          },
        }),
      buildVisual: (ctx = {}) => buildPulleyTiltDraftingWorkbench(ctx),
    });
  })(),

  (() => {
    const col = makeAabbCollider(
      `${VITRINE_ID}_col_0`,
      VITRINE_ID,
      { x: -0.72, y: 0, z: -0.3 },
      { x: 0.72, y: 1.91, z: 0.3 },
      0,
      false
    );
    const sock = makeInteractionSocket({
      id: `${VITRINE_ID}_sock_inspect`,
      entityId: VITRINE_ID,
      floorId: 0,
      actionId: 'inspect_clockwork_specimens',
      approachPos: { x: 0, y: 0, z: 0.8 },
      contactPos: { x: 0, y: 0, z: 0.5 },
      exitPos: { x: 0, y: 0, z: 0.9 },
    });
    const iconRecipe = makeIconRecipe(VITRINE_ID, 'mat_c3_cw_matte', 'mat_c3_cw_metal');

    return Object.freeze({
      id: VITRINE_ID,
      name: '红铜框古遗迹机芯玻璃展陈柜',
      nameEn: 'Red-Copper Framed Ancient Escapement Glass Vitrine',
      lore: '下部带防潮抽屉、上部以铆接红铜细框镶嵌透明平板玻璃的博物展柜，分层陈列考工队自地底遗迹发掘出的古文明黄铜齿轮组与晶石轴承。',
      category: 'furnishing',
      domain: 'cultures',
      baseClass: 'PlaceableInteriorFurnishingBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'furnishing', 'display_shelf', 'vitrine'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.72, y: 0, z: -0.306 },
        max: { x: 0.72, y: 1.908, z: 0.306 },
      },
      colliders: [col],
      interactionSockets: [sock],
      budget: {
        category: 'furnishing',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 96,
        declaredPrimitives: 62,
        maxVertices: 4800,
        declaredVertices: 4000,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.036,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe,
      furnishingMeta: {
        functionalSlotType: 'display_shelf',
        footprintW: 2,
        footprintD: 1,
        heightM: 1.91,
        requiresFrontAccessClearance: true,
        colliders: [col],
        interactionSockets: [sock],
        contributionSpec: {
          comfortScoreDelta: 5,
          displaySlotCapacity: 8,
          storageSlotCapacity: 4,
          customerSeatCapacity: 0,
          lightRadiusM: 0,
        },
        iconRecipe,
      },
      createInstance: () =>
        new PlaceableInteriorFurnishingBase({
          id: VITRINE_ID,
          name: '红铜框古遗迹机芯玻璃展陈柜',
          nameEn: 'Red-Copper Framed Ancient Escapement Glass Vitrine',
          lore: '分层陈列古文明黄铜齿轮组与晶石轴承的红铜玻璃展陈柜。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'display_shelf'],
          icon: `icon_${VITRINE_ID}`,
          functionalSlotType: 'display_shelf',
          footprintW: 2,
          footprintD: 1,
          heightM: 1.91,
          voxelSize: 0.036,
          purchaseCostGp: 76,
          contributionSpec: {
            comfortScoreDelta: 5,
            displaySlotCapacity: 8,
            storageSlotCapacity: 4,
            customerSeatCapacity: 0,
            lightRadiusM: 0,
          },
        }),
      buildVisual: (ctx = {}) => buildRelicSpecimenGlassVitrine(ctx),
    });
  })(),
  ].map(upgradeClockworkEntry)
);

const COFFEE_DISH_ID = 'c3_cw_dish_siphon_copper_spiced_coffee_set';
const PIE_DISH_ID = 'c3_cw_dish_expedition_tin_braised_beef_pie';

export const CULINARY_ENTRIES = Object.freeze(
  [
  Object.freeze({
    id: COFFEE_DISH_ID,
    name: '红铜虹吸壶配齿轮压花黄油饼干盘',
    nameEn: 'Copper Vacuum-Siphon Spiced Coffee and Gear-Stamped Shortbread Set',
    lore: '考工学者通宵校算齿轮传动比时的经典茶歇：酒精灯加热红铜双室真空虹吸壶萃取肉豆蔻香料黑咖啡，佐以齿轮模具压花的焦香黄油酥饼。',
    category: 'dish_tableware',
    domain: 'cultures',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: ['cultures', 'neutral_clockwork_relic_expedition', 'dish_tableware', 'dish', 'coffee_set'],
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    bounds: {
      min: { x: -0.192, y: 0, z: -0.128 },
      max: { x: 0.192, y: 0.368, z: 0.128 },
    },
    colliders: [
      makeAabbCollider(`${COFFEE_DISH_ID}_col_0`, COFFEE_DISH_ID, { x: -0.19, y: 0, z: -0.12 }, { x: 0.19, y: 0.36, z: 0.12 }, 0, true),
    ],
    budget: {
      category: 'dish_tableware',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 48,
      declaredPrimitives: 34,
      maxVertices: 2400,
      declaredVertices: 2150,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['mat_c3_cw_tableware_single'],
      instanced: false,
      voxelSizeMeters: 0.016,
      usesSmoothPrimitives: false,
      geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
    },
    iconRecipe: makeIconRecipe(COFFEE_DISH_ID, 'mat_c3_cw_tableware_single', 'mat_c3_cw_tableware_single', {
      outputSizePx: 96,
      bakeResolutionPx: 256,
    }),
    createInstance: () =>
      new MonsterCulinaryIngredientAndDishBase({
        id: COFFEE_DISH_ID,
        name: '红铜虹吸壶配齿轮压花黄油饼干盘',
        nameEn: 'Copper Vacuum-Siphon Spiced Coffee and Gear-Stamped Shortbread Set',
        lore: '酒精灯加热红铜双室真空虹吸壶萃取香料黑咖啡与齿轮压花黄油饼干。',
        tags: ['cultures', 'neutral_clockwork_relic_expedition', 'dish'],
        icon: `icon_${COFFEE_DISH_ID}`,
        entryKind: 'dish',
        prepRequirements: [
          {
            stepId: `${COFFEE_DISH_ID}_siphon_brew`,
            method: 'parboil',
            labelZh: '调控虹吸蒸汽负压萃取温度',
            checkSkill: '巧手',
            checkDc: 11,
            mandatoryForEdibility: false,
          },
        ],
        cookwareAndHeatSpec: {
          cookwareType: 'dwarven_stockpot',
          heatLevel: 'gentle_simmer',
          cookDurationSec: 12,
          requiredIngredients: [
            { ingredientId: 'roasted_southern_coffee_beans', qty: 1 },
            { ingredientId: 'spiced_butter_shortbread_dough', qty: 1 },
          ],
        },
        nutritionAndBuffs: {
          caloriesKcal: 460,
          satietyRestore: 32,
          hpRestore: 10,
          manaRestore: 22,
          durationMinutes: 45,
          statModifiers: { INT: 1 },
          statusCures: ['drowsy_fatigue'],
          wellFedBuffId: 'buff_clockwork_siphon_clarity',
          wellFedBuffNameZh: '考工虹吸清醒思维',
        },
        defaultTastingLineZh: '蒸汽负压萃取的香料咖啡醇厚不涩，配齿轮黄油饼干正好提神解乏。',
      }),
    buildVisual: (ctx = {}) => buildSiphonCopperSpicedCoffeeSet(ctx),
  }),

  Object.freeze({
    id: PIE_DISH_ID,
    name: '考工保温铜盒浓汁炖牛肉馅饼',
    nameEn: 'Expedition Insulated Copper-Tin Braised Beef Pie',
    lore: '专为深层古遗迹测绘队设计的双层铆接红铜保温饭盒，扣锁掀开后是金黄网格酥皮包裹的黑椒根蔬浓汁炖牛肉馅饼，历经数小时仍滚烫暖胃。',
    category: 'dish_tableware',
    domain: 'cultures',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: ['cultures', 'neutral_clockwork_relic_expedition', 'dish_tableware', 'dish', 'beef_pie'],
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    bounds: {
      min: { x: -0.16, y: 0, z: -0.144 },
      max: { x: 0.16, y: 0.336, z: 0.144 },
    },
    colliders: [
      makeAabbCollider(`${PIE_DISH_ID}_col_0`, PIE_DISH_ID, { x: -0.16, y: 0, z: -0.14 }, { x: 0.16, y: 0.33, z: 0.14 }, 0, true),
    ],
    budget: {
      category: 'dish_tableware',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 48,
      declaredPrimitives: 32,
      maxVertices: 2400,
      declaredVertices: 2150,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['mat_c3_cw_tableware_single'],
      instanced: false,
      voxelSizeMeters: 0.016,
      usesSmoothPrimitives: false,
      geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
    },
    iconRecipe: makeIconRecipe(PIE_DISH_ID, 'mat_c3_cw_tableware_single', 'mat_c3_cw_tableware_single', {
      outputSizePx: 96,
      bakeResolutionPx: 256,
    }),
    createInstance: () =>
      new MonsterCulinaryIngredientAndDishBase({
        id: PIE_DISH_ID,
        name: '考工保温铜盒浓汁炖牛肉馅饼',
        nameEn: 'Expedition Insulated Copper-Tin Braised Beef Pie',
        lore: '双层铆接红铜保温饭盒盛装的金黄网格酥皮浓汁炖牛肉馅饼。',
        tags: ['cultures', 'neutral_clockwork_relic_expedition', 'dish'],
        icon: `icon_${PIE_DISH_ID}`,
        entryKind: 'dish',
        prepRequirements: [
          {
            stepId: `${PIE_DISH_ID}_braise_reduction`,
            method: 'parboil',
            labelZh: '慢火收浓牛肉骨汤并封入酥皮铜盒',
            checkSkill: '求生',
            checkDc: 12,
            mandatoryForEdibility: false,
          },
        ],
        cookwareAndHeatSpec: {
          cookwareType: 'stone_oven',
          heatLevel: 'medium_braise',
          cookDurationSec: 18,
          requiredIngredients: [
            { ingredientId: 'highland_beef_chuck', qty: 2 },
            { ingredientId: 'butter_pastry_crust', qty: 1 },
          ],
        },
        nutritionAndBuffs: {
          caloriesKcal: 820,
          satietyRestore: 64,
          hpRestore: 26,
          manaRestore: 8,
          durationMinutes: 60,
          statModifiers: { CON: 1 },
          resistancesGranted: ['cold'],
          wellFedBuffId: 'buff_expedition_tin_endurance',
          wellFedBuffNameZh: '考工铜盒温热耐力',
        },
        defaultTastingLineZh: '红铜夹层把肉汁热度锁得恰到好处，酥皮吸满浓汤，下遗迹干活浑身有劲。',
      }),
    buildVisual: (ctx = {}) => buildExpeditionTinBraisedBeefPie(ctx),
  }),
  ].map(upgradeClockworkEntry)
);
