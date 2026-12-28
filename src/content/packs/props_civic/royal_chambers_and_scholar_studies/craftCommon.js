/**
 * @file src/content/packs/props_civic/royal_chambers_and_scholar_studies/craftCommon.js
 * Shared pure-JS micro-voxel craft helpers and noble chamber palettes for
 * `pack_royal_chambers_and_scholar_studies` (vs = 0.025m, zero Three.js imports).
 *
 * All surface painters strictly use valid VoxelV3SurfaceCraft.paint() presets
 * ('ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch', 'metal', 'silk',
 * 'fur', 'feather', 'scale', 'glaze') and canonical semantic_material_table.json keys.
 * Every RGB channel is capped <= 0xf0 (240) to prevent downstream byte overflow.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_ROYAL_MATERIALS = Object.freeze(new Set([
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
  'foliage',
  'sand',
  'glaze',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 67) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 113) {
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

export function makeRoyalGrid(dimX, dimY, dimZ, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_royal_chambers_and_scholar_studies`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_ROYAL_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_royal_chambers_and_scholar_studies`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: cleanKeys,
  });
}

/**
 * Noble bedchamber, scholar library & war-council palettes using strictly valid
 * paint() presets and deterministic hash shaders (every RGB channel <= 0xf0).
 */
export function makeRoyalPalettes() {
  return {
    // Rich carved walnut (morningstar royal four-poster bed)
    walnutXY: paint('timber', 0x4b2f20, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 }),
    walnutZY: paint('timber', 0x41281b, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.08 }),
    walnutXZ: paint('timber', 0x563624, { plane: 'xz', plankW: 4, plankLen: 20, grainAxis: 'x', variance: 0.07 }),
    walnutDarkXY: paint('timber', 0x331f15, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.07 }),
    walnutDarkXZ: paint('timber', 0x3a2318, { plane: 'xz', plankW: 4, plankLen: 16, variance: 0.07 }),
    walnutCarved: paint('timber', 0x68422c, { plane: 'xy', plankW: 3, plankLen: 12, mortar: false, variance: 0.07 }),

    // Deep reddish mahogany (silver spire grand bookcase)
    mahoganyXY: paint('timber', 0x5b241d, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 }),
    mahoganyZY: paint('timber', 0x4f1f18, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.08 }),
    mahoganyXZ: paint('timber', 0x682a21, { plane: 'xz', plankW: 4, plankLen: 20, grainAxis: 'x', variance: 0.07 }),
    mahoganyDark: paint('timber', 0x3d1712, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.07 }),
    mahoganyBead: paint('timber', 0x4c1d16, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.06 }),
    ladderOak: paint('timber', 0x8e5f36, { plane: 'xy', plankW: 3, plankLen: 16, mortar: false, variance: 0.07 }),

    // Pale carved elm (emerald bough dressing vanity)
    elmXY: paint('timber', 0xc2a67c, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.06 }),
    elmZY: paint('timber', 0xb2966e, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.06 }),
    elmXZ: paint('timber', 0xcbb086, { plane: 'xz', plankW: 4, plankLen: 20, grainAxis: 'x', variance: 0.06 }),
    elmCarved: paint('timber', 0xd8c098, { plane: 'xy', plankW: 3, plankLen: 12, mortar: false, variance: 0.05 }),
    elmDark: paint('timber', 0x927852, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),

    // Smoked oak (Ironthorn war table) & dark oak (pet bed)
    oakSmokedXY: paint('timber', 0x4c3726, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 }),
    oakSmokedZY: paint('timber', 0x412e20, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.08 }),
    oakSmokedXZ: paint('timber', 0x573f2c, { plane: 'xz', plankW: 4, plankLen: 20, grainAxis: 'x', variance: 0.07 }),
    oakDarkXY: paint('timber', 0x3b2619, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 }),
    oakDarkZY: paint('timber', 0x312015, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.08 }),
    oakDarkXZ: paint('timber', 0x462e1e, { plane: 'xz', plankW: 4, plankLen: 18, grainAxis: 'x', variance: 0.07 }),
    oakTrim: paint('timber', 0x62442c, { plane: 'xy', plankW: 3, plankLen: 14, mortar: false, variance: 0.06 }),

    endgrainWarm: paint('endgrain', 0x9e7144, { variance: 0.05 }),
    endgrainDark: paint('endgrain', 0x6d4a2b, { variance: 0.06 }),

    // Gilded brass, antique gold & forged wrought iron
    brass: paint('metal', 0xcfa03a, { variance: 0.06 }),
    brassBright: paint('metal', 0xe6c462, { variance: 0.05 }),
    brassDark: paint('metal', 0x8f6a22, { variance: 0.07 }),
    brassGilt: paint('metal', 0xdeba4c, { variance: 0.05 }),
    iron: paint('metal', 0x343842, { variance: 0.07 }),
    ironDark: paint('metal', 0x22252d, { variance: 0.06 }),
    ironEdge: paint('metal', 0x525866, { variance: 0.06 }),

    // Velvets, brocades, linens & embroidery (using 'silk' paint preset)
    crimsonVelvet: paint('silk', 0x8a1e28, { variance: 0.07 }),
    crimsonDeep: paint('silk', 0x60121a, { variance: 0.07 }),
    crimsonBright: paint('silk', 0xaa2c36, { variance: 0.06 }),
    goldEmbroidery: paint('silk', 0xd6ad46, { variance: 0.05 }),
    goldTassel: paint('silk', 0xc69834, { variance: 0.06 }),
    emeraldVelvet: paint('silk', 0x225a3c, { variance: 0.07 }),
    emeraldDeep: paint('silk', 0x163c28, { variance: 0.06 }),
    emeraldLight: paint('silk', 0x327852, { variance: 0.06 }),
    ivoryLinen: paint('silk', 0xe0d8c8, { variance: 0.04 }),
    creamSheet: paint('silk', 0xd4cab4, { variance: 0.05 }),
    prayerLeather: paint('silk', 0x4c2432, { variance: 0.06 }),
    pennantCrimson: paint('silk', 0xa6242c, { variance: 0.05 }),
    pennantAzure: paint('silk', 0x245294, { variance: 0.05 }),
    pennantGold: paint('silk', 0xd8b044, { variance: 0.05 }),

    // Plush ivory feather bolsters & cream fleece cushion
    featherIvory: paint('feather', 0xe4ddd0, { variance: 0.04 }),
    featherShade: paint('feather', 0xcbc2b0, { variance: 0.05 }),
    featherPiping: paint('feather', 0xd6b45a, { variance: 0.04 }),
    fleeceCream: paint('fur', 0xe4dac4, { variance: 0.06 }),
    fleeceOat: paint('fur', 0xcfbe9f, { variance: 0.06 }),
    fleeceTuft: paint('fur', 0xb6a282, { variance: 0.06 }),

    // Book bindings for scholar bookcase (rich gilt-spined grimoires)
    bookCrimson: paint('silk', 0x862028, { variance: 0.06 }),
    bookCobalt: paint('silk', 0x22467c, { variance: 0.06 }),
    bookEmerald: paint('silk', 0x24583c, { variance: 0.06 }),
    bookPlum: paint('silk', 0x522a5e, { variance: 0.06 }),
    bookUmber: paint('silk', 0x6c3e24, { variance: 0.06 }),
    bookOchre: paint('silk', 0x9c722c, { variance: 0.06 }),
    bookSlate: paint('silk', 0x384b5c, { variance: 0.06 }),
    bookTeal: paint('silk', 0x206064, { variance: 0.06 }),
    bookVellum: paint('plaster', 0xd6cbb0, { plane: 'xy', variance: 0.05 }),

    // Ivory, beeswax, parchment & alpine snow peaks
    ivoryCarved: paint('plaster', 0xe6dfd0, { plane: 'xy', variance: 0.04 }),
    ivoryShade: paint('plaster', 0xcbc1ac, { plane: 'xy', variance: 0.04 }),
    waxCream: paint('plaster', 0xe6dcbe, { plane: 'xy', variance: 0.04 }),
    waxShade: paint('plaster', 0xcbb890, { plane: 'xy', variance: 0.05 }),
    parchment: paint('plaster', 0xdfd0a8, { plane: 'xz', variance: 0.05 }),
    snowPeak: paint('plaster', 0xe4e8ec, { plane: 'xz', variance: 0.04 }),

    // Stone, marble, ashlar & topographic relief terrain
    marblePale: paint('ashlar', 0xd6d2c8, { plane: 'xz', blockW: 8, blockD: 8, mortar: false, variance: 0.04 }),
    marbleVein: paint('ashlar', 0xb6b4ae, { plane: 'xy', courseH: 4, blockW: 8, mortar: false, variance: 0.05 }),
    reliefRock: paint('ashlar', 0x706c66, { plane: 'xy', courseH: 3, blockW: 6, mortar: false, variance: 0.08 }),
    reliefRockDark: paint('ashlar', 0x4f4d4a, { plane: 'xy', courseH: 3, blockW: 6, mortar: false, variance: 0.08 }),
    reliefRiverBed: (x, y, z) => {
      const h = hash3(x, y, z, 193);
      return h > 0.6 ? 0x626c72 : (h > 0.25 ? 0x4e585e : 0x3e484e);
    },
    reliefPlain: paint('ashlar', 0xb8a478, { plane: 'xz', blockW: 6, blockD: 6, mortar: false, variance: 0.06 }),
    reliefBank: paint('ashlar', 0x947e56, { plane: 'xz', blockW: 5, blockD: 5, mortar: false, variance: 0.07 }),
    reliefPine: (x, y, z) => (hash3(x, y, z, 199) > 0.5 ? 0x3c6838 : 0x2a4e28),
    reliefForestHi: (x, y, z) => (hash3(x, y, z, 211) > 0.48 ? 0x4e7c44 : 0x385e32),
    keepStone: paint('ashlar', 0xc2bcb0, { plane: 'xy', courseH: 2, blockW: 4, mortar: false, variance: 0.05 }),

    // Translucent glass (silver-glass mirror, amber & emerald perfume phials, sconce rims)
    mirrorSilver: (x, y, z) => {
      const diag = (x + y * 0.72) % 14;
      if (diag >= 0 && diag < 2.2) return 0xdce8ee;
      if (diag >= 6 && diag < 7.2) return 0xc6d8e0;
      return hash2(x, y, 223) > 0.55 ? 0x9ab4c0 : 0x86a2b0;
    },
    glassAmber: (x, y, z) => (hash3(x, y, z, 227) > 0.48 ? 0xc47e28 : 0x9a5c1a),
    glassAmberHi: (x, y, z) => ((x + y) % 3 === 0 ? 0xe2a84a : 0xc47e28),
    glassEmerald: (x, y, z) => (hash3(x, y, z, 229) > 0.48 ? 0x328858 : 0x1f5e3a),
    glassCerulean: (x, y, z) => ((x + y + z) % 4 === 0 ? 0x9ce2ee : 0x5cb6dc),

    // Glazed ceramics (dry stoneware bowls, ring dish, academy specimen vase)
    glazeCobalt: paint('glaze', 0x264e88, { variance: 0.05 }),
    glazeCobaltRim: paint('glaze', 0x3b6cb2, { variance: 0.05 }),
    glazeStoneware: paint('glaze', 0xd6ccb6, { variance: 0.05 }),
    glazeStonewareIn: paint('glaze', 0xbcae92, { variance: 0.05 }),
    glazeTerracotta: paint('glaze', 0x9c5636, { variance: 0.06 }),
    glazeIvory: paint('glaze', 0xe2dcd0, { variance: 0.04 }),
    glazeRuby: paint('glaze', 0x9c1e2e, { variance: 0.05 }),
    glazeTeal: paint('glaze', 0x246e74, { variance: 0.05 }),

    // Warm candle flames & cerulean arcane sconce globes (channels <= 0xf0)
    flameBase: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xe0701e : 0xc44c18),
    flameTip: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xf0e49e : 0xf0c85c),
    globeCore: (x, y, z) => (((x + y + z) & 1) === 0 ? 0x8ce8f0 : 0x58c4ec),
    globeHalo: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xc6f0f0 : 0x7ad8ec),
    orrerySun: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xf0da88 : 0xe8a836),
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
 * Even-aligned 2x2x2 block stamper so slender rails, hooks, candles, and
 * glowing cores survive step=2 LOD1 downsampling with 100% 6-connected continuity.
 */
export function stampEven2(g, x, y, z, colorOrFn, matKey) {
  const bx = Math.floor(Math.round(x) / 2) * 2;
  const by = Math.floor(Math.round(y) / 2) * 2;
  const bz = Math.floor(Math.round(z) / 2) * 2;
  boxSafe(g, bx, by, bz, bx + 1, by + 1, bz + 1, colorOrFn, matKey);
}

/**
 * 6-connected even-aligned 2x2 tube path (guaranteed LOD1 survival).
 */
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
 * Even-aligned beeswax taper candle on a brass saucer with guaranteed 2x2x4
 * emissive_rune flame core so glow survives step=2 LOD1 downsampling.
 */
export function drawRoyalCandle(g, bx, yBase, bz, waxH, P, opts = {}) {
  const sx = Math.floor(Math.round(bx) / 2) * 2;
  const sz = Math.floor(Math.round(bz) / 2) * 2;
  const saucerR = opts.saucerR ?? 2;
  if (saucerR >= 2) {
    boxSafe(g, sx - saucerR, yBase, sz - saucerR, sx + 1 + saucerR, yBase + 1, sz + 1 + saucerR, P.brassDark, 'brass');
    boxSafe(g, sx - 1, yBase + 1, sz - 1, sx + 2, yBase + 1, sz + 2, P.brassBright, 'brass');
  } else {
    boxSafe(g, sx - 1, yBase, sz - 1, sx + 2, yBase + 1, sz + 2, P.brass, 'brass');
  }
  const yWaxStart = yBase + 2;
  const yWaxTop = yWaxStart + Math.max(2, waxH) - 1;
  boxSafe(g, sx, yWaxStart, sz, sx + 1, yWaxTop, sz + 1, P.waxCream, 'plaster');
  setSafe(g, sx + 1, Math.max(yWaxStart, yWaxTop - 1), sz + 1, P.waxShade, 'plaster');
  const fy0 = Math.ceil((yWaxTop + 1) / 2) * 2;
  if (fy0 > yWaxTop + 1) {
    boxSafe(g, sx, yWaxTop + 1, sz, sx + 1, fy0 - 1, sz + 1, P.waxCream, 'plaster');
  }
  boxSafe(g, sx, fy0, sz, sx + 1, fy0 + 1, sz + 1, P.flameBase, 'emissive_rune');
  boxSafe(g, sx, fy0 + 2, sz, sx + 1, fy0 + 3, sz + 1, P.flameTip, 'emissive_rune');
}

/**
 * Even-aligned brass corner lantern with 2x2x4 warm emissive_rune flame core.
 */
export function drawBrassCornerLantern(g, bx, yBase, bz, P) {
  const sx = Math.floor(Math.round(bx) / 2) * 2;
  const sz = Math.floor(Math.round(bz) / 2) * 2;
  // Base collar (6x6 -> sx-2..sx+3, sz-2..sz+3)
  boxSafe(g, sx - 2, yBase, sz - 2, sx + 3, yBase + 1, sz + 3, P.ironDark, 'iron');
  boxSafe(g, sx - 1, yBase + 2, sz - 1, sx + 2, yBase + 2, sz + 2, P.brass, 'brass');
  // Four slender brass frame posts
  for (const [ox, oz] of [[-2, -2], [3, -2], [-2, 3], [3, 3]]) {
    boxSafe(g, sx + ox, yBase + 2, sz + oz, sx + ox, yBase + 10, sz + oz, P.brassDark, 'brass');
  }
  // Seated beeswax candle & 2x2x4 emissive flame
  const fy0 = Math.ceil((yBase + 4) / 2) * 2;
  boxSafe(g, sx, yBase + 2, sz, sx + 1, fy0 - 1, sz + 1, P.waxCream, 'plaster');
  boxSafe(g, sx, fy0, sz, sx + 1, fy0 + 1, sz + 1, P.flameBase, 'emissive_rune');
  boxSafe(g, sx, fy0 + 2, sz, sx + 1, fy0 + 3, sz + 1, P.flameTip, 'emissive_rune');
  // Stepped pyramidal brass hood & finial
  boxSafe(g, sx - 2, yBase + 10, sz - 2, sx + 3, yBase + 11, sz + 3, P.brassDark, 'brass');
  boxSafe(g, sx - 1, yBase + 12, sz - 1, sx + 2, yBase + 13, sz + 2, P.brass, 'brass');
  boxSafe(g, sx, yBase + 14, sz, sx + 1, yBase + 15, sz + 1, P.brassBright, 'brass');
}

/**
 * Dry glazed stoneware bowl (dryShell style: open hollowed ceramic interior,
 * unglazed terracotta foot ring, zero static fluid).
 */
export function drawDryStonewareBowl(g, cx, yBase, cz, outerR, height, outerFn, rimFn, innerFn, P) {
  const icx = Math.floor(Math.round(cx) / 2) * 2 + 0.5;
  const icz = Math.floor(Math.round(cz) / 2) * 2 + 0.5;
  const footR = Math.max(2.0, outerR * 0.78);
  // Solid unglazed terracotta foot ring (even-aligned thickness >= 2)
  drawDisc(g, icx, yBase, icz, footR, P.glazeTerracotta, 'glaze');
  drawDisc(g, icx, yBase + 1, icz, footR + 0.6, outerFn, 'glaze');
  for (let dy = 2; dy <= height - 1; dy += 1) {
    const t = (dy - 1) / Math.max(1, height - 1);
    const rOut = lerp(footR + 0.6, outerR, t);
    const rIn = Math.max(1.2, rOut - 1.5);
    const ir = Math.ceil(rOut + 0.6);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= rOut + 0.14 && dist >= rIn) {
          const isRim = dy === height - 1;
          setSafe(g, icx + dx, yBase + dy, icz + dz, isRim ? rimFn : outerFn, 'glaze');
        } else if (dist < rIn && dy === 2) {
          // Glazed dry hollow floor inside the ceramic bowl
          setSafe(g, icx + dx, yBase + dy, icz + dz, innerFn, 'glaze');
        }
      }
    }
  }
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
 * and verifies downsampled LOD1 continuity so rawPruned === 0 across both tiers.
 */
export function finishRoyalProp(id, g, ctx = {}, extra = {}) {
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
  }
  return handle;
}
