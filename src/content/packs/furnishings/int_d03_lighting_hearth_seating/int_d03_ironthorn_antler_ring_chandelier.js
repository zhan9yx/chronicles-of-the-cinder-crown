import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_ironthorn_antler_ring_chandelier';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铁棘鹿角环烛吊灯';
export const displayNameEn = 'Ironthorn Antler Ring Chandelier';

const MATERIAL_KEYS = Object.freeze(['plaster', 'iron']);

export const interiorPlacement = Object.freeze({
  mountType: 'ceiling_hanging',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['lodge', 'tavern', 'manor_hall']),
  cultures: Object.freeze(['frosthold']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['ceiling_beam']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'lighting',
  'interior',
  'chandelier',
  'marches_ironthorn',
  'ceiling',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['ceiling']),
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
  worldRole: 'lighting',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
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
function line6(g, x0, y0, z0, x1, y1, z1, hexFn, matKey) {
  let x = Math.round(x0), y = Math.round(y0), z = Math.round(z0);
  const tx = Math.round(x1), ty = Math.round(y1), tz = Math.round(z1);
  if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) g.set(x, y, z, hexFn(x, y, z), matKey);
  while (x !== tx || y !== ty || z !== tz) {
    const dx = Math.abs(tx - x), dy = Math.abs(ty - y), dz = Math.abs(tz - z);
    if (dx >= dy && dx >= dz) x += Math.sign(tx - x);
    else if (dy >= dz) y += Math.sign(ty - y);
    else z += Math.sign(tz - z);
    if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) g.set(x, y, z, hexFn(x, y, z), matKey);
  }
}

function buildGrid() {
  // ~1.05m x 0.85m x 1.05m at 0.03125m pitch: 34 x 27 x 34
  const W = 34, H = 27, D = 34;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 16.5, cz = 16.5;

  // Ceiling canopy & forged iron drop rod down to y=0 lower boss
  for (let y = 24; y <= 26; y++) {
    const r = y === 26 ? 3.2 : 1.9;
    for (let z = 12; z <= 21; z++) for (let x = 12; x <= 21; x++) {
      if (Math.hypot(x - cx, z - cz) <= r) g.set(x, y, z, tint(0x363a40, noise(x, y, z, 5), 0, 0), 'iron');
    }
  }
  for (let y = 0; y <= 24; y++) {
    const r = y <= 2 ? 1.4 : (y >= 6 && y <= 8 ? 1.9 : 0.85);
    for (let z = 14; z <= 19; z++) for (let x = 14; x <= 19; x++) {
      if (Math.hypot(x - cx, z - cz) <= r) g.set(x, y, z, tint(0x383c42, noise(x, y, z, 6), 0, 0), 'iron');
    }
  }

  // Wrought iron inner chain ring (y=7..8, R=10.5..12.2)
  for (let y = 7; y <= 8; y++) {
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= 10.5 && d <= 12.2) g.set(x, y, z, tint(0x3b3f45, noise(x, y, z, 6), 0, 0), 'iron');
    }
  }

  // 4 suspension chains from canopy to ring
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    line6(g, cx + Math.cos(a) * 1.2, 24, cz + Math.sin(a) * 1.2,
      cx + Math.cos(a) * 11.4, 8, cz + Math.sin(a) * 11.4,
      (x, y) => ((y & 1) === 0 ? 0x3f444c : 0x2c3036), 'iron');
  }

  // 4 interlocking curved 3D bone/plaster stag antlers spanning the ring
  for (let i = 0; i < 4; i++) {
    const a0 = (i / 4) * Math.PI * 2;
    const a1 = ((i + 0.6) / 4) * Math.PI * 2;
    const sx = cx + Math.cos(a0) * 11.4, sz = cz + Math.sin(a0) * 11.4;
    const mx = cx + Math.cos((a0 + a1) * 0.5) * 14.2, mz = cz + Math.sin((a0 + a1) * 0.5) * 14.2;
    const ex = cx + Math.cos(a1) * 11.8, ez = cz + Math.sin(a1) * 11.8;
    // Lower antler tie-in from hub
    line6(g, cx, 7, cz, sx, 7, sz, (x, y, z) => tint(0xcdc4b2, noise(x, y, z, 8), 0, -4), 'plaster');
    // Outer sweeping antler beam
    line6(g, sx, 7, sz, mx, 9, mz, (x, y, z) => tint(0xd9d0be, noise(x, y, z, 8), 0, -4), 'plaster');
    line6(g, mx, 9, mz, ex, 12, ez, (x, y, z) => tint(0xe0d8c8, noise(x, y, z, 8), 0, -4), 'plaster');
    // Branching antler tines (upward & downward toward y=1..2)
    line6(g, mx, 9, mz, mx + Math.cos(a0) * 1.5, 13, mz + Math.sin(a0) * 1.5,
      (x, y, z) => tint(0xe3dccb, noise(x, y, z, 6), 0, -4), 'plaster');
    line6(g, mx, 9, mz, mx - Math.cos(a0) * 1.0, 3, mz - Math.sin(a0) * 1.0,
      (x, y, z) => tint(0xbab09d, noise(x, y, z, 6), 0, -4), 'plaster');
  }

  // 6 iron candle cups with unlit cream plaster tallow candles & 1v dark iron wick tips (ZERO flames!)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(a) * 11.4);
    const pz = Math.round(cz + Math.sin(a) * 11.4);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dz) <= 1) g.set(px + dx, 9, pz + dz, 0x35393e, 'iron');
    }
    const h = (i % 2 === 0) ? 14 : 13;
    for (let y = 10; y <= h; y++) g.set(px, y, pz, tint(0xede2c7, noise(px, y, pz, 5), 0, -3), 'plaster');
    g.set(px, h + 1, pz, 0x222428, 'iron');
  }

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { plaster: 3, iron: 2 };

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
        const mk = src.materialKeys[((val >>> 24) & 0xff) - 1] || 'plaster';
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
