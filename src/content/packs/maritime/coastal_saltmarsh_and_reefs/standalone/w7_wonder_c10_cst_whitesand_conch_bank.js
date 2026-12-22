import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_whitesand_conch_bank';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 76;
const H = 42;
const D = 70;
const CX = 38;
const CZ = 35;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 5209) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9187) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 5209) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return (a + (b - a) * ux) + ((c - a) + (a - b - c + d) * ux) * uz;
}

function fbm2(x, z, seed = 5209) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.09 + 11.4, z * 2.09 - 9.2, seed + 19) * 0.28 +
    valueNoise2(x * 4.17 - 4.8, z * 4.17 + 16.3, seed + 41) * 0.16
  );
}

const PAL = {
  sandBright: [0xf1ebdc, 0xeae2cf, 0xe2d9c3],
  sandMid: [0xdccfba, 0xd4c6af, 0xcabca4],
  sandLow: [0xc1b299, 0xb7a88e],
  conchCream: [0xefe3d0, 0xe6d6be],
  conchPink: [0xe6a19c, 0xdc8d89, 0xf0b8b2],
  scallop: [0xe2c7a8, 0xd6b796, 0xecd5bc],
  driftwood: [0x9e9282, 0x8d8171, 0xaea291],
  seaGlassJade: [0x8eb8a8, 0x7ca696],
  seaGlassAmber: [0xcf9b5e, 0xc08a4c],
  seaOat: [0x9ba664, 0x8c9856, 0xc2b678],
};

const PAINT_DRIFTWOOD = paint('timber', PAL.driftwood[0]);
const PAINT_SEAOAT = paint('thatch', PAL.seaOat[0]);
const PAINT_SEAOAT_TIP = paint('thatch', PAL.seaOat[2]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_conch_bank_clue',
    kind: 'clue',
    label: 'Examine pink-lip queen conch shells and sea-glass drift',
    approachLocal: Object.freeze({ position: localVec(CX - 16, 2, CZ + 20), yaw: Math.PI * 0.85 }),
    contactLocal: Object.freeze({ position: localVec(CX - 8, 6, CZ + 6), yaw: Math.PI * 0.85 }),
    exitLocal: Object.freeze({ position: localVec(CX - 18, 2, CZ + 22), yaw: -Math.PI * 0.15 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'conch_bank_shell_clue',
      kind: 'clue',
      socket: 'sock_conch_bank_clue',
      at: localNominal(CX - 8, 6, CZ + 6),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.009,
  mistLayerHeightM: 0.45,
  sprayIntensity: 0.08,
  windDriftMps: 2.2,
  ambientWarmth: 0.72,
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'sand') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  const heights = new Int16Array(W * D);
  const idx = (x, z) => z * W + x;

  // 1. Dry white-sand crescent bank with wind-rippled surface
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const dx = (x - CX) / 33;
      const dz = (z - CZ) / 29;
      const dist = Math.hypot(dx, dz);
      const n = fbm2(x * 0.085, z * 0.085, 2203);
      const edge = 0.94 + (n - 0.5) * 0.22;
      if (dist > edge) continue;

      const crest = Math.max(0, 1 - Math.hypot((x - CX) / 26, (z - (CZ - 10)) / 18));
      const ripple = Math.sin(z * 0.52 + x * 0.14 + n * 2.4) * 0.55;
      const yTop = Math.max(1, Math.round(1.6 + crest * 7.8 + (1 - dist / edge) * 3.0 + ripple + (n - 0.5) * 1.4));
      heights[idx(x, z)] = yTop;

      for (let y = 0; y <= yTop; y++) {
        const hn = hash3i(x, y, z, 4049);
        const col = y >= yTop - 1 && yTop >= 5
          ? pick(PAL.sandBright, hn)
          : y <= 2
            ? pick(PAL.sandLow, hn)
            : pick(PAL.sandMid, hn);
        setV(x, y, z, col, 'sand');
      }
    }
  }

  // 2. Large spiral pink-lip queen conch helper
  const drawConch = (ox, oz, scale, yaw) => {
    const oy = heights[idx(Math.round(ox), Math.round(oz))] + 1;
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = t * Math.PI * 5.2;
      const rad = (0.6 + t * 3.1) * scale;
      const lx = (t - 0.42) * 7.4 * scale;
      const ly = Math.sin(ang) * rad * 0.58 + rad * 0.72;
      const lz = Math.cos(ang) * rad * 0.75;
      const wx = ox + lx * cy - lz * sy;
      const wz = oz + lx * sy + lz * cy;
      const col = t > 0.74
        ? pick(PAL.conchPink, hash2i(i, Math.round(ox), 71))
        : pick(PAL.conchCream, hash2i(i, Math.round(oz), 73));
      const brush = Math.max(1, Math.round((0.8 + t * 1.1) * scale));
      for (let bx = -brush; bx <= brush; bx++) {
        for (let bz = -brush; bz <= brush; bz++) {
          for (let by = -1; by <= 1; by++) {
            if (Math.hypot(bx, by, bz) <= brush + 0.15) {
              setV(wx + bx, oy + ly + by, wz + bz, col, 'sand');
            }
          }
        }
      }
    }
    for (let a = -6; a <= 6; a++) {
      const u = a / 6;
      const lx = 3.2 * scale;
      const lz = u * 2.8 * scale;
      const ly = (1.0 - u * u * 0.45) * 2.4 * scale;
      const wx = ox + lx * cy - lz * sy;
      const wz = oz + lx * sy + lz * cy;
      setV(wx, oy + ly, wz, PAL.conchPink[a & 1], 'sand');
      setV(wx, oy + ly - 1, wz, PAL.conchPink[2], 'sand');
    }
  };

  drawConch(CX - 9, CZ + 6, 1.15, 0.42);
  drawConch(CX + 11, CZ + 1, 0.92, -1.15);
  drawConch(CX - 1, CZ + 15, 0.78, 2.15);

  // 3. Ribbed scallop shells scattered across the dry sand
  const scallops = [
    [CX + 3, CZ + 8, 3.0],
    [CX - 18, CZ + 1, 2.6],
    [CX + 19, CZ + 10, 2.8],
    [CX - 12, CZ - 5, 2.4],
    [CX + 16, CZ - 9, 2.5],
  ];
  for (let i = 0; i < scallops.length; i++) {
    const [sx, sz, sr] = scallops[i];
    const syBase = heights[idx(Math.round(sx), Math.round(sz))] + 1;
    for (let dx = -sr; dx <= sr; dx++) {
      for (let dz = -sr; dz <= sr; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > sr || dz < -sr * 0.55) continue;
        const rib = Math.sin(Math.atan2(dz, dx) * 9) * 0.35;
        const hn = hash2i(Math.round(sx + dx), Math.round(sz + dz), 611 + i);
        setV(sx + dx, syBase + Math.max(0, Math.round(1.1 - d * 0.25 + rib)), sz + dz, pick(PAL.scallop, hn), 'sand');
      }
    }
  }

  // 4. Sun-bleached driftwood log resting along the high ridge
  const lx0 = CX - 19;
  const lz0 = CZ - 11;
  const lx1 = CX + 13;
  const lz1 = CZ - 6;
  const ly0 = heights[idx(lx0, lz0)] + 1;
  const ly1 = heights[idx(lx1, lz1)] + 1;
  strand(g, [[lx0, ly0, lz0], [lx1, ly1, lz1]], PAINT_DRIFTWOOD, 1.75, 'wood');
  strand(g, [[CX - 2, Math.max(ly0, ly1) + 1, CZ - 8], [CX + 5, Math.max(ly0, ly1) + 5, CZ - 13]], PAL.driftwood[0], 0.9, 'wood');

  // 5. Sea-glass pebbles and dry crest sea-oats grass
  for (let x = 8; x < W - 8; x++) {
    for (let z = 8; z < D - 8; z++) {
      const hTop = heights[idx(x, z)];
      if (hTop <= 0) continue;
      const hn = hash2i(x, z, 9001);
      if (hn > 0.992) {
        const isJade = hash2i(x, z, 9013) > 0.45;
        setV(x, hTop + 1, z, pick(isJade ? PAL.seaGlassJade : PAL.seaGlassAmber, hn), 'mineral');
      }
      if (z < CZ - 10 && hTop >= 8 && hn > 0.93) {
        const bh = 4 + Math.floor(hash2i(x, z, 9029) * 8);
        const leanX = x + Math.round(bh * 0.42);
        strand(g, [[x, hTop, z], [leanX, hTop + bh, z - 1]], (vx, vy, vz) => (
          vy > hTop + bh * 0.7 ? PAINT_SEAOAT_TIP(vx, vy, vz) : PAINT_SEAOAT(vx, vy, vz)
        ), 0, 'sand');
      }
    }
  }

  return g;
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const g = buildVoxelGrid();
  return finish(id, g, ctx, {
    entryId,
    itemId: ITEM_ID,
    voxelSize: VOXEL_SIZE,
    groundOffsetY: 0,
    tags: Object.freeze(['W-DRY', 'coastal', 'biome_wonder']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
