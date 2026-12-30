/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_empty_oak_keg_stand.js
 * COMMON-09 furnishing.interior: Oak Keg on Wooden Stand (木架横置旧橡木桶) — Rule #9 hollow dry vessel.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_empty_oak_keg_stand';
export const VOXEL_SIZE = 0.015625;
export const DEFAULT_RECIPE = 'amber_tavern_ale';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;

const MAT_KEYS = Object.freeze(['timber', 'iron']);
const GRID_W = 50;
const GRID_H = 48;
const GRID_D = 62;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'barrel',
    capacity_ml: 50000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: +(42 * VOXEL_SIZE).toFixed(4),
    min: Object.freeze([-0.24, +(14 * VOXEL_SIZE).toFixed(4), -0.32]),
    max: Object.freeze([0.24, +(42 * VOXEL_SIZE).toFixed(4), 0.32]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', 'storage_vessel', 'keg_stand', 'dry_shell']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'furnishing.interior',
  subKind: 'storage_vessel',
  role: 'storage_vessel',
  defaultRecipe: DEFAULT_RECIPE,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'tap_front',
      approachLocal: Object.freeze([0, 0, 0.72]),
      contactLocal: Object.freeze([0, 0.30, 0.42]),
      exitLocal: Object.freeze([0, 0, 0.72]),
    }),
  ]),
});

function hash3(x, y, z, seed = 47) {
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

function buildKegStandGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const OAK_LIGHT = 0x9b6e41;
  const OAK_MID = 0x7c532e;
  const OAK_DARK = 0x56381d;
  const STAND_DARK = 0x4b3118;
  const IRON_DARK = 0x2c3037;
  const IRON_RIVET = 0x596270;

  const cx = 24.5;
  const cy = 26.5;

  // Twin notched X-saddle timber stand resting at minY === 0
  for (const [z0, z1] of [[14, 17], [42, 45]]) {
    for (let x = 7; x <= 42; x += 1) {
      const dx = Math.abs(x - cx);
      // Curved saddle notch cradling the curved barrel underside firmly
      const topY = Math.min(22, Math.round(12 + (dx * dx) / 32));
      for (let y = 0; y <= topY; y += 1) {
        // Cut arch underneath center for lighter frame silhouette
        if (y <= 5 && dx < 11) continue;
        for (let z = z0; z <= z1; z += 1) {
          const h = hash3(x, y, z, 3);
          g.set(x, y, z, jitterHex(STAND_DARK, 12, h), 'timber');
        }
      }
    }
  }
  // Horizontal stretchers connecting front and rear saddles
  for (const sx of [10, 38]) {
    for (let z = 17; z <= 42; z += 1) {
      for (let y = 6; y <= 8; y += 1) {
        for (let ox = 0; ox <= 1; ox += 1) {
          const h = hash3(sx + ox, y, z, 7);
          g.set(sx + ox, y, z, jitterHex(OAK_DARK, 12, h), 'timber');
        }
      }
    }
  }

  // Coopered horizontal hollow oak tavern keg (z=8..51, 0 ale voxels!)
  for (let z = 8; z <= 51; z += 1) {
    const t = (z - 8) / 43; // 0 rear, 1 front
    const belly = Math.sin(t * Math.PI);
    const outerR = 14.5 + belly * 3.5;
    const isHoop = (z === 11 || z === 12 || z === 20 || z === 21 || z === 38 || z === 39 || z === 47 || z === 48);
    const isHead = (z === 10 || z === 49);
    const isRim = (z === 8 || z === 9 || z === 50 || z === 51);
    const innerR = outerR - 2.2;

    for (let y = 7; y <= 46; y += 1) {
      for (let x = 5; x <= 44; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const d = Math.hypot(dx, dy);

        // Open top bung-hole looking into empty hollow interior!
        if (y >= 41 && Math.abs(dx) <= 1.8 && z >= 28 && z <= 31) continue;

        if (isHead) {
          if (d > outerR) continue;
        } else if (isRim) {
          if (d > outerR || d < outerR - 2.0) continue;
        } else {
          if (d > (isHoop ? outerR + 0.7 : outerR) || d < innerR) continue;
        }

        const h = hash3(x, y, z, 13);
        if (isHoop && d >= outerR - 0.3) {
          const ang = Math.atan2(dy, dx);
          const isRivet = (Math.abs((ang * 4) % 1) < 0.08) && z % 2 === 0;
          g.set(x, y, z, jitterHex(isRivet ? IRON_RIVET : IRON_DARK, 12, h), 'iron');
        } else {
          const ang = Math.atan2(dy, dx);
          const stave = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 18);
          const base = isHead ? OAK_MID : ((stave % 3 === 0) ? OAK_LIGHT : ((stave % 3 === 1) ? OAK_MID : OAK_DARK));
          g.set(x, y, z, jitterHex(base, 13, h), 'timber');
        }
      }
    }
  }

  // Front wooden tap spigot projecting from front head (z=50..59)
  for (let z = 50; z <= 58; z += 1) {
    for (let x = 23; x <= 26; x += 1) {
      for (let y = 17; y <= 19; y += 1) {
        if ((x === 23 || x === 26) && (y === 17 || y === 19) && z > 52) continue;
        const h = hash3(x, y, z, 29);
        g.set(x, y, z, jitterHex(z >= 55 ? OAK_LIGHT : OAK_DARK, 12, h), 'timber');
      }
    }
  }
  // Spigot vertical turn-key handle
  for (let y = 20; y <= 23; y += 1) {
    for (let x = 24; x <= 25; x += 1) {
      g.set(x, y, 56, jitterHex(IRON_DARK, 10, hash3(x, y, 56, 37)), 'iron');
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
  const g0 = buildKegStandGrid();
  const lod = opts.lodLevel ?? ctx.lodLevel ?? 0;
  const g = lod >= 1 ? downsampleGrid2x(g0, 'timber') : g0;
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
  name: '木架横置旧橡木桶',
  nameEn: 'Oak Keg on Wooden Stand',
  category: 'furnishing',
  standardId: 'furnishing.interior',
  subKind: 'storage_vessel',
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
