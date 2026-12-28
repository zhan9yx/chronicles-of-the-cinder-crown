/**
 * @file src/content/packs/props_civic/regional_signage_and_roadside/waymarkersA.js
 * Shared pure-JS micro-voxel sculpting primitives + first 3 Polity Corridor & Roadside
 * Waymarker builders for `pack_regional_signage_and_roadside`:
 *   1. rds_morningstar_heraldic_milestone   (kingdom_morningstar)
 *   2. rds_copperanvil_brass_waymarker_post (commonwealth_copperanvil)
 *   3. rds_emeraldbough_woven_bough_wayarch (concord_emerald_bough)
 *
 * Zero Three.js imports, zero matte_voxel fallbacks, zero static water,
 * strictly 6-connected and grounded at y === 0 (rawPruned === 0).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const CANONICAL_WAYMARKER_MATERIALS = Object.freeze(new Set([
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

export function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 29) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  ) >>> 0;
}

function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeWaymarkerGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  for (const key of cleanKeys) {
    if (!CANONICAL_WAYMARKER_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_regional_signage_and_roadside`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

export function makeWaymarkerPalettes() {
  return {
    // Morningstar royal limestone & slate-gold
    limeXY: paint('ashlar', 0xd6cfc0, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.05 }),
    limeZY: paint('ashlar', 0xcdc6b6, { plane: 'zy', courseH: 5, blockD: 10, variance: 0.05 }),
    limeXZ: paint('ashlar', 0xded7c8, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.05 }),
    limeDark: paint('ashlar', 0x9b9485, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    limePlinth: paint('ashlar', 0x7d7a72, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    limePlinthXZ: paint('ashlar', 0x86837b, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.08 }),
    royalBlueGlaze: paint('glaze', 0x2c4b74, { variance: 0.06 }),
    royalBlueDark: paint('glaze', 0x1e3554, { variance: 0.06 }),
    gildedBrass: paint('metal', 0xd4a442, { variance: 0.06 }),
    gildedBright: paint('metal', 0xe5be62, { variance: 0.05 }),
    // Copperanvil dwarven basalt/granite & bronze foundry
    graniteXY: paint('ashlar', 0x61666f, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    graniteZY: paint('ashlar', 0x585d66, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.08 }),
    graniteXZ: paint('ashlar', 0x6a6f78, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    basaltDark: paint('ashlar', 0x3b4048, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 }),
    bronze: paint('metal', 0x9b7038, { variance: 0.08 }),
    bronzeDark: paint('metal', 0x6e4e26, { variance: 0.08 }),
    copper: paint('metal', 0xb66d42, { variance: 0.08 }),
    copperDark: paint('metal', 0x824c2d, { variance: 0.07 }),
    verdigris: paint('metal', 0x4c8274, { variance: 0.09 }),
    verdigrisLight: paint('metal', 0x69a190, { variance: 0.08 }),
    verdigrisDark: paint('metal', 0x365e54, { variance: 0.08 }),
    // Forged metals
    iron: paint('metal', 0x3c4149, { variance: 0.07 }),
    ironDark: paint('metal', 0x262a30, { variance: 0.06 }),
    steel: paint('metal', 0x9aa4b2, { variance: 0.06 }),
    steelEdge: paint('metal', 0xbec7d4, { variance: 0.05 }),
    rustIron: paint('metal', 0x59423a, { variance: 0.09 }),
    // Timber & woods
    oakXY: paint('timber', 0x6e4b2e, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.09 }),
    oakZY: paint('timber', 0x634328, { plane: 'zy', plankW: 3, plankLen: 20, variance: 0.09 }),
    oakXZ: paint('timber', 0x7a5435, { plane: 'xz', plankW: 3, plankLen: 20, variance: 0.08 }),
    oakDarkXY: paint('timber', 0x49311e, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 }),
    oakLight: paint('timber', 0x966e46, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.07 }),
    larchDark: paint('timber', 0x44352a, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    larchMid: paint('timber', 0x5c4637, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    saltOakXY: paint('timber', 0x6c6053, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.10 }),
    saltOakDark: paint('timber', 0x4a4238, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.09 }),
    saltTeak: paint('timber', 0x7c5c40, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    birchLight: paint('timber', 0xd0c3a6, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.06 }),
    carvedLeafWood: paint('timber', 0x86613b, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.06 }),
    endgrain: paint('endgrain', 0xb68a58, { variance: 0.08 }),
    endgrainLight: paint('endgrain', 0xc99f6e, { variance: 0.06 }),
    // Steppe lacquered wood & silk (all channels <= 0xf0)
    crimsonLacquer: paint('glaze', 0x9c2824, { variance: 0.07 }),
    crimsonDeep: paint('glaze', 0x6f1a18, { variance: 0.06 }),
    ochreLacquer: paint('glaze', 0xc4842c, { variance: 0.07 }),
    ochreDark: paint('glaze', 0x945f1c, { variance: 0.07 }),
    tealLacquer: paint('glaze', 0x2c787c, { variance: 0.07 }),
    ivoryLacquer: paint('glaze', 0xdccdb0, { variance: 0.05 }),
    silkCrimson: paint('silk', 0x9e2a26, { variance: 0.07 }),
    silkOchre: paint('silk', 0xc98c2e, { variance: 0.06 }),
    silkTeal: paint('silk', 0x2e7e82, { variance: 0.07 }),
    silkCream: paint('silk', 0xdfd3ba, { variance: 0.05 }),
    boomCream: paint('timber', 0xd8cbb2, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.05 }),
    boomRed: paint('timber', 0x8e332c, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.06 }),
    // Stone / coastal / earth
    coralStone: paint('ashlar', 0xb2ad9f, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.10 }),
    coralWet: paint('ashlar', 0x6e736e, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.10 }),
    steppeStone: paint('ashlar', 0x997c5c, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.10 }),
    steppeStoneDark: paint('ashlar', 0x6c553e, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.10 }),
    soilRich: paint('plaster', 0x4b3b2b, { plane: 'xz', variance: 0.10 }),
    soilSteppe: paint('plaster', 0x7b5b3c, { plane: 'xz', variance: 0.09 }),
    snow: paint('plaster', 0xd2dce6, { plane: 'xz', variance: 0.05 }),
    // Rope / hemp / horsehair
    rope: paint('thatch', 0xa68959, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    ropeTar: paint('thatch', 0x5c4a35, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    maneDark: paint('fur', 0x3a2c22, { variance: 0.10 }),
    maneCream: paint('fur', 0xcbbca0, { variance: 0.08 }),
    // Foliage & blossoms
    ivyDark: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x2d592b : 0x386b33,
    ivyMid: (x, y, z) => ((x * 5 + y * 3 + z * 11) & 1) === 0 ? 0x3f7b3a : 0x4f8e42,
    ivyLight: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x66a64c : 0x78b85a,
    moss: (x, y, z) => ((x * 7 + y + z * 3) & 1) === 0 ? 0x496b34 : 0x5a7f40,
    seaMoss: (x, y, z) => ((x * 5 + y * 3 + z) & 1) === 0 ? 0x3c6652 : 0x4b7862,
    blossomWhite: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe6e0cf : 0xf0e9d8,
    blossomGold: (x, y, z) => ((x + z) & 1) === 0 ? 0xe5bc4f : 0xd69e38,
    blossomPink: (x, y, z) => ((x + y) & 1) === 0 ? 0xd98fa6 : 0xe4afc0,
    // Glass & emissive cores
    warmGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xedd58c : 0xe2c26f,
    emberGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xefa763 : 0xe48942,
    coldGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x99d6eb : 0x7bc2de,
    dewGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xa3e6d6 : 0x82d4c2,
    warmGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffb848 : 0xffdc78,
    emberGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff7a2e : 0xffb547,
    coldGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x4cc4f0 : 0x8ce2ff,
    dewGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5be8c8 : 0xa3fce6,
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
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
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

/**
 * Chamfered octagonal slab across `y0..y1`.
 */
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
 * 6-connected Bresenham/supercover thick tapered beam — bridges every intermediate axis step
 * so thin chains, ropes, vines, rays, spokes, and silk streamers never lose connectivity.
 */
export function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 1.8));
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
        setSafe(g, px, py, pz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.14) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

/**
 * Draw a 6-connected polyline through 3D control points `[[x, y, z, r], ...]`.
 */
export function drawPolyline(g, pts, colorFn, matKey) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    drawBeam(g, [a[0], a[1], a[2]], [b[0], b[1], b[2]], a[3], b[3], colorFn, matKey);
  }
}

/**
 * Draw a sculpted cage lantern hanging downward from anchor `(cx, yTop, cz)`.
 * Every rib, roof cap, floor plate, glowing core, and glass pane is 6-connected.
 */
export function drawCageLantern(g, cx, yTop, cz, opts = {}) {
  const half = opts.half ?? 4;
  const bodyH = opts.bodyH ?? 8;
  const chainLen = opts.chainLen ?? 4;
  const ironFn = opts.ironFn;
  const frameMat = opts.frameMat ?? 'iron';
  const chainMat = opts.chainMat ?? frameMat;
  const trimFn = opts.trimFn ?? ironFn;
  const trimMat = opts.trimMat ?? frameMat;
  const glassFn = opts.glassFn;
  const glowFn = opts.glowFn;
  const capH = opts.capH ?? 3;

  // Vertical hanging chain/rod strictly 6-connected
  for (let dy = 0; dy <= chainLen; dy += 1) {
    setSafe(g, cx, yTop - dy, cz, ironFn, chainMat);
    if (dy % 2 === 1) {
      setSafe(g, cx + 1, yTop - dy, cz, ironFn, chainMat);
    }
  }
  const roofTop = yTop - chainLen;
  // Finial ring + pyramidal stepped cap
  setSafe(g, cx, roofTop, cz, trimFn, trimMat);
  for (let i = 0; i <= capH; i += 1) {
    const r = Math.min(half + 1, 1 + Math.round((i / Math.max(1, capH)) * half));
    const y = roofTop - 1 - i;
    boxSafe(g, cx - r, y, cz - r, cx + r, y, cz + r, i === capH ? ironFn : trimFn, i === capH ? frameMat : trimMat);
  }
  const yRoof = roofTop - 1 - capH;
  const yFloor = yRoof - bodyH;

  // Corner mullions + bottom floor plate
  for (const sx of [-half, half]) {
    for (const sz of [-half, half]) {
      boxSafe(g, cx + sx, yFloor, cz + sz, cx + sx, yRoof, cz + sz, ironFn, frameMat);
    }
  }
  boxSafe(g, cx - half - 1, yFloor, cz - half - 1, cx + half + 1, yFloor, cz + half + 1, ironFn, frameMat);
  boxSafe(g, cx - half + 1, yFloor - 1, cz - half + 1, cx + half - 1, yFloor - 1, cz + half - 1, trimFn, trimMat);
  setSafe(g, cx, yFloor - 2, cz, ironFn, frameMat);

  // Glass envelope & glowing inner core seated directly on floor plate
  for (let y = yFloor + 1; y < yRoof; y += 1) {
    for (let dx = -half + 1; dx <= half - 1; dx += 1) {
      setSafe(g, cx + dx, y, cz - half, glassFn, 'glass');
      setSafe(g, cx + dx, y, cz + half, glassFn, 'glass');
    }
    for (let dz = -half + 1; dz <= half - 1; dz += 1) {
      setSafe(g, cx - half, y, cz + dz, glassFn, 'glass');
      setSafe(g, cx + half, y, cz + dz, glassFn, 'glass');
    }
  }
  const coreR = Math.max(1, half - 2);
  for (let y = yFloor + 1; y <= yRoof - 2; y += 1) {
    for (let dz = -coreR; dz <= coreR; dz += 1) {
      for (let dx = -coreR; dx <= coreR; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= coreR + (y === yFloor + 1 || y === yFloor + 2 ? 1 : 0)) {
          setSafe(g, cx + dx, y, cz + dz, glowFn, 'emissive_rune');
        }
      }
    }
  }
}

/**
 * Shared finalizer: prunes disconnected floating voxels (`policy: 'ground'`), records exact
 * `rawPruned` + `droppedVoxels` counts on both handle and `userData`, and calls `finish()`.
 */
export function finishWaymarker(id, g, ctx = {}, extra = {}) {
  const beforeCount = g.countOccupied ? g.countOccupied() : countOccupiedCells(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = g.countOccupied ? g.countOccupied() : countOccupiedCells(g);
  const rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (beforeCount - afterCount))
  );
  const handle = finish(id, g, ctx, {
    ...extra,
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: afterCount,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = afterCount;
  }
  return handle;
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

// ============================================================================
// 1. rds_morningstar_heraldic_milestone (~1.4m x 1.4m x 3.2m, vs = 0.025m)
//    Carved white-limestone royal road obelisk with gilded brass sun-crown
//    crest, stepped plinth, royal enameled shield & warm wrought-iron lantern arm.
// ============================================================================
export function buildMorningstarHeraldicMilestone(ctx = {}) {
  const id = 'rds_morningstar_heraldic_milestone';
  const vs = 0.025;
  const mats = ['ashlar', 'stone', 'glaze', 'timber', 'brass', 'iron', 'forged_metal', 'glass', 'emissive_rune', 'foliage'];
  const g = makeWaymarkerGrid(72, 138, 64, vs, mats);
  const P = makeWaymarkerPalettes();
  const cx = 28;
  const cz = 32;

  // Stepped octagonal white-limestone plinth grounded solidly at y = 0..1
  drawOctSlab(g, cx, 0, 5, cz, 22, 22, 8, (x, y, z) => y <= 1 ? P.limePlinth(x, y, z) : (y === 5 ? P.limePlinthXZ(x, y, z) : P.limeDark(x, y, z)), 'stone');
  drawOctSlab(g, cx, 6, 12, cz, 18, 18, 6, (x, y, z) => y === 12 ? P.limeXZ(x, y, z) : P.limeXY(x, y, z), 'ashlar');
  // Molded cornice collar & carved stone plinth cap
  drawOctSlab(g, cx, 13, 15, cz, 16, 16, 5, P.limeDark, 'ashlar');
  drawOctSlab(g, cx, 16, 18, cz, 14, 14, 4, P.limeXZ, 'ashlar');

  // Four tiny stone corner bollards around step edge for royal highway grandeur
  for (const sx of [-17, 17]) {
    for (const sz of [-17, 17]) {
      boxSafe(g, cx + sx - 1, 6, cz + sz - 1, cx + sx + 1, 9, cz + sz + 1, P.limeDark, 'stone');
      setSafe(g, cx + sx, 10, cz + sz, P.gildedBrass, 'brass');
    }
  }

  // Lower carved pedestal dado (y = 19..40) with recessed inset panels on all 4 faces
  boxSafe(g, cx - 12, 19, cz - 12, cx + 12, 39, cz + 12, (x, y, z) => (Math.abs(x - cx) > 9 ? P.limeZY(x, y, z) : P.limeXY(x, y, z)), 'ashlar');
  // Corner chamfer bevel pilasters
  for (const sx of [-12, 12]) {
    for (const sz of [-12, 12]) {
      boxSafe(g, cx + sx, 19, cz + sz, cx + sx, 39, cz + sz, P.limeDark, 'stone');
    }
  }
  // Recessed royal oak-trimmed panels on +Z / -Z / +X / -X
  for (const side of [-1, 1]) {
    const zp = cz + side * 12;
    boxSafe(g, cx - 7, 23, zp, cx + 7, 35, zp, P.limeDark, 'stone');
    boxSafe(g, cx - 5, 25, zp, cx + 5, 33, zp, P.royalBlueDark, 'glaze');
    boxSafe(g, cx - 4, 26, zp, cx + 4, 32, zp, P.royalBlueGlaze, 'glaze');
    // Raised gilded brass lozenge / diamond pip on panel
    setSafe(g, cx, 29, zp + side, P.gildedBright, 'brass');
    setSafe(g, cx - 1, 29, zp + side, P.gildedBrass, 'brass');
    setSafe(g, cx + 1, 29, zp + side, P.gildedBrass, 'brass');
    setSafe(g, cx, 30, zp + side, P.gildedBrass, 'brass');
    setSafe(g, cx, 28, zp + side, P.gildedBrass, 'brass');

    const xp = cx + side * 12;
    boxSafe(g, xp, 23, cz - 7, xp, 35, cz + 7, P.limeDark, 'stone');
    boxSafe(g, xp, 25, cz - 5, xp, 33, cz + 5, P.oakXY, 'timber');
    setSafe(g, xp + side, 29, cz, P.gildedBrass, 'brass');
  }

  // Moulded brass stringcourse ring & projecting stone cornice at waist
  boxSafe(g, cx - 14, 40, cz - 14, cx + 14, 42, cz + 14, P.limeXZ, 'ashlar');
  boxSafe(g, cx - 13, 43, cz - 13, cx + 13, 44, cz + 13, P.gildedBrass, 'brass');

  // Tapered fluted limestone obelisk shaft (y = 45..96)
  for (let y = 45; y <= 96; y += 1) {
    const t = (y - 45) / 51;
    const h = Math.round(lerp(11, 7.2, t));
    const isBand = y === 62 || y === 63 || y === 84 || y === 85;
    for (let dz = -h; dz <= h; dz += 1) {
      for (let dx = -h; dx <= h; dx += 1) {
        if (Math.abs(dx) === h && Math.abs(dz) === h && h >= 7) continue; // chamfered edges
        // Shallow central vertical flute groove on sides away from front crest
        const isFlute = !isBand && y >= 50 && y <= 91 && Math.abs(dx) === 2 && Math.abs(dz) === h;
        const isSideFlute = !isBand && y >= 50 && y <= 91 && Math.abs(dz) === 2 && Math.abs(dx) === h;
        if (isFlute && dz > 0 && y >= 54 && y <= 78) continue;
        if (isFlute && dz < 0 && y >= 54 && y <= 84) continue;
        if (isSideFlute && y >= 54 && y <= 84) continue;
        const fn = isBand ? P.gildedBrass : (Math.abs(dx) === h ? P.limeZY : P.limeXY);
        setSafe(g, cx + dx, y, cz + dz, fn, isBand ? 'brass' : 'ashlar');
      }
    }
  }

  // Front (+Z) & Rear (-Z) Royal Morningstar heraldic shield emblem on obelisk waist
  for (const s of [1, -1]) {
    const zBase = cz + s * 10;
    for (let dy = 0; dy <= 17; dy += 1) {
      const w = dy < 6 ? Math.round(1 + dy * 0.85) : 6;
      const y = 55 + dy;
      for (let dx = -w; dx <= w; dx += 1) {
        const edge = Math.abs(dx) === w || dy === 0 || dy === 17;
        setSafe(g, cx + dx, y, zBase, edge ? P.gildedBrass : P.royalBlueGlaze, edge ? 'brass' : 'glaze');
        setSafe(g, cx + dx, y, zBase + s, edge ? P.gildedBright : P.royalBlueDark, edge ? 'brass' : 'glaze');
      }
    }
    // Raised golden Morningstar sun-burst inside shield
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.abs(dx) + Math.abs(dy) <= 3) {
          setSafe(g, cx + dx, 65 + dy, zBase + s * 2, P.gildedBright, 'brass');
        }
      }
    }
    for (const [rx, ry] of [[0, 4], [0, -4], [4, 0], [-4, 0], [3, 3], [-3, 3], [3, -3], [-3, -3]]) {
      setSafe(g, cx + rx, 65 + ry, zBase + s * 2, P.gildedBrass, 'brass');
    }
    // Shield mounting bridge back into tapered shaft
    boxSafe(g, cx - 5, 57, cz + s * 8, cx + 5, 71, cz + s * 10, P.limeDark, 'ashlar');
  }

  // Carved timber mile-marker directional plaque on the left (-X) shaft face
  boxSafe(g, cx - 12, 68, cz - 7, cx - 9, 76, cz + 7, P.oakDarkXY, 'timber');
  boxSafe(g, cx - 13, 69, cz - 6, cx - 12, 75, cz + 6, P.oakXY, 'timber');
  boxSafe(g, cx - 14, 71, cz - 4, cx - 13, 73, cz + 4, P.gildedBrass, 'brass');

  // Stepped pyramidal obelisk cap (y = 97..108) with gilded brass trim
  boxSafe(g, cx - 9, 97, cz - 9, cx + 9, 99, cz + 9, P.limeDark, 'ashlar');
  boxSafe(g, cx - 8, 100, cz - 8, cx + 8, 100, cz + 8, P.gildedBrass, 'brass');
  for (let y = 101; y <= 108; y += 1) {
    const h = Math.max(2, 7 - (y - 101));
    boxSafe(g, cx - h, y, cz - h, cx + h, y, cz + h, P.limeXZ, 'ashlar');
  }

  // Sculpted 3D gilded brass sun-crown crest atop apex (y = 109..128)
  boxSafe(g, cx - 2, 109, cz - 2, cx + 2, 113, cz + 2, P.gildedBrass, 'brass');
  // Crown circlet ring
  drawOctSlab(g, cx, 113, 115, cz, 5, 5, 2, P.gildedBright, 'brass');
  // Outer sun halo ring (vertical facing +Z/-Z) + 8 radial forged sun rays
  const sunY = 121;
  drawBeam(g, [cx, 113, cz], [cx, 128, cz], 1.3, 0.7, P.gildedBright, 'brass');
  for (let a = 0; a < 16; a += 1) {
    const ang = (a / 16) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(ang) * 5.2);
    const ry = Math.round(sunY + Math.sin(ang) * 5.2);
    drawBeam(g, [cx, sunY, cz], [rx, ry, cz], 0.9, 0.8, P.gildedBrass, 'brass');
  }
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    const tip = a % 2 === 0 ? 11.2 : 8.5;
    drawBeam(
      g,
      [cx + Math.cos(ang) * 4, sunY + Math.sin(ang) * 4, cz],
      [cx + Math.cos(ang) * tip, sunY + Math.sin(ang) * tip, cz],
      1.0,
      0.5,
      a % 2 === 0 ? P.gildedBright : P.gildedBrass,
      'brass'
    );
  }
  // Crown solar gem center
  boxSafe(g, cx - 2, sunY - 2, cz - 1, cx + 2, sunY + 2, cz + 1, P.gildedBright, 'brass');
  setSafe(g, cx, sunY, cz + 2, P.warmGlow, 'emissive_rune');
  setSafe(g, cx, sunY, cz - 2, P.warmGlow, 'emissive_rune');

  // Ornate wrought-iron lantern arm projecting right (+X) from y = 84..91
  boxSafe(g, cx + 7, 81, cz - 2, cx + 10, 88, cz + 2, P.ironDark, 'iron');
  drawBeam(g, [cx + 8, 86, cz], [cx + 30, 86, cz], 1.1, 0.9, P.iron, 'iron');
  drawBeam(g, [cx + 8, 72, cz], [cx + 22, 86, cz], 0.85, 0.75, P.iron, 'iron');
  // Decorative S-scroll volute curl beneath arm
  drawPolyline(g, [
    [cx + 12, 85, cz, 0.65],
    [cx + 15, 81, cz, 0.65],
    [cx + 13, 76, cz, 0.6],
    [cx + 10, 74, cz, 0.6],
  ], P.steel, 'forged_metal');
  drawPolyline(g, [
    [cx + 21, 86, cz, 0.65],
    [cx + 24, 90, cz, 0.65],
    [cx + 28, 90, cz, 0.6],
    [cx + 30, 87, cz, 0.6],
  ], P.steel, 'forged_metal');
  setSafe(g, cx + 31, 86, cz, P.gildedBright, 'brass');

  // Warm suspended cage lantern at x = cx + 27
  drawCageLantern(g, cx + 27, 85, cz, {
    half: 4,
    bodyH: 9,
    chainLen: 4,
    capH: 3,
    ironFn: P.iron,
    trimFn: P.gildedBrass,
    trimMat: 'brass',
    glassFn: P.warmGlass,
    glowFn: P.warmGlow,
  });

  // Ground-hugging sunlit moss tufts nestled around plinth base corners
  for (const [mx, mz, mr] of [
    [cx - 19, cz + 11, 3.2],
    [cx + 18, cz + 13, 2.8],
    [cx - 14, cz - 19, 3.0],
    [cx + 19, cz - 10, 2.6],
  ]) {
    drawCap(g, mx, 0, mz, mr, P.moss, 'foliage');
    drawCap(g, mx, 1, mz, mr * 0.72, P.ivyMid, 'foliage');
    drawCap(g, mx, 2, mz, Math.max(0.8, mr * 0.42), P.ivyLight, 'foliage');
  }

  return finishWaymarker(id, g, ctx, { polityId: 'kingdom_morningstar' });
}

// ============================================================================
// 2. rds_copperanvil_brass_waymarker_post (~1.6m x 1.4m x 3.1m, vs = 0.025m)
//    Granite-footed riveted bronze dwarven foundry road-signpost with geared
//    brass compass wheel, dual directional iron blades & glowing ember globe.
// ============================================================================
export function buildCopperanvilBrassWaymarkerPost(ctx = {}) {
  const id = 'rds_copperanvil_brass_waymarker_post';
  const vs = 0.025;
  const mats = ['stone', 'ashlar', 'brass', 'iron', 'forged_metal', 'timber', 'glaze', 'glass', 'emissive_rune'];
  const g = makeWaymarkerGrid(72, 132, 60, vs, mats);
  const P = makeWaymarkerPalettes();
  const cx = 36;
  const cz = 30;

  // Heavy stepped octagonal dwarven granite/basalt base grounded at y = 0..1
  drawOctSlab(g, cx, 0, 5, cz, 22, 22, 8, (x, y, z) => y <= 1 ? P.basaltDark(x, y, z) : (y === 5 ? P.graniteXZ(x, y, z) : P.graniteXY(x, y, z)), 'stone');
  // Four trapezoidal iron gusset buttresses anchoring the foot
  for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let y = 6; y <= 19; y += 1) {
      const span = Math.round(lerp(18, 9, (y - 6) / 13));
      const bx0 = sx !== 0 ? cx + sx * 6 : cx - 4;
      const bx1 = sx !== 0 ? cx + sx * span : cx + 4;
      const bz0 = sz !== 0 ? cz + sz * 6 : cz - 4;
      const bz1 = sz !== 0 ? cz + sz * span : cz + 4;
      boxSafe(g, bx0, y, bz0, bx1, y, bz1, y % 5 === 0 ? P.iron : P.graniteZY, y % 5 === 0 ? 'iron' : 'ashlar');
    }
    setSafe(g, cx + sx * 19, 6, cz + sz * 19, P.gildedBrass, 'brass');
  }
  drawOctSlab(g, cx, 6, 13, cz, 15, 15, 5, P.graniteXY, 'ashlar');
  drawOctSlab(g, cx, 14, 16, cz, 12, 12, 4, P.bronzeDark, 'brass');
  // Brass rivet ring studs around lower collar
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    setSafe(g, cx + Math.round(Math.cos(ang) * 12), 15, cz + Math.round(Math.sin(ang) * 12), P.gildedBright, 'brass');
  }

  // Heavy flanged bronze & iron dwarven main pillar (y = 17..98)
  for (let y = 17; y <= 98; y += 1) {
    const r = y < 34 ? 7 : (y < 76 ? 5.8 : 5.2);
    const isRing = y === 24 || y === 34 || y === 50 || y === 76 || y === 96;
    const ir = Math.ceil(r + (isRing ? 1.6 : 0.4));
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + (isRing ? 1.2 : 0.15)) {
          const isFlange = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && d >= r - 0.6 && !isRing;
          const fn = isRing ? P.gildedBrass : (isFlange ? P.iron : P.bronze);
          const mk = isRing ? 'brass' : (isFlange ? 'iron' : 'brass');
          setSafe(g, cx + dx, y, cz + dz, fn, mk);
        }
      }
    }
    if (isRing) {
      for (const [rx, rz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        setSafe(g, cx + rx * (Math.round(r) + 2), y, cz + rz * (Math.round(r) + 2), P.gildedBright, 'brass');
      }
    }
  }

  // Oak-inlaid dwarven foundry notice plaque on lower front (+Z) & rear (-Z)
  for (const s of [1, -1]) {
    boxSafe(g, cx - 5, 36, cz + s * 6, cx + 5, 48, cz + s * 7, P.bronzeDark, 'brass');
    boxSafe(g, cx - 4, 38, cz + s * 7, cx + 4, 46, cz + s * 8, P.oakXY, 'timber');
    // Small brass anvil icon relief
    boxSafe(g, cx - 2, 41, cz + s * 8, cx + 2, 43, cz + s * 9, P.gildedBright, 'brass');
    boxSafe(g, cx - 1, 39, cz + s * 8, cx + 1, 41, cz + s * 9, P.gildedBrass, 'brass');
  }

  // Dual directional forged-iron signboard blades (upper-right +X and mid-left -X)
  const buildBlade = (yCenter, dir, len) => {
    const xStart = cx + dir * 5;
    const xEnd = cx + dir * len;
    const xMin = Math.min(xStart, xEnd);
    const xMax = Math.max(xStart, xEnd);
    // Compact riveted bronze collar ring clamping the post cleanly (no bulky black cube!)
    drawOctSlab(g, cx, yCenter - 3, yCenter + 3, cz, 7, 7, 2, (x, y, z) => (y === yCenter - 3 || y === yCenter + 3) ? P.gildedBrass(x, y, z) : P.bronzeDark(x, y, z), 'brass');
    for (let a = 0; a < 8; a += 1) {
      const ang = (a / 8) * Math.PI * 2;
      setSafe(g, cx + Math.round(Math.cos(ang) * 7), yCenter, cz + Math.round(Math.sin(ang) * 7), P.gildedBright, 'brass');
    }
    for (let x = xMin; x <= xMax; x += 1) {
      const distEnd = Math.abs(x - xEnd);
      const halfH = distEnd < 7 ? Math.max(1, Math.round(distEnd * 0.72)) : 5;
      for (let dy = -halfH; dy <= halfH; dy += 1) {
        const isBorder = Math.abs(dy) === halfH || distEnd < 2;
        const isEdge = distEnd < 4 && Math.abs(dy) <= 1;
        for (let dz = -1; dz <= 1; dz += 1) {
          const fn = isEdge ? P.steelEdge : (isBorder ? P.gildedBrass : P.iron);
          const mk = isEdge ? 'forged_metal' : (isBorder ? 'brass' : 'iron');
          setSafe(g, x, yCenter + dy, cz + dz, fn, mk);
        }
      }
    }
    // Raised brass rivets & enameled copper-teal direction chevrons on both faces
    for (let off = 10; off <= len - 9; off += 5) {
      const rx = cx + dir * off;
      for (const s of [-1, 1]) {
        setSafe(g, rx, yCenter + 3, cz + s * 2, P.gildedBright, 'brass');
        setSafe(g, rx, yCenter - 3, cz + s * 2, P.gildedBright, 'brass');
        setSafe(g, rx, yCenter, cz + s * 2, P.verdigrisLight, 'glaze');
        setSafe(g, rx - dir, yCenter + 1, cz + s * 2, P.verdigris, 'glaze');
        setSafe(g, rx - dir, yCenter - 1, cz + s * 2, P.verdigris, 'glaze');
      }
    }
  };
  buildBlade(59, -1, 32); // Left pointing blade (~0.8m reach)
  buildBlade(70, 1, 33);  // Right pointing blade (~0.825m reach)

  // Slender bronze spindle supporting the iconic geared brass compass wheel halo (center y = 90)
  const wheelY = 90;
  const wheelR = 13.5;
  boxSafe(g, cx - 2, 76, cz - 2, cx + 2, 104, cz + 2, P.bronze, 'brass');
  drawOctSlab(g, cx, 77, 79, cz, 5, 5, 2, P.gildedBrass, 'brass');
  drawOctSlab(g, cx, 101, 103, cz, 5, 5, 2, P.gildedBrass, 'brass');
  // Outer brass compass ring (solid 6-connected annulus, 5 voxels thick in Z) + 12 gear teeth
  const rOutEdge = wheelR + 0.65;
  const rInEdge = wheelR - 2.15;
  for (let dy = -Math.ceil(rOutEdge + 1); dy <= Math.ceil(rOutEdge + 1); dy += 1) {
    for (let dx = -Math.ceil(rOutEdge + 1); dx <= Math.ceil(rOutEdge + 1); dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d >= rInEdge && d <= rOutEdge) {
        const isInner = d < rInEdge + 0.9;
        for (let dz = -2; dz <= 2; dz += 1) {
          const isFace = Math.abs(dz) === 2;
          if (isFace && isInner) continue;
          const fn = isFace ? P.bronzeDark : (isInner ? P.gildedBright : P.gildedBrass);
          setSafe(g, cx + dx, wheelY + dy, cz + dz, fn, 'brass');
        }
      }
    }
  }
  for (let t = 0; t < 12; t += 1) {
    const ang = (t / 12) * Math.PI * 2;
    const tx0 = cx + Math.cos(ang) * (wheelR - 1.5);
    const ty0 = wheelY + Math.sin(ang) * (wheelR - 1.5);
    const tipR = t % 3 === 0 ? wheelR + 4.8 : wheelR + 2.8;
    const tx1 = cx + Math.cos(ang) * tipR;
    const ty1 = wheelY + Math.sin(ang) * tipR;
    drawBeam(g, [tx0, ty0, cz], [tx1, ty1, cz], t % 3 === 0 ? 1.5 : 1.25, 0.7, t % 3 === 0 ? P.gildedBright : P.copper, 'brass');
  }
  // 8 compass spokes radiating from hub + forged steel needle pointers
  for (let s = 0; s < 8; s += 1) {
    const ang = (s / 8) * Math.PI * 2;
    const ex = cx + Math.cos(ang) * (wheelR - 1);
    const ey = wheelY + Math.sin(ang) * (wheelR - 1);
    const isCard = s % 2 === 0;
    drawBeam(g, [cx, wheelY, cz], [ex, ey, cz], isCard ? 1.2 : 0.75, 0.75, isCard ? P.steelEdge : P.bronze, isCard ? 'forged_metal' : 'brass');
  }
  // Central brass gear boss on front/back faces
  drawCap(g, cx, wheelY, cz + 2, 2.5, P.gildedBright, 'brass');
  for (const dz of [-3, 3]) {
    boxSafe(g, cx - 2, wheelY - 2, cz + dz, cx + 2, wheelY + 2, cz + dz, P.gildedBright, 'brass');
    setSafe(g, cx, wheelY, cz + dz + Math.sign(dz), P.verdigrisLight, 'glaze');
  }

  // Crown forged-iron cage cradling glowing ember globe (y = 104..125)
  boxSafe(g, cx - 6, 104, cz - 6, cx + 6, 106, cz + 6, P.bronzeDark, 'brass');
  boxSafe(g, cx - 7, 107, cz - 7, cx + 7, 108, cz + 7, P.ironDark, 'iron');
  // Four arched iron meridian ribs enclosing the ember globe
  for (let a = 0; a < 4; a += 1) {
    const ang = (a / 4) * Math.PI * 2 + Math.PI / 4;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    drawPolyline(g, [
      [cx + dx * 7, 108, cz + dz * 7, 0.9],
      [cx + dx * 8, 114, cz + dz * 8, 0.9],
      [cx + dx * 5.5, 120, cz + dz * 5.5, 0.85],
      [cx, 123, cz, 0.9],
    ], P.iron, 'iron');
  }
  // Glass inner bulb & radiant molten-amber ember core
  for (let y = 109; y <= 119; y += 1) {
    const t = (y - 114) / 5.5;
    const rOuter = Math.sqrt(Math.max(0, 1 - t * t)) * 5.3;
    const rCore = Math.sqrt(Math.max(0, 1 - t * t)) * 3.4;
    const ir = Math.ceil(rOuter + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rCore) setSafe(g, cx + dx, y, cz + dz, P.emberGlow, 'emissive_rune');
        else if (d <= rOuter) setSafe(g, cx + dx, y, cz + dz, P.emberGlass, 'glass');
      }
    }
  }
  // Brass spire finial crowning the cage
  boxSafe(g, cx - 2, 122, cz - 2, cx + 2, 124, cz + 2, P.gildedBrass, 'brass');
  drawBeam(g, [cx, 124, cz], [cx, 129, cz], 1.1, 0.5, P.gildedBright, 'brass');

  return finishWaymarker(id, g, ctx, { polityId: 'commonwealth_copperanvil' });
}

// ============================================================================
// 3. rds_emeraldbough_woven_bough_wayarch (~3.2m x 1.4m x 3.6m, vs = 0.025m)
//    Living bent-oak woodland trail arch wrapped with flowering emerald ivy
//    & hanging carved-timber leaf signboards + pale moon-dew firefly lanterns.
// ============================================================================
export function buildEmeraldboughWovenBoughWayarch(ctx = {}) {
  const id = 'rds_emeraldbough_woven_bough_wayarch';
  const vs = 0.025;
  const mats = ['timber', 'endgrain', 'stone', 'soil', 'foliage', 'brass', 'thatch', 'glass', 'emissive_rune'];
  const g = makeWaymarkerGrid(152, 150, 62, vs, mats);
  const P = makeWaymarkerPalettes();
  const cx = 76;
  const cz = 31;

  // Twin mossy root-bound forest stone bases at left/right sides (x = cx ± 48)
  for (const side of [-1, 1]) {
    const px = cx + side * 47;
    drawOctSlab(g, px, 0, 3, cz, 14, 15, 5, (x, y, z) => y <= 1 ? P.graniteXZ(x, y, z) : P.limeDark(x, y, z), 'stone');
    drawCap(g, px, 4, cz, 11.5, P.soilRich, 'soil');
    drawCap(g, px, 5, cz, 9.5, P.moss, 'foliage');
    // Scattered border stepping rocks anchored tightly at y = 0..2
    for (const [rx, rz, rr, rh] of [
      [-side * 10, 9, 4.2, 4],
      [side * 9, -8, 3.8, 3],
      [-side * 6, -11, 3.2, 3],
      [side * 10, 8, 3.5, 4],
    ]) {
      for (let y = 0; y <= rh; y += 1) {
        drawCap(g, px + rx, y, cz + rz, rr * (1 - y * 0.14), P.graniteXY, 'stone');
      }
    }
    // Gnarled spreading oak root buttresses plunging cleanly into y = 0..1
    for (const [dx, dz] of [[side * 11, 6], [side * 10, -7], [-side * 9, 7], [-side * 8, -8]]) {
      drawBeam(g, [px, 18, cz], [px + dx, 1, cz + dz], 3.1, 1.8, P.oakDarkXY, 'timber', { bendY: 3 });
      drawCap(g, px + dx, 0, cz + dz, 2.0, P.oakDarkXY, 'timber');
    }
  }

  // Primary sweeping living bent-oak double arches forming pointed woodland portal
  const archPtsL = [];
  const archPtsR = [];
  const samples = 24;
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples; // 0 = base, 1 = crown apex
    const y = Math.round(lerp(4, 134, Math.sin(t * Math.PI * 0.5)));
    const xOff = Math.round(lerp(47, 0, Math.pow(t, 1.38)));
    const twistZ = Math.round(Math.sin(t * Math.PI * 3.0) * 3.5);
    const r = lerp(5.4, 2.8, t);
    archPtsL.push([cx - xOff, y, cz + twistZ, r]);
    archPtsR.push([cx + xOff, y, cz - twistZ, r]);
  }
  drawPolyline(g, archPtsL, P.oakXY, 'timber');
  drawPolyline(g, archPtsR, P.oakZY, 'timber');

  // Secondary counter-braided living sister boughs wrapping around primary arch
  const braidL = [];
  const braidR = [];
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const y = Math.round(lerp(6, 130, Math.sin(t * Math.PI * 0.5)));
    const xOff = Math.round(lerp(43, 0, Math.pow(t, 1.32)) + Math.sin(t * Math.PI * 4) * 3.2);
    const zOff = Math.round(Math.cos(t * Math.PI * 4) * 5.2);
    const r = lerp(2.7, 1.5, t);
    braidL.push([cx - xOff, y, cz + zOff, r]);
    braidR.push([cx + xOff, y, cz - zOff, r]);
  }
  drawPolyline(g, braidL, P.oakDarkXY, 'timber');
  drawPolyline(g, braidR, P.oakLight, 'timber');

  // Graceful sculpted living twig crown crest sprouting upward from arch apex (y = 132..145)
  drawBeam(g, [cx, 128, cz], [cx, 143, cz], 2.5, 0.9, P.oakLight, 'timber');
  drawBeam(g, [cx, 130, cz], [cx - 12, 141, cz + 2], 1.7, 0.7, P.oakXY, 'timber', { bendY: 3 });
  drawBeam(g, [cx, 130, cz], [cx + 12, 141, cz - 2], 1.7, 0.7, P.oakXY, 'timber', { bendY: 3 });
  // Elven silver-verdigris bronze clasp band binding the keystone junction
  boxSafe(g, cx - 5, 126, cz - 6, cx + 5, 132, cz + 6, P.verdigris, 'brass');
  boxSafe(g, cx - 4, 128, cz - 7, cx + 4, 130, cz + 7, P.verdigrisLight, 'brass');
  // Small curved brass rings binding the lower oak trunks
  for (const side of [-1, 1]) {
    const px = cx + side * 46;
    drawOctSlab(g, px, 28, 30, cz, 7, 7, 2, P.verdigris, 'brass');
    drawOctSlab(g, px, 64, 66, cz, 6, 6, 2, P.verdigrisLight, 'brass');
  }

  // Continuous helical emerald ivy garlands wrapping seamlessly up BOTH living trunks
  for (const side of [-1, 1]) {
    const vinePts = [];
    for (let i = 0; i <= 26; i += 1) {
      const t = i / 26;
      const y = Math.round(lerp(8, 132, Math.sin(t * Math.PI * 0.5)));
      const xArch = lerp(47, 0, Math.pow(t, 1.38));
      const wrapAng = t * Math.PI * 6.5 + (side < 0 ? 0 : Math.PI);
      const vx = Math.round(cx + side * (xArch + Math.cos(wrapAng) * 4.4));
      const vz = Math.round(cz + Math.sin(wrapAng) * 5.2);
      const vr = t > 0.65 ? lerp(2.1, 3.0, (t - 0.65) / 0.35) : 1.65;
      vinePts.push([vx, y, vz, vr]);
    }
    drawPolyline(g, vinePts, (x, y, z) => ((x + y + z) & 1) === 0 ? P.ivyMid(x, y, z) : P.ivyDark(x, y, z), 'foliage');
    // Blossom clusters tucked directly along the helical garland
    for (let i = 3; i <= 25; i += 3) {
      const [bx, by, bz] = vinePts[i];
      const fCol = i % 9 === 0 ? P.blossomWhite : (i % 9 === 3 ? P.blossomGold : P.blossomPink);
      const zOut = bz >= cz ? 1 : -1;
      setSafe(g, bx, by, bz + zOut, P.ivyLight, 'foliage');
      setSafe(g, bx + 1, by, bz + zOut, P.ivyLight, 'foliage');
      setSafe(g, bx, by + 1, bz + zOut, fCol, 'foliage');
      setSafe(g, bx + 1, by + 1, bz + zOut, fCol, 'foliage');
      setSafe(g, bx, by + 2, bz + zOut, fCol, 'foliage');
    }
  }

  // Lush sweeping woodland bower leaf canopy crowning upper arch shoulders & keystone (no isolated balls!)
  const canopyArc = [
    [-34, 98, 2, 5.2], [-28, 108, -2, 5.8], [-21, 118, 2, 6.2], [-13, 127, -1, 6.8],
    [-5, 132, 2, 7.2], [0, 136, 0, 7.6], [6, 132, -2, 7.2], [14, 126, 2, 6.8],
    [22, 117, -2, 6.2], [29, 107, 2, 5.6], [35, 97, -1, 5.0],
  ];
  for (let i = 0; i < canopyArc.length; i += 1) {
    const [ox, oy, oz, rad] = canopyArc[i];
    const px = cx + ox;
    const pz = cz + oz;
    // Slight flattened bough-pad shape draping smoothly over arch crest
    const rx = Math.ceil(rad * 1.15);
    const ry = Math.ceil(rad * 0.62);
    const rz = Math.ceil(rad * 0.92);
    for (let dy = -ry; dy <= ry; dy += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        for (let dx = -rx; dx <= rx; dx += 1) {
          if (Math.hypot(dx / rx, dy / ry, dz / rz) <= 1.0) {
            const lf = dy <= -1 ? P.ivyDark : (dy >= 1 ? P.ivyLight : P.ivyMid);
            setSafe(g, px + dx, oy + dy, pz + dz, lf, 'foliage');
          }
        }
      }
    }
    // Blossom crowns scattered softly along top rim of woodland bower
    if (i % 2 === 0) {
      const fCol = i % 6 === 0 ? P.blossomWhite : (i % 6 === 2 ? P.blossomGold : P.blossomPink);
      boxSafe(g, px - 1, oy + ry, pz - 1, px + 1, oy + ry, pz + 1, fCol, 'foliage');
      setSafe(g, px, oy + ry + 1, pz, fCol, 'foliage');
    }
  }

  // Hanging trailing ivy curtains cascading gracefully along arch shoulders & crown
  for (const [vx, vy, vz, len] of [
    [-33, 94, 3, 18], [-25, 108, -3, 14], [-18, 118, 4, 16], [-9, 127, -4, 13],
    [10, 126, 4, 15], [19, 116, -4, 17], [26, 106, 3, 14], [34, 93, -3, 19],
  ]) {
    let prevX = cx + vx;
    for (let dy = 0; dy <= len; dy += 1) {
      const sway = Math.round(Math.sin(dy * 0.42 + vx) * 0.85);
      const curX = cx + vx + sway;
      if (curX !== prevX) {
        setSafe(g, curX, vy - dy + 1, cz + vz, P.ivyMid, 'foliage');
      }
      setSafe(g, curX, vy - dy, cz + vz, dy % 3 === 0 ? P.ivyLight : P.ivyMid, 'foliage');
      setSafe(g, curX + 1, vy - dy, cz + vz, P.ivyDark, 'foliage');
      if (dy > 2 && dy % 6 === 0) setSafe(g, curX, vy - dy, cz + vz + (vz >= 0 ? 1 : -1), dy % 12 === 0 ? P.blossomGold : P.blossomWhite, 'foliage');
      prevX = curX;
    }
    drawBeam(g, [cx + vx, vy + 5, cz], [cx + vx, vy, cz + vz], 1.4, 1.0, P.ivyDark, 'foliage');
  }

  // Hanging carved-timber leaf signboards on braided vine cords (high-contrast birch inner panel)
  const drawLeafSign = (sx, yAnchor, lenCord, dirSign) => {
    const signTop = yAnchor - lenCord;
    drawBeam(g, [sx, yAnchor + 4, cz], [sx, signTop + 1, cz], 1.2, 0.85, P.rope, 'thatch');
    drawBeam(g, [sx + dirSign * 4, yAnchor + 2, cz], [sx + dirSign * 4, signTop, cz], 0.9, 0.75, P.rope, 'thatch');
    for (let i = 0; i <= 24; i += 1) {
      const t = i / 24;
      const x = sx + dirSign * (i - 3);
      const halfH = Math.max(1, Math.round(Math.sin(Math.pow(t, 0.78) * Math.PI) * 6.2));
      for (let dy = -halfH; dy <= halfH; dy += 1) {
        const isVein = dy === 0 || (Math.abs(dy) === 2 && i % 4 === 0 && i > 4 && i < 20);
        const isRim = Math.abs(dy) === halfH;
        const fn = isRim ? P.oakDarkXY : (isVein ? P.carvedLeafWood : P.birchLight);
        const mk = isVein ? 'timber' : (isRim ? 'timber' : 'endgrain');
        setSafe(g, x, signTop - 5 + dy, cz - 1, fn, mk);
        setSafe(g, x, signTop - 5 + dy, cz, P.oakXY, 'timber');
        setSafe(g, x, signTop - 5 + dy, cz + 1, fn, mk);
      }
    }
    setSafe(g, sx, signTop - 1, cz + 2, P.verdigrisLight, 'brass');
    setSafe(g, sx, signTop - 1, cz - 2, P.verdigrisLight, 'brass');
  };
  drawLeafSign(cx - 26, 98, 9, 1);
  drawLeafSign(cx + 26, 90, 9, -1);

  // Two delicate hanging moon-dew woodland lantern pods branching cleanly OUTWARD from arch shoulders
  for (const side of [-1, 1]) {
    const lx = cx + side * 52;
    const lyTop = 78;
    drawBeam(g, [cx + side * 35, lyTop + 2, cz], [lx, lyTop, cz], 1.5, 0.9, P.oakDarkXY, 'timber');
    drawBeam(g, [cx + side * 38, lyTop - 12, cz], [cx + side * 46, lyTop - 1, cz], 1.0, 0.75, P.oakXY, 'timber');
    drawCageLantern(g, lx, lyTop - 1, cz, {
      half: 3,
      bodyH: 7,
      chainLen: 4,
      capH: 2,
      ironFn: P.verdigrisDark,
      frameMat: 'brass',
      chainMat: 'brass',
      trimFn: P.verdigrisLight,
      trimMat: 'brass',
      glassFn: P.dewGlass,
      glowFn: P.dewGlow,
    });
  }

  return finishWaymarker(id, g, ctx, { polityId: 'concord_emerald_bough' });
}

export const WAYMARKERS_A_BUILDERS = Object.freeze({
  rds_morningstar_heraldic_milestone: buildMorningstarHeraldicMilestone,
  rds_copperanvil_brass_waymarker_post: buildCopperanvilBrassWaymarkerPost,
  rds_emeraldbough_woven_bough_wayarch: buildEmeraldboughWovenBoughWayarch,
});
