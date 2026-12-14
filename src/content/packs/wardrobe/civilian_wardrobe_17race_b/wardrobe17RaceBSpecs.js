/**
 * @file src/content/packs/wardrobe/civilian_wardrobe_17race_b/wardrobe17RaceBSpecs.js
 * V2 Thin-Layer Micro-Voxel Ethnic & Civilian Garment Sculptors and Route C v2 Specifications
 * across 10 Distinctive Playable Races for `pack_c11_17race_civilian_wardrobe_b`:
 *
 *   - Group 1 (8 items): Drow (`drow`) & Duergar (`duergar`) Underdark Deep-Cavern Attire
 *   - Group 2 (8 items): Dragonborn (`dragonborn`) & Tiefling (`tiefling`) Regalia & Horn/Tail Garments
 *   - Group 3 (8 items): Catfolk (`catfolk`) & Lizardfolk (`lizardfolk`) Agile Gear & Marsh Garb
 *   - Group 4 (12 items): Clifferry Folk (`clifferry_folk`), Lampborn (`lampborn`),
 *                         Ridgeborn (`ridgeborn`) & Woodland Giant (`woodland_giant`) Regalia
 *
 * Uses 1-voxel-thin `sculptThinMembrane(..., { thickness: 1 })` pleated cloaks, skirts,
 * and sashes, `wallThick = 1` tailored bodices with lapels, button plackets, belt buckles,
 * hip pouches, and explicit racial ear/horn/tail/dorsal cutouts (`<= 84` greedy boxes, `650..2,300v`).
 */

import {
  CH_EMPTY,
  CH_FIXED,
  CH_PRIMARY,
  CH_SECONDARY,
  HW_TRIM_PALETTE,
  SHADE_BASE,
  SHADE_BRIGHT,
  SHADE_DARK,
  SHADE_DEEP,
  SHADE_HIGHLIGHT,
  Wardrobe17RaceVoxelGrid,
} from './wardrobe17RaceBMesher.js';

// ============================================================================
// Reusable V2 Thin-Layer Racial Garment Base Sculptors (6-BFS Grounded, <= 84 Boxes)
// ============================================================================

/**
 * Sculpts a 1-voxel-thin (`sculptThinMembrane(..., { thickness: 1 })`) draped cloak/mantle
 * grounded at `vy = 0` with `wallThick = 1` shoulder collar yoke and optional racial ear/tail/dorsal cutouts.
 */
function buildRacialCapeShell(g, opts = {}) {
  const {
    cx = 10,
    cz = 9,
    topHalfW = 4,
    bottomHalfW = 7,
    yTop = 18,
    collarRx = 4,
    collarRz = 3,
    rearTailArchW = 0,
    rearTailArchH = 0,
    dorsalSlotY0 = -1,
    dorsalSlotY1 = -1,
    earShoulderNotch = false,
  } = opts;

  const topZ = cz - collarRz;
  g.sculptDrapePanel({
    cx,
    y0: 0,
    y1: yTop - 2,
    topHalfW,
    bottomHalfW,
    topZ,
    flareBackSteps: 1,
  });

  // 1-voxel-thin shoulder wrap collar yoke (`wallThick = 1`)
  g.octagonalBand(cx, cz, yTop - 2, yTop, collarRx, collarRz, 1, CH_SECONDARY, SHADE_BASE);
  g.setPrimary(cx, yTop, cz + collarRz, SHADE_HIGHLIGHT);

  if (earShoulderNotch) {
    g.box(cx - collarRx, yTop, cz - 1, cx - collarRx, yTop, cz + 1, CH_EMPTY);
    g.box(cx + collarRx, yTop, cz - 1, cx + collarRx, yTop, cz + 1, CH_EMPTY);
  }

  if (rearTailArchW > 0 && rearTailArchH > 0) {
    g.box(cx - rearTailArchW, 0, 0, cx + rearTailArchW, rearTailArchH, topZ + 1, CH_EMPTY);
  }

  if (dorsalSlotY0 >= 0 && dorsalSlotY1 >= dorsalSlotY0) {
    g.box(cx, dorsalSlotY0, 0, cx, dorsalSlotY1, topZ + 1, CH_EMPTY);
  }
}

/**
 * Sculpts a 1-voxel-thin (`wallThick = 1`) tailored upper tunic/coat/jerkin with
 * `sculptThinMembrane` lower flared coattails, waist belt + buckle + hip pouch,
 * folded lapels, button placket, and optional racial tail/dorsal cutouts.
 */
function buildRacialTorsoShell(g, opts = {}) {
  const {
    cx = 10,
    cz = 9,
    rx = 4,
    rz = 3,
    hemY1 = 5,
    yTop = 16,
    openVCollarDepth = 2,
    rearTailCropH = 0,
    dorsalSpineSlot = false,
    shortSleeves = false,
  } = opts;

  g.sculptThinPleatedSkirt({
    cx,
    cz,
    y0: 0,
    yTop: hemY1 + 1,
    waistRx: rx,
    waistRz: rz,
    flare: 1,
  });

  const beltY = hemY1 + 1;
  g.octagonalBand(cx, cz, beltY, beltY + 1, rx, rz, 1, CH_SECONDARY, SHADE_DEEP);
  // Hip utility pouch at left hip
  g.box(cx - rx, beltY - 1, cz - 1, cx - rx, beltY + 1, cz + 1, CH_SECONDARY, SHADE_DARK);

  // 1-voxel-thin tailored upper bodice (`wallThick = 1`)
  const midY = beltY + Math.max(2, Math.floor((yTop - beltY) * 0.5));
  g.octagonalBand(cx, cz, beltY + 2, midY, rx, rz, 1, CH_PRIMARY, SHADE_DARK);
  g.octagonalBand(cx, cz, midY + 1, yTop, rx, rz, 1, CH_PRIMARY, SHADE_BASE);

  if (!shortSleeves) {
    g.box(cx - rx - 1, yTop - 4, cz - 1, cx - rx - 1, yTop - 1, cz + 1, CH_PRIMARY, SHADE_BRIGHT);
    g.box(cx + rx + 1, yTop - 4, cz - 1, cx + rx + 1, yTop - 1, cz + 1, CH_PRIMARY, SHADE_BRIGHT);
    g.box(cx - rx - 1, yTop - 4, cz - 1, cx - rx - 1, yTop - 4, cz + 1, CH_SECONDARY, SHADE_HIGHLIGHT);
    g.box(cx + rx + 1, yTop - 4, cz - 1, cx + rx + 1, yTop - 4, cz + 1, CH_SECONDARY, SHADE_HIGHLIGHT);
  }

  // Open V-collar notch + folded lapels & front button placket
  if (openVCollarDepth > 0) {
    g.box(cx - 1, yTop - openVCollarDepth + 1, cz + rz - 1, cx + 1, yTop, cz + rz, CH_EMPTY);
    g.box(cx - 2, yTop - 3, cz + rz, cx - 2, yTop, cz + rz, CH_SECONDARY, SHADE_HIGHLIGHT);
    g.box(cx + 2, yTop - 3, cz + rz, cx + 2, yTop, cz + rz, CH_SECONDARY, SHADE_HIGHLIGHT);
  }
  g.box(cx, beltY + 2, cz + rz, cx, Math.max(beltY + 2, yTop - openVCollarDepth), cz + rz, CH_SECONDARY, SHADE_BRIGHT);

  if (rearTailCropH > 0) {
    g.box(cx - 1, 0, 0, cx + 1, rearTailCropH, cz - rz + 1, CH_EMPTY);
  }

  if (dorsalSpineSlot) {
    g.box(cx, beltY + 2, 0, cx, yTop - 1, cz - rz + 1, CH_EMPTY);
  }
}

/**
 * Sculpts a 1-voxel-thin (`sculptThinMembrane(..., { thickness: 1 })`) pleated skirt/kilt
 * with `wallThick = 1` waist belt and optional racial side-slits or arched rear tail port.
 */
function buildRacialSkirtShell(g, opts = {}) {
  const {
    cx = 10,
    cz = 9,
    waistRx = 4,
    waistRz = 3,
    yTop = 14,
    sideSlitH = 0,
    rearTailPortH = 0,
  } = opts;

  g.sculptThinPleatedSkirt({
    cx,
    cz,
    y0: 0,
    yTop,
    waistRx,
    waistRz,
    flare: 2,
  });

  if (sideSlitH > 0) {
    g.box(0, 0, cz - 1, cx - waistRx, sideSlitH, cz + 1, CH_EMPTY);
    g.box(cx + waistRx, 0, cz - 1, g.sx - 1, sideSlitH, cz + 1, CH_EMPTY);
  }

  if (rearTailPortH > 0) {
    g.box(cx - 1, 6, 0, cx + 1, Math.min(yTop - 1, 6 + rearTailPortH), cz - waistRz + 1, CH_EMPTY);
  }
}

/**
 * Sculpts a grounded V2 headwear base (`sculptThinMembrane` 1-voxel-thin nape ribbons `vy = 0..7`
 * overlapping `wallThick = 1` hollow hat band & crown `vy = 6..crownTopY`).
 */
function buildRacialHeadwearBase(g, crownTopY = 12) {
  g.sculptThinMembrane(
    { x: 7, y: 7, z: 5 },
    { x: 11, y: 7, z: 5 },
    { x: 7, y: 0, z: 4 },
    { channel: CH_SECONDARY, shade: SHADE_BRIGHT, thickness: 1, steps: 14 }
  );
  g.sculptThinMembrane(
    { x: 11, y: 7, z: 5 },
    { x: 9, y: 0, z: 4 },
    { x: 11, y: 0, z: 4 },
    { channel: CH_SECONDARY, shade: SHADE_DARK, thickness: 1, steps: 14 }
  );
  g.octagonalBand(9, 9, 6, 7, 4, 4, 1, CH_SECONDARY, SHADE_BASE);
  g.octagonalBand(9, 9, 8, crownTopY, 4, 4, 1, CH_PRIMARY, SHADE_BASE);
}

/**
 * Sculpts a grounded V2 waist sash/girdle (`sculptThinMembrane` 1-voxel-thin pleated front
 * streamers `vy = 0..9` overlapping `wallThick = 1` waist girdle `vy = 8..12`).
 */
function buildRacialWaistSashBase(g, rearTailBypass = false) {
  // 1-voxel-thin pleated front hanging sash streamers in z = 12 plane + central pleat fold at z = 13
  g.sculptThinMembrane(
    { x: 6, y: 9, z: 12 },
    { x: 9, y: 9, z: 12 },
    { x: 5, y: 0, z: 12 },
    { channel: CH_SECONDARY, shade: SHADE_HIGHLIGHT, thickness: 1, steps: 16 }
  );
  g.sculptThinMembrane(
    { x: 9, y: 9, z: 12 },
    { x: 5, y: 0, z: 12 },
    { x: 8, y: 0, z: 12 },
    { channel: CH_SECONDARY, shade: SHADE_BRIGHT, thickness: 1, steps: 16 }
  );
  g.sculptThinMembrane(
    { x: 9, y: 9, z: 12 },
    { x: 12, y: 9, z: 12 },
    { x: 10, y: 0, z: 12 },
    { channel: CH_PRIMARY, shade: SHADE_DARK, thickness: 1, steps: 16 }
  );
  g.sculptThinMembrane(
    { x: 12, y: 9, z: 12 },
    { x: 10, y: 0, z: 12 },
    { x: 13, y: 0, z: 12 },
    { channel: CH_PRIMARY, shade: SHADE_DEEP, thickness: 1, steps: 16 }
  );
  g.box(9, 1, 13, 9, 8, 13, CH_SECONDARY, SHADE_BASE);
  g.octagonalBand(9, 9, 8, 10, 4, 3, 1, CH_PRIMARY, SHADE_BASE);
  g.octagonalBand(9, 9, 11, 12, 4, 3, 1, CH_SECONDARY, SHADE_DEEP);
  if (rearTailBypass) {
    g.box(8, 8, 5, 10, 10, 6, CH_EMPTY);
  }
}

// ============================================================================
// Group 1 Sculptors (8 items): Drow & Duergar Underdark Deep-Cavern Attire
// ============================================================================

function sculptDrowSpidersilkMantle() {
  const g = new Wardrobe17RaceVoxelGrid(22, 24, 16, 0.026);
  buildRacialCapeShell(g, { cx: 11, yTop: 19, earShoulderNotch: true });
  // Asymmetric diagonal spidersilk shoulder drape & veinsilver web clasps on front collar (z = 12)
  g.box(8, 17, 12, 13, 19, 12, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.stampPaletteWeaveStrip(11, 17, 12, HW_TRIM_PALETTE.veinsilver, HW_TRIM_PALETTE.gloamAmethyst, HW_TRIM_PALETTE.obsidianBlack);
  return g;
}

function sculptDrowNightcapTunic() {
  const g = new Wardrobe17RaceVoxelGrid(20, 22, 18, 0.025);
  buildRacialTorsoShell(g, { yTop: 15, openVCollarDepth: 2 });
  // High standing night-mushroom flare collar (`vy = 16..18`) sparing front throat
  g.octagonalBand(10, 9, 16, 18, 4, 3, 1, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.box(8, 16, 11, 12, 18, 12, CH_EMPTY);
  g.stampPaletteWeaveStrip(10, 9, 12, HW_TRIM_PALETTE.veinsilver, HW_TRIM_PALETTE.gloamAmethyst, HW_TRIM_PALETTE.veinsilverDark);
  return g;
}

function sculptDrowGloamcrystalShadehat() {
  const g = new Wardrobe17RaceVoxelGrid(20, 16, 20, 0.022);
  buildRacialHeadwearBase(g, 11);
  // 1-voxel-thin wide sun-shielding brim (`vy = 6`) with left & right pointed-ear diagonal slots
  g.octagonalBand(9, 9, 6, 6, 7, 7, 4, CH_PRIMARY, SHADE_DEEP);
  g.box(2, 6, 8, 5, 7, 10, CH_EMPTY);
  g.box(13, 6, 8, 16, 7, 10, CH_EMPTY);
  // Thin top crown cap + gloam-crystal front clasps
  g.octagonalBand(9, 9, 12, 12, 4, 4, 4, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.stampPaletteWeaveStrip(9, 8, 13, HW_TRIM_PALETTE.gloamAmethyst, HW_TRIM_PALETTE.veinsilver, HW_TRIM_PALETTE.obsidianBlack);
  return g;
}

function sculptDrowCavernSplitSkirt() {
  const g = new Wardrobe17RaceVoxelGrid(20, 20, 18, 0.024);
  buildRacialSkirtShell(g, { yTop: 14, sideSlitH: 7 });
  // Inner mushroom-hide knee-guard straps adjacent to front/back slit edges
  g.box(6, 7, 8, 6, 9, 10, CH_FIXED, HW_TRIM_PALETTE.obsidianBlack);
  g.box(14, 7, 8, 14, 9, 10, CH_FIXED, HW_TRIM_PALETTE.obsidianBlack);
  g.stampPaletteWeaveStrip(10, 12, 12, HW_TRIM_PALETTE.veinsilver, HW_TRIM_PALETTE.gloamAmethyst, HW_TRIM_PALETTE.darkIron);
  return g;
}

function sculptDuergarRivetedFireapron() {
  const g = new Wardrobe17RaceVoxelGrid(20, 20, 18, 0.024);
  buildRacialSkirtShell(g, { yTop: 14 });
  // 1-voxel-thin overlapped front leather blast-apron via sculptThinMembrane + dark-iron rivets
  g.sculptThinMembrane(
    { x: 7, y: 14, z: 13 },
    { x: 13, y: 14, z: 13 },
    { x: 7, y: 1, z: 13 },
    { channel: CH_SECONDARY, shade: SHADE_DARK, thickness: 1, steps: 16 }
  );
  g.sculptThinMembrane(
    { x: 13, y: 14, z: 13 },
    { x: 7, y: 1, z: 13 },
    { x: 13, y: 1, z: 13 },
    { channel: CH_SECONDARY, shade: SHADE_BASE, thickness: 1, steps: 16 }
  );
  g.stampPaletteWeaveStrip(10, 12, 13, HW_TRIM_PALETTE.darkIron, HW_TRIM_PALETTE.warmBronze, HW_TRIM_PALETTE.obsidianBlack);
  return g;
}

function sculptDuergarObsidianWorkcoat() {
  const g = new Wardrobe17RaceVoxelGrid(20, 22, 18, 0.025);
  buildRacialTorsoShell(g, { yTop: 15, openVCollarDepth: 1 });
  // 1-voxel shoulder rock-guard pads + square obsidian clasps
  g.box(5, 14, 8, 6, 15, 10, CH_SECONDARY, SHADE_DARK);
  g.box(14, 14, 8, 15, 15, 10, CH_SECONDARY, SHADE_DARK);
  g.stampPaletteWeaveStrip(10, 9, 12, HW_TRIM_PALETTE.obsidianBlack, HW_TRIM_PALETTE.darkIron, HW_TRIM_PALETTE.warmBronze);
  return g;
}

function sculptDuergarDeepmineDustwrap() {
  const g = new Wardrobe17RaceVoxelGrid(18, 16, 18, 0.022);
  // 1-voxel-thin beard-pocket lower drape (`vy = 0..6`) via sculptThinMembrane + thin-shell filter mask (`vy = 6..12`)
  g.sculptThinMembrane(
    { x: 6, y: 7, z: 12 },
    { x: 12, y: 7, z: 12 },
    { x: 6, y: 0, z: 12 },
    { channel: CH_SECONDARY, shade: SHADE_DEEP, thickness: 1, steps: 14 }
  );
  g.sculptThinMembrane(
    { x: 12, y: 7, z: 12 },
    { x: 6, y: 0, z: 12 },
    { x: 12, y: 0, z: 12 },
    { channel: CH_SECONDARY, shade: SHADE_BRIGHT, thickness: 1, steps: 14 }
  );
  g.octagonalBand(9, 9, 6, 8, 4, 3, 1, CH_PRIMARY, SHADE_DARK);
  g.octagonalBand(9, 9, 9, 10, 4, 3, 1, CH_PRIMARY, SHADE_BASE);
  g.octagonalBand(9, 9, 11, 12, 4, 3, 1, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.setSecondary(9, 2, 13, SHADE_BASE);
  // Forged iron nose-bridge clamp & side filter vents on z = 12
  g.stampPaletteWeaveStrip(9, 8, 12, HW_TRIM_PALETTE.darkIron, HW_TRIM_PALETTE.warmBronze, HW_TRIM_PALETTE.obsidianBlack);
  return g;
}

function sculptDuergarForgeIronboots() {
  const g = new Wardrobe17RaceVoxelGrid(20, 16, 16, 0.023);
  // Twin 1-voxel-thin hollow smelter boots (`x = 5` & `x = 14`) grounded at `vy = 0..12`
  for (const bx of [5, 14]) {
    g.box(bx - 2, 0, 5, bx + 2, 1, 12, CH_SECONDARY, SHADE_DEEP);
    g.box(bx - 2, 2, 10, bx + 2, 3, 12, CH_FIXED, HW_TRIM_PALETTE.darkIron);
    g.octagonalBand(bx, 7, 2, 9, 2, 2, 1, CH_PRIMARY, SHADE_BASE);
    g.octagonalBand(bx, 7, 10, 12, 2, 2, 1, CH_SECONDARY, SHADE_BRIGHT);
  }
  g.stampPaletteWeaveStrip(5, 5, 9, HW_TRIM_PALETTE.darkIron, HW_TRIM_PALETTE.warmBronze, HW_TRIM_PALETTE.obsidianBlack);
  return g;
}

// ============================================================================
// Group 2 Sculptors (8 items): Dragonborn & Tiefling Regalia & Horn/Tail Garments
// ============================================================================

function sculptDragonbornScaleweaveRobe() {
  const g = new Wardrobe17RaceVoxelGrid(20, 22, 18, 0.026);
  buildRacialTorsoShell(g, { yTop: 16, openVCollarDepth: 3, dorsalSpineSlot: true, rearTailCropH: 3 });
  g.stampPaletteWeaveStrip(10, 9, 12, HW_TRIM_PALETTE.agedBrass, HW_TRIM_PALETTE.starGold, HW_TRIM_PALETTE.crimsonGem);
  return g;
}

function sculptDragonbornTailslitKilt() {
  const g = new Wardrobe17RaceVoxelGrid(20, 20, 18, 0.025);
  buildRacialSkirtShell(g, { yTop: 14, rearTailPortH: 6 });
  // Brass-reinforced arch collar framing the rear tail port (`z = 6`)
  g.box(8, 12, 6, 12, 13, 6, CH_FIXED, HW_TRIM_PALETTE.agedBrass);
  g.stampPaletteWeaveStrip(10, 11, 12, HW_TRIM_PALETTE.agedBrass, HW_TRIM_PALETTE.starGold, HW_TRIM_PALETTE.warmBronze);
  return g;
}

function sculptDragonbornBrasscrestMantle() {
  const g = new Wardrobe17RaceVoxelGrid(22, 24, 16, 0.027);
  buildRacialCapeShell(g, { cx: 11, yTop: 19, dorsalSlotY0: 6, dorsalSlotY1: 15, rearTailArchW: 1, rearTailArchH: 5 });
  // Embossed brass dragon-horn shoulder pauldrons on collar sides
  g.box(6, 17, 8, 7, 19, 10, CH_FIXED, HW_TRIM_PALETTE.agedBrass);
  g.box(15, 17, 8, 16, 19, 10, CH_FIXED, HW_TRIM_PALETTE.agedBrass);
  g.stampPaletteWeaveStrip(11, 17, 12, HW_TRIM_PALETTE.agedBrass, HW_TRIM_PALETTE.starGold, HW_TRIM_PALETTE.crimsonGem);
  return g;
}

function sculptDragonbornFlamegoldSash() {
  const g = new Wardrobe17RaceVoxelGrid(20, 16, 18, 0.024);
  buildRacialWaistSashBase(g, true);
  // Wide front obi plaque with flame-stepped gold border on z = 12
  g.box(7, 8, 12, 11, 12, 12, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.stampPaletteWeaveStrip(9, 9, 12, HW_TRIM_PALETTE.starGold, HW_TRIM_PALETTE.agedBrass, HW_TRIM_PALETTE.crimsonGem);
  return g;
}

function sculptTieflingHornwrapHeadscarf() {
  const g = new Wardrobe17RaceVoxelGrid(20, 16, 18, 0.022);
  buildRacialHeadwearBase(g, 12);
  // Draped silk turban folds across crown + twin open temple notches for curved tiefling horns
  g.octagonalBand(9, 9, 12, 12, 4, 4, 4, CH_SECONDARY, SHADE_BRIGHT);
  g.box(5, 9, 11, 6, 12, 13, CH_EMPTY);
  g.box(12, 9, 11, 13, 12, 13, CH_EMPTY);
  g.stampPaletteWeaveStrip(9, 7, 13, HW_TRIM_PALETTE.starGold, HW_TRIM_PALETTE.crimsonGem, HW_TRIM_PALETTE.warmBronze);
  return g;
}

function sculptTieflingCrimsonFestshawl() {
  const g = new Wardrobe17RaceVoxelGrid(22, 24, 16, 0.026);
  // Swallowtail twin-forked 1-voxel-thin festival shawl leaving rear tail swing arch (`vy = 0..7`)
  buildRacialCapeShell(g, { cx: 11, yTop: 19, rearTailArchW: 1, rearTailArchH: 7 });
  g.stampPaletteWeaveStrip(11, 17, 12, HW_TRIM_PALETTE.starGold, HW_TRIM_PALETTE.crimsonGem, HW_TRIM_PALETTE.agedBrass);
  return g;
}

function sculptTieflingStarbiasWaycoat() {
  const g = new Wardrobe17RaceVoxelGrid(20, 22, 18, 0.025);
  buildRacialTorsoShell(g, { yTop: 15, openVCollarDepth: 2, rearTailCropH: 4 });
  // Asymmetric bias-cut front lapel diagonal band + bronze star buttons
  for (let step = 0; step < 5; step += 1) {
    g.setSecondary(8 + step, 13 - step, 12, SHADE_BRIGHT);
  }
  g.stampPaletteWeaveStrip(10, 9, 12, HW_TRIM_PALETTE.warmBronze, HW_TRIM_PALETTE.starGold, HW_TRIM_PALETTE.crimsonGem);
  return g;
}

function sculptTieflingBellchimePleatskirt() {
  const g = new Wardrobe17RaceVoxelGrid(20, 20, 18, 0.024);
  buildRacialSkirtShell(g, { yTop: 14, rearTailPortH: 5 });
  // Flat bronze bells along lower front hem (`vy = 1, z = 13`)
  g.setFixed(8, 1, 12, HW_TRIM_PALETTE.warmBronze);
  g.setFixed(12, 1, 12, HW_TRIM_PALETTE.warmBronze);
  g.stampPaletteWeaveStrip(10, 12, 12, HW_TRIM_PALETTE.warmBronze, HW_TRIM_PALETTE.starGold, HW_TRIM_PALETTE.crimsonGem);
  return g;
}

// ============================================================================
// Group 3 Sculptors (8 items): Catfolk & Lizardfolk Agile Gear & Marsh Garb
// ============================================================================

function sculptCatfolkEarslotHoodcape() {
  const g = new Wardrobe17RaceVoxelGrid(20, 18, 20, 0.023);
  // 1-voxel-thin shoulder-draped scout capelet (`vy = 0..5`) + thin-shell peaked hood (`vy = 6..14`)
  g.sculptThinPleatedSkirt({ cx: 10, cz: 10, y0: 0, yTop: 5, waistRx: 4, waistRz: 4, flare: 1 });
  g.octagonalBand(10, 10, 6, 12, 4, 4, 1, CH_PRIMARY, SHADE_BASE);
  g.octagonalBand(10, 10, 13, 14, 4, 4, 4, CH_PRIMARY, SHADE_HIGHLIGHT);
  // Open front face window (`z = 13..14, vy = 6..11`)
  g.box(8, 6, 13, 12, 11, 14, CH_EMPTY);
  // Twin square cat-ear rotation apertures carved cleanly through hood roof (`vy = 12..14`)
  g.box(7, 12, 9, 8, 14, 11, CH_EMPTY);
  g.box(12, 12, 9, 13, 14, 11, CH_EMPTY);
  g.stampPaletteWeaveStrip(10, 3, 14, HW_TRIM_PALETTE.agedBrass, HW_TRIM_PALETTE.amberGlow, HW_TRIM_PALETTE.warmBronze);
  return g;
}

function sculptCatfolkSandgauzeBloomers() {
  const g = new Wardrobe17RaceVoxelGrid(20, 20, 18, 0.024);
  // Twin `wallThick = 1` cuffed ankle wraps (`vy = 0..2`) + billowing lantern trouser legs (`vy = 3..10`) + waist
  for (const lx of [7, 13]) {
    g.octagonalBand(lx, 9, 0, 2, 2, 2, 1, CH_SECONDARY, SHADE_HIGHLIGHT);
    g.octagonalBand(lx, 9, 3, 10, 2, 2, 1, CH_PRIMARY, SHADE_BRIGHT);
  }
  g.octagonalBand(10, 9, 10, 14, 5, 3, 1, CH_SECONDARY, SHADE_BASE);
  // Rear cat-tail port notch at center-back waistband (`z = 6, vy = 11..13`)
  g.box(9, 11, 5, 11, 13, 6, CH_EMPTY);
  g.stampPaletteWeaveStrip(10, 11, 12, HW_TRIM_PALETTE.agedBrass, HW_TRIM_PALETTE.starGold, HW_TRIM_PALETTE.carvedBone);
  return g;
}

function sculptCatfolkBellcordAgilitysash() {
  const g = new Wardrobe17RaceVoxelGrid(20, 16, 18, 0.022);
  buildRacialWaistSashBase(g, true);
  // Soft coin pouch on left hip (`x = 5`) + mute-clasped square brass bell on right hip (`x = 13`)
  g.box(5, 8, 8, 5, 11, 10, CH_SECONDARY, SHADE_DARK);
  g.box(13, 8, 8, 13, 10, 10, CH_FIXED, HW_TRIM_PALETTE.agedBrass);
  g.stampPaletteWeaveStrip(9, 9, 12, HW_TRIM_PALETTE.agedBrass, HW_TRIM_PALETTE.starGold, HW_TRIM_PALETTE.warmBronze);
  return g;
}

function sculptCatfolkSoftsoleNightboots() {
  const g = new Wardrobe17RaceVoxelGrid(20, 16, 16, 0.023);
  // Twin `wallThick = 1` split-toe suede silent nightstalk boots (`x = 5` & `x = 14`, `vy = 0..12`)
  for (const bx of [5, 14]) {
    g.box(bx - 2, 0, 5, bx + 2, 1, 12, CH_SECONDARY, SHADE_DEEP);
    // Split-toe cleft notch at tip (`z = 11..12`)
    g.box(bx, 0, 11, bx, 2, 12, CH_EMPTY);
    g.box(bx - 1, 2, 10, bx + 1, 3, 11, CH_PRIMARY, SHADE_DARK);
    g.octagonalBand(bx, 7, 2, 9, 2, 2, 1, CH_PRIMARY, SHADE_DARK);
    g.octagonalBand(bx, 7, 10, 12, 2, 2, 1, CH_SECONDARY, SHADE_BASE);
  }
  g.stampPaletteWeaveStrip(5, 5, 9, HW_TRIM_PALETTE.darkIron, HW_TRIM_PALETTE.obsidianBlack, HW_TRIM_PALETTE.agedBrass);
  return g;
}

function sculptLizardfolkReedweaveRaincape() {
  const g = new Wardrobe17RaceVoxelGrid(22, 24, 16, 0.027);
  buildRacialCapeShell(g, { cx: 11, yTop: 19, rearTailArchW: 2, rearTailArchH: 6 });
  g.stampPaletteWeaveStrip(11, 17, 12, HW_TRIM_PALETTE.carvedBone, HW_TRIM_PALETTE.marshJade, HW_TRIM_PALETTE.warmBronze);
  return g;
}

function sculptLizardfolkBonebeadRitualkilt() {
  const g = new Wardrobe17RaceVoxelGrid(20, 20, 18, 0.025);
  buildRacialSkirtShell(g, { yTop: 14, rearTailPortH: 6 });
  // Vertical fish-bone bead & marsh-jade ritual columns on front belt/apron
  g.box(8, 10, 12, 8, 14, 12, CH_FIXED, HW_TRIM_PALETTE.carvedBone);
  g.box(12, 10, 12, 12, 14, 12, CH_FIXED, HW_TRIM_PALETTE.carvedBone);
  g.stampPaletteWeaveStrip(10, 12, 12, HW_TRIM_PALETTE.carvedBone, HW_TRIM_PALETTE.marshJade, HW_TRIM_PALETTE.agedBrass);
  return g;
}

function sculptLizardfolkFishskinJerkin() {
  const g = new Wardrobe17RaceVoxelGrid(20, 22, 18, 0.018);
  buildRacialTorsoShell(g, { yTop: 17, openVCollarDepth: 2, dorsalSpineSlot: true, shortSleeves: true, rearTailCropH: 3 });
  g.stampPaletteWeaveStrip(10, 10, 12, HW_TRIM_PALETTE.carvedBone, HW_TRIM_PALETTE.marshJade, HW_TRIM_PALETTE.darkIron);
  return g;
}

function sculptLizardfolkPlumevineHunthat() {
  const g = new Wardrobe17RaceVoxelGrid(20, 18, 20, 0.023);
  buildRacialHeadwearBase(g, 11);
  // 1-voxel-thin forward snout sun-visor (`z = 13..16, vy = 6`) + marsh-bird feather crest (`vy = 12..15`)
  g.box(6, 6, 13, 12, 6, 16, CH_SECONDARY, SHADE_DARK);
  g.octagonalBand(9, 9, 12, 12, 4, 4, 4, CH_PRIMARY, SHADE_BRIGHT);
  g.box(9, 12, 7, 9, 15, 10, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.stampPaletteWeaveStrip(9, 8, 13, HW_TRIM_PALETTE.marshJade, HW_TRIM_PALETTE.carvedBone, HW_TRIM_PALETTE.warmBronze);
  return g;
}

// ============================================================================
// Group 4 Sculptors (12 items): Clifferry Folk, Lampborn, Ridgeborn & Woodland Giant
// ============================================================================

function sculptClifferryWindsailStole() {
  const g = new Wardrobe17RaceVoxelGrid(22, 24, 16, 0.026);
  // Twin long windsail 1-voxel-thin streamer panels joined at upper wind-vane shoulder collar
  buildRacialCapeShell(g, { cx: 11, yTop: 19, rearTailArchW: 1, rearTailArchH: 13 });
  g.stampPaletteWeaveStrip(11, 17, 12, HW_TRIM_PALETTE.veinsilver, HW_TRIM_PALETTE.agedBrass, HW_TRIM_PALETTE.teaCrystal);
  return g;
}

function sculptClifferryCloudknotTunic() {
  const g = new Wardrobe17RaceVoxelGrid(20, 22, 18, 0.024);
  buildRacialTorsoShell(g, { yTop: 15, openVCollarDepth: 0 });
  // Trim 1-voxel standing collar + horizontal cord-knot frog clasps down front placket
  g.octagonalBand(10, 9, 16, 17, 4, 3, 1, CH_SECONDARY, SHADE_HIGHLIGHT);
  for (const ky of [9, 12, 15]) {
    g.box(9, ky, 12, 11, ky, 12, CH_SECONDARY, SHADE_BRIGHT);
  }
  g.stampPaletteWeaveStrip(10, 6, 12, HW_TRIM_PALETTE.veinsilver, HW_TRIM_PALETTE.agedBrass, HW_TRIM_PALETTE.teaCrystal);
  return g;
}

function sculptClifferryAstrolabeCrest() {
  const g = new Wardrobe17RaceVoxelGrid(20, 18, 18, 0.022);
  buildRacialHeadwearBase(g, 10);
  // Open-work brass astrolabe arc crest (`vy = 10..13`) + lean lateral ear recesses
  g.box(5, 7, 8, 5, 9, 10, CH_EMPTY);
  g.box(13, 7, 8, 13, 9, 10, CH_EMPTY);
  g.box(7, 10, 13, 11, 13, 13, CH_FIXED, HW_TRIM_PALETTE.agedBrass);
  g.box(8, 11, 13, 10, 12, 13, CH_EMPTY);
  g.stampPaletteWeaveStrip(9, 7, 13, HW_TRIM_PALETTE.agedBrass, HW_TRIM_PALETTE.starGold, HW_TRIM_PALETTE.veinsilver);
  return g;
}

function sculptClifferryHighwindVisorwrap() {
  const g = new Wardrobe17RaceVoxelGrid(18, 16, 18, 0.022);
  // 1-voxel-thin crossed wind-tie neck tails (`vy = 0..7`) + thin-shell wind visor (`vy = 6..12`)
  g.sculptThinMembrane(
    { x: 6, y: 7, z: 6 },
    { x: 12, y: 7, z: 6 },
    { x: 6, y: 0, z: 6 },
    { channel: CH_SECONDARY, shade: SHADE_DEEP, thickness: 1, steps: 14 }
  );
  g.sculptThinMembrane(
    { x: 12, y: 7, z: 6 },
    { x: 6, y: 0, z: 6 },
    { x: 12, y: 0, z: 6 },
    { channel: CH_SECONDARY, shade: SHADE_BRIGHT, thickness: 1, steps: 14 }
  );
  g.octagonalBand(9, 9, 6, 8, 4, 3, 1, CH_PRIMARY, SHADE_DARK);
  g.octagonalBand(9, 9, 9, 12, 4, 3, 1, CH_PRIMARY, SHADE_BASE);
  g.setSecondary(9, 11, 12, SHADE_BASE);
  // Twin rectangular tea-crystal anti-glare lenses set into brow frame (`z = 12`)
  g.box(6, 9, 12, 8, 10, 12, CH_FIXED, HW_TRIM_PALETTE.teaCrystal);
  g.box(10, 9, 12, 12, 10, 12, CH_FIXED, HW_TRIM_PALETTE.teaCrystal);
  g.stampPaletteWeaveStrip(9, 6, 12, HW_TRIM_PALETTE.teaCrystal, HW_TRIM_PALETTE.agedBrass, HW_TRIM_PALETTE.veinsilver);
  return g;
}

function sculptLampbornWarmglowSilkshawl() {
  const g = new Wardrobe17RaceVoxelGrid(22, 24, 16, 0.026);
  buildRacialCapeShell(g, { cx: 11, yTop: 19 });
  // Cloud-collar luminous shoulder lobes + glazed amber light-guide clasps
  g.octagonalBand(11, 9, 16, 16, 5, 3, 1, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.stampPaletteWeaveStrip(11, 17, 12, HW_TRIM_PALETTE.amberGlow, HW_TRIM_PALETTE.starGold, HW_TRIM_PALETTE.moonMica);
  return g;
}

function sculptLampbornDawnstarRitualskirt() {
  const g = new Wardrobe17RaceVoxelGrid(20, 20, 18, 0.025);
  buildRacialSkirtShell(g, { yTop: 14 });
  // Stepped gold-filament & moon-mica light-refracting waist/hem plaques
  g.setFixed(8, 14, 12, HW_TRIM_PALETTE.moonMica);
  g.setFixed(12, 14, 12, HW_TRIM_PALETTE.amberGlow);
  g.stampPaletteWeaveStrip(10, 12, 12, HW_TRIM_PALETTE.amberGlow, HW_TRIM_PALETTE.moonMica, HW_TRIM_PALETTE.starGold);
  return g;
}

function sculptLampbornGlazelanternSash() {
  const g = new Wardrobe17RaceVoxelGrid(20, 16, 18, 0.024);
  buildRacialWaistSashBase(g, false);
  // Small stepped glazed lantern box suspended on right hip (`x = 13..14, vy = 5..10`)
  g.box(13, 9, 8, 14, 10, 10, CH_FIXED, HW_TRIM_PALETTE.agedBrass);
  g.box(13, 6, 8, 14, 8, 10, CH_FIXED, HW_TRIM_PALETTE.amberGlow);
  g.box(13, 5, 8, 14, 5, 10, CH_FIXED, HW_TRIM_PALETTE.agedBrass);
  g.stampPaletteWeaveStrip(9, 9, 12, HW_TRIM_PALETTE.amberGlow, HW_TRIM_PALETTE.agedBrass, HW_TRIM_PALETTE.moonMica);
  return g;
}

function sculptLampbornMoonveilMitre() {
  const g = new Wardrobe17RaceVoxelGrid(20, 18, 18, 0.023);
  // Twin 1-voxel-thin moon-white rear veil panels (`vy = 0..7`) + tall hollow mitered crown (`vy = 6..15`) with open skylight
  buildRacialHeadwearBase(g, 11);
  g.octagonalBand(9, 9, 12, 15, 4, 4, 1, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.stampPaletteWeaveStrip(9, 8, 13, HW_TRIM_PALETTE.moonMica, HW_TRIM_PALETTE.amberGlow, HW_TRIM_PALETTE.starGold);
  return g;
}

function sculptRidgebornSnowpeakFurmantle() {
  // Giant-kin (`ridgeborn`): voxelSizeMeters = 0.033m (in 0.028..0.036m giant band)
  const g = new Wardrobe17RaceVoxelGrid(24, 24, 18, 0.033);
  buildRacialCapeShell(g, { cx: 12, topHalfW: 5, bottomHalfW: 8, collarRx: 5, collarRz: 3, yTop: 19 });
  g.octagonalBand(12, 9, 19, 20, 5, 3, 1, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.stampPaletteWeaveStrip(12, 17, 12, HW_TRIM_PALETTE.darkIron, HW_TRIM_PALETTE.carvedBone, HW_TRIM_PALETTE.agedBrass);
  return g;
}

function sculptRidgebornPeakcrestGirdle() {
  // Giant-kin (`ridgeborn`): voxelSizeMeters = 0.030m (in 0.028..0.036m giant band)
  const g = new Wardrobe17RaceVoxelGrid(20, 16, 18, 0.030);
  buildRacialWaistSashBase(g, false);
  // Forged dark-iron snowpeak totem buckle plaque across front abdomen
  g.box(7, 9, 12, 11, 12, 12, CH_FIXED, HW_TRIM_PALETTE.darkIron);
  g.setFixed(9, 10, 12, HW_TRIM_PALETTE.veinsilver);
  g.stampPaletteWeaveStrip(9, 9, 6, HW_TRIM_PALETTE.darkIron, HW_TRIM_PALETTE.veinsilver, HW_TRIM_PALETTE.carvedBone);
  return g;
}

function sculptWoodgiantMossweaveTunic() {
  // Giant-kin (`woodland_giant`): voxelSizeMeters = 0.032m (in 0.028..0.036m giant band)
  const g = new Wardrobe17RaceVoxelGrid(22, 22, 18, 0.032);
  buildRacialTorsoShell(g, { cx: 11, rx: 5, rz: 3, hemY1: 5, yTop: 15, openVCollarDepth: 2 });
  g.stampPaletteWeaveStrip(11, 9, 12, HW_TRIM_PALETTE.marshJade, HW_TRIM_PALETTE.amberGlow, HW_TRIM_PALETTE.warmBronze);
  return g;
}

function sculptWoodgiantVineblossomCape() {
  // Giant-kin (`woodland_giant`): voxelSizeMeters = 0.033m (in 0.028..0.036m giant band)
  const g = new Wardrobe17RaceVoxelGrid(24, 24, 18, 0.033);
  buildRacialCapeShell(g, { cx: 12, topHalfW: 5, bottomHalfW: 8, collarRx: 5, collarRz: 3, yTop: 19 });
  g.octagonalBand(12, 9, 16, 16, 6, 3, 1, CH_SECONDARY, SHADE_BRIGHT);
  g.stampPaletteWeaveStrip(12, 17, 12, HW_TRIM_PALETTE.amberGlow, HW_TRIM_PALETTE.marshJade, HW_TRIM_PALETTE.warmBronze);
  return g;
}

// ============================================================================
// Exported 36 Garment Specifications (4 Racial Groups, 10 Distinctive Races)
// ============================================================================

export const WARDROBE_17RACE_B_SPECS = Object.freeze([
  // --------------------------------------------------------------------------
  // Group 1 (8 items): Drow & Duergar Underdark Deep-Cavern Attire
  // --------------------------------------------------------------------------
  {
    id: 'c11_wdb_drow_spidersilk_mantle',
    raceId: 'drow',
    racialGroup: 'group1_drow_duergar',
    cutoutAnatomyFeature: 'pointed_ear_collar_clearance',
    name: '蛛丝暗纹氅',
    nameEn: 'Drow Spidersilk Shadowweave Mantle',
    lore: '下界卓尔纺匠以韧滑暗蛛丝织就的斜搭长氅，领肩为尖耳留出舒展阔口，微光苔径中垂摆寂静无声。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.062,
    polityId: 'neutral_mistfen_apothecary_coven',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_wdb_drow_spidersilk',
    biomeTags: ['underdark_cavern', 'bioluminescent_grotto'],
    cultureTags: ['drow', 'underdark_silkcraft'],
    defaultPrimaryDyeId: 'dye_night_ink_spidersilk',
    defaultSecondaryDyeId: 'dye_plum_gloam_trim',
    defaultPrimaryHex: 0x26293e,
    defaultSecondaryHex: 0x673a78,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'drow', 'long_cape'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.195,
    boundsHalfD: 0.117,
    boundsHeight: 0.52,
    declaredPrimitives: 63,
    declaredVertices: 1364,
    sculptFn: sculptDrowSpidersilkMantle,
    clothSpec: {
      partArchetype: 'long_cape',
      anchorBone: 'clavicle_bridge',
      clothZone: 'drow_spidersilk_mantle_drape',
      stiffness: 0.36,
      damping: 0.28,
      windScale: 0.92,
      collisionRadius: 0.16,
      maxSwingDeg: 46,
      materialFinish: 'spidersilk_satin',
      primaryZoneLabel: '暗纹蛛丝主幅',
      secondaryZoneLabel: '幽紫滚边斜襟',
    },
  },
  {
    id: 'c11_wdb_drow_nightcap_tunic',
    raceId: 'drow',
    racialGroup: 'group1_drow_duergar',
    cutoutAnatomyFeature: 'flared_ear_stand_collar',
    name: '夜蕈银纹袍',
    nameEn: 'Drow Veinsilver Nightfungus Tunic',
    lore: '深窟卓尔常穿的靛紫立领修身长袍，衣襟嵌织青纹银夜蕈暗纹，窄袖利落便于攀越钟乳石阶。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'neutral_mistfen_apothecary_coven',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_drow_spidersilk',
    biomeTags: ['underdark_cavern', 'fungal_terrace'],
    cultureTags: ['drow', 'underdark_silkcraft'],
    defaultPrimaryDyeId: 'dye_indigo_cavern_weave',
    defaultSecondaryDyeId: 'dye_silver_spore_piping',
    defaultPrimaryHex: 0x2f3868,
    defaultSecondaryHex: 0xb6c2d4,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: ['full_plate_cuirass'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'drow', 'split_robe_tail'],
    voxelSizeMeters: 0.025,
    boundsHalfW: 0.138,
    boundsHalfD: 0.1,
    boundsHeight: 0.475,
    declaredPrimitives: 69,
    declaredVertices: 1752,
    sculptFn: sculptDrowNightcapTunic,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'spine_upper',
      clothZone: 'drow_nightcap_tunic_tail',
      stiffness: 0.46,
      damping: 0.30,
      windScale: 0.78,
      collisionRadius: 0.14,
      maxSwingDeg: 36,
      materialFinish: 'spidersilk_brocade',
      primaryZoneLabel: '靛紫修身袍身',
      secondaryZoneLabel: '夜蕈银线立领',
    },
  },
  {
    id: 'c11_wdb_drow_gloamcrystal_shadehat',
    raceId: 'drow',
    racialGroup: 'group1_drow_duergar',
    cutoutAnatomyFeature: 'lateral_long_ear_brim_slots',
    name: '幽晶垂穗帽',
    nameEn: 'Drow Gloamcrystal Tassel Shadehat',
    lore: '卓尔地表行商佩戴的宽檐软毡遮光帽，两侧开设长耳透气斜槽，檐边悬坠幽晶细穗柔化刺目日光。',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'neutral_astral_monastic_order',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_drow_spidersilk',
    biomeTags: ['underdark_cavern', 'twilight_pass'],
    cultureTags: ['drow', 'surface_caravan'],
    defaultPrimaryDyeId: 'dye_obsidian_shade_felt',
    defaultSecondaryDyeId: 'dye_lavender_gloam_tassel',
    defaultPrimaryHex: 0x282636,
    defaultSecondaryHex: 0x8e79b8,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['closed_visored_greathelm'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'drow', 'scarf_sash'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.165,
    boundsHalfD: 0.165,
    boundsHeight: 0.286,
    declaredPrimitives: 55,
    declaredVertices: 1196,
    sculptFn: sculptDrowGloamcrystalShadehat,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'head_crown',
      clothZone: 'drow_shadehat_ribbon_tassel',
      stiffness: 0.40,
      damping: 0.28,
      windScale: 0.85,
      collisionRadius: 0.11,
      maxSwingDeg: 38,
      materialFinish: 'matte_cavern_felt',
      primaryZoneLabel: '遮光软毡宽檐',
      secondaryZoneLabel: '垂坠护颈细穗',
    },
  },
  {
    id: 'c11_wdb_drow_cavern_split_skirt',
    raceId: 'drow',
    racialGroup: 'group1_drow_duergar',
    cutoutAnatomyFeature: 'twin_high_climbing_slits',
    name: '深窟分叉裙',
    nameEn: 'Drow Deepcavern Split Stalker Skirt',
    lore: '深窟巡猎者惯穿的双侧高开衩暗缎长裙，内衬耐磨蕈皮护膝绑带，跨沟跃涧时裙片利落不绊靴跟。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    polityId: 'neutral_mistfen_apothecary_coven',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_drow_spidersilk',
    biomeTags: ['underdark_cavern', 'stalactite_chasm'],
    cultureTags: ['drow', 'cavern_ranger'],
    defaultPrimaryDyeId: 'dye_raven_shadow_satin',
    defaultSecondaryDyeId: 'dye_dusk_fungal_trim',
    defaultPrimaryHex: 0x262833,
    defaultSecondaryHex: 0x574f75,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: ['heavy_greaves_skirt'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'drow', 'pleated_skirt_hem'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.132,
    boundsHalfD: 0.096,
    boundsHeight: 0.384,
    declaredPrimitives: 46,
    declaredVertices: 1172,
    sculptFn: sculptDrowCavernSplitSkirt,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'drow_split_skirt_panels',
      stiffness: 0.42,
      damping: 0.29,
      windScale: 0.86,
      collisionRadius: 0.14,
      maxSwingDeg: 42,
      materialFinish: 'spidersilk_satin',
      primaryZoneLabel: '双开衩暗缎裙幅',
      secondaryZoneLabel: '蕈皮腰封下缘',
    },
  },
  {
    id: 'c11_wdb_duergar_riveted_fireapron',
    raceId: 'duergar',
    racialGroup: 'group1_drow_duergar',
    cutoutAnatomyFeature: 'stocky_stance_articulated_apron',
    name: '铆铁防火裙',
    nameEn: 'Duergar Riveted Forgeslag Fire Skirt',
    lore: '灰矮人熔炉工匠围系的多片厚鞣革防火下裙，下摆钉满暗铁方铆阻挡飞溅钢花，蹲身锻打沉稳护腿。',
    slot: 'lower_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'commonwealth_copperanvil',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_duergar_deepforge',
    biomeTags: ['underdark_cavern', 'magma_foundry'],
    cultureTags: ['duergar', 'deepforge_guild'],
    defaultPrimaryDyeId: 'dye_charcoal_slag_hide',
    defaultSecondaryDyeId: 'dye_forge_red_ember_welt',
    defaultPrimaryHex: 0x3b3f47,
    defaultSecondaryHex: 0x943625,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: ['silk_ballgown_crinoline'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'duergar', 'pleated_skirt_hem'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.132,
    boundsHalfD: 0.096,
    boundsHeight: 0.384,
    declaredPrimitives: 44,
    declaredVertices: 1080,
    sculptFn: sculptDuergarRivetedFireapron,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'duergar_fireapron_skirt',
      stiffness: 0.64,
      damping: 0.38,
      windScale: 0.52,
      collisionRadius: 0.16,
      maxSwingDeg: 28,
      materialFinish: 'oiled_forge_leather',
      primaryZoneLabel: '厚鞣革围裙主片',
      secondaryZoneLabel: '耐火护边衬层',
    },
  },
  {
    id: 'c11_wdb_duergar_obsidian_workcoat',
    raceId: 'duergar',
    racialGroup: 'group1_drow_duergar',
    cutoutAnatomyFeature: 'broad_dwarf_shoulder_gusset',
    name: '黑曜重帆衣',
    nameEn: 'Duergar Obsidian-Clasped Heavy Canvas Coat',
    lore: '灰矮人矿道监工穿戴的石蜡粗帆短外套，前襟扣合棱角分明的黑曜石方扣，肩肘双层补强耐受岩壁刮擦。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.035,
    polityId: 'commonwealth_copperanvil',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c11_wdb_duergar_deepforge',
    biomeTags: ['underdark_cavern', 'deep_ore_shaft'],
    cultureTags: ['duergar', 'deepforge_guild'],
    defaultPrimaryDyeId: 'dye_ash_waxed_canvas',
    defaultSecondaryDyeId: 'dye_copper_seam_patch',
    defaultPrimaryHex: 0x5c626b,
    defaultSecondaryHex: 0x9e5a34,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: ['full_plate_cuirass'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'duergar', 'traveler_cloak'],
    voxelSizeMeters: 0.025,
    boundsHalfW: 0.138,
    boundsHalfD: 0.1,
    boundsHeight: 0.4,
    declaredPrimitives: 66,
    declaredVertices: 1640,
    sculptFn: sculptDuergarObsidianWorkcoat,
    clothSpec: {
      partArchetype: 'traveler_cloak',
      anchorBone: 'spine_upper',
      clothZone: 'duergar_workcoat_hem',
      stiffness: 0.62,
      damping: 0.36,
      windScale: 0.55,
      collisionRadius: 0.16,
      maxSwingDeg: 28,
      materialFinish: 'waxed_mine_canvas',
      primaryZoneLabel: '石蜡重帆衣身',
      secondaryZoneLabel: '肩肘耐磨补强片',
    },
  },
  {
    id: 'c11_wdb_duergar_deepmine_dustwrap',
    raceId: 'duergar',
    racialGroup: 'group1_drow_duergar',
    cutoutAnatomyFeature: 'full_dwarf_beard_pouch_drape',
    name: '深矿防尘巾',
    nameEn: 'Duergar Deepmine Sootfilter Nosewrap',
    lore: '灰矮人凿岩匠系于鼻梁与下颌的浸湿细麻滤尘巾，下摆留出浓密胡须收纳袋，隔绝硫烟与细碎矿粉。',
    slot: 'face_accessory',
    shellLayer: 2,
    shellOffsetMeters: 0.022,
    polityId: 'commonwealth_copperanvil',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c11_wdb_duergar_deepforge',
    biomeTags: ['underdark_cavern', 'sulfur_vent'],
    cultureTags: ['duergar', 'deep_miner'],
    defaultPrimaryDyeId: 'dye_charcoal_filter_linen',
    defaultSecondaryDyeId: 'dye_oatmeal_damp_lining',
    defaultPrimaryHex: 0x454a54,
    defaultSecondaryHex: 0xbcae94,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['closed_visored_greathelm'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'duergar', 'scarf_sash'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.099,
    boundsHalfD: 0.088,
    boundsHeight: 0.286,
    declaredPrimitives: 44,
    declaredVertices: 864,
    sculptFn: sculptDuergarDeepmineDustwrap,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'neck_base',
      clothZone: 'duergar_dustwrap_beardpouch',
      stiffness: 0.48,
      damping: 0.32,
      windScale: 0.66,
      collisionRadius: 0.10,
      maxSwingDeg: 30,
      materialFinish: 'coarse_filter_linen',
      primaryZoneLabel: '滤尘细麻面罩',
      secondaryZoneLabel: '兜须下摆软袋',
    },
  },
  {
    id: 'c11_wdb_duergar_forge_ironboots',
    raceId: 'duergar',
    racialGroup: 'group1_drow_duergar',
    cutoutAnatomyFeature: 'wide_dwarf_instep_ironcap',
    name: '厚底铁头靴',
    nameEn: 'Duergar Smelter Thick-Sole Ironcap Boots',
    lore: '灰矮人铸造坊标配的石棉夹层厚底短筒工靴，靴头包覆锻铁折角护板，踏过灼热炉渣亦不烫脚底。',
    slot: 'footwear_shoes',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'commonwealth_copperanvil',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_duergar_deepforge',
    biomeTags: ['underdark_cavern', 'magma_foundry'],
    cultureTags: ['duergar', 'deepforge_guild'],
    defaultPrimaryDyeId: 'dye_sable_smelter_hide',
    defaultSecondaryDyeId: 'dye_ash_asbestos_sole',
    defaultPrimaryHex: 0x3a2e28,
    defaultSecondaryHex: 0x767b84,
    bodyMask: ['SHIN_L', 'SHIN_R', 'FOOT_L', 'FOOT_R'],
    preserveMask: ['THIGH_L', 'THIGH_R'],
    requiredBones: ['shin.L', 'shin.R', 'foot.L', 'foot.R'],
    incompatibleTags: ['sabaton_full_greaves'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'duergar', 'pleated_skirt_hem'],
    voxelSizeMeters: 0.023,
    boundsHalfW: 0.161,
    boundsHalfD: 0.092,
    boundsHeight: 0.299,
    declaredPrimitives: 47,
    declaredVertices: 1096,
    sculptFn: sculptDuergarForgeIronboots,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'duergar_ironboots_cuff',
      stiffness: 0.72,
      damping: 0.42,
      windScale: 0.35,
      collisionRadius: 0.12,
      maxSwingDeg: 18,
      materialFinish: 'oiled_forge_leather',
      primaryZoneLabel: '防烫牛革靴筒',
      secondaryZoneLabel: '隔热厚底翻边',
    },
  },

  // --------------------------------------------------------------------------
  // Group 2 (8 items): Dragonborn & Tiefling Regalia & Horn/Tail Garments
  // --------------------------------------------------------------------------
  {
    id: 'c11_wdb_dragonborn_scaleweave_robe',
    raceId: 'dragonborn',
    racialGroup: 'group2_dragonborn_tiefling',
    cutoutAnatomyFeature: 'broad_neck_ridge_and_dorsal_slot',
    name: '鳞纹开领袍',
    nameEn: 'Dragonborn Scaleweave Open-Collar Robe',
    lore: '专为龙裔宽阔颈脊剪裁的大斜敞领锦袍，胸襟织有层叠菱鳞提花，呼吸吐纳时领口挺括不勒喉鳞。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.028,
    polityId: 'kingdom_morningstar',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_wdb_dragonborn_clan_regalia',
    biomeTags: ['volcanic_mesa', 'sunlit_citadel'],
    cultureTags: ['dragonborn', 'draconic_clan_council'],
    defaultPrimaryDyeId: 'dye_forge_red_scale_brocade',
    defaultSecondaryDyeId: 'dye_gold_crest_lapel',
    defaultPrimaryHex: 0x8f2d22,
    defaultSecondaryHex: 0xdba63b,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: ['full_plate_cuirass'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'dragonborn', 'split_robe_tail'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.143,
    boundsHalfD: 0.104,
    boundsHeight: 0.442,
    declaredPrimitives: 67,
    declaredVertices: 1748,
    sculptFn: sculptDragonbornScaleweaveRobe,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'spine_upper',
      clothZone: 'dragonborn_scaleweave_robe_tail',
      stiffness: 0.50,
      damping: 0.32,
      windScale: 0.76,
      collisionRadius: 0.16,
      maxSwingDeg: 36,
      materialFinish: 'silk_brocade_satin',
      primaryZoneLabel: '菱鳞提花袍身',
      secondaryZoneLabel: '敞领织金翻襟',
    },
  },
  {
    id: 'c11_wdb_dragonborn_tailslit_kilt',
    raceId: 'dragonborn',
    racialGroup: 'group2_dragonborn_tiefling',
    cutoutAnatomyFeature: 'reinforced_brass_tail_arch_kilt',
    name: '留尾战礼裙',
    nameEn: 'Dragonborn Tail-Slit Ceremonial Kilt',
    lore: '龙裔氏族议事穿戴的厚呢折裥战礼裙，后腰设加固铜扣留尾拱口，粗壮龙尾摆动自如且不扯乱裙褶。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.027,
    polityId: 'kingdom_morningstar',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_dragonborn_clan_regalia',
    biomeTags: ['volcanic_mesa', 'highland_garrison'],
    cultureTags: ['dragonborn', 'draconic_clan_council'],
    defaultPrimaryDyeId: 'dye_crimson_clan_wool',
    defaultSecondaryDyeId: 'dye_amber_pleat_edging',
    defaultPrimaryHex: 0x87232c,
    defaultSecondaryHex: 0xd18f2a,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: ['heavy_greaves_skirt'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'dragonborn', 'pleated_skirt_hem'],
    voxelSizeMeters: 0.025,
    boundsHalfW: 0.138,
    boundsHalfD: 0.1,
    boundsHeight: 0.4,
    declaredPrimitives: 39,
    declaredVertices: 1112,
    sculptFn: sculptDragonbornTailslitKilt,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'dragonborn_tailslit_kilt_hem',
      stiffness: 0.52,
      damping: 0.33,
      windScale: 0.74,
      collisionRadius: 0.16,
      maxSwingDeg: 38,
      materialFinish: 'heavy_ceremonial_wool',
      primaryZoneLabel: '厚呢战礼折裥',
      secondaryZoneLabel: '留尾拱口金边',
    },
  },
  {
    id: 'c11_wdb_dragonborn_brasscrest_mantle',
    raceId: 'dragonborn',
    racialGroup: 'group2_dragonborn_tiefling',
    cutoutAnatomyFeature: 'dorsal_spine_split_back_mantle',
    name: '铜角纹章披',
    nameEn: 'Dragonborn Brass-Crest Pauldron Capelet',
    lore: '龙裔长老披挂的短款重缎护肩披风，双肩镶嵌锤揲黄铜龙角家徽，背幅中线分片避开背鳍棘刺。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.064,
    polityId: 'commonwealth_copperanvil',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_wdb_dragonborn_clan_regalia',
    biomeTags: ['volcanic_mesa', 'sunlit_citadel'],
    cultureTags: ['dragonborn', 'elder_heraldry'],
    defaultPrimaryDyeId: 'dye_cobalt_herald_satin',
    defaultSecondaryDyeId: 'dye_ochre_flame_border',
    defaultPrimaryHex: 0x284980,
    defaultSecondaryHex: 0xc2832e,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'dragonborn', 'traveler_cloak'],
    voxelSizeMeters: 0.027,
    boundsHalfW: 0.203,
    boundsHalfD: 0.121,
    boundsHeight: 0.54,
    declaredPrimitives: 62,
    declaredVertices: 1480,
    sculptFn: sculptDragonbornBrasscrestMantle,
    clothSpec: {
      partArchetype: 'traveler_cloak',
      anchorBone: 'clavicle_bridge',
      clothZone: 'dragonborn_brasscrest_capelet',
      stiffness: 0.48,
      damping: 0.31,
      windScale: 0.82,
      collisionRadius: 0.17,
      maxSwingDeg: 42,
      materialFinish: 'silk_brocade_satin',
      primaryZoneLabel: '分片重缎披幅',
      secondaryZoneLabel: '纹章护肩衬边',
    },
  },
  {
    id: 'c11_wdb_dragonborn_flamegold_sash',
    raceId: 'dragonborn',
    racialGroup: 'group2_dragonborn_tiefling',
    cutoutAnatomyFeature: 'tail_root_bypass_obi_notch',
    name: '焰纹金腰封',
    nameEn: 'Dragonborn Flame-Edged Gilded Obi Sash',
    lore: '龙裔节庆束腰用的宽幅织金提花长腰封，后侧巧妙绕过尾根垂下双幅焰纹绶带，行走时猎猎生风。',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.035,
    polityId: 'kingdom_morningstar',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_dragonborn_clan_regalia',
    biomeTags: ['volcanic_mesa', 'capital_terrace'],
    cultureTags: ['dragonborn', 'festival_attire'],
    defaultPrimaryDyeId: 'dye_scarlet_flame_brocade',
    defaultSecondaryDyeId: 'dye_gold_sunburst_trim',
    defaultPrimaryHex: 0xb03428,
    defaultSecondaryHex: 0xdfb040,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'pelvis'],
    incompatibleTags: ['oversized_siege_belt'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'dragonborn', 'scarf_sash'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.108,
    boundsHalfD: 0.096,
    boundsHeight: 0.312,
    declaredPrimitives: 42,
    declaredVertices: 868,
    sculptFn: sculptDragonbornFlamegoldSash,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'pelvis_back',
      clothZone: 'dragonborn_flamegold_streamers',
      stiffness: 0.38,
      damping: 0.26,
      windScale: 0.90,
      collisionRadius: 0.13,
      maxSwingDeg: 44,
      materialFinish: 'gilded_jacquard',
      primaryZoneLabel: '宽幅提花束腰',
      secondaryZoneLabel: '焰纹织金垂绶',
    },
  },
  {
    id: 'c11_wdb_tiefling_hornwrap_headscarf',
    raceId: 'tiefling',
    racialGroup: 'group2_dragonborn_tiefling',
    cutoutAnatomyFeature: 'twin_temple_horn_lock_notches',
    name: '绕角丝头巾',
    nameEn: 'Tiefling Horn-Notched Silk Headwrap',
    lore: '提夫林旅人偏爱的斜叠软绸包头巾，额角两侧缝有扣锁式留角豁口，既贴合弯角根部又便于穿脱。',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.023,
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c11_wdb_tiefling_duskfire',
    biomeTags: ['coastal_freeport', 'arid_trade_road'],
    cultureTags: ['tiefling', 'wandering_troupe'],
    defaultPrimaryDyeId: 'dye_ruby_dusk_silk',
    defaultSecondaryDyeId: 'dye_champagne_wrap_edge',
    defaultPrimaryHex: 0x99263a,
    defaultSecondaryHex: 0xdfd0a6,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['closed_visored_greathelm'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'tiefling', 'scarf_sash'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.099,
    boundsHalfD: 0.11,
    boundsHeight: 0.286,
    declaredPrimitives: 44,
    declaredVertices: 972,
    sculptFn: sculptTieflingHornwrapHeadscarf,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'head_crown',
      clothZone: 'tiefling_hornwrap_nape_tails',
      stiffness: 0.35,
      damping: 0.25,
      windScale: 0.92,
      collisionRadius: 0.11,
      maxSwingDeg: 44,
      materialFinish: 'lustrous_twill_silk',
      primaryZoneLabel: '斜叠绕角软绸',
      secondaryZoneLabel: '额角包边垂带',
    },
  },
  {
    id: 'c11_wdb_tiefling_crimson_festshawl',
    raceId: 'tiefling',
    racialGroup: 'group2_dragonborn_tiefling',
    cutoutAnatomyFeature: 'swallowtail_forked_tail_clearance',
    name: '暗红织金帔',
    nameEn: 'Tiefling Crimson Goldweave Festival Shawl',
    lore: '提夫林暮火节披挂的暗红金线披帛，下摆分出燕尾双叉为长尾留出摆动空间，夜风拂过金缕微闪。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.058,
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_wdb_tiefling_duskfire',
    biomeTags: ['coastal_freeport', 'lantern_bazaar'],
    cultureTags: ['tiefling', 'duskfire_festival'],
    defaultPrimaryDyeId: 'dye_crimson_duskfire_shawl',
    defaultSecondaryDyeId: 'dye_gold_filigree_hem',
    defaultPrimaryHex: 0x8a1f2e,
    defaultSecondaryHex: 0xdca93e,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'tiefling', 'long_cape'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.195,
    boundsHalfD: 0.117,
    boundsHeight: 0.52,
    declaredPrimitives: 60,
    declaredVertices: 1340,
    sculptFn: sculptTieflingCrimsonFestshawl,
    clothSpec: {
      partArchetype: 'long_cape',
      anchorBone: 'clavicle_bridge',
      clothZone: 'tiefling_festshawl_swallowtail',
      stiffness: 0.34,
      damping: 0.25,
      windScale: 0.94,
      collisionRadius: 0.15,
      maxSwingDeg: 48,
      materialFinish: 'goldweave_chiffon_silk',
      primaryZoneLabel: '暗红祭典披幅',
      secondaryZoneLabel: '燕尾织金滚边',
    },
  },
  {
    id: 'c11_wdb_tiefling_starbias_waycoat',
    raceId: 'tiefling',
    racialGroup: 'group2_dragonborn_tiefling',
    cutoutAnatomyFeature: 'cropped_arch_tailbone_relief',
    name: '星纹斜裁衣',
    nameEn: 'Tiefling Star-Embroidered Bias Waycoat',
    lore: '提夫林游吟商客常穿的不对称斜襟短衣，后摆上收并缀有青铜星芒排扣，弯腰骑乘时绝不压迫尾椎。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_tiefling_duskfire',
    biomeTags: ['coastal_freeport', 'crossroad_inn'],
    cultureTags: ['tiefling', 'wandering_troupe'],
    defaultPrimaryDyeId: 'dye_plum_wayfarer_cloth',
    defaultSecondaryDyeId: 'dye_honey_star_lapel',
    defaultPrimaryHex: 0x5c3058,
    defaultSecondaryHex: 0xd69f3a,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: ['full_plate_cuirass'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'tiefling', 'split_robe_tail'],
    voxelSizeMeters: 0.025,
    boundsHalfW: 0.138,
    boundsHalfD: 0.1,
    boundsHeight: 0.4,
    declaredPrimitives: 70,
    declaredVertices: 1732,
    sculptFn: sculptTieflingStarbiasWaycoat,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'spine_upper',
      clothZone: 'tiefling_waycoat_bias_hem',
      stiffness: 0.44,
      damping: 0.29,
      windScale: 0.80,
      collisionRadius: 0.14,
      maxSwingDeg: 38,
      materialFinish: 'fine_worsted_twill',
      primaryZoneLabel: '斜裁星纹衣身',
      secondaryZoneLabel: '不对称翻襟边',
    },
  },
  {
    id: 'c11_wdb_tiefling_bellchime_pleatskirt',
    raceId: 'tiefling',
    racialGroup: 'group2_dragonborn_tiefling',
    cutoutAnatomyFeature: 'velvet_edged_tail_arch_window',
    name: '铜铃百褶裙',
    nameEn: 'Tiefling Bronze-Chime Tailcut Pleated Skirt',
    lore: '提夫林舞者穿戴的多层斜裁细褶裙，后腰设绒边留尾拱形扣窗，裙角小巧扁铜铃随步伐轻响和鸣。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_tiefling_duskfire',
    biomeTags: ['coastal_freeport', 'lantern_bazaar'],
    cultureTags: ['tiefling', 'duskfire_festival'],
    defaultPrimaryDyeId: 'dye_ruby_dancer_pleat',
    defaultSecondaryDyeId: 'dye_amber_velvet_hem',
    defaultPrimaryHex: 0x9c263c,
    defaultSecondaryHex: 0xd9922c,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: ['heavy_greaves_skirt'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'tiefling', 'pleated_skirt_hem'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.132,
    boundsHalfD: 0.096,
    boundsHeight: 0.384,
    declaredPrimitives: 43,
    declaredVertices: 1116,
    sculptFn: sculptTieflingBellchimePleatskirt,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'tiefling_bellchime_pleats',
      stiffness: 0.36,
      damping: 0.26,
      windScale: 0.92,
      collisionRadius: 0.14,
      maxSwingDeg: 46,
      materialFinish: 'light_pleated_silk',
      primaryZoneLabel: '斜裁百褶裙身',
      secondaryZoneLabel: '留尾绒边下摆',
    },
  },

  // --------------------------------------------------------------------------
  // Group 3 (8 items): Catfolk & Lizardfolk Agile Gear & Marsh Garb
  // --------------------------------------------------------------------------
  {
    id: 'c11_wdb_catfolk_earslot_hoodcape',
    raceId: 'catfolk',
    racialGroup: 'group3_catfolk_lizardfolk',
    cutoutAnatomyFeature: 'twin_top_feline_ear_apertures',
    name: '留耳兜帽氅',
    nameEn: 'Catfolk Ear-Slotted Hooded Shortcape',
    lore: '猫族斥候爱用的轻绒连肩兜帽短氅，帽顶精准留出双耳转动方孔并镶防雨绒边，风沙天亦不误听声辨位。',
    slot: 'headwear_hat',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'neutral_steppe_nomad_khanate',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_catfolk_sandrunner',
    biomeTags: ['arid_dune_oasis', 'steppe_trade_post'],
    cultureTags: ['catfolk', 'sandsea_caravan'],
    defaultPrimaryDyeId: 'dye_ochre_dune_fleece',
    defaultSecondaryDyeId: 'dye_ivory_ear_piping',
    defaultPrimaryHex: 0xb67a2e,
    defaultSecondaryHex: 0xe6dfd0,
    bodyMask: ['NECK', 'CHEST'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck', 'chest'],
    incompatibleTags: ['closed_visored_greathelm'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'catfolk', 'traveler_cloak'],
    voxelSizeMeters: 0.023,
    boundsHalfW: 0.127,
    boundsHalfD: 0.115,
    boundsHeight: 0.345,
    declaredPrimitives: 48,
    declaredVertices: 1440,
    sculptFn: sculptCatfolkEarslotHoodcape,
    clothSpec: {
      partArchetype: 'traveler_cloak',
      anchorBone: 'head_crown',
      clothZone: 'catfolk_hoodcape_shoulder',
      stiffness: 0.40,
      damping: 0.27,
      windScale: 0.88,
      collisionRadius: 0.13,
      maxSwingDeg: 40,
      materialFinish: 'brushed_desert_fleece',
      primaryZoneLabel: '留耳防风兜帽',
      secondaryZoneLabel: '连肩护颈披边',
    },
  },
  {
    id: 'c11_wdb_catfolk_sandgauze_bloomers',
    raceId: 'catfolk',
    racialGroup: 'group3_catfolk_lizardfolk',
    cutoutAnatomyFeature: 'cinched_feline_tailport_waistband',
    name: '沙海灯笼裤',
    nameEn: 'Catfolk Sandsea Gauze Tailport Trousers',
    lore: '猫族沙海商队常穿的透气双层细纱束脚裤，后腰开设抽绳护毛尾孔，腾跃翻滚时轻盈凉爽毫无束缚。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'neutral_steppe_nomad_khanate',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c11_wdb_catfolk_sandrunner',
    biomeTags: ['arid_dune_oasis', 'sunbaked_bazaar'],
    cultureTags: ['catfolk', 'sandsea_caravan'],
    defaultPrimaryDyeId: 'dye_ecru_sand_gauze',
    defaultSecondaryDyeId: 'dye_turquoise_oasis_cuff',
    defaultPrimaryHex: 0xd8ceb6,
    defaultSecondaryHex: 0x3a949c,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    incompatibleTags: ['heavy_greaves_skirt'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'catfolk', 'pleated_skirt_hem'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.132,
    boundsHalfD: 0.084,
    boundsHeight: 0.36,
    declaredPrimitives: 55,
    declaredVertices: 1504,
    sculptFn: sculptCatfolkSandgauzeBloomers,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'catfolk_bloomers_drape',
      stiffness: 0.34,
      damping: 0.24,
      windScale: 0.90,
      collisionRadius: 0.14,
      maxSwingDeg: 44,
      materialFinish: 'breathable_linen_gauze',
      primaryZoneLabel: '透气轻纱裤身',
      secondaryZoneLabel: '留尾腰封束脚',
    },
  },
  {
    id: 'c11_wdb_catfolk_bellcord_agilitysash',
    raceId: 'catfolk',
    racialGroup: 'group3_catfolk_lizardfolk',
    cutoutAnatomyFeature: 'high_tail_arch_braided_cord',
    name: '编绳铜铃腰',
    nameEn: 'Catfolk Braided Bellcord Agility Sash',
    lore: '猫族信使缠绕腰际的彩线编结腰绳，配有可一键扣紧静音的黄铜方铃与零钱软囊，高处走梁平衡利落。',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.033,
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_catfolk_sandrunner',
    biomeTags: ['coastal_freeport', 'rooftop_market'],
    cultureTags: ['catfolk', 'courier_guild'],
    defaultPrimaryDyeId: 'dye_turquoise_braided_cord',
    defaultSecondaryDyeId: 'dye_amber_tassel_knot',
    defaultPrimaryHex: 0x388f96,
    defaultSecondaryHex: 0xd6902a,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'pelvis'],
    incompatibleTags: ['oversized_siege_belt'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'catfolk', 'scarf_sash'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.099,
    boundsHalfD: 0.088,
    boundsHeight: 0.286,
    declaredPrimitives: 45,
    declaredVertices: 888,
    sculptFn: sculptCatfolkBellcordAgilitysash,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'pelvis_back',
      clothZone: 'catfolk_bellcord_tails',
      stiffness: 0.36,
      damping: 0.25,
      windScale: 0.90,
      collisionRadius: 0.12,
      maxSwingDeg: 44,
      materialFinish: 'braided_silk_cord',
      primaryZoneLabel: '彩线编结主绳',
      secondaryZoneLabel: '静音铃囊垂结',
    },
  },
  {
    id: 'c11_wdb_catfolk_softsole_nightboots',
    raceId: 'catfolk',
    racialGroup: 'group3_catfolk_lizardfolk',
    cutoutAnatomyFeature: 'digitigrade_pawpad_split_toe',
    name: '软底无声靴',
    nameEn: 'Catfolk Soft-Pad Silent Nightstalk Boots',
    lore: '贴合猫族肉垫足弓的麂皮分趾软底短靴，脚掌嵌入厚实吸音毛毡，纵身跃上瓦脊与石栏亦悄然无声。',
    slot: 'footwear_shoes',
    shellLayer: 1,
    shellOffsetMeters: 0.014,
    polityId: 'concord_emerald_bough',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_catfolk_sandrunner',
    biomeTags: ['temperate_forest', 'rooftop_market'],
    cultureTags: ['catfolk', 'night_scout'],
    defaultPrimaryDyeId: 'dye_walnut_suede_boot',
    defaultSecondaryDyeId: 'dye_charcoal_felt_pad',
    defaultPrimaryHex: 0x5c402c,
    defaultSecondaryHex: 0x3e424c,
    bodyMask: ['FOOT_L', 'FOOT_R'],
    preserveMask: ['THIGH_L', 'THIGH_R'],
    requiredBones: ['shin.L', 'shin.R', 'foot.L', 'foot.R'],
    incompatibleTags: ['sabaton_full_greaves'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'catfolk', 'pleated_skirt_hem'],
    voxelSizeMeters: 0.023,
    boundsHalfW: 0.161,
    boundsHalfD: 0.092,
    boundsHeight: 0.299,
    declaredPrimitives: 56,
    declaredVertices: 1260,
    sculptFn: sculptCatfolkSoftsoleNightboots,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'catfolk_nightboots_anklet',
      stiffness: 0.56,
      damping: 0.34,
      windScale: 0.45,
      collisionRadius: 0.11,
      maxSwingDeg: 22,
      materialFinish: 'brushed_suede_felt',
      primaryZoneLabel: '麂皮分趾鞋面',
      secondaryZoneLabel: '吸音毛毡软底',
    },
  },
  {
    id: 'c11_wdb_lizardfolk_reedweave_raincape',
    raceId: 'lizardfolk',
    racialGroup: 'group3_catfolk_lizardfolk',
    cutoutAnatomyFeature: 'wide_reptile_tail_arch_raincape',
    name: '苇编防雨披',
    nameEn: 'Lizardfolk Reedweave Marsh Rain Mantle',
    lore: '蜥蜴人湿地猎手以油浸苦苇细密编织的防雨蓑披，后摆分叉让开宽厚鳞尾，暴雨潜伏苇丛滴水不沾。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.060,
    polityId: 'neutral_mistfen_apothecary_coven',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c11_wdb_lizardfolk_marshcraft',
    biomeTags: ['mistfen_wetland', 'tidal_mangrove'],
    cultureTags: ['lizardfolk', 'marsh_hunter'],
    defaultPrimaryDyeId: 'dye_moss_oiled_reed',
    defaultSecondaryDyeId: 'dye_oatmeal_sedge_tier',
    defaultPrimaryHex: 0x526e3e,
    defaultSecondaryHex: 0xc2b698,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'lizardfolk', 'traveler_cloak'],
    voxelSizeMeters: 0.027,
    boundsHalfW: 0.203,
    boundsHalfD: 0.121,
    boundsHeight: 0.54,
    declaredPrimitives: 59,
    declaredVertices: 1348,
    sculptFn: sculptLizardfolkReedweaveRaincape,
    clothSpec: {
      partArchetype: 'traveler_cloak',
      anchorBone: 'clavicle_bridge',
      clothZone: 'lizardfolk_reed_raincape',
      stiffness: 0.54,
      damping: 0.34,
      windScale: 0.76,
      collisionRadius: 0.16,
      maxSwingDeg: 36,
      materialFinish: 'oiled_marsh_reed',
      primaryZoneLabel: '苦苇防雨主蓑',
      secondaryZoneLabel: '分层导水苇檐',
    },
  },
  {
    id: 'c11_wdb_lizardfolk_bonebead_ritualkilt',
    raceId: 'lizardfolk',
    racialGroup: 'group3_catfolk_lizardfolk',
    cutoutAnatomyFeature: 'high_swimming_tail_arch_kilt',
    name: '骨珠祭祀裙',
    nameEn: 'Lizardfolk Marsh Bone-Bead Ritual Kilt',
    lore: '蜥蜴人潮汐祭司围系的麻葛片裙，串缀打磨沼鱼骨珠与青玉方片，后幅高拱敞口方便粗尾涉水划行。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'neutral_mistfen_apothecary_coven',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_lizardfolk_marshcraft',
    biomeTags: ['mistfen_wetland', 'river_delta'],
    cultureTags: ['lizardfolk', 'tidal_shaman'],
    defaultPrimaryDyeId: 'dye_forest_marsh_hemp',
    defaultSecondaryDyeId: 'dye_seafoam_jade_trim',
    defaultPrimaryHex: 0x2f5a3e,
    defaultSecondaryHex: 0x7cb8a6,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: ['heavy_greaves_skirt'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'lizardfolk', 'pleated_skirt_hem'],
    voxelSizeMeters: 0.025,
    boundsHalfW: 0.138,
    boundsHalfD: 0.1,
    boundsHeight: 0.4,
    declaredPrimitives: 40,
    declaredVertices: 1112,
    sculptFn: sculptLizardfolkBonebeadRitualkilt,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'lizardfolk_ritualkilt_panels',
      stiffness: 0.46,
      damping: 0.30,
      windScale: 0.80,
      collisionRadius: 0.15,
      maxSwingDeg: 40,
      materialFinish: 'woven_marsh_hemp',
      primaryZoneLabel: '麻葛祭祀片裙',
      secondaryZoneLabel: '涉水留尾拱边',
    },
  },
  {
    id: 'c11_wdb_lizardfolk_fishskin_jerkin',
    raceId: 'lizardfolk',
    racialGroup: 'group3_catfolk_lizardfolk',
    cutoutAnatomyFeature: 'open_dorsal_crest_spine_channel',
    name: '鱼皮防水衣',
    nameEn: 'Lizardfolk Tanned Fishskin Waterproof Jerkin',
    lore: '以韧性大泽鲟鱼皮鞣制拼接的蜥蜴人无袖短甲衣，背部留有背棘通风纵槽，入水捕猎轻便且干爽极快。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    polityId: 'neutral_mistfen_apothecary_coven',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c11_wdb_lizardfolk_marshcraft',
    biomeTags: ['mistfen_wetland', 'lake_shallows'],
    cultureTags: ['lizardfolk', 'marsh_hunter'],
    defaultPrimaryDyeId: 'dye_slate_blue_sturgeon_skin',
    defaultSecondaryDyeId: 'dye_sage_reed_lacing',
    defaultPrimaryHex: 0x496178,
    defaultSecondaryHex: 0x79916d,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN'],
    preserveMask: ['NECK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine'],
    incompatibleTags: ['full_plate_cuirass'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'lizardfolk', 'split_robe_tail'],
    voxelSizeMeters: 0.018,
    boundsHalfW: 0.099,
    boundsHalfD: 0.072,
    boundsHeight: 0.324,
    declaredPrimitives: 63,
    declaredVertices: 1564,
    sculptFn: sculptLizardfolkFishskinJerkin,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'spine_upper',
      clothZone: 'lizardfolk_fishskin_tassets',
      stiffness: 0.55,
      damping: 0.34,
      windScale: 0.65,
      collisionRadius: 0.14,
      maxSwingDeg: 32,
      materialFinish: 'tanned_fishskin_leather',
      primaryZoneLabel: '鲟鱼皮束胸主衣',
      secondaryZoneLabel: '留棘纵槽绑带',
    },
  },
  {
    id: 'c11_wdb_lizardfolk_plumevine_hunthat',
    raceId: 'lizardfolk',
    racialGroup: 'group3_catfolk_lizardfolk',
    cutoutAnatomyFeature: 'forward_reptile_snout_visor_tilt',
    name: '羽冠藤猎帽',
    nameEn: 'Lizardfolk Plume-Crested Vine Hunter Hat',
    lore: '蜥蜴人林泽哨兵佩戴的青藤交织宽顶猎帽，帽冠插有翠色涉禽硬羽，帽口前倾贴合吻部遮挡水泽眩光。',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    polityId: 'concord_emerald_bough',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_lizardfolk_marshcraft',
    biomeTags: ['mistfen_wetland', 'rainforest_canopy'],
    cultureTags: ['lizardfolk', 'marsh_sentinel'],
    defaultPrimaryDyeId: 'dye_emerald_vine_weave',
    defaultSecondaryDyeId: 'dye_honey_heron_plume',
    defaultPrimaryHex: 0x2c7854,
    defaultSecondaryHex: 0xd89f38,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['closed_visored_greathelm'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'lizardfolk', 'scarf_sash'],
    voxelSizeMeters: 0.023,
    boundsHalfW: 0.103,
    boundsHalfD: 0.149,
    boundsHeight: 0.368,
    declaredPrimitives: 44,
    declaredVertices: 1024,
    sculptFn: sculptLizardfolkPlumevineHunthat,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'head_crown',
      clothZone: 'lizardfolk_hunthat_plume',
      stiffness: 0.44,
      damping: 0.28,
      windScale: 0.86,
      collisionRadius: 0.12,
      maxSwingDeg: 38,
      materialFinish: 'woven_rattan_plume',
      primaryZoneLabel: '青藤编织帽冠',
      secondaryZoneLabel: '涉禽翠羽前檐',
    },
  },

  // --------------------------------------------------------------------------
  // Group 4 (12 items): Clifferry Folk, Lampborn, Ridgeborn & Woodland Giant
  // --------------------------------------------------------------------------
  {
    id: 'c11_wdb_clifferry_windsail_stole',
    raceId: 'clifferry_folk',
    racialGroup: 'group4_clifferry_lampborn_giants',
    cutoutAnatomyFeature: 'lean_clavicle_windstreamer_split',
    name: '风帆长披帛',
    nameEn: 'Clifferry Folk Windsail Long Stole',
    lore: '崖渡人高空索桥领航员披挂的双幅帆麻长披帛，肩扣青纹银风向标扣针，山风鼓荡时可借衣摆观测气流。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.066,
    polityId: 'neutral_astral_monastic_order',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_wdb_clifferry_skybridge',
    biomeTags: ['alpine_cliff_span', 'cloudsea_monastery'],
    cultureTags: ['clifferry_folk', 'skybridge_navigator'],
    defaultPrimaryDyeId: 'dye_slate_blue_sail_linen',
    defaultSecondaryDyeId: 'dye_ivory_cloud_border',
    defaultPrimaryHex: 0x486280,
    defaultSecondaryHex: 0xe7e2d4,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'clifferry_folk', 'long_cape'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.195,
    boundsHalfD: 0.117,
    boundsHeight: 0.52,
    declaredPrimitives: 58,
    declaredVertices: 1308,
    sculptFn: sculptClifferryWindsailStole,
    clothSpec: {
      partArchetype: 'long_cape',
      anchorBone: 'clavicle_bridge',
      clothZone: 'clifferry_windsail_streamers',
      stiffness: 0.32,
      damping: 0.24,
      windScale: 0.96,
      collisionRadius: 0.16,
      maxSwingDeg: 50,
      materialFinish: 'highwind_sail_linen',
      primaryZoneLabel: '双幅帆麻披帛',
      secondaryZoneLabel: '观风流云滚边',
    },
  },
  {
    id: 'c11_wdb_clifferry_cloudknot_tunic',
    raceId: 'clifferry_folk',
    racialGroup: 'group4_clifferry_lampborn_giants',
    cutoutAnatomyFeature: 'snagfree_slim_ropework_cuffs',
    name: '云崖窄袖衣',
    nameEn: 'Clifferry Folk Cloudcliff Knot-Button Tunic',
    lore: '崖渡人修道旅者常穿的密织云纹立领短衣，前胸排布七枚防勾挂绳结盘扣，窄袖束腕攀索利落干脆。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'neutral_astral_monastic_order',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_clifferry_skybridge',
    biomeTags: ['alpine_cliff_span', 'cloudsea_monastery'],
    cultureTags: ['clifferry_folk', 'cliff_wayfarer'],
    defaultPrimaryDyeId: 'dye_indigo_cloud_twill',
    defaultSecondaryDyeId: 'dye_pearl_knot_frogs',
    defaultPrimaryHex: 0x304274,
    defaultSecondaryHex: 0xe3e8ef,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: ['full_plate_cuirass'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'clifferry_folk', 'split_robe_tail'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.132,
    boundsHalfD: 0.096,
    boundsHeight: 0.432,
    declaredPrimitives: 75,
    declaredVertices: 1716,
    sculptFn: sculptClifferryCloudknotTunic,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'spine_upper',
      clothZone: 'clifferry_cloudknot_hem',
      stiffness: 0.46,
      damping: 0.30,
      windScale: 0.78,
      collisionRadius: 0.14,
      maxSwingDeg: 36,
      materialFinish: 'dense_cloudweave_cotton',
      primaryZoneLabel: '云纹密织短衣',
      secondaryZoneLabel: '盘扣束腕立领',
    },
  },
  {
    id: 'c11_wdb_clifferry_astrolabe_crest',
    raceId: 'clifferry_folk',
    racialGroup: 'group4_clifferry_lampborn_giants',
    cutoutAnatomyFeature: 'tapered_clifferry_ear_recesses',
    name: '观星束发冠',
    nameEn: 'Clifferry Folk Brass Astrolabe Hair Crest',
    lore: '崖渡人观星师束发所用的镂空黄铜刻度发冠，两侧留出瘦长耳廓凹位，冠后垂下靛青丝绦随风轻扬。',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.022,
    polityId: 'neutral_astral_monastic_order',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_wdb_clifferry_skybridge',
    biomeTags: ['alpine_cliff_span', 'starwatch_peak'],
    cultureTags: ['clifferry_folk', 'astral_cartographer'],
    defaultPrimaryDyeId: 'dye_cobalt_astral_ribbon',
    defaultSecondaryDyeId: 'dye_gold_degree_filigree',
    defaultPrimaryHex: 0x294b86,
    defaultSecondaryHex: 0xdca83c,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['closed_visored_greathelm'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'clifferry_folk', 'hair_cluster'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.099,
    boundsHalfD: 0.11,
    boundsHeight: 0.308,
    declaredPrimitives: 49,
    declaredVertices: 1024,
    sculptFn: sculptClifferryAstrolabeCrest,
    clothSpec: {
      partArchetype: 'hair_cluster',
      anchorBone: 'head_crown',
      clothZone: 'clifferry_astrolabe_ribbons',
      stiffness: 0.38,
      damping: 0.26,
      windScale: 0.90,
      collisionRadius: 0.11,
      maxSwingDeg: 42,
      materialFinish: 'polished_brass_silk',
      primaryZoneLabel: '束发冠座丝带',
      secondaryZoneLabel: '观星刻度垂绦',
    },
  },
  {
    id: 'c11_wdb_clifferry_highwind_visorwrap',
    raceId: 'clifferry_folk',
    racialGroup: 'group4_clifferry_lampborn_giants',
    cutoutAnatomyFeature: 'high_bridge_antiglare_brow_fit',
    name: '高空护目巾',
    nameEn: 'Clifferry Folk Highwind Crystal Visorwrap',
    lore: '崖渡人横渡罡风峡谷时佩系的软革护目面巾，眉骨嵌有茶晶防眩方片，脑后双带交叠稳固不惧疾风。',
    slot: 'face_accessory',
    shellLayer: 3,
    shellOffsetMeters: 0.032,
    polityId: 'neutral_clockwork_relic_expedition',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_clifferry_skybridge',
    biomeTags: ['alpine_cliff_span', 'gale_canyon'],
    cultureTags: ['clifferry_folk', 'skybridge_navigator'],
    defaultPrimaryDyeId: 'dye_oxhide_wind_leather',
    defaultSecondaryDyeId: 'dye_slate_blue_tie_strap',
    defaultPrimaryHex: 0x764c33,
    defaultSecondaryHex: 0x4c627d,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['closed_visored_greathelm'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'clifferry_folk', 'scarf_sash'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.099,
    boundsHalfD: 0.077,
    boundsHeight: 0.286,
    declaredPrimitives: 39,
    declaredVertices: 744,
    sculptFn: sculptClifferryHighwindVisorwrap,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'neck_base',
      clothZone: 'clifferry_visorwrap_tails',
      stiffness: 0.46,
      damping: 0.30,
      windScale: 0.84,
      collisionRadius: 0.10,
      maxSwingDeg: 36,
      materialFinish: 'supple_wind_leather',
      primaryZoneLabel: '防风软革护框',
      secondaryZoneLabel: '脑后交叠系带',
    },
  },
  {
    id: 'c11_wdb_lampborn_warmglow_silkshawl',
    raceId: 'lampborn',
    racialGroup: 'group4_clifferry_lampborn_giants',
    cutoutAnatomyFeature: 'translucent_clavicle_glow_vent',
    name: '暖光丝绸帔',
    nameEn: 'Lampborn Warmglow Silk Mantle Shawl',
    lore: '灯裔织工以透光琥珀蚕丝纺就的柔顺云肩长帔，领口嵌有导光琉璃扁扣，映衬灯裔体表暖芒温润清雅。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.056,
    polityId: 'kingdom_morningstar',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_wdb_lampborn_lumensilk',
    biomeTags: ['lantern_sanctuary', 'capital_terrace'],
    cultureTags: ['lampborn', 'lantern_vigil'],
    defaultPrimaryDyeId: 'dye_amber_warmglow_silk',
    defaultSecondaryDyeId: 'dye_ivory_lumen_cloudcollar',
    defaultPrimaryHex: 0xd69028,
    defaultSecondaryHex: 0xeae4d3,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'lampborn', 'long_cape'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.195,
    boundsHalfD: 0.117,
    boundsHeight: 0.52,
    declaredPrimitives: 70,
    declaredVertices: 1520,
    sculptFn: sculptLampbornWarmglowSilkshawl,
    clothSpec: {
      partArchetype: 'long_cape',
      anchorBone: 'clavicle_bridge',
      clothZone: 'lampborn_warmglow_shawl',
      stiffness: 0.34,
      damping: 0.25,
      windScale: 0.92,
      collisionRadius: 0.15,
      maxSwingDeg: 46,
      materialFinish: 'translucent_lumen_silk',
      primaryZoneLabel: '琥珀透光丝帔',
      secondaryZoneLabel: '月白云肩滚边',
    },
  },
  {
    id: 'c11_wdb_lampborn_dawnstar_ritualskirt',
    raceId: 'lampborn',
    racialGroup: 'group4_clifferry_lampborn_giants',
    cutoutAnatomyFeature: 'mica_light_vented_pleat_panels',
    name: '晨星祭礼裙',
    nameEn: 'Lampborn Goldfilament Dawnstar Ritual Skirt',
    lore: '灯裔守夜祭礼穿戴的垂坠金缕层叠长裙，裙幅间镶嵌细小折光云母方片，缓步巡灯时宛若流萤萦绕。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'kingdom_morningstar',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_wdb_lampborn_lumensilk',
    biomeTags: ['lantern_sanctuary', 'starlit_cloister'],
    cultureTags: ['lampborn', 'lantern_vigil'],
    defaultPrimaryDyeId: 'dye_pearl_dawnstar_silk',
    defaultSecondaryDyeId: 'dye_gold_filament_tier',
    defaultPrimaryHex: 0xe3e8ef,
    defaultSecondaryHex: 0xdca93c,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: ['heavy_greaves_skirt'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'lampborn', 'pleated_skirt_hem'],
    voxelSizeMeters: 0.025,
    boundsHalfW: 0.138,
    boundsHalfD: 0.1,
    boundsHeight: 0.4,
    declaredPrimitives: 36,
    declaredVertices: 1028,
    sculptFn: sculptLampbornDawnstarRitualskirt,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'lampborn_dawnstar_skirt',
      stiffness: 0.38,
      damping: 0.27,
      windScale: 0.88,
      collisionRadius: 0.15,
      maxSwingDeg: 44,
      materialFinish: 'translucent_lumen_silk',
      primaryZoneLabel: '层叠晨星裙幅',
      secondaryZoneLabel: '金缕折光腰摆',
    },
  },
  {
    id: 'c11_wdb_lampborn_glazelantern_sash',
    raceId: 'lampborn',
    racialGroup: 'group4_clifferry_lampborn_giants',
    cutoutAnatomyFeature: 'hip_lantern_cradle_suspension',
    name: '琉璃提灯绶',
    nameEn: 'Lampborn Glazed-Lantern Waist Cord Sash',
    lore: '灯裔引路人束于腰侧的编金丝绒宽绶带，右侧悬扣一枚八角防风小琉璃灯匣，夜途行走火种长明不灭。',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.035,
    polityId: 'neutral_astral_monastic_order',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_lampborn_lumensilk',
    biomeTags: ['lantern_sanctuary', 'pilgrim_causeway'],
    cultureTags: ['lampborn', 'wayfinder_order'],
    defaultPrimaryDyeId: 'dye_cobalt_vigil_velvet',
    defaultSecondaryDyeId: 'dye_honey_lumen_cord',
    defaultPrimaryHex: 0x2a4c86,
    defaultSecondaryHex: 0xd9a03a,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'pelvis'],
    incompatibleTags: ['oversized_siege_belt'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'lampborn', 'scarf_sash'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.12,
    boundsHalfD: 0.096,
    boundsHeight: 0.312,
    declaredPrimitives: 46,
    declaredVertices: 952,
    sculptFn: sculptLampbornGlazelanternSash,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'pelvis_back',
      clothZone: 'lampborn_lantern_sash_tail',
      stiffness: 0.42,
      damping: 0.28,
      windScale: 0.84,
      collisionRadius: 0.13,
      maxSwingDeg: 40,
      materialFinish: 'velvet_gold_cord',
      primaryZoneLabel: '丝绒编金宽绶',
      secondaryZoneLabel: '护灯垂穗流苏',
    },
  },
  {
    id: 'c11_wdb_lampborn_moonveil_mitre',
    raceId: 'lampborn',
    racialGroup: 'group4_clifferry_lampborn_giants',
    cutoutAnatomyFeature: 'open_crown_halo_heat_skylight',
    name: '月白垂纱冠',
    nameEn: 'Lampborn Moonwhite Draped Veil Tall Crown',
    lore: '灯裔司礼官佩戴的月白折角高顶纱冠，冠顶留有散热透光方窗，后垂双幅薄纱柔化冠顶溢出的辉光。',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    polityId: 'neutral_astral_monastic_order',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_wdb_lampborn_lumensilk',
    biomeTags: ['lantern_sanctuary', 'starlit_cloister'],
    cultureTags: ['lampborn', 'lantern_vigil'],
    defaultPrimaryDyeId: 'dye_ivory_moonwhite_gauze',
    defaultSecondaryDyeId: 'dye_champagne_halo_veil',
    defaultPrimaryHex: 0xe8e3d4,
    defaultSecondaryHex: 0xe1cfa2,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['closed_visored_greathelm'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'lampborn', 'scarf_sash'],
    voxelSizeMeters: 0.023,
    boundsHalfW: 0.103,
    boundsHalfD: 0.115,
    boundsHeight: 0.368,
    declaredPrimitives: 44,
    declaredVertices: 920,
    sculptFn: sculptLampbornMoonveilMitre,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'head_crown',
      clothZone: 'lampborn_moonveil_drape',
      stiffness: 0.34,
      damping: 0.24,
      windScale: 0.93,
      collisionRadius: 0.12,
      maxSwingDeg: 46,
      materialFinish: 'translucent_lumen_silk',
      primaryZoneLabel: '折角透光高冠',
      secondaryZoneLabel: '月白后垂双纱',
    },
  },
  {
    id: 'c11_wdb_ridgeborn_snowpeak_furmantle',
    raceId: 'ridgeborn',
    racialGroup: 'group4_clifferry_lampborn_giants',
    cutoutAnatomyFeature: 'giantkin_broad_clavicle_gusset',
    name: '雪岭毛皮披',
    nameEn: 'Ridgeborn Snowpeak Heavy Pelt Mantle',
    lore: '山岭巨裔猎人披挂的宽幅岩羊厚毛皮大氅，领肩按魁梧肩宽做加阔插片剪裁，风雪宿营可裹覆全身。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.070,
    polityId: 'marches_ironthorn',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_ridgeborn_highpeak',
    biomeTags: ['alpine_glacier', 'subarctic_ridge'],
    cultureTags: ['ridgeborn', 'snowpeak_clan'],
    defaultPrimaryDyeId: 'dye_ash_craggoat_pelt',
    defaultSecondaryDyeId: 'dye_ivory_frostfur_collar',
    defaultPrimaryHex: 0x767c86,
    defaultSecondaryHex: 0xe6e1d3,
    bodyMask: ['BACK', 'CHEST', 'NECK'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'ridgeborn', 'traveler_cloak'],
    voxelSizeMeters: 0.033,
    boundsHalfW: 0.281,
    boundsHalfD: 0.148,
    boundsHeight: 0.693,
    declaredPrimitives: 72,
    declaredVertices: 1488,
    sculptFn: sculptRidgebornSnowpeakFurmantle,
    clothSpec: {
      partArchetype: 'traveler_cloak',
      anchorBone: 'clavicle_bridge',
      clothZone: 'ridgeborn_furmantle_drape',
      stiffness: 0.58,
      damping: 0.36,
      windScale: 0.68,
      collisionRadius: 0.20,
      maxSwingDeg: 34,
      materialFinish: 'heavy_alpine_pelt',
      primaryZoneLabel: '岩羊厚毛主氅',
      secondaryZoneLabel: '加阔防雪毛领',
    },
  },
  {
    id: 'c11_wdb_ridgeborn_peakcrest_girdle',
    raceId: 'ridgeborn',
    racialGroup: 'group4_clifferry_lampborn_giants',
    cutoutAnatomyFeature: 'giantkin_deep_lumbar_support_arch',
    name: '雪峰宽腰带',
    nameEn: 'Ridgeborn Snowcrest Totem Broad Girdle',
    lore: '山岭巨裔武士束腹护腰的三层厚牛革宽腰带，正面铆接锻铁雪峰图腾方牌，负重攀岩时稳固支撑腰背。',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.038,
    polityId: 'marches_ironthorn',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_ridgeborn_highpeak',
    biomeTags: ['alpine_glacier', 'ironthorn_pass'],
    cultureTags: ['ridgeborn', 'snowpeak_clan'],
    defaultPrimaryDyeId: 'dye_oxhide_mountain_leather',
    defaultSecondaryDyeId: 'dye_silver_frost_stitching',
    defaultPrimaryHex: 0x764c32,
    defaultSecondaryHex: 0xb9c3d0,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'pelvis'],
    incompatibleTags: ['oversized_siege_belt'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'ridgeborn', 'scarf_sash'],
    voxelSizeMeters: 0.03,
    boundsHalfW: 0.135,
    boundsHalfD: 0.12,
    boundsHeight: 0.39,
    declaredPrimitives: 48,
    declaredVertices: 904,
    sculptFn: sculptRidgebornPeakcrestGirdle,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'pelvis_back',
      clothZone: 'ridgeborn_girdle_tassets',
      stiffness: 0.64,
      damping: 0.38,
      windScale: 0.54,
      collisionRadius: 0.16,
      maxSwingDeg: 28,
      materialFinish: 'triple_oxhide_harness',
      primaryZoneLabel: '三层厚革护腰',
      secondaryZoneLabel: '图腾垂挂皮片',
    },
  },
  {
    id: 'c11_wdb_woodgiant_mossweave_tunic',
    raceId: 'woodland_giant',
    racialGroup: 'group4_clifferry_lampborn_giants',
    cutoutAnatomyFeature: 'long_reach_underarm_pleat_gussets',
    name: '古林苔纹袍',
    nameEn: 'Woodland Giant Mossweave Barkcloth Robe',
    lore: '林地巨人以捶软古树韧皮与绒苔混纺的宽袖长袍，腋下设活褶三角插片，舒展长臂劳作时透气又耐穿。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.030,
    polityId: 'concord_emerald_bough',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_wdb_woodgiant_eldergrove',
    biomeTags: ['ancient_redwood_grove', 'mossy_valley'],
    cultureTags: ['woodland_giant', 'eldergrove_wardens'],
    defaultPrimaryDyeId: 'dye_bark_bast_cloth',
    defaultSecondaryDyeId: 'dye_moss_velvet_gusset',
    defaultPrimaryHex: 0x4f3d30,
    defaultSecondaryHex: 0x567340,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: ['full_plate_cuirass'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'woodland_giant', 'split_robe_tail'],
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.208,
    boundsHalfD: 0.128,
    boundsHeight: 0.512,
    declaredPrimitives: 64,
    declaredVertices: 1648,
    sculptFn: sculptWoodgiantMossweaveTunic,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'spine_upper',
      clothZone: 'woodgiant_mossweave_hem',
      stiffness: 0.50,
      damping: 0.32,
      windScale: 0.72,
      collisionRadius: 0.18,
      maxSwingDeg: 34,
      materialFinish: 'softened_barkcloth_moss',
      primaryZoneLabel: '韧皮混纺宽袍',
      secondaryZoneLabel: '绒苔活褶插片',
    },
  },
  {
    id: 'c11_wdb_woodgiant_vineblossom_cape',
    raceId: 'woodland_giant',
    racialGroup: 'group4_clifferry_lampborn_giants',
    cutoutAnatomyFeature: 'broad_timber_shoulder_saddle_cut',
    name: '藤花肩披风',
    nameEn: 'Woodland Giant Ancient-Vine Blossom Mantle',
    lore: '林地巨人春祭披戴的青葛藤纹披风，肩头镶嵌琥珀木雕花扣与嫩叶流苏，行于密林间与树影浑然一体。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.068,
    polityId: 'concord_emerald_bough',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_wdb_woodgiant_eldergrove',
    biomeTags: ['ancient_redwood_grove', 'canopy_sanctuary'],
    cultureTags: ['woodland_giant', 'eldergrove_wardens'],
    defaultPrimaryDyeId: 'dye_forest_kudzu_mantle',
    defaultSecondaryDyeId: 'dye_sage_blossom_border',
    defaultPrimaryHex: 0x2f5b3c,
    defaultSecondaryHex: 0x7c9470,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c11_17race_b', 'route_c_v2', 'woodland_giant', 'long_cape'],
    voxelSizeMeters: 0.033,
    boundsHalfW: 0.281,
    boundsHalfD: 0.148,
    boundsHeight: 0.66,
    declaredPrimitives: 69,
    declaredVertices: 1560,
    sculptFn: sculptWoodgiantVineblossomCape,
    clothSpec: {
      partArchetype: 'long_cape',
      anchorBone: 'clavicle_bridge',
      clothZone: 'woodgiant_vineblossom_cape',
      stiffness: 0.46,
      damping: 0.30,
      windScale: 0.80,
      collisionRadius: 0.19,
      maxSwingDeg: 40,
      materialFinish: 'woven_vine_barkcloth',
      primaryZoneLabel: '青葛藤纹披幅',
      secondaryZoneLabel: '嫩叶流苏肩边',
    },
  },
]);
