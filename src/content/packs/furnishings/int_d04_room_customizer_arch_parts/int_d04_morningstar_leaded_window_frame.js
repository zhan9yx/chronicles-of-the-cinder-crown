import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_morningstar_leaded_window_frame';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '晨星铅条菱格内凹窗框';
export const displayNameEn = 'Morningstar Leaded Diamond Recessed Window';

const MATERIAL_KEYS = Object.freeze(['iron', 'glass', 'timber', 'ashlar']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['parlor', 'tavern', 'manor_hall']),
  cultures: Object.freeze(['morningstar']),
  wealthTiers: Object.freeze([2, 3]),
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
  // 22W x 24H x 6D @ 0.0625m = 1.375m x 1.5m x 0.375m
  const W = 22, H = 24, D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Sculpted under-sill corbel brackets grounded at y=0..1
  for (const cx of [3, 4, 17, 18]) {
    for (let z = 0; z <= 4; z++) g.set(cx, 1, z, tint(0x8e877c, noise(cx, 1, z, 6), 0, 0), 'ashlar');
    for (let z = 0; z <= 3; z++) g.set(cx, 0, z, tint(0x7c766c, noise(cx, 0, z, 6), 0, 0), 'ashlar');
  }
  // Projecting molded interior +Z windowsill (y=2..3, z=0..5)
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const n = noise(x, 2, z, 6);
      g.set(x, 2, z, tint(z === 5 ? 0xa39a8e : 0x928a7f, n, n * 0.9, n * 0.8), 'ashlar');
      if (z <= 4) g.set(x, 3, z, tint(0x9d9488, n, n * 0.9, n * 0.8), 'ashlar');
    }
  }

  // Deep recessed outer ashlar stone reveal (y=4..23, z=0..3) + oak inner casing (z=1..4)
  for (let y = 4; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const isOuter = x <= 1 || x >= W - 2 || y >= H - 2;
      const isInner = (x === 2 || x === W - 3 || y === H - 3) && y < H - 2 && x >= 2 && x <= W - 3;
      const n = noise(x, y, 2, 7);
      if (isOuter) {
        const block = ((y >> 2) + (x >> 2)) & 1 ? 5 : -5;
        for (let z = 0; z <= 3; z++) g.set(x, y, z, tint(0x8f887d, n + block, n + block, n + block * 0.8), 'ashlar');
        if (y === H - 1) g.set(x, y, 4, tint(0x9c9487, n, n, n), 'ashlar'); // lintel drip lip
      } else if (isInner) {
        for (let z = 1; z <= 4; z++) g.set(x, y, z, tint(0x634128, n, n * 0.7, n * 0.4), 'timber');
      }
    }
  }

  // Recessed diamond leaded glass panes (x=3..18, y=4..20, z=1) + raised 3D mullions/transom (z=2)
  for (let y = 4; y <= 20; y++) {
    for (let x = 3; x <= 18; x++) {
      const isMullion = x === 10 || x === 11;
      const isTransom = y === 12 || y === 13;
      const isDiamond = ((x + y) % 5 === 0) || (((x - y) + 40) % 5 === 0);
      if (isMullion || isTransom) {
        g.set(x, y, 1, tint(0x52341e, noise(x, y, 1, 5), 0, 0), 'timber');
        g.set(x, y, 2, tint(0x69452a, noise(x, y, 2, 5), 0, 0), 'timber');
      } else if (isDiamond) {
        g.set(x, y, 1, tint(0x3a3e44, 0, 0, 0), 'iron'); // leaded came strip
        g.set(x, y, 2, tint(0x454a52, 0, 0, 0), 'iron');
      } else {
        g.set(x, y, 1, tint(0x9ec4cf, noise(x, y, 1, 10), 4, 8), 'glass');
      }
    }
  }

  // Iron casement latch & central handle on +Z side of mullion
  g.set(10, 10, 3, 0x35393e, 'iron');
  g.set(11, 10, 3, 0x35393e, 'iron');
  g.set(10, 9, 3, 0x454a52, 'iron');
  g.set(10, 11, 3, 0x454a52, 'iron');

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { iron: 4, glass: 3, timber: 2, ashlar: 1 };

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
        const mk = src.materialKeys[((val >>> 24) & 0xff) - 1] || 'ashlar';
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
