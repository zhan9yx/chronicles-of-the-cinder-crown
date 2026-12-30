/**
 * @file src/content/packs/wardrobe/common_everyday_garments/grm_univ_coarse_burlap_trousers.js
 * COMMON-06 standalone V7 garment: Coarse Burlap Work Trousers (麻布宽腿干活裤).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_coarse_burlap_trousers';
export const VOXEL_SIZE = 0.015625;
const SUB_KIND = 'lower';
const STANDARD_ID = 'garment.lower';
const HOST_SLOT = 'lower_outfit';
const MOUNT_SLOT = 'outer_bottom';
const MOUNT_SLOTS = Object.freeze([MOUNT_SLOT]);
const LAYER = 2;
const MATERIAL_KEYS = Object.freeze(['fabric', 'thatch']);
const REQUIRED_BONES = Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn',
  'bladekin', 'myconid_kin',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'common_everyday', SUB_KIND, STANDARD_ID]),
    mounts: Object.freeze(['legs', 'surface']),
  }),
});

export const garmentMeta = Object.freeze({
  standardId: STANDARD_ID,
  subKind: SUB_KIND,
  hostSlot: HOST_SLOT,
  mountSlot: MOUNT_SLOT,
  mountSlots: MOUNT_SLOTS,
  layer: LAYER,
  rigSchema: 'voxel_v3_wearable',
  requiredBones: REQUIRED_BONES,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  canonicalMaterialKeys: MATERIAL_KEYS,
});

export const GARMENT_DESCRIPTOR = Object.freeze({
  id: ITEM_ID,
  name: '麻布宽腿干活裤',
  nameEn: 'Coarse Burlap Work Trousers',
  standardId: STANDARD_ID,
  subKind: SUB_KIND,
  hostSlot: HOST_SLOT,
  mountSlot: MOUNT_SLOT,
  mountSlots: MOUNT_SLOTS,
  layer: LAYER,
  voxelSizeMeters: VOXEL_SIZE,
  requiredBones: REQUIRED_BONES,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  materialKeys: MATERIAL_KEYS,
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
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let bestHex = 0;
        let bestMat = primaryKey;
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox;
              if (sx >= src.dimX) continue;
              const v = src.get(sx, sy, sz);
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1] || primaryKey;
              const score = (mk !== primaryKey ? 3 : 1) + oy;
              if (score > bestScore) {
                bestScore = score;
                bestHex = v & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dg.set(dx, dy, dz, bestHex, bestMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

const CROTCH_BOT = 36;
const CROTCH_TOP = 39;
const TOP_Y = 50;
const KNEE_Y = 20;

function buildBurlapTrousersGrid() {
  const W = 34;
  const H = 52;
  const D = 22;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['fabric'];
  g._matIndexByKey = new Map([['fabric', 1]]);

  const cx = 16.5;
  const cz = 10.5;
  const lx = cx - 6.0;
  const rx = cx + 6.0;

  const burlapLight = 0xb39a72;
  const burlapMid = 0x99805a;
  const burlapDark = 0x796240;
  const ropeLight = 0xcfb782;
  const ropeDark = 0x9a8252;

  // 1. Hollow wide pelvis shell + closed 4-row crotch gusset bridge + woven hemp rope waist cinch
  for (let y = CROTCH_BOT; y <= TOP_Y; y += 1) {
    const t = (y - CROTCH_BOT) / (TOP_Y - CROTCH_BOT);
    const prx = 12.6 - t * 0.4;
    const prz = 6.9 - t * 0.3;
    const isGusset = y <= CROTCH_TOP;

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const e = Math.hypot(dx / prx, dz / prz);
        if (e > 1.08) continue;

        const isOuterWall = e >= 0.78;
        const isLegHoleL = Math.hypot((x - lx) / 4.2, dz / 4.2) < 0.88;
        const isLegHoleR = Math.hypot((x - rx) / 4.2, dz / 4.2) < 0.88;
        const isBridge = isGusset && Math.abs(dx) <= 3.0 && Math.abs(dz) <= prz * 0.92;
        if (!isOuterWall && !(isBridge && !isLegHoleL && !isLegHoleR)) continue;

        const fine = (hash3(x, y, z, 29) - 0.5) * 14;
        if (y >= TOP_Y - 3 && y <= TOP_Y - 1 && e >= 0.90) {
          const twist = (x + y + z) % 2 === 0;
          g.set(x, y, z, jitterHex(twist ? ropeLight : ropeDark, fine, fine * 0.85, fine * 0.65), 'thatch');
        } else {
          const weave = ((x + y) % 2 === 0) ? burlapLight : burlapMid;
          const slub = (y % 5 === 0) ? burlapDark : weave;
          g.set(x, y, z, jitterHex(slub, fine, fine * 0.88, fine * 0.72), 'fabric');
        }
      }
    }
  }

  // Front knotted hemp rope waist tie tail
  for (let y = TOP_Y - 8; y <= TOP_Y - 2; y += 1) {
    g.set(Math.floor(cx), y, 18, jitterHex(y % 2 === 0 ? ropeLight : ropeDark, 6, 4, 2), 'thatch');
    g.set(Math.ceil(cx), y, 18, jitterHex(y % 2 === 0 ? ropeDark : ropeLight, 6, 4, 2), 'thatch');
  }
  g.set(Math.floor(cx), TOP_Y - 2, 17, ropeLight, 'thatch');
  g.set(Math.ceil(cx), TOP_Y - 2, 17, ropeLight, 'thatch');

  // 2. Wide-leg hollow burlap work trousers grounded at y = 0
  for (let y = 0; y < CROTCH_BOT; y += 1) {
    const t = y / CROTCH_BOT;
    const outerR = 4.9 + t * 1.1;
    const innerR = outerR - 1.3;
    for (const legCx of [lx, rx]) {
      for (let z = 0; z < D; z += 1) {
        for (let x = 0; x < W; x += 1) {
          const dx = x - legCx;
          const dz = z - cz;
          const r = Math.hypot(dx, dz);
          if (r < innerR || r > outerR) continue;
          const fine = (hash3(x, y, z, 53) - 0.5) * 14;
          const isHem = y <= 1;
          const weave = ((x + y) % 2 === 0) ? burlapLight : burlapMid;
          const base = isHem ? burlapDark : (((x * 3 + y) % 7 === 0) ? burlapDark : weave);
          g.set(x, y, z, jitterHex(base, fine, fine * 0.88, fine * 0.72), 'fabric');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function partitionWearableParts(g) {
  const cx = (g.dimX - 1) * 0.5;
  const buckets = new Map(REQUIRED_BONES.map((b) => [b, []]));
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        const v = g.cells[x + y * g._strideY + z * g._strideZ];
        const slot = v >>> 24;
        if (!v || slot === 0) continue;
        const hex = v & 0xffffff;
        const mk = g.materialKeys[slot - 1] || MATERIAL_KEYS[0];
        let bone = 'pelvis';
        if (y < KNEE_Y) bone = x < cx ? 'shin.L' : 'shin.R';
        else if (y < CROTCH_BOT) bone = x < cx ? 'thigh.L' : 'thigh.R';
        buckets.get(bone).push([x, y, z, hex, mk]);
      }
    }
  }
  return REQUIRED_BONES.map((bone) => ({ bone, voxels: buckets.get(bone) }));
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const isStr = typeof idOrOpts === 'string';
  const id = isStr ? idOrOpts : ITEM_ID;
  const opts = isStr ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = isStr ? (maybeCtx || opts) : opts;
  const isLod1 = (opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const fullGrid = buildBurlapTrousersGrid();
  const targetGrid = isLod1 ? downsampleGrid2x(fullGrid, MATERIAL_KEYS[0]) : fullGrid;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(targetGrid);

  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;
  return finish(id, targetGrid, finishCtx, {
    category: 'garment',
    subKind: SUB_KIND,
    everydayStarterTier: 'common_everyday',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    dryShell: true,
    dryShellOnly: true,
    standardId: STANDARD_ID,
    hostSlot: HOST_SLOT,
    mountSlot: MOUNT_SLOT,
    mountSlots: MOUNT_SLOTS,
    layer: LAYER,
    allowedAgeCohorts: ALLOWED_AGE_COHORTS,
    allowedSexes: ALLOWED_SEXES,
    allowedRaces: ALLOWED_RACES,
    garmentMeta,
    atomicSpec,
    furnishingMeta,
    fluidContainers: [],
    fluidSources: [],
  });
}

export function buildVisual(opts = {}) {
  if (opts?.mode === 'wearable') {
    const g = buildBurlapTrousersGrid();
    return {
      id: ITEM_ID,
      rigSchema: 'voxel_v3_wearable',
      hostSlot: HOST_SLOT,
      mountSlot: MOUNT_SLOT,
      mountSlots: MOUNT_SLOTS,
      layer: LAYER,
      voxelSizeMeters: VOXEL_SIZE,
      allowedAgeCohorts: ALLOWED_AGE_COHORTS,
      allowedSexes: ALLOWED_SEXES,
      allowedRaces: ALLOWED_RACES,
      materialKeys: MATERIAL_KEYS,
      wearableParts: partitionWearableParts(g),
    };
  }
  return build(ITEM_ID, opts);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_common_everyday_garments',
  name: '麻布宽腿干活裤',
  nameEn: 'Coarse Burlap Work Trousers',
  category: 'garment',
  subKind: SUB_KIND,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  standardId: STANDARD_ID,
  hostSlot: HOST_SLOT,
  mountSlot: MOUNT_SLOT,
  mountSlots: MOUNT_SLOTS,
  layer: LAYER,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  materialKeys: MATERIAL_KEYS,
  garmentMeta,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['garment', 'common_everyday', SUB_KIND, STANDARD_ID]),
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
