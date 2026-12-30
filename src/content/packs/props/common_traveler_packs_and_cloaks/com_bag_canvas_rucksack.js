import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bag_canvas_rucksack';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';
export const subKind = 'cloak_backpiece';
export const displayNameEn = 'Weathered Canvas Traveler Rucksack';
export const displayNameZh = '旧帆布旅行背包';

const HOST_SLOT = 'cloak_backpiece';
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur', 'brass']);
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
    tags: Object.freeze(['garment', 'common_everyday', HOST_SLOT, 'rucksack']),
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

const CANVAS = [0x827e5d, 0x736f50, 0x918c6a, 0x636044, 0x56543b];
const LEATHER = [0x6e472c, 0x5c3a23, 0x805435, 0x4a2e1b];
const BRASS = [0xc9a048, 0xb08a38, 0xdeb762];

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

  // Main weathered olive-tan canvas rucksack body (x=3..10, y=0..10, z=1..5)
  for (let y = 0; y <= 10; y += 1) {
    for (let z = 1; z <= 5; z += 1) {
      for (let x = 3; x <= 10; x += 1) {
        const corner = (x === 3 || x === 10) && (y === 0 || y === 10) && z === 1;
        if (corner) continue;
        // Hollow interior pocket cavity inside cargo sack
        if (x >= 5 && x <= 8 && y >= 2 && y <= 8 && z >= 2 && z <= 4) continue;
        const n = hash3(x, y, z);
        g.set(x, y, z, mixHex(CANVAS[(x + y + z) % 4], CANVAS[4], n * 0.42), 'fabric');
      }
    }
  }

  // Folded top storm flap overhanging rear face (-Z = 0) down to y=6
  for (let y = 6; y <= 11; y += 1) {
    for (let x = 3; x <= 10; x += 1) {
      const n = hash3(x, y, 0);
      g.set(x, y, 0, mixHex(CANVAS[(x + y) % 3], CANVAS[2], n * 0.35), 'fabric');
      if (y === 11) {
        for (let z = 1; z <= 4; z += 1) g.set(x, 11, z, mixHex(CANVAS[1], CANVAS[3], hash3(x, 11, z) * 0.35), 'fabric');
      }
    }
  }

  // Twin +1-voxel proud leather buckle straps on rear face (x=4, 9 at z=0) + brass buckles
  for (const sx of [4, 9]) {
    for (let y = 2; y <= 11; y += 1) {
      g.set(sx, y, 0, mixHex(LEATHER[y % 3], LEATHER[3], hash3(sx, y, 0) * 0.3), 'fur');
    }
    g.set(sx, 5, 0, BRASS[sx % 3], 'brass');
    g.set(sx, 6, 0, BRASS[(sx + 1) % 3], 'brass');
    // Top strap over flap
    for (let z = 1; z <= 5; z += 1) g.set(sx, 11, z, LEATHER[z % 3], 'fur');
  }

  // Side water-flask pocket on +X side (x=11..12, y=2..6, z=2..4)
  for (let y = 2; y <= 6; y += 1) {
    for (let z = 2; z <= 4; z += 1) {
      g.set(11, y, z, mixHex(CANVAS[1], CANVAS[4], hash3(11, y, z) * 0.4), 'fabric');
      if (z === 3 || y === 2 || y === 6) g.set(12, y, z, mixHex(CANVAS[0], CANVAS[3], hash3(12, y, z) * 0.4), 'fabric');
    }
  }
  g.set(11, 5, 3, BRASS[0], 'brass');

  // Curved 3D shoulder harness loops curving forward (+Z = 5..10)
  for (const sx of [4, 9]) {
    const loopPts = [
      [sx, 10, 5], [sx, 10, 6], [sx, 10, 7], [sx, 10, 8], [sx, 10, 9], [sx, 9, 9], [sx, 9, 10],
      [sx, 8, 10], [sx, 7, 10], [sx, 6, 10], [sx, 5, 10], [sx, 4, 10],
      [sx, 3, 10], [sx, 3, 9], [sx, 2, 9], [sx, 2, 8], [sx, 2, 7], [sx, 2, 6], [sx, 2, 5],
    ];
    for (const [lx, ly, lz] of loopPts) {
      g.set(lx, ly, lz, mixHex(LEATHER[(ly + lz) % 3], LEATHER[3], hash3(lx, ly, lz) * 0.35), 'fur');
    }
    g.set(sx, 4, 10, BRASS[1], 'brass');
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
