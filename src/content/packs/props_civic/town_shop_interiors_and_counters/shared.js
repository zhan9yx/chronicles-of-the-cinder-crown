/**
 * @file src/content/packs/props_civic/town_shop_interiors_and_counters/shared.js
 * Pure-JS micro-voxel craft helpers and retail palettes for
 * `pack_town_shop_interiors_and_counters` (vs = 0.025m, zero Three.js imports).
 *
 * Strictly canonical semantic materials, zero untagged fallbacks, zero static fluids,
 * only approved paint() kinds ('ashlar' | 'plaster' | 'timber' | 'endgrain' | 'tile' |
 * 'thatch' | 'metal' | 'silk' | 'fur' | 'feather' | 'scale' | 'glaze'), RGB channels <= 0xf0,
 * and even-aligned 2x2x2-friendly stampers so LOD0 and LOD1 match cleanly at minY === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_SHOP_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'feather',
  'scale',
  'glass',
  'emissive_rune',
  'glaze',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 73) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 131) {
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

export function makeShopGrid(dimX, dimY, dimZ, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_town_shop_interiors_and_counters`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_SHOP_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_town_shop_interiors_and_counters`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: cleanKeys,
  });
}

/**
 * Living-town merchant interior palettes with every RGB channel capped <= 0xf0 (240).
 * paint() receives strictly approved surface kinds.
 */
export function makeShopPalettes() {
  return {
    // --- Woods: Warm Bakery Oak, Varnished Elm, Antiquarian Mahogany, Dark Jeweler Walnut, Frontier Spruce ---
    oakXY: paint('timber', 0x9b683c, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakZY: paint('timber', 0x8b5b33, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakXZ: paint('timber', 0xa87344, { plane: 'xz', plankW: 4, plankLen: 22, grainAxis: 'x', variance: 0.07 }),
    oakTrimXY: paint('timber', 0x6f4625, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    oakTrimZY: paint('timber', 0x603c1f, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    oakTrimXZ: paint('timber', 0x684122, { plane: 'xz', plankW: 4, plankLen: 20, grainAxis: 'x', variance: 0.07 }),
    oakDarkXZ: paint('timber', 0x5c391e, { plane: 'xz', plankW: 4, plankLen: 20, grainAxis: 'x', variance: 0.07 }),

    elmXY: paint('timber', 0x9e7149, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.07 }),
    elmZY: paint('timber', 0x8d633f, { plane: 'zy', plankW: 4, plankLen: 22, variance: 0.07 }),
    elmXZ: paint('timber', 0xb28354, { plane: 'xz', plankW: 4, plankLen: 24, grainAxis: 'x', mortar: false, variance: 0.07 }),
    elmDarkXY: paint('timber', 0x6b472a, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    elmDarkZY: paint('timber', 0x5c3c23, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    elmDarkXZ: paint('timber', 0x634025, { plane: 'xz', plankW: 4, plankLen: 20, grainAxis: 'x', variance: 0.07 }),
    yardstickWood: paint('timber', 0xd6b57c, { plane: 'xz', plankW: 2, plankLen: 16, mortar: false, variance: 0.04 }),

    mahogXY: paint('timber', 0x5c2420, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    mahogZY: paint('timber', 0x4f1e1b, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    mahogXZ: paint('timber', 0x6b2c26, { plane: 'xz', plankW: 4, plankLen: 22, grainAxis: 'x', variance: 0.07 }),
    mahogDarkXY: paint('timber', 0x3b1615, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    mahogDarkZY: paint('timber', 0x311211, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    mahogDarkXZ: paint('timber', 0x3d1715, { plane: 'xz', plankW: 4, plankLen: 20, grainAxis: 'x', variance: 0.07 }),

    walnutXY: paint('timber', 0x4c2d1e, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    walnutZY: paint('timber', 0x402518, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    walnutXZ: paint('timber', 0x5a3523, { plane: 'xz', plankW: 4, plankLen: 22, grainAxis: 'x', mortar: false, variance: 0.07 }),
    walnutDarkXY: paint('timber', 0x301b12, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.06 }),
    walnutDarkZY: paint('timber', 0x26150e, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.06 }),
    walnutDarkXZ: paint('timber', 0x331c13, { plane: 'xz', plankW: 4, plankLen: 20, grainAxis: 'x', variance: 0.06 }),

    spruceXY: paint('timber', 0x8d6944, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.09 }),
    spruceZY: paint('timber', 0x7d5c3b, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.09 }),
    spruceXZ: paint('timber', 0x9b754c, { plane: 'xz', plankW: 4, plankLen: 20, grainAxis: 'x', variance: 0.08 }),
    spruceDarkXY: paint('timber', 0x62452a, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 }),
    spruceDarkZY: paint('timber', 0x543a23, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.08 }),
    spruceDarkXZ: paint('timber', 0x6d4e30, { plane: 'xz', plankW: 4, plankLen: 18, grainAxis: 'x', variance: 0.08 }),

    endgrainWarm: paint('endgrain', 0xc29258, { variance: 0.07 }),
    endgrainDark: paint('endgrain', 0x7c4e2c, { variance: 0.07 }),

    // --- Metals: Burnished Brass, Gold Jewelry, Forged Iron, Brushed Steel ---
    brass: paint('metal', 0xd1a238, { variance: 0.06 }),
    brassBright: paint('metal', 0xe8c45c, { variance: 0.05 }),
    brassDark: paint('metal', 0x946a22, { variance: 0.07 }),
    iron: paint('metal', 0x353941, { variance: 0.07 }),
    ironDark: paint('metal', 0x22252b, { variance: 0.06 }),
    steel: paint('metal', 0xacb5bf, { variance: 0.05 }),
    steelBright: paint('metal', 0xcfd6de, { variance: 0.04 }),

    // --- Bakery Craft: Golden Crust, Braids, Glazes, Berry Tarts, Tiles, Wicker ---
    breadCrust: paint('timber', 0xcf8e3b, { plane: 'xz', plankW: 3, plankLen: 8, mortar: false, variance: 0.09 }),
    breadDark: paint('timber', 0xa66320, { plane: 'xz', plankW: 3, plankLen: 8, mortar: false, variance: 0.09 }),
    breadPale: paint('plaster', 0xe6c382, { plane: 'xz', variance: 0.05 }),
    breadBraid: (x, y, z) => (((x + z) & 2) === 0 ? 0xd99b44 : 0xb36f28),
    bunGlaze: paint('glaze', 0xc97b32, { variance: 0.06 }),
    icingCream: paint('glaze', 0xeae0cc, { variance: 0.04 }),
    berryRed: paint('glaze', 0xa81f2c, { variance: 0.06 }),
    berryRedBright: paint('glaze', 0xcc3340, { variance: 0.05 }),
    berryBlue: paint('glaze', 0x2c3c86, { variance: 0.06 }),
    tartCustard: paint('glaze', 0xe2bc62, { variance: 0.04 }),
    bakerTileCream: paint('tile', 0xe4d9c4, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.05 }),
    bakerTileWarm: paint('tile', 0xc06844, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.06 }),
    wickerWeave: (x, y, z) => (((Math.floor(x / 2) + Math.floor(y / 2) + Math.floor(z / 2)) & 1) === 0 ? 0xb88648 : 0x8f622c),
    wickerRim: paint('thatch', 0x7d5324, { plane: 'xz', courseH: 2, blockW: 4, variance: 0.07 }),
    flourWhite: paint('plaster', 0xe8e0cf, { plane: 'xz', variance: 0.04 }),
    ceramicCream: paint('glaze', 0xe2d6be, { variance: 0.04 }),
    ceramicCobalt: paint('glaze', 0x3b5f8a, { variance: 0.05 }),
    ceramicBrown: paint('glaze', 0x6f452c, { variance: 0.05 }),

    // --- Tailor Silks, Velvet Form, Linen & Notions ---
    silkEmerald: paint('silk', 0x1b6e4c, { variance: 0.07 }),
    silkEmeraldLight: paint('silk', 0x2b9266, { variance: 0.06 }),
    silkEmeraldDark: paint('silk', 0x104932, { variance: 0.06 }),
    silkIndigo: paint('silk', 0x28367c, { variance: 0.07 }),
    silkIndigoLight: paint('silk', 0x3c4fa6, { variance: 0.06 }),
    silkIndigoDark: paint('silk', 0x192356, { variance: 0.06 }),
    silkCrimson: paint('silk', 0x9c2032, { variance: 0.07 }),
    silkCrimsonLight: paint('silk', 0xc23446, { variance: 0.06 }),
    silkCrimsonDark: paint('silk', 0x6a1420, { variance: 0.06 }),
    silkGold: paint('silk', 0xd6a640, { variance: 0.05 }),
    silkPlum: paint('silk', 0x5d2d6a, { variance: 0.07 }),
    silkTeal: paint('silk', 0x1f6b78, { variance: 0.07 }),
    silkIvory: paint('silk', 0xe2d8c4, { variance: 0.04 }),
    linenNatural: paint('silk', 0xd8cbb2, { variance: 0.05 }),
    velvetIndigo: paint('silk', 0x1e2556, { variance: 0.06 }),
    velvetIndigoDeep: paint('silk', 0x14193c, { variance: 0.05 }),
    velvetIndigoLight: paint('silk', 0x313c7d, { variance: 0.05 }),
    velvetCrimson: paint('silk', 0x7b1a28, { variance: 0.06 }),
    velvetEmerald: paint('silk', 0x1a543c, { variance: 0.06 }),

    // --- Bookshop Leather Bindings, Parchment, Wax Seals & Celestial Globe ---
    bookCrimson: paint('silk', 0x8a2422, { variance: 0.07 }),
    bookCobalt: paint('silk', 0x244684, { variance: 0.07 }),
    bookEmerald: paint('silk', 0x225c3c, { variance: 0.07 }),
    bookOchre: paint('silk', 0xb07628, { variance: 0.07 }),
    bookPlum: paint('silk', 0x5a2858, { variance: 0.07 }),
    bookRusset: paint('silk', 0x6d3622, { variance: 0.07 }),
    bookSlate: paint('silk', 0x364858, { variance: 0.07 }),
    parchment: paint('plaster', 0xe4d6b4, { plane: 'xy', variance: 0.04 }),
    parchmentWarm: paint('plaster', 0xd8c294, { plane: 'xy', variance: 0.05 }),
    parchmentTop: paint('plaster', 0xe4d8b8, { plane: 'xz', variance: 0.04 }),
    parchmentInk: paint('plaster', 0x34281c, { plane: 'xy', variance: 0.03 }),
    parchmentRedInk: paint('plaster', 0xa22822, { plane: 'xy', variance: 0.04 }),
    parchmentBlueInk: paint('plaster', 0x2856a2, { plane: 'xy', variance: 0.04 }),
    waxCrimson: paint('glaze', 0xaa2028, { variance: 0.05 }),
    waxCerulean: paint('glaze', 0x266ea8, { variance: 0.05 }),
    globeOcean: paint('glaze', 0x22527e, { variance: 0.06 }),
    globeLand: paint('plaster', 0xc9ab6e, { plane: 'xy', variance: 0.06 }),
    globeRing: paint('metal', 0xdeb64a, { variance: 0.04 }),

    // --- Jeweler Gemstones (vivid glossy glaze!) ---
    gemRuby: paint('glaze', 0xc41e32, { variance: 0.06 }),
    gemRubyBright: paint('glaze', 0xe63c50, { variance: 0.04 }),
    gemEmerald: paint('glaze', 0x1ba056, { variance: 0.06 }),
    gemEmeraldBright: paint('glaze', 0x3ad078, { variance: 0.04 }),
    gemSapphire: paint('glaze', 0x2452cc, { variance: 0.06 }),
    gemSapphireBright: paint('glaze', 0x4b80ee, { variance: 0.04 }),
    gemDiamond: paint('glaze', 0xdbe6f0, { variance: 0.04 }),

    // --- General Store Burlap, Grain, Hemp Rope & Flannel ---
    burlap: paint('thatch', 0xa68a5e, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    burlapDark: paint('thatch', 0x806642, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.08 }),
    grainOat: paint('plaster', 0xd8be78, { plane: 'xz', variance: 0.07 }),
    ropeHemp: paint('thatch', 0xbc9b64, { plane: 'xz', courseH: 2, blockW: 4, variance: 0.08 }),
    ropeHempDark: paint('thatch', 0x927446, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.08 }),
    flannelRed: paint('silk', 0x8e2c26, { variance: 0.07 }),
    flannelPlaid: (x, y, z) => ((((x & 2) === 0) !== ((z & 2) === 0)) ? 0x9a2c24 : 0xd2c0a4),
    flannelBlue: paint('silk', 0x2c4868, { variance: 0.07 }),
    tinCanister: paint('metal', 0x86929e, { variance: 0.06 }),

    // --- Glass Accents & Emissive Lamp Cores (warm amber + arcane cerulean, RGB <= 0xf0) ---
    glassWarm: (x, y, z) => (hash3(x, y, z, 41) > 0.45 ? 0xe6d6a2 : 0xdcc480),
    glassClear: (x, y, z) => (hash3(x, y, z, 59) > 0.50 ? 0xc8dce6 : 0xb4ceda),
    glassCerulean: (x, y, z) => (hash3(x, y, z, 67) > 0.45 ? 0x98d6e8 : 0x72bdd6),

    warmLampCore: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xf0dc88 : 0xf0b844),
    warmLampTip: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xf0e8a8 : 0xf0d270),
    jewelLampCore: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xf0e092 : 0xeec04e),
    ceruleanCore: (x, y, z) => (((x + y + z) & 1) === 0 ? 0x92eaf0 : 0x4cc4ec),
    ceruleanTip: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xc4f0f0 : 0x6cdaf0),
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

export function drawDisc(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.16) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawOctDisc(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  const diag = r * 1.4142;
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.abs(dx) <= r + 0.15 && Math.abs(dz) <= r + 0.15 && Math.abs(dx) + Math.abs(dz) <= diag + 0.25) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawCylinder(g, cx, y0, y1, cz, r0, r1, colorOrFn, matKey) {
  const iy0 = Math.round(y0);
  const iy1 = Math.round(y1);
  const span = Math.max(1, iy1 - iy0);
  for (let y = iy0; y <= iy1; y += 1) {
    const t = (y - iy0) / span;
    drawDisc(g, cx, y, cz, lerp(r0, r1, t), colorOrFn, matKey);
  }
}

export function drawCylinderX(g, x0, x1, cy, cz, r, colorOrFn, matKey) {
  const ix0 = Math.round(Math.min(x0, x1));
  const ix1 = Math.round(Math.max(x0, x1));
  const ir = Math.ceil(r + 0.5);
  for (let x = ix0; x <= ix1; x += 1) {
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dy, dz) <= r + 0.16) {
          setSafe(g, x, cy + dy, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

export function drawEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, matKey) {
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const d = (dx * dx) / Math.max(0.01, rx * rx) +
          (dy * dy) / Math.max(0.01, ry * ry) +
          (dz * dz) / Math.max(0.01, rz * rz);
        if (d <= 1.04) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

/**
 * Even-aligned 2x2x2 block stamper guaranteeing step=2 LOD1 survival
 * with 100% 6-connected continuity.
 */
export function stampEven2(g, x, y, z, colorOrFn, matKey) {
  const bx = Math.floor(Math.round(x) / 2) * 2;
  const by = Math.floor(Math.round(y) / 2) * 2;
  const bz = Math.floor(Math.round(z) / 2) * 2;
  boxSafe(g, bx, by, bz, bx + 1, by + 1, bz + 1, colorOrFn, matKey);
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
 * Even-aligned hanging hooded brass shop lamp suspended from `yHangTop`.
 * Supports warm amber pastry/jewel lamps and cool cerulean arcane scholar lamps.
 */
export function drawHangingShopLamp(g, cx, yHangTop, cz, chainLen, P, opts = {}) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  const capTop = Math.floor((yHangTop - chainLen) / 2) * 2;
  const rodMat = opts.rodMat || 'brass';
  const rodCol = opts.rodCol || P.brassDark;
  const glassCol = opts.cerulean ? P.glassCerulean : P.glassWarm;
  const coreCol = opts.cerulean ? P.ceruleanCore : P.warmLampCore;
  const tipCol = opts.cerulean ? P.ceruleanTip : P.warmLampTip;
  const frameCol = opts.ironFrame ? P.ironDark : P.brassDark;
  const frameMat = opts.ironFrame ? 'iron' : 'brass';

  // Solid even-aligned suspension rod down from overhead crossbar
  boxSafe(g, bx, capTop + 2, bz, bx + 1, yHangTop, bz + 1, rodCol, rodMat);
  // Flared weather cap dome (8x8 stepped to 6x6)
  boxSafe(g, bx - 2, capTop, bz - 2, bx + 3, capTop + 1, bz + 3, P.brassDark, 'brass');
  boxSafe(g, bx - 3, capTop - 2, bz - 3, bx + 4, capTop - 1, bz + 4, P.brass, 'brass');
  // Lamp glazing housing (6x6, 6 vox tall)
  const yBot = capTop - 8;
  boxSafe(g, bx - 2, yBot, bz - 2, bx + 3, capTop - 3, bz + 3, glassCol, 'glass');
  // Radiant emissive core exposed flush on all 4 cardinal window faces
  boxSafe(g, bx, yBot + 1, bz - 2, bx + 1, capTop - 3, bz + 3, coreCol, 'emissive_rune');
  boxSafe(g, bx - 2, yBot + 1, bz, bx + 3, capTop - 3, bz + 1, coreCol, 'emissive_rune');
  boxSafe(g, bx, yBot + 2, bz - 2, bx + 1, capTop - 4, bz + 3, tipCol, 'emissive_rune');
  boxSafe(g, bx - 2, yBot + 2, bz, bx + 3, capTop - 4, bz + 1, tipCol, 'emissive_rune');
  // 4 crisp corner cage ribs framing panes
  for (const [ox, oz] of [[-2, -2], [3, -2], [-2, 3], [3, 3]]) {
    boxSafe(g, bx + ox, yBot, bz + oz, bx + ox, capTop - 3, bz + oz, frameCol, frameMat);
  }
  // Base saucer & finial acorn
  boxSafe(g, bx - 2, yBot - 2, bz - 2, bx + 3, yBot - 1, bz + 3, opts.ironFrame ? P.iron : P.brass, opts.ironFrame ? 'iron' : 'brass');
  boxSafe(g, bx, yBot - 4, bz, bx + 1, yBot - 3, bz + 1, P.brassBright, 'brass');
}

export function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX, minY, minZ, maxX, maxY, maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    spanX: maxX >= minX ? maxX - minX + 1 : 0,
    spanY: maxY >= minY ? maxY - minY + 1 : 0,
    spanZ: maxZ >= minZ ? maxZ - minZ + 1 : 0,
  };
}

/**
 * Convert raw voxel-space glass pane descriptors into bottom-center world meters
 * aligned 1:1 with buildCraftAssetHandle's occupied voxel bounding box.
 */
export function buildCenteredGlassPanes(occ, rawPanes) {
  const r4 = (v) => Math.round(v * 10000) / 10000;
  return Object.freeze(
    rawPanes.map((p) => Object.freeze({
      position: Object.freeze([
        r4((p.gx - occ.cx) * VOXEL_SIZE),
        r4((p.gy - occ.minY) * VOXEL_SIZE),
        r4((p.gz - occ.cz) * VOXEL_SIZE),
      ]),
      size: Object.freeze([r4(p.w * VOXEL_SIZE), r4(p.h * VOXEL_SIZE)]),
      rotation: Object.freeze((p.rotation || [0, 0, 0]).map(r4)),
      tint: p.tint ?? 0xcce2ee,
      opacity: p.opacity ?? 0.25,
    }))
  );
}

function countGridOccupied(g) {
  let count = 0;
  const cells = g.cells;
  if (cells && typeof cells.length === 'number') {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
  }
  return count;
}

/**
 * Shared finalizer: enforces policy:'ground' floating-voxel pruning at active LOD
 * and records exact metrics so tests verify rawPruned === 0 at LOD0 and LOD1.
 */
export function finishShopProp(id, g, ctx = {}, extra = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const beforeCount = countGridOccupied(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countGridOccupied(g);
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
    if (Array.isArray(extra.glassPanes)) {
      handle.object3D.userData.glassPanes = extra.glassPanes;
    }
  }
  return handle;
}
