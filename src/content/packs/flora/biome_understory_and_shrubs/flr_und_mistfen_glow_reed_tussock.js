/**
 * @file src/content/packs/flora/biome_understory_and_shrubs/flr_und_mistfen_glow_reed_tussock.js
 * Sub-biome understory ground cluster (`flr_und_mistfen_glow_reed_tussock`):
 * Damp fen-peat tussock (~2.4m x 2.2m x 2.3m) sprouting tall brown-plumed cattails,
 * slender arching olive sedges, broad ribbed marsh leaves, and softly luminous
 * pale-teal spore-lantern buds (for `mistfen_willow_mire`).
 * Zero Three.js imports, zero static water, zero non-canonical materials, grounded at y = 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'flr_und_mistfen_glow_reed_tussock';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.03125; // 32 voxels = 1.0 m
const DIM_X = 88;
const DIM_Y = 82;
const DIM_Z = 82;
const CX = 44;
const CZ = 41;

const CANONICAL_MATS = ['soil', 'sand', 'stone', 'timber', 'foliage', 'emissive_rune'];

const PEAT_TONES = [0x241d15, 0x2f261b, 0x3b3022, 0x473a29];
const SILT_SAND = [0x6e634c, 0x7d7158, 0x5f5541];
const COBBLE_STONE = [0x4b524d, 0x5a625c, 0x69726b, 0x788179];
const DRIFTWOOD = [0x3d3328, 0x4c4032, 0x5c4e3e];

// Velvety dark-chestnut cattail plumes & pale spikelets
const CATTAIL_PLUME = [0x3a2013, 0x4c2917, 0x5d331d, 0x6d3e24];
const CATTAIL_TIP = [0xa89268, 0xbc9f6c, 0x947e58];

// Layered swamp reed, olive sedge, marsh leaf & teal-bract palette
const REED_STALK = [0x2e4a23, 0x3a5b2b, 0x486d34, 0x577e3d];
const SEDGE_TONES = [0x385225, 0x47652c, 0x577834, 0x688b3d, 0x7a9d48, 0x8bae54];
const MARSH_LEAF = [0x1c3a21, 0x254b2a, 0x305e34, 0x3d723e, 0x4c8648];
const MOSS_CUSHION = [0x2a4522, 0x37582a, 0x456b33, 0x557e3d];
const CALYX_TEAL = [0x26544e, 0x336d65, 0x43877d];

// Softly luminous pale-teal spore-lantern buds (canonical 'emissive_rune')
const SPORE_GLOW = [0x3ec6b8, 0x66e5d5, 0x92f5e6, 0xbafaf0];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 13) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 29) {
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

function bridgeLine(g, p0, p1, sampleFn) {
  let x = Math.round(p0[0]);
  let y = Math.round(p0[1]);
  let z = Math.round(p0[2]);
  const tx = Math.round(p1[0]);
  const ty = Math.round(p1[1]);
  const tz = Math.round(p1[2]);
  const s0 = sampleFn(x, y, z);
  if (g.inBounds(x, y, z)) g.set(x, y, z, s0.color, s0.mat);
  while (x !== tx || y !== ty || z !== tz) {
    const dx = Math.abs(tx - x);
    const dy = Math.abs(ty - y);
    const dz = Math.abs(tz - z);
    if (dx >= dy && dx >= dz) x += Math.sign(tx - x);
    else if (dy >= dz) y += Math.sign(ty - y);
    else z += Math.sign(tz - z);
    if (g.inBounds(x, y, z)) {
      const s = sampleFn(x, y, z);
      g.set(x, y, z, s.color, s.mat);
    }
  }
}

function buildPeatTussock(g) {
  // Multi-lobe hummocky fen-peat mound (zero static water, solid y = 0..1 base)
  for (let z = 6; z < DIM_Z - 6; z += 1) {
    for (let x = 6; x < DIM_X - 6; x += 1) {
      const nx = (x - CX) / 31;
      const nz = (z - CZ) / 29;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 - 0.5) * 0.14 + Math.cos(ang * 4 + 0.9) * 0.09;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1.0 - d2 / 0.96, 0, 1);
      // Secondary raised tussock crowns inside the peat mat
      const humA = Math.exp(-((x - (CX - 7)) ** 2 + (z - (CZ - 5)) ** 2) / 110) * 5.2;
      const humB = Math.exp(-((x - (CX + 8)) ** 2 + (z - (CZ + 4)) ** 2) / 95) * 4.5;
      const humC = Math.exp(-((x - (CX - 2)) ** 2 + (z - (CZ + 9)) ** 2) / 80) * 3.4;
      const h = Math.max(0, Math.round(edge * 3.8 + humA + humB + humC + Math.sin(x * 0.24 + z * 0.19) * 0.5));

      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const flow = Math.sin(x * 0.15 - z * 0.13) * 0.4 + Math.cos(z * 0.21 + x * 0.08) * 0.32;
          const n = hash3(x, y, z, 193);
          if (h >= 5 || flow > 0.04) {
            const mi = clamp(Math.floor((0.22 + edge * 0.52 + (n - 0.5) * 0.2) * MOSS_CUSHION.length), 0, MOSS_CUSHION.length - 1);
            g.set(x, y, z, MOSS_CUSHION[mi], 'foliage');
          } else if (flow > -0.28) {
            g.set(x, y, z, SILT_SAND[Math.floor(n * SILT_SAND.length)], 'sand');
          } else {
            g.set(x, y, z, PEAT_TONES[Math.floor(n * PEAT_TONES.length)], 'soil');
          }
        } else {
          g.set(x, y, z, PEAT_TONES[Math.floor(hash3(x, y, z, 59) * PEAT_TONES.length)], 'soil');
        }
      }
    }
  }

  // Damp mossy fen cobbles tucked into outer peat margin
  const rocks = [
    [CX + 18, 2.5, CZ - 11, 5.4, 3.6, 4.6],
    [CX - 19, 2.2, CZ + 9, 4.6, 3.0, 3.9],
    [CX + 4, 2.2, CZ + 18, 4.0, 2.5, 3.3],
  ];
  for (let i = 0; i < rocks.length; i += 1) {
    const [rx, ry, rz, sx, sy, sz] = rocks[i];
    for (let dy = -Math.ceil(sy); dy <= Math.ceil(sy); dy += 1) {
      for (let dz = -Math.ceil(sz); dz <= Math.ceil(sz); dz += 1) {
        for (let dx = -Math.ceil(sx); dx <= Math.ceil(sx); dx += 1) {
          const d = (dx / sx) ** 2 + (dy / sy) ** 2 + (dz / sz) ** 2;
          const j = (hash3(rx + dx, ry + dy, rz + dz, 313 + i) - 0.5) * 0.22;
          if (d + j <= 1.0) {
            const vx = Math.round(rx + dx);
            const vy = Math.max(0, Math.round(ry + dy));
            const vz = Math.round(rz + dz);
            if (!g.inBounds(vx, vy, vz)) continue;
            if (dy > sy * 0.4 && hash3(vx, vy, vz, 331) > 0.35) {
              g.set(vx, vy, vz, MOSS_CUSHION[dy > sy * 0.65 ? 3 : 2], 'foliage');
            } else {
              const ti = clamp(Math.floor(((dy + sy) / (sy * 2)) * COBBLE_STONE.length), 0, COBBLE_STONE.length - 1);
              g.set(vx, vy, vz, COBBLE_STONE[ti], 'stone');
            }
          }
        }
      }
    }
  }

  // Half-buried weathered bog-driftwood rootlet curving across the peat edge
  const woodPts = [
    [CX - 22, 2.0, CZ - 10],
    [CX - 14, 5.2, CZ - 14],
    [CX - 4, 4.5, CZ - 16],
    [CX + 5, 2.0, CZ - 15],
  ];
  for (let i = 0; i <= 28; i += 1) {
    const t = i / 28;
    const p = evalCatmullRom(woodPts, t);
    const r = 1.9 - Math.abs(t - 0.4) * 1.1;
    const ir = Math.ceil(r);
    for (let ox = -ir; ox <= ir; ox += 1) {
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          if (ox * ox + oy * oy + oz * oz <= r * r + 0.25) {
            const vx = Math.round(p[0] + ox);
            const vy = Math.max(0, Math.round(p[1] + oy));
            const vz = Math.round(p[2] + oz);
            if (!g.inBounds(vx, vy, vz)) continue;
            const mossTop = oy > r * 0.48 && hash3(vx, vy, vz, 389) > 0.42;
            g.set(
              vx,
              vy,
              vz,
              mossTop ? MOSS_CUSHION[2] : DRIFTWOOD[Math.floor(hash3(vx, vy, vz, 397) * DRIFTWOOD.length)],
              mossTop ? 'foliage' : 'timber'
            );
          }
        }
      }
    }
  }
}

function surfaceY(g, x, z) {
  for (let y = 18; y >= 1; y -= 1) {
    if (g.isSolid(x, y, z)) return y;
  }
  return 2;
}

// Broad cupped heart/spade-shaped marsh leaf with raised central midrib
function addBroadMarshLeaf(g, ox, oz, ang, len, width, archH, seed) {
  const by = surfaceY(g, ox, oz);
  const p0 = [ox, Math.max(1, by - 1), oz];
  const p1 = [ox + Math.cos(ang) * len * 0.34, by + archH * 0.85, oz + Math.sin(ang) * len * 0.34];
  const p2 = [ox + Math.cos(ang) * len * 0.72, by + archH * 1.0, oz + Math.sin(ang) * len * 0.72];
  const p3 = [ox + Math.cos(ang) * len, by + archH * 0.56, oz + Math.sin(ang) * len];

  const px = -Math.sin(ang);
  const pz = Math.cos(ang);
  const steps = Math.max(18, Math.round(len * 1.4));
  let prevSpine = null;

  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const pt = evalCatmullRom([p0, p1, p2, p3], t);
    const colFn = () => ({ color: t < 0.4 ? MARSH_LEAF[1] : MARSH_LEAF[3], mat: 'foliage' });
    if (prevSpine) bridgeLine(g, prevSpine, pt, colFn);
    prevSpine = pt;

    // Blade begins after petiole stalk (t >= 0.28)
    if (t >= 0.28) {
      const bt = (t - 0.28) / 0.72;
      const env = Math.sin(Math.pow(bt, 0.62) * Math.PI);
      const halfW = width * env;
      for (const side of [-1, 1]) {
        const cupY = halfW * 0.24;
        const edge = [
          pt[0] + px * side * halfW,
          pt[1] + cupY,
          pt[2] + pz * side * halfW,
        ];
        bridgeLine(g, pt, edge, (x, y, z) => {
          const dist = Math.hypot(x - pt[0], z - pt[2]) / Math.max(1, halfW);
          const vein = (s % 4 === 0 && dist < 0.72) ? 0.14 : 0;
          const idx = clamp(Math.floor((0.22 + bt * 0.34 + dist * 0.38 + vein) * MARSH_LEAF.length), 0, MARSH_LEAF.length - 1);
          return { color: MARSH_LEAF[idx], mat: 'foliage' };
        });
      }
      // Subtle highlight along raised midrib
      g.set(Math.round(pt[0]), Math.round(pt[1] + 0.2), Math.round(pt[2]), MARSH_LEAF[bt > 0.5 ? 4 : 2], 'foliage');
    }
  }
  // Ground collar
  if (g.inBounds(ox, by, oz)) {
    g.set(ox, by, oz, MARSH_LEAF[0], 'foliage');
  }
}

// Graceful tall cattail reed with velvety cylindrical brown plume & slender pale spikelet
function addCattailReed(g, ox, oz, height, leanX, leanZ, plumeLen, seed) {
  const by = surfaceY(g, ox, oz);
  const p0 = [ox, Math.max(1, by - 1), oz];
  const p1 = [ox + leanX * 0.24, by + height * 0.36, oz + leanZ * 0.24];
  const p2 = [ox + leanX * 0.62, by + height * 0.72, oz + leanZ * 0.62];
  const p3 = [ox + leanX, by + height, oz + leanZ];

  const steps = Math.max(30, Math.round(height));
  const samples = [];
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const p = evalCatmullRom([p0, p1, p2, p3], t);
    samples.push([p[0], p[1], p[2], t]);
  }

  for (let s = 0; s < samples.length; s += 1) {
    const cur = samples[s];
    const t = cur[3];
    const stalkCol = () => ({
      color: REED_STALK[clamp(Math.floor(t * REED_STALK.length), 0, REED_STALK.length - 1)],
      mat: 'foliage',
    });
    if (s > 0) bridgeLine(g, samples[s - 1], cur, stalkCol);
    else g.set(cur[0], cur[1], cur[2], REED_STALK[0], 'foliage');

    // Slight basal thickening near root sheath
    if (t < 0.22) {
      g.set(Math.round(cur[0] + 1), Math.round(cur[1]), Math.round(cur[2]), REED_STALK[0], 'foliage');
    }

    // Velvety dark-brown cattail cigar plume between t = 0.68..0.91
    const pStart = 0.91 - plumeLen / height;
    if (t >= pStart && t <= 0.91) {
      const f = (t - pStart) / Math.max(0.01, 0.91 - pStart);
      const rad = f < 0.14 || f > 0.86 ? 1.15 : 1.55;
      const ir = Math.ceil(rad);
      for (let dx = -ir; dx <= ir; dx += 1) {
        for (let dz = -ir; dz <= ir; dz += 1) {
          if (dx * dx + dz * dz <= rad * rad + 0.15) {
            const vx = Math.round(cur[0] + dx);
            const vy = Math.round(cur[1]);
            const vz = Math.round(cur[2] + dz);
            if (!g.inBounds(vx, vy, vz)) continue;
            const sun = clamp((dx + dz) * 0.25 + 0.5 + (hash3(vx, vy, vz, seed) - 0.5) * 0.35, 0, 0.99);
            g.set(vx, vy, vz, CATTAIL_PLUME[Math.floor(sun * CATTAIL_PLUME.length)], 'timber');
          }
        }
      }
    } else if (t > 0.91) {
      // Pale dry terminal spikelet tip
      g.set(
        Math.round(cur[0]),
        Math.round(cur[1]),
        Math.round(cur[2]),
        CATTAIL_TIP[Math.floor(hash3(s, ox, oz, seed) * CATTAIL_TIP.length)],
        'sand'
      );
    }
  }

  // Two long narrow sword-blades clasping lower reed stalk
  for (let b = 0; b < 2; b += 1) {
    const ba = seed * 0.9 + b * 2.5;
    const bLen = 14 + b * 5;
    const bStart = samples[Math.floor(samples.length * (0.14 + b * 0.08))];
    const bp = [
      [bStart[0], bStart[1], bStart[2]],
      [bStart[0] + Math.cos(ba) * bLen * 0.38, bStart[1] + bLen * 0.92, bStart[2] + Math.sin(ba) * bLen * 0.38],
      [bStart[0] + Math.cos(ba) * bLen * 0.78, bStart[1] + bLen * 1.16, bStart[2] + Math.sin(ba) * bLen * 0.78],
      [bStart[0] + Math.cos(ba) * bLen * 1.18, bStart[1] + bLen * 0.72, bStart[2] + Math.sin(ba) * bLen * 1.18],
    ];
    let prev = bp[0];
    for (let k = 1; k <= 16; k += 1) {
      const f = k / 16;
      const cur = evalCatmullRom(bp, f);
      bridgeLine(g, prev, cur, () => ({
        color: SEDGE_TONES[clamp(Math.floor((0.2 + f * 0.72) * SEDGE_TONES.length), 0, SEDGE_TONES.length - 1)],
        mat: 'foliage',
      }));
      prev = cur;
    }
  }
}

// Slender arching olive sedge fountain blade
function addSedgeBlade(g, ox, oz, ang, len, rise, seed) {
  const by = surfaceY(g, ox, oz);
  const p0 = [ox, Math.max(1, by - 1), oz];
  const p1 = [ox + Math.cos(ang) * len * 0.25, by + rise * 0.78, oz + Math.sin(ang) * len * 0.25];
  const p2 = [ox + Math.cos(ang) * len * 0.68, by + rise * 0.98, oz + Math.sin(ang) * len * 0.68];
  const p3 = [ox + Math.cos(ang) * len * 1.16, Math.max(2, by + rise * 0.34), oz + Math.sin(ang) * len * 1.16];
  let prev = p0;
  for (let s = 1; s <= 18; s += 1) {
    const t = s / 18;
    const cur = evalCatmullRom([p0, p1, p2, p3], t);
    bridgeLine(g, prev, cur, () => ({
      color: SEDGE_TONES[clamp(Math.floor((0.08 + t * 0.84 + (hash2(s, seed, 53) - 0.5) * 0.14) * SEDGE_TONES.length), 0, SEDGE_TONES.length - 1)],
      mat: 'foliage',
    }));
    prev = cur;
  }
}

// Nodding mistfen lantern-spore bud: curved stem -> teal calyx bell -> glowing pale-teal teardrop
function addSporeLanternStalk(g, ox, oz, height, outAng, outReach, seed) {
  const by = surfaceY(g, ox, oz);
  const p0 = [ox, Math.max(1, by - 1), oz];
  const p1 = [ox + Math.cos(outAng) * outReach * 0.25, by + height * 0.62, oz + Math.sin(outAng) * outReach * 0.25];
  const p2 = [ox + Math.cos(outAng) * outReach * 0.78, by + height * 1.04, oz + Math.sin(outAng) * outReach * 0.78];
  const p3 = [ox + Math.cos(outAng) * outReach, by + height * 0.82, oz + Math.sin(outAng) * outReach];

  let prev = p0;
  for (let s = 1; s <= 24; s += 1) {
    const t = s / 24;
    const cur = evalCatmullRom([p0, p1, p2, p3], t);
    bridgeLine(g, prev, cur, () => ({
      color: t > 0.75 ? CALYX_TEAL[1] : REED_STALK[t > 0.4 ? 1 : 0],
      mat: 'foliage',
    }));
    prev = cur;
  }

  // Flared calyx collar at tip p3
  const cx = Math.round(p3[0]);
  const cy = Math.round(p3[1]);
  const cz = Math.round(p3[2]);
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (dx * dx + dz * dz <= 4.2 && g.inBounds(cx + dx, cy, cz + dz)) {
        g.set(cx + dx, cy, cz + dz, CALYX_TEAL[(Math.abs(dx) + Math.abs(dz)) > 1 ? 2 : 0], 'foliage');
      }
      if (Math.abs(dx) === 2 && dz === 0 && g.inBounds(cx + dx, cy - 1, cz)) {
        g.set(cx + dx, cy - 1, cz, CALYX_TEAL[2], 'foliage');
      }
      if (Math.abs(dz) === 2 && dx === 0 && g.inBounds(cx, cy - 1, cz + dz)) {
        g.set(cx, cy - 1, cz + dz, CALYX_TEAL[2], 'foliage');
      }
    }
  }

  // Softly luminous pale-teal teardrop spore lantern suspended beneath the calyx
  const layers = [
    { dy: -1, r: 1.45, c: SPORE_GLOW[0] },
    { dy: -2, r: 2.05, c: SPORE_GLOW[1] },
    { dy: -3, r: 2.15, c: SPORE_GLOW[2] },
    { dy: -4, r: 1.55, c: SPORE_GLOW[3] },
    { dy: -5, r: 0.9, c: SPORE_GLOW[2] },
  ];
  for (const lay of layers) {
    const ir = Math.ceil(lay.r);
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (dx * dx + dz * dz <= lay.r * lay.r + 0.1) {
          const vx = cx + dx;
          const vy = cy + lay.dy;
          const vz = cz + dz;
          if (g.inBounds(vx, vy, vz)) {
            const innerCore = dx * dx + dz * dz <= 1.0 && lay.dy === -3 ? SPORE_GLOW[3] : lay.c;
            g.set(vx, vy, vz, innerCore, 'emissive_rune');
          }
        }
      }
    }
  }
}

function addBasalSporePod(g, ox, oz) {
  const by = surfaceY(g, ox, oz);
  g.set(ox, by, oz, CALYX_TEAL[1], 'foliage');
  g.set(ox, by + 1, oz, CALYX_TEAL[2], 'foliage');
  g.set(ox, by + 2, oz, SPORE_GLOW[1], 'emissive_rune');
  g.set(ox, by + 3, oz, SPORE_GLOW[3], 'emissive_rune');
  for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    if (g.inBounds(ox + dx, by + 2, oz + dz)) {
      g.set(ox + dx, by + 2, oz + dz, SPORE_GLOW[0], 'emissive_rune');
    }
  }
}

export function build(opts = {}) {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: CANONICAL_MATS,
  });

  buildPeatTussock(g);

  // Broad marsh leaves ringing the damp peat base prominently
  const marshSpecs = [
    [-8, 6, 2.35, 21, 7.2, 10.5],
    [10, 8, 0.72, 20, 6.8, 9.8],
    [-12, -4, 3.55, 19, 6.4, 9.0],
    [12, -6, -0.58, 19, 6.6, 9.4],
    [2, 11, 1.52, 18, 6.2, 8.8],
    [-3, -11, -1.75, 17, 5.8, 8.2],
    [15, 1, 0.08, 16, 5.4, 7.8],
  ];
  for (let i = 0; i < marshSpecs.length; i += 1) {
    const [dx, dz, ang, len, w, h] = marshSpecs[i];
    addBroadMarshLeaf(g, CX + dx, CZ + dz, ang, len, w, h, 31 + i * 17);
  }

  // Tall brown-plumed cattail reeds (~1.25m - 2.38m height) with organic staggered sway
  const cattails = [
    [-3, -2, 68, -6, -4, 15],
    [3, -4, 59, 8, -6, 13],
    [-8, 1, 51, -13, 4, 12],
    [7, 3, 63, 12, 7, 13],
    [1, 6, 45, 5, 13, 10],
    [-5, -7, 54, -10, -12, 12],
    [10, -2, 42, 14, -3, 10],
    [-11, -5, 47, -14, -8, 10],
    [4, 9, 39, 9, 12, 9],
    [-1, -10, 56, -4, -13, 12],
  ];
  for (let i = 0; i < cattails.length; i += 1) {
    const [dx, dz, h, lx, lz, pl] = cattails[i];
    addCattailReed(g, CX + dx, CZ + dz, h, lx, lz, pl, 101 + i * 23);
  }

  // Slender arching olive sedge blades fanning gracefully around the tussock
  const sedgeCount = 30;
  for (let i = 0; i < sedgeCount; i += 1) {
    const a = (i / sedgeCount) * Math.PI * 2 + (hash2(i, 7, 19) - 0.5) * 0.22;
    const rad = 4 + hash2(i, 13, 37) * 14;
    const ox = Math.round(CX + Math.cos(a) * rad);
    const oz = Math.round(CZ + Math.sin(a) * rad);
    const len = 18 + hash2(i, 29, 71) * 15;
    const rise = 16 + hash2(i, 41, 89) * 19;
    addSedgeBlade(g, ox, oz, a + (hash2(i, 53, 97) - 0.5) * 0.35, len, rise, 211 + i * 7);
  }

  // Softly luminous pale-teal spore-lantern buds arcing gracefully outward
  const lanterns = [
    [-7, 6, 36, 2.25, 16],
    [8, 6, 32, 0.72, 15],
    [-9, -6, 40, -2.32, 17],
    [7, -7, 34, -0.78, 15],
    [0, 8, 26, 1.55, 13],
    [11, 0, 29, 0.06, 14],
  ];
  for (let i = 0; i < lanterns.length; i += 1) {
    const [dx, dz, h, ang, reach] = lanterns[i];
    addSporeLanternStalk(g, CX + dx, CZ + dz, h, ang, reach, 401 + i * 31);
  }

  // Tiny glowing basal spore pods tucked into damp moss hummock
  addBasalSporePod(g, CX - 14, CZ + 2);
  addBasalSporePod(g, CX + 13, CZ + 11);
  addBasalSporePod(g, CX + 2, CZ - 13);

  g.pruneFloatingVoxels({ policy: 'largest_component' });

  return finish(ITEM_ID, g, opts, {
    category: 'flora',
    subGroup: 'mistfen_willow_mire',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: ITEM_ID,
  name: 'Mistfen Glow Reed Tussock',
  nameZh: '雾泽荧光蒲苇簇',
  category: 'flora',
  subGroup: 'mistfen_willow_mire',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
