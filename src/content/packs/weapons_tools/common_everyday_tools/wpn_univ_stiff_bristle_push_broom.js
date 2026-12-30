/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/wpn_univ_stiff_bristle_push_broom.js
 * COMMON-07 standalone two-handed farm/yard tool: Stiff Bristle Push Broom (硬毛木板推扫).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_stiff_bristle_push_broom';
export const VOXEL_SIZE = 0.008;

const GRID_W = 52;
const GRID_H = 180;
const GRID_D = 18;
const HEIGHT_VOX = 178; // 178 * 0.008 = 1.424m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const GRIP_Y = +(98 * VOXEL_SIZE).toFixed(4);
const SEC_GRIP_Y = +(142 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'tool_craft';
const MATERIAL_KEYS = Object.freeze(['timber', 'thatch', 'iron']);

export const weaponMeta = Object.freeze({
  standardId: 'weapon.tool',
  weaponClass: 'tool_gather',
  attackClass: 'tool_gather',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.034,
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
  toolActionPoint: Object.freeze([0, 0.024, 0]),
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

function buildPushBroomGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const cx = (GRID_W - 1) / 2;
  const cz = (GRID_D - 1) / 2;

  const woodLight = 0xa97d4d;
  const woodMid = 0x865d35;
  const woodDark = 0x5c3e23;
  const bristleWarm = 0xc99c52;
  const bristleMid = 0xa67c39;
  const bristleDark = 0x725122;
  const ironMid = 0x5a6168;
  const ironDark = 0x3b4046;

  // Wide hardwood brush head (48 vox = 0.384m wide), y: 12..17
  const halfHeadW = 23.5;
  for (let y = 12; y <= 17; y += 1) {
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const bevel = y === 17 ? 1.2 : 0;
        if (dx > halfHeadW - bevel * 0.6 || dz > 4.2 - bevel * 0.5) continue;
        const n = hash3(x, y, z, 19);
        const fine = (hash3(x, y, z, 31) - 0.5) * 16;
        const base = y === 17 ? woodLight : (n < 0.35 ? woodDark : (n < 0.78 ? woodMid : woodLight));
        g.set(x, y, z, jitterHex(base, fine, fine * 0.75, fine * 0.5), 'timber');
      }
    }
  }

  // Dense stiff bristle tufts below brush block (y: 0..11)
  for (let x = 2; x <= GRID_W - 3; x += 1) {
    for (let z = 5; z <= GRID_D - 6; z += 1) {
      const tuftCol = (x % 2 === 0 && z % 2 === 0);
      const tuftAlt = ((x + 1) % 2 === 0 && (z + 1) % 2 === 0);
      for (let y = 0; y <= 11; y += 1) {
        const isGap = y <= 4 && !tuftCol && !tuftAlt && hash3(x, y, z, 43) < 0.55;
        if (isGap && y < 3) continue;
        const n = hash3(x, Math.floor(y / 2), z, 59);
        const fine = (hash3(x, y, z, 67) - 0.5) * 18;
        const base = y <= 2 ? bristleDark : (n < 0.3 ? bristleDark : (n < 0.72 ? bristleMid : bristleWarm));
        g.set(x, y, z, jitterHex(base, fine, fine * 0.8, fine * 0.45), 'thatch');
      }
    }
  }

  // Central iron collar socket on top of brush head (y: 17..23)
  for (let y = 17; y <= 23; y += 1) {
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const targetR = y <= 18 ? 3.8 : 2.6;
        if (r > targetR) continue;
        const fine = (hash3(x, y, z, 71) - 0.5) * 14;
        g.set(x, y, z, jitterHex(y % 2 === 0 ? ironMid : ironDark, fine, fine, fine), 'iron');
      }
    }
  }

  // Twin diagonal iron brace brackets from outer head up to handle shaft
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 24; i += 1) {
      const t = i / 24;
      const bx = Math.round(cx + side * (14.5 * (1 - t) + 1.8 * t));
      const by = Math.round(17 + t * 22);
      const bz = Math.round(cz);
      for (let oz = -1; oz <= 0; oz += 1) {
        for (let ox = 0; ox <= 1; ox += 1) {
          const px = bx + (side > 0 ? -ox : ox);
          const pz = bz + oz;
          if (!g.inBounds(px, by, pz)) continue;
          const fine = (hash3(px, by, pz, 89) - 0.5) * 14;
          g.set(px, by, pz, jitterHex(ironMid, fine, fine, fine), 'iron');
        }
      }
      if (i === 0 || i === 24) {
        if (g.inBounds(bx, by + 1, bz)) g.set(bx, by + 1, bz, ironDark, 'iron');
      }
    }
  }

  // Handle collar clamp at y: 37..40
  for (let y = 37; y <= 40; y += 1) {
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > 2.55) continue;
        const fine = (hash3(x, y, z, 97) - 0.5) * 12;
        g.set(x, y, z, jitterHex(ironDark, fine, fine, fine), 'iron');
      }
    }
  }

  // Long hardwood handle (y: 18..HEIGHT_VOX-1)
  for (let y = 18; y < HEIGHT_VOX; y += 1) {
    const isCap = y >= HEIGHT_VOX - 2;
    const radius = isCap ? 1.85 : 2.1;
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > radius) continue;
        const n = hash3(x, y, z, 103);
        const fine = (hash3(x, y, z, 109) - 0.5) * 16;
        const base = n < 0.28 ? woodDark : (n < 0.72 ? woodMid : woodLight);
        g.set(x, y, z, jitterHex(base, fine, fine * 0.75, fine * 0.5), 'timber');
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

  const fullGrid = buildPushBroomGrid();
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
  name: '硬毛木板推扫',
  nameEn: 'Stiff Bristle Push Broom',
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
