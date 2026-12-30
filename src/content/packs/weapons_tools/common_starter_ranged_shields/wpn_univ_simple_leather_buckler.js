/**
 * @file src/content/packs/weapons_tools/common_starter_ranged_shields/wpn_univ_simple_leather_buckler.js
 * COMMON-04 standalone starter shield: Simple Leather Buckler.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_simple_leather_buckler';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 85;
const GRID_H = 85;
const GRID_D = 18;
const DIAM_VOX = 83; // 83 * 0.00625 = 0.51875m (matches safeTargetLengthM 0.52)
const SPAN_Y = +(DIAM_VOX * VOXEL_SIZE).toFixed(4);
const FRONT_Z = +(8 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'shield';
const MATERIAL_KEYS = Object.freeze(['fur', 'timber', 'iron']);

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'shield',
  attackClass: 'shield',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.032,
  gripSocket: Object.freeze({
    parentBoneId: 'shield.L',
    position: Object.freeze([0, +(SPAN_Y * 0.52).toFixed(4), -0.02]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, +(SPAN_Y * 0.52).toFixed(4), FRONT_Z]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', SUB_KIND, 'weapon.melee']),
    mounts: Object.freeze(['hand_l', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, seed = 0) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(baseHex, dr, dg, db) {
  const clamp = (v) => (v < 0 ? 0 : (v > 255 ? 255 : Math.round(v)));
  return (clamp(((baseHex >>> 16) & 0xff) + dr) << 16)
    | (clamp(((baseHex >>> 8) & 0xff) + dg) << 8)
    | clamp((baseHex & 0xff) + db);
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
        let hex = 0;
        let mat = primaryKey;
        let best = -1;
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
              const c = cell & 0xffffff;
              if (!c) continue;
              const mk = src.materialKeys[(cell >>> 24) - 1] || primaryKey;
              const score = (dy === 0 ? 2 - oy : oy + 1) + (mk !== primaryKey ? 2 : 0);
              if (score > best) {
                best = score;
                hex = c;
                mat = mk;
              }
            }
          }
        }
        if (hex) dg.set(dx, dy, dz, hex, mat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

function buildShieldGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['fur'];
  g._matIndexByKey = new Map([['fur', 1]]);

  const cx = 42;
  const cy = 41; // minY === 0 for R = 41
  const R = 41;
  const hideBase = 0x7c4a2b;
  const hideDark = 0x54311c;
  const hideWarm = 0x995f39;
  const woodBack = 0x876038;
  const woodDark = 0x5e4023;
  const ironDark = 0x3b4047;
  const ironMid = 0x5a626c;
  const ironLight = 0x838d99;

  // 1. Convex stitched hide buckler face over curved wooden backing core.
  for (let y = 0; y < DIAM_VOX; y += 1) {
    for (let x = 0; x < GRID_W; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > R) continue;

      const dome = Math.round(4.0 * (1 - Math.min(1, (r / R) ** 2)));
      const zBack = 5 + dome;
      const zFront = zBack + 2;
      const isRim = r >= R - 3.6;
      const isInnerRing = Math.abs(r - 24.5) < 1.2;
      const n = (hash3(x, y, zFront, 17) - 0.5) * 18;

      if (isRim) {
        const isRivet = Math.round(Math.atan2(dy, dx) * 14) % 2 === 0 && Math.abs(r - (R - 1.8)) < 0.9;
        for (let z = zBack; z <= zFront + 1; z += 1) {
          g.set(x, y, z, jitterHex(isRivet && z >= zFront ? ironLight : (z === zBack ? ironDark : ironMid), n * 0.65, n * 0.65, n * 0.65), 'iron');
        }
      } else {
        // Rear curved hardwood board
        g.set(x, y, zBack, jitterHex((Math.floor(x / 10) % 2 === 0) ? woodBack : woodDark, n * 0.8, n * 0.7, n * 0.55), 'timber');
        // Stitched saddle-hide leather face (+Z)
        const ang = Math.atan2(dy, dx);
        const stitch = isInnerRing && (Math.round(ang * 16) % 2 === 0);
        const hCol = stitch ? hideDark : ((r < 25) ? hideWarm : hideBase);
        g.set(x, y, zBack + 1, jitterHex(hCol, n * 0.8, n * 0.6, n * 0.45), 'fur');
        g.set(x, y, zFront, jitterHex(hCol, n * 0.8 + 4, n * 0.6, n * 0.45), 'fur');
      }
    }
  }

  // 2. Prominent hammered iron center dome boss (+Z).
  for (let y = 26; y <= 56; y += 1) {
    for (let x = 27; x <= 57; x += 1) {
      const r = Math.hypot(x - cx, y - cy);
      if (r > 14.5) continue;
      const zBase = 11;
      if (r >= 10.5) {
        const isRivet = Math.round(Math.atan2(y - cy, x - cx) * 6) % 2 === 0 && Math.abs(r - 12.5) < 0.9;
        g.set(x, y, zBase, jitterHex(isRivet ? ironLight : ironDark, 5, 5, 5), 'iron');
      } else {
        const h = Math.round(4.5 * Math.sqrt(Math.max(0, 1 - (r / 10.5) ** 2)));
        for (let dz = 0; dz <= h; dz += 1) {
          const z = zBase + dz;
          if (z < GRID_D) {
            const n = (hash3(x, y, z, 31) - 0.5) * 14;
            g.set(x, y, z, jitterHex(dz >= 3 ? ironLight : (dz >= 1 ? ironMid : ironDark), n, n, n), 'iron');
          }
        }
      }
    }
  }

  // 3. Rear (-Z) exposed single fist grip bar (timber core wrapped in leather fur).
  for (let x = 31; x <= 53; x += 1) {
    const isEnd = x <= 34 || x >= 50;
    const zStart = 2;
    const zEnd = isEnd ? 8 : 4;
    for (let z = zStart; z <= zEnd; z += 1) {
      for (let y = 39; y <= 43; y += 1) {
        const n = (hash3(x, y, z, 47) - 0.5) * 14;
        const wrap = !isEnd && (x >= 38 && x <= 46);
        g.set(x, y, z, jitterHex(wrap ? hideDark : woodBack, n, n * 0.75, n * 0.55), wrap ? 'fur' : 'timber');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = (idOrOpts && typeof idOrOpts === 'object') ? idOrOpts : maybeOpts;
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const fullGrid = buildShieldGrid();
  const targetGrid = isLod1 ? downsampleGrid2x(fullGrid, MATERIAL_KEYS[0]) : fullGrid;
  if (typeof ctx?.inspectGrid === 'function') ctx.inspectGrid(targetGrid);
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  return finish(id, targetGrid, finishCtx, {
    category: 'weapon_tool',
    subKind: SUB_KIND,
    everydayStarterTier: 'common_everyday',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    dryShell: true,
    dryShellOnly: true,
    standardId: weaponMeta.standardId,
    weaponClass: weaponMeta.weaponClass,
    attackClass: weaponMeta.attackClass,
    gripMode: weaponMeta.gripMode,
    delivery: weaponMeta.delivery,
    weaponMeta,
    atomicSpec,
    furnishingMeta,
    fluidContainers: [],
    fluidSources: [],
  });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_weapons_common_starter_ranged_shields',
  name: '蒙皮小圆手盾',
  nameEn: 'Simple Leather Buckler',
  category: 'weapon_tool',
  subKind: SUB_KIND,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  standardId: weaponMeta.standardId,
  weaponClass: weaponMeta.weaponClass,
  attackClass: weaponMeta.attackClass,
  gripMode: weaponMeta.gripMode,
  delivery: weaponMeta.delivery,
  gripSocket: weaponMeta.gripSocket,
  tipPoint: weaponMeta.tipPoint,
  weaponMeta,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', SUB_KIND, 'weapon.melee']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
