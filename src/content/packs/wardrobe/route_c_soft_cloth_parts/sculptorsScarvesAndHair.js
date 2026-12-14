/**
 * @file src/content/packs/wardrobe/route_c_soft_cloth_parts/sculptorsScarvesAndHair.js
 * Procedural 3D micro-voxel sculptors & Route C v2 soft-cloth specs for:
 *   - Group 3 (8 items): Scarves, Shawls & Waist Sashes (`scarf_sash`)
 *   - Group 4 (8 items): Long Hair, Ponytails & Twin Braids (`hair_cluster`)
 */

import {
  CH_EMPTY,
  CH_FIXED,
  CH_PRIMARY,
  CH_SECONDARY,
  HW_AGED_BRASS,
  HW_BONE_SLIDER,
  HW_BRONZE_CLASP,
  HW_CARVED_WOOD,
  HW_CYAN_CRYSTAL,
  HW_DARK_IRON,
  HW_STAR_GOLD,
  HW_VEINSILVER,
  SHADE_BASE,
  SHADE_DARK,
  SHADE_LIGHT,
  SoftClothVoxelGrid,
} from './softClothVoxelMesher.js';

// ============================================================================
// Group 3 Sculptors: 8 Scarves, Shawls & Waist Sashes
// ============================================================================

function sculptLongWoolScarf() {
  const g = new SoftClothVoxelGrid(20, 20, 18, 0.024);
  // Double-looped knit wool neck coil
  g.octagonalWrapBand(10, 9, 14, 18, 5, 5, 2, CH_PRIMARY, SHADE_LIGHT);
  g.pipingHemBand(10, 9, 16, 5, 5, CH_SECONDARY);
  // Front chest drape tail + rear back drape tail with tassel tips at vy = 0
  g.box(6, 2, 13, 9, 14, 14, CH_PRIMARY, SHADE_BASE);
  g.box(6, 0, 13, 9, 2, 14, CH_SECONDARY, SHADE_LIGHT);
  g.box(10, 3, 3, 13, 14, 4, CH_PRIMARY, SHADE_DARK);
  g.box(10, 1, 3, 13, 3, 4, CH_SECONDARY, SHADE_BASE);
  // Brass scarf pin on outer front collar
  g.box(10, 14, 14, 11, 16, 15, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptTwinWaistRibbons() {
  const g = new SoftClothVoxelGrid(20, 22, 16, 0.024);
  // Slim waist sash girdle + pair of long silk ribbons trailing from side-back hips
  g.octagonalWrapBand(10, 8, 18, 20, 6, 5, 2, CH_SECONDARY, SHADE_BASE);
  for (const sx of [3, 15]) {
    for (let vy = 2; vy <= 18; vy += 1) {
      const zShift = Math.floor((18 - vy) / 6);
      const sh = (vy & 1) === 0 ? SHADE_LIGHT : SHADE_BASE;
      g.box(sx, vy, 5 - zShift, sx + 2, vy, 6 - zShift, CH_PRIMARY, sh);
    }
    g.box(sx, 0, 2, sx + 2, 2, 3, CH_SECONDARY, SHADE_LIGHT);
  }
  // Carved brass hip suspension buckles
  g.box(4, 18, 2, 5, 20, 3, CH_FIXED, HW_AGED_BRASS);
  g.box(15, 18, 2, 16, 20, 3, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptHempSandwrapScarf() {
  const g = new SoftClothVoxelGrid(20, 18, 18, 0.025);
  // Wide breathable desert hemp cowl + draped rear shoulder shawl
  g.octagonalWrapBand(10, 9, 12, 17, 6, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.drapeCurtainPanel({
    cx: 10,
    y0: 0,
    y1: 12,
    topHalfW: 5,
    bottomHalfW: 7,
    topZ: 5,
    flareBackSteps: 2,
    thick: 2,
    pleatPeriod: 3,
    hemRows: 2,
    sideTrimCols: 1,
  });
  // Front-gathered folds held by a polished bone slider clasp
  g.box(8, 7, 13, 12, 12, 14, CH_SECONDARY, SHADE_LIGHT);
  g.box(9, 10, 15, 11, 12, 16, CH_FIXED, HW_BONE_SLIDER);
  return g;
}

function sculptKnightShoulderBaldric() {
  const g = new SoftClothVoxelGrid(20, 22, 16, 0.025);
  // Diagonal two-tone ceremonial sash from right shoulder to left hip
  for (let step = 0; step <= 10; step += 1) {
    const vx = 15 - step;
    const vy = 19 - step;
    g.box(vx - 1, vy - 1, 10, vx + 1, vy, 11, CH_PRIMARY, SHADE_LIGHT);
    g.box(vx - 1, vy - 1, 5, vx + 1, vy, 6, CH_PRIMARY, SHADE_DARK);
    g.setSecondary(vx, vy, 11, SHADE_BASE);
  }
  // Swallowtail streamer hanging from left hip down to vy = 0
  g.box(4, 2, 6, 6, 9, 10, CH_PRIMARY, SHADE_BASE);
  g.box(4, 0, 6, 6, 2, 7, CH_SECONDARY, SHADE_LIGHT);
  g.box(4, 0, 9, 6, 2, 10, CH_SECONDARY, SHADE_LIGHT);
  // Veinsilver star brooch pinned to right shoulder crest
  g.box(15, 18, 11, 17, 20, 12, CH_FIXED, HW_VEINSILVER);
  return g;
}

function sculptPlaidNeckwarmer() {
  const g = new SoftClothVoxelGrid(18, 14, 18, 0.022);
  // Folded flannel plaid collar wrap + triangular chest kerchief point
  g.octagonalWrapBand(9, 9, 8, 12, 5, 5, 2, CH_PRIMARY, SHADE_BASE);
  for (let vy = 0; vy <= 8; vy += 1) {
    const halfW = Math.min(4, Math.floor(vy / 2) + 1);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const isCheck = ((dx + vy) & 1) === 0;
      if (isCheck) g.box(9 + dx, vy, 13, 9 + dx, vy, 14, CH_PRIMARY, SHADE_LIGHT);
      else g.box(9 + dx, vy, 13, 9 + dx, vy, 14, CH_SECONDARY, SHADE_BASE);
    }
  }
  // Polished wooden button on outer left fold
  g.box(3, 9, 11, 4, 11, 13, CH_FIXED, HW_CARVED_WOOD);
  return g;
}

function sculptBeltedLongStreamers() {
  const g = new SoftClothVoxelGrid(20, 24, 16, 0.024);
  // Martial wide waist cummerbund + twin lightweight ramie rear streamers
  g.octagonalWrapBand(10, 9, 19, 22, 6, 5, 2, CH_SECONDARY, SHADE_DARK);
  g.pipingHemBand(10, 9, 22, 6, 5, CH_PRIMARY);
  for (const bx of [6, 12]) {
    for (let vy = 1; vy <= 19; vy += 1) {
      const vz = 4 - Math.floor((19 - vy) / 7);
      g.box(bx, vy, vz, bx + 2, vy, vz + 1, CH_PRIMARY, (vy & 1) === 0 ? SHADE_LIGHT : SHADE_BASE);
    }
    // Small bronze pendant weights stitched at streamer tips (vy = 0..1)
    g.box(bx, 0, 1, bx + 2, 1, 2, CH_FIXED, HW_BRONZE_CLASP);
  }
  return g;
}

function sculptApothecarySleeveTies() {
  const g = new SoftClothVoxelGrid(20, 20, 16, 0.024);
  // Crossed cotton-linen sleeve-binding harness across upper back + bow knot & twin tails
  for (let s = 0; s <= 7; s += 1) {
    g.box(4 + s, 12 + s, 5, 5 + s, 13 + s, 6, CH_PRIMARY, SHADE_BASE);
    g.box(15 - s, 12 + s, 5, 16 - s, 13 + s, 6, CH_PRIMARY, SHADE_BASE);
  }
  // Rear bow knot + brass cinch clasp + dyed trailing ribbon ends
  g.box(7, 11, 3, 13, 13, 5, CH_SECONDARY, SHADE_LIGHT);
  g.box(9, 11, 2, 11, 13, 3, CH_FIXED, HW_AGED_BRASS);
  g.box(7, 0, 3, 8, 11, 4, CH_SECONDARY, SHADE_BASE);
  g.box(12, 0, 3, 13, 11, 4, CH_PRIMARY, SHADE_LIGHT);
  return g;
}

function sculptDrapedBlessingStole() {
  const g = new SoftClothVoxelGrid(20, 20, 18, 0.025);
  // Embroidered festival waist stole hanging in twin front-side panels
  g.octagonalWrapBand(10, 9, 17, 19, 6, 5, 2, CH_SECONDARY, SHADE_BASE);
  for (const sx of [4, 13]) {
    for (let vy = 0; vy <= 17; vy += 1) {
      const useMotif = vy % 3 === 0;
      if (useMotif) {
        g.box(sx, vy, 13, sx + 3, vy, 14, CH_SECONDARY, SHADE_LIGHT);
      } else {
        g.box(sx, vy, 13, sx + 3, vy, 14, CH_PRIMARY, SHADE_LIGHT);
      }
    }
  }
  // Golden-bronze square clasps securing stole tops
  g.box(5, 16, 15, 7, 18, 16, CH_FIXED, HW_STAR_GOLD);
  g.box(13, 16, 15, 15, 18, 16, CH_FIXED, HW_STAR_GOLD);
  return g;
}

// ============================================================================
// Group 4 Sculptors: 8 Long Hair, Ponytails & Twin Braids
// ============================================================================

function sculptHighLongPonytail() {
  const g = new SoftClothVoxelGrid(18, 22, 20, 0.022);
  // Fitted crown hair cap with open face cavity
  g.octagonalWrapBand(9, 11, 12, 18, 5, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalWrapBand(9, 11, 18, 20, 4, 4, 4, CH_PRIMARY, SHADE_LIGHT);
  g.box(6, 12, 10, 12, 16, 17, CH_EMPTY);
  // High cloth wrap tie + brass hair cuff + cascading tapered ponytail down to vy = 0
  g.box(7, 16, 4, 11, 18, 6, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 17, 3, 10, 19, 4, CH_FIXED, HW_AGED_BRASS);
  for (let vy = 0; vy <= 16; vy += 1) {
    const zBase = 2 + Math.floor(vy / 7);
    const halfW = vy < 3 ? 1 : 2;
    const sh = (vy & 1) === 0 ? SHADE_LIGHT : SHADE_DARK;
    g.box(9 - halfW, vy, zBase, 9 + halfW, vy, zBase + 1, CH_PRIMARY, sh);
  }
  return g;
}

function sculptShoulderTwinBraids() {
  const g = new SoftClothVoxelGrid(20, 20, 18, 0.022);
  // Parted crown hair base
  g.octagonalWrapBand(10, 9, 11, 17, 5, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalWrapBand(10, 9, 17, 19, 4, 4, 4, CH_PRIMARY, SHADE_LIGHT);
  g.box(7, 11, 8, 13, 15, 15, CH_EMPTY);
  // Symmetric three-strand thick plaits hanging over left and right shoulders
  for (const bx of [2, 16]) {
    for (let vy = 2; vy <= 13; vy += 1) {
      const sh = (vy & 1) === 0 ? SHADE_LIGHT : SHADE_DARK;
      g.box(bx, vy, 7, bx + 2, vy, 9, CH_PRIMARY, sh);
    }
    g.box(bx, 1, 7, bx + 2, 2, 9, CH_SECONDARY, SHADE_LIGHT);
    g.box(bx, 0, 7, bx + 2, 0, 9, CH_PRIMARY, SHADE_BASE);
    const beadX = bx < 10 ? 1 : 19;
    g.box(beadX, 2, 7, beadX, 3, 9, CH_FIXED, HW_VEINSILVER);
  }
  return g;
}

function sculptStraightBackLongHair() {
  const g = new SoftClothVoxelGrid(20, 22, 18, 0.022);
  g.octagonalWrapBand(10, 10, 13, 19, 5, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalWrapBand(10, 10, 19, 21, 4, 4, 4, CH_PRIMARY, SHADE_LIGHT);
  g.box(7, 13, 9, 13, 17, 16, CH_EMPTY);
  // Sleek waist-length straight hair curtain + side-swept ear locks + wooden barrette
  for (let vy = 0; vy <= 15; vy += 1) {
    const sh = vy % 3 === 0 ? SHADE_LIGHT : SHADE_BASE;
    g.box(4, vy, 3, 16, vy, 4, CH_PRIMARY, sh);
  }
  g.box(5, 14, 2, 15, 15, 3, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 14, 1, 12, 15, 2, CH_FIXED, HW_CARVED_WOOD);
  return g;
}

function sculptWavyFlowingLocks() {
  const g = new SoftClothVoxelGrid(20, 22, 18, 0.022);
  g.octagonalWrapBand(10, 10, 13, 19, 5, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalWrapBand(10, 10, 19, 21, 4, 4, 4, CH_PRIMARY, SHADE_LIGHT);
  g.box(7, 13, 9, 13, 17, 16, CH_EMPTY);
  // Layered S-wave back & shoulder locks + ribbon headband & brass temple pin
  for (let vy = 0; vy <= 15; vy += 1) {
    const waveZ = (Math.floor(vy / 3) & 1) === 0 ? 3 : 2;
    const sh = (Math.floor(vy / 3) & 1) === 0 ? SHADE_LIGHT : SHADE_DARK;
    g.box(4, vy, waveZ, 16, vy, waveZ + 1, CH_PRIMARY, sh);
  }
  g.box(6, 18, 12, 14, 19, 14, CH_SECONDARY, SHADE_LIGHT);
  g.box(3, 16, 13, 4, 18, 15, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptBraidedSilkPlait() {
  const g = new SoftClothVoxelGrid(18, 20, 18, 0.022);
  g.octagonalWrapBand(9, 10, 12, 17, 5, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalWrapBand(9, 10, 17, 19, 4, 4, 4, CH_PRIMARY, SHADE_LIGHT);
  g.box(6, 12, 9, 12, 16, 16, CH_EMPTY);
  // Single occipital plait interwoven with colored silk cord + gold nape clasp
  g.box(8, 12, 1, 11, 13, 2, CH_FIXED, HW_STAR_GOLD);
  for (let vy = 2; vy <= 13; vy += 1) {
    if (vy % 3 === 0) {
      g.box(7, vy, 2, 11, vy, 4, CH_SECONDARY, SHADE_LIGHT);
    } else {
      g.box(7, vy, 2, 11, vy, 4, CH_PRIMARY, (vy & 1) === 0 ? SHADE_BASE : SHADE_DARK);
    }
  }
  // Trailing silk ribbon tails & hair tip at vy = 0..1
  g.box(6, 0, 2, 7, 2, 3, CH_SECONDARY, SHADE_LIGHT);
  g.box(11, 0, 2, 12, 2, 3, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 0, 2, 10, 2, 4, CH_PRIMARY, SHADE_BASE);
  return g;
}

function sculptHighSwordsmanTopknot() {
  const g = new SoftClothVoxelGrid(18, 24, 18, 0.022);
  g.octagonalWrapBand(9, 10, 11, 17, 5, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.box(6, 11, 9, 12, 15, 16, CH_EMPTY);
  // High swordsman chignon knot wrapped in cloth + ebony hairpin + brisk back tail
  g.box(7, 17, 7, 11, 22, 11, CH_PRIMARY, SHADE_DARK);
  g.box(7, 18, 7, 11, 19, 11, CH_SECONDARY, SHADE_LIGHT);
  g.box(3, 20, 8, 15, 21, 9, CH_FIXED, HW_CARVED_WOOD);
  for (let vy = 0; vy <= 17; vy += 1) {
    const vz = 3 + Math.floor(vy / 8);
    g.box(7, vy, vz, 11, vy, vz + 1, CH_PRIMARY, (vy & 1) === 0 ? SHADE_LIGHT : SHADE_BASE);
  }
  g.box(6, 3, 2, 7, 17, 3, CH_SECONDARY, SHADE_BASE);
  return g;
}

function sculptTwinLoopEarPlaits() {
  const g = new SoftClothVoxelGrid(20, 20, 18, 0.022);
  g.octagonalWrapBand(10, 9, 12, 17, 5, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalWrapBand(10, 9, 17, 19, 4, 4, 4, CH_PRIMARY, SHADE_LIGHT);
  g.box(7, 12, 8, 13, 15, 15, CH_EMPTY);
  // Coiled side-temple hair loops locked by cyan-crystal clasps + chest-length thin plaits
  for (const lx of [2, 16]) {
    g.box(lx, 10, 9, lx + 2, 14, 13, CH_PRIMARY, SHADE_LIGHT);
    g.box(lx, 9, 10, lx + 2, 10, 12, CH_SECONDARY, SHADE_LIGHT);
    const pinX = lx < 10 ? 1 : 19;
    g.box(pinX, 11, 10, pinX, 13, 12, CH_FIXED, HW_CYAN_CRYSTAL);
    g.box(lx + 1, 0, 11, lx + 2, 9, 12, CH_PRIMARY, SHADE_DARK);
  }
  return g;
}

function sculptChoppyBangsLongHair() {
  const g = new SoftClothVoxelGrid(20, 22, 18, 0.022);
  g.octagonalWrapBand(10, 9, 12, 18, 5, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalWrapBand(10, 9, 18, 20, 4, 4, 4, CH_PRIMARY, SHADE_LIGHT);
  g.box(7, 12, 8, 13, 16, 14, CH_EMPTY);
  // Airy choppy forehead bangs across z = 14..15
  for (const fx of [6, 8, 10, 12, 14]) {
    g.box(fx, 13, 14, fx, 17, 15, CH_PRIMARY, SHADE_LIGHT);
  }
  // Layered long back hair loosely bound mid-way with leather cord & dark-iron clasp
  g.box(5, 8, 2, 15, 14, 4, CH_PRIMARY, SHADE_BASE);
  g.box(7, 8, 2, 13, 9, 4, CH_SECONDARY, SHADE_DARK);
  g.box(9, 8, 1, 11, 9, 2, CH_FIXED, HW_DARK_IRON);
  g.box(5, 0, 2, 9, 8, 3, CH_PRIMARY, SHADE_DARK);
  g.box(11, 0, 2, 15, 8, 3, CH_PRIMARY, SHADE_DARK);
  return g;
}

// ============================================================================
// Exported 16 Specs (Groups 3 & 4)
// ============================================================================

export const SCARVES_AND_HAIR_SPECS = [
  // Group 3: 8 Scarves, Shawls & Waist Sashes
  {
    id: 'c7_cloth_scarf_long_wool',
    name: '羊毛长围巾',
    nameEn: 'Highland Combed-Wool Long Scarf',
    lore: '精梳高山细羊毛平针织就的加长围巾，绕颈两圈后前胸与后背各垂一段流苏尾端，质地蓬松柔软，迎风轻摆保暖贴颈。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.038,
    polityId: 'marches_ironthorn',
    collectionId: 'route_c_v2_detachable_sashes',
    acquisitionChannels: ['ironthorn_winter_market', 'town_tailor_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_hearth_berry_wool',
    defaultSecondaryDyeId: 'dye_cream_fleece_tip',
    defaultPrimaryHex: 0x9e363a,
    defaultSecondaryHex: 0xe6dec8,
    bodyMask: ['NECK', 'CHEST', 'BACK'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['neck', 'chest', 'spine'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'scarf_sash', 'winter'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.24,
    boundsHalfD: 0.22,
    boundsHeight: 0.48,
    declaredPrimitives: 36,
    declaredVertices: 1320,
    sculptFn: sculptLongWoolScarf,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'scarf_sash',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'neck_base',
      stiffness: 0.30,
      damping: 0.28,
      windScale: 0.96,
      collisionRadius: 0.11,
      maxSwingDeg: 46,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '羊毛织身',
        secondaryZoneLabel: '流苏尾端',
      },
      softClothZones: [
        {
          zoneId: 'wool_scarf_front_tail',
          anchorBoneId: 'neck_base',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.22, 0.94],
          stiffness: 0.30,
          damping: 0.28,
          windResponse: 0.92,
          collisionRadiusM: 0.11,
        },
        {
          zoneId: 'wool_scarf_back_tail',
          anchorBoneId: 'neck_base',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.22, 0.96],
          stiffness: 0.28,
          damping: 0.26,
          windResponse: 0.98,
          collisionRadiusM: 0.11,
        },
      ],
      expressionBlendTags: ['cozy_smile', 'cold_breath_calm', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_sash_twin_waist_ribbons',
    name: '双垂腰绶带',
    nameEn: 'Twin Trailing Silk Waist Ribbons',
    lore: '双层斜纹丝绸锁边裁成的成对长腰绶，借由雕花黄铜腰扣悬挂于侧后胯旁，面料克重极轻，拔剑疾行时双带随风灵动飞扬。',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_v2_detachable_sashes',
    acquisitionChannels: ['morningstar_court_tailor', 'duelist_guild_vendor'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_sky_azure_silk',
    defaultSecondaryDyeId: 'dye_gilded_ivory_edge',
    defaultPrimaryHex: 0x386fa4,
    defaultSecondaryHex: 0xe8dcb8,
    bodyMask: ['PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R', 'FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'spine'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'scarf_sash', 'duelist'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.24,
    boundsHalfD: 0.20,
    boundsHeight: 0.52,
    declaredPrimitives: 38,
    declaredVertices: 1280,
    sculptFn: sculptTwinWaistRibbons,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'scarf_sash',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'pelvis_back',
      stiffness: 0.22,
      damping: 0.16,
      windScale: 1.18,
      collisionRadius: 0.10,
      maxSwingDeg: 58,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '丝绸长绶',
        secondaryZoneLabel: '腰封垂尖',
      },
      softClothZones: [
        {
          zoneId: 'waist_ribbon_left',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.20, 0.98],
          stiffness: 0.22,
          damping: 0.16,
          windResponse: 1.18,
          collisionRadiusM: 0.10,
        },
        {
          zoneId: 'waist_ribbon_right',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.20, 0.98],
          stiffness: 0.22,
          damping: 0.16,
          windResponse: 1.18,
          collisionRadiusM: 0.10,
        },
      ],
      expressionBlendTags: ['duelist_smirk', 'wind_squint', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_scarf_hemp_sandwrap',
    name: '麻布防沙巾',
    nameEn: 'Steppe Hemp Sand-Guard Shawl',
    lore: '荒原商队常用的宽幅细密麻纱披巾，以骨制滑扣收束于领前，余布自然披覆肩背，透气吸汗且能在狂风起沙时迅速掩面。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'neutral_steppe_nomad_khanate',
    collectionId: 'route_c_v2_detachable_sashes',
    acquisitionChannels: ['steppe_caravan_bazaar', 'roadside_caravan_outfitter'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_dune_ochre_hemp',
    defaultSecondaryDyeId: 'dye_terracotta_weave',
    defaultPrimaryHex: 0xc2a878,
    defaultSecondaryHex: 0x8f4933,
    bodyMask: ['NECK', 'BACK', 'CHEST'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['neck', 'chest', 'spine'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'scarf_sash', 'desert'],
    voxelSizeMeters: 0.025,
    boundsHalfW: 0.25,
    boundsHalfD: 0.22,
    boundsHeight: 0.45,
    declaredPrimitives: 38,
    declaredVertices: 1360,
    sculptFn: sculptHempSandwrapScarf,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'scarf_sash',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'neck_base',
      stiffness: 0.34,
      damping: 0.25,
      windScale: 1.02,
      collisionRadius: 0.13,
      maxSwingDeg: 48,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '细麻披幅',
        secondaryZoneLabel: '领前束折',
      },
      softClothZones: [
        {
          zoneId: 'sandwrap_rear_drape',
          anchorBoneId: 'neck_base',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.18, 0.92],
          stiffness: 0.34,
          damping: 0.25,
          windResponse: 1.02,
          collisionRadiusM: 0.13,
        },
      ],
      expressionBlendTags: ['wind_squint', 'travel_focus', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_sash_knight_shoulder_baldric',
    name: '骑士肩绶带',
    nameEn: 'Knightly Cross-Shoulder Honor Sash',
    lore: '斜跨右肩至左肋的礼仪双色缎带，肩头以脉银星纹徽章别固，下端垂落分叉燕尾穗头，行军列队时随步伐节律整齐摆动。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.040,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_v2_detachable_sashes',
    acquisitionChannels: ['morningstar_heraldic_atelier', 'knight_order_quartermaster'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_heraldic_cobalt_satin',
    defaultSecondaryDyeId: 'dye_morningstar_gold_edge',
    defaultPrimaryHex: 0x264b7d,
    defaultSecondaryHex: 0xd9ad4a,
    bodyMask: ['CHEST', 'BACK'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'scarf_sash', 'chivalry'],
    voxelSizeMeters: 0.025,
    boundsHalfW: 0.25,
    boundsHalfD: 0.20,
    boundsHeight: 0.54,
    declaredPrimitives: 40,
    declaredVertices: 1240,
    sculptFn: sculptKnightShoulderBaldric,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'scarf_sash',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'clavicle_bridge',
      stiffness: 0.36,
      damping: 0.28,
      windScale: 0.88,
      collisionRadius: 0.12,
      maxSwingDeg: 42,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '斜跨缎身',
        secondaryZoneLabel: '燕尾穗头',
      },
      softClothZones: [
        {
          zoneId: 'baldric_hip_swallowtail',
          anchorBoneId: 'clavicle_bridge',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.28, 0.94],
          stiffness: 0.36,
          damping: 0.28,
          windResponse: 0.88,
          collisionRadiusM: 0.12,
        },
      ],
      expressionBlendTags: ['noble_poise', 'steadfast_guard', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_scarf_plaid_neckwarmer',
    name: '格纹暖颈巾',
    nameEn: 'Folded Flannel Plaid Neck-Kerchief',
    lore: '双色交织法兰绒方巾对折斜围于领口，侧边扣有一枚打磨木扣固定折角，下垂三角巾尖厚实贴胸，小跑时仅微幅轻颤。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'concord_emerald_bough',
    collectionId: 'route_c_v2_detachable_sashes',
    acquisitionChannels: ['village_weaver_stall', 'town_tailor_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_pine_green_flannel',
    defaultSecondaryDyeId: 'dye_autumn_amber_check',
    defaultPrimaryHex: 0x335c47,
    defaultSecondaryHex: 0xc88a3e,
    bodyMask: ['NECK', 'CHEST'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['neck', 'chest'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'scarf_sash', 'plaid'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.20,
    boundsHalfD: 0.20,
    boundsHeight: 0.32,
    declaredPrimitives: 34,
    declaredVertices: 1180,
    sculptFn: sculptPlaidNeckwarmer,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'scarf_sash',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'neck_base',
      stiffness: 0.52,
      damping: 0.40,
      windScale: 0.54,
      collisionRadius: 0.10,
      maxSwingDeg: 24,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '主色绒格',
        secondaryZoneLabel: '撞色交格',
      },
      softClothZones: [
        {
          zoneId: 'plaid_triangle_point',
          anchorBoneId: 'neck_base',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.15, 0.76],
          stiffness: 0.52,
          damping: 0.40,
          windResponse: 0.54,
          collisionRadiusM: 0.10,
        },
      ],
      expressionBlendTags: ['cozy_smile', 'cheerful_stride', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_sash_belted_long_streamers',
    name: '束腰长飘带',
    nameEn: 'Martial Girdle Long Ramie Streamers',
    lore: '武者束腹宽腰封后方垂挂的两条轻薄苎麻长飘带，尾端压缝小枚青铜坠片稳住垂线，腾跃落地时飘带划出清晰弧线。',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.035,
    polityId: 'neutral_astral_monastic_order',
    collectionId: 'route_c_v2_detachable_sashes',
    acquisitionChannels: ['astral_monastery_armory', 'martial_hall_outfitter'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_cloud_white_ramie',
    defaultSecondaryDyeId: 'dye_monastic_ink_obi',
    defaultPrimaryHex: 0xdedbd2,
    defaultSecondaryHex: 0x2d3540,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R', 'FOOT_L', 'FOOT_R'],
    requiredBones: ['spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'scarf_sash', 'monastic'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.24,
    boundsHalfD: 0.20,
    boundsHeight: 0.58,
    declaredPrimitives: 38,
    declaredVertices: 1300,
    sculptFn: sculptBeltedLongStreamers,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'scarf_sash',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'pelvis_back',
      stiffness: 0.24,
      damping: 0.18,
      windScale: 1.14,
      collisionRadius: 0.11,
      maxSwingDeg: 56,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '苎麻飘带',
        secondaryZoneLabel: '束腹宽封',
      },
      softClothZones: [
        {
          zoneId: 'ramie_streamer_left',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.18, 0.98],
          stiffness: 0.24,
          damping: 0.18,
          windResponse: 1.14,
          collisionRadiusM: 0.11,
        },
        {
          zoneId: 'ramie_streamer_right',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.18, 0.98],
          stiffness: 0.24,
          damping: 0.18,
          windResponse: 1.14,
          collisionRadiusM: 0.11,
        },
      ],
      expressionBlendTags: ['combat_grit', 'wind_squint', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_sash_apothecary_sleeve_ties',
    name: '药师绑袖带',
    nameEn: 'Apothecary Cross-Back Tasuki Ties',
    lore: '采药与熬剂时交叉束紧宽袖口的棉麻长绑带，在背后打成活结并垂下两截染色带尾，俯身劳作时带尾轻摆而不滑脱。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'neutral_mistfen_apothecary_coven',
    collectionId: 'route_c_v2_detachable_sashes',
    acquisitionChannels: ['mistfen_herbalist_guild', 'village_weaver_stall'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_herbal_mint_cord',
    defaultSecondaryDyeId: 'dye_madder_root_knot',
    defaultPrimaryHex: 0x56826b,
    defaultSecondaryHex: 0xa64b3c,
    bodyMask: ['BACK'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'scarf_sash', 'apothecary'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.24,
    boundsHalfD: 0.19,
    boundsHeight: 0.48,
    declaredPrimitives: 36,
    declaredVertices: 1120,
    sculptFn: sculptApothecarySleeveTies,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'scarf_sash',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'spine_upper',
      stiffness: 0.28,
      damping: 0.24,
      windScale: 0.95,
      collisionRadius: 0.09,
      maxSwingDeg: 46,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '交叉绑绳',
        secondaryZoneLabel: '背结带尾',
      },
      softClothZones: [
        {
          zoneId: 'tasuki_knot_tails',
          anchorBoneId: 'spine_upper',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.24, 0.94],
          stiffness: 0.28,
          damping: 0.24,
          windResponse: 0.95,
          collisionRadiusM: 0.09,
        },
      ],
      expressionBlendTags: ['craft_concentration', 'cheerful_stride', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_sash_draped_blessing_stole',
    name: '披挂祈福带',
    nameEn: 'Harvest-Embroidered Waist Stole',
    lore: '节庆巡游时系于腰际的双幅刺绣绸带，表层织有细密麦穗暗纹并以金铜方环收口，垂坠顺滑，微风拂过便泛起柔和波折。',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_v2_detachable_sashes',
    acquisitionChannels: ['harvest_festival_stall', 'morningstar_court_tailor'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_harvest_wheat_gold',
    defaultSecondaryDyeId: 'dye_vermilion_embroidery',
    defaultPrimaryHex: 0xd9a74a,
    defaultSecondaryHex: 0xa8342b,
    bodyMask: ['PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R', 'FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'scarf_sash', 'festival'],
    voxelSizeMeters: 0.025,
    boundsHalfW: 0.25,
    boundsHalfD: 0.22,
    boundsHeight: 0.50,
    declaredPrimitives: 38,
    declaredVertices: 1260,
    sculptFn: sculptDrapedBlessingStole,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'scarf_sash',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'pelvis_back',
      stiffness: 0.26,
      damping: 0.20,
      windScale: 1.06,
      collisionRadius: 0.11,
      maxSwingDeg: 52,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '绸带底幅',
        secondaryZoneLabel: '麦穗绣纹',
      },
      softClothZones: [
        {
          zoneId: 'blessing_stole_panels',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.18, 0.96],
          stiffness: 0.26,
          damping: 0.20,
          windResponse: 1.06,
          collisionRadiusM: 0.11,
        },
      ],
      expressionBlendTags: ['ceremonial_smile', 'breeze_relax', 'neutral_ready'],
    },
  },

  // Group 4: 8 Long Hair, Ponytails & Twin Braids
  {
    id: 'c7_cloth_hair_high_long_ponytail',
    name: '高束长马尾',
    nameEn: 'High-Cuffed Long Cascading Ponytail',
    lore: '在头顶后方以双股染布发绳与铜箍高高束起的长马尾，发束自发根向发梢逐层打薄，奔跑急停时整束长发弹跃有力。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.016,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_v2_detachable_hair',
    acquisitionChannels: ['character_creation_barber', 'town_stylist_mirror'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_chestnut_auburn_hair',
    defaultSecondaryDyeId: 'dye_crimson_hair_ribbon',
    defaultPrimaryHex: 0x4f3224,
    defaultSecondaryHex: 0xa83232,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'hair_cluster', 'ponytail'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.20,
    boundsHalfD: 0.22,
    boundsHeight: 0.48,
    declaredPrimitives: 38,
    declaredVertices: 1180,
    sculptFn: sculptHighLongPonytail,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'hair_cluster',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'head_crown',
      stiffness: 0.28,
      damping: 0.20,
      windScale: 1.12,
      collisionRadius: 0.09,
      maxSwingDeg: 56,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '马尾发丝',
        secondaryZoneLabel: '束发布绳',
      },
      softClothZones: [
        {
          zoneId: 'ponytail_upper_arc',
          anchorBoneId: 'head_crown',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.16, 0.56],
          stiffness: 0.34,
          damping: 0.24,
          windResponse: 0.96,
          collisionRadiusM: 0.08,
        },
        {
          zoneId: 'ponytail_whip_tip',
          anchorBoneId: 'head_crown',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.56, 0.98],
          stiffness: 0.24,
          damping: 0.18,
          windResponse: 1.18,
          collisionRadiusM: 0.09,
        },
      ],
      expressionBlendTags: ['full_face_open', 'combat_grit', 'cheerful_stride'],
    },
  },
  {
    id: 'c7_cloth_hair_shoulder_twin_braids',
    name: '垂肩双麻花',
    nameEn: 'Shoulder-Draped Twin Plait Braids',
    lore: '沿耳后分左右对称编紧的三股粗麻花长辫，临近发梢处缠绕细彩绳并夹有银质小珠，低头或侧身时双辫贴肩柔和摆动。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.016,
    polityId: 'concord_emerald_bough',
    collectionId: 'route_c_v2_detachable_hair',
    acquisitionChannels: ['character_creation_barber', 'town_stylist_mirror'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_honey_wheat_hair',
    defaultSecondaryDyeId: 'dye_forest_ribbon_cord',
    defaultPrimaryHex: 0x9c7844,
    defaultSecondaryHex: 0x3b6e52,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'hair_cluster', 'twin_braids'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.22,
    boundsHalfD: 0.20,
    boundsHeight: 0.44,
    declaredPrimitives: 40,
    declaredVertices: 1240,
    sculptFn: sculptShoulderTwinBraids,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'hair_cluster',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'head_occipital',
      stiffness: 0.34,
      damping: 0.26,
      windScale: 0.90,
      collisionRadius: 0.08,
      maxSwingDeg: 44,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '双辫发股',
        secondaryZoneLabel: '梢部彩绳',
      },
      softClothZones: [
        {
          zoneId: 'left_shoulder_plait',
          anchorBoneId: 'head_occipital',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.18, 0.92],
          stiffness: 0.34,
          damping: 0.26,
          windResponse: 0.90,
          collisionRadiusM: 0.08,
        },
        {
          zoneId: 'right_shoulder_plait',
          anchorBoneId: 'head_occipital',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.18, 0.92],
          stiffness: 0.34,
          damping: 0.26,
          windResponse: 0.90,
          collisionRadiusM: 0.08,
        },
      ],
      expressionBlendTags: ['full_face_open', 'cozy_smile', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_hair_straight_back_long',
    name: '披背直长发',
    nameEn: 'Waist-Length Sleek Straight Back Hair',
    lore: '修剪齐整的及腰顺直披背长发，耳侧两缕碎发以细木夹向后半拢，发丝垂重感明显，迎风行走时整片发帘平稳后扬。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.016,
    polityId: 'neutral_astral_monastic_order',
    collectionId: 'route_c_v2_detachable_hair',
    acquisitionChannels: ['character_creation_barber', 'town_stylist_mirror'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_raven_obsidian_hair',
    defaultSecondaryDyeId: 'dye_pale_lavender_tie',
    defaultPrimaryHex: 0x22252e,
    defaultSecondaryHex: 0x9c8ec4,
    bodyMask: ['NECK', 'BACK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck', 'chest'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'hair_cluster', 'long_straight'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.22,
    boundsHalfD: 0.20,
    boundsHeight: 0.48,
    declaredPrimitives: 38,
    declaredVertices: 1220,
    sculptFn: sculptStraightBackLongHair,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'hair_cluster',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'head_occipital',
      stiffness: 0.26,
      damping: 0.22,
      windScale: 1.04,
      collisionRadius: 0.11,
      maxSwingDeg: 50,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '顺直发帘',
        secondaryZoneLabel: '半拢发带',
      },
      softClothZones: [
        {
          zoneId: 'straight_hair_upper_sheet',
          anchorBoneId: 'head_occipital',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.14, 0.55],
          stiffness: 0.30,
          damping: 0.24,
          windResponse: 0.92,
          collisionRadiusM: 0.10,
        },
        {
          zoneId: 'straight_hair_lower_curtain',
          anchorBoneId: 'head_occipital',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.55, 0.96],
          stiffness: 0.24,
          damping: 0.20,
          windResponse: 1.08,
          collisionRadiusM: 0.11,
        },
      ],
      expressionBlendTags: ['full_face_open', 'spell_chant_calm', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_hair_wavy_flowing_locks',
    name: '微卷长披发',
    nameEn: 'Layered Soft-Wave Flowing Long Hair',
    lore: '发中至发尾带有自然大波浪弧度的蓬松披发，顶冠斜插一枚黄铜细发卡，分段发簇空气感充足，微风吹动时层次分明。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.017,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'route_c_v2_detachable_hair',
    acquisitionChannels: ['character_creation_barber', 'town_stylist_mirror'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_copper_sunset_hair',
    defaultSecondaryDyeId: 'dye_pearl_cream_band',
    defaultPrimaryHex: 0x8f472b,
    defaultSecondaryHex: 0xe6dfd0,
    bodyMask: ['NECK', 'BACK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck', 'chest'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'hair_cluster', 'wavy_long'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.22,
    boundsHalfD: 0.20,
    boundsHeight: 0.48,
    declaredPrimitives: 40,
    declaredVertices: 1300,
    sculptFn: sculptWavyFlowingLocks,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'hair_cluster',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'head_occipital',
      stiffness: 0.24,
      damping: 0.19,
      windScale: 1.10,
      collisionRadius: 0.11,
      maxSwingDeg: 52,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '微卷发簇',
        secondaryZoneLabel: '冠顶细带',
      },
      softClothZones: [
        {
          zoneId: 'wavy_locks_cascade',
          anchorBoneId: 'head_occipital',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.16, 0.96],
          stiffness: 0.24,
          damping: 0.19,
          windResponse: 1.10,
          collisionRadiusM: 0.11,
        },
      ],
      expressionBlendTags: ['full_face_open', 'breeze_relax', 'cheerful_stride'],
    },
  },
  {
    id: 'c7_cloth_hair_braided_silk_plait',
    name: '编发垂丝辫',
    nameEn: 'Silk-Interwoven Traveler Long Plait',
    lore: '将彩色丝绦直接编入后脑单股长辫之中的旅人发式，末端留出丝带与发尾共同垂落，转头时辫身沉稳而丝绦尾梢轻盈。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.016,
    polityId: 'neutral_steppe_nomad_khanate',
    collectionId: 'route_c_v2_detachable_hair',
    acquisitionChannels: ['character_creation_barber', 'steppe_caravan_bazaar'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_sable_brown_hair',
    defaultSecondaryDyeId: 'dye_turquoise_silk_cord',
    defaultPrimaryHex: 0x3b2c24,
    defaultSecondaryHex: 0x358f8b,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'hair_cluster', 'silk_plait'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.20,
    boundsHalfD: 0.20,
    boundsHeight: 0.44,
    declaredPrimitives: 38,
    declaredVertices: 1160,
    sculptFn: sculptBraidedSilkPlait,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'hair_cluster',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'head_occipital',
      stiffness: 0.32,
      damping: 0.24,
      windScale: 0.98,
      collisionRadius: 0.09,
      maxSwingDeg: 48,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '单股长辫',
        secondaryZoneLabel: '交编丝绦',
      },
      softClothZones: [
        {
          zoneId: 'interwoven_plait_core',
          anchorBoneId: 'head_occipital',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.16, 0.72],
          stiffness: 0.36,
          damping: 0.26,
          windResponse: 0.86,
          collisionRadiusM: 0.09,
        },
        {
          zoneId: 'silk_tassel_tail_ends',
          anchorBoneId: 'head_occipital',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.72, 1.0],
          stiffness: 0.20,
          damping: 0.15,
          windResponse: 1.20,
          collisionRadiusM: 0.08,
        },
      ],
      expressionBlendTags: ['full_face_open', 'travel_focus', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_hair_high_swordsman_topknot',
    name: '高挽剑客髻',
    nameEn: 'Ebony-Pinned Swordsman Topknot & Tail',
    lore: '前半部发丝紧束挽成乌木簪固定的利落高髻，髻后刻意留出一束过肩长发尾与窄布带，挥剑闪避时发尾随身法脆亮甩动。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.016,
    polityId: 'marches_ironthorn',
    collectionId: 'route_c_v2_detachable_hair',
    acquisitionChannels: ['character_creation_barber', 'duelist_guild_vendor'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_charcoal_black_hair',
    defaultSecondaryDyeId: 'dye_slate_blue_headtie',
    defaultPrimaryHex: 0x262930,
    defaultSecondaryHex: 0x456990,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'hair_cluster', 'swordsman_topknot'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.20,
    boundsHalfD: 0.20,
    boundsHeight: 0.52,
    declaredPrimitives: 40,
    declaredVertices: 1200,
    sculptFn: sculptHighSwordsmanTopknot,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'hair_cluster',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'head_crown',
      stiffness: 0.30,
      damping: 0.22,
      windScale: 1.08,
      collisionRadius: 0.09,
      maxSwingDeg: 54,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '高髻长尾',
        secondaryZoneLabel: '束髻窄带',
      },
      softClothZones: [
        {
          zoneId: 'swordsman_trailing_plume',
          anchorBoneId: 'head_crown',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.20, 0.96],
          stiffness: 0.30,
          damping: 0.22,
          windResponse: 1.08,
          collisionRadiusM: 0.09,
        },
      ],
      expressionBlendTags: ['full_face_open', 'duelist_smirk', 'combat_grit'],
    },
  },
  {
    id: 'c7_cloth_hair_twin_loop_ear_plaits',
    name: '双环垂耳辫',
    nameEn: 'Crystal-Clasped Temple-Loop Twin Plaits',
    lore: '两侧鬓发先盘成小巧折环并以青晶扁扣锁住，再向下延伸出两条细长编辫垂至胸前，兼顾视野清爽与跑动时的灵巧摆幅。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.016,
    polityId: 'neutral_clockwork_relic_expedition',
    collectionId: 'route_c_v2_detachable_hair',
    acquisitionChannels: ['character_creation_barber', 'town_stylist_mirror'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_silver_ash_blonde',
    defaultSecondaryDyeId: 'dye_amber_cord_wrap',
    defaultPrimaryHex: 0xc8c2b4,
    defaultSecondaryHex: 0xc47e35,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'hair_cluster', 'ear_plaits'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.22,
    boundsHalfD: 0.20,
    boundsHeight: 0.44,
    declaredPrimitives: 40,
    declaredVertices: 1220,
    sculptFn: sculptTwinLoopEarPlaits,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'hair_cluster',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'head_occipital',
      stiffness: 0.27,
      damping: 0.21,
      windScale: 1.02,
      collisionRadius: 0.08,
      maxSwingDeg: 48,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '盘鬓垂辫',
        secondaryZoneLabel: '锁环细绳',
      },
      softClothZones: [
        {
          zoneId: 'temple_plait_left',
          anchorBoneId: 'head_occipital',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.22, 0.94],
          stiffness: 0.27,
          damping: 0.21,
          windResponse: 1.02,
          collisionRadiusM: 0.08,
        },
        {
          zoneId: 'temple_plait_right',
          anchorBoneId: 'head_occipital',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.22, 0.94],
          stiffness: 0.27,
          damping: 0.21,
          windResponse: 1.02,
          collisionRadiusM: 0.08,
        },
      ],
      expressionBlendTags: ['full_face_open', 'craft_concentration', 'cheerful_stride'],
    },
  },
  {
    id: 'c7_cloth_hair_choppy_bangs_long',
    name: '碎刘海长发',
    nameEn: 'Airy Choppy-Bangs Split Long Hair',
    lore: '额前修出轻薄透气碎刘海的层次感长发，脑后下半段以窄皮绳松束分流，既保留刘海随风微颤的细节又防止长发遮眼。',
    slot: 'headwear_hat',
    shellLayer: 1,
    shellOffsetMeters: 0.016,
    polityId: 'neutral_mistfen_apothecary_coven',
    collectionId: 'route_c_v2_detachable_hair',
    acquisitionChannels: ['character_creation_barber', 'town_stylist_mirror'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_walnut_tea_hair',
    defaultSecondaryDyeId: 'dye_bark_leather_cord',
    defaultPrimaryHex: 0x594433,
    defaultSecondaryHex: 0x8c583a,
    bodyMask: ['NECK', 'BACK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'hair_cluster', 'choppy_bangs'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.22,
    boundsHalfD: 0.20,
    boundsHeight: 0.48,
    declaredPrimitives: 42,
    declaredVertices: 1280,
    sculptFn: sculptChoppyBangsLongHair,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'hair_cluster',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'head_crown',
      stiffness: 0.25,
      damping: 0.20,
      windScale: 1.05,
      collisionRadius: 0.10,
      maxSwingDeg: 50,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '碎发长束',
        secondaryZoneLabel: '松束皮绳',
      },
      softClothZones: [
        {
          zoneId: 'forehead_choppy_bangs',
          anchorBoneId: 'head_crown',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.10, 0.42],
          stiffness: 0.34,
          damping: 0.26,
          windResponse: 0.78,
          collisionRadiusM: 0.07,
        },
        {
          zoneId: 'split_nape_hair_tails',
          anchorBoneId: 'head_occipital',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.42, 0.96],
          stiffness: 0.24,
          damping: 0.19,
          windResponse: 1.08,
          collisionRadiusM: 0.10,
        },
      ],
      expressionBlendTags: ['brows_soft_peek', 'breeze_relax', 'neutral_ready'],
    },
  },
];
