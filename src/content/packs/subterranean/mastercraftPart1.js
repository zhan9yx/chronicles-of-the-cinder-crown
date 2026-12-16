/**
 * @file src/content/packs/subterranean/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Upgrade - Wave 11 Carbon-02 & V3.2 Wave W02 Carbon-07
 * Full-pack 12/12 subterranean geological wonders across Strata 1 through 6 for
 * `pack_c1_subterranean_six_strata`.
 *
 * Strict guarantees:
 * - Every subterranean diorama distinguishes bedrock strata, erosion/cavern vault faces,
 *   sedimentary/turf deposits, water/ice/magma fluids, and cold/warm bioluminescence.
 * - 100% 6-neighbor single-component connectivity (`0` DISCONNECTED) via supercovered
 *   strands and post-sculpt flood-fill pruning (`pruneDisconnected`).
 * - Zero top-level voxel/Three allocations, zero smooth primitive words, zero middle-dots,
 *   zero Unicode emoji, and zero external IP terms.
 */

import {
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';

/* ============================================================================
 * 6-Neighbor Single-Component Connectivity Enforcer & Cavern Sculpting Helpers
 * ========================================================================== */

function pruneDisconnected(g, sx, sy, sz) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const strideY = X * Z;
  const cx = Math.max(0, Math.min(X - 1, Math.round(sx)));
  const cy = Math.max(0, Math.min(Y - 1, Math.round(sy)));
  const cz = Math.max(0, Math.min(Z - 1, Math.round(sz)));
  let start = cy * strideY + cz * X + cx;

  if (!cells[start]) {
    let bestDist = Infinity;
    let bestIdx = -1;
    for (let y = 0; y < Math.min(Y, 32); y += 1) {
      for (let z = 0; z < Z; z += 1) {
        for (let x = 0; x < X; x += 1) {
          const idx = y * strideY + z * X + x;
          if (!cells[idx]) continue;
          const d = Math.abs(x - cx) + Math.abs(y - cy) + Math.abs(z - cz);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        }
      }
    }
    if (bestIdx < 0) return;
    start = bestIdx;
  }

  const visited = new Uint8Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  visited[start] = 1;
  queue[tail++] = start;

  while (head < tail) {
    const cur = queue[head++];
    const y = (cur / strideY) | 0;
    const rem = cur - y * strideY;
    const z = (rem / X) | 0;
    const x = rem - z * X;

    if (x > 0) {
      const n = cur - 1;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (x + 1 < X) {
      const n = cur + 1;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z > 0) {
      const n = cur - X;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z + 1 < Z) {
      const n = cur + X;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y > 0) {
      const n = cur - strideY;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y + 1 < Y) {
      const n = cur + strideY;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !visited[i]) {
      cells[i] = 0;
    }
  }
}

function makeStrataShader(hexLayers, bandH = 6, tiltX = 0.07, tiltZ = 0.05, kind = 'ashlar') {
  const painters = hexLayers.map((h) => paint(kind, h));
  const count = painters.length;
  return (x, y, z) => {
    const warp = Math.sin(x * 0.08 + z * 0.07) * 2.0;
    const effY = y + x * tiltX + z * tiltZ + warp;
    const idx = ((Math.floor(effY / bandH) % count) + count) % count;
    return painters[idx](x, y, z);
  };
}

function makeTurfShader(hexA, hexB, hexFlower = null) {
  const pA = paint('thatch', hexA);
  const pB = paint('thatch', hexB);
  return (x, y, z) => {
    if (hexFlower && ((Math.floor(x / 3) * 11 + Math.floor(z / 3) * 17 + y) % 21 === 0)) {
      return hexFlower;
    }
    return (Math.sin(x * 0.13) + Math.cos(z * 0.14)) > 0 ? pA(x, y, z) : pB(x, y, z);
  };
}

function makeFluidShader(deepHex, midHex, crestHex) {
  const pDeep = paint('glaze', deepHex);
  const pMid = paint('glaze', midHex);
  return (x, y, z) => {
    const w = Math.sin(x * 0.31 + z * 0.21) + Math.cos(z * 0.37 - x * 0.19);
    if (w > 1.45) return crestHex;
    return w > 0.05 ? pMid(x, y, z) : pDeep(x, y, z);
  };
}

function sculptTaperedTube(g, pts, r0, r1, painter, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const sub = 4;
    for (let s = 0; s < sub; s += 1) {
      const t0 = s / sub;
      const t1 = (s + 1) / sub;
      const gt = (i - 1 + (t0 + t1) * 0.5) / (pts.length - 1);
      const r = Math.max(0.9, r0 + (r1 - r0) * gt);
      strand(
        g,
        [
          [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0, a[2] + (b[2] - a[2]) * t0],
          [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1, a[2] + (b[2] - a[2]) * t1],
        ],
        painter,
        r,
        mat
      );
    }
  }
}

function sculptHexPrism(g, cx, cz, y0, y1, radius, bodyPainter, capPainter = null, mat = 1) {
  const rCeil = Math.ceil(radius) + 1;
  const s3 = 0.8660254;
  for (let dz = -rCeil; dz <= rCeil; dz += 1) {
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      if (Math.max(ax, ax * 0.5 + az * s3) <= radius) {
        const x = Math.round(cx + dx);
        const z = Math.round(cz + dz);
        g.box(x, y0, z, x, Math.max(y0, y1 - 1), z, bodyPainter, mat);
        const capFn = capPainter ?? bodyPainter;
        g.set(x, y1, z, typeof capFn === 'function' ? capFn(x, y1, z) : capFn, mat);
      }
    }
  }
}

function sculptSpireColumn(g, cx, cz, y0, y1, rBase, rTip, painter, dir = 1, leanX = 0, leanZ = 0, mat = 1) {
  const steps = Math.abs(y1 - y0);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / Math.max(1, steps);
    const y = y0 + dir * i;
    const r = Math.max(0.9, rBase * Math.pow(1 - t, 0.78) + rTip * t);
    const fluting = (i % 5 === 0) ? 0.35 : 0;
    g.ellipsoid(cx + leanX * t, y, cz + leanZ * t, r + fluting, 1.2, r, painter, mat);
  }
}

function fillTerrain(g, x0, x1, z0, z1, fn) {
  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      fn(x, z);
    }
  }
}

/* ============================================================================
 * V3.2 W02 Polish Helpers (LOD1-Aligned 4/8-Cell Painters, Craggy Roots & Sink)
 * ========================================================================== */

function quantizePainter(fn, qx = 4, qy = 4, qz = 4) {
  return (x, y, z) => fn(
    Math.floor(x / qx) * qx,
    Math.floor(y / qy) * qy,
    Math.floor(z / qz) * qz
  );
}

function makeCoarseStrataShader(hexLayers, bandH = 8, tiltX = 0.05, tiltZ = 0.04, kind = 'ashlar', q = 4) {
  const painters = hexLayers.map((h) => quantizePainter(paint(kind, h), q, q, q));
  const count = painters.length;
  const effBand = q >= 8 ? bandH + 4 : bandH;
  return (x, y, z) => {
    const qx = Math.floor(x / q) * q;
    const qz = Math.floor(z / q) * q;
    const warp = Math.sin(qx * 0.07 + qz * 0.06) * 2.0;
    const effY = y + qx * tiltX + qz * tiltZ + warp;
    const idx = ((Math.floor(effY / effBand) % count) + count) % count;
    return painters[idx](x, y, z);
  };
}

function makeCoarseTurfShader(hexA, hexB, hexFlower = null, q = 4) {
  const pA = quantizePainter(paint('thatch', hexA), q, Math.max(2, q >> 1), q);
  const pB = quantizePainter(paint('thatch', hexB), q, Math.max(2, q >> 1), q);
  return (x, y, z) => {
    const bx = Math.floor(x / q);
    const bz = Math.floor(z / q);
    if (hexFlower && q <= 4 && ((bx * 11 + bz * 17) % 17 === 0)) {
      return hexFlower;
    }
    return (Math.sin(bx * 0.45) + Math.cos(bz * 0.48)) > 0 ? pA(x, y, z) : pB(x, y, z);
  };
}

function makeCoarseFluidShader(deepHex, midHex, crestHex, q = 4) {
  const pDeep = quantizePainter(paint('glaze', deepHex), q, Math.max(2, q >> 1), q);
  const pMid = quantizePainter(paint('glaze', midHex), q, Math.max(2, q >> 1), q);
  return (x, y, z) => {
    const qx = Math.floor(x / q) * q;
    const qz = Math.floor(z / q) * q;
    const w = Math.sin(qx * 0.24 + qz * 0.18) + Math.cos(qz * 0.29 - qx * 0.16);
    if (w > 1.48 && q <= 4) return crestHex;
    return w > 0.05 ? pMid(x, y, z) : pDeep(x, y, z);
  };
}

function fillCol(g, x, y0, y1, z, colorOrFn, mat = 1) {
  if (x < 0 || x >= g.dimX || z < 0 || z >= g.dimZ) return;
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const isFn = typeof colorOrFn === 'function';
  for (let y = ay; y <= by; y += 1) {
    g.set(x, y, z, isFn ? colorOrFn(x, y, z) : colorOrFn, mat);
  }
}

function sculptHexPrismFast(g, cx, cz, y0, y1, radius, bodyPainter, capPainter = null, mat = 1) {
  const rCeil = Math.ceil(radius) + 1;
  const s3 = 0.8660254;
  const capFn = capPainter ?? bodyPainter;
  for (let dz = -rCeil; dz <= rCeil; dz += 1) {
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      if (Math.max(ax, ax * 0.5 + az * s3) <= radius) {
        const x = Math.round(cx + dx);
        const z = Math.round(cz + dz);
        fillCol(g, x, y0, Math.max(y0, y1 - 1), z, bodyPainter, mat);
        g.set(x, y1, z, typeof capFn === 'function' ? capFn(x, y1, z) : capFn, mat);
      }
    }
  }
}

function sculptSteppedSpireFast(g, cx, cz, y0, y1, rBase, rTip, painter, dir = 1, step = 4, mat = 1) {
  const total = Math.abs(y1 - y0);
  for (let i = 0; i <= total; i += step) {
    const t = i / Math.max(1, total);
    const ya = y0 + dir * i;
    const yb = dir > 0 ? Math.min(y1, ya + step - 1) : Math.max(y1, ya - step + 1);
    const r = Math.max(1.0, rBase * Math.pow(1 - t, 0.78) + rTip * t);
    sculptHexPrismFast(g, cx, cz, Math.min(ya, yb), Math.max(ya, yb), r, painter, painter, mat);
  }
}

function craggyFootprintRadius(ang, baseR, seedPhase = 0.35) {
  const lobe3 = Math.cos(3 * ang + seedPhase) * 0.14;
  const spur5 = Math.sin(5 * ang - seedPhase * 1.7) * 0.09;
  const cleft = Math.max(0, Math.cos(2 * ang + seedPhase * 0.8)) * 0.11;
  return baseR * (0.86 + lobe3 + spur5 - cleft);
}

function sculptRootSpurs(g, cx, cz, spurs, gradeY, painter) {
  for (let i = 0; i < spurs.length; i += 1) {
    const [ox, oz, rx, rz, minRootY] = spurs[i];
    const px = Math.round(cx + ox);
    const pz = Math.round(cz + oz);
    const irx = Math.ceil(rx);
    const irz = Math.ceil(rz);
    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const nd = Math.hypot(dx / rx, dz / rz);
        if (nd > 1.0) continue;
        const rootBot = Math.min(gradeY, Math.round(minRootY + nd * (gradeY - minRootY)));
        fillCol(g, px + dx, rootBot, gradeY + 1, pz + dz, painter);
      }
    }
  }
}

function finishSubmergedWonder(id, g, ctx, originY) {
  const h = finish(id, g, ctx);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = +(pos[i] + originY).toFixed(5);
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + originY).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + originY).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

/* ============================================================================
 * STRATUM 1: Sunlit Sinkhole Meadow & Ivy Colonnade Skylight Shaft
 * ========================================================================== */

// 1. Stratum 1: Sunlit Sinkhole Meadow (`c1_sub_s1_sunlit_sinkhole_meadow`, vs = 0.043m)
function buildS1SunlitSinkholeMeadow(id, ctx = {}) {
  const vs = 0.043;
  const originY = -0.258; // 6 sub-grade cells (`y = 0..5`)
  const gradeY = 6;
  const q = ctx.lodLevel >= 1 ? 8 : 4;
  const g = grid(155, 158, 151, vs);
  const cx = 77;
  const cz = 75;
  const karstStrata = makeCoarseStrataShader(
    [0x666057, 0x827b70, 0x999184, 0x57524a, 0xa89f91],
    8,
    0.05,
    0.04,
    'ashlar',
    q
  );
  const soil = quantizePainter(paint('timber', 0x543e2e), q, Math.max(2, q >> 1), q);
  const sunlitMeadow = makeCoarseTurfShader(0x588c28, 0x82b33e, 0xf7e354, q);
  const ivyGreen = quantizePainter(paint('thatch', 0x3b782e), q, q, q);
  const springWater = makeCoarseFluidShader(0x1b7a99, 0x45c4db, 0xe6fcff, q);
  const sunGlow = quantizePainter(paint('glaze', 0xfff0a8), Math.max(2, q >> 1), 2, Math.max(2, q >> 1));
  const ashlarRuin = quantizePainter(paint('ashlar', 0x9c9588), q, q, q);

  // Asymmetric craggy fractured limestone sinkhole amphitheater with front `+Z` cutaway bay
  fillTerrain(g, 8, 146, 8, 142, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const maxR = craggyFootprintRadius(ang, 66, 0.42);
    if (r > maxR || (dz > 44 && Math.abs(dx - 8) < 18)) return;

    const poolDist = Math.hypot(dx - 12, dz - 10);
    if (poolDist < 19) {
      fillCol(g, x, gradeY, gradeY + 3, z, karstStrata);
      fillCol(g, x, gradeY + 4, gradeY + 7, z, springWater);
      if (poolDist < 9 && ((Math.floor(x / 4) + Math.floor(z / 4)) % 4 === 0)) {
        g.set(x, gradeY + 7, z, sunGlow(x, gradeY + 7, z), MAT_GLOW);
      }
      return;
    }

    const isFrontCutaway = dz > 18 && Math.abs(dx) < 38;
    if (r > 46 && !isFrontCutaway) {
      const wallFactor = Math.min(1, (r - 46) / Math.max(8, maxR - 46));
      const steppedCrown = Math.round(
        (gradeY + 70 + wallFactor * 54 + Math.sin(Math.floor(ang * 6)) * 5 - Math.max(0, dz) * 0.42) / 4
      ) * 4;
      fillCol(g, x, gradeY, steppedCrown - 3, z, karstStrata);
      fillCol(g, x, steppedCrown - 2, steppedCrown, z, ivyGreen);
    } else {
      const qx = Math.floor(x / 4) * 4;
      const qz = Math.floor(z / 4) * 4;
      const slope = Math.max(
        gradeY + 8,
        Math.round((gradeY + 14 + (12 - (qx - cx)) * 0.2 + (8 - (qz - cz)) * 0.15 + Math.sin(qx * 0.1 + qz * 0.1) * 2) / 2) * 2
      );
      fillCol(g, x, gradeY, slope - 3, z, karstStrata);
      fillCol(g, x, slope - 2, slope - 1, z, soil);
      g.set(x, slope, z, sunlitMeadow(x, slope, z));
    }
  });

  // Sub-grade jagged limestone bedrock root spurs (`y = 0..6`, `minY = -0.258m`)
  sculptRootSpurs(
    g,
    cx,
    cz,
    [
      [-38, -32, 16, 13, 0],
      [36, -30, 15, 14, 0],
      [-46, 12, 13, 16, 1],
      [44, 14, 14, 15, 0],
      [0, -48, 18, 11, 1],
    ],
    gradeY,
    karstStrata
  );

  // Overhanging upper sinkhole skylight lip at `-Z` + lush trailing ivy curtains & waterfall stream
  for (let deg = 204; deg <= 336; deg += 8) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(cx + Math.cos(rad) * 47);
    const rz = Math.round(cz + Math.sin(rad) * 45);
    sculptHexPrismFast(g, rx, rz, 134, 145, 7.5, karstStrata, ivyGreen);
    sculptHexPrismFast(g, rx, rz, 145, 148, 6.5, ivyGreen, ivyGreen);
    if (deg % 24 === 0) {
      const dropBot = 34 + (deg % 20);
      fillCol(g, rx - Math.round(Math.cos(rad) * 3), dropBot, 136, rz - Math.round(Math.sin(rad) * 3), ivyGreen);
      fillCol(g, rx - Math.round(Math.cos(rad) * 3) + 1, dropBot + 4, 136, rz - Math.round(Math.sin(rad) * 3), ivyGreen);
    }
  }

  // Sparkling spring waterfall feeding the sinkhole pool from the northern cliff
  strand(g, [[cx + 10, 132, cz - 42], [cx + 11, 72, cz - 26], [cx + 12, gradeY + 7, cz - 6]], 0xdcfaff, 1.8);

  // Ancient weathered dwarven ashlar ruin piers & blooming wildflower cushions in the sunbeam glade
  g.box(cx - 26, gradeY + 12, cz - 14, cx - 18, gradeY + 60, cz - 6, ashlarRuin);
  g.box(cx - 28, gradeY + 60, cz - 16, cx - 12, gradeY + 66, cz - 5, ashlarRuin);
  g.box(cx - 27, gradeY + 67, cz - 15, cx - 14, gradeY + 68, cz - 6, ivyGreen);
  for (const [fx, fz, col] of [[-12, 8, 0xfad638], [-24, 16, 0xfaf5d8], [-4, -18, 0xfad638], [28, -12, 0x99d959]]) {
    const flMat = quantizePainter(paint('thatch', col), Math.max(2, q >> 1), 2, Math.max(2, q >> 1));
    sculptHexPrismFast(g, cx + fx, cz + fz, gradeY + 14, gradeY + 21, 5.5, flMat, flMat);
  }

  pruneDisconnected(g, cx, gradeY + 2, cz);
  return finishSubmergedWonder(id, g, ctx, originY);
}

// 2. Stratum 1: Ivy Doric Colonnade & Skylight Shaft (`c1_sub_s1_ivy_colonnade_shaft`, vs = 0.043m)
function buildS1IvyColonnadeShaft(id, ctx) {
  const vs = 0.043;
  const g = grid(153, 158, 153, vs);
  const cx = 76;
  const cz = 76;
  const shaftStone = makeStrataShader([0x5c5f66, 0x737780, 0x898d96, 0x676a73], 7, 0.04, 0.04, 'ashlar');
  const doricMarble = paint('ashlar', 0xb0b4bd);
  const doricShade = paint('ashlar', 0x8a8e96);
  const ivy = paint('thatch', 0x3b7834);
  const moss = makeTurfShader(0x487a38, 0x669948, 0xd9f27e);
  const dewGlow = paint('glaze', 0x7ee8fa);

  // Stepped subterranean courtyard floor, rubble moss stairs & central astral-dew skylight basin
  fillTerrain(g, 10, 142, 10, 142, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    if (Math.max(Math.abs(dx), Math.abs(dz)) > 64) return;

    // Stepped processional moss-stone stair descending from `+Z` & `-Z` toward central sunken font
    const cheb = Math.max(Math.abs(dx), Math.abs(dz));
    if (cheb < 14) {
      g.box(x, 0, z, x, 5, z, shaftStone);
      g.box(x, 6, z, x, 9, z, dewGlow, MAT_GLOW);
    } else if (cheb < 20) {
      g.box(x, 0, z, x, 12, z, doricMarble);
    } else if (cheb < 46) {
      const stepH = 8 + Math.floor((cheb - 20) / 9) * 4;
      const isSeam = (x % 11 === 0) || (z % 11 === 0);
      g.box(x, 0, z, x, stepH, z, isSeam ? moss : shaftStone);
    } else {
      // Outer ragged rock-shaft walls on west, east & north (`-Z`)
      const isSouthEntry = dz > 34 && Math.abs(dx) < 34;
      const wallH = isSouthEntry ? 18 : Math.min(138, Math.round(24 + (cheb - 46) * 5.2 + Math.sin(x * 0.15 + z * 0.13) * 5));
      g.box(x, 0, z, x, wallH - 2, z, shaftStone);
      g.box(x, wallH - 1, z, x, wallH, z, moss);
    }
  });

  // 8 Fluted Doric Stone Columns surrounding the skylight shaft (`6` standing + `2` broken ruins)
  const colPositions = [
    [-34, -34, 132], [0, -34, 132], [34, -34, 132],
    [-34, 0, 132],                  [34, 0, 88],   // Broken mid-shaft east column!
    [-34, 34, 72],                  [34, 34, 132], // Broken mid-shaft SW column!
  ];

  for (let i = 0; i < colPositions.length; i += 1) {
    const [ox, oz, topY] = colPositions[i];
    const px = cx + ox;
    const pz = cz + oz;
    // Square Doric plinth & moulded cushion base
    g.box(px - 8, 12, pz - 8, px + 8, 18, pz + 8, doricShade);
    g.ellipsoid(px, 20, pz, 7.2, 2.5, 7.2, doricMarble);
    // Fluted column shaft
    for (let y = 21; y <= topY; y += 1) {
      const entasis = 6.2 - ((y - 21) / 120) * 0.9;
      sculptHexPrism(g, px, pz, y, y + 1, entasis, (y % 9 === 0) ? doricShade : doricMarble);
    }
    if (topY >= 130) {
      // Echinus & square Doric abacus capital
      g.ellipsoid(px, topY + 2, pz, 7.4, 2.5, 7.4, doricMarble);
      g.box(px - 8, topY + 4, pz - 8, px + 8, topY + 8, pz + 8, doricShade);
    } else {
      // Moss-capped broken fracture & fallen column drum on courtyard flagstones
      g.ellipsoid(px, topY + 1, pz, 6.0, 2.2, 6.0, moss);
      g.ellipsoid(px - Math.sign(ox) * 11, 17, pz + 5, 5.5, 4.8, 7.5, doricMarble);
    }
    // Spiraling evergreen ivy vine climbing every Doric column!
    const ivyPts = [];
    for (let s = 0; s <= 12; s += 1) {
      const vy = 15 + (s / 12) * (topY - 14);
      const va = i + s * 0.65;
      ivyPts.push([px + Math.cos(va) * 6.5, vy, pz + Math.sin(va) * 6.5]);
    }
    strand(g, ivyPts, ivy, 1.8);
  }

  // Carved stone architrave entablature & skylight cross-beams (`y = 140..151`) draped in hanging ivy curtains!
  g.box(cx - 42, 140, cz - 42, cx + 42, 149, cz - 26, doricMarble);
  g.box(cx - 42, 140, cz - 42, cx - 26, 149, cz + 8, doricMarble);
  g.box(cx + 26, 140, cz - 42, cx + 42, 149, cz - 18, doricMarble);
  g.box(cx + 26, 140, cz + 20, cx + 42, 149, cz + 42, doricMarble);
  g.box(cx - 42, 150, cz - 42, cx + 42, 151, cz - 26, moss);

  for (let x = cx - 30; x <= cx + 30; x += 12) {
    const drop = 82 + (Math.abs(x) % 25);
    strand(g, [[x, 140, cz - 26], [x, drop, cz - 25]], ivy, 1.6);
    g.set(x, drop, cz - 25, 0xbef264, MAT_GLOW);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * STRATUM 2: Travertine Karst River & Glowworm Curtain Grotto
 * ========================================================================== */

// 3. Stratum 2: Travertine Terrace Karst River (`c1_sub_s2_travertine_karst_river`, vs = 0.043m)
function buildS2TravertineKarstRiver(id, ctx) {
  const vs = 0.043;
  const g = grid(155, 150, 151, vs);
  const cx = 77;
  const cz = 75;
  const karstRock = makeStrataShader([0x59534a, 0x736b5f, 0x8a8072, 0x635c52], 6, 0.05, 0.06, 'ashlar');
  const travertineCream = paint('plaster', 0xede2cb);
  const travertineAmber = paint('plaster', 0xc9a878);
  const darkRiver = makeFluidShader(0x0f5c7d, 0x26a9c9, 0xd4f7ff);
  const terracePool = makeFluidShader(0x1b8ca8, 0x4fd9e8, 0xeaffff);
  const caveGlow = paint('glaze', 0x5eead4);

  // Winding S-bend underground karst river + east stalagmite shore (`y = 0..32`)
  fillTerrain(g, 8, 146, 8, 142, (x, z) => {
    const dx = (x - cx) / 68;
    const dz = (z - cz) / 66;
    if (dx * dx + dz * dz > 1.05) return;

    const riverX = cx + 12 + Math.sin((z - cz) * 0.055) * 16;
    const distRiver = Math.abs(x - riverX);
    if (distRiver < 16) {
      g.box(x, 0, z, x, 3, z, karstRock);
      g.box(x, 4, z, x, 7, z, darkRiver);
    } else if (x > riverX) {
      const bankH = Math.min(42, Math.round(10 + (distRiver - 16) * 0.8 + Math.sin(x * 0.14 + z * 0.11) * 3));
      g.box(x, 0, z, x, bankH, z, karstRock);
    } else {
      const baseH = Math.max(8, Math.round(12 + (riverX - 16 - x) * 0.4));
      g.box(x, 0, z, x, baseH, z, karstRock);
    }
  });

  // 6 Cascading Cream & Amber Travertine Rimstone Terrace Dams along the western karst slope!
  const dams = [
    [-34, -30, 24, 20, 62],
    [-26, -8, 25, 21, 49],
    [-32, 16, 24, 20, 38],
    [-14, 6, 22, 18, 28],
    [-18, 32, 24, 18, 20],
    [-2, -26, 20, 17, 34],
  ];
  for (let i = 0; i < dams.length; i += 1) {
    const [ox, oz, rx, rz, topY] = dams[i];
    const px = cx + ox;
    const pz = cz + oz;
    const wallMat = i % 2 === 0 ? travertineCream : travertineAmber;
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const nd = Math.hypot(dx / rx, dz / rz);
        if (nd > 1.06) continue;
        const x = px + dx;
        const z = pz + dz;
        if (nd >= 0.85) {
          g.box(x, 5, z, x, topY, z, nd > 0.95 ? travertineAmber : wallMat);
        } else {
          g.box(x, 5, z, x, topY - 3, z, wallMat);
          g.box(x, topY - 2, z, x, topY - 1, z, terracePool);
        }
      }
    }
  }

  // Soaring Karst Cavern Arch spanning the northern river bend (`y up to 144 -> ~6.19m`) dripping with stalactites!
  for (let s = -54; s <= 54; s += 2) {
    const u = s / 54;
    const archLow = Math.abs(s) > 36 ? 12 : Math.round(108 - u * u * 52);
    const archHigh = Math.round(140 - u * u * 18);
    const az = cz - 36 + Math.round(u * u * 10);
    g.ellipsoid(cx + s, (archLow + archHigh) * 0.5, az, 9, (archHigh - archLow) * 0.54, 15, karstRock);
    if (s % 8 === 0 && Math.abs(s) < 42) {
      const stalLen = 18 + (Math.abs(s * 3) % 18);
      sculptSpireColumn(g, cx + s, az + 2, archLow + 2, archLow - stalLen, 3.6, 0.9, travertineCream, -1);
      g.set(cx + s, archLow - stalLen - 1, az + 2, caveGlow(cx + s, archLow - stalLen - 1, az + 2), MAT_GLOW);
    }
  }

  // Rising stalagmite clusters along the eastern riverbank
  for (const [sx, sz, h, r] of [[44, -8, 86, 6.5], [50, 12, 72, 5.5], [40, 26, 58, 5.0], [34, 8, 44, 4.2]]) {
    sculptSpireColumn(g, cx + sx, cz + sz, 12, h, r, 1.1, travertineAmber, 1);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 4. Stratum 2: Glowworm Water-Curtain Stalagmite Grotto (`c1_sub_s2_glowworm_curtain_grotto`, vs = 0.043m)
function buildS2GlowwormCurtainGrotto(id, ctx = {}) {
  const vs = 0.043;
  const originY = -0.258; // 6 sub-grade cells (`y = 0..5`)
  const gradeY = 6;
  const q = ctx.lodLevel >= 1 ? 8 : 4;
  const g = grid(153, 158, 149, vs);
  const cx = 76;
  const cz = 74;
  const grottoRock = makeCoarseStrataShader([0x3b4454, 0x4d596b, 0x616e82, 0x2f3745], 10, 0.04, 0.04, 'ashlar', q);
  const calciteStone = quantizePainter(paint('plaster', 0x9aaec4), q, q, q);
  const deepPool = makeCoarseFluidShader(0x0b2e4f, 0x165b8c, 0x7ce8ff, q);
  const nightMoss = quantizePainter(paint('thatch', 0x28857a), q, Math.max(2, q >> 1), q);
  const glowCyan = quantizePainter(paint('glaze', 0x4ef2ff), q, q, q);
  const glowTeal = quantizePainter(paint('glaze', 0x56f5b8), q, q, q);

  // Craggy subterranean mirror pool, mossy stalagmite islets & vaulted cathedral grotto shell (`y = gradeY..152`)
  fillTerrain(g, 8, 144, 8, 140, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const maxR = craggyFootprintRadius(ang, 65, 1.15);
    if (r > maxR || (dz > 44 && Math.abs(dx + 10) < 18)) return;

    const isGrottoBackWall = dz < -22 || (r > 49 && dz < 16);
    const isleA = Math.hypot(dx + 18, dz - 4) < 15;
    const isleB = Math.hypot(dx - 20, dz + 8) < 14;
    const isleC = Math.hypot(dx, dz + 22) < 11;

    if (isGrottoBackWall) {
      const wallT = Math.min(1, Math.max((r - 49) / Math.max(8, maxR - 49), (-22 - dz) / 40));
      const h = Math.min(152, Math.round((gradeY + 28 + wallT * 116) / 4) * 4);
      fillCol(g, x, gradeY, h, z, grottoRock);
    } else if (isleA || isleB || isleC) {
      fillCol(g, x, gradeY, gradeY + 9, z, grottoRock);
      fillCol(g, x, gradeY + 10, gradeY + 11, z, nightMoss);
    } else {
      fillCol(g, x, gradeY, gradeY + 3, z, grottoRock);
      fillCol(g, x, gradeY + 4, gradeY + 7, z, deepPool);
    }

    // Smoothly stepped overarching cathedral grotto canopy hood (`z = 16..94`)
    if (z >= 16 && z <= 94) {
      const zNorm = (z - 16) / 78;
      const halfSpan = 56 - zNorm * 11;
      if (Math.abs(dx) <= halfSpan) {
        const u = dx / halfSpan;
        const archBot = Math.round((134 - u * u * 32 - zNorm * 6) / 4) * 4;
        const archTop = Math.round((152 - u * u * 14 - zNorm * 5) / 4) * 4;
        if (archTop > archBot) {
          fillCol(g, x, archBot, archTop, z, grottoRock);
        }
      }
    }
  });

  // Sub-grade karst bedrock root keels (`y = 0..6`, `minY = -0.258m`)
  sculptRootSpurs(
    g,
    cx,
    cz,
    [
      [-36, -34, 16, 14, 0],
      [38, -32, 15, 14, 0],
      [-48, 4, 13, 16, 1],
      [46, 6, 14, 15, 0],
      [0, -48, 18, 12, 0],
    ],
    gradeY,
    grottoRock
  );

  // Calcite stalagmite spires rising from the three mirror-pool islets (with fused floor-to-ceiling column)
  const stalagmites = [
    [-18, -4, 106, 7.5], [-24, 0, 62, 5.2], [-12, -9, 48, 4.4],
    [20, 8, 132, 8.0], [26, 3, 68, 5.4], [15, 13, 52, 4.4],
    [0, 22, 58, 5.5], [6, 20, 42, 4.0],
  ];
  for (const [ox, oz, topY, rad] of stalagmites) {
    sculptSteppedSpireFast(g, cx + ox, cz + oz, gradeY + 10, topY, rad, 1.5, calciteStone, 1, 4);
  }

  // 22 Starry Bioluminescent Glowworm Silk Curtains & Water-Droplet Tips hanging from the grotto vault
  const silkStep = ctx.lodLevel >= 1 ? 2 : 1;
  for (let i = 0; i < 22; i += silkStep) {
    const gx = Math.round((cx - 40 + ((i * 23) % 81)) / 2) * 2;
    const gz = Math.round((22 + ((i * 19) % 66)) / 2) * 2;
    const zNorm = (gz - 16) / 78;
    const halfSpan = 56 - zNorm * 11;
    if (Math.abs(gx - cx) > halfSpan - 6) continue;
    const u = (gx - cx) / halfSpan;
    const ceilY = Math.round((134 - u * u * 32 - zNorm * 6) / 4) * 4;
    const dropLen = 20 + ((i * 11) % 36);
    const botY = ceilY - dropLen;
    const mat = i % 2 === 0 ? glowCyan : glowTeal;
    fillCol(g, gx, botY + 2, ceilY + 3, gz, mat, MAT_GLOW);
    fillCol(g, gx + 1, botY + 2, ceilY + 3, gz, mat, MAT_GLOW);
    g.box(gx - 1, botY, gz, gx + 2, botY + 2, gz + 1, mat, MAT_GLOW);
  }

  pruneDisconnected(g, cx, gradeY + 2, cz);
  return finishSubmergedWonder(id, g, ctx, originY);
}

/* ============================================================================
 * STRATUM 3: Sunken Golden Pasture & Drowned Belfry Lake Isle
 * ========================================================================== */

// 5. Stratum 3: Sunken Eternal-Daylight Golden Pasture (`c1_sub_s3_sunken_golden_pasture`, vs = 0.043m)
function buildS3SunkenGoldenPasture(id, ctx) {
  const vs = 0.043;
  const g = grid(155, 148, 149, vs);
  const cx = 77;
  const cz = 74;
  const cavernSlate = makeStrataShader([0x595143, 0x736855, 0x8a7d66, 0x4a4337], 6, 0.05, 0.05, 'ashlar');
  const goldenPasture = makeTurfShader(0xc99c2e, 0xe3ba42, 0xfff5b8);
  const loam = paint('timber', 0x5c442e);
  const brook = makeFluidShader(0x2282a3, 0x56c7e0, 0xebfcff);
  const sunQuartz = paint('glaze', 0xffcf4d);
  const ancientWall = paint('ashlar', 0x9e937f);

  // Rolling golden subterranean pasture hills, clear brook & towering quartz-veined cavern wall (`y = 0..142`)
  fillTerrain(g, 8, 146, 8, 140, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx / 68, dz / 65);
    if (r > 1.05) return;

    // Towering northern cavern vault ridge embedded with eternal-daylight sun-quartz veins!
    if (dz < -28) {
      const t = Math.min(1, (-28 - dz) / 34);
      const cliffH = Math.round(32 + Math.pow(t, 0.68) * 106 - Math.abs(dx) * 0.32 + Math.sin(x * 0.14) * 4);
      g.box(x, 0, z, x, Math.max(16, cliffH), z, cavernSlate);
      return;
    }

    const brookZ = cz + 12 + Math.sin(dx * 0.065) * 10;
    if (Math.abs(z - brookZ) < 8) {
      g.box(x, 0, z, x, 4, z, cavernSlate);
      g.box(x, 5, z, x, 8, z, brook);
    } else {
      const hill = Math.round(14 + Math.sin(x * 0.065) * 6 + Math.cos(z * 0.075) * 6 + (cz - z) * 0.16);
      const h = Math.max(9, hill);
      g.box(x, 0, z, x, h - 3, z, cavernSlate);
      g.box(x, h - 2, z, x, h - 1, z, loam);
      g.set(x, h, z, goldenPasture(x, h, z));
    }
  });

  // Branching warm-gold luminous eternal-daylight quartz veins across the cavern brow (`MAT_GLOW`)!
  const veins = [
    [[-42, 46, -40], [-18, 86, -46], [0, 122, -52], [22, 94, -47], [44, 52, -39]],
    [[-18, 86, -46], [-28, 118, -50]],
    [[22, 94, -47], [30, 124, -51]],
    [[0, 74, -43], [0, 136, -54]],
  ];
  for (const pts of veins) {
    sculptTaperedTube(
      g,
      pts.map(([ox, oy, oz]) => [cx + ox, oy, cz + oz]),
      3.8,
      2.0,
      sunQuartz,
      MAT_GLOW
    );
  }
  // Radiant golden crystal cluster spires on the meadow knolls
  for (const [qx, qz, qh] of [[-32, -12, 58], [34, -8, 52], [-12, 26, 44], [36, 28, 46]]) {
    sculptHexPrism(g, cx + qx, cz + qz, 18, qh, 4.8, sunQuartz, sunQuartz, MAT_GLOW);
    sculptHexPrism(g, cx + qx + 5, cz + qz + 3, 18, qh - 12, 3.4, sunQuartz, sunQuartz, MAT_GLOW);
  }

  // Ruined dry-stone pasture wall & small stone footbridge arch over the brook
  for (let x = cx - 38; x <= cx + 14; x += 1) {
    const wh = x > cx - 6 && x < cx + 2 ? 20 : 30 + Math.round(Math.sin(x * 0.25) * 3);
    g.box(x, 12, cz - 8, x, wh, cz - 4, ancientWall);
  }
  for (let z = cz + 2; z <= cz + 24; z += 1) {
    const u = (z - (cz + 13)) / 11;
    const archY = Math.round(22 - u * u * 8);
    g.box(cx + 16, Math.max(8, archY - 4), z, cx + 26, archY, z, ancientWall);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 6. Stratum 3: Drowned Bronze-Belfry Lake Isle (`c1_sub_s3_drowned_belfry_lake_isle`, vs = 0.043m)
function buildS3DrownedBelfryLake(id, ctx) {
  const vs = 0.043;
  const g = grid(153, 168, 153, vs);
  const cx = 76;
  const cz = 76;
  const reefRock = makeStrataShader([0x3b4954, 0x4f606e, 0x647887], 6, 0.05, 0.05, 'ashlar');
  const mirrorLake = makeFluidShader(0x0c344a, 0x19617d, 0x8ae8f2);
  const towerStone = paint('ashlar', 0x8b9299);
  const mossyStone = paint('thatch', 0x457d58);
  const verdigrisBronze = paint('metal', 0x3b9c88);
  const antiqueBronze = paint('metal', 0xa87d3e);
  const lotusGlow = paint('glaze', 0x8cf7d4);
  const lilyPad = paint('thatch', 0x2e734c);

  // Quiet underground mirror lake & central craggy reef island (`y = 0..24`)
  fillTerrain(g, 8, 144, 8, 144, (x, z) => {
    const r = Math.hypot(x - cx, z - cz);
    if (r > 67) return;
    const isleDist = Math.hypot((x - cx) / 26, (z - cz) / 24);
    const outerShore = r > 57;

    if (isleDist < 1.0) {
      const h = Math.round(9 + (1 - isleDist) * 15 + Math.sin(x * 0.2 + z * 0.2) * 2);
      g.box(x, 0, z, x, h - 1, z, reefRock);
      g.set(x, h, z, mossyStone(x, h, z));
    } else if (outerShore) {
      const h = Math.round(9 + (r - 57) * 1.4 + Math.sin(x * 0.14) * 2);
      g.box(x, 0, z, x, h, z, reefRock);
    } else {
      g.box(x, 0, z, x, 3, z, reefRock);
      g.box(x, 4, z, x, 8, z, mirrorLake);
    }
  });

  // Glowing aquatic bioluminescent water-lilies floating on the mirror lake!
  for (let i = 0; i < 14; i += 1) {
    const ang = i * 2.399 + 0.4;
    const dist = 32 + (i % 3) * 7;
    const lx = Math.round(cx + Math.cos(ang) * dist);
    const lz = Math.round(cz + Math.sin(ang) * dist);
    g.ellipsoid(lx, 8, lz, 5.2, 1.0, 5.0, lilyPad);
    g.ellipsoid(lx, 10, lz, 2.2, 2.0, 2.2, lotusGlow, MAT_GLOW);
  }

  // Picturesquely Tilted Half-Drowned Ancient Belfry Tower (`tilting +X/+Z`, `y = 6..162 -> ~6.97m`)!
  for (let h = 0; h <= 116; h += 1) {
    const y = 8 + h;
    const tiltX = Math.round(cx - 4 + h * 0.11);
    const tiltZ = Math.round(cz - 3 + h * 0.06);
    const halfW = h < 68 ? 16 : 15;
    const inBelfryStage = h >= 72 && h <= 104;
    const inLowerWindow = h >= 26 && h <= 52;

    for (let dz = -halfW; dz <= halfW; dz += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax < halfW - 3 && az < halfW - 3 && h !== 68 && h !== 106) continue;
        // Open arched belfry windows on all 4 sides!
        if (inBelfryStage && ((ax < 7 && az >= halfW - 3) || (az < 7 && ax >= halfW - 3))) {
          const archR = Math.hypot(Math.min(ax, az), Math.max(0, h - 95));
          if (archR < 7.5) continue;
        }
        if (inLowerWindow && ((ax < 4 && az >= halfW - 3) || (az < 4 && ax >= halfW - 3))) continue;

        const wx = tiltX + dx;
        const wz = tiltZ + dz;
        const mat = h < 14 ? mossyStone : (h === 68 || h === 70 || h >= 105) ? verdigrisBronze : ((wx + y + wz) % 19 === 0 ? mossyStone : towerStone);
        g.set(wx, y, wz, mat(wx, y, wz));
      }
    }
  }

  // Great patinated bronze bell (`MAT_METAL`) suspended inside the open belfry stage!
  const bellX = Math.round(cx - 4 + 88 * 0.11);
  const bellZ = Math.round(cz - 3 + 88 * 0.06);
  strand(g, [[bellX, 114, bellZ], [bellX, 98, bellZ]], antiqueBronze, 1.5, MAT_METAL);
  for (let by = 82; by <= 98; by += 1) {
    const bt = (98 - by) / 16;
    const br = 3.2 + bt * 4.5 + (bt > 0.82 ? 1.5 : 0);
    g.ellipsoid(bellX, by, bellZ, br, 1.1, br, antiqueBronze, MAT_METAL);
  }
  g.ellipsoid(bellX, 80, bellZ, 1.8, 2.0, 1.8, lotusGlow, MAT_GLOW);

  // Patinated verdigris-bronze octagonal spire roof (`y = 125..162`)
  for (let sh = 0; sh <= 38; sh += 1) {
    const y = 124 + sh;
    const sx = Math.round(cx - 4 + (116 + sh) * 0.11);
    const sz = Math.round(cz - 3 + (116 + sh) * 0.06);
    const sr = Math.max(1.0, 17 * (1 - sh / 39));
    sculptHexPrism(g, sx, sz, y, y + 1, sr, verdigrisBronze);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * STRATUM 4: Giant Bioluminescent Fungal Canopy & Mycelium Bridge Fen
 * ========================================================================== */

// 7. Stratum 4: Giant Two-Tone Bioluminescent Canopy Mushroom Forest (`vs = 0.043m`)
function buildS4GiantBiolumForest(id, ctx) {
  const vs = 0.043;
  const g = grid(157, 162, 153, vs);
  const cx = 78;
  const cz = 76;
  const darkShale = paint('ashlar', 0x2c283d);
  const sporeMoss = makeTurfShader(0x284d5e, 0x452d6b, 0x67f2e8);
  const fungalStalk = paint('timber', 0xd6cde8);
  const gillGlow = paint('glaze', 0x3ef2e6);
  const capSapphire = paint('plaster', 0x2458b8);
  const capAmethyst = paint('plaster', 0x7335b8);
  const capSpotGlow = paint('glaze', 0xb8fff5);

  // Spore-moss cavern bed & glowing intertwined mycelium surface roots (`y = 0..20`)
  fillTerrain(g, 8, 148, 8, 144, (x, z) => {
    const dx = (x - cx) / 69;
    const dz = (z - cz) / 67;
    if (dx * dx + dz * dz > 1.05) return;
    const h = Math.max(5, Math.round(13 - (dx * dx + dz * dz) * 5 + Math.sin(x * 0.11 + z * 0.12) * 3));
    g.box(x, 0, z, x, h - 2, z, darkShale);
    g.box(x, h - 1, z, x, h, z, sporeMoss);
  });

  // 5 Towering Curved-Stalk Giant Bioluminescent Umbrella Mushrooms (`heights up to y = 156 -> ~6.71m`)!
  const mushrooms = [
    [0, -2, 8, 8, 142, 34, 15, true],
    [-34, 14, -44, 20, 108, 25, 12, false],
    [34, 12, 46, 18, 114, 26, 12, true],
    [-26, -26, -34, -34, 86, 21, 10, false],
    [26, -28, 34, -36, 76, 19, 9, true],
  ];

  for (let i = 0; i < mushrooms.length; i += 1) {
    const [bx, bz, tx, tz, capY, capR, capH, isSapphire] = mushrooms[i];
    // Glowing mycelium surface roots radiating from mushroom base
    for (let r = 0; r < 4; r += 1) {
      const ra = i + r * 1.57;
      sculptTaperedTube(
        g,
        [[cx + bx, 14, cz + bz], [cx + bx + Math.cos(ra) * 18, 10, cz + bz + Math.sin(ra) * 18]],
        2.8,
        1.2,
        r % 2 === 0 ? gillGlow : fungalStalk,
        r % 2 === 0 ? MAT_GLOW : 1
      );
    }

    // Graceful S-curved fibrous mushroom stalk + glowing collar skirt
    const midX = cx + (bx + tx) * 0.5 + (i % 2 === 0 ? -5 : 5);
    const midZ = cz + (bz + tz) * 0.5;
    sculptTaperedTube(
      g,
      [[cx + bx, 8, cz + bz], [midX, capY * 0.52, midZ], [cx + tx, capY - 2, cz + tz]],
      6.4 - i * 0.5,
      3.8 - i * 0.3,
      fungalStalk
    );
    g.ellipsoid(midX, capY * 0.68, midZ, 7.5 - i * 0.5, 2.0, 7.5 - i * 0.5, gillGlow, MAT_GLOW);

    // Radiant cyan-turquoise radial gill underside (`MAT_GLOW`) + two-tone sapphire/amethyst umbrella cap!
    const mx = cx + tx;
    const mz = cz + tz;
    g.ellipsoid(mx, capY - 2, mz, capR * 0.88, 3.2, capR * 0.88, gillGlow, MAT_GLOW);

    const mainCap = isSapphire ? capSapphire : capAmethyst;
    const rimCap = isSapphire ? capAmethyst : capSapphire;
    for (let dy = 0; dy <= capH; dy += 1) {
      const t = dy / capH;
      const r = capR * Math.sqrt(Math.max(0.04, 1 - t * t));
      g.ellipsoid(mx, capY + dy, mz, r, 1.3, r * 0.96, dy <= 3 ? rimCap : mainCap);
    }

    // Luminescent pearl warts crowning the giant mushroom dome
    for (let w = 0; w < 8; w += 1) {
      const wa = w * 0.785 + i;
      const wr = capR * 0.52;
      g.ellipsoid(mx + Math.cos(wa) * wr, capY + capH * 0.68, mz + Math.sin(wa) * wr, 2.4, 1.6, 2.4, capSpotGlow, MAT_GLOW);
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 8. Stratum 4: Braided Mycelium Natural Bridge & Purple Spore Fen (`vs = 0.042m`)
function buildS4MyceliumSporeBridge(id, ctx) {
  const vs = 0.042;
  const g = grid(157, 142, 147, vs);
  const cx = 78;
  const cz = 73;
  const bogStone = paint('ashlar', 0x332842);
  const fenMoss = makeTurfShader(0x36595e, 0x563978, 0x80ffea);
  const purpleMire = makeFluidShader(0x4f1d7a, 0x9338c9, 0xf0abfc);
  const myceliumCord = paint('timber', 0xe6e0f2);
  const myceliumGlow = paint('glaze', 0x7ef7e8);
  const lanternCap = paint('glaze', 0xffb838);

  // Glowing purple spore-mire channel (`north-south`) flanked by mossy fen banks (`y = 0..26`)
  fillTerrain(g, 8, 148, 8, 138, (x, z) => {
    const dx = (x - cx) / 69;
    const dz = (z - cz) / 64;
    if (dx * dx + dz * dz > 1.05) return;

    const fenCenter = cx + Math.sin((z - cz) * 0.06) * 10;
    const dist = Math.abs(x - fenCenter);
    if (dist < 22) {
      g.box(x, 0, z, x, 4, z, bogStone);
      g.box(x, 5, z, x, 8, z, purpleMire);
      if ((x * 7 + z * 11) % 37 === 0) {
        g.set(x, 9, z, 0xe879f9, MAT_GLOW);
      }
    } else {
      const h = Math.min(28, Math.round(10 + (dist - 22) * 0.52 + Math.sin(x * 0.13 + z * 0.12) * 3));
      g.box(x, 0, z, x, h - 2, z, bogStone);
      g.box(x, h - 1, z, x, h, z, fenMoss);
    }
  });

  // Colossal Braided Pale-Luminous Mycelium Natural Arch Bridge spanning the purple fen (`y = 14..122`)!
  for (let b = 0; b < 6; b += 1) {
    const pts = [];
    for (let s = -54; s <= 54; s += 6) {
      const u = s / 54;
      const baseArchY = 114 - u * u * 94;
      const braidZ = Math.sin(u * Math.PI * 3 + b * 1.047) * 7;
      const braidY = Math.cos(u * Math.PI * 3 + b * 1.047) * 4;
      pts.push([cx + s, baseArchY + braidY, cz + braidZ]);
    }
    const isGlowStrand = b % 2 === 0;
    sculptTaperedTube(g, pts, 4.6, 4.2, isGlowStrand ? myceliumGlow : myceliumCord, isGlowStrand ? MAT_GLOW : 1);
  }

  // Clusters of glowing amber & cyan lantern fungi sprouting along both banks and bridge abutments!
  const lanternClusters = [
    [-46, -20, 22, 14], [-52, 16, 22, 16], [46, -18, 22, 15], [50, 20, 22, 14],
    [-34, 0, 74, 12], [34, 2, 74, 12], [0, 0, 118, 10],
  ];
  for (let i = 0; i < lanternClusters.length; i += 1) {
    const [ox, oz, baseY, h] = lanternClusters[i];
    strand(g, [[cx + ox, baseY - 2, cz + oz], [cx + ox, baseY + h, cz + oz]], myceliumCord, 1.8);
    g.ellipsoid(cx + ox, baseY + h + 2, cz + oz, 6.5, 4.5, 6.5, i % 2 === 0 ? lanternCap : myceliumGlow, MAT_GLOW);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * STRATUM 5: Frozen Crystal Aquifer Vault & Rime Stalagmite Echo Hall
 * ========================================================================== */

// 9. Stratum 5: Frozen Crystal Aquifer Vault (`c1_sub_s5_frozen_crystal_aquifer_vault`, vs = 0.044m)
function buildS5FrozenCrystalAquifer(id, ctx = {}) {
  const vs = 0.044;
  const originY = -0.264; // 6 sub-grade cells (`y = 0..5`)
  const gradeY = 6;
  const q = ctx.lodLevel >= 1 ? 8 : 4;
  const g = grid(155, 162, 149, vs);
  const cx = 77;
  const cz = 74;
  const cryoSlate = makeCoarseStrataShader([0x2b394a, 0x3b4e63, 0x4f6680], 10, 0.04, 0.04, 'ashlar', q);
  const rimeSnow = quantizePainter(paint('plaster', 0xe6f4fc), q, q, q);
  const iceMirror = makeCoarseFluidShader(0x165e8a, 0x4cb8e0, 0xdcf7ff, q);
  const glacierIce = quantizePainter(paint('glaze', 0x5cc4eb), q, q, q);
  const crystalGlow = quantizePainter(paint('glaze', 0x7ef2ff), q, q, q);

  // Fractured multi-spur glacial canyon & open rift river mouths (NO oval coaster disk!)
  fillTerrain(g, 8, 146, 8, 140, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const spurR = 64 * (0.78 + 0.17 * Math.cos(4 * ang + 0.72) + 0.09 * Math.sin(3 * ang - 0.5));
    const inNorthSouthFjord = Math.abs(dx) < 19 && Math.abs(dz) > 40;
    const inFlankCleft = Math.abs(dz + 4) < 12 && Math.abs(dx) > 52;
    if (r > spurR || inNorthSouthFjord || inFlankCleft) return;

    const riverHalfW = 22 + Math.round(Math.sin(Math.floor(z / 4) * 0.28) * 4);
    const dist = Math.abs(dx);
    if (dist < riverHalfW) {
      fillCol(g, x, gradeY, gradeY + 3, z, cryoSlate);
      fillCol(g, x, gradeY + 4, gradeY + 8, z, iceMirror);
    } else {
      const h = Math.min(
        gradeY + 34,
        Math.round((gradeY + 12 + (dist - riverHalfW) * 0.58 + Math.sin(Math.floor(x / 4) * 0.4 + Math.floor(z / 4) * 0.35) * 3) / 4) * 4
      );
      fillCol(g, x, gradeY, h - 3, z, cryoSlate);
      fillCol(g, x, h - 2, h, z, rimeSnow);
    }

    // Sweeping Frozen Glacial Ice Arch Vault spanning the underground ice-mirror river (`z = cz - 24 .. cz + 18`)
    if (z >= cz - 24 && z <= cz + 18 && Math.abs(dx) <= 54) {
      const u = dx / 54;
      const archLow = Math.abs(dx) > 40
        ? gradeY + 14
        : Math.round((116 - u * u * 54) / 4) * 4;
      const archHigh = Math.round((150 - u * u * 18) / 4) * 4;
      if (archHigh > archLow) {
        const isRib = Math.floor(Math.abs(dx) / 8) % 2 === 0 && (Math.abs(dx) % 8 < 4);
        fillCol(g, x, archLow, archHigh, z, isRib ? rimeSnow : glacierIce);
      }
    }
  });

  // 4 Asymmetric sub-grade cryo-slate bedrock root keels under the 4 canyon buttresses (`y = 0..6`, `minY = -0.264m`)
  sculptRootSpurs(
    g,
    cx,
    cz,
    [
      [-38, -28, 15, 13, 0],
      [38, -28, 15, 13, 0],
      [-40, 24, 15, 13, 0],
      [40, 24, 15, 13, 1],
    ],
    gradeY,
    cryoSlate
  );

  // 9 Giant Canted Translucent-Cerulean Hexagonal Ice Crystal Prisms jutting from both frozen banks & crown!
  const prisms = [
    [-40, 24, gradeY + 10, 122, 16, -6, 7.5, true],
    [-46, 16, gradeY + 10, 90, 12, 4, 6.0, false],
    [40, 22, gradeY + 10, 128, -18, -5, 7.8, true],
    [46, 12, gradeY + 10, 96, -12, 5, 6.2, false],
    [-38, -26, gradeY + 10, 112, 14, 8, 7.0, true],
    [38, -28, gradeY + 10, 116, -15, 8, 7.2, true],
    [-22, 32, gradeY + 6, 68, 6, -8, 5.2, false],
    [22, 32, gradeY + 6, 72, -6, -8, 5.4, false],
    [0, -8, 146, 158, 2, 0, 5.5, true],
  ];
  for (const [ox, oz, y0, y1, lx, lz, rad, isGlow] of prisms) {
    for (let y = y0; y <= y1; y += 4) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const r = t > 0.78 ? Math.max(1.2, rad * (1 - (t - 0.78) * 3.8)) : rad * (1 - t * 0.14);
      sculptHexPrismFast(
        g,
        cx + ox + lx * t,
        cz + oz + lz * t,
        y,
        Math.min(y1, y + 3),
        r,
        isGlow && t > 0.42 ? crystalGlow : glacierIce,
        rimeSnow,
        isGlow && t > 0.56 ? MAT_GLOW : 1
      );
    }
  }

  pruneDisconnected(g, cx, gradeY + 2, cz);
  return finishSubmergedWonder(id, g, ctx, originY);
}

// 10. Stratum 5: Silver-Rime Pipe-Organ Stalagmite Echo Hall (`vs = 0.043m`)
function buildS5RimeStalagmiteEchoHall(id, ctx = {}) {
  const vs = 0.043;
  const originY = -0.258; // 6 sub-grade cells (`y = 0..5`)
  const gradeY = 6;
  const q = ctx.lodLevel >= 1 ? 8 : 4;
  const g = grid(155, 166, 149, vs);
  const cx = 77;
  const cz = 74;
  const iceSlate = makeCoarseStrataShader([0x334154, 0x465870, 0x5c718c], 8, 0.03, 0.04, 'ashlar', q);
  const silverRime = quantizePainter(paint('plaster', 0xf0f7fc), q, q, q);
  const frostBlue = quantizePainter(paint('glaze', 0x8ac9eb), q, q, q);
  const echoGlow = quantizePainter(paint('glaze', 0x6be8ff), q, q, q);

  // Craggy multi-spur curved rime-frosted acoustic terrace steps & echo stage (`y = gradeY..34`)
  fillTerrain(g, 8, 146, 8, 140, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const maxR = craggyFootprintRadius(ang, 65, 2.05);
    if (r > maxR || (dz > 44 && Math.abs(dx) > 26)) return;

    const stageDist = Math.hypot(dx, dz - 16);
    const tier = Math.min(5, Math.floor(stageDist / 14));
    const stepH = gradeY + 8 + tier * 4;
    fillCol(g, x, gradeY, stepH - 2, z, iceSlate);
    fillCol(g, x, stepH - 1, stepH, z, (stageDist % 14 < 3 && q <= 4) ? frostBlue : silverRime);
  });

  // Sub-grade cryo-slate bedrock root keels (`y = 0..6`, `minY = -0.258m`)
  sculptRootSpurs(
    g,
    cx,
    cz,
    [
      [-40, -24, 15, 14, 0],
      [40, -24, 15, 14, 0],
      [0, -44, 18, 13, 0],
      [-32, 22, 14, 13, 1],
      [32, 22, 14, 13, 1],
    ],
    gradeY,
    iceSlate
  );

  // Central resonant ice-crystal echo dais (`z = cz + 16`)
  sculptHexPrismFast(g, cx, cz + 16, gradeY + 8, gradeY + 14, 15, frostBlue, silverRime);
  sculptHexPrismFast(g, cx, cz + 16, gradeY + 14, gradeY + 23, 6.5, echoGlow, silverRime, MAT_GLOW);

  // Cathedral Pipe-Organ Ranks of 18 Hexagonal-Fluted Silver-Rime Ice Stalagmites (`y up to 162`)
  for (let i = 0; i < 18; i += 1) {
    const rank = i < 7 ? 0 : i < 13 ? 1 : 2;
    const idxInRank = rank === 0 ? i - 3 : rank === 1 ? i - 9.5 : i - 15;
    const angSpan = rank === 0 ? 0.31 : rank === 1 ? 0.35 : 0.42;
    const ang = -Math.PI * 0.5 + idxInRank * angSpan;
    const rad = rank === 0 ? 50 : rank === 1 ? 37 : 24;
    const sx = Math.round((cx + Math.cos(ang) * rad) / 2) * 2;
    const sz = Math.round((cz + 10 + Math.sin(ang) * (rad * 0.85)) / 2) * 2;

    const centerPeak = 1 - Math.abs(idxInRank) / (rank === 0 ? 4 : 3.5);
    const topY = Math.round(
      ((rank === 0 ? 100 : rank === 1 ? 72 : 48) + centerPeak * (rank === 0 ? 62 : rank === 1 ? 42 : 24)) / 4
    ) * 4;
    const baseR = rank === 0 ? 7.0 : rank === 1 ? 5.8 : 4.6;

    for (let y = gradeY + 10; y <= topY; y += 6) {
      const t = (y - (gradeY + 10)) / Math.max(1, topY - (gradeY + 10));
      const isRimeCollar = q <= 4 && (Math.floor((y - gradeY) / 6) % 2 === 0);
      const rimePlume = isRimeCollar ? 1.0 * (1 - t * 0.4) : 0;
      const r = Math.max(1.2, baseR * (1 - t * 0.74) + rimePlume);
      const isCoreGlow = t > 0.70 && (i % 3 === 0);
      const mat = isCoreGlow ? echoGlow : isRimeCollar ? silverRime : frostBlue;
      sculptHexPrismFast(
        g,
        sx,
        sz,
        y,
        Math.min(topY, y + 5),
        r,
        mat,
        silverRime,
        isCoreGlow ? MAT_GLOW : 1
      );
    }
  }

  pruneDisconnected(g, cx, gradeY + 2, cz);
  return finishSubmergedWonder(id, g, ctx, originY);
}

/* ============================================================================
 * STRATUM 6: Magma Abyss Basalt Crucible & Obsidian Double-Arch Rift
 * ========================================================================== */

// 11. Stratum 6: Magma Abyss Basalt Crucible (`c1_sub_s6_magma_abyss_basalt_crucible`, vs = 0.044m)
function buildS6MagmaBasaltCrucible(id, ctx = {}) {
  const vs = 0.044;
  const originY = -0.264; // 6 sub-grade cells (`y = 0..5` -> `minY = -0.264m <= -0.22m`)
  const gradeY = 6;
  const q = ctx.lodLevel >= 1 ? 8 : 4;
  const g = grid(155, 164, 155, vs);
  const cx = 77;
  const cz = 77;
  const blackBasalt = quantizePainter(paint('ashlar', 0x202128), q, q, q);
  const scorchedBasalt = quantizePainter(paint('ashlar', 0x353138), q, q, q);
  const cinderCrust = quantizePainter(paint('ashlar', 0x4f2b22), q, q, q);
  const lavaLake = makeCoarseFluidShader(0xd93814, 0xff7b1c, 0xffe45e, q);
  const coreMagma = quantizePainter(paint('glaze', 0xffae24), q, q, q);

  // Churning molten magma cauldron encircled by craggy fractured columnar-basalt rim (`y = gradeY..26`)
  fillTerrain(g, 8, 146, 8, 146, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const maxR = craggyFootprintRadius(ang, 66, 0.88);
    if (r > maxR || (dz > 46 && Math.abs(dx - 12) < 16)) return;

    const slagIsleA = Math.hypot(dx + 14, dz - 8) < 11;
    const slagIsleB = Math.hypot(dx - 16, dz + 10) < 10;

    if (slagIsleA || slagIsleB) {
      fillCol(g, x, gradeY, gradeY + 12, z, scorchedBasalt);
      g.set(x, gradeY + 13, z, cinderCrust(x, gradeY + 13, z));
    } else if (r < 41) {
      fillCol(g, x, gradeY, gradeY + 3, z, blackBasalt);
      fillCol(g, x, gradeY + 4, gradeY + 8, z, lavaLake, MAT_GLOW);
    } else {
      const h = Math.round((gradeY + 14 + (r - 41) * 0.68) / 4) * 4;
      const isCinder = q <= 4 && r < 46 && ((Math.floor(x / 4) + Math.floor(z / 4)) % 4 === 0);
      fillCol(g, x, gradeY, h, z, isCinder ? cinderCrust : blackBasalt);
    }
  });

  // 6 Jagged Sub-Grade Columnar-Basalt Root Keels anchoring into slope bedrock (`y = 0..6`, `minY = -0.264m`)
  const rootPillars = [
    [-44, -26, 13], [44, -24, 13], [0, -48, 14],
    [-46, 18, 12], [46, 20, 12], [-18, 46, 11],
  ];
  for (let i = 0; i < rootPillars.length; i += 1) {
    const [ox, oz, rad] = rootPillars[i];
    sculptHexPrismFast(g, cx + ox, cz + oz, i % 3 === 2 ? 1 : 0, gradeY + 8, rad, blackBasalt, scorchedBasalt);
  }

  // Broken Hexagonal Black-Basalt Pillar Amphitheater embracing the magma crucible (`y up to 160`)
  const hexR = 7.4;
  for (let i = 0; i < 20; i += 1) {
    const ang = (i / 20) * Math.PI * 2;
    const isFront = Math.sin(ang) > 0.55;
    const rad = 48 + (i % 2) * 6;
    const px = Math.round((cx + Math.cos(ang) * rad) / 2) * 2;
    const pz = Math.round((cz + Math.sin(ang) * rad) / 2) * 2;
    const topY = isFront
      ? gradeY + 22 + (i % 3) * 8
      : Math.min(160, Math.round((gradeY + 66 + (1 - Math.sin(ang)) * 38 + ((i * 13) % 20)) / 4) * 4);
    const bodyMat = (q >= 8 || i % 2 === 0) ? blackBasalt : scorchedBasalt;
    sculptHexPrismFast(g, px, pz, gradeY + 4, topY, hexR, bodyMat, q >= 8 ? bodyMat : cinderCrust);
  }

  // 3 Spouting Magma Fumarole Chimneys & Cascading Lava Spillways pouring into the crucible!
  for (const [vx, vz, vh] of [[-32, -34, 94], [34, -30, 88], [0, -48, 114]]) {
    for (let y = gradeY + 8; y <= vh; y += 6) {
      const t = (y - (gradeY + 8)) / Math.max(1, vh - (gradeY + 8));
      const r = 9.5 * (1 - t * 0.55);
      const isRim = y >= vh - 6;
      sculptHexPrismFast(
        g,
        cx + vx,
        cz + vz,
        y,
        Math.min(vh, y + 5),
        r,
        isRim ? coreMagma : cinderCrust,
        coreMagma,
        isRim ? MAT_GLOW : 1
      );
    }
    strand(g, [[cx + vx, vh - 2, cz + vz + 4], [cx + vx * 0.5, gradeY + 8, cz + vz * 0.5]], coreMagma, 2.0, MAT_GLOW);
  }

  pruneDisconnected(g, cx, gradeY + 2, cz);
  return finishSubmergedWonder(id, g, ctx, originY);
}

// 12. Stratum 6: Razor Black-Obsidian Twin Natural Arches & Magma Rift (`vs = 0.044m`)
function buildS6ObsidianVentArchRift(id, ctx = {}) {
  const vs = 0.044;
  const originY = -0.264; // 6 sub-grade cells (`y = 0..5`)
  const gradeY = 6;
  const q = ctx.lodLevel >= 1 ? 8 : 4;
  const g = grid(157, 166, 151, vs);
  const cx = 78;
  const cz = 75;
  const obsidianGlass = quantizePainter(paint('glaze', 0x1c1926), q, q, q);
  const basaltCliff = makeCoarseStrataShader([0x292530, 0x3b333d, 0x4d3533], 8, 0.04, 0.04, 'ashlar', q);
  const rubyCrystal = quantizePainter(paint('glaze', 0xd91e36), q, q, q);
  const riftMagma = makeCoarseFluidShader(0xc92a12, 0xff6e1a, 0xffe869, q);

  // Incandescent Magma Rift Gorge (`north-south`) between stepped craggy obsidian-basalt cliffs (`y = gradeY..96`)
  fillTerrain(g, 8, 148, 8, 142, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const maxR = craggyFootprintRadius(ang, 67, 1.62);
    if (r > maxR || (Math.abs(dx) < 15 && Math.abs(dz) > 46)) return;

    const qz = Math.floor((z - cz) / q) * q;
    const riftCenter = cx + Math.round(Math.sin(qz * 0.07) * 8);
    const dist = Math.abs(x - riftCenter);
    if (dist < 18) {
      fillCol(g, x, gradeY, gradeY + 3, z, basaltCliff);
      fillCol(g, x, gradeY + 4, gradeY + 8, z, riftMagma, MAT_GLOW);
    } else {
      const t = Math.min(1, (dist - 18) / 34);
      const qx = Math.floor(x / q) * q;
      const cliffH = Math.round((gradeY + 22 + Math.pow(t, 0.65) * 64 + Math.sin(qz * 0.11 + qx * 0.1) * 4) / q) * q;
      const isObsidianBand = q <= 4 && cliffH > gradeY + 56 && ((Math.floor(x / 8) + Math.floor(z / 8)) % 3 === 0);
      fillCol(g, x, gradeY, cliffH, z, isObsidianBand ? obsidianGlass : basaltCliff);
    }
  });

  // Sub-grade jagged basalt/obsidian bedrock root keels under both cliff flanks (`y = 0..6`, `minY = -0.264m`)
  sculptRootSpurs(
    g,
    cx,
    cz,
    [
      [-42, -26, 15, 14, 0],
      [42, -24, 15, 14, 0],
      [-44, 24, 15, 14, 0],
      [44, 26, 15, 14, 1],
    ],
    gradeY,
    basaltCliff
  );

  // TWIN Razor-Faceted Black-Obsidian Natural Stone Arches leaping across the magma rift!
  const arches = [
    [cz - 14, 56, 156, 10.0],
    [cz + 22, 48, 110, 8.5],
  ];
  for (const [az, halfSpan, peakY, rad] of arches) {
    for (let s = -halfSpan; s <= halfSpan; s += 4) {
      const u = s / halfSpan;
      const yMid = Math.round((peakY - u * u * (peakY - 34)) / 4) * 4;
      const facetSpikes = (q <= 4 && Math.abs(s) % 16 === 0) ? 4 : 0;
      for (let dz = -6; dz <= 6; dz += 1) {
        const zTaper = q >= 8 ? (1 - Math.floor(Math.abs(dz) / 4) / 2.4) : (1 - Math.floor(Math.abs(dz) / 2) / 4.5);
        const hHalf = Math.max(2, Math.round((rad + facetSpikes) * zTaper));
        for (let dx = -2; dx <= 2; dx += 1) {
          fillCol(g, cx + s + dx, yMid - Math.round(rad * zTaper), yMid + hHalf, az + dz, obsidianGlass);
        }
      }
      if (Math.abs(u) < 0.78) {
        for (let dx = -2; dx <= 2; dx += 1) {
          fillCol(g, cx + s + dx, yMid - Math.round(rad) - 2, yMid - Math.round(rad), az, rubyCrystal, MAT_GLOW);
        }
      }
    }
  }

  // Sharp crimson-crystal mineral clusters & spouting fire-vent fumaroles on the cliff shoulders!
  for (const [vx, vz, vh] of [[-46, -28, 120], [48, -22, 124], [-44, 28, 100], [46, 30, 104]]) {
    sculptSteppedSpireFast(g, cx + vx, cz + vz, gradeY + 48, vh, 8.0, 2.6, basaltCliff, 1, 6);
    sculptHexPrismFast(g, cx + vx, cz + vz, vh - 1, vh + 2, 3.4, riftMagma, riftMagma, MAT_GLOW);
  }
  for (const [rx, rz, ry] of [[-32, 4, 68], [32, -2, 70], [-28, -34, 64], [30, 36, 62]]) {
    sculptHexPrismFast(g, cx + rx, cz + rz, ry - 14, ry + 8, 4.2, rubyCrystal, rubyCrystal, MAT_GLOW);
  }

  pruneDisconnected(g, cx, gradeY + 2, cz);
  return finishSubmergedWonder(id, g, ctx, originY);
}

/* ============================================================================
 * Whole-Pack 12/12 V3 Configuration Registry & Descriptor Upgrader
 * ========================================================================== */

export const SUBTERRANEAN_SIX_STRATA_V3_CONFIGS = Object.freeze({
  c1_sub_s1_sunlit_sinkhole_meadow: { vs: 0.043, originY: -0.258, span: [118, 149, 131], build: buildS1SunlitSinkholeMeadow },
  c1_sub_s1_ivy_colonnade_shaft: { vs: 0.043, span: [129, 152, 129], build: buildS1IvyColonnadeShaft },
  c1_sub_s2_travertine_karst_river: { vs: 0.043, span: [139, 142, 135], build: buildS2TravertineKarstRiver },
  c1_sub_s2_glowworm_curtain_grotto: { vs: 0.043, originY: -0.258, span: [122, 153, 120], build: buildS2GlowwormCurtainGrotto },
  c1_sub_s3_sunken_golden_pasture: { vs: 0.043, span: [139, 139, 133], build: buildS3SunkenGoldenPasture },
  c1_sub_s3_drowned_belfry_lake_isle: { vs: 0.043, span: [135, 164, 135], build: buildS3DrownedBelfryLake },
  c1_sub_s4_giant_biolum_canopy_forest: { vs: 0.043, span: [143, 159, 137], build: buildS4GiantBiolumForest },
  c1_sub_s4_mycelium_spore_bridge_fen: { vs: 0.042, span: [141, 135, 131], build: buildS4MyceliumSporeBridge },
  c1_sub_s5_frozen_crystal_aquifer_vault: { vs: 0.044, originY: -0.264, span: [120, 159, 112], build: buildS5FrozenCrystalAquifer },
  c1_sub_s5_rime_stalagmite_echo_hall: { vs: 0.043, originY: -0.258, span: [127, 165, 120], build: buildS5RimeStalagmiteEchoHall },
  c1_sub_s6_magma_abyss_basalt_crucible: { vs: 0.044, originY: -0.264, span: [117, 161, 133], build: buildS6MagmaBasaltCrucible },
  c1_sub_s6_obsidian_vent_arch_rift: { vs: 0.044, originY: -0.264, span: [130, 166, 114], build: buildS6ObsidianVentArchRift },
});

export function buildSubterraneanStratumWonderV3(id, ctx = {}) {
  const cfg = SUBTERRANEAN_SIX_STRATA_V3_CONFIGS[id];
  if (!cfg) {
    throw new Error(`Unknown Subterranean Six Strata V3 asset id: ${id}`);
  }
  return cfg.build(id, ctx);
}

export function upgradeSubterraneanStrataEntry(entry) {
  const cfg = SUBTERRANEAN_SIX_STRATA_V3_CONFIGS[entry.id];
  if (!cfg) return entry;
  if (typeof cfg.originY === 'number') {
    const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
    const bounds = Object.freeze({
      min: Object.freeze({ x: +(-w / 2).toFixed(5), y: cfg.originY, z: +(-d / 2).toFixed(5) }),
      max: Object.freeze({ x: +(w / 2).toFixed(5), y: +(h + cfg.originY).toFixed(5), z: +(d / 2).toFixed(5) }),
    });
    const scalePoint = (p) => Object.freeze(
      Object.fromEntries(
        ['x', 'y', 'z'].map((k) => [
          k,
          +(
            bounds.min[k] +
            ((p[k] - entry.bounds.min[k]) * (bounds.max[k] - bounds.min[k])) /
              (entry.bounds.max[k] - entry.bounds.min[k])
          ).toFixed(5),
        ])
      )
    );
    const colliders = Object.freeze(
      (entry.colliders || []).map((c) =>
        c.bounds
          ? Object.freeze({
              ...c,
              bounds: Object.freeze({ min: scalePoint(c.bounds.min), max: scalePoint(c.bounds.max) }),
            })
          : c
      )
    );
    return upgrade(entry, cfg.build, cfg.vs, cfg.span, {
      allowSubmergedBelowZero: true,
      bounds,
      colliders,
    });
  }
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
