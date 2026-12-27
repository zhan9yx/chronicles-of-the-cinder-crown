/**
 * @file src/content/packs/props_civic/guild_vaults_and_treasury_fixtures/vaultCraftHelpers.js
 * Shared pure-JS 0.025m micro-voxel craft helpers, canonical regional palettes,
 * and structural vault/treasury primitives for `pack_guild_vaults_and_treasury_fixtures`.
 *
 * Enforces:
 *   - Zero Three.js imports
 *   - Strictly canonical semantic materials from semantic_material_table.json
 *   - drawCalls <= 12 per asset
 *   - RGB channels capped <= 0xf0 (240) to prevent vertex shade overflow
 *   - Strictly valid VoxelV3SurfaceCraft.paint() presets with orthogonal planes
 *   - Even-aligned 6-connected primitives surviving step=2 LOD1 pooling
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_VAULT_MATERIALS = Object.freeze(new Set([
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

export function makeVaultGrid(dimX, dimY, dimZ, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_VAULT_MATERIALS.has(key)) {
      throw new Error(`Non-canonical material key "${key}" rejected`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: cleanKeys,
  });
}

/**
 * Curated regional treasury palettes using strictly valid VoxelV3SurfaceCraft.paint()
 * presets ('ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch', 'metal', 'silk', 'glaze')
 * plus smooth deterministic mineral/crystal/foliage painters. All RGB channels <= 0xf0.
 */
export function makeVaultPalettes() {
  return {
    // --- Morningstar Royal Ivory-Marble, Velvet, Parchment & Gilded Gold ---
    ivoryMarbleXY: (x, y, z) => {
      const vein = Math.sin(x * 0.19 + y * 0.11 + Math.sin(y * 0.08) * 1.4);
      const base = paint('ashlar', 0xe2dbcc, { plane: 'xy', courseH: 6, blockW: 10, mortar: false, variance: 0.04 })(x, y, z);
      if (vein > 0.86) return 0xb9b0a0;
      return base;
    },
    ivoryMarbleZY: (x, y, z) => {
      const vein = Math.sin(z * 0.19 + y * 0.11 + Math.sin(y * 0.08) * 1.4);
      const base = paint('ashlar', 0xd6cebe, { plane: 'zy', courseH: 6, blockD: 10, mortar: false, variance: 0.04 })(x, y, z);
      if (vein > 0.86) return 0xafa696;
      return base;
    },
    ivoryMarbleXZ: paint('ashlar', 0xe6dfd0, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.04 }),
    ivoryPlinthXY: paint('ashlar', 0xbab1a0, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.05 }),
    ivoryDarkBase: paint('ashlar', 0x7e7970, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),
    royalVelvet: paint('silk', 0x8e1928, { variance: 0.05 }),
    royalVelvetBright: paint('silk', 0xb42436, { variance: 0.05 }),
    royalVelvetDeep: paint('silk', 0x5c0f19, { variance: 0.05 }),
    parchmentCream: paint('plaster', 0xe4d6b4, { plane: 'xz', variance: 0.04 }),
    parchmentRoll: paint('plaster', 0xd9c79e, { plane: 'xy', variance: 0.04 }),
    royalTileCrimson: paint('tile', 0x942c34, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    walnutTrimXY: paint('timber', 0x4c2d1c, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),
    walnutTrimXZ: paint('timber', 0x5c3622, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.06 }),
    walnutEnd: paint('endgrain', 0x7e5232, { variance: 0.06 }),

    // --- Copperanvil Basalt, Dwarven Iron, Hammered Bronze & Mithril ---
    basaltXY: paint('ashlar', 0x383e48, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    basaltZY: paint('ashlar', 0x303640, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.07 }),
    basaltXZ: paint('ashlar', 0x444c58, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 }),
    basaltDeep: paint('ashlar', 0x242830, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    terraTile: paint('tile', 0x8f4328, { plane: 'xy', courseH: 3, blockW: 6, mortar: false, variance: 0.06 }),
    dwarfIron: paint('metal', 0x2a2f38, { variance: 0.06 }),
    dwarfIronMid: paint('metal', 0x3c4452, { variance: 0.06 }),
    dwarfIronHi: paint('metal', 0x5e697a, { variance: 0.06 }),
    dwarfIronVoid: paint('metal', 0x1a1e25, { variance: 0.05 }),
    bronzeBody: paint('metal', 0xa6692e, { variance: 0.06 }),
    bronzeBright: paint('metal', 0xd69448, { variance: 0.05 }),
    bronzeDark: paint('metal', 0x6b401c, { variance: 0.06 }),
    mithrilBright: (x, y, z) => {
      const sheen = Math.sin(x * 0.45 + y * 0.35 + z * 0.25) * 0.5 + 0.5;
      return sheen > 0.65 ? 0xd2e6f0 : (sheen > 0.3 ? 0xa6cadc : 0x7ca2b8);
    },
    mithrilEdge: paint('metal', 0x62859c, { variance: 0.05 }),
    crateOakXY: paint('timber', 0x593924, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.07 }),
    crateOakZY: paint('timber', 0x4c301e, { plane: 'zy', plankW: 4, plankLen: 14, variance: 0.07 }),
    crateOakXZ: paint('timber', 0x68432b, { plane: 'xz', plankW: 4, plankLen: 14, variance: 0.06 }),
    crateOakEnd: paint('endgrain', 0x8d613b, { variance: 0.06 }),

    // --- Sunspire Carved Cedar, Sandstone, Zellige Glaze & Gemstones ---
    sandstoneXY: paint('ashlar', 0xd4b686, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),
    sandstoneXZ: paint('ashlar', 0xdec294, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.05 }),
    sandstoneDeep: paint('ashlar', 0xab8b5c, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),
    cedarXY: paint('timber', 0x6b3a22, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 }),
    cedarZY: paint('timber', 0x5a301c, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.07 }),
    cedarXZ: paint('timber', 0x7d4428, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.06 }),
    cedarDark: paint('timber', 0x422112, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.06 }),
    cedarHi: paint('timber', 0x985634, { plane: 'xz', plankW: 3, plankLen: 12, variance: 0.06 }),
    cedarEnd: paint('endgrain', 0xa66a42, { variance: 0.06 }),
    zelligeTurquoise: paint('glaze', 0x1a8d94, { variance: 0.05 }),
    zelligeTurqBright: paint('glaze', 0x2cb8ba, { variance: 0.05 }),
    zelligeCobalt: paint('glaze', 0x1b4b8a, { variance: 0.06 }),
    zelligeIvory: paint('glaze', 0xe6dcc6, { variance: 0.04 }),
    zelligeGold: paint('glaze', 0xd8a22c, { variance: 0.05 }),
    gemRuby: paint('glaze', 0xc81e3a, { variance: 0.05 }),
    gemRubyHi: paint('glaze', 0xee5a6c, { variance: 0.04 }),
    gemSapphire: paint('glaze', 0x245ad6, { variance: 0.05 }),
    gemSapphireHi: paint('glaze', 0x689ef0, { variance: 0.04 }),
    gemEmerald: paint('glaze', 0x1aa462, { variance: 0.05 }),
    gemEmeraldHi: paint('glaze', 0x62dc98, { variance: 0.04 }),
    saffronSpice: (x, y, z) => (hash3(x, y, z, 251) > 0.5 ? 0xe69820 : 0xcc7614),
    emeraldMat: paint('silk', 0x195e48, { variance: 0.05 }),
    navyVelvet: paint('silk', 0x1b2b52, { variance: 0.05 }),
    quillWhite: paint('plaster', 0xe8e2d2, { variance: 0.04 }),
    quillTip: paint('plaster', 0xa89c86, { variance: 0.05 }),

    // --- Greyharbor Salt-Granite, Oak, Mahogany, Hemp Rope & Customs Ledgers ---
    graniteXY: paint('ashlar', 0x646a70, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    graniteXZ: paint('ashlar', 0x767c82, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 }),
    graniteDeep: paint('ashlar', 0x484e54, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.07 }),
    harborOakXY: paint('timber', 0x5c422a, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.07 }),
    harborOakZY: paint('timber', 0x4c3622, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.07 }),
    harborOakXZ: paint('timber', 0x6e5034, { plane: 'xz', plankW: 4, plankLen: 16, variance: 0.06 }),
    harborOakDark: paint('timber', 0x3b2818, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),
    harborOakEnd: paint('endgrain', 0x8e6942, { variance: 0.06 }),
    mahogXY: paint('timber', 0x6a2d1e, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 }),
    mahogXZ: paint('timber', 0x7e3826, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.06 }),
    hempRope: paint('thatch', 0xb89458, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.07 }),
    hempRopeDark: paint('thatch', 0x846638, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.07 }),
    ledgerNavy: paint('plaster', 0x203556, { variance: 0.05 }),
    ledgerOxblood: paint('plaster', 0x6a2228, { variance: 0.05 }),
    ledgerTeal: paint('plaster', 0x28565a, { variance: 0.05 }),
    waxSealRed: paint('silk', 0xc2222c, { variance: 0.04 }),

    // --- Silverwoods Living Pale Silverwood, Moss, Starlight Scrolls & Ley Crystal ---
    silverwoodXY: (x, y, z) => {
      const grain = Math.sin(x * 0.42 + y * 0.08) * 0.5 + 0.5;
      const base = paint('timber', 0xd6d1c6, { plane: 'xy', plankW: 4, plankLen: 18, mortar: false, variance: 0.05 })(x, y, z);
      if (grain > 0.88) return 0xb4afa4;
      if (grain < 0.14) return 0xe4e0d6;
      return base;
    },
    silverwoodZY: (x, y, z) => {
      const grain = Math.sin(z * 0.42 + y * 0.08) * 0.5 + 0.5;
      const base = paint('timber', 0xcac5ba, { plane: 'zy', plankW: 4, plankLen: 18, mortar: false, variance: 0.05 })(x, y, z);
      if (grain > 0.88) return 0xa8a398;
      return base;
    },
    silverwoodXZ: paint('timber', 0xddd8cd, { plane: 'xz', plankW: 4, plankLen: 16, mortar: false, variance: 0.05 }),
    silverwoodShade: paint('timber', 0x9e9a90, { plane: 'xy', plankW: 4, plankLen: 16, mortar: false, variance: 0.05 }),
    silverwoodEnd: paint('endgrain', 0xbab4a6, { variance: 0.05 }),
    elvenStoneXY: paint('ashlar', 0xc4c8c0, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.05 }),
    elvenStoneXZ: paint('ashlar', 0xd2d6ce, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.05 }),
    elvenStoneDeep: paint('ashlar', 0x8e948a, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.06 }),
    elvenLeafDeep: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 311) > 0.5 ? 0x245e3e : 0x1b4a30),
    elvenLeafMid: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 317) > 0.5 ? 0x3b8a5c : 0x2e724a),
    elvenLeafHi: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 331) > 0.5 ? 0x64b680 : 0x4ca06a),
    ribbonJade: paint('silk', 0x228e6e, { variance: 0.05 }),
    ribbonGold: paint('silk', 0xc89a2c, { variance: 0.05 }),
    crystalGlazeBase: paint('glaze', 0x1e8c8e, { variance: 0.06 }),

    // --- Shared Metals & Gold Coins ---
    goldBright: paint('metal', 0xecc84a, { variance: 0.04 }),
    goldMid: paint('metal', 0xd2a432, { variance: 0.05 }),
    goldDeep: paint('metal', 0x946b1e, { variance: 0.06 }),
    brassMid: paint('metal', 0xc49430, { variance: 0.06 }),
    brassBright: paint('metal', 0xe4bc4c, { variance: 0.05 }),
    brassDark: paint('metal', 0x7a571c, { variance: 0.06 }),
    smoothBrass: (x, y, z) => {
      const sheen = Math.sin(x * 0.35 + z * 0.35) * 0.5 + 0.5;
      return sheen > 0.65 ? 0xe0ba4c : (sheen > 0.25 ? 0xc89a34 : 0xa87d24);
    },
    smoothBrassHi: (x, y, z) => {
      const sheen = Math.sin(x * 0.4 + z * 0.25) * 0.5 + 0.5;
      return sheen > 0.5 ? 0xecd060 : 0xd4aa3c;
    },

    // --- Glass Glazing ---
    amberGlass: (x, y, z) => (hash2(x, y + z, 401) > 0.5 ? 0xe4c274 : 0xc49644),
    emeraldGlass: (x, y, z) => (hash2(x, y + z, 409) > 0.5 ? 0x76cca6 : 0x489e7c),
    crystalGlass: (x, y, z) => (hash2(x, y + z, 419) > 0.5 ? 0xaee6e4 : 0x78c6c8),

    // --- Smooth Emissive Rune Cores (all RGB channels <= 0xf0) ---
    sanctuaryGlow: (x, y, z) => {
      const wave = Math.sin(y * 0.55 + x * 0.3) * 0.5 + 0.5;
      return wave > 0.55 ? 0xf0dc7c : (wave > 0.25 ? 0xf0b844 : 0xe49228);
    },
    runelockAmber: (x, y, z) => {
      const wave = Math.sin(y * 0.6 + x * 0.35 + z * 0.25) * 0.5 + 0.5;
      return wave > 0.6 ? 0xf0e088 : (wave > 0.28 ? 0xf0a630 : 0xdc761c);
    },
    bankerLampGlow: (x, y, z) => {
      const wave = Math.sin(y * 0.5 + z * 0.4) * 0.5 + 0.5;
      return wave > 0.5 ? 0xf0e6a4 : 0xf0c04a;
    },
    harborEmeraldGlow: (x, y, z) => {
      const wave = Math.sin(y * 0.55 + x * 0.35) * 0.5 + 0.5;
      return wave > 0.55 ? 0xa8f0cf : (wave > 0.25 ? 0x4ce09f : 0x26b880);
    },
    leyCrystalGlow: (x, y, z) => {
      // Faceted vertical prism shading: deeper teal base -> vibrant jade-turquoise core -> icy seafoam apex
      const h = clamp((y - 28) / 46, 0, 1);
      const facet = ((Math.floor(x / 2) + Math.floor(z / 2)) & 1) === 0 ? 0.08 : -0.06;
      const lum = clamp(h + facet + (Math.abs(x - 34) <= 1 || Math.abs(z - 26) <= 1 ? 0.14 : 0), 0, 1);
      if (lum > 0.78) return 0xc8f0ec;
      if (lum > 0.54) return 0x6ee8d4;
      if (lum > 0.30) return 0x2ecab8;
      return 0x169492;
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

export function drawEvenChainVertical(g, cx, cz, yTop, yBottom, primaryCol, highlightCol, matKey = 'brass') {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  const hi = Math.max(Math.round(yTop), Math.round(yBottom));
  const lo = Math.min(Math.round(yTop), Math.round(yBottom));
  for (let y = hi; y >= lo; y -= 1) {
    const band = Math.floor((hi - y) / 2) % 2 === 0;
    boxSafe(g, bx, y, bz, bx + 1, y, bz + 1, band ? primaryCol : highlightCol, matKey);
  }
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
      if (nx <= 1.0 && nz <= 1.0 && nx + nz <= 1.44) {
        boxSafe(g, bcx + dx, y0, bcz + dz, bcx + dx + 1, y1, bcz + dz + 1, colorOrFn, matKey);
      }
    }
  }
}

/**
 * Even-aligned vertical XY brass/iron disc or spoked vault wheel centered at (cx, cy).
 */
export function drawEvenDiscXY(g, cx, cy, z0, z1, r, colorOrFn, matKey) {
  const bcx = Math.floor(Math.round(cx) / 2) * 2;
  const bcy = Math.floor(Math.round(cy) / 2) * 2;
  const ir = Math.ceil(r / 2) * 2;
  for (let dy = -ir; dy <= ir; dy += 2) {
    for (let dx = -ir; dx <= ir; dx += 2) {
      if (dx * dx + dy * dy <= (r + 0.6) * (r + 0.6)) {
        boxSafe(g, bcx + dx, bcy + dy, z0, bcx + dx + 1, bcy + dy + 1, z1, colorOrFn, matKey);
      }
    }
  }
}

export function drawSpokedVaultWheelXY(g, cx, cy, zFront, r, rimCol, hubCol, spokeCol, matKey = 'brass') {
  const bcx = Math.floor(Math.round(cx) / 2) * 2;
  const bcy = Math.floor(Math.round(cy) / 2) * 2;
  const ir = Math.ceil(r / 2) * 2;
  // Outer ring (6-connected)
  for (let dy = -ir; dy <= ir; dy += 2) {
    for (let dx = -ir; dx <= ir; dx += 2) {
      const dist = Math.hypot(dx, dy);
      if (dist >= r - 2.6 && dist <= r + 0.6) {
        boxSafe(g, bcx + dx, bcy + dy, zFront, bcx + dx + 1, bcy + dy + 1, zFront + 1, rimCol, matKey);
      }
    }
  }
  // 8 radial handle spokes extending slightly beyond rim as turning pegs
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const xEnd = bcx + Math.round(Math.cos(a) * (r + 2));
    const yEnd = bcy + Math.round(Math.sin(a) * (r + 2));
    drawEvenTube(g, [[bcx, bcy, zFront], [xEnd, yEnd, zFront]], spokeCol, matKey);
  }
  // Central stepped hub boss welded deep into the door behind
  drawEvenDiscXY(g, bcx, bcy, zFront - 2, zFront + 1, 3, hubCol, matKey);
  boxSafe(g, bcx, bcy, zFront + 2, bcx + 1, bcy + 1, zFront + 2, hubCol, matKey);
}

/**
 * Toothed gear wheel on XY face centered at (cx, cy), with solid hub backing at zBack.
 */
export function drawToothedGearXY(g, cx, cy, zBack, zFront, radius, teethCount, bodyCol, hiCol, hubCol, matKey = 'brass') {
  const bcx = Math.floor(Math.round(cx) / 2) * 2;
  const bcy = Math.floor(Math.round(cy) / 2) * 2;
  drawEvenDiscXY(g, bcx, bcy, zBack, zFront, radius, bodyCol, matKey);
  // Recessed inner face ring for visual depth
  if (radius >= 8) {
    drawEvenDiscXY(g, bcx, bcy, zFront, zFront, radius - 3, hiCol, matKey);
    for (let dy = -radius + 4; dy <= radius - 4; dy += 2) {
      for (let dx = -radius + 4; dx <= radius - 4; dx += 2) {
        if (Math.hypot(dx, dy) < radius - 4 && Math.hypot(dx, dy) > 3) {
          if ((dx === 0 || dy === 0) === false) {
            // Subtle pocket relief on gear face
            boxSafe(g, bcx + dx, bcy + dy, zFront, bcx + dx + 1, bcy + dy + 1, zFront, bodyCol, matKey);
          }
        }
      }
    }
  }
  // Raised gear teeth evenly spaced around rim
  for (let i = 0; i < teethCount; i += 1) {
    const a = (i * Math.PI * 2) / teethCount;
    const tx = Math.floor(Math.round(bcx + Math.cos(a) * (radius + 1.5)) / 2) * 2;
    const ty = Math.floor(Math.round(bcy + Math.sin(a) * (radius + 1.5)) / 2) * 2;
    boxSafe(g, tx, ty, zBack, tx + 1, ty + 1, zFront, hiCol, matKey);
  }
  // Hub axle
  boxSafe(g, bcx, bcy, zBack, bcx + 1, bcy + 1, zFront + 1, hubCol, 'iron');
}

/**
 * Reusable 6-connected treasury/banker lantern with guaranteed LOD1-surviving
 * even-aligned emissive_rune chamber, stepped rain hood, corner mullions, and glass panes.
 */
export function drawTreasuryLantern(g, cx, yTop, cz, opts = {}) {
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

  // Suspension lug welded to bracket or chain at byTop
  boxSafe(g, bx, byTop - 1, bz, bx + 1, byTop + 1, bz + 1, accentCol, accentMat);
  // Stepped pagoda rain hood
  const hoodBaseY = byTop - 4;
  boxSafe(g, bx - 2, byTop - 2, bz - 2, bx + 3, byTop - 1, bz + 3, frameHi, frameMat);
  boxSafe(g, bx - 4, hoodBaseY, bz - 4, bx + 5, hoodBaseY + 1, bz + 5, frameCol, frameMat);

  // Even-aligned luminous chamber (survives step=2 pooling brightly on all 4 sides)
  const coreTopY = hoodBaseY - 1;
  const coreBotY = hoodBaseY - coreH;
  boxSafe(g, bx - half, coreBotY, bz - half, bx + half + 1, coreTopY, bz + half + 1, glowCol, 'emissive_rune');

  // Corner mullions outside the core chamber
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

  // Stepped base pan & bottom finial
  const panTopY = coreBotY - 1;
  boxSafe(g, bx - 4, panTopY - 1, bz - 4, bx + 5, panTopY, bz + 5, frameCol, frameMat);
  boxSafe(g, bx - 2, panTopY - 3, bz - 2, bx + 3, panTopY - 2, bz + 3, frameHi, frameMat);
  boxSafe(g, bx, panTopY - 5, bz, bx + 1, panTopY - 4, bz + 1, accentCol, accentMat);
  return panTopY - 5;
}

/**
 * Shared finalizer: enforces policy:'ground' floating-voxel pruning at active LOD
 * and records exact stats so tests verify rawPruned === 0 at LOD0, LOD1, and grid1.
 */
export function finishVaultProp(id, g, ctx = {}, extra = {}) {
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
    pruneStats: { pruned: rawPruned, beforeCount, afterCount },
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
