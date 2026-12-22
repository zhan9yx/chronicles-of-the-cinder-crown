import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_weathered_sandstone_butte';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 74;
const H = 98;
const D = 74;
const CX = 35;
const CZ = 37;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 4723) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 8837) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 4723) {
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

function fbm2(x, z, seed = 4723) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.07 + 12.1, z * 2.07 - 6.8, seed + 19) * 0.28 +
    valueNoise2(x * 4.11 - 5.2, z * 4.11 + 14.4, seed + 43) * 0.16
  );
}

const PAL = {
  gravel: [0x9f593c, 0x8f4e34, 0xad694a],
  red: [0xb44f32, 0xa3462b, 0xc35d3e],
  ochre: [0xcf9446, 0xc1863b, 0xdca255],
  cream: [0xe6d6b4, 0xdac8a3],
  dark: [0x783827, 0x6b3020],
};

const PAINT_RED = paint('ashlar', PAL.red[0]);
const PAINT_CREAM = paint('ashlar', PAL.cream[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_sandstone_butte_clue',
    kind: 'clue',
    label: 'Examine banded red-ochre sandstone spire and satellite tooth',
    approachLocal: Object.freeze({ position: localVec(CX - 18, 2, CZ + 20), yaw: Math.PI * 0.78 }),
    contactLocal: Object.freeze({ position: localVec(CX - 9, 10, CZ + 10), yaw: Math.PI * 0.78 }),
    exitLocal: Object.freeze({ position: localVec(CX - 20, 2, CZ + 22), yaw: -Math.PI * 0.22 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'sandstone_butte_strata_clue',
      kind: 'clue',
      socket: 'sock_sandstone_butte_clue',
      at: localNominal(CX - 9, 10, CZ + 10),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.008,
  mistLayerHeightM: 0.3,
  sprayIntensity: 0.0,
  windDriftMps: 2.9,
  ambientWarmth: 0.7,
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'basalt') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. Red gravel pediment slope grounded at y = 0
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const dx = (x - (CX + 3)) / 32;
      const dz = (z - CZ) / 30;
      const dist = Math.hypot(dx, dz);
      const n = fbm2(x * 0.09, z * 0.09, 1801);
      const edge = 0.94 + (n - 0.5) * 0.24;
      if (dist > edge) continue;
      const hBase = Math.max(1, Math.round(1.0 + Math.pow(Math.max(0, 1 - dist / edge), 1.35) * 14.0 + (n - 0.5) * 2.2));
      for (let y = 0; y <= hBase; y++) {
        setV(x, y, z, pick(PAL.gravel, hash3i(x, y, z, 223)), 'sand');
      }
    }
  }

  // 2. Helper to sculpt a banded sandstone spire
  const sculptSpire = (ox, oz, height, baseR) => {
    for (let y = 6; y <= height; y++) {
      const t = (y - 6) / Math.max(1, height - 6);
      const shelf = Math.sin(y * 0.36) * 0.65 + (fbm2(ox * 0.1, y * 0.22, 4111) - 0.5) * 1.1;
      const capFlare = t > 0.86 ? 1.15 : 1.0;
      const r = Math.max(2.2, baseR * (1 - t * 0.58) * capFlare + shelf);
      const b = Math.ceil(r + 2);
      for (let dx = -b; dx <= b; dx++) {
        for (let dz = -b; dz <= b; dz++) {
          const ang = Math.atan2(dz, dx);
          const flute = (fbm2((ox + dx) * 0.15, (oz + dz) * 0.15 + y * 0.04, 5209) - 0.5) * 0.25;
          const sq = Math.max(Math.abs(dx), Math.abs(dz)) * 0.4 + Math.hypot(dx, dz) * 0.6;
          if (sq > r * (1 + flute + Math.cos(ang * 3) * 0.06)) continue;
          const vx = Math.round(ox + dx);
          const vz = Math.round(oz + dz);
          const hn = hash3i(vx, y, vz, 7307);
          const band = Math.sin(y * 0.27);
          let col;
          if (band > 0.55) col = PAINT_CREAM(vx, y, vz);
          else if (band > -0.1) col = pick(PAL.ochre, hn);
          else if (band > -0.72) col = PAINT_RED(vx, y, vz);
          else col = pick(PAL.dark, hn);
          setV(vx, y, vz, col, 'basalt');
        }
      }
    }
  };

  // Main tall sandstone butte spire + companion satellite rock tooth
  sculptSpire(CX, CZ, 88, 12.6);
  sculptSpire(CX + 16, CZ + 6, 42, 6.2);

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
    tags: Object.freeze(['W-DRY', 'desert_volcanic', 'biome_wonder']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
