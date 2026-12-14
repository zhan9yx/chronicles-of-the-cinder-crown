/**
 * @file src/content/packs/wardrobe/route_c_cloaks_hair_expressions/sculptorsFaceAndHair.js
 * 16 V2 Sculpted 3D micro-voxel sculptors & Route C specifications for Groups 4-5:
 * - Group 4: 8 Ear Ornaments, Horn Ornaments & Facial Accessories (0.018m fine filigree)
 * - Group 5: 8 Multi-Style 3D Hair Clusters with 1-voxel-thin flowing hair locks (0.019m)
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

const FULL_FACE_EXPRESSIONS = ['neutral', 'warm_smile', 'combat_glare', 'blink_soft', 'surprised'];
const FULL_FACE_SLOTS = ['brow', 'eyelid', 'mouth'];

/* ============================================================================
 * Group 4: Ear Ornaments, Horn Ornaments & Facial Accessories (8 V2 Sculptors)
 * ========================================================================== */

function sculptBrassDropEarOrnament(opts = {}) {
  const g = new RouteCVoxelGrid(20, 12, 14, opts.voxelSize || 0.018, {
    ...opts,
    allowPairedComponents: true,
  });
  for (const [ex, dir] of [
    [2, 1],
    [17, -1],
  ]) {
    g.fillBox(ex, 8, 5, ex + dir, 10, 8, CH_FIXED, HW_AGED_BRASS);
    g.clear(ex + dir, 8, 6);
    g.setFixed(ex, 7, 6, HW_STAR_GOLD);
    g.setFixed(ex, 7, 7, HW_STAR_GOLD);
    g.fillBox(ex, 4, 5, ex + dir, 6, 8, CH_PRIMARY, SHADE_BASE);
    g.setPrimary(ex, 5, 4, SHADE_LIGHT);
    g.setPrimary(ex, 5, 9, SHADE_LIGHT);
    g.fillBox(ex, 3, 6, ex + dir, 3, 7, CH_FIXED, HW_STAR_GOLD);
    g.sculptLateralMembraneRect(ex, 0, 5, 2, 8, CH_SECONDARY, SHADE_LIGHT);
    g.setSecondary(ex + dir, 0, 6, SHADE_DARK);
    g.setSecondary(ex + dir, 0, 7, SHADE_DARK);
    g.setSecondary(ex + dir, 1, 6, SHADE_BASE);
  }
  return g;
}

function sculptCyanCrystalStuds(opts = {}) {
  const g = new RouteCVoxelGrid(20, 10, 14, opts.voxelSize || 0.018, {
    ...opts,
    allowPairedComponents: true,
  });
  for (const [ex, dir] of [
    [2, 1],
    [17, -1],
  ]) {
    g.fillBox(ex, 3, 5, ex + dir, 7, 9, CH_FIXED, HW_STERLING_SILVER);
    g.fillBox(ex, 4, 6, ex, 6, 8, CH_FIXED, HW_CYAN_CRYSTAL);
    g.setFixed(ex - dir < 0 || ex - dir >= 20 ? ex : ex - dir, 5, 7, HW_CYAN_CRYSTAL);
    g.fillBox(ex + dir, 2, 6, ex + dir * 2, 6, 8, CH_PRIMARY, SHADE_BASE);
    g.setPrimary(ex + dir, 4, 5, SHADE_LIGHT);
    g.fillBox(ex + dir, 0, 6, ex + dir, 2, 8, CH_SECONDARY, SHADE_LIGHT);
    g.setFixed(ex, 0, 7, HW_STERLING_SILVER);
    g.setFixed(ex, 1, 7, HW_STERLING_SILVER);
    g.setFixed(ex, 2, 7, HW_STERLING_SILVER);
  }
  return g;
}

function sculptCarvedHornCuff(opts = {}) {
  const g = new RouteCVoxelGrid(22, 14, 16, opts.voxelSize || 0.018, {
    ...opts,
    allowPairedComponents: true,
  });
  for (const cx of [5, 17]) {
    g.sculptEllipticalBand({ cx, cz: 8, y0: 4, y1: 5, rx: 2, rz: 2, channel: CH_FIXED, fixedHex: HW_AGED_BRASS });
    g.sculptEllipticalBand({ cx, cz: 8, y0: 6, y1: 8, rx: 2, rz: 2, channel: CH_PRIMARY, shade: SHADE_BASE });
    g.sculptEllipticalBand({ cx, cz: 8, y0: 9, y1: 11, rx: 2, rz: 2, channel: CH_FIXED, fixedHex: HW_AGED_BRASS });
    g.setFixed(cx, 10, 11, HW_STAR_GOLD);
    g.setFixed(cx, 5, 11, HW_STAR_GOLD);
    g.fillBox(cx, 0, 10, cx + 1, 3, 10, CH_SECONDARY, SHADE_LIGHT);
    g.setFixed(cx, 2, 10, HW_STAR_GOLD);
  }
  return g;
}

function sculptTwinBuckleHornTrim(opts = {}) {
  const g = new RouteCVoxelGrid(22, 14, 16, opts.voxelSize || 0.018, opts);
  for (const cx of [5, 17]) {
    g.sculptEllipticalBand({ cx, cz: 8, y0: 3, y1: 5, rx: 2, rz: 2, channel: CH_PRIMARY, shade: SHADE_DARK });
    g.sculptEllipticalBand({ cx, cz: 7, y0: 8, y1: 10, rx: 2, rz: 2, channel: CH_PRIMARY, shade: SHADE_BASE });
    g.fillBox(cx - 1, 5, 6, cx + 1, 8, 6, CH_PRIMARY, SHADE_DARK);
    g.setFixed(cx, 4, 10, HW_STERLING_SILVER);
    g.setFixed(cx, 9, 9, HW_STERLING_SILVER);
    g.fillBox(cx, 0, 9, cx, 3, 10, CH_SECONDARY, SHADE_LIGHT);
  }
  g.sculptRibbonStrip(
    [
      { x: 7, y: 5, z: 10, halfW: 0.6 },
      { x: 11, y: 4, z: 11, halfW: 0.6 },
      { x: 15, y: 5, z: 10, halfW: 0.6 },
    ],
    { channel: CH_SECONDARY, widthAxis: 'z' }
  );
  g.fillBox(10, 3, 11, 12, 5, 12, CH_FIXED, HW_STERLING_SILVER);
  return g;
}

function sculptHalfCarvedWoodMask(opts = {}) {
  const g = new RouteCVoxelGrid(20, 12, 18, opts.voxelSize || 0.018, opts);
  g.sculptEllipticalBand({
    cx: 10,
    cz: 8,
    y0: 5,
    y1: 6,
    rx: 6,
    rz: 6,
    channel: CH_SECONDARY,
    shade: SHADE_DARK,
    openFrontDeg: 80,
    frontSign: 1,
  });
  g.sculptPlanarMembraneRect(4, 2, 6, 9, 13, CH_PRIMARY, SHADE_DARK);
  g.sculptPlanarMembraneRect(14, 2, 16, 9, 13, CH_PRIMARY, SHADE_DARK);
  g.sculptPlanarMembraneRect(6, 2, 14, 10, 14, CH_PRIMARY, SHADE_BASE);
  g.fillBox(6, 4, 13, 8, 6, 15, CH_EMPTY);
  g.fillBox(12, 4, 13, 14, 6, 15, CH_EMPTY);
  g.sculptPlanarMembraneRect(5, 8, 8, 9, 14, CH_SECONDARY, SHADE_LIGHT);
  g.sculptPlanarMembraneRect(12, 8, 15, 9, 14, CH_SECONDARY, SHADE_LIGHT);
  g.fillBox(9, 0, 14, 11, 7, 15, CH_FIXED, HW_CARVED_WOOD);
  g.setFixed(10, 8, 15, HW_AGED_BRASS);
  g.sealLateralPleatSeams(0, 10);
  return g;
}

function sculptCrowbeakLeatherMask(opts = {}) {
  const g = new RouteCVoxelGrid(20, 14, 22, opts.voxelSize || 0.018, opts);
  g.sculptEllipticalBand({ cx: 10, cz: 8, y0: 5, y1: 7, rx: 6, rz: 6, channel: CH_SECONDARY, shade: SHADE_DARK });
  g.sculptPlanarMembraneRect(4, 2, 16, 10, 13, CH_PRIMARY, SHADE_BASE);
  g.sculptLateralMembraneRect(4, 3, 11, 9, 13, CH_PRIMARY, SHADE_DARK);
  g.sculptLateralMembraneRect(16, 3, 11, 9, 13, CH_PRIMARY, SHADE_DARK);
  g.sculptDyeSpine(
    [
      { x: 10, y: 5.5, z: 14, rx: 3.0, ry: 2.5, rz: 1.5 },
      { x: 10, y: 3.5, z: 17, rx: 2.0, ry: 1.8, rz: 1.6 },
      { x: 10, y: 1.0, z: 20, rx: 1.0, ry: 1.0, rz: 1.2 },
    ],
    { channel: CH_PRIMARY, shade: SHADE_DARK }
  );
  g.fillBox(9, 0, 19, 11, 2, 20, CH_SECONDARY, SHADE_DARK);
  g.fillBox(6, 6, 13, 8, 8, 14, CH_FIXED, HW_OPTIC_LENS);
  g.fillBox(12, 6, 13, 14, 8, 14, CH_FIXED, HW_OPTIC_LENS);
  g.setFixed(10, 8, 14, HW_AGED_BRASS);
  g.setFixed(10, 6, 16, HW_AGED_BRASS);
  g.setFixed(10, 4, 18, HW_AGED_BRASS);
  return g;
}

function sculptIronmeshFaceGuard(opts = {}) {
  const g = new RouteCVoxelGrid(20, 12, 18, opts.voxelSize || 0.018, opts);
  g.sculptEllipticalBand({ cx: 10, cz: 8, y0: 3, y1: 5, rx: 6, rz: 6, channel: CH_SECONDARY, shade: SHADE_DARK });
  g.sculptLateralMembraneRect(4, 1, 10, 7, 13, CH_PRIMARY, SHADE_BASE);
  g.sculptLateralMembraneRect(16, 1, 10, 7, 13, CH_PRIMARY, SHADE_BASE);
  g.sculptPlanarMembraneRect(5, 0, 15, 7, 13, CH_PRIMARY, SHADE_DARK);
  g.sculptPlanarMembraneRect(6, 1, 14, 6, 14, CH_FIXED, HW_DARK_IRON);
  for (const vx of [7, 10, 13]) {
    g.setSecondary(vx, 3, 14, SHADE_LIGHT);
    g.setSecondary(vx, 5, 14, SHADE_LIGHT);
  }
  g.fillBox(4, 4, 13, 5, 6, 14, CH_FIXED, HW_AGED_BRASS);
  g.fillBox(15, 4, 13, 16, 6, 14, CH_FIXED, HW_AGED_BRASS);
  g.sealLateralPleatSeams(0, 7);
  return g;
}

function sculptAngledEyepatch(opts = {}) {
  const g = new RouteCVoxelGrid(20, 12, 18, opts.voxelSize || 0.018, opts);
  g.sculptEllipticalBand({ cx: 10, cz: 8, y0: 5, y1: 6, rx: 6, rz: 6, channel: CH_SECONDARY, shade: SHADE_DARK });
  g.sculptRibbonStrip(
    [
      { x: 6, y: 8, z: 14, halfW: 0.7 },
      { x: 11, y: 6, z: 14, halfW: 0.7 },
      { x: 16, y: 4, z: 13, halfW: 0.7 },
    ],
    { channel: CH_SECONDARY }
  );
  g.sculptPlanarMembraneRect(11, 1, 15, 7, 14, CH_PRIMARY, SHADE_BASE);
  g.sculptPlanarMembraneRect(12, 2, 14, 6, 15, CH_PRIMARY, SHADE_DARK);
  g.sculptPlanarMembraneRect(11, 0, 15, 1, 14, CH_SECONDARY, SHADE_LIGHT);
  g.fillBox(12, 3, 15, 13, 5, 16, CH_FIXED, HW_AGED_BRASS);
  g.sealLateralPleatSeams(0, 8);
  return g;
}

/* ============================================================================
 * Group 5: Multi-Style 3D Hair Clusters (8 V2 Sculptors in `headwear_hat`)
 * ========================================================================== */

function sculptHighPonytailHair(opts = {}) {
  const g = new RouteCVoxelGrid(22, 24, 24, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 11, cz: 14, yBase: 12, yCrown: 21, rx: 5.4, rz: 5.6, partStyle: 'center' });
  g.sculptPlanarMembraneRect(8, 15, 14, 19, 19, CH_PRIMARY, SHADE_LIGHT);
  g.fillBox(9, 17, 7, 13, 19, 9, CH_SECONDARY, SHADE_LIGHT);
  g.fillBox(10, 18, 6, 12, 20, 7, CH_FIXED, HW_AGED_BRASS);
  g.sculptRibbonStrip([
    { x: 11, y: 19, z: 6.5, halfW: 1.8 },
    { x: 11, y: 14, z: 4.2, halfW: 2.3 },
    { x: 11, y: 7, z: 3.0, halfW: 2.0 },
    { x: 11, y: 0, z: 3.8, halfW: 1.0 },
  ]);
  return g;
}

function sculptTwinBraidsHair(opts = {}) {
  const g = new RouteCVoxelGrid(24, 24, 20, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 12, cz: 10, yBase: 12, yCrown: 21, rx: 5.5, rz: 5.5, partStyle: 'center' });
  for (const sign of [-1, 1]) {
    const bx = 12 + sign * 5.6;
    g.sculptDyeSpine(
      [
        { x: 12 + sign * 4.8, y: 13, z: 9, rx: 1.3, ry: 1.1, rz: 1.3 },
        { x: bx, y: 7, z: 9.8, rx: 1.25, ry: 1.1, rz: 1.25 },
        { x: bx + sign * 0.3, y: 0, z: 10.4, rx: 0.85, ry: 0.9, rz: 0.85 },
      ],
      { channel: CH_PRIMARY, shade: SHADE_BASE }
    );
    const ix = Math.round(bx + sign * 0.3);
    g.fillBox(ix - 1, 2, 9, ix + 1, 3, 11, CH_SECONDARY, SHADE_LIGHT);
    g.fillBox(ix, 2, 11, ix, 4, 12, CH_FIXED, HW_STERLING_SILVER);
  }
  return g;
}

function sculptWavyShortHair(opts = {}) {
  const g = new RouteCVoxelGrid(22, 16, 20, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 11, cz: 10, yBase: 3, yCrown: 13, rx: 5.6, rz: 5.6, partStyle: 'side' });
  g.sculptLateralMembraneRect(5, 0, 8, 6, 13, CH_PRIMARY, SHADE_DARK);
  g.sculptLateralMembraneRect(17, 0, 8, 6, 13, CH_PRIMARY, SHADE_DARK);
  g.sculptPlanarMembraneRect(6, 0, 16, 4, 4, CH_PRIMARY, SHADE_DARK);
  g.sculptEllipticalBand({
    cx: 11,
    cz: 10,
    y0: 10,
    y1: 11,
    rx: 5.5,
    rz: 5.5,
    channel: CH_SECONDARY,
    shade: SHADE_LIGHT,
    openFrontDeg: 110,
    frontSign: -1,
  });
  g.fillBox(15, 9, 14, 16, 11, 15, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptShoulderLongHair(opts = {}) {
  const g = new RouteCVoxelGrid(24, 26, 20, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 12, cz: 10, yBase: 14, yCrown: 23, rx: 5.5, rz: 5.6, partStyle: 'center' });
  g.sculptPlanarMembraneRect(10, 0, 14, 16, 4, CH_PRIMARY, SHADE_LIGHT);
  g.sculptPlanarMembraneRect(7, 0, 9, 16, 5, CH_PRIMARY, SHADE_BASE);
  g.sculptPlanarMembraneRect(15, 0, 17, 16, 5, CH_PRIMARY, SHADE_BASE);
  g.sealLateralPleatSeams(0, 16);
  g.sculptLateralMembraneRect(6, 6, 13, 15, 15, CH_PRIMARY, SHADE_LIGHT);
  g.sculptLateralMembraneRect(18, 6, 13, 15, 15, CH_PRIMARY, SHADE_LIGHT);
  g.fillBox(8, 14, 4, 16, 15, 5, CH_SECONDARY, SHADE_LIGHT);
  g.fillBox(11, 14, 3, 13, 15, 4, CH_FIXED, HW_STERLING_SILVER);
  return g;
}

function sculptWolftailShagHair(opts = {}) {
  const g = new RouteCVoxelGrid(22, 22, 22, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 11, cz: 11, yBase: 9, yCrown: 19, rx: 5.5, rz: 5.6, partStyle: 'side' });
  g.sculptLateralMembraneRect(5, 6, 9, 12, 13, CH_PRIMARY, SHADE_DARK);
  g.sculptLateralMembraneRect(17, 6, 9, 12, 13, CH_PRIMARY, SHADE_DARK);
  g.fillBox(9, 7, 4, 13, 9, 6, CH_SECONDARY, SHADE_DARK);
  g.fillBox(10, 7, 3, 12, 9, 4, CH_FIXED, HW_DARK_IRON);
  g.sculptRibbonStrip([
    { x: 11, y: 8, z: 4.5, halfW: 2.2 },
    { x: 11, y: 4, z: 3.5, halfW: 1.8 },
    { x: 11, y: 0, z: 2.8, halfW: 1.0 },
  ]);
  return g;
}

function sculptWoodpinUpdoHair(opts = {}) {
  const g = new RouteCVoxelGrid(22, 18, 20, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 11, cz: 11, yBase: 0, yCrown: 11, rx: 5.5, rz: 5.6, partStyle: 'center' });
  g.ellipsoid(11, 11, 4.5, 2.6, 2.6, 2.2, g.primaryColor(SHADE_DARK));
  g.sculptEllipticalBand({ cx: 11, cz: 4.5, y0: 10, y1: 11, rx: 2.8, rz: 2.4, channel: CH_SECONDARY, shade: SHADE_LIGHT });
  g.fillBox(5, 11, 4, 16, 12, 5, CH_FIXED, HW_CARVED_WOOD);
  g.fillBox(16, 11, 4, 17, 12, 5, CH_FIXED, HW_CYAN_CRYSTAL);
  return g;
}

function sculptSidepartFringeHair(opts = {}) {
  const g = new RouteCVoxelGrid(22, 16, 20, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 11, cz: 10, yBase: 3, yCrown: 13, rx: 5.4, rz: 5.5, partStyle: 'side' });
  // Asymmetric diagonal 1-voxel fringe anchored directly to upper brow (y=11, z=15) + temple ribbon & gold clip
  g.sculptClothMembrane(
    { x: 7, y: 11, z: 15 },
    { x: 15, y: 11, z: 15 },
    { x: 15, y: 6, z: 15 },
    { channel: CH_PRIMARY, shade: SHADE_LIGHT, steps: 14 }
  );
  g.sculptLateralMembraneRect(5, 0, 8, 5, 12, CH_PRIMARY, SHADE_DARK);
  g.sculptLateralMembraneRect(17, 0, 8, 5, 12, CH_PRIMARY, SHADE_DARK);
  g.fillBox(6, 9, 12, 7, 11, 15, CH_SECONDARY, SHADE_LIGHT);
  g.fillBox(5, 9, 13, 6, 10, 15, CH_FIXED, HW_STAR_GOLD);
  return g;
}

function sculptFluffyCurledBunHair(opts = {}) {
  const g = new RouteCVoxelGrid(24, 18, 20, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 12, cz: 10, yBase: 0, yCrown: 11, rx: 5.5, rz: 5.6, partStyle: 'center' });
  for (const sign of [-1, 1]) {
    const bx = 12 + sign * 6.0;
    g.ellipsoid(bx, 11.5, 9.5, 2.3, 2.4, 2.3, g.primaryColor(SHADE_LIGHT));
    const ix = Math.round(bx);
    g.fillBox(ix - 1, 9, 8, ix + 1, 10, 12, CH_SECONDARY, SHADE_LIGHT);
    const beadX = sign < 0 ? ix - 2 : ix + 2;
    g.fillBox(beadX, 9, 10, beadX, 10, 11, CH_FIXED, HW_STAR_GOLD);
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
    boundsHalfW: 0.144,
    boundsHalfD: 0.054,
    boundsHeight: 0.198,
    voxelSizeMeters: 0.018,
    declaredPrimitives: 26,
    declaredVertices: 950,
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
    boundsHalfW: 0.162,
    boundsHalfD: 0.045,
    boundsHeight: 0.144,
    voxelSizeMeters: 0.018,
    declaredPrimitives: 24,
    declaredVertices: 950,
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
    boundsHalfW: 0.153,
    boundsHalfD: 0.054,
    boundsHeight: 0.216,
    voxelSizeMeters: 0.018,
    declaredPrimitives: 28,
    declaredVertices: 1500,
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
    boundsHalfW: 0.153,
    boundsHalfD: 0.072,
    boundsHeight: 0.198,
    voxelSizeMeters: 0.018,
    declaredPrimitives: 32,
    declaredVertices: 1950,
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
    boundsHalfW: 0.117,
    boundsHalfD: 0.126,
    boundsHeight: 0.198,
    voxelSizeMeters: 0.018,
    declaredPrimitives: 32,
    declaredVertices: 1350,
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
    boundsHalfW: 0.117,
    boundsHalfD: 0.180,
    boundsHeight: 0.198,
    voxelSizeMeters: 0.018,
    declaredPrimitives: 36,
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
    boundsHalfW: 0.117,
    boundsHalfD: 0.117,
    boundsHeight: 0.144,
    voxelSizeMeters: 0.018,
    declaredPrimitives: 30,
    declaredVertices: 1350,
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
    boundsHalfW: 0.126,
    boundsHalfD: 0.135,
    boundsHeight: 0.162,
    voxelSizeMeters: 0.018,
    declaredPrimitives: 26,
    declaredVertices: 1150,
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
    boundsHalfW: 0.11,
    boundsHalfD: 0.17,
    boundsHeight: 0.42,
    voxelSizeMeters: 0.019,
    declaredPrimitives: 36,
    declaredVertices: 1750,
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
    boundsHalfW: 0.14,
    boundsHalfD: 0.11,
    boundsHeight: 0.42,
    voxelSizeMeters: 0.019,
    declaredPrimitives: 38,
    declaredVertices: 2100,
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
    boundsHalfW: 0.12,
    boundsHalfD: 0.12,
    boundsHeight: 0.27,
    voxelSizeMeters: 0.019,
    declaredPrimitives: 34,
    declaredVertices: 1750,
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
    boundsHalfW: 0.13,
    boundsHalfD: 0.13,
    boundsHeight: 0.46,
    voxelSizeMeters: 0.019,
    declaredPrimitives: 38,
    declaredVertices: 1850,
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
    boundsHalfW: 0.12,
    boundsHalfD: 0.14,
    boundsHeight: 0.38,
    voxelSizeMeters: 0.019,
    declaredPrimitives: 36,
    declaredVertices: 1750,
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
    boundsHalfW: 0.12,
    boundsHalfD: 0.14,
    boundsHeight: 0.27,
    voxelSizeMeters: 0.019,
    declaredPrimitives: 34,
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
    boundsHalfW: 0.12,
    boundsHalfD: 0.11,
    boundsHeight: 0.27,
    voxelSizeMeters: 0.019,
    declaredPrimitives: 34,
    declaredVertices: 1750,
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
    boundsHalfW: 0.17,
    boundsHalfD: 0.11,
    boundsHeight: 0.29,
    voxelSizeMeters: 0.019,
    declaredPrimitives: 36,
    declaredVertices: 2050,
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
