/**
 * @file src/content/packs/wardrobe/route_c_cloaks_hair_expressions/sculptorsCloaksAndGear.js
 * 20 V2 Sculpted 3D micro-voxel sculptors & Route C specifications for Groups 1-3:
 * - Group 1: 8 Cloaks & Mantles (1-voxel-thin multi-panel fluted drapes, 0.022-0.024m)
 * - Group 2: 6 Scarves, Gorget & Robe Hems (1-voxel-thin ribbons & box-pleated skirts, 0.020-0.022m)
 * - Group 3: 6 Pauldrons, Travel Hats & Backpacks (contoured lames, brims & packs, 0.020-0.022m)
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
 * Group 1: Cloaks & Mantles (8 1-Voxel Fluted Membrane Sculptors)
 * ========================================================================== */

function sculptAshWoolCloak(opts = {}) {
  const g = new RouteCVoxelGrid(28, 42, 10, opts.voxelSize || 0.024, opts);
  g.sculptFlutedCapeDrape({
    cx: 14,
    y0: 0,
    y1: 36,
    topHalfW: 6,
    bottomHalfW: 11,
    zShoulder: 4,
    zMid: 3,
    hemRows: 2,
    sideTrimCols: 0,
  });
  g.sculptEllipticalBand({
    cx: 14,
    cz: 5,
    y0: 36,
    y1: 39,
    rx: 6,
    rz: 2,
    channel: CH_SECONDARY,
    shade: SHADE_BASE,
    openFrontDeg: 84,
    frontSign: 1,
  });
  g.fillBox(8, 36, 7, 20, 37, 7, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptOilskinCape(opts = {}) {
  const g = new RouteCVoxelGrid(28, 42, 10, opts.voxelSize || 0.024, opts);
  g.sculptFlutedCapeDrape({
    cx: 14,
    y0: 0,
    y1: 35,
    topHalfW: 6,
    bottomHalfW: 12,
    zShoulder: 4,
    zMid: 3,
    hemRows: 2,
    sideTrimCols: 0,
  });
  g.sculptPlanarMembraneRect(6, 25, 22, 35, 5, CH_SECONDARY, SHADE_BASE);
  g.sculptEllipticalBand({
    cx: 14,
    cz: 5,
    y0: 35,
    y1: 38,
    rx: 6,
    rz: 2,
    channel: CH_SECONDARY,
    shade: SHADE_DARK,
    openFrontDeg: 84,
    frontSign: 1,
  });
  g.fillBox(8, 35, 7, 20, 36, 7, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptFurCollarMantle(opts = {}) {
  const g = new RouteCVoxelGrid(28, 44, 10, opts.voxelSize || 0.024, opts);
  g.sculptFlutedCapeDrape({
    cx: 14,
    y0: 0,
    y1: 37,
    topHalfW: 6,
    bottomHalfW: 12,
    zShoulder: 4,
    zMid: 3,
    hemRows: 2,
    sideTrimCols: 1,
  });
  g.sculptEllipticalBand({
    cx: 14,
    cz: 5,
    y0: 37,
    y1: 41,
    rx: 6,
    rz: 2,
    channel: CH_SECONDARY,
    shade: SHADE_LIGHT,
    openFrontDeg: 78,
    frontSign: 1,
  });
  g.fillBox(8, 37, 7, 10, 39, 7, CH_FIXED, HW_DARK_IRON);
  g.fillBox(18, 37, 7, 20, 39, 7, CH_FIXED, HW_DARK_IRON);
  g.fillBox(10, 38, 7, 18, 38, 7, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptShortHuntCape(opts = {}) {
  const g = new RouteCVoxelGrid(26, 30, 10, opts.voxelSize || 0.022, opts);
  g.sculptFlutedCapeDrape({
    cx: 13,
    y0: 0,
    y1: 25,
    topHalfW: 5,
    bottomHalfW: 10,
    zShoulder: 4,
    zMid: 3,
    hemRows: 2,
    sideTrimCols: 1,
    asymmetricCut: { x0: 18, y0: 0, x1: 25, y1: 10 },
  });
  g.sculptEllipticalBand({
    cx: 13,
    cz: 5,
    y0: 25,
    y1: 28,
    rx: 5,
    rz: 2,
    channel: CH_SECONDARY,
    shade: SHADE_DARK,
    openFrontDeg: 84,
    frontSign: 1,
  });
  g.fillBox(8, 25, 6, 11, 27, 7, CH_FIXED, HW_BONE_TOGGLE);
  return g;
}

function sculptStarweaveMageCloak(opts = {}) {
  const g = new RouteCVoxelGrid(28, 44, 10, opts.voxelSize || 0.024, opts);
  g.sculptFlutedCapeDrape({
    cx: 14,
    y0: 0,
    y1: 38,
    topHalfW: 6,
    bottomHalfW: 12,
    zShoulder: 4,
    zMid: 3,
    hemRows: 2,
    sideTrimCols: 0,
    dorsalStripe: true,
  });
  g.sculptEllipticalBand({
    cx: 14,
    cz: 5,
    y0: 38,
    y1: 41,
    rx: 6,
    rz: 2,
    channel: CH_SECONDARY,
    shade: SHADE_LIGHT,
    openFrontDeg: 84,
    frontSign: 1,
  });
  for (const sy of [9, 17, 27, 34]) {
    const sz = sy > 20 ? 3 : 2;
    g.setFixed(14, sy, sz, HW_STAR_GOLD);
  }
  g.fillBox(8, 38, 7, 20, 39, 7, CH_FIXED, HW_STERLING_SILVER);
  return g;
}

function sculptIronclaspTravelCape(opts = {}) {
  const g = new RouteCVoxelGrid(28, 42, 10, opts.voxelSize || 0.024, opts);
  g.sculptFlutedCapeDrape({
    cx: 14,
    y0: 0,
    y1: 35,
    topHalfW: 6,
    bottomHalfW: 11,
    zShoulder: 4,
    zMid: 3,
    hemRows: 2,
    sideTrimCols: 1,
  });
  g.sculptEllipticalBand({
    cx: 14,
    cz: 5,
    y0: 35,
    y1: 38,
    rx: 6,
    rz: 2,
    channel: CH_PRIMARY,
    shade: SHADE_DARK,
    openFrontDeg: 82,
    frontSign: 1,
  });
  g.fillBox(8, 35, 7, 20, 37, 7, CH_FIXED, HW_DARK_IRON);
  return g;
}

function sculptDoubleCapelet(opts = {}) {
  const g = new RouteCVoxelGrid(28, 34, 10, opts.voxelSize || 0.022, opts);
  g.sculptFlutedCapeDrape({
    cx: 14,
    y0: 0,
    y1: 27,
    topHalfW: 6,
    bottomHalfW: 11,
    zShoulder: 4,
    zMid: 3,
    hemRows: 2,
    sideTrimCols: 0,
  });
  g.sculptPlanarMembraneRect(5, 17, 23, 27, 5, CH_SECONDARY, SHADE_LIGHT);
  g.sculptEllipticalBand({
    cx: 14,
    cz: 5,
    y0: 27,
    y1: 30,
    rx: 6,
    rz: 2,
    channel: CH_SECONDARY,
    shade: SHADE_BASE,
    openFrontDeg: 84,
    frontSign: 1,
  });
  g.fillBox(8, 27, 7, 20, 29, 7, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptSnowguardGreatcloak(opts = {}) {
  const g = new RouteCVoxelGrid(28, 44, 10, opts.voxelSize || 0.024, opts);
  g.sculptFlutedCapeDrape({
    cx: 14,
    y0: 0,
    y1: 37,
    topHalfW: 6,
    bottomHalfW: 12,
    zShoulder: 4,
    zMid: 3,
    hemRows: 3,
    sideTrimCols: 1,
  });
  g.sculptEllipticalBand({
    cx: 14,
    cz: 5,
    y0: 37,
    y1: 41,
    rx: 6,
    rz: 2,
    channel: CH_SECONDARY,
    shade: SHADE_LIGHT,
    openFrontDeg: 78,
    frontSign: 1,
  });
  g.fillBox(8, 37, 7, 20, 39, 7, CH_FIXED, HW_DARK_IRON);
  return g;
}

/* ============================================================================
 * Group 2: Scarves, Gorget & Robe Hems (6 1-Voxel Membrane Sculptors)
 * ========================================================================== */

function sculptPlaidWrapScarf(opts = {}) {
  const g = new RouteCVoxelGrid(20, 20, 18, opts.voxelSize || 0.020, opts);
  g.sculptEllipticalBand({ cx: 10, cz: 9, y0: 12, y1: 13, rx: 5, rz: 4.5, channel: CH_PRIMARY, shade: SHADE_DARK });
  g.sculptEllipticalBand({ cx: 10, cz: 9, y0: 14, y1: 15, rx: 5, rz: 4.5, channel: CH_SECONDARY, shade: SHADE_LIGHT });
  g.sculptEllipticalBand({ cx: 10, cz: 9, y0: 16, y1: 17, rx: 5, rz: 4.5, channel: CH_PRIMARY, shade: SHADE_BASE });
  g.sculptRibbonStrip(
    [
      { x: 8.5, y: 12, z: 13.5, halfW: 1.8 },
      { x: 8.2, y: 8, z: 14.2, halfW: 1.9 },
      { x: 8.0, y: 4, z: 13.6, halfW: 1.9 },
      { x: 8.0, y: 0, z: 14.2, halfW: 1.8 },
    ],
    { alternatePlaid: true, tipSecondarySegs: 1 }
  );
  g.fillBox(10, 12, 13, 12, 14, 14, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptChunkyWoolMuffler(opts = {}) {
  const g = new RouteCVoxelGrid(20, 22, 18, opts.voxelSize || 0.020, opts);
  g.sculptEllipticalBand({ cx: 10, cz: 9, y0: 14, y1: 15, rx: 5, rz: 4.5, channel: CH_PRIMARY, shade: SHADE_DARK });
  g.sculptEllipticalBand({ cx: 10, cz: 9, y0: 16, y1: 18, rx: 5, rz: 4.5, channel: CH_PRIMARY, shade: SHADE_BASE });
  g.sculptEllipticalBand({ cx: 10, cz: 9, y0: 19, y1: 19, rx: 5, rz: 4.5, channel: CH_SECONDARY, shade: SHADE_LIGHT });
  g.sculptRibbonStrip(
    [
      { x: 11.5, y: 14, z: 13.5, halfW: 1.6 },
      { x: 11.8, y: 7, z: 14.3, halfW: 1.8 },
      { x: 12.0, y: 0, z: 13.8, halfW: 1.7 },
    ],
    { tipSecondarySegs: 1 }
  );
  g.sculptRibbonStrip(
    [
      { x: 8.5, y: 14, z: 4.5, halfW: 1.6 },
      { x: 8.2, y: 8, z: 3.7, halfW: 1.7 },
      { x: 8.0, y: 2, z: 4.2, halfW: 1.6 },
    ],
    { tipSecondarySegs: 1 }
  );
  g.fillBox(9, 13, 13, 11, 15, 14, CH_FIXED, HW_BONE_TOGGLE);
  return g;
}

function sculptLeatherGorget(opts = {}) {
  const g = new RouteCVoxelGrid(22, 16, 18, opts.voxelSize || 0.020, opts);
  g.sculptEllipticalBand({ cx: 11, cz: 9, y0: 0, y1: 2, rx: 7, rz: 6, channel: CH_SECONDARY, shade: SHADE_BASE });
  g.sculptEllipticalBand({ cx: 11, cz: 9, y0: 2, y1: 5, rx: 6.5, rz: 5.5, channel: CH_PRIMARY, shade: SHADE_DARK });
  g.sculptEllipticalBand({ cx: 11, cz: 9, y0: 5, y1: 10, rx: 5, rz: 4.5, channel: CH_PRIMARY, shade: SHADE_BASE });
  g.sculptEllipticalBand({ cx: 11, cz: 9, y0: 11, y1: 12, rx: 5, rz: 4.5, channel: CH_SECONDARY, shade: SHADE_LIGHT });
  g.fillBox(5, 5, 4, 17, 5, 5, CH_PRIMARY, SHADE_DARK);
  g.fillBox(5, 5, 13, 17, 5, 14, CH_PRIMARY, SHADE_DARK);
  g.fillBox(5, 5, 5, 6, 5, 13, CH_PRIMARY, SHADE_DARK);
  g.fillBox(16, 5, 5, 17, 5, 13, CH_PRIMARY, SHADE_DARK);
  g.fillBox(4, 3, 8, 5, 5, 10, CH_FIXED, HW_DARK_IRON);
  g.fillBox(17, 3, 8, 18, 5, 10, CH_FIXED, HW_DARK_IRON);
  g.fillBox(10, 3, 14, 12, 4, 15, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptSlitRobeHem(opts = {}) {
  const g = new RouteCVoxelGrid(22, 30, 18, opts.voxelSize || 0.022, opts);
  g.sculptFlutedSkirtShell({
    cx: 11,
    cz: 9,
    y0: 0,
    y1: 24,
    topRx: 5,
    topRz: 4,
    bottomRx: 7,
    bottomRz: 6,
    hemRows: 2,
    sideSlits: true,
  });
  g.sculptEllipticalBand({ cx: 11, cz: 9, y0: 24, y1: 27, rx: 5, rz: 4, channel: CH_SECONDARY, shade: SHADE_BASE });
  g.fillBox(10, 24, 13, 12, 27, 14, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptPleatedBattleKilt(opts = {}) {
  const g = new RouteCVoxelGrid(22, 20, 16, opts.voxelSize || 0.022, opts);
  g.sculptFlutedSkirtShell({
    cx: 11,
    cz: 8,
    y0: 0,
    y1: 15,
    topRx: 5,
    topRz: 4,
    bottomRx: 7,
    bottomRz: 5,
    hemRows: 2,
    sideSlits: false,
  });
  g.sculptEllipticalBand({ cx: 11, cz: 8, y0: 15, y1: 18, rx: 5, rz: 4, channel: CH_SECONDARY, shade: SHADE_DARK });
  g.fillBox(10, 15, 12, 12, 18, 13, CH_FIXED, HW_DARK_IRON);
  g.setFixed(10, 16, 13, HW_AGED_BRASS);
  g.setFixed(12, 16, 13, HW_AGED_BRASS);
  return g;
}

function sculptTrimmedWaistTabard(opts = {}) {
  const g = new RouteCVoxelGrid(22, 26, 18, opts.voxelSize || 0.020, opts);
  g.sculptEllipticalBand({ cx: 11, cz: 9, y0: 19, y1: 22, rx: 6, rz: 4.5, channel: CH_SECONDARY, shade: SHADE_BASE });
  g.sculptPlanarMembraneRect(8, 2, 14, 19, 14, CH_PRIMARY, SHADE_BASE);
  g.sculptPlanarMembraneRect(7, 0, 15, 2, 14, CH_SECONDARY, SHADE_LIGHT);
  g.sculptPlanarMembraneRect(8, 2, 14, 19, 4, CH_PRIMARY, SHADE_DARK);
  g.sculptPlanarMembraneRect(7, 0, 15, 2, 4, CH_SECONDARY, SHADE_LIGHT);
  g.fillBox(10, 19, 13, 12, 22, 15, CH_FIXED, HW_STAR_GOLD);
  return g;
}

/* ============================================================================
 * Group 3: Pauldrons, Travel Hats & Backpacks (6 Contoured Craft Sculptors)
 * ========================================================================== */

function sculptSingleIronPauldron(opts = {}) {
  const g = new RouteCVoxelGrid(26, 20, 16, opts.voxelSize || 0.022, opts);
  g.sculptRibbonStrip(
    [
      { x: 7, y: 15, z: 11, halfW: 1.3 },
      { x: 14, y: 10, z: 11, halfW: 1.3 },
      { x: 21, y: 5, z: 11, halfW: 1.3 },
    ],
    { channel: CH_SECONDARY }
  );
  g.sculptRibbonStrip(
    [
      { x: 7, y: 15, z: 5, halfW: 1.3 },
      { x: 14, y: 10, z: 5, halfW: 1.3 },
      { x: 21, y: 5, z: 5, halfW: 1.3 },
    ],
    { channel: CH_SECONDARY }
  );
  g.fillBox(20, 4, 5, 22, 6, 11, CH_SECONDARY, SHADE_DARK);
  g.sculptLateralMembraneRect(3, 0, 5, 10, 11, CH_SECONDARY, SHADE_BASE);
  g.sculptHorizontalMembraneRect(3, 4, 9, 12, 11, CH_PRIMARY, SHADE_BASE);
  g.sculptLateralMembraneRect(3, 7, 4, 11, 12, CH_PRIMARY, SHADE_DARK);
  g.sculptHorizontalMembraneRect(2, 4, 8, 12, 13, CH_FIXED, HW_DARK_IRON);
  g.sculptHorizontalMembraneRect(3, 5, 9, 11, 15, CH_FIXED, HW_DARK_IRON);
  g.sculptLateralMembraneRect(2, 9, 4, 13, 12, CH_FIXED, HW_DARK_IRON);
  g.fillBox(3, 11, 5, 8, 15, 11, CH_PRIMARY, SHADE_BASE);
  g.fillBox(13, 9, 11, 15, 11, 12, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptHidePauldronMantle(opts = {}) {
  const g = new RouteCVoxelGrid(28, 18, 16, opts.voxelSize || 0.022, opts);
  g.sculptEllipticalBand({ cx: 14, cz: 8, y0: 9, y1: 12, rx: 7, rz: 4.5, channel: CH_SECONDARY, shade: SHADE_DARK });
  for (const [xIn, xOut] of [
    [8, 2],
    [20, 26],
  ]) {
    const xa = Math.min(xIn, xOut);
    const xb = Math.max(xIn, xOut);
    g.sculptHorizontalMembraneRect(xa, 4, xb, 12, 13, CH_PRIMARY, SHADE_LIGHT);
    g.sculptPlanarMembraneRect(xa, 3, xb, 13, 4, CH_PRIMARY, SHADE_DARK);
    g.sculptPlanarMembraneRect(xa, 3, xb, 13, 12, CH_PRIMARY, SHADE_BASE);
    g.sculptLateralMembraneRect(xOut, 3, 4, 13, 12, CH_PRIMARY, SHADE_BASE);
    g.sculptLateralMembraneRect(xOut, 0, 5, 3, 11, CH_SECONDARY, SHADE_LIGHT);
  }
  g.fillBox(13, 9, 12, 15, 12, 13, CH_FIXED, HW_DARK_IRON);
  g.fillBox(6, 12, 12, 7, 14, 13, CH_FIXED, HW_BONE_TOGGLE);
  g.fillBox(21, 12, 12, 22, 14, 13, CH_FIXED, HW_BONE_TOGGLE);
  return g;
}

function sculptWidebrimTravelHat(opts = {}) {
  const g = new RouteCVoxelGrid(26, 14, 26, opts.voxelSize || 0.022, opts);
  // Crisp octagonal-chamfered 1-voxel-thin felt sun-and-rain brim with piped outer border
  for (let vz = 3; vz <= 23; vz += 1) {
    for (let vx = 3; vx <= 23; vx += 1) {
      const adx = Math.abs(vx - 13);
      const adz = Math.abs(vz - 13);
      if (adx > 10 || adz > 10 || adx + adz > 15) continue;
      if (adx <= 4 && adz <= 4) continue;
      const onRim = adx === 10 || adz === 10 || adx + adz === 15;
      if (onRim) g.setSecondary(vx, 0, vz, SHADE_LIGHT);
      else g.setPrimary(vx, 0, vz, SHADE_DARK);
    }
  }
  // Contoured ochre hatband + pinched felt travel crown with clean planar inner head socket
  g.sculptEllipticalBand({ cx: 13, cz: 13, y0: 1, y1: 3, rx: 5, rz: 5.5, channel: CH_SECONDARY, shade: SHADE_BASE });
  g.fillBox(8, 4, 8, 18, 9, 18, CH_PRIMARY, SHADE_BASE);
  g.fillBox(9, 10, 9, 17, 11, 17, CH_PRIMARY, SHADE_LIGHT);
  g.fillBox(12, 11, 10, 14, 11, 16, CH_PRIMARY, SHADE_DARK);
  g.fillBox(9, 1, 9, 17, 8, 17, CH_EMPTY);
  g.fillBox(12, 1, 19, 14, 3, 20, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptFeatheredHunterHat(opts = {}) {
  const g = new RouteCVoxelGrid(24, 18, 26, opts.voxelSize || 0.020, opts);
  for (let vz = 4; vz <= 21; vz += 1) {
    for (let vx = 4; vx <= 19; vx += 1) {
      const dx = (vx - 12) / 7.5;
      const dz = (vz - 13) / 8.8;
      if (dx * dx + dz * dz > 1.0) continue;
      if (Math.abs(vx - 12) <= 3.8 && Math.abs(vz - 13) <= 4.2) continue;
      const vy = vx <= 6 ? 1 : 0;
      g.setPrimary(vx, vy, vz, SHADE_DARK);
    }
  }
  g.sculptLateralMembraneRect(4, 1, 8, 6, 18, CH_PRIMARY, SHADE_BASE);
  g.sculptEllipticalBand({ cx: 12, cz: 13, y0: 1, y1: 3, rx: 5, rz: 5.5, channel: CH_SECONDARY, shade: SHADE_BASE });
  g.fillBox(8, 4, 8, 16, 9, 18, CH_PRIMARY, SHADE_BASE);
  g.fillBox(9, 10, 9, 15, 10, 17, CH_PRIMARY, SHADE_LIGHT);
  g.fillBox(9, 1, 9, 15, 7, 17, CH_EMPTY);
  g.fillBox(5, 3, 12, 6, 5, 14, CH_FIXED, HW_AGED_BRASS);
  g.sculptClothMembrane(
    { x: 5, y: 5, z: 13 },
    { x: 5, y: 7, z: 15 },
    { x: 5, y: 16, z: 8 },
    { channel: CH_FIXED, fixedHex: HW_WHITE_FEATHER, steps: 16 }
  );
  g.sealThinShell6Connected();
  return g;
}

function sculptOxhideRucksack(opts = {}) {
  const g = new RouteCVoxelGrid(22, 26, 18, opts.voxelSize || 0.022, opts);
  g.fillBox(5, 6, 10, 7, 22, 11, CH_SECONDARY, SHADE_DARK);
  g.fillBox(15, 6, 10, 17, 22, 11, CH_SECONDARY, SHADE_DARK);
  g.fillBox(5, 21, 9, 7, 22, 14, CH_SECONDARY, SHADE_DARK);
  g.fillBox(15, 21, 9, 17, 22, 14, CH_SECONDARY, SHADE_DARK);
  g.fillBox(5, 6, 9, 7, 7, 14, CH_SECONDARY, SHADE_DARK);
  g.fillBox(15, 6, 9, 17, 7, 14, CH_SECONDARY, SHADE_DARK);
  g.fillBox(5, 0, 3, 17, 20, 10, CH_PRIMARY, SHADE_BASE);
  g.fillBox(6, 2, 4, 16, 18, 9, CH_EMPTY);
  g.fillBox(5, 17, 2, 17, 23, 10, CH_SECONDARY, SHADE_LIGHT);
  g.fillBox(6, 17, 4, 16, 21, 9, CH_EMPTY);
  g.fillBox(7, 4, 2, 8, 22, 2, CH_SECONDARY, SHADE_DARK);
  g.fillBox(14, 4, 2, 15, 22, 2, CH_SECONDARY, SHADE_DARK);
  g.fillBox(7, 13, 1, 8, 15, 2, CH_FIXED, HW_AGED_BRASS);
  g.fillBox(14, 13, 1, 15, 15, 2, CH_FIXED, HW_AGED_BRASS);
  g.fillBox(3, 2, 4, 4, 10, 8, CH_FIXED, HW_SADDLE_FIXED);
  return g;
}

function sculptMarchBedrollPack(opts = {}) {
  const g = new RouteCVoxelGrid(24, 24, 18, opts.voxelSize || 0.022, opts);
  g.fillBox(6, 5, 10, 8, 19, 11, CH_SECONDARY, SHADE_DARK);
  g.fillBox(16, 5, 10, 18, 19, 11, CH_SECONDARY, SHADE_DARK);
  g.fillBox(6, 18, 9, 8, 19, 14, CH_SECONDARY, SHADE_DARK);
  g.fillBox(16, 18, 9, 18, 19, 14, CH_SECONDARY, SHADE_DARK);
  g.fillBox(6, 5, 9, 8, 6, 14, CH_SECONDARY, SHADE_DARK);
  g.fillBox(16, 5, 9, 18, 6, 14, CH_SECONDARY, SHADE_DARK);
  g.fillBox(6, 0, 4, 18, 16, 10, CH_PRIMARY, SHADE_BASE);
  g.fillBox(7, 2, 5, 17, 14, 9, CH_EMPTY);
  g.sculptDyeSpine(
    [
      { x: 4, y: 18.5, z: 7, rx: 1.6, ry: 2.3, rz: 2.5 },
      { x: 12, y: 18.5, z: 7, rx: 1.8, ry: 2.3, rz: 2.5 },
      { x: 20, y: 18.5, z: 7, rx: 1.6, ry: 2.3, rz: 2.5 },
    ],
    { channel: CH_SECONDARY, shade: SHADE_LIGHT }
  );
  g.fillBox(8, 16, 4, 9, 21, 10, CH_FIXED, HW_SADDLE_FIXED);
  g.fillBox(15, 16, 4, 16, 21, 10, CH_FIXED, HW_SADDLE_FIXED);
  g.fillBox(8, 18, 3, 9, 19, 4, CH_FIXED, HW_DARK_IRON);
  g.fillBox(15, 18, 3, 16, 19, 4, CH_FIXED, HW_DARK_IRON);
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
    boundsHalfW: 0.28,
    boundsHalfD: 0.072,
    boundsHeight: 0.96,
    voxelSizeMeters: 0.024,
    declaredPrimitives: 36,
    declaredVertices: 1750,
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
    boundsHalfW: 0.30,
    boundsHalfD: 0.072,
    boundsHeight: 0.94,
    voxelSizeMeters: 0.024,
    declaredPrimitives: 38,
    declaredVertices: 1850,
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
    boundsHalfW: 0.30,
    boundsHalfD: 0.072,
    boundsHeight: 1.01,
    voxelSizeMeters: 0.024,
    declaredPrimitives: 38,
    declaredVertices: 1850,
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
    boundsHalfW: 0.23,
    boundsHalfD: 0.066,
    boundsHeight: 0.64,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 34,
    declaredVertices: 1550,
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
    boundsHalfW: 0.30,
    boundsHalfD: 0.072,
    boundsHeight: 1.01,
    voxelSizeMeters: 0.024,
    declaredPrimitives: 40,
    declaredVertices: 1950,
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
    boundsHalfW: 0.28,
    boundsHalfD: 0.072,
    boundsHeight: 0.94,
    voxelSizeMeters: 0.024,
    declaredPrimitives: 36,
    declaredVertices: 1750,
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
    boundsHalfW: 0.25,
    boundsHalfD: 0.066,
    boundsHeight: 0.68,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 36,
    declaredVertices: 1750,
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
    boundsHalfW: 0.30,
    boundsHalfD: 0.072,
    boundsHeight: 1.01,
    voxelSizeMeters: 0.024,
    declaredPrimitives: 38,
    declaredVertices: 1850,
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
    boundsHalfW: 0.12,
    boundsHalfD: 0.11,
    boundsHeight: 0.36,
    voxelSizeMeters: 0.020,
    declaredPrimitives: 32,
    declaredVertices: 1350,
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
    boundsHalfW: 0.13,
    boundsHalfD: 0.12,
    boundsHeight: 0.40,
    voxelSizeMeters: 0.020,
    declaredPrimitives: 34,
    declaredVertices: 1450,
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
    boundsHalfW: 0.15,
    boundsHalfD: 0.13,
    boundsHeight: 0.26,
    voxelSizeMeters: 0.020,
    declaredPrimitives: 36,
    declaredVertices: 1950,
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
    boundsHalfW: 0.15,
    boundsHalfD: 0.17,
    boundsHeight: 0.62,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 38,
    declaredVertices: 2050,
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
    boundsHalfW: 0.17,
    boundsHalfD: 0.15,
    boundsHeight: 0.42,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 38,
    declaredVertices: 2080,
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
    boundsHalfW: 0.13,
    boundsHalfD: 0.12,
    boundsHeight: 0.46,
    voxelSizeMeters: 0.020,
    declaredPrimitives: 34,
    declaredVertices: 1350,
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
    boundsHalfW: 0.23,
    boundsHalfD: 0.10,
    boundsHeight: 0.35,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 36,
    declaredVertices: 1650,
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
    boundsHalfW: 0.28,
    boundsHalfD: 0.11,
    boundsHeight: 0.33,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 38,
    declaredVertices: 1750,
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
    boundsHalfW: 0.23,
    boundsHalfD: 0.23,
    boundsHeight: 0.26,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 38,
    declaredVertices: 1950,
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
    boundsHalfW: 0.16,
    boundsHalfD: 0.18,
    boundsHeight: 0.34,
    voxelSizeMeters: 0.020,
    declaredPrimitives: 36,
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
    boundsHalfW: 0.17,
    boundsHalfD: 0.16,
    boundsHeight: 0.53,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 36,
    declaredVertices: 1550,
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
    boundsHalfW: 0.21,
    boundsHalfD: 0.14,
    boundsHeight: 0.48,
    voxelSizeMeters: 0.022,
    declaredPrimitives: 36,
    declaredVertices: 1850,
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
