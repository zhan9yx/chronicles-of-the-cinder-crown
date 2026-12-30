import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_emerald_vine_moonlight_chandelier';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '翡翠藤蔓月光晶石吊灯';
export const displayNameEn = 'Emerald Vine Moonlight Chandelier';

const MATERIAL_KEYS = Object.freeze(['glass', 'brass', 'foliage', 'timber']);

export const interiorPlacement = Object.freeze({
  mountType: 'ceiling_hanging',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['sanctuary', 'parlor', 'library']),
  cultures: Object.freeze(['verdant']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['ceiling_beam']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'lighting',
  'interior',
  'chandelier',
  'concord_emerald_bough',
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

function addLotusGlobe(g, cx, cy, cz) {
  // Brass calyx cradle
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
    if (Math.hypot(dx, dz) <= 1.8) g.set(cx + dx, cy + 2, cz + dz, 0xc99c4a, 'brass');
  }
  // Pale-cyan moonstone glass lotus-bud globe
  for (let dy = -2; dy <= 1; dy++) {
    const r = dy === -2 ? 0.9 : (dy === 1 ? 1.5 : 2.1);
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dz) <= r) {
        g.set(cx + dx, cy + dy, cz + dz, tint(0x9be8e0, noise(cx + dx, cy + dy, cz + dz, 10), 6, 8), 'glass');
      }
    }
  }
}

function buildGrid() {
  // ~1.00m x 0.95m x 1.00m at 0.03125m pitch: 32 x 30 x 32
  const W = 32, H = 30, D = 32;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 15.5, cz = 15.5;

  // Canopy knot (y=27..29)
  for (let y = 27; y <= 29; y++) {
    const r = y === 29 ? 2.8 : 1.8;
    for (let z = 12; z <= 19; z++) for (let x = 12; x <= 19; x++) {
      if (Math.hypot(x - cx, z - cz) <= r) g.set(x, y, z, tint(0xbda98e, noise(x, y, z, 6), 0, 0), 'timber');
    }
  }

  // Central silver-birch stem descending to central moonstone lotus globe (drop at y=0)
  for (let y = 4; y <= 27; y++) {
    g.set(15, y, 15, tint(0xc9bca8, noise(15, y, 15, 6), 0, 0), 'timber');
    g.set(16, y, 16, tint(0xb8ab96, noise(16, y, 16, 6), 0, 0), 'timber');
  }
  addLotusGlobe(g, 16, 3, 16);
  g.set(16, 0, 16, 0xc2f5f0, 'glass'); // central crystal tip at y=0

  // Intertwined silver-birch timber & foliage vine crown (y=13..16, R=10..13)
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const vx = Math.round(cx + Math.cos(a) * 11.2);
    const vz = Math.round(cz + Math.sin(a) * 11.2);
    const vy = Math.round(14.5 + Math.sin(a * 4) * 1.1);
    g.set(vx, vy, vz, tint(0xc8b9a0, noise(vx, vy, vz, 7), 0, 0), 'timber');
    if (i % 2 === 0) g.set(vx, vy + 1, vz, tint(0x3a7a4f, noise(vx, vy + 1, vz, 9), 6, 0), 'foliage');
    if (i % 3 === 0) g.set(vx, vy - 1, vz, tint(0x4a8f5e, noise(vx, vy - 1, vz, 9), 4, 0), 'foliage');
  }

  // 4 curved suspension vines from canopy to crown + 4 outer moonstone lotus globes
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 11.2);
    const rz = Math.round(cz + Math.sin(a) * 11.2);
    line6(g, cx, 26, cz, rx, 15, rz, (x, y, z) => tint(0xb8ab96, noise(x, y, z, 6), 0, 0), 'timber');
    line6(g, rx, 14, rz, rx, 10, rz, () => 0xc99c4a, 'brass');
    addLotusGlobe(g, rx, 8, rz);
  }

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { glass: 4, brass: 3, foliage: 2, timber: 1 };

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
