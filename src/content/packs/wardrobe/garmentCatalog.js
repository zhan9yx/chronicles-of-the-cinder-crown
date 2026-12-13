/**
 * @file src/content/packs/wardrobe/garmentCatalog.js
 * 21 cross-civilization micro-voxel couture garments across all 7 FASHION_SLOTS
 * (3 cultural outfits per slot) for Track C C2-05 (`pack_c2_wardrobe_fashion_dyes`).
 *
 * Every garment includes:
 * - Bespoke wearable hollow micro-voxel shell geometry grounded at y = 0
 * - Dual-channel dyeable fabric/leather voxels (CH_PRIMARY + CH_SECONDARY) +
 *   non-dyeable fixed hardware/gem/metal voxels (CH_FIXED)
 * - Validated GarmentAssetMeta (shellLayer 1..4, monotonic shellOffsetMeters,
 *   canonical BODY_REGIONS bodyMask, CanonicalBoneId requiredBones, and unique iconRecipe)
 * - IsekaiRelicAndGuildArtifactBase polymorphic instance factory
 */

import { IsekaiRelicAndGuildArtifactBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  CH_EMPTY,
  CH_PRIMARY,
  CH_SECONDARY,
  CH_FIXED,
  SHADE_BASE,
  SHADE_DARK,
  SHADE_LIGHT,
  WARDROBE_SHARED_MATERIAL_KEYS,
  SHELL_OFFSET_BY_LAYER,
  GarmentMicroVoxelGrid,
  buildGarmentVisualHandle,
} from './garmentVoxelMesher.js';

export const WARDROBE_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

// Fixed hardware & gem material pigments (never modified by primaryDyeHex or secondaryDyeHex)
const HW_AGED_BRASS = 0xc69846;
const HW_ROYAL_GOLD = 0xd9ad4e;
const HW_STERLING_SILVER = 0xd3dbe6;
const HW_STARFALL_MITHRIL = 0xa8c6e8;
const HW_DARK_IRON = 0x454c57;
const HW_WHITE_PLUME = 0xf1eee6;
const HW_OPTIC_GLASS = 0x99e6f2;
const HW_AMBER_LENS = 0xd99238;
const HW_EMERALD_VIAL = 0x52b788;
const HW_WHITE_JADE = 0xe6f0e8;

/* ============================================================================
 * 1. headwear_hat Sculptors (3 garments)
 * ========================================================================== */

function sculptPlumedBeret() {
  const g = new GarmentMicroVoxelGrid(20, 14, 22, 0.025);
  // Gold-brocade brow headband (CH_SECONDARY)
  g.octagonalShellBand(10, 11, 0, 2, 6, 6, 2, CH_SECONDARY, SHADE_BASE);
  // Puffed velvet court beret crown tilted slightly right (CH_PRIMARY)
  g.octagonalShellBand(11, 11, 2, 5, 8, 8, 3, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(11, 11, 5, 6, 6, 6, 6, CH_PRIMARY, SHADE_LIGHT);
  g.box(6, 3, 7, 16, 4, 15, CH_PRIMARY, SHADE_DARK);
  g.box(7, 0, 7, 13, 3, 15, CH_EMPTY);
  // Silver feather brooch on left temple + sweeping white plume (CH_FIXED)
  g.box(3, 2, 11, 4, 4, 13, CH_FIXED, HW_STERLING_SILVER);
  for (let s = 0; s < 7; s += 1) {
    g.box(3, 4 + (s >> 1), 11 - s, 4, 6 + (s >> 1), 12 - s, CH_FIXED, HW_WHITE_PLUME);
  }
  return g;
}

function sculptStarlightCirclet() {
  const g = new GarmentMicroVoxelGrid(18, 12, 18, 0.022);
  // Inner velvet cushion liner & rear tie ribbon (CH_PRIMARY & CH_SECONDARY)
  g.octagonalShellBand(9, 9, 1, 2, 6, 6, 1, CH_PRIMARY, SHADE_BASE);
  g.box(8, 0, 1, 10, 2, 2, CH_SECONDARY, SHADE_BASE);
  // Stepped mithril brow band & rising star crest spires (CH_FIXED)
  g.octagonalShellBand(9, 9, 2, 3, 7, 7, 1, CH_FIXED, HW_STARFALL_MITHRIL);
  g.box(8, 4, 15, 10, 7, 16, CH_FIXED, HW_STARFALL_MITHRIL);
  g.box(9, 7, 15, 9, 9, 16, CH_FIXED, HW_OPTIC_GLASS);
  g.box(5, 4, 14, 6, 6, 15, CH_SECONDARY, SHADE_LIGHT);
  g.box(12, 4, 14, 13, 6, 15, CH_SECONDARY, SHADE_LIGHT);
  // Side temple astrolabe drops
  g.box(2, 0, 9, 2, 3, 10, CH_FIXED, HW_ROYAL_GOLD);
  g.box(16, 0, 9, 16, 3, 10, CH_FIXED, HW_ROYAL_GOLD);
  return g;
}

function sculptAdmiralTricorn() {
  const g = new GarmentMicroVoxelGrid(22, 12, 24, 0.025);
  // Fitted crown dome (CH_PRIMARY)
  g.octagonalShellBand(11, 12, 0, 5, 6, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(11, 12, 5, 6, 5, 5, 5, CH_PRIMARY, SHADE_DARK);
  // Three upturned triangular brim flaps meeting at +Z prow and -Z stern
  for (let s = 0; s < 8; s += 1) {
    const halfSpan = Math.max(1, 8 - s);
    // Left & right converging upturned brim walls
    g.box(11 - halfSpan, 1, 8 + s, 11 - halfSpan + 1, 4, 9 + s, CH_PRIMARY, SHADE_DARK);
    g.box(11 + halfSpan - 1, 1, 8 + s, 11 + halfSpan, 4, 9 + s, CH_PRIMARY, SHADE_DARK);
    // Gold-braid top edge trim along tricorn crest (CH_SECONDARY)
    g.box(11 - halfSpan, 5, 8 + s, 11 - halfSpan + 1, 5, 9 + s, CH_SECONDARY, SHADE_LIGHT);
    g.box(11 + halfSpan - 1, 5, 8 + s, 11 + halfSpan, 5, 9 + s, CH_SECONDARY, SHADE_LIGHT);
  }
  // Rear upturned brim wall & gold braid
  g.box(4, 1, 5, 18, 4, 6, CH_PRIMARY, SHADE_DARK);
  g.box(4, 5, 5, 18, 5, 6, CH_SECONDARY, SHADE_LIGHT);
  g.box(6, 0, 7, 16, 4, 15, CH_EMPTY);
  // Naval cockade & brass anchor pin on left brim fold (CH_FIXED)
  g.box(4, 3, 12, 5, 5, 14, CH_SECONDARY, SHADE_BASE);
  g.box(3, 3, 13, 4, 5, 13, CH_FIXED, HW_AGED_BRASS);
  return g;
}

/* ============================================================================
 * 2. face_accessory Sculptors (3 garments)
 * ========================================================================== */

function sculptBrassMonocle() {
  const g = new GarmentMicroVoxelGrid(18, 10, 16, 0.02);
  // Velvet-padded ear hook & silk lanyard ribbon (CH_PRIMARY & CH_SECONDARY)
  g.box(3, 3, 2, 4, 5, 12, CH_PRIMARY, SHADE_BASE);
  g.box(3, 0, 11, 4, 3, 12, CH_SECONDARY, SHADE_BASE);
  // Stepped square-octagonal brass vernier lens frame & side loupe vernier ticks (CH_FIXED)
  g.box(4, 2, 13, 9, 7, 14, CH_FIXED, HW_AGED_BRASS);
  g.box(5, 3, 13, 8, 6, 14, CH_FIXED, HW_OPTIC_GLASS);
  // Secondary swing-out magnifier arm on outer edge
  g.box(2, 4, 13, 4, 6, 14, CH_FIXED, HW_ROYAL_GOLD);
  // Fine brass lapel chain drop
  g.box(4, 0, 13, 4, 2, 13, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptMoonveilHalfmask() {
  const g = new GarmentMicroVoxelGrid(18, 12, 16, 0.02);
  // Ear tie silk straps (CH_SECONDARY)
  g.box(2, 6, 4, 3, 7, 12, CH_SECONDARY, SHADE_BASE);
  g.box(15, 6, 4, 16, 7, 12, CH_SECONDARY, SHADE_BASE);
  // Silver nose-bridge leaf filigree bar (CH_FIXED)
  g.box(4, 7, 12, 14, 8, 13, CH_FIXED, HW_STERLING_SILVER);
  g.box(8, 8, 13, 10, 9, 14, CH_FIXED, HW_WHITE_JADE);
  // Draped pleated moon-silk lower face veil with embroidered leaf hem (CH_PRIMARY + CH_SECONDARY)
  for (let vy = 1; vy <= 6; vy += 1) {
    const w = 4 + (vy >> 1);
    const shade = (vy & 1) === 0 ? SHADE_BASE : SHADE_LIGHT;
    g.box(9 - w, vy, 12, 9 + w, vy, 13, CH_PRIMARY, shade);
  }
  g.box(5, 0, 12, 13, 1, 13, CH_SECONDARY, SHADE_LIGHT);
  return g;
}

function sculptWindproofGoggles() {
  const g = new GarmentMicroVoxelGrid(20, 10, 18, 0.02);
  // Adjustable buckled leather head-strap & fur brow cushion (CH_PRIMARY & CH_SECONDARY)
  g.octagonalShellBand(10, 8, 2, 5, 7, 6, 1, CH_PRIMARY, SHADE_BASE);
  g.box(4, 5, 13, 16, 6, 15, CH_SECONDARY, SHADE_LIGHT);
  // Twin dark-iron wind-hooded eye cups + amber snow lenses (CH_FIXED)
  for (const lx of [5, 11]) {
    g.box(lx, 2, 14, lx + 4, 5, 16, CH_FIXED, HW_DARK_IRON);
    g.box(lx + 1, 3, 15, lx + 3, 4, 16, CH_FIXED, HW_AMBER_LENS);
  }
  // Riveted nose bridge & rear strap buckle
  g.box(9, 3, 14, 11, 4, 16, CH_SECONDARY, SHADE_DARK);
  g.box(9, 2, 1, 11, 5, 2, CH_FIXED, HW_DARK_IRON);
  return g;
}

/* ============================================================================
 * 3. upper_outfit Sculptors (3 garments)
 * ========================================================================== */

function sculptBrocadeDoublet() {
  const g = new GarmentMicroVoxelGrid(26, 24, 16, 0.03);
  // Hollow wearable torso shell with flared peplum waist skirts (CH_PRIMARY)
  g.octagonalShellBand(13, 8, 0, 4, 8, 5, 2, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(13, 8, 4, 17, 7, 5, 2, CH_PRIMARY, SHADE_BASE);
  // Standing court collar & gold-brocade chevron plastron chest panel (CH_SECONDARY)
  g.octagonalShellBand(13, 8, 17, 20, 4, 4, 1, CH_SECONDARY, SHADE_LIGHT);
  g.box(10, 6, 12, 16, 17, 13, CH_SECONDARY, SHADE_BASE);
  // Puffed shoulder wings & full sleeves with turned brocade cuffs
  g.box(3, 14, 5, 6, 18, 11, CH_SECONDARY, SHADE_LIGHT);
  g.box(20, 14, 5, 23, 18, 11, CH_SECONDARY, SHADE_LIGHT);
  g.box(2, 4, 6, 5, 14, 10, CH_PRIMARY, SHADE_BASE);
  g.box(21, 4, 6, 24, 14, 10, CH_PRIMARY, SHADE_BASE);
  g.box(2, 2, 6, 5, 4, 10, CH_SECONDARY, SHADE_LIGHT);
  g.box(21, 2, 6, 24, 4, 10, CH_SECONDARY, SHADE_LIGHT);
  // Carve inner torso & sleeve channels for anti-clipping fit
  g.box(8, 0, 5, 18, 18, 11, CH_EMPTY);
  g.box(3, 2, 7, 4, 14, 9, CH_EMPTY);
  g.box(22, 2, 7, 23, 14, 9, CH_EMPTY);
  // Double row of royal brass doublet buttons down chest (CH_FIXED)
  for (let by = 7; by <= 16; by += 3) {
    g.setFixed(11, by, 13, HW_ROYAL_GOLD);
    g.setFixed(15, by, 13, HW_ROYAL_GOLD);
  }
  return g;
}

function sculptLeafveinTunic() {
  const g = new GarmentMicroVoxelGrid(26, 24, 16, 0.03);
  // Split petal-hem lower tunic & fitted upper bodice (CH_PRIMARY)
  g.octagonalShellBand(13, 8, 0, 6, 8, 5, 2, CH_PRIMARY, SHADE_LIGHT);
  // Side riding slits on tunic hem
  g.box(5, 0, 7, 6, 4, 9, CH_EMPTY);
  g.box(20, 0, 7, 21, 4, 9, CH_EMPTY);
  g.octagonalShellBand(13, 8, 6, 17, 7, 4, 2, CH_PRIMARY, SHADE_BASE);
  // Diagonal silver-thread crossover lapel & cinched waist sash (CH_SECONDARY)
  g.octagonalShellBand(13, 8, 6, 8, 7, 5, 1, CH_SECONDARY, SHADE_LIGHT);
  for (let s = 0; s < 8; s += 1) {
    g.box(10 + (s >> 1), 9 + s, 12, 12 + (s >> 1), 10 + s, 12, CH_SECONDARY, SHADE_LIGHT);
  }
  // Layered leaf pauldrons & tapered bracer sleeves
  g.box(3, 15, 5, 7, 18, 11, CH_SECONDARY, SHADE_BASE);
  g.box(19, 15, 5, 23, 18, 11, CH_SECONDARY, SHADE_BASE);
  g.box(2, 3, 6, 5, 15, 10, CH_PRIMARY, SHADE_DARK);
  g.box(21, 3, 6, 24, 15, 10, CH_PRIMARY, SHADE_DARK);
  g.box(8, 0, 6, 18, 18, 10, CH_EMPTY);
  // Elven silver leaf brooch at collarbone & waist clasp (CH_FIXED)
  g.box(12, 15, 12, 14, 16, 13, CH_FIXED, HW_STERLING_SILVER);
  g.box(12, 7, 12, 14, 8, 13, CH_FIXED, HW_WHITE_JADE);
  return g;
}

function sculptRivetedForgecoat() {
  const g = new GarmentMicroVoxelGrid(28, 23, 18, 0.03);
  // Heavy fireproof leather coat shell (shellLayer 3 broader clearance, CH_PRIMARY)
  g.octagonalShellBand(14, 9, 0, 17, 8, 6, 2, CH_PRIMARY, SHADE_BASE);
  // Reinforced overlapping forge chest-apron & rolled leather cuffs (CH_SECONDARY)
  g.box(9, 2, 13, 19, 14, 15, CH_SECONDARY, SHADE_DARK);
  g.octagonalShellBand(14, 9, 17, 19, 6, 5, 2, CH_SECONDARY, SHADE_BASE);
  g.box(2, 8, 6, 6, 17, 12, CH_PRIMARY, SHADE_DARK);
  g.box(22, 8, 6, 26, 17, 12, CH_PRIMARY, SHADE_DARK);
  g.box(2, 6, 6, 6, 8, 12, CH_SECONDARY, SHADE_LIGHT);
  g.box(22, 6, 6, 26, 8, 12, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 0, 5, 20, 18, 12, CH_EMPTY);
  // Forged dwarven brass rivets & central anvil buckle clasp (CH_FIXED)
  for (const rx of [9, 19]) {
    for (let ry = 3; ry <= 13; ry += 3) {
      g.setFixed(rx, ry, 15, HW_AGED_BRASS);
    }
  }
  g.box(13, 8, 15, 15, 10, 16, CH_FIXED, HW_AGED_BRASS);
  g.box(3, 17, 8, 6, 18, 10, CH_FIXED, HW_DARK_IRON);
  g.box(22, 17, 8, 25, 18, 10, CH_FIXED, HW_DARK_IRON);
  return g;
}

/* ============================================================================
 * 4. lower_outfit Sculptors (3 garments)
 * ========================================================================== */

function sculptPleatedBreeches() {
  const g = new GarmentMicroVoxelGrid(20, 26, 14, 0.03);
  // High-waisted pelvic yoke (CH_PRIMARY + CH_SECONDARY waistband)
  g.octagonalShellBand(10, 7, 18, 23, 7, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 7, 23, 24, 7, 5, 2, CH_SECONDARY, SHADE_LIGHT);
  // Left & right tailored pleated breeches legs with side brocade stripe
  for (const lx of [6, 14]) {
    g.octagonalShellBand(lx, 7, 3, 18, 3, 4, 1, CH_PRIMARY, SHADE_BASE);
    g.octagonalShellBand(lx, 7, 1, 3, 3, 3, 1, CH_SECONDARY, SHADE_DARK);
    const outerX = lx < 10 ? lx - 3 : lx + 3;
    g.box(outerX, 4, 6, outerX, 18, 8, CH_SECONDARY, SHADE_LIGHT);
    // Silver knee-cuff buckles (CH_FIXED)
    g.box(outerX, 1, 7, outerX, 3, 8, CH_FIXED, HW_STERLING_SILVER);
  }
  g.box(9, 23, 11, 11, 24, 12, CH_FIXED, HW_STERLING_SILVER);
  return g;
}

function sculptAstrologerSkirt() {
  const g = new GarmentMicroVoxelGrid(24, 26, 22, 0.03);
  // Multi-tier A-line stepped pleated long skirt widening gracefully toward hem y=0
  g.octagonalShellBand(12, 11, 20, 24, 6, 5, 2, CH_SECONDARY, SHADE_BASE);
  g.octagonalShellBand(12, 11, 13, 20, 7, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(12, 11, 6, 13, 9, 8, 2, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(12, 11, 1, 6, 10, 9, 2, CH_PRIMARY, SHADE_BASE);
  // Golden star-chart embroidered bottom border & front apron tabard (CH_SECONDARY)
  g.octagonalShellBand(12, 11, 0, 1, 10, 9, 2, CH_SECONDARY, SHADE_LIGHT);
  g.box(10, 3, 17, 14, 20, 19, CH_SECONDARY, SHADE_LIGHT);
  g.box(7, 0, 6, 17, 23, 16, CH_EMPTY);
  // Mithril zodiac waist medallion & star studs along tabard (CH_FIXED)
  g.box(11, 21, 16, 13, 23, 17, CH_FIXED, HW_STARFALL_MITHRIL);
  for (const sy of [5, 10, 15]) {
    g.setFixed(12, sy, 19, HW_ROYAL_GOLD);
  }
  return g;
}

function sculptSteppeRidingTrousers() {
  const g = new GarmentMicroVoxelGrid(22, 26, 16, 0.03);
  // Gusseted riding waist & hip saddle yoke (CH_PRIMARY + CH_SECONDARY cloud-scroll belt band)
  g.octagonalShellBand(11, 8, 17, 22, 8, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(11, 8, 22, 24, 7, 5, 2, CH_SECONDARY, SHADE_LIGHT);
  // Billowing steppe riding trouser legs tapering into ankle wraps at bottom
  for (const lx of [6, 16]) {
    g.octagonalShellBand(lx, 8, 6, 17, 4, 4, 1, CH_PRIMARY, SHADE_BASE);
    // Cloud-scroll embroidered outer thigh panels & inner knee leather reinforcement
    const outerX = lx < 11 ? lx - 4 : lx + 4;
    const innerX = lx < 11 ? lx + 3 : lx - 3;
    g.box(outerX, 9, 6, outerX, 16, 10, CH_SECONDARY, SHADE_LIGHT);
    g.box(innerX, 7, 7, innerX, 12, 9, CH_SECONDARY, SHADE_DARK);
    // Tucked ankle bindings & bronze strap loops
    g.octagonalShellBand(lx, 8, 0, 6, 3, 3, 1, CH_SECONDARY, SHADE_DARK);
    g.box(outerX + (lx < 11 ? 1 : -1), 2, 8, outerX + (lx < 11 ? 1 : -1), 4, 9, CH_FIXED, HW_AGED_BRASS);
  }
  return g;
}

/* ============================================================================
 * 5. footwear_shoes Sculptors (3 paired boot sets grounded at y = 0)
 * ========================================================================== */

function sculptCavalierBoots() {
  const g = new GarmentMicroVoxelGrid(20, 20, 18, 0.025);
  for (const bx of [5, 14]) {
    // Stacked leather heel & sole grounded on vy = 0 (CH_FIXED dark iron/leather + CH_PRIMARY vamp)
    g.box(bx - 2, 0, 4, bx + 2, 1, 7, CH_FIXED, HW_DARK_IRON);
    g.box(bx - 2, 0, 8, bx + 2, 0, 14, CH_FIXED, HW_DARK_IRON);
    g.box(bx - 2, 1, 4, bx + 2, 4, 14, CH_PRIMARY, SHADE_DARK);
    // Rising boot shaft & flared fold-over cavalier bucket cuff (CH_PRIMARY + CH_SECONDARY)
    g.octagonalShellBand(bx, 7, 4, 14, 3, 3, 1, CH_PRIMARY, SHADE_BASE);
    g.octagonalShellBand(bx, 7, 14, 18, 4, 4, 1, CH_SECONDARY, SHADE_LIGHT);
    g.box(bx - 1, 3, 6, bx + 1, 18, 8, CH_EMPTY);
    // Instep strap, silver buckle & heel spur (CH_FIXED)
    g.box(bx - 2, 4, 8, bx + 2, 5, 10, CH_SECONDARY, SHADE_DARK);
    const outerX = bx < 10 ? bx - 3 : bx + 3;
    g.box(outerX, 4, 9, outerX, 5, 10, CH_FIXED, HW_STERLING_SILVER);
    g.box(outerX, 15, 7, outerX, 16, 8, CH_FIXED, HW_STERLING_SILVER);
    g.box(bx, 1, 2, bx, 2, 4, CH_FIXED, HW_STERLING_SILVER);
  }
  return g;
}

function sculptVineSoftBoots() {
  const g = new GarmentMicroVoxelGrid(18, 16, 16, 0.025);
  for (const bx of [5, 13]) {
    // Flexible silent forest sole & upturned leaf-tip toe at vy = 0..3
    g.box(bx - 2, 0, 4, bx + 2, 2, 12, CH_PRIMARY, SHADE_DARK);
    g.box(bx - 1, 1, 12, bx + 1, 3, 14, CH_PRIMARY, SHADE_BASE);
    // Close-fitting shellLayer 1 ankle & lower-shin wrap with crisscrossed vine lacing
    g.octagonalShellBand(bx, 7, 3, 12, 2, 3, 1, CH_PRIMARY, SHADE_BASE);
    for (const ly of [4, 7, 10]) {
      g.box(bx - 2, ly, 9, bx + 2, ly, 10, CH_SECONDARY, SHADE_LIGHT);
    }
    g.octagonalShellBand(bx, 7, 12, 13, 3, 3, 1, CH_SECONDARY, SHADE_LIGHT);
    g.box(bx - 1, 3, 6, bx + 1, 13, 8, CH_EMPTY);
    // Silver dew-leaf eyelets on outer ankle (CH_FIXED)
    const outerX = bx < 9 ? bx - 2 : bx + 2;
    g.setFixed(outerX, 6, 8, HW_STERLING_SILVER);
    g.setFixed(outerX, 11, 8, HW_STERLING_SILVER);
  }
  return g;
}

function sculptFurSnowboots() {
  const g = new GarmentMicroVoxelGrid(22, 18, 18, 0.025);
  for (const bx of [6, 16]) {
    // Heavy cleated iron ice-crampon sole at vy = 0..1 (CH_FIXED)
    g.box(bx - 3, 0, 4, bx + 3, 1, 14, CH_FIXED, HW_DARK_IRON);
    // Insulated quilted grease-leather snowboot foot & shaft (CH_PRIMARY)
    g.box(bx - 3, 2, 4, bx + 3, 5, 14, CH_PRIMARY, SHADE_DARK);
    g.octagonalShellBand(bx, 8, 5, 12, 3, 4, 1, CH_PRIMARY, SHADE_BASE);
    // Thick rolled wolf-fur top cuff & rawhide cross-straps (CH_SECONDARY)
    g.octagonalShellBand(bx, 8, 12, 16, 4, 4, 2, CH_SECONDARY, SHADE_LIGHT);
    g.box(bx - 3, 7, 7, bx + 3, 8, 11, CH_SECONDARY, SHADE_DARK);
    g.box(bx - 1, 3, 7, bx + 1, 16, 9, CH_EMPTY);
    // Iron D-buckle toggles on front shin (CH_FIXED)
    g.box(bx, 7, 12, bx, 10, 12, CH_FIXED, HW_AGED_BRASS);
  }
  return g;
}

/* ============================================================================
 * 6. cloak_backpiece Sculptors (3 shellLayer-4 capes grounded at y = 0)
 * ========================================================================== */

function sculptHeraldicHalfcape() {
  const g = new GarmentMicroVoxelGrid(22, 30, 16, 0.035);
  // Diagonal shoulder baldric & left-shoulder cavalier half-cape (x = 3..15)
  g.box(4, 23, 5, 17, 26, 11, CH_SECONDARY, SHADE_BASE);
  // Asymmetric pleated drape falling down back & left flank to y = 0
  for (let vy = 0; vy <= 24; vy += 1) {
    const flare = Math.round((24 - vy) * 0.16);
    const zBack = Math.max(2, 5 - Math.round((24 - vy) * 0.12));
    const shade = ((vy >> 2) & 1) === 0 ? SHADE_BASE : SHADE_DARK;
    g.box(Math.max(2, 4 - flare), vy, zBack, 14, vy, zBack + 1, CH_PRIMARY, shade);
  }
  // Gold lion-crest heraldic border along bottom & right diagonal edge (CH_SECONDARY)
  g.box(2, 0, 2, 14, 2, 3, CH_SECONDARY, SHADE_LIGHT);
  g.box(13, 2, 2, 15, 22, 4, CH_SECONDARY, SHADE_LIGHT);
  // Embossed royal gold lion shoulder medallion & braided aiguillette clasp (CH_FIXED)
  g.box(6, 24, 11, 9, 27, 12, CH_FIXED, HW_ROYAL_GOLD);
  g.box(14, 22, 11, 16, 24, 12, CH_FIXED, HW_ROYAL_GOLD);
  return g;
}

function sculptNebulaMantle() {
  const g = new GarmentMicroVoxelGrid(24, 32, 16, 0.035);
  // High upturned starched arcane collar & shoulder mantle yoke (CH_PRIMARY + CH_SECONDARY)
  g.octagonalShellBand(12, 8, 25, 30, 7, 5, 1, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 25, 9, 16, 30, 14, CH_EMPTY);
  g.box(4, 22, 4, 20, 25, 11, CH_PRIMARY, SHADE_BASE);
  g.box(8, 22, 6, 16, 25, 11, CH_EMPTY);
  // Split swallowtail trailing astrologer cloak panels reaching y = 0
  for (let vy = 0; vy <= 22; vy += 1) {
    const flare = Math.round((22 - vy) * 0.14);
    const zB = Math.max(2, 4 - Math.round((22 - vy) * 0.09));
    if (vy < 7) {
      // Swallowtail V-split at lower hem
      g.box(Math.max(2, 4 - flare), vy, zB, 10, vy, zB + 1, CH_PRIMARY, SHADE_DARK);
      g.box(14, vy, zB, Math.min(21, 20 + flare), vy, zB + 1, CH_PRIMARY, SHADE_DARK);
    } else {
      g.box(Math.max(2, 4 - flare), vy, zB, Math.min(21, 20 + flare), vy, zB + 1, CH_PRIMARY, SHADE_BASE);
    }
  }
  // Stepped golden star-track spine constellation & twin mithril collar clasps (CH_SECONDARY + CH_FIXED)
  g.box(11, 8, 2, 13, 22, 3, CH_SECONDARY, SHADE_LIGHT);
  for (const sy of [9, 13, 17, 21]) {
    g.setFixed(12, sy, 2, HW_STARFALL_MITHRIL);
  }
  g.box(7, 24, 11, 9, 26, 12, CH_FIXED, HW_STARFALL_MITHRIL);
  g.box(15, 24, 11, 17, 26, 12, CH_FIXED, HW_STARFALL_MITHRIL);
  return g;
}

function sculptStormOilskinCape() {
  const g = new GarmentMicroVoxelGrid(24, 28, 16, 0.035);
  // Rolled storm hood around neck (CH_SECONDARY)
  g.octagonalShellBand(12, 8, 23, 26, 6, 5, 2, CH_SECONDARY, SHADE_DARK);
  g.box(9, 23, 9, 15, 26, 14, CH_EMPTY);
  // Broad rain-shedding Inverness shoulder capelet overhanging main oilskin cloak
  g.octagonalShellBand(12, 7, 17, 23, 9, 6, 2, CH_SECONDARY, SHADE_BASE);
  g.box(8, 17, 8, 16, 23, 14, CH_EMPTY);
  // Heavy weatherproof lower oilskin back cape reaching y = 0 (CH_PRIMARY)
  for (let vy = 0; vy <= 18; vy += 1) {
    const flare = Math.round((18 - vy) * 0.15);
    const zB = Math.max(2, 4 - Math.round((18 - vy) * 0.1));
    g.box(Math.max(2, 4 - flare), vy, zB, Math.min(21, 20 + flare), vy, zB + 1, CH_PRIMARY, SHADE_BASE);
  }
  // Heavy marine brass throat-chain latch & storm hem grommets (CH_FIXED)
  g.box(9, 22, 12, 15, 23, 13, CH_FIXED, HW_AGED_BRASS);
  g.setFixed(5, 1, 2, HW_AGED_BRASS);
  g.setFixed(19, 1, 2, HW_AGED_BRASS);
  return g;
}

/* ============================================================================
 * 7. waist_ornament Sculptors (3 shellLayer-3 belts/sashes grounded at y = 0)
 * ========================================================================== */

function sculptSignetRapierSash() {
  const g = new GarmentMicroVoxelGrid(20, 14, 16, 0.025);
  // Wide pleated ceremonial silk waist cummerbund (y = 7..12, CH_PRIMARY)
  g.octagonalShellBand(10, 8, 7, 12, 8, 6, 2, CH_PRIMARY, SHADE_BASE);
  // Leather inner belt & angled left-hip rapier frog loop (CH_SECONDARY)
  g.octagonalShellBand(10, 8, 9, 10, 8, 6, 1, CH_SECONDARY, SHADE_DARK);
  g.box(2, 2, 6, 4, 8, 10, CH_SECONDARY, SHADE_DARK);
  // Hanging knotted silk sash tails reaching y = 0 on left-front hip
  g.box(4, 0, 11, 7, 7, 13, CH_PRIMARY, SHADE_LIGHT);
  g.box(4, 0, 11, 7, 1, 13, CH_SECONDARY, SHADE_LIGHT);
  // Gilt center buckle & hanging royal signet wax-seal medallion (CH_FIXED)
  g.box(9, 8, 13, 11, 11, 14, CH_FIXED, HW_ROYAL_GOLD);
  g.box(13, 4, 12, 15, 7, 13, CH_FIXED, HW_ROYAL_GOLD);
  return g;
}

function sculptApothecaryVialGirdle() {
  const g = new GarmentMicroVoxelGrid(20, 12, 16, 0.025);
  // Braided herb-tanned leather girdle & right-hip buckled herb satchel reaching y = 0
  g.octagonalShellBand(10, 8, 7, 10, 8, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.box(15, 0, 6, 18, 7, 11, CH_SECONDARY, SHADE_DARK);
  g.box(15, 5, 6, 18, 7, 11, CH_SECONDARY, SHADE_LIGHT);
  g.setFixed(18, 4, 8, HW_AGED_BRASS);
  // Three crystalline apothecary reagent vials with brass stoppers on left/front waist (CH_FIXED)
  for (const vx of [4, 7, 12]) {
    g.box(vx, 2, 12, vx + 1, 5, 13, CH_FIXED, vx === 7 ? HW_AMBER_LENS : HW_EMERALD_VIAL);
    g.box(vx, 6, 12, vx + 1, 7, 13, CH_FIXED, HW_AGED_BRASS);
  }
  // Center bronze herbalist clasp
  g.box(9, 7, 13, 11, 10, 14, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptJadeFalconBelt() {
  const g = new GarmentMicroVoxelGrid(20, 14, 16, 0.025);
  // Stepped deerskin steppe diexie belt band with gold-stitched trim (CH_PRIMARY + CH_SECONDARY)
  g.octagonalShellBand(10, 8, 8, 12, 8, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 8, 12, 13, 8, 6, 1, CH_SECONDARY, SHADE_LIGHT);
  // Twin hanging leather diexie suspension straps on left & right hips reaching y = 0
  for (const sx of [2, 17]) {
    g.box(sx, 0, 6, sx + 1, 8, 8, CH_SECONDARY, SHADE_DARK);
    g.box(sx, 0, 9, sx + 1, 8, 11, CH_SECONDARY, SHADE_DARK);
    g.setFixed(sx, 1, 7, HW_AGED_BRASS);
    g.setFixed(sx, 1, 10, HW_AGED_BRASS);
  }
  // Carved white-jade falcon plaques & golden sun-falcon centerpiece buckle (CH_FIXED)
  g.box(8, 8, 13, 12, 12, 14, CH_FIXED, HW_ROYAL_GOLD);
  g.box(9, 9, 14, 11, 11, 14, CH_FIXED, HW_WHITE_JADE);
  for (const px of [5, 14]) {
    g.box(px, 9, 12, px + 1, 11, 13, CH_FIXED, HW_WHITE_JADE);
    g.box(px, 9, 3, px + 1, 11, 4, CH_FIXED, HW_WHITE_JADE);
  }
  return g;
}

/* ============================================================================
 * 21 Canonical Wardrobe Specifications
 * ========================================================================== */

const GARMENT_SPECS = [
  // 1. headwear_hat (3)
  {
    id: 'c2_ward_hat_morningstar_plumed_beret',
    name: '晨星白翎天鹅绒宫廷软帽',
    nameEn: 'Morningstar White-Plumed Velvet Court Beret',
    lore: '圣冠王都宫廷觐见与皇家拍卖行雅集盛行的斜裁天鹅绒软帽，帽檐织有晨星金线暗纹，左侧银扣固定一整支雪白鹭翎。',
    slot: 'headwear_hat',
    shellLayer: 2,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['brocade_silk_couture_atelier', 'royal_tailor'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_morningstar_royal_cobalt',
    defaultSecondaryDyeId: 'dye_suncrest_brocade_gold',
    defaultPrimaryHex: 0x264478,
    defaultSecondaryHex: 0xc9a048,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'sunspire', 'royal_court', 'plumed_beret', 'morningstar'],
    boundsHalfW: 0.25,
    boundsHalfD: 0.28,
    boundsHeight: 0.35,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 34,
    declaredVertices: 1600,
    sculptFn: sculptPlumedBeret,
  },
  {
    id: 'c2_ward_hat_astral_starlight_circlet',
    name: '星陨秘银星轨额冠',
    nameEn: 'Starfall Mithril Starlight Circlet',
    lore: '云顶星陨观星修会司星学者佩戴的秘银镂空额冠，正中嵌有折射星辉的棱晶尖峰，两侧耳畔垂落微缩黄铜星盘坠饰。',
    slot: 'headwear_hat',
    shellLayer: 2,
    polityId: 'neutral_astral_monastic_order',
    collectionId: 'starfall_academy',
    acquisitionChannels: ['astral_orrery_spire', 'guild_relic_exchange'],
    guildRank: 'C',
    defaultPrimaryDyeId: 'dye_astral_midnight_indigo',
    defaultSecondaryDyeId: 'dye_celestial_pale_gold',
    defaultPrimaryHex: 0x2d3559,
    defaultSecondaryHex: 0xd8c37e,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'starfall', 'astral', 'scholar', 'circlet'],
    boundsHalfW: 0.2,
    boundsHalfD: 0.2,
    boundsHeight: 0.24,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 30,
    declaredVertices: 1500,
    sculptFn: sculptStarlightCirclet,
  },
  {
    id: 'c2_ward_hat_greyharbor_admiral_tricorn',
    name: '灰港金边船长三角帽',
    nameEn: 'Greyharbor Gold-Braided Admiral Tricorn',
    lore: '南洋白鸥与灰港舰队远洋船长的标志性防雨毛毡三角帽，三折翘檐滚有防盐蚀金辫边，左檐别着海港同盟黄铜船锚徽章。',
    slot: 'headwear_hat',
    shellLayer: 2,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'whitegull_maritime',
    acquisitionChannels: ['greyharbor_harbor_quartermaster', 'couture_atelier'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_greyharbor_storm_navy',
    defaultSecondaryDyeId: 'dye_admiral_braid_gold',
    defaultPrimaryHex: 0x24384a,
    defaultSecondaryHex: 0xc79e4f,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'whitegull', 'maritime', 'captain', 'tricorn'],
    boundsHalfW: 0.28,
    boundsHalfD: 0.3,
    boundsHeight: 0.28,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 38,
    declaredVertices: 1800,
    sculptFn: sculptAdmiralTricorn,
  },

  // 2. face_accessory (3)
  {
    id: 'c2_ward_face_clockwork_brass_monocle',
    name: '考工黄铜刻度单片镜',
    nameEn: 'Clockwork Vernier Brass Monocle',
    lore: '秘银发条考工学会高级技师随身佩戴的游标刻度黄铜单片镜，外侧附有可旋出的微距副镜片与防脱落细铜链，便于鉴定古代机巧铭文。',
    slot: 'face_accessory',
    shellLayer: 3,
    polityId: 'neutral_clockwork_relic_expedition',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['clockwork_expedition_quartermaster', 'royal_auction_hall'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_artisan_walnut_leather',
    defaultSecondaryDyeId: 'dye_crimson_lanyard_silk',
    defaultPrimaryHex: 0x543b2a,
    defaultSecondaryHex: 0x8f3a32,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_face_iron_visor'],
    tags: ['wardrobe', 'face_accessory', 'clockwork', 'artisan', 'goggles', 'monocle'],
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.18,
    voxelSizeMeters: 0.02,
    declaredPrimitives: 26,
    declaredVertices: 1200,
    sculptFn: sculptBrassMonocle,
  },
  {
    id: 'c2_ward_face_emerald_moonveil_halfmask',
    name: '翠环月丝刺绣半面纱',
    nameEn: 'Emeraldbough Embroidered Moon-Silk Half-Veil',
    lore: '以翠环古林月光蚕丝织就的轻盈半面纱，鼻梁处托以秘银白玉叶脉细架，既可滤去迷宫孢粉瘴雾，又添林间雅士的清逸风致。',
    slot: 'face_accessory',
    shellLayer: 1,
    polityId: 'concord_emerald_bough',
    collectionId: 'emerald_bough_elven',
    acquisitionChannels: ['emeraldbough_weaver', 'brocade_silk_couture_atelier'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_moonwell_mist_jade',
    defaultSecondaryDyeId: 'dye_silverleaf_celadon',
    defaultPrimaryHex: 0x9ec4b5,
    defaultSecondaryHex: 0x4f7a65,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_face_iron_visor'],
    tags: ['wardrobe', 'face_accessory', 'emerald_bough', 'elven', 'moonveil', 'halfmask'],
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.22,
    voxelSizeMeters: 0.02,
    declaredPrimitives: 28,
    declaredVertices: 1300,
    sculptFn: sculptMoonveilHalfmask,
  },
  {
    id: 'c2_ward_face_ironthorn_windproof_goggles',
    name: '霜脊琥珀防风雪护目镜',
    nameEn: 'Frostspine Amber Windproof Snow Goggles',
    lore: '铁荆边疆与北境霜脊巡山斥候标配的黑铁铆皮防风护目镜，内衬细密雪狐绒边，双层琥珀色矿晶镜片可抵御冰原暴雪炫光。',
    slot: 'face_accessory',
    shellLayer: 3,
    polityId: 'marches_ironthorn',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['ironthorn_bastion_quartermaster', 'adventurer_guild_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_ironthorn_ash_leather',
    defaultSecondaryDyeId: 'dye_frost_wolf_fur_grey',
    defaultPrimaryHex: 0x3f434a,
    defaultSecondaryHex: 0xb8b4aa,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_face_iron_visor'],
    tags: ['wardrobe', 'face_accessory', 'ironthorn', 'goggles', 'frostspine', 'windproof'],
    boundsHalfW: 0.2,
    boundsHalfD: 0.18,
    boundsHeight: 0.18,
    voxelSizeMeters: 0.02,
    declaredPrimitives: 32,
    declaredVertices: 1500,
    sculptFn: sculptWindproofGoggles,
  },

  // 3. upper_outfit (3)
  {
    id: 'c2_ward_upper_morningstar_brocade_doublet',
    name: '晨星织金天鹅绒立领礼服',
    nameEn: 'Morningstar Gold-Brocade Velvet Standing-Collar Doublet',
    lore: '圣冠王都贵族与荣誉骑士出席宫廷盛典的织金天鹅绒双排扣立领礼服，肩袖采用饱满衬垫剪裁，前胸镶嵌金线绶纹与王冠铜扣。',
    slot: 'upper_outfit',
    shellLayer: 2,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['brocade_silk_couture_atelier', 'royal_auction_hall'],
    guildRank: 'C',
    defaultPrimaryDyeId: 'dye_sunspire_velvet_navy',
    defaultSecondaryDyeId: 'dye_morningstar_brocade_gold',
    defaultPrimaryHex: 0x233b6e,
    defaultSecondaryHex: 0xc99c42,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'NECK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'chest', 'neck', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'],
    incompatibleTags: ['heavy_plate_cuirass_overcoat'],
    tags: ['wardrobe', 'upper_outfit', 'sunspire', 'cavalier', 'doublet', 'court_attire'],
    boundsHalfW: 0.39,
    boundsHalfD: 0.24,
    boundsHeight: 0.66,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 62,
    declaredVertices: 3200,
    sculptFn: sculptBrocadeDoublet,
  },
  {
    id: 'c2_ward_upper_emeraldbough_leafvein_tunic',
    name: '翠环叶脉银丝束腰长衫',
    nameEn: 'Emeraldbough Leaf-Vein Silver-Thread Cinched Tunic',
    lore: '翠环古树王庭游侠与咏者常穿的交领斜襟叶脉长衫，肩覆层叠新叶护肩，腰束银丝白玉扣带，下摆开衩令林间腾跃轻若无物。',
    slot: 'upper_outfit',
    shellLayer: 2,
    polityId: 'concord_emerald_bough',
    collectionId: 'emerald_bough_elven',
    acquisitionChannels: ['emeraldbough_weaver', 'conservatory_herbarium_merchant'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_emerald_bough_moss_green',
    defaultSecondaryDyeId: 'dye_moonlight_champagne_silk',
    defaultPrimaryHex: 0x355e47,
    defaultSecondaryHex: 0xc9d4b4,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'chest', 'neck', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'],
    incompatibleTags: ['heavy_plate_cuirass_overcoat'],
    tags: ['wardrobe', 'upper_outfit', 'emerald_bough', 'elven', 'tunic', 'leafvein'],
    boundsHalfW: 0.39,
    boundsHalfD: 0.24,
    boundsHeight: 0.66,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 60,
    declaredVertices: 3100,
    sculptFn: sculptLeafveinTunic,
  },
  {
    id: 'c2_ward_upper_copperanvil_riveted_forgecoat',
    name: '铜砧耐火金铆宗师皮短袍',
    nameEn: 'Copperanvil Fireproof Brass-Riveted Master Forgecoat',
    lore: '铜砧矮人铸炉宗师亲手鞣制的厚岩蜥耐火皮短袍，胸前叠覆防飞溅重革护裙并钉满锻铜铆钉，穿戴入炉堡倍受铁卫尊崇。',
    slot: 'upper_outfit',
    shellLayer: 3,
    polityId: 'commonwealth_copperanvil',
    collectionId: 'copperanvil_dwarven',
    acquisitionChannels: ['copperanvil_blast_mint_armory', 'guild_master_smith'],
    guildRank: 'C',
    defaultPrimaryDyeId: 'dye_copperanvil_slag_umber',
    defaultSecondaryDyeId: 'dye_cinnabar_hearth_russet',
    defaultPrimaryHex: 0x4f3a2c,
    defaultSecondaryHex: 0x7d4530,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'NECK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'chest', 'neck', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'],
    incompatibleTags: ['delicate_court_lace_overmantle'],
    tags: ['wardrobe', 'upper_outfit', 'copperanvil', 'dwarven', 'apron', 'forgecoat'],
    boundsHalfW: 0.42,
    boundsHalfD: 0.27,
    boundsHeight: 0.63,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 66,
    declaredVertices: 3400,
    sculptFn: sculptRivetedForgecoat,
  },

  // 4. lower_outfit (3)
  {
    id: 'c2_ward_lower_morningstar_pleated_breeches',
    name: '晨星宫廷暗纹修身马裤',
    nameEn: 'Morningstar Damask-Pleated Tailored Court Breeches',
    lore: '搭配晨星立领礼服与翻口骑士长靴的高腰暗纹修身马裤，大腿外侧嵌有织金滚边裤线，膝下收口处配纯银方扣。',
    slot: 'lower_outfit',
    shellLayer: 2,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['brocade_silk_couture_atelier', 'royal_coaching_tailor'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_crowncrag_charcoal_wool',
    defaultSecondaryDyeId: 'dye_morningstar_gold_piping',
    defaultPrimaryHex: 0x353b47,
    defaultSecondaryHex: 0xc29a48,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    incompatibleTags: ['full_plate_greaves_cuisses'],
    tags: ['wardrobe', 'lower_outfit', 'sunspire', 'cavalier', 'breeches', 'morningstar'],
    boundsHalfW: 0.3,
    boundsHalfD: 0.21,
    boundsHeight: 0.72,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 52,
    declaredVertices: 2800,
    sculptFn: sculptPleatedBreeches,
  },
  {
    id: 'c2_ward_lower_astral_layered_astrologer_skirt',
    name: '星陨星图叠褶礼仪长裙',
    nameEn: 'Starfall Star-Chart Layered Ceremonial Astrologer Skirt',
    lore: '星陨学园高阶司星学者与秘术师穿着的三叠A字礼仪长裙，正前垂落绣有黄道星轨图的织锦绶帘，行走间裙褶如夜空涟漪。',
    slot: 'lower_outfit',
    shellLayer: 2,
    polityId: 'neutral_astral_monastic_order',
    collectionId: 'starfall_academy',
    acquisitionChannels: ['astral_orrery_spire', 'brocade_silk_couture_atelier'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_starfall_nocturne_blue',
    defaultSecondaryDyeId: 'dye_astrolabe_gilt_cream',
    defaultPrimaryHex: 0x2a3356,
    defaultSecondaryHex: 0xd6c087,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    incompatibleTags: ['mounted_heavy_barding_saddle'],
    tags: ['wardrobe', 'lower_outfit', 'starfall', 'astral', 'scholar', 'astrologer_skirt'],
    boundsHalfW: 0.36,
    boundsHalfD: 0.33,
    boundsHeight: 0.75,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 58,
    declaredVertices: 3200,
    sculptFn: sculptAstrologerSkirt,
  },
  {
    id: 'c2_ward_lower_steppe_embroidered_riding_trousers',
    name: '金帐云纹鹿皮骑射宽松裤',
    nameEn: 'Golden-Tent Cloud-Embroidered Deerskin Riding Trousers',
    lore: '苍风敕勒草原怯薛骑手远征穿用的柔韧鹿皮骑射宽松裤，裤侧绣有苍狼卷云彩纹，膝内侧加缝耐磨鞍革，裤脚收束青铜环绑腿。',
    slot: 'lower_outfit',
    shellLayer: 2,
    polityId: 'neutral_steppe_nomad_khanate',
    collectionId: 'chile_steppe_nomad',
    acquisitionChannels: ['royal_coaching_exchange_merchant', 'steppe_caravan_trader'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_steppe_tanned_buckskin',
    defaultSecondaryDyeId: 'dye_khanate_turquoise_embroidery',
    defaultPrimaryHex: 0x8a6846,
    defaultSecondaryHex: 0x3b7a75,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    incompatibleTags: ['full_plate_greaves_cuisses'],
    tags: ['wardrobe', 'lower_outfit', 'chile', 'steppe', 'nomad', 'riding_trousers'],
    boundsHalfW: 0.33,
    boundsHalfD: 0.24,
    boundsHeight: 0.72,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 56,
    declaredVertices: 2900,
    sculptFn: sculptSteppeRidingTrousers,
  },

  // 5. footwear_shoes (3)
  {
    id: 'c2_ward_shoe_morningstar_buckled_cavalier_boots',
    name: '晨星银扣翻口骑士长靴',
    nameEn: 'Morningstar Silver-Buckled Cuffed Cavalier Boots',
    lore: '选用上等小牛皮定型的王冠近卫翻口高筒骑士靴，脚背束有防滑护带与纯银双搭扣，靴跟嵌有清脆响亮的骑士银马刺。',
    slot: 'footwear_shoes',
    shellLayer: 2,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['brocade_silk_couture_atelier', 'royal_coaching_stables'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_saddle_cordovan_brown',
    defaultSecondaryDyeId: 'dye_cavalier_buff_suede',
    defaultPrimaryHex: 0x452e22,
    defaultSecondaryHex: 0x9e7d56,
    bodyMask: ['FOOT_L', 'FOOT_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: [],
    requiredBones: ['shin.L', 'shin.R', 'foot.L', 'foot.R'],
    incompatibleTags: ['sabatons_heavy_iron'],
    tags: ['wardrobe', 'footwear_shoes', 'sunspire', 'cavalier', 'boots', 'morningstar'],
    boundsHalfW: 0.25,
    boundsHalfD: 0.22,
    boundsHeight: 0.48,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 48,
    declaredVertices: 2500,
    sculptFn: sculptCavalierBoots,
  },
  {
    id: 'c2_ward_shoe_emeraldbough_vine_soft_boots',
    name: '翠环藤纹软底踏叶轻靴',
    nameEn: 'Emeraldbough Vine-Laced Soft-Soled Forest Boots',
    lore: '贴合足踝的第一壳层精灵鹿绒软底轻靴，靴尖微翘如春芽，正面交错缠绕柔韧青藤编绳与银露扣眼，踏过枯枝落叶悄无声息。',
    slot: 'footwear_shoes',
    shellLayer: 1,
    polityId: 'concord_emerald_bough',
    collectionId: 'emerald_bough_elven',
    acquisitionChannels: ['emeraldbough_weaver', 'adventurer_guild_ranger_quartermaster'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_forest_fern_olive',
    defaultSecondaryDyeId: 'dye_vine_gold_ochre',
    defaultPrimaryHex: 0x3b543c,
    defaultSecondaryHex: 0x8fa876,
    bodyMask: ['FOOT_L', 'FOOT_R'],
    preserveMask: ['SHIN_L', 'SHIN_R'],
    requiredBones: ['shin.L', 'shin.R', 'foot.L', 'foot.R'],
    incompatibleTags: ['sabatons_heavy_iron'],
    tags: ['wardrobe', 'footwear_shoes', 'emerald_bough', 'elven', 'soft_boots', 'stealth'],
    boundsHalfW: 0.22,
    boundsHalfD: 0.2,
    boundsHeight: 0.36,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 42,
    declaredVertices: 2200,
    sculptFn: sculptVineSoftBoots,
  },
  {
    id: 'c2_ward_shoe_ironthorn_fur_cuffed_snowboots',
    name: '铁荆狼毛翻边防滑厚雪靴',
    nameEn: 'Ironthorn Wolf-Fur Cuffed Crampon Snowboots',
    lore: '专为铁荆北境冰川与地下第五生态冰晶层打造的三层加厚防寒雪靴，靴口翻裹蓬松灰狼毛皮，靴底锻接防滑黑铁冰爪齿。',
    slot: 'footwear_shoes',
    shellLayer: 3,
    polityId: 'marches_ironthorn',
    collectionId: 'chile_steppe_nomad',
    acquisitionChannels: ['ironthorn_bastion_quartermaster', 'steppe_caravan_trader'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_seal_grease_charcoal',
    defaultSecondaryDyeId: 'dye_timber_wolf_ash_fur',
    defaultPrimaryHex: 0x3b3835,
    defaultSecondaryHex: 0xc2bdb2,
    bodyMask: ['FOOT_L', 'FOOT_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: [],
    requiredBones: ['shin.L', 'shin.R', 'foot.L', 'foot.R'],
    incompatibleTags: ['court_silk_hose_slippers'],
    tags: ['wardrobe', 'footwear_shoes', 'ironthorn', 'chile', 'snowboots', 'fur_cuffed'],
    boundsHalfW: 0.27,
    boundsHalfD: 0.22,
    boundsHeight: 0.44,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 50,
    declaredVertices: 2600,
    sculptFn: sculptFurSnowboots,
  },

  // 6. cloak_backpiece (3)
  {
    id: 'c2_ward_cloak_morningstar_heraldic_halfcape',
    name: '晨星金狮纹章斜披肩斗篷',
    nameEn: 'Morningstar Golden-Lion Heraldic Cavalier Half-Cape',
    lore: '斜搭于左肩以方便右手拔剑出鞘的王室剑士半身斗篷，外层第4壳层留有充足防穿模间隙，肩头以浮雕金狮圆章与绶绳固定。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['morningstar_stepped_vault_auction_hall', 'brocade_silk_couture_atelier'],
    guildRank: 'C',
    defaultPrimaryDyeId: 'dye_sunspire_crimson_velvet',
    defaultSecondaryDyeId: 'dye_heraldic_lion_gold',
    defaultPrimaryHex: 0x7d2929,
    defaultSecondaryHex: 0xd1a447,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST', 'UPPER_ARM_R'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_expedition_rucksack'],
    tags: ['wardrobe', 'cloak_backpiece', 'sunspire', 'cavalier', 'halfcape', 'morningstar'],
    boundsHalfW: 0.38,
    boundsHalfD: 0.28,
    boundsHeight: 0.98,
    voxelSizeMeters: 0.035,
    declaredPrimitives: 46,
    declaredVertices: 2400,
    sculptFn: sculptHeraldicHalfcape,
  },
  {
    id: 'c2_ward_cloak_astral_nebula_mantle',
    name: '星陨暗靛金星轨拖尾披风',
    nameEn: 'Starfall Dark-Indigo Star-Track Swallowtail Mantle',
    lore: '星陨断崖观星台大司星官披挂的高领燕尾拖尾披风，暗靛绒面沿脊线嵌有秘银星辰节点与织金子午线，领口配双新月银扣。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    polityId: 'neutral_astral_monastic_order',
    collectionId: 'starfall_academy',
    acquisitionChannels: ['astral_orrery_spire', 'morningstar_stepped_vault_auction_hall'],
    guildRank: 'B',
    defaultPrimaryDyeId: 'dye_nebula_abyss_indigo',
    defaultSecondaryDyeId: 'dye_meridian_starlight_gold',
    defaultPrimaryHex: 0x1f2747,
    defaultSecondaryHex: 0xd9b863,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_expedition_rucksack'],
    tags: ['wardrobe', 'cloak_backpiece', 'starfall', 'astral', 'scholar', 'nebula_mantle'],
    boundsHalfW: 0.42,
    boundsHalfD: 0.28,
    boundsHeight: 1.08,
    voxelSizeMeters: 0.035,
    declaredPrimitives: 54,
    declaredVertices: 2700,
    sculptFn: sculptNebulaMantle,
  },
  {
    id: 'c2_ward_cloak_greyharbor_storm_oilskin_cape',
    name: '南洋防浪油布航海披风',
    nameEn: 'Southsea Stormproof Double-Caped Oilskin Sea Cloak',
    lore: '南洋白鸥领航员搏击狂风巨浪的双层桐油帆布航海披风，上覆宽大导雨护肩短披与卷边风帽，胸前锁有抗风黄铜横链扣。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'whitegull_maritime',
    acquisitionChannels: ['greyharbor_gantry_drydock_quartermaster', 'coastal_port_tailor'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_oilskin_slate_teal',
    defaultSecondaryDyeId: 'dye_beeswax_canvas_ochre',
    defaultPrimaryHex: 0x2c4a54,
    defaultSecondaryHex: 0x9c7c49,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_expedition_rucksack'],
    tags: ['wardrobe', 'cloak_backpiece', 'whitegull', 'maritime', 'captain', 'oilskin_cape'],
    boundsHalfW: 0.42,
    boundsHalfD: 0.28,
    boundsHeight: 0.95,
    voxelSizeMeters: 0.035,
    declaredPrimitives: 50,
    declaredVertices: 2600,
    sculptFn: sculptStormOilskinCape,
  },

  // 7. waist_ornament (3)
  {
    id: 'c2_ward_waist_morningstar_signet_rapier_sash',
    name: '晨星绶带金印章腰封',
    nameEn: 'Morningstar Ceremonial Rapier Sash and Gold Signet Girdle',
    lore: '束于宫廷礼服外侧的第3壳层宽幅丝绸褶裥腰封，左胯配斜挂细剑皮套与垂穗丝带，右前悬一枚火漆金印章勋牌。',
    slot: 'waist_ornament',
    shellLayer: 3,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['brocade_silk_couture_atelier', 'royal_herald_chancery'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_royal_sash_burgundy',
    defaultSecondaryDyeId: 'dye_scabbard_chestnut_leather',
    defaultPrimaryHex: 0x7a2834,
    defaultSecondaryHex: 0x5c3d28,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R'],
    requiredBones: ['pelvis', 'spine'],
    incompatibleTags: ['bulky_siege_ammo_bandolier'],
    tags: ['wardrobe', 'waist_ornament', 'sunspire', 'cavalier', 'sash', 'morningstar'],
    boundsHalfW: 0.25,
    boundsHalfD: 0.2,
    boundsHeight: 0.35,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 36,
    declaredVertices: 1900,
    sculptFn: sculptSignetRapierSash,
  },
  {
    id: 'c2_ward_waist_mistfen_apothecary_vial_girdle',
    name: '雾沼百草琉璃药瓶皮腰带',
    nameEn: 'Mistfen Apothecary Crystal-Vial and Herb-Pouch Girdle',
    lore: '迷雾草泽药巫与随队炼金师常用的防潮编织皮腰带，左前排挂三支铜塞厚壁翠琉璃试剂瓶，右侧垂挂防水艾草药囊。',
    slot: 'waist_ornament',
    shellLayer: 3,
    polityId: 'neutral_mistfen_apothecary_coven',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['emeraldbough_conservatory_herbarium', 'mistfen_apothecary_trader'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_bog_oak_bark_brown',
    defaultSecondaryDyeId: 'dye_dried_sage_moss',
    defaultPrimaryHex: 0x4d3b2c,
    defaultSecondaryHex: 0x5c6e52,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R'],
    requiredBones: ['pelvis', 'spine'],
    incompatibleTags: ['bulky_siege_ammo_bandolier'],
    tags: ['wardrobe', 'waist_ornament', 'apothecary', 'herbal', 'vial_girdle', 'mistfen'],
    boundsHalfW: 0.25,
    boundsHalfD: 0.2,
    boundsHeight: 0.3,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 38,
    declaredVertices: 1950,
    sculptFn: sculptApothecaryVialGirdle,
  },
  {
    id: 'c2_ward_waist_steppe_jade_falcon_belt',
    name: '金帐白玉海东青牌蹀躞带',
    nameEn: 'Golden-Tent White-Jade Gyrfalcon Plaque Diexie Belt',
    lore: '敕勒金帐王庭赐予神射手的七事蹀躞皮带，周圈镶嵌透雕海东青白玉带銙与金日隼主扣，双胯垂下悬挂弓囊火镰的革制蹀躞小带。',
    slot: 'waist_ornament',
    shellLayer: 3,
    polityId: 'neutral_steppe_nomad_khanate',
    collectionId: 'chile_steppe_nomad',
    acquisitionChannels: ['steppe_khanate_envoy', 'morningstar_stepped_vault_auction_hall'],
    guildRank: 'C',
    defaultPrimaryDyeId: 'dye_steppe_oxblood_saddle',
    defaultSecondaryDyeId: 'dye_golden_tent_ochre',
    defaultPrimaryHex: 0x5e2c24,
    defaultSecondaryHex: 0xb8863e,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R'],
    requiredBones: ['pelvis', 'spine'],
    incompatibleTags: ['bulky_siege_ammo_bandolier'],
    tags: ['wardrobe', 'waist_ornament', 'chile', 'steppe', 'nomad', 'jade_falcon_belt'],
    boundsHalfW: 0.25,
    boundsHalfD: 0.2,
    boundsHeight: 0.35,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 40,
    declaredVertices: 2050,
    sculptFn: sculptJadeFalconBelt,
  },
];

function createWardrobeEntryDescriptor(spec) {
  const shellOffsetMeters = SHELL_OFFSET_BY_LAYER[spec.shellLayer];
  const clearanceByRegion = {};
  for (const region of spec.bodyMask) {
    clearanceByRegion[region] = shellOffsetMeters;
  }

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: spec.slot === 'cloak_backpiece' ? 145 : 34,
    elevationDeg: 24,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.82,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze(['wardrobe_fabric_matte_shared']),
    secondaryMaterialIds: Object.freeze(['wardrobe_fabric_matte_shared']),
    fixedMaterialIds: Object.freeze(['wardrobe_hardware_metal_shared']),
    canonicalBodyProfile: 'human_balanced_v1',
  });

  const garmentMeta = Object.freeze({
    slot: spec.slot,
    shellLayer: spec.shellLayer,
    shellOffsetMeters,
    bodyMask: Object.freeze([...spec.bodyMask]),
    preserveMask: Object.freeze([...spec.preserveMask]),
    requiredBones: Object.freeze([...spec.requiredBones]),
    clearanceByRegion: Object.freeze(clearanceByRegion),
    incompatibleTags: Object.freeze([...spec.incompatibleTags]),
    dyeChannels: Object.freeze({
      primary: true,
      secondary: true,
      hardwareFixed: true,
    }),
    defaultPrimaryDyeId: spec.defaultPrimaryDyeId,
    defaultSecondaryDyeId: spec.defaultSecondaryDyeId,
    collectionId: spec.collectionId,
    acquisitionChannels: Object.freeze([...spec.acquisitionChannels]),
    iconRecipe,
  });

  const bounds = Object.freeze({
    min: Object.freeze({ x: -spec.boundsHalfW, y: 0, z: -spec.boundsHalfD }),
    max: Object.freeze({ x: spec.boundsHalfW, y: spec.boundsHeight, z: spec.boundsHalfD }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_pickup`,
      kind: 'aabb',
      layerMask: 0,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: `garment_${spec.slot}`,
      bounds,
    }),
  ]);

  const budget = Object.freeze({
    category: 'garment',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 84,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 4200,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: WARDROBE_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  function createInstance() {
    return new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: spec.guildRank,
      appraisalDifficultyDc: 11,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: `未整烫的${spec.name.slice(-4)}`,
        maskedLoreZh: '封存于樟木衣匣中的精工服饰，经裁缝庄或公会鉴定即可辨明产地纹章与染色织法。',
        apparentRarity: 'uncommon',
        disguisedStats: { shellLayer: spec.shellLayer, slot: spec.slot },
        suspiciousAuraHintZh: '针脚细密考究，五金扣件泛着名家印记光泽',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: 'blessed',
        trueRarity: spec.guildRank === 'B' || spec.guildRank === 'C' ? 'rare' : 'uncommon',
        trueStats: {
          slot: spec.slot,
          shellLayer: spec.shellLayer,
          shellOffsetMeters,
          polityId: spec.polityId,
          collectionId: spec.collectionId,
        },
        passivePowers: [`polity_etiquette_${spec.polityId}`],
      },
    });
  }

  function buildVisual(ctx = {}) {
    const grid = spec.sculptFn();
    return buildGarmentVisualHandle(spec, grid, ctx);
  }

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'garment',
    domain: 'wardrobe',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    garmentMeta,
    createInstance,
    buildVisual,
  });
}

export const WARDROBE_GARMENT_ENTRIES = Object.freeze(
  GARMENT_SPECS.map((spec) => createWardrobeEntryDescriptor(spec))
);
