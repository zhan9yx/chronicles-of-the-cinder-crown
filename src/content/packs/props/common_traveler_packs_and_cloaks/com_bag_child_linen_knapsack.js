import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bag_child_linen_knapsack';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';
export const subKind = 'cloak_backpiece';
export const displayNameEn = 'Small Patched Child Linen Knapsack';
export const displayNameZh = '小号补丁儿童麻布袋';

const HOST_SLOT = 'cloak_backpiece';
const MATERIAL_KEYS = Object.freeze(['fabric', 'thatch', 'timber']);
const ALLOWED_AGE_COHORTS = Object.freeze(['child']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  category: CATEGORY,
  subKind,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  displayNameEn,
  displayNameZh,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']),
  bodyMask: Object.freeze(['back_upper', 'shoulders']),
  shellOffsetMeters: 0.015,
  clearanceByRegion: Object.freeze({ chest: 0.018, shoulders: 0.016, upper_back: 0.02 }),
});
export const GARMENT_DESCRIPTOR = garmentMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['cloak_backpiece']),
    tags: Object.freeze(['garment', 'common_everyday', HOST_SLOT, 'child_knapsack']),
  }),
});

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
}

const LINEN = [0xd4c9b2, 0xc4b89f, 0xe0d6c2, 0xb0a38b];
const PATCH_RED = [0xa84e3d, 0x913f30, 0xbf5f4d];
const ROPE = [0xc2a265, 0xab8b4f, 0x8f723c];
const WOOD = [0x7d5734, 0x694728];

function downsampleLod1(src, nextVoxelSize) {
  const dx = Math.max(1, Math.ceil(src.dimX / 2));
  const dy = Math.max(1, Math.ceil(src.dimY / 2));
  const dz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(dx, dy, dz, nextVoxelSize);
  for (let y = 0; y < dy; y += 1) for (let z = 0; z < dz; z += 1) for (let x = 0; x < dx; x += 1) {
    let bestCount = 0, bestCell = 0;
    const counts = new Map();
    for (let oy = 0; oy < 2; oy += 1) for (let oz = 0; oz < 2; oz += 1) for (let ox = 0; ox < 2; ox += 1) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const cell = src.get(sx, sy, sz);
      if (!cell) continue;
      const c = (counts.get(cell) || 0) + 1;
      counts.set(cell, c);
      if (c > bestCount) { bestCount = c; bestCell = cell; }
    }
    if (bestCell) {
      const matId = (bestCell >>> 24) & 0xff;
      dst.set(x, y, z, bestCell & 0xffffff, src.materialKeys[matId - 1] || MATERIAL_KEYS[0]);
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildGrid() {
  // Compact child-sized knapsack (~0.50m x 0.56m x 0.56m)
  const W = 10, H = 10, D = 10;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Undyed linen body (x=2..7, y=0..6, z=1..4) with hollow interior
  for (let y = 0; y <= 6; y += 1) {
    for (let z = 1; z <= 4; z += 1) {
      for (let x = 2; x <= 7; x += 1) {
        if (x >= 3 && x <= 6 && y >= 1 && y <= 5 && z >= 2 && z <= 3) continue;
        g.set(x, y, z, mixHex(LINEN[(x + y + z) % 3], LINEN[3], hash3(x, y, z) * 0.4), 'fabric');
      }
    }
  }

  // Folded top flap (y=4..7, z=0) + timber toggle button
  for (let y = 4; y <= 7; y += 1) {
    for (let x = 2; x <= 7; x += 1) {
      g.set(x, y, 0, mixHex(LINEN[(x + y) % 3], LINEN[2], hash3(x, y, 0) * 0.35), 'fabric');
      if (y === 7) for (let z = 1; z <= 3; z += 1) g.set(x, 7, z, LINEN[(x + z) % 3], 'fabric');
    }
  }
  g.set(4, 3, 0, WOOD[0], 'timber');
  g.set(5, 3, 0, WOOD[1], 'timber');

  // Proud +1-voxel colorful stitched square patch on rear lower corner (x=5..7, y=1..2, z=0)
  for (let y = 1; y <= 2; y += 1) {
    for (let x = 5; x <= 7; x += 1) {
      g.set(x, y, 0, mixHex(PATCH_RED[(x + y) % 3], PATCH_RED[1], hash3(x, y, 0) * 0.3), 'fabric');
    }
  }

  // Knotted rope shoulder loops curving forward (+Z = 5..8)
  for (const sx of [2, 7]) {
    const pts = [
      [sx, 6, 4], [sx, 6, 5], [sx, 6, 6], [sx, 6, 7], [sx, 5, 7], [sx, 5, 8],
      [sx, 4, 8], [sx, 3, 8], [sx, 2, 8], [sx, 2, 7], [sx, 1, 7], [sx, 1, 6], [sx, 1, 5], [sx, 1, 4],
    ];
    for (const [lx, ly, lz] of pts) {
      g.set(lx, ly, lz, mixHex(ROPE[(ly + lz) % 3], ROPE[2], hash3(lx, ly, lz) * 0.35), 'thatch');
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    garmentMeta,
  });
  return { ...handle, grid: g, garmentMeta };
}

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export const entry = Object.freeze({
  ...garmentMeta,
  garmentMeta,
  GARMENT_DESCRIPTOR,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});
export const ENTRIES = Object.freeze([entry]);
export default entry;
