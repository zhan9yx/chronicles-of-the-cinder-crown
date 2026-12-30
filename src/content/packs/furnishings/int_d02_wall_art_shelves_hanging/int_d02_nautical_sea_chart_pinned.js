import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_nautical_sea_chart_pinned';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '钉墙航海海图卷轴';
export const displayNameEn = 'Pinned Nautical Sea Chart Board';

const MATERIAL_KEYS = Object.freeze(['brass', 'iron', 'timber', 'fabric']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['harbor_inn', 'captain_cabin', 'study']),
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
function noise(x, y, z, amp = 7) {
  return ((hash3(x, y, z) & 0xff) / 255 - 0.5) * 2 * amp;
}

function buildGrid() {
  // ~1.30m x 0.95m at 0.03125m pitch: 42 x 30 x 6
  const W = 42;
  const H = 30;
  const D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Rear hanging cleats (-Z)
  for (let x = 8; x <= W - 9; x++) g.set(x, H - 5, 0, tint(0x47301e, noise(x, H - 5, 0, 5), 0, 0), 'timber');

  // Weathered planked ship-bulkhead backing board (z=1..2)
  for (let y = 0; y < H; y++) {
    const seam = (y % 6 === 0) ? -18 : 0;
    const plankTone = ((Math.floor(y / 6) & 1) === 0) ? 0x61432c : 0x543925;
    for (let x = 0; x < W; x++) {
      const n = noise(x, y, 1, 7) + seam;
      g.set(x, y, 1, tint(plankTone, n, n * 0.8, n * 0.6), 'timber');
      g.set(x, y, 2, tint(plankTone, n + 4, (n + 4) * 0.8, (n + 4) * 0.6), 'timber');
    }
  }

  // Partially unrolled parchment sea chart (x=3..W-9, y=3..H-4, z=3) leaving right strip for brass dividers
  const xMin = 3, xMax = W - 9, yMin = 3, yMax = H - 4;
  for (let y = yMin; y <= yMax; y++) {
    const ny = (y - yMin) / (yMax - yMin);
    for (let x = xMin; x <= xMax; x++) {
      const nx = (x - xMin) / (xMax - xMin);
      const n = noise(x, y, 3, 7);
      let col = 0xd9c69e; // aged parchment sea

      // Archipelago coastlines & landmass shading
      const isoA = Math.hypot((nx - 0.3) * 1.4, (ny - 0.62) * 1.3) + Math.sin(nx * 14 + ny * 10) * 0.06;
      const isoB = Math.hypot((nx - 0.68) * 1.6, (ny - 0.34) * 1.6) + Math.sin(nx * 18 - ny * 12) * 0.05;
      if (isoA < 0.25 || isoB < 0.21) col = 0x8f9e6e;
      else if (isoA < 0.29 || isoB < 0.25) col = 0x5c4734; // inked coastline

      // Faint rhumb grid lines & dotted shipping lane
      if ((Math.abs(nx - 0.5) < 0.015 || Math.abs(ny - 0.5) < 0.018) && col === 0xd9c69e) col = 0xb59f7a;
      if (Math.abs((ny - 0.34) - (nx - 0.42) * 0.55) < 0.025 && nx >= 0.36 && nx <= 0.64 && ((x + y) % 2 === 0)) {
        col = 0x9c3228; // red ink route
      }
      // Compass rose at lower-left
      const cr = Math.hypot(nx - 0.2, ny - 0.24);
      if (cr < 0.14) {
        if (Math.abs(nx - 0.2) < 0.018 || Math.abs(ny - 0.24) < 0.02) col = 0x3b2c20;
        else if (cr > 0.115) col = 0x8c2a24;
      }

      g.set(x, y, 3, tint(col, n, n * 0.9, n * 0.7), 'fabric');
    }
  }

  // +1..2v curled parchment scroll edges along top & bottom of chart
  for (let x = xMin; x <= xMax; x++) {
    const n = noise(x, yMax, 4, 6);
    g.set(x, yMax, 4, tint(0xc9b388, n, n * 0.8, n * 0.6), 'fabric');
    g.set(x, yMax - 1, 5, tint(0xe0cfa8, n, n * 0.8, n * 0.6), 'fabric');
    g.set(x, yMax, 5, tint(0xd4be92, n, n * 0.8, n * 0.6), 'fabric');
    g.set(x, yMin, 4, tint(0xc9b388, n, n * 0.8, n * 0.6), 'fabric');
    g.set(x, yMin + 1, 5, tint(0xe0cfa8, n, n * 0.8, n * 0.6), 'fabric');
    g.set(x, yMin, 5, tint(0xd4be92, n, n * 0.8, n * 0.6), 'fabric');
  }

  // Iron corner spike pins holding parchment onto bulkhead
  for (const [px, py] of [[xMin + 1, yMin + 1], [xMax - 1, yMin + 1], [xMin + 1, yMax - 1], [xMax - 1, yMax - 1]]) {
    g.set(px, py, 4, tint(0x474c52, 0, 0, 0), 'iron');
    g.set(px, py, 5, tint(0x636970, 0, 0, 0), 'iron');
  }

  // Brass dividers caliper hung on a timber/iron peg on right bulkhead margin (x=35..39, y=8..24)
  g.set(37, 23, 3, tint(0x52575e, 0, 0, 0), 'iron');
  g.set(37, 23, 4, tint(0xd4a44a, 0, 0, -2), 'brass');
  for (let i = 0; i <= 12; i++) {
    const lx = 37 - Math.round((i / 12) * 2.2);
    const rx = 37 + Math.round((i / 12) * 2.2);
    const py = 22 - i;
    g.set(lx, py, 3, tint(0xc9963e, 4, 2, -2), 'brass');
    g.set(rx, py, 3, tint(0xc9963e, 4, 2, -2), 'brass');
    g.set(lx, py, 4, tint(0xe0b55a, 4, 2, -2), 'brass');
    g.set(rx, py, 4, tint(0xe0b55a, 4, 2, -2), 'brass');
  }
  // Pivot hinge bar
  g.set(36, 22, 4, tint(0xe8c36b, 0, 0, -2), 'brass');
  g.set(38, 22, 4, tint(0xe8c36b, 0, 0, -2), 'brass');

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { brass: 4, iron: 3, timber: 2, fabric: 1 };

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
