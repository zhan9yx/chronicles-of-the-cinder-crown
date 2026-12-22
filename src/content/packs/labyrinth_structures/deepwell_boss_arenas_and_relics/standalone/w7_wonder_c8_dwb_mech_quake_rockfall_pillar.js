import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_quake_rockfall_pillar';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 74;
const H = 90;
const D = 74;
const CX = 37;
const CZ = 37;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 4211) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 8893) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 4211) {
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

function fbm2(x, z, seed = 4211) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.09 + 7.1, z * 2.09 - 4.4, seed + 19) * 0.28 +
    valueNoise2(x * 4.13 - 3.6, z * 4.13 + 12.2, seed + 41) * 0.16
  );
}

const PAL = {
  basaltDark: [0x2f3138, 0x393c44, 0x25272d],
  basaltMid: [0x4c505a, 0x575b66, 0x41444d],
  ironBand: [0x594a3c, 0x473a2f],
  warningAmber: [0xe08f34, 0xc77622],
  basinBed: [0x33363d, 0x2a2d33],
};

const PAINT_BASALT = paint('ashlar', PAL.basaltMid[0]);
const PAINT_IRON = paint('metal', PAL.ironBand[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'quake_rockfall_pillar_collapse',
  label: 'Event-gated seismic fault line fracture and rockfall release',
  emitterLocal: localVec(CX, 46, CZ),
  radiusM: 3.8,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'quake_pillar_seep_moat',
    kind: 'pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 1120,
    bedY: localY(2),
    lipY: localY(9),
    center: localVec(CX, 5, CZ),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "quake_pillar_fault_seep",
    kind: "seep",
    fluidKind: "water",
    targetContainerId: "quake_pillar_seep_moat",
    position: Object.freeze([-0.7, 0.2, -0.3]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.62,
    aeratedCore: true,
    flowVelocityMps: 0.85,
    causticDepthAbsorption: 0.5,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.6, 0.15, 0.4]), radiusM: 0.48 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_quake_pillar_water',
    kind: 'water',
    label: 'Inspect seepage channel ringing the fractured rockfall pillar',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 28), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 9, CZ + 18), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 30), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_quake_pillar_clue',
    kind: 'clue',
    label: 'Examine strained iron clamping bands and seismic fault cracks',
    approachLocal: Object.freeze({ position: localVec(CX - 20, 2, CZ + 18), yaw: Math.PI * 0.78 }),
    contactLocal: Object.freeze({ position: localVec(CX - 10, 18, CZ + 8), yaw: Math.PI * 0.78 }),
    exitLocal: Object.freeze({ position: localVec(CX - 22, 2, CZ + 20), yaw: -Math.PI * 0.22 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'quake_pillar_water_port',
      kind: 'water',
      socket: 'sock_quake_pillar_water',
      at: localNominal(CX, 9, CZ + 18),
    }),
    Object.freeze({
      id: 'quake_pillar_fault_clue',
      kind: 'clue',
      socket: 'sock_quake_pillar_clue',
      at: localNominal(CX - 10, 18, CZ + 8),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.015,
  mistLayerHeightM: 0.65,
  sprayIntensity: 0.1,
  windDriftMps: 1.4,
  ambientWarmth: 0.48,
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

  // 1. 100% DRY closed-wall circular seepage moat grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dist = Math.hypot(x - CX, z - CZ);
      const n = fbm2(x * 0.1, z * 0.1, 2111);
      if (dist > 31 + (n - 0.5) * 3.5) continue;
      const isMoat = dist >= 12.5 && dist <= 20.5;
      const isRim = dist > 20.5 && dist <= 24.5;
      const hTop = isMoat ? 2 : isRim ? 9 : dist < 12.5 ? 7 : Math.max(2, Math.round(8 - (dist - 24.5) * 0.9));
      for (let y = 0; y <= hTop; y++) {
        setV(x, y, z, isMoat ? pick(PAL.basinBed, hash3i(x, y, z, 307)) : PAINT_BASALT(x, y, z), 'basalt');
      }
    }
  }

  // 2. Fractured seismic basalt pillar braced by iron bands with amber fracture veins
  for (let y = 7; y <= 82; y++) {
    const t = (y - 7) / 75;
    const isBand = y === 24 || y === 46 || y === 66;
    const faultOffset = Math.sin(t * Math.PI * 2) * 1.4;
    const r = (isBand ? 10.6 : 9.6 * (1 - t * 0.16) + Math.sin(y * 0.4) * 0.45);
    const b = Math.ceil(r + 1);
    for (let dx = -b; dx <= b; dx++) {
      for (let dz = -b; dz <= b; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        // Diagonal seismic fault seam splitting the pillar
        const crack = Math.abs((dx - faultOffset) * 0.8 + dz * 0.4 - (y - 44) * 0.18);
        if (crack < 0.7 && !isBand && d > r - 2.6) continue;
        const vx = CX + dx;
        const vz = CZ + dz;
        if (isBand) {
          setV(vx, y, vz, PAINT_IRON(vx, y, vz), 'metal');
        } else if (crack < 1.35 && d > r - 2.0) {
          setV(vx, y, vz, pick(PAL.warningAmber, hash3i(vx, y, vz, 77)), 'emissive_glass');
        } else {
          setV(vx, y, vz, PAINT_BASALT(vx, y, vz), 'basalt');
        }
      }
    }
  }

  // 3. Fallen rockfall rubble chunks around the rim
  const rubble = [
    [CX - 23, 10, CZ + 8, 3.2],
    [CX + 22, 10, CZ - 6, 3.5],
    [CX + 14, 10, CZ + 20, 2.8],
  ];
  for (const [rx, ry, rz, rr] of rubble) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -2; dy <= 3; dy++) {
        for (let dz = -3; dz <= 3; dz++) {
          if (Math.hypot(dx, dy, dz) <= rr) setV(rx + dx, ry + dy, rz + dz, PAINT_BASALT(rx + dx, ry + dy, rz + dz), 'basalt');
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
    tags: Object.freeze(['W-HYD', 'W-ANOM', 'deepwell', 'boss_arena', 'biome_wonder']),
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
