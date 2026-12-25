import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_claw_charred_great_trunk';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 80;
const H = 84;
const D = 80;
const CX = 40;
const CZ = 40;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 9203) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9209) {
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
  soil: [0x473828, 0x3b2e20, 0x544230],
  needle: [0x6e5432, 0x5c4427],
  bark: [0x593e2b, 0x473122, 0x6b4b35],
  heartwood: [0xa67a52, 0x8f6642],
  char: [0x1c1715, 0x29211d],
  ember: [0xb83c1d, 0x8c2a14],
  amber: [0xd99226, 0xbf7a1b],
  bone: [0xe6dfd1, 0xd1c9b8],
});

const PAINT_BARK = paint('timber', PAL.bark[0]);
const PAINT_HEART = paint('endgrain', PAL.heartwood[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_claw_talon_clue',
    kind: 'clue',
    label: 'Extract the white bone talon tip trapped inside amber resin on the charred claw furrow',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 30), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 22, CZ + 18), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 34), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'great_trunk_claw_clue',
      kind: 'clue',
      socket: 'sock_claw_talon_clue',
      at: localNominal(CX, 22, CZ + 18),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.013,
  mistLayerHeightM: 0.4,
  sprayIntensity: 0.0,
  windDriftMps: 1.4,
  ambientWarmth: 0.44,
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

  // 1. Highland soil & pine-needle mound base grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const r = Math.hypot((x - CX) / 34, (z - CZ) / 34);
      if (r > 1.0) continue;
      const topY = Math.max(2, Math.round((1 - r * r) * 7 + hash2i(x, z, 9221) * 2.5));
      for (let y = 0; y <= topY; y++) {
        const col = y === topY && hash2i(x, z, 9227) > 0.48
          ? pick(PAL.needle, hash3i(x, y, z, 9239))
          : pick(PAL.soil, hash3i(x, y, z, 9241));
        setV(x, y, z, col, 'stone');
      }
    }
  }

  // 2. Massive flared-root ancient cedar trunk snapped jaggedly at ~3.2m
  for (let y = 2; y <= 68; y++) {
    const flare = y < 22 ? Math.pow((22 - y) / 22, 1.8) * 11 : 0;
    const baseR = 14.5 + flare;
    for (let x = CX - 28; x <= CX + 28; x++) {
      for (let z = CZ - 28; z <= CZ + 28; z++) {
        const dx = x - CX;
        const dz = z - CZ;
        const ang = Math.atan2(dz, dx);
        const rootWave = y < 24 ? Math.sin(ang * 5) * (1 - y / 24) * 3.8 : 0;
        const barkRidges = Math.sin(ang * 14 + hash2i(x, z, 9257) * 0.4) * 0.9;
        const r = Math.hypot(dx, dz);
        const snapH = 54 + Math.round(Math.sin(ang * 3 + 0.6) * 8 + hash2i(x, z, 9277) * 5);
        if (y > snapH) continue;
        if (r > baseR + rootWave + barkRidges) continue;

        // Three deep diagonal charred claw furrows on the +Z front face
        let inFurrow = false;
        if (z > CZ + 6 && y >= 14 && y <= 46) {
          for (const offset of [-6, 0, 6]) {
            const targetX = CX + offset + (y - 30) * 0.24;
            if (Math.abs(x - targetX) < 1.8 && r > baseR - 4.2) {
              inFurrow = true;
              break;
            }
          }
        }
        if (inFurrow && r > baseR - 1.8) continue;

        let col;
        let mat = 'stone';
        if (inFurrow) {
          const isEmber = hash3i(x, y, z, 9281) > 0.87;
          col = isEmber ? pick(PAL.ember, hash3i(x, y, z, 9283)) : pick(PAL.char, hash3i(x, y, z, 9293));
          mat = isEmber ? 'emissive_glass' : 'emissive_lamp';
        } else if (y >= snapH - 2 && r < baseR - 1.5) {
          col = PAINT_HEART(x, y, z);
        } else {
          col = PAINT_BARK(x, y, z);
        }
        setV(x, y, z, col, mat);
      }
    }
  }

  // 3. Oozing amber pine resin beads down the middle claw furrow
  strand(g, [[CX - 1, 34, CZ + 15], [CX - 2, 26, CZ + 16], [CX - 2, 20, CZ + 16]], PAL.amber[0], 1.1, 'emissive_glass');
  strand(g, [[CX + 5, 29, CZ + 15], [CX + 4, 21, CZ + 16]], PAL.amber[1], 0.9, 'emissive_glass');

  // 4. White bone talon tip embedded in the amber bead
  strand(g, [[CX - 2, 22, CZ + 16], [CX - 1, 20, CZ + 19], [CX + 1, 19, CZ + 20]], PAL.bone[0], 0.95, 'scale');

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
    tags: Object.freeze(['W-DRY', 'clue_site', 'biome_wonder', 'megafauna_trace']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
