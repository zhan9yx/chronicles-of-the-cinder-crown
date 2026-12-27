/**
 * @file src/content/packs/flora/forest_species_and_groves/flr_eco_weeping_mistfen_willow.js
 * Signature ecological tree species (`flr_eco_weeping_mistfen_willow`):
 * Wide gnarled swamp willow (~7.6m x 7.2m x 7.8m tall) with buttressed knee-roots
 * gripping damp mire moss, broad rounded cathedral crown boughs, and silky
 * cascading drooping olive-emerald willow-frond curtains (for `mistfen_willow_mire`).
 * Zero Three.js imports, zero static water, zero non-canonical materials, grounded at y = 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'flr_eco_weeping_mistfen_willow';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.0625; // 16 voxels = 1.0 m
const DIM_X = 138;
const DIM_Y = 134;
const DIM_Z = 130;
const CX = 69;
const CZ = 65;

const CANONICAL_MATS = ['timber', 'endgrain', 'foliage', 'soil', 'sand', 'stone'];

// Deeply furrowed grey-brown swamp willow bark
const BARK_TONES = [
  0x241e19,
  0x2f2720,
  0x3a3027,
  0x463b30,
  0x524639,
  0x5e5142,
  0x6a5c4b,
  0x766856,
  0x4d493b,
  0x5b5645,
];
const ENDGRAIN_TONES = [0x8f7352, 0x7a6042, 0xa28562, 0x614b33];

// 18-tone olive-emerald willow foliage & damp mistfen curtain palette
const FOLIAGE_TONES = [
  0x1d331b, // 0 deep shadowed underside
  0x254020, // 1 cool mire shade green
  0x2e4e26, // 2 inner curtain green
  0x375d2b, // 3 rich swamp emerald
  0x426c31, // 4 mid willow frond
  0x4e7a36, // 5 fresh willow green
  0x5b883c, // 6 olive-emerald lit frond
  0x699542, // 7 sunlit shoulder olive
  0x78a249, // 8 warm chartreuse tip
  0x88ae51, // 9 peak sunlit willow shoulder
  0x96b859, // 10 glowing lime-olive highlight
  0x32503a, // 11 cool mist-kissed deep sage
  0x3f6147, // 12 damp fen sage curtain
  0x4e7255, // 13 soft misty sage-emerald
  0x5f8364, // 14 pale misty frond highlight
  0x2e4722, // 15 dense swamp moss cushion
  0x3d5c2b, // 16 lush mire moss highlight
  0x4e6e34, // 17 sunlit root-moss crest
];

const SOIL_TONES = [0x2a2118, 0x362b20, 0x423528, 0x4e3f30, 0x594937];
const SAND_TONES = [0x786d57, 0x867a62, 0x685d49];
const STONE_TONES = [0x444944, 0x525852, 0x616760, 0x70766e];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 19) {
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

function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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

function willowBarkColor(x, y, z, cx, cz, ridgeBias = 0) {
  const theta = Math.atan2(z - cz, x - cx);
  const furrow = Math.sin(theta * 7.5 + y * 0.16 + Math.sin(y * 0.08) * 1.4);
  const band = hash2(Math.floor((x + z) * 0.5), Math.floor(y * 0.25), 211);
  if (y < 24 && furrow > 0.35 && band > 0.68) {
    return BARK_TONES[band > 0.84 ? 9 : 8];
  }
  const score = clamp(0.46 + furrow * 0.25 + ridgeBias + (band - 0.5) * 0.14, 0, 0.999);
  return BARK_TONES[Math.min(7, Math.floor(score * 8))];
}

// Quantized block-coherent foliage coloring dramatically boosts greedy meshing while reading lush & silky!
function willowLeafColor(x, y, z, lightBias, mistBias = 0) {
  const patch = hash2(Math.floor(x / 3), Math.floor(z / 3), 409);
  const band = hash2(Math.floor(x / 2), Math.floor(y / 6), 419);
  if (mistBias > 0.44 && patch > 0.46) {
    const si = clamp(Math.floor((0.35 + lightBias * 0.45 + (band - 0.5) * 0.24) * 4), 0, 3);
    return FOLIAGE_TONES[11 + si];
  }
  const score = clamp(0.42 + lightBias + (patch - 0.5) * 0.22 + (band - 0.5) * 0.12, 0, 0.999);
  return FOLIAGE_TONES[Math.min(10, Math.floor(score * 11))];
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

function drawSplineTube(g, pts, r0, r1, colorFn, matKey = 'timber', steps = 36, opts = {}) {
  const samples = [];
  const fluteAmp = opts.fluteAmp ?? 0;
  const fluteFreq = opts.fluteFreq ?? 6;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = evalCatmullRom(pts, t);
    const r = r0 + (r1 - r0) * Math.pow(t, opts.taperPow ?? 0.95);
    samples.push([p[0], p[1], p[2], r, t]);
  }
  for (let i = 0; i < samples.length; i += 1) {
    const [cx, cy, cz, r, t] = samples[i];
    const ir = Math.ceil(r + fluteAmp + 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const ang = Math.atan2(dz, dx);
          const flute = fluteAmp > 0 ? Math.sin(ang * fluteFreq + cy * 0.14) * fluteAmp * (1 - t * 0.45) : 0;
          const dist = Math.hypot(dx, dy, dz);
          if (dist <= r + flute + 0.25) {
            const x = Math.round(cx + dx);
            const y = Math.round(cy + dy);
            const z = Math.round(cz + dz);
            if (g.inBounds(x, y, z) && y >= 0) {
              const ridgeBias = flute > 0.3 ? 0.18 : flute < -0.3 ? -0.18 : 0;
              g.set(x, y, z, colorFn(x, y, z, cx, cz, ridgeBias, t), matKey);
            }
          }
        }
      }
    }
    if (i > 0) {
      const prev = samples[i - 1];
      bridgeLine(g, prev, [cx, cy, cz], (x, y, z) => colorFn(x, y, z, cx, cz, 0.05, t), matKey);
    }
  }
  return samples;
}

function buildMireMossMound(g) {
  for (let z = 12; z < DIM_Z - 12; z += 1) {
    for (let x = 12; x < DIM_X - 12; x += 1) {
      const nx = (x - CX) / 42;
      const nz = (z - CZ) / 39;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.4) * 0.13 + Math.cos(ang * 5 - 1.1) * 0.09;
      const radial = (nx * nx + nz * nz) / (lobe * lobe);
      if (radial > 1.0) continue;
      const edge = clamp(1 - radial, 0, 1);
      const centralHump = Math.exp(-((x - (CX - 2)) ** 2 + (z - CZ) ** 2) / 280) * 5.0;
      const h = Math.max(0, Math.round(edge * 4.4 + centralHump + Math.sin(x * 0.19) * Math.cos(z * 0.17) * edge));

      for (let y = 0; y <= Math.min(10, h); y += 1) {
        if (y === h) {
          const patch = hash2(Math.floor(x / 3), Math.floor(z / 3), 511);
          if (patch > 0.36 || edge > 0.48) {
            const mossIdx = patch > 0.76 ? 17 : patch > 0.54 ? 16 : 15;
            g.set(x, y, z, FOLIAGE_TONES[mossIdx], 'foliage');
          } else if (edge < 0.24 && patch > 0.18) {
            g.set(x, y, z, SAND_TONES[Math.floor(patch * 17) % SAND_TONES.length], 'sand');
          } else {
            g.set(x, y, z, SOIL_TONES[Math.floor(patch * 23) % SOIL_TONES.length], 'soil');
          }
        } else {
          g.set(x, y, z, SOIL_TONES[Math.floor(hash2(Math.floor(x / 2), Math.floor(z / 2), 523) * SOIL_TONES.length)], 'soil');
        }
      }
    }
  }

  const cobbles = [
    [CX - 23, 2, CZ + 14, 4.8, 2.8, 3.8],
    [CX + 22, 2, CZ + 18, 4.4, 2.6, 3.5],
    [CX + 25, 2, CZ - 16, 4.0, 2.3, 3.3],
    [CX - 19, 3, CZ - 21, 4.6, 2.9, 3.7],
    [CX - 3, 2, CZ + 26, 3.6, 2.1, 3.0],
  ];
  for (let i = 0; i < cobbles.length; i += 1) {
    const [rx, ry, rz, sx, sy, sz] = cobbles[i];
    for (let dy = -Math.ceil(sy); dy <= Math.ceil(sy); dy += 1) {
      for (let dz = -Math.ceil(sz); dz <= Math.ceil(sz); dz += 1) {
        for (let dx = -Math.ceil(sx); dx <= Math.ceil(sx); dx += 1) {
          const d = (dx / sx) ** 2 + (dy / sy) ** 2 + (dz / sz) ** 2;
          if (d <= 0.96) {
            const x = Math.round(rx + dx);
            const y = Math.max(0, Math.round(ry + dy));
            const z = Math.round(rz + dz);
            if (!g.inBounds(x, y, z)) continue;
            if (dy > sy * 0.42 && hash2(Math.floor(x / 2), Math.floor(z / 2), 631 + i) > 0.32) {
              g.set(x, y, z, FOLIAGE_TONES[dy > sy * 0.72 ? 16 : 15], 'foliage');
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

function addMireSedgeClump(g, sx, sz, blades, maxH, seed) {
  let baseY = 12;
  while (baseY > 0 && !g.isSolid(sx, baseY - 1, sz)) baseY -= 1;
  for (let b = 0; b < blades; b += 1) {
    const ang = (b / blades) * Math.PI * 2 + seed * 0.41;
    const h = maxH * (0.68 + hash2(b, seed, 71) * 0.42);
    const r = 2.6 + hash2(b, seed, 83) * 3.0;
    const p0 = [sx, Math.max(0, baseY - 1), sz];
    const p1 = [sx + Math.cos(ang) * r * 0.45, baseY + h * 0.65, sz + Math.sin(ang) * r * 0.45];
    const p2 = [sx + Math.cos(ang) * r, baseY + h, sz + Math.sin(ang) * r];
    drawSplineTube(
      g,
      [p0, p1, p2],
      0.55,
      0.38,
      (x, y, z, _cx, _cz, _rb, t) => willowLeafColor(x, y, z, (t - 0.3) * 0.55, 0.3),
      'foliage',
      10
    );
  }
}

export function build(opts = {}) {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: CANONICAL_MATS,
  });
  const rng = makeRng(opts.seed ?? 20261227);

  buildMireMossMound(g);

  const tx = CX - 2;
  const tz = CZ;

  // 1. Nine dramatic buttressed swamp willow arch roots + protruding knee-roots
  const rootAngles = [0.05, 0.72, 1.48, 2.22, 2.94, 3.68, 4.35, 5.05, 5.72];
  for (let i = 0; i < rootAngles.length; i += 1) {
    const a = rootAngles[i];
    const reach = 30 + (i % 3) * 6;
    const archH = 11 + (i % 2) * 3;
    const pts = [
      [tx + Math.cos(a) * 3, 21 + (i % 3) * 2, tz + Math.sin(a) * 3],
      [tx + Math.cos(a + 0.08) * 12, archH + 3, tz + Math.sin(a + 0.08) * 12],
      [tx + Math.cos(a - 0.06) * (reach * 0.68), archH * 0.55, tz + Math.sin(a - 0.06) * (reach * 0.68)],
      [tx + Math.cos(a) * (reach * 0.92), 2.5, tz + Math.sin(a) * (reach * 0.92)],
      [tx + Math.cos(a) * reach, 0, tz + Math.sin(a) * reach],
    ];
    drawSplineTube(g, pts, 3.8, 1.05, willowBarkColor, 'timber', 26, { fluteAmp: 0.45, fluteFreq: 4 });

    // Moss cap draping across upper arch of thick buttress roots
    for (let s = 0; s <= 16; s += 1) {
      const p = evalCatmullRom(pts, 0.16 + (s / 16) * 0.60);
      const mx = Math.round(p[0]);
      const mz = Math.round(p[2]);
      let my = Math.round(p[1] + 2.5);
      while (my > 2 && !g.isSolid(mx, my - 1, mz)) my -= 1;
      if (g.inBounds(mx, my, mz) && hash2(Math.floor(mx / 2), Math.floor(mz / 2), 73 + i) > 0.22) {
        g.set(mx, my, mz, FOLIAGE_TONES[16], 'foliage');
      }
    }

    const mid = pts[2];
    const spurPts = [
      [mid[0], mid[1], mid[2]],
      [mid[0] + Math.cos(a + 0.42) * 7, Math.max(2, mid[1] - 3), mid[2] + Math.sin(a + 0.42) * 7],
      [mid[0] + Math.cos(a + 0.45) * 9, 0, mid[2] + Math.sin(a + 0.45) * 9],
    ];
    drawSplineTube(g, spurPts, 1.75, 0.85, willowBarkColor, 'timber', 14);
  }

  // Three iconic gnarled swamp knee-root knobs rising from peat edge
  const knees = [
    [tx + 30, tz + 15, 10],
    [tx - 26, tz + 20, 9],
    [tx + 20, tz - 25, 8],
  ];
  for (let i = 0; i < knees.length; i += 1) {
    const [kx, kz, kh] = knees[i];
    bridgeLine(g, [tx, 1, tz], [kx, 1, kz], () => SOIL_TONES[1], 'soil');
    drawSplineTube(
      g,
      [[kx, 0, kz], [kx + (i === 1 ? -1 : 1), kh * 0.55, kz], [kx, kh, kz + (i === 2 ? -1 : 1)]],
      2.1,
      0.85,
      willowBarkColor,
      'timber',
      14
    );
    if (g.inBounds(kx, kh + 1, kz)) g.set(kx, kh + 1, kz, FOLIAGE_TONES[16], 'foliage');
  }

  // 2. Massive gnarled twisted swamp willow trunk (broadened slightly into natural fork zone)
  const trunkPts = [
    [tx, 0, tz],
    [tx, 16, tz],
    [tx + 1, 30, tz - 1],
    [tx + 3, 46, tz + 1],
    [tx + 4, 58, tz],
  ];
  drawSplineTube(g, trunkPts, 7.8, 4.8, willowBarkColor, 'timber', 44, { fluteAmp: 1.05, fluteFreq: 7 });

  // Recessed ancient trunk hollow knot lined with dark weathered endgrain
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if ((dx / 3) ** 2 + (dy / 5) ** 2 <= 1.0) {
        const hx = tx + 1 + dx;
        const hy = 29 + dy;
        const hz = tz + 5;
        for (let d = 0; d < 4; d += 1) g.clear(hx, hy, hz - d);
        if (Math.abs(dx) >= 2 || Math.abs(dy) >= 4) {
          g.set(hx, hy, hz, ENDGRAIN_TONES[(Math.abs(dx) + Math.abs(dy)) & 3], 'endgrain');
        }
      }
    }
  }
  const stubPts = [[tx + 1, 38, tz - 4], [tx - 5, 41, tz - 9], [tx - 9, 43, tz - 13]];
  drawSplineTube(g, stubPts, 2.5, 1.5, willowBarkColor, 'timber', 14);
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (g.inBounds(tx - 9 + dx, 43 + dy, tz - 13)) {
        g.set(tx - 9 + dx, 43 + dy, tz - 13, ENDGRAIN_TONES[(Math.abs(dx) + Math.abs(dy)) & 3], 'endgrain');
      }
    }
  }

  // 3. Broad rounded cathedral umbrella boughs (~7.6m x 7.2m spread, ~7.8m tall — zero stalky mushroom hat!)
  const boughDefs = [
    // Primary low-mid wide spreading perimeter arches (8 directions)
    { pts: [[tx + 4, 52, tz], [tx + 24, 78, tz + 2], [tx + 46, 84, tz + 4], [tx + 60, 68, tz + 3]], r0: 3.5, r1: 0.9 },
    { pts: [[tx + 2, 54, tz], [tx - 18, 80, tz - 1], [tx - 40, 86, tz + 2], [tx - 54, 70, tz + 4]], r0: 3.4, r1: 0.9 },
    { pts: [[tx + 3, 51, tz + 2], [tx + 5, 76, tz + 22], [tx + 6, 82, tz + 42], [tx + 4, 66, tz + 55]], r0: 3.3, r1: 0.85 },
    { pts: [[tx + 3, 52, tz - 2], [tx - 2, 77, tz - 22], [tx - 5, 83, tz - 41], [tx - 3, 67, tz - 53]], r0: 3.2, r1: 0.85 },
    { pts: [[tx + 4, 53, tz - 1], [tx + 22, 83, tz - 19], [tx + 40, 89, tz - 33], [tx + 51, 74, tz - 40]], r0: 3.0, r1: 0.8 },
    { pts: [[tx + 2, 53, tz - 1], [tx - 16, 82, tz - 20], [tx - 34, 88, tz - 32], [tx - 45, 73, tz - 39]], r0: 2.9, r1: 0.8 },
    { pts: [[tx + 3, 52, tz + 2], [tx + 23, 81, tz + 20], [tx + 42, 86, tz + 34], [tx + 52, 71, tz + 41]], r0: 3.0, r1: 0.8 },
    { pts: [[tx + 2, 52, tz + 2], [tx - 17, 81, tz + 20], [tx - 35, 85, tz + 33], [tx - 46, 70, tz + 40]], r0: 2.9, r1: 0.8 },
    // Three graceful arching upper dome ribs blending smoothly into the wide umbrella crown (~7.8m tall!)
    { pts: [[tx + 4, 56, tz], [tx + 14, 92, tz - 8], [tx + 22, 109, tz - 14], [tx + 34, 98, tz - 18]], r0: 2.8, r1: 0.85 },
    { pts: [[tx + 3, 56, tz], [tx - 12, 94, tz + 10], [tx - 20, 111, tz + 14], [tx - 32, 99, tz + 17]], r0: 2.7, r1: 0.85 },
    { pts: [[tx + 3, 57, tz], [tx + 2, 95, tz + 4], [tx + 8, 114, tz - 4], [tx + 20, 103, tz + 12]], r0: 2.7, r1: 0.8 },
  ];

  const curtainAnchors = [];

  for (let bi = 0; bi < boughDefs.length; bi += 1) {
    const b = boughDefs[bi];
    const samples = drawSplineTube(g, b.pts, b.r0, b.r1, willowBarkColor, 'timber', 32);

    for (let i = 10; i < samples.length; i += 3) {
      const [sx, sy, sz] = samples[i];
      const frac = i / samples.length;
      const isUpperDome = bi >= 8;
      curtainAnchors.push([Math.round(sx), Math.round(sy), Math.round(sz), frac, bi, isUpperDome]);

      // Smooth rounded canopy dome cushion along outer upper arch
      const rx = (isUpperDome ? 9.5 : 6.2) + frac * 3.0;
      const ry = (isUpperDome ? 4.8 : 3.2) + frac * 1.4;
      const rz = (isUpperDome ? 9.5 : 6.2) + frac * 3.0;
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
        for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
          for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
            const d = (dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2;
            if (d <= 0.96) {
              const x = Math.round(sx + dx);
              const y = Math.round(sy + dy + 2.0);
              const z = Math.round(sz + dz);
              if (!g.inBounds(x, y, z) || g.isSolid(x, y, z)) continue;
              const edgeMask = d > 0.72 ? hash2(Math.floor(x / 2), Math.floor(z / 2), 719 + bi) : 1;
              if (edgeMask < 0.34) continue;
              const lightBias = (dy / ry) * 0.25 + (y - 72) / 56 * 0.30 + (x - tx) / 70 * 0.08;
              g.set(x, y, z, willowLeafColor(x, y, z, lightBias, 0.14), 'foliage');
            }
          }
        }
      }
    }
  }

  // Broad continuous rounded dome crest bridging all three upper ribs (~7.8m apex)
  for (let dy = -5; dy <= 7; dy += 1) {
    for (let dz = -28; dz <= 28; dz += 1) {
      for (let dx = -30; dx <= 30; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const lobe = 1.0 + Math.sin(ang * 4 + 0.6) * 0.12 + Math.cos(ang * 6) * 0.08;
        const nx = dx / (27 * lobe);
        const nz = dz / (25 * lobe);
        const archDrop = (nx * nx + nz * nz) * 8.5;
        const d = nx * nx + ((dy + archDrop * 0.15) / 6.5) ** 2 + nz * nz;
        if (d <= 0.96) {
          const x = tx + 2 + dx;
          const y = Math.round(115 + dy - archDrop);
          const z = tz + dz;
          if (!g.inBounds(x, y, z) || g.isSolid(x, y, z)) continue;
          if (d > 0.74 && hash2(Math.floor(x / 2), Math.floor(z / 2), 881) < 0.32) continue;
          g.set(x, y, z, willowLeafColor(x, y, z, 0.24 + (y - 102) * 0.015, 0.10), 'foliage');
        }
      }
    }
  }

  // 4. Silky cascading vertical willow-frond curtains (low vertex count via clean vertical ribbons!)
  for (const [ax, ay, az, frac, bi, isUpperDome] of curtainAnchors) {
    const radialDist = Math.hypot(ax - tx, az - tz);
    if (radialDist < 16 && !isUpperDome) continue;
    const isOuterPerimeter = radialDist > 30;
    const strandCount = isOuterPerimeter ? 2 : 1;

    for (let c = 0; c < strandCount; c += 1) {
      const ox = clamp(ax + Math.round((rng() - 0.5) * 5), 4, DIM_X - 5);
      const oz = clamp(az + Math.round((rng() - 0.5) * 5), 4, DIM_Z - 5);
      const startY = clamp(ay + (isUpperDome ? 1 : 0), 20, DIM_Y - 5);

      bridgeLine(g, [ax, ay, az], [ox, startY, oz], (x, y, z) => willowLeafColor(x, y, z, 0.16, 0.12), 'foliage');

      const minFloorY = isOuterPerimeter ? 14 + Math.round(rng() * 18) : (isUpperDome ? 68 + Math.round(rng() * 18) : 34 + Math.round(rng() * 18));
      const targetLen = isOuterPerimeter ? 32 + frac * 22 + rng() * 12 : (isUpperDome ? 24 + rng() * 14 : 20 + frac * 14);
      const len = Math.max(10, Math.min(Math.round(targetLen), startY - minFloorY));
      const mistBias = isOuterPerimeter ? 0.50 : 0.24;

      // Clean straight vertical 1-2 voxel ribbon (greedy-meshes 3x better than noisy zig-zags!)
      const thickenAxisX = (bi + c) % 2 === 0;
      for (let step = 0; step <= len; step += 1) {
        const y = startY - step;
        if (y < 13) break;
        const t = step / Math.max(1, len);
        const lightBias = (1 - t) * 0.20 + (y - 52) / 76 * 0.22 - t * 0.14;
        const col = willowLeafColor(ox, y, oz, lightBias, mistBias * (0.45 + t * 0.55));
        g.set(ox, y, oz, col, 'foliage');
        if (t < 0.72) {
          const sx = thickenAxisX ? ox + 1 : ox;
          const sz = thickenAxisX ? oz : oz + 1;
          if (g.inBounds(sx, y, sz) && !g.isSolid(sx, y, sz)) {
            g.set(sx, y, sz, col, 'foliage');
          }
        }
      }
    }
  }

  // 5. Damp mire sedge tufts tucked around buttressed knee-roots
  addMireSedgeClump(g, tx + 26, tz + 22, 7, 11, 11);
  addMireSedgeClump(g, tx - 27, tz + 15, 6, 10, 23);
  addMireSedgeClump(g, tx + 23, tz - 21, 6, 10, 37);
  addMireSedgeClump(g, tx - 15, tz - 25, 6, 9, 53);
  addMireSedgeClump(g, tx - 4, tz + 29, 5, 9, 71);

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
  name: 'Weeping Mistfen Willow',
  nameZh: '雾泽盘根垂柳',
  category: 'flora',
  subGroup: 'mistfen_willow_mire',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
