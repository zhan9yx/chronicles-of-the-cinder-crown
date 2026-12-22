import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_water_shoal_bay';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 88;
const H = 48;
const D = 88;
const CX = 44;
const CZ = 44;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 2503) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 2521) {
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
  whiteSand: [0xe3dac6, 0xd4cab3, 0xede6d5],
  limestone: [0x9e9a8e, 0x8a867a, 0xb0aca0],
  coralShell: [0xd99e8e, 0xe8d5c8],
  driftwood: [0x786d5f, 0x63594d],
});

const PAINT_RIM = paint('ashlar', PAL.limestone[0]);
const PAINT_WOOD = paint('timber', PAL.driftwood[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'shoal_bay_basin_shell',
    kind: 'basin',
    closedShell: true,
    initialMass: 0,
    floorY: localY(3),
    rimY: localY(13),
    centerLocal: localVec(CX, 8, CZ),
    halfExtentsM: Object.freeze({ x: 1.25, y: 0.25, z: 1.15 }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "shoal_bay_tide_surge_source",
    kind: "tidal_surge",
    fluidKind: "water",
    targetContainerId: "shoal_bay_basin_shell",
    position: Object.freeze([0, 0.55, -1]),
    normal: Object.freeze([0, -0.2212, 0.9752]),
    thicknessM: 0.72,
    aeratedCore: true,
    flowVelocityMps: 1.85,
    causticDepthAbsorption: 0.34,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.4, 0.3, 0.4]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.4, 0.3, 0.4]), radiusM: 0.48 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_shoal_bay_water',
    kind: 'water',
    label: 'Sample sunlit shoal water from the dry white-sand cove basin anchor',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 34), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 12, CZ + 22), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 38), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_shoal_bay_clue',
    kind: 'clue',
    label: 'Inspect tide-line coral shells beside the weathered driftwood post',
    approachLocal: Object.freeze({ position: localVec(CX + 28, 2, CZ + 14), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: localVec(CX + 20, 14, CZ + 12), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: localVec(CX + 32, 2, CZ + 14), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'shoal_bay_water_port',
      kind: 'water',
      socket: 'sock_shoal_bay_water',
      at: localNominal(CX, 12, CZ + 22),
    }),
    Object.freeze({
      id: 'shoal_bay_shell_clue_port',
      kind: 'clue',
      socket: 'sock_shoal_bay_clue',
      at: localNominal(CX + 20, 14, CZ + 12),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'shoal_bay_surf',
  weatherStateKey: 'water_shoal_bay',
  seasonAffinity: 'summer',
  fogDensity: 0.009,
  mistLayerHeightM: 1.1,
  sprayIntensity: 0.42,
  windDriftMps: 4.1,
  ambientWarmth: 0.76,
  volumetricFog: Object.freeze({
    enabled: true,
    density: 0.009,
    albedo: 0xcbe3eb,
    anisotropy: 0.46,
    lengthM: 88.0,
    ambientInject: 0.48,
    skyAffect: 0.82,
  }),
  gpuParticles3D: Object.freeze({
    enabled: true,
    amount: 720,
    lifetimeS: 2.8,
    emissionShape: 'box',
    emissionBoxExtentsM: Object.freeze([10.0, 0.8, 4.0]),
    emissionOffsetY: 0.9,
    direction: Object.freeze([0.12, 0.42, 0.9]),
    spreadDeg: 28.0,
    initialVelocityMinMps: 0.8,
    initialVelocityMaxMps: 2.2,
    gravity: Object.freeze([0.05, -2.4, 0.1]),
    scaleM: Object.freeze([0.06, 0.06, 0.06]),
    colorTint: 0xe6f7fc,
    alpha: 0.56,
    alignToVelocity: false,
  }),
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

  // 1. 100% DRY closed-wall hollow white-sand & limestone shoal-bay cove grounded at y = 0
  for (let x = 10; x <= W - 10; x++) {
    for (let z = 10; z <= D - 10; z++) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - CZ);
      if (dx > 30 || dz > 28) continue;
      const inHollow = dx <= 24 && dz <= 22;
      // Gently sloping dry white-sand seabed inside the closed basin
      const slopeT = Math.max(0, Math.min(1, (z - (CZ - 22)) / 44));
      const floorY = 3 + Math.round(slopeT * 5);
      const topY = inHollow ? floorY : 13;

      for (let y = 0; y <= topY; y++) {
        let col;
        if (inHollow) {
          col = pick(PAL.whiteSand, hash3i(x, y, z, 2531));
        } else if (y === topY && hash2i(x, z, 2539) > 0.86) {
          col = pick(PAL.coralShell, hash3i(x, y, z, 2543));
        } else if (y === topY && hash2i(x, z, 2549) > 0.45) {
          col = pick(PAL.whiteSand, hash3i(x, y, z, 2551));
        } else {
          col = PAINT_RIM(x, y, z);
        }
        setV(x, y, z, col, 'sand');
      }
    }
  }

  // 2. Weathered driftwood mooring post anchored into the east cove rim
  const px = CX + 22;
  const pz = CZ + 12;
  for (let y = 14; y <= 36; y++) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1 && y > 32) continue;
        setV(px + dx, y, pz + dz, PAINT_WOOD(px + dx, y, pz + dz), 'wood');
      }
    }
  }
  strand(g, [[px, 28, pz], [px - 6, 18, pz + 2]], PAL.driftwood[1], 0.9, 'wood');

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
    tags: Object.freeze(['WX-WAT', 'weather_recipe', 'shoal_bay']),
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
