/**
 * @file src/content/packs/flora/forest_species_and_groves/flr_eco_ancient_silver_birch_clump.js
 * Signature ecological tree species (`flr_eco_ancient_silver_birch_clump`):
 * Multi-stem papery white-bark silver birch cluster (~5.8m x 5.4m x 8.6m tall)
 * with horizontal dark-bark lenticel stripes, forked ascending limbs, airy sunlit
 * golden-green layered leaf sprays with pendant streamers, and a mossy fern-tuft root mound.
 * Zero Three.js imports, zero non-canonical materials, grounded cleanly at y = 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'flr_eco_ancient_silver_birch_clump';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.0625; // 16 voxels = 1.0 m
const DIM_X = 112;
const DIM_Y = 148;
const DIM_Z = 104;
const CX = 56;
const CZ = 52;

const CANONICAL_MATS = ['timber', 'endgrain', 'foliage', 'soil', 'sand', 'stone'];

// Papery silver-birch bark palette (sunlit ivory to cool shaded parchment)
const BIRCH_WHITE = [
  0xf5f1e8,
  0xede7d9,
  0xe2dbca,
  0xd6cebc,
  0xc9c0ae,
];
const BIRCH_PEEL = [0xc9a980, 0xb8966d, 0xd8bd96];
const BIRCH_DARK = [0x23201e, 0x332e2a, 0x453e38, 0x595149];
const TWIG_TONES = [0x3d3228, 0x4c3f32, 0x5c4c3d, 0x2f261e];
const ENDGRAIN_TONES = [0xc7ad89, 0xb39772, 0x9c815d];

// 16-tone sunlit golden-green birch foliage palette
const FOLIAGE_TONES = [
  0x28431e, // 0 deep canopy underside
  0x315223, // 1 cool interior leaf shadow
  0x3c6228, // 2 shaded inner birch green
  0x48722d, // 3 rich forest mid-green
  0x558333, // 4 fresh spring birch green
  0x639439, // 5 lively sunlit green
  0x72a43f, // 6 bright yellow-green
  0x82b346, // 7 warm chartreuse birch
  0x93be4c, // 8 sunlit lime-gold
  0xa4c852, // 9 golden-green spray
  0xb5cf56, // 10 luminous gold-green
  0xc6d358, // 11 peak yellow-gold tip
  0xd5ce54, // 12 autumn-kissed birch gold
  0xdfc04b, // 13 warm amber-gold edge
  0x597332, // 14 soft olive moss accent
  0x7aa03f, // 15 bright sunlit fern frond
];

const SOIL_TONES = [0x3f3122, 0x4d3c2a, 0x5c4833, 0x6b553d];
const SAND_TONES = [0xa8926a, 0x96805b, 0xb8a378, 0x87724f];
const STONE_TONES = [0x5e625c, 0x71756d, 0x84887f, 0x979b91];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 23) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCatmullRom(pts, t) {
  const n = pts.length - 1;
  const s = clamp(t * n, 0, n - 0.0001);
  const i = Math.floor(s);
  const f = s - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n, i + 1)];
  const p3 = pts[Math.min(n, i + 2)];
  const f2 = f * f;
  const f3 = f2 * f;
  return [0, 1, 2].map((k) =>
    0.5 * (
      2 * p1[k] +
      (-p0[k] + p2[k]) * f +
      (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f2 +
      (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f3
    )
  );
}

// Polar horizontal lenticel stripe shader for papery white silver birch bark
function birchBarkColor(x, y, z, cx, cz, seed, hMax) {
  const relY = y;
  const theta = Math.atan2(z - cz, x - cx);
  const diamondNoise = Math.sin(theta * 5.0 + y * 0.42 + seed) * Math.cos(theta * 3.0 - y * 0.35);
  const basalHeight = 10 + hash2(Math.round(theta * 3), seed, 11) * 6;

  if (relY < basalHeight && hMax > 72) {
    if (diamondNoise < 0.25 || relY < 6) {
      return BIRCH_DARK[relY < 4 || diamondNoise < -0.25 ? 0 : 1];
    }
    return BIRCH_DARK[2];
  }
  if (relY < 5 && hash3(x, y, z, seed + 7) > 0.35) {
    return BIRCH_DARK[1];
  }

  const row = Math.floor(y * 0.5);
  const rowGate = hash2(row, seed, 97);
  const arcWave = Math.sin(theta * 2.1 + row * 1.9 + seed * 0.7);
  const isThinStripe = y % 5 === (seed % 5) && rowGate > 0.34 && arcWave > -0.15;
  const isBroadBand = (y % 9 === (seed % 7) || y % 9 === ((seed + 1) % 7)) && rowGate > 0.62 && arcWave > 0.28;
  const isKnot = Math.abs(Math.sin(theta * 1.5 + seed)) > 0.94 && y % 14 >= 6 && y % 14 <= 8 && hash2(row, seed + 19, 31) > 0.52;

  if (isKnot) {
    return hash3(x, y, z, seed + 53) > 0.45 ? BIRCH_DARK[0] : BIRCH_DARK[2];
  }
  if (isBroadBand) {
    return arcWave > 0.55 ? BIRCH_DARK[0] : BIRCH_DARK[1];
  }
  if (isThinStripe) {
    return BIRCH_DARK[rowGate > 0.68 ? 1 : 2];
  }
  if (y % 9 === ((seed + 2) % 7) && rowGate > 0.74 && arcWave > 0.45) {
    return BIRCH_PEEL[Math.floor(hash3(x, y, z, seed + 71) * BIRCH_PEEL.length)];
  }

  const heightBoost = clamp(relY / Math.max(1, hMax), 0, 1) * 0.32;
  const sunSide = ((x - cx) * 0.45 + (z - cz) * 0.35) > 0 ? 0.14 : -0.10;
  const sheetPatch = hash2(Math.floor((x + z) * 0.5), Math.floor(y * 0.25), seed + 13) * 0.22;
  const idx = clamp(Math.floor((0.68 - heightBoost - sunSide + sheetPatch) * BIRCH_WHITE.length), 0, BIRCH_WHITE.length - 1);
  return BIRCH_WHITE[idx];
}

function birchLeafColor(x, y, z, ny, distNorm, sunBias) {
  const clump = hash3(Math.floor(x / 3), Math.floor(y / 2), Math.floor(z / 3), 401);
  const micro = hash3(x, y, z, 503);
  if (ny < -0.35 && micro > 0.68) return FOLIAGE_TONES[14];
  const heightNorm = clamp((y - 42) / 94, 0, 1);
  const score = clamp(
    0.26 + ny * 0.26 + sunBias * 0.20 + heightNorm * 0.24 + distNorm * 0.14 + (clump - 0.5) * 0.22 + (micro - 0.5) * 0.06,
    0,
    0.999
  );
  return FOLIAGE_TONES[Math.min(13, Math.floor(score * 14))];
}

function bridgeLine(g, p0, p1, colorFn, matKey) {
  let x = Math.round(p0[0]);
  let y = Math.round(p0[1]);
  let z = Math.round(p0[2]);
  const tx = Math.round(p1[0]);
  const ty = Math.round(p1[1]);
  const tz = Math.round(p1[2]);
  if (g.inBounds(x, y, z)) g.set(x, y, z, colorFn(x, y, z), matKey);
  while (x !== tx || y !== ty || z !== tz) {
    const dx = Math.abs(tx - x);
    const dy = Math.abs(ty - y);
    const dz = Math.abs(tz - z);
    if (dx >= dy && dx >= dz) x += Math.sign(tx - x);
    else if (dy >= dz) y += Math.sign(ty - y);
    else z += Math.sign(tz - z);
    if (g.inBounds(x, y, z)) g.set(x, y, z, colorFn(x, y, z), matKey);
  }
}

function drawSplineLimb(g, pts, r0, r1, colorFn, matKey = 'timber', steps = 36) {
  const samples = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = evalCatmullRom(pts, t);
    const r = r0 + (r1 - r0) * Math.pow(t, 0.92);
    samples.push([p[0], p[1], p[2], r, t]);
  }
  for (let i = 0; i < samples.length; i += 1) {
    const [cx, cy, cz, r, t] = samples[i];
    if (r <= 0.62) {
      const ix = Math.round(cx);
      const iy = Math.round(cy);
      const iz = Math.round(cz);
      if (g.inBounds(ix, iy, iz)) g.set(ix, iy, iz, colorFn(ix, iy, iz, cx, cz, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let dy = -ir; dy <= ir; dy += 1) {
        for (let dz = -ir; dz <= ir; dz += 1) {
          for (let dx = -ir; dx <= ir; dx += 1) {
            if (dx * dx + dy * dy + dz * dz <= r * r + 0.25) {
              const ix = Math.round(cx + dx);
              const iy = Math.round(cy + dy);
              const iz = Math.round(cz + dz);
              if (g.inBounds(ix, iy, iz) && iy >= 0) {
                g.set(ix, iy, iz, colorFn(ix, iy, iz, cx, cz, t), matKey);
              }
            }
          }
        }
      }
    }
    if (i > 0) {
      const prev = samples[i - 1];
      bridgeLine(g, prev, [cx, cy, cz], (x, y, z) => colorFn(x, y, z, cx, cz, t), matKey);
    }
  }
  return samples;
}

// Airy domed-yet-layered birch foliage spray with drooping edge tassels (never flat pancakes!)
function addPlumedBirchSpray(g, anchor, rx, ry, rz, seed) {
  const cx = Math.round(anchor[0]);
  const cy = Math.round(anchor[1]);
  const cz = Math.round(anchor[2]);
  const subOffsets = [
    [0, Math.round(ry * 0.25), 0, 0.78, 0.90, 0.78],
    [Math.round(rx * 0.42), -1, Math.round(rz * 0.28), 0.62, 0.75, 0.62],
    [-Math.round(rx * 0.40), -1, -Math.round(rz * 0.26), 0.60, 0.72, 0.60],
  ];

  // Solid 6-connected collar directly on branch tip
  for (let ox = -1; ox <= 1; ox += 1) {
    for (let oz = -1; oz <= 1; oz += 1) {
      if (Math.abs(ox) + Math.abs(oz) <= 1 && g.inBounds(cx + ox, cy, cz + oz)) {
        g.set(cx + ox, cy, cz + oz, birchLeafColor(cx + ox, cy, cz + oz, 0.1, 0.2, 0.1), 'foliage');
      }
    }
  }

  for (let si = 0; si < subOffsets.length; si += 1) {
    const [ox, oy, oz, sxMul, syMul, szMul] = subOffsets[si];
    const scx = cx + ox;
    const scy = cy + oy;
    const scz = cz + oz;
    const srx = Math.max(3.0, rx * sxMul);
    const sry = Math.max(2.6, ry * syMul);
    const srz = Math.max(3.0, rz * szMul);
    const maxR = Math.ceil(Math.max(srx, srz) + 2);
    const maxY = Math.ceil(sry + 2);

    // Bridge sub-lobe center cleanly to main anchor
    bridgeLine(g, [cx, cy, cz], [scx, scy, scz], (x, y, z) => birchLeafColor(x, y, z, 0, 0.3, 0), 'foliage');

    for (let dy = -maxY; dy <= maxY; dy += 1) {
      const ny = dy / Math.max(1, sry);
      for (let dz = -maxR; dz <= maxR; dz += 1) {
        for (let dx = -maxR; dx <= maxR; dx += 1) {
          const ang = Math.atan2(dz, dx);
          const lobe = 1.0 + Math.sin(ang * 3 + seed + si) * 0.22 + Math.cos(ang * 5 - seed * 0.6) * 0.12;
          const nx = dx / Math.max(1, srx * lobe);
          const nz = dz / Math.max(1, srz * lobe);
          // Arch downward slightly toward perimeter like graceful Betula branches
          const droop = (nx * nx + nz * nz) * 1.4;
          const d2 = nx * nx + ny * ny + nz * nz;
          if (d2 <= 0.94 + Math.sin((scx + dx) * 0.55 + (scz + dz) * 0.5 + seed) * 0.12) {
            const x = scx + dx;
            const y = Math.round(scy + dy - droop);
            const z = scz + dz;
            if (!g.inBounds(x, y, z) || y < 22) continue;
            const radial = Math.hypot(nx, nz);
            if (radial > 0.72 && hash3(x, y, z, seed + si * 19 + 41) > 0.74) continue;
            if (g.isSolid(x, y, z) && d2 > 0.38) continue;
            const sunBias = (dx * 0.52 + dz * 0.36) / Math.max(1, maxR);
            g.set(x, y, z, birchLeafColor(x, y, z, ny, clamp(radial, 0, 1), sunBias), 'foliage');
          }
        }
      }
    }
  }

  // Graceful vertical drooping leaflet tassels hanging straight from outer perimeter
  const tasselCount = 5;
  for (let t = 0; t < tasselCount; t += 1) {
    const a = (t / tasselCount) * Math.PI * 2 + seed * 0.7;
    const tx = clamp(Math.round(cx + Math.cos(a) * rx * 0.62), 3, DIM_X - 4);
    const tz = clamp(Math.round(cz + Math.sin(a) * rz * 0.62), 3, DIM_Z - 4);
    const drop = 5 + Math.floor(hash2(t, seed, 91) * 7);
    let topY = cy + 1;
    while (topY > cy - 4 && !g.isSolid(tx, topY, tz)) topY -= 1;
    if (!g.isSolid(tx, topY, tz)) {
      bridgeLine(g, [cx, cy, cz], [tx, cy, tz], () => FOLIAGE_TONES[6], 'foliage');
      topY = cy;
    }
    for (let k = 1; k <= drop; k += 1) {
      const yy = topY - k;
      if (yy < 20) break;
      const frac = k / drop;
      g.set(tx, yy, tz, birchLeafColor(tx, yy, tz, -0.25 - frac * 0.3, 0.78, Math.cos(a) * 0.3), 'foliage');
    }
  }
}

function addPendantBirchStreamer(g, start, outX, outZ, dropLen, seed) {
  const [sx, sy, sz] = start.map(Math.round);
  const mx = clamp(Math.round(sx + outX * 0.55), 3, DIM_X - 4);
  const my = sy + 1;
  const mz = clamp(Math.round(sz + outZ * 0.55), 3, DIM_Z - 4);
  const ex = clamp(Math.round(sx + outX), 3, DIM_X - 4);
  const ey = Math.max(24, sy - dropLen);
  const ez = clamp(Math.round(sz + outZ), 3, DIM_Z - 4);

  const twigColor = (x, y, z) => TWIG_TONES[Math.floor(hash3(x, y, z, seed + 3) * TWIG_TONES.length)];
  bridgeLine(g, [sx, sy, sz], [mx, my, mz], twigColor, 'timber');
  bridgeLine(g, [mx, my, mz], [ex, Math.round(sy - dropLen * 0.38), ez], twigColor, 'timber');

  const startY = Math.round(sy - dropLen * 0.38);
  const span = Math.max(2, startY - ey);
  for (let i = 0; i <= span; i += 1) {
    const t = i / span;
    const ny = startY - i;
    const col = birchLeafColor(ex, ny, ez, 0.20 - t * 0.48, 0.72, 0.15);
    g.set(ex, ny, ez, col, 'foliage');
    if (i % 2 === 1 && t < 0.78) {
      const ox = ((i + seed) & 1) ? 1 : -1;
      if (g.inBounds(ex + ox, ny, ez) && !g.isSolid(ex + ox, ny, ez)) {
        g.set(ex + ox, ny, ez, birchLeafColor(ex + ox, ny, ez, 0.12 - t * 0.3, 0.82, ox * 0.3), 'foliage');
      }
    }
  }
}

// Taller prominent arching woodland fern clump
function addFernTuft(g, fx, fz, frondCount, frondLen, seed) {
  let baseY = 12;
  while (baseY > 0 && !g.isSolid(fx, baseY - 1, fz)) baseY -= 1;
  for (let y = Math.max(0, baseY - 1); y <= baseY; y += 1) {
    if (g.inBounds(fx, y, fz)) g.set(fx, y, fz, FOLIAGE_TONES[2], 'foliage');
  }
  for (let f = 0; f < frondCount; f += 1) {
    const ang = (f / frondCount) * Math.PI * 2 + seed * 0.55 + (hash2(f, seed, 71) - 0.5) * 0.32;
    const len = frondLen * (0.82 + hash2(f, seed, 83) * 0.32);
    const p0 = [fx, baseY, fz];
    const p1 = [fx + Math.cos(ang) * len * 0.42, baseY + len * 0.82, fz + Math.sin(ang) * len * 0.42];
    const p2 = [fx + Math.cos(ang) * len * 0.88, baseY + len * 0.70, fz + Math.sin(ang) * len * 0.88];
    const p3 = [fx + Math.cos(ang) * len * 1.18, Math.max(1, baseY + len * 0.22), fz + Math.sin(ang) * len * 1.18];
    const samples = drawSplineLimb(
      g,
      [p0, p1, p2, p3],
      0.58,
      0.38,
      (x, y, z, _cx, _cz, t) => FOLIAGE_TONES[t > 0.55 ? 15 : 5 + Math.floor(t * 4)],
      'foliage',
      Math.max(10, Math.round(len * 2))
    );
    const px = -Math.sin(ang);
    const pz = Math.cos(ang);
    for (let i = 3; i < samples.length - 1; i += 2) {
      const [sx, sy, sz, , t] = samples[i];
      const w = t > 0.18 && t < 0.76 ? 1.65 : 1.0;
      for (const side of [-1, 1]) {
        const lx = Math.round(sx + px * side * w);
        const lz = Math.round(sz + pz * side * w);
        const ly = Math.round(sy);
        if (g.inBounds(lx, ly, lz)) {
          bridgeLine(g, [sx, sy, sz], [lx, ly, lz], () => FOLIAGE_TONES[t > 0.45 ? 15 : 6], 'foliage');
        }
      }
    }
  }
}

function buildRootMound(g) {
  for (let z = 12; z < DIM_Z - 12; z += 1) {
    for (let x = 12; x < DIM_X - 12; x += 1) {
      const nx = (x - CX) / 31;
      const nz = (z - CZ) / 29;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.6) * 0.12 + Math.cos(ang * 5 - 0.9) * 0.08;
      const r2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (r2 > 0.98) continue;
      const edge = clamp(1 - r2 / 0.98, 0, 1);
      const bump = Math.sin(x * 0.25) * Math.cos(z * 0.23) * 0.7;
      const h = Math.max(0, Math.round(edge * 4.8 + bump * edge));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const n = hash3(x, y, z, 37);
          if (n > 0.76) {
            g.set(x, y, z, FOLIAGE_TONES[n > 0.89 ? 11 : 14], 'foliage');
          } else if (n > 0.56) {
            g.set(x, y, z, SAND_TONES[Math.floor(n * 19) % SAND_TONES.length], 'sand');
          } else if (n > 0.30) {
            g.set(x, y, z, FOLIAGE_TONES[n > 0.45 ? 3 : 2], 'foliage');
          } else {
            g.set(x, y, z, SOIL_TONES[Math.floor(n * 23) % SOIL_TONES.length], 'soil');
          }
        } else {
          g.set(x, y, z, SOIL_TONES[Math.floor(hash3(x, y, z, 67) * SOIL_TONES.length)], 'soil');
        }
      }
    }
  }

  const stones = [
    [CX - 14, 2, CZ - 10, 3.8, 2.4, 3.2],
    [CX + 15, 2, CZ + 10, 3.4, 2.2, 2.8],
    [CX - 7, 2, CZ + 16, 3.0, 1.9, 2.5],
    [CX + 12, 2, CZ - 13, 2.8, 1.8, 2.4],
  ];
  for (let s = 0; s < stones.length; s += 1) {
    const [rx, ry, rz, sx, sy, sz] = stones[s];
    for (let dy = -Math.ceil(sy); dy <= Math.ceil(sy); dy += 1) {
      for (let dz = -Math.ceil(sz); dz <= Math.ceil(sz); dz += 1) {
        for (let dx = -Math.ceil(sx); dx <= Math.ceil(sx); dx += 1) {
          const d = (dx / sx) ** 2 + (dy / sy) ** 2 + (dz / sz) ** 2;
          const j = (hash3(rx + dx, ry + dy, rz + dz, 311 + s) - 0.5) * 0.22;
          if (d + j <= 1.0) {
            const x = Math.round(rx + dx);
            const y = Math.max(0, Math.round(ry + dy));
            const z = Math.round(rz + dz);
            if (!g.inBounds(x, y, z)) continue;
            if (dy > sy * 0.45 && hash3(x, y, z, 377) > 0.45) {
              g.set(x, y, z, FOLIAGE_TONES[dy > sy * 0.7 ? 14 : 3], 'foliage');
            } else {
              const ti = clamp(Math.floor(((dy + sy) / (sy * 2)) * STONE_TONES.length), 0, STONE_TONES.length - 1);
              g.set(x, y, z, STONE_TONES[ti], 'stone');
            }
          }
        }
      }
    }
  }
}

function buildBirchStem(g, cfg) {
  const { pts, r0, r1, seed, branches, topSpray } = cfg;
  const hMax = pts[pts.length - 1][1];
  const base = pts[0];

  const rootCount = r0 >= 2.3 ? 5 : 4;
  for (let i = 0; i < rootCount; i += 1) {
    const ang = (i / rootCount) * Math.PI * 2 + seed * 0.37;
    const reach = r0 * 3.0 + (i % 2) * 2.4;
    const rootPts = [
      [base[0], 9, base[2]],
      [base[0] + Math.cos(ang) * r0 * 1.4, 5, base[2] + Math.sin(ang) * r0 * 1.4],
      [base[0] + Math.cos(ang) * reach * 0.72, 2.5, base[2] + Math.sin(ang) * reach * 0.72],
      [base[0] + Math.cos(ang) * reach, 0, base[2] + Math.sin(ang) * reach],
    ];
    drawSplineLimb(
      g,
      rootPts,
      Math.max(1.2, r0 * 0.62),
      0.85,
      (x, y, z, cx, cz) => birchBarkColor(x, y, z, cx, cz, seed + i * 3, hMax),
      'timber',
      20
    );
  }

  const trunkSamples = drawSplineLimb(
    g,
    pts,
    r0,
    r1,
    (x, y, z, cx, cz) => birchBarkColor(x, y, z, cx, cz, seed, hMax),
    'timber',
    Math.max(48, Math.round(hMax * 0.9))
  );

  const stubSample = trunkSamples[Math.floor(trunkSamples.length * 0.34)];
  const stubAng = seed * 1.3;
  const stubTip = [
    Math.round(stubSample[0] + Math.cos(stubAng) * (r0 + 2.2)),
    Math.round(stubSample[1] + 1.5),
    Math.round(stubSample[2] + Math.sin(stubAng) * (r0 + 2.2)),
  ];
  bridgeLine(g, stubSample, stubTip, () => BIRCH_DARK[1], 'timber');
  if (g.inBounds(stubTip[0], stubTip[1], stubTip[2])) {
    g.set(stubTip[0], stubTip[1], stubTip[2], ENDGRAIN_TONES[0], 'endgrain');
  }

  const twigFn = (x, y, z) => TWIG_TONES[Math.floor(hash3(x, y, z, seed + 17) * TWIG_TONES.length)];
  for (let i = 0; i < branches.length; i += 1) {
    const br = branches[i];
    const si = clamp(Math.round(br.t * (trunkSamples.length - 1)), 4, trunkSamples.length - 1);
    const anchor = trunkSamples[si];
    const bPts = [
      [anchor[0], anchor[1], anchor[2]],
      [anchor[0] + br.dx * 0.45, anchor[1] + br.dy * 0.65 + 1.8, anchor[2] + br.dz * 0.45],
      [anchor[0] + br.dx * 0.80, anchor[1] + br.dy * 0.96 + 0.8, anchor[2] + br.dz * 0.80],
      [anchor[0] + br.dx, anchor[1] + br.dy, anchor[2] + br.dz],
    ];
    const limbSamples = drawSplineLimb(
      g,
      bPts,
      br.r0 ?? 1.25,
      br.r1 ?? 0.55,
      (x, y, z, cx, cz, t) => (t < 0.42 ? birchBarkColor(x, y, z, cx, cz, seed + i * 7, hMax) : twigFn(x, y, z)),
      'timber',
      22
    );

    if (br.fork) {
      const fStart = limbSamples[Math.floor(limbSamples.length * (br.fork.at ?? 0.52))];
      const fPts = [
        [fStart[0], fStart[1], fStart[2]],
        [fStart[0] + br.fork.dx * 0.55, fStart[1] + br.fork.dy * 0.75, fStart[2] + br.fork.dz * 0.55],
        [fStart[0] + br.fork.dx, fStart[1] + br.fork.dy, fStart[2] + br.fork.dz],
      ];
      drawSplineLimb(g, fPts, 0.8, 0.48, twigFn, 'timber', 14);
      addPlumedBirchSpray(g, fPts[2], br.fork.rx, br.fork.ry, br.fork.rz, seed + i * 43 + 9);
      if (br.fork.drop) {
        addPendantBirchStreamer(g, fPts[2], br.fork.dx * 0.16, br.fork.dz * 0.16, br.fork.drop, seed + i * 67 + 5);
      }
    }

    const midPt = limbSamples[Math.floor(limbSamples.length * 0.66)];
    addPlumedBirchSpray(g, [midPt[0], midPt[1] + 2, midPt[2]], br.rx * 0.74, br.ry * 0.82, br.rz * 0.74, seed + i * 29 + 3);
    addPlumedBirchSpray(g, bPts[3], br.rx, br.ry, br.rz, seed + i * 29);

    if (br.drops) {
      for (let d = 0; d < br.drops.length; d += 1) {
        const dr = br.drops[d];
        const ds = dr.atMid ? midPt : bPts[3];
        addPendantBirchStreamer(g, ds, dr.ox, dr.oz, dr.len, seed + i * 53 + d * 17);
      }
    }
  }

  const apex = trunkSamples[trunkSamples.length - 1];
  addPlumedBirchSpray(g, [apex[0], apex[1] + 1, apex[2]], topSpray[0], topSpray[1], topSpray[2], seed + 211);
  if (topSpray[3]) {
    addPlumedBirchSpray(g, [apex[0] + topSpray[3][0], apex[1] - 4, apex[2] + topSpray[3][1]], topSpray[0] * 0.82, topSpray[1] * 0.82, topSpray[2] * 0.82, seed + 229);
  }
}

export function build(opts = {}) {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: CANONICAL_MATS,
  });

  buildRootMound(g);

  // Stem A: Hero ancient silver birch (~8.6m apex)
  buildBirchStem(g, {
    pts: [[CX - 4, 0, CZ - 3], [CX - 7, 36, CZ - 6], [CX - 10, 76, CZ - 9], [CX - 8, 110, CZ - 8], [CX - 9, 130, CZ - 10]],
    r0: 3.1,
    r1: 0.78,
    seed: 17,
    topSpray: [11.5, 5.4, 10.8, [5, 3]],
    branches: [
      {
        t: 0.42, dx: -22, dy: 16, dz: -15, r0: 1.45, r1: 0.55, rx: 10.8, ry: 5.0, rz: 9.8,
        fork: { at: 0.48, dx: -10, dy: 13, dz: -14, rx: 8.6, ry: 4.2, rz: 8.4, drop: 14 },
        drops: [{ ox: -4, oz: -3, len: 16 }, { atMid: true, ox: -3, oz: -3, len: 13 }],
      },
      {
        t: 0.52, dx: 20, dy: 15, dz: -19, r0: 1.35, r1: 0.55, rx: 10.2, ry: 4.8, rz: 9.5,
        fork: { at: 0.50, dx: 12, dy: 11, dz: 6, rx: 8.0, ry: 4.0, rz: 7.8, drop: 12 },
        drops: [{ ox: 4, oz: -3, len: 14 }],
      },
      {
        t: 0.63, dx: -19, dy: 17, dz: 17, r0: 1.25, r1: 0.55, rx: 10.5, ry: 5.0, rz: 9.8,
        fork: { at: 0.54, dx: -6, dy: 12, dz: -11, rx: 8.0, ry: 3.9, rz: 7.6 },
        drops: [{ ox: -3, oz: 4, len: 15 }],
      },
      {
        t: 0.74, dx: 16, dy: 14, dz: 14, r0: 1.1, r1: 0.5, rx: 9.8, ry: 4.6, rz: 9.0,
        drops: [{ ox: 3, oz: 3, len: 12 }],
      },
      {
        t: 0.86, dx: -11, dy: 12, dz: -10, r0: 0.9, r1: 0.48, rx: 9.0, ry: 4.4, rz: 8.6,
      },
    ],
  });

  // Stem B: Tall twin silver birch (~7.6m apex)
  buildBirchStem(g, {
    pts: [[CX + 5, 0, CZ - 2], [CX + 10, 32, CZ - 5], [CX + 15, 68, CZ - 7], [CX + 14, 98, CZ - 8], [CX + 17, 117, CZ - 6]],
    r0: 2.6,
    r1: 0.72,
    seed: 37,
    topSpray: [10.4, 5.0, 9.8, [-4, 2]],
    branches: [
      {
        t: 0.45, dx: 20, dy: 15, dz: -12, r0: 1.3, r1: 0.55, rx: 9.8, ry: 4.6, rz: 9.0,
        fork: { at: 0.48, dx: 10, dy: 11, dz: 13, rx: 8.0, ry: 3.8, rz: 7.6, drop: 13 },
        drops: [{ ox: 4, oz: -2, len: 14 }],
      },
      {
        t: 0.58, dx: 16, dy: 14, dz: 16, r0: 1.2, r1: 0.5, rx: 9.6, ry: 4.5, rz: 8.8,
        drops: [{ ox: 3, oz: 4, len: 13 }],
      },
      {
        t: 0.70, dx: -12, dy: 14, dz: -15, r0: 1.0, r1: 0.5, rx: 8.8, ry: 4.2, rz: 8.4,
        drops: [{ ox: -3, oz: -3, len: 11 }],
      },
      {
        t: 0.84, dx: 9, dy: 11, dz: -8, r0: 0.85, r1: 0.48, rx: 8.4, ry: 4.0, rz: 7.8,
      },
    ],
  });

  // Stem C: Mid-height graceful leaning stem (~6.6m apex), sweeping +Z for full footprint
  buildBirchStem(g, {
    pts: [[CX + 3, 0, CZ + 7], [CX + 7, 28, CZ + 13], [CX + 10, 60, CZ + 18], [CX + 12, 86, CZ + 22], [CX + 10, 102, CZ + 23]],
    r0: 2.25,
    r1: 0.65,
    seed: 61,
    topSpray: [9.5, 4.6, 9.2],
    branches: [
      {
        t: 0.46, dx: 16, dy: 14, dz: 13, r0: 1.15, r1: 0.5, rx: 9.2, ry: 4.4, rz: 8.6,
        drops: [{ ox: 3, oz: 4, len: 12 }],
      },
      {
        t: 0.64, dx: -14, dy: 13, dz: 15, r0: 1.0, r1: 0.48, rx: 8.8, ry: 4.2, rz: 8.2,
        drops: [{ ox: -3, oz: 3, len: 11 }],
      },
      {
        t: 0.82, dx: 8, dy: 10, dz: 10, r0: 0.8, r1: 0.46, rx: 8.2, ry: 3.9, rz: 7.8,
      },
    ],
  });

  // Stem D: Slender arching birch (~5.7m apex)
  buildBirchStem(g, {
    pts: [[CX - 8, 0, CZ + 6], [CX - 13, 24, CZ + 11], [CX - 16, 52, CZ + 15], [CX - 17, 74, CZ + 17], [CX - 19, 88, CZ + 16]],
    r0: 1.9,
    r1: 0.6,
    seed: 89,
    topSpray: [8.8, 4.3, 8.4],
    branches: [
      {
        t: 0.50, dx: -16, dy: 12, dz: 11, r0: 1.0, r1: 0.48, rx: 8.4, ry: 4.0, rz: 7.8,
        drops: [{ ox: -3, oz: 3, len: 11 }],
      },
      {
        t: 0.72, dx: 8, dy: 11, dz: 12, r0: 0.85, r1: 0.46, rx: 7.8, ry: 3.8, rz: 7.4,
      },
    ],
  });

  // Stem E: Young graceful outer sapling (~4.3m apex) bowing -X/-Z
  buildBirchStem(g, {
    pts: [[CX - 10, 0, CZ - 7], [CX - 17, 20, CZ - 12], [CX - 21, 42, CZ - 16], [CX - 24, 62, CZ - 19]],
    r0: 1.5,
    r1: 0.52,
    seed: 113,
    topSpray: [7.6, 3.8, 7.2],
    branches: [
      {
        t: 0.56, dx: -11, dy: 10, dz: -9, r0: 0.8, r1: 0.46, rx: 7.2, ry: 3.5, rz: 6.8,
        drops: [{ ox: -2, oz: -2, len: 9 }],
      },
    ],
  });

  // Prominent arching woodland ferns tucked cleanly around root mound
  addFernTuft(g, CX - 15, CZ + 12, 6, 10.5, 19);
  addFernTuft(g, CX + 15, CZ - 11, 6, 10.0, 29);
  addFernTuft(g, CX - 2, CZ + 19, 5, 9.2, 41);
  addFernTuft(g, CX + 18, CZ + 4, 5, 9.4, 53);
  addFernTuft(g, CX - 18, CZ - 2, 5, 8.8, 67);

  g.pruneFloatingVoxels({ policy: 'largest_component' });

  return finish(ITEM_ID, g, opts, {
    category: 'flora',
    subGroup: 'birch_sunlit_grove',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: ITEM_ID,
  name: 'Ancient Silver Birch Clump',
  nameZh: '古银桦多干疏林丛',
  category: 'flora',
  subGroup: 'birch_sunlit_grove',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
