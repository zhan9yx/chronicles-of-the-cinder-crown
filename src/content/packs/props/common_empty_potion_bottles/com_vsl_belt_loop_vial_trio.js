/**
 * @file src/content/packs/vessels/common_11_empty_potion_bottles/com_vsl_belt_loop_vial_trio.js
 * Wave COMMON-11 Slice 3 — Leather Belt Three-Vial Holder Shell (dry hollow shell)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_belt_loop_vial_trio';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const DEFAULT_RECIPE = 'red_healing_tonic';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Leather Belt Three-Vial Holder Shell';
const DISPLAY_NAME_ZH = '皮扣三联空药瓶组';
const MATERIAL_KEYS = Object.freeze(['fur', 'glass', 'brass', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'vial_rack',
    capacity_ml: 180,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 12 * VOXEL_SIZE,
    min: Object.freeze([2 * VOXEL_SIZE, 2 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
    max: Object.freeze([22 * VOXEL_SIZE, 11 * VOXEL_SIZE, 7 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['vessel', 'vial_rack', 'belt_holder', 'common_everyday', 'dry_shell']),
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

function stitchedLeather(x, y, z, accent = 0) {
  const g = Math.sin(x * 0.8 + y * 0.6 + z * 0.9) * 10 + accent * 14;
  return rgb(92 + g, 60 + g * 0.78, 42 + g * 0.6);
}

function brassHardware(x, y) {
  const s = Math.sin((x + y) * 0.8) * 14;
  return rgb(212 + s, 170 + s * 0.8, 72 + s * 0.45);
}

function vialGlass(idx, x, y) {
  const s = Math.sin(y * 0.6 + x * 0.5) * 14;
  if (idx === 0) return rgb(214 + s, 186 + s, 192 + s); // pale rose-clear
  if (idx === 1) return rgb(186 + s, 214 + s, 196 + s); // pale sage-clear
  return rgb(218 + s, 206 + s, 178 + s);                // pale amber-clear
}

function corkShade(x, y, z) {
  const g = Math.cos(x * 1.3 + z * 1.1 + y * 0.7) * 12;
  return rgb(148 + g, 110 + g * 0.8, 68 + g * 0.6);
}

function buildGrid() {
  const W = 25, H = 16, D = 11;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Stitched leather backing belt plate & lower cradle base (grounded y = 0)
  for (let y = 0; y <= 10; y += 1) {
    for (let x = 1; x <= 23; x += 1) {
      // Lower flat tray base cradling all 3 vials solidly
      if (y <= 1) {
        for (let z = 2; z <= 8; z += 1) {
          g.set(x, y, z, stitchedLeather(x, y, z, y === 0 ? -0.4 : 0.2), 'fur');
        }
      }
      // Curved rear belt backing panel (z = 1..2)
      g.set(x, y, 2, stitchedLeather(x, y, 2, y % 4 === 0 ? 0.5 : 0), 'fur');
      if (y >= 3 && y <= 8) {
        g.set(x, y, 1, stitchedLeather(x, y, 1, -0.3), 'fur');
      }
    }
  }

  // Brass side belt buckle rings & stitched rivets
  for (let y = 4; y <= 8; y += 1) {
    g.set(0, y, 2, brassHardware(0, y), 'brass');
    g.set(24, y, 2, brassHardware(24, y), 'brass');
  }
  g.set(1, 4, 2, brassHardware(1, 4), 'brass');
  g.set(1, 8, 2, brassHardware(1, 8), 'brass');
  g.set(23, 4, 2, brassHardware(23, 4), 'brass');
  g.set(23, 8, 2, brassHardware(23, 8), 'brass');

  // 3 distinct hollow glass vials side-by-side in stitched leather loops
  const centers = [5, 12, 19];
  for (let idx = 0; idx < centers.length; idx += 1) {
    const cx = centers[idx];
    const cz = 5;

    // Stitched leather pocket collar loop hugging each vial (y = 3..7)
    for (let y = 3; y <= 7; y += 1) {
      const isBeltBand = y === 4 || y === 6;
      if (!isBeltBand && y === 5) continue;
      for (let z = 2; z <= 9; z += 1) {
        for (let x = cx - 3; x <= cx + 3; x += 1) {
          const d = Math.hypot(x - cx, z - cz);
          if (d >= 2.7 && d <= 3.75) {
            g.set(x, y, z, stitchedLeather(x, y, z, isBeltBand ? 0.5 : 0), 'fur');
          }
        }
      }
    }
    // Small brass front rivet stud on each pocket strap
    g.set(cx, 6, 9, brassHardware(cx, 6), 'brass');

    // Hollow empty glass vial sitting flush on cradle y = 2..12
    for (let y = 2; y <= 12; y += 1) {
      const rOut = y <= 8 ? 2.65 : (y === 9 ? 2.35 : (y === 12 ? 2.1 : 1.75));
      const rIn = y === 2 ? 0 : (y === 9 ? 1.05 : Math.max(0.85, rOut - 1.05));
      for (let z = 2; z <= 8; z += 1) {
        for (let x = cx - 3; x <= cx + 3; x += 1) {
          const d = Math.hypot(x - cx, z - cz);
          if (d > rOut) continue;
          if (y >= 3 && y <= 11 && d < rIn) continue; // true hollow dry interior
          g.set(x, y, z, vialGlass(idx, x, y), 'glass');
        }
      }
    }

    // Endgrain cork stopper seated in upper neck (y = 12..15)
    for (let y = 12; y <= 15; y += 1) {
      const rCork = y <= 12 ? 1.0 : 1.35;
      for (let z = 3; z <= 7; z += 1) {
        for (let x = cx - 2; x <= cx + 2; x += 1) {
          if (Math.hypot(x - cx, z - cz) <= rCork) {
            g.set(x, y, z, corkShade(x, y, z), 'endgrain');
          }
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
