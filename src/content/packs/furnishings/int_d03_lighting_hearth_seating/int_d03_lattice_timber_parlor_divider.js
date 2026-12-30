/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/int_d03_lattice_timber_parlor_divider.js
 * INT-D03 Slice W4: Lattice Timber Parlor Room Divider.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_lattice_timber_parlor_divider';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '木格栅客厅隔断屏风';
export const displayNameEn = 'Lattice Timber Parlor Room Divider';

const MATERIAL_KEYS = Object.freeze(['timber', 'brass', 'fabric']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0.15,
  roomTypes: Object.freeze(['tavern', 'parlor', 'shop']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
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
  worldRole: 'decoration',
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
  return mixHex(0x472d18, 0x8a5c35, clamp(0.24 + n * 0.66, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 2.0 + y * 1.9 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x947024, 0xebc65f, clamp(0.32 + s * 0.6, 0, 1));
}

function fabricShade(x, y, z) {
  const n = Math.sin(x * 1.5 + y * 1.4 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0x7c6f5a, 0xb8a88d, clamp(0.28 + n * 0.58, 0, 1));
}

function buildGrid() {
  const W = 24; // 1.50m
  const H = 29; // 1.8125m
  const D = 6;  // 0.375m (perpendicular stabilizer trestle feet giving 6v Z depth)
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Perpendicular stabilizer trestle feet grounded at y=0 (6v Z depth)
  for (const fx of [1, 2, 11, 12, W - 3, W - 2]) {
    for (let z = 0; z < D; z++) {
      g.set(fx, 0, z, oakShade(fx, 0, z), 'timber');
      if (z >= 1 && z <= 4) g.set(fx, 1, z, oakShade(fx, 1, z), 'timber');
    }
    // Brass corner bracket caps on feet
    g.set(fx, 1, 0, brassShade(fx, 1, 0), 'brass');
    g.set(fx, 1, D - 1, brassShade(fx, 1, D - 1), 'brass');
  }

  // Main divider frame & uprights (z = 2..3)
  for (let x = 0; x < W; x++) {
    const isPost = x === 0 || x === 1 || x === 11 || x === 12 || x === W - 2 || x === W - 1;
    for (let y = 1; y <= 28; y++) {
      const isRail = y === 1 || y === 2 || y === 10 || y === 11 || y === 27 || y === 28;
      if (isPost || isRail) {
        const isBracket = isPost && (y === 10 || y === 27);
        g.set(x, y, 2, isBracket ? brassShade(x, y, 2) : oakShade(x, y, 2), isBracket ? 'brass' : 'timber');
        g.set(x, y, 3, isBracket ? brassShade(x, y, 3) : oakShade(x, y, 3), isBracket ? 'brass' : 'timber');
      } else if (y < 10) {
        // Solid wainscoted timber dado panel with woven fabric inset
        const isInset = y >= 4 && y <= 8 && ((x >= 3 && x <= 9) || (x >= 14 && x <= 20));
        if (isInset) {
          g.set(x, y, 2, fabricShade(x, y, 2), 'fabric');
          g.set(x, y, 3, fabricShade(x, y, 3), 'fabric');
        } else {
          g.set(x, y, 2, oakShade(x, y, 2), 'timber');
          g.set(x, y, 3, oakShade(x, y, 3), 'timber');
        }
      } else {
        // Openwork criss-cross wooden lattice grille above (y = 12..26)
        const isGrid = (x % 3 === 0) || (y % 4 === 0);
        if (isGrid) {
          g.set(x, y, 2, oakShade(x, y, 2), 'timber');
          if ((x % 3 === 0) && (y % 4 === 0)) {
            g.set(x, y, 3, brassShade(x, y, 3), 'brass');
          } else {
            g.set(x, y, 3, oakShade(x, y, 3), 'timber');
          }
        }
      }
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
    worldRole: 'decoration',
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
