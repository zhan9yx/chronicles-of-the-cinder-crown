import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_meteor_iron_scorched_pit';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 96;
const H = 56;
const D = 96;
const CX = 48;
const CZ = 48;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 8111) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 8123) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise2(x, z, scale, seed = 8147) {
  const sx = x / scale;
  const sz = z / scale;
  const ix = Math.floor(sx);
  const iz = Math.floor(sz);
  const fx = sx - ix;
  const fz = sz - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2(x, z, baseScale, seed = 8147) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 37) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 89) * 0.16
  );
}

const PAL = Object.freeze({
  charSoil: [0x1c1918, 0x241f1d, 0x2d2623],
  basaltRim: [0x33343a, 0x3f4149, 0x28292e],
  tundraStone: [0x595e66, 0x676d75, 0x4b4f57],
  frostCrust: [0x9aa4b0, 0x8792a0],
  meteorIron: [0x464c59, 0x586070, 0x353944, 0x6b7485],
  meteorEmber: [0x8c4420, 0xb85826, 0x663017],
});

const PAINT_BASALT = paint('ashlar', PAL.basaltRim[0]);
const PAINT_IRON = paint('metal', PAL.meteorIron[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'meteor_iron_thermal_pulse',
  label: 'Event-gated residual starfall thermal and magnetic pulse from the meteor-iron core',
  emitterLocal: localVec(CX + 2, 16, CZ - 1),
  radiusM: 4.5,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_meteor_core_clue',
    kind: 'clue',
    label: 'Touch the pitted dark-silver meteor-iron core for residual warmth',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 34), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX + 2, 12, CZ + 10), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 38), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'meteor_core_inspect_clue',
      kind: 'clue',
      socket: 'sock_meteor_core_clue',
      at: localNominal(CX + 2, 12, CZ + 10),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.015,
  mistLayerHeightM: 0.4,
  sprayIntensity: 0.0,
  windDriftMps: 1.8,
  ambientWarmth: 0.28,
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'metal') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. Stepped scorched impact crater bowl with upturned ejecta rim grounded at y = 0
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const r = Math.hypot(dx, dz);
      const n = fbm2(x, z, 13, 8161);
      const ang = Math.atan2(dz, dx);
      const ray = Math.sin(ang * 7 + n * 4.2) * 0.5 + 0.5;
      const maxR = 42 + (n - 0.5) * 8 + ray * 3.5;
      if (r > maxR) continue;

      let topY;
      if (r < 17) {
        // Inner scorched bowl floor
        topY = 4 + Math.floor((r / 17) * 3.5 + n * 2.2);
      } else if (r < 27) {
        // Upturned stepped ejecta rim crest
        const t = (r - 17) / 10;
        const arch = Math.sin(t * Math.PI);
        topY = 8 + Math.round(arch * 11 + n * 4.2 + ray * 2.4);
      } else {
        // Outer descending scorched apron into frozen tundra grit
        const t = Math.min(1, (r - 27) / Math.max(1, maxR - 27));
        topY = Math.max(2, Math.round((1 - t) * 13 + n * 3.5));
      }

      for (let y = 0; y <= topY; y++) {
        const dTop = topY - y;
        let col;
        if (r < 20) {
          if (dTop === 0 && r < 14 && hash3i(x, y, z, 8171) > 0.88) {
            col = pick(PAL.meteorEmber, hash3i(x, y, z, 8179));
          } else {
            col = pick(PAL.charSoil, hash3i(x, y, z, 8191));
          }
        } else if (r < 31) {
          col = dTop === 0
            ? (hash2i(x, z, 8209) > 0.72 ? pick(PAL.charSoil, n) : PAINT_BASALT(x, y, z))
            : PAINT_BASALT(x, y, z);
        } else {
          col = dTop === 0 && hash2i(x, z, 8219) > 0.62
            ? pick(PAL.frostCrust, n)
            : pick(PAL.tundraStone, hash3i(x, y, z, 8221));
        }
        setV(x, y, z, col, 'metal');
      }
    }
  }

  // 2. Embedded pitted dark-silver meteor-iron core with regmaglypt dimples
  const coreX = CX + 2;
  const coreY = 12;
  const coreZ = CZ - 1;
  for (let x = coreX - 13; x <= coreX + 13; x++) {
    for (let y = 3; y <= coreY + 14; y++) {
      for (let z = coreZ - 12; z <= coreZ + 12; z++) {
        const nx = (x - coreX) / 10.5;
        const ny = (y - coreY) / 9.2;
        const nz = (z - coreZ) / 9.8;
        const baseD = Math.sqrt(nx * nx + ny * ny + nz * nz);
        const dimple = Math.sin(x * 0.55 + z * 0.35) * Math.cos(y * 0.62 - x * 0.25) * 0.09;
        const grain = (hash3i(x, y, z, 8237) - 0.5) * 0.08;
        if (baseD + dimple + grain > 1.0) continue;

        const isVein = baseD > 0.78 && Math.abs(Math.sin(x * 0.4 + y * 0.5 - z * 0.35)) < 0.14;
        const col = isVein
          ? pick(PAL.meteorEmber, hash3i(x, y, z, 8243))
          : hash3i(x, y, z, 8263) > 0.35
            ? PAINT_IRON(x, y, z)
            : pick(PAL.meteorIron, hash3i(x, y, z, 8269));
        setV(x, y, z, col, isVein ? 'emissive_glass' : 'metal');
      }
    }
  }

  // 3. Radial fused-slag ejecta shards along the rim
  const shards = [
    [CX - 18, 12, CZ - 16, CX - 24, 19, CZ - 22],
    [CX + 21, 13, CZ - 14, CX + 27, 21, CZ - 18],
    [CX - 20, 12, CZ + 15, CX - 26, 18, CZ + 20],
    [CX + 19, 11, CZ + 18, CX + 25, 17, CZ + 23],
  ];
  for (let i = 0; i < shards.length; i++) {
    const [x0, y0, z0, x1, y1, z1] = shards[i];
    strand(g, [[x0, y0, z0], [x1, y1, z1]], PAL.basaltRim[i % PAL.basaltRim.length], 1.8, 'basalt');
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
    tags: Object.freeze(['W-DRY', 'W-ANOM', 'biome_landmark', 'biome_wonder', 'meteor_crater']),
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
