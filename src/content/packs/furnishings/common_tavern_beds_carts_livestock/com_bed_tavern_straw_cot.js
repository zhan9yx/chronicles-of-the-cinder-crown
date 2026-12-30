import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bed_tavern_straw_cot';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const subKind = 'bed';
export const displayNameEn = 'Humble Pine Tavern Straw Cot';
export const displayNameZh = '简陋松木旅店草垫床';

const MATERIAL_KEYS = Object.freeze(['timber', 'thatch', 'fabric', 'iron']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['furnishing', 'common_everyday', 'bed', 'tavern']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: CATEGORY,
  subKind,
  role: 'straw_cot',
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

const PINE = [0x9e7447, 0x8f663b, 0xad8355, 0x7b552f, 0x6a4726];
const STRAW = [0xc9ab65, 0xb89a55, 0xd6ba74, 0xa38544, 0x8e7238];
const BLANKET = [0x6e5c4a, 0x5c4c3d, 0x826d58, 0x4d3f32];
const PILLOW = [0xd4cbb8, 0xc2b8a4, 0xb0a691];
const IRON = [0x4a4d52, 0x3b3e42, 0x5c6066];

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
  // ~1.125m x 0.875m x 2.0625m -> 18 x 14 x 33 voxels
  const W = 18, H = 14, D = 33;
  const g = grid(W, H, D, VOXEL_SIZE);

  const wood = (x, y, z) => mixHex(PINE[(x + Math.floor(z / 3) + y) % 4], PINE[4], hash3(x, y, z) * 0.38);
  const straw = (x, y, z) => mixHex(STRAW[(x * 2 + z + y) % 4], STRAW[4], hash3(x, y, z) * 0.42);

  // 4 corner mortised posts (headboard at z=1..2 height 14, footboard at z=30..31 height 10)
  for (const px of [1, 15]) {
    for (const pz of [1, 30]) {
      const topY = pz === 1 ? 13 : 9;
      for (let y = 0; y <= topY; y += 1) {
        for (let dz = 0; dz < 2; dz += 1) for (let dx = 0; dx < 2; dx += 1) {
          g.set(px + dx, y, pz + dz, wood(px + dx, y, pz + dz), 'timber');
        }
      }
      // Corner iron pin proud on exterior post side
      const pinX = px === 1 ? 0 : 17;
      g.set(pinX, 4, pz, IRON[0], 'iron');
      g.set(pinX, 5, pz + 1, IRON[2], 'iron');
    }
  }

  // Headboard horizontal planks with recessed vertical slat gap (z=1..2, y=4..12)
  for (let y = 4; y <= 12; y += 1) {
    if (y === 8) continue; // subtle plank gap relief
    for (let x = 2; x <= 15; x += 1) {
      g.set(x, y, 1, wood(x, y, 1), 'timber');
      if (y === 12 || y === 4 || x % 4 === 0) g.set(x, y, 2, wood(x, y, 2), 'timber');
    }
  }

  // Footboard rails (z=30..31, y=4..8)
  for (const y of [4, 5, 8]) {
    for (let x = 2; x <= 15; x += 1) {
      g.set(x, y, 30, wood(x, y, 30), 'timber');
      if (y !== 5) g.set(x, y, 31, wood(x, y, 31), 'timber');
    }
  }
  for (const x of [5, 8, 9, 12]) {
    for (let y = 5; y <= 8; y += 1) g.set(x, y, 30, wood(x, y, 30), 'timber');
  }

  // Side rails & bottom cross slats supporting mattress
  for (let z = 3; z <= 29; z += 1) {
    for (let y = 4; y <= 5; y += 1) {
      g.set(1, y, z, wood(1, y, z), 'timber');
      g.set(2, y, z, wood(2, y, z), 'timber');
      g.set(15, y, z, wood(15, y, z), 'timber');
      g.set(16, y, z, wood(16, y, z), 'timber');
    }
    if (z % 4 === 0) {
      for (let x = 3; x <= 14; x += 1) g.set(x, 4, z, wood(x, 4, z), 'timber');
    }
  }

  // Protruding thatch straw mattress ticking (x=2..15, y=5..7, z=3..29)
  for (let y = 5; y <= 7; y += 1) {
    for (let z = 3; z <= 29; z += 1) {
      for (let x = 2; x <= 15; x += 1) {
        if (y === 7 && (x === 2 || x === 15) && hash3(x, y, z) > 0.72) continue;
        g.set(x, y, z, straw(x, y, z), 'thatch');
      }
    }
  }
  // Occasional stray straw tufts protruding +1 voxel on side rail edges
  for (const [sx, sz] of [[1, 9], [16, 13], [1, 21], [16, 25], [1, 28]]) {
    g.set(sx, 6, sz, STRAW[2], 'thatch');
  }

  // Folded rough wool blanket across lower 2/3 of cot (z=12..29, y=8) with draped side fold (y=7)
  for (let z = 12; z <= 29; z += 1) {
    const isFold = z <= 14;
    for (let x = 2; x <= 15; x += 1) {
      const stripe = z % 6 === 0 || x === 2 || x === 15;
      const col = isFold
        ? mixHex(PILLOW[0], BLANKET[2], hash3(x, 8, z) * 0.4)
        : mixHex(BLANKET[stripe ? 3 : (x + z) % 3], BLANKET[1], hash3(x, 8, z) * 0.35);
      g.set(x, 8, z, col, 'fabric');
      if (isFold && x >= 3 && x <= 14) g.set(x, 9, z, mixHex(BLANKET[0], BLANKET[2], hash3(x, 9, z) * 0.4), 'fabric');
      if ((x === 2 || x === 15) && z >= 15 && z <= 28) g.set(x, 7, z, col, 'fabric');
    }
  }

  // Bolster pillow at headboard end (z=4..8, x=4..13, y=8..9)
  for (let z = 4; z <= 8; z += 1) {
    for (let x = 4; x <= 13; x += 1) {
      const n = hash3(x, 8, z);
      g.set(x, 8, z, mixHex(PILLOW[0], PILLOW[2], n * 0.45), 'fabric');
      if (z >= 5 && z <= 7 && x >= 5 && x <= 12) {
        g.set(x, 9, z, mixHex(PILLOW[0], PILLOW[1], n * 0.4), 'fabric');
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
