/**
 * @file src/content/packs/weapons_tools/common_starter_ranged_shields/wpn_univ_dented_iron_kite_shield.js
 * COMMON-04 standalone starter shield: Dented Iron Kite Shield.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_dented_iron_kite_shield';
export const VOXEL_SIZE = 0.008;

const GRID_W = 78;
const GRID_H = 133;
const GRID_D = 15;
const HEIGHT_VOX = 131; // 131 * 0.008 = 1.048m (matches safeTargetLengthM 1.05)
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const FRONT_Z = +(7 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'shield';
const MATERIAL_KEYS = Object.freeze(['iron', 'forged_metal', 'fur']);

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

function kiteHalfWidth(y) {
  const t = y / (HEIGHT_VOX - 1);
  if (t >= 0.72) {
    // Rounded upper dome cap (t = 0.72..1.0)
    const u = (t - 0.72) / 0.28;
    return 35.5 * Math.sqrt(Math.max(0.01, 1 - u * u));
  }
  // Long tapering teardrop lower tail down to rounded point at y = 0
  return 2.6 + 32.9 * Math.pow(t / 0.72, 0.78);
}

function buildShieldGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  const cx = 38.5;
  const ironBase = 0x565d66;
  const ironDark = 0x373c42;
  const ironDent = 0x434850;
  const steelMid = 0x828c99;
  const steelBright = 0xb0b8c4;
  const leatherDark = 0x3f281a;
  const leatherMid = 0x623e27;

  // Battle dent centers (x, y, radius).
  const dents = [
    [25, 88, 6.5],
    [53, 62, 5.5],
    [31, 38, 4.8],
  ];

  // 1. Deeply cambered elongated iron teardrop kite shield with sculpted battle dents.
  for (let y = 0; y < HEIGHT_VOX; y += 1) {
    const hw = kiteHalfWidth(y);
    for (let x = 0; x < GRID_W; x += 1) {
      const dx = x - cx;
      if (Math.abs(dx) > hw) continue;

      const camber = Math.round(4.6 * (1 - Math.min(1, (dx / 36) ** 2)));
      let dentDepth = 0;
      for (const [ddx, ddy, dr] of dents) {
        if (Math.hypot(x - ddx, y - ddy) < dr) {
          dentDepth = 1;
          break;
        }
      }

      const zBack = 5 + camber;
      const zFront = zBack + 2 - dentDepth;
      const isEdge = Math.abs(dx) >= hw - 3.0 || y <= 4 || y >= HEIGHT_VOX - 4;
      const isSpine = Math.abs(dx) <= 2.2 && y >= 14 && y <= HEIGHT_VOX - 10;
      const isBrowBand = y >= 92 && y <= 97 && Math.abs(dx) < hw - 2.0;
      const n = (hash3(x, y, zFront, 23) - 0.5) * 16;

      // Rear padded dark leather backing liner inside edge rim.
      if (!isEdge) {
        g.set(x, y, zBack, jitterHex(leatherDark, n * 0.65, n * 0.5, n * 0.4), 'fur');
      } else {
        g.set(x, y, zBack, jitterHex(steelMid, n * 0.7, n * 0.7, n * 0.7), 'forged_metal');
      }

      for (let z = zBack + 1; z <= zFront; z += 1) {
        if (isEdge) {
          const isRivet = (y % 12 === 0) && Math.abs(dx) >= hw - 2.2 && Math.abs(dx) <= hw - 1.0;
          g.set(x, y, z, jitterHex(isRivet ? steelBright : steelMid, n * 0.7, n * 0.7, n * 0.7), 'forged_metal');
        } else {
          g.set(x, y, z, jitterHex(dentDepth ? ironDent : (z === zBack + 1 ? ironDark : ironBase), n, n, n), 'iron');
        }
      }

      // Raised forged steel central spine & upper brow reinforcement band.
      if ((isSpine || isBrowBand) && zFront + 1 < GRID_D) {
        const isRivet = (isSpine && y % 14 === 0) || (isBrowBand && Math.abs(dx) % 11 === 0);
        g.set(x, y, zFront + 1, jitterHex(isRivet ? steelBright : steelMid, n * 0.7, n * 0.7, n * 0.7), 'forged_metal');
      }
    }
  }

  // 2. Rear (-Z) vertical leather forearm strap & horizontal leather fist grip strap.
  for (let y = 58; y <= 82; y += 1) {
    const isEnd = y <= 61 || y >= 79;
    const zStart = 2;
    const zEnd = isEnd ? 9 : 4;
    for (let z = zStart; z <= zEnd; z += 1) {
      for (let x = 25; x <= 30; x += 1) {
        const n = (hash3(x, y, z, 59) - 0.5) * 13;
        g.set(x, y, z, jitterHex(isEnd ? leatherDark : leatherMid, n * 0.7, n * 0.55, n * 0.4), 'fur');
      }
    }
  }
  for (let x = 44; x <= 53; x += 1) {
    const isEnd = x <= 46 || x >= 51;
    const zStart = 2;
    const zEnd = isEnd ? 8 : 4;
    for (let z = zStart; z <= zEnd; z += 1) {
      for (let y = 66; y <= 72; y += 1) {
        const n = (hash3(x, y, z, 67) - 0.5) * 13;
        g.set(x, y, z, jitterHex(isEnd ? leatherDark : leatherMid, n * 0.7, n * 0.55, n * 0.4), 'fur');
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
  name: '凹痕铁皮鸢盾',
  nameEn: 'Dented Iron Kite Shield',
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
