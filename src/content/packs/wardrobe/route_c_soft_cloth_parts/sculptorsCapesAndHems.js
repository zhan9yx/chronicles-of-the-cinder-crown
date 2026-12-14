/**
 * @file src/content/packs/wardrobe/route_c_soft_cloth_parts/sculptorsCapesAndHems.js
 * Procedural 3D micro-voxel sculptors & Route C v2 soft-cloth specs for:
 *   - Group 1 (8 items): Long Capes & Traveler Cloaks (`long_cape` / `traveler_cloak`)
 *   - Group 2 (8 items): Pleated & Split Skirt Hems / Robe Tails (`pleated_skirt_hem` / `split_robe_tail`)
 */

import {
  CH_EMPTY,
  CH_FIXED,
  CH_PRIMARY,
  CH_SECONDARY,
  HW_AGED_BRASS,
  HW_BRONZE_CLASP,
  HW_CARVED_WOOD,
  HW_DARK_IRON,
  HW_STAR_GOLD,
  HW_VEINSILVER,
  SHADE_BASE,
  SHADE_DARK,
  SHADE_LIGHT,
  SoftClothVoxelGrid,
} from './softClothVoxelMesher.js';

// ============================================================================
// Group 1 Sculptors: 8 Long Capes & Traveler Cloaks
// ============================================================================

function sculptCrimsonVelvetCape() {
  const g = new SoftClothVoxelGrid(22, 30, 14, 0.032);
  g.drapeCurtainPanel({
    cx: 11,
    y0: 0,
    y1: 26,
    topHalfW: 6,
    bottomHalfW: 9,
    topZ: 7,
    flareBackSteps: 4,
    thick: 2,
    pleatPeriod: 3,
    hemRows: 2,
    sideTrimCols: 1,
  });
  // Structured velvet shoulder yoke + twin square brass clasps & weighted hem studs
  g.box(4, 25, 6, 18, 28, 10, CH_PRIMARY, SHADE_LIGHT);
  g.box(6, 28, 7, 16, 29, 9, CH_SECONDARY, SHADE_LIGHT);
  g.box(5, 26, 10, 7, 28, 11, CH_FIXED, HW_AGED_BRASS);
  g.box(15, 26, 10, 17, 28, 11, CH_FIXED, HW_AGED_BRASS);
  g.setFixed(4, 0, 2, HW_AGED_BRASS);
  g.setFixed(18, 0, 2, HW_AGED_BRASS);
  return g;
}

function sculptAshLinenCloak() {
  const g = new SoftClothVoxelGrid(22, 28, 14, 0.032);
  g.drapeCurtainPanel({
    cx: 11,
    y0: 0,
    y1: 23,
    topHalfW: 6,
    bottomHalfW: 8,
    topZ: 7,
    flareBackSteps: 3,
    thick: 2,
    pleatPeriod: 4,
    hemRows: 2,
    sideTrimCols: 1,
  });
  // Folded weather hood collar + dark-iron pin bar across collarbone
  g.octagonalWrapBand(11, 8, 23, 27, 6, 4, 2, CH_SECONDARY, SHADE_BASE);
  g.box(7, 23, 9, 15, 26, 12, CH_EMPTY);
  g.box(8, 23, 10, 14, 24, 11, CH_FIXED, HW_DARK_IRON);
  return g;
}

function sculptTwinClaspCavalryCape() {
  const g = new SoftClothVoxelGrid(22, 28, 14, 0.032);
  g.drapeCurtainPanel({
    cx: 11,
    y0: 0,
    y1: 24,
    topHalfW: 5,
    bottomHalfW: 9,
    topZ: 7,
    flareBackSteps: 4,
    thick: 2,
    pleatPeriod: 3,
    centerSlitHalfW: 1,
    slitTopY: 8,
    hemRows: 2,
    sideTrimCols: 1,
  });
  // Asymmetric cavalry shoulder mantle + double forged-iron chest chain bars
  g.box(4, 24, 6, 18, 27, 10, CH_PRIMARY, SHADE_BASE);
  g.box(5, 25, 10, 17, 26, 11, CH_FIXED, HW_DARK_IRON);
  g.box(6, 23, 10, 16, 24, 11, CH_FIXED, HW_DARK_IRON);
  return g;
}

function sculptRainproofOilskinCloak() {
  const g = new SoftClothVoxelGrid(22, 28, 14, 0.032);
  g.drapeCurtainPanel({
    cx: 11,
    y0: 0,
    y1: 23,
    topHalfW: 6,
    bottomHalfW: 9,
    topZ: 7,
    flareBackSteps: 3,
    thick: 2,
    pleatPeriod: 4,
    hemRows: 2,
    sideTrimCols: 1,
  });
  // Stiff storm rain-shedding shoulder capelet + bronze drain rivets
  g.box(3, 19, 5, 19, 25, 10, CH_SECONDARY, SHADE_DARK);
  g.box(7, 20, 8, 15, 25, 11, CH_EMPTY);
  for (const rx of [4, 8, 14, 18]) {
    g.setFixed(rx, 24, 10, HW_BRONZE_CLASP);
  }
  return g;
}

function sculptFurtrimSnowfieldCape() {
  const g = new SoftClothVoxelGrid(24, 30, 14, 0.032);
  g.drapeCurtainPanel({
    cx: 12,
    y0: 0,
    y1: 25,
    topHalfW: 6,
    bottomHalfW: 9,
    topZ: 7,
    flareBackSteps: 3,
    thick: 3,
    pleatPeriod: 3,
    hemRows: 3,
    sideTrimCols: 2,
  });
  // Thick winter fur bolster collar + dark-iron toggle clasps
  g.octagonalWrapBand(12, 8, 25, 29, 7, 4, 3, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 25, 9, 16, 29, 13, CH_EMPTY);
  g.box(7, 25, 11, 9, 27, 12, CH_FIXED, HW_DARK_IRON);
  g.box(15, 25, 11, 17, 27, 12, CH_FIXED, HW_DARK_IRON);
  return g;
}

function sculptShadowweaveNightCloak() {
  const g = new SoftClothVoxelGrid(20, 26, 14, 0.030);
  g.drapeCurtainPanel({
    cx: 10,
    y0: 0,
    y1: 22,
    topHalfW: 5,
    bottomHalfW: 7,
    topZ: 7,
    flareBackSteps: 2,
    thick: 2,
    pleatPeriod: 3,
    centerSlitHalfW: 1,
    slitTopY: 6,
    hemRows: 2,
    sideTrimCols: 1,
  });
  // Narrow stealth cowl yoke + matte dark-iron concealed hook
  g.box(5, 22, 6, 15, 25, 10, CH_PRIMARY, SHADE_DARK);
  g.box(6, 24, 7, 14, 25, 9, CH_SECONDARY, SHADE_DARK);
  g.box(9, 23, 10, 11, 24, 11, CH_FIXED, HW_DARK_IRON);
  return g;
}

function sculptGoldtasselCeremonialCape() {
  const g = new SoftClothVoxelGrid(22, 30, 14, 0.032);
  g.drapeCurtainPanel({
    cx: 11,
    y0: 1,
    y1: 26,
    topHalfW: 6,
    bottomHalfW: 9,
    topZ: 7,
    flareBackSteps: 4,
    thick: 2,
    pleatPeriod: 3,
    hemRows: 2,
    sideTrimCols: 1,
  });
  // Stepped gold-thread bottom tassels at vy = 0 + Veinsilver shoulder brooches
  for (let vx = 3; vx <= 19; vx += 2) {
    g.box(vx, 0, 2, vx, 1, 4, CH_SECONDARY, SHADE_LIGHT);
  }
  g.box(4, 26, 6, 18, 29, 10, CH_PRIMARY, SHADE_LIGHT);
  g.box(5, 27, 10, 7, 29, 11, CH_FIXED, HW_VEINSILVER);
  g.box(15, 27, 10, 17, 29, 11, CH_FIXED, HW_VEINSILVER);
  g.box(8, 27, 10, 14, 28, 11, CH_FIXED, HW_STAR_GOLD);
  return g;
}

function sculptHomespunHunterCloak() {
  const g = new SoftClothVoxelGrid(22, 26, 14, 0.030);
  // Shortened right draw-arm side (`vx >= 15` trimmed above `vy = 10`) for bow clearance
  g.drapeCurtainPanel({
    cx: 10,
    y0: 0,
    y1: 22,
    topHalfW: 6,
    bottomHalfW: 8,
    topZ: 7,
    flareBackSteps: 3,
    thick: 2,
    pleatPeriod: 3,
    hemRows: 2,
    sideTrimCols: 1,
  });
  g.box(16, 0, 1, 21, 9, 12, CH_EMPTY);
  g.box(4, 22, 6, 16, 25, 10, CH_SECONDARY, SHADE_BASE);
  g.box(6, 23, 10, 8, 25, 11, CH_FIXED, HW_BRONZE_CLASP);
  return g;
}

// ============================================================================
// Group 2 Sculptors: 8 Pleated & Split Skirt Hems / Robe Tails
// ============================================================================

function sculptPleatedBattleSkirt() {
  const g = new SoftClothVoxelGrid(20, 18, 18, 0.026);
  // 16-fold pleated wool battle kilt around pelvis & upper thighs
  for (let vy = 0; vy <= 14; vy += 1) {
    const rad = 6 + Math.floor((14 - vy) / 5);
    g.octagonalWrapBand(10, 9, vy, vy, rad, rad - 1, 2, CH_PRIMARY, (vy & 1) === 0 ? SHADE_BASE : SHADE_DARK);
  }
  g.pipingHemBand(10, 9, 0, 8, 7, CH_SECONDARY);
  g.pipingHemBand(10, 9, 1, 8, 7, CH_SECONDARY);
  // Wide oxhide waist belt + brass buckle frame
  g.octagonalWrapBand(10, 9, 15, 17, 6, 5, 2, CH_SECONDARY, SHADE_DARK);
  g.box(9, 15, 14, 11, 17, 15, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptTwinSlitRobeTail() {
  const g = new SoftClothVoxelGrid(20, 22, 18, 0.026);
  for (let vy = 0; vy <= 18; vy += 1) {
    const rad = 6 + Math.floor((18 - vy) / 6);
    g.octagonalWrapBand(10, 9, vy, vy, rad, rad - 1, 2, CH_PRIMARY, SHADE_BASE);
  }
  // High lateral hip slits on left and right (`x <= 4` and `x >= 16` cleared below `vy = 14`)
  g.box(0, 0, 7, 5, 14, 11, CH_EMPTY);
  g.box(15, 0, 7, 19, 14, 11, CH_EMPTY);
  g.pipingHemBand(10, 9, 0, 9, 8, CH_SECONDARY);
  g.octagonalWrapBand(10, 9, 19, 21, 6, 5, 2, CH_SECONDARY, SHADE_LIGHT);
  // Veinsilver triangular slit-corner reinforcement studs
  g.box(3, 14, 8, 4, 15, 10, CH_FIXED, HW_VEINSILVER);
  g.box(16, 14, 8, 17, 15, 10, CH_FIXED, HW_VEINSILVER);
  return g;
}

function sculptBiasLeatherTassetHem() {
  const g = new SoftClothVoxelGrid(20, 18, 18, 0.026);
  // Four overlapping bias-cut leather tasset plates bound in velvet piping
  g.octagonalWrapBand(10, 9, 14, 16, 6, 5, 2, CH_SECONDARY, SHADE_DARK);
  g.box(4, 1, 3, 9, 14, 6, CH_PRIMARY, SHADE_BASE);
  g.box(11, 1, 3, 16, 14, 6, CH_PRIMARY, SHADE_BASE);
  g.box(3, 2, 6, 6, 14, 12, CH_PRIMARY, SHADE_DARK);
  g.box(14, 2, 6, 17, 14, 12, CH_PRIMARY, SHADE_DARK);
  g.box(4, 0, 3, 9, 1, 6, CH_SECONDARY, SHADE_LIGHT);
  g.box(11, 0, 3, 16, 1, 6, CH_SECONDARY, SHADE_LIGHT);
  for (const rx of [5, 8, 12, 15]) {
    g.setFixed(rx, 14, 14, HW_DARK_IRON);
    g.setFixed(rx, 13, 2, HW_DARK_IRON);
  }
  return g;
}

function sculptHeavyArmorUnderskirt() {
  const g = new SoftClothVoxelGrid(20, 20, 18, 0.026);
  // Quilted padded gambeson underskirt with vertical anti-chafe ribs & iron corner guards
  for (let vy = 1; vy <= 16; vy += 1) {
    g.octagonalWrapBand(10, 9, vy, vy, 7, 6, 2, CH_PRIMARY, (vy & 1) === 0 ? SHADE_LIGHT : SHADE_DARK);
  }
  g.box(9, 0, 12, 11, 12, 16, CH_EMPTY);
  g.pipingHemBand(10, 9, 0, 7, 6, CH_SECONDARY);
  g.octagonalWrapBand(10, 9, 17, 19, 6, 5, 2, CH_SECONDARY, SHADE_BASE);
  g.box(5, 0, 14, 6, 2, 15, CH_FIXED, HW_DARK_IRON);
  g.box(14, 0, 14, 15, 2, 15, CH_FIXED, HW_DARK_IRON);
  return g;
}

function sculptTravelerShortKirtle() {
  const g = new SoftClothVoxelGrid(20, 16, 18, 0.024);
  for (let vy = 0; vy <= 12; vy += 1) {
    const rad = 6 + Math.floor((12 - vy) / 5);
    g.octagonalWrapBand(10, 9, vy, vy, rad, rad - 1, 2, CH_PRIMARY, SHADE_LIGHT);
  }
  g.pipingHemBand(10, 9, 0, 8, 7, CH_SECONDARY);
  g.octagonalWrapBand(10, 9, 13, 15, 6, 5, 2, CH_SECONDARY, SHADE_BASE);
  // Carved hardwood quick-release side toggle
  g.box(16, 13, 8, 17, 15, 10, CH_FIXED, HW_CARVED_WOOD);
  return g;
}

function sculptBrocadeFormalTrain() {
  const g = new SoftClothVoxelGrid(22, 24, 20, 0.026);
  g.octagonalWrapBand(11, 11, 20, 22, 6, 5, 2, CH_SECONDARY, SHADE_LIGHT);
  g.drapeCurtainPanel({
    cx: 11,
    y0: 0,
    y1: 20,
    topHalfW: 5,
    bottomHalfW: 9,
    topZ: 7,
    flareBackSteps: 4,
    thick: 2,
    pleatPeriod: 3,
    centerSlitHalfW: 1,
    slitTopY: 9,
    hemRows: 2,
    sideTrimCols: 2,
  });
  // Golden rear suspension clasps at waist back
  g.box(8, 20, 5, 10, 22, 6, CH_FIXED, HW_STAR_GOLD);
  g.box(12, 20, 5, 14, 22, 6, CH_FIXED, HW_STAR_GOLD);
  return g;
}

function sculptWrappedLinenSarong() {
  const g = new SoftClothVoxelGrid(20, 20, 18, 0.025);
  for (let vy = 0; vy <= 16; vy += 1) {
    g.octagonalWrapBand(10, 9, vy, vy, 7, 6, 2, CH_PRIMARY, SHADE_LIGHT);
  }
  // Diagonal front-left overlap slit + contrast coastal border & bronze side clasp
  for (let vy = 0; vy <= 12; vy += 1) {
    const sx = 6 + Math.floor(vy / 4);
    g.box(sx, vy, 13, sx + 1, vy, 16, CH_EMPTY);
    g.setSecondary(sx - 1, vy, 14, SHADE_BASE);
  }
  g.pipingHemBand(10, 9, 0, 7, 6, CH_SECONDARY);
  g.octagonalWrapBand(10, 9, 17, 19, 6, 5, 2, CH_SECONDARY, SHADE_BASE);
  g.box(6, 16, 14, 8, 18, 15, CH_FIXED, HW_BRONZE_CLASP);
  return g;
}

function sculptHuntcoatSplitHem() {
  const g = new SoftClothVoxelGrid(20, 20, 18, 0.026);
  g.octagonalWrapBand(10, 10, 17, 19, 6, 5, 2, CH_SECONDARY, SHADE_DARK);
  g.drapeCurtainPanel({
    cx: 10,
    y0: 0,
    y1: 17,
    topHalfW: 5,
    bottomHalfW: 8,
    topZ: 6,
    flareBackSteps: 3,
    thick: 2,
    pleatPeriod: 3,
    centerSlitHalfW: 1,
    slitTopY: 12,
    hemRows: 2,
    sideTrimCols: 1,
  });
  // Twin bronze wind-buttons flanking the rear riding vent
  g.setFixed(8, 13, 4, HW_BRONZE_CLASP);
  g.setFixed(12, 13, 4, HW_BRONZE_CLASP);
  return g;
}

// ============================================================================
// Exported 16 Specs (Groups 1 & 2)
// ============================================================================

export const CAPES_AND_HEMS_SPECS = [
  // Group 1: 8 Long Capes & Traveler Cloaks
  {
    id: 'c7_cloth_cape_crimson_velvet',
    name: '绯绒长披风',
    nameEn: 'Crimson Velvet Long Cape',
    lore: '选用重磅绯红密绒整幅斜裁，双肩以黄铜方扣锁紧，下摆内缝细铅坠线，迎风展开时褶浪垂顺且不翻卷缠腿。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.068,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_v2_detachable_capes',
    acquisitionChannels: ['morningstar_court_tailor', 'guild_quartermaster'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_morningstar_crimson',
    defaultSecondaryDyeId: 'dye_warm_gold_trim',
    defaultPrimaryHex: 0x8f242c,
    defaultSecondaryHex: 0xd8b25c,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'long_cape', 'morningstar'],
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.36,
    boundsHalfD: 0.24,
    boundsHeight: 0.96,
    declaredPrimitives: 42,
    declaredVertices: 1600,
    sculptFn: sculptCrimsonVelvetCape,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'long_cape',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'clavicle_bridge',
      stiffness: 0.44,
      damping: 0.32,
      windScale: 0.86,
      collisionRadius: 0.18,
      maxSwingDeg: 46,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '绒面主幅',
        secondaryZoneLabel: '金线滚边',
      },
      softClothZones: [
        {
          zoneId: 'cape_mid_drape',
          anchorBoneId: 'clavicle_bridge',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.15, 0.58],
          stiffness: 0.48,
          damping: 0.34,
          windResponse: 0.72,
          collisionRadiusM: 0.16,
        },
        {
          zoneId: 'cape_weighted_hem',
          anchorBoneId: 'spine_upper',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.58, 0.96],
          stiffness: 0.40,
          damping: 0.30,
          windResponse: 0.92,
          collisionRadiusM: 0.18,
        },
      ],
      expressionBlendTags: ['noble_poise', 'wind_squint', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_cloak_ash_linen',
    name: '灰麻旅斗篷',
    nameEn: 'Waxed Ash-Linen Traveler Cloak',
    lore: '双股粗纺灰亚麻浸蜡防泼水，领口留有宽大风帽折边与黑铁插销，适合长途跋涉时遮挡尘土与细雨，垂感干练轻快。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.064,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'route_c_v2_detachable_capes',
    acquisitionChannels: ['roadside_caravan_outfitter', 'town_tailor_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_weathered_ash_linen',
    defaultSecondaryDyeId: 'dye_slate_cowl_lining',
    defaultPrimaryHex: 0x73797e,
    defaultSecondaryHex: 0x4c545c,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'neck'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'traveler_cloak', 'adventurer'],
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.35,
    boundsHalfD: 0.24,
    boundsHeight: 0.90,
    declaredPrimitives: 40,
    declaredVertices: 1500,
    sculptFn: sculptAshLinenCloak,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'traveler_cloak',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'clavicle_bridge',
      stiffness: 0.48,
      damping: 0.34,
      windScale: 0.82,
      collisionRadius: 0.17,
      maxSwingDeg: 44,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '灰麻披身',
        secondaryZoneLabel: '风帽折领',
      },
      softClothZones: [
        {
          zoneId: 'cloak_back_sheet',
          anchorBoneId: 'clavicle_bridge',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.18, 0.92],
          stiffness: 0.48,
          damping: 0.34,
          windResponse: 0.82,
          collisionRadiusM: 0.17,
        },
      ],
      expressionBlendTags: ['travel_focus', 'wind_squint', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_cape_twin_clasp_cavalry',
    name: '双扣骑兵氅',
    nameEn: 'Twin-Clasp Cavalry Mantle',
    lore: '专为鞍上冲锋剪裁的斜肩厚呢长氅，胸前横跨双排锻铁链扣分散拉扯力，急驰转向时后摆呈扇面平稳外扬。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.066,
    polityId: 'marches_ironthorn',
    collectionId: 'route_c_v2_detachable_capes',
    acquisitionChannels: ['ironthorn_cavalry_depot', 'guild_armory_exchange'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_ironthorn_slate_navy',
    defaultSecondaryDyeId: 'dye_russet_piping',
    defaultPrimaryHex: 0x35485c,
    defaultSecondaryHex: 0x9c4a35,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'long_cape', 'cavalry'],
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.36,
    boundsHalfD: 0.24,
    boundsHeight: 0.90,
    declaredPrimitives: 44,
    declaredVertices: 1650,
    sculptFn: sculptTwinClaspCavalryCape,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'long_cape',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'clavicle_bridge',
      stiffness: 0.54,
      damping: 0.36,
      windScale: 0.94,
      collisionRadius: 0.19,
      maxSwingDeg: 52,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '厚呢氅身',
        secondaryZoneLabel: '骑兵镶边',
      },
      softClothZones: [
        {
          zoneId: 'cavalry_split_tail_left',
          anchorBoneId: 'clavicle_bridge',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.20, 0.95],
          stiffness: 0.54,
          damping: 0.36,
          windResponse: 0.94,
          collisionRadiusM: 0.19,
        },
        {
          zoneId: 'cavalry_split_tail_right',
          anchorBoneId: 'clavicle_bridge',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.20, 0.95],
          stiffness: 0.54,
          damping: 0.36,
          windResponse: 0.94,
          collisionRadiusM: 0.19,
        },
      ],
      expressionBlendTags: ['combat_grit', 'wind_squint', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_cloak_rainproof_oilskin',
    name: '防雨油布披',
    nameEn: 'Stormproof Oilskin Rain Cloak',
    lore: '细帆布反复刷涂桐油晾干定型，克重扎实挺括，肩缝压有双道排水暗槽与铜铆钉，暴雨行军时雨水顺摆沿直落。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.070,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'route_c_v2_detachable_capes',
    acquisitionChannels: ['greyharbor_dock_chandler', 'coastal_supply_post'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_tarred_ochre_canvas',
    defaultSecondaryDyeId: 'dye_harbor_dark_teal',
    defaultPrimaryHex: 0x8b6e38,
    defaultSecondaryHex: 0x2f4d52,
    bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'traveler_cloak', 'rainproof'],
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.36,
    boundsHalfD: 0.24,
    boundsHeight: 0.90,
    declaredPrimitives: 44,
    declaredVertices: 1680,
    sculptFn: sculptRainproofOilskinCloak,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'traveler_cloak',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'spine_upper',
      stiffness: 0.64,
      damping: 0.44,
      windScale: 0.58,
      collisionRadius: 0.20,
      maxSwingDeg: 32,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '桐油帆布',
        secondaryZoneLabel: '防雨肩覆',
      },
      softClothZones: [
        {
          zoneId: 'oilskin_shoulder_shield',
          anchorBoneId: 'clavicle_bridge',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.08, 0.36],
          stiffness: 0.68,
          damping: 0.46,
          windResponse: 0.44,
          collisionRadiusM: 0.18,
        },
        {
          zoneId: 'oilskin_lower_apron',
          anchorBoneId: 'spine_upper',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.36, 0.88],
          stiffness: 0.62,
          damping: 0.42,
          windResponse: 0.60,
          collisionRadiusM: 0.20,
        },
      ],
      expressionBlendTags: ['storm_brace', 'wind_squint', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_cape_furtrim_snowfield',
    name: '毛边雪原氅',
    nameEn: 'Fur-Trimmed Snowfield Greatcape',
    lore: '北境防寒双层粗毛毡长氅，领圈与底摆密缝厚实灰白兽毛滚边，依靠自身克重压住寒风，迈步时摆幅沉稳厚重。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.074,
    polityId: 'marches_ironthorn',
    collectionId: 'route_c_v2_detachable_capes',
    acquisitionChannels: ['ironthorn_frost_furrier', 'northern_watch_quartermaster'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_charcoal_winter_felt',
    defaultSecondaryDyeId: 'dye_frostwolf_ivory_fur',
    defaultPrimaryHex: 0x434952,
    defaultSecondaryHex: 0xd9d5c8,
    bodyMask: ['BACK', 'NECK', 'CHEST'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'neck', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'long_cape', 'winter'],
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.38,
    boundsHalfD: 0.25,
    boundsHeight: 0.96,
    declaredPrimitives: 46,
    declaredVertices: 1760,
    sculptFn: sculptFurtrimSnowfieldCape,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'long_cape',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'clavicle_bridge',
      stiffness: 0.66,
      damping: 0.48,
      windScale: 0.52,
      collisionRadius: 0.22,
      maxSwingDeg: 30,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '双层毛毡',
        secondaryZoneLabel: '兽毛滚边',
      },
      softClothZones: [
        {
          zoneId: 'snowcape_heavy_felt_body',
          anchorBoneId: 'clavicle_bridge',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.12, 0.85],
          stiffness: 0.66,
          damping: 0.48,
          windResponse: 0.52,
          collisionRadiusM: 0.22,
        },
      ],
      expressionBlendTags: ['cold_breath_calm', 'wind_squint', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_cloak_shadowweave_night',
    name: '暗纹夜行披',
    nameEn: 'Shadowweave Night-Runner Cloak',
    lore: '哑光墨青斜纹细布裁成的窄身短披，内衬消音软呢并配乌铁暗扣，翻越屋脊或疾跑时衣角收敛贴背，几乎无声。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.056,
    polityId: 'neutral_mistfen_apothecary_coven',
    collectionId: 'route_c_v2_detachable_capes',
    acquisitionChannels: ['night_courier_guild', 'mistfen_tailor_stall'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_night_ink_twill',
    defaultSecondaryDyeId: 'dye_dusk_ash_border',
    defaultPrimaryHex: 0x26303a,
    defaultSecondaryHex: 0x495664,
    bodyMask: ['BACK'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'traveler_cloak', 'stealth'],
    voxelSizeMeters: 0.030,
    boundsHalfW: 0.30,
    boundsHalfD: 0.21,
    boundsHeight: 0.78,
    declaredPrimitives: 36,
    declaredVertices: 1380,
    sculptFn: sculptShadowweaveNightCloak,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'traveler_cloak',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'spine_upper',
      stiffness: 0.38,
      damping: 0.40,
      windScale: 0.74,
      collisionRadius: 0.14,
      maxSwingDeg: 38,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '哑光斜纹',
        secondaryZoneLabel: '消音内边',
      },
      softClothZones: [
        {
          zoneId: 'nightcloak_tapered_tail',
          anchorBoneId: 'spine_upper',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.16, 0.90],
          stiffness: 0.38,
          damping: 0.40,
          windResponse: 0.74,
          collisionRadiusM: 0.14,
        },
      ],
      expressionBlendTags: ['stealth_focus', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_cape_goldtassel_ceremonial',
    name: '金穗礼仪氅',
    nameEn: 'Gold-Tassel Ceremonial Mantle',
    lore: '庆典与册封场合披挂的提花缎面礼氅，肩章嵌有脉银徽扣，底缘编缀细密金线流苏，缓步登阶时流苏随步伐轻晃。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.068,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_v2_detachable_capes',
    acquisitionChannels: ['morningstar_heraldic_atelier', 'festival_honor_exchange'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_royal_ivory_brocade',
    defaultSecondaryDyeId: 'dye_sunlit_gold_tassel',
    defaultPrimaryHex: 0xe6dfd0,
    defaultSecondaryHex: 0xd9a841,
    bodyMask: ['BACK', 'CHEST'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'long_cape', 'ceremonial'],
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.36,
    boundsHalfD: 0.24,
    boundsHeight: 0.96,
    declaredPrimitives: 48,
    declaredVertices: 1840,
    sculptFn: sculptGoldtasselCeremonialCape,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'long_cape',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'clavicle_bridge',
      stiffness: 0.34,
      damping: 0.26,
      windScale: 0.96,
      collisionRadius: 0.18,
      maxSwingDeg: 48,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '提花缎面',
        secondaryZoneLabel: '金线穗边',
      },
      softClothZones: [
        {
          zoneId: 'ceremonial_satin_drape',
          anchorBoneId: 'clavicle_bridge',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.15, 0.72],
          stiffness: 0.36,
          damping: 0.28,
          windResponse: 0.88,
          collisionRadiusM: 0.17,
        },
        {
          zoneId: 'ceremonial_tassel_border',
          anchorBoneId: 'spine_upper',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.72, 1.0],
          stiffness: 0.24,
          damping: 0.20,
          windResponse: 1.08,
          collisionRadiusM: 0.18,
        },
      ],
      expressionBlendTags: ['ceremonial_smile', 'noble_poise', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_cloak_homespun_hunter',
    name: '粗纺猎人披',
    nameEn: 'Homespun Woodland Hunter Cloak',
    lore: '林地猎户手织的棕绿混纺粗呢半长披，右肩刻意裁短以便拉弓搭箭，底摆耐磨锁边不怕荆棘刮蹭，摆动利落。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.060,
    polityId: 'concord_emerald_bough',
    collectionId: 'route_c_v2_detachable_capes',
    acquisitionChannels: ['emeraldbough_ranger_post', 'village_weaver_stall'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_moss_bark_homespun',
    defaultSecondaryDyeId: 'dye_acorn_tan_binding',
    defaultPrimaryHex: 0x4a5d3f,
    defaultSecondaryHex: 0x8b6c46,
    bodyMask: ['BACK'],
    preserveMask: ['NECK', 'FOREARM_R', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'traveler_cloak', 'ranger'],
    voxelSizeMeters: 0.030,
    boundsHalfW: 0.33,
    boundsHalfD: 0.22,
    boundsHeight: 0.78,
    declaredPrimitives: 38,
    declaredVertices: 1460,
    sculptFn: sculptHomespunHunterCloak,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'traveler_cloak',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'spine_upper',
      stiffness: 0.50,
      damping: 0.35,
      windScale: 0.78,
      collisionRadius: 0.16,
      maxSwingDeg: 42,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '混纺粗呢',
        secondaryZoneLabel: '耐磨锁边',
      },
      softClothZones: [
        {
          zoneId: 'hunter_asymmetric_flap',
          anchorBoneId: 'spine_upper',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.18, 0.90],
          stiffness: 0.50,
          damping: 0.35,
          windResponse: 0.78,
          collisionRadiusM: 0.16,
        },
      ],
      expressionBlendTags: ['archer_aim', 'travel_focus', 'neutral_ready'],
    },
  },

  // Group 2: 8 Pleated & Split Skirt Hems / Robe Tails
  {
    id: 'c7_cloth_hem_pleated_battle_skirt',
    name: '百褶战裙摆',
    nameEn: 'Sixteen-Pleat Wool Battle Skirt Hem',
    lore: '高密度厚毛呢烫压出十六道深折百褶，腰口以宽牛皮带与黄铜日字扣箍紧，转身劈砍时褶叶层层舒展又迅速回落。',
    slot: 'lower_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'marches_ironthorn',
    collectionId: 'route_c_v2_detachable_hems',
    acquisitionChannels: ['ironthorn_garrison_tailor', 'guild_armory_exchange'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_highland_crimson_wool',
    defaultSecondaryDyeId: 'dye_oxhide_belt_brown',
    defaultPrimaryHex: 0x7d292b,
    defaultSecondaryHex: 0x593d28,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['SHIN_L', 'SHIN_R', 'FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: ['full_plate_greaves_skirt'],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'pleated_skirt_hem', 'martial'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.26,
    boundsHalfD: 0.24,
    boundsHeight: 0.48,
    declaredPrimitives: 46,
    declaredVertices: 1920,
    sculptFn: sculptPleatedBattleSkirt,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'pleated_skirt_hem',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'pelvis_back',
      stiffness: 0.52,
      damping: 0.38,
      windScale: 0.72,
      collisionRadius: 0.16,
      maxSwingDeg: 38,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '厚呢褶叶',
        secondaryZoneLabel: '腰带底边',
      },
      softClothZones: [
        {
          zoneId: 'battle_kilt_pleat_fan',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.14, 0.88],
          stiffness: 0.52,
          damping: 0.38,
          windResponse: 0.72,
          collisionRadiusM: 0.16,
        },
      ],
      expressionBlendTags: ['combat_grit', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_tail_twin_slit_robe',
    name: '双开衩袍摆',
    nameEn: 'Twin-Slit Mage Robe Lower Tail',
    lore: '自胯骨两侧高开衩的长袍下摆，开衩转角处打有脉银三角加固扣，前后两片垂幅独立受风摆动，跨步登高毫无掣肘。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.028,
    polityId: 'neutral_astral_monastic_order',
    collectionId: 'route_c_v2_detachable_hems',
    acquisitionChannels: ['astral_scriptorium_quartermaster', 'town_tailor_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_astral_indigo_weave',
    defaultSecondaryDyeId: 'dye_silver_moon_piping',
    defaultPrimaryHex: 0x2d3f66,
    defaultSecondaryHex: 0xc5cedb,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'split_robe_tail', 'scholar'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.26,
    boundsHalfD: 0.24,
    boundsHeight: 0.58,
    declaredPrimitives: 48,
    declaredVertices: 2100,
    sculptFn: sculptTwinSlitRobeTail,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'split_robe_tail',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'pelvis_back',
      stiffness: 0.34,
      damping: 0.26,
      windScale: 0.94,
      collisionRadius: 0.15,
      maxSwingDeg: 48,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '前后袍幅',
        secondaryZoneLabel: '开衩镶边',
      },
      softClothZones: [
        {
          zoneId: 'robe_front_panel',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.16, 0.94],
          stiffness: 0.34,
          damping: 0.26,
          windResponse: 0.90,
          collisionRadiusM: 0.15,
        },
        {
          zoneId: 'robe_rear_panel',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.16, 0.96],
          stiffness: 0.32,
          damping: 0.25,
          windResponse: 0.96,
          collisionRadiusM: 0.15,
        },
      ],
      expressionBlendTags: ['spell_chant_calm', 'wind_squint', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_hem_bias_leather_tasset',
    name: '斜裁皮裙片',
    nameEn: 'Bias-Cut Supple Leather Tasset Skirt',
    lore: '柔化熟牛皮按斜丝方向裁成四片交叠护裙，边缘包缝细绒布并铆接黑铁扁扣，兼顾大腿防护与奔跑时的顺滑折摆。',
    slot: 'lower_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.038,
    polityId: 'commonwealth_copperanvil',
    collectionId: 'route_c_v2_detachable_hems',
    acquisitionChannels: ['copperanvil_leatherworks', 'mercenary_supply_tent'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_saddle_chestnut_leather',
    defaultSecondaryDyeId: 'dye_charcoal_velvet_edge',
    defaultPrimaryHex: 0x6e4328,
    defaultSecondaryHex: 0x393d42,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['SHIN_L', 'SHIN_R', 'FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'pleated_skirt_hem', 'leather'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.26,
    boundsHalfD: 0.24,
    boundsHeight: 0.46,
    declaredPrimitives: 40,
    declaredVertices: 1560,
    sculptFn: sculptBiasLeatherTassetHem,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'pleated_skirt_hem',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'pelvis_back',
      stiffness: 0.60,
      damping: 0.42,
      windScale: 0.50,
      collisionRadius: 0.17,
      maxSwingDeg: 28,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '斜裁皮片',
        secondaryZoneLabel: '包绒裙腰',
      },
      softClothZones: [
        {
          zoneId: 'leather_tasset_flaps',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.12, 0.80],
          stiffness: 0.60,
          damping: 0.42,
          windResponse: 0.50,
          collisionRadiusM: 0.17,
        },
      ],
      expressionBlendTags: ['combat_grit', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_hem_heavy_armor_underskirt',
    name: '重甲衬裙摆',
    nameEn: 'Quilted Gambeson Armor Underskirt',
    lore: '穿在板甲腿甲内层的绗缝厚棉麻衬裙，纵向车缝防磨滚条并缀铁边护角，克重偏大，可隔绝甲片磕碰且摆幅短促受控。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.026,
    polityId: 'commonwealth_copperanvil',
    collectionId: 'route_c_v2_detachable_hems',
    acquisitionChannels: ['copperanvil_armorer_guild', 'garrison_quartermaster'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_unbleached_padded_ecru',
    defaultSecondaryDyeId: 'dye_forge_red_trim',
    defaultPrimaryHex: 0xc2b8a3,
    defaultSecondaryHex: 0x8a3329,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['SHIN_L', 'SHIN_R', 'FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'pleated_skirt_hem', 'armored_padding'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.26,
    boundsHalfD: 0.24,
    boundsHeight: 0.52,
    declaredPrimitives: 46,
    declaredVertices: 2040,
    sculptFn: sculptHeavyArmorUnderskirt,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'pleated_skirt_hem',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'pelvis_back',
      stiffness: 0.68,
      damping: 0.50,
      windScale: 0.40,
      collisionRadius: 0.18,
      maxSwingDeg: 22,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '绗缝厚衬',
        secondaryZoneLabel: '防磨滚条',
      },
      softClothZones: [
        {
          zoneId: 'gambeson_padded_skirt',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.10, 0.72],
          stiffness: 0.68,
          damping: 0.50,
          windResponse: 0.40,
          collisionRadiusM: 0.18,
        },
      ],
      expressionBlendTags: ['steadfast_guard', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_hem_traveler_short_kirtle',
    name: '旅人短裙裾',
    nameEn: 'Traveler Knee-Length Linen Kirtle',
    lore: '及膝长度的轻便斜纹棉麻外裙裾，腰侧配有木质活扣便于随时拆洗，折裥宽松透气，涉水或赶路时轻巧摇曳不沾泥。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'concord_emerald_bough',
    collectionId: 'route_c_v2_detachable_hems',
    acquisitionChannels: ['village_weaver_stall', 'town_tailor_shop'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_meadow_sage_linen',
    defaultSecondaryDyeId: 'dye_oatmeal_cord_hem',
    defaultPrimaryHex: 0x678062,
    defaultSecondaryHex: 0xd6cbb5,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['SHIN_L', 'SHIN_R', 'FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'pleated_skirt_hem', 'casual'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.24,
    boundsHalfD: 0.22,
    boundsHeight: 0.40,
    declaredPrimitives: 40,
    declaredVertices: 1720,
    sculptFn: sculptTravelerShortKirtle,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'pleated_skirt_hem',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'pelvis_back',
      stiffness: 0.36,
      damping: 0.28,
      windScale: 0.92,
      collisionRadius: 0.14,
      maxSwingDeg: 44,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '棉麻裙身',
        secondaryZoneLabel: '浅色裙边',
      },
      softClothZones: [
        {
          zoneId: 'short_kirtle_flare',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.16, 0.92],
          stiffness: 0.36,
          damping: 0.28,
          windResponse: 0.92,
          collisionRadiusM: 0.14,
        },
      ],
      expressionBlendTags: ['cheerful_stride', 'travel_focus', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_tail_brocade_formal_train',
    name: '织锦长礼裾',
    nameEn: 'Split Brocade Ceremonial Skirt Train',
    lore: '双纬重锦织就的曳地分片礼服后裾，内衬顺滑丝绸减少与靴跟摩擦，腰后以金扣悬垂固定，转身时拖尾弧度柔顺优雅。',
    slot: 'lower_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'kingdom_morningstar',
    collectionId: 'route_c_v2_detachable_hems',
    acquisitionChannels: ['morningstar_court_tailor', 'festival_honor_exchange'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_royal_plum_brocade',
    defaultSecondaryDyeId: 'dye_champagne_silk_border',
    defaultPrimaryHex: 0x5c2c4d,
    defaultSecondaryHex: 0xe3cba0,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'split_robe_tail', 'formal'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.28,
    boundsHalfD: 0.26,
    boundsHeight: 0.62,
    declaredPrimitives: 46,
    declaredVertices: 1860,
    sculptFn: sculptBrocadeFormalTrain,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'split_robe_tail',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'pelvis_back',
      stiffness: 0.38,
      damping: 0.30,
      windScale: 0.84,
      collisionRadius: 0.17,
      maxSwingDeg: 45,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '重锦拖裾',
        secondaryZoneLabel: '丝绸镶幅',
      },
      softClothZones: [
        {
          zoneId: 'brocade_upper_hip_drape',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.14, 0.54],
          stiffness: 0.42,
          damping: 0.32,
          windResponse: 0.72,
          collisionRadiusM: 0.16,
        },
        {
          zoneId: 'brocade_split_lower_train',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.54, 0.96],
          stiffness: 0.34,
          damping: 0.28,
          windResponse: 0.90,
          collisionRadiusM: 0.17,
        },
      ],
      expressionBlendTags: ['noble_poise', 'ceremonial_smile', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_hem_wrapped_linen_sarong',
    name: '围裹亚麻裙',
    nameEn: 'Coastal Wrapped Linen Split Skirt',
    lore: '南港海风气候下流行的单幅本白亚麻围裹裙，侧前交叠处留出自然斜开衩并以铜环系紧，海风吹拂时外层衣角轻快翻动。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'route_c_v2_detachable_hems',
    acquisitionChannels: ['greyharbor_market_weaver', 'island_ferry_bazaar'],
    guildRank: 'F',
    defaultPrimaryDyeId: 'dye_seafoam_white_linen',
    defaultSecondaryDyeId: 'dye_cobalt_wave_trim',
    defaultPrimaryHex: 0xe4e2d8,
    defaultSecondaryHex: 0x2c6485,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'split_robe_tail', 'coastal'],
    voxelSizeMeters: 0.025,
    boundsHalfW: 0.25,
    boundsHalfD: 0.22,
    boundsHeight: 0.50,
    declaredPrimitives: 44,
    declaredVertices: 1960,
    sculptFn: sculptWrappedLinenSarong,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'split_robe_tail',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'pelvis_back',
      stiffness: 0.30,
      damping: 0.22,
      windScale: 1.04,
      collisionRadius: 0.14,
      maxSwingDeg: 50,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '亚麻围幅',
        secondaryZoneLabel: '海纹织边',
      },
      softClothZones: [
        {
          zoneId: 'sarong_overlap_flap',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.18, 0.95],
          stiffness: 0.30,
          damping: 0.22,
          windResponse: 1.04,
          collisionRadiusM: 0.14,
        },
      ],
      expressionBlendTags: ['breeze_relax', 'cheerful_stride', 'neutral_ready'],
    },
  },
  {
    id: 'c7_cloth_tail_huntcoat_split_hem',
    name: '猎装分叉摆',
    nameEn: 'Detachable Split Riding-Coat Tail',
    lore: '长款猎装腰线以下的可拆式燕尾后摆，中缝深开叉并钉有暗铜防风扣，骑乘跨鞍时自然分垂两侧，跑动摆角干脆利落。',
    slot: 'lower_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'neutral_steppe_nomad_khanate',
    collectionId: 'route_c_v2_detachable_hems',
    acquisitionChannels: ['steppe_saddle_outfitter', 'town_tailor_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_steppe_walnut_twill',
    defaultSecondaryDyeId: 'dye_ochre_piping_cord',
    defaultPrimaryHex: 0x5c4632,
    defaultSecondaryHex: 0xc2934a,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['SHIN_L', 'SHIN_R', 'FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'route_c_v2', 'soft_cloth', 'split_robe_tail', 'riding'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.26,
    boundsHalfD: 0.24,
    boundsHeight: 0.52,
    declaredPrimitives: 42,
    declaredVertices: 1640,
    sculptFn: sculptHuntcoatSplitHem,
    hybridRenderHints: {
      routeVersion: 'route_c_v2',
      partArchetype: 'split_robe_tail',
      detachablePart: true,
      colliderProxyType: 'obb_chain',
      anchorBone: 'pelvis_back',
      stiffness: 0.46,
      damping: 0.34,
      windScale: 0.86,
      collisionRadius: 0.15,
      maxSwingDeg: 44,
      dualDyeMask: {
        primaryChannel: true,
        secondaryChannel: true,
        fixedHardwareTrim: true,
        primaryZoneLabel: '猎装燕尾',
        secondaryZoneLabel: '开叉滚边',
      },
      softClothZones: [
        {
          zoneId: 'huntcoat_left_coattail',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.16, 0.92],
          stiffness: 0.46,
          damping: 0.34,
          windResponse: 0.86,
          collisionRadiusM: 0.15,
        },
        {
          zoneId: 'huntcoat_right_coattail',
          anchorBoneId: 'pelvis_back',
          colliderProxyType: 'obb_chain',
          swingWeightRange: [0.16, 0.92],
          stiffness: 0.46,
          damping: 0.34,
          windResponse: 0.86,
          collisionRadiusM: 0.15,
        },
      ],
      expressionBlendTags: ['travel_focus', 'combat_grit', 'neutral_ready'],
    },
  },
];
