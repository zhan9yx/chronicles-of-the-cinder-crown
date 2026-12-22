import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_cryst_amber_resin_outcrop';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 72;
const H = 68;
const D = 66;
const CX = 36;
const CZ = 33;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 6619) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9533) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 6619) {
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

function fbm2(x, z, seed = 6619) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.11 + 8.3, z * 2.11 - 9.7, seed + 17) * 0.28 +
    valueNoise2(x * 4.09 - 4.4, z * 4.09 + 14.8, seed + 41) * 0.16
  );
}

const PAL = {
  shaleDark: [0x2a2d33, 0x32363d, 0x22242a],
  shaleBand: [0x454952, 0x4e525c, 0x3b3f47],
  amberGold: [0xd99626, 0xe8ad38, 0xc7811c],
  amberDeep: [0xa84b14, 0xbf5c1b, 0x8f3c10],
  amberHighlight: [0xf7cf66, 0xf2be49],
  fossilFern: [0x3d2410, 0x4c2e16],
};

const PAINT_SHALE = paint('ashlar', PAL.shaleDark[0]);
const PAINT_AMBER = paint('glaze', PAL.amberGold[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_amber_outcrop_clue',
    kind: 'clue',
    label: 'Inspect honey-gold amber seam and trapped fossil fern frond',
    approachLocal: Object.freeze({ position: localVec(CX - 14, 2, CZ + 22), yaw: Math.PI * 0.85 }),
    contactLocal: Object.freeze({ position: localVec(CX - 2, 16, CZ + 10), yaw: Math.PI * 0.85 }),
    exitLocal: Object.freeze({ position: localVec(CX - 16, 2, CZ + 24), yaw: -Math.PI * 0.15 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'amber_resin_fossil_clue',
      kind: 'clue',
      socket: 'sock_amber_outcrop_clue',
      at: localNominal(CX - 2, 16, CZ + 10),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.015,
  mistLayerHeightM: 0.45,
  sprayIntensity: 0.0,
  windDriftMps: 0.9,
  ambientWarmth: 0.64,
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'mineral') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. Compressed dark-slate shale plinth grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dx = (x - CX) / 29;
      const dz = (z - CZ) / 25;
      const dist = Math.hypot(dx, dz);
      const n = fbm2(x * 0.095, z * 0.095, 2207);
      if (dist > 0.94 + (n - 0.5) * 0.24) continue;
      const hBase = Math.max(1, Math.round(1.0 + Math.max(0, 1 - dist) * 7.5 + (n - 0.5) * 2.0));
      for (let y = 0; y <= hBase; y++) {
        setV(x, y, z, PAINT_SHALE(x, y, z), 'stone');
      }
    }
  }

  // 2. Layered tilted shale outcrop split to reveal the amber resin seam
  for (let y = 3; y <= 56; y++) {
    const t = y / 56;
    const shearX = (t - 0.5) * 9.0;
    const rx = 20.5 * (1 - t * 0.32) + Math.sin(y * 0.48) * 1.1;
    const rz = 15.0 * (1 - t * 0.35);
    const minX = Math.max(4, Math.floor(CX + shearX - rx - 3));
    const maxX = Math.min(W - 5, Math.ceil(CX + shearX + rx + 3));
    const minZ = Math.max(4, Math.floor(CZ - rz - 3));
    const maxZ = Math.min(D - 5, Math.ceil(CZ + rz + 3));

    for (let x = minX; x <= maxX; x++) {
      for (let z = minZ; z <= maxZ; z++) {
        const dx = (x - (CX + shearX)) / rx;
        const dz = (z - CZ) / rz;
        const n = fbm2(x * 0.12 + y * 0.06, z * 0.12 - y * 0.05, 4409);
        const r = Math.hypot(dx, dz);
        if (r > 0.95 + (n - 0.5) * 0.26) continue;

        const hn = hash3i(x, y, z, 7103);
        const seamDist = Math.abs((y - 28) + (x - CX) * 0.42);
        let col;
        if (seamDist < 4.5 && z > CZ - 2) {
          col = hn > 0.65 ? pick(PAL.amberDeep, hn) : PAINT_AMBER(x, y, z);
        } else if (Math.sin(y * 0.65 + (x - CX) * 0.25) > 0.35) {
          col = pick(PAL.shaleBand, hn);
        } else {
          col = PAINT_SHALE(x, y, z);
        }
        setV(x, y, z, col, 'mineral');
      }
    }
  }

  // 3. Exposed honey-gold translucent amber resin cores bulging out of the shale cleft
  const amberLobes = [
    [CX - 2, 26, CZ + 9, 8.2, 10.5, 6.4],
    [CX + 7, 21, CZ + 8, 6.0, 7.6, 5.2],
    [CX - 9, 31, CZ + 7, 5.4, 6.8, 4.8],
  ];
  for (let i = 0; i < amberLobes.length; i++) {
    const [ax, ay, az, arx, ary, arz] = amberLobes[i];
    for (let x = Math.floor(ax - arx - 1); x <= Math.ceil(ax + arx + 1); x++) {
      for (let y = Math.floor(ay - ary - 1); y <= Math.ceil(ay + ary + 1); y++) {
        for (let z = Math.floor(az - arz - 1); z <= Math.ceil(az + arz + 1); z++) {
          const d = Math.hypot((x - ax) / arx, (y - ay) / ary, (z - az) / arz);
          if (d > 0.94 + (hash3i(x, y, z, 811 + i) - 0.5) * 0.14) continue;
          const hn = hash3i(x, y, z, 907 + i);
          let col;
          let mat = 'mineral';
          if (d < 0.62) {
            col = pick(PAL.amberHighlight, hn);
            mat = 'emissive_glass';
          } else if (y < ay - 2 && d > 0.72) {
            col = pick(PAL.amberDeep, hn);
          } else {
            col = PAINT_AMBER(x, y, z);
          }
          setV(x, y, z, col, mat);
        }
      }
    }
  }

  // 4. Fossilized fern-frond silhouette embedded across the front face of the primary amber lobe
  const fz = CZ + 14;
  strand(g, [[CX - 4, 20, fz], [CX - 1, 32, fz]], PAL.fossilFern[0], 0, 'moss');
  for (let s = 0; s < 5; s++) {
    const fy = 22 + s * 2;
    const fx = CX - 3.5 + s * 0.5;
    strand(g, [[fx, fy, fz], [fx - 3, fy + 1, fz]], PAL.fossilFern[1], 0, 'moss');
    strand(g, [[fx, fy, fz], [fx + 3, fy + 1, fz]], PAL.fossilFern[1], 0, 'moss');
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
    tags: Object.freeze(['W-DRY', 'subterranean', 'biome_wonder']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
