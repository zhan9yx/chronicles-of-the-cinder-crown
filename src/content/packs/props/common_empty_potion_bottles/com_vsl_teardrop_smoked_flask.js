/**
 * @file src/content/packs/vessels/common_11_empty_potion_bottles/com_vsl_teardrop_smoked_flask.js
 * Wave COMMON-11 Slice 3 — Smoked-Glass Teardrop Flask (dry hollow shell)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_teardrop_smoked_flask';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const DEFAULT_RECIPE = 'ash_antidote';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Smoked-Glass Teardrop Flask';
const DISPLAY_NAME_ZH = '烟灰玻璃泪滴瓶';
const MATERIAL_KEYS = Object.freeze(['glass', 'thatch', 'brass', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'teardrop',
    capacity_ml: 200,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 16 * VOXEL_SIZE,
    min: Object.freeze([4 * VOXEL_SIZE, 3 * VOXEL_SIZE, 4 * VOXEL_SIZE]),
    max: Object.freeze([10 * VOXEL_SIZE, 15 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['vessel', 'flask', 'teardrop', 'common_everyday', 'dry_shell']),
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

function smokedGlass(x, y, z, rNorm) {
  const glint = Math.sin(y * 0.45 + x * 0.35) * 14 + (rNorm > 0.85 ? 12 : -5);
  return rgb(88 + glint, 94 + glint, 104 + glint);
}

function strawRing(x, y, z) {
  const braid = ((x + y * 2 + z) % 3) * 10;
  return rgb(172 + braid, 144 + braid * 0.85, 86 + braid * 0.6);
}

function brassWire(x, y) {
  const s = Math.sin((x + y) * 0.8) * 14;
  return rgb(208 + s, 168 + s * 0.8, 72 + s * 0.45);
}

function corkShade(x, y, z) {
  const g = Math.sin(x * 1.3 + z * 1.1 + y * 0.6) * 12;
  return rgb(148 + g, 110 + g * 0.8, 68 + g * 0.6);
}

function buildGrid() {
  const W = 15, H = 20, D = 15;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 7, cz = 7;

  // Raised +1v braided thatch straw ring stand grounded flush at y = 0..2
  for (let y = 0; y <= 2; y += 1) {
    const rOut = y === 1 ? 5.6 : 5.0;
    const rIn = y === 0 ? 2.6 : 3.2;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d >= rIn && d <= rOut) {
          g.set(x, y, z, strawRing(x, y, z), 'thatch');
        }
      }
    }
  }

  // Charcoal smoked-grey teardrop glass flask seated snugly inside ring stand
  for (let y = 1; y <= 16; y += 1) {
    let rOut;
    if (y === 1) rOut = 2.8;
    else if (y === 2) rOut = 4.4;
    else if (y <= 7) rOut = 5.6 + Math.sin(((y - 2) / 5) * Math.PI * 0.65) * 0.5;
    else if (y <= 13) rOut = 6.0 - ((y - 7) / 6) * 3.4;
    else rOut = y === 16 ? 2.9 : 2.35;

    const rIn = y <= 2 ? 0 : Math.max(1.15, rOut - 1.45);
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > rOut) continue;
        if (y >= 3 && y <= 15 && d < rIn) continue; // true hollow dry interior
        g.set(x, y, z, smokedGlass(x, y, z, d / rOut), 'glass');
      }
    }
  }

  // Brass wire neck collar & arched side bail handle
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= 2.25 && d <= 3.3) {
        g.set(x, 14, z, brassWire(x, 14), 'brass');
      }
    }
  }
  // Arched bail loop on +X side connecting down to the waist (strictly 6-connected)
  g.set(10, 14, 7, brassWire(10, 14), 'brass');
  g.set(11, 14, 7, brassWire(11, 14), 'brass');
  g.set(12, 14, 7, brassWire(12, 14), 'brass');
  g.set(12, 13, 7, brassWire(12, 13), 'brass');
  g.set(13, 13, 7, brassWire(13, 13), 'brass');
  g.set(13, 12, 7, brassWire(13, 12), 'brass');
  g.set(13, 11, 7, brassWire(13, 11), 'brass');
  g.set(13, 10, 7, brassWire(13, 10), 'brass');
  g.set(13, 9, 7, brassWire(13, 9), 'brass');
  g.set(13, 8, 7, brassWire(13, 8), 'brass');
  g.set(12, 8, 7, brassWire(12, 8), 'brass');
  g.set(11, 8, 7, brassWire(11, 8), 'brass');

  // Endgrain cork stopper seated in upper neck (y = 16..19)
  for (let y = 16; y <= 19; y += 1) {
    const rCork = y === 16 ? 1.45 : (y === 17 ? 1.75 : 2.05);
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
              const w = mk === 'brass' || mk === 'thatch' || mk === 'endgrain' ? 2 : 1;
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
