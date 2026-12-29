import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_raw_carrot_single';
export const VOXEL_SIZE = 0.008;

const GRID_W = 32;
const GRID_H = 18;
const GRID_D = 28;
const ALLOWED_MATS = Object.freeze(['foliage']);

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function carrotColor(t, x, y, z, ring, topShade) {
  const n = hash3(x, y, z) - 0.5;
  const r = 228 - t * 24 + ring * -28 + topShade * 20 + n * 18;
  const g = 104 - t * 18 + ring * -24 + topShade * 26 + n * 16;
  const b = 26 + t * 8 + ring * -10 + topShade * 12 + n * 10;
  return rgb(r, g, b);
}

function leafColor(dist, x, y, z, isStem) {
  const n = hash3(x, y, z) - 0.5;
  if (isStem) {
    return rgb(84 + dist * 22 + n * 18, 148 + dist * 24 + n * 20, 48 + dist * 12 + n * 14);
  }
  return rgb(56 + dist * 34 + n * 20, 138 + dist * 38 + n * 22, 42 + dist * 16 + n * 16);
}

function shiftDownToGround(g) {
  let minY = g.dimY;
  for (let y = 0; y < g.dimY; y++) {
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        if (g.isSolid(x, y, z)) {
          minY = y;
          y = g.dimY;
          break;
        }
      }
    }
  }
  if (minY > 0 && minY < g.dimY) {
    const out = grid(g.dimX, g.dimY, g.dimZ, g.voxelSizeMeters);
    out.materialKeys = ['foliage'];
    out._matIndexByKey = new Map([['foliage', 1]]);
    for (let y = minY; y < g.dimY; y++) {
      for (let z = 0; z < g.dimZ; z++) {
        for (let x = 0; x < g.dimX; x++) {
          if (g.isSolid(x, y, z)) {
            out.cells[out._idx(x, y - minY, z)] = g.cells[g._idx(x, y, z)];
          }
        }
      }
    }
    return out;
  }
  return g;
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['dish_tableware', 'common_everyday', 'produce_raw']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const id = isObj ? ITEM_ID : (idOrOpts || ITEM_ID);
  const ctx = isObj ? idOrOpts : (maybeOpts || {});
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  let g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['foliage'];
  g._matIndexByKey = new Map([['foliage', 1]]);

  const zBase = 14;
  // Slightly curved tapered carrot root lying horizontally from x=4 (tip) to x=22 (crown)
  for (let x = 4; x <= 22; x++) {
    const t = (x - 4) / 18;
    const rad = t < 0.88
      ? 0.7 + Math.pow(t / 0.88, 0.72) * 3.1
      : 3.8 * (1 - (t - 0.88) / 0.24);
    const cz = zBase + Math.sin(t * Math.PI * 1.15) * 1.9 - 0.5;
    const cy = Math.max(0.7, rad * 0.92 + Math.sin(t * Math.PI) * 0.35);
    const ringWave = Math.sin(x * 2.05) > 0.65 && t > 0.12 && t < 0.9 ? 1 : 0;

    for (let y = 0; y <= Math.ceil(cy + rad + 1); y++) {
      for (let z = 0; z < GRID_D; z++) {
        const dy = (y - cy) / Math.max(0.6, rad * 0.92);
        const dz = (z - cz) / Math.max(0.6, rad);
        const d2 = dy * dy + dz * dz;
        if (d2 <= 1.0) {
          const isTop = dy > 0.25 ? 1 : (dy < -0.35 ? -0.6 : 0);
          const groove = ringWave && d2 > 0.62 && (x % 3 === 0) ? 1 : 0;
          const isPaleCrease = ringWave && d2 > 0.74 && dy < 0.15;
          const col = isPaleCrease
            ? rgb(186 + (hash3(x, y, z) - 0.5) * 18, 86 + (hash3(x + 3, y, z) - 0.5) * 16, 26)
            : carrotColor(1 - t, x, y, z, groove, isTop);
          g.set(x, y, z, col, 'foliage');
        }
      }
    }
  }

  // Crown collar & feathery green leaf tuft connected to crown at x=21..22
  const crownX = 22;
  const crownZ = Math.round(zBase + Math.sin(Math.PI * 1.15) * 1.9 - 0.5);
  for (let dz = -1; dz <= 1; dz++) {
    for (let dy = 2; dy <= 4; dy++) {
      g.set(crownX, dy, crownZ + dz, leafColor(0.0, crownX, dy, crownZ + dz, true), 'foliage');
    }
  }

  const fronds = [
    { dz: -0.75, dy: 0.45, len: 7 },
    { dz: -0.35, dy: 0.72, len: 7 },
    { dz: 0.0, dy: 0.55, len: 8 },
    { dz: 0.42, dy: 0.68, len: 7 },
    { dz: 0.82, dy: 0.32, len: 6 },
  ];

  for (let f = 0; f < fronds.length; f++) {
    const fr = fronds[f];
    for (let s = 0; s <= fr.len; s++) {
      const u = s / fr.len;
      const lx = Math.min(GRID_W - 1, Math.round(crownX + s * 0.92));
      const ly = Math.min(GRID_H - 1, Math.max(0, Math.round(3.2 + fr.dy * s * 0.78 - u * u * 1.1)));
      const lz = Math.min(GRID_D - 1, Math.max(0, Math.round(crownZ + fr.dz * s * 0.85)));
      g.set(lx, ly, lz, leafColor(u * 0.5, lx, ly, lz, s <= 2), 'foliage');
      if (s >= 2) {
        const side = (s % 2 === 0) ? 1 : -1;
        const pz = Math.min(GRID_D - 1, Math.max(0, lz + side));
        const py = Math.min(GRID_H - 1, Math.max(0, ly + (s % 3 === 0 ? 1 : 0)));
        g.set(lx, py, pz, leafColor(u, lx, py, pz, false), 'foliage');
        if (s >= 3 && s <= fr.len - 1) {
          const pz2 = Math.min(GRID_D - 1, Math.max(0, lz - side));
          g.set(lx, ly, pz2, leafColor(Math.min(1, u + 0.15), lx, ly, pz2, false), 'foliage');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  g = shiftDownToGround(g);
  const targetGrid = isLod1 ? g.downsample(2) : g;

  return finish(id, targetGrid, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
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
  packId: 'pack_culinary_common_everyday_staples',
  name: '生鲜胡萝卜根',
  nameEn: 'Raw Carrot',
  category: 'dish_tableware',
  subKind: 'produce_raw',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: ALLOWED_MATS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['dish_tableware', 'common_everyday', 'produce_raw']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
