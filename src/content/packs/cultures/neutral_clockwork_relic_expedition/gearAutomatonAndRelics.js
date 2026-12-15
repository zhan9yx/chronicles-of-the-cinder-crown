/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/gearAutomatonAndRelics.js
 * V2 Sculpted Clockwork Relic Engineering Society (`neutral_clockwork_relic_expedition`)
 * cultural garments (`garment`), artificer crossbow & portative reed organ (`weapon_tool`),
 * clockwork survey automaton (`creature`, `ac: 17`), and S-rank perpetual escapement relic (`relic`).
 */

import {
  ArticulatedCreatureSculptBase,
  IsekaiRelicAndGuildArtifactBase,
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
  makeSocketTransform,
  shadeColorHex,
} from './voxelMesher.js';

export class ClockworkCulturalArtifact extends IsekaiRelicAndGuildArtifactBase {
  constructor(config = {}) {
    super(config);
    this.polityId = 'neutral_clockwork_relic_expedition';
    this.garmentMeta = config.garmentMeta || null;
    this.attachmentProfile = config.attachmentProfile || null;
  }
}

export class ClockworkConstructSculpt extends ArticulatedCreatureSculptBase {
  constructor(config = {}) {
    super(config);
    this.polityId = 'neutral_clockwork_relic_expedition';
    this.creatureMeta = config.creatureMeta || null;
  }
}

/* ============================================================================
 * 3A. Artificer Brass-Buckle Multi-Pocket Vest (`upper_outfit`, `voxelSizeMeters = 0.024`)
 * ========================================================================== */
function buildArtificerBrassBuckleVest(ctx = {}) {
  // 22x26x14 @ 0.024m -> X: 0.360m (-0.18..0.18), Y: 0.600m (> 0.3m!), Z: 0.336m (-0.168..0.168)
  const grid = new ClockworkVoxelGrid(22, 26, 14, 0.024, { maxBuckets: 2 });

  // 1-voxel-thin notched waistcoat front tails (`sculptThinMembrane`, vy = 0..4)
  grid.sculptThinMembrane(
    { x: 4, y: 0, z: 10 },
    { x: 9, y: 4, z: 10 },
    { x: 4, y: 4, z: 10 },
    { color: PAL.clothCanvas, edgeColor: PAL.leatherUmber, matKey: 'matte', thickness: 1, steps: 8 }
  );
  grid.sculptThinMembrane(
    { x: 17, y: 0, z: 10 },
    { x: 12, y: 4, z: 10 },
    { x: 17, y: 4, z: 10 },
    { color: PAL.clothCanvas, edgeColor: PAL.leatherUmber, matKey: 'matte', thickness: 1, steps: 8 }
  );

  // Tailored waxed-canvas waistcoat shell (vy = 3..20) with hollow anti-clipping torso channel
  grid.octagonalPrismY(10.5, 6.5, 3, 20, 7, PAL.clothCanvas, MAT_BUCKET_MATTE);
  grid.box(6, 3, 4, 15, 21, 9, 0);

  // Saddle-leather shoulder yokes, high collar & notched front lapels (vy = 15..24)
  grid.box(4, 20, 3, 7, 24, 10, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.box(14, 20, 3, 17, 24, 10, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.box(6, 21, 3, 15, 24, 4, PAL.leatherDark, MAT_BUCKET_MATTE);
  grid.box(6, 14, 10, 8, 21, 11, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.box(13, 14, 10, 15, 21, 11, PAL.leatherUmber, MAT_BUCKET_MATTE);

  // Double-breasted red-copper & brass gear buckles + pocket-watch chain + drafting pen pockets
  for (const by of [5, 9, 13]) {
    grid.set(9, by, 11, PAL.redCopper, MAT_BUCKET_METAL);
    grid.set(12, by, 11, PAL.agedBrass, MAT_BUCKET_METAL);
  }
  grid.box(4, 5, 10, 7, 10, 11, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.box(14, 5, 10, 17, 10, 11, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.box(5, 10, 11, 6, 12, 11, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(15, 10, 11, 16, 13, 11, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(6, 8, 11, 9, 9, 11, PAL.brightGold, MAT_BUCKET_METAL);

  // Rear cinch strap with brass take-up buckle
  grid.box(7, 7, 2, 14, 9, 3, PAL.leatherDark, MAT_BUCKET_MATTE);
  grid.box(10, 7, 1, 11, 9, 2, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_garment_artificer_brass_buckle_vest', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 3B. Vernier Caliper & Spanner Utility Toolbelt (`waist_ornament`, `voxelSizeMeters = 0.022`)
 * ========================================================================== */
function buildCaliperToolbeltHolster(ctx = {}) {
  // 24x18x16 @ 0.022m -> X: 0.484m (-0.242..0.242), Y: 0.374m (> 0.3m!), Z: 0.352m (-0.176..0.176)
  const grid = new ClockworkVoxelGrid(24, 18, 16, 0.022, { maxBuckets: 2 });

  // Left holster: tall saddle-leather vernier-caliper sheath grounded at vy = 0..16 (maxY = 0.374m > 0.3m!)
  grid.box(2, 0, 5, 4, 12, 10, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.box(2, 12, 6, 4, 16, 9, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(1, 15, 6, 4, 16, 8, PAL.agedBrass, MAT_BUCKET_METAL);

  // Right holster: hanging red-copper ratchet spanner & brass oil-canister pouch grounded at vy = 0..14
  grid.box(19, 0, 7, 21, 13, 9, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(19, 0, 5, 22, 3, 10, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(19, 6, 4, 21, 11, 7, PAL.leatherDark, MAT_BUCKET_MATTE);

  // 1-voxel-thin leather hip tool-apron flaps (`sculptThinMembrane`, vy = 2..9)
  grid.sculptThinMembrane(
    { x: 5, y: 2, z: 12 },
    { x: 8, y: 2, z: 12 },
    { x: 6, y: 9, z: 12 },
    { color: PAL.leatherDark, edgeColor: PAL.leatherUmber, matKey: 'matte', thickness: 1, steps: 8 }
  );
  grid.sculptThinMembrane(
    { x: 15, y: 2, z: 12 },
    { x: 18, y: 2, z: 12 },
    { x: 17, y: 9, z: 12 },
    { color: PAL.leatherDark, edgeColor: PAL.leatherUmber, matKey: 'matte', thickness: 1, steps: 8 }
  );

  // Main riveted saddle-leather waist belt ring (vy = 9..12)
  grid.octagonalPrismY(11.5, 7.5, 9, 12, 8, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.box(5, 9, 4, 18, 13, 11, 0);

  // Front stepped octagonal gear belt buckle & rear pleated parts pouch
  grid.steppedOctagonalCogwheel({
    cu: 11.5, cv: 10.5, w0: 12, w1: 13, radiusVox: 2, plane: 'xy',
    rimHex: PAL.agedBrass, toothHex: PAL.redCopper, matBucket: MAT_BUCKET_METAL, hollowSpokes: false,
  });
  grid.box(8, 5, 2, 15, 12, 3, PAL.leatherDark, MAT_BUCKET_MATTE);
  grid.box(11, 8, 1, 12, 10, 2, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_garment_caliper_toolbelt_holster', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 4A. Ratchet Repeating Heavy Crossbow (`weapon_tool`, `voxelSizeMeters = 0.019`)
 * ========================================================================== */
function buildRatchetRepeatingHeavyCrossbow(ctx = {}) {
  // 42x21x48 @ 0.019m -> X: 0.684m (-0.342..0.342), Y: 0.380m (> 0.3m!), Z: 0.798m (-0.399..0.399)
  const grid = new ClockworkVoxelGrid(42, 21, 48, 0.019, { maxBuckets: 2 });

  // Grounded carved walnut shoulder stock, trigger guard & forward iron foot-stirrup (vy = 0..8)
  grid.box(19, 0, 5, 22, 8, 13, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(20, 2, 15, 21, 8, 18, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(19, 0, 27, 22, 8, 32, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(17, 0, 40, 24, 8, 45, PAL.darkIron, MAT_BUCKET_METAL);
  grid.box(19, 2, 41, 22, 6, 43, 0);

  // Main walnut tiller stock & grooved red-copper flight track (vy = 8..11, vz = 4..40)
  grid.box(19, 8, 4, 22, 11, 40, PAL.timberWarm, MAT_BUCKET_MATTE);
  grid.box(19, 12, 12, 22, 12, 39, PAL.redCopper, MAT_BUCKET_METAL);

  // Top-Mounted Repeating Bolt Magazine Hopper & Brass Cover Plate (vy = 12..19 -> 0.380m > 0.3m!)
  grid.box(19, 12, 17, 22, 18, 30, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(18, 18, 17, 23, 19, 30, PAL.agedBrass, MAT_BUCKET_METAL);
  // Upright spare armor-piercing quarrel finial blade mounted on sight post (`sculptTaperedBlade`)
  grid.sculptTaperedBlade({
    cx: 20,
    cz: 40,
    yStart: 12,
    yTip: 19,
    baseHalfW: 1,
    edgeColor: PAL.porcelainCream,
    coreColor: PAL.steelGrey,
    fullerColor: PAL.darkIron,
    matKey: 'metal',
  });

  // Side Stepped Octagonal Cogwheel Ratchet Windlass (`stepped_octagonal_cogwheel`)
  grid.steppedOctagonalCogwheel({
    cu: 11,
    cv: 22,
    w0: 23,
    w1: 23,
    radiusVox: 3,
    plane: 'yz',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });

  // Clean 4-Tier Laminated Red-Copper & Tempered Steel Bow Prod Limbs (greedy-merged quads!) + Braided Steel Bowstring
  for (let tier = 0; tier < 4; tier += 1) {
    const dx0 = 1 + tier * 4;
    const dx1 = 4 + tier * 4;
    const sweepZ = 38 - tier * 2;
    grid.box(19 - dx1, 10, sweepZ, 19 - dx0, 11, sweepZ + 1, PAL.redCopper, MAT_BUCKET_METAL);
    grid.box(22 + dx0, 10, sweepZ, 22 + dx1, 11, sweepZ + 1, PAL.redCopper, MAT_BUCKET_METAL);
    grid.box(19 - dx1, 12, sweepZ, 19 - dx0, 12, sweepZ, PAL.steelGrey, MAT_BUCKET_METAL);
    grid.box(22 + dx0, 12, sweepZ, 22 + dx1, 12, sweepZ, PAL.steelGrey, MAT_BUCKET_METAL);
  }
  grid.box(3, 11, 31, 38, 11, 31, PAL.steelGrey, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_wep_ratchet_repeating_heavy_crossbow', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 4B. Brass-Reed Portative Bellows Organ (`weapon_tool`, `voxelSizeMeters = 0.020`)
 * ========================================================================== */
function buildBrassReedPortativeOrgan(ctx = {}) {
  // 28x28x16 @ 0.020m -> X: 0.52m (-0.26..0.26), Y: 0.54m (> 0.3m!), Z: 0.24m (-0.12..0.12)
  const grid = new ClockworkVoxelGrid(28, 28, 16, 0.020, { maxBuckets: 2 });

  // Turned brass claw feet & carved walnut windchest base (vy = 0..9)
  for (const [fx, fz] of [[3, 3], [22, 3], [3, 11], [22, 11]]) {
    grid.box(fx, 0, fz, fx + 2, 2, fz + 2, PAL.agedBrass, MAT_BUCKET_METAL);
  }
  grid.box(3, 2, 3, 24, 9, 13, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(1, 5, 7, 2, 8, 9, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(25, 5, 7, 26, 8, 9, PAL.agedBrass, MAT_BUCKET_METAL);

  // Left-hand multi-fold pleated leather bellows + walnut top paddle (vx = 3..10, vy = 9..16)
  for (let py = 9; py <= 15; py += 1) {
    const col = (py & 1) === 0 ? PAL.leatherUmber : PAL.clothCanvas;
    const inset = (py & 1) === 0 ? 0 : 1;
    grid.box(3 + inset, py, 4, 10 - inset, py, 12, col, MAT_BUCKET_MATTE);
  }
  grid.box(3, 16, 4, 10, 17, 12, PAL.timberWarm, MAT_BUCKET_MATTE);
  grid.box(5, 17, 7, 8, 18, 9, PAL.agedBrass, MAT_BUCKET_METAL);

  // Right-hand two-row ivory-and-ebony button keyboard manual (vx = 12..23, vz = 13..14)
  grid.box(12, 5, 13, 23, 7, 14, (vx, vy) => (((vx + vy) & 1) === 0 ? PAL.porcelainCream : PAL.darkIron), MAT_BUCKET_MATTE);

  // Ascending Rank of 9 Graduated Red-Copper & Brass Organ Pipes + Transverse Rack Brace (vy = 9..26)
  for (let i = 0; i < 9; i += 1) {
    const px = 12 + i;
    const pipeTop = 16 + Math.min(10, Math.round(i * 1.25));
    const col = (i & 1) === 0 ? PAL.redCopper : PAL.agedBrass;
    grid.box(px, 9, 6, px, pipeTop, 8, col, MAT_BUCKET_METAL);
    grid.set(px, 11, 9, PAL.darkIron, MAT_BUCKET_METAL);
  }
  grid.box(11, 15, 5, 22, 16, 9, PAL.redCopper, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_inst_brass_reed_portative_organ', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 6A. Ruin Clockwork Survey Automaton (`ArticulatedCreatureSculptBase`, `creature`, `ac: 17`, `voxelSizeMeters = 0.042`)
 * ========================================================================== */
function buildRuinClockworkSurveyAutomaton(ctx = {}) {
  // 28x44x24 @ 0.042m -> X: 0.924m (-0.462..0.462), Y: 1.806m (> 0.3m!), Z: 0.714m (-0.357..0.357)
  const grid = new ClockworkVoxelGrid(28, 44, 24, 0.042, { maxBuckets: 3 });

  // 1. Articulated Dark-Iron Sabaton Boots, Red-Copper Greaves & Brass Knee Hinges (vy = 0..16)
  for (const lx of [8, 16]) {
    grid.box(lx, 0, 9, lx + 3, 3, 15, PAL.darkIron, MAT_BUCKET_METAL);
    grid.box(lx, 3, 10, lx + 3, 16, 13, PAL.redCopper, MAT_BUCKET_METAL);
    grid.box(lx, 9, 13, lx + 3, 11, 14, PAL.agedBrass, MAT_BUCKET_METAL);
    grid.box(lx + 1, 4, 9, lx + 2, 14, 9, PAL.steelGrey, MAT_BUCKET_METAL);
  }

  // 2. Geared Pelvis & Riveted Octagonal Boiler-Chassis Torso (vy = 16..31)
  grid.box(8, 16, 9, 19, 19, 14, PAL.darkIron, MAT_BUCKET_METAL);
  grid.octagonalPrismY(13.5, 11.5, 19, 31, 6, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(9, 21, 17, 18, 29, 17, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(12, 23, 17, 15, 27, 18, PAL.aetherAmber, MAT_BUCKET_EMISSIVE);

  // Dorsal Stepped Octagonal Mainspring Cogwheel & Brass Wind-Up Key (`stepped_octagonal_cogwheel`)
  grid.box(12, 23, 4, 15, 26, 6, PAL.darkIron, MAT_BUCKET_METAL);
  grid.steppedOctagonalCogwheel({
    cu: 13.5,
    cv: 24.5,
    w0: 4,
    w1: 5,
    radiusVox: 5,
    plane: 'xy',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
  });
  grid.box(13, 24, 2, 14, 25, 4, PAL.brightGold, MAT_BUCKET_METAL);
  grid.box(11, 24, 2, 16, 25, 2, PAL.brightGold, MAT_BUCKET_METAL);

  // 3. Layered Brass Pauldrons, Right Vernier Caliper-Claw Arm & Left Survey Plumb-Staff Arm
  grid.box(3, 27, 9, 7, 32, 14, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(20, 27, 9, 24, 32, 14, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(4, 17, 10, 6, 27, 13, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(3, 13, 10, 4, 17, 15, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(6, 13, 10, 7, 17, 15, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(21, 18, 10, 23, 27, 16, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(22, 0, 16, 23, 38, 17, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(21, 18, 15, 24, 20, 18, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(21, 38, 15, 24, 41, 18, PAL.skylightGlass, MAT_BUCKET_EMISSIVE);

  // 4. Rotatable Brass Theodolite Turret Head & Glowing Tri-Optic Survey Lenses (vy = 31..42)
  grid.box(11, 31, 10, 16, 33, 13, PAL.darkIron, MAT_BUCKET_METAL);
  grid.octagonalPrismY(13.5, 11.5, 33, 40, 4, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(11, 35, 15, 16, 38, 16, PAL.skylightGlass, MAT_BUCKET_EMISSIVE);
  grid.set(13, 39, 16, PAL.aetherAmber, MAT_BUCKET_EMISSIVE);
  grid.box(13, 40, 11, 14, 42, 12, PAL.redCopper, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_mon_ruin_clockwork_survey_automaton', grid, ctx, {
    yOffset: 0,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 6B. Ancient Perpetual Escapement Golden Core (`IsekaiRelicAndGuildArtifactBase`, `relic`, Rank S, `voxelSizeMeters = 0.018`)
 * ========================================================================== */
function buildPerpetualEscapementCore(ctx = {}) {
  // 26x38x26 @ 0.018m -> X: 0.306m (-0.153..0.153), Y: 0.666m (> 0.3m!), Z: 0.306m (-0.153..0.153)
  const grid = new ClockworkVoxelGrid(26, 38, 26, 0.018, { maxBuckets: 2 });

  // 1. Inscribed Stepped Obsidian & Red-Copper Isolation Pedestal Cradle (vy = 0..7)
  grid.octagonalPrismY(13, 13, 0, 3, 8, PAL.plinthStoneB, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(13, 13, 3, 7, 5, PAL.plinthStoneA, MAT_BUCKET_MATTE);

  // Twin red-copper gimbal fork stanchions rising from pedestal into escapement rings
  grid.box(6, 5, 12, 7, 21, 14, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(19, 5, 12, 20, 21, 14, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(7, 5, 12, 9, 7, 14, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(17, 5, 12, 19, 7, 14, PAL.redCopper, MAT_BUCKET_METAL);

  // 2. Interlocking Orthogonal Golden Stepped Octagonal Cogwheel Rings (`stepped_octagonal_cogwheel`)
  grid.steppedOctagonalCogwheel({
    cu: 13,
    cv: 20,
    w0: 13,
    w1: 13,
    radiusVox: 6,
    plane: 'xy',
    rimHex: PAL.brightGold,
    toothHex: PAL.agedBrass,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });
  grid.box(10, 17, 13, 16, 23, 13, 0);
  grid.steppedOctagonalCogwheel({
    cu: 13,
    cv: 13,
    w0: 20,
    w1: 20,
    radiusVox: 4,
    plane: 'xz',
    rimHex: PAL.brightGold,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });

  // 3. Perpetual Radiant Tourbillon Jewel Heart & Tapered Golden Balance-Spring Spire
  grid.octagonalPrismY(13, 13, 18, 23, 2, PAL.aetherAmber, MAT_BUCKET_METAL);
  grid.sculptTaperedBlade({
    cx: 13,
    cz: 13,
    yStart: 27,
    yTip: 36,
    baseHalfW: 1,
    edgeColor: PAL.warmGlow,
    coreColor: PAL.brightGold,
    fullerColor: shadeColorHex(PAL.agedBrass, 0.82, 0),
    matKey: 'metal',
  });

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_relic_perpetual_escapement_core', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * Exported Descriptors (Garments 5-6, Weapons/Instruments 7-8, Automaton 11, Relic 12)
 * ========================================================================== */

const VEST_ID = 'c3_cw_garment_artificer_brass_buckle_vest';
const TOOLBELT_ID = 'c3_cw_garment_caliper_toolbelt_holster';

export const GARMENT_ENTRIES = Object.freeze(
  [
  (() => {
    const iconRecipe = makeIconRecipe(VEST_ID, 'mat_c3_cw_matte', 'mat_c3_cw_metal');
    const garmentMeta = {
      slot: 'upper_outfit',
      shellLayer: 2,
      shellOffsetMeters: 0.025,
      bodyMask: ['CHEST', 'BACK', 'ABDOMEN'],
      preserveMask: ['NECK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['spine', 'chest', 'shoulder.L', 'shoulder.R'],
      clearanceByRegion: {
        CHEST: 0.025,
        BACK: 0.025,
        ABDOMEN: 0.025,
      },
      incompatibleTags: ['full_plate_cuirass'],
      dyeChannels: {
        primary: true,
        secondary: true,
        hardwareFixed: true,
      },
      defaultPrimaryDyeId: 'dye_waxed_canvas_oat',
      defaultSecondaryDyeId: 'dye_saddle_umber',
      collectionId: 'clockwork_expedition_attire',
      acquisitionChannels: ['clockwork_society_quartermaster', 'tailor_commission'],
      iconRecipe,
    };

    return Object.freeze({
      id: VEST_ID,
      name: '考工学者多袋红铜扣工装马甲',
      nameEn: 'Artificer Multi-Pocket Copper-Buckle Work Vest',
      lore: '采用防刮油蜡帆布与焦茶小牛皮裁制的考工学会标准上装，前襟缀双排红铜齿轮方扣与绘图钢笔插袋，兼顾制图体面与遗迹勘探耐磨度。',
      category: 'garment',
      domain: 'cultures',
      baseClass: 'IsekaiRelicAndGuildArtifactBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'garment', 'upper_outfit', 'artificer_vest'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.18, y: 0, z: -0.168 },
        max: { x: 0.18, y: 0.6, z: 0.168 },
      },
      colliders: [
        makeAabbCollider(`${VEST_ID}_col_0`, VEST_ID, { x: -0.18, y: 0, z: -0.168 }, { x: 0.18, y: 0.6, z: 0.168 }, 0, true),
      ],
      budget: {
        category: 'garment',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 84,
        declaredPrimitives: 52,
        maxVertices: 4200,
        declaredVertices: 2400,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.024,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe,
      garmentMeta,
      createInstance: () =>
        new ClockworkCulturalArtifact({
          id: VEST_ID,
          name: '考工学者多袋红铜扣工装马甲',
          nameEn: 'Artificer Multi-Pocket Copper-Buckle Work Vest',
          lore: '防刮油蜡帆布与红铜齿轮方扣缝制的考工学会工装马甲。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'garment', 'upper_outfit'],
          icon: `icon_${VEST_ID}`,
          artifactCategory: 'dimensional_satchel',
          requiredGuildPlateRank: 'E',
          appraisalDifficultyDc: 10,
          garmentMeta,
          revealedTrueState: {
            trueNameZh: '考工学者多袋红铜扣工装马甲',
            alignmentAspect: 'blessed',
            trueRarity: 'uncommon',
            dimensionalCarryBonusKg: 6,
            spatialSlotBonus: 2,
          },
        }),
      buildVisual: (ctx = {}) => buildArtificerBrassBuckleVest(ctx),
    });
  })(),

  (() => {
    const iconRecipe = makeIconRecipe(TOOLBELT_ID, 'mat_c3_cw_matte', 'mat_c3_cw_metal');
    const garmentMeta = {
      slot: 'waist_ornament',
      shellLayer: 3,
      shellOffsetMeters: 0.036,
      bodyMask: ['ABDOMEN', 'PELVIS'],
      preserveMask: ['THIGH_L', 'THIGH_R'],
      requiredBones: ['pelvis', 'spine'],
      clearanceByRegion: {
        ABDOMEN: 0.036,
        PELVIS: 0.036,
      },
      incompatibleTags: ['oversized_sash_girdle'],
      dyeChannels: {
        primary: true,
        secondary: true,
        hardwareFixed: true,
      },
      defaultPrimaryDyeId: 'dye_saddle_umber',
      defaultSecondaryDyeId: 'dye_charcoal_slate',
      collectionId: 'clockwork_expedition_attire',
      acquisitionChannels: ['clockwork_society_quartermaster', 'leatherworker_bench'],
      iconRecipe,
    };

    return Object.freeze({
      id: TOOLBELT_ID,
      name: '游标卡尺与发条扳手多功能腰带',
      nameEn: 'Vernier Caliper and Ratchet-Spanner Utility Toolbelt',
      lore: '厚鞍革铆接的考工现场勘测腰挂，正面嵌八角阶梯黄铜齿轮皮带扣，两侧对称悬挂精密黄铜游标卡尺皮套与红铜棘轮上弦扳手。',
      category: 'garment',
      domain: 'cultures',
      baseClass: 'IsekaiRelicAndGuildArtifactBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'garment', 'waist_ornament', 'toolbelt'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.242, y: 0, z: -0.176 },
        max: { x: 0.242, y: 0.374, z: 0.176 },
      },
      colliders: [
        makeAabbCollider(`${TOOLBELT_ID}_col_0`, TOOLBELT_ID, { x: -0.242, y: 0, z: -0.176 }, { x: 0.242, y: 0.374, z: 0.176 }, 0, true),
      ],
      budget: {
        category: 'garment',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 84,
        declaredPrimitives: 48,
        maxVertices: 4200,
        declaredVertices: 2400,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.022,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe,
      garmentMeta,
      createInstance: () =>
        new ClockworkCulturalArtifact({
          id: TOOLBELT_ID,
          name: '游标卡尺与发条扳手多功能腰带',
          nameEn: 'Vernier Caliper and Ratchet-Spanner Utility Toolbelt',
          lore: '悬挂黄铜游标卡尺皮套与红铜棘轮扳手的考工多功能腰带。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'garment', 'waist_ornament'],
          icon: `icon_${TOOLBELT_ID}`,
          artifactCategory: 'dimensional_satchel',
          requiredGuildPlateRank: 'E',
          appraisalDifficultyDc: 11,
          garmentMeta,
          revealedTrueState: {
            trueNameZh: '游标卡尺与发条扳手多功能腰带',
            alignmentAspect: 'blessed',
            trueRarity: 'rare',
            dimensionalCarryBonusKg: 8,
            spatialSlotBonus: 3,
            trueStats: { thievesToolsBonus: 2 },
          },
        }),
      buildVisual: (ctx = {}) => buildCaliperToolbeltHolster(ctx),
    });
  })(),
  ].map(upgradeClockworkEntry)
);

const CROSSBOW_ID = 'c3_cw_wep_ratchet_repeating_heavy_crossbow';
const ORGAN_ID = 'c3_cw_inst_brass_reed_portative_organ';

export const WEAPON_AND_INSTRUMENT_ENTRIES = Object.freeze(
  [
  (() => {
    const col = makeAabbCollider(
      `${CROSSBOW_ID}_col_0`,
      CROSSBOW_ID,
      { x: -0.35, y: 0, z: -0.4 },
      { x: 0.35, y: 0.38, z: 0.4 },
      0,
      true
    );
    const attachmentProfile = {
      primarySocket: 'grip.R',
      primaryGrip: makeSocketTransform('grip.R', 'hand.R', { x: 0, y: 0.08, z: -0.18 }, false),
      secondarySocket: 'grip.L',
      secondaryGrip: makeSocketTransform('grip.L', 'hand.L', { x: 0, y: 0.08, z: 0.16 }, false),
      stowSocket: 'back.high',
      stowGrip: makeSocketTransform('back.high', 'chest', { x: 0.04, y: 0.12, z: -0.14 }, false),
      inheritScale: false,
      clearanceShapes: [col],
      exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    };

    return Object.freeze({
      id: CROSSBOW_ID,
      name: '考工棘轮上弦红铜重弩',
      nameEn: 'Artificer Ratchet-Windlass Repeating Copper Heavy Crossbow',
      lore: '考工护卫队制式重型机械弩，胡桃木弩身顶部装填重力落箭弹匣，侧置八角阶梯棘轮省力绞盘与红铜夹层复合钢弩臂，可在狭窄遗迹甬道持续压制魔物。',
      category: 'weapon_tool',
      domain: 'cultures',
      baseClass: 'IsekaiRelicAndGuildArtifactBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'weapon_tool', 'crossbow', 'stepped_octagonal_cogwheel'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.342, y: 0, z: -0.399 },
        max: { x: 0.342, y: 0.38, z: 0.399 },
      },
      colliders: [col],
      attachmentProfile,
      budget: {
        category: 'weapon_tool',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 64,
        declaredPrimitives: 42,
        maxVertices: 3000,
        declaredVertices: 2600,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.019,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(CROSSBOW_ID, 'mat_c3_cw_matte', 'mat_c3_cw_metal'),
      createInstance: () =>
        new ClockworkCulturalArtifact({
          id: CROSSBOW_ID,
          name: '考工棘轮上弦红铜重弩',
          nameEn: 'Artificer Ratchet-Windlass Repeating Copper Heavy Crossbow',
          lore: '带顶部落箭弹匣与侧置八角阶梯棘轮绞盘的红铜重弩。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'weapon_tool', 'crossbow'],
          icon: `icon_${CROSSBOW_ID}`,
          artifactCategory: 'unidentified_relic',
          requiredGuildPlateRank: 'C',
          appraisalDifficultyDc: 14,
          attachmentProfile,
          revealedTrueState: {
            trueNameZh: '考工棘轮上弦红铜重弩',
            alignmentAspect: 'blessed',
            trueRarity: 'rare',
            trueStats: { damageDice: '1d10+1', damageType: 'piercing', rangeM: 32 },
          },
        }),
      buildVisual: (ctx = {}) => buildRatchetRepeatingHeavyCrossbow(ctx),
    });
  })(),

  (() => {
    const col = makeAabbCollider(
      `${ORGAN_ID}_col_0`,
      ORGAN_ID,
      { x: -0.26, y: 0, z: -0.12 },
      { x: 0.26, y: 0.54, z: 0.12 },
      0,
      true
    );
    const attachmentProfile = {
      primarySocket: 'grip.L',
      primaryGrip: makeSocketTransform('grip.L', 'hand.L', { x: -0.14, y: 0.16, z: 0.02 }, false),
      secondarySocket: 'grip.R',
      secondaryGrip: makeSocketTransform('grip.R', 'hand.R', { x: 0.14, y: 0.12, z: 0.08 }, false),
      stowSocket: 'back.low',
      stowGrip: makeSocketTransform('back.low', 'spine', { x: 0, y: 0.06, z: -0.16 }, false),
      inheritScale: false,
      clearanceShapes: [col],
      exclusiveChannels: ['HAND_L', 'HAND_R', 'BACK_CENTER'],
    };

    return Object.freeze({
      id: ORGAN_ID,
      name: '便携风箱红铜排管手风琴匣',
      nameEn: 'Portative Leather-Bellows Copper Reed Organette',
      lore: '考工学会声学技师精制的便携式管簧风琴，左手鼓动折叠牛皮风箱、右手按动象牙乌木键钮，令顶部阶梯排列的七支红铜与黄铜音管奏出清越和弦。',
      category: 'weapon_tool',
      domain: 'cultures',
      baseClass: 'IsekaiRelicAndGuildArtifactBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'weapon_tool', 'instrument', 'portative_organ'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.26, y: 0, z: -0.12 },
        max: { x: 0.26, y: 0.54, z: 0.12 },
      },
      colliders: [col],
      attachmentProfile,
      budget: {
        category: 'weapon_tool',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 64,
        declaredPrimitives: 46,
        maxVertices: 3000,
        declaredVertices: 2500,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.02,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(ORGAN_ID, 'mat_c3_cw_matte', 'mat_c3_cw_metal'),
      createInstance: () =>
        new ClockworkCulturalArtifact({
          id: ORGAN_ID,
          name: '便携风箱红铜排管手风琴匣',
          nameEn: 'Portative Leather-Bellows Copper Reed Organette',
          lore: '左手鼓动折叠风箱驱动七支阶梯红铜音管鸣响的便携管风琴。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'weapon_tool', 'instrument'],
          icon: `icon_${ORGAN_ID}`,
          artifactCategory: 'otherworld_hero_keepsake',
          requiredGuildPlateRank: 'D',
          appraisalDifficultyDc: 13,
          attachmentProfile,
          revealedTrueState: {
            trueNameZh: '便携风箱红铜排管手风琴匣',
            alignmentAspect: 'blessed',
            trueRarity: 'rare',
            trueStats: { performanceBonus: 2, bardicFocus: true },
          },
        }),
      buildVisual: (ctx = {}) => buildBrassReedPortativeOrgan(ctx),
    });
  })(),
  ].map(upgradeClockworkEntry)
);

const AUTOMATON_ID = 'c3_cw_mon_ruin_clockwork_survey_automaton';
const RELIC_CORE_ID = 'c3_cw_relic_perpetual_escapement_core';

export const AUTOMATON_AND_RELIC_ENTRIES = Object.freeze(
  [
  (() => {
    const col = makeAabbCollider(
      `${AUTOMATON_ID}_col_body`,
      AUTOMATON_ID,
      { x: -0.45, y: 0, z: -0.36 },
      { x: 0.45, y: 1.78, z: 0.36 },
      0,
      false
    );
    const creatureMeta = {
      rigCategory: 'biped',
      sizeTier: 'medium',
      voxelSizeMeters: 0.042,
      bodyProfile: {
        raceId: 'clockwork_construct',
        stature: 1.76,
        shoulderWidth: 0.54,
        chestDepth: 0.34,
        waistWidth: 0.38,
        hipWidth: 0.42,
        armLength: 0.68,
        legLength: 0.84,
        headScale: 1.0,
        footPlaneY: 0,
      },
      sockets: [
        makeSocketTransform('grip.R', 'hand.R', { x: 0, y: 0, z: 0.06 }, false),
        makeSocketTransform('grip.L', 'hand.L', { x: 0, y: 0, z: 0.06 }, false),
        makeSocketTransform('back.high', 'chest', { x: 0, y: 0.1, z: -0.18 }, false),
      ],
      colliders: [col],
      plainNamingVerified: true,
      animateStates: ['idle', 'walk', 'survey_scan', 'melee_strike', 'windup_overdrive'],
    };

    return Object.freeze({
      id: AUTOMATON_ID,
      name: '古遗迹红铜发条测绘偶',
      nameEn: 'Ancient Ruin Red-Copper Clockwork Survey Automaton',
      lore: '古黄金文明留守地底测绘网点的双足发条构装体，背部嵌巨型八角阶梯主发条齿盘，头部为三镜经纬光学测距仪，护甲等级高达十七，对擅闯禁区的盗墓者施以卡尺重钳痛击。',
      category: 'creature',
      domain: 'cultures',
      baseClass: 'ArticulatedCreatureSculptBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'creature', 'construct', 'stepped_octagonal_cogwheel', 'automaton'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.462, y: 0, z: -0.357 },
        max: { x: 0.462, y: 1.806, z: 0.357 },
      },
      colliders: [col],
      creatureMeta,
      budget: {
        category: 'creature',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 160,
        declaredPrimitives: 112,
        maxVertices: 8000,
        declaredVertices: 5200,
        maxDrawCalls: 4,
        declaredDrawCalls: 3,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal', 'mat_c3_cw_emissive'],
        instanced: false,
        voxelSizeMeters: 0.042,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(AUTOMATON_ID, 'mat_c3_cw_metal', 'mat_c3_cw_matte', {
        bakeResolutionPx: 512,
        outputSizePx: 128,
      }),
      createInstance: () =>
        new ClockworkConstructSculpt({
          id: AUTOMATON_ID,
          name: '古遗迹红铜发条测绘偶',
          nameEn: 'Ancient Ruin Red-Copper Clockwork Survey Automaton',
          lore: '背部嵌八角阶梯发条齿盘、头部为经纬测距仪的红铜构装守卫。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'creature', 'construct'],
          icon: `icon_${AUTOMATON_ID}`,
          rigCategory: 'biped',
          voxelSize: 0.042,
          creatureMeta,
          combatStats: {
            level: 5,
            maxHp: 58,
            ac: 17,
            speed: 9.0,
            abilities: { STR: 16, DEX: 12, CON: 16, INT: 14, WIS: 13, CHA: 6 },
            actions: ['caliper_pinch_slam', 'aether_steam_vent', 'theodolite_lock_beam'],
            xpReward: 450,
          },
        }),
      buildVisual: (ctx = {}) => buildRuinClockworkSurveyAutomaton(ctx),
    });
  })(),

  (() => {
    const col = makeAabbCollider(
      `${RELIC_CORE_ID}_col_0`,
      RELIC_CORE_ID,
      { x: -0.153, y: 0, z: -0.153 },
      { x: 0.153, y: 0.666, z: 0.153 },
      0,
      true
    );

    return Object.freeze({
      id: RELIC_CORE_ID,
      name: '古文明恒动擒纵黄金机芯',
      nameEn: 'Ancient Civilization Perpetual Escapement Golden Core',
      lore: '供奉于考工学会秘库黑曜石隔振座上的古文明S级圣物，两组正交咬合的八角阶梯黄金擒纵齿环围绕星珀陀飞轮永不停歇地搏动，需S级星陨秘银铭牌与真眼鉴定方可解锁时空校准之力。',
      category: 'relic',
      domain: 'cultures',
      baseClass: 'IsekaiRelicAndGuildArtifactBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'relic', 'rank_S', 'stepped_octagonal_cogwheel', 'escapement_core'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.153, y: 0, z: -0.153 },
        max: { x: 0.153, y: 0.666, z: 0.153 },
      },
      colliders: [col],
      budget: {
        category: 'relic',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 72,
        declaredPrimitives: 42,
        maxVertices: 3600,
        declaredVertices: 2600,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.018,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(RELIC_CORE_ID, 'mat_c3_cw_metal', 'mat_c3_cw_matte'),
      createInstance: () =>
        new ClockworkCulturalArtifact({
          id: RELIC_CORE_ID,
          name: '古文明恒动擒纵黄金机芯',
          nameEn: 'Ancient Civilization Perpetual Escapement Golden Core',
          lore: '正交八角阶梯黄金擒纵齿环包裹星珀陀飞轮的古文明S级恒动机芯。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'relic', 'rank_S'],
          icon: `icon_${RELIC_CORE_ID}`,
          artifactCategory: 'unidentified_relic',
          requiredGuildPlateRank: 'S',
          appraisalDifficultyDc: 22,
          requiresTrueSightEye: true,
          unidentifiedMask: {
            maskedNameZh: '凝滞铜锈的古遗迹多环陀飞轮',
            maskedLoreZh: '外覆黑曜岩封蜡与氧化铜绿的精密多层齿轮球，内部隐约传来恒定规律的滴答脉搏。',
            apparentRarity: 'rare',
            disguisedStats: { weightKg: 3.2 },
            suspiciousAuraHintZh: '靠近它的怀表指针都会不由自主同步对齐同一节拍',
          },
          revealedTrueState: {
            trueNameZh: '古文明恒动擒纵黄金机芯',
            trueLoreZh: '旧黄金时代首席大考工官锻造的零损耗恒动陀飞轮基准原器，能稳定周遭以太时序并驱动巨型遗迹机关。',
            alignmentAspect: 'ancient_golden_kingdom',
            trueRarity: 'legendary',
            trueStats: {
              intelligenceBonus: 2,
              initiativeBonus: 3,
              clockworkConstructCommandDcBonus: 2,
            },
            passivePowers: [
              'perpetual_chrono_stabilization',
              'ancient_clockwork_vault_override',
            ],
            otherworldInscriptionZh: '凡齿轮啮合之处，光阴皆有刻度。',
          },
        }),
      buildVisual: (ctx = {}) => buildPerpetualEscapementCore(ctx),
    });
  })(),
  ].map(upgradeClockworkEntry)
);
