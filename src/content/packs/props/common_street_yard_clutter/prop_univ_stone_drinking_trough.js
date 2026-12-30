/**
 * @file src/content/packs/props/common_street_yard_clutter/prop_univ_stone_drinking_trough.js
 * COMMON-10 standalone Rule #9 hollow dry vessel: Hewn Stone Drinking Trough (凿面石砌饮水槽).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_stone_drinking_trough';
export const VOXEL_SIZE = 0.03125;
export const DEFAULT_RECIPE = 'well_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const GRID_W = 54;
const GRID_H = 22;
const GRID_D = 26;
const MATERIAL_KEYS = Object.freeze(['stone', 'ashlar']);
const PRIMARY_MAT = 'stone';

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'trough',
    capacity_ml: 120000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    rim_y: 0.6875,
    min: Object.freeze([-0.65, 0.28125, -0.22]),
    max: Object.freeze([0.65, 0.6875, 0.22]),
    defaultRecipe: DEFAULT_RECIPE,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'yard_vessel', 'trough', 'stone', 'container']),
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

function hash3(x, y, z, seed = 733) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.96) << 8)
    | clampByte((base & 255) + d * 0.92);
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

function buildStoneTroughGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);

  const stoneMid = 0x7e8287;
  const stoneDark = 0x5c6066;
  const ashlarLight = 0xa7a399;
  const ashlarMid = 0x8e8a80;

  // 1. Twin stepped ashlar plinth blocks (minY === 0, clear central shadow arch)
  for (const [x0, x1] of [[4, 14], [39, 49]]) {
    for (let y = 0; y <= 5; y += 1) {
      const step = y <= 1 ? 0 : 1;
      for (let z = 2 + step; z <= 23 - step; z += 1) {
        for (let x = x0 + step; x <= x1 - step; x += 1) {
          const n = hash3(x, y, z, 739);
          const col = y <= 1 ? ashlarMid : ashlarLight;
          g.set(x, y, z, jitterHex(col, (n - 0.5) * 16), 'ashlar');
        }
      }
    }
  }

  // 2. Hand-chiseled hollow stone basin body (x = 2..51, y = 6..18, z = 2..23)
  for (let y = 6; y <= 18; y += 1) {
    const course = Math.floor((y - 6) / 4);
    const isHorizMortar = ((y - 6) % 4) === 0 && y > 6;
    for (let z = 2; z <= 23; z += 1) {
      for (let x = 2; x <= 51; x += 1) {
        const inCavity = y >= 9 && x >= 6 && x <= 47 && z >= 6 && z <= 19;
        if (inCavity) continue;

        const isOuterFace = x === 2 || x === 51 || z === 2 || z === 23;
        const offsetX = course % 2 === 0 ? 0 : 5;
        const isVertMortar = ((x + offsetX) % 10 === 0) || ((z + course * 3) % 8 === 0);
        // Genuine 1-voxel raked mortar recess on exterior dressed stone courses
        if (isOuterFace && (isHorizMortar || isVertMortar)) continue;

        const n = hash3(x, y, z, 743);
        const col = isHorizMortar || isVertMortar ? stoneDark : (n > 0.65 ? stoneMid : stoneDark);
        g.set(x, y, z, jitterHex(col, (n - 0.5) * 18), 'stone');
      }
    }
  }

  // 3. Overhanging beveled ashlar coping rim (y = 19..21, x = 1..52, z = 1..24)
  for (let y = 19; y <= 21; y += 1) {
    const bevel = y === 21 ? 1 : 0;
    for (let z = 1 + bevel; z <= 24 - bevel; z += 1) {
      for (let x = 1 + bevel; x <= 52 - bevel; x += 1) {
        // Keep interior basin wide open to sky
        if (x >= 6 && x <= 47 && z >= 6 && z <= 19) continue;
        // Carved dry overflow spout notch on front rim (+Z center)
        if (y === 21 && x >= 25 && x <= 28 && z >= 19) continue;
        const n = hash3(x, y, z, 751);
        const seam = x % 9 === 0 || z % 12 === 0;
        g.set(x, y, z, jitterHex(seam ? ashlarMid : ashlarLight, (n - 0.5) * 15), 'ashlar');
      }
    }
  }
  // Protruding dry overflow stone spout lip (+Z)
  for (let x = 24; x <= 29; x += 1) {
    const isWall = x === 24 || x === 29;
    g.set(x, 19, 25, jitterHex(ashlarLight, (hash3(x, 19, 25, 757) - 0.5) * 14), 'ashlar');
    if (isWall) {
      g.set(x, 20, 25, jitterHex(ashlarLight, (hash3(x, 20, 25, 757) - 0.5) * 14), 'ashlar');
    }
    g.set(x, 18, 24, jitterHex(ashlarMid, (hash3(x, 18, 24, 757) - 0.5) * 14), 'ashlar');
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildStoneTroughGrid();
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
  name: '凿面石砌饮水槽',
  nameEn: 'Hewn Stone Drinking Trough',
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
  worldTags: Object.freeze(['prop', 'common_everyday', 'yard_vessel', 'trough', 'stone', 'container']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
