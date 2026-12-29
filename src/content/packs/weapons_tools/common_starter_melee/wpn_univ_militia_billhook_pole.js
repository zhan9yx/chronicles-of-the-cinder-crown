/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_militia_billhook_pole.js
 * COMMON-03 standalone starter weapon: Crude Militia Billhook (粗打铁钩农兵戟).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_militia_billhook_pole';
export const VOXEL_SIZE = 0.008;

const GRID_W = 28;
const GRID_H = 256; // 256 * 0.008 = 2.048m (max dimY=256; inside [1.6, 2.4])
const GRID_D = 12;
const SPAN_Y_M = +(GRID_H * VOXEL_SIZE).toFixed(4);
const MATERIAL_KEYS = Object.freeze(['iron', 'timber']);
const PRIMARY_MAT = 'timber';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'polearm', 'billhook', 'two_hand']),
    mounts: Object.freeze(['grip.R', 'grip.L', 'surface']),
  }),
});

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'polearm',
  attackClass: 'polearm',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.038,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.72, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    parentBoneId: 'grip.L',
    position: Object.freeze([0, 1.08, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, SPAN_Y_M, 0]),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, seed = 131) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.94) << 8)
    | clampByte((base & 255) + d * 0.88);
}

function initGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  return g;
}

function downsample2x(src) {
  const dw = Math.max(2, Math.ceil(src.dimX / 2));
  const dh = Math.max(2, Math.ceil(src.dimY / 2));
  const dd = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = initGrid(dw, dh, dd, src.voxelSizeMeters * 2);
  for (let y = 0; y < dh; y += 1) {
    for (let z = 0; z < dd; z += 1) {
      for (let x = 0; x < dw; x += 1) {
        let bestHex = 0;
        let bestMat = PRIMARY_MAT;
        let bestScore = -1;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const matId = (cell >>> 24) & 0xff;
              const mk = src.materialKeys[matId - 1] || PRIMARY_MAT;
              const score = (mk !== PRIMARY_MAT ? 3 : 1) + (dy === 0 ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                bestHex = cell & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dst.set(x, y, z, bestHex, bestMat);
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildWeaponGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  const cx = 11.5;
  const cz = 5.5;

  const woodBase = 0x7c5433;
  const woodDark = 0x56381f;
  const woodLight = 0x996d46;
  const ironBase = 0x5c626a;
  const ironDark = 0x393e45;
  const ironEdge = 0x98a0ab;

  // 1. Heavy elm/ash polearm shaft (y = 0..198)
  for (let y = 0; y <= 198; y += 1) {
    const isButtIron = y <= 6;
    const isGripBand = (y >= 84 && y <= 85) || (y >= 102 && y <= 103) || (y >= 126 && y <= 127) || (y >= 144 && y <= 145);
    const isSocket = y >= 190;
    const r = y === 0 ? 1.7 : (isSocket ? 2.5 : (isButtIron || isGripBand ? 2.38 : 2.12));

    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dist = Math.hypot(x - cx, z - cz);
        if (dist > r) continue;
        const n = hash3(x, y, z, 149);
        const angle = Math.atan2(z - cz, x - cx);
        if (isButtIron || isSocket || isGripBand) {
          g.set(x, y, z, jitterHex(isGripBand || y === 190 ? ironEdge : ironDark, (n - 0.5) * 16), 'iron');
        } else {
          const grain = Math.sin(angle * 4.8 + Math.sin(y * 0.08) * 1.4) * 0.5 + 0.5;
          const base = grain > 0.7 ? woodLight : (grain < 0.25 ? woodDark : woodBase);
          g.set(x, y, z, jitterHex(base, (n - 0.5) * 20), 'timber');
        }
      }
    }
  }

  // 2. Forged iron side langets running down the shaft (y = 174..196)
  for (let y = 174; y <= 196; y += 1) {
    for (const lx of [9, 14]) {
      for (let z = 5; z <= 6; z += 1) {
        const n = hash3(lx, y, z, 157);
        const isRivet = y === 177 || y === 184;
        g.set(lx, y, z, jitterHex(isRivet ? ironEdge : ironDark, (n - 0.5) * 16), 'iron');
      }
    }
  }

  // 3. Broad billhook cleaver blade curving out into a hooked beak (+X) + dorsal fluke (-X) + thrusting top spike
  for (let y = 197; y <= 255; y += 1) {
    const t = (y - 197) / 58;
    // Main spine + forward cleaver belly (+X)
    let xMin = 10;
    let xMax = 13;

    if (y <= 212) {
      // Transition from socket into broad cleaver neck
      xMin = 9;
      xMax = 14 + Math.round(((y - 197) / 15) * 4);
    } else if (y <= 232) {
      // Wide hooked cleaver head + dorsal fluke spike on -X at y=218..226
      xMin = 10;
      xMax = 18 + Math.round(Math.sin(((y - 212) / 20) * Math.PI) * 5.5);
    } else if (y <= 240) {
      // Upper hooked beak arching outward toward +X
      const bt = (y - 232) / 8;
      xMin = 10;
      xMax = Math.round(22 - bt * 4);
    } else {
      // Top thrusting spike tapering straight up
      const st = (y - 240) / 15;
      xMin = 10;
      xMax = Math.round(13.5 - st * 2.5);
    }

    for (let x = xMin; x <= xMax; x += 1) {
      const edgeDist = xMax - x;
      const isSpine = x <= 11;
      const isCuttingEdge = edgeDist <= 1 || y >= 250;
      const halfZ = isSpine ? 1.25 : (isCuttingEdge ? 0.55 : 0.9);
      for (let z = 4; z <= 7; z += 1) {
        if (Math.abs(z - cz) > halfZ) continue;
        if (!g.inBounds(x, y, z)) continue;
        const n = hash3(x, y, z, 163);
        const col = isCuttingEdge ? ironEdge : (isSpine ? ironDark : ironBase);
        g.set(x, y, z, jitterHex(col, (n - 0.5) * 16), 'iron');
      }
    }
  }

  // Forward hooked bill beak lip hanging slightly downward from outer belly (+X)
  for (let y = 225; y <= 234; y += 1) {
    const xStart = y <= 228 ? 22 : 21;
    const xEnd = y <= 230 ? 25 : 24;
    for (let x = xStart; x <= xEnd; x += 1) {
      for (let z = 5; z <= 6; z += 1) {
        if (!g.inBounds(x, y, z)) continue;
        const n = hash3(x, y, z, 173);
        g.set(x, y, z, jitterHex(x >= 23 ? ironEdge : ironBase, (n - 0.5) * 16), 'iron');
      }
    }
  }

  // Wicked rear dorsal fluke spike (-X)
  for (let i = 0; i <= 6; i += 1) {
    const x = 9 - i;
    const yBase = 219 + Math.round(i * 0.55);
    const h = i < 4 ? 2 : 1;
    for (let dy = 0; dy < h; dy += 1) {
      for (let z = 5; z <= 6; z += 1) {
        if (!g.inBounds(x, yBase + dy, z)) continue;
        const n = hash3(x, yBase + dy, z, 181);
        g.set(x, yBase + dy, z, jitterHex(i >= 4 ? ironEdge : ironDark, (n - 0.5) * 16), 'iron');
      }
    }
  }

  // Crisp tip voxel
  g.set(11, 255, 5, ironEdge, 'iron');
  g.set(11, 255, 6, ironEdge, 'iron');

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = typeof idOrOpts === 'object' && idOrOpts ? idOrOpts : (maybeOpts || {});
  let g = buildWeaponGrid();
  const lod = ctx?.lodLevel ?? ctx?.lod ?? 0;
  if (lod >= 1) g = downsample2x(g);
  return finish(id, g, ctx, {
    materialKeys: MATERIAL_KEYS,
    weaponMeta,
    dryShell: true,
    dryShellOnly: true,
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
  packId: 'pack_weapons_common_starter_melee',
  name: '粗打铁钩农兵戟',
  nameEn: 'Crude Militia Billhook',
  category: 'weapon_tool',
  subKind: 'polearm',
  standardId: 'weapon.melee',
  weaponClass: 'polearm',
  attackClass: 'polearm',
  gripMode: 'two_hand',
  delivery: 'physical',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  weaponMeta,
  gripSocket: weaponMeta.gripSocket,
  secondaryGripSocket: weaponMeta.secondaryGripSocket,
  tipPoint: weaponMeta.tipPoint,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'polearm', 'billhook', 'two_hand']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
