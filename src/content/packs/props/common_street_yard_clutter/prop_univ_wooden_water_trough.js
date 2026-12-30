/**
 * @file src/content/packs/props/common_street_yard_clutter/prop_univ_wooden_water_trough.js
 * COMMON-10 standalone Rule #9 hollow dry vessel: Hollowed Timber Water Trough (挖空原木牲畜槽).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_wooden_water_trough';
export const VOXEL_SIZE = 0.03125;
export const DEFAULT_RECIPE = 'quench_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const GRID_W = 56;
const GRID_H = 20;
const GRID_D = 22;
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron']);
const PRIMARY_MAT = 'timber';

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'trough',
    capacity_ml: 95000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    rim_y: 0.625,
    min: Object.freeze([-0.71, 0.28125, -0.18]),
    max: Object.freeze([0.71, 0.625, 0.18]),
    defaultRecipe: DEFAULT_RECIPE,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'yard_vessel', 'trough', 'container']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'yard_vessel',
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 701) {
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

function buildWaterTroughGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  const cz = 10.5;

  const barkDark = 0x5c3e26;
  const barkMid = 0x775234;
  const innerWood = 0x9b7044;
  const endLight = 0xc59a68;
  const endDark = 0x8f663d;
  const ironDark = 0x353a42;
  const ironEdge = 0x5b6370;

  // 1. Twin notched cross-saddle timber legs (minY === 0)
  for (const [x0, x1] of [[9, 13], [42, 46]]) {
    for (let y = 0; y <= 10; y += 1) {
      const zPad = Math.max(0, (5 - y) * 0.45);
      const zMin = Math.max(1, Math.round(3 - zPad));
      const zMax = Math.min(GRID_D - 2, Math.round(18 + zPad));
      for (let z = zMin; z <= zMax; z += 1) {
        // Arched ground cutout under center of saddle leg
        if (y <= 2 && Math.abs(z - cz) < 4.5) continue;
        for (let x = x0; x <= x1; x += 1) {
          const n = hash3(x, y, z, 709);
          const isEnd = z === zMin || z === zMax;
          g.set(x, y, z, jitterHex(isEnd ? endDark : barkDark, (n - 0.5) * 16), isEnd ? 'endgrain' : 'timber');
        }
      }
    }
  }

  // 2. Adze-hollowed heavy half-log trough body (x = 2..53, y = 6..19, z = 2..19)
  for (let x = 2; x <= 53; x += 1) {
    const isEndBulkhead = x <= 4 || x >= 51;
    for (let y = 6; y <= 19; y += 1) {
      for (let z = 2; z <= 19; z += 1) {
        const dz = (z - cz) / 8.5;
        const dy = (19 - y) / 13.0;
        const outerR = Math.hypot(dz, dy);
        if (outerR > 1.04) continue;

        // Wide-open hollow dry U-shaped basin inside (x = 5..50, y >= 9)
        const innerDz = (z - cz) / 6.0;
        const innerDy = (19.5 - y) / 10.6;
        const inCavity = !isEndBulkhead && y >= 9 && Math.hypot(innerDz, innerDy) < 0.96;
        if (inCavity) continue;

        const n = hash3(x, y, z, 719);
        if (isEndBulkhead && (x === 2 || x === 53)) {
          const ring = Math.hypot(z - cz, y - 16) % 2.4 < 1.0;
          g.set(x, y, z, jitterHex(ring ? endLight : endDark, (n - 0.5) * 16), 'endgrain');
        } else if (y === 19 || (outerR < 0.85 && !isEndBulkhead)) {
          g.set(x, y, z, jitterHex(innerWood, (n - 0.5) * 18), 'timber');
        } else {
          // Horizontal bark furrows along length X
          const furrow = Math.sin(z * 1.4 + y * 0.9 + n * 0.8);
          g.set(x, y, z, jitterHex(furrow > 0.25 ? barkMid : barkDark, (n - 0.5) * 18), 'timber');
        }
      }
    }
  }

  // 3. Additive +1-voxel proud forged iron end strap bands & drain-plug collar
  const hasTimberNeighbor = (x, y, z) => {
    for (const [ox, oy, oz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
      const nx = x + ox, ny = y + oy, nz = z + oz;
      if (!g.inBounds(nx, ny, nz)) continue;
      const c = g.get(nx, ny, nz);
      if (c && g.materialKeys[(c >>> 24) - 1] !== 'iron') return true;
    }
    return false;
  };
  const strapVoxels = [];
  for (const bx of [5, 6, 49, 50]) {
    for (let y = 5; y <= 19; y += 1) {
      for (let z = 1; z <= GRID_D - 2; z += 1) {
        if (g.get(bx, y, z)) continue;
        if (hasTimberNeighbor(bx, y, z)) {
          strapVoxels.push([bx, y, z]);
        }
      }
    }
  }
  for (const [x, y, z] of strapVoxels) {
    const rivet = y === 17 || y === 11;
    g.set(x, y, z, jitterHex(rivet ? ironEdge : ironDark, (hash3(x, y, z, 727) - 0.5) * 14), 'iron');
  }
  // Drain plug iron collar protruding on lower front end (+Z)
  for (let x = 47; x <= 49; x += 1) {
    for (let y = 9; y <= 11; y += 1) {
      if (g.inBounds(x, y, 20)) g.set(x, y, 20, ironEdge, 'iron');
      if (g.inBounds(x, y, 19)) g.set(x, y, 19, ironDark, 'iron');
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildWaterTroughGrid();
  const lod = Number(o.lodLevel ?? o.lod ?? 0);
  if (lod >= 1) g = downsample2x(g);
  return finish(ITEM_ID, g, o, {
    materialKeys: MATERIAL_KEYS,
    dryShell: true,
    dryShellOnly: true,
    defaultRecipe: DEFAULT_RECIPE,
    fluidContainers,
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
  name: '挖空原木牲畜槽',
  nameEn: 'Hollowed Timber Water Trough',
  category: 'prop',
  subKind: 'yard_vessel',
  standardId: 'prop.yard',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  materialKeys: MATERIAL_KEYS,
  canonicalMaterialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers,
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'yard_vessel', 'trough', 'container']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
