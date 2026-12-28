/**
 * @file src/content/packs/flora/biome_understory_and_shrubs/flr_und_badlands_saguaro_and_agave.js
 * Sub-biome understory ground cluster (`flr_und_badlands_saguaro_and_agave`):
 * Fluted ribbed desert candelabra cactus (~2.8m x 2.4m x 3.8m) with offset twin curved arms
 * and subtle juvenile elbow rising beside spiky glaucous blue-green rosette agave clusters
 * and sun-baked stratified ochre canyon rocks (for `amber_canyon_badlands` / `red_mesa`).
 * Zero Three.js imports, zero non-canonical materials, grounded cleanly at y = 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'flr_und_badlands_saguaro_and_agave';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.03125; // 32 voxels = 1.0 m
const DIM_X = 98;
const DIM_Y = 128;
const DIM_Z = 86;
const CX = 49;
const CZ = 43;

const CANONICAL_MATS = ['sand', 'stone', 'soil', 'foliage', 'timber', 'endgrain'];

// Stratified red-ochre badlands sandstone & desert gravel palette
const MESA_STONE = [0x823e27, 0x9b4d2e, 0xb35d35, 0xc97340, 0xd88e56, 0x945036];
const SAND_TONES = [0xb88654, 0xc89864, 0xd6aa76, 0xa37345];
const DESERT_SOIL = [0x6e432b, 0x7f5033, 0x5c3622];

// Fluted saguaro ribbed skin (cool teal-olive valley shadows -> sunlit sage-jade crests)
const CACTUS_VALLEY = [0x244627, 0x2f5830];
const CACTUS_RIDGE = [0x3c6b39, 0x4b7f42, 0x5c944c, 0x6ea658];
const CACTUS_BLOSSOM = [0xe8d59a, 0xdcb963, 0xe69f3e];

// Glaucous powdery blue-green agave rosette palette
const AGAVE_BASE = [0x264b4b, 0x315f5e];
const AGAVE_BODY = [0x3d7370, 0x4d8882, 0x609e95, 0x76b2a6];
const AGAVE_EDGE = [0xc9c49d, 0xbfb58c];
const SPINE_WOOD = [0x4c3525, 0x634631, 0x826c56];
const CALLUS_GRAIN = [0x9e845c, 0x876f4b, 0xb29a6f];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 11) {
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

function buildCanyonBase(g) {
  // Sun-baked ochre gravel plinth with solid y = 0..1 grounding
  for (let z = 6; z < DIM_Z - 6; z += 1) {
    for (let x = 6; x < DIM_X - 6; x += 1) {
      const nx = (x - CX) / 39;
      const nz = (z - CZ) / 33;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.8) * 0.12 + Math.cos(ang * 4 - 0.5) * 0.08;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1.0 - d2 / 0.96, 0, 1);
      const ripple = Math.sin(x * 0.22 + z * 0.14) * 0.65;
      const h = Math.max(0, Math.round(edge * 4.0 + ripple * edge));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const wave = Math.sin(x * 0.16 + z * 0.22) * 0.5 + Math.cos(x * 0.09 - z * 0.14) * 0.35;
          const f = hash3(x, y, z, 71);
          if (wave > -0.18) {
            g.set(x, y, z, SAND_TONES[clamp(Math.floor((0.45 + wave * 0.4 + (f - 0.5) * 0.2) * SAND_TONES.length), 0, SAND_TONES.length - 1)], 'sand');
          } else {
            g.set(x, y, z, DESERT_SOIL[Math.floor(f * DESERT_SOIL.length)], 'soil');
          }
        } else {
          g.set(x, y, z, DESERT_SOIL[Math.floor(hash3(x, y, z, 89) * DESERT_SOIL.length)], 'soil');
        }
      }
    }
  }

  // Stepped sedimentary amber canyon sandstone slabs (horizontal strata courses!)
  const slabs = [
    { cx: CX + 20, cz: CZ - 12, rx: 14, rz: 11, h: 19, stepTop: 0.72, seed: 19 },
    { cx: CX + 13, cz: CZ + 14, rx: 10, rz: 9, h: 11, stepTop: 0.64, seed: 37 },
    { cx: CX - 22, cz: CZ - 11, rx: 11, rz: 9, h: 14, stepTop: 0.68, seed: 59 },
    { cx: CX - 18, cz: CZ + 16, rx: 8.5, rz: 7.5, h: 8, stepTop: 0.62, seed: 83 },
  ];
  for (const s of slabs) {
    for (let y = 0; y <= s.h; y += 1) {
      const fy = y / s.h;
      // Distinct terraced canyon ledges every ~5 voxels
      const terrace = fy < 0.38 ? 1.0 : fy < s.stepTop ? 0.80 : 0.60;
      const bandIdx = Math.floor(y / 3 + Math.sin(s.seed) * 2) % MESA_STONE.length;
      const rMaxX = Math.ceil(s.rx * terrace + 2);
      const rMaxZ = Math.ceil(s.rz * terrace + 2);
      for (let dz = -rMaxZ; dz <= rMaxZ; dz += 1) {
        for (let dx = -rMaxX; dx <= rMaxX; dx += 1) {
          const ang = Math.atan2(dz, dx);
          const facet = 1.0 + Math.cos(ang * 4 + s.seed) * 0.14 + Math.sin(ang * 3 - s.seed * 0.5) * 0.10;
          const d = (dx / (s.rx * terrace * facet)) ** 2 + (dz / (s.rz * terrace * facet)) ** 2;
          if (d <= 0.98) {
            const vx = Math.round(s.cx + dx);
            const vz = Math.round(s.cz + dz);
            if (!g.inBounds(vx, y, vz)) continue;
            const isDust = (y === s.h || (fy > 0.36 && fy < 0.42 && d > 0.72)) && hash3(vx, y, vz, s.seed) > 0.55;
            g.set(
              vx,
              y,
              vz,
              isDust ? SAND_TONES[2] : MESA_STONE[Math.abs(bandIdx) % MESA_STONE.length],
              isDust ? 'sand' : 'stone'
            );
          }
        }
      }
    }
  }
}

// Sculpt fluted ribbed saguaro column along a Catmull-Rom spline with spines along rib crests
function buildFlutedSaguaroSegment(g, pts, r0, r1, ribs, isMainTrunk, seed) {
  const steps = isMainTrunk ? 200 : 130;
  const spine = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = evalCatmullRom(pts, t);
    const prevP = evalCatmullRom(pts, Math.max(0, t - 0.015));
    const nextP = evalCatmullRom(pts, Math.min(1, t + 0.015));
    let tx = nextP[0] - prevP[0];
    let ty = nextP[1] - prevP[1];
    let tz = nextP[2] - prevP[2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    tx /= tl; ty /= tl; tz /= tl;
    // Slight realistic cactus swell mid-height and rounded dome apex
    const dome = t > 0.92 ? Math.sqrt(Math.max(0.08, 1 - ((t - 0.92) / 0.08) ** 2)) : 1.0;
    const swell = isMainTrunk ? (1.0 + Math.sin(t * Math.PI * 0.85) * 0.14) : 1.0;
    const r = (r0 + (r1 - r0) * t) * swell * dome;
    spine.push({ p, tan: [tx, ty, tz], r, t });
  }

  for (let i = 0; i < spine.length; i += 1) {
    const { p, tan, r, t } = spine[i];
    // Orthonormal basis perpendicular to local tangent
    const ref = Math.abs(tan[1]) < 0.85 ? [0, 1, 0] : [1, 0, 0];
    let ux = tan[1] * ref[2] - tan[2] * ref[1];
    let uy = tan[2] * ref[0] - tan[0] * ref[2];
    let uz = tan[0] * ref[1] - tan[1] * ref[0];
    const ul = Math.hypot(ux, uy, uz) || 1;
    ux /= ul; uy /= ul; uz /= ul;
    const vx = tan[1] * uz - tan[2] * uy;
    const vy = tan[2] * ux - tan[0] * uz;
    const vz = tan[0] * uy - tan[1] * ux;

    if (i > 0) {
      bridgeLine(g, spine[i - 1].p, p, () => ({ color: CACTUS_VALLEY[0], mat: 'foliage' }));
    }

    const ir = Math.ceil(r + 2.2);
    const fluteAmp = (t > 0.94 ? 0.35 : 1.35) * (r / 7.2);
    for (let du = -ir; du <= ir; du += 1) {
      for (let dv = -ir; dv <= ir; dv += 1) {
        const theta = Math.atan2(dv, du);
        const rad = Math.hypot(du, dv);
        const ribWave = Math.cos(theta * ribs + seed * 0.3);
        const maxR = r + ribWave * fluteAmp;
        if (rad > maxR) continue;
        const gx = Math.round(p[0] + ux * du + vx * dv);
        const gy = Math.round(p[1] + uy * du + vy * dv);
        const gz = Math.round(p[2] + uz * du + vz * dv);
        if (!g.inBounds(gx, gy, gz) || gy < 0) continue;

        // Woody pale basal callusing on oldest bottom 12% of main trunk
        if (isMainTrunk && t < 0.10 + Math.sin(theta * 5) * 0.025 && rad > maxR - 1.5) {
          g.set(gx, gy, gz, CALLUS_GRAIN[Math.floor(hash3(gx, gy, gz, 113) * CALLUS_GRAIN.length)], 'endgrain');
        } else if (ribWave < -0.25) {
          const vi = clamp(Math.floor((0.45 + (ribWave + 1) * 0.35 + (hash3(gx, gy, gz, 131) - 0.5) * 0.25) * CACTUS_VALLEY.length), 0, CACTUS_VALLEY.length - 1);
          g.set(gx, gy, gz, CACTUS_VALLEY[vi], 'foliage');
        } else {
          const sunBias = (gx - p[0]) * 0.04 + (gz - p[2]) * 0.02 + t * 0.20;
          const ri = clamp(Math.floor((0.35 + ribWave * 0.42 + sunBias) * CACTUS_RIDGE.length), 0, CACTUS_RIDGE.length - 1);
          g.set(gx, gy, gz, CACTUS_RIDGE[ri], 'foliage');
        }
        // Solid vertical 6-connectivity overlap inside fluted ribs (prevents diagonal-only breaks)
        if (isMainTrunk && rad < maxR - 0.5 && gy > 0 && g.inBounds(gx, gy - 1, gz) && !g.isSolid(gx, gy - 1, gz)) {
          g.set(gx, gy - 1, gz, CACTUS_VALLEY[0], 'foliage');
        }
      }
    }

    // Delicate staggered single-voxel spine areole specks along vertical rib crests (zero horizontal belt hoops!)
    if (t > 0.14 && t < 0.93) {
      for (let k = 0; k < ribs; k += 1) {
        if ((i + k * 5) % 11 !== 0) continue;
        const theta = (k / ribs) * Math.PI * 2 - (seed * 0.3) / ribs;
        const crestR = r + fluteAmp + 0.18;
        const du = Math.cos(theta) * crestR;
        const dv = Math.sin(theta) * crestR;
        const sx = Math.round(p[0] + ux * du + vx * dv);
        const sy = Math.round(p[1] + uy * du + vy * dv);
        const sz = Math.round(p[2] + uz * du + vz * dv);
        if (g.inBounds(sx, sy, sz) && (g.isSolid(sx - 1, sy, sz) || g.isSolid(sx + 1, sy, sz) || g.isSolid(sx, sy, sz - 1) || g.isSolid(sx, sy, sz + 1) || g.isSolid(sx, sy - 1, sz) || g.isSolid(sx, sy + 1, sz))) {
          g.set(sx, sy, sz, CALLUS_GRAIN[2], 'endgrain');
        }
      }
    }
  }

  // Crown ring of creamy-gold desert cactus blossom buds on top dome
  const apex = spine[spine.length - 1].p;
  for (let b = 0; b < 5; b += 1) {
    const ba = (b / 5) * Math.PI * 2 + seed;
    const bx = Math.round(apex[0] + Math.cos(ba) * 2.2);
    const by = Math.round(apex[1] + 1);
    const bz = Math.round(apex[2] + Math.sin(ba) * 2.2);
    if (g.inBounds(bx, by - 1, bz)) g.set(bx, by - 1, bz, CACTUS_RIDGE[2], 'foliage');
    if (g.inBounds(bx, by, bz)) g.set(bx, by, bz, CACTUS_BLOSSOM[b % 2], 'foliage');
    if (g.inBounds(bx, by + 1, bz)) g.set(bx, by + 1, bz, CACTUS_BLOSSOM[b === 0 ? 2 : 0], 'foliage');
  }
}

function surfaceY(g, x, z) {
  for (let y = 26; y >= 1; y -= 1) {
    if (g.isSolid(x, y, z)) return y;
  }
  return 2;
}

// Multi-ring golden-angle spiky glaucous blue-green agave rosette
function addAgaveRosette(g, ox, oz, scale, seed) {
  const by = surfaceY(g, ox, oz);
  // Solid fleshy heart core rooted firmly into gravel
  g.ellipsoid(ox, by + 1.5, oz, 2.8 * scale, 2.8 * scale, 2.8 * scale, AGAVE_BASE[0], 'foliage');

  const rings = [
    { count: 6, elev: 1.18, len: 13.5 * scale, w: 2.3 * scale, phase: 0.2 },
    { count: 9, elev: 0.72, len: 18.0 * scale, w: 3.1 * scale, phase: 0.75 },
    { count: 11, elev: 0.30, len: 20.5 * scale, w: 3.4 * scale, phase: 1.32 },
  ];

  for (let ri = 0; ri < rings.length; ri += 1) {
    const ring = rings[ri];
    for (let i = 0; i < ring.count; i += 1) {
      const ang = (i / ring.count) * Math.PI * 2 + ring.phase + seed * 0.4 + (hash2(i, ri, seed) - 0.5) * 0.14;
      const len = ring.len * (0.9 + hash2(i, seed, 41 + ri) * 0.2);
      const cosE = Math.cos(ring.elev);
      const sinE = Math.sin(ring.elev);

      const p0 = [ox + Math.cos(ang) * 1.4, by + 1.2, oz + Math.sin(ang) * 1.4];
      const p1 = [ox + Math.cos(ang) * len * cosE * 0.45, by + 1.8 + len * sinE * 0.58, oz + Math.sin(ang) * len * cosE * 0.45];
      const p2 = [ox + Math.cos(ang) * len * cosE * 0.85, by + 1.8 + len * sinE * 0.90, oz + Math.sin(ang) * len * cosE * 0.85];
      const p3 = [ox + Math.cos(ang) * len * cosE * 1.08, by + 1.8 + len * sinE * 1.02 + 1.2, oz + Math.sin(ang) * len * cosE * 1.08];

      const px = -Math.sin(ang);
      const pz = Math.cos(ang);
      const steps = Math.max(16, Math.round(len));

      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const pt = evalCatmullRom([p0, p1, p2, p3], t);
        // Thick dagger base tapering steeply to needle tip
        const halfW = ring.w * Math.pow(1 - t, 0.72);
        const thick = t < 0.35 ? 2 : 1;

        if (s > 0) {
          const prev = evalCatmullRom([p0, p1, p2, p3], (s - 1) / steps);
          bridgeLine(g, prev, pt, () => ({
            color: t > 0.88 ? SPINE_WOOD[0] : AGAVE_BODY[clamp(Math.floor(t * AGAVE_BODY.length), 0, AGAVE_BODY.length - 1)],
            mat: t > 0.88 ? 'timber' : 'foliage',
          }));
        }

        const hwInt = Math.floor(halfW);
        for (let w = -hwInt; w <= hwInt; w += 1) {
          const isEdge = Math.abs(w) === hwInt && hwInt >= 1 && s % 3 === 1 && t < 0.82;
          const cupLift = hwInt > 0 ? (Math.abs(w) / hwInt) * 0.75 : 0;
          for (let ty = 0; ty < thick; ty += 1) {
            const vx = Math.round(pt[0] + px * w);
            const vy = Math.round(pt[1] + cupLift - ty);
            const vz = Math.round(pt[2] + pz * w);
            if (!g.inBounds(vx, vy, vz)) continue;
            if (isEdge) {
              g.set(vx, vy, vz, AGAVE_EDGE[s % 2], 'sand');
            } else if (t < 0.22) {
              g.set(vx, vy, vz, AGAVE_BASE[ty > 0 ? 0 : 1], 'foliage');
            } else {
              const shade = clamp(0.18 + t * 0.65 + (Math.abs(w) / Math.max(1, hwInt)) * 0.22, 0, 0.99);
              g.set(vx, vy, vz, AGAVE_BODY[Math.floor(shade * AGAVE_BODY.length)], 'foliage');
            }
          }
        }
      }
    }
  }
}

function addDryBunchgrass(g, ox, oz, blades, len, seed) {
  const by = surfaceY(g, ox, oz);
  for (let i = 0; i < blades; i += 1) {
    const a = (i / blades) * Math.PI * 2 + seed * 0.7 + (hash2(i, seed, 17) - 0.5) * 0.4;
    const l = len * (0.72 + hash2(i, seed, 31) * 0.45);
    const p0 = [ox, Math.max(1, by - 1), oz];
    const p1 = [ox + Math.cos(a) * l * 0.35, by + l * 0.72, oz + Math.sin(a) * l * 0.35];
    const p2 = [ox + Math.cos(a) * l * 0.85, by + l * 0.65, oz + Math.sin(a) * l * 0.85];
    let prev = p0;
    for (let s = 1; s <= 10; s += 1) {
      const f = s / 10;
      const cur = evalCatmullRom([p0, p1, p2], f);
      bridgeLine(g, prev, cur, () => ({ color: SAND_TONES[f > 0.55 ? 2 : 0], mat: 'sand' }));
      prev = cur;
    }
  }
}

export function build(opts = {}) {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: CANONICAL_MATS,
  });

  buildCanyonBase(g);

  // Hero fluted candelabra saguaro trunk (~3.75m height = ~120 voxels)
  const mainBaseY = surfaceY(g, CX - 4, CZ - 2);
  buildFlutedSaguaroSegment(
    g,
    [
      [CX - 4, Math.max(1, mainBaseY - 2), CZ - 2],
      [CX - 3, 34, CZ - 1],
      [CX - 4, 68, CZ - 3],
      [CX - 3, 98, CZ - 2],
      [CX - 4, 118, CZ - 2],
    ],
    7.2,
    6.4,
    12,
    true,
    17
  );

  // Arm A (-X sweeping classic rounded elbow curving gracefully upward)
  buildFlutedSaguaroSegment(
    g,
    [
      [CX - 6, 48, CZ - 2],
      [CX - 18, 46, CZ - 1],
      [CX - 26, 56, CZ + 1],
      [CX - 28, 76, CZ + 2],
      [CX - 27, 94, CZ + 2],
    ],
    4.6,
    4.9,
    10,
    false,
    41
  );

  // Arm B (+X/+Z offset higher elbow reaching slightly wider for unmistakable candelabra silhouette)
  buildFlutedSaguaroSegment(
    g,
    [
      [CX + 1, 61, CZ - 1],
      [CX + 15, 60, CZ + 3],
      [CX + 23, 70, CZ + 5],
      [CX + 25, 89, CZ + 6],
      [CX + 24, 104, CZ + 5],
    ],
    4.5,
    4.7,
    10,
    false,
    73
  );

  // Small juvenile third arm sprouting high on -Z flank for unmistakable natural character
  buildFlutedSaguaroSegment(
    g,
    [
      [CX - 3, 76, CZ - 6],
      [CX - 1, 76, CZ - 15],
      [CX + 1, 82, CZ - 19],
      [CX + 2, 92, CZ - 20],
    ],
    3.5,
    3.4,
    8,
    false,
    97
  );

  // Spiky glaucous blue-green agave rosettes clustered around canyon rocks
  addAgaveRosette(g, CX + 13, CZ + 12, 0.92, 13);
  addAgaveRosette(g, CX - 20, CZ + 12, 0.72, 37);
  addAgaveRosette(g, CX + 18, CZ - 12, 0.56, 61);

  // Dry desert bunchgrass tufts peeking from strata crevices
  addDryBunchgrass(g, CX - 10, CZ + 21, 9, 11, 19);
  addDryBunchgrass(g, CX + 27, CZ + 2, 8, 10, 43);
  addDryBunchgrass(g, CX - 29, CZ - 4, 7, 9.5, 67);

  // Bleached desert deadwood snag resting against lower rock shelf
  const snagPts = [
    [CX + 2, 3, CZ + 6],
    [CX + 6, 7, CZ + 2],
    [CX + 10, 12, CZ - 3],
    [CX + 13, 15, CZ - 7],
  ];
  let prev = snagPts[0];
  for (let s = 1; s <= 18; s += 1) {
    const f = s / 18;
    const cur = evalCatmullRom(snagPts, f);
    bridgeLine(g, prev, cur, () => ({ color: SPINE_WOOD[f > 0.6 ? 2 : 1], mat: 'timber' }));
    if (s < 12) {
      g.set(Math.round(cur[0] + 1), Math.round(cur[1]), Math.round(cur[2]), SPINE_WOOD[1], 'timber');
    }
    prev = cur;
  }

  g.pruneFloatingVoxels({ policy: 'largest_component' });

  return finish(ITEM_ID, g, opts, {
    category: 'flora',
    subGroup: 'amber_canyon_badlands',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: ITEM_ID,
  name: 'Badlands Saguaro and Agave',
  nameZh: '赤岩巨柱仙人掌与龙舌兰',
  category: 'flora',
  subGroup: 'amber_canyon_badlands',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
