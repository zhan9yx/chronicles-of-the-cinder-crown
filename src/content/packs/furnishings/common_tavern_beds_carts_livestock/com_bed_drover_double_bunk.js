import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bed_drover_double_bunk';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const subKind = 'bed';
export const displayNameEn = 'Rough Timber Drover Bunk Bed';
export const displayNameZh = '粗木双层车夫木床';

const MATERIAL_KEYS = Object.freeze(['timber', 'thatch', 'fabric', 'iron']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['furnishing', 'common_everyday', 'bed', 'bunk']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: CATEGORY,
  subKind,
  role: 'double_bunk',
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
        position: Object.freeze({ x: 0, y: 0, z: 1.60 }),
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

const TIMBER = [0x7d5836, 0x6c4a2b, 0x8f6741, 0x5c3e24];
const STRAW = [0xc9a960, 0xb5954e, 0xd4b66e, 0x9c7f40];
const INDIGO = [0x3d4d6b, 0x4b5e80, 0x2f3c54];
const RUSSET = [0x8c4435, 0x9e5140, 0x703428];
const LINEN = [0xd6ccb6, 0xc4b8a0];
const IRON = [0x45494f, 0x36393e, 0x585d64];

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
  // ~1.1875m x 1.875m x 2.125m -> 19 x 30 x 34 voxels
  const W = 19, H = 30, D = 34;
  const g = grid(W, H, D, VOXEL_SIZE);

  const wood = (x, y, z) => mixHex(TIMBER[(x + y + Math.floor(z / 3)) % 3], TIMBER[3], hash3(x, y, z) * 0.4);
  const straw = (x, y, z) => mixHex(STRAW[(x * 2 + z + y) % 3], STRAW[3], hash3(x, y, z) * 0.42);

  // 4 tall corner rough timber posts (y=0..29)
  for (const px of [1, 15]) {
    for (const pz of [1, 31]) {
      for (let y = 0; y <= 29; y += 1) {
        for (let dz = 0; dz < 2; dz += 1) for (let dx = 0; dx < 2; dx += 1) {
          g.set(px + dx, y, pz + dz, wood(px + dx, y, pz + dz), 'timber');
        }
      }
      // Proud iron corner reinforcement brackets at lower & upper deck heights
      const bx = px === 1 ? 0 : 17;
      for (const by of [4, 5, 19, 20]) {
        g.set(bx, by, pz, IRON[by % 3], 'iron');
        g.set(bx, by, pz + 1, IRON[(by + 1) % 3], 'iron');
      }
    }
  }

  // Two bunk decks: lower base y=4, upper base y=19
  for (const [tierIdx, baseY] of [[0, 4], [1, 19]]) {
    // Side rails
    for (let z = 3; z <= 30; z += 1) {
      for (let y = baseY; y <= baseY + 1; y += 1) {
        g.set(1, y, z, wood(1, y, z), 'timber');
        g.set(2, y, z, wood(2, y, z), 'timber');
        g.set(15, y, z, wood(15, y, z), 'timber');
        g.set(16, y, z, wood(16, y, z), 'timber');
      }
      if (z % 4 === 0) for (let x = 3; x <= 14; x += 1) g.set(x, baseY, z, wood(x, baseY, z), 'timber');
    }
    // End cross rails
    for (const ez of [1, 2, 31, 32]) {
      for (let x = 2; x <= 15; x += 1) {
        g.set(x, baseY, ez, wood(x, baseY, ez), 'timber');
        g.set(x, baseY + 1, ez, wood(x, baseY + 1, ez), 'timber');
      }
    }
    // Straw mattress ticking
    for (let y = baseY + 1; y <= baseY + 3; y += 1) {
      for (let z = 3; z <= 30; z += 1) {
        for (let x = 3; x <= 14; x += 1) {
          g.set(x, y, z, straw(x, y, z), 'thatch');
        }
      }
    }
    // Differently folded blankets per tier
    const blanketPal = tierIdx === 0 ? INDIGO : RUSSET;
    const zStart = tierIdx === 0 ? 11 : 16;
    for (let z = zStart; z <= 30; z += 1) {
      for (let x = 3; x <= 14; x += 1) {
        const fold = z <= zStart + 2;
        const col = mixHex(blanketPal[(x + z) % 3], blanketPal[2], hash3(x, baseY + 4, z) * 0.35);
        g.set(x, baseY + 4, z, col, 'fabric');
        if (fold) g.set(x, baseY + 5, z, LINEN[(x + z) % 2], 'fabric');
      }
    }
    // Head pillow at z=4..8
    for (let z = 4; z <= 8; z += 1) {
      for (let x = 4; x <= 13; x += 1) {
        g.set(x, baseY + 4, z, mixHex(LINEN[0], LINEN[1], hash3(x, baseY + 4, z)), 'fabric');
      }
    }
  }

  // Upper safety rail on -X (wall-opposite) and partial rail on +X leaving ladder opening
  for (let z = 3; z <= 30; z += 1) {
    g.set(1, 26, z, wood(1, 26, z), 'timber');
    g.set(1, 27, z, wood(1, 27, z), 'timber');
    if (z <= 19) g.set(16, 26, z, wood(16, 26, z), 'timber');
  }
  for (const sz of [10, 18, 25]) {
    for (let y = 21; y <= 25; y += 1) g.set(1, y, sz, wood(1, y, sz), 'timber');
  }
  g.set(16, 21, 18, wood(16, 21, 18), 'timber');
  g.set(16, 22, 18, wood(16, 22, 18), 'timber');
  g.set(16, 23, 18, wood(16, 23, 18), 'timber');
  g.set(16, 24, 18, wood(16, 24, 18), 'timber');
  g.set(16, 25, 18, wood(16, 25, 18), 'timber');

  // Side climbing ladder attached proudly on +X side (z=22..28, y=0..25)
  for (let y = 0; y <= 25; y += 1) {
    g.set(18, y, 22, wood(18, y, 22), 'timber');
    g.set(18, y, 28, wood(18, y, 28), 'timber');
    if (y === 4 || y === 19 || y === 25) {
      g.set(17, y, 22, wood(17, y, 22), 'timber');
      g.set(17, y, 28, wood(17, y, 28), 'timber');
    }
    if (y % 5 === 3 && y <= 23) {
      for (let z = 23; z <= 27; z += 1) g.set(18, y, z, wood(18, y, z), 'timber');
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
