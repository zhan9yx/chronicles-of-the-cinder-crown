/**
 * @file src/content/packs/props/common_street_yard_clutter/prop_univ_empty_wooden_barrel_pair.js
 * COMMON-10 standalone yard prop: Pair of Plain Empty Barrels (旧铁箍空木桶对).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_empty_wooden_barrel_pair';
export const VOXEL_SIZE = 0.02;
export const DEFAULT_RECIPE = 'rain_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'upright_barrel_cavity',
    shape: 'cylinder',
    capacity_ml: 65000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 0.84,
    min: Object.freeze([-0.41, 0.06, -0.17]),
    max: Object.freeze([-0.09, 0.84, 0.15]),
  }),
]);

const GRID_W = 52;
const GRID_H = 44;
const GRID_D = 36;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron']);
const PRIMARY_MAT = 'timber';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'yard_clutter', 'barrel']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'yard_clutter',
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 761) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.90) << 8)
    | clampByte((base & 255) + d * 0.78);
}

function initGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  return g;
}

function downsample2x(src) {
  const dw = Math.max(2, Math.ceil(src.dimX / 2));
  const dh = Math.max(2, Math.ceil(src.dimY / 2));
  const dd = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = initGrid(dw, dh, dd, src.voxelSizeMeters * 2);
  for (let y = 0; y < dh; y += 1) {
    for (let z = 0; z < dd; z += 1) {
      for (let x = 0; x < dw; x += 1) {
        let bestHex = 0, bestMat = PRIMARY_MAT, bestScore = -1;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const mk = src.materialKeys[(cell >>> 24) - 1] || PRIMARY_MAT;
              const score = (mk !== PRIMARY_MAT ? 3 : 1) + (dy === 0 ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                bestHex = cell & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dst.set(x, y, z, bestHex, bestMat);
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildBarrelPairGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);

  const oakLight = 0xb48450;
  const oakMid = 0x8f6237;
  const oakDark = 0x624022;
  const ironDark = 0x363b42;
  const ironRivet = 0x606874;

  // 1. Shared low timber chock skids (minY === 0) connecting both barrels into 1 component
  for (const sz of [11, 24]) {
    for (let x = 8; x <= 44; x += 1) {
      for (let z = sz; z <= sz + 1; z += 1) {
        for (let y = 0; y <= 2; y += 1) {
          const n = hash3(x, y, z, 769);
          g.set(x, y, z, jitterHex(y === 0 ? oakDark : oakMid, (n - 0.5) * 14), 'timber');
        }
      }
    }
  }

  // 2. Upright hollow open-top oak barrel (left, cx = 13.5, cz = 17.5, y = 0..42)
  const ucx = 13.5, ucz = 17.5;
  for (let y = 0; y <= 42; y += 1) {
    const t = y / 42;
    const outerR = 10.2 + Math.sin(t * Math.PI) * 1.9;
    const innerR = outerR - 1.8;
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < 28; x += 1) {
        const d = Math.hypot(x - ucx, z - ucz);
        if (d > outerR) continue;
        if (y >= 3 && d < innerR) continue; // deep hollow empty interior
        const ang = Math.atan2(z - ucz, x - ucx);
        const staveSeam = Math.abs(Math.sin(ang * 7.0)) < 0.08;
        const n = hash3(x, y, z, 773);
        const col = staveSeam ? oakDark : (n > 0.62 ? oakLight : oakMid);
        g.set(x, y, z, jitterHex(col, (n - 0.5) * 16), 'timber');
      }
    }
  }

  // 3. Side-resting hollow open-mouth oak barrel (right, axis along Z, cx = 37, cy = 11.5, z = 4..31)
  const scx = 37.0, scy = 11.5;
  for (let z = 4; z <= 31; z += 1) {
    const t = (z - 4) / 27;
    const outerR = 8.4 + Math.sin(t * Math.PI) * 1.5;
    const innerR = outerR - 1.7;
    for (let y = 1; y <= 24; y += 1) {
      for (let x = 25; x < GRID_W; x += 1) {
        const d = Math.hypot(x - scx, y - scy);
        if (d > outerR) continue;
        if (z >= 7 && d < innerR) continue; // hollow open mouth facing +Z!
        const ang = Math.atan2(y - scy, x - scx);
        const staveSeam = Math.abs(Math.sin(ang * 6.0)) < 0.09;
        const n = hash3(x, y, z, 787);
        const col = staveSeam ? oakDark : (n > 0.62 ? oakLight : oakMid);
        g.set(x, y, z, jitterHex(col, (n - 0.5) * 16), 'timber');
      }
    }
  }

  // 4. Additive +1-voxel proud riveted iron bilge & chime hoops on both barrels
  const hasTimberNeighbor = (x, y, z) => {
    for (const [ox, oy, oz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
      const nx = x + ox, ny = y + oy, nz = z + oz;
      if (!g.inBounds(nx, ny, nz)) continue;
      const c = g.get(nx, ny, nz);
      if (c && g.materialKeys[(c >>> 24) - 1] === 'timber') return true;
    }
    return false;
  };
  const hoopVoxels = [];
  // Upright barrel hoops
  for (const hy of [3, 4, 13, 14, 29, 30, 39, 40]) {
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < 28; x += 1) {
        if (g.get(x, hy, z)) continue;
        const d = Math.hypot(x - ucx, z - ucz);
        if (d > 9.5 && d < 13.8 && hasTimberNeighbor(x, hy, z)) {
          hoopVoxels.push([x, hy, z]);
        }
      }
    }
  }
  // Side-resting barrel hoops
  for (const hz of [6, 7, 14, 21, 28, 29]) {
    for (let y = 1; y <= 24; y += 1) {
      for (let x = 25; x < GRID_W; x += 1) {
        if (g.get(x, y, hz)) continue;
        const d = Math.hypot(x - scx, y - scy);
        if (d > 7.8 && d < 11.4 && hasTimberNeighbor(x, y, hz)) {
          hoopVoxels.push([x, y, hz]);
        }
      }
    }
  }
  for (const [x, y, z] of hoopVoxels) {
    const rivet = ((x + y + z) % 5) === 0;
    g.set(x, y, z, jitterHex(rivet ? ironRivet : ironDark, (hash3(x, y, z, 797) - 0.5) * 14), 'iron');
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildBarrelPairGrid();
  const lod = Number(o.lodLevel ?? o.lod ?? 0);
  if (lod >= 1) g = downsample2x(g);
  if (typeof o.inspectGrid === 'function') o.inspectGrid(g);
  const res = finish(ITEM_ID, g, o, {
    materialKeys: MATERIAL_KEYS,
    dryShell: true,
    dryShellOnly: true,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    fluidContainers,
    furnishingMeta,
    atomicSpec,
  });
  return Object.assign(res, {
    dryShell: true,
    dryShellOnly: true,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    fluidContainers,
    furnishingMeta,
    atomicSpec,
  });
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  if (typeof idOrOpts === 'object' && idOrOpts) return buildVisual(idOrOpts);
  const opts = maybeOpts && typeof maybeOpts === 'object' ? { ...maybeCtx, ...maybeOpts } : (maybeCtx || {});
  return buildVisual(opts);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_props_common_street_yard_clutter',
  name: '旧铁箍空木桶对',
  nameEn: 'Pair of Plain Empty Barrels',
  category: 'prop',
  subKind: 'yard_clutter',
  standardId: 'prop.yard',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  materialKeys: MATERIAL_KEYS,
  canonicalMaterialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  worldTags: Object.freeze(['prop', 'common_everyday', 'yard_clutter', 'barrel']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
