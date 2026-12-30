/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/int_d03_cottage_oak_rocking_chair.js
 * INT-D03 Slice W4: Cottage Oak Rocking Chair.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_cottage_oak_rocking_chair';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '村舍橡木摇椅';
export const displayNameEn = 'Cottage Oak Rocking Chair';

const MATERIAL_KEYS = Object.freeze(['timber', 'fabric', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0.25,
  roomTypes: Object.freeze(['cottage', 'inn_room', 'lodge']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'seat',
  'interior',
  'seating_furniture',
  'universal',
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

function oakShade(x, y, z) {
  const n = Math.sin(x * 0.9 + y * 1.9 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x52341c, 0x996b3f, clamp(0.24 + n * 0.66, 0, 1));
}

function plaidShade(x, y, z) {
  const isRed = (x % 2 === 0 && z % 2 === 0);
  const isCream = (x + z) % 3 === 0;
  if (isRed) return mixHex(0x7c2a24, 0xb5443a, 0.55);
  if (isCream) return mixHex(0xc8baa0, 0xe8dcc4, 0.55);
  return mixHex(0x2d4a3a, 0x4c785f, 0.55);
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 2.0 + y * 1.8 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x947024, 0xebc65f, clamp(0.3 + s * 0.6, 0, 1));
}

function buildGrid() {
  const W = 12; // 0.75m
  const H = 17; // 1.0625m
  const D = 15; // 0.9375m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Two curved sleigh rocker runners grounded cleanly at y=0 (curved up at front & rear tips)
  for (const rx of [2, 9]) {
    for (let z = 1; z <= 13; z++) {
      const dist = Math.abs(z - 7);
      const y = dist <= 3 ? 0 : dist <= 5 ? 1 : 2;
      g.set(rx, y, z, oakShade(rx, y, z), 'timber');
      if (dist <= 3) g.set(rx, 0, z, oakShade(rx, 0, z), 'timber');
    }
    // 4 upright oak legs rising from rockers to seat
    for (let y = 1; y <= 6; y++) {
      g.set(rx, y, 4, oakShade(rx, y, 4), 'timber');
      g.set(rx, y, 10, oakShade(rx, y, 10), 'timber');
    }
  }
  // Cross stretchers
  for (let x = 2; x <= 9; x++) {
    g.set(x, 3, 4, oakShade(x, 3, 4), 'timber');
    g.set(x, 3, 10, oakShade(x, 3, 10), 'timber');
  }

  // Planked oak seat deck (y=6) + cozy plaid fabric seat pad (y=7)
  for (let x = 1; x <= 10; x++) {
    for (let z = 3; z <= 11; z++) {
      g.set(x, 6, z, oakShade(x, 6, z), 'timber');
      if (x >= 2 && x <= 9 && z >= 4 && z <= 10) {
        g.set(x, 7, z, plaidShade(x, 7, z), 'fabric');
      }
    }
  }

  // Sculpted armrests with brass joinery pins
  for (const ax of [1, 2, 9, 10]) {
    const isOuter = ax === 1 || ax === 10;
    if (!isOuter) {
      for (let y = 7; y <= 9; y++) {
        g.set(ax, y, 10, oakShade(ax, y, 10), 'timber');
      }
    }
    for (let z = 3; z <= 11; z++) {
      if (isOuter && (z < 5 || z > 10)) continue;
      g.set(ax, 10, z, oakShade(ax, 10, z), 'timber');
    }
    if (!isOuter) {
      g.set(ax, 10, 10, brassShade(ax, 10, 10), 'brass');
    }
  }

  // High spindle-back oak backrest (y=7..16)
  for (let y = 7; y <= 16; y++) {
    g.set(2, y, 3, oakShade(2, y, 3), 'timber');
    g.set(9, y, 3, oakShade(9, y, 3), 'timber');
  }
  // Curved top crest rail with brass joinery pins
  for (let x = 2; x <= 9; x++) {
    g.set(x, 15, 3, oakShade(x, 15, 3), 'timber');
    if (x >= 3 && x <= 8) g.set(x, 16, 3, oakShade(x, 16, 3), 'timber');
  }
  g.set(2, 15, 4, brassShade(2, 15, 4), 'brass');
  g.set(9, 15, 4, brassShade(9, 15, 4), 'brass');

  // Vertical backrest spindles
  for (const sx of [4, 5, 6, 7]) {
    if (sx === 5 || sx === 7) continue;
    for (let y = 7; y <= 14; y++) {
      g.set(sx, y, 3, oakShade(sx, y, 3), 'timber');
    }
  }
  for (let y = 7; y <= 14; y++) {
    g.set(7, y, 3, oakShade(7, y, 3), 'timber');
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
      const sc = (mk === 'brass' ? 7 : mk === 'fabric' ? 5 : 1) + oy;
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
