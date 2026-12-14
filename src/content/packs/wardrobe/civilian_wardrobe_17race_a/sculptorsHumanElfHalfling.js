/**
 * @file src/content/packs/wardrobe/civilian_wardrobe_17race_a/sculptorsHumanElfHalfling.js
 * V2 thin-layer micro-voxel sculptors & Route C v2 civilian wardrobe specs for:
 *   - Group 1 (11 items): Human & Half-Elf Town, Harbor & Caravan Daily Attire
 *   - Group 2 (10 items): Elf & Halfling Woodland & Pastoral Everyday Garments
 *
 * Uses 1-voxel-thin sculptThinMembrane(..., { thickness: 1 }) pleated skirts,
 * aprons, shawls, and cloaks, wallThick = 1 tailored bodices with folded lapels,
 * button plackets, cross-lacing, brass belt buckles, and hip utility pouches.
 */

import {
  CH_EMPTY,
  CH_FIXED,
  CH_PRIMARY,
  CH_SECONDARY,
  CIV_HW,
  CivilianVoxelGrid,
  SHADE_BASE,
  SHADE_BRIGHT,
  SHADE_DARK,
  SHADE_DEEP,
  SHADE_HIGHLIGHT,
} from './civilianVoxelMesher.js';

function stampThreeHardware(g, x, y, z, h1, h2, h3) {
  g.setFixed(x - 1, y, z, h1);
  g.setFixed(x, y, z, h2);
  g.setFixed(x + 1, y, z, h3);
}

// ============================================================================
// Group 1 Sculptors: 11 Human & Half-Elf Civilian Garments (0.020 - 0.026m)
// ============================================================================

function sculptLinenFarmerTunic() {
  const g = new CivilianVoxelGrid(20, 22, 18, 0.024);
  g.sculptBeltedCivilianTunic({ cx: 10, cz: 9, rx: 4, rz: 3, hemY1: 6, torsoY1: 17 });
  // Twill elbow patches & criss-cross chest hemp lacing + horn toggles
  g.box(6, 12, 8, 6, 15, 10, CH_SECONDARY, SHADE_DARK);
  g.box(14, 12, 8, 14, 15, 10, CH_SECONDARY, SHADE_DARK);
  g.setSecondary(9, 13, 12, SHADE_HIGHLIGHT);
  g.setSecondary(11, 13, 12, SHADE_HIGHLIGHT);
  stampThreeHardware(g, 10, 7, 12, CIV_HW.hempRope, CIV_HW.hornToggle, CIV_HW.walnutButton);
  return g;
}

function sculptBakeryCanvasApron() {
  const g = new CivilianVoxelGrid(20, 22, 18, 0.024);
  g.sculptBeltedCivilianTunic({ cx: 10, cz: 9, rx: 4, rz: 3, hemY1: 6, torsoY1: 17, frontApron: true });
  // Rolling-pin wooden handle in diagonal front pocket & brass neck-strap buckles
  g.box(11, 9, 12, 11, 13, 13, CH_FIXED, CIV_HW.walnutButton);
  g.setFixed(8, 15, 12, CIV_HW.agedBrass);
  g.setFixed(12, 15, 12, CIV_HW.agedBrass);
  g.setFixed(10, 7, 13, CIV_HW.hornToggle);
  return g;
}

function sculptHarborStripedShirt() {
  const g = new CivilianVoxelGrid(20, 20, 18, 0.024);
  g.sculptBeltedCivilianTunic({ cx: 10, cz: 9, rx: 4, rz: 3, hemY1: 5, torsoY1: 15, striped: true });
  // 1-voxel-thin sailor neckerchief triangle flush on front bodice at z=12
  g.sculptThinMembrane(
    { x: 8, y: 14, z: 12 },
    { x: 12, y: 14, z: 12 },
    { x: 10, y: 9, z: 12 },
    { channel: CH_SECONDARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DEEP, thickness: 1, steps: 12 }
  );
  stampThreeHardware(g, 10, 13, 12, CIV_HW.agedBrass, CIV_HW.brightGold, CIV_HW.hempRope);
  return g;
}

function sculptWatchWoolCapelet() {
  const g = new CivilianVoxelGrid(22, 22, 16, 0.025);
  g.sculptDrapePanel({ cx: 11, y0: 0, y1: 16, topHalfW: 4, bottomHalfW: 7, topZ: 6, flareBackSteps: 1 });
  g.octagonalBand(11, 9, 16, 18, 4, 3, 1, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.pipingBorder(11, 9, 16, 4, 3, CH_SECONDARY);
  stampThreeHardware(g, 11, 17, 12, CIV_HW.castIron, CIV_HW.darkIron, CIV_HW.agedBrass);
  return g;
}

function sculptScholarLapelRobe() {
  const g = new CivilianVoxelGrid(20, 24, 18, 0.024);
  g.sculptBeltedCivilianTunic({ cx: 10, cz: 9, rx: 4, rz: 3, hemY1: 6, torsoY1: 17, sideSlits: true });
  // Half-elf flared collar ear-clearance & diagonal satchel strap + scroll case at left hip
  for (let step = 0; step < 5; step += 1) {
    g.setSecondary(12 - step, 17 - step, 12, SHADE_DARK);
  }
  g.box(5, 8, 8, 6, 12, 10, CH_FIXED, CIV_HW.walnutButton);
  g.setFixed(8, 15, 12, CIV_HW.agedBrass);
  g.setFixed(10, 9, 12, CIV_HW.veinsilver);
  return g;
}

function sculptInnkeeperPlaidSkirt() {
  const g = new CivilianVoxelGrid(20, 20, 18, 0.024);
  g.sculptThinPleatedSkirt({ cx: 10, cz: 9, y0: 0, yTop: 14, waistRx: 4, waistRz: 3, flare: 2, plaid: true });
  // 1-voxel-thin pleated front tavern apron overlapping waist at z=12..13 & brass key cluster at hip
  g.sculptThinMembrane(
    { x: 8, y: 14, z: 12 },
    { x: 12, y: 14, z: 12 },
    { x: 7, y: 3, z: 14 },
    { channel: CH_SECONDARY, shade: SHADE_BRIGHT, edgeChannel: CH_SECONDARY, edgeShade: SHADE_HIGHLIGHT, thickness: 1, steps: 16 }
  );
  g.sculptThinMembrane(
    { x: 12, y: 14, z: 12 },
    { x: 7, y: 3, z: 14 },
    { x: 13, y: 3, z: 14 },
    { channel: CH_SECONDARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DEEP, thickness: 1, steps: 16 }
  );
  g.box(14, 12, 9, 14, 15, 10, CH_FIXED, CIV_HW.agedBrass);
  g.setFixed(14, 11, 9, CIV_HW.brightGold);
  g.setFixed(10, 14, 12, CIV_HW.warmBronze);
  return g;
}

function sculptCoachmanOilskinCape() {
  const g = new CivilianVoxelGrid(22, 24, 16, 0.026);
  g.sculptDrapePanel({ cx: 11, y0: 0, y1: 17, topHalfW: 4, bottomHalfW: 7, topZ: 6, flareBackSteps: 1 });
  // 1-voxel-thin rain-shedding upper coachman shoulder capelet + iron storm clasp
  g.octagonalBand(11, 9, 16, 18, 4, 3, 1, CH_SECONDARY, SHADE_BASE);
  g.octagonalBand(11, 9, 19, 20, 4, 3, 1, CH_PRIMARY, SHADE_HIGHLIGHT);
  stampThreeHardware(g, 11, 18, 12, CIV_HW.darkIron, CIV_HW.agedBrass, CIV_HW.warmBronze);
  return g;
}

function sculptHerbalistPouchVest() {
  const g = new CivilianVoxelGrid(20, 22, 18, 0.023);
  g.sculptBeltedCivilianTunic({ cx: 10, cz: 9, rx: 4, rz: 3, hemY1: 5, torsoY1: 17 });
  // Multi-pocket front herbalist vest pouches with horn toggles + emerald herb vial at waist
  for (const py of [10, 14]) {
    for (const px of [8, 12]) {
      g.setSecondary(px, py, 12, SHADE_BRIGHT);
      g.setFixed(px, py + 1, 12, py === 14 ? CIV_HW.hornToggle : CIV_HW.walnutButton);
    }
  }
  g.box(9, 5, 5, 11, 7, 6, CH_FIXED, CIV_HW.emeraldLens);
  return g;
}

function sculptNewsboySoftCap() {
  const g = new CivilianVoxelGrid(18, 16, 20, 0.021);
  // 1-voxel-thin nape ribbon tails (y = 0..7) overlapping rear cap band at z = 5
  g.sculptThinMembrane(
    { x: 7, y: 7, z: 5 },
    { x: 11, y: 7, z: 5 },
    { x: 7, y: 0, z: 4 },
    { channel: CH_SECONDARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BRIGHT, thickness: 1, steps: 14 }
  );
  g.sculptThinMembrane(
    { x: 11, y: 7, z: 5 },
    { x: 9, y: 0, z: 4 },
    { x: 11, y: 0, z: 4 },
    { channel: CH_SECONDARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DEEP, thickness: 1, steps: 14 }
  );
  g.octagonalBand(9, 9, 6, 8, 4, 4, 1, CH_PRIMARY, SHADE_DARK);
  g.octagonalBand(9, 9, 9, 11, 4, 4, 1, CH_PRIMARY, SHADE_BASE);
  g.octagonalBand(9, 9, 12, 12, 4, 4, 4, CH_PRIMARY, SHADE_BRIGHT);
  g.setPrimary(9, 13, 9, SHADE_HIGHLIGHT);
  g.setPrimary(9, 6, 5, SHADE_DEEP);
  // 1-voxel-thin curved front visor (z = 13..16) + top button & side brass snaps
  g.box(6, 6, 13, 12, 6, 16, CH_SECONDARY, SHADE_DEEP);
  g.setFixed(9, 13, 10, CIV_HW.walnutButton);
  g.setFixed(6, 7, 13, CIV_HW.agedBrass);
  g.setFixed(12, 7, 13, CIV_HW.warmBronze);
  return g;
}

function sculptCaravanClerkWaistcoat() {
  const g = new CivilianVoxelGrid(20, 22, 18, 0.024);
  g.sculptBeltedCivilianTunic({ cx: 10, cz: 9, rx: 4, rz: 3, hemY1: 5, torsoY1: 17, sideSlits: true });
  // Double-row brass waistcoat buttons & amber pocket-watch chain across front
  for (let by = 9; by <= 15; by += 2) {
    g.setFixed(9, by, 12, CIV_HW.brightGold);
    g.setFixed(11, by, 12, CIV_HW.agedBrass);
  }
  g.box(8, 10, 12, 8, 11, 12, CH_FIXED, CIV_HW.amberWatch);
  g.setFixed(12, 10, 12, CIV_HW.veinsilver);
  return g;
}

function sculptWinterThickScarf() {
  const g = new CivilianVoxelGrid(20, 20, 18, 0.022);
  // 1-voxel-thin wrapped neck loop (y = 12..17) + thin-membrane fringed front/back tails (y = 0..13)
  g.octagonalBand(10, 9, 12, 14, 4, 3, 1, CH_PRIMARY, SHADE_DARK);
  g.octagonalBand(10, 9, 15, 17, 4, 3, 1, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.pipingBorder(10, 9, 14, 4, 3, CH_SECONDARY);
  g.sculptThinMembrane(
    { x: 7, y: 13, z: 12 },
    { x: 11, y: 13, z: 12 },
    { x: 7, y: 0, z: 13 },
    { channel: CH_PRIMARY, shade: SHADE_BRIGHT, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BRIGHT, thickness: 1, steps: 18 }
  );
  g.sculptThinMembrane(
    { x: 11, y: 13, z: 12 },
    { x: 7, y: 0, z: 13 },
    { x: 11, y: 0, z: 13 },
    { channel: CH_PRIMARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DARK, thickness: 1, steps: 18 }
  );
  g.sculptThinMembrane(
    { x: 9, y: 13, z: 6 },
    { x: 12, y: 13, z: 6 },
    { x: 10, y: 0, z: 5 },
    { channel: CH_PRIMARY, shade: SHADE_DEEP, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DEEP, thickness: 1, steps: 18 }
  );
  g.setSecondary(9, 0, 13, SHADE_BASE);
  stampThreeHardware(g, 10, 14, 12, CIV_HW.walnutButton, CIV_HW.hornToggle, CIV_HW.agedBrass);
  return g;
}

// ============================================================================
// Group 2 Sculptors: 10 Elf & Halfling Woodland & Pastoral Garments
// ============================================================================

function sculptBirchleafTunic() {
  const g = new CivilianVoxelGrid(20, 22, 18, 0.024);
  g.sculptBeltedCivilianTunic({ cx: 10, cz: 9, rx: 4, rz: 3, hemY1: 7, torsoY1: 17, sideSlits: true });
  // Elf leaf-embroidered collar border & emerald leaf clasps
  g.setSecondary(8, 16, 12, SHADE_BRIGHT);
  g.setSecondary(12, 16, 12, SHADE_BRIGHT);
  stampThreeHardware(g, 10, 8, 12, CIV_HW.emeraldLens, CIV_HW.warmBronze, CIV_HW.hornToggle);
  return g;
}

function sculptHerbGauzeMantle() {
  const g = new CivilianVoxelGrid(22, 22, 16, 0.024);
  g.sculptDrapePanel({ cx: 11, y0: 0, y1: 16, topHalfW: 4, bottomHalfW: 7, topZ: 6, flareBackSteps: 1 });
  // Flared pointed-ear clearance collar yoke (wallThick = 1)
  g.octagonalBand(11, 9, 16, 18, 4, 3, 1, CH_SECONDARY, SHADE_BRIGHT);
  g.box(7, 18, 8, 7, 18, 10, CH_EMPTY);
  g.box(15, 18, 8, 15, 18, 10, CH_EMPTY);
  stampThreeHardware(g, 11, 17, 12, CIV_HW.walnutButton, CIV_HW.emeraldLens, CIV_HW.hempRope);
  return g;
}

function sculptSilvermoonSlitRobe() {
  const g = new CivilianVoxelGrid(20, 26, 18, 0.025);
  g.sculptBeltedCivilianTunic({ cx: 10, cz: 9, rx: 4, rz: 3, hemY1: 9, torsoY1: 20, sideSlits: true });
  stampThreeHardware(g, 10, 10, 12, CIV_HW.veinsilver, CIV_HW.brightGold, CIV_HW.agedBrass);
  return g;
}

function sculptGardenerStrawHat() {
  const g = new CivilianVoxelGrid(22, 16, 22, 0.021);
  // 1-voxel-thin floral ribbon tails (y = 0..6) overlapping woven straw brim at (9..13, 6, 5)
  g.sculptThinMembrane(
    { x: 9, y: 6, z: 5 },
    { x: 13, y: 6, z: 5 },
    { x: 9, y: 0, z: 4 },
    { channel: CH_SECONDARY, shade: SHADE_BRIGHT, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BASE, thickness: 1, steps: 14 }
  );
  g.sculptThinMembrane(
    { x: 13, y: 6, z: 5 },
    { x: 11, y: 0, z: 4 },
    { x: 13, y: 0, z: 4 },
    { channel: CH_SECONDARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DEEP, thickness: 1, steps: 14 }
  );
  // 1-voxel thin wide sun brim (vy = 6, r = 5..7) with embroidered outer edge + hollow crown (r = 5)
  g.octagonalBand(11, 11, 6, 6, 7, 7, 3, CH_PRIMARY, SHADE_BASE);
  g.pipingBorder(11, 11, 6, 7, 7, CH_SECONDARY);
  g.octagonalBand(11, 11, 7, 8, 5, 5, 1, CH_SECONDARY, SHADE_BRIGHT);
  g.octagonalBand(11, 11, 9, 11, 5, 5, 1, CH_PRIMARY, SHADE_BRIGHT);
  g.octagonalBand(11, 11, 12, 12, 4, 4, 4, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.setPrimary(11, 6, 17, SHADE_DEEP);
  g.setPrimary(11, 7, 6, SHADE_DARK);
  stampThreeHardware(g, 11, 8, 16, CIV_HW.walnutButton, CIV_HW.hempRope, CIV_HW.emeraldLens);
  return g;
}

function sculptCheckeredOveralls() {
  const g = new CivilianVoxelGrid(20, 22, 18, 0.022);
  // 1-voxel-thin cuffed trouser legs (wallThick = 1), bib apron & crossed back suspenders
  for (const lx of [7, 13]) {
    g.octagonalBand(lx, 9, 0, 1, 2, 2, 1, CH_SECONDARY, SHADE_BRIGHT);
    g.octagonalBand(lx, 9, 2, 5, 2, 2, 1, CH_PRIMARY, SHADE_DARK);
    g.octagonalBand(lx, 9, 6, 9, 2, 2, 1, CH_PRIMARY, SHADE_BASE);
    g.box(lx - 1, 4, 11, lx + 1, 5, 11, CH_SECONDARY, SHADE_DEEP);
  }
  g.octagonalBand(10, 9, 9, 13, 5, 3, 1, CH_PRIMARY, SHADE_BRIGHT);
  g.box(7, 13, 12, 13, 16, 12, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.box(8, 14, 12, 12, 15, 12, CH_SECONDARY, SHADE_BASE);
  g.setPrimary(10, 10, 6, SHADE_DEEP);
  for (const sx of [8, 12]) {
    g.box(sx, 16, 12, sx, 18, 12, CH_SECONDARY, SHADE_DARK);
    g.box(sx, 18, 6, sx, 18, 12, CH_SECONDARY, SHADE_BRIGHT);
    g.box(sx, 13, 6, sx, 18, 6, CH_SECONDARY, SHADE_DARK);
  }
  g.setFixed(8, 16, 12, CIV_HW.agedBrass);
  g.setFixed(12, 16, 12, CIV_HW.agedBrass);
  g.box(15, 10, 8, 15, 12, 10, CH_FIXED, CIV_HW.walnutButton);
  g.setFixed(15, 13, 9, CIV_HW.castIron);
  return g;
}

function sculptOrchardFloralApron() {
  const g = new CivilianVoxelGrid(20, 18, 18, 0.022);
  g.octagonalBand(10, 9, 12, 14, 4, 3, 1, CH_SECONDARY, SHADE_BASE);
  g.sculptDrapePanel({ cx: 10, y0: 0, y1: 12, topHalfW: 3, bottomHalfW: 6, topZ: 12, flareBackSteps: -1 });
  // Folded fruit-gathering hem pocket with wooden toggles
  g.box(7, 2, 13, 13, 4, 14, CH_SECONDARY, SHADE_BRIGHT);
  stampThreeHardware(g, 10, 4, 14, CIV_HW.walnutButton, CIV_HW.hornToggle, CIV_HW.agedBrass);
  return g;
}

function sculptAnglerReedCapelet() {
  const g = new CivilianVoxelGrid(22, 22, 16, 0.024);
  g.sculptDrapePanel({ cx: 11, y0: 0, y1: 16, topHalfW: 4, bottomHalfW: 8, topZ: 6, flareBackSteps: 1 });
  g.octagonalBand(11, 9, 16, 18, 4, 3, 1, CH_SECONDARY, SHADE_BRIGHT);
  stampThreeHardware(g, 11, 17, 12, CIV_HW.hempRope, CIV_HW.walnutButton, CIV_HW.hornToggle);
  return g;
}

function sculptTeahousePleatSkirt() {
  const g = new CivilianVoxelGrid(20, 20, 18, 0.023);
  g.sculptThinPleatedSkirt({ cx: 10, cz: 9, y0: 0, yTop: 14, waistRx: 4, waistRz: 3, flare: 2, plaid: false });
  // 1-voxel-thin front tea-service half-apron overlapping waist at z=12..13
  g.sculptThinMembrane(
    { x: 8, y: 14, z: 12 },
    { x: 12, y: 14, z: 12 },
    { x: 7, y: 5, z: 13 },
    { channel: CH_SECONDARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BRIGHT, thickness: 1, steps: 15 }
  );
  g.sculptThinMembrane(
    { x: 12, y: 14, z: 12 },
    { x: 7, y: 5, z: 13 },
    { x: 13, y: 5, z: 13 },
    { channel: CH_SECONDARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DEEP, thickness: 1, steps: 15 }
  );
  stampThreeHardware(g, 10, 15, 12, CIV_HW.walnutButton, CIV_HW.agedBrass, CIV_HW.hornToggle);
  return g;
}

function sculptHarvestWheatBlouse() {
  const g = new CivilianVoxelGrid(20, 20, 18, 0.023);
  g.sculptBeltedCivilianTunic({ cx: 10, cz: 9, rx: 4, rz: 3, hemY1: 5, torsoY1: 15 });
  // Puffed 1-voxel lantern sleeve cuffs & wheat-ear gold collar embroidery
  g.box(5, 12, 8, 5, 14, 10, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.box(15, 12, 8, 15, 14, 10, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.box(8, 13, 12, 12, 13, 12, CH_FIXED, CIV_HW.brightGold);
  g.setFixed(10, 12, 12, CIV_HW.agedBrass);
  g.setFixed(10, 6, 12, CIV_HW.walnutButton);
  return g;
}

function sculptHearthKnitShawl() {
  const g = new CivilianVoxelGrid(22, 18, 18, 0.022);
  g.sculptDrapePanel({ cx: 11, y0: 0, y1: 13, topHalfW: 4, bottomHalfW: 7, topZ: 6, flareBackSteps: 1 });
  g.octagonalBand(11, 9, 13, 15, 5, 3, 1, CH_PRIMARY, SHADE_BRIGHT);
  // Thin front shawl wrap lappets overlapping z=12
  g.sculptThinMembrane(
    { x: 8, y: 13, z: 12 },
    { x: 14, y: 13, z: 12 },
    { x: 11, y: 4, z: 13 },
    { channel: CH_SECONDARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BRIGHT, thickness: 1, steps: 15 }
  );
  stampThreeHardware(g, 11, 14, 12, CIV_HW.walnutButton, CIV_HW.hornToggle, CIV_HW.hempRope);
  return g;
}

// ============================================================================
// Exported 21 Specs (Groups 1 & 2)
// ============================================================================

export const HUMAN_ELF_HALFLING_SPECS = [
  // Group 1: 11 Human & Half-Elf Civilian Attire
  {
    id: 'c11_wda_hum_linen_farmer_tunic',
    name: '亚麻束腰农衫',
    nameEn: 'Belted Homespun Linen Farmer Tunic',
    lore: '本白粗纺亚麻裁成的人类农家束腰宽袖衫，肘部打有耐磨双层斜纹补丁，腰系麻绳方便下田弯腰挥锄且透气吸汗。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'kingdom_morningstar',
    raceTag: 'race_human',
    rarityTier: 0,
    guildRank: 'F',
    biomeTags: ['temperate_farmland', 'river_valley'],
    defaultPrimaryDyeId: 'dye_unbleached_flax_ecru',
    defaultSecondaryDyeId: 'dye_russet_patch_twill',
    defaultPrimaryHex: 0xd8cfb8,
    defaultSecondaryHex: 0x8a5c3b,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'human', 'farmer_tunic'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.132,
    boundsHalfD: 0.108,
    boundsHeight: 0.432,
    declaredPrimitives: 48,
    declaredVertices: 2276,
    sculptFn: sculptLinenFarmerTunic,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'farmer_tunic_lower_hem',
      stiffness: 0.44,
      damping: 0.32,
      windScale: 0.78,
      collisionRadius: 0.15,
      maxSwingDeg: 38,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '粗麻衫身',
      secondaryZoneLabel: '耐磨补丁',
    },
  },
  {
    id: 'c11_wda_hum_bakery_canvas_apron',
    name: '烘坊白帆围裙',
    nameEn: 'Bakery Heavy-Canvas Bib Apron',
    lore: '高密度漂白厚帆布缝制的面包师过膝围裙，胸前斜车擀面杖插袋并以黄铜日字扣挂颈，耐高温炉灰且易于浆洗。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'kingdom_morningstar',
    raceTag: 'race_human',
    rarityTier: 0,
    guildRank: 'F',
    biomeTags: ['capital_terrace', 'temperate_farmland'],
    defaultPrimaryDyeId: 'dye_oat_crust_shirt',
    defaultSecondaryDyeId: 'dye_flour_white_canvas',
    defaultPrimaryHex: 0x9e744b,
    defaultSecondaryHex: 0xe8e4da,
    bodyMask: ['CHEST', 'ABDOMEN', 'PELVIS'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'human', 'baker_apron'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.132,
    boundsHalfD: 0.108,
    boundsHeight: 0.432,
    declaredPrimitives: 50,
    declaredVertices: 2256,
    sculptFn: sculptBakeryCanvasApron,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'bakery_apron_front_skirt',
      stiffness: 0.50,
      damping: 0.36,
      windScale: 0.68,
      collisionRadius: 0.15,
      maxSwingDeg: 34,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '内衬工衫',
      secondaryZoneLabel: '白帆围裙',
    },
  },
  {
    id: 'c11_wda_hum_harbor_striped_shirt',
    name: '海港水手条衫',
    nameEn: 'Harbor Striped Sailor Jersey',
    lore: '灰港船工常穿的蓝白横条针织棉麻衫，领口系有防风三角水手结，袖口收紧不挂缆绳，落水时醒目易辨。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'kingdom_greyharbor_south',
    raceTag: 'race_human',
    rarityTier: 0,
    guildRank: 'F',
    biomeTags: ['coastal_archipelago', 'tidal_estuary'],
    defaultPrimaryDyeId: 'dye_seafoam_cotton_base',
    defaultSecondaryDyeId: 'dye_harbor_cobalt_stripe',
    defaultPrimaryHex: 0xe3e1d8,
    defaultSecondaryHex: 0x2b5785,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'neck'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'human', 'sailor_jersey'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.132,
    boundsHalfD: 0.108,
    boundsHeight: 0.384,
    declaredPrimitives: 52,
    declaredVertices: 2224,
    sculptFn: sculptHarborStripedShirt,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'neck_base',
      clothZone: 'sailor_neckerchief_knot',
      stiffness: 0.34,
      damping: 0.26,
      windScale: 0.94,
      collisionRadius: 0.12,
      maxSwingDeg: 44,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '棉麻底衫',
      secondaryZoneLabel: '海蓝横纹',
    },
  },
  {
    id: 'c11_wda_hum_watch_wool_capelet',
    name: '城卫呢料短氅',
    nameEn: 'Town-Watch Broadcloth Short Capelet',
    lore: '晨星街区巡逻卫兵配发的藏青缩绒厚呢短披，左肩钉有铸铁巡夜徽扣，下摆刚过手肘以便拔棍执灯毫不碍事。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.060,
    polityId: 'kingdom_morningstar',
    raceTag: 'race_human',
    rarityTier: 1,
    guildRank: 'E',
    biomeTags: ['capital_terrace', 'temperate_highland'],
    defaultPrimaryDyeId: 'dye_watchman_navy_wool',
    defaultSecondaryDyeId: 'dye_ochre_patrol_piping',
    defaultPrimaryHex: 0x2a3b56,
    defaultSecondaryHex: 0xc29342,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'human', 'watch_capelet'],
    voxelSizeMeters: 0.025,
    boundsHalfW: 0.188,
    boundsHalfD: 0.113,
    boundsHeight: 0.475,
    declaredPrimitives: 42,
    declaredVertices: 1916,
    sculptFn: sculptWatchWoolCapelet,
    clothSpec: {
      partArchetype: 'traveler_cloak',
      anchorBone: 'clavicle_bridge',
      clothZone: 'watch_short_capelet',
      stiffness: 0.52,
      damping: 0.36,
      windScale: 0.78,
      collisionRadius: 0.16,
      maxSwingDeg: 40,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '藏青厚呢',
      secondaryZoneLabel: '巡夜滚边',
    },
  },
  {
    id: 'c11_wda_helf_scholar_lapel_robe',
    name: '学者翻领挎袍',
    nameEn: 'Half-Elf Scholar Lapel Satchel-Robe',
    lore: '半精灵书院讲师钟爱的深褐细呢翻领长袍，肋侧缝有斜挎皮质书卷挂袢与插笔暗槽，前后开衩便于登梯取卷。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'neutral_astral_monastic_order',
    raceTag: 'race_half_elf',
    rarityTier: 1,
    guildRank: 'E',
    biomeTags: ['starlit_plateau', 'capital_terrace'],
    defaultPrimaryDyeId: 'dye_library_walnut_twill',
    defaultSecondaryDyeId: 'dye_parchment_lapel_trim',
    defaultPrimaryHex: 0x523c30,
    defaultSecondaryHex: 0xcfc3a8,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'PELVIS'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'half_elf', 'scholar_robe'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.132,
    boundsHalfD: 0.108,
    boundsHeight: 0.432,
    declaredPrimitives: 52,
    declaredVertices: 2300,
    sculptFn: sculptScholarLapelRobe,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'pelvis_back',
      clothZone: 'scholar_slit_robe_tails',
      stiffness: 0.40,
      damping: 0.30,
      windScale: 0.86,
      collisionRadius: 0.15,
      maxSwingDeg: 44,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '细呢袍面',
      secondaryZoneLabel: '翻领挂袢',
    },
  },
  {
    id: 'c11_wda_hum_innkeeper_plaid_skirt',
    name: '旅店花格长裙',
    nameEn: 'Innkeeper Warm-Plaid Keyring Skirt',
    lore: '暖红与麦黄交织的厚棉布宽摆花格裙，腰侧挂着黄铜客房钥匙串，裙摆压有防酒渍滚边，穿梭酒桌间步履轻快。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'kingdom_morningstar',
    raceTag: 'race_human',
    rarityTier: 1,
    guildRank: 'F',
    biomeTags: ['temperate_farmland', 'capital_terrace'],
    defaultPrimaryDyeId: 'dye_tavern_berry_red',
    defaultSecondaryDyeId: 'dye_barley_gold_check',
    defaultPrimaryHex: 0x963232,
    defaultSecondaryHex: 0xd4a44c,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'human', 'innkeeper_skirt'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.156,
    boundsHalfD: 0.12,
    boundsHeight: 0.384,
    declaredPrimitives: 54,
    declaredVertices: 2212,
    sculptFn: sculptInnkeeperPlaidSkirt,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'innkeeper_plaid_flare',
      stiffness: 0.38,
      damping: 0.28,
      windScale: 0.88,
      collisionRadius: 0.15,
      maxSwingDeg: 44,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '暖红主格',
      secondaryZoneLabel: '麦黄副格',
    },
  },
  {
    id: 'c11_wda_hum_coachman_oilskin_cape',
    name: '车夫防雨油氅',
    nameEn: 'Stagecoach Double-Capelet Oilskin Mantle',
    lore: '驿路马车夫整日迎风披挂的双层桐油帆布大氅，肩头加盖防漏披覆片并扣黑铁风钩，大雨滂沱亦不透内衫。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.068,
    polityId: 'kingdom_greyharbor_south',
    raceTag: 'race_human',
    rarityTier: 1,
    guildRank: 'E',
    biomeTags: ['coastal_archipelago', 'river_valley'],
    defaultPrimaryDyeId: 'dye_coachman_olive_oilskin',
    defaultSecondaryDyeId: 'dye_tan_rain_capelet',
    defaultPrimaryHex: 0x4b543b,
    defaultSecondaryHex: 0x8f7449,
    bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'human', 'oilskin_cape'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.195,
    boundsHalfD: 0.117,
    boundsHeight: 0.546,
    declaredPrimitives: 46,
    declaredVertices: 1984,
    sculptFn: sculptCoachmanOilskinCape,
    clothSpec: {
      partArchetype: 'long_cape',
      anchorBone: 'clavicle_bridge',
      clothZone: 'coachman_oilskin_skirt',
      stiffness: 0.62,
      damping: 0.44,
      windScale: 0.60,
      collisionRadius: 0.19,
      maxSwingDeg: 34,
      materialFinish: 'waxed_oilskin_semigloss',
      primaryZoneLabel: '桐油大氅',
      secondaryZoneLabel: '防漏肩覆',
    },
  },
  {
    id: 'c11_wda_helf_herbalist_pouch_vest',
    name: '草药多袋背心',
    nameEn: 'Half-Elf Herbalist Six-Pouch Waistcoat',
    lore: '半精灵行脚草药师常穿的苔绿亚麻马甲，前胸对称排布六只牛角扣小布袋，后腰垂挂干燥香草束带散出清香。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'neutral_mistfen_apothecary_coven',
    raceTag: 'race_half_elf',
    rarityTier: 1,
    guildRank: 'E',
    biomeTags: ['mistfen_wetland', 'ancient_woodland'],
    defaultPrimaryDyeId: 'dye_moss_herb_linen',
    defaultSecondaryDyeId: 'dye_chamomile_tan_pouch',
    defaultPrimaryHex: 0x4f6b4a,
    defaultSecondaryHex: 0xc2ab7e,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'half_elf', 'herbalist_vest'],
    voxelSizeMeters: 0.023,
    boundsHalfW: 0.127,
    boundsHalfD: 0.103,
    boundsHeight: 0.414,
    declaredPrimitives: 48,
    declaredVertices: 2124,
    sculptFn: sculptHerbalistPouchVest,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'spine_upper',
      clothZone: 'herbalist_rear_herb_ties',
      stiffness: 0.34,
      damping: 0.26,
      windScale: 0.90,
      collisionRadius: 0.12,
      maxSwingDeg: 42,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '苔绿马甲',
      secondaryZoneLabel: '药草分袋',
    },
  },
  {
    id: 'c11_wda_hum_newsboy_soft_cap',
    name: '报童宽檐呢帽',
    nameEn: 'Eight-Panel Tweed Newsboy Flat-Cap',
    lore: '八片人字纹灰粗呢拼接的软顶鸭舌帽，前檐内衬硬革遮阳挡雨，帽后系有短布结，街巷奔走送信时贴合不掉。',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'kingdom_greyharbor_south',
    raceTag: 'race_human',
    rarityTier: 0,
    guildRank: 'F',
    biomeTags: ['capital_terrace', 'coastal_archipelago'],
    defaultPrimaryDyeId: 'dye_herringbone_ash_tweed',
    defaultSecondaryDyeId: 'dye_walnut_visor_leather',
    defaultPrimaryHex: 0x6e7378,
    defaultSecondaryHex: 0x4f3928,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'human', 'newsboy_cap'],
    voxelSizeMeters: 0.021,
    boundsHalfW: 0.095,
    boundsHalfD: 0.137,
    boundsHeight: 0.294,
    declaredPrimitives: 38,
    declaredVertices: 996,
    sculptFn: sculptNewsboySoftCap,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'head_occipital',
      clothZone: 'newsboy_cap_rear_knot',
      stiffness: 0.42,
      damping: 0.30,
      windScale: 0.76,
      collisionRadius: 0.08,
      maxSwingDeg: 32,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '粗呢帽顶',
      secondaryZoneLabel: '硬革前檐',
    },
  },
  {
    id: 'c11_wda_helf_caravan_clerk_waistcoat',
    name: '商队账房马甲',
    nameEn: 'Caravan Factor Brocade Waistcoat',
    lore: '商号半精灵掌计穿戴的暗纹绸缎修身马甲，单排五粒黄铜圆扣配算筹怀表插袋，袖笼宽敞方便拨算记账。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.028,
    polityId: 'kingdom_greyharbor_south',
    raceTag: 'race_half_elf',
    rarityTier: 2,
    guildRank: 'D',
    biomeTags: ['coastal_archipelago', 'capital_terrace'],
    defaultPrimaryDyeId: 'dye_merchant_burgundy_satin',
    defaultSecondaryDyeId: 'dye_cream_shirt_trim',
    defaultPrimaryHex: 0x6e2835,
    defaultSecondaryHex: 0xe3dac6,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'half_elf', 'clerk_waistcoat'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.132,
    boundsHalfD: 0.108,
    boundsHeight: 0.432,
    declaredPrimitives: 48,
    declaredVertices: 2084,
    sculptFn: sculptCaravanClerkWaistcoat,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'pelvis_back',
      clothZone: 'clerk_waistcoat_vents',
      stiffness: 0.46,
      damping: 0.34,
      windScale: 0.72,
      collisionRadius: 0.14,
      maxSwingDeg: 34,
      materialFinish: 'silk_brocade_satin',
      primaryZoneLabel: '绸缎马甲',
      secondaryZoneLabel: '浅衬衣边',
    },
  },
  {
    id: 'c11_wda_hum_winter_thick_scarf',
    name: '冬日羊毛围巾',
    nameEn: 'Chunky Hand-Knit Winter Wool Scarf',
    lore: '双股粗纺绵羊毛手工棒针织出的厚实长围巾，绕颈两周后胸前垂下深浅交错的流苏穗头，寒冬赶集暖透肩颈。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'marches_ironthorn',
    raceTag: 'race_human',
    rarityTier: 0,
    guildRank: 'F',
    biomeTags: ['subarctic_tundra', 'temperate_highland'],
    defaultPrimaryDyeId: 'dye_hearth_rust_wool',
    defaultSecondaryDyeId: 'dye_oatmeal_fleece_fringe',
    defaultPrimaryHex: 0x9c452f,
    defaultSecondaryHex: 0xdfd6c3,
    bodyMask: ['NECK', 'CHEST', 'BACK'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['neck', 'chest', 'spine'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'human', 'winter_scarf'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.099,
    boundsHalfD: 0.099,
    boundsHeight: 0.396,
    declaredPrimitives: 40,
    declaredVertices: 1152,
    sculptFn: sculptWinterThickScarf,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'neck_base',
      clothZone: 'winter_wool_scarf_tails',
      stiffness: 0.32,
      damping: 0.26,
      windScale: 0.96,
      collisionRadius: 0.11,
      maxSwingDeg: 46,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '棒针厚绒',
      secondaryZoneLabel: '双色穗头',
    },
  },

  // Group 2: 10 Elf & Halfling Woodland & Pastoral Attire
  {
    id: 'c11_wda_elf_birchleaf_tunic',
    name: '白桦叶纹猎衫',
    nameEn: 'Elven Birch-Leaf Buckskin Tunic',
    lore: '林地精灵以青灰细鹿皮混纺叶脉麻裁成的贴身猎衫，衣摆剪成自然白桦叶尖并绣淡绿暗线，穿林过枝悄无声息。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'concord_emerald_bough',
    raceTag: 'race_elf',
    rarityTier: 1,
    guildRank: 'E',
    biomeTags: ['ancient_woodland', 'glade_riverbank'],
    defaultPrimaryDyeId: 'dye_birch_sage_buckskin',
    defaultSecondaryDyeId: 'dye_fern_green_stitch',
    defaultPrimaryHex: 0x5c755e,
    defaultSecondaryHex: 0xa8c29e,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'elf', 'woodland_tunic'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.132,
    boundsHalfD: 0.108,
    boundsHeight: 0.432,
    declaredPrimitives: 48,
    declaredVertices: 2152,
    sculptFn: sculptBirchleafTunic,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'pelvis_back',
      clothZone: 'birchleaf_scallop_hem',
      stiffness: 0.36,
      damping: 0.28,
      windScale: 0.90,
      collisionRadius: 0.14,
      maxSwingDeg: 44,
      materialFinish: 'oiled_leather_matte',
      primaryZoneLabel: '鹿皮猎衫',
      secondaryZoneLabel: '叶纹锁边',
    },
  },
  {
    id: 'c11_wda_elf_herb_gauze_mantle',
    name: '林间采药纱帔',
    nameEn: 'Mugwort-Steeped Ramie Gauze Mantle',
    lore: '浸过驱蚊艾露的翠绿双层苎麻轻纱肩帔，领前以打磨木叶扣收拢，晨雾露重时既隔潮气又随林风轻柔舒卷。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.058,
    polityId: 'concord_emerald_bough',
    raceTag: 'race_elf',
    rarityTier: 1,
    guildRank: 'E',
    biomeTags: ['ancient_woodland', 'mistfen_wetland'],
    defaultPrimaryDyeId: 'dye_dew_emerald_ramie',
    defaultSecondaryDyeId: 'dye_mist_white_selvedge',
    defaultPrimaryHex: 0x468265,
    defaultSecondaryHex: 0xdce6db,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'elf', 'gauze_mantle'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.18,
    boundsHalfD: 0.108,
    boundsHeight: 0.456,
    declaredPrimitives: 44,
    declaredVertices: 1848,
    sculptFn: sculptHerbGauzeMantle,
    clothSpec: {
      partArchetype: 'traveler_cloak',
      anchorBone: 'clavicle_bridge',
      clothZone: 'herb_gauze_light_cape',
      stiffness: 0.24,
      damping: 0.18,
      windScale: 1.14,
      collisionRadius: 0.14,
      maxSwingDeg: 54,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '苎麻轻纱',
      secondaryZoneLabel: '雾白披领',
    },
  },
  {
    id: 'c11_wda_elf_silvermoon_slit_robe',
    name: '银月乐师长袍',
    nameEn: 'Silvermoon Harpist High-Slit Robe',
    lore: '精灵竖琴乐师夜宴所穿的月白垂感丝麻高开衩长袍，袖缘与衣摆锁有青纹银细线，席地抚琴时袍尾铺展素雅。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'concord_emerald_bough',
    raceTag: 'race_elf',
    rarityTier: 2,
    guildRank: 'D',
    biomeTags: ['ancient_woodland', 'starlit_plateau'],
    defaultPrimaryDyeId: 'dye_moonwhite_silk_linen',
    defaultSecondaryDyeId: 'dye_celadon_silver_edge',
    defaultPrimaryHex: 0xe3e4ec,
    defaultSecondaryHex: 0x7ba3a8,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'PELVIS'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'elf', 'musician_robe'],
    voxelSizeMeters: 0.025,
    boundsHalfW: 0.138,
    boundsHalfD: 0.113,
    boundsHeight: 0.525,
    declaredPrimitives: 52,
    declaredVertices: 2288,
    sculptFn: sculptSilvermoonSlitRobe,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'pelvis_back',
      clothZone: 'harpist_high_slit_skirts',
      stiffness: 0.28,
      damping: 0.22,
      windScale: 1.04,
      collisionRadius: 0.15,
      maxSwingDeg: 50,
      materialFinish: 'silk_brocade_satin',
      primaryZoneLabel: '月白袍身',
      secondaryZoneLabel: '银线袖摆',
    },
  },
  {
    id: 'c11_wda_hlf_gardener_straw_hat',
    name: '园丁编织草帽',
    nameEn: 'Halfling Braided-Straw Gardener Sunhat',
    lore: '半身人花匠用金黄麦秆细密盘编的宽檐遮阳帽，帽圈系一条碎花棉布长带垂于脑后，盛夏修枝劳作清凉通风。',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    polityId: 'kingdom_morningstar',
    raceTag: 'race_halfling',
    rarityTier: 0,
    guildRank: 'F',
    biomeTags: ['temperate_farmland', 'glade_riverbank'],
    defaultPrimaryDyeId: 'dye_sunlit_wheat_straw',
    defaultSecondaryDyeId: 'dye_meadow_coral_band',
    defaultPrimaryHex: 0xd9b86c,
    defaultSecondaryHex: 0xb84a42,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'halfling', 'straw_hat'],
    voxelSizeMeters: 0.021,
    boundsHalfW: 0.158,
    boundsHalfD: 0.158,
    boundsHeight: 0.252,
    declaredPrimitives: 42,
    declaredVertices: 1376,
    sculptFn: sculptGardenerStrawHat,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'head_occipital',
      clothZone: 'strawhat_floral_ribbon_tails',
      stiffness: 0.28,
      damping: 0.22,
      windScale: 1.04,
      collisionRadius: 0.09,
      maxSwingDeg: 46,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '麦秆宽檐',
      secondaryZoneLabel: '棉布帽带',
    },
  },
  {
    id: 'c11_wda_hlf_checkered_overalls',
    name: '半身人背带裤',
    nameEn: 'Halfling Checkered Cotton Dungarees',
    lore: '专为半身人步幅裁短裤腿的棕绿格纹粗棉背带裤，胸兜别着黄铜搭扣与园艺剪插套，膝部加厚不怕跪地侍弄花草。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'kingdom_morningstar',
    raceTag: 'race_halfling',
    rarityTier: 0,
    guildRank: 'F',
    biomeTags: ['temperate_farmland', 'river_valley'],
    defaultPrimaryDyeId: 'dye_clover_olive_cotton',
    defaultSecondaryDyeId: 'dye_chestnut_strap_patch',
    defaultPrimaryHex: 0x556e4b,
    defaultSecondaryHex: 0x7d5336,
    bodyMask: ['PELVIS', 'ABDOMEN', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'spine', 'thigh.L', 'thigh.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'halfling', 'overalls'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.121,
    boundsHalfD: 0.077,
    boundsHeight: 0.418,
    declaredPrimitives: 52,
    declaredVertices: 1932,
    sculptFn: sculptCheckeredOveralls,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'overalls_cuffed_legs',
      stiffness: 0.54,
      damping: 0.40,
      windScale: 0.52,
      collisionRadius: 0.14,
      maxSwingDeg: 26,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '粗棉裤身',
      secondaryZoneLabel: '背带护膝',
    },
  },
  {
    id: 'c11_wda_hlf_orchard_floral_apron',
    name: '果园采摘围裙',
    nameEn: 'Orchard Pouch-Hem Gathering Apron',
    lore: '印有小碎花纹的半身人圆摆棉布半腰围裙，下兜翻折缝成宽敞承果袋并以木扣兜底，摘果装篮双手灵活自如。',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'concord_emerald_bough',
    raceTag: 'race_halfling',
    rarityTier: 0,
    guildRank: 'F',
    biomeTags: ['temperate_farmland', 'ancient_woodland'],
    defaultPrimaryDyeId: 'dye_apricot_floral_cotton',
    defaultSecondaryDyeId: 'dye_cream_pocket_fold',
    defaultPrimaryHex: 0xc97b4b,
    defaultSecondaryHex: 0xe6decb,
    bodyMask: ['PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R', 'FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'halfling', 'orchard_apron'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.143,
    boundsHalfD: 0.099,
    boundsHeight: 0.33,
    declaredPrimitives: 42,
    declaredVertices: 1364,
    sculptFn: sculptOrchardFloralApron,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'orchard_pouch_apron_hem',
      stiffness: 0.42,
      damping: 0.32,
      windScale: 0.80,
      collisionRadius: 0.13,
      maxSwingDeg: 38,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '碎花裙面',
      secondaryZoneLabel: '承果折兜',
    },
  },
  {
    id: 'c11_wda_hlf_angler_reed_capelet',
    name: '河畔垂钓蓑衣',
    nameEn: 'Riverbank Woven-Reed Angler Raincape',
    lore: '采择河湾柔韧水葱与棕榈叶层叠编结的防雨蓑肩衣，领口衬有软麻布护颈，细雨垂钓半日雨水皆顺草叶滑落。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.062,
    polityId: 'kingdom_greyharbor_south',
    raceTag: 'race_halfling',
    rarityTier: 1,
    guildRank: 'F',
    biomeTags: ['glade_riverbank', 'tidal_estuary'],
    defaultPrimaryDyeId: 'dye_dried_sedge_straw',
    defaultSecondaryDyeId: 'dye_river_moss_collar',
    defaultPrimaryHex: 0x9e8856,
    defaultSecondaryHex: 0x5c704c,
    bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'halfling', 'angler_raincape'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.204,
    boundsHalfD: 0.108,
    boundsHeight: 0.456,
    declaredPrimitives: 44,
    declaredVertices: 1924,
    sculptFn: sculptAnglerReedCapelet,
    clothSpec: {
      partArchetype: 'traveler_cloak',
      anchorBone: 'clavicle_bridge',
      clothZone: 'reed_thatch_rain_fringe',
      stiffness: 0.56,
      damping: 0.40,
      windScale: 0.66,
      collisionRadius: 0.16,
      maxSwingDeg: 34,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '编结蓑叶',
      secondaryZoneLabel: '麻布护领',
    },
  },
  {
    id: 'c11_wda_elf_teahouse_pleat_skirt',
    name: '茶室侍者褶裙',
    nameEn: 'Woodland Teahouse Attendant Pleat Skirt',
    lore: '林间茶轩侍茶人穿戴的浅青细麻定型百褶裙，腰前系有防烫深色小茶巾，托盘奉茶时裙褶齐整端庄且不绊脚。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    polityId: 'concord_emerald_bough',
    raceTag: 'race_elf',
    rarityTier: 1,
    guildRank: 'F',
    biomeTags: ['ancient_woodland', 'capital_terrace'],
    defaultPrimaryDyeId: 'dye_celadon_tea_linen',
    defaultSecondaryDyeId: 'dye_roasted_tea_apron',
    defaultPrimaryHex: 0x739c8c,
    defaultSecondaryHex: 0x3f4d45,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'elf', 'teahouse_skirt'],
    voxelSizeMeters: 0.023,
    boundsHalfW: 0.149,
    boundsHalfD: 0.103,
    boundsHeight: 0.368,
    declaredPrimitives: 48,
    declaredVertices: 2104,
    sculptFn: sculptTeahousePleatSkirt,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'teahouse_linen_pleats',
      stiffness: 0.38,
      damping: 0.28,
      windScale: 0.86,
      collisionRadius: 0.14,
      maxSwingDeg: 42,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '浅青褶裙',
      secondaryZoneLabel: '防烫茶巾',
    },
  },
  {
    id: 'c11_wda_hlf_harvest_wheat_blouse',
    name: '秋收麦穗绣衫',
    nameEn: 'Harvest-Sheaf Embroidered Lantern Blouse',
    lore: '半身人秋收节日常穿的暖白灯笼袖棉麻衫，胸襟与袖口以橙黄彩线满绣饱满麦穗，下摆抽绳收褶喜庆耐看。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'kingdom_morningstar',
    raceTag: 'race_halfling',
    rarityTier: 1,
    guildRank: 'E',
    biomeTags: ['temperate_farmland', 'capital_terrace'],
    defaultPrimaryDyeId: 'dye_warm_cream_cotton',
    defaultSecondaryDyeId: 'dye_harvest_amber_stitch',
    defaultPrimaryHex: 0xe8e0cf,
    defaultSecondaryHex: 0xc97f2e,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'halfling', 'harvest_blouse'],
    voxelSizeMeters: 0.023,
    boundsHalfW: 0.127,
    boundsHalfD: 0.103,
    boundsHeight: 0.368,
    declaredPrimitives: 50,
    declaredVertices: 2116,
    sculptFn: sculptHarvestWheatBlouse,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'harvest_blouse_peplum',
      stiffness: 0.36,
      damping: 0.26,
      windScale: 0.88,
      collisionRadius: 0.14,
      maxSwingDeg: 42,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '棉麻灯袖',
      secondaryZoneLabel: '麦穗彩绣',
    },
  },
  {
    id: 'c11_wda_hlf_hearth_knit_shawl',
    name: '暖炉绒线披肩',
    nameEn: 'Fireside Cable-Knit Wool Shawl',
    lore: '炉边摇椅夜读时披在肩头的绞花羊毛绒线小披肩，领口扣一枚胡桃木圆扣，底边钩出波浪花边，轻暖柔软。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'kingdom_morningstar',
    raceTag: 'race_halfling',
    rarityTier: 0,
    guildRank: 'F',
    biomeTags: ['temperate_farmland', 'temperate_highland'],
    defaultPrimaryDyeId: 'dye_cinnamon_hearth_yarn',
    defaultSecondaryDyeId: 'dye_buttercream_crochet_edge',
    defaultPrimaryHex: 0x9e563c,
    defaultSecondaryHex: 0xe6dbc4,
    bodyMask: ['CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'halfling', 'knit_shawl'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.165,
    boundsHalfD: 0.099,
    boundsHeight: 0.352,
    declaredPrimitives: 42,
    declaredVertices: 1880,
    sculptFn: sculptHearthKnitShawl,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'clavicle_bridge',
      clothZone: 'hearth_shawl_crochet_hem',
      stiffness: 0.32,
      damping: 0.25,
      windScale: 0.92,
      collisionRadius: 0.14,
      maxSwingDeg: 44,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '绞花绒线',
      secondaryZoneLabel: '钩针花边',
    },
  },
];
