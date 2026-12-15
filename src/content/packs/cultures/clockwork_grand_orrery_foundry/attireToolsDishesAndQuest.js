/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/attireToolsDishesAndQuest.js
 * Sections 3, 4, 5 & 6 of Track C4-09 (Resculpt Wave R2-10h1) `pack_c4_culture_clockwork_grand_orrery_foundry`:
 *   5. c4_cw_garment_flip_loupe_artificer_monocle     (garment, face_accessory, layer 3, 0.034m, vs = 0.020m)
 *   6. c4_cw_garment_oilcloth_gear_pocket_coat        (garment, cloak_backpiece, layer 4, 0.058m, vs = 0.030m)
 *   7. c4_cw_wep_telescopic_surveyor_halberd_rod      (weapon_tool, grip.R + grip.L, stow back.high, vs = 0.024m)
 *   8. c4_cw_inst_handcrank_hurdy_gurdy_lute          (weapon_tool, grip.L + grip.R, stow back.low, vs = 0.022m)
 *   9. c4_cw_dish_cogwheel_waffle_berry_brass_plate   (dish_tableware, declaredDrawCalls: 1, vs = 0.016m)
 *  10. c4_cw_dish_vacuum_flask_earl_grey_milk_tea     (dish_tableware, declaredDrawCalls: 1, vs = 0.018m)
 *  11. c4_cw_pet_tame_ferret_pocket_companion         (TameablePetArchetypeBase, pet, plain name '白鼬', vs = 0.015m)
 *  12. c4_cw_quest_unsealing_the_sunken_chronograph   (QuestChainGraphBase, prop, 3-stage decryption quest, vs = 0.025m)
 */

import {
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  TameablePetArchetypeBase,
  QuestChainGraphBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { upgradeOrreryEntry } from './mastercraftPart1.js';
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
 * 3A. Triple Flip-Loupe Artificer Brass Monocle (`face_accessory`, layer 3, 0.034m, `vs = 0.020m`)
 * ========================================================================== */
function buildFlipLoupeArtificerMonocle(ctx = {}) {
  // 16 x 14 x 14 @ 0.020m -> 1,104v
  const grid = new OrreryVoxelGrid(16, 14, 14, 0.02);

  grid.chamferPrismY(3, 12, 0, 1, 4, 10, 2, PAL.timberWalnut, MAT_BUCKET_MATTE);
  grid.box(5, 1, 6, 9, 1, 8, PAL.berryCompote, MAT_BUCKET_MATTE);
  grid.box(7, 2, 7, 7, 4, 7, PAL.redCopper, MAT_BUCKET_METAL);

  for (let vy = 4; vy <= 11; vy += 1) {
    for (let vx = 4; vx <= 10; vx += 1) {
      const dx = Math.abs(vx - 7);
      const dy = Math.abs(vy - 7.5);
      if (dx <= 3 && dy <= 3.5 && dx + dy <= 5.2) {
        const isCore = dx <= 2 && dy <= 2.5 && dx + dy <= 3.6;
        if (isCore) {
          grid.set(vx, vy, 7, PAL.lensCrystal, MAT_BUCKET_MATTE);
        } else {
          grid.set(vx, vy, 7, PAL.agedBrass, MAT_BUCKET_METAL);
          grid.set(vx, vy, 6, PAL.redCopper, MAT_BUCKET_METAL);
        }
      }
    }
  }

  grid.box(10, 7, 6, 11, 8, 10, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(11, 5, 8, 14, 9, 8, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(12, 6, 8, 13, 8, 8, PAL.lensCrystal, MAT_BUCKET_MATTE);
  grid.box(11, 8, 10, 14, 12, 10, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(12, 9, 10, 13, 11, 10, PAL.aetherGold, MAT_BUCKET_MATTE);

  grid.box(3, 6, 6, 3, 7, 7, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(2, 2, 6, 3, 6, 6, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(3, 1, 6, 4, 2, 6, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_garment_flip_loupe_artificer_monocle', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 3B. Oilcloth Copper-Clasp Gear-Pocket Duster Coat (`cloak_backpiece`, layer 4, 0.058m, `vs = 0.030m`)
 * ========================================================================== */
function buildOilclothGearPocketCoat(ctx = {}) {
  // 22 x 29 x 14 @ 0.030m -> X: [-0.33, 0.33], Y: [0.0, 0.87], Z: [-0.21, 0.21]
  const grid = new OrreryVoxelGrid(22, 29, 14, 0.03);

  // 1-Voxel-Thin Flared Slate Oilcloth Duster Coat Shell grounded at vy = 0..20
  for (let vy = 0; vy <= 20; vy += 1) {
    const flare = vy <= 8 ? 1 : 0;
    const x0 = 3 - flare;
    const x1 = 18 + flare;
    grid.box(x0 + 1, vy, 3, x1 - 1, vy, 10, PAL.oilclothSlate, MAT_BUCKET_MATTE);
    grid.box(x0, vy, 4, x1, vy, 9, PAL.oilclothSlate, MAT_BUCKET_MATTE);
    grid.clearBox(x0 + 1, vy, 4, x1 - 1, vy, 9);
  }
  grid.clearBox(9, 0, 9, 12, 10, 11);
  grid.clearBox(10, 0, 2, 11, 7, 4);

  // 1-Voxel-Thin Waxed Ochre Shoulder Rain-Capelet (vy = 18..24)
  for (let vy = 18; vy <= 24; vy += 1) {
    const inset = vy >= 22 ? 1 : 0;
    grid.box(3 + inset, vy, 2, 18 - inset, vy, 11, PAL.oilclothOchre, MAT_BUCKET_MATTE);
    grid.box(2 + inset, vy, 3, 19 - inset, vy, 10, PAL.oilclothOchre, MAT_BUCKET_MATTE);
    grid.clearBox(4 + inset, vy, 4, 17 - inset, vy, 9);
  }

  // Upturned Saddle-Leather Storm Collar (vy = 24..28)
  grid.box(6, 24, 3, 15, 28, 8, PAL.saddleLeather, MAT_BUCKET_MATTE);
  grid.clearBox(7, 24, 4, 14, 28, 8);

  // Three Red-Copper Toggle Clasps & Brass Lapel Rivets across Front Chest (+Z = 10..11)
  for (const cy of [12, 16, 20]) {
    grid.box(8, cy, 10, 13, cy, 11, PAL.redCopper, MAT_BUCKET_METAL);
    grid.set(8, cy, 11, PAL.agedBrass, MAT_BUCKET_METAL);
    grid.set(13, cy, 11, PAL.agedBrass, MAT_BUCKET_METAL);
  }

  // Deep Pleated Saddle-Leather Blueprint & Gear Pockets on Both Flanks
  grid.box(1, 5, 5, 2, 12, 8, PAL.saddleLeather, MAT_BUCKET_MATTE);
  grid.box(19, 5, 5, 20, 12, 8, PAL.saddleLeather, MAT_BUCKET_MATTE);
  grid.set(1, 10, 6, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.set(20, 10, 6, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_garment_oilcloth_gear_pocket_coat', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 4A. Telescopic Graduated Surveyor Halberd Rod (`weapon_tool`, `vs = 0.024m`)
 * ========================================================================== */
function buildTelescopicSurveyorHalberdRod(ctx = {}) {
  // 18 x 66 x 12 @ 0.024m -> 1,720v
  const grid = new OrreryVoxelGrid(18, 66, 12, 0.024);

  grid.box(8, 0, 5, 9, 2, 6, PAL.darkIron, MAT_BUCKET_METAL);
  grid.box(7, 3, 4, 10, 5, 7, PAL.darkIron, MAT_BUCKET_METAL);

  grid.box(
    8,
    6,
    5,
    9,
    46,
    6,
    (_vx, vy) => ((((vy - 6) >> 2) & 1) === 0 ? PAL.porcelainCream : PAL.brickPrimary),
    MAT_BUCKET_MATTE
  );
  for (const cy of [18, 34]) {
    grid.box(7, cy, 4, 10, cy + 1, 7, PAL.agedBrass, MAT_BUCKET_METAL);
    grid.set(11, cy, 5, PAL.redCopper, MAT_BUCKET_METAL);
  }
  grid.box(10, 25, 5, 12, 29, 7, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(11, 26, 7, 11, 28, 7, PAL.lensCrystal, MAT_BUCKET_MATTE);

  grid.box(7, 47, 4, 10, 49, 7, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.sculptTaperedBlade({
    cx: 8,
    cz: 5,
    yStart: 50,
    yTip: 65,
    baseHalfW: 2,
    edgeColor: PAL.porcelainCream,
    coreColor: PAL.steelGrey,
    fullerColor: PAL.darkIron,
    matBucket: MAT_BUCKET_METAL,
  });

  grid.box(10, 50, 5, 13, 55, 6, PAL.redCopper, MAT_BUCKET_METAL);
  for (let vy = 47; vy <= 58; vy += 1) {
    const dy = Math.abs(vy - 52.5);
    const xTip = dy <= 2.5 ? 16 : dy <= 4.5 ? 15 : 14;
    grid.box(13, vy, 5, xTip - 1, vy, 6, PAL.steelGrey, MAT_BUCKET_METAL);
    grid.set(xTip, vy, 5, PAL.porcelainCream, MAT_BUCKET_METAL);
  }

  grid.box(4, 52, 5, 7, 54, 6, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(3, 49, 5, 4, 53, 6, PAL.redCopper, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_wep_telescopic_surveyor_halberd_rod', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 4B. Hand-Cranked Octagonal-Gear Hurdy-Gurdy Lute (`weapon_tool`, `vs = 0.022m`)
 * ========================================================================== */
function buildHandcrankHurdyGurdyLute(ctx = {}) {
  // 22 x 28 x 14 @ 0.022m -> 2,076v
  const grid = new OrreryVoxelGrid(22, 28, 14, 0.022);

  grid.box(9, 0, 5, 12, 3, 8, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(12, 0, 6, 16, 1, 7, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(15, 0, 7, 17, 1, 9, PAL.timberWalnut, MAT_BUCKET_MATTE);

  for (let vy = 3; vy <= 18; vy += 1) {
    let hw = 7;
    if (vy <= 4) hw = 5;
    else if (vy >= 10 && vy <= 12) hw = 5;
    else if (vy >= 13 && vy <= 16) hw = 6;
    else if (vy >= 17) hw = 4;
    grid.chamferPrismY(10 - hw, 11 + hw, vy, vy, 4, 8, 2, PAL.timberWalnut, MAT_BUCKET_MATTE);
    if (vy >= 5 && vy <= 16) {
      grid.chamferPrismY(11 - hw, 10 + hw, vy, vy, 5, 7, 1, 0, 0);
    }
    grid.chamferPrismY(11 - hw, 10 + hw, vy, vy, 9, 9, 1, PAL.timberOak, MAT_BUCKET_MATTE);
  }
  grid.clearBox(6, 7, 9, 6, 9, 9);
  grid.clearBox(15, 7, 9, 15, 9, 9);

  grid.steppedOctagonalCogwheel({
    cu: 10.5,
    cv: 9,
    w0: 9,
    w1: 10,
    radiusVox: 3,
    plane: 'xy',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: false,
  });

  grid.box(9, 12, 9, 12, 23, 11, PAL.timberWalnut, MAT_BUCKET_MATTE);
  for (let ky = 13; ky <= 21; ky += 2) {
    grid.set(7, ky, 10, PAL.porcelainCream, MAT_BUCKET_MATTE);
    grid.set(8, ky, 10, PAL.porcelainCream, MAT_BUCKET_MATTE);
  }
  grid.box(10, 4, 11, 11, 12, 11, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.box(8, 23, 5, 13, 27, 9, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(7, 24, 6, 14, 24, 7, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(7, 26, 6, 14, 26, 7, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_inst_handcrank_hurdy_gurdy_lute', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 5A. Red-Copper Tray Cogwheel Waffle & Berry Compote (`dish_tableware`, `1 DC`, `vs = 0.016m`)
 * ========================================================================== */
function buildCogwheelWaffleBerryBrassPlate(ctx = {}) {
  // 18 x 10 x 18 @ 0.016m -> 1,776v (1 DC)
  const grid = new OrreryVoxelGrid(18, 10, 18, 0.016);

  grid.chamferPrismY(3, 14, 0, 0, 3, 14, 3, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.chamferPrismY(1, 16, 1, 2, 1, 16, 4, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.chamferPrismY(3, 14, 2, 2, 3, 14, 3, PAL.porcelainCream, MAT_BUCKET_MATTE);

  grid.steppedOctagonalCogwheel({
    cu: 8,
    cv: 8.5,
    w0: 3,
    w1: 4,
    radiusVox: 4,
    plane: 'xz',
    rimHex: PAL.waffleGold,
    toothHex: 0xb87b2e,
    matBucket: MAT_BUCKET_MATTE,
    hollowSpokes: false,
  });
  grid.chamferPrismY(5, 11, 5, 6, 6, 11, 1, PAL.waffleGold, MAT_BUCKET_MATTE);
  grid.set(7, 6, 8, PAL.berryCompote, MAT_BUCKET_MATTE);
  grid.set(9, 6, 8, PAL.berryCompote, MAT_BUCKET_MATTE);
  grid.set(7, 6, 10, PAL.berryCompote, MAT_BUCKET_MATTE);
  grid.set(9, 6, 10, PAL.berryCompote, MAT_BUCKET_MATTE);

  grid.chamferPrismY(6, 10, 7, 7, 7, 10, 1, PAL.berryCompote, MAT_BUCKET_MATTE);
  grid.box(7, 8, 8, 9, 8, 9, PAL.porcelainCream, MAT_BUCKET_MATTE);
  grid.set(8, 9, 8, PAL.berryCompote, MAT_BUCKET_MATTE);

  grid.box(12, 3, 11, 14, 4, 13, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.set(13, 4, 12, PAL.berryCompote, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_dish_cogwheel_waffle_berry_brass_plate', grid, ctx, {
    yOffset: 0,
    maxBuckets: 1,
    materialKeys: { matte: 'mat_c4_cw_tableware_single' },
  });
}

/* ============================================================================
 * 5B. Double-Walled Brass Vacuum Flask & Earl Grey Milk Tea (`dish_tableware`, `1 DC`, `vs = 0.018m`)
 * ========================================================================== */
function buildVacuumFlaskEarlGreyMilkTea(ctx = {}) {
  // 18 x 22 x 14 @ 0.018m -> 1,392v (1 DC)
  const grid = new OrreryVoxelGrid(18, 22, 14, 0.018);

  grid.chamferPrismY(1, 16, 0, 0, 2, 11, 2, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.chamferPrismY(2, 15, 1, 1, 3, 10, 1, PAL.timberWalnut, MAT_BUCKET_MATTE);

  grid.chamferPrismY(3, 9, 2, 5, 3, 9, 2, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.chamferPrismY(3, 9, 6, 13, 3, 9, 2, PAL.saddleLeather, MAT_BUCKET_MATTE);
  grid.box(6, 7, 9, 6, 12, 9, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.chamferPrismY(3, 9, 14, 16, 3, 9, 2, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.chamferPrismY(4, 8, 17, 18, 4, 8, 1, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.box(5, 19, 5, 7, 20, 7, PAL.agedBrass, MAT_BUCKET_MATTE);

  grid.chamferPrismY(11, 15, 2, 7, 4, 8, 1, PAL.redCopper, MAT_BUCKET_MATTE);
  grid.box(12, 7, 5, 14, 7, 7, 0xc99663, MAT_BUCKET_MATTE);
  grid.set(14, 8, 6, PAL.aetherGold, MAT_BUCKET_MATTE);
  grid.box(16, 3, 6, 16, 6, 6, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.set(15, 3, 6, PAL.agedBrass, MAT_BUCKET_MATTE);
  grid.set(15, 6, 6, PAL.agedBrass, MAT_BUCKET_MATTE);

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_dish_vacuum_flask_earl_grey_milk_tea', grid, ctx, {
    yOffset: 0,
    maxBuckets: 1,
    materialKeys: { matte: 'mat_c4_cw_tableware_single' },
  });
}

/* ============================================================================
 * 6A. Tame Workshop Companion White Ferret (`白鼬`, `TameablePetArchetypeBase`, `pet`, `vs = 0.015m`)
 * ========================================================================== */
function buildTameFerretPocketCompanion(ctx = {}) {
  // 20 x 20 x 36 @ 0.015m -> 3,724v (`creature` craft bucket: 1,600 <= v <= 5,400)
  const grid = new OrreryVoxelGrid(20, 20, 36, 0.015);
  const cx = 9.5;

  for (const side of [-1, 1]) {
    const px = cx + side * 2.4;
    grid.ellipsoid(px, 1.0, 24.5, 1.5, 1.1, 2.0, PAL.ferretCream, MAT_BUCKET_MATTE);
    grid.ellipsoid(px, 1.0, 12.0, 1.6, 1.1, 2.2, PAL.ferretCream, MAT_BUCKET_MATTE);
    grid.sculptTaperedSpine(
      [
        { x: px, y: 1.5, z: 24.0, r: 1.3, color: PAL.ferretCream },
        { x: cx + side * 2.0, y: 5.5, z: 23.2, r: 1.7, color: PAL.ferretWhite },
      ],
      { matBucket: MAT_BUCKET_MATTE, stepsPerSeg: 6 }
    );
    grid.sculptTaperedSpine(
      [
        { x: px, y: 1.5, z: 11.8, r: 1.4, color: PAL.ferretCream },
        { x: cx + side * 2.2, y: 6.2, z: 12.8, r: 1.9, color: PAL.ferretWhite },
      ],
      { matBucket: MAT_BUCKET_MATTE, stepsPerSeg: 6 }
    );
  }

  grid.sculptTaperedSpine(
    [
      { x: cx, y: 6.2, z: 11.0, rx: 2.6, ry: 2.4, rz: 2.6, color: PAL.ferretWhite },
      { x: cx, y: 8.6, z: 16.5, rx: 2.9, ry: 2.7, rz: 3.0, color: PAL.ferretWhite },
      { x: cx, y: 7.4, z: 22.0, rx: 2.7, ry: 2.5, rz: 2.8, color: PAL.ferretWhite },
      { x: cx, y: 9.8, z: 26.2, rx: 2.3, ry: 2.4, rz: 2.3, color: PAL.ferretWhite },
      { x: cx, y: 12.6, z: 29.0, rx: 2.6, ry: 2.4, rz: 2.8, color: PAL.ferretWhite },
      { x: cx, y: 11.8, z: 32.2, rx: 1.6, ry: 1.5, rz: 1.9, color: PAL.ferretCream },
    ],
    {
      matBucket: MAT_BUCKET_MATTE,
      stepsPerSeg: 8,
      colorFn: (_x, _y, _z, _t, _dx, dy) => (dy < -0.35 ? PAL.ferretCream : PAL.ferretWhite),
    }
  );

  grid.ellipsoid(cx, 9.6, 25.8, 2.7, 2.2, 1.2, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(9, 6, 26, 10, 7, 27, PAL.agedBrass, MAT_BUCKET_METAL);

  grid.ellipsoid(cx - 2.1, 15.2, 28.2, 1.2, 1.5, 0.9, PAL.ferretCream, MAT_BUCKET_MATTE);
  grid.ellipsoid(cx + 2.1, 15.2, 28.2, 1.2, 1.5, 0.9, PAL.ferretCream, MAT_BUCKET_MATTE);
  grid.set(7, 13, 31, PAL.ferretTailTip, MAT_BUCKET_MATTE);
  grid.set(12, 13, 31, PAL.ferretTailTip, MAT_BUCKET_MATTE);
  grid.box(9, 11, 33, 10, 12, 34, 0xd99b9b, MAT_BUCKET_MATTE);

  grid.sculptTaperedSpine(
    [
      { x: cx, y: 6.0, z: 11.0, r: 1.9, color: PAL.ferretWhite },
      { x: cx + 0.4, y: 4.5, z: 7.0, r: 2.1, color: PAL.ferretWhite },
      { x: cx + 0.6, y: 3.6, z: 4.5, r: 1.8, color: PAL.ferretWhite },
    ],
    { matBucket: MAT_BUCKET_MATTE, stepsPerSeg: 7 }
  );
  grid.sculptTaperedSpine(
    [
      { x: cx + 0.6, y: 3.4, z: 4.2, r: 1.7, color: PAL.ferretTailTip },
      { x: cx + 0.8, y: 2.8, z: 1.8, r: 1.1, color: PAL.ferretTailTip },
    ],
    { matBucket: MAT_BUCKET_MATTE, stepsPerSeg: 6 }
  );

  grid.pruneFloatingVoxels();
  return buildGreedyOrreryAssetHandle('c4_cw_pet_tame_ferret_pocket_companion', grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
  });
}

/* ============================================================================
 * 6B. Sunken Chronograph Copper-Gear Cipher Box (`QuestChainGraphBase`, `prop`, `vs = 0.025m`)
 * ========================================================================== */
function buildSunkenChronographCipherBox(ctx = {}) {
  // 20 x 18 x 20 @ 0.025m -> X: [-0.25, 0.25], Y: [0.0, 0.45], Z: [-0.25, 0.25]
  const grid = new OrreryVoxelGrid(20, 18, 20, 0.025);

  const stampFacetedBox = (y0, y1, r, col, mat) => {
    grid.box(10 - r + 2, y0, 10 - r, 9 + r - 2, y1, 9 + r, col, mat);
    grid.box(10 - r, y0, 10 - r + 2, 9 + r, y1, 9 + r - 2, col, mat);
  };

  // Grounded Faceted-Octagonal Walnut & Riveted Red-Copper Water-Sealed Strongbox Body (vy = 0..10)
  stampFacetedBox(0, 1, 7, PAL.redCopper, MAT_BUCKET_METAL);
  stampFacetedBox(2, 8, 7, PAL.timberWalnut, MAT_BUCKET_MATTE);
  stampFacetedBox(9, 10, 7, PAL.redCopper, MAT_BUCKET_METAL);

  // Cardinal Red-Copper Ribbed Straps, Iron Side Carry Handles & Front Brass Key-Escutcheon Clasp (+Z)
  grid.box(9, 1, 2, 10, 10, 3, PAL.redCopper, MAT_BUCKET_METAL);
  grid.box(2, 4, 8, 2, 6, 11, PAL.darkIron, MAT_BUCKET_METAL);
  grid.box(17, 4, 8, 17, 6, 11, PAL.darkIron, MAT_BUCKET_METAL);
  grid.box(8, 3, 16, 11, 8, 17, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.clearBox(9, 5, 17, 10, 6, 17);

  // Dual-Ring Stepped Octagonal Brass Astrological Cipher Dial on Top Lid (vy = 11..14)
  grid.steppedOctagonalCogwheel({
    cu: 9.5,
    cv: 9.5,
    w0: 11,
    w1: 12,
    radiusVox: 5,
    plane: 'xz',
    rimHex: PAL.agedBrass,
    toothHex: PAL.redCopper,
    matBucket: MAT_BUCKET_METAL,
    hollowSpokes: true,
  });
  stampFacetedBox(13, 14, 3, PAL.redCopper, MAT_BUCKET_METAL);

  // Central Chronograph Seal Crystal & Vernier Alignment Pointers (vy = 14..17)
  grid.box(8, 15, 8, 11, 17, 11, PAL.lensCrystal, MAT_BUCKET_MATTE);
  grid.box(9, 14, 12, 10, 14, 15, PAL.agedBrass, MAT_BUCKET_METAL);
  grid.box(12, 14, 9, 14, 14, 10, PAL.agedBrass, MAT_BUCKET_METAL);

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

export const ATTIRE_ENTRIES = Object.freeze(
  [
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
        min: { x: -0.16, y: 0, z: -0.14 },
        max: { x: 0.16, y: 0.28, z: 0.14 },
      },
      colliders: [
        makeAabbCollider(`${MONOCLE_ID}_col_0`, MONOCLE_ID, { x: -0.15, y: 0, z: -0.13 }, { x: 0.15, y: 0.26, z: 0.13 }, 0, true),
      ],
      budget: {
        category: 'garment',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 84,
        declaredPrimitives: 44,
        maxVertices: 4200,
        declaredVertices: 2400,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.02,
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
        min: { x: -0.33, y: 0, z: -0.21 },
        max: { x: 0.33, y: 0.87, z: 0.21 },
      },
      colliders: [
        makeAabbCollider(`${COAT_ID}_col_0`, COAT_ID, { x: -0.31, y: 0, z: -0.19 }, { x: 0.31, y: 0.85, z: 0.19 }, 0, true),
      ],
      budget: {
        category: 'garment',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 84,
        declaredPrimitives: 60,
        maxVertices: 4200,
        declaredVertices: 2400,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.03,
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
  ].map(upgradeOrreryEntry)
);

export const TOOL_AND_INSTRUMENT_ENTRIES = Object.freeze(
  [
  (() => {
    const col = makeAabbCollider(
      `${HALBERD_ROD_ID}_col_0`,
      HALBERD_ROD_ID,
      { x: -0.21, y: 0, z: -0.14 },
      { x: 0.21, y: 1.58, z: 0.14 },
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
        min: { x: -0.216, y: 0, z: -0.144 },
        max: { x: 0.216, y: 1.584, z: 0.144 },
      },
      colliders: [col],
      attachmentProfile,
      budget: {
        category: 'weapon_tool',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 64,
        declaredPrimitives: 50,
        maxVertices: 3000,
        declaredVertices: 2600,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.024,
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
      { x: -0.24, y: 0, z: -0.15 },
      { x: 0.24, y: 0.61, z: 0.15 },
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
        min: { x: -0.242, y: 0, z: -0.154 },
        max: { x: 0.242, y: 0.616, z: 0.154 },
      },
      colliders: [col],
      attachmentProfile,
      budget: {
        category: 'weapon_tool',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 64,
        declaredPrimitives: 50,
        maxVertices: 3000,
        declaredVertices: 2800,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.022,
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
  ].map(upgradeOrreryEntry)
);

export const PASTRY_AND_TEA_ENTRIES = Object.freeze(
  [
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
      min: { x: -0.144, y: 0, z: -0.144 },
      max: { x: 0.144, y: 0.16, z: 0.144 },
    },
    colliders: [
      makeAabbCollider(`${WAFFLE_DISH_ID}_col_0`, WAFFLE_DISH_ID, { x: -0.14, y: 0, z: -0.14 }, { x: 0.14, y: 0.155, z: 0.14 }, 0, true),
    ],
    budget: {
      category: 'dish_tableware',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 48,
      declaredPrimitives: 36,
      maxVertices: 2400,
      declaredVertices: 2200,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['mat_c4_cw_tableware_single'],
      instanced: false,
      voxelSizeMeters: 0.016,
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
      min: { x: -0.162, y: 0, z: -0.126 },
      max: { x: 0.162, y: 0.396, z: 0.126 },
    },
    colliders: [
      makeAabbCollider(`${FLASK_TEA_ID}_col_0`, FLASK_TEA_ID, { x: -0.155, y: 0, z: -0.12 }, { x: 0.155, y: 0.39, z: 0.12 }, 0, true),
    ],
    budget: {
      category: 'dish_tableware',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 48,
      declaredPrimitives: 34,
      maxVertices: 2400,
      declaredVertices: 2200,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['mat_c4_cw_tableware_single'],
      instanced: false,
      voxelSizeMeters: 0.018,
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
            labelZh: '恒温闷泡红茶兑入温奶封瓶',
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
  ].map(upgradeOrreryEntry)
);

export const COMPANION_AND_QUEST_ENTRIES = Object.freeze(
  [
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
      voxelSizeMeters: 0.015,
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
        declaredPrimitives: 64,
        maxVertices: 5400,
        declaredVertices: 4800,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.015,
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
          voxelSize: 0.015,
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
      { x: -0.24, y: 0, z: -0.24 },
      { x: 0.24, y: 0.44, z: 0.24 },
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
        min: { x: -0.25, y: 0, z: -0.25 },
        max: { x: 0.25, y: 0.45, z: 0.25 },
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
        declaredPrimitives: 46,
        maxVertices: 3200,
        declaredVertices: 2800,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c4_cw_matte', 'mat_c4_cw_metal'],
        instanced: false,
        voxelSizeMeters: 0.025,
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
  ].map(upgradeOrreryEntry)
);
