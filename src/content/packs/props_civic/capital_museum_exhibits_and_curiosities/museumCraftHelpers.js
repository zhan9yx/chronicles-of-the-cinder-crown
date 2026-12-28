/**
 * @file src/content/packs/props_civic/capital_museum_exhibits_and_curiosities/museumCraftHelpers.js
 * Shared pure-JS 0.025m micro-voxel craft helpers, curated museum palettes, and
 * structural display-architecture primitives for `pack_capital_museum_exhibits_and_curiosities`.
 *
 * Enforces:
 *   - Zero Three.js imports
 *   - Strictly canonical semantic materials from semantic_material_table.json
 *   - drawCalls <= 12 per exhibit
 *   - RGB channels capped <= 0xf0 (240) to prevent vertex shade overflow
 *   - Valid VoxelV3SurfaceCraft.paint() presets only (orthogonal planes)
 *   - Even-aligned 6-connected primitives surviving step=2 LOD1 pooling with 0.00% drift
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_MUSEUM_MATERIALS = Object.freeze(new Set([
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

export function hash2(x, z, seed = 61) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 89) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalColor(colorOrFn, x, y, z) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
}

export function makeMuseumGrid(dimX, dimY, dimZ, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_MUSEUM_MATERIALS.has(key)) {
      throw new Error(`Non-canonical material key "${key}" rejected`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: cleanKeys,
  });
}

/**
 * Curated museum palettes built exclusively from valid VoxelV3SurfaceCraft.paint()
 * presets ('ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch', 'metal',
 * 'silk', 'fur', 'feather', 'scale', 'glaze') plus deterministic organic/mineral/glow
 * functions. Every RGB channel stays strictly <= 0xf0 (240).
 */
export function makeMuseumPalettes() {
  return {
    // --- Architectural woods & plinth timbers ---
    mahogXY: paint('timber', 0x61281d, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    mahogZY: paint('timber', 0x522118, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.07 }),
    mahogXZ: paint('timber', 0x733124, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.06 }),
    mahogHi: paint('timber', 0x893f2f, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.05 }),
    mahogDeep: paint('timber', 0x3b1710, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),

    walnutXY: paint('timber', 0x453023, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 }),
    walnutXZ: paint('timber', 0x543a2b, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.06 }),
    walnutDeep: paint('timber', 0x2c1d15, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.06 }),

    cedarXY: paint('timber', 0x8b4c2e, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 }),
    cedarZY: paint('timber', 0x773f25, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.07 }),
    cedarXZ: paint('timber', 0x9c5a37, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.06 }),
    cedarDeep: paint('timber', 0x5a2d18, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.06 }),

    teakXY: paint('timber', 0x704628, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    teakZY: paint('timber', 0x603b21, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.07 }),
    teakXZ: paint('timber', 0x835432, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.06 }),
    teakHi: paint('timber', 0x9d6b42, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.06 }),
    teakDeep: paint('timber', 0x442815, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),

    silverwoodXY: paint('timber', 0xd0cbc0, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.06 }),
    silverwoodZY: paint('timber', 0xc0bbb0, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.06 }),
    silverwoodXZ: paint('timber', 0xdad5ca, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.05 }),
    silverwoodDeep: paint('timber', 0x9a9488, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),
    bonsaiSilverBark: paint('timber', 0xa69f92, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.08 }),
    bonsaiSilverDark: paint('timber', 0x6e685d, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.08 }),

    endgrainMahog: paint('endgrain', 0x8f4935, { variance: 0.07 }),
    endgrainCedar: paint('endgrain', 0xb26c44, { variance: 0.06 }),
    endgrainTeak: paint('endgrain', 0xa26c41, { variance: 0.06 }),
    endgrainSilver: paint('endgrain', 0xc8c0b2, { variance: 0.06 }),

    // --- Gallery stones, marbles, basalt & sandstone ---
    marbleDarkXZ: paint('ashlar', 0x2c3038, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 }),
    marbleDarkXY: paint('ashlar', 0x242830, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    marbleCreamXZ: paint('ashlar', 0xdad3c4, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.05 }),
    marbleCreamXY: paint('ashlar', 0xcbc2b0, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.05 }),
    slatePlinthXZ: paint('ashlar', 0x454b54, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 }),
    slatePlinthXY: paint('ashlar', 0x393f48, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),

    basaltXY: paint('ashlar', 0x353b44, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    basaltZY: paint('ashlar', 0x2d323b, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.08 }),
    basaltXZ: paint('ashlar', 0x434a56, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    basaltLight: paint('ashlar', 0x58606d, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    basaltDeep: paint('ashlar', 0x21252d, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),

    sandstoneXY: paint('ashlar', 0xd4b98d, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),
    sandstoneXZ: paint('ashlar', 0xdec69c, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.05 }),
    sandstoneDeep: paint('ashlar', 0xaa8e62, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),

    silverStoneXZ: paint('ashlar', 0x9aa09c, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.06 }),
    silverStoneXY: paint('ashlar', 0x838a86, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    silverStoneMoss: paint('ashlar', 0x6e7d6c, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 }),
    obsidianStand: paint('ashlar', 0x1e2028, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),

    // --- Fossilized wyvern bone strata (aged ivory, ochre-tan, deep sepia shadow) ---
    fossilIvory: (x, y, z) => {
      const grain = Math.sin(x * 0.28 + y * 0.16 + z * 0.24) * 0.5 + 0.5;
      const h = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 131);
      if (grain * 0.6 + h * 0.4 > 0.62) return 0xe4d7ba;
      return h > 0.3 ? 0xd2c09c : 0xc0aa82;
    },
    fossilCreamHi: (x, y, z) => {
      const h = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 139);
      return h > 0.48 ? 0xebe0c6 : 0xdccbb0;
    },
    fossilOchre: (x, y, z) => {
      const h = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 149);
      return h > 0.5 ? 0xb89c72 : 0xa0825a;
    },
    fossilShadow: (x, y, z) => {
      const h = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 157);
      return h > 0.5 ? 0x826646 : 0x6b5236;
    },

    // --- Metals ---
    brass: paint('metal', 0xd0a236, { variance: 0.06 }),
    brassBright: paint('metal', 0xe6c34f, { variance: 0.05 }),
    brassDark: paint('metal', 0x8e6620, { variance: 0.06 }),
    royalGold: paint('metal', 0xe0b238, { variance: 0.05 }),
    royalGoldHi: paint('metal', 0xecd066, { variance: 0.04 }),
    royalGoldShade: paint('metal', 0x9e7018, { variance: 0.06 }),
    bronze: paint('metal', 0xa86c34, { variance: 0.07 }),
    bronzeBright: paint('metal', 0xcc904a, { variance: 0.06 }),
    bronzeDark: paint('metal', 0x6e431f, { variance: 0.07 }),
    verdigrisTile: paint('tile', 0x487a6a, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.07 }),
    copperTile: paint('tile', 0xb66238, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.07 }),
    gunmetal: paint('metal', 0x3b434f, { variance: 0.07 }),
    gunmetalHi: paint('metal', 0x5c6676, { variance: 0.06 }),
    darkIron: paint('metal', 0x262b33, { variance: 0.07 }),
    ironHi: paint('metal', 0x4c5564, { variance: 0.06 }),
    ironVoid: paint('metal', 0x181b22, { variance: 0.04 }),

    // --- Fabrics, velvets, canvas sails & parchment ---
    velvetCrimson: paint('silk', 0x8e1b28, { variance: 0.06 }),
    velvetCrimsonHi: paint('silk', 0xb42636, { variance: 0.05 }),
    velvetCrimsonDeep: paint('silk', 0x60101a, { variance: 0.06 }),
    pennantCrimson: paint('silk', 0xc22a2a, { variance: 0.05 }),
    bullionGold: paint('silk', 0xdca834, { variance: 0.05 }),
    sailCream: paint('plaster', 0xe2dac6, { plane: 'xy', variance: 0.04 }),
    sailShade: paint('plaster', 0xc4b99e, { plane: 'xy', variance: 0.05 }),
    parchment: paint('plaster', 0xd8c8a0, { plane: 'xz', variance: 0.05 }),
    parchmentInk: paint('plaster', 0xb8a378, { plane: 'xz', variance: 0.06 }),
    baizeEmerald: paint('silk', 0x1d5e42, { variance: 0.05 }),
    baizeDeep: paint('silk', 0x14422e, { variance: 0.05 }),

    // --- Ceramic glazes, zellige tiles, lapis, planetary orbs, crystals & glass shades ---
    lapisDeep: paint('glaze', 0x1a3878, { variance: 0.06 }),
    lapisBright: paint('glaze', 0x2654a8, { variance: 0.05 }),
    turqGlaze: paint('glaze', 0x1d9298, { variance: 0.06 }),
    turqBright: paint('glaze', 0x2fb6b8, { variance: 0.05 }),
    rubyGlaze: paint('glaze', 0xb8242e, { variance: 0.06 }),
    rubyHi: paint('glaze', 0xdc444c, { variance: 0.05 }),
    sapphireGlaze: paint('glaze', 0x1e56a8, { variance: 0.06 }),
    sapphireHi: paint('glaze', 0x3b80d4, { variance: 0.05 }),
    ivoryGlaze: paint('glaze', 0xe4dcc6, { variance: 0.04 }),
    ochreGlaze: paint('glaze', 0xc88a32, { variance: 0.06 }),
    copperGlaze: paint('glaze', 0xb85e2e, { variance: 0.06 }),
    tealGlaze: paint('glaze', 0x2b7e86, { variance: 0.06 }),
    emeraldShade: paint('glaze', 0x1c7a48, { variance: 0.05 }),
    emeraldShadeHi: paint('glaze', 0x2da662, { variance: 0.05 }),
    oceanCerulean: paint('glaze', 0x24629a, { variance: 0.05 }),
    oceanDeep: paint('glaze', 0x183f6c, { variance: 0.05 }),
    continentGreen: paint('glaze', 0x488c4a, { variance: 0.06 }),
    continentOchre: paint('glaze', 0xb89652, { variance: 0.06 }),
    amethystDeep: paint('glaze', 0x5c268a, { variance: 0.06 }),
    amethystMid: paint('glaze', 0x8644ba, { variance: 0.05 }),
    amethystHi: paint('glaze', 0xb67ee2, { variance: 0.05 }),
    emeraldCrystalDeep: paint('glaze', 0x1b6d46, { variance: 0.06 }),
    emeraldCrystalHi: paint('glaze', 0x3ec27a, { variance: 0.05 }),

    // --- Tinted clear glass accents ---
    clearGlass: (x, y, z) => (hash2(x, y + z, 307) > 0.5 ? 0xd2e4e8 : 0xb6ced6),
    amberGlass: (x, y, z) => (hash2(x, y + z, 311) > 0.5 ? 0xe0c078 : 0xc89e4e),
    jadeGlass: (x, y, z) => (hash2(x, y + z, 313) > 0.5 ? 0xa6dec6 : 0x7ac2a4),

    // --- Soil, velvet moss, bonsai foliage & elven blossoms ---
    richSoil: (x, y, z) => {
      const h = hash3(Math.floor(x / 2), y, Math.floor(z / 2), 401);
      return h > 0.7 ? 0x4c3423 : (h > 0.35 ? 0x3a2618 : 0x2a1b11);
    },
    mossDeep: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 421) > 0.5 ? 0x2a5228 : 0x1e3f1d),
    mossMid: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 433) > 0.5 ? 0x3f7538 : 0x32602c),
    mossBright: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 449) > 0.5 ? 0x5c9648 : 0x49803a),
    silverLeafDeep: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 461) > 0.5 ? 0x4d7468 : 0x3a5d52),
    silverLeafMid: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 467) > 0.5 ? 0x6ea090 : 0x588a7a),
    silverLeafHi: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 479) > 0.5 ? 0x9ec6b8 : 0x84b4a4),
    blossomRose: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 487) > 0.5 ? 0xe69eb8 : 0xd07a9c),
    blossomLilac: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 491) > 0.5 ? 0xc8a6e2 : 0xa882c8),
    blossomIvory: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 499) > 0.5 ? 0xeee6da : 0xdad0c2),

    // --- Smooth emissive_rune cores (all RGB channels <= 0xf0) ---
    amberGlow: (x, y, z) => {
      const wave = Math.sin(y * 0.5 + x * 0.3) * 0.5 + 0.5;
      return wave > 0.58 ? 0xf0e088 : (wave > 0.25 ? 0xf0b844 : 0xe49024);
    },
    sunCoreGlow: (x, y, z) => {
      const wave = Math.sin(x * 0.45 + y * 0.55 + z * 0.45) * 0.5 + 0.5;
      return wave > 0.62 ? 0xf0e89e : (wave > 0.28 ? 0xf0ba3c : 0xe47e1e);
    },
    emeraldChartGlow: (x, y, z) => {
      const wave = Math.sin(y * 0.5 + x * 0.35) * 0.5 + 0.5;
      return wave > 0.52 ? 0xb4f0cc : 0x58da9a;
    },
    jadeDewGlow: (x, y, z) => {
      const wave = Math.sin(x * 0.5 + y * 0.55 + z * 0.45) * 0.5 + 0.5;
      return wave > 0.55 ? 0xc4f0d8 : 0x4ee0a6;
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

/**
 * Strictly 6-connected orthogonal-step even-aligned tube surviving LOD1 pooling.
 * Optional brushFn lets thick bones/limbs swell or taper cleanly along the path.
 */
export function drawEvenTube(g, points, colorOrFn, matKey, radiusCells = 0) {
  const stamp = (px, py, pz) => {
    if (radiusCells <= 0) {
      stampEven2(g, px, py, pz, colorOrFn, matKey);
    } else {
      const r = Math.ceil(radiusCells / 2) * 2;
      for (let dy = -r; dy <= r; dy += 2) {
        for (let dz = -r; dz <= r; dz += 2) {
          for (let dx = -r; dx <= r; dx += 2) {
            if (dx * dx + dy * dy + dz * dz <= (radiusCells + 1.0) * (radiusCells + 1.0)) {
              stampEven2(g, px + dx, py + dy, pz + dz, colorOrFn, matKey);
            }
          }
        }
      }
    }
  };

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
        stamp(px, py, pz);
      }
    }
    stamp(cur[0], cur[1], cur[2]);
    prev = cur;
  }
}

export function drawEvenCatenaryRope(g, p0, p1, sagVoxels, colA, colB, matKey = 'silk', steps = 28) {
  let prev = null;
  let idx = 0;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const sag = 4 * t * (1 - t) * sagVoxels;
    const cur = [
      Math.floor(Math.round(lerp(p0[0], p1[0], t)) / 2) * 2,
      Math.floor(Math.round(lerp(p0[1], p1[1], t) - sag) / 2) * 2,
      Math.floor(Math.round(lerp(p0[2], p1[2], t)) / 2) * 2,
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
        stampEven2(g, px, py, pz, (idx & 1) === 0 ? colA : colB, matKey);
        idx += 1;
      }
    } else {
      stampEven2(g, cur[0], cur[1], cur[2], colA, matKey);
      idx += 1;
    }
    prev = cur;
  }
}

export function drawEvenArcXY(g, cx, cy, z, rx, ry, a0, a1, colorOrFn, matKey, steps = 28) {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = lerp(a0, a1, i / steps);
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, z]);
  }
  drawEvenTube(g, pts, colorOrFn, matKey);
}

export function drawEvenRingTilted(g, cx, cy, cz, radius, tiltXRad, tiltZRad, colorOrFn, matKey, steps = 48) {
  const cosX = Math.cos(tiltXRad);
  const sinX = Math.sin(tiltXRad);
  const cosZ = Math.cos(tiltZRad);
  const sinZ = Math.sin(tiltZRad);
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const lx = Math.cos(a) * radius;
    const ly = 0;
    const lz = Math.sin(a) * radius;
    // Rotate around X then Z
    const y1 = ly * cosX - lz * sinX;
    const z1 = ly * sinX + lz * cosX;
    const x2 = lx * cosZ - y1 * sinZ;
    const y2 = lx * sinZ + y1 * cosZ;
    pts.push([cx + x2, cy + y2, cz + z1]);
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

export function drawEvenDiscXZ(g, cx, y0, y1, cz, rx, rz, colorOrFn, matKey) {
  const bcx = Math.floor(Math.round(cx) / 2) * 2;
  const bcz = Math.floor(Math.round(cz) / 2) * 2;
  const irx = Math.ceil(rx / 2) * 2;
  const irz = Math.ceil(rz / 2) * 2;
  for (let dz = -irz; dz <= irz; dz += 2) {
    for (let dx = -irx; dx <= irx; dx += 2) {
      const d = (dx * dx) / Math.max(1, rx * rx) + (dz * dz) / Math.max(1, rz * rz);
      if (d <= 1.05) {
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
 * Grounded velvet stanchion post with stepped brass base, slender shaft, collar
 * ring, and top finial bead.
 */
export function drawVelvetStanchion(g, cx, yBase, cz, height, P) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  boxSafe(g, bx - 2, yBase, bz - 2, bx + 3, yBase + 1, bz + 3, P.brassDark, 'brass');
  boxSafe(g, bx, yBase + 2, bz, bx + 1, yBase + height - 3, bz + 1, P.brass, 'brass');
  boxSafe(g, bx - 2, yBase + height - 5, bz - 2, bx + 3, yBase + height - 4, bz + 3, P.brassBright, 'brass');
  boxSafe(g, bx, yBase + height - 3, bz, bx + 1, yBase + height - 1, bz + 1, P.brassBright, 'brass');
  return yBase + height - 5;
}

/**
 * Even-aligned glowing museum gallery pedestal lamp with solid emissive_rune
 * core so illumination survives both LOD0 and LOD1 pooling.
 */
export function drawGalleryPedestalLamp(g, cx, yBase, cz, stemH, glowCol, P, opts = {}) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  const metalCol = opts.metalCol ?? P.brass;
  const metalDark = opts.metalDark ?? P.brassDark;
  const metalMat = opts.metalMat ?? 'brass';
  const glassCol = opts.glassCol ?? P.amberGlass;

  // Stepped collar foot
  boxSafe(g, bx - 2, yBase, bz - 2, bx + 3, yBase + 1, bz + 3, metalDark, metalMat);
  // Vertical brass/iron stem
  boxSafe(g, bx, yBase + 2, bz, bx + 1, yBase + stemH + 1, bz + 1, metalCol, metalMat);
  // Cupped reflector base
  const coreY0 = yBase + stemH + 2;
  boxSafe(g, bx - 2, coreY0, bz - 2, bx + 3, coreY0 + 1, bz + 3, metalDark, metalMat);
  // Full 4x6x4 or 2x4x2 even-aligned emissive_rune core (survives LOD1 cleanly!)
  const wide = Boolean(opts.wide);
  const c0 = wide ? -2 : 0;
  const c1 = wide ? 3 : 1;
  const coreY1 = coreY0 + (wide ? 7 : 5);
  boxSafe(g, bx + c0, coreY0 + 2, bz + c0, bx + c1, coreY1, bz + c1, glowCol, 'emissive_rune');
  // Subtle glass corner glint (keeps center wide open for maximum glow)
  if (wide) {
    for (const sx of [bx - 2, bx + 3]) {
      for (const sz of [bz - 2, bz + 3]) {
        boxSafe(g, sx, coreY0 + 2, sz, sx, coreY1, sz, glassCol, 'glass');
      }
    }
    // Hooded museum lantern cap
    boxSafe(g, bx - 4, coreY1 + 1, bz - 4, bx + 5, coreY1 + 2, bz + 5, metalDark, metalMat);
    boxSafe(g, bx - 2, coreY1 + 3, bz - 2, bx + 3, coreY1 + 4, bz + 3, metalCol, metalMat);
    boxSafe(g, bx, coreY1 + 5, bz, bx + 1, coreY1 + 6, bz + 1, P.brassBright, 'brass');
  } else {
    boxSafe(g, bx - 2, coreY1 + 1, bz - 2, bx + 3, coreY1 + 2, bz + 3, metalCol, metalMat);
    boxSafe(g, bx, coreY1 + 3, bz, bx + 1, coreY1 + 4, bz + 1, P.brassBright, 'brass');
  }
  return coreY1 + (wide ? 6 : 4);
}

/**
 * Shared finalizer: enforces policy:'ground' floating-voxel pruning at active LOD
 * and records exact stats so tests verify rawPruned === 0 at LOD0, LOD1, and
 * downsampled grid1.
 */
export function finishMuseumExhibit(id, g, ctx = {}, extra = {}) {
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
    voxelSizeMeters: VOXEL_SIZE,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = afterCount;
    handle.object3D.userData.forbidStaticWater = true;
    handle.object3D.userData.voxelSizeMeters = VOXEL_SIZE;
  }
  return handle;
}
