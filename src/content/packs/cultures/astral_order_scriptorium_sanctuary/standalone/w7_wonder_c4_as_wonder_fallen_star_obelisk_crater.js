import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_as_wonder_fallen_star_obelisk_crater';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 80;
const H = 88;
const D = 80;
const CX = 40;
const CZ = 40;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 7109) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9613) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 7109) {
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

function fbm2(x, z, seed = 7109) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.11 + 8.4, z * 2.11 - 6.7, seed + 17) * 0.28 +
    valueNoise2(x * 4.09 - 4.1, z * 4.09 + 14.3, seed + 37) * 0.16
  );
}

const PAL = {
  scorchRock: [0x2a2933, 0x34323f, 0x212029],
  rimAsh: [0x4c4a57, 0x575563],
  obeliskDark: [0x232630, 0x2c303d],
  starGold: [0xf2c95c, 0xdca93b],
  astralVein: [0x78c8f5, 0x9ae0ff],
};

const PAINT_SCORCH = paint('ashlar', PAL.scorchRock[0]);
const PAINT_OBELISK = paint('metal', PAL.obeliskDark[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'fallen_star_resonance_pulse',
  label: 'Event-gated astral harmonic pulse emanating from the buried obelisk',
  emitterLocal: localVec(CX + 2, 54, CZ),
  radiusM: 4.5,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'star_obelisk_crater_basin',
    kind: 'pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 2150,
    bedY: localY(3),
    lipY: localY(13),
    center: localVec(CX, 8, CZ),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "star_crater_melt_seep",
    kind: "seep",
    fluidKind: "water",
    targetContainerId: "star_obelisk_crater_basin",
    position: Object.freeze([-0.7, 0.2, -0.5]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.64,
    aeratedCore: true,
    flowVelocityMps: 0.52,
    causticDepthAbsorption: 0.58,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.5, 0.2, -0.3]), radiusM: 0.48 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_star_crater_water',
    kind: 'water',
    label: 'Draw rainwater from the dry scorched impact crater rim',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 32), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 13, CZ + 22), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 34), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_star_obelisk_clue',
    kind: 'clue',
    label: 'Inspect star-metal brass rings and astral script inlaid in the obelisk',
    approachLocal: Object.freeze({ position: localVec(CX + 22, 2, CZ + 18), yaw: Math.PI * 1.25 }),
    contactLocal: Object.freeze({ position: localVec(CX + 8, 18, CZ + 8), yaw: Math.PI * 1.25 }),
    exitLocal: Object.freeze({ position: localVec(CX + 24, 2, CZ + 20), yaw: Math.PI * 0.25 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'star_crater_water_port',
      kind: 'water',
      socket: 'sock_star_crater_water',
      at: localNominal(CX, 13, CZ + 22),
    }),
    Object.freeze({
      id: 'star_obelisk_script_clue',
      kind: 'clue',
      socket: 'sock_star_obelisk_clue',
      at: localNominal(CX + 8, 18, CZ + 8),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.015,
  mistLayerHeightM: 0.85,
  sprayIntensity: 0.08,
  windDriftMps: 1.4,
  ambientWarmth: 0.38,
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

  // 1. 100% DRY closed-wall impact crater basin grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dist = Math.hypot(x - CX, z - CZ);
      const n = fbm2(x * 0.095, z * 0.095, 2207);
      const outerR = 33 + (n - 0.5) * 4.5;
      if (dist > outerR) continue;
      const innerR = 19.0 + (n - 0.5) * 2.0;
      const rimPeak = 23.5;
      let hTop;
      if (dist <= innerR) {
        hTop = 3;
      } else if (dist <= rimPeak) {
        hTop = Math.round(3 + ((dist - innerR) / (rimPeak - innerR)) * 11.0 + (n - 0.5) * 2.0);
      } else {
        hTop = Math.max(2, Math.round(14 - ((dist - rimPeak) / (outerR - rimPeak)) * 11.5 + (n - 0.5) * 2.0));
      }
      for (let y = 0; y <= hTop; y++) {
        const hn = hash3i(x, y, z, 3313);
        const col = dist > innerR && dist < rimPeak + 2 && y >= hTop - 2 ? pick(PAL.rimAsh, hn) : PAINT_SCORCH(x, y, z);
        setV(x, y, z, col, 'stone');
      }
    }
  }

  // 2. Cantilevered fallen star-metal obelisk lodged obliquely in the crater center
  for (let y = 3; y <= 76; y++) {
    const t = (y - 3) / 73;
    const shiftX = (t - 0.15) * 9.5;
    const shiftZ = -(t - 0.15) * 4.5;
    const halfW = 5.4 * (1 - t * 0.36);
    for (let dx = -Math.ceil(halfW + 1); dx <= Math.ceil(halfW + 1); dx++) {
      for (let dz = -Math.ceil(halfW + 1); dz <= Math.ceil(halfW + 1); dz++) {
        if (Math.abs(dx) > halfW || Math.abs(dz) > halfW) continue;
        if (t > 0.86 && (Math.abs(dx) + Math.abs(dz)) > (1 - t) * 52) continue;
        const vx = Math.round(CX + shiftX + dx);
        const vz = Math.round(CZ + shiftZ + dz);
        const isEdge = Math.abs(Math.abs(dx) - Math.floor(halfW)) <= 0 || Math.abs(Math.abs(dz) - Math.floor(halfW)) <= 0;
        const isGoldRing = y === 24 || y === 42 || y === 58;
        if (isGoldRing) {
          setV(vx, y, vz, PAL.starGold[0], 'metal');
        } else if (isEdge && Math.abs(dx) <= 1 && y > 18 && y < 62) {
          setV(vx, y, vz, PAL.astralVein[0], 'emissive_glass');
        } else {
          setV(vx, y, vz, PAINT_OBELISK(vx, y, vz), 'stone');
        }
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
    tags: Object.freeze(['W-HYD', 'W-ANOM', 'culture', 'astral_order', 'biome_wonder']),
    fluidContainers,
    fluidSources,
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
    anomalyOverrideSpec,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
