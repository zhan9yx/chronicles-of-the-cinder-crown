import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_fungi_speckled_jelly_cap';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 72;
const H = 82;
const D = 72;
const CX = 36;
const CZ = 36;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 3917) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 8191) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 3917) {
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

function fbm2(x, z, seed = 3917) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.07 + 10.2, z * 2.07 - 5.4, seed + 23) * 0.28 +
    valueNoise2(x * 4.13 - 2.9, z * 4.13 + 14.1, seed + 47) * 0.16
  );
}

const PAL = {
  baseRock: [0x292b32, 0x32353d, 0x202228],
  stipePale: [0xd9d2c5, 0xccc4b5],
  capTeal: [0x3d9996, 0x328280, 0x4fb3af],
  capRim: [0x58cfc9, 0x48b8b3],
  speckle: [0xf2e4a7, 0xfff0b8],
  gillDark: [0x264f52, 0x1e3f42],
};

const PAINT_ROCK = paint('ashlar', PAL.baseRock[0]);
const PAINT_CAP = paint('glaze', PAL.capTeal[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_jelly_cap_clue',
    kind: 'clue',
    label: 'Inspect translucent speckled teal jelly cap and glowing gills',
    approachLocal: Object.freeze({ position: localVec(CX - 18, 2, CZ + 20), yaw: Math.PI * 0.78 }),
    contactLocal: Object.freeze({ position: localVec(CX - 6, 16, CZ + 8), yaw: Math.PI * 0.78 }),
    exitLocal: Object.freeze({ position: localVec(CX - 20, 2, CZ + 22), yaw: -Math.PI * 0.22 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'jelly_cap_biolum_clue',
      kind: 'clue',
      socket: 'sock_jelly_cap_clue',
      at: localNominal(CX - 6, 16, CZ + 8),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.016,
  mistLayerHeightM: 0.65,
  sprayIntensity: 0.0,
  windDriftMps: 0.6,
  ambientWarmth: 0.4,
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

  // 1. Damp cavern base mound grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dist = Math.hypot((x - CX) / 28, (z - CZ) / 28);
      const n = fbm2(x * 0.1, z * 0.1, 1409);
      if (dist > 0.94 + (n - 0.5) * 0.22) continue;
      const hTop = Math.max(1, Math.round(1.0 + Math.pow(Math.max(0, 1 - dist), 1.3) * 6.5 + (n - 0.5) * 1.8));
      for (let y = 0; y <= hTop; y++) {
        setV(x, y, z, PAINT_ROCK(x, y, z), 'stone');
      }
    }
  }

  // 2. Helper to sculpt a speckled jelly-cap mushroom
  const drawShroom = (ox, oz, baseY, height, capR, leanX, leanZ) => {
    const pts = [];
    for (let s = 0; s <= 10; s++) {
      const t = s / 10;
      pts.push([
        ox + leanX * Math.sin(t * Math.PI * 0.65),
        baseY + t * height,
        oz + leanZ * Math.sin(t * Math.PI * 0.65),
      ]);
    }
    strand(g, pts, (vx, vy, vz) => pick(PAL.stipePale, hash3i(vx, vy, vz, 311)), Math.max(1.2, capR * 0.18), 'mineral');

    const top = pts[pts.length - 1];
    const capH = capR * 0.68;
    for (let dx = -Math.ceil(capR + 1); dx <= Math.ceil(capR + 1); dx++) {
      for (let dz = -Math.ceil(capR + 1); dz <= Math.ceil(capR + 1); dz++) {
        const r = Math.hypot(dx, dz) / capR;
        if (r > 1.0) continue;
        const scallop = Math.sin(Math.atan2(dz, dx) * 7) * 0.08 * r;
        const domeY = Math.round(top[1] + Math.sqrt(Math.max(0, 1 - r * r)) * capH + scallop * capR);
        const rimDrop = r > 0.78 ? -Math.round((r - 0.78) * 6) : 0;
        const yMin = Math.round(top[1] - 1 + rimDrop);

        for (let y = yMin; y <= domeY; y++) {
          const vx = Math.round(top[0] + dx);
          const vz = Math.round(top[2] + dz);
          const hn = hash3i(vx, y, vz, 7793);
          let col;
          let mat = 'mineral';
          if (y === yMin && r > 0.25 && r < 0.88) {
            col = pick(PAL.gillDark, hn);
          } else if (y === domeY && hn > 0.86 && r < 0.86) {
            col = pick(PAL.speckle, hn);
            mat = 'emissive_glass';
          } else if (r > 0.84) {
            col = pick(PAL.capRim, hn);
            mat = 'emissive_glass';
          } else {
            col = PAINT_CAP(vx, y, vz);
          }
          setV(vx, y, vz, col, mat);
        }
      }
    }
  };

  drawShroom(CX, CZ, 5, 52, 18.5, 4.5, -2.5);
  drawShroom(CX - 16, CZ + 11, 4, 28, 10.2, -3.2, 2.0);
  drawShroom(CX + 15, CZ + 10, 4, 22, 8.6, 2.5, 2.2);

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
