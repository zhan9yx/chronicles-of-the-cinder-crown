/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/int_d03_velvet_button_tufted_ottoman.js
 * INT-D03 Slice W4: Velvet Button-Tufted Footstool Ottoman.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_velvet_button_tufted_ottoman';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '丝绒拉扣脚凳圆墩';
export const displayNameEn = 'Velvet Button-Tufted Footstool Ottoman';

const MATERIAL_KEYS = Object.freeze(['timber', 'fabric', 'silk', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0.15,
  roomTypes: Object.freeze(['parlor', 'bedroom', 'manor_hall']),
  cultures: Object.freeze(['morningstar']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'seat',
  'interior',
  'seating_furniture',
  'kingdom_morningstar',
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

function plumShade(x, y, z, dimple) {
  const n = Math.sin(x * 1.4 + y * 1.2 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x3a142d, 0x7c3162, clamp(0.24 + n * 0.5 + (dimple ? -0.22 : 0.14), 0, 1));
}

function goldSilkShade(x, y, z) {
  const s = Math.sin(x * 2.0 + y * 1.8 + z * 1.6) * 0.5 + 0.5;
  return mixHex(0xa37c24, 0xebc65f, clamp(0.32 + s * 0.58, 0, 1));
}

function walnutShade(x, y, z) {
  const n = Math.sin(x * 1.1 + y * 1.9 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0x28170e, 0x52311d, clamp(0.25 + n * 0.65, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 2.1 + y * 1.8 + z * 1.6) * 0.5 + 0.5;
  return mixHex(0x947024, 0xebc65f, clamp(0.32 + s * 0.6, 0, 1));
}

function buildGrid() {
  const W = 11; // 0.6875m
  const H = 7;  // 0.4375m
  const D = 11; // 0.6875m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 5;
  const cz = 5;

  // 4 carved timber feet with brass ferrules (y=0..1)
  for (const fx of [2, 8]) {
    for (const fz of [2, 8]) {
      g.set(fx, 0, fz, brassShade(fx, 0, fz), 'brass');
      g.set(fx, 1, fz, walnutShade(fx, 1, fz), 'timber');
    }
  }

  // Round/octagonal timber base ring (y=2)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      if (Math.hypot(x - cx, z - cz) <= 4.7) {
        g.set(x, 2, z, walnutShade(x, 2, z), 'timber');
      }
    }
  }

  // Royal plum velvet cushion body (y=3..5) with gold silk corded piping skirt
  for (let y = 3; y <= 5; y++) {
    const r = y === 5 ? 4.3 : 5.0;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r) continue;
        const isPiping = y === 3 && d >= r - 1.1;
        g.set(x, y, z, isPiping ? goldSilkShade(x, y, z) : plumShade(x, y, z, false), isPiping ? 'silk' : 'fabric');
      }
    }
  }

  // Crowned cushion top (y=6) with recessed button-tuft dimple & brass center button
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 3.15) {
        const isTuft = (x === cx && z === cz);
        const isSideDimple = Math.abs(x - cx) === 2 && z === cz || Math.abs(z - cz) === 2 && x === cx;
        g.set(x, 6, z, isTuft ? brassShade(x, 6, z) : plumShade(x, 6, z, isSideDimple), isTuft ? 'brass' : 'fabric');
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
      const sc = (mk === 'brass' ? 9 : mk === 'silk' ? 7 : mk === 'timber' ? 5 : 1) + oy;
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
