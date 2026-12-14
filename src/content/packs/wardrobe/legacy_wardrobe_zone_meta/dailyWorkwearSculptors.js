/**
 * @file src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js
 * Deliverable B: 20 multi-cultural daily casual & occupational workwear garments
 * (`category: 'garment'`, domain: 'wardrobe') across 6 everyday professions:
 * - Farming & Pastoral (4): 粗麻农夫衫, 草编遮阳帽, 牧羊毛毡背, 防泥绑腿裤
 * - Culinary & Cellar Brewing (3): 白布厨师服, 双排扣围裙, 酒窖防潮衣
 * - Forging & Mining (3): 厚牛皮锻裙, 隔热护臂衫, 矿工帆布服
 * - Alchemy & Herbalism (3): 多袋药师袍, 防溅皮围胸, 采药轻便衫
 * - Commerce & Wayfaring (4): 丝领行商褂, 多扣账房衣, 驼队防风袍, 驿卒短夹克
 * - Fishery & Boatwork (3): 桐油渔夫衣, 涉水高腰裤, 船工粗布衫
 *
 * Every garment is grounded at y = 0, supports dual-channel dynamic fabric dyeing
 * with invariant fixed hardware, and carries Route C hybridRenderHints.
 */

import {
  CH_EMPTY,
  CH_PRIMARY,
  CH_SECONDARY,
  CH_FIXED,
  SHADE_BASE,
  SHADE_DARK,
  SHADE_LIGHT,
  WorkwearVoxelGrid,
} from './workwearVoxelMesher.js';

const HW_AGED_BRASS = 0xc99b44;
const HW_RED_COPPER = 0xc26c3b;
const HW_DARK_IRON = 0x3d434d;
const HW_VEINSILVER = 0xb8d0e6;
const HW_HORN_BUTTON = 0x6e4a2e;
const HW_RAW_LEATHER = 0x523420;
const HW_REAGENT_GREEN = 0x4db382;
const HW_REAGENT_AMBER = 0xe39b32;
const HW_HEMP_CORD = 0xd9caa3;

/**
 * Shared sculptural builders tailored per occupational garment silhouette.
 */
function buildTunicTorsoShell(g, opts) {
  const {
    hemY1 = 15,
    sleeveY0 = 8,
    sleeveY1 = 14,
    sleeveSpan = 3,
    hasElbowPatch = false,
    hasVambrace = false,
    buttonHex = HW_HORN_BUTTON,
    accentHex = HW_AGED_BRASS,
  } = opts;

  // Lower hem band grounded at y = 0 + main torso shell
  g.octagonalShellBand(11, 8, 0, 3, 7, 5, 2, CH_PRIMARY, SHADE_DARK);
  g.stitchedPipingBand(11, 8, 0, 7, 5, CH_SECONDARY);
  g.octagonalShellBand(11, 8, 3, hemY1 - 3, 6, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(11, 8, hemY1 - 3, hemY1, 7, 5, 2, CH_PRIMARY, SHADE_LIGHT);

  // Collar yoke & front button placket (+Z front at z = 12..13)
  g.octagonalShellBand(11, 8, hemY1, hemY1 + 2, 4, 4, 2, CH_SECONDARY, SHADE_LIGHT);
  g.box(10, 2, 12, 12, hemY1, 13, CH_SECONDARY, SHADE_BASE);
  g.box(9, 4, 12, 9, hemY1 - 2, 12, CH_SECONDARY, SHADE_DARK);

  // Rolled or cuffed left/right sleeves
  g.box(4 - sleeveSpan, sleeveY0, 6, 4, sleeveY1, 10, CH_PRIMARY, SHADE_BASE);
  g.box(18, sleeveY0, 6, 18 + sleeveSpan, sleeveY1, 10, CH_PRIMARY, SHADE_BASE);
  g.box(4 - sleeveSpan, sleeveY0, 6, 4, sleeveY0 + 1, 10, CH_SECONDARY, SHADE_LIGHT);
  g.box(18, sleeveY0, 6, 18 + sleeveSpan, sleeveY0 + 1, 10, CH_SECONDARY, SHADE_LIGHT);

  if (hasElbowPatch) {
    g.box(4 - sleeveSpan, sleeveY0 + 2, 5, 3, sleeveY0 + 4, 7, CH_SECONDARY, SHADE_DARK);
    g.box(19, sleeveY0 + 2, 5, 18 + sleeveSpan, sleeveY0 + 4, 7, CH_SECONDARY, SHADE_DARK);
  }
  if (hasVambrace) {
    g.box(4 - sleeveSpan, sleeveY0, 5, 3, sleeveY0 + 3, 11, CH_FIXED, HW_RAW_LEATHER);
    g.box(19, sleeveY0, 5, 18 + sleeveSpan, sleeveY0 + 3, 11, CH_FIXED, HW_RAW_LEATHER);
    g.setFixed(4 - sleeveSpan, sleeveY0 + 1, 10, accentHex);
    g.setFixed(18 + sleeveSpan, sleeveY0 + 1, 10, accentHex);
  }

  // Front buttons & hardware studs
  for (let by = 4; by <= hemY1 - 1; by += 3) {
    g.setFixed(11, by, 13, buttonHex);
  }
  g.setFixed(11, hemY1, 12, accentHex);
}

// ============================================================================
// 1. 农牧 (4 件): 粗麻农夫衫, 草编遮阳帽, 牧羊毛毡背, 防泥绑腿裤
// ============================================================================

function sculptFarmHempShirt() {
  const g = new WorkwearVoxelGrid(22, 20, 16, 0.025);
  buildTunicTorsoShell(g, {
    hemY1: 15,
    sleeveY0: 8,
    sleeveY1: 14,
    sleeveSpan: 3,
    hasElbowPatch: true,
    buttonHex: HW_HEMP_CORD,
    accentHex: HW_HORN_BUTTON,
  });
  // Side field-tool patch pocket & hemp cross-lacing at V-collar
  g.box(6, 3, 12, 9, 7, 13, CH_SECONDARY, SHADE_DARK);
  g.setFixed(10, 13, 13, HW_HEMP_CORD);
  g.setFixed(12, 13, 13, HW_HEMP_CORD);
  return g;
}

function sculptFarmStrawSunhat() {
  const g = new WorkwearVoxelGrid(24, 12, 24, 0.024);
  // Grounded chin-tie ribbon tails touching y = 0 + wide stepped wheat-straw brim (y = 2..4)
  g.box(5, 0, 11, 6, 3, 13, CH_SECONDARY, SHADE_DARK);
  g.box(18, 0, 11, 19, 3, 13, CH_SECONDARY, SHADE_DARK);
  g.octagonalShellBand(12, 12, 2, 3, 10, 10, 4, CH_PRIMARY, SHADE_BASE);
  g.stitchedPipingBand(12, 12, 2, 10, 10, CH_PRIMARY);
  g.octagonalShellBand(12, 12, 3, 4, 8, 8, 2, CH_PRIMARY, SHADE_LIGHT);

  // Dyed cotton sweatband ribbon & ventilated woven crown dome (y = 4..10)
  g.octagonalShellBand(12, 12, 4, 5, 6, 6, 2, CH_SECONDARY, SHADE_BASE);
  g.octagonalShellBand(12, 12, 6, 8, 6, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(12, 12, 8, 10, 4, 4, 4, CH_PRIMARY, SHADE_LIGHT);
  g.box(8, 4, 6, 16, 5, 7, CH_SECONDARY, SHADE_LIGHT);
  // Copper vent eyelets, straw knot & wheat-stalk hat pin
  g.setFixed(6, 5, 12, HW_RED_COPPER);
  g.setFixed(18, 5, 12, HW_RED_COPPER);
  g.setFixed(12, 1, 12, HW_HORN_BUTTON);
  g.box(17, 4, 14, 18, 6, 16, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptFarmFeltShepherdVest() {
  const g = new WorkwearVoxelGrid(22, 20, 16, 0.025);
  // Sleeveless pressed-wool gilet grounded at waist hem y = 0 with fluffy shearling trim
  g.octagonalShellBand(11, 8, 0, 2, 7, 5, 2, CH_SECONDARY, SHADE_LIGHT);
  g.stitchedPipingBand(11, 8, 0, 7, 5, CH_SECONDARY);
  g.octagonalShellBand(11, 8, 2, 15, 6, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.box(6, 4, 3, 16, 13, 4, CH_PRIMARY, SHADE_DARK);

  // Shearling fleece lapel borders & shoulder yokes
  g.box(8, 3, 12, 10, 16, 13, CH_SECONDARY, SHADE_LIGHT);
  g.box(12, 3, 12, 14, 16, 13, CH_SECONDARY, SHADE_LIGHT);
  g.box(4, 13, 6, 6, 16, 10, CH_SECONDARY, SHADE_BASE);
  g.box(16, 13, 6, 18, 16, 10, CH_SECONDARY, SHADE_BASE);

  // Horn toggle clasps & brass shepherd whistle on cord
  for (const ty of [4, 8, 12]) {
    g.box(10, ty, 13, 12, ty, 13, CH_FIXED, HW_HORN_BUTTON);
  }
  g.box(6, 5, 12, 8, 8, 13, CH_PRIMARY, SHADE_LIGHT);
  g.setFixed(7, 7, 13, HW_RED_COPPER);
  g.box(14, 9, 13, 15, 12, 13, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptFarmMudguardPuttees() {
  const g = new WorkwearVoxelGrid(20, 24, 14, 0.025);
  // Left & right ankle-wrapped puttee cuffs grounded at y = 0..8
  for (const lx of [6, 13]) {
    g.octagonalShellBand(lx, 7, 0, 7, 3, 3, 2, CH_SECONDARY, SHADE_BASE);
    g.stitchedPipingBand(lx, 7, 0, 3, 3, CH_SECONDARY);
    g.box(lx - 2, 2, 9, lx + 2, 3, 10, CH_SECONDARY, SHADE_DARK);
    g.box(lx - 2, 5, 9, lx + 2, 6, 10, CH_SECONDARY, SHADE_LIGHT);
    g.setFixed(lx + 2, 6, 8, HW_DARK_IRON);

    // Oiled-leather knee guard & upper twill thigh leg (y = 8..17)
    g.octagonalShellBand(lx, 7, 8, 17, 3, 3, 2, CH_PRIMARY, SHADE_BASE);
    g.box(lx - 2, 10, 10, lx + 1, 13, 11, CH_FIXED, HW_RAW_LEATHER);
  }
  // Joined pelvis waistband & forged iron buckle (y = 17..22)
  g.octagonalShellBand(10, 7, 17, 21, 7, 4, 2, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(10, 7, 21, 22, 7, 4, 2, CH_SECONDARY, SHADE_BASE);
  g.box(9, 20, 11, 11, 22, 12, CH_FIXED, HW_AGED_BRASS);
  return g;
}

// ============================================================================
// 2. 厨酿 (3 件): 白布厨师服, 双排扣围裙, 酒窖防潮衣
// ============================================================================

function sculptCookWhiteChefCoat() {
  const g = new WorkwearVoxelGrid(22, 20, 16, 0.025);
  buildTunicTorsoShell(g, {
    hemY1: 15,
    sleeveY0: 6,
    sleeveY1: 14,
    sleeveSpan: 3,
    buttonHex: HW_VEINSILVER,
    accentHex: HW_RED_COPPER,
  });
  // Double-breasted overlap front panel, knotted chef buttons & rolled neck kerchief
  g.box(8, 2, 12, 14, 14, 13, CH_PRIMARY, SHADE_LIGHT);
  for (const by of [4, 7, 10, 13]) {
    g.setFixed(9, by, 13, HW_HORN_BUTTON);
    g.setFixed(13, by, 13, HW_HORN_BUTTON);
  }
  g.box(9, 13, 13, 13, 16, 14, CH_SECONDARY, SHADE_BASE);
  g.box(10, 10, 13, 12, 13, 14, CH_SECONDARY, SHADE_DARK);
  // Left sleeve tasting-spoon pocket
  g.setFixed(2, 10, 9, HW_RED_COPPER);
  return g;
}

function sculptCookDoubleButtonApron() {
  const g = new WorkwearVoxelGrid(20, 18, 16, 0.024);
  // Pleated wrap-around kitchen skirt apron grounded at y = 0..11 + rear waist bow
  g.octagonalShellBand(10, 8, 0, 10, 7, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.stitchedPipingBand(10, 8, 0, 7, 5, CH_SECONDARY);
  g.box(5, 2, 12, 6, 9, 13, CH_PRIMARY, SHADE_DARK);
  g.box(14, 2, 12, 15, 9, 13, CH_PRIMARY, SHADE_DARK);
  g.box(5, 1, 2, 15, 9, 4, CH_EMPTY);
  g.octagonalShellBand(10, 8, 10, 12, 7, 5, 2, CH_SECONDARY, SHADE_DARK);
  g.box(8, 8, 2, 12, 11, 3, CH_SECONDARY, SHADE_BASE);

  // Upper bib panel (+Z front), shoulder straps, brass grommets, wooden spoon & side towel
  g.box(7, 12, 12, 13, 17, 13, CH_PRIMARY, SHADE_LIGHT);
  g.box(7, 15, 5, 8, 17, 12, CH_SECONDARY, SHADE_BASE);
  g.box(12, 15, 5, 13, 17, 12, CH_SECONDARY, SHADE_BASE);
  g.box(6, 4, 13, 14, 8, 13, CH_SECONDARY, SHADE_BASE);
  for (const bx of [8, 12]) {
    g.setFixed(bx, 13, 13, HW_AGED_BRASS);
    g.setFixed(bx, 16, 13, HW_AGED_BRASS);
  }
  g.box(10, 8, 13, 11, 11, 14, CH_FIXED, HW_HORN_BUTTON);
  g.setFixed(16, 10, 10, HW_RED_COPPER);
  g.box(16, 3, 9, 17, 10, 11, CH_SECONDARY, SHADE_LIGHT);
  return g;
}

function sculptCookCellarDampcoat() {
  const g = new WorkwearVoxelGrid(24, 22, 18, 0.026);
  // Heavy waxed-wool cellar mantle grounded along rear/side hem at y = 0..18 with deep vertical pleats
  g.octagonalShellBand(12, 9, 0, 14, 8, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.stitchedPipingBand(12, 9, 0, 8, 6, CH_SECONDARY);
  g.box(8, 2, 3, 9, 13, 4, CH_PRIMARY, SHADE_DARK);
  g.box(15, 2, 3, 16, 13, 4, CH_PRIMARY, SHADE_DARK);
  g.box(11, 3, 3, 13, 13, 4, CH_PRIMARY, SHADE_LIGHT);
  g.box(7, 0, 12, 17, 13, 16, CH_EMPTY);

  // Double-layered waterproof oak-tanned shoulder capelet & upturned collar (y = 13..20)
  g.octagonalShellBand(12, 9, 13, 17, 9, 6, 2, CH_SECONDARY, SHADE_BASE);
  g.octagonalShellBand(12, 9, 17, 18, 8, 6, 2, CH_SECONDARY, SHADE_DARK);
  g.octagonalShellBand(12, 9, 18, 20, 5, 5, 2, CH_SECONDARY, SHADE_LIGHT);

  // Front brass chain clasp, dark-iron shoulder rivets & cellar master copper tasting-key fob
  g.box(9, 17, 14, 15, 18, 15, CH_FIXED, HW_AGED_BRASS);
  g.setFixed(5, 15, 12, HW_DARK_IRON);
  g.setFixed(19, 15, 12, HW_DARK_IRON);
  g.box(15, 11, 13, 16, 15, 14, CH_FIXED, HW_RED_COPPER);
  return g;
}

// ============================================================================
// 3. 锻矿 (3 件): 厚牛皮锻裙, 隔热护臂衫, 矿工帆布服
// ============================================================================

function sculptForgeOxhideApron() {
  const g = new WorkwearVoxelGrid(20, 18, 16, 0.025);
  // Split-leg heavy oxhide blacksmith apron grounded at y = 0..11 with scorched hem & knee patches
  g.box(5, 0, 11, 9, 11, 13, CH_PRIMARY, SHADE_BASE);
  g.box(11, 0, 11, 15, 11, 13, CH_PRIMARY, SHADE_BASE);
  g.box(5, 0, 11, 9, 2, 13, CH_PRIMARY, SHADE_DARK);
  g.box(11, 0, 11, 15, 2, 13, CH_PRIMARY, SHADE_DARK);
  g.box(6, 4, 13, 8, 8, 13, CH_SECONDARY, SHADE_LIGHT);
  g.box(12, 4, 13, 14, 8, 13, CH_SECONDARY, SHADE_LIGHT);

  // Heavy riveted leather waist belt, cross-back straps & upper spark-shield chest bib (y = 10..17)
  g.octagonalShellBand(10, 8, 10, 12, 7, 5, 2, CH_SECONDARY, SHADE_BASE);
  g.stitchedPipingBand(10, 8, 10, 7, 5, CH_SECONDARY);
  g.box(6, 12, 11, 14, 17, 13, CH_PRIMARY, SHADE_LIGHT);
  g.box(6, 15, 4, 8, 17, 11, CH_SECONDARY, SHADE_DARK);
  g.box(12, 15, 4, 14, 17, 11, CH_SECONDARY, SHADE_DARK);

  // Copper corner rivets, brass belt buckle & side iron hammer-holster cradle
  g.box(9, 10, 13, 11, 12, 14, CH_FIXED, HW_AGED_BRASS);
  for (const rx of [6, 13]) {
    g.setFixed(rx, 3, 13, HW_RED_COPPER);
    g.setFixed(rx, 9, 13, HW_RED_COPPER);
    g.setFixed(rx, 16, 13, HW_RED_COPPER);
  }
  g.box(16, 8, 7, 18, 11, 10, CH_FIXED, HW_DARK_IRON);
  return g;
}

function sculptForgeHeatguardShirt() {
  const g = new WorkwearVoxelGrid(24, 20, 16, 0.025);
  buildTunicTorsoShell(g, {
    hemY1: 15,
    sleeveY0: 4,
    sleeveY1: 14,
    sleeveSpan: 4,
    hasVambrace: true,
    buttonHex: HW_RED_COPPER,
    accentHex: HW_AGED_BRASS,
  });
  // Quilted padded spark-guard chest panel & high throat collar strap
  g.box(7, 5, 12, 15, 14, 13, CH_SECONDARY, SHADE_DARK);
  g.box(8, 7, 13, 14, 13, 13, CH_PRIMARY, SHADE_LIGHT);
  g.setFixed(8, 13, 13, HW_RED_COPPER);
  g.setFixed(14, 13, 13, HW_RED_COPPER);
  g.setFixed(11, 16, 12, HW_DARK_IRON);
  return g;
}

function sculptForgeMinerCanvasSuit() {
  const g = new WorkwearVoxelGrid(20, 24, 14, 0.025);
  // Heavy cuffed duck-canvas miner trousers grounded at y = 0..17
  for (const lx of [6, 13]) {
    g.octagonalShellBand(lx, 7, 0, 2, 3, 3, 2, CH_SECONDARY, SHADE_LIGHT);
    g.octagonalShellBand(lx, 7, 2, 17, 3, 3, 2, CH_PRIMARY, SHADE_BASE);
    // Riveted double-canvas knee & shin rock-guards
    g.box(lx - 2, 6, 10, lx + 1, 12, 11, CH_SECONDARY, SHADE_DARK);
    g.setFixed(lx - 2, 11, 11, HW_RED_COPPER);
    g.setFixed(lx + 1, 11, 11, HW_RED_COPPER);
  }
  // High tool-waistband, rear seat patch & brass mine-lamp suspension hook
  g.octagonalShellBand(10, 7, 17, 22, 7, 4, 2, CH_PRIMARY, SHADE_DARK);
  g.box(6, 16, 2, 14, 20, 3, CH_SECONDARY, SHADE_DARK);
  g.box(9, 20, 11, 11, 22, 12, CH_FIXED, HW_DARK_IRON);
  g.box(4, 18, 7, 5, 21, 9, CH_PRIMARY, SHADE_LIGHT);
  g.setFixed(4, 20, 8, HW_RAW_LEATHER);
  g.box(15, 18, 10, 17, 21, 12, CH_FIXED, HW_AGED_BRASS);
  return g;
}

// ============================================================================
// 4. 炼金采药 (3 件): 多袋药师袍, 防溅皮围胸, 采药轻便衫
// ============================================================================

function sculptAlchMultipocketRobe() {
  const g = new WorkwearVoxelGrid(24, 22, 16, 0.025);
  // Pleated ankle/knee-length apothecary coat grounded at y = 0..17
  g.octagonalShellBand(12, 8, 0, 6, 8, 5, 2, CH_PRIMARY, SHADE_DARK);
  g.stitchedPipingBand(12, 8, 0, 8, 5, CH_SECONDARY);
  g.octagonalShellBand(12, 8, 6, 17, 7, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(12, 8, 17, 19, 5, 4, 2, CH_SECONDARY, SHADE_LIGHT);

  // Wide bell-cuff sleeves (x = 1..5 and x = 19..22)
  g.box(1, 7, 6, 5, 15, 10, CH_PRIMARY, SHADE_BASE);
  g.box(19, 7, 6, 23, 15, 10, CH_PRIMARY, SHADE_BASE);
  g.box(1, 7, 6, 5, 8, 10, CH_SECONDARY, SHADE_LIGHT);
  g.box(19, 7, 6, 23, 8, 10, CH_SECONDARY, SHADE_LIGHT);

  // Tiered front reagent pockets stuffed with emerald & amber glass vials + brass clasps
  g.box(6, 5, 13, 10, 9, 14, CH_SECONDARY, SHADE_DARK);
  g.box(14, 5, 13, 18, 9, 14, CH_SECONDARY, SHADE_DARK);
  g.setFixed(7, 9, 14, HW_REAGENT_GREEN);
  g.setFixed(9, 9, 14, HW_REAGENT_AMBER);
  g.setFixed(15, 9, 14, HW_REAGENT_GREEN);
  g.box(9, 11, 13, 15, 14, 13, CH_PRIMARY, SHADE_LIGHT);
  g.setFixed(12, 15, 13, HW_RED_COPPER);
  g.setFixed(17, 9, 14, HW_AGED_BRASS);
  return g;
}

function sculptAlchSplashguardBib() {
  const g = new WorkwearVoxelGrid(22, 20, 16, 0.025);
  // Oiled acid-resistant leather chest-and-lap bib grounded at lower apron tip y = 0
  g.box(6, 0, 12, 16, 5, 13, CH_PRIMARY, SHADE_DARK);
  g.stitchedPipingBand(11, 8, 4, 6, 5, CH_SECONDARY);
  g.octagonalShellBand(11, 8, 4, 15, 6, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.box(8, 6, 13, 14, 13, 13, CH_PRIMARY, SHADE_LIGHT);

  // High wrap-around throat splash guard, waist strap & shoulder straps
  g.octagonalShellBand(11, 8, 7, 8, 7, 5, 1, CH_SECONDARY, SHADE_BASE);
  g.octagonalShellBand(11, 8, 15, 18, 5, 4, 2, CH_SECONDARY, SHADE_LIGHT);
  g.box(6, 14, 4, 8, 17, 12, CH_SECONDARY, SHADE_DARK);
  g.box(14, 14, 4, 16, 17, 12, CH_SECONDARY, SHADE_DARK);

  // Copper acid-proof buckles, brass waist stud & glass dosing pipette tubes across chest rack
  g.box(6, 13, 13, 8, 15, 14, CH_FIXED, HW_RED_COPPER);
  g.box(14, 13, 13, 16, 15, 14, CH_FIXED, HW_RED_COPPER);
  g.setFixed(11, 7, 13, HW_AGED_BRASS);
  g.box(9, 9, 13, 10, 12, 14, CH_FIXED, HW_REAGENT_GREEN);
  g.box(12, 9, 13, 13, 12, 14, CH_FIXED, HW_REAGENT_AMBER);
  return g;
}

function sculptAlchForagerLightTunic() {
  const g = new WorkwearVoxelGrid(22, 20, 16, 0.025);
  buildTunicTorsoShell(g, {
    hemY1: 15,
    sleeveY0: 9,
    sleeveY1: 14,
    sleeveSpan: 3,
    buttonHex: HW_HORN_BUTTON,
    accentHex: HW_VEINSILVER,
  });
  // Diagonal cross-body herb-satchel strap & leaf-stitched side slit vents
  for (let s = 0; s < 10; s += 1) {
    const vx = 6 + s;
    const vy = 4 + s;
    g.box(vx, vy, 12, vx + 1, vy + 1, 13, CH_SECONDARY, SHADE_DARK);
  }
  g.box(15, 3, 11, 18, 7, 13, CH_FIXED, HW_RAW_LEATHER);
  g.setFixed(16, 5, 13, HW_AGED_BRASS);
  return g;
}

// ============================================================================
// 5. 商旅行脚 (4 件): 丝领行商褂, 多扣账房衣, 驼队防风袍, 驿卒短夹克
// ============================================================================

function sculptTradeSilkCollarCoat() {
  const g = new WorkwearVoxelGrid(22, 20, 16, 0.025);
  buildTunicTorsoShell(g, {
    hemY1: 16,
    sleeveY0: 5,
    sleeveY1: 15,
    sleeveSpan: 3,
    buttonHex: HW_AGED_BRASS,
    accentHex: HW_VEINSILVER,
  });
  // Wide turned-down brocade silk lapels & hidden inner ledger-pocket trim
  g.box(7, 9, 13, 9, 16, 14, CH_SECONDARY, SHADE_LIGHT);
  g.box(13, 9, 13, 15, 16, 14, CH_SECONDARY, SHADE_LIGHT);
  g.box(13, 4, 13, 16, 6, 13, CH_SECONDARY, SHADE_DARK);
  g.setFixed(14, 5, 13, HW_AGED_BRASS);
  return g;
}

function sculptTradeMultibuttonClerkVest() {
  const g = new WorkwearVoxelGrid(22, 20, 16, 0.024);
  // Tailored counting-house wool waistcoat + dark ink-guard oversleeves
  buildTunicTorsoShell(g, {
    hemY1: 15,
    sleeveY0: 5,
    sleeveY1: 14,
    sleeveSpan: 3,
    buttonHex: HW_AGED_BRASS,
    accentHex: HW_AGED_BRASS,
  });
  // 6 closely spaced brass buttons down center & pocket-watch fob chain
  for (let by = 3; by <= 13; by += 2) {
    g.setFixed(11, by, 13, HW_AGED_BRASS);
  }
  g.box(1, 5, 6, 4, 9, 10, CH_SECONDARY, SHADE_DARK);
  g.box(18, 5, 6, 21, 9, 10, CH_SECONDARY, SHADE_DARK);
  g.setFixed(15, 6, 14, HW_VEINSILVER);
  g.setFixed(2, 6, 10, HW_HORN_BUTTON);
  g.box(12, 5, 13, 15, 7, 14, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptTradeCaravanWindrobe() {
  const g = new WorkwearVoxelGrid(24, 22, 18, 0.026);
  // Sweeping camel-wool desert mantle grounded at y = 0..17 with sun/shadow pleats & stride vent
  g.octagonalShellBand(12, 9, 0, 16, 8, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.stitchedPipingBand(12, 9, 0, 8, 6, CH_SECONDARY);
  g.box(7, 2, 3, 9, 15, 4, CH_PRIMARY, SHADE_DARK);
  g.box(15, 2, 3, 17, 15, 4, CH_PRIMARY, SHADE_DARK);
  g.box(11, 4, 3, 13, 15, 4, CH_PRIMARY, SHADE_LIGHT);
  g.box(8, 0, 13, 16, 11, 16, CH_EMPTY);

  // Layered sand-shield shoulder drape, cowl collar & asymmetric wind-scarf tail across chest
  g.octagonalShellBand(12, 9, 13, 16, 9, 6, 1, CH_SECONDARY, SHADE_BASE);
  g.octagonalShellBand(12, 9, 16, 20, 6, 5, 2, CH_SECONDARY, SHADE_LIGHT);
  g.box(6, 9, 13, 9, 17, 15, CH_SECONDARY, SHADE_DARK);

  // Red-copper & Veinsilver desert brooch + brass travel compass fob
  g.box(10, 16, 14, 14, 18, 15, CH_FIXED, HW_RED_COPPER);
  g.setFixed(12, 17, 15, HW_VEINSILVER);
  g.box(16, 10, 13, 17, 13, 14, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptTradeCourierShortJacket() {
  const g = new WorkwearVoxelGrid(22, 18, 16, 0.024);
  // Cropped waist-length post-rider dispatch jacket grounded at belted waist y = 0
  buildTunicTorsoShell(g, {
    hemY1: 14,
    sleeveY0: 5,
    sleeveY1: 13,
    sleeveSpan: 3,
    buttonHex: HW_AGED_BRASS,
    accentHex: HW_RED_COPPER,
  });
  // Cinched courier belt & brass post-horn breast badge
  g.octagonalShellBand(11, 8, 1, 3, 7, 5, 2, CH_SECONDARY, SHADE_DARK);
  g.box(10, 1, 13, 12, 3, 14, CH_FIXED, HW_AGED_BRASS);
  g.box(13, 10, 13, 15, 12, 14, CH_FIXED, HW_AGED_BRASS);
  return g;
}

// ============================================================================
// 6. 渔港船工 (3 件): 桐油渔夫衣, 涉水高腰裤, 船工粗布衫
// ============================================================================

function sculptFishTungoilSlicker() {
  const g = new WorkwearVoxelGrid(24, 22, 18, 0.026);
  // Waterproof golden tung-oil fisherman storm capecoat grounded at y = 0..17 with storm-drip pleats
  g.octagonalShellBand(12, 9, 0, 15, 8, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(12, 9, 0, 2, 8, 6, 2, CH_PRIMARY, SHADE_DARK);
  g.stitchedPipingBand(12, 9, 0, 8, 6, CH_SECONDARY);
  g.box(8, 3, 3, 10, 13, 4, CH_PRIMARY, SHADE_DARK);
  g.box(14, 3, 3, 16, 13, 4, CH_PRIMARY, SHADE_DARK);
  g.box(9, 0, 13, 15, 10, 16, CH_EMPTY);

  // Rain-shedding shoulder storm-flap, pocket flaps & corduroy stand collar
  g.octagonalShellBand(12, 9, 13, 17, 9, 6, 2, CH_PRIMARY, SHADE_LIGHT);
  g.box(5, 6, 12, 8, 9, 14, CH_SECONDARY, SHADE_BASE);
  g.box(16, 6, 12, 19, 9, 14, CH_SECONDARY, SHADE_BASE);
  g.octagonalShellBand(12, 9, 17, 20, 5, 5, 2, CH_SECONDARY, SHADE_DARK);

  // Brass storm-toggle clasps down front, copper throat rivet & dark-iron net hook
  for (const ty of [11, 14, 17]) {
    g.box(10, ty, 14, 14, ty, 15, CH_FIXED, HW_AGED_BRASS);
  }
  g.setFixed(12, 18, 15, HW_RED_COPPER);
  g.setFixed(18, 8, 14, HW_DARK_IRON);
  return g;
}

function sculptFishHighwaistWaders() {
  const g = new WorkwearVoxelGrid(20, 24, 14, 0.025);
  // Greased waterproof boot-foot cuffs & tarred wading legs (y = 0..15)
  for (const lx of [6, 13]) {
    g.octagonalShellBand(lx, 7, 0, 4, 3, 3, 2, CH_FIXED, HW_RAW_LEATHER);
    g.octagonalShellBand(lx, 7, 4, 15, 3, 3, 2, CH_PRIMARY, SHADE_BASE);
    g.box(lx - 2, 8, 10, lx + 1, 11, 11, CH_PRIMARY, SHADE_DARK);
  }
  // Chest-high waterproof bib trousers & cross-back canvas shoulder braces (y = 15..23)
  g.octagonalShellBand(10, 7, 15, 20, 7, 4, 2, CH_PRIMARY, SHADE_LIGHT);
  g.stitchedPipingBand(10, 7, 20, 7, 4, CH_SECONDARY);
  g.box(6, 20, 4, 8, 23, 11, CH_SECONDARY, SHADE_BASE);
  g.box(12, 20, 4, 14, 23, 11, CH_SECONDARY, SHADE_BASE);
  g.setFixed(7, 20, 11, HW_AGED_BRASS);
  g.setFixed(13, 20, 11, HW_AGED_BRASS);
  g.setFixed(10, 17, 11, HW_DARK_IRON);
  return g;
}

function sculptFishBoatmanCoarseSmock() {
  const g = new WorkwearVoxelGrid(22, 20, 16, 0.025);
  buildTunicTorsoShell(g, {
    hemY1: 15,
    sleeveY0: 7,
    sleeveY1: 14,
    sleeveSpan: 3,
    buttonHex: HW_HEMP_CORD,
    accentHex: HW_AGED_BRASS,
  });
  // Horizontal woven harbor stripes across chest & back + rope-laced V-gusset
  for (const sy of [5, 9, 13]) {
    g.octagonalShellBand(11, 8, sy, sy, 6, 5, 1, CH_SECONDARY, SHADE_LIGHT);
  }
  g.box(10, 11, 12, 12, 15, 13, CH_SECONDARY, SHADE_DARK);
  g.setFixed(11, 12, 13, HW_HEMP_CORD);
  g.box(16, 3, 11, 17, 7, 12, CH_FIXED, HW_DARK_IRON);
  return g;
}

export const C7_DAILY_WORKWEAR_SPECS = Object.freeze([
  // 1. 农牧 (4 件)
  {
    id: 'c7_wzone_farm_hemp_shirt',
    name: '粗麻农夫衫',
    nameEn: 'Coarse Homespun Hemp Farmer Shirt',
    lore: '本色粗麻布经草木灰水浆洗得透气耐磨，领口穿麻绳系结，双肘缝有厚斜纹补丁，卷起袖口下田干活十分利落。',
    occupationGroup: 'farming_pastoral',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'kingdom_morningstar',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['homestead_tailoring_craft', 'wandering_peddler'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_raw_flax_oat',
    defaultSecondaryDyeId: 'dye_oak_bark_tan',
    defaultPrimaryHex: 0xc8b58e,
    defaultSecondaryHex: 0x7d5838,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'FOREARM_L', 'FOREARM_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'upper_outfit', 'workwear', 'farmer', 'hemp_shirt', 'c7_workwear'],
    boundsHalfW: 0.28,
    boundsHalfD: 0.2,
    boundsHeight: 0.44,
    voxelSizeMeters: 0.025,
    materialFinish: 'homespun_hemp_and_twill_patch',
    sculptFn: sculptFarmHempShirt,
  },
  {
    id: 'c7_wzone_farm_straw_sunhat',
    name: '草编遮阳帽',
    nameEn: 'Woven Wheat-Straw Wide Brim Sunhat',
    lore: '金黄麦秆细密盘编成宽阔遮阳帽檐，帽腰缠一圈吸汗棉布带并垂落防风系绳，两侧嵌红铜气孔，盛夏劳作格外凉爽。',
    occupationGroup: 'farming_pastoral',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    polityId: 'kingdom_morningstar',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['homestead_tailoring_craft', 'wandering_peddler'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_marigold_warm_yellow',
    defaultSecondaryDyeId: 'dye_madder_crimson',
    defaultPrimaryHex: 0xd9b359,
    defaultSecondaryHex: 0x9e3b34,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'workwear', 'farmer', 'straw_sunhat', 'c7_workwear'],
    boundsHalfW: 0.3,
    boundsHalfD: 0.3,
    boundsHeight: 0.28,
    voxelSizeMeters: 0.024,
    materialFinish: 'braided_wheat_straw_and_cotton_ribbon',
    sculptFn: sculptFarmStrawSunhat,
  },
  {
    id: 'c7_wzone_farm_felt_shepherd_vest',
    name: '牧羊毛毡背',
    nameEn: 'Pressed-Wool Fleece Shepherd Gilet',
    lore: '厚实擀毡羊毛背心内衬蓬松羊羔绒领边，胸前钉三枚牛角扣并挂着唤羊黄铜哨，清晨放牧挡风保暖又不碍挥鞭。',
    occupationGroup: 'farming_pastoral',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'neutral_steppe_nomad_khanate',
    collectionId: 'chile_steppe_nomad',
    acquisitionChannels: ['homestead_tailoring_craft', 'wandering_peddler'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_walnut_deep_brown',
    defaultSecondaryDyeId: 'dye_bone_porcelain_ivory',
    defaultPrimaryHex: 0x6e4a32,
    defaultSecondaryHex: 0xebe3cf,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN'],
    preserveMask: ['NECK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'upper_outfit', 'workwear', 'shepherd', 'wool_vest', 'c7_workwear'],
    boundsHalfW: 0.26,
    boundsHalfD: 0.2,
    boundsHeight: 0.44,
    voxelSizeMeters: 0.025,
    materialFinish: 'fulled_wool_felt_and_shearling_fleece',
    sculptFn: sculptFarmFeltShepherdVest,
  },
  {
    id: 'c7_wzone_farm_mudguard_puttees',
    name: '防泥绑腿裤',
    nameEn: 'Oiled-Knee Puttee Field Work Trousers',
    lore: '斜纹厚棉裤膝盖加缝浸油牛皮护片，小腿交叉缠紧防泥帆布绑腿并扣牢熟铁搭扣，踩进水田泥垄也不易灌泥湿鞋。',
    occupationGroup: 'farming_pastoral',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.023,
    polityId: 'concord_emerald_bough',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['homestead_tailoring_craft', 'silk_boutique_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_slate_ash_charcoal',
    defaultSecondaryDyeId: 'dye_oak_bark_tan',
    defaultPrimaryHex: 0x4d5649,
    defaultSecondaryHex: 0x9e7d56,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'lower_outfit', 'workwear', 'puttees', 'farmer', 'c7_workwear'],
    boundsHalfW: 0.25,
    boundsHalfD: 0.18,
    boundsHeight: 0.56,
    voxelSizeMeters: 0.025,
    materialFinish: 'heavy_twill_and_oiled_knee_leather',
    sculptFn: sculptFarmMudguardPuttees,
  },

  // 2. 厨酿 (3 件)
  {
    id: 'c7_wzone_cook_white_chef_coat',
    name: '白布厨师服',
    nameEn: 'Double-Breasted Bleached Cotton Chef Coat',
    lore: '漂白细棉裁成挺括双排扣立领厨衣，沾上油渍可随时换面扣合，颈间系吸汗彩布领巾，左袖小袋插着红铜试味勺。',
    occupationGroup: 'culinary_brewing',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['silk_boutique_shop', 'homestead_tailoring_craft'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_bone_porcelain_ivory',
    defaultSecondaryDyeId: 'dye_madder_crimson',
    defaultPrimaryHex: 0xf0ece1,
    defaultSecondaryHex: 0xa83636,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'FOREARM_L', 'FOREARM_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'upper_outfit', 'workwear', 'chef_coat', 'culinary', 'c7_workwear'],
    boundsHalfW: 0.28,
    boundsHalfD: 0.2,
    boundsHeight: 0.44,
    voxelSizeMeters: 0.025,
    materialFinish: 'bleached_chef_cotton_and_horn_knots',
    sculptFn: sculptCookWhiteChefCoat,
  },
  {
    id: 'c7_wzone_cook_double_button_apron',
    name: '双排扣围裙',
    nameEn: 'Brass-Grommet Double-Button Kitchen Apron',
    lore: '厚实帆布围裙胸前钉有四枚黄铜鸡眼扣固定背带，正面大兜可塞菜谱与木铲，腰侧铜扣还搭着一条随手擦手的干爽茶巾。',
    occupationGroup: 'culinary_brewing',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'kingdom_morningstar',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['silk_boutique_shop', 'homestead_tailoring_craft'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_woad_indigo',
    defaultSecondaryDyeId: 'dye_raw_flax_oat',
    defaultPrimaryHex: 0x355273,
    defaultSecondaryHex: 0xe3d8c1,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['CHEST', 'THIGH_L', 'THIGH_R'],
    requiredBones: ['spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'waist_ornament', 'workwear', 'apron', 'culinary', 'c7_workwear'],
    boundsHalfW: 0.24,
    boundsHalfD: 0.2,
    boundsHeight: 0.42,
    voxelSizeMeters: 0.024,
    materialFinish: 'heavy_duck_canvas_and_brass_grommets',
    sculptFn: sculptCookDoubleButtonApron,
  },
  {
    id: 'c7_wzone_cook_cellar_dampcoat',
    name: '酒窖防潮衣',
    nameEn: 'Waxed-Wool Cellar Master Damp-Proof Mantle',
    lore: '常年出入阴凉地窖的酿酒师披衣，粗呢外涂蜂蜡抵御寒湿水汽，双肩加覆熟皮护垫，胸前铜链悬着开启老酒桶的红铜钥匙。',
    occupationGroup: 'culinary_brewing',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.058,
    polityId: 'commonwealth_copperanvil',
    collectionId: 'copperanvil_dwarven',
    acquisitionChannels: ['silk_boutique_shop', 'faction_quartermaster_tailor'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_pomegranate_ruby',
    defaultSecondaryDyeId: 'dye_walnut_deep_brown',
    defaultPrimaryHex: 0x6b2d34,
    defaultSecondaryHex: 0x4a3120,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'cloak_backpiece', 'workwear', 'brewer', 'cellar_coat', 'c7_workwear'],
    boundsHalfW: 0.31,
    boundsHalfD: 0.24,
    boundsHeight: 0.54,
    voxelSizeMeters: 0.026,
    materialFinish: 'beeswaxed_wool_and_tanned_leather_yoke',
    sculptFn: sculptCookCellarDampcoat,
  },

  // 3. 锻矿 (3 件)
  {
    id: 'c7_wzone_forge_oxhide_apron',
    name: '厚牛皮锻裙',
    nameEn: 'Copper-Riveted Split-Leg Oxhide Blacksmith Apron',
    lore: '整张加厚老黄牛皮浸油鞣制，下摆居中开衩方便跨步抡锤，四角打满红铜铆钉防火星烧穿，右侧铁箍可稳稳插挂铁匠手锤。',
    occupationGroup: 'forging_mining',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'commonwealth_copperanvil',
    collectionId: 'copperanvil_dwarven',
    acquisitionChannels: ['faction_quartermaster_tailor', 'homestead_tailoring_craft'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_walnut_deep_brown',
    defaultSecondaryDyeId: 'dye_slate_ash_charcoal',
    defaultPrimaryHex: 0x734226,
    defaultSecondaryHex: 0x3b281c,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['CHEST', 'THIGH_L', 'THIGH_R'],
    requiredBones: ['spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'waist_ornament', 'workwear', 'blacksmith', 'oxhide_apron', 'c7_workwear'],
    boundsHalfW: 0.25,
    boundsHalfD: 0.2,
    boundsHeight: 0.44,
    voxelSizeMeters: 0.025,
    materialFinish: 'scorched_thick_oxhide_and_copper_rivets',
    sculptFn: sculptForgeOxhideApron,
  },
  {
    id: 'c7_wzone_forge_heatguard_shirt',
    name: '隔热护臂衫',
    nameEn: 'Quilted Spark-Guard Vambrace Smithing Jerkin',
    lore: '胸前夹缝双层阻燃厚麻衬垫抵挡炉口热浪，双臂箍紧铆铜硬牛皮护腕防止飞溅铁花烫伤，高领熟铁搭扣严密护住咽喉。',
    occupationGroup: 'forging_mining',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.035,
    polityId: 'commonwealth_copperanvil',
    collectionId: 'copperanvil_dwarven',
    acquisitionChannels: ['faction_quartermaster_tailor', 'silk_boutique_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_slate_ash_charcoal',
    defaultSecondaryDyeId: 'dye_ochre_terracotta',
    defaultPrimaryHex: 0x454952,
    defaultSecondaryHex: 0x8f462c,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'upper_outfit', 'workwear', 'blacksmith', 'heatguard', 'c7_workwear'],
    boundsHalfW: 0.3,
    boundsHalfD: 0.2,
    boundsHeight: 0.44,
    voxelSizeMeters: 0.025,
    materialFinish: 'quilted_fireproof_linen_and_leather_vambraces',
    sculptFn: sculptForgeHeatguardShirt,
  },
  {
    id: 'c7_wzone_forge_miner_canvas_suit',
    name: '矿工帆布服',
    nameEn: 'Reinforced Knee Duck-Canvas Miner Work Trousers',
    lore: '粗股重磅帆布矿裤在膝盖与臀部加缝双层耐磨衬布并钉牢红铜铆钉，高腰皮带右侧装有黄铜挂钩，进坑道时可随手挂稳矿灯。',
    occupationGroup: 'forging_mining',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'commonwealth_copperanvil',
    collectionId: 'copperanvil_dwarven',
    acquisitionChannels: ['wandering_peddler', 'faction_quartermaster_tailor'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_oak_bark_tan',
    defaultSecondaryDyeId: 'dye_slate_ash_charcoal',
    defaultPrimaryHex: 0x8a6943,
    defaultSecondaryHex: 0x3d424a,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'lower_outfit', 'workwear', 'miner', 'canvas_trousers', 'c7_workwear'],
    boundsHalfW: 0.25,
    boundsHalfD: 0.18,
    boundsHeight: 0.56,
    voxelSizeMeters: 0.025,
    materialFinish: 'heavy_miner_canvas_and_copper_rivets',
    sculptFn: sculptForgeMinerCanvasSuit,
  },

  // 4. 炼金采药 (3 件)
  {
    id: 'c7_wzone_alch_multipocket_robe',
    name: '多袋药师袍',
    nameEn: 'Multi-Pocket Reagent-Vial Apothecary Coat',
    lore: '耐酸染青麻长袍腰侧排布多层分格厚布袋，稳妥插放翠绿与琥珀玻璃试液瓶，袖口加宽便于通风散热并绣有洁净滚边。',
    occupationGroup: 'alchemy_herbalism',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'neutral_mistfen_apothecary_coven',
    collectionId: 'starfall_academy',
    acquisitionChannels: ['silk_boutique_shop', 'faction_quartermaster_tailor'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_bamboo_celadon',
    defaultSecondaryDyeId: 'dye_walnut_deep_brown',
    defaultPrimaryHex: 0x3b6b5e,
    defaultSecondaryHex: 0x5c3e2b,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'upper_outfit', 'workwear', 'apothecary', 'alchemist_robe', 'c7_workwear'],
    boundsHalfW: 0.3,
    boundsHalfD: 0.2,
    boundsHeight: 0.5,
    voxelSizeMeters: 0.025,
    materialFinish: 'waxed_apothecary_linen_and_glass_vials',
    sculptFn: sculptAlchMultipocketRobe,
  },
  {
    id: 'c7_wzone_alch_splashguard_bib',
    name: '防溅皮围胸',
    nameEn: 'Alum-Tanned Acid-Splash Alchemist Chest Bib',
    lore: '白矾熟皮裁成高护领防溅护胸，肩带配防蚀红铜方扣，胸前皮环成对插着定量滴管，熬煮沸腾药釜时能护住前襟滴水不沾。',
    occupationGroup: 'alchemy_herbalism',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.035,
    polityId: 'neutral_clockwork_relic_expedition',
    collectionId: 'starfall_academy',
    acquisitionChannels: ['faction_quartermaster_tailor', 'homestead_tailoring_craft'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_walnut_deep_brown',
    defaultSecondaryDyeId: 'dye_amber_beeswax',
    defaultPrimaryHex: 0x633c28,
    defaultSecondaryHex: 0xc99648,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN'],
    preserveMask: ['NECK'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'upper_outfit', 'workwear', 'alchemist', 'leather_bib', 'c7_workwear'],
    boundsHalfW: 0.28,
    boundsHalfD: 0.2,
    boundsHeight: 0.46,
    voxelSizeMeters: 0.025,
    materialFinish: 'alum_tanned_splash_leather_and_copper_clasps',
    sculptFn: sculptAlchSplashguardBib,
  },
  {
    id: 'c7_wzone_alch_forager_light_tunic',
    name: '采药轻便衫',
    nameEn: 'Forest-Ramie Cross-Satchel Herbalist Tunic',
    lore: '轻薄苎麻染作耐脏林地草绿，攀爬岩壁采药时排汗快干，胸前斜挎带黄铜扣的生皮标本小囊，衣摆微开衩迈步毫无束缚。',
    occupationGroup: 'alchemy_herbalism',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'concord_emerald_bough',
    collectionId: 'emerald_bough_elven',
    acquisitionChannels: ['homestead_tailoring_craft', 'wandering_peddler'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_malachite_emerald',
    defaultSecondaryDyeId: 'dye_raw_flax_oat',
    defaultPrimaryHex: 0x3d734c,
    defaultSecondaryHex: 0xcfc29f,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'FOREARM_L', 'FOREARM_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'upper_outfit', 'workwear', 'herbalist', 'forager_tunic', 'c7_workwear'],
    boundsHalfW: 0.28,
    boundsHalfD: 0.2,
    boundsHeight: 0.44,
    voxelSizeMeters: 0.025,
    materialFinish: 'breathable_ramie_weave_and_herb_pouch',
    sculptFn: sculptAlchForagerLightTunic,
  },

  // 5. 商旅行脚 (4 件)
  {
    id: 'c7_wzone_trade_silk_collar_coat',
    name: '丝领行商褂',
    nameEn: 'Silk-Lapel Traveling Merchant Surcoat',
    lore: '外层用防尘细密驼呢抵御路途风沙，翻领镶嵌体面织锦丝绸方便进城洽谈生意，内襟暗袋加钉黄铜小扣妥善贴身收纳银票。',
    occupationGroup: 'commerce_wayfaring',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['silk_boutique_shop', 'wandering_peddler'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_lapis_royal_blue',
    defaultSecondaryDyeId: 'dye_turmeric_dark_gold',
    defaultPrimaryHex: 0x2c476e,
    defaultSecondaryHex: 0xd4a448,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'upper_outfit', 'workwear', 'merchant', 'silk_collar', 'c7_workwear'],
    boundsHalfW: 0.28,
    boundsHalfD: 0.2,
    boundsHeight: 0.46,
    voxelSizeMeters: 0.025,
    materialFinish: 'fine_worsted_wool_and_brocade_silk_lapels',
    sculptFn: sculptTradeSilkCollarCoat,
  },
  {
    id: 'c7_wzone_trade_multibutton_clerk_vest',
    name: '多扣账房衣',
    nameEn: 'Six-Button Counting-House Clerk Waistcoat',
    lore: '商号账房先生常穿的修身密扣细呢马甲衫，前襟竖排六粒亮黄铜扣，前臂套有深色防墨布护袖，左袋垂落一截黄铜怀表链。',
    occupationGroup: 'commerce_wayfaring',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'commonwealth_copperanvil',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['silk_boutique_shop', 'wandering_peddler'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_slate_ash_charcoal',
    defaultSecondaryDyeId: 'dye_bone_porcelain_ivory',
    defaultPrimaryHex: 0x3d4452,
    defaultSecondaryHex: 0x242830,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'upper_outfit', 'workwear', 'clerk', 'counting_house', 'c7_workwear'],
    boundsHalfW: 0.26,
    boundsHalfD: 0.19,
    boundsHeight: 0.44,
    voxelSizeMeters: 0.024,
    materialFinish: 'tailored_counting_house_wool_and_brass_fob',
    sculptFn: sculptTradeMultibuttonClerkVest,
  },
  {
    id: 'c7_wzone_trade_caravan_windrobe',
    name: '驼队防风袍',
    nameEn: 'Sand-Shedding Camel-Wool Caravan Wind Mantle',
    lore: '致密驼绒织就的远途商队防风外袍，宽厚风领可随时拉起遮挡砾石狂风，领口以红铜嵌脉银横扣锁紧，昼夜温差下尤为暖和。',
    occupationGroup: 'commerce_wayfaring',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.06,
    polityId: 'neutral_steppe_nomad_khanate',
    collectionId: 'chile_steppe_nomad',
    acquisitionChannels: ['wandering_peddler', 'faction_quartermaster_tailor'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_ochre_terracotta',
    defaultSecondaryDyeId: 'dye_raw_flax_oat',
    defaultPrimaryHex: 0xad6b39,
    defaultSecondaryHex: 0xdfd1b4,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'cloak_backpiece', 'workwear', 'caravan', 'windrobe', 'c7_workwear'],
    boundsHalfW: 0.31,
    boundsHalfD: 0.24,
    boundsHeight: 0.56,
    voxelSizeMeters: 0.026,
    materialFinish: 'woven_camel_wool_and_veinsilver_clasp',
    sculptFn: sculptTradeCaravanWindrobe,
  },
  {
    id: 'c7_wzone_trade_courier_short_jacket',
    name: '驿卒短夹克',
    nameEn: 'Buckled Post-Rider Dispatch Short Jacket',
    lore: '急递驿卒骑乘换马专穿的利落齐腰短夹克，防泼水斜纹布收紧防风腰带，左胸别一枚黄铜驿号徽章，疾驰送信绝不拖泥带水。',
    occupationGroup: 'commerce_wayfaring',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    polityId: 'marches_ironthorn',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['faction_quartermaster_tailor', 'wandering_peddler'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_deep_sea_navy',
    defaultSecondaryDyeId: 'dye_amber_beeswax',
    defaultPrimaryHex: 0x2a425e,
    defaultSecondaryHex: 0xb87f35,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'upper_outfit', 'workwear', 'courier', 'short_jacket', 'c7_workwear'],
    boundsHalfW: 0.26,
    boundsHalfD: 0.19,
    boundsHeight: 0.42,
    voxelSizeMeters: 0.024,
    materialFinish: 'waxed_dispatch_twill_and_brass_horn_badge',
    sculptFn: sculptTradeCourierShortJacket,
  },

  // 6. 渔港船工 (3 件)
  {
    id: 'c7_wzone_fish_tungoil_slicker',
    name: '桐油渔夫衣',
    nameEn: 'Tung-Oil Waterproofed Fisherman Storm Slicker',
    lore: '厚帆布反复刷涂熟桐油阴干成金黄防水雨披，双层披肩让海浪雨水顺边滑落，灯芯绒高领配三道黄铜横栓，顶风出海干爽耐穿。',
    occupationGroup: 'fishery_boatwork',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.06,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'whitegull_maritime',
    acquisitionChannels: ['wandering_peddler', 'silk_boutique_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_marigold_warm_yellow',
    defaultSecondaryDyeId: 'dye_walnut_deep_brown',
    defaultPrimaryHex: 0xd99b2e,
    defaultSecondaryHex: 0x453124,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'cloak_backpiece', 'workwear', 'fisherman', 'tungoil_slicker', 'c7_workwear'],
    boundsHalfW: 0.31,
    boundsHalfD: 0.24,
    boundsHeight: 0.56,
    voxelSizeMeters: 0.026,
    materialFinish: 'tung_oiled_sailcloth_and_brass_storm_toggles',
    sculptFn: sculptFishTungoilSlicker,
  },
  {
    id: 'c7_wzone_fish_highwaist_waders',
    name: '涉水高腰裤',
    nameEn: 'Chest-High Tarred-Canvas Tidal Wading Trousers',
    lore: '直护到胸口的涂胶厚帆布涉水连脚裤，双条宽肩带以黄铜方扣锁紧，裤脚接缝浸蜡牛皮靴筒，浅滩收网摸蛤半点不渗凉水。',
    occupationGroup: 'fishery_boatwork',
    slot: 'lower_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.033,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'whitegull_maritime',
    acquisitionChannels: ['wandering_peddler', 'homestead_tailoring_craft'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_slate_ash_charcoal',
    defaultSecondaryDyeId: 'dye_oak_bark_tan',
    defaultPrimaryHex: 0x3b4d54,
    defaultSecondaryHex: 0x8f6b43,
    bodyMask: ['ABDOMEN', 'PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['spine', 'pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'lower_outfit', 'workwear', 'fisherman', 'highwaist_waders', 'c7_workwear'],
    boundsHalfW: 0.25,
    boundsHalfD: 0.18,
    boundsHeight: 0.58,
    voxelSizeMeters: 0.025,
    materialFinish: 'tarred_waterproof_canvas_and_greased_cuffs',
    sculptFn: sculptFishHighwaistWaders,
  },
  {
    id: 'c7_wzone_fish_boatman_coarse_smock',
    name: '船工粗布衫',
    nameEn: 'Salt-Bleached Striped Sailcloth Boatman Smock',
    lore: '旧船帆粗棉布改裁的宽松套头水手衫，织有醒目海蓝横条纹，领口穿麻绳耐扯耐拽，腰侧熟铁挂扣方便随时别上解绳铁锥。',
    occupationGroup: 'fishery_boatwork',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'whitegull_maritime',
    acquisitionChannels: ['wandering_peddler', 'homestead_tailoring_craft'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_bone_porcelain_ivory',
    defaultSecondaryDyeId: 'dye_deep_sea_navy',
    defaultPrimaryHex: 0xe6e0d0,
    defaultSecondaryHex: 0x264870,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'FOREARM_L', 'FOREARM_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'upper_outfit', 'workwear', 'boatman', 'sailcloth_smock', 'c7_workwear'],
    boundsHalfW: 0.28,
    boundsHalfD: 0.2,
    boundsHeight: 0.44,
    voxelSizeMeters: 0.025,
    materialFinish: 'salt_washed_sailcloth_and_hemp_lacing',
    sculptFn: sculptFishBoatmanCoarseSmock,
  },
]);
