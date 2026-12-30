/**
 * @file src/content/packs/weapons_tools/common_starter_ranged_shields/wpn_univ_iron_band_round_shield.js
 * COMMON-04 standalone starter shield: Iron-Banded Round Shield.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_iron_band_round_shield';
export const VOXEL_SIZE = 0.008;

const GRID_W = 100;
const GRID_H = 100;
const GRID_D = 15;
const DIAM_VOX = 98; // 98 * 0.008 = 0.784m
const SPAN_Y = +(DIAM_VOX * VOXEL_SIZE).toFixed(4);
const FRONT_Z = +(7 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'shield';
const MATERIAL_KEYS = Object.freeze(['timber', 'forged_metal', 'fur']);

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'shield',
  attackClass: 'shield',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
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
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const cx = 49.5;
  const cy = 48.5; // minY === 0 for R = 48.55
  const R = 48.55;
  const ashBase = 0x9c7548;
  const ashDark = 0x73522f;
  const ashWarm = 0xb58a57;
  const steelDark = 0x4b535e;
  const steelMid = 0x77818f;
  const steelBright = 0xa6b0bd;
  const leatherDark = 0x422a1b;
  const leatherMid = 0x633f27;

  // 1. Gently domed radial-plank seasoned ash wood board + heavy forged steel rim band.
  for (let y = 0; y < DIAM_VOX; y += 1) {
    for (let x = 0; x < GRID_W; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > R) continue;

      const dome = Math.round(2.8 * (1 - Math.min(1, (r / R) ** 2)));
      const zBack = 5 + dome;
      const zFront = zBack + 1;
      const isRim = r >= R - 4.2;
      const ang = Math.atan2(dy, dx);
      const isRadialStrap = (Math.abs(Math.sin(ang * 2)) < 0.085) && r > 11 && r < R - 3;
      const sector = Math.floor(((ang + Math.PI) / (2 * Math.PI)) * 12);
      const n = (hash3(x, y, zFront, 19) - 0.5) * 18;

      if (isRim) {
        const isRivet = r >= R - 2.6 && r <= R - 1.5 && (Math.round(ang * 16) % 2 === 0);
        for (let z = zBack; z <= zFront + 1; z += 1) {
          g.set(x, y, z, jitterHex(isRivet && z === zFront + 1 ? steelBright : (z === zBack ? steelDark : steelMid), n * 0.7, n * 0.7, n * 0.7), 'forged_metal');
        }
      } else {
        const wCol = sector % 3 === 0 ? ashWarm : (sector % 3 === 1 ? ashBase : ashDark);
        g.set(x, y, zBack, jitterHex(wCol, n, n * 0.85, n * 0.7), 'timber');
        g.set(x, y, zFront, jitterHex(wCol, n + 4, n * 0.85, n * 0.7), 'timber');
        if (isRadialStrap && zFront + 1 < GRID_D) {
          g.set(x, y, zFront + 1, jitterHex(steelMid, n * 0.65, n * 0.65, n * 0.65), 'forged_metal');
        }
      }
    }
  }

  // 2. Raised forged steel hemispherical umbo boss (+Z center).
  for (let y = 34; y <= 63; y += 1) {
    for (let x = 35; x <= 64; x += 1) {
      const r = Math.hypot(x - cx, y - cy);
      if (r > 13.5) continue;
      const zBase = 8;
      if (r >= 10.2) {
        const isRivet = Math.round(Math.atan2(y - cy, x - cx) * 6) % 2 === 0 && Math.abs(r - 11.8) < 0.8;
        g.set(x, y, zBase, jitterHex(isRivet ? steelBright : steelDark, 6, 6, 6), 'forged_metal');
        if (isRivet) g.set(x, y, zBase + 1, jitterHex(steelBright, 4, 4, 4), 'forged_metal');
      } else {
        const domeH = Math.round(4.0 * Math.sqrt(Math.max(0, 1 - (r / 10.2) ** 2)));
        for (let dz = 0; dz <= domeH; dz += 1) {
          const z = zBase + dz;
          if (z < GRID_D) {
            const n = (hash3(x, y, z, 31) - 0.5) * 14;
            g.set(x, y, z, jitterHex(dz >= 3 ? steelBright : (dz >= 1 ? steelMid : steelDark), n, n, n), 'forged_metal');
          }
        }
      }
    }
  }

  // 3. Rear (-Z) padded leather liner pad, central grip bar & leather arm strap.
  for (let y = 30; y <= 67; y += 1) {
    for (let x = 30; x <= 69; x += 1) {
      if (Math.hypot(x - cx, y - cy) > 19) continue;
      const dome = Math.round(2.8 * (1 - Math.min(1, (Math.hypot(x - cx, y - cy) / R) ** 2)));
      const z = 4 + dome;
      const n = (hash3(x, y, z, 41) - 0.5) * 14;
      g.set(x, y, z, jitterHex(leatherDark, n * 0.7, n * 0.5, n * 0.4), 'fur');
    }
  }

  // Central horizontal hardwood grip bar wrapped in leather (recessed behind umbo).
  for (let x = 36; x <= 63; x += 1) {
    const isEnd = x <= 39 || x >= 60;
    const zStart = 2;
    const zEnd = isEnd ? 7 : 3;
    for (let z = zStart; z <= zEnd; z += 1) {
      for (let y = 47; y <= 50; y += 1) {
        const n = (hash3(x, y, z, 53) - 0.5) * 14;
        const isWrap = !isEnd && (x % 2 === 0);
        g.set(x, y, z, jitterHex(isWrap ? leatherMid : 0x704b2b, n, n * 0.8, n * 0.6), isWrap ? 'fur' : 'timber');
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
  name: '铁箍圆木护盾',
  nameEn: 'Iron-Banded Round Shield',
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
