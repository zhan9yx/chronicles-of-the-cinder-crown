/**
 * @file src/content/packs/props_civic/civic_street_benches_planters_and_arches/streetCraftHelpers.js
 * Shared pure-JS 0.025m micro-voxel craft helpers, canonical palettes, and
 * structural street-furniture primitives for `pack_civic_street_benches_planters_and_arches`.
 *
 * Enforces:
 *   - Zero Three.js imports
 *   - Strictly canonical semantic materials from semantic_material_table.json
 *   - drawCalls <= 12 per asset
 *   - RGB channels capped <= 0xf0 (240) to prevent vertex shade overflow
 *   - Orthogonal face-tangent paint() presets only
 *   - Even-aligned 6-connected primitives surviving step=2 LOD1 downsampling
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_STREET_MATERIALS = Object.freeze(new Set([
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

export function shadeHex(hex, mul) {
  const r = clamp(Math.round(((hex >> 16) & 255) * mul), 6, 240);
  const g = clamp(Math.round(((hex >> 8) & 255) * mul), 6, 240);
  const b = clamp(Math.round((hex & 255) * mul), 6, 240);
  return (r << 16) | (g << 8) | b;
}

export function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = clamp(Math.round(ar + (br - ar) * k), 0, 240);
  const g = clamp(Math.round(ag + (bg - ag) * k), 0, 240);
  const bl = clamp(Math.round(ab + (bb - ab) * k), 0, 240);
  return (r << 16) | (g << 8) | bl;
}

export function hash2(x, z, seed = 53) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 79) {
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

export function makeStreetGrid(dimX, dimY, dimZ, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_STREET_MATERIALS.has(key)) {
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
 * ('ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch', 'metal', 'silk', 'fur', 'feather', 'scale', 'glaze')
 * plus smooth deterministic hash/radial painters for soil, sand, foliage, and glowing cores.
 * Every RGB channel is capped <= 0xf0 (240).
 */
export function makeStreetPalettes() {
  return {
    // Morningstar cream-limestone, dark oak, terracotta, crimson/blush roses
    limeXY: paint('ashlar', 0xd8ceb8, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.05 }),
    limeZY: paint('ashlar', 0xcbc0a8, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.05 }),
    limeXZ: paint('ashlar', 0xe0d6c2, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.05 }),
    limeBase: paint('ashlar', 0xa89f8b, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),
    limeCarve: paint('ashlar', 0xc2b69e, { plane: 'xy', courseH: 3, blockW: 6, mortar: false, variance: 0.05 }),

    darkOakXY: paint('timber', 0x52321e, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    darkOakZY: paint('timber', 0x462a19, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.07 }),
    darkOakXZ: paint('timber', 0x623c24, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.07 }),
    darkOakHi: paint('timber', 0x764a2d, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.06 }),
    darkOakDeep: paint('timber', 0x362013, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),

    terraXY: paint('tile', 0xb65d3a, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.07 }),
    terraRim: paint('tile', 0xca734e, { plane: 'xz', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    terraShade: paint('tile', 0x8a4026, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.07 }),
    terraDesert: paint('tile', 0xc46b3c, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    terraDesertHi: paint('tile', 0xd68452, { plane: 'xz', courseH: 4, blockW: 6, mortar: false, variance: 0.05 }),
    terraDesertDeep: paint('tile', 0x924724, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),

    // Silverwoods pale birch, moss flagstones, woodland roses, jade firefly buds
    birchXY: (x, y, z) => {
      const band = Math.floor(y / 6);
      const lenticel = hash2(Math.floor(x / 2) * 3 + Math.floor(z / 2), band, 211);
      if (lenticel > 0.84) return 0x4b443e;
      if (lenticel > 0.72) return 0x9e9588;
      return hash3(Math.floor(x / 2), band, Math.floor(z / 2), 223) > 0.45 ? 0xdcd6c8 : 0xccc5b6;
    },
    birchZY: (x, y, z) => {
      const band = Math.floor(y / 6);
      const lenticel = hash2(Math.floor(z / 2) * 3 + Math.floor(x / 2), band, 229);
      if (lenticel > 0.85) return 0x463f39;
      if (lenticel > 0.73) return 0x968d80;
      return hash3(Math.floor(x / 2), band, Math.floor(z / 2), 233) > 0.45 ? 0xd4cec0 : 0xc2bab0;
    },
    birchSeatXY: paint('timber', 0xa68964, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    birchSeatXZ: paint('timber', 0xb69a74, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.07 }),
    birchSeatDark: paint('timber', 0x7b6346, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 }),
    gardenStoneXZ: paint('ashlar', 0x7e8378, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    gardenStoneXY: paint('ashlar', 0x6c7266, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 }),

    // Copperanvil basalt, bonsai bark, bronze & forged iron
    basaltXY: paint('ashlar', 0x3a404a, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    basaltZY: paint('ashlar', 0x313640, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.08 }),
    basaltXZ: paint('ashlar', 0x484f5c, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    basaltLight: paint('ashlar', 0x5c6472, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    basaltDeep: paint('ashlar', 0x262a32, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    bonsaiBark: paint('timber', 0x6b4530, { plane: 'xy', plankW: 2, plankLen: 8, variance: 0.09 }),
    bonsaiBarkDark: paint('timber', 0x4a2e1e, { plane: 'xy', plankW: 2, plankLen: 8, variance: 0.08 }),

    // Sunspire desert sandstone, turquoise/gold/cobalt zellige glazed tile, citrus
    sandstoneXY: paint('ashlar', 0xd6bd92, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),
    sandstoneXZ: paint('ashlar', 0xe0ca9e, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.05 }),
    sandstoneBase: paint('ashlar', 0xb6996e, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),
    citrusBark: paint('timber', 0x6e5136, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.08 }),
    desertSand: (x, y, z) => {
      const h = hash3(Math.floor(x / 2), y, Math.floor(z / 2), 317);
      return h > 0.72 ? 0xd0b07a : (h > 0.35 ? 0xbe9d66 : 0xa68550);
    },
    zelligeTurquoise: paint('glaze', 0x1b8f94, { variance: 0.06 }),
    zelligeTurqBright: paint('glaze', 0x2bb0b0, { variance: 0.05 }),
    zelligeCobalt: paint('glaze', 0x1c4a86, { variance: 0.06 }),
    zelligeIvory: paint('glaze', 0xe6deca, { variance: 0.04 }),
    zelligeGold: paint('glaze', 0xd8a230, { variance: 0.05 }),
    saffronSilk: paint('silk', 0xcc8c24, { variance: 0.06 }),
    saffronDeep: paint('silk', 0x9e342c, { variance: 0.06 }),

    // Greyharbor weathered granite, mahogany, hemp rope, life-ring canvas
    graniteXY: paint('ashlar', 0x686c70, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    graniteXZ: paint('ashlar', 0x7a7e82, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    graniteDark: paint('ashlar', 0x4c5054, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 }),
    mahogXY: paint('timber', 0x6c2e20, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    mahogZY: paint('timber', 0x5c261a, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.07 }),
    mahogXZ: paint('timber', 0x7e3826, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.07 }),
    mahogHi: paint('timber', 0x924632, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.06 }),
    mahogDeep: paint('timber', 0x421c12, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),
    hempRope: paint('thatch', 0xba965c, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.08 }),
    hempRopeDark: paint('thatch', 0x86683a, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.08 }),
    buoyCrimson: paint('silk', 0xc22e28, { variance: 0.05 }),
    buoyCream: paint('silk', 0xe6dfd0, { variance: 0.04 }),

    // Endgrain cuts
    endgrainOak: paint('endgrain', 0x8c5e36, { variance: 0.07 }),
    endgrainBirch: paint('endgrain', 0xc6ae88, { variance: 0.06 }),
    endgrainMahog: paint('endgrain', 0x9a5438, { variance: 0.07 }),

    // Metals
    darkIron: paint('metal', 0x2a2f38, { variance: 0.07 }),
    darkIronHi: paint('metal', 0x525c6c, { variance: 0.06 }),
    steelLink: paint('metal', 0x6c7786, { variance: 0.06 }),
    ironVoid: paint('metal', 0x1b1f26, { variance: 0.05 }),
    bronze: paint('metal', 0xa86e34, { variance: 0.07 }),
    bronzeBright: paint('metal', 0xd0944c, { variance: 0.06 }),
    bronzeDark: paint('metal', 0x68421e, { variance: 0.07 }),
    bronzePatina: paint('metal', 0x507d6d, { variance: 0.08 }),
    brass: paint('metal', 0xd0a236, { variance: 0.06 }),
    brassBright: paint('metal', 0xe8c450, { variance: 0.05 }),
    brassDark: paint('metal', 0x88621e, { variance: 0.06 }),
    tarnishedBrass: paint('metal', 0xa68432, { variance: 0.07 }),
    tarnishedBrassHi: paint('metal', 0xd2b048, { variance: 0.06 }),
    tarnishedBrassDark: paint('metal', 0x68521e, { variance: 0.07 }),

    // Potting loam & stone soil
    richSoil: (x, y, z) => {
      const h = hash3(Math.floor(x / 2), y, Math.floor(z / 2), 401);
      return h > 0.72 ? 0x4a3322 : (h > 0.35 ? 0x382518 : 0x281a10);
    },

    // Foliage, roses, pine needles, citrus leaves & fruits (organic clumping, RGB <= 240)
    leafDeep: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 419) > 0.5 ? 0x264e24 : 0x1d3e1c),
    leafMid: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 431) > 0.5 ? 0x3b7430 : 0x2f5f26),
    leafBright: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 443) > 0.5 ? 0x569640 : 0x468034),
    mossVelvet: (x, y, z) => {
      const v = Math.sin(x * 0.42 + z * 0.36) * 0.5 + hash3(Math.floor(x / 2), y, Math.floor(z / 2), 461);
      return v > 0.85 ? 0x5e8c3c : (v > 0.45 ? 0x436d2d : 0x2f5222);
    },
    pineDeep: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 479) > 0.5 ? 0x1f432c : 0x173221),
    pineMid: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 487) > 0.5 ? 0x2d5e3a : 0x254f30),
    pineFrost: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 499) > 0.5 ? 0x4e7c58 : 0x3c6b48),
    citrusLeaf: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 509) > 0.5 ? 0x2f6c28 : 0x245620),
    citrusLeafHi: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 521) > 0.5 ? 0x4e9638 : 0x3d822e),
    citrusOrange: (x, y, z) => (hash3(x, y, z, 541) > 0.55 ? 0xf08c24 : 0xd86b18),
    citrusBlossom: (x, y, z) => (hash3(x, y, z, 547) > 0.5 ? 0xeee6d4 : 0xdccfae),

    roseCrimson: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 563) > 0.5 ? 0xc22a40 : 0x9c1c30),
    roseBlush: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 571) > 0.5 ? 0xe68da6 : 0xd06c8a),
    roseWhite: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 577) > 0.5 ? 0xebe6dc : 0xd8d0c4),
    roseGoldHeart: (x, y, z) => (hash3(x, y, z, 587) > 0.5 ? 0xe6bc42 : 0xd0a230),

    // Glass glazing (subtle clear-tinted panes)
    amberGlass: (x, y, z) => (hash2(x, y + z, 601) > 0.5 ? 0xe0bc6e : 0xc09042),
    seaGlass: (x, y, z) => (hash2(x, y + z, 607) > 0.5 ? 0x86c8d2 : 0x5ca2ae),
    dewGlass: (x, y, z) => (hash2(x, y + z, 613) > 0.5 ? 0x9ee0be : 0x6ec098),

    // Smooth emissive rune cores (all RGB channels <= 0xf0)
    amberGlowCore: (x, y, z) => {
      const wave = Math.sin(y * 0.55 + x * 0.3) * 0.5 + 0.5;
      return wave > 0.55 ? 0xf0da78 : (wave > 0.25 ? 0xf0b844 : 0xe49228);
    },
    amberFlameOuter: (x, y, z) => {
      const wave = Math.sin(y * 0.7 - z * 0.4) * 0.5 + 0.5;
      return wave > 0.5 ? 0xee962a : 0xd46a1c;
    },
    jadeFireflyGlow: (x, y, z) => {
      const wave = Math.sin(x * 0.5 + y * 0.6 + z * 0.4) * 0.5 + 0.5;
      return wave > 0.5 ? 0xaaf0c6 : 0x5ce09e;
    },
    lanternGoldGlow: (x, y, z) => {
      const wave = Math.sin(y * 0.5 + z * 0.4) * 0.5 + 0.5;
      return wave > 0.5 ? 0xf0e49c : 0xf0c250;
    },
    seaBeaconGlow: (x, y, z) => {
      const wave = Math.sin(y * 0.55 + x * 0.35) * 0.5 + 0.5;
      return wave > 0.5 ? 0xf0e4a2 : 0xb2e2d4;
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
 * 0.00% drift across step=2 LOD1 pooling.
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

/**
 * Even-aligned 6-connected catenary chain swag with alternating dark/highlight
 * link blocks so draped harbor chains read crisply at both LOD0 and LOD1.
 */
export function drawEvenCatenaryChain(g, p0, p1, sagVoxels, colA, colB, matKey = 'iron', steps = 32) {
  let prev = null;
  let linkIdx = 0;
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
        stampEven2(g, px, py, pz, (linkIdx & 1) === 0 ? colA : colB, matKey);
        linkIdx += 1;
      }
    } else {
      stampEven2(g, cur[0], cur[1], cur[2], colA, matKey);
      linkIdx += 1;
    }
    prev = cur;
  }
}

export function drawEvenArcXY(g, cx, cy, z, radiusX, radiusY, a0, a1, colorOrFn, matKey, steps = 28) {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const a = lerp(a0, a1, t);
    pts.push([cx + Math.cos(a) * radiusX, cy + Math.sin(a) * radiusY, z]);
  }
  drawEvenTube(g, pts, colorOrFn, matKey);
}

/**
 * Even-aligned vertical hanging chain descending from yTop to yBottom.
 */
export function drawEvenChainVertical(g, cx, cz, yTop, yBottom, primaryCol, highlightCol, matKey = 'iron') {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  const hi = Math.max(Math.round(yTop), Math.round(yBottom));
  const lo = Math.min(Math.round(yTop), Math.round(yBottom));
  for (let y = hi; y >= lo; y -= 1) {
    const band = Math.floor((hi - y) / 2) % 2 === 0;
    boxSafe(g, bx, y, bz, bx + 1, y, bz + 1, band ? primaryCol : highlightCol, matKey);
  }
}

/**
 * Even-aligned octagonal horizontal slab (survives step=2 pooling cleanly).
 */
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

/**
 * Even-aligned ellipsoid cluster for rose blossoms, foliage crowns, bonsai pads, and citrus fruits.
 */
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
 * Sculpted flared terracotta or glazed garden urn seated solidly on yBase..yTop.
 * Returns the inner soil top Y coordinate.
 */
export function drawFlutedGardenUrn(g, cx, yBase, cz, opts = {}) {
  const bcx = Math.floor(Math.round(cx) / 2) * 2;
  const bcz = Math.floor(Math.round(cz) / 2) * 2;
  const bodyCol = opts.bodyCol;
  const rimCol = opts.rimCol ?? bodyCol;
  const shadeCol = opts.shadeCol ?? bodyCol;
  const matKey = opts.matKey ?? 'tile';
  const soilCol = opts.soilCol;
  const hasSoil = Boolean(soilCol);

  // Stepped foot & pedestal base (yBase .. yBase+3)
  drawEvenOctagonSlab(g, bcx, yBase, yBase + 1, bcz, 6, 6, shadeCol, matKey);
  drawEvenOctagonSlab(g, bcx, yBase + 2, yBase + 3, bcz, 4, 4, bodyCol, matKey);
  // Swelling fluted urn belly (yBase+4 .. yBase+15)
  drawEvenOctagonSlab(g, bcx, yBase + 4, yBase + 7, bcz, 6, 6, shadeCol, matKey);
  drawEvenOctagonSlab(g, bcx, yBase + 8, yBase + 13, bcz, 8, 8, bodyCol, matKey);
  // Raised decorative vertical flute ribs along cardinal faces
  for (let y = yBase + 6; y <= yBase + 13; y += 2) {
    boxSafe(g, bcx - 2, y, bcz - 8, bcx + 3, y + 1, bcz - 7, rimCol, matKey);
    boxSafe(g, bcx - 2, y, bcz + 8, bcx + 3, y + 1, bcz + 9, rimCol, matKey);
    boxSafe(g, bcx - 8, y, bcz - 2, bcx - 7, y + 1, bcz + 3, rimCol, matKey);
    boxSafe(g, bcx + 8, y, bcz - 2, bcx + 9, y + 1, bcz + 3, rimCol, matKey);
  }
  // Rolled flared terracotta rim lip (yBase+14 .. yBase+17)
  drawEvenOctagonSlab(g, bcx, yBase + 14, yBase + 15, bcz, 8, 8, shadeCol, matKey);
  drawEvenOctagonSlab(g, bcx, yBase + 16, yBase + 17, bcz, 9, 9, rimCol, matKey);
  // Hollow soil bed recessed cleanly inside lip
  clearBoxSafe(g, bcx - 4, yBase + 16, bcz - 4, bcx + 5, yBase + 17, bcz + 5);
  if (hasSoil) {
    drawEvenOctagonSlab(g, bcx, yBase + 14, yBase + 15, bcz, 5, 5, soilCol, 'soil');
  }
  return yBase + 15;
}

/**
 * Reusable 6-connected promenade lantern with even-aligned emissive_rune core,
 * stepped rain hood, corner mullions, and crisp glass corner beads.
 */
export function drawPromenadeLantern(g, cx, yTop, cz, opts = {}) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  const byTop = Math.floor(Math.round(yTop) / 2) * 2;
  const coreH = opts.coreH ?? 8;
  const half = opts.half ?? 2;
  const frameCol = opts.frameCol;
  const frameHi = opts.frameHi ?? frameCol;
  const frameMat = opts.frameMat ?? 'iron';
  const accentCol = opts.accentCol ?? frameHi;
  const accentMat = opts.accentMat ?? 'brass';
  const glowCol = opts.glowCol;
  const glassCol = opts.glassCol;

  // Hanging lug welded directly to chain/bracket at byTop
  boxSafe(g, bx, byTop - 1, bz, bx + 1, byTop + 1, bz + 1, accentCol, accentMat);
  // Stepped pagoda rain hood sloping down
  const hoodBaseY = byTop - 4;
  boxSafe(g, bx - 2, byTop - 2, bz - 2, bx + 3, byTop - 1, bz + 3, frameHi, frameMat);
  boxSafe(g, bx - 4, hoodBaseY, bz - 4, bx + 5, hoodBaseY + 1, bz + 5, frameCol, frameMat);

  // Even-aligned luminous chamber (leaves all 4 faces open & bright!)
  const coreTopY = hoodBaseY - 1;
  const coreBotY = hoodBaseY - coreH;
  boxSafe(g, bx - half, coreBotY, bz - half, bx + half + 1, coreTopY, bz + half + 1, glowCol, 'emissive_rune');

  // Diagonal outer frame mullions
  const ox0 = bx - half - 2;
  const ox1 = bx + half + 2;
  const oz0 = bz - half - 2;
  const oz1 = bz + half + 2;
  for (const sx of [ox0, ox1]) {
    for (const sz of [oz0, oz1]) {
      boxSafe(g, sx, coreBotY, sz, sx + 1, hoodBaseY - 1, sz + 1, frameCol, frameMat);
    }
  }
  if (glassCol) {
    for (const sx of [bx - half, bx + half + 1]) {
      for (const sz of [bz - half, bz + half + 1]) {
        boxSafe(g, sx, coreTopY - 1, sz, sx, coreTopY, sz, glassCol, 'glass');
        boxSafe(g, sx, coreBotY, sz, sx, coreBotY + 1, sz, glassCol, 'glass');
      }
    }
  }

  // Bottom lantern pan & finial
  const panTopY = coreBotY - 1;
  boxSafe(g, bx - 4, panTopY - 1, bz - 4, bx + 5, panTopY, bz + 5, frameCol, frameMat);
  boxSafe(g, bx - 2, panTopY - 3, bz - 2, bx + 3, panTopY - 2, bz + 3, frameHi, frameMat);
  boxSafe(g, bx, panTopY - 5, bz, bx + 1, panTopY - 4, bz + 1, accentCol, accentMat);
  return panTopY - 5;
}

/**
 * Shared finalizer: enforces policy:'ground' floating-voxel pruning at active LOD
 * and records exact stats so tests verify rawPruned === 0 at LOD0 and LOD1.
 */
export function finishStreetProp(id, g, ctx = {}, extra = {}) {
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
