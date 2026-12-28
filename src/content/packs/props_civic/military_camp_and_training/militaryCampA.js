/**
 * @file src/content/packs/props_civic/military_camp_and_training/militaryCampA.js
 * Shared pure-JS micro-voxel sculpting helpers + first 3 garrison & training
 * ground builders for `pack_military_camp_and_training`:
 *   1. mil_morningstar_knight_command_pavilion (~4.8m x 4.4m x 4.2m)
 *   2. mil_archery_butts_and_quiver_line       (~4.2m x 1.8m x 2.0m)
 *   3. mil_sword_sparring_dummy_pell           (~2.6m x 2.0m x 2.2m)
 *
 * Pure JS, zero `three` imports, zero `matte_voxel` fallbacks, zero static
 * fluids, strictly 6-connected ropes/arrows/chains, grounded at y === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const CANONICAL_MIL_MATERIALS = Object.freeze(new Set([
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

export function hash2(x, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

export function makeMilGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_military_camp_and_training`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_MIL_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_military_camp_and_training`);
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
    const warp = Math.abs(Math.sin(x * 0.6)) > 0.72;
    const weft = (y % stepY) === 0;
    const rib = ((x + y) % stepX) === 0;
    return (warp && weft) || rib ? pAcc(x, y, z) : pBase(x, y, z);
  };
}

/**
 * Shared palette library with all bright RGB channels capped <= 0xf0 (240)
 * so vertex shading never overflows into byte-collapse artifacts.
 */
export function makeMilPalettes() {
  return {
    // Timber & carpentry
    oakXY: paint('timber', 0x704d2f, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    oakZY: paint('timber', 0x624227, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.08 }),
    oakXZ: paint('timber', 0x7a5434, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.08 }),
    oakDark: paint('timber', 0x432d1b, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 }),
    oakDarkZY: paint('timber', 0x3b2718, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.09 }),
    oakLight: paint('timber', 0x9a6f44, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    ashWood: paint('timber', 0xb69567, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.07 }),
    pineDark: paint('timber', 0x4e4338, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.1 }),
    pineFrost: paint('timber', 0x5c534a, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.09 }),
    endgrain: paint('endgrain', 0xb48854, { variance: 0.08 }),
    endgrainDark: paint('endgrain', 0x785636, { variance: 0.09 }),
    // Stone, brick & ashlar
    limeXY: paint('ashlar', 0xd2cab8, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.06 }),
    limeXZ: paint('ashlar', 0xc9c1ae, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.06 }),
    limeDark: paint('ashlar', 0x8f8a7d, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    cobbleXZ: paint('ashlar', 0x6f6e68, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.1 }),
    graniteXY: paint('ashlar', 0x5c626b, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.09 }),
    graniteDark: paint('ashlar', 0x3b4048, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.09 }),
    firebrickXY: paint('tile', 0x994433, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.1 }),
    firebrickZY: paint('tile', 0x8c3c2d, { plane: 'zy', courseH: 3, blockW: 6, variance: 0.1 }),
    sootBrick: paint('tile', 0x4b3b36, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.11 }),
    charcoal: (x, y, z) => ((x * 3 + y * 5 + z * 7) % 3 === 0 ? 0x222327 : 0x33353a),
    // Metals
    iron: paint('metal', 0x3a4049, { variance: 0.07 }),
    ironDark: paint('metal', 0x242931, { variance: 0.07 }),
    ironRust: paint('metal', 0x5c4237, { variance: 0.09 }),
    steel: paint('metal', 0x94a0b0, { variance: 0.06 }),
    steelBright: paint('metal', 0xc2ccd8, { variance: 0.05 }),
    brass: paint('metal', 0xd1a23d, { variance: 0.06 }),
    brassBright: paint('metal', 0xe6c263, { variance: 0.05 }),
    brassDark: paint('metal', 0x946b24, { variance: 0.07 }),
    copper: paint('metal', 0xb96c3f, { variance: 0.07 }),
    // Cloth, canvas, silk & leather
    crimsonCanvas: makeWeave(0x9b2426, 0x7d1c1e, 6, 5),
    crimsonShade: paint('silk', 0x6f191c, { variance: 0.06 }),
    crimsonBright: paint('silk', 0xb63031, { variance: 0.06 }),
    ivoryCanvas: makeWeave(0xe1d8c2, 0xcfc4aa, 6, 5),
    ivoryShade: paint('silk', 0xc4b89c, { variance: 0.06 }),
    goldTrim: paint('silk', 0xd5a438, { variance: 0.06 }),
    royalBlue: paint('silk', 0x24466f, { variance: 0.06 }),
    targetDark: paint('silk', 0x2c3442, { variance: 0.06 }),
    warCharcoal: makeWeave(0x2c2b30, 0x201f23, 5, 4),
    parchment: paint('plaster', 0xd9cba6, { plane: 'xz', variance: 0.06 }),
    mapSea: paint('silk', 0x3b6e8c, { variance: 0.07 }),
    mapLand: paint('silk', 0x5c7c48, { variance: 0.07 }),
    burlap: makeWeave(0xb0966b, 0x947a52, 5, 4),
    leather: paint('plaster', 0x5e3b24, { plane: 'xy', variance: 0.09 }),
    leatherDark: paint('plaster', 0x3c2415, { plane: 'xy', variance: 0.08 }),
    leatherTan: paint('plaster', 0x875835, { plane: 'xy', variance: 0.08 }),
    // Straw, rope, earth, snow & foliage
    straw: paint('thatch', 0xc49f4e, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.1 }),
    strawShade: paint('thatch', 0x9e7d37, { plane: 'zy', courseH: 2, blockW: 4, variance: 0.1 }),
    strawBright: paint('thatch', 0xd9b864, { plane: 'xz', courseH: 2, blockW: 4, variance: 0.08 }),
    rope: paint('thatch', 0xa88a55, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.08 }),
    soil: paint('plaster', 0x5c4732, { plane: 'xz', variance: 0.1 }),
    soilDark: paint('plaster', 0x423324, { plane: 'xz', variance: 0.09 }),
    sand: paint('plaster', 0xc2aa7d, { plane: 'xz', variance: 0.09 }),
    sandWet: paint('plaster', 0x9e8860, { plane: 'xz', variance: 0.09 }),
    snow: paint('plaster', 0xd5dfe8, { plane: 'xz', variance: 0.05 }),
    snowShade: paint('plaster', 0xb6c5d4, { plane: 'xy', variance: 0.06 }),
    grass: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x446d33 : 0x53803c,
    grassLight: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x679447 : 0x77a454,
    moss: (x, y, z) => ((x * 5 + z * 3) & 1) === 0 ? 0x3b592c : 0x4c6e38,
    // Fletching feathers
    fletchRed: paint('feather', 0xb02e2e, { variance: 0.06 }),
    fletchIvory: paint('feather', 0xe2dac6, { variance: 0.05 }),
    fletchGreen: paint('feather', 0x38844c, { variance: 0.06 }),
    // Glass & emissive cores (RGB channels <= 0xf0)
    warmGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xebd188 : 0xddbc6a,
    warmGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0b248 : 0xf0d674,
    coalGlow: (x, y, z) => {
      const h = (x * 7 + y * 13 + z * 11) % 5;
      if (h === 0) return 0xf0d86c;
      if (h <= 2) return 0xf08c28;
      return 0xd9481e;
    },
    tealGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x72c8cf : 0x56aeb8,
    tealGlow: (x, y, z) => {
      const h = (x * 5 + y * 11 + z * 7) % 4;
      if (h === 0) return 0xb8f0ef;
      if (h === 1) return 0x48dce0;
      return 0x269fb0;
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

export function drawOctSlab(g, cx, y0, y1, cz, rx, rz, chamfer, colorOrFn, matKey) {
  for (let y = Math.round(y0); y <= Math.round(y1); y += 1) {
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= rx + rz - chamfer) {
          setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

/**
 * Strictly 6-connected tapered beam with optional mid-span bow.
 * Bridges every axis step so ropes, guy-lines, arrows, spikes, and chains never detach.
 */
export function drawBeam6(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.2));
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

export function drawCageLantern(g, cx, yTop, cz, opts = {}) {
  const half = opts.half ?? 3;
  const bodyH = opts.bodyH ?? 6;
  const chainLen = opts.chainLen ?? 5;
  const frameFn = opts.frameFn;
  const frameMat = opts.frameMat ?? 'brass';
  const trimFn = opts.trimFn ?? frameFn;
  const trimMat = opts.trimMat ?? frameMat;
  const glassFn = opts.glassFn;
  const glowFn = opts.glowFn;
  const capH = opts.capH ?? 2;

  for (let dy = 0; dy <= chainLen; dy += 1) {
    setSafe(g, cx, yTop - dy, cz, frameFn, frameMat);
    setSafe(g, cx + (dy % 2 === 0 ? 1 : 0), yTop - dy, cz + (dy % 2 === 1 ? 1 : 0), frameFn, frameMat);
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
  boxSafe(g, cx - half - 1, yFloor, cz - half - 1, cx + half + 1, yFloor, cz + half + 1, frameFn, frameMat);
  boxSafe(g, cx - half + 1, yFloor - 1, cz - half + 1, cx + half - 1, yFloor - 1, cz + half - 1, trimFn, trimMat);
  setSafe(g, cx, yFloor - 2, cz, frameFn, frameMat);

  for (let y = yFloor + 1; y < yRoof; y += 1) {
    for (let d = -half + 1; d <= half - 1; d += 1) {
      setSafe(g, cx + d, y, cz - half, glassFn, 'glass');
      setSafe(g, cx + d, y, cz + half, glassFn, 'glass');
      setSafe(g, cx - half, y, cz + d, glassFn, 'glass');
      setSafe(g, cx + half, y, cz + d, glassFn, 'glass');
    }
  }
  const coreR = Math.max(1, half - 2);
  for (let y = yFloor + 1; y <= yRoof - 1; y += 1) {
    for (let dz = -coreR; dz <= coreR; dz += 1) {
      for (let dx = -coreR; dx <= coreR; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= coreR + (y <= yFloor + 2 ? 1 : 0)) {
          setSafe(g, cx + dx, y, cz + dz, glowFn, 'emissive_rune');
        }
      }
    }
  }
}

export function drawWavingPennantX(g, opts) {
  const { xHoist, dir = 1, length, yTop, yBot, cz, thickness = 2, swayFn, cellFn } = opts;
  const h = Math.round(yTop - yBot);
  const placed = new Map();
  const keyOf = (x, y) => `${x},${y}`;

  for (let step = 0; step <= length; step += 1) {
    const x = xHoist + dir * step;
    const u = length === 0 ? 0 : step / length;
    for (let row = 0; row <= h; row += 1) {
      const y = yTop - row;
      const v = h === 0 ? 0 : row / h;
      const zSway = Math.round(swayFn(u, v, x, y));
      const spec = cellFn(u, v, x, y, cz + zSway);
      if (!spec) continue;
      let zMin = zSway;
      let zMax = zSway + Math.max(0, thickness - 1);
      const hn = placed.get(keyOf(x - dir, y));
      if (hn !== undefined) {
        zMin = Math.min(zMin, hn);
        zMax = Math.max(zMax, hn);
      }
      const ab = placed.get(keyOf(x, y + 1));
      if (ab !== undefined) {
        zMin = Math.min(zMin, ab);
        zMax = Math.max(zMax, ab);
      }
      for (let zo = zMin; zo <= zMax; zo += 1) {
        setSafe(g, x, y, cz + zo, spec.color, spec.mat);
      }
      placed.set(keyOf(x, y), zSway);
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

export function finishMil(id, g, ctx = {}, extra = {}) {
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
// 1. mil_morningstar_knight_command_pavilion (~4.8m x 4.4m x 4.2m, vs = 0.04m)
//    Striped crimson-and-ivory peaked royal commander's canvas pavilion topped
//    with gilded sunburst finial, open tied flaps revealing war-map crate,
//    lance rack & glowing brass officer's lantern.
// ============================================================================
export function buildMorningstarKnightCommandPavilion(ctx = {}) {
  const id = 'mil_morningstar_knight_command_pavilion';
  const vs = 0.04;
  const mats = [
    'ashlar', 'stone', 'timber', 'iron', 'brass', 'forged_metal',
    'fabric', 'silk', 'thatch', 'glass', 'emissive_rune', 'foliage',
  ];
  const g = makeMilGrid(126, 112, 118, vs, mats);
  const P = makeMilPalettes();
  const cx = 63;
  const cz = 58;

  // Grounded courtyard/camp base slab (4.8m x 4.4m footprint)
  const floorHW = 44; // 88 * 0.04 = 3.52m tent interior floor
  const floorHD = 38; // 76 * 0.04 = 3.04m tent depth
  // Outer gravel/limestone perimeter border + turf edge pads under guy stakes
  boxSafe(g, cx - floorHW - 4, 0, cz - floorHD - 4, cx + floorHW + 4, 1, cz + floorHD + 4, P.cobbleXZ, 'stone');
  // Dressed limestone stepping apron inside & out front (+Z)
  boxSafe(g, cx - floorHW - 2, 1, cz - floorHD - 2, cx + floorHW + 2, 2, cz + floorHD + 2, P.limeXZ, 'ashlar');
  boxSafe(g, cx - 22, 0, cz + floorHD + 3, cx + 22, 1, cz + floorHD + 12, P.limeXZ, 'ashlar');
  // Subtle corner grass/moss tufts around stone perimeter
  for (const [tx, tz, r] of [
    [cx - 48, cz + 40, 3.2], [cx + 47, cz + 38, 3.4], [cx - 46, cz - 41, 3.2], [cx + 48, cz - 39, 3.0],
    [cx - 26, cz + 47, 2.6], [cx + 26, cz + 46, 2.4],
  ]) {
    drawCap(g, tx, 0, tz, r, P.moss, 'foliage');
    drawCap(g, tx, 1, tz, r * 0.65, P.grass, 'foliage');
  }

  // Interior timber duckboard floor + royal crimson-and-gold runner carpet
  boxSafe(g, cx - floorHW + 2, 2, cz - floorHD + 2, cx + floorHW - 2, 2, cz + floorHD - 2, P.oakXZ, 'timber');
  boxSafe(g, cx - 12, 3, cz - floorHD + 6, cx + 12, 3, cz + floorHD + 4, (x, y, z) => {
    const edge = Math.abs(x - cx) >= 10 || z >= cz + floorHD + 2;
    return edge ? P.goldTrim(x, y, z) : P.crimsonCanvas(x, y, z);
  }, 'silk');
  boxSafe(g, cx - 26, 3, cz - 20, cx + 26, 3, cz + 20, (x, y, z) => {
    const border = Math.abs(x - cx) >= 24 || Math.abs(z - cz) >= 18;
    const stripe = Math.abs(x - cx) === 21 || Math.abs(z - cz) === 15;
    if (border) return P.crimsonShade(x, y, z);
    if (stripe) return P.goldTrim(x, y, z);
    return P.crimsonCanvas(x, y, z);
  }, 'silk');

  // Four stout chamfered corner oak posts + two mid-front portal posts + rear center post
  const eaveY = 50;
  const cornerCoords = [
    [cx - floorHW + 2, cz - floorHD + 2],
    [cx + floorHW - 2, cz - floorHD + 2],
    [cx - floorHW + 2, cz + floorHD - 2],
    [cx + floorHW - 2, cz + floorHD - 2],
  ];
  for (const [px, pz] of cornerCoords) {
    boxSafe(g, px - 2, 0, pz - 2, px + 2, 6, pz + 2, P.limeDark, 'stone');
    boxSafe(g, px - 1, 7, pz - 1, px + 1, eaveY + 3, pz + 1, P.oakDark, 'timber');
    for (const ry of [12, 30, 48]) {
      boxSafe(g, px - 2, ry, pz - 2, px + 2, ry + 1, pz + 2, P.brass, 'brass');
    }
    // Corner brass spearhead eave finial above canopy edge
    boxSafe(g, px - 1, eaveY + 4, pz - 1, px + 1, eaveY + 6, pz + 1, P.brassBright, 'brass');
    setSafe(g, px, eaveY + 7, pz, P.brassBright, 'brass');
  }
  // Mid-side eaves posts (left, right, rear) for structural realism
  for (const [px, pz] of [[cx - floorHW + 2, cz], [cx + floorHW - 2, cz], [cx, cz - floorHD + 2]]) {
    boxSafe(g, px - 2, 0, pz - 2, px + 2, 5, pz + 2, P.limeDark, 'stone');
    boxSafe(g, px - 1, 6, pz - 1, px + 1, eaveY + 1, pz + 1, P.oakXY, 'timber');
    boxSafe(g, px - 2, 47, pz - 2, px + 2, 48, pz + 2, P.brass, 'brass');
  }

  // Central tall royal ridge mast grounded inside central stone collar (concealed cleanly inside roof!)
  const mastZ = cz - 14;
  drawCylinderY(g, cx, 0, 66, mastZ, 2.3, P.oakDark, 'timber');
  for (const ry of [8, 28, 48, 60]) {
    drawCylinderY(g, cx, ry, ry + 1, mastZ, 3.0, P.brass, 'brass');
  }
  // Heavy stone collar socket anchoring the central mast at y = 0..6
  drawOctSlab(g, cx, 0, 4, mastZ, 6, 6, 2, P.limeDark, 'stone');
  drawOctSlab(g, cx, 5, 7, mastZ, 4, 4, 1, P.brassDark, 'brass');

  // Horizontal ridge beam + stout internal king-post struts rising cleanly inside roof cavity
  const ridgeY = 82;
  const ridgeZ = cz;
  const ridgeHW = 12;
  boxSafe(g, cx - ridgeHW, ridgeY - 1, ridgeZ - 1, cx + ridgeHW, ridgeY + 1, ridgeZ + 1, P.oakDark, 'timber');
  // Angle strut forward from mast top (below rear roof shell) up to ridge center
  drawBeam6(g, [cx, 62, mastZ], [cx, ridgeY - 1, ridgeZ], 1.5, 1.4, P.oakDark, 'timber');
  drawBeam6(g, [cx, 64, mastZ], [cx - ridgeHW + 2, ridgeY - 1, ridgeZ], 1.1, 1.0, P.oakDark, 'timber');
  drawBeam6(g, [cx, 64, mastZ], [cx + ridgeHW - 2, ridgeY - 1, ridgeZ], 1.1, 1.0, P.oakDark, 'timber');

  // Corner diagonal oak roof rafters connecting corner posts cleanly into the ridge beam
  drawBeam6(g, [cx - floorHW + 2, eaveY, cz - floorHD + 2], [cx - ridgeHW, ridgeY, ridgeZ], 1.2, 1.1, P.oakDark, 'timber');
  drawBeam6(g, [cx + floorHW - 2, eaveY, cz - floorHD + 2], [cx + ridgeHW, ridgeY, ridgeZ], 1.2, 1.1, P.oakDark, 'timber');
  drawBeam6(g, [cx - floorHW + 2, eaveY, cz + floorHD - 2], [cx - ridgeHW, ridgeY, ridgeZ], 1.2, 1.1, P.oakDark, 'timber');
  drawBeam6(g, [cx + floorHW - 2, eaveY, cz + floorHD - 2], [cx + ridgeHW, ridgeY, ridgeZ], 1.2, 1.1, P.oakDark, 'timber');
  // Perimeter eave timber tie beams
  boxSafe(g, cx - floorHW + 2, eaveY - 1, cz - floorHD + 2, cx + floorHW - 2, eaveY, cz - floorHD + 3, P.oakDark, 'timber');
  boxSafe(g, cx - floorHW + 2, eaveY - 1, cz + floorHD - 3, cx + floorHW - 2, eaveY, cz + floorHD - 2, P.oakDark, 'timber');
  boxSafe(g, cx - floorHW + 2, eaveY - 1, cz - floorHD + 2, cx - floorHW + 3, eaveY, cz + floorHD - 2, P.oakDark, 'timber');
  boxSafe(g, cx + floorHW - 3, eaveY - 1, cz - floorHD + 2, cx + floorHW - 2, eaveY, cz + floorHD - 2, P.oakDark, 'timber');

  // Peaked striped crimson-and-ivory canvas pavilion roof with graceful catenary sag
  const roofHW = floorHW + 2; // 46
  const roofHD = floorHD + 2; // 40
  for (let dz = -roofHD; dz <= roofHD; dz += 1) {
    for (let dx = -roofHW; dx <= roofHW; dx += 1) {
      const fx = Math.max(0, Math.abs(dx) - ridgeHW) / Math.max(1, roofHW - ridgeHW);
      const fz = Math.abs(dz) / roofHD;
      const t = Math.max(fx, fz); // 0 at ridge bar, 1 at eave drip edge
      const sag = Math.sin(t * Math.PI) * 3.0;
      const ySurf = Math.round(lerp(ridgeY + 2, eaveY, t) - sag);
      // Striped crimson and ivory panels radiating cleanly from center
      let stripeIdx;
      if (Math.abs(dz) / roofHD >= Math.abs(dx) / roofHW) {
        stripeIdx = Math.floor((dx + 120) / 10);
      } else {
        stripeIdx = Math.floor((dz + 120) / 10);
      }
      const isCrimson = (stripeIdx & 1) === 0;
      const isHipSeam = Math.abs(fx - fz) < 0.045 && t > 0.08;
      const isRidgeCap = t <= 0.06;
      const isEdgeTrim = t >= 0.94;
      for (let th = 0; th <= 1; th += 1) {
        const y = ySurf + th;
        if (isRidgeCap || isHipSeam) {
          setSafe(g, cx + dx, y, cz + dz, P.goldTrim, 'silk');
        } else if (isEdgeTrim) {
          setSafe(g, cx + dx, y, cz + dz, P.goldTrim, 'silk');
        } else {
          setSafe(g, cx + dx, y, cz + dz, isCrimson ? P.crimsonCanvas : P.ivoryCanvas, 'fabric');
        }
      }
      // Scalloped hanging valance fringe all around outer eave rim
      const onRim = Math.abs(dx) === roofHW || Math.abs(dz) === roofHD;
      if (onRim) {
        const along = Math.abs(dx) === roofHW ? dz : dx;
        const wave = Math.sin((along / 7) * Math.PI);
        const drop = 5 + Math.round(Math.abs(wave) * 3);
        const vStripe = Math.floor((along + 120) / 10);
        const vCrim = (vStripe & 1) === 0;
        for (let dy = 1; dy <= drop; dy += 1) {
          const isBorder = dy === drop || dy === 1;
          setSafe(g, cx + dx, ySurf - dy, cz + dz, isBorder ? P.goldTrim : (vCrim ? P.crimsonCanvas : P.ivoryCanvas), isBorder ? 'silk' : 'fabric');
        }
        // Gold tassel knot at each scallop crest
        if (drop >= 8 && Math.abs(along) % 7 === 3) {
          setSafe(g, cx + dx, ySurf - drop - 1, cz + dz, P.brassBright, 'brass');
        }
      }
    }
  }

  // Side (-X, +X) and rear (-Z) striped draped canvas tent walls seated outward of oak posts (zero clipping!)
  for (let y = 3; y <= eaveY; y += 1) {
    const tY = (y - 3) / (eaveY - 3);
    const foldWave = Math.sin(tY * Math.PI) * 0.85;
    // Rear wall (-Z)
    for (let dx = -floorHW + 1; dx <= floorHW - 1; dx += 1) {
      const pleat = Math.round(Math.sin(dx * 0.42) * foldWave);
      const isCrim = (Math.floor((dx + 120) / 10) & 1) === 0;
      const isGold = y <= 6 || y >= eaveY - 2;
      for (let th = 0; th <= 1; th += 1) {
        setSafe(g, cx + dx, y, cz - floorHD - 1 - th + Math.min(0, pleat), isGold ? P.goldTrim : (isCrim ? P.crimsonCanvas : P.ivoryCanvas), isGold ? 'silk' : 'fabric');
      }
    }
    // Left (-X) and Right (+X) walls
    for (const side of [-1, 1]) {
      for (let dz = -floorHD + 1; dz <= floorHD - 1; dz += 1) {
        const pleat = Math.round(Math.sin(dz * 0.42) * foldWave);
        const isCrim = (Math.floor((dz + 120) / 10) & 1) === 0;
        const isGold = y <= 6 || y >= eaveY - 2;
        for (let th = 0; th <= 1; th += 1) {
          setSafe(g, cx + side * (floorHW + 1 + th + Math.max(0, pleat)), y, cz + dz, isGold ? P.goldTrim : (isCrim ? P.crimsonCanvas : P.ivoryCanvas), isGold ? 'silk' : 'fabric');
        }
      }
    }
  }

  // Open tied front entrance flaps (+Z face): pulled diagonally outward to corner posts
  // leaving a huge dramatic unobstructed view (width ~46 voxels = 1.84m!) straight into command center!
  const doorZ = cz + floorHD - 1;
  for (const side of [-1, 1]) {
    for (let y = 3; y <= eaveY - 1; y += 1) {
      const v = (eaveY - 1 - y) / (eaveY - 4); // 0 = top eave, 1 = ground
      // Curtain edge sweeps smoothly outward from center-ish at top to tightly gathered at tie-height (v = 0.56), then flares at bottom
      const waist = Math.sin(v * Math.PI);
      const innerX = Math.round(lerp(8, 33, Math.pow(waist, 0.72)) + (v > 0.68 ? (0.68 - v) * 20 : 0));
      const outerX = floorHW - 2;
      for (let xAbs = Math.max(8, innerX); xAbs <= outerX; xAbs += 1) {
        const u = (xAbs - innerX) / Math.max(1, outerX - innerX);
        const pleatZ = Math.round(Math.sin(u * Math.PI * 3.0) * 1.4);
        const isGold = Math.abs(xAbs - innerX) <= 1 || y <= 5;
        const isCrim = side < 0 ? u < 0.55 : u >= 0.45;
        setSafe(g, cx + side * xAbs, y, doorZ + pleatZ, isGold ? P.goldTrim : (isCrim ? P.crimsonCanvas : P.ivoryCanvas), isGold ? 'silk' : 'fabric');
        setSafe(g, cx + side * xAbs, y, doorZ + pleatZ - 1, isGold ? P.goldTrim : (isCrim ? P.crimsonShade : P.ivoryShade), isGold ? 'silk' : 'fabric');
      }
    }
    // Golden silk tie-back cord cinching flap against front corner post at y = 24
    drawBeam6(g, [cx + side * (floorHW - 2), 25, doorZ + 1], [cx + side * 32, 23, doorZ + 2], 1.1, 1.0, P.goldTrim, 'silk');
    drawBeam6(g, [cx + side * (floorHW - 2), 24, doorZ - 1], [cx + side * 32, 23, doorZ + 2], 1.0, 0.9, P.brass, 'brass');
    // Hanging gold tie-cord tassel
    drawBeam6(g, [cx + side * 32, 22, doorZ + 2], [cx + side * 31, 17, doorZ + 3], 0.9, 1.1, P.brassBright, 'brass');
  }

  // Diagonal taut 6-connected guy-ropes from corner eaves down to grounded oak tent stakes
  const guyTargets = [
    [cx - floorHW + 1, eaveY - 2, cz - floorHD + 1, cx - 59, cz - 53],
    [cx + floorHW - 1, eaveY - 2, cz - floorHD + 1, cx + 59, cz - 53],
    [cx - floorHW + 1, eaveY - 2, cz + floorHD - 1, cx - 59, cz + 52],
    [cx + floorHW - 1, eaveY - 2, cz + floorHD - 1, cx + 59, cz + 52],
  ];
  for (const [ex, ey, ez, sx, sz] of guyTargets) {
    // Grounded turf pad + iron-capped angled tent stake (r >= 1.2 for crisp LOD1)
    drawCap(g, sx, 0, sz, 3.0, P.soil, 'stone');
    drawCap(g, sx, 1, sz, 2.2, P.grass, 'foliage');
    const dirX = Math.sign(sx - ex);
    const dirZ = Math.sign(sz - ez);
    drawBeam6(g, [sx, 0, sz], [sx + dirX * 2, 7, sz + dirZ * 2], 1.3, 1.1, P.oakDark, 'timber');
    setSafe(g, sx + dirX * 2, 8, sz + dirZ * 2, P.iron, 'iron');
    // Rope from eave brass ring down to stake notch (radius 0.85 so it survives LOD1 cleanly)
    drawBeam6(g, [ex, ey, ez], [sx + dirX, 5, sz + dirZ], 0.85, 0.85, P.rope, 'thatch');
  }

  // Gilded brass sunburst finial atop the central ridge peak (y = 84..108)
  const finBaseY = ridgeY + 3;
  boxSafe(g, cx - 5, finBaseY, ridgeZ - 5, cx + 5, finBaseY + 2, ridgeZ + 5, P.brassDark, 'brass');
  drawCylinderY(g, cx, finBaseY + 3, finBaseY + 12, ridgeZ, 1.7, P.brass, 'brass');
  // Sun disc medallion facing +Z/-Z
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (Math.hypot(dx, dy) <= 4.1) {
        setSafe(g, cx + dx, finBaseY + 14 + dy, ridgeZ, Math.hypot(dx, dy) <= 2 ? P.brassBright : P.brass, 'brass');
        setSafe(g, cx + dx, finBaseY + 14 + dy, ridgeZ + 1, P.brassBright, 'brass');
        setSafe(g, cx + dx, finBaseY + 14 + dy, ridgeZ - 1, P.brassDark, 'brass');
      }
    }
  }
  setSafe(g, cx, finBaseY + 14, ridgeZ + 2, P.warmGlow, 'emissive_rune');
  setSafe(g, cx, finBaseY + 14, ridgeZ - 2, P.warmGlow, 'emissive_rune');
  // 8 crisp 6-connected sunburst rays
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4;
    const len = i % 2 === 0 ? 9.5 : 7.0;
    drawBeam6(
      g,
      [cx + Math.cos(ang) * 3.5, finBaseY + 14 + Math.sin(ang) * 3.5, ridgeZ],
      [cx + Math.cos(ang) * len, finBaseY + 14 + Math.sin(ang) * len, ridgeZ],
      0.95, 0.4, P.brassBright, 'brass'
    );
  }

  // Interior centerpiece 1: Banded oak war-map crate / tactical table (clearly visible through open flaps!)
  const tblZ = cz + 6;
  boxSafe(g, cx - 14, 3, tblZ - 9, cx + 14, 18, tblZ + 9, P.oakXY, 'timber');
  // Recessed dark plank side panels + iron corner bands + brass lock plate
  boxSafe(g, cx - 12, 5, tblZ - 10, cx + 12, 16, tblZ - 10, P.oakDark, 'timber');
  boxSafe(g, cx - 12, 5, tblZ + 10, cx + 12, 16, tblZ + 10, P.oakDark, 'timber');
  for (const sx of [-14, 14]) {
    for (const sz of [-9, 9]) {
      boxSafe(g, cx + sx - 1, 3, tblZ + sz - 1, cx + sx + 1, 19, tblZ + sz + 1, P.iron, 'iron');
    }
  }
  boxSafe(g, cx - 2, 11, tblZ + 10, cx + 2, 14, tblZ + 11, P.brassBright, 'brass');
  // Table overhang lip
  boxSafe(g, cx - 16, 18, tblZ - 11, cx + 16, 19, tblZ + 11, P.oakLight, 'timber');
  // Unrolled painted parchment battle map with coastline, green forest & crimson troop pins
  boxSafe(g, cx - 13, 20, tblZ - 8, cx + 13, 20, tblZ + 8, (x, y, z) => {
    const lx = x - (cx - 13);
    const lz = z - (tblZ - 8);
    if (lx < 2 || lx > 24 || lz < 1 || lz > 15) return P.parchment(x, y, z);
    if (lx < 7 + Math.round(Math.sin(lz * 0.5) * 2)) return P.mapSea(x, y, z);
    if (lx > 15 && lz > 5 && lz < 12) return P.mapLand(x, y, z);
    return P.parchment(x, y, z);
  }, 'fabric');
  // Rolled map scroll edges & brass compass weight + crimson troop marker pins
  drawCylinderX(g, cx - 13, cx + 13, 21, tblZ - 8, 1.1, P.parchment, 'fabric');
  drawCylinderX(g, cx - 13, cx + 13, 21, tblZ + 8, 1.1, P.parchment, 'fabric');
  boxSafe(g, cx + 8, 21, tblZ + 2, cx + 10, 22, tblZ + 4, P.brassBright, 'brass');
  for (const [px, pz, col] of [
    [cx - 4, tblZ - 2, P.crimsonBright], [cx + 2, tblZ - 4, P.crimsonBright], [cx + 4, tblZ + 3, P.royalBlue],
  ]) {
    boxSafe(g, px, 21, pz, px, 23, pz, col, 'silk');
    setSafe(g, px, 24, pz, P.brassBright, 'brass');
  }

  // Interior centerpiece 2: Glowing brass officer's lantern suspended clearly inside open doorway vista above map
  drawBeam6(g, [cx, ridgeY - 1, ridgeZ], [cx, ridgeY - 3, tblZ], 1.1, 1.0, P.brassDark, 'brass');
  drawCageLantern(g, cx, ridgeY - 3, tblZ, {
    half: 3,
    bodyH: 7,
    chainLen: 31,
    capH: 3,
    frameFn: P.brass,
    frameMat: 'brass',
    trimFn: P.brassBright,
    trimMat: 'brass',
    glassFn: P.warmGlass,
    glowFn: P.warmGlow,
  });

  // Interior right (+X): Upright oak lance rack holding 3 tall striped tilting lances
  const rackX = cx + 26;
  const rackZ = cz + 6;
  boxSafe(g, rackX - 3, 3, rackZ - 14, rackX + 3, 6, rackZ + 14, P.oakDark, 'timber');
  boxSafe(g, rackX - 2, 7, rackZ - 12, rackX + 2, 26, rackZ - 10, P.oakXY, 'timber');
  boxSafe(g, rackX - 2, 7, rackZ + 10, rackX + 2, 26, rackZ + 12, P.oakXY, 'timber');
  boxSafe(g, rackX - 1, 20, rackZ - 11, rackX + 2, 22, rackZ + 11, P.oakLight, 'timber');
  for (let i = 0; i < 3; i += 1) {
    const lz = rackZ - 7 + i * 7;
    // Tall tilting lance shaft with vamplate cone & bright steel point + crimson/gold pennon
    drawBeam6(g, [rackX - 1, 6, lz], [rackX - 1, 49, lz], 1.0, 0.7, (x, y) => ((Math.floor(y / 4) & 1) === 0 ? P.crimsonBright : P.ivoryCanvas)(x, y, lz), 'timber');
    drawCap(g, rackX - 1, 18, lz, 2.2, P.brassBright, 'brass');
    drawBeam6(g, [rackX - 1, 49, lz], [rackX - 1, 56, lz], 0.9, 0.35, P.steelBright, 'forged_metal');
    // Mini crimson lance pennon tied near tip
    boxSafe(g, rackX - 5, 43, lz, rackX - 2, 46, lz + 1, i === 1 ? P.goldTrim : P.crimsonBright, 'silk');
  }

  // Interior left (-X): Iron-bound royal war-chest + cushioned camp stool
  const chX = cx - 26;
  const chZ = cz + 2;
  boxSafe(g, chX - 6, 3, chZ - 10, chX + 6, 14, chZ + 10, P.oakDark, 'timber');
  boxSafe(g, chX - 7, 15, chZ - 11, chX + 7, 17, chZ + 11, P.oakXY, 'timber');
  for (const sz of [-8, 0, 8]) {
    boxSafe(g, chX - 7, 3, chZ + sz - 1, chX + 7, 18, chZ + sz + 1, P.iron, 'iron');
  }
  boxSafe(g, chX + 7, 10, chZ - 2, chX + 8, 13, chZ + 2, P.brassBright, 'brass');
  // Officer's folding stool near front entrance side of map table
  const stX = cx - 18;
  const stZ = cz + 20;
  drawBeam6(g, [stX - 4, 3, stZ - 3], [stX + 4, 12, stZ - 3], 0.9, 0.9, P.oakDark, 'timber');
  drawBeam6(g, [stX + 4, 3, stZ - 3], [stX - 4, 12, stZ - 3], 0.9, 0.9, P.oakDark, 'timber');
  drawBeam6(g, [stX - 4, 3, stZ + 3], [stX + 4, 12, stZ + 3], 0.9, 0.9, P.oakDark, 'timber');
  drawBeam6(g, [stX + 4, 3, stZ + 3], [stX - 4, 12, stZ + 3], 0.9, 0.9, P.oakDark, 'timber');
  boxSafe(g, stX - 5, 12, stZ - 4, stX + 5, 14, stZ + 4, P.crimsonCanvas, 'silk');

  // Front entrance left-post Morningstar heraldic shield plaque
  const shX = cx - floorHW + 2;
  const shZ = doorZ + 2;
  for (let dy = -6; dy <= 5; dy += 1) {
    const hw = dy < -1 ? Math.max(0, Math.round(4.5 * ((dy + 6) / 5))) : 4;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const isRim = Math.abs(dx) === hw || dy === 5 || dy <= -5;
      setSafe(g, shX + dx, 28 + dy, shZ, isRim ? P.brassBright : (dx < 0 ? P.crimsonBright : P.ivoryCanvas), isRim ? 'brass' : 'silk');
      setSafe(g, shX + dx, 28 + dy, shZ - 1, P.oakDark, 'timber');
    }
  }
  setSafe(g, shX, 29, shZ + 1, P.brassBright, 'brass');

  // Small iron campaign brazier flanking front-right entrance outside flap tie-cord (dry coals, zero fluid)
  const bzX = cx + floorHW - 5;
  const bzZ = cz + floorHD + 6;
  drawOctSlab(g, bzX, 0, 2, bzZ, 5, 5, 2, P.limeDark, 'stone');
  for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    drawBeam6(g, [bzX + ox, 2, bzZ + oz], [bzX + ox * 0.7, 13, bzZ + oz * 0.7], 0.9, 0.85, P.ironDark, 'iron');
  }
  drawOctSlab(g, bzX, 13, 15, bzZ, 4, 4, 1, P.iron, 'iron');
  drawOctSlab(g, bzX, 16, 17, bzZ, 5, 5, 2, P.iron, 'iron');
  boxSafe(g, bzX - 3, 17, bzZ - 3, bzX + 3, 17, bzZ + 3, P.charcoal, 'stone');
  boxSafe(g, bzX - 2, 18, bzZ - 2, bzX + 2, 18, bzZ + 2, P.coalGlow, 'emissive_rune');
  boxSafe(g, bzX - 1, 19, bzZ - 1, bzX + 1, 20, bzZ + 1, P.warmGlow, 'emissive_rune');

  return finishMil(id, g, ctx);
}

// ============================================================================
// 2. mil_archery_butts_and_quiver_line (~4.2m x 1.8m x 2.0m, vs = 0.025m)
//    Trio of thick braided-straw painted bullseye archery butts mounted on
//    sturdy braced timber A-frames with sticking fletched arrows, timber range
//    rail & leather quiver bucket.
// ============================================================================
export function buildArcheryButtsAndQuiverLine(ctx = {}) {
  const id = 'mil_archery_butts_and_quiver_line';
  const vs = 0.025;
  const mats = [
    'timber', 'endgrain', 'thatch', 'fabric', 'silk',
    'fur', 'feather', 'iron', 'forged_metal', 'foliage', 'soil',
  ];
  const g = makeMilGrid(176, 86, 80, vs, mats);
  const P = makeMilPalettes();
  const cx = 88;
  const cz = 32;

  // Grounded range sleeper rail platform tying all 3 butts, front rail & quiver bucket into 1 connected base
  boxSafe(g, cx - 84, 0, cz - 28, cx + 84, 1, cz + 38, (x, y, z) => {
    const r = hash2(x, z, 41);
    return r > 0.72 ? P.soilDark(x, y, z) : P.soil(x, y, z);
  }, 'soil');
  // Organic irregular trampled range turf clumps along rear and outer flanks (zero polka-dot rhythm)
  for (const [gx, gz, gr] of [
    [cx - 72, cz - 24, 3.6], [cx - 67, cz - 23, 2.3], [cx - 34, cz - 25, 3.2],
    [cx - 12, cz - 23, 2.6], [cx + 18, cz - 25, 3.4], [cx + 24, cz - 23, 2.2],
    [cx + 58, cz - 24, 3.8], [cx + 76, cz - 23, 2.8],
    [cx - 62, cz + 35, 3.0], [cx - 20, cz + 34, 2.4], [cx + 38, cz + 35, 3.2], [cx + 74, cz + 34, 2.6],
  ]) {
    drawCap(g, gx, 2, gz, gr, P.grass, 'foliage');
    if (gr >= 3.2) drawCap(g, gx + 1, 3, gz, gr * 0.45, P.grassLight, 'foliage');
  }
  // Twin heavy horizontal timber sleeper beams seated cleanly at y = 1..3
  boxSafe(g, cx - 80, 1, cz - 14, cx + 80, 3, cz - 9, P.oakDark, 'timber');
  boxSafe(g, cx - 80, 1, cz + 4, cx + 80, 3, cz + 9, P.oakDark, 'timber');
  boxSafe(g, cx - 80, 1, cz + 23, cx + 80, 3, cz + 28, P.oakDark, 'timber');

  // Three thick braided-straw painted bullseye archery butts on braced timber A-frames
  const targetOffsets = [-50, 0, 50];
  const arrowSpecs = [
    // Left butt: tight lower-right cluster + 1 high graze
    [[-3, 2, 0.08, -0.05, P.fletchRed], [6, -5, 0.04, 0.1, P.fletchRed], [-10, 9, -0.09, -0.04, P.fletchIvory]],
    // Center butt: champion bullseye hit + 3 tight inner rings
    [[0, 0, 0.02, 0.02, P.fletchIvory], [4, 4, 0.06, -0.04, P.fletchIvory], [-5, -3, -0.05, 0.06, P.fletchGreen], [11, 6, 0.11, 0.08, P.fletchRed]],
    // Right butt: diagonal group
    [[-2, 1, -0.03, 0.04, P.fletchGreen], [7, 7, 0.09, 0.05, P.fletchGreen], [-8, -9, -0.07, -0.06, P.fletchIvory]],
  ];

  for (let ti = 0; ti < targetOffsets.length; ti += 1) {
    const tx = cx + targetOffsets[ti];
    const ty = 48; // target center height (~1.2m center)
    const tz = cz + 2;
    const tr = 20; // 0.50m radius -> 1.0m diameter stout coiled butt!

    // Braced timber A-frame stand: two splayed front legs + horizontal shelf + heavy rear kickstand strut
    for (const side of [-1, 1]) {
      drawBeam6(g, [tx + side * 19, 2, cz + 6], [tx + side * 7, 74, cz - 1], 1.9, 1.7, P.oakXY, 'timber');
      // Iron foot bracket bolting leg to sleeper
      boxSafe(g, tx + side * 19 - 2, 2, cz + 4, tx + side * 19 + 2, 5, cz + 8, P.iron, 'iron');
    }
    // Lower cradle bar & upper cap crossbar
    boxSafe(g, tx - 20, 26, cz + 2, tx + 20, 29, cz + 6, P.oakLight, 'timber');
    boxSafe(g, tx - 12, 66, cz - 2, tx + 12, 69, cz + 2, P.oakDark, 'timber');
    // Rear diagonal brace anchored back onto the rear sleeper (cz - 12)
    drawBeam6(g, [tx, 3, cz - 12], [tx, 70, cz - 2], 1.9, 1.7, P.oakDark, 'timber');
    boxSafe(g, tx - 3, 2, cz - 14, tx + 3, 6, cz - 9, P.iron, 'iron');
    // Diagonal side struts from rear leg up to front leg midpoints
    drawBeam6(g, [tx, 22, cz - 8], [tx - 14, 30, cz + 4], 1.3, 1.2, P.oakZY, 'timber');
    drawBeam6(g, [tx, 22, cz - 8], [tx + 14, 30, cz + 4], 1.3, 1.2, P.oakZY, 'timber');

    // Thick coiled braided-straw butt drum (pass 1: rear/body straw & leather straps)
    const depth = 11;
    for (let dz = -depth; dz <= -1; dz += 1) {
      for (let dy = -tr; dy <= tr; dy += 1) {
        for (let dx = -tr; dx <= tr; dx += 1) {
          const dist = Math.hypot(dx, dy);
          if (dist > tr + 0.15) continue;
          const tiltZ = Math.round(dy * -0.09);
          const wz = tz + dz + 6 + tiltZ;
          const wy = ty + dy;
          const wx = tx + dx;
          const isStrap = dz === -4 || dz === -8;
          const ringBand = Math.floor(dist / 3) % 2 === 0;
          if (isStrap && dist >= tr - 1.2) {
            setSafe(g, wx, wy, wz, P.leather, 'fur');
          } else {
            setSafe(g, wx, wy, wz, ringBand ? P.straw : P.strawShade, 'thatch');
          }
        }
      }
    }
    // Pass 2: Crisp painted bullseye canvas face written strictly forward of straw (zero Z-step overwrite!)
    for (let dy = -tr; dy <= tr; dy += 1) {
      for (let dx = -tr; dx <= tr; dx += 1) {
        const dist = Math.hypot(dx, dy);
        if (dist > tr + 0.15) continue;
        const tiltZ = Math.round(dy * -0.09);
        const wz = tz + 7 + tiltZ;
        const wy = ty + dy;
        const wx = tx + dx;
        let col;
        let mat = 'fabric';
        if (dist <= 3.6) {
          col = P.goldTrim;
          mat = 'silk';
        } else if (dist <= 7.8) {
          col = P.crimsonBright;
          mat = 'silk';
        } else if (dist <= 11.8) {
          col = P.ivoryCanvas;
          mat = 'fabric';
        } else if (dist <= 15.8) {
          col = P.targetDark;
          mat = 'silk';
        } else if (dist <= 18.6) {
          col = P.ivoryShade;
          mat = 'fabric';
        } else {
          col = P.straw;
          mat = 'thatch';
        }
        // Bridge 1 vox back whenever tilt jumps so face stays 100% solid 6-connected
        setSafe(g, wx, wy, wz - 1, col, mat);
        setSafe(g, wx, wy, wz, col, mat);
      }
    }
    // Iron top boss cap & twin hanging rope tie-loops securing butt to A-frame crossbar
    boxSafe(g, tx - 3, ty + tr, tz - 1, tx + 3, ty + tr + 2, tz + 3, P.rope, 'thatch');
    boxSafe(g, tx - 1, ty + tr + 2, tz - 1, tx + 1, ty + tr + 4, tz + 1, P.iron, 'iron');

    // Sticking fletched arrows pinned firmly into the bullseye face
    for (const [ax, ay, yaw, pitch, fletchFn] of arrowSpecs[ti]) {
      const hitZ = tz + 7 + Math.round(ay * -0.09);
      const sx = tx + ax;
      const sy = ty + ay;
      // Tip seated inside straw (dz = -2) to nock extending forward (+Z = 18 voxels = 0.45m!)
      const ex = sx + yaw * 18;
      const ey = sy + pitch * 18 + 2.5;
      const ez = hitZ + 18;
      // Steel bodkin tip embedded at target face
      boxSafe(g, sx - 1, sy, hitZ - 1, sx + 1, sy, hitZ + 1, P.steelBright, 'forged_metal');
      // 6-connected birch arrow shaft
      drawBeam6(g, [sx, sy, hitZ], [ex, ey, ez], 0.7, 0.7, P.ashWood, 'timber');
      // 3-fin crisp feather fletching near nock
      for (const [fx, fy] of [[1, 0], [-1, 0], [0, 1]]) {
        drawBeam6(
          g,
          [lerp(sx, ex, 0.76) + fx, lerp(sy, ey, 0.76) + fy, lerp(hitZ, ez, 0.76)],
          [ex + fx * 1.4, ey + fy * 1.4, ez - 1],
          0.65, 0.55, fletchFn, 'feather'
        );
      }
      setSafe(g, ex, ey, ez, P.endgrain, 'endgrain');
    }
  }

  // Front low mortised timber range rail (clear unobstructed sightline to bullseyes!)
  const railZ = cz + 25;
  const railPosts = [cx - 72, cx - 26, cx + 26, cx + 72];
  for (let pi = 0; pi < railPosts.length; pi += 1) {
    const px = railPosts[pi];
    const h = pi === 0 ? 34 : 20;
    boxSafe(g, px - 2, 2, railZ - 2, px + 2, h, railZ + 2, P.oakXY, 'timber');
    boxSafe(g, px - 3, h + 1, railZ - 3, px + 3, h + 2, railZ + 3, P.endgrain, 'endgrain');
    setSafe(g, px, h + 3, railZ, P.iron, 'iron');
  }
  // Horizontal rail bars (with gap right-of-center? No, crisp full range bar at y = 14..16 so butts at y = 28..68 shine unobstructed!)
  boxSafe(g, cx - 70, 14, railZ - 1, cx + 70, 16, railZ + 1, P.oakLight, 'timber');
  boxSafe(g, cx - 70, 6, railZ - 1, cx + 70, 8, railZ + 1, P.oakDark, 'timber');

  // Range-line Morningstar wind pennant hanging off tall left rail post
  drawWavingPennantX(g, {
    xHoist: cx - 70,
    dir: 1,
    length: 18,
    yTop: 32,
    yBot: 23,
    cz: railZ,
    thickness: 2,
    swayFn: (u) => Math.sin(u * Math.PI * 2.0) * 1.4,
    cellFn: (u, v) => {
      if (u > 0.68 && Math.abs(v - 0.5) < (u - 0.68) * 1.55) return null;
      return { color: v < 0.25 || v > 0.75 ? P.goldTrim : P.crimsonBright, mat: 'silk' };
    },
  });

  // Grounded iron-hooped leather quiver bucket brimming with spare fletched arrows (+X side)
  const qx = cx + 61;
  const qz = cz + 17;
  drawCylinderY(g, qx, 2, 18, qz, 6.2, P.leather, 'fur');
  // Hollow upper lip rim
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      if (Math.hypot(dx, dy) <= 4.5) {
        clearSafe(g, qx + dx, 18, qz + dy);
        clearSafe(g, qx + dx, 17, qz + dy);
      }
    }
  }
  // Iron barrel hoops hugging leather quiver wall (continuous 6-connected ring)
  for (const hy of [5, 13, 17]) {
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 5.7 && d <= 6.8) {
          setSafe(g, qx + dx, hy, qz + dz, P.iron, 'iron');
        }
      }
    }
  }
  // 9 fanned spare arrows sprouting from bucket
  const quiverArrows = [
    [-2, -2, -5, -4, P.fletchRed], [2, -1, 5, -3, P.fletchIvory], [0, 2, 1, 5, P.fletchGreen],
    [-3, 1, -6, 3, P.fletchIvory], [3, 2, 6, 4, P.fletchRed], [-1, 0, -2, -2, P.fletchGreen],
    [1, 1, 3, -1, P.fletchRed], [0, -3, 0, -5, P.fletchIvory], [2, 0, 4, 2, P.fletchGreen],
  ];
  for (const [bx, bz, dx, dz, fFn] of quiverArrows) {
    const base = [qx + bx, 15, qz + bz];
    const tip = [qx + bx + dx, 36 + (Math.abs(bx + bz) % 4), qz + bz + dz];
    drawBeam6(g, base, tip, 0.7, 0.7, P.ashWood, 'timber');
    drawBeam6(g, [lerp(base[0], tip[0], 0.78), lerp(base[1], tip[1], 0.78), lerp(base[2], tip[2], 0.78)], tip, 1.0, 0.85, fFn, 'feather');
  }

  // Leaning carved yew recurve bow resting cleanly against the right rail post
  const bowBaseX = cx + 72;
  drawBeam6(g, [bowBaseX - 5, 2, railZ - 5], [bowBaseX - 2, 39, railZ - 1], 1.1, 0.9, P.oakLight, 'timber', { bendZ: -5.5 });
  drawBeam6(g, [bowBaseX - 5, 2, railZ - 5], [bowBaseX - 2, 39, railZ - 1], 0.55, 0.55, P.rope, 'thatch');

  return finishMil(id, g, ctx);
}

// ============================================================================
// 3. mil_sword_sparring_dummy_pell (~2.6m x 2.0m x 2.2m, vs = 0.025m)
//    Heavy oak quintain sparring dummy wearing battered iron kettle-helm,
//    nailed heater-shield arm, weighted sandbag counterbalance & adjacent
//    wooden practice-sword rack.
// ============================================================================
export function buildSwordSparringDummyPell(ctx = {}) {
  const id = 'mil_sword_sparring_dummy_pell';
  const vs = 0.025;
  const mats = [
    'timber', 'endgrain', 'thatch', 'fur', 'fabric',
    'silk', 'iron', 'forged_metal', 'brass', 'sand', 'soil', 'foliage',
  ];
  const g = makeMilGrid(112, 92, 88, vs, mats);
  const P = makeMilPalettes();
  const cx = 56;
  const cz = 44;

  // Grounded packed-sand sparring pit apron enclosed by timber curb (2.6m x 2.0m)
  boxSafe(g, cx - 50, 0, cz - 36, cx + 50, 1, cz + 36, (x, y, z) => {
    const dist = Math.hypot((x - cx) * 0.8, z - cz);
    if (dist > 44) return P.soil(x, y, z);
    return hash2(x, z, 53) > 0.65 ? P.sandWet(x, y, z) : P.sand(x, y, z);
  }, 'sand');
  // Timber curb frame pinning the sparring pit neatly at ground level
  boxSafe(g, cx - 51, 0, cz - 37, cx + 51, 3, cz - 34, P.oakDark, 'timber');
  boxSafe(g, cx - 51, 0, cz + 34, cx + 51, 3, cz + 37, P.oakDark, 'timber');
  boxSafe(g, cx - 51, 0, cz - 36, cx - 48, 3, cz + 36, P.oakDark, 'timber');
  boxSafe(g, cx + 48, 0, cz - 36, cx + 51, 3, cz + 36, P.oakDark, 'timber');
  // Subtle dry grass/moss tufts outside corners
  for (const [gx, gz, gr] of [
    [cx - 46, cz - 32, 2.5], [cx + 46, cz + 30, 2.7], [cx - 45, cz + 31, 2.4], [cx + 46, cz - 31, 2.5],
  ]) {
    drawCap(g, gx, 2, gz, gr, P.grass, 'foliage');
  }

  // Heavy oak X-frame quintain plinth (left-of-center: px = cx - 16)
  const px = cx - 16;
  const pz = cz;
  boxSafe(g, px - 22, 1, pz - 4, px + 22, 5, pz + 4, P.oakXY, 'timber');
  boxSafe(g, px - 4, 1, pz - 22, px + 4, 5, pz + 22, P.oakZY, 'timber');
  // Corner iron anchor plates
  for (const [ox, oz] of [[-20, 0], [20, 0], [0, -20], [0, 20]]) {
    boxSafe(g, px + ox - 2, 5, pz + oz - 2, px + ox + 2, 6, pz + oz + 2, P.iron, 'iron');
  }
  // Massive upright ringed oak pell post (y = 5..74)
  drawCylinderY(g, px, 5, 74, pz, 5.2, (x, y, z) => (y >= 73 ? P.endgrain(x, y, z) : P.oakXY(x, y, z)), 'timber');
  // Four diagonal knee-braces bolted into X-frame
  for (const [dx, dz] of [[-18, 0], [18, 0], [0, -18], [0, 18]]) {
    drawBeam6(g, [px + dx, 5, pz + dz], [px + dx * 0.25, 25, pz + dz * 0.25], 2.0, 1.8, P.oakDark, 'timber');
  }
  // Iron base collar & waist pivot collar
  drawCylinderY(g, px, 24, 27, pz, 5.8, P.iron, 'iron');

  // Sculpted wrapped-straw & scarred leather sparring dummy torso (y = 33..58)
  for (let y = 33; y <= 58; y += 1) {
    const v = (y - 33) / 25;
    // Barrel chest widens at shoulders, tapers slightly at waist
    const rx = 8.5 + Math.sin(v * Math.PI * 0.85) * 2.5;
    const rz = 6.8 + Math.sin(v * Math.PI * 0.85) * 1.8;
    for (let dz = -Math.ceil(rz + 1); dz <= Math.ceil(rz + 1); dz += 1) {
      for (let dx = -Math.ceil(rx + 1); dx <= Math.ceil(rx + 1); dx += 1) {
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;
        // Exposed straw padding peeks through lower/upper bands & diagonal battle scars
        const isBelt = y >= 37 && y <= 40;
        const isChestBand = y >= 47 && y <= 50;
        const isSlash = dz > 3 && Math.abs((dx + y) - 52) <= 1 && y >= 42 && y <= 54;
        if (isBelt || isChestBand) {
          setSafe(g, px + dx, y, pz + dz, P.leatherDark, 'fur');
        } else if (isSlash) {
          setSafe(g, px + dx, y, pz + dz, P.endgrainDark, 'endgrain');
        } else if (y <= 35 || y >= 56) {
          setSafe(g, px + dx, y, pz + dz, P.straw, 'thatch');
        } else {
          setSafe(g, px + dx, y, pz + dz, P.burlap, 'fabric');
        }
      }
    }
  }
  // Brass belt buckle & coiled rope shoulder lashing
  boxSafe(g, px - 2, 37, pz + 8, px + 2, 40, pz + 9, P.brassBright, 'brass');
  drawCylinderY(g, px, 32, 33, pz, 8.8, P.rope, 'thatch');
  drawCylinderY(g, px, 58, 59, pz, 6.2, P.rope, 'thatch');

  // Carved oak head block + battered forged-iron kettle-helm (y = 60..84)
  drawCylinderY(g, px, 60, 72, pz, 5.2, (x, y, z) => {
    const isEyeBand = y === 67 && z > pz + 3 && Math.abs(x - px) <= 3;
    return isEyeBand ? P.endgrainDark(x, y, z) : P.oakLight(x, y, z);
  }, 'timber');
  // Battered iron kettle-helm dome + broad flared sloping brim
  for (let y = 71; y <= 83; y += 1) {
    const t = (y - 71) / 12;
    const r = y === 71 ? 9.8 : (y === 72 ? 8.6 : Math.max(1.5, Math.cos(t * Math.PI * 0.48) * 6.8));
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.1) {
          // Slight sword-dent bright steel scar on front-right dome
          const isDent = dz >= 2 && dx >= 2 && dx <= 4 && y >= 76 && y <= 78;
          const isRim = y === 71 && Math.hypot(dx, dz) >= 8.2;
          setSafe(g, px + dx, y, pz + dz, isDent ? P.steelBright : (isRim ? P.ironDark : P.iron), isDent ? 'forged_metal' : 'iron');
        }
      }
    }
  }
  // Brass helmet crest rivet & leather chin-strap loops hugging the oak neck
  boxSafe(g, px - 1, 84, pz - 1, px + 1, 85, pz + 1, P.brassBright, 'brass');
  for (const side of [-1, 1]) {
    drawBeam6(g, [px + side * 6, 71, pz + 1], [px + side * 4, 62, pz + 4], 0.7, 0.7, P.leatherDark, 'fur');
  }

  // Heavy oak rotating cross-arm spanning X at shoulder height (y = 52..55)
  const armY = 53;
  boxSafe(g, px - 28, armY - 1, pz - 2, px + 28, armY + 2, pz + 2, P.oakDark, 'timber');
  boxSafe(g, px - 29, armY - 2, pz - 3, px - 25, armY + 3, pz + 3, P.iron, 'iron');
  boxSafe(g, px + 25, armY - 2, pz - 3, px + 29, armY + 3, pz + 3, P.iron, 'iron');
  // Center rotating iron hub collar
  boxSafe(g, px - 6, armY - 3, pz - 7, px + 6, armY + 4, pz + 7, P.ironDark, 'iron');

  // Left arm (-X): Nailed Morningstar heater-shield bolted onto cross-arm tip
  const shX = px - 27;
  const shZ = pz + 4;
  for (let dy = -11; dy <= 10; dy += 1) {
    const hw = dy < -1 ? Math.max(0, Math.round(9.0 * ((dy + 11) / 10))) : 8;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const curveZ = Math.round((1 - (dx / 9) * (dx / 9)) * 2.0);
      const isRim = Math.abs(dx) === hw || dy === 10 || dy <= -10;
      const isCross = Math.abs(dx) <= 1 || Math.abs(dy - 1) <= 1;
      const isNail = isRim && ((dx + dy) % 5 === 0);
      const col = isNail ? P.brassBright : (isRim ? P.iron : (isCross ? P.goldTrim : (dx < 0 ? P.crimsonBright : P.ivoryCanvas)));
      const mat = isNail ? 'brass' : (isRim ? 'forged_metal' : 'silk');
      setSafe(g, shX + dx, armY + dy, shZ + curveZ, col, mat);
      setSafe(g, shX + dx, armY + dy, shZ + curveZ - 1, P.oakDark, 'timber');
    }
  }
  // Compact shield boss & stout oak arm bracket bridging straight back to cross-arm
  boxSafe(g, shX - 1, armY, shZ + 2, shX + 1, armY + 2, shZ + 3, P.steelBright, 'forged_metal');
  boxSafe(g, shX - 2, armY - 1, pz, shX + 2, armY + 2, shZ + 1, P.iron, 'iron');

  // Right arm (+X): Weighted sandbag counterbalance hung cleanly on swivel iron chain & brass hook
  const sbX = px + 27;
  boxSafe(g, sbX - 1, armY - 2, pz - 1, sbX + 1, armY, pz + 1, P.brassBright, 'brass');
  drawBeam6(g, [sbX, armY - 2, pz], [sbX, 39, pz], 0.72, 0.72, P.iron, 'iron');
  drawCylinderY(g, sbX, 37, 39, pz, 2.4, P.rope, 'thatch');
  // Plump teardrop burlap sandbag
  for (let y = 24; y <= 37; y += 1) {
    const v = (y - 24) / 13;
    const r = Math.max(1.8, Math.sin(Math.pow(v, 0.7) * Math.PI * 0.92) * 5.6 + (1 - v) * 2.2);
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.1) {
          setSafe(g, sbX + dx, y, pz + dz, y === 35 ? P.leather : P.burlap, y === 35 ? 'fur' : 'fabric');
        }
      }
    }
  }

  // Adjacent wooden practice-sword rack (+X side, grounded on shared sand pit apron!)
  const rx = cx + 31;
  const rz = cz + 6;
  // Twin A-frame oak uprights
  for (const dzOff of [-15, 15]) {
    const zPos = rz + dzOff;
    boxSafe(g, rx - 8, 1, zPos - 2, rx + 8, 4, zPos + 2, P.oakDark, 'timber');
    drawBeam6(g, [rx - 6, 3, zPos], [rx - 1, 36, zPos], 1.5, 1.3, P.oakXY, 'timber');
    drawBeam6(g, [rx + 6, 3, zPos], [rx + 1, 36, zPos], 1.5, 1.3, P.oakXY, 'timber');
    boxSafe(g, rx - 2, 35, zPos - 2, rx + 2, 37, zPos + 2, P.iron, 'iron');
  }
  // Notched horizontal top & lower weapon rails
  boxSafe(g, rx - 2, 31, rz - 15, rx + 2, 33, rz + 15, P.oakLight, 'timber');
  boxSafe(g, rx - 6, 8, rz - 15, rx + 6, 10, rz + 15, P.oakLight, 'timber');

  // 4 carved wooden practice swords (wasters) racked cleanly across both rails
  for (let si = 0; si < 4; si += 1) {
    const sz = rz - 10 + si * 7;
    // Blunt pale ash blade leaning up-right into top notch
    drawBeam6(g, [rx + 3, 10, sz], [rx - 1, 46 + (si % 2) * 3, sz], 0.9, 0.7, P.ashWood, 'timber');
    // Dark oak crossguard
    boxSafe(g, rx - 1, 41 + (si % 2) * 3, sz - 3, rx, 42 + (si % 2) * 3, sz + 3, P.oakDark, 'timber');
    // Leather-wrapped grip + round brass/oak pommel
    drawBeam6(g, [rx - 1, 43 + (si % 2) * 3, sz], [rx - 2, 50 + (si % 2) * 3, sz], 0.85, 0.85, P.leather, 'fur');
    boxSafe(g, rx - 3, 50 + (si % 2) * 3, sz - 1, rx - 1, 52 + (si % 2) * 3, sz + 1, P.brass, 'brass');
  }

  // Timber chopping stump holding a battered spare iron training buckler beside front-right corner
  const stX = cx + 26;
  const stZ = cz - 21;
  drawCylinderY(g, stX, 1, 13, stZ, 6.2, (x, y, z) => (y === 13 ? P.endgrain(x, y, z) : P.oakDark(x, y, z)), 'timber');
  // Small round iron-rimmed wooden buckler resting flat on stump
  drawCap(g, stX, 14, stZ, 5.2, P.oakLight, 'timber');
  for (let a = 0; a < 20; a += 1) {
    const ang = (a / 20) * Math.PI * 2;
    setSafe(g, stX + Math.round(Math.cos(ang) * 5.2), 14, stZ + Math.round(Math.sin(ang) * 5.2), P.iron, 'iron');
  }
  drawCap(g, stX, 15, stZ, 1.8, P.steelBright, 'forged_metal');

  return finishMil(id, g, ctx);
}

export const MILITARY_CAMP_A_BUILDERS = Object.freeze({
  mil_morningstar_knight_command_pavilion: buildMorningstarKnightCommandPavilion,
  mil_archery_butts_and_quiver_line: buildArcheryButtsAndQuiverLine,
  mil_sword_sparring_dummy_pell: buildSwordSparringDummyPell,
});
