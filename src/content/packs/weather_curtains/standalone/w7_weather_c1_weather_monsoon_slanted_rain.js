import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_weather_monsoon_slanted_rain';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 72;
const H = 68;
const D = 72;
const CX = 36;
const CZ = 36;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 1103) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 1109) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const PAL = Object.freeze({
  slateDark: [0x3b424a, 0x2f353d, 0x485059],
  ashlar: [0x6e7378, 0x5c6166, 0x80858a],
  bronze: [0x916e3a, 0x73562d, 0xb08748],
  bamboo: [0x787042, 0x635d36, 0x8f854f],
  moss: [0x3f663c, 0x4e7a4a],
});

const PAINT_SLATE = paint('ashlar', PAL.slateDark[0]);
const PAINT_BRONZE = paint('metal', PAL.bronze[0]);
const PAINT_BAMBOO = paint('timber', PAL.bamboo[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_monsoon_gauge_clue',
    kind: 'clue',
    label: 'Read the bronze monsoon rain-gauge vessel and wind-vane bearing',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 26), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 16, CZ + 8), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 30), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'monsoon_rain_gauge_clue',
      kind: 'clue',
      socket: 'sock_monsoon_gauge_clue',
      at: localNominal(CX, 16, CZ + 8),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'monsoon_slanted_rain',
  weatherStateKey: 'monsoon_slanted_rain',
  seasonAffinity: 'summer',
  fogDensity: 0.022,
  mistLayerHeightM: 1.8,
  sprayIntensity: 0.72,
  windDriftMps: 9.4,
  ambientWarmth: 0.34,
  volumetricFog: Object.freeze({
    enabled: true,
    density: 0.022,
    albedo: 0x7c8a96,
    anisotropy: 0.42,
    lengthM: 64.0,
    ambientInject: 0.25,
    skyAffect: 0.65,
  }),
  gpuParticles3D: Object.freeze({
    enabled: true,
    amount: 2400,
    lifetimeS: 1.35,
    emissionShape: 'box',
    emissionBoxExtentsM: Object.freeze([12.0, 0.5, 12.0]),
    emissionOffsetY: 16.0,
    direction: Object.freeze([0.38, -0.9, 0.2]),
    spreadDeg: 6.5,
    initialVelocityMinMps: 14.0,
    initialVelocityMaxMps: 19.0,
    gravity: Object.freeze([2.8, -18.0, 1.4]),
    scaleM: Object.freeze([0.025, 0.95, 0.025]),
    colorTint: 0xb9cfe0,
    alpha: 0.52,
    alignToVelocity: true,
  }),
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'stone') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. Dark wet-slate stepped octagonal courtyard apron grounded at y = 0
  for (let x = 8; x < W - 8; x++) {
    for (let z = 8; z < D - 8; z++) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - CZ);
      const oct = Math.max(dx, dz, (dx + dz) * 0.72);
      if (oct > 25) continue;
      const topY = oct < 11 ? 8 : oct < 18 ? 5 : 3;
      for (let y = 0; y <= topY; y++) {
        const isMoss = y === topY && oct > 19 && hash2i(x, z, 1117) > 0.62;
        setV(x, y, z, isMoss ? pick(PAL.moss, hash3i(x, y, z, 1123)) : PAINT_SLATE(x, y, z), 'basalt');
      }
    }
  }

  // 2. Central dry stone rain-gauge pedestal & bronze pluviometer funnel vessel
  for (let y = 9; y <= 22; y++) {
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.abs(dx) === 4 && Math.abs(dz) === 4) continue;
        setV(CX + dx, y, CZ + dz, pick(PAL.ashlar, hash3i(CX + dx, y, CZ + dz, 1129)), 'stone');
      }
    }
  }
  for (let y = 23; y <= 34; y++) {
    const t = (y - 23) / 11;
    const rad = 3.2 + t * 2.4;
    const b = Math.ceil(rad);
    for (let dx = -b; dx <= b; dx++) {
      for (let dz = -b; dz <= b; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rad || (y > 25 && d < rad - 1.2)) continue;
        setV(CX + dx, y, CZ + dz, PAINT_BRONZE(CX + dx, y, CZ + dz), 'metal');
      }
    }
  }

  // 3. Tall bamboo wind-direction vane mast on the northeast corner of the plinth
  const mx = CX + 13;
  const mz = CZ - 11;
  for (let y = 6; y <= 56; y++) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        setV(mx + dx, y, mz + dz, PAINT_BAMBOO(mx + dx, y, mz + dz), 'stone');
      }
    }
  }
  // Crossbar anemometer & directional bronze pointer
  strand(g, [[mx - 9, 52, mz], [mx + 9, 52, mz]], PAL.bronze[0], 0.9, 'metal');
  strand(g, [[mx, 56, mz - 7], [mx, 56, mz + 9]], PAL.bronze[2], 0.8, 'metal');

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
    tags: Object.freeze(['WX-ATM', 'weather_recipe', 'monsoon_rain']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
