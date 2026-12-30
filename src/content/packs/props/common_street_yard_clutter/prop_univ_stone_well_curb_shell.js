/**
 * @file src/content/packs/props/common_street_yard_clutter/prop_univ_stone_well_curb_shell.js
 * COMMON-10 prop.yard: Dry Stone Well Curb Shell (干石井圈无水壳) — Rule #9 hollow dry vessel.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_stone_well_curb_shell';
export const VOXEL_SIZE = 0.0625;
export const DEFAULT_RECIPE = 'well_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;

const MAT_KEYS = Object.freeze(['stone', 'ashlar', 'timber']);
const GRID_W = 32;
const GRID_H = 38;
const GRID_D = 32;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 900000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: +(13 * VOXEL_SIZE).toFixed(4),
    min: Object.freeze([-0.5625, +(2 * VOXEL_SIZE).toFixed(4), -0.5625]),
    max: Object.freeze([0.5625, +(13 * VOXEL_SIZE).toFixed(4), 0.5625]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'yard_vessel', 'well_curb', 'dry_shell']),
    mounts: Object.freeze(['ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'prop.yard',
  subKind: 'yard_vessel',
  defaultRecipe: DEFAULT_RECIPE,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'well_draw',
      approachLocal: Object.freeze([0, 0, 1.35]),
      contactLocal: Object.freeze([0, 0.85, 0.72]),
      exitLocal: Object.freeze([0, 0, 1.35]),
    }),
  ]),
});

function hash3(x, y, z, seed = 43) {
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

function buildWellCurbGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const STONE_A = 0x7c7a74;
  const STONE_B = 0x67655f;
  const MORTAR_DARK = 0x4c4a45;
  const ASHLAR_LIGHT = 0x9b978d;
  const ASHLAR_MID = 0x868279;
  const TIMBER_DARK = 0x56391f;
  const TIMBER_MID = 0x79522e;
  const ROOF_PLANK = 0x664426;

  const cx = 15.5;
  const cz = 15.5;

  // Circular coursed stone wellhead curb enclosing deep open DRY shaft cavity (0 water voxels!)
  for (let y = 0; y <= 13; y += 1) {
    const isBase = y <= 1;
    const isCoping = y >= 12;
    const outerR = isBase ? 14.5 : (isCoping ? 14.2 : 12.8);
    const innerR = y === 0 ? 0 : 9.2; // dry stone floor at y=0, deep open shaft y=1..13

    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > outerR || r < innerR) continue;

        const h = hash3(x, y, z, 7);
        if (isBase || isCoping) {
          const ang = Math.atan2(dz, dx) + Math.PI;
          const sectorPos = (ang / (2 * Math.PI)) * 10;
          const frac = sectorPos - Math.floor(sectorPos);
          const nearPost = Math.abs(Math.abs(dx) - 11.5) < 2.4 && Math.abs(dz) < 2.4;
          const joint = !nearPost && (frac < 0.085 || frac > 0.915);
          if ((y === 13 || y === 1) && joint) continue;
          if ((y === 12 || y === 0) && joint) {
            g.set(x, y, z, jitterHex(MORTAR_DARK, 8, h), 'stone');
          } else {
            g.set(x, y, z, jitterHex(y === 13 ? ASHLAR_LIGHT : ASHLAR_MID, 11, h), 'ashlar');
          }
        } else {
          const ang = Math.atan2(dz, dx);
          const course = Math.floor((y - 2) / 2);
          const isMortarH = ((y - 2) % 2 === 1) && r > outerR - 0.85;
          const isMortarV = Math.abs(((ang + course * 0.35) * 5) % 1) < 0.09 && r > outerR - 0.85;
          if (isMortarH || isMortarV) continue; // 1-voxel recessed mortar joints!
          const col = (course + Math.floor(ang * 5)) % 2 === 0 ? STONE_A : STONE_B;
          g.set(x, y, z, jitterHex(col, 13, h), 'stone');
        }
      }
    }
  }

  // Twin mortised timber windlass posts rising from the coping curb
  for (const [x0, x1] of [[2, 4], [27, 29]]) {
    for (let y = 12; y <= 31; y += 1) {
      for (let z = 14; z <= 17; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          g.set(x, y, z, jitterHex(TIMBER_DARK, 12, hash3(x, y, z, 13)), 'timber');
        }
      }
    }
  }

  // Overhead windlass axle beam + crank handle
  for (let x = 2; x <= 30; x += 1) {
    const isAxle = x >= 4 && x <= 27;
    for (let y = 21; y <= 23; y += 1) {
      for (let z = 15; z <= 16; z += 1) {
        if (!isAxle && y !== 22) continue;
        g.set(x, y, z, jitterHex(isAxle ? TIMBER_MID : TIMBER_DARK, 13, hash3(x, y, z, 19)), 'timber');
      }
    }
  }
  // Crank arm at right side
  for (let y = 18; y <= 22; y += 1) {
    g.set(30, y, 15, jitterHex(TIMBER_DARK, 12, hash3(30, y, 15, 23)), 'timber');
  }
  g.set(31, 18, 15, jitterHex(TIMBER_MID, 12, hash3(31, 18, 15, 29)), 'timber');

  // Small pitched plank weather-hood roof
  for (let i = 0; i <= 7; i += 1) {
    const ry = 35 - Math.floor(i * 0.65);
    for (const dz of [-i, i]) {
      const z = Math.round(15.5 + dz);
      if (z < 0 || z >= GRID_D) continue;
      for (let x = 1; x <= 30; x += 1) {
        const plank = (x % 3 === 0) ? TIMBER_DARK : ROOF_PLANK;
        g.set(x, ry, z, jitterHex(plank, 13, hash3(x, ry, z, 37)), 'timber');
        if (i === 0 && ry + 1 < GRID_H) {
          g.set(x, ry + 1, z, jitterHex(TIMBER_MID, 12, hash3(x, ry + 1, z, 41)), 'timber');
        }
      }
    }
  }
  // Small gable end collar ties connecting posts to roof ridge
  for (const gx of [3, 28]) {
    for (let y = 31; y <= 34; y += 1) {
      g.set(gx, y, 15, jitterHex(TIMBER_DARK, 12, hash3(gx, y, 15, 47)), 'timber');
      g.set(gx, y, 16, jitterHex(TIMBER_DARK, 12, hash3(gx, y, 16, 53)), 'timber');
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
  const g0 = buildWellCurbGrid();
  const lod = opts.lodLevel ?? ctx.lodLevel ?? 0;
  const g = lod >= 1 ? downsampleGrid2x(g0, 'stone') : g0;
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
  name: '干石井圈无水壳',
  nameEn: 'Dry Stone Well Curb Shell',
  category: 'prop',
  standardId: 'prop.yard',
  subKind: 'yard_vessel',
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
