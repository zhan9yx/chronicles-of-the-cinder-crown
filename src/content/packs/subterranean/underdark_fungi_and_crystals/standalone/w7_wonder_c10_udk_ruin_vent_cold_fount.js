import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_ruin_vent_cold_fount';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 72;
const H = 64;
const D = 72;
const CX = 36;
const CZ = 36;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 4327) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 8819) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 4327) {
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

function fbm2(x, z, seed = 4327) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.07 + 9.4, z * 2.07 - 5.1, seed + 19) * 0.28 +
    valueNoise2(x * 4.11 - 3.3, z * 4.11 + 11.7, seed + 41) * 0.16
  );
}

const PAL = {
  basalt: [0x2e3138, 0x383c45, 0x25282e],
  mineralRim: [0xb4c7c9, 0x9fb5b8, 0xc7d8da],
  basinBed: [0x3d484d, 0x313b40],
  frostCrust: [0xdde8eb, 0xcfdde0],
  lichen: [0x4c706a, 0x3e5e59],
};

const PAINT_BASALT = paint('ashlar', PAL.basalt[0]);
const PAINT_MINERAL = paint('plaster', PAL.mineralRim[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'cold_fount_upper_bowl',
    kind: 'basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 420,
    bedY: localY(20),
    lipY: localY(28),
    center: localVec(CX, 24, CZ),
  }),
  Object.freeze({
    id: 'cold_fount_catch_basin',
    kind: 'pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 1350,
    bedY: localY(3),
    lipY: localY(11),
    center: localVec(CX, 7, CZ),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "cold_fount_vent_spring",
    kind: "fountain",
    fluidKind: "water",
    targetContainerId: "cold_fount_upper_bowl",
    position: Object.freeze([0, 1.5, 0]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.68,
    aeratedCore: true,
    flowVelocityMps: 1.45,
    causticDepthAbsorption: 0.52,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 1.05, 0]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0, 0.2, 0.6]), radiusM: 0.48 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_cold_fount_water',
    kind: 'water',
    label: 'Draw mineral-chilled spring water from the dry tiered fount basin',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 28), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 11, CZ + 18), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 30), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_cold_fount_clue',
    kind: 'clue',
    label: 'Inspect pale sinter mineral deposits on the tiered vent cone',
    approachLocal: Object.freeze({ position: localVec(CX - 22, 2, CZ + 14), yaw: Math.PI * 0.72 }),
    contactLocal: Object.freeze({ position: localVec(CX - 12, 18, CZ + 6), yaw: Math.PI * 0.72 }),
    exitLocal: Object.freeze({ position: localVec(CX - 24, 2, CZ + 16), yaw: -Math.PI * 0.28 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cold_fount_water_port',
      kind: 'water',
      socket: 'sock_cold_fount_water',
      at: localNominal(CX, 11, CZ + 18),
    }),
    Object.freeze({
      id: 'cold_fount_sinter_clue',
      kind: 'clue',
      socket: 'sock_cold_fount_clue',
      at: localNominal(CX - 12, 18, CZ + 6),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.017,
  mistLayerHeightM: 0.9,
  sprayIntensity: 0.22,
  windDriftMps: 0.7,
  ambientWarmth: 0.36,
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'mineral') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. Lower 100% DRY closed-wall catch basin grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dist = Math.hypot(x - CX, z - CZ);
      const n = fbm2(x * 0.1, z * 0.1, 3109);
      const outerR = 27 + (n - 0.5) * 3.8;
      if (dist > outerR) continue;

      const innerR = 17.5 + (n - 0.5) * 1.8;
      const isFloor = dist <= innerR;
      const isRim = dist > innerR && dist <= innerR + 4.4;
      const hTop = isFloor
        ? 3
        : isRim
          ? 11 + Math.round((n - 0.5) * 1.2)
          : Math.max(2, Math.round(10 - (dist - innerR - 4.4) * 0.8 + (n - 0.5) * 1.8));

      for (let y = 0; y <= hTop; y++) {
        const hn = hash3i(x, y, z, 4099);
        const col = isFloor
          ? pick(PAL.basinBed, hn)
          : isRim && y >= hTop - 1
            ? (hn > 0.45 ? PAINT_MINERAL(x, y, z) : pick(PAL.lichen, hn))
            : PAINT_BASALT(x, y, z);
        setV(x, y, z, col, 'mineral');
      }
    }
  }

  // 2. Central stepped basalt pedestal + upper dry sinter bowl (y = 3..28)
  for (let y = 3; y <= 28; y++) {
    const t = (y - 3) / 25;
    const isUpperBowl = y >= 20;
    const outerR = isUpperBowl
      ? 11.2 + (t - 0.68) * 6.5
      : 8.6 - Math.sin(t * Math.PI) * 1.4;
    const innerR = isUpperBowl ? 7.6 : 0;

    for (let dx = -15; dx <= 15; dx++) {
      for (let dz = -15; dz <= 15; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > outerR || (isUpperBowl && y > 20 && dist < innerR)) continue;
        const vx = CX + dx;
        const vz = CZ + dz;
        const hn = hash3i(vx, y, vz, 6101);
        const col = isUpperBowl && (y >= 26 || dist > outerR - 1.5)
          ? (hn > 0.6 ? pick(PAL.frostCrust, hn) : PAINT_MINERAL(vx, y, vz))
          : PAINT_BASALT(vx, y, vz);
        setV(vx, y, vz, col, 'mineral');
      }
    }
  }

  // 3. Central mineral vent spout rising dry from the upper bowl center
  for (let y = 20; y <= 34; y++) {
    const r = Math.max(1.5, 3.2 - (y - 20) * 0.12);
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r || (y > 30 && dist < 1.0)) continue;
        const vx = CX + dx;
        const vz = CZ + dz;
        setV(vx, y, vz, y >= 31 ? pick(PAL.frostCrust, hash2i(vx, vz, y)) : PAINT_MINERAL(vx, y, vz), 'ice');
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
    tags: Object.freeze(['W-HYD', 'subterranean', 'ruin', 'biome_wonder']),
    fluidContainers,
    fluidSources,
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
