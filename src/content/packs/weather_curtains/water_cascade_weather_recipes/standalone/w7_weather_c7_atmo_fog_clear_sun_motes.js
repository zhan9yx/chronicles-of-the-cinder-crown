import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_fog_clear_sun_motes';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 72;
const H = 60;
const D = 72;
const CX = 36;
const CZ = 36;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 2203) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 2213) {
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
  limestone: [0xc7c2b4, 0xb5b0a2, 0xd9d4c7],
  bronze: [0xc9a042, 0xa37f30, 0xe0ba5c],
  grass: [0x6f9446, 0x82a655],
});

const PAINT_STONE = paint('ashlar', PAL.limestone[0]);
const PAINT_BRONZE = paint('metal', PAL.bronze[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_sundial_motes_clue',
    kind: 'clue',
    label: 'Read the solar elevation etched on the clear-sky limestone sundial',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 26), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 22, CZ + 8), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 30), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'clear_sun_motes_clue_port',
      kind: 'clue',
      socket: 'sock_sundial_motes_clue',
      at: localNominal(CX, 22, CZ + 8),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'clear_sun_motes',
  weatherStateKey: 'clear_sun_motes',
  seasonAffinity: 'summer',
  fogDensity: 0.004,
  mistLayerHeightM: 0.5,
  sprayIntensity: 0.0,
  windDriftMps: 1.6,
  ambientWarmth: 0.85,
  volumetricFog: Object.freeze({
    enabled: true,
    density: 0.004,
    albedo: 0xf7f0d8,
    anisotropy: 0.52,
    lengthM: 120.0,
    ambientInject: 0.58,
    skyAffect: 0.85,
  }),
  gpuParticles3D: Object.freeze({
    enabled: true,
    amount: 420,
    lifetimeS: 9.0,
    emissionShape: 'box',
    emissionBoxExtentsM: Object.freeze([12.0, 4.5, 12.0]),
    emissionOffsetY: 3.5,
    direction: Object.freeze([0.35, 0.12, 0.18]),
    spreadDeg: 45.0,
    initialVelocityMinMps: 0.2,
    initialVelocityMaxMps: 0.75,
    gravity: Object.freeze([0.02, -0.02, 0.01]),
    scaleM: Object.freeze([0.035, 0.035, 0.035]),
    colorTint: 0xfff3bd,
    alpha: 0.72,
    alignToVelocity: false,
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

  // 1. Stepped circular pale-limestone sundial terrace grounded at y = 0
  for (let x = 8; x < W - 8; x++) {
    for (let z = 8; z < D - 8; z++) {
      const r = Math.hypot(x - CX, z - CZ);
      if (r > 24) continue;
      const topY = r < 12 ? 7 : r < 18 ? 4 : 2;
      for (let y = 0; y <= topY; y++) {
        const isGrass = y === topY && r > 20 && hash2i(x, z, 2221) > 0.52;
        setV(x, y, z, isGrass ? pick(PAL.grass, hash3i(x, y, z, 2237)) : PAINT_STONE(x, y, z), 'leaf');
      }
    }
  }

  // 2. Central fluted sundial column & flat bronze-ringed dial plate
  for (let y = 8; y <= 24; y++) {
    const rad = y <= 10 || y >= 22 ? 6 : 4.5;
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        if (Math.hypot(dx, dz) > rad) continue;
        setV(CX + dx, y, CZ + dz, PAINT_STONE(CX + dx, y, CZ + dz), 'stone');
      }
    }
  }
  for (let dx = -9; dx <= 9; dx++) {
    for (let dz = -9; dz <= 9; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > 9) continue;
      const isRing = d >= 7.8;
      setV(CX + dx, 25, CZ + dz, isRing ? PAINT_BRONZE(CX + dx, 25, CZ + dz) : PAINT_STONE(CX + dx, 25, CZ + dz), 'metal');
    }
  }

  // 3. Angled bronze gnomon fin casting solar shadow across the dial
  strand(g, [[CX, 26, CZ + 5], [CX, 38, CZ - 5], [CX, 26, CZ - 5]], PAL.bronze[0], 0.9, 'metal');
  strand(g, [[CX, 26, CZ + 5], [CX, 26, CZ - 5]], PAL.bronze[2], 0.85, 'metal');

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
    tags: Object.freeze(['WX-ATM', 'weather_recipe', 'clear_sun_motes']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
