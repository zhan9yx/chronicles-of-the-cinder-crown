/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/sculptorsCraftsAndMusic.js
 * V2 Sculpted Micro-Voxel & Baked-AO Sculptors and Specs for:
 *   - Group 1 (8 items, category: 'relic'): Ceramics, Brocade & Horology Fine Crafts
 *   - Group 2 (8 items, category: 'weapon_tool'): Eight Master Musical Instruments
 */

import {
  ArtisanVoxelGrid,
  MAT_GLOSS,
  MAT_MATTE,
  PALETTE,
} from './artisanVoxelMesher.js';

// ============================================================================
// Group 1 Sculptors: 8 Ceramics, Brocade & Horology Fine Crafts
// ============================================================================

function sculptCeladonTwinLugVase() {
  const g = new ArtisanVoxelGrid(20, 26, 20, 0.016);
  g.sculptDisplayPlinth(3, 3, 16, 16, PALETTE.walnut, PALETTE.crimson, PALETTE.brass.base);
  // Waisted Longquan celadon vase with crackle band & hollow flared mouth
  g.sculptProfileStack(10, 10, [
    [4, 5, 4, 4, 0, MAT_GLOSS, PALETTE.celadon.deep],
    [6, 7, 3, 3, 0, MAT_GLOSS, PALETTE.celadon.dark],
    [8, 13, 5, 5, 0, MAT_GLOSS, PALETTE.celadon.base],
    [14, 15, 4, 4, 0, MAT_GLOSS, PALETTE.celadon.light],
    [16, 21, 2, 2, 0, MAT_GLOSS, PALETTE.celadon.base],
    [22, 23, 4, 4, 2, MAT_GLOSS, PALETTE.porcelain.light],
  ]);
  g.octagonalSlice(10, 10, 11, 11, 5, 5, 1, MAT_GLOSS, PALETTE.celadon.deep);
  // Twin sculpted curved bronze lug ears with golden pendant loops
  g.sculptCurvedSpine(
    [
      { x: 8, y: 20, z: 10, r: 0.6 },
      { x: 5, y: 19, z: 10, r: 0.6 },
      { x: 5, y: 15, z: 10, r: 0.6 },
      { x: 7, y: 14, z: 10, r: 0.6 },
    ],
    [PALETTE.copper.light, PALETTE.copper.base],
    MAT_GLOSS
  );
  g.sculptCurvedSpine(
    [
      { x: 12, y: 20, z: 10, r: 0.6 },
      { x: 15, y: 19, z: 10, r: 0.6 },
      { x: 15, y: 15, z: 10, r: 0.6 },
      { x: 13, y: 14, z: 10, r: 0.6 },
    ],
    [PALETTE.copper.light, PALETTE.copper.base],
    MAT_GLOSS
  );
  g.box(4, 14, 9, 5, 15, 11, MAT_GLOSS, PALETTE.gold.light);
  g.box(15, 14, 9, 16, 15, 11, MAT_GLOSS, PALETTE.gold.light);
  return g;
}

function sculptGoldthreadBrocadeRug() {
  const g = new ArtisanVoxelGrid(28, 26, 20, 0.015);
  g.box(2, 0, 4, 6, 2, 15, MAT_MATTE, PALETTE.walnut.deep);
  g.box(21, 0, 4, 25, 2, 15, MAT_MATTE, PALETTE.walnut.deep);
  g.box(4, 1, 7, 23, 2, 13, MAT_MATTE, PALETTE.walnut.base);
  g.box(4, 2, 6, 5, 22, 8, MAT_MATTE, PALETTE.walnut.light);
  g.box(22, 2, 6, 23, 22, 8, MAT_MATTE, PALETTE.walnut.light);
  g.box(2, 20, 5, 25, 22, 9, MAT_MATTE, PALETTE.mahogany.base);
  g.box(1, 20, 6, 2, 23, 8, MAT_GLOSS, PALETTE.gold.light);
  g.box(25, 20, 6, 26, 23, 8, MAT_GLOSS, PALETTE.gold.light);
  g.box(6, 19, 8, 21, 23, 10, MAT_MATTE, PALETTE.crimson.dark);
  for (let vy = 3; vy <= 20; vy += 1) {
    const zShift = vy < 7 ? 12 - Math.floor((vy - 3) * 0.5) : 9;
    g.box(6, vy, zShift, 21, vy, zShift + 1, MAT_MATTE, PALETTE.crimson.base);
    g.set(7, vy, zShift + 1, MAT_MATTE, PALETTE.cobalt.base);
    g.set(20, vy, zShift + 1, MAT_MATTE, PALETTE.cobalt.base);
  }
  for (const cy of [7, 12, 17]) {
    const fz = cy < 7 ? 12 : 10;
    g.box(11, cy - 1, fz, 16, cy + 1, fz + 1, MAT_GLOSS, PALETTE.gold.base);
    g.box(13, cy, fz + 1, 14, cy, fz + 1, MAT_GLOSS, PALETTE.gold.light);
    g.set(10, cy, fz + 1, MAT_MATTE, PALETTE.emerald.light);
    g.set(17, cy, fz + 1, MAT_MATTE, PALETTE.emerald.light);
  }
  g.box(6, 2, 12, 21, 3, 15, MAT_MATTE, PALETTE.cobalt.dark);
  for (let vx = 6; vx <= 21; vx += 2) {
    g.box(vx, 1, 15, vx, 2, 16, MAT_GLOSS, PALETTE.amber.light);
  }
  return g;
}

function sculptBrassChimeMusicBox() {
  const g = new ArtisanVoxelGrid(26, 24, 24, 0.014);
  g.sculptDisplayPlinth(3, 3, 22, 20, PALETTE.mahogany, PALETTE.cobalt, PALETTE.gold.base);
  g.box(5, 4, 6, 20, 11, 17, MAT_GLOSS, PALETTE.brass.base);
  g.box(6, 5, 7, 19, 10, 16, MAT_MATTE, PALETTE.walnut.dark);
  g.clearBox(7, 7, 8, 18, 11, 15);
  for (const [cx, cz] of [[5, 6], [20, 6], [5, 17], [20, 17]]) {
    g.box(cx, 4, cz, cx, 12, cz, MAT_GLOSS, PALETTE.gold.light);
  }
  g.box(8, 7, 12, 15, 8, 14, MAT_GLOSS, PALETTE.veinsilver.dark);
  for (let tx = 8; tx <= 15; tx += 1) {
    if ((tx & 1) === 0) g.set(tx, 8, 11, MAT_GLOSS, PALETTE.veinsilver.light);
  }
  g.box(8, 8, 9, 15, 10, 10, MAT_GLOSS, PALETTE.gold.base);
  for (let px = 9; px <= 14; px += 2) {
    g.set(px, 11, 9, MAT_GLOSS, PALETTE.gold.light);
  }
  g.box(16, 7, 9, 18, 10, 14, MAT_GLOSS, PALETTE.copper.base);
  g.set(17, 10, 11, MAT_GLOSS, PALETTE.cyanGlass.light);
  g.box(5, 11, 5, 20, 20, 6, MAT_GLOSS, PALETTE.brass.light);
  g.box(7, 13, 6, 18, 18, 6, MAT_MATTE, PALETTE.crimson.base);
  g.box(10, 15, 6, 15, 16, 7, MAT_GLOSS, PALETTE.gold.light);
  g.box(21, 7, 11, 23, 8, 12, MAT_GLOSS, PALETTE.gold.base);
  g.box(23, 5, 11, 24, 10, 12, MAT_GLOSS, PALETTE.gold.light);
  return g;
}

function sculptOpenworkPocketWatch() {
  const g = new ArtisanVoxelGrid(24, 26, 20, 0.014);
  g.sculptDisplayPlinth(3, 3, 20, 16, PALETTE.ebony, PALETTE.crimson, PALETTE.brass.base);
  g.box(8, 4, 6, 15, 15, 8, MAT_MATTE, PALETTE.walnut.base);
  g.box(9, 4, 8, 14, 6, 12, MAT_MATTE, PALETTE.crimson.dark);
  for (let vy = 5; vy <= 19; vy += 1) {
    const dy = Math.abs(vy - 12);
    const halfW = dy <= 3 ? 7 : dy <= 5 ? 6 : 4;
    g.box(12 - halfW, vy, 8, 12 + halfW, vy, 10, MAT_GLOSS, PALETTE.brass.base);
    if (vy >= 6 && vy <= 18) {
      const inW = Math.max(2, halfW - 1);
      g.box(12 - inW, vy, 10, 12 + inW, vy, 11, MAT_MATTE, PALETTE.porcelain.light);
    }
  }
  g.box(9, 8, 11, 15, 13, 11, MAT_MATTE, PALETTE.obsidian.base);
  g.box(10, 9, 11, 14, 12, 12, MAT_GLOSS, PALETTE.gold.base);
  g.set(11, 10, 12, MAT_GLOSS, PALETTE.copper.light);
  g.set(13, 11, 12, MAT_GLOSS, PALETTE.veinsilver.light);
  g.set(12, 11, 12, MAT_GLOSS, PALETTE.crimson.light);
  g.stepLine6Connected(12, 12, 12, 9, 15, 12, MAT_GLOSS, PALETTE.cobalt.dark, 0, 0);
  g.stepLine6Connected(12, 12, 12, 16, 15, 12, MAT_GLOSS, PALETTE.cobalt.base, 0, 0);
  g.set(12, 17, 11, MAT_MATTE, PALETTE.ebony.base);
  g.box(11, 20, 9, 13, 21, 10, MAT_GLOSS, PALETTE.gold.light);
  g.sculptCurvedSpine(
    [
      { x: 10, y: 21, z: 9, r: 0.6 },
      { x: 9, y: 23, z: 9, r: 0.6 },
      { x: 12, y: 24, z: 9, r: 0.6 },
      { x: 15, y: 23, z: 9, r: 0.6 },
      { x: 14, y: 21, z: 9, r: 0.6 },
    ],
    [PALETTE.veinsilver.light],
    MAT_GLOSS
  );
  return g;
}

function sculptStainedGlazeGoblet() {
  const g = new ArtisanVoxelGrid(22, 26, 22, 0.015);
  g.sculptDisplayPlinth(4, 4, 17, 17, PALETTE.walnut, PALETTE.parchment, PALETTE.brass.base);
  g.sculptProfileStack(11, 11, [
    [4, 5, 4, 4, 0, MAT_GLOSS, PALETTE.cyanGlass.dark],
    [6, 6, 3, 3, 0, MAT_GLOSS, PALETTE.gold.base],
    [7, 9, 2, 2, 0, MAT_GLOSS, PALETTE.gold.dark],
    [10, 11, 3, 3, 0, MAT_GLOSS, PALETTE.amber.light],
    [12, 13, 2, 2, 0, MAT_GLOSS, PALETTE.gold.base],
    [14, 15, 4, 4, 0, MAT_GLOSS, PALETTE.cobalt.dark],
    [16, 17, 5, 5, 0, MAT_GLOSS, PALETTE.cobalt.base],
    [18, 22, 5, 5, 2, MAT_GLOSS, PALETTE.cyanGlass.light],
    [23, 24, 5, 5, 2, MAT_GLOSS, PALETTE.gold.light],
  ]);
  for (let vy = 17; vy <= 22; vy += 1) {
    g.set(6, vy, 11, MAT_GLOSS, PALETTE.amber.light);
    g.set(16, vy, 11, MAT_GLOSS, PALETTE.amber.light);
    g.set(11, vy, 16, MAT_GLOSS, PALETTE.emerald.light);
    g.set(11, vy, 6, MAT_GLOSS, PALETTE.auroraPink.light);
  }
  return g;
}

function sculptCarvedWoodVanityBox() {
  const g = new ArtisanVoxelGrid(26, 24, 24, 0.014);
  g.sculptDisplayPlinth(3, 4, 22, 18, PALETTE.walnut, PALETTE.crimson, PALETTE.brass.base);
  g.box(4, 3, 5, 21, 13, 17, MAT_MATTE, PALETTE.walnut.base);
  for (const [cx, cz] of [[4, 5], [21, 5], [4, 17], [21, 17]]) {
    g.box(cx, 3, cz, cx, 13, cz, MAT_GLOSS, PALETTE.brass.base);
  }
  g.box(6, 4, 17, 19, 7, 20, MAT_MATTE, PALETTE.mahogany.base);
  g.box(7, 7, 17, 18, 7, 19, MAT_MATTE, PALETTE.crimson.light);
  g.box(9, 7, 18, 11, 8, 18, MAT_GLOSS, PALETTE.gold.light);
  g.set(15, 8, 18, MAT_GLOSS, PALETTE.emerald.light);
  g.set(9, 5, 21, MAT_GLOSS, PALETTE.brass.light);
  g.set(16, 5, 21, MAT_GLOSS, PALETTE.brass.light);
  g.box(6, 8, 17, 19, 11, 18, MAT_MATTE, PALETTE.walnut.light);
  g.box(12, 10, 18, 13, 13, 19, MAT_GLOSS, PALETTE.veinsilver.light);
  g.box(6, 13, 7, 19, 13, 15, MAT_MATTE, PALETTE.crimson.dark);
  g.box(4, 13, 4, 21, 22, 6, MAT_MATTE, PALETTE.walnut.light);
  g.box(7, 15, 6, 18, 20, 6, MAT_GLOSS, PALETTE.veinsilver.base);
  g.box(8, 16, 6, 17, 19, 6, MAT_GLOSS, PALETTE.cyanGlass.light);
  g.box(8, 21, 4, 17, 22, 5, MAT_MATTE, PALETTE.maple.light);
  g.box(10, 22, 4, 15, 22, 5, MAT_MATTE, PALETTE.emerald.base);
  return g;
}

function sculptFiligreeEnamelPlatter() {
  const g = new ArtisanVoxelGrid(26, 26, 20, 0.014);
  g.box(4, 0, 4, 21, 2, 15, MAT_MATTE, PALETTE.walnut.deep);
  g.box(6, 2, 12, 8, 6, 15, MAT_MATTE, PALETTE.walnut.base);
  g.box(17, 2, 12, 19, 6, 15, MAT_MATTE, PALETTE.walnut.base);
  g.box(10, 2, 5, 15, 17, 8, MAT_MATTE, PALETTE.walnut.light);
  g.set(7, 5, 15, MAT_GLOSS, PALETTE.brass.light);
  g.set(18, 5, 15, MAT_GLOSS, PALETTE.brass.light);
  for (let vy = 5; vy <= 23; vy += 1) {
    const dy = Math.abs(vy - 14);
    const halfW = dy <= 4 ? 9 : dy <= 7 ? 7 : 4;
    g.box(13 - halfW, vy, 9, 13 + halfW, vy, 10, MAT_GLOSS, PALETTE.copper.dark);
    g.box(13 - halfW, vy, 11, 13 + halfW, vy, 11, MAT_GLOSS, PALETTE.gold.base);
    if (halfW > 2 && vy >= 6 && vy <= 22) {
      g.box(13 - (halfW - 1), vy, 11, 13 + (halfW - 1), vy, 12, MAT_GLOSS, PALETTE.cobalt.base);
    }
  }
  g.box(10, 11, 12, 16, 17, 12, MAT_GLOSS, PALETTE.crimson.light);
  g.box(11, 12, 12, 15, 16, 13, MAT_GLOSS, PALETTE.gold.light);
  g.box(12, 13, 13, 14, 15, 13, MAT_GLOSS, PALETTE.cyanGlass.light);
  for (const [dx, dy] of [[-5, 0], [5, 0], [0, -5], [0, 5], [-4, -4], [4, -4], [-4, 4], [4, 4]]) {
    g.set(13 + dx, 14 + dy, 12, MAT_GLOSS, PALETTE.emerald.light);
  }
  return g;
}

function sculptMuttonfatPorcelainPot() {
  const g = new ArtisanVoxelGrid(22, 24, 20, 0.015);
  g.sculptDisplayPlinth(3, 3, 18, 16, PALETTE.ebony, PALETTE.emerald, PALETTE.brass.base);
  // Warm-white mutton-fat porcelain teapot with recessed golden rim & lotus finial
  g.sculptProfileStack(10, 10, [
    [4, 5, 4, 4, 0, MAT_GLOSS, PALETTE.porcelain.dark],
    [6, 11, 5, 5, 0, MAT_GLOSS, PALETTE.porcelain.light],
    [12, 13, 4, 4, 0, MAT_GLOSS, PALETTE.porcelain.base],
    [14, 14, 3, 3, 0, MAT_GLOSS, PALETTE.gold.base],
    [15, 15, 3, 3, 0, MAT_GLOSS, PALETTE.porcelain.light],
  ]);
  g.box(9, 16, 9, 11, 17, 11, MAT_GLOSS, PALETTE.gold.light);
  g.set(10, 9, 15, MAT_GLOSS, PALETTE.cobalt.base);
  g.set(11, 10, 15, MAT_GLOSS, PALETTE.cobalt.light);
  g.set(9, 10, 15, MAT_GLOSS, PALETTE.crimson.light);
  // Graceful S-curved porcelain pouring spout on +X
  g.sculptCurvedSpine(
    [
      { x: 15, y: 9, z: 10, r: 0.8 },
      { x: 17, y: 11, z: 10, r: 0.7 },
      { x: 19, y: 14, z: 10, r: 0.6 },
    ],
    [PALETTE.porcelain.base, PALETTE.porcelain.light],
    MAT_GLOSS
  );
  // High-arched woven-maple overhead bail handle anchored into brass shoulder lugs
  g.box(6, 13, 9, 7, 15, 11, MAT_GLOSS, PALETTE.brass.light);
  g.box(13, 13, 9, 14, 15, 11, MAT_GLOSS, PALETTE.brass.light);
  g.sculptCurvedSpine(
    [
      { x: 6, y: 15, z: 10, r: 0.7 },
      { x: 6, y: 19, z: 10, r: 0.7 },
      { x: 10, y: 21, z: 10, r: 0.8 },
      { x: 14, y: 19, z: 10, r: 0.7 },
      { x: 14, y: 15, z: 10, r: 0.7 },
    ],
    [PALETTE.maple.dark, PALETTE.maple.base, PALETTE.maple.light],
    MAT_MATTE
  );
  return g;
}

// ============================================================================
// Group 2 Sculptors: 8 Master Musical Instruments (`category: 'weapon_tool'`)
// ============================================================================

function sculptBellowsReedAccordion() {
  const g = new ArtisanVoxelGrid(28, 24, 20, 0.015);
  g.box(3, 0, 4, 24, 2, 15, MAT_MATTE, PALETTE.walnut.deep);
  g.box(4, 2, 5, 23, 2, 14, MAT_MATTE, PALETTE.crimson.dark);
  g.box(4, 2, 5, 8, 19, 14, MAT_MATTE, PALETTE.mahogany.base);
  g.box(4, 18, 5, 8, 19, 14, MAT_GLOSS, PALETTE.brass.base);
  g.sculptCurvedSpine(
    [
      { x: 4, y: 5, z: 9, r: 0.8 },
      { x: 2, y: 8, z: 9, r: 0.8 },
      { x: 2, y: 14, z: 9, r: 0.8 },
      { x: 4, y: 17, z: 9, r: 0.8 },
    ],
    [PALETTE.oxhide.dark, PALETTE.oxhide.base],
    MAT_MATTE
  );
  for (const by of [6, 9, 12, 15]) {
    g.set(5, by, 15, MAT_GLOSS, PALETTE.porcelain.light);
    g.set(7, by, 15, MAT_GLOSS, PALETTE.gold.light);
  }
  for (let vx = 9; vx <= 18; vx += 1) {
    const ridge = (vx & 1) === 0 ? 0 : 1;
    const bodyHex = ridge === 0 ? PALETTE.parchment.light : PALETTE.oxhide.dark;
    g.box(vx, 3 + ridge, 6 + ridge, vx, 18 - ridge, 13 - ridge, MAT_MATTE, bodyHex);
    if (ridge === 0) {
      g.set(vx, 3, 13, MAT_GLOSS, PALETTE.brass.light);
      g.set(vx, 18, 13, MAT_GLOSS, PALETTE.brass.light);
    }
  }
  g.box(19, 2, 5, 23, 19, 14, MAT_MATTE, PALETTE.mahogany.base);
  g.box(20, 4, 14, 22, 17, 15, MAT_GLOSS, PALETTE.brass.light);
  for (let ky = 4; ky <= 17; ky += 1) {
    g.box(23, ky, 12, 25, ky, 15, MAT_GLOSS, PALETTE.porcelain.light);
    if (ky % 3 !== 0) {
      g.box(23, ky, 13, 24, ky, 16, MAT_MATTE, PALETTE.ebony.base);
    }
  }
  return g;
}

function sculptCarvedWoodFrameHarp() {
  const g = new ArtisanVoxelGrid(26, 34, 18, 0.016);
  g.sculptDisplayPlinth(3, 4, 22, 13, PALETTE.walnut, PALETTE.crimson, PALETTE.gold.base);
  g.box(5, 4, 8, 7, 29, 10, MAT_MATTE, PALETTE.maple.light);
  g.box(4, 14, 8, 5, 18, 10, MAT_MATTE, PALETTE.maple.base);
  g.box(4, 28, 7, 8, 32, 11, MAT_GLOSS, PALETTE.gold.light);
  g.set(4, 30, 11, MAT_GLOSS, PALETTE.emerald.light);
  for (let vy = 4; vy <= 24; vy += 1) {
    const sx = 15 + Math.floor(((vy - 4) * 5) / 20);
    g.box(sx, vy, 7, sx + 3, vy, 11, MAT_MATTE, PALETTE.mahogany.base);
    g.box(sx - 1, vy, 8, sx, vy, 10, MAT_MATTE, PALETTE.spruce.light);
    if (vy === 9 || vy === 15 || vy === 20) {
      g.clear(sx + 3, vy, 9);
    }
  }
  g.sculptCurvedSpine(
    [
      { x: 7, y: 30, z: 9, r: 1.2 },
      { x: 11, y: 27, z: 9, r: 1.1 },
      { x: 16, y: 26, z: 9, r: 1.1 },
      { x: 21, y: 24, z: 9, r: 1.2 },
    ],
    [PALETTE.walnut.light, PALETTE.walnut.base],
    MAT_MATTE
  );
  const stringXs = [9, 11, 13, 15, 17];
  const neckYs = [28, 27, 26, 26, 25];
  const baseYs = [4, 4, 4, 5, 11];
  for (let i = 0; i < stringXs.length; i += 1) {
    const vx = stringXs[i];
    const col =
      i === 1 ? PALETTE.crimson.light : i === 3 ? PALETTE.cobalt.light : PALETTE.veinsilver.light;
    g.set(vx, neckYs[i], 10, MAT_GLOSS, PALETTE.brass.light);
    g.box(vx, baseYs[i], 9, vx, neckYs[i] - 1, 9, MAT_GLOSS, col);
  }
  return g;
}

function sculptPearwoodBentneckLute() {
  const g = new ArtisanVoxelGrid(24, 34, 22, 0.016);
  g.sculptDisplayPlinth(4, 5, 19, 16, PALETTE.walnut, PALETTE.crimson, PALETTE.brass.base);
  g.box(6, 4, 7, 8, 7, 14, MAT_MATTE, PALETTE.walnut.light);
  g.box(15, 4, 7, 17, 7, 14, MAT_MATTE, PALETTE.walnut.light);
  // 4 clean pearwood gourd-bowl tiers (`y = 4..17`) with maple center rib & spruce soundboard
  const luteTiers = [
    [4, 5, 4, 3],
    [6, 11, 6, 5],
    [12, 14, 5, 4],
    [15, 17, 3, 3],
  ];
  for (const [y0, y1, rx, depth] of luteTiers) {
    g.box(12 - rx, y0, 12 - depth, 12 + rx, y1, 12, MAT_MATTE, PALETTE.mahogany.base);
    g.box(11, y0, 12 - depth, 13, y1, 12 - depth, MAT_MATTE, PALETTE.maple.base);
    if (rx >= 3) {
      g.box(12 - (rx - 1), y0, 13, 12 + (rx - 1), y1, 13, MAT_MATTE, PALETTE.spruce.light);
    }
  }
  // Hollowed interior acoustic pocket & golden filigree rosette soundhole at `y = 11..13`
  g.clearBox(11, 11, 10, 13, 13, 13);
  g.box(11, 11, 10, 13, 13, 10, MAT_MATTE, PALETTE.ebony.base);
  g.set(12, 12, 13, MAT_GLOSS, PALETTE.gold.light);
  g.set(10, 12, 13, MAT_GLOSS, PALETTE.gold.base);
  g.set(14, 12, 13, MAT_GLOSS, PALETTE.gold.base);
  // Ebony tie-bridge (`y = 7`), fretted ebony neck (`y = 17..27`), taut strings & bent-back pegbox
  g.box(9, 7, 14, 15, 7, 14, MAT_MATTE, PALETTE.ebony.base);
  g.box(10, 17, 11, 14, 27, 12, MAT_MATTE, PALETTE.maple.dark);
  g.box(10, 17, 13, 14, 27, 13, MAT_MATTE, PALETTE.ebony.base);
  for (const fy of [20, 23, 26]) {
    g.box(10, fy, 13, 14, fy, 13, MAT_GLOSS, PALETTE.brass.base);
  }
  for (const sx of [11, 13]) {
    g.box(sx, 8, 14, sx, 27, 14, MAT_GLOSS, PALETTE.veinsilver.light);
  }
  g.sculptCurvedSpine(
    [
      { x: 12, y: 27, z: 12, r: 1.1 },
      { x: 12, y: 29, z: 9, r: 1.0 },
      { x: 12, y: 31, z: 6, r: 0.9 },
    ],
    [PALETTE.mahogany.dark, PALETTE.walnut.base],
    MAT_MATTE
  );
  for (const [py, pz] of [[28, 10], [30, 7]]) {
    g.set(10, py, pz, MAT_GLOSS, PALETTE.brass.light);
    g.set(14, py, pz, MAT_GLOSS, PALETTE.brass.light);
  }
  return g;
}

function sculptOxhideDoubleHeadedDrum() {
  const g = new ArtisanVoxelGrid(24, 24, 24, 0.015);
  g.sculptDisplayPlinth(4, 4, 19, 19, PALETTE.walnut, PALETTE.crimson, PALETTE.brass.base);
  g.box(5, 4, 6, 8, 8, 17, MAT_MATTE, PALETTE.walnut.light);
  g.box(15, 4, 6, 18, 8, 17, MAT_MATTE, PALETTE.walnut.light);
  // Crisp chamfered octagonal coopered oak/mahogany drum barrel along Z (`z = 5..18`)
  for (const [z0, z1, rad, tone] of [
    [5, 7, 5, PALETTE.mahogany.dark],
    [8, 15, 6, PALETTE.mahogany.base],
    [16, 18, 5, PALETTE.mahogany.dark],
  ]) {
    const cut = 2;
    for (let vz = z0; vz <= z1; vz += 1) {
      for (let dy = -rad; dy <= rad; dy += 1) {
        for (let dx = -rad; dx <= rad; dx += 1) {
          if (Math.abs(dx) + Math.abs(dy) <= rad * 2 - cut) {
            g.set(12 + dx, 13 + dy, vz, MAT_MATTE, tone);
          }
        }
      }
    }
  }
  // Taut oiled oxhide front & rear octagonal drumheads (`z = 4` and `z = 19`) with crimson lacquered hoops
  for (const hz of [4, 19]) {
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man <= 8) {
          const isRim = Math.abs(dx) === 5 || Math.abs(dy) === 5 || man === 8;
          g.set(
            12 + dx,
            13 + dy,
            hz,
            MAT_MATTE,
            isRim ? PALETTE.crimson.base : PALETTE.parchment.light
          );
        }
      }
    }
    g.box(11, 12, hz, 13, 14, hz, MAT_MATTE, PALETTE.parchment.dark);
  }
  // Hemp tension cords, brass lug mounts, top golden carry loop & maple drumsticks
  g.box(6, 13, 6, 18, 14, 17, MAT_MATTE, PALETTE.amber.base);
  for (const vz of [7, 12, 16]) {
    g.set(6, 16, vz, MAT_GLOSS, PALETTE.brass.light);
    g.set(18, 16, vz, MAT_GLOSS, PALETTE.brass.light);
  }
  g.box(11, 19, 10, 13, 21, 13, MAT_GLOSS, PALETTE.gold.light);
  g.box(7, 4, 18, 16, 4, 19, MAT_MATTE, PALETTE.maple.light);
  g.set(17, 4, 19, MAT_MATTE, PALETTE.crimson.light);
  return g;
}

function sculptPurpleBambooLongFlute() {
  const g = new ArtisanVoxelGrid(32, 20, 16, 0.014);
  g.box(3, 0, 4, 28, 2, 11, MAT_MATTE, PALETTE.ebony.base);
  g.box(12, 2, 7, 19, 3, 8, MAT_GLOSS, PALETTE.emerald.base);
  g.box(7, 2, 6, 9, 11, 9, MAT_MATTE, PALETTE.walnut.base);
  g.box(22, 2, 6, 24, 11, 9, MAT_MATTE, PALETTE.walnut.base);
  g.set(5, 2, 5, MAT_GLOSS, PALETTE.brass.light);
  g.set(26, 2, 5, MAT_GLOSS, PALETTE.brass.light);
  g.box(2, 11, 6, 29, 13, 9, MAT_MATTE, PALETTE.purpleBamboo.base);
  g.box(3, 13, 7, 28, 13, 8, MAT_MATTE, PALETTE.purpleBamboo.light);
  for (const nx of [5, 11, 17, 23, 27]) {
    g.box(nx, 10, 5, nx, 14, 10, MAT_MATTE, PALETTE.purpleBamboo.light);
    g.box(nx + 1, 11, 6, nx + 1, 13, 9, MAT_MATTE, PALETTE.crimson.dark);
  }
  for (const hx of [8, 10, 13, 15, 19, 21]) {
    g.clear(hx, 13, 8);
    g.set(hx, 12, 8, MAT_MATTE, PALETTE.obsidian.deep);
  }
  g.set(25, 13, 9, MAT_GLOSS, PALETTE.gold.light);
  g.box(29, 11, 6, 30, 13, 9, MAT_GLOSS, PALETTE.porcelain.light);
  g.clear(30, 12, 7);
  g.sculptCurvedSpine(
    [
      { x: 2, y: 11, z: 7, r: 0.6 },
      { x: 2, y: 7, z: 7, r: 0.7 },
      { x: 3, y: 4, z: 7, r: 0.9 },
      { x: 4, y: 2, z: 7, r: 0.7 },
    ],
    [PALETTE.crimson.light, PALETTE.emerald.light, PALETTE.crimson.base],
    MAT_GLOSS,
    MAT_MATTE
  );
  return g;
}

function sculptBrassCoiledHuntHorn() {
  const g = new ArtisanVoxelGrid(24, 24, 16, 0.015);
  g.sculptDisplayPlinth(3, 3, 20, 12, PALETTE.walnut, PALETTE.emerald, PALETTE.brass.base);
  g.box(7, 4, 7, 9, 8, 9, MAT_MATTE, PALETTE.walnut.light);
  g.box(14, 4, 7, 16, 9, 9, MAT_MATTE, PALETTE.walnut.light);
  g.sculptCurvedSpine(
    [
      { x: 3, y: 15, z: 9, r: 0.7 },
      { x: 6, y: 12, z: 9, r: 0.8 },
      { x: 9, y: 8, z: 9, r: 0.9 },
      { x: 14, y: 8, z: 9, r: 1.0 },
      { x: 17, y: 12, z: 9, r: 1.0 },
      { x: 14, y: 17, z: 8, r: 1.1 },
      { x: 9, y: 17, z: 7, r: 1.1 },
      { x: 6, y: 13, z: 6, r: 1.1 },
      { x: 10, y: 8, z: 6, r: 1.1 },
      { x: 15, y: 9, z: 7, r: 1.2 },
      { x: 18, y: 13, z: 7, r: 1.4 },
    ],
    [
      PALETTE.veinsilver.light,
      PALETTE.brass.base,
      PALETTE.brass.light,
      PALETTE.brass.base,
      PALETTE.gold.base,
    ],
    MAT_GLOSS
  );
  g.box(9, 16, 6, 14, 18, 9, MAT_MATTE, PALETTE.oxhide.base);
  g.box(18, 10, 5, 20, 16, 9, MAT_GLOSS, PALETTE.gold.base);
  g.box(20, 9, 4, 22, 17, 10, MAT_GLOSS, PALETTE.gold.light);
  g.clearBox(21, 11, 6, 22, 15, 8);
  g.box(20, 11, 6, 20, 15, 8, MAT_MATTE, PALETTE.crimson.dark);
  g.box(2, 15, 8, 3, 16, 10, MAT_GLOSS, PALETTE.veinsilver.light);
  return g;
}

function sculptSixChordClassicalGuitar() {
  const g = new ArtisanVoxelGrid(24, 34, 18, 0.016);
  g.sculptDisplayPlinth(4, 4, 19, 13, PALETTE.walnut, PALETTE.oxhide, PALETTE.brass.base);
  g.box(6, 4, 10, 8, 6, 13, MAT_MATTE, PALETTE.walnut.light);
  g.box(16, 4, 10, 18, 6, 13, MAT_MATTE, PALETTE.walnut.light);
  const boutRadii = [
    [4, 5, 5],
    [6, 10, 7],
    [11, 11, 6],
    [12, 14, 4],
    [15, 18, 6],
    [19, 19, 4],
  ];
  for (const [y0, y1, rx] of boutRadii) {
    for (let vy = y0; vy <= y1; vy += 1) {
      g.box(12 - rx, vy, 6, 12 + rx, vy, 10, MAT_MATTE, PALETTE.mahogany.dark);
      g.set(12 - rx, vy, 11, MAT_MATTE, PALETTE.maple.light);
      g.set(12 + rx, vy, 11, MAT_MATTE, PALETTE.maple.light);
      if (rx >= 2) {
        g.box(12 - (rx - 1), vy, 11, 12 + (rx - 1), vy, 11, MAT_MATTE, PALETTE.spruce.light);
      }
    }
  }
  g.box(10, 12, 11, 14, 16, 11, MAT_GLOSS, PALETTE.amber.base);
  g.set(10, 14, 11, MAT_MATTE, PALETTE.crimson.light);
  g.set(14, 14, 11, MAT_MATTE, PALETTE.crimson.light);
  g.clearBox(11, 13, 8, 13, 15, 11);
  g.box(11, 13, 7, 13, 15, 7, MAT_MATTE, PALETTE.ebony.base);
  g.box(9, 7, 12, 15, 8, 12, MAT_MATTE, PALETTE.ebony.base);
  g.box(10, 8, 12, 14, 8, 12, MAT_GLOSS, PALETTE.porcelain.light);
  g.box(10, 19, 9, 14, 28, 11, MAT_MATTE, PALETTE.mahogany.base);
  g.box(10, 19, 11, 14, 28, 12, MAT_MATTE, PALETTE.ebony.base);
  for (const fy of [21, 23, 25, 27]) {
    g.box(10, fy, 12, 14, fy, 12, MAT_GLOSS, PALETTE.brass.base);
  }
  g.box(11, 9, 12, 11, 28, 12, MAT_GLOSS, PALETTE.gold.light);
  g.box(12, 9, 12, 12, 28, 12, MAT_GLOSS, PALETTE.brass.light);
  g.box(13, 9, 12, 13, 28, 12, MAT_GLOSS, PALETTE.veinsilver.light);
  g.box(10, 28, 8, 14, 32, 11, MAT_MATTE, PALETTE.mahogany.light);
  g.clear(11, 30, 10);
  g.clear(13, 30, 10);
  for (const py of [29, 31]) {
    g.set(9, py, 9, MAT_GLOSS, PALETTE.gold.light);
    g.set(15, py, 9, MAT_GLOSS, PALETTE.gold.light);
  }
  return g;
}

function sculptBrassBarMarimbaFrame() {
  const g = new ArtisanVoxelGrid(28, 20, 20, 0.016);
  g.box(2, 0, 4, 4, 12, 15, MAT_MATTE, PALETTE.walnut.deep);
  g.box(23, 0, 5, 25, 12, 14, MAT_MATTE, PALETTE.walnut.deep);
  g.box(4, 2, 7, 23, 3, 12, MAT_MATTE, PALETTE.maple.dark);
  for (let i = 0; i < 4; i += 1) {
    const vx = 5 + i * 4;
    const resTone = (i & 1) === 0 ? PALETTE.copper.base : PALETTE.brass.dark;
    g.box(vx, 4 + i, 8, vx + 2, 11, 11, MAT_GLOSS, resTone);
  }
  g.box(2, 11, 4, 25, 13, 6, MAT_MATTE, PALETTE.mahogany.base);
  g.box(2, 11, 13, 25, 13, 15, MAT_MATTE, PALETTE.mahogany.base);
  g.box(3, 13, 5, 24, 13, 6, MAT_MATTE, PALETTE.crimson.base);
  g.box(3, 13, 13, 24, 13, 14, MAT_MATTE, PALETTE.crimson.base);
  for (let bIdx = 0; bIdx < 8; bIdx += 1) {
    const vx = 5 + bIdx * 2 + (bIdx >= 4 ? 1 : 0);
    const zTrim = Math.floor(bIdx / 3);
    const barHex = (bIdx & 1) === 0 ? PALETTE.gold.light : PALETTE.brass.base;
    g.box(vx, 14, 5 + zTrim, vx, 15, 14 - zTrim, MAT_GLOSS, barHex);
    g.set(vx, 15, 5 + zTrim, MAT_GLOSS, PALETTE.veinsilver.light);
  }
  g.box(7, 3, 6, 17, 4, 7, MAT_MATTE, PALETTE.spruce.light);
  g.box(17, 3, 6, 19, 5, 8, MAT_MATTE, PALETTE.crimson.light);
  g.box(9, 3, 12, 19, 4, 13, MAT_MATTE, PALETTE.spruce.light);
  g.box(7, 3, 11, 9, 5, 13, MAT_MATTE, PALETTE.cobalt.light);
  return g;
}

// ============================================================================
// Exported 16 Specs (Groups 1 & 2)
// ============================================================================

export const CRAFTS_AND_MUSIC_SPECS = [
  // Group 1: 8 Ceramics, Brocade & Horology Fine Crafts (`category: 'relic'`)
  {
    id: 'c8_art_celadon_twin_lug_vase',
    name: '青釉双耳瓶',
    nameEn: 'Celadon Twin-Lug Kiln Vase',
    lore: '龙泉柴窑以千度松柴猛火烧出的粉青厚釉长颈瓶，双耳穿有暗铜提梁，釉层开片细密温润，深得南港行商追捧。',
    category: 'relic',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'kingdom_greyharbor_south',
    voxelSizeMeters: 0.016,
    boundsHalfW: 0.16,
    boundsHalfD: 0.16,
    boundsHeight: 0.44,
    declaredPrimitives: 38,
    declaredVertices: 1480,
    tags: ['relics_artifacts', 'c8_artisan', 'ceramics', 'celadon_kiln', 'trade_masterwork'],
    sculptFn: sculptCeladonTwinLugVase,
    artisanMasterworkMeta: {
      craftProfession: 'kiln_ceramics',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 260,
      regionalDemandPolities: ['kingdom_greyharbor_south', 'kingdom_morningstar', 'concord_emerald_bough'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },
  {
    id: 'c8_art_goldthread_brocade_rug',
    name: '金线织锦毯',
    nameEn: 'Gold-Thread Jacquard Tapestry Roll',
    lore: '双经六纬重机织就的羊毛混金线挂毯，卷架配胡桃木底座，几何麦穗纹在斜光下流转暖金光泽，馆藏估价颇丰。',
    category: 'relic',
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'kingdom_morningstar',
    voxelSizeMeters: 0.015,
    boundsHalfW: 0.22,
    boundsHalfD: 0.16,
    boundsHeight: 0.40,
    declaredPrimitives: 42,
    declaredVertices: 1620,
    tags: ['relics_artifacts', 'c8_artisan', 'tapestry', 'goldthread_brocade', 'trade_masterwork'],
    sculptFn: sculptGoldthreadBrocadeRug,
    artisanMasterworkMeta: {
      craftProfession: 'tapestry_weaving',
      masterworkTier: 'grand_artisan_signature',
      tradeBaseValueGp: 420,
      regionalDemandPolities: ['kingdom_morningstar', 'neutral_steppe_nomad_khanate', 'marches_ironthorn'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },
  {
    id: 'c8_art_brass_chime_music_box',
    name: '铜壳八音盒',
    nameEn: 'Engraved Brass Comb Music Box',
    lore: '黄铜雕花方匣内嵌淬火钢音梳与拨齿滚轴，拧紧侧匙后叮咚奏出清脆旅店小调，机芯咬合精密，旅人常买作伴手礼。',
    category: 'relic',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'neutral_clockwork_relic_expedition',
    voxelSizeMeters: 0.014,
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.32,
    declaredPrimitives: 40,
    declaredVertices: 1380,
    tags: ['relics_artifacts', 'c8_artisan', 'horology', 'music_box', 'trade_masterwork'],
    sculptFn: sculptBrassChimeMusicBox,
    artisanMasterworkMeta: {
      craftProfession: 'horology_clockwork',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 310,
      regionalDemandPolities: ['neutral_clockwork_relic_expedition', 'kingdom_morningstar', 'commonwealth_copperanvil'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },
  {
    id: 'c8_art_openwork_pocket_watch',
    name: '镂空怀表匣',
    nameEn: 'Openwork Escapement Pocket Watch Case',
    lore: '绒布立匣内稳托一枚双盖镂空铜怀表，透过水晶表镜可见擒纵齿轮规律跳动，走时误差极小，钟表行会重金求购。',
    category: 'relic',
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'neutral_clockwork_relic_expedition',
    voxelSizeMeters: 0.014,
    boundsHalfW: 0.16,
    boundsHalfD: 0.14,
    boundsHeight: 0.36,
    declaredPrimitives: 40,
    declaredVertices: 1420,
    tags: ['relics_artifacts', 'c8_artisan', 'horology', 'pocket_watch', 'trade_masterwork'],
    sculptFn: sculptOpenworkPocketWatch,
    artisanMasterworkMeta: {
      craftProfession: 'horology_clockwork',
      masterworkTier: 'grand_artisan_signature',
      tradeBaseValueGp: 540,
      regionalDemandPolities: ['neutral_clockwork_relic_expedition', 'commonwealth_copperanvil', 'kingdom_greyharbor_south'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },
  {
    id: 'c8_art_stained_glaze_goblet',
    name: '彩绘琉璃盏',
    nameEn: 'Polychrome Blown-Glass Goblet',
    lore: '坩埚高温吹制出的高足多棱琉璃饮盏，外壁点染钴蓝与琥珀色矿物彩釉，盛酒映光时杯壁折出斑斓色影。',
    category: 'relic',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'kingdom_morningstar',
    voxelSizeMeters: 0.015,
    boundsHalfW: 0.16,
    boundsHalfD: 0.16,
    boundsHeight: 0.40,
    declaredPrimitives: 38,
    declaredVertices: 1440,
    tags: ['relics_artifacts', 'c8_artisan', 'glassware', 'polychrome_goblet', 'trade_masterwork'],
    sculptFn: sculptStainedGlazeGoblet,
    artisanMasterworkMeta: {
      craftProfession: 'glassblowing_enamel',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 280,
      regionalDemandPolities: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },
  {
    id: 'c8_art_carved_wood_vanity_box',
    name: '浮雕木妆匣',
    nameEn: 'Relief-Carved Walnut Vanity Casket',
    lore: '陈年胡桃木整料挖制的三层首饰妆匣，盒盖浅浮雕藤叶纹并镶青纹银折页锁扣，开合顺滑且带淡淡木蜡清香。',
    category: 'relic',
    guildRank: 'D',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'concord_emerald_bough',
    voxelSizeMeters: 0.014,
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.28,
    declaredPrimitives: 36,
    declaredVertices: 1260,
    tags: ['relics_artifacts', 'c8_artisan', 'woodcarving', 'vanity_casket', 'trade_masterwork'],
    sculptFn: sculptCarvedWoodVanityBox,
    artisanMasterworkMeta: {
      craftProfession: 'fine_woodcarving',
      masterworkTier: 'journeyman_prime',
      tradeBaseValueGp: 190,
      regionalDemandPolities: ['concord_emerald_bough', 'kingdom_morningstar'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },
  {
    id: 'c8_art_filigree_enamel_platter',
    name: '掐丝珐琅盘',
    nameEn: 'Filigree Cloisonne Enamel Platter',
    lore: '紫铜胎盘面焊缀扁细铜丝勾勒繁花格纹，反复填烧孔雀蓝与朱砂珐琅釉再经炭石打磨，色泽浓郁历久不褪。',
    category: 'relic',
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'ancient_golden_kingdom',
    polityId: 'commonwealth_copperanvil',
    voxelSizeMeters: 0.014,
    boundsHalfW: 0.18,
    boundsHalfD: 0.14,
    boundsHeight: 0.34,
    declaredPrimitives: 40,
    declaredVertices: 1460,
    tags: ['relics_artifacts', 'c8_artisan', 'cloisonne_enamel', 'copperwork', 'trade_masterwork'],
    sculptFn: sculptFiligreeEnamelPlatter,
    artisanMasterworkMeta: {
      craftProfession: 'glassblowing_enamel',
      masterworkTier: 'grand_artisan_signature',
      tradeBaseValueGp: 460,
      regionalDemandPolities: ['commonwealth_copperanvil', 'kingdom_morningstar', 'neutral_astral_monastic_order'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },
  {
    id: 'c8_art_muttonfat_porcelain_pot',
    name: '羊脂白瓷壶',
    nameEn: 'Warm-White Fine Porcelain Teapot',
    lore: '高岭细泥素烧再施厚白釉入窑慢煨的提梁茶壶，胎质洁白腻滑如凝脂，注水断水利落，名城茶肆掌柜视若珍宝。',
    category: 'relic',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'neutral_astral_monastic_order',
    voxelSizeMeters: 0.015,
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.36,
    declaredPrimitives: 38,
    declaredVertices: 1420,
    tags: ['relics_artifacts', 'c8_artisan', 'porcelain', 'teapot', 'trade_masterwork'],
    sculptFn: sculptMuttonfatPorcelainPot,
    artisanMasterworkMeta: {
      craftProfession: 'kiln_ceramics',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 320,
      regionalDemandPolities: ['neutral_astral_monastic_order', 'kingdom_greyharbor_south', 'kingdom_morningstar'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },

  // Group 2: 8 Master Musical Instruments (`category: 'weapon_tool'`)
  {
    id: 'c8_art_bellows_reed_accordion',
    name: '风箱手风琴',
    nameEn: 'Folded-Bellows Brass-Reed Accordion',
    lore: '羊皮涂胶折皱风箱两侧装配樱桃木琴框与黄铜簧片排键，推拉之间低音浑厚高音欢快，码头水手酒聚最爱伴奏。',
    category: 'weapon_tool',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'kingdom_greyharbor_south',
    voxelSizeMeters: 0.015,
    boundsHalfW: 0.22,
    boundsHalfD: 0.15,
    boundsHeight: 0.34,
    declaredPrimitives: 42,
    declaredVertices: 1680,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'accordion', 'playable_tool'],
    sculptFn: sculptBellowsReedAccordion,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 340,
      regionalDemandPolities: ['kingdom_greyharbor_south', 'commonwealth_copperanvil'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.L',
      offhandSocket: 'grip.R',
      performancePosture: 'two_hand_bellows_squeeze',
      acousticTimbre: 'warm_brass_free_reed',
      tempoRangeBpm: [76, 152],
      audibleRadiusM: 18,
    },
  },
  {
    id: 'c8_art_carved_wood_frame_harp',
    name: '雕花木竖琴',
    nameEn: 'Carved Maple Pillar Frame Harp',
    lore: '弯曲枫木共鸣箱与雕花前柱构成稳固三角琴身，张紧十六根羊肠与铜缠琴线，拨动时泛音清亮绵长如林间溪流。',
    category: 'weapon_tool',
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'concord_emerald_bough',
    voxelSizeMeters: 0.016,
    boundsHalfW: 0.20,
    boundsHalfD: 0.15,
    boundsHeight: 0.52,
    declaredPrimitives: 42,
    declaredVertices: 1580,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'frame_harp', 'playable_tool'],
    sculptFn: sculptCarvedWoodFrameHarp,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'grand_artisan_signature',
      tradeBaseValueGp: 480,
      regionalDemandPolities: ['concord_emerald_bough', 'kingdom_morningstar', 'neutral_astral_monastic_order'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.L',
      offhandSocket: 'grip.R',
      performancePosture: 'cradled_bilateral_pluck',
      acousticTimbre: 'crystalline_overtone_arp',
      tempoRangeBpm: [54, 128],
      audibleRadiusM: 20,
    },
  },
  {
    id: 'c8_art_pearwood_bentneck_lute',
    name: '梨木鲁特琴',
    nameEn: 'Pearwood Bent-Neck Acoustic Lute',
    lore: '多片深浅梨木拼合出饱满瓜棱背板，面板镂刻花窗音孔并配乌木旋轴，指弹中音温润醇厚，吟游诗人随身必备。',
    category: 'weapon_tool',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'kingdom_morningstar',
    voxelSizeMeters: 0.016,
    boundsHalfW: 0.18,
    boundsHalfD: 0.18,
    boundsHeight: 0.52,
    declaredPrimitives: 40,
    declaredVertices: 1520,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'lute', 'playable_tool'],
    sculptFn: sculptPearwoodBentneckLute,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 290,
      regionalDemandPolities: ['kingdom_morningstar', 'kingdom_greyharbor_south', 'concord_emerald_bough'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.L',
      offhandSocket: 'grip.R',
      performancePosture: 'bardic_fret_and_fingerpick',
      acousticTimbre: 'mellow_pearwood_midrange',
      tempoRangeBpm: [68, 144],
      audibleRadiusM: 16,
    },
  },
  {
    id: 'c8_art_oxhide_double_headed_drum',
    name: '牛皮双面鼓',
    nameEn: 'Oxhide Double-Headed March Drum',
    lore: '整段硬柞木掏空作腔，上下蒙紧浸油厚黄牛皮并以麻绳铜耳交错拉紧，掌击鼓心沉稳如雷，敲击鼓边清脆利落。',
    category: 'weapon_tool',
    guildRank: 'D',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'neutral_steppe_nomad_khanate',
    voxelSizeMeters: 0.015,
    boundsHalfW: 0.20,
    boundsHalfD: 0.20,
    boundsHeight: 0.38,
    declaredPrimitives: 38,
    declaredVertices: 1560,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'percussion_drum', 'playable_tool'],
    sculptFn: sculptOxhideDoubleHeadedDrum,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'journeyman_prime',
      tradeBaseValueGp: 210,
      regionalDemandPolities: ['neutral_steppe_nomad_khanate', 'marches_ironthorn'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.L',
      offhandSocket: 'grip.R',
      performancePosture: 'two_hand_palm_cadence',
      acousticTimbre: 'deep_resonant_thump',
      tempoRangeBpm: [80, 168],
      audibleRadiusM: 26,
    },
  },
  {
    id: 'c8_art_purple_bamboo_long_flute',
    name: '紫竹长笛箫',
    nameEn: 'Aged Purple-Bamboo Long Flute',
    lore: '挑选阴干五年的老紫竹通节开孔，管身缠扎黑漆丝线防裂并镶白骨吹口，气息吹入时音色幽远圆润且穿透力极强。',
    category: 'weapon_tool',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'neutral_astral_monastic_order',
    voxelSizeMeters: 0.014,
    boundsHalfW: 0.22,
    boundsHalfD: 0.12,
    boundsHeight: 0.26,
    declaredPrimitives: 34,
    declaredVertices: 1180,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'woodwind_flute', 'playable_tool'],
    sculptFn: sculptPurpleBambooLongFlute,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 240,
      regionalDemandPolities: ['neutral_astral_monastic_order', 'concord_emerald_bough'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.R',
      offhandSocket: 'grip.L',
      performancePosture: 'transverse_embouchure_fingering',
      acousticTimbre: 'clear_bamboo_breath_tone',
      tempoRangeBpm: [48, 132],
      audibleRadiusM: 22,
    },
  },
  {
    id: 'c8_art_brass_coiled_hunt_horn',
    name: '黄铜猎号角',
    nameEn: 'Hammered Brass Hunting Bugle Horn',
    lore: '熟黄铜片手工锻打扩口并盘折成便携弯角，握把处缠绕防滑麂皮条，昂首吹奏时铜音高亢嘹亮，可传遍整片林谷。',
    category: 'weapon_tool',
    guildRank: 'D',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'marches_ironthorn',
    voxelSizeMeters: 0.015,
    boundsHalfW: 0.18,
    boundsHalfD: 0.14,
    boundsHeight: 0.34,
    declaredPrimitives: 38,
    declaredVertices: 1360,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'brass_horn', 'playable_tool'],
    sculptFn: sculptBrassCoiledHuntHorn,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'journeyman_prime',
      tradeBaseValueGp: 230,
      regionalDemandPolities: ['marches_ironthorn', 'concord_emerald_bough', 'kingdom_morningstar'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.R',
      offhandSocket: 'grip.L',
      performancePosture: 'one_hand_raised_bugle_call',
      acousticTimbre: 'brilliant_brass_fanfare',
      tempoRangeBpm: [60, 140],
      audibleRadiusM: 34,
    },
  },
  {
    id: 'c8_art_six_chord_classical_guitar',
    name: '六弦古典琴',
    nameEn: 'Spruce-Top Six-Chord Classical Guitar',
    lore: '云杉薄面板搭配玫瑰木侧背板，琴桥以骨鞍传导六根粗细琴线振动，扫拂和弦层次饱满温暖，旅途篝火旁极受欢迎。',
    category: 'weapon_tool',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'kingdom_morningstar',
    voxelSizeMeters: 0.016,
    boundsHalfW: 0.18,
    boundsHalfD: 0.15,
    boundsHeight: 0.52,
    declaredPrimitives: 42,
    declaredVertices: 1580,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'classical_guitar', 'playable_tool'],
    sculptFn: sculptSixChordClassicalGuitar,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 320,
      regionalDemandPolities: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.L',
      offhandSocket: 'grip.R',
      performancePosture: 'campfire_strum_and_arpeggio',
      acousticTimbre: 'warm_spruce_acoustic_chords',
      tempoRangeBpm: [64, 156],
      audibleRadiusM: 18,
    },
  },
  {
    id: 'c8_art_brass_bar_marimba_frame',
    name: '铜片木琴架',
    nameEn: 'Tuned Brass-Chime Xylophone Stand',
    lore: '梯形桦木共鸣底座上悬排八枚长短递减的精调黄铜音板，附一对软毡小槌，轻敲即发清越金石泛音，余韵悠长。',
    category: 'weapon_tool',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'commonwealth_copperanvil',
    voxelSizeMeters: 0.016,
    boundsHalfW: 0.24,
    boundsHalfD: 0.18,
    boundsHeight: 0.28,
    declaredPrimitives: 46,
    declaredVertices: 1640,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'chime_xylophone', 'playable_tool'],
    sculptFn: sculptBrassBarMarimbaFrame,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 350,
      regionalDemandPolities: ['commonwealth_copperanvil', 'neutral_clockwork_relic_expedition'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.R',
      offhandSocket: 'grip.L',
      performancePosture: 'dual_mallet_chime_strike',
      acousticTimbre: 'bell_like_brass_percussion',
      tempoRangeBpm: [72, 160],
      audibleRadiusM: 20,
    },
  },
];
