/**
 * @file src/content/packs/weapons_tools/common_starter_ranged_shields/wpn_univ_rough_plank_shield.js
 * COMMON-04 standalone starter shield: Rough Plank Wooden Shield.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_rough_plank_shield';
export const VOXEL_SIZE = 0.008;

const GRID_W = 92;
const GRID_H = 92;
const GRID_D = 14;
const DIAM_VOX = 90; // 90 * 0.008 = 0.720m
const SPAN_Y = +(DIAM_VOX * VOXEL_SIZE).toFixed(4);
const FRONT_Z = +(6 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'shield';
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'fur']);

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

  const cx = 45.5;
  const cy = 44.5; // minY === 0 when R = 44.55
  const R = 44.55;
  const plankPalette = [0x8b623b, 0x7c5432, 0x996d44, 0x744d2d, 0x8f663e, 0x7a5230, 0x946840];
  const ironMid = 0x4f555e;
  const ironDark = 0x363b42;
  const ironLight = 0x6c737d;
  const leatherDark = 0x472d1c;
  const leatherMid = 0x694228;

  // 1. Cambered vertical rough-hewn plank board (thickness 2 voxels) + leather rim binding.
  for (let y = 0; y < DIAM_VOX; y += 1) {
    for (let x = 0; x < GRID_W; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > R) continue;

      const camber = Math.round(3.0 * (1 - Math.min(1, (dx / R) ** 2)));
      const zBack = 5 + camber;
      const zFront = zBack + 1;
      const isRim = r >= R - 3.0;

      const plankIdx = Math.max(0, Math.min(6, Math.floor((dx + R) / (2 * R / 7))));
      const plankEdge = Math.abs(((dx + R) % (2 * R / 7)) - 0) < 0.9;
      const grain = Math.sin(y * 0.45 + plankIdx * 1.9) * 6;
      const n = (hash3(x, y, zFront, 13) - 0.5) * 18;

      if (isRim) {
        for (let z = zBack; z <= zFront + 1; z += 1) {
          const isStitch = z === zFront + 1 && (Math.round(Math.atan2(dy, dx) * 18) % 2 === 0);
          g.set(x, y, z, jitterHex(isStitch ? leatherDark : leatherMid, n * 0.6, n * 0.5, n * 0.4), 'fur');
        }
      } else {
        const base = plankEdge ? 0x4f351e : plankPalette[plankIdx];
        g.set(x, y, zBack, jitterHex(base, n + grain, n * 0.85 + grain * 0.8, n * 0.7), 'timber');
        g.set(x, y, zFront, jitterHex(base, n + grain + 4, n * 0.85 + grain * 0.8, n * 0.7), 'timber');
      }
    }
  }

  // 2. Two horizontal riveted iron cross-bars + central strap boss on front (+Z).
  for (const barY of [26, 63]) {
    for (let y = barY - 3; y <= barY + 3; y += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        if (Math.hypot(dx, dy) > R - 2.2) continue;
        const camber = Math.round(3.0 * (1 - Math.min(1, (dx / R) ** 2)));
        const z = 7 + camber;
        const isEdge = y === barY - 3 || y === barY + 3;
        const isRivet = (Math.abs(y - barY) <= 1) && (Math.abs(dx) % 14 <= 1);
        const n = (hash3(x, y, z, 29) - 0.5) * 16;
        g.set(x, y, z, jitterHex(isRivet ? ironLight : (isEdge ? ironDark : ironMid), n, n, n), 'iron');
        if (isRivet && z + 1 < GRID_D) {
          g.set(x, y, z + 1, jitterHex(ironLight, n, n, n), 'iron');
        }
      }
    }
  }

  // Small forged iron center boss cap (raised relief).
  for (let y = 39; y <= 50; y += 1) {
    for (let x = 40; x <= 51; x += 1) {
      const r = Math.hypot(x - cx, y - cy);
      if (r > 5.8) continue;
      const camber = Math.round(3.0 * (1 - Math.min(1, ((x - cx) / R) ** 2)));
      const zBase = 7 + camber;
      const h = r <= 3.0 ? 2 : 1;
      for (let dz = 0; dz < h; dz += 1) {
        const z = zBase + dz;
        if (z < GRID_D) {
          const n = (hash3(x, y, z, 37) - 0.5) * 14;
          g.set(x, y, z, jitterHex(dz === 1 ? ironLight : ironMid, n, n, n), 'iron');
        }
      }
    }
  }

  // 3. Rear (-Z) vertical wooden brace bars + raised wooden fist grip handle + leather forearm strap.
  for (const bx of [29, 62]) {
    for (let y = 18; y <= 71; y += 1) {
      if (Math.hypot(bx - cx, y - cy) > R - 5) continue;
      const camber = Math.round(3.0 * (1 - Math.min(1, ((bx - cx) / R) ** 2)));
      const zB = 4 + camber;
      for (let dx = -1; dx <= 1; dx += 1) {
        const n = (hash3(bx + dx, y, zB, 43) - 0.5) * 15;
        g.set(bx + dx, y, zB, jitterHex(0x6b4728, n, n * 0.85, n * 0.7), 'timber');
      }
    }
  }

  // Central wooden grip handle bridge (rear -Z, projecting to z = 2).
  for (let y = 36; y <= 53; y += 1) {
    const isPost = y <= 38 || y >= 51;
    const zStart = isPost ? 2 : 2;
    const zEnd = isPost ? 7 : 3;
    for (let z = zStart; z <= zEnd; z += 1) {
      for (let x = 44; x <= 47; x += 1) {
        const n = (hash3(x, y, z, 53) - 0.5) * 14;
        g.set(x, y, z, jitterHex(isPost ? leatherDark : 0x5c3c22, n, n * 0.85, n * 0.7), isPost ? 'fur' : 'timber');
      }
    }
  }

  // Curved leather forearm strap on left rear side (-X from center).
  for (let y = 35; y <= 54; y += 1) {
    const isTopBot = y <= 37 || y >= 52;
    const zStart = 2;
    const zEnd = isTopBot ? 7 : 3;
    for (let z = zStart; z <= zEnd; z += 1) {
      for (let x = 27; x <= 32; x += 1) {
        const n = (hash3(x, y, z, 61) - 0.5) * 14;
        g.set(x, y, z, jitterHex(leatherMid, n, n * 0.7, n * 0.5), 'fur');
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
  name: '粗拼木板圆盾',
  nameEn: 'Rough Plank Wooden Shield',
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
