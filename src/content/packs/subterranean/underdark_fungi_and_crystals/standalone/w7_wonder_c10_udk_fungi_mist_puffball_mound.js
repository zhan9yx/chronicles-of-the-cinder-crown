import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_fungi_mist_puffball_mound';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 72;
const H = 64;
const D = 72;
const CX = 36;
const CZ = 36;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 1721) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 5501) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 1721) {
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

function fbm2(x, z, seed = 1721) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.09 + 7.1, z * 2.09 - 4.3, seed + 19) * 0.28 +
    valueNoise2(x * 4.11 - 3.6, z * 4.11 + 11.8, seed + 43) * 0.16
  );
}

const PAL = {
  soilDark: [0x2a252c, 0x332d36, 0x221e24],
  mossSlate: [0x3d514b, 0x485f58, 0x32433e],
  puffBase: [0xc7bfb8, 0xbab1aa, 0xd4cdc6],
  puffMist: [0x9eb8b8, 0x8ea9aa, 0xb0c8c8],
  ostioleRim: [0x465159, 0x374148],
  sporeDust: [0x7ce0d6, 0x69c7bf],
};

const PAINT_SOIL = paint('ashlar', PAL.soilDark[0]);
const PAINT_PUFF = paint('plaster', PAL.puffBase[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_puffball_mound_clue',
    kind: 'clue',
    label: 'Inspect spore-venting ostiole on the mist puffball dome',
    approachLocal: Object.freeze({ position: localVec(CX - 18, 2, CZ + 20), yaw: Math.PI * 0.78 }),
    contactLocal: Object.freeze({ position: localVec(CX - 6, 16, CZ + 10), yaw: Math.PI * 0.78 }),
    exitLocal: Object.freeze({ position: localVec(CX - 20, 2, CZ + 22), yaw: -Math.PI * 0.22 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'puffball_spore_clue',
      kind: 'clue',
      socket: 'sock_puffball_mound_clue',
      at: localNominal(CX - 6, 16, CZ + 10),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.017,
  mistLayerHeightM: 0.85,
  sprayIntensity: 0.0,
  windDriftMps: 0.8,
  ambientWarmth: 0.42,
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

  // 1. Damp underdark humus & mossy mound grounded at y = 0
  for (let x = 3; x < W - 3; x++) {
    for (let z = 3; z < D - 3; z++) {
      const dist = Math.hypot((x - CX) / 30, (z - CZ) / 30);
      const n = fbm2(x * 0.095, z * 0.095, 1109);
      if (dist > 0.94 + (n - 0.5) * 0.22) continue;
      const hTop = Math.max(1, Math.round(1.0 + Math.pow(Math.max(0, 1 - dist), 1.25) * 9.5 + (n - 0.5) * 2.0));
      for (let y = 0; y <= hTop; y++) {
        const hn = hash3i(x, y, z, 229);
        const col = y >= hTop - 1 && n > 0.48 ? pick(PAL.mossSlate, hn) : PAINT_SOIL(x, y, z);
        setV(x, y, z, col, 'mineral');
      }
    }
  }

  // 2. Cluster of sculpted mist puffballs with top spore ostioles
  const puffs = [
    { x: CX, y: 18, z: CZ - 1, rx: 14.5, ry: 13.0, rz: 14.0, vent: true },
    { x: CX - 13, y: 13, z: CZ + 9, rx: 8.6, ry: 8.2, rz: 8.2, vent: true },
    { x: CX + 13, y: 12, z: CZ + 8, rx: 7.8, ry: 7.4, rz: 7.8, vent: true },
    { x: CX + 9, y: 11, z: CZ - 13, rx: 6.4, ry: 6.2, rz: 6.4, vent: false },
    { x: CX - 10, y: 10, z: CZ - 12, rx: 5.8, ry: 5.6, rz: 5.8, vent: false },
  ];

  for (let i = 0; i < puffs.length; i++) {
    const p = puffs[i];
    for (let x = Math.floor(p.x - p.rx - 2); x <= Math.ceil(p.x + p.rx + 2); x++) {
      for (let y = Math.max(2, Math.floor(p.y - p.ry - 2)); y <= Math.ceil(p.y + p.ry + 2); y++) {
        for (let z = Math.floor(p.z - p.rz - 2); z <= Math.ceil(p.z + p.rz + 2); z++) {
          const dx = (x - p.x) / p.rx;
          const dy = (y - p.y) / p.ry;
          const dz = (z - p.z) / p.rz;
          const wart = (fbm2(x * 0.22 + i * 7, z * 0.22 - y * 0.14, 3301) - 0.5) * 0.14;
          const d = Math.hypot(dx, dy, dz);
          if (d > 0.96 + wart) continue;

          // Hollow top ostiole spore vent
          const topDist = Math.hypot(dx, dz);
          if (p.vent && dy > 0.72 && topDist < 0.26) continue;

          const hn = hash3i(x, y, z, 4409 + i * 17);
          let col;
          let mat = 'mineral';
          if (p.vent && dy > 0.66 && topDist < 0.36) {
            col = pick(PAL.ostioleRim, hn);
          } else if (dy > 0.25 && hn > 0.58) {
            col = pick(PAL.puffMist, hn);
          } else if (dy > 0.05 && hn > 0.94) {
            col = pick(PAL.sporeDust, hn);
            mat = 'emissive_glass';
          } else {
            col = PAINT_PUFF(x, y, z);
          }
          setV(x, y, z, col, mat);
        }
      }
    }

    // Subtle rising pale cyan spore wisps above the main puffball vent
    if (p.vent && i === 0) {
      for (let s = 0; s < 3; s++) {
        const ang = s * 2.1 + 0.4;
        strand(
          g,
          [[p.x + Math.cos(ang) * 1.6, p.y + p.ry - 1, p.z + Math.sin(ang) * 1.6], [p.x + Math.cos(ang) * 4.2, p.y + p.ry + 11 + s * 3, p.z + Math.sin(ang) * 3.8]],
          PAL.sporeDust[s & 1],
          0,
          'emissive_glass'
        );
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
