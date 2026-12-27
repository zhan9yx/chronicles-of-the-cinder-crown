/**
 * @file src/content/packs/props_civic/guild_training_and_arena_props/arenaA.js
 * Shared pure-JS micro-voxel sculpting helpers, heraldic palettes, and first 3
 * grand colosseum, tournament & arena spectacle props (vs = 0.03m):
 *   1. arn_jousting_tilt_barrier_and_lances (108 x 72 x 40 -> 3.24 x 2.16 x 1.20m)
 *   2. arn_royal_tournament_viewing_box     (112 x 104 x 68 -> 3.36 x 3.12 x 2.04m)
 *   3. arn_gladiator_wheel_weapon_rack      (64 x 76 x 52 -> 1.92 x 2.28 x 1.56m)
 *
 * Pure JS, zero three imports, zero matte fallback, zero static fluids,
 * strictly 6-connected lances, pennants, chains & weapon rigs, grounded y === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ARENA_VS = 0.03;

export const CANONICAL_ARENA_MATERIALS = Object.freeze(new Set([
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
  'scale',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'ice',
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

export function hash2(x, z, seed = 59) {
  let h = (
    Math.imul(x | 0, 374761393)
    ^ Math.imul(z | 0, 668265263)
    ^ Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 83) {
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

export function makeArenaGrid(dimX, dimY, dimZ, materialKeys, voxelSizeMeters = ARENA_VS) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls <= 12 budget`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_ARENA_MATERIALS.has(key)) {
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
 * Shared heraldic & colosseum palette library.
 * All RGB channels stay <= 0xf0 (240) so vertex shading never overflows.
 */
export function makeArenaPalettes() {
  return {
    // Polychrome painted & carved timber
    oakXY: paint('timber', 0x764c2b, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 }),
    oakZY: paint('timber', 0x674124, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.08 }),
    oakXZ: paint('timber', 0x825733, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.08 }),
    oakLight: paint('timber', 0xa67846, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 }),
    oakDark: paint('timber', 0x422918, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    oakDarkZY: paint('timber', 0x382214, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.08 }),
    oakDarkXZ: paint('timber', 0x3c2516, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.08 }),
    charOakXY: paint('timber', 0x2d2320, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 }),
    charOakZY: paint('timber', 0x261d1a, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.09 }),
    charOakXZ: paint('timber', 0x342824, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.09 }),
    walnutXY: paint('timber', 0x523422, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.08 }),
    royalBlueWood: paint('timber', 0x1e4386, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.07 }),
    royalBlueWoodZY: paint('timber', 0x183770, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.07 }),
    ivoryWood: paint('timber', 0xdcd2ba, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.06 }),
    ivoryWoodXZ: paint('timber', 0xe2d8c2, { plane: 'xz', plankW: 4, plankLen: 14, variance: 0.05 }),
    ivoryTrim: paint('timber', 0xc9be9f, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.06 }),

    // Endgrain colors for turned wood caps & beams
    endLight: 0xd0a86f,
    endMid: 0xad814a,
    endRing: 0x7e562e,
    endPith: 0x56391f,
    endDarkLight: 0x624634,
    endDarkMid: 0x473124,
    endDarkRing: 0x312118,
    endDarkPith: 0x221610,

    // Arena sand, cream marble, basalt & dressed ashlar
    arenaSand: paint('plaster', 0xd6bd8c, { plane: 'xz', variance: 0.08 }),
    arenaSandWarm: paint('plaster', 0xc7a771, { plane: 'xz', variance: 0.09 }),
    arenaSandShade: paint('plaster', 0xb2905c, { plane: 'xz', variance: 0.09 }),
    marbleXY: paint('ashlar', 0xe0d8c8, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.05 }),
    marbleZY: paint('ashlar', 0xd5cbb8, { plane: 'zy', courseH: 5, blockW: 10, variance: 0.05 }),
    marbleXZ: paint('ashlar', 0xe4ddd0, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.05 }),
    marbleVein: paint('ashlar', 0xbeb5a2, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.07 }),
    ashlarWarmXY: paint('ashlar', 0xb8ac94, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    ashlarWarmXZ: paint('ashlar', 0xc4b89f, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.07 }),
    ashlarEdge: paint('ashlar', 0x908572, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 }),
    graniteXY: paint('ashlar', 0x6d7379, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    graniteXZ: paint('ashlar', 0x7c8287, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    basaltXY: paint('ashlar', 0x3b3f46, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.09 }),
    basaltZY: paint('ashlar', 0x32363d, { plane: 'zy', courseH: 4, blockW: 8, variance: 0.09 }),
    basaltXZ: paint('ashlar', 0x454a52, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.09 }),
    slateTrim: paint('ashlar', 0x4f5560, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.08 }),
    cobble: paint('ashlar', 0x7f796e, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.1 }),
    cobbleDark: paint('ashlar', 0x57524b, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.1 }),
    snowFrost: paint('plaster', 0xd8e2ea, { plane: 'xz', variance: 0.05 }),
    snowShade: paint('plaster', 0xb6c5d4, { plane: 'xy', variance: 0.06 }),

    // Metals (canonical keys: iron, forged_metal, brass)
    iron: paint('metal', 0x444b55, { variance: 0.07 }),
    ironDark: paint('metal', 0x2b3038, { variance: 0.07 }),
    steelBlade: paint('metal', 0xb4bfcc, { variance: 0.05 }),
    steelBright: paint('metal', 0xd0dae4, { variance: 0.04 }),
    steelEdge: paint('metal', 0x8692a1, { variance: 0.06 }),
    forged: paint('metal', 0x23262d, { variance: 0.07 }),
    forgedRim: paint('metal', 0x393e48, { variance: 0.06 }),
    forgedRust: paint('metal', 0x583e33, { variance: 0.08 }),
    brass: paint('metal', 0xd2a038, { variance: 0.06 }),
    brassBright: paint('metal', 0xe8c45e, { variance: 0.05 }),
    brassDark: paint('metal', 0x8e6420, { variance: 0.07 }),
    bronze: paint('metal', 0xb57c32, { variance: 0.07 }),
    bronzeBright: paint('metal', 0xd89f44, { variance: 0.06 }),
    bronzeDark: paint('metal', 0x6e481e, { variance: 0.08 }),
    verdigris: paint('metal', 0x477d6e, { variance: 0.08 }),
    copper: paint('metal', 0xc86b3a, { variance: 0.07 }),
    copperBright: paint('metal', 0xde8752, { variance: 0.06 }),

    // Fabrics, velvets, silks & bullion trim (RGB <= 0xf0)
    royalBlueVelvet: makeWeave(0x1f478e, 0x16346b, 5, 4),
    royalBlueBright: paint('silk', 0x2d5fb3, { variance: 0.06 }),
    crimsonVelvet: makeWeave(0x9c1e26, 0x76151c, 5, 4),
    crimsonDark: makeWeave(0x6c141a, 0x4d0d12, 4, 3),
    crimsonSlate: makeWeave(0x882c30, 0x622024, 5, 4),
    emeraldCloth: makeWeave(0x1f6b48, 0x164e34, 5, 4),
    indigoCloth: makeWeave(0x283668, 0x1c274c, 4, 3),
    navyCloth: makeWeave(0x1e2c52, 0x15203d, 4, 3),
    ivorySilk: makeWeave(0xe4dcc6, 0xcfc4a8, 5, 4),
    goldSilk: makeWeave(0xdfb13e, 0xbc8c22, 4, 3),
    goldBright: paint('silk', 0xecd066, { variance: 0.05 }),
    ropeCloth: makeWeave(0xb6955d, 0x8f7344, 3, 3),

    // Leather & royal fur trim (semantic key 'fur')
    leather: paint('plaster', 0x5c3822, { plane: 'xy', variance: 0.08 }),
    leatherDark: paint('plaster', 0x3b2214, { plane: 'xy', variance: 0.08 }),
    leatherTan: paint('plaster', 0x8c5b34, { plane: 'xy', variance: 0.08 }),
    ermineFur: paint('fur', 0xdcd7cc, { variance: 0.05 }),
    ermineSpot: paint('fur', 0x2a272a, { variance: 0.06 }),

    // Laurel leaves, boxwood & meadow turf
    laurel: (x, y, z) => {
      const h = hash3(x, y, z, 31);
      return h > 0.62 ? 0x3f7a32 : (h > 0.28 ? 0x2d6124 : 0x234c1c);
    },
    laurelBright: (x, y, z) => {
      const h = hash3(x, y, z, 47);
      return h > 0.55 ? 0x5c9640 : 0x3d7a30;
    },
    turf: (x, y, z) => {
      const h = hash2(x, z, 29);
      return h > 0.6 ? 0x568232 : (h > 0.25 ? 0x426926 : 0x33521d);
    },

    // Glowing amber victory brazier flames & ironthorn embers (`emissive_rune`, RGB <= 0xf0)
    amberFlame: (x, y, z) => {
      const h = (x * 7 + y * 13 + z * 11) % 7;
      if (h === 0) return 0xf0e482;
      if (h <= 2) return 0xf0b238;
      if (h <= 4) return 0xe87620;
      return 0xc63e16;
    },
    emberCore: (x, y, z) => {
      const h = (x * 5 + y * 11 + z * 17) % 6;
      if (h === 0) return 0xf0de76;
      if (h <= 2) return 0xf09428;
      if (h <= 4) return 0xd44618;
      return 0x9c2612;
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

export function drawCylinderY(g, cx, y0, y1, cz, r, colFn, matKey) {
  const ir = Math.ceil(r + 0.4);
  for (let y = Math.round(Math.min(y0, y1)); y <= Math.round(Math.max(y0, y1)); y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.14) {
          setSafe(g, cx + dx, y, cz + dz, colFn, matKey);
        }
      }
    }
  }
}

export function drawCylinderZ(g, cx, cy, z0, z1, r, colFn, matKey) {
  const ir = Math.ceil(r + 0.4);
  for (let z = Math.round(Math.min(z0, z1)); z <= Math.round(Math.max(z0, z1)); z += 1) {
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dy) <= r + 0.14) {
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

export function drawEndgrainDiscX(g, x, cy, cz, r, P, dark = false) {
  const light = dark ? P.endDarkLight : P.endLight;
  const mid = dark ? P.endDarkMid : P.endMid;
  const ring = dark ? P.endDarkRing : P.endRing;
  const pith = dark ? P.endDarkPith : P.endPith;
  const ir = Math.ceil(r + 0.5);
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d > r + 0.12) continue;
      let col = light;
      if (d < 0.9) col = pith;
      else if (Math.round(d) % 2 === 0 && d < r - 0.6) col = ring;
      else if (d >= r - 0.8) col = mid;
      setSafe(g, x, cy + dy, cz + dz, col, 'endgrain');
    }
  }
}

export function drawEndgrainDiscY(g, cx, y, cz, r, P, dark = false) {
  const light = dark ? P.endDarkLight : P.endLight;
  const mid = dark ? P.endDarkMid : P.endMid;
  const ring = dark ? P.endDarkRing : P.endRing;
  const pith = dark ? P.endDarkPith : P.endPith;
  const ir = Math.ceil(r + 0.5);
  for (let dx = -ir; dx <= ir; dx += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const d = Math.hypot(dx, dz);
      if (d > r + 0.12) continue;
      let col = light;
      if (d < 0.9) col = pith;
      else if (Math.round(d) % 2 === 0 && d < r - 0.6) col = ring;
      else if (d >= r - 0.8) col = mid;
      setSafe(g, cx + dx, y, cz + dz, col, 'endgrain');
    }
  }
}

export function drawEndgrainDiscZ(g, cx, cy, z, r, P, dark = false) {
  const light = dark ? P.endDarkLight : P.endLight;
  const mid = dark ? P.endDarkMid : P.endMid;
  const ring = dark ? P.endDarkRing : P.endRing;
  const pith = dark ? P.endDarkPith : P.endPith;
  const ir = Math.ceil(r + 0.5);
  for (let dx = -ir; dx <= ir; dx += 1) {
    for (let dy = -ir; dy <= ir; dy += 1) {
      const d = Math.hypot(dx, dy);
      if (d > r + 0.12) continue;
      let col = light;
      if (d < 0.9) col = pith;
      else if (Math.round(d) % 2 === 0 && d < r - 0.6) col = ring;
      else if (d >= r - 0.8) col = mid;
      setSafe(g, cx + dx, cy + dy, z, col, 'endgrain');
    }
  }
}

/**
 * Strictly 6-connected tapered beam with optional mid-span bow/sag.
 * Stamps a solid 2-vox cross-section for r >= 0.75 so chains, lances, spokes & blades survive LOD1.
 */
export function drawBeam6(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.6));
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
        if (r >= 0.72 && r < 1.25) {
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
            setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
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
 * Draw a solid 2-vox-thick waving swallowtail heraldic pennant extending along `dirX`.
 * Root edge attaches directly into the pole/lance at `x0`.
 */
export function drawPennantX(g, x0, yCenter, zCenter, length, halfH, dirX, P, mainFn, trimFn, mainMat = 'silk', trimMat = 'silk') {
  for (let i = 0; i <= length; i += 1) {
    const t = i / Math.max(1, length);
    const waveZ = Math.round(Math.sin(t * Math.PI * 2.1) * 1.45 * t);
    const dropY = Math.round(-t * 2.4);
    const localHalf = Math.max(1.2, halfH * (1 - t * 0.45));
    const px = x0 + dirX * i;
    const cy = yCenter + dropY;
    const cz = zCenter + waveZ;
    for (let dy = -Math.ceil(localHalf); dy <= Math.ceil(localHalf); dy += 1) {
      if (t > 0.72) {
        const notchDepth = (t - 0.72) / 0.28;
        if (Math.abs(dy) < notchDepth * localHalf * 0.72) continue;
      }
      const isTrim = Math.abs(dy) >= localHalf - 1 || i <= 1 || t > 0.92;
      const col = isTrim ? trimFn : mainFn;
      const mat = isTrim ? trimMat : mainMat;
      // 2-vox thick in Z so LOD1 pooling preserves waving pennants cleanly
      boxSafe(g, px, cy + dy, cz, px, cy + dy, cz + 1, col, mat);
    }
  }
}

/**
 * Draw a solid 2-vox-thick hanging rectangular banner with forked tail and gold border.
 */
export function drawHangingBanner(g, cx, topY, bottomY, zFace, halfW, P, bodyFn, trimFn, opts = {}) {
  const bodyMat = opts.bodyMat ?? 'fabric';
  const trimMat = opts.trimMat ?? 'silk';
  const dirZ = opts.dirZ ?? 1;
  const h = Math.max(1, topY - bottomY);
  const swallow = opts.swallow ?? 5;
  for (let y = topY; y >= bottomY; y -= 1) {
    const t = (topY - y) / h;
    const wave = Math.round(Math.sin(t * Math.PI * 1.5) * 0.9);
    const bz = zFace + wave * dirZ;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const adx = Math.abs(dx);
      if (swallow > 0 && y < bottomY + swallow) {
        const cut = (bottomY + swallow - y) / swallow;
        if (adx < cut * (halfW - 1)) continue;
      }
      const isEdge = adx >= halfW - 1 || y <= bottomY + 1 || y >= topY - 1;
      const isEmblem = opts.emblem && (
        (adx === 0 && Math.abs(t - 0.44) <= 0.22)
        || (adx <= 2 && Math.abs(t - 0.44) <= 0.08 && adx + Math.round(Math.abs(t - 0.44) * 20) <= 2)
      );
      const isFringe = y === bottomY && (adx % 2 === 0);
      const col = (isEdge || isEmblem || isFringe) ? trimFn : bodyFn;
      const mat = (isEdge || isEmblem || isFringe) ? trimMat : bodyMat;
      boxSafe(g, cx + dx, y, bz, cx + dx, y, bz + dirZ, col, mat);
    }
  }
}

/**
 * Draw a stepped 2-vox-thick grounded arena stone-and-sand base filling full [0..dimX-1, 0..dimZ-1]
 * so bounds match nominal dimensions tightly and `minY === 0` holds at LOD0 & LOD1.
 */
export function drawArenaFullPad(g, P, opts = {}) {
  const padH = opts.padH ?? 1;
  const mainFn = opts.mainFn ?? P.arenaSand;
  const mainMat = opts.mainMat ?? 'sand';
  const rimFn = opts.rimFn ?? P.ashlarWarmXZ;
  const rimMat = opts.rimMat ?? 'ashlar';
  const cornerFn = opts.cornerFn ?? P.cobbleDark;
  const cornerMat = opts.cornerMat ?? 'stone';
  const grass = opts.grass ?? false;
  const W = g.dimX;
  const D = g.dimZ;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const edgeX = Math.min(x, W - 1 - x);
      const edgeZ = Math.min(z, D - 1 - z);
      const dEdge = Math.min(edgeX, edgeZ);
      const isCorner = edgeX <= 4 && edgeZ <= 4;
      const isRim = dEdge <= 1;
      for (let y = 0; y <= padH; y += 1) {
        if (isCorner) {
          setSafe(g, x, y, z, cornerFn, cornerMat);
        } else if (isRim) {
          setSafe(g, x, y, z, rimFn, rimMat);
        } else {
          const wear = hash2(x, z, opts.seed ?? 37);
          const col = wear > 0.72 ? (opts.altFn ?? mainFn) : mainFn;
          setSafe(g, x, y, z, col, mainMat);
        }
      }
      if (grass && dEdge >= 2 && dEdge <= 4 && hash2(x, z, 97) > 0.86) {
        boxSafe(g, x, padH + 1, z, Math.min(W - 1, x + 1), padH + 1, Math.min(D - 1, z + 1), P.turf, 'foliage');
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

export function finishArena(id, g, ctx = {}, extra = {}) {
  const beforeCount = countOccupiedCells(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countOccupiedCells(g);
  const rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (beforeCount - afterCount))
  );
  const pruneStats = { before: beforeCount, after: afterCount, pruned: rawPruned };
  const resolvedCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };
  const handle = finish(id, g, resolvedCtx, {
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
    handle.object3D.userData.forbidStaticWater = true;
  }
  return handle;
}

// ============================================================================
// 1. arn_jousting_tilt_barrier_and_lances (108 x 72 x 40 -> 3.24 x 2.16 x 1.20m)
//    Polychrome royal-blue & ivory timber jousting tilt rail draped with
//    gold-fringed cloth beside a rack holding 4 striped jousting lances &
//    heraldic pennants (`kingdom_morningstar`).
// ============================================================================
export function buildJoustingTiltBarrierAndLances(ctx = {}) {
  const id = 'arn_jousting_tilt_barrier_and_lances';
  const mats = [
    'sand', 'stone', 'ashlar', 'foliage', 'timber',
    'iron', 'brass', 'fabric', 'silk', 'endgrain',
  ];
  const g = makeArenaGrid(108, 72, 40, mats);
  const P = makeArenaPalettes();

  // 1. Full grounded tournament list pad (108 x 40, y = 0..1)
  drawArenaFullPad(g, P, {
    padH: 1,
    mainFn: P.arenaSand,
    altFn: P.arenaSandWarm,
    rimFn: P.ashlarWarmXZ,
    cornerFn: P.cobbleDark,
    grass: true,
    seed: 21,
  });

  // Subtle hooved-sand rut tracks parallel to the tilt rail
  for (let x = 4; x < 104; x += 1) {
    for (const rz of [5, 6, 33, 34]) {
      if (hash2(x, rz, 41) > 0.32) {
        setSafe(g, x, 1, rz, P.arenaSandShade, 'sand');
      }
    }
  }

  // 2. Polychrome royal-blue & ivory timber jousting tilt barrier (x = 4..74, z = 16..23)
  const zMid = 19;
  const barrierPostXs = [6, 28, 50, 72];

  // Dressed ashlar plinth shoes and bottom oak sill beam
  for (const px of barrierPostXs) {
    boxSafe(g, px - 3, 2, zMid - 6, px + 3, 5, zMid + 7, P.marbleXY, 'ashlar');
    boxSafe(g, px - 4, 2, zMid - 7, px + 4, 3, zMid + 8, P.ashlarEdge, 'ashlar');
    // Brass base anchor plates & iron bolts
    boxSafe(g, px - 2, 6, zMid - 3, px + 2, 7, zMid + 4, P.brassDark, 'brass');
    setSafe(g, px - 2, 6, zMid - 4, P.iron, 'iron');
    setSafe(g, px + 2, 6, zMid - 4, P.iron, 'iron');
    setSafe(g, px - 2, 6, zMid + 5, P.iron, 'iron');
    setSafe(g, px + 2, 6, zMid + 5, P.iron, 'iron');
  }
  boxSafe(g, 4, 2, zMid - 3, 74, 6, zMid + 4, P.oakDark, 'timber');
  boxSafe(g, 4, 7, zMid - 3, 74, 9, zMid + 4, P.ivoryTrim, 'timber');

  // Three polychrome bays: crisp ivory timber panels so draped royal-blue & crimson swags pop at LOD0 & LOD1
  for (let b = 0; b < 3; b += 1) {
    const bx0 = barrierPostXs[b] + 2;
    const bx1 = barrierPostXs[b + 1] - 2;
    const bayMid = Math.round((bx0 + bx1) * 0.5);
    // Main panel wall (solid 6 vox thick in Z)
    for (let x = bx0; x <= bx1; x += 1) {
      const edgePanel = x <= bx0 + 1 || x >= bx1 - 1;
      const col = edgePanel ? P.royalBlueWood : P.ivoryWood;
      boxSafe(g, x, 10, zMid - 2, x, 38, zMid + 3, col, 'timber');
      if (x % 4 === 0 && !edgePanel) {
        boxSafe(g, x, 11, zMid - 3, x, 37, zMid - 3, P.ivoryTrim, 'timber');
        boxSafe(g, x, 11, zMid + 4, x, 37, zMid + 4, P.ivoryTrim, 'timber');
      }
    }
    // Lower and upper royal-blue wainscot cap rails with gilded trim
    boxSafe(g, bx0, 10, zMid - 3, bx1, 13, zMid + 4, P.royalBlueWood, 'timber');
    boxSafe(g, bx0, 35, zMid - 3, bx1, 38, zMid + 4, P.royalBlueWood, 'timber');
    // Brass corner diamond brackets
    for (const cx of [bx0 + 1, bx1 - 1]) {
      boxSafe(g, cx, 14, zMid + 4, cx + (cx === bx0 + 1 ? 1 : -1), 16, zMid + 4, P.brass, 'brass');
      boxSafe(g, cx, 32, zMid + 4, cx + (cx === bx0 + 1 ? 1 : -1), 34, zMid + 4, P.brass, 'brass');
      boxSafe(g, cx, 14, zMid - 3, cx + (cx === bx0 + 1 ? 1 : -1), 16, zMid - 3, P.brass, 'brass');
      boxSafe(g, cx, 32, zMid - 3, cx + (cx === bx0 + 1 ? 1 : -1), 34, zMid - 3, P.brass, 'brass');
    }

    // Draped gold-fringed royal-blue & crimson heraldic cloth swag (strictly 2-vox thick for LOD1!)
    const swagBody = b === 1 ? P.crimsonVelvet : P.royalBlueVelvet;
    const swagBottomBase = b === 1 ? 16 : 19;
    for (const dirZ of [-1, 1]) {
      const zInner = dirZ > 0 ? zMid + 4 : zMid - 3;
      const zOuter = zInner + dirZ;
      // Top cloth fold rolling over the cap rail
      boxSafe(g, bx0, 39, zMid - 4, bx1, 41, zMid + 5, swagBody, 'fabric');
      boxSafe(g, bx0, 42, zMid - 3, bx1, 42, zMid + 4, b === 1 ? P.goldSilk : P.ivorySilk, 'silk');
      for (let x = bx0; x <= bx1; x += 1) {
        const u = (x - bayMid) / Math.max(1, (bx1 - bx0) * 0.5);
        const sag = Math.round((1 - u * u) * 10);
        const yBot = swagBottomBase - Math.round(sag * 0.65);
        for (let y = 39; y >= yBot; y -= 1) {
          const isFringe = y <= yBot + 1 || (Math.abs(x - bayMid) <= 2 && y === yBot + 2);
          const isGoldBand = y === yBot + 3;
          const isEmblem = Math.abs(x - bayMid) <= 3 && y >= 26 && y <= 32
            && (Math.abs(x - bayMid) + Math.abs(y - 29) <= 3);
          const c = (isFringe || isGoldBand || isEmblem) ? P.goldSilk : swagBody;
          const m = (isFringe || isGoldBand || isEmblem) ? 'silk' : 'fabric';
          boxSafe(g, x, y, Math.min(zInner, zOuter), x, y, Math.max(zInner, zOuter), c, m);
        }
        // Hanging bullion tassels every 3 voxels (2-vox thick)
        if (x % 3 === 0) {
          boxSafe(g, x, Math.max(10, yBot - 2), Math.min(zInner, zOuter), x, yBot - 1, Math.max(zInner, zOuter), P.goldBright, 'silk');
        }
      }
    }
  }

  // Heavy top tilt cap rail with beveled oak & ivory coping
  boxSafe(g, 3, 39, zMid - 4, 75, 41, zMid + 5, P.ivoryWoodXZ, 'timber');
  boxSafe(g, 4, 42, zMid - 2, 74, 43, zMid + 3, P.oakLight, 'timber');
  drawEndgrainDiscX(g, 3, 41, zMid + 0.5, 2.2, P);

  // Carved square pilasters with royal-blue fluting & gilded brass acorn finials
  for (let i = 0; i < barrierPostXs.length; i += 1) {
    const px = barrierPostXs[i];
    boxSafe(g, px - 2, 6, zMid - 4, px + 2, 46, zMid + 5, P.royalBlueWood, 'timber');
    boxSafe(g, px - 3, 43, zMid - 5, px + 3, 46, zMid + 6, P.ivoryWood, 'timber');
    boxSafe(g, px - 2, 47, zMid - 3, px + 2, 48, zMid + 4, P.brassDark, 'brass');
    drawEllipsoid(g, px, 51, zMid + 0.5, 2.6, 3.2, 2.6, P.brassBright, 'brass');
    boxSafe(g, px - 1, 54, zMid, px + 1, 56, zMid + 1, P.brass, 'brass');
  }

  // Left tall standard flagpole with Morningstar heraldic swallowtail pennant (reaches y = 71)
  const spX = 6;
  drawCylinderY(g, spX, 46, 68, zMid + 0.5, 1.35, P.oakDark, 'timber');
  boxSafe(g, spX - 1, 58, zMid - 1, spX + 1, 59, zMid + 2, P.brass, 'brass');
  boxSafe(g, spX - 1, 67, zMid - 1, spX + 1, 68, zMid + 2, P.brass, 'brass');
  drawEllipsoid(g, spX, 70, zMid + 0.5, 1.8, 1.9, 1.8, P.brassBright, 'brass');
  drawPennantX(g, spX + 1, 62, zMid, 24, 5.2, 1, P, P.royalBlueVelvet, P.goldSilk, 'fabric', 'silk');

  // Leaning painted Morningstar kite shield resting against center bay front
  const shX = 39;
  for (let dy = 0; dy <= 18; dy += 1) {
    const t = dy / 18;
    const hw = Math.round(t < 0.55 ? lerp(1.5, 6.2, t / 0.55) : lerp(6.2, 5.4, (t - 0.55) / 0.45));
    const sy = 2 + dy;
    const sz = Math.round(lerp(30, 24, t));
    boxSafe(g, shX - hw, sy, sz - 1, shX + hw, sy, sz, P.oakXY, 'timber');
    for (let dx = -hw; dx <= hw; dx += 1) {
      const isRim = Math.abs(dx) === hw || dy === 0 || dy === 18;
      const isStar = Math.abs(dx) <= 1 && Math.abs(dy - 11) <= 4 || Math.abs(dy - 11) <= 1 && Math.abs(dx) <= 3;
      if (isRim) {
        setSafe(g, shX + dx, sy, sz + 1, P.iron, 'iron');
      } else if (isStar) {
        setSafe(g, shX + dx, sy, sz + 1, P.brassBright, 'brass');
      } else {
        setSafe(g, shX + dx, sy, sz + 1, P.royalBlueVelvet, 'fabric');
      }
    }
  }
  boxSafe(g, shX - 1, 12, 27, shX + 1, 14, 28, P.brassBright, 'brass');

  // Chalk/rosin oak keg on rear left side of barrier
  const kegX = 16;
  const kegZ = 10;
  for (let y = 2; y <= 14; y += 1) {
    const t = (y - 2) / 12;
    const r = 4.2 + 0.8 * Math.sin(t * Math.PI);
    drawCylinderY(g, kegX, y, y, kegZ, r, P.oakXY, 'timber');
    if (y === 4 || y === 12) {
      drawCylinderY(g, kegX, y, y, kegZ, r + 0.4, P.iron, 'iron');
    }
  }
  drawEndgrainDiscY(g, kegX, 14, kegZ, 3.8, P);

  // 3. Carved oak lance rack beside barrier (x = 76..103, z = 7..32)
  const rX0 = 78;
  const rX1 = 101;
  // Twin ashlar anchor blocks & heavy oak skids
  for (const rz of [10, 29]) {
    boxSafe(g, rX0 - 2, 2, rz - 3, rX1 + 2, 4, rz + 3, P.marbleXY, 'ashlar');
    boxSafe(g, rX0 - 1, 5, rz - 2, rX1 + 1, 8, rz + 2, P.oakDark, 'timber');
    drawEndgrainDiscX(g, rX0 - 1, 6.5, rz, 1.8, P);
    drawEndgrainDiscX(g, rX1 + 1, 6.5, rz, 1.8, P);
    // A-frame angled oak uprights meeting at top saddle rail
    drawBeam6(g, [rX0 + 2, 8, rz], [rX0 + 10, 38, rz], 1.6, 1.4, P.oakXY, 'timber');
    drawBeam6(g, [rX1 - 2, 8, rz], [rX1 - 10, 38, rz], 1.6, 1.4, P.oakXY, 'timber');
    // Iron reinforcement brackets
    boxSafe(g, rX0 + 8, 35, rz - 2, rX0 + 12, 38, rz + 2, P.iron, 'iron');
  }
  // Cross tie beams (low butt rest & upper notched lance cradle bar)
  boxSafe(g, rX0, 9, 8, rX0 + 5, 13, 31, P.oakXY, 'timber');
  boxSafe(g, rX1 - 6, 9, 8, rX1 - 1, 12, 31, P.oakDark, 'timber');
  boxSafe(g, rX0 + 8, 35, 8, rX0 + 13, 39, 31, P.oakXY, 'timber');
  boxSafe(g, rX0 + 8, 35, 8, rX0 + 13, 36, 31, P.brass, 'brass');
  boxSafe(g, rX1 - 13, 21, 9, rX1 - 8, 25, 30, P.oakXY, 'timber');
  // Coiled hemp tie-down rope beside lance rack base
  for (let i = 0; i < 18; i += 1) {
    const ang = (i / 18) * Math.PI * 2;
    const rx = 86 + Math.cos(ang) * 4.0;
    const rz = 33 + Math.sin(ang) * 3.0;
    boxSafe(g, rx, 2, rz, rx + 1, 3, rz + 1, P.ropeCloth, 'fabric');
  }

  // 4 full-length striped jousting lances fanned cleanly across rack so all 4 stripes, vamplates & pennants read clearly
  const lanceSpecs = [
    { z: 12, buttX: 98, tipX: 78, tipY: 63, cA: P.royalBlueWood, cB: P.ivoryWood, penA: P.royalBlueVelvet, penB: P.goldSilk, penDir: -1, penYFrac: 0.72 },
    { z: 17, buttX: 95, tipX: 84, tipY: 71, cA: P.crimsonVelvet, cB: P.goldSilk, penA: P.crimsonVelvet, penB: P.ivorySilk, penDir: 1, penYFrac: 0.84, matA: 'fabric', matB: 'silk' },
    { z: 22, buttX: 92, tipX: 92, tipY: 68, cA: P.emeraldCloth, cB: P.ivorySilk, penA: P.emeraldCloth, penB: P.goldSilk, penDir: 1, penYFrac: 0.76, matA: 'fabric', matB: 'silk' },
    { z: 27, buttX: 88, tipX: 100, tipY: 62, cA: P.navyCloth, cB: P.goldSilk, penA: P.royalBlueVelvet, penB: P.goldSilk, penDir: 1, penYFrac: 0.68, matA: 'fabric', matB: 'silk' },
  ];

  // Solid lower butt-cradle rail bridging all 4 staggered lance bases
  boxSafe(g, 85, 9, 9, 100, 12, 30, P.oakDark, 'timber');
  boxSafe(g, 79, 34, 9, 98, 37, 30, P.oakXY, 'timber');
  clearBoxSafe(g, 83, 35, 11, 95, 36, 28);

  for (let idx = 0; idx < lanceSpecs.length; idx += 1) {
    const L = lanceSpecs[idx];
    const butt = [L.buttX, 10, L.z];
    const tip = [L.tipX, L.tipY, L.z];
    const steps = 76;
    let prev = null;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const lx = lerp(butt[0], tip[0], t);
      const ly = lerp(butt[1], tip[1], t);
      const cur = [Math.round(lx), Math.round(ly), L.z];
      // Flared conical brass vamplate hand-guard at t = 0.24..0.33
      const r = t < 0.22 ? 1.55 : (t < 0.34 ? lerp(3.4, 1.45, (t - 0.22) / 0.12) : lerp(1.45, 0.72, (t - 0.34) / 0.66));
      let col;
      let mat;
      if (t < 0.05) {
        col = P.brassDark;
        mat = 'brass';
      } else if (t >= 0.22 && t <= 0.34) {
        col = t < 0.25 ? P.brassBright : P.brass;
        mat = 'brass';
      } else if (t >= 0.88) {
        col = t > 0.96 ? P.steelBright : P.steelBlade;
        mat = 'iron';
      } else {
        const stripe = Math.floor(t * 14) % 2 === 0;
        col = stripe ? L.cA : L.cB;
        mat = stripe ? (L.matA ?? 'timber') : (L.matB ?? 'timber');
      }
      if (prev) {
        let [px, py, pz] = prev;
        while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
          if (Math.abs(cur[0] - px) >= Math.abs(cur[1] - py)) px += Math.sign(cur[0] - px);
          else py += Math.sign(cur[1] - py);
          boxSafe(g, px, py, pz, px + 1, py, pz + 1, col, mat);
        }
      }
      if (t >= 0.22 && t <= 0.34) {
        const ir = Math.ceil(r);
        for (let dy = -ir; dy <= ir; dy += 1) {
          for (let dz = -ir; dz <= ir; dz += 1) {
            if (Math.hypot(dy, dz) <= r) {
              setSafe(g, cur[0], cur[1] + dy, cur[2] + dz, col, mat);
              setSafe(g, cur[0] + 1, cur[1] + dy, cur[2] + dz, col, mat);
            }
          }
        }
      } else {
        boxSafe(g, cur[0], cur[1], cur[2], cur[0] + 1, cur[1] + (t < 0.68 ? 1 : 0), cur[2] + 1, col, mat);
      }
      prev = cur;
    }
    // Blunted tournament coronel steel crown tip
    const tTip = [tip[0], Math.min(71, tip[1]), L.z];
    boxSafe(g, tTip[0] - 1, tTip[1] - 1, tTip[2] - 1, tTip[0] + 1, tTip[1], tTip[2] + 1, P.steelBright, 'iron');
    // Compact waving heraldic lance pennant staggered in Y & X so all 4 read individually
    const pAnchorX = Math.round(lerp(butt[0], tip[0], L.penYFrac));
    const pAnchorY = Math.round(lerp(butt[1], tip[1], L.penYFrac));
    drawPennantX(g, pAnchorX, pAnchorY, L.z, 8, 2.2, L.penDir, P, L.penA, L.penB, 'fabric', 'silk');
  }

  // Ground tie brace connecting barrier foot to lance rack so whole piece is 6-connected through pad + trim
  boxSafe(g, 73, 2, 16, 78, 3, 22, P.ashlarEdge, 'ashlar');

  return finishArena(id, g, ctx, {
    voxelSizeMeters: ARENA_VS,
    forbidStaticWater: true,
    polityId: 'kingdom_morningstar',
  });
}

// ============================================================================
// 2. arn_royal_tournament_viewing_box (112 x 104 x 68 -> 3.36 x 3.12 x 2.04m)
//    Elevated red-velvet & oak spectator grandstand dais crowned with a
//    scalloped crimson-and-gold tent canopy, carved heraldic balustrade,
//    twin gilded seats & pennant finials (`kingdom_morningstar`).
// ============================================================================
export function buildRoyalTournamentViewingBox(ctx = {}) {
  const id = 'arn_royal_tournament_viewing_box';
  const mats = [
    'ashlar', 'stone', 'timber', 'endgrain', 'brass',
    'iron', 'fabric', 'silk', 'fur', 'foliage',
  ];
  const g = makeArenaGrid(112, 104, 68, mats);
  const P = makeArenaPalettes();
  const cx = 56;

  // 1. Full cream-ashlar terrace plinth pad (112 x 68, y = 0..2)
  drawArenaFullPad(g, P, {
    padH: 2,
    mainFn: P.marbleXZ,
    mainMat: 'ashlar',
    altFn: P.marbleVein,
    rimFn: P.graniteXZ,
    rimMat: 'stone',
    cornerFn: P.basaltXZ,
    cornerMat: 'stone',
    seed: 33,
  });

  // 2. Elevated timber & crimson-velvet dais platform (x = 12..100, z = 14..60, y = 3..20)
  const dx0 = 12;
  const dx1 = 100;
  const dz0 = 14;
  const dz1 = 60;
  const deckY = 20;

  boxSafe(g, dx0, 3, dz0, dx1, 5, dz1, P.ashlarEdge, 'ashlar');
  boxSafe(g, dx0 + 1, 6, dz0 + 1, dx1 - 1, deckY - 1, dz1 - 1, P.oakDark, 'timber');
  boxSafe(g, dx0, deckY - 2, dz0, dx1, deckY, dz1, P.oakXZ, 'timber');

  // Draped crimson-velvet dais apron across front (+Z) and side faces with gold bullion border
  for (let x = dx0 + 1; x <= dx1 - 1; x += 1) {
    const fold = Math.sin((x - dx0) * 0.42) > 0.35 ? 1 : 0;
    for (let y = 5; y <= deckY - 1; y += 1) {
      const isTrim = y <= 7 || y === deckY - 1 || (Math.abs(x - cx) <= 22 && Math.abs(x - cx) >= 20);
      const col = isTrim ? P.goldSilk : P.crimsonVelvet;
      const mat = isTrim ? 'silk' : 'fabric';
      boxSafe(g, x, y, dz1, x, y, dz1 + fold, col, mat);
    }
    if (x % 3 === 0) {
      boxSafe(g, x, 3, dz1, x, 4, dz1 + 1, P.goldBright, 'silk');
    }
  }
  for (const sx of [dx0, dx1]) {
    const dir = sx === dx0 ? -1 : 1;
    for (let z = dz0 + 4; z <= dz1 - 2; z += 1) {
      const fold = Math.sin((z - dz0) * 0.42) > 0.35 ? dir : 0;
      for (let y = 6; y <= deckY - 1; y += 1) {
        const isTrim = y <= 7 || y === deckY - 1;
        boxSafe(g, sx, y, z, sx + fold, y, z, isTrim ? P.goldSilk : P.crimsonVelvet, isTrim ? 'silk' : 'fabric');
      }
    }
  }

  // Front central heraldic Morningstar shield plaque mounted on apron
  for (let dy = -6; dy <= 6; dy += 1) {
    const w = Math.max(1, 6 - Math.max(0, -dy - 1));
    const py = 12 + dy;
    boxSafe(g, cx - w, py, dz1 + 1, cx + w, py, dz1 + 2, P.brass, 'brass');
    if (w >= 3 && Math.abs(dy) <= 4) {
      boxSafe(g, cx - w + 1, py, dz1 + 2, cx + w - 1, py, dz1 + 2, P.royalBlueVelvet, 'fabric');
    }
  }
  boxSafe(g, cx - 1, 10, dz1 + 3, cx + 1, 14, dz1 + 3, P.brassBright, 'brass');
  boxSafe(g, cx - 3, 12, dz1 + 3, cx + 3, 12, dz1 + 3, P.brassBright, 'brass');

  // Rich crimson carpet & gold border covering dais deck top
  boxSafe(g, dx0 + 3, deckY + 1, dz0 + 3, dx1 - 3, deckY + 1, dz1 - 3, P.crimsonVelvet, 'fabric');
  boxSafe(g, dx0 + 5, deckY + 1, dz0 + 5, dx1 - 5, deckY + 1, dz1 - 5, P.goldSilk, 'silk');
  boxSafe(g, dx0 + 7, deckY + 1, dz0 + 7, dx1 - 7, deckY + 1, dz1 - 7, P.crimsonVelvet, 'fabric');

  // Welcoming stepped rear entry staircase (`-Z`, z = 2..14, x = 42..70)
  for (let st = 0; st < 5; st += 1) {
    const sz = 2 + st * 2;
    const sh = 5 + st * 3;
    boxSafe(g, 42, 3, sz, 70, sh, sz + 3, P.oakXY, 'timber');
    boxSafe(g, 46, sh, sz, 66, sh + 1, sz + 2, P.crimsonVelvet, 'fabric');
    boxSafe(g, 45, sh, sz, 45, sh + 1, sz + 2, P.goldSilk, 'silk');
    boxSafe(g, 67, sh, sz, 67, sh + 1, sz + 2, P.goldSilk, 'silk');
  }
  // Stair stringer cheeks, exposed turned endgrain caps & iron handrail brackets
  for (const sx of [40, 72]) {
    drawBeam6(g, [sx, 5, 3], [sx, 22, 14], 1.5, 1.5, P.oakDark, 'timber');
    drawBeam6(g, [sx, 14, 3], [sx, 31, 14], 1.2, 1.2, P.oakXY, 'timber');
    boxSafe(g, sx - 1, 3, 2, sx + 1, 15, 4, P.oakDark, 'timber');
    boxSafe(g, sx - 1, 15, 2, sx + 1, 17, 4, P.brass, 'brass');
    drawEndgrainDiscZ(g, sx, 7, 1, 1.6, P);
    setSafe(g, sx, 12, 6, P.iron, 'iron');
    setSafe(g, sx, 18, 10, P.iron, 'iron');
  }

  // Twin flanking emerald laurel boxwood urn planters on front-outer terrace corners
  for (const ux of [6, 105]) {
    const uz = 61;
    boxSafe(g, ux - 3, 3, uz - 3, ux + 3, 6, uz + 3, P.marbleXY, 'ashlar');
    boxSafe(g, ux - 4, 7, uz - 4, ux + 4, 11, uz + 4, P.bronze, 'brass');
    boxSafe(g, ux - 3, 10, uz - 3, ux + 3, 12, uz + 3, P.bronzeBright, 'brass');
    drawCylinderY(g, ux, 12, 16, uz, 1.4, P.oakDark, 'timber');
    drawEllipsoid(g, ux, 20, uz, 4.6, 5.2, 4.6, P.laurel, 'foliage');
    drawEllipsoid(g, ux, 23, uz, 3.2, 3.2, 3.2, P.laurelBright, 'foliage');
  }

  // 3. Six chamfered oak canopy columns (4 corners + 2 rear stair-flank posts)
  const colPositions = [
    [dx0 + 2, dz0 + 2],
    [dx1 - 2, dz0 + 2],
    [dx0 + 2, dz1 - 2],
    [dx1 - 2, dz1 - 2],
    [40, dz0 + 2],
    [72, dz0 + 2],
  ];
  for (const [px, pz] of colPositions) {
    boxSafe(g, px - 3, deckY + 1, pz - 3, px + 3, deckY + 5, pz + 3, P.graniteXY, 'stone');
    boxSafe(g, px - 2, deckY + 6, pz - 2, px + 2, 68, pz + 2, P.oakXY, 'timber');
    // Brass collars & iron strapwork
    boxSafe(g, px - 3, deckY + 6, pz - 3, px + 3, deckY + 7, pz + 3, P.brass, 'brass');
    boxSafe(g, px - 3, 46, pz - 3, px + 3, 48, pz + 3, P.brassDark, 'brass');
    boxSafe(g, px - 3, 64, pz - 3, px + 3, 67, pz + 3, P.brass, 'brass');
    boxSafe(g, px - 2, 29, pz - 2, px + 2, 30, pz + 2, P.iron, 'iron');
    // Turned timber beam ends protruding at eaves
    if (pz === dz1 - 2) {
      drawEndgrainDiscZ(g, px, 67, dz1 + 3, 2.0, P);
    }
  }

  // Diagonal carved knee braces tying columns into the canopy ring beam
  for (const sx of [dx0 + 2, dx1 - 2]) {
    const dirX = sx < cx ? 1 : -1;
    drawBeam6(g, [sx, 54, dz1 - 2], [sx + dirX * 11, 66, dz1 - 2], 1.4, 1.3, P.oakDark, 'timber');
    drawBeam6(g, [sx, 54, dz0 + 2], [sx + dirX * 11, 66, dz0 + 2], 1.4, 1.3, P.oakDark, 'timber');
    drawBeam6(g, [sx, 54, dz1 - 2], [sx, 66, dz1 - 13], 1.4, 1.3, P.oakDark, 'timber');
    drawBeam6(g, [sx, 54, dz0 + 2], [sx, 66, dz0 + 13], 1.4, 1.3, P.oakDark, 'timber');
  }

  // 4. Carved heraldic balustrade around front, left, right, and rear wings (y = 21..37)
  const railY = 36;
  // Front balustrade
  boxSafe(g, dx0 + 4, deckY + 2, dz1 - 3, dx1 - 4, deckY + 4, dz1 - 1, P.oakDark, 'timber');
  boxSafe(g, dx0 + 4, railY, dz1 - 4, dx1 - 4, railY + 2, dz1, P.oakXY, 'timber');
  for (let bx = dx0 + 7; bx <= dx1 - 7; bx += 5) {
    boxSafe(g, bx - 1, deckY + 4, dz1 - 3, bx + 1, railY, dz1 - 1, P.oakXY, 'timber');
    boxSafe(g, bx - 1, deckY + 9, dz1 - 3, bx + 1, deckY + 11, dz1 - 1, P.brassDark, 'brass');
  }
  // Plush crimson velvet bolster drape over front viewing rail
  boxSafe(g, dx0 + 10, railY + 2, dz1 - 4, dx1 - 10, railY + 4, dz1 + 1, P.crimsonVelvet, 'fabric');
  boxSafe(g, dx0 + 10, railY + 2, dz1 + 1, dx1 - 10, railY + 3, dz1 + 1, P.goldSilk, 'silk');
  // Left & Right balustrades
  for (const sx of [dx0 + 2, dx1 - 2]) {
    boxSafe(g, sx - 1, deckY + 2, dz0 + 4, sx + 1, deckY + 4, dz1 - 4, P.oakDark, 'timber');
    boxSafe(g, sx - 2, railY, dz0 + 4, sx + 2, railY + 2, dz1 - 4, P.oakZY, 'timber');
    for (let bz = dz0 + 8; bz <= dz1 - 8; bz += 5) {
      boxSafe(g, sx - 1, deckY + 4, bz - 1, sx + 1, railY, bz + 1, P.oakZY, 'timber');
      boxSafe(g, sx - 1, deckY + 9, bz - 1, sx + 1, deckY + 11, bz + 1, P.brassDark, 'brass');
    }
  }
  // Rear wings beside entry stairway
  for (const [rx0, rx1] of [[dx0 + 4, 38], [74, dx1 - 4]]) {
    boxSafe(g, rx0, deckY + 2, dz0 + 1, rx1, deckY + 4, dz0 + 3, P.oakDark, 'timber');
    boxSafe(g, rx0, railY, dz0, rx1, railY + 2, dz0 + 4, P.oakXY, 'timber');
    for (let bx = rx0 + 4; bx <= rx1 - 4; bx += 5) {
      boxSafe(g, bx - 1, deckY + 4, dz0 + 1, bx + 1, railY, dz0 + 3, P.oakXY, 'timber');
    }
  }

  // 5. Twin gilded royal armchairs + carved side table facing +Z
  for (const chX of [36, 76]) {
    const chZ = 34;
    // Four gilded cabriole legs
    for (const lx of [chX - 7, chX + 7]) {
      for (const lz of [chZ - 6, chZ + 6]) {
        boxSafe(g, lx - 1, deckY + 1, lz - 1, lx + 1, deckY + 9, lz + 1, P.brassDark, 'brass');
        boxSafe(g, lx - 2, deckY + 1, lz - 2, lx + 2, deckY + 2, lz + 2, P.brassBright, 'brass');
      }
    }
    // Frame & crimson velvet seat cushion
    boxSafe(g, chX - 8, deckY + 8, chZ - 7, chX + 8, deckY + 10, chZ + 7, P.brass, 'brass');
    boxSafe(g, chX - 7, deckY + 11, chZ - 6, chX + 7, deckY + 14, chZ + 6, P.crimsonVelvet, 'fabric');
    boxSafe(g, chX - 7, deckY + 11, chZ + 6, chX + 7, deckY + 12, chZ + 6, P.goldSilk, 'silk');
    // Curved gilded armrests
    for (const ax of [chX - 8, chX + 8]) {
      boxSafe(g, ax - 1, deckY + 10, chZ - 6, ax + 1, deckY + 18, chZ - 4, P.brass, 'brass');
      boxSafe(g, ax - 1, deckY + 10, chZ + 4, ax + 1, deckY + 17, chZ + 6, P.brass, 'brass');
      boxSafe(g, ax - 1, deckY + 17, chZ - 6, ax + 1, deckY + 19, chZ + 6, P.brassBright, 'brass');
    }
    // Tall arched high-back throne crest with ermine fur drape
    for (let y = 0; y <= 24; y += 1) {
      const archW = y > 18 ? Math.round(lerp(8, 3, (y - 18) / 6)) : 8;
      boxSafe(g, chX - archW, deckY + 10 + y, chZ - 8, chX + archW, deckY + 10 + y, chZ - 6, P.brass, 'brass');
      if (archW >= 3 && y >= 2 && y <= 21) {
        boxSafe(g, chX - archW + 2, deckY + 10 + y, chZ - 5, chX + archW - 2, deckY + 10 + y, chZ - 5, P.crimsonVelvet, 'fabric');
      }
    }
    // Plush arched crimson velvet backrest with royal ermine shoulder collar (zero eye-like dots!)
    boxSafe(g, chX - 7, deckY + 28, chZ - 9, chX + 7, deckY + 31, chZ - 5, P.ermineFur, 'fur');
    boxSafe(g, chX - 8, deckY + 24, chZ - 8, chX - 6, deckY + 29, chZ - 5, P.ermineFur, 'fur');
    boxSafe(g, chX + 6, deckY + 24, chZ - 8, chX + 8, deckY + 29, chZ - 5, P.ermineFur, 'fur');
    // Gold bullion hem trim framing the crimson seat back below the ermine mantle
    boxSafe(g, chX - 6, deckY + 27, chZ - 5, chX + 6, deckY + 27, chZ - 5, P.goldSilk, 'silk');
    // Subtle lower-edge ermine tail tips (symmetric fringe, never eye dots)
    for (const ex of [-5, -1, 3, 6]) {
      setSafe(g, chX + ex, deckY + 29, chZ - 9, P.ermineSpot, 'fur');
    }
    // Gilded sunburst finial crowning backrest
    drawEllipsoid(g, chX, deckY + 37, chZ - 7, 2.2, 2.4, 2.0, P.brassBright, 'brass');
  }

  // Central carved side table (elevated slightly so goblet & scroll peek above front bolster rail)
  boxSafe(g, cx - 5, deckY + 1, 32, cx + 5, deckY + 3, 40, P.oakDark, 'timber');
  boxSafe(g, cx - 2, deckY + 4, 34, cx + 2, deckY + 16, 38, P.brassDark, 'brass');
  boxSafe(g, cx - 7, deckY + 17, 30, cx + 7, deckY + 18, 42, P.oakXZ, 'timber');
  boxSafe(g, cx - 6, deckY + 18, 31, cx + 6, deckY + 18, 41, P.ivorySilk, 'silk');
  // Golden wine goblet
  boxSafe(g, cx - 3, deckY + 19, 35, cx - 2, deckY + 22, 36, P.brassBright, 'brass');
  boxSafe(g, cx - 4, deckY + 23, 34, cx - 1, deckY + 25, 37, P.brassBright, 'brass');
  // Rolled royal tournament scroll
  boxSafe(g, cx + 1, deckY + 19, 33, cx + 5, deckY + 20, 38, P.ivorySilk, 'silk');
  setSafe(g, cx + 3, deckY + 20, 35, P.crimsonVelvet, 'fabric');

  // 6. Sweeping scalloped crimson-and-gold tent canopy (y = 64..96)
  const rx0 = 6;
  const rx1 = 105;
  const rz0 = 8;
  const rz1 = 64;
  const rMidZ = Math.round((rz0 + rz1) * 0.5);

  // Timber eaves ring beam
  boxSafe(g, dx0, 65, dz0, dx1, 68, dz1, P.oakDark, 'timber');
  clearBoxSafe(g, dx0 + 4, 65, dz0 + 4, dx1 - 4, 68, dz1 - 4);

  // Concave curved hip pavilion roof shell with true radial royal tent gores radiating from central spire
  for (let y = 68; y <= 94; y += 1) {
    const t = (y - 68) / 26;
    const curve = Math.pow(1 - t, 0.72);
    const halfX = Math.max(4, Math.round(curve * 49));
    const halfZ = Math.max(4, Math.round(curve * 28));
    for (let z = rMidZ - halfZ; z <= rMidZ + halfZ; z += 1) {
      for (let x = cx - halfX; x <= cx + halfX; x += 1) {
        const edgeX = Math.min(x - (cx - halfX), (cx + halfX) - x);
        const edgeZ = Math.min(z - (rMidZ - halfZ), (rMidZ + halfZ) - z);
        if (y < 93 && edgeX > 2 && edgeZ > 2) continue; // hollow underside keeps weight clean
        const nx = (x - cx) / Math.max(1, halfX);
        const nz = (z - rMidZ) / Math.max(1, halfZ);
        const onZSlope = Math.abs(nz) >= Math.abs(nx);
        // Project gore stripes symmetrically outward from the apex along each roof face
        const goreCoord = onZSlope ? nx : nz;
        const goreCount = onZSlope ? 6 : 4;
        const goreIdx = Math.floor((goreCoord + 1) * 0.5 * goreCount);
        const isGoldStripe = (goreIdx & 1) === 1;
        const isHipRidge = Math.abs(Math.abs(nx) - Math.abs(nz)) < 0.08 && y < 92;
        const col = isHipRidge ? P.goldBright : (isGoldStripe ? P.goldSilk : P.crimsonVelvet);
        const mat = (isHipRidge || isGoldStripe) ? 'silk' : 'fabric';
        setSafe(g, x, y, z, col, mat);
      }
    }
  }

  // Scalloped hanging valance flaps around all 4 canopy eaves + golden tassels (2-vox thick!)
  for (let x = rx0; x <= rx1; x += 1) {
    const scallop = Math.round(Math.abs(Math.sin((x - rx0) * 0.34)) * 5);
    const yBot = 62 + scallop;
    const isGold = Math.floor(((x - rx0) / Math.max(1, rx1 - rx0)) * 6) % 2 === 1;
    for (const zEave of [rz0, rz1 - 1]) {
      boxSafe(g, x, yBot, zEave, x, 68, zEave + 1, isGold ? P.goldSilk : P.crimsonVelvet, isGold ? 'silk' : 'fabric');
      boxSafe(g, x, yBot, zEave, x, yBot + 1, zEave + 1, P.goldBright, 'silk');
      if (scallop === 0) {
        boxSafe(g, x, yBot - 2, zEave, x, yBot - 1, zEave + 1, P.goldBright, 'silk');
      }
    }
  }
  for (let z = rz0; z <= rz1; z += 1) {
    const scallop = Math.round(Math.abs(Math.sin((z - rz0) * 0.36)) * 5);
    const yBot = 62 + scallop;
    const isGold = Math.floor(((z - rz0) / Math.max(1, rz1 - rz0)) * 4) % 2 === 1;
    for (const xEave of [rx0, rx1 - 1]) {
      boxSafe(g, xEave, yBot, z, xEave + 1, 68, z, isGold ? P.goldSilk : P.crimsonVelvet, isGold ? 'silk' : 'fabric');
      boxSafe(g, xEave, yBot, z, xEave + 1, yBot + 1, z, P.goldBright, 'silk');
    }
  }

  // Bridge eaves valance cleanly into main column ring beam
  boxSafe(g, rx0 + 1, 67, rz0 + 1, rx1 - 1, 68, rz1 - 1, P.oakDark, 'timber');
  clearBoxSafe(g, dx0 + 4, 67, dz0 + 4, dx1 - 4, 67, dz1 - 4);

  // Exposed turned endgrain rafter tails protruding visibly along side canopy beams & front balustrade corners
  for (const rzTail of [dz0 + 2, dz1 - 2]) {
    drawEndgrainDiscX(g, rx0 - 1, 66, rzTail, 1.8, P);
    drawEndgrainDiscX(g, rx1 + 1, 66, rzTail, 1.8, P);
  }
  drawEndgrainDiscZ(g, dx0 + 2, 37, dz1 + 1, 1.8, P);
  drawEndgrainDiscZ(g, dx1 - 2, 37, dz1 + 1, 1.8, P);

  // 7. Central royal gilded spire + pennant reaching y = 103 & 4 corner finial pennants
  drawCylinderY(g, cx, 93, 100, rMidZ, 1.5, P.brass, 'brass');
  drawEllipsoid(g, cx, 96, rMidZ, 3.0, 2.2, 3.0, P.brassBright, 'brass');
  boxSafe(g, cx - 1, 101, rMidZ - 1, cx + 1, 103, rMidZ + 1, P.brassBright, 'brass');
  drawPennantX(g, cx + 1, 99, rMidZ, 22, 3.8, 1, P, P.royalBlueVelvet, P.goldSilk, 'fabric', 'silk');

  for (const [fx, fz, dirX] of [[rx0 + 2, rz1 - 2, 1], [rx1 - 2, rz1 - 2, -1], [rx0 + 2, rz0 + 2, 1], [rx1 - 2, rz0 + 2, -1]]) {
    drawCylinderY(g, fx, 68, 79, fz, 1.2, P.brassDark, 'brass');
    drawEllipsoid(g, fx, 80, fz, 2.0, 2.2, 2.0, P.brassBright, 'brass');
    drawPennantX(g, fx, 75, fz, 12, 2.6, dirX, P, P.crimsonVelvet, P.goldSilk, 'fabric', 'silk');
  }

  return finishArena(id, g, ctx, {
    voxelSizeMeters: ARENA_VS,
    forbidStaticWater: true,
    polityId: 'kingdom_morningstar',
  });
}

// ============================================================================
// 3. arn_gladiator_wheel_weapon_rack (64 x 76 x 52 -> 1.92 x 2.28 x 1.56m)
//    Iron-banded spoked oak arena arsenal rack bristling with radial
//    broadswords, curved battle-axes, studded round bucklers, steel trident &
//    coiled chains (`commonwealth_copperanvil`).
// ============================================================================
export function buildGladiatorWheelWeaponRack(ctx = {}) {
  const id = 'arn_gladiator_wheel_weapon_rack';
  const mats = [
    'ashlar', 'stone', 'sand', 'timber', 'endgrain',
    'iron', 'forged_metal', 'brass', 'fabric', 'fur',
  ];
  const g = makeArenaGrid(64, 76, 52, mats);
  const P = makeArenaPalettes();
  const cx = 32;
  const cz = 26;

  // 1. Grounded sandstone & basalt arena arsenal plinth (64 x 52, y = 0..2)
  drawArenaFullPad(g, P, {
    padH: 2,
    mainFn: P.arenaSandWarm,
    mainMat: 'sand',
    altFn: P.arenaSand,
    rimFn: P.ashlarWarmXZ,
    rimMat: 'ashlar',
    cornerFn: P.basaltXZ,
    cornerMat: 'stone',
    seed: 51,
  });

  // Elevated octagonal ashlar anchor pedestal beneath central wheel spindle
  for (let y = 3; y <= 6; y += 1) {
    drawCylinderY(g, cx, y, y, cz, y < 5 ? 16 : 13, P.graniteXY, 'stone');
  }
  drawCylinderY(g, cx, 7, 9, cz, 9.5, P.basaltXY, 'stone');

  // Four stout chamfered corner iron-capped bollards + heavy coiled arena chains
  const bollards = [[9, 9], [54, 9], [9, 42], [54, 42]];
  for (const [bx, bz] of bollards) {
    boxSafe(g, bx - 2, 3, bz - 2, bx + 2, 11, bz + 2, P.basaltXY, 'stone');
    boxSafe(g, bx - 2, 10, bz - 2, bx + 2, 12, bz + 2, P.forged, 'forged_metal');
    boxSafe(g, bx - 1, 13, bz - 1, bx + 1, 14, bz + 1, P.copper, 'brass');
  }
  // Catenary iron chains linking bollards to central stone plinth ring (2-vox thick!)
  for (const [bx, bz] of bollards) {
    const dirX = Math.sign(cx - bx);
    const dirZ = Math.sign(cz - bz);
    drawBeam6(g, [bx + dirX * 2, 10, bz + dirZ * 2], [cx - dirX * 11, 8, cz - dirZ * 10], 0.9, 0.9, P.forged, 'forged_metal', { bendY: -4.5 });
  }
  // Heavy coiled forged-iron chain heap resting front-right on plinth
  for (let layer = 0; layer < 2; layer += 1) {
    for (let i = 0; i < 16; i += 1) {
      const ang = (i / 16) * Math.PI * 2;
      const rx = 44 + Math.cos(ang) * (4.2 - layer * 1.1);
      const rz = 36 + Math.sin(ang) * (3.6 - layer * 1.0);
      boxSafe(g, rx, 3 + layer * 2, rz, rx + 1, 4 + layer * 2, rz + 1, i % 2 === 0 ? P.forged : P.forgedRim, 'forged_metal');
    }
  }

  // 2. Central forged-iron & oak spindle mast + 4 splayed A-frame trestle struts
  drawCylinderY(g, cx, 9, 64, cz, 4.4, P.oakXY, 'timber');
  for (const hy of [14, 34, 56, 62]) {
    drawCylinderY(g, cx, hy, hy + 2, cz, 4.9, P.forged, 'forged_metal');
    for (let k = 0; k < 4; k += 1) {
      const ang = k * Math.PI * 0.5;
      setSafe(g, cx + Math.round(Math.cos(ang) * 5), hy + 1, cz + Math.round(Math.sin(ang) * 5), P.copperBright, 'brass');
    }
  }
  // Diagonal oak braces into plinth
  for (let k = 0; k < 4; k += 1) {
    const ang = k * Math.PI * 0.5 + Math.PI * 0.25;
    drawBeam6(
      g,
      [cx + Math.cos(ang) * 12, 6, cz + Math.sin(ang) * 12],
      [cx + Math.cos(ang) * 4, 24, cz + Math.sin(ang) * 4],
      1.6,
      1.4,
      P.oakDark,
      'timber'
    );
  }

  // Helper to stamp a horizontal iron-banded spoked oak wheel
  function buildSpokedWheel(yBase, outerR, spokeCount, thickness = 4) {
    const innerR = outerR - 4.0;
    const ir = Math.ceil(outerR + 2);
    for (let y = yBase; y < yBase + thickness; y += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d >= innerR && d <= outerR) {
            setSafe(g, cx + dx, y, cz + dz, P.oakXZ, 'timber');
          } else if (d > outerR && d <= outerR + 1.35) {
            setSafe(g, cx + dx, y, cz + dz, P.forged, 'forged_metal');
            if ((Math.round(Math.atan2(dz, dx) * 6 + 20) % 2 === 0) && y === yBase + 1) {
              setSafe(g, cx + dx, y, cz + dz, P.copperBright, 'brass');
            }
          }
        }
      }
    }
    // Hub collar & radial 6-connected spokes
    drawCylinderY(g, cx, yBase - 1, yBase + thickness, cz, 6.2, P.oakDark, 'timber');
    drawCylinderY(g, cx, yBase + 1, yBase + thickness - 1, cz, 6.6, P.copper, 'brass');
    for (let i = 0; i < spokeCount; i += 1) {
      const ang = (i / spokeCount) * Math.PI * 2;
      drawBeam6(
        g,
        [cx + Math.cos(ang) * 5, yBase + 1, cz + Math.sin(ang) * 5],
        [cx + Math.cos(ang) * (outerR - 1), yBase + 1, cz + Math.sin(ang) * (outerR - 1)],
        1.5,
        1.3,
        P.oakLight,
        'timber'
      );
      // Forged iron rim hook protruding outward at spoke tip
      const hx = cx + Math.cos(ang) * (outerR + 2.2);
      const hz = cz + Math.sin(ang) * (outerR + 2.2);
      boxSafe(g, hx - 1, yBase, hz - 1, hx + 1, yBase + thickness - 1, hz + 1, P.forgedRim, 'forged_metal');
    }
  }

  // Lower tier: heavy 8-spoke oak shield & spear wheel (y = 22..25, r = 20)
  buildSpokedWheel(22, 20, 8, 4);
  // Upper tier: forged-iron 6-spoke broadsword & battle-axe wheel (y = 44..47, r = 15)
  buildSpokedWheel(44, 15, 6, 4);

  // 3. Studded round bucklers hanging around lower wheel rim (4 cardinal + 2 diagonal)
  const bucklerAngles = [0.2, 1.35, 2.55, 3.65, 4.9];
  for (let i = 0; i < bucklerAngles.length; i += 1) {
    const ang = bucklerAngles[i];
    const bx = Math.round(cx + Math.cos(ang) * 23);
    const bz = Math.round(cz + Math.sin(ang) * 22);
    const nx = Math.cos(ang);
    const nz = Math.sin(ang);
    const tx = -nz;
    const tz = nx;
    const by = 22;
    const sr = 6.2;
    for (let u = -7; u <= 7; u += 1) {
      for (let v = -7; v <= 7; v += 1) {
        const d = Math.hypot(u, v);
        if (d > sr) continue;
        const sx = bx + tx * u;
        const sy = by + v;
        const sz = bz + tz * u;
        const isRim = d >= sr - 1.3;
        const isBoss = d <= 1.8;
        const isStud = Math.abs(d - 4.0) < 0.7 && (Math.abs(u) <= 1 || Math.abs(v) <= 1);
        const col = isBoss ? P.brassBright : (isStud ? P.copperBright : (isRim ? P.iron : (i % 2 === 0 ? P.oakLight : P.royalBlueWood)));
        const mat = (isBoss || isStud) ? 'brass' : (isRim ? 'iron' : 'timber');
        setSafe(g, sx, sy, sz, col, mat);
        // Leather backing pad
        setSafe(g, sx - nx, sy, sz - nz, P.leatherDark, 'fur');
      }
    }
    // Iron suspension bracket linking buckler back solidly to lower wheel rim
    drawBeam6(g, [bx - nx, by + 3, bz - nz], [cx + nx * 19, 24, cz + nz * 19], 1.1, 1.1, P.forged, 'forged_metal');
  }

  // Leaning extra studded round buckler resting on plinth front-left
  for (let u = -6; u <= 6; u += 1) {
    for (let v = 0; v <= 12; v += 1) {
      const d = Math.hypot(u, v - 6);
      if (d > 6.2) continue;
      const sx = 17 + u;
      const sy = 3 + v;
      const sz = 38 - Math.round(v * 0.25);
      const isRim = d >= 4.9;
      const isBoss = d <= 1.8;
      boxSafe(g, sx, sy, sz, sx, sy, sz + 1, isBoss ? P.copperBright : (isRim ? P.forged : P.walnutXY), isBoss ? 'brass' : (isRim ? 'forged_metal' : 'timber'));
      if (isBoss) setSafe(g, sx, sy, sz + 2, P.brassBright, 'brass');
    }
  }
  drawBeam6(g, [17, 6, 36], [23, 3, 31], 1.1, 1.0, P.leather, 'fur');

  // 4. Radial broadswords & curved battle-axes bristling around upper wheel rim
  const bladeCount = 6;
  for (let i = 0; i < bladeCount; i += 1) {
    const ang = (i / bladeCount) * Math.PI * 2 + 0.15;
    const nx = Math.cos(ang);
    const nz = Math.sin(ang);
    const tx = -nz;
    const tz = nx;
    const rx = cx + nx * 16.5;
    const rz = cz + nz * 16.5;

    if (i % 2 === 0) {
      // Broadsword angled outward & upward (hilt low, gleaming steel blade high!)
      const pHilt = [rx, 40, rz];
      const pGuard = [rx + nx * 2.5, 48, rz + nz * 2.5];
      const pTip = [rx + nx * 10.5, 67, rz + nz * 10.5];
      // Leather grip & brass pommel
      drawBeam6(g, pHilt, pGuard, 1.1, 1.1, P.leather, 'fur');
      drawEllipsoid(g, pHilt[0], pHilt[1], pHilt[2], 1.6, 1.6, 1.6, P.brassBright, 'brass');
      // Brass crossguard perpendicular to radial plane
      drawBeam6(
        g,
        [pGuard[0] - tx * 4.5, pGuard[1], pGuard[2] - tz * 4.5],
        [pGuard[0] + tx * 4.5, pGuard[1], pGuard[2] + tz * 4.5],
        1.1,
        1.1,
        P.brass,
        'brass'
      );
      // Wide specular steel blade (2-vox broad with darker fuller ridge)
      for (let s = 0; s <= 24; s += 1) {
        const u = s / 24;
        const bx = lerp(pGuard[0], pTip[0], u);
        const by = lerp(pGuard[1], pTip[1], u);
        const bz = lerp(pGuard[2], pTip[2], u);
        const bw = u > 0.8 ? lerp(1.5, 0.2, (u - 0.8) / 0.2) : 1.5;
        for (let w = -Math.ceil(bw); w <= Math.ceil(bw); w += 1) {
          const isEdge = Math.abs(w) >= 1;
          boxSafe(
            g,
            bx + tx * w,
            by,
            bz + tz * w,
            bx + tx * w,
            by + 1,
            bz + tz * w,
            isEdge ? P.steelBright : P.steelEdge,
            'iron'
          );
        }
      }
      // Solid iron collar tying guard to upper wheel rim
      drawBeam6(g, pGuard, [cx + nx * 14, 46, cz + nz * 14], 1.1, 1.1, P.forged, 'forged_metal');
    } else {
      // Curved bearded battle-axe angled outward
      const pButt = [rx, 35, rz];
      const pHead = [rx + nx * 8.5, 62, rz + nz * 8.5];
      drawBeam6(g, pButt, pHead, 1.25, 1.15, P.walnutXY, 'timber');
      drawEndgrainDiscY(g, pButt[0], pButt[1], pButt[2], 1.2, P, true);
      // Forged collar tie to wheel
      drawBeam6(g, [rx + nx * 3, 46, rz + nz * 3], [cx + nx * 14, 46, cz + nz * 14], 1.15, 1.15, P.forged, 'forged_metal');
      // Curved beard axe blade sweeping radially outward
      for (let vy = -6; vy <= 5; vy += 1) {
        const reach = vy < 0 ? 6.5 - Math.abs(vy + 2) * 0.4 : 6.0 - vy * 0.5;
        for (let d = 0; d <= reach; d += 1) {
          const isEdge = d >= reach - 1.4;
          const ax = pHead[0] + nx * d;
          const ay = pHead[1] + vy;
          const az = pHead[2] + nz * d;
          boxSafe(g, ax, ay, az, ax + (Math.abs(tx) > 0.5 ? 1 : 0), ay, az + (Math.abs(tz) > 0.5 ? 1 : 0), isEdge ? P.steelBright : P.iron, 'iron');
        }
      }
      // Brass rear spike / cheek rivet on axe head
      drawBeam6(g, pHead, [pHead[0] - nx * 4, pHead[1] + 2, pHead[2] - nz * 4], 1.0, 0.7, P.copper, 'brass');
    }
  }

  // 5. Massive steel gladiator trident lashed front-right reaching y = 75
  const trX = 48;
  const trZ = 40;
  drawBeam6(g, [trX, 3, trZ], [trX - 6, 61, trZ - 5], 1.35, 1.25, P.oakXY, 'timber');
  // Cloth wrap grip & tie into lower + upper wheels
  drawBeam6(g, [trX - 1, 20, trZ - 1], [trX - 3, 30, trZ - 2], 1.5, 1.5, P.crimsonVelvet, 'fabric');
  drawBeam6(g, [trX - 2, 24, trZ - 2], [cx + 12, 24, cz + 12], 1.15, 1.15, P.leather, 'fur');
  drawBeam6(g, [trX - 4, 46, trZ - 3], [cx + 11, 46, cz + 10], 1.15, 1.15, P.forged, 'forged_metal');
  // Three-pronged gleaming steel trident crown (y = 60..75)
  const thX = trX - 6;
  const thZ = trZ - 5;
  boxSafe(g, thX - 5, 60, thZ - 1, thX + 5, 62, thZ + 1, P.copper, 'brass');
  boxSafe(g, thX - 1, 61, thZ - 1, thX + 1, 75, thZ + 1, P.steelBright, 'iron');
  for (const dx of [-5, 5]) {
    boxSafe(g, thX + dx - (dx > 0 ? 1 : 0), 61, thZ - 1, thX + dx + (dx > 0 ? 0 : 1), 71, thZ + 1, P.steelBlade, 'iron');
    setSafe(g, thX + dx, 72, thZ, P.steelBright, 'iron');
  }
  // Sleek hanging crimson & gold battle ribbon beneath trident crossbar
  drawHangingBanner(g, thX + 3, 60, 49, thZ, 2, P, P.crimsonVelvet, P.brassBright, {
    bodyMat: 'fabric',
    trimMat: 'brass',
    dirZ: 1,
    swallow: 3,
    emblem: false,
  });

  // 6. Central Copperanvil crown finial: sculpted bronze blacksmith anvil crest (y = 63..74)
  drawCylinderY(g, cx, 63, 65, cz, 5.2, P.forged, 'forged_metal');
  boxSafe(g, cx - 4, 65, cz - 2, cx + 4, 67, cz + 2, P.copper, 'brass');
  boxSafe(g, cx - 2, 67, cz - 2, cx + 2, 69, cz + 2, P.forgedRim, 'forged_metal');
  // Broad anvil face + square heel right + tapered conical horn left
  boxSafe(g, cx - 5, 69, cz - 3, cx + 7, 72, cz + 3, P.copperBright, 'brass');
  boxSafe(g, cx - 5, 72, cz - 2, cx + 7, 73, cz + 2, P.brassBright, 'brass');
  drawBeam6(g, [cx - 5, 70, cz], [cx - 10, 71, cz], 2.0, 0.9, P.brassBright, 'brass');
  boxSafe(g, cx + 6, 70, cz - 2, cx + 9, 72, cz + 2, P.copper, 'brass');
  drawEndgrainDiscY(g, cx + 1, 73, cz, 1.8, P, true);
  boxSafe(g, cx - 1, 73, cz - 1, cx + 1, 74, cz + 1, P.brassBright, 'brass');

  return finishArena(id, g, ctx, {
    voxelSizeMeters: ARENA_VS,
    forbidStaticWater: true,
    polityId: 'commonwealth_copperanvil',
  });
}

export const ARENA_A_BUILDERS = Object.freeze({
  arn_jousting_tilt_barrier_and_lances: buildJoustingTiltBarrierAndLances,
  arn_royal_tournament_viewing_box: buildRoyalTournamentViewingBox,
  arn_gladiator_wheel_weapon_rack: buildGladiatorWheelWeaponRack,
});
