import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_clay_salt_jar_cork';
export const VOXEL_SIZE = 0.008;
export const subKind = 'pantry_jar';
export const displayNameZh = '木塞素陶盐罐';
export const displayNameEn = 'Corked Clay Salt Jar';
export const defaultRecipe = 'salt_heap';
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const ALLOWED_KEYS = Object.freeze(['tile', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 700,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe,
    rim_y: 0.144,
    min: Object.freeze([-0.056, 0.016, -0.056]),
    max: Object.freeze([0.056, 0.144, 0.056]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', subKind]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe,
  fluidContainers,
});

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mixHex(a, b, t) {
  const k = clamp01(t);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  );
}

const CLAY = [0xb56d49, 0xa8603f, 0xc27b55, 0x995335, 0xba7550, 0x8e4b2f];
const CLAY_DARK = [0x784029, 0x6b3823, 0x854930];
const CLAY_RIM = [0xc98b63, 0xbd7d56, 0xd49a73];
const CORK_LIGHT = [0xcba26d, 0xd6b07c, 0xc1965f];
const CORK_MID = [0xa87c49, 0x9c703f, 0xb58854];
const CORK_PORE = [0x6b4728, 0x5c3c20, 0x7a5432];

function downsampleLod1(src, nextVoxelSize) {
  const dx = Math.max(1, Math.ceil(src.dimX / 2));
  const dy = Math.max(1, Math.ceil(src.dimY / 2));
  const dz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(dx, dy, dz, nextVoxelSize);
  for (let y = 0; y < dy; y += 1) {
    for (let z = 0; z < dz; z += 1) {
      for (let x = 0; x < dx; x += 1) {
        let bestCount = 0;
        let bestCell = 0;
        const counts = new Map();
        for (let oy = 0; oy < 2; oy += 1) {
          for (let oz = 0; oz < 2; oz += 1) {
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              const sy = y * 2 + oy;
              const sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (cell === 0) continue;
              const c = (counts.get(cell) || 0) + 1;
              counts.set(cell, c);
              if (c > bestCount) {
                bestCount = c;
                bestCell = cell;
              }
            }
          }
        }
        if (bestCell !== 0) {
          const matId = (bestCell >>> 24) & 0xff;
          const rgb = bestCell & 0xffffff;
          const key = src.materialKeys[matId - 1] || ALLOWED_KEYS[0];
          dst.set(x, y, z, rgb, key);
        }
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildGrid() {
  const W = 28;
  const H = 26;
  const D = 28;
  const g = grid(W, H, D, VOXEL_SIZE);

  const cx = 13.5;
  const cz = 13.5;

  // Plump wheel-thrown hollow terracotta salt jar (y=0..17 -> 0.144m rim; total with cork ~0.168m)
  for (let y = 0; y <= 17; y += 1) {
    const t = y / 17;
    let rOut;
    if (y === 0) rOut = 5.4;
    else if (y === 1) rOut = 6.2;
    else if (y <= 12) rOut = 6.2 + Math.sin(((y - 1) / 11) * Math.PI * 0.85) * 2.25;
    else if (y === 13) rOut = 6.8;
    else if (y === 14) rOut = 5.9;
    else if (y === 15) rOut = 5.8;
    else if (y === 16) rOut = 6.4;
    else rOut = 6.6;

    const rIn = y <= 1 ? 0 : Math.max(3.6, rOut - 1.55);

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;

        const n = hash3(x, y, z);
        const throwRing = Math.sin(y * 1.45) * 0.5 + 0.5;
        let hex;
        if (y === 0 || (y === 1 && r > 5.8)) {
          hex = mixHex(CLAY_DARK[(x + z) % CLAY_DARK.length], CLAY[3], n * 0.35);
        } else if (y >= 16) {
          hex = mixHex(CLAY_RIM[(x + z + y) % CLAY_RIM.length], CLAY[2], n * 0.3);
        } else if (r < rIn + 0.8 && y >= 2) {
          hex = mixHex(CLAY_DARK[1], CLAY[1], (y / 17) * 0.55 + n * 0.25);
        } else {
          const base = CLAY[(x * 2 + y * 3 + z) % CLAY.length];
          hex = mixHex(base, throwRing > 0.5 ? 0xcf8c62 : 0x87452b, n * 0.32 + Math.abs(t - 0.5) * 0.14);
        }
        g.set(x, y, z, hex, 'tile');
      }
    }
  }

  // Two small pinched horizontal lug ears on left/right shoulders (-X / +X)
  for (const side of [-1, 1]) {
    for (let y = 10; y <= 12; y += 1) {
      const xStart = side > 0 ? 20 : 5;
      const xEnd = side > 0 ? 22 : 7;
      for (let x = xStart; x <= xEnd; x += 1) {
        for (let z = 12; z <= 15; z += 1) {
          const isOuter = (side > 0 && x === xEnd) || (side < 0 && x === xStart);
          if (isOuter && (z === 12 || z === 15)) continue;
          const hex = mixHex(CLAY[(x + y + z) % CLAY.length], CLAY_DARK[0], y === 10 ? 0.35 : 0.12);
          g.set(x, y, z, hex, 'tile');
        }
      }
    }
  }

  // Chunky natural cork stopper perched askew on the right half of the rim so hollow interior remains visible
  const corkCx = 16.0;
  const corkCz = 13.5;
  for (let y = 17; y <= 20; y += 1) {
    const rad = y === 17 ? 3.5 : y === 18 ? 3.8 : y === 19 ? 4.0 : 3.6;
    for (let z = 9; z <= 19; z += 1) {
      for (let x = 11; x <= 21; x += 1) {
        const d = Math.hypot(x - corkCx, z - corkCz);
        if (d > rad) continue;
        const n = hash3(x, y + 7, z);
        let hex;
        if (n < 0.15) hex = mixHex(CORK_PORE[(x + y + z) % CORK_PORE.length], 0x4f321b, n * 1.4);
        else if (n < 0.55) hex = mixHex(CORK_MID[(x + y * 2 + z) % CORK_MID.length], CORK_LIGHT[0], (n - 0.15) * 0.9);
        else hex = mixHex(CORK_LIGHT[(x + z) % CORK_LIGHT.length], 0xe2c396, (n - 0.55) * 0.8);
        g.set(x, y, z, hex, 'endgrain');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  return finish(id, g, ctx, {
    dryShell,
    dryShellOnly,
    initialVolumeLiters,
    defaultRecipe,
    fluidContainers,
    materialKeys: ALLOWED_KEYS,
    atomicSpec,
    furnishingMeta,
  });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_props_common_everyday_containers',
  name: displayNameZh,
  nameEn: displayNameEn,
  category: 'prop',
  subKind,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell,
  dryShellOnly,
  initialVolumeLiters,
  defaultRecipe,
  fluidContainers,
  materialKeys: ALLOWED_KEYS,
  atomicSpec,
  furnishingMeta,
  worldTags: Object.freeze(['prop', 'common_everyday', subKind]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
