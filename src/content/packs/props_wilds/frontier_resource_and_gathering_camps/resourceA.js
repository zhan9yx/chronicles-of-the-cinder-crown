/**
 * @file src/content/packs/props_wilds/frontier_resource_and_gathering_camps/resourceA.js
 * Shared pure-JS micro-voxel sculpting helpers, palettes, and first 3 frontier
 * resource-gathering setpieces for `pack_frontier_resource_and_gathering_camps`
 * (vs = 0.03m):
 *   1. res_timber_sawmill_log_cradle      (~2.76m x 1.80m x 1.68m)
 *   2. res_quarry_derrick_and_ashlar_yard (~2.88m x 3.24m x 2.28m)
 *   3. res_charcoal_burner_kiln_mound     (~2.64m x 1.92m x 2.64m)
 *
 * Pure JS, zero `three` imports, zero `matte_voxel` fallbacks, zero static
 * fluids, strictly 6-connected ropes/slings/handles/braces, grounded y === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const RES_VS = 0.03;

export const CANONICAL_RES_MATERIALS = Object.freeze(new Set([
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

export function hash3(x, y, z, seed = 71) {
  let h = (
    Math.imul(x | 0, 374761393)
    ^ Math.imul(y | 0, 2147483647)
    ^ Math.imul(z | 0, 668265263)
    ^ Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

export function makeResGrid(dimX, dimY, dimZ, materialKeys, voxelSizeMeters = RES_VS) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_RES_MATERIALS.has(key)) {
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
 * Shared palette library across all 5 resource-gathering camps.
 * Every bright RGB channel stays <= 0xf0 (240) to prevent vertex shade overflow.
 */
export function makeResPalettes() {
  return {
    // Timber, pine, oak & bark
    oakXY: paint('timber', 0x764e2c, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 }),
    oakZY: paint('timber', 0x674325, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.08 }),
    oakXZ: paint('timber', 0x805734, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.08 }),
    oakDark: paint('timber', 0x452d1a, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    oakDarkZY: paint('timber', 0x3b2515, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.09 }),
    oakLight: paint('timber', 0xa67a48, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.07 }),
    sawnPine: paint('timber', 0xc8a46c, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.07 }),
    sawnPineXY: paint('timber', 0xbc965e, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    pineBark: paint('timber', 0x5c3924, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    pineBarkDark: paint('timber', 0x422819, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.1 }),
    larchXY: paint('timber', 0x8c633a, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 }),
    larchDark: paint('timber', 0x5e4024, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    wetTimber: paint('timber', 0x573b24, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.09 }),
    wetTimberXY: paint('timber', 0x4e341f, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    staveOak: paint('timber', 0x6f4324, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.09 }),
    staveOakAlt: paint('timber', 0x82512c, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.08 }),
    charcoalWood: paint('timber', 0x262222, { plane: 'xz', plankW: 2, plankLen: 10, variance: 0.11 }),
    charcoalGloss: paint('timber', 0x332e30, { plane: 'xy', plankW: 2, plankLen: 8, variance: 0.09 }),

    // Endgrain tones (driven by custom concentric ring painters)
    endLight: 0xd4b078,
    endMid: 0xb68a52,
    endRing: 0x875e34,
    endPith: 0x5e3e22,
    endOakLight: 0xc2955e,
    endOakRing: 0x7c532d,
    endChar: 0x38302c,

    // Stone, limestone ashlar, cobbles & granite
    granite: paint('ashlar', 0x74797d, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.08 }),
    graniteDark: paint('ashlar', 0x4d5257, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.09 }),
    graniteTop: paint('ashlar', 0x8b9092, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 }),
    limestoneXY: paint('ashlar', 0xc9bc9e, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.07 }),
    limestoneZY: paint('ashlar', 0xbcb092, { plane: 'zy', courseH: 5, blockW: 9, variance: 0.07 }),
    limestoneXZ: paint('ashlar', 0xd6cab0, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.06 }),
    limestoneEdge: paint('ashlar', 0xa89b7e, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 }),
    cobble: paint('ashlar', 0x6f716c, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.1 }),
    cobbleWarm: paint('ashlar', 0x8a7d6c, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.09 }),
    cobbleDark: paint('ashlar', 0x4f504d, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.1 }),
    riverStone: paint('ashlar', 0x7c8385, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.09 }),
    riverStoneDark: paint('ashlar', 0x565d61, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.09 }),
    redRock: paint('ashlar', 0x9c5b3e, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.09 }),
    redRockDark: paint('ashlar', 0x723f2a, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.09 }),
    sootStone: paint('ashlar', 0x3b3836, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.1 }),

    // Metals (canonical keys: iron, forged_metal, brass)
    iron: paint('metal', 0x444b55, { variance: 0.07 }),
    ironDark: paint('metal', 0x2a2f38, { variance: 0.07 }),
    ironRust: paint('metal', 0x6d4836, { variance: 0.09 }),
    forged: paint('metal', 0x272a31, { variance: 0.07 }),
    forgedEdge: paint('metal', 0x3a404a, { variance: 0.06 }),
    steelBlade: paint('metal', 0xadb8c4, { variance: 0.05 }),
    steelBright: paint('metal', 0xcad3dc, { variance: 0.05 }),
    brass: paint('metal', 0xcfa038, { variance: 0.06 }),
    brassBright: paint('metal', 0xe6c358, { variance: 0.05 }),
    brassDark: paint('metal', 0x8f6920, { variance: 0.07 }),
    goldNugget: (x, y, z) => ((x * 3 + y * 5 + z * 7) % 3 === 0 ? 0xf0d668 : 0xe0b238),

    // Soil, clay, terracotta, sawdust, gravel & alluvial sand
    soil: paint('plaster', 0x5c4630, { plane: 'xz', variance: 0.1 }),
    soilDark: paint('plaster', 0x3e2f20, { plane: 'xz', variance: 0.09 }),
    soilSoot: paint('plaster', 0x2a2523, { plane: 'xz', variance: 0.1 }),
    soilClay: paint('plaster', 0x7c5b3e, { plane: 'xy', variance: 0.09 }),
    soilClayDark: paint('plaster', 0x5a412d, { plane: 'xy', variance: 0.1 }),
    terraSoil: paint('plaster', 0x9b5a3b, { plane: 'xz', variance: 0.09 }),
    terraDark: paint('plaster', 0x733f28, { plane: 'xz', variance: 0.09 }),
    sawdust: paint('plaster', 0xd6b87c, { plane: 'xz', variance: 0.08 }),
    sawdustShade: paint('plaster', 0xbc9b5e, { plane: 'xz', variance: 0.08 }),
    gravel: paint('plaster', 0xa89f8f, { plane: 'xz', variance: 0.1 }),
    gravelWarm: paint('plaster', 0xbda886, { plane: 'xz', variance: 0.09 }),
    limestoneDust: paint('plaster', 0xd2c8b0, { plane: 'xz', variance: 0.07 }),

    // Foliage, grass, pine duff, moss, sod & meadow wildflowers
    pineGrass: (x, y, z) => {
      const h = hash2(x, z, 19);
      return h > 0.65 ? 0x4b7034 : (h > 0.32 ? 0x3a5b28 : 0x2f4920);
    },
    meadowGrass: (x, y, z) => {
      const h = hash2(x, z, 23);
      return h > 0.68 ? 0x6ea03c : (h > 0.34 ? 0x568430 : 0x446b26);
    },
    moss: (x, y, z) => (hash2(x, z, 53) > 0.45 ? 0x527a34 : 0x3d5e28),
    sodTurf: (x, y, z) => {
      const h = hash2(x + y, z, 79);
      return h > 0.62 ? 0x507133 : (h > 0.28 ? 0x415b29 : 0x4f4e32);
    },
    drySage: (x, y, z) => (hash2(x, z, 37) > 0.5 ? 0x7c8652 : 0x656e43),
    flowerGold: paint('silk', 0xe8be3c, { variance: 0.05 }),
    flowerWhite: paint('silk', 0xe2dec8, { variance: 0.04 }),
    flowerBlue: paint('silk', 0x5d8fd2, { variance: 0.05 }),
    appleLeaf: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x487a2c : 0x5f9638,

    // Rope, wicker, burlap
    rope: paint('thatch', 0xc2a266, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.08 }),
    ropeDark: paint('thatch', 0x947948, { plane: 'zy', courseH: 2, blockW: 3, variance: 0.08 }),
    wicker: paint('thatch', 0xb88f48, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    wickerDark: paint('thatch', 0x8b6930, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    burlap: makeWeave(0xb6996b, 0x967b50, 4, 3),
    burlapDark: makeWeave(0x886e48, 0x6c5636, 4, 3),
    burlapSoot: makeWeave(0x52483e, 0x3b342d, 4, 3),

    // Glossy orchard apples (`glaze`, RGB channels <= 0xf0)
    appleRed: paint('glaze', 0xb82c26, { variance: 0.07 }),
    appleCrimson: paint('glaze', 0x8f1f20, { variance: 0.07 }),
    appleAmber: paint('glaze', 0xd68c2e, { variance: 0.07 }),
    appleGold: paint('glaze', 0xdcb43c, { variance: 0.06 }),

    // Glowing kiln vents & hearth embers (`emissive_rune`, RGB channels <= 0xf0)
    emberGlow: (x, y, z) => {
      const h = (x * 7 + y * 13 + z * 11) & 7;
      if (h === 0) return 0xf0e07c;
      if (h <= 2) return 0xf0962a;
      if (h <= 5) return 0xd84e1c;
      return 0xa62c14;
    },
    kilnCore: (x, y, z) => {
      const h = (x * 5 + y * 11 + z * 7) % 5;
      if (h === 0) return 0xf0e480;
      if (h <= 2) return 0xf0a430;
      return 0xdc581e;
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

export function drawCap(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.15) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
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

export function drawEllipsoid(g, cx, cy, cz, rx, ry, rz, colFn, matKey) {
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (d <= 1.0) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colFn, matKey);
        }
      }
    }
  }
}

/**
 * True concentric growth-ring `endgrain` disc on YZ plane (axis X), XZ plane (axis Y), or XY plane (axis Z).
 */
export function drawEndgrainDiscX(g, x, cy, cz, r, P, opts = {}) {
  const light = opts.light ?? P.endLight;
  const mid = opts.mid ?? P.endMid;
  const ring = opts.ring ?? P.endRing;
  const pith = opts.pith ?? P.endPith;
  const ir = Math.ceil(r + 0.5);
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d > r + 0.12) continue;
      let col = light;
      if (d < 1.1) col = pith;
      else if (Math.round(d) % 2 === 0 && d < r - 0.8) col = ring;
      else if (d >= r - 0.9) col = mid;
      setSafe(g, x, cy + dy, cz + dz, col, 'endgrain');
    }
  }
}

export function drawEndgrainDiscY(g, cx, y, cz, r, P, opts = {}) {
  const light = opts.light ?? P.endLight;
  const mid = opts.mid ?? P.endMid;
  const ring = opts.ring ?? P.endRing;
  const pith = opts.pith ?? P.endPith;
  const ir = Math.ceil(r + 0.5);
  for (let dx = -ir; dx <= ir; dx += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const d = Math.hypot(dx, dz);
      if (d > r + 0.12) continue;
      let col = light;
      if (d < 1.2) col = pith;
      else if (Math.round(d) % 2 === 0 && d < r - 0.8) col = ring;
      else if (d >= r - 0.9) col = mid;
      setSafe(g, cx + dx, y, cz + dz, col, 'endgrain');
    }
  }
}

export function drawEndgrainDiscZ(g, cx, cy, z, r, P, opts = {}) {
  const light = opts.light ?? P.endLight;
  const mid = opts.mid ?? P.endMid;
  const ring = opts.ring ?? P.endRing;
  const pith = opts.pith ?? P.endPith;
  const ir = Math.ceil(r + 0.5);
  for (let dx = -ir; dx <= ir; dx += 1) {
    for (let dy = -ir; dy <= ir; dy += 1) {
      const d = Math.hypot(dx, dy);
      if (d > r + 0.12) continue;
      let col = light;
      if (d < 1.0) col = pith;
      else if (Math.round(d) % 2 === 0 && d < r - 0.7) col = ring;
      else if (d >= r - 0.8) col = mid;
      setSafe(g, cx + dx, cy + dy, z, col, 'endgrain');
    }
  }
}

/**
 * Strictly 6-connected tapered beam with optional mid-span sag/bow.
 * At r >= 0.85, stamps a solid 2-vox cross-section so LOD1 2x2x2 pooling never
 * drops hoist cables, sling legs, tool shafts, or diagonal braces.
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
        if (Math.abs(cur[0] - px) >= Math.abs(cur[1] - py) && Math.abs(cur[0] - px) >= Math.abs(cur[2] - pz)) {
          px += Math.sign(cur[0] - px);
        } else if (Math.abs(cur[1] - py) >= Math.abs(cur[2] - pz)) {
          py += Math.sign(cur[1] - py);
        } else {
          pz += Math.sign(cur[2] - pz);
        }
        if (r >= 0.78 && r < 1.25) {
          for (const ox of [0, 1]) {
            for (const oy of [0, 1]) {
              setSafe(g, px + ox, py + oy, pz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
              setSafe(g, px + ox, py, pz + oy, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
            }
          }
        } else {
          setSafe(g, px, py, pz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
        }
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
    } else if (r < 1.15) {
      for (const ox of [0, 1]) {
        for (const oy of [0, 1]) {
          for (const oz of [0, 1]) {
            if (ox + oy + oz <= 2) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
            }
          }
        }
      }
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.14) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

/**
 * Grounded 2-voxel-thick irregular biome pad (y = 0..1) ensuring `minY === 0`
 * across both LOD0 and LOD1 with natural rim transition.
 */
export function drawResGroundPad(g, cx, cz, rx, rz, P, opts = {}) {
  const seed = opts.seed ?? 23;
  const edgeRatio = opts.edgeRatio ?? 0.72;
  const soilFn = opts.soilFn ?? P.soil;
  const soilDarkFn = opts.soilDarkFn ?? P.soilDark;
  const grassFn = opts.grassFn ?? P.pineGrass;
  const sandFn = opts.sandFn ?? null;
  const sandRatio = opts.sandRatio ?? 0.52;
  const pebbleCount = opts.pebbleCount ?? 10;
  const pebbleCol = opts.pebbleCol ?? P.cobble;
  const flowers = opts.flowers ?? false;
  const ix = Math.ceil(rx + 2);
  const iz = Math.ceil(rz + 2);

  for (let dz = -iz; dz <= iz; dz += 1) {
    for (let dx = -ix; dx <= ix; dx += 1) {
      const ang = Math.atan2(dz, dx);
      const wobble = 1.0 + 0.06 * Math.sin(ang * 3 + seed) + 0.04 * Math.cos(ang * 5 - seed * 0.7);
      const nd = Math.hypot(dx / (rx * wobble), dz / (rz * wobble));
      if (nd > 1.0) continue;

      const x = cx + dx;
      const z = cz + dz;
      const isEdge = nd >= edgeRatio;
      const isGrass = isEdge && hash2(x, z, seed + 5) > 0.3;
      const isSand = !isGrass && sandFn && nd >= sandRatio && hash2(x, z, seed + 17) > 0.42;
      const h = (nd < 0.88 || hash2(x, z, seed + 29) > 0.25) ? 1 : 0;

      for (let y = 0; y <= h; y += 1) {
        if (isGrass) {
          setSafe(g, x, y, z, hash2(x, z, seed + 11) > 0.65 ? P.moss : grassFn, 'foliage');
        } else if (isSand) {
          setSafe(g, x, y, z, sandFn, 'sand');
        } else {
          setSafe(g, x, y, z, nd < 0.36 ? soilDarkFn : soilFn, 'soil');
        }
      }

      if (flowers && isGrass && h === 1 && hash2(x, z, seed + 61) > 0.94) {
        const fc = hash2(x, z, seed + 83);
        const fCol = fc > 0.66 ? P.flowerGold : (fc > 0.33 ? P.flowerWhite : P.flowerBlue);
        boxSafe(g, x, 2, z, x + 1, 2, z + 1, fCol, 'foliage');
      }
    }
  }

  for (let i = 0; i < pebbleCount; i += 1) {
    const ang = (i / pebbleCount) * Math.PI * 2 + hash2(i, seed, 9) * 0.35;
    const radScale = 0.66 + hash2(seed, i, 14) * 0.24;
    const px = Math.round(cx + Math.cos(ang) * rx * radScale);
    const pz = Math.round(cz + Math.sin(ang) * rz * radScale);
    boxSafe(g, px - 1, 1, pz - 1, px + 1, 2, pz + 1, i % 2 === 0 ? pebbleCol : P.cobbleWarm, 'stone');
  }
}

export function drawBurlapSack(g, cx, yBase, cz, rx, h, P, opts = {}) {
  const colFn = opts.colFn ?? P.burlap;
  const open = opts.open ?? false;
  for (let y = 0; y <= h; y += 1) {
    const t = y / h;
    let scale;
    if (t < 0.62) scale = 0.88 + 0.2 * Math.sin((t / 0.62) * Math.PI * 0.72);
    else if (open) scale = lerp(1.02, 0.76, (t - 0.62) / 0.38);
    else if (t < 0.82) scale = lerp(1.02, 0.44, (t - 0.62) / 0.2);
    else scale = lerp(0.44, 0.66, (t - 0.82) / 0.18);

    const r = rx * scale;
    const ir = Math.ceil(r + 0.4);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.15) {
          if (open && y >= h - 3 && d < r - 1.35) continue;
          const isDark = t < 0.14 || (t > 0.72 && t < 0.84);
          setSafe(g, cx + dx, yBase + y, cz + dz, isDark ? P.burlapDark : colFn, 'fabric');
        }
      }
    }
  }
  const neckY = yBase + Math.round(h * (open ? 0.84 : 0.79));
  const neckR = open ? rx * 0.84 : rx * 0.56;
  drawCylinderY(g, cx, neckY, neckY + 1, cz, neckR, P.rope, 'thatch');
  if (open) {
    // Heaped glossy black charcoal chunks inside open sack mouth
    drawEllipsoid(g, cx, yBase + h - 1.5, cz, rx * 0.64, 2.2, rx * 0.64, P.charcoalWood, 'timber');
    boxSafe(g, cx - 2, yBase + h, cz - 1, cx, yBase + h + 1, cz + 1, P.charcoalGloss, 'timber');
    boxSafe(g, cx + 1, yBase + h - 1, cz + 1, cx + 2, yBase + h, cz + 2, P.charcoalGloss, 'timber');
  } else {
    // Brass tally tag tied to sack neck
    boxSafe(g, cx + Math.round(neckR), neckY - 2, cz, cx + Math.round(neckR) + 1, neckY, cz + 1, P.brassBright, 'brass');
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

export function finishRes(id, g, ctx = {}, extra = {}) {
  const beforeCount = countOccupiedCells(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countOccupiedCells(g);
  const rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (beforeCount - afterCount))
  );
  const pruneStats = { before: beforeCount, after: afterCount, pruned: rawPruned };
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
    if (extra.fluidContainers) {
      handle.object3D.userData.fluidContainers = extra.fluidContainers;
    }
    if (extra.forbidStaticWater !== undefined) {
      handle.object3D.userData.forbidStaticWater = extra.forbidStaticWater;
    }
  }
  return handle;
}

// ============================================================================
// 1. res_timber_sawmill_log_cradle (~2.76m x 1.80m x 1.68m, vs = 0.03m)
//    Heavy braced oak logging trestle cradle holding a half-sawn pine log
//    with pale cut `endgrain` rings, riveted iron two-man crosscut saw
//    embedded in the kerf, stacked sawn lumber boards & iron felling axe.
// ============================================================================
export function buildTimberSawmillLogCradle(ctx = {}) {
  const id = 'res_timber_sawmill_log_cradle';
  const mats = [
    'soil', 'sand', 'foliage', 'stone', 'timber',
    'endgrain', 'thatch', 'iron', 'forged_metal', 'brass',
  ];
  const g = makeResGrid(96, 64, 60, mats);
  const P = makeResPalettes();
  const cx = 48;
  const cz = 30;

  // 1. Grounded mossy pine-duff clearing pad (92x56 vox = 2.76x1.68m)
  drawResGroundPad(g, cx, cz, 45.2, 27.2, P, {
    seed: 19,
    edgeRatio: 0.72,
    grassFn: P.pineGrass,
    pebbleCount: 10,
  });

  // Scattered peaked golden pine sawdust cone directly below the saw kerf (`sand`)
  const kerfX = cx + 6;
  drawEllipsoid(g, kerfX, 1.5, cz + 4, 10.5, 4.8, 8.8, P.sawdust, 'sand');
  drawEllipsoid(g, kerfX + 1, 2.8, cz + 4, 6.2, 4.6, 5.4, P.sawdust, 'sand');
  drawEllipsoid(g, kerfX + 3, 1.2, cz + 6, 7.2, 2.4, 6.0, P.sawdustShade, 'sand');
  drawEllipsoid(g, kerfX - 5, 1.2, cz + 3, 5.6, 2.2, 5.2, P.sawdust, 'sand');

  // 2. Heavy braced oak logging trestle cradle (shifted slightly front-left)
  const logCZ = cz + 5;
  const logCY = 29;
  const logX0 = cx - 34;
  const logX1 = cx + 24;
  const trestleXs = [cx - 21, cx + 14];

  for (const tx of trestleXs) {
    // Granite anchor footing pads seated flush y = 0..2
    drawCylinderY(g, tx, 0, 2, logCZ - 12, 3.6, P.cobbleDark, 'stone');
    drawCylinderY(g, tx, 0, 2, logCZ + 12, 3.6, P.cobbleDark, 'stone');
    // Sturdy crossed X-frame oak legs rising from footing pads to V-cradle arms
    drawBeam6(g, [tx, 1, logCZ - 12], [tx, 33, logCZ + 10], 2.0, 1.85, P.oakXY, 'timber');
    drawBeam6(g, [tx, 1, logCZ + 12], [tx, 33, logCZ - 10], 2.0, 1.85, P.oakDark, 'timber');
    // Heavy saddle bolster cross-beam under log belly
    boxSafe(g, tx - 2, 18, logCZ - 10, tx + 2, 22, logCZ + 10, P.oakXY, 'timber');
    // Forged iron strap collar & brass corner bolts at X-intersection
    boxSafe(g, tx - 2, 15, logCZ - 2, tx + 2, 20, logCZ + 2, P.ironDark, 'iron');
    boxSafe(g, tx - 3, 17, logCZ - 1, tx + 3, 18, logCZ + 1, P.brassBright, 'brass');
    // Endgrain caps on upper V-cradle horn tips
    drawEndgrainDiscX(g, tx, 33, logCZ + 10, 1.7, P);
    drawEndgrainDiscX(g, tx, 33, logCZ - 10, 1.7, P);
  }
  // Twin heavy longitudinal oak ledger tie-beams connecting the trestles
  drawBeam6(g, [trestleXs[0] - 2, 12, logCZ - 8], [trestleXs[1] + 2, 12, logCZ - 8], 1.75, 1.75, P.oakDark, 'timber');
  drawBeam6(g, [trestleXs[0] - 2, 12, logCZ + 8], [trestleXs[1] + 2, 12, logCZ + 8], 1.75, 1.75, P.oakDark, 'timber');
  // Diagonal anti-racking knee braces linking trestle legs to lower ledger
  drawBeam6(g, [trestleXs[0], 12, logCZ + 8], [trestleXs[0] + 10, 21, logCZ + 6], 1.35, 1.35, P.oakXY, 'timber');
  drawBeam6(g, [trestleXs[1], 12, logCZ + 8], [trestleXs[1] - 10, 21, logCZ + 6], 1.35, 1.35, P.oakXY, 'timber');
  // Iron reinforcement bracket bands on ledger joints
  for (const tx of trestleXs) {
    boxSafe(g, tx - 2, 10, logCZ + 6, tx + 2, 14, logCZ + 10, P.iron, 'iron');
    boxSafe(g, tx - 2, 10, logCZ - 10, tx + 2, 14, logCZ - 6, P.iron, 'iron');
  }

  // 3. Heavy half-sawn pine log resting across V-cradle saddles
  const logR = 8.4;
  for (let x = logX0; x <= logX1; x += 1) {
    const barkWobble = 0.25 * Math.sin(x * 0.23);
    const localR = logR + barkWobble;
    const ir = Math.ceil(localR + 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > localR) continue;
        // Strip top bark along a section slightly behind kerf to show hewn flat edge
        const isHewn = x >= cx - 22 && x <= kerfX - 2 && dy >= 6;
        if (isHewn) {
          setSafe(g, x, logCY + dy, logCZ + dz, P.sawnPine, 'timber');
        } else {
          setSafe(g, x, logCY + dy, logCZ + dz, (x % 5 === 0 && dz > 0) ? P.pineBarkDark : P.pineBark, 'timber');
        }
      }
    }
  }
  // Pale concentric growth-ring cut `endgrain` discs on BOTH ends of the pine log
  drawEndgrainDiscX(g, logX0, logCY, logCZ, logR - 0.1, P);
  drawEndgrainDiscX(g, logX0 - 1, logCY, logCZ, logR - 0.6, P);
  drawEndgrainDiscX(g, logX1, logCY, logCZ, logR - 0.1, P);
  drawEndgrainDiscX(g, logX1 + 1, logCY, logCZ, logR - 0.6, P);

  // Braided hemp rope lashing cinching left end of log onto cradle saddle
  for (let dy = -10; dy <= 10; dy += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d <= 9.3 && d >= 7.8) {
        setSafe(g, trestleXs[0], logCY + dy, logCZ + dz, P.rope, 'thatch');
        setSafe(g, trestleXs[0] + 1, logCY + dy, logCZ + dz, P.ropeDark, 'thatch');
      }
    }
  }

  // Deep vertical saw kerf cut carved into upper 62% of log at kerfX
  clearBoxSafe(g, kerfX - 1, logCY - 1, logCZ - 10, kerfX + 1, logCY + 10, logCZ + 10);
  // Expose pale interior cut wood walls on both cheeks of the kerf
  for (let dy = -1; dy <= 9; dy += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      if (Math.hypot(dy, dz) <= logR - 0.2) {
        setSafe(g, kerfX - 2, logCY + dy, logCZ + dz, P.endLight, 'endgrain');
        setSafe(g, kerfX + 2, logCY + dy, logCZ + dz, P.endMid, 'endgrain');
      }
    }
  }

  // 4. Riveted forged-iron two-man crosscut saw embedded cleanly in the kerf!
  //    Thick 2-vox steel blade spanning Z across the log with toothed edge and twin
  //    turned upright oak handles towering to y = 59 (heightM === 1.80m).
  const sawZ0 = logCZ - 21;
  const sawZ1 = logCZ + 19;
  for (let z = sawZ0; z <= sawZ1; z += 1) {
    const t = (z - sawZ0) / (sawZ1 - sawZ0);
    const arch = Math.sin(t * Math.PI);
    const bladeBot = Math.round(logCY + 2 - arch * 5);
    const bladeTop = Math.round(logCY + 11 + arch * 3);
    for (let y = bladeBot; y <= bladeTop; y += 1) {
      // Toothed bottom edge profile
      if (y === bladeBot && (z % 3 === 0)) continue;
      const isSpine = y >= bladeTop - 1;
      const col = isSpine ? P.forgedEdge : P.steelBlade;
      const mat = isSpine ? 'forged_metal' : 'iron';
      setSafe(g, kerfX, y, z, col, mat);
      setSafe(g, kerfX + 1, y, z, isSpine ? P.forged : P.steelBright, mat);
    }
    // Rivet studs along the heavy upper backstrap
    if (z % 6 === 0 && z > sawZ0 + 2 && z < sawZ1 - 2) {
      boxSafe(g, kerfX - 1, bladeTop - 2, z, kerfX + 2, bladeTop - 1, z + 1, P.brassBright, 'brass');
    }
  }
  // Twin upright turned-oak vertical handles bolted to both ends of the crosscut blade
  // Sculpted with sleek forged tang, turned wooden waist & subtle rounded brass pommel
  for (const hz of [sawZ0, sawZ1 - 1]) {
    const dir = hz === sawZ0 ? -1 : 1;
    // Forged iron tang bracket gripping blade end
    boxSafe(g, kerfX - 1, logCY + 2, hz - 1, kerfX + 2, logCY + 11, hz + 2, P.forged, 'forged_metal');
    // Sleek lower iron ferrule ring
    drawCylinderY(g, kerfX, logCY + 11, logCY + 13, hz + dir, 2.1, P.forgedEdge, 'forged_metal');
    // Turned oak ergonomic grip (slightly fuller mid-shaft, gently stepped top neck)
    drawCylinderY(g, kerfX, logCY + 13, 52, hz + dir, 1.65, P.oakLight, 'timber');
    drawCylinderY(g, kerfX, logCY + 16, 48, hz + dir, 1.95, P.oakLight, 'timber');
    // Small brass washer collar & rounded wooden crown finial peaking at y = 59 (1.80m)
    drawCylinderY(g, kerfX, 52, 54, hz + dir, 1.85, P.brass, 'brass');
    drawCylinderY(g, kerfX, 54, 57, hz + dir, 1.65, P.oakXY, 'timber');
    drawEndgrainDiscY(g, kerfX, 58, hz + dir, 1.55, P);
    boxSafe(g, kerfX, 58, hz + dir, kerfX + 1, 59, hz + dir + 1, P.endMid, 'endgrain');
  }

  // 5. Stacked sawn lumber boards on oak dunnage skids seated squarely inside rear pad
  const stX0 = cx - 29;
  const stX1 = cx + 9;
  const stZ0 = cz - 20;
  const stZ1 = cz - 8;
  for (const sx of [stX0 + 5, stX0 + 19, stX1 - 5]) {
    boxSafe(g, sx - 2, 0, stZ0 - 1, sx + 2, 3, stZ1 + 1, P.oakDark, 'timber');
  }
  const boardCourses = [
    { y0: 4, y1: 6, x0: stX0, x1: stX1, z0: stZ0, z1: stZ1 },
    { y0: 8, y1: 10, x0: stX0 + 2, x1: stX1 - 2, z0: stZ0 + 1, z1: stZ1 - 1 },
    { y0: 12, y1: 14, x0: stX0 + 1, x1: stX1 - 5, z0: stZ0 + 2, z1: stZ1 - 1 },
    { y0: 16, y1: 18, x0: stX0 + 4, x1: stX1 - 9, z0: stZ0 + 3, z1: stZ1 - 2 },
  ];
  for (let i = 0; i < boardCourses.length; i += 1) {
    const bc = boardCourses[i];
    // Sticker spacers between courses so lumber stack shows crisp air-drying gaps
    if (i > 0) {
      for (const sx of [bc.x0 + 4, bc.x1 - 4]) {
        boxSafe(g, sx - 1, bc.y0 - 1, bc.z0, sx + 1, bc.y0 - 1, bc.z1, P.oakDark, 'timber');
      }
    }
    boxSafe(g, bc.x0, bc.y0, bc.z0, bc.x1, bc.y1, bc.z1, i % 2 === 0 ? P.sawnPine : P.sawnPineXY, 'timber');
    // Pale `endgrain` cut ends on both ends of every board course
    boxSafe(g, bc.x0, bc.y0, bc.z0, bc.x0, bc.y1, bc.z1, P.endLight, 'endgrain');
    boxSafe(g, bc.x1, bc.y0, bc.z0, bc.x1, bc.y1, bc.z1, P.endLight, 'endgrain');
  }
  // Hemp lashing tie-cord encircling the rear stacked lumber bundle
  boxSafe(g, stX0 + 13, 3, stZ0 - 1, stX0 + 15, 19, stZ1 + 1, P.rope, 'thatch');

  // 6. Mossy chopping block stump + embedded forged-iron felling axe (front-right)
  const axX = cx + 32;
  const axZ = cz + 7;
  drawCylinderY(g, axX, 0, 14, axZ, 6.8, P.pineBarkDark, 'timber');
  for (let i = 0; i < 5; i += 1) {
    const ang = (i / 5) * Math.PI * 2 + 0.4;
    drawBeam6(g, [axX, 5, axZ], [axX + Math.cos(ang) * 8.5, 1, axZ + Math.sin(ang) * 8.5], 2.2, 1.4, P.pineBark, 'timber');
  }
  drawEndgrainDiscY(g, axX, 15, axZ, 6.5, P);
  boxSafe(g, axX - 6, 3, axZ + 4, axX - 4, 5, axZ + 6, P.moss, 'foliage');

  // Iron felling axe wedged diagonally into the stump top
  boxSafe(g, axX - 3, 15, axZ - 1, axX + 1, 22, axZ + 1, P.forged, 'forged_metal');
  boxSafe(g, axX - 4, 15, axZ - 1, axX - 3, 20, axZ + 1, P.steelBright, 'iron');
  boxSafe(g, axX + 1, 18, axZ - 1, axX + 3, 22, axZ + 1, P.forgedEdge, 'forged_metal');
  drawBeam6(g, [axX + 1, 20, axZ], [axX + 12, 39, axZ + 2], 1.15, 1.05, P.oakLight, 'timber');
  boxSafe(g, axX, 20, axZ - 1, axX + 2, 23, axZ + 1, P.brass, 'brass');
  boxSafe(g, axX + 11, 38, axZ + 1, axX + 13, 40, axZ + 3, P.brassBright, 'brass');

  // 7. Coiled hemp rigging rope & stacked cut pine rounds beside front-left footing
  const rX = cx - 34;
  const rZ = cz + 17;
  drawCylinderY(g, rX, 0, 3, rZ, 4.4, P.rope, 'thatch');
  clearBoxSafe(g, rX - 1, 1, rZ - 1, rX + 1, 4, rZ + 1);
  // Twin cut pine billets resting near stump
  drawCylinderY(g, axX - 8, 0, 6, axZ - 14, 3.6, P.pineBark, 'timber');
  drawEndgrainDiscY(g, axX - 8, 7, axZ - 14, 3.4, P);
  drawCylinderY(g, axX - 1, 0, 8, axZ - 16, 3.2, P.pineBarkDark, 'timber');
  drawEndgrainDiscY(g, axX - 1, 9, axZ - 16, 3.0, P);

  return finishRes(id, g, ctx, { forbidStaticWater: true });
}

// ============================================================================
// 2. res_quarry_derrick_and_ashlar_yard (~2.88m x 3.24m x 2.28m, vs = 0.03m)
//    Timber-braced stone quarry derrick crane with 2-vox hemp sling lifting
//    a dressed limestone ashlar block above stacked cut masonry slabs,
//    iron crowbar, sledgehammer & chisels (`terracotta_canyon`).
// ============================================================================
export function buildQuarryDerrickAndAshlarYard(ctx = {}) {
  const id = 'res_quarry_derrick_and_ashlar_yard';
  const mats = [
    'soil', 'sand', 'foliage', 'stone', 'ashlar', 'timber',
    'endgrain', 'thatch', 'iron', 'forged_metal', 'brass',
  ];
  const g = makeResGrid(100, 112, 80, mats);
  const P = makeResPalettes();
  const cx = 50;
  const cz = 40;

  // 1. Irregular terracotta-canyon quarry apron (96x76 vox = 2.88x2.28m)
  drawResGroundPad(g, cx, cz, 47.2, 37.2, P, {
    seed: 31,
    edgeRatio: 0.78,
    soilFn: P.terraSoil,
    soilDarkFn: P.terraDark,
    sandFn: P.limestoneDust,
    sandRatio: 0.45,
    grassFn: P.drySage,
    pebbleCol: P.redRock,
    pebbleCount: 14,
  });

  // 2. Weighted stone quarry derrick ballast plinth base (tucked cleanly onto apron)
  const mx = cx - 15;
  const mz = cz - 8;
  drawCylinderY(g, mx, 0, 11, mz, 11.8, P.redRockDark, 'stone');
  drawCylinderY(g, mx, 11, 15, mz, 10.2, P.granite, 'ashlar');
  boxSafe(g, mx - 5, 15, mz - 5, mx + 5, 18, mz + 5, P.ironDark, 'iron');
  boxSafe(g, mx - 4, 18, mz - 4, mx + 4, 21, mz + 4, P.brass, 'brass');

  // Vertical heavy braced oak king-mast rising to y = 104, brass swivel finial to y = 107 (3.24m)
  const mastTopY = 103;
  boxSafe(g, mx - 3, 18, mz - 3, mx + 3, mastTopY, mz + 3, P.oakXY, 'timber');
  // Iron mast banding collars
  for (const by of [28, 48, 68, 88, 100]) {
    boxSafe(g, mx - 4, by, mz - 4, mx + 4, by + 2, mz + 4, P.forged, 'forged_metal');
  }
  // Brass mast-head swivel gudgeon cap & finial pin (y = 103..107)
  boxSafe(g, mx - 4, mastTopY, mz - 4, mx + 4, mastTopY + 2, mz + 4, P.brass, 'brass');
  drawCylinderY(g, mx, mastTopY + 2, 107, mz, 2.0, P.brassBright, 'brass');

  // Twin thick raking stiff-leg backstay timber braces anchored inside terracotta apron
  const stays = [
    [mx - 17, mz - 12],
    [mx + 13, mz - 17],
  ];
  for (const [sx, sz] of stays) {
    boxSafe(g, sx - 5, 0, sz - 5, sx + 5, 12, sz + 5, P.redRock, 'stone');
    boxSafe(g, sx - 4, 12, sz - 4, sx + 4, 14, sz + 4, P.limestoneXZ, 'ashlar');
    boxSafe(g, sx - 3, 14, sz - 3, sx + 3, 17, sz + 3, P.iron, 'iron');
    drawBeam6(g, [sx, 16, sz], [mx, mastTopY - 2, mz], 2.0, 1.85, P.oakDark, 'timber');
    // Iron diagonal tension strap near top
    drawBeam6(g, [mx, mastTopY - 12, mz], [Math.round(lerp(mx, sx, 0.35)), mastTopY - 18, Math.round(lerp(mz, sz, 0.35))], 1.0, 1.0, P.forged, 'forged_metal');
  }

  // 3. Angled projecting oak jib boom climbing from lower mast collar to crown sheave
  const boomBase = [mx + 3, 25, mz + 2];
  const boomTip = [cx + 22, 92, cz + 10];
  drawBeam6(g, boomBase, boomTip, 2.3, 2.0, P.oakXY, 'timber');
  // Mid-boom iron collar band & steel topping-lift guy cable connecting mast apex to boom tip!
  const midBoom = [
    Math.round(lerp(boomBase[0], boomTip[0], 0.5)),
    Math.round(lerp(boomBase[1], boomTip[1], 0.5)),
    Math.round(lerp(boomBase[2], boomTip[2], 0.5)),
  ];
  boxSafe(g, midBoom[0] - 3, midBoom[1] - 3, midBoom[2] - 3, midBoom[0] + 3, midBoom[1] + 3, midBoom[2] + 3, P.iron, 'iron');
  drawBeam6(g, [mx, mastTopY, mz], boomTip, 1.0, 1.0, P.forged, 'forged_metal');
  // Crown pulley housing & gleaming brass sheave wheel at jib boom tip
  boxSafe(g, boomTip[0] - 3, boomTip[1] - 4, boomTip[2] - 3, boomTip[0] + 3, boomTip[1] + 3, boomTip[2] + 3, P.forged, 'forged_metal');
  drawCylinderZ(g, boomTip[0] + 1, boomTip[1] - 2, boomTip[2] - 4, boomTip[2] + 4, 2.8, P.brassBright, 'brass');
  // Pale endgrain cap on boom tip horn
  drawEndgrainDiscX(g, boomTip[0] + 3, boomTip[1], boomTip[2], 1.8, P);

  // 4. Geared hand-crank winch drum bolted onto mast (y = 32..46)
  const wx = mx + 6;
  const wz = mz + 6;
  boxSafe(g, mx + 2, 33, mz - 2, wx + 4, 43, wz + 2, P.ironDark, 'iron');
  drawCylinderX(g, mx + 3, wx + 3, 38, wz, 4.0, P.rope, 'thatch');
  drawCylinderX(g, wx + 3, wx + 5, 38, wz, 5.2, P.forged, 'forged_metal');
  // Bent iron crank arm & turned oak handle
  drawBeam6(g, [wx + 5, 38, wz], [wx + 5, 46, wz + 5], 1.0, 1.0, P.iron, 'iron');
  drawCylinderX(g, wx + 5, wx + 11, 46, wz + 5, 1.4, P.oakLight, 'timber');
  // 2-vox thick taut hemp hoist rope from winch drum up boom to crown pulley!
  drawBeam6(g, [wx, 42, wz], [boomTip[0], boomTip[1], boomTip[2]], 1.0, 1.0, P.rope, 'thatch');

  // 5. Vertical 2-vox hemp hoist cable dropping straight down from crown sheave
  //    to tackle block, forged hook & 4-leg 2-vox hemp sling cradling suspended block!
  const dropX = boomTip[0];
  const dropZ = boomTip[2];
  const blockY = 69;
  drawBeam6(g, [dropX, boomTip[1] - 3, dropZ], [dropX, blockY, dropZ], 1.0, 1.0, P.rope, 'thatch');
  // Iron/brass pulley tackle block & forged crane hook
  boxSafe(g, dropX - 3, blockY - 5, dropZ - 3, dropX + 3, blockY + 1, dropZ + 3, P.forged, 'forged_metal');
  drawCylinderZ(g, dropX, blockY - 2, dropZ - 4, dropZ + 4, 2.1, P.brassBright, 'brass');
  boxSafe(g, dropX - 2, blockY - 9, dropZ - 2, dropX + 2, blockY - 5, dropZ + 2, P.iron, 'iron');

  // Suspended dressed limestone ashlar block (y = 37..49) hovering clearly above stacked slabs!
  const blkY0 = 37;
  const blkY1 = 49;
  const blkRX = 9;
  const blkRZ = 7;
  // 4-leg 2-vox taut hemp sling straps from hook down to all 4 corners of ashlar block
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      drawBeam6(
        g,
        [dropX, blockY - 8, dropZ],
        [dropX + sx * blkRX, blkY1, dropZ + sz * blkRZ],
        0.95,
        0.95,
        P.rope,
        'thatch'
      );
    }
  }
  // Horizontal belly sling cradle bands encircling lifted limestone block
  boxSafe(g, dropX - blkRX - 1, blkY0 - 1, dropZ - blkRZ + 2, dropX + blkRX + 1, blkY0, dropZ - blkRZ + 4, P.ropeDark, 'thatch');
  boxSafe(g, dropX - blkRX - 1, blkY0 - 1, dropZ + blkRZ - 4, dropX + blkRX + 1, blkY0, dropZ + blkRZ - 2, P.ropeDark, 'thatch');
  for (const sz of [-blkRZ + 3, blkRZ - 3]) {
    boxSafe(g, dropX - blkRX - 1, blkY0 - 1, dropZ + sz - 1, dropX - blkRX, blkY1 + 1, dropZ + sz + 1, P.rope, 'thatch');
    boxSafe(g, dropX + blkRX, blkY0 - 1, dropZ + sz - 1, dropX + blkRX + 1, blkY1 + 1, dropZ + sz + 1, P.rope, 'thatch');
  }
  // Dressed warm buff limestone ashlar block with beveled top edge & chiseled faces
  boxSafe(g, dropX - blkRX, blkY0, dropZ - blkRZ, dropX + blkRX, blkY1, dropZ + blkRZ, P.limestoneXY, 'ashlar');
  boxSafe(g, dropX - blkRX + 1, blkY1, dropZ - blkRZ + 1, dropX + blkRX - 1, blkY1, dropZ + blkRZ - 1, P.limestoneXZ, 'ashlar');
  boxSafe(g, dropX - blkRX, blkY0, dropZ - blkRZ, dropX + blkRX, blkY0 + 1, dropZ + blkRZ, P.limestoneEdge, 'ashlar');

  // 6. Stacked cut masonry limestone ashlar slabs grounded below the lifted block
  const syX = dropX - 2;
  const syZ = dropZ;
  // Heavy oak dunnage skids grounded y = 0..2
  boxSafe(g, syX - 14, 0, syZ - 11, syX - 10, 2, syZ + 11, P.oakDark, 'timber');
  boxSafe(g, syX + 10, 0, syZ - 11, syX + 14, 2, syZ + 11, P.oakDark, 'timber');
  // Bottom tier twin dressed ashlar slabs (y = 3..13)
  boxSafe(g, syX - 16, 3, syZ - 12, syX - 1, 13, syZ + 12, P.limestoneXY, 'ashlar');
  boxSafe(g, syX + 1, 3, syZ - 12, syX + 16, 13, syZ + 12, P.limestoneZY, 'ashlar');
  // Upper staggered cut ashlar block + chiseled corner trim (y = 14..23)
  boxSafe(g, syX - 13, 14, syZ - 9, syX + 11, 23, syZ + 9, P.limestoneXZ, 'ashlar');
  boxSafe(g, syX - 13, 14, syZ - 9, syX + 11, 15, syZ + 9, P.limestoneEdge, 'ashlar');

  // 7. Quarry mason tools: leaning iron crowbar, sledgehammer & chisels on stone slab!
  // Low cut stone tool table at front-left
  const tbX = cx - 22;
  const tbZ = cz + 17;
  boxSafe(g, tbX - 9, 0, tbZ - 6, tbX + 9, 9, tbZ + 6, P.redRock, 'stone');
  boxSafe(g, tbX - 10, 10, tbZ - 7, tbX + 10, 12, tbZ + 7, P.limestoneXZ, 'ashlar');
  // Twin forged iron masonry chisels + brass butt collars resting on bench top
  drawCylinderX(g, tbX - 7, tbX - 1, 13, tbZ - 2, 1.0, P.iron, 'iron');
  boxSafe(g, tbX - 2, 12, tbZ - 3, tbX - 1, 14, tbZ - 1, P.brassBright, 'brass');
  drawCylinderX(g, tbX + 1, tbX + 7, 13, tbZ + 2, 1.0, P.steelBlade, 'iron');
  boxSafe(g, tbX + 6, 12, tbZ + 1, tbX + 7, 14, tbZ + 3, P.brass, 'brass');
  // Small wooden mason mallet beside chisels
  boxSafe(g, tbX - 5, 13, tbZ + 1, tbX, 17, tbZ + 5, P.oakLight, 'timber');
  drawCylinderZ(g, tbX - 2, 14, tbZ - 4, tbZ + 2, 1.0, P.oakDark, 'timber');

  // Forged-iron crowbar leaning solidly against derrick ballast plinth!
  drawBeam6(g, [mx - 12, 1, mz + 16], [mx - 6, 31, mz + 10], 1.05, 1.0, P.forged, 'forged_metal');
  boxSafe(g, mx - 13, 0, mz + 15, mx - 10, 2, mz + 18, P.cobbleDark, 'stone');
  drawBeam6(g, [mx - 6, 31, mz + 10], [mx - 5, 34, mz + 13], 1.0, 0.9, P.steelBlade, 'iron');

  // Heavy quarry sledgehammer propped diagonally against front of ashlar stack
  drawBeam6(g, [syX - 19, 1, syZ + 16], [syX - 14, 24, syZ + 11], 1.15, 1.05, P.oakLight, 'timber');
  boxSafe(g, syX - 22, 1, syZ + 14, syX - 16, 6, syZ + 19, P.forged, 'forged_metal');
  boxSafe(g, syX - 22, 2, syZ + 15, syX - 21, 5, syZ + 18, P.steelBright, 'iron');

  return finishRes(id, g, ctx, { forbidStaticWater: true });
}

// ============================================================================
// 3. res_charcoal_burner_kiln_mound (~2.64m x 1.92m x 2.64m, vs = 0.03m)
//    Dome-shaped earthen sod-and-clay woodland charcoal clamp mound with
//    recessed glowing amber draft vents (`emissive_rune`), stacked
//    split-endgrain oak cordwood billets, iron rake & bulging burlap charcoal
//    sacks (`whispering_forest`).
// ============================================================================
export function buildCharcoalBurnerKilnMound(ctx = {}) {
  const id = 'res_charcoal_burner_kiln_mound';
  const mats = [
    'soil', 'foliage', 'stone', 'ashlar', 'timber', 'endgrain',
    'thatch', 'fabric', 'iron', 'brass', 'emissive_rune',
  ];
  const g = makeResGrid(92, 68, 92, mats);
  const P = makeResPalettes();
  const cx = 46;
  const cz = 46;

  // 1. Wide mossy whispering-forest clearing & dark soot apron (88x88 vox = 2.64x2.64m)
  drawResGroundPad(g, cx, cz, 43.2, 43.2, P, {
    seed: 57,
    edgeRatio: 0.72,
    soilFn: P.soilDark,
    soilDarkFn: P.soilSoot,
    grassFn: P.pineGrass,
    pebbleCount: 12,
  });

  // 2. Broad hemispherical earthen sod-and-clay charcoal clamp dome (rear-left center)
  //    Plump rounded shoulders & coherent banded sod slabs (zero pixel confetti!)
  const kx = cx - 4;
  const kz = cz - 5;
  const baseR = 26.5;
  const domeH = 51;

  for (let y = 0; y <= domeH; y += 1) {
    const t = y / domeH;
    // Rounded woodland clamp silhouette (fuller shoulder curve than narrow cone)
    const r = baseR * Math.pow(Math.max(0, 1.0 - Math.pow(t, 2.25) * 0.90), 0.45);
    const ir = Math.ceil(r + 1.0);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const rib = 0.5 * Math.sin(ang * 8) * (1 - t);
        const d = Math.hypot(dx, dz);
        if (d > r + rib) continue;
        // Hollow interior flue core near upper crown so chimney glows deeply inside
        if (y >= 45 && d < 5.0) continue;

        const isOuter = d >= r + rib - 2.6;
        if (!isOuter && y > 4 && y < domeH - 4) {
          setSafe(g, kx + dx, y, kz + dz, P.soilClayDark, 'soil');
        } else {
          // Coherent overlapping turf-sod wedges instead of per-voxel confetti noise
          const isSootBase = y <= 7;
          const sector = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 10);
          const course = Math.floor(y / 6);
          const turfPatch = ((sector + course) % 3 !== 1) && y >= 13;
          const turfBand = y >= 22 && ((course + (sector & 1)) % 2 === 0);
          if (isSootBase) {
            setSafe(g, kx + dx, y, kz + dz, P.soilSoot, 'soil');
          } else if (turfPatch || turfBand) {
            setSafe(g, kx + dx, y, kz + dz, (course % 2 === 0) ? P.pineGrass : P.sodTurf, 'foliage');
          } else {
            setSafe(g, kx + dx, y, kz + dz, (y % 6 === 0) ? P.soilClayDark : P.soilClay, 'soil');
          }
        }
      }
    }
  }

  // Stone-curbed central clay chimney flue vent crowning mound apex (y = 50..63 -> 1.92m!)
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const vx = Math.round(kx + Math.cos(ang) * 6.4);
    const vz = Math.round(kz + Math.sin(ang) * 6.4);
    drawCylinderY(g, vx, 48, 61, vz, 2.2, i % 2 === 0 ? P.sootStone : P.graniteDark, 'ashlar');
  }
  drawCylinderY(g, kx, 52, 62, kz, 7.6, P.sootStone, 'ashlar');
  drawCylinderY(g, kx, 62, 63, kz, 7.0, P.graniteDark, 'stone');
  // Hollow throat cavity with recessed glowing amber heat core (`emissive_rune`)
  clearBoxSafe(g, kx - 4, 53, kz - 4, kx + 4, 64, kz + 4);
  drawCylinderY(g, kx, 52, 57, kz, 4.2, P.kilnCore, 'emissive_rune');
  drawCylinderY(g, kx, 57, 59, kz, 2.8, P.emberGlow, 'emissive_rune');

  // 3. Six recessed stone-hooded glowing amber draft vents around mound skirt
  const ventAngles = [0.22, 1.05, 1.95, 2.85, 3.85, 5.2];
  for (const ang of ventAngles) {
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    const vx = Math.round(kx + ux * (baseR - 1.5));
    const vz = Math.round(kz + uz * (baseR - 1.5));
    // Carve vent alcove 3 voxels deep into skirt
    clearBoxSafe(g, vx - 3, 2, vz - 3, vx + 3, 10, vz + 3);
    // Stone arch lintel & jamb framing surrounding each glowing draft vent
    drawCylinderY(g, vx, 0, 12, vz, 4.6, P.sootStone, 'stone');
    clearBoxSafe(g, vx - 2, 2, vz - 2, vx + 2, 9, vz + 2);
    // Push mouth open outward along radial normal
    const ox = Math.round(kx + ux * (baseR + 1.5));
    const oz = Math.round(kz + uz * (baseR + 1.5));
    clearBoxSafe(g, ox - 2, 2, oz - 2, ox + 2, 9, oz + 2);
    // Recessed glowing amber ember core deep inside vent (`3x3x4` -> survives LOD1!)
    const ex = Math.round(kx + ux * (baseR - 2.8));
    const ez = Math.round(kz + uz * (baseR - 2.8));
    boxSafe(g, ex - 2, 2, ez - 2, ex + 2, 8, ez + 2, P.emberGlow, 'emissive_rune');
    boxSafe(g, ex - 1, 3, ez - 1, ex + 1, 6, ez + 1, P.kilnCore, 'emissive_rune');
    // Grounded ash/soot floor sill inside mouth
    boxSafe(g, vx - 2, 0, vz - 2, ox + 1, 1, oz + 1, P.graniteDark, 'ashlar');
  }

  // 4. Stacked split-endgrain oak cordwood billets rick along rear-right perimeter
  const cordAngs = [-0.45, -0.78, -1.12];
  for (const ang of cordAngs) {
    const rx = Math.round(cx + Math.cos(ang) * 32);
    const rz = Math.round(cz + Math.sin(ang) * 32);
    const tx = -Math.sin(ang);
    const tz = Math.cos(ang);
    // Pair of braced timber holding stakes
    for (const s of [-1, 1]) {
      const sx = Math.round(rx + tx * s * 6);
      const sz = Math.round(rz + tz * s * 6);
      drawCylinderY(g, sx, 0, 22, sz, 1.5, P.oakDark, 'timber');
    }
    // 3 stacked rows of split cordwood logs showing crisp concentric endgrain!
    for (let row = 0; row < 3; row += 1) {
      for (let col = -1; col <= 1; col += 1) {
        if (row === 2 && Math.abs(col) > 0) continue;
        const lx = Math.round(rx + tx * col * 4.2);
        const lz = Math.round(rz + tz * col * 4.2);
        const ly = 3 + row * 5;
        drawCylinderZ(g, lx, ly, lz - 5, lz + 5, 2.2, row % 2 === 0 ? P.pineBark : P.oakXY, 'timber');
        drawEndgrainDiscZ(g, lx, ly, lz - 5, 2.0, P, { light: P.endOakLight, ring: P.endOakRing });
        drawEndgrainDiscZ(g, lx, ly, lz + 5, 2.0, P, { light: P.endOakLight, ring: P.endOakRing });
      }
    }
  }

  // 5. Timber inspection ladder seated snugly up the broader dome slope (+X, +Z flank)
  const ladBot = [kx + 27, 1, kz + 6];
  const ladTop = [kx + 18, 46, kz + 3];
  drawBeam6(g, [ladBot[0], ladBot[1], ladBot[2] - 4], [ladTop[0], ladTop[1], ladTop[2] - 4], 1.15, 1.05, P.oakLight, 'timber');
  drawBeam6(g, [ladBot[0], ladBot[1], ladBot[2] + 4], [ladTop[0], ladTop[1], ladTop[2] + 4], 1.15, 1.05, P.oakLight, 'timber');
  for (let i = 1; i <= 6; i += 1) {
    const t = i / 7;
    const ry = Math.round(lerp(ladBot[1], ladTop[1], t));
    const rx = Math.round(lerp(ladBot[0], ladTop[0], t));
    const rz = Math.round(lerp(ladBot[2], ladTop[2], t));
    drawBeam6(g, [rx, ry, rz - 4], [rx, ry, rz + 4], 0.9, 0.9, P.oakXY, 'timber');
  }

  // 6. Three bulging tied burlap charcoal sacks tucked cleanly onto front-right apron
  const sX = cx + 19;
  const sZ = cz + 18;
  drawBurlapSack(g, sX - 9, 1, sZ + 3, 5.2, 16, P, { colFn: P.burlap, open: true });
  drawBurlapSack(g, sX + 3, 1, sZ - 4, 5.4, 18, P, { colFn: P.burlapDark, open: false });
  drawBurlapSack(g, sX + 5, 1, sZ + 7, 4.8, 15, P, { colFn: P.burlapSoot, open: false });

  // 7. Long forged-iron charcoal drawing rake leaning solidly against cordwood mound edge
  const rkX = cx - 22;
  const rkZ = cz + 26;
  drawBeam6(g, [rkX, 1, rkZ + 6], [rkX + 8, 42, rkZ - 14], 1.05, 1.0, P.oakLight, 'timber');
  // Crossbar iron rake head + 4 sturdy tines grounded firmly at y = 0..5
  boxSafe(g, rkX - 6, 1, rkZ + 5, rkX + 6, 3, rkZ + 7, P.ironDark, 'iron');
  for (const ox of [-5, -2, 2, 5]) {
    boxSafe(g, rkX + ox, 0, rkZ + 5, rkX + ox + 1, 2, rkZ + 9, P.iron, 'iron');
  }

  // Dry empty timber ash scoop crate resting near front-left vent
  const bx = cx - 26;
  const bz = cz + 14;
  boxSafe(g, bx - 5, 0, bz - 4, bx + 5, 9, bz + 4, P.oakDark, 'timber');
  clearBoxSafe(g, bx - 3, 2, bz - 2, bx + 3, 10, bz + 2);
  boxSafe(g, bx - 5, 2, bz - 4, bx + 5, 3, bz + 4, P.ironDark, 'iron');
  boxSafe(g, bx - 5, 7, bz - 4, bx + 5, 8, bz + 4, P.ironDark, 'iron');

  return finishRes(id, g, ctx, { forbidStaticWater: true });
}

export const RESOURCE_A_BUILDERS = Object.freeze({
  res_timber_sawmill_log_cradle: buildTimberSawmillLogCradle,
  res_quarry_derrick_and_ashlar_yard: buildQuarryDerrickAndAshlarYard,
  res_charcoal_burner_kiln_mound: buildCharcoalBurnerKilnMound,
});
