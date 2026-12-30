/**
 * @file src/content/packs/vessels/common_11_empty_potion_bottles/com_vsl_cobalt_night_phial.js
 * Wave COMMON-11 Slice 3 — Cobalt-Blue Glass Sleep Phial (dry hollow shell)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_cobalt_night_phial';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const DEFAULT_RECIPE = 'lavender_tea';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Cobalt-Blue Glass Sleep Phial';
const DISPLAY_NAME_ZH = '钴蓝安神玻璃小瓶';
const MATERIAL_KEYS = Object.freeze(['glass', 'brass', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'phial',
    capacity_ml: 100,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 15 * VOXEL_SIZE,
    min: Object.freeze([3 * VOXEL_SIZE, 2 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
    max: Object.freeze([9 * VOXEL_SIZE, 14 * VOXEL_SIZE, 9 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['vessel', 'phial', 'common_everyday', 'dry_shell']),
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

function cobaltGlass(x, y, z, angle) {
  const flute = Math.cos(angle * 8) * 14;
  const vert = Math.sin(y * 0.5) * 12;
  return rgb(36 + flute * 0.45 + vert * 0.4, 72 + flute * 0.8 + vert * 0.7, 178 + flute + vert);
}

function brassShade(x, y) {
  const s = Math.sin((x + y) * 0.9) * 16;
  return rgb(206 + s, 166 + s * 0.8, 72 + s * 0.5);
}

function corkShade(x, y, z) {
  const g = Math.sin(x * 1.4 + z * 1.1 + y * 0.6) * 12;
  return rgb(146 + g, 108 + g * 0.8, 68 + g * 0.6);
}

function buildGrid() {
  const W = 13, H = 19, D = 13;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 6, cz = 6;

  // Octagonal fluted cobalt-blue glass sleep phial
  for (let y = 0; y <= 15; y += 1) {
    const isFoot = y === 0;
    const isBody = y >= 1 && y <= 9;
    const isShoulder = y >= 10 && y <= 11;
    const isLip = y === 15;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const angle = Math.atan2(dz, dx);
        const octFactor = 1 / Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle)), (Math.abs(dx) + Math.abs(dz)) / Math.max(0.001, Math.hypot(dx, dz)) * 0.72);
        const baseD = Math.hypot(dx, dz);
        const dFacet = baseD / Math.max(0.85, Math.min(1.12, octFactor));

        let rOut;
        if (isFoot) rOut = 4.5;
        else if (isBody) rOut = 4.9 + (Math.cos(angle * 8) > 0.35 ? 0.6 : 0);
        else if (isShoulder) rOut = 4.7 - (y - 9) * 1.05;
        else if (isLip) rOut = 3.0;
        else rOut = 2.55;

        if (dFacet > rOut) continue;
        // Hollow interior chamber (y = 2..14)
        if (y >= 2 && y <= 14 && baseD < Math.max(1.2, rOut - 1.45)) continue;

        g.set(x, y, z, cobaltGlass(x, y, z, angle), 'glass');
      }
    }
  }

  // Raised +1v brass collar band around neck (y = 12..13)
  for (let y = 12; y <= 13; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d >= 2.4 && d <= 3.5) {
          g.set(x, y, z, brassShade(x, y), 'brass');
        }
      }
    }
  }

  // Tapered endgrain cork stopper (y = 15..18)
  for (let y = 15; y <= 18; y += 1) {
    const rCork = y <= 15 ? 1.55 : (y === 16 ? 1.85 : 2.1);
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= rCork) {
          g.set(x, y, z, corkShade(x, y, z), 'endgrain');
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
              const w = mk === 'brass' || mk === 'endgrain' ? 2 : 1;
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
