/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/wpn_univ_square_flat_spade.js
 * COMMON-07 standalone two-handed farm/yard tool: Flat Square Garden Spade (平口挖土铁铲).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_square_flat_spade';
export const VOXEL_SIZE = 0.008;

const GRID_W = 28;
const GRID_H = 157;
const GRID_D = 16;
const HEIGHT_VOX = 155; // 155 * 0.008 = 1.240m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const GRIP_Y = +(92 * VOXEL_SIZE).toFixed(4);
const SEC_GRIP_Y = +(148 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'tool_gather';
const MATERIAL_KEYS = Object.freeze(['iron', 'timber', 'soil']);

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
  toolActionPoint: Object.freeze([0, 0.012, 0]),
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

function buildSquareFlatSpadeGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  const cx = (GRID_W - 1) / 2;
  const cz = (GRID_D - 1) / 2;

  const ironEdge = 0x9aa2aa;
  const ironMid = 0x626a72;
  const ironDark = 0x3b4046;
  const soilDark = 0x4f3825;
  const soilMid = 0x6c4c30;
  const woodLight = 0xa97d4d;
  const woodMid = 0x825a34;
  const woodDark = 0x5c3e23;

  // Slightly concave square-lip spade blade (y: 0..34)
  for (let y = 0; y <= 34; y += 1) {
    const t = y / 34;
    const halfW = 11.2 + t * 0.6;
    const curveZ = 1.6 * Math.sin(t * Math.PI * 0.7);
    for (let x = 0; x < GRID_W; x += 1) {
      const dx = x - cx;
      if (Math.abs(dx) > halfW) continue;
      const nx = dx / halfW;
      const zCenter = cz + curveZ * (nx * nx - 0.5);
      const zMin = Math.round(zCenter - 0.7);
      const zMax = Math.round(zCenter + 0.7);
      for (let z = zMin; z <= zMax; z += 1) {
        if (!g.inBounds(x, y, z)) continue;
        const n = hash3(x, y, z, 13);
        const fine = (hash3(x, y, z, 29) - 0.5) * 16;
        // Soil dirt residue clinging unevenly along the lower cutting edge
        const isDirt = y <= 9 && (y <= 3 || n < (1 - y / 10) * 0.85);
        if (isDirt) {
          const sc = n < 0.45 ? soilDark : soilMid;
          g.set(x, y, z, jitterHex(sc, fine * 0.8, fine * 0.65, fine * 0.45), 'soil');
        } else {
          const isEdge = y <= 2 || Math.abs(nx) > 0.88;
          g.set(x, y, z, jitterHex(isEdge ? ironEdge : (y > 30 ? ironDark : ironMid), fine, fine, fine), 'iron');
        }
      }
    }
    // Rolled foot-step treads along the top edge of blade (y: 33..35)
    if (y >= 33 && y <= 34) {
      for (let x = Math.round(cx - 11); x <= Math.round(cx + 11); x += 1) {
        if (Math.abs(x - cx) < 2.8) continue;
        const z0 = Math.round(cz - 1);
        const z1 = Math.round(cz + 2);
        for (let z = z0; z <= z1; z += 1) {
          if (g.inBounds(x, y, z)) g.set(x, y, z, ironDark, 'iron');
        }
      }
    }
  }

  // Iron socket collar (y: 31..49)
  for (let y = 31; y <= 49; y += 1) {
    const t = (y - 31) / 18;
    const radius = 2.75 - t * 0.45;
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        if (Math.hypot(x - cx, z - cz) > radius) continue;
        const fine = (hash3(x, y, z, 37) - 0.5) * 14;
        g.set(x, y, z, jitterHex(y % 4 === 0 ? ironMid : ironDark, fine, fine, fine), 'iron');
      }
    }
  }

  // Timber shaft (y: 46..149)
  for (let y = 46; y <= 149; y += 1) {
    const radius = 2.1;
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        if (Math.hypot(x - cx, z - cz) > radius) continue;
        const n = hash3(x, y, z, 53);
        const fine = (hash3(x, y, z, 67) - 0.5) * 16;
        const base = n < 0.28 ? woodDark : (n < 0.72 ? woodMid : woodLight);
        g.set(x, y, z, jitterHex(base, fine, fine * 0.75, fine * 0.5), 'timber');
      }
    }
  }

  // Iron ferrule collar under T-grip (y: 147..150)
  for (let y = 147; y <= 150; y += 1) {
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        if (Math.hypot(x - cx, z - cz) > 2.55) continue;
        g.set(x, y, z, ironMid, 'iron');
      }
    }
  }

  // Carved horizontal T-bar timber grip (y: 150..154)
  for (let x = Math.round(cx - 8); x <= Math.round(cx + 8); x += 1) {
    for (let y = 150; y < HEIGHT_VOX; y += 1) {
      for (let z = 0; z < GRID_D; z += 1) {
        if (Math.hypot(y - 152, z - cz) > 2.05) continue;
        const n = hash3(x, y, z, 79);
        const fine = (hash3(x, y, z, 89) - 0.5) * 14;
        g.set(x, y, z, jitterHex(n < 0.45 ? woodMid : woodLight, fine, fine * 0.75, fine * 0.5), 'timber');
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

  const fullGrid = buildSquareFlatSpadeGrid();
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
  name: '平口挖土铁铲',
  nameEn: 'Flat Square Garden Spade',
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
