/**
 * @file src/content/packs/wardrobe/c5AdventurerGarments.js
 * Round C5-10 expansion: 14 high-frequency everyday & adventurer layered micro-voxel
 * garments (2 per FASHION_SLOT across all 7 slots), bringing `wardrobe` from 21 to 35
 * balanced garments (7 slots x 5 garments).
 *
 * Every garment strictly features:
 * - Embroidered piping borders, buckle/clasp hardware, and pleated light/dark cloth folds
 * - Dual-channel dynamic fabric/leather dyeing (CH_PRIMARY + CH_SECONDARY)
 * - Invariant fixed metal/glass/plume/leather hardware channel (CH_FIXED)
 * - Explicit monotonic shellLayer (1..4) and shellOffsetMeters within Rig.d.ts bands
 */

import {
  CH_EMPTY,
  CH_PRIMARY,
  CH_SECONDARY,
  CH_FIXED,
  SHADE_BASE,
  SHADE_DARK,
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
 * 1. headwear_hat (+2)
 * ========================================================================== */

function sculptPleatedLinenTravelerHood() {
  const g = new GarmentMicroVoxelGrid(20, 18, 22, 0.024);
  // Draped shoulder gorget mantle with embroidered piping border (vy = 0..4)
  g.octagonalShellBand(10, 11, 0, 3, 8, 8, 2, CH_PRIMARY, SHADE_DARK);
  g.embroideredPipingRing(10, 11, 0, 8, 8, CH_SECONDARY);
  g.octagonalShellBand(10, 11, 3, 5, 6, 6, 2, CH_SECONDARY, SHADE_BASE);
  // Cowl hood rising around head with open front face aperture (+Z) and vertical fold pleats
  g.octagonalShellBand(10, 10, 5, 13, 6, 7, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 9, 13, 15, 4, 5, 4, CH_PRIMARY, SHADE_LIGHT);
  // Alternating pleated folds along left/right hood cheeks
  for (let vy = 6; vy <= 12; vy += 2) {
    g.box(4, vy, 7, 4, vy, 13, CH_PRIMARY, SHADE_DARK);
    g.box(16, vy, 7, 16, vy, 13, CH_PRIMARY, SHADE_DARK);
  }
  // Carve face opening on +Z and embroidered brow piping
  g.box(7, 6, 13, 13, 13, 18, CH_EMPTY);
  g.box(6, 13, 14, 14, 13, 15, CH_SECONDARY, SHADE_LIGHT);
  // Rear liripipe tail & aged-brass throat clasp buckle
  g.box(9, 6, 2, 11, 12, 4, CH_PRIMARY, SHADE_DARK);
  g.buckleClaspZ(10, 3, 17, 1, HW_AGED_BRASS, HW_ROYAL_GOLD);
  return g;
}

function sculptPlumedFeltTricornHat() {
  const g = new GarmentMicroVoxelGrid(22, 14, 24, 0.025);
  // Moulded felt hat crown & sweatband
  g.octagonalShellBand(11, 12, 0, 5, 6, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(11, 12, 5, 6, 5, 5, 5, CH_PRIMARY, SHADE_LIGHT);
  // Three cocked triangular brim walls with contrasting embroidered piping crest
  for (let s = 0; s < 8; s += 1) {
    const halfSpan = Math.max(1, 8 - s);
    const shade = (s & 1) === 0 ? SHADE_DARK : SHADE_BASE;
    g.box(11 - halfSpan, 1, 8 + s, 11 - halfSpan + 1, 4, 9 + s, CH_PRIMARY, shade);
    g.box(11 + halfSpan - 1, 1, 8 + s, 11 + halfSpan, 4, 9 + s, CH_PRIMARY, shade);
    g.box(11 - halfSpan, 5, 8 + s, 11 - halfSpan + 1, 5, 9 + s, CH_SECONDARY, SHADE_LIGHT);
    g.box(11 + halfSpan - 1, 5, 8 + s, 11 + halfSpan, 5, 9 + s, CH_SECONDARY, SHADE_LIGHT);
  }
  g.box(4, 1, 5, 18, 4, 6, CH_PRIMARY, SHADE_DARK);
  g.box(4, 5, 5, 18, 5, 6, CH_SECONDARY, SHADE_LIGHT);
  g.box(6, 0, 7, 16, 4, 15, CH_EMPTY);
  // Brass cockade buckle on right fold + sweeping feather plume (CH_FIXED)
  g.box(17, 2, 11, 18, 5, 14, CH_FIXED, HW_AGED_BRASS);
  for (let p = 0; p < 7; p += 1) {
    g.box(17, 5 + (p >> 1), 13 - p, 18, 7 + (p >> 1), 14 - p, CH_FIXED, HW_WHITE_PLUME);
  }
  return g;
}

/* ============================================================================
 * 2. face_accessory (+2)
 * ========================================================================== */

function sculptBrassHalfRimSpectacles() {
  const g = new GarmentMicroVoxelGrid(20, 10, 18, 0.018);
  // Leather-wrapped temple arms & silk ear tips (CH_PRIMARY + CH_SECONDARY)
  g.box(3, 4, 3, 4, 5, 13, CH_PRIMARY, SHADE_BASE);
  g.box(16, 4, 3, 17, 5, 13, CH_PRIMARY, SHADE_BASE);
  g.box(3, 2, 2, 4, 4, 4, CH_SECONDARY, SHADE_LIGHT);
  g.box(16, 2, 2, 17, 4, 4, CH_SECONDARY, SHADE_LIGHT);
  // Twin half-rim lower aged-brass lens cradles + optic crystal glass + arched bridge (CH_FIXED)
  for (const lx of [5, 11]) {
    g.box(lx, 3, 14, lx + 4, 3, 15, CH_FIXED, HW_AGED_BRASS);
    g.box(lx, 4, 14, lx + 4, 6, 15, CH_FIXED, HW_OPTIC_GLASS);
  }
  g.box(9, 5, 14, 11, 6, 15, CH_FIXED, HW_AGED_BRASS);
  // Fine brass spectacles retaining chain dropping along right cheek to y = 0
  g.box(16, 0, 11, 16, 4, 13, CH_FIXED, HW_ROYAL_GOLD);
  return g;
}

function sculptEmbroideredDustBandana() {
  const g = new GarmentMicroVoxelGrid(18, 14, 18, 0.02);
  // Wrapped pleated cloth neck & lower-face dust kerchief tapering down to triangular front point
  g.octagonalShellBand(9, 9, 7, 11, 6, 6, 1, CH_PRIMARY, SHADE_BASE);
  for (let vy = 1; vy <= 6; vy += 1) {
    const halfW = 1 + vy;
    const shade = (vy & 1) === 0 ? SHADE_DARK : SHADE_LIGHT;
    g.box(9 - halfW, vy, 13, 9 + halfW, vy, 14, CH_PRIMARY, shade);
  }
  // Embroidered chevron piping along triangular lower V-hem & rear knot tails (CH_SECONDARY)
  for (let s = 0; s <= 5; s += 1) {
    g.setSecondary(9 - s, s, 14, SHADE_LIGHT);
    g.setSecondary(9 + s, s, 14, SHADE_LIGHT);
  }
  g.box(8, 3, 2, 10, 7, 3, CH_SECONDARY, SHADE_DARK);
  // Sterling-silver slide cinch ring at front collar point & rear clasp (CH_FIXED)
  g.box(8, 1, 14, 10, 2, 15, CH_FIXED, HW_STERLING_SILVER);
  g.box(8, 7, 2, 10, 8, 3, CH_FIXED, HW_AGED_BRASS);
  return g;
}

/* ============================================================================
 * 3. upper_outfit (+2)
 * ========================================================================== */

function sculptPauldronBeltedAdventurerDoublet() {
  const g = new GarmentMicroVoxelGrid(28, 24, 18, 0.03);
  // Quilted gambeson-doublet torso with pleated skirt tabs & dark fold channels (CH_PRIMARY)
  g.octagonalShellBand(14, 9, 0, 5, 8, 6, 2, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(14, 9, 5, 17, 7, 5, 2, CH_PRIMARY, SHADE_BASE);
  for (const fx of [11, 14, 17]) {
    g.box(fx, 1, 13, fx, 15, 14, CH_PRIMARY, SHADE_LIGHT);
  }
  // Layered leather shoulder capelet pauldrons, waist belt & diagonal chest baldric (CH_SECONDARY)
  g.octagonalShellBand(14, 9, 6, 7, 8, 6, 1, CH_SECONDARY, SHADE_DARK);
  g.octagonalShellBand(14, 9, 16, 19, 8, 6, 2, CH_SECONDARY, SHADE_BASE);
  g.box(2, 15, 5, 7, 19, 13, CH_SECONDARY, SHADE_LIGHT);
  g.box(21, 15, 5, 26, 19, 13, CH_SECONDARY, SHADE_LIGHT);
  for (let s = 0; s < 8; s += 1) {
    g.box(10 + (s >> 1), 8 + s, 14, 11 + (s >> 1), 9 + s, 14, CH_SECONDARY, SHADE_DARK);
  }
  // Full sleeves with turned cuffs
  g.box(2, 4, 6, 5, 15, 12, CH_PRIMARY, SHADE_BASE);
  g.box(23, 4, 6, 26, 15, 12, CH_PRIMARY, SHADE_BASE);
  g.box(2, 2, 6, 5, 4, 12, CH_SECONDARY, SHADE_LIGHT);
  g.box(23, 2, 6, 26, 4, 12, CH_SECONDARY, SHADE_LIGHT);
  // Carve hollow torso & arm channels
  g.box(9, 0, 6, 19, 19, 12, CH_EMPTY);
  g.box(3, 2, 8, 4, 15, 10, CH_EMPTY);
  g.box(24, 2, 8, 25, 15, 10, CH_EMPTY);
  // Brass chest baldric buckle, waist buckle & pauldron rivets (CH_FIXED)
  g.buckleClaspZ(14, 6, 15, 1, HW_AGED_BRASS, HW_ROYAL_GOLD);
  g.setFixed(12, 13, 15, HW_AGED_BRASS);
  g.setFixed(4, 18, 13, HW_DARK_IRON);
  g.setFixed(24, 18, 13, HW_DARK_IRON);
  return g;
}

function sculptInnkeeperEmbroideredApronVest() {
  const g = new GarmentMicroVoxelGrid(26, 24, 16, 0.03);
  // Tailored tavern waistcoat vest over crisp pleated linen sleeves (CH_PRIMARY)
  g.octagonalShellBand(13, 8, 5, 18, 7, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.box(3, 8, 6, 6, 17, 10, CH_PRIMARY, SHADE_LIGHT);
  g.box(20, 8, 6, 23, 17, 10, CH_PRIMARY, SHADE_LIGHT);
  // Rolled shirt cuffs at elbow
  g.box(3, 7, 6, 6, 8, 10, CH_SECONDARY, SHADE_LIGHT);
  g.box(20, 7, 6, 23, 8, 10, CH_SECONDARY, SHADE_LIGHT);
  // Front wrap-around innkeeper half-apron reaching vy = 0 with embroidered hem piping (CH_SECONDARY)
  g.octagonalShellBand(13, 8, 6, 8, 7, 5, 1, CH_SECONDARY, SHADE_DARK);
  g.box(8, 1, 12, 18, 7, 13, CH_SECONDARY, SHADE_BASE);
  g.box(8, 0, 12, 18, 1, 13, CH_SECONDARY, SHADE_LIGHT);
  g.box(10, 3, 13, 16, 5, 14, CH_SECONDARY, SHADE_DARK);
  g.box(8, 0, 5, 18, 18, 11, CH_EMPTY);
  // Brass waistcoat buttons & draped brass pocket-watch chain (CH_FIXED)
  for (const by of [10, 13, 16]) {
    g.setFixed(13, by, 13, HW_AGED_BRASS);
  }
  g.box(14, 9, 13, 16, 10, 13, CH_FIXED, HW_ROYAL_GOLD);
  return g;
}

/* ============================================================================
 * 4. lower_outfit (+2)
 * ========================================================================== */

function sculptBuckledKneeRidingBreeches() {
  const g = new GarmentMicroVoxelGrid(20, 26, 16, 0.03);
  // Belted pelvic yoke & pleated wool breeches (CH_PRIMARY + CH_SECONDARY)
  g.octagonalShellBand(10, 8, 18, 22, 7, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 8, 22, 24, 7, 5, 2, CH_SECONDARY, SHADE_DARK);
  for (const lx of [6, 14]) {
    g.octagonalShellBand(lx, 8, 3, 18, 3, 4, 1, CH_PRIMARY, SHADE_BASE);
    // Vertical front pleat highlight & inner saddle-leather knee guard
    g.box(lx, 8, 12, lx, 17, 12, CH_PRIMARY, SHADE_LIGHT);
    const innerX = lx < 10 ? lx + 2 : lx - 2;
    g.box(innerX, 4, 6, innerX, 10, 10, CH_SECONDARY, SHADE_DARK);
    // Cuffed lower knee band with twin aged-brass side buckles (CH_FIXED)
    g.octagonalShellBand(lx, 8, 0, 3, 3, 3, 1, CH_SECONDARY, SHADE_BASE);
    const outerX = lx < 10 ? lx - 3 : lx + 3;
    g.setFixed(outerX, 1, 8, HW_AGED_BRASS);
    g.setFixed(outerX, 3, 8, HW_AGED_BRASS);
  }
  g.buckleClaspZ(10, 22, 13, 1, HW_AGED_BRASS, HW_ROYAL_GOLD);
  return g;
}

function sculptWrappedPutteeArtisanTrousers() {
  const g = new GarmentMicroVoxelGrid(22, 26, 16, 0.03);
  // Sturdy canvas waist yoke & tool-pocket thigh legs (CH_PRIMARY)
  g.octagonalShellBand(11, 8, 18, 23, 7, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(11, 8, 23, 24, 7, 5, 2, CH_SECONDARY, SHADE_DARK);
  for (const lx of [6, 16]) {
    g.octagonalShellBand(lx, 8, 8, 18, 3, 4, 1, CH_PRIMARY, SHADE_BASE);
    // Cargo utility pocket with contrast flap on outer thigh
    const outerX = lx < 11 ? lx - 4 : lx + 4;
    g.box(outerX, 11, 6, outerX, 15, 10, CH_PRIMARY, SHADE_DARK);
    g.box(outerX, 15, 6, outerX, 16, 10, CH_SECONDARY, SHADE_LIGHT);
    g.setFixed(outerX, 14, 8, HW_AGED_BRASS);
    // Criss-crossed spiral puttee leg wraps from ankle to mid-shin (vy = 0..8)
    for (let vy = 0; vy < 8; vy += 1) {
      const ch = (vy & 1) === 0 ? CH_SECONDARY : CH_PRIMARY;
      const sh = (vy & 1) === 0 ? SHADE_LIGHT : SHADE_DARK;
      g.octagonalShellBand(lx, 8, vy, vy, 3, 3, 1, ch, sh);
    }
  }
  // Dark-iron tool D-ring on front belt
  g.box(8, 22, 13, 9, 24, 13, CH_FIXED, HW_DARK_IRON);
  g.box(11, 23, 13, 13, 24, 13, CH_FIXED, HW_AGED_BRASS);
  return g;
}

/* ============================================================================
 * 5. footwear_shoes (+2)
 * ========================================================================== */

function sculptCrossStrappedCalfskinBoots() {
  const g = new GarmentMicroVoxelGrid(20, 20, 18, 0.025);
  for (const bx of [5, 15]) {
    // Dark-iron lugged trekking sole & heel grounded on vy = 0 (CH_FIXED)
    g.box(bx - 2, 0, 4, bx + 2, 1, 8, CH_FIXED, HW_DARK_IRON);
    g.box(bx - 2, 0, 9, bx + 2, 0, 14, CH_FIXED, HW_DARK_IRON);
    // Supple calfskin toe cap & rising boot shaft (CH_PRIMARY)
    g.box(bx - 2, 1, 4, bx + 2, 4, 14, CH_PRIMARY, SHADE_DARK);
    g.octagonalShellBand(bx, 7, 4, 16, 3, 3, 1, CH_PRIMARY, SHADE_BASE);
    // Embroidered top cuff trim & three horizontal cross-over leather straps (CH_SECONDARY)
    g.octagonalShellBand(bx, 7, 16, 17, 3, 3, 1, CH_SECONDARY, SHADE_LIGHT);
    for (const sy of [5, 9, 13]) {
      g.box(bx - 3, sy, 6, bx + 3, sy, 9, CH_SECONDARY, SHADE_DARK);
    }
    g.box(bx - 1, 3, 6, bx + 1, 17, 8, CH_EMPTY);
    // Three brass strap buckles along outer boot shaft (CH_FIXED)
    const outerX = bx < 10 ? bx - 3 : bx + 3;
    for (const sy of [5, 9, 13]) {
      g.setFixed(outerX, sy, 8, HW_AGED_BRASS);
    }
  }
  return g;
}

function sculptCuffedBrassBuckleTownShoes() {
  const g = new GarmentMicroVoxelGrid(20, 14, 18, 0.024);
  for (const bx of [5, 15]) {
    // Grounded leather heel & sole (CH_FIXED)
    g.box(bx - 2, 0, 4, bx + 2, 1, 7, CH_FIXED, HW_SADDLE_FIXED);
    g.box(bx - 2, 0, 8, bx + 2, 0, 14, CH_FIXED, HW_SADDLE_FIXED);
    // Polished low-cut town shoe vamp & quarter (CH_PRIMARY)
    g.box(bx - 2, 1, 4, bx + 2, 4, 14, CH_PRIMARY, SHADE_BASE);
    g.box(bx - 1, 4, 10, bx + 1, 5, 13, CH_PRIMARY, SHADE_LIGHT);
    // Turned-down suede ankle cuff & high scalloped shoe tongue (CH_SECONDARY)
    g.octagonalShellBand(bx, 7, 4, 8, 3, 3, 1, CH_SECONDARY, SHADE_LIGHT);
    g.box(bx - 1, 6, 10, bx + 1, 10, 11, CH_SECONDARY, SHADE_BASE);
    g.box(bx - 1, 3, 6, bx + 1, 8, 8, CH_EMPTY);
    // Prominent square aged-brass instep buckle on front vamp (CH_FIXED)
    g.box(bx - 2, 4, 10, bx + 2, 6, 11, CH_FIXED, HW_AGED_BRASS);
    g.setFixed(bx, 5, 11, HW_DARK_IRON);
  }
  return g;
}

/* ============================================================================
 * 6. cloak_backpiece (+2)
 * ========================================================================== */

function sculptClaspedWoolShoulderCapelet() {
  const g = new GarmentMicroVoxelGrid(24, 24, 16, 0.032);
  // Warm rolled wool collar & shoulder yoke (vy = 17..22)
  g.octagonalShellBand(12, 8, 19, 22, 6, 5, 2, CH_SECONDARY, SHADE_BASE);
  g.box(9, 19, 9, 15, 22, 14, CH_EMPTY);
  g.octagonalShellBand(12, 7, 14, 19, 9, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.box(8, 14, 8, 16, 19, 14, CH_EMPTY);
  // Pleated half-length rain-shedding back capelet reaching vy = 0 with embroidered border
  for (let vy = 1; vy <= 14; vy += 1) {
    const flare = Math.round((14 - vy) * 0.16);
    const zB = Math.max(2, 4 - Math.round((14 - vy) * 0.12));
    for (let vx = Math.max(2, 4 - flare); vx <= Math.min(21, 20 + flare); vx += 1) {
      const pleatShade = ((vx + vy) & 3) === 0 ? SHADE_DARK : SHADE_BASE;
      g.box(vx, vy, zB, vx, vy, zB + 1, CH_PRIMARY, pleatShade);
    }
  }
  g.box(2, 0, 2, 21, 1, 4, CH_SECONDARY, SHADE_LIGHT);
  // Twin embossed silver-and-brass chest medallions & throat chain (CH_FIXED)
  g.box(7, 18, 12, 9, 20, 13, CH_FIXED, HW_STERLING_SILVER);
  g.box(15, 18, 12, 17, 20, 13, CH_FIXED, HW_STERLING_SILVER);
  g.box(10, 18, 12, 14, 18, 13, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptBedrollLanternRangerPackCape() {
  const g = new GarmentMicroVoxelGrid(26, 30, 18, 0.035);
  // Hooded ranger collar & shoulder harness straps (CH_SECONDARY)
  g.octagonalShellBand(13, 9, 24, 28, 6, 5, 2, CH_SECONDARY, SHADE_DARK);
  g.box(10, 24, 10, 16, 28, 15, CH_EMPTY);
  // Full-length weathered trail cloak reaching vy = 0 with pleated folds (CH_PRIMARY)
  for (let vy = 0; vy <= 24; vy += 1) {
    const flare = Math.round((24 - vy) * 0.14);
    const zB = Math.max(3, 6 - Math.round((24 - vy) * 0.1));
    const shade = ((vy >> 2) & 1) === 0 ? SHADE_BASE : SHADE_DARK;
    g.box(Math.max(2, 5 - flare), vy, zB, Math.min(23, 21 + flare), vy, zB + 1, CH_PRIMARY, shade);
  }
  g.box(2, 0, 3, 23, 1, 5, CH_SECONDARY, SHADE_LIGHT);
  // Strapped wool bedroll cylinder (stepped octagonal prism) across upper back (CH_SECONDARY + CH_FIXED)
  g.box(5, 20, 2, 21, 24, 5, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 20, 1, 9, 24, 5, CH_FIXED, HW_SADDLE_FIXED);
  g.box(17, 20, 1, 18, 24, 5, CH_FIXED, HW_SADDLE_FIXED);
  // Hanging brass-and-amber-glass hooded wind lantern on left pack hook (CH_FIXED)
  g.box(3, 14, 2, 6, 15, 5, CH_FIXED, HW_DARK_IRON);
  g.box(4, 15, 3, 5, 18, 4, CH_FIXED, HW_AMBER_LANTERN);
  g.box(3, 18, 2, 6, 20, 5, CH_FIXED, HW_AGED_BRASS);
  return g;
}

/* ============================================================================
 * 7. waist_ornament (+2)
 * ========================================================================== */

function sculptAlchemistVialScrollUtilityBelt() {
  const g = new GarmentMicroVoxelGrid(22, 14, 16, 0.025);
  // Double-strapped adventurer leather utility belt & stitched pouch (CH_PRIMARY + CH_SECONDARY)
  g.octagonalShellBand(11, 8, 8, 12, 8, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(11, 8, 9, 10, 8, 6, 1, CH_SECONDARY, SHADE_DARK);
  // Diagonal leather scroll tube case slung on right hip reaching vy = 0 with parchment & brass caps
  for (let s = 0; s < 7; s += 1) {
    g.box(17, s, 5 + s, 19, s + 2, 7 + s, CH_SECONDARY, SHADE_LIGHT);
  }
  g.box(17, 0, 5, 19, 1, 7, CH_FIXED, HW_AGED_BRASS);
  g.box(17, 7, 11, 19, 8, 13, CH_FIXED, HW_PARCHMENT_SCROLL);
  // Left-front rack of emerald & ruby glass alchemist potion vials + center iron buckle (CH_FIXED)
  g.box(4, 3, 12, 5, 7, 13, CH_FIXED, HW_EMERALD_VIAL);
  g.box(7, 3, 13, 8, 7, 14, CH_FIXED, HW_RUBY_VIAL);
  g.box(4, 7, 12, 5, 8, 13, CH_FIXED, HW_AGED_BRASS);
  g.box(7, 7, 13, 8, 8, 14, CH_FIXED, HW_AGED_BRASS);
  g.buckleClaspZ(11, 8, 14, 1, HW_AGED_BRASS, HW_DARK_IRON);
  return g;
}

function sculptEmbossedBuckleBrocadeSash() {
  const g = new GarmentMicroVoxelGrid(20, 14, 16, 0.025);
  // Multi-pleated wide brocade waist sash with alternating light/dark fold bands (CH_PRIMARY)
  g.octagonalShellBand(10, 8, 7, 12, 8, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 8, 9, 9, 8, 6, 2, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(10, 8, 11, 11, 8, 6, 2, CH_PRIMARY, SHADE_LIGHT);
  // Embroidered top & bottom piping borders + twin draped fringed hip tassels reaching vy = 0 (CH_SECONDARY)
  g.embroideredPipingRing(10, 8, 7, 8, 6, CH_SECONDARY);
  g.embroideredPipingRing(10, 8, 12, 8, 6, CH_SECONDARY);
  for (const tx of [3, 16]) {
    g.box(tx, 2, 9, tx + 1, 7, 11, CH_PRIMARY, SHADE_DARK);
    g.box(tx, 0, 9, tx + 1, 2, 11, CH_SECONDARY, SHADE_LIGHT);
  }
  // Oversized embossed royal-brass plaque buckle at front center (CH_FIXED)
  g.box(8, 8, 13, 12, 11, 14, CH_FIXED, HW_ROYAL_GOLD);
  g.box(9, 9, 14, 11, 10, 14, CH_FIXED, HW_AGED_BRASS);
  return g;
}

/* ============================================================================
 * 14 Round C5 Everyday & Adventurer Layered Garment Specifications
 * ========================================================================== */

export const C5_ADVENTURER_GARMENT_SPECS = [
  // 1. headwear_hat (+2)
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
    boundsHalfW: 0.24,
    boundsHalfD: 0.26,
    boundsHeight: 0.38,
    voxelSizeMeters: 0.024,
    declaredPrimitives: 40,
    declaredVertices: 1900,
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
    boundsHalfW: 0.28,
    boundsHalfD: 0.3,
    boundsHeight: 0.34,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 42,
    declaredVertices: 1950,
    sculptFn: sculptPlumedFeltTricornHat,
  },

  // 2. face_accessory (+2)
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
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.16,
    voxelSizeMeters: 0.018,
    declaredPrimitives: 28,
    declaredVertices: 1200,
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
    boundsHalfW: 0.18,
    boundsHalfD: 0.18,
    boundsHeight: 0.26,
    voxelSizeMeters: 0.02,
    declaredPrimitives: 34,
    declaredVertices: 1500,
    sculptFn: sculptEmbroideredDustBandana,
  },

  // 3. upper_outfit (+2)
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
    boundsHalfW: 0.42,
    boundsHalfD: 0.27,
    boundsHeight: 0.66,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 68,
    declaredVertices: 3400,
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
    boundsHalfW: 0.39,
    boundsHalfD: 0.24,
    boundsHeight: 0.62,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 58,
    declaredVertices: 2900,
    sculptFn: sculptInnkeeperEmbroideredApronVest,
  },

  // 4. lower_outfit (+2)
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
    boundsHalfW: 0.3,
    boundsHalfD: 0.24,
    boundsHeight: 0.74,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 56,
    declaredVertices: 2900,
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
    boundsHalfW: 0.33,
    boundsHalfD: 0.24,
    boundsHeight: 0.75,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 62,
    declaredVertices: 3400,
    sculptFn: sculptWrappedPutteeArtisanTrousers,
  },

  // 5. footwear_shoes (+2)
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
    boundsHalfW: 0.25,
    boundsHalfD: 0.22,
    boundsHeight: 0.45,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 52,
    declaredVertices: 2600,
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
    boundsHalfW: 0.24,
    boundsHalfD: 0.22,
    boundsHeight: 0.28,
    voxelSizeMeters: 0.024,
    declaredPrimitives: 46,
    declaredVertices: 2300,
    sculptFn: sculptCuffedBrassBuckleTownShoes,
  },

  // 6. cloak_backpiece (+2)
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
    boundsHalfW: 0.38,
    boundsHalfD: 0.26,
    boundsHeight: 0.74,
    voxelSizeMeters: 0.032,
    declaredPrimitives: 54,
    declaredVertices: 2700,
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
    boundsHalfW: 0.44,
    boundsHalfD: 0.32,
    boundsHeight: 1.02,
    voxelSizeMeters: 0.035,
    declaredPrimitives: 64,
    declaredVertices: 3100,
    sculptFn: sculptBedrollLanternRangerPackCape,
  },

  // 7. waist_ornament (+2)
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
    boundsHalfW: 0.27,
    boundsHalfD: 0.2,
    boundsHeight: 0.35,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 44,
    declaredVertices: 2100,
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
    boundsHalfW: 0.25,
    boundsHalfD: 0.2,
    boundsHeight: 0.35,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 42,
    declaredVertices: 2350,
    sculptFn: sculptEmbossedBuckleBrocadeSash,
  },
];
