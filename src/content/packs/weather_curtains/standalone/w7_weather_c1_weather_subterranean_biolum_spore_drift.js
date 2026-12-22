import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_weather_subterranean_biolum_spore_drift';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 84;
const H = 72;
const D = 84;
const CX = 42;
const CZ = 42;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 1409) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 1423) {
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
  basalt: [0x2a2c33, 0x353840, 0x202228],
  innerRock: [0x1c1e24, 0x24262e],
  stalk: [0x9ea89e, 0x879187],
  capTeal: [0x2e8f8a, 0x45b8ae, 0x1f6966],
  capBlue: [0x356ea8, 0x5296d9],
  sporeGlow: [0x70ffe2, 0x5ce1ff],
});

const PAINT_BASALT = paint('ashlar', PAL.basalt[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'biolum_spore_surge_updraft',
  label: 'Event-gated high-density turquoise and sapphire bioluminescent spore surge updraft',
  emitterLocal: localVec(CX, 28, CZ - 8),
  radiusM: 6.0,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'subterranean_spore_basin_shell',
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
    id: "subterranean_warm_seep_source",
    kind: "thermal_seep",
    fluidKind: "water",
    targetContainerId: "subterranean_spore_basin_shell",
    position: Object.freeze([-0.7, 0.75, -0.75]),
    normal: Object.freeze([0.7401, -0.6201, 0.2601]),
    thicknessM: 0.62,
    aeratedCore: true,
    flowVelocityMps: 1.65,
    causticDepthAbsorption: 0.54,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.2, 0.35, -0.1]), radiusM: 0.45 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_spore_basin_water',
    kind: 'water',
    label: 'Sample warm underground river water from the dry-walled basalt basin anchor',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 32), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 14, CZ + 18), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 36), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_spore_cap_clue',
    kind: 'clue',
    label: 'Inspect the bioluminescent giant mushroom gills feeding the rising spore drift',
    approachLocal: Object.freeze({ position: localVec(CX + 26, 2, CZ + 8), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: localVec(CX + 18, 22, CZ + 2), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: localVec(CX + 30, 2, CZ + 8), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'spore_basin_water_port',
      kind: 'water',
      socket: 'sock_spore_basin_water',
      at: localNominal(CX, 14, CZ + 18),
    }),
    Object.freeze({
      id: 'spore_cap_clue_port',
      kind: 'clue',
      socket: 'sock_spore_cap_clue',
      at: localNominal(CX + 18, 22, CZ + 2),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'subterranean_biolum_spore_drift',
  weatherStateKey: 'subterranean_biolum_spore_drift',
  seasonAffinity: 'subterranean_perennial',
  fogDensity: 0.018,
  mistLayerHeightM: 2.2,
  sprayIntensity: 0.24,
  windDriftMps: 0.85,
  ambientWarmth: 0.36,
  volumetricFog: Object.freeze({
    enabled: true,
    density: 0.018,
    albedo: 0x3b6e78,
    anisotropy: 0.38,
    lengthM: 56.0,
    ambientInject: 0.35,
    skyAffect: 0.15,
  }),
  gpuParticles3D: Object.freeze({
    enabled: true,
    amount: 1100,
    lifetimeS: 8.0,
    emissionShape: 'box',
    emissionBoxExtentsM: Object.freeze([11.0, 1.5, 11.0]),
    emissionOffsetY: 1.5,
    direction: Object.freeze([0.1, 0.96, 0.08]),
    spreadDeg: 26.0,
    initialVelocityMinMps: 0.35,
    initialVelocityMaxMps: 1.15,
    gravity: Object.freeze([0.04, 0.16, -0.02]),
    scaleM: Object.freeze([0.06, 0.06, 0.06]),
    colorTint: 0x70ffe2,
    alpha: 0.9,
    alignToVelocity: false,
  }),
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'basalt') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. 100% DRY closed-wall hollow basalt cavern basin grounded at y = 0
  for (let x = 14; x <= W - 14; x++) {
    for (let z = 14; z <= D - 12; z++) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - (CZ + 2));
      if (dx > 25 || dz > 23) continue;
      const inHollow = dx <= 19 && dz <= 17;
      // Subtle flush carved thermal seep lip notch along the north rim (away from the mushroom stems)
      const isSeepLip = !inHollow && z <= CZ - 15 && x >= CX - 13 && x <= CX - 6;
      const topY = inHollow ? 4 : (isSeepLip ? 13 : 15);
      for (let y = 0; y <= topY; y++) {
        setV(
          x,
          y,
          z,
          inHollow ? pick(PAL.innerRock, hash3i(x, y, z, 1427)) : PAINT_BASALT(x, y, z),
          inHollow ? 'stone' : 'basalt'
        );
      }
    }
  }

  // 2. Two giant bioluminescent mushroom emitter anchors growing cleanly from the solid basalt rim corners
  //    (awkward floating dark corner block bracket piercing the short mushroom stem removed!)
  const shrooms = [
    { bx: CX + 21, bz: CZ - 17, h: 48, capR: 15, blue: false },
    { bx: CX - 22, bz: CZ - 18, h: 36, capR: 11, blue: true },
  ];
  for (const s of shrooms) {
    // Grounded flared mycelial foot seated squarely on the wide basalt rim corner at y = 15..17
    g.ellipsoid(s.bx, 16, s.bz, s.capR * 0.28, 2.0, s.capR * 0.28, PAL.stalk[1], 'fungus');
    strand(g, [[s.bx, 15, s.bz], [s.bx - 1, s.h * 0.62, s.bz + 1], [s.bx, s.h, s.bz]], PAL.stalk[0], s.capR * 0.23, 'fungus');
    const capY = s.h;
    const b = Math.ceil(s.capR);
    for (let dx = -b; dx <= b; dx++) {
      for (let dz = -b; dz <= b; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > s.capR) continue;
        const archH = Math.round(Math.sqrt(Math.max(0, 1 - (d / s.capR) * (d / s.capR))) * (s.capR * 0.65));
        for (let dy = 0; dy <= archH; dy++) {
          const isGill = dy === 0 && d > s.capR * 0.28;
          const isSpot = dy === archH && hash2i(s.bx + dx, s.bz + dz, 1433) > 0.88;
          const col = isGill || isSpot
            ? pick(PAL.sporeGlow, hash3i(s.bx + dx, capY + dy, s.bz + dz, 1439))
            : s.blue
              ? pick(PAL.capBlue, hash3i(s.bx + dx, capY + dy, s.bz + dz, 1447))
              : pick(PAL.capTeal, hash3i(s.bx + dx, capY + dy, s.bz + dz, 1451));
          setV(s.bx + dx, capY + dy, s.bz + dz, col, isGill || isSpot ? 'emissive_glass' : 'fungus');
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
    tags: Object.freeze(['WX-WAT', 'W-ANOM', 'weather_recipe', 'subterranean_spore']),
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
