import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_pi_island_geothermal_lagoon_turtle_cove';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 80;
const H = 48;
const D = 76;
const CX = 40;
const CZ = 38;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 8807) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9371) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 8807) {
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

function fbm2(x, z, seed = 8807) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.09 + 7.4, z * 2.09 - 5.1, seed + 17) * 0.28 +
    valueNoise2(x * 4.13 - 3.2, z * 4.13 + 12.1, seed + 37) * 0.16
  );
}

const PAL = {
  basaltRim: [0x46484f, 0x52555e, 0x3a3c42],
  coralSand: [0xe0d6be, 0xd4c9ae],
  mineralSinter: [0xd9ccb2, 0xcabca0],
  coralRose: [0xd6887e, 0xc4776d],
  turtleShell: [0x596e46, 0x4b5e3b, 0x6a8055],
  turtleSkin: [0x829166, 0x738258],
};

const PAINT_BASALT = paint('ashlar', PAL.basaltRim[0]);
const PAINT_SAND = paint('plaster', PAL.coralSand[0]);
const PAINT_SHELL = paint('scale', PAL.turtleShell[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'geothermal_turtle_lagoon_basin',
    kind: 'pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 2600,
    bedY: localY(3),
    lipY: localY(11),
    center: localVec(CX, 7, CZ),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "geothermal_lagoon_warm_vent",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "geothermal_turtle_lagoon_basin",
    position: Object.freeze([-0.5, 0.2, -0.5]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.78,
    aeratedCore: true,
    flowVelocityMps: 1.05,
    causticDepthAbsorption: 0.5,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.4, 0.2, -0.4]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.3, 0.2, 0.2]), radiusM: 0.48 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_turtle_lagoon_water',
    kind: 'water',
    label: 'Sample warm geothermal water in the dry-rimmed coral lagoon basin',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 30), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 11, CZ + 20), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 32), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_turtle_bask_clue',
    kind: 'clue',
    label: 'Inspect basking sea-turtle nest ledge and warm sinter vents',
    approachLocal: Object.freeze({ position: localVec(CX + 22, 2, CZ + 18), yaw: Math.PI * 1.25 }),
    contactLocal: Object.freeze({ position: localVec(CX + 12, 12, CZ + 12), yaw: Math.PI * 1.25 }),
    exitLocal: Object.freeze({ position: localVec(CX + 24, 2, CZ + 20), yaw: Math.PI * 0.25 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'turtle_lagoon_water_port',
      kind: 'water',
      socket: 'sock_turtle_lagoon_water',
      at: localNominal(CX, 11, CZ + 20),
    }),
    Object.freeze({
      id: 'turtle_cove_nest_clue',
      kind: 'clue',
      socket: 'sock_turtle_bask_clue',
      at: localNominal(CX + 12, 12, CZ + 12),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.016,
  mistLayerHeightM: 1.05,
  sprayIntensity: 0.14,
  windDriftMps: 2.0,
  ambientWarmth: 0.72,
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'coral') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. 100% DRY closed-wall basalt & coral-sand geothermal lagoon basin grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dx = (x - CX) / 34;
      const dz = (z - CZ) / 31;
      const dist = Math.hypot(dx, dz);
      const n = fbm2(x * 0.095, z * 0.095, 3109);
      if (dist > 0.95 + (n - 0.5) * 0.22) continue;

      const isBasin = dist <= 0.62;
      const isBackRidge = dist > 0.62 && z < CZ - 8;
      const hTop = isBasin
        ? 3
        : isBackRidge
          ? Math.round(14 + (1 - Math.abs(dist - 0.78) * 3.5) * 14.0 + (n - 0.5) * 3.5)
          : Math.max(2, Math.round(11 - Math.max(0, dist - 0.72) * 32 + (n - 0.5) * 2.0));

      for (let y = 0; y <= hTop; y++) {
        const hn = hash3i(x, y, z, 4409);
        let col;
        if (isBasin) {
          col = PAINT_SAND(x, y, z);
        } else if (isBackRidge && y > 12) {
          col = hn > 0.78 ? pick(PAL.mineralSinter, hn) : PAINT_BASALT(x, y, z);
        } else {
          col = y >= hTop - 2 ? PAINT_SAND(x, y, z) : PAINT_BASALT(x, y, z);
        }
        setV(x, y, z, col, 'coral');
      }
      if (!isBasin && z > CZ && dist > 0.62 && dist < 0.76 && hash2i(x, z, 881) > 0.95) {
        setV(x, hTop + 1, z, pick(PAL.coralRose, hash2i(x, z, 887)), 'coral');
      }
    }
  }

  // 2. Sculpted resting sea turtles basking on the warm south-east coral ledge
  const turtles = [
    { x: CX + 12, y: 12, z: CZ + 14, r: 4.0 },
    { x: CX - 13, y: 11, z: CZ + 15, r: 3.3 },
  ];
  for (const t of turtles) {
    for (let dx = -Math.ceil(t.r + 1); dx <= Math.ceil(t.r + 1); dx++) {
      for (let dz = -Math.ceil(t.r + 1); dz <= Math.ceil(t.r + 1); dz++) {
        const d = Math.hypot(dx / t.r, dz / (t.r * 1.2));
        if (d <= 0.96) {
          const h = Math.round(Math.sqrt(Math.max(0, 1 - d * d)) * 2.5);
          for (let dy = 0; dy <= h; dy++) {
            setV(t.x + dx, t.y + dy, t.z + dz, PAINT_SHELL(t.x + dx, t.y + dy, t.z + dz), 'sand');
          }
        }
      }
    }
    // Head + flippers
    setV(t.x, t.y, t.z - Math.ceil(t.r * 1.3), PAL.turtleSkin[0], 'coral');
    setV(t.x - Math.ceil(t.r * 1.1), t.y, t.z - 1, PAL.turtleSkin[1], 'coral');
    setV(t.x + Math.ceil(t.r * 1.1), t.y, t.z - 1, PAL.turtleSkin[1], 'coral');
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
    tags: Object.freeze(['W-HYD', 'culture', 'pelagic', 'biome_wonder']),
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
