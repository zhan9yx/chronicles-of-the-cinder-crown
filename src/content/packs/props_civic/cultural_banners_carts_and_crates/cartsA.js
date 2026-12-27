/**
 * @file src/content/packs/props_civic/cultural_banners_carts_and_crates/cartsA.js
 * Shared pure-JS micro-voxel sculpting helpers + palettes + first 3 living-world
 * regional trade-road & cargo transport props (`vs = 0.03m`):
 *   1. trd_morningstar_grain_and_wine_handcart   (76 x 46 x 50 -> 2.28 x 1.38 x 1.50m)
 *   2. trd_copperanvil_rail_ore_hopper_cart      (72 x 50 x 48 -> 2.16 x 1.50 x 1.44m)
 *   3. trd_greyharbor_spice_and_silk_cargo_pallet (76 x 52 x 56 -> 2.28 x 1.56 x 1.68m)
 *
 * Pure JS, zero three imports, zero matte fallback, zero static fluids,
 * strictly 6-connected spoked wheels, ropes, chains & tools, grounded y === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.03;

export const CANONICAL_TRD_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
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
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'snow',
  'glaze',
  'endgrain',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 43) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

export function makeTrdGrid(dimX, dimY, dimZ, materialKeys, voxelSizeMeters = VOXEL_SIZE) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_TRD_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}"`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

function makeWeave(baseHex, accentHex, stepX = 5, stepY = 4) {
  const pBase = paint('silk', baseHex, { variance: 0.06 });
  const pAcc = paint('silk', accentHex, { variance: 0.06 });
  return (x, y, z) => {
    const warp = Math.abs(Math.sin(x * 0.65)) > 0.72;
    const weft = (y % stepY) === 0;
    const rib = ((x + y) % stepX) === 0;
    return (warp && weft) || rib ? pAcc(x, y, z) : pBase(x, y, z);
  };
}

/**
 * Shared palette library; every RGB channel stays <= 0xf0 (240) so vertex shading
 * never overflows into byte-collapse darkness.
 */
export function makeTrdPalettes() {
  return {
    // Timber & carpentry
    oakXY: paint('timber', 0x7a5230, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    oakZY: paint('timber', 0x6b4728, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.08 }),
    oakXZ: paint('timber', 0x825936, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.08 }),
    oakDark: paint('timber', 0x452d1a, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    oakDarkXZ: paint('timber', 0x3d2716, { plane: 'xz', plankW: 3, plankLen: 12, variance: 0.09 }),
    oakLight: paint('timber', 0xa67948, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.07 }),
    oakWeathered: paint('timber', 0x6d6153, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.1 }),
    oakWeatheredXY: paint('timber', 0x5c5043, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.1 }),
    oakSalt: paint('timber', 0x827668, { plane: 'xz', plankW: 3, plankLen: 12, variance: 0.08 }),
    cedarXY: paint('timber', 0x8c4a2e, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    cedarDark: paint('timber', 0x5e2f1b, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.08 }),
    cedarRed: paint('timber', 0xa83828, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.07 }),
    larchXY: paint('timber', 0x936b42, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.08 }),
    larchDark: paint('timber', 0x5a4028, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.08 }),
    cratePine: paint('timber', 0x9d7c51, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.08 }),
    cratePineZY: paint('timber', 0x8e6f46, { plane: 'zy', plankW: 3, plankLen: 12, variance: 0.08 }),
    wineStave: paint('timber', 0x683c20, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.09 }),
    wineHead: paint('endgrain', 0x9c6e44, { variance: 0.08 }),
    endgrain: paint('endgrain', 0xb68a56, { variance: 0.08 }),
    endgrainDark: paint('endgrain', 0x7c5735, { variance: 0.08 }),
    breadCrust: paint('endgrain', 0xc88b42, { variance: 0.09 }),
    breadScore: paint('endgrain', 0xe2bc78, { variance: 0.06 }),
    // Stone & ore matrix
    graniteXY: paint('ashlar', 0x595e66, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.1 }),
    graniteDark: paint('ashlar', 0x3b3f47, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.1 }),
    basalt: paint('ashlar', 0x454952, { plane: 'xz', blockW: 4, blockD: 4, variance: 0.11 }),
    quartzOre: paint('ashlar', 0x9fa3a8, { plane: 'xy', courseH: 3, blockW: 4, variance: 0.09 }),
    // Metals (canonical keys: iron, forged_metal, brass)
    iron: paint('metal', 0x3b414a, { variance: 0.07 }),
    ironDark: paint('metal', 0x252a32, { variance: 0.07 }),
    ironRust: paint('metal', 0x634538, { variance: 0.09 }),
    steel: paint('metal', 0x98a4b4, { variance: 0.06 }),
    steelBright: paint('metal', 0xc4ced9, { variance: 0.05 }),
    brass: paint('metal', 0xd1a23d, { variance: 0.06 }),
    brassBright: paint('metal', 0xe8c464, { variance: 0.05 }),
    brassDark: paint('metal', 0x946b24, { variance: 0.07 }),
    copperOre: paint('metal', 0xc46b3a, { variance: 0.09 }),
    copperBright: paint('metal', 0xd9844e, { variance: 0.07 }),
    goldOre: paint('metal', 0xe6be4c, { variance: 0.07 }),
    // Fabrics, silks, burlap, carpets & leather
    burlap: makeWeave(0xb69a6d, 0x997f54, 4, 3),
    burlapDark: makeWeave(0x8e744c, 0x735c3b, 4, 3),
    flourDust: paint('plaster', 0xdfd8c6, { plane: 'xz', variance: 0.05 }),
    linenIvory: makeWeave(0xe1d8c2, 0xcbc0a5, 5, 4),
    crimsonSilk: makeWeave(0x9e2528, 0x7c1b1e, 5, 4),
    crimsonBright: paint('silk', 0xb83132, { variance: 0.06 }),
    goldTrim: paint('silk', 0xd8a639, { variance: 0.06 }),
    indigoSilk: makeWeave(0x234473, 0x1a3357, 5, 4),
    indigoBright: paint('silk', 0x335d96, { variance: 0.06 }),
    saffronSilk: makeWeave(0xd99b2a, 0xb87e1d, 5, 4),
    saffronBright: paint('silk', 0xe8b546, { variance: 0.06 }),
    tealSilk: makeWeave(0x266f76, 0x1b5359, 5, 4),
    ochreFelt: makeWeave(0xc88232, 0xa86822, 4, 3),
    spiceCrimson: makeWeave(0xae3828, 0x8f291c, 4, 3),
    waxCanvas: makeWeave(0x4b5f6c, 0x3b4d58, 4, 4),
    leather: paint('plaster', 0x623d25, { plane: 'xy', variance: 0.09 }),
    leatherDark: paint('plaster', 0x3f2616, { plane: 'xy', variance: 0.08 }),
    leatherTan: paint('plaster', 0x8c5c36, { plane: 'xy', variance: 0.08 }),
    wolfFur: paint('fur', 0x76726c, { variance: 0.08 }),
    wolfFurMid: paint('fur', 0x97928a, { variance: 0.07 }),
    wolfFurLight: paint('fur', 0xc2bcb2, { variance: 0.06 }),
    bearFur: paint('fur', 0x523927, { variance: 0.09 }),
    bearFurLight: paint('fur', 0x704f36, { variance: 0.08 }),
    // Wicker, rope, glaze & snow
    wicker: paint('thatch', 0xc2934b, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.09 }),
    wickerDark: paint('thatch', 0x916a32, { plane: 'zy', courseH: 2, blockW: 3, variance: 0.09 }),
    rope: paint('thatch', 0xaa8c56, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.08 }),
    ropeDark: paint('thatch', 0x7d653c, { plane: 'zy', courseH: 2, blockW: 3, variance: 0.08 }),
    glazeTeal: (x, y, z) => ((x + y * 2 + z) % 3 === 0 ? 0x3ca0a8 : 0x2b7e87),
    glazeCobalt: (x, y, z) => ((x + y + z * 2) % 3 === 0 ? 0x3e6ab0 : 0x2c4f8a),
    snow: paint('plaster', 0xd6e0e9, { plane: 'xz', variance: 0.05 }),
    snowShade: paint('plaster', 0xb4c4d4, { plane: 'xy', variance: 0.06 }),
    // Glass & emissives (RGB <= 0xf0)
    amberGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xead086 : 0xdcb964,
    amberGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0ae3c : 0xf0d66c,
    blueGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x78cce8 : 0x58b0d2,
    blueGlow: (x, y, z) => {
      const h = (x * 5 + y * 11 + z * 7) % 4;
      if (h === 0) return 0xc6eef0;
      if (h === 1) return 0x4cd4f0;
      return 0x249cd4;
    },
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

/**
 * Strictly 6-connected tapered beam with optional mid-span bow.
 * Bridges every axis step so wheel spokes, ropes, chains, axes & handles survive LOD0 & LOD1.
 */
export function drawBeam6(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.4));
  let prev = null;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev && r < 1.35) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        setSafe(g, px, py, pz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.16) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

export function drawCylinderX(g, x0, x1, cy, cz, r, colFn, matKey) {
  const ir = Math.ceil(r + 0.4);
  for (let x = Math.round(Math.min(x0, x1)); x <= Math.round(Math.max(x0, x1)); x += 1) {
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dy, dz) <= r + 0.15) {
          setSafe(g, x, cy + dy, cz + dz, colFn, matKey);
        }
      }
    }
  }
}

export function drawCylinderY(g, cx, y0, y1, cz, r, colFn, matKey) {
  const ir = Math.ceil(r + 0.4);
  for (let y = Math.round(Math.min(y0, y1)); y <= Math.round(Math.max(y0, y1)); y += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dx, dz) <= r + 0.15) {
          setSafe(g, cx + dx, y, cz + dz, colFn, matKey);
        }
      }
    }
  }
}

export function drawCylinderZ(g, cx, cy, z0, z1, r, colFn, matKey) {
  const ir = Math.ceil(r + 0.4);
  for (let z = Math.round(Math.min(z0, z1)); z <= Math.round(Math.max(z0, z1)); z += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
        if (Math.hypot(dx, dy) <= r + 0.15) {
          setSafe(g, cx + dx, cy + dy, z, colFn, matKey);
        }
      }
    }
  }
}

/**
 * Draw a coopered bulging wooden cask oriented vertically along Y.
 */
export function drawBarrelY(g, cx, y0, y1, cz, baseR, bulge, hoopRows, P, opts = {}) {
  const h = Math.max(1, y1 - y0);
  const woodFn = opts.woodFn ?? P.wineStave;
  const headFn = opts.headFn ?? P.wineHead;
  const hoopFn = opts.hoopFn ?? P.iron;
  const hoopSet = new Set(hoopRows);

  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / h;
    const r = baseR + Math.sin(t * Math.PI) * bulge;
    const ir = Math.ceil(r + 0.5);
    const isHoop = hoopSet.has(y - y0);
    const isRim = y === y0 || y === y1;
    const isHead = y === y0 + 1 || y === y1 - 1;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + (isHoop ? 0.4 : 0.12)) continue;
        if (isRim && d < r - 1.35) continue;
        if (isHead || d >= r - 1.45) {
          if (isHoop && d >= r - 0.85) {
            setSafe(g, cx + dx, y, cz + dz, hoopFn, 'iron');
          } else if (isHead && d < r - 1.4) {
            setSafe(g, cx + dx, y, cz + dz, headFn, 'endgrain');
          } else {
            const ang = Math.atan2(dz, dx);
            const staveSeam = Math.abs(Math.sin(ang * 6)) > 0.94;
            setSafe(g, cx + dx, y, cz + dz, staveSeam ? P.oakDark : woodFn, 'timber');
          }
        }
      }
    }
  }
}

/**
 * Draw a coopered bulging wooden wine cask oriented horizontally along X.
 */
export function drawBarrelX(g, x0, x1, cy, cz, baseR, bulge, hoopCols, P, opts = {}) {
  const len = Math.max(1, x1 - x0);
  const woodFn = opts.woodFn ?? P.wineStave;
  const headFn = opts.headFn ?? P.wineHead;
  const hoopFn = opts.hoopFn ?? P.iron;
  const hoopSet = new Set(hoopCols);

  for (let x = x0; x <= x1; x += 1) {
    const t = (x - x0) / len;
    const r = baseR + Math.sin(t * Math.PI) * bulge;
    const ir = Math.ceil(r + 0.5);
    const isHoop = hoopSet.has(x - x0);
    const isRim = x === x0 || x === x1;
    const isHead = x === x0 + 1 || x === x1 - 1;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
        const d = Math.hypot(dy, dz);
        if (d > r + (isHoop ? 0.42 : 0.12)) continue;
        if (isRim && d < r - 1.35) continue;
        if (isHead || d >= r - 1.45) {
          if (isHoop && d >= r - 0.85) {
            setSafe(g, x, cy + dy, cz + dz, hoopFn, 'iron');
          } else if (isHead && d < r - 1.4) {
            setSafe(g, x, cy + dy, cz + dz, headFn, 'endgrain');
          } else {
            const ang = Math.atan2(dy, dz);
            const staveSeam = Math.abs(Math.sin(ang * 6)) > 0.94;
            setSafe(g, x, cy + dy, cz + dz, staveSeam ? P.oakDark : woodFn, 'timber');
          }
        }
      }
    }
  }
}

/**
 * Draw a sturdy LOD1-safe 2-vox spoked iron-rimmed wheel oriented parallel to XY plane.
 * Flat tread at y = 0..1 when cy === outerR.
 */
export function drawSpokedWheelZ(g, cx, cy, z0, z1, outerR, capDir, P) {
  const ironInner = outerR - 1.25;
  const felloeInner = outerR - 2.95;
  const zMid = (z0 + z1) * 0.5;
  for (let z = z0; z <= z1; z += 1) {
    for (let dy = -outerR; dy <= outerR; dy += 1) {
      for (let dx = -outerR; dx <= outerR; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > outerR + 0.18 || d < felloeInner) continue;
        if (cy + dy < 0) continue;
        const isTire = d >= ironInner;
        const isRivet = isTire && (z === z0 || z === z1) && (Math.round((Math.atan2(dy, dx) + Math.PI) * 3) % 2 === 0);
        setSafe(
          g,
          cx + dx,
          cy + dy,
          z,
          isRivet ? P.ironDark : (isTire ? P.iron : P.oakXY),
          isTire ? 'iron' : 'timber'
        );
      }
    }
  }
  // Solid ground-contact tread footprint (y = 0..1) so LOD1 stays grounded at minY === 0
  boxSafe(g, cx - 3, 0, z0, cx + 3, 1, z1, P.iron, 'iron');

  // 8 thick 2-vox radial oak spokes (extra diagonal width keeps LOD1 6-connected with crisp daylight gaps)
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4;
    const isDiag = (i % 2) === 1;
    drawBeam6(
      g,
      [cx + Math.cos(ang) * 2.0, cy + Math.sin(ang) * 2.0, zMid],
      [cx + Math.cos(ang) * (felloeInner + 1.2), cy + Math.sin(ang) * (felloeInner + 1.2), zMid],
      isDiag ? 1.5 : 1.2,
      isDiag ? 1.45 : 1.15,
      P.oakLight,
      'timber'
    );
  }

  // Turned nave hub + forged iron band + outer brass axle cap & linchpin
  const hubZ0 = capDir < 0 ? z0 - 2 : z0 - 1;
  const hubZ1 = capDir > 0 ? z1 + 2 : z1 + 1;
  for (let z = hubZ0; z <= hubZ1; z += 1) {
    const outerSide = (capDir < 0 && z <= z0 - 1) || (capDir > 0 && z >= z1 + 1);
    const hr = outerSide ? 2.4 : 3.4;
    const isBand = z === z0 || z === z1;
    const ir = Math.ceil(hr + 0.4);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dy) <= hr + 0.12) {
          setSafe(
            g,
            cx + dx,
            cy + dy,
            z,
            isBand ? P.iron : P.oakDark,
            isBand ? 'iron' : 'timber'
          );
        }
      }
    }
  }
  const capZ = capDir > 0 ? z1 + 3 : z0 - 3;
  boxSafe(g, cx - 1, cy - 1, capZ - capDir, cx + 1, cy + 1, capZ, P.brassBright, 'brass');
  boxSafe(g, cx, cy - 2, capZ, cx, cy + 2, capZ, P.brass, 'brass');
}

/**
 * Draw a caged miner's or storm lantern with 2-vox chain & glowing emissive_rune core.
 */
export function drawLanternCage(g, cx, yTop, cz, opts = {}) {
  const half = opts.half ?? 3;
  const bodyH = opts.bodyH ?? 6;
  const chainLen = opts.chainLen ?? 4;
  const frameFn = opts.frameFn;
  const frameMat = opts.frameMat ?? 'brass';
  const trimFn = opts.trimFn ?? frameFn;
  const trimMat = opts.trimMat ?? frameMat;
  const glassFn = opts.glassFn;
  const glowFn = opts.glowFn;
  const capH = opts.capH ?? 2;

  // Thick 2x2 chain links so LOD1 never drops the hanging lantern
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
  boxSafe(g, cx - half - 1, yFloor, cz - half - 1, cx + half + 1, yFloor + 1, cz + half + 1, frameFn, frameMat);
  boxSafe(g, cx - half + 1, yFloor - 1, cz - half + 1, cx + half - 1, yFloor - 1, cz + half - 1, trimFn, trimMat);

  // Protective glass shield panes (2-vox wide clear faces)
  for (let y = yFloor + 2; y < yRoof; y += 1) {
    for (let d = -half + 1; d <= half - 1; d += 1) {
      setSafe(g, cx + d, y, cz - half, glassFn, 'glass');
      setSafe(g, cx + d, y, cz + half, glassFn, 'glass');
      setSafe(g, cx - half, y, cz + d, glassFn, 'glass');
      setSafe(g, cx + half, y, cz + d, glassFn, 'glass');
    }
  }
  // Solid emissive core (>= 2x2x2 aligned so LOD1 preserves glowing core)
  const coreR = Math.max(1, half - 1);
  for (let y = yFloor + 2; y <= yRoof - 1; y += 1) {
    for (let dz = -coreR; dz <= coreR; dz += 1) {
      for (let dx = -coreR; dx <= coreR; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= coreR + 1) {
          setSafe(g, cx + dx, y, cz + dz, glowFn, 'emissive_rune');
        }
      }
    }
  }
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

export function finishTrd(id, g, ctx = {}, extra = {}) {
  const beforeCount = countOccupiedCells(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countOccupiedCells(g);
  const rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (beforeCount - afterCount))
  );
  const pruneStats = {
    before: beforeCount,
    after: afterCount,
    pruned: rawPruned,
  };
  const handle = finish(id, g, ctx, {
    ...extra,
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: afterCount,
    pruneStats,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = afterCount;
    handle.object3D.userData.pruneStats = pruneStats;
  }
  return handle;
}

// ============================================================================
// 1. trd_morningstar_grain_and_wine_handcart (76 x 46 x 50 -> 2.28 x 1.38 x 1.50m)
//    Sturdy oak-and-iron 2-wheel farmer/merchant handcart with 2-vox spoked wheels
//    & grounded support legs, loaded with tied burlap flour sacks, banded oak
//    wine casks & woven wicker bread basket (kingdom_morningstar).
// ============================================================================
export function buildMorningstarGrainAndWineHandcart(ctx = {}) {
  const id = 'trd_morningstar_grain_and_wine_handcart';
  const mats = [
    'timber', 'endgrain', 'iron', 'forged_metal', 'brass',
    'fabric', 'silk', 'thatch', 'fur',
  ];
  const g = makeTrdGrid(76, 46, 50, mats, VOXEL_SIZE);
  const P = makeTrdPalettes();
  const cz = 25;

  // 1. Two sturdy 2-vox spoked iron-rimmed wheels (flat contact y = 0..1, outer cap z = 0..49 -> 1.50m)
  const wheelX = 46;
  drawSpokedWheelZ(g, wheelX, 13, 3, 6, 13, -1, P);
  drawSpokedWheelZ(g, wheelX, 13, 43, 46, 13, 1, P);

  // Heavy oak axle spanning straight into both hubs + iron U-strap axle brackets
  boxSafe(g, wheelX - 2, 12, 2, wheelX + 2, 14, 47, P.oakDark, 'timber');
  boxSafe(g, wheelX - 3, 11, 10, wheelX + 3, 15, 14, P.iron, 'iron');
  boxSafe(g, wheelX - 3, 11, 35, wheelX + 3, 15, 39, P.iron, 'iron');

  // 2. Main chassis longitudinal rails + extended front pulling shafts (x = 0..73)
  boxSafe(g, 20, 14, 10, 73, 16, 13, P.oakDark, 'timber');
  boxSafe(g, 20, 14, 36, 73, 16, 39, P.oakDark, 'timber');
  // Tapered front merchant pulling handles reaching x = 0 with iron ferrules & crossbar yoke
  for (const sz of [11, 37]) {
    drawBeam6(g, [22, 15, sz], [2, 16, sz], 1.35, 1.15, P.oakLight, 'timber');
    boxSafe(g, 0, 15, sz - 1, 3, 17, sz + 1, P.leatherTan, 'fur');
    boxSafe(g, 3, 15, sz - 1, 4, 17, sz + 1, P.brass, 'brass');
  }
  // Curved forward shaft spacer brace
  boxSafe(g, 11, 15, 11, 13, 16, 38, P.oakXY, 'timber');
  boxSafe(g, 11, 15, 22, 14, 16, 27, P.iron, 'iron');

  // Twin front grounded oak support legs (y = 0..15) with iron foot shoes & diagonal knee braces
  for (const lz of [10, 36]) {
    boxSafe(g, 22, 2, lz, 25, 15, lz + 3, P.oakDark, 'timber');
    boxSafe(g, 21, 0, lz - 1, 26, 2, lz + 4, P.iron, 'iron');
    // Diagonal brace back toward chassis
    drawBeam6(g, [24, 5, lz + 1.5], [32, 14, lz + 1.5], 1.05, 1.05, P.oakXY, 'timber');
  }
  // Horizontal stretcher tying both support legs cleanly together
  boxSafe(g, 23, 6, 12, 24, 8, 37, P.oakDark, 'timber');

  // Undercarriage cross bolsters & cart floor plank deck (x = 21..73, z = 9..40, y = 16..17)
  for (const bx of [26, 36, 46, 56, 66]) {
    boxSafe(g, bx - 1, 14, 9, bx + 1, 15, 40, P.oakDark, 'timber');
  }
  boxSafe(g, 21, 16, 9, 73, 17, 40, (x, y, z) => (y === 17 && (z % 5 === 0) ? P.oakDarkXZ(x, y, z) : P.oakXZ(x, y, z)), 'timber');
  // Iron deck edge trim strips
  boxSafe(g, 21, 16, 9, 73, 17, 10, P.iron, 'iron');
  boxSafe(g, 21, 16, 39, 73, 17, 40, P.iron, 'iron');

  // 3. Paneled oak cart sideboards, corner posts, rear push-handles & Morningstar heraldic shield
  const postXs = [21, 34, 46, 58, 70];
  for (const px of postXs) {
    boxSafe(g, px, 18, 9, px + 2, 29, 11, P.oakDark, 'timber');
    boxSafe(g, px, 18, 38, px + 2, 29, 40, P.oakDark, 'timber');
    boxSafe(g, px, 29, 9, px + 2, 30, 11, P.iron, 'iron');
    boxSafe(g, px, 29, 38, px + 2, 30, 40, P.iron, 'iron');
  }
  // Slatted horizontal plank walls (left/right sides z = 9..10 and z = 39..40)
  for (const [y0, y1] of [[18, 21], [23, 25], [27, 28]]) {
    boxSafe(g, 21, y0, 9, 72, y1, 10, P.oakXY, 'timber');
    boxSafe(g, 21, y0, 39, 72, y1, 40, P.oakXY, 'timber');
  }
  // Solid plank upper top-rail fender flaring outward slightly over wheels
  boxSafe(g, 21, 28, 8, 73, 29, 10, P.oakLight, 'timber');
  boxSafe(g, 21, 28, 39, 73, 29, 41, P.oakLight, 'timber');
  // Iron tie-corner wrap straps
  for (const sx of [21, 71]) {
    boxSafe(g, sx, 18, 8, sx + 2, 29, 11, P.iron, 'iron');
    boxSafe(g, sx, 18, 38, sx + 2, 29, 41, P.iron, 'iron');
  }
  // Front arched headboard (x = 21..23, y = 18..31) with Morningstar crimson/ivory banner stripe
  boxSafe(g, 21, 18, 10, 23, 29, 39, P.oakZY, 'timber');
  boxSafe(g, 21, 29, 14, 23, 31, 35, P.oakLight, 'timber');
  boxSafe(g, 20, 22, 19, 21, 27, 30, (x, y, z) => (z < 25 ? P.crimsonSilk(x, y, z) : P.linenIvory(x, y, z)), 'silk');
  boxSafe(g, 20, 21, 18, 20, 28, 31, P.brass, 'brass');
  clearBoxSafe(g, 20, 22, 19, 20, 27, 30);
  boxSafe(g, 20, 22, 19, 20, 27, 30, (x, y, z) => (z < 25 ? P.crimsonBright(x, y, z) : P.linenIvory(x, y, z)), 'silk');
  boxSafe(g, 20, 24, 24, 20, 25, 25, P.brassBright, 'brass');

  // Rear braced drop-tailgate (x = 71..73, y = 18..27) + forged strap hinges + rear push handles to x = 75
  boxSafe(g, 71, 18, 11, 73, 27, 38, P.oakZY, 'timber');
  boxSafe(g, 73, 20, 14, 73, 21, 35, P.steel, 'forged_metal');
  boxSafe(g, 73, 25, 14, 73, 26, 35, P.steel, 'forged_metal');
  boxSafe(g, 73, 22, 23, 74, 25, 26, P.brassBright, 'brass');
  // Rear corner push grips reaching x = 75 (exact 76 vox = 2.28m)
  boxSafe(g, 71, 25, 9, 75, 27, 11, P.oakLight, 'timber');
  boxSafe(g, 71, 25, 38, 75, 27, 40, P.oakLight, 'timber');
  boxSafe(g, 74, 25, 9, 75, 27, 11, P.steel, 'forged_metal');
  boxSafe(g, 74, 25, 38, 75, 27, 40, P.steel, 'forged_metal');

  // Side Morningstar heraldic wooden crest plaques mounted cleanly forward above front sideboard (+Z & -Z unobstructed!)
  for (const [sz, outZ] of [[8, 7], [41, 42]]) {
    boxSafe(g, 26, 20, sz, 36, 26, outZ, (x, y, z) => {
      const border = x === 26 || x === 36 || y === 20 || y === 26;
      if (border) return P.brass(x, y, z);
      return x < 31 ? P.crimsonSilk(x, y, z) : P.linenIvory(x, y, z);
    }, 'silk');
    boxSafe(g, 26, 20, outZ, 36, 20, outZ, P.brassBright, 'brass');
    boxSafe(g, 30, 22, outZ, 32, 24, outZ, P.brassBright, 'brass');
  }

  // 4. Cargo Load 1: Banded oak wine casks (rear bed x = 49..70, pyramid of 3 coopered horizontal barrels)
  // Timber wedge chocks cradling lower casks cleanly against deck
  boxSafe(g, 50, 18, 12, 69, 19, 37, P.oakDark, 'timber');
  drawBarrelX(g, 49, 69, 25, 18, 5.4, 1.35, [2, 10, 18], P);
  drawBarrelX(g, 49, 69, 25, 32, 5.4, 1.35, [2, 10, 18], P);
  // Third hero wine cask nestled proudly above & between them
  drawBarrelX(g, 51, 69, 35, 25, 5.0, 1.25, [2, 9, 16], P);
  // Brass spigot taps & wooden bungs anchored cleanly inside recessed barrel heads (x = 68)
  for (const [bx, by, bz] of [[68, 23, 18], [68, 23, 32], [68, 33, 25]]) {
    boxSafe(g, bx, by, bz - 1, bx + 3, by + 1, bz + 1, P.brassBright, 'brass');
    boxSafe(g, bx + 2, by - 1, bz, bx + 3, by, bz, P.brass, 'brass');
  }
  // Wooden bung stoppers on upper barrel crown
  boxSafe(g, 59, 40, 24, 61, 41, 26, P.endgrainDark, 'endgrain');
  // Thick 6-connected rope lashing strap holding upper cask snugly straight down into side rails
  drawBeam6(g, [58, 28, 10], [58, 37, 16], 1.05, 1.05, P.rope, 'thatch');
  drawBeam6(g, [58, 37, 16], [58, 41, 25], 1.05, 1.05, P.rope, 'thatch');
  drawBeam6(g, [58, 41, 25], [58, 37, 34], 1.05, 1.05, P.rope, 'thatch');
  drawBeam6(g, [58, 37, 34], [58, 28, 39], 1.05, 1.05, P.rope, 'thatch');

  // 5. Cargo Load 2: Tied burlap flour sacks (front half x = 24..49)
  const drawFlourSack = (cx, y0, czS, rx, ry, rz, tiltX, heightTop, seed) => {
    for (let y = y0; y <= y0 + ry * 2; y += 1) {
      const ny = (y - (y0 + ry)) / ry;
      if (ny < -0.98 || ny > 1.02) continue;
      // Plump slump near base, tapered toward pinched neck near top
      const slump = ny < 0 ? 1.0 + (-ny) * 0.14 : 1.0 - ny * 0.34;
      const sx = cx + tiltX * Math.max(0, ny);
      const irx = Math.ceil(rx * slump + 1);
      const irz = Math.ceil(rz * slump + 1);
      for (let dz = -irz; dz <= irz; dz += 1) {
        for (let dx = -irx; dx <= irx; dx += 1) {
          const d = Math.hypot(dx / (rx * slump), ny * 0.92, dz / (rz * slump));
          if (d <= 1.02) {
            const stripe = Math.abs(ny) < 0.16 && ((Math.round(seed) & 1) === 0);
            const dusty = ny > 0.35 && hash2(cx + dx, czS + dz, seed) > 0.68;
            setSafe(
              g,
              sx + dx,
              y,
              czS + dz,
              stripe ? P.crimsonSilk : (dusty ? P.flourDust : P.burlap),
              stripe ? 'silk' : 'fabric'
            );
          }
        }
      }
    }
    // Softly gathered pinched neck + leather cord tie + organic cupped burlap ear fold (never flat mushroom cap!)
    const neckY = Math.round(y0 + ry * 2);
    const neckX = Math.round(cx + tiltX);
    boxSafe(g, neckX - 2, neckY - 1, czS - 2, neckX + 2, neckY, czS + 2, P.burlapDark, 'fabric');
    boxSafe(g, neckX - 2, neckY, czS - 2, neckX + 2, neckY + 1, czS + 2, P.leatherDark, 'fur');
    if (heightTop > neckY + 1) {
      const earH = heightTop - neckY;
      for (let ey = 1; ey <= earH; ey += 1) {
        const t = ey / Math.max(1, earH);
        const rxEar = Math.max(1, Math.round(1.6 + Math.sin(t * Math.PI * 0.72) * 1.4));
        const rzEar = Math.max(1, Math.round(1.6 + Math.sin(t * Math.PI * 0.65) * 0.8));
        for (let dz = -rzEar; dz <= rzEar; dz += 1) {
          for (let dx = -rxEar; dx <= rxEar; dx += 1) {
            if (Math.hypot(dx / (rxEar + 0.3), dz / (rzEar + 0.3)) <= 1.0) {
              // Tuck shallow folded center hollow at top edge so tied sack mouth looks organic
              if (ey === earH && Math.abs(dx) <= 0 && Math.abs(dz) <= 0) continue;
              setSafe(g, neckX + dx, neckY + ey, czS + dz, ey === earH ? P.burlapDark : P.burlap, 'fabric');
            }
          }
        }
      }
    }
  };

  // Lower lying burlap sack foundation
  drawFlourSack(33, 18, 17, 7.5, 5.5, 5.8, -1, 30, 11);
  drawFlourSack(41, 18, 22, 6.8, 5.5, 6.2, 1, 31, 14);
  drawFlourSack(34, 18, 30, 7.2, 5.2, 6.0, 0, 29, 17);
  // Two tall upright proud flour sacks leaning against headboard reaching y = 45 (exact 46 vox = 1.38m!)
  drawFlourSack(30, 24, 18, 6.0, 8.5, 5.6, -1.5, 45, 22);
  drawFlourSack(41, 25, 19, 5.6, 7.5, 5.4, 0.5, 42, 25);

  // 6. Cargo Load 3: Woven wicker bread basket overflowing with golden loaves (+Z visible hero!)
  const bx0 = 26;
  const bx1 = 46;
  const bz0 = 24;
  const bz1 = 37;
  const by0 = 26;
  const by1 = 34;
  // Support platform pad under basket so zero overhangs float
  boxSafe(g, bx0, by0 - 2, bz0, bx1, by0 - 1, bz1, P.burlapDark, 'fabric');
  // Woven wicker basket flared walls + open interior
  for (let y = by0; y <= by1; y += 1) {
    const t = (y - by0) / (by1 - by0);
    const pad = t > 0.5 ? 1 : 0;
    boxSafe(g, bx0 - pad, y, bz0 - pad, bx1 + pad, y, bz1 + pad, (x, yy, z) => (
      (yy % 2 === 0 && (x + z) % 3 === 0) ? P.wickerDark(x, yy, z) : P.wicker(x, yy, z)
    ), 'thatch');
    if (y >= by0 + 2) {
      clearBoxSafe(g, bx0 + 2 - pad, y, bz0 + 2 - pad, bx1 - 2 + pad, y, bz1 - 2 + pad);
    }
  }
  // Thick rolled braided rim lip
  boxSafe(g, bx0 - 1, by1, bz0 - 1, bx1 + 1, by1 + 1, bz0 + 1, P.wickerDark, 'thatch');
  boxSafe(g, bx0 - 1, by1, bz1 - 1, bx1 + 1, by1 + 1, bz1 + 1, P.wickerDark, 'thatch');
  boxSafe(g, bx0 - 1, by1, bz0 - 1, bx0 + 1, by1 + 1, bz1 + 1, P.wickerDark, 'thatch');
  boxSafe(g, bx1 - 1, by1, bz0 - 1, bx1 + 1, by1 + 1, bz1 + 1, P.wickerDark, 'thatch');
  // Folded crimson-and-ivory checkered napkin lining interior & draping boldly over +Z basket lip
  boxSafe(g, bx0 + 2, by0 + 2, bz0 + 2, bx1 - 2, by0 + 4, bz1 - 2, P.linenIvory, 'silk');
  boxSafe(g, bx0 + 7, by1 - 2, bz1 + 1, bx0 + 14, by1 + 1, bz1 + 2, (x, y, z) => ((x + y) & 1) === 0 ? P.crimsonBright(x, y, z) : P.linenIvory(x, y, z), 'silk');
  // Four golden scored baked round boules & braided loaves peeking high above the rim
  const loaves = [
    [bx0 + 6, by1, bz0 + 6, 3.6, 2.8, 3.2],
    [bx0 + 13, by1, bz0 + 6, 3.9, 3.0, 3.1],
    [bx0 + 8, by1 + 1, bz0 + 10, 3.5, 2.7, 3.2],
    [bx0 + 15, by1 + 1, bz0 + 10, 3.8, 2.9, 3.0],
  ];
  for (const [lx, ly, lz, rx, ry, rz] of loaves) {
    for (let dy = -1; dy <= Math.ceil(ry); dy += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
          if (Math.hypot(dx / rx, dy / ry, dz / rz) <= 1.0) {
            const isScore = dy >= Math.floor(ry - 0.5) && (dx === 0 || dz === 0);
            setSafe(g, lx + dx, ly + dy, lz + dz, isScore ? P.breadScore : P.breadCrust, 'endgrain');
          }
        }
      }
    }
  }
  // Curved arched wicker basket side handles
  drawBeam6(g, [bx0 - 1, by1 + 1, bz0 + 5], [bx0 - 1, by1 + 1, bz1 - 5], 1.0, 1.0, P.wickerDark, 'thatch', { bendY: 4.5, bendX: -1 });
  drawBeam6(g, [bx1 + 1, by1 + 1, bz0 + 5], [bx1 + 1, by1 + 1, bz1 - 5], 1.0, 1.0, P.wickerDark, 'thatch', { bendY: 4.5, bendX: 1 });

  return finishTrd(id, g, ctx, { polityId: 'kingdom_morningstar' });
}

// ============================================================================
// 2. trd_copperanvil_rail_ore_hopper_cart (72 x 50 x 48 -> 2.16 x 1.50 x 1.44m)
//    Heavy riveted-iron & bronze dwarven mining ore hopper cart resting on a
//    short timber-sleeper iron rail segment, heaped with faceted copper/gold
//    ore chunks & hanging glowing amber emissive_rune miner's lantern.
// ============================================================================
export function buildCopperanvilRailOreHopperCart(ctx = {}) {
  const id = 'trd_copperanvil_rail_ore_hopper_cart';
  const mats = [
    'timber', 'endgrain', 'stone', 'ashlar', 'iron',
    'forged_metal', 'brass', 'glass', 'emissive_rune',
  ];
  const g = makeTrdGrid(72, 50, 48, mats, VOXEL_SIZE);
  const P = makeTrdPalettes();
  const cz = 24;

  // 1. Short timber-sleeper iron rail segment (x = 0..71, z = 0..47 -> exact 2.16m x 1.44m)
  // Low angular granite rail ballast bed connecting sleepers solidly at y = 0..1
  boxSafe(g, 0, 0, 3, 71, 1, 44, (x, y, z) => (hash2(x, z, 31) > 0.65 ? P.graniteDark(x, y, z) : P.basalt(x, y, z)), 'stone');
  // 6 heavy weathered oak railway sleepers (y = 0..2, chamfered ends spanning z = 0..47)
  for (const sx of [2, 14, 26, 38, 50, 62]) {
    boxSafe(g, sx, 0, 1, sx + 5, 2, 46, P.oakDarkXZ, 'timber');
    boxSafe(g, sx + 1, 0, 0, sx + 4, 1, 47, P.endgrainDark, 'endgrain');
    // Iron tie-plates & brass rail spikes on each rail seat
    for (const rz of [12, 35]) {
      boxSafe(g, sx + 1, 3, rz - 3, sx + 4, 3, rz + 3, P.ironDark, 'iron');
      setSafe(g, sx + 1, 4, rz - 3, P.brassDark, 'brass');
      setSafe(g, sx + 4, 4, rz + 3, P.brassDark, 'brass');
    }
  }
  // Twin flanged iron I-profile rails running full length x = 0..71
  for (const rz of [12, 35]) {
    boxSafe(g, 0, 3, rz - 2, 71, 3, rz + 2, P.ironDark, 'iron');
    boxSafe(g, 0, 4, rz - 1, 71, 4, rz, P.iron, 'iron');
    boxSafe(g, 0, 5, rz - 1, 71, 6, rz + 1, P.steel, 'forged_metal');
  }

  // 2. Four heavy cast-iron flanged railway wheels resting cleanly on rail heads (y = 6)
  for (const wx of [22, 50]) {
    // Solid steel axle shaft spanning z = 8..39
    boxSafe(g, wx - 2, 11, 8, wx + 2, 13, 39, P.ironDark, 'iron');
    for (const [rz, innerZ, capZ] of [[12, 14, 9], [35, 33, 38]]) {
      for (let dy = -6; dy <= 6; dy += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          const d = Math.hypot(dx, dy);
          if (d <= 6.2) {
            const wy = 12 + dy;
            if (wy < 6) continue;
            const isTire = d >= 4.4;
            const isDishHole = d >= 2.2 && d < 3.8 && (Math.abs(dx) + Math.abs(dy) >= 3);
            if (!isDishHole) {
              boxSafe(g, wx + dx, wy, rz - 1, wx + dx, wy, rz + 1, isTire ? P.steel : P.iron, isTire ? 'forged_metal' : 'iron');
            }
          }
          // Inner rail flange drops down inside rail head
          if (d <= 7.1 && 12 + dy >= 5) {
            setSafe(g, wx + dx, 12 + dy, innerZ, P.ironDark, 'iron');
          }
        }
      }
      // Bronze riveted axle hub cap
      boxSafe(g, wx - 2, 10, capZ, wx + 2, 14, capZ + (capZ < 24 ? 1 : -1), P.brass, 'brass');
      boxSafe(g, wx - 1, 11, capZ, wx + 1, 13, capZ, P.brassBright, 'brass');
    }
  }

  // 3. Heavy bolted dwarven iron chassis frame & front/rear spring buffers
  boxSafe(g, 11, 11, 8, 60, 14, 11, P.ironDark, 'iron');
  boxSafe(g, 11, 11, 36, 60, 14, 39, P.ironDark, 'iron');
  boxSafe(g, 11, 11, 8, 15, 14, 39, P.iron, 'iron');
  boxSafe(g, 56, 11, 8, 60, 14, 39, P.iron, 'iron');
  // Cross bolsters & riveted axle boxes clamping down over axle ends
  for (const bx of [22, 36, 50]) {
    boxSafe(g, bx - 3, 12, 8, bx + 3, 14, 39, P.iron, 'iron');
  }
  // Twin sprung buffers & coupling link rings anchored solidly into chassis end-beams (-X and +X)
  for (const [endX, dir] of [[11, -1], [60, 1]]) {
    for (const bz of [15, 32]) {
      boxSafe(g, endX, 11, bz - 2, endX + dir * 2, 14, bz + 2, P.oakDark, 'timber');
      boxSafe(g, endX + dir * 3, 11, bz - 2, endX + dir * 3, 14, bz + 2, P.iron, 'iron');
    }
    // Center coupling bar & forged ring extending cleanly out of chassis end-beam
    boxSafe(g, endX - dir, 12, cz - 2, endX + dir * 4, 13, cz + 2, P.steel, 'forged_metal');
    boxSafe(g, endX + dir * 3, 11, cz - 2, endX + dir * 4, 14, cz + 2, P.ironDark, 'iron');
  }
  // Side hand-brake lever & notched brass ratchet quadrant (+Z flank)
  boxSafe(g, 37, 12, 40, 49, 15, 41, P.brassDark, 'brass');
  boxSafe(g, 39, 15, 40, 47, 16, 41, P.brassBright, 'brass');
  drawBeam6(g, [40, 14, 41], [50, 28, 42], 1.25, 1.1, P.iron, 'iron');
  drawBeam6(g, [40, 14, 41], [49, 27, 42], 0.9, 0.85, P.steel, 'forged_metal');
  boxSafe(g, 49, 26, 41, 52, 29, 43, P.brassBright, 'brass');

  // 4. Riveted flared trapezoidal iron & bronze ore hopper bin (y = 14..34)
  for (let y = 14; y <= 34; y += 1) {
    const t = (y - 14) / 20;
    const x0 = Math.round(lerp(20, 12, t));
    const x1 = Math.round(lerp(51, 59, t));
    const z0 = Math.round(lerp(13, 6, t));
    const z1 = Math.round(lerp(34, 41, t));
    const isBand = y === 19 || y === 20 || y === 28 || y === 29;
    const isRim = y >= 33;
    const matFn = isRim ? P.iron : (isBand ? P.brassDark : P.ironDark);
    const matKey = isBand ? 'brass' : 'iron';
    boxSafe(g, x0, y, z0, x1, y, z1, matFn, matKey);
    if (y >= 17 && y <= 34) {
      clearBoxSafe(g, x0 + 3, y, z0 + 3, x1 - 3, y, z1 - 3);
    }
    // Raised brass rivets along belt bands
    if (isBand) {
      for (let rx = x0 + 3; rx <= x1 - 3; rx += 5) {
        setSafe(g, rx, y, z0 - 1, P.brassBright, 'brass');
        setSafe(g, rx, y, z1 + 1, P.brassBright, 'brass');
      }
      for (let rz = z0 + 3; rz <= z1 - 3; rz += 5) {
        setSafe(g, x0 - 1, y, rz, P.brassBright, 'brass');
        setSafe(g, x1 + 1, y, rz, P.brassBright, 'brass');
      }
    }
  }
  // Vertical forged stiffening ribs along sloped hopper walls
  for (const ribX of [25, 36, 47]) {
    drawBeam6(g, [ribX, 15, 12], [ribX, 33, 5], 1.15, 1.0, P.steel, 'forged_metal');
    drawBeam6(g, [ribX, 15, 35], [ribX, 33, 42], 1.15, 1.0, P.steel, 'forged_metal');
  }
  // Bold rim collar overhanging lip
  boxSafe(g, 11, 33, 5, 60, 34, 7, P.iron, 'iron');
  boxSafe(g, 11, 33, 40, 60, 34, 42, P.iron, 'iron');
  boxSafe(g, 11, 33, 5, 13, 34, 42, P.iron, 'iron');
  boxSafe(g, 58, 33, 5, 60, 34, 42, P.iron, 'iron');
  // Copperanvil dwarven stepped bronze diamond emblem centered on BOTH +Z & -Z flanks
  for (const [embZ, dir] of [[42, 1], [5, -1]]) {
    for (let dy = -4; dy <= 4; dy += 1) {
      const hw = 4 - Math.abs(dy);
      boxSafe(g, 36 - hw, 24 + dy, embZ - dir, 36 + hw, 24 + dy, embZ, (x, y) => (
        Math.abs(x - 36) === hw || Math.abs(dy) === 4 ? P.brassBright(x, y, embZ) : P.copperOre(x, y, embZ)
      ), 'brass');
    }
    boxSafe(g, 35, 23, embZ, 37, 25, embZ, P.brassBright, 'brass');
  }

  // 5. Heaped faceted copper & gold ore chunks (y = 17..49 -> exact 50 vox = 1.50m!)
  // Chunky geological granite/basalt base matrix (clustered blocks, zero confetti noise!)
  boxSafe(g, 16, 17, 10, 55, 32, 37, P.graniteDark, 'stone');
  for (let y = 32; y <= 49; y += 1) {
    const ty = (y - 32) / 17;
    for (let z = 8; z <= 39; z += 1) {
      for (let x = 14; x <= 57; x += 1) {
        const dx = (x - 36) / 21;
        const dz = (z - 24) / 15;
        const facet = Math.abs(Math.sin(x * 0.28 + z * 0.19)) * 0.22 + Math.abs(Math.cos(x * 0.18 - z * 0.26)) * 0.16;
        const dist = Math.hypot(dx, dz) - facet * 0.42;
        if (dist <= 1.0 - ty * 0.88) {
          // Cluster rock veins into chunky 3x2x3 mineral blocks
          const n = hash2(Math.floor(x / 3) * 7 + Math.floor(y / 2), Math.floor(z / 3) * 5 - Math.floor(y / 3), 71);
          if (n > 0.78) {
            setSafe(g, x, y, z, n > 0.89 ? P.copperBright : P.copperOre, 'brass');
          } else if (n > 0.64) {
            setSafe(g, x, y, z, P.graniteDark, 'stone');
          } else if (n > 0.54) {
            setSafe(g, x, y, z, P.quartzOre, 'ashlar');
          } else {
            setSafe(g, x, y, z, P.graniteXY, 'stone');
          }
        }
      }
    }
  }
  // Distinct bold faceted copper & gold ore boulders jutting proudly across mound & crest
  const oreBoulders = [
    [23, 36, 17, 4.4, P.copperBright, 'brass'],
    [26, 39, 28, 4.0, P.copperOre, 'brass'],
    [35, 44, 24, 4.5, P.goldOre, 'brass'],
    [33, 38, 15, 3.6, P.goldOre, 'brass'],
    [43, 39, 30, 4.3, P.copperBright, 'brass'],
    [32, 41, 31, 3.7, P.goldOre, 'brass'],
    [43, 41, 17, 3.8, P.steelBright, 'forged_metal'],
    [21, 35, 25, 3.5, P.quartzOre, 'ashlar'],
    [49, 36, 23, 4.1, P.copperOre, 'brass'],
    [39, 36, 34, 3.4, P.goldOre, 'brass'],
  ];
  for (const [ox, oy, oz, r, colFn, mat] of oreBoulders) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (Math.abs(dx) + Math.abs(dy) * 1.15 + Math.abs(dz) <= r + 1.5 && oy + dy <= 49) {
            setSafe(g, ox + dx, oy + dy, oz + dz, colFn, mat);
          }
        }
      }
    }
  }
  // Embedded glowing amber ore-crystal peak node so top silhouette pops
  boxSafe(g, 35, 48, 23, 37, 49, 25, P.amberGlow, 'emissive_rune');

  // Short dwarven miner's pickaxe standing proudly angled along +X ore flank (unmistakable silhouette!)
  drawBeam6(g, [43, 34, 25], [56, 48, 27], 1.4, 1.3, P.oakLight, 'timber');
  boxSafe(g, 54, 46, 25, 59, 49, 29, P.iron, 'iron');
  drawBeam6(g, [56, 47, 27], [51, 47, 35], 1.25, 0.85, P.steelBright, 'forged_metal');
  drawBeam6(g, [56, 47, 27], [60, 44, 19], 1.25, 0.85, P.steelBright, 'forged_metal');

  // 6. Hanging glowing amber emissive_rune miner's lantern on heavy front (-X) gooseneck bracket
  boxSafe(g, 11, 27, cz - 2, 16, 33, cz + 2, P.iron, 'iron');
  drawBeam6(g, [13, 32, cz], [10, 44, cz], 1.35, 1.2, P.ironDark, 'iron');
  drawBeam6(g, [10, 44, cz], [5, 43, cz], 1.25, 1.15, P.iron, 'iron');
  drawLanternCage(g, 5, 42, cz, {
    half: 3,
    bodyH: 6,
    chainLen: 4,
    capH: 2,
    frameFn: P.brass,
    frameMat: 'brass',
    trimFn: P.brassBright,
    trimMat: 'brass',
    glassFn: P.amberGlass,
    glowFn: P.amberGlow,
  });

  return finishTrd(id, g, ctx, { polityId: 'commonwealth_copperanvil' });
}

// ============================================================================
// 3. trd_greyharbor_spice_and_silk_cargo_pallet (76 x 52 x 56 -> 2.28 x 1.56 x 1.68m)
//    Dockside weathered oak cargo skid stacked with lashed indigo/saffron rolled
//    silk bolts, banded spice crates, coopered herring kegs, iron crowbar &
//    coiled hemp hawser rope (kingdom_greyharbor_south).
// ============================================================================
export function buildGreyharborSpiceAndSilkCargoPallet(ctx = {}) {
  const id = 'trd_greyharbor_spice_and_silk_cargo_pallet';
  const mats = [
    'timber', 'endgrain', 'iron', 'forged_metal', 'brass',
    'fabric', 'silk', 'thatch', 'glaze',
  ];
  const g = makeTrdGrid(76, 52, 56, mats, VOXEL_SIZE);
  const P = makeTrdPalettes();

  // 1. Weathered oak dockside cargo pallet / skid (exact x = 0..75, z = 0..55, y = 0..4)
  for (const rz of [1, 17, 34, 50]) {
    boxSafe(g, 0, 0, rz, 75, 2, rz + 4, P.oakWeatheredXY, 'timber');
    // Iron anti-splinter corner caps on runner ends
    boxSafe(g, 0, 0, rz, 2, 2, rz + 4, P.ironDark, 'iron');
    boxSafe(g, 73, 0, rz, 75, 2, rz + 4, P.ironDark, 'iron');
  }
  // Pallet deck solid sub-layer (y = 3) + grooved weathered plank top (y = 4) spanning z = 0..55
  boxSafe(g, 0, 3, 0, 75, 3, 55, P.oakWeatheredXY, 'timber');
  for (let px = 0; px <= 75; px += 6) {
    const pxEnd = Math.min(75, px + 4);
    boxSafe(g, px, 4, 0, pxEnd, 4, 55, (x, y, z) => (
      (z <= 3 || z >= 52) ? P.oakSalt(x, y, z) : P.oakWeathered(x, y, z)
    ), 'timber');
    // Iron deck nails over runners
    for (const rz of [3, 19, 36, 52]) {
      setSafe(g, px + 1, 4, rz, P.iron, 'iron');
      setSafe(g, px + 3, 4, rz, P.iron, 'iron');
    }
  }
  // Sculpted T-horn brass harbor mooring cleat bolted onto front-right corner
  boxSafe(g, 68, 5, 51, 71, 6, 54, P.brassDark, 'brass');
  boxSafe(g, 69, 7, 52, 70, 7, 53, P.brassDark, 'brass');
  boxSafe(g, 66, 8, 52, 73, 8, 53, P.brassBright, 'brass');

  // Helper for banded maritime shipping crates
  const drawSpiceCrate = (x0, y0, z0, x1, y1, z1, stencilFn, stencilMat) => {
    boxSafe(g, x0, y0, z0, x1, y1, z1, P.cratePine, 'timber');
    // Recessed plank face panels + iron edge framing
    boxSafe(g, x0 + 3, y0 + 3, z0, x1 - 3, y1 - 3, z0, P.endgrainDark, 'endgrain');
    boxSafe(g, x0 + 3, y0 + 3, z1, x1 - 3, y1 - 3, z1, P.endgrainDark, 'endgrain');
    boxSafe(g, x0, y0 + 3, z0 + 3, x0, y1 - 3, z1 - 3, P.cratePineZY, 'timber');
    boxSafe(g, x1, y0 + 3, z0 + 3, x1, y1 - 3, z1 - 3, P.cratePineZY, 'timber');
    // Heavy frame posts
    for (const sx of [x0, x1]) {
      for (const sz of [z0, z1]) {
        boxSafe(g, sx, y0, sz, sx, y1, sz, P.oakDark, 'timber');
        boxSafe(g, sx, y0, sz, sx + (sx === x0 ? 2 : -2), y0 + 2, sz + (sz === z0 ? 2 : -2), P.iron, 'iron');
        boxSafe(g, sx, y1 - 2, sz, sx + (sx === x0 ? 2 : -2), y1, sz + (sz === z0 ? 2 : -2), P.iron, 'iron');
      }
    }
    // Iron rim bands
    boxSafe(g, x0, y0, z0, x1, y0 + 1, z0, P.ironDark, 'iron');
    boxSafe(g, x0, y0, z1, x1, y0 + 1, z1, P.ironDark, 'iron');
    boxSafe(g, x0, y1 - 1, z0, x1, y1, z0, P.ironDark, 'iron');
    boxSafe(g, x0, y1 - 1, z1, x1, y1, z1, P.ironDark, 'iron');
    // Diagonal timber cross brace on front +Z face
    drawBeam6(g, [x0 + 2, y0 + 2, z1], [x1 - 2, y1 - 2, z1], 0.9, 0.9, P.oakLight, 'timber');
    // Diamond guild stencil emblem centered on front face
    const mcX = Math.round((x0 + x1) * 0.5);
    const mcY = Math.round((y0 + y1) * 0.5);
    for (let dy = -3; dy <= 3; dy += 1) {
      const hw = 3 - Math.abs(dy);
      boxSafe(g, mcX - hw, mcY + dy, z1, mcX + hw, mcY + dy, z1, stencilFn, stencilMat);
    }
  };

  // 2. Banded spice crates (left-rear large anchor crate, mid-rear open spice crate, front-left clove crate)
  drawSpiceCrate(3, 5, 3, 33, 26, 29, P.saffronSilk, 'silk');
  drawSpiceCrate(3, 5, 32, 26, 19, 50, P.indigoSilk, 'silk');
  // Brass shipping plaque on front-left crate
  boxSafe(g, 11, 14, 51, 18, 17, 51, P.brassBright, 'brass');
  // Folded burlap stevedore tally cloth draped over front-left crate lip
  boxSafe(g, 6, 18, 48, 14, 20, 51, P.burlap, 'fabric');

  // Mid-rear open spice crate displaying crimson/saffron spice bundles & glazed porcelain ginger jar
  drawSpiceCrate(35, 5, 3, 56, 20, 24, P.spiceCrimson, 'fabric');
  clearBoxSafe(g, 38, 16, 6, 53, 20, 21);
  // Open leaning lid propped up behind crate
  drawBeam6(g, [38, 20, 4], [38, 28, 1], 1.2, 1.2, P.cratePine, 'timber');
  boxSafe(g, 37, 20, 2, 54, 27, 4, P.oakLight, 'timber');
  boxSafe(g, 37, 21, 2, 54, 22, 4, P.iron, 'iron');
  // Open spice pouches inside (saffron & crimson)
  boxSafe(g, 39, 16, 7, 45, 19, 14, P.saffronBright, 'fabric');
  boxSafe(g, 46, 16, 8, 52, 19, 15, P.spiceCrimson, 'fabric');
  // Turquoise-glazed stoppered ceramic spice jar (>= 2x2x2 for crisp LOD1 survival!)
  drawCylinderY(g, 43, 16, 22, 17, 2.7, P.glazeTeal, 'glaze');
  drawCylinderY(g, 43, 22, 24, 17, 1.6, P.glazeCobalt, 'glaze');
  boxSafe(g, 42, 24, 16, 44, 25, 18, P.endgrain, 'endgrain');

  // 3. Lashed indigo & saffron rolled silk bolts (hero upper pyramid reaching y = 51 -> 1.56m!)
  const drawSilkBoltX = (x0, x1, cy, cz, r, outerFn, stripeFn) => {
    const ir = Math.ceil(r + 0.5);
    for (let x = x0; x <= x1; x += 1) {
      const isEnd = x <= x0 + 1 || x >= x1 - 1;
      const isTrim = x === x0 + 3 || x === x1 - 3;
      const isMiddle = Math.abs(x - (x0 + x1) * 0.5) < 1.2;
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dy = -ir; dy <= ir; dy += 1) {
          const d = Math.hypot(dy, dz);
          if (d > r + 0.14) continue;
          if (isEnd) {
            // Spiral concentric cloth end-roll
            const spiral = Math.floor(d * 1.45) % 2 === 0;
            setSafe(g, x, cy + dy, cz + dz, d < 1.5 ? P.brassBright : (spiral ? outerFn : P.linenIvory), d < 1.5 ? 'brass' : 'silk');
          } else if (isTrim) {
            setSafe(g, x, cy + dy, cz + dz, P.brass, 'brass');
          } else if (isMiddle) {
            setSafe(g, x, cy + dy, cz + dz, stripeFn, 'silk');
          } else {
            setSafe(g, x, cy + dy, cz + dz, outerFn, 'silk');
          }
        }
      }
    }
  };
  // Base row (3 fat silk bolts across large crate top y = 27..36)
  drawSilkBoltX(5, 35, 31, 8, 4.4, P.indigoSilk, P.goldTrim);
  drawSilkBoltX(5, 35, 31, 17, 4.5, P.saffronSilk, P.indigoBright);
  drawSilkBoltX(5, 35, 31, 26, 4.4, P.tealSilk, P.saffronBright);
  // Second row (2 silk bolts nested cleanly y = 35..44)
  drawSilkBoltX(6, 34, 39, 12, 4.3, P.saffronSilk, P.crimsonBright);
  drawSilkBoltX(6, 34, 39, 21, 4.3, P.indigoSilk, P.goldTrim);
  // Hero crowning top silk bolt reaching y = 47 + 4.4 = 51 (exact 52 vox = 1.56m!)
  drawSilkBoltX(7, 33, 47, 17, 4.2, P.indigoBright, P.saffronBright);

  // Heavy taut hemp lashing ropes strapping entire silk bundle down straight into crate flanks
  for (const lx of [12, 28]) {
    drawBeam6(g, [lx, 5, 3], [lx, 31, 3], 1.0, 1.0, P.rope, 'thatch');
    drawBeam6(g, [lx, 31, 3], [lx, 51, 17], 1.0, 1.0, P.rope, 'thatch');
    drawBeam6(g, [lx, 51, 17], [lx, 31, 31], 1.0, 1.0, P.rope, 'thatch');
    drawBeam6(g, [lx, 31, 31], [lx, 5, 30], 1.0, 1.0, P.rope, 'thatch');
    // Iron tie-rings anchoring lashings to pallet deck
    boxSafe(g, lx - 1, 5, 2, lx + 1, 7, 4, P.iron, 'iron');
    boxSafe(g, lx - 1, 5, 29, lx + 1, 7, 31, P.iron, 'iron');
  }

  // 4. Coopered herring kegs (2 upright varied heights + 1 horizontal stowed keg on wedges)
  drawBarrelY(g, 65, 5, 30, 16, 7.6, 1.4, [3, 12, 21], P, { woodFn: P.oakZY, headFn: P.endgrain });
  drawBarrelY(g, 62, 5, 24, 37, 6.9, 1.2, [3, 10, 16], P, { woodFn: P.oakWeatheredXY, headFn: P.endgrainDark });
  // Timber cooper's mallet resting across medium keg lid
  drawBeam6(g, [57, 25, 35], [66, 25, 39], 0.9, 0.9, P.oakLight, 'timber');
  boxSafe(g, 64, 24, 38, 68, 27, 41, P.endgrain, 'endgrain');
  // Horizontal herring keg tucked prominently on front-right deck
  boxSafe(g, 44, 5, 42, 56, 6, 51, P.oakDark, 'timber');
  drawBarrelX(g, 42, 57, 11, 47, 5.2, 1.1, [2, 7, 12], P, { woodFn: P.wineStave, headFn: P.endgrain });
  // Sleek brass spigot tap anchored cleanly inside recessed horizontal barrel head (x = 56)
  boxSafe(g, 56, 10, 46, 57, 12, 48, P.brassDark, 'brass');
  boxSafe(g, 58, 11, 47, 59, 11, 47, P.brassBright, 'brass');
  setSafe(g, 59, 10, 47, P.brass, 'brass');

  // 5. Coiled hemp hawser mooring rope (prominent front-center pallet deck cx = 36, cz = 35)
  const rcx = 36;
  const rcz = 35;
  for (let layer = 0; layer < 3; layer += 1) {
    const ry = 5 + layer * 2.2;
    const majorR = 5.4 - layer * 0.4;
    const tubeR = 1.55;
    for (let s = 0; s < 36; s += 1) {
      const ang = (s / 36) * Math.PI * 2;
      const sx = rcx + Math.cos(ang) * majorR;
      const sz = rcz + Math.sin(ang) * majorR;
      const twist = (s % 3 === 0) ? P.ropeDark : P.rope;
      for (let oy = -2; oy <= 2; oy += 1) {
        for (let oz = -2; oz <= 2; oz += 1) {
          for (let ox = -2; ox <= 2; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= tubeR) {
              setSafe(g, sx + ox, ry + oy, sz + oz, twist, 'thatch');
            }
          }
        }
      }
    }
  }
  // Draped hawser tail spilling cleanly forward along deck
  drawBeam6(g, [rcx - 4, 5, rcz + 4], [rcx - 5, 5, rcz + 14], 1.3, 1.2, P.rope, 'thatch');

  // 6. Forged iron crowbar leaning prominently against front-left crate face (sleek dark shaft + curved steel claw!)
  drawBeam6(g, [24, 5, 53], [27, 25, 48], 0.95, 0.9, P.ironDark, 'iron');
  // Grounded flared pry foot & curved hooked claw top
  boxSafe(g, 22, 5, 52, 26, 6, 54, P.steel, 'forged_metal');
  drawBeam6(g, [27, 25, 48], [26, 27, 45], 0.95, 0.75, P.steelBright, 'forged_metal');
  drawBeam6(g, [26, 27, 45], [26, 24, 43], 0.85, 0.65, P.steelBright, 'forged_metal');

  return finishTrd(id, g, ctx, { polityId: 'kingdom_greyharbor_south' });
}

export const TRADE_CARTS_A_BUILDERS = Object.freeze({
  trd_morningstar_grain_and_wine_handcart: buildMorningstarGrainAndWineHandcart,
  trd_copperanvil_rail_ore_hopper_cart: buildCopperanvilRailOreHopperCart,
  trd_greyharbor_spice_and_silk_cargo_pallet: buildGreyharborSpiceAndSilkCargoPallet,
});
