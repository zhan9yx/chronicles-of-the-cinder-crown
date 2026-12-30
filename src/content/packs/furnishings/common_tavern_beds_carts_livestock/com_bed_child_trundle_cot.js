import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bed_child_trundle_cot';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const subKind = 'bed';
export const displayNameEn = 'Compact Pine Child Trundle Cot';
export const displayNameZh = '松木矮脚童床';

const MATERIAL_KEYS = Object.freeze(['timber', 'thatch', 'fabric', 'iron']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['furnishing', 'common_everyday', 'bed', 'child_cot']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: CATEGORY,
  subKind,
  role: 'child_cot',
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
        position: Object.freeze({ x: 0, y: 0, z: 1.30 }),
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

const PINE = [0xb38958, 0xa17748, 0xc29866, 0x8a643b];
const STRAW = [0xcfb16a, 0xbd9f58, 0xddc07a, 0xa18442];
const QUILT = [0x5d8278, 0xc47b5a, 0xd4b262, 0x627391];
const LINEN = [0xe6decb, 0xd4cbb6];
const IRON = [0x4c5057, 0x636870];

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
  // ~0.9375m x 0.625m x 1.5625m -> 15 x 10 x 25 voxels
  const W = 15, H = 10, D = 25;
  const g = grid(W, H, D, VOXEL_SIZE);

  const wood = (x, y, z) => mixHex(PINE[(x + y + Math.floor(z / 2)) % 3], PINE[3], hash3(x, y, z) * 0.35);

  // Small wooden trundle rollers underneath (y=0..1) with iron axle pins & bearing brackets
  for (const rz of [3, 21]) {
    for (const rx of [2, 12]) {
      g.set(rx, 0, rz, wood(rx, 0, rz), 'timber');
      g.set(rx, 1, rz, wood(rx, 1, rz), 'timber');
      g.set(rx, 0, rz + 1, wood(rx, 0, rz + 1), 'timber');
      g.set(rx, 1, rz + 1, wood(rx, 1, rz + 1), 'timber');
      const bx = rx === 2 ? 1 : 13;
      g.set(bx, 0, rz, IRON[0], 'iron');
      g.set(bx, 1, rz, IRON[1], 'iron');
      g.set(bx, 1, rz + 1, IRON[0], 'iron');
      g.set(bx, 2, rz, IRON[1], 'iron');
    }
    // Cross axle beam linking rollers
    for (let x = 3; x <= 11; x += 1) g.set(x, 1, rz, wood(x, 1, rz), 'timber');
  }

  // Low pine frame box rails (y=2..4)
  for (let z = 2; z <= 23; z += 1) {
    for (let y = 2; y <= 4; y += 1) {
      g.set(1, y, z, wood(1, y, z), 'timber');
      g.set(13, y, z, wood(13, y, z), 'timber');
    }
    if (z === 2 || z === 21 || z === 22 || z === 23 || z % 4 === 0) {
      for (let x = 2; x <= 12; x += 1) g.set(x, 2, z, wood(x, 2, z), 'timber');
    }
  }

  // Scalloped low headboard (z=2, y=2..9)
  for (let x = 1; x <= 13; x += 1) {
    const dx = Math.abs(x - 7);
    const maxY = dx <= 2 ? 9 : dx <= 4 ? 8 : 7;
    for (let y = 2; y <= maxY; y += 1) g.set(x, y, 2, wood(x, y, 2), 'timber');
  }
  // Low footboard (z=23, y=2..6)
  for (let x = 1; x <= 13; x += 1) {
    const maxY = (x <= 2 || x >= 12) ? 6 : 5;
    for (let y = 2; y <= maxY; y += 1) g.set(x, y, 23, wood(x, y, 23), 'timber');
  }

  // Thatch straw pad (x=2..12, y=3..4, z=3..22)
  for (let y = 3; y <= 4; y += 1) {
    for (let z = 3; z <= 22; z += 1) {
      for (let x = 2; x <= 12; x += 1) {
        g.set(x, y, z, mixHex(STRAW[(x + z + y) % 3], STRAW[3], hash3(x, y, z) * 0.4), 'thatch');
      }
    }
  }

  // Colorful patched fabric blanket (z=9..22, y=5)
  for (let z = 9; z <= 22; z += 1) {
    for (let x = 2; x <= 12; x += 1) {
      const px = Math.floor((x - 2) / 4);
      const pz = Math.floor((z - 9) / 5);
      const col = z <= 10 ? LINEN[x % 2] : mixHex(QUILT[(px + pz * 2) % QUILT.length], 0xe8e0cc, hash3(x, 5, z) * 0.18);
      g.set(x, 5, z, col, 'fabric');
      if (z <= 10 && x >= 3 && x <= 11) g.set(x, 6, z, LINEN[(x + z) % 2], 'fabric');
    }
  }

  // Small pillow (z=4..7, x=4..10, y=5)
  for (let z = 4; z <= 7; z += 1) {
    for (let x = 4; x <= 10; x += 1) {
      g.set(x, 5, z, mixHex(LINEN[0], LINEN[1], hash3(x, 5, z)), 'fabric');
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
