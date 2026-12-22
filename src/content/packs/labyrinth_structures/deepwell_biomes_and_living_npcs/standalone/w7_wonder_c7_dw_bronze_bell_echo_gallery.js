import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_bronze_bell_echo_gallery';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 86;
const H = 84;
const D = 60;
const CX = 43;
const CZ = 30;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 4507) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 8803) {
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
  ashlarDark: [0x3b3a3e, 0x45444a, 0x313034],
  ashlarLight: [0x6e6a62, 0x7a766d, 0x615d56],
  bronze: [0x8c6d3e, 0x9e7d47, 0x755930],
  verdigris: [0x4c7a6e, 0x3f695e],
  timber: [0x593e28, 0x4c3421],
  rope: [0x9e8c68, 0x8f7d5b],
};

const PAINT_STONE_WALL = paint('ashlar', PAL.ashlarLight[0]);
const PAINT_BRONZE = paint('metal', PAL.bronze[0]);
const PAINT_TIMBER = paint('timber', PAL.timber[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_echo_bell_clue',
    kind: 'clue',
    label: 'Inspect harmonic bronze bells suspended in the vaulted echo gallery',
    approachLocal: Object.freeze({ position: localVec(CX, 4, CZ + 22), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 16, CZ + 4), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 4, CZ + 24), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'echo_gallery_bell_clue',
      kind: 'clue',
      socket: 'sock_echo_bell_clue',
      at: localNominal(CX, 16, CZ + 4),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.013,
  mistLayerHeightM: 0.5,
  sprayIntensity: 0.0,
  windDriftMps: 0.8,
  ambientWarmth: 0.58,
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

  // 1. Stepped gallery floor plinth grounded at y = 0
  for (let x = 6; x < W - 6; x++) {
    for (let z = 6; z < D - 6; z++) {
      for (let y = 0; y <= 4; y++) {
        const hn = hash3i(x, y, z, 211);
        setV(x, y, z, y === 4 ? PAINT_STONE_WALL(x, y, z) : pick(PAL.ashlarDark, hn), 'stone');
      }
    }
  }

  // 2. Curved acoustic echo back wall with deep arched gallery ribs
  for (let x = 8; x < W - 8; x++) {
    const u = (x - CX) / 35;
    const curveZ = Math.round(CZ - 15 + u * u * 7);
    const wallH = 66 - Math.round(u * u * 10);
    for (let y = 4; y <= wallH; y++) {
      for (let dz = -2; dz <= 1; dz++) {
        setV(x, y, curveZ + dz, PAINT_STONE_WALL(x, y, curveZ + dz), 'stone');
      }
    }
  }

  // 3. Vaulted stone arch piers framing the open bell arcade
  const pierXs = [13, 33, 53, 73];
  for (const px of pierXs) {
    for (let y = 4; y <= 62; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          setV(px + dx, y, CZ + 8 + dz, PAINT_STONE_WALL(px + dx, y, CZ + 8 + dz), 'stone');
          setV(px + dx, y, CZ - 10 + dz, PAINT_STONE_WALL(px + dx, y, CZ - 10 + dz), 'stone');
        }
      }
    }
    // Overhead tie beam connecting front and back piers
    for (let z = CZ - 10; z <= CZ + 8; z++) {
      for (let dx = -2; dx <= 2; dx++) {
        setV(px + dx, 60, z, PAINT_STONE_WALL(px + dx, 60, z), 'stone');
        setV(px + dx, 61, z, PAINT_STONE_WALL(px + dx, 61, z), 'stone');
      }
    }
  }

  // 4. Heavy timber crossbeam supporting the suspended bronze bells
  for (let x = 11; x <= 75; x++) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        setV(x, 56 + dy, CZ - 1 + dz, PAINT_TIMBER(x, 56 + dy, CZ - 1 + dz), 'wood');
      }
    }
  }

  // 5. Three graduated verdigris-patinated bronze echo bells
  const bells = [
    { x: 23, topY: 50, h: 24, rTop: 3.4, rBot: 8.0 },
    { x: 43, topY: 52, h: 30, rTop: 4.2, rBot: 10.2 },
    { x: 63, topY: 50, h: 22, rTop: 3.0, rBot: 7.4 },
  ];
  for (const b of bells) {
    // Iron/rope hanger connecting beam to crown
    strand(g, [[b.x, 54, CZ - 1], [b.x, b.topY - 2, CZ - 1]], PAL.rope[0], 0.9, 'cloth');
    for (let dy = 0; dy <= b.h; dy++) {
      const t = dy / b.h;
      const y = b.topY - dy;
      const r = b.rTop + Math.pow(t, 1.55) * (b.rBot - b.rTop);
      const rInner = Math.max(0, r - 1.5);
      const bound = Math.ceil(r + 1);
      for (let dx = -bound; dx <= bound; dx++) {
        for (let dz = -bound; dz <= bound; dz++) {
          const d = Math.hypot(dx, dz);
          if (d > r || (dy > 2 && d < rInner)) continue;
          const vx = b.x + dx;
          const vz = CZ - 1 + dz;
          const hn = hash3i(vx, y, vz, 773);
          const col = (t < 0.25 || t > 0.85) && hn > 0.52
            ? pick(PAL.verdigris, hn)
            : PAINT_BRONZE(vx, y, vz);
          setV(vx, y, vz, col, 'metal');
        }
      }
    }
    // Hanging bronze clapper inside bell mouth
    strand(g, [[b.x, b.topY - 4, CZ - 1], [b.x, b.topY - b.h - 2, CZ - 1]], PAL.bronze[2], 0.8, 'metal');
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
    tags: Object.freeze(['W-DRY', 'deepwell', 'labyrinth', 'biome_wonder']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
