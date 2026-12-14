/**
 * @file src/content/packs/wardrobe/route_c_cloaks_hair_expressions/sculptorsFaceAndHair.js
 * 16 bespoke 3D micro-voxel sculptors & Route C specifications for Groups 4-5:
 * - Group 4: 8 Ear Ornaments, Horn Ornaments & Facial Accessories
 * - Group 5: 8 Multi-Style 3D Hair Clusters with hair-strand swing ranges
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
const HW_STAR_GOLD = 0xd9ad4e;
const HW_STERLING_SILVER = 0xd3dbe6;
const HW_DARK_IRON = 0x464e59;
const HW_CYAN_CRYSTAL = 0x4fd1c5;
const HW_OPTIC_LENS = 0xa8e6f0;
const HW_CARVED_WOOD = 0x7c5233;
const HW_HORN_IVORY = 0xded4be;

const FULL_FACE_EXPRESSIONS = ['neutral', 'warm_smile', 'combat_glare', 'blink_soft', 'surprised'];
const FULL_FACE_SLOTS = ['brow', 'eyelid', 'mouth'];

/* ============================================================================
 * Group 4: Ear Ornaments, Horn Ornaments & Facial Accessories (8 sculptors)
 * ========================================================================== */

function sculptBrassDropEarOrnament() {
  const g = new RouteCVoxelGrid(18, 10, 14, 0.018);
  for (const ex of [2, 15]) {
    // Brass ear cuff hook + dyed silk bead & braided tassel drop reaching vy = 0
    g.box(ex, 6, 6, ex + 1, 8, 8, CH_FIXED, HW_AGED_BRASS);
    g.box(ex, 3, 6, ex + 1, 5, 8, CH_PRIMARY, SHADE_BASE);
    g.box(ex, 0, 6, ex + 1, 2, 8, CH_SECONDARY, SHADE_LIGHT);
    g.setFixed(ex, 2, 7, HW_STAR_GOLD);
  }
  return g;
}

function sculptCyanCrystalStuds() {
  const g = new RouteCVoxelGrid(18, 8, 14, 0.018);
  for (const ex of [2, 15]) {
    // Silver claw setting + luminous cyan crystal facet + tiny secondary silk backing ribbon
    g.box(ex, 2, 6, ex + 1, 5, 9, CH_FIXED, HW_STERLING_SILVER);
    g.box(ex, 3, 7, ex + 1, 4, 9, CH_FIXED, HW_CYAN_CRYSTAL);
    g.box(ex, 1, 6, ex + 1, 2, 7, CH_PRIMARY, SHADE_BASE);
    g.box(ex, 0, 6, ex + 1, 1, 7, CH_SECONDARY, SHADE_LIGHT);
  }
  return g;
}

function sculptCarvedHornCuff() {
  const g = new RouteCVoxelGrid(20, 12, 16, 0.02);
  for (const hx of [3, 15]) {
    // Stepped carved brass-and-leather horn cuff sleeves with dangling cord wrap
    g.box(hx, 3, 7, hx + 2, 9, 10, CH_FIXED, HW_AGED_BRASS);
    g.box(hx, 5, 7, hx + 2, 7, 10, CH_PRIMARY, SHADE_BASE);
    g.box(hx, 0, 8, hx + 1, 3, 9, CH_SECONDARY, SHADE_LIGHT);
    g.setFixed(hx + 1, 8, 10, HW_STAR_GOLD);
  }
  return g;
}

function sculptTwinBuckleHornTrim() {
  const g = new RouteCVoxelGrid(20, 14, 16, 0.02);
  for (const hx of [3, 15]) {
    // Double leather buckle bands clasping horn shafts + silver chain bridge
    g.box(hx, 2, 7, hx + 2, 5, 10, CH_PRIMARY, SHADE_DARK);
    g.box(hx, 7, 6, hx + 2, 10, 9, CH_PRIMARY, SHADE_BASE);
    g.setFixed(hx + 1, 3, 10, HW_STERLING_SILVER);
    g.setFixed(hx + 1, 8, 9, HW_STERLING_SILVER);
    g.box(hx, 0, 8, hx + 1, 2, 9, CH_SECONDARY, SHADE_LIGHT);
  }
  // Thin cord bridge across brow
  g.box(5, 6, 10, 15, 6, 11, CH_SECONDARY, SHADE_BASE);
  g.setFixed(10, 6, 11, HW_STERLING_SILVER);
  return g;
}

function sculptHalfCarvedWoodMask() {
  const g = new RouteCVoxelGrid(18, 12, 16, 0.02);
  // Braided head tie cords (CH_SECONDARY)
  g.box(2, 4, 3, 3, 6, 12, CH_SECONDARY, SHADE_DARK);
  g.box(15, 4, 3, 16, 6, 12, CH_SECONDARY, SHADE_DARK);
  // Carved upper-face heartwood mask leaving lower mouth uncovered, with painted brow motifs
  g.box(3, 2, 12, 15, 9, 14, CH_PRIMARY, SHADE_BASE);
  g.box(5, 4, 12, 7, 6, 14, CH_EMPTY);
  g.box(11, 4, 12, 13, 6, 14, CH_EMPTY);
  g.box(4, 7, 14, 8, 8, 14, CH_SECONDARY, SHADE_LIGHT);
  g.box(10, 7, 14, 14, 8, 14, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 0, 13, 10, 4, 15, CH_FIXED, HW_CARVED_WOOD);
  g.setFixed(9, 8, 14, HW_AGED_BRASS);
  return g;
}

function sculptCrowbeakLeatherMask() {
  const g = new RouteCVoxelGrid(18, 12, 20, 0.02);
  // Buckled head straps & stitched oil-leather apothecary beak mask
  g.octagonalShellBand(9, 8, 4, 7, 6, 6, 1, CH_SECONDARY, SHADE_DARK);
  g.box(4, 2, 12, 14, 8, 14, CH_PRIMARY, SHADE_BASE);
  // Stepped tapered herb-filter beak projecting along +Z (vy = 0..5)
  g.box(6, 1, 14, 12, 6, 16, CH_PRIMARY, SHADE_DARK);
  g.box(7, 0, 16, 11, 4, 18, CH_PRIMARY, SHADE_BASE);
  g.box(8, 0, 18, 10, 2, 19, CH_SECONDARY, SHADE_DARK);
  // Brass rivet seams & optic glass eye ports (CH_FIXED)
  g.box(5, 5, 14, 7, 7, 15, CH_FIXED, HW_OPTIC_LENS);
  g.box(11, 5, 14, 13, 7, 15, CH_FIXED, HW_OPTIC_LENS);
  g.setFixed(9, 5, 16, HW_AGED_BRASS);
  return g;
}

function sculptIronmeshFaceGuard() {
  const g = new RouteCVoxelGrid(18, 10, 16, 0.02);
  // Padded leather cheek & chin liner with adjustable rear strap (CH_PRIMARY + CH_SECONDARY)
  g.octagonalShellBand(9, 8, 2, 5, 6, 6, 1, CH_SECONDARY, SHADE_DARK);
  g.box(4, 0, 11, 14, 6, 13, CH_PRIMARY, SHADE_BASE);
  // Stepped dark-iron lattice mouth/jaw guard leaving upper eyes & brows open (CH_FIXED)
  g.box(5, 1, 13, 13, 5, 14, CH_FIXED, HW_DARK_IRON);
  for (const vx of [6, 9, 12]) {
    g.setSecondary(vx, 3, 14, SHADE_LIGHT);
  }
  g.setFixed(4, 4, 13, HW_AGED_BRASS);
  g.setFixed(14, 4, 13, HW_AGED_BRASS);
  return g;
}

function sculptAngledEyepatch() {
  const g = new RouteCVoxelGrid(18, 10, 16, 0.018);
  // Diagonal head strap wrapping asymmetrically from left brow across right eye to nape
  g.octagonalShellBand(9, 8, 4, 5, 6, 6, 1, CH_SECONDARY, SHADE_DARK);
  // Molded leather eye shield over left eye (+X/left side) with stitched edge & brass stud
  g.box(10, 1, 13, 14, 6, 14, CH_PRIMARY, SHADE_BASE);
  g.box(10, 0, 13, 14, 1, 14, CH_SECONDARY, SHADE_LIGHT);
  g.setFixed(12, 3, 14, HW_AGED_BRASS);
  return g;
}

/* ============================================================================
 * Group 5: Multi-Style 3D Hair Clusters (8 sculptors in `headwear_hat`)
 * ========================================================================== */

function sculptHighPonytailHair() {
  const g = new RouteCVoxelGrid(18, 20, 22, 0.022);
  // Layered crown hair cap with swept front fringe (CH_PRIMARY)
  g.octagonalShellBand(9, 12, 8, 15, 6, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(9, 12, 15, 17, 5, 5, 5, CH_PRIMARY, SHADE_LIGHT);
  g.box(5, 8, 11, 13, 13, 17, CH_EMPTY);
  g.box(5, 12, 17, 13, 15, 18, CH_PRIMARY, SHADE_LIGHT);
  // Dyed silk hair tie cuff & brass hair clasp at high crown back (CH_SECONDARY + CH_FIXED)
  g.box(7, 13, 4, 11, 16, 6, CH_SECONDARY, SHADE_LIGHT);
  g.setFixed(9, 15, 4, HW_AGED_BRASS);
  // Cascading 3D stepped ponytail cluster sweeping down back to vy = 0
  for (let vy = 0; vy <= 14; vy += 1) {
    const zP = 2 + Math.round(vy * 0.14);
    const halfW = vy < 3 ? 1 : 2;
    const sh = (vy & 2) === 0 ? SHADE_BASE : SHADE_DARK;
    g.box(9 - halfW, vy, zP, 9 + halfW, vy, zP + 2, CH_PRIMARY, sh);
  }
  return g;
}

function sculptTwinBraidsHair() {
  const g = new RouteCVoxelGrid(20, 20, 18, 0.022);
  // Center-parted crown hair shell & soft side bangs (CH_PRIMARY)
  g.octagonalShellBand(10, 9, 10, 16, 6, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 9, 16, 18, 5, 5, 5, CH_PRIMARY, SHADE_LIGHT);
  g.setPrimary(10, 18, 10, SHADE_DARK);
  g.box(6, 10, 7, 14, 14, 14, CH_EMPTY);
  // Twin braided plaits hanging left and right to vy = 0 with ribbon ties & silver beads
  for (const bx of [3, 16]) {
    for (let vy = 2; vy <= 11; vy += 1) {
      const sh = (vy & 1) === 0 ? SHADE_LIGHT : SHADE_DARK;
      g.box(bx, vy, 6, bx + 1, vy, 8, CH_PRIMARY, sh);
    }
    g.box(bx, 1, 6, bx + 1, 2, 8, CH_SECONDARY, SHADE_LIGHT);
    g.setFixed(bx, 2, 8, HW_STERLING_SILVER);
    g.box(bx, 0, 6, bx + 1, 0, 8, CH_PRIMARY, SHADE_BASE);
  }
  return g;
}

function sculptWavyShortHair() {
  const g = new RouteCVoxelGrid(18, 14, 18, 0.022);
  // Textured multi-layer wavy bob with stepped tousled locks (CH_PRIMARY)
  g.octagonalShellBand(9, 9, 2, 10, 7, 7, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(9, 9, 10, 12, 5, 5, 5, CH_PRIMARY, SHADE_LIGHT);
  g.box(5, 2, 7, 13, 9, 15, CH_EMPTY);
  // Tousled wave tips & sideburns + subtle headband ribbon & brass clip
  for (const wx of [2, 15]) {
    g.box(wx, 0, 7, wx + 1, 4, 11, CH_PRIMARY, SHADE_DARK);
  }
  g.box(4, 9, 11, 14, 10, 12, CH_SECONDARY, SHADE_LIGHT);
  g.box(13, 8, 13, 14, 10, 14, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptShoulderLongHair() {
  const g = new RouteCVoxelGrid(20, 22, 18, 0.022);
  // Full crown & flowing shoulder-length back hair curtain with layered highlights
  g.octagonalShellBand(10, 9, 12, 18, 6, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 9, 18, 20, 5, 5, 5, CH_PRIMARY, SHADE_LIGHT);
  g.box(6, 12, 7, 14, 16, 15, CH_EMPTY);
  for (let vy = 0; vy <= 13; vy += 1) {
    const sh = ((vy >> 1) & 1) === 0 ? SHADE_BASE : SHADE_DARK;
    g.box(4, vy, 2, 16, vy, 4, CH_PRIMARY, sh);
  }
  // Front framing side locks + half-up ribbon & silver barrette at back
  g.box(3, 4, 12, 4, 14, 14, CH_PRIMARY, SHADE_LIGHT);
  g.box(16, 4, 12, 17, 14, 14, CH_PRIMARY, SHADE_LIGHT);
  g.box(6, 12, 2, 14, 13, 3, CH_SECONDARY, SHADE_LIGHT);
  g.box(9, 12, 1, 11, 13, 2, CH_FIXED, HW_STERLING_SILVER);
  return g;
}

function sculptWolftailShagHair() {
  const g = new RouteCVoxelGrid(18, 18, 20, 0.022);
  // Spiky layered ranger crown & feathered side tufts
  g.octagonalShellBand(9, 10, 7, 14, 6, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(9, 10, 14, 16, 5, 5, 5, CH_PRIMARY, SHADE_LIGHT);
  g.box(5, 7, 9, 13, 12, 16, CH_EMPTY);
  g.box(2, 6, 8, 3, 11, 12, CH_PRIMARY, SHADE_DARK);
  g.box(15, 6, 8, 16, 11, 12, CH_PRIMARY, SHADE_DARK);
  // Low-tied choppy wolf-tail nape tuft bound with leather cord & dark-iron clasp
  g.box(7, 5, 3, 11, 7, 5, CH_SECONDARY, SHADE_DARK);
  g.setFixed(9, 6, 2, HW_DARK_IRON);
  g.box(6, 0, 2, 12, 5, 4, CH_PRIMARY, SHADE_DARK);
  g.box(8, 0, 1, 10, 3, 2, CH_PRIMARY, SHADE_LIGHT);
  return g;
}

function sculptWoodpinUpdoHair() {
  const g = new RouteCVoxelGrid(18, 16, 18, 0.022);
  // Smooth swept-up hair shell + sculpted coiled top-back chignon bun
  g.octagonalShellBand(9, 9, 0, 8, 6, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(9, 9, 8, 10, 5, 5, 5, CH_PRIMARY, SHADE_LIGHT);
  g.box(5, 0, 7, 13, 7, 15, CH_EMPTY);
  // Coiled updo bun at upper back with silk wrap & carved hardwood hairpin + jade tip
  g.box(6, 8, 2, 12, 14, 6, CH_PRIMARY, SHADE_DARK);
  g.box(6, 9, 2, 12, 10, 6, CH_SECONDARY, SHADE_LIGHT);
  g.box(3, 11, 3, 15, 12, 4, CH_FIXED, HW_CARVED_WOOD);
  g.setFixed(15, 11, 4, HW_CYAN_CRYSTAL);
  return g;
}

function sculptSidepartFringeHair() {
  const g = new RouteCVoxelGrid(18, 14, 18, 0.022);
  // Neat tailored crown cut with sweeping asymmetric side-parted front bangs
  g.octagonalShellBand(9, 9, 2, 10, 6, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(9, 9, 10, 12, 5, 5, 5, CH_PRIMARY, SHADE_LIGHT);
  g.box(5, 2, 7, 13, 8, 15, CH_EMPTY);
  // Asymmetric diagonal fringe sweeping left-to-right across upper forehead + temple pin
  g.box(5, 7, 14, 13, 10, 16, CH_PRIMARY, SHADE_LIGHT);
  g.box(11, 5, 14, 14, 7, 16, CH_PRIMARY, SHADE_BASE);
  g.box(3, 0, 6, 4, 4, 10, CH_PRIMARY, SHADE_DARK);
  g.box(14, 0, 6, 15, 4, 10, CH_PRIMARY, SHADE_DARK);
  g.box(4, 8, 14, 6, 9, 16, CH_SECONDARY, SHADE_LIGHT);
  g.setFixed(5, 8, 16, HW_STAR_GOLD);
  return g;
}

function sculptFluffyCurledBunHair() {
  const g = new RouteCVoxelGrid(20, 16, 18, 0.022);
  // Soft rounded hair base + twin fluffy curled side-high buns with ribbon bows & bells
  g.octagonalShellBand(10, 9, 0, 9, 6, 6, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 9, 9, 11, 5, 5, 5, CH_PRIMARY, SHADE_LIGHT);
  g.box(6, 0, 7, 14, 8, 15, CH_EMPTY);
  for (const bx of [2, 14]) {
    const outerX = bx < 10 ? bx : bx + 4;
    g.box(bx, 9, 6, bx + 4, 14, 11, CH_PRIMARY, SHADE_LIGHT);
    g.box(bx, 8, 6, bx + 4, 9, 12, CH_SECONDARY, SHADE_LIGHT);
    g.box(outerX, 7, 11, outerX, 8, 12, CH_FIXED, HW_STAR_GOLD);
  }
  return g;
}

export const FACE_AND_HAIR_SPECS = [
  // Group 4: 8 Ear Ornaments, Horn Ornaments & Facial Accessories
  {
    id: 'c6_rc_ear_brass_drop',
    name: '铜扣耳坠',
    nameEn: 'Brass-Clasp Tassel Ear Drops',
    lore: '南洋商船水手与旅店歌者常戴的打磨黄铜耳夹，下悬双色细丝编结小坠与金珠，无须穿耳也能稳稳夹住耳廓。',
    slot: 'face_accessory',
    shellLayer: 2,
    shellOffsetMeters: 0.020,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'route_c_face_and_horn_trim',
    acquisitionChannels: ['greyharbor_harbor_quartermaster', 'town_jeweler_stall'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_coral_silk_bead',
    defaultSecondaryDyeId: 'dye_cream_tassel_thread',
    defaultPrimaryHex: 0xb83b32,
    defaultSecondaryHex: 0xe6d6b5,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['sealed_full_greathelm'],
    tags: ['wardrobe', 'face_accessory', 'route_c', 'ear_drop', 'brass_trim'],
    boundsHalfW: 0.16,
    boundsHalfD: 0.13,
    boundsHeight: 0.16,
    voxelSizeMeters: 0.018,
    declaredPrimitives: 24,
    declaredVertices: 900,
    sculptFn: sculptBrassDropEarOrnament,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'ear_tassel_drops',
          anchorBoneId: 'head',
          swingWeightRange: [0.25, 0.85],
          stiffness: 0.3,
          damping: 0.2,
          windResponse: 0.7,
        },
      ],
      anchorSockets: ['head'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'burnished_brass_and_silk',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_ear_cyan_crystal_stud',
    name: '青晶耳钉',
    nameEn: 'Cyan-Crystal Silver Ear Studs',
    lore: '铜砧银匠用纯银四爪镶嵌碎青晶矿片制成的耳钉，耳后衬有防敏软绸垫片，在昏暗地下火把旁会泛出清亮微光。',
    slot: 'face_accessory',
    shellLayer: 2,
    shellOffsetMeters: 0.019,
    polityId: 'commonwealth_copperanvil',
    collectionId: 'route_c_face_and_horn_trim',
    acquisitionChannels: ['town_jeweler_stall', 'clockwork_optic_artisan'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_teal_velvet_pad',
    defaultSecondaryDyeId: 'dye_silver_cord_tip',
    defaultPrimaryHex: 0x2c6e6a,
    defaultSecondaryHex: 0xc8d9d5,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['sealed_full_greathelm'],
    tags: ['wardrobe', 'face_accessory', 'route_c', 'ear_stud', 'crystal'],
    boundsHalfW: 0.16,
    boundsHalfD: 0.13,
    boundsHeight: 0.12,
    voxelSizeMeters: 0.018,
    declaredPrimitives: 22,
    declaredVertices: 850,
    sculptFn: sculptCyanCrystalStuds,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [],
      anchorSockets: ['head'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'faceted_crystal_and_silver',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_horn_carved_cuff',
    name: '刻纹角箍',
    nameEn: 'Carved-Brass Horn Cuff Sleeves',
    lore: '专为有角族裔打造的开口黄铜刻纹套箍，内圈衬有可染色软革防滑垫，拧紧侧边小螺扣即可牢固锁在弯角或直角中段。',
    slot: 'face_accessory',
    shellLayer: 3,
    shellOffsetMeters: 0.032,
    polityId: 'marches_ironthorn',
    collectionId: 'route_c_face_and_horn_trim',
    acquisitionChannels: ['town_jeweler_stall', 'ironthorn_bastion_quartermaster'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_crimson_horn_leather',
    defaultSecondaryDyeId: 'dye_gold_cord_drop',
    defaultPrimaryHex: 0x7d2929,
    defaultSecondaryHex: 0xd4a64a,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['sealed_full_greathelm'],
    tags: ['wardrobe', 'face_accessory', 'route_c', 'horn_cuff', 'tiefling_horn'],
    boundsHalfW: 0.20,
    boundsHalfD: 0.16,
    boundsHeight: 0.20,
    voxelSizeMeters: 0.02,
    declaredPrimitives: 28,
    declaredVertices: 1100,
    sculptFn: sculptCarvedHornCuff,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'horn_cord_pendants',
          anchorBoneId: 'head',
          swingWeightRange: [0.18, 0.68],
          stiffness: 0.42,
          damping: 0.24,
          windResponse: 0.62,
        },
      ],
      anchorSockets: ['head'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'engraved_brass_cuff',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_horn_twin_buckle_trim',
    name: '双扣角饰',
    nameEn: 'Twin-Buckled Leather Horn Straps',
    lore: '上下双道小皮扣环抱额角的游牧风角饰，两角之间悬一条细编额绳与银珠，奔跑劈砍时紧贴角根绝不松脱。',
    slot: 'face_accessory',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'neutral_steppe_nomad_khanate',
    collectionId: 'route_c_face_and_horn_trim',
    acquisitionChannels: ['steppe_caravan_trader', 'adventurer_guild_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_steppe_dark_hide',
    defaultSecondaryDyeId: 'dye_turquoise_brow_cord',
    defaultPrimaryHex: 0x453024,
    defaultSecondaryHex: 0x3b857e,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['sealed_full_greathelm'],
    tags: ['wardrobe', 'face_accessory', 'route_c', 'horn_trim', 'buckled'],
    boundsHalfW: 0.20,
    boundsHalfD: 0.16,
    boundsHeight: 0.24,
    voxelSizeMeters: 0.02,
    declaredPrimitives: 32,
    declaredVertices: 1350,
    sculptFn: sculptTwinBuckleHornTrim,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'brow_cord_bridge',
          anchorBoneId: 'head',
          swingWeightRange: [0.12, 0.48],
          stiffness: 0.54,
          damping: 0.3,
          windResponse: 0.46,
        },
      ],
      anchorSockets: ['head'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'stitched_saddle_strap',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_mask_half_carved_wood',
    name: '半脸木面',
    nameEn: 'Carved Heartwood Upper Half-Mask',
    lore: '林间守夜人用轻韧椴木削出的上半脸护面，眼孔宽阔不挡余光，下半张脸完全露出，吹哨饮水与交谈都不受阻碍。',
    slot: 'face_accessory',
    shellLayer: 3,
    shellOffsetMeters: 0.035,
    polityId: 'concord_emerald_bough',
    collectionId: 'route_c_face_and_horn_trim',
    acquisitionChannels: ['emeraldbough_weaver', 'adventurer_guild_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_lacquered_moss_wood',
    defaultSecondaryDyeId: 'dye_ochre_brow_paint',
    defaultPrimaryHex: 0x4b5e44,
    defaultSecondaryHex: 0xd4a454,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_face_iron_visor'],
    tags: ['wardrobe', 'face_accessory', 'route_c', 'wood_mask', 'half_mask'],
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.20,
    voxelSizeMeters: 0.02,
    declaredPrimitives: 34,
    declaredVertices: 1400,
    sculptFn: sculptHalfCarvedWoodMask,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [],
      anchorSockets: ['head'],
      expressionBlendTags: ['neutral', 'warm_smile', 'surprised'],
      expressionSlotMask: ['mouth'],
      materialFinish: 'carved_matte_heartwood',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_mask_crowbeak_leather',
    name: '鸦喙皮面',
    nameEn: 'Apothecary Beaked Leather Filter Mask',
    lore: '雾沼采药人缝制的厚油革长喙防瘴面具，尖端塞满干薄荷与木炭碎粒过滤沼泽毒气，镶铜水晶镜片防雾且视野清晰。',
    slot: 'face_accessory',
    shellLayer: 3,
    shellOffsetMeters: 0.038,
    polityId: 'neutral_mistfen_apothecary_coven',
    collectionId: 'route_c_face_and_horn_trim',
    acquisitionChannels: ['mistfen_apothecary_trader', 'adventurer_guild_shop'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_bog_raven_leather',
    defaultSecondaryDyeId: 'dye_ash_buckle_strap',
    defaultPrimaryHex: 0x2f3136,
    defaultSecondaryHex: 0x6e563d,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_face_iron_visor'],
    tags: ['wardrobe', 'face_accessory', 'route_c', 'crowbeak_mask', 'apothecary'],
    boundsHalfW: 0.18,
    boundsHalfD: 0.20,
    boundsHeight: 0.20,
    voxelSizeMeters: 0.02,
    declaredPrimitives: 38,
    declaredVertices: 1650,
    sculptFn: sculptCrowbeakLeatherMask,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [],
      anchorSockets: ['head'],
      expressionBlendTags: ['neutral', 'combat_glare', 'blink_soft', 'surprised'],
      expressionSlotMask: ['brow', 'eyelid'],
      materialFinish: 'waxed_apothecary_leather',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_mask_ironmesh_guard',
    name: '铁网护面',
    nameEn: 'Riveted Iron-Mesh Lower Face Guard',
    lore: '近战斥候扣在下半脸的冲孔黑铁网护颚，内垫吸汗软革包边，既能挡住碎石飞溅与迎面闷棍，喘气呼喊依旧顺畅。',
    slot: 'face_accessory',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'marches_ironthorn',
    collectionId: 'route_c_face_and_horn_trim',
    acquisitionChannels: ['ironthorn_bastion_quartermaster', 'copperanvil_blast_mint_armory'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_padded_jaw_leather',
    defaultSecondaryDyeId: 'dye_cinch_cord_tan',
    defaultPrimaryHex: 0x4a392c,
    defaultSecondaryHex: 0x9c7e58,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_face_iron_visor'],
    tags: ['wardrobe', 'face_accessory', 'route_c', 'ironmesh_guard', 'mercenary'],
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.16,
    voxelSizeMeters: 0.02,
    declaredPrimitives: 32,
    declaredVertices: 1400,
    sculptFn: sculptIronmeshFaceGuard,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [],
      anchorSockets: ['head'],
      expressionBlendTags: ['neutral', 'combat_glare', 'blink_soft'],
      expressionSlotMask: ['brow', 'eyelid'],
      materialFinish: 'perforated_black_iron',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_face_angled_eyepatch',
    name: '斜系眼罩',
    nameEn: 'Angled Stitched-Leather Eyepatch',
    lore: '老练弩手与夜航瞭望员常戴的微拱软牛皮单眼罩，滚边细密不刮眼眶，进出明暗矿洞切换视线时尤为实用。',
    slot: 'face_accessory',
    shellLayer: 2,
    shellOffsetMeters: 0.021,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'route_c_face_and_horn_trim',
    acquisitionChannels: ['greyharbor_harbor_quartermaster', 'adventurer_guild_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_espresso_patch_hide',
    defaultSecondaryDyeId: 'dye_crimson_edge_stitch',
    defaultPrimaryHex: 0x362720,
    defaultSecondaryHex: 0x99382e,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_face_iron_visor'],
    tags: ['wardrobe', 'face_accessory', 'route_c', 'eyepatch', 'veteran'],
    boundsHalfW: 0.16,
    boundsHalfD: 0.15,
    boundsHeight: 0.14,
    voxelSizeMeters: 0.018,
    declaredPrimitives: 24,
    declaredVertices: 1050,
    sculptFn: sculptAngledEyepatch,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [],
      anchorSockets: ['head'],
      expressionBlendTags: ['neutral', 'warm_smile', 'combat_glare', 'blink_soft'],
      expressionSlotMask: ['brow', 'eyelid', 'mouth'],
      materialFinish: 'molded_calfskin_matte',
      dualDyeMaskReady: true,
    },
  },

  // Group 5: 8 Multi-Style 3D Hair Clusters (`slot: 'headwear_hat'`)
  {
    id: 'c6_rc_hair_high_ponytail',
    name: '高束马尾',
    nameEn: 'High-Tied Cascading Ponytail Hair',
    lore: '以织带与黄铜发扣高束于后脑顶端的利落长马尾，额前留有轻盈碎刘海，奔跑挥剑时发束随步伐大幅摆动且不糊视线。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.014,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_hair_clusters',
    acquisitionChannels: ['character_creation_barber', 'town_barber_stylist'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_hair_chestnut_brown',
    defaultSecondaryDyeId: 'dye_tie_crimson_ribbon',
    defaultPrimaryHex: 0x4f3222,
    defaultSecondaryHex: 0xa6342e,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'route_c', 'hair_cluster', 'ponytail'],
    boundsHalfW: 0.20,
    boundsHalfD: 0.24,
    boundsHeight: 0.40,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 44,
    declaredVertices: 2100,
    sculptFn: sculptHighPonytailHair,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'high_ponytail_plume',
          anchorBoneId: 'head',
          swingWeightRange: [0.3, 0.96],
          stiffness: 0.28,
          damping: 0.18,
          windResponse: 0.86,
        },
      ],
      anchorSockets: ['head'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'natural_hair_keratin_sheen',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_hair_twin_braids',
    name: '双编麻花',
    nameEn: 'Twin Ribbon-Tied Braided Plaits',
    lore: '中分梳理后在双耳后方紧实编起的三股麻花双辫，发尾缠有彩色细绸带与小银珠，钻林采药或骑乘颠簸都不易散乱。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.014,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_hair_clusters',
    acquisitionChannels: ['character_creation_barber', 'town_barber_stylist'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_hair_honey_wheat',
    defaultSecondaryDyeId: 'dye_tie_azure_cord',
    defaultPrimaryHex: 0xb88b4a,
    defaultSecondaryHex: 0x355c8c,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'route_c', 'hair_cluster', 'twin_braids'],
    boundsHalfW: 0.22,
    boundsHalfD: 0.20,
    boundsHeight: 0.40,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 46,
    declaredVertices: 2200,
    sculptFn: sculptTwinBraidsHair,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'left_braided_plait',
          anchorBoneId: 'head',
          swingWeightRange: [0.24, 0.88],
          stiffness: 0.36,
          damping: 0.22,
          windResponse: 0.72,
        },
        {
          zoneId: 'right_braided_plait',
          anchorBoneId: 'head',
          swingWeightRange: [0.24, 0.88],
          stiffness: 0.36,
          damping: 0.22,
          windResponse: 0.72,
        },
      ],
      anchorSockets: ['head'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'natural_hair_keratin_sheen',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_hair_wavy_short',
    name: '微卷短发',
    nameEn: 'Tousled Wavy Bob Short Hair',
    lore: '齐颌长度的自然蓬松微卷短发，鬓角修出层次分明的碎卷弧度并别着一枚细铜夹，清爽好打理，深受城镇青年旅人喜爱。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.012,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'route_c_hair_clusters',
    acquisitionChannels: ['character_creation_barber', 'town_barber_stylist'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_hair_auburn_copper',
    defaultSecondaryDyeId: 'dye_band_emerald_silk',
    defaultPrimaryHex: 0x7d3b27,
    defaultSecondaryHex: 0x3b7a62,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'route_c', 'hair_cluster', 'wavy_short'],
    boundsHalfW: 0.20,
    boundsHalfD: 0.20,
    boundsHeight: 0.28,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 38,
    declaredVertices: 1850,
    sculptFn: sculptWavyShortHair,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'wavy_side_locks',
          anchorBoneId: 'head',
          swingWeightRange: [0.14, 0.54],
          stiffness: 0.48,
          damping: 0.26,
          windResponse: 0.58,
        },
      ],
      anchorSockets: ['head'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'natural_hair_keratin_sheen',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_hair_shoulder_long',
    name: '披肩长发',
    nameEn: 'Half-Pinned Flowing Shoulder-Length Hair',
    lore: '自然垂落肩背的柔顺分层长发，后脑用细银夹与丝带半拢起上层发绺，保留两鬓修颜长发丝，走动时发尾层次起伏自然。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.015,
    polityId: 'concord_emerald_bough',
    collectionId: 'route_c_hair_clusters',
    acquisitionChannels: ['character_creation_barber', 'town_barber_stylist'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_hair_moonlit_silver',
    defaultSecondaryDyeId: 'dye_tie_celadon_ribbon',
    defaultPrimaryHex: 0xcfd6de,
    defaultSecondaryHex: 0x588a78,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'route_c', 'hair_cluster', 'shoulder_long'],
    boundsHalfW: 0.22,
    boundsHalfD: 0.20,
    boundsHeight: 0.45,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 48,
    declaredVertices: 2300,
    sculptFn: sculptShoulderLongHair,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'back_shoulder_curtain',
          anchorBoneId: 'head',
          swingWeightRange: [0.22, 0.9],
          stiffness: 0.32,
          damping: 0.2,
          windResponse: 0.8,
        },
        {
          zoneId: 'front_cheek_strands',
          anchorBoneId: 'head',
          swingWeightRange: [0.18, 0.68],
          stiffness: 0.38,
          damping: 0.22,
          windResponse: 0.68,
        },
      ],
      anchorSockets: ['head'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'natural_hair_keratin_sheen',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_hair_wolftail_shag',
    name: '狼尾碎发',
    nameEn: 'Layered Shag Wolf-Tail Haircut',
    lore: '边塞佣兵与游侠常见的上短下长狼尾碎发，头顶打薄蓬松利落，后颈发尾用窄皮绳与铁扣低束成一簇劲挺碎尾。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.013,
    polityId: 'marches_ironthorn',
    collectionId: 'route_c_hair_clusters',
    acquisitionChannels: ['character_creation_barber', 'town_barber_stylist'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_hair_raven_charcoal',
    defaultSecondaryDyeId: 'dye_cord_rust_leather',
    defaultPrimaryHex: 0x262930,
    defaultSecondaryHex: 0x85442b,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'route_c', 'hair_cluster', 'wolftail'],
    boundsHalfW: 0.20,
    boundsHalfD: 0.22,
    boundsHeight: 0.38,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 42,
    declaredVertices: 2000,
    sculptFn: sculptWolftailShagHair,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'nape_wolftail_tuft',
          anchorBoneId: 'head',
          swingWeightRange: [0.22, 0.82],
          stiffness: 0.38,
          damping: 0.22,
          windResponse: 0.74,
        },
      ],
      anchorSockets: ['head'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'textured_matte_hair',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_hair_woodpin_updo',
    name: '木簪盘发',
    nameEn: 'Hardwood-Pinned Coiled Chignon Updo',
    lore: '将长发整齐挽向脑后盘成饱满发髻，缠一圈细织发带后横穿檀木嵌青晶长簪定型，炼金劳作或执剑格斗皆清爽利索。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.013,
    polityId: 'neutral_mistfen_apothecary_coven',
    collectionId: 'route_c_hair_clusters',
    acquisitionChannels: ['character_creation_barber', 'town_barber_stylist'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_hair_ink_ebony',
    defaultSecondaryDyeId: 'dye_wrap_plum_silk',
    defaultPrimaryHex: 0x222026,
    defaultSecondaryHex: 0x7d3b5e,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'route_c', 'hair_cluster', 'woodpin_updo'],
    boundsHalfW: 0.20,
    boundsHalfD: 0.20,
    boundsHeight: 0.32,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 38,
    declaredVertices: 1850,
    sculptFn: sculptWoodpinUpdoHair,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'hairpin_tassel_settle',
          anchorBoneId: 'head',
          swingWeightRange: [0.05, 0.22],
          stiffness: 0.82,
          damping: 0.45,
          windResponse: 0.2,
        },
      ],
      anchorSockets: ['head'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'combed_gloss_updo',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_hair_sidepart_fringe',
    name: '侧分刘海',
    nameEn: 'Asymmetric Side-Parted Fringe Cut',
    lore: '三七斜分的干练修剪短发，额前斜扫一缕立体碎刘海并在鬓边卡一枚小金夹，既能修饰脸型又不会遮挡眉眼表情。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.012,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_hair_clusters',
    acquisitionChannels: ['character_creation_barber', 'town_barber_stylist'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_hair_warm_espresso',
    defaultSecondaryDyeId: 'dye_clip_ivory_ribbon',
    defaultPrimaryHex: 0x3b2a22,
    defaultSecondaryHex: 0xd9c79e,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'route_c', 'hair_cluster', 'sidepart_fringe'],
    boundsHalfW: 0.20,
    boundsHalfD: 0.20,
    boundsHeight: 0.28,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 38,
    declaredVertices: 1850,
    sculptFn: sculptSidepartFringeHair,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'asymmetric_forehead_fringe',
          anchorBoneId: 'head',
          swingWeightRange: [0.16, 0.58],
          stiffness: 0.44,
          damping: 0.24,
          windResponse: 0.62,
        },
      ],
      anchorSockets: ['head'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'natural_hair_keratin_sheen',
      dualDyeMaskReady: true,
    },
  },
  {
    id: 'c6_rc_hair_fluffy_curled_bun',
    name: '蓬松卷髻',
    nameEn: 'Fluffy Twin Curled Side-Buns',
    lore: '两侧高挽成饱满蓬松圆卷髻的俏皮发式，发根扎有双色发圈与金铜小珠扣，跑动时蓬松发团微弹且丝毫不闷脖颈。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.014,
    polityId: 'neutral_clockwork_relic_expedition',
    collectionId: 'route_c_hair_clusters',
    acquisitionChannels: ['character_creation_barber', 'town_barber_stylist'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_hair_cinnamon_ginger',
    defaultSecondaryDyeId: 'dye_tie_amber_ribbon',
    defaultPrimaryHex: 0x9e5230,
    defaultSecondaryHex: 0xe3b354,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'route_c', 'hair_cluster', 'curled_bun'],
    boundsHalfW: 0.22,
    boundsHalfD: 0.20,
    boundsHeight: 0.33,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 40,
    declaredVertices: 1950,
    sculptFn: sculptFluffyCurledBunHair,
    hybridRenderHints: {
      routeVersion: 'route_c_v1',
      softClothZones: [
        {
          zoneId: 'twin_fluffy_buns_bounce',
          anchorBoneId: 'head',
          swingWeightRange: [0.12, 0.46],
          stiffness: 0.58,
          damping: 0.28,
          windResponse: 0.48,
        },
      ],
      anchorSockets: ['head'],
      expressionBlendTags: FULL_FACE_EXPRESSIONS,
      expressionSlotMask: FULL_FACE_SLOTS,
      materialFinish: 'fluffy_curled_keratin',
      dualDyeMaskReady: true,
    },
  },
];
