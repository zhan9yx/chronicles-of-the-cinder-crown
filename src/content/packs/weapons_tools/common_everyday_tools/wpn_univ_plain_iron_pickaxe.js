/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/wpn_univ_plain_iron_pickaxe.js
 * COMMON-07 standalone two-handed farm/yard tool: Plain Iron Pickaxe (素铁双尖采掘镐).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_plain_iron_pickaxe';
export const VOXEL_SIZE = 0.008;

const GRID_W = 68;
const GRID_H = 117;
const GRID_D = 14;
const HEIGHT_VOX = 115; // 115 * 0.008 = 0.920m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const GRIP_Y = +(32 * VOXEL_SIZE).toFixed(4);
const SEC_GRIP_Y = +(68 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'tool_gather';
const MATERIAL_KEYS = Object.freeze(['forged_metal', 'timber', 'endgrain']);

export const weaponMeta = Object.freeze({
  standardId: 'weapon.tool',
  weaponClass: 'tool_gather',
  attackClass: 'tool_gather',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.038,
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
  toolActionPoint: Object.freeze([0.24, 0.80, 0]),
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

function buildPlainIronPickaxeGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);

  const cx = (GRID_W - 1) / 2;
  const cz = (GRID_D - 1) / 2;

  const metalBright = 0x9fa7b0;
  const metalMid = 0x676f78;
  const metalDark = 0x3b4046;
  const woodLight = 0xb38b59;
  const woodMid = 0x8b6239;
  const woodDark = 0x614225;
  const endLight = 0xc9a574;

  // Oval ash timber haft (y: 0..HEIGHT_VOX-1), wedged endgrain butt and top eye
  for (let y = 0; y < HEIGHT_VOX; y += 1) {
    const t = y / (HEIGHT_VOX - 1);
    const rx = 2.6 + (t > 0.8 ? (t - 0.8) * 3.0 : 0);
    const rz = 1.9 + (t > 0.8 ? (t - 0.8) * 1.6 : 0);
    const isEnd = y <= 1 || y >= HEIGHT_VOX - 2;
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        if (nx * nx + nz * nz > 1.0) continue;
        const n = hash3(x, y, z, 19);
        const fine = (hash3(x, y, z, 31) - 0.5) * 16;
        if (isEnd) {
          g.set(x, y, z, jitterHex(endLight, fine * 0.7, fine * 0.6, fine * 0.4), 'endgrain');
        } else {
          const base = n < 0.28 ? woodDark : (n < 0.72 ? woodMid : woodLight);
          g.set(x, y, z, jitterHex(base, fine, fine * 0.76, fine * 0.5), 'timber');
        }
      }
    }
  }

  // Thick central forged iron eye socket (y: 100..112)
  for (let y = 100; y <= 112; y += 1) {
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        if (dx > 5.2 || dz > 4.0) continue;
        // Preserve inner timber eye core so top endgrain wedge shows cleanly
        if (dx <= 2.3 && dz <= 1.8 && y >= 109) continue;
        const fine = (hash3(x, y, z, 43) - 0.5) * 16;
        const isRim = y === 100 || y === 112;
        g.set(x, y, z, jitterHex(isRim ? metalDark : metalMid, fine, fine, fine), 'forged_metal');
      }
    }
  }

  // Right arm: arched pointed rock spike (+X)
  for (let dx = 4; dx <= 31; dx += 1) {
    const t = (dx - 4) / 27; // 0 = eye, 1 = needle point
    const archY = 106.5 - t * t * 14.5;
    const halfH = Math.max(0.6, 4.2 * (1 - t * 0.85));
    const halfD = Math.max(0.6, 3.0 * (1 - t * 0.8));
    const px = Math.round(cx + dx);
    for (let y = Math.floor(archY - halfH); y <= Math.ceil(archY + halfH); y += 1) {
      for (let z = Math.floor(cz - halfD); z <= Math.ceil(cz + halfD); z += 1) {
        const ny = (y - archY) / halfH;
        const nz = (z - cz) / halfD;
        if (Math.abs(ny) + Math.abs(nz) > 1.35) continue;
        if (!g.inBounds(px, y, z)) continue;
        const fine = (hash3(px, y, z, 59) - 0.5) * 16;
        const isTip = t > 0.72;
        g.set(px, y, z, jitterHex(isTip ? metalBright : (y < archY ? metalDark : metalMid), fine, fine, fine), 'forged_metal');
      }
    }
  }

  // Left arm: arched flat chisel-adze blade (-X)
  for (let dx = 4; dx <= 27; dx += 1) {
    const t = (dx - 4) / 23; // 0 = eye, 1 = broad chisel edge
    const archY = 106.5 - t * t * 11.5;
    const halfH = Math.max(0.7, 3.8 * (1 - t * 0.78));
    const halfD = 2.6 + t * 2.2; // Flares wider toward flat chisel edge!
    const px = Math.round(cx - dx);
    for (let y = Math.floor(archY - halfH); y <= Math.ceil(archY + halfH); y += 1) {
      for (let z = Math.floor(cz - halfD); z <= Math.ceil(cz + halfD); z += 1) {
        if (!g.inBounds(px, y, z)) continue;
        const fine = (hash3(px, y, z, 71) - 0.5) * 16;
        const isEdge = t > 0.78;
        g.set(px, y, z, jitterHex(isEdge ? metalBright : (y < archY ? metalDark : metalMid), fine, fine, fine), 'forged_metal');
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

  const fullGrid = buildPlainIronPickaxeGrid();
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
  name: '素铁双尖采掘镐',
  nameEn: 'Plain Iron Pickaxe',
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
