/**
 * @file src/content/packs/flora/forest_species_and_groves/flr_eco_windswept_alpine_larch.js
 * Signature ecological tree species (`flr_eco_windswept_alpine_larch`):
 * High-elevation flag-form krummholz alpine larch (~5.4m x 4.6m x 7.2m tall)
 * permanently sculpted by mountain gales blowing from -X toward +X: twisted gnarled
 * russet trunk leaning downwind, bleached windward snag limbs, wide sweeping
 * golden-amber autumn larch needle boughs, and coherent pale frost-rime streaks on windward bark.
 * Zero Three.js imports, zero non-canonical materials, grounded cleanly at y = 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'flr_eco_windswept_alpine_larch';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.0625; // 16 voxels = 1.0 m
const DIM_X = 100;
const DIM_Y = 124;
const DIM_Z = 92;
const CX = 50;
const CZ = 46;

const CANONICAL_MATS = ['timber', 'endgrain', 'foliage', 'soil', 'sand', 'stone', 'snow'];

const BARK_DARK = [0x33221a, 0x422b1f, 0x513525, 0x62402b];
const BARK_RUSSET = [0x75492b, 0x895632, 0x9b6439, 0xad7443];
const DEAD_BLEACHED = [0x7d7a76, 0x928f8b, 0xa8a5a0, 0xbbb8b3];
const ENDGRAIN_TONES = [0x9e7750, 0x825f3f, 0xb58d63];

const LARCH_NEEDLES = [
  0x4f3a15, // 0 deep shadowed underside
  0x664618, // 1 warm bronze shadow
  0x7c531b, // 2 russet-ochre inner needle
  0x91631d, // 3 deep autumn amber
  0xa67420, // 4 rich golden-ochre
  0xb98524, // 5 burnished larch gold
  0xcc9729, // 6 vibrant autumn larch
  0xdba832, // 7 sunlit amber needle
  0xe6b93c, // 8 bright golden spray
  0xeec94c, // 9 peak sunlit needle crest
  0xf2d664, // 10 luminous golden tip
  0x7a441f, // 11 copper-rust underside accent
  0x596634, // 12 olive alpine moss
  0x708040, // 13 sunlit rock moss
];

const STONE_TONES = [0x4f555c, 0x5e656d, 0x6f767e, 0x80878f, 0x939aa2];
const SOIL_TONES = [0x3d3126, 0x4c3d2f, 0x5b4a3a];
const SAND_TONES = [0x8b8479, 0x9c9487, 0x777066];
const SNOW_TONES = [0xdbe4ee, 0xe8eff6, 0xcad6e3];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 13) {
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

// Coherent vertical windward frost-rime streaks (zero salt-and-pepper confetti noise!)
function larchBarkSample(x, y, z, cx, cz, windwardForce = false) {
  const theta = Math.atan2(z - cz, x - cx);
  const flute = Math.sin(theta * 5.0 + y * 0.20);
  const windFacing = x < cx - 0.8 || (windwardForce && x <= cx);
  const band = hash2(Math.floor(y / 5), Math.floor(theta * 2.5), 197);

  if (windFacing && y > 12 && (flute > 0.12 || band > 0.62)) {
    return {
      color: SNOW_TONES[band > 0.55 ? 1 : 0],
      mat: 'snow',
    };
  }
  if (windFacing && flute < -0.25 && band > 0.35) {
    return {
      color: DEAD_BLEACHED[band > 0.6 ? 2 : 1],
      mat: 'timber',
    };
  }
  if (flute < -0.22) {
    return {
      color: BARK_DARK[clamp(Math.floor((0.45 + band * 0.5) * 4), 0, 3)],
      mat: 'timber',
    };
  }
  return {
    color: BARK_RUSSET[clamp(Math.floor((0.35 + flute * 0.35 + band * 0.35) * 4), 0, 3)],
    mat: 'timber',
  };
}

function needleColor(x, y, z, ny, distNorm) {
  const clump = hash3(Math.floor(x / 3), Math.floor(y / 2), Math.floor(z / 3), 401);
  if (ny < -0.35 && clump > 0.62) return LARCH_NEEDLES[11];
  const heightNorm = clamp((y - 24) / 86, 0, 1);
  const downwindGlow = clamp((x - CX + 14) / 50, 0, 1) * 0.16;
  const score = clamp(
    0.26 + ny * 0.26 + heightNorm * 0.22 + downwindGlow + distNorm * 0.14 + (clump - 0.5) * 0.24,
    0,
    0.999
  );
  return LARCH_NEEDLES[Math.min(10, Math.floor(score * 11))];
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
    const s = sampleFn(x, y, z);
    if (g.inBounds(x, y, z)) g.set(x, y, z, s.color, s.mat);
  }
}

function drawSplineLimb(g, pts, r0, r1, sampleFn, steps = 32, fluteAmp = 0) {
  const samples = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = evalCatmullRom(pts, t);
    const r = r0 + (r1 - r0) * Math.pow(t, 0.90);
    samples.push([p[0], p[1], p[2], r, t]);
  }
  for (let i = 0; i < samples.length; i += 1) {
    const [cx, cy, cz, r, t] = samples[i];
    if (r <= 0.62) {
      const ix = Math.round(cx);
      const iy = Math.round(cy);
      const iz = Math.round(cz);
      const s = sampleFn(ix, iy, iz, cx, cz, t);
      if (g.inBounds(ix, iy, iz)) g.set(ix, iy, iz, s.color, s.mat);
    } else {
      const ir = Math.ceil(r + fluteAmp + 0.4);
      for (let dy = -ir; dy <= ir; dy += 1) {
        for (let dz = -ir; dz <= ir; dz += 1) {
          for (let dx = -ir; dx <= ir; dx += 1) {
            const ang = Math.atan2(dz, dx);
            const flute = fluteAmp > 0 ? Math.sin(ang * 5 + cy * 0.2) * fluteAmp * (1 - t * 0.4) : 0;
            if (Math.hypot(dx, dy, dz) <= r + flute + 0.22) {
              const ix = Math.round(cx + dx);
              const iy = Math.round(cy + dy);
              const iz = Math.round(cz + dz);
              if (g.inBounds(ix, iy, iz) && iy >= 0) {
                const s = sampleFn(ix, iy, iz, cx, cz, t);
                g.set(ix, iy, iz, s.color, s.mat);
              }
            }
          }
        }
      }
    }
    if (i > 0) {
      const prev = samples[i - 1];
      bridgeLine(g, prev, [cx, cy, cz], (x, y, z) => sampleFn(x, y, z, cx, cz, t));
    }
  }
  return samples;
}

// Feathered, arched multi-lobe golden-amber larch pennant spray swept leeward (+X)
function addWindsweptNeedlePad(g, anchor, rx, ry, rz, seed, frostFactor = 0.42) {
  const cx = Math.round(anchor[0]);
  const cy = Math.round(anchor[1]);
  const cz = Math.round(anchor[2]);
  const lobes = [
    [0, 1, 0, 1.0, 1.0, 1.0],
    [Math.round(rx * 0.55), 0, Math.round(rz * 0.25), 0.72, 0.80, 0.72],
    [Math.round(rx * 0.42), -1, -Math.round(rz * 0.28), 0.68, 0.75, 0.68],
  ];

  for (let ox = -1; ox <= 1; ox += 1) {
    if (g.inBounds(cx + ox, cy, cz)) {
      g.set(cx + ox, cy, cz, needleColor(cx + ox, cy, cz, 0.1, 0.3), 'foliage');
    }
  }

  for (let li = 0; li < lobes.length; li += 1) {
    const [lox, loy, loz, smx, smy, smz] = lobes[li];
    const lcx = cx + lox;
    const lcy = cy + loy;
    const lcz = cz + loz;
    const lrx = rx * smx;
    const lry = ry * smy;
    const lrz = rz * smz;
    const minX = -Math.ceil(lrx * 0.55);
    const maxX = Math.ceil(lrx * 1.42);
    const maxZ = Math.ceil(lrz + 2);
    const maxY = Math.ceil(lry + 2);

    bridgeLine(g, [cx, cy, cz], [lcx, lcy, lcz], (x, y, z) => ({ color: needleColor(x, y, z, 0, 0.3), mat: 'foliage' }));

    for (let dy = -maxY; dy <= maxY; dy += 1) {
      const ny = dy / Math.max(1, lry);
      for (let dz = -maxZ; dz <= maxZ; dz += 1) {
        for (let dx = minX; dx <= maxX; dx += 1) {
          const stretchX = dx > 0 ? lrx * 1.32 : lrx * 0.56;
          // Graceful sweeping arch dipping slightly at tips before curling up downwind
          const arcY = dx > 0 ? Math.sin((dx / stretchX) * Math.PI * 0.85) * 1.4 - (dx / stretchX) * 1.2 : 0;
          const ang = Math.atan2(dz, dx * 0.7);
          const plume = 1.0 + Math.sin(ang * 4 + seed + li) * 0.18;
          const nx = dx / Math.max(1, stretchX * plume);
          const nz = dz / Math.max(1, lrz * plume * (dx > 0 ? 1.0 - (dx / (stretchX * 2.4)) : 0.92));
          const d2 = nx * nx + ny * ny + nz * nz;
          if (d2 <= 0.95) {
            const x = lcx + dx;
            const y = Math.round(lcy + dy + arcY);
            const z = lcz + dz;
            if (!g.inBounds(x, y, z) || y < 14) continue;
            const rad = Math.hypot(nx, nz);
            if (rad > 0.72 && hash3(x, y, z, seed + li * 17 + 37) > 0.72) continue;
            if (g.isSolid(x, y, z) && d2 > 0.35) continue;

            const isFrostEdge = dx < 0 && dy >= Math.floor(lry * 0.25) && hash2(Math.floor(x / 2), Math.floor(z / 2), seed + 91) < frostFactor;
            if (isFrostEdge) {
              g.set(x, y, z, SNOW_TONES[dy > 0 ? 1 : 0], 'snow');
            } else {
              g.set(x, y, z, needleColor(x, y, z, ny, clamp(rad, 0, 1)), 'foliage');
            }
          }
        }
      }
    }
  }
}

function buildAlpineScreeCrag(g) {
  const cragX = CX - 18;
  const cragZ = CZ;

  for (let z = 12; z < DIM_Z - 12; z += 1) {
    for (let x = 10; x < DIM_X - 18; x += 1) {
      const nx = (x - (cragX + 8)) / 29;
      const nz = (z - cragZ) / 26;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.5) * 0.14 + Math.cos(ang * 5 - 0.8) * 0.08;
      if ((nx * nx + nz * nz) / (lobe * lobe) > 0.96) continue;
      const edge = clamp(1 - (nx * nx + nz * nz) / (0.96 * lobe * lobe), 0, 1);
      const slope = clamp(0.66 - (x - cragX) * 0.022, 0.06, 1.0);
      const facet = Math.floor(Math.sin(x * 0.24 - z * 0.19) * 1.4);
      const h = Math.max(0, Math.round(edge * (6.2 + slope * 5.6) + facet * edge));

      for (let y = 0; y <= Math.min(13, h); y += 1) {
        const patch = hash2(Math.floor(x / 3), Math.floor(z / 3), 311);
        if (y === h) {
          if (x < cragX + 6 && y >= 5 && patch > 0.28) {
            g.set(x, y, z, SNOW_TONES[patch > 0.58 ? 1 : 0], 'snow');
          } else if (patch > 0.78) {
            g.set(x, y, z, LARCH_NEEDLES[patch > 0.88 ? 13 : 12], 'foliage');
          } else if (patch > 0.52) {
            g.set(x, y, z, SAND_TONES[Math.floor(patch * 17) % SAND_TONES.length], 'sand');
          } else if (patch > 0.24) {
            g.set(x, y, z, STONE_TONES[clamp(Math.floor(y * 0.35 + patch * 2), 0, 4)], 'stone');
          } else {
            g.set(x, y, z, SOIL_TONES[Math.floor(patch * 13) % SOIL_TONES.length], 'soil');
          }
        } else if (y > 2) {
          g.set(x, y, z, STONE_TONES[clamp(Math.floor((y / 12) * 4 + (patch - 0.5)), 0, 4)], 'stone');
        } else {
          g.set(x, y, z, SOIL_TONES[Math.floor(patch * 3)], 'soil');
        }
      }
    }
  }

  const rocks = [
    [cragX - 10, 5, cragZ + 7, 6.6, 4.8, 5.6],
    [cragX - 7, 4, cragZ - 10, 5.4, 4.0, 4.8],
    [cragX + 13, 2, cragZ + 9, 4.4, 2.9, 3.8],
  ];
  for (let i = 0; i < rocks.length; i += 1) {
    const [rx, ry, rz, sx, sy, sz] = rocks[i];
    for (let dy = -Math.ceil(sy); dy <= Math.ceil(sy); dy += 1) {
      for (let dz = -Math.ceil(sz); dz <= Math.ceil(sz); dz += 1) {
        for (let dx = -Math.ceil(sx); dx <= Math.ceil(sx); dx += 1) {
          const facet = Math.abs(dx / sx) * 0.2 + Math.abs(dz / sz) * 0.2;
          const d = (dx / sx) ** 2 + (dy / sy) ** 2 + (dz / sz) ** 2 + facet * 0.35;
          if (d <= 0.98) {
            const x = Math.round(rx + dx);
            const y = Math.max(0, Math.round(ry + dy));
            const z = Math.round(rz + dz);
            if (!g.inBounds(x, y, z)) continue;
            if (dy > sy * 0.42 && dx < sx * 0.28) {
              g.set(x, y, z, SNOW_TONES[dy > sy * 0.68 ? 1 : 0], 'snow');
            } else {
              const ti = clamp(Math.floor(((dy + sy) / (sy * 2)) * 5), 0, 4);
              g.set(x, y, z, STONE_TONES[ti], 'stone');
            }
          }
        }
      }
    }
  }
}

export function build(opts = {}) {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: CANONICAL_MATS,
  });

  buildAlpineScreeCrag(g);

  const bx = CX - 18;
  const bz = CZ;

  // 1. Gnarled crag-clutching exposed roots plunging cleanly into y = 0
  const rootDefs = [
    [[bx, 14, bz], [bx - 10, 10, bz - 5], [bx - 17, 5, bz - 10], [bx - 20, 0, bz - 11]],
    [[bx, 13, bz], [bx - 9, 9, bz + 9], [bx - 15, 4, bz + 15], [bx - 18, 0, bz + 17]],
    [[bx + 2, 13, bz], [bx + 12, 9, bz + 7], [bx + 23, 4, bz + 13], [bx + 27, 0, bz + 15]],
    [[bx + 2, 12, bz], [bx + 13, 8, bz - 7], [bx + 22, 3, bz - 12], [bx + 26, 0, bz - 14]],
    [[bx + 1, 12, bz], [bx + 1, 7, bz - 13], [bx - 2, 3, bz - 20], [bx - 3, 0, bz - 21]],
    [[bx + 1, 12, bz], [bx + 3, 7, bz + 14], [bx + 5, 2, bz + 21], [bx + 6, 0, bz + 22]],
  ];
  for (let i = 0; i < rootDefs.length; i += 1) {
    drawSplineLimb(
      g,
      rootDefs[i],
      3.1,
      1.0,
      (x, y, z, cx, cz) => larchBarkSample(x, y, z, cx, cz, i < 2),
      22,
      0.38
    );
  }

  // 2. Heroic thicker twisted krummholz alpine larch trunk leaning downwind (+X)
  const trunkPts = [
    [bx, 0, bz],
    [bx - 2, 14, bz - 1],
    [bx + 5, 30, bz + 2],
    [bx + 15, 48, bz - 2],
    [bx + 24, 66, bz + 1],
    [bx + 29, 86, bz + 3],
    [bx + 33, 103, bz + 1],
    [bx + 38, 110, bz],
  ];
  const trunkSamples = drawSplineLimb(g, trunkPts, 5.5, 1.0, larchBarkSample, 64, 0.72);

  // 3. Bleached windward (-X) stripped deadwood snag branches pointing into the gale
  const snagDefs = [
    { t: 0.34, pts: [[-12, 2, -6], [-21, 6, -10]] },
    { t: 0.54, pts: [[-11, 1, 7], [-20, 5, 12]] },
    { t: 0.72, pts: [[-9, 3, -5], [-16, 7, -9]] },
  ];
  for (let i = 0; i < snagDefs.length; i += 1) {
    const sn = snagDefs[i];
    const anc = trunkSamples[Math.round(sn.t * (trunkSamples.length - 1))];
    const pts = [
      [anc[0], anc[1], anc[2]],
      [anc[0] + sn.pts[0][0], anc[1] + sn.pts[0][1], anc[2] + sn.pts[0][2]],
      [anc[0] + sn.pts[1][0], anc[1] + sn.pts[1][1], anc[2] + sn.pts[1][2]],
    ];
    drawSplineLimb(
      g,
      pts,
      1.5,
      0.55,
      (x, y, z, _cx, _cz, t) => {
        if (y > anc[1] + 2 && t > 0.35 && hash2(Math.floor(x / 2), Math.floor(z / 2), 601 + i) > 0.52) {
          return { color: SNOW_TONES[1], mat: 'snow' };
        }
        return { color: DEAD_BLEACHED[Math.floor(hash2(Math.floor(x / 2), Math.floor(y / 2), 613 + i) * DEAD_BLEACHED.length)], mat: 'timber' };
      },
      16
    );
    const tip = pts[2].map(Math.round);
    if (g.inBounds(tip[0], tip[1], tip[2])) g.set(tip[0], tip[1], tip[2], ENDGRAIN_TONES[0], 'endgrain');
  }

  // 4. Wide sweeping 3D golden-amber autumn larch needle boughs fanned broadly across ±Z (~4.6m depth!)
  const boughTiers = [
    { t: 0.28, dx: 24, dy: 2, dz: 25, rx: 10.6, ry: 4.1, rz: 9.8, r0: 2.3, frost: 0.34 },
    { t: 0.35, dx: 22, dy: 3, dz: -25, rx: 10.2, ry: 3.9, rz: 9.5, r0: 2.2, frost: 0.38 },
    { t: 0.46, dx: 27, dy: 1, dz: 8, rx: 11.4, ry: 4.3, rz: 10.2, r0: 2.15, frost: 0.36 },
    { t: 0.54, dx: 22, dy: 2, dz: -24, rx: 9.8, ry: 3.8, rz: 9.2, r0: 1.9, frost: 0.44 },
    { t: 0.62, dx: 21, dy: 2, dz: 23, rx: 9.8, ry: 3.8, rz: 9.0, r0: 1.85, frost: 0.34 },
    { t: 0.72, dx: 20, dy: 2, dz: -13, rx: 9.4, ry: 3.6, rz: 8.4, r0: 1.6, frost: 0.46 },
    { t: 0.80, dx: 18, dy: 3, dz: 14, rx: 8.8, ry: 3.5, rz: 7.8, r0: 1.4, frost: 0.50 },
    { t: 0.90, dx: 15, dy: 3, dz: -3, rx: 8.2, ry: 3.4, rz: 7.2, r0: 1.15, frost: 0.54 },
  ];

  for (let i = 0; i < boughTiers.length; i += 1) {
    const bt = boughTiers[i];
    const anc = trunkSamples[clamp(Math.round(bt.t * (trunkSamples.length - 1)), 6, trunkSamples.length - 1)];
    const mid = [anc[0] + bt.dx * 0.52, anc[1] - 3.0 + bt.dy * 0.4, anc[2] + bt.dz * 0.56];
    const tip = [anc[0] + bt.dx, anc[1] + bt.dy, anc[2] + bt.dz];
    const bPts = [[anc[0], anc[1], anc[2]], mid, tip];
    const lSamples = drawSplineLimb(g, bPts, bt.r0, 0.55, larchBarkSample, 22);

    const subMid = lSamples[Math.floor(lSamples.length * 0.55)];
    addWindsweptNeedlePad(g, [subMid[0] + 1, subMid[1] + 2, subMid[2]], bt.rx * 0.72, bt.ry * 0.85, bt.rz * 0.78, 300 + i * 19, bt.frost);
    addWindsweptNeedlePad(g, [tip[0], tip[1] + 1, tip[2]], bt.rx, bt.ry, bt.rz, 100 + i * 29, bt.frost);
  }

  const apex = trunkSamples[trunkSamples.length - 1];
  addWindsweptNeedlePad(g, [apex[0] + 2, apex[1] + 1, apex[2]], 8.4, 3.6, 7.2, 541, 0.55);

  g.pruneFloatingVoxels({ policy: 'largest_component' });

  return finish(ITEM_ID, g, opts, {
    category: 'flora',
    subGroup: 'highland_windswept_larch',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: ITEM_ID,
  name: 'Windswept Alpine Larch',
  nameZh: '风雕高寒金落叶松',
  category: 'flora',
  subGroup: 'highland_windswept_larch',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
