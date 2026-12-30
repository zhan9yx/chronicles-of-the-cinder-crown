/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_pen_stone_water_trough_dry.js
 * COMMON-13 Slice 4: Hollowed Fieldstone Stock Trough Shell (毛石饮水槽干壳).
 * - Exact VOXEL_SIZE = 0.0625, category = 'prop', dryShellOnly = true (Rule #9).
 * - Deep 100% dry empty hollow interior cavity (zero water voxels), chamfered rim,
 *   ashlar corner quoins, and iron drain plug boss.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_pen_stone_water_trough_dry';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const DEFAULT_RECIPE = 'well_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Hollowed Fieldstone Stock Trough Shell';
const DISPLAY_NAME_ZH = '毛石饮水槽干壳';
const MATERIAL_KEYS = Object.freeze(['stone', 'ashlar', 'iron']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'long_trough',
    capacity_ml: 180000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 10 * VOXEL_SIZE,
    min: Object.freeze([-14 * VOXEL_SIZE, 3 * VOXEL_SIZE, -4 * VOXEL_SIZE]),
    max: Object.freeze([14 * VOXEL_SIZE, 10 * VOXEL_SIZE, 4 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'trough', 'stone', 'livestock', 'dry_shell', 'common_everyday']),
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

function stoneShade(x, y, z, interior) {
  const n = Math.sin(x * 1.15 + y * 1.7 + z * 1.45) * 0.5 + 0.5;
  const fine = Math.cos(x * 2.3 - z * 2.1 + y * 0.9) * 0.5 + 0.5;
  const dark = interior ? 0x45494b : 0x56595b;
  const mid = interior ? 0x626769 : 0x767a7c;
  const light = interior ? 0x7b8081 : 0x979b9c;
  let c = mixHex(dark, mid, clamp(n * 0.7 + fine * 0.3, 0, 1));
  c = mixHex(c, light, clamp(y / 11 + fine * 0.25 - 0.35, 0, 1));
  if (y <= 1 && !interior) c = mixHex(c, 0x555b46, 0.24);
  return c;
}

function ashlarShade(x, y, z) {
  const n = Math.sin(x * 0.8 + y * 2.0 + z * 0.95) * 0.5 + 0.5;
  return mixHex(0x7c7f7c, 0xb2b3ab, clamp(n * 0.65 + (y / 11) * 0.35, 0, 1));
}

function ironShade(x, y, z) {
  const n = Math.sin(x * 1.9 + y * 1.3 + z * 2.1) * 0.5 + 0.5;
  return mixHex(0x282b2e, 0x52575c, clamp(n * 0.7 + 0.15, 0, 1));
}

function buildGrid() {
  const W = 34; // 2.125m
  const H = 11; // 0.6875m
  const D = 14; // 0.875m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));

  // Solid base plinth (y = 0..2), slightly inset ends for hand-dressed look
  for (let z = 1; z <= 12; z++) {
    for (let x = 1; x <= 32; x++) {
      // Corner chamfers on base
      const corner = (x === 1 || x === 32) && (z === 1 || z === 12);
      if (corner) continue;
      for (let y = 0; y <= 2; y++) {
        const isFoot = y <= 1 && (x <= 5 || x >= 28 || z <= 2 || z >= 11);
        g.set(x, y, z, isFoot ? ashlarShade(x, y, z) : stoneShade(x, y, z, false), isFoot ? 'ashlar' : 'stone');
      }
    }
  }

  // Grounded stone corner blocks extending to outer edge y = 0..1
  for (const [cx0, cx1] of [[0, 4], [29, 33]]) {
    for (const [cz0, cz1] of [[0, 3], [10, 13]]) {
      for (let y = 0; y <= 1; y++) {
        for (let z = cz0; z <= cz1; z++) {
          for (let x = cx0; x <= cx1; x++) {
            const out = (x === 0 || x === 33) && (z === 0 || z === 13);
            if (out) continue;
            g.set(x, y, z, ashlarShade(x, y, z), 'ashlar');
          }
        }
      }
    }
  }

  // Thick hollowed basin walls (y = 3..10)
  // Interior hollow dry cavity: x = 3..30 (28), z = 3..10 (8), y = 3..10 (8) -> 1792 air voxels
  for (let y = 3; y <= 10; y++) {
    for (let z = 1; z <= 12; z++) {
      for (let x = 1; x <= 32; x++) {
        const inInteriorX = x >= 3 && x <= 30;
        const inInteriorZ = z >= 3 && z <= 10;
        if (inInteriorX && inInteriorZ) continue; // Rule #9: 100% dry air!

        // Exterior chamfer on vertical corners
        const extCorner = (x === 1 || x === 32) && (z === 1 || z === 12);
        if (extCorner) continue;

        // Top rim overhang molding at y = 9..10
        const onInteriorFace = (x === 3 || x === 30) && inInteriorZ || (z === 3 || z === 10) && inInteriorX;
        const isRimBand = y === 9;
        const mat = (y >= 9 || isRimBand) ? 'ashlar' : 'stone';
        const color = mat === 'ashlar' ? ashlarShade(x, y, z) : stoneShade(x, y, z, onInteriorFace);
        g.set(x, y, z, color, mat);
      }
    }
  }

  // +1-voxel chamfered upper stone lip protruding outward at y = 9
  for (let x = 2; x <= 31; x++) {
    g.set(x, 9, 0, ashlarShade(x, 9, 0), 'ashlar');
    g.set(x, 9, 13, ashlarShade(x, 9, 13), 'ashlar');
    // Subtle tool-dressed stone bosses along middle body
    if (x % 6 === 0) {
      g.set(x, 5, 0, stoneShade(x, 5, 0, false), 'stone');
      g.set(x, 5, 13, stoneShade(x, 5, 13, false), 'stone');
    }
  }
  for (let z = 2; z <= 11; z++) {
    g.set(0, 9, z, ashlarShade(0, 9, z), 'ashlar');
    g.set(33, 9, z, ashlarShade(33, 9, z), 'ashlar');
  }

  // Ashlar quoin corner relief blocks (proud +1v on sides at alternating courses)
  for (const [qy0, qy1] of [[3, 4], [7, 8]]) {
    for (let y = qy0; y <= qy1; y++) {
      for (const qx of [1, 2, 31, 32]) {
        g.set(qx, y, 0, ashlarShade(qx, y, 0), 'ashlar');
        g.set(qx, y, 13, ashlarShade(qx, y, 13), 'ashlar');
      }
      for (const qz of [1, 2, 11, 12]) {
        g.set(0, y, qz, ashlarShade(0, y, qz), 'ashlar');
        g.set(33, y, qz, ashlarShade(33, y, qz), 'ashlar');
      }
    }
  }

  // Dry basin floor chiseled texture (y = 2)
  for (let z = 3; z <= 10; z++) {
    for (let x = 3; x <= 30; x++) {
      g.set(x, 2, z, stoneShade(x, 2, z, true), 'stone');
    }
  }

  // Iron drain plug boss on +X end (x = 32..33, y = 3..4, z = 6..7)
  for (let y = 3; y <= 4; y++) {
    for (let z = 5; z <= 8; z++) {
      if ((y === 3 || y === 4) && (z === 5 || z === 8)) continue;
      g.set(33, y, z, ironShade(33, y, z), 'iron');
    }
  }
  // Collar flange
  g.set(32, 3, 5, ironShade(32, 3, 5), 'iron');
  g.set(32, 4, 5, ironShade(32, 4, 5), 'iron');
  g.set(32, 3, 8, ironShade(32, 3, 8), 'iron');
  g.set(32, 4, 8, ironShade(32, 4, 8), 'iron');
  g.set(32, 5, 6, ironShade(32, 5, 6), 'iron');
  g.set(32, 5, 7, ironShade(32, 5, 7), 'iron');
  // Interior iron drain grate rim at floor edge (x = 30, y = 3, z = 6..7)
  g.set(30, 3, 6, ironShade(30, 3, 6), 'iron');
  g.set(30, 3, 7, ironShade(30, 3, 7), 'iron');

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
