/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_simple_iron_cauldron_stand.js
 * COMMON-09 furnishing.interior: Hearth Iron Cauldron Shell (铁架挂空炖大锅) — Rule #9 hollow dry vessel.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_simple_iron_cauldron_stand';
export const VOXEL_SIZE = 0.015625;
export const DEFAULT_RECIPE = 'simmering_herb_stew';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;

const MAT_KEYS = Object.freeze(['iron', 'forged_metal']);
const GRID_W = 54;
const GRID_H = 58;
const GRID_D = 46;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cauldron',
    capacity_ml: 24000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: +(31 * VOXEL_SIZE).toFixed(4),
    min: Object.freeze([-0.19, +(12 * VOXEL_SIZE).toFixed(4), -0.19]),
    max: Object.freeze([0.19, +(31 * VOXEL_SIZE).toFixed(4), 0.19]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', 'basin_furniture', 'cauldron_stand', 'dry_shell']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'furnishing.interior',
  subKind: 'basin_furniture',
  role: 'basin_furniture',
  defaultRecipe: DEFAULT_RECIPE,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'hearth_front',
      approachLocal: Object.freeze([0, 0, 0.72]),
      contactLocal: Object.freeze([0, 0.50, 0.25]),
      exitLocal: Object.freeze([0, 0, 0.72]),
    }),
  ]),
});

function hash3(x, y, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, amount, h) {
  const d = Math.round((h - 0.5) * 2 * amount);
  return (clampByte(((baseHex >>> 16) & 0xff) + d) << 16)
    | (clampByte(((baseHex >>> 8) & 0xff) + d) << 8)
    | clampByte((baseHex & 0xff) + d);
}

function buildCauldronStandGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  const IRON_DARK = 0x22252b;
  const IRON_MID = 0x323740;
  const FORGED_DARK = 0x3b414b;
  const FORGED_LIGHT = 0x5c6472;

  const cx = 26.5;
  const cz = 22.5;

  // Heavy wrought-iron A-frame gallows stand (left x=5..7, right x=46..48)
  for (const [x0, x1] of [[5, 7], [46, 48]]) {
    // Wide flat foot rails resting at minY === 0
    for (let z = 6; z <= 39; z += 1) {
      for (let x = x0 - 1; x <= x1 + 1; x += 1) {
        if (x < 0 || x >= GRID_W) continue;
        for (let y = 0; y <= 1; y += 1) {
          if (y === 1 && (z === 6 || z === 39)) continue;
          const h = hash3(x, y, z, 5);
          g.set(x, y, z, jitterHex(FORGED_DARK, 12, h), 'forged_metal');
        }
      }
    }
    // Splayed A-frame uprights converging at top yoke
    for (let y = 1; y <= 53; y += 1) {
      const t = y / 53;
      const zA = Math.round(9 + t * 12);
      const zB = Math.round(36 - t * 12);
      for (let x = x0; x <= x1; x += 1) {
        for (const zc of [zA, zB]) {
          for (let z = zc; z <= zc + 1; z += 1) {
            const h = hash3(x, y, z, 11);
            g.set(x, y, z, jitterHex(y > 48 ? FORGED_LIGHT : FORGED_DARK, 13, h), 'forged_metal');
          }
        }
      }
    }
  }

  // Top crossbar & end finials (x=3..50, y=51..53, z=21..23)
  for (let x = 3; x <= 50; x += 1) {
    const isFinial = x <= 4 || x >= 49;
    const r = isFinial ? 2.2 : 1.4;
    for (let y = 49; y <= 55; y += 1) {
      for (let z = 20; z <= 25; z += 1) {
        if (Math.hypot(y - 52, z - 22.5) > r) continue;
        const h = hash3(x, y, z, 17);
        g.set(x, y, z, jitterHex(isFinial ? FORGED_LIGHT : FORGED_DARK, 14, h), 'forged_metal');
      }
    }
  }

  // Central suspension hanger chain/hook dropping down from crossbar to bail arch
  for (let y = 40; y <= 52; y += 1) {
    const isLink = (y % 2) === 0;
    for (let z = 21; z <= 23; z += 1) {
      for (let x = 25; x <= 28; x += 1) {
        if (!isLink && (x === 25 || x === 28) && (z === 21 || z === 23)) continue;
        const h = hash3(x, y, z, 23);
        g.set(x, y, z, jitterHex(FORGED_LIGHT, 13, h), 'forged_metal');
      }
    }
  }

  // Arched bail handle connecting suspension hook solidly to both cauldron ears
  for (let i = -48; i <= 48; i += 1) {
    const a = (i / 48) * (Math.PI * 0.54);
    const bx = Math.round(cx + Math.sin(a) * 14.0);
    const by = Math.round(29.5 + Math.cos(a) * 12.5);
    for (let ox = -1; ox <= 1; ox += 1) {
      for (let oy = 0; oy <= 1; oy += 1) {
        for (let oz = 0; oz <= 1; oz += 1) {
          if (Math.abs(ox) === 1 && oy === 1 && oz === 1) continue;
          const h = hash3(bx + ox, by + oy, 22 + oz, 29);
          g.set(bx + ox, by + oy, 22 + oz, jitterHex(FORGED_LIGHT, 12, h), 'forged_metal');
        }
      }
    }
  }

  // Wide-open HOLLOW EMPTY DRY bellied iron cauldron (y=9..32, 0 stew/water/fire voxels!)
  for (let y = 9; y <= 32; y += 1) {
    let outerR;
    if (y >= 31) outerR = 13.8; // rolled rim
    else if (y >= 28) outerR = 12.6 + (y - 28) * 0.25; // neck
    else {
      const u = (y - 9) / 19; // 0 bottom (y=9), 1 neck junction (y=28)
      outerR = 6.5 + Math.sin(u * Math.PI * 0.68) * 8.5;
    }
    const innerR = y <= 11 ? 0 : Math.max(0, outerR - 2.6);
    for (let z = 6; z <= 39; z += 1) {
      for (let x = 10; x <= 43; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > outerR || (y > 11 && d < innerR)) continue;
        const h = hash3(x, y, z, 37);
        const col = y >= 31 ? IRON_MID : (d > outerR - 1.0 ? IRON_DARK : IRON_MID);
        g.set(x, y, z, jitterHex(col, 11, h), 'iron');
      }
    }
  }

  // Twin side ear lugs connecting cauldron rim solidly to bail arch
  for (const dir of [-1, 1]) {
    const lx0 = dir < 0 ? 10 : 39;
    const lx1 = dir < 0 ? 15 : 43;
    for (let x = lx0; x <= lx1; x += 1) {
      for (let y = 27; y <= 32; y += 1) {
        for (let z = 21; z <= 24; z += 1) {
          const h = hash3(x, y, z, 43);
          g.set(x, y, z, jitterHex(IRON_MID, 12, h), 'iron');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let chosenHex = 0;
        let chosenMat = primaryKey;
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId - 1] || primaryKey;
              const score = dy === 0 ? (2 - oy) : (oy + 1) + (matKey !== primaryKey ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMat = matKey;
              }
            }
          }
        }
        if (chosenHex) dg.set(dx, dy, dz, chosenHex, chosenMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

export function build(idOrOpts, maybeOpts, maybeCtx) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const ctx = (typeof idOrOpts === 'string' ? maybeCtx : maybeOpts) || opts || {};
  const g0 = buildCauldronStandGrid();
  const lod = opts.lodLevel ?? ctx.lodLevel ?? 0;
  const g = lod >= 1 ? downsampleGrid2x(g0, 'iron') : g0;
  return finish(ITEM_ID, g, ctx, {
    atomicSpec,
    furnishingMeta,
    fluidContainers,
    defaultRecipe: DEFAULT_RECIPE,
    dryShell: true,
    dryShellOnly: true,
    voxelPitchM: VOXEL_SIZE,
    grid: g,
  });
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: '铁架挂空炖大锅',
  nameEn: 'Hearth Iron Cauldron Shell',
  category: 'furnishing',
  standardId: 'furnishing.interior',
  subKind: 'basin_furniture',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MAT_KEYS,
  canonicalMaterialKeys: MAT_KEYS,
  defaultRecipe: DEFAULT_RECIPE,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
