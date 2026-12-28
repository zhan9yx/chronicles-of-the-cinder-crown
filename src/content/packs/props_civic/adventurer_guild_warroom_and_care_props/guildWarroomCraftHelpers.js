/**
 * @file src/content/packs/props_civic/adventurer_guild_warroom_and_care_props/guildWarroomCraftHelpers.js
 * Shared pure-JS 0.025m micro-voxel craft helpers, canonical regional palettes,
 * and even-aligned 6-connected guildhall war-room & equipment-care primitives for
 * `pack_adventurer_guild_warroom_and_care_props`.
 *
 * Enforces:
 *   - Zero Three.js imports
 *   - Strictly canonical semantic materials from semantic_material_table.json
 *   - drawCalls <= 12 per asset
 *   - RGB channels capped <= 0xf0 (240) to prevent vertex shade overflow
 *   - Orthogonal face-tangent VoxelV3SurfaceCraft.paint() presets only
 *   - Zero static fluid voxels (all troughs and flasks are dry shells)
 *   - Even-aligned 6-connected primitives surviving step=2 LOD1 downsampling
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_GUILD_MATERIALS = Object.freeze(new Set([
  'ashlar',
  'brass',
  'emissive_rune',
  'endgrain',
  'fabric',
  'feather',
  'foliage',
  'forged_metal',
  'fur',
  'glass',
  'glaze',
  'iron',
  'metal',
  'plaster',
  'sand',
  'scale',
  'silk',
  'soil',
  'stone',
  'thatch',
  'tile',
  'timber',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 67) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 101) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeGuildGrid(dimX, dimY, dimZ, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_GUILD_MATERIALS.has(key)) {
      throw new Error(`Non-canonical material key "${key}" rejected`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: cleanKeys,
  });
}

/**
 * Curated regional palettes using strictly valid VoxelV3SurfaceCraft.paint() presets
 * ('ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch', 'metal', 'silk',
 *  'fur', 'feather', 'scale', 'glaze') plus deterministic organic/emissive painters.
 * Every RGB channel is capped <= 0xf0 (240).
 */
export function makeGuildPalettes() {
  return {
    // --- Morningstar carved oak, limestone, royal crimson & sunburst gold ---
    oakXY: paint('timber', 0x6b4224, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    oakZY: paint('timber', 0x5c381e, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.07 }),
    oakXZ: paint('timber', 0x7b4d2a, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.06 }),
    oakHi: paint('timber', 0x926037, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),
    oakDeep: paint('timber', 0x412512, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 }),
    endgrainOak: paint('endgrain', 0x9b6a3e, { variance: 0.07 }),

    limestoneXZ: paint('ashlar', 0xdcd2ba, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.04 }),
    limestoneXY: paint('ashlar', 0xc6baa0, { plane: 'xy', courseH: 4, blockW: 8, mortar: false, variance: 0.05 }),
    limestoneDark: paint('ashlar', 0xa89c84, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.05 }),

    crimsonSilk: paint('silk', 0x981e26, { variance: 0.06 }),
    crimsonSilkBright: paint('silk', 0xbe2b30, { variance: 0.05 }),
    crimsonSilkDeep: paint('silk', 0x6a141a, { variance: 0.06 }),
    goldSilk: paint('silk', 0xd6a638, { variance: 0.05 }),
    goldSilkBright: paint('silk', 0xeac858, { variance: 0.04 }),
    royalAzure: paint('silk', 0x20487e, { variance: 0.06 }),
    ivoryCloth: paint('silk', 0xe4ddd0, { variance: 0.04 }),
    creamCloth: paint('silk', 0xd4c8b0, { variance: 0.05 }),
    crimsonRibbon: paint('silk', 0xaa282c, { variance: 0.06 }),
    cobaltCloth: paint('silk', 0x244e8c, { variance: 0.06 }),
    midnightCloth: paint('silk', 0x1c2840, { variance: 0.06 }),
    emeraldVelvet: paint('silk', 0x1d5e42, { variance: 0.06 }),
    emeraldVelvetDeep: paint('silk', 0x12422d, { variance: 0.06 }),
    emeraldVelvetHi: paint('silk', 0x2c7a56, { variance: 0.05 }),
    sapphireVelvet: paint('silk', 0x1f446e, { variance: 0.06 }),

    // --- Ironthorn frost-pine, dark slate, sandstone whetstone, oiled leather ---
    frostPineXY: paint('timber', 0x5c6266, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    frostPineZY: paint('timber', 0x4f5558, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.07 }),
    frostPineXZ: paint('timber', 0x6e7478, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.06 }),
    frostPineDeep: paint('timber', 0x3b4044, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 }),
    endgrainPine: paint('endgrain', 0x867e6c, { variance: 0.07 }),

    slateStoneXY: paint('ashlar', 0x4a5058, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    slateStoneXZ: paint('ashlar', 0x585e68, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.06 }),
    slateWetLook: paint('ashlar', 0x333840, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.05 }),
    whetstoneBuff: paint('ashlar', 0xbfb498, { plane: 'zy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    whetstoneEdge: paint('ashlar', 0x9e9278, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    honingBrick: paint('ashlar', 0x7c848a, { plane: 'xz', blockW: 4, blockD: 4, mortar: false, variance: 0.05 }),

    leatherDark: paint('fur', 0x4c2d18, { variance: 0.06 }),
    leatherWarm: paint('fur', 0x784a28, { variance: 0.06 }),
    leatherSaddle: paint('fur', 0x945d34, { variance: 0.05 }),
    leatherEdge: paint('fur', 0x361e0e, { variance: 0.05 }),
    buffWool: paint('silk', 0xcab898, { variance: 0.05 }),

    // --- Copperanvil basalt, walnut, bronze, terracotta canyon diorama ---
    walnutXY: paint('timber', 0x4f301e, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    walnutZY: paint('timber', 0x442818, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.07 }),
    walnutXZ: paint('timber', 0x5e3a24, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.06 }),
    endgrainWalnut: paint('endgrain', 0x7e5234, { variance: 0.07 }),

    basaltXY: paint('ashlar', 0x3a404a, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    basaltXZ: paint('ashlar', 0x464e5a, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 }),
    fortressLime: paint('ashlar', 0xd8cdb4, { plane: 'xy', courseH: 3, blockW: 6, mortar: false, variance: 0.05 }),
    fortressLimeDark: paint('ashlar', 0xb4a88e, { plane: 'xy', courseH: 3, blockW: 6, mortar: false, variance: 0.05 }),
    fortressRoof: paint('tile', 0x385272, { plane: 'xz', courseH: 2, blockW: 4, mortar: false, variance: 0.06 }),
    canyonTerra: paint('tile', 0xb45c38, { plane: 'xz', courseH: 4, blockW: 6, mortar: false, variance: 0.07 }),
    canyonTerraDark: paint('tile', 0x8d4428, { plane: 'xy', courseH: 3, blockW: 6, mortar: false, variance: 0.07 }),
    canyonTerraRim: paint('tile', 0xcc744c, { plane: 'xz', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),

    sandBed: (x, y, z) => {
      const h = hash3(Math.floor(x / 2), y, Math.floor(z / 2), 211);
      return h > 0.65 ? 0xd8b882 : (h > 0.3 ? 0xc8a46c : 0xb48e58);
    },
    sandGorge: (x, y, z) => {
      const h = hash2(Math.floor(x / 2), Math.floor(z / 2), 223);
      return h > 0.5 ? 0xa67e4c : 0x8e683c;
    },
    sandHighland: (x, y, z) => {
      const h = hash2(Math.floor(x / 2), Math.floor(z / 2), 227);
      return h > 0.5 ? 0xe0c492 : 0xd0b07a;
    },

    // --- Sunspire desert cedar, sandstone, turquoise/cobalt zellige ---
    cedarXY: paint('timber', 0x7c4424, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    cedarZY: paint('timber', 0x6a381d, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.07 }),
    cedarXZ: paint('timber', 0x8e512c, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.06 }),
    cedarDeep: paint('timber', 0x4c2613, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),
    endgrainCedar: paint('endgrain', 0xa26036, { variance: 0.07 }),

    sandstoneXY: paint('ashlar', 0xd6bd90, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.05 }),
    sandstoneXZ: paint('ashlar', 0xe0c99e, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.05 }),
    sandstoneDark: paint('ashlar', 0xb29468, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.06 }),

    zelligeTurquoise: paint('glaze', 0x1a8f94, { variance: 0.06 }),
    zelligeTurqBright: paint('glaze', 0x2cb4b2, { variance: 0.05 }),
    zelligeCobalt: paint('glaze', 0x1c4b8c, { variance: 0.06 }),
    zelligeIvory: paint('glaze', 0xe6decc, { variance: 0.04 }),
    zelligeGold: paint('glaze', 0xdda430, { variance: 0.05 }),
    terraTray: paint('tile', 0xb85e3a, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.07 }),
    terraRim: paint('tile', 0xcf7750, { plane: 'xz', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),

    // --- Silverwoods pale silverwood, carved ivy, badges ---
    silverWoodXY: paint('timber', 0xc2b9a8, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.06 }),
    silverWoodZY: paint('timber', 0xb4ab98, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.06 }),
    silverWoodXZ: paint('timber', 0xcdc4b2, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.05 }),
    silverWoodHi: paint('timber', 0xddd6c6, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.04 }),
    silverWoodDeep: paint('timber', 0x8d8372, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),
    endgrainSilver: paint('endgrain', 0xc2b498, { variance: 0.05 }),

    // --- Shared metals: forged steel, dark iron, hammered bronze, copper, brass ---
    darkIron: paint('metal', 0x272c36, { variance: 0.06 }),
    darkIronHi: paint('metal', 0x4c5666, { variance: 0.06 }),
    darkIronDeep: paint('metal', 0x181c22, { variance: 0.05 }),
    forgedSteel: paint('metal', 0x727e8e, { variance: 0.06 }),
    forgedSteelHi: paint('metal', 0xa4b0c0, { variance: 0.05 }),
    forgedSteelDark: paint('metal', 0x464e5a, { variance: 0.06 }),
    silverBadge: paint('metal', 0xc8d0da, { variance: 0.05 }),
    silverBadgeHi: paint('metal', 0xe2e8ee, { variance: 0.04 }),

    bronze: paint('metal', 0x9c7238, { variance: 0.06 }),
    bronzeDark: paint('metal', 0x6e4e24, { variance: 0.06 }),
    bronzeHi: paint('metal', 0xbe8e48, { variance: 0.05 }),
    copper: paint('metal', 0xc46b34, { variance: 0.07 }),
    copperBright: paint('metal', 0xe08d50, { variance: 0.05 }),
    copperDark: paint('metal', 0x84401c, { variance: 0.07 }),

    brass: paint('metal', 0xd0a034, { variance: 0.06 }),
    brassBright: paint('metal', 0xe8c44e, { variance: 0.05 }),
    brassDark: paint('metal', 0x88601c, { variance: 0.06 }),
    brassWarm: paint('metal', 0xb88628, { variance: 0.06 }),

    // --- Enamel glaze accents for war pawns, badges & medallions ---
    pawnCrimson: paint('glaze', 0xb6262e, { variance: 0.06 }),
    pawnCrimsonHi: paint('glaze', 0xd83e42, { variance: 0.05 }),
    pawnCobalt: paint('glaze', 0x24569e, { variance: 0.06 }),
    pawnCobaltHi: paint('glaze', 0x3b76c6, { variance: 0.05 }),
    copperEnamel: paint('glaze', 0xc06834, { variance: 0.05 }),
    jadeEnamel: paint('glaze', 0x268e68, { variance: 0.05 }),
    ivoryEnamel: paint('glaze', 0xe6e0d2, { variance: 0.04 }),

    // --- Parchment, feathers, glass, foliage ---
    parchment: paint('silk', 0xe4d5ae, { variance: 0.04 }),
    parchmentEdge: paint('silk', 0xc2ab7c, { variance: 0.05 }),
    inkDark: paint('metal', 0x1a1d26, { variance: 0.04 }),

    featherIvory: paint('feather', 0xe4ded0, { variance: 0.04 }),
    featherBronze: paint('feather', 0x9c6e3e, { variance: 0.06 }),
    featherSlate: paint('feather', 0x565e68, { variance: 0.06 }),

    clearGlass: (x, y, z) => (hash2(x + z, y, 601) > 0.5 ? 0xd2e4e8 : 0xb2ccd4),
    amberGlass: (x, y, z) => (hash2(x, y + z, 607) > 0.5 ? 0xe0bc6e : 0xc09042),
    dewGlass: (x, y, z) => (hash2(x, y + z, 613) > 0.5 ? 0xa4e2c2 : 0x72c29b),

    leafDeep: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 419) > 0.5 ? 0x28542a : 0x1e4020),
    leafMid: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 431) > 0.5 ? 0x3e7838 : 0x30622c),
    leafBright: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 443) > 0.5 ? 0x5d9c4e : 0x4b853e),

    // --- Smooth emissive rune cores (all RGB channels <= 0xf0) ---
    sconceAmberGlow: (x, y, z) => {
      const w = Math.sin(y * 0.6 + x * 0.35 + z * 0.25) * 0.5 + 0.5;
      return w > 0.55 ? 0xf0e08a : (w > 0.25 ? 0xf0b844 : 0xe48e24);
    },
    forgeOrangeGlow: (x, y, z) => {
      const w = Math.sin(x * 0.55 + y * 0.45 - z * 0.45) * 0.5 + 0.5;
      return w > 0.6 ? 0xf0cc5c : (w > 0.28 ? 0xea8224 : 0xd04e1a);
    },
    beaconAmberGlow: (x, y, z) => {
      const w = Math.sin(x * 0.5 + y * 0.6 + z * 0.35) * 0.5 + 0.5;
      return w > 0.58 ? 0xf0dc76 : (w > 0.25 ? 0xf0a630 : 0xdc761c);
    },
    jadeOrbGlow: (x, y, z) => {
      const w = Math.sin(x * 0.45 + y * 0.55 + z * 0.4) * 0.5 + 0.5;
      return w > 0.6 ? 0xbcf0d6 : (w > 0.25 ? 0x6ce4a8 : 0x3ec088);
    },
  };
}

export function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalColor(colorOrFn, ix, iy, iz), matKey);
  }
}

export function boxSafe(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

export function clearBoxSafe(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
}

/**
 * Even-aligned 2x2x2 block stamper guaranteeing 6-connected continuity and
 * 0.00% bounds drift across step=2 LOD1 pooling.
 */
export function stampEven2(g, x, y, z, colorOrFn, matKey) {
  const bx = Math.floor(Math.round(x) / 2) * 2;
  const by = Math.floor(Math.round(y) / 2) * 2;
  const bz = Math.floor(Math.round(z) / 2) * 2;
  boxSafe(g, bx, by, bz, bx + 1, by + 1, bz + 1, colorOrFn, matKey);
}

export function drawEvenColumn(g, cx, y0, y1, cz, colorOrFn, matKey) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  const lo = Math.min(Math.round(y0), Math.round(y1));
  const hi = Math.max(Math.round(y0), Math.round(y1));
  boxSafe(g, bx, lo, bz, bx + 1, hi, bz + 1, colorOrFn, matKey);
}

export function drawEvenTube(g, points, colorOrFn, matKey) {
  let prev = null;
  for (let i = 0; i < points.length; i += 1) {
    const cur = [
      Math.floor(Math.round(points[i][0]) / 2) * 2,
      Math.floor(Math.round(points[i][1]) / 2) * 2,
      Math.floor(Math.round(points[i][2]) / 2) * 2,
    ];
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        const ax = Math.abs(cur[0] - px);
        const ay = Math.abs(cur[1] - py);
        const az = Math.abs(cur[2] - pz);
        if (ax >= ay && ax >= az) px += Math.sign(cur[0] - px) * 2;
        else if (ay >= ax && ay >= az) py += Math.sign(cur[1] - py) * 2;
        else pz += Math.sign(cur[2] - pz) * 2;
        stampEven2(g, px, py, pz, colorOrFn, matKey);
      }
    }
    stampEven2(g, cur[0], cur[1], cur[2], colorOrFn, matKey);
    prev = cur;
  }
}

export function drawEvenArcXY(g, cx, cy, z, rx, ry, a0, a1, colorOrFn, matKey, steps = 28) {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const a = lerp(a0, a1, t);
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, z]);
  }
  drawEvenTube(g, pts, colorOrFn, matKey);
}

export function drawEvenArcZY(g, x, cy, cz, rz, ry, a0, a1, colorOrFn, matKey, steps = 28) {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const a = lerp(a0, a1, t);
    pts.push([x, cy + Math.sin(a) * ry, cz + Math.cos(a) * rz]);
  }
  drawEvenTube(g, pts, colorOrFn, matKey);
}

export function drawEvenOctagonSlab(g, cx, y0, y1, cz, rx, rz, colorOrFn, matKey) {
  const bcx = Math.floor(Math.round(cx) / 2) * 2;
  const bcz = Math.floor(Math.round(cz) / 2) * 2;
  const irx = Math.ceil(rx / 2) * 2;
  const irz = Math.ceil(rz / 2) * 2;
  for (let dz = -irz; dz <= irz; dz += 2) {
    for (let dx = -irx; dx <= irx; dx += 2) {
      const nx = Math.abs(dx) / Math.max(1, rx);
      const nz = Math.abs(dz) / Math.max(1, rz);
      if (nx <= 1.0 && nz <= 1.0 && nx + nz <= 1.46) {
        boxSafe(g, bcx + dx, y0, bcz + dz, bcx + dx + 1, y1, bcz + dz + 1, colorOrFn, matKey);
      }
    }
  }
}

export function drawEvenOctagonRing(g, cx, y0, y1, cz, rxOuter, rzOuter, thickness, colorOrFn, matKey) {
  const bcx = Math.floor(Math.round(cx) / 2) * 2;
  const bcz = Math.floor(Math.round(cz) / 2) * 2;
  const irx = Math.ceil(rxOuter / 2) * 2;
  const irz = Math.ceil(rzOuter / 2) * 2;
  const rxIn = Math.max(2, rxOuter - thickness);
  const rzIn = Math.max(2, rzOuter - thickness);
  for (let dz = -irz; dz <= irz; dz += 2) {
    for (let dx = -irx; dx <= irx; dx += 2) {
      const nx = Math.abs(dx) / Math.max(1, rxOuter);
      const nz = Math.abs(dz) / Math.max(1, rzOuter);
      const inOuter = nx <= 1.0 && nz <= 1.0 && nx + nz <= 1.46;
      const inx = Math.abs(dx) / Math.max(1, rxIn);
      const inz = Math.abs(dz) / Math.max(1, rzIn);
      const inInner = inx < 1.0 && inz < 1.0 && inx + inz < 1.44;
      if (inOuter && !inInner) {
        boxSafe(g, bcx + dx, y0, bcz + dz, bcx + dx + 1, y1, bcz + dz + 1, colorOrFn, matKey);
      }
    }
  }
}

export function drawEvenEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, matKey) {
  const bcx = Math.floor(Math.round(cx) / 2) * 2;
  const bcy = Math.floor(Math.round(cy) / 2) * 2;
  const bcz = Math.floor(Math.round(cz) / 2) * 2;
  const ix = Math.ceil(rx / 2) * 2;
  const iy = Math.ceil(ry / 2) * 2;
  const iz = Math.ceil(rz / 2) * 2;
  for (let dy = -iy; dy <= iy; dy += 2) {
    for (let dz = -iz; dz <= iz; dz += 2) {
      for (let dx = -ix; dx <= ix; dx += 2) {
        const d = (dx * dx) / Math.max(1, rx * rx) +
          (dy * dy) / Math.max(1, ry * ry) +
          (dz * dz) / Math.max(1, rz * rz);
        if (d <= 1.08) {
          boxSafe(
            g,
            bcx + dx,
            bcy + dy,
            bcz + dz,
            bcx + dx + 1,
            bcy + dy + 1,
            bcz + dz + 1,
            colorOrFn,
            matKey
          );
        }
      }
    }
  }
}

/**
 * Geometric turquoise/cobalt/ivory/gold zellige glazed tile diamond pattern.
 */
export function zelligeDiamondColor(P, u, v) {
  const mu = ((Math.floor(u / 2) % 4) + 4) % 4;
  const mv = ((Math.floor(v / 2) % 4) + 4) % 4;
  const d = Math.abs(mu - 2) + Math.abs(mv - 2);
  if (d === 0) return P.zelligeGold;
  if (d === 1) return P.zelligeIvory;
  if (d === 2) return P.zelligeTurqBright;
  return (mu === 0 && mv === 0) ? P.zelligeCobalt : P.zelligeTurquoise;
}

/**
 * Rolled parchment courier dispatch tube with brass caps and crimson wax seal.
 * Grounded on yBase, even-aligned for crisp LOD1 survival.
 */
export function drawCourierTube(g, P, x0, yBase, z0, opts = {}) {
  const bx = Math.floor(Math.round(x0) / 2) * 2;
  const bz = Math.floor(Math.round(z0) / 2) * 2;
  const by = Math.floor(Math.round(yBase) / 2) * 2;
  const len = Math.max(6, Math.floor((opts.len ?? 10) / 2) * 2);
  const axis = opts.axis ?? 'x';
  const bodyCol = opts.bodyCol ?? P.parchment;
  const capCol = opts.capCol ?? P.brassBright;
  const sealCol = opts.sealCol ?? P.crimsonRibbon;

  if (axis === 'y') {
    boxSafe(g, bx, by, bz, bx + 3, by + 1, bz + 3, P.brassDark, 'brass');
    boxSafe(g, bx, by + 2, bz, bx + 3, by + len - 3, bz + 3, bodyCol, 'fabric');
    boxSafe(g, bx, by + Math.floor(len / 2) - 1, bz, bx + 3, by + Math.floor(len / 2), bz + 3, sealCol, 'fabric');
    boxSafe(g, bx, by + len - 2, bz, bx + 3, by + len - 1, bz + 3, capCol, 'brass');
  } else if (axis === 'z') {
    boxSafe(g, bx, by, bz, bx + 3, by + 3, bz + 1, capCol, 'brass');
    boxSafe(g, bx, by, bz + 2, bx + 3, by + 3, bz + len - 3, bodyCol, 'fabric');
    boxSafe(g, bx, by, bz + len - 2, bx + 3, by + 3, bz + len - 1, capCol, 'brass');
    const mid = bz + Math.floor(len / 2) - 1;
    boxSafe(g, bx, by, mid, bx + 3, by + 3, mid + 1, sealCol, 'fabric');
  } else {
    boxSafe(g, bx, by, bz, bx + 1, by + 3, bz + 3, capCol, 'brass');
    boxSafe(g, bx + 2, by, bz, bx + len - 3, by + 3, bz + 3, bodyCol, 'fabric');
    boxSafe(g, bx + len - 2, by, bz, bx + len - 1, by + 3, bz + 3, capCol, 'brass');
    const mid = bx + Math.floor(len / 2) - 1;
    boxSafe(g, mid, by, bz, mid + 1, by + 3, bz + 3, sealCol, 'fabric');
  }
}

/**
 * Shared finalizer: enforces policy:'ground' floating-voxel pruning at active LOD
 * and records exact stats so tests verify rawPruned === 0 at LOD0, LOD1, and grid1.
 */
export function finishGuildWarroomProp(id, g, ctx = {}, extra = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  let beforeCount = 0;
  const cells = g.cells;
  if (cells) {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) beforeCount += 1;
    }
  }
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  let afterCount = 0;
  if (cells) {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) afterCount += 1;
    }
  }
  let rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (beforeCount - afterCount))
  );

  if (lodLevel >= 1) {
    const lodGrid = g.downsample(lodLevel === 1 ? 2 : 4);
    const lodPrune = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    const lodDropped = typeof lodPrune === 'number' ? lodPrune : (lodPrune?.pruned ?? lodPrune?.removed ?? 0);
    if (lodDropped > 0) rawPruned += lodDropped;
  }

  const handle = finish(id, g, ctx, {
    ...extra,
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: afterCount,
    forbidStaticWater: true,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = afterCount;
    handle.object3D.userData.forbidStaticWater = true;
  }
  return handle;
}
