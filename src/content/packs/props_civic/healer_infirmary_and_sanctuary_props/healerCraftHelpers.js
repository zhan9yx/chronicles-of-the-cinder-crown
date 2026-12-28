/**
 * @file src/content/packs/props_civic/healer_infirmary_and_sanctuary_props/healerCraftHelpers.js
 * Shared pure-JS 0.025m micro-voxel craft helpers, canonical palettes, and
 * apothecary/infirmary/sanctuary fixture primitives for
 * `pack_healer_infirmary_and_sanctuary_props`.
 *
 * Enforces:
 *   - Zero Three.js imports
 *   - Strictly canonical semantic materials from semantic_material_table.json
 *   - drawCalls <= 12 per asset
 *   - RGB channels capped <= 0xf0 (240) to prevent vertex shade overflow
 *   - Orthogonal face-tangent VoxelV3SurfaceCraft.paint() presets only
 *   - Zero static fluid voxels (all stills, receivers, and boilers are dry shells)
 *   - Even-aligned 6-connected primitives surviving step=2 LOD1 downsampling
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_HEALER_MATERIALS = Object.freeze(new Set([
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

export function makeHealerGrid(dimX, dimY, dimZ, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_HEALER_MATERIALS.has(key)) {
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
export function makeHealerPalettes() {
  return {
    // --- Morningstar carved warm oak, cream limestone, apothecary linens ---
    oakXY: paint('timber', 0x6f4627, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    oakZY: paint('timber', 0x603b20, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.07 }),
    oakXZ: paint('timber', 0x7e512e, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.06 }),
    oakHi: paint('timber', 0x946138, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.06 }),
    oakDeep: paint('timber', 0x452915, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 }),
    oakCubbyBack: paint('timber', 0x351e0f, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.06 }),
    endgrainOak: paint('endgrain', 0x9c6b40, { variance: 0.07 }),

    limeCounterXZ: paint('ashlar', 0xdfd4bc, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.04 }),
    limeCounterXY: paint('ashlar', 0xc8bca2, { plane: 'xy', courseH: 4, blockW: 8, mortar: false, variance: 0.05 }),
    limeCounterEdge: paint('ashlar', 0xb2a58c, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.05 }),

    // --- Silverwoods pale silverwood, sage/ivory silk, moss-green linen ---
    silverWoodXY: paint('timber', 0xc2b9a8, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.06 }),
    silverWoodZY: paint('timber', 0xb4ab98, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.06 }),
    silverWoodXZ: paint('timber', 0xcdc4b2, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.05 }),
    silverWoodHi: paint('timber', 0xddd6c6, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.04 }),
    silverWoodDeep: paint('timber', 0x8d8372, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),
    endgrainSilver: paint('endgrain', 0xc2b498, { variance: 0.05 }),

    sageSilk: paint('silk', 0x86ab8c, { variance: 0.06 }),
    sageSilkDark: paint('silk', 0x5d8265, { variance: 0.06 }),
    sageSilkLight: paint('silk', 0xa8c8ac, { variance: 0.05 }),
    ivorySilk: paint('silk', 0xe6dfd0, { variance: 0.04 }),
    ivorySilkShade: paint('silk', 0xcabfaa, { variance: 0.05 }),
    mossMattress: paint('silk', 0x527a56, { variance: 0.06 }),
    mossMattressHi: paint('silk', 0x6b966e, { variance: 0.05 }),
    mossMattressTuft: paint('silk', 0x355438, { variance: 0.05 }),

    // --- Sunspire warm desert cedar, sandstone, turquoise/cobalt zellige ---
    cedarXY: paint('timber', 0x7c4424, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    cedarZY: paint('timber', 0x6b381d, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.07 }),
    cedarXZ: paint('timber', 0x8e512c, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.06 }),
    cedarDeep: paint('timber', 0x4b2613, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),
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

    // --- Copperanvil basalt, forged steel, dark iron, hammered copper & brass ---
    basaltXY: paint('ashlar', 0x3b414c, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    basaltXZ: paint('ashlar', 0x48505e, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 }),
    darkIron: paint('metal', 0x272c36, { variance: 0.06 }),
    darkIronHi: paint('metal', 0x4a5464, { variance: 0.06 }),
    darkIronDeep: paint('metal', 0x181c22, { variance: 0.05 }),
    forgedSteel: paint('metal', 0x6f7b8b, { variance: 0.06 }),
    forgedSteelHi: paint('metal', 0x9ca8b8, { variance: 0.05 }),
    forgedSteelDark: paint('metal', 0x444c58, { variance: 0.06 }),

    copper: paint('metal', 0xc46b34, { variance: 0.07 }),
    copperBright: paint('metal', 0xe08d50, { variance: 0.05 }),
    copperDark: paint('metal', 0x84401c, { variance: 0.07 }),
    copperPatina: paint('metal', 0x4d8272, { variance: 0.07 }),

    brass: paint('metal', 0xd0a034, { variance: 0.06 }),
    brassBright: paint('metal', 0xe8c44e, { variance: 0.05 }),
    brassDark: paint('metal', 0x88601c, { variance: 0.06 }),
    brassWarm: paint('metal', 0xb88628, { variance: 0.06 }),

    // --- Greyharbor oiled teak, hemp rope, naval leather blotter ---
    teakXY: paint('timber', 0x5c301c, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    teakZY: paint('timber', 0x4e2716, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.07 }),
    teakXZ: paint('timber', 0x703b22, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.06 }),
    teakHi: paint('timber', 0x85492c, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.06 }),
    teakDeep: paint('timber', 0x381b0e, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),
    endgrainTeak: paint('endgrain', 0x905232, { variance: 0.06 }),
    hempRope: paint('thatch', 0xbd985c, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.08 }),
    hempRopeDark: paint('thatch', 0x866838, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.07 }),

    // --- Shared apothecary linens, bandages, parchment, beeswax & plaster ---
    linenWhite: paint('silk', 0xe4ddd0, { variance: 0.04 }),
    linenCream: paint('silk', 0xd6cab2, { variance: 0.05 }),
    linenShade: paint('silk', 0xb5a68c, { variance: 0.05 }),
    parchment: paint('plaster', 0xe4d5ae, { variance: 0.04 }),
    parchmentEdge: paint('plaster', 0xc2ab7c, { variance: 0.05 }),
    crimsonRibbon: paint('silk', 0xa82a2c, { variance: 0.06 }),
    saffronRunner: paint('silk', 0xcf8e22, { variance: 0.06 }),
    navalBlotter: paint('silk', 0x1e4446, { variance: 0.06 }),
    navalBlotterTrim: paint('silk', 0x2c5c5e, { variance: 0.05 }),
    navyCover: paint('silk', 0x1e2c48, { variance: 0.06 }),
    inkDark: paint('metal', 0x1a1d26, { variance: 0.04 }),

    beeswax: paint('plaster', 0xe8d9aa, { variance: 0.04 }),
    beeswaxShade: paint('plaster', 0xcbb67e, { variance: 0.05 }),
    ceramicIvory: paint('plaster', 0xe6e0d2, { variance: 0.03 }),
    ceramicRim: paint('plaster', 0xcabfae, { variance: 0.04 }),
    dialIvory: paint('plaster', 0xebe4d0, { variance: 0.02 }),

    // --- Elixir phials & spice jars (lustrous glaze + translucent glass) ---
    elixirRuby: paint('glaze', 0xc2283a, { variance: 0.06 }),
    elixirEmerald: paint('glaze', 0x269254, { variance: 0.06 }),
    elixirAmber: paint('glaze', 0xd88820, { variance: 0.06 }),
    elixirCobalt: paint('glaze', 0x2a5cb0, { variance: 0.06 }),
    elixirAmethyst: paint('glaze', 0x7e42a4, { variance: 0.06 }),
    elixirSeaGreen: paint('glaze', 0x2e948e, { variance: 0.06 }),
    spiceSaffron: paint('glaze', 0xdc981c, { variance: 0.05 }),
    spiceSumac: paint('glaze', 0xa62e32, { variance: 0.06 }),

    clearGlass: (x, y, z) => (hash2(x + z, y, 601) > 0.5 ? 0xd2e4e8 : 0xb2ccd4),
    amberGlass: (x, y, z) => (hash2(x, y + z, 607) > 0.5 ? 0xe0bc6e : 0xc09042),
    dewGlass: (x, y, z) => (hash2(x, y + z, 613) > 0.5 ? 0xa4e2c2 : 0x72c29b),

    // --- Botanical herbs, lavender bundles, sage leaves & moonblossoms ---
    leafDeep: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 419) > 0.5 ? 0x285226 : 0x1e401d),
    leafMid: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 431) > 0.5 ? 0x3e7834 : 0x306228),
    leafBright: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 443) > 0.5 ? 0x5d9c48 : 0x4b853a),
    sageLeaf: (x, y, z) => (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 457) > 0.5 ? 0x769474 : 0x5c7a5c),
    lavenderFlower: (x, y, z) => (hash3(x, y, z, 463) > 0.55 ? 0x9b7bc4 : 0x7a5ba6),
    lavenderBright: (x, y, z) => (hash3(x, y, z, 467) > 0.5 ? 0xb89ad8 : 0x9372bc),
    moonPetal: (x, y, z) => (hash3(x, y, z, 479) > 0.5 ? 0xebe8f0 : 0xd0cce2),
    moonLilac: (x, y, z) => (hash3(x, y, z, 487) > 0.5 ? 0xc6b0de : 0xa68dc4),
    blossomGold: (x, y, z) => (hash3(x, y, z, 491) > 0.5 ? 0xead068 : 0xd4b23c),
    corkBrown: paint('endgrain', 0xa67c4e, { variance: 0.06 }),

    // --- Smooth emissive rune cores (all RGB channels <= 0xf0) ---
    vigilAmberGlow: (x, y, z) => {
      const w = Math.sin(y * 0.6 + x * 0.35) * 0.5 + 0.5;
      return w > 0.55 ? 0xf0e08a : (w > 0.25 ? 0xf0b844 : 0xe48e24);
    },
    jadeSoothingGlow: (x, y, z) => {
      const w = Math.sin(x * 0.45 + y * 0.55 + z * 0.4) * 0.5 + 0.5;
      return w > 0.6 ? 0xbcf0d6 : (w > 0.25 ? 0x6ce4a8 : 0x3ec088);
    },
    emberCoreGlow: (x, y, z) => {
      const w = Math.sin(x * 0.6 + y * 0.45 - z * 0.5) * 0.5 + 0.5;
      return w > 0.65 ? 0xf0c854 : (w > 0.3 ? 0xea7a22 : 0xc64218);
    },
    stormLampGlow: (x, y, z) => {
      const w = Math.sin(y * 0.55 + x * 0.3 + z * 0.3) * 0.5 + 0.5;
      return w > 0.55 ? 0xf0e6a4 : (w > 0.25 ? 0xf0c44c : 0xe0962a);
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
 * Sculpted apothecary elixir phial grounded on yBase.
 * Even-aligned 2x2 body base ensures 100% LOD1 survival.
 */
export function drawElixirPhial(g, P, cx, yBase, cz, bodyCol, opts = {}) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  const tall = opts.tall ?? false;
  const wide = opts.wide ?? false;
  const bodyMat = opts.bodyMat ?? 'glaze';
  const stopperCol = opts.stopperCol ?? P.corkBrown;
  const stopperMat = opts.stopperMat ?? 'endgrain';
  const addLabel = opts.label ?? false;
  const bodyH = tall ? 6 : 4;

  if (wide) {
    boxSafe(g, bx, yBase, bz, bx + 3, yBase + bodyH - 1, bz + 3, bodyCol, bodyMat);
    if (addLabel) {
      boxSafe(g, bx + 1, yBase + 1, bz + 3, bx + 2, yBase + Math.max(1, bodyH - 2), bz + 3, P.parchment, 'fabric');
    }
    // Blown glass shoulder + stopper
    boxSafe(g, bx + 1, yBase + bodyH, bz + 1, bx + 2, yBase + bodyH + 1, bz + 2, P.clearGlass, 'glass');
    boxSafe(g, bx + 1, yBase + bodyH + 2, bz + 1, bx + 2, yBase + bodyH + 2, bz + 2, stopperCol, stopperMat);
  } else {
    boxSafe(g, bx, yBase, bz, bx + 1, yBase + bodyH - 1, bz + 1, bodyCol, bodyMat);
    if (addLabel) {
      boxSafe(g, bx, yBase + 1, bz + 1, bx + 1, yBase + 2, bz + 1, P.parchment, 'fabric');
    }
    boxSafe(g, bx, yBase + bodyH, bz, bx + 1, yBase + bodyH + 1, bz + 1, P.clearGlass, 'glass');
    boxSafe(g, bx, yBase + bodyH + 2, bz, bx + 1, yBase + bodyH + 2, bz + 1, stopperCol, stopperMat);
  }
}

/**
 * Neatly rolled linen bandage spool or stacked dressing roll grounded on yBase.
 */
export function drawBandageRoll(g, P, cx, yBase, cz, opts = {}) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  const alongX = opts.alongX ?? true;
  const tieCol = opts.tieCol ?? P.crimsonRibbon;
  const tieMat = opts.tieMat ?? 'fabric';
  const len = opts.len ?? 6;
  if (alongX) {
    boxSafe(g, bx, yBase, bz, bx + len - 1, yBase + 1, bz + 3, P.linenWhite, 'fabric');
    boxSafe(g, bx, yBase + 2, bz + 1, bx + len - 1, yBase + 2, bz + 2, P.linenCream, 'fabric');
    const mid = bx + Math.floor(len / 2) - 1;
    boxSafe(g, mid, yBase, bz, mid + 1, yBase + 2, bz + 3, tieCol, tieMat);
  } else {
    boxSafe(g, bx, yBase, bz, bx + 3, yBase + 1, bz + len - 1, P.linenWhite, 'fabric');
    boxSafe(g, bx + 1, yBase + 2, bz, bx + 2, yBase + 2, bz + len - 1, P.linenCream, 'fabric');
    const mid = bz + Math.floor(len / 2) - 1;
    boxSafe(g, bx, yBase, mid, bx + 3, yBase + 2, mid + 1, tieCol, tieMat);
  }
}

/**
 * Shared finalizer: enforces policy:'ground' floating-voxel pruning at active LOD
 * and records exact stats so tests verify rawPruned === 0 at LOD0, LOD1, and grid1.
 */
export function finishHealerProp(id, g, ctx = {}, extra = {}) {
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
