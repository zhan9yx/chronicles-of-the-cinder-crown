/**
 * @file src/content/packs/wardrobe/c5AdventurerGarments.js
 * Round C5-10 / Resculpt Wave R2-04a V2 expansion: 14 high-frequency everyday & adventurer
 * layered micro-voxel garments (2 per FASHION_SLOT across all 7 slots, `0.018-0.026m`),
 * bringing `pack_c2_wardrobe_fashion_dyes` to 35 balanced V2-sculpted garments (`650..2400v`).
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
  GarmentMicroVoxelGrid,
} from './garmentVoxelMesher.js';

const HW_AGED_BRASS = 0xc69846;
const HW_ROYAL_GOLD = 0xd9ad4e;
const HW_STERLING_SILVER = 0xd3dbe6;
const HW_DARK_IRON = 0x454c57;
const HW_WHITE_PLUME = 0xf1eee6;
const HW_OPTIC_GLASS = 0x99e6f2;
const HW_AMBER_LANTERN = 0xf59e0b;
const HW_EMERALD_VIAL = 0x52b788;
const HW_RUBY_VIAL = 0xd64545;
const HW_SADDLE_FIXED = 0x4a3222;
const HW_PARCHMENT_SCROLL = 0xf2e8cf;

/* ============================================================================
 * 1. headwear_hat (+2, 0.022m)
 * ========================================================================== */

function sculptPleatedLinenTravelerHood() {
  const g = new GarmentMicroVoxelGrid(18, 15, 20, 0.022);
  // Draped shoulder gorget mantle (`y = 0..1`, y=1 wallThick=3 bridges 6-connected into neck rx=5)
  g.octagonalShellBand(9, 10, 0, 0, 7, 7, 2, CH_PRIMARY, SHADE_DARK);
  g.embroideredPipingRing(9, 10, 0, 7, 7, CH_SECONDARY);
  g.octagonalShellBand(9, 10, 1, 1, 7, 7, 3, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(9, 10, 2, 3, 5, 5, 0, CH_SECONDARY, SHADE_BASE);
  // Cowl hood (`y = 4..11`, occluded rear dome with carved front face aperture) + 1-voxel liripipe tail
  g.octagonalShellBand(9, 9, 4, 10, 5, 5, 0, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(9, 8, 11, 12, 4, 4, 0, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.box(7, 5, 9, 11, 10, 16, CH_EMPTY);
  g.box(6, 10, 12, 12, 10, 13, CH_SECONDARY, SHADE_LIGHT);
  g.sculptThinMembrane(
    { x: 8, y: 11, z: 4 },
    { x: 10, y: 11, z: 4 },
    { x: 9, y: 5, z: 2 },
    { thickness: 1, steps: 10, channel: CH_PRIMARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BASE }
  );
  g.buckleClaspZ(9, 2, 15, 1, HW_AGED_BRASS, HW_ROYAL_GOLD);
  return g;
}

function sculptPlumedFeltTricornHat() {
  const g = new GarmentMicroVoxelGrid(20, 14, 22, 0.022);
  g.octagonalShellBand(10, 11, 0, 1, 5, 5, 1, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(10, 11, 2, 4, 5, 5, 0, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 11, 5, 5, 4, 4, 0, CH_PRIMARY, SHADE_HIGHLIGHT);
  // Three 1-voxel-thin upturned triangular brim walls (`sculptThinMembrane`)
  g.sculptThinMembrane(
    { x: 3, y: 2, z: 6 },
    { x: 10, y: 2, z: 18 },
    { x: 6, y: 6, z: 12 },
    { thickness: 1, steps: 16, channel: CH_PRIMARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  g.sculptThinMembrane(
    { x: 17, y: 2, z: 6 },
    { x: 10, y: 2, z: 18 },
    { x: 14, y: 6, z: 12 },
    { thickness: 1, steps: 16, channel: CH_PRIMARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  g.box(4, 2, 5, 16, 5, 5, CH_PRIMARY, SHADE_DEEP);
  g.box(4, 5, 5, 16, 5, 5, CH_SECONDARY, SHADE_HIGHLIGHT);
  // Brass cockade buckle on right fold + 1-voxel sweeping white plume (`sculptThinMembrane`)
  g.box(15, 3, 11, 16, 5, 13, CH_FIXED, HW_AGED_BRASS);
  g.sculptThinMembrane(
    { x: 16, y: 5, z: 12 },
    { x: 17, y: 11, z: 5 },
    { x: 15, y: 8, z: 7 },
    { thickness: 1, steps: 14, channel: CH_FIXED, shade: HW_WHITE_PLUME, edgeChannel: CH_FIXED, edgeShade: HW_WHITE_PLUME }
  );
  return g;
}

/* ============================================================================
 * 2. face_accessory (+2, 0.018-0.020m)
 * ========================================================================== */

function sculptBrassHalfRimSpectacles() {
  const g = new GarmentMicroVoxelGrid(20, 12, 18, 0.018);
  // Cordovan leather temple arms + rear reading strap (`z = 2..14`) with ivory silk ear cushions
  g.box(4, 5, 3, 5, 7, 14, CH_PRIMARY, SHADE_BASE);
  g.box(14, 5, 3, 15, 7, 14, CH_PRIMARY, SHADE_DARK);
  g.box(4, 5, 2, 15, 6, 3, CH_PRIMARY, SHADE_DEEP);
  g.box(4, 3, 3, 5, 5, 6, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.box(14, 3, 3, 15, 5, 6, CH_SECONDARY, SHADE_LIGHT);
  // Twin half-rim aged-brass lens cradles + optic crystal glass + brow hinges (`z = 14..16`)
  for (const lx of [5, 11]) {
    g.box(lx, 4, 14, lx + 3, 4, 16, CH_FIXED, HW_AGED_BRASS);
    g.box(lx, 5, 14, lx + 3, 8, 15, CH_FIXED, HW_OPTIC_GLASS);
    g.box(lx, 8, 14, lx + 3, 8, 15, CH_FIXED, HW_DARK_IRON);
  }
  g.box(8, 6, 14, 11, 7, 16, CH_FIXED, HW_AGED_BRASS);
  // Draped gold-brass retaining chain on right cheek (`y = 0..5`) + silk ribbon tassel on left (`y = 0..5`)
  g.box(15, 0, 11, 15, 5, 12, CH_FIXED, HW_ROYAL_GOLD);
  g.box(14, 1, 12, 15, 2, 14, CH_FIXED, HW_AGED_BRASS);
  g.sculptThinMembrane(
    { x: 4, y: 5, z: 11 },
    { x: 3, y: 0, z: 12 },
    { x: 5, y: 0, z: 13 },
    { thickness: 1, steps: 12, channel: CH_SECONDARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DARK }
  );
  return g;
}

function sculptEmbroideredDustBandana() {
  const g = new GarmentMicroVoxelGrid(18, 14, 18, 0.020);
  // Wrapped pleated cloth neck & lower-face dust kerchief (`y = 6..12`)
  g.octagonalShellBand(9, 9, 6, 10, 5, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(9, 9, 11, 12, 5, 5, 1, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.embroideredPipingRing(9, 9, 10, 5, 5, CH_SECONDARY);
  // 1-voxel thin pleated triangular front kerchief (`sculptThinMembrane`, `y = 1..7`)
  g.sculptThinMembrane(
    { x: 4, y: 7, z: 13 },
    { x: 9, y: 7, z: 14 },
    { x: 9, y: 1, z: 15 },
    {
      thickness: 1,
      steps: 16,
      styleFn: (_u, _v, _w, isEdge, _ix, iy) => ({
        channel: isEdge ? CH_SECONDARY : CH_PRIMARY,
        shadeOrHex: isEdge ? SHADE_HIGHLIGHT : (iy & 1) === 0 ? SHADE_DARK : SHADE_LIGHT,
      }),
    }
  );
  g.sculptThinMembrane(
    { x: 14, y: 7, z: 13 },
    { x: 9, y: 7, z: 14 },
    { x: 9, y: 1, z: 15 },
    {
      thickness: 1,
      steps: 16,
      styleFn: (_u, _v, _w, isEdge, _ix, iy) => ({
        channel: isEdge ? CH_SECONDARY : CH_PRIMARY,
        shadeOrHex: isEdge ? SHADE_HIGHLIGHT : (iy & 1) === 0 ? SHADE_BASE : SHADE_DEEP,
      }),
    }
  );
  // Twin rear knot tails (`sculptThinMembrane`, `y = 1..7`) + silver slide cinch ring grounded at y = 0..2
  g.sculptThinMembrane(
    { x: 7, y: 7, z: 4 },
    { x: 5, y: 1, z: 2 },
    { x: 8, y: 1, z: 3 },
    { thickness: 1, steps: 12, channel: CH_SECONDARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_HIGHLIGHT }
  );
  g.sculptThinMembrane(
    { x: 11, y: 7, z: 4 },
    { x: 10, y: 1, z: 3 },
    { x: 13, y: 1, z: 2 },
    { thickness: 1, steps: 12, channel: CH_PRIMARY, shade: SHADE_DEEP, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  g.box(8, 0, 14, 10, 2, 15, CH_FIXED, HW_STERLING_SILVER);
  g.attachFixedZ(9, 8, 3, HW_AGED_BRASS, true);
  return g;
}

/* ============================================================================
 * 3. upper_outfit (+2, 0.025m)
 * ========================================================================== */

function sculptPauldronBeltedAdventurerDoublet() {
  const g = new GarmentMicroVoxelGrid(20, 19, 15, 0.025);
  // Quilted gambeson skirt tabs (`y = 0..1`) & belted adventurer torso (`y = 2..13`, occluded core)
  g.octagonalShellBand(10, 7, 0, 0, 6, 5, 1, CH_PRIMARY, SHADE_DEEP);
  g.octagonalShellBand(10, 7, 1, 1, 6, 5, 2, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(10, 7, 2, 3, 5, 4, 0, CH_SECONDARY, SHADE_DARK);
  g.octagonalShellBand(10, 7, 4, 10, 5, 4, 0, CH_PRIMARY, SHADE_BASE);
  for (const fx of [8, 10, 12]) {
    g.box(fx, 4, 11, fx, 11, 11, CH_PRIMARY, SHADE_HIGHLIGHT);
  }
  // Layered oiled-leather shoulder capelet pauldrons (`y = 11..14`) & diagonal chest baldric
  g.octagonalShellBand(10, 7, 11, 14, 6, 4, 0, CH_SECONDARY, SHADE_BASE);
  g.octagonalShellBand(10, 7, 15, 16, 4, 3, 1, CH_SECONDARY, SHADE_LIGHT);
  g.box(9, 15, 9, 11, 16, 12, CH_EMPTY);
  g.box(2, 11, 5, 4, 14, 9, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.box(16, 11, 5, 18, 14, 9, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.box(7, 5, 11, 9, 7, 11, CH_SECONDARY, SHADE_DEEP);
  g.box(9, 8, 11, 11, 10, 11, CH_SECONDARY, SHADE_DEEP);
  g.box(11, 11, 11, 13, 13, 11, CH_SECONDARY, SHADE_DEEP);
  // Full sleeves with turned cuffs
  g.box(2, 5, 5, 4, 11, 9, CH_PRIMARY, SHADE_BASE);
  g.box(16, 5, 5, 18, 11, 9, CH_PRIMARY, SHADE_BASE);
  g.box(2, 3, 5, 4, 4, 9, CH_SECONDARY, SHADE_LIGHT);
  g.box(16, 3, 5, 18, 4, 9, CH_SECONDARY, SHADE_LIGHT);
  // Brass waist buckle, baldric clasp & dark-iron pauldron rivets
  g.buckleClaspZ(10, 2, 12, 1, HW_AGED_BRASS, HW_ROYAL_GOLD);
  g.attachFixedZ(10, 9, 12, HW_AGED_BRASS, true);
  g.setFixed(3, 14, 9, HW_DARK_IRON);
  g.setFixed(17, 14, 9, HW_DARK_IRON);
  return g;
}

function sculptInnkeeperEmbroideredApronVest() {
  const g = new GarmentMicroVoxelGrid(22, 20, 15, 0.025);
  // 1-voxel thin front wrap-around innkeeper half-apron (`sculptPleatedDrapeCurtain`, `y = 0..8`)
  g.sculptPleatedDrapeCurtain({
    cx: 11,
    y0: 0,
    y1: 8,
    topHalfW: 5,
    bottomHalfW: 6,
    topZ: 11,
    flareSteps: 1,
    dirZ: 1,
  });
  // Tailored tavern waistcoat vest (`y = 7..17`) over crisp rolled linen sleeves
  g.octagonalShellBand(11, 7, 7, 8, 6, 4, 0, CH_SECONDARY, SHADE_DARK);
  g.octagonalShellBand(11, 7, 9, 14, 6, 4, 0, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(11, 7, 15, 16, 6, 4, 0, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(11, 7, 17, 18, 4, 3, 1, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.box(10, 17, 9, 12, 18, 12, CH_EMPTY);
  g.box(3, 9, 5, 5, 16, 9, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.box(17, 9, 5, 19, 16, 9, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.box(3, 8, 5, 5, 8, 9, CH_SECONDARY, SHADE_LIGHT);
  g.box(17, 8, 5, 19, 8, 9, CH_SECONDARY, SHADE_LIGHT);
  // Brass waistcoat buttons & draped golden pocket-watch chain
  for (const by of [10, 13, 15]) {
    g.attachFixedZ(11, by, 12, HW_AGED_BRASS, true);
  }
  g.box(12, 10, 11, 14, 10, 12, CH_FIXED, HW_ROYAL_GOLD);
  return g;
}

/* ============================================================================
 * 4. lower_outfit (+2, 0.025-0.026m)
 * ========================================================================== */

function sculptBuckledKneeRidingBreeches() {
  const g = new GarmentMicroVoxelGrid(18, 22, 14, 0.026);
  for (const lx of [5, 12]) {
    g.octagonalShellBand(lx, 7, 0, 1, 3, 3, 1, CH_SECONDARY, SHADE_BASE);
    g.octagonalShellBand(lx, 7, 2, 15, 3, 3, 0, CH_PRIMARY, SHADE_BASE);
    g.box(lx, 6, 10, lx, 15, 10, CH_PRIMARY, SHADE_HIGHLIGHT);
    const innerX = lx < 9 ? lx + 2 : lx - 2;
    g.box(innerX, 4, 5, innerX, 10, 9, CH_SECONDARY, SHADE_DEEP);
    const outerX = lx < 9 ? lx - 3 : lx + 3;
    g.attachFixedZ(outerX, 1, 7, HW_AGED_BRASS, true);
    g.attachFixedZ(outerX, 2, 7, HW_AGED_BRASS, true);
  }
  g.octagonalShellBand(9, 7, 16, 19, 6, 4, 0, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(9, 7, 20, 20, 6, 4, 1, CH_SECONDARY, SHADE_DARK);
  g.buckleClaspZ(9, 19, 11, 1, HW_AGED_BRASS, HW_ROYAL_GOLD);
  return g;
}

function sculptWrappedPutteeArtisanTrousers() {
  const g = new GarmentMicroVoxelGrid(20, 19, 14, 0.026);
  for (const lx of [5, 14]) {
    // Criss-crossed puttee leg wraps (`y = 0..4`) + canvas thigh (`y = 5..12`)
    g.octagonalShellBand(lx, 7, 0, 1, 3, 3, 1, CH_SECONDARY, SHADE_LIGHT);
    g.octagonalShellBand(lx, 7, 2, 4, 3, 3, 0, CH_SECONDARY, SHADE_BASE);
    g.octagonalShellBand(lx, 7, 5, 12, 3, 3, 0, CH_PRIMARY, SHADE_BASE);
    const outerX = lx < 10 ? lx - 3 : lx + 3;
    g.box(outerX, 8, 5, outerX, 11, 9, CH_PRIMARY, SHADE_DEEP);
    g.box(outerX, 11, 5, outerX, 11, 9, CH_SECONDARY, SHADE_HIGHLIGHT);
    g.setFixed(outerX, 10, 7, HW_AGED_BRASS);
  }
  g.octagonalShellBand(10, 7, 13, 16, 7, 4, 0, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(10, 7, 17, 17, 7, 4, 1, CH_SECONDARY, SHADE_DARK);
  g.box(7, 16, 11, 8, 17, 11, CH_FIXED, HW_DARK_IRON);
  g.box(10, 16, 11, 12, 17, 11, CH_FIXED, HW_AGED_BRASS);
  return g;
}

/* ============================================================================
 * 5. footwear_shoes (+2, 0.022-0.023m)
 * ========================================================================== */

function sculptCrossStrappedCalfskinBoots() {
  const g = new GarmentMicroVoxelGrid(18, 18, 16, 0.023);
  for (const bx of [5, 13]) {
    g.box(bx - 2, 0, 3, bx + 2, 1, 7, CH_FIXED, HW_DARK_IRON);
    g.box(bx - 2, 0, 8, bx + 2, 0, 13, CH_FIXED, HW_DARK_IRON);
    g.box(bx - 2, 1, 3, bx + 2, 3, 13, CH_PRIMARY, SHADE_DARK);
    g.octagonalShellBand(bx, 6, 4, 14, 2, 3, 0, CH_PRIMARY, SHADE_BASE);
    g.octagonalShellBand(bx, 6, 15, 16, 3, 3, 1, CH_SECONDARY, SHADE_HIGHLIGHT);
    for (const sy of [5, 9, 13]) {
      g.box(bx - 2, sy, 5, bx + 2, sy, 8, CH_SECONDARY, SHADE_DEEP);
    }
    const outerX = bx < 9 ? bx - 3 : bx + 3;
    for (const sy of [5, 9, 13]) {
      g.attachFixedZ(outerX, sy, 7, HW_AGED_BRASS, true);
    }
  }
  return g;
}

function sculptCuffedBrassBuckleTownShoes() {
  const g = new GarmentMicroVoxelGrid(18, 12, 16, 0.022);
  for (const bx of [5, 13]) {
    g.box(bx - 2, 0, 3, bx + 2, 1, 6, CH_FIXED, HW_SADDLE_FIXED);
    g.box(bx - 2, 0, 7, bx + 2, 0, 13, CH_FIXED, HW_SADDLE_FIXED);
    g.box(bx - 2, 1, 3, bx + 2, 3, 13, CH_PRIMARY, SHADE_BASE);
    g.box(bx - 1, 3, 9, bx + 1, 4, 12, CH_PRIMARY, SHADE_HIGHLIGHT);
    g.octagonalShellBand(bx, 6, 4, 6, 3, 3, 0, CH_SECONDARY, SHADE_LIGHT);
    g.octagonalShellBand(bx, 6, 7, 7, 3, 3, 1, CH_SECONDARY, SHADE_DARK);
    g.box(bx - 1, 5, 9, bx + 1, 9, 10, CH_SECONDARY, SHADE_BASE);
    g.box(bx - 2, 4, 9, bx + 2, 5, 10, CH_FIXED, HW_AGED_BRASS);
    g.setFixed(bx, 5, 10, HW_DARK_IRON);
  }
  return g;
}

/* ============================================================================
 * 6. cloak_backpiece (+2, 0.025-0.026m)
 * ========================================================================== */

function sculptClaspedWoolShoulderCapelet() {
  const g = new GarmentMicroVoxelGrid(20, 20, 14, 0.025);
  // 1-voxel thin pleated rain-shedding back capelet (`y = 0..14`, `thickness: 1`)
  g.sculptPleatedDrapeCurtain({
    cx: 10,
    y0: 0,
    y1: 14,
    topHalfW: 5,
    bottomHalfW: 8,
    topZ: 6,
    flareSteps: 2,
    dirZ: -1,
  });
  // Rolled wool shoulder yoke & open collar (`y = 13..18`)
  g.octagonalShellBand(10, 7, 13, 15, 6, 4, 0, CH_PRIMARY, SHADE_LIGHT);
  g.octagonalShellBand(10, 7, 16, 18, 4, 3, 1, CH_SECONDARY, SHADE_BASE);
  g.box(8, 16, 9, 12, 18, 12, CH_EMPTY);
  // Twin embossed silver medallions & brass throat chain
  g.box(6, 15, 10, 7, 16, 11, CH_FIXED, HW_STERLING_SILVER);
  g.box(13, 15, 10, 14, 16, 11, CH_FIXED, HW_STERLING_SILVER);
  g.box(8, 15, 11, 12, 15, 11, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptBedrollLanternRangerPackCape() {
  const g = new GarmentMicroVoxelGrid(22, 24, 15, 0.026);
  // 1-voxel thin full-length weathered trail cloak (`y = 0..18`, `thickness: 1`)
  g.sculptPleatedDrapeCurtain({
    cx: 11,
    y0: 0,
    y1: 18,
    topHalfW: 5,
    bottomHalfW: 8,
    topZ: 7,
    flareSteps: 2,
    dirZ: -1,
  });
  // Hooded ranger collar (`y = 17..22`)
  g.octagonalShellBand(11, 8, 17, 19, 6, 4, 0, CH_SECONDARY, SHADE_DARK);
  g.octagonalShellBand(11, 8, 20, 22, 5, 3, 1, CH_SECONDARY, SHADE_BASE);
  g.box(9, 20, 10, 13, 22, 13, CH_EMPTY);
  // Strapped wool bedroll bundle across upper back (`y = 15..18, z = 3..6`)
  g.box(5, 15, 3, 17, 18, 6, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.box(7, 15, 2, 8, 18, 6, CH_FIXED, HW_SADDLE_FIXED);
  g.box(14, 15, 2, 15, 18, 6, CH_FIXED, HW_SADDLE_FIXED);
  // Hanging brass-and-amber-glass hooded wind lantern on left pack hook
  g.box(3, 10, 4, 5, 11, 6, CH_FIXED, HW_DARK_IRON);
  g.box(4, 11, 5, 4, 13, 5, CH_FIXED, HW_AMBER_LANTERN);
  g.box(3, 14, 4, 5, 15, 6, CH_FIXED, HW_AGED_BRASS);
  return g;
}

/* ============================================================================
 * 7. waist_ornament (+2, 0.022m)
 * ========================================================================== */

function sculptAlchemistVialScrollUtilityBelt() {
  const g = new GarmentMicroVoxelGrid(20, 15, 16, 0.022);
  g.octagonalShellBand(10, 8, 8, 12, 6, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 8, 9, 10, 6, 5, 1, CH_SECONDARY, SHADE_DARK);
  // Diagonal leather scroll case slung on right hip reaching y = 0 with parchment & brass end-cap
  for (let s = 0; s < 7; s += 1) {
    g.box(15, s, 5 + (s >> 1), 17, s + 2, 7 + (s >> 1), CH_SECONDARY, SHADE_LIGHT);
  }
  g.box(15, 0, 5, 17, 1, 7, CH_FIXED, HW_AGED_BRASS);
  g.box(15, 8, 8, 17, 9, 10, CH_FIXED, HW_PARCHMENT_SCROLL);
  // Left-front rack of emerald & ruby glass potion vials + center iron buckle
  g.box(5, 4, 12, 5, 7, 13, CH_FIXED, HW_EMERALD_VIAL);
  g.box(7, 4, 12, 7, 7, 13, CH_FIXED, HW_RUBY_VIAL);
  g.setFixed(5, 8, 13, HW_AGED_BRASS);
  g.setFixed(7, 8, 13, HW_AGED_BRASS);
  g.buckleClaspZ(10, 9, 13, 1, HW_AGED_BRASS, HW_DARK_IRON);
  return g;
}

function sculptEmbossedBuckleBrocadeSash() {
  const g = new GarmentMicroVoxelGrid(20, 16, 16, 0.022);
  // Multi-pleated wide brocade waist sash (`y = 9..14`)
  g.octagonalShellBand(10, 8, 9, 13, 6, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 8, 11, 11, 6, 5, 2, CH_PRIMARY, SHADE_DEEP);
  g.octagonalShellBand(10, 8, 14, 14, 6, 5, 1, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.embroideredPipingRing(10, 8, 9, 6, 5, CH_SECONDARY);
  // Twin 1-voxel thin draped fringed hip streamers (`sculptThinMembrane`, `y = 0..9`)
  g.sculptThinMembrane(
    { x: 4, y: 9, z: 8 },
    { x: 3, y: 0, z: 9 },
    { x: 5, y: 0, z: 10 },
    {
      thickness: 1,
      steps: 14,
      styleFn: (_u, _v, _w, isEdge, _ix, iy) => ({
        channel: iy <= 1 || isEdge ? CH_SECONDARY : CH_PRIMARY,
        shadeOrHex: iy <= 1 ? SHADE_HIGHLIGHT : SHADE_DARK,
      }),
    }
  );
  g.sculptThinMembrane(
    { x: 16, y: 9, z: 8 },
    { x: 15, y: 0, z: 10 },
    { x: 17, y: 0, z: 9 },
    {
      thickness: 1,
      steps: 14,
      styleFn: (_u, _v, _w, isEdge, _ix, iy) => ({
        channel: iy <= 1 || isEdge ? CH_SECONDARY : CH_PRIMARY,
        shadeOrHex: iy <= 1 ? SHADE_HIGHLIGHT : SHADE_DARK,
      }),
    }
  );
  // Embossed royal-brass plaque buckle at front center
  g.box(8, 10, 13, 12, 13, 13, CH_FIXED, HW_ROYAL_GOLD);
  g.box(9, 11, 13, 11, 12, 14, CH_FIXED, HW_AGED_BRASS);
  return g;
}

/* ============================================================================
 * 14 Round C5 Everyday & Adventurer Layered Garment Specifications
 * ========================================================================== */

export const C5_ADVENTURER_GARMENT_SPECS = [
  {
    id: 'c5_wrd_head_pleated_linen_traveler_hood',
    name: '褶皱垂领亚麻旅人风帽',
    nameEn: 'Pleated Draped-Collar Linen Traveler Hood',
    lore: '大陆商道行旅与公会斥候四季常备的粗纺亚麻垂领风帽，披肩下摆绣有双色锁边暗纹，喉部配一枚防风古铜搭扣。',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'kingdom_morningstar',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['adventurer_guild_shop', 'roadside_coaching_haberdasher'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_wayfarer_moss_linen',
    defaultSecondaryDyeId: 'dye_wheatstraw_piping',
    defaultPrimaryHex: 0x4a5d46,
    defaultSecondaryHex: 0xc8a968,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'adventurer', 'traveler_hood', 'linen', 'c5_expansion'],
    voxelSizeMeters: 0.022,
    sculptFn: sculptPleatedLinenTravelerHood,
  },
  {
    id: 'c5_wrd_head_plumed_felt_tricorn_hat',
    name: '绒羽铜扣翻边三角毡帽',
    nameEn: 'Plumed Brass-Buckled Upturned Felt Tricorn Hat',
    lore: '自由港游侠与火枪巡路人钟爱的防水羊毛三角毡帽，三折翻檐以金丝滚边定型，右侧黄铜方扣斜插洁白长绒羽。',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'whitegull_maritime',
    acquisitionChannels: ['greyharbor_harbor_quartermaster', 'adventurer_guild_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_harbor_chestnut_felt',
    defaultSecondaryDyeId: 'dye_sunlit_amber_trim',
    defaultPrimaryHex: 0x523629,
    defaultSecondaryHex: 0xd4a24c,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'tricorn', 'plumed_hat', 'wayfarer', 'c5_expansion'],
    voxelSizeMeters: 0.022,
    sculptFn: sculptPlumedFeltTricornHat,
  },

  {
    id: 'c5_wrd_face_brass_half_rim_scholar_spectacles',
    name: '细链黄铜半框学者眼镜',
    nameEn: 'Fine-Chained Brass Half-Rim Scholar Spectacles',
    lore: '王都书院抄本学者与鉴定师案头必备的黄铜下托半框眼镜，水晶镜片澄澈通透，右耳垂落一缕细巧金铜防丢挂链。',
    slot: 'face_accessory',
    shellLayer: 3,
    shellOffsetMeters: 0.032,
    polityId: 'neutral_clockwork_relic_expedition',
    collectionId: 'starfall_academy',
    acquisitionChannels: ['clockwork_optic_artisan', 'royal_university_bookshop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_cordovan_temple_leather',
    defaultSecondaryDyeId: 'dye_ivory_ear_silk',
    defaultPrimaryHex: 0x593a28,
    defaultSecondaryHex: 0xd8c39e,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_face_iron_visor'],
    tags: ['wardrobe', 'face_accessory', 'spectacles', 'scholar', 'brass_chain', 'c5_expansion'],
    voxelSizeMeters: 0.018,
    sculptFn: sculptBrassHalfRimSpectacles,
  },
  {
    id: 'c5_wrd_face_embroidered_dust_bandana_kerchief',
    name: '刺绣滚边防风护颈面巾',
    nameEn: 'Embroidered-Piping Windproof Dust Bandana Kerchief',
    lore: '戈壁商队与地下迷宫探路者系于口鼻与颈间的三角叠褶防尘面巾，下摆织有几何回纹滚边，领尖穿一枚纯银束环。',
    slot: 'face_accessory',
    shellLayer: 2,
    shellOffsetMeters: 0.022,
    polityId: 'neutral_steppe_nomad_khanate',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['steppe_caravan_trader', 'adventurer_guild_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_terracotta_road_cloth',
    defaultSecondaryDyeId: 'dye_sandgold_stitch',
    defaultPrimaryHex: 0x8c3b2b,
    defaultSecondaryHex: 0xd9b26f,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_face_iron_visor'],
    tags: ['wardrobe', 'face_accessory', 'bandana', 'kerchief', 'adventurer', 'c5_expansion'],
    voxelSizeMeters: 0.020,
    sculptFn: sculptEmbroideredDustBandana,
  },

  {
    id: 'c5_wrd_upper_pauldron_belted_adventurer_doublet',
    name: '叠层皮披肩铜扣冒险短上衣',
    nameEn: 'Layered Leather-Shoulder Belted Adventurer Doublet',
    lore: '公会资深冒险小队最经典的绗缝厚布短上衣，双肩覆防磨油革小披肩，胸前斜挎铜扣武装带，兼顾拔剑灵活度与野外防护。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'marches_ironthorn',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['adventurer_guild_shop', 'ironthorn_bastion_quartermaster'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_guild_forest_brigandine',
    defaultSecondaryDyeId: 'dye_oiled_saddle_tan',
    defaultPrimaryHex: 0x354f46,
    defaultSecondaryHex: 0x7c5333,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'NECK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'chest', 'neck', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'],
    incompatibleTags: ['heavy_plate_cuirass_overcoat'],
    tags: ['wardrobe', 'upper_outfit', 'adventurer', 'doublet', 'leather_pauldron', 'c5_expansion'],
    voxelSizeMeters: 0.025,
    sculptFn: sculptPauldronBeltedAdventurerDoublet,
  },
  {
    id: 'c5_wrd_upper_innkeeper_embroidered_apron_vest',
    name: '刺绣滚边酒馆掌柜围裙马甲',
    nameEn: 'Embroidered-Hem Tavern Innkeeper Apron and Waistcoat',
    lore: '玩家盘下王都或河畔商铺亲自迎客时常穿的挽袖衬衣修身马甲，腰前系有刺绣滚边大口袋半身围裙，胸扣垂挂金铜怀表链。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'kingdom_morningstar',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['premises_merchant_guild', 'town_tailor_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_tavern_walnut_vest',
    defaultSecondaryDyeId: 'dye_bleached_linen_apron',
    defaultPrimaryHex: 0x5c3c2e,
    defaultSecondaryHex: 0xd9cfb8,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'FOREARM_L', 'FOREARM_R', 'HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: ['heavy_plate_cuirass_overcoat'],
    tags: ['wardrobe', 'upper_outfit', 'innkeeper', 'apron_vest', 'merchant', 'c5_expansion'],
    voxelSizeMeters: 0.025,
    sculptFn: sculptInnkeeperEmbroideredApronVest,
  },

  {
    id: 'c5_wrd_lower_buckled_knee_riding_breeches',
    name: '皮护膝铜扣羊毛骑行马裤',
    nameEn: 'Leather-Patched Brass-Buckled Wool Riding Breeches',
    lore: '驿路信使与巡境游侠日常穿用的厚实斜纹羊毛马裤，膝内侧缝有耐磨深色鞍皮护垫，膝下收口配双枚黄铜搭扣。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'kingdom_morningstar',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['royal_coaching_tailor', 'adventurer_guild_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_heather_olive_wool',
    defaultSecondaryDyeId: 'dye_saddle_knee_leather',
    defaultPrimaryHex: 0x4c5442,
    defaultSecondaryHex: 0x6b472b,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    incompatibleTags: ['full_plate_greaves_cuisses'],
    tags: ['wardrobe', 'lower_outfit', 'riding_breeches', 'adventurer', 'buckled', 'c5_expansion'],
    voxelSizeMeters: 0.026,
    sculptFn: sculptBuckledKneeRidingBreeches,
  },
  {
    id: 'c5_wrd_lower_wrapped_puttee_artisan_trousers',
    name: '交叉绑腿多袋工匠耐磨长裤',
    nameEn: 'Cross-Puttee Multi-Pocket Artisan Work Trousers',
    lore: '工坊匠人与迷宫采集者偏爱的重磅帆布工装长裤，大腿两侧设有铜扣翻盖工具袋，小腿紧密缠绕防钩挂交叉绑腿布带。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.022,
    polityId: 'commonwealth_copperanvil',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['copperanvil_guild_outfitter', 'town_tailor_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_slate_work_canvas',
    defaultSecondaryDyeId: 'dye_ochre_puttee_wrap',
    defaultPrimaryHex: 0x46505c,
    defaultSecondaryHex: 0xa88454,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    incompatibleTags: ['full_plate_greaves_cuisses'],
    tags: ['wardrobe', 'lower_outfit', 'artisan_trousers', 'puttee', 'utility', 'c5_expansion'],
    voxelSizeMeters: 0.026,
    sculptFn: sculptWrappedPutteeArtisanTrousers,
  },

  {
    id: 'c5_wrd_foot_cross_strapped_calfskin_boots',
    name: '多道绑带扣环小牛皮远行靴',
    nameEn: 'Multi-Strapped Buckled Calfskin Wayfarer Boots',
    lore: '历经百里山道检验的柔韧小牛皮中筒远行靴，靴筒横束三道加固皮带与黄铜方扣，靴底钉有防滑黑铁掌。',
    slot: 'footwear_shoes',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'marches_ironthorn',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['adventurer_guild_shop', 'ironthorn_cobbler'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_chestnut_calfskin',
    defaultSecondaryDyeId: 'dye_dark_strap_harness',
    defaultPrimaryHex: 0x633f29,
    defaultSecondaryHex: 0x3b261a,
    bodyMask: ['FOOT_L', 'FOOT_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: [],
    requiredBones: ['shin.L', 'shin.R', 'foot.L', 'foot.R'],
    incompatibleTags: ['sabatons_heavy_iron'],
    tags: ['wardrobe', 'footwear_shoes', 'adventurer', 'strapped_boots', 'calfskin', 'c5_expansion'],
    voxelSizeMeters: 0.023,
    sculptFn: sculptCrossStrappedCalfskinBoots,
  },
  {
    id: 'c5_wrd_foot_cuffed_brass_buckle_town_shoes',
    name: '翻口黄铜方扣城镇便靴',
    nameEn: 'Cuffed Brass-Square-Buckled Town Walking Shoes',
    lore: '王都街市市民、吟游诗人与商会掌柜日常穿着的轻便翻口短便靴，麂皮翻边柔软贴踝，脚背正中嵌一枚醒目黄铜大方扣。',
    slot: 'footwear_shoes',
    shellLayer: 2,
    shellOffsetMeters: 0.020,
    polityId: 'kingdom_morningstar',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['town_cobbler_shop', 'brocade_silk_couture_atelier'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_russet_town_leather',
    defaultSecondaryDyeId: 'dye_fawn_suede_cuff',
    defaultPrimaryHex: 0x593726,
    defaultSecondaryHex: 0xb08b63,
    bodyMask: ['FOOT_L', 'FOOT_R'],
    preserveMask: ['SHIN_L', 'SHIN_R'],
    requiredBones: ['shin.L', 'shin.R', 'foot.L', 'foot.R'],
    incompatibleTags: ['sabatons_heavy_iron'],
    tags: ['wardrobe', 'footwear_shoes', 'town_shoes', 'brass_buckle', 'civilian', 'c5_expansion'],
    voxelSizeMeters: 0.022,
    sculptFn: sculptCuffedBrassBuckleTownShoes,
  },

  {
    id: 'c5_wrd_cloak_clasped_wool_shoulder_capelet',
    name: '浮雕胸扣防雨羊毛半身披肩',
    nameEn: 'Embossed-Clasp Rainproof Wool Shoulder Capelet',
    lore: '剪裁利落的防雨粗纺羊毛半身短披肩，背部垂坠立体暗褶且丝毫不碍背剑奔跑，胸前以双枚秘银浮雕圆扣连缀铜链锁紧。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.056,
    polityId: 'kingdom_morningstar',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['adventurer_guild_shop', 'town_tailor_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_highland_pine_wool',
    defaultSecondaryDyeId: 'dye_autumn_russet_trim',
    defaultPrimaryHex: 0x2f4d43,
    defaultSecondaryHex: 0xa66e38,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_expedition_rucksack'],
    tags: ['wardrobe', 'cloak_backpiece', 'capelet', 'wool', 'adventurer', 'c5_expansion'],
    voxelSizeMeters: 0.025,
    sculptFn: sculptClaspedWoolShoulderCapelet,
  },
  {
    id: 'c5_wrd_cloak_bedroll_lantern_ranger_pack_cape',
    name: '捆扎睡袋风灯游侠行囊披风',
    nameEn: 'Bedroll-and-Lantern Strapped Ranger Expedition Cloak',
    lore: '深入幽暗迷宫与荒野露营的游侠远征披风，肩后皮带牢牢捆扎羊毛防潮睡袋卷，左肩铁钩悬挂一盏散发明亮暖光的黄铜防风提灯。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.064,
    polityId: 'concord_emerald_bough',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['adventurer_guild_ranger_quartermaster', 'roadside_coaching_inn'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_ranger_bark_cloak',
    defaultSecondaryDyeId: 'dye_bedroll_oatmeal_wool',
    defaultPrimaryHex: 0x454f3b,
    defaultSecondaryHex: 0xb8a37e,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['court_feather_train_mantle'],
    tags: ['wardrobe', 'cloak_backpiece', 'ranger_pack', 'bedroll', 'lantern', 'c5_expansion'],
    voxelSizeMeters: 0.026,
    sculptFn: sculptBedrollLanternRangerPackCape,
  },

  {
    id: 'c5_wrd_waist_alchemist_vial_scroll_utility_belt',
    name: '斜挂药剂瓶与卷轴筒冒险腰带',
    nameEn: 'Alchemist-Vial and Scroll-Case Adventurer Utility Belt',
    lore: '深受法师学徒与遗迹探险家青睐的多功能双层皮腰带，左前插有红绿治疗与解毒琉璃药瓶，右胯斜挂铜封防水羊皮卷轴筒。',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.035,
    polityId: 'neutral_mistfen_apothecary_coven',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['adventurer_guild_shop', 'mistfen_apothecary_trader'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_expedition_umbrage_belt',
    defaultSecondaryDyeId: 'dye_scrollcase_tan_leather',
    defaultPrimaryHex: 0x473325,
    defaultSecondaryHex: 0x8f663e,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R'],
    requiredBones: ['pelvis', 'spine'],
    incompatibleTags: ['bulky_siege_ammo_bandolier'],
    tags: ['wardrobe', 'waist_ornament', 'utility_belt', 'potion_vials', 'scroll_case', 'c5_expansion'],
    voxelSizeMeters: 0.022,
    sculptFn: sculptAlchemistVialScrollUtilityBelt,
  },
  {
    id: 'c5_wrd_waist_embossed_buckle_brocade_sash',
    name: '錾花大铜扣刺绣织锦腰封',
    nameEn: 'Embossed-Brass-Plaque Embroidered Brocade Waist Sash',
    lore: '节庆赴宴与商会洽谈皆宜的多道叠褶织锦宽腰封，上下边缘锁有细密金银绣线，双侧垂落流苏绶尾，正中扣合錾花黄铜大方牌。',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['brocade_silk_couture_atelier', 'town_tailor_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_festival_cobalt_brocade',
    defaultSecondaryDyeId: 'dye_saffron_tassel_silk',
    defaultPrimaryHex: 0x2b4570,
    defaultSecondaryHex: 0xd4a246,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R'],
    requiredBones: ['pelvis', 'spine'],
    incompatibleTags: ['bulky_siege_ammo_bandolier'],
    tags: ['wardrobe', 'waist_ornament', 'brocade_sash', 'embossed_buckle', 'festive', 'c5_expansion'],
    voxelSizeMeters: 0.022,
    sculptFn: sculptEmbossedBuckleBrocadeSash,
  },
];
