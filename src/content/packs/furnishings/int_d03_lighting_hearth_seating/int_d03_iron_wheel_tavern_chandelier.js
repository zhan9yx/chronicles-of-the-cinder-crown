import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_iron_wheel_tavern_chandelier';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '酒馆锻铁车轮蜡烛吊灯';
export const displayNameEn = 'Forged-Iron Wheel Tavern Chandelier';

const MATERIAL_KEYS = Object.freeze(['plaster', 'iron', 'forged_metal', 'timber']);

export const interiorPlacement = Object.freeze({
  mountType: 'ceiling_hanging',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['tavern', 'guild_hall', 'dining_room']),
  cultures: Object.freeze(['morningstar', 'universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['ceiling_beam']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'lighting',
  'interior',
  'chandelier',
  'kingdom_morningstar',
  'universal',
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
  // ~1.05m x 0.90m x 1.05m at 0.03125m pitch: 34 x 29 x 34
  const W = 34, H = 29, D = 34;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 16.5, cz = 16.5;

  // Ceiling canopy & hook hub (y=26..28)
  for (let y = 26; y <= 28; y++) {
    const r = y === 28 ? 3.2 : (y === 27 ? 2.1 : 1.4);
    for (let z = 12; z <= 21; z++) {
      for (let x = 12; x <= 21; x++) {
        if (Math.hypot(x - cx, z - cz) <= r) {
          g.set(x, y, z, tint(0x3a3e44, noise(x, y, z, 6), 0, 0), 'iron');
        }
      }
    }
  }

  // Central iron suspension stem & wagon-wheel hub grounded down to y=0 bottom finial boss
  for (let y = 0; y <= 26; y++) {
    const isHub = y >= 5 && y <= 8;
    const isFinial = y >= 1 && y <= 3;
    const r = isHub ? 2.6 : (isFinial ? 1.5 : (y === 0 ? 0.9 : 0.8));
    for (let z = 13; z <= 20; z++) {
      for (let x = 13; x <= 20; x++) {
        if (Math.hypot(x - cx, z - cz) <= r) {
          const mat = (y >= 6 && y <= 7) ? 'timber' : (isHub ? 'forged_metal' : 'iron');
          const base = mat === 'timber' ? 0x634227 : 0x3b3f45;
          g.set(x, y, z, tint(base, noise(x, y, z, 6), 0, 0), mat);
        }
      }
    }
  }

  // Heavy spoked timber & forged_metal wagon-wheel rim (y=6..8, R=13..15)
  for (let y = 6; y <= 8; y++) {
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d >= 12.2 && d <= 15.0) {
          const isBand = (d >= 14.0 || (y === 6 && d >= 13.5));
          const mat = isBand ? 'forged_metal' : 'timber';
          const base = isBand ? 0x34383e : 0x6a4529;
          g.set(x, y, z, tint(base, noise(x, y, z, 7), 0, 0), mat);
        }
      }
    }
  }

  // 8 wooden spokes connecting central hub to wheel rim
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const ex = cx + Math.cos(a) * 13.5;
    const ez = cz + Math.sin(a) * 13.5;
    line6(g, cx, 7, cz, ex, 7, ez, (x, y, z) => tint(0x5c3c22, noise(x, y, z, 6), 0, 0), 'timber');
    line6(g, cx, 6, cz, ex, 6, ez, (x, y, z) => tint(0x4d311c, noise(x, y, z, 6), 0, 0), 'timber');
  }

  // 4 diagonal 6-connected iron suspension chains from canopy (y=26) to rim (y=8)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rx = cx + Math.cos(a) * 13.6;
    const rz = cz + Math.sin(a) * 13.6;
    line6(g, cx + Math.cos(a) * 1.0, 26, cz + Math.sin(a) * 1.0, rx, 8, rz,
      (x, y, z) => tint(((y & 1) === 0) ? 0x3f444c : 0x2c3036, 0, 0, 0), 'iron');
  }

  // 8 upright unlit cream plaster beeswax candles in iron drip-pans with 1v dark iron wick tips (ZERO flames!)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(a) * 13.6);
    const pz = Math.round(cz + Math.sin(a) * 13.6);
    // Drip pan (y=9)
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dz) <= 1) g.set(px + dx, 9, pz + dz, tint(0x3a3e44, 0, 0, 0), 'iron');
      }
    }
    // Cream beeswax candle shaft (y=10..14)
    const h = (i % 2 === 0) ? 14 : 13;
    for (let y = 10; y <= h; y++) {
      g.set(px, y, pz, tint(0xede2c7, noise(px, y, pz, 6), 0, -4), 'plaster');
    }
    // 1-voxel dark unlit iron wick tip
    g.set(px, h + 1, pz, 0x212326, 'iron');
  }

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { plaster: 4, iron: 3, forged_metal: 2, timber: 1 };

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
