import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_greyharbor_ship_lantern_chandelier';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '灰港船灯铜环吊灯';
export const displayNameEn = 'Greyharbor Ship-Lantern Brass Chandelier';

const MATERIAL_KEYS = Object.freeze(['glass', 'thatch', 'brass', 'timber']);

export const interiorPlacement = Object.freeze({
  mountType: 'ceiling_hanging',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['harbor_inn', 'captain_cabin', 'tavern']),
  cultures: Object.freeze(['freeport']),
  wealthTiers: Object.freeze([2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['ceiling_beam']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'lighting',
  'interior',
  'chandelier',
  'kingdom_greyharbor_south',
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
  // ~0.95m x 0.90m x 0.95m at 0.03125m pitch: 30 x 29 x 30
  const W = 30, H = 29, D = 30;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 14.5, cz = 14.5;

  // Ceiling brass collar (y=26..28)
  for (let y = 26; y <= 28; y++) {
    const r = y === 28 ? 3.1 : 1.9;
    for (let z = 10; z <= 19; z++) for (let x = 10; x <= 19; x++) {
      if (Math.hypot(x - cx, z - cz) <= r) g.set(x, y, z, tint(0xc9963e, noise(x, y, z, 5), 0, -2), 'brass');
    }
  }

  // Central rigging rope down to y=0 brass mariner's bell finial
  for (let y = 0; y <= 26; y++) {
    const isBell = y >= 1 && y <= 4;
    const isHub = y >= 12 && y <= 14;
    const r = isHub ? 2.4 : (y === 1 ? 2.2 : (isBell ? 1.5 : (y === 0 ? 0.9 : 0.95)));
    for (let z = 11; z <= 18; z++) for (let x = 11; x <= 18; x++) {
      if (Math.hypot(x - cx, z - cz) <= r) {
        const mat = (y >= 15) ? 'thatch' : (isHub ? 'timber' : 'brass');
        const base = mat === 'thatch' ? 0xc2a36e : (mat === 'timber' ? 0x634125 : 0xd4a44a);
        g.set(x, y, z, tint(base, noise(x, y, z, 6), 0, 0), mat);
      }
    }
  }

  // Ship helm-wheel timber & brass ring (y=12..14, R=9.8..12.2)
  for (let y = 12; y <= 14; y++) {
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= 9.6 && d <= 12.2) {
        const mat = (y === 13) ? 'brass' : 'timber';
        g.set(x, y, z, tint(mat === 'brass' ? 0xd4a44a : 0x5c3c22, noise(x, y, z, 6), 0, 0), mat);
      }
    }
  }

  // 8 helm wheel spokes & 4 diagonal thatch rigging lines
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    line6(g, cx, 13, cz, cx + Math.cos(a) * 11.4, 13, cz + Math.sin(a) * 11.4, () => 0x6e4729, 'timber');
    if (i % 2 === 1) {
      line6(g, cx + Math.cos(a) * 1.1, 26, cz + Math.sin(a) * 1.1,
        cx + Math.cos(a) * 10.8, 14, cz + Math.sin(a) * 10.8, () => 0xc9aa72, 'thatch');
    }
  }

  // 4 gimbaled brass & sea-green glass storm ship-lanterns (y=5..11)
  for (const [lx, lz] of [[14, 4], [14, 25], [4, 14], [25, 14]]) {
    line6(g, lx, 12, lz, lx, 10, lz, () => 0xd4a44a, 'brass');
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dz) <= 2.1) {
        g.set(lx + dx, 10, lz + dz, 0xd4a44a, 'brass');
        g.set(lx + dx, 5, lz + dz, 0xc9963e, 'brass');
      }
    }
    for (let y = 6; y <= 9; y++) {
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        g.set(lx + dx, y, lz + dz, tint(0x52c4a8, noise(lx + dx, y, lz + dz, 10), 6, 4), 'glass');
      }
    }
    g.set(lx, 4, lz, 0xe0b55a, 'brass');
  }

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { glass: 4, thatch: 3, brass: 2, timber: 1 };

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
