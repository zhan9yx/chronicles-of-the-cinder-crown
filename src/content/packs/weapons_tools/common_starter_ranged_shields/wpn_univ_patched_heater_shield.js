/**
 * @file src/content/packs/weapons_tools/common_starter_ranged_shields/wpn_univ_patched_heater_shield.js
 * COMMON-04 standalone starter shield: Patched Wooden Heater Shield.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_patched_heater_shield';
export const VOXEL_SIZE = 0.008;

const GRID_W = 80;
const GRID_H = 108;
const GRID_D = 14;
const HEIGHT_VOX = 106; // 106 * 0.008 = 0.848m (matches safeTargetLengthM 0.85)
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const FRONT_Z = +(6 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'shield';
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'fabric']);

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

function heaterHalfWidth(y) {
  const t = y / (HEIGHT_VOX - 1);
  if (t >= 0.65) {
    // Classic flat-top vertical heater shoulders
    return 37.0;
  }
  return 2.4 + 34.6 * Math.pow(t / 0.65, 0.72);
}

function buildShieldGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const cx = 39.5;
  const woodMid = 0x8f663c;
  const woodDark = 0x694726;
  const woodWarm = 0xa87949;
  const ironDark = 0x3b4047;
  const ironMid = 0x5d646e;
  const ironLight = 0x87909c;
  const canvasMid = 0xcbb893;
  const canvasDark = 0xa89471;

  // 1. Cambered flat-top wooden heater shield framed with riveted iron rim.
  for (let y = 0; y < HEIGHT_VOX; y += 1) {
    const hw = heaterHalfWidth(y);
    for (let x = 0; x < GRID_W; x += 1) {
      const dx = x - cx;
      if (Math.abs(dx) > hw) continue;

      const camber = Math.round(3.8 * (1 - Math.min(1, (dx / 38) ** 2)));
      const zBack = 5 + camber;
      const zFront = zBack + 1;
      const isEdge = Math.abs(dx) >= hw - 3.2 || y <= 3 || y >= HEIGHT_VOX - 4;
      const n = (hash3(x, y, zFront, 31) - 0.5) * 16;

      if (isEdge) {
        const isRivet = ((y % 11 === 0) && Math.abs(dx) >= hw - 2.2 && Math.abs(dx) <= hw - 1.0)
          || (y >= HEIGHT_VOX - 3 && Math.abs(dx) % 10 <= 1);
        g.set(x, y, zBack, jitterHex(ironDark, n * 0.7, n * 0.7, n * 0.7), 'iron');
        g.set(x, y, zFront, jitterHex(isRivet ? ironLight : ironMid, n * 0.7, n * 0.7, n * 0.7), 'iron');
        if (isRivet && zFront + 1 < GRID_D) {
          g.set(x, y, zFront + 1, jitterHex(ironLight, n * 0.6, n * 0.6, n * 0.6), 'iron');
        }
      } else {
        const plank = Math.floor((dx + 37) / 12) % 3;
        const wCol = plank === 0 ? woodWarm : (plank === 1 ? woodMid : woodDark);
        g.set(x, y, zBack, jitterHex(wCol, n, n * 0.85, n * 0.7), 'timber');
        g.set(x, y, zFront, jitterHex(wCol, n + 4, n * 0.85, n * 0.7), 'timber');
      }
    }
  }

  // 2. Front canvas/linen repair patch stitched across upper-left quadrant (fabric).
  for (let y = 64; y <= 88; y += 1) {
    for (let x = 14; x <= 38; x += 1) {
      const dx = x - cx;
      const camber = Math.round(3.8 * (1 - Math.min(1, (dx / 38) ** 2)));
      const z = 7 + camber;
      const isStitch = y === 64 || y === 88 || x === 14 || x === 38;
      const weave = ((x + y) % 2 === 0) ? 5 : -4;
      const n = (hash3(x, y, z, 41) - 0.5) * 14;
      g.set(x, y, z, jitterHex(isStitch ? canvasDark : canvasMid, n + weave, n + weave, n + weave * 0.8), 'fabric');
    }
  }

  // 3. Diagonal riveted iron repair strap bridging lower-right face (iron).
  for (let i = 0; i <= 32; i += 1) {
    const sx = Math.round(30 + i * 0.9);
    const sy = Math.round(30 + i * 0.75);
    if (Math.abs(sx - cx) >= heaterHalfWidth(sy) - 2.5) continue;
    for (let dy = -2; dy <= 2; dy += 1) {
      const y = sy + dy;
      const dx = sx - cx;
      const camber = Math.round(3.8 * (1 - Math.min(1, (dx / 38) ** 2)));
      const z = 7 + camber;
      const isRivet = (i % 8 === 0) && dy === 0;
      const n = (hash3(sx, y, z, 53) - 0.5) * 14;
      g.set(sx, y, z, jitterHex(isRivet ? ironLight : (Math.abs(dy) === 2 ? ironDark : ironMid), n, n, n), 'iron');
      if (isRivet && z + 1 < GRID_D) {
        g.set(sx, y, z + 1, jitterHex(ironLight, n, n, n), 'iron');
      }
    }
  }

  // 4. Rear (-Z) horizontal wooden grip bar + woven canvas forearm strap + iron anchor brackets.
  for (let x = 25; x <= 53; x += 1) {
    const isEnd = x <= 28 || x >= 50;
    const zStart = 2;
    const zEnd = isEnd ? 8 : 4;
    for (let z = zStart; z <= zEnd; z += 1) {
      for (let y = 55; y <= 59; y += 1) {
        const n = (hash3(x, y, z, 61) - 0.5) * 13;
        g.set(x, y, z, jitterHex(isEnd ? ironDark : woodWarm, n, n * 0.85, n * 0.7), isEnd ? 'iron' : 'timber');
      }
    }
  }
  for (let y = 48; y <= 66; y += 1) {
    const isEnd = y <= 50 || y >= 64;
    const zStart = 2;
    const zEnd = isEnd ? 8 : 4;
    for (let z = zStart; z <= zEnd; z += 1) {
      for (let x = 20; x <= 24; x += 1) {
        const n = (hash3(x, y, z, 71) - 0.5) * 13;
        g.set(x, y, z, jitterHex(isEnd ? ironMid : canvasMid, n * 0.7, n * 0.7, n * 0.6), isEnd ? 'iron' : 'fabric');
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
  name: '修补木面三角盾',
  nameEn: 'Patched Wooden Heater Shield',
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
