/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/wpn_univ_iron_garden_hoe.js
 * COMMON-07 standalone two-handed farm/yard tool: Iron Garden Hoe (长柄除草铁锄).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_iron_garden_hoe';
export const VOXEL_SIZE = 0.008;

const GRID_W = 28;
const GRID_H = 177;
const GRID_D = 30;
const HEIGHT_VOX = 175; // 175 * 0.008 = 1.400m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const GRIP_Y = +(68 * VOXEL_SIZE).toFixed(4);
const SEC_GRIP_Y = +(116 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'tool_gather';
const MATERIAL_KEYS = Object.freeze(['iron', 'timber']);

export const weaponMeta = Object.freeze({
  standardId: 'weapon.tool',
  weaponClass: 'tool_gather',
  attackClass: 'tool_gather',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.032,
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
  toolActionPoint: Object.freeze([0, 1.24, 0.14]),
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

function buildIronGardenHoeGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const cx = (GRID_W - 1) / 2;
  const cz = 8; // Shaft sits toward back of grid so hoe blade projects forward (+Z)

  const woodLight = 0xab8052;
  const woodMid = 0x855c35;
  const woodDark = 0x5c3e22;
  const ironEdge = 0x9aa2aa;
  const ironMid = 0x626a72;
  const ironDark = 0x3b4046;

  // Long timber handle standing upright at y: 0..162
  for (let y = 0; y <= 162; y += 1) {
    const radius = y < 3 ? 1.85 : 2.1;
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        if (Math.hypot(x - cx, z - cz) > radius) continue;
        const n = hash3(x, y, z, 17);
        const fine = (hash3(x, y, z, 29) - 0.5) * 16;
        const base = n < 0.28 ? woodDark : (n < 0.72 ? woodMid : woodLight);
        g.set(x, y, z, jitterHex(base, fine, fine * 0.76, fine * 0.5), 'timber');
      }
    }
  }

  // Forged iron ferrule socket collar at top of handle (y: 158..HEIGHT_VOX-1)
  for (let y = 158; y < HEIGHT_VOX; y += 1) {
    const radius = y >= 172 ? 2.85 : 2.55;
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        if (Math.hypot(x - cx, z - cz) > radius) continue;
        const fine = (hash3(x, y, z, 41) - 0.5) * 14;
        g.set(x, y, z, jitterHex(y % 3 === 0 ? ironMid : ironDark, fine, fine, fine), 'iron');
      }
    }
  }

  // Curved gooseneck tang bending 90 degrees forward (+Z) from socket to blade
  for (let i = 0; i <= 20; i += 1) {
    const t = i / 20;
    const ny = Math.round(169 - Math.sin(t * Math.PI * 0.5) * 4);
    const nz = Math.round(cz + 2 + t * 14);
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        if (Math.abs(dx) === 1 && Math.abs(dy) === 1) continue;
        const px = Math.round(cx + dx);
        const py = ny + dy;
        if (!g.inBounds(px, py, nz)) continue;
        const fine = (hash3(px, py, nz, 53) - 0.5) * 12;
        g.set(px, py, nz, jitterHex(ironDark, fine, fine, fine), 'iron');
      }
    }
  }

  // Beveled horizontal trapezoidal weeding blade hanging down from gooseneck (~0.18m wide = 22 vox)
  const bz = cz + 16;
  for (let y = 150; y <= 167; y += 1) {
    const t = (y - 150) / 17; // 0 = bottom cutting edge, 1 = top spine
    const halfW = 11.2 - t * 2.8;
    const zThickness = y <= 152 ? 0 : 1;
    for (let x = 0; x < GRID_W; x += 1) {
      if (Math.abs(x - cx) > halfW) continue;
      for (let oz = 0; oz <= zThickness; oz += 1) {
        const pz = bz + oz;
        if (!g.inBounds(x, y, pz)) continue;
        const isEdge = y <= 153;
        const fine = (hash3(x, y, pz, 67) - 0.5) * 16;
        g.set(x, y, pz, jitterHex(isEdge ? ironEdge : (y >= 165 ? ironDark : ironMid), fine, fine, fine), 'iron');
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

  const fullGrid = buildIronGardenHoeGrid();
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
  name: '长柄除草铁锄',
  nameEn: 'Iron Garden Hoe',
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
