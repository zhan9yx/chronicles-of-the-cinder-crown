import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_greyharbor_shuttered_casement_window';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '灰港百叶木栓平开内窗';
export const displayNameEn = 'Greyharbor Shuttered Casement Window';

const MATERIAL_KEYS = Object.freeze(['brass', 'iron', 'glass', 'timber']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['harbor_inn', 'cottage', 'shop']),
  cultures: Object.freeze(['freeport']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: 'window',
  surfaceSlots: Object.freeze(['windowsill']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer', 'window', 'freeport', 'wall',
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

  // Grounded sill apron + corbels (y=0..2)
  for (const x of [4, 5, 16, 17]) {
    for (let z = 0; z <= 3; z++) g.set(x, 0, z, tint(0x4c3422, noise(x, 0, z, 5), 0, 0), 'timber');
  }
  for (let x = 2; x <= W - 3; x++) {
    for (let z = 0; z < D; z++) {
      g.set(x, 1, z, tint(0x5c3f28, noise(x, 1, z, 6), 0, 0), 'timber');
      if (z <= 4) g.set(x, 2, z, tint(0x6b4a30, noise(x, 2, z, 6), 0, 0), 'timber');
    }
  }

  // Timber window frame surround (x=3..18, y=3..22, z=0..3)
  for (let y = 3; y <= 22; y++) {
    for (let x = 3; x <= 18; x++) {
      const isFrame = x <= 4 || x >= 17 || y >= 21;
      if (isFrame) {
        for (let z = 0; z <= 3; z++) g.set(x, y, z, tint(0x593d27, noise(x, y, z, 6), 0, 0), 'timber');
        if (y === 22) g.set(x, y, 4, tint(0x6a492f, 0, 0, 0), 'timber');
      }
    }
  }

  // Recessed maritime casement glass panes (x=5..16, y=3..20, z=1) + central mullions (z=2)
  for (let y = 3; y <= 20; y++) {
    for (let x = 5; x <= 16; x++) {
      const isMullion = x === 10 || x === 11 || y === 12;
      if (isMullion) {
        g.set(x, y, 1, 0x4c3422, 'timber');
        g.set(x, y, 2, 0x63442c, 'timber');
      } else {
        g.set(x, y, 1, tint(0x7eb8c4, noise(x, y, 1, 9), 4, 8), 'glass');
      }
    }
  }

  // Twin angled 3D louvered timber side shutters stepping forward in +Z (slate-blue painted harbor wood)
  for (const side of [-1, 1]) {
    for (let y = 3; y <= 21; y++) {
      for (let i = 0; i <= 3; i++) {
        const x = side < 0 ? 4 - i : 17 + i;
        if (x < 0 || x >= W) continue;
        const zBase = 3 + Math.min(2, Math.floor(i * 0.7));
        const isRail = y <= 4 || y >= 20 || y === 12 || i === 0 || i === 3;
        const isLouver = !isRail && (y % 2 === 0);
        const col = isRail ? 0x385463 : (isLouver ? 0x496d7f : 0x2d4450);
        g.set(x, y, zBase, tint(col, noise(x, y, zBase, 6), 0, 0), 'timber');
        if (zBase > 3) g.set(x, y, zBase - 1, tint(0x2c424e, 0, 0, 0), 'timber');
      }
    }
    // Iron pintle hinges linking shutters to window jambs
    const hx = side < 0 ? 4 : 17;
    for (const hy of [6, 18]) {
      g.set(hx, hy, 4, 0x363a40, 'iron');
      g.set(hx + side, hy, 4, 0x454a52, 'iron');
    }
  }

  // Brass casement latch & keeper
  g.set(10, 11, 3, 0xd4a44a, 'brass');
  g.set(11, 11, 3, 0xe0b55a, 'brass');
  g.set(10, 10, 3, 0xc9963e, 'brass');

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { brass: 4, iron: 3, glass: 2, timber: 1 };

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
        const mk = src.materialKeys[((val >>> 24) & 0xff) - 1] || 'timber';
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
