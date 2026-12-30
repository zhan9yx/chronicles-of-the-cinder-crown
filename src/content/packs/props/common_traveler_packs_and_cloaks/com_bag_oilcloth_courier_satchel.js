import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bag_oilcloth_courier_satchel';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';
export const subKind = 'waist_ornament';
export const displayNameEn = 'Stitched Oilcloth Courier Satchel';
export const displayNameZh = '油布缝线信使挎包';

const HOST_SLOT = 'waist_ornament';
const MATERIAL_KEYS = Object.freeze(['glaze', 'fabric', 'fur', 'brass']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged']);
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
  requiredBones: Object.freeze(['pelvis', 'spine']),
  bodyMask: Object.freeze(['waist_hip']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ waist: 0.015, hips: 0.016 }),
});
export const GARMENT_DESCRIPTOR = garmentMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['waist_ornament']),
    tags: Object.freeze(['garment', 'common_everyday', HOST_SLOT, 'satchel']),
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

const OILCLOTH = [0x3b4442, 0x2f3735, 0x485250, 0x242a28];
const PARCHMENT = [0xe6dcc2, 0xd4c8a9, 0xbfb291];
const LEATHER = [0x70492c, 0x5c3a22, 0x855836];
const BRASS = [0xd1a84e, 0xb88f3b, 0xe3bc66];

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
  const W = 14, H = 14, D = 10;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Waxed oilcloth hip satchel body (x=2..10, y=0..6, z=2..6) with hollow interior cavity
  for (let y = 0; y <= 6; y += 1) {
    for (let z = 2; z <= 6; z += 1) {
      for (let x = 2; x <= 10; x += 1) {
        if (x >= 4 && x <= 8 && y >= 1 && y <= 5 && z >= 3 && z <= 5) continue;
        const n = hash3(x, y, z);
        g.set(x, y, z, mixHex(OILCLOTH[(x + y + z) % 3], OILCLOTH[3], n * 0.4), 'glaze');
      }
    }
  }

  // Proud +1-voxel stitched leather flap trim overhanging front (+Z = 7) down to y=3
  for (let y = 3; y <= 6; y += 1) {
    for (let x = 2; x <= 10; x += 1) {
      const isTrim = y === 3 || x === 2 || x === 10;
      g.set(x, y, 7, isTrim ? LEATHER[0] : mixHex(OILCLOTH[1], OILCLOTH[2], hash3(x, y, 7) * 0.35), isTrim ? 'fur' : 'glaze');
    }
  }
  // Center leather clasp strap & brass buckle on front
  for (let y = 1; y <= 6; y += 1) g.set(6, y, 7, LEATHER[y % 3], 'fur');
  g.set(6, 2, 7, BRASS[0], 'brass');
  g.set(6, 3, 7, BRASS[2], 'brass');

  // Tucked parchment scroll peeking out of +X side flap (x=10..12, y=5..6, z=4)
  g.set(10, 5, 4, PARCHMENT[0], 'fabric');
  g.set(11, 5, 4, PARCHMENT[1], 'fabric');
  g.set(12, 5, 4, PARCHMENT[2], 'fabric');
  g.set(11, 6, 4, PARCHMENT[0], 'fabric');

  // Strictly 6-connected Manhattan-bridged cross-body leather strap arch (open wearer cavity)
  const addStrapPoint = (x, y, z, mat = 'fur', col = null) => {
    const c = col ?? mixHex(LEATHER[(x + y + z) % 3], LEATHER[1], 0.25);
    g.set(x, y, z, c, mat);
  };
  const bridge6 = (x0, y0, z0, x1, y1, z1, mat = 'fur') => {
    let x = x0, y = y0, z = z0;
    addStrapPoint(x, y, z, mat);
    while (x !== x1) { x += x1 > x ? 1 : -1; addStrapPoint(x, y, z, mat); }
    while (y !== y1) { y += y1 > y ? 1 : -1; addStrapPoint(x, y, z, mat); }
    while (z !== z1) { z += z1 > z ? 1 : -1; addStrapPoint(x, y, z, mat); }
  };
  let prev = null;
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const sx = Math.round(2 + t * 8);
    const sy = Math.round(6 + Math.sin(t * Math.PI) * 6.5);
    if (prev) {
      bridge6(prev[0], prev[1], 2, sx, sy, 2, 'fur');
      bridge6(prev[0], prev[1], 6, sx, sy, 6, 'fur');
    } else {
      addStrapPoint(sx, sy, 2, 'fur');
      addStrapPoint(sx, sy, 6, 'fur');
    }
    if (sy >= 12) {
      for (let z = 3; z <= 5; z += 1) g.set(sx, sy, z, LEATHER[0], 'fur');
    }
    prev = [sx, sy];
  }
  // Anchor both strap ends solidly to the satchel body at y=6
  bridge6(2, 6, 2, 2, 6, 6, 'fur');
  bridge6(10, 6, 2, 10, 6, 6, 'fur');
  // Brass strap adjuster buckle seated directly on front arch strap
  let bucklePlaced = false;
  for (let y = 9; y <= 11 && !bucklePlaced; y += 1) {
    if (g.get(4, y, 6)) {
      g.set(4, y, 6, BRASS[1], 'brass');
      bucklePlaced = true;
    }
  }
  if (!bucklePlaced) g.set(4, 10, 6, BRASS[1], 'brass');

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
