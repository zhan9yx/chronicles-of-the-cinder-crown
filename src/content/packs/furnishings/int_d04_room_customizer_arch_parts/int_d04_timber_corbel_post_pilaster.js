/**
 * @file src/content/packs/furnishings/int_d04_room_customizer_arch_parts/int_d04_timber_corbel_post_pilaster.js
 * INT-D04 Slice W4: Timber Corbel-Bracket Interior Post.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_timber_corbel_post_pilaster';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '牛腿木撑酒馆室内立柱';
export const displayNameEn = 'Timber Corbel-Bracket Interior Post';

const MATERIAL_KEYS = Object.freeze(['timber', 'stone', 'iron']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['tavern', 'cottage', 'lodge']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: 'pillar',
  surfaceSlots: Object.freeze(['wall_column']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'room_customizer',
  'pillar',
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
  packId: 'pack_furnishings_int_d04_room_customizer_arch_parts',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
  subFamily: 'pillar',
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

function timberShade(x, y, z) {
  const n = Math.sin(x * 1.1 + y * 0.55 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0x412a16, 0x805430, clamp(0.22 + n * 0.68, 0, 1));
}

function stoneShade(x, y, z) {
  const n = Math.sin(x * 1.4 + y * 1.5 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x6e6a64, 0xa8a298, clamp(0.26 + n * 0.62, 0, 1));
}

function ironShade(x, y, z) {
  const s = Math.sin(x * 2.0 + y * 2.2 + z * 1.6) * 0.5 + 0.5;
  return mixHex(0x2a2d32, 0x5c626a, clamp(0.26 + s * 0.6, 0, 1));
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
  const W = 13; // 0.8125m
  const H = 44; // 2.75m
  const D = 11; // 0.6875m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 6; // center X
  const cz = 5; // center Z

  // Chamfered stone plinth shoe at y=0..4 (8x8 base stepping inward)
  fillBox(g, cx - 3, cx + 3, 0, 2, cz - 3, cz + 3, stoneShade, 'stone');
  for (let z = cz - 3; z <= cz + 3; z++) {
    for (let x = cx - 3; x <= cx + 3; x++) {
      if ((x === cx - 3 || x === cx + 3) && (z === cz - 3 || z === cz + 3)) continue;
      g.set(x, 3, z, stoneShade(x, 3, z), 'stone');
    }
  }
  fillBox(g, cx - 2, cx + 2, 4, 4, cz - 2, cz + 2, stoneShade, 'stone');

  // Heavy chamfered timber shaft (y=5..40)
  for (let y = 5; y <= 40; y++) {
    const chamfer = y >= 7 && y <= 34 && y !== 19 && y !== 20;
    for (let z = cz - 2; z <= cz + 2; z++) {
      for (let x = cx - 2; x <= cx + 2; x++) {
        if (chamfer && (x === cx - 2 || x === cx + 2) && (z === cz - 2 || z === cz + 2)) continue;
        g.set(x, y, z, timberShade(x, y, z), 'timber');
      }
    }
  }

  // Iron strap brackets at base (y=5..6), mid-height (y=19..20), and collar (y=34..35)
  for (const by of [5, 19, 34]) {
    fillBox(g, cx - 2, cx + 2, by, by + 1, cz - 2, cz + 2, ironShade, 'iron');
    // Protruding iron bolt heads on all 4 cardinal sides
    g.set(cx, by, cz + 3, ironShade(cx, by, cz + 3), 'iron');
    g.set(cx, by, cz - 3, ironShade(cx, by, cz - 3), 'iron');
    g.set(cx + 3, by, cz, ironShade(cx + 3, by, cz), 'iron');
    g.set(cx - 3, by, cz, ironShade(cx - 3, by, cz), 'iron');
  }

  // Dramatic 3D projecting curved timber corbel knee-braces at top (y=32..42)
  // Left & Right X knee braces (extending to x=0 and x=12)
  for (let s = 1; s <= 4; s++) {
    const y = 34 + s;
    const thickness = s >= 3 ? 2 : 1;
    fillBox(g, cx - 2 - s, cx - 2 - s, y, Math.min(41, y + thickness), cz - 1, cz + 1, timberShade, 'timber');
    fillBox(g, cx + 2 + s, cx + 2 + s, y, Math.min(41, y + thickness), cz - 1, cz + 1, timberShade, 'timber');
    // Bridge horizontally back to shaft for strict 6-connectivity
    fillBox(g, cx - 2 - s, cx - 2, Math.min(41, y + thickness), Math.min(41, y + thickness), cz - 1, cz + 1, timberShade, 'timber');
    fillBox(g, cx + 2, cx + 2 + s, Math.min(41, y + thickness), Math.min(41, y + thickness), cz - 1, cz + 1, timberShade, 'timber');
  }
  // Front & Back Z knee braces (extending to z=0 and z=10)
  for (let s = 1; s <= 3; s++) {
    const y = 35 + s;
    const yTop = Math.min(41, y + 1);
    fillBox(g, cx - 1, cx + 1, y, yTop, cz - 2 - s, cz - 2 - s, timberShade, 'timber');
    fillBox(g, cx - 1, cx + 1, y, yTop, cz + 2 + s, cz + 2 + s, timberShade, 'timber');
    fillBox(g, cx - 1, cx + 1, yTop, yTop, cz - 2 - s, cz - 2, timberShade, 'timber');
    fillBox(g, cx - 1, cx + 1, yTop, yTop, cz + 2, cz + 2 + s, timberShade, 'timber');
  }

  // Iron tie straps on upper knee-brace beam (y=41)
  fillBox(g, cx - 5, cx + 5, 41, 41, cz - 2, cz + 2, timberShade, 'timber');
  fillBox(g, cx - 3, cx + 3, 41, 41, cz - 4, cz + 4, timberShade, 'timber');
  fillBox(g, cx - 2, cx + 2, 41, 41, cz - 2, cz + 2, ironShade, 'iron');

  // Stepped capital saddle block at y=42..43 (sculpted, not flat slab)
  fillBox(g, cx - 4, cx + 4, 42, 42, cz - 3, cz + 3, timberShade, 'timber');
  fillBox(g, cx - 2, cx + 2, 43, 43, cz - 2, cz + 2, stoneShade, 'stone');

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
      const sc = (mk === 'iron' ? 8 : mk === 'stone' ? 5 : 2) + oy;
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
