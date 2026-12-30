import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_oil_still_life_fruit_frame';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '餐室静物果篮油画';
export const displayNameEn = 'Dining Still-Life Fruit Oil Painting';

const MATERIAL_KEYS = Object.freeze(['brass', 'timber', 'fabric']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.04,
  roomTypes: Object.freeze(['tavern', 'dining_room', 'kitchen']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_art_plaque',
  'universal',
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
  // ~0.95m x 0.80m at 0.03125m pitch: 30 x 26 x 5
  const W = 30;
  const H = 26;
  const D = 5;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Rear cleat bar (-Z wall face)
  for (let x = 6; x <= W - 7; x++) g.set(x, H - 5, 0, tint(0x3a2518, noise(x, H - 5, 0, 5), 0, 0), 'timber');
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) g.set(x, y, 1, tint(0x452d1d, noise(x, y, 1, 6), 0, 0), 'timber');
  }

  // Dark oak outer frame + inner gilt brass liner (z=2..4)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const e = Math.min(x, W - 1 - x, y, H - 1 - y);
      const n = noise(x, y, 3, 6);
      if (e === 0 || e === 1) {
        g.set(x, y, 2, tint(0x3d2618, n, 0, 0), 'timber');
        g.set(x, y, 3, tint(e === 1 ? 0x563822 : 0x452b1a, n, 0, 0), 'timber');
        if (e === 1) g.set(x, y, 4, tint(0x634028, n, 0, 0), 'timber');
      } else if (e === 2) {
        g.set(x, y, 2, tint(0xc9963e, n, 0, -2), 'brass');
        g.set(x, y, 3, tint(0xdcb052, n, 0, -2), 'brass');
      }
    }
  }

  // Dutch-style still life canvas (x=3..W-4, y=3..H-4, z=2)
  const xMin = 3, xMax = W - 4, yMin = 3, yMax = H - 4;
  for (let y = yMin; y <= yMax; y++) {
    const ny = (y - yMin) / (yMax - yMin);
    for (let x = xMin; x <= xMax; x++) {
      const nx = (x - xMin) / (xMax - xMin);
      const n = noise(x, y, 2, 7);
      let col = ny < 0.28 ? 0x543826 : 0x2b211a; // warm dark wood table & chiaroscuro backdrop

      // Draped table cloth edge
      if (ny >= 0.24 && ny <= 0.34 && nx >= 0.14 && nx <= 0.86) col = 0xc9beab;
      // Pewter pitcher silhouette on right
      if (Math.hypot((nx - 0.72) / 0.09, (ny - 0.5) / 0.19) <= 1.0) col = nx > 0.74 ? 0xa3abb2 : 0x676f78;
      if (nx >= 0.68 && nx <= 0.76 && ny >= 0.65 && ny <= 0.76) col = 0x8a929a;
      // Fruit bowl pedestal & shallow body
      if (ny >= 0.28 && ny <= 0.44 && Math.abs(nx - 0.42) <= (0.14 + (ny - 0.28) * 0.65)) col = 0x7d4c2a;
      // Red apples
      if (Math.hypot(nx - 0.33, ny - 0.47) < 0.085) col = 0xb82e2a;
      if (Math.hypot(nx - 0.46, ny - 0.48) < 0.08) col = 0xc9462e;
      // Golden pear
      if (Math.hypot((nx - 0.4) / 0.065, (ny - 0.57) / 0.09) <= 1.0) col = 0xdba93b;
      // Purple grapes cluster draping over bowl lip
      if (Math.hypot(nx - 0.54, ny - 0.42) < 0.075 || Math.hypot(nx - 0.57, ny - 0.35) < 0.055) col = 0x5e2c5c;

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
