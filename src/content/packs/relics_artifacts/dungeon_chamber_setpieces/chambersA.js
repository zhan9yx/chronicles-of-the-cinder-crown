/**
 * @file src/content/packs/relics_artifacts/dungeon_chamber_setpieces/chambersA.js
 * Shared pure-JS micro-voxel sculpting primitives, palettes & first 3 dungeon
 * chamber focal setpieces (vs = 0.03m):
 *   1. dng_iron_gibbet_prisoner_cage    (60 x 96 x 56 -> 1.80 x 2.88 x 1.68m)
 *   2. dng_runic_summoning_circle_dais  (96 x 48 x 96 -> 2.88 x 1.44 x 2.88m)
 *   3. dng_sunken_bell_reliquary_altar  (84 x 76 x 48 -> 2.52 x 2.28 x 1.44m)
 *
 * Pure JS, zero external engine imports, zero matte fallback, zero static
 * fluids, strictly 6-connected (rawPruned === 0) and grounded minY === 0 at
 * LOD0 & LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.03;

export const CANONICAL_DNG_MATERIALS = Object.freeze(new Set([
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
  'soil',
  'sand',
  'glaze',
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

export function hash3(x, y, z, seed = 97) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeHex(hex, factor) {
  const r = clamp(Math.round(((hex >> 16) & 255) * factor), 0, 0xf0);
  const g = clamp(Math.round(((hex >> 8) & 255) * factor), 0, 0xf0);
  const b = clamp(Math.round((hex & 255) * factor), 0, 0xf0);
  return (r << 16) | (g << 8) | b;
}

function dampBase(baseFn, dampTopY = 12, factor = 0.76) {
  return (x, y, z) => {
    const col = baseFn(x, y, z);
    if (y >= dampTopY) return col;
    return shadeHex(col, lerp(factor, 1.0, clamp(y / Math.max(1, dampTopY), 0, 1)));
  };
}

export function makeDngGrid(dimX, dimY, dimZ, materialKeys, voxelSizeMeters = VOXEL_SIZE) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_dungeon_chamber_setpieces`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_DNG_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_dungeon_chamber_setpieces`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

/**
 * Shared dungeon chamber palette library. All RGB channels are capped <= 0xf0
 * so vertex shading never overflows into byte-collapse darkness.
 */
export function makeDngPalettes() {
  return {
    // Basalt & dark dungeon slate masonry
    basaltXY: dampBase(paint('ashlar', 0x3b3f4a, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.08 }), 12, 0.76),
    basaltZY: dampBase(paint('ashlar', 0x343843, { plane: 'zy', courseH: 5, blockD: 8, variance: 0.08 }), 12, 0.76),
    basaltXZ: paint('ashlar', 0x454a57, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    basaltDarkXY: dampBase(paint('ashlar', 0x2a2d36, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.07 }), 10, 0.8),
    basaltDarkXZ: paint('ashlar', 0x2f333e, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.07 }),
    basaltTrim: paint('ashlar', 0x5c6272, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    basaltTrimXZ: paint('ashlar', 0x62697a, { plane: 'xz', blockW: 5, blockD: 5, mortar: false, variance: 0.06 }),

    // Faceted volcanic obsidian (cool slate-indigo highlights, never flat jet black)
    obsXY: dampBase(paint('ashlar', 0x262b3d, { plane: 'xy', courseH: 6, blockW: 7, mortar: false, variance: 0.08 }), 14, 0.82),
    obsZY: dampBase(paint('ashlar', 0x222636, { plane: 'zy', courseH: 6, blockD: 7, mortar: false, variance: 0.08 }), 14, 0.82),
    obsFacet: (x, y, z) => {
      const band = (Math.floor((x * 2 + y) / 5) + Math.floor(z / 4)) % 3;
      if (band === 0) return 0x363e5c;
      if (band === 1) return 0x292f48;
      return 0x465076;
    },
    obsEdge: (x, y, z) => (hash3(x, y, z, 37) > 0.5 ? 0x5e6a92 : 0x4c567a),
    obsGlaze: (x, y, z) => {
      const streak = Math.sin(y * 0.24 + (x + z) * 0.18);
      if (streak > 0.55) return 0x566494;
      if (streak < -0.35) return 0x2d3552;
      return 0x3f496e;
    },

    // Weathered gothic limestone (sunken bell crypt)
    limeXY: dampBase(paint('ashlar', 0xa8a596, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.07 }), 12, 0.7),
    limeZY: dampBase(paint('ashlar', 0x9b9888, { plane: 'zy', courseH: 4, blockD: 7, variance: 0.07 }), 12, 0.7),
    limeXZ: paint('ashlar', 0xb4b1a0, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 }),
    limeCarved: paint('ashlar', 0xc2beb0, { plane: 'xy', courseH: 4, blockW: 5, mortar: false, variance: 0.06 }),
    limeRecess: paint('ashlar', 0x6c6b60, { plane: 'xy', courseH: 4, blockW: 5, variance: 0.07 }),
    limeDamp: paint('ashlar', 0x687266, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.08 }),

    // Forged iron, dark steel, bronze, brass, gold & verdigris
    iron: paint('metal', 0x323742, { variance: 0.08 }),
    ironDark: paint('metal', 0x232730, { variance: 0.06 }),
    ironRust: (x, y, z) => {
      const n = hash3(x, y, z, 19);
      if (n > 0.78) return 0x583c2e;
      if (n < 0.25) return 0x292d36;
      return 0x383d48;
    },
    steel: paint('metal', 0x7c8696, { variance: 0.07 }),
    steelBright: paint('metal', 0xb0bac8, { variance: 0.05 }),
    bronze: paint('metal', 0x9c7238, { variance: 0.08 }),
    bronzeDark: paint('metal', 0x6d4e24, { variance: 0.08 }),
    bronzeBright: paint('metal', 0xc6964a, { variance: 0.06 }),
    brass: paint('metal', 0xcfa03e, { variance: 0.06 }),
    brassDark: paint('metal', 0x946f26, { variance: 0.07 }),
    brassBright: paint('metal', 0xe8c86a, { variance: 0.05 }),
    goldGilded: (x, y, z) => {
      const n = hash3(x, y, z, 59);
      if (n > 0.65) return 0xedd274;
      if (n < 0.25) return 0xc29230;
      return 0xdfb44c;
    },
    verdigris: paint('metal', 0x4b8779, { variance: 0.08 }),
    verdigrisDark: paint('metal', 0x336258, { variance: 0.08 }),
    verdigrisLight: paint('metal', 0x6ea898, { variance: 0.06 }),

    // Charred oak, dark mahogany, weathered endgrain
    oakCharXY: dampBase(paint('timber', 0x3a2b23, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.09 }), 10, 0.78),
    oakCharZY: dampBase(paint('timber', 0x33251e, { plane: 'zy', plankW: 3, plankLen: 12, variance: 0.09 }), 10, 0.78),
    oakCharXZ: paint('timber', 0x44332a, { plane: 'xz', plankW: 3, plankLen: 12, variance: 0.09 }),
    oakMidXY: paint('timber', 0x5c3e2b, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.08 }),
    oakMidXZ: paint('timber', 0x664530, { plane: 'xz', plankW: 3, plankLen: 12, variance: 0.08 }),
    mahogany: paint('timber', 0x5a2820, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.07 }),
    endgrain: paint('endgrain', 0x725238, { variance: 0.08 }),
    endgrainDark: paint('endgrain', 0x4e3726, { variance: 0.08 }),

    // Cloths, velvet, banners & liturgical embroidery
    bannerCrimson: paint('silk', 0x862426, { variance: 0.08 }),
    bannerCrimsonDark: paint('silk', 0x581618, { variance: 0.07 }),
    bannerGoldTrim: paint('silk', 0xc99c46, { variance: 0.06 }),
    indigoCloth: paint('silk', 0x2c3876, { variance: 0.08 }),
    indigoDark: paint('silk', 0x1e2654, { variance: 0.07 }),
    indigoTrim: paint('silk', 0x9aaec8, { variance: 0.06 }),
    indigoLight: paint('silk', 0x4456a4, { variance: 0.07 }),
    crimsonVelvet: paint('silk', 0x9a1e28, { variance: 0.07 }),
    crimsonDark: paint('silk', 0x6a121a, { variance: 0.07 }),
    crimsonTassel: paint('silk', 0xdcb452, { variance: 0.06 }),
    parchment: paint('plaster', 0xd8c8a2, { plane: 'xy', variance: 0.06 }),

    // Tallow wax, ash, moss, straw, ceramic
    tallowWax: paint('plaster', 0xe2d8be, { plane: 'xy', variance: 0.05 }),
    tallowDrip: paint('plaster', 0xcfc29e, { plane: 'xy', variance: 0.06 }),
    waxGlaze: (x, y, z) => (hash3(x, y, z, 71) > 0.5 ? 0xe8e0ca : 0xd4c8aa),
    ashSoil: paint('plaster', 0x383332, { plane: 'xz', variance: 0.09 }),
    charcoal: paint('plaster', 0x282426, { plane: 'xz', variance: 0.08 }),
    mossCrypt: (x, y, z) => (hash3(x, y, z, 43) > 0.5 ? 0x406e48 : 0x2d5235),
    mossBright: (x, y, z) => (hash3(x, y, z, 47) > 0.5 ? 0x568c5c : 0x427248),
    straw: paint('thatch', 0xb09454, { plane: 'xz', courseH: 2, blockW: 3, variance: 0.09 }),
    tileSlate: paint('ashlar', 0x3c4352, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.08 }),
    rubyGlaze: (x, y, z) => ((x + y + z) % 2 === 0 ? 0xc82a3a : 0x981c2a),
    jadeGlaze: (x, y, z) => ((x + y + z) % 2 === 0 ? 0x4ea892 : 0x348270),

    // Translucent glass & emissive runes (every RGB channel <= 0xf0)
    clearGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xc8e0e8 : 0xa6cad6,
    jadeGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xc4e8e4 : 0xa6dcd6,
    amberGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0c258 : 0xe08a30,
    emberCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe86e28 : 0xc43a1a,
    violetCrimsonRune: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xb4247c : 0x7c1ea8,
    violetCrimsonHot: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe054b0 : 0xaa36d4,
    paleJadeGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x78e8b8 : 0x4ccca0,
    paleJadeHot: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xb4f0d8 : 0x7ee8bc,
    ceruleanVioletRune: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x44b0f0 : 0x7e4ee8,
    ceruleanVioletHot: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x8ad4f0 : 0xac7cf0,
    amberTrapGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0a838 : 0xd86e20,
  };
}

export function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalCol(colorOrFn, ix, iy, iz), matKey);
  }
}

export function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.clear(ix, iy, iz);
  }
}

export function boxSafe(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, evalCol(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

export function clearBoxSafe(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  g.clearBox(ax, ay, az, bx, by, bz);
}

export function drawDisc(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.18) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawRingY(g, cx, y, cz, rIn, rOut, colorOrFn, matKey) {
  const ir = Math.ceil(rOut + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist >= rIn && dist <= rOut + 0.15) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawCylinderY(g, cx, y0, y1, cz, r0, r1, colorOrFn, matKey) {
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
        const d = (dx * dx) / Math.max(0.25, rx * rx)
          + (dy * dy) / Math.max(0.25, ry * ry)
          + (dz * dz) / Math.max(0.25, rz * rz);
        if (d <= 1.04) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

export function drawRoundedSlab(g, x0, z0, x1, z1, y0, y1, chamfer, colorOrFn, matKey) {
  for (let y = Math.round(y0); y <= Math.round(y1); y += 1) {
    for (let z = Math.round(z0); z <= Math.round(z1); z += 1) {
      for (let x = Math.round(x0); x <= Math.round(x1); x += 1) {
        const dx = Math.min(x - x0, x1 - x);
        const dz = Math.min(z - z0, z1 - z);
        if (dx + dz < chamfer) continue;
        setSafe(g, x, y, z, colorOrFn, matKey);
      }
    }
  }
}

/**
 * Strictly 6-connected tapered beam with optional mid-span bow so thin frames,
 * braces, horns, and arches survive LOD0 & LOD1 with zero pruning.
 */
export function drawBeam6(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.5));
  let prev = null;

  const stamp = (bx, by, bz, rad, t) => {
    if (rad <= 0.55) {
      setSafe(g, bx, by, bz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
      return;
    }
    const ir = Math.ceil(rad + 0.35);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= rad + 0.16) {
            setSafe(g, bx + ox, by + oy, bz + oz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
          }
        }
      }
    }
  };

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cur = [
      Math.round(p0[0] + dx * t + bendX * bow),
      Math.round(p0[1] + dy * t + bendY * bow),
      Math.round(p0[2] + dz * t + bendZ * bow),
    ];
    const r = lerp(r0, r1, t);

    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        stamp(px, py, pz, r, t);
      }
    }
    stamp(cur[0], cur[1], cur[2], r, t);
    prev = cur;
  }
}

/**
 * Heavy 6-connected forged-iron chain with alternating wider link collars so
 * diagonal anchors and vertical cage suspensions read crisply and survive LOD1.
 */
export function drawChain6(g, p0, p1, colorFn, collarFn, matKey = 'forged_metal', opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const dist = Math.hypot(dx, dy, dz);
  const bendY = opts.bendY ?? 0;
  const linkStep = opts.linkStep ?? 5;
  const baseR = opts.baseR ?? 0.92;
  const collarR = opts.collarR ?? 1.32;
  const steps = Math.max(1, Math.ceil(dist * 2.5));
  let prev = null;

  const stampBlock = (bx, by, bz, r, useCollar) => {
    const fn = useCollar ? collarFn : colorFn;
    if (r <= 1.0) {
      boxSafe(g, bx, by, bz, bx + 1, by + 1, bz + 1, fn, matKey);
      return;
    }
    const ir = Math.ceil(r + 0.25);
    for (let oy = -ir + 1; oy <= ir; oy += 1) {
      for (let oz = -ir + 1; oz <= ir; oz += 1) {
        for (let ox = -ir + 1; ox <= ir; ox += 1) {
          if (Math.hypot(ox - 0.5, oy - 0.5, oz - 0.5) <= r + 0.12) {
            setSafe(g, bx + ox, by + oy, bz + oz, fn, matKey);
          }
        }
      }
    }
  };

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cur = [
      Math.round(p0[0] + dx * t),
      Math.round(p0[1] + dy * t + bendY * bow),
      Math.round(p0[2] + dz * t),
    ];
    const phase = Math.floor((t * dist) / linkStep) % 2 === 0;
    const isLinkBump = (t * dist) % linkStep < 1.9;
    const r = isLinkBump && phase ? collarR : baseR;

    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        stampBlock(px, py, pz, baseR, false);
      }
    }
    stampBlock(cur[0], cur[1], cur[2], r, isLinkBump && phase);
    prev = cur;
  }
}

/**
 * Stamps a 2x2 even-aligned emissive rune block at `(bx, by, bz)` snapped onto
 * even voxel bin boundaries so LOD1 downsample(2) picks the glowing rune cell.
 */
export function stampEvenRuneY(g, x, yEven, z, colorFn, matKey = 'emissive_rune', depth = 2) {
  const bx = Math.floor(x / 2) * 2;
  const bz = Math.floor(z / 2) * 2;
  const y0 = yEven - (depth - 1);
  boxSafe(g, bx, y0, bz, bx + 1, yEven, bz + 1, colorFn, matKey);
}

/**
 * Draw a vertical candle with melted wax drip marks and a grounded glowing flame.
 */
export function drawCandle(g, cx, yBase, cz, height, waxFn, dripFn, flameFn, waxMat = 'plaster', dripMat = 'glaze') {
  boxSafe(g, cx, yBase, cz, cx + 1, yBase + height - 1, cz + 1, waxFn, waxMat);
  // Subtle drip blobs down alternating sides
  const dripH = Math.max(1, Math.floor(height * 0.45));
  setSafe(g, cx - 1, yBase + height - 2, cz, dripFn, dripMat);
  if (dripH >= 2) {
    boxSafe(g, cx + 1, yBase + height - 1 - dripH, cz + 2, cx + 1, yBase + height - 2, cz + 2, dripFn, dripMat);
  }
  // Wick + bright 2-vox wide flame core so LOD1 keeps the glow
  boxSafe(g, cx, yBase + height, cz, cx + 1, yBase + height + 1, cz + 1, flameFn, 'emissive_rune');
  setSafe(g, cx, yBase + height + 2, cz, flameFn, 'emissive_rune');
  setSafe(g, cx + 1, yBase + height + 2, cz, flameFn, 'emissive_rune');
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

export function finishDngProp(id, g, ctx = {}, extra = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const beforeCount = countOccupiedCells(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countOccupiedCells(g);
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

  const pruneStats = {
    before: beforeCount,
    after: afterCount,
    pruned: rawPruned,
  };
  const handle = finish(id, g, ctx, {
    ...extra,
    forbidStaticWater: true,
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: afterCount,
    pruneStats,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.forbidStaticWater = true;
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = afterCount;
    handle.object3D.userData.pruneStats = pruneStats;
  }
  return handle;
}

// ============================================================================
// 1. dng_iron_gibbet_prisoner_cage (60 x 96 x 56 -> 1.80 x 2.88 x 1.68m)
//    Heavy forged-iron & charred-oak dungeon gibbet stand suspending an
//    open-barred iron prisoner cage (2-vox bars & 6-connected chain) with
//    tattered banner cloth, ajar hinged door & brass padlock.
// ============================================================================
export function buildIronGibbetPrisonerCage(ctx = {}) {
  const id = 'dng_iron_gibbet_prisoner_cage';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain',
    'fabric', 'forged_metal', 'glass', 'iron',
    'metal', 'stone', 'thatch', 'timber',
  ];
  const g = makeDngGrid(64, 100, 60, mats, VOXEL_SIZE);
  const P = makeDngPalettes();

  // Occupied target: x: 2..61 (60 = 1.80m), y: 0..95 (96 = 2.88m), z: 2..57 (56 = 1.68m)
  // 1) Stepped damp dungeon flagstone & charred-oak plinth platform (y: 0..4)
  drawRoundedSlab(g, 2, 2, 61, 57, 0, 2, 5, (x, y, z) => {
    if (y === 0) return P.basaltDarkXZ(x, y, z);
    return (x === 2 || x === 61 || z === 2 || z === 57) ? P.basaltXY(x, y, z) : P.basaltXZ(x, y, z);
  }, 'stone');
  drawRoundedSlab(g, 4, 4, 59, 55, 3, 4, 4, (x, y, z) => {
    // Dressed ashlar outer curb around charred plank interior
    const rim = x <= 7 || x >= 56 || z <= 7 || z >= 52;
    return rim ? P.basaltTrimXZ(x, y, z) : P.basaltXZ(x, y, z);
  }, 'ashlar');
  // Recessed charred oak timber decking planks on main stand zone (y: 4..5)
  boxSafe(g, 6, 4, 14, 24, 5, 45, P.oakCharXZ, 'timber');
  for (let z = 16; z <= 42; z += 6) {
    boxSafe(g, 6, 5, z, 24, 5, z, P.oakCharXY, 'endgrain');
  }
  // Corner forged-iron base anchor brackets & brass stud rivets
  for (const [cx, cz] of [[5, 5], [56, 5], [5, 52], [56, 52]]) {
    boxSafe(g, cx, 3, cz, cx + 3, 5, cz + 3, P.ironDark, 'forged_metal');
    setSafe(g, cx + 1, 6, cz + 1, P.brassDark, 'brass');
    setSafe(g, cx + 2, 6, cz + 2, P.brassDark, 'brass');
  }
  // Heavy iron tie-down rings on platform deck near rear & under cage
  boxSafe(g, 46, 5, 11, 49, 6, 14, P.ironRust, 'iron');
  boxSafe(g, 46, 5, 45, 49, 6, 48, P.ironRust, 'iron');
  boxSafe(g, 11, 6, 16, 19, 6, 43, P.ironDark, 'iron');

  // 2) Heavy vertical charred-oak & iron-banded gibbet mast (x: 11..18, z: 26..33)
  boxSafe(g, 9, 5, 24, 20, 12, 35, P.ironDark, 'forged_metal');
  boxSafe(g, 10, 13, 25, 19, 15, 34, P.ironRust, 'iron');
  // Core charred oak post rising to y = 89
  boxSafe(g, 11, 13, 26, 18, 89, 33, (x, y, z) => (x === 11 || x === 18 ? P.oakCharZY(x, y, z) : P.oakCharXY(x, y, z)), 'timber');
  boxSafe(g, 12, 88, 27, 17, 90, 32, P.endgrainDark, 'endgrain');

  // Forged-iron collar straps with corner brass rivets along the mast
  for (const by of [24, 40, 56, 72, 80, 88]) {
    boxSafe(g, 10, by, 25, 19, by + 2, 34, by === 80 || by === 88 ? P.iron : P.ironRust, 'forged_metal');
    for (const [rx, rz] of [[10, 26], [19, 26], [10, 33], [19, 33]]) {
      setSafe(g, rx, by + 1, rz, P.brassDark, 'brass');
    }
  }
  // Iron finial spear cap on top of mast (reaches exact y = 95 -> 2.88m!)
  boxSafe(g, 12, 90, 27, 17, 91, 32, P.iron, 'forged_metal');
  boxSafe(g, 13, 92, 28, 16, 93, 31, P.ironRust, 'iron');
  boxSafe(g, 14, 94, 29, 15, 95, 30, P.steel, 'metal');

  // 3) Side-rear stabilizer struts + winch crank drum (storytelling counterweight!)
  drawBeam6(g, [14, 34, 26], [14, 5, 12], 2.0, 2.5, P.oakCharZY, 'timber');
  drawBeam6(g, [14, 34, 33], [14, 5, 47], 2.0, 2.5, P.oakCharZY, 'timber');
  drawBeam6(g, [11, 34, 29], [5, 5, 29], 1.8, 2.2, P.oakCharXY, 'timber');
  // Iron shoe straps gripping each diagonal strut base
  boxSafe(g, 11, 5, 9, 17, 9, 15, P.ironDark, 'forged_metal');
  boxSafe(g, 11, 5, 44, 17, 9, 50, P.ironDark, 'forged_metal');
  boxSafe(g, 4, 5, 26, 8, 9, 32, P.ironDark, 'forged_metal');

  // Winch drum on rear-side of mast (y: 26..31) with coiled steel chain & crank handle
  boxSafe(g, 8, 25, 26, 10, 32, 28, P.ironDark, 'forged_metal');
  boxSafe(g, 8, 25, 31, 10, 32, 33, P.ironDark, 'forged_metal');
  boxSafe(g, 6, 27, 27, 9, 30, 32, P.ironRust, 'iron');
  // Side spoked hand-crank wheel on +Z face of winch
  boxSafe(g, 6, 26, 33, 9, 31, 34, P.iron, 'forged_metal');
  boxSafe(g, 7, 29, 35, 8, 30, 36, P.brass, 'brass');
  boxSafe(g, 5, 28, 36, 7, 30, 37, P.oakMidXY, 'timber');
  // Tension cable rising from winch drum up to the arm pulley
  drawBeam6(g, [7, 31, 29], [10, 84, 29], 0.85, 0.85, P.iron, 'forged_metal');

  // 4) Heavy cantilevered gibbet cross-arm (x: 10..54, y: 82..87, z: 26..33)
  boxSafe(g, 10, 82, 26, 51, 87, 33, P.oakCharXY, 'timber');
  boxSafe(g, 50, 83, 27, 52, 86, 32, P.endgrain, 'endgrain');
  // Iron straps along cross-arm + tip scroll bumper
  for (const bx of [22, 32, 41, 49]) {
    boxSafe(g, bx, 81, 25, bx + 2, 88, 34, P.ironRust, 'forged_metal');
    setSafe(g, bx + 1, 84, 25, P.brassDark, 'brass');
    setSafe(g, bx + 1, 84, 34, P.brassDark, 'brass');
  }
  // Ornate scrolled iron finial extending to tip of arm
  drawBeam6(g, [51, 84, 29], [57, 87, 29], 1.4, 1.0, P.iron, 'forged_metal');
  boxSafe(g, 55, 83, 28, 57, 86, 31, P.ironDark, 'iron');
  // Upper tension iron diagonal tie-rod from mast crown down to arm outer collar
  drawBeam6(g, [18, 91, 29], [42, 88, 29], 1.15, 1.15, P.iron, 'forged_metal');
  // Heavy knee-brace timber + riveted gusset beneath cross-arm
  drawBeam6(g, [18, 56, 29], [36, 82, 29], 2.1, 2.0, P.oakCharXY, 'timber');
  boxSafe(g, 18, 53, 26, 22, 59, 33, P.ironDark, 'forged_metal');
  boxSafe(g, 33, 79, 26, 38, 84, 33, P.ironDark, 'forged_metal');
  // Pulley clevis & suspension wheel underneath cross-arm at cage center (x: 41..44, z: 28..31)
  boxSafe(g, 40, 76, 27, 45, 82, 32, P.ironDark, 'forged_metal');
  boxSafe(g, 41, 77, 28, 44, 80, 31, P.bronzeDark, 'brass');

  // 5) Small wrought-iron watch lantern hanging from rear short arm (x: 4..10, y: 60..76)
  boxSafe(g, 5, 76, 28, 11, 79, 31, P.ironDark, 'forged_metal');
  boxSafe(g, 6, 72, 28, 7, 76, 29, P.iron, 'forged_metal');
  // Lantern roof cap
  boxSafe(g, 4, 69, 26, 9, 71, 31, P.ironDark, 'forged_metal');
  // Corner posts + glass panes + warm cinder ember core
  for (const lx of [4, 9]) {
    for (const lz of [26, 31]) {
      boxSafe(g, lx, 62, lz, lx, 69, lz, P.iron, 'forged_metal');
    }
  }
  boxSafe(g, 4, 60, 26, 9, 62, 31, P.ironDark, 'forged_metal');
  boxSafe(g, 5, 63, 27, 8, 68, 30, P.clearGlass, 'glass');
  boxSafe(g, 6, 63, 28, 7, 68, 29, P.emberCore, 'emissive_rune');
  boxSafe(g, 6, 64, 28, 7, 67, 29, P.amberGlow, 'emissive_rune');

  // 6) Tattered crimson-ash dungeon banner hanging cleanly from underside of arm (x: 22..29, z: 33..34)
  boxSafe(g, 21, 80, 33, 30, 81, 34, P.brassDark, 'brass');
  for (let y = 47; y <= 79; y += 1) {
    for (let x = 22; x <= 29; x += 1) {
      // Tattered forked/ragged bottom fringe
      const distMid = Math.abs(x - 25.5);
      if (y < 51 && distMid < 1.3) continue;
      if (y < 49 && (x === 22 || x === 29)) continue;
      const flutter = y < 60 ? 34 : 33;
      const isEdge = x === 22 || x === 29;
      const isCross = (x >= 25 && x <= 26 && y >= 61 && y <= 73) || (y >= 67 && y <= 68 && x >= 23 && x <= 28);
      const col = isEdge
        ? P.bannerGoldTrim
        : isCross
          ? P.bannerGoldTrim
          : (y < 55 ? P.bannerCrimsonDark : P.bannerCrimson);
      setSafe(g, x, y, flutter, col, 'fabric');
      // Double-thick top half so LOD1 never drops the banner
      if (y >= 54) setSafe(g, x, y, flutter + 1, col, 'fabric');
    }
  }

  // 7) 6-connected heavy forged-iron suspension chain (x: 42..43, z: 28..29, y: 61..76)
  // Even-aligned 2x2 links with alternating wider link collars every 4 voxels
  for (let y = 60; y <= 76; y += 1) {
    const bump = (y % 4) < 2;
    if (bump) {
      boxSafe(g, 41, y, 28, 44, y, 31, P.ironRust, 'forged_metal');
    } else {
      boxSafe(g, 42, y, 28, 43, y, 31, P.ironDark, 'forged_metal');
    }
  }

  // 8) Open-barred iron prisoner cage suspended at center (cx = 42, cz = 29)
  //    Floor at y: 16..18 (0.48m off the stone!), Bars y: 19..49, Crown ribs y: 50..60
  const cgX0 = 30;
  const cgX1 = 55;
  const cgZ0 = 18;
  const cgZ1 = 41;
  const cgFloorY = 16;
  const cgTopY = 50;

  // Iron outer rim & slatted oak-and-iron cage floor
  drawRoundedSlab(g, cgX0, cgZ0, cgX1, cgZ1, cgFloorY, cgFloorY + 2, 3, P.ironDark, 'forged_metal');
  clearBoxSafe(g, cgX0 + 3, cgFloorY, cgZ0 + 3, cgX1 - 3, cgFloorY + 2, cgZ1 - 3);
  // Crossbars underneath floor so open slats read clearly from low angles
  for (let x = cgX0 + 4; x <= cgX1 - 4; x += 4) {
    boxSafe(g, x, cgFloorY, cgZ0 + 2, x + 1, cgFloorY + 1, cgZ1 - 2, P.ironRust, 'iron');
  }
  for (let z = cgZ0 + 4; z <= cgZ1 - 4; z += 4) {
    boxSafe(g, cgX0 + 2, cgFloorY + 1, z, cgX1 - 2, cgFloorY + 2, z + 1, P.oakCharXZ, 'timber');
  }
  // Upper crown collar ring (even-aligned 2-vox thick perimeter)
  drawRoundedSlab(g, cgX0, cgZ0, cgX1, cgZ1, cgTopY - 1, cgTopY + 1, 3, P.ironDark, 'forged_metal');
  clearBoxSafe(g, cgX0 + 2, cgTopY - 1, cgZ0 + 2, cgX1 - 2, cgTopY + 1, cgZ1 - 2);
  // Mid horizontal iron hoop bands with studs
  for (const hy of [26, 38]) {
    drawRoundedSlab(g, cgX0, cgZ0, cgX1, cgZ1, hy, hy + 1, 3, P.ironRust, 'forged_metal');
    clearBoxSafe(g, cgX0 + 2, hy, cgZ0 + 2, cgX1 - 2, hy + 1, cgZ1 - 2);
  }

  // Thick 2x2 corner posts
  for (const px of [cgX0, cgX1 - 1]) {
    for (const pz of [cgZ0, cgZ1 - 1]) {
      boxSafe(g, px, cgFloorY + 2, pz, px + 1, cgTopY, pz + 1, P.ironDark, 'forged_metal');
    }
  }
  // Vertical 2-vox-wide bars with clean open air gaps on back, left, right sides
  // Back wall (-Z)
  for (let x = cgX0 + 4; x <= cgX1 - 5; x += 4) {
    boxSafe(g, x, cgFloorY + 2, cgZ0, x + 1, cgTopY - 1, cgZ0 + 1, P.iron, 'iron');
  }
  // Left & Right walls (-X / +X)
  for (let z = cgZ0 + 4; z <= cgZ1 - 5; z += 4) {
    boxSafe(g, cgX0, cgFloorY + 2, z, cgX0 + 1, cgTopY - 1, z + 1, P.iron, 'iron');
    boxSafe(g, cgX1 - 1, cgFloorY + 2, z, cgX1, cgTopY - 1, z + 1, P.iron, 'iron');
  }
  // Front wall (+Z): flanking bars + slightly ajar hinged door frame
  for (const x of [cgX0 + 4, cgX1 - 5]) {
    boxSafe(g, x, cgFloorY + 2, cgZ1 - 1, x + 1, cgTopY - 1, cgZ1, P.iron, 'iron');
  }
  // Clear door doorway slightly on front so ajar door swings proud cleanly
  clearBoxSafe(g, cgX0 + 7, cgFloorY + 3, cgZ1 - 2, cgX1 - 7, cgTopY - 2, cgZ1 + 1);
  // Ajar hinged iron door (hinged at x = cgX0 + 6, swung out to z = cgZ1 + 2 at right side)
  boxSafe(g, cgX0 + 6, cgFloorY + 3, cgZ1, cgX0 + 7, cgTopY - 2, cgZ1 + 1, P.ironDark, 'forged_metal');
  boxSafe(g, cgX0 + 6, 23, cgZ1, cgX0 + 7, 24, cgZ1 + 2, P.brassDark, 'brass');
  boxSafe(g, cgX0 + 6, 42, cgZ1, cgX0 + 7, 43, cgZ1 + 2, P.brassDark, 'brass');
  for (let i = 0; i < 4; i += 1) {
    const dx = cgX0 + 7 + i * 3;
    const dz = cgZ1 + Math.round(i * 0.6);
    boxSafe(g, dx, cgFloorY + 3, dz, dx + 1, cgTopY - 2, dz + 1, P.ironRust, 'iron');
  }
  // Door horizontal latch frame angled out
  drawBeam6(g, [cgX0 + 7, cgFloorY + 3, cgZ1], [cgX0 + 18, cgFloorY + 3, cgZ1 + 2], 0.9, 0.9, P.ironDark, 'forged_metal');
  drawBeam6(g, [cgX0 + 7, 32, cgZ1], [cgX0 + 18, 32, cgZ1 + 2], 0.9, 0.9, P.ironDark, 'forged_metal');
  drawBeam6(g, [cgX0 + 7, cgTopY - 2, cgZ1], [cgX0 + 18, cgTopY - 2, cgZ1 + 2], 0.9, 0.9, P.ironDark, 'forged_metal');
  // Prominent iron & brass padlock hanging on door latch edge!
  boxSafe(g, cgX0 + 16, 30, cgZ1 + 2, cgX0 + 19, 34, cgZ1 + 4, P.brass, 'brass');
  boxSafe(g, cgX0 + 17, 34, cgZ1 + 3, cgX0 + 18, 36, cgZ1 + 3, P.steel, 'metal');
  setSafe(g, cgX0 + 17, 32, cgZ1 + 4, P.ironDark, 'iron');
  setSafe(g, cgX0 + 18, 31, cgZ1 + 4, P.ironDark, 'iron');

  // Sweeping dome-crown iron ribs converging cleanly into lifting hub (y: 50..60)
  const ribCorners = [
    [cgX0 + 1, cgZ0 + 1], [cgX1 - 2, cgZ0 + 1],
    [cgX0 + 1, cgZ1 - 2], [cgX1 - 2, cgZ1 - 2],
    [42, cgZ0 + 1], [42, cgZ1 - 2],
    [cgX0 + 1, 29], [cgX1 - 2, 29],
  ];
  for (const [rx, rz] of ribCorners) {
    drawBeam6(g, [rx, cgTopY, rz], [42, 60, 29], 1.15, 1.05, P.ironDark, 'forged_metal', { bendY: 3.5 });
  }
  boxSafe(g, 40, 58, 27, 45, 62, 32, P.ironDark, 'forged_metal');
  boxSafe(g, 41, 59, 28, 44, 61, 31, P.brassDark, 'brass');

  // Interior cage storytelling props grounded on cage slats: dry straw pile, iron shackle & bowl
  drawEllipsoid(g, cgX0 + 7, cgFloorY + 3, cgZ0 + 7, 4.2, 1.6, 3.6, P.straw, 'thatch');
  boxSafe(g, cgX1 - 9, cgFloorY + 3, cgZ0 + 8, cgX1 - 6, cgFloorY + 4, cgZ0 + 11, P.steel, 'metal');
  clearSafe(g, cgX1 - 8, cgFloorY + 4, cgZ0 + 9);
  clearSafe(g, cgX1 - 7, cgFloorY + 4, cgZ0 + 10);
  // Manacle ring & stub chain on inside floor corner
  boxSafe(g, cgX0 + 12, cgFloorY + 3, cgZ1 - 9, cgX0 + 15, cgFloorY + 4, cgZ1 - 6, P.ironRust, 'iron');
  clearBoxSafe(g, cgX0 + 13, cgFloorY + 3, cgZ1 - 8, cgX0 + 14, cgFloorY + 4, cgZ1 - 7);

  // Small rusted iron chain link piles & stray shackle ring resting near mast base on ground
  boxSafe(g, 24, 5, 44, 29, 6, 49, P.ironRust, 'iron');
  boxSafe(g, 25, 6, 45, 28, 7, 48, P.ironDark, 'forged_metal');
  boxSafe(g, 48, 5, 9, 53, 6, 13, P.ironRust, 'iron');
  clearBoxSafe(g, 50, 5, 10, 51, 6, 12);

  return finishDngProp(id, g, ctx, {
    role: 'iron_gibbet_prisoner_cage',
    forbidStaticWater: true,
    fluidContainers: Object.freeze([]),
  });
}

// ============================================================================
// 2. dng_runic_summoning_circle_dais (96 x 48 x 96 -> 2.88 x 1.44 x 2.88m)
//    Stepped circular dark-basalt ritual summoning dais inlaid with even-aligned
//    2-vox deep glowing violet-crimson emissive_rune geometric star circles,
//    4 corner tallow-candle pedestals & central horned iron censer.
// ============================================================================
export function buildRunicSummoningCircleDais(ctx = {}) {
  const id = 'dng_runic_summoning_circle_dais';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'forged_metal',
    'glaze', 'iron', 'plaster', 'soil',
    'stone', 'tile',
  ];
  const g = makeDngGrid(100, 52, 100, mats, VOXEL_SIZE);
  const P = makeDngPalettes();
  const cx = 49.5;
  const cz = 49.5;

  // Occupied target: x: 2..97 (96 = 2.88m), y: 0..47 (48 = 1.44m), z: 2..97 (96 = 2.88m)
  // Step tops locked to EVEN Y (y = 4, y = 10, y = 16) so 2-vox emissive inlays win downsample(2)!
  // 1) Tier 1: Rough dark-basalt circular plinth (y: 0..4, r = 47.6 -> spans 2..97)
  for (let y = 0; y <= 4; y += 1) {
    for (let z = 2; z <= 97; z += 1) {
      for (let x = 2; x <= 97; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > 47.8) continue;
        const isEdge = r > 45.6;
        const col = y === 0 ? P.basaltDarkXZ(x, y, z) : (isEdge ? P.basaltXY(x, y, z) : P.basaltXZ(x, y, z));
        setSafe(g, x, y, z, col, y === 4 && !isEdge ? 'ashlar' : 'stone');
      }
    }
  }
  // 4 cardinal ritual stair treads stepping from Tier 1 to Tier 2 (y: 5..7)
  for (const [sx, sz, hw, hd] of [[49.5, 9, 8, 5], [49.5, 90, 8, 5], [9, 49.5, 5, 8], [90, 49.5, 5, 8]]) {
    boxSafe(g, sx - hw, 5, sz - hd, sx + hw, 7, sz + hd, P.basaltTrimXZ, 'ashlar');
    boxSafe(g, sx - hw + 1, 7, sz - hd + 1, sx + hw - 1, 7, sz + hd - 1, P.tileSlate, 'tile');
  }

  // 2) Tier 2: Dressed ashlar middle terrace (y: 5..10, r = 40.5)
  for (let y = 5; y <= 10; y += 1) {
    for (let z = 8; z <= 91; z += 1) {
      for (let x = 8; x <= 91; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > 40.8) continue;
        const ang = Math.atan2(dz, dx);
        const radialJoint = Math.abs(Math.sin(ang * 8)) < 0.04 && r > 33;
        const isRim = r > 38.6 && y === 10;
        const col = radialJoint ? P.basaltDarkXZ(x, y, z) : (isRim ? P.basaltTrimXZ(x, y, z) : (y === 10 ? P.tileSlate(x, y, z) : P.basaltXY(x, y, z)));
        setSafe(g, x, y, z, col, y === 10 && !isRim ? 'tile' : 'ashlar');
      }
    }
  }
  // Brass ring trim inlay bordering Tier 2 outer edge
  drawRingY(g, cx, 10, cz, 39.0, 39.9, P.bronzeDark, 'brass');
  // Even-aligned 2-vox glowing violet-crimson outer rune ring on Tier 2 (y = 9..10)
  for (let z = 10; z <= 88; z += 2) {
    for (let x = 10; x <= 88; x += 2) {
      const r = Math.hypot((x + 0.5) - cx, (z + 0.5) - cz);
      if (r >= 35.0 && r <= 37.3) {
        const ang = Math.atan2((z + 0.5) - cz, (x + 0.5) - cx);
        // Continuous outer band interrupted cleanly by subtle rune glyph cadence
        const notch = Math.abs(Math.sin(ang * 12)) > 0.22;
        if (notch) {
          stampEvenRuneY(g, x, 10, z, P.violetCrimsonRune, 'emissive_rune', 2);
        }
      }
    }
  }

  // 3) Tier 3: Inner ritual sanctuary deck (y: 11..16, r = 32.5)
  for (let y = 11; y <= 16; y += 1) {
    for (let z = 16; z <= 83; z += 1) {
      for (let x = 16; x <= 83; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > 32.8) continue;
        const isRim = r > 30.8;
        const col = isRim
          ? P.basaltTrim(x, y, z)
          : (y === 16 ? P.obsFacet(x, y, z) : P.basaltDarkXY(x, y, z));
        setSafe(g, x, y, z, col, y === 16 ? 'tile' : 'stone');
      }
    }
  }
  // Ornate brass border curb + cardinal bronze clamping plates around inner deck
  drawRingY(g, cx, 16, cz, 30.2, 31.4, P.bronze, 'brass');
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    const bx = Math.round(cx + Math.cos(a) * 31.2);
    const bz = Math.round(cz + Math.sin(a) * 31.2);
    boxSafe(g, bx - 2, 13, bz - 2, bx + 2, 16, bz + 2, P.bronzeDark, 'brass');
    boxSafe(g, bx - 1, 16, bz - 1, bx + 1, 17, bz + 1, P.brassBright, 'brass');
  }

  // Even-aligned 2-vox deep glowing violet-crimson summoning star circle on y = 15..16
  // Inner circle (r = 25.0..27.3)
  for (let z = 20; z <= 78; z += 2) {
    for (let x = 20; x <= 78; x += 2) {
      const r = Math.hypot((x + 0.5) - cx, (z + 0.5) - cz);
      if (r >= 25.0 && r <= 27.3) {
        stampEvenRuneY(g, x, 16, z, P.violetCrimsonRune, 'emissive_rune', 2);
      } else if (r >= 12.2 && r <= 14.3) {
        stampEvenRuneY(g, x, 16, z, P.violetCrimsonHot, 'emissive_rune', 2);
      }
    }
  }
  // Helper: draw thick even-aligned 2x2 rune line segment between two circle vertices
  const drawRuneLine = (x0, z0, x1, z1, hot = false) => {
    const dist = Math.hypot(x1 - x0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 1.4));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const pz = z0 + (z1 - z0) * t;
      stampEvenRuneY(g, px, 16, pz, hot ? P.violetCrimsonHot : P.violetCrimsonRune, 'emissive_rune', 2);
    }
  };
  // Interlocking double-square octagram (8-pointed arcane summoning star!)
  const starR = 25.6;
  const ptsA = [0, 1, 2, 3].map((k) => {
    const a = (k * Math.PI) / 2;
    return [cx + Math.cos(a) * starR, cz + Math.sin(a) * starR];
  });
  const ptsB = [0, 1, 2, 3].map((k) => {
    const a = Math.PI / 4 + (k * Math.PI) / 2;
    return [cx + Math.cos(a) * starR, cz + Math.sin(a) * starR];
  });
  for (let k = 0; k < 4; k += 1) {
    drawRuneLine(ptsA[k][0], ptsA[k][1], ptsA[(k + 1) % 4][0], ptsA[(k + 1) % 4][1], false);
    drawRuneLine(ptsB[k][0], ptsB[k][1], ptsB[(k + 1) % 4][0], ptsB[(k + 1) % 4][1], true);
  }
  // Ash soot pockets dusting crevices near outer steps
  for (let k = 0; k < 6; k += 1) {
    const a = 0.4 + k * 1.05;
    const sx = cx + Math.cos(a) * 43.2;
    const sz = cz + Math.sin(a) * 43.2;
    drawDisc(g, sx, 5, sz, 2.0, P.ashSoil, 'soil');
  }

  // 4) 4 Corner tallow-candle pedestals on Tier 2 diagonals (radius = 31.8 -> sits outside inner deck!)
  const pedOffsets = [
    [-25, -25], [25, -25], [-25, 25], [25, 25],
  ];
  for (const [ox, oz] of pedOffsets) {
    const px = Math.round(cx + ox);
    const pz = Math.round(cz + oz);
    // Stepped basalt & iron pedestal base grounded at Tier 2 (y = 11)
    boxSafe(g, px - 5, 11, pz - 5, px + 5, 13, pz + 5, P.basaltXY, 'stone');
    boxSafe(g, px - 4, 14, pz - 4, px + 4, 15, pz + 4, P.bronzeDark, 'brass');
    // Fluted square-chamfered shaft rising to y = 27
    drawRoundedSlab(g, px - 3, pz - 3, px + 3, pz + 3, 16, 26, 1, P.obsXY, 'ashlar');
    // Glowing tiny rune pips inlaid on shaft sides
    setSafe(g, px, 20, pz + 3, P.violetCrimsonRune, 'emissive_rune');
    setSafe(g, px, 21, pz + 3, P.violetCrimsonRune, 'emissive_rune');
    setSafe(g, px, 20, pz - 3, P.violetCrimsonRune, 'emissive_rune');
    setSafe(g, px, 21, pz - 3, P.violetCrimsonRune, 'emissive_rune');
    // Flared wrought-iron candle pan sconce
    boxSafe(g, px - 4, 27, pz - 4, px + 4, 28, pz + 4, P.ironDark, 'forged_metal');
    boxSafe(g, px - 5, 28, pz - 5, px + 5, 29, pz + 5, P.ironRust, 'iron');
    clearBoxSafe(g, px - 3, 29, pz - 3, px + 3, 29, pz + 3);
    // Wax pool base & trio of staggered tallow candles with warm amber flames!
    boxSafe(g, px - 3, 29, pz - 3, px + 3, 29, pz + 3, P.waxGlaze, 'glaze');
    drawCandle(g, px - 2, 30, pz - 2, 6, P.tallowWax, P.tallowDrip, P.amberGlow);
    drawCandle(g, px + 1, 30, pz - 1, 9, P.tallowWax, P.tallowDrip, P.amberGlow);
    drawCandle(g, px - 1, 30, pz + 1, 4, P.tallowWax, P.tallowDrip, P.amberGlow);
  }

  // 5) Central horned forged-iron ritual censer (y: 17..47 -> exact 1.44m!)
  // Stepped obsidian/brass center collar
  drawCylinderY(g, cx, 17, 19, cz, 10.5, 9.2, P.basaltDarkXY, 'stone');
  drawRingY(g, cx, 19, cz, 7.6, 9.6, P.bronze, 'brass');
  drawCylinderY(g, cx, 20, 22, cz, 7.4, 5.2, P.ironDark, 'forged_metal');
  // 4 sweeping clawed iron tripod/quad feet gripping deck
  for (let k = 0; k < 4; k += 1) {
    const a = (k * Math.PI) / 2 + Math.PI / 4;
    const fx = cx + Math.cos(a) * 10.5;
    const fz = cz + Math.sin(a) * 10.5;
    const rx = cx + Math.cos(a) * 5.0;
    const rz = cz + Math.sin(a) * 5.0;
    drawBeam6(g, [fx, 17, fz], [rx, 26, rz], 1.5, 1.3, P.ironRust, 'forged_metal', { bendY: 2.0 });
    boxSafe(g, fx - 1, 17, fz - 1, fx + 1, 18, fz + 1, P.bronzeDark, 'brass');
  }
  // Fluted iron firebowl (dry open interior holding charcoal ash & glowing ritual ember bed)
  for (let y = 23; y <= 31; y += 1) {
    const t = (y - 23) / 8;
    const rOut = lerp(4.8, 9.4, Math.sin(t * Math.PI * 0.52));
    drawRingY(g, cx, y, cz, y >= 27 ? rOut - 2.3 : 0, rOut, y === 31 ? P.bronze : P.ironDark, y === 31 ? 'brass' : 'forged_metal');
  }
  // Charcoal mound + violet-crimson glowing ritual coals inside the dry bowl
  drawDisc(g, cx, 27, cz, 6.2, P.charcoal, 'soil');
  drawDisc(g, cx, 28, cz, 4.6, P.ashSoil, 'soil');
  for (let z = Math.floor(cz - 3); z <= Math.ceil(cz + 3); z += 2) {
    for (let x = Math.floor(cx - 3); x <= Math.ceil(cx + 3); x += 2) {
      if (Math.hypot((x + 0.5) - cx, (z + 0.5) - cz) <= 3.6) {
        stampEvenRuneY(g, x, 30, z, P.violetCrimsonHot, 'emissive_rune', 2);
      }
    }
  }
  // 4 sweeping curved demonic iron horns rising symmetrically from bowl rim up to exact y = 47 (1.44m!)
  for (let k = 0; k < 4; k += 1) {
    const a = (k * Math.PI) / 2;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const pStart = [cx + cosA * 8.2, 30, cz + sinA * 8.2];
    const pMid = [cx + cosA * 12.6, 38, cz + sinA * 12.6];
    const pTip = [cx + cosA * 6.8, 46, cz + sinA * 6.8];
    drawBeam6(g, pStart, pMid, 1.55, 1.25, P.ironDark, 'forged_metal', { bendY: -1.5 });
    drawBeam6(g, pMid, pTip, 1.2, 0.8, P.iron, 'iron', { bendY: 1.5 });
    // Clamp top voxel to y <= 47 to guarantee exact 1.44m ceiling
    clearBoxSafe(g, pTip[0] - 2, 48, pTip[2] - 2, pTip[0] + 2, 51, pTip[2] + 2);
    // Brass binding band on mid horn
    boxSafe(g, pMid[0] - 1, pMid[1] - 1, pMid[2] - 1, pMid[0] + 1, pMid[1] + 1, pMid[2] + 1, P.brass, 'brass');
    // Inner iron prong holding the central glowing crimson ritual focus shard
    drawBeam6(g, [cx + cosA * 5.2, 29, cz + sinA * 5.2], [cx + cosA * 2.2, 37, cz + sinA * 2.2], 0.95, 0.85, P.iron, 'forged_metal');
  }
  // Faceted glowing crimson-violet summoning shard cradled at center (y: 34..43)
  drawEllipsoid(g, cx, 38.5, cz, 2.5, 4.4, 2.5, P.violetCrimsonHot, 'emissive_rune');
  boxSafe(g, Math.floor(cx), 34, Math.floor(cz), Math.ceil(cx), 43, Math.ceil(cz), P.violetCrimsonHot, 'emissive_rune');

  return finishDngProp(id, g, ctx, {
    role: 'runic_summoning_circle_dais',
    forbidStaticWater: true,
    fluidContainers: Object.freeze([]),
  });
}

// ============================================================================
// 3. dng_sunken_bell_reliquary_altar (84 x 76 x 48 -> 2.52 x 2.28 x 1.44m)
//    Mossy carved-limestone gothic crypt reliquary table housing a translucent
//    glass-and-verdigris shrine case containing a gilded ceremonial bell-chalice,
//    glowing pale-jade emissive_rune vigil tapers & draped indigo altar cloth.
// ============================================================================
export function buildSunkenBellReliquaryAltar(ctx = {}) {
  const id = 'dng_sunken_bell_reliquary_altar';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'fabric',
    'foliage', 'forged_metal', 'glass', 'glaze',
    'plaster', 'silk', 'soil', 'stone',
  ];
  const g = makeDngGrid(88, 80, 52, mats, VOXEL_SIZE);
  const P = makeDngPalettes();

  // Occupied target: x: 2..85 (84 = 2.52m), y: 0..75 (76 = 2.28m), z: 2..49 (48 = 1.44m)
  // 1) Stepped damp gothic limestone plinth with mossy crypt crevices (y: 0..6)
  drawRoundedSlab(g, 2, 2, 85, 49, 0, 2, 3, (x, y, z) => (
    y === 0 ? P.limeDamp(x, y, z) : P.limeXY(x, y, z)
  ), 'stone');
  drawRoundedSlab(g, 4, 5, 83, 46, 3, 5, 2, (x, y, z) => (
    y === 5 ? P.limeXZ(x, y, z) : P.limeZY(x, y, z)
  ), 'ashlar');
  // Front & rear recessed kneeling step bevels
  boxSafe(g, 20, 3, 47, 67, 3, 49, P.limeCarved, 'ashlar');
  boxSafe(g, 20, 3, 2, 67, 3, 4, P.limeCarved, 'ashlar');

  // Damp soil & creeping moss tufts hugging lower plinth corners
  const mossClusters = [
    [4, 3, 46], [9, 6, 44], [79, 3, 46], [74, 6, 44],
    [5, 3, 4], [81, 3, 5], [16, 6, 42], [68, 6, 42],
    [4, 6, 26], [83, 6, 22], [11, 6, 8], [76, 6, 8],
  ];
  for (const [mx, my, mz] of mossClusters) {
    drawEllipsoid(g, mx, my, mz, 2.2, 1.0, 1.8, P.mossCrypt, 'foliage');
    setSafe(g, mx, my - 1, mz, P.ashSoil, 'soil');
    setSafe(g, mx + 1, my, mz, P.mossBright, 'foliage');
  }

  // 2) Carved gothic altar table body with recessed trefoil lancet arcades (y: 6..32)
  boxSafe(g, 9, 6, 10, 78, 28, 41, (x, y, z) => (
    x === 9 || x === 78 ? P.limeZY(x, y, z) : P.limeXY(x, y, z)
  ), 'stone');
  // Carved recessed gothic blind-arcade niches along front (+Z) and rear (-Z)
  for (let i = 0; i < 6; i += 1) {
    const nx = 14 + i * 10;
    // Front arch recess
    clearBoxSafe(g, nx, 11, 39, nx + 5, 22, 41);
    boxSafe(g, nx, 11, 38, nx + 5, 22, 38, P.limeRecess, 'ashlar');
    // Pointed gothic arch top bevel
    boxSafe(g, nx, 22, 39, nx, 23, 40, P.limeCarved, 'ashlar');
    boxSafe(g, nx + 5, 22, 39, nx + 5, 23, 40, P.limeCarved, 'ashlar');
    // Rear arch recess
    clearBoxSafe(g, nx, 11, 10, nx + 5, 22, 12);
    boxSafe(g, nx, 11, 13, nx + 5, 22, 13, P.limeRecess, 'ashlar');
    // Slender limestone colonnettes framing each arch
    boxSafe(g, nx - 2, 10, 40, nx - 1, 25, 42, P.limeCarved, 'ashlar');
    boxSafe(g, nx - 2, 10, 9, nx - 1, 25, 11, P.limeCarved, 'ashlar');
  }
  // End colonnettes on right side + carved blind-arcade niches on -X and +X side faces!
  boxSafe(g, 72, 10, 40, 73, 25, 42, P.limeCarved, 'ashlar');
  boxSafe(g, 72, 10, 9, 73, 25, 11, P.limeCarved, 'ashlar');
  for (const sideZ of [16, 28]) {
    // Left (-X) gothic niche
    clearBoxSafe(g, 9, 11, sideZ, 11, 22, sideZ + 6);
    boxSafe(g, 12, 11, sideZ, 12, 22, sideZ + 6, P.limeRecess, 'ashlar');
    boxSafe(g, 9, 22, sideZ, 10, 23, sideZ, P.limeCarved, 'ashlar');
    boxSafe(g, 9, 22, sideZ + 6, 10, 23, sideZ + 6, P.limeCarved, 'ashlar');
    // Right (+X) gothic niche
    clearBoxSafe(g, 76, 11, sideZ, 78, 22, sideZ + 6);
    boxSafe(g, 75, 11, sideZ, 75, 22, sideZ + 6, P.limeRecess, 'ashlar');
    boxSafe(g, 77, 22, sideZ, 78, 23, sideZ, P.limeCarved, 'ashlar');
    boxSafe(g, 77, 22, sideZ + 6, 78, 23, sideZ + 6, P.limeCarved, 'ashlar');
  }
  for (const cz of [14, 25, 36]) {
    boxSafe(g, 8, 10, cz, 10, 25, cz + 1, P.limeCarved, 'ashlar');
    boxSafe(g, 77, 10, cz, 79, 25, cz + 1, P.limeCarved, 'ashlar');
  }
  // Heavy beveled mensa altar slab (y: 28..32 -> top y = 32 EVEN!)
  boxSafe(g, 6, 28, 8, 81, 29, 43, P.limeZY, 'ashlar');
  boxSafe(g, 4, 30, 6, 83, 32, 45, (x, y, z) => (
    y === 32 ? P.limeXZ(x, y, z) : P.limeCarved(x, y, z)
  ), 'ashlar');
  // Trailing moss over tabletop edge lip
  drawEllipsoid(g, 9, 32, 44, 2.2, 1.0, 1.2, P.mossBright, 'foliage');
  drawEllipsoid(g, 77, 32, 7, 2.0, 0.9, 1.2, P.mossCrypt, 'foliage');

  // 3) Draped indigo altar cloth with silver-embroidered hem & bell-order crest (x: 27..60)
  // Top runner across y = 33
  boxSafe(g, 26, 33, 6, 61, 33, 45, (x, y, z) => (
    x === 26 || x === 61 ? P.indigoTrim(x, y, z) : P.indigoCloth(x, y, z)
  ), 'fabric');
  // Cascading front drape (+Z = 45..46) & rear drape (-Z = 5..6)
  for (let y = 13; y <= 32; y += 1) {
    for (let x = 26; x <= 61; x += 1) {
      const pleat = Math.floor((x - 26) / 3) % 2 === 0;
      const isBorder = x === 26 || x === 27 || x === 60 || x === 61 || y === 15 || y === 16;
      const isFringe = y <= 14;
      // Classic curved ceremonial bell silhouette + crown loop + hanging clapper ball!
      const bx = Math.abs(x - 43.5);
      const by = y - 22;
      const isCrown = bx <= 1.6 && by >= 5 && by <= 6;
      const isShoulder = by >= 2 && by <= 4 && bx <= (3.2 + (4 - by) * 0.45);
      const isWaist = by >= -1 && by <= 1 && bx <= (4.2 + (1 - by) * 0.45);
      const isSkirtRim = (by === -2 && bx <= 6.2) || (by === -3 && bx <= 6.8);
      const isClapper = by === -4 && bx <= 1.4;
      const isBellEmblem = isCrown || isShoulder || isWaist || isSkirtRim || isClapper;

      if (isFringe && (x % 2 === 0)) continue; // notched tassel fringe!
      const col = isBellEmblem
        ? P.brassBright
        : isBorder || isFringe
          ? P.indigoTrim
          : (pleat ? P.indigoCloth : P.indigoDark);
      const mat = (isBellEmblem || isBorder || isFringe) ? 'silk' : 'fabric';
      setSafe(g, x, y, 45, col, mat);
      if (y >= 16) setSafe(g, x, y, 46, col, mat);
      // Rear drape
      const rCol = (isBorder || isFringe) ? P.indigoTrim : (pleat ? P.indigoCloth : P.indigoDark);
      setSafe(g, x, y, 6, rCol, (isBorder || isFringe) ? 'silk' : 'fabric');
      if (y >= 16) setSafe(g, x, y, 5, rCol, (isBorder || isFringe) ? 'silk' : 'fabric');
    }
  }

  // 4) Flanking gothic limestone pedestals & wrought-verdigris vigil candelabra
  //    holding pale-jade emissive_rune vigil tapers!
  for (const sideX of [10, 77]) {
    boxSafe(g, sideX - 4, 33, 21, sideX + 4, 35, 29, P.limeCarved, 'ashlar');
    boxSafe(g, sideX - 3, 36, 22, sideX + 3, 38, 28, P.verdigrisDark, 'brass');
    // Verdigris central stem + branching side candle cups
    boxSafe(g, sideX - 1, 39, 24, sideX + 1, 49, 26, P.verdigris, 'brass');
    // Front & rear branch arms
    drawBeam6(g, [sideX, 42, 25], [sideX, 46, 17], 0.9, 0.85, P.verdigrisLight, 'brass');
    drawBeam6(g, [sideX, 42, 25], [sideX, 46, 33], 0.9, 0.85, P.verdigrisLight, 'brass');
    // Sconce drip pans
    boxSafe(g, sideX - 2, 49, 23, sideX + 2, 50, 27, P.brass, 'brass');
    boxSafe(g, sideX - 2, 46, 15, sideX + 2, 47, 19, P.brass, 'brass');
    boxSafe(g, sideX - 2, 46, 31, sideX + 2, 47, 35, P.brass, 'brass');
    // Glowing pale-jade vigil tapers!
    drawCandle(g, sideX - 1, 51, 24, 9, P.tallowWax, P.tallowDrip, P.paleJadeHot);
    drawCandle(g, sideX - 1, 48, 16, 6, P.tallowWax, P.tallowDrip, P.paleJadeGlow);
    drawCandle(g, sideX - 1, 48, 32, 7, P.tallowWax, P.tallowDrip, P.paleJadeGlow);
  }

  // Secondary tabletop relics on altar wings: ancient scroll & incense stone bowl
  // Left wing: bound liturgical indigo tome with gold clasp
  boxSafe(g, 16, 33, 33, 23, 35, 41, P.indigoDark, 'fabric');
  boxSafe(g, 17, 34, 34, 22, 34, 40, P.parchment, 'plaster');
  boxSafe(g, 16, 35, 36, 23, 35, 38, P.brassBright, 'brass');
  // Right wing: shallow offering bowl with jade moss & ash
  drawCylinderY(g, 68, 33, 35, 37, 2.8, 3.6, P.limeCarved, 'ashlar');
  drawDisc(g, 68, 35, 37, 2.4, P.ashSoil, 'soil');
  drawDisc(g, 68, 36, 37, 1.4, P.jadeGlaze, 'glaze');

  // 5) Translucent glass-and-verdigris shrine display case (x: 24..63, z: 13..37, y: 34..75)
  const scX0 = 24;
  const scX1 = 63;
  const scZ0 = 13;
  const scZ1 = 37;
  const scBaseY = 34;
  const scRoofBaseY = 58;

  // Heavy oxidized verdigris frame sill grounded directly onto tabletop cloth
  drawRoundedSlab(g, scX0, scZ0, scX1, scZ1, scBaseY, scBaseY + 2, 1, P.verdigrisDark, 'brass');
  boxSafe(g, scX0 + 1, scBaseY + 2, scZ0 + 1, scX1 - 1, scBaseY + 2, scZ1 - 1, P.indigoDark, 'silk');
  // Brass inner molding trim frame
  boxSafe(g, scX0 + 1, scBaseY + 3, scZ0 + 1, scX1 - 1, scBaseY + 3, scZ0 + 1, P.brass, 'brass');
  boxSafe(g, scX0 + 1, scBaseY + 3, scZ1 - 1, scX1 - 1, scBaseY + 3, scZ1 - 1, P.brass, 'brass');

  // 4 corner 2x2 verdigris mullions + 2 mid front/back slender gothic mullions
  for (const cx of [scX0, scX1 - 1]) {
    for (const cz of [scZ0, scZ1 - 1]) {
      boxSafe(g, cx, scBaseY + 2, cz, cx + 1, scRoofBaseY + 1, cz + 1, P.verdigris, 'brass');
    }
  }
  for (const mx of [36, 50]) {
    boxSafe(g, mx, scBaseY + 3, scZ0, mx + 1, scRoofBaseY, scZ0 + 1, P.verdigrisLight, 'brass');
    boxSafe(g, mx, scBaseY + 3, scZ1 - 1, mx + 1, scRoofBaseY, scZ1, P.verdigrisLight, 'brass');
  }
  // Upper cornice eaves framing the glass case
  boxSafe(g, scX0 - 1, scRoofBaseY, scZ0 - 1, scX1 + 1, scRoofBaseY + 1, scZ1 + 1, P.verdigrisDark, 'brass');
  clearBoxSafe(g, scX0 + 2, scRoofBaseY, scZ0 + 2, scX1 - 2, scRoofBaseY + 1, scZ1 - 2);

  // Translucent pale-jade glass enclosure panes (1-vox thick so golden bell reads crystal clear!)
  for (let y = scBaseY + 3; y < scRoofBaseY; y += 1) {
    for (let x = scX0 + 2; x <= scX1 - 2; x += 1) {
      if ((x >= 36 && x <= 37) || (x >= 50 && x <= 51)) continue;
      setSafe(g, x, y, scZ0, P.jadeGlass, 'glass');
      setSafe(g, x, y, scZ1, P.jadeGlass, 'glass');
    }
    for (let z = scZ0 + 2; z <= scZ1 - 2; z += 1) {
      setSafe(g, scX0, y, z, P.jadeGlass, 'glass');
      setSafe(g, scX1, y, z, P.jadeGlass, 'glass');
    }
  }

  // Steep pitched gothic verdigris-copper reliquary roof canopy (y: 59..68)
  for (let layer = 0; layer <= 8; layer += 1) {
    const ry = scRoofBaseY + 1 + layer;
    const zInset = Math.round((layer / 8) * 10);
    const xInset = Math.round((layer / 8) * 3);
    boxSafe(g, scX0 + xInset, ry, scZ0 + zInset, scX1 - xInset, ry, scZ1 - zInset, (x, y, z) => (
      (x - scX0) % 4 === 0 ? P.verdigrisLight(x, y, z) : P.verdigris(x, y, z)
    ), 'brass');
  }
  // Ornate gilded ridge cresting along roof peak (y: 67..69)
  boxSafe(g, scX0 + 4, 67, 24, scX1 - 4, 68, 26, P.brass, 'brass');
  for (let rx = scX0 + 6; rx <= scX1 - 6; rx += 6) {
    boxSafe(g, rx, 69, 25, rx + 1, 70, 25, P.brassBright, 'brass');
  }
  // Side gothic pinnacle spires on roof corners
  for (const px of [scX0 + 1, scX1 - 2]) {
    boxSafe(g, px, scRoofBaseY + 2, scZ0 + 1, px + 1, scRoofBaseY + 7, scZ0 + 2, P.verdigrisLight, 'brass');
    boxSafe(g, px, scRoofBaseY + 2, scZ1 - 2, px + 1, scRoofBaseY + 7, scZ1 - 1, P.verdigrisLight, 'brass');
    setSafe(g, px, scRoofBaseY + 8, scZ0 + 1, P.brassBright, 'brass');
    setSafe(g, px, scRoofBaseY + 8, scZ1 - 2, P.brassBright, 'brass');
  }
  // Ceremonial Sunken-Bell cross finial at apex (reaches exact y = 75 -> 2.28m!)
  boxSafe(g, 42, 68, 24, 45, 70, 26, P.brass, 'brass');
  boxSafe(g, 43, 71, 24, 44, 75, 25, P.goldGilded, 'brass');
  boxSafe(g, 40, 72, 24, 47, 73, 25, P.goldGilded, 'brass');
  setSafe(g, 43, 72, 26, P.paleJadeHot, 'emissive_rune');
  setSafe(g, 44, 72, 26, P.paleJadeHot, 'emissive_rune');

  // 6) Sacred Gilded Ceremonial Bell-Chalice centered INSIDE the glass case!
  const bcX = 43.5;
  const bcZ = 25;
  // Indigo velvet display cushion & gilded collar plinth
  boxSafe(g, 37, 37, 19, 50, 39, 31, P.indigoCloth, 'fabric');
  boxSafe(g, 38, 39, 20, 49, 40, 30, P.indigoLight, 'silk');
  // Ornate stepped gold base + knopped stem + inverted ceremonial bell goblet!
  drawCylinderY(g, bcX, 40, 41, bcZ, 4.4, 3.2, P.brass, 'brass');
  drawCylinderY(g, bcX, 42, 45, bcZ, 1.8, 1.8, P.goldGilded, 'brass');
  drawEllipsoid(g, bcX, 43.5, bcZ, 2.6, 1.2, 2.6, P.brassBright, 'brass');
  // Flared gilded chalice-bell cup gleaming warmly behind the jade glass
  for (let y = 46; y <= 54; y += 1) {
    const t = (y - 46) / 8;
    const rad = lerp(2.2, 5.2, Math.sin(t * Math.PI * 0.56));
    drawRingY(g, bcX, y, bcZ, y >= 50 ? rad - 1.7 : 0, rad, y === 54 ? P.brassBright : P.goldGilded, 'brass');
  }
  // Grounded short gilded stem supporting the radiant pale-jade reliquary pearl (0 floating voxels!)
  drawCylinderY(g, bcX, 49, 51, bcZ, 1.5, 1.5, P.brassBright, 'brass');
  drawEllipsoid(g, bcX, 53.0, bcZ, 2.3, 2.3, 2.3, P.paleJadeHot, 'emissive_rune');
  // Flanking small dark-iron reliquary ring handles on chalice sides
  boxSafe(g, 37, 49, 24, 38, 52, 26, P.ironDark, 'forged_metal');
  boxSafe(g, 49, 49, 24, 50, 52, 26, P.ironDark, 'forged_metal');

  return finishDngProp(id, g, ctx, {
    role: 'sunken_bell_reliquary_altar',
    forbidStaticWater: true,
    fluidContainers: Object.freeze([]),
  });
}

export const CHAMBERS_A_BUILDERS = Object.freeze({
  dng_iron_gibbet_prisoner_cage: buildIronGibbetPrisonerCage,
  dng_runic_summoning_circle_dais: buildRunicSummoningCircleDais,
  dng_sunken_bell_reliquary_altar: buildSunkenBellReliquaryAltar,
});
