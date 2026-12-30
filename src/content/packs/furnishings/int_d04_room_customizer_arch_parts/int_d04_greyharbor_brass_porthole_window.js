import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_greyharbor_brass_porthole_window';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '灰港黄铜圆舷窗内框';
export const displayNameEn = 'Greyharbor Brass Porthole Interior Window';

const MATERIAL_KEYS = Object.freeze(['glass', 'brass', 'timber', 'stone']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['captain_cabin', 'harbor_inn', 'tavern']),
  cultures: Object.freeze(['freeport']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'window',
  surfaceSlots: Object.freeze(['windowsill', 'wall_opening']),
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
function noise(x, y, z, amp = 6) {
  return ((hash3(x, y, z) & 0xff) / 255 - 0.5) * 2 * amp;
}

function buildGrid() {
  // 18W x 18H x 5D @ 0.0625m = 1.125m x 1.125m x 0.3125m
  const W = 18, H = 18, D = 5;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 8.5, cy = 9.5;

  // Sculpted timber & stone wall-bracket sill grounded at y=0..2
  for (let x = 3; x <= 14; x++) {
    for (let z = 0; z <= 3; z++) g.set(x, 1, z, tint(0x5b3e26, noise(x, 1, z, 6), 0, 0), 'timber');
    if (x >= 5 && x <= 12) for (let z = 0; z <= 2; z++) g.set(x, 0, z, tint(0x746e66, noise(x, 0, z, 5), 0, 0), 'stone');
  }
  // Short cradle struts connecting sill up into porthole bottom ring
  for (let x = 6; x <= 11; x++) for (let z = 0; z <= 2; z++) g.set(x, 2, z, tint(0x543822, 0, 0, 0), 'timber');

  // True circular stepped heavy brass bulkhead porthole ring (R=5.2..8.2)
  for (let y = 1; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - cx, y - cy);
      const n = noise(x, y, 2, 6);
      if (d >= 5.2 && d <= 8.2) {
        g.set(x, y, 0, tint(0x9e7428, n, 0, -2), 'brass');
        g.set(x, y, 1, tint(0xb88934, n, 0, -2), 'brass');
        g.set(x, y, 2, tint(0xc99a3e, n, 0, -2), 'brass');
        if (d >= 5.8 && d <= 7.5) g.set(x, y, 3, tint(0xdcb052, n, 0, -2), 'brass');
      } else if (d < 5.2) {
        // Thick beveled glass bullseye lens (recessed at z=1, slight convex bulge at center z=2)
        g.set(x, y, 1, tint(0x63a6b8, noise(x, y, 1, 9), 4, 8), 'glass');
        if (d < 3.4) g.set(x, y, 2, tint(0x88c9d6, noise(x, y, 2, 8), 4, 8), 'glass');
      }
    }
  }

  // 8 dog-bolt brass wingnuts & rivet bosses projecting at z=4 around ring
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bx = Math.round(cx + Math.cos(a) * 6.8);
    const by = Math.round(cy + Math.sin(a) * 6.8);
    g.set(bx, by, 4, tint(0xf0cb70, 0, 0, -2), 'brass');
  }

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { glass: 4, stone: 3, timber: 2, brass: 1 };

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
        const mk = src.materialKeys[((val >>> 24) & 0xff) - 1] || 'brass';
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
