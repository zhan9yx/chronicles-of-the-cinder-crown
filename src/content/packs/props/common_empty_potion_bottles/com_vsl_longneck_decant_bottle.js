/**
 * @file src/content/packs/vessels/common_11_empty_potion_bottles/com_vsl_longneck_decant_bottle.js
 * Wave COMMON-11 Slice 3 — Long-Neck Clear Decanting Bottle (dry hollow shell)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_longneck_decant_bottle';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const DEFAULT_RECIPE = 'apple_cider';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Long-Neck Clear Decanting Bottle';
const DISPLAY_NAME_ZH = '长颈清玻璃分装瓶';
const MATERIAL_KEYS = Object.freeze(['glass', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'bottle',
    capacity_ml: 450,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 24 * VOXEL_SIZE,
    min: Object.freeze([3 * VOXEL_SIZE, 2 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
    max: Object.freeze([13 * VOXEL_SIZE, 22 * VOXEL_SIZE, 13 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['vessel', 'bottle', 'decanter', 'common_everyday', 'dry_shell']),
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

function clearGlass(x, y, z, rNorm) {
  const glint = Math.sin(y * 0.38 + x * 0.4) * 14 + (rNorm > 0.85 ? 12 : -4);
  const hue = ((x + y * 2 + z) % 4) * 3;
  return rgb(184 + glint + hue, 212 + glint + hue, 224 + glint + hue * 0.8);
}

function stopperWood(x, y, z) {
  const grain = Math.cos(x * 1.1 + y * 0.8 + z * 1.2) * 14;
  return rgb(134 + grain, 98 + grain * 0.8, 62 + grain * 0.6);
}

function buildGrid() {
  const W = 17, H = 27, D = 17;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 8, cz = 8;

  // Broad squat rounded base tapering into a tall graceful decanting neck
  for (let y = 0; y <= 23; y += 1) {
    let rOut;
    if (y === 0) rOut = 6.2;
    else if (y <= 6) rOut = 7.1 + Math.sin(((y - 1) / 5) * Math.PI) * 0.6;
    else if (y <= 12) rOut = 7.1 - ((y - 6) / 6) * 4.2;
    else if (y <= 22) rOut = 2.6;
    else rOut = 3.2;

    // +1v blown glass collar rings on neck
    if (y === 15 || y === 19 || y === 22) rOut += 0.9;

    const rIn = y <= 1 ? 0 : Math.max(1.2, (y <= 12 ? rOut - 1.6 : 1.35));
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > rOut) continue;
        if (y === 0 && d < 2.6) continue; // subtle punt
        if (y >= 2 && y <= 22 && d < rIn) continue; // true hollow dry interior
        g.set(x, y, z, clearGlass(x, y, z, d / rOut), 'glass');
      }
    }
  }

  // Faceted T-head endgrain wooden stopper
  for (let y = 22; y <= 26; y += 1) {
    const rStop = y <= 23 ? 1.55 : (y === 24 ? 2.5 : (y === 25 ? 2.9 : 2.1));
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rStop) {
          g.set(x, y, z, stopperWood(x, y, z), 'endgrain');
        }
      }
    }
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
              const w = mk === 'endgrain' ? 2 : 1;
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
