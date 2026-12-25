import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_fungi_spiral_goldvein_shroom';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 70;
const H = 90;
const D = 70;
const CX = 35;
const CZ = 35;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 4817) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9103) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 4817) {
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

function fbm2(x, z, seed = 4817) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.09 + 6.4, z * 2.09 - 8.2, seed + 19) * 0.28 +
    valueNoise2(x * 4.13 - 3.8, z * 4.13 + 12.9, seed + 41) * 0.16
  );
}

const PAL = {
  baseSlate: [0x2a272f, 0x332f39, 0x211f26],
  stipePlum: [0x593d4f, 0x4b3242, 0x67495c],
  capPlum: [0x6d3b54, 0x5c3046, 0x7e4663],
  goldVein: [0xe8b941, 0xf2cb5c, 0xd4a432],
  gillWarm: [0x8c5a3c, 0x7a4c32],
};

const PAINT_SLATE = paint('ashlar', PAL.baseSlate[0]);
const PAINT_CAP = paint('silk', PAL.capPlum[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_goldvein_shroom_clue',
    kind: 'clue',
    label: 'Inspect spiraling gold-veined plum mushroom stem and cap',
    approachLocal: Object.freeze({ position: localVec(CX - 18, 2, CZ + 20), yaw: Math.PI * 0.78 }),
    contactLocal: Object.freeze({ position: localVec(CX - 5, 16, CZ + 8), yaw: Math.PI * 0.78 }),
    exitLocal: Object.freeze({ position: localVec(CX - 20, 2, CZ + 22), yaw: -Math.PI * 0.22 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'goldvein_shroom_clue',
      kind: 'clue',
      socket: 'sock_goldvein_shroom_clue',
      at: localNominal(CX - 5, 16, CZ + 8),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.015,
  mistLayerHeightM: 0.6,
  sprayIntensity: 0.0,
  windDriftMps: 0.75,
  ambientWarmth: 0.56,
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

  // 1. Dark plum-slate mound grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dist = Math.hypot((x - CX) / 26, (z - CZ) / 26);
      const n = fbm2(x * 0.1, z * 0.1, 1511);
      if (dist > 0.94 + (n - 0.5) * 0.22) continue;
      const hTop = Math.max(1, Math.round(1.0 + Math.pow(Math.max(0, 1 - dist), 1.35) * 7.0 + (n - 0.5) * 1.6));
      for (let y = 0; y <= hTop; y++) {
        setV(x, y, z, PAINT_SLATE(x, y, z), 'basalt');
      }
    }
  }

  // 2. Helical twisted mushroom stipe with inlaid luminous gold veins
  const stemTop = 64;
  for (let y = 5; y <= stemTop; y++) {
    const t = (y - 5) / (stemTop - 5);
    const spiralOx = CX + Math.cos(t * Math.PI * 2.2) * (4.2 * Math.sin(t * Math.PI * 0.9));
    const spiralOz = CZ + Math.sin(t * Math.PI * 2.2) * (4.2 * Math.sin(t * Math.PI * 0.9));
    const rad = 4.6 * (1 - t * 0.35) + Math.exp(-t * 6) * 1.8;
    const b = Math.ceil(rad + 1);
    for (let dx = -b; dx <= b; dx++) {
      for (let dz = -b; dz <= b; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rad) continue;
        const ang = Math.atan2(dz, dx);
        const vein = Math.sin(ang * 3 - y * 0.22);
        const vx = Math.round(spiralOx + dx);
        const vz = Math.round(spiralOz + dz);
        if (d > rad - 1.15 && vein > 0.72) {
          setV(vx, y, vz, PAL.goldVein[0], 'emissive_glass');
        } else {
          setV(vx, y, vz, pick(PAL.stipePlum, hash3i(vx, y, vz, 331)), 'mineral');
        }
      }
    }
  }

  // 3. Flared conical plum cap with spiral gold ribs
  const topT = 1.0;
  const capCx = CX + Math.cos(topT * Math.PI * 2.2) * (4.2 * Math.sin(topT * Math.PI * 0.9));
  const capCz = CZ + Math.sin(topT * Math.PI * 2.2) * (4.2 * Math.sin(topT * Math.PI * 0.9));
  const capR = 17.5;
  const capH = 16.0;
  for (let dx = -Math.ceil(capR + 1); dx <= Math.ceil(capR + 1); dx++) {
    for (let dz = -Math.ceil(capR + 1); dz <= Math.ceil(capR + 1); dz++) {
      const r = Math.hypot(dx, dz) / capR;
      if (r > 1.0) continue;
      const ang = Math.atan2(dz, dx);
      const domeY = Math.round(stemTop - 2 + Math.pow(1 - r, 0.85) * capH);
      const yMin = Math.round(stemTop - 4);
      for (let y = yMin; y <= domeY; y++) {
        const vx = Math.round(capCx + dx);
        const vz = Math.round(capCz + dz);
        const vein = Math.sin(ang * 6 + r * 7.5);
        if (y === yMin && r > 0.25) {
          setV(vx, y, vz, pick(PAL.gillWarm, hash2i(vx, vz, 419)), 'foliage');
        } else if (y >= domeY - 1 && vein > 0.72) {
          setV(vx, y, vz, PAL.goldVein[1], 'emissive_glass');
        } else {
          setV(vx, y, vz, PAINT_CAP(vx, y, vz), 'mineral');
        }
      }
    }
  }

  // 4. Two smaller companion buds flanking the base
  const buds = [
    [CX - 14, 6, CZ + 9, 20],
    [CX + 13, 6, CZ - 7, 16],
  ];
  for (const [bx, by, bz, bh] of buds) {
    strand(g, [[bx, by, bz], [bx + 1, by + bh, bz - 1]], PAL.stipePlum[0], 1.3, 'mineral');
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const r = Math.hypot(dx, dz);
        if (r <= 4.0) {
          setV(bx + 1 + dx, by + bh, bz - 1 + dz, r > 3.0 ? PAL.goldVein[2] : PAL.capPlum[0], 'mineral');
          if (r <= 2.4) setV(bx + 1 + dx, by + bh + 2, bz - 1 + dz, PAL.capPlum[1], 'mineral');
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
    tags: Object.freeze(['W-DRY', 'subterranean', 'fungi', 'biome_wonder']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
