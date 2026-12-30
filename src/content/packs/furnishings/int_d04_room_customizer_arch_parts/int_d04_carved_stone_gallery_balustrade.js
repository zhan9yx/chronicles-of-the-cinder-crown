/**
 * @file src/content/packs/furnishings/int_d04_room_customizer_arch_parts/int_d04_carved_stone_gallery_balustrade.js
 * INT-D04 Slice W4: Carved Stone Gallery Balustrade.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_carved_stone_gallery_balustrade';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '石雕瓶柱回廊栏杆';
export const displayNameEn = 'Carved Stone Gallery Balustrade';

const MATERIAL_KEYS = Object.freeze(['ashlar', 'stone', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['manor_hall', 'chapel', 'library']),
  cultures: Object.freeze(['morningstar']),
  wealthTiers: Object.freeze([3]),
  roomCustomizerKind: 'railing',
  surfaceSlots: Object.freeze(['loft_edge', 'floor_edge']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'room_customizer',
  'balustrade',
  'morningstar',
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
  packId: 'pack_furnishings_int_d04_room_customizer_arch_parts',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
  subFamily: 'balustrade',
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
  const n = Math.sin(x * 0.9 + y * 1.4 + z * 1.1) * 0.5 + 0.5;
  return mixHex(0x9a958b, 0xd4cfc3, clamp(0.28 + n * 0.62, 0, 1));
}

function stoneShade(x, y, z) {
  const n = Math.sin(x * 1.5 + y * 1.7 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0x7c7870, 0xb8b2a6, clamp(0.25 + n * 0.65, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 2.1 + y * 1.8 + z * 1.6) * 0.5 + 0.5;
  return mixHex(0x9a7426, 0xefd06c, clamp(0.32 + s * 0.58, 0, 1));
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
  const W = 32; // 2.0m
  const H = 17; // 1.0625m
  const D = 6;  // 0.375m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Grounded stepped bottom shoe-rail (y=0..1)
  fillBox(g, 0, W - 1, 0, 0, 0, 5, stoneShade, 'stone');
  fillBox(g, 0, W - 1, 1, 1, 1, 4, ashlarShade, 'ashlar');

  // Twin carved ashlar end piers with stepped plinths, recessed brass rosettes & molded urn finials
  for (const px of [0, 26]) {
    // Stepped plinth (y=0..2)
    fillBox(g, px, px + 5, 0, 1, 0, 5, stoneShade, 'stone');
    fillBox(g, px, px + 5, 2, 2, 0, 5, ashlarShade, 'ashlar');
    // Pier shaft (y=3..11)
    fillBox(g, px + 1, px + 4, 3, 11, 1, 4, ashlarShade, 'ashlar');
    // Corner relief pilasters on pier
    for (const cx of [px + 1, px + 4]) {
      for (const cz of [1, 4]) {
        fillBox(g, cx, cx, 3, 11, cz, cz, stoneShade, 'stone');
      }
    }
    // Recessed brass rosette inlay on BOTH +Z and -Z faces (y=7)
    fillBox(g, px + 2, px + 3, 6, 8, 5, 5, brassShade, 'brass');
    fillBox(g, px + 2, px + 3, 6, 8, 0, 0, brassShade, 'brass');
    g.set(px + 2, 7, 4, brassShade(px + 2, 7, 4), 'brass');
    g.set(px + 3, 7, 4, brassShade(px + 3, 7, 4), 'brass');
    g.set(px + 2, 7, 1, brassShade(px + 2, 7, 1), 'brass');
    g.set(px + 3, 7, 1, brassShade(px + 3, 7, 1), 'brass');
    // Cornice cap (y=12..13)
    fillBox(g, px, px + 5, 12, 12, 0, 5, stoneShade, 'stone');
    fillBox(g, px, px + 5, 13, 13, 0, 5, ashlarShade, 'ashlar');
    // Molded urn finial (y=14..16, tapered, NOT flat)
    fillBox(g, px + 2, px + 3, 14, 14, 2, 3, stoneShade, 'stone');
    fillBox(g, px + 1, px + 4, 15, 15, 1, 4, ashlarShade, 'ashlar');
    fillBox(g, px + 2, px + 3, 16, 16, 2, 3, brassShade, 'brass');
  }

  // Classical vase/urn-turned stone balusters (4 evenly spaced with open air gaps between!)
  const xs = [8, 13, 18, 23];
  for (const bx of xs) {
    // Square base block (y=2)
    fillBox(g, bx - 1, bx + 1, 2, 2, 2, 3, stoneShade, 'stone');
    // Lower waist (y=3)
    fillBox(g, bx, bx, 3, 3, 2, 3, ashlarShade, 'ashlar');
    // Vase belly bulge (y=4..6)
    fillBox(g, bx - 1, bx + 1, 4, 6, 1, 4, ashlarShade, 'ashlar');
    // Brass rosette inlay collar around belly (y=5)
    g.set(bx, 5, 4, brassShade(bx, 5, 4), 'brass');
    g.set(bx, 5, 1, brassShade(bx, 5, 1), 'brass');
    // Neck taper (y=7..9)
    fillBox(g, bx, bx, 7, 9, 2, 3, stoneShade, 'stone');
    // Upper ring bulge (y=10)
    fillBox(g, bx - 1, bx + 1, 10, 10, 2, 3, ashlarShade, 'ashlar');
    // Top abacus (y=11)
    fillBox(g, bx - 1, bx + 1, 11, 11, 1, 4, stoneShade, 'stone');
  }

  // Profiled stone coping handrail (y=12..13, beveled top crest at y=14)
  fillBox(g, 5, 26, 12, 12, 1, 4, stoneShade, 'stone');
  fillBox(g, 5, 26, 13, 13, 0, 5, ashlarShade, 'ashlar');
  fillBox(g, 6, 25, 14, 14, 1, 4, stoneShade, 'stone');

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
      const sc = (mk === 'brass' ? 8 : mk === 'stone' ? 4 : 2) + oy;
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
