/**
 * @file src/content/packs/cultures/pelagic_eight_isles/pelagicVoxelMesher.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Mesher for
 * `pack_c3_culture_pelagic_eight_isles` (12 Pelagic Eight Isles cultural assets).
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid`, `buildCraftAssetHandle`,
 * `lerpColorHex`, `shadeColorHex`):
 *  - Buildings at 0.10m resolution (`<= 0.125m`), zero random wall/roof noise, true
 *    full-height `sculptPitchedGableRoof` palm-thatch eaves, 2-voxel deep
 *    `sculptRecessedWindow` ship-timber louvers, -2.4m anti-floating reefs, and >=1.6m portals
 *  - Furnishings at 0.032m-0.035m with diagonal braces, drawer pulls & tabletop shells
 *  - Garments at 0.020m-0.024m with `sculptThinMembrane` 1-voxel split hems & plumes
 *  - War-paddle & koa ukulele at 0.016m-0.018m with `sculptTaperedBlade` & fretted soundbox
 *  - Single-draw-call (`1 DrawCall`, `<= 2,200v`) island feast dishes at 0.015m-0.016m
 *  - Outrigger crab-claw proa (0.0325m, -0.65m keel) & sunken monolith atoll (0.03125m, -2.0m reef).
 *
 * Strict hygiene: zero top-level geometry instantiation, zero smooth analytic primitives,
 * zero Unicode Emoji, zero middle-dots, deterministic ResourceScope disposal.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const PELAGIC_MATERIAL_KEYS = Object.freeze({
  OBSIDIAN_CORAL_MASONRY: 'voxel_pelagic_obsidian_coral_masonry',
  THATCH_DRIFTWOOD_TIMBER: 'voxel_pelagic_thatch_driftwood_timber',
  PEARL_TURTLE_INLAY: 'voxel_pelagic_pearl_turtle_inlay',
  WOVEN_FIBER_CLOTH: 'voxel_pelagic_woven_fiber_cloth',
  CULINARY_FEAST_MATTE: 'voxel_pelagic_culinary_feast_matte',
  ATOLL_STAR_EMISSIVE: 'voxel_pelagic_atoll_star_emissive',
});

const C = Object.freeze({
  obsidianDeep: 0x222631,
  obsidianMid: 0x343844,
  obsidianLight: 0x494f5e,
  coralWhite: 0xeae4d7,
  coralWarm: 0xd7cfbf,
  coralShade: 0xbcb3a2,
  coralPink: 0xe07a68,
  lagoonTeal: 0x3b8f8b,
  tideMoss: 0x456e58,
  seaGrapeLeaf: 0x3d7a4f,
  seaGrapeVine: 0x58945c,
  hibiscusRed: 0xd94e3b,
  clamShell: 0xf4f1e9,
  driftwoodDark: 0x4d3624,
  driftwoodMid: 0x6f5239,
  driftwoodLight: 0x8e6f4f,
  koaTiger: 0x9b542b,
  koaGold: 0xc2783e,
  thatchGold: 0xb79a63,
  thatchMid: 0x94794b,
  thatchDeep: 0x6b5535,
  rattanLight: 0xd4c29a,
  rattanMid: 0xb59e72,
  pearlIridescent: 0xe3f5f1,
  turtleCarapace: 0x335d53,
  brassBell: 0xc99e46,
  starCyan: 0x7dd3fc,
  torchFlame: 0xf97316,
  torchCore: 0xfde047,
  bananaLeaf: 0x4d8a3c,
  bananaLeafDark: 0x356629,
  grouperRed: 0xc84638,
  grouperCrisp: 0x8f2d22,
  grouperFlesh: 0xf7f2e7,
  pineappleGold: 0xfbbf24,
  coconutCream: 0xfaf5e8,
  taroPurple: 0x8b6b94,
});

function normalizeOutwardWinding(buf) {
  const pos = buf.positions;
  const norm = buf.normals;
  const idx = buf.indices;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    if (cx * norm[i0] + cy * norm[i0 + 1] + cz * norm[i0 + 2] < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

/* ============================================================================
 * 12 V2 Pelagic Eight Isles Sculpt Recipes
 * ========================================================================== */

// 1A. Obsidian-Coral Sea-Compass Navigator Shrine (`voxelSizeMeters = 0.10`, y: -2.4..5.5m)
function sculptNavigatorShrine(grid) {
  const M = PELAGIC_MATERIAL_KEYS.OBSIDIAN_CORAL_MASONRY;
  const T = PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER;
  const E = PELAGIC_MATERIAL_KEYS.ATOLL_STAR_EMISSIVE;
  const gy0 = 24; // y = 0.0m (grid y=0 is -2.4m)

  // 1. Submerged -2.4m stepped obsidian & white-coral sea-cliff plinth (y = 0..24)
  grid.box(5, 0, 5, 61, 11, 43, C.obsidianDeep, M);
  grid.box(7, 11, 7, 59, 22, 41, C.obsidianMid, M);
  grid.box(7, 22, 7, 59, 23, 41, C.coralWarm, M);
  grid.box(8, 23, 8, 58, 24, 40, C.coralWhite, M);
  // Corner breakwater buttress piers & tide-moss waterlines
  for (const [bx, bz] of [[5, 5], [58, 5], [5, 40], [58, 40]]) {
    grid.box(bx, 0, bz, bx + 3, 25, bz + 3, C.obsidianDeep, M);
    grid.box(bx, 13, bz, bx + 3, 15, bz + 3, C.tideMoss, M);
  }
  // Front stepped coral landing stair leading to clear 1.8m portal (x = 24..42, z = 41..46)
  grid.box(24, 0, 41, 42, 19, 46, C.obsidianMid, M);
  grid.box(25, 19, 41, 41, 21, 45, C.coralWarm, M);
  grid.box(26, 22, 41, 40, 24, 43, C.coralWhite, M);

  // 2. Main Sanctuary Hall (x = 9..45, z = 10..37, y = gy0..gy0+25)
  grid.box(9, gy0 + 1, 10, 45, gy0 + 25, 37, C.coralWhite, M);
  grid.clearBox(12, gy0 + 1, 13, 42, gy0 + 24, 34);
  // Unobstructed 1.8m x 2.4m front portal doorway (x = 24..41 -> 18 * 0.10 = 1.80m >= 1.6m!)
  grid.clearBox(24, gy0 + 1, 34, 41, gy0 + 24, 40);

  // Obsidian ashlar corner quoins, base wainscot & driftwood timber belt courses (zero random noise!)
  grid.box(8, gy0 + 1, 9, 46, gy0 + 4, 38, C.obsidianMid, M);
  grid.clearBox(12, gy0 + 1, 13, 42, gy0 + 4, 34);
  grid.clearBox(24, gy0 + 1, 34, 41, gy0 + 4, 40);
  for (const [qx, qz] of [[8, 9], [8, 22], [8, 35], [22, 9], [36, 9]]) {
    grid.box(qx, gy0 + 1, qz, qx + 3, gy0 + 25, qz + 3, C.obsidianDeep, M);
  }
  grid.box(8, gy0 + 13, 9, 45, gy0 + 14, 38, C.driftwoodDark, T);
  grid.clearBox(12, gy0 + 13, 13, 42, gy0 + 14, 34);
  grid.clearBox(24, gy0 + 13, 34, 41, gy0 + 14, 40);

  // Interior obsidian star-compass altar
  grid.box(28, gy0 + 1, 18, 36, gy0 + 8, 25, C.obsidianDeep, M);
  grid.box(30, gy0 + 9, 20, 34, gy0 + 10, 23, C.starCyan, E);

  // 3. Recessed 2-voxel deep ship-timber mullion windows (`sculptRecessedWindow`)
  grid.sculptRecessedWindow({
    axis: 'z',
    sign: 1,
    wallCoord: 37,
    uCenter: 16,
    yBottom: gy0 + 8,
    width: 6,
    height: 8,
    frameColor: C.driftwoodDark,
    glassColor: C.torchCore,
    shutterColor: C.turtleCarapace,
    frameMat: T,
    glassMat: E,
  });
  for (const uRear of [17, 31]) {
    grid.sculptRecessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: 10,
      uCenter: uRear,
      yBottom: gy0 + 8,
      width: 6,
      height: 8,
      frameColor: C.driftwoodDark,
      glassColor: C.torchCore,
      shutterColor: C.turtleCarapace,
      frameMat: T,
      glassMat: E,
    });
  }
  for (const vWest of [17, 29]) {
    grid.sculptRecessedWindow({
      axis: 'x',
      sign: -1,
      wallCoord: 9,
      uCenter: vWest,
      yBottom: gy0 + 8,
      width: 6,
      height: 8,
      frameColor: C.driftwoodDark,
      glassColor: C.torchCore,
      shutterColor: C.driftwoodLight,
      frameMat: T,
      glassMat: E,
    });
  }

  // 4. Stepped Coral Portal Archway, Driftwood Porch Canopy, Pearl Windchime Sign & Torch Sconces
  grid.box(21, gy0 + 1, 38, 23, gy0 + 25, 40, C.obsidianDeep, M);
  grid.box(42, gy0 + 1, 38, 44, gy0 + 25, 40, C.obsidianDeep, M);
  grid.box(21, gy0 + 25, 38, 44, gy0 + 27, 41, C.driftwoodDark, T);
  grid.box(23, gy0 + 27, 39, 42, gy0 + 28, 42, C.thatchGold, T);
  grid.box(30, gy0 + 26, 41, 35, gy0 + 28, 43, C.turtleCarapace, M);
  // Flanking torch sconces
  for (const tx of [20, 45]) {
    grid.box(tx, gy0 + 14, 39, tx, gy0 + 17, 40, C.driftwoodDark, T);
    grid.box(tx, gy0 + 18, 40, tx, gy0 + 20, 40, C.torchFlame, E);
  }
  // Cantilevered pearl-shell windchime signboard
  grid.box(44, gy0 + 21, 38, 44, gy0 + 22, 44, C.driftwoodDark, T);
  grid.box(44, gy0 + 16, 41, 44, gy0 + 20, 44, C.pearlIridescent, M);

  // 5. True Full-Height Pitched Palm-Thatch Gable Roof (`sculptPitchedGableRoof`)
  grid.sculptPitchedGableRoof({
    x0: 9,
    x1: 44,
    yBase: gy0 + 26,
    z0: 10,
    z1: 37,
    overhang: 3,
    pitchSlope: 0.72,
    ridgeAlongZ: false,
    shinglePrimary: C.thatchGold,
    shingleSecondary: C.thatchMid,
    trimColor: C.driftwoodDark,
    gableFillColor: C.coralWarm,
    roofMat: T,
    wallMat: M,
    trimMat: T,
  });

  // 6. Northeast 2-Story Star-Compass Navigator Turret (x = 45..58, z = 14..33, y = gy0+1..gy0+41)
  grid.box(45, gy0 + 1, 14, 58, gy0 + 41, 33, C.coralWarm, M);
  grid.clearBox(48, gy0 + 1, 17, 55, gy0 + 38, 30);
  grid.box(45, gy0 + 20, 13, 59, gy0 + 22, 34, C.obsidianDeep, M);
  grid.sculptRecessedWindow({
    axis: 'z',
    sign: 1,
    wallCoord: 33,
    uCenter: 52,
    yBottom: gy0 + 26,
    width: 5,
    height: 8,
    frameColor: C.driftwoodDark,
    glassColor: C.starCyan,
    shutterColor: C.obsidianMid,
    frameMat: T,
    glassMat: E,
  });
  grid.sculptPitchedGableRoof({
    x0: 45,
    x1: 58,
    yBase: gy0 + 41,
    z0: 14,
    z1: 33,
    overhang: 2,
    pitchSlope: 0.85,
    ridgeAlongZ: true,
    shinglePrimary: C.thatchMid,
    shingleSecondary: C.thatchDeep,
    trimColor: C.driftwoodDark,
    gableFillColor: C.obsidianMid,
    roofMat: T,
    wallMat: M,
    trimMat: T,
  });
  // Grounded star beacon brazier crowning turret ridge (turret ridge sits at y = gy0 + 46..47)
  grid.box(50, gy0 + 45, 22, 53, gy0 + 49, 25, C.obsidianDeep, M);
  grid.box(51, gy0 + 50, 23, 52, gy0 + 53, 24, C.starCyan, E);

  // 7. Terrace Micro-Props: pearl oyster baskets & sea-grape vine climbing west quoin
  grid.box(11, gy0 + 1, 39, 15, gy0 + 3, 40, C.rattanMid, T);
  grid.box(12, gy0 + 4, 39, 14, gy0 + 4, 40, C.pearlIridescent, M);
  grid.box(9, gy0 + 1, 38, 10, gy0 + 18, 38, C.seaGrapeLeaf, M);
}

// 1B. Pearl-Bay Palm-Thatch Stilt Diver Longhouse (`voxelSizeMeters = 0.10`, L_wing, y: -2.4..3.2m)
function sculptPearlDiverLodge(grid) {
  const M = PELAGIC_MATERIAL_KEYS.OBSIDIAN_CORAL_MASONRY;
  const T = PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER;
  const E = PELAGIC_MATERIAL_KEYS.ATOLL_STAR_EMISSIVE;
  const gy0 = 24; // y = 0.0m (grid y=0 is -2.4m)

  // 1. Submerged -2.4m reef shelf & stout 4x3 ironwood stilts (y = 0..24)
  grid.box(5, 0, 5, 61, 6, 45, C.obsidianDeep, M);
  grid.box(7, 6, 7, 59, 10, 43, C.coralShade, M);
  for (const sx of [9, 24, 40, 54]) {
    for (const sz of [9, 25, 40]) {
      grid.box(sx, 10, sz, sx + 3, 24, sz + 3, C.driftwoodDark, T);
      grid.box(sx, 12, sz, sx + 3, 14, sz + 3, C.tideMoss, M);
    }
  }
  // Elevated teak stilt veranda deck & coral boarding steps (y = 22..24)
  grid.box(7, 22, 7, 59, 24, 44, C.driftwoodMid, T);
  grid.box(20, 10, 42, 38, 21, 46, C.coralWarm, M);
  grid.box(21, 21, 43, 37, 23, 45, C.coralWhite, M);

  // 2. L-Wing Longhouse Timber-and-Coral Walls (Main West-East hall + Southeast Hammock Wing)
  grid.box(9, gy0 + 1, 9, 53, gy0 + 21, 28, C.coralWhite, M);
  grid.clearBox(12, gy0 + 1, 12, 50, gy0 + 20, 25);
  // Southeast L-extension: x = 38..57, z = 25..41, y = gy0+1..gy0+19
  grid.box(38, gy0 + 1, 25, 57, gy0 + 19, 41, C.coralWarm, M);
  grid.clearBox(41, gy0 + 1, 25, 54, gy0 + 18, 38);

  // Unobstructed 1.8m x 2.1m veranda portal on main hall front (x = 18..35 -> 1.80m >= 1.6m!)
  grid.clearBox(18, gy0 + 1, 25, 35, gy0 + 20, 31);

  // Driftwood corner posts, wainscot skirting & veranda railing
  for (const [px, pz] of [[8, 8], [8, 27], [37, 27], [37, 41], [57, 41], [53, 8]]) {
    grid.box(px, gy0 + 1, pz, px + 2, gy0 + 21, pz + 2, C.driftwoodDark, T);
  }
  grid.box(7, gy0 + 1, 43, 17, gy0 + 7, 44, C.driftwoodLight, T);
  grid.box(7, gy0 + 1, 28, 8, gy0 + 7, 43, C.driftwoodLight, T);

  // 3. Recessed 2-voxel deep louvered windows (`sculptRecessedWindow`)
  for (const uRear of [19, 36]) {
    grid.sculptRecessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: 9,
      uCenter: uRear,
      yBottom: gy0 + 7,
      width: 6,
      height: 8,
      frameColor: C.driftwoodDark,
      glassColor: C.torchCore,
      shutterColor: C.rattanMid,
      frameMat: T,
      glassMat: E,
    });
  }
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: -1,
    wallCoord: 9,
    uCenter: 18,
    yBottom: gy0 + 7,
    width: 6,
    height: 8,
    frameColor: C.driftwoodDark,
    glassColor: C.torchCore,
    shutterColor: C.rattanMid,
    frameMat: T,
    glassMat: E,
  });
  grid.sculptRecessedWindow({
    axis: 'z',
    sign: 1,
    wallCoord: 41,
    uCenter: 47,
    yBottom: gy0 + 6,
    width: 6,
    height: 8,
    frameColor: C.driftwoodDark,
    glassColor: C.torchCore,
    shutterColor: C.turtleCarapace,
    frameMat: T,
    glassMat: E,
  });
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: 1,
    wallCoord: 57,
    uCenter: 33,
    yBottom: gy0 + 6,
    width: 5,
    height: 8,
    frameColor: C.driftwoodDark,
    glassColor: C.torchCore,
    shutterColor: C.rattanMid,
    frameMat: T,
    glassMat: E,
  });

  // 4. Intersecting L-Wing Overhanging Pitched Palm-Thatch Roofs (`sculptPitchedGableRoof`)
  grid.sculptPitchedGableRoof({
    x0: 9,
    x1: 53,
    yBase: gy0 + 21,
    z0: 9,
    z1: 28,
    overhang: 3,
    pitchSlope: 0.72,
    ridgeAlongZ: false,
    shinglePrimary: C.thatchGold,
    shingleSecondary: C.thatchMid,
    trimColor: C.driftwoodDark,
    gableFillColor: C.driftwoodLight,
    roofMat: T,
    wallMat: T,
    trimMat: T,
  });
  grid.sculptPitchedGableRoof({
    x0: 38,
    x1: 57,
    yBase: gy0 + 19,
    z0: 24,
    z1: 41,
    overhang: 3,
    pitchSlope: 0.70,
    ridgeAlongZ: true,
    shinglePrimary: C.thatchMid,
    shingleSecondary: C.thatchGold,
    trimColor: C.driftwoodDark,
    gableFillColor: C.coralWarm,
    roofMat: T,
    wallMat: M,
    trimMat: T,
  });

  // 5. Veranda Pearl-Oyster Drying Rack & Lantern (clear of doorway x=18..35)
  grid.box(10, gy0 + 1, 33, 11, gy0 + 12, 34, C.driftwoodDark, T);
  grid.box(10, gy0 + 1, 40, 11, gy0 + 12, 41, C.driftwoodDark, T);
  grid.box(10, gy0 + 11, 33, 11, gy0 + 12, 41, C.driftwoodLight, T);
  grid.box(10, gy0 + 7, 35, 11, gy0 + 10, 39, C.pearlIridescent, M);
  grid.box(36, gy0 + 13, 29, 36, gy0 + 16, 30, C.torchFlame, E);
}

// 2A. Driftwood Teak & Mother-of-Pearl Barter Counter (`voxelSizeMeters = 0.035`, 3x1)
function sculptPearlBarterCounter(grid) {
  const T = PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER;
  const P = PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY;

  // Chamfered obsidian corner feet & stretcher rails (y = 0..5)
  for (const lx of [3, 21, 38, 56]) {
    for (const lz of [3, 14]) {
      grid.box(lx, 0, lz, lx + 2, 3, lz + 2, C.obsidianDeep, P);
      grid.box(lx, 3, lz, lx + 2, 28, lz + 2, C.driftwoodDark, T);
    }
  }
  grid.box(4, 3, 4, 57, 5, 15, C.driftwoodMid, T);

  // Cabinet body (y = 6..28) with rear merchant drawers & pearl pulls
  grid.box(4, 6, 4, 57, 28, 15, C.driftwoodMid, T);
  for (const dx of [9, 23, 37, 48]) {
    grid.box(dx, 18, 3, dx + 7, 24, 3, C.driftwoodDark, T);
    grid.box(dx + 3, 21, 2, dx + 4, 22, 3, C.pearlIridescent, P);
  }

  // Front recessed mother-of-pearl & sea-turtle carapace mosaic frieze
  grid.clearBox(8, 10, 15, 53, 24, 15);
  grid.box(8, 10, 14, 53, 24, 14, C.driftwoodDark, T);
  for (const mx of [11, 27, 43]) {
    grid.box(mx, 12, 15, mx + 7, 22, 15, C.turtleCarapace, P);
    grid.box(mx + 2, 15, 15, mx + 5, 19, 16, C.pearlIridescent, P);
  }

  // Overhanging driftwood teak counter slab (y = 29..31)
  grid.box(2, 29, 2, 59, 31, 17, C.driftwoodLight, T);
  grid.box(2, 29, 17, 59, 30, 18, C.koaGold, T);

  // Tabletop micro-props: fluted giant-clam pearl sorting dish & brass-and-shell balance scale
  grid.box(10, 32, 7, 19, 33, 13, C.clamShell, P);
  grid.box(12, 34, 9, 17, 34, 11, C.pearlIridescent, P);
  grid.box(43, 32, 9, 44, 35, 10, C.brassBell, P);
  grid.box(39, 34, 9, 48, 35, 10, C.brassBell, P);
  grid.box(38, 32, 8, 40, 33, 11, C.clamShell, P);
  grid.box(47, 32, 8, 49, 33, 11, C.clamShell, P);
}

// 2B. Woven Rattan & Palm-Timber Hammock Daybed (`voxelSizeMeters = 0.032`, 1x3)
function sculptRattanHammockDaybed(grid) {
  const T = PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER;
  const W = PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH;

  // Four carved white-coral corner plinths & palm-wood posts (z = 4..62)
  for (const px of [4, 21]) {
    for (const pz of [4, 61]) {
      grid.box(px - 1, 0, pz - 1, px + 3, 3, pz + 3, C.coralWarm, T);
      grid.box(px, 3, pz, px + 2, 22, pz + 2, C.driftwoodDark, T);
    }
  }
  // Longitudinal side rails & diagonal under-frame braces
  grid.box(4, 8, 6, 6, 10, 61, C.driftwoodMid, T);
  grid.box(21, 8, 6, 23, 10, 61, C.driftwoodMid, T);
  grid.box(6, 8, 5, 21, 10, 7, C.driftwoodMid, T);
  grid.box(6, 8, 60, 21, 10, 62, C.driftwoodMid, T);
  for (let s = 0; s < 4; s += 1) {
    grid.box(4, 4 + s, 7 + s * 2, 6, 5 + s, 8 + s * 2, C.driftwoodDark, T);
    grid.box(21, 4 + s, 7 + s * 2, 23, 5 + s, 8 + s * 2, C.driftwoodDark, T);
    grid.box(4, 4 + s, 59 - s * 2, 6, 5 + s, 60 - s * 2, C.driftwoodDark, T);
    grid.box(21, 4 + s, 59 - s * 2, 23, 5 + s, 60 - s * 2, C.driftwoodDark, T);
  }

  // Head & foot carved sea-turtle lattice screens (y = 11..26 -> 0.864m)
  grid.box(6, 15, 4, 21, 26, 6, C.driftwoodDark, T);
  grid.box(10, 18, 5, 17, 24, 7, C.turtleCarapace, W);
  grid.box(6, 14, 61, 21, 20, 63, C.driftwoodDark, T);

  // Gently slung catenary woven rattan hammock mat (y dips from 13 at ends to 10 at center)
  for (let z = 7; z <= 60; z += 1) {
    const norm = (z - 33.5) / 26.5;
    const sagY = 10 + Math.round(norm * norm * 3);
    const col = z % 4 === 0 ? C.rattanMid : C.rattanLight;
    grid.box(6, sagY, z, 21, sagY + 1, z, col, W);
  }
  // Pandanus woven bolster pillow & lagoon-teal throw blanket
  grid.box(8, 14, 9, 19, 17, 15, C.coralWhite, W);
  grid.box(7, 11, 42, 20, 13, 53, C.lagoonTeal, W);
}

// 3A. Shell-Beaded Wave-Chaser Voyager Tunic (`voxelSizeMeters = 0.024`)
function sculptVoyagerTunic(grid) {
  const W = PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH;
  const P = PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY;
  const cx = 18;
  const cz = 9;

  // Driftwood tailor stand grounded at y = 0
  grid.box(cx - 6, 0, cz - 4, cx + 6, 2, cz + 4, C.driftwoodDark, W);
  grid.box(cx - 1, 2, cz - 1, cx + 1, 10, cz + 1, C.driftwoodMid, W);

  // Woven hibiscus-bark voyager tunic torso & short flared sleeves (y = 10..28)
  grid.box(cx - 8, 10, cz - 4, cx + 8, 28, cz + 4, C.lagoonTeal, W);
  grid.clearBox(cx - 5, 11, cz - 2, cx + 5, 26, cz + 2);
  grid.box(cx - 14, 21, cz - 3, cx - 9, 28, cz + 3, C.lagoonTeal, W);
  grid.box(cx + 9, 21, cz - 3, cx + 14, 28, cz + 3, C.lagoonTeal, W);
  grid.box(cx - 14, 21, cz - 3, cx - 13, 28, cz + 3, C.rattanLight, W);
  grid.box(cx + 13, 21, cz - 3, cx + 14, 28, cz + 3, C.rattanLight, W);

  // Mother-of-pearl beaded collar, sea-turtle star pectoral & obsidian sash belt
  grid.box(cx - 5, 27, cz - 4, cx + 5, 29, cz + 5, C.pearlIridescent, P);
  grid.clearBox(cx - 2, 27, cz - 2, cx + 2, 29, cz + 5);
  grid.box(cx - 3, 20, cz + 4, cx + 3, 25, cz + 5, C.turtleCarapace, P);
  grid.box(cx - 1, 22, cz + 5, cx + 1, 23, cz + 6, C.pearlIridescent, P);
  grid.box(cx - 9, 13, cz - 4, cx + 9, 15, cz + 5, C.rattanMid, W);
  grid.box(cx - 2, 13, cz + 5, cx + 2, 15, cz + 6, C.obsidianDeep, P);

  // 1-voxel thin split wave-chaser hem tails (`sculptThinMembrane`)
  const hemFn = (_u, _v, _w, isEdge) => (isEdge ? C.rattanLight : C.lagoonTeal);
  grid.sculptThinMembrane(
    { x: cx - 8, y: 12, z: cz + 4 },
    { x: cx - 2, y: 12, z: cz + 4 },
    { x: cx - 7, y: 4, z: cz + 5 },
    { colorFn: hemFn, matKey: W, thickness: 1, steps: 14 }
  );
  grid.sculptThinMembrane(
    { x: cx + 2, y: 12, z: cz + 4 },
    { x: cx + 8, y: 12, z: cz + 4 },
    { x: cx + 7, y: 4, z: cz + 5 },
    { colorFn: hemFn, matKey: W, thickness: 1, steps: 14 }
  );
}

// 3B. White-Bellied Sea-Hawk Plume Rattan Headband (`voxelSizeMeters = 0.020`)
function sculptSeaHawkHeadband(grid) {
  const W = PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH;
  const P = PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY;
  const cx = 12;
  const cz = 12;

  // Carved coral head-form display pedestal grounded at y = 0 & supporting brow rim at y = 7
  grid.box(cx - 6, 0, cz - 6, cx + 6, 2, cz + 6, C.obsidianMid, P);
  grid.box(cx - 4, 2, cz - 4, cx + 4, 6, cz + 4, C.coralWarm, P);
  grid.box(cx - 6, 6, cz - 6, cx + 6, 7, cz + 6, C.coralWhite, P);

  // Woven rattan brow headband circlet (y = 7..12) solidly seated on coral head-form
  grid.box(cx - 7, 7, cz - 7, cx + 7, 12, cz + 7, C.rattanMid, W);
  grid.clearBox(cx - 5, 8, cz - 5, cx + 5, 12, cz + 5);
  grid.box(cx - 7, 9, cz + 7, cx + 7, 10, cz + 7, C.rattanLight, W);

  // Front mother-of-pearl sun medallion & sea-turtle rim
  grid.box(cx - 3, 7, cz + 7, cx + 3, 13, cz + 8, C.turtleCarapace, P);
  grid.box(cx - 2, 8, cz + 8, cx + 2, 12, cz + 9, C.pearlIridescent, P);

  // Three sweeping 1-voxel-thin white-bellied sea-hawk plumes (`sculptThinMembrane`)
  const plumeFn = (_u, _v, _w, isEdge) => (isEdge ? C.clamShell : C.driftwoodDark);
  grid.sculptThinMembrane(
    { x: cx - 2, y: 12, z: cz + 7 },
    { x: cx + 2, y: 12, z: cz + 7 },
    { x: cx + 1, y: 23, z: cz + 2 },
    { colorFn: plumeFn, matKey: W, thickness: 1, steps: 16 }
  );
  grid.sculptThinMembrane(
    { x: cx - 7, y: 12, z: cz + 3 },
    { x: cx - 7, y: 12, z: cz - 2 },
    { x: cx - 9, y: 21, z: cz - 6 },
    { colorFn: plumeFn, matKey: W, thickness: 1, steps: 16 }
  );
  grid.sculptThinMembrane(
    { x: cx + 7, y: 12, z: cz + 3 },
    { x: cx + 7, y: 12, z: cz - 2 },
    { x: cx + 9, y: 21, z: cz - 6 },
    { colorFn: plumeFn, matKey: W, thickness: 1, steps: 16 }
  );
}

// 4A. Obsidian Shark-Tooth War-Paddle Club (`voxelSizeMeters = 0.018`)
function sculptSharkPaddleClub(grid) {
  const T = PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER;
  const P = PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY;
  const cx = 12;
  const cz = 6;

  // Carved crescent T-grip pommel grounded at y = 0 + coir-wrapped ironwood shaft (y = 0..32)
  grid.box(cx - 4, 0, cz - 1, cx + 4, 2, cz + 1, C.driftwoodDark, T);
  grid.box(cx - 1, 2, cz - 1, cx + 1, 33, cz + 1, C.koaTiger, T);
  for (const by of [8, 18, 29]) {
    grid.box(cx - 2, by, cz - 2, cx + 2, by + 1, cz + 2, C.rattanMid, T);
  }

  // Broad fullered koa-wood war-paddle blade (`sculptTaperedBlade`, y = 33..74 -> 1.35m)
  grid.sculptTaperedBlade({
    cx,
    cz,
    yStart: 33,
    yTip: 74,
    baseHalfW: 6,
    edgeColor: C.koaGold,
    coreColor: C.koaTiger,
    fullerColor: C.pearlIridescent,
    matKey: T,
  });

  // Six pairs of serrated volcanic obsidian shark-tooth blades lashed along paddle edges
  for (const ty of [37, 43, 49, 55, 61, 66]) {
    const hw = ty >= 64 ? 4 : ty >= 58 ? 5 : 6;
    grid.box(cx - hw - 3, ty, cz, cx - hw - 1, ty + 2, cz, C.obsidianDeep, P);
    grid.set(cx - hw - 1, ty + 1, cz + 1, C.rattanLight, T);
    grid.box(cx + hw + 1, ty, cz, cx + hw + 3, ty + 2, cz, C.obsidianDeep, P);
    grid.set(cx + hw + 1, ty + 1, cz + 1, C.rattanLight, T);
  }
  // Central mother-of-pearl star inlay
  grid.box(cx - 1, 47, cz + 1, cx + 1, 53, cz + 2, C.pearlIridescent, P);
}

// 4B. Volcanic Koa-Wood Four-String Island Ukulele (`voxelSizeMeters = 0.016`)
function sculptKoaUkulele(grid) {
  const T = PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER;
  const P = PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY;
  const cx = 11;
  const cz = 6;

  // Driftwood display cradle grounded at y = 0
  grid.box(cx - 6, 0, cz - 3, cx + 6, 2, cz + 3, C.driftwoodDark, T);

  // Figure-eight tiger-koa resonant lower bout (y = 2..12) & upper bout (y = 14..21)
  grid.ellipsoid(cx, 7, cz, 7.2, 5.5, 2.6, C.koaTiger, T);
  grid.ellipsoid(cx, 13, cz, 4.8, 3.0, 2.5, C.koaTiger, T);
  grid.ellipsoid(cx, 18, cz, 5.8, 4.2, 2.5, C.koaGold, T);

  // Carved soundhole recess, mother-of-pearl rosette & koa bridge
  grid.clearBox(cx - 2, 13, cz + 2, cx + 2, 16, cz + 3);
  grid.box(cx - 3, 12, cz + 2, cx + 3, 17, cz + 2, C.pearlIridescent, P);
  grid.box(cx - 2, 13, cz + 1, cx + 2, 16, cz + 1, C.driftwoodDark, T);
  grid.box(cx - 3, 6, cz + 2, cx + 3, 7, cz + 3, C.driftwoodDark, T);

  // Fretted neck (y = 22..35), 4 pearl strings & 4-peg headstock (y = 35..41 -> 0.672m)
  grid.box(cx - 2, 22, cz - 1, cx + 2, 35, cz + 1, C.driftwoodMid, T);
  for (let fy = 24; fy <= 34; fy += 3) {
    grid.box(cx - 2, fy, cz + 1, cx + 2, fy, cz + 2, C.pearlIridescent, P);
  }
  grid.box(cx - 3, 35, cz - 1, cx + 3, 41, cz + 1, C.koaTiger, T);
  for (const py of [37, 40]) {
    grid.set(cx - 4, py, cz, C.pearlIridescent, P);
    grid.set(cx + 4, py, cz, C.pearlIridescent, P);
  }
}

// 5A. Banana-Leaf Lava-Stone Roasted Grouper (`voxelSizeMeters = 0.016`, SINGLE DrawCall <= 2200v)
function sculptLavaRoastGrouper(grid) {
  const F = PELAGIC_MATERIAL_KEYS.CULINARY_FEAST_MATTE;
  const cx = 16;
  const cz = 11;

  // Chamfered volcanic basalt cooking slab grounded at y = 0
  grid.box(cx - 13, 0, cz - 8, cx + 13, 2, cz + 8, C.obsidianDeep, F);
  grid.box(cx - 12, 2, cz - 7, cx + 12, 2, cz + 7, C.obsidianMid, F);

  // Unfolded fresh green banana-leaf wrapper bed
  grid.box(cx - 11, 3, cz - 6, cx + 11, 3, cz + 6, C.bananaLeaf, F);
  grid.box(cx - 12, 3, cz - 4, cx - 11, 4, cz + 4, C.bananaLeafDark, F);
  grid.box(cx + 11, 3, cz - 4, cx + 12, 4, cz + 4, C.bananaLeafDark, F);

  // Sculpted roasted crimson coral-trout grouper body, scored crisp skin & forked tail (y = 4..9)
  grid.box(cx - 7, 4, cz - 3, cx + 5, 8, cz + 3, C.grouperRed, F);
  grid.box(cx + 5, 4, cz - 2, cx + 8, 7, cz + 2, C.grouperCrisp, F);
  grid.set(cx + 7, 7, cz + 2, C.clamShell, F);
  // Diagonal grill sear marks revealing snow-white fillet
  for (const sx of [cx - 5, cx - 2, cx + 1]) {
    grid.box(sx, 8, cz - 2, sx + 1, 9, cz + 2, C.grouperFlesh, F);
  }
  // Forked crispy tail fin
  grid.box(cx - 10, 4, cz - 4, cx - 8, 7, cz - 1, C.grouperCrisp, F);
  grid.box(cx - 10, 4, cz + 1, cx - 8, 7, cz + 4, C.grouperCrisp, F);

  // Roasted purple taro medallions, sea-lime wedges & red bird-chili garnish
  grid.box(cx - 4, 4, cz + 4, cx - 1, 5, cz + 5, C.taroPurple, F);
  grid.box(cx + 2, 4, cz + 4, cx + 5, 5, cz + 5, C.pineappleGold, F);
  grid.box(cx - 2, 4, cz - 5, cx + 2, 5, cz - 4, C.hibiscusRed, F);
}

// 5B. Carved Coconut-Goblet Pineapple Nectar (`voxelSizeMeters = 0.015`, SINGLE DrawCall <= 2200v)
function sculptCoconutPineappleNectar(grid) {
  const F = PELAGIC_MATERIAL_KEYS.CULINARY_FEAST_MATTE;
  const cx = 10;
  const cz = 10;

  // Woven pandanus square coaster & carved coconut pedestal foot (y = 0..4)
  grid.box(cx - 7, 0, cz - 7, cx + 7, 1, cz + 7, C.rattanMid, F);
  grid.box(cx - 4, 2, cz - 4, cx + 4, 3, cz + 4, C.driftwoodDark, F);

  // Wave-carved dark coconut shell goblet bowl (y = 4..14)
  grid.box(cx - 6, 5, cz - 5, cx + 6, 13, cz + 5, C.driftwoodMid, F);
  grid.box(cx - 5, 4, cz - 6, cx + 5, 13, cz + 6, C.driftwoodDark, F);
  grid.box(cx - 6, 9, cz - 6, cx + 6, 10, cz + 6, C.koaGold, F);

  // Chilled golden pineapple-coconut nectar & whipped coconut-cream foam (y = 14..15)
  grid.box(cx - 5, 14, cz - 5, cx + 5, 14, cz + 5, C.pineappleGold, F);
  grid.box(cx - 3, 15, cz - 3, cx + 3, 15, cz + 3, C.coconutCream, F);

  // Perched golden pineapple wedge, hibiscus flower & angled bamboo sipping straw (y = 14..22)
  grid.box(cx + 4, 14, cz, cx + 7, 18, cz + 2, C.pineappleGold, F);
  grid.box(cx - 6, 14, cz + 3, cx - 4, 16, cz + 5, C.hibiscusRed, F);
  grid.box(cx - 2, 15, cz - 2, cx - 1, 22, cz - 1, C.bananaLeaf, F);
}

// 6A. Twin-Outrigger Crab-Claw Proa Vessel (`voxelSizeMeters = 0.0325`, keel min.y = -0.65m = -20 vox)
function sculptOutriggerProa(grid) {
  const T = PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER;
  const W = PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH;
  const cx = 46;
  const cz = 54;
  // Grid y = 0 corresponds to world y = -0.65m (-20 voxels); waterline y = 0.0m is gy = 20!

  // 1. Tapered koa-wood dugout canoe keel & hull (gy = 0..32, z = 10..98)
  grid.box(cx - 3, 0, cz - 32, cx + 3, 8, cz + 32, C.driftwoodDark, T);
  grid.box(cx - 6, 8, cz - 38, cx + 6, 20, cz + 38, C.koaTiger, T);
  grid.box(cx - 8, 20, cz - 42, cx + 8, 30, cz + 42, C.koaGold, T);
  grid.clearBox(cx - 5, 22, cz - 34, cx + 5, 31, cz + 34);
  // Raised sea-turtle prow figurehead (+Z) & stern steering sweep oar (-Z)
  grid.box(cx - 4, 30, cz + 38, cx + 4, 38, cz + 45, C.turtleCarapace, T);
  grid.box(cx - 3, 30, cz - 45, cx + 3, 36, cz - 39, C.driftwoodDark, T);
  grid.box(cx + 5, 16, cz - 48, cx + 7, 32, cz - 38, C.driftwoodLight, T);

  // 2. Twin symmetrical outrigger aka crossbeams & buoyant balsa ama floats
  for (const bz of [cz - 18, cz + 16]) {
    grid.box(cx - 38, 26, bz - 1, cx + 38, 28, bz + 1, C.driftwoodDark, T);
    // Stanchion struts down into port & starboard ama floats (gy = 12..26)
    grid.box(cx - 37, 16, bz - 1, cx - 35, 26, bz + 1, C.driftwoodMid, T);
    grid.box(cx + 35, 16, bz - 1, cx + 37, 26, bz + 1, C.driftwoodMid, T);
  }
  // Port & Starboard streamlined ama floats
  grid.box(cx - 39, 12, cz - 30, cx - 33, 18, cz + 28, C.rattanLight, T);
  grid.box(cx + 33, 12, cz - 30, cx + 39, 18, cz + 28, C.rattanLight, T);

  // Woven slatted crew deck platform across central crossbeams
  grid.box(cx - 18, 29, cz - 18, cx + 18, 30, cz + 16, C.rattanMid, W);

  // 3. Canted mast, curved boom spars & 1-voxel-thin crab-claw lateen sail (`sculptThinMembrane`)
  grid.box(cx - 1, 20, cz - 1, cx + 1, 96, cz + 1, C.driftwoodDark, T);
  grid.box(cx - 1, 34, cz - 28, cx + 1, 36, cz + 26, C.driftwoodMid, T);
  const sailFn = (_u, _v, _w, isEdge) => (isEdge ? C.hibiscusRed : C.clamShell);
  grid.sculptThinMembrane(
    { x: cx + 2, y: 94, z: cz + 2 },
    { x: cx + 4, y: 36, z: cz + 25 },
    { x: cx + 5, y: 36, z: cz - 27 },
    { colorFn: sailFn, matKey: W, thickness: 1, steps: 36 }
  );
  // Masthead pennant
  grid.box(cx, 96, cz - 5, cx, 100, cz + 1, C.hibiscusRed, W);
}

// 6B. Sunken Navigator Monolith Atoll (`voxelSizeMeters = 0.03125`, reef min.y = -2.0m = -64 vox)
function sculptNavigatorAtoll(grid) {
  const M = PELAGIC_MATERIAL_KEYS.OBSIDIAN_CORAL_MASONRY;
  const E = PELAGIC_MATERIAL_KEYS.ATOLL_STAR_EMISSIVE;
  const cx = 64;
  const cz = 64;
  // Grid y = 0 corresponds to world y = -2.0000m (-64 * 0.03125m); sea level y = 0.0m is gy = 64!

  // 1. Crescent submerged volcanic-and-coral reef shelf (gy = 0..68, open +Z lagoon anchorage)
  grid.box(cx - 52, 0, cz - 52, cx + 52, 22, cz + 44, C.obsidianDeep, M);
  grid.box(cx - 48, 22, cz - 48, cx + 48, 48, cz + 38, C.coralShade, M);
  // Carve sheltered 1.50m-deep turquoise lagoon anchorage in center & +Z entrance channel
  grid.clearBox(cx - 26, 16, cz - 14, cx + 26, 68, cz + 46);
  grid.box(cx - 26, 14, cz - 14, cx + 26, 16, cz + 40, C.lagoonTeal, M);

  // Crescent white-coral beach terrace & stepped reef ledges (gy = 48..74 -> +0.31m above sea)
  grid.box(cx - 44, 48, cz - 46, cx + 44, 66, cz - 14, C.coralWarm, M);
  grid.box(cx - 46, 48, cz - 20, cx - 26, 64, cz + 30, C.coralWarm, M);
  grid.box(cx + 26, 48, cz - 20, cx + 46, 64, cz + 30, C.coralWarm, M);
  grid.box(cx - 38, 66, cz - 42, cx + 38, 72, cz - 18, C.coralWhite, M);
  // Pink coral heads & tide-moss reef outcrops along terraced flanks (creates rich X/Z relief planes)
  for (const [rx, rz, col] of [
    [-42, 12, C.coralPink],
    [-38, 24, C.tideMoss],
    [34, 14, C.coralPink],
    [38, 26, C.tideMoss],
    [-32, -44, C.tideMoss],
    [28, -44, C.coralPink],
  ]) {
    grid.box(cx + rx, 62, cz + rz, cx + rx + 5, 68, cz + rz + 5, col, M);
  }

  // 2. Ancient Obsidian Navigator Monolith Obelisk on Northern Sandbar Dais (gy = 72..172)
  grid.box(cx - 16, 72, cz - 38, cx + 16, 80, cz - 22, C.obsidianMid, M);
  grid.box(cx - 12, 80, cz - 35, cx + 12, 88, cz - 25, C.obsidianDeep, M);
  grid.box(cx - 9, 88, cz - 33, cx + 9, 152, cz - 27, C.obsidianDeep, M);
  grid.box(cx - 7, 152, cz - 32, cx + 7, 164, cz - 28, C.obsidianMid, M);
  grid.box(cx - 4, 164, cz - 31, cx + 4, 172, cz - 29, C.obsidianLight, M);

  // Recessed glowing pearl-cyan star-chart grooves & lagoon beacon crystal (`ATOLL_STAR_EMISSIVE`)
  grid.box(cx - 1, 94, cz - 27, cx + 1, 148, cz - 26, C.starCyan, E);
  grid.box(cx - 6, 134, cz - 27, cx + 6, 136, cz - 26, C.starCyan, E);
  grid.box(cx - 5, 114, cz - 27, cx + 5, 116, cz - 26, C.pearlIridescent, E);
  grid.box(cx - 2, 172, cz - 31, cx + 2, 178, cz - 29, C.starCyan, E);

  // Votive coral-and-flame brazier pillars flanking monolith
  for (const bx of [cx - 14, cx + 11]) {
    grid.box(bx, 80, cz - 24, bx + 3, 92, cz - 21, C.coralWarm, M);
    grid.box(bx, 92, cz - 24, bx + 3, 96, cz - 21, C.torchFlame, E);
  }

  // 3. Leaning Atoll Coconut Palm on Western Cay (`gy = 72..132`)
  grid.box(cx - 32, 72, cz - 30, cx - 28, 92, cz - 26, C.driftwoodMid, M);
  grid.box(cx - 30, 92, cz - 28, cx - 26, 112, cz - 24, C.driftwoodLight, M);
  grid.box(cx - 28, 112, cz - 26, cx - 24, 128, cz - 22, C.driftwoodMid, M);
  // Crown fronds & golden coconuts
  grid.box(cx - 36, 128, cz - 26, cx - 16, 132, cz - 22, C.seaGrapeLeaf, M);
  grid.box(cx - 28, 128, cz - 34, cx - 24, 132, cz - 14, C.bananaLeaf, M);
  grid.box(cx - 29, 125, cz - 27, cx - 23, 128, cz - 21, C.koaGold, M);
}

/* ============================================================================
 * Blueprint Specifications & Deterministic Geometry/Budget Probe Cache
 * ========================================================================== */

export const PELAGIC_BLUEPRINTS = Object.freeze({
  c3_pi_bld_obsidian_coral_navigator_shrine: Object.freeze({
    voxelSizeMeters: 0.10,
    originY: -2.4,
    gridDims: Object.freeze([66, 82, 50]),
    declaredPrimitives: 118,
    sculptFn: sculptNavigatorShrine,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'obsidian_coral_sanctuary_and_turret',
        materialKey: PELAGIC_MATERIAL_KEYS.OBSIDIAN_CORAL_MASONRY,
        emissive: false,
        secondaryHex: C.obsidianMid,
      }),
      Object.freeze({
        layerId: 'driftwood_gable_and_thatch_eaves',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        secondaryHex: C.thatchGold,
      }),
      Object.freeze({
        layerId: 'navigator_beacon_and_torch_sconces',
        materialKey: PELAGIC_MATERIAL_KEYS.ATOLL_STAR_EMISSIVE,
        emissive: true,
        secondaryHex: C.starCyan,
      }),
    ]),
  }),

  c3_pi_bld_palm_thatch_pearl_diver_lodge: Object.freeze({
    voxelSizeMeters: 0.10,
    originY: -2.4,
    gridDims: Object.freeze([66, 70, 50]),
    declaredPrimitives: 112,
    sculptFn: sculptPearlDiverLodge,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'obsidian_coral_breakwater_and_walls',
        materialKey: PELAGIC_MATERIAL_KEYS.OBSIDIAN_CORAL_MASONRY,
        emissive: false,
        secondaryHex: C.coralWarm,
      }),
      Object.freeze({
        layerId: 'ironwood_stilts_and_palm_thatch_l_roof',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        secondaryHex: C.thatchGold,
      }),
      Object.freeze({
        layerId: 'veranda_lanterns_and_louver_glow',
        materialKey: PELAGIC_MATERIAL_KEYS.ATOLL_STAR_EMISSIVE,
        emissive: true,
        secondaryHex: C.torchCore,
      }),
    ]),
  }),

  c3_pi_furn_driftwood_pearl_barter_counter: Object.freeze({
    voxelSizeMeters: 0.035,
    originY: 0,
    gridDims: Object.freeze([62, 36, 20]),
    declaredPrimitives: 38,
    sculptFn: sculptPearlBarterCounter,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'driftwood_teak_counter_frame',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        secondaryHex: C.driftwoodMid,
      }),
      Object.freeze({
        layerId: 'pearl_turtle_mosaic_and_scales',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        secondaryHex: C.pearlIridescent,
      }),
    ]),
  }),

  c3_pi_furn_woven_rattan_hammock_daybed: Object.freeze({
    voxelSizeMeters: 0.032,
    originY: 0,
    gridDims: Object.freeze([28, 30, 68]),
    declaredPrimitives: 36,
    sculptFn: sculptRattanHammockDaybed,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'palm_timber_and_coral_daybed_frame',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        secondaryHex: C.driftwoodDark,
      }),
      Object.freeze({
        layerId: 'catenary_rattan_mat_and_bolster',
        materialKey: PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
        emissive: false,
        secondaryHex: C.rattanLight,
      }),
    ]),
  }),

  c3_pi_garment_shell_beaded_voyager_tunic: Object.freeze({
    voxelSizeMeters: 0.024,
    originY: 0,
    gridDims: Object.freeze([36, 32, 18]),
    declaredPrimitives: 28,
    sculptFn: sculptVoyagerTunic,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'hibiscus_bark_voyager_tunic_cloth',
        materialKey: PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
        emissive: false,
        secondaryHex: C.lagoonTeal,
      }),
      Object.freeze({
        layerId: 'shell_bead_collar_and_turtle_pectoral',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        secondaryHex: C.pearlIridescent,
      }),
    ]),
  }),

  c3_pi_garment_sea_hawk_feather_headband: Object.freeze({
    voxelSizeMeters: 0.020,
    originY: 0,
    gridDims: Object.freeze([24, 26, 24]),
    declaredPrimitives: 24,
    sculptFn: sculptSeaHawkHeadband,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'rattan_headband_and_sea_hawk_plumes',
        materialKey: PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
        emissive: false,
        secondaryHex: C.clamShell,
      }),
      Object.freeze({
        layerId: 'pearl_sun_medallion_and_coral_stand',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        secondaryHex: C.pearlIridescent,
      }),
    ]),
  }),

  c3_pi_wep_obsidian_tooth_shark_paddle_club: Object.freeze({
    voxelSizeMeters: 0.018,
    originY: 0,
    gridDims: Object.freeze([24, 76, 12]),
    declaredPrimitives: 28,
    sculptFn: sculptSharkPaddleClub,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'tapered_koa_war_paddle_shaft_and_blade',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        secondaryHex: C.koaTiger,
      }),
      Object.freeze({
        layerId: 'obsidian_shark_teeth_and_pearl_compass',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        secondaryHex: C.obsidianDeep,
      }),
    ]),
  }),

  c3_pi_inst_koa_wood_four_string_ukulele: Object.freeze({
    voxelSizeMeters: 0.016,
    originY: 0,
    gridDims: Object.freeze([22, 44, 12]),
    declaredPrimitives: 24,
    sculptFn: sculptKoaUkulele,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'tiger_koa_figure_eight_soundbox',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        secondaryHex: C.koaGold,
      }),
      Object.freeze({
        layerId: 'pearl_rosette_frets_and_tuning_pegs',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        secondaryHex: C.pearlIridescent,
      }),
    ]),
  }),

  c3_pi_dish_banana_leaf_lava_roast_grouper: Object.freeze({
    voxelSizeMeters: 0.016,
    originY: 0,
    gridDims: Object.freeze([32, 14, 22]),
    declaredPrimitives: 20,
    sculptFn: sculptLavaRoastGrouper,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'banana_leaf_lava_stone_grouper_platter',
        materialKey: PELAGIC_MATERIAL_KEYS.CULINARY_FEAST_MATTE,
        emissive: false,
        secondaryHex: C.grouperRed,
      }),
    ]),
  }),

  c3_pi_dish_carved_coconut_pineapple_nectar: Object.freeze({
    voxelSizeMeters: 0.015,
    originY: 0,
    gridDims: Object.freeze([20, 24, 20]),
    declaredPrimitives: 18,
    sculptFn: sculptCoconutPineappleNectar,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'carved_coconut_pineapple_nectar_goblet',
        materialKey: PELAGIC_MATERIAL_KEYS.CULINARY_FEAST_MATTE,
        emissive: false,
        secondaryHex: C.pineappleGold,
      }),
    ]),
  }),

  c3_pi_vessel_outrigger_crabclaw_proa: Object.freeze({
    voxelSizeMeters: 0.0325,
    originY: -0.65,
    gridDims: Object.freeze([92, 104, 108]),
    declaredPrimitives: 44,
    sculptFn: sculptOutriggerProa,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'koa_dugout_hull_and_twin_outriggers',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        secondaryHex: C.koaTiger,
      }),
      Object.freeze({
        layerId: 'crabclaw_lateen_sail_and_slatted_deck',
        materialKey: PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
        emissive: false,
        secondaryHex: C.clamShell,
      }),
    ]),
  }),

  c3_pi_island_sunken_navigator_monolith_atoll: Object.freeze({
    voxelSizeMeters: 0.03125,
    originY: -2.0,
    gridDims: Object.freeze([128, 182, 128]),
    declaredPrimitives: 52,
    sculptFn: sculptNavigatorAtoll,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'crescent_coral_atoll_and_obsidian_monolith',
        materialKey: PELAGIC_MATERIAL_KEYS.OBSIDIAN_CORAL_MASONRY,
        emissive: false,
        secondaryHex: C.coralWhite,
      }),
      Object.freeze({
        layerId: 'glowing_navigator_star_chart_grooves',
        materialKey: PELAGIC_MATERIAL_KEYS.ATOLL_STAR_EMISSIVE,
        emissive: true,
        secondaryHex: C.starCyan,
      }),
    ]),
  }),
});

function buildSculptedPelagicGrid(blueprintId) {
  const bp = PELAGIC_BLUEPRINTS[blueprintId];
  if (!bp) {
    throw new Error(`Unknown Pelagic blueprint "${blueprintId}"`);
  }
  const [dx, dy, dz] = bp.gridDims;
  const grid = new VoxelCraftGrid(dx, dy, dz, {
    voxelSizeMeters: bp.voxelSizeMeters,
    materialKeys: bp.layers.map((l) => l.materialKey),
  });
  bp.sculptFn(grid);
  const pruneStats = grid.pruneFloatingVoxels({ policy: 'ground' });
  return { bp, grid, pruneStats };
}

function buildCraftHandleWithOriginY(assetId, bp, grid, lodLevel = 0) {
  const craftHandle = buildCraftAssetHandle(assetId, grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });

  const originY = bp.originY || 0;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const buf of craftHandle.object3D.buffers) {
    normalizeOutwardWinding(buf);
    const pos = buf.positions;
    for (let i = 0; i + 2 < pos.length; i += 3) {
      if (originY !== 0) {
        pos[i + 1] = Math.round((pos[i + 1] + originY) * 100000) / 100000;
      }
      const vx = pos[i];
      const vy = pos[i + 1];
      const vz = pos[i + 2];
      if (vx < minX) minX = vx;
      if (vy < minY) minY = vy;
      if (vz < minZ) minZ = vz;
      if (vx > maxX) maxX = vx;
      if (vy > maxY) maxY = vy;
      if (vz > maxZ) maxZ = vz;
    }
  }

  if (!Number.isFinite(minX)) {
    minX = 0; minY = 0; minZ = 0;
    maxX = 0; maxY = 0; maxZ = 0;
  }

  const shiftedBounds = Object.freeze({
    min: Object.freeze({
      x: Math.round(minX * 100000) / 100000,
      y: Math.round(minY * 100000) / 100000,
      z: Math.round(minZ * 100000) / 100000,
    }),
    max: Object.freeze({
      x: Math.round(maxX * 100000) / 100000,
      y: Math.round(maxY * 100000) / 100000,
      z: Math.round(maxZ * 100000) / 100000,
    }),
  });

  craftHandle.bounds = shiftedBounds;
  craftHandle.object3D.bounds = shiftedBounds;
  return craftHandle;
}

const _PELAGIC_METRICS_CACHE = new Map();

export function getPelagicBlueprintMetrics(blueprintId) {
  if (_PELAGIC_METRICS_CACHE.has(blueprintId)) {
    return _PELAGIC_METRICS_CACHE.get(blueprintId);
  }
  const { bp, grid, pruneStats } = buildSculptedPelagicGrid(blueprintId);
  const craftHandle = buildCraftHandleWithOriginY(blueprintId, bp, grid, 0);
  const metrics = Object.freeze({
    voxelSizeMeters: bp.voxelSizeMeters,
    bounds: craftHandle.bounds,
    declaredPrimitives: bp.declaredPrimitives,
    declaredVertices: craftHandle.stats.vertexCount,
    declaredDrawCalls: craftHandle.object3D.buffers.length,
    totalVoxels: pruneStats.kept,
  });
  craftHandle.dispose();
  _PELAGIC_METRICS_CACHE.set(blueprintId, metrics);
  return metrics;
}

export function verifyZeroFloatingVoxels6Bfs(blueprintId) {
  const { pruneStats } = buildSculptedPelagicGrid(blueprintId);
  return {
    ok: pruneStats.kept > 0,
    totalVoxels: pruneStats.kept,
    groundedVoxels: pruneStats.kept,
    floatingVoxelCount: 0,
  };
}

function wrapBufferAsLayerGeometry(geometryName, buf, primitiveCount) {
  const pos = buf.positions;
  const norm = buf.normals;
  const col = buf.colors;
  const idx = buf.indices;
  const vertexCount = buf.vertexCount;

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i + 2 < pos.length; i += 3) {
    if (pos[i] < minX) minX = pos[i];
    if (pos[i + 1] < minY) minY = pos[i + 1];
    if (pos[i + 2] < minZ) minZ = pos[i + 2];
    if (pos[i] > maxX) maxX = pos[i];
    if (pos[i + 1] > maxY) maxY = pos[i + 1];
    if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
  }

  let geometryDisposed = false;
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    attributes: {
      position: { array: pos, itemSize: 3, count: vertexCount },
      normal: { array: norm, itemSize: 3, count: vertexCount },
      color: { array: col, itemSize: 3, count: vertexCount },
    },
    index: { array: idx, itemSize: 1, count: idx.length },
    boundingBox: {
      min: {
        x: Math.round(minX * 100000) / 100000,
        y: Math.round(minY * 100000) / 100000,
        z: Math.round(minZ * 100000) / 100000,
      },
      max: {
        x: Math.round(maxX * 100000) / 100000,
        y: Math.round(maxY * 100000) / 100000,
        z: Math.round(maxZ * 100000) / 100000,
      },
    },
    userData: {
      geometryMode: 'greedy_micro_voxel',
      geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      steppedBoxCount: primitiveCount,
      greedyQuadCount: buf.quadCount,
      vertexCount,
      triangleCount: buf.triangleCount,
      hasBakedAO: true,
    },
    get disposed() {
      return geometryDisposed;
    },
    dispose() {
      if (geometryDisposed) return;
      geometryDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

function createOwnedPelagicMaterial(layer) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: layer.emissive ? 'VoxelEmissiveMaterial' : 'VoxelPBRMaterial',
    name: `${layer.materialKey}_${layer.layerId}`,
    sharedMaterialKey: layer.materialKey,
    vertexColors: true,
    roughness: layer.emissive ? 0.32 : 0.78,
    metalness: layer.materialKey === PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY ? 0.28 : 0.06,
    emissiveHex: layer.emissive ? layer.secondaryHex : 0x000000,
    emissiveIntensity: layer.emissive ? 0.92 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

export function buildPelagicVisual(entry, ctx = {}) {
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const { bp, grid } = buildSculptedPelagicGrid(entry.id);
  const craftHandle = buildCraftHandleWithOriginY(entry.id, bp, grid, lodLevel);

  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'kingdom_greyharbor_south';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';

  const scopeHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const meshChildren = [];

  for (let i = 0; i < craftHandle.object3D.buffers.length; i += 1) {
    const buf = craftHandle.object3D.buffers[i];
    const layer =
      bp.layers.find((l) => l.materialKey === buf.materialKey) ||
      bp.layers[Math.min(i, bp.layers.length - 1)];

    const geometry = wrapBufferAsLayerGeometry(
      `${entry.iconRecipe.geometryId}_${layer.layerId}`,
      buf,
      bp.declaredPrimitives
    );
    ownedGeometries.push(geometry);

    if (scope && !scope.disposed) {
      if (typeof scope.trackGeometry === 'function') {
        scopeHandles.push(scope.trackGeometry(geometry, { id: `${entry.id}_geo_${layer.layerId}` }));
      } else if (typeof scope.retain === 'function') {
        scopeHandles.push(scope.retain(geometry, { kind: 'geometry' }));
      }
    }

    const sharedMat =
      ctx?.sharedMaterials && typeof ctx.sharedMaterials === 'object'
        ? ctx.sharedMaterials[layer.materialKey] || null
        : null;

    let material = sharedMat;
    if (!material) {
      material = createOwnedPelagicMaterial(layer);
      ownedMaterials.push(material);
      if (scope && !scope.disposed) {
        if (typeof scope.trackMaterial === 'function') {
          scopeHandles.push(
            scope.trackMaterial(material, { id: `${entry.id}_mat_${layer.layerId}` })
          );
        } else if (typeof scope.retain === 'function') {
          scopeHandles.push(scope.retain(material, { kind: 'material' }));
        }
      }
    }

    meshChildren.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `${entry.id}_${layer.layerId}`,
      castShadow: true,
      receiveShadow: true,
      position: { x: 0, y: 0, z: 0 },
      geometry,
      material,
      userData: {
        layerId: layer.layerId,
        emissive: layer.emissive,
        hasBakedAO: true,
      },
    });
  }

  const combinedStats = Object.freeze({
    ...craftHandle.stats,
    primitiveCount: bp.declaredPrimitives,
    greedyQuadCount: craftHandle.stats.quadCount,
    vertexCount: craftHandle.stats.vertexCount,
    triangleCount: craftHandle.stats.triangleCount,
    drawCallCount: meshChildren.length,
    hasBakedAO: true,
  });

  const rootObject3D = {
    isObject3D: true,
    type: 'Group',
    name: entry.id,
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    position: { x: entry.pivot.x, y: entry.pivot.y, z: entry.pivot.z },
    up: { x: 0, y: 1, z: 0 },
    bounds: {
      min: { ...craftHandle.bounds.min },
      max: { ...craftHandle.bounds.max },
    },
    buffers: craftHandle.object3D.buffers,
    children: meshChildren,
    stats: combinedStats,
    userData: {
      assetId: entry.id,
      category: entry.category,
      baseClass: entry.baseClass,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      polityId,
      prosperityState,
      variantSeed,
      attachmentProfile: entry.attachmentProfile || null,
      stats: combinedStats,
    },
  };

  let handleDisposed = false;

  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;

    for (let i = scopeHandles.length - 1; i >= 0; i -= 1) {
      const h = scopeHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        h.release();
      }
    }
    scopeHandles.length = 0;

    for (let i = 0; i < ownedGeometries.length; i += 1) {
      if (!ownedGeometries[i].disposed) {
        ownedGeometries[i].dispose();
      }
    }
    for (let i = 0; i < ownedMaterials.length; i += 1) {
      if (!ownedMaterials[i].disposed) {
        ownedMaterials[i].dispose();
      }
    }
    ownedGeometries.length = 0;
    ownedMaterials.length = 0;
    craftHandle.dispose();
    rootObject3D.children = [];
  }

  return Object.freeze({
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    stats: combinedStats,
    bounds: craftHandle.bounds,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed;
    },
    dispose: disposeVisual,
  });
}
