/**
 * @file src/content/packs/wardrobe/route_c_cloaks_hair_expressions/sculptorsCloaksAndGear.js
 * 20 bespoke 3D micro-voxel sculptors & Route C specifications for Groups 1-3:
 * - Group 1: 8 Cloaks & Mantles
 * - Group 2: 6 Scarves & Robe Hems
 * - Group 3: 6 Pauldrons, Travel Hats & Backpacks
 */

import {
  CH_EMPTY,
  CH_PRIMARY,
  CH_SECONDARY,
  CH_FIXED,
  SHADE_BASE,
  SHADE_DARK,
  SHADE_LIGHT,
  RouteCVoxelGrid,
} from './routeCVoxelMesher.js';

const HW_AGED_BRASS = 0xc69846;
const HW_DARK_IRON = 0x464e59;
const HW_STERLING_SILVER = 0xd3dbe6;
const HW_STAR_GOLD = 0xd9ad4e;
const HW_BONE_TOGGLE = 0xe8dfc8;
const HW_SADDLE_FIXED = 0x4a3222;
const HW_WHITE_FEATHER = 0xf2eee4;

const FULL_FACE_EXPRESSIONS = ['neutral', 'warm_smile', 'combat_glare', 'blink_soft', 'surprised'];
const FULL_FACE_SLOTS = ['brow', 'eyelid', 'mouth'];

/* ============================================================================
 * Group 1: Cloaks & Mantles (8 sculptors)
 * ========================================================================== */

function sculptAshWoolCloak() {
  const g = new RouteCVoxelGrid(22, 28, 16, 0.035);
  g.octagonalShellBand(11, 8, 22, 26, 6, 5, 2, CH_SECONDARY, SHADE_BASE);
  g.box(8, 22, 9, 14, 26, 14, CH_EMPTY);
  for (let vy = 1; vy <= 22; vy += 1) {
    const flare = Math.round((22 - vy) * 0.14);
    const zB = Math.max(2, 5 - Math.round((22 - vy) * 0.1));
    const sh = ((vy >> 2) & 1) === 0 ? SHADE_BASE : SHADE_DARK;
    g.box(Math.max(2, 4 - flare), vy, zB, Math.min(19, 17 + flare), vy, zB + 1, CH_PRIMARY, sh);
  }
  g.box(2, 0, 2, 19, 1, 4, CH_SECONDARY, SHADE_LIGHT);
  g.box(7, 22, 12, 14, 23, 13, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptOilskinCape() {
  const g = new RouteCVoxelGrid(24, 28, 16, 0.035);
  g.octagonalShellBand(12, 8, 23, 26, 6, 5, 2, CH_SECONDARY, SHADE_DARK);
  g.box(9, 23, 9, 15, 26, 14, CH_EMPTY);
  g.octagonalShellBand(12, 7, 17, 23, 8, 6, 2, CH_SECONDARY, SHADE_BASE);
  g.box(8, 17, 8, 16, 23, 14, CH_EMPTY);
  for (let vy = 0; vy <= 18; vy += 1) {
    const flare = Math.round((18 - vy) * 0.15);
    const zB = Math.max(2, 4 - Math.round((18 - vy) * 0.1));
    g.box(Math.max(2, 4 - flare), vy, zB, Math.min(21, 20 + flare), vy, zB + 1, CH_PRIMARY, SHADE_BASE);
  }
  g.box(9, 22, 12, 15, 23, 13, CH_FIXED, HW_AGED_BRASS);
  g.setFixed(5, 1, 2, HW_AGED_BRASS);
  g.setFixed(19, 1, 2, HW_AGED_BRASS);
  return g;
}

function sculptFurCollarMantle() {
  const g = new RouteCVoxelGrid(24, 30, 18, 0.035);
  // Thick stepped wolf-fur collar wrap around shoulders & neck (CH_SECONDARY)
  g.octagonalShellBand(12, 9, 22, 28, 8, 6, 3, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 22, 11, 16, 28, 16, CH_EMPTY);
  for (let vy = 1; vy <= 22; vy += 1) {
    const flare = Math.round((22 - vy) * 0.14);
    const zB = Math.max(2, 5 - Math.round((22 - vy) * 0.1));
    const sh = (vy & 2) === 0 ? SHADE_BASE : SHADE_DARK;
    g.box(Math.max(2, 4 - flare), vy, zB, Math.min(21, 20 + flare), vy, zB + 2, CH_PRIMARY, sh);
  }
  g.box(2, 0, 2, 21, 1, 4, CH_SECONDARY, SHADE_DARK);
  g.box(8, 21, 13, 10, 23, 14, CH_FIXED, HW_DARK_IRON);
  g.box(14, 21, 13, 16, 23, 14, CH_FIXED, HW_DARK_IRON);
  g.box(10, 22, 13, 14, 22, 14, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptShortHuntCape() {
  const g = new RouteCVoxelGrid(22, 20, 16, 0.032);
  g.octagonalShellBand(11, 8, 14, 18, 6, 5, 2, CH_SECONDARY, SHADE_DARK);
  g.box(8, 14, 9, 14, 18, 14, CH_EMPTY);
  // Asymmetric waist-length hunter half-cape keeping bow arm free
  for (let vy = 1; vy <= 14; vy += 1) {
    const zB = Math.max(2, 5 - Math.round((14 - vy) * 0.14));
    const sh = (vy & 1) === 0 ? SHADE_BASE : SHADE_DARK;
    g.box(3, vy, zB, 17, vy, zB + 1, CH_PRIMARY, sh);
  }
  g.box(3, 0, 2, 17, 1, 4, CH_SECONDARY, SHADE_LIGHT);
  g.box(7, 14, 12, 10, 16, 13, CH_FIXED, HW_BONE_TOGGLE);
  return g;
}

function sculptStarweaveMageCloak() {
  const g = new RouteCVoxelGrid(24, 30, 16, 0.035);
  g.octagonalShellBand(12, 8, 24, 28, 7, 5, 1, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 24, 9, 16, 28, 14, CH_EMPTY);
  for (let vy = 0; vy <= 24; vy += 1) {
    const flare = Math.round((24 - vy) * 0.13);
    const zB = Math.max(2, 4 - Math.round((24 - vy) * 0.08));
    g.box(Math.max(2, 4 - flare), vy, zB, Math.min(21, 20 + flare), vy, zB + 1, CH_PRIMARY, SHADE_BASE);
  }
  g.box(11, 4, 2, 13, 23, 3, CH_SECONDARY, SHADE_LIGHT);
  for (const sy of [6, 11, 16, 21]) {
    g.setFixed(12, sy, 2, HW_STAR_GOLD);
  }
  g.box(8, 23, 11, 16, 24, 12, CH_FIXED, HW_STERLING_SILVER);
  return g;
}

function sculptIronclaspTravelCape() {
  const g = new RouteCVoxelGrid(22, 28, 16, 0.035);
  g.octagonalShellBand(11, 8, 21, 26, 7, 5, 2, CH_PRIMARY, SHADE_DARK);
  g.box(8, 21, 9, 14, 26, 14, CH_EMPTY);
  for (let vy = 1; vy <= 21; vy += 1) {
    const flare = Math.round((21 - vy) * 0.14);
    const zB = Math.max(2, 5 - Math.round((21 - vy) * 0.1));
    g.box(Math.max(2, 4 - flare), vy, zB, Math.min(19, 18 + flare), vy, zB + 1, CH_PRIMARY, SHADE_BASE);
  }
  g.box(2, 0, 2, 19, 2, 4, CH_SECONDARY, SHADE_DARK);
  g.box(7, 21, 12, 15, 23, 13, CH_FIXED, HW_DARK_IRON);
  return g;
}

function sculptDoubleCapelet() {
  const g = new RouteCVoxelGrid(24, 22, 16, 0.032);
  // Upper shorter shoulder tier (CH_SECONDARY) overhanging lower mid-back tier (CH_PRIMARY)
  g.octagonalShellBand(12, 8, 15, 20, 8, 6, 2, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 15, 9, 16, 20, 14, CH_EMPTY);
  for (let vy = 1; vy <= 15; vy += 1) {
    const zB = Math.max(2, 4 - Math.round((15 - vy) * 0.12));
    g.box(3, vy, zB, 21, vy, zB + 1, CH_PRIMARY, (vy & 1) === 0 ? SHADE_BASE : SHADE_DARK);
  }
  g.box(3, 0, 2, 21, 1, 4, CH_SECONDARY, SHADE_BASE);
  g.box(9, 17, 12, 15, 19, 13, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptSnowguardGreatcloak() {
  const g = new RouteCVoxelGrid(24, 30, 18, 0.035);
  g.octagonalShellBand(12, 9, 23, 28, 7, 6, 2, CH_SECONDARY, SHADE_LIGHT);
  g.box(9, 23, 11, 15, 28, 16, CH_EMPTY);
  for (let vy = 2; vy <= 23; vy += 1) {
    const flare = Math.round((23 - vy) * 0.14);
    const zB = Math.max(2, 5 - Math.round((23 - vy) * 0.1));
    g.box(Math.max(2, 4 - flare), vy, zB, Math.min(21, 20 + flare), vy, zB + 2, CH_PRIMARY, SHADE_BASE);
  }
  g.box(2, 0, 2, 21, 2, 5, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 22, 13, 16, 24, 14, CH_FIXED, HW_DARK_IRON);
  return g;
}

/* ============================================================================
 * Group 2: Scarves & Robe Hems (6 sculptors)
 * ========================================================================== */

function sculptPlaidWrapScarf() {
  const g = new RouteCVoxelGrid(18, 16, 18, 0.024);
  // Thick coiled neck wrap with alternating plaid check voxels (CH_PRIMARY + CH_SECONDARY)
  for (let vy = 9; vy <= 14; vy += 1) {
    const ch = (vy & 1) === 0 ? CH_PRIMARY : CH_SECONDARY;
    g.octagonalShellBand(9, 9, vy, vy, 6, 6, 2, ch, SHADE_BASE);
  }
  // Draped front scarf tail hanging down chest to vy = 0 with fringe & brass pin
  for (let vy = 1; vy <= 9; vy += 1) {
    const ch = (vy & 1) === 0 ? CH_PRIMARY : CH_SECONDARY;
    g.box(6, vy, 13, 10, vy, 15, ch, SHADE_LIGHT);
  }
  g.box(6, 0, 13, 10, 1, 15, CH_SECONDARY, SHADE_DARK);
  g.box(9, 9, 14, 11, 10, 15, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptChunkyWoolMuffler() {
  const g = new RouteCVoxelGrid(18, 18, 18, 0.024);
  g.octagonalShellBand(9, 9, 11, 16, 6, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.pipingBorderBand(9, 9, 16, 6, 6, CH_SECONDARY);
  // Front & rear long knitted tails reaching vy = 0
  g.box(10, 1, 13, 13, 11, 15, CH_PRIMARY, SHADE_LIGHT);
  g.box(6, 3, 2, 9, 11, 4, CH_PRIMARY, SHADE_DARK);
  g.box(10, 0, 13, 13, 1, 15, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 11, 14, 10, 12, 15, CH_FIXED, HW_BONE_TOGGLE);
  return g;
}

function sculptLeatherGorget() {
  const g = new RouteCVoxelGrid(20, 12, 18, 0.024);
  // Moulded boiled-leather neck & upper collarbone guard (CH_PRIMARY + CH_SECONDARY trim)
  g.octagonalShellBand(10, 9, 0, 4, 8, 7, 2, CH_PRIMARY, SHADE_DARK);
  g.pipingBorderBand(10, 9, 0, 8, 7, CH_SECONDARY);
  g.octagonalShellBand(10, 9, 4, 9, 5, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 9, 9, 10, 5, 5, 1, CH_SECONDARY, SHADE_LIGHT);
  // Iron throat rivets & side strap buckles (CH_FIXED)
  g.box(4, 3, 9, 4, 5, 10, CH_FIXED, HW_DARK_IRON);
  g.box(16, 3, 9, 16, 5, 10, CH_FIXED, HW_DARK_IRON);
  g.setFixed(10, 3, 15, HW_AGED_BRASS);
  return g;
}

function sculptSlitRobeHem() {
  const g = new RouteCVoxelGrid(22, 24, 20, 0.03);
  g.octagonalShellBand(11, 10, 19, 22, 6, 5, 2, CH_SECONDARY, SHADE_BASE);
  g.octagonalShellBand(11, 10, 10, 19, 8, 7, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(11, 10, 1, 10, 9, 8, 2, CH_PRIMARY, SHADE_DARK);
  g.pipingBorderBand(11, 10, 0, 9, 8, CH_SECONDARY);
  g.box(7, 0, 6, 15, 21, 14, CH_EMPTY);
  // Deep left & right riding slits for combat stride
  g.box(1, 0, 8, 4, 11, 12, CH_EMPTY);
  g.box(18, 0, 8, 21, 11, 12, CH_EMPTY);
  g.box(10, 20, 15, 12, 22, 16, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptPleatedBattleKilt() {
  const g = new RouteCVoxelGrid(22, 18, 18, 0.03);
  g.octagonalShellBand(11, 9, 13, 16, 7, 6, 2, CH_SECONDARY, SHADE_DARK);
  // Thick pleated battle tasset skirt panels with vertical dark/light ridges
  g.octagonalShellBand(11, 9, 1, 13, 8, 7, 2, CH_PRIMARY, SHADE_BASE);
  for (let vx = 4; vx <= 18; vx += 3) {
    g.box(vx, 1, 15, vx, 12, 16, CH_PRIMARY, SHADE_DARK);
    g.box(vx, 1, 2, vx, 12, 3, CH_PRIMARY, SHADE_DARK);
  }
  g.pipingBorderBand(11, 9, 0, 8, 7, CH_SECONDARY);
  g.box(7, 0, 5, 15, 15, 13, CH_EMPTY);
  // Front iron belt buckle & riveted tasset studs (CH_FIXED)
  g.box(10, 13, 15, 12, 16, 16, CH_FIXED, HW_DARK_IRON);
  g.setFixed(7, 12, 15, HW_AGED_BRASS);
  g.setFixed(15, 12, 15, HW_AGED_BRASS);
  return g;
}

function sculptTrimmedWaistTabard() {
  const g = new RouteCVoxelGrid(20, 18, 16, 0.028);
  g.octagonalShellBand(10, 8, 13, 16, 7, 5, 2, CH_SECONDARY, SHADE_BASE);
  // Long front & rear embroidered waist tabard panels dropping to vy = 0
  g.box(7, 1, 13, 13, 13, 14, CH_PRIMARY, SHADE_BASE);
  g.box(7, 1, 2, 13, 13, 3, CH_PRIMARY, SHADE_DARK);
  g.box(6, 0, 13, 14, 2, 14, CH_SECONDARY, SHADE_LIGHT);
  g.box(6, 0, 2, 14, 2, 3, CH_SECONDARY, SHADE_LIGHT);
  g.box(9, 13, 13, 11, 16, 15, CH_FIXED, HW_STAR_GOLD);
  return g;
}

/* ============================================================================
 * Group 3: Pauldrons, Travel Hats & Backpacks (6 sculptors)
 * ========================================================================== */

function sculptSingleIronPauldron() {
  const g = new RouteCVoxelGrid(24, 16, 16, 0.03);
  // Diagonal leather chest harness strap across torso (CH_PRIMARY + CH_SECONDARY)
  for (let s = 0; s < 12; s += 1) {
    g.box(5 + s, 12 - (s >> 1), 5, 7 + s, 13 - (s >> 1), 11, CH_SECONDARY, SHADE_DARK);
  }
  g.box(7, 5, 6, 17, 13, 10, CH_EMPTY);
  // Stepped 3-lame dark-iron left shoulder pauldron with padded arming liner
  g.box(2, 6, 4, 8, 13, 12, CH_PRIMARY, SHADE_BASE);
  g.box(1, 9, 4, 7, 14, 12, CH_FIXED, HW_DARK_IRON);
  g.box(2, 0, 5, 5, 8, 11, CH_SECONDARY, SHADE_BASE);
  g.box(11, 8, 11, 13, 10, 12, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptHidePauldronMantle() {
  const g = new RouteCVoxelGrid(26, 14, 16, 0.03);
  // Twin layered beast-hide shoulder guards joined by laced leather collar strap
  g.octagonalShellBand(13, 8, 6, 11, 8, 5, 2, CH_SECONDARY, SHADE_DARK);
  g.box(8, 6, 6, 18, 11, 10, CH_EMPTY);
  g.box(2, 2, 4, 8, 12, 12, CH_PRIMARY, SHADE_BASE);
  g.box(18, 2, 4, 24, 12, 12, CH_PRIMARY, SHADE_BASE);
  g.box(2, 0, 5, 7, 3, 11, CH_SECONDARY, SHADE_LIGHT);
  g.box(19, 0, 5, 24, 3, 11, CH_SECONDARY, SHADE_LIGHT);
  // Bone fang toggles & iron chest buckle (CH_FIXED)
  g.box(12, 7, 13, 14, 10, 14, CH_FIXED, HW_DARK_IRON);
  g.setFixed(5, 11, 12, HW_BONE_TOGGLE);
  g.setFixed(21, 11, 12, HW_BONE_TOGGLE);
  return g;
}

function sculptWidebrimTravelHat() {
  const g = new RouteCVoxelGrid(24, 12, 24, 0.025);
  // Broad sun-and-rain travel brim grounded at vy = 0..1 with piped rim
  g.octagonalShellBand(12, 12, 0, 1, 10, 10, 5, CH_PRIMARY, SHADE_DARK);
  g.pipingBorderBand(12, 12, 1, 10, 10, CH_SECONDARY);
  // Stepped pinched travel crown & buckled hatband
  g.octagonalShellBand(12, 12, 2, 3, 6, 6, 2, CH_SECONDARY, SHADE_LIGHT);
  g.octagonalShellBand(12, 12, 4, 8, 6, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(12, 12, 8, 9, 4, 4, 4, CH_PRIMARY, SHADE_LIGHT);
  g.box(8, 0, 8, 16, 4, 16, CH_EMPTY);
  g.box(11, 2, 18, 13, 4, 19, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptFeatheredHunterHat() {
  const g = new RouteCVoxelGrid(20, 14, 22, 0.025);
  // Angled alpine hunter felt brim upturned on left side
  g.octagonalShellBand(10, 11, 0, 1, 7, 8, 3, CH_PRIMARY, SHADE_DARK);
  g.box(2, 1, 7, 4, 5, 15, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 11, 2, 3, 6, 6, 2, CH_SECONDARY, SHADE_BASE);
  g.octagonalShellBand(10, 11, 4, 8, 5, 6, 5, CH_PRIMARY, SHADE_BASE);
  g.box(6, 0, 7, 14, 3, 15, CH_EMPTY);
  // Brass badge & tall angled white-tipped hawk feather on left crown (CH_FIXED)
  g.box(3, 3, 11, 4, 5, 12, CH_FIXED, HW_AGED_BRASS);
  for (let f = 0; f < 6; f += 1) {
    g.box(3, 5 + f, 11 - (f >> 1), 4, 6 + f, 12 - (f >> 1), CH_FIXED, HW_WHITE_FEATHER);
  }
  return g;
}

function sculptOxhideRucksack() {
  const g = new RouteCVoxelGrid(20, 22, 16, 0.03);
  // Shoulder harness straps wrapping forward (+Z) & main oxhide pack body on back (-Z)
  g.box(4, 6, 8, 6, 19, 13, CH_SECONDARY, SHADE_DARK);
  g.box(14, 6, 8, 16, 19, 13, CH_SECONDARY, SHADE_DARK);
  g.box(4, 0, 2, 16, 17, 8, CH_PRIMARY, SHADE_BASE);
  // Top weather flap & twin vertical buckle straps (CH_SECONDARY + CH_FIXED)
  g.box(4, 14, 2, 16, 19, 9, CH_SECONDARY, SHADE_LIGHT);
  g.box(6, 3, 1, 7, 18, 2, CH_SECONDARY, SHADE_DARK);
  g.box(13, 3, 1, 14, 18, 2, CH_SECONDARY, SHADE_DARK);
  g.setFixed(6, 11, 1, HW_AGED_BRASS);
  g.setFixed(13, 11, 1, HW_AGED_BRASS);
  // Side canteen pocket
  g.box(2, 2, 3, 4, 9, 7, CH_FIXED, HW_SADDLE_FIXED);
  return g;
}

function sculptMarchBedrollPack() {
  const g = new RouteCVoxelGrid(22, 20, 16, 0.03);
  // Crossed march shoulder straps & compact canvas field pack
  g.box(5, 5, 8, 7, 17, 13, CH_SECONDARY, SHADE_DARK);
  g.box(15, 5, 8, 17, 17, 13, CH_SECONDARY, SHADE_DARK);
  g.box(5, 0, 3, 17, 13, 8, CH_PRIMARY, SHADE_BASE);
  // Upper strapped wool blanket roll (stepped rectangular prism, zero smooth shapes)
  g.box(3, 13, 2, 19, 18, 8, CH_SECONDARY, SHADE_LIGHT);
  g.box(7, 13, 1, 8, 18, 8, CH_FIXED, HW_SADDLE_FIXED);
  g.box(14, 13, 1, 15, 18, 8, CH_FIXED, HW_SADDLE_FIXED);
  g.setFixed(7, 15, 1, HW_DARK_IRON);
  g.setFixed(14, 15, 1, HW_DARK_IRON);
  return g;
}

export const CLOAKS_AND_GEAR_SPECS = [
  // Group 1: 8 Cloaks & Mantles
  {
    id: 'c6_rc_cloak_ash_wool',
    name: '灰绒斗篷',
    nameEn: 'Ash Fulled-Wool Cloak',
    lore: '采用缩绒厚羊毛双针锁边缝制，能挡住山道夜风与细雨，胸前黄铜横扣一按即开，是商队护卫最耐穿的常备外披。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.058,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_frontier_cloaks',
    acquisitionChannels: ['adventurer_guild_shop', 'town_tailor_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_ash_fulled_wool',
    defaultSecondaryDyeId: 'dye_oat_piping_trim',
    defaultPrimaryHex: 0x585e66,
    defaultSecondaryHex: 0xb5a689,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_siege_frame'],
    tags: ['wardrobe', 'cloak_backpiece', 'route_c', 'wool_cloak', 'wayfarer'],
    boundsHalfW: 0.38,
    boundsHalfD: 0.28,
    boundsHeight: 0.96,
    voxelSizeMeters: 0.035,
    declaredPrimitives: 48,
    declaredVertices: 2500,
    sculptFn: sculptAshWoolCloak,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'cloak_tail_hem',
          anchorBoneId: 'spine',
          swingWeightRange: [0.22, 0.92],
          stiffness: 0.38,
          damping: 0.24,
          windResponse: 0.72,
        },
      ],
      anchorSockets: ['cape.root', 'shoulder.L', 'shoulder.R'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'fulled_wool_matte',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_cloak_oilskin_cape',
    name: '油布披风',
    nameEn: 'Waxed Oilskin Rain Cape',
    lore: '灰港船帆坊以熟桐油与蜂蜡反复浸涂密织帆布制成，双层导水护肩让暴雨顺檐滑落，海风再大也不会贴身透湿。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.062,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'route_c_frontier_cloaks',
    acquisitionChannels: ['greyharbor_harbor_quartermaster', 'coastal_port_tailor'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_harbor_slate_oilskin',
    defaultSecondaryDyeId: 'dye_beeswax_ochre',
    defaultPrimaryHex: 0x2e4a52,
    defaultSecondaryHex: 0x9c7b46,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_siege_frame'],
    tags: ['wardrobe', 'cloak_backpiece', 'route_c', 'oilskin', 'rainproof'],
    boundsHalfW: 0.42,
    boundsHalfD: 0.28,
    boundsHeight: 0.96,
    voxelSizeMeters: 0.035,
    declaredPrimitives: 52,
    declaredVertices: 2650,
    sculptFn: sculptOilskinCape,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'oilskin_lower_drape',
          anchorBoneId: 'spine',
          swingWeightRange: [0.16, 0.78],
          stiffness: 0.52,
          damping: 0.3,
          windResponse: 0.58,
        },
      ],
      anchorSockets: ['cape.root', 'shoulder.L', 'shoulder.R'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'waxed_oilskin_satin',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_cloak_fur_collar_mantle',
    name: '毛领大氅',
    nameEn: 'Fur-Collared Heavy Winter Mantle',
    lore: '北境铁荆边塞皮匠缝制的加厚呢绒大氅，领圈整幅灰狼厚毛能护住后颈与耳廓，黑铁链扣在冰天雪地戴手套也能解开。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.068,
    polityId: 'marches_ironthorn',
    collectionId: 'route_c_frontier_cloaks',
    acquisitionChannels: ['ironthorn_bastion_quartermaster', 'steppe_caravan_trader'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_ironthorn_charcoal_wool',
    defaultSecondaryDyeId: 'dye_frost_wolf_ash_fur',
    defaultPrimaryHex: 0x323740,
    defaultSecondaryHex: 0xc4bfb4,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_siege_frame'],
    tags: ['wardrobe', 'cloak_backpiece', 'route_c', 'fur_collar', 'winter_mantle'],
    boundsHalfW: 0.42,
    boundsHalfD: 0.32,
    boundsHeight: 1.02,
    voxelSizeMeters: 0.035,
    declaredPrimitives: 58,
    declaredVertices: 2950,
    sculptFn: sculptFurCollarMantle,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'heavy_mantle_skirt',
          anchorBoneId: 'spine',
          swingWeightRange: [0.14, 0.74],
          stiffness: 0.56,
          damping: 0.34,
          windResponse: 0.48,
        },
      ],
      anchorSockets: ['cape.root', 'shoulder.L', 'shoulder.R'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'brushed_heavy_broadcloth',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_cloak_short_hunt_cape',
    name: '短款猎披',
    nameEn: 'Waist-Length Forest Hunter Cape',
    lore: '翠环林地巡林客偏爱的齐腰斜裁短披，右肩留出拉弓搭箭余量，粗麻混纺面料穿荆棘灌木不易勾丝挂枝。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.054,
    polityId: 'concord_emerald_bough',
    collectionId: 'route_c_frontier_cloaks',
    acquisitionChannels: ['emeraldbough_weaver', 'adventurer_guild_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_pine_needle_green',
    defaultSecondaryDyeId: 'dye_birch_bark_tan',
    defaultPrimaryHex: 0x35523c,
    defaultSecondaryHex: 0xa6895b,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST', 'UPPER_ARM_R'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_siege_frame'],
    tags: ['wardrobe', 'cloak_backpiece', 'route_c', 'short_cape', 'hunter'],
    boundsHalfW: 0.35,
    boundsHalfD: 0.25,
    boundsHeight: 0.64,
    voxelSizeMeters: 0.032,
    declaredPrimitives: 42,
    declaredVertices: 2100,
    sculptFn: sculptShortHuntCape,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'short_cape_flutter_hem',
          anchorBoneId: 'chest',
          swingWeightRange: [0.28, 0.95],
          stiffness: 0.3,
          damping: 0.2,
          windResponse: 0.84,
        },
      ],
      anchorSockets: ['cape.root', 'shoulder.L'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'homespun_linen_twill',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_cloak_starweave_mage',
    name: '星纹法披',
    nameEn: 'Star-Stitched Scholar Cloak',
    lore: '星陨观星台学徒以靛蓝细绒缝制的立领法披，背脊中线嵌有镀金铜星扣点，内层暗袋方便随手收纳施法炭笔与星表。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.064,
    polityId: 'neutral_astral_monastic_order',
    collectionId: 'route_c_frontier_cloaks',
    acquisitionChannels: ['astral_orrery_spire', 'royal_university_bookshop'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_astral_night_indigo',
    defaultSecondaryDyeId: 'dye_star_thread_gold',
    defaultPrimaryHex: 0x242d52,
    defaultSecondaryHex: 0xd6b563,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_siege_frame'],
    tags: ['wardrobe', 'cloak_backpiece', 'route_c', 'starweave', 'mage_cloak'],
    boundsHalfW: 0.42,
    boundsHalfD: 0.28,
    boundsHeight: 1.02,
    voxelSizeMeters: 0.035,
    declaredPrimitives: 52,
    declaredVertices: 2650,
    sculptFn: sculptStarweaveMageCloak,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'mage_cloak_train',
          anchorBoneId: 'spine',
          swingWeightRange: [0.24, 0.94],
          stiffness: 0.34,
          damping: 0.22,
          windResponse: 0.78,
        },
      ],
      anchorSockets: ['cape.root', 'shoulder.L', 'shoulder.R'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'fine_velveteen_weave',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_cloak_ironclasp_travel',
    name: '铁扣旅披',
    nameEn: 'Iron-Clasped Road Travel Cloak',
    lore: '驿站裁缝用耐磨双股粗呢裁成的长途旅披，下摆加缝一圈防泥滚边，黑铁大方扣结实抗摔，适合常年露宿野外的佣兵。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.060,
    polityId: 'commonwealth_copperanvil',
    collectionId: 'route_c_frontier_cloaks',
    acquisitionChannels: ['adventurer_guild_shop', 'roadside_coaching_inn'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_road_peat_brown',
    defaultSecondaryDyeId: 'dye_mudguard_slate',
    defaultPrimaryHex: 0x4f3d30,
    defaultSecondaryHex: 0x333840,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_siege_frame'],
    tags: ['wardrobe', 'cloak_backpiece', 'route_c', 'ironclasp', 'mercenary'],
    boundsHalfW: 0.38,
    boundsHalfD: 0.28,
    boundsHeight: 0.95,
    voxelSizeMeters: 0.035,
    declaredPrimitives: 48,
    declaredVertices: 2450,
    sculptFn: sculptIronclaspTravelCape,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'travel_cloak_hem',
          anchorBoneId: 'spine',
          swingWeightRange: [0.2, 0.88],
          stiffness: 0.42,
          damping: 0.26,
          windResponse: 0.68,
        },
      ],
      anchorSockets: ['cape.root', 'shoulder.L', 'shoulder.R'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'coarse_twill_wool',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_cloak_double_capelet',
    name: '双层肩披',
    nameEn: 'Double-Tiered Coachman Capelet',
    lore: '晨星驿路马车夫与巡城卫士常穿的上下双层短肩披，上层挡雨护肩、下层护住后背腰眼，骑马疾驰时衣摆轻快不缠鞍。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.056,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_frontier_cloaks',
    acquisitionChannels: ['royal_coaching_tailor', 'town_tailor_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_coachman_burgundy',
    defaultSecondaryDyeId: 'dye_warm_buff_trim',
    defaultPrimaryHex: 0x6b2830,
    defaultSecondaryHex: 0xc29e63,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_siege_frame'],
    tags: ['wardrobe', 'cloak_backpiece', 'route_c', 'double_capelet', 'rider'],
    boundsHalfW: 0.38,
    boundsHalfD: 0.26,
    boundsHeight: 0.70,
    voxelSizeMeters: 0.032,
    declaredPrimitives: 46,
    declaredVertices: 2350,
    sculptFn: sculptDoubleCapelet,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'upper_tier_valance',
          anchorBoneId: 'chest',
          swingWeightRange: [0.18, 0.66],
          stiffness: 0.45,
          damping: 0.25,
          windResponse: 0.64,
        },
        {
          zoneId: 'lower_tier_capelet',
          anchorBoneId: 'spine',
          swingWeightRange: [0.25, 0.86],
          stiffness: 0.36,
          damping: 0.22,
          windResponse: 0.76,
        },
      ],
      anchorSockets: ['cape.root', 'shoulder.L', 'shoulder.R'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'layered_melton_wool',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_cloak_snowguard_great',
    name: '防风雪氅',
    nameEn: 'Snowguard Felted Greatcloak',
    lore: '高山隘口向导专用的加厚毡化羊毛雪氅，内里夹缝防风密棉，下摆压有重滚边防止暴风掀开衣角灌入寒气。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.070,
    polityId: 'marches_ironthorn',
    collectionId: 'route_c_frontier_cloaks',
    acquisitionChannels: ['ironthorn_bastion_quartermaster', 'adventurer_guild_shop'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_glacier_slate_blue',
    defaultSecondaryDyeId: 'dye_snowdrift_ivory',
    defaultPrimaryHex: 0x3b4d5e,
    defaultSecondaryHex: 0xdcd8cc,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_siege_frame'],
    tags: ['wardrobe', 'cloak_backpiece', 'route_c', 'snowguard', 'alpine'],
    boundsHalfW: 0.42,
    boundsHalfD: 0.32,
    boundsHeight: 1.02,
    voxelSizeMeters: 0.035,
    declaredPrimitives: 54,
    declaredVertices: 2800,
    sculptFn: sculptSnowguardGreatcloak,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'snowguard_weighted_hem',
          anchorBoneId: 'spine',
          swingWeightRange: [0.12, 0.68],
          stiffness: 0.6,
          damping: 0.36,
          windResponse: 0.44,
        },
      ],
      anchorSockets: ['cape.root', 'shoulder.L', 'shoulder.R'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'felted_alpine_fleece',
      dualDyeMaskReady: true,
    },
  },

  // Group 2: 6 Scarves & Robe Hems
  {
    id: 'c6_rc_scarf_plaid_wrap',
    name: '格纹围巾',
    nameEn: 'Woven Plaid Neck Scarf',
    lore: '河谷村镇织机织出的双色交错格纹软毛围巾，绕颈两圈再用黄铜别针固定垂尾，深秋赶路既暖嗓子又耐看。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_scarves_and_hems',
    acquisitionChannels: ['town_tailor_shop', 'roadside_coaching_haberdasher'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_hearth_brick_red',
    defaultSecondaryDyeId: 'dye_barley_cream',
    defaultPrimaryHex: 0x8f332a,
    defaultSecondaryHex: 0xd9c79e,
    bodyMask: ['NECK', 'CHEST'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['neck', 'chest'],
    incompatibleTags: ['sealed_gorget_helm'],
    tags: ['wardrobe', 'upper_outfit', 'route_c', 'plaid_scarf', 'neckwear'],
    boundsHalfW: 0.22,
    boundsHalfD: 0.22,
    boundsHeight: 0.38,
    voxelSizeMeters: 0.024,
    declaredPrimitives: 40,
    declaredVertices: 1950,
    sculptFn: sculptPlaidWrapScarf,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'scarf_chest_tail',
          anchorBoneId: 'neck',
          swingWeightRange: [0.3, 0.94],
          stiffness: 0.28,
          damping: 0.2,
          windResponse: 0.82,
        },
      ],
      anchorSockets: ['neck', 'chest'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'brushed_tartan_wool',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_scarf_chunky_wool',
    name: '粗毛长巾',
    nameEn: 'Chunky Knit Long Muffler',
    lore: '牧羊人手纺粗毛线织成的厚实长围巾，前后双垂尾带流苏穗头，扎进骨制扣眼里奔跑跳跃也不易散落。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.038,
    polityId: 'neutral_steppe_nomad_khanate',
    collectionId: 'route_c_scarves_and_hems',
    acquisitionChannels: ['steppe_caravan_trader', 'adventurer_guild_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_unbleached_fleece',
    defaultSecondaryDyeId: 'dye_madder_rust',
    defaultPrimaryHex: 0xcfc4ac,
    defaultSecondaryHex: 0x9c4a32,
    bodyMask: ['NECK', 'CHEST', 'BACK'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['neck', 'chest', 'spine'],
    incompatibleTags: ['sealed_gorget_helm'],
    tags: ['wardrobe', 'upper_outfit', 'route_c', 'wool_muffler', 'winter'],
    boundsHalfW: 0.22,
    boundsHalfD: 0.22,
    boundsHeight: 0.42,
    voxelSizeMeters: 0.024,
    declaredPrimitives: 42,
    declaredVertices: 2050,
    sculptFn: sculptChunkyWoolMuffler,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'muffler_front_tail',
          anchorBoneId: 'neck',
          swingWeightRange: [0.28, 0.92],
          stiffness: 0.3,
          damping: 0.22,
          windResponse: 0.8,
        },
        {
          zoneId: 'muffler_back_tail',
          anchorBoneId: 'neck',
          swingWeightRange: [0.26, 0.9],
          stiffness: 0.32,
          damping: 0.22,
          windResponse: 0.78,
        },
      ],
      anchorSockets: ['neck', 'chest'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'chunky_handknit_yarn',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_gorget_boiled_leather',
    name: '皮革护领',
    nameEn: 'Boiled-Leather Neck Gorget',
    lore: '浸蜡硬牛皮塑形而成的贴颈护领，上缘包有软鹿皮防磨下巴，两侧黑铁铆扣能稳稳架开流矢与冷刃劈削。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'marches_ironthorn',
    collectionId: 'route_c_scarves_and_hems',
    acquisitionChannels: ['ironthorn_bastion_quartermaster', 'adventurer_guild_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_boiled_oxhide_brown',
    defaultSecondaryDyeId: 'dye_buckskin_collar_trim',
    defaultPrimaryHex: 0x4d3423,
    defaultSecondaryHex: 0x9e7b52,
    bodyMask: ['NECK', 'CHEST'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['neck', 'chest', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['sealed_gorget_helm'],
    tags: ['wardrobe', 'upper_outfit', 'route_c', 'leather_gorget', 'armor_trim'],
    boundsHalfW: 0.24,
    boundsHalfD: 0.22,
    boundsHeight: 0.28,
    voxelSizeMeters: 0.024,
    declaredPrimitives: 38,
    declaredVertices: 1850,
    sculptFn: sculptLeatherGorget,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [],
      anchorSockets: ['neck', 'chest', 'shoulder.L', 'shoulder.R'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'waxed_cuir_bouilli',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_hem_slit_robe_skirt',
    name: '开衩袍摆',
    nameEn: 'Side-Slit Adventurer Robe Skirt',
    lore: '专为随队施法者改良的高开衩长袍下摆，两侧留足跨步攀爬空间，底边密缝耐磨双色织带，涉过浅滩也不拖泥带水。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'neutral_astral_monastic_order',
    collectionId: 'route_c_scarves_and_hems',
    acquisitionChannels: ['astral_orrery_spire', 'town_tailor_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_scholar_slate_blue',
    defaultSecondaryDyeId: 'dye_pale_gold_edging',
    defaultPrimaryHex: 0x2f3e5c,
    defaultSecondaryHex: 0xcfb16b,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    incompatibleTags: ['full_plate_greaves_cuisses'],
    tags: ['wardrobe', 'lower_outfit', 'route_c', 'slit_robe_hem', 'caster'],
    boundsHalfW: 0.33,
    boundsHalfD: 0.30,
    boundsHeight: 0.69,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 54,
    declaredVertices: 2800,
    sculptFn: sculptSlitRobeHem,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'front_back_robe_panels',
          anchorBoneId: 'pelvis',
          swingWeightRange: [0.22, 0.88],
          stiffness: 0.35,
          damping: 0.24,
          windResponse: 0.74,
        },
      ],
      anchorSockets: ['pelvis', 'belt.L', 'belt.R'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'combed_worsted_cloth',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_hem_pleated_battle_kilt',
    name: '百褶战裙',
    nameEn: 'Pleated Leather-Trimmed Battle Kilt',
    lore: '重步兵与角斗手常束于战裤外侧的厚呢百褶护胯战裙，每道折裥内衬韧革条，腰前黑铁方扣配双铆钉稳固耐扯。',
    slot: 'lower_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'commonwealth_copperanvil',
    collectionId: 'route_c_scarves_and_hems',
    acquisitionChannels: ['copperanvil_blast_mint_armory', 'adventurer_guild_shop'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_forge_crimson_wool',
    defaultSecondaryDyeId: 'dye_charred_belt_leather',
    defaultPrimaryHex: 0x782828,
    defaultSecondaryHex: 0x3d2b20,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['SHIN_L', 'SHIN_R', 'FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: ['full_plate_greaves_cuisses'],
    tags: ['wardrobe', 'lower_outfit', 'route_c', 'battle_kilt', 'pleated'],
    boundsHalfW: 0.33,
    boundsHalfD: 0.27,
    boundsHeight: 0.51,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 52,
    declaredVertices: 2700,
    sculptFn: sculptPleatedBattleKilt,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'battle_kilt_pleats',
          anchorBoneId: 'pelvis',
          swingWeightRange: [0.15, 0.72],
          stiffness: 0.5,
          damping: 0.28,
          windResponse: 0.54,
        },
      ],
      anchorSockets: ['pelvis', 'belt.L', 'belt.R'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'heavy_pleated_serge',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_hem_trimmed_tabard',
    name: '镶边下摆',
    nameEn: 'Embroidered-Border Waist Tabard Hem',
    lore: '扣在腰封外层的刺绣镶边前后垂摆，选用挺括织锦裁出利落方角，既能遮挡行囊磨损，也常用来绣上佣兵小队色标。',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.035,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_scarves_and_hems',
    acquisitionChannels: ['brocade_silk_couture_atelier', 'adventurer_guild_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_morningstar_navy',
    defaultSecondaryDyeId: 'dye_wheat_border_gold',
    defaultPrimaryHex: 0x263e6b,
    defaultSecondaryHex: 0xd4a448,
    bodyMask: ['ABDOMEN', 'PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['SHIN_L', 'SHIN_R'],
    requiredBones: ['pelvis', 'spine', 'thigh.L', 'thigh.R'],
    incompatibleTags: ['bulky_siege_ammo_bandolier'],
    tags: ['wardrobe', 'waist_ornament', 'route_c', 'trimmed_hem', 'tabard'],
    boundsHalfW: 0.28,
    boundsHalfD: 0.24,
    boundsHeight: 0.48,
    voxelSizeMeters: 0.028,
    declaredPrimitives: 40,
    declaredVertices: 1950,
    sculptFn: sculptTrimmedWaistTabard,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'tabard_front_back_tails',
          anchorBoneId: 'pelvis',
          swingWeightRange: [0.25, 0.9],
          stiffness: 0.34,
          damping: 0.22,
          windResponse: 0.76,
        },
      ],
      anchorSockets: ['pelvis', 'belt.L', 'belt.R'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'bordered_jacquard_weave',
      dualDyeMaskReady: true,
    },
  },

  // Group 3: 6 Pauldrons, Travel Hats & Backpacks
  {
    id: 'c6_rc_pauldron_single_iron',
    name: '单侧铁肩',
    nameEn: 'Single Left-Shoulder Iron Pauldron',
    lore: '三片锻铁叠甲铆在厚牛皮衬垫上的左肩护具，靠一道斜跨胸前的宽皮带与铜扣勒紧，格挡劈砍同时不耽误右手挥剑。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.042,
    polityId: 'marches_ironthorn',
    collectionId: 'route_c_pauldrons_hats_packs',
    acquisitionChannels: ['ironthorn_bastion_quartermaster', 'adventurer_guild_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_arming_pad_russet',
    defaultSecondaryDyeId: 'dye_harness_dark_tan',
    defaultPrimaryHex: 0x6e3b28,
    defaultSecondaryHex: 0x4a3322,
    bodyMask: ['CHEST', 'UPPER_ARM_L'],
    preserveMask: ['UPPER_ARM_R', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'shoulder.L', 'upperArm.L'],
    incompatibleTags: ['heavy_plate_cuirass_overcoat'],
    tags: ['wardrobe', 'upper_outfit', 'route_c', 'single_pauldron', 'iron_armor'],
    boundsHalfW: 0.36,
    boundsHalfD: 0.24,
    boundsHeight: 0.45,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 42,
    declaredVertices: 2000,
    sculptFn: sculptSingleIronPauldron,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [],
      anchorSockets: ['shoulder.L', 'chest'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'forged_iron_and_strap',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_pauldron_hide_mantle',
    name: '兽皮肩甲',
    nameEn: 'Layered Beast-Hide Shoulder Guards',
    lore: '北境猎手以鞣制野牛厚革叠缝粗毛皮边做成的双肩护甲，领前用兽骨栓与黑铁扣锁死，扛重木或架长枪都不磨肩头。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.044,
    polityId: 'neutral_steppe_nomad_khanate',
    collectionId: 'route_c_pauldrons_hats_packs',
    acquisitionChannels: ['steppe_caravan_trader', 'ironthorn_bastion_quartermaster'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_bison_hide_umber',
    defaultSecondaryDyeId: 'dye_bleached_pelt_trim',
    defaultPrimaryHex: 0x5c3e28,
    defaultSecondaryHex: 0xc7bba3,
    bodyMask: ['CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    incompatibleTags: ['heavy_plate_cuirass_overcoat'],
    tags: ['wardrobe', 'upper_outfit', 'route_c', 'hide_pauldron', 'hunter'],
    boundsHalfW: 0.39,
    boundsHalfD: 0.24,
    boundsHeight: 0.40,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 46,
    declaredVertices: 2200,
    sculptFn: sculptHidePauldronMantle,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'pelt_fringe_trim',
          anchorBoneId: 'chest',
          swingWeightRange: [0.08, 0.32],
          stiffness: 0.72,
          damping: 0.4,
          windResponse: 0.28,
        },
      ],
      anchorSockets: ['shoulder.L', 'shoulder.R', 'chest'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'oiled_rawhide_and_pelt',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_hat_widebrim_travel',
    name: '宽檐旅帽',
    nameEn: 'Wide-Brimmed Felt Road Hat',
    lore: '硬挺兔毛毡压制的大宽檐行旅帽，帽檐滚边防塌，既能遮烈日又能挡急雨不糊视线，帽带正面扣着一枚老黄铜方牌。',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_pauldrons_hats_packs',
    acquisitionChannels: ['roadside_coaching_haberdasher', 'adventurer_guild_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_walnut_road_felt',
    defaultSecondaryDyeId: 'dye_ochre_hatband',
    defaultPrimaryHex: 0x4d382a,
    defaultSecondaryHex: 0xb88944,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'route_c', 'widebrim_hat', 'traveler'],
    boundsHalfW: 0.30,
    boundsHalfD: 0.30,
    boundsHeight: 0.26,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 44,
    declaredVertices: 2200,
    sculptFn: sculptWidebrimTravelHat,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'wide_felt_brim_edge',
          anchorBoneId: 'head',
          swingWeightRange: [0.06, 0.26],
          stiffness: 0.78,
          damping: 0.42,
          windResponse: 0.34,
        },
      ],
      anchorSockets: ['head'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'stiffened_fur_felt',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_hat_feathered_hunter',
    name: '插羽猎帽',
    nameEn: 'Feathered Alpine Hunter Cap',
    lore: '左侧帽檐微翘的林地猎手毛毡帽，铜徽座内斜插一支挺拔白羽，穿行密林时方便同伴一眼辨认方位且不挡仰射视线。',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    polityId: 'concord_emerald_bough',
    collectionId: 'route_c_pauldrons_hats_packs',
    acquisitionChannels: ['emeraldbough_weaver', 'adventurer_guild_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_moss_hunter_felt',
    defaultSecondaryDyeId: 'dye_chestnut_ribbon',
    defaultPrimaryHex: 0x36523b,
    defaultSecondaryHex: 0x7d4b2d,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'route_c', 'hunter_hat', 'feather'],
    boundsHalfW: 0.25,
    boundsHalfD: 0.28,
    boundsHeight: 0.32,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 40,
    declaredVertices: 1850,
    sculptFn: sculptFeatheredHunterHat,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'hawk_feather_tip',
          anchorBoneId: 'head',
          swingWeightRange: [0.18, 0.72],
          stiffness: 0.46,
          damping: 0.24,
          windResponse: 0.82,
        },
      ],
      anchorSockets: ['head'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'brushed_alpine_felt',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_pack_oxhide_rucksack',
    name: '牛皮背囊',
    nameEn: 'Twin-Buckled Oxhide Rucksack',
    lore: '头层厚牛皮手工缝制的方正探险背囊，双道黄铜针扣压紧防雨顶盖，侧袋可稳插扁水壶，背负干粮火绒走三天也不勒肩。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.066,
    polityId: 'commonwealth_copperanvil',
    collectionId: 'route_c_pauldrons_hats_packs',
    acquisitionChannels: ['adventurer_guild_shop', 'copperanvil_guild_outfitter'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_tanned_oxhide',
    defaultSecondaryDyeId: 'dye_flap_amber_leather',
    defaultPrimaryHex: 0x664229,
    defaultSecondaryHex: 0x996b3d,
    bodyMask: ['BACK'],
    preserveMask: ['CHEST'],
    requiredBones: ['spine', 'chest', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['court_feather_train_mantle'],
    tags: ['wardrobe', 'cloak_backpiece', 'route_c', 'rucksack', 'backpack'],
    boundsHalfW: 0.30,
    boundsHalfD: 0.24,
    boundsHeight: 0.62,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 44,
    declaredVertices: 1950,
    sculptFn: sculptOxhideRucksack,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'buckle_strap_ends',
          anchorBoneId: 'spine',
          swingWeightRange: [0.1, 0.38],
          stiffness: 0.68,
          damping: 0.35,
          windResponse: 0.3,
        },
      ],
      anchorSockets: ['back.high', 'shoulder.L', 'shoulder.R'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'oiled_grain_leather',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_pack_march_bedroll',
    name: '行军卷包',
    nameEn: 'Strapped Field Pack and Blanket Roll',
    lore: '轻装斥候常用的紧凑帆布行军包，包顶用双道黑铁扣皮带横捆防潮羊毛毯卷，钻狭窄矿道或翻矮墙时重心贴背不晃动。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.062,
    polityId: 'marches_ironthorn',
    collectionId: 'route_c_pauldrons_hats_packs',
    acquisitionChannels: ['ironthorn_bastion_quartermaster', 'adventurer_guild_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_field_drab_canvas',
    defaultSecondaryDyeId: 'dye_blanket_oat_wool',
    defaultPrimaryHex: 0x485240,
    defaultSecondaryHex: 0xc2b08c,
    bodyMask: ['BACK'],
    preserveMask: ['CHEST'],
    requiredBones: ['spine', 'chest', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['court_feather_train_mantle'],
    tags: ['wardrobe', 'cloak_backpiece', 'route_c', 'march_pack', 'bedroll'],
    boundsHalfW: 0.33,
    boundsHalfD: 0.24,
    boundsHeight: 0.58,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 42,
    declaredVertices: 1900,
    sculptFn: sculptMarchBedrollPack,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [],
      anchorSockets: ['back.high', 'shoulder.L', 'shoulder.R'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'heavy_duck_canvas',
      dualDyeMaskReady: true,
    },
  },
];
