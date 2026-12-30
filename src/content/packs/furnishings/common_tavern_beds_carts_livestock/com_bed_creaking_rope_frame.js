import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bed_creaking_rope_frame';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const subKind = 'bed';
export const displayNameEn = 'Woven Rope-Sprung Peasant Bedframe';
export const displayNameZh = '麻绳网绷农家木床';

const MATERIAL_KEYS = Object.freeze(['timber', 'thatch', 'fabric', 'iron']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['furnishing', 'common_everyday', 'bed', 'rope_frame']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: CATEGORY,
  subKind,
  role: 'rope_bed',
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
        position: Object.freeze({ x: 0, y: 0, z: 1.55 }),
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

const OAK = [0x6e4c2e, 0x5d3f25, 0x7f5a38, 0x4d331d];
const ROPE = [0xc4a46b, 0xb08f56, 0x997942, 0xd4b67c];
const TICKING = [0xc9bfa8, 0xb5aa92, 0xa2967f, 0x7a6f5c];
const IRON = [0x45484d, 0x595d64];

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
  // ~1.1875m x 0.875m x 2.0625m -> 19 x 14 x 33 voxels
  const W = 19, H = 14, D = 33;
  const g = grid(W, H, D, VOXEL_SIZE);

  const wood = (x, y, z) => mixHex(OAK[(x + y + Math.floor(z / 3)) % 3], OAK[3], hash3(x, y, z) * 0.4);
  const rope = (x, y, z) => mixHex(ROPE[(x + z) % 3], ROPE[3], hash3(x, y, z) * 0.35);

  // 4 corner oak posts (headboard y=0..13, footboard y=0..9)
  for (const px of [1, 16]) {
    for (const pz of [1, 30]) {
      const topY = pz === 1 ? 13 : 9;
      for (let y = 0; y <= topY; y += 1) {
        for (let dz = 0; dz < 2; dz += 1) for (let dx = 0; dx < 2; dx += 1) {
          g.set(px + dx, y, pz + dz, wood(px + dx, y, pz + dz), 'timber');
        }
      }
      // Iron corner band
      g.set(px === 1 ? 0 : 18, 5, pz, IRON[0], 'iron');
      g.set(px === 1 ? 0 : 18, 5, pz + 1, IRON[1], 'iron');
    }
  }

  // Headboard & footboard rails
  for (const y of [4, 5, 11, 12]) for (let x = 2; x <= 16; x += 1) g.set(x, y, 1, wood(x, y, 1), 'timber');
  for (const x of [5, 9, 13]) for (let y = 6; y <= 10; y += 1) g.set(x, y, 1, wood(x, y, 1), 'timber');
  for (const y of [4, 5, 8]) for (let x = 2; x <= 16; x += 1) g.set(x, y, 31, wood(x, y, 31), 'timber');

  // Heavy side rails with proud exterior rope-peg nubs
  for (let z = 3; z <= 29; z += 1) {
    for (let y = 4; y <= 6; y += 1) {
      g.set(1, y, z, wood(1, y, z), 'timber');
      g.set(2, y, z, wood(2, y, z), 'timber');
      g.set(16, y, z, wood(16, y, z), 'timber');
      g.set(17, y, z, wood(17, y, z), 'timber');
    }
    if (z % 4 === 1) {
      g.set(0, 5, z, rope(0, 5, z), 'thatch');
      g.set(18, 5, z, rope(18, 5, z), 'thatch');
    }
  }

  // Woven crisscross thatch rope-sprung lattice web (clearly visible across lower 2/3 of frame!)
  for (let z = 3; z <= 29; z += 4) {
    for (let x = 3; x <= 15; x += 1) {
      const sag = (Math.abs(x - 9) <= 2) ? 0 : 1;
      g.set(x, 4 + sag, z, rope(x, 4 + sag, z), 'thatch');
    }
  }
  for (let x = 3; x <= 15; x += 3) {
    for (let z = 2; z <= 30; z += 1) {
      const sag = (z >= 10 && z <= 22) ? 0 : 1;
      g.set(x, 4 + sag, z, rope(x, 4 + sag, z), 'thatch');
    }
  }

  // Half-rolled ticking pad & pillow at headboard end (z=3..11) leaving lattice exposed on z=12..29
  for (let z = 3; z <= 11; z += 1) {
    for (let x = 3; x <= 15; x += 1) {
      const stripe = x % 4 === 0;
      const col = stripe ? TICKING[3] : mixHex(TICKING[(x + z) % 3], TICKING[1], hash3(x, 6, z) * 0.35);
      g.set(x, 6, z, col, 'fabric');
      if (z <= 8) g.set(x, 7, z, col, 'fabric');
    }
  }
  // Rolled edge curl at z=10..11
  for (let x = 3; x <= 15; x += 1) {
    g.set(x, 7, 10, ROPE[1], 'thatch');
    g.set(x, 8, 11, TICKING[0], 'fabric');
    g.set(x, 7, 11, TICKING[2], 'fabric');
  }
  // Head pillow (z=3..6, x=5..13, y=8)
  for (let z = 3; z <= 6; z += 1) {
    for (let x = 5; x <= 13; x += 1) {
      g.set(x, 8, z, mixHex(TICKING[0], TICKING[1], hash3(x, 8, z)), 'fabric');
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
