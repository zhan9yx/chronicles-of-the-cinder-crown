import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_fog_autumn_leaf_drift';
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

function hash2i(x, z, seed = 2111) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 2129) {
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
  brookRock: [0x6e6a61, 0x5c5850, 0x807b71],
  innerBed: [0x47433c, 0x3b3731],
  mapleBark: [0x4d3a2c, 0x3d2e23],
  leafOchre: [0xb84c24, 0xd47a28, 0x9e321e, 0xd9a638],
});

const PAINT_ROCK = paint('ashlar', PAL.brookRock[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'autumn_brook_basin_shell',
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
    id: "autumn_brook_weir_source",
    kind: "brook_weir",
    fluidKind: "water",
    targetContainerId: "autumn_brook_basin_shell",
    position: Object.freeze([-0.75, 0.8, -0.3]),
    normal: Object.freeze([0.8215, -0.541, 0.1803]),
    thicknessM: 0.58,
    aeratedCore: true,
    flowVelocityMps: 1.55,
    causticDepthAbsorption: 0.48,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.2, 0.35, -0.1]), radiusM: 0.48 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_autumn_brook_water',
    kind: 'water',
    label: 'Scoop cold autumn brook water from the dry-walled stone channel anchor',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 32), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 14, CZ + 18), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 36), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_autumn_leaf_clue',
    kind: 'clue',
    label: 'Examine wind-swept ochre and crimson maple leaves along the stepping-stone rim',
    approachLocal: Object.freeze({ position: localVec(CX + 26, 2, CZ + 8), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: localVec(CX + 18, 14, CZ + 2), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: localVec(CX + 30, 2, CZ + 8), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'autumn_brook_water_port',
      kind: 'water',
      socket: 'sock_autumn_brook_water',
      at: localNominal(CX, 14, CZ + 18),
    }),
    Object.freeze({
      id: 'autumn_leaf_clue_port',
      kind: 'clue',
      socket: 'sock_autumn_leaf_clue',
      at: localNominal(CX + 18, 14, CZ + 2),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'autumn_leaf_drift',
  weatherStateKey: 'autumn_leaf_drift',
  seasonAffinity: 'autumn',
  fogDensity: 0.012,
  mistLayerHeightM: 1.4,
  sprayIntensity: 0.16,
  windDriftMps: 4.8,
  ambientWarmth: 0.68,
  volumetricFog: Object.freeze({
    enabled: true,
    density: 0.012,
    albedo: 0xbac7cc,
    anisotropy: 0.35,
    lengthM: 76.0,
    ambientInject: 0.42,
    skyAffect: 0.62,
  }),
  gpuParticles3D: Object.freeze({
    enabled: true,
    amount: 950,
    lifetimeS: 6.2,
    emissionShape: 'box',
    emissionBoxExtentsM: Object.freeze([12.0, 3.0, 12.0]),
    emissionOffsetY: 10.5,
    direction: Object.freeze([0.74, -0.58, 0.24]),
    spreadDeg: 26.0,
    initialVelocityMinMps: 2.2,
    initialVelocityMaxMps: 4.8,
    gravity: Object.freeze([0.65, -0.62, 0.15]),
    scaleM: Object.freeze([0.12, 0.025, 0.14]),
    colorTint: 0xd9732b,
    alpha: 0.92,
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

  // 1. 100% DRY closed-wall hollow autumn brook basin grounded at y = 0
  for (let x = 14; x <= W - 14; x++) {
    for (let z = 14; z <= D - 12; z++) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - (CZ + 2));
      if (dx > 25 || dz > 23) continue;
      const inHollow = dx <= 19 && dz <= 17;
      const topY = inHollow ? 4 : 14;
      for (let y = 0; y <= topY; y++) {
        let col;
        if (y === topY && !inHollow && hash2i(x, z, 2131) > 0.65) {
          col = pick(PAL.leafOchre, hash3i(x, y, z, 2137));
        } else if (inHollow) {
          col = pick(PAL.innerBed, hash3i(x, y, z, 2141));
        } else {
          col = PAINT_ROCK(x, y, z);
        }
        setV(x, y, z, col, 'stone');
      }
    }
  }

  // 2. Dry stone weir lip protruding inward over empty hollow basin
  for (let x = CX - 24; x <= CX - 13; x++) {
    for (let z = CZ - 12; z <= CZ - 2; z++) {
      for (let y = 15; y <= 21; y++) {
        setV(x, y, z, PAINT_ROCK(x, y, z), 'stone');
      }
    }
  }

  // 3. Gnarled autumn maple trunk & foliage canopy attached above basin rim
  strand(g, [[CX - 26, 0, CZ - 14], [CX - 22, 18, CZ - 10], [CX - 12, 38, CZ - 4], [CX + 6, 46, CZ + 2]], PAL.mapleBark[0], 3.0, 'wood');
  strand(g, [[CX - 12, 38, CZ - 4], [CX - 2, 48, CZ - 14]], PAL.mapleBark[1], 1.7, 'wood');
  const clusters = [
    [CX + 6, 49, CZ + 2, 8],
    [CX - 4, 49, CZ - 13, 6.5],
    [CX - 10, 42, CZ - 2, 6.5],
  ];
  for (const [bx, by, bz, br] of clusters) {
    const b = Math.ceil(br);
    for (let dx = -b; dx <= b; dx++) {
      for (let dy = -Math.ceil(br * 0.65); dy <= Math.ceil(br * 0.65); dy++) {
        for (let dz = -b; dz <= b; dz++) {
          const d = Math.hypot(dx / br, dy / (br * 0.65), dz / br);
          if (d > 1.0 || hash3i(bx + dx, by + dy, bz + dz, 2153) < 0.24) continue;
          setV(bx + dx, by + dy, bz + dz, pick(PAL.leafOchre, hash3i(bx + dx, by + dy, bz + dz, 2161)), 'leaf');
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
    tags: Object.freeze(['WX-WAT', 'weather_recipe', 'autumn_drift']),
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
