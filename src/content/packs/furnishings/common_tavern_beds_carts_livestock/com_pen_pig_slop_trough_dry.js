/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_pen_pig_slop_trough_dry.js
 * COMMON-13 Slice 4: Low Iron-Bound Hog Feed Trough Shell (铁箍低矮食槽干壳).
 * - Exact VOXEL_SIZE = 0.0625, category = 'prop', dryShellOnly = true (Rule #9).
 * - Low heavy timber & endgrain hog trough with anti-tip cross-cleats,
 *   3 transverse iron anti-climb divider bars, and 100% dry empty cavity.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_pen_pig_slop_trough_dry';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const DEFAULT_RECIPE = 'plain_oat_porridge';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Low Iron-Bound Hog Feed Trough Shell';
const DISPLAY_NAME_ZH = '铁箍低矮食槽干壳';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'low_trough',
    capacity_ml: 65000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 6 * VOXEL_SIZE,
    min: Object.freeze([-10 * VOXEL_SIZE, 2 * VOXEL_SIZE, -2.5 * VOXEL_SIZE]),
    max: Object.freeze([10 * VOXEL_SIZE, 6 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'trough', 'hog', 'livestock', 'dry_shell', 'common_everyday']),
    mounts: Object.freeze(['floor']),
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
              if (!pick || mk === 'iron') {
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

function timberShade(x, y, z, interior) {
  const w = Math.sin(x * 0.75 + y * 1.15 + z * 0.85) * 0.5 + 0.5;
  const dark = interior ? 0x452e1c : 0x563922;
  const mid = interior ? 0x67472c : 0x805735;
  const light = interior ? 0x825b3b : 0xa17349;
  let c = mixHex(dark, mid, clamp(w * 0.7 + (y / 7) * 0.3, 0, 1));
  c = mixHex(c, light, clamp(w - 0.35, 0, 1));
  return c;
}

function endgrainShade(x, y, z) {
  const r = Math.sin(y * 2.0 + z * 1.6 + x * 0.5) * 0.5 + 0.5;
  return mixHex(0x5c3e25, 0xa3774e, clamp(r * 0.7 + 0.18, 0, 1));
}

function ironShade(x, y, z) {
  const n = Math.sin(x * 1.85 + y * 1.35 + z * 2.05) * 0.5 + 0.5;
  return mixHex(0x26292c, 0x4e5459, clamp(n * 0.7 + 0.18, 0, 1));
}

function buildGrid() {
  const W = 26; // 1.625m
  const H = 7;  // 0.4375m
  const D = 11; // 0.6875m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));

  // Anti-tip cross-cleat skids at x = 3..4 and x = 21..22 (y = 0, full depth z = 0..10)
  for (const [cx0, cx1] of [[3, 4], [21, 22]]) {
    for (let x = cx0; x <= cx1; x++) {
      for (let z = 0; z <= 10; z++) {
        g.set(x, 0, z, timberShade(x, 0, z, false), 'timber');
      }
      g.set(x, 0, 0, endgrainShade(x, 0, 0), 'endgrain');
      g.set(x, 0, 10, endgrainShade(x, 0, 10), 'endgrain');
    }
  }

  // Heavy dry trough floor (y = 1, x = 2..23, z = 2..8)
  for (let x = 2; x <= 23; x++) {
    for (let z = 2; z <= 8; z++) {
      g.set(x, 1, z, timberShade(x, 1, z, true), 'timber');
    }
  }

  // Splayed low timber side walls (y = 2..6)
  // Interior hollow dry cavity: x = 3..22 (20), z = 3..7 (5), y = 2..5 (4) -> >= 400 air voxels!
  for (let y = 2; y <= 6; y++) {
    const zMin = y <= 3 ? 2 : 1;
    const zMax = D - 1 - zMin;
    for (let x = 2; x <= 23; x++) {
      g.set(x, y, zMin, timberShade(x, y, zMin, false), 'timber');
      g.set(x, y, zMax, timberShade(x, y, zMax, false), 'timber');
      // Continuous step shoulder at y = 4
      if (y === 4 || y === 6) {
        g.set(x, y, zMin + 1, timberShade(x, y, zMin + 1, true), 'timber');
        g.set(x, y, zMax - 1, timberShade(x, y, zMax - 1, true), 'timber');
      }
    }
    // Thick endgrain end-cheeks at x = 1..2 and x = 23..24
    for (let z = zMin; z <= zMax; z++) {
      g.set(1, y, z, endgrainShade(1, y, z), 'endgrain');
      g.set(2, y, z, timberShade(2, y, z, true), 'timber');
      g.set(23, y, z, timberShade(23, y, z, true), 'timber');
      g.set(24, y, z, endgrainShade(24, y, z), 'endgrain');
    }
  }

  // +1-voxel forged iron end-bands & corner brackets
  for (const ix of [2, 23]) {
    for (let y = 1; y <= 6; y++) {
      const zMin = y <= 3 ? 1 : 0;
      const zMax = D - 1 - zMin;
      g.set(ix, y, zMin, ironShade(ix, y, zMin), 'iron');
      g.set(ix, y, zMax, ironShade(ix, y, zMax), 'iron');
    }
    const endX = ix === 2 ? 0 : 25;
    for (let z = 2; z <= 8; z++) {
      g.set(endX, 3, z, ironShade(endX, 3, z), 'iron');
      g.set(endX, 5, z, ironShade(endX, 5, z), 'iron');
    }
  }

  // 3 transverse iron anti-climb divider bars across the open top (y = 6, z = 1..9)
  for (const bx of [7, 12, 18]) {
    for (let z = 1; z <= 9; z++) {
      g.set(bx, 6, z, ironShade(bx, 6, z), 'iron');
    }
    // Side bolt flanges
    g.set(bx, 5, 0, ironShade(bx, 5, 0), 'iron');
    g.set(bx, 5, 10, ironShade(bx, 5, 10), 'iron');
    g.set(bx, 6, 0, ironShade(bx, 6, 0), 'iron');
    g.set(bx, 6, 10, ironShade(bx, 6, 10), 'iron');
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
    dryShell: true,
    dryShellOnly: true,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    fluidContainers,
  });
  return { ...handle, grid: g, furnishingMeta };
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  atomicSpec,
  furnishingMeta,
  build,
});

export default entry;
