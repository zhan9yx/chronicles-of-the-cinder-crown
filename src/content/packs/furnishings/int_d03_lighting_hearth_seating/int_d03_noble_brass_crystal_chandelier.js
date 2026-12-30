import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_noble_brass_crystal_chandelier';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '贵族黄铜水晶多臂吊灯';
export const displayNameEn = 'Noble Brass Crystal Grand Chandelier';

const MATERIAL_KEYS = Object.freeze(['glass', 'plaster', 'iron', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'ceiling_hanging',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['manor_hall', 'parlor', 'ballroom']),
  cultures: Object.freeze(['morningstar']),
  wealthTiers: Object.freeze([3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['ceiling_beam']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'lighting',
  'interior',
  'chandelier',
  'kingdom_morningstar',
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
  // ~1.10m x 1.05m x 1.10m at 0.03125m pitch: 35 x 34 x 35
  const W = 35, H = 34, D = 35;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 17, cz = 17;

  // Ceiling medallion canopy (y=31..33)
  for (let y = 31; y <= 33; y++) {
    const r = y === 33 ? 3.5 : (y === 32 ? 2.4 : 1.5);
    for (let z = 13; z <= 21; z++) for (let x = 13; x <= 21; x++) {
      if (Math.hypot(x - cx, z - cz) <= r) g.set(x, y, z, tint(0xd4a44a, noise(x, y, z, 6), 0, -2), 'brass');
    }
  }

  // Central baluster brass stem (y=5..31) with lowest crystal teardrop at y=0..4
  for (let y = 0; y <= 31; y++) {
    if (y <= 4) {
      const r = (y === 0 || y === 4) ? 0.8 : (y === 2 ? 2.0 : 1.5);
      for (let z = 14; z <= 20; z++) for (let x = 14; x <= 20; x++) {
        if (Math.hypot(x - cx, z - cz) <= r) g.set(x, y, z, tint(0xd4ebf2, noise(x, y, z, 8), 4, 8), 'glass');
      }
      continue;
    }
    const isOrb = (y >= 9 && y <= 12) || (y >= 19 && y <= 21);
    const r = isOrb ? 2.6 : 1.2;
    for (let z = 14; z <= 20; z++) for (let x = 14; x <= 20; x++) {
      if (Math.hypot(x - cx, z - cz) <= r) g.set(x, y, z, tint(0xdcb052, noise(x, y, z, 6), 0, -2), 'brass');
    }
  }

  // Lower tier: 4 sweeping brass arms (R=14.5) + unlit ivory candles + hanging glass prism teardrops
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const ax = Math.round(cx + Math.cos(a) * 14.2);
    const az = Math.round(cz + Math.sin(a) * 14.2);
    const mx = Math.round(cx + Math.cos(a) * 8.5);
    const mz = Math.round(cz + Math.sin(a) * 8.5);
    line6(g, cx, 10, cz, mx, 7, mz, () => 0xd4a44a, 'brass');
    line6(g, mx, 7, mz, ax, 11, az, () => 0xe0b55a, 'brass');
    // Candle drip saucer
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dz) <= 1) g.set(ax + dx, 12, az + dz, 0xe8c36b, 'brass');
    }
    // Hanging glass prism drop under each lower arm
    for (let y = 7; y <= 10; y++) g.set(ax, y, az, tint(0xdaf0f7, 6, 4, 8), 'glass');
    g.set(ax, 8, az, 0xf0faff, 'glass');
    // Unlit cream plaster taper candle + 1v dark iron wick
    for (let y = 13; y <= 17; y++) g.set(ax, y, az, tint(0xf2ead6, noise(ax, y, az, 5), 0, -2), 'plaster');
    g.set(ax, 18, az, 0x222428, 'iron');
  }

  // Upper tier: 4 rotated brass arms (R=10.0) + unlit candles + hanging crystal festoons
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const ax = Math.round(cx + Math.cos(a) * 10.2);
    const az = Math.round(cz + Math.sin(a) * 10.2);
    const mx = Math.round(cx + Math.cos(a) * 6.0);
    const mz = Math.round(cz + Math.sin(a) * 6.0);
    line6(g, cx, 20, cz, mx, 17, mz, () => 0xd4a44a, 'brass');
    line6(g, mx, 17, mz, ax, 20, az, () => 0xe0b55a, 'brass');
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dz) <= 1) g.set(ax + dx, 21, az + dz, 0xe8c36b, 'brass');
    }
    for (let y = 16; y <= 19; y++) g.set(ax, y, az, tint(0xdaf0f7, 6, 4, 8), 'glass');
    for (let y = 22; y <= 26; y++) g.set(ax, y, az, tint(0xf2ead6, noise(ax, y, az, 5), 0, -2), 'plaster');
    g.set(ax, 27, az, 0x222428, 'iron');
  }

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { glass: 4, iron: 3, plaster: 2, brass: 1 };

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
