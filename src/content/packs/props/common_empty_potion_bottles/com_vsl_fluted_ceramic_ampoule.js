/**
 * @file src/content/packs/vessels/common_11_empty_potion_bottles/com_vsl_fluted_ceramic_ampoule.js
 * Wave COMMON-11 Slice 3 — Wax-Sealed Fluted Ceramic Ampoule (dry hollow shell)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_fluted_ceramic_ampoule';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const DEFAULT_RECIPE = 'iron_tonic';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Wax-Sealed Fluted Ceramic Ampoule';
const DISPLAY_NAME_ZH = '蜡封棱纹瓷药安瓿';
const MATERIAL_KEYS = Object.freeze(['glaze', 'tile', 'fabric']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'ampoule',
    capacity_ml: 90,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 16 * VOXEL_SIZE,
    min: Object.freeze([3 * VOXEL_SIZE, 2 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
    max: Object.freeze([9 * VOXEL_SIZE, 14 * VOXEL_SIZE, 9 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['vessel', 'ampoule', 'ceramic', 'common_everyday', 'dry_shell']),
    mounts: Object.freeze(['floor', 'surface', 'table']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: DEFAULT_RECIPE,
  initialVolumeLiters: 0,
  fluidContainers,
  materialKeys: MATERIAL_KEYS,
});

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function porcelainGlaze(x, y, z, angle) {
  const rib = Math.cos(angle * 10) * 10;
  const sheen = Math.sin(y * 0.45) * 10;
  return rgb(216 + rib + sheen, 214 + rib + sheen, 204 + rib + sheen * 0.8);
}

function footTile(x, y, z) {
  const g = ((x + z) % 3) * 8 + y * 5;
  return rgb(164 + g, 128 + g * 0.8, 102 + g * 0.7);
}

function waxSeal(x, y, z) {
  const s = Math.sin(x * 0.9 + y * 0.8 + z * 0.7) * 16;
  return rgb(168 + s, 38 + s * 0.4, 44 + s * 0.4);
}

function tieCord(x, y) {
  const t = ((x + y) % 2) * 10;
  return rgb(118 + t, 96 + t * 0.8, 76 + t * 0.7);
}

function buildGrid() {
  const W = 13, H = 20, D = 13;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 6, cz = 6;

  // Unglazed terracotta tile foot ring (y = 0..1) grounded flush at y = 0
  for (let y = 0; y <= 1; y += 1) {
    const r = y === 0 ? 4.4 : 4.1;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= r) {
          g.set(x, y, z, footTile(x, y, z), 'tile');
        }
      }
    }
  }

  // Vertical fluted pale glaze porcelain ampoule body & neck (y = 2..16)
  for (let y = 2; y <= 16; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);

        let rOut;
        if (y <= 9) {
          rOut = 4.6 + Math.sin(((y - 2) / 7) * Math.PI) * 0.65 + (Math.cos(angle * 10) > 0.3 ? 0.55 : 0);
        } else if (y <= 12) {
          rOut = 4.6 - ((y - 9) / 3) * 2.1;
        } else {
          rOut = y === 16 ? 2.9 : 2.35;
        }

        if (d > rOut) continue;
        // Hollow interior air chamber (y = 2..15)
        if (y <= 15 && d < Math.max(1.1, rOut - 1.4)) continue;

        g.set(x, y, z, porcelainGlaze(x, y, z, angle), 'glaze');
      }
    }
  }

  // Woven fabric neck tie cord beneath wax seal (y = 13)
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= 2.2 && d <= 3.25) {
        g.set(x, 13, z, tieCord(x, z), 'fabric');
      }
    }
  }

  // Dripping crimson glaze wax-sealed crown (y = 15..19)
  for (let y = 15; y <= 19; y += 1) {
    const rWax = y === 19 ? 2.1 : (y === 18 ? 2.9 : 3.25);
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (y >= 16 && d <= rWax) {
          g.set(x, y, z, waxSeal(x, y, z), 'glaze');
        } else if (y === 15 && d >= 2.1 && d <= 3.35) {
          g.set(x, y, z, waxSeal(x, y, z), 'glaze');
        }
      }
    }
  }
  // Uneven dripping wax tendrils running +1v down the neck
  const drips = [[6, 9, 14], [6, 9, 13], [3, 6, 14], [9, 6, 14], [9, 6, 13], [6, 3, 14]];
  for (const [dx, dz, dy] of drips) {
    g.set(dx, dy, dz, waxSeal(dx, dy, dz), 'glaze');
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src, pitch) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, pitch);
  for (let y = 0; y < dh; y += 1) {
    for (let z = 0; z < dd; z += 1) {
      for (let x = 0; x < dw; x += 1) {
        let best = 0;
        let bestMat = null;
        let bestW = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          for (let oz = 0; oz < 2; oz += 1) {
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const v = src.get(sx, sy, sz);
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1];
              const w = mk === 'tile' || mk === 'fabric' ? 2 : 1;
              if (w > bestW) { bestW = w; best = v & 0xffffff; bestMat = mk; }
            }
          }
        }
        if (bestMat) dg.set(x, y, z, best, bestMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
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
    dryShell: true,
    dryShellOnly: true,
    defaultRecipe: DEFAULT_RECIPE,
    fluidContainers,
  });
  return { ...handle, grid: g, furnishingMeta, fluidContainers, defaultRecipe: DEFAULT_RECIPE };
}

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }

export const entry = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  nameZh: DISPLAY_NAME_ZH,
  category: CATEGORY,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: DEFAULT_RECIPE,
  initialVolumeLiters: 0,
  fluidContainers,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
