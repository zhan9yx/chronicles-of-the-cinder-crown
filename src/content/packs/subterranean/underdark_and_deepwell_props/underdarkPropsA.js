/**
 * @file src/content/packs/subterranean/underdark_and_deepwell_props/underdarkPropsA.js
 * Shared pure-JS micro-voxel sculpting primitives, palettes & first 3 Underdark /
 * Deepwell storytelling craft stations & props (vs = 0.03m):
 *   1. udk_drow_spidersilk_weaving_loom   (76 x 72 x 40 -> 2.28 x 2.16 x 1.20m)
 *   2. udk_myconid_spore_fermenting_vat   (66 x 62 x 66 -> 1.98 x 1.86 x 1.98m, dry hollow cavity)
 *   3. udk_deepdelve_crystal_cutting_bench (76 x 58 x 40 -> 2.28 x 1.74 x 1.20m)
 *
 * Pure JS, zero three imports, zero matte fallback, zero static fluids,
 * strictly 6-connected (`rawPruned === 0`) and grounded `minY === 0` at LOD0 & LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.03;

export const CANONICAL_UDK_MATERIALS = Object.freeze(new Set([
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

export function makeUdkGrid(dimX, dimY, dimZ, materialKeys, voxelSizeMeters = VOXEL_SIZE) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_underdark_and_deepwell_props`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_UDK_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_underdark_and_deepwell_props`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

function shadeHex(hex, factor) {
  const r = clamp(Math.round(((hex >> 16) & 255) * factor), 0, 0xf0);
  const g = clamp(Math.round(((hex >> 8) & 255) * factor), 0, 0xf0);
  const b = clamp(Math.round((hex & 255) * factor), 0, 0xf0);
  return (r << 16) | (g << 8) | b;
}

function dampBase(baseFn, dampTopY = 12, factor = 0.78) {
  return (x, y, z) => {
    const col = baseFn(x, y, z);
    if (y >= dampTopY) return col;
    return shadeHex(col, lerp(factor, 1.0, clamp(y / Math.max(1, dampTopY), 0, 1)));
  };
}

/**
 * Shared Underdark & Deepwell palette library. Every RGB channel is capped <= 0xf0 (240)
 * so vertex shading never overflows into byte-collapse darkness.
 */
export function makeUdkPalettes() {
  return {
    // Obsidian & faceted volcanic glass (rich cool slate-indigo tones, never crushed jet black)
    obsRoughXY: paint('ashlar', 0x2a2d3d, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.09 }),
    obsRoughZY: paint('ashlar', 0x252837, { plane: 'zy', courseH: 5, blockD: 8, variance: 0.09 }),
    obsRoughXZ: paint('ashlar', 0x303446, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    obsAshlarXY: paint('ashlar', 0x383d52, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 }),
    obsAshlarZY: paint('ashlar', 0x31364a, { plane: 'zy', courseH: 4, blockD: 7, variance: 0.08 }),
    obsTrim: paint('ashlar', 0x4c546e, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.07 }),
    obsEdge: (x, y, z) => (hash3(x, y, z, 29) > 0.5 ? 0x5c6684 : 0x454e68),
    obsGlaze: (x, y, z) => {
      const band = (Math.floor((x + y) / 3) + Math.floor(z / 4)) % 3;
      if (band === 0) return 0x3a4364;
      if (band === 1) return 0x2a3049;
      return 0x4d567a;
    },

    // Wrought silver, iron, steel & forged bronze/brass
    silver: paint('metal', 0xb0c0d2, { variance: 0.07 }),
    silverBright: paint('metal', 0xd0dcea, { variance: 0.05 }),
    silverDark: paint('metal', 0x768599, { variance: 0.07 }),
    iron: paint('metal', 0x303640, { variance: 0.07 }),
    ironDark: paint('metal', 0x20242c, { variance: 0.06 }),
    steel: paint('metal', 0x7c8796, { variance: 0.07 }),
    steelBright: paint('metal', 0xa6b2c2, { variance: 0.06 }),
    bronze: paint('metal', 0x9c723c, { variance: 0.08 }),
    bronzeDark: paint('metal', 0x6c4c26, { variance: 0.08 }),
    bronzeBright: paint('metal', 0xc99c52, { variance: 0.06 }),
    brass: paint('metal', 0xd2a442, { variance: 0.06 }),
    brassBright: paint('metal', 0xe6c468, { variance: 0.05 }),
    verdigris: paint('metal', 0x4c8274, { variance: 0.08 }),

    // Drow spidersilk & tapestry fabrics
    silkPlum: paint('silk', 0x7d3a82, { variance: 0.08 }),
    silkAmethyst: paint('silk', 0x9b54aa, { variance: 0.07 }),
    silkDeepPlum: paint('silk', 0x4f2459, { variance: 0.07 }),
    silkSilver: paint('silk', 0xc4cce0, { variance: 0.06 }),
    silkLavender: paint('silk', 0xa98ac8, { variance: 0.07 }),
    fabricSlate: paint('silk', 0x404458, { variance: 0.07 }),
    fabricPlum: paint('silk', 0x633368, { variance: 0.07 }),
    fabricStrap: paint('silk', 0x78563c, { variance: 0.07 }),

    // Dwarven basalt & karst limestone
    basaltXY: dampBase(paint('ashlar', 0x484d57, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.08 }), 10, 0.78),
    basaltZY: dampBase(paint('ashlar', 0x40454f, { plane: 'zy', courseH: 5, blockD: 8, variance: 0.08 }), 10, 0.78),
    basaltXZ: paint('ashlar', 0x525864, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    basaltTrim: paint('ashlar', 0x666d7a, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    basaltDark: paint('ashlar', 0x2e323a, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 }),
    karstXY: dampBase(paint('ashlar', 0xa6a496, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.07 }), 14, 0.72),
    karstZY: dampBase(paint('ashlar', 0x989688, { plane: 'zy', courseH: 4, blockD: 7, variance: 0.07 }), 14, 0.72),
    karstXZ: paint('ashlar', 0xb2b0a2, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 }),
    karstDark: paint('ashlar', 0x626158, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 }),
    karstWet: paint('ashlar', 0x565a58, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.08 }),

    // Salt crust, barnacles & pale mycelium
    saltCrust: paint('plaster', 0xdcdcd4, { plane: 'xy', variance: 0.05 }),
    barnacleShell: (x, y, z) => (hash3(x, y, z, 31) > 0.55 ? 0xd8d6cc : 0xbcbab0),
    barnacleCore: () => 0x52545a,
    myceliumPale: paint('plaster', 0xd6d0be, { plane: 'xy', variance: 0.07 }),
    myceliumWarm: paint('plaster', 0xc4b89c, { plane: 'xz', variance: 0.08 }),
    myceliumGill: (x, y, z) => ((x + z) % 2 === 0 ? 0xe0dac8 : 0xbab098),
    sporeSediment: paint('plaster', 0x6c6878, { plane: 'xz', variance: 0.09 }),

    // Giant indigo-fungus chitinous vat skin & shelf caps (`scale`)
    fungusIndigo: (x, y, z) => {
      const n = hash3(x, y, z, 41);
      if (n > 0.72) return 0x4b468c;
      if (n < 0.25) return 0x2c285e;
      return 0x3b3675;
    },
    fungusRib: (x, y, z) => (hash3(x, y, z, 67) > 0.5 ? 0x605aa6 : 0x504992),
    fungusSpot: () => 0x8cc6dc,
    shelfCapDark: (x, y, z) => (hash3(x, y, z, 73) > 0.5 ? 0x48386e : 0x362a56),
    shelfCapMid: (x, y, z) => (hash3(x, y, z, 79) > 0.5 ? 0x644c8e : 0x523e78),

    // Timber, weathered wharf piling & endgrain
    timberDarkXY: paint('timber', 0x463022, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    timberDarkZY: paint('timber', 0x3e2a1e, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.08 }),
    timberMidXY: paint('timber', 0x6e4d34, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    timberMidXZ: paint('timber', 0x765338, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.08 }),
    timberLight: paint('timber', 0x98704a, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.07 }),
    timberWharfXY: dampBase(paint('timber', 0x5c5044, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 }), 24, 0.7),
    timberWharfZY: dampBase(paint('timber', 0x52483d, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.09 }), 24, 0.7),
    timberSalt: paint('timber', 0x7e766b, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.08 }),
    endgrain: paint('endgrain', 0x9e784e, { variance: 0.07 }),
    endgrainDark: paint('endgrain', 0x725236, { variance: 0.08 }),

    // Leather (`fur`), hemp rope (`thatch`), soil, sand, moss (`foliage`), ceramic (`glaze`)
    leather: paint('plaster', 0x6b4024, { plane: 'xy', variance: 0.08 }),
    leatherDark: paint('plaster', 0x452816, { plane: 'xy', variance: 0.08 }),
    leatherTan: paint('plaster', 0x966038, { plane: 'xy', variance: 0.07 }),
    hempRope: paint('thatch', 0xb2945e, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.08 }),
    hempDark: paint('thatch', 0x866c40, { plane: 'zy', courseH: 2, blockW: 3, variance: 0.08 }),
    soil: paint('plaster', 0x3e3530, { plane: 'xz', variance: 0.09 }),
    soilSpore: paint('plaster', 0x4e4656, { plane: 'xz', variance: 0.08 }),
    sand: paint('plaster', 0xa8a496, { plane: 'xz', variance: 0.08 }),
    sandWet: paint('plaster', 0x7e7c72, { plane: 'xz', variance: 0.08 }),
    mossTeal: (x, y, z) => (hash3(x, y, z, 19) > 0.5 ? 0x326a62 : 0x26544e),
    mossPale: (x, y, z) => (hash3(x, y, z, 23) > 0.5 ? 0x46887c : 0x3a746a),
    ceramicTeal: (x, y, z) => ((x + y * 2 + z) % 3 === 0 ? 0x368c94 : 0x266a74),
    ceramicIndigo: (x, y, z) => ((x + y + z * 2) % 3 === 0 ? 0x464e8c : 0x343a6e),

    // Glass & emissive runes / crystals / bioluminescence (every RGB channel <= 0xf0)
    clearGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xc2dce8 : 0x9ec4d8,
    violetGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xc69ee8 : 0xa078cc,
    cyanGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x8ce2ea : 0x66c6d8,
    violetGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xd270f0 : 0xa444d8,
    violetCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe8a8f0 : 0xc66ef0,
    cyanGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5ce4ee : 0x34b8dc,
    cyanCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xa6f0ee : 0x64e0ea,
    tealGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x4ae6d2 : 0x26c2ae,
    tealCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x96f0e2 : 0x56e4ce,
    amberFocus: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0d680 : 0xe4b044,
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
      if (Math.hypot(dx, dz) <= r + 0.16) {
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

export function drawCylinderX(g, x0, x1, cy, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.45);
  for (let x = Math.round(Math.min(x0, x1)); x <= Math.round(Math.max(x0, x1)); x += 1) {
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dy, dz) <= r + 0.16) {
          setSafe(g, x, cy + dy, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

export function drawCylinderZ(g, cx, cy, z0, z1, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.45);
  for (let z = Math.round(Math.min(z0, z1)); z <= Math.round(Math.max(z0, z1)); z += 1) {
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dy) <= r + 0.16) {
          setSafe(g, cx + dx, cy + dy, z, colorOrFn, matKey);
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
 * chains, ropes, spokes, spider legs & mycelium stalks survive LOD0 & LOD1.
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

export function drawPolyline6(g, pts, colorFn, matKey) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    drawBeam6(g, [a[0], a[1], a[2]], [b[0], b[1], b[2]], a[3], b[3], colorFn, matKey);
  }
}

/**
 * Open-cage hanging crystal/emissive lantern suspended from `yTop` with 2x2 chain
 * and 2x2+ emissive core plus clear translucent glass shields so LOD1 stays vivid.
 */
export function drawHangingLantern(g, cx, yTop, cz, opts = {}) {
  const half = opts.half ?? 3;
  const bodyH = opts.bodyH ?? 6;
  const chainLen = opts.chainLen ?? 4;
  const frameFn = opts.frameFn;
  const frameMat = opts.frameMat ?? 'metal';
  const trimFn = opts.trimFn ?? frameFn;
  const trimMat = opts.trimMat ?? frameMat;
  const glassFn = opts.glassFn;
  const glowFn = opts.glowFn;
  const capH = opts.capH ?? 2;

  for (let dy = 0; dy <= chainLen; dy += 1) {
    boxSafe(g, cx, yTop - dy, cz, cx + 1, yTop - dy, cz + 1, frameFn, frameMat);
  }
  const roofTop = yTop - chainLen;
  boxSafe(g, cx - 1, roofTop, cz - 1, cx + 1, roofTop, cz + 1, trimFn, trimMat);
  for (let i = 1; i <= capH; i += 1) {
    const r = Math.min(half + 1, 1 + Math.round((i / Math.max(1, capH)) * half));
    boxSafe(g, cx - r, roofTop - i, cz - r, cx + r, roofTop - i, cz + r, i === capH ? frameFn : trimFn, i === capH ? frameMat : trimMat);
  }
  const yRoof = roofTop - capH;
  const yFloor = yRoof - bodyH;

  for (const sx of [-half, half]) {
    for (const sz of [-half, half]) {
      boxSafe(g, cx + sx, yFloor, cz + sz, cx + sx, yRoof, cz + sz, frameFn, frameMat);
    }
  }
  boxSafe(g, cx - half, yFloor, cz - half, cx + half, yFloor + 1, cz + half, frameFn, frameMat);
  boxSafe(g, cx - half + 1, yFloor - 1, cz - half + 1, cx + half - 1, yFloor - 1, cz + half - 1, trimFn, trimMat);

  for (let y = yFloor + 2; y < yRoof; y += 1) {
    for (let d = -half + 1; d <= half - 1; d += 1) {
      setSafe(g, cx + d, y, cz - half, glassFn, 'glass');
      setSafe(g, cx + d, y, cz + half, glassFn, 'glass');
      setSafe(g, cx - half, y, cz + d, glassFn, 'glass');
      setSafe(g, cx + half, y, cz + d, glassFn, 'glass');
    }
  }
  const coreR = Math.max(1, half - 1);
  boxSafe(g, cx - coreR, yFloor + 2, cz - coreR, cx + coreR, yRoof - 1, cz + coreR, glowFn, 'emissive_rune');
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

export function finishUdkProp(id, g, ctx = {}, extra = {}) {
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
    if (lodDropped > 0) {
      rawPruned += lodDropped;
    }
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
// 1. udk_drow_spidersilk_weaving_loom (76 x 72 x 40 -> 2.28 x 2.16 x 1.20m)
//    Dark-obsidian & wrought-silver Underdark loom frame strung with even-aligned
//    shimmering plum-and-silver spidersilk warp threads (surviving LOD1!),
//    carved spider-crest beam & glowing violet emissive_rune shuttle lantern.
// ============================================================================
export function buildDrowSpidersilkWeavingLoom(ctx = {}) {
  const id = 'udk_drow_spidersilk_weaving_loom';
  const mats = [
    'ashlar', 'emissive_rune', 'fabric', 'forged_metal',
    'glass', 'glaze', 'iron', 'metal', 'silk', 'stone',
  ];
  const g = makeUdkGrid(80, 76, 44, mats, VOXEL_SIZE);
  const P = makeUdkPalettes();
  const cx = 40; // occupied X: 2..77 = 76 vox = 2.28m
  const cz = 22; // occupied Z: 2..41 = 40 vox = 1.20m

  // 1. Grounded stepped obsidian runner feet & wrought-silver tie rails (y = 0..4)
  for (const fx of [12, 62]) {
    // Broad sled feet spanning exact Z: 2..41 (40 vox = 1.20m!)
    boxSafe(g, fx - 5, 0, 2, fx + 5, 2, 41, P.obsRoughXZ, 'stone');
    boxSafe(g, fx - 4, 3, 4, fx + 4, 4, 39, P.obsAshlarXY, 'ashlar');
    // Glossy obsidian chamfered end toes + iron leveling shoes
    boxSafe(g, fx - 5, 0, 2, fx + 5, 1, 5, P.iron, 'iron');
    boxSafe(g, fx - 5, 0, 38, fx + 5, 1, 41, P.iron, 'iron');
    boxSafe(g, fx - 4, 2, 2, fx + 4, 3, 4, P.obsGlaze, 'glaze');
    boxSafe(g, fx - 4, 2, 39, fx + 4, 3, 41, P.obsGlaze, 'glaze');
    // Wrought-silver runner side rails
    boxSafe(g, fx - 5, 2, 6, fx - 5, 3, 37, P.silver, 'metal');
    boxSafe(g, fx + 5, 2, 6, fx + 5, 3, 37, P.silver, 'metal');
  }
  // Low central obsidian tie-plinth & treadle pivot bar spanning between both feet
  boxSafe(g, 14, 0, 18, 60, 2, 26, P.obsRoughXZ, 'stone');
  boxSafe(g, 14, 2, 16, 60, 3, 17, P.silverDark, 'metal');
  boxSafe(g, 14, 2, 27, 60, 3, 28, P.silverDark, 'metal');

  // 2. Gothic arachnid-arched side A-frames (left x=12, right x=62, y=4..60)
  for (const fx of [12, 62]) {
    const dir = fx < cx ? -1 : 1;
    // Main central obsidian pillars rising to crown beam
    boxSafe(g, fx - 3, 4, cz - 3, fx + 3, 58, cz + 3, (x, y, z) => (
      Math.abs(x - fx) > 2 ? P.obsAshlarZY(x, y, z) : P.obsAshlarXY(x, y, z)
    ), 'ashlar');
    // Glossy obsidian vertical inlay ribs along pillar outer faces
    boxSafe(g, fx + dir * 3, 10, cz - 1, fx + dir * 4, 52, cz + 1, P.obsGlaze, 'glaze');
    // Twin forged-silver pillar straps & riveted gothic collars
    for (const cy of [12, 26, 40, 54]) {
      boxSafe(g, fx - 4, cy, cz - 4, fx + 4, cy + 1, cz + 4, P.silver, 'metal');
      boxSafe(g, fx - 4, cy, cz - 1, fx - 4, cy + 1, cz + 1, P.iron, 'iron');
      boxSafe(g, fx + 4, cy, cz - 1, fx + 4, cy + 1, cz + 1, P.iron, 'iron');
    }
    // Swept spider-leg front & rear buttress braces anchored flush into sled feet!
    drawBeam6(g, [fx, 4, 6], [fx, 36, cz - 2], 1.75, 1.35, P.obsTrim, 'stone');
    drawBeam6(g, [fx, 4, 37], [fx, 36, cz + 2], 1.75, 1.35, P.obsTrim, 'stone');
    // Thin wrought-silver spine highlighting each curved buttress
    drawBeam6(g, [fx + dir * 2, 5, 7], [fx + dir * 2, 34, cz - 2], 0.9, 0.85, P.silverBright, 'metal');
    drawBeam6(g, [fx + dir * 2, 5, 36], [fx + dir * 2, 34, cz + 2], 0.9, 0.85, P.silverBright, 'metal');
    // Lower horizontal stretcher + upper cloth-beam cheek arms
    boxSafe(g, fx - 3, 18, 12, fx + 3, 21, 32, P.obsRoughZY, 'stone');
    boxSafe(g, fx - 3, 27, 10, fx + 3, 30, 34, P.obsAshlarZY, 'ashlar');
    // Upper arched warp-beam cradle brackets
    boxSafe(g, fx - 3, 49, 13, fx + 3, 53, 31, P.obsAshlarZY, 'ashlar');
  }

  // 3. Carved Spider-Crest Crown Beam (x=4..70, y=56..71 -> 2.16m exact!)
  boxSafe(g, 8, 56, cz - 4, 66, 61, cz + 4, P.obsAshlarXY, 'ashlar');
  boxSafe(g, 6, 56, cz - 5, 68, 57, cz + 5, P.silver, 'metal');
  boxSafe(g, 6, 61, cz - 5, 68, 62, cz + 5, P.silverBright, 'metal');
  // Central arched crown pediment above spider emblem (y=62..71)
  for (let dx = -16; dx <= 16; dx += 1) {
    const h = Math.round(9 * Math.max(0, 1 - Math.pow(Math.abs(dx) / 16, 1.55)));
    boxSafe(g, 37 + dx, 62, cz - 3, 37 + dx, 62 + h, cz + 3, P.obsRoughXY, 'stone');
    setSafe(g, 37 + dx, 62 + h, cz + 3, P.silverBright, 'metal');
    setSafe(g, 37 + dx, 62 + h, cz - 3, P.silverBright, 'metal');
  }
  // Pointed obsidian & silver spire finials on left/right crown corners (reaching y=71!)
  for (const fx of [12, 62]) {
    boxSafe(g, fx - 3, 62, cz - 3, fx + 3, 64, cz + 3, P.obsGlaze, 'glaze');
    boxSafe(g, fx - 2, 65, cz - 2, fx + 2, 67, cz + 2, P.silver, 'metal');
    boxSafe(g, fx - 1, 68, cz - 1, fx + 1, 71, cz + 1, P.silverBright, 'metal');
  }
  // Sculpted Central Eight-Legged Wrought-Silver Spider Crest on BOTH +Z & -Z faces!
  for (const side of [-1, 1]) {
    const zf = cz + side * 4;
    const zOut = cz + side * 5;
    // Glossy obsidian abdomen jewel + silver cephalothorax
    drawEllipsoid(g, 37, 65.5, zOut, 3.8, 3.1, 1.5, P.obsGlaze, 'glaze');
    boxSafe(g, 35, 62, zOut - side, 39, 64, zOut, P.silverBright, 'metal');
    // Dark brow recess framing rich electric-violet spider eyes (2 vox deep in Z for LOD1!)
    boxSafe(g, 34, 63, zOut, 40, 64, zOut, P.ironDark, 'iron');
    boxSafe(g, 35, 61, zf, 36, 62, zOut, P.violetGlow, 'emissive_rune');
    boxSafe(g, 38, 61, zf, 39, 62, zOut, P.violetGlow, 'emissive_rune');
    // 4 pairs of bold splayed 6-connected wrought-silver arachnid legs framing the crest
    for (const sx of [-1, 1]) {
      drawBeam6(g, [37 + sx * 3, 64, zOut], [37 + sx * 9, 68, zf], 0.95, 0.8, P.silverBright, 'metal');
      drawBeam6(g, [37 + sx * 9, 68, zf], [37 + sx * 13, 63, zf], 0.85, 0.8, P.silver, 'metal');
      drawBeam6(g, [37 + sx * 3, 63, zOut], [37 + sx * 11, 62, zf], 0.95, 0.8, P.silverBright, 'metal');
      drawBeam6(g, [37 + sx * 11, 62, zf], [37 + sx * 15, 57, zf], 0.85, 0.8, P.silver, 'metal');
    }
  }
  // Glowing violet rune frieze inlays flanking crown beam (even-aligned 2-vox tall!)
  for (const rx of [18, 22, 50, 54]) {
    boxSafe(g, rx, 58, cz - 4, rx + 1, 59, cz + 4, P.violetGlow, 'emissive_rune');
  }

  // 4. Warp Roller, Cloth Breast Beam, Take-Up Roller & Silver Ratchet Gears
  // Upper heavy forged-metal warp shaft + silk-wound spool core (y=50..54, z=20..24)
  drawCylinderX(g, 10, 64, 52, cz, 1.5, P.steel, 'forged_metal');
  drawCylinderX(g, 18, 56, 52, cz, 3.0, (x, y, z) => (
    (x % 4 < 2) ? P.silkPlum(x, y, z) : P.silkLavender(x, y, z)
  ), 'silk');
  // Ratchet gear wheels on both ends of upper warp roller
  for (const gx of [15, 59]) {
    drawCylinderX(g, gx, gx + 1, 52, cz, 4.2, P.silver, 'metal');
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      boxSafe(g, gx, 52 + Math.round(Math.sin(a) * 4), cz + Math.round(Math.cos(a) * 4), gx + 1, 52 + Math.round(Math.sin(a) * 4), cz + Math.round(Math.cos(a) * 4), P.iron, 'iron');
    }
  }

  // Front breast cloth beam (y=28..30, z=28..31) & lower take-up roller (y=18..22, z=21..25)
  drawCylinderX(g, 12, 62, 29, 30, 1.8, P.silverDark, 'forged_metal');
  drawCylinderX(g, 12, 62, 20, cz, 2.0, P.steel, 'forged_metal');
  drawCylinderX(g, 18, 56, 20, cz, 3.2, (x, y, z) => (
    ((x + z) % 3 === 0) ? P.silkSilver(x, y, z) : P.silkDeepPlum(x, y, z)
  ), 'silk');

  // Rear cloth apron wrap spanning down behind take-up roller (`fabric`)
  boxSafe(g, 18, 12, cz - 3, 56, 26, cz - 2, (x, y, z) => (
    (x % 6 === 0 || y % 5 === 0) ? P.fabricPlum(x, y, z) : P.fabricSlate(x, y, z)
  ), 'fabric');
  // Lower crossbar connecting bottom of rear cloth apron back to side frames (6-connected!)
  boxSafe(g, 14, 10, cz - 3, 60, 12, cz - 1, P.obsRoughXY, 'stone');

  // 5. Even-Aligned Shimmering Plum-and-Silver Spidersilk Warp Threads (LOD1 Safe!)
  // Every thread is 2 vox wide (even X..X+1) & 2 vox deep (Z..Z+1) so downsample(2) keeps ALL threads!
  for (let wx = 18; wx <= 54; wx += 4) {
    const isSilver = ((wx - 18) / 4) % 2 === 0;
    const shedZ = isSilver ? cz - 2 : cz + 2;
    const col = isSilver ? P.silkSilver : P.silkAmethyst;
    // Upper warp roller down to shed heddle harness
    boxSafe(g, wx, 40, shedZ, wx + 1, 52, shedZ + 1, col, 'silk');
    // Lower heddle harness slanted smoothly forward to woven cloth header
    boxSafe(g, wx, 32, cz, wx + 1, 40, cz + 1, col, 'silk');
    boxSafe(g, wx, 38, shedZ, wx + 1, 41, cz + 1, col, 'silk');
  }
  // Dual wrought-silver heddle reed harness bars holding warp shed cleanly in frame
  boxSafe(g, 14, 44, cz - 3, 60, 46, cz - 1, P.silver, 'metal');
  boxSafe(g, 14, 38, cz + 1, 60, 40, cz + 3, P.silverBright, 'metal');
  // Woven geometric spidersilk tapestry sheet (y=23..34) draped brightly across front breast beam!
  for (let y = 23; y <= 34; y += 1) {
    const t = clamp((31 - y) / 7, 0, 1);
    const wz = Math.round(lerp(cz, 30, y <= 30 ? t : 0.25));
    for (let x = 18; x <= 55; x += 1) {
      const dx = Math.abs(x - 36.5);
      const dy = Math.abs(y - 28.5);
      const diamond = Math.abs((dx + dy) % 8 - 4) <= 1;
      const border = x <= 20 || x >= 53 || y === 34 || y === 23;
      const innerDiamond = Math.abs(dx) + Math.abs(dy) <= 4;
      const col = border ? P.silkSilver : (innerDiamond ? P.silkLavender : (diamond ? P.silkAmethyst : P.silkPlum));
      boxSafe(g, x, y, wz - 1, x, y, wz + 1, col, 'silk');
    }
  }
  // Weaver's horizontal beater bar & resting pointed silver-and-obsidian shuttle with plum bobbin
  boxSafe(g, 14, 34, cz + 1, 60, 36, cz + 3, P.steel, 'forged_metal');
  // Side pendulum arms suspending beater bar from crown beam (6-connected!)
  boxSafe(g, 15, 36, cz + 1, 16, 56, cz + 2, P.iron, 'iron');
  boxSafe(g, 58, 36, cz + 1, 59, 56, cz + 2, P.iron, 'iron');
  // Resting weaver's shuttle on front cloth apron
  boxSafe(g, 32, 31, 29, 44, 33, 32, P.obsGlaze, 'glaze');
  boxSafe(g, 30, 32, 30, 46, 32, 31, P.silverBright, 'metal');
  boxSafe(g, 36, 32, 30, 40, 34, 32, P.silkPlum, 'silk');
  // Draped finished silk bolt tail rolling down onto lower front roller
  boxSafe(g, 18, 20, 27, 55, 24, 30, (x, y, z) => ((x % 5 === 0) ? P.fabricPlum(x, y, z) : P.fabricSlate(x, y, z)), 'fabric');
  boxSafe(g, 20, 19, 25, 53, 22, 27, P.silkPlum, 'silk');

  // 6. Four Grounded Weaver Foot Treadles + Silver Linkage Cords up to Heddles
  for (let i = 0; i < 4; i += 1) {
    const tx = 26 + i * 7;
    boxSafe(g, tx, 2, 18, tx + 3, 4, 34, P.fabricSlate, 'fabric');
    boxSafe(g, tx, 0, 19, tx + 3, 2, 23, P.iron, 'iron');
    // Silver linkage cord (2 vox thick, 6-connected straight up to lower crossbar/heddle!)
    const cordZ = i % 2 === 0 ? cz + 2 : cz - 2;
    boxSafe(g, tx + 1, 4, cordZ, tx + 2, 39, cordZ + 1, P.silver, 'metal');
  }

  // 7. Side Spool Rack (left outer x=2..8) & Hanging Violet Shuttle Lantern (right x=67..77 -> exact 76 vox!)
  // Left wrought-silver yarn spool rack holding spare plum & silver spidersilk bobbins
  boxSafe(g, 4, 34, cz - 2, 12, 36, cz + 2, P.silver, 'metal');
  drawBeam6(g, [5, 35, cz], [11, 26, cz], 1.1, 1.1, P.iron, 'iron');
  for (const [sx, col] of [[5, P.silkAmethyst], [9, P.silkSilver]]) {
    drawCylinderY(g, sx, 36, 44, cz, 2.0, 2.0, col, 'silk');
    drawDisc(g, sx, 36, cz, 2.3, P.silverBright, 'metal');
    drawDisc(g, sx, 44, cz, 2.3, P.silverBright, 'metal');
  }
  // Small glowing violet wall-bracket shuttle lamp tucked cleanly inside x >= 2!
  boxSafe(g, 3, 28, cz - 2, 9, 30, cz + 2, P.silverDark, 'metal');
  drawHangingLantern(g, 5, 52, cz, {
    half: 2,
    bodyH: 5,
    chainLen: 4,
    capH: 2,
    frameFn: P.silver,
    frameMat: 'metal',
    trimFn: P.iron,
    trimMat: 'iron',
    glassFn: P.violetGlass,
    glowFn: P.violetGlow,
  });
  // Top arm attaching left hanging lantern cleanly to left pillar (y=52..54!)
  boxSafe(g, 4, 52, cz - 1, 12, 54, cz + 2, P.silver, 'metal');

  // Right arched silver gooseneck davit arm & HERO glowing violet shuttle lantern (hood reaches x=77!)
  drawPolyline6(g, [
    [62, 54, cz, 1.4],
    [68, 57, cz, 1.25],
    [73, 55, cz, 1.15],
    [73, 50, cz, 1.1],
  ], P.silverBright, 'metal');
  drawBeam6(g, [62, 46, cz], [69, 56, cz], 0.9, 0.9, P.iron, 'iron');
  drawHangingLantern(g, 73, 49, cz, {
    half: 3,
    bodyH: 7,
    chainLen: 4,
    capH: 2,
    frameFn: P.silverBright,
    frameMat: 'metal',
    trimFn: P.iron,
    trimMat: 'iron',
    glassFn: P.violetGlass,
    glowFn: P.violetCore,
  });
  // Contrasting iron collar ferrule right above right lantern hood
  boxSafe(g, 72, 47, cz - 1, 74, 48, cz + 2, P.iron, 'iron');

  // Small velvet pin-cushion & obsidian shuttle tray on right side foot
  boxSafe(g, 58, 4, 30, 66, 7, 36, P.obsAshlarXY, 'ashlar');
  drawEllipsoid(g, 62, 8.2, 33, 2.8, 1.6, 2.4, P.silkPlum, 'silk');

  return finishUdkProp(id, g, ctx, {
    archetype: 'drow_spidersilk_weaving_loom',
    biomeId: 'underdark_mycelium_cavern',
    polityId: 'underdark_drow_enclave',
  });
}

// ============================================================================
// 2. udk_myconid_spore_fermenting_vat (66 x 62 x 66 -> 1.98 x 1.86 x 1.98m)
//    Giant ribbed indigo-fungus & pale-mycelium alchemical brew vat with
//    GENUINELY HOLLOWED DRY interior (ZERO static fluids!), flanking glowing
//    cyan emissive_rune spore pods & timber ladle rack.
// ============================================================================
export function buildMyconidSporeFermentingVat(ctx = {}) {
  const id = 'udk_myconid_spore_fermenting_vat';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'foliage', 'glaze',
    'plaster', 'scale', 'soil', 'thatch', 'timber',
  ];
  const g = makeUdkGrid(70, 66, 70, mats, VOXEL_SIZE);
  const P = makeUdkPalettes();
  const cx = 29; // vat core centered slightly left so ladle rack fills +X nicely (occupied X: 2..67 = 66 vox)
  const cz = 34; // occupied Z: 2..67 = 66 vox

  // 1. Broad grounded fungal mycelium root apron & soil mulch mat (y = 0..4)
  for (let dz = -32; dz <= 33; dz += 1) {
    for (let dx = -27; dx <= 31; dx += 1) {
      const rx = dx;
      const rz = dz;
      const ang = Math.atan2(rz, rx);
      const lobe = 20 + Math.sin(ang * 5) * 4.5 + Math.cos(ang * 3 + 0.7) * 3.0;
      const d = Math.hypot(rx, rz);
      if (d <= lobe + 2.5 && cx + dx >= 2 && cx + dx <= 64 && cz + dz >= 2 && cz + dz <= 67) {
        if (d <= lobe) {
          setSafe(g, cx + dx, 0, cz + dz, P.soil, 'soil');
          if (d <= lobe - 2.0) {
            setSafe(g, cx + dx, 1, cz + dz, hash2(cx + dx, cz + dz, 17) > 0.65 ? P.mossTeal : P.soilSpore, hash2(cx + dx, cz + dz, 17) > 0.65 ? 'foliage' : 'soil');
          }
        }
      }
    }
  }
  // Thick radial pale-mycelium anchor roots clasping cavern soil (clamped strictly inside 2..67!)
  const rootTargets = [
    [4, 24, 2.0],
    [7, 13, 1.9],
    [22, 4, 2.0],
    [40, 5, 2.0],
    [11, 55, 2.0],
    [24, 65, 2.0],
    [46, 61, 1.9],
    [53, 46, 2.0],
  ];
  for (const [rx, rz, rr] of rootTargets) {
    drawPolyline6(g, [
      [cx + (rx - cx) * 0.44, 11, cz + (rz - cz) * 0.44, rr * 1.45],
      [cx + (rx - cx) * 0.66, 6, cz + (rz - cz) * 0.66, rr * 1.18],
      [cx + (rx - cx) * 0.84, 3, cz + (rz - cz) * 0.96, rr * 0.92],
      [rx, 1, rz, rr * 0.8],
    ], P.myceliumPale, 'plaster');
    // Grounded flat root pad ensuring LOD1 keeps minY === 0 & exact outer 66x66 footprint
    boxSafe(g, Math.max(2, rx - 2), 0, Math.max(2, rz - 2), Math.min(67, rx + 2), 1, Math.min(67, rz + 2), P.myceliumWarm, 'plaster');
  }

  // 2. Giant Ribbed Indigo-Fungus & Pale-Mycelium Vat Body (y = 1..40, OPEN DRY TOP!)
  const vatBottomY = 2;
  const vatFloorTopY = 9;
  const vatRimY = 40;
  for (let y = vatBottomY; y <= vatRimY; y += 1) {
    const t = (y - vatBottomY) / (vatRimY - vatBottomY);
    const bulge = Math.sin(t * Math.PI * 0.92) * 5.2;
    const baseR = 14.5 + bulge;
    const isRim = y >= vatRimY - 3;
    const rimFlare = isRim ? (y - (vatRimY - 4)) * 0.85 : 0;
    const isHoop = y === 12 || y === 13 || y === 26 || y === 27;
    const irMax = Math.ceil(baseR + rimFlare + 4.5);

    for (let dz = -irMax; dz <= irMax; dz += 1) {
      for (let dx = -irMax; dx <= irMax; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const rib = Math.sin(ang * 12);
        const ribOffset = rib > 0.35 ? 1.55 : (rib < -0.55 ? -0.4 : 0);
        const rOut = baseR + rimFlare + (isHoop ? 1.35 : ribOffset);
        const rIn = y <= vatFloorTopY ? 0 : Math.max(12.2, baseR - 3.6);

        if (d > rOut || d < rIn) continue;

        if (isRim && d >= rOut - 3.4) {
          // Rolled scalloped pale-mycelium mushroom lip rim
          setSafe(g, cx + dx, y, cz + dz, y === vatRimY ? P.myceliumPale : P.myceliumGill, 'plaster');
        } else if (isHoop && d >= rOut - 1.55) {
          // Woven braided mycelium/hemp tension hoops + brass rivets
          const isRivet = Math.abs(Math.sin(ang * 6)) > 0.94;
          setSafe(
            g,
            cx + dx,
            y,
            cz + dz,
            isRivet ? P.brassBright : (y % 2 === 0 ? P.hempRope : P.hempDark),
            isRivet ? 'brass' : 'thatch'
          );
        } else if (y <= vatFloorTopY && d < 12.6) {
          // STRICTLY DRY pale-mycelium bottom floor with dry dusty spore ring stain!
          const dryStain = y === vatFloorTopY && d < 10.5;
          setSafe(
            g,
            cx + dx,
            y,
            cz + dz,
            dryStain ? (d < 6.0 ? P.sporeSediment : P.soilSpore) : P.myceliumWarm,
            dryStain ? 'soil' : 'plaster'
          );
        } else if (d < rIn + 1.8) {
          // Exposed hollow interior ribbed pale-mycelium gill walls (dry!)
          setSafe(g, cx + dx, y, cz + dz, Math.abs(Math.sin(ang * 12)) > 0.7 ? P.myceliumWarm : P.myceliumGill, 'plaster');
        } else {
          // Outer indigo-violet chitinous ribbed fungus shell with pale speckles
          const isRibCrest = rib > 0.55;
          const isSpot = !isRibCrest && y > 15 && y < 35 && hash3(cx + dx, y, cz + dz, 83) > 0.92;
          setSafe(
            g,
            cx + dx,
            y,
            cz + dz,
            isSpot ? P.fungusSpot : (isRibCrest ? P.fungusRib : P.fungusIndigo),
            'scale'
          );
        }
      }
    }
  }
  // Explicitly guarantee hollowed DRY upper interior (clearBox/radial clear strictly above floor!)
  for (let y = vatFloorTopY + 1; y <= vatRimY + 2; y += 1) {
    const t = clamp((y - vatBottomY) / (vatRimY - vatBottomY), 0, 1);
    const rClear = Math.max(11.5, 14.5 + Math.sin(t * Math.PI * 0.92) * 5.2 - 3.8);
    const ic = Math.ceil(rClear);
    for (let dz = -ic; dz <= ic; dz += 1) {
      for (let dx = -ic; dx <= ic; dx += 1) {
        if (Math.hypot(dx, dz) <= rClear) {
          clearSafe(g, cx + dx, y, cz + dz);
        }
      }
    }
  }

  // Carved dry timber & brass fermentation spigot tap on front (+Z) belly
  const tapZ = cz + 20;
  boxSafe(g, cx - 2, 14, tapZ - 2, cx + 2, 18, tapZ + 3, P.timberMidXY, 'timber');
  boxSafe(g, cx - 1, 15, tapZ + 2, cx + 1, 17, tapZ + 6, P.brass, 'brass');
  boxSafe(g, cx - 1, 13, tapZ + 4, cx + 1, 15, tapZ + 6, P.brassBright, 'brass');
  // T-handle valve key on top of brass tap
  boxSafe(g, cx, 17, tapZ + 4, cx, 20, tapZ + 5, P.brassBright, 'brass');
  boxSafe(g, cx - 2, 19, tapZ + 4, cx + 2, 20, tapZ + 5, P.brass, 'brass');

  // Small moss/lichen tufts tucked at mycelium base crevices
  for (const [mx, mz, mr] of [
    [13, 21, 3.2],
    [16, 48, 3.4],
    [43, 18, 2.8],
    [35, 58, 3.0],
  ]) {
    drawEllipsoid(g, mx, 2.2, mz, mr, 1.8, mr, P.mossPale, 'foliage');
    drawEllipsoid(g, mx, 0.8, mz, mr + 0.6, 1.0, mr + 0.6, P.mossTeal, 'foliage');
  }

  // 3. Flanking Glowing Cyan Emissive Spore Pods (rising behind & beside vat up to y=61!)
  const drawSporePod = (bx, bz, topX, topY, topZ, capR, seed) => {
    const midX = lerp(bx, topX, 0.45) + (bx < cx ? -2 : 2);
    const midZ = lerp(bz, topZ, 0.45) + (bz < cz ? -2 : 2);
    const midY = lerp(2, topY, 0.55);
    drawPolyline6(g, [
      [bx, 0, bz, 2.3],
      [midX, midY, midZ, 1.85],
      [topX, topY - 4, topZ, 1.55],
    ], P.myceliumPale, 'plaster');
    boxSafe(g, bx - 1, 0, bz - 1, bx + 1, 1, bz + 1, P.myceliumWarm, 'plaster');

    // Hooded ribbed indigo mushroom cap sheltering a bright 2x2x2+ glowing cyan spore core!
    const ir = Math.ceil(capR + 0.8);
    for (let dy = -2; dy <= Math.ceil(capR * 0.72); dy += 1) {
      const hRatio = clamp((dy + 2) / Math.max(1, capR * 0.72 + 2), 0, 1);
      const rLayer = capR * Math.sin(hRatio * Math.PI * 0.5 + 0.35);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d <= rLayer + 0.25 && (dy >= 1 || d >= rLayer - 2.0)) {
            const isSpot = dy >= 2 && hash3(topX + dx, topY + dy, topZ + dz, seed) > 0.84;
            setSafe(
              g,
              topX + dx,
              topY - 4 + dy,
              topZ + dz,
              isSpot ? P.fungusSpot : (dy === 0 ? P.fungusRib : P.fungusIndigo),
              'scale'
            );
          }
        }
      }
    }
    // Blazing cyan emissive spore cluster tucked underneath hood (strictly 6-connected, survives LOD1!)
    const coreR = Math.max(2.0, capR * 0.56);
    drawEllipsoid(g, topX, topY - 4.6, topZ, coreR, 2.4, coreR, P.cyanCore, 'emissive_rune');
    // Glowing gill collar tucked directly inside cap underside (zero detached rim voxels!)
    for (let a = 0; a < 12; a += 1) {
      const ang = (a / 12) * Math.PI * 2;
      const gx = topX + Math.round(Math.cos(ang) * (capR - 2.3));
      const gz = topZ + Math.round(Math.sin(ang) * (capR - 2.3));
      boxSafe(g, gx, topY - 4, gz, gx + 1, topY - 2, gz + 1, P.cyanGlow, 'emissive_rune');
    }
  };

  // Hero tall spore pod rear-left reaching exact y = 61 (62 vox = 1.86m exact!)
  drawSporePod(12, 16, 14, 59, 14, 7.2, 31);
  // Secondary tall pod rear-right
  drawSporePod(44, 15, 46, 54, 13, 6.2, 47);
  // Low flanking lantern pod front-left
  drawSporePod(11, 48, 9, 44, 52, 5.4, 59);
  // Small glowing cyan button mushrooms clustered at front & rear roots
  for (const [mx, mz, mh, mr] of [
    [18, 56, 11, 2.8],
    [14, 52, 7, 2.1],
    [39, 57, 10, 2.6],
    [43, 55, 6, 1.9],
    [30, 8, 9, 2.4],
  ]) {
    boxSafe(g, mx, 0, mz, mx + 1, mh - 2, mz + 1, P.myceliumPale, 'plaster');
    drawEllipsoid(g, mx + 0.5, mh - 1, mz + 0.5, mr, 1.7, mr, P.cyanGlow, 'emissive_rune');
  }

  // 4. Attached Cavern Timber Ladle Rack (+X side x = 50..67, z = 24..48, grounded y = 0..48!)
  // Shared plank base deck bridging seamlessly into vat root apron
  boxSafe(g, 48, 0, 24, 67, 2, 46, P.timberDarkXY, 'timber');
  boxSafe(g, 48, 2, 24, 67, 2, 46, P.timberMidXZ, 'timber');
  // Twin vertical sturdy A-frame timber uprights & angled braces
  for (const uz of [26, 44]) {
    boxSafe(g, 56, 2, uz - 1, 59, 47, uz + 1, P.timberDarkZY, 'timber');
    drawBeam6(g, [50, 2, uz], [57, 26, uz], 1.15, 1.05, P.timberMidXY, 'timber');
    drawBeam6(g, [65, 2, uz], [58, 26, uz], 1.15, 1.05, P.timberMidXY, 'timber');
    // Brass corner bracket straps
    boxSafe(g, 56, 43, uz - 1, 59, 44, uz + 1, P.brass, 'brass');
    boxSafe(g, 56, 47, uz - 1, 59, 47, uz + 1, P.endgrain, 'endgrain');
  }
  // Upper notched crossbeam & mid stabilizer rail
  boxSafe(g, 55, 42, 24, 60, 45, 46, P.timberMidXY, 'timber');
  boxSafe(g, 56, 20, 26, 59, 22, 44, P.timberDarkXY, 'timber');
  // Short timber brace linking ladle rack firmly to outer vat body shoulder
  boxSafe(g, 45, 20, 32, 57, 22, 36, P.timberMidXZ, 'timber');
  // Two long-handled carved wooden fermentation ladles hanging proudly on outer +X rack pegs!
  for (const lz of [31, 39]) {
    boxSafe(g, 61, 14, lz, 62, 44, lz + 1, P.timberLight, 'timber');
    boxSafe(g, 59, 43, lz, 63, 44, lz + 1, P.brassBright, 'brass');
    // Hollowed dry wooden scoop bowl at bottom (endgrain!)
    drawEllipsoid(g, 62, 13, lz + 0.5, 3.3, 2.7, 2.8, P.endgrain, 'endgrain');
    clearBoxSafe(g, 61, 14, lz, 63, 16, lz + 1);
  }
  // Coiled hemp siphon hose resting cleanly on rack deck corner (front-right z=40..46)
  for (let ry = 3; ry <= 6; ry += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 1.7 && d <= (ry === 6 ? 3.5 : 4.2)) {
          setSafe(g, 62 + dx, ry, 41 + dz, ry % 2 === 0 ? P.hempRope : P.hempDark, 'thatch');
        }
      }
    }
  }
  // Dry glazed ceramic spore-culture amphora seated on rack deck rear-right corner (z=27..33)
  drawCylinderY(g, 63, 3, 5, 29, 2.5, 3.2, P.ceramicTeal, 'glaze');
  drawCylinderY(g, 63, 6, 10, 29, 3.5, 2.8, P.ceramicIndigo, 'glaze');
  drawCylinderY(g, 63, 11, 13, 29, 1.8, 2.2, P.ceramicTeal, 'glaze');
  clearBoxSafe(g, 62, 12, 28, 64, 14, 30);
  boxSafe(g, 62, 13, 29, 64, 14, 30, P.endgrainDark, 'endgrain');

  const fluidContainers = Object.freeze([
    Object.freeze({
      id: 'myconid_spore_vat_cavity',
      kind: 'open_vat',
      initialMass: 0,
      dryShell: true,
      forbidStaticWater: true,
      rimY: 1.23,
      floorY: 0.30,
      innerRadiusM: 0.42,
    }),
  ]);

  const handle = finishUdkProp(id, g, ctx, {
    archetype: 'myconid_spore_fermenting_vat',
    biomeId: 'underdark_mycelium_cavern',
    polityId: 'neutral_mistfen_apothecary_coven',
    fluidContainers,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.fluidContainers = fluidContainers;
  }
  return handle;
}

// ============================================================================
// 3. udk_deepdelve_crystal_cutting_bench (76 x 58 x 40 -> 2.28 x 1.74 x 1.20m)
//    Dwarven basalt-and-bronze subterranean gem-cutting workbench with spoked
//    iron grinding wheel, clamped faceted violet/cyan quartz prism (emissive_rune),
//    brass calipers, stone hammers & leather specimen satchel.
// ============================================================================
export function buildDeepdelveCrystalCuttingBench(ctx = {}) {
  const id = 'udk_deepdelve_crystal_cutting_bench';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'forged_metal', 'fur', 'glass', 'iron', 'stone', 'timber',
  ];
  const g = makeUdkGrid(80, 62, 44, mats, VOXEL_SIZE);
  const P = makeUdkPalettes();
  const cz = 22; // occupied Z: 2..41 = 40 vox = 1.20m

  // 1. Massive Stepped Dwarven Basalt Workbench Legs & Bronze Foot Guards (y = 0..24)
  for (const lx of [12, 64]) {
    // Broad stepped plinth feet (grounded y = 0..3)
    boxSafe(g, lx - 7, 0, 5, lx + 7, 3, 37, P.basaltDark, 'stone');
    boxSafe(g, lx - 7, 0, 5, lx + 7, 2, 7, P.bronzeDark, 'brass');
    boxSafe(g, lx - 7, 0, 35, lx + 7, 2, 37, P.bronzeDark, 'brass');
    // Carved basalt leg pillars with recessed chevron relief panels
    boxSafe(g, lx - 5, 4, 8, lx + 5, 24, 34, (x, y, z) => (
      Math.abs(x - lx) > 4 ? P.basaltZY(x, y, z) : P.basaltXY(x, y, z)
    ), 'ashlar');
    // Bronze vertical corner ribs & dwarven band straps
    for (const cy of [8, 16, 23]) {
      boxSafe(g, lx - 6, cy, 7, lx + 6, cy + 1, 35, P.bronze, 'brass');
    }
    clearBoxSafe(g, lx - 2, 10, 8, lx + 2, 21, 8);
    clearBoxSafe(g, lx - 2, 10, 34, lx + 2, 21, 34);
  }
  // Rear carved basalt stretcher panel + lower tool shelf (y = 6..10)
  boxSafe(g, 16, 6, 9, 60, 9, 32, P.basaltXZ, 'stone');
  boxSafe(g, 16, 10, 10, 60, 22, 12, P.basaltXY, 'ashlar');
  // Carved dwarven brass-framed rear panel & ventilation boss so Back 3/4 shines
  boxSafe(g, 20, 12, 9, 34, 20, 10, P.bronze, 'brass');
  clearBoxSafe(g, 22, 14, 9, 32, 18, 9);
  boxSafe(g, 22, 14, 10, 32, 18, 10, P.basaltDark, 'stone');
  boxSafe(g, 42, 12, 9, 56, 20, 10, P.bronze, 'brass');
  clearBoxSafe(g, 44, 14, 9, 54, 18, 9);
  boxSafe(g, 44, 14, 10, 54, 18, 10, P.basaltDark, 'stone');
  // Bronze front shelf lip
  boxSafe(g, 16, 8, 32, 60, 9, 33, P.bronze, 'brass');

  // Lower shelf storytelling props: spare timber specimen crate & raw quartz geodes!
  boxSafe(g, 20, 10, 16, 35, 17, 28, P.timberMidXY, 'timber');
  clearBoxSafe(g, 22, 12, 18, 33, 17, 26);
  boxSafe(g, 24, 12, 20, 27, 16, 23, P.violetGlow, 'emissive_rune');
  boxSafe(g, 28, 12, 19, 32, 15, 24, P.cyanGlow, 'emissive_rune');
  // Rough dwarven ore/geode cluster on lower shelf right
  drawEllipsoid(g, 48, 12.5, 22, 5.2, 3.2, 4.4, P.basaltDark, 'stone');
  boxSafe(g, 46, 14, 21, 49, 17, 24, P.cyanGlass, 'glass');
  boxSafe(g, 47, 14, 21, 48, 16, 23, P.cyanGlow, 'emissive_rune');

  // 2. Heavy Dressed Basalt Worktop Slab & Front Drawer Apron (x = 2..77, y = 24..28, z = 4..38)
  boxSafe(g, 2, 24, 4, 77, 27, 38, (x, y, z) => (
    y === 27 ? P.basaltXZ(x, y, z) : (x <= 4 || x >= 75 ? P.basaltZY(x, y, z) : P.basaltXY(x, y, z))
  ), 'ashlar');
  boxSafe(g, 2, 28, 4, 77, 28, 38, P.basaltXZ, 'stone');
  // Riveted cast-bronze worktop corner bump guards & front edge rail
  for (const cx of [2, 74]) {
    for (const az of [4, 35]) {
      boxSafe(g, cx, 24, az, cx + 3, 28, az + 3, P.bronzeBright, 'brass');
    }
  }
  boxSafe(g, 5, 25, 38, 74, 26, 38, P.bronze, 'brass');
  // Recessed timber front tool drawers with gleaming bronze ring-pulls (under benchtop!)
  for (const dx0 of [20, 42]) {
    boxSafe(g, dx0, 19, 28, dx0 + 16, 23, 34, P.timberDarkXY, 'timber');
    boxSafe(g, dx0 + 6, 20, 35, dx0 + 10, 22, 35, P.brassBright, 'brass');
  }

  // Rear low basalt splash-curb & bronze tool rail (z = 4..8, y = 29..33)
  boxSafe(g, 4, 29, 4, 75, 33, 8, P.basaltTrim, 'ashlar');
  boxSafe(g, 4, 34, 4, 75, 34, 8, P.bronze, 'brass');
  // Small bronze back housing extending to z = 2 (exact 40 vox = 1.20m!)
  boxSafe(g, 37, 24, 2, 47, 36, 5, P.basaltDark, 'stone');
  boxSafe(g, 38, 25, 2, 46, 35, 3, P.bronzeDark, 'brass');

  // 3. Spoked Iron Grinding Wheel (left X=12..30, parallel to XY plane so spokes show crisply!)
  // Dry cast-bronze grit trough slot below wheel
  boxSafe(g, 11, 29, 13, 32, 32, 25, P.bronzeDark, 'brass');
  clearBoxSafe(g, 13, 30, 15, 30, 33, 23);
  // Twin forged-iron A-frame axle journal stanchions supporting wheel hub at (21, 37, 19)
  const wX = 21;
  const wY = 38;
  const wZ = 19;
  const wR = 9.5;
  for (const sz of [13, 25]) {
    boxSafe(g, wX - 3, 29, sz - 1, wX + 3, 33, sz + 1, P.bronze, 'brass');
    drawBeam6(g, [wX - 2, 30, sz], [wX, wY, sz], 1.15, 1.0, P.iron, 'iron');
    drawBeam6(g, [wX + 2, 30, sz], [wX, wY, sz], 1.15, 1.0, P.iron, 'iron');
    boxSafe(g, wX - 2, wY - 2, sz - 1, wX + 2, wY + 2, sz + 1, P.bronzeBright, 'brass');
  }
  // Wheel outer grinding stone ring + forged iron rim flange (2-vox thick in Z!)
  for (let i = 0; i < 40; i += 1) {
    const a0 = (i / 40) * Math.PI * 2;
    const a1 = ((i + 1) / 40) * Math.PI * 2;
    drawBeam6(
      g,
      [wX + Math.cos(a0) * wR, wY + Math.sin(a0) * wR, wZ],
      [wX + Math.cos(a1) * wR, wY + Math.sin(a1) * wR, wZ],
      1.35,
      1.35,
      P.steel,
      'forged_metal'
    );
    drawBeam6(
      g,
      [wX + Math.cos(a0) * (wR - 1.9), wY + Math.sin(a0) * (wR - 1.9), wZ],
      [wX + Math.cos(a1) * (wR - 1.9), wY + Math.sin(a1) * (wR - 1.9), wZ],
      1.05,
      1.05,
      P.ironDark,
      'iron'
    );
  }
  // 8 thick 2-vox radial forged-iron wheel spokes (crisp daylight holes survive LOD1!)
  for (let s = 0; s < 8; s += 1) {
    const ang = (s / 8) * Math.PI * 2;
    drawBeam6(
      g,
      [wX, wY, wZ],
      [wX + Math.cos(ang) * (wR - 1.5), wY + Math.sin(ang) * (wR - 1.5), wZ],
      1.05,
      0.95,
      P.iron,
      'iron'
    );
  }
  // Solid wheel axle + front hand-crank with carved timber grip handle
  drawCylinderZ(g, wX, wY, 12, 27, 1.5, P.steelBright, 'forged_metal');
  boxSafe(g, wX - 1, wY, 27, wX + 6, wY + 2, 29, P.bronzeBright, 'brass');
  drawCylinderZ(g, wX + 5, wY + 1, 28, 33, 1.15, P.timberLight, 'timber');

  // 4. Center Hero: Articulating Iron/Bronze Clamp & Faceted Violet/Cyan Quartz Prism!
  const px = 42;
  const pz = 21;
  // Heavy bronze rotary turntable base bolted to benchtop
  drawCylinderY(g, px, 29, 31, pz, 5.8, 5.0, P.bronzeDark, 'brass');
  drawDisc(g, px, 31, pz, 5.2, P.bronzeBright, 'brass');
  // Twin vertical forged-iron screw-vise clamp jaws embracing crystal waist
  for (const sx of [-5, 5]) {
    boxSafe(g, px + sx - 1, 31, pz - 2, px + sx + 1, 41, pz + 2, P.iron, 'iron');
    boxSafe(g, px + sx - (sx > 0 ? 2 : 0), 38, pz - 2, px + sx + (sx > 0 ? 0 : 2), 40, pz + 2, P.bronzeBright, 'brass');
  }
  // Side bronze tightening screw & hand-knob
  drawCylinderX(g, px + 6, px + 11, 36, pz, 1.0, P.steel, 'forged_metal');
  boxSafe(g, px + 10, 34, pz - 2, px + 11, 38, pz + 2, P.brassBright, 'brass');

  // Clamped tilted hexagonal double-terminated VIOLET/CYAN QUARTZ PRISM (y = 31..53!)
  for (let i = 0; i <= 22; i += 1) {
    const t = i / 22;
    const cy = 31 + i;
    const tiltX = lerp(-2.2, 2.5, t);
    const tiltZ = lerp(-0.8, 1.2, t);
    const rad = i < 4 ? lerp(1.5, 4.1, i / 4) : (i > 16 ? lerp(4.1, 1.1, (i - 16) / 6) : 4.1);
    const ir = Math.ceil(rad + 0.5);
    const useCyan = i >= 11;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        // Faceted hexagonal crystal profile
        const hexDist = Math.max(Math.abs(dx) * 0.95 + Math.abs(dz) * 0.52, Math.abs(dz));
        if (hexDist > rad + 0.15) continue;
        const isShell = hexDist >= rad - 1.15;
        if (isShell) {
          setSafe(
            g,
            px + tiltX + dx,
            cy,
            pz + tiltZ + dz,
            useCyan ? P.cyanGlass : P.violetGlass,
            'glass'
          );
        } else {
          setSafe(
            g,
            px + tiltX + dx,
            cy,
            pz + tiltZ + dz,
            useCyan ? P.cyanCore : P.violetCore,
            'emissive_rune'
          );
        }
      }
    }
  }
  // Ensure luminous quartz tips shine brightly even at LOD1 + secondary daughter crystal spire!
  boxSafe(g, px + 1, 49, pz, px + 3, 52, pz + 2, P.cyanCore, 'emissive_rune');
  boxSafe(g, px - 2, 34, pz - 1, px, 38, pz + 1, P.violetCore, 'emissive_rune');
  drawBeam6(g, [px - 3, 32, pz + 2], [px - 6, 40, pz + 3], 1.35, 0.75, P.violetGlow, 'emissive_rune');
  boxSafe(g, px - 4, 33, pz + 1, px - 2, 36, pz + 3, P.violetGlass, 'glass');

  // Overhead Dwarven Bronze Jeweler's Swing-Arm Lamp Gantry (rising to y = 57 -> 1.74m exact!)
  boxSafe(g, px - 2, 33, 3, px + 2, 54, 6, P.bronze, 'brass');
  boxSafe(g, px - 3, 44, 3, px + 3, 46, 7, P.iron, 'iron');
  drawPolyline6(g, [
    [px, 53, 5, 1.5],
    [px, 56, 10, 1.35],
    [px, 56, 17, 1.3],
    [px, 54, 21, 1.25],
  ], P.bronzeBright, 'brass');
  // Gantry brass adjusting crown cap (exact y = 57!)
  boxSafe(g, px - 1, 56, 9, px + 1, 57, 13, P.brassBright, 'brass');
  // Suspended jeweler's focus shade + luminous warm-amber emissive lens
  boxSafe(g, px - 3, 53, 18, px + 3, 54, 24, P.bronzeDark, 'brass');
  boxSafe(g, px - 1, 52, 20, px + 1, 53, 22, P.amberFocus, 'emissive_rune');

  // 5. Artisan Benchtop Tools: Brass Calipers, Stone Hammers & Leather Specimen Satchel
  // Open gleaming brass calipers laid flat on front-center basalt apron (z = 30..37)
  boxSafe(g, 33, 29, 34, 49, 29, 35, P.brassBright, 'brass');
  boxSafe(g, 34, 29, 30, 35, 30, 36, P.brassBright, 'brass');
  boxSafe(g, 43, 29, 30, 44, 30, 36, P.brass, 'brass');
  boxSafe(g, 42, 29, 34, 45, 30, 36, P.iron, 'iron');

  // Two dwarven stone & forged-iron chasing hammers + chisel rack (right benchtop x = 52..68)
  // Hammer 1 resting diagonally flat on worktop with visible endgrain handle butt
  drawBeam6(g, [55, 29, 12], [65, 29, 23], 0.9, 0.9, P.timberLight, 'timber');
  boxSafe(g, 64, 29, 22, 66, 30, 24, P.endgrain, 'endgrain');
  boxSafe(g, 52, 29, 10, 58, 32, 14, P.basaltTrim, 'stone');
  boxSafe(g, 54, 29, 11, 56, 32, 13, P.iron, 'iron');
  // Hammer 2 smaller forged brass/iron chasing mallet upright beside timber chisel block
  boxSafe(g, 53, 29, 25, 62, 33, 30, P.timberMidXY, 'timber');
  boxSafe(g, 54, 33, 26, 55, 37, 27, P.steelBright, 'forged_metal');
  boxSafe(g, 57, 33, 26, 58, 37, 27, P.endgrain, 'endgrain');
  boxSafe(g, 60, 33, 26, 61, 37, 27, P.steelBright, 'forged_metal');
  drawBeam6(g, [64, 29, 25], [64, 39, 23], 0.85, 0.85, P.timberLight, 'timber');
  boxSafe(g, 62, 38, 20, 66, 41, 25, P.steel, 'forged_metal');

  // Open Leather Specimen Satchel (`fur` + `fabric` shoulder strap + `brass` buckle!)
  // Seated squarely on right front corner reaching z = 41 (exact 40 vox = 1.20m!)
  const sx = 68;
  const sz = 33;
  boxSafe(g, sx - 6, 29, sz - 5, sx + 6, 37, sz + 4, P.leather, 'fur');
  boxSafe(g, sx - 6, 29, sz - 5, sx + 6, 31, sz + 4, P.leatherDark, 'fur');
  // Folded overlapping leather lid flap + gleaming brass buckle facing front (+Z)
  boxSafe(g, sx - 5, 34, sz + 3, sx + 5, 38, sz + 5, P.leatherTan, 'fur');
  boxSafe(g, sx - 1, 33, sz + 5, sx + 1, 35, sz + 6, P.brassBright, 'brass');
  // Hollow peek inside satchel revealing a tiny glowing violet quartz specimen shard!
  clearBoxSafe(g, sx - 3, 35, sz - 3, sx + 3, 37, sz + 1);
  boxSafe(g, sx - 1, 35, sz - 2, sx + 1, 39, sz + 1, P.violetGlow, 'emissive_rune');
  // Supple draped shoulder strap hugging bench edge cleanly & returning to z=41!
  drawPolyline6(g, [
    [sx - 4, 35, sz + 4, 0.85],
    [sx - 4, 29, 39, 0.85],
    [sx - 3, 21, 39, 0.85],
    [sx, 17, 38, 0.85],
    [sx + 3, 21, 39, 0.85],
    [sx + 4, 29, 39, 0.85],
    [sx + 4, 35, sz + 4, 0.85],
  ], P.fabricStrap, 'fabric');
  // Subtle leather/brass strap anchor tack tying curve bottom cleanly back to right basalt leg
  boxSafe(g, sx - 2, 16, 34, sx + 2, 18, 39, P.fabricStrap, 'fabric');
  boxSafe(g, sx - 2, 23, 39, sx + 2, 24, 41, P.leatherTan, 'fur');

  return finishUdkProp(id, g, ctx, {
    archetype: 'deepdelve_crystal_cutting_bench',
    biomeId: 'deepwell_salt_karst_darkriver',
    polityId: 'commonwealth_copperanvil',
  });
}

export const UNDERDARK_PROPS_A_BUILDERS = Object.freeze({
  udk_drow_spidersilk_weaving_loom: buildDrowSpidersilkWeavingLoom,
  udk_myconid_spore_fermenting_vat: buildMyconidSporeFermentingVat,
  udk_deepdelve_crystal_cutting_bench: buildDeepdelveCrystalCuttingBench,
});
