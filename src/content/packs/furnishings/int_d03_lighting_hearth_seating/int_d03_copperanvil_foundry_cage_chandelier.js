import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_copperanvil_foundry_cage_chandelier';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铜砧锻造铁笼齿轮吊灯';
export const displayNameEn = 'Copperanvil Foundry Cage Chandelier';

const MATERIAL_KEYS = Object.freeze(['glass', 'brass', 'forged_metal']);

export const interiorPlacement = Object.freeze({
  mountType: 'ceiling_hanging',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['smithy', 'guild_hall', 'workshop']),
  cultures: Object.freeze(['ironvein']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['ceiling_beam']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'lighting',
  'interior',
  'chandelier',
  'commonwealth_copperanvil',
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
  // ~0.95m x 0.95m x 0.95m at 0.03125m pitch: 30 x 30 x 30
  const W = 30, H = 30, D = 30;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 14.5, cz = 14.5;

  // Ceiling mount plate (y=27..29)
  for (let y = 27; y <= 29; y++) {
    const r = y === 29 ? 3.4 : 2.1;
    for (let z = 10; z <= 19; z++) for (let x = 10; x <= 19; x++) {
      if (Math.hypot(x - cx, z - cz) <= r) g.set(x, y, z, tint(0x3a3d42, noise(x, y, z, 5), 0, 0), 'forged_metal');
    }
  }

  // Riveted central suspension column down to y=0 anvil plumb finial
  for (let y = 0; y <= 27; y++) {
    const isAnvil = y >= 1 && y <= 3;
    const isCollar = y === 14 || y === 15 || y === 22;
    const r = isCollar ? 2.1 : (y === 0 ? 1.0 : (isAnvil ? 1.7 : 1.1));
    for (let z = 11; z <= 18; z++) for (let x = 11; x <= 18; x++) {
      if (Math.hypot(x - cx, z - cz) <= r) {
        const mat = isCollar ? 'brass' : 'forged_metal';
        g.set(x, y, z, tint(mat === 'brass' ? 0xc9963e : 0x3b3f45, noise(x, y, z, 6), 0, 0), mat);
      }
    }
  }

  // Octagonal dwarven brass gear ring (y=13..16, R=9.5..12.2) with gear teeth
  for (let y = 13; y <= 16; y++) {
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const dx = Math.abs(x - cx), dz = Math.abs(z - cz);
      const oct = Math.max(dx, dz, (dx + dz) * 0.707);
      const tooth = ((x + z) % 3 === 0) && oct > 11.4 && oct <= 12.6 && (y === 14 || y === 15);
      if ((oct >= 9.4 && oct <= 11.4) || tooth) {
        const isEdge = y === 13 || y === 16;
        g.set(x, y, z, tint(isEdge ? 0xb88432 : 0xd4a44a, noise(x, y, z, 6), 0, -2), 'brass');
      }
    }
  }

  // 4 forged crossbars & diagonal struts from central column to gear ring
  for (const [tx, tz] of [[cx, 3], [cx, 26], [3, cz], [26, cz]]) {
    line6(g, cx, 14, cz, tx, 14, tz, (x, y, z) => tint(0x454950, 0, 0, 0), 'forged_metal');
    line6(g, cx, 23, cz, tx, 16, tz, (x, y, z) => tint(0x3a3e44, 0, 0, 0), 'forged_metal');
  }

  // 4 caged forged_metal foundry lanterns with amber-tinted glass globes (y=4..12)
  for (const [lx, lz] of [[14, 4], [14, 25], [4, 14], [25, 14]]) {
    // Drop chain from gear ring
    line6(g, lx, 13, lz, lx, 11, lz, () => 0x3b3f45, 'forged_metal');
    // Lantern cap & base
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dz) <= 2.3) {
        g.set(lx + dx, 11, lz + dz, tint(0x383c42, 0, 0, 0), 'forged_metal');
        g.set(lx + dx, 5, lz + dz, tint(0x383c42, 0, 0, 0), 'forged_metal');
      }
    }
    g.set(lx, 4, lz, 0xc9963e, 'brass');
    // Amber-tinted glass globe inside (y=6..10)
    for (let y = 6; y <= 10; y++) {
      const gr = (y === 6 || y === 10) ? 1.2 : 1.7;
      for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dz) <= gr) {
          g.set(lx + dx, y, lz + dz, tint(0xe69f3e, noise(lx + dx, y, lz + dz, 10), 4, -8), 'glass');
        }
      }
    }
    // 4 protective forged_metal cage bars
    for (const [bx, bz] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
      for (let y = 5; y <= 11; y++) g.set(lx + bx, y, lz + bz, 0x2e3238, 'forged_metal');
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { glass: 3, brass: 2, forged_metal: 1 };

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
        const mk = src.materialKeys[((val >>> 24) & 0xff) - 1] || 'forged_metal';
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
