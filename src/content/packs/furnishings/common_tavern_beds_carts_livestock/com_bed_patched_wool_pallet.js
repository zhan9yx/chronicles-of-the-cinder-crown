import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bed_patched_wool_pallet';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const subKind = 'bed';
export const displayNameEn = 'Floor Straw Mattress & Patched Quilt';
export const displayNameZh = '补丁毛毯草垫地铺';

const MATERIAL_KEYS = Object.freeze(['thatch', 'fabric', 'fur']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['furnishing', 'common_everyday', 'bed', 'floor_pallet']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: CATEGORY,
  subKind,
  role: 'floor_pallet',
  displayNameEn,
  displayNameZh,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interactionType: 'use',
  interactionSockets: Object.freeze([
    Object.freeze({
      socketId: 'use_front',
      kind: 'stand',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.50 }),
      }),
    }),
  ]),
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

const STRAW = [0xc9a962, 0xb5954f, 0xd8ba75, 0x997c3e];
const PATCHES = [0x8c503e, 0x4f6b5d, 0x5c6882, 0x9c824c, 0x735b4f];
const SEAM = [0x3d332c, 0x4f4238];
const FUR_CUSHION = [0xa89279, 0x917c65, 0xbda78e, 0x756350];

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
  // ~1.125m x 0.375m x 2.0m -> 18 x 6 x 32 voxels
  const W = 18, H = 6, D = 32;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Floor-laid thatch straw pallet base (y=0..2, slightly rounded corners)
  for (let y = 0; y <= 2; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const corner = (x === 0 || x === W - 1) && (z === 0 || z === D - 1);
        if (corner && y >= 1) continue;
        const n = hash3(x, y, z);
        g.set(x, y, z, mixHex(STRAW[(x * 2 + z + y) % 3], STRAW[3], n * 0.45), 'thatch');
      }
    }
  }

  // Twine corner ties proud at y=3 corners
  for (const [tx, tz] of [[1, 1], [16, 1], [1, 30], [16, 30]]) {
    g.set(tx, 3, tz, STRAW[3], 'thatch');
  }

  // Multi-patch stitched wool quilt (y=3, with +1-voxel raised patch borders at y=4)
  for (let z = 7; z <= 30; z += 1) {
    for (let x = 1; x <= 16; x += 1) {
      const px = Math.floor((x - 1) / 5);
      const pz = Math.floor((z - 7) / 6);
      const isBorder = ((x - 1) % 5 === 0) || ((z - 7) % 6 === 0);
      const pHex = PATCHES[(px + pz * 2) % PATCHES.length];
      const hex = isBorder ? SEAM[(x + z) % 2] : mixHex(pHex, SEAM[1], hash3(x, 3, z) * 0.3);
      g.set(x, 3, z, hex, 'fabric');
      // Subtle raised stitched seam ridges (+1 voxel relief) on alternating quilt squares
      if (isBorder && (px + pz) % 2 === 0 && z >= 8 && z <= 29 && x >= 2 && x <= 15) {
        g.set(x, 4, z, mixHex(pHex, 0xd8d0be, 0.2), 'fabric');
      }
    }
  }

  // Rolled fur/fabric head cushion bolster (z=1..6, x=2..15, y=3..5)
  for (let z = 2; z <= 6; z += 1) {
    for (let x = 2; x <= 15; x += 1) {
      const n = hash3(x, 4, z);
      g.set(x, 3, z, mixHex(FUR_CUSHION[(x + z) % 3], FUR_CUSHION[3], n * 0.4), 'fur');
      if (z >= 3 && z <= 5) {
        g.set(x, 4, z, mixHex(FUR_CUSHION[2], FUR_CUSHION[0], n * 0.45), 'fur');
      }
      if (z === 4 && x >= 3 && x <= 14) {
        g.set(x, 5, z, mixHex(FUR_CUSHION[2], FUR_CUSHION[1], n * 0.4), 'fur');
      }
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
    furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta };
}

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});
export const ENTRIES = Object.freeze([entry]);
export default entry;
