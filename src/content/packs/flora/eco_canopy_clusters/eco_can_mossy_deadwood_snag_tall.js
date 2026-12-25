/**
 * eco_can_mossy_deadwood_snag_tall.js
 * Tall weathered silver-grey standing deadwood snag with broken skeletal limbs,
 * peeling bark ridges, moss-draped lower trunk, and grounded root flare.
 *
 * Voxel scale: 0.0625m (16 voxels = 1.0m)
 * Strictly dry-shell, canonical material keys only, connected to y = 0.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_mossy_deadwood_snag_tall';
const VOXEL_SIZE = 0.0625;
const DIM_X = 60;
const DIM_Y = 92;
const DIM_Z = 60;
const CX = 30;
const CZ = 30;

const SILVER_DEADWOOD_PALETTE = [
  0x363432, 0x45423f, 0x54504c, 0x64605b,
  0x74706a, 0x858079, 0x959089, 0xa49f97,
  0xb2ada4, 0x4a4037,
];

const SPLINTER_ENDGRAIN_PALETTE = [
  0x7c654c, 0x90775b, 0xa48a6b, 0xb89e7e,
  0xc9b293, 0x6b5742,
];

const MOSS_PALETTE = [
  0x22361e, 0x2b4224, 0x355029, 0x405e2e,
  0x4b6d34, 0x577b39, 0x658a40, 0x739848,
  0x5e7a4a, 0x718c59, 0x819c66, 0x8faf58,
  0x4d7330, 0x60873a,
];

const SOIL_PALETTE = [
  0x33281f, 0x403226, 0x4d3c2d, 0x594635,
];

const STONE_PALETTE = [
  0x616360, 0x70736f, 0x80837e, 0x525551,
];

const FUNGI_PALETTE = [
  0x8c7054, 0xa6896b, 0xbfa385, 0xd4be9f,
];

function hash3(x, y, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(arr, t) {
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor(t * arr.length)));
  return arr[idx];
}

function placeFernTuft(g, bx, by, bz, seed) {
  const fronds = 5;
  for (let f = 0; f < fronds; f += 1) {
    const a = (f / fronds) * Math.PI * 2 + seed * 0.37;
    const len = 4.2 + hash3(bx, by, bz, seed + f) * 2.4;
    const pts = [];
    for (let s = 0; s <= 4; s += 1) {
      const t = s / 4;
      const r = t * len;
      const h = Math.sin(t * Math.PI * 0.85) * 3.8 + t * 0.8;
      pts.push([
        bx + Math.cos(a) * r,
        by + h,
        bz + Math.sin(a) * r,
      ]);
    }
    strand(g, pts, (x, y, z) => {
      const n = hash3(x, y, z, seed + f * 11);
      return pick(MOSS_PALETTE.slice(3), Math.min(0.99, 0.25 + (y - by) * 0.14 + n * 0.25));
    }, 0, 'foliage');
  }
}

function addBrokenLimb(g, pts, radii, seed) {
  const spine = pts.map((p, i) => ({
    x: p[0], y: p[1], z: p[2],
    rx: radii[i], ry: radii[i], rz: radii[i],
  }));
  g.sculptTaperedSpine(spine, {
    matKey: 'timber',
    stepsPerSeg: 8,
    colorFn: (x, y, z, t, dx, dy) => {
      const n = hash3(x, y, z, seed);
      const ridge = Math.sin((x - z) * 0.7 + y * 0.3) * 0.14;
      const weathered = 0.34 + t * 0.32 + dy * 0.18 + ridge + (n - 0.5) * 0.22;
      return pick(SILVER_DEADWOOD_PALETTE, Math.max(0, Math.min(0.99, weathered)));
    },
  });
  // Splintered endgrain break at the tip
  const tip = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  const dirX = tip[0] - prev[0];
  const dirY = tip[1] - prev[1];
  const dirZ = tip[2] - prev[2];
  const norm = Math.max(1, Math.hypot(dirX, dirY, dirZ));
  const ux = dirX / norm, uy = dirY / norm, uz = dirZ / norm;
  for (let s = 0; s < 3; s += 1) {
    const ox = tip[0] + ux * (s * 0.9) + (s === 1 ? 0.6 : -0.4);
    const oy = tip[1] + uy * (s * 0.9) + (s === 2 ? 0.5 : 0);
    const oz = tip[2] + uz * (s * 0.9);
    g.set(Math.round(ox), Math.round(oy), Math.round(oz), pick(SPLINTER_ENDGRAIN_PALETTE, 0.35 + s * 0.22), 'endgrain');
  }
}

function buildSnagGrid() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // 1. Grounded loam & stone base mound at y = 0
  for (let z = 8; z < DIM_Z - 8; z += 1) {
    for (let x = 8; x < DIM_X - 8; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const maxR = 17.5 + Math.sin(x * 0.28 + z * 0.19) * 2.4;
      if (dist > maxR) continue;
      const moundH = Math.max(1, Math.round((1 - (dist / maxR) ** 1.55) * 4.2 + Math.sin(x * 0.5) * 0.6));
      for (let y = 0; y < moundH; y += 1) {
        const n = hash3(x, y, z, 13);
        if (y === moundH - 1 && dist > 7 && n > 0.38) {
          g.set(x, y, z, pick(MOSS_PALETTE, 0.15 + n * 0.45), 'foliage');
        } else {
          g.set(x, y, z, pick(SOIL_PALETTE, n * 0.95), 'soil');
        }
      }
    }
  }

  // Anchor stones around root flare
  const stones = [
    { x: CX + 9, y: 2, z: CZ + 7, rx: 3.1, ry: 2.0, rz: 2.5 },
    { x: CX - 10, y: 2, z: CZ - 6, rx: 2.8, ry: 1.9, rz: 2.4 },
    { x: CX + 4, y: 1, z: CZ - 11, rx: 2.5, ry: 1.7, rz: 2.1 },
  ];
  for (const s of stones) {
    g.ellipsoid(s.x, s.y, s.z, s.rx, s.ry, s.rz, (x, y, z, dx, dy) => {
      const n = hash3(x, y, z, 53);
      if (dy > 0.38 && n > 0.32) return pick(MOSS_PALETTE, 0.2 + n * 0.4);
      return pick(STONE_PALETTE, Math.max(0, Math.min(0.99, 0.28 + dy * 0.35 + (n - 0.5) * 0.3)));
    }, 'stone');
  }

  // 2. Six spreading gnarled roots anchored into y = 0
  const rootAngles = [0.22, 1.25, 2.38, 3.35, 4.42, 5.48];
  const rootLens = [15.5, 13.5, 16.5, 14.0, 15.0, 13.0];
  for (let i = 0; i < rootAngles.length; i += 1) {
    const a = rootAngles[i];
    const len = rootLens[i];
    const pts = [];
    for (let s = 0; s <= 5; s += 1) {
      const t = s / 5;
      const ang = a + Math.sin(t * Math.PI) * (i % 2 === 0 ? 0.16 : -0.15);
      const r = 4.2 + t * (len - 3.5);
      const px = CX + Math.cos(ang) * r;
      const pz = CZ + Math.sin(ang) * r;
      const py = t < 0.3 ? 9.5 * (1 - t * 1.6) : Math.max(0.5, (1 - t) * 5.8);
      const rad = 2.4 * (1 - t * 0.58);
      pts.push({ x: px, y: py, z: pz, rx: rad, ry: rad * 1.2, rz: rad });
    }
    g.sculptTaperedSpine(pts, {
      matKey: 'timber',
      stepsPerSeg: 7,
      colorFn: (x, y, z, t, dx, dy) => {
        const n = hash3(x, y, z, 77 + i);
        return pick(SILVER_DEADWOOD_PALETTE, Math.max(0, Math.min(0.99, 0.22 + t * 0.25 + dy * 0.2 + (n - 0.5) * 0.25)));
      },
    });
    for (const p of pts) {
      for (let yy = 0; yy <= Math.ceil(p.y); yy += 1) {
        g.set(Math.round(p.x), yy, Math.round(p.z), pick(SILVER_DEADWOOD_PALETTE, 0.18 + hash3(p.x, yy, p.z, 19) * 0.28), 'timber');
      }
    }
  }

  // 3. Tall weathered leaning deadwood trunk with twisted peeling bark ridges
  const trunkSpine = [
    { x: CX, y: 0, z: CZ, rx: 6.2, ry: 3.0, rz: 5.9 },
    { x: CX + 0.4, y: 12, z: CZ + 0.3, rx: 5.1, ry: 3.0, rz: 4.9 },
    { x: CX + 1.1, y: 26, z: CZ - 0.4, rx: 4.5, ry: 3.0, rz: 4.3 },
    { x: CX + 2.0, y: 42, z: CZ - 1.2, rx: 3.9, ry: 3.0, rz: 3.7 },
    { x: CX + 2.4, y: 58, z: CZ - 1.7, rx: 3.2, ry: 3.0, rz: 3.0 },
    { x: CX + 1.8, y: 71, z: CZ - 1.2, rx: 2.3, ry: 2.8, rz: 2.2 },
    { x: CX + 1.2, y: 81, z: CZ - 0.8, rx: 1.2, ry: 2.4, rz: 1.1 },
  ];
  g.sculptTaperedSpine(trunkSpine, {
    matKey: 'timber',
    stepsPerSeg: 14,
    colorFn: (x, y, z, t) => {
      const ang = Math.atan2(z - CZ, x - CX);
      // Twisted peeling bark grain
      const twist = Math.sin(ang * 11 + y * 0.13) * 0.5 + 0.5;
      const n = hash3(x, y, z, 113);
      // Higher trunk is more sun-bleached silver-grey
      const bleached = 0.22 + t * 0.52 + twist * 0.18 + (n - 0.5) * 0.18;
      return pick(SILVER_DEADWOOD_PALETTE, Math.max(0, Math.min(0.99, bleached)));
    },
  });

  // Sloughing vertical bark ridges & peeled pale heartwood strips
  for (let y = 8; y <= 62; y += 1) {
    const t = y / 81;
    const tcx = CX + (t < 0.5 ? t * 4.0 : 2.0 - (t - 0.5) * 1.6);
    const tcz = CZ + (t < 0.5 ? -t * 2.4 : -1.2 + (t - 0.5) * 0.8);
    const r = 6.0 - t * 4.2;
    for (let k = 0; k < 5; k += 1) {
      const ang = k * 1.26 + y * 0.035;
      const px = Math.round(tcx + Math.cos(ang) * (r + 0.5));
      const pz = Math.round(tcz + Math.sin(ang) * (r + 0.5));
      const isPeelGap = (k === 1 && y > 24 && y < 44) || (k === 3 && y > 38 && y < 56);
      if (isPeelGap) {
        g.set(px, y, pz, pick(SPLINTER_ENDGRAIN_PALETTE, 0.45 + hash3(px, y, pz, 149) * 0.35), 'endgrain');
      } else {
        g.set(px, y, pz, pick(SILVER_DEADWOOD_PALETTE, 0.1 + hash3(px, y, pz, 157) * 0.35), 'timber');
      }
    }
  }

  // Hollowed knot / woodpecker cavity carved on mid-lower front trunk
  const cavX = CX + 1;
  const cavY = 30;
  const cavZ = CZ + 4;
  g.ellipsoid(cavX, cavY, cavZ, 2.2, 3.0, 2.2, 0x000000, 'timber');
  // Clear cavity cells manually and frame rim with endgrain
  for (let y = cavY - 3; y <= cavY + 3; y += 1) {
    for (let z = cavZ - 1; z <= cavZ + 3; z += 1) {
      for (let x = cavX - 2; x <= cavX + 2; x += 1) {
        const d = Math.hypot((x - cavX) / 1.8, (y - cavY) / 2.6, (z - cavZ) / 2.0);
        if (d <= 0.92) {
          g.clear(x, y, z);
        } else if (d <= 1.22 && g.isSolid(x, y, z)) {
          g.set(x, y, z, pick(SPLINTER_ENDGRAIN_PALETTE, 0.25 + hash3(x, y, z, 181) * 0.4), 'endgrain');
        }
      }
    }
  }

  // Secondary jagged splintered crown spire
  addBrokenLimb(g, [
    [CX + 2, 68, CZ - 1],
    [CX - 2, 74, CZ + 1],
    [CX - 4, 79, CZ + 2],
  ], [1.9, 1.3, 0.7], 211);

  // Tall crown splinter tip
  strand(g, [
    [CX + 1, 79, CZ - 1],
    [CX + 2, 85, CZ - 1],
    [CX + 1, 88, CZ - 2],
  ], (x, y, z) => pick(SPLINTER_ENDGRAIN_PALETTE, 0.4 + hash3(x, y, z, 227) * 0.5), 0, 'endgrain');

  // 4. Dramatic broken skeletal limbs at staggered heights & azimuths
  // Lower heavy broken limb right
  addBrokenLimb(g, [
    [CX + 2, 24, CZ],
    [CX + 8, 26, CZ + 4],
    [CX + 14, 24, CZ + 8],
    [CX + 18, 27, CZ + 10],
  ], [2.4, 1.8, 1.2, 0.7], 233);
  addBrokenLimb(g, [
    [CX + 12, 25, CZ + 7],
    [CX + 15, 31, CZ + 6],
    [CX + 17, 34, CZ + 4],
  ], [1.2, 0.85, 0.6], 241);

  // Mid-lower skeletal bough left
  addBrokenLimb(g, [
    [CX, 34, CZ - 1],
    [CX - 7, 37, CZ - 4],
    [CX - 14, 41, CZ - 7],
    [CX - 19, 46, CZ - 8],
  ], [2.2, 1.65, 1.1, 0.65], 251);
  addBrokenLimb(g, [
    [CX - 11, 39, CZ - 6],
    [CX - 12, 46, CZ - 1],
    [CX - 14, 50, CZ + 2],
  ], [1.1, 0.8, 0.55], 263);

  // Mid-upper sweeping snag bough front-left
  addBrokenLimb(g, [
    [CX + 1, 48, CZ],
    [CX - 5, 51, CZ + 6],
    [CX - 11, 56, CZ + 10],
    [CX - 14, 61, CZ + 12],
  ], [1.9, 1.35, 0.95, 0.6], 271);

  // Upper broken stub rear-right
  addBrokenLimb(g, [
    [CX + 2, 56, CZ - 2],
    [CX + 9, 60, CZ - 6],
    [CX + 15, 65, CZ - 9],
  ], [1.8, 1.25, 0.75], 281);

  // High jagged fork right
  addBrokenLimb(g, [
    [CX + 2, 64, CZ - 1],
    [CX + 7, 68, CZ + 3],
    [CX + 11, 74, CZ + 5],
  ], [1.5, 1.0, 0.6], 293);

  // Short dead stub rear
  addBrokenLimb(g, [
    [CX + 1, 40, CZ - 2],
    [CX + 4, 43, CZ - 9],
    [CX + 6, 46, CZ - 12],
  ], [1.6, 1.1, 0.65], 307);

  // 5. Lush moss-draped lower trunk, root saddles, and upper horizontal limb faces
  for (let y = 58; y >= 1; y -= 1) {
    for (let z = 8; z < DIM_Z - 8; z += 1) {
      for (let x = 8; x < DIM_X - 8; x += 1) {
        if (!g.isSolid(x, y, z) || g.isSolid(x, y + 1, z)) continue;
        const n = hash3(x, y, z, 331);
        const heightFade = Math.max(0.06, 1 - y / 48);
        const northBonus = z < CZ ? 0.22 : 0;
        const prob = 0.20 + heightFade * 0.45 + northBonus;
        if (n < prob && y + 1 < DIM_Y) {
          const tone = Math.max(0.02, Math.min(0.95, 0.12 + hash3(x, y + 1, z, 347) * 0.48));
          g.set(x, y + 1, z, pick(MOSS_PALETTE, tone), 'foliage');
        }
      }
    }
  }

  // Hanging moss drapes on the shaded lower trunk
  for (let y = 10; y <= 34; y += 1) {
    for (let z = CZ - 8; z <= CZ; z += 1) {
      for (let x = CX - 8; x <= CX + 8; x += 1) {
        if (!g.isSolid(x, y, z)) continue;
        if (!g.isSolid(x, y, z - 1) && hash3(x, y, z, 367) < 0.26) {
          g.set(x, y, z - 1, pick(MOSS_PALETTE, 0.1 + hash3(x, y, z, 373) * 0.42), 'foliage');
        }
      }
    }
  }

  // 6. Dry weathered shelf fungi along lower shaded flank
  const fungi = [
    { x: CX + 5, y: 16, z: CZ - 4, rx: 2.5, ry: 0.65, rz: 2.0 },
    { x: CX + 6, y: 19, z: CZ - 2, rx: 2.0, ry: 0.6, rz: 1.6 },
    { x: CX - 5, y: 21, z: CZ - 4, rx: 2.2, ry: 0.6, rz: 1.8 },
  ];
  for (const f of fungi) {
    g.ellipsoid(f.x, f.y, f.z, f.rx, f.ry, f.rz, (x, y, z, dx, dy, dz) => {
      return pick(FUNGI_PALETTE, Math.min(0.99, Math.hypot(dx, dz) * 0.8 + hash3(x, y, z, 389) * 0.2));
    }, 'endgrain');
  }

  // Small surviving woodland fern tufts at the grounded root base
  placeFernTuft(g, CX + 9, 3, CZ + 9, 409);
  placeFernTuft(g, CX - 10, 2, CZ + 5, 421);

  g.pruneFloatingVoxels();
  return g;
}

export function build(opts = {}) {
  const g = buildSnagGrid();
  return finish(ITEM_ID, g, opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Weathered Mossy Deadwood Snag',
  nameZh: '风化苔皮枯立木残干',
  category: 'flora',
  subGroup: 'deadwood',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
});

export default entry;
