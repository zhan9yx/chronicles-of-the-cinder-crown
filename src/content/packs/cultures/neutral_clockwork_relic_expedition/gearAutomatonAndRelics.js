/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/gearAutomatonAndRelics.js
 * Clockwork Relic Engineering Society (`neutral_clockwork_relic_expedition`) cultural
 * garments (`garment`), artificer crossbow & portative reed organ (`weapon_tool`),
 * clockwork survey automaton (`creature`, `ac: 17`), and S-rank perpetual escapement relic (`relic`).
 */

import {
  ArticulatedCreatureSculptBase,
  IsekaiRelicAndGuildArtifactBase,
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
  makeSocketTransform,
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
 * 3A. Artificer Brass-Buckle Multi-Pocket Vest (`upper_outfit`, shellLayer 2, offset 0.025)
 * ========================================================================== */
function buildArtificerBrassBuckleVest(ctx = {}) {
  // 14x16x10 @ 0.035m -> X: [-0.245, 0.245], Y: [0.0, 0.56], Z: [-0.175, 0.175]
  const grid = new ClockworkVoxelGrid(14, 16, 10, 0.035);

  // Hem & torso waistcoat shell grounded at vy = 0
  grid.box(2, 0, 2, 11, 12, 7, PAL.clothCanvas, MAT_BUCKET_MATTE);
  // Carve hollow torso interior leaving front/back/side shell walls
  grid.box(4, 1, 3, 9, 13, 6, 0);
  // Shoulder straps & notched collar lapels (vy = 13..15)
  grid.box(2, 13, 2, 4, 15, 7, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.box(9, 13, 2, 11, 15, 7, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.box(4, 9, 7, 5, 13, 8, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.box(8, 9, 7, 9, 13, 8, PAL.leatherUmber, MAT_BUCKET_MATTE);

  // Double-breasted red-copper & brass buckles down front placket + drafting pen pockets
  for (const by of [2, 5, 8]) {
    grid.set(6, by, 8, PAL.redCopper, MAT_BUCKET_METAL);
    grid.set(7, by, 8, PAL.agedBrass, MAT_BUCKET_METAL);
  }
  grid.box(2, 2, 7, 4, 5, 8, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.box(9, 2, 7, 11, 5, 8, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.set(3, 6, 8, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.set(10, 6, 8, PAL.redCopper, MAT_BUCKET_METAL);

  // Rear cinch strap with miniature brass buckle
  grid.box(4, 4, 1, 9, 5, 2, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.box(6, 4, 1, 7, 5, 1, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_garment_artificer_brass_buckle_vest', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 3B. Vernier Caliper & Spanner Utility Toolbelt (`waist_ornament`, shellLayer 3, offset 0.036)
 * ========================================================================== */
function buildCaliperToolbeltHolster(ctx = {}) {
  // 14x10x10 @ 0.035m -> X: [-0.245, 0.245], Y: [0.0, 0.35], Z: [-0.175, 0.175]
  const grid = new ClockworkVoxelGrid(14, 10, 10, 0.035);

  // Side tool holsters & spanner tip grounded at vy = 0 supporting the waist belt ring (vy = 5..8)
  // Left holster: vernier caliper leather sheath (vx = 1..2, vy = 0..7)
  grid.box(1, 0, 3, 2, 7, 6, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.box(1, 7, 4, 2, 9, 5, PAL.agedBrass, MAT_BUCKET_METAL);

  // Right holster: hanging red-copper ratchet spanner & oil-vial pouch (vx = 11..12, vy = 0..7)
  grid.box(11, 0, 4, 12, 7, 5, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(11, 0, 3, 12, 2, 6, PAL.agedBrass, MAT_BUCKET_METAL);

  // Main riveted saddle-leather waist belt band (vy = 5..7)
  grid.box(2, 5, 2, 11, 7, 7, PAL.leatherUmber, MAT_BUCKET_MATTE);
  grid.box(3, 5, 3, 10, 7, 6, 0);

  // Front stepped gear belt buckle & rear tool pouch
  grid.box(5, 5, 7, 8, 8, 8, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(6, 6, 8, 7, 7, 8, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(5, 3, 1, 8, 7, 2, PAL.leatherUmber, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_garment_caliper_toolbelt_holster', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 4A. Ratchet Repeating Heavy Crossbow (`weapon_tool`, `grip.R` + `grip.L`, stow `back.high`)
 * ========================================================================== */
function buildRatchetRepeatingHeavyCrossbow(ctx = {}) {
  // 20x10x24 @ 0.04m -> X: [-0.40, 0.40], Y: [0.0, 0.40], Z: [-0.48, 0.48]
  const grid = new ClockworkVoxelGrid(20, 10, 24, 0.04);

  // Rear grip / stock rest & forward iron foot-stirrup grounded at vy = 0
  grid.box(9, 0, 3, 10, 4, 6, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(9, 0, 14, 10, 4, 16, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(8, 0, 20, 11, 4, 22, PAL.darkIron, MAT_BUCKET_METAL);

  // Walnut Tiller Stock & Copper Flight Groove (vy = 4..5, vz = 2..20)
  grid.box(9, 4, 2, 10, 5, 20, PAL.timberWarm, MAT_BUCKET_MATTE);
  grid.box(9, 6, 6, 10, 6, 19, PAL.redCopper, MAT_BUCKET_METAL);

  // Top-Mounted Repeating Bolt Magazine Hopper (vz = 9..15, vy = 6..9)
  grid.box(9, 6, 9, 10, 9, 15, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(9, 9, 9, 10, 9, 15, PAL.agedBrass, MAT_BUCKET_METAL);

  // Side Stepped Octagonal Cogwheel Ratchet Windlass (`stepped_octagonal_cogwheel`)
  grid.steppedOctagonalCogwheel({
    cu: 5,
    cv: 11,
    w0: 11,
    w1: 11,
    radiusVox: 2,
    plane: 'yz',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });

  // Laminated Red-Copper & Tempered Steel Bow Prod Limbs (vz = 17..19)
  for (let dx = 1; dx <= 8; dx += 1) {
    const sweepZ = 19 - Math.floor(dx * 0.45);
    grid.box(9 - dx, 5, sweepZ, 9 - dx, 6, sweepZ + 1, PAL.redCopper, MAT_BUCKET_METAL);
    grid.box(10 + dx, 5, sweepZ, 10 + dx, 6, sweepZ + 1, PAL.redCopper, MAT_BUCKET_METAL);
  }
  // Taut braided steel bowstring connecting limb tips back to latch
  grid.box(2, 6, 15, 17, 6, 15, PAL.steelGrey, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_wep_ratchet_repeating_heavy_crossbow', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 4B. Brass-Reed Portative Bellows Organ (`weapon_tool`, `grip.L` + `grip.R`, stow `back.low`)
 * ========================================================================== */
function buildBrassReedPortativeOrgan(ctx = {}) {
  // 16x16x10 @ 0.035m -> X: [-0.28, 0.28], Y: [0.0, 0.56], Z: [-0.175, 0.175]
  const grid = new ClockworkVoxelGrid(16, 16, 10, 0.035);

  // Walnut windchest base resting on brass corner feet at vy = 0
  grid.box(2, 0, 2, 13, 5, 7, PAL.timberDark, MAT_BUCKET_MATTE);
  for (const [fx, fz] of [[2, 2], [13, 2], [2, 7], [13, 7]]) {
    grid.set(fx, 0, fz, PAL.agedBrass, MAT_BUCKET_METAL);
  }

  // Left-hand pleated leather bellows (vx = 2..6, vy = 5..8)
  for (let py = 5; py <= 8; py += 1) {
    const col = (py & 1) === 0 ? PAL.leatherUmber : PAL.clothCanvas;
    grid.box(2, py, 3, 6, py, 6, col, MAT_BUCKET_MATTE);
  }
  grid.box(2, 9, 3, 6, 9, 6, PAL.timberWarm, MAT_BUCKET_MATTE);

  // Right-hand ivory-and-ebony button keyboard manual (vx = 7..13, vz = 7..8)
  grid.box(7, 3, 7, 13, 4, 8, (vx) => ((vx & 1) === 0 ? PAL.porcelainCream : PAL.darkIron), MAT_BUCKET_MATTE);

  // Ascending Rank of Stepped Red-Copper & Brass Organ Pipes (vx = 7..13, vy = 5..15)
  for (let px = 7; px <= 13; px += 1) {
    const pipeTop = 9 + (px - 7);
    const col = ((px & 1) === 0) ? PAL.redCopper : PAL.agedBrass;
    grid.box(px, 5, 4, px, Math.min(15, pipeTop), 5, col, MAT_BUCKET_METAL);
  }
  // Transverse brass pipe-rack brace
  grid.box(7, 8, 3, 13, 8, 6, PAL.redCopper, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_inst_brass_reed_portative_organ', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 6A. Ruin Clockwork Survey Automaton (`ArticulatedCreatureSculptBase`, `creature`, `ac: 17`)
 * ========================================================================== */
function buildRuinClockworkSurveyAutomaton(ctx = {}) {
  // 20x30x16 @ 0.06m -> X: [-0.60, 0.60], Y: [0.0, 1.80], Z: [-0.48, 0.48]
  const grid = new ClockworkVoxelGrid(20, 30, 16, 0.06);

  // 1. Articulated Red-Copper & Iron Boots + Greaves grounded firmly at vy = 0
  // Left leg (vx = 6..8) & Right leg (vx = 11..13)
  grid.box(6, 0, 6, 8, 2, 10, PAL.darkIron, MAT_BUCKET_METAL);
  grid.box(11, 0, 6, 13, 2, 10, PAL.darkIron, MAT_BUCKET_METAL);
  grid.box(6, 3, 7, 8, 11, 9, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(11, 3, 7, 13, 11, 9, PAL.redCopper, MAT_BUCKET_METAL);
  // Brass knee-joint hinge caps
  grid.box(6, 6, 9, 8, 7, 10, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(11, 6, 9, 13, 7, 10, PAL.agedBrass, MAT_BUCKET_METAL);

  // 2. Geared Pelvis & Riveted Boiler-Chassis Torso (vy = 11..21)
  grid.box(6, 11, 6, 13, 13, 9, PAL.darkIron, MAT_BUCKET_METAL);
  grid.box(5, 14, 5, 14, 21, 10, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(6, 15, 10, 13, 20, 10, PAL.agedBrass, MAT_BUCKET_METAL);
  // Glowing amber aether-escapement chest gauge core
  grid.box(8, 16, 10, 11, 19, 11, PAL.aetherAmber, MAT_BUCKET_EMISSIVE);

  // Dorsal Stepped Octagonal Mainspring Cogwheel & Wind-Up Key on Back (`stepped_octagonal_cogwheel`, vz = 3..4)
  grid.box(9, 16, 3, 10, 18, 5, PAL.darkIron, MAT_BUCKET_METAL);
  grid.steppedOctagonalCogwheel({
    cu: 9.5,
    cv: 17.5,
    w0: 3,
    w1: 3,
    radiusVox: 3,
    plane: 'xy',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
  });

  // 3. Pauldrons, Articulated Caliper-Claw Right Arm & Survey Plumb-Staff Left Arm
  // Pauldrons
  grid.box(2, 19, 6, 4, 22, 9, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(15, 19, 6, 17, 22, 9, PAL.agedBrass, MAT_BUCKET_METAL);
  // Right arm (vx = 2..4) with open brass vernier pincer claw
  grid.box(2, 11, 7, 4, 18, 8, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(2, 9, 7, 2, 11, 10, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(4, 9, 7, 4, 11, 10, PAL.agedBrass, MAT_BUCKET_METAL);
  // Left arm (vx = 15..17) holding grounded brass survey plumb-rod (vy = 0..25 at vz = 11)
  grid.box(15, 12, 7, 17, 18, 11, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(16, 0, 11, 16, 26, 11, PAL.timberDark, MAT_BUCKET_MATTE);
  grid.box(15, 26, 11, 17, 28, 11, PAL.skylightGlass, MAT_BUCKET_EMISSIVE);

  // 4. Brass Theodolite Turret Head & Glowing Tri-Optic Survey Lens (vy = 22..28)
  grid.box(8, 22, 7, 11, 22, 9, PAL.darkIron, MAT_BUCKET_METAL);
  grid.box(7, 23, 6, 12, 27, 10, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(8, 24, 10, 11, 26, 11, PAL.skylightGlass, MAT_BUCKET_EMISSIVE);
  grid.box(9, 28, 8, 10, 29, 8, PAL.redCopper, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyClockworkAssetHandle('c3_cw_mon_ruin_clockwork_survey_automaton', grid, ctx, {
    yOffset: 0,
    maxBuckets: 3,
  });
}

/* ============================================================================
 * 6B. Ancient Perpetual Escapement Golden Core (`IsekaiRelicAndGuildArtifactBase`, `relic`, Rank S)
 * ========================================================================== */
function buildPerpetualEscapementCore(ctx = {}) {
  // 14x18x14 @ 0.04m -> X: [-0.28, 0.28], Y: [0.0, 0.72], Z: [-0.28, 0.28]
  const grid = new ClockworkVoxelGrid(14, 18, 14, 0.04);

  // 1. Inscribed Obsidian & Red-Copper Isolation Pedestal Cradle grounded at vy = 0..3
  grid.octagonalPrismY(6.5, 6.5, 0, 2, 5, PAL.plinthStoneB, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(6.5, 6.5, 3, 3, 4, PAL.redCopper, MAT_BUCKET_METAL);
  // Twin brass gimbal fork stanchions rising from pedestal into escapement ring
  grid.box(2, 3, 6, 2, 10, 7, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(11, 3, 6, 11, 10, 7, PAL.redCopper, MAT_BUCKET_METAL);

  // 2. Interlocking Orthogonal Golden Stepped Octagonal Cogwheel Rings (`stepped_octagonal_cogwheel`)
  grid.steppedOctagonalCogwheel({
    cu: 6.5,
    cv: 10.5,
    w0: 6,
    w1: 7,
    radiusVox: 4,
    plane: 'xy',
    rimHex: 0xe6b84c,
    toothHex: PAL.agedBrass,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: true,
  });
  grid.steppedOctagonalCogwheel({
    cu: 6.5,
    cv: 6.5,
    w0: 10,
    w1: 11,
    radiusVox: 4,
    plane: 'xz',
    rimHex: 0xe6b84c,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: true,
  });

  // 3. Perpetual Radiant Tourbillon Jewel Heart & Top Balance-Spring Finial
  grid.box(5, 9, 5, 8, 12, 8, PAL.aetherAmber, MAT_BUCKET_METAL);
  grid.box(6, 15, 6, 7, 17, 7, 0xe6b84c, MAT_BUCKET_METAL);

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

export const GARMENT_ENTRIES = Object.freeze([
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
        min: { x: -0.245, y: 0, z: -0.175 },
        max: { x: 0.245, y: 0.56, z: 0.175 },
      },
      colliders: [
        makeAabbCollider(`${VEST_ID}_col_0`, VEST_ID, { x: -0.24, y: 0, z: -0.17 }, { x: 0.24, y: 0.55, z: 0.17 }, 0, true),
      ],
      budget: {
        category: 'garment',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 84,
        declaredPrimitives: 52,
        maxVertices: 4200,
        declaredVertices: 2200,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.035,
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
        min: { x: -0.245, y: 0, z: -0.175 },
        max: { x: 0.245, y: 0.35, z: 0.175 },
      },
      colliders: [
        makeAabbCollider(`${TOOLBELT_ID}_col_0`, TOOLBELT_ID, { x: -0.24, y: 0, z: -0.17 }, { x: 0.24, y: 0.34, z: 0.17 }, 0, true),
      ],
      budget: {
        category: 'garment',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 84,
        declaredPrimitives: 46,
        maxVertices: 4200,
        declaredVertices: 1900,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.035,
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
]);

const CROSSBOW_ID = 'c3_cw_wep_ratchet_repeating_heavy_crossbow';
const ORGAN_ID = 'c3_cw_inst_brass_reed_portative_organ';

export const WEAPON_AND_INSTRUMENT_ENTRIES = Object.freeze([
  (() => {
    const col = makeAabbCollider(
      `${CROSSBOW_ID}_col_0`,
      CROSSBOW_ID,
      { x: -0.38, y: 0, z: -0.46 },
      { x: 0.38, y: 0.38, z: 0.46 },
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
        min: { x: -0.4, y: 0, z: -0.48 },
        max: { x: 0.4, y: 0.4, z: 0.48 },
      },
      colliders: [col],
      attachmentProfile,
      budget: {
        category: 'weapon_tool',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 64,
        declaredPrimitives: 46,
        maxVertices: 3000,
        declaredVertices: 1900,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.04,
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
      { x: -0.27, y: 0, z: -0.17 },
      { x: 0.27, y: 0.55, z: 0.17 },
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
        min: { x: -0.28, y: 0, z: -0.175 },
        max: { x: 0.28, y: 0.56, z: 0.175 },
      },
      colliders: [col],
      attachmentProfile,
      budget: {
        category: 'weapon_tool',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 64,
        declaredPrimitives: 42,
        maxVertices: 3000,
        declaredVertices: 1700,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.035,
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
]);

const AUTOMATON_ID = 'c3_cw_mon_ruin_clockwork_survey_automaton';
const RELIC_CORE_ID = 'c3_cw_relic_perpetual_escapement_core';

export const AUTOMATON_AND_RELIC_ENTRIES = Object.freeze([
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
      voxelSizeMeters: 0.06,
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
        min: { x: -0.6, y: 0, z: -0.48 },
        max: { x: 0.6, y: 1.8, z: 0.48 },
      },
      colliders: [col],
      creatureMeta,
      budget: {
        category: 'creature',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 160,
        declaredPrimitives: 108,
        maxVertices: 8000,
        declaredVertices: 4200,
        maxDrawCalls: 4,
        declaredDrawCalls: 3,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal', 'mat_c3_cw_emissive'],
        instanced: false,
        voxelSizeMeters: 0.06,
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
          voxelSize: 0.06,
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
      { x: -0.26, y: 0, z: -0.26 },
      { x: 0.26, y: 0.7, z: 0.26 },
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
        min: { x: -0.28, y: 0, z: -0.28 },
        max: { x: 0.28, y: 0.72, z: 0.28 },
      },
      colliders: [col],
      budget: {
        category: 'relic',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 72,
        declaredPrimitives: 52,
        maxVertices: 3600,
        declaredVertices: 2200,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c3_cw_matte', 'mat_c3_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.04,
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
]);
