/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/rotundaPremisesAndFurnishings.js
 * Section 1 & 2 of Track C4-09 (Resculpt Wave R2-10h1) `pack_c4_culture_clockwork_grand_orrery_foundry`:
 *   1. c4_cw_bld_grand_brass_orrery_rotunda       (ArchitecturalBuildingBase, bounds.min.y = -2.6, vs = 0.12m)
 *   2. c4_cw_prem_chronometer_lens_tinker_shop   (LeasablePremisesArchetypeBase, bounds.min.y = -2.2, 68 GP/wk, vs = 0.11m)
 *   3. c4_cw_furn_pedal_gear_precision_lathe     (PlaceableInteriorFurnishingBase, workbench_anvil, 2x1, vs = 0.036m)
 *   4. c4_cw_furn_punchcard_catalog_filing_chest  (PlaceableInteriorFurnishingBase, storage_chest, 2x1, vs = 0.036m)
 */

import {
  ArchitecturalBuildingBase,
  LeasablePremisesArchetypeBase,
  PlaceableInteriorFurnishingBase,
  PROSPERITY_STATES,
  normalizeProsperityState,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { upgradeOrreryEntry } from './mastercraftPart1.js';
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

/**
 * Stamps a clean 2-wing faceted octagonal architectural volume centered at `(cx, cz)`
 * using axis-aligned cardinal & corner setback planes for crisp greedy-meshed architectural bays.
 */
function stampFacetedOctagonY(grid, cx, cz, y0, y1, radiusVox, colorOrFn, matBucket) {
  const r = Math.max(1, Math.round(radiusVox));
  const c = Math.max(1, Math.round(r * 0.28));
  const x0 = Math.round(cx - r);
  const x1 = Math.round(cx + r);
  const z0 = Math.round(cz - r);
  const z1 = Math.round(cz + r);

  grid.box(x0 + c, y0, z0, x1 - c, y1, z1, colorOrFn, matBucket);
  grid.box(x0, y0, z0 + c, x1, y1, z1 - c, colorOrFn, matBucket);
}

/* ============================================================================
 * 1A. Grand Stepped-Octagonal Copper-Dome Orrery Rotunda (`bounds.min.y = -2.6`, `vs = 0.12m`)
 * ========================================================================== */
function buildGrandBrassOrreryRotunda(ctx = {}) {
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  // 84 x 96 x 88 @ 0.12m -> X: [-5.04, 5.04], Y: [-2.60, 8.92], Z: [-5.28, 5.28]
  // vy = 0 is y = -2.60m; ground y ~ 0.0m is vy = 22.
  const grid = new OrreryVoxelGrid(84, 96, 88, 0.12);
  const cx = 41.5;
  const cz = 39.5;

  const plinthFn = (_vx, vy) => (vy <= 12 ? PAL.plinthStoneB : PAL.plinthStoneA);
  const drumWallFn = (_vx, vy) => {
    if (vy <= 26) return PAL.plinthQuoin;
    if (vy === 27 || vy >= 49) return PAL.brickSecondary;
    return vy >= 39 ? PAL.ashlarPrimary : PAL.brickPrimary;
  };

  // 1. Deep Stepped Octagonal Granite Plinth + Front Portico Foundation (vy = 0..22)
  stampFacetedOctagonY(grid, cx, cz, 0, 18, 30, plinthFn, MAT_BUCKET_MATTE);
  stampFacetedOctagonY(grid, cx, cz, 19, 22, 28, PAL.plinthQuoin, MAT_BUCKET_MATTE);
  grid.box(28, 0, 62, 55, 22, 77, plinthFn, MAT_BUCKET_MATTE);
  grid.box(31, 16, 77, 52, 19, 80, PAL.plinthQuoin, MAT_BUCKET_MATTE);
  grid.box(33, 20, 77, 50, 22, 79, PAL.ashlarSecondary, MAT_BUCKET_MATTE);

  // 2. Faceted Octagonal Brick-and-Ashlar Rotunda Drum (vy = 23..50) & Hollow Planetarium Chamber
  stampFacetedOctagonY(grid, cx, cz, 23, 50, 27, drumWallFn, MAT_BUCKET_MATTE);
  stampFacetedOctagonY(grid, cx, cz, 24, 52, 24, 0, 0);

  // Smooth marble meridian floor at vy = 23
  stampFacetedOctagonY(grid, cx, cz, 23, 23, 24, PAL.ashlarPrimary, MAT_BUCKET_MATTE);

  // 4 Flush Corner Red-Copper Buttress Pilasters & Upper Overhanging Copper Cornice Ring
  for (const [rx, rz] of [
    [22, 20], [60, 20], [22, 58], [60, 58],
  ]) {
    grid.box(rx, 23, rz, rx + 1, 52, rz + 1, PAL.redCopper, MAT_BUCKET_METAL);
  }
  stampFacetedOctagonY(grid, cx, cz, 50, 52, 28, PAL.redCopper, MAT_BUCKET_METAL);
  stampFacetedOctagonY(grid, cx, cz, 50, 52, 24, 0, 0);

  // Projecting Front Entrance Portico (+Z, vx = 28..55, vz = 62..76, clear door 16 vox = 1.92m >= 1.6m!)
  grid.box(28, 23, 62, 55, 47, 76, drumWallFn, MAT_BUCKET_MATTE);
  grid.clearBox(32, 24, 58, 51, 44, 74);
  grid.clearBox(34, 23, 56, 49, 45, 78);
  for (const px of [29, 53]) {
    grid.box(px, 23, 74, px + 1, 46, 76, PAL.ashlarPrimary, MAT_BUCKET_MATTE);
    grid.box(px, 23, 74, px + 1, 25, 76, PAL.agedBrass, MAT_BUCKET_METAL);
    grid.box(px, 44, 74, px + 1, 46, 76, PAL.agedBrass, MAT_BUCKET_METAL);
  }
  // Clean 4-step copper portico pediment + 3D brass cogwheel tympanum relief
  for (let s = 0; s < 4; s += 1) {
    grid.box(27 + s * 3, 48 + s * 2, 62, 56 - s * 3, 49 + s * 2, 77, PAL.redCopper, MAT_BUCKET_METAL);
  }
  grid.steppedOctagonalCogwheel({
    cu: 41.5,
    cv: 49.5,
    w0: 78,
    w1: 78,
    radiusVox: 3,
    plane: 'xy',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });

  // 3 Recessed Glowing Mullioned Clerestory Windows on West, East & North Cardinal Faces
  const winMat = state === PROSPERITY_STATES.RUINED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
  const winCol = state === PROSPERITY_STATES.RUINED ? PAL.darkIron : PAL.warmGlow;
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: -1,
    wallCoord: 15,
    uCenter: 40,
    yBottom: 30,
    width: 8,
    height: 14,
    frameColor: PAL.brickSecondary,
    glassColor: winCol,
    shutterColor: null,
    frameMat: MAT_BUCKET_MATTE,
    glassMat: winMat,
  });
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: 1,
    wallCoord: 68,
    uCenter: 40,
    yBottom: 30,
    width: 8,
    height: 14,
    frameColor: PAL.brickSecondary,
    glassColor: winCol,
    shutterColor: null,
    frameMat: MAT_BUCKET_MATTE,
    glassMat: winMat,
  });
  grid.sculptRecessedWindow({
    axis: 'z',
    sign: -1,
    wallCoord: 13,
    uCenter: 41,
    yBottom: 30,
    width: 8,
    height: 14,
    frameColor: PAL.brickSecondary,
    glassColor: winCol,
    shutterColor: null,
    frameMat: MAT_BUCKET_MATTE,
    glassMat: winMat,
  });

  // 3. Interior Grand Mechanical Brass Planetary Orrery Mechanism (vy = 24..48)
  stampFacetedOctagonY(grid, cx, cz, 24, 27, 6, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(40, 28, 38, 43, 44, 41, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(27, 35, 39, 56, 36, 40, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(41, 35, 25, 42, 36, 54, PAL.agedBrass, MAT_BUCKET_METAL);
  if (state !== PROSPERITY_STATES.RUINED) {
    grid.box(39, 44, 37, 44, 47, 42, PAL.aetherGold, MAT_BUCKET_EMISSIVE);
    grid.box(27, 37, 38, 30, 39, 41, PAL.lensCrystal, MAT_BUCKET_EMISSIVE);
    grid.box(53, 37, 38, 56, 39, 41, PAL.warmGlow, MAT_BUCKET_EMISSIVE);
  }

  // 4. Stepped Octagonal Ribbed Copper-Patina Dome (`stepped_octagonal_copper_dome`, 5 crisp tiers, vy = 53..76)
  const domeTiers = [
    { y0: 53, y1: 57, r: 27, col: PAL.verdigrisPatina },
    { y0: 58, y1: 62, r: 22, col: PAL.redCopper },
    { y0: 63, y1: 67, r: 17, col: PAL.verdigrisPatina },
    { y0: 68, y1: 72, r: 12, col: PAL.verdigrisPatina },
    { y0: 73, y1: 76, r: 7, col: PAL.redCopper },
  ];
  for (const tier of domeTiers) {
    stampFacetedOctagonY(grid, cx, cz, tier.y0, tier.y1, tier.r, tier.col, MAT_BUCKET_METAL);
  }

  // Astronomical telescope observation shutter bay on upper +Z dome quadrant + brass refractor barrel
  grid.clearBox(39, 60, 46, 44, 70, 64);
  if (state !== PROSPERITY_STATES.RUINED) {
    grid.box(40, 61, 45, 43, 64, 56, PAL.agedBrass, MAT_BUCKET_METAL);
    grid.box(40, 64, 53, 43, 67, 63, PAL.agedBrass, MAT_BUCKET_METAL);
    grid.box(40, 65, 62, 43, 67, 64, PAL.lensCrystal, MAT_BUCKET_EMISSIVE);
  }

  // Stepped Brass Armillary Finial Spire atop Dome Apex (vy = 77..93)
  grid.box(40, 77, 38, 43, 93, 41, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(37, 84, 39, 46, 86, 40, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(41, 84, 35, 42, 86, 44, PAL.redCopper, MAT_BUCKET_METAL);

  if (state === PROSPERITY_STATES.RUINED) {
    grid.clearBox(48, 55, 10, 76, 94, 38);
  }

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_bld_grand_brass_orrery_rotunda', grid, ctx, {
    yOffset: -2.6,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 1B. Chronometer & Crystal-Lens Tinker Leasable Shop (`bounds.min.y = -2.2`, `vs = 0.11m`, 68 GP/wk)
 * ========================================================================== */
function buildChronometerLensTinkerShop(ctx = {}) {
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const grid = new OrreryVoxelGrid(76, 84, 72, 0.11);

  const stoneFn = (vx, vy, vz) =>
    masonryCourseColor(vx, vy, vz, PAL.plinthStoneA, PAL.plinthStoneB);
  const shopWallFn = (_vx, vy) => {
    if (vy <= 24) return PAL.plinthQuoin;
    if (vy === 25 || vy === 38 || vy >= 51) return PAL.timberWalnut;
    return vy >= 39 ? PAL.ashlarPrimary : PAL.ashlarSecondary;
  };

  grid.box(7, 0, 13, 52, 19, 54, stoneFn, MAT_BUCKET_MATTE);
  grid.box(51, 0, 19, 69, 19, 50, stoneFn, MAT_BUCKET_MATTE);
  grid.box(21, 15, 55, 39, 17, 58, PAL.plinthStoneA, MAT_BUCKET_MATTE);
  grid.box(21, 18, 55, 39, 19, 57, PAL.plinthQuoin, MAT_BUCKET_MATTE);

  grid.box(
    9,
    19,
    15,
    50,
    19,
    52,
    (vx, _vy, vz) =>
      ((((vx >> 3) + (vz >> 3)) & 1) === 0 ? PAL.timberOak : PAL.ashlarSecondary),
    MAT_BUCKET_MATTE
  );

  grid.box(8, 20, 14, 51, 52, 15, shopWallFn, MAT_BUCKET_MATTE);
  grid.box(8, 20, 52, 51, 52, 53, shopWallFn, MAT_BUCKET_MATTE);
  grid.box(8, 20, 14, 9, 52, 53, shopWallFn, MAT_BUCKET_MATTE);
  grid.box(50, 20, 14, 51, 52, 53, shopWallFn, MAT_BUCKET_MATTE);

  for (const [px, pz] of [
    [8, 14], [29, 14], [50, 14],
    [8, 33], [8, 52], [20, 52], [39, 52], [50, 52],
  ]) {
    grid.box(px, 20, pz, px + 1, 52, pz + 1, PAL.timberWalnut, MAT_BUCKET_MATTE);
  }

  grid.clearBox(22, 20, 51, 37, 42, 55);
  grid.box(20, 20, 52, 21, 44, 54, PAL.timberWalnut, MAT_BUCKET_MATTE);
  grid.box(38, 20, 52, 39, 44, 54, PAL.timberWalnut, MAT_BUCKET_MATTE);
  grid.box(20, 43, 52, 39, 44, 54, PAL.timberOak, MAT_BUCKET_MATTE);

  const glowMat = state === PROSPERITY_STATES.RUINED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
  const glowCol = state === PROSPERITY_STATES.RUINED ? PAL.darkIron : PAL.warmGlow;
  grid.sculptRecessedWindow({
    axis: 'z',
    sign: 1,
    wallCoord: 53,
    uCenter: 14,
    yBottom: 26,
    width: 7,
    height: 9,
    frameColor: PAL.timberWalnut,
    glassColor: glowCol,
    shutterColor: PAL.redCopper,
    frameMat: MAT_BUCKET_MATTE,
    glassMat: glowMat,
  });
  grid.sculptRecessedWindow({
    axis: 'z',
    sign: 1,
    wallCoord: 53,
    uCenter: 45,
    yBottom: 26,
    width: 6,
    height: 9,
    frameColor: PAL.timberWalnut,
    glassColor: glowCol,
    shutterColor: null,
    frameMat: MAT_BUCKET_MATTE,
    glassMat: glowMat,
  });
  for (const ux of [16, 42]) {
    grid.sculptRecessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: 53,
      uCenter: ux,
      yBottom: 41,
      width: 6,
      height: 8,
      frameColor: PAL.timberWalnut,
      glassColor: glowCol,
      shutterColor: PAL.timberOak,
      frameMat: MAT_BUCKET_MATTE,
      glassMat: glowMat,
    });
  }
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: -1,
    wallCoord: 8,
    uCenter: 33,
    yBottom: 27,
    width: 8,
    height: 9,
    frameColor: PAL.timberWalnut,
    glassColor: glowCol,
    shutterColor: PAL.timberOak,
    frameMat: MAT_BUCKET_MATTE,
    glassMat: glowMat,
  });
  grid.sculptRecessedWindow({
    axis: 'z',
    sign: -1,
    wallCoord: 14,
    uCenter: 29,
    yBottom: 27,
    width: 9,
    height: 9,
    frameColor: PAL.timberWalnut,
    glassColor: glowCol,
    shutterColor: PAL.timberOak,
    frameMat: MAT_BUCKET_MATTE,
    glassMat: glowMat,
  });

  grid.box(11, 18, 56, 12, 37, 57, PAL.timberWalnut, MAT_BUCKET_MATTE);
  grid.box(11, 31, 56, 18, 36, 57, PAL.timberOak, MAT_BUCKET_MATTE);
  grid.box(12, 32, 57, 17, 35, 57, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.box(38, 45, 53, 39, 46, 61, PAL.redCopper, MAT_BUCKET_METAL);
  grid.steppedOctagonalCogwheel({
    cu: 39,
    cv: 40,
    w0: 38,
    w1: 39,
    radiusVox: 4,
    plane: 'yz',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });
  if (state !== PROSPERITY_STATES.RUINED) {
    grid.box(38, 39, 58, 39, 41, 60, PAL.lensCrystal, MAT_BUCKET_EMISSIVE);
  }

  grid.box(51, 20, 20, 68, 32, 49, PAL.brickPrimary, MAT_BUCKET_MATTE);
  grid.clearBox(52, 21, 22, 66, 32, 47);
  for (let step = 0; step <= 14; step += 1) {
    const vy = 33 + step;
    const xEnd = Math.max(52, 68 - step);
    const glassCol = state === PROSPERITY_STATES.RUINED ? PAL.slateRoofB : PAL.lensCrystal;
    grid.box(51, vy, 20, xEnd, vy, 49, glassCol, glowMat);
    for (const rZ of [20, 30, 39, 49]) {
      grid.box(51, vy, rZ, xEnd, vy, rZ, PAL.redCopper, MAT_BUCKET_METAL);
    }
  }

  grid.sculptPitchedGableRoof({
    x0: 8,
    x1: 51,
    yBase: 53,
    z0: 14,
    z1: 53,
    overhang: 3,
    pitchSlope: 0.50,
    ridgeAlongZ: false,
    shinglePrimary: PAL.slateRoofA,
    shingleSecondary: PAL.slateRoofA,
    trimColor: PAL.redCopper,
    gableFillColor: PAL.ashlarPrimary,
    roofMat: MAT_BUCKET_MATTE,
    wallMat: MAT_BUCKET_MATTE,
    trimMat: MAT_BUCKET_METAL,
  });
  grid.box(6, 65, 33, 53, 66, 34, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.box(12, 53, 18, 17, 79, 23, PAL.brickSecondary, MAT_BUCKET_MATTE);
  grid.box(11, 79, 17, 18, 81, 24, PAL.redCopper, MAT_BUCKET_METAL);

  if (state === PROSPERITY_STATES.RUINED) {
    grid.clearBox(32, 56, 32, 54, 82, 56);
  }

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_prem_chronometer_lens_tinker_shop', grid, ctx, {
    yOffset: -2.2,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 2A. Foot-Pedal Octagonal-Flywheel Precision Lathe (`workbench_anvil`, 2x1, `vs = 0.036m`)
 * ========================================================================== */
function buildPedalGearPrecisionLathe(ctx = {}) {
  const grid = new OrreryVoxelGrid(44, 36, 22, 0.036);

  for (const lx of [4, 38]) {
    grid.box(lx, 0, 3, lx + 1, 2, 18, PAL.darkIron, MAT_BUCKET_METAL);
    grid.box(lx, 2, 5, lx + 1, 20, 7, PAL.darkIron, MAT_BUCKET_METAL);
    grid.box(lx, 2, 14, lx + 1, 20, 16, PAL.darkIron, MAT_BUCKET_METAL);
    grid.box(lx, 10, 7, lx + 1, 11, 14, PAL.darkIron, MAT_BUCKET_METAL);
  }
  grid.box(6, 2, 14, 37, 3, 16, PAL.timberOak, MAT_BUCKET_MATTE);
  grid.box(6, 9, 9, 37, 10, 10, PAL.darkIron, MAT_BUCKET_METAL);
  grid.box(14, 3, 10, 15, 10, 14, PAL.steelGrey, MAT_BUCKET_METAL);

  grid.steppedOctagonalCogwheel({
    cu: 11.5,
    cv: 9.5,
    w0: 9,
    w1: 11,
    radiusVox: 6,
    plane: 'xy',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: true,
  });
  grid.box(9, 10, 9, 10, 27, 11, PAL.saddleLeather, MAT_BUCKET_MATTE);
  grid.box(13, 10, 9, 14, 27, 11, PAL.saddleLeather, MAT_BUCKET_MATTE);

  grid.box(2, 20, 4, 41, 22, 17, PAL.timberWalnut, MAT_BUCKET_MATTE);
  grid.box(3, 22, 5, 40, 22, 16, PAL.timberOak, MAT_BUCKET_MATTE);
  grid.box(6, 23, 8, 37, 24, 9, PAL.steelGrey, MAT_BUCKET_METAL);
  grid.box(6, 23, 12, 37, 24, 13, PAL.steelGrey, MAT_BUCKET_METAL);

  grid.box(6, 25, 7, 15, 33, 14, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(10, 27, 9, 13, 31, 12, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.chamferPrismY(16, 17, 27, 31, 8, 13, 1, PAL.steelGrey, MAT_BUCKET_METAL);
  grid.box(18, 28, 10, 28, 30, 11, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.box(21, 25, 11, 25, 28, 16, PAL.darkIron, MAT_BUCKET_METAL);
  grid.box(22, 28, 11, 23, 30, 13, PAL.steelGrey, MAT_BUCKET_METAL);
  grid.box(29, 25, 8, 35, 32, 13, PAL.redCopper, MAT_BUCKET_METAL);
  grid.steppedOctagonalCogwheel({
    cu: 10.5,
    cv: 29,
    w0: 36,
    w1: 37,
    radiusVox: 3,
    plane: 'yz',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_furn_pedal_gear_precision_lathe', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 2B. Perforated-Copper Punchcard Catalog Filing Chest (`storage_chest`, 2x1, `vs = 0.036m`)
 * ========================================================================== */
function buildPunchcardCatalogFilingChest(ctx = {}) {
  const grid = new OrreryVoxelGrid(44, 40, 22, 0.036);

  grid.box(3, 0, 4, 40, 2, 17, PAL.timberWalnut, MAT_BUCKET_MATTE);
  grid.clearBox(9, 0, 5, 19, 1, 16);
  grid.clearBox(24, 0, 5, 34, 1, 16);

  grid.box(3, 2, 4, 40, 29, 16, PAL.timberWalnut, MAT_BUCKET_MATTE);
  grid.box(3, 0, 4, 5, 29, 17, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(38, 0, 4, 40, 29, 17, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(2, 29, 3, 41, 30, 18, PAL.timberWalnut, MAT_BUCKET_MATTE);

  for (const dx of [7, 15, 22, 30]) {
    for (const dy of [4, 12, 20]) {
      grid.box(dx, dy, 17, dx + 6, dy + 6, 17, PAL.timberOak, MAT_BUCKET_MATTE);
      grid.box(dx + 2, dy + 2, 18, dx + 4, dy + 3, 18, PAL.agedBrass, MAT_BUCKET_METAL);
    }
  }

  grid.box(5, 31, 6, 38, 32, 15, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(5, 32, 6, 7, 37, 15, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(36, 32, 6, 38, 37, 15, PAL.redCopper, MAT_BUCKET_METAL);
  for (const px of [10, 15, 20, 25, 30]) {
    grid.box(px, 33, 8, px + 1, 39, 13, PAL.agedBrass, MAT_BUCKET_METAL);
    grid.clear(px, 37, 10);
    grid.clear(px + 1, 37, 10);
  }
  grid.box(6, 35, 11, 41, 35, 11, PAL.steelGrey, MAT_BUCKET_METAL);
  grid.box(40, 34, 10, 42, 36, 12, PAL.darkIron, MAT_BUCKET_METAL);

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

export const ROTUNDA_AND_PREMISES_ENTRIES = Object.freeze(
  [
  (() => {
    const colliders = [
      makeAabbCollider(`${ROTUNDA_ID}_col_plinth`, ROTUNDA_ID, { x: -4.4, y: -2.6, z: -4.6 }, { x: 4.4, y: 0.28, z: 4.8 }, 0, false),
      makeAabbCollider(`${ROTUNDA_ID}_col_west_arc`, ROTUNDA_ID, { x: -4.0, y: 0.28, z: -3.8 }, { x: -1.1, y: 7.5, z: 3.8 }, 0, false),
      makeAabbCollider(`${ROTUNDA_ID}_col_east_arc`, ROTUNDA_ID, { x: 1.1, y: 0.28, z: -3.8 }, { x: 4.0, y: 7.5, z: 3.8 }, 0, false),
    ];
    const floors = [
      makeSurfaceSpan(1, 401, 0, 0.04, 0.28, 17),
      makeSurfaceSpan(2, 401, 1, 3.52, 3.76, 17),
    ];
    const portals = [
      {
        id: `${ROTUNDA_ID}_portal_portico`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: 0, y: 1.6, z: 4.2 },
        normal: { x: 0, y: 0, z: 1 },
        width: 1.92,
        height: 2.64,
        thresholdY: 0.28,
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
        min: { x: -5.04, y: -2.6, z: -5.28 },
        max: { x: 5.04, y: 8.92, z: 5.28 },
      },
      colliders,
      interactionSockets: [
        makeInteractionSocket({
          id: `${ROTUNDA_ID}_sock_orrery_console`,
          entityId: ROTUNDA_ID,
          floorId: 0,
          actionId: 'align_grand_planetary_orrery',
          approachPos: { x: 0, y: 0.28, z: 4.8 },
          contactPos: { x: 0, y: 0.28, z: 4.0 },
          exitPos: { x: 0, y: 0.28, z: 5.0 },
        }),
      ],
      budget: {
        category: 'building',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 320,
        declaredPrimitives: 250,
        maxVertices: 24000,
        declaredVertices: 13500,
        maxDrawCalls: 6,
        declaredDrawCalls: 3,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal', 'mat_c4_cw_emissive'],
        instanced: false,
        voxelSizeMeters: 0.12,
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
              center: { x: 0, y: 2.6, z: -0.4 },
              halfExtents: { x: 3.1, y: 2.3, z: 3.1 },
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
          voxelSize: 0.12,
          stories: 2,
          windowStyle: 'arched_brass',
        }),
      buildVisual: (ctx = {}) => buildGrandBrassOrreryRotunda(ctx),
    });
  })(),

  (() => {
    const colliders = [
      makeAabbCollider(`${TINKER_SHOP_ID}_col_plinth`, TINKER_SHOP_ID, { x: -3.8, y: -2.2, z: -3.4 }, { x: 3.8, y: 0.22, z: 3.2 }, 0, false),
      makeAabbCollider(`${TINKER_SHOP_ID}_col_sunroom`, TINKER_SHOP_ID, { x: 1.3, y: 0.22, z: -1.8 }, { x: 3.7, y: 4.2, z: 1.8 }, 0, false),
    ];
    const floors = [
      makeSurfaceSpan(1, 402, 0, 0.0, 0.22, 17),
      makeSurfaceSpan(2, 402, 1, 2.97, 3.19, 17),
    ];
    const portals = [
      {
        id: `${TINKER_SHOP_ID}_portal_front_door`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: -0.66, y: 1.485, z: 2.0 },
        normal: { x: 0, y: 0, z: 1 },
        width: 1.76,
        height: 2.53,
        thresholdY: 0.22,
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
          approachPos: { x: -2.4, y: 0.22, z: 3.1 },
          contactPos: { x: -2.4, y: 0.22, z: 2.4 },
          exitPos: { x: -2.4, y: 0.22, z: 3.3 },
        }),
      ],
      budget: {
        category: 'building',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 320,
        declaredPrimitives: 225,
        maxVertices: 24000,
        declaredVertices: 13500,
        maxDrawCalls: 6,
        declaredDrawCalls: 3,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal', 'mat_c4_cw_emissive'],
        instanced: false,
        voxelSizeMeters: 0.11,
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
        doorClearWidthM: 1.76,
        doorClearHeightM: 2.53,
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
  ].map(upgradeOrreryEntry)
);

export const PRECISION_FURNISHING_ENTRIES = Object.freeze(
  [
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
        min: { x: -0.792, y: 0, z: -0.396 },
        max: { x: 0.792, y: 1.296, z: 0.396 },
      },
      colliders: [col],
      interactionSockets: [sock],
      budget: {
        category: 'furnishing',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 96,
        declaredPrimitives: 68,
        maxVertices: 4800,
        declaredVertices: 4200,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.036,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe,
      furnishingMeta: {
        functionalSlotType: 'workbench_anvil',
        footprintW: 2,
        footprintD: 1,
        heightM: 1.296,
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
          heightM: 1.296,
          voxelSize: 0.036,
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
        min: { x: -0.792, y: 0, z: -0.396 },
        max: { x: 0.792, y: 1.44, z: 0.396 },
      },
      colliders: [col],
      interactionSockets: [sock],
      budget: {
        category: 'furnishing',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 96,
        declaredPrimitives: 68,
        maxVertices: 4800,
        declaredVertices: 4200,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.036,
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
          voxelSize: 0.036,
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
  ].map(upgradeOrreryEntry)
);
