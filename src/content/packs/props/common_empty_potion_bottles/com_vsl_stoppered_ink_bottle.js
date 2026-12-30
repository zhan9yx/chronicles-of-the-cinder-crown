/**
 * @file src/content/packs/vessels/common_11_empty_potion_bottles/com_vsl_stoppered_ink_bottle.js
 * COMMON-11 Slice 4: Flat-Base Glass Writing Ink Bottle (`平底玻璃墨水瓶`).
 * Dry hollow vessel shell (`Rule #9`): 100% dry empty cavity, zero ink voxels.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_stoppered_ink_bottle';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const DEFAULT_RECIPE = 'oak_gall_ink';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Flat-Base Glass Writing Ink Bottle';
const DISPLAY_NAME_ZH = '平底玻璃墨水瓶';
const MATERIAL_KEYS = Object.freeze(['glass', 'fabric', 'glaze', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'inkwell',
    capacity_ml: 60,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 11 * VOXEL_SIZE,
    min: Object.freeze([-3 * VOXEL_SIZE, 2 * VOXEL_SIZE, -3 * VOXEL_SIZE]),
    max: Object.freeze([3 * VOXEL_SIZE, 8 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['vessel', 'inkwell', 'glass', 'dry_shell', 'common_everyday']),
    mounts: Object.freeze(['tabletop', 'desk', 'shelf']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  materialKeys: MATERIAL_KEYS,
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mixHex(c0, c1, t) {
  const u = clamp(t, 0, 1);
  const r = Math.round(((c0 >> 16) & 255) * (1 - u) + ((c1 >> 16) & 255) * u);
  const g = Math.round(((c0 >> 8) & 255) * (1 - u) + ((c1 >> 8) & 255) * u);
  const b = Math.round((c0 & 255) * (1 - u) + (c1 & 255) * u);
  return (r << 16) | (g << 8) | b;
}

function downsampleLod1(src, vs) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, vs);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(dst.materialKeys.map((k, i) => [k, i + 1]));
  for (let y = 0; y < src.dimY; y += 2) {
    for (let z = 0; z < src.dimZ; z += 2) {
      for (let x = 0; x < src.dimX; x += 2) {
        let pick = 0;
        let pickMat = null;
        for (let dy = 0; dy < 2; dy++) {
          const sy = y + dy; if (sy >= src.dimY) continue;
          for (let dz = 0; dz < 2; dz++) {
            const sz = z + dz; if (sz >= src.dimZ) continue;
            for (let dx = 0; dx < 2; dx++) {
              const sx = x + dx; if (sx >= src.dimX) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1] || MATERIAL_KEYS[0];
              if (!pick || mk === 'glaze' || mk === 'fabric') {
                pick = v;
                pickMat = mk;
              }
            }
          }
        }
        if (pick) dst.set(x >> 1, y >> 1, z >> 1, pick & 0xffffff, pickMat);
      }
    }
  }
  return dst;
}

function octGlassColor(x, y, z, cx, cz) {
  const dark = 0x263240;
  const mid = 0x45586c;
  const hi = 0x8ea6be;
  const ang = Math.atan2(z - cz, x - cx);
  const facet = Math.sin(ang * 4.0) * 0.5 + 0.5;
  const sun = Math.sin(ang + 0.9) * 0.5 + 0.5;
  let c = mixHex(dark, mid, clamp(0.28 + sun * 0.44 + (y / 12) * 0.25, 0, 1));
  c = mixHex(c, hi, clamp(facet * 0.28 + sun * 0.22 - 0.16, 0, 1));
  return c;
}

function buildGrid() {
  const W = 16;
  const H = 16;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 7.5;
  const cz = 7.5;

  // Squat octagonal flat-base dark glass inkwell (100% dry empty cavity!)
  for (let y = 0; y <= 11; y++) {
    let rad = 5.2;
    let inRad = 3.2;
    if (y === 0) { rad = 5.5; inRad = 0; }
    else if (y === 1) { rad = 5.3; inRad = 0; }
    else if (y === 7) { rad = 4.6; inRad = 2.8; }
    else if (y === 8) { rad = 3.6; inRad = 2.1; }
    else if (y === 9) { rad = 2.8; inRad = 1.6; }
    else if (y === 10) { rad = 2.8; inRad = 1.6; }
    else if (y === 11) { rad = 3.3; inRad = 1.8; }

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        // Octagonal norm: max(ax, az, (ax + az) / 1.414)
        const oct = Math.max(ax, az, (ax + az) * 0.72);
        if (oct > rad || (inRad > 0 && oct < inRad)) continue;
        g.set(x, y, z, octGlassColor(x, y, z, cx, cz), 'glass');
      }
    }
  }

  // Molded +1-voxel pen-rest ledge projecting along +Z front shoulder (y = 1..2, z = 12..14)
  for (let z = 12; z <= 14; z++) {
    for (let x = 5; x <= 10; x++) {
      g.set(x, 0, z, octGlassColor(x, 0, z, cx, cz), 'glass');
      g.set(x, 1, z, octGlassColor(x, 1, z, cx, cz), 'glass');
      // Raised nib cradle walls on left/right edges
      if ((x === 5 || x === 10) && z >= 13) {
        g.set(x, 2, z, octGlassColor(x, 2, z, cx, cz), 'glass');
      }
    }
  }

  // +1-voxel cream FABRIC blotter label stepped proud on front face (y = 3..6, z = 13)
  for (let y = 3; y <= 6; y++) {
    for (let x = 5; x <= 10; x++) {
      const border = x === 5 || x === 10 || y === 3 || y === 6;
      const col = border ? mixHex(0xb8a382, 0xceb996, (x - 5) / 5) : mixHex(0xe3d6bd, 0xf2e8d4, (y - 3) / 3);
      g.set(x, y, 13, col, 'fabric');
    }
  }

  // Endgrain cork seated in upper neck (y = 11..12) + crimson glaze wax-dip cap (y = 12..14)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r <= 1.85) {
        g.set(x, 11, z, mixHex(0x8a6642, 0xaa835a, r / 2), 'endgrain');
        g.set(x, 12, z, mixHex(0x9a744e, 0xb89066, r / 2), 'endgrain');
      }
      if (r <= 2.35 && r > 1.6) {
        const ang = Math.atan2(z - cz, x - cx);
        if (Math.sin(ang * 4) > -0.25) {
          g.set(x, 12, z, mixHex(0x7c1c1e, 0xb02e2e, Math.sin(ang + 0.5) * 0.5 + 0.5), 'glaze');
        }
      }
      if (r <= 2.15) {
        const ang = Math.atan2(z - cz, x - cx);
        g.set(x, 13, z, mixHex(0x8a2022, 0xc23836, clamp(0.3 + Math.sin(ang + 0.7) * 0.45, 0, 1)), 'glaze');
      }
      if (r <= 1.5) {
        g.set(x, 14, z, mixHex(0xa82a2a, 0xd44642, 0.5), 'glaze');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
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
    dryShell,
    dryShellOnly,
    initialVolumeLiters,
    defaultRecipe,
    fluidContainers,
  });
  return { ...handle, grid: g, furnishingMeta };
}

export function buildVisual(opts) { return build(ITEM_ID, opts); }
export function createInstance(opts) { return build(ITEM_ID, opts); }

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
