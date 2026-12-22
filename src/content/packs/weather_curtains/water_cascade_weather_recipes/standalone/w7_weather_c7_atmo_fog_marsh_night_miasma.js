import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_fog_marsh_night_miasma';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 84;
const H = 64;
const D = 84;
const CX = 42;
const CZ = 42;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 2411) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 2423) {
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
  peatRim: [0x3b382c, 0x2e2b21, 0x4a4637],
  fenBed: [0x24211a, 0x1c1a14],
  reedStalk: [0x4f613b, 0x627347],
  cattail: [0x593926, 0x472d1e],
  stakeWood: [0x453527, 0x544130],
  wardGlow: [0x8cd959, 0x6cb842],
});

const PAINT_PEAT = paint('ashlar', PAL.peatRim[0]);
const PAINT_WOOD = paint('timber', PAL.stakeWood[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'marsh_night_miasma_bloom',
  label: 'Event-gated toxic night fen miasma bloom rising from the peat basin vents',
  emitterLocal: localVec(CX, 16, CZ),
  radiusM: 5.5,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'marsh_peat_basin_shell',
    kind: 'basin',
    closedShell: true,
    initialMass: 0,
    floorY: localY(4),
    rimY: localY(14),
    centerLocal: localVec(CX, 9, CZ + 2),
    halfExtentsM: Object.freeze({ x: 1.05, y: 0.25, z: 0.95 }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "marsh_peat_seep_source",
    kind: "marsh_seep",
    fluidKind: "water",
    targetContainerId: "marsh_peat_basin_shell",
    position: Object.freeze([-0.7, 0.75, -0.4]),
    normal: Object.freeze([0.7216, -0.6414, 0.2606]),
    thicknessM: 0.65,
    aeratedCore: true,
    flowVelocityMps: 1.15,
    causticDepthAbsorption: 0.68,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.2, 0.35, -0.1]), radiusM: 0.48 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_marsh_basin_water',
    kind: 'water',
    label: 'Collect murky fen water from the dry-walled peat basin anchor',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 32), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 14, CZ + 18), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 36), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_marsh_ward_clue',
    kind: 'clue',
    label: 'Check the apothecary green-glowing ward lantern stake overlooking the fen basin',
    approachLocal: Object.freeze({ position: localVec(CX + 26, 2, CZ + 6), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: localVec(CX + 18, 22, CZ - 6), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: localVec(CX + 30, 2, CZ + 6), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'marsh_basin_water_port',
      kind: 'water',
      socket: 'sock_marsh_basin_water',
      at: localNominal(CX, 14, CZ + 18),
    }),
    Object.freeze({
      id: 'marsh_ward_clue_port',
      kind: 'clue',
      socket: 'sock_marsh_ward_clue',
      at: localNominal(CX + 18, 22, CZ - 6),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'marsh_night_miasma',
  weatherStateKey: 'marsh_night_miasma',
  seasonAffinity: 'autumn',
  fogDensity: 0.036,
  mistLayerHeightM: 2.1,
  sprayIntensity: 0.22,
  windDriftMps: 0.9,
  ambientWarmth: 0.26,
  volumetricFog: Object.freeze({
    enabled: true,
    density: 0.036,
    albedo: 0x38523d,
    anisotropy: 0.32,
    lengthM: 44.0,
    ambientInject: 0.28,
    skyAffect: 0.22,
  }),
  gpuParticles3D: Object.freeze({
    enabled: true,
    amount: 950,
    lifetimeS: 7.5,
    emissionShape: 'box',
    emissionBoxExtentsM: Object.freeze([12.0, 1.2, 12.0]),
    emissionOffsetY: 1.0,
    direction: Object.freeze([0.15, 0.88, -0.1]),
    spreadDeg: 32.0,
    initialVelocityMinMps: 0.28,
    initialVelocityMaxMps: 0.95,
    gravity: Object.freeze([0.05, 0.08, 0.02]),
    scaleM: Object.freeze([0.18, 0.1, 0.18]),
    colorTint: 0x70a85b,
    alpha: 0.36,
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

  // 1. 100% DRY closed-wall hollow lowland fen peat-stone basin grounded at y = 0
  for (let x = 14; x <= W - 14; x++) {
    for (let z = 14; z <= D - 12; z++) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - (CZ + 2));
      if (dx > 25 || dz > 23) continue;
      const inHollow = dx <= 19 && dz <= 17;
      const topY = inHollow ? 4 : 14;
      for (let y = 0; y <= topY; y++) {
        setV(
          x,
          y,
          z,
          inHollow ? pick(PAL.fenBed, hash3i(x, y, z, 2437)) : PAINT_PEAT(x, y, z),
          'moss'
        );
      }
    }
  }

  // 2. Bent cattail reeds clustered on the rim corners
  const reeds = [
    [CX - 21, 14, CZ + 18, 36],
    [CX - 18, 14, CZ + 21, 32],
    [CX - 21, 14, CZ - 14, 38],
    [CX + 21, 14, CZ + 16, 34],
  ];
  for (let i = 0; i < reeds.length; i++) {
    const [rx, ry, rz, rh] = reeds[i];
    strand(g, [[rx, ry, rz], [rx + (i % 2 === 0 ? 2 : -2), rh, rz + 1]], PAL.reedStalk[i % PAL.reedStalk.length], 0.75, 'leaf');
    strand(g, [[rx + (i % 2 === 0 ? 2 : -2), rh - 5, rz + 1], [rx + (i % 2 === 0 ? 2 : -2), rh - 1, rz + 1]], PAL.cattail[0], 1.15, 'stone');
  }

  // 3. Weathered apothecary ward lantern stake on the east rim
  const sx = CX + 20;
  const sz = CZ - 8;
  for (let y = 14; y <= 46; y++) {
    setV(sx, y, sz, PAINT_WOOD(sx, y, sz), 'wood');
    setV(sx + 1, y, sz, PAINT_WOOD(sx + 1, y, sz), 'wood');
  }
  strand(g, [[sx, 45, sz], [sx - 7, 45, sz]], PAL.stakeWood[0], 0.85, 'wood');
  // Hanging ward lantern
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      for (let y = 37; y <= 42; y++) {
        const isGlass = y >= 38 && y <= 41;
        setV(sx - 6 + dx, y, sz + dz, isGlass ? PAL.wardGlow[0] : PAL.stakeWood[1], isGlass ? 'emissive_glass' : 'emissive_lamp');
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
    tags: Object.freeze(['WX-WAT', 'W-ANOM', 'weather_recipe', 'marsh_night_miasma']),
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
