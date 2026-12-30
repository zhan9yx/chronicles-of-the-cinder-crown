/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/int_d03_emerald_carved_reading_chair.js
 * INT-D03 Slice W4: Emerald Carved-Vine Reading Chair.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_emerald_carved_reading_chair';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '翡翠雕藤软垫阅读椅';
export const displayNameEn = 'Emerald Carved-Vine Reading Chair';

const MATERIAL_KEYS = Object.freeze(['timber', 'silk', 'foliage']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0.2,
  roomTypes: Object.freeze(['library', 'sanctuary', 'parlor']),
  cultures: Object.freeze(['verdant']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'seat',
  'interior',
  'seating_furniture',
  'concord_emerald_bough',
  'floor',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d03_lighting_hearth_seating',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'seat',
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

function boughShade(x, y, z) {
  const n = Math.sin(x * 1.1 + y * 1.8 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x3f2c1b, 0x7a593a, clamp(0.24 + n * 0.66, 0, 1));
}

function silkShade(x, y, z, goldTrim) {
  const s = Math.sin(x * 1.7 + y * 1.9 + z * 1.5) * 0.5 + 0.5;
  if (goldTrim) return mixHex(0xa88630, 0xe8c966, clamp(0.3 + s * 0.6, 0, 1));
  return mixHex(0x28563c, 0x5ca178, clamp(0.24 + s * 0.64, 0, 1));
}

function leafShade(x, y, z) {
  const n = Math.sin(x * 2.1 + y * 1.7 + z * 1.8) * 0.5 + 0.5;
  return mixHex(0x2d6b39, 0x6cb570, clamp(0.25 + n * 0.65, 0, 1));
}

function buildGrid() {
  const W = 13; // 0.8125m
  const H = 17; // 1.0625m
  const D = 13; // 0.8125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // 4 gracefully curved bough legs grounded at y=0 (face-connected)
  for (const fx of [2, 10]) {
    for (const fz of [2, 10]) {
      for (let y = 0; y <= 6; y++) {
        g.set(fx, y, fz, boughShade(fx, y, fz), 'timber');
        if (y <= 1) {
          const outZ = fz === 2 ? 1 : 11;
          g.set(fx, y, outZ, boughShade(fx, y, outZ), 'timber');
        }
      }
    }
  }
  // Stretcher rails
  for (let x = 2; x <= 10; x++) {
    g.set(x, 2, 2, boughShade(x, 2, 2), 'timber');
    g.set(x, 5, 2, boughShade(x, 5, 2), 'timber');
    g.set(x, 5, 10, boughShade(x, 5, 10), 'timber');
  }
  for (let z = 2; z <= 10; z++) {
    g.set(2, 2, z, boughShade(2, 2, z), 'timber');
    g.set(10, 2, z, boughShade(10, 2, z), 'timber');
    g.set(2, 5, z, boughShade(2, 5, z), 'timber');
    g.set(10, 5, z, boughShade(10, 5, z), 'timber');
  }

  // Timber seat frame (y=6) + moss-green/gold silk seat cushion (y=7)
  for (let x = 2; x <= 10; x++) {
    for (let z = 2; z <= 10; z++) {
      g.set(x, 6, z, boughShade(x, 6, z), 'timber');
      if (x >= 3 && x <= 9 && z >= 3 && z <= 10) {
        const isTrim = z === 10 || x === 3 || x === 9;
        g.set(x, 7, z, silkShade(x, 7, z, isTrim), 'silk');
      }
    }
  }

  // Curved bough armrests with foliage leaf carvings (face-connected)
  for (const ax of [1, 2, 10, 11]) {
    const isOuter = ax === 1 || ax === 11;
    if (!isOuter) {
      for (let y = 7; y <= 9; y++) {
        g.set(ax, y, 10, boughShade(ax, y, 10), 'timber');
      }
    }
    for (let z = 2; z <= 10; z++) {
      const y = isOuter ? 9 : 9;
      if (isOuter && (z < 4 || z > 8)) continue;
      g.set(ax, y, z, boughShade(ax, y, z), 'timber');
    }
    if (isOuter) {
      g.set(ax, 10, 6, leafShade(ax, 10, 6), 'foliage');
      g.set(ax, 10, 7, leafShade(ax, 10, 7), 'foliage');
      g.set(ax, 9, 6, leafShade(ax, 9, 6), 'foliage');
    }
  }

  // Arched bough backrest (y=7..16) with openwork vine-scroll & foliage carvings (face-connected)
  let prevLx = 2;
  let prevRx = 10;
  for (let y = 7; y <= 15; y++) {
    const archInset = y >= 12 ? Math.floor((y - 11) * 0.7) : 0;
    const lx = 2 + archInset;
    const rx = 10 - archInset;
    g.set(lx, y, 2, boughShade(lx, y, 2), 'timber');
    g.set(rx, y, 2, boughShade(rx, y, 2), 'timber');
    if (lx > prevLx) g.set(prevLx, y, 2, boughShade(prevLx, y, 2), 'timber');
    if (rx < prevRx) g.set(prevRx, y, 2, boughShade(prevRx, y, 2), 'timber');
    if (y === 14 || y === 15) {
      for (let x = lx; x <= rx; x++) {
        g.set(x, y, 2, boughShade(x, y, 2), 'timber');
      }
    }
    prevLx = lx;
    prevRx = rx;
  }
  // Crown apex & foliage leaf crest
  for (let x = 5; x <= 7; x++) {
    g.set(x, 16, 2, leafShade(x, 16, 2), 'foliage');
  }
  g.set(3, 13, 2, leafShade(3, 13, 2), 'foliage');
  g.set(9, 13, 2, leafShade(9, 13, 2), 'foliage');
  // Openwork center vine scroll (face-connected to top rail)
  for (let y = 7; y <= 14; y++) {
    g.set(6, y, 2, y === 12 ? leafShade(6, y, 2) : boughShade(6, y, 2), y === 12 ? 'foliage' : 'timber');
  }
  g.set(5, 11, 2, boughShade(5, 11, 2), 'timber');
  g.set(7, 11, 2, boughShade(7, 11, 2), 'timber');
  g.set(5, 12, 2, leafShade(5, 12, 2), 'foliage');
  g.set(7, 12, 2, leafShade(7, 12, 2), 'foliage');

  // Lumbar silk cushion against lower backrest
  for (let x = 3; x <= 9; x++) {
    for (let y = 8; y <= 10; y++) {
      const isTrim = y === 10 || x === 3 || x === 9;
      g.set(x, y, 3, silkShade(x, y, 3, isTrim), 'silk');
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
      const sc = (mk === 'foliage' ? 7 : mk === 'silk' ? 5 : 1) + oy;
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
    worldRole: 'seat',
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
