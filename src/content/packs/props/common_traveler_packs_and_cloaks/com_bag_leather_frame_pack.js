import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bag_leather_frame_pack';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';
export const subKind = 'cloak_backpiece';
export const displayNameEn = 'Timber-Frame Leather Roll Pack';
export const displayNameZh = '木架皮卷背囊';

const HOST_SLOT = 'cloak_backpiece';
const MATERIAL_KEYS = Object.freeze(['timber', 'fur', 'fabric', 'thatch', 'iron']);
const ALLOWED_AGE_COHORTS = Object.freeze(['adult', 'middle_aged']);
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
    tags: Object.freeze(['garment', 'common_everyday', HOST_SLOT, 'frame_pack']),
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

const PINE = [0x9a7247, 0x87613b, 0xab8255, 0x6e4d2d];
const LEATHER = [0x6e4528, 0x5c371f, 0x825332, 0x472a17];
const BEDROLL = [0x7d5848, 0x69483a, 0x916957, 0x573b2f];
const CORD = [0xc9ad6c, 0xb59655];
const IRON = [0x4c5057, 0x61666e];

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
  const W = 14, H = 16, D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);

  // External H-shaped pine timber pack frame (y=0..13, x=2 and x=11, z=5)
  for (let y = 0; y <= 13; y += 1) {
    g.set(2, y, 5, mixHex(PINE[y % 3], PINE[3], hash3(2, y, 5) * 0.35), 'timber');
    g.set(11, y, 5, mixHex(PINE[(y + 1) % 3], PINE[3], hash3(11, y, 5) * 0.35), 'timber');
  }
  for (const cy of [2, 6, 11]) {
    for (let x = 2; x <= 11; x += 1) {
      g.set(x, cy, 5, mixHex(PINE[x % 3], PINE[3], hash3(x, cy, 5) * 0.35), 'timber');
    }
    // Thatch cord lashing at frame joints
    g.set(2, cy, 4, CORD[0], 'thatch');
    g.set(11, cy, 4, CORD[1], 'thatch');
    g.set(2, cy, 6, CORD[0], 'thatch');
    g.set(11, cy, 6, CORD[1], 'thatch');
  }

  // Stitched brown leather main cargo sack (x=3..10, y=2..9, z=1..4)
  for (let y = 2; y <= 9; y += 1) {
    for (let z = 1; z <= 4; z += 1) {
      for (let x = 3; x <= 10; x += 1) {
        if (x >= 5 && x <= 8 && y >= 4 && y <= 7 && z >= 2 && z <= 3) continue; // hollow sack interior
        g.set(x, y, z, mixHex(LEATHER[(x + y + z) % 3], LEATHER[3], hash3(x, y, z) * 0.4), 'fur');
      }
    }
  }
  // Iron D-rings mounted on outer frame sides
  g.set(1, 3, 5, IRON[0], 'iron');
  g.set(12, 3, 5, IRON[1], 'iron');
  g.set(1, 10, 5, IRON[1], 'iron');
  g.set(12, 10, 5, IRON[0], 'iron');

  // Top strapped wool bedroll cylinder (y=11..14, x=1..12, z=1..4)
  for (let x = 1; x <= 12; x += 1) {
    const isStrap = x === 3 || x === 10;
    for (let y = 11; y <= 14; y += 1) {
      for (let z = 1; z <= 4; z += 1) {
        const corner = (y === 11 || y === 14) && (z === 1 || z === 4);
        if (corner) continue;
        if (isStrap) g.set(x, y, z, CORD[(y + z) % 2], 'thatch');
        else g.set(x, y, z, mixHex(BEDROLL[(x + y + z) % 3], BEDROLL[3], hash3(x, y, z) * 0.4), 'fabric');
      }
    }
  }

  // Curved 3D leather shoulder straps forward (+Z = 6..10)
  for (const sx of [3, 10]) {
    const pts = [
      [sx, 11, 5], [sx, 11, 6], [sx, 11, 7], [sx, 11, 8], [sx, 10, 8], [sx, 10, 9], [sx, 9, 9], [sx, 9, 10],
      [sx, 8, 10], [sx, 7, 10], [sx, 6, 10], [sx, 5, 10], [sx, 4, 10],
      [sx, 3, 10], [sx, 3, 9], [sx, 2, 9], [sx, 2, 8], [sx, 2, 7], [sx, 2, 6], [sx, 2, 5],
    ];
    for (const [lx, ly, lz] of pts) {
      g.set(lx, ly, lz, mixHex(LEATHER[(ly + lz) % 3], LEATHER[3], hash3(lx, ly, lz) * 0.3), 'fur');
    }
    g.set(sx, 5, 10, IRON[0], 'iron');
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
