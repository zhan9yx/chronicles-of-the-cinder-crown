/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_pen_plank_water_trough_dry.js
 * COMMON-13 Slice 4: Pitch-Caulked Plank Water Trough Shell (沥青缝木槽干壳).
 * - Exact VOXEL_SIZE = 0.0625, category = 'prop', dryShellOnly = true (Rule #9).
 * - Splayed coopered timber plank sides, dark pitch-caulked glaze seam strips,
 *   +1-voxel iron tie-rods & corner brackets, trestle feet, 100% dry empty cavity.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_pen_plank_water_trough_dry';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const DEFAULT_RECIPE = 'well_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const DISPLAY_NAME_EN = 'Pitch-Caulked Plank Water Trough Shell';
const DISPLAY_NAME_ZH = '沥青缝木槽干壳';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'glaze', 'iron']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'long_trough',
    capacity_ml: 140000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 10 * VOXEL_SIZE,
    min: Object.freeze([-13 * VOXEL_SIZE, 4 * VOXEL_SIZE, -4 * VOXEL_SIZE]),
    max: Object.freeze([13 * VOXEL_SIZE, 10 * VOXEL_SIZE, 4 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'trough', 'timber', 'livestock', 'dry_shell', 'common_everyday']),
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
  const wave = Math.sin(x * 0.55 + y * 1.1 + z * 0.7) * 0.5 + 0.5;
  const dark = interior ? 0x4b3320 : 0x5c3e26;
  const mid = interior ? 0x6f4d32 : 0x865d3b;
  const light = interior ? 0x896444 : 0xa6774d;
  let c = mixHex(dark, mid, clamp(wave * 0.7 + (y / 11) * 0.3, 0, 1));
  c = mixHex(c, light, clamp(wave - 0.32, 0, 1));
  return c;
}

function endgrainShade(x, y, z) {
  const r = Math.sin(y * 1.8 + z * 1.5 + x * 0.4) * 0.5 + 0.5;
  return mixHex(0x63442a, 0xa87c52, clamp(r * 0.75 + 0.15, 0, 1));
}

function pitchShade(x, y, z) {
  const n = Math.sin(x * 1.7 + y * 0.9 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x161414, 0x2c2825, clamp(n, 0, 1));
}

function ironShade(x, y, z) {
  const n = Math.sin(x * 1.8 + y * 1.4 + z * 2.1) * 0.5 + 0.5;
  return mixHex(0x282b2e, 0x51565b, clamp(n * 0.7 + 0.18, 0, 1));
}

function buildGrid() {
  const W = 32; // 2.0m
  const H = 11; // 0.6875m
  const D = 13; // 0.8125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));

  // Trestle feet (x = 4..6 and x = 25..27, y = 0..2)
  for (const [tx0, tx1] of [[4, 6], [25, 27]]) {
    for (let x = tx0; x <= tx1; x++) {
      for (let z = 1; z <= 11; z++) {
        g.set(x, 0, z, timberShade(x, 0, z, false), 'timber');
        if (z >= 2 && z <= 10) {
          g.set(x, 1, z, timberShade(x, 1, z, false), 'timber');
          g.set(x, 2, z, timberShade(x, 2, z, false), 'timber');
        }
      }
      g.set(x, 0, 1, endgrainShade(x, 0, 1), 'endgrain');
      g.set(x, 0, 11, endgrainShade(x, 0, 11), 'endgrain');
    }
  }
  // Longitudinal stretcher beam uniting trestles (y = 1..2, z = 5..7)
  for (let x = 6; x <= 25; x++) {
    for (let z = 5; z <= 7; z++) {
      g.set(x, 1, z, timberShade(x, 1, z, false), 'timber');
      if (z === 6) g.set(x, 2, z, timberShade(x, 2, z, false), 'timber');
    }
  }

  // Trough bottom plank floor (y = 3, x = 1..30, z = 3..9)
  for (let x = 1; x <= 30; x++) {
    for (let z = 3; z <= 9; z++) {
      const isSeam = z === 5 || z === 7;
      g.set(x, 3, z, isSeam ? pitchShade(x, 3, z) : timberShade(x, 3, z, true), isSeam ? 'glaze' : 'timber');
    }
  }
  // Bottom plank exposed ends (x = 0 and x = 31)
  for (let z = 3; z <= 9; z++) {
    g.set(0, 3, z, endgrainShade(0, 3, z), 'endgrain');
    g.set(31, 3, z, endgrainShade(31, 3, z), 'endgrain');
  }

  // Splayed side walls (y = 4..10)
  // y=4..5: outer z=3,9 (interior z=4..8)
  // y=6..8: outer z=2,10 (interior z=3..9)
  // y=9..10: outer z=1,11 (interior z=2..10)
  for (let y = 4; y <= 10; y++) {
    const zMin = y <= 5 ? 3 : y <= 8 ? 2 : 1;
    const zMax = D - 1 - zMin;
    const isPitchBand = y === 4 || y === 7;

    for (let x = 1; x <= 30; x++) {
      const mat = isPitchBand && x >= 3 && x <= 28 ? 'glaze' : 'timber';
      const colFn = mat === 'glaze' ? pitchShade : (px, py, pz) => timberShade(px, py, pz, false);
      g.set(x, y, zMin, colFn(x, y, zMin), mat);
      g.set(x, y, zMax, colFn(x, y, zMax), mat);
      // Slight inner ledge thickness for continuous watertight seal at step transitions
      if (y === 6 || y === 9) {
        g.set(x, y, zMin + 1, pitchShade(x, y, zMin + 1), 'glaze');
        g.set(x, y, zMax - 1, pitchShade(x, y, zMax - 1), 'glaze');
      }
      // Upper chamfered rim thickening at y = 10
      if (y === 10) {
        g.set(x, 10, zMin + 1, timberShade(x, 10, zMin + 1, true), 'timber');
        g.set(x, 10, zMax - 1, timberShade(x, 10, zMax - 1, true), 'timber');
      }
    }

    // End cheeks (x = 1..2 and x = 29..30) closing both ends watertightly
    for (let z = zMin; z <= zMax; z++) {
      for (const ex of [1, 2, 29, 30]) {
        const isCaulk = isPitchBand && z > zMin && z < zMax;
        g.set(ex, y, z, isCaulk ? pitchShade(ex, y, z) : timberShade(ex, y, z, ex === 2 || ex === 29), isCaulk ? 'glaze' : 'timber');
      }
      // Exposed endgrain stubs proud at x = 0 and x = 31
      if (z === zMin || z === zMax) {
        g.set(0, y, z, endgrainShade(0, y, z), 'endgrain');
        g.set(31, y, z, endgrainShade(31, y, z), 'endgrain');
      }
    }
  }

  // +1-voxel iron tie-rods & corner brackets at x = 2..3 and x = 28..29 plus mid-span x = 15..16
  for (const ix of [2, 15, 29]) {
    for (let y = 4; y <= 10; y++) {
      const zMin = y <= 5 ? 2 : y <= 8 ? 1 : 0;
      const zMax = D - 1 - zMin;
      g.set(ix, y, zMin, ironShade(ix, y, zMin), 'iron');
      g.set(ix, y, zMax, ironShade(ix, y, zMax), 'iron');
      if (ix === 2 || ix === 29) {
        g.set(ix === 2 ? 0 : 31, y, zMin + 1, ironShade(ix, y, zMin + 1), 'iron');
        g.set(ix === 2 ? 0 : 31, y, zMax - 1, ironShade(ix, y, zMax - 1), 'iron');
      }
    }
    // Bottom tie-rod plate beneath floor at y = 2
    for (let z = 3; z <= 9; z++) {
      g.set(ix, 2, z, ironShade(ix, 2, z), 'iron');
    }
  }

  // Horizontal iron tie-rod ends sticking past end cheeks at y = 8
  for (const rz of [2, 10]) {
    g.set(0, 8, rz, ironShade(0, 8, rz), 'iron');
    g.set(31, 8, rz, ironShade(31, 8, rz), 'iron');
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
