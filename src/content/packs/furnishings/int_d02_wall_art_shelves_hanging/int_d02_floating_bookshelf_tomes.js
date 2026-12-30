/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_floating_bookshelf_tomes.js
 * INT-D02 Slice W4: Loaded Floating Tome Bookshelf.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_floating_bookshelf_tomes';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '精装典籍浮空书架';
export const displayNameEn = 'Loaded Floating Tome Bookshelf';

const MATERIAL_KEYS = Object.freeze(['timber', 'fabric', 'brass', 'stone']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.2,
  roomTypes: Object.freeze(['study', 'library', 'parlor']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_shelf',
  'universal',
  'wall',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['wall']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d02_wall_art_shelves_hanging',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'storage',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mixHex(c0, c1, t) {
  const u = clamp(t, 0, 1);
  const r = Math.round(((c0 >> 16) & 255) * (1 - u) + ((c1 >> 16) & 255) * u);
  const g = Math.round(((c0 >> 8) & 255) * (1 - u) + ((c1 >> 8) & 255) * u);
  const b = Math.round((c0 & 255) * (1 - u) + (c1 & 255) * u);
  return (r << 16) | (g << 8) | b;
}

function walnutShade(x, y, z) {
  const n = Math.sin(x * 0.7 + y * 1.9 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x2e1c10, 0x5d3921, clamp(0.24 + n * 0.66, 0, 1));
}

function stoneShade(x, y, z) {
  const n = Math.sin(x * 1.8 + y * 1.5 + z * 1.6) * 0.5 + 0.5;
  return mixHex(0x636669, 0x9fa3a6, clamp(0.26 + n * 0.6, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 2.0 + y * 2.2 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x8e6b22, 0xe7c15b, clamp(0.3 + s * 0.6, 0, 1));
}

function bookShade(idx, x, y, z) {
  const n = Math.sin(x * 1.4 + y * 1.6 + z * 1.3) * 0.5 + 0.5;
  const spines = [
    [0x5c1a1e, 0x9e3238], // crimson
    [0x194732, 0x357d5a], // emerald
    [0x1b2d52, 0x39588f], // navy
    [0x8f671e, 0xc99a3e], // ochre
    [0x462d1c, 0x7c5334], // umber
  ];
  const [dark, light] = spines[idx % spines.length];
  return mixHex(dark, light, clamp(0.24 + n * 0.64, 0, 1));
}

function buildGrid() {
  const W = 42; // 1.3125m
  const H = 21; // 0.65625m
  const D = 10; // 0.3125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Molded walnut floating bookshelf plank (y=6..8) + rear cleat
  for (let x = 0; x < W; x++) {
    for (let z = 0; z <= 9; z++) {
      g.set(x, 6, z, walnutShade(x, 6, z), 'timber');
      g.set(x, 7, z, walnutShade(x, 7, z), 'timber');
      if (z <= 8) g.set(x, 8, z, walnutShade(x, 8, z), 'timber');
    }
    // Back lip
    for (let y = 9; y <= 11; y++) {
      g.set(x, y, 0, walnutShade(x, y, 0), 'timber');
    }
  }

  // Carved walnut corbel brackets grounded at y = 0
  for (const bx of [4, 5, 6, 20, 21, W - 7, W - 6, W - 5]) {
    for (let y = 0; y <= 5; y++) {
      const zMax = clamp(2 + y, 2, 8);
      for (let z = 0; z <= zMax; z++) {
        g.set(bx, y, z, walnutShade(bx, y, z), 'timber');
      }
    }
  }

  // Left carved stone bookend (x=2..4)
  for (let y = 9; y <= 16; y++) {
    const zMax = y <= 13 ? 7 : 6;
    for (let z = 1; z <= zMax; z++) {
      g.set(2, y, z, stoneShade(2, y, z), 'stone');
      g.set(3, y, z, stoneShade(3, y, z), 'stone');
      if (y <= 11) g.set(4, y, z, stoneShade(4, y, z), 'stone');
    }
  }

  // 11 upright cloth-bound tomes of varied heights/depths with brass spine bands & clasps
  const books = [
    { x: 4, w: 2, h: 11, d: 7, c: 0 },
    { x: 6, w: 3, h: 12, d: 8, c: 1 },
    { x: 9, w: 2, h: 10, d: 7, c: 2 },
    { x: 11, w: 2, h: 11, d: 8, c: 3 },
    { x: 13, w: 3, h: 12, d: 8, c: 4 },
    { x: 16, w: 2, h: 10, d: 6, c: 0 },
    { x: 18, w: 2, h: 11, d: 7, c: 2 },
    { x: 20, w: 3, h: 12, d: 8, c: 1 },
    { x: 23, w: 2, h: 10, d: 7, c: 3 },
    { x: 25, w: 2, h: 11, d: 8, c: 4 },
    { x: 27, w: 2, h: 9, d: 7, c: 0 },
  ];
  for (const b of books) {
    for (let x = b.x; x < b.x + b.w; x++) {
      for (let y = 9; y < 9 + b.h; y++) {
        for (let z = 1; z <= b.d; z++) {
          const isBand = (z === b.d && (y === 11 || y === 9 + b.h - 2));
          g.set(x, y, z, isBand ? brassShade(x, y, z) : bookShade(b.c, x, y, z), isBand ? 'brass' : 'fabric');
        }
      }
    }
  }

  // 2 tilted leaning tomes resting against right carved stone bookend
  for (let i = 0; i < 2; i++) {
    const base = 30 + i * 3;
    const cIdx = (i + 1) * 2;
    for (let dy = 0; dy < 9; dy++) {
      const leanX = Math.floor(dy / 3);
      for (let w = 0; w < 2; w++) {
        const x = base + leanX + w;
        if (x >= W - 4) continue;
        for (let z = 1; z <= 7; z++) {
          const isBand = z === 7 && (dy === 2 || dy === 7);
          g.set(x, 9 + dy, z, isBand ? brassShade(x, 9 + dy, z) : bookShade(cIdx, x, 9 + dy, z), isBand ? 'brass' : 'fabric');
        }
      }
    }
  }

  // Right carved stone bookend (x=37..39)
  for (let y = 9; y <= 17; y++) {
    const zMax = y <= 14 ? 7 : 6;
    for (let z = 1; z <= zMax; z++) {
      g.set(38, y, z, stoneShade(38, y, z), 'stone');
      g.set(39, y, z, stoneShade(39, y, z), 'stone');
      if (y <= 11) g.set(37, y, z, stoneShade(37, y, z), 'stone');
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, VOXEL_SIZE * 2);
  dst.materialKeys = [...MATERIAL_KEYS];
  dst._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
    let hex = 0, mat = MATERIAL_KEYS[0], best = -1;
    for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const c = src.get(sx, sy, sz); if (!c) continue;
      const mk = src.materialKeys[(c >>> 24) - 1] || MATERIAL_KEYS[0];
      const sc = (mk === 'brass' ? 9 : mk === 'stone' ? 7 : mk === 'fabric' ? 5 : 1) + oz;
      if (sc > best) { best = sc; hex = c & 0xffffff; mat = mk; }
    }
    if (hex) dst.set(x, y, z, hex, mat);
  }
  dst.pruneFloatingVoxels();
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'object' && idOrOpts ? idOrOpts : { ...maybeCtx, ...maybeOpts };
  const isLod1 = Number(opts?.lodLevel ?? opts?.lod ?? 0) >= 1;
  const g0 = buildGrid();
  const targetGrid = isLod1 ? downsampleLod1(g0) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(id, targetGrid, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    worldRole: 'storage',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    interiorPlacement,
    worldTags,
    atomicSpec,
    furnishingMeta,
    dryShell: true,
    dryShellOnly: true,
  });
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

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
