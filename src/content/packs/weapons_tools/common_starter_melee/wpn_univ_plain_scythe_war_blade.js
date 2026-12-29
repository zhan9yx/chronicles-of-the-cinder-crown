/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_plain_scythe_war_blade.js
 * COMMON-03 standalone starter weapon: Straightened War Scythe (改直长柄农镰刀).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_plain_scythe_war_blade';
export const VOXEL_SIZE = 0.008;

const GRID_W = 32;
const GRID_H = 250; // 250 * 0.008 = 2.000m (target 2.00m)
const GRID_D = 12;
const SPAN_Y_M = +(GRID_H * VOXEL_SIZE).toFixed(4);
const MATERIAL_KEYS = Object.freeze(['iron', 'timber', 'fur']);
const PRIMARY_MAT = 'timber';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'polearm', 'war_scythe', 'two_hand']),
    mounts: Object.freeze(['grip.R', 'grip.L', 'surface']),
  }),
});

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'polearm',
  attackClass: 'polearm',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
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

function hash3(x, y, z, seed = 197) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.93) << 8)
    | clampByte((base & 255) + d * 0.85);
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

  const woodBase = 0x87603c;
  const woodDark = 0x5c3e24;
  const woodLight = 0xa87c50;
  const leatherBase = 0x4b2f20;
  const leatherLight = 0x6c4632;
  const ironBase = 0x68707a;
  const ironDark = 0x3b4048;
  const ironEdge = 0xaeb6c2;

  // 1. Converted wooden pole / snath (y = 0..195)
  for (let y = 0; y <= 195; y += 1) {
    const isGrip = (y >= 84 && y <= 102) || (y >= 126 && y <= 144);
    const isLashing = y >= 182 && y <= 195;
    const isIronRing = y === 180 || y === 181 || y === 188 || y === 189;
    const isButtIron = y <= 4;

    let r = 2.08;
    if (y === 0) r = 1.65;
    else if (isButtIron || isIronRing) r = 2.46;
    else if (isGrip || isLashing) r = 2.38;

    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dist = Math.hypot(x - cx, z - cz);
        if (dist > r) continue;
        const n = hash3(x, y, z, 211);
        const angle = Math.atan2(z - cz, x - cx);
        if (isButtIron || isIronRing) {
          g.set(x, y, z, jitterHex(isIronRing ? ironBase : ironDark, (n - 0.5) * 16), 'iron');
        } else if (isGrip || isLashing) {
          const sp = Math.sin(y * 2.1 + angle * 1.5);
          g.set(x, y, z, jitterHex(sp > 0 ? leatherLight : leatherBase, (n - 0.5) * 18), 'fur');
        } else {
          const grain = Math.sin(angle * 4.4 + Math.sin(y * 0.08) * 1.6) * 0.5 + 0.5;
          const base = grain > 0.7 ? woodLight : (grain < 0.25 ? woodDark : woodBase);
          g.set(x, y, z, jitterHex(base, (n - 0.5) * 20), 'timber');
        }
      }
    }
  }

  // 2. Iron mounting tang / collar bridging shaft into swept war-scythe blade (y = 194..204)
  for (let y = 194; y <= 204; y += 1) {
    const t = (y - 194) / 10;
    const tx = cx + t * 2.4;
    const r = 2.4 - t * 0.45;
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        if (Math.hypot(x - tx, z - cz) > r) continue;
        const n = hash3(x, y, z, 227);
        g.set(x, y, z, jitterHex(ironDark, (n - 0.5) * 16), 'iron');
      }
    }
  }

  // 3. Swept upright war-scythe blade curving forward (+X) then hooking inward at tip
  for (let i = 0; i <= 140; i += 1) {
    const t = i / 140; // 0 = collar base (y=200), 1 = needle tip (y=249)
    const y = Math.round(200 + t * 49);
    // Outward bow peaking around mid-blade (+X up to ~25), curving back inward near tip
    const spineX = cx + 2.2 + Math.sin(t * Math.PI * 0.88) * 11.2;
    const bladeW = 5.4 * Math.pow(1 - t * 0.88, 0.72) + (t < 0.15 ? 0.5 : 0);

    for (let w = 0; w <= Math.ceil(bladeW); w += 0.5) {
      const bx = Math.round(spineX - w);
      const frac = w / Math.max(0.5, bladeW); // 0 = thick dark spine, 1 = honed inner cutting edge
      const halfZ = frac < 0.25 ? 1.2 : (frac < 0.65 ? 0.85 : 0.5);
      for (let z = 4; z <= 7; z += 1) {
        if (Math.abs(z - cz) > halfZ) continue;
        if (!g.inBounds(bx, y, z)) continue;
        const n = hash3(bx, y, z, 239);
        const col = frac > 0.72 || t > 0.90 ? ironEdge : (frac < 0.28 ? ironDark : ironBase);
        g.set(bx, y, z, jitterHex(col, (n - 0.5) * 16), 'iron');
      }
    }
  }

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
  name: '改直长柄农镰刀',
  nameEn: 'Straightened War Scythe',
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
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'polearm', 'war_scythe', 'two_hand']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
