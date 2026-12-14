/**
 * @file src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js
 * Deliverable B (Resculpt Wave R2-04a V2): 20 multi-cultural daily casual & occupational
 * workwear garments (`category: 'garment'`, domain: 'wardrobe', `voxelSizeMeters: 0.018-0.022m`)
 * across 6 everyday professions:
 * - Farming & Pastoral (4): 粗麻农夫衫, 草编遮阳帽, 牧羊毛毡背, 防泥绑腿裤
 * - Culinary & Cellar Brewing (3): 白布厨师服, 双排扣围裙, 酒窖防潮衣
 * - Forging & Mining (3): 厚牛皮锻裙, 隔热护臂衫, 矿工帆布服
 * - Alchemy & Herbalism (3): 多袋药师袍, 防溅皮围胸, 采药轻便衫
 * - Commerce & Wayfaring (4): 丝领行商褂, 多扣账房衣, 驼队防风袍, 驿卒短夹克
 * - Fishery & Boatwork (3): 桐油渔夫衣, 涉水高腰裤, 船工粗布衫
 *
 * Uses 1-voxel thin `sculptThinMembrane` & `sculptPleatedDrapeCurtain` (`thickness: 1`) for
 * aprons, slickers, mantles, ribbons, and kerchiefs; zero smooth tokens; `650..2400v` at LOD0.
 */

import {
  CH_EMPTY,
  CH_PRIMARY,
  CH_SECONDARY,
  CH_FIXED,
  SHADE_BASE,
  SHADE_DARK,
  SHADE_DEEP,
  SHADE_HIGHLIGHT,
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

function buildTunicTorsoShell(g, opts) {
  const {
    hemY1 = 14,
    sleeveY0 = 8,
    sleeveY1 = 13,
    sleeveSpan = 2,
    hasElbowPatch = false,
    hasVambrace = false,
    buttonHex = HW_HORN_BUTTON,
    accentHex = HW_AGED_BRASS,
  } = opts;

  // Lower skirt hem grounded at y = 0..1 (y=1 wallThick=2 bridges 6-connected into waist at y=2)
  g.octagonalShellBand(10, 7, 0, 0, 6, 4, 1, CH_PRIMARY, SHADE_DARK);
  g.stitchedPipingBand(10, 7, 0, 6, 4, CH_SECONDARY);
  g.octagonalShellBand(10, 7, 1, 1, 6, 4, 2, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(10, 7, 2, 3, 5, 4, 0, CH_SECONDARY, SHADE_DARK);

  // Tailored torso & shoulder flare (occluded interior core so unseen inner walls emit 0 quads)
  g.octagonalShellBand(10, 7, 4, hemY1 - 4, 5, 4, 0, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 7, hemY1 - 3, hemY1 - 1, 6, 4, 0, CH_PRIMARY, SHADE_LIGHT);
  g.octagonalShellBand(10, 7, hemY1 - 1, hemY1 - 1, 6, 4, 2, CH_PRIMARY, SHADE_HIGHLIGHT);

  // Side seam shadow creases (`SHADE_DEEP`)
  g.box(5, 5, 6, 5, hemY1 - 4, 8, CH_PRIMARY, SHADE_DEEP);
  g.box(15, 5, 6, 15, hemY1 - 4, 8, CH_PRIMARY, SHADE_DEEP);

  // Open hollow stand collar (`y = hemY1..hemY1+1`) & front button placket
  g.octagonalShellBand(10, 7, hemY1, hemY1 + 1, 4, 3, 1, CH_SECONDARY, SHADE_LIGHT);
  g.box(9, hemY1, 9, 11, hemY1 + 1, 11, CH_EMPTY);
  g.box(9, 4, 11, 11, hemY1 - 1, 11, CH_SECONDARY, SHADE_BASE);

  // Rolled or cuffed left/right sleeves
  g.box(4 - sleeveSpan, sleeveY0 + 1, 5, 4, sleeveY1, 9, CH_PRIMARY, SHADE_BASE);
  g.box(16, sleeveY0 + 1, 5, 16 + sleeveSpan, sleeveY1, 9, CH_PRIMARY, SHADE_BASE);
  g.box(4 - sleeveSpan, sleeveY0, 5, 4, sleeveY0, 9, CH_SECONDARY, SHADE_LIGHT);
  g.box(16, sleeveY0, 5, 16 + sleeveSpan, sleeveY0, 9, CH_SECONDARY, SHADE_LIGHT);

  if (hasElbowPatch) {
    g.box(4 - sleeveSpan, sleeveY0 + 2, 5, 3, sleeveY0 + 3, 6, CH_SECONDARY, SHADE_DEEP);
    g.box(17, sleeveY0 + 2, 5, 16 + sleeveSpan, sleeveY0 + 3, 6, CH_SECONDARY, SHADE_DEEP);
  }
  if (hasVambrace) {
    g.box(4 - sleeveSpan, sleeveY0 + 1, 5, 3, sleeveY0 + 3, 9, CH_FIXED, HW_RAW_LEATHER);
    g.box(17, sleeveY0 + 1, 5, 16 + sleeveSpan, sleeveY0 + 3, 9, CH_FIXED, HW_RAW_LEATHER);
    g.attachFixedZ(4 - sleeveSpan, sleeveY0 + 2, 10, accentHex, true);
    g.attachFixedZ(16 + sleeveSpan, sleeveY0 + 2, 10, accentHex, true);
  }

  for (let by = 5; by <= hemY1 - 2; by += 3) {
    g.attachFixedZ(10, by, 12, buttonHex, true);
  }
  g.attachFixedZ(10, 3, 12, accentHex, true);
}

// ============================================================================
// 1. 农牧 (4 件): 粗麻农夫衫, 草编遮阳帽, 牧羊毛毡背, 防泥绑腿裤
// ============================================================================

function sculptFarmHempShirt() {
  const g = new WorkwearVoxelGrid(20, 18, 14, 0.022);
  buildTunicTorsoShell(g, {
    hemY1: 14,
    sleeveY0: 8,
    sleeveY1: 13,
    sleeveSpan: 2,
    hasElbowPatch: true,
    buttonHex: HW_HEMP_CORD,
    accentHex: HW_HORN_BUTTON,
  });
  g.box(6, 4, 11, 7, 6, 11, CH_SECONDARY, SHADE_DEEP);
  g.sculptThinMembrane(
    { x: 8, y: 14, z: 11 },
    { x: 12, y: 14, z: 11 },
    { x: 10, y: 10, z: 12 },
    { thickness: 1, steps: 12, channel: CH_SECONDARY, shade: SHADE_LIGHT, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DARK }
  );
  g.attachFixedZ(9, 12, 12, HW_HEMP_CORD, true);
  g.attachFixedZ(11, 12, 12, HW_AGED_BRASS, true);
  return g;
}

function sculptFarmStrawSunhat() {
  const g = new WorkwearVoxelGrid(20, 14, 20, 0.020);
  // 1-voxel thin chin-tie ribbon tails (`sculptThinMembrane`) anchored under brim at x=4 / x=16
  g.sculptThinMembrane(
    { x: 4, y: 4, z: 9 },
    { x: 3, y: 0, z: 10 },
    { x: 5, y: 0, z: 11 },
    { thickness: 1, steps: 12, channel: CH_SECONDARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  g.sculptThinMembrane(
    { x: 16, y: 4, z: 9 },
    { x: 17, y: 0, z: 10 },
    { x: 15, y: 0, z: 11 },
    { thickness: 1, steps: 12, channel: CH_SECONDARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DEEP }
  );
  // Wide stepped woven wheat-straw sun brim (`y = 4..5`, 1-voxel hollow underside head well)
  g.octagonalShellBand(10, 10, 4, 4, 8, 8, 3, CH_PRIMARY, SHADE_BASE);
  g.stitchedPipingBand(10, 10, 4, 8, 8, CH_PRIMARY);
  g.octagonalShellBand(10, 10, 5, 5, 6, 6, 0, CH_PRIMARY, SHADE_LIGHT);
  // Dyed cotton sweatband ribbon (`y = 6..7`) & ventilated straw crown dome (`y = 8..10`)
  g.octagonalShellBand(10, 10, 6, 7, 5, 5, 0, CH_SECONDARY, SHADE_BASE);
  g.octagonalShellBand(10, 10, 8, 9, 5, 5, 0, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(10, 10, 10, 10, 4, 4, 0, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.box(8, 6, 5, 12, 7, 5, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.attachFixedZ(5, 7, 10, HW_RED_COPPER, true);
  g.attachFixedZ(15, 7, 10, HW_RED_COPPER, true);
  g.box(14, 6, 13, 15, 7, 14, CH_FIXED, HW_AGED_BRASS);
  g.setFixed(14, 7, 14, HW_HORN_BUTTON);
  return g;
}

function sculptFarmFeltShepherdVest() {
  const g = new WorkwearVoxelGrid(18, 18, 14, 0.022);
  // Shearling fleece lower hem (`y = 0..1`, wallThick=2 bridges into waist) & wool gilet (`y = 2..14`)
  g.octagonalShellBand(9, 7, 0, 0, 6, 4, 1, CH_SECONDARY, SHADE_LIGHT);
  g.stitchedPipingBand(9, 7, 0, 6, 4, CH_SECONDARY);
  g.octagonalShellBand(9, 7, 1, 1, 6, 4, 2, CH_SECONDARY, SHADE_BASE);
  g.octagonalShellBand(9, 7, 2, 10, 5, 4, 0, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(9, 7, 11, 14, 6, 4, 0, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(9, 7, 15, 16, 4, 3, 1, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.box(8, 15, 9, 10, 16, 11, CH_EMPTY);
  g.box(6, 4, 3, 12, 12, 3, CH_PRIMARY, SHADE_DEEP);

  // Shearling fleece lapel borders
  g.box(7, 3, 11, 8, 14, 11, CH_SECONDARY, SHADE_LIGHT);
  g.box(10, 3, 11, 11, 14, 11, CH_SECONDARY, SHADE_BASE);
  g.box(4, 12, 5, 4, 14, 9, CH_SECONDARY, SHADE_DARK);
  g.box(14, 12, 5, 14, 14, 9, CH_SECONDARY, SHADE_DARK);

  // Horn toggle clasps & brass shepherd whistle
  for (const ty of [5, 9, 13]) {
    g.attachFixedZ(9, ty, 12, HW_HORN_BUTTON, true);
  }
  g.box(5, 5, 11, 6, 7, 11, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.attachFixedZ(6, 6, 12, HW_RED_COPPER, true);
  g.box(12, 10, 11, 13, 12, 12, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptFarmMudguardPuttees() {
  const g = new WorkwearVoxelGrid(18, 22, 13, 0.022);
  for (const lx of [5, 12]) {
    g.octagonalShellBand(lx, 6, 0, 0, 3, 3, 1, CH_SECONDARY, SHADE_DARK);
    g.octagonalShellBand(lx, 6, 1, 6, 3, 3, 0, CH_SECONDARY, SHADE_BASE);
    g.box(lx - 1, 3, 9, lx + 1, 3, 9, CH_SECONDARY, SHADE_LIGHT);
    g.box(lx - 1, 5, 9, lx + 1, 5, 9, CH_SECONDARY, SHADE_DEEP);
    g.attachFixedZ(lx + 2, 5, 8, HW_DARK_IRON, true);

    g.octagonalShellBand(lx, 6, 7, 15, 3, 3, 0, CH_PRIMARY, SHADE_BASE);
    g.box(lx - 1, 8, 3, lx + 1, 14, 3, CH_PRIMARY, SHADE_DEEP);
    g.box(lx - 1, 9, 9, lx + 1, 12, 9, CH_FIXED, HW_RAW_LEATHER);
  }
  g.octagonalShellBand(9, 6, 16, 19, 6, 4, 0, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(9, 6, 19, 19, 6, 4, 0, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.octagonalShellBand(9, 6, 20, 20, 6, 4, 1, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 19, 10, 10, 20, 10, CH_FIXED, HW_AGED_BRASS);
  return g;
}

// ============================================================================
// 2. 厨酿 (3 件): 白布厨师服, 双排扣围裙, 酒窖防潮衣
// ============================================================================

function sculptCookWhiteChefCoat() {
  const g = new WorkwearVoxelGrid(20, 18, 14, 0.022);
  buildTunicTorsoShell(g, {
    hemY1: 14,
    sleeveY0: 6,
    sleeveY1: 13,
    sleeveSpan: 2,
    buttonHex: HW_VEINSILVER,
    accentHex: HW_RED_COPPER,
  });
  g.box(8, 4, 11, 12, 13, 11, CH_PRIMARY, SHADE_HIGHLIGHT);
  for (const by of [5, 8, 11]) {
    g.attachFixedZ(8, by, 12, HW_HORN_BUTTON, true);
    g.attachFixedZ(12, by, 12, HW_HORN_BUTTON, true);
  }
  g.sculptThinMembrane(
    { x: 8, y: 14, z: 11 },
    { x: 12, y: 14, z: 11 },
    { x: 10, y: 9, z: 12 },
    { thickness: 1, steps: 12, channel: CH_SECONDARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DARK }
  );
  g.attachFixedZ(2, 9, 9, HW_RED_COPPER, true);
  return g;
}

function sculptCookDoubleButtonApron() {
  const g = new WorkwearVoxelGrid(20, 20, 16, 0.021);
  g.sculptPleatedDrapeCurtain({
    cx: 10,
    y0: 0,
    y1: 11,
    topHalfW: 5,
    bottomHalfW: 7,
    topZ: 11,
    flareSteps: 2,
    dirZ: 1,
  });
  g.octagonalShellBand(10, 8, 11, 12, 6, 4, 0, CH_SECONDARY, SHADE_DARK);
  g.sculptThinMembrane(
    { x: 10, y: 11, z: 4 },
    { x: 7, y: 5, z: 3 },
    { x: 13, y: 5, z: 3 },
    { thickness: 1, steps: 14, channel: CH_SECONDARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  g.box(7, 13, 11, 13, 17, 11, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.box(7, 15, 5, 8, 17, 11, CH_SECONDARY, SHADE_BASE);
  g.box(12, 15, 5, 13, 17, 11, CH_SECONDARY, SHADE_BASE);
  for (const bx of [8, 12]) {
    g.attachFixedZ(bx, 14, 12, HW_AGED_BRASS, true);
    g.attachFixedZ(bx, 16, 12, HW_AGED_BRASS, true);
  }
  g.box(10, 8, 13, 10, 11, 13, CH_FIXED, HW_HORN_BUTTON);
  g.attachFixedZ(16, 11, 9, HW_RED_COPPER, true);
  return g;
}

function sculptCookCellarDampcoat() {
  const g = new WorkwearVoxelGrid(20, 22, 14, 0.022);
  g.sculptPleatedDrapeCurtain({
    cx: 10,
    y0: 0,
    y1: 17,
    topHalfW: 5,
    bottomHalfW: 8,
    topZ: 6,
    flareSteps: 2,
    dirZ: -1,
  });
  g.octagonalShellBand(10, 7, 16, 18, 6, 3, 2, CH_SECONDARY, SHADE_BASE);
  g.octagonalShellBand(10, 7, 19, 20, 4, 3, 1, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 16, 9, 12, 20, 12, CH_EMPTY);
  g.box(8, 17, 10, 12, 17, 10, CH_FIXED, HW_AGED_BRASS);
  g.attachFixedZ(5, 17, 9, HW_DARK_IRON, true);
  g.attachFixedZ(15, 17, 9, HW_DARK_IRON, true);
  g.box(13, 13, 10, 13, 16, 10, CH_FIXED, HW_RED_COPPER);
  return g;
}

// ============================================================================
// 3. 锻矿 (3 件): 厚牛皮锻裙, 隔热护臂衫, 矿工帆布服
// ============================================================================

function sculptForgeOxhideApron() {
  const g = new WorkwearVoxelGrid(20, 20, 16, 0.021);
  g.sculptPleatedDrapeCurtain({
    cx: 10,
    y0: 0,
    y1: 11,
    topHalfW: 5,
    bottomHalfW: 7,
    topZ: 11,
    flareSteps: 2,
    dirZ: 1,
    centerSlitHalfW: 1,
    slitTopY: 7,
  });
  g.octagonalShellBand(10, 8, 11, 12, 6, 4, 0, CH_SECONDARY, SHADE_BASE);
  g.box(7, 13, 11, 13, 17, 11, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.box(7, 15, 4, 8, 17, 11, CH_SECONDARY, SHADE_DARK);
  g.box(12, 15, 4, 13, 17, 11, CH_SECONDARY, SHADE_DARK);
  g.box(8, 15, 4, 12, 16, 4, CH_SECONDARY, SHADE_DEEP);

  g.box(9, 11, 12, 11, 12, 13, CH_FIXED, HW_AGED_BRASS);
  for (const rx of [7, 13]) {
    g.attachFixedZ(rx, 4, 13, HW_RED_COPPER, true);
    g.attachFixedZ(rx, 9, 12, HW_RED_COPPER, true);
    g.attachFixedZ(rx, 16, 12, HW_RED_COPPER, true);
  }
  g.box(16, 10, 7, 17, 12, 9, CH_FIXED, HW_DARK_IRON);
  return g;
}

function sculptForgeHeatguardShirt() {
  const g = new WorkwearVoxelGrid(22, 18, 14, 0.022);
  buildTunicTorsoShell(g, {
    hemY1: 14,
    sleeveY0: 5,
    sleeveY1: 13,
    sleeveSpan: 3,
    hasVambrace: true,
    buttonHex: HW_RED_COPPER,
    accentHex: HW_AGED_BRASS,
  });
  g.box(8, 5, 11, 12, 13, 11, CH_SECONDARY, SHADE_DARK);
  g.box(9, 7, 12, 11, 12, 12, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.attachFixedZ(8, 12, 12, HW_RED_COPPER, true);
  g.attachFixedZ(12, 12, 12, HW_RED_COPPER, true);
  g.attachFixedZ(10, 15, 10, HW_DARK_IRON, true);
  return g;
}

function sculptForgeMinerCanvasSuit() {
  const g = new WorkwearVoxelGrid(18, 22, 13, 0.022);
  for (const lx of [5, 12]) {
    g.octagonalShellBand(lx, 6, 0, 0, 3, 3, 1, CH_SECONDARY, SHADE_LIGHT);
    g.octagonalShellBand(lx, 6, 1, 15, 3, 3, 0, CH_PRIMARY, SHADE_BASE);
    g.box(lx - 1, 3, 3, lx + 1, 13, 3, CH_PRIMARY, SHADE_DEEP);
    g.box(lx - 1, 6, 9, lx + 1, 10, 9, CH_SECONDARY, SHADE_DARK);
    g.attachFixedZ(lx - 1, 10, 10, HW_RED_COPPER, true);
    g.attachFixedZ(lx + 1, 10, 10, HW_RED_COPPER, true);
  }
  g.octagonalShellBand(9, 6, 16, 19, 6, 4, 0, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(9, 6, 20, 20, 6, 4, 1, CH_SECONDARY, SHADE_BASE);
  g.box(6, 16, 2, 12, 19, 2, CH_SECONDARY, SHADE_DEEP);
  g.box(8, 19, 10, 10, 20, 10, CH_FIXED, HW_DARK_IRON);
  g.box(3, 17, 6, 3, 19, 8, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.attachFixedZ(3, 18, 8, HW_RAW_LEATHER, true);
  g.box(14, 17, 8, 15, 19, 10, CH_FIXED, HW_AGED_BRASS);
  return g;
}

// ============================================================================
// 4. 炼金采药 (3 件): 多袋药师袍, 防溅皮围胸, 采药轻便衫
// ============================================================================

function sculptAlchMultipocketRobe() {
  const g = new WorkwearVoxelGrid(20, 20, 14, 0.022);
  g.sculptPleatedDrapeCurtain({
    cx: 10,
    y0: 0,
    y1: 7,
    topHalfW: 4,
    bottomHalfW: 6,
    topZ: 5,
    flareSteps: 2,
    dirZ: -1,
  });
  buildTunicTorsoShell(g, {
    hemY1: 15,
    sleeveY0: 8,
    sleeveY1: 14,
    sleeveSpan: 2,
    buttonHex: HW_RED_COPPER,
    accentHex: HW_AGED_BRASS,
  });
  g.box(6, 5, 11, 8, 7, 12, CH_SECONDARY, SHADE_DEEP);
  g.box(12, 5, 11, 14, 7, 12, CH_SECONDARY, SHADE_DEEP);
  g.setFixed(6, 8, 12, HW_REAGENT_GREEN);
  g.setFixed(8, 8, 12, HW_REAGENT_AMBER);
  g.setFixed(12, 8, 12, HW_REAGENT_GREEN);
  g.setFixed(14, 8, 12, HW_AGED_BRASS);
  return g;
}

function sculptAlchSplashguardBib() {
  const g = new WorkwearVoxelGrid(20, 20, 16, 0.021);
  g.sculptThinMembrane(
    { x: 6, y: 10, z: 11 },
    { x: 5, y: 0, z: 13 },
    { x: 15, y: 0, z: 13 },
    { thickness: 1, steps: 18, channel: CH_PRIMARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  g.sculptThinMembrane(
    { x: 6, y: 10, z: 11 },
    { x: 14, y: 10, z: 11 },
    { x: 15, y: 0, z: 13 },
    { thickness: 1, steps: 18, channel: CH_PRIMARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DARK }
  );
  g.octagonalShellBand(10, 8, 9, 10, 6, 4, 0, CH_SECONDARY, SHADE_DEEP);
  g.octagonalShellBand(10, 8, 11, 15, 5, 4, 0, CH_PRIMARY, SHADE_BASE);
  g.box(8, 11, 12, 12, 15, 12, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.octagonalShellBand(10, 8, 16, 18, 4, 3, 1, CH_SECONDARY, SHADE_LIGHT);

  g.box(6, 14, 12, 7, 15, 13, CH_FIXED, HW_RED_COPPER);
  g.box(13, 14, 12, 14, 15, 13, CH_FIXED, HW_RED_COPPER);
  g.attachFixedZ(10, 10, 13, HW_AGED_BRASS, true);
  g.box(8, 12, 13, 8, 14, 13, CH_FIXED, HW_REAGENT_GREEN);
  g.box(12, 12, 13, 12, 14, 13, CH_FIXED, HW_REAGENT_AMBER);
  return g;
}

function sculptAlchForagerLightTunic() {
  const g = new WorkwearVoxelGrid(20, 18, 14, 0.022);
  buildTunicTorsoShell(g, {
    hemY1: 14,
    sleeveY0: 8,
    sleeveY1: 13,
    sleeveSpan: 2,
    buttonHex: HW_HORN_BUTTON,
    accentHex: HW_VEINSILVER,
  });
  for (let s = 0; s < 8; s += 1) {
    g.box(6 + s, 5 + s, 11, 7 + s, 5 + s, 11, CH_SECONDARY, SHADE_DEEP);
  }
  g.box(14, 3, 9, 16, 6, 11, CH_FIXED, HW_RAW_LEATHER);
  g.setFixed(15, 5, 11, HW_AGED_BRASS);
  return g;
}

// ============================================================================
// 5. 商旅行脚 (4 件): 丝领行商褂, 多扣账房衣, 驼队防风袍, 驿卒短夹克
// ============================================================================

function sculptTradeSilkCollarCoat() {
  const g = new WorkwearVoxelGrid(20, 18, 14, 0.022);
  buildTunicTorsoShell(g, {
    hemY1: 14,
    sleeveY0: 6,
    sleeveY1: 13,
    sleeveSpan: 2,
    buttonHex: HW_AGED_BRASS,
    accentHex: HW_VEINSILVER,
  });
  g.sculptThinMembrane(
    { x: 8, y: 14, z: 11 },
    { x: 6, y: 10, z: 12 },
    { x: 8, y: 8, z: 11 },
    { thickness: 1, steps: 10, channel: CH_SECONDARY, shade: SHADE_LIGHT, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BASE }
  );
  g.sculptThinMembrane(
    { x: 12, y: 14, z: 11 },
    { x: 14, y: 10, z: 12 },
    { x: 12, y: 8, z: 11 },
    { thickness: 1, steps: 10, channel: CH_SECONDARY, shade: SHADE_LIGHT, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DARK }
  );
  g.box(12, 5, 11, 14, 6, 11, CH_SECONDARY, SHADE_DEEP);
  g.attachFixedZ(13, 5, 12, HW_AGED_BRASS, true);
  return g;
}

function sculptTradeMultibuttonClerkVest() {
  const g = new WorkwearVoxelGrid(20, 18, 14, 0.021);
  buildTunicTorsoShell(g, {
    hemY1: 14,
    sleeveY0: 6,
    sleeveY1: 13,
    sleeveSpan: 2,
    buttonHex: HW_AGED_BRASS,
    accentHex: HW_HORN_BUTTON,
  });
  for (let by = 4; by <= 12; by += 2) {
    g.attachFixedZ(10, by, 12, HW_AGED_BRASS, true);
  }
  g.box(2, 6, 5, 4, 8, 9, CH_SECONDARY, SHADE_DEEP);
  g.box(16, 6, 5, 18, 8, 9, CH_SECONDARY, SHADE_DEEP);
  g.box(11, 6, 11, 13, 6, 12, CH_FIXED, HW_AGED_BRASS);
  g.attachFixedZ(13, 7, 12, HW_VEINSILVER, true);
  return g;
}

function sculptTradeCaravanWindrobe() {
  const g = new WorkwearVoxelGrid(20, 22, 15, 0.022);
  g.sculptPleatedDrapeCurtain({
    cx: 10,
    y0: 0,
    y1: 17,
    topHalfW: 5,
    bottomHalfW: 8,
    topZ: 6,
    flareSteps: 2,
    dirZ: -1,
  });
  g.octagonalShellBand(10, 7, 16, 18, 6, 4, 2, CH_SECONDARY, SHADE_BASE);
  g.octagonalShellBand(10, 7, 19, 20, 4, 3, 1, CH_SECONDARY, SHADE_LIGHT);
  g.sculptThinMembrane(
    { x: 6, y: 17, z: 10 },
    { x: 5, y: 7, z: 12 },
    { x: 9, y: 9, z: 11 },
    { thickness: 1, steps: 16, channel: CH_SECONDARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  g.box(9, 17, 11, 11, 18, 11, CH_FIXED, HW_RED_COPPER);
  g.setFixed(10, 17, 11, HW_VEINSILVER);
  g.box(14, 14, 10, 15, 16, 11, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptTradeCourierShortJacket() {
  const g = new WorkwearVoxelGrid(20, 17, 14, 0.021);
  buildTunicTorsoShell(g, {
    hemY1: 13,
    sleeveY0: 6,
    sleeveY1: 12,
    sleeveSpan: 2,
    buttonHex: HW_AGED_BRASS,
    accentHex: HW_RED_COPPER,
  });
  g.box(9, 2, 11, 11, 3, 12, CH_FIXED, HW_AGED_BRASS);
  g.box(12, 10, 11, 13, 11, 12, CH_FIXED, HW_AGED_BRASS);
  g.setFixed(13, 11, 12, HW_RED_COPPER);
  return g;
}

// ============================================================================
// 6. 渔港船工 (3 件, `voxelSizeMeters: 0.018m` strictly <= fish-bucket 0.018m cap!)
// ============================================================================

function sculptFishTungoilSlicker() {
  const g = new WorkwearVoxelGrid(20, 22, 15, 0.018);
  g.sculptPleatedDrapeCurtain({
    cx: 10,
    y0: 0,
    y1: 17,
    topHalfW: 5,
    bottomHalfW: 8,
    topZ: 6,
    flareSteps: 2,
    dirZ: -1,
  });
  // Solid shoulder rain-shedding yoke (`wallThick = 0` at y=16..18 bridges 6-connected to topZ=6)
  g.octagonalShellBand(10, 7, 16, 18, 6, 4, 0, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.octagonalShellBand(10, 7, 19, 20, 4, 3, 1, CH_SECONDARY, SHADE_DARK);
  g.box(9, 19, 9, 11, 20, 12, CH_EMPTY);
  g.sculptThinMembrane(
    { x: 5, y: 17, z: 10 },
    { x: 4, y: 11, z: 11 },
    { x: 8, y: 12, z: 11 },
    { thickness: 1, steps: 12, channel: CH_SECONDARY, shade: SHADE_BASE, edgeChannel: CH_PRIMARY, edgeShade: SHADE_LIGHT }
  );
  g.sculptThinMembrane(
    { x: 15, y: 17, z: 10 },
    { x: 16, y: 11, z: 11 },
    { x: 12, y: 12, z: 11 },
    { thickness: 1, steps: 12, channel: CH_SECONDARY, shade: SHADE_BASE, edgeChannel: CH_PRIMARY, edgeShade: SHADE_LIGHT }
  );
  for (const ty of [16, 18]) {
    g.attachFixedZ(9, ty, 11, HW_AGED_BRASS, true);
    g.attachFixedZ(11, ty, 11, HW_AGED_BRASS, true);
  }
  g.attachFixedZ(10, 19, 10, HW_RED_COPPER, true);
  g.attachFixedZ(15, 16, 10, HW_DARK_IRON, true);
  return g;
}

function sculptFishHighwaistWaders() {
  const g = new WorkwearVoxelGrid(18, 24, 14, 0.018);
  for (const lx of [5, 12]) {
    g.octagonalShellBand(lx, 7, 0, 1, 3, 3, 1, CH_FIXED, HW_RAW_LEATHER);
    g.octagonalShellBand(lx, 7, 2, 3, 3, 3, 0, CH_FIXED, HW_RAW_LEATHER);
    g.octagonalShellBand(lx, 7, 4, 15, 3, 3, 0, CH_PRIMARY, SHADE_BASE);
    g.box(lx - 1, 5, 4, lx + 1, 14, 4, CH_PRIMARY, SHADE_DEEP);
    g.box(lx - 2, 8, 10, lx + 1, 11, 10, CH_PRIMARY, SHADE_DARK);
  }
  g.octagonalShellBand(9, 7, 16, 19, 6, 4, 0, CH_PRIMARY, SHADE_LIGHT);
  g.octagonalShellBand(9, 7, 20, 20, 6, 4, 1, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.stitchedPipingBand(9, 7, 20, 6, 4, CH_SECONDARY);
  g.box(6, 20, 4, 7, 23, 10, CH_SECONDARY, SHADE_BASE);
  g.box(11, 20, 4, 12, 23, 10, CH_SECONDARY, SHADE_BASE);
  g.box(7, 21, 4, 11, 22, 4, CH_SECONDARY, SHADE_DEEP);
  g.attachFixedZ(6, 20, 11, HW_AGED_BRASS, true);
  g.attachFixedZ(12, 20, 11, HW_AGED_BRASS, true);
  g.attachFixedZ(9, 18, 11, HW_DARK_IRON, true);
  return g;
}

function sculptFishBoatmanCoarseSmock() {
  const g = new WorkwearVoxelGrid(20, 18, 14, 0.018);
  buildTunicTorsoShell(g, {
    hemY1: 14,
    sleeveY0: 7,
    sleeveY1: 13,
    sleeveSpan: 2,
    buttonHex: HW_HEMP_CORD,
    accentHex: HW_AGED_BRASS,
  });
  for (const sy of [6, 9, 12]) {
    g.octagonalShellBand(10, 7, sy, sy, 5, 4, 0, CH_SECONDARY, sy === 9 ? SHADE_BASE : SHADE_LIGHT);
  }
  g.box(9, 10, 11, 11, 13, 11, CH_SECONDARY, SHADE_DEEP);
  g.attachFixedZ(10, 11, 12, HW_HEMP_CORD, true);
  g.box(15, 3, 9, 16, 6, 10, CH_FIXED, HW_DARK_IRON);
  return g;
}

export const C7_DAILY_WORKWEAR_SPECS = Object.freeze([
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
    voxelSizeMeters: 0.022,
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
    voxelSizeMeters: 0.020,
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
    voxelSizeMeters: 0.022,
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
    voxelSizeMeters: 0.022,
    materialFinish: 'heavy_twill_and_oiled_knee_leather',
    sculptFn: sculptFarmMudguardPuttees,
  },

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
    voxelSizeMeters: 0.022,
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
    voxelSizeMeters: 0.021,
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
    voxelSizeMeters: 0.022,
    materialFinish: 'beeswaxed_wool_and_tanned_leather_yoke',
    sculptFn: sculptCookCellarDampcoat,
  },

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
    voxelSizeMeters: 0.021,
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
    voxelSizeMeters: 0.022,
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
    voxelSizeMeters: 0.022,
    materialFinish: 'heavy_miner_canvas_and_copper_rivets',
    sculptFn: sculptForgeMinerCanvasSuit,
  },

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
    voxelSizeMeters: 0.022,
    materialFinish: 'waxed_apothecary_linen_and_glass_vials',
    sculptFn: sculptAlchMultipocketRobe,
  },
  {
    id: 'c7_wzone_alch_splashguard_bib',
    name: '防溅皮围胸',
    nameEn: 'Alum-Tanned Acid-Splash Alchemist Chest Bib',
    lore: '白矾熟皮裁成高护领防溅护胸，肩带配防蚀红铜方扣，胸前皮扣成对插着定量滴管，熬煮沸腾药釜时能护住前襟滴水不沾。',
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
    voxelSizeMeters: 0.021,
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
    voxelSizeMeters: 0.022,
    materialFinish: 'breathable_ramie_weave_and_herb_pouch',
    sculptFn: sculptAlchForagerLightTunic,
  },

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
    voxelSizeMeters: 0.022,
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
    voxelSizeMeters: 0.021,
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
    voxelSizeMeters: 0.022,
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
    voxelSizeMeters: 0.021,
    materialFinish: 'waxed_dispatch_twill_and_brass_horn_badge',
    sculptFn: sculptTradeCourierShortJacket,
  },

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
    voxelSizeMeters: 0.018,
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
    voxelSizeMeters: 0.018,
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
    voxelSizeMeters: 0.018,
    materialFinish: 'salt_washed_sailcloth_and_hemp_lacing',
    sculptFn: sculptFishBoatmanCoarseSmock,
  },
]);
