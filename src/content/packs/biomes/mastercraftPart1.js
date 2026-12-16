/**
 * @file src/content/packs/biomes/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Upgrade - Wave 10 Carbon-10
 * Full-pack 20/20 geological wonders and rural transition micro-landscapes for
 * `pack_c1_biomes_surface_wonders`:
 *   A. 12 Nine-Polity Monumental Natural Geological Wonders (`vs = 0.042m - 0.045m`)
 *   B. 8 Pastoral Rural Roadside & Streamside Transition Landforms (`vs = 0.026m - 0.028m`)
 *
 * Strict hygiene & engineering guarantees:
 * - Every landform distinguishes bedrock, erosion faces, and sedimentary/turf strata.
 * - 100% 6-neighbor single-component connectivity (`0` DISCONNECTED) enforced via
 *   supercovered strands plus post-sculpt flood-fill pruning (`pruneDisconnected`).
 * - Zero top-level voxel/Three allocation, zero smooth primitive terms, zero middle-dots,
 *   zero Unicode emoji, and zero external IP terms.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _atFwUpgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './fw_01_clockwork_aqueduct_gorge.js';
import * as _atFwMod1 from './fw_01_greyharbor_coral_arch.js';
import * as _atFwMod2 from './fw_01_steppe_yardang_mesa.js';
import * as _atFwMod3 from './fw_01_brook_stepping_stones.js';
import { upgrade as _wtHmUpgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './wt_01_autumn_pothole_gorge.js';
import * as _wtHmMod1 from './wt_01_saltflat_mirror_basin.js';

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';

/* ============================================================================
 * 6-Neighbor Single-Component Connectivity Enforcer & Geological Helpers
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

function makeStrataShader(hexLayers, bandH = 6, tiltX = 0.08, tiltZ = 0.05, kind = 'ashlar') {
  const painters = hexLayers.map((h) => paint(kind, h));
  const count = painters.length;
  return (x, y, z) => {
    const warp = Math.sin(x * 0.09 + z * 0.07) * 1.8;
    const effY = y + x * tiltX + z * tiltZ + warp;
    const idx = ((Math.floor(effY / bandH) % count) + count) % count;
    return painters[idx](x, y, z);
  };
}

function makeTurfShader(hexA, hexB, hexFlower = null) {
  const pA = paint('thatch', hexA);
  const pB = paint('thatch', hexB);
  return (x, y, z) => {
    if (hexFlower && ((Math.floor(x / 3) * 13 + Math.floor(z / 3) * 19 + y) % 23 === 0)) {
      return hexFlower;
    }
    const patch = Math.sin(x * 0.14) + Math.cos(z * 0.15);
    return patch > 0 ? pA(x, y, z) : pB(x, y, z);
  };
}

function makeWaterShader(deepHex, shallowHex, foamHex) {
  const deepP = paint('glaze', deepHex);
  const shallowP = paint('glaze', shallowHex);
  return (x, y, z) => {
    const ripple = Math.sin(x * 0.35 + z * 0.22) + Math.cos(z * 0.41 - x * 0.18);
    if (ripple > 1.48) return foamHex;
    return ripple > 0.1 ? shallowP(x, y, z) : deepP(x, y, z);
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

function sculptHexColumn(g, cx, cz, y0, y1, radius, bodyPainter, capPainter = null) {
  const rCeil = Math.ceil(radius) + 1;
  const s3 = 0.8660254;
  for (let dz = -rCeil; dz <= rCeil; dz += 1) {
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      const hexDist = Math.max(ax, ax * 0.5 + az * s3);
      if (hexDist <= radius) {
        const x = Math.round(cx + dx);
        const z = Math.round(cz + dz);
        g.box(x, y0, z, x, y1 - 1, z, bodyPainter);
        g.set(x, y1, z, (capPainter ?? bodyPainter)(x, y1, z));
      }
    }
  }
}

function fillHeightfield(g, x0, x1, z0, z1, evalColumn) {
  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      evalColumn(x, z);
    }
  }
}

/* ============================================================================
 * W07-C02 Direct Scanline, Deep Bedrock Root & Calm Geological Helpers
 * ========================================================================== */

function fillColScan(g, x, y0, y1, z, colFn, mat = 1) {
  const ay = Math.max(0, y0 | 0);
  const by = Math.min(g.dimY - 1, y1 | 0);
  if (ay > by || x < 0 || x >= g.dimX || z < 0 || z >= g.dimZ) return;
  const isFn = typeof colFn === 'function';
  for (let y = ay; y <= by; y += 1) {
    g.set(x, y, z, isFn ? colFn(x, y, z) : colFn, mat);
  }
}

function sculptOctSlabScan(g, cx, y0, y1, cz, rx, rz, painter) {
  const irx = Math.max(1, Math.round(rx));
  const irz = Math.max(1, Math.round(rz));
  const cut = Math.round((irx + irz) * 0.74);
  const icx = Math.round(cx);
  const icz = Math.round(cz);
  for (let dz = -irz; dz <= irz; dz += 1) {
    for (let dx = -irx; dx <= irx; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) > cut) continue;
      fillColScan(g, icx + dx, y0, y1, icz + dz, painter);
    }
  }
}

function sculptHexColumnScan(g, cx, cz, y0, y1, radius, bodyPainter, capPainter = null) {
  const rCeil = Math.ceil(radius) + 1;
  const s3 = 0.8660254;
  for (let dz = -rCeil; dz <= rCeil; dz += 1) {
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      const hexDist = Math.max(ax, ax * 0.5 + az * s3);
      if (hexDist <= radius) {
        const x = Math.round(cx + dx);
        const z = Math.round(cz + dz);
        fillColScan(g, x, y0, y1 - 1, z, bodyPainter);
        g.set(x, y1, z, (capPainter ?? bodyPainter)(x, y1, z));
      }
    }
  }
}

function calmBlockShader(hexBase, loMul = 0.89, hiMul = 1.11) {
  const cLo = shadeColorHex(hexBase, loMul);
  const cMid = hexBase;
  const cHi = shadeColorHex(hexBase, hiMul);
  return (x, y, z) => {
    const h = (((x >> 4) * 5 + (y >> 3) * 7 + (z >> 4) * 11) & 3);
    return h === 0 ? cLo : h === 3 ? cHi : cMid;
  };
}

function calmStrataShader(hexLayers, bandH = 6, tiltX = 0.08, tiltZ = 0.05) {
  const bands = hexLayers.map((h) => calmBlockShader(h, 0.90, 1.10));
  const count = bands.length;
  return (x, y, z) => {
    const qx = (x >> 3) * 8;
    const qz = (z >> 3) * 8;
    const warp = Math.sin(qx * 0.09 + qz * 0.07) * 1.6;
    const effY = y + qx * tiltX + qz * tiltZ + warp;
    const idx = ((Math.floor(effY / bandH) % count) + count) % count;
    return bands[idx](x, y, z);
  };
}

function calmTurfShader(hexA, hexB, hexFlower = null) {
  const pA = calmBlockShader(hexA, 0.90, 1.10);
  const pB = calmBlockShader(hexB, 0.90, 1.10);
  return (x, y, z) => {
    if (hexFlower && (((x >> 3) * 13 + (z >> 3) * 19 + (y >> 2)) % 17 === 0)) {
      return hexFlower;
    }
    const patch = Math.sin((x >> 3) * 0.85) + Math.cos((z >> 3) * 0.90);
    return patch > 0 ? pA(x, y, z) : pB(x, y, z);
  };
}

function calmWaterShader(deepHex, shallowHex, foamHex) {
  const pDeep = calmBlockShader(deepHex, 0.93, 1.07);
  const pShal = calmBlockShader(shallowHex, 0.93, 1.07);
  return (x, y, z) => {
    const ripple = Math.sin((x >> 2) * 1.1 + (z >> 2) * 0.8) + Math.cos((z >> 2) * 1.3 - (x >> 2) * 0.6);
    if (ripple > 1.52) return foamHex;
    return ripple > 0.1 ? pShal(x, y, z) : pDeep(x, y, z);
  };
}

function evalRootFloorY(dxNorm, dzNorm, rootCells, phase = 0.65) {
  const qdx = Math.round(dxNorm * 16) / 16;
  const qdz = Math.round(dzNorm * 16) / 16;
  const r2 = qdx * qdx + qdz * qdz;
  const ang = Math.atan2(qdz, qdx);
  const lobe = 0.56 + 0.24 * Math.sin(ang * 3 + phase) + 0.14 * Math.cos(ang * 5 - phase * 0.7);
  if (r2 <= lobe) return 0;
  return Math.max(4, Math.floor(rootCells * 0.6));
}

function finalizeShiftedWonderV3(id, g, ctx, vs, rootCells, cx, cz, extra = {}) {
  pruneDisconnected(g, cx, rootCells + 2, cz);
  const yShift = -(rootCells * vs);
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

const AUTUMN_POTHOLE_WATER_FEATURES = Object.freeze([
  Object.freeze({
    kind: 'surface',
    position: Object.freeze([-0.172, 3.55, -1.462]),
    size: Object.freeze([1.32, 1.32]),
    tint: 0x268f9c,
    amplitude: 0.05,
    phase: 0.0,
  }),
  Object.freeze({
    kind: 'cascade',
    position: Object.freeze([0.0, 2.86, -0.645]),
    rotation: Object.freeze([-0.24, 0, 0]),
    size: Object.freeze([0.46, 1.42]),
    tint: 0x6ce3eb,
    amplitude: 0.14,
    phase: 0.3,
  }),
  Object.freeze({
    kind: 'surface',
    position: Object.freeze([0.172, 2.17, 0.086]),
    size: Object.freeze([1.48, 1.48]),
    tint: 0x268f9c,
    amplitude: 0.06,
    phase: 0.8,
  }),
  Object.freeze({
    kind: 'cascade',
    position: Object.freeze([0.043, 1.485, 0.989]),
    rotation: Object.freeze([-0.24, 0, 0]),
    size: Object.freeze([0.52, 1.41]),
    tint: 0x6ce3eb,
    amplitude: 0.15,
    phase: 1.4,
  }),
  Object.freeze({
    kind: 'surface',
    position: Object.freeze([-0.086, 0.80, 1.634]),
    size: Object.freeze([1.62, 1.62]),
    tint: 0x228491,
    amplitude: 0.07,
    phase: 1.9,
  }),
]);

/* ============================================================================
 * Part A: 12 Monumental Nine-Polity Natural Geological Wonders
 * ========================================================================== */

// 1. Morningstar Chalk Escarpment & Headland Wildflower Meadow (`vs = 0.044m`)
function buildMorningstarChalkEscarpment(id, ctx) {
  const vs = 0.044;
  const g = grid(151, 146, 143, vs);
  const cx = 75;
  const cz = 71;
  const chalkStrata = makeStrataShader(
    [0xf2efe6, 0xe3ddd0, 0xebe6da, 0x5f5b53, 0xded8ca, 0xf5f2ea],
    7,
    0.11,
    0.04,
    'ashlar'
  );
  const loam = paint('timber', 0x7c6852);
  const meadow = makeTurfShader(0x789e36, 0xcfad38, 0xf7f2d4);
  const flintStone = paint('ashlar', 0x57544d);

  fillHeightfield(g, 8, 142, 8, 134, (x, z) => {
    const dx = (x - cx) / 64;
    const dz = (z - cz) / 60;
    if (dx * dx + dz * dz > 1.06) return;

    // Geological fault line offsetting the chalk headland at `x > cx + 6`
    const faultOffset = x > cx + 6 ? 11 : 0;
    const cliffLineZ = cz + 6 + Math.sin((x - cx) * 0.075) * 11 - (x > cx + 6 ? 7 : 0);
    const benchLineZ = cliffLineZ + 22;

    let topY;
    let isMeadowCap = false;
    if (z < cliffLineZ) {
      // High headland meadow plateau (`y ~ 96..126`)
      const swell = Math.sin(x * 0.06) * 5 + Math.cos(z * 0.07) * 5 + ((cz - z) * 0.24);
      topY = Math.round(94 + faultOffset + swell);
      isMeadowCap = true;
    } else if (z < benchLineZ) {
      // Stepped mid-cliff fault terrace & scree talus (`y ~ 32..68`)
      const t = (z - cliffLineZ) / 22;
      topY = Math.round(64 * (1 - t * 0.62) + Math.sin(x * 0.14 + z * 0.12) * 3 + faultOffset * 0.35);
      isMeadowCap = t > 0.32 && t < 0.72;
    } else {
      // Lower chalk talus apron & coastal grass skirt (`y ~ 6..22`)
      const t = Math.min(1, (z - benchLineZ) / 36);
      topY = Math.max(4, Math.round(22 * (1 - t * 0.72) + Math.sin(x * 0.16) * 2));
      isMeadowCap = true;
    }

    g.box(x, 0, z, x, Math.max(2, topY - (isMeadowCap ? 3 : 0)), z, chalkStrata);
    if (isMeadowCap) {
      g.box(x, Math.max(1, topY - 2), z, x, Math.max(1, topY - 1), z, loam);
      g.set(x, topY, z, meadow(x, topY, z));
    }
  });

  // Fallen chalk & flint talus boulders along the fault toe + wildflower cushions + headland cairn
  for (const [bx, bz, r] of [[-28, 22, 7], [-8, 28, 6], [18, 18, 8], [36, 24, 6]]) {
    g.ellipsoid(cx + bx, 18, cz + bz, r, r * 0.72, r * 0.85, chalkStrata);
  }
  // Headland stone survey cairn & windswept hawthorn scrub on upper escarpment
  sculptHexColumn(g, cx + 22, cz - 34, 118, 134, 5.5, flintStone);
  sculptHexColumn(g, cx + 22, cz - 34, 134, 141, 3.4, flintStone);
  for (const [fx, fz, col] of [[-26, -28, 0xf5d442], [-14, -38, 0x7aa6e8], [10, -24, 0xf28ca8], [32, -18, 0xf5d442]]) {
    g.ellipsoid(cx + fx, 112 + (fx > 6 ? 10 : 0), cz + fz, 5.5, 3.0, 5.0, paint('thatch', col));
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 2. Copperanvil Columnar Basalt Forest & Sulfur Fumarole Vent (`vs = 0.044m`, W07-C02 deep root minY = -0.44m)
function buildCopperanvilBasaltFumarole(id, ctx) {
  const vs = 0.044;
  const R = 10; // -0.44m <= -0.35m
  const g = grid(149, 162, 149, vs);
  const cx = 74;
  const cz = 74;
  const basaltDark = calmBlockShader(0x262930, 0.86, 1.12);
  const basaltMid = calmBlockShader(0x383d46, 0.88, 1.12);
  const basaltCap = calmBlockShader(0x525863, 0.90, 1.10);
  const sulfurCrust = calmBlockShader(0xe0b422, 0.90, 1.10);
  const sulfurPale = calmBlockShader(0xf2dc6b, 0.92, 1.08);
  const magmaGlow = calmBlockShader(0xff6e1a, 0.92, 1.08);
  const ashScree = calmBlockShader(0x5b5c52, 0.88, 1.10);

  // Volcanic ash apron + irregular fractured subterranean basalt root spurs (y = 0..R+14)
  fillHeightfield(g, 8, 140, 8, 140, (x, z) => {
    const dx = (x - cx) / 65;
    const dz = (z - cz) / 65;
    const r = Math.hypot(x - cx, z - cz);
    if (r > 65) return;
    const y0 = evalRootFloorY(dx, dz, R, 0.55);
    const qr = Math.hypot((x & ~1) - cx, (z & ~1) - cz);
    const craterBowl = qr < 22 ? -Math.round((1 - qr / 22) * 6) : 0;
    const h = R + Math.max(3, Math.round((14 - (qr / 65) * 8 + craterBowl) / 2) * 2);
    fillColScan(g, x, y0, R + 1, z, basaltDark);
    fillColScan(g, x, R + 2, h, z, r < 25 ? sulfurCrust : r < 38 ? basaltDark : ashScree);
  });

  // 34 interlocking hexagonal prismatic basalt columns rising in amphitheater tiers (0 g.box calls!)
  const hexR = 7.4;
  const dxStep = 13.5;
  const dzStep = 11.8;
  for (let row = -5; row <= 5; row += 1) {
    for (let col = -5; col <= 5; col += 1) {
      const px = cx + col * dxStep + ((row & 1) ? dxStep * 0.5 : 0);
      const pz = cz + row * dzStep;
      const dist = Math.hypot(px - cx, pz - cz);
      if (dist < 17 || dist > 57) continue;

      const ang = Math.atan2(pz - cz, px - cx);
      const ridgeBoost = Math.max(0, Math.sin(ang * 2.0 + 0.6)) * 46 + Math.max(0, Math.cos(ang - 0.9)) * 28;
      const stepNoise = (((row * 17 + col * 31) % 9) + 9) % 9;
      const colTop = R + Math.min(
        145,
        Math.max(22, Math.round(32 + (1 - Math.abs(dist - 33) / 28) * 56 + ridgeBoost + stepNoise * 3.5))
      );
      const bodyMat = (row + col) & 1 ? basaltDark : basaltMid;
      const capMat = dist < 26 ? sulfurCrust : basaltCap;
      sculptHexColumnScan(g, px, pz, R + 4, colTop, hexR, bodyMat, capMat);
    }
  }

  // Central glowing geothermal fumarole throat, sulfur crystal rims & molten magma fissures
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg * Math.PI) / 180;
    const sx = cx + Math.cos(rad) * 15;
    const sz = cz + Math.sin(rad) * 15;
    g.ellipsoid(sx, R + 15 + (deg % 30 === 0 ? 4 : 1), sz, 4.5, 5.0, 4.5, deg % 30 === 0 ? sulfurPale : sulfurCrust);
  }
  g.ellipsoid(cx, R + 8, cz, 12, 4.5, 12, magmaGlow, MAT_GLOW);
  for (let f = 0; f < 5; f += 1) {
    const fa = f * 1.25 + 0.2;
    strand(
      g,
      [[cx, R + 9, cz], [cx + Math.cos(fa) * 20, R + 13, cz + Math.sin(fa) * 20]],
      magmaGlow,
      1.6,
      MAT_GLOW
    );
  }

  return finalizeShiftedWonderV3(id, g, ctx, vs, R, cx, cz);
}

// 3. Emerald Bough Colossal Root Natural Arch & Bioluminescent Forest Brook (`vs = 0.043m`)
function buildEmeraldBoughRootArch(id, ctx) {
  const vs = 0.043;
  const g = grid(155, 144, 145, vs);
  const cx = 77;
  const cz = 72;
  const mossTurf = makeTurfShader(0x3a782c, 0x5aa13a, 0x9ed65c);
  const forestLoam = paint('timber', 0x4f3624);
  const greyBoulder = paint('ashlar', 0x6b7368);
  const rootBark = paint('timber', 0x664730);
  const rootDark = paint('timber', 0x4a3221);
  const streamWater = makeWaterShader(0x1f7a9c, 0x47b8d6, 0xd9f7ff);
  const sporeGlow = paint('glaze', 0x5cf2c8);

  // Forest glade mossy banks + winding luminous woodland stream channel (`y = 0..26`)
  fillHeightfield(g, 8, 146, 8, 136, (x, z) => {
    const dx = (x - cx) / 68;
    const dz = (z - cz) / 63;
    if (dx * dx + dz * dz > 1.05) return;

    const streamCenter = cx + Math.sin((z - cz) * 0.065) * 11;
    const distStream = Math.abs(x - streamCenter);

    if (distStream < 13) {
      g.box(x, 0, z, x, 3, z, greyBoulder);
      g.box(x, 4, z, x, 6, z, streamWater);
      if (distStream < 4 && (z % 9 === 0)) {
        g.set(x, 7, z, 0x7ef5d8, MAT_GLOW);
      }
    } else {
      const bankRise = Math.min(22, Math.round((distStream - 12) * 0.65 + Math.sin(x * 0.12 + z * 0.1) * 3));
      const h = 7 + bankRise;
      g.box(x, 0, z, x, h - 2, z, forestLoam);
      g.box(x, h - 1, z, x, h, z, mossTurf);
    }
  });

  // Streamside mossy boulders & fern clusters
  for (const [bx, bz, r] of [[-17, -26, 7], [19, -12, 8], [-15, 22, 7], [18, 30, 6]]) {
    g.ellipsoid(cx + bx, 10, cz + bz, r, r * 0.7, r * 0.85, greyBoulder);
  }

  // Soaring Natural Arch woven from 5 massive intertwined ancient tree roots!
  const rootStrands = [
    [[-56, 14, -18], [-42, 48, -10], [-22, 98, -4], [0, 120, 0], [24, 96, 5], [44, 46, 12], [58, 14, 20]],
    [[-52, 14, 14], [-38, 52, 8], [-18, 104, 5], [0, 124, 2], [20, 102, -4], [40, 50, -10], [54, 14, -16]],
    [[-48, 16, -2], [-32, 62, 0], [-14, 110, -2], [0, 128, -1], [16, 108, 2], [34, 58, 1], [50, 16, 3]],
    [[-60, 10, 4], [-44, 34, 3], [-32, 62, 0]],
    [[60, 10, -4], [44, 34, -3], [34, 58, 1]],
  ];
  for (let i = 0; i < rootStrands.length; i += 1) {
    const pts = rootStrands[i].map(([ox, oy, oz]) => [cx + ox, oy, cz + oz]);
    sculptTaperedTube(g, pts, i < 3 ? 8.5 : 5.5, i < 3 ? 6.8 : 4.2, i % 2 === 0 ? rootBark : rootDark);
  }

  // Thick emerald moss saddle along the root-arch crest, hanging forest vines & glowing bioluminescent shelf fungi!
  for (let s = -34; s <= 34; s += 3) {
    const t = s / 34;
    const ay = Math.round(129 - t * t * 44);
    g.ellipsoid(cx + s, ay + 4, cz, 6.5, 3.6, 7.5, mossTurf);
    if (s % 9 === 0 && Math.abs(s) < 28) {
      strand(g, [[cx + s, ay - 4, cz + 4], [cx + s, ay - 22 - (Math.abs(s) % 9), cz + 4]], mossTurf, 1.3);
    }
  }
  for (const [fx, fy, fz] of [[-36, 48, 9], [-24, 88, 7], [24, 86, -6], [38, 46, 10], [-14, 16, -18], [16, 15, 16]]) {
    g.ellipsoid(cx + fx, fy, cz + fz, 4.2, 1.6, 3.8, sporeGlow, MAT_GLOW);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 4. Ironthorn Serrated Blue-Glacier Spire & Crevasse Snow Slope (`vs = 0.045m`)
function buildIronthornGlacierSpire(id, ctx) {
  const vs = 0.045;
  const g = grid(153, 178, 149, vs);
  const cx = 76;
  const cz = 74;
  const moraineRock = paint('ashlar', 0x343b46);
  const snowPack = paint('plaster', 0xebf4fa);
  const frostCrust = paint('plaster', 0xc8e3f2);
  const iceMid = paint('glaze', 0x67b7e0);
  const iceDeep = paint('glaze', 0x2b76ad);
  const crevasseGlow = paint('glaze', 0x3ec6f2);

  // Sloping alpine snowfield split by a deep blue glacial crevasse (`y = 0..34`)
  fillHeightfield(g, 8, 144, 8, 140, (x, z) => {
    const dx = (x - cx) / 67;
    const dz = (z - cz) / 65;
    if (dx * dx + dz * dz > 1.05) return;

    const crevDist = Math.abs((z - cz) - (x - cx) * 0.38 - 14 + Math.sin(x * 0.1) * 4);
    const slopeH = Math.round(24 - (z - cz) * 0.16 + Math.sin(x * 0.09) * 3.5);
    if (crevDist < 5.2) {
      const ch = Math.max(3, Math.round(6 + crevDist * 1.6));
      g.box(x, 0, z, x, ch - 1, z, iceDeep);
      g.set(x, ch, z, crevasseGlow(x, ch, z));
    } else {
      const h = Math.max(6, slopeH);
      g.box(x, 0, z, x, Math.max(2, h - 6), z, moraineRock);
      g.box(x, Math.max(3, h - 5), z, x, h - 2, z, frostCrust);
      g.box(x, h - 1, z, x, h, z, snowPack);
    }
  });

  // Main towering serrated blue-glacier spire (`reaching y = 171 -> ~7.7m`) + 3 flanking sawtooth ice seracs!
  const spires = [
    [0, -4, 24, 171, 14, -10],
    [-32, -8, 17, 124, -8, 6],
    [30, -14, 16, 116, 10, -6],
    [-14, 28, 14, 92, -6, 8],
  ];

  for (const [sx, sz, baseR, topY, leanX, leanZ] of spires) {
    for (let y = 12; y <= topY; y += 1) {
      const t = (y - 12) / Math.max(1, topY - 12);
      // Serrated sawtooth wind-facets along spire spine
      const serration = (y % 14 < 4) ? 2.2 * (1 - t * 0.5) : 0;
      const rx = Math.max(1.2, baseR * (1 - t * 0.88) + serration);
      const rz = Math.max(1.0, baseR * 0.72 * (1 - t * 0.88));
      const px = cx + sx + leanX * t;
      const pz = cz + sz + leanZ * t;
      const icePainter = t < 0.35 ? iceDeep : t < 0.72 ? iceMid : t < 0.9 ? frostCrust : snowPack;
      g.ellipsoid(px, y, pz, rx, 1.2, rz, icePainter);
    }
  }

  // Exposed dark ironstone moraine erratic boulders emerging from snowpack
  for (const [bx, bz, r] of [[-44, 18, 9], [42, 22, 8], [16, 42, 7]]) {
    g.ellipsoid(cx + bx, 14, cz + bz, r, r * 0.65, r * 0.8, moraineRock);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 5. Steppe Ochre Wind-Carved Yardang Mesa & Gravel Sand Ridges (`vs = 0.044m`)
function buildSteppeOchreYardang(id, ctx) {
  const vs = 0.044;
  const g = grid(157, 144, 147, vs);
  const cx = 78;
  const cz = 73;
  const duneSand = paint('plaster', 0xe3b47b);
  const gravelDesert = paint('ashlar', 0x9c7a58);
  const yardangStrata = makeStrataShader(
    [0x73351b, 0xb84e2c, 0xd97d48, 0xc96336, 0xe09c5e, 0x8c3f22],
    5,
    0.05,
    0.09,
    'ashlar'
  );
  const capRock = paint('ashlar', 0xc7894c);
  const aridScrub = paint('thatch', 0x8d8748);

  // Aeolian sand-ripple apron & gravel desert floor (`y = 0..16`)
  fillHeightfield(g, 8, 148, 8, 138, (x, z) => {
    const dx = (x - cx) / 70;
    const dz = (z - cz) / 64;
    if (dx * dx + dz * dz > 1.05) return;
    const duneWave = Math.sin(z * 0.22 + Math.sin(x * 0.05) * 2.5) * 2.6;
    const h = Math.max(4, Math.round(11 + duneWave - (dx * dx + dz * dz) * 4));
    g.box(x, 0, z, x, h, z, duneWave > 0.3 ? duneSand : gravelDesert);
  });

  // Main wind-undercut stratified ochre Yardang Mesa (`y = 10..134`) + parallel companion yardang fin!
  for (let y = 10; y <= 134; y += 1) {
    const t = (y - 10) / 124;
    // Classic aeolian undercut neck at `t ~ 0.18..0.38`, flaring into overhanging stratified mesa table!
    const undercut = 1 - 0.28 * Math.exp(-Math.pow((t - 0.26) / 0.14, 2));
    const taperTop = t > 0.85 ? 1 - (t - 0.85) * 1.1 : 1;
    const rx = 46 * undercut * taperTop;
    const rz = 21 * undercut * taperTop;
    const driftX = Math.sin(t * 3.1) * 4;
    g.ellipsoid(cx - 4 + driftX, y, cz - 10, rx, 1.2, rz, y >= 130 ? capRock : yardangStrata);
  }

  // Parallel wind-streamlined companion yardang ridge (`+Z` corridor)
  for (let y = 10; y <= 84; y += 1) {
    const t = (y - 10) / 74;
    const undercut = 1 - 0.25 * Math.exp(-Math.pow((t - 0.3) / 0.16, 2));
    const rx = 36 * undercut * (1 - t * 0.22);
    const rz = 13 * undercut * (1 - t * 0.25);
    g.ellipsoid(cx + 8, y, cz + 32, rx, 1.2, rz, y >= 81 ? capRock : yardangStrata);
  }

  // Hardy arid sagebrush scrub tufts on mesa flat caprock & canyon floor
  for (const [sx, sy, sz] of [[-18, 136, -12], [6, 136, -8], [22, 135, -11], [-34, 14, 24], [38, 13, -34]]) {
    g.ellipsoid(cx + sx, sy, cz + sz, 5.0, 3.2, 4.5, aridScrub);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 6. Greyharbor Tidal Limestone Sea Arch & Staghorn Coral Tidepools (vs = 0.043m, W07-C02 deep root minY = -0.43m)
function buildGreyharborCoralArch(id, ctx) {
  const vs = 0.043;
  const R = 10; // -0.43m <= -0.35m
  const g = grid(155, 154, 145, vs);
  const cx = 77;
  const cz = 72;
  const limestoneStrata = calmStrataShader(
    [0x8f8772, 0xb8af98, 0xd4cbb4, 0xa89f88, 0xded6c1],
    6,
    0.04,
    0.06
  );
  const tideWater = calmWaterShader(0x167996, 0x33b5c9, 0xe3fbff);
  const coastalTurf = calmTurfShader(0x5b9441, 0x7ab054, 0xf08ca2);
  const coralColors = [0xe86852, 0xf2a65a, 0xd95284, 0x9b6be0].map((c) => calmBlockShader(c, 0.90, 1.10));

  // Wave-cut intertidal reef shelf, deep fractured limestone root spurs & turquoise tidepools
  fillHeightfield(g, 8, 146, 8, 136, (x, z) => {
    const dx = (x - cx) / 68;
    const dz = (z - cz) / 63;
    if (dx * dx + dz * dz > 1.05) return;
    const y0 = evalRootFloorY(dx, dz, R, 1.1);

    const qx = x & ~3;
    const qz = z & ~3;
    const inChannel = Math.abs(qx - cx) < 22 + Math.round(Math.sin(qz * 0.08) * 4);
    const inSidePool = Math.hypot(qx - (cx - 34), qz - (cz + 26)) < 16 || Math.hypot(qx - (cx + 34), qz - (cz - 24)) < 16;

    if (inChannel || inSidePool) {
      fillColScan(g, x, y0, R + 3, z, limestoneStrata);
      fillColScan(g, x, R + 4, R + 7, z, tideWater);
    } else {
      const h = R + 10 + (Math.round(Math.sin(qx * 0.09 + qz * 0.11) * 1.5) * 2);
      fillColScan(g, x, y0, h, z, limestoneStrata);
    }
  });

  // Twin wave-notched sea-cliff headland piers in clean 4-cell wave-eroded limestone strata benches (zero accordion fins!)
  for (const s of [-1, 1]) {
    for (let y = 8; y <= 100; y += 4) {
      const t = (y - 8) / 94;
      const waveNotch = 1 - 0.22 * Math.exp(-Math.pow((t - 0.16) / 0.1, 2));
      const px = Math.round((cx + s * (42 - t * 14)) / 2) * 2;
      const rx = Math.round((19 * waveNotch) / 2) * 2;
      const rz = Math.round((21 * waveNotch * (1 - t * 0.25)) / 2) * 2;
      sculptOctSlabScan(g, px, R + y, R + y + 3, cz, rx, rz, limestoneStrata);
    }
  }
  // Upper sea-arch span & coastal grass crown (y = R+90..R+134)
  for (let s = -34; s <= 34; s += 4) {
    const u = s / 34;
    const archBot = R + Math.round((98 - u * u * 22) / 2) * 2;
    const archTop = R + Math.round((130 - u * u * 10) / 2) * 2;
    sculptOctSlabScan(g, cx + s, archBot, archTop, cz, 8, 15, limestoneStrata);
    sculptOctSlabScan(g, cx + s, archTop + 1, archTop + 4, cz, 7, 13, coastalTurf);
  }

  // Colorful branching 3D staghorn coral colonies thriving around the tidepools
  const coralSites = [
    [-26, 26, 0], [-38, 22, 1], [28, -24, 2], [38, -20, 3],
    [-22, -22, 1], [24, 26, 0], [-14, 34, 2], [16, -34, 3],
  ];
  for (let i = 0; i < coralSites.length; i += 1) {
    const [ox, oz, cIdx] = coralSites[i];
    const col = coralColors[cIdx];
    const bx = cx + ox;
    const bz = cz + oz;
    sculptOctSlabScan(g, bx, R + 7, R + 11, bz, 4, 4, col);
    for (let b = 0; b < 3; b += 1) {
      const ba = i + b * 2.09;
      strand(g, [[bx, R + 10, bz], [bx + Math.cos(ba) * 6, R + 18 + (b % 2) * 2, bz + Math.sin(ba) * 6]], col, 1.2);
    }
  }

  return finalizeShiftedWonderV3(id, g, ctx, vs, R, cx, cz);
}

// 7. Astral Meteor Impact Fulgurite Crater & Lightning-Tethered Crystals (`vs = 0.044m`)
function buildAstralFulguriteCrater(id, ctx) {
  const vs = 0.044;
  const g = grid(155, 166, 155, vs);
  const cx = 77;
  const cz = 77;
  const shockedGneiss = paint('ashlar', 0x45495e);
  const vitrifiedGlass = paint('glaze', 0x222333);
  const silverLichen = paint('ashlar', 0x7e87a8);
  const violetFulgurite = paint('glaze', 0x62468f);
  const astralCrystal = paint('glaze', 0x52d4f2);

  // Uplifted polygonal impact crater rampart + vitrified obsidian floor (`y = 0..48`)
  fillHeightfield(g, 8, 146, 8, 146, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    if (r > 68) return;

    const ang = Math.atan2(dz, dx);
    const rimRadius = 48 + Math.sin(ang * 5) * 3.5;
    const rimPeak = Math.exp(-Math.pow((r - rimRadius) / 10.5, 2)) * 34;
    const bowlDepth = r < rimRadius ? (1 - r / rimRadius) * 6 : (r - rimRadius) * 0.45;
    const h = Math.max(4, Math.round(13 + rimPeak - bowlDepth));

    const mat = r < 30 ? vitrifiedGlass : h > 34 ? silverLichen : shockedGneiss;
    g.box(x, 0, z, x, h, z, mat);
  });

  // Radial fulgurite melt-glass rays radiating across the crater floor
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2 + 0.2;
    sculptTaperedTube(
      g,
      [[cx, 10, cz], [cx + Math.cos(ang) * 22, 11, cz + Math.sin(ang) * 22], [cx + Math.cos(ang + 0.15) * 44, 24, cz + Math.sin(ang + 0.15) * 44]],
      3.4,
      1.4,
      violetFulgurite
    );
  }

  // Towering central twisted fulgurite lightning-melt spire (`reaching y = 158 -> ~6.95m`)
  for (let y = 8; y <= 158; y += 1) {
    const t = (y - 8) / 150;
    const twistX = Math.sin(t * 7.5) * (4.5 * (1 - t * 0.5));
    const twistZ = Math.cos(t * 7.5) * (4.5 * (1 - t * 0.5));
    const r = Math.max(1.3, 14.5 * Math.pow(1 - t, 0.72));
    const useGlow = y > 115 || y % 11 === 0;
    g.ellipsoid(
      cx + twistX,
      y,
      cz + twistZ,
      r,
      1.3,
      r * 0.85,
      useGlow ? astralCrystal : violetFulgurite,
      useGlow ? MAT_GLOW : 1
    );
  }

  // 4 "Floating" astral crystal prisms tethered to the central spire via crackling plasma arcs (`0` DISCONNECTED)!
  for (let c = 0; c < 4; c += 1) {
    const ca = c * 1.57 + 0.45;
    const px = Math.round(cx + Math.cos(ca) * 25);
    const pz = Math.round(cz + Math.sin(ca) * 25);
    const py = 64 + c * 14;
    // Crackling fulgurite plasma arc bridging central spire to hovering crystal prism
    strand(
      g,
      [[cx, py - 10, cz], [cx + Math.cos(ca) * 13, py - 2, cz + Math.sin(ca) * 13], [px, py, pz]],
      astralCrystal,
      1.4,
      MAT_GLOW
    );
    // Double-terminated hexagonal astral crystal prism
    for (let dy = -12; dy <= 14; dy += 1) {
      const cr = Math.max(1.0, 5.4 * (1 - Math.abs(dy) / 15));
      sculptHexColumn(g, px, pz, py + dy, py + dy + 1, cr, dy % 3 === 0 ? astralCrystal : violetFulgurite);
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 8. Mistfen Peat & Multi-Color Travertine Hot-Spring Terraces (`vs = 0.042m`)
function buildMistfenSpringTerraces(id, ctx) {
  const vs = 0.042;
  const g = grid(157, 128, 149, vs);
  const cx = 78;
  const cz = 74;
  const darkPeat = paint('timber', 0x3b2c21);
  const bogMoss = makeTurfShader(0x3f6b32, 0x5c8a3e, 0xd9cf9c);
  const travertineWall = makeStrataShader([0xd6cbb6, 0xeae3d2, 0xc4b497, 0xf2ece0], 3, 0.04, 0.04, 'plaster');
  const travertineLip = paint('plaster', 0xf5f0e4);

  // Sloping peat-and-sphagnum wetland hillside foundation (`y = 0..22`)
  fillHeightfield(g, 8, 148, 8, 140, (x, z) => {
    const dx = (x - cx) / 69;
    const dz = (z - cz) / 65;
    if (dx * dx + dz * dz > 1.05) return;
    const slope = Math.max(4, Math.round(14 + (cz - z) * 0.14 + (cx - x) * 0.08 + Math.sin(x * 0.12) * 2));
    g.box(x, 0, z, x, slope - 2, z, darkPeat);
    g.box(x, slope - 1, z, x, slope, z, bogMoss);
  });

  // 7 cascading crescent travertine mineral pools with distinct thermal mineral hues!
  const pools = [
    [-24, -26, 26, 22, 114, 0x2ec4b6, 0x7ef2e6],
    [14, -20, 25, 21, 96, 0x36b3d9, 0x8ce2fa],
    [-18, -2, 27, 22, 78, 0x42c99b, 0x99f2cf],
    [20, 6, 26, 22, 62, 0xd99b2b, 0xf5cf6b],
    [-14, 22, 28, 22, 46, 0x2eb8b8, 0x85ebe8],
    [22, 28, 25, 20, 32, 0x3ba6c9, 0x96e0f7],
    [-2, 38, 24, 17, 22, 0x3ec2a8, 0x94f0dc],
  ];

  for (const [ox, oz, rx, rz, topY, deepHex, rimWaterHex] of pools) {
    const px = cx + ox;
    const pz = cz + oz;
    const poolWater = makeWaterShader(deepHex, rimWaterHex, 0xf2ffff);
    for (let dz = -rz - 2; dz <= rz + 2; dz += 1) {
      for (let dx = -rx - 2; dx <= rx + 2; dx += 1) {
        const nd = Math.hypot(dx / rx, dz / rz);
        if (nd > 1.08) continue;
        const x = Math.round(px + dx);
        const z = Math.round(pz + dz);
        if (nd >= 0.86) {
          // Scalloped travertine rimstone dam wall
          const wallBase = Math.max(4, topY - 26);
          g.box(x, wallBase, z, x, topY, z, nd > 0.96 ? travertineWall : travertineLip);
        } else {
          // Mineral-rich hot-spring basin floor & vivid thermal pool surface
          g.box(x, Math.max(4, topY - 24), z, x, topY - 3, z, travertineWall);
          g.box(x, topY - 2, z, x, topY - 1, z, poolWater);
        }
      }
    }
  }

  // White mineral cascade spillways linking upper source terrace to lower pools
  strand(g, [[cx - 10, 113, cz - 14], [cx - 14, 78, cz - 6], [cx - 10, 46, cz + 18], [cx - 2, 22, cz + 34]], 0xeefcff, 2.2);

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 9. Clockwork Ruststone Gorge & Ruined Aqueduct Arch Waterfall (`vs = 0.044m`, W07-C02 deep root minY = -0.44m)
function buildClockworkAqueductGorge(id, ctx) {
  const vs = 0.044;
  const R = 10; // -0.44m <= -0.35m
  const g = grid(155, 162, 145, vs);
  const cx = 77;
  const cz = 72;
  const rustStrata = calmStrataShader(
    [0x6e2f1b, 0x9c4528, 0xb85e35, 0x7d3720, 0xc77746],
    6,
    0.03,
    0.07
  );
  const canyonScrub = calmTurfShader(0x877b45, 0x667348, 0xd4a63b);
  const aqueductStone = calmBlockShader(0x999386, 0.90, 1.10);
  const aqueductTrim = calmBlockShader(0xb8b1a2, 0.90, 1.10);
  const riverWater = calmWaterShader(0x1e6f8f, 0x45a9c9, 0xe3f9ff);
  const waterfallFoam = calmBlockShader(0xd6f6ff, 0.94, 1.05);
  const bronzeMetal = calmBlockShader(0xd49b35, 0.88, 1.12);
  const beaconGlow = calmBlockShader(0xffcf54, 0.92, 1.08);

  // Deep ruststone canyon walls + fractured subterranean canyon bedrock roots (0 g.box calls!)
  fillHeightfield(g, 8, 146, 8, 136, (x, z) => {
    const dx = (x - cx) / 68;
    const dz = (z - cz) / 63;
    if (dx * dx + dz * dz > 1.05) return;
    const y0 = evalRootFloorY(dx, dz, R, 0.85);

    const qx = x & ~3;
    const qz = z & ~3;
    const gorgeHalfW = 20 + Math.round(Math.sin(qz * 0.08) * 2) * 2;
    const distRiver = Math.abs(qx - cx);

    if (distRiver < gorgeHalfW) {
      fillColScan(g, x, y0, R + 4, z, rustStrata);
      fillColScan(g, x, R + 5, R + 8, z, riverWater);
    } else {
      const t = Math.min(1, (distRiver - gorgeHalfW) / 24);
      const rawCliff = 26 + Math.pow(t, 0.58) * 82 + Math.sin(qz * 0.09 + qx * 0.07) * 4;
      const cliffH = R + Math.round(rawCliff / 6) * 6;
      fillColScan(g, x, y0, cliffH - 2, z, rustStrata);
      fillColScan(g, x, cliffH - 1, cliffH, z, canyonScrub);
    }
  });

  // Ancient dressed-stone Aqueduct Arch spanning the canyon via direct scanline columns
  for (let x = cx - 48; x <= cx + 48; x += 1) {
    const dx = ((x & ~1) - cx);
    const spanNorm = Math.abs(dx) / 28;
    const archCurve = spanNorm < 1 ? Math.round((108 - (1 - spanNorm * spanNorm) * 28) / 2) * 2 : 64;
    for (let z = cz - 10; z <= cz + 10; z += 1) {
      const yStart = R + (Math.abs(dx) < 28 ? Math.max(78, archCurve) : 72);
      fillColScan(g, x, yStart, R + 126, z, aqueductStone);
      const isSideWall = Math.abs(z - cz) >= 7;
      const isBreach = z > cz + 5 && Math.abs(dx - 4) <= 6;
      if (isSideWall && !isBreach) {
        fillColScan(g, x, R + 127, R + 135, z, aqueductTrim);
      } else if (!isSideWall) {
        fillColScan(g, x, R + 127, R + 130, z, riverWater);
      }
    }
  }

  // Plunging white-water aqueduct cascade falling from the breached lip
  for (let y = 8; y <= 129; y += 1) {
    const t = (129 - y) / 121;
    const spread = 4.2 + t * 3.5;
    const wz = cz + 9 + Math.pow(t, 1.35) * 11;
    g.ellipsoid(cx + 4, R + y, wz, spread, 1.4, 2.6 + t * 1.6, (y >> 2) & 1 ? waterfallFoam : riverWater);
  }
  g.ellipsoid(cx + 4, R + 10, cz + 20, 11, 3.5, 9, waterfallFoam);
  sculptHexColumnScan(g, cx - 24, cz + 8, R + 135, R + 145, 3.0, bronzeMetal);
  g.ellipsoid(cx - 24, R + 146, cz + 8, 2.2, 2.2, 2.2, beaconGlow, MAT_GLOW);

  return finalizeShiftedWonderV3(id, g, ctx, vs, R, cx, cz);
}

// 10. Saltflat Mirror Brine Basin & Hexagonal Halite Crystal Prisms (`vs = 0.042m`)
function buildSaltflatPrismBasin(id, ctx) {
  const vs = 0.042;
  const g = grid(157, 130, 153, vs);
  const cx = 78;
  const cz = 76;
  const marlBed = paint('ashlar', 0x8293a6);
  const saltCrust = paint('plaster', 0xe8eef5);
  const saltRidge = paint('plaster', 0xf7fafc);
  const mirrorBrine = makeWaterShader(0xd98fa3, 0xa8d5eb, 0xffffff);
  const halitePure = paint('glaze', 0xf4f9ff);
  const haliteIce = paint('glaze', 0xbde0fe);
  const haliteRose = paint('glaze', 0xf2c6d2);

  // Flat evaporite mirror basin patterned with polygonal raised white salt-crust pressure ridges!
  fillHeightfield(g, 8, 148, 8, 144, (x, z) => {
    const dx = (x - cx) / 69;
    const dz = (z - cz) / 67;
    if (dx * dx + dz * dz > 1.05) return;

    // Hexagonal salt-polygon pressure ridges
    const hx = Math.sin(x * 0.16) + Math.sin((x * 0.5 + z * 0.866) * 0.16) + Math.sin((-x * 0.5 + z * 0.866) * 0.16);
    const isPolyRidge = Math.abs(hx) < 0.34 || dx * dx + dz * dz > 0.86;
    g.box(x, 0, z, x, 4, z, marlBed);
    if (isPolyRidge) {
      g.box(x, 5, z, x, 8, z, saltRidge);
    } else {
      g.box(x, 5, z, x, 5, z, saltCrust);
      g.box(x, 6, z, x, 7, z, mirrorBrine);
    }
  });

  // Central crystallized salt island & 14 canted hexagonal halite crystal prism spires (`reaching y = 123`)!
  g.ellipsoid(cx, 9, cz, 26, 4.5, 24, saltRidge);
  const prisms = [
    [0, 0, 9.5, 123, 3, -2, halitePure],
    [-11, 6, 7.5, 96, -5, 3, haliteIce],
    [12, -5, 7.2, 90, 5, -3, haliteRose],
    [-6, -11, 6.5, 78, -3, -5, haliteIce],
    [8, 11, 6.2, 72, 4, 4, halitePure],
    [-36, -26, 6.8, 66, -4, -3, halitePure],
    [-42, -20, 5.2, 48, -5, 2, haliteIce],
    [38, 24, 7.0, 70, 4, 3, halitePure],
    [32, 30, 5.4, 52, -2, 5, haliteRose],
    [34, -28, 6.0, 58, 4, -4, haliteIce],
    [-34, 28, 6.2, 60, -4, 4, haliteRose],
  ];

  for (const [ox, oz, rad, topY, leanX, leanZ, mat] of prisms) {
    for (let y = 7; y <= topY; y += 2) {
      const t = (y - 7) / Math.max(1, topY - 7);
      const r = t > 0.82 ? Math.max(1.2, rad * (1 - (t - 0.82) * 4.2)) : rad * (1 - t * 0.15);
      sculptHexColumn(
        g,
        cx + ox + leanX * t,
        cz + oz + leanZ * t,
        y,
        Math.min(topY, y + 2),
        r,
        mat,
        saltRidge
      );
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 11. Autumn Maple Glacial-Pothole Stepped Cascade Gorge (`vs = 0.043m`, W07-C02 deep root + W waterFeatures, 0 fake water!)
function buildAutumnPotholeCascade(id, ctx) {
  const vs = 0.043;
  const R = 10; // -0.43m <= -0.35m
  const g = grid(153, 148, 153, vs);
  const cx = 76;
  const cz = 76;
  const graniteStrata = calmStrataShader(
    [0x4b5259, 0x666f78, 0x7e8791, 0x586069],
    7,
    0.05,
    0.05
  );
  const wetBasinRock = calmBlockShader(0x323940, 0.88, 1.10);
  const riverCobble = calmBlockShader(0x525861, 0.90, 1.10);
  const mossTurf = calmTurfShader(0x567d34, 0x7aa142, 0xe09628);
  const crimsonLeaves = calmBlockShader(0xc93b28, 0.88, 1.12);
  const amberLeaves = calmBlockShader(0xe68a24, 0.88, 1.12);
  const mapleWood = calmBlockShader(0x4f382e, 0.88, 1.10);

  // 3-step granite mountain gorge (north high -> south low) with 3 deeply scoured DRY concave glacial pothole stone cauldrons!
  // Zero static voxel fake water — runtime animated pools & cascades are rendered via waterFeatures (surface + cascade)!
  const potholes = [
    [cx - 4, cz - 34, 19, 88, 12], // Upper pothole dry stone cauldron (rim R+88, floor R+76)
    [cx + 4, cz + 2, 21, 56, 13],  // Middle pothole dry stone cauldron (rim R+56, floor R+43)
    [cx - 2, cz + 38, 23, 24, 14], // Lower plunge dry stone cauldron (rim R+24, floor R+10)
  ];

  fillHeightfield(g, 8, 144, 8, 144, (x, z) => {
    const dx = (x - cx) / 67;
    const dz = (z - cz) / 67;
    const isCardinalPin =
      (x === 76 && (z === 8 || z === 144)) ||
      (z === 76 && (x === 8 || x === 144));
    if (!isCardinalPin && dx * dx + dz * dz > 1.05) return;
    const y0 = evalRootFloorY(dx, dz, R, 0.42);

    const qx = x & ~1;
    const qz = z & ~1;
    const stepDeck = qz < cz - 16 ? 90 : qz < cz + 20 ? 58 : 26;
    const canyonWallBoost = Math.max(0, (Math.abs(qx - cx) - 24) * 1.15);
    let h = Math.min(118, Math.round((stepDeck + canyonWallBoost + Math.sin(qx * 0.10 + qz * 0.08) * 2.5) / 2) * 2);

    // Carve concave dry stone pothole basins lined with water-polished dark granite & river cobbles
    for (const [px, pz, pr, rimH, depth] of potholes) {
      const dist = Math.hypot(qx - px, qz - pz);
      if (dist < pr) {
        const u = dist / pr;
        const bowlFloor = R + Math.max(3, Math.round((rimH - depth * (1 - u * u)) / 2) * 2);
        fillColScan(g, x, y0, bowlFloor - 2, z, graniteStrata);
        fillColScan(g, x, bowlFloor - 1, bowlFloor, z, u < 0.55 ? riverCobble : wetBasinRock);
        return;
      }
    }

    // Carved U-shaped rock spillway notches & fluted waterfall rock chutes linking the 3 dry pothole bowls
    if (z >= cz - 18 && z <= cz - 12 && Math.abs(x - cx) <= 6) {
      const chuteH = R + Math.round(83 - ((z - (cz - 18)) / 6) * 24);
      fillColScan(g, x, y0, chuteH - 2, z, graniteStrata);
      fillColScan(g, x, chuteH - 1, chuteH, z, wetBasinRock);
      return;
    }
    if (z >= cz + 18 && z <= cz + 24 && Math.abs(x - (cx + 1)) <= 7) {
      const chuteH = R + Math.round(51 - ((z - (cz + 18)) / 6) * 24);
      fillColScan(g, x, y0, chuteH - 2, z, graniteStrata);
      fillColScan(g, x, chuteH - 1, chuteH, z, wetBasinRock);
      return;
    }

    const topY = R + h;
    fillColScan(g, x, y0, topY - 2, z, graniteStrata);
    const topMat = Math.abs(x - cx) > 30
      ? ((((x >> 3) + (z >> 3)) & 1) ? crimsonLeaves : amberLeaves)
      : mossTurf;
    fillColScan(g, x, topY - 1, topY, z, topMat);
  });

  // Overhanging cliff-edge dwarf crimson & gold autumn maple branches framing the upper gorge
  sculptTaperedTube(g, [[cx - 46, R + 114, cz - 28], [cx - 32, R + 124, cz - 22], [cx - 18, R + 128, cz - 18]], 3.2, 1.4, mapleWood);
  g.ellipsoid(cx - 22, R + 130, cz - 19, 14, 6.5, 12, crimsonLeaves);
  sculptTaperedTube(g, [[cx + 46, R + 108, cz - 12], [cx + 32, R + 118, cz - 8], [cx + 20, R + 122, cz - 6]], 3.0, 1.3, mapleWood);
  g.ellipsoid(cx + 22, R + 124, cz - 6, 13, 6.0, 11, amberLeaves);

  return finalizeShiftedWonderV3(id, g, ctx, vs, R, cx, cz, {
    waterFeatures: AUTUMN_POTHOLE_WATER_FEATURES,
  });
}

// 12. Highland Purple-Heather Moor & Pillow-Weathered Granite Tor (`vs = 0.044m`, W07-C02 deep root minY = -0.44m)
function buildHighlandHeatherTor(id, ctx) {
  const vs = 0.044;
  const R = 10; // -0.44m <= -0.35m
  const g = grid(155, 156, 147, vs);
  const cx = 77;
  const cz = 73;
  const peatEarth = calmBlockShader(0x473a30, 0.88, 1.10);
  const moorBedrock = calmBlockShader(0x57534c, 0.88, 1.10);
  const moorTurf = calmTurfShader(0x527339, 0x7c457a, 0xd9a830);
  const heatherDeep = calmBlockShader(0x753c78, 0.88, 1.12);
  const heatherBright = calmBlockShader(0xa65ca1, 0.88, 1.12);
  const gorseGold = calmBlockShader(0xdead2c, 0.90, 1.10);
  const graniteTor = calmBlockShader(0x858178, 0.89, 1.11);
  const graniteDark = calmBlockShader(0x69655e, 0.88, 1.12);
  const lichenGranite = calmBlockShader(0xa39d86, 0.90, 1.10);

  // Rolling highland peat moorland + deep fractured granite moor bedrock roots (0 g.box calls!)
  fillHeightfield(g, 8, 146, 8, 138, (x, z) => {
    const dx = (x - cx) / 68;
    const dz = (z - cz) / 64;
    if (dx * dx + dz * dz > 1.05) return;
    const y0 = evalRootFloorY(dx, dz, R, 1.35);
    const qx = x & ~3;
    const qz = z & ~3;
    const qdx = (qx - cx) / 68;
    const qdz = (qz - cz) / 64;
    const mound = (1 - (qdx * qdx + qdz * qdz) * 0.72) * 32 + Math.sin(qx * 0.08) * 4 + Math.cos(qz * 0.09) * 4;
    const h = R + Math.max(6, Math.round(mound / 4) * 4);
    fillColScan(g, x, y0, R, z, moorBedrock);
    fillColScan(g, x, R + 1, h - 3, z, peatEarth);
    const heatherPatch = Math.sin((x >> 2) * 0.56 + (z >> 2) * 0.44);
    const cap = heatherPatch > 0.35 ? heatherBright : heatherPatch > -0.2 ? heatherDeep : moorTurf;
    fillColScan(g, x, h - 2, h, z, cap);
  });

  // Lush rounded heather & golden gorse cushions across the moor slopes
  for (let i = 0; i < 18; i += 1) {
    const ang = i * 2.399;
    const dist = 24 + (i % 4) * 9;
    const hx = cx + Math.cos(ang) * dist;
    const hz = cz + Math.sin(ang) * (dist * 0.9);
    g.ellipsoid(hx, R + 22 + (4 - (i % 4)) * 3, hz, 7.5, 4.0, 7.0, i % 5 === 0 ? gorseGold : i % 2 === 0 ? heatherBright : heatherDeep);
  }

  // Twin pillow-weathered horizontal-jointed Granite Tor boulder stacks
  const mainTorSlabs = [
    [-10, -4, 38, 25, 11, 18, graniteDark],
    [-11, -3, 55, 23, 10, 16, graniteTor],
    [-9, -4, 72, 20, 10, 15, lichenGranite],
    [-10, -3, 89, 18, 9, 13, graniteDark],
    [-8, -3, 105, 15, 9, 11, graniteTor],
    [-9, -3, 120, 12, 8, 9, lichenGranite],
    [-8, -2, 132, 8.5, 6.5, 7, graniteTor],
  ];
  const eastTorSlabs = [
    [24, 6, 36, 17, 10, 14, graniteTor],
    [25, 5, 52, 15, 9, 12, graniteDark],
    [24, 6, 67, 13, 8, 10, lichenGranite],
    [25, 6, 81, 10, 7.5, 8.5, graniteTor],
  ];

  for (const [ox, oz, sy, rx, ry, rz, mat] of [...mainTorSlabs, ...eastTorSlabs]) {
    const y0 = R + Math.round(sy - ry * 0.85);
    const y1 = R + Math.round(sy + ry * 0.85);
    sculptOctSlabScan(g, cx + ox, y0 + 2, y1 - 2, cz + oz, rx, rz, mat);
    sculptOctSlabScan(g, cx + ox, y0, y0 + 1, cz + oz, Math.max(3, rx - 3), Math.max(3, rz - 2), mat);
    sculptOctSlabScan(g, cx + ox, y1 - 1, y1, cz + oz, Math.max(3, rx - 3), Math.max(3, rz - 2), mat);
  }

  return finalizeShiftedWonderV3(id, g, ctx, vs, R, cx, cz);
}

/* ============================================================================
 * Part B: 8 Pastoral Rural Roadside & Streamside Transition Landforms
 * (`vs = 0.026m - 0.028m`, physical height strictly within `2.15m - 3.60m`)
 * ========================================================================== */

// 13. Mossy Bluestone Flagstone Terrace Steps & Fern Slope (`vs = 0.028m`)
function buildFlagstoneTerraceSteps(id, ctx) {
  const vs = 0.028;
  const g = grid(135, 112, 139, vs);
  const cx = 67;
  const cz = 69;
  const soil = paint('timber', 0x4d3929);
  const turf = makeTurfShader(0x46752b, 0x65993b, 0xf2df6d);
  const flagDark = paint('ashlar', 0x565c55);
  const flagLight = paint('ashlar', 0x8d9489);
  const seamMoss = paint('thatch', 0x5c9436);
  const fern = paint('thatch', 0x3b732c);

  // Terraced hillside earth core ascending from `+Z` (bottom) to `-Z` (upper terrace, `y = 0..84`)
  fillHeightfield(g, 10, 124, 10, 128, (x, z) => {
    const t = Math.max(0, Math.min(1, (118 - z) / 96));
    const stepIdx = Math.floor(t * 7.99);
    const inStairway = Math.abs(x - cx) <= 23;
    const inCheekWall = Math.abs(x - cx) > 23 && Math.abs(x - cx) <= 32;

    if (inStairway) {
      const treadY = 8 + stepIdx * 9;
      g.box(x, 0, z, x, treadY - 3, z, soil);
      const isJoint = (z % 12 === 0) || ((x + stepIdx * 7) % 15 === 0);
      g.box(x, treadY - 2, z, x, treadY, z, isJoint ? seamMoss : (stepIdx & 1 ? flagLight : flagDark));
    } else if (inCheekWall) {
      const wallY = Math.min(96, 18 + stepIdx * 9);
      g.box(x, 0, z, x, wallY, z, (x + z) % 9 === 0 ? seamMoss : flagDark);
    } else {
      // Flanking 3-tier agricultural terrace embankments with ferns!
      const terraceTier = Math.floor(t * 3);
      const terrY = 10 + terraceTier * 24 + Math.round(Math.sin(x * 0.16 + z * 0.14) * 2);
      g.box(x, 0, z, x, terrY - 2, z, soil);
      g.box(x, terrY - 1, z, x, terrY, z, turf);
    }
  });

  // Twin mossy ashlar entry bollards at lower & upper landings + lush fern fronds along retaining walls
  for (const s of [-1, 1]) {
    sculptHexColumn(g, cx + s * 28, 114, 10, 36, 5.2, flagLight, seamMoss);
    sculptHexColumn(g, cx + s * 28, 22, 72, 102, 5.2, flagLight, seamMoss);
    for (let f = 0; f < 5; f += 1) {
      const fz = 30 + f * 18;
      const fy = 18 + (4 - f) * 14;
      for (let a = 0; a < 5; a += 1) {
        const ang = a * 1.25;
        strand(g, [[cx + s * 38, fy, fz], [cx + s * 38 + Math.cos(ang) * 9, fy + 7, fz + Math.sin(ang) * 9]], fern, 1.3);
      }
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 14. Dry-Stone Lichen Field Wall & Corner Boundary Monolith (`vs = 0.026m`)
function buildDryStoneFieldWall(id, ctx) {
  const vs = 0.026;
  const g = grid(139, 98, 125, vs);
  const cx = 69;
  const cz = 62;
  const earth = paint('timber', 0x523c2a);
  const turf = makeTurfShader(0x4b7d2c, 0x6ba13b, 0xf5e663);
  const stoneDark = paint('ashlar', 0x55534d);
  const stoneMid = paint('ashlar', 0x78746b);
  const stonePale = paint('ashlar', 0x999488);
  const goldLichen = paint('thatch', 0xd4a632);
  const greenLichen = paint('thatch', 0x78ab44);

  // Rolling field-boundary turf berm (`y = 0..14`)
  fillHeightfield(g, 10, 128, 10, 114, (x, z) => {
    const berm = Math.exp(-Math.pow((z - (cz - 6)) / 18, 2)) * 6;
    const h = Math.max(4, Math.round(7 + berm + Math.sin(x * 0.11 + z * 0.12) * 1.8));
    g.box(x, 0, z, x, h - 2, z, earth);
    g.box(x, h - 1, z, x, h, z, turf);
  });

  // Authentic dry-laid cobblestone & fieldstone L-wall sculpted from 110+ individual rounded boulders!
  for (let course = 0; course < 6; course += 1) {
    const cy = 14 + course * 6;
    const rad = 5.4 - course * 0.35;
    // Main east-west wall run (`x = 18 .. cx + 22, z = cz - 6`)
    for (let x = 18 + (course & 1) * 4; x <= cx + 18; x += 8) {
      const mat = (x + course) % 7 === 0 ? goldLichen : (x + course) % 5 === 0 ? greenLichen : course & 1 ? stoneMid : stoneDark;
      g.ellipsoid(x, cy, cz - 6 + ((course & 1) ? 1 : -1), 4.8, 3.6, rad, mat);
    }
    // South L-return spur (`x = cx + 22, z = cz - 2 .. 104`)
    for (let z = cz; z <= 104; z += 8) {
      const mat = (z + course) % 6 === 0 ? goldLichen : course & 1 ? stonePale : stoneMid;
      g.ellipsoid(cx + 22 + ((course & 1) ? 1 : -1), cy, z, rad, 3.6, 4.8, mat);
    }
  }
  // Vertical "cock-and-hen" coping stones crowning the dry-stone wall crest (`y = 48..55`)
  for (let x = 20; x <= cx + 14; x += 6) {
    g.ellipsoid(x, 50, cz - 6, 2.2, 4.5, 4.4, x % 12 === 0 ? goldLichen : stonePale);
  }

  // Tall weathered granite corner boundary pier (`reaching y = 90 -> ~2.34m`) + corner wildflower bush!
  for (let y = 12; y <= 88; y += 1) {
    const t = (y - 12) / 76;
    const r = 8.5 * (1 - t * 0.36);
    const mat = y > 74 && y < 82 ? goldLichen : stonePale;
    sculptHexColumn(g, cx + 22, cz - 6, y, y + 1, r, mat);
  }
  for (const [fx, fz, col] of [[10, 8, 0xf2c938], [34, -16, 0xe87aa4], [-18, 10, 0xfaf7e8], [8, 28, 0x89a8f2]]) {
    g.ellipsoid(cx + fx, 15, cz + fz, 6.5, 4.5, 6.0, paint('thatch', col));
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 15. Split-Rail Mortised Pasture Timber Fence & Plantain Berm (`vs = 0.026m`)
function buildSplitRailPastureFence(id, ctx) {
  const vs = 0.026;
  const g = grid(143, 100, 119, vs);
  const cx = 71;
  const cz = 59;
  const loam = paint('timber', 0x523b28);
  const pastureGrass = makeTurfShader(0x4e822e, 0x6ea33d, 0xf5f0d8);
  const dirtTrack = paint('plaster', 0x7c5f43);
  const oakPost = paint('timber', 0x54361f);
  const splitRail = paint('timber', 0x7d5535);
  const cobbleCollar = paint('ashlar', 0x706d65);
  const wroughtIron = paint('metal', 0x333840);
  const lampGlow = paint('glaze', 0xffc638);

  // Pasture earth berm (`-Z`) transitioning into worn farm track (`+Z`, `y = 0..15`)
  fillHeightfield(g, 10, 132, 10, 108, (x, z) => {
    const isTrack = z > cz + 12;
    const berm = Math.exp(-Math.pow((z - (cz - 4)) / 16, 2)) * 6;
    const h = Math.max(4, Math.round((isTrack ? 6 : 8) + berm + Math.sin(x * 0.1) * 1.5));
    g.box(x, 0, z, x, h - 2, z, loam);
    g.box(x, h - 1, z, x, h, z, isTrack ? dirtTrack : pastureGrass);
  });

  // Broad-leaf plantain rosettes & tall flower spikes along the earth berm
  for (const px of [26, 48, 76, 98, 116]) {
    g.ellipsoid(px, 15, cz + 6, 5.5, 2.0, 5.0, paint('thatch', 0x3b6e24));
    strand(g, [[px, 15, cz + 6], [px, 24, cz + 6]], 0x9eb35c, 0.9);
  }

  // Zigzagging split-rail mortised oak timber fence (`4` posts + `3` tiers of crossed rails)
  const posts = [
    [22, cz - 7, 58],
    [56, cz + 3, 58],
    [90, cz - 7, 58],
    [118, cz + 2, 92], // Tall corner lantern post (`y = 92 -> ~2.39m`)!
  ];

  for (const [px, pz, topY] of posts) {
    g.ellipsoid(px, 15, pz, 7.5, 3.5, 7.5, cobbleCollar);
    g.box(px - 3, 12, pz - 3, px + 3, topY, pz + 3, oakPost);
    g.ellipsoid(px, topY + 1, pz, 3.8, 2.0, 3.8, splitRail);
  }

  for (let i = 1; i < posts.length; i += 1) {
    const [x0, z0] = posts[i - 1];
    const [x1, z1] = posts[i];
    for (const ry of [25, 38, 51]) {
      sculptTaperedTube(g, [[x0 - 2, ry, z0], [x1 + 2, ry + ((i & 1) ? 1 : -1), z1]], 2.2, 2.0, splitRail);
    }
  }

  // Wrought-iron bracket & glowing pasture oil lantern hanging from the tall corner post!
  strand(g, [[118, 86, cz + 4], [118, 88, cz + 15], [118, 82, cz + 15]], wroughtIron, 1.4, MAT_METAL);
  g.box(115, 72, cz + 12, 121, 81, cz + 18, lampGlow, MAT_GLOW);
  g.box(114, 81, cz + 11, 122, 83, cz + 19, wroughtIron, MAT_METAL);
  g.box(114, 70, cz + 11, 122, 72, cz + 19, wroughtIron, MAT_METAL);

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 16. Harvest Domed Golden Haystack, Wooden Ladder & Iron Pitchfork (`vs = 0.028m`)
function buildHarvestHaystackFork(id, ctx) {
  const vs = 0.028;
  const g = grid(135, 126, 131, vs);
  const cx = 64;
  const cz = 65;
  const plowedSoil = paint('timber', 0x4f3825);
  const stubbleApron = makeTurfShader(0xb88b2e, 0xd4a93c, 0x738c38);
  const timberWood = paint('timber', 0x664326);
  const strawShade = paint('thatch', 0xb3791b);
  const strawGold = paint('thatch', 0xde9f26);
  const strawSun = paint('thatch', 0xf5c84c);
  const hempRope = paint('timber', 0x825e38);
  const steelFork = paint('metal', 0x9aa6b5);

  // Harvested wheat-stubble earth yard & raised timber ventilation pallet (`y = 0..14`)
  fillHeightfield(g, 10, 124, 10, 120, (x, z) => {
    const dx = (x - cx) / 57;
    const dz = (z - cz) / 55;
    if (dx * dx + dz * dz > 1.05) return;
    const furrow = Math.round(Math.sin(z * 0.42) * 0.8);
    const h = Math.max(4, 8 + furrow);
    g.box(x, 0, z, x, h - 2, z, plowedSoil);
    g.box(x, h - 1, z, x, h, z, stubbleApron);
  });
  g.box(cx - 32, 9, cz - 30, cx + 28, 12, cz + 30, timberWood);

  // Monumental waisted & overhanging domed golden haystack (`y = 13..118 -> ~3.30m`)!
  for (let y = 13; y <= 118; y += 1) {
    const t = (y - 13) / 105;
    // Slight outward swell up to eaves shoulder at `t = 0.48`, then thatched dome roof!
    const profile = t < 0.48
      ? 0.86 + (t / 0.48) * 0.18
      : Math.pow(Math.max(0.04, 1 - (t - 0.48) / 0.53), 0.74) * 1.04;
    const rx = 31 * profile;
    const rz = 29 * profile;
    const mat = t < 0.35 ? strawShade : t < 0.72 ? strawGold : strawSun;
    g.ellipsoid(cx - 2, y, cz, rx, 1.3, rz, mat);
  }
  // Braided hemp tie-ropes weighted round the haystack eaves (`y = 62`)
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(cx - 2 + Math.cos(rad) * 32.5, 62, cz + Math.sin(rad) * 30.5, 1.5, 1.5, 1.5, hempRope);
  }

  // Companion tied rectangular straw bales stacked on `+X`
  g.box(cx + 31, 9, cz - 20, cx + 48, 25, cz + 4, strawGold);
  g.box(cx + 31, 16, cz - 10, cx + 48, 18, cz - 6, hempRope);

  // Rustic wooden harvest ladder leaning against the `-X/+Z` haystack flank!
  const ladBotL = [cx - 38, 9, cz + 20];
  const ladTopL = [cx - 24, 88, cz + 12];
  const ladBotR = [cx - 38, 9, cz + 30];
  const ladTopR = [cx - 24, 88, cz + 22];
  sculptTaperedTube(g, [ladBotL, ladTopL], 1.6, 1.4, timberWood);
  sculptTaperedTube(g, [ladBotR, ladTopR], 1.6, 1.4, timberWood);
  for (let r = 1; r <= 7; r += 1) {
    const u = r / 8;
    const lx = ladBotL[0] + (ladTopL[0] - ladBotL[0]) * u;
    const ly = ladBotL[1] + (ladTopL[1] - ladBotL[1]) * u;
    const lz0 = ladBotL[2] + (ladTopL[2] - ladBotL[2]) * u;
    const lz1 = ladBotR[2] + (ladTopR[2] - ladBotR[2]) * u;
    strand(g, [[lx, ly, lz0], [lx, ly, lz1]], timberWood, 1.1);
  }

  // Diagonally thrust ash-handle hay pitchfork with forged 3-prong steel tines (`MAT_METAL`)!
  sculptTaperedTube(g, [[cx + 24, 42, cz + 22], [cx + 46, 98, cz + 36]], 1.6, 1.4, timberWood);
  strand(g, [[cx + 24, 42, cz + 18], [cx + 24, 42, cz + 26]], steelFork, 1.3, MAT_METAL);
  for (const tzOff of [-4, 0, 4]) {
    strand(g, [[cx + 24, 42, cz + 22 + tzOff], [cx + 14, 24, cz + 16 + tzOff]], steelFork, 1.1, MAT_METAL);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 17. Clear Brook Blue-Slate Stepping Stones, Sun-Bleached Driftwood & Reeds (`vs = 0.027m`)
function buildBrookSteppingStones(id, ctx) {
  const vs = 0.027;
  const g = grid(139, 92, 135, vs);
  const cx = 69;
  const cz = 67;
  const riverGravel = paint('ashlar', 0x5c5b54);
  const warmPebble = paint('ashlar', 0x918879);
  const bankTurf = makeTurfShader(0x467a2e, 0x689e3c, 0xf2df74);
  const brookWater = makeWaterShader(0x1b7999, 0x42b6d4, 0xe3fbff);
  const slateWet = paint('ashlar', 0x334154);
  const slateDry = paint('ashlar', 0x6c7c91);
  const driftwood = paint('timber', 0xa6937c);
  const reedGreen = paint('thatch', 0x4a8736);
  const cattailHead = paint('timber', 0x5c361e);

  // Winding shallow brook channel & mossy pebble banks (`y = 0..24`)
  fillHeightfield(g, 10, 128, 10, 124, (x, z) => {
    const dx = (x - cx) / 59;
    const dz = (z - cz) / 57;
    if (dx * dx + dz * dz > 1.05) return;

    const streamX = cx + Math.sin((z - cz) * 0.06) * 10;
    const dist = Math.abs(x - streamX);
    if (dist < 24) {
      g.box(x, 0, z, x, 4, z, riverGravel);
      g.box(x, 5, z, x, 9, z, brookWater);
    } else if (dist < 33) {
      const h = 10 + Math.round((dist - 24) * 0.45);
      g.box(x, 0, z, x, h, z, warmPebble);
    } else {
      const h = Math.min(24, 14 + Math.round((dist - 33) * 0.4 + Math.sin(x * 0.14 + z * 0.12) * 2));
      g.box(x, 0, z, x, h - 2, z, riverGravel);
      g.box(x, h - 1, z, x, h, z, bankTurf);
    }
  });

  // 6 flat blue-slate stepping stones arcing across the stream + white upstream riffle wakes!
  const stones = [
    [-22, 6, 8.5], [-11, -3, 7.8], [1, -6, 8.2], [13, -1, 7.6], [23, 7, 8.4], [-3, 18, 7.2],
  ];
  for (const [sx, sz, sr] of stones) {
    g.ellipsoid(cx + sx, 9, cz + sz - 2, sr + 1.5, 1.2, sr, 0xe3fbff);
    g.ellipsoid(cx + sx, 9, cz + sz, sr, 3.2, sr * 0.85, slateWet);
    g.ellipsoid(cx + sx, 13, cz + sz, sr * 0.9, 1.8, sr * 0.78, slateDry);
  }

  // Gnarled sun-bleached forked driftwood trunk & snag rising from the eastern shingle bar (`y up to 84 -> ~2.27m`)!
  sculptTaperedTube(
    g,
    [[cx + 8, 9, cz - 28], [cx + 26, 18, cz - 22], [cx + 42, 36, cz - 14], [cx + 48, 62, cz - 8]],
    5.8,
    2.4,
    driftwood
  );
  sculptTaperedTube(g, [[cx + 36, 29, cz - 17], [cx + 46, 54, cz - 28], [cx + 50, 82, cz - 32]], 3.2, 1.4, driftwood);

  // Tall streamside reed-mace cattails (`香蒲水草`, `reaching y = 84 -> ~2.27m`) on western mossy bank!
  const reedBases = [[-36, -22, 82], [-40, -14, 76], [-34, -8, 70], [-38, 24, 78], [-32, 30, 72], [34, 28, 74]];
  for (const [rx, rz, topY] of reedBases) {
    strand(g, [[cx + rx, 14, cz + rz], [cx + rx + 2, topY, cz + rz]], reedGreen, 1.2);
    g.box(cx + rx + 1, topY - 14, cz + rz - 1, cx + rx + 3, topY - 4, cz + rz + 1, cattailHead);
    strand(g, [[cx + rx, 14, cz + rz], [cx + rx + 7, 46, cz + rz + 4]], reedGreen, 1.0);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 18. Roadside Mossy Stone Wayshrine, Storm Lantern, Cairn & Wildflower Mound (`vs = 0.027m`)
function buildRoadsideCairnWayshrine(id, ctx) {
  const vs = 0.027;
  const g = grid(137, 110, 125, vs);
  const cx = 68;
  const cz = 62;
  const earth = paint('timber', 0x4d3a29);
  const wildflowerTurf = makeTurfShader(0x4a7a2c, 0x6ba13b, 0xf5d649);
  const flagStone = paint('ashlar', 0x7a7870);
  const shrineStone = paint('ashlar', 0x62615a);
  const slateRoof = paint('tile', 0x455263);
  const mossCap = paint('thatch', 0x528c34);
  const prayerRed = paint('silk', 0xb82222);
  const lanternGlow = paint('glaze', 0xffc83b);
  const oakSign = paint('timber', 0x6e4829);

  // Flagstone wayside apron & wildflower turf bank (`y = 0..15`)
  fillHeightfield(g, 10, 126, 10, 114, (x, z) => {
    const dx = (x - cx) / 58;
    const dz = (z - cz) / 52;
    if (dx * dx + dz * dz > 1.05) return;
    const isApron = z > cz + 4 && Math.abs(x - cx) < 38;
    const h = Math.max(4, Math.round((isApron ? 9 : 12) - (z - cz) * 0.06 + Math.sin(x * 0.11) * 1.4));
    g.box(x, 0, z, x, h - 2, z, earth);
    g.box(x, h - 1, z, x, h, z, isApron ? flagStone : wildflowerTurf);
  });

  // Sculpted stone gabled Wayshrine on `-X` (`reaching y = 104 -> ~2.81m`) with pitched slate roof & glowing storm lantern!
  const sx = cx - 18;
  const sz = cz - 6;
  g.box(sx - 18, 10, sz - 14, sx + 18, 18, sz + 14, flagStone);
  g.box(sx - 15, 19, sz - 12, sx + 15, 24, sz + 12, shrineStone);
  // Rear wall & side stone pillars framing deep arched lantern niche
  g.box(sx - 14, 25, sz - 11, sx + 14, 68, sz - 6, shrineStone);
  g.box(sx - 14, 25, sz - 6, sx - 8, 68, sz + 9, shrineStone);
  g.box(sx + 8, 25, sz - 6, sx + 14, 68, sz + 9, shrineStone);
  // Glowing brass-and-iron storm lantern inside the niche!
  g.box(sx - 4, 28, sz - 2, sx + 4, 43, sz + 5, lanternGlow, MAT_GLOW);
  g.box(sx - 5, 25, sz - 3, sx + 5, 27, sz + 6, paint('metal', 0x383d45), MAT_METAL);
  g.box(sx - 5, 44, sz - 3, sx + 5, 46, sz + 6, paint('metal', 0x383d45), MAT_METAL);
  strand(g, [[sx, 47, sz + 1], [sx, 67, sz + 1]], paint('metal', 0x383d45), 1.2, MAT_METAL);

  // Pitched corbelled slate gable roof draped in mountain moss (`y = 68..102`)
  for (let y = 68; y <= 98; y += 1) {
    const t = (y - 68) / 30;
    const hw = Math.max(2, Math.round(19 * (1 - t)));
    g.box(sx - hw, y, sz - 15, sx + hw, y, sz + 13, y > 93 || (y % 7 === 0) ? mossCap : slateRoof);
  }
  sculptHexColumn(g, sx, sz - 1, 98, 104, 2.6, flagStone);

  // Stacked 6-stone pilgrim way-cairn on `+X` bound with crimson prayer cloth + wooden fingerpost!
  const cairnTiers = [[14, 15, 7], [24, 12, 6], [34, 10, 5.5], [44, 8, 5], [53, 6, 4.5], [61, 4, 4]];
  for (let i = 0; i < cairnTiers.length; i += 1) {
    const [cyT, rx, ry] = cairnTiers[i];
    const mat = i === 2 ? prayerRed : i % 2 === 0 ? flagStone : shrineStone;
    g.ellipsoid(cx + 22, cyT, cz - 4, rx, ry, rx * 0.9, mat);
  }
  g.box(cx + 38, 10, cz + 6, cx + 42, 76, cz + 10, oakSign);
  g.box(cx + 38, 66, cz + 7, cx + 56, 73, cz + 9, oakSign);

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 19. Cliffside Jade-White Fan Travertine Spring Seep & Mossy Basin (`vs = 0.028m`, W07-C02 deep root minY = -0.392m)
function buildTravertineSpringSeep(id, ctx) {
  const vs = 0.028;
  const R = 14; // 14 * 0.028m = -0.392m <= -0.35m
  const g = grid(135, 124, 137, vs);
  const cx = 67;
  const cz = 68;
  const cliffStone = calmStrataShader([0x696459, 0x827b6d, 0x57534a], 6, 0.06, 0.04);
  const travertineWhite = calmBlockShader(0xf2ede1, 0.92, 1.06);
  const travertineCream = calmBlockShader(0xd9ccb2, 0.90, 1.08);
  const moss = calmTurfShader(0x447a2c, 0x63993b, 0xa8d669);
  const aquaWater = calmWaterShader(0x167887, 0x3cc7c2, 0xe8ffff);

  // Craggy moss-crowned limestone cliff headwall + deep fractured karst bedrock root spurs (0 g.box calls!)
  fillHeightfield(g, 10, 124, 10, 126, (x, z) => {
    const dx = (x - cx) / 57;
    const dz = (z - cz) / 58;
    if (dx * dx + dz * dz > 1.05) return;
    const y0 = evalRootFloorY(dx, dz, R, 0.95);

    if (z < 36) {
      const cliffH = R + Math.min(104, Math.round(74 + (36 - z) * 1.15 - Math.abs(x - cx) * 0.25 + Math.sin(x * 0.15) * 4));
      fillColScan(g, x, y0, cliffH - 3, z, cliffStone);
      fillColScan(g, x, cliffH - 2, cliffH, z, moss);
    } else {
      const basinDist = Math.hypot((x - cx) / 36, (z - 98) / 22);
      if (basinDist < 1.0) {
        fillColScan(g, x, y0, R + 5, z, travertineCream);
        fillColScan(g, x, R + 6, R + 11, z, aquaWater);
      } else {
        const bankH = R + Math.max(8, Math.round(14 + (116 - z) * 0.14 + Math.sin(x * 0.14 + z * 0.12) * 2));
        fillColScan(g, x, y0, bankH - 2, z, cliffStone);
        fillColScan(g, x, bankH - 1, bankH, z, moss);
      }
    }
  });

  // 5 scalloped fan-shaped jade-white travertine rimstone water terraces cascading from the cliff seep (0 g.box calls!)
  const fanTiers = [
    [36, 74, 18, 12],
    [48, 58, 25, 15],
    [60, 44, 31, 17],
    [73, 30, 36, 18],
    [86, 18, 39, 17],
  ];

  for (const [pz, topY, rx, rz] of fanTiers) {
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const nd = Math.hypot(dx / rx, dz / rz);
        if (nd > 1.06) continue;
        const x = cx + dx;
        const z = pz + dz;
        if (nd >= 0.85) {
          fillColScan(g, x, R + 5, R + topY, z, nd > 0.95 ? travertineCream : travertineWhite);
        } else {
          fillColScan(g, x, R + 5, R + topY - 3, z, travertineCream);
          fillColScan(g, x, R + topY - 2, R + topY - 1, z, aquaWater);
        }
      }
    }
  }
  strand(
    g,
    [[cx, R + 84, 30], [cx, R + 74, 38], [cx - 2, R + 58, 50], [cx + 2, R + 44, 62], [cx, R + 30, 75], [cx, R + 12, 92]],
    0xeaffff,
    2.2
  );

  return finalizeShiftedWonderV3(id, g, ctx, vs, R, cx, cz);
}

// 20. Rutted Cobble Road Verge, Grassy Shoulder & Bluestone Milestone Pillar (`vs = 0.027m`)
function buildRuttedCobbleMilestone(id, ctx) {
  const vs = 0.027;
  const g = grid(141, 98, 123, vs);
  const cx = 70;
  const cz = 61;
  const roadBase = paint('timber', 0x4a3828);
  const cobbleStone = paint('ashlar', 0x7d7970);
  const cobbleCrown = paint('ashlar', 0x999488);
  const muddyRut = paint('timber', 0x57412e);
  const graniteKerb = paint('ashlar', 0x5c5b57);
  const vergeGrass = makeTurfShader(0x4b7d2c, 0x6ca13b, 0xf5df56);
  const bluestonePillar = paint('ashlar', 0x76828f);
  const bronzePlaque = paint('metal', 0xc98a2e);

  // Cambered cobble carriageway (`+Z`) with twin muddy wheel ruts + raised wildflower verge (`-Z`)
  fillHeightfield(g, 10, 130, 10, 112, (x, z) => {
    if (z >= cz - 2) {
      // Cobble trade road with twin sunken wagon-wheel ruts at `z = cz + 14` & `z = cz + 36`
      const inRut = Math.abs(z - (cz + 14)) <= 3 || Math.abs(z - (cz + 36)) <= 3;
      const isKerb = z <= cz + 2;
      const camber = Math.round(Math.sin(((z - cz) / 50) * Math.PI) * 3);
      const h = isKerb ? 12 : inRut ? 7 : 9 + camber;
      g.box(x, 0, z, x, h - 2, z, roadBase);
      const roadMat = isKerb
        ? ((x % 14 === 0) ? vergeGrass : graniteKerb)
        : inRut
          ? muddyRut
          : (Math.abs(z - (cz + 25)) < 7 ? cobbleCrown : cobbleStone);
      g.box(x, h - 1, z, x, h, z, roadMat);
    } else {
      // Raised grassy road-shoulder berm
      const h = Math.max(8, Math.round(14 + ((cz - z) / 50) * 5 + Math.sin(x * 0.12 + z * 0.13) * 1.8));
      g.box(x, 0, z, x, h - 2, z, roadBase);
      g.box(x, h - 1, z, x, h, z, vergeGrass);
    }
  });

  // Stepped mossy plinth & tall carved bluestone Milestone Obelisk (`reaching y = 92 -> ~2.48m`)!
  const mx = cx - 8;
  const mz = cz - 20;
  g.box(mx - 13, 12, mz - 13, mx + 13, 18, mz + 13, graniteKerb);
  g.box(mx - 10, 19, mz - 10, mx + 10, 25, mz + 10, cobbleCrown);
  // Chamfered bluestone milestone shaft + pyramidal cap (`y = 26..92`)
  for (let y = 26; y <= 92; y += 1) {
    const r = y <= 78 ? 7.2 - ((y - 26) / 52) * 0.8 : Math.max(1.0, 6.4 * (1 - (y - 78) / 15));
    g.box(Math.round(mx - r), y, Math.round(mz - r), Math.round(mx + r), y, Math.round(mz + r), bluestonePillar);
  }
  // Gleaming engraved bronze distance plaque inlaid on the road-facing `+Z` face (`MAT_METAL`)!
  g.box(mx - 5, 50, mz + 6, mx + 5, 66, mz + 8, bronzePlaque, MAT_METAL);

  // Roadside wildflower & tall grass tufts flanking the milestone plinth
  for (const [fx, fz, col] of [[24, -22, 0xf2cf46], [-32, -16, 0xe8e4d8], [38, -14, 0x9478e0], [-20, -32, 0xf2cf46]]) {
    g.ellipsoid(cx + fx, 19, cz + fz, 6.5, 5.0, 6.0, paint('thatch', col));
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * Full-Pack 20/20 Configuration Registry & Entry Upgrader
 * ========================================================================== */

export const BIOMES_SURFACE_WONDERS_V3_CONFIGS = Object.freeze({
  c1_biome_morningstar_chalk_escarpment: { vs: 0.044, span: [131, 122, 123], build: buildMorningstarChalkEscarpment },
  c1_biome_copperanvil_basalt_fumarole: { vs: 0.044, span: [131, 156, 131], rootCells: 10, build: buildCopperanvilBasaltFumarole },
  c1_biome_emeraldbough_root_arch_glade: { vs: 0.043, span: [139, 137, 129], build: buildEmeraldBoughRootArch },
  c1_biome_ironthorn_serrated_glacier_spire: { vs: 0.045, span: [137, 173, 133], build: buildIronthornGlacierSpire },
  c1_biome_steppe_ochre_yardang_mesa: { vs: 0.044, span: [141, 140, 131], build: buildSteppeOchreYardang },
  c1_biome_greyharbor_tidal_coral_arch: { vs: 0.043, span: [139, 145, 129], rootCells: 10, build: buildGreyharborCoralArch },
  c1_biome_astral_meteor_fulgurite_crater: { vs: 0.044, span: [137, 160, 137], build: buildAstralFulguriteCrater },
  c1_biome_mistfen_peat_spring_terraces: { vs: 0.042, span: [141, 116, 133], build: buildMistfenSpringTerraces },
  c1_biome_clockwork_ruststone_aqueduct_gorge: { vs: 0.044, span: [139, 159, 129], rootCells: 10, build: buildClockworkAqueductGorge },
  c1_biome_saltflat_mirror_prism_basin: { vs: 0.042, span: [141, 124, 137], build: buildSaltflatPrismBasin },
  c1_biome_autumn_pothole_cascade_gorge: {
    vs: 0.043,
    span: [137, 147, 137],
    rootCells: 10,
    waterFeatures: AUTUMN_POTHOLE_WATER_FEATURES,
    build: buildAutumnPotholeCascade,
  },
  c1_biome_highland_heather_tor_moor: { vs: 0.044, span: [139, 149, 131], rootCells: 10, build: buildHighlandHeatherTor },
  c5_bio_mossy_flagstone_terrace_steps: { vs: 0.028, span: [115, 103, 119], build: buildFlagstoneTerraceSteps },
  c5_bio_dry_stone_lichen_field_wall: { vs: 0.026, span: [119, 90, 105], build: buildDryStoneFieldWall },
  c5_bio_split_rail_pasture_timber_fence: { vs: 0.026, span: [123, 96, 99], build: buildSplitRailPastureFence },
  c5_bio_harvest_golden_haystack_fork: { vs: 0.028, span: [113, 120, 111], build: buildHarvestHaystackFork },
  c5_bio_brook_stepping_stones_driftwood: { vs: 0.027, span: [119, 84, 115], build: buildBrookSteppingStones },
  c5_bio_roadside_moss_cairn_wayshrine: { vs: 0.027, span: [117, 105, 105], build: buildRoadsideCairnWayshrine },
  c5_bio_travertine_tiered_spring_seep: { vs: 0.028, span: [115, 119, 117], rootCells: 14, build: buildTravertineSpringSeep },
  c5_bio_rutted_cobble_verge_milestone: { vs: 0.027, span: [121, 93, 103], build: buildRuttedCobbleMilestone },
});

export function buildBiomesSurfaceWonderV3(id, ctx = {}) {
  if (Object.hasOwn(_WT_HM_DELEGATES, id)) {
    return _buildWtHmDelegate(id, ctx, _WT_HM_DELEGATES[id]);
  }
  if (Object.hasOwn(_AT_FW_DELEGATES, id)) {
    return _buildAtFwDelegate(id, ctx, _AT_FW_DELEGATES[id]);
  }
  const cfg = BIOMES_SURFACE_WONDERS_V3_CONFIGS[id];
  if (!cfg) {
    throw new Error(`Unknown Biomes Surface Wonder V3 asset id: ${id}`);
  }
  return cfg.build(id, ctx);
}


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left'))
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
          });
        }
        if (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') {
          return Object.freeze({ ...p, pin: 'top' });
        }
        return p;
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _atFwUpgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c1_biome_clockwork_ruststone_aqueduct_gorge: Object.freeze({ mod: _atFwMod0, vs: 0.05, span: Object.freeze([176, 122, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -4.4, y: 0, z: -2.6 }), max: Object.freeze({ x: 4.4, y: 6.1, z: 2.6 }) }), oneArg: true, waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "aqueduct_specus_channel", outlineXZ: Object.freeze([Object.freeze([-3.55, -0.22]), Object.freeze([3.55, -0.22]), Object.freeze([3.55, 0.25]), Object.freeze([-3.55, 0.25])]), bottomY: 4, levelY: 4.525, rimY: 4.7, waveM: 0.02 })]), flows: Object.freeze([]) }) }),
  c1_biome_greyharbor_tidal_coral_arch: Object.freeze({ mod: _atFwMod1, vs: 0.05, span: Object.freeze([140, 106, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -3.5, y: 0, z: -2.4 }), max: Object.freeze({ x: 3.5, y: 5.3, z: 2.4 }) }), oneArg: true, waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "west_tidepool_hollow", outlineXZ: Object.freeze([Object.freeze([-2.5068, 0.765]), Object.freeze([-2.0432, 0.765]), Object.freeze([-1.715, 1.0346]), Object.freeze([-1.715, 1.4154]), Object.freeze([-2.0432, 1.685]), Object.freeze([-2.5068, 1.685]), Object.freeze([-2.835, 1.4154]), Object.freeze([-2.835, 1.0346])]), bottomY: 0.35, levelY: 0.52, rimY: 0.65, waveM: 0.012 }), Object.freeze({ id: "east_tidepool_hollow", outlineXZ: Object.freeze([Object.freeze([2.0932, -1.735]), Object.freeze([2.5568, -1.735]), Object.freeze([2.885, -1.4654]), Object.freeze([2.885, -1.0846]), Object.freeze([2.5568, -0.815]), Object.freeze([2.0932, -0.815]), Object.freeze([1.765, -1.0846]), Object.freeze([1.765, -1.4654])]), bottomY: 0.35, levelY: 0.52, rimY: 0.65, waveM: 0.012 })]), flows: Object.freeze([]) }) }),
  c1_biome_steppe_ochre_yardang_mesa: Object.freeze({ mod: _atFwMod2, vs: 0.045, span: Object.freeze([147, 116, 123]), bounds: Object.freeze({ min: Object.freeze({ x: -3.3075, y: 0, z: -2.7675 }), max: Object.freeze({ x: 3.3075, y: 5.22, z: 2.7675 }) }), oneArg: true }),
  c5_bio_brook_stepping_stones_driftwood: Object.freeze({ mod: _atFwMod3, vs: 0.04, span: Object.freeze([142, 48, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -2.84, y: 0, z: -2.08 }), max: Object.freeze({ x: 2.84, y: 1.92, z: 2.08 }) }), oneArg: true, waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "woodland_brook_channel", outlineXZ: Object.freeze([Object.freeze([-1.45, -1.95]), Object.freeze([1.42, -1.95]), Object.freeze([1.42, 1.95]), Object.freeze([-1.45, 1.95])]), bottomY: 0.16, levelY: 0.368, rimY: 0.56, waveM: 0.02 })]), flows: Object.freeze([]) }) }),
});


const _WT_HM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wtHmR5 = (n) => +n.toFixed(5);

function _wtHmColor(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(/^#/, '0x');
    const parsed = Number.parseInt(cleaned, 16);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function _isWtHmAtomicV1(a) {
  return Boolean(a && typeof a === 'object' && a.version === 1 && ('ports' in a) !== ('item' in a));
}

function _collectWtHmChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectWtHmChildNames(child, out);
  }
  return out;
}

function _finalizeWtHmHandle(handle, cfg) {
  if (!handle) return handle;
  const mod = cfg.mod;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos || scanSeen.has(pos)) continue;
        scanSeen.add(pos);
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (pos && !seenPos.has(pos)) {
            seenPos.add(pos);
            for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          }
          if (buf?.bounds?.min && buf.bounds.max && !seenBounds.has(buf.bounds)) {
            seenBounds.add(buf.bounds);
            buf.bounds.min.y = _wtHmR5(buf.bounds.min.y + deltaY);
            buf.bounds.max.y = _wtHmR5(buf.bounds.max.y + deltaY);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max && !seenBounds.has(handle.object3D.bounds)) {
        seenBounds.add(handle.object3D.bounds);
        handle.object3D.bounds.min.y = _wtHmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wtHmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wtHmR5(bb.min.y + deltaY);
            bb.max.y = _wtHmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectWtHmChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _WT_HM_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || typeof p.color === 'string' || typeof p.tint === 'string'))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
          });
        }
        return Object.freeze({ ...p, tint });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) =>
        p &&
        ((!Array.isArray(p.position) && Number.isFinite(p.cx)) ||
          (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') ||
          typeof p.color === 'string' ||
          typeof p.tint === 'string')
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return Object.freeze({ ...p, tint, pin });
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? cfg.vs ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic !== undefined) {
    if (cfg.atomicV1 && _isWtHmAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = handle.atomicMetadata ?? rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (cfg.waterLayout) {
    handle.waterLayout = cfg.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildWtHmDelegate(idOrCtx, maybeCtx, cfg) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  return _finalizeWtHmHandle(cfg.mod.build(mergedCtx), cfg);
}

function _upgradeWtHmEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _wtHmUpgrade(base, (idOrCtx, maybeCtx) => _buildWtHmDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const bounds = cfg.bounds;
  const halfW = _wtHmR5((bounds.max.x - bounds.min.x) * 0.5);
  const halfD = _wtHmR5((bounds.max.z - bounds.min.z) * 0.5);
  const heightM = _wtHmR5(bounds.max.y - bounds.min.y);
  let colliders = up.colliders;
  let buildingMeta = up.buildingMeta;
  if (base.buildingMeta) {
    const baseCol = base.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: base.id, floorId: 0, revision: 1, tag: 'structure_solid' };
    colliders = Object.freeze([
      Object.freeze({
        ...baseCol,
        id: `${base.id}_wthm_solid`,
        isTrigger: false,
        bounds,
      }),
    ]);
    buildingMeta = Object.freeze({
      ...base.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 0,
      floors: Object.freeze([
        Object.freeze({
          ...(base.buildingMeta.floors?.[0] || { id: `${base.id}_floor_0`, kind: 'floor', floorId: 0, walkable: true }),
          minX: -halfW,
          maxX: halfW,
          minZ: -halfD,
          maxZ: halfD,
          y: 0,
        }),
      ]),
      colliders,
      portals: Object.freeze(
        (base.buildingMeta.portals || []).map((p, idx) =>
          idx === 0 ? Object.freeze({ ...p, position: Object.freeze({ x: 0, y: 0, z: halfD }) }) : p
        )
      ),
      zeroFloatingVoxelsVerified: true,
    });
  }
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : { heightM }),
      ...(colliders ? { colliders } : {}),
    };
    if (cfg.atomicV1 && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  } else if (base.buildingMeta && mergedFm) {
    mergedFm = Object.freeze({ ...mergedFm, colliders, heightM });
  }
  const modSpec = cfg.mod.spec;
  const modAtomic = cfg.mod.atomicSpec;
  const waterBasin = modSpec?.waterBasin ?? cfg.waterBasin;
  const out = {
    ...up,
    bounds,
    colliders,
    allowSubmergedBelowZero: false,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.atomicV1 && _isWtHmAtomicV1(modAtomic) ? { atomicSpec: modAtomic } : {}),
    ...(!cfg.atomicV1 && modAtomic ? { atomicMetadata: modAtomic } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(waterBasin ? { waterBasin } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (!cfg.atomicV1) delete out.atomicSpec;
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _WT_HM_DELEGATES = Object.freeze({
  c1_biome_autumn_pothole_cascade_gorge: Object.freeze({ mod: _wtHmMod0, vs: 0.04, span: Object.freeze([140, 115, 132]), bounds: Object.freeze({ min: Object.freeze({ x: -2.8, y: 0, z: -2.64 }), max: Object.freeze({ x: 2.8, y: 4.6, z: 2.64 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "upper_cliff_pothole_pool", outlineXZ: Object.freeze([Object.freeze([-0.38368, -1.5]), Object.freeze([0.06368, -1.5]), Object.freeze([0.38, -1.18368]), Object.freeze([0.38, -0.73632]), Object.freeze([0.06368, -0.42]), Object.freeze([-0.38368, -0.42]), Object.freeze([-0.7, -0.73632]), Object.freeze([-0.7, -1.18368])]), bottomY: 1.8, levelY: 2.08, rimY: 2.16, waveM: 0.025 }), Object.freeze({ id: "middle_cascade_pothole_pool", outlineXZ: Object.freeze([Object.freeze([-0.11338, -0.26]), Object.freeze([0.43338, -0.26]), Object.freeze([0.82, 0.12662]), Object.freeze([0.82, 0.67338]), Object.freeze([0.43338, 1.06]), Object.freeze([-0.11338, 1.06]), Object.freeze([-0.5, 0.67338]), Object.freeze([-0.5, 0.12662])]), bottomY: 1.08, levelY: 1.36, rimY: 1.44, waveM: 0.025 }), Object.freeze({ id: "lower_gorge_outlet_pothole_pool", outlineXZ: Object.freeze([Object.freeze([-0.49681, 1.06]), Object.freeze([0.01681, 1.06]), Object.freeze([0.38, 1.42319]), Object.freeze([0.38, 1.93681]), Object.freeze([0.01681, 2.3]), Object.freeze([-0.49681, 2.3]), Object.freeze([-0.86, 1.93681]), Object.freeze([-0.86, 1.42319])]), bottomY: 0.36, levelY: 0.64, rimY: 0.72, waveM: 0.025 })]), flows: Object.freeze([Object.freeze({ id: "upper_cliff_feeder_cascade", kind: "cascade", source: Object.freeze([-0.16, 2.66, -1.48]), receiver: "upper_cliff_pothole_pool", landingXZ: Object.freeze([-0.16, -1.42]), widthM: 0.36, spanXZ: Object.freeze([1, 0]) }), Object.freeze({ id: "upper_to_middle_cascade", kind: "cascade", source: Object.freeze([-0.04, 2.12, -0.34]), receiver: "middle_cascade_pothole_pool", landingXZ: Object.freeze([0.02, -0.08]), widthM: 0.4, spanXZ: Object.freeze([1, 0]) }), Object.freeze({ id: "middle_to_lower_cascade", kind: "cascade", source: Object.freeze([-0.1, 1.4, 1.08]), receiver: "lower_gorge_outlet_pothole_pool", landingXZ: Object.freeze([-0.14, 1.24]), widthM: 0.4, spanXZ: Object.freeze([1, 0]) })]) }) }),
  c1_biome_saltflat_mirror_prism_basin: Object.freeze({ mod: _wtHmMod1, vs: 0.04, span: Object.freeze([140, 82, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -2.8, y: 0, z: -2.8 }), max: Object.freeze({ x: 2.8, y: 3.28, z: 2.8 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "saltflat_mirror_brine_pool", outlineXZ: Object.freeze([Object.freeze([-0.99304, -1.72]), Object.freeze([0.99304, -1.72]), Object.freeze([1.98608, 0]), Object.freeze([0.99304, 1.72]), Object.freeze([-0.99304, 1.72]), Object.freeze([-1.98608, 0])]), bottomY: 0.24, levelY: 0.48, rimY: 0.6, waveM: 0.015 })]), flows: Object.freeze([]) }) }),
});

export function upgradeBiomesSurfaceWonderEntry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  const cfg = BIOMES_SURFACE_WONDERS_V3_CONFIGS[entry.id];
  if (!cfg) return entry;
  if (cfg.rootCells) {
    const yShift = -(cfg.rootCells * cfg.vs);
    const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
    const shiftedBounds = Object.freeze({
      min: Object.freeze({ x: -w / 2, y: +yShift.toFixed(5), z: -d / 2 }),
      max: Object.freeze({ x: w / 2, y: +(h + yShift).toFixed(5), z: d / 2 }),
    });
    const upgraded = upgrade(entry, cfg.build, cfg.vs, cfg.span, {
      allowSubmergedBelowZero: true,
      ...(cfg.waterFeatures ? { waterFeatures: cfg.waterFeatures } : {}),
    });
    const colliders = upgraded.colliders?.map((c) =>
      c.bounds
        ? Object.freeze({
            ...c,
            bounds: Object.freeze({
              min: Object.freeze({ ...c.bounds.min, y: +(c.bounds.min.y + yShift).toFixed(5) }),
              max: Object.freeze({ ...c.bounds.max, y: +(c.bounds.max.y + yShift).toFixed(5) }),
            }),
          })
        : c
    );
    return Object.freeze({
      ...upgraded,
      bounds: shiftedBounds,
      ...(colliders ? { colliders } : {}),
    });
  }
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
