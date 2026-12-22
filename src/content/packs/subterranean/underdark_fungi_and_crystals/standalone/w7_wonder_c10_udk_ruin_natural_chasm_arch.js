import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_ruin_natural_chasm_arch';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 88;
const H = 74;
const D = 56;
const CX = 44;
const CZ = 28;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 3187) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 6997) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 3187) {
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

function fbm2(x, z, seed = 3187) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.11 + 8.1, z * 2.11 - 6.3, seed + 17) * 0.28 +
    valueNoise2(x * 4.07 - 4.2, z * 4.07 + 13.4, seed + 37) * 0.16
  );
}

const PAL = {
  rockDark: [0x2c2e35, 0x353841, 0x23252b],
  rockMid: [0x474a54, 0x525560, 0x3d4049],
  rockCrown: [0x616470, 0x565963],
  moss: [0x3f5e4b, 0x4c6e59],
  flagstone: [0x6e6a62, 0x5e5a52],
};

const PAINT_ROCK = paint('ashlar', PAL.rockDark[0]);
const PAINT_FLAG = paint('ashlar', PAL.flagstone[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_chasm_arch_clue',
    kind: 'clue',
    label: 'Inspect natural rock arch bridge and worn ruin flagstones',
    approachLocal: Object.freeze({ position: localVec(CX - 26, 2, CZ + 18), yaw: Math.PI * 0.78 }),
    contactLocal: Object.freeze({ position: localVec(CX - 16, 10, CZ + 8), yaw: Math.PI * 0.78 }),
    exitLocal: Object.freeze({ position: localVec(CX - 28, 2, CZ + 20), yaw: -Math.PI * 0.22 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'chasm_arch_bridge_clue',
      kind: 'clue',
      socket: 'sock_chasm_arch_clue',
      at: localNominal(CX - 16, 10, CZ + 8),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.014,
  mistLayerHeightM: 0.5,
  sprayIntensity: 0.0,
  windDriftMps: 1.5,
  ambientWarmth: 0.48,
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

  // 1. Twin chasm abutment buttresses grounded at y = 0
  for (const side of [-1, 1]) {
    const bx = CX + side * 26;
    for (let x = Math.max(2, bx - 16); x <= Math.min(W - 3, bx + 16); x++) {
      for (let z = 6; z < D - 6; z++) {
        const dx = (x - bx) / 14;
        const dz = (z - CZ) / 19;
        const dist = Math.hypot(dx, dz);
        const n = fbm2(x * 0.1, z * 0.1, side > 0 ? 1117 : 2221);
        if (dist > 0.94 + (n - 0.5) * 0.24) continue;
        const hTop = Math.round(44 - Math.pow(dist, 1.3) * 26 + (n - 0.5) * 6);
        for (let y = 0; y <= Math.max(2, hTop); y++) {
          const hn = hash3i(x, y, z, 3313);
          setV(x, y, z, y > hTop - 3 && hn > 0.65 ? pick(PAL.moss, hn) : PAINT_ROCK(x, y, z), 'moss');
        }
      }
    }
  }

  // 2. Sweeping natural rock arch spanning the chasm
  const steps = 110;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = (t - 0.5) * 2; // -1..1
    const ax = CX + u * 27;
    const ay = 18 + (1 - u * u) * 34;
    const az = CZ + Math.sin(u * 1.4) * 2.5;
    const halfThickY = 4.2 + u * u * 6.5;
    const halfThickZ = 7.4 + u * u * 3.8;

    for (let dy = -Math.ceil(halfThickY + 1); dy <= Math.ceil(halfThickY + 1); dy++) {
      for (let dz = -Math.ceil(halfThickZ + 1); dz <= Math.ceil(halfThickZ + 1); dz++) {
        const d = Math.hypot(dy / halfThickY, dz / halfThickZ);
        const n = fbm2((ax + dz) * 0.14, (ay + dy) * 0.14, 5501);
        if (d > 0.96 + (n - 0.5) * 0.2) continue;
        const vx = Math.round(ax);
        const vy = Math.round(ay + dy);
        const vz = Math.round(az + dz);
        const hn = hash3i(vx, vy, vz, 7717);
        let col;
        if (dy > halfThickY - 2 && Math.abs(dz) < 4.5) {
          col = PAINT_FLAG(vx, vy, vz);
        } else if (dy > halfThickY - 3 && hn > 0.65) {
          col = pick(PAL.moss, hn);
        } else if (dy < -halfThickY + 2) {
          col = pick(PAL.rockDark, hn);
        } else {
          col = hn > 0.5 ? pick(PAL.rockMid, hn) : PAINT_ROCK(vx, vy, vz);
        }
        setV(vx, vy, vz, col, 'mineral');
      }
    }
  }

  // 3. Underside stalactite tooth clusters hanging from the arch crown
  for (let i = -3; i <= 3; i++) {
    const sx = CX + i * 5;
    const topY = Math.round(48 - (i * i) * 0.8);
    const drop = 4 + Math.floor(hash2i(i + 10, 17, 901) * 6);
    for (let y = topY; y >= topY - drop; y--) {
      const w = (y - (topY - drop)) / drop;
      setV(sx, y, CZ, pick(PAL.rockCrown, w), 'stone');
      if (w > 0.45) {
        setV(sx + 1, y, CZ, PAL.rockDark[0], 'basalt');
        setV(sx, y, CZ + 1, PAL.rockMid[0], 'stone');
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
    tags: Object.freeze(['W-DRY', 'subterranean', 'ruin', 'biome_wonder']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
