/**
 * @file src/content/packs/props_civic/festivals_stage_and_hearth_celebrations/festivalsA.js
 * Shared pure-JS micro-voxel craft helpers + festival celebration props 1-3 for
 * `pack_festivals_stage_and_hearth_celebrations` (vs = 0.03m, zero Three.js imports):
 *   1. fst_bard_timber_performance_stage    (3.36 x 2.64 x 2.16m) [kingdom_morningstar]
 *   2. fst_midwinter_evergreen_lantern_tree (2.52 x 3.48 x 2.52m) [marches_ironthorn]
 *   3. fst_harvest_cider_keg_tasting_bar    (2.76 x 2.28 x 1.56m) [kingdom_morningstar]
 *
 * Strictly canonical semantic materials, zero untagged fallbacks, zero static fluids,
 * orthogonal face-tangent timber/stone grain painters, RGB channels capped <= 0xf0,
 * and 6-connected even-friendly geometry grounded at y === 0 across LOD0 and LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.03;

export const CANONICAL_FESTIVAL_MATERIALS = Object.freeze(new Set([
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
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'snow',
  'glaze',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 47) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 73) {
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

export function makeFestivalGrid(dimX, dimY, dimZ, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_festivals_stage_and_hearth_celebrations`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_FESTIVAL_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_festivals_stage_and_hearth_celebrations`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: cleanKeys,
  });
}

/**
 * Shared festival palettes with every RGB channel strictly <= 0xf0 (240)
 * so vertex shading and cloth tinting never overflow into byte-collapse darkness.
 */
export function makeFestivalPalettes() {
  return {
    // Timbers (orthogonal face-tangent plank grain)
    oakXY: paint('timber', 0x825732, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakZY: paint('timber', 0x764e2c, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakXZ: paint('timber', 0x91633b, { plane: 'xz', plankW: 4, plankLen: 22, grainAxis: 'x', variance: 0.08 }),
    oakDarkXY: paint('timber', 0x4f331d, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    oakDarkZY: paint('timber', 0x462d19, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    oakDarkXZ: paint('timber', 0x5c3c22, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.07 }),
    walnutXY: paint('timber', 0x3b2315, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    walnutZY: paint('timber', 0x331e12, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    spruceXY: paint('timber', 0x9c6e42, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    spruceBark: paint('timber', 0x4e3623, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    barrelOak: paint('timber', 0x7e4e2a, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    barrelOakDark: paint('timber', 0x59351b, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    lacquerCrimsonXY: paint('timber', 0x9e2428, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.06 }),
    lacquerCrimsonZY: paint('timber', 0x8e1f22, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.06 }),
    lacquerCrimsonDark: paint('timber', 0x6b171b, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.06 }),
    harborTealXY: paint('timber', 0x265b6c, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.06 }),
    harborBlueXY: paint('timber', 0x224272, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.06 }),
    honeyOakXY: paint('timber', 0xa6703c, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    honeyOakXZ: paint('timber', 0xb27b44, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.07 }),
    endgrain: paint('endgrain', 0xb88c58, { variance: 0.07 }),
    endgrainDark: paint('endgrain', 0x7e5430, { variance: 0.07 }),

    // Dressed stone, limestone, cobble & granite
    graniteXZ: paint('ashlar', 0x73767d, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    graniteXY: paint('ashlar', 0x646870, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    graniteDark: paint('ashlar', 0x484b52, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.07 }),
    cobbleXZ: paint('ashlar', 0x888175, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.10 }),
    limeXY: paint('ashlar', 0xd6ccb4, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.05 }),
    limeZY: paint('ashlar', 0xccc2aa, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.05 }),
    limeXZ: paint('ashlar', 0xdcd3bc, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.05 }),
    limeTrim: paint('ashlar', 0xe2dac4, { plane: 'xy', courseH: 3, blockW: 8, mortar: false, variance: 0.04 }),
    castleStoneXY: paint('ashlar', 0x9aa0aa, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.06 }),
    castleStoneDark: paint('ashlar', 0x6e7480, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.06 }),

    // Metals (brass, bronze, iron, pewter / forged_metal)
    brass: paint('metal', 0xcfa038, { variance: 0.06 }),
    brassBright: paint('metal', 0xe6c258, { variance: 0.05 }),
    brassDark: paint('metal', 0x8f6620, { variance: 0.07 }),
    bronze: paint('metal', 0x9e7036, { variance: 0.07 }),
    iron: paint('metal', 0x353942, { variance: 0.07 }),
    ironDark: paint('metal', 0x22252b, { variance: 0.06 }),
    pewter: paint('metal', 0x9ba4ae, { variance: 0.06 }),
    pewterDark: paint('metal', 0x6f7884, { variance: 0.06 }),

    // Textiles & fabric painted with paint('silk', ...)
    crimsonCloth: paint('silk', 0x9c222a, { variance: 0.08 }),
    crimsonPleat: paint('silk', 0x70161c, { variance: 0.06 }),
    crimsonBright: paint('silk', 0xbe343c, { variance: 0.06 }),
    royalBlueCloth: paint('silk', 0x20488a, { variance: 0.07 }),
    royalBlueBright: paint('silk', 0x2f5da8, { variance: 0.06 }),
    royalBlueDark: paint('silk', 0x16315e, { variance: 0.06 }),
    goldCloth: paint('silk', 0xdca836, { variance: 0.06 }),
    goldTrim: paint('silk', 0xe6be4c, { variance: 0.05 }),
    ivoryCloth: paint('silk', 0xdcd2b8, { variance: 0.05 }),
    ochreCloth: paint('silk', 0xc8742a, { variance: 0.07 }),
    spruceCloth: paint('silk', 0x266242, { variance: 0.07 }),
    plumCloth: paint('silk', 0x6c347c, { variance: 0.07 }),
    tealCloth: paint('silk', 0x247c7e, { variance: 0.06 }),
    roseCloth: paint('silk', 0xc8586e, { variance: 0.06 }),
    linenCord: paint('silk', 0xc4b082, { variance: 0.06 }),

    // Roof shingles & wheat / straw
    shingleRusset: paint('tile', 0x864228, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.08 }),
    shingleRussetDark: paint('tile', 0x5f2d1b, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.07 }),
    shingleBlue: paint('tile', 0x2c4b74, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.07 }),
    wheat: paint('thatch', 0xd6aa48, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    wheatDark: paint('thatch', 0xa87e2e, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.08 }),
    rope: paint('thatch', 0xb29056, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.07 }),

    // Plaster: parchment, painted sky mural, sheet music, carved trim
    parchment: paint('plaster', 0xe2d6b6, { plane: 'xy', variance: 0.04 }),
    parchmentWarm: paint('plaster', 0xd6c496, { plane: 'xy', variance: 0.05 }),
    skyTwilight: paint('plaster', 0x223862, { plane: 'xy', variance: 0.05 }),
    skyHorizon: paint('plaster', 0x4c6896, { plane: 'xy', variance: 0.05 }),
    moonCream: paint('plaster', 0xe6e0c6, { plane: 'xy', variance: 0.03 }),

    // Glazed ceramics, ornaments, jade roof tiles & pumpkins
    glazeRuby: paint('glaze', 0xb62834, { variance: 0.06 }),
    glazeEmerald: paint('glaze', 0x227e54, { variance: 0.06 }),
    glazeJadeTile: paint('glaze', 0x1d6864, { variance: 0.07 }),
    glazeJadeBright: paint('glaze', 0x2c8a82, { variance: 0.06 }),
    glazeCobalt: paint('glaze', 0x26529a, { variance: 0.06 }),
    glazePlum: paint('glaze', 0x763a8e, { variance: 0.07 }),
    glazeGold: paint('glaze', 0xdca834, { variance: 0.06 }),
    glazePearl: paint('glaze', 0xdcd6c8, { variance: 0.04 }),
    glazeCopper: paint('glaze', 0xc26a30, { variance: 0.07 }),
    pumpkinRind: (x, y, z, cx = 0, cz = 0) => {
      const ang = Math.atan2(z - cz, x - cx);
      const rib = Math.sin(ang * 8);
      if (rib < -0.55) return 0xa84818;
      return rib > 0.45 ? 0xe07424 : 0xcc601c;
    },
    pumpkinSmall: (x, y, z) => ((Math.floor(x) + Math.floor(z)) & 1) === 0 ? 0xd86e22 : 0xc05a1a,
    gourdCream: paint('glaze', 0xd8c89e, { variance: 0.06 }),

    // Snow & winter dusting (all RGB channels <= 0xf0)
    snowPure: (x, y, z) => {
      const h = hash3(x, y, z, 19);
      return h > 0.65 ? 0xe8edf0 : (h > 0.3 ? 0xdce4ea : 0xcfdbe6);
    },
    snowShade: (x, y, z) => (hash2(x, z, 29) > 0.5 ? 0xc2d2e2 : 0xb4c6da),

    // Soil & natural terrain
    soil: (x, y, z) => {
      const h = hash3(x, y, z, 37);
      return h > 0.7 ? 0x4f3926 : (h > 0.35 ? 0x3f2d1e : 0x332418);
    },

    // Foliage, evergreens, autumn leaves, blossoms & apples
    pineDark: (x, y, z) => (hash3(x, y, z, 11) > 0.48 ? 0x1e4a2c : 0x173a22),
    pineMid: (x, y, z) => (hash3(x, y, z, 13) > 0.45 ? 0x2a623c : 0x235232),
    pineTip: (x, y, z) => (hash3(x, y, z, 17) > 0.5 ? 0x3c7d50 : 0x346e46),
    leafDark: (x, y, z) => (hash3(x, y, z, 23) > 0.5 ? 0x2c5c2a : 0x234c22),
    leafMid: (x, y, z) => (hash3(x, y, z, 31) > 0.5 ? 0x427c36 : 0x376a2e),
    leafTip: (x, y, z) => (hash3(x, y, z, 41) > 0.5 ? 0x629e44 : 0x528c3a),
    autumnGold: (x, y, z) => (hash3(x, y, z, 43) > 0.5 ? 0xd89a28 : 0xc27e1c),
    autumnRed: (x, y, z) => (hash3(x, y, z, 53) > 0.5 ? 0xb83824 : 0x98281c),
    autumnRusset: (x, y, z) => (hash3(x, y, z, 59) > 0.5 ? 0xc45e22 : 0xa64818),
    appleRed: (x, y, z) => (hash3(x, y, z, 61) > 0.65 ? 0xd0422e : 0xb22820),
    appleGold: (x, y, z) => (hash3(x, y, z, 67) > 0.5 ? 0xc8a632 : 0x9cb034),
    blossomRose: (x, y, z) => (hash3(x, y, z, 71) > 0.5 ? 0xe0768e : 0xd05c78),
    blossomPeach: (x, y, z) => (hash3(x, y, z, 79) > 0.5 ? 0xe6a882 : 0xd88c6a),
    blossomIvory: (x, y, z) => (hash3(x, y, z, 83) > 0.5 ? 0xe6e0cc : 0xdad0b8),
    blossomGold: (x, y, z) => (hash3(x, y, z, 89) > 0.5 ? 0xe6c04c : 0xd8a032),
    stemGreen: (x, y, z) => (hash3(x, y, z, 97) > 0.5 ? 0x3b5c2a : 0x2e4a20),

    // Emissive runes (warm amber, gold, rose, cerulean, pumpkin glow — all channels <= 0xf0)
    amberCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0dc86 : 0xf0c252,
    amberWarm: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0a636 : 0xe48622,
    goldGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0d668 : 0xe8ba46,
    roseGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf08c84 : 0xe46a72,
    ceruleanGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x76dcf0 : 0x46b8e6,
    pumpkinGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0c044 : 0xec8e1e,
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
 * 6-connected Bresenham/supercover tapered beam with optional vertical bow.
 */
export function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.5));
  let prev = null;

  const stamp = (px, py, pz, r, t) => {
    if (r <= 0.55) {
      setSafe(g, px, py, pz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
      return;
    }
    const ir = Math.max(1, Math.ceil(r + 0.2));
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.16) {
            setSafe(g, px + ox, py + oy, pz + oz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
          }
        }
      }
    }
  };

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        stamp(px, py, pz, Math.max(0.6, r), t);
      }
    }
    stamp(cur[0], cur[1], cur[2], r, t);
    prev = cur;
  }
}

export function drawPolyline(g, pts, colorFn, matKey) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    drawBeam(g, [a[0], a[1], a[2]], [b[0], b[1], b[2]], a[3], b[3], colorFn, matKey);
  }
}

/**
 * Even-aligned 2x2x2 voxel block stamper so cords, garlands, and slender curves
 * survive step=2 LOD1 downsampling with 100% 6-connected continuity.
 */
export function stampEven2(g, x, y, z, colorOrFn, matKey) {
  const bx = Math.floor(Math.round(x) / 2) * 2;
  const by = Math.floor(Math.round(y) / 2) * 2;
  const bz = Math.floor(Math.round(z) / 2) * 2;
  boxSafe(g, bx, by, bz, bx + 1, by + 1, bz + 1, colorOrFn, matKey);
}

/**
 * 6-connected even-aligned 2-vox cord/tube through ordered [x, y, z] waypoints.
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
 * 2-vox cord hanging vertically from yTop down to yBot (even-aligned so LOD1 never drops it).
 */
export function drawEvenCord(g, cx, yTop, yBot, cz, colorOrFn, matKey) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  const hi = Math.max(Math.round(yTop), Math.round(yBot));
  const lo = Math.min(Math.round(yTop), Math.round(yBot));
  boxSafe(g, bx, lo, bz, bx + 1, hi, bz + 1, colorOrFn, matKey);
}

/**
 * Open-cage brass hanging or mounted lantern with >= 2x2x3 luminous core.
 */
export function drawOpenLantern(g, cx, yTop, cz, cageH, cageR, metalFn, metalMat, glowFn) {
  const yBot = yTop - cageH;
  const br = Math.max(2, Math.round(cageR));
  boxSafe(g, cx - br, yTop + 1, cz - br, cx + br, yTop + 1, cz + br, metalFn, metalMat);
  drawDisc(g, cx, yTop + 2, cz, Math.max(1.2, br * 0.65), metalFn, metalMat);
  boxSafe(g, cx - br - 1, yTop, cz - br - 1, cx + br + 1, yTop, cz + br + 1, metalFn, metalMat);
  boxSafe(g, cx - br, yBot, cz - br, cx + br, yBot, cz + br, metalFn, metalMat);
  boxSafe(g, cx - 1, yBot - 1, cz - 1, cx + 1, yBot - 1, cz + 1, metalFn, metalMat);
  for (const ox of [-br, br]) {
    for (const oz of [-br, br]) {
      boxSafe(g, cx + ox, yBot, cz + oz, cx + ox, yTop, cz + oz, metalFn, metalMat);
    }
  }
  const cr = Math.max(1, br - 1);
  boxSafe(g, cx - cr, yBot + 1, cz - cr, cx + cr, yTop - 1, cz + cr, glowFn, 'emissive_rune');
}

/**
 * Glowing festival paper sky-lantern hung from yAnchor on a 2-vox cord.
 */
export function drawPaperSkyLantern(g, cx, yAnchor, cz, cordLen, bodyR, bodyH, glowFn, cordFn, collarFn, tasselFn) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  const lcx = bx + 0.5;
  const lcz = bz + 0.5;
  const yCollarTop = Math.round(yAnchor - cordLen);
  const yCollarBot = yCollarTop - bodyH;
  drawEvenCord(g, bx, yAnchor, yCollarTop, bz, cordFn, 'brass');
  // Top gilt cap collar
  drawDisc(g, lcx, yCollarTop + 1, lcz, Math.max(1.8, bodyR * 0.62), collarFn, 'brass');
  drawDisc(g, lcx, yCollarTop, lcz, Math.max(2.1, bodyR * 0.72), collarFn, 'brass');
  // Rounded ribbed luminous paper belly (thick enough to glow brightly in LOD0 & LOD1)
  for (let y = yCollarBot + 1; y <= yCollarTop - 1; y += 1) {
    const t = (y - yCollarBot) / Math.max(1, bodyH);
    const bulge = Math.sin(t * Math.PI);
    const rr = Math.max(1.5, bodyR * (0.68 + 0.36 * bulge));
    drawDisc(g, lcx, y, lcz, rr, glowFn, 'emissive_rune');
  }
  // Bottom gilt cap collar + 2-vox silk tassel drop
  drawDisc(g, lcx, yCollarBot, lcz, Math.max(1.8, bodyR * 0.64), collarFn, 'brass');
  boxSafe(g, bx, yCollarBot - 4, bz, bx + 1, yCollarBot - 1, bz + 1, tasselFn, 'fabric');
}

/**
 * Ribbon-tied wrapped festival gift parcel grounded on yBase.
 */
export function drawGiftParcel(g, x0, z0, x1, z1, yBase, h, wrapFn, ribbonFn, bowFn) {
  const yTop = yBase + h - 1;
  const mx = Math.round((x0 + x1) * 0.5);
  const mz = Math.round((z0 + z1) * 0.5);
  boxSafe(g, x0, yBase, z0, x1, yTop, z1, wrapFn, 'fabric');
  // Slight overhanging lid collar for crisp micro-relief
  boxSafe(g, x0, yTop - 1, z0, x1, yTop, z1, wrapFn, 'fabric');
  // Crossed 2-vox ribbon bands wrapping sides and lid
  boxSafe(g, mx, yBase, z0, mx + 1, yTop, z1, ribbonFn, 'fabric');
  boxSafe(g, x0, yBase, mz, x1, yTop, mz + 1, ribbonFn, 'fabric');
  // Bow knot & sculpted 2-vox flared bow loops on top
  boxSafe(g, mx - 1, yTop + 1, mz - 1, mx + 2, yTop + 2, mz + 2, bowFn, 'fabric');
  boxSafe(g, mx - 3, yTop + 1, mz, mx - 1, yTop + 2, mz + 1, ribbonFn, 'fabric');
  boxSafe(g, mx + 2, yTop + 1, mz, mx + 4, yTop + 2, mz + 1, ribbonFn, 'fabric');
  boxSafe(g, mx, yTop + 3, mz, mx + 1, yTop + 3, mz + 1, bowFn, 'fabric');
}

/**
 * Carved glowing orange jack-o-lantern gourd grounded on yBase, face aimed toward +Z.
 */
export function drawPumpkinJack(g, cx, yBase, cz, rx, h, P) {
  const ry = h * 0.5;
  const cy = yBase + ry - 0.3;
  const rz = rx;
  // Build ribbed pumpkin rind shell
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const ribScale = 1 + 0.08 * Math.cos(ang * 8);
        const rr = rx * ribScale;
        const d = (dx * dx) / (rr * rr) + (dy * dy) / (ry * ry) + (dz * dz) / (rr * rr);
        if (d <= 1.0 && Math.round(cy + dy) >= yBase) {
          setSafe(g, cx + dx, Math.round(cy + dy), cz + dz, (x, y, z) => P.pumpkinRind(x, y, z, cx, cz), 'glaze');
        }
      }
    }
  }
  // Curved woody dark-green stem on crown
  const stemY = Math.round(cy + ry);
  drawPolyline(g, [
    [cx, stemY - 1, cz, 1.15],
    [cx, stemY + 1, cz, 0.95],
    [cx + 1, stemY + 3, cz, 0.72],
  ], P.stemGreen, 'foliage');

  // Deeply recessed luminous carved eyes + nose + grinning mouth on +Z front face!
  // Filled with >= 2-vox deep emissive_rune so jack-o-lantern faces stay vivid at LOD1!
  const fZ = Math.round(cz + rz);
  const eyeY = Math.round(cy + ry * 0.25);
  const eyeOff = Math.max(2, Math.round(rx * 0.42));
  for (const s of [-1, 1]) {
    boxSafe(g, cx + s * eyeOff - 1, eyeY, fZ - 3, cx + s * eyeOff + 1, eyeY + 1, fZ, P.pumpkinGlow, 'emissive_rune');
    setSafe(g, cx + s * eyeOff, eyeY + 2, fZ - 1, P.pumpkinGlow, 'emissive_rune');
  }
  // Glowing triangle nose & toothy harvest grin
  const mouthY = Math.round(cy - ry * 0.34);
  const mouthHalf = Math.max(2, Math.round(rx * 0.56));
  boxSafe(g, cx - mouthHalf, mouthY, fZ - 3, cx + mouthHalf, mouthY + 1, fZ, P.pumpkinGlow, 'emissive_rune');
  boxSafe(g, cx - mouthHalf + 1, mouthY - 1, fZ - 3, cx + mouthHalf - 1, mouthY - 1, fZ, P.pumpkinGlow, 'emissive_rune');
  // Carve tiny rind tooth notches back over mouth lip for classic grin silhouette
  if (rx >= 4.5) {
    setSafe(g, cx - 1, mouthY + 1, fZ, (x, y, z) => P.pumpkinRind(x, y, z, cx, cz), 'glaze');
    setSafe(g, cx + 1, mouthY + 1, fZ, (x, y, z) => P.pumpkinRind(x, y, z, cx, cz), 'glaze');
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
 * and records exact metrics so tests verify rawPruned === 0 at LOD0 and LOD1.
 */
export function finishFestivalProp(id, g, ctx = {}, extra = {}) {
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

// ============================================================================
// 1. fst_bard_timber_performance_stage (3.36 x 2.64 x 2.16m, vs = 0.03m)
//    Occupied bounds: x = 4..115 (112), y = 0..87 (88), z = 4..75 (72)
// ============================================================================
export function buildBardTimberPerformanceStage(ctx = {}) {
  const id = 'fst_bard_timber_performance_stage';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'forged_metal', 'iron', 'plaster', 'silk', 'stone', 'timber',
  ];
  const g = makeFestivalGrid(120, 92, 80, mats);
  const P = makeFestivalPalettes();
  const cx = 60;

  // Grounded cobblestone & granite festival apron (x = 4..115, z = 4..75, y = 0..1)
  boxSafe(g, 4, 0, 4, 115, 1, 75, P.cobbleXZ, 'ashlar');
  boxSafe(g, 4, 0, 4, 115, 1, 6, P.graniteXZ, 'stone');
  boxSafe(g, 4, 0, 73, 115, 1, 75, P.graniteXZ, 'stone');
  boxSafe(g, 4, 0, 4, 6, 1, 75, P.graniteXZ, 'stone');
  boxSafe(g, 113, 0, 4, 115, 1, 75, P.graniteXZ, 'stone');

  // Main oak stage box: x = 16..103 (88 vox = 2.64m), z = 12..67 (56 vox = 1.68m), y = 2..17
  boxSafe(g, 16, 2, 12, 103, 5, 67, P.graniteXY, 'stone');
  boxSafe(g, 16, 6, 12, 103, 15, 67, (x, y, z) => (
    z === 12 || z === 67 ? P.oakDarkXY(x, y, z) : P.oakDarkZY(x, y, z)
  ), 'timber');
  // Overhanging seasoned oak plank stage floor (y = 16..17)
  boxSafe(g, 15, 16, 11, 104, 17, 68, P.oakXZ, 'timber');
  // Endgrain beam fascia lip along front and rear edge
  boxSafe(g, 15, 16, 68, 104, 17, 68, P.oakDarkXY, 'timber');
  for (let bx = 18; bx <= 102; bx += 12) {
    boxSafe(g, bx, 14, 68, bx + 1, 16, 69, P.endgrain, 'endgrain');
    boxSafe(g, bx, 14, 10, bx + 1, 16, 11, P.endgrain, 'endgrain');
  }
  // Structural corner plinth pilasters
  for (const px of [16, 101]) {
    for (const pz of [12, 65]) {
      boxSafe(g, px, 2, pz, px + 2, 17, pz + 2, P.limeXY, 'ashlar');
    }
  }

  // Twin side entry steps (-X: x = 4..15, +X: x = 104..115, z = 28..51)
  for (const side of [-1, 1]) {
    for (let s = 0; s < 4; s += 1) {
      const topY = 5 + s * 4;
      const sx0 = side < 0 ? 4 + s * 3 : 113 - s * 3;
      const sx1 = side < 0 ? sx0 + 2 : sx0 + 2;
      boxSafe(g, sx0, 2, 28, sx1, topY, 51, P.oakZY, 'timber');
      boxSafe(g, sx0, topY, 28, sx1, topY, 51, P.oakXZ, 'timber');
      // Low stepped cheek stringers + brass finial caps on newel posts
      for (const cz of [27, 52]) {
        boxSafe(g, sx0, 2, cz, sx1, topY + 3, cz, P.oakDarkXY, 'timber');
      }
    }
    const nx = side < 0 ? 4 : 113;
    for (const cz of [27, 52]) {
      boxSafe(g, nx, 2, cz, nx + 2, 13, cz + 1, P.oakDarkXY, 'timber');
      boxSafe(g, nx, 14, cz, nx + 2, 15, cz + 1, P.brassBright, 'brass');
    }
    // Handrail running up from newel post to stage corner frame
    const rx0 = side < 0 ? 5 : 114;
    const rx1 = side < 0 ? 17 : 102;
    drawBeam(g, [rx0, 14, 27], [rx1, 26, 27], 0.9, 0.9, P.oakDarkXY, 'timber');
    drawBeam(g, [rx0, 14, 52], [rx1, 26, 52], 0.9, 0.9, P.oakDarkXY, 'timber');
    boxSafe(g, rx1 - 1, 18, 26, rx1 + 1, 27, 28, P.oakDarkXY, 'timber');
    boxSafe(g, rx1 - 1, 18, 51, rx1 + 1, 27, 53, P.oakDarkXY, 'timber');
    boxSafe(g, rx1 - 1, 28, 26, rx1 + 1, 29, 28, P.brassBright, 'brass');
    boxSafe(g, rx1 - 1, 28, 51, rx1 + 1, 29, 53, P.brassBright, 'brass');
  }

  // Gold-fringed crimson front valance + side apron swags (fabric painted with silk)
  for (let x = 18; x <= 101; x += 1) {
    const pleat = Math.sin((x - 18) * 0.45);
    const colFn = pleat > 0.3 ? P.crimsonBright : (pleat < -0.35 ? P.crimsonPleat : P.crimsonCloth);
    const scallop = Math.round(Math.abs(Math.sin(((x - 18) / 14) * Math.PI)) * 3);
    const yBot = 6 + (3 - scallop);
    boxSafe(g, x, yBot, 69, x, 16, 70, colFn, 'fabric');
    // Gold bullion hem trim & dangling tassel tips
    boxSafe(g, x, yBot, 70, x, yBot + 1, 70, P.goldCloth, 'fabric');
    if (x % 4 === 0 && yBot >= 6) {
      boxSafe(g, x, yBot - 1, 70, x + 1, yBot, 70, P.goldTrim, 'silk');
    }
  }
  // Central brass Morning Star sunburst medallion projected proud on front crimson valance (z = 71)
  drawDisc(g, cx, 12, 71, 3.3, P.brass, 'brass');
  boxSafe(g, cx - 1, 11, 71, cx + 1, 13, 71, P.brassBright, 'brass');
  boxSafe(g, cx - 5, 12, 71, cx + 5, 12, 71, P.brassBright, 'brass');
  boxSafe(g, cx, 7, 71, cx, 16, 71, P.brassBright, 'brass');
  for (const side of [-1, 1]) {
    const sx = side < 0 ? 15 : 104;
    for (let z = 14; z <= 25; z += 1) {
      boxSafe(g, sx, 8, z, sx, 16, z, P.crimsonCloth, 'fabric');
      boxSafe(g, sx, 8, z, sx, 9, z, P.goldCloth, 'fabric');
    }
    for (let z = 54; z <= 66; z += 1) {
      boxSafe(g, sx, 8, z, sx, 16, z, P.crimsonCloth, 'fabric');
      boxSafe(g, sx, 8, z, sx, 9, z, P.goldCloth, 'fabric');
    }
  }

  // 5 Glowing brass footlight clamshell lanterns along stage front lip (open toward front 3/4 + stage!)
  for (const lx of [26, 43, 60, 77, 94]) {
    boxSafe(g, lx - 2, 18, 63, lx + 2, 19, 67, P.brassDark, 'brass');
    // Low curved scalloped brass reflector lip so luminous amber bulbs glow vividly from ALL front angles!
    boxSafe(g, lx - 2, 20, 67, lx + 2, 20, 67, P.brass, 'brass');
    boxSafe(g, lx - 2, 20, 64, lx - 2, 22, 66, P.brass, 'brass');
    boxSafe(g, lx + 2, 20, 64, lx + 2, 22, 66, P.brass, 'brass');
    boxSafe(g, lx - 2, 23, 65, lx + 2, 23, 66, P.brassBright, 'brass');
    // Bright 3x3x3 glowing amber emissive flame core clearly visible from Front, Front 3/4, and Close-up!
    boxSafe(g, lx - 1, 20, 64, lx + 1, 22, 66, P.amberCore, 'emissive_rune');
    boxSafe(g, lx - 1, 20, 67, lx + 1, 21, 67, P.amberWarm, 'emissive_rune');
  }

  // Ornate carved oak proscenium & heraldic tapestry back-frame (y = 18..87!)
  const rearPosts = [20, 40, 79, 99];
  for (const px of rearPosts) {
    boxSafe(g, px - 2, 18, 15, px + 2, 22, 20, P.limeXY, 'ashlar');
    boxSafe(g, px - 1, 23, 16, px + 1, 74, 19, P.oakDarkXY, 'timber');
    boxSafe(g, px - 2, 42, 15, px + 2, 43, 20, P.brass, 'brass');
    boxSafe(g, px - 2, 68, 15, px + 2, 70, 20, P.brass, 'brass');
    boxSafe(g, px - 2, 75, 15, px + 2, 77, 20, P.oakDarkXY, 'timber');
  }
  // Rear craftsmanlike framing battens, knee braces, iron brackets & backstage props
  for (const px of [20, 40, 79, 99]) {
    drawBeam(g, [px, 18, 12], [px, 40, 16], 1.0, 0.9, P.oakDarkZY, 'timber');
    boxSafe(g, px - 1, 25, 14, px + 1, 27, 16, P.iron, 'forged_metal');
  }
  boxSafe(g, 20, 42, 15, 99, 44, 16, P.oakDarkXY, 'timber');
  boxSafe(g, 20, 62, 15, 99, 64, 16, P.oakDarkXY, 'timber');
  drawBeam(g, [21, 20, 15], [39, 42, 15], 0.85, 0.85, P.oakXY, 'timber');
  drawBeam(g, [39, 20, 15], [21, 42, 15], 0.85, 0.85, P.oakXY, 'timber');
  drawBeam(g, [80, 20, 15], [98, 42, 15], 0.85, 0.85, P.oakXY, 'timber');
  drawBeam(g, [98, 20, 15], [80, 42, 15], 0.85, 0.85, P.oakXY, 'timber');
  drawBeam(g, [42, 44, 15], [77, 62, 15], 0.85, 0.85, P.oakXY, 'timber');
  drawBeam(g, [77, 44, 15], [42, 62, 15], 0.85, 0.85, P.oakXY, 'timber');
  // Stage-hand backstage crate, spare drum prop & warm backstage work-lamp
  boxSafe(g, 24, 18, 12, 34, 26, 15, P.honeyOakXY, 'timber');
  boxSafe(g, 24, 25, 12, 34, 26, 15, P.oakDarkXY, 'timber');
  boxSafe(g, 83, 18, 12, 93, 25, 15, P.oakXY, 'timber');
  boxSafe(g, 83, 21, 12, 93, 22, 15, P.iron, 'iron');
  boxSafe(g, 55, 18, 12, 65, 24, 15, P.oakDarkXY, 'timber');
  boxSafe(g, 55, 24, 12, 65, 24, 15, P.brass, 'brass');
  drawOpenLantern(g, 60, 56, 13, 5, 2, P.brass, 'brass', P.amberWarm);
  boxSafe(g, 59, 59, 13, 61, 63, 15, P.iron, 'forged_metal');

  // Top carved cornice beam + stepped royal arch crown peaking at y = 87 exact (2.64m!)
  boxSafe(g, 16, 73, 14, 103, 77, 21, P.oakDarkXY, 'timber');
  boxSafe(g, 15, 77, 13, 104, 79, 22, P.brass, 'brass');
  boxSafe(g, 17, 79, 15, 102, 80, 20, P.oakDarkXZ, 'timber');
  // Central arched Morningstar crest pediment
  for (let i = 0; i <= 5; i += 1) {
    boxSafe(g, cx - 18 + i * 2, 80 + i, 15, cx + 18 - i * 2, 80 + i, 20, i === 5 ? P.brassBright : P.oakDarkXY, i === 5 ? 'brass' : 'timber');
  }
  boxSafe(g, cx - 2, 81, 21, cx + 2, 85, 22, P.brassBright, 'brass');
  drawBeam(g, [cx, 85, 18], [cx, 87, 18], 1.2, 0.7, P.brassBright, 'brass');
  for (const px of [19, 100]) {
    boxSafe(g, px - 1, 80, 17, px + 1, 83, 19, P.brassBright, 'brass');
  }

  // Heraldic tapestry backdrop (kingdom_morningstar): pleated crimson & royal blue + radiant sun
  boxSafe(g, 21, 22, 16, 98, 72, 17, P.oakDarkXY, 'timber');
  for (let x = 23; x <= 96; x += 1) {
    const fold = Math.sin((x - 23) * 0.42);
    const inCenter = x >= 42 && x <= 77;
    const baseFn = inCenter
      ? (fold > 0.35 ? P.royalBlueBright : (fold < -0.35 ? P.royalBlueDark : P.royalBlueCloth))
      : (fold > 0.35 ? P.crimsonBright : (fold < -0.35 ? P.crimsonPleat : P.crimsonCloth));
    boxSafe(g, x, 24, 18, x, 71, 19, baseFn, 'fabric');
    // Gold woven horizontal & edge borders
    if (x <= 25 || x >= 94 || x === 42 || x === 43 || x === 76 || x === 77) {
      boxSafe(g, x, 24, 19, x, 71, 19, P.goldCloth, 'silk');
    }
    boxSafe(g, x, 24, 19, x, 26, 19, P.goldCloth, 'silk');
    boxSafe(g, x, 69, 19, x, 71, 19, P.goldCloth, 'silk');
    if (x % 4 === 0) boxSafe(g, x, 22, 19, x + 1, 23, 19, P.goldTrim, 'silk');
  }
  // Radiant golden Morningstar emblem sculpted proud on tapestry center (x=60, y=50, z=20)
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const rEnd = i % 2 === 0 ? 12 : 8.5;
    drawBeam(g, [cx, 50, 20], [cx + Math.cos(a) * rEnd, 50 + Math.sin(a) * rEnd, 20], 1.15, 0.65, P.goldTrim, 'silk');
  }
  drawEllipsoid(g, cx, 50, 20, 6.2, 6.2, 1.2, P.brassBright, 'brass');
  drawEllipsoid(g, cx, 50, 20, 3.6, 3.6, 1.6, P.goldCloth, 'silk');
  // Small golden crown motif atop heraldic sun
  boxSafe(g, cx - 5, 62, 20, cx + 5, 64, 20, P.brassBright, 'brass');
  for (const ox of [-4, 0, 4]) {
    boxSafe(g, cx + ox - 1, 65, 20, cx + ox + 1, 66, 20, P.brassBright, 'brass');
  }

  // Front corner stage lantern posts + overhead timber side-rafters + side bunting valances!
  for (const px of [19, 100]) {
    boxSafe(g, px - 1, 18, 63, px + 1, 68, 65, P.oakDarkXY, 'timber');
    boxSafe(g, px - 2, 18, 62, px + 2, 21, 66, P.brass, 'brass');
    boxSafe(g, px - 2, 65, 62, px + 2, 67, 66, P.brass, 'brass');
    // Overhead side tie-rafter connecting rear backdrop to front lantern posts + curved braces
    drawBeam(g, [px, 73, 18], [px, 67, 64], 1.35, 1.25, P.oakDarkZY, 'timber');
    drawBeam(g, [px, 55, 18], [px, 70, 32], 1.0, 0.9, P.oakDarkZY, 'timber');
    drawBeam(g, [px, 56, 64], [px, 68, 52], 0.95, 0.9, P.oakDarkZY, 'timber');
    // Scalloped crimson-and-gold side valance bunting hanging neatly beneath side rafters
    for (let z = 22; z <= 61; z += 1) {
      const yTop = Math.round(lerp(72, 67, (z - 18) / 46));
      const drop = 3 + Math.round(Math.abs(Math.sin(((z - 22) / 10) * Math.PI)) * 2.5);
      boxSafe(g, px, yTop - drop, z, px, yTop, z, P.crimsonCloth, 'fabric');
      boxSafe(g, px, yTop - drop, z, px, yTop - drop, z, P.goldCloth, 'silk');
    }
    // Front projecting hanging brass stage sconce lantern
    const inDir = px < cx ? 1 : -1;
    drawBeam(g, [px, 61, 64], [px + inDir * 7, 61, 64], 0.85, 0.75, P.iron, 'forged_metal');
    boxSafe(g, px + inDir * 7, 58, 64, px + inDir * 7, 61, 64, P.brass, 'brass');
    drawOpenLantern(g, px + inDir * 7, 57, 64, 6, 2, P.brass, 'brass', P.amberCore);
  }
  // Overhead front festoon proscenium cross-beam with draped crimson bunting & mini lantern bulbs
  drawBeam(g, [19, 67, 64], [100, 67, 64], 1.35, 1.35, P.oakDarkXY, 'timber');
  for (let bay = 0; bay < 3; bay += 1) {
    const xA = 20 + bay * 26;
    const xB = xA + 26;
    drawBeam(g, [xA, 66, 65], [xB, 66, 65], 1.05, 1.05, bay === 1 ? P.royalBlueBright : P.crimsonBright, 'fabric', { bendY: -5.5 });
    const mx = Math.round((xA + xB) * 0.5);
    boxSafe(g, mx - 1, 60, 64, mx + 1, 62, 66, P.goldGlow, 'emissive_rune');
    setSafe(g, mx, 63, 65, P.brass, 'brass');
  }

  // --- Center-Stage Props: Sculpted Lute on Oak Stand, Bard Stool & Music Stand ---
  // 1) A-frame oak lute stand (cx = 60, z = 44, y = 18..28)
  drawBeam(g, [cx - 5, 18, 49], [cx, 32, 43], 0.9, 0.85, P.oakDarkXY, 'timber');
  drawBeam(g, [cx + 5, 18, 49], [cx, 32, 43], 0.9, 0.85, P.oakDarkXY, 'timber');
  drawBeam(g, [cx, 18, 36], [cx, 32, 43], 0.9, 0.85, P.oakDarkZY, 'timber');
  boxSafe(g, cx - 5, 22, 46, cx + 5, 23, 50, P.oakDarkXY, 'timber');
  // 2) Pear-shaped sculpted lute resting on cradle tilted gently backward!
  for (let dy = 0; dy <= 16; dy += 1) {
    const t = dy / 16;
    const y = 23 + dy;
    const zC = 47 - t * 3.5;
    const rx = t < 0.45 ? 3.5 + Math.sin(t / 0.45 * Math.PI * 0.5) * 2.2 : 5.7 * (1 - (t - 0.45) / 0.72);
    const rz = t < 0.5 ? 2.4 + Math.sin(t * Math.PI) * 1.4 : 2.8 * (1 - (t - 0.5) / 0.75);
    const ix = Math.ceil(rx);
    const iz = Math.ceil(rz);
    for (let oz = -iz; oz <= iz; oz += 1) {
      for (let ox = -ix; ox <= ix; ox += 1) {
        if ((ox * ox) / (rx * rx + 0.1) + (oz * oz) / (rz * rz + 0.1) <= 1.0) {
          const isTop = oz >= 0;
          setSafe(g, cx + ox, y, zC + oz, isTop ? P.spruceXY : P.walnutXY, 'timber');
        }
      }
    }
  }
  // Ornate brass-rimmed soundhole rosette + bridge bar + angled ebony neck & pegbox
  drawDisc(g, cx, 30, 49, 1.5, P.walnutXY, 'timber');
  boxSafe(g, cx - 2, 26, 49, cx + 2, 26, 49, P.walnutXY, 'timber');
  drawBeam(g, [cx, 38, 43], [cx, 51, 40], 1.15, 0.95, P.walnutXY, 'timber');
  // Fret wires & angled pegbox with brass tuning pegs
  for (const fy of [41, 44, 47]) {
    boxSafe(g, cx - 1, fy, 42 - Math.round((fy - 41) * 0.3), cx + 1, fy, 42 - Math.round((fy - 41) * 0.3), P.brassBright, 'brass');
  }
  drawBeam(g, [cx, 51, 40], [cx, 54, 34], 1.0, 0.85, P.walnutXY, 'timber');
  for (const pz of [36, 38]) {
    boxSafe(g, cx - 2, 52, pz, cx + 2, 53, pz, P.brassBright, 'brass');
  }

  // 3) Round oak bard stool with crimson silk cushion (x = 42, z = 41)
  for (const [lx, lz] of [[38, 37], [46, 37], [38, 45], [46, 45]]) {
    drawBeam(g, [lx, 18, lz], [42 + Math.sign(lx - 42) * 3, 29, 41 + Math.sign(lz - 41) * 3], 0.85, 0.85, P.oakDarkXY, 'timber');
  }
  drawDisc(g, 42, 22, 41, 4.9, P.oakDarkXZ, 'timber');
  boxSafe(g, 38, 22, 40, 46, 23, 42, P.oakDarkXY, 'timber');
  boxSafe(g, 41, 22, 37, 43, 23, 45, P.oakDarkZY, 'timber');
  drawDisc(g, 42, 29, 41, 5.2, P.oakXZ, 'timber');
  drawDisc(g, 42, 30, 41, 4.8, P.crimsonBright, 'silk');
  drawDisc(g, 42, 31, 41, 4.2, P.crimsonCloth, 'silk');

  // 4) Carved oak music stand holding open cream song parchment (x = 78, z = 44)
  drawDisc(g, 78, 18, 44, 4.0, P.oakDarkXZ, 'timber');
  drawCylinder(g, 78, 19, 39, 44, 1.45, 1.15, P.oakDarkXY, 'timber');
  drawBeam(g, [78, 36, 44], [78, 37, 47], 1.0, 0.9, P.oakDarkZY, 'timber');
  for (let i = 0; i <= 5; i += 1) {
    boxSafe(g, 72, 36 + i, 46 - i, 84, 37 + i, 47 - i, P.oakXZ, 'timber');
  }
  boxSafe(g, 72, 36, 47, 84, 36, 48, P.brassBright, 'brass');
  // Open parchment folio pages seated cleanly atop sloped oak music desk with tiny staff ink lines
  for (let i = 0; i <= 4; i += 1) {
    boxSafe(g, 73, 38 + i, 46 - i, 83, 39 + i, 46 - i, P.parchment, 'plaster');
    if (i === 1 || i === 3) {
      boxSafe(g, 74, 39 + i, 46 - i, 77, 39 + i, 46 - i, P.oakDarkXY, 'timber');
      boxSafe(g, 79, 39 + i, 46 - i, 82, 39 + i, 46 - i, P.oakDarkXY, 'timber');
    }
    boxSafe(g, 78, 38 + i, 46 - i, 78, 39 + i, 46 - i, P.oakDarkXY, 'timber');
  }

  return finishFestivalProp(id, g, ctx, {
    polityId: 'kingdom_morningstar',
  });
}

// ============================================================================
// 2. fst_midwinter_evergreen_lantern_tree (2.52 x 3.48 x 2.52m, vs = 0.03m)
//    Occupied bounds: x = 4..87 (84), y = 0..115 (116), z = 4..87 (84)
// ============================================================================
export function buildMidwinterEvergreenLanternTree(ctx = {}) {
  const id = 'fst_midwinter_evergreen_lantern_tree';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'fabric', 'foliage',
    'forged_metal', 'glaze', 'iron', 'snow', 'soil', 'timber',
  ];
  const g = makeFestivalGrid(92, 120, 92, mats);
  const P = makeFestivalPalettes();
  const cx = 46;
  const cz = 46;

  // Grounded circular cobblestone festival apron lightly dusted with crisp winter snow (y = 0..1)
  for (let dz = -42; dz <= 41; dz += 1) {
    for (let dx = -42; dx <= 41; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 41.2) {
        const isCurb = d > 38.2;
        setSafe(g, cx + dx, 0, cz + dz, isCurb ? P.graniteXZ : P.cobbleXZ, 'ashlar');
        const snowPatch = d > 21 && (Math.sin((cx + dx) * 0.14) + Math.cos((cz + dz) * 0.14)) > 0.32;
        setSafe(
          g,
          cx + dx,
          1,
          cz + dz,
          isCurb ? P.graniteXZ : (snowPatch ? P.snowPure : P.cobbleXZ),
          isCurb ? 'ashlar' : (snowPatch ? 'snow' : 'ashlar')
        );
      }
    }
  }
  // Cardinal perimeter curb stones guaranteeing exact 84x84 (4..87) bounds
  boxSafe(g, 4, 0, cx - 5, 5, 1, cx + 5, P.graniteXZ, 'ashlar');
  boxSafe(g, 86, 0, cx - 5, 87, 1, cx + 5, P.graniteXZ, 'ashlar');
  boxSafe(g, cz - 5, 0, 4, cz + 5, 1, 5, P.graniteXZ, 'ashlar');
  boxSafe(g, cz - 5, 0, 86, cz + 5, 1, 87, P.graniteXZ, 'ashlar');

  // --- Gilded coopered timber planter tub (y = 2..20, marches_ironthorn) ---
  for (let y = 2; y <= 20; y += 1) {
    const t = (y - 2) / 18;
    const r = lerp(16.0, 19.5, t);
    const isBrass = y === 5 || y === 6 || y === 17 || y === 18;
    const isIron = y === 11 || y === 12;
    const isRim = y >= 19;
    const ir = Math.ceil(r + 0.6);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.15) {
          if (y >= 18 && d < r - 2.2) continue;
          const mat = isBrass ? 'brass' : (isIron ? 'iron' : 'timber');
          const fn = isBrass ? P.brass : (isIron ? P.ironDark : (isRim ? P.oakDarkXZ : P.barrelOak));
          setSafe(g, cx + dx, y, cz + dz, fn, mat);
        }
      }
    }
  }
  // Carved marches_ironthorn brass shield crests & protruding forged-iron spikes on 4 cardinal tub faces
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const mx = cx + dx * 18;
    const mz = cz + dz * 18;
    boxSafe(g, mx - 2, 8, mz - 2, mx + 2, 14, mz + 2, P.brassBright, 'brass');
    const sx = cx + dx * 20;
    const sz = cz + dz * 20;
    boxSafe(g, sx - (dx === 0 ? 1 : 0), 10, sz - (dz === 0 ? 1 : 0), sx + (dx === 0 ? 1 : 0), 12, sz + (dz === 0 ? 1 : 0), P.ironDark, 'forged_metal');
  }
  // Rich dark soil bed & snow drifts inside tub rim
  drawDisc(g, cx, 18, cz, 17.5, P.soil, 'soil');
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    drawDisc(g, cx + Math.cos(a) * 12, 19, cz + Math.sin(a) * 12, 3.6 + (i % 2), P.snowPure, 'snow');
  }

  // --- Ribbon-tied gift parcels nested snugly around the gilded tub base ---
  drawGiftParcel(g, cx - 28, cz + 12, cx - 14, cz + 25, 2, 11, P.crimsonCloth, P.goldTrim, P.goldCloth);
  drawGiftParcel(g, cx + 11, cz + 13, cx + 26, cz + 27, 2, 13, P.spruceCloth, P.ivoryCloth, P.crimsonBright);
  drawGiftParcel(g, cx - 10, cz + 19, cx + 5, cz + 31, 2, 9, P.royalBlueCloth, P.goldCloth, P.goldTrim);
  drawGiftParcel(g, cx - 27, cz - 24, cx - 13, cz - 10, 2, 12, P.plumCloth, P.goldTrim, P.goldCloth);
  drawGiftParcel(g, cx + 13, cz - 26, cx + 27, cz - 12, 2, 10, P.tealCloth, P.crimsonBright, P.goldCloth);
  drawGiftParcel(g, cx - 6, cz - 30, cx + 9, cz - 18, 2, 8, P.ochreCloth, P.crimsonCloth, P.ivoryCloth);

  // --- Sturdy tapered evergreen spruce trunk (y = 18..105) ---
  drawCylinder(g, cx, 18, 104, cz, 4.8, 1.8, P.spruceBark, 'timber');

  // --- 7 lush staggered whorls of drooping snow-dusted spruce boughs! ---
  const tiers = [
    { y: 26, r: 39, count: 10, droop: 7, thick: 3.1 },
    { y: 39, r: 34, count: 10, droop: 6, thick: 2.9 },
    { y: 52, r: 29, count: 9, droop: 5.5, thick: 2.7 },
    { y: 65, r: 23, count: 8, droop: 4.5, thick: 2.5 },
    { y: 77, r: 18, count: 8, droop: 3.8, thick: 2.3 },
    { y: 88, r: 13, count: 7, droop: 3.0, thick: 2.1 },
    { y: 97, r: 8, count: 6, droop: 2.0, thick: 1.9 },
  ];
  const ornamentPalette = [
    P.glazeRuby,
    P.glazeEmerald,
    P.glazeCobalt,
    P.glazePlum,
    P.glazeGold,
    P.glazeCopper,
    P.glazePearl,
  ];
  const anchorPts = [];

  for (let ti = 0; ti < tiers.length; ti += 1) {
    const tier = tiers[ti];
    const phase = ti * 0.34;
    // Dense inner foliage collar around trunk so no hollow gaps show between whorls
    drawCylinder(g, cx, tier.y - 3, tier.y + 4, cz, tier.r * 0.44, tier.r * 0.25, P.pineDark, 'foliage');

    for (let b = 0; b < tier.count; b += 1) {
      const ang = (b / tier.count) * Math.PI * 2 + phase;
      const len = tier.r * (0.9 + 0.14 * Math.sin(b * 3.1 + ti * 1.7));
      const ex = cx + Math.cos(ang) * len;
      const ez = cz + Math.sin(ang) * len;
      const mx = cx + Math.cos(ang) * (len * 0.56);
      const mz = cz + Math.sin(ang) * (len * 0.56);
      const endY = tier.y - tier.droop;
      const midY = tier.y - tier.droop * 0.28;

      // Sweeping dark-to-bright spruce bough spine with flanking needle fans
      drawPolyline(g, [
        [cx, tier.y + 1, cz, tier.thick * 0.95],
        [mx, midY, mz, tier.thick],
        [ex, endY, ez, tier.thick * 0.65],
      ], (x, y, z) => (
        Math.hypot(x - cx, z - cz) > len * 0.68 ? P.pineTip(x, y, z) : P.pineMid(x, y, z)
      ), 'foliage');

      // Secondary feathered side branchlets for lush natural spruce fullness
      for (const side of [-1, 1]) {
        const sAng = ang + side * 0.42;
        const sLen = len * 0.72;
        drawBeam(
          g,
          [mx, midY - 1, mz],
          [cx + Math.cos(sAng) * sLen, tier.y - tier.droop * 0.72, cz + Math.sin(sAng) * sLen],
          tier.thick * 0.62,
          tier.thick * 0.45,
          P.pineMid,
          'foliage'
        );
      }

      // Crisp upper-surface snow frosting clinging along bough top & drooping tips (lighter near peak!)
      for (let s = 1; s <= 5; s += 1) {
        const st = 0.28 + (s / 5) * 0.72;
        if (ti >= 5 && s <= 2) continue;
        const sx = Math.round(cx + Math.cos(ang) * (len * st));
        const sz = Math.round(cz + Math.sin(ang) * (len * st));
        const sy = Math.round(lerp(tier.y + 1, endY, Math.pow(st, 1.15)) + Math.max(1.2, tier.thick * (1.05 - st * 0.25)));
        if (hash2(sx, sz, ti + 17) > (ti >= 5 ? 0.35 : 0.16)) {
          drawDisc(g, sx, sy, sz, st > 0.7 ? 2.0 : 1.6, P.snowPure, 'snow');
        }
      }

      // Record outer bough nodes for spiral garlands & glossy glazed ornaments
      if (ti <= 5) {
        const ox = Math.round(cx + Math.cos(ang) * (len * 0.8));
        const oz = Math.round(cz + Math.sin(ang) * (len * 0.8));
        const oy = Math.round(lerp(tier.y, endY, 0.78));
        const ornCol = ornamentPalette[(ti * 3 + b) % ornamentPalette.length];
        // Glossy 3x3x3 glazed ornament nested cleanly on a 2-vox brass hook under tip
        boxSafe(g, ox, oy - 3, oz, ox + 1, oy, oz + 1, P.brass, 'brass');
        drawEllipsoid(g, ox + 0.5, oy - 3.5, oz + 0.5, 1.75, 1.85, 1.75, ornCol, 'glaze');
      }

      if (b % 2 === 0) {
        anchorPts.push({
          tier: ti,
          ang,
          x: Math.round(cx + Math.cos(ang) * (len * 0.78)),
          y: Math.round(lerp(tier.y, endY, 0.68)),
          z: Math.round(cz + Math.sin(ang) * (len * 0.78)),
        });
      }
    }
  }

  // --- Spiral glowing warm amber & cerulean emissive_rune star garlands! ---
  const sortedAnchors = [...anchorPts].sort((a, b) => (a.tier - b.tier) || (a.ang - b.ang));
  for (let i = 0; i < sortedAnchors.length - 1; i += 1) {
    const a = sortedAnchors[i];
    const b = sortedAnchors[i + 1];
    if (Math.abs(a.tier - b.tier) > 1) continue;
    // Skip seam jumps that would cut cleanly through the trunk
    const dAng = Math.atan2(Math.sin(b.ang - a.ang), Math.cos(b.ang - a.ang));
    if (Math.abs(dAng) > 1.85) continue;
    const midX = (a.x + b.x) * 0.5;
    const midZ = (a.z + b.z) * 0.5;
    const outDist = Math.max(Math.hypot(a.x - cx, a.z - cz), Math.hypot(b.x - cx, b.z - cz)) * 0.94;
    const mLen = Math.max(1, Math.hypot(midX - cx, midZ - cz));
    const px = cx + ((midX - cx) / mLen) * outDist;
    const pz = cz + ((midZ - cz) / mLen) * outDist;
    const py = Math.min(a.y, b.y) - 3.5;

    // 2-vox continuous gilded tinsel garland cord surviving LOD1
    drawEvenTube(g, [
      [a.x, a.y, a.z],
      [px, py, pz],
      [b.x, b.y, b.z],
    ], P.brass, 'brass');
    // Alternating vivid warm amber & cerulean glowing star-lamp bulbs seated directly on garland!
    const bx = Math.floor(Math.round(px) / 2) * 2;
    const by = Math.floor(Math.round(py) / 2) * 2;
    const bz = Math.floor(Math.round(pz) / 2) * 2;
    const isCerulean = (i % 2) === 1;
    boxSafe(g, bx - 1, by - 1, bz - 1, bx + 2, by + 2, bz + 2, isCerulean ? P.ceruleanGlow : P.amberCore, 'emissive_rune');
  }

  // --- Grand 8-pointed gilded brass & glowing amber star topper (exact top y = 115 = 3.48m!) ---
  boxSafe(g, cx - 2, 100, cz - 2, cx + 2, 104, cz + 2, P.brass, 'brass');
  const starY = 108;
  // Crisp flat-profiled gilded brass star silhouette so rays read sharp from Front/Back/3/4
  drawEllipsoid(g, cx, starY, cz, 2.2, 2.2, 1.8, P.amberCore, 'emissive_rune');
  boxSafe(g, cx - 1, starY - 1, cz - 2, cx + 1, starY + 1, cz + 2, P.amberCore, 'emissive_rune');
  // Top spire ray reaching exact y = 115 (116 * 0.03 = 3.48m!)
  boxSafe(g, cx - 1, starY + 2, cz - 1, cx + 1, 113, cz + 1, P.brassBright, 'brass');
  boxSafe(g, cx, 114, cz - 1, cx, 115, cz + 1, P.brassBright, 'brass');
  boxSafe(g, cx - 1, 102, cz - 1, cx + 1, starY - 2, cz + 1, P.brassBright, 'brass');
  boxSafe(g, cx - 7, starY - 1, cz - 1, cx - 2, starY + 1, cz + 1, P.brassBright, 'brass');
  boxSafe(g, cx + 2, starY - 1, cz - 1, cx + 7, starY + 1, cz + 1, P.brassBright, 'brass');
  boxSafe(g, cx - 8, starY, cz, cx - 7, starY, cz, P.brassBright, 'brass');
  boxSafe(g, cx + 7, starY, cz, cx + 8, starY, cz, P.brassBright, 'brass');
  for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    for (let s = 1; s <= 4; s += 1) {
      boxSafe(g, cx + dx * s, starY + dy * s, cz - 1, cx + dx * (s + 1), starY + dy * (s + 1), cz + 1, s === 4 ? P.brassBright : P.brass, 'brass');
    }
    boxSafe(g, cx + dx * 5, starY + dy * 5, cz, cx + dx * 5, starY + dy * 5, cz, P.brassBright, 'brass');
  }

  return finishFestivalProp(id, g, ctx, {
    polityId: 'marches_ironthorn',
  });
}

// ============================================================================
// 3. fst_harvest_cider_keg_tasting_bar (2.76 x 2.28 x 1.56m, vs = 0.03m)
//    Occupied bounds: x = 4..95 (92), y = 0..75 (76), z = 4..55 (52)
// ============================================================================
export function buildHarvestCiderKegTastingBar(ctx = {}) {
  const id = 'fst_harvest_cider_keg_tasting_bar';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
    'forged_metal', 'glaze', 'iron', 'thatch', 'tile', 'timber',
  ];
  const g = makeFestivalGrid(100, 80, 60, mats);
  const P = makeFestivalPalettes();
  const cx = 50;

  // Grounded cobblestone tavern-booth apron (x = 4..95, z = 4..55, y = 0..1)
  boxSafe(g, 4, 0, 4, 95, 1, 55, P.cobbleXZ, 'ashlar');
  boxSafe(g, 4, 0, 4, 95, 1, 6, P.graniteXZ, 'ashlar');
  boxSafe(g, 4, 0, 53, 95, 1, 55, P.graniteXZ, 'ashlar');
  boxSafe(g, 4, 0, 4, 6, 1, 55, P.graniteXZ, 'ashlar');
  boxSafe(g, 93, 0, 4, 95, 1, 55, P.graniteXZ, 'ashlar');

  // --- Autumn harvest trestle tavern counter (x = 14..85, z = 18..43, y = 2..31) ---
  // Heavy X-frame trestle legs at ends and center
  for (const lx of [16, 49, 82]) {
    boxSafe(g, lx - 1, 2, 18, lx + 1, 4, 42, P.oakDarkXY, 'timber');
    drawBeam(g, [lx, 4, 20], [lx, 28, 40], 1.25, 1.25, P.oakDarkZY, 'timber');
    drawBeam(g, [lx, 4, 40], [lx, 28, 20], 1.25, 1.25, P.oakDarkZY, 'timber');
  }
  // Longitudinal stretcher beam & enclosed front/side paneled cabinet apron
  boxSafe(g, 15, 9, 28, 84, 12, 31, P.oakDarkXY, 'timber');
  boxSafe(g, 15, 2, 41, 84, 28, 42, P.oakXY, 'timber');
  boxSafe(g, 15, 2, 18, 16, 28, 41, P.oakZY, 'timber');
  boxSafe(g, 83, 2, 18, 84, 28, 41, P.oakZY, 'timber');
  // Recessed dark-oak wainscoting & gilded Morningstar crest plaque on front face
  for (const [px0, px1] of [[19, 36], [41, 58], [63, 80]]) {
    boxSafe(g, px0, 6, 43, px1, 25, 43, P.oakDarkXY, 'timber');
    clearBoxSafe(g, px0 + 2, 8, 43, px1 - 2, 23, 43);
  }
  // Central proud brass Morningstar harvest sun plaque on front wainscot
  drawDisc(g, cx, 16, 44, 4.3, P.brass, 'brass');
  boxSafe(g, cx - 2, 15, 44, cx + 2, 17, 45, P.brassBright, 'brass');
  boxSafe(g, cx - 6, 16, 44, cx + 6, 16, 44, P.brassBright, 'brass');
  boxSafe(g, cx, 10, 44, cx, 22, 44, P.brassBright, 'brass');

  // Countertop wide seasoned oak plank slab (y = 29..31, overhanging to x=12..87, z=16..45)
  boxSafe(g, 12, 29, 16, 87, 30, 45, P.oakDarkXY, 'timber');
  boxSafe(g, 12, 31, 16, 87, 31, 45, P.oakXZ, 'timber');
  // Draped crimson-and-ochre harvest cloth runner hanging down front lip of bar
  for (let x = 22; x <= 77; x += 1) {
    const isBorder = x <= 25 || x >= 74 || (x % 6 === 0);
    boxSafe(g, x, 24, 46, x, 31, 46, isBorder ? P.ochreCloth : P.crimsonCloth, 'fabric');
    boxSafe(g, x, 32, 38, x, 32, 45, isBorder ? P.ochreCloth : P.crimsonCloth, 'fabric');
    if (x % 3 === 0) boxSafe(g, x, 23, 46, x, 23, 46, P.goldCloth, 'fabric');
  }

  // --- Grand horizontal brass-tapped oak cider keg on counter left (x = 18..36, y = 32..50) ---
  // Carved oak cradle chocks seated directly on counter top y = 32
  for (const cxCh of [21, 33]) {
    boxSafe(g, cxCh - 1, 32, 22, cxCh + 1, 38, 37, P.oakDarkZY, 'timber');
  }
  const kX0 = 18;
  const kX1 = 36;
  const kCY = 41.5;
  const kCZ = 29.5;
  for (let x = kX0; x <= kX1; x += 1) {
    const t = (x - kX0) / (kX1 - kX0);
    const bulge = Math.sin(t * Math.PI);
    const r = 6.2 + bulge * 1.9;
    const isHoop = x === kX0 + 1 || x === kX0 + 5 || x === kX1 - 5 || x === kX1 - 1;
    const isEnd = x === kX0 || x === kX1;
    const ir = Math.ceil(r + 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dy, dz) <= r + 0.14) {
          const mat = isHoop ? 'iron' : (isEnd ? 'endgrain' : 'timber');
          const fn = isHoop ? P.ironDark : (isEnd ? P.endgrain : P.barrelOak);
          setSafe(g, x, Math.round(kCY + dy), Math.round(kCZ + dz), fn, mat);
        }
      }
    }
  }
  // Top wooden bung plug & gleaming brass spigot tap projecting forward (+Z)
  boxSafe(g, 26, 49, 28, 28, 51, 31, P.endgrainDark, 'endgrain');
  boxSafe(g, 26, 37, 36, 28, 39, 41, P.brass, 'brass');
  boxSafe(g, 26, 35, 40, 28, 37, 42, P.brassBright, 'brass');
  boxSafe(g, 26, 39, 39, 28, 41, 41, P.brassBright, 'brass');
  // Recessed DRY pewter drip tray under spigot (zero static fluid!)
  boxSafe(g, 23, 32, 37, 31, 32, 44, P.pewterDark, 'forged_metal');
  boxSafe(g, 23, 33, 37, 31, 33, 37, P.pewter, 'forged_metal');
  boxSafe(g, 23, 33, 44, 31, 33, 44, P.pewter, 'forged_metal');
  boxSafe(g, 23, 33, 37, 23, 33, 44, P.pewter, 'forged_metal');
  boxSafe(g, 31, 33, 37, 31, 33, 44, P.pewter, 'forged_metal');

  // --- Secondary smaller upright cider keg on right counter & large ground keg behind ---
  const buildStandingBarrel = (bx, bz, y0, h, rMid) => {
    for (let y = y0; y <= y0 + h; y += 1) {
      const t = (y - y0) / h;
      const r = rMid - 1.2 + Math.sin(t * Math.PI) * 1.4;
      const isHoop = y === y0 + 2 || y === y0 + Math.round(h * 0.5) || y === y0 + h - 2;
      const isEnd = y === y0 + h;
      drawDisc(
        g,
        bx,
        y,
        bz,
        r,
        isHoop ? P.ironDark : (isEnd ? P.endgrain : P.barrelOakDark),
        isHoop ? 'iron' : (isEnd ? 'endgrain' : 'timber')
      );
    }
  };
  buildStandingBarrel(69, 26, 32, 16, 6.2);
  boxSafe(g, 68, 36, 32, 70, 38, 36, P.brass, 'brass');
  boxSafe(g, 68, 35, 35, 70, 36, 37, P.brassBright, 'brass');
  // Ground standing cask tucked on right inner floor
  buildStandingBarrel(74, 30, 2, 24, 7.6);
  // Two glazed stoneware cider jugs resting on counter
  for (const [jx, jz, jFn] of [[40, 24, P.glazeCopper], [58, 25, P.glazeGold]]) {
    drawCylinder(g, jx, 32, 38, jz, 2.3, 2.0, jFn, 'glaze');
    drawCylinder(g, jx, 39, 41, jz, 1.2, 1.0, jFn, 'glaze');
    setSafe(g, jx, 42, jz, P.endgrain, 'endgrain');
    boxSafe(g, jx + 2, 35, jz, jx + 3, 39, jz, jFn, 'glaze');
  }

  // --- Row of 4 hollow DRY pewter tasting mugs along front bar ---
  for (const mx of [38, 44, 59, 64]) {
    const mz = 40;
    drawCylinder(g, mx, 32, 37, mz, 1.65, 1.55, P.pewter, 'forged_metal');
    clearBoxSafe(g, mx, 34, mz, mx, 37, mz);
    boxSafe(g, mx + 2, 33, mz, mx + 2, 36, mz, P.pewterDark, 'forged_metal');
  }

  // --- Carved glowing orange jack-o-lantern gourds (emissive_rune faces!) ---
  drawPumpkinJack(g, 51, 32, 35, 5.2, 9.5, P); // Center bar glowing hero jack-o-lantern
  drawPumpkinJack(g, 79, 32, 38, 4.6, 8.2, P); // Right bar grinning jack-o-lantern
  drawPumpkinJack(g, 19, 2, 49, 4.8, 8.6, P);  // Ground front-left welcoming jack-o-lantern
  // Small uncarved cream/orange autumn gourds & apple crate at right foot
  drawEllipsoid(g, 79, 4.5, 49, 3.6, 2.8, 3.6, P.gourdCream, 'glaze');
  drawEllipsoid(g, 85, 3.8, 46, 2.8, 2.2, 2.8, P.pumpkinSmall, 'glaze');
  boxSafe(g, 28, 2, 45, 42, 9, 53, P.oakXY, 'timber');
  boxSafe(g, 29, 3, 46, 41, 8, 52, P.oakDarkXZ, 'timber');
  for (let i = 0; i < 6; i += 1) {
    const ax = 31 + (i % 3) * 4;
    const az = 47 + Math.floor(i / 3) * 4;
    drawEllipsoid(g, ax, 9.5, az, 1.8, 1.8, 1.8, i % 2 === 0 ? P.appleRed : P.appleGold, 'foliage');
  }

  // --- Flared hourglass golden tied wheat sheaves flanking booth corners ---
  for (const wx of [10, 89]) {
    const wz = 45;
    drawCylinder(g, wx, 2, 13, wz, 3.8, 2.0, P.wheatDark, 'thatch');
    drawCylinder(g, wx, 14, 17, wz, 2.0, 2.2, P.wheat, 'thatch');
    drawCylinder(g, wx, 18, 28, wz, 2.4, 4.8, (x, y, z) => (y > 23 ? P.wheat : P.wheatDark(x, y, z)), 'thatch');
    // Curved wheat stalk fan tufts bursting from top of tied sheaf
    for (const dx of [-3, 0, 3]) {
      drawBeam(g, [wx, 24, wz], [wx + dx, 31, wz + (dx === 0 ? 1 : 0)], 1.0, 0.75, P.wheat, 'thatch');
    }
    drawDisc(g, wx, 15, wz, 2.9, P.crimsonCloth, 'fabric');
    drawDisc(g, wx, 16, wz, 2.8, P.goldCloth, 'fabric');
    // Small hay bale tucked beside outer trestle post
    boxSafe(g, wx - 4, 2, 22, wx + 4, 10, 32, P.wheat, 'thatch');
    boxSafe(g, wx - 4, 5, 22, wx + 4, 6, 32, P.rope, 'thatch');
  }
  // Barkeep rear-side lower storage shelf with stacked oak apple-cider bottle crate
  boxSafe(g, 20, 11, 20, 62, 12, 28, P.oakXZ, 'timber');
  boxSafe(g, 24, 13, 21, 36, 19, 27, P.honeyOakXY, 'timber');
  for (const [bx, bFn] of [[42, P.glazeCopper], [47, P.glazeGold], [52, P.glazeEmerald]]) {
    drawCylinder(g, bx, 13, 20, 24, 1.9, 1.6, bFn, 'glaze');
    drawCylinder(g, bx, 21, 23, 24, 0.9, 0.9, P.endgrain, 'endgrain');
  }

  // --- Overhead timber booth posts, signboard, autumn leaf garlands & shingle roof ---
  for (const px of [14, 85]) {
    for (const pz of [18, 43]) {
      boxSafe(g, px - 1, 2, pz - 1, px + 1, 58, pz + 1, P.oakDarkXY, 'timber');
      boxSafe(g, px - 2, 2, pz - 2, px + 2, 6, pz + 2, P.graniteXY, 'ashlar');
    }
    // Corner knee braces & side tie-beam
    drawBeam(g, [px, 50, 18], [px, 58, 28], 0.9, 0.9, P.oakDarkZY, 'timber');
    drawBeam(g, [px, 50, 43], [px, 58, 33], 0.9, 0.9, P.oakDarkZY, 'timber');
    boxSafe(g, px - 1, 57, 14, px + 1, 59, 47, P.oakDarkZY, 'timber');
  }
  boxSafe(g, 11, 57, 42, 88, 60, 45, P.oakDarkXY, 'timber');
  boxSafe(g, 11, 57, 16, 88, 60, 19, P.oakDarkXY, 'timber');

  // Painted oak harvest signboard mounted PROUD on front awning face (clearly unshadowed!)
  boxSafe(g, 33, 49, 53, 67, 58, 55, P.oakDarkXY, 'timber');
  boxSafe(g, 35, 51, 54, 65, 56, 55, P.crimsonCloth, 'fabric');
  // Stylized golden cider mug & autumn apple emblem carved proud in relief on signboard (z <= 55 exact)
  boxSafe(g, 38, 52, 55, 41, 55, 55, P.brassBright, 'brass');
  boxSafe(g, 58, 52, 55, 61, 55, 55, P.brassBright, 'brass');
  boxSafe(g, cx - 2, 52, 55, cx + 2, 54, 55, P.goldCloth, 'fabric');
  boxSafe(g, cx - 1, 51, 55, cx + 1, 55, 55, P.goldCloth, 'fabric');
  setSafe(g, cx, 56, 55, P.autumnGold, 'foliage');
  // Solid iron mounting brackets tying signboard cleanly into front awning beam
  for (const bx of [37, 63]) {
    boxSafe(g, bx, 55, 44, bx + 1, 58, 53, P.ironDark, 'iron');
  }

  // Lush autumn maple-leaf garland swag draped proudly ALONG the front awning lip (z <= 55 exact!)
  for (const [x0, x1] of [[8, 32], [68, 92]]) {
    drawBeam(g, [x0, 54, 53], [x1, 54, 53], 1.15, 1.15, (x, y, z) => {
      const h = hash2(x, y, 71);
      return h > 0.62 ? P.autumnGold(x, y, z) : (h > 0.3 ? P.autumnRed(x, y, z) : P.autumnRusset(x, y, z));
    }, 'foliage', { bendY: -2.8 });
  }
  for (const lx of [22, 77]) {
    drawEvenCord(g, lx, 56, 51, 45, P.iron, 'iron');
    drawOpenLantern(g, lx, 50, 45, 6, 2, P.ironDark, 'iron', P.amberWarm);
  }

  // Pitched russet-shingle harvest awning roof (y = 58..75 exact = 2.28m, x = 4..95, z = 4..55!)
  const roofPeakZ = 30;
  for (let i = 0; i <= 14; i += 1) {
    const y = 59 + i;
    const zF = roofPeakZ + 25 - Math.round(i * 1.72);
    const zB = roofPeakZ - 26 + Math.round(i * 1.72);
    const rowFn = Math.floor(i / 2) % 2 === 0 ? P.shingleRusset : P.shingleRussetDark;
    boxSafe(g, 4, y, Math.max(4, zF - 2), 95, y + 1, Math.min(55, zF), rowFn, 'tile');
    boxSafe(g, 4, y, Math.max(4, zB), 95, y + 1, Math.min(55, zB + 2), rowFn, 'tile');
  }
  // Fill triangular timber gable ends solidly so roof sits watertight & 6-connected
  for (const px of [14, 84]) {
    for (let i = 0; i <= 12; i += 1) {
      const zHalf = Math.max(1, 20 - Math.round(i * 1.55));
      boxSafe(g, px, 60 + i, roofPeakZ - zHalf, px + 1, 60 + i, roofPeakZ + zHalf, P.oakZY, 'timber');
    }
  }
  // Shingle & brass ridge spine peaking at y = 75 exact + turned end acorn finials!
  boxSafe(g, 4, 73, roofPeakZ - 2, 95, 74, roofPeakZ + 2, P.shingleRussetDark, 'tile');
  boxSafe(g, 4, 75, roofPeakZ - 1, 95, 75, roofPeakZ + 1, P.brass, 'brass');
  boxSafe(g, 4, 74, roofPeakZ - 1, 6, 75, roofPeakZ + 1, P.brassBright, 'brass');
  boxSafe(g, 93, 74, roofPeakZ - 1, 95, 75, roofPeakZ + 1, P.brassBright, 'brass');
  // Scalloped front & rear striped harvest fabric valance (leaving center signboard x=33..67 unobstructed!)
  for (let x = 4; x <= 95; x += 1) {
    const stripe = Math.floor((x - 4) / 6) % 2 === 0 ? P.ochreCloth : P.ivoryCloth;
    const drop = Math.round(Math.abs(Math.sin(((x - 4) / 12) * Math.PI)) * 2.5);
    if (x < 33 || x > 67) {
      boxSafe(g, x, 56 - drop, 54, x, 59, 55, stripe, 'fabric');
    }
    boxSafe(g, x, 56 - drop, 4, x, 59, 5, stripe, 'fabric');
  }

  return finishFestivalProp(id, g, ctx, {
    polityId: 'kingdom_morningstar',
  });
}

export const FESTIVALS_A_BUILDERS = Object.freeze({
  fst_bard_timber_performance_stage: buildBardTimberPerformanceStage,
  fst_midwinter_evergreen_lantern_tree: buildMidwinterEvergreenLanternTree,
  fst_harvest_cider_keg_tasting_bar: buildHarvestCiderKegTastingBar,
});
