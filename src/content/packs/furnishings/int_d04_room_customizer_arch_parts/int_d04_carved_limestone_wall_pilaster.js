/**
 * @file src/content/packs/furnishings/int_d04_room_customizer_arch_parts/int_d04_carved_limestone_wall_pilaster.js
 * INT-D04 Slice W4: Carved Limestone Interior Wall Pilaster.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_carved_limestone_wall_pilaster';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '石灰岩柱头室内壁柱';
export const displayNameEn = 'Carved Limestone Interior Wall Pilaster';

const MATERIAL_KEYS = Object.freeze(['ashlar', 'stone', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['manor_hall', 'chapel', 'guild_hall']),
  cultures: Object.freeze(['morningstar', 'ironvein']),
  wealthTiers: Object.freeze([3]),
  roomCustomizerKind: 'pillar',
  surfaceSlots: Object.freeze(['wall_column']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'room_customizer',
  'pilaster',
  'morningstar',
  'ironvein',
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
  packId: 'pack_furnishings_int_d04_room_customizer_arch_parts',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
  subFamily: 'pilaster',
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

function ashlarShade(x, y, z) {
  const n = Math.sin(x * 1.0 + y * 0.55 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0xa8a196, 0xddd7c9, clamp(0.28 + n * 0.62, 0, 1));
}

function stoneShade(x, y, z) {
  const n = Math.sin(x * 1.4 + y * 1.2 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x827d74, 0xbdb7ab, clamp(0.25 + n * 0.65, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 2.1 + y * 1.8 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x9a7526, 0xefd06d, clamp(0.32 + s * 0.58, 0, 1));
}

function fillBox(g, x0, x1, y0, y1, z0, z1, shadeFn, mat) {
  for (let y = y0; y <= y1; y++) {
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
          g.set(x, y, z, shadeFn(x, y, z), mat);
        }
      }
    }
  }
}

function buildGrid() {
  const W = 11; // 0.6875m
  const H = 44; // 2.75m
  const D = 6;  // 0.375m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Molded classical plinth base (y=0..6)
  fillBox(g, 0, 10, 0, 2, 0, 5, stoneShade, 'stone');
  fillBox(g, 1, 9, 3, 4, 0, 4, ashlarShade, 'ashlar');
  fillBox(g, 2, 8, 5, 5, 0, 4, stoneShade, 'stone');
  fillBox(g, 2, 8, 6, 6, 0, 3, ashlarShade, 'ashlar');

  // 3D fluted limestone shaft (y=7..35)
  fillBox(g, 2, 8, 7, 35, 0, 2, ashlarShade, 'ashlar');
  for (const rx of [2, 4, 6, 8]) {
    fillBox(g, rx, rx, 7, 35, 3, 3, ashlarShade, 'ashlar');
  }
  // Subtle masonry course joint accents
  for (const jy of [14, 21, 28]) {
    fillBox(g, 2, 8, jy, jy, 0, 2, stoneShade, 'stone');
  }

  // Brass collar accent & astragal molding (y=36..37)
  fillBox(g, 1, 9, 36, 36, 0, 4, brassShade, 'brass');
  fillBox(g, 2, 8, 37, 37, 0, 3, stoneShade, 'stone');

  // Scrolled volute/acanthus capital with stepped abacus crest (y=38..43)
  fillBox(g, 1, 9, 38, 39, 0, 4, ashlarShade, 'ashlar');
  // Twin side volute scrolls protruding in X and +Z
  fillBox(g, 0, 1, 40, 41, 0, 5, ashlarShade, 'ashlar');
  fillBox(g, 9, 10, 40, 41, 0, 5, ashlarShade, 'ashlar');
  fillBox(g, 2, 8, 40, 41, 0, 4, ashlarShade, 'ashlar');
  // Central brass rosette / acanthus crest
  fillBox(g, 4, 6, 40, 41, 4, 5, brassShade, 'brass');
  // Stepped abacus crest (y=42..43, tapered so top isn't flat)
  fillBox(g, 0, 10, 42, 42, 0, 5, stoneShade, 'stone');
  fillBox(g, 2, 8, 43, 43, 0, 4, ashlarShade, 'ashlar');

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
      const sc = (mk === 'brass' ? 8 : mk === 'stone' ? 5 : 2) + oy;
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
