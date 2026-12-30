/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/wpn_univ_iron_round_shovel.js
 * COMMON-07 standalone two-handed farm/yard tool: Wooden-Handled Iron Shovel (木柄铁头圆锹).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_iron_round_shovel';
export const VOXEL_SIZE = 0.008;

const GRID_W = 30;
const GRID_H = 167;
const GRID_D = 18;
const HEIGHT_VOX = 165; // 165 * 0.008 = 1.320m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const GRIP_Y = +(96 * VOXEL_SIZE).toFixed(4);
const SEC_GRIP_Y = +(156 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'tool_gather';
const MATERIAL_KEYS = Object.freeze(['iron', 'timber', 'endgrain']);

export const weaponMeta = Object.freeze({
  standardId: 'weapon.tool',
  weaponClass: 'tool_gather',
  attackClass: 'tool_gather',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, GRIP_Y, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    parentBoneId: 'grip.L',
    position: Object.freeze([0, SEC_GRIP_Y, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  toolActionPoint: Object.freeze([0, 0.016, 0]),
  tipPoint: Object.freeze([0, SPAN_Y, 0]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', SUB_KIND, 'weapon.tool']),
    mounts: Object.freeze(['hand_r', 'hand_l', 'surface']),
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

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, dr, dg, db) {
  const r = clampByte(((baseHex >>> 16) & 0xff) + dr);
  const g = clampByte(((baseHex >>> 8) & 0xff) + dg);
  const b = clampByte((baseHex & 0xff) + db);
  return (r << 16) | (g << 8) | b;
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMat = primaryKey;
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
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

function buildIronRoundShovelGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  const cx = (GRID_W - 1) / 2;
  const cz = (GRID_D - 1) / 2;

  const ironEdge = 0x9aa2aa;
  const ironMid = 0x676f77;
  const ironDark = 0x3e444a;
  const woodLight = 0xaa7f50;
  const woodMid = 0x845c36;
  const woodDark = 0x5d3e22;
  const endLight = 0xc9a574;

  // Spoon-dished round-point forged iron blade (y: 0..38)
  for (let y = 0; y <= 38; y += 1) {
    const t = y / 38; // 0 = pointed tip, 1 = shoulder
    const halfW = t < 0.55
      ? 2.0 + Math.sin((t / 0.55) * (Math.PI / 2)) * 10.6
      : 12.6 - Math.max(0, (t - 0.85) / 0.15) * 1.6;
    const dishDepth = 3.2 * Math.sin(t * Math.PI * 0.85);
    for (let x = 0; x < GRID_W; x += 1) {
      const dx = x - cx;
      if (Math.abs(dx) > halfW) continue;
      const nx = dx / Math.max(1, halfW);
      // Curved scoop dish along Z + slight central spine ridge
      const scoopZ = cz + dishDepth * (nx * nx - 0.55);
      const thickness = (Math.abs(nx) < 0.18 && y > 18) ? 1.8 : 1.0;
      const zMin = Math.round(scoopZ - thickness * 0.6);
      const zMax = Math.round(scoopZ + thickness * 0.6);
      for (let z = zMin; z <= zMax; z += 1) {
        if (!g.inBounds(x, y, z)) continue;
        const fine = (hash3(x, y, z, 17) - 0.5) * 16;
        const isEdge = y <= 5 || Math.abs(nx) > 0.86;
        const base = isEdge ? ironEdge : (y > 33 ? ironDark : ironMid);
        g.set(x, y, z, jitterHex(base, fine, fine, fine), 'iron');
      }
    }
    // Slight rolled foot-step shoulders on top rim of blade
    if (y >= 36 && y <= 38) {
      for (let x = Math.round(cx - 12); x <= Math.round(cx + 12); x += 1) {
        if (Math.abs(x - cx) < 3) continue;
        const pz = Math.round(cz + 1.0);
        if (g.inBounds(x, y, pz)) g.set(x, y, pz, ironDark, 'iron');
      }
    }
  }

  // Tapered riveted iron socket collar (y: 35..54)
  for (let y = 35; y <= 54; y += 1) {
    const t = (y - 35) / 19;
    const radius = 2.8 - t * 0.45;
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > radius) continue;
        const isRivet = (y === 42 || y === 49) && Math.abs(z - cz) < 0.8 && Math.abs(x - cx) > 1.7;
        const fine = (hash3(x, y, z, 29) - 0.5) * 14;
        g.set(x, y, z, jitterHex(isRivet ? ironEdge : ironDark, fine, fine, fine), 'iron');
      }
    }
  }

  // Timber shaft (y: 50..146)
  for (let y = 50; y <= 146; y += 1) {
    const radius = 2.15;
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > radius) continue;
        const n = hash3(x, y, z, 41);
        const fine = (hash3(x, y, z, 53) - 0.5) * 16;
        const base = n < 0.28 ? woodDark : (n < 0.72 ? woodMid : woodLight);
        g.set(x, y, z, jitterHex(base, fine, fine * 0.76, fine * 0.5), 'timber');
      }
    }
  }

  // Iron yoke collar below D-handle (y: 145..148)
  for (let y = 145; y <= 148; y += 1) {
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > 2.55) continue;
        const fine = (hash3(x, y, z, 61) - 0.5) * 12;
        g.set(x, y, z, jitterHex(ironMid, fine, fine, fine), 'iron');
      }
    }
  }

  // D-handle arms curving outward (y: 148..161)
  for (let y = 148; y <= 161; y += 1) {
    const t = (y - 148) / 13;
    const armX = 2.2 + Math.sin(t * Math.PI * 0.5) * 4.5;
    for (const side of [-1, 1]) {
      const acx = cx + side * armX;
      for (let z = 0; z < GRID_D; z += 1) {
        for (let x = 0; x < GRID_W; x += 1) {
          if (Math.hypot(x - acx, z - cz) > 1.7) continue;
          const fine = (hash3(x, y, z, 73) - 0.5) * 14;
          g.set(x, y, z, jitterHex(y < 152 ? ironMid : woodMid, fine, fine * 0.8, fine * 0.6), y < 152 ? 'iron' : 'timber');
        }
      }
    }
  }

  // Top horizontal D-grip bar with endgrain ends (y: 161..164)
  for (let x = Math.round(cx - 8); x <= Math.round(cx + 8); x += 1) {
    const isEnd = x <= Math.round(cx - 7) || x >= Math.round(cx + 7);
    for (let y = 161; y <= 164; y += 1) {
      for (let z = 0; z < GRID_D; z += 1) {
        if (Math.hypot(y - 162.5, z - cz) > 1.95) continue;
        const fine = (hash3(x, y, z, 83) - 0.5) * 14;
        g.set(x, y, z, jitterHex(isEnd ? endLight : woodLight, fine, fine * 0.78, fine * 0.55), isEnd ? 'endgrain' : 'timber');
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

  const fullGrid = buildIronRoundShovelGrid();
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
  packId: 'pack_weapons_common_everyday_tools',
  name: '木柄铁头圆锹',
  nameEn: 'Wooden-Handled Iron Shovel',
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
  secondaryGripSocket: weaponMeta.secondaryGripSocket,
  toolActionPoint: weaponMeta.toolActionPoint,
  tipPoint: weaponMeta.tipPoint,
  weaponMeta,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', SUB_KIND, 'weapon.tool']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
