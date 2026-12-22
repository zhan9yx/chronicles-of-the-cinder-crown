import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_fungi_mycelium_root_rock';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 74;
const H = 68;
const D = 70;
const CX = 37;
const CZ = 35;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 2671) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 6611) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 2671) {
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

function fbm2(x, z, seed = 2671) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.11 + 8.3, z * 2.11 - 6.1, seed + 17) * 0.28 +
    valueNoise2(x * 4.09 - 4.7, z * 4.09 + 13.5, seed + 37) * 0.16
  );
}

const PAL = {
  rockDark: [0x2c2f36, 0x353942, 0x24272d],
  rockMid: [0x474c57, 0x515763, 0x3d414a],
  mycelium: [0xdcd5c7, 0xcfc7b8, 0xe8e1d5],
  mycelGlow: [0x8ee8cf, 0x72d4ba],
  capTiny: [0x9f7ec4, 0x8d6cb0],
};

const PAINT_ROCK = paint('ashlar', PAL.rockDark[0]);
const PAINT_MYCEL = paint('plaster', PAL.mycelium[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_mycelium_rock_clue',
    kind: 'clue',
    label: 'Trace pulsing pale mycelium root web clasping the cavern boulder',
    approachLocal: Object.freeze({ position: localVec(CX - 18, 2, CZ + 20), yaw: Math.PI * 0.78 }),
    contactLocal: Object.freeze({ position: localVec(CX - 8, 12, CZ + 10), yaw: Math.PI * 0.78 }),
    exitLocal: Object.freeze({ position: localVec(CX - 20, 2, CZ + 22), yaw: -Math.PI * 0.22 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mycelium_root_web_clue',
      kind: 'clue',
      socket: 'sock_mycelium_rock_clue',
      at: localNominal(CX - 8, 12, CZ + 10),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.016,
  mistLayerHeightM: 0.55,
  sprayIntensity: 0.0,
  windDriftMps: 0.7,
  ambientWarmth: 0.45,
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

  // 1. Dark cavern scree plinth grounded at y = 0
  for (let x = 3; x < W - 3; x++) {
    for (let z = 3; z < D - 3; z++) {
      const dist = Math.hypot((x - CX) / 31, (z - CZ) / 29);
      const n = fbm2(x * 0.09, z * 0.09, 1301);
      if (dist > 0.94 + (n - 0.5) * 0.24) continue;
      const hTop = Math.max(1, Math.round(1.0 + Math.pow(Math.max(0, 1 - dist), 1.35) * 6.5 + (n - 0.5) * 2.0));
      for (let y = 0; y <= hTop; y++) {
        setV(x, y, z, PAINT_ROCK(x, y, z), 'stone');
      }
    }
  }

  // 2. Angular cavern boulder core gripped by mycelium roots
  for (let x = 14; x <= W - 14; x++) {
    for (let y = 4; y <= 50; y++) {
      for (let z = 12; z <= D - 12; z++) {
        const dx = (x - CX) / 16.5;
        const dy = (y - 25) / 20.5;
        const dz = (z - CZ) / 14.5;
        const n = fbm2(x * 0.13 + y * 0.05, z * 0.13 - y * 0.04, 5209);
        const d = Math.hypot(dx, dy, dz);
        if (d > 0.92 + (n - 0.5) * 0.28) continue;
        const hn = hash3i(x, y, z, 7703);
        const col = d > 0.78 && hn > 0.52 ? pick(PAL.rockMid, hn) : PAINT_ROCK(x, y, z);
        setV(x, y, z, col, 'mineral');
      }
    }
  }

  // 3. Thick branching pale mycelium root tendrils clasping over the boulder
  const branches = 10;
  for (let b = 0; b < branches; b++) {
    const startAng = (b / branches) * Math.PI * 2 + 0.15;
    const pts = [];
    const segs = 9;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const ang = startAng + Math.sin(t * 4.2 + b) * 0.35;
      const y = 44 - t * 40;
      const rad = 6.0 + Math.sin(t * Math.PI * 0.85) * 12.5 + t * 8.0;
      pts.push([CX + Math.cos(ang) * rad, Math.max(2, y), CZ + Math.sin(ang) * rad * 0.9]);
    }
    strand(g, pts, (vx, vy, vz) => (
      hash3i(vx, vy, vz, 919 + b) > 0.84 ? PAL.mycelGlow[0] : PAINT_MYCEL(vx, vy, vz)
    ), 1.05, 'emissive_lamp');

    // Secondary glowing hypha fork near mid-height
    const mid = pts[4];
    strand(g, [mid, [mid[0] + Math.cos(startAng + 0.6) * 6, mid[1] - 6, mid[2] + Math.sin(startAng + 0.6) * 6]], PAL.mycelGlow[1], 0, 'emissive_glass');
  }

  // 4. Tiny violet shelf caps sprouting along the mycelium node joints
  const caps = [
    [CX - 10, 32, CZ + 10],
    [CX + 12, 26, CZ + 8],
    [CX - 4, 42, CZ + 6],
    [CX + 6, 38, CZ - 9],
  ];
  for (let i = 0; i < caps.length; i++) {
    const [cx, cy, cz] = caps[i];
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (Math.hypot(dx, dz) <= 2.8) {
          setV(cx + dx, cy, cz + dz, pick(PAL.capTiny, hash2i(dx + i, dz, 311)), 'mineral');
          if (Math.hypot(dx, dz) <= 1.8) setV(cx + dx, cy + 1, cz + dz, PAL.capTiny[0], 'mineral');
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
