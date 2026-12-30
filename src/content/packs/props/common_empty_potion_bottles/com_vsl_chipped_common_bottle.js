/**
 * @file src/content/packs/vessels/common_11_empty_potion_bottles/com_vsl_chipped_common_bottle.js
 * Wave COMMON-11 Slice 3 — Chipped Green Commoner Bottle (dry hollow shell)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_chipped_common_bottle';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const DEFAULT_RECIPE = 'amber_tavern_ale';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Chipped Green Commoner Bottle';
const DISPLAY_NAME_ZH = '缺口粗绿平民瓶';
const MATERIAL_KEYS = Object.freeze(['glass', 'thatch', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'bottle',
    capacity_ml: 330,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 18 * VOXEL_SIZE,
    min: Object.freeze([4 * VOXEL_SIZE, 2 * VOXEL_SIZE, 4 * VOXEL_SIZE]),
    max: Object.freeze([10 * VOXEL_SIZE, 17 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['vessel', 'bottle', 'common_everyday', 'dry_shell']),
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

function oliveGlass(x, y, z, rNorm) {
  const sheen = Math.sin(y * 0.45 + x * 0.35) * 14 + (rNorm > 0.88 ? 10 : -4);
  const tint = ((x * 3 + y * 5 + z * 2) % 5) * 3;
  return rgb(84 + sheen + tint, 118 + sheen + tint * 1.1, 62 + sheen * 0.7 + tint * 0.6);
}

function twineColor(x, y, z) {
  const twist = ((x + y + z) % 3) * 11;
  return rgb(154 + twist, 126 + twist * 0.85, 76 + twist * 0.6);
}

function corkColor(x, y, z) {
  const grain = Math.sin(x * 1.3 + z * 1.1 + y * 0.7) * 14;
  return rgb(152 + grain, 114 + grain * 0.8, 72 + grain * 0.6);
}

function buildGrid() {
  const W = 15, H = 22, D = 15;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 7, cz = 7;

  // Slightly asymmetrical olive-green commoner bottle with concave punt & hollow cavity
  for (let y = 0; y <= 18; y += 1) {
    let rOut;
    let cxShift = 0;
    if (y <= 1) {
      rOut = 5.4;
    } else if (y <= 9) {
      rOut = 5.8 + Math.sin(((y - 1) / 8) * Math.PI * 0.5) * 0.3;
    } else if (y <= 13) {
      const t = (y - 9) / 4;
      rOut = 6.1 - t * 3.1;
      cxShift = t * 0.35; // subtle hand-blown lean
    } else {
      rOut = y === 18 ? 3.4 : 2.9;
      cxShift = 0.35;
    }
    const rIn = y <= 1 ? 0 : Math.max(1.3, rOut - 1.5);

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot(x - (cx + cxShift), z - cz);
        if (d > rOut) continue;

        // Concave punt hollow underneath base (y = 0)
        if (y === 0 && d < 2.2) continue;

        // Hollow dry interior air cavity (y = 2..17)
        if (y >= 2 && y <= 17 && d < rIn) continue;

        // Authentic 1-2 voxel chipped lip notch on upper rim (+X, +Z)
        if (y === 18 && x >= 9 && z >= 8) continue;
        if (y === 17 && x === 10 && z >= 8) continue;

        g.set(x, y, z, oliveGlass(x, y, z, d / rOut), 'glass');
      }
    }
  }

  // Raised +1v twine thatch neck wrap (y = 14..16)
  for (let y = 14; y <= 16; y += 1) {
    const rWrap = 3.85;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot(x - (cx + 0.35), z - cz);
        if (d >= 2.85 && d <= rWrap) {
          g.set(x, y, z, twineColor(x, y, z), 'thatch');
        }
      }
    }
  }
  // Small tied twine tail knot on front-left side
  g.set(4, 14, 9, twineColor(4, 14, 9), 'thatch');
  g.set(4, 13, 9, twineColor(4, 13, 9), 'thatch');

  // Endgrain cork stopper seated in upper neck (y = 17..21) leaving chamber below hollow
  for (let y = 17; y <= 21; y += 1) {
    const rCork = y <= 18 ? 1.85 : 2.35;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot(x - (cx + 0.35), z - cz);
        if (d <= rCork) {
          // Preserve chipped rim visibility on +X,+Z edge
          if (y === 18 && x >= 9 && z >= 8) continue;
          g.set(x, y, z, corkColor(x, y, z), 'endgrain');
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
              const w = mk === 'endgrain' || mk === 'thatch' ? 2 : 1;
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
