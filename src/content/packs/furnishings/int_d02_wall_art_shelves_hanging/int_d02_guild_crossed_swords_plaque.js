/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_guild_crossed_swords_plaque.js
 * Wave INT-D02 — Guild Crossed-Swords Heraldic Plaque (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_guild_crossed_swords_plaque';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '公会交叉双剑纹章盾牌';
const DISPLAY_NAME_EN = 'Guild Crossed-Swords Heraldic Plaque';
const MATERIAL_KEYS = Object.freeze(['timber', 'forged_metal', 'brass', 'fabric']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_art_plaque',
  'kingdom_morningstar',
  'universal',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.06,
  roomTypes: Object.freeze(['guild_hall', 'tavern', 'barracks']),
  cultures: Object.freeze(['morningstar', 'universal']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: WORLD_TAGS,
    mounts: Object.freeze(['wall_mounted']),
  }),
});

function rgb(r, g, b) {
  return (Math.max(0, Math.min(255, Math.round(r))) << 16)
    | (Math.max(0, Math.min(255, Math.round(g))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function downsampleLod1(src) {
  const dx = Math.ceil(src.dimX / 2);
  const dy = Math.ceil(src.dimY / 2);
  const dz = Math.ceil(src.dimZ / 2);
  const out = grid(dx, dy, dz, src.voxelSizeMeters * 2);
  for (let y = 0; y < dy; y += 1) {
    for (let z = 0; z < dz; z += 1) {
      for (let x = 0; x < dx; x += 1) {
        let best = 0;
        let bestMat = null;
        let bestW = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          for (let oz = 0; oz < 2; oz += 1) {
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              const sy = y * 2 + oy;
              const sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1];
              const w = mk === 'brass' ? 4 : (mk === 'forged_metal' ? 3 : (mk === 'fabric' ? 2 : 1));
              if (w > bestW) {
                bestW = w;
                best = v & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestMat) out.set(x, y, z, best, bestMat);
      }
    }
  }
  return out;
}

function shieldHalfWidth(y) {
  if (y >= 17) return 11.5;
  const t = y / 17;
  return 11.5 * Math.pow(t, 0.72);
}

function buildGrid() {
  // 31 x 34 x 7 @ 0.03125m -> 0.9688m x 1.0625m x 0.2188m
  const W = 31;
  const H = 34;
  const D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = (W - 1) / 2;

  // Heater-shield oak backing z=0..2 with brass studs & crimson chevron
  for (let y = 0; y <= 29; y += 1) {
    const hw = shieldHalfWidth(y);
    for (let x = 0; x < W; x += 1) {
      const adx = Math.abs(x - cx);
      if (adx > hw) continue;
      const n = Math.sin(x * 0.43 + y * 0.31) * 6 + ((x + y) & 1) * 3;
      const isBorder = adx > hw - 1.7 || y >= 28 || y <= 1;

      g.set(x, y, 0, rgb(66 + n, 42 + n * 0.6, 26 + n * 0.4), 'timber');
      g.set(x, y, 1, rgb(84 + n, 54 + n * 0.6, 32 + n * 0.4), 'timber');

      if (isBorder) {
        const stud = (x + y) % 4 === 0;
        g.set(x, y, 2, stud ? rgb(224, 186, 78) : rgb(104 + n, 66 + n * 0.6, 36 + n * 0.4), stud ? 'brass' : 'timber');
      } else {
        const chevDist = Math.abs((y - 16) + adx * 0.85);
        const isChev = chevDist <= 2.3;
        const isGoldTrim = chevDist > 2.3 && chevDist <= 3.1;
        if (isChev) {
          g.set(x, y, 2, rgb(156 + n, 36 + n * 0.3, 38 + n * 0.3), 'fabric');
        } else if (isGoldTrim) {
          g.set(x, y, 2, rgb(212, 174, 72), 'brass');
        } else {
          g.set(x, y, 2, rgb(92 + n, 58 + n * 0.6, 34 + n * 0.4), 'timber');
        }
      }
    }
  }

  // Two diagonally crossed 3D forged_metal longswords (+2..4v proud, z=3..6)
  for (const dir of [-1, 1]) {
    const zBase = dir === -1 ? 3 : 4;
    for (let s = -15; s <= 15; s += 0.5) {
      const x = Math.round(cx + s * dir * 0.82);
      const y = Math.round(17 + s * 0.94);
      if (x < 0 || x >= W || y < 0 || y >= H) continue;
      const isBlade = s > -6;
      const isGuard = s >= -7.5 && s <= -6;
      const isGrip = s < -7.5 && s >= -12.5;
      const isPommel = s < -12.5;

      if (isBlade) {
        g.set(x, y, zBase, rgb(176, 182, 192), 'forged_metal');
        g.set(x, y, zBase + 1, rgb(206, 212, 222), 'forged_metal');
        if (dir === 1 && s > -2 && s < 2) {
          g.set(x, y, 6, rgb(224, 228, 236), 'forged_metal');
        }
      } else if (isGuard) {
        for (let k = -3; k <= 3; k += 1) {
          const gx = Math.round(x + k * 0.72);
          const gy = Math.round(y - k * dir * 0.64);
          if (gx >= 0 && gx < W && gy >= 0 && gy < H) {
            g.set(gx, gy, zBase, rgb(216, 178, 76), 'brass');
            g.set(gx, gy, zBase + 1, rgb(228, 192, 86), 'brass');
          }
        }
      } else if (isGrip) {
        g.set(x, y, zBase, rgb(92, 40, 36), 'fabric');
        g.set(x, y, zBase + 1, rgb(116, 48, 42), 'fabric');
      } else if (isPommel) {
        g.set(x, y, zBase, rgb(216, 178, 76), 'brass');
        g.set(x, y, zBase + 1, rgb(232, 194, 88), 'brass');
      }
      // Solid bridge down to shield z=2 so crossed swords never float
      if (zBase > 3) {
        g.set(x, y, 3, isBlade ? rgb(148, 154, 164) : rgb(186, 148, 60), isBlade ? 'forged_metal' : 'brass');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const lodLevel = opts.lodLevel ?? opts.lod ?? 0;
  const g0 = buildGrid();
  const targetGrid = lodLevel >= 1 ? downsampleLod1(g0) : g0;
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(
    opts.id || ITEM_ID,
    targetGrid,
    { ...opts, lodLevel: 0, lod: 0 },
    {
      category: 'furnishing',
      worldRole: 'decoration',
      subFamily: 'wall_art_plaque',
      voxelSizeMeters: targetGrid.voxelSizeMeters,
      materialKeys: MATERIAL_KEYS,
    },
  );
}

export function build(idOrOpts, maybeOpts, maybeCtx) {
  if (typeof idOrOpts === 'string') {
    return buildVisual({ ...maybeCtx, ...maybeOpts, id: idOrOpts });
  }
  return buildVisual(idOrOpts || {});
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d02_wall_art_shelves_hanging',
  displayNameZh: DISPLAY_NAME_ZH,
  displayNameEn: DISPLAY_NAME_EN,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'furnishing',
  worldRole: 'decoration',
  subFamily: 'wall_art_plaque',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement: INTERIOR_PLACEMENT,
  worldTags: WORLD_TAGS,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
