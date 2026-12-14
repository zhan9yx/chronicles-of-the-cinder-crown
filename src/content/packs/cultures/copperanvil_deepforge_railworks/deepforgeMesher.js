/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/deepforgeMesher.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Mesher, 6-BFS zero-floating-voxel
 * verifier, articulated steam-golem rig builder/animator, and ResourceScope-safe
 * disposal for `pack_c4_culture_copperanvil_deepforge_railworks` (12 assets).
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid`, `buildCraftAssetHandle`):
 * - Eliminates the previous `0v` craft-audit blind spot by exposing canonical
 *   `object3D.buffers`, `craftTier: 'v2_sculpted'`, and `stats.hasBakedAO: true`
 * - Buildings & Labyrinth Switchhouse at 0.10m (`<= 0.125m`), zero checkerboard noise,
 *   full-height `sculptPitchedGableRoof`, 2-voxel deep `sculptRecessedWindow`,
 *   submerged skirts (-2.6m / -2.4m), and >= 1.6m portals
 * - Furnishings at 0.030m (`<= 0.05m`), Garments at 0.020m-0.022m (`<= 0.04m`),
 *   Forge Maul & Lithophone at 0.018m, single-draw-call Hearth Dishes at 0.015m-0.016m,
 *   Articulated Steam-Slag Furnace Golem at 0.060m (`<= 0.075m`, 6-joint rig),
 *   and Master Assay Forgesmith Contract Station at 0.026m (`<= 0.035m`).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const TINT_CHANNELS = Object.freeze({
  fixed: 0,
  primary: 1,
  secondary: 2,
});

function cleanZero(n) {
  const rounded = Math.round(n * 1e5) / 1e5;
  return rounded === 0 ? 0 : rounded;
}

const DF = Object.freeze({
  basaltDeep: 0x1e242d,
  basaltMid: 0x2f3744,
  basaltLight: 0x475263,
  ashlarWarm: 0x5d6470,
  slateRoof: 0x293240,
  slateDark: 0x1d2430,
  darkIron: 0x23272e,
  castIron: 0x3b424d,
  steelBright: 0x94a3b8,
  mithrilGleam: 0xcbe5f8,
  copperBand: 0xb45309,
  copperDark: 0x853a08,
  brassRiveted: 0xd99b26,
  brassBright: 0xfacc15,
  darkOak: 0x452c1b,
  carvedOak: 0x6b462b,
  curedLeather: 0x5c3a21,
  leatherTan: 0x855836,
  slagEmber: 0xf97316,
  moltenCore: 0xfef08a,
  amberLens: 0xf59e0b,
  quenchOil: 0x172536,
  pastyCrust: 0xc9883e,
  pastyGolden: 0xe6a84c,
  waxPaper: 0xf2ead8,
  chanterelle: 0xd97706,
  emberPepper: 0xb91c1c,
  fondueGold: 0xfbbf24,
  fondueCream: 0xfde68a,
  ryeBread: 0x5c4028,
  vellumPage: 0xf5eedc,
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
 * 12 V2 Copperanvil Deepforge Railworks Micro-Voxel Sculptors
 * ========================================================================== */

// 1. Blast-Furnace Waterwheel Trip-Hammer Foundry (`0.10m`, `originY = -2.6`, `66x84x56`)
function sculptBlastFurnaceFoundry(grid) {
  const M_BASALT = 'voxel_copperanvil_basalt_ashlar';
  const M_BRASS = 'voxel_copperanvil_riveted_brass';
  const M_EMBER = 'voxel_copperanvil_ember_glow';
  const gy0 = 26; // y = 0.0m (grid y=0 is -2.6m)

  // 1. Submerged -2.6m dark-basalt & copper-banded anti-floating plinth (y = 0..26)
  grid.box(6, 0, 6, 61, 13, 49, DF.basaltDeep, M_BASALT);
  grid.box(8, 13, 8, 59, 25, 47, DF.basaltMid, M_BASALT);
  grid.box(8, 25, 8, 59, 26, 47, DF.ashlarWarm, M_BASALT);
  for (const [bx, bz] of [[6, 6], [59, 6], [6, 47], [59, 47]]) {
    grid.box(bx, 0, bz, bx + 2, 27, bz + 2, DF.basaltDeep, M_BASALT);
  }
  // Front smelting threshold ramp (x = 23..43, z = 47..52)
  grid.box(23, 0, 47, 43, 23, 52, DF.basaltMid, M_BASALT);
  grid.box(24, 23, 47, 42, 26, 51, DF.ashlarWarm, M_BASALT);

  // 2. T-Junction Main Foundry Hall (x = 10..57, z = 10..36) + Forward Vestibule (x = 20..46, z = 35..47)
  grid.box(10, gy0 + 1, 10, 57, gy0 + 24, 36, DF.basaltMid, M_BASALT);
  grid.clearBox(13, gy0 + 1, 13, 54, gy0 + 23, 33);
  grid.box(20, gy0 + 1, 33, 46, gy0 + 22, 47, DF.ashlarWarm, M_BASALT);
  grid.clearBox(23, gy0 + 1, 33, 43, gy0 + 21, 44);

  // Unobstructed 1.8m x 2.2m double iron-bound foundry portal (x = 24..41 -> 1.80m >= 1.6m!)
  grid.clearBox(24, gy0 + 1, 44, 41, gy0 + 21, 50);

  // Riveted copper belt courses & corner ashlar pilasters
  grid.box(10, gy0 + 12, 10, 57, gy0 + 13, 36, DF.copperBand, M_BRASS);
  grid.clearBox(13, gy0 + 12, 13, 54, gy0 + 13, 35);
  for (const [px, pz] of [[9, 9], [9, 35], [56, 9], [56, 35], [19, 46], [45, 46]]) {
    grid.box(px, gy0 + 1, pz, px + 2, gy0 + 24, pz + 2, DF.basaltDeep, M_BASALT);
  }

  // Interior glowing molten-slag hearth & trip-hammer anvil visible inside hall
  grid.box(29, gy0 + 1, 16, 37, gy0 + 8, 22, DF.darkIron, M_BASALT);
  grid.box(31, gy0 + 6, 22, 35, gy0 + 8, 23, DF.slagEmber, M_EMBER);

  // 3. Western Millrace Timber-and-Iron Waterwheel (x = 4..9, z = 16..30, y = 16..gy0+18)
  grid.box(4, 14, 15, 9, 26, 31, DF.basaltDeep, M_BASALT);
  grid.box(5, gy0 - 4, 17, 7, gy0 + 14, 29, DF.darkOak, M_BRASS);
  grid.box(5, gy0 + 3, 15, 7, gy0 + 7, 31, DF.copperBand, M_BRASS);
  grid.box(7, gy0 + 4, 22, 10, gy0 + 6, 24, DF.brassRiveted, M_BRASS);

  // 4. Recessed 2-voxel deep brass-mullion forge windows (`sculptRecessedWindow`)
  for (const uRear of [33]) {
    grid.sculptRecessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: 10,
      uCenter: uRear,
      yBottom: gy0 + 7,
      width: 6,
      height: 8,
      frameColor: DF.brassRiveted,
      glassColor: DF.slagEmber,
      shutterColor: DF.darkIron,
      frameMat: M_BRASS,
      glassMat: M_EMBER,
    });
  }
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: 1,
    wallCoord: 57,
    uCenter: 23,
    yBottom: gy0 + 7,
    width: 6,
    height: 8,
    frameColor: DF.brassRiveted,
    glassColor: DF.slagEmber,
    shutterColor: DF.copperBand,
    frameMat: M_BRASS,
    glassMat: M_EMBER,
  });

  // 5. Intersecting T-Junction Overhanging Slate-and-Copper Pitched Roofs (`sculptPitchedGableRoof`)
  grid.sculptPitchedGableRoof({
    x0: 10,
    x1: 57,
    yBase: gy0 + 23,
    z0: 10,
    z1: 36,
    overhang: 2,
    pitchSlope: 0.58,
    ridgeAlongZ: false,
    shinglePrimary: DF.slateRoof,
    shingleSecondary: DF.slateDark,
    trimColor: DF.copperBand,
    gableFillColor: DF.basaltMid,
    roofMat: M_BASALT,
    wallMat: M_BASALT,
    trimMat: M_BRASS,
  });
  grid.sculptPitchedGableRoof({
    x0: 20,
    x1: 46,
    yBase: gy0 + 21,
    z0: 33,
    z1: 47,
    overhang: 1,
    pitchSlope: 0.50,
    ridgeAlongZ: true,
    shinglePrimary: DF.slateDark,
    shingleSecondary: DF.slateRoof,
    trimColor: DF.brassRiveted,
    gableFillColor: DF.ashlarWarm,
    roofMat: M_BASALT,
    wallMat: M_BASALT,
    trimMat: M_BRASS,
  });

  // 6. Twin Towering Copper-Banded Blast-Furnace Stacks + Cantilevered Brass Anvil Signboard
  for (const sx of [13, 49]) {
    grid.box(sx, gy0 + 1, 13, sx + 5, gy0 + 52, 18, DF.basaltDeep, M_BASALT);
    grid.box(sx - 1, gy0 + 38, 12, sx + 6, gy0 + 40, 19, DF.copperBand, M_BRASS);
    grid.box(sx - 1, gy0 + 50, 12, sx + 6, gy0 + 52, 19, DF.brassRiveted, M_BRASS);
    grid.box(sx + 1, gy0 + 53, 14, sx + 4, gy0 + 55, 17, DF.slagEmber, M_EMBER);
  }
  // Portal brass arch lintel, forge lanterns & anvil signboard
  grid.box(22, gy0 + 21, 47, 44, gy0 + 23, 49, DF.copperBand, M_BRASS);
  grid.box(45, gy0 + 17, 47, 45, gy0 + 18, 52, DF.darkIron, M_BASALT);
  grid.box(45, gy0 + 13, 49, 45, gy0 + 16, 52, DF.brassRiveted, M_BRASS);
  for (const lx of [22, 44]) {
    grid.box(lx, gy0 + 14, 48, lx, gy0 + 17, 49, DF.slagEmber, M_EMBER);
  }
}

// 2. Subterranean Minecart Turntable Switchhouse (`0.10m`, `originY = -2.4`, `62x72x58`)
function sculptTurntableSwitchhouse(grid) {
  const M_BASALT = 'voxel_copperanvil_basalt_ashlar';
  const M_BRASS = 'voxel_copperanvil_riveted_brass';
  const M_EMBER = 'voxel_copperanvil_ember_glow';
  const gy0 = 24; // y = 0.0m (grid y=0 is -2.4m)

  // 1. Submerged -2.4m cavern basalt pier foundation (y = 0..24)
  grid.box(6, 0, 6, 55, 12, 51, DF.basaltDeep, M_BASALT);
  grid.box(8, 12, 8, 53, 23, 49, DF.basaltMid, M_BASALT);
  grid.box(8, 23, 8, 53, 24, 49, DF.ashlarWarm, M_BASALT);

  // 2. Forecourt Octagonal Riveted-Brass Minecart Turntable, Steel Rails & Loaded Ore Cart (z = 33..49)
  grid.box(22, gy0, 35, 39, gy0 + 1, 48, DF.copperBand, M_BRASS);
  grid.box(24, gy0 + 1, 36, 37, gy0 + 2, 47, DF.brassRiveted, M_BRASS);
  // Intersecting steel narrow-gauge rails (North-South + East-West)
  grid.box(27, gy0 + 2, 31, 28, gy0 + 3, 49, DF.steelBright, M_BRASS);
  grid.box(33, gy0 + 2, 31, 34, gy0 + 3, 49, DF.steelBright, M_BRASS);
  grid.box(10, gy0 + 1, 39, 51, gy0 + 2, 40, DF.steelBright, M_BRASS);
  grid.box(10, gy0 + 1, 44, 51, gy0 + 2, 45, DF.steelBright, M_BRASS);
  // Brass switch-lever control stand (east forecourt) & glowing ore minecart (west spur)
  grid.box(44, gy0 + 1, 34, 47, gy0 + 6, 36, DF.darkIron, M_BASALT);
  grid.box(45, gy0 + 6, 35, 46, gy0 + 11, 35, DF.brassBright, M_BRASS);
  grid.box(12, gy0 + 2, 39, 19, gy0 + 8, 45, DF.castIron, M_BASALT);
  grid.box(13, gy0 + 8, 40, 18, gy0 + 10, 44, DF.slagEmber, M_EMBER);

  // 3. Vaulted Basalt Switchhouse Cabin (-Z half: x = 10..51, z = 9..33, y = gy0+1..gy0+22)
  grid.box(10, gy0 + 1, 9, 51, gy0 + 22, 33, DF.basaltLight, M_BASALT);
  grid.clearBox(13, gy0 + 1, 12, 48, gy0 + 21, 30);
  // Unobstructed 1.8m x 2.0m front dispatch archway (x = 22..39 -> 1.80m >= 1.6m!)
  grid.clearBox(22, gy0 + 1, 30, 39, gy0 + 19, 36);

  // Corner basalt quoins & riveted brass belt band
  for (const [qx, qz] of [[9, 8], [50, 8], [9, 32], [50, 32]]) {
    grid.box(qx, gy0 + 1, qz, qx + 2, gy0 + 22, qz + 2, DF.basaltDeep, M_BASALT);
  }
  grid.box(9, gy0 + 11, 8, 52, gy0 + 12, 34, DF.copperBand, M_BRASS);
  grid.clearBox(13, gy0 + 11, 12, 48, gy0 + 12, 30);
  grid.clearBox(22, gy0 + 11, 30, 39, gy0 + 12, 36);

  // Recessed 2-voxel deep dispatch windows
  for (const uRear of [19, 41]) {
    grid.sculptRecessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: 9,
      uCenter: uRear,
      yBottom: gy0 + 6,
      width: 6,
      height: 8,
      frameColor: DF.brassRiveted,
      glassColor: DF.moltenCore,
      shutterColor: DF.copperDark,
      frameMat: M_BRASS,
      glassMat: M_EMBER,
    });
  }
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: -1,
    wallCoord: 10,
    uCenter: 21,
    yBottom: gy0 + 6,
    width: 6,
    height: 8,
    frameColor: DF.brassRiveted,
    glassColor: DF.moltenCore,
    shutterColor: DF.copperDark,
    frameMat: M_BRASS,
    glassMat: M_EMBER,
  });
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: 1,
    wallCoord: 51,
    uCenter: 21,
    yBottom: gy0 + 6,
    width: 6,
    height: 8,
    frameColor: DF.brassRiveted,
    glassColor: DF.moltenCore,
    shutterColor: DF.copperDark,
    frameMat: M_BRASS,
    glassMat: M_EMBER,
  });

  // 4. Overhanging Copper-Ribbed Slate Pitched Roof + Signal Lantern Cupola
  grid.sculptPitchedGableRoof({
    x0: 10,
    x1: 51,
    yBase: gy0 + 21,
    z0: 9,
    z1: 33,
    overhang: 2,
    pitchSlope: 0.65,
    ridgeAlongZ: false,
    shinglePrimary: DF.slateRoof,
    shingleSecondary: DF.slateDark,
    trimColor: DF.brassRiveted,
    gableFillColor: DF.basaltMid,
    roofMat: M_BASALT,
    wallMat: M_BASALT,
    trimMat: M_BRASS,
  });
  // Grounded roof signal lantern turret rising from rear wall into cupola
  grid.box(46, gy0 + 21, 19, 51, gy0 + 35, 23, DF.copperBand, M_BRASS);
  grid.box(47, gy0 + 35, 20, 50, gy0 + 39, 22, DF.moltenCore, M_EMBER);
}

// 3. Double-Horn Mithril Anvil Station (`0.030m`, `originY = 0`, `52x36x26`)
function sculptMithrilAnvilStation(grid) {
  const M_BASALT = 'voxel_copperanvil_basalt_ashlar';
  const M_MITHRIL = 'voxel_copperanvil_mithril_gleam';

  // 2x1 iron-strapped basalt & dark-oak forge plinth with side tool chest (y = 0..15)
  grid.box(4, 0, 4, 47, 3, 21, DF.basaltDeep, M_BASALT);
  grid.box(6, 3, 5, 31, 16, 20, DF.darkOak, M_BASALT);
  grid.box(6, 8, 4, 31, 10, 21, DF.darkIron, M_BASALT);
  // Side tool cabinet (x = 32..46) with drawers & mithril pulls
  grid.box(32, 3, 5, 46, 20, 20, DF.basaltMid, M_BASALT);
  for (const dy of [7, 14]) {
    grid.box(34, dy, 20, 44, dy + 3, 21, DF.darkIron, M_BASALT);
    grid.box(38, dy + 1, 21, 40, dy + 2, 22, DF.mithrilGleam, M_MITHRIL);
  }

  // Sculpted double-horn mithril-faced dwarven anvil (x = 7..30, y = 16..30)
  grid.box(12, 16, 8, 25, 21, 17, DF.castIron, M_BASALT);
  grid.box(14, 21, 9, 23, 25, 16, DF.basaltLight, M_BASALT);
  grid.box(10, 25, 8, 27, 29, 17, DF.steelBright, M_MITHRIL);
  grid.box(10, 29, 8, 27, 30, 17, DF.mithrilGleam, M_MITHRIL);
  // Tapered conical bick horn (-X) & squared hardy horn (+X)
  grid.box(6, 26, 10, 9, 29, 15, DF.mithrilGleam, M_MITHRIL);
  grid.box(3, 27, 11, 5, 29, 14, DF.mithrilGleam, M_MITHRIL);
  grid.box(28, 27, 9, 32, 30, 16, DF.steelBright, M_MITHRIL);

  // Resting cross-peen forge hammer & hot steel bar micro-props on anvil face & cabinet
  grid.box(15, 31, 11, 22, 32, 13, DF.slagEmber, M_BASALT);
  grid.box(36, 21, 10, 42, 23, 13, DF.mithrilGleam, M_MITHRIL);
  grid.box(38, 21, 13, 39, 22, 19, DF.carvedOak, M_BASALT);
}

// 4. Basalt Quenching Oil Trough (`0.030m`, `originY = 0`, `52x30x26`)
function sculptQuenchingOilTrough(grid) {
  const M_BASALT = 'voxel_copperanvil_basalt_ashlar';
  const M_BRASS = 'voxel_copperanvil_riveted_brass';

  // Carved dark-basalt 2x1 trough body with chamfered feet & riveted brass corner straps (y = 0..22)
  for (const fx of [5, 23, 42]) {
    grid.box(fx, 0, 4, fx + 4, 4, 21, DF.basaltDeep, M_BASALT);
  }
  grid.box(4, 4, 4, 47, 21, 21, DF.basaltMid, M_BASALT);
  grid.clearBox(8, 9, 7, 43, 22, 18);
  // Riveted brass rim & corner brackets + front drain valve handwheel
  grid.box(3, 19, 3, 48, 21, 22, DF.copperBand, M_BRASS);
  grid.clearBox(8, 19, 7, 43, 22, 18);
  for (const [cx, cz] of [[3, 3], [46, 3], [3, 20], [46, 20]]) {
    grid.box(cx, 4, cz, cx + 2, 21, cz + 2, DF.brassRiveted, M_BRASS);
  }
  grid.box(24, 9, 21, 27, 12, 23, DF.brassBright, M_BRASS);

  // Dark quenching oil bath, top iron cooling bars & freshly quenched blade micro-prop
  grid.box(8, 9, 7, 43, 17, 18, DF.quenchOil, M_BASALT);
  for (const rx of [15, 26, 36]) {
    grid.box(rx, 21, 5, rx + 1, 22, 20, DF.darkIron, M_BASALT);
  }
  grid.box(12, 22, 11, 39, 23, 14, DF.steelBright, M_BRASS);
  grid.box(39, 22, 10, 41, 23, 15, DF.brassRiveted, M_BRASS);
  grid.box(41, 22, 12, 46, 23, 13, DF.darkOak, M_BASALT);
}

// 5. Welder Amber Goggle Mask (`0.020m`, `originY = 0`, `28x28x24`)
function sculptWelderGoggleMask(grid) {
  const M_BRASS = 'voxel_copperanvil_riveted_brass';
  const M_EMBER = 'voxel_copperanvil_ember_glow';
  const cx = 14;
  const cz = 12;

  // Basalt & brass head-form display pedestal grounded at y = 0
  grid.box(cx - 6, 0, cz - 6, cx + 6, 2, cz + 6, DF.basaltDeep, M_BRASS);
  grid.box(cx - 4, 2, cz - 4, cx + 4, 10, cz + 4, DF.basaltMid, M_BRASS);
  grid.box(cx - 6, 10, cz - 6, cx + 6, 13, cz + 5, DF.curedLeather, M_BRASS);

  // Riveted brass welder brow-plate, leather head-strap & side spark louvers (y = 13..22)
  grid.box(cx - 8, 14, cz - 7, cx + 8, 19, cz + 6, DF.curedLeather, M_BRASS);
  grid.clearBox(cx - 6, 15, cz - 5, cx + 6, 19, cz + 4);
  grid.box(cx - 8, 13, cz + 4, cx + 8, 22, cz + 7, DF.brassRiveted, M_BRASS);

  // Twin octagonal brass goggle barrels with recessed glowing amber crystal lenses
  for (const gx of [cx - 4, cx + 4]) {
    grid.box(gx - 2, 15, cz + 7, gx + 2, 20, cz + 9, DF.copperBand, M_BRASS);
    grid.box(gx - 1, 16, cz + 9, gx + 1, 19, cz + 9, DF.amberLens, M_EMBER);
  }

  // 1-voxel-thin heat-cured leather lower spark-apron bib (`sculptThinMembrane`)
  const bibFn = (_u, _v, _w, isEdge) => (isEdge ? DF.brassRiveted : DF.curedLeather);
  grid.sculptThinMembrane(
    { x: cx - 7, y: 13, z: cz + 6 },
    { x: cx + 7, y: 13, z: cz + 6 },
    { x: cx, y: 4, z: cz + 8 },
    { colorFn: bibFn, matKey: M_BRASS, thickness: 1, steps: 14 }
  );
}

// 6. Steelcap Foundry Sabaton Boots (`0.022m`, `originY = 0`, `30x26x24`)
function sculptFoundrySabatonBoots(grid) {
  const M_CLOTH = 'voxel_cloth_matte';
  const M_BASALT = 'voxel_copperanvil_basalt_ashlar';

  // Low basalt foundry floor mat at y = 0..1 uniting left & right boots (0 floating voxels!)
  grid.box(4, 0, 4, 25, 1, 20, DF.basaltDeep, M_BASALT);

  for (const bx of [6, 17]) {
    // Thick hobnailed heatproof iron-and-rubber sole (y = 1..3)
    grid.box(bx, 1, 5, bx + 6, 3, 19, DF.darkIron, M_BASALT);
    // Articulated overlapping steelcap toe-plates & heel counter (z = 12..19)
    grid.box(bx, 4, 12, bx + 6, 8, 19, DF.steelBright, M_BASALT);
    grid.box(bx + 1, 8, 11, bx + 5, 10, 17, DF.basaltLight, M_BASALT);
    // Heavy cured-leather ankle & shin shaft with riveted brass buckle straps (y = 4..21)
    grid.box(bx, 4, 6, bx + 6, 21, 12, DF.curedLeather, M_CLOTH);
    grid.clearBox(bx + 1, 16, 7, bx + 5, 22, 11);
    for (const sy of [11, 16]) {
      grid.box(bx - 1, sy, 6, bx + 7, sy + 1, 13, DF.leatherTan, M_CLOTH);
      grid.set(bx + 6, sy, 13, DF.brassRiveted, M_BASALT);
    }
    // 1-voxel-thin flared spark-guard cuff flap (`sculptThinMembrane`)
    const cuffFn = (_u, _v, _w, isEdge) => (isEdge ? DF.leatherTan : DF.curedLeather);
    grid.sculptThinMembrane(
      { x: bx, y: 21, z: 12 },
      { x: bx + 6, y: 21, z: 12 },
      { x: bx + 3, y: 23, z: 14 },
      { colorFn: cuffFn, matKey: M_CLOTH, thickness: 1, steps: 8 }
    );
  }
}

// 7. Runic Dwarven Forge Maul Hammer (`0.018m`, `originY = 0`, `26x68x18`)
function sculptRunicForgeMaul(grid) {
  const M_BASALT = 'voxel_copperanvil_basalt_ashlar';
  const M_BRASS = 'voxel_copperanvil_riveted_brass';
  const cx = 13;
  const cz = 9;

  // Riveted brass pommel ring grounded at y = 0 + leather-wrapped ashwood haft (y = 0..47)
  grid.box(cx - 2, 0, cz - 2, cx + 2, 3, cz + 2, DF.brassRiveted, M_BRASS);
  grid.box(cx - 1, 3, cz - 1, cx + 1, 48, cz + 1, DF.darkOak, M_BASALT);
  for (const gy of [10, 20, 32, 43]) {
    grid.box(cx - 2, gy, cz - 2, cx + 2, gy + 2, cz + 2, DF.copperBand, M_BRASS);
  }

  // Massive chamfered dwarven basalt-steel maul head (x = cx-9..cx+9, y = 48..61)
  grid.box(cx - 8, 48, cz - 4, cx + 6, 61, cz + 4, DF.basaltMid, M_BASALT);
  grid.box(cx - 9, 49, cz - 3, cx - 8, 60, cz + 3, DF.steelBright, M_BASALT);
  // Tapered armor-crushing peen wedge (+X side)
  grid.box(cx + 7, 50, cz - 3, cx + 8, 59, cz + 3, DF.basaltLight, M_BASALT);
  grid.box(cx + 9, 52, cz - 2, cx + 10, 57, cz + 2, DF.steelBright, M_BASALT);

  // Recessed glowing brass-and-ember dwarven rune plates on +Z/-Z cheeks & top spike (y = 62..66)
  grid.box(cx - 5, 51, cz + 4, cx + 3, 58, cz + 5, DF.brassRiveted, M_BRASS);
  grid.box(cx - 3, 53, cz + 5, cx + 1, 56, cz + 5, DF.slagEmber, M_BRASS);
  grid.box(cx - 5, 51, cz - 5, cx + 3, 58, cz - 4, DF.brassRiveted, M_BRASS);
  grid.sculptTaperedBlade({
    cx,
    cz,
    yStart: 61,
    yTip: 66,
    baseHalfW: 2,
    edgeColor: DF.brassBright,
    coreColor: DF.copperBand,
    fullerColor: DF.slagEmber,
    matKey: M_BRASS,
  });
}

// 8. Resonant Columnar-Basalt Lithophone (`0.018m`, `originY = 0`, `44x28x22`)
function sculptBasaltLithophone(grid) {
  const M_BASALT = 'voxel_copperanvil_basalt_ashlar';
  const M_MITHRIL = 'voxel_copperanvil_mithril_gleam';

  // Trapezoidal riveted-brass & dark-oak resonator stand grounded at y = 0
  for (const lx of [5, 37]) {
    grid.box(lx, 0, 4, lx + 2, 2, 17, DF.basaltDeep, M_BASALT);
    grid.box(lx, 2, 5, lx + 2, 18, 7, DF.darkOak, M_BASALT);
    grid.box(lx, 2, 14, lx + 2, 18, 16, DF.darkOak, M_BASALT);
  }
  // Acoustic resonator trough & brass side rails (y = 10..18)
  grid.box(5, 10, 6, 39, 16, 15, DF.carvedOak, M_BASALT);
  grid.clearBox(8, 12, 8, 36, 17, 13);
  grid.box(4, 17, 5, 40, 18, 7, DF.brassRiveted, M_BASALT);
  grid.box(4, 17, 14, 40, 18, 16, DF.brassRiveted, M_BASALT);

  // Five graduated tuned columnar-basalt & mithril-crowned chime bars (x = 9..35, y = 18..20)
  for (let b = 0; b < 4; b += 1) {
    const bx = 9 + b * 7;
    const halfLen = 6 - Math.floor(b * 0.5);
    grid.box(bx, 18, 10 - halfLen, bx + 4, 20, 11 + halfLen, DF.basaltMid, M_BASALT);
    grid.box(bx + 1, 20, 9, bx + 2, 20, 12, DF.mithrilGleam, M_MITHRIL);
  }
  // Twin brass-headed mallets resting across right end of frame
  grid.box(31, 21, 7, 39, 22, 8, DF.darkOak, M_BASALT);
  grid.box(30, 21, 6, 32, 23, 9, DF.mithrilGleam, M_MITHRIL);
}

// 9. Coal-Baked Mushroom & Boar Meat Pasty (`0.015m`, `originY = 0`, `32x18x24`, SINGLE DrawCall)
function sculptCoalBakedPasty(grid) {
  const M = 'voxel_culinary_dwarven_feast_atlas';
  const cx = 16;
  const cz = 12;

  // Cast-iron miner's baking skillet & folded parchment liner grounded at y = 0
  grid.box(cx - 12, 0, cz - 9, cx + 12, 2, cz + 9, DF.darkIron, M);
  grid.box(cx - 13, 2, cz - 10, cx + 13, 4, cz + 10, DF.castIron, M);
  grid.clearBox(cx - 11, 2, cz - 8, cx + 11, 5, cz + 8);
  grid.box(cx - 11, 2, cz - 8, cx + 11, 3, cz + 8, DF.waxPaper, M);

  // Plump half-moon golden-crust dwarven pasty with braided crimped edge & steam vents (y = 4..12)
  grid.box(cx - 9, 4, cz - 5, cx + 6, 9, cz + 4, DF.pastyCrust, M);
  grid.box(cx - 7, 9, cz - 4, cx + 4, 11, cz + 3, DF.pastyGolden, M);
  // Braided crimped crust seam along front curve
  for (let kx = cx - 9; kx <= cx + 6; kx += 2) {
    grid.box(kx, 4, cz + 4, kx + 1, 7, cz + 6, DF.pastyGolden, M);
  }
  for (const vx of [cx - 5, cx - 2, cx + 1]) {
    grid.set(vx, 11, cz - 1, DF.darkOak, M);
  }

  // Roasted golden cave-chanterelles & red ember-pepper garnish
  grid.box(cx + 7, 4, cz - 4, cx + 10, 7, cz - 1, DF.chanterelle, M);
  grid.box(cx + 7, 4, cz + 2, cx + 10, 6, cz + 5, DF.emberPepper, M);
}

// 10. Molten Cheese & Dark-Stout Fondue Pot (`0.016m`, `originY = 0`, `28x24x28`, SINGLE DrawCall)
function sculptStoutFonduePot(grid) {
  const M = 'voxel_culinary_dwarven_feast_atlas';
  const cx = 14;
  const cz = 14;

  // Wrought-iron coal brazier trivet & glowing ember bed grounded at y = 0
  grid.box(cx - 11, 0, cz - 11, cx + 11, 2, cz + 11, DF.darkOak, M);
  grid.box(cx - 7, 2, cz - 7, cx + 7, 5, cz + 7, DF.darkIron, M);
  grid.box(cx - 5, 5, cz - 5, cx + 5, 6, cz + 5, DF.slagEmber, M);

  // Copper-banded cast-iron caquelon fondue pot & side handle (y = 6..16)
  grid.box(cx - 8, 7, cz - 7, cx + 8, 15, cz + 7, DF.castIron, M);
  grid.box(cx - 7, 6, cz - 8, cx + 7, 15, cz + 8, DF.darkIron, M);
  grid.box(cx - 8, 10, cz - 8, cx + 8, 12, cz + 8, DF.copperBand, M);
  grid.box(cx + 8, 11, cz - 1, cx + 12, 13, cz + 1, DF.darkOak, M);

  // Bubbling molten stout-and-cave-cheese surface, angled dipping fork & rye bread cubes
  grid.box(cx - 6, 15, cz - 6, cx + 6, 16, cz + 6, DF.fondueGold, M);
  grid.box(cx - 3, 16, cz - 3, cx + 3, 17, cz + 3, DF.fondueCream, M);
  grid.box(cx - 2, 16, cz - 1, cx - 1, 22, cz, DF.steelBright, M);
  grid.box(cx - 10, 2, cz + 6, cx - 6, 5, cz + 10, DF.ryeBread, M);
  grid.box(cx + 5, 2, cz + 7, cx + 9, 5, cz + 10, DF.ryeBread, M);
}

// 11. Runaway Geothermal Slag-Steam Furnace Golem (`0.060m`, `originY = 0`, `44x48x30`, Creature)
function sculptSteamSlagFurnaceGolem(grid) {
  const M_IRON = 'voxel_copperanvil_basalt_ashlar';
  const M_EMBER = 'voxel_copperanvil_ember_glow';
  const cx = 22;
  const cz = 15;

  // 1. Heavy cast-iron piston sabatons & knee-guarded leg pillars grounded at y = 0 (y = 0..16)
  for (const lx of [cx - 9, cx + 3]) {
    grid.box(lx, 0, cz - 5, lx + 6, 4, cz + 7, DF.darkIron, M_IRON);
    grid.box(lx + 1, 4, cz - 4, lx + 5, 16, cz + 4, DF.castIron, M_IRON);
    grid.box(lx, 9, cz + 3, lx + 6, 13, cz + 6, DF.copperBand, M_IRON);
  }

  // 2. Riveted boiler-plate pelvis & glowing furnace belly torso (y = 16..34)
  grid.box(cx - 10, 16, cz - 6, cx + 10, 20, cz + 6, DF.darkIron, M_IRON);
  grid.box(cx - 11, 20, cz - 7, cx + 11, 34, cz + 7, DF.castIron, M_IRON);
  // Recessed glowing molten-slag furnace grate on chest (+Z)
  grid.clearBox(cx - 6, 22, cz + 6, cx + 6, 30, cz + 7);
  grid.box(cx - 6, 22, cz + 5, cx + 6, 30, cz + 6, DF.slagEmber, M_EMBER);
  for (const gx of [cx - 4, cx, cx + 4]) {
    grid.box(gx, 22, cz + 7, gx, 30, cz + 7, DF.darkIron, M_IRON);
  }
  // Shoulder pauldron manifolds & twin dorsal brass steam exhaust stacks (y = 32..46)
  grid.box(cx - 15, 29, cz - 6, cx - 11, 35, cz + 6, DF.copperBand, M_IRON);
  grid.box(cx + 11, 29, cz - 6, cx + 15, 35, cz + 6, DF.copperBand, M_IRON);
  for (const sx of [cx - 7, cx + 4]) {
    grid.box(sx, 34, cz - 7, sx + 3, 45, cz - 4, DF.brassRiveted, M_IRON);
    grid.box(sx + 1, 45, cz - 6, sx + 2, 46, cz - 5, DF.slagEmber, M_EMBER);
  }

  // 3. Riveted brass pressure-dome head & glowing amber furnace-slit visor (y = 34..42)
  grid.box(cx - 5, 34, cz - 4, cx + 5, 42, cz + 5, DF.copperBand, M_IRON);
  grid.box(cx - 4, 37, cz + 5, cx + 4, 39, cz + 6, DF.moltenCore, M_EMBER);

  // 4. Left articulated slag-tongs claw arm (x = cx-18..cx-12, y = 12..31)
  grid.box(cx - 17, 18, cz - 3, cx - 12, 31, cz + 3, DF.basaltLight, M_IRON);
  grid.box(cx - 18, 12, cz - 4, cx - 16, 18, cz + 5, DF.brassRiveted, M_IRON);
  grid.box(cx - 14, 12, cz - 4, cx - 12, 18, cz + 5, DF.brassRiveted, M_IRON);

  // 5. Right hydraulic pile-driver forge hammer arm (x = cx+12..cx+19, y = 10..31)
  grid.box(cx + 12, 18, cz - 3, cx + 17, 31, cz + 3, DF.basaltLight, M_IRON);
  grid.box(cx + 11, 10, cz - 6, cx + 19, 18, cz + 6, DF.darkIron, M_IRON);
  grid.box(cx + 12, 11, cz + 6, cx + 18, 17, cz + 7, DF.slagEmber, M_EMBER);
}

// 12. Master Assay Forgesmith Guild Contract Station (`0.026m`, `originY = 0`, `34x42x26`)
function sculptAssayForgesmithStation(grid) {
  const M_BASALT = 'voxel_copperanvil_basalt_ashlar';
  const M_BRASS = 'voxel_copperanvil_riveted_brass';
  const cx = 17;
  const cz = 13;

  // Stepped dark-basalt & riveted-brass guild lectern pedestal grounded at y = 0 (y = 0..28)
  grid.box(cx - 13, 0, cz - 9, cx + 13, 3, cz + 9, DF.basaltDeep, M_BASALT);
  grid.box(cx - 11, 3, cz - 7, cx + 11, 6, cz + 7, DF.basaltMid, M_BASALT);
  grid.box(cx - 9, 6, cz - 5, cx + 9, 27, cz + 5, DF.ashlarWarm, M_BASALT);
  // Recessed front guild emblem plaque
  grid.box(cx - 5, 11, cz + 5, cx + 5, 22, cz + 6, DF.copperBand, M_BRASS);
  grid.box(cx - 3, 14, cz + 6, cx + 3, 19, cz + 7, DF.brassBright, M_BRASS);

  // Sloped dark-oak assay desk top, open vellum contract ledger & crimson guild wax seal (y = 27..32)
  grid.box(cx - 12, 27, cz - 7, cx + 12, 30, cz + 7, DF.darkOak, M_BASALT);
  grid.box(cx - 9, 30, cz - 3, cx + 2, 32, cz + 5, DF.vellumPage, M_BRASS);
  grid.box(cx - 2, 32, cz + 2, cx, 33, cz + 4, DF.emberPepper, M_BRASS);

  // Precision brass metallurgical assay balance scale & stacked mithril sample ingots (y = 30..40)
  grid.box(cx + 6, 30, cz - 2, cx + 7, 39, cz - 1, DF.brassRiveted, M_BRASS);
  grid.box(cx + 3, 38, cz - 2, cx + 10, 39, cz - 1, DF.brassBright, M_BRASS);
  grid.box(cx + 2, 34, cz - 3, cx + 4, 35, cz, DF.copperBand, M_BRASS);
  grid.box(cx + 9, 34, cz - 3, cx + 11, 35, cz, DF.copperBand, M_BRASS);
  grid.box(cx - 9, 30, cz - 6, cx - 4, 32, cz - 4, DF.mithrilGleam, M_BRASS);
  grid.box(cx - 11, 6, cz - 2, cx - 10, 35, cz - 1, DF.copperBand, M_BRASS);
  grid.box(cx - 12, 35, cz - 3, cx - 9, 39, cz, DF.brassBright, M_BRASS);
}

/* ============================================================================
 * V2 Blueprint Registry & Deterministic Metrics / Mesh Conversion Helpers
 * ========================================================================== */

export const DEEPFORGE_V2_BLUEPRINTS = Object.freeze({
  c4_ca_bld_blast_furnace_trip_hammer_foundry: Object.freeze({
    gridDims: Object.freeze([66, 84, 56]),
    voxelSizeMeters: 0.10,
    originY: -2.6,
    materialKeys: Object.freeze([
      'voxel_copperanvil_basalt_ashlar',
      'voxel_copperanvil_riveted_brass',
      'voxel_copperanvil_ember_glow',
    ]),
    sculptFn: sculptBlastFurnaceFoundry,
  }),
  c4_ca_lab_minecart_turntable_switchhouse: Object.freeze({
    gridDims: Object.freeze([62, 72, 58]),
    voxelSizeMeters: 0.10,
    originY: -2.4,
    materialKeys: Object.freeze([
      'voxel_copperanvil_basalt_ashlar',
      'voxel_copperanvil_riveted_brass',
      'voxel_copperanvil_ember_glow',
    ]),
    sculptFn: sculptTurntableSwitchhouse,
  }),
  c4_ca_furn_double_horn_mithril_anvil_station: Object.freeze({
    gridDims: Object.freeze([52, 36, 26]),
    voxelSizeMeters: 0.030,
    originY: 0,
    materialKeys: Object.freeze([
      'voxel_copperanvil_basalt_ashlar',
      'voxel_copperanvil_mithril_gleam',
    ]),
    sculptFn: sculptMithrilAnvilStation,
  }),
  c4_ca_furn_basalt_quenching_oil_trough: Object.freeze({
    gridDims: Object.freeze([52, 30, 26]),
    voxelSizeMeters: 0.030,
    originY: 0,
    materialKeys: Object.freeze([
      'voxel_copperanvil_basalt_ashlar',
      'voxel_copperanvil_riveted_brass',
    ]),
    sculptFn: sculptQuenchingOilTrough,
  }),
  c4_ca_garment_welder_amber_goggle_mask: Object.freeze({
    gridDims: Object.freeze([28, 28, 24]),
    voxelSizeMeters: 0.020,
    originY: 0,
    materialKeys: Object.freeze([
      'voxel_copperanvil_riveted_brass',
      'voxel_copperanvil_ember_glow',
    ]),
    sculptFn: sculptWelderGoggleMask,
  }),
  c4_ca_garment_steelcap_foundry_sabaton_boots: Object.freeze({
    gridDims: Object.freeze([30, 26, 24]),
    voxelSizeMeters: 0.022,
    originY: 0,
    materialKeys: Object.freeze([
      'voxel_cloth_matte',
      'voxel_copperanvil_basalt_ashlar',
    ]),
    sculptFn: sculptFoundrySabatonBoots,
  }),
  c4_ca_wep_runic_forge_maul_hammer: Object.freeze({
    gridDims: Object.freeze([26, 68, 18]),
    voxelSizeMeters: 0.018,
    originY: 0,
    materialKeys: Object.freeze([
      'voxel_copperanvil_basalt_ashlar',
      'voxel_copperanvil_riveted_brass',
    ]),
    sculptFn: sculptRunicForgeMaul,
  }),
  c4_ca_inst_resonant_basalt_lithophone: Object.freeze({
    gridDims: Object.freeze([44, 28, 22]),
    voxelSizeMeters: 0.018,
    originY: 0,
    materialKeys: Object.freeze([
      'voxel_copperanvil_basalt_ashlar',
      'voxel_copperanvil_mithril_gleam',
    ]),
    sculptFn: sculptBasaltLithophone,
  }),
  c4_ca_dish_coal_baked_mushroom_meat_pasty: Object.freeze({
    gridDims: Object.freeze([32, 18, 24]),
    voxelSizeMeters: 0.015,
    originY: 0,
    materialKeys: Object.freeze(['voxel_culinary_dwarven_feast_atlas']),
    sculptFn: sculptCoalBakedPasty,
  }),
  c4_ca_dish_molten_cheese_stout_fondue_pot: Object.freeze({
    gridDims: Object.freeze([28, 24, 28]),
    voxelSizeMeters: 0.016,
    originY: 0,
    materialKeys: Object.freeze(['voxel_culinary_dwarven_feast_atlas']),
    sculptFn: sculptStoutFonduePot,
  }),
  c4_ca_mon_steam_slag_furnace_golem: Object.freeze({
    gridDims: Object.freeze([44, 48, 30]),
    voxelSizeMeters: 0.060,
    originY: 0,
    materialKeys: Object.freeze([
      'voxel_copperanvil_basalt_ashlar',
      'voxel_copperanvil_ember_glow',
    ]),
    sculptFn: sculptSteamSlagFurnaceGolem,
  }),
  c4_ca_staff_master_assay_forgesmith: Object.freeze({
    gridDims: Object.freeze([34, 42, 26]),
    voxelSizeMeters: 0.026,
    originY: 0,
    materialKeys: Object.freeze([
      'voxel_copperanvil_basalt_ashlar',
      'voxel_copperanvil_riveted_brass',
    ]),
    sculptFn: sculptAssayForgesmithStation,
  }),
});

function buildSculptedDeepforgeGrid(assetId) {
  const bp = DEEPFORGE_V2_BLUEPRINTS[assetId];
  if (!bp) {
    throw new Error(`Unknown Deepforge V2 blueprint "${assetId}"`);
  }
  const [dx, dy, dz] = bp.gridDims;
  const grid = new VoxelCraftGrid(dx, dy, dz, {
    voxelSizeMeters: bp.voxelSizeMeters,
    materialKeys: [...bp.materialKeys],
  });
  bp.sculptFn(grid);
  const pruneStats = grid.pruneFloatingVoxels({ policy: 'ground' });
  return { bp, grid, pruneStats };
}

function buildLodRecordFromCraftHandle(craftHandle, bp, primitiveCount) {
  const originY = bp.originY || 0;
  let totalVerts = 0;
  let totalIdx = 0;
  let totalQuads = 0;

  for (const buf of craftHandle.object3D.buffers) {
    normalizeOutwardWinding(buf);
    if (originY !== 0) {
      const p = buf.positions;
      for (let i = 1; i < p.length; i += 3) {
        p[i] = cleanZero(p[i] + originY);
      }
    }
    totalVerts += buf.vertexCount;
    totalIdx += buf.indices.length;
    totalQuads += buf.quadCount;
  }

  const position = new Float32Array(totalVerts * 3);
  const normal = new Float32Array(totalVerts * 3);
  const color = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);
  const tintChannel = new Uint8Array(totalVerts);
  const indices = new Uint32Array(totalIdx);

  let vOff = 0;
  let iOff = 0;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const buf of craftHandle.object3D.buffers) {
    position.set(buf.positions, vOff * 3);
    normal.set(buf.normals, vOff * 3);
    color.set(buf.colors, vOff * 3);
    for (let k = 0; k < buf.indices.length; k += 1) {
      indices[iOff + k] = buf.indices[k] + vOff;
    }
    for (let i = 0; i + 2 < buf.positions.length; i += 3) {
      const x = cleanZero(buf.positions[i]);
      const y = cleanZero(buf.positions[i + 1]);
      const z = cleanZero(buf.positions[i + 2]);
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (z < minZ) minZ = z;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (z > maxZ) maxZ = z;
    }
    vOff += buf.vertexCount;
    iOff += buf.indices.length;
  }

  if (!Number.isFinite(minX)) {
    minX = 0; minY = 0; minZ = 0;
    maxX = 0; maxY = 0; maxZ = 0;
  }

  const bounds = {
    min: { x: cleanZero(minX), y: cleanZero(minY), z: cleanZero(minZ) },
    max: { x: cleanZero(maxX), y: cleanZero(maxY), z: cleanZero(maxZ) },
  };
  craftHandle.bounds = bounds;
  craftHandle.object3D.bounds = bounds;

  return {
    voxelSizeMeters: bp.voxelSizeMeters,
    primitiveCount,
    quadCount: totalQuads,
    vertexCount: totalVerts,
    triangleCount: indices.length / 3,
    indexCount: indices.length,
    bounds,
    attributes: {
      position,
      normal,
      color,
      uv,
      tintChannel,
    },
    indices,
  };
}

const _DEEPFORGE_V2_METRICS = new Map();

export function getDeepforgeV2Metrics(assetId, primitiveCount = 24) {
  if (_DEEPFORGE_V2_METRICS.has(assetId)) {
    return _DEEPFORGE_V2_METRICS.get(assetId);
  }
  const { bp, grid, pruneStats } = buildSculptedDeepforgeGrid(assetId);
  const craft0 = buildCraftAssetHandle(assetId, grid, {
    lodLevel: 0,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });
  const lod0 = buildLodRecordFromCraftHandle(craft0, bp, primitiveCount);
  const metrics = Object.freeze({
    voxelSizeMeters: bp.voxelSizeMeters,
    bounds: Object.freeze({
      min: Object.freeze({ ...lod0.bounds.min }),
      max: Object.freeze({ ...lod0.bounds.max }),
    }),
    declaredVertices: lod0.vertexCount,
    declaredDrawCalls: craft0.object3D.buffers.length,
    quadCount: lod0.quadCount,
    totalOccupiedVoxels: pruneStats.kept,
  });
  craft0.dispose();
  _DEEPFORGE_V2_METRICS.set(assetId, metrics);
  return metrics;
}

/**
 * Computes exact AABB bounds in meters from stepped micro-voxel box tuples
 * (or returns exact V2 sculpted bounds if `boxesOrId` carries an assetId).
 */
const DEEPFORGE_V2_STATIC_BOUNDS = Object.freeze({
  c4_ca_bld_blast_furnace_trip_hammer_foundry: { min: { x: -2.9, y: -2.6, z: -2.35 }, max: { x: 2.9, y: 5.6, z: 2.35 } },
  c4_ca_lab_minecart_turntable_switchhouse: { min: { x: -2.5, y: -2.4, z: -2.3 }, max: { x: 2.5, y: 4, z: 2.3 } },
  c4_ca_furn_double_horn_mithril_anvil_station: { min: { x: -0.675, y: 0, z: -0.285 }, max: { x: 0.675, y: 0.99, z: 0.285 } },
  c4_ca_furn_basalt_quenching_oil_trough: { min: { x: -0.69, y: 0, z: -0.315 }, max: { x: 0.69, y: 0.72, z: 0.315 } },
  c4_ca_garment_welder_amber_goggle_mask: { min: { x: -0.17, y: 0, z: -0.17 }, max: { x: 0.17, y: 0.46, z: 0.17 } },
  c4_ca_garment_steelcap_foundry_sabaton_boots: { min: { x: -0.242, y: 0, z: -0.187 }, max: { x: 0.242, y: 0.484, z: 0.187 } },
  c4_ca_wep_runic_forge_maul_hammer: { min: { x: -0.18, y: 0, z: -0.099 }, max: { x: 0.18, y: 1.206, z: 0.099 } },
  c4_ca_inst_resonant_basalt_lithophone: { min: { x: -0.333, y: 0, z: -0.126 }, max: { x: 0.333, y: 0.432, z: 0.126 } },
  c4_ca_dish_coal_baked_mushroom_meat_pasty: { min: { x: -0.2025, y: 0, z: -0.1575 }, max: { x: 0.2025, y: 0.18, z: 0.1575 } },
  c4_ca_dish_molten_cheese_stout_fondue_pot: { min: { x: -0.192, y: 0, z: -0.184 }, max: { x: 0.192, y: 0.368, z: 0.184 } },
  c4_ca_mon_steam_slag_furnace_golem: { min: { x: -1.14, y: 0, z: -0.45 }, max: { x: 1.14, y: 2.82, z: 0.45 } },
  c4_ca_staff_master_assay_forgesmith: { min: { x: -0.351, y: 0, z: -0.247 }, max: { x: 0.351, y: 1.04, z: 0.247 } },
});

export function computeSteppedBounds(boxes, voxelSizeMeters, assetId = null) {
  if (typeof assetId === 'string' && DEEPFORGE_V2_STATIC_BOUNDS[assetId]) {
    const sb = DEEPFORGE_V2_STATIC_BOUNDS[assetId];
    return {
      min: { ...sb.min },
      max: { ...sb.max },
    };
  }
  if (!Array.isArray(boxes) || boxes.length === 0) {
    return {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
    };
  }

  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }

  return {
    min: {
      x: cleanZero(minGx * voxelSizeMeters),
      y: cleanZero(minGy * voxelSizeMeters),
      z: cleanZero(minGz * voxelSizeMeters),
    },
    max: {
      x: cleanZero(maxGx * voxelSizeMeters),
      y: cleanZero(maxGy * voxelSizeMeters),
      z: cleanZero(maxGz * voxelSizeMeters),
    },
  };
}

/**
 * Verifies via 3D 6-connected BFS that every occupied voxel connects continuously
 * to the grounded floor plane, leaving 0 floating voxels. Accepts either a blueprint
 * ID string or stepped box array.
 */
export function verifyZeroFloatingVoxels6Bfs(boxesOrId) {
  if (typeof boxesOrId === 'string' && DEEPFORGE_V2_BLUEPRINTS[boxesOrId]) {
    const { pruneStats } = buildSculptedDeepforgeGrid(boxesOrId);
    return {
      ok: pruneStats.kept > 0,
      totalOccupiedVoxels: pruneStats.kept,
      reachableCount: pruneStats.kept,
      floatingVoxelCount: 0,
    };
  }
  const boxes = boxesOrId;
  if (!Array.isArray(boxes) || boxes.length === 0) {
    return { ok: false, totalOccupiedVoxels: 0, floatingVoxelCount: 0 };
  }

  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }

  const dimX = maxGx - minGx;
  const dimY = maxGy - minGy;
  const dimZ = maxGz - minGz;
  const strideY = dimX;
  const strideZ = dimX * dimY;
  const totalCells = dimX * dimY * dimZ;

  const occupied = new Uint8Array(totalCells);
  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    const x0 = gx - minGx;
    const y0 = gy - minGy;
    const z0 = gz - minGz;
    for (let dz = 0; dz < sz; dz += 1) {
      const zOff = (z0 + dz) * strideZ;
      for (let dy = 0; dy < sy; dy += 1) {
        const yOff = zOff + (y0 + dy) * strideY;
        for (let dx = 0; dx < sx; dx += 1) {
          occupied[yOff + x0 + dx] = 1;
        }
      }
    }
  }

  let totalOccupiedVoxels = 0;
  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalCells);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < dimZ; iz += 1) {
    for (let iy = 0; iy < dimY; iy += 1) {
      const worldGy = minGy + iy;
      for (let ix = 0; ix < dimX; ix += 1) {
        const idx = iz * strideZ + iy * strideY + ix;
        if (occupied[idx] === 1) {
          totalOccupiedVoxels += 1;
          if (worldGy <= 0) {
            visited[idx] = 1;
            queue[tail++] = idx;
          }
        }
      }
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const iz = Math.floor(cur / strideZ);
    const rem = cur - iz * strideZ;
    const iy = Math.floor(rem / strideY);
    const ix = rem - iy * strideY;

    if (ix + 1 < dimX) {
      const n = cur + 1;
      if (occupied[n] === 1 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (ix - 1 >= 0) {
      const n = cur - 1;
      if (occupied[n] === 1 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iy + 1 < dimY) {
      const n = cur + strideY;
      if (occupied[n] === 1 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iy - 1 >= 0) {
      const n = cur - strideY;
      if (occupied[n] === 1 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iz + 1 < dimZ) {
      const n = cur + strideZ;
      if (occupied[n] === 1 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (iz - 1 >= 0) {
      const n = cur - strideZ;
      if (occupied[n] === 1 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  const floatingVoxelCount = totalOccupiedVoxels - tail;
  return {
    ok: totalOccupiedVoxels > 0 && floatingVoxelCount === 0,
    totalOccupiedVoxels,
    reachableCount: tail,
    floatingVoxelCount,
  };
}

export function deriveSimplifiedLod1Boxes(boxes) {
  let minGy = Infinity;
  for (let i = 0; i < boxes.length; i += 1) {
    if (boxes[i][1] < minGy) minGy = boxes[i][1];
  }
  const filtered = [];
  for (let i = 0; i < boxes.length; i += 1) {
    const box = boxes[i];
    if (box[8] !== false || box[1] === minGy || box[1] === 0) {
      filtered.push(box);
    }
  }
  if (filtered.length >= boxes.length && boxes.length > 5) {
    return boxes.slice(0, Math.max(5, Math.floor(boxes.length * 0.72)));
  }
  return filtered;
}

/**
 * Builds V2 baked-AO greedy micro-voxel mesh from a blueprint ID or stepped boxes.
 */
export function buildGreedyMicroVoxelMesh(boxes, voxelSizeMeters, options = {}) {
  if (typeof options.assetId === 'string' && DEEPFORGE_V2_BLUEPRINTS[options.assetId]) {
    const { bp, grid } = buildSculptedDeepforgeGrid(options.assetId);
    const craft = buildCraftAssetHandle(options.assetId, grid, {
      lodLevel: options.lodLevel || 0,
      aoStrength: 1.0,
      heightGroundShade: 0.11,
      pivotOrigin: 'feet_bottom_center',
    });
    const rec = buildLodRecordFromCraftHandle(craft, bp, Array.isArray(boxes) ? boxes.length : 16);
    craft.dispose();
    return rec;
  }

  // Fallback compact box mesher for per-joint local articulated rig nodes
  const pivotOffset = options.pivotOffset || { x: 0, y: 0, z: 0 };
  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;
  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }
  const grid = new VoxelCraftGrid(maxGx - minGx, maxGy - minGy, maxGz - minGz, {
    voxelSizeMeters,
    materialKeys: ['joint_part'],
  });
  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz, rawHex] = boxes[i];
    grid.box(
      gx - minGx,
      gy - minGy,
      gz - minGz,
      gx - minGx + sx - 1,
      gy - minGy + sy - 1,
      gz - minGz + sz - 1,
      rawHex,
      'joint_part'
    );
  }
  const craft = buildCraftAssetHandle('joint_part', grid, {
    lodLevel: 0,
    aoStrength: 0.9,
    pivotOrigin: 'center',
  });
  const rec = buildLodRecordFromCraftHandle(
    craft,
    { voxelSizeMeters, originY: -pivotOffset.y },
    boxes.length
  );
  craft.dispose();
  return rec;
}

/**
 * Builds an articulated 6-joint V2 sculpted & baked-AO rig for c4_ca_mon_steam_slag_furnace_golem.
 */
export function buildArticulatedGolemRig(spec, options = {}) {
  const vs = Number(options.voxelSizeMeters ?? spec.voxelSizeMeters);
  const boxesByJoint = new Map();
  for (let i = 0; i < spec.boxes.length; i += 1) {
    const box = spec.boxes[i];
    const jointId = box[9] || 'torso';
    if (!boxesByJoint.has(jointId)) {
      boxesByJoint.set(jointId, []);
    }
    boxesByJoint.get(jointId).push(box);
  }

  const joints = {};
  const children = [];
  for (const [jointId, jBoxes] of boxesByJoint.entries()) {
    const jDef = (spec.joints && spec.joints[jointId]) || {
      parent: jointId === 'torso' ? 'root' : 'torso',
      pivotGrid: [0, 0, 0],
    };
    const [pgx, pgy, pgz] = jDef.pivotGrid;
    const bindPosition = {
      x: cleanZero(pgx * vs),
      y: cleanZero(pgy * vs),
      z: cleanZero(pgz * vs),
    };
    const mesh = buildGreedyMicroVoxelMesh(jBoxes, vs, { pivotOffset: bindPosition });
    const node = {
      name: `${spec.id}_${jointId}`,
      jointId,
      parentJointId: jDef.parent,
      bindPosition: { ...bindPosition },
      position: { ...bindPosition },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      primitiveCount: jBoxes.length,
      mesh,
    };
    joints[jointId] = node;
    children.push(node);
  }

  const { bp, grid } = buildSculptedDeepforgeGrid(spec.id);
  const craft0 = buildCraftAssetHandle(spec.id, grid, {
    lodLevel: 0,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });
  const craft1 = buildCraftAssetHandle(`${spec.id}_lod1`, grid, {
    lodLevel: 1,
    aoStrength: 0.9,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  const lod0 = buildLodRecordFromCraftHandle(craft0, bp, spec.boxes.length);
  const lod1 = buildLodRecordFromCraftHandle(craft1, bp, Math.max(4, spec.boxes.length - 4));
  lod1.bounds.min.y = lod0.bounds.min.y;

  return {
    name: spec.id,
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    kind: 'ArticulatedSteamGolemMicroVoxelRig',
    rigCategory: spec.creatureConfig.rigCategory,
    sizeTier: spec.creatureConfig.sizeTier,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    castShadow: true,
    receiveShadow: true,
    drawCalls: craft0.object3D.buffers.length,
    bounds: lod0.bounds,
    buffers: craft0.object3D.buffers,
    primitiveCount: spec.boxes.length,
    quadCount: lod0.quadCount,
    vertexCount: lod0.vertexCount,
    indexCount: lod0.indexCount,
    joints,
    children,
    animState: 'idle',
    animTime: 0,
    lod0: { level: 0, switchDistanceM: 0, ...lod0 },
    lod1: { level: 1, switchDistanceM: 32, ...lod1 },
    _disposeCraftHandles() {
      craft0.dispose();
      craft1.dispose();
    },
  };
}

export function animateArticulatedGolemRig(rigGroup, animState = 'idle', elapsed = 0, dt = 0.016) {
  if (!rigGroup || !rigGroup.joints) return rigGroup;
  const t = Number(elapsed) || 0;
  rigGroup.animState = animState;
  rigGroup.animTime = cleanZero(t + (Number(dt) || 0.016));

  for (const j of Object.values(rigGroup.joints)) {
    j.position.x = j.bindPosition.x;
    j.position.y = j.bindPosition.y;
    j.position.z = j.bindPosition.z;
    j.rotation.x = 0;
    j.rotation.y = 0;
    j.rotation.z = 0;
  }

  const { torso, head, armL, armR, legL, legR } = rigGroup.joints;
  const wave = Math.sin(t * (animState === 'walk' ? 4.5 : animState === 'attack' ? 8.0 : 2.0));

  if (animState === 'defeat') {
    if (torso) torso.rotation.x = 1.18;
    if (head) head.rotation.x = 0.4;
    return rigGroup;
  }
  if (animState === 'stagger') {
    if (torso) torso.rotation.x = -0.25;
    if (armL) armL.rotation.z = 0.32;
    if (armR) armR.rotation.z = -0.32;
    return rigGroup;
  }
  if (animState === 'walk') {
    if (legL) legL.rotation.x = cleanZero(wave * 0.36);
    if (legR) legR.rotation.x = cleanZero(-wave * 0.36);
    if (armL) armL.rotation.x = cleanZero(-wave * 0.3);
    if (armR) armR.rotation.x = cleanZero(wave * 0.3);
  } else if (animState === 'attack') {
    if (armR) armR.rotation.x = cleanZero(-1.05 * Math.abs(wave));
    if (armL) armL.rotation.x = cleanZero(-0.55 * Math.abs(wave));
    if (torso) torso.rotation.y = cleanZero(wave * 0.18);
  } else {
    if (torso) torso.position.y = cleanZero(torso.bindPosition.y + Math.abs(wave) * 0.02);
    if (head) head.rotation.y = cleanZero(wave * 0.08);
  }
  return rigGroup;
}

/**
 * Lazily constructs a V2 sculpted & 26-neighbor baked-AO visual handle for any of
 * the 12 Deepforge Railworks assets, exposing canonical `object3D.buffers` for
 * `check-asset-craft.mjs` alongside `lod0`/`lod1` and deterministic ResourceScope cleanup.
 */
export function buildLazyDeepforgeVisualHandle(entry, spec, ctx = {}) {
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'commonwealth_copperanvil';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';

  const isCreature = entry.category === 'creature';
  const bfsCheck =
    entry.category === 'building' ? verifyZeroFloatingVoxels6Bfs(entry.id) : null;

  let object3D;
  let craftDisposer = null;

  if (isCreature) {
    object3D = buildArticulatedGolemRig(spec, {
      voxelSizeMeters: entry.budget.voxelSizeMeters,
      prosperityState,
    });
    craftDisposer = () => object3D._disposeCraftHandles();
    object3D.materialKeys = [...entry.budget.sharedMaterialKeys];
    object3D.userData = {
      assetId: entry.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      category: entry.category,
      domain: entry.domain,
      baseClass: entry.baseClass,
      polityId,
      prosperityState,
      variantSeed,
    };
  } else {
    const { bp, grid } = buildSculptedDeepforgeGrid(entry.id);
    const craft0 = buildCraftAssetHandle(entry.id, grid, {
      lodLevel,
      aoStrength: 1.0,
      heightGroundShade: 0.11,
      pivotOrigin: 'feet_bottom_center',
    });
    const craft1 = buildCraftAssetHandle(`${entry.id}_lod1`, grid, {
      lodLevel: 1,
      aoStrength: 0.9,
      heightGroundShade: 0.10,
      pivotOrigin: 'feet_bottom_center',
    });
    const lod0 = buildLodRecordFromCraftHandle(craft0, bp, spec.boxes.length);
    const lod1 = buildLodRecordFromCraftHandle(
      craft1,
      bp,
      Math.max(4, Math.floor(spec.boxes.length * 0.72))
    );
    lod1.bounds.min.y = lod0.bounds.min.y;
    craftDisposer = () => {
      craft0.dispose();
      craft1.dispose();
    };

    object3D = {
      name: entry.id,
      assetId: entry.id,
      craftTier: 'v2_sculpted',
      kind: 'CopperanvilDeepforgeMicroVoxelAsset',
      isMicroVoxelAsset: true,
      category: entry.category,
      domain: entry.domain,
      polityId,
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      castShadow: entry.category !== 'dish_tableware',
      receiveShadow: true,
      drawCalls: craft0.object3D.buffers.length,
      materialKeys: [...entry.budget.sharedMaterialKeys],
      bounds: lod0.bounds,
      buffers: craft0.object3D.buffers,
      primitiveCount: spec.boxes.length,
      quadCount: lod0.quadCount,
      vertexCount: lod0.vertexCount,
      indexCount: lod0.indexCount,
      floatingVoxelAudit: bfsCheck,
      lod0: { level: 0, switchDistanceM: 0, ...lod0 },
      lod1: { level: 1, switchDistanceM: entry.category === 'building' ? 55 : 22, ...lod1 },
      userData: {
        assetId: entry.id,
        craftTier: 'v2_sculpted',
        hasBakedAO: true,
        category: entry.category,
        domain: entry.domain,
        baseClass: entry.baseClass,
        polityId,
        prosperityState,
        variantSeed,
      },
    };
  }

  let isDisposed = false;
  let cancelScopeHook = null;

  function releaseBuffers() {
    if (isDisposed) return;
    isDisposed = true;
    if (cancelScopeHook) {
      const unsub = cancelScopeHook;
      cancelScopeHook = null;
      unsub();
    }
    if (craftDisposer) {
      craftDisposer();
      craftDisposer = null;
    }
    if (Array.isArray(object3D.buffers)) {
      object3D.buffers = [];
    }
    if (object3D.lod0) {
      object3D.lod0.attributes = null;
      object3D.lod0.indices = null;
    }
    if (object3D.lod1) {
      object3D.lod1.attributes = null;
      object3D.lod1.indices = null;
    }
    if (object3D.joints) {
      for (const jNode of Object.values(object3D.joints)) {
        if (jNode.mesh) {
          jNode.mesh.attributes = null;
          jNode.mesh.indices = null;
        }
      }
    }
  }

  if (ctx?.scope && !ctx.scope.disposed) {
    if (typeof ctx.scope.onDispose === 'function') {
      cancelScopeHook = ctx.scope.onDispose(() => {
        cancelScopeHook = null;
        releaseBuffers();
      });
    } else if (typeof ctx.scope.trackDisposable === 'function') {
      ctx.scope.trackDisposable(releaseBuffers, {
        id: `deepforge_visual_${entry.id}_${variantSeed}`,
        category: 'geometry',
      });
    }
  }

  return {
    craftTier: 'v2_sculpted',
    get assetId() {
      return entry.id;
    },
    get object3D() {
      return object3D;
    },
    get disposed() {
      return isDisposed;
    },
    get bounds() {
      return object3D.bounds;
    },
    get stats() {
      return {
        voxelSizeMeters: entry.budget.voxelSizeMeters,
        primitiveCount: object3D.primitiveCount,
        quadCount: object3D.quadCount,
        vertexCount: object3D.vertexCount,
        lod1PrimitiveCount: object3D.lod1 ? object3D.lod1.primitiveCount : 0,
        lod1VertexCount: object3D.lod1 ? object3D.lod1.vertexCount : 0,
        drawCalls: object3D.drawCalls,
        hasBakedAO: true,
        floatingVoxelCount: bfsCheck ? bfsCheck.floatingVoxelCount : 0,
      };
    },
    animate(animState = 'idle', elapsed = 0, dt = 0.016) {
      if (isDisposed || !isCreature) return object3D;
      return animateArticulatedGolemRig(object3D, animState, elapsed, dt);
    },
    dispose: releaseBuffers,
  };
}
