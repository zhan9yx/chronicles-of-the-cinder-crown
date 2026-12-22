import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_weather_spring_sakura_breeze';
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

function hash2i(x, z, seed = 1201) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 1213) {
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
  granite: [0x8c8a82, 0x78766e, 0x9e9c93],
  innerStone: [0x5d5b54, 0x4f4d47],
  cherryBark: [0x4f3831, 0x3f2c26],
  petal: [0xf2ccd6, 0xe8b3c2, 0xfae6ec],
  moss: [0x547842, 0x648c4f],
});

const PAINT_GRANITE = paint('ashlar', PAL.granite[0]);
const PAINT_BARK = paint('timber', PAL.cherryBark[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'sakura_garden_basin_shell',
    kind: 'basin',
    closedShell: true,
    initialMass: 0,
    floorY: localY(4),
    rimY: localY(15),
    centerLocal: localVec(CX, 9, CZ + 2),
    halfExtentsM: Object.freeze({ x: 1.05, y: 0.28, z: 0.95 }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "sakura_bamboo_spout_source",
    kind: "spring_spout",
    fluidKind: "water",
    targetContainerId: "sakura_garden_basin_shell",
    position: Object.freeze([-0.7, 0.95, -0.5]),
    normal: Object.freeze([0.7827, -0.582, 0.2208]),
    thicknessM: 0.56,
    aeratedCore: true,
    flowVelocityMps: 1.45,
    causticDepthAbsorption: 0.42,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.2, 0.4, -0.2]), radiusM: 0.48 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_sakura_basin_water',
    kind: 'water',
    label: 'Draw spring water from the dry-walled sakura garden basin anchor',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 32), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 14, CZ + 18), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 36), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_sakura_breeze_clue',
    kind: 'clue',
    label: 'Inspect the dry fallen sakura petal drift along the carved granite rim',
    approachLocal: Object.freeze({ position: localVec(CX + 26, 2, CZ + 10), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: localVec(CX + 18, 15, CZ + 2), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: localVec(CX + 30, 2, CZ + 10), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'sakura_basin_water_port',
      kind: 'water',
      socket: 'sock_sakura_basin_water',
      at: localNominal(CX, 14, CZ + 18),
    }),
    Object.freeze({
      id: 'sakura_petal_clue_port',
      kind: 'clue',
      socket: 'sock_sakura_breeze_clue',
      at: localNominal(CX + 18, 15, CZ + 2),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'spring_sakura_breeze',
  weatherStateKey: 'spring_sakura_breeze',
  seasonAffinity: 'spring',
  fogDensity: 0.008,
  mistLayerHeightM: 0.9,
  sprayIntensity: 0.14,
  windDriftMps: 3.2,
  ambientWarmth: 0.72,
  volumetricFog: Object.freeze({
    enabled: true,
    density: 0.008,
    albedo: 0xf7e6ec,
    anisotropy: 0.3,
    lengthM: 72.0,
    ambientInject: 0.45,
    skyAffect: 0.7,
  }),
  gpuParticles3D: Object.freeze({
    enabled: true,
    amount: 900,
    lifetimeS: 6.5,
    emissionShape: 'box',
    emissionBoxExtentsM: Object.freeze([12.0, 2.5, 12.0]),
    emissionOffsetY: 11.0,
    direction: Object.freeze([-0.68, -0.52, -0.5]),
    spreadDeg: 28.0,
    initialVelocityMinMps: 1.2,
    initialVelocityMaxMps: 2.8,
    gravity: Object.freeze([-0.3, -0.45, -0.2]),
    scaleM: Object.freeze([0.08, 0.02, 0.12]),
    colorTint: 0xf7d0dc,
    alpha: 0.88,
    alignToVelocity: false,
  }),
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'moss') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. 100% DRY closed-wall hollow granite garden basin grounded at y = 0
  for (let x = 14; x <= W - 14; x++) {
    for (let z = 16; z <= D - 12; z++) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - (CZ + 2));
      if (dx > 25 || dz > 23) continue;
      const inHollow = dx <= 19 && dz <= 17;
      const topY = inHollow ? 4 : 15;
      for (let y = 0; y <= topY; y++) {
        let col;
        if (y === topY && !inHollow && hash2i(x, z, 1223) > 0.72) {
          col = pick(PAL.petal, hash3i(x, y, z, 1229));
        } else if (y === topY && !inHollow && hash2i(x, z, 1231) > 0.62) {
          col = pick(PAL.moss, hash3i(x, y, z, 1237));
        } else if (inHollow) {
          col = pick(PAL.innerStone, hash3i(x, y, z, 1249));
        } else {
          col = PAINT_GRANITE(x, y, z);
        }
        setV(x, y, z, col, 'moss');
      }
    }
  }

  // 2. Dry stone spout plinth on the northwest corner for volumetric fluid source anchor
  for (let x = CX - 24; x <= CX - 14; x++) {
    for (let z = CZ - 18; z <= CZ - 8; z++) {
      for (let y = 16; y <= 23; y++) {
        setV(x, y, z, PAINT_GRANITE(x, y, z), 'stone');
      }
    }
  }
  // Stone channel lip protruding inward over the empty dry basin
  for (let x = CX - 15; x <= CX - 11; x++) {
    for (let z = CZ - 13; z <= CZ - 9; z++) {
      setV(x, 18, z, PAINT_GRANITE(x, 18, z), 'stone');
      if (z === CZ - 13 || z === CZ - 9) setV(x, 19, z, PAINT_GRANITE(x, 19, z), 'stone');
    }
  }

  // 3. Leaning cherry-wood trunk & blossoming branch arching over the basin rim
  strand(g, [[CX - 28, 0, CZ - 14], [CX - 24, 18, CZ - 10], [CX - 14, 38, CZ - 4], [CX + 4, 48, CZ + 2]], PAL.cherryBark[0], 3.0, 'wood');
  strand(g, [[CX - 14, 38, CZ - 4], [CX - 4, 48, CZ - 14]], PAL.cherryBark[1], 1.8, 'wood');
  strand(g, [[CX - 20, 26, CZ - 8], [CX - 10, 34, CZ + 10]], PAL.cherryBark[0], 1.6, 'wood');

  // Sparse solid blossom clusters attached directly to the leaning branches
  const blooms = [
    [CX + 4, 50, CZ + 2, 7],
    [CX - 6, 48, CZ - 13, 6],
    [CX - 10, 37, CZ + 10, 5.5],
    [CX - 12, 42, CZ - 2, 6],
  ];
  for (const [bx, by, bz, br] of blooms) {
    const b = Math.ceil(br);
    for (let dx = -b; dx <= b; dx++) {
      for (let dy = -Math.ceil(br * 0.65); dy <= Math.ceil(br * 0.65); dy++) {
        for (let dz = -b; dz <= b; dz++) {
          const d = Math.hypot(dx / br, dy / (br * 0.65), dz / br);
          if (d > 1.0 || hash3i(bx + dx, by + dy, bz + dz, 1259) < 0.25) continue;
          setV(bx + dx, by + dy, bz + dz, pick(PAL.petal, hash3i(bx + dx, by + dy, bz + dz, 1277)), 'leaf');
        }
      }
    }
  }
  // Ensure trunk base meets ground cleanly
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      if (Math.hypot(dx, dz) <= 3.2) {
        setV(CX - 28 + dx, 0, CZ - 14 + dz, PAINT_BARK(CX - 28 + dx, 0, CZ - 14 + dz), 'wood');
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
    tags: Object.freeze(['WX-WAT', 'weather_recipe', 'spring_sakura']),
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
