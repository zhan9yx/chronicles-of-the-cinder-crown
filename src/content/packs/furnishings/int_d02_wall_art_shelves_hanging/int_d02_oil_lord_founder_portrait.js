import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_oil_lord_founder_portrait';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '领主先祖肖像油画';
export const displayNameEn = 'Lord Founder Portrait Painting';

const MATERIAL_KEYS = Object.freeze(['brass', 'timber', 'fabric']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.04,
  roomTypes: Object.freeze(['manor_hall', 'study', 'library']),
  cultures: Object.freeze(['morningstar']),
  wealthTiers: Object.freeze([3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_art_plaque',
  'kingdom_morningstar',
  'wall',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['wall']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d02_wall_art_shelves_hanging',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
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

function buildGrid() {
  // ~0.90m x 1.20m vertical oval-in-rectangle gilt portrait frame: 29 x 38 x 6
  const W = 29;
  const H = 38;
  const D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = (W - 1) * 0.5;
  const cy = 17.0;

  // Rear hanging cleat (-Z)
  for (let x = 7; x <= W - 8; x++) {
    g.set(x, H - 9, 0, tint(0x472e1c, noise(x, H - 9, 0, 5), 0, 0), 'timber');
    g.set(x, H - 8, 0, tint(0x3e2718, noise(x, H - 8, 0, 5), 0, 0), 'timber');
  }
  // Wooden backing board inside frame (y=0..34)
  for (let y = 0; y <= 34; y++) {
    for (let x = 0; x < W; x++) g.set(x, y, 1, tint(0x4a311e, noise(x, y, 1, 6), 0, 0), 'timber');
  }

  // Ornate rectangular gilt & walnut frame with inner oval gilt mat (y=0..34)
  for (let y = 0; y <= 34; y++) {
    for (let x = 0; x < W; x++) {
      const e = Math.min(x, W - 1 - x, y, 34 - y);
      const n = noise(x, y, 3, 6);
      const dOval = Math.hypot((x - cx) / 10.2, (y - cy) / 13.0);
      if (e === 0) {
        g.set(x, y, 2, tint(0x4c301c, n, 0, 0), 'timber');
        g.set(x, y, 3, tint(0x614025, n, 0, 0), 'timber');
      } else if (e === 1) {
        g.set(x, y, 2, tint(0xc9963e, n, 0, -2), 'brass');
        g.set(x, y, 3, tint(0xdcb052, n, 0, -2), 'brass');
        g.set(x, y, 4, tint(0xe6be68, n, 0, -2), 'brass');
      } else if (e === 2 || dOval >= 1.0) {
        g.set(x, y, 2, tint(0x3b2618, n, 0, 0), 'timber');
        if (dOval >= 1.0 && dOval <= 1.12) {
          g.set(x, y, 3, tint(0xd4a44a, n, 0, -2), 'brass');
          g.set(x, y, 4, tint(0xe3b85d, n, 0, -2), 'brass');
        }
      }
    }
  }

  // +3v top gilt crown flourish (y=35..37)
  for (let x = cx - 4; x <= cx + 4; x++) {
    const dx = Math.abs(x - cx);
    g.set(x, 35, 3, tint(0xd4a44a, 0, 0, -2), 'brass');
    g.set(x, 35, 4, tint(0xe3b85d, 0, 0, -2), 'brass');
    if (dx <= 2.5) g.set(x, 36, 4, tint(0xebca70, 0, 0, -2), 'brass');
    if (dx <= 2.5) g.set(x, 36, 5, tint(0xf0d27a, 0, 0, -2), 'brass');
    if (dx <= 0.5) g.set(x, 37, 4, tint(0xf2d885, 0, 0, -2), 'brass');
  }

  // Painted portrait inside oval (z=2): dignified bearded founder bust in crimson cloak & steel gorget
  for (let y = 3; y <= 31; y++) {
    for (let x = 3; x <= W - 4; x++) {
      const dOval = Math.hypot((x - cx) / 10.2, (y - cy) / 13.0);
      if (dOval >= 1.0) continue;
      const dx = (x - cx) / 10.0;
      const dy = (y - cy) / 12.8;
      const n = noise(x, y, 2, 7);
      let col = dOval > 0.72 ? 0x241d19 : 0x3b2c22; // warm umber portrait glow

      // Crimson velvet cloak & shoulders
      if (dy < -0.1 && Math.abs(dx) < 0.85 - (dy + 0.1) * 0.6) {
        col = Math.abs(dx) < 0.12 ? 0x61171a : (dx < 0 ? 0x8a2224 : 0xa32b2d);
      }
      // Steel gorget collar
      if (dy >= -0.26 && dy <= -0.05 && Math.abs(dx) <= 0.42) {
        col = Math.abs(dx) < 0.14 ? 0xa3abb2 : 0x6e767d;
      }
      // Face oval
      const dFace = Math.hypot(dx / 0.34, (dy - 0.25) / 0.34);
      if (dFace <= 1.0) {
        col = dx > 0.05 ? 0xd9b08e : 0xc29370;
        // Eyes
        if (Math.abs(dy - 0.3) < 0.055 && Math.abs(Math.abs(dx) - 0.13) < 0.05) col = 0x2a1f1b;
        // Nose ridge shadow
        if (Math.abs(dx) < 0.045 && dy >= 0.14 && dy <= 0.3) col = 0xb88664;
        // Silver-gray beard & mustache
        if (dy <= 0.16 && dFace <= 1.02) col = dx > 0.02 ? 0x9fa3a6 : 0x767a7d;
      }
      // Swept silver hair & dark brow
      if (dy >= 0.4 && Math.hypot(dx / 0.38, (dy - 0.32) / 0.34) <= 1.0) col = 0x878b8e;
      // Golden cloak clasp at throat
      if (Math.hypot(dx, dy + 0.16) < 0.09) col = 0xe0b554;

      g.set(x, y, 2, tint(col, n, n * 0.7, n * 0.5), 'fabric');
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { brass: 3, timber: 2, fabric: 1 };

function downsampleLod1(src, pitch) {
  const nx = Math.max(1, Math.ceil(src.dimX / 2));
  const ny = Math.max(1, Math.ceil(src.dimY / 2));
  const nz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, pitch);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(src.materialKeys.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let bestRgb = 0, bestKey = null, bestPrio = -1;
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const val = src.cells[sx + sy * src._strideY + sz * src._strideZ];
                if (!val) continue;
                const mk = src.materialKeys[((val >>> 24) & 0xff) - 1] || 'fabric';
                const p = MAT_PRIORITY[mk] || 0;
                if (p > bestPrio) { bestPrio = p; bestKey = mk; bestRgb = val & 0xffffff; }
              }
            }
          }
        }
        if (bestKey) dst.set(x, y, z, bestRgb, bestKey);
      }
    }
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
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta };
}

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }
export const entry = Object.freeze({ ...furnishingMeta, atomicSpec, furnishingMeta, build, buildVisual, createInstance });
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
