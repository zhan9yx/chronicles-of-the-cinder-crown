/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/wpn_univ_twig_straw_broom.js
 * COMMON-07 standalone two-handed farm/yard tool: Twig & Straw Broom (扎枝稻草扫帚).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_twig_straw_broom';
export const VOXEL_SIZE = 0.008;

const GRID_W = 38;
const GRID_H = 175;
const GRID_D = 22;
const HEIGHT_VOX = 173; // 173 * 0.008 = 1.384m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const GRIP_Y = +(102 * VOXEL_SIZE).toFixed(4);
const SEC_GRIP_Y = +(140 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'tool_gather';
const MATERIAL_KEYS = Object.freeze(['thatch', 'timber', 'fabric']);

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

function buildTwigStrawBroomGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['thatch'];
  g._matIndexByKey = new Map([['thatch', 1]]);

  const cx = (GRID_W - 1) / 2;
  const cz = (GRID_D - 1) / 2;

  const strawBright = 0xd6b45c;
  const strawMid = 0xb99142;
  const strawDark = 0x8d672b;
  const twigDark = 0x624423;
  const twineLight = 0x9b4b32;
  const twineDark = 0x6f3120;
  const woodLight = 0x9a734a;
  const woodMid = 0x7a5634;
  const woodDark = 0x5c3e24;

  // Sweeping straw & twig fan head (y: 0..46)
  for (let y = 0; y <= 46; y += 1) {
    const t = y / 46; // 0 = ground tips, 1 = neck bundle
    const halfW = 14.5 * (1 - t * 0.72) + Math.sin(t * Math.PI) * 1.1;
    const halfD = 5.4 * (1 - t * 0.42);
    const isBandLow = y >= 24 && y <= 27;
    const isBandHigh = y >= 37 && y <= 40;

    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const nx = dx / Math.max(1, halfW);
        const nz = dz / Math.max(1, halfD);
        const ell = nx * nx + nz * nz;
        const edgeJitter = (hash3(x, Math.floor(y / 4), z, 11) - 0.5) * 0.16;

        if (isBandLow || isBandHigh) {
          const cordRidge = ((y - (isBandLow ? 24 : 37)) % 2 === 0) ? 0.25 : 0.0;
          const bandW = halfW + 1.2 + cordRidge;
          const bandD = halfD + 1.2 + cordRidge;
          const bnx = dx / Math.max(1, bandW);
          const bnz = dz / Math.max(1, bandD);
          const bell = bnx * bnx + bnz * bnz;
          if (bell > 1.04) continue;
          const isOuter = ell > 0.78;
          const fine = (hash3(x, y, z, 23) - 0.5) * 16;
          if (isOuter) {
            const c = (x + y) % 2 === 0 ? twineLight : twineDark;
            g.set(x, y, z, jitterHex(c, fine, fine * 0.7, fine * 0.6), 'fabric');
            continue;
          }
        } else if (ell > 1.0 + edgeJitter) {
          continue;
        }

        // Layered bristle tip taper at bottom
        if (y <= 5) {
          const strand = hash3(x, 0, z, 37);
          if (y === 0 && (Math.abs(nx) > 0.85 || strand < 0.22)) continue;
          if (y < 3 && strand < 0.16) continue;
          // Keep core connected so everything stays 1 component
        }

        const strandId = Math.floor((dx + 18) * 1.1 + t * 2.0);
        const n = hash3(strandId, Math.floor(y / 2), z, 41);
        const fine = (hash3(x, y, z, 53) - 0.5) * 20;
        if (y >= 42 && Math.hypot(dx, dz) <= 2.3) {
          const wb = n < 0.4 ? woodMid : woodDark;
          g.set(x, y, z, jitterHex(wb, fine * 0.7, fine * 0.5, fine * 0.35), 'timber');
        } else if (n < 0.16) {
          g.set(x, y, z, jitterHex(twigDark, fine * 0.8, fine * 0.6, fine * 0.4), 'thatch');
        } else if (n < 0.52) {
          g.set(x, y, z, jitterHex(strawDark, fine, fine * 0.8, fine * 0.5), 'thatch');
        } else if (n < 0.82) {
          g.set(x, y, z, jitterHex(strawMid, fine, fine * 0.85, fine * 0.5), 'thatch');
        } else {
          g.set(x, y, z, jitterHex(strawBright, fine, fine * 0.85, fine * 0.5), 'thatch');
        }
      }
    }
  }

  // Tapered timber broom handle (y: 36..HEIGHT_VOX-1)
  for (let y = 36; y < HEIGHT_VOX; y += 1) {
    const t = (y - 36) / (HEIGHT_VOX - 37);
    const radius = 2.05 - t * 0.28;
    const isEndCap = y >= HEIGHT_VOX - 2;
    const isCordWrap = y >= 156 && y <= 159;
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const effR = isCordWrap ? radius + 1.05 : (isEndCap ? radius * 0.88 : radius);
        if (r > effR) continue;
        const n = hash3(x, y, z, 67);
        const fine = (hash3(x, y, z, 83) - 0.5) * 16;
        if (isCordWrap && r > radius - 0.35) {
          g.set(x, y, z, jitterHex(n < 0.5 ? twineLight : twineDark, fine, fine * 0.6, fine * 0.5), 'fabric');
        } else {
          const base = n < 0.3 ? woodDark : (n < 0.72 ? woodMid : woodLight);
          g.set(x, y, z, jitterHex(base, fine, fine * 0.75, fine * 0.5), 'timber');
        }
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

  const fullGrid = buildTwigStrawBroomGrid();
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
  name: '扎枝稻草扫帚',
  nameEn: 'Twig & Straw Broom',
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
