import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_oil_valley_landscape_frame';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '金框山谷风景油画';
export const displayNameEn = 'Gilt-Framed Valley Landscape Oil Painting';

const MATERIAL_KEYS = Object.freeze(['brass', 'timber', 'fabric']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.04,
  roomTypes: Object.freeze(['parlor', 'manor_hall', 'inn_room']),
  cultures: Object.freeze(['morningstar', 'universal']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_art_plaque',
  'kingdom_morningstar',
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
function mixHex(a, b, t) {
  const u = Math.max(0, Math.min(1, t));
  const r = Math.round(((a >> 16) & 255) * (1 - u) + ((b >> 16) & 255) * u);
  const g = Math.round(((a >> 8) & 255) * (1 - u) + ((b >> 8) & 255) * u);
  const bl = Math.round((a & 255) * (1 - u) + (b & 255) * u);
  return (r << 16) | (g << 8) | bl;
}
function noise(x, y, z, amp = 7) {
  return ((hash3(x, y, z) & 0xff) / 255 - 0.5) * 2 * amp;
}

function buildGrid() {
  // ~1.25m x 0.90m at 0.03125m pitch: 40 x 29 x 6 (spanZ = 6v)
  const W = 40;
  const H = 29;
  const D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Rear hanging cleat bar on z=0 (-Z wall face)
  for (let x = 8; x <= W - 9; x++) {
    g.set(x, H - 6, 0, tint(0x4a311e, noise(x, H - 6, 0, 5), 0, 0), 'timber');
    g.set(x, H - 5, 0, tint(0x422b1a, noise(x, H - 5, 0, 5), 0, 0), 'timber');
  }
  // Wooden backing board (z=1)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      g.set(x, y, 1, tint(0x523824, noise(x, y, 1, 6), 0, 0), 'timber');
    }
  }

  // Stepped ornate walnut timber & gilt brass frame molding (z=2..5)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const e = Math.min(x, W - 1 - x, y, H - 1 - y);
      const n = noise(x, y, 3, 6);
      if (e === 0) {
        g.set(x, y, 2, tint(0x4e321e, n, n * 0.7, n * 0.4), 'timber');
        g.set(x, y, 3, tint(0x5a3b23, n, n * 0.7, n * 0.4), 'timber');
      } else if (e === 1) {
        g.set(x, y, 2, tint(0x634127, n, n * 0.7, n * 0.4), 'timber');
        g.set(x, y, 3, tint(0x6e4a2d, n, n * 0.7, n * 0.4), 'timber');
        g.set(x, y, 4, tint(0xc99a3e, n, n * 0.8, 0), 'brass');
      } else if (e === 2) {
        g.set(x, y, 2, tint(0x563822, n, 0, 0), 'timber');
        g.set(x, y, 3, tint(0xd4a648, n, n * 0.8, 0), 'brass');
        g.set(x, y, 4, tint(0xe0b558, n, n * 0.8, 0), 'brass');
      } else if (e === 3) {
        g.set(x, y, 2, tint(0xba8b34, n, 0, 0), 'brass');
        g.set(x, y, 3, tint(0xcf9f42, n, 0, 0), 'brass');
      }
    }
  }

  // +1v corner acanthus gilt bosses at z=5
  for (const [bx, by] of [
    [1, 1], [2, 1], [1, 2],
    [W - 2, 1], [W - 3, 1], [W - 2, 2],
    [1, H - 2], [2, H - 2], [1, H - 3],
    [W - 2, H - 2], [W - 3, H - 2], [W - 2, H - 3],
  ]) {
    g.set(bx, by, 5, tint(0xe8bf64, noise(bx, by, 5, 5), 0, -2), 'brass');
  }

  // Recessed painted oil canvas (x=4..W-5, y=4..H-5, z=2): sunlit green valley, winding river & alpine peaks
  const xMin = 4, xMax = W - 5, yMin = 4, yMax = H - 5;
  for (let y = yMin; y <= yMax; y++) {
    const ny = (y - yMin) / (yMax - yMin); // 0 bottom, 1 top
    for (let x = xMin; x <= xMax; x++) {
      const nx = (x - xMin) / (xMax - xMin);
      const n = noise(x, y, 2, 7);
      const peakA = 0.56 + Math.sin(nx * 5.2 + 0.6) * 0.14 + Math.sin(nx * 13.0) * 0.04;
      const peakB = 0.44 + Math.sin(nx * 3.8 + 2.4) * 0.1;
      const riverCenter = 0.48 + Math.sin(ny * 6.5) * 0.16 * (1.0 - ny * 0.5);
      const riverHalf = 0.03 + (1.0 - ny) * 0.075;
      let col;

      if (ny > peakA) {
        // Warm morning sky gradient + wispy clouds + golden sun
        col = mixHex(0xd9e8ec, 0x5c8eb8, Math.pow(Math.max(0, (ny - 0.52) / 0.48), 0.9));
        const sunD = Math.hypot((nx - 0.72) * 1.4, ny - 0.82);
        if (sunD < 0.12) col = mixHex(0xf7e3a1, col, sunD / 0.12);
        else if (Math.sin(nx * 11 + ny * 5) > 0.72 && ny < 0.9) col = mixHex(col, 0xf2f0e6, 0.55);
      } else if (ny > peakB) {
        // Distant alpine peaks with snow caps
        const snow = ny > peakA - 0.09;
        col = snow ? mixHex(0xd6dee6, 0xf7f7f2, (ny - (peakA - 0.09)) / 0.09)
                   : mixHex(0x6c8094, 0x8ea2b5, (ny - peakB) / 0.18);
      } else if (Math.abs(nx - riverCenter) < riverHalf && ny < 0.46) {
        // Winding valley river catching sunlight
        const glint = Math.abs(nx - riverCenter) < riverHalf * 0.35;
        col = glint ? 0xb4d6e0 : 0x4b7ea0;
      } else {
        // Sunlit green valley slopes & dark foreground pine clusters
        const treeLine = ny < 0.2 && (nx < 0.22 || nx > 0.78);
        if (treeLine) col = 0x264223;
        else col = mixHex(0x3f6e2d, 0x82ab48, (ny / 0.44) * 0.75 + Math.sin(nx * 8) * 0.12);
      }
      g.set(x, y, 2, tint(col, n, n * 0.8, n * 0.6), 'fabric');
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
