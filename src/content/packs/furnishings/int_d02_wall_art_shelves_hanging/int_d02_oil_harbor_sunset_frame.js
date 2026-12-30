import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_oil_harbor_sunset_frame';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '海港落日镶框油画';
export const displayNameEn = 'Framed Harbor Sunset Oil Painting';

const MATERIAL_KEYS = Object.freeze(['brass', 'timber', 'fabric']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.04,
  roomTypes: Object.freeze(['harbor_inn', 'parlor', 'captain_cabin']),
  cultures: Object.freeze(['freeport']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_art_plaque',
  'kingdom_greyharbor_south',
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
  // ~1.20m x 0.88m at 0.03125m pitch: 38 x 28 x 6
  const W = 38;
  const H = 28;
  const D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Rear cleat bar (-Z wall face)
  for (let x = 7; x <= W - 8; x++) {
    g.set(x, H - 5, 0, tint(0x3f291a, noise(x, H - 5, 0, 5), 0, 0), 'timber');
    g.set(x, H - 4, 0, tint(0x382416, noise(x, H - 4, 0, 5), 0, 0), 'timber');
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) g.set(x, y, 1, tint(0x4a311f, noise(x, y, 1, 6), 0, 0), 'timber');
  }

  // Carved maritime rope-molded frame + brass corner plates
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const e = Math.min(x, W - 1 - x, y, H - 1 - y);
      const rope = ((x + y) & 1) === 0;
      const n = noise(x, y, 3, 6);
      if (e === 0) {
        g.set(x, y, 2, tint(0x3f291b, n, 0, 0), 'timber');
        g.set(x, y, 3, tint(0x4e3322, n, 0, 0), 'timber');
      } else if (e === 1) {
        g.set(x, y, 2, tint(0x523624, n, 0, 0), 'timber');
        g.set(x, y, 3, tint(rope ? 0x6b472d : 0x452d1d, n, 0, 0), 'timber');
        if (rope) g.set(x, y, 4, tint(0x785234, n, 0, 0), 'timber');
      } else if (e === 2) {
        g.set(x, y, 2, tint(0x4d3320, n, 0, 0), 'timber');
        g.set(x, y, 3, tint(0xc9963e, n, 0, -2), 'brass');
      }
    }
  }
  // Brass corner plates at z=4..5
  for (let cy = 0; cy < 4; cy++) {
    for (let cx = 0; cx < 4; cx++) {
      if (cx > 2 && cy > 2) continue;
      for (const [px, py] of [[cx, cy], [W - 1 - cx, cy], [cx, H - 1 - cy], [W - 1 - cx, H - 1 - cy]]) {
        g.set(px, py, 4, tint(0xd4a44a, noise(px, py, 4, 5), 0, -2), 'brass');
        if (cx <= 1 && cy <= 1) g.set(px, py, 5, tint(0xe6be68, 4, 2, -2), 'brass');
      }
    }
  }

  // Painted oil canvas (x=3..W-4, y=3..H-4, z=2): glowing amber/crimson sunset harbor, galleon & lighthouse
  const xMin = 3, xMax = W - 4, yMin = 3, yMax = H - 4;
  for (let y = yMin; y <= yMax; y++) {
    const ny = (y - yMin) / (yMax - yMin);
    for (let x = xMin; x <= xMax; x++) {
      const nx = (x - xMin) / (xMax - xMin);
      const n = noise(x, y, 2, 7);
      const horizon = 0.4;
      let col;

      if (ny >= horizon) {
        const st = (ny - horizon) / (1 - horizon);
        col = mixHex(0xe87b38, 0x3b2a52, Math.pow(st, 0.85));
        const sunD = Math.hypot((nx - 0.45) * 1.4, ny - 0.46);
        if (sunD < 0.14) col = mixHex(0xffe796, 0xf29f46, sunD / 0.14);
        else if (Math.sin(nx * 9 + ny * 4) > 0.65 && st < 0.7) col = mixHex(col, 0xf08c54, 0.45);
      } else {
        // Sea with golden sunset shimmer reflection
        const wt = ny / horizon;
        const ref = Math.max(0, 1 - Math.abs(nx - 0.45) / (0.14 + (1 - wt) * 0.14));
        const wave = ((x + y * 3) & 1) === 0 ? 12 : -8;
        col = mixHex(0x1f3554, 0xd46a3a, ref * 0.75 + wt * 0.18);
        col = tint(col, wave * 0.6, wave * 0.4, wave * 0.2);
      }

      // Stone jetty & lighthouse on right side
      if (nx > 0.72 && ny >= 0.34 && ny <= 0.44) col = 0x3b3533;
      if (nx >= 0.78 && nx <= 0.86 && ny >= 0.44 && ny <= 0.78) col = mixHex(0x47413f, 0xd9cbb6, nx > 0.82 ? 0.2 : 0.0);
      if (nx >= 0.77 && nx <= 0.87 && ny >= 0.78 && ny <= 0.83) col = 0xf2d179; // lantern glow

      // Tall-masted galleon silhouette on left-center water
      const hull = nx >= 0.2 && nx <= 0.48 && ny >= 0.36 && ny <= 0.46 && (ny >= 0.39 || (nx >= 0.24 && nx <= 0.44));
      const mast = (Math.abs(nx - 0.3) < 0.02 || Math.abs(nx - 0.39) < 0.02) && ny >= 0.46 && ny <= 0.74;
      const sail = (nx >= 0.26 && nx <= 0.34 && ny >= 0.54 && ny <= 0.68) || (nx >= 0.36 && nx <= 0.43 && ny >= 0.52 && ny <= 0.64);
      if (hull || mast) col = 0x241914;
      else if (sail) col = mixHex(0xd4b698, 0x8a5842, (nx - 0.26) * 2.5);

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
