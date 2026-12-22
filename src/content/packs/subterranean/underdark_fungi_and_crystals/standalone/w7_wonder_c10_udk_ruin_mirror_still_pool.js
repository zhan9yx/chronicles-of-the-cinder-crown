import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_ruin_mirror_still_pool';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 76;
const H = 48;
const D = 76;
const CX = 38;
const CZ = 38;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 2903) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 7013) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 2903) {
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

function fbm2(x, z, seed = 2903) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.09 + 7.2, z * 2.09 - 4.8, seed + 19) * 0.28 +
    valueNoise2(x * 4.13 - 3.5, z * 4.13 + 12.1, seed + 43) * 0.16
  );
}

const PAL = {
  slateDark: [0x2a2d33, 0x33373e, 0x22252b],
  slateRim: [0x4c515c, 0x565c68, 0x424650],
  basinBed: [0x393c42, 0x303338],
  calcite: [0xcbc6ba, 0xbfb9ac],
  moss: [0x405b4d, 0x4d6b5b],
};

const PAINT_SLATE = paint('ashlar', PAL.slateRim[0]);
const PAINT_CALCITE = paint('plaster', PAL.calcite[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'mirror_still_pool_basin',
    kind: 'pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 1850,
    bedY: localY(3),
    lipY: localY(11),
    center: localVec(CX, 7, CZ),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "mirror_pool_seep_inflow",
    kind: "seep",
    fluidKind: "water",
    targetContainerId: "mirror_still_pool_basin",
    position: Object.freeze([0, 0.2, -0.8]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.55,
    aeratedCore: true,
    flowVelocityMps: 0.35,
    causticDepthAbsorption: 0.48,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.2, -0.65]), radiusM: 0.48 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_mirror_pool_water',
    kind: 'water',
    label: 'Draw still subterranean water from the dry-stone mirror basin',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 28), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 11, CZ + 18), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 30), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_mirror_pool_clue',
    kind: 'clue',
    label: 'Inspect carved stone steps and calcite rim markings',
    approachLocal: Object.freeze({ position: localVec(CX + 22, 2, CZ + 16), yaw: Math.PI * 1.25 }),
    contactLocal: Object.freeze({ position: localVec(CX + 14, 12, CZ + 12), yaw: Math.PI * 1.25 }),
    exitLocal: Object.freeze({ position: localVec(CX + 24, 2, CZ + 18), yaw: Math.PI * 0.25 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mirror_pool_water_port',
      kind: 'water',
      socket: 'sock_mirror_pool_water',
      at: localNominal(CX, 11, CZ + 18),
    }),
    Object.freeze({
      id: 'mirror_pool_rim_clue',
      kind: 'clue',
      socket: 'sock_mirror_pool_clue',
      at: localNominal(CX + 14, 12, CZ + 12),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.015,
  mistLayerHeightM: 0.6,
  sprayIntensity: 0.06,
  windDriftMps: 0.4,
  ambientWarmth: 0.44,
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

  // 1. 100% DRY closed-wall subterranean stone basin grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const n = fbm2(x * 0.1, z * 0.1, 4109);
      const outerR = 29 + (n - 0.5) * 4.5;
      if (dist > outerR) continue;

      const innerR = 17.5 + (n - 0.5) * 2.2;
      const isBasinFloor = dist <= innerR;
      const isRim = dist > innerR && dist <= innerR + 4.8;
      const hTop = isBasinFloor
        ? 3
        : isRim
          ? 11 + Math.round((n - 0.5) * 1.4)
          : Math.max(2, Math.round(10 - (dist - innerR - 4.8) * 0.72 + (n - 0.5) * 2.0));

      for (let y = 0; y <= hTop; y++) {
        const hn = hash3i(x, y, z, 5507);
        let col;
        if (isBasinFloor) {
          col = pick(PAL.basinBed, hn);
        } else if (isRim && y >= hTop - 1) {
          col = hn > 0.78 ? PAINT_CALCITE(x, y, z) : hn > 0.62 ? pick(PAL.moss, hn) : PAINT_SLATE(x, y, z);
        } else {
          col = y <= 3 ? pick(PAL.slateDark, hn) : PAINT_SLATE(x, y, z);
        }
        setV(x, y, z, col, 'mineral');
      }
    }
  }

  // 2. Broken fluted ruin corner piers framing the north rim
  const piers = [
    [CX - 16, CZ - 16, 36],
    [CX + 16, CZ - 15, 29],
    [CX - 19, CZ + 8, 19],
  ];
  for (const [px, pz, ph] of piers) {
    for (let y = 6; y <= ph; y++) {
      const r = y < 12 ? 3.8 : y > ph - 2 ? 3.2 : 2.8;
      for (let dx = -4; dx <= 4; dx++) {
        for (let dz = -4; dz <= 4; dz++) {
          if (Math.hypot(dx, dz) > r) continue;
          const vx = px + dx;
          const vz = pz + dz;
          setV(vx, y, vz, y > ph - 4 && hash2i(vx, vz, y) > 0.6 ? pick(PAL.moss, 0.5) : PAINT_SLATE(vx, y, vz), 'basalt');
        }
      }
    }
  }

  // 3. Carved low stone descent steps into the south edge of the dry basin
  for (let s = 0; s < 3; s++) {
    const sy = 9 - s * 2;
    const sz = CZ + 15 - s * 2;
    for (let x = CX - 5; x <= CX + 5; x++) {
      for (let y = 3; y <= sy; y++) {
        setV(x, y, sz, PAINT_SLATE(x, y, sz), 'basalt');
        setV(x, y, sz + 1, PAINT_SLATE(x, y, sz + 1), 'basalt');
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
