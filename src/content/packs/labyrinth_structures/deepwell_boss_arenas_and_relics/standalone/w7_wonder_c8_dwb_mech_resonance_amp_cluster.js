import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_resonance_amp_cluster';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 72;
const H = 76;
const D = 72;
const CX = 36;
const CZ = 36;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 5309) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9001) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const PAL = {
  plinthDark: [0x2a2c33, 0x33363e, 0x22242a],
  brass: [0xb88f3d, 0xc99f4a, 0x99732e],
  copper: [0xa6643a, 0x915430],
  crystalRes: [0x76d6e8, 0x9be9f7, 0x5ab8cc],
};

const PAINT_PLINTH = paint('ashlar', PAL.plinthDark[0]);
const PAINT_BRASS = paint('metal', PAL.brass[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'resonance_amp_harmonic_burst',
  label: 'Event-gated harmonic crystal amplification burst across boss arena',
  emitterLocal: localVec(CX, 44, CZ),
  radiusM: 5.2,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_resonance_amp_clue',
    kind: 'clue',
    label: 'Inspect brass-ringed resonance tuning crystals on the plinth',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 26), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 16, CZ + 10), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 28), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'resonance_amp_tuning_clue',
      kind: 'clue',
      socket: 'sock_resonance_amp_clue',
      at: localNominal(CX, 16, CZ + 10),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.014,
  mistLayerHeightM: 0.6,
  sprayIntensity: 0.0,
  windDriftMps: 0.8,
  ambientWarmth: 0.45,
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

  // 1. Octagonal dark-basalt tuning plinth with brass trim grounded at y = 0
  for (let x = 8; x < W - 8; x++) {
    for (let z = 8; z < D - 8; z++) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - CZ);
      const oct = Math.max(dx, dz, (dx + dz) * 0.72);
      if (oct > 25) continue;
      const tier = oct < 16 ? 12 : oct < 21 ? 8 : 4;
      for (let y = 0; y <= tier; y++) {
        const isTrim = (tier === 8 && y === 8 && oct > 19.5) || (tier === 12 && y === 12 && oct > 14.5);
        setV(x, y, z, isTrim ? PAINT_BRASS(x, y, z) : PAINT_PLINTH(x, y, z), 'metal');
      }
    }
  }

  // 2. Central tall resonance crystal prism + 6 angled harmonic satellite prisms
  const drawPrism = (bx, by, bz, height, radius, leanX, leanZ) => {
    const steps = height;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = bx + leanX * t;
      const cz = bz + leanZ * t;
      const cy = by + i;
      const r = t > 0.78 ? radius * (1 - (t - 0.78) / 0.22) : radius;
      const b = Math.ceil(r + 1);
      for (let dx = -b; dx <= b; dx++) {
        for (let dz = -b; dz <= b; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > r * 1.35) continue;
          const vx = Math.round(cx + dx);
          const vz = Math.round(cz + dz);
          const isBrassCollar = (i === 10 || i === 22) && radius >= 3.5;
          setV(vx, cy, vz, isBrassCollar ? PAINT_BRASS(vx, cy, vz) : pick(PAL.crystalRes, hash3i(vx, cy, vz, 733)), isBrassCollar ? 'mineral' : 'emissive_glass');
        }
      }
    }
  };

  drawPrism(CX, 12, CZ, 56, 4.8, 0, 0);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const bx = CX + Math.cos(ang) * 11;
    const bz = CZ + Math.sin(ang) * 11;
    const h = 30 + (i % 3) * 6;
    drawPrism(bx, 10, bz, h, 2.8, Math.cos(ang) * 6.5, Math.sin(ang) * 6.5);
    // Copper grounding conduit connecting each satellite crystal to the plinth rim
    strand(g, [[bx, 11, bz], [CX + Math.cos(ang) * 18, 9, CZ + Math.sin(ang) * 18]], PAL.copper[i & 1], 0.7, 'metal');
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
    tags: Object.freeze(['W-DRY', 'W-ANOM', 'deepwell', 'boss_arena', 'biome_wonder']),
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
