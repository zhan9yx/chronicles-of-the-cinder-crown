/**
 * @file src/content/packs/props_civic/regional_guild_signposts_and_banners/signpostCraftHelpers.js
 * Shared pure-JS 0.025m micro-voxel craft helpers, canonical palettes, and
 * structural street-signpost primitives for `pack_regional_guild_signposts_and_banners`.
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

export const CANONICAL_SIGNPOST_MATERIALS = Object.freeze(new Set([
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
  'scale',
  'silk',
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

export function makeSignpostGrid(dimX, dimY, dimZ, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_SIGNPOST_MATERIALS.has(key)) {
      throw new Error(`Non-canonical material key "${key}" rejected`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: cleanKeys,
  });
}

/**
 * Curated signpost palettes using strictly valid VoxelV3SurfaceCraft.paint() presets
 * ('ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch', 'metal', 'silk', 'fur', 'feather', 'scale', 'glaze').
 * Every RGB channel is capped <= 0xf0 (240).
 */
export function makeSignpostPalettes() {
  return {
    // Dressed stones, cobbles, basalt, limestone, slate
    basaltXY: paint('ashlar', 0x363b45, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    basaltZY: paint('ashlar', 0x2e333c, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.08 }),
    basaltXZ: paint('ashlar', 0x424854, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    basaltTrim: paint('ashlar', 0x525866, { plane: 'xy', courseH: 3, blockW: 6, mortar: false, variance: 0.06 }),
    graniteXY: paint('ashlar', 0x6c6e72, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    graniteZY: paint('ashlar', 0x606368, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.08 }),
    graniteXZ: paint('ashlar', 0x7b7e82, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    graniteDark: paint('ashlar', 0x4a4d52, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 }),
    mossCobbleXZ: (x, y, z) => {
      const h = hash2(x, z, 113);
      return h > 0.72 ? 0x5a7052 : (h > 0.42 ? 0x7c7e73 : 0x63665c);
    },
    mossCobbleXY: paint('ashlar', 0x686e60, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.09 }),
    limeXY: paint('ashlar', 0xd2c8b2, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.05 }),
    limeZY: paint('ashlar', 0xc4baa4, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.05 }),
    limeXZ: paint('ashlar', 0xdcd2bc, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.05 }),
    limeShade: paint('ashlar', 0x9c927e, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),
    paleMarbleXY: paint('ashlar', 0xdad6ce, { plane: 'xy', courseH: 5, blockW: 10, mortar: false, variance: 0.04 }),
    paleMarbleFlute: paint('ashlar', 0xb6b4ae, { plane: 'xy', courseH: 5, blockW: 8, mortar: false, variance: 0.04 }),
    paleMarbleXZ: paint('ashlar', 0xe0dcd2, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.04 }),
    mortarStone: paint('ashlar', 0x505458, { plane: 'xy', courseH: 3, blockW: 6, mortar: false, variance: 0.07 }),
    mortarLight: paint('ashlar', 0x9c9a92, { plane: 'xy', courseH: 3, blockW: 6, mortar: false, variance: 0.05 }),
    slatePlaque: paint('ashlar', 0x3b3f48, { plane: 'xy', courseH: 4, blockW: 8, mortar: false, variance: 0.05 }),

    // Plaster / cream foam / parchment flyers
    foamCream: paint('plaster', 0xeae2ce, { plane: 'xy', variance: 0.05 }),
    foamWarm: paint('plaster', 0xd8cdb2, { plane: 'xy', variance: 0.05 }),
    parchment: paint('plaster', 0xdfd2ae, { plane: 'xy', variance: 0.05 }),
    parchmentAged: paint('plaster', 0xc9b68c, { plane: 'xy', variance: 0.06 }),

    // Timbers & carved posts
    oakXY: paint('timber', 0x7e5330, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.07 }),
    oakZY: paint('timber', 0x704829, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.07 }),
    oakXZ: paint('timber', 0x8e5f39, { plane: 'xz', plankW: 4, plankLen: 16, grainAxis: 'x', variance: 0.07 }),
    oakLightXY: paint('timber', 0xa27042, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.06 }),
    oakDarkXY: paint('timber', 0x4b2f1c, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.07 }),
    oakDarkZY: paint('timber', 0x412817, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.07 }),
    oakDarkXZ: paint('timber', 0x573720, { plane: 'xz', plankW: 4, plankLen: 16, variance: 0.07 }),
    smokedOakXY: paint('timber', 0x3a281d, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 }),
    smokedOakZY: paint('timber', 0x312118, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.08 }),
    charredOakXY: paint('timber', 0x2c221c, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.08 }),
    cedarXY: paint('timber', 0x7f422b, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 }),
    cedarZY: paint('timber', 0x6d3724, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.08 }),
    cedarDark: paint('timber', 0x4e2618, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 }),
    driftwoodXY: paint('timber', 0x756654, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.09 }),
    driftwoodZY: paint('timber', 0x665848, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.09 }),
    driftwoodDark: paint('timber', 0x4f4437, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.09 }),
    tankardWood: paint('timber', 0x9b6432, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.06 }),
    tankardShade: paint('timber', 0x6f431f, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.06 }),
    endgrain: paint('endgrain', 0xb68854, { variance: 0.07 }),
    endgrainDark: paint('endgrain', 0x6e4a2d, { variance: 0.07 }),
    endgrainDrift: paint('endgrain', 0x8f7e68, { variance: 0.07 }),

    // Harbor painted finger boards (weathered maritime timber colors)
    pierNavy: paint('timber', 0x26486e, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.06 }),
    pierNavyLight: paint('timber', 0x3b6796, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.05 }),
    marketOchre: paint('timber', 0xb8762c, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.06 }),
    marketOchreLight: paint('timber', 0xd69a46, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.05 }),
    shipyardTeal: paint('timber', 0x286a6c, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.06 }),
    shipyardTealLight: paint('timber', 0x3f9191, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.05 }),

    // Metals (forged steel, iron, antique bronze, copper, brass, verdigris)
    silverSteel: paint('metal', 0xc2ccd6, { variance: 0.06 }),
    silverBright: paint('metal', 0xdde4ec, { variance: 0.04 }),
    silverShade: paint('metal', 0x7c8896, { variance: 0.06 }),
    anvilBody: paint('metal', 0x454c58, { variance: 0.07 }),
    anvilBright: paint('metal', 0x7e8896, { variance: 0.06 }),
    darkIron: paint('metal', 0x2e333c, { variance: 0.07 }),
    darkIronHighlight: paint('metal', 0x565f6d, { variance: 0.06 }),
    ironVoid: paint('metal', 0x1d2128, { variance: 0.05 }),
    copperWarm: paint('metal', 0xb8663a, { variance: 0.07 }),
    copperBright: paint('metal', 0xd48452, { variance: 0.06 }),
    copperVerdigris: paint('metal', 0x4c8a7c, { variance: 0.08 }),
    bronze: paint('metal', 0xa67036, { variance: 0.07 }),
    bronzeBright: paint('metal', 0xc8904e, { variance: 0.06 }),
    bronzeDark: paint('metal', 0x6c4620, { variance: 0.07 }),
    bronzePatina: paint('metal', 0x5a7e6e, { variance: 0.08 }),
    brass: paint('metal', 0xcfa036, { variance: 0.06 }),
    brassBright: paint('metal', 0xe6c04e, { variance: 0.05 }),
    brassDark: paint('metal', 0x86601e, { variance: 0.06 }),
    tarnishedBrass: paint('metal', 0xa88834, { variance: 0.08 }),
    tarnishedBrassLight: paint('metal', 0xd0ae4a, { variance: 0.06 }),
    tarnishedBrassDark: paint('metal', 0x6a5620, { variance: 0.07 }),

    // Textiles, rope, leather
    hempRope: paint('thatch', 0xb69358, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.08 }),
    hempRopeDark: paint('thatch', 0x876a3b, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.08 }),
    indigoSilk: paint('silk', 0x24346c, { variance: 0.07 }),
    indigoSilkDeep: paint('silk', 0x17214a, { variance: 0.06 }),
    indigoSilkLight: paint('silk', 0x394f94, { variance: 0.06 }),
    crimsonSilk: paint('silk', 0x981f28, { variance: 0.07 }),
    crimsonDeep: paint('silk', 0x68121a, { variance: 0.06 }),
    crimsonBright: paint('silk', 0xbe343e, { variance: 0.06 }),
    goldThread: paint('silk', 0xdeb03c, { variance: 0.06 }),
    leatherGrip: paint('fur', 0x452c1c, { variance: 0.08 }),
    leatherDark: paint('fur', 0x2c1c12, { variance: 0.07 }),

    // Glaze (emerald apothecary tile, lapis academy band, sea beacon rim, tavern chalk/cream)
    emeraldGlaze: paint('glaze', 0x1e6f4a, { variance: 0.07 }),
    emeraldGlazeBright: paint('glaze', 0x329c68, { variance: 0.06 }),
    emeraldGlazeDeep: paint('glaze', 0x134a32, { variance: 0.06 }),
    lapisGlaze: paint('glaze', 0x1e4280, { variance: 0.06 }),
    lapisGlazeBright: paint('glaze', 0x3464b0, { variance: 0.05 }),
    ivoryGlaze: paint('glaze', 0xdcd4be, { variance: 0.04 }),
    seaGlass: (x, y, z) => ((x + y) & 1) === 0 ? 0x76bcc8 : 0x4c96a4,
    amberGlass: (x, y, z) => ((x + y) & 1) === 0 ? 0xdcb466 : 0xb8863c,
    jadeGlass: (x, y, z) => ((x + y) & 1) === 0 ? 0x7ad0a4 : 0x4aa87e,
    skyGlass: (x, y, z) => ((x + z) & 1) === 0 ? 0x8cc0e0 : 0x5692bc,

    // Foliage, moss, vines, herbs
    mossDark: (x, y, z) => (hash3(x, y, z, 29) > 0.5 ? 0x264b24 : 0x1c3a1b),
    mossMid: (x, y, z) => (hash3(x, y, z, 37) > 0.5 ? 0x3d7032 : 0x315c26),
    leafBright: (x, y, z) => (hash3(x, y, z, 43) > 0.5 ? 0x549642 : 0x427c34),
    herbDried: (x, y, z) => (hash3(x, y, z, 59) > 0.5 ? 0x6e8a48 : 0x556c36),
    fungusPale: paint('plaster', 0xcab996, { plane: 'xy', variance: 0.06 }),

    // Emissive rune lantern cores (all RGB channels <= 0xf0)
    amberGlowCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0d672 : 0xf0b240,
    amberGlowEdge: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xee9228 : 0xd46d1c,
    jadeGlowCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9ef0c2 : 0x5ce09e,
    jadeGlowEdge: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x44c486 : 0x289a66,
    ceruleanGlowCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x94dcff & 0xf0f0f0 : 0x4eb8f0,
    ceruleanGlowPure: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x8adcf0 : 0x42a8e6,
    seaBeaconCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0e49c : 0x98e0d8,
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
 * Even-aligned 2x2x2 block stamper so thin chains, iron scrolls, sword blades,
 * astrolabe rings, and emblems stay 6-connected with zero drift after step=2 LOD1 pooling.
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

export function drawEvenArcXY(g, cx, cy, z, radiusX, radiusY, a0, a1, colorOrFn, matKey, steps = 28) {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const a = lerp(a0, a1, t);
    pts.push([cx + Math.cos(a) * radiusX, cy + Math.sin(a) * radiusY, z]);
  }
  drawEvenTube(g, pts, colorOrFn, matKey);
}

export function drawEvenRingTilted(g, cx, cy, cz, radius, rx, ry, rz, colorOrFn, matKey, steps = 56) {
  const crx = Math.cos(rx);
  const srx = Math.sin(rx);
  const cry = Math.cos(ry);
  const sry = Math.sin(ry);
  const crz = Math.cos(rz);
  const srz = Math.sin(rz);
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    let x = Math.cos(a) * radius;
    let y = 0;
    let z = Math.sin(a) * radius;
    // Rotate X
    const y1 = y * crx - z * srx;
    const z1 = y * srx + z * crx;
    y = y1;
    z = z1;
    // Rotate Z
    const x2 = x * crz - y * srz;
    const y2 = x * srz + y * crz;
    x = x2;
    y = y2;
    // Rotate Y
    const x3 = x * cry + z * sry;
    const z3 = -x * sry + z * cry;
    pts.push([cx + x3, cy + y, cz + z3]);
  }
  drawEvenTube(g, pts, colorOrFn, matKey);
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

export function drawOctagon(g, cx, y, cz, rx, rz, colorOrFn, matKey) {
  const irx = Math.ceil(rx + 0.5);
  const irz = Math.ceil(rz + 0.5);
  for (let dz = -irz; dz <= irz; dz += 1) {
    for (let dx = -irx; dx <= irx; dx += 1) {
      const nx = Math.abs(dx) / Math.max(0.5, rx);
      const nz = Math.abs(dz) / Math.max(0.5, rz);
      if (nx <= 1.0 && nz <= 1.0 && nx + nz <= 1.44) {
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
 * Even-aligned 6-connected chain descending vertically from yTop down to yBottom.
 * Uses subtle alternating iron/highlight collars so links read cleanly at LOD0 & LOD1.
 */
export function drawEvenChain(g, cx, cz, yTop, yBottom, primaryCol, highlightCol, matKey = 'iron') {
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
 * Reusable 6-connected chamfered street lantern with even-aligned emissive_rune core,
 * stepped rain hood, bottom bowl cup, corner iron/brass ribs, and crisp glass rim shoulders.
 * Note: keep the glowing emissive_rune core starting on even (x, y, z) coordinates so
 * downsample(2) tie-breaking (dy===0 && dz===0) preserves vivid lantern illumination at LOD1.
 */
export function drawStreetLantern(g, cx, yTop, cz, opts = {}) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  const byTop = Math.floor(Math.round(yTop) / 2) * 2;
  const coreH = opts.coreH ?? 6; // even
  const half = opts.half ?? 2;   // 2 => 4x4 core window
  const frameCol = opts.frameCol;
  const frameHi = opts.frameHi ?? frameCol;
  const frameMat = opts.frameMat ?? 'iron';
  const accentCol = opts.accentCol ?? frameHi;
  const accentMat = opts.accentMat ?? 'brass';
  const glowCol = opts.glowCol;
  const glassCol = opts.glassCol;

  // Top hanging lug (even-aligned directly connecting to chain/bracket above at yTop)
  boxSafe(g, bx, byTop - 1, bz, bx + 1, byTop + 1, bz + 1, accentCol, accentMat);

  // Stepped rain hood sloping downward
  const hoodBaseY = byTop - 4;
  boxSafe(g, bx - 2, byTop - 2, bz - 2, bx + 3, byTop - 1, bz + 3, frameHi, frameMat);
  boxSafe(g, bx - 4, hoodBaseY, bz - 4, bx + 5, hoodBaseY + 1, bz + 5, frameCol, frameMat);

  // Core luminous chamber (y = botBaseY + 2 .. hoodBaseY - 1)
  const coreTopY = hoodBaseY - 1;
  const coreBotY = hoodBaseY - coreH;
  boxSafe(
    g,
    bx - half,
    coreBotY,
    bz - half,
    bx + half + 1,
    coreTopY,
    bz + half + 1,
    glowCol,
    'emissive_rune'
  );

  // Corner frame mullions strictly diagonal outside the core face (leaving all 4 glowing faces wide open!)
  const ox0 = bx - half - 2;
  const ox1 = bx + half + 2;
  const oz0 = bz - half - 2;
  const oz1 = bz + half + 2;
  for (const sx of [ox0, ox1]) {
    for (const sz of [oz0, oz1]) {
      boxSafe(g, sx, coreBotY, sz, sx + 1, hoodBaseY - 1, sz + 1, frameCol, frameMat);
    }
  }
  // Thin translucent-colored glass corner beading inside top/bottom rim shoulders
  if (glassCol) {
    for (const sx of [bx - half, bx + half + 1]) {
      for (const sz of [bz - half, bz + half + 1]) {
        boxSafe(g, sx, coreTopY - 1, sz, sx, coreTopY, sz, glassCol, 'glass');
        boxSafe(g, sx, coreBotY, sz, sx, coreBotY + 1, sz, glassCol, 'glass');
      }
    }
  }

  // Bottom lantern pan & tapered finial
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
export function finishSignpostProp(id, g, ctx = {}, extra = {}) {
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
