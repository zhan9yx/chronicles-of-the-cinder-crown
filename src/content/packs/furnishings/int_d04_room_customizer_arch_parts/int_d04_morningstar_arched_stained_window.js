import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_morningstar_arched_stained_window';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '晨星尖拱彩绘玻璃内窗';
export const displayNameEn = 'Morningstar Arched Stained-Glass Window';

const MATERIAL_KEYS = Object.freeze(['iron', 'glass', 'stone', 'ashlar']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['chapel', 'manor_hall', 'library']),
  cultures: Object.freeze(['morningstar']),
  wealthTiers: Object.freeze([3]),
  roomCustomizerKind: 'window',
  surfaceSlots: Object.freeze(['windowsill']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer', 'window', 'morningstar', 'wall',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({ mounts: Object.freeze(['wall']), tags: worldTags }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID, itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d04_room_customizer_arch_parts',
  name: displayNameZh, nameEn: displayNameEn, displayNameZh, displayNameEn,
  category: CATEGORY, worldRole: 'decoration',
  voxelPitchM: VOXEL_SIZE, voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS, interiorPlacement, worldTags,
  dryShell: true, dryShellOnly: true,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) | 0;
  return (Math.imul(n, 1274126177) ^ (Math.imul(n, 1274126177) >>> 16)) >>> 0;
}
function tint(hex, dr, dg, db) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + Math.round(dr)));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + Math.round(dg)));
  const b = Math.max(0, Math.min(255, (hex & 255) + Math.round(db)));
  return (r << 16) | (g << 8) | b;
}
function noise(x, y, z, amp = 7) {
  return ((hash3(x, y, z) & 0xff) / 255 - 0.5) * 2 * amp;
}

function buildGrid() {
  // 20W x 28H x 6D @ 0.0625m = 1.25m x 1.75m x 0.375m
  const W = 20, H = 28, D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 9.5;
  // Stepped stone sill & corbel apron grounded at y=0..2
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      g.set(x, 2, z, tint(0x9a9285, noise(x, 2, z, 6), 0, 0), 'ashlar');
      if (z <= 4) g.set(x, 1, z, tint(0x827b71, noise(x, 1, z, 6), 0, 0), 'stone');
    }
  }
  for (const x of [2, 3, 16, 17]) {
    for (let z = 0; z <= 3; z++) g.set(x, 0, z, tint(0x756f66, noise(x, 0, z, 5), 0, 0), 'stone');
  }

  // Gothic pointed arch outline function: half-width shrinks smoothly above y=16
  const innerHalf = (y) => {
    if (y <= 15) return 7.2;
    const t = (y - 15) / 10.5;
    if (t >= 1) return -1;
    return 7.2 * Math.sqrt(Math.max(0, 1 - t * t));
  };

  for (let y = 3; y < H; y++) {
    const ih = innerHalf(y);
    for (let x = 0; x < W; x++) {
      const dx = Math.abs(x - cx);
      const n = noise(x, y, 2, 7);
      const inOuterArch = y <= 15 ? true : dx <= innerHalf(y) + 2.6;
      if (!inOuterArch) continue;

      if (ih < 0 || dx > ih) {
        // Gothic ashlar/stone arch reveal (z=0..4)
        const isTrim = ih >= 0 && dx <= ih + 1.1;
        for (let z = 0; z <= (isTrim ? 4 : 3); z++) {
          const mat = isTrim ? 'ashlar' : 'stone';
          const base = isTrim ? 0xa39b8e : 0x7c766d;
          g.set(x, y, z, tint(base, n, n * 0.9, n * 0.8), mat);
        }
        // Keystone accent at apex
        if (y === 26 && dx <= 1.0) g.set(x, y, 5, tint(0xb0a798, 0, 0, 0), 'ashlar');
      } else {
        // Inside stained glass opening (z=1 glass, z=2 tracery ribs / iron saddle bars)
        const isMullion = (x === 9 || x === 10) && y <= 19;
        const isRose = Math.hypot(x - cx, y - 20.5) >= 2.2 && Math.hypot(x - cx, y - 20.5) <= 3.1;
        const isSaddle = y === 8 || y === 14;
        if (isMullion || isRose) {
          g.set(x, y, 1, tint(0x8c857a, n, 0, 0), 'ashlar');
          g.set(x, y, 2, tint(0xa39b8e, n, 0, 0), 'ashlar');
        } else if (isSaddle) {
          g.set(x, y, 1, 0x35393e, 'iron');
          g.set(x, y, 2, 0x454a52, 'iron');
        } else {
          // Multi-hue stained glass: rose amber/crimson center + cobalt/emerald lancets
          const dr = Math.hypot(x - cx, y - 20.5);
          let col;
          if (dr < 2.2) col = ((x + y) & 1) ? 0xe6b54c : 0xc93b3b;
          else if (y > 16) col = 0x3d6ec4;
          else if (dx < 3.5) col = (y > 9 ? 0xd9a848 : 0xb83838);
          else col = (y > 11 ? 0x3c8f68 : 0x3b6cb8);
          g.set(x, y, 1, tint(col, n, n * 0.8, n * 0.6), 'glass');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { iron: 4, glass: 3, ashlar: 2, stone: 1 };

function downsampleLod1(src, pitch) {
  const nx = Math.max(1, Math.ceil(src.dimX / 2));
  const ny = Math.max(1, Math.ceil(src.dimY / 2));
  const nz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, pitch);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(src.materialKeys.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
    let bestRgb = 0, bestKey = null, bestPrio = -1;
    for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
        const val = src.cells[sx + sy * src._strideY + sz * src._strideZ];
        if (!val) continue;
        const mk = src.materialKeys[((val >>> 24) & 0xff) - 1] || 'stone';
        const p = MAT_PRIORITY[mk] || 0;
        if (p > bestPrio) { bestPrio = p; bestKey = mk; bestRgb = val & 0xffffff; }
      }
    }
    if (bestKey) dst.set(x, y, z, bestRgb, bestKey);
  }
  dst.pruneFloatingVoxels();
  return dst;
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
    category: CATEGORY, voxelSizeMeters: g.voxelSizeMeters, materialKeys: MATERIAL_KEYS, atomicSpec, furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta };
}
export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }
export const entry = Object.freeze({ ...furnishingMeta, atomicSpec, furnishingMeta, build, buildVisual, createInstance });
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
