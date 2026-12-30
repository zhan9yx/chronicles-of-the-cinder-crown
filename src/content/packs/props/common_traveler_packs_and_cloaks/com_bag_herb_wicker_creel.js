import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bag_herb_wicker_creel';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';
export const subKind = 'cloak_backpiece';
export const displayNameEn = 'Wicker Herb-Gatherer Back Creel';
export const displayNameZh = '柳编采药背篓';

const HOST_SLOT = 'cloak_backpiece';
const MATERIAL_KEYS = Object.freeze(['thatch', 'fabric', 'timber']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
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
    tags: Object.freeze(['garment', 'common_everyday', HOST_SLOT, 'wicker_creel']),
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

const WICKER = [0xc9a868, 0xb59150, 0xd4b678, 0x99793e, 0x7d6130];
const CANVAS = [0x9c927d, 0x877d69, 0xafa691];
const WOOD = [0x785332, 0x634327];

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
  const W = 14, H = 14, D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 6.5, cz = 3.2;

  // Tapered open-top woven wicker herb-gatherer back creel with hollow interior basket cavity
  for (let y = 0; y <= 11; y += 1) {
    const t = y / 11;
    const rxOut = 3.1 + t * 2.1;
    const rzOut = 2.2 + t * 1.1;
    const isBottom = y === 0;
    const isRim = y === 11;

    for (let z = 0; z < 7; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx, dz = z - cz;
        const dOut = Math.hypot(dx / (isRim ? rxOut + 0.55 : rxOut), dz / (isRim ? rzOut + 0.45 : rzOut));
        const dIn = Math.hypot(dx / Math.max(1.2, rxOut - 1.15), dz / Math.max(1.0, rzOut - 1.05));
        if (dOut > 1.0) continue;
        if (!isBottom && dIn < 1.0) continue; // open hollow basket cavity!
        const weave = (x + z + y) % 2 === 0;
        const hex = isRim
          ? mixHex(WICKER[3], WICKER[4], hash3(x, y, z) * 0.4)
          : mixHex(WICKER[weave ? 0 : 1], WICKER[weave ? 2 : 3], hash3(x, y, z) * 0.35);
        g.set(x, y, z, hex, 'thatch');
      }
    }
  }

  // Timber vertical reinforcing stays on front/back rim + front toggle peg
  for (const sx of [4, 9]) {
    for (let y = 1; y <= 11; y += 1) g.set(sx, y, 5, WOOD[y % 2], 'timber');
  }
  g.set(6, 10, 0, WOOD[0], 'timber');
  g.set(7, 10, 0, WOOD[1], 'timber');

  // Curved canvas fabric shoulder straps extending forward (+Z = 6..10)
  for (const sx of [4, 9]) {
    const pts = [
      [sx, 10, 5], [sx, 10, 6], [sx, 10, 7], [sx, 10, 8], [sx, 10, 9], [sx, 9, 9], [sx, 9, 10],
      [sx, 8, 10], [sx, 7, 10], [sx, 6, 10], [sx, 5, 10], [sx, 4, 10],
      [sx, 3, 10], [sx, 3, 9], [sx, 2, 9], [sx, 2, 8], [sx, 2, 7], [sx, 2, 6], [sx, 2, 5], [sx, 2, 4],
    ];
    for (const [lx, ly, lz] of pts) {
      g.set(lx, ly, lz, mixHex(CANVAS[(ly + lz) % 3], CANVAS[1], hash3(lx, ly, lz) * 0.35), 'fabric');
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
