/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/attireToolsDishesAndQuest.js
 * Sections 3, 4, 5 & 6 of Track C4-09 `pack_c4_culture_clockwork_grand_orrery_foundry`:
 *   5. c4_cw_garment_flip_loupe_artificer_monocle     (garment, face_accessory, layer 3, 0.034m)
 *   6. c4_cw_garment_oilcloth_gear_pocket_coat        (garment, cloak_backpiece, layer 4, 0.058m)
 *   7. c4_cw_wep_telescopic_surveyor_halberd_rod      (weapon_tool, grip.R + grip.L, stow back.high)
 *   8. c4_cw_inst_handcrank_hurdy_gurdy_lute          (weapon_tool, grip.L + grip.R, stow back.low)
 *   9. c4_cw_dish_cogwheel_waffle_berry_brass_plate   (dish_tableware, declaredDrawCalls: 1)
 *  10. c4_cw_dish_vacuum_flask_earl_grey_milk_tea     (dish_tableware, declaredDrawCalls: 1)
 *  11. c4_cw_pet_tame_ferret_pocket_companion         (TameablePetArchetypeBase, pet, plain name '白鼬')
 *  12. c4_cw_quest_unsealing_the_sunken_chronograph   (QuestChainGraphBase, prop, 3-stage decryption quest)
 */

import {
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  TameablePetArchetypeBase,
  QuestChainGraphBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ORRERY_PALETTE as PAL,
  OrreryVoxelGrid,
  MAT_BUCKET_MATTE,
  MAT_BUCKET_METAL,
  buildGreedyOrreryAssetHandle,
  makeAabbCollider,
  makeIconRecipe,
  makeInteractionSocket,
  makeSocketTransform,
} from './voxelMesher.js';

export class OrreryCulturalArtifact extends IsekaiRelicAndGuildArtifactBase {
  constructor(config = {}) {
    super(config);
    this.polityId = 'neutral_clockwork_relic_expedition';
    this.garmentMeta = config.garmentMeta || null;
    this.attachmentProfile = config.attachmentProfile || null;
  }
}

/* ============================================================================
 * 3A. Triple Flip-Loupe Artificer Brass Monocle (`face_accessory`, layer 3, 0.034m)
 * ========================================================================== */
function buildFlipLoupeArtificerMonocle(ctx = {}) {
  // 12x10x10 @ 0.025m -> X: [-0.15, 0.15], Y: [0.0, 0.25], Z: [-0.125, 0.125]
  const grid = new OrreryVoxelGrid(12, 10, 10, 0.025);

  // Velvet-lined optician stand base grounded at vy = 0..1
  grid.box(2, 0, 3, 9, 0, 7, PAL.timberWalnut, MAT_BUCKET_MATTE);
  grid.box(5, 1, 5, 6, 3, 5, PAL.redCopper, MAT_BUCKET_METAL);

  // Primary Stepped Octagonal Brass Monocle Bezel & Clear Crystal Lens (vy = 3..7, vz = 5)
  grid.box(4, 3, 5, 7, 7, 5, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(5, 4, 5, 6, 6, 5, PAL.lensCrystal, MAT_BUCKET_MATTE);

  // Two Hinged Swing-Out Magnification Loupes on Side Pivot Arm (vx = 8..10, vz = 6..7)
  grid.box(7, 5, 5, 8, 6, 7, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(8, 4, 6, 10, 6, 6, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.set(9, 5, 6, PAL.lensCrystal, MAT_BUCKET_MATTE);
  grid.box(8, 6, 7, 10, 8, 7, PAL.redCopper, MAT_BUCKET_METAL);
  grid.set(9, 7, 7, PAL.aetherGold, MAT_BUCKET_METAL);

  // Fine copper ear-chain loop draping down to base stand
  grid.box(3, 1, 4, 3, 5, 5, PAL.redCopper, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_garment_flip_loupe_artificer_monocle', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 3B. Oilcloth Copper-Clasp Gear-Pocket Duster Coat (`cloak_backpiece`, layer 4, 0.058m)
 * ========================================================================== */
function buildOilclothGearPocketCoat(ctx = {}) {
  // 16x22x10 @ 0.04m -> X: [-0.32, 0.32], Y: [0.0, 0.88], Z: [-0.20, 0.20]
  const grid = new OrreryVoxelGrid(16, 22, 10, 0.04);

  // Long flared oilcloth duster hem & back cape shell grounded at vy = 0
  grid.box(2, 0, 2, 13, 16, 7, PAL.oilclothSlate, MAT_BUCKET_MATTE);
  // Open interior channel & front split skirt flap
  grid.box(4, 1, 3, 11, 17, 6, 0);
  grid.box(6, 0, 7, 9, 8, 7, 0);

  // Shoulder Rain-Capelet & High Storm Collar (vy = 16..21)
  grid.box(1, 15, 2, 14, 18, 7, PAL.oilclothOchre, MAT_BUCKET_MATTE);
  grid.box(4, 15, 3, 11, 18, 6, 0);
  grid.box(4, 19, 2, 11, 21, 5, PAL.saddleLeather, MAT_BUCKET_MATTE);
  grid.box(5, 19, 3, 10, 21, 5, 0);

  // Red-Copper Toggle Clasps & Deep Pleated Blueprint Gear-Pockets on Flanks
  for (const cy of [10, 13, 16]) {
    grid.box(6, cy, 7, 9, cy, 8, PAL.redCopper, MAT_BUCKET_METAL);
  }
  grid.box(1, 4, 3, 2, 9, 6, PAL.saddleLeather, MAT_BUCKET_MATTE);
  grid.box(13, 4, 3, 14, 9, 6, PAL.saddleLeather, MAT_BUCKET_MATTE);
  grid.set(1, 8, 5, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.set(14, 8, 5, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_garment_oilcloth_gear_pocket_coat', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 4A. Telescopic Graduated Surveyor Halberd Rod (`weapon_tool`, `grip.R` + `grip.L`, `back.high`)
 * ========================================================================== */
function buildTelescopicSurveyorHalberdRod(ctx = {}) {
  // 10x36x8 @ 0.045m -> X: [-0.225, 0.225], Y: [0.0, 1.62], Z: [-0.18, 0.18]
  const grid = new OrreryVoxelGrid(10, 36, 8, 0.045);

  // Iron ground-spike ferrule at vy = 0..2
  grid.box(4, 0, 3, 5, 2, 4, PAL.darkIron, MAT_BUCKET_METAL);

  // Telescopic Graduated Stadia Rod Shaft (alternating ivory & red-ochre metric bands, vy = 3..26)
  grid.box(4, 3, 3, 5, 26, 4, (_vx, vy) =>
    (((vy >> 1) & 1) === 0 ? PAL.porcelainCream : PAL.brickPrimary),
    MAT_BUCKET_MATTE
  );
  // Brass telescopic locking thumbscrew collars & spirit-level sight box
  for (const cy of [11, 20]) {
    grid.box(3, cy, 3, 6, cy, 4, PAL.agedBrass, MAT_BUCKET_METAL);
  }
  grid.box(5, 15, 4, 6, 17, 5, PAL.redCopper, MAT_BUCKET_METAL);

  // Upper Surveyor Halberd Head: Tempered Steel Crescent Axe-Blade, Rear Vernier Hook & Top Spear Tip (vy = 27..35)
  grid.box(4, 27, 3, 5, 35, 4, PAL.steelGrey, MAT_BUCKET_METAL);
  // Forward axe blade (+X, vx = 6..8, vy = 27..32)
  grid.box(6, 28, 3, 7, 31, 4, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(8, 27, 3, 8, 32, 4, PAL.steelGrey, MAT_BUCKET_METAL);
  // Rear vernier plumb hook (-X, vx = 2..3, vy = 29..31)
  grid.box(2, 29, 3, 3, 31, 4, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_wep_telescopic_surveyor_halberd_rod', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 4B. Hand-Cranked Octagonal-Gear Hurdy-Gurdy Lute (`weapon_tool`, `grip.L` + `grip.R`, `back.low`)
 * ========================================================================== */
function buildHandcrankHurdyGurdyLute(ctx = {}) {
  // 14x18x10 @ 0.035m -> X: [-0.245, 0.245], Y: [0.0, 0.63], Z: [-0.175, 0.175]
  const grid = new OrreryVoxelGrid(14, 18, 10, 0.035);

  // Tailblock & Brass Hand-Crank Handle grounded at vy = 0..2
  grid.box(6, 0, 4, 8, 1, 5, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(8, 0, 4, 10, 0, 5, PAL.redCopper, MAT_BUCKET_METAL);

  // Stepped Pear-Shaped Walnut & Spruce Soundbox Body (vy = 2..11)
  for (let vy = 2; vy <= 11; vy += 1) {
    const hw = vy <= 6 ? 4 : (vy <= 9 ? 3 : 2);
    grid.box(7 - hw, vy, 3, 6 + hw, vy, 5, PAL.timberWalnut, MAT_BUCKET_MATTE);
    grid.box(8 - hw, vy, 6, 5 + hw, vy, 6, PAL.timberOak, MAT_BUCKET_MATTE);
  }

  // Exposed Stepped Octagonal Brass Rubbing Wheel (`stepped_octagonal_cogwheel`, vy = 4..8, vz = 7)
  grid.steppedOctagonalCogwheel({
    cu: 6.5,
    cv: 6,
    w0: 6,
    w1: 7,
    radiusVox: 2,
    plane: 'xy',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });

  // Central Tangent Keybox & Peghead Scroll (vy = 8..17)
  grid.box(6, 8, 6, 7, 15, 7, PAL.timberWalnut, MAT_BUCKET_MATTE);
  for (let ky = 9; ky <= 14; ky += 2) {
    grid.set(5, ky, 7, PAL.porcelainCream, MAT_BUCKET_MATTE);
  }
  grid.box(5, 15, 4, 8, 17, 6, PAL.redCopper, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_inst_handcrank_hurdy_gurdy_lute', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 5A. Red-Copper Tray Cogwheel Waffle & Berry Compote (`dish_tableware`, `declaredDrawCalls: 1`)
 * ========================================================================== */
function buildCogwheelWaffleBerryBrassPlate(ctx = {}) {
  // 14x8x14 @ 0.035m -> X: [-0.245, 0.245], Y: [0.0, 0.28], Z: [-0.245, 0.245]
  const grid = new OrreryVoxelGrid(14, 8, 14, 0.035);

  // Grounded Stepped Octagonal Red-Copper Serving Plate (vy = 0..1)
  grid.octagonalPrismY(6.5, 6.5, 0, 0, 5, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(6.5, 6.5, 1, 1, 6, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(6.5, 6.5, 1, 1, 4, PAL.porcelainCream, MAT_BUCKET_MATTE);

  // Two Stacked Golden Stepped-Gear Waffles (`stepped_octagonal_cogwheel` mold)
  grid.steppedOctagonalCogwheel({
    cu: 6,
    cv: 6,
    w0: 2,
    w1: 3,
    radiusVox: 3,
    plane: 'xz',
    rimHex: PAL.waffleGold,
    toothHex: 0xb87b2e,
    matBucket: MAT_BUCKET_MATTE,
    hollowSpokes: false,
  });
  grid.box(5, 4, 5, 8, 5, 8, PAL.waffleGold, MAT_BUCKET_MATTE);

  // Ruby Forest-Berry Compote & Whipped Clotted Cream Dollop on Top (vy = 5..7)
  grid.box(5, 5, 5, 7, 6, 7, PAL.berryCompote, MAT_BUCKET_MATTE);
  grid.set(6, 7, 6, PAL.porcelainCream, MAT_BUCKET_MATTE);
  // Small copper jam ramekin on rim
  grid.box(9, 2, 8, 10, 3, 9, PAL.berryCompote, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_dish_cogwheel_waffle_berry_brass_plate', grid, ctx, {
    yOffset: 0,
    maxBuckets: 1,
    materialKeys: { matte: 'mat_c4_cw_tableware_single' },
  });
}

/* ============================================================================
 * 5B. Double-Walled Brass Vacuum Flask & Earl Grey Milk Tea (`dish_tableware`, `declaredDrawCalls: 1`)
 * ========================================================================== */
function buildVacuumFlaskEarlGreyMilkTea(ctx = {}) {
  // 14x14x10 @ 0.035m -> X: [-0.245, 0.245], Y: [0.0, 0.49], Z: [-0.175, 0.175]
  const grid = new OrreryVoxelGrid(14, 14, 10, 0.035);

  // Cork-and-Walnut Coaster Tray grounded at vy = 0
  grid.box(1, 0, 2, 12, 0, 7, PAL.timberWalnut, MAT_BUCKET_MATTE);

  // Stepped Octagonal Double-Walled Brass Vacuum Flask with Saddle-Leather Grip Sleeve (vx = 2..7, vy = 1..13)
  grid.octagonalPrismY(4.5, 4.5, 1, 11, 2, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(4.5, 4.5, 4, 8, 2, PAL.saddleLeather, MAT_BUCKET_MATTE);
  grid.box(4, 12, 4, 5, 13, 5, PAL.redCopper, MAT_BUCKET_MATTE);

  // Unscrewed Copper Drinking Cup Filled with Creamy Amber Earl Grey Milk Tea & Bergamot Slice (vx = 9..11)
  grid.box(9, 1, 3, 11, 4, 6, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.box(9, 4, 4, 11, 4, 5, 0xc99663, MAT_BUCKET_MATTE);
  grid.set(12, 2, 4, PAL.agedBrass, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_dish_vacuum_flask_earl_grey_milk_tea', grid, ctx, {
    yOffset: 0,
    maxBuckets: 1,
    materialKeys: { matte: 'mat_c4_cw_tableware_single' },
  });
}

/* ============================================================================
 * 6A. Tame Workshop Companion White Ferret (`白鼬`, `TameablePetArchetypeBase`, `pet`)
 * ========================================================================== */
function buildTameFerretPocketCompanion(ctx = {}) {
  // 10x10x18 @ 0.03m -> X: [-0.15, 0.15], Y: [0.0, 0.30], Z: [-0.27, 0.27]
  const grid = new OrreryVoxelGrid(10, 10, 18, 0.03);

  // Four Short Paws Planted on Ground vy = 0..2
  for (const [px, pz] of [[3, 5], [6, 5], [3, 12], [6, 12]]) {
    grid.box(px, 0, pz, px, 2, pz + 1, PAL.ferretCream, MAT_BUCKET_MATTE);
  }

  // Slender Arched Weasel Torso (vz = 5..13, vy = 2..5)
  for (let vz = 5; vz <= 13; vz += 1) {
    const arch = (vz >= 7 && vz <= 10) ? 1 : 0;
    grid.box(3, 2 + arch, vz, 6, 4 + arch, vz, PAL.ferretWhite, MAT_BUCKET_MATTE);
  }

  // Narrow Red-Copper Workshop Collar & Tiny Brass Bell around Neck (vz = 13)
  grid.box(3, 3, 13, 6, 5, 13, PAL.redCopper, MAT_BUCKET_METAL);
  grid.set(4, 2, 13, PAL.agedBrass, MAT_BUCKET_METAL);

  // Curious Raised Neck, Rounded Ears, Dark Eyes & Pink Snout (+Z forward, vz = 13..16, vy = 4..8)
  grid.box(3, 4, 14, 6, 7, 15, PAL.ferretWhite, MAT_BUCKET_MATTE);
  grid.set(3, 8, 14, PAL.ferretCream, MAT_BUCKET_MATTE);
  grid.set(6, 8, 14, PAL.ferretCream, MAT_BUCKET_MATTE);
  grid.set(3, 6, 15, PAL.ferretTailTip, MAT_BUCKET_MATTE);
  grid.set(6, 6, 15, PAL.ferretTailTip, MAT_BUCKET_MATTE);
  grid.box(4, 4, 16, 5, 5, 16, 0xd99b9b, MAT_BUCKET_MATTE);

  // Long Trailing Bushy Tail with Classic Black Ermine Tip (-Z, vz = 0..4, vy = 2..4)
  grid.box(4, 3, 2, 5, 4, 4, PAL.ferretWhite, MAT_BUCKET_MATTE);
  grid.box(4, 2, 0, 5, 3, 1, PAL.ferretTailTip, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_pet_tame_ferret_pocket_companion', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 6B. Sunken Chronograph Copper-Gear Cipher Box (`QuestChainGraphBase`, `prop`)
 * ========================================================================== */
function buildSunkenChronographCipherBox(ctx = {}) {
  // 14x12x14 @ 0.04m -> X: [-0.28, 0.28], Y: [0.0, 0.48], Z: [-0.28, 0.28]
  const grid = new OrreryVoxelGrid(14, 12, 14, 0.04);

  // Grounded Octagonal Walnut & Riveted Red-Copper Strongbox Body (vy = 0..6)
  grid.octagonalPrismY(6.5, 6.5, 0, 6, 5, PAL.timberWalnut, MAT_BUCKET_MATTE);
  grid.octagonalPrismY(6.5, 6.5, 0, 1, 5, PAL.redCopper, MAT_BUCKET_METAL);
  grid.octagonalPrismY(6.5, 6.5, 6, 6, 5, PAL.redCopper, MAT_BUCKET_METAL);
  // Front brass key-escutcheon latch (+Z)
  grid.box(6, 2, 11, 7, 5, 12, PAL.agedBrass, MAT_BUCKET_METAL);

  // Stepped Octagonal Combination Cogwheel Dial on Top Lid (`stepped_octagonal_cogwheel`, vy = 7..9)
  grid.steppedOctagonalCogwheel({
    cu: 6.5,
    cv: 6.5,
    w0: 7,
    w1: 8,
    radiusVox: 3,
    plane: 'xz',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });
  // Central Chronograph Seal Crystal & Alignment Pointer
  grid.box(6, 9, 6, 7, 10, 7, PAL.lensCrystal, MAT_BUCKET_METAL);
  grid.box(6, 9, 8, 7, 9, 10, PAL.redCopper, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_quest_unsealing_the_sunken_chronograph', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * Exported Descriptors (Items 5–12)
 * ========================================================================== */

const MONOCLE_ID = 'c4_cw_garment_flip_loupe_artificer_monocle';
const COAT_ID = 'c4_cw_garment_oilcloth_gear_pocket_coat';
const HALBERD_ROD_ID = 'c4_cw_wep_telescopic_surveyor_halberd_rod';
const HURDY_GURDY_ID = 'c4_cw_inst_handcrank_hurdy_gurdy_lute';
const WAFFLE_DISH_ID = 'c4_cw_dish_cogwheel_waffle_berry_brass_plate';
const FLASK_TEA_ID = 'c4_cw_dish_vacuum_flask_earl_grey_milk_tea';
const FERRET_PET_ID = 'c4_cw_pet_tame_ferret_pocket_companion';
const QUEST_CIPHER_ID = 'c4_cw_quest_unsealing_the_sunken_chronograph';

export const ATTIRE_ENTRIES = Object.freeze([
  (() => {
    const iconRecipe = makeIconRecipe(MONOCLE_ID, 'mat_c4_cw_metal', 'mat_c4_cw_matte', {
      outputSizePx: 96,
      bakeResolutionPx: 256,
    });
    const garmentMeta = {
      slot: 'face_accessory',
      shellLayer: 3,
      shellOffsetMeters: 0.034,
      bodyMask: ['NECK'],
      preserveMask: ['NECK', 'CHEST'],
      requiredBones: ['head', 'neck'],
      clearanceByRegion: {
        NECK: 0.034,
      },
      incompatibleTags: ['full_closed_visor_helm'],
      dyeChannels: {
        primary: true,
        secondary: true,
        hardwareFixed: true,
      },
      defaultPrimaryDyeId: 'dye_burnished_brass',
      defaultSecondaryDyeId: 'dye_red_copper_patina',
      collectionId: 'clockwork_orrery_scholars',
      acquisitionChannels: ['chronometer_lens_tinker_shop', 'orrery_curator_reward'],
      iconRecipe,
    };

    return Object.freeze({
      id: MONOCLE_ID,
      name: '三倍折叠放大镜黄铜考工单眼镜饰',
      nameEn: 'Triple Flip-Loupe Brass Artificer Monocle',
      lore: '钟表匠与古铭文鉴定师随身佩戴的八角黄铜单眼镜框，侧轴铰接两片可旋出叠合的水晶与琥珀滤光放大镜片，并系细红铜防坠耳链。',
      category: 'garment',
      domain: 'cultures',
      baseClass: 'IsekaiRelicAndGuildArtifactBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'garment', 'face_accessory', 'monocle_loupe'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.15, y: 0, z: -0.125 },
        max: { x: 0.15, y: 0.25, z: 0.125 },
      },
      colliders: [
        makeAabbCollider(`${MONOCLE_ID}_col_0`, MONOCLE_ID, { x: -0.14, y: 0, z: -0.12 }, { x: 0.14, y: 0.24, z: 0.12 }, 0, true),
      ],
      budget: {
        category: 'garment',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 84,
        declaredPrimitives: 38,
        maxVertices: 4200,
        declaredVertices: 1600,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.025,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe,
      garmentMeta,
      createInstance: () =>
        new OrreryCulturalArtifact({
          id: MONOCLE_ID,
          name: '三倍折叠放大镜黄铜考工单眼镜饰',
          nameEn: 'Triple Flip-Loupe Brass Artificer Monocle',
          lore: '侧轴铰接两片可旋出叠合水晶放大镜片的八角黄铜考工单眼镜饰。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'garment', 'face_accessory'],
          icon: `icon_${MONOCLE_ID}`,
          artifactCategory: 'otherworld_hero_keepsake',
          requiredGuildPlateRank: 'E',
          appraisalDifficultyDc: 11,
          garmentMeta,
          revealedTrueState: {
            trueNameZh: '三倍折叠放大镜黄铜考工单眼镜饰',
            alignmentAspect: 'blessed',
            trueRarity: 'rare',
            trueStats: { investigationBonus: 2 },
          },
        }),
      buildVisual: (ctx = {}) => buildFlipLoupeArtificerMonocle(ctx),
    });
  })(),

  (() => {
    const iconRecipe = makeIconRecipe(COAT_ID, 'mat_c4_cw_matte', 'mat_c4_cw_metal');
    const garmentMeta = {
      slot: 'cloak_backpiece',
      shellLayer: 4,
      shellOffsetMeters: 0.058,
      bodyMask: ['BACK', 'CHEST', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      preserveMask: ['NECK', 'FOREARM_L', 'FOREARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      clearanceByRegion: {
        BACK: 0.058,
        CHEST: 0.058,
        UPPER_ARM_L: 0.058,
        UPPER_ARM_R: 0.058,
      },
      incompatibleTags: ['rigid_tower_backpack'],
      dyeChannels: {
        primary: true,
        secondary: true,
        hardwareFixed: true,
      },
      defaultPrimaryDyeId: 'dye_oilcloth_slate',
      defaultSecondaryDyeId: 'dye_ochre_wax',
      collectionId: 'clockwork_orrery_scholars',
      acquisitionChannels: ['clockwork_society_quartermaster', 'tailor_commission'],
      iconRecipe,
    };

    return Object.freeze({
      id: COAT_ID,
      name: '防机油蜡布红铜搭扣考工风衣',
      nameEn: 'Oilcloth Copper-Clasp Artificer Duster Coat',
      lore: '专为出入蒸汽机房与潮湿地下遗迹缝制的双层涂蜡防油风衣，肩覆防滴水短披肩，胸前设三道红铜插销搭扣，下摆两侧配有容纳卷轴与备件盒的风琴褶大袋。',
      category: 'garment',
      domain: 'cultures',
      baseClass: 'IsekaiRelicAndGuildArtifactBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'garment', 'cloak_backpiece', 'oilcloth_coat'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.32, y: 0, z: -0.2 },
        max: { x: 0.32, y: 0.88, z: 0.2 },
      },
      colliders: [
        makeAabbCollider(`${COAT_ID}_col_0`, COAT_ID, { x: -0.3, y: 0, z: -0.19 }, { x: 0.3, y: 0.86, z: 0.19 }, 0, true),
      ],
      budget: {
        category: 'garment',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 84,
        declaredPrimitives: 56,
        maxVertices: 4200,
        declaredVertices: 2400,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.04,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe,
      garmentMeta,
      createInstance: () =>
        new OrreryCulturalArtifact({
          id: COAT_ID,
          name: '防机油蜡布红铜搭扣考工风衣',
          nameEn: 'Oilcloth Copper-Clasp Artificer Duster Coat',
          lore: '肩覆防滴水短披肩并缀红铜插销搭扣的防机油蜡布考工长风衣。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'garment', 'cloak_backpiece'],
          icon: `icon_${COAT_ID}`,
          artifactCategory: 'dimensional_satchel',
          requiredGuildPlateRank: 'D',
          appraisalDifficultyDc: 12,
          garmentMeta,
          revealedTrueState: {
            trueNameZh: '防机油蜡布红铜搭扣考工风衣',
            alignmentAspect: 'blessed',
            trueRarity: 'rare',
            dimensionalCarryBonusKg: 10,
            spatialSlotBonus: 4,
          },
        }),
      buildVisual: (ctx = {}) => buildOilclothGearPocketCoat(ctx),
    });
  })(),
]);

export const TOOL_AND_INSTRUMENT_ENTRIES = Object.freeze([
  (() => {
    const col = makeAabbCollider(
      `${HALBERD_ROD_ID}_col_0`,
      HALBERD_ROD_ID,
      { x: -0.22, y: 0, z: -0.16 },
      { x: 0.22, y: 1.62, z: 0.16 },
      0,
      true
    );
    const attachmentProfile = {
      primarySocket: 'grip.R',
      primaryGrip: makeSocketTransform('grip.R', 'hand.R', { x: 0, y: 0.68, z: 0 }, false),
      secondarySocket: 'grip.L',
      secondaryGrip: makeSocketTransform('grip.L', 'hand.L', { x: 0, y: 0.36, z: 0 }, false),
      stowSocket: 'back.high',
      stowGrip: makeSocketTransform('back.high', 'chest', { x: -0.05, y: 0.14, z: -0.15 }, false),
      inheritScale: false,
      clearanceShapes: [col],
      exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    };

    return Object.freeze({
      id: HALBERD_ROD_ID,
      name: '可伸缩水准标尺黄铜测绘戟杖',
      nameEn: 'Telescopic Leveling-Rod Brass Surveyor Halberd',
      lore: '野外考工队长兼具测地与防身功能的长柄复合兵械，杖杆刻红白水准高程分划并设黄铜旋紧箍与水准气泡仪，顶端锻合红铜包边钢月牙戟刃与测距钩。',
      category: 'weapon_tool',
      domain: 'cultures',
      baseClass: 'IsekaiRelicAndGuildArtifactBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'weapon_tool', 'halberd_rod', 'surveyor_tool'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.225, y: 0, z: -0.18 },
        max: { x: 0.225, y: 1.62, z: 0.18 },
      },
      colliders: [col],
      attachmentProfile,
      budget: {
        category: 'weapon_tool',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 64,
        declaredPrimitives: 44,
        maxVertices: 3000,
        declaredVertices: 1800,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.045,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(HALBERD_ROD_ID, 'mat_c4_cw_metal', 'mat_c4_cw_matte'),
      createInstance: () =>
        new OrreryCulturalArtifact({
          id: HALBERD_ROD_ID,
          name: '可伸缩水准标尺黄铜测绘戟杖',
          nameEn: 'Telescopic Leveling-Rod Brass Surveyor Halberd',
          lore: '红白高程分划伸缩杖杆配水准仪与月牙戟刃的考工测绘戟杖。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'weapon_tool', 'halberd'],
          icon: `icon_${HALBERD_ROD_ID}`,
          artifactCategory: 'unidentified_relic',
          requiredGuildPlateRank: 'C',
          appraisalDifficultyDc: 14,
          attachmentProfile,
          revealedTrueState: {
            trueNameZh: '可伸缩水准标尺黄铜测绘戟杖',
            alignmentAspect: 'blessed',
            trueRarity: 'rare',
            trueStats: { damageDice: '1d10+1', damageType: 'slashing', reachM: 3.0 },
          },
        }),
      buildVisual: (ctx = {}) => buildTelescopicSurveyorHalberdRod(ctx),
    });
  })(),

  (() => {
    const col = makeAabbCollider(
      `${HURDY_GURDY_ID}_col_0`,
      HURDY_GURDY_ID,
      { x: -0.24, y: 0, z: -0.16 },
      { x: 0.24, y: 0.62, z: 0.16 },
      0,
      true
    );
    const attachmentProfile = {
      primarySocket: 'grip.L',
      primaryGrip: makeSocketTransform('grip.L', 'hand.L', { x: 0, y: 0.34, z: 0.05 }, false),
      secondarySocket: 'grip.R',
      secondaryGrip: makeSocketTransform('grip.R', 'hand.R', { x: 0.06, y: 0.04, z: 0.02 }, false),
      stowSocket: 'back.low',
      stowGrip: makeSocketTransform('back.low', 'spine', { x: 0, y: 0.08, z: -0.15 }, false),
      inheritScale: false,
      clearanceShapes: [col],
      exclusiveChannels: ['HAND_L', 'HAND_R', 'BACK_CENTER'],
    };

    return Object.freeze({
      id: HURDY_GURDY_ID,
      name: '手摇八角齿轮擦弦轮琴',
      nameEn: 'Hand-Cranked Octagonal-Wheel Hurdy-Gurdy Lute',
      lore: '深受考工远征队喜爱的机械弦鸣乐器，右手摇动琴尾曲柄驱动涂松香的八角阶梯黄铜擦弦轮持续摩擦持续低音弦，左手按动切音木键奏响苍凉古遗迹叙事曲。',
      category: 'weapon_tool',
      domain: 'cultures',
      baseClass: 'IsekaiRelicAndGuildArtifactBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'weapon_tool', 'instrument', 'stepped_octagonal_cogwheel', 'hurdy_gurdy'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.245, y: 0, z: -0.175 },
        max: { x: 0.245, y: 0.63, z: 0.175 },
      },
      colliders: [col],
      attachmentProfile,
      budget: {
        category: 'weapon_tool',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 64,
        declaredPrimitives: 44,
        maxVertices: 3000,
        declaredVertices: 1750,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.035,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(HURDY_GURDY_ID, 'mat_c4_cw_matte', 'mat_c4_cw_metal'),
      createInstance: () =>
        new OrreryCulturalArtifact({
          id: HURDY_GURDY_ID,
          name: '手摇八角齿轮擦弦轮琴',
          nameEn: 'Hand-Cranked Octagonal-Wheel Hurdy-Gurdy Lute',
          lore: '手摇曲柄驱动松香八角阶梯黄铜擦弦轮鸣响的多声部轮琴。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'weapon_tool', 'instrument'],
          icon: `icon_${HURDY_GURDY_ID}`,
          artifactCategory: 'otherworld_hero_keepsake',
          requiredGuildPlateRank: 'D',
          appraisalDifficultyDc: 12,
          attachmentProfile,
          revealedTrueState: {
            trueNameZh: '手摇八角齿轮擦弦轮琴',
            alignmentAspect: 'blessed',
            trueRarity: 'rare',
            trueStats: { performanceBonus: 2, droneHarmonyAura: true },
          },
        }),
      buildVisual: (ctx = {}) => buildHandcrankHurdyGurdyLute(ctx),
    });
  })(),
]);

export const PASTRY_AND_TEA_ENTRIES = Object.freeze([
  Object.freeze({
    id: WAFFLE_DISH_ID,
    name: '红铜托盘齿轮华夫饼配浆果果酱',
    nameEn: 'Copper-Plated Cogwheel Waffles with Forest-Berry Compote',
    lore: '大天象仪馆午后观星讲席供应的招牌茶点，以定制八角阶梯齿轮铸铁模具烘出外脆内软的黄油华夫饼，盛于红铜浅盘并浇淋熬煮树莓蓝莓果酱与凝脂奶油。',
    category: 'dish_tableware',
    domain: 'cultures',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: ['cultures', 'neutral_clockwork_relic_expedition', 'dish_tableware', 'dish', 'cogwheel_waffle'],
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    bounds: {
      min: { x: -0.245, y: 0, z: -0.245 },
      max: { x: 0.245, y: 0.28, z: 0.245 },
    },
    colliders: [
      makeAabbCollider(`${WAFFLE_DISH_ID}_col_0`, WAFFLE_DISH_ID, { x: -0.23, y: 0, z: -0.23 }, { x: 0.23, y: 0.26, z: 0.23 }, 0, true),
    ],
    budget: {
      category: 'dish_tableware',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 48,
      declaredPrimitives: 32,
      maxVertices: 2400,
      declaredVertices: 1350,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['mat_c4_cw_tableware_single'],
      instanced: false,
      voxelSizeMeters: 0.035,
      usesSmoothPrimitives: false,
      geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
    },
    iconRecipe: makeIconRecipe(WAFFLE_DISH_ID, 'mat_c4_cw_tableware_single', 'mat_c4_cw_tableware_single', {
      outputSizePx: 96,
      bakeResolutionPx: 256,
    }),
    createInstance: () =>
      new MonsterCulinaryIngredientAndDishBase({
        id: WAFFLE_DISH_ID,
        name: '红铜托盘齿轮华夫饼配浆果果酱',
        nameEn: 'Copper-Plated Cogwheel Waffles with Forest-Berry Compote',
        lore: '八角阶梯齿轮铸铁模烘制的黄油华夫饼配树莓果酱与红铜托盘。',
        tags: ['cultures', 'neutral_clockwork_relic_expedition', 'dish'],
        icon: `icon_${WAFFLE_DISH_ID}`,
        entryKind: 'dish',
        prepRequirements: [
          {
            stepId: `${WAFFLE_DISH_ID}_iron_mold_press`,
            method: 'parboil',
            labelZh: '预热八角齿轮模具双面定型焦糖脆壳',
            checkSkill: '巧手',
            checkDc: 11,
            mandatoryForEdibility: false,
          },
        ],
        cookwareAndHeatSpec: {
          cookwareType: 'iron_skillet',
          heatLevel: 'medium_braise',
          cookDurationSec: 10,
          requiredIngredients: [
            { ingredientId: 'sweet_butter_egg_batter', qty: 1 },
            { ingredientId: 'wild_berry_compote_jar', qty: 1 },
          ],
        },
        nutritionAndBuffs: {
          caloriesKcal: 540,
          satietyRestore: 38,
          hpRestore: 14,
          manaRestore: 16,
          durationMinutes: 40,
          statModifiers: { DEX: 1 },
          wellFedBuffId: 'buff_cogwheel_waffle_dexterity',
          wellFedBuffNameZh: '考工茶点灵巧手感',
        },
        defaultTastingLineZh: '齿轮凹格里刚好蓄满酸甜浆果酱与奶油，一口咬下酥脆香甜！',
      }),
    buildVisual: (ctx = {}) => buildCogwheelWaffleBerryBrassPlate(ctx),
  }),

  Object.freeze({
    id: FLASK_TEA_ID,
    name: '双层黄铜保温瓶佛手柑伯爵奶茶',
    nameEn: 'Double-Walled Brass Vacuum-Flask Bergamot Earl Grey Milk Tea',
    lore: '考工学者夜间登顶观星台必备的抽真空双层黄铜保温瓶，外缠防冻鞍革握套，旋开红铜杯盖即可饮用掺入鲜牛乳与南洋佛手柑油的热伯爵红茶。',
    category: 'dish_tableware',
    domain: 'cultures',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: ['cultures', 'neutral_clockwork_relic_expedition', 'dish_tableware', 'dish', 'milk_tea_flask'],
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    bounds: {
      min: { x: -0.245, y: 0, z: -0.175 },
      max: { x: 0.245, y: 0.49, z: 0.175 },
    },
    colliders: [
      makeAabbCollider(`${FLASK_TEA_ID}_col_0`, FLASK_TEA_ID, { x: -0.23, y: 0, z: -0.16 }, { x: 0.23, y: 0.48, z: 0.16 }, 0, true),
    ],
    budget: {
      category: 'dish_tableware',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 48,
      declaredPrimitives: 28,
      maxVertices: 2400,
      declaredVertices: 1150,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['mat_c4_cw_tableware_single'],
      instanced: false,
      voxelSizeMeters: 0.035,
      usesSmoothPrimitives: false,
      geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
    },
    iconRecipe: makeIconRecipe(FLASK_TEA_ID, 'mat_c4_cw_tableware_single', 'mat_c4_cw_tableware_single', {
      outputSizePx: 96,
      bakeResolutionPx: 256,
    }),
    createInstance: () =>
      new MonsterCulinaryIngredientAndDishBase({
        id: FLASK_TEA_ID,
        name: '双层黄铜保温瓶佛手柑伯爵奶茶',
        nameEn: 'Double-Walled Brass Vacuum-Flask Bergamot Earl Grey Milk Tea',
        lore: '抽真空双层八角黄铜保温瓶盛装的热佛手柑伯爵鲜奶茶。',
        tags: ['cultures', 'neutral_clockwork_relic_expedition', 'dish'],
        icon: `icon_${FLASK_TEA_ID}`,
        entryKind: 'dish',
        prepRequirements: [
          {
            stepId: `${FLASK_TEA_ID}_steep_bergamot`,
            method: 'parboil',
            labelZh: '恒温闷泡佛手柑红茶并兑入温热鲜奶封瓶',
            checkSkill: '求生',
            checkDc: 10,
            mandatoryForEdibility: false,
          },
        ],
        cookwareAndHeatSpec: {
          cookwareType: 'dwarven_stockpot',
          heatLevel: 'gentle_simmer',
          cookDurationSec: 9,
          requiredIngredients: [
            { ingredientId: 'bergamot_black_tea_leaf', qty: 1 },
            { ingredientId: 'pasture_fresh_milk', qty: 1 },
          ],
        },
        nutritionAndBuffs: {
          caloriesKcal: 390,
          satietyRestore: 28,
          hpRestore: 12,
          manaRestore: 24,
          durationMinutes: 50,
          statModifiers: { WIS: 1 },
          resistancesGranted: ['cold'],
          wellFedBuffId: 'buff_vacuum_flask_stargazer_warmth',
          wellFedBuffNameZh: '观星夜巡清香暖意',
        },
        defaultTastingLineZh: '佛手柑柑橘清香融合丝滑热奶茶，在寒夜观星台上喝一杯通体舒泰。',
      }),
    buildVisual: (ctx = {}) => buildVacuumFlaskEarlGreyMilkTea(ctx),
  }),
]);

export const COMPANION_AND_QUEST_ENTRIES = Object.freeze([
  (() => {
    const col = makeAabbCollider(
      `${FERRET_PET_ID}_col_0`,
      FERRET_PET_ID,
      { x: -0.12, y: 0, z: -0.25 },
      { x: 0.12, y: 0.28, z: 0.25 },
      0,
      false
    );
    const creatureMeta = {
      rigCategory: 'quadruped',
      sizeTier: 'small_fauna',
      voxelSizeMeters: 0.03,
      bodyProfile: {
        raceId: 'ferret_small_fauna',
        stature: 0.26,
        shoulderWidth: 0.11,
        chestDepth: 0.12,
        waistWidth: 0.1,
        hipWidth: 0.11,
        armLength: 0.09,
        legLength: 0.1,
        headScale: 1.0,
        footPlaneY: 0,
      },
      sockets: [
        makeSocketTransform('neck', 'neck', { x: 0, y: 0.12, z: 0.12 }, false),
      ],
      colliders: [col],
      plainNamingVerified: true,
      animateStates: ['idle', 'bounding_trot', 'curious_stand', 'pipe_crawl_fetch', 'curl_sleep'],
    };

    return Object.freeze({
      id: FERRET_PET_ID,
      name: '白鼬',
      nameEn: 'White Ferret',
      lore: '常被考工钟表匠驯养于工坊与风衣大袋中的雪白细长小兽，颈系细红铜小铃，擅长钻入狭窄齿轮管道叼回掉落的黄铜垫圈并驱逐啃咬图纸的仓鼠，好感全凭姿态传达而绝无裸露数值。',
      category: 'pet',
      domain: 'cultures',
      baseClass: 'TameablePetArchetypeBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'pet', 'small_fauna', 'ferret', 'plain_fauna'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.15, y: 0, z: -0.27 },
        max: { x: 0.15, y: 0.3, z: 0.27 },
      },
      colliders: [col],
      creatureMeta,
      budget: {
        category: 'pet',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 110,
        declaredPrimitives: 46,
        maxVertices: 5400,
        declaredVertices: 1900,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.03,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(FERRET_PET_ID, 'mat_c4_cw_matte', 'mat_c4_cw_metal', {
        outputSizePx: 96,
        bakeResolutionPx: 256,
      }),
      createInstance: () =>
        new TameablePetArchetypeBase({
          id: FERRET_PET_ID,
          name: '白鼬',
          nameEn: 'White Ferret',
          lore: '灵巧钻管拾取细小铜件并守护制图纸卷的雪白工坊伴侣小兽。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'pet', 'ferret'],
          icon: `icon_${FERRET_PET_ID}`,
          sizeTier: 'small_fauna',
          bodySizeM: 0.42,
          voxelSize: 0.03,
          habitatMedium: 'terrestrial',
          dietType: 'predator',
          petSpeciesKey: 'white_workshop_ferret',
          favoriteBaits: [
            { itemId: 'boiled_quail_egg', labelZh: '剥壳水煮鹑蛋', latentBondShift: 26 },
            { itemId: 'minced_chicken_strip', labelZh: '嫩鸡胸肉条', latentBondShift: 20 },
          ],
          dislikedBaitIds: ['sour_pickled_turnip'],
          followGaitSpec: {
            gaitStyle: 'bounding_trot',
            idealFollowDistM: 1.35,
            catchUpSprintDistM: 4.5,
            strideFreqHz: 4.4,
            bobAmplitudeM: 0.045,
            canBoardSeafaringVessel: true,
          },
          fieldSpecialtySpec: {
            specialtyType: 'truffle_and_chest_sniff',
            detectionRadiusM: 15.0,
            cooldownSec: 28,
            baseSkillCheckBonus: 4,
            cueActionZh: '竖起圆耳抖动粉鼻，灵活钻向石缝暗格并发出轻快咕噜声示意',
          },
          homePremisesBehaviorSpec: {
            customerFootfallBonusPct: 0.15,
            pestAndRodentSuppressionPct: 0.88,
            nightBurglaryDeterrenceBonus: 0.18,
            preferredRestSlotType: 'pet_bed',
            idleShopBehaviorZh: '从修表柜台软垫探出雪白小脑袋好奇张望顾客，护住图纸不受鼠咬',
          },
        }),
      buildVisual: (ctx = {}) => buildTameFerretPocketCompanion(ctx),
    });
  })(),

  (() => {
    const col = makeAabbCollider(
      `${QUEST_CIPHER_ID}_col_0`,
      QUEST_CIPHER_ID,
      { x: -0.26, y: 0, z: -0.26 },
      { x: 0.26, y: 0.46, z: 0.26 },
      0,
      false
    );

    const questStages = [
      {
        id: 'stage_1_cipher_box',
        titleZh: '第一阶：铜齿密码匣外环星历校算',
        objectiveZh: '在大天象仪博物院检视打捞出水的多环铜齿密码匣，对准黄道岁差齿数开启匣内残卷。',
        skillChecks: [
          { skill: '调查', dc: 14, bypassWithItemTag: 'monocle_loupe', nextStageId: 'stage_2_drowned_pendulum_vault' },
          { skill: '奥秘', dc: 15, nextStageId: 'stage_2_drowned_pendulum_vault' },
        ],
      },
      {
        id: 'stage_2_drowned_pendulum_vault',
        titleZh: '第二阶：沉没水下钟室双摆锤调频',
        objectiveZh: '循海图潜入海岸淹没古钟室，以精工车床旋制补偿摆轮或强行卸开止逆棘爪。',
        branches: [
          {
            branchId: 'precision_harmonic_tuning',
            checkSkill: '巧手',
            dc: 15,
            worldMutationFlag: 'flag_sunken_chronograph_intact_harmonic',
            nextStageId: 'stage_3_orrery_synod_verdict',
          },
          {
            branchId: 'force_ratchet_release',
            checkSkill: '运动',
            dc: 13,
            triggersEncounterId: 'c3_cw_mon_ruin_clockwork_survey_automaton',
            worldMutationFlag: 'flag_sunken_chronograph_forced_open',
            nextStageId: 'stage_3_orrery_synod_verdict',
          },
        ],
      },
      {
        id: 'stage_3_orrery_synod_verdict',
        titleZh: '第三阶：大天象仪圆顶馆合龙与机芯归属',
        objectiveZh: '携复原的古天文钟擒纵核心返回大天象仪圆顶馆，抉择公开展陈授勋或密档封存。',
        resolutions: [
          {
            resolutionId: 'public_orrery_installation',
            standingDelta: 25,
            rewardGoldGp: 240,
            unlocksExhibitId: 'exhibit_sunken_chronograph_escapement_blueprint',
          },
          {
            resolutionId: 'sealed_punchcard_archive',
            standingDelta: 15,
            rewardGoldGp: 180,
            grantsRelicCalibrationPerk: true,
          },
        ],
      },
    ];

    return Object.freeze({
      id: QUEST_CIPHER_ID,
      name: '《沉没古天文钟擒纵复原考》与铜齿密码匣',
      nameEn: 'Unsealing the Sunken Chronograph Quest and Copper-Gear Cipher Box',
      lore: '发条遗迹考工学会三阶段分支解密任务信物：八角胡桃木与铆接红铜打造的水密密码匣，匣顶嵌可旋转八角阶梯黄铜星历密码盘，内藏沉没古天文钟复原图谱线索。',
      category: 'prop',
      domain: 'cultures',
      baseClass: 'QuestChainGraphBase',
      tags: ['cultures', 'neutral_clockwork_relic_expedition', 'prop', 'quest_chain', 'stepped_octagonal_cogwheel', 'cipher_box'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds: {
        min: { x: -0.28, y: 0, z: -0.28 },
        max: { x: 0.28, y: 0.48, z: 0.28 },
      },
      colliders: [col],
      interactionSockets: [
        makeInteractionSocket({
          id: `${QUEST_CIPHER_ID}_sock_dial`,
          entityId: QUEST_CIPHER_ID,
          floorId: 0,
          actionId: 'rotate_chronograph_cipher_dials',
          approachPos: { x: 0, y: 0, z: 0.65 },
          contactPos: { x: 0, y: 0, z: 0.35 },
          exitPos: { x: 0, y: 0, z: 0.75 },
        }),
      ],
      budget: {
        category: 'prop',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 64,
        declaredPrimitives: 40,
        maxVertices: 3200,
        declaredVertices: 1600,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.04,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(QUEST_CIPHER_ID, 'mat_c4_cw_metal', 'mat_c4_cw_matte', {
        outputSizePx: 96,
        bakeResolutionPx: 256,
      }),
      createInstance: () =>
        new QuestChainGraphBase({
          id: QUEST_CIPHER_ID,
          name: '《沉没古天文钟擒纵复原考》',
          nameEn: 'Unsealing the Sunken Chronograph',
          lore: '围绕沉没古天文钟铜齿密码匣展开的三阶段考工学会解密分支任务链。',
          tags: ['cultures', 'neutral_clockwork_relic_expedition', 'quest_chain', 'decryption'],
          icon: `icon_${QUEST_CIPHER_ID}`,
          regionId: 'clockwork_orrery_quarter',
          factionId: 'clockwork_survey_society',
          recommendedLevel: 4,
          prerequisiteFlags: [],
          linkedQuestIds: ['quest_clockwork_harbor_salvage'],
          yieldsExhibitIds: ['exhibit_sunken_chronograph_escapement_blueprint'],
          startStageId: 'stage_1_cipher_box',
          stages: questStages,
        }),
      buildVisual: (ctx = {}) => buildSunkenChronographCipherBox(ctx),
    });
  })(),
]);
