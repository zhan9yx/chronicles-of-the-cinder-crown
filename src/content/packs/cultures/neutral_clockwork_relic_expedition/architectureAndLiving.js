/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/architectureAndLiving.js
 * Clockwork Relic Engineering Society (`neutral_clockwork_relic_expedition`) cultural
 * buildings (`ArchitecturalMassingAndDecayBase`), interior furnishings (`PlaceableInteriorFurnishingBase`),
 * and expedition tea-break culinary dishes (`MonsterCulinaryIngredientAndDishBase`).
 */

import {
  ArchitecturalMassingAndDecayBase,
  PlaceableInteriorFurnishingBase,
  MonsterCulinaryIngredientAndDishBase,
  PROSPERITY_STATES,
  normalizeProsperityState,
} from '../../../../registry/PolymorphicBaseClasses.js';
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
  masonryCourseColor,
} from './voxelMesher.js';

/* ============================================================================
 * 1A. Skylight Copper-Truss Drafting Hall (`T_junction`, `bounds.min.y = -2.5`)
 * ========================================================================== */
function buildSkylightTrussDraftingHall(ctx = {}) {
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  // 44x41x44 @ 0.25m -> X: [-5.5, 5.5], Y: [-2.5, 7.75], Z: [-5.5, 5.5]
  // vy = 0 is y = -2.5m; ground y = 0.0m is vy = 10.
  const grid = new ClockworkVoxelGrid(44, 41, 44, 0.25);

  const stoneFn = (vx, vy, vz) =>
    masonryCourseColor(vx, vy, vz, PAL.plinthStoneA, PAL.plinthStoneB);
  const wallFn = (vx, vy, vz) =>
    masonryCourseColor(vx, vy, vz, PAL.ashlarPrimary, PAL.brickPrimary);

  // 1. T-Junction Submerged Foundation Plinth Skirt (vy = 0..11 -> y = -2.5m .. +0.5m)
  // Front transverse hall: vx = 4..39, vz = 22..37; Rear intersecting stem wing: vx = 13..30, vz = 5..24
  grid.box(4, 0, 22, 39, 11, 37, stoneFn, MAT_BUCKET_MATTE);
  grid.box(13, 0, 5, 30, 11, 24, stoneFn, MAT_BUCKET_MATTE);
  // Front stone entry steps (vx = 18..25 -> 2.0m wide)
  grid.box(18, 10, 38, 25, 11, 39, PAL.plinthQuoin, MAT_BUCKET_MATTE);

  // 2. T-Junction Brick-and-Ashlar Walls & Interior Floor (vy = 12..25)
  grid.box(5, 12, 23, 38, 24, 36, wallFn, MAT_BUCKET_MATTE);
  grid.box(7, 12, 25, 36, 24, 34, 0);
  grid.box(14, 12, 6, 29, 27, 25, wallFn, MAT_BUCKET_MATTE);
  grid.box(16, 12, 8, 27, 27, 25, 0);

  // Red-copper corner pilasters & riveted wall belt bands
  for (const [px, pz] of [[5, 23], [38, 23], [5, 36], [38, 36], [14, 6], [29, 6]]) {
    grid.box(px, 12, pz, px, 25, pz, PAL.redCopper, MAT_BUCKET_METAL);
  }
  grid.box(5, 19, 23, 38, 19, 36, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(7, 19, 25, 36, 19, 34, 0);

  // Carve main front arched entrance doorway (+Z, vx = 19..25 -> 7 voxels = 1.75m clear width >= 1.4m!)
  grid.box(19, 12, 34, 25, 21, 37, 0);
  grid.box(18, 22, 36, 26, 22, 37, PAL.agedBrass, MAT_BUCKET_METAL);

  // Decorative exterior `stepped_octagonal_cogwheel` gable crest above front portal
  grid.steppedOctagonalCogwheel({
    cu: 22,
    cv: 27,
    w0: 36,
    w1: 37,
    radiusVox: 3,
    plane: 'xy',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
  });

  // Glowing drafting studio windows along front and rear wings
  const winMat = state === PROSPERITY_STATES.RUINED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
  const winCol = state === PROSPERITY_STATES.RUINED ? PAL.darkIron : PAL.warmGlow;
  for (const wx of [9, 13, 29, 33]) {
    grid.box(wx, 15, 36, wx + 1, 21, 36, winCol, winMat);
  }
  for (const wz of [10, 16]) {
    grid.box(14, 15, wz, 14, 22, wz + 2, winCol, winMat);
    grid.box(29, 15, wz, 29, 22, wz + 2, winCol, winMat);
  }

  // 3. Folded Copper-Truss Mansard Roofs with Luminous Glass Skylight Strips (vy = 25..37)
  for (let step = 0; step <= 6; step += 1) {
    const vy = 25 + step;
    const isSkylight = step >= 2 && step <= 4 && state !== PROSPERITY_STATES.RUINED;
    const roofCol = isSkylight ? PAL.skylightGlass : ((step & 1) === 0 ? PAL.slateRoofA : PAL.slateRoofB);
    const roofMat = isSkylight ? MAT_BUCKET_EMISSIVE : MAT_BUCKET_MATTE;
    grid.box(4 + step, vy, 22 + step, 39 - step, vy, 37 - step, roofCol, roofMat);
    // Copper truss ribs every 5 voxels
    for (let rx = 6; rx <= 37; rx += 6) {
      if (rx >= 4 + step && rx <= 39 - step) {
        grid.box(rx, vy, 22 + step, rx, vy, 37 - step, PAL.redCopper, MAT_BUCKET_METAL);
      }
    }
  }
  // Higher intersecting rear stem folded skylight roof (vy = 28..36)
  for (let step = 0; step <= 6; step += 1) {
    const vy = 28 + step;
    const isSkylight = step >= 2 && step <= 4 && state !== PROSPERITY_STATES.RUINED;
    const roofCol = isSkylight ? PAL.skylightGlass : PAL.slateRoofA;
    const roofMat = isSkylight ? MAT_BUCKET_EMISSIVE : MAT_BUCKET_MATTE;
    grid.box(13 + step, vy, 5, 30 - step, vy, 25, roofCol, roofMat);
  }
  // Brass lightning-rod escapement ridge crest
  grid.box(21, 35, 6, 22, 39, 7, PAL.agedBrass, MAT_BUCKET_METAL);

  if (state === PROSPERITY_STATES.RUINED) {
    grid.box(28, 22, 26, 42, 40, 40, 0);
  }

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_bld_skylight_truss_drafting_hall', grid, ctx, {
    yOffset: -2.5,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 1B. Pendulum Chronometer Bellhouse & Horology Shop (`turret_gable`, `bounds.min.y = -2.5`)
 * ========================================================================== */
function buildPendulumChronometerBellhouse(ctx = {}) {
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  // 40x55x36 @ 0.25m -> X: [-5.0, 5.0], Y: [-2.5, 11.25], Z: [-4.5, 4.5]
  // vy = 0 is y = -2.5m; ground y = 0.0m is vy = 10.
  const grid = new ClockworkVoxelGrid(40, 55, 36, 0.25);

  const stoneFn = (vx, vy, vz) =>
    masonryCourseColor(vx, vy, vz, PAL.plinthStoneA, PAL.plinthStoneB);
  const wallFn = (vx, vy, vz) =>
    masonryCourseColor(vx, vy, vz, PAL.ashlarPrimary, PAL.ashlarSecondary);

  // 1. Submerged Foundation Plinth for Main Gabled Horology Shop + Octagonal Clock Turret (vy = 0..11)
  grid.box(4, 0, 8, 26, 11, 27, stoneFn, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(29.5, 18.5, 0, 12, 7, stoneFn, MAT_BUCKET_MATTE);
  grid.box(12, 10, 28, 18, 11, 29, PAL.plinthQuoin, MAT_BUCKET_MATTE);

  // 2. Main Horology Workshop Wing (vx = 5..25, vz = 9..26, vy = 12..25)
  grid.box(5, 12, 9, 25, 25, 26, wallFn, MAT_BUCKET_MATTE);
  grid.box(7, 12, 11, 23, 25, 24, 0);
  // Carve workshop front doorway (+Z, vx = 12..17 -> 6 voxels = 1.5m clear width >= 1.4m!)
  grid.box(12, 12, 24, 17, 20, 27, 0);
  grid.box(11, 21, 26, 18, 21, 27, PAL.redCopper, MAT_BUCKET_METAL);

  // Workshop pitched slate roof with copper ridge (vy = 26..33)
  for (let step = 0; step <= 7; step += 1) {
    grid.box(4, 26 + step, 8 + step, 25, 26 + step, 27 - step, (step & 1) ? PAL.slateRoofA : PAL.slateRoofB, MAT_BUCKET_MATTE);
  }
  grid.box(4, 33, 17, 25, 34, 18, PAL.redCopper, MAT_BUCKET_METAL);

  // 3. Asymmetric Stepped Octagonal Chronometer Bell-Turret (`turret_gable`, cx = 29.5, cz = 18.5, vy = 13..54)
  grid.octagonalPrismY(29.5, 18.5, 13, 44, 6, (vx, vy, vz) =>
    ((vy % 8 === 0) ? PAL.brickPrimary : wallFn(vx, vy, vz)),
    MAT_BUCKET_MATTE
  );
  // Tall vertical glazed pendulum-inspection slot on front (+Z) face with glowing brass pendulum bob
  const glowMat = state === PROSPERITY_STATES.RUINED ? MAT_BUCKET_MATTE : MAT_BUCKET_EMISSIVE;
  grid.box(29, 17, 24, 30, 31, 25, state === PROSPERITY_STATES.RUINED ? PAL.darkIron : PAL.skylightGlass, glowMat);
  grid.box(29, 19, 24, 30, 21, 25, PAL.agedBrass, MAT_BUCKET_METAL);

  // Exterior Stepped Octagonal Cogwheel Clock Dial (`stepped_octagonal_cogwheel`) at vy = 37
  grid.steppedOctagonalCogwheel({
    cu: 29.5,
    cv: 37.5,
    w0: 25,
    w1: 25,
    radiusVox: 4,
    plane: 'xy',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });
  if (state !== PROSPERITY_STATES.RUINED) {
    grid.box(29, 37, 25, 30, 40, 25, PAL.warmGlow, MAT_BUCKET_EMISSIVE);
  }

  // Open belfry brass bell lantern & stepped octagonal copper spire (vy = 45..54)
  grid.octagonalPrismY(29.5, 18.5, 45, 45, 7, PAL.redCopper, MAT_BUCKET_METAL);
  for (const [bx, bz] of [[25, 15], [34, 15], [25, 22], [34, 22]]) {
    grid.box(bx, 46, bz, bx, 49, bz, PAL.redCopper, MAT_BUCKET_METAL);
  }
  // Hanging brass chronometer chime bell inside belfry
  grid.box(28, 47, 17, 31, 49, 20, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.octagonalPrismY(29.5, 18.5, 50, 50, 6, PAL.slateRoofA, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(29.5, 18.5, 51, 51, 4, PAL.redCopper, MAT_BUCKET_METAL);
  grid.octagonalPrismY(29.5, 18.5, 52, 52, 2, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(29, 53, 18, 30, 54, 19, PAL.agedBrass, MAT_BUCKET_METAL);

  if (state === PROSPERITY_STATES.RUINED) {
    grid.box(4, 27, 18, 16, 35, 29, 0);
  }

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_bld_pendulum_chronometer_bellhouse', grid, ctx, {
    yOffset: -2.5,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 2A. Pulley Tilt-Adjustable Drafting Workbench (`workbench_anvil`, 3x1, `bounds.min.y = 0`)
 * ========================================================================== */
function buildPulleyTiltDraftingWorkbench(ctx = {}) {
  // 28x20x12 @ 0.08m -> X: [-1.12, 1.12], Y: [0.0, 1.60], Z: [-0.48, 0.48]
  const grid = new ClockworkVoxelGrid(28, 20, 12, 0.08);

  // Heavy dark-iron & walnut trestle legs grounded at vy = 0
  for (const lx of [2, 24]) {
    grid.box(lx, 0, 2, lx + 1, 10, 9, PAL.timberDark, MAT_BUCKET_MATTE);
    grid.box(lx, 0, 1, lx + 1, 1, 10, PAL.darkIron, MAT_BUCKET_METAL);
  }
  // Lower blueprint scroll shelf & stretcher beam
  grid.box(3, 3, 4, 24, 4, 7, PAL.timberWarm, MAT_BUCKET_MATTE);
  grid.box(6, 5, 5, 15, 5, 6, PAL.porcelainCream, MAT_BUCKET_MATTE);

  // Horizontal base tabletop frame at vy = 10
  grid.box(2, 10, 2, 25, 10, 9, PAL.timberDark, MAT_BUCKET_MATTE);

  // Tilted Drafting Board rising from front (+Z, vy = 11) toward rear (-Z, vy = 14)
  for (let vz = 2; vz <= 9; vz += 1) {
    const tiltVy = 11 + Math.floor((9 - vz) * 0.45);
    grid.box(3, tiltVy, vz, 24, tiltVy, vz, PAL.timberWarm, MAT_BUCKET_MATTE);
    if (vz >= 3 && vz <= 8) {
      // Pinned blueprint parchment & brass T-square ruler on inclined board
      grid.box(6, tiltVy + 1, vz, 21, tiltVy + 1, vz, PAL.porcelainCream, MAT_BUCKET_MATTE);
    }
  }
  grid.box(11, 13, 3, 12, 15, 8, PAL.agedBrass, MAT_BUCKET_METAL);

  // Side Stepped Octagonal Cogwheel Tilt-Gear (`stepped_octagonal_cogwheel`) & Overhead Counterweight Pulley Frame
  grid.steppedOctagonalCogwheel({
    cu: 10,
    cv: 6,
    w0: 1,
    w1: 1,
    radiusVox: 2,
    plane: 'yz',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });
  grid.box(3, 11, 2, 3, 18, 2, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(24, 11, 2, 24, 18, 2, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(3, 18, 2, 24, 19, 3, PAL.redCopper, MAT_BUCKET_METAL);
  // Hanging brass drafting lamp & counterweight
  grid.box(14, 16, 3, 15, 17, 4, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(22, 13, 2, 23, 17, 2, PAL.darkIron, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_furn_pulley_tilt_drafting_workbench', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 2B. Red-Copper Relic Specimen Glass Vitrine (`display_shelf`, 2x1, `bounds.min.y = 0`)
 * ========================================================================== */
function buildRelicSpecimenGlassVitrine(ctx = {}) {
  // 20x24x10 @ 0.08m -> X: [-0.80, 0.80], Y: [0.0, 1.92], Z: [-0.40, 0.40]
  const grid = new ClockworkVoxelGrid(20, 24, 10, 0.08);

  // Grounded walnut & riveted red-copper base cabinet (vy = 0..7)
  grid.box(1, 0, 1, 18, 7, 8, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(1, 0, 1, 2, 7, 8, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(17, 0, 1, 18, 7, 8, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(5, 3, 8, 8, 4, 8, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(11, 3, 8, 14, 4, 8, PAL.agedBrass, MAT_BUCKET_METAL);

  // Red-Copper Vitrine Corner Mullions, Glass Back/Shelves & Pediment Crest (vy = 8..23)
  for (const [cx, cz] of [[1, 1], [18, 1], [1, 8], [18, 8]]) {
    grid.box(cx, 8, cz, cx, 21, cz, PAL.redCopper, MAT_BUCKET_METAL);
  }
  grid.box(2, 8, 1, 17, 20, 1, PAL.skylightGlass, MAT_BUCKET_MATTE);
  // Two interior display shelves at vy = 13 and vy = 17
  grid.box(1, 13, 1, 18, 13, 8, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(1, 17, 1, 18, 17, 8, PAL.redCopper, MAT_BUCKET_METAL);

  // Displayed ancient clockwork gear specimens inside vitrine
  grid.box(5, 8, 4, 7, 11, 5, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(12, 8, 4, 14, 10, 5, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(6, 14, 4, 8, 16, 5, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(12, 14, 4, 13, 15, 5, PAL.aetherAmber, MAT_BUCKET_METAL);

  // Crown cornice with miniature stepped gear crest
  grid.box(1, 21, 1, 18, 22, 8, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(7, 22, 7, 12, 23, 8, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_furn_relic_specimen_glass_vitrine', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 5A. Siphon Copper Spiced Coffee & Gear-Biscuit Set (`dish_tableware`, `declaredDrawCalls: 1`)
 * ========================================================================== */
function buildSiphonCopperSpicedCoffeeSet(ctx = {}) {
  // 16x14x12 @ 0.04m -> X: [-0.32, 0.32], Y: [0.0, 0.56], Z: [-0.24, 0.24]
  const grid = new ClockworkVoxelGrid(16, 14, 12, 0.04);

  // 1. Grounded Brass-Trimmed Walnut Serving Tray at vy = 0..1
  grid.box(1, 0, 1, 14, 0, 10, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(1, 1, 1, 14, 1, 1, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.box(1, 1, 10, 14, 1, 10, PAL.agedBrass, MAT_BUCKET_MATTE);

  // 2. Red-Copper Vacuum Siphon Brewer Stand, Spirit Burner, Lower & Upper Chambers (vx = 3..7, vz = 3..7)
  grid.box(3, 1, 4, 7, 2, 7, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.set(5, 2, 6, PAL.warmGlow, MAT_BUCKET_MATTE);
  // Support pillar
  grid.box(3, 2, 5, 3, 11, 5, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.box(3, 6, 5, 6, 6, 6, PAL.redCopper, MAT_BUCKET_MATTE);
  // Lower coffee carafe & upper infusion bulb (stepped prism)
  grid.box(4, 3, 4, 6, 5, 7, 0x3b2316, MAT_BUCKET_MATTE);
  grid.box(4, 7, 4, 6, 11, 7, PAL.skylightGlass, MAT_BUCKET_MATTE);
  grid.box(4, 12, 5, 6, 13, 6, PAL.redCopper, MAT_BUCKET_MATTE);

  // 3. Porcelain Demitasse Cup & Plate of Gear-Stamped Butter Biscuits (vx = 9..13)
  grid.box(9, 1, 3, 11, 3, 5, PAL.porcelainCream, MAT_BUCKET_MATTE);
  grid.set(10, 3, 4, 0x3b2316, MAT_BUCKET_MATTE);
  grid.box(9, 1, 7, 13, 1, 9, PAL.porcelainCream, MAT_BUCKET_MATTE);
  // Golden shortbread gear-embossed biscuits
  grid.box(10, 2, 7, 12, 3, 8, 0xd4a04a, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_dish_siphon_copper_spiced_coffee_set', grid, ctx, {
    yOffset: 0,
    maxBuckets: 1,
    materialKeys: { matte: 'mat_c3_cw_tableware_single' },
  });
}

/* ============================================================================
 * 5B. Expedition Copper-Tin Braised Beef Pie (`dish_tableware`, `declaredDrawCalls: 1`)
 * ========================================================================== */
function buildExpeditionTinBraisedBeefPie(ctx = {}) {
  // 14x10x12 @ 0.04m -> X: [-0.28, 0.28], Y: [0.0, 0.40], Z: [-0.24, 0.24]
  const grid = new ClockworkVoxelGrid(14, 10, 12, 0.04);

  // 1. Double-Walled Insulated Red-Copper Expedition Mess Tin grounded at vy = 0..4
  grid.box(2, 0, 3, 11, 4, 9, PAL.redCopper, MAT_BUCKET_MATTE);
  // Brass toggle latches on front
  grid.box(4, 2, 10, 5, 3, 10, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.box(8, 2, 10, 9, 3, 10, PAL.agedBrass, MAT_BUCKET_MATTE);

  // 2. Golden Lattice-Crust Braised Beef & Herb Pie nestled inside the copper tin (vy = 3..6)
  grid.box(3, 3, 4, 10, 5, 8, 0x5c331e, MAT_BUCKET_MATTE);
  grid.box(3, 5, 4, 10, 6, 8, (vx, _vy, vz) =>
    (((vx + vz) & 1) === 0 ? 0xd99f43 : 0xb8762e),
    MAT_BUCKET_MATTE
  );

  // 3. Hinged Open Copper Lid propped at the rear (-Z, vz = 2, vy = 4..9)
  grid.box(2, 4, 2, 11, 9, 2, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.box(5, 9, 2, 8, 9, 2, PAL.agedBrass, MAT_BUCKET_MATTE);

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

export const ARCHITECTURE_ENTRIES = Object.freeze([
  (() => {
    const colliders = [
      makeAabbCollider(`${DRAFTING_HALL_ID}_col_plinth`, DRAFTING_HALL_ID, { x: -5.2, y: -2.5, z: -5.2 }, { x: 5.2, y: 0.5, z: 4.5 }, 0, false),
      makeAabbCollider(`${DRAFTING_HALL_ID}_col_left_wing`, DRAFTING_HALL_ID, { x: -4.8, y: 0.5, z: 0.5 }, { x: -1.0, y: 4.5, z: 4.0 }, 0, false),
      makeAabbCollider(`${DRAFTING_HALL_ID}_col_right_wing`, DRAFTING_HALL_ID, { x: 1.0, y: 0.5, z: 0.5 }, { x: 4.8, y: 4.5, z: 4.0 }, 0, false),
    ];
    const floors = [
      makeSurfaceSpan(1, 301, 0, 0.25, 0.5, 17),
      makeSurfaceSpan(2, 301, 1, 3.25, 3.5, 17),
    ];
    const portals = [
      {
        id: `${DRAFTING_HALL_ID}_portal_front`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: 0, y: 1.75, z: 3.75 },
        normal: { x: 0, y: 0, z: 1 },
        width: 1.75,
        height: 2.5,
        thresholdY: 0.5,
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
        min: { x: -5.5, y: -2.5, z: -5.5 },
        max: { x: 5.5, y: 7.75, z: 5.5 },
      },
      colliders,
      interactionSockets: [
        makeInteractionSocket({
          id: `${DRAFTING_HALL_ID}_sock_entry`,
          entityId: DRAFTING_HALL_ID,
          floorId: 0,
          actionId: 'enter_drafting_hall',
          approachPos: { x: 0, y: 0.5, z: 4.8 },
          contactPos: { x: 0, y: 0.5, z: 3.9 },
          exitPos: { x: 0, y: 0.5, z: 5.0 },
        }),
      ],
      budget: {
        category: 'building',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 320,
        declaredPrimitives: 230,
        maxVertices: 24000,
        declaredVertices: 15000,
        maxDrawCalls: 6,
        declaredDrawCalls: 3,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal', 'mat_c3_cw_emissive'],
        instanced: false,
        voxelSizeMeters: 0.25,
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
        doorClearWidthM: 1.75,
        doorClearHeightM: 2.5,
        floors,
        colliders,
        portals,
        rooms: [
          {
            roomId: 1,
            floorId: 0,
            bounds: {
              center: { x: 0, y: 2.0, z: 0 },
              halfExtents: { x: 4.2, y: 1.8, z: 4.2 },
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
          voxelSize: 0.25,
          primaryWidthM: 8.8,
          primaryDepthM: 7.2,
          foundationSkirtDepthM: 2.5,
        }),
      buildVisual: (ctx = {}) => buildSkylightTrussDraftingHall(ctx),
    });
  })(),

  (() => {
    const colliders = [
      makeAabbCollider(`${BELLHOUSE_ID}_col_plinth`, BELLHOUSE_ID, { x: -4.6, y: -2.5, z: -3.8 }, { x: 4.6, y: 0.5, z: 3.8 }, 0, false),
      makeAabbCollider(`${BELLHOUSE_ID}_col_turret`, BELLHOUSE_ID, { x: 1.2, y: 0.5, z: -2.2 }, { x: 4.4, y: 11.0, z: 2.2 }, 0, false),
    ];
    const floors = [
      makeSurfaceSpan(1, 302, 0, 0.25, 0.5, 17),
      makeSurfaceSpan(2, 302, 1, 3.25, 3.5, 17),
      makeSurfaceSpan(3, 302, 2, 8.5, 8.75, 1),
    ];
    const portals = [
      {
        id: `${BELLHOUSE_ID}_portal_shop_door`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: -1.25, y: 1.75, z: 2.25 },
        normal: { x: 0, y: 0, z: 1 },
        width: 1.5,
        height: 2.5,
        thresholdY: 0.5,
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
        min: { x: -5.0, y: -2.5, z: -4.5 },
        max: { x: 5.0, y: 11.25, z: 4.5 },
      },
      colliders,
      interactionSockets: [
        makeInteractionSocket({
          id: `${BELLHOUSE_ID}_sock_horology_door`,
          entityId: BELLHOUSE_ID,
          floorId: 0,
          actionId: 'enter_horology_bellhouse',
          approachPos: { x: -1.25, y: 0.5, z: 3.4 },
          contactPos: { x: -1.25, y: 0.5, z: 2.5 },
          exitPos: { x: -1.25, y: 0.5, z: 3.6 },
        }),
      ],
      budget: {
        category: 'building',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 320,
        declaredPrimitives: 245,
        maxVertices: 24000,
        declaredVertices: 15500,
        maxDrawCalls: 6,
        declaredDrawCalls: 3,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal', 'mat_c3_cw_emissive'],
        instanced: false,
        voxelSizeMeters: 0.25,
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
        doorClearWidthM: 1.5,
        doorClearHeightM: 2.5,
        floors,
        colliders,
        portals,
        rooms: [
          {
            roomId: 1,
            floorId: 0,
            bounds: {
              center: { x: -0.8, y: 2.0, z: 0 },
              halfExtents: { x: 3.6, y: 1.8, z: 2.8 },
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
          voxelSize: 0.25,
          primaryWidthM: 8.2,
          primaryDepthM: 6.4,
          foundationSkirtDepthM: 2.5,
        }),
      buildVisual: (ctx = {}) => buildPendulumChronometerBellhouse(ctx),
    });
  })(),
]);

const WORKBENCH_ID = 'c3_cw_furn_pulley_tilt_drafting_workbench';
const VITRINE_ID = 'c3_cw_furn_relic_specimen_glass_vitrine';

export const FURNISHING_ENTRIES = Object.freeze([
  (() => {
    const col = makeAabbCollider(
      `${WORKBENCH_ID}_col_0`,
      WORKBENCH_ID,
      { x: -1.1, y: 0, z: -0.45 },
      { x: 1.1, y: 1.55, z: 0.45 },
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
        min: { x: -1.12, y: 0, z: -0.48 },
        max: { x: 1.12, y: 1.6, z: 0.48 },
      },
      colliders: [col],
      interactionSockets: [sock],
      budget: {
        category: 'furnishing',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 96,
        declaredPrimitives: 68,
        maxVertices: 4800,
        declaredVertices: 2800,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.08,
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
          voxelSize: 0.08,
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
      { x: -0.78, y: 0, z: -0.38 },
      { x: 0.78, y: 1.92, z: 0.38 },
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
        min: { x: -0.8, y: 0, z: -0.4 },
        max: { x: 0.8, y: 1.92, z: 0.4 },
      },
      colliders: [col],
      interactionSockets: [sock],
      budget: {
        category: 'furnishing',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 96,
        declaredPrimitives: 62,
        maxVertices: 4800,
        declaredVertices: 2600,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.08,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe,
      furnishingMeta: {
        functionalSlotType: 'display_shelf',
        footprintW: 2,
        footprintD: 1,
        heightM: 1.92,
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
          heightM: 1.92,
          voxelSize: 0.08,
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
]);

const COFFEE_DISH_ID = 'c3_cw_dish_siphon_copper_spiced_coffee_set';
const PIE_DISH_ID = 'c3_cw_dish_expedition_tin_braised_beef_pie';

export const CULINARY_ENTRIES = Object.freeze([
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
      min: { x: -0.32, y: 0, z: -0.24 },
      max: { x: 0.32, y: 0.56, z: 0.24 },
    },
    colliders: [
      makeAabbCollider(`${COFFEE_DISH_ID}_col_0`, COFFEE_DISH_ID, { x: -0.3, y: 0, z: -0.22 }, { x: 0.3, y: 0.54, z: 0.22 }, 0, true),
    ],
    budget: {
      category: 'dish_tableware',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 48,
      declaredPrimitives: 34,
      maxVertices: 2400,
      declaredVertices: 1400,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['mat_c3_cw_tableware_single'],
      instanced: false,
      voxelSizeMeters: 0.04,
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
      min: { x: -0.28, y: 0, z: -0.24 },
      max: { x: 0.28, y: 0.4, z: 0.24 },
    },
    colliders: [
      makeAabbCollider(`${PIE_DISH_ID}_col_0`, PIE_DISH_ID, { x: -0.26, y: 0, z: -0.22 }, { x: 0.26, y: 0.38, z: 0.22 }, 0, true),
    ],
    budget: {
      category: 'dish_tableware',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 48,
      declaredPrimitives: 28,
      maxVertices: 2400,
      declaredVertices: 1200,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['mat_c3_cw_tableware_single'],
      instanced: false,
      voxelSizeMeters: 0.04,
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
]);
