/**
 * @file src/content/packs/wardrobe/route_c_soft_cloth_parts/sculptorsScarvesAndHair.js
 * V2 Sculpted 3D micro-voxel sculptors & Route C v2 soft-cloth specs for:
 *   - Group 3 (8 items): Scarves, Shawls & Waist Sashes (`scarf_sash`)
 *   - Group 4 (8 items): Long Hair, Ponytails & Twin Braids (`hair_cluster`)
 *
 * Uses 1-voxel-thin `sculptThinMembrane` ribbons, scarves, and hair curtains paired
 * with anatomically contoured cranial hair caps at fine 0.018-0.020m resolution.
 */

import {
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
// Group 3 Sculptors: 8 Scarves, Shawls & Waist Sashes (1-Voxel Flowing Ribbons)
// ============================================================================

function sculptLongWoolScarf(opts = {}) {
  const g = new SoftClothVoxelGrid(22, 26, 20, opts.voxelSize || 0.020, opts);
  g.sculptEllipticalBand({
    cx: 11,
    cz: 10,
    y0: 17,
    y1: 22,
    rx: 5.6,
    rz: 5.0,
    channel: CH_PRIMARY,
    shade: SHADE_LIGHT,
  });
  g.sculptEllipticalBand({
    cx: 11,
    cz: 10,
    y0: 19,
    y1: 19,
    rx: 5.8,
    rz: 5.2,
    channel: CH_SECONDARY,
    shade: SHADE_BASE,
  });
  g.sculptRibbonStrip(
    [
      { x: 9, y: 18, z: 14.5, halfW: 1.6 },
      { x: 8.5, y: 12, z: 15.3, halfW: 1.8 },
      { x: 8.2, y: 6, z: 14.6, halfW: 1.9 },
      { x: 8.0, y: 0, z: 15.2, halfW: 2.0 },
    ],
    { tipSecondarySegs: 1 }
  );
  g.sculptRibbonStrip(
    [
      { x: 13, y: 18, z: 5.5, halfW: 1.6 },
      { x: 13.4, y: 12, z: 4.5, halfW: 1.8 },
      { x: 13.6, y: 6, z: 5.2, halfW: 1.8 },
      { x: 13.8, y: 2, z: 4.4, halfW: 1.9 },
    ],
    { tipSecondarySegs: 1 }
  );
  g.fillBox(11, 17, 15, 12, 19, 16, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptTwinWaistRibbons(opts = {}) {
  const g = new SoftClothVoxelGrid(24, 28, 18, opts.voxelSize || 0.020, opts);
  g.sculptEllipticalBand({
    cx: 12,
    cz: 10,
    y0: 22,
    y1: 24,
    rx: 6.4,
    rz: 4.8,
    channel: CH_SECONDARY,
    shade: SHADE_BASE,
  });
  for (const sign of [-1, 1]) {
    const xBase = 12 + sign * 5.2;
    g.sculptRibbonStrip(
      [
        { x: xBase, y: 22, z: 7.0, halfW: 1.4 },
        { x: xBase + sign * 1.1, y: 15, z: 5.2, halfW: 1.7 },
        { x: xBase + sign * 1.8, y: 8, z: 4.0, halfW: 1.8 },
        { x: xBase + sign * 2.2, y: 0, z: 2.8, halfW: 1.5 },
      ],
      { tipSecondarySegs: 1, borderEdge: true }
    );
    const bx = Math.round(xBase);
    g.fillBox(bx - 1, 22, 6, bx, 24, 7, CH_FIXED, HW_AGED_BRASS);
  }
  return g;
}

function sculptHempSandwrapScarf(opts = {}) {
  const g = new SoftClothVoxelGrid(24, 24, 18, opts.voxelSize || 0.020, opts);
  g.sculptEllipticalBand({
    cx: 12,
    cz: 10,
    y0: 15,
    y1: 20,
    rx: 6.0,
    rz: 5.0,
    channel: CH_PRIMARY,
    shade: SHADE_BASE,
  });
  g.sculptFlutedCapeDrape({
    cx: 12,
    y0: 0,
    y1: 16,
    topHalfW: 5.5,
    bottomHalfW: 9.0,
    zShoulder: 5.5,
    zMid: 4.0,
    hemRows: 2,
    sideTrimCols: 1,
  });
  g.sculptClothMembrane(
    { x: 8, y: 16, z: 14.5 },
    { x: 16, y: 16, z: 14.5 },
    { x: 12, y: 8, z: 15.5 },
    { channel: CH_SECONDARY, shade: SHADE_LIGHT, steps: 16 }
  );
  g.sealThinShell6Connected();
  g.fillBox(11, 13, 15, 13, 15, 16, CH_FIXED, HW_BONE_SLIDER);
  return g;
}

function sculptKnightShoulderBaldric(opts = {}) {
  const g = new SoftClothVoxelGrid(24, 28, 16, opts.voxelSize || 0.020, opts);
  g.sculptRibbonStrip(
    [
      { x: 18, y: 25, z: 10, halfW: 1.6 },
      { x: 12, y: 19, z: 11.5, halfW: 1.8 },
      { x: 6, y: 12, z: 10, halfW: 1.7 },
    ],
    { borderEdge: true }
  );
  g.sculptRibbonStrip(
    [
      { x: 18, y: 25, z: 6, halfW: 1.6 },
      { x: 12, y: 19, z: 4.5, halfW: 1.8 },
      { x: 6, y: 12, z: 6, halfW: 1.7 },
    ],
    { borderEdge: true }
  );
  g.fillBox(17, 24, 6, 19, 25, 10, CH_PRIMARY, SHADE_LIGHT);
  g.fillBox(5, 11, 6, 7, 13, 10, CH_SECONDARY, SHADE_LIGHT);
  g.sculptRibbonStrip(
    [
      { x: 5.5, y: 12, z: 9.5, halfW: 1.2 },
      { x: 5.0, y: 6, z: 10.4, halfW: 1.4 },
      { x: 4.8, y: 0, z: 11.0, halfW: 1.1 },
    ],
    { tipSecondarySegs: 1 }
  );
  g.sculptRibbonStrip(
    [
      { x: 5.5, y: 12, z: 6.5, halfW: 1.2 },
      { x: 5.0, y: 6, z: 5.6, halfW: 1.4 },
      { x: 4.8, y: 0, z: 5.0, halfW: 1.1 },
    ],
    { tipSecondarySegs: 1 }
  );
  g.fillBox(17, 24, 10, 19, 26, 11, CH_FIXED, HW_VEINSILVER);
  g.setFixed(18, 25, 12, HW_STAR_GOLD);
  return g;
}

function sculptPlaidNeckwarmer(opts = {}) {
  const g = new SoftClothVoxelGrid(20, 18, 18, opts.voxelSize || 0.018, opts);
  g.sculptEllipticalBand({
    cx: 10,
    cz: 9,
    y0: 10,
    y1: 14,
    rx: 5.4,
    rz: 4.8,
    channel: CH_PRIMARY,
    shade: SHADE_BASE,
  });
  g.sculptEllipticalBand({
    cx: 10,
    cz: 9,
    y0: 12,
    y1: 12,
    rx: 5.5,
    rz: 4.9,
    channel: CH_SECONDARY,
    shade: SHADE_LIGHT,
  });
  g.sculptClothMembrane(
    { x: 5, y: 11, z: 13.2 },
    { x: 15, y: 11, z: 13.2 },
    { x: 10, y: 0, z: 14.6 },
    {
      channel: CH_PRIMARY,
      shade: SHADE_LIGHT,
      edgeChannel: CH_SECONDARY,
      edgeShade: SHADE_BASE,
      borderU: 0.16,
      borderV: 0.16,
      steps: 20,
    }
  );
  g.sealThinShell6Connected();
  g.fillBox(5, 11, 12, 6, 13, 14, CH_FIXED, HW_CARVED_WOOD);
  return g;
}

function sculptBeltedLongStreamers(opts = {}) {
  const g = new SoftClothVoxelGrid(24, 30, 18, opts.voxelSize || 0.020, opts);
  g.sculptEllipticalBand({
    cx: 12,
    cz: 10,
    y0: 23,
    y1: 27,
    rx: 6.4,
    rz: 4.8,
    channel: CH_SECONDARY,
    shade: SHADE_DARK,
  });
  g.sculptEllipticalBand({
    cx: 12,
    cz: 10,
    y0: 27,
    y1: 27,
    rx: 6.5,
    rz: 4.9,
    channel: CH_PRIMARY,
    shade: SHADE_LIGHT,
  });
  for (const sx of [8.5, 15.5]) {
    g.sculptRibbonStrip([
      { x: sx, y: 23, z: 5.5, halfW: 1.4 },
      { x: sx, y: 16, z: 4.2, halfW: 1.6 },
      { x: sx, y: 8, z: 3.2, halfW: 1.6 },
      { x: sx, y: 1, z: 2.2, halfW: 1.3 },
    ]);
    const bx = Math.round(sx);
    g.fillBox(bx - 1, 0, 2, bx + 1, 1, 2, CH_FIXED, HW_BRONZE_CLASP);
  }
  return g;
}

function sculptApothecarySleeveTies(opts = {}) {
  const g = new SoftClothVoxelGrid(24, 26, 16, opts.voxelSize || 0.019, opts);
  g.sculptRibbonStrip([
    { x: 5, y: 22, z: 7, halfW: 1.0 },
    { x: 12, y: 16, z: 5.2, halfW: 1.0 },
    { x: 19, y: 22, z: 7, halfW: 1.0 },
  ]);
  g.sculptRibbonStrip([
    { x: 5, y: 13, z: 7, halfW: 1.0 },
    { x: 12, y: 16, z: 5.2, halfW: 1.0 },
    { x: 19, y: 13, z: 7, halfW: 1.0 },
  ]);
  g.sculptClothMembrane(
    { x: 12, y: 16, z: 4.5 },
    { x: 7, y: 18, z: 3.8 },
    { x: 8, y: 14, z: 3.8 },
    { channel: CH_SECONDARY, shade: SHADE_LIGHT, steps: 14 }
  );
  g.sculptClothMembrane(
    { x: 12, y: 16, z: 4.5 },
    { x: 17, y: 18, z: 3.8 },
    { x: 16, y: 14, z: 3.8 },
    { channel: CH_SECONDARY, shade: SHADE_LIGHT, steps: 14 }
  );
  g.fillBox(11, 15, 4, 13, 17, 5, CH_FIXED, HW_AGED_BRASS);
  g.sculptRibbonStrip(
    [
      { x: 10.5, y: 15, z: 4.2, halfW: 0.9 },
      { x: 9.2, y: 7, z: 3.3, halfW: 1.1 },
      { x: 8.6, y: 0, z: 2.8, halfW: 1.0 },
    ],
    { channel: CH_SECONDARY }
  );
  g.sculptRibbonStrip([
    { x: 13.5, y: 15, z: 4.2, halfW: 0.9 },
    { x: 14.8, y: 7, z: 3.3, halfW: 1.1 },
    { x: 15.4, y: 0, z: 2.8, halfW: 1.0 },
  ]);
  return g;
}

function sculptDrapedBlessingStole(opts = {}) {
  const g = new SoftClothVoxelGrid(24, 26, 18, opts.voxelSize || 0.020, opts);
  g.sculptEllipticalBand({
    cx: 12,
    cz: 9,
    y0: 21,
    y1: 23,
    rx: 6.4,
    rz: 4.8,
    channel: CH_SECONDARY,
    shade: SHADE_BASE,
  });
  for (const sx of [7.5, 16.5]) {
    g.sculptRibbonStrip(
      [
        { x: sx, y: 21, z: 13.2, halfW: 1.8 },
        { x: sx, y: 14, z: 14.0, halfW: 1.9 },
        { x: sx, y: 7, z: 13.5, halfW: 2.0 },
        { x: sx, y: 0, z: 14.2, halfW: 1.8 },
      ],
      { tipSecondarySegs: 1, borderEdge: true }
    );
    const bx = Math.round(sx);
    g.fillBox(bx - 1, 20, 13, bx + 1, 22, 14, CH_FIXED, HW_STAR_GOLD);
  }
  return g;
}

// ============================================================================
// Group 4 Sculptors: 8 Long Hair, Ponytails & Twin Braids (Contoured Caps + Thin Locks)
// ============================================================================

function sculptHighLongPonytail(opts = {}) {
  const g = new SoftClothVoxelGrid(22, 26, 24, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 11, cz: 14, yBase: 14, yCrown: 23, rx: 5.5, rz: 5.8, partStyle: 'center' });
  g.fillBox(9, 19, 7, 13, 21, 9, CH_SECONDARY, SHADE_LIGHT);
  g.fillBox(10, 20, 6, 12, 22, 7, CH_FIXED, HW_AGED_BRASS);
  g.sculptRibbonStrip([
    { x: 11, y: 21, z: 6.5, halfW: 1.8 },
    { x: 11, y: 16, z: 4.2, halfW: 2.4 },
    { x: 11, y: 9, z: 3.0, halfW: 2.2 },
    { x: 11, y: 3, z: 3.6, halfW: 1.5 },
    { x: 11, y: 0, z: 4.2, halfW: 0.8 },
  ]);
  return g;
}

function sculptShoulderTwinBraids(opts = {}) {
  const g = new SoftClothVoxelGrid(24, 24, 20, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 12, cz: 10, yBase: 13, yCrown: 22, rx: 5.6, rz: 5.6, partStyle: 'center' });
  for (const sign of [-1, 1]) {
    const bx = 12 + sign * 5.8;
    g.sculptDyeSpine(
      [
        { x: 12 + sign * 5.0, y: 14, z: 9.5, rx: 1.35, ry: 1.2, rz: 1.35 },
        { x: bx, y: 9, z: 10.4, rx: 1.3, ry: 1.2, rz: 1.3 },
        { x: bx + sign * 0.4, y: 3, z: 11.2, rx: 1.05, ry: 1.1, rz: 1.05 },
        { x: bx + sign * 0.4, y: 0, z: 11.4, rx: 0.75, ry: 0.8, rz: 0.75 },
      ],
      { channel: CH_PRIMARY, shade: SHADE_BASE }
    );
    const ix = Math.round(bx + sign * 0.4);
    g.fillBox(ix - 1, 2, 10, ix + 1, 3, 12, CH_SECONDARY, SHADE_LIGHT);
    g.fillBox(ix, 3, 12, ix, 4, 13, CH_FIXED, HW_VEINSILVER);
  }
  return g;
}

function sculptStraightBackLongHair(opts = {}) {
  const g = new SoftClothVoxelGrid(24, 26, 20, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 12, cz: 11, yBase: 15, yCrown: 24, rx: 5.4, rz: 5.6, partStyle: 'center' });
  // Sleek 1-voxel-thin 3-flute straight waist-length hair curtain + lavender tie & wood barrette
  g.sculptPlanarMembraneRect(10, 0, 14, 17, 4, CH_PRIMARY, SHADE_LIGHT);
  g.sculptPlanarMembraneRect(7, 0, 9, 17, 5, CH_PRIMARY, SHADE_BASE);
  g.sculptPlanarMembraneRect(15, 0, 17, 17, 5, CH_PRIMARY, SHADE_BASE);
  g.sealLateralPleatSeams(0, 17);
  g.fillBox(7, 15, 4, 17, 16, 5, CH_SECONDARY, SHADE_LIGHT);
  g.fillBox(10, 15, 3, 14, 16, 4, CH_FIXED, HW_CARVED_WOOD);
  return g;
}

function sculptWavyFlowingLocks(opts = {}) {
  const g = new SoftClothVoxelGrid(24, 26, 20, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 12, cz: 11, yBase: 15, yCrown: 24, rx: 5.6, rz: 5.8, partStyle: 'side' });
  for (const xOff of [-4.2, 0, 4.2]) {
    g.sculptRibbonStrip([
      { x: 12 + xOff * 0.85, y: 18, z: 5.8, halfW: 2.2 },
      { x: 12 + xOff, y: 13, z: 4.2, halfW: 2.4 },
      { x: 12 + xOff * 1.05, y: 7, z: 5.2, halfW: 2.3 },
      { x: 12 + xOff, y: 0, z: 3.8, halfW: 1.8 },
    ]);
  }
  g.sculptEllipticalBand({
    cx: 12,
    cz: 11,
    y0: 21,
    y1: 22,
    rx: 5.4,
    rz: 5.6,
    channel: CH_SECONDARY,
    shade: SHADE_LIGHT,
    openFrontDeg: 110,
    frontSign: -1,
  });
  g.fillBox(6, 19, 13, 7, 21, 15, CH_FIXED, HW_AGED_BRASS);
  return g;
}

function sculptBraidedSilkPlait(opts = {}) {
  const g = new SoftClothVoxelGrid(22, 24, 20, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 11, cz: 11, yBase: 14, yCrown: 22, rx: 5.4, rz: 5.6, partStyle: 'center' });
  g.fillBox(10, 14, 4, 12, 16, 5, CH_FIXED, HW_STAR_GOLD);
  g.sculptDyeSpine(
    [
      { x: 11, y: 15, z: 5.2, rx: 1.5, ry: 1.2, rz: 1.3 },
      { x: 11, y: 9, z: 4.0, rx: 1.35, ry: 1.2, rz: 1.2 },
      { x: 11, y: 3, z: 3.2, rx: 1.0, ry: 1.0, rz: 1.0 },
    ],
    { channel: CH_PRIMARY, shade: SHADE_BASE, stripePeriod: 3 }
  );
  g.sculptRibbonStrip(
    [
      { x: 9.8, y: 4, z: 3.2, halfW: 0.7 },
      { x: 8.8, y: 0, z: 2.4, halfW: 0.8 },
    ],
    { channel: CH_SECONDARY }
  );
  g.sculptRibbonStrip(
    [
      { x: 12.2, y: 4, z: 3.2, halfW: 0.7 },
      { x: 13.2, y: 0, z: 2.4, halfW: 0.8 },
    ],
    { channel: CH_SECONDARY }
  );
  return g;
}

function sculptHighSwordsmanTopknot(opts = {}) {
  const g = new SoftClothVoxelGrid(22, 28, 20, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 11, cz: 11, yBase: 13, yCrown: 21, rx: 5.4, rz: 5.6, partStyle: 'center' });
  g.ellipsoid(11, 23, 9.5, 2.2, 2.6, 2.2, g.primaryColor(SHADE_DARK));
  g.sculptEllipticalBand({
    cx: 11,
    cz: 9.5,
    y0: 21,
    y1: 22,
    rx: 2.4,
    rz: 2.4,
    channel: CH_SECONDARY,
    shade: SHADE_LIGHT,
  });
  g.fillBox(6, 23, 9, 16, 23, 10, CH_FIXED, HW_CARVED_WOOD);
  g.sculptRibbonStrip([
    { x: 11, y: 21, z: 7.5, halfW: 1.6 },
    { x: 11, y: 13, z: 4.8, halfW: 1.9 },
    { x: 11, y: 5, z: 3.6, halfW: 1.6 },
    { x: 11, y: 0, z: 3.0, halfW: 1.0 },
  ]);
  g.sculptRibbonStrip(
    [
      { x: 9.2, y: 21, z: 8.0, halfW: 0.7 },
      { x: 8.2, y: 11, z: 4.4, halfW: 0.8 },
      { x: 7.8, y: 4, z: 3.4, halfW: 0.7 },
    ],
    { channel: CH_SECONDARY }
  );
  return g;
}

function sculptTwinLoopEarPlaits(opts = {}) {
  const g = new SoftClothVoxelGrid(24, 24, 20, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 12, cz: 10, yBase: 13, yCrown: 22, rx: 5.6, rz: 5.6, partStyle: 'center' });
  for (const sign of [-1, 1]) {
    const lx = 12 + sign * 5.8;
    g.sculptEllipticalBand({
      cx: lx,
      cz: 11.5,
      y0: 12,
      y1: 15,
      rx: 1.4,
      rz: 2.0,
      channel: CH_PRIMARY,
      shade: SHADE_LIGHT,
    });
    const ix = Math.round(lx);
    g.fillBox(ix - 1, 11, 11, ix + 1, 12, 13, CH_SECONDARY, SHADE_LIGHT);
    const pinX = sign < 0 ? ix - 1 : ix + 1;
    g.fillBox(pinX, 13, 11, pinX, 14, 13, CH_FIXED, HW_CYAN_CRYSTAL);
    g.sculptRibbonStrip(
      [
        { x: lx, y: 12, z: 12.2, halfW: 0.9 },
        { x: lx + sign * 0.3, y: 6, z: 12.8, halfW: 0.9 },
        { x: lx + sign * 0.4, y: 0, z: 13.2, halfW: 0.7 },
      ],
      { widthAxis: 'z' }
    );
  }
  return g;
}

function sculptChoppyBangsLongHair(opts = {}) {
  const g = new SoftClothVoxelGrid(24, 26, 20, opts.voxelSize || 0.019, opts);
  g.sculptCranialHairCap({ cx: 12, cz: 10, yBase: 14, yCrown: 23, rx: 5.6, rz: 5.6, partStyle: 'side' });
  for (const fx of [9, 11, 13, 15]) {
    const drop = fx % 4 === 1 ? 15 : 16;
    g.fillBox(fx, drop, 15, fx, 19, 15, CH_PRIMARY, SHADE_LIGHT);
  }
  g.sculptRibbonStrip([
    { x: 12, y: 17, z: 5.2, halfW: 4.2 },
    { x: 12, y: 10, z: 4.0, halfW: 3.0 },
  ]);
  g.fillBox(9, 9, 3, 15, 10, 5, CH_SECONDARY, SHADE_DARK);
  g.fillBox(11, 9, 2, 13, 10, 3, CH_FIXED, HW_DARK_IRON);
  g.sculptRibbonStrip([
    { x: 10.2, y: 9, z: 3.8, halfW: 1.6 },
    { x: 9.0, y: 0, z: 3.0, halfW: 1.4 },
  ]);
  g.sculptRibbonStrip([
    { x: 13.8, y: 9, z: 3.8, halfW: 1.6 },
    { x: 15.0, y: 0, z: 3.0, halfW: 1.4 },
  ]);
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
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.13,
    boundsHalfD: 0.13,
    boundsHeight: 0.46,
    declaredPrimitives: 34,
    declaredVertices: 1250,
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
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.20,
    boundsHalfD: 0.13,
    boundsHeight: 0.50,
    declaredPrimitives: 34,
    declaredVertices: 1450,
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
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.19,
    boundsHalfD: 0.14,
    boundsHeight: 0.42,
    declaredPrimitives: 36,
    declaredVertices: 1950,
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
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.17,
    boundsHalfD: 0.09,
    boundsHeight: 0.54,
    declaredPrimitives: 36,
    declaredVertices: 1950,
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
    voxelSizeMeters: 0.018,
    boundsHalfW: 0.11,
    boundsHalfD: 0.11,
    boundsHeight: 0.27,
    declaredPrimitives: 30,
    declaredVertices: 1150,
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
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.15,
    boundsHalfD: 0.14,
    boundsHeight: 0.56,
    declaredPrimitives: 34,
    declaredVertices: 1550,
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
    voxelSizeMeters: 0.019,
    boundsHalfW: 0.16,
    boundsHalfD: 0.06,
    boundsHeight: 0.44,
    declaredPrimitives: 32,
    declaredVertices: 1450,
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
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.14,
    boundsHalfD: 0.11,
    boundsHeight: 0.48,
    declaredPrimitives: 34,
    declaredVertices: 1150,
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
    voxelSizeMeters: 0.019,
    boundsHalfW: 0.11,
    boundsHalfD: 0.17,
    boundsHeight: 0.46,
    declaredPrimitives: 34,
    declaredVertices: 1650,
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
    voxelSizeMeters: 0.019,
    boundsHalfW: 0.15,
    boundsHalfD: 0.12,
    boundsHeight: 0.44,
    declaredPrimitives: 36,
    declaredVertices: 2100,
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
    voxelSizeMeters: 0.019,
    boundsHalfW: 0.13,
    boundsHalfD: 0.14,
    boundsHeight: 0.48,
    declaredPrimitives: 34,
    declaredVertices: 1750,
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
    voxelSizeMeters: 0.019,
    boundsHalfW: 0.14,
    boundsHalfD: 0.14,
    boundsHeight: 0.48,
    declaredPrimitives: 36,
    declaredVertices: 2050,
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
    voxelSizeMeters: 0.019,
    boundsHalfW: 0.11,
    boundsHalfD: 0.15,
    boundsHeight: 0.44,
    declaredPrimitives: 34,
    declaredVertices: 1700,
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
    voxelSizeMeters: 0.019,
    boundsHalfW: 0.11,
    boundsHalfD: 0.14,
    boundsHeight: 0.50,
    declaredPrimitives: 36,
    declaredVertices: 1950,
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
    voxelSizeMeters: 0.019,
    boundsHalfW: 0.15,
    boundsHalfD: 0.12,
    boundsHeight: 0.44,
    declaredPrimitives: 36,
    declaredVertices: 1900,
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
    voxelSizeMeters: 0.019,
    boundsHalfW: 0.14,
    boundsHalfD: 0.14,
    boundsHeight: 0.46,
    declaredPrimitives: 36,
    declaredVertices: 1600,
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
