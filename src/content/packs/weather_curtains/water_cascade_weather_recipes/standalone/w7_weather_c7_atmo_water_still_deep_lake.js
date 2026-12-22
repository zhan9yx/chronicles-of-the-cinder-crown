import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_water_still_deep_lake';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 88;
const H = 52;
const D = 88;
const CX = 44;
const CZ = 44;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 2609) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 2617) {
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
  granite: [0x6e7378, 0x5c6066, 0x82878c],
  deepBed: [0x33373d, 0x2a2d33, 0x3d424a],
  cobble: [0x545961, 0x454950],
  dockTimber: [0x5c4733, 0x4a3828],
  moss: [0x456b3a, 0x558048],
});

const PAINT_GRANITE = paint('ashlar', PAL.granite[0]);
const PAINT_TIMBER = paint('timber', PAL.dockTimber[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'deep_alpine_lake_basin_shell',
    kind: 'basin',
    closedShell: true,
    initialMass: 0,
    floorY: localY(2),
    rimY: localY(16),
    centerLocal: localVec(CX, 9, CZ),
    halfExtentsM: Object.freeze({ x: 1.2, y: 0.35, z: 1.1 }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "alpine_lake_spring_source",
    kind: "submerged_spring",
    fluidKind: "water",
    targetContainerId: "deep_alpine_lake_basin_shell",
    position: Object.freeze([0, 0.3, -0.8]),
    normal: Object.freeze([0, 0.3522, 0.9359]),
    thicknessM: 0.95,
    aeratedCore: true,
    flowVelocityMps: 0.85,
    causticDepthAbsorption: 0.78,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.5, 0]), radiusM: 0.48 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_deep_lake_water',
    kind: 'water',
    label: 'Draw clear cold water from the dry-walled alpine deep-lake granite basin',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 34), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 16, CZ + 22), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 38), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_deep_lake_gauge_clue',
    kind: 'clue',
    label: 'Check the notched timber water-depth gauge post on the lakeside dock plinth',
    approachLocal: Object.freeze({ position: localVec(CX - 28, 2, CZ + 14), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: localVec(CX - 20, 17, CZ + 12), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: localVec(CX - 32, 2, CZ + 14), yaw: -Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'deep_lake_water_port',
      kind: 'water',
      socket: 'sock_deep_lake_water',
      at: localNominal(CX, 16, CZ + 22),
    }),
    Object.freeze({
      id: 'deep_lake_gauge_clue_port',
      kind: 'clue',
      socket: 'sock_deep_lake_gauge_clue',
      at: localNominal(CX - 20, 17, CZ + 12),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'still_deep_lake',
  weatherStateKey: 'water_still_deep_lake',
  seasonAffinity: 'summer',
  fogDensity: 0.008,
  mistLayerHeightM: 0.9,
  sprayIntensity: 0.12,
  windDriftMps: 1.4,
  ambientWarmth: 0.48,
  volumetricFog: Object.freeze({
    enabled: true,
    density: 0.008,
    albedo: 0xb0cad6,
    anisotropy: 0.36,
    lengthM: 96.0,
    ambientInject: 0.42,
    skyAffect: 0.78,
  }),
  gpuParticles3D: Object.freeze({
    enabled: true,
    amount: 420,
    lifetimeS: 6.0,
    emissionShape: 'box',
    emissionBoxExtentsM: Object.freeze([10.0, 1.0, 10.0]),
    emissionOffsetY: 0.8,
    direction: Object.freeze([0.22, 0.38, 0.14]),
    spreadDeg: 30.0,
    initialVelocityMinMps: 0.2,
    initialVelocityMaxMps: 0.7,
    gravity: Object.freeze([0.02, -0.05, 0.01]),
    scaleM: Object.freeze([0.08, 0.08, 0.08]),
    colorTint: 0xd9eef7,
    alpha: 0.32,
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

  // 1. 100% DRY closed-wall hollow alpine deep-lake granite bowl grounded at y = 0
  for (let x = 10; x <= W - 10; x++) {
    for (let z = 10; z <= D - 10; z++) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - CZ);
      const r = Math.hypot(dx / 29, dz / 27);
      if (r > 1.05) continue;
      const inHollow = r <= 0.82;
      const floorY = r < 0.45 ? 2 : r < 0.65 ? 5 : 9;
      const topY = inHollow ? floorY : 16;

      for (let y = 0; y <= topY; y++) {
        let col;
        if (inHollow) {
          col = r > 0.6 && hash2i(x, z, 2633) > 0.52
            ? pick(PAL.cobble, hash3i(x, y, z, 2647))
            : pick(PAL.deepBed, hash3i(x, y, z, 2657));
        } else if (y === topY && hash2i(x, z, 2659) > 0.68) {
          col = pick(PAL.moss, hash3i(x, y, z, 2663));
        } else {
          col = PAINT_GRANITE(x, y, z);
        }
        setV(x, y, z, col, 'stone');
      }
    }
  }

  // 2. Stepped granite shoreline dock plinth & timber depth-gauge post
  const dx0 = CX - 26;
  const dz0 = CZ + 8;
  for (let x = dx0; x <= dx0 + 10; x++) {
    for (let z = dz0; z <= dz0 + 8; z++) {
      for (let y = 0; y <= 17; y++) {
        setV(x, y, z, y === 17 ? PAINT_TIMBER(x, y, z) : PAINT_GRANITE(x, y, z), 'wood');
      }
    }
  }
  const px = dx0 + 8;
  const pz = dz0 + 4;
  for (let y = 18; y <= 40; y++) {
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        if (Math.abs(ox) === 1 && Math.abs(oz) === 1) continue;
        setV(px + ox, y, pz + oz, PAINT_TIMBER(px + ox, y, pz + oz), 'wood');
      }
    }
  }
  strand(g, [[px, 38, pz], [px + 4, 38, pz]], PAL.granite[2], 0.7, 'stone');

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
    tags: Object.freeze(['WX-WAT', 'weather_recipe', 'deep_lake']),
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
