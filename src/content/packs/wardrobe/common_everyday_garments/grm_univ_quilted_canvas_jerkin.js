/**
 * @file src/content/packs/wardrobe/common_everyday_garments/grm_univ_quilted_canvas_jerkin.js
 * COMMON-06 standalone V7 garment: Quilted Canvas Jerkin (帆布绗缝短马甲).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_quilted_canvas_jerkin';
export const VOXEL_SIZE = 0.015625;
const SUB_KIND = 'upper';
const STANDARD_ID = 'garment.upper';
const HOST_SLOT = 'upper_outfit';
const MOUNT_SLOT = 'outer_top';
const MOUNT_SLOTS = Object.freeze([MOUNT_SLOT]);
const LAYER = 3;
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur']);
const REQUIRED_BONES = Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R']);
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
    mounts: Object.freeze(['torso', 'surface']),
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
  name: '帆布绗缝短马甲',
  nameEn: 'Quilted Canvas Jerkin',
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

function buildJerkinGrid() {
  const W = 38;
  const H = 38;
  const D = 28;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['fabric'];
  g._matIndexByKey = new Map([['fabric', 1]]);

  const cx = 18.5;
  const cz = 13.5;
  const canvasLight = 0x9c8b68;
  const canvasMid = 0x827152;
  const canvasDark = 0x62533b;
  const leatherMid = 0x5c3a24;
  const leatherDark = 0x3b2315;

  for (let y = 0; y < 36; y += 1) {
    const t = y / 35;
    // Slight athletic chest flare toward shoulders (inner boundary unchanged!)
    const rx = 11.2 + (t > 0.4 ? (t - 0.4) * 3.4 : 0) - (t > 0.85 ? (t - 0.85) * 8.0 : 0);
    const rz = 6.6 + (t > 0.35 && t < 0.85 ? Math.sin(((t - 0.35) / 0.5) * Math.PI) * 1.1 : 0);

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;

        // Diamond-quilted lattice distance: 0 at recessed stitch groove, 3 at puff center
        const d1 = Math.abs(((x + y) % 6) - 3);
        const d2 = Math.abs(((x - y + 60) % 6) - 3);
        const isStitch = d1 === 0 || d2 === 0;
        const isPuffCenter = d1 >= 2 && d2 >= 2;
        const diamondHeight = Math.min(d1, d2) / 3; // 0.0 groove .. 1.0 cushion crest

        const isCollarRim = y >= 31 && Math.hypot(dx / 5.9, dz / 4.9) <= 1.0;
        const isArmholeRim = y >= 16 && y <= 31 && Math.abs(dx) > rx - 4.3 && Math.abs(dz) < 4.4;
        const isFrontSplit = dz > 0 && Math.abs(dx) <= 1.7 && y >= 4;
        const isHemTrim = y <= 1;

        // Keep inner body-cage clearance boundary (eIn >= 0.78) 100% UNCHANGED!
        const eIn = Math.hypot(dx / rx, dz / rz);
        // Smooth rounded diamond cushion profile (plump pillow, not spiky + stud)
        const puffBoost = (isCollarRim || isArmholeRim || isHemTrim)
          ? 0.25
          : (-0.08 + Math.pow(diamondHeight, 0.65) * 1.08);
        const rxOut = rx + puffBoost * 0.85;
        const rzOut = rz + puffBoost * 1.02;
        const eOut = Math.hypot(dx / Math.max(0.5, rxOut), dz / Math.max(0.5, rzOut));

        const isShell = eIn >= 0.78 && eOut <= 1.06;
        const isShoulderCap = y >= 31 && y <= 34 && Math.abs(dx) >= 5.0 && Math.abs(dx) <= 14.0 && eOut <= 1.06 && Math.abs(dz) <= 4.6;
        if (!isShell && !isShoulderCap) continue;

        // Open neck hole at top center
        if (y >= 32 && Math.hypot(dx / 4.6, dz / 3.8) < 1.0) continue;

        // Open wide armholes on left (-X) and right (+X)
        if (y >= 17 && y <= 30 && Math.abs(dx) > rx - 3.6 && Math.abs(dz) < 3.6) continue;

        // Slight front V-split seam opening near collar
        if (dz > 0 && Math.abs(dx) <= 0.6 && y >= 26) continue;

        const isTieStrap = dz > rz - 2.2 && Math.abs(dx) <= 3.0 && (y === 12 || y === 19 || y === 25);
        const fine = (hash3(x, y, z, 19) - 0.5) * 14;

        if (isCollarRim || isArmholeRim || isHemTrim || isTieStrap) {
          g.set(x, y, z, jitterHex(isTieStrap ? leatherDark : leatherMid, fine, fine * 0.8, fine * 0.6), 'fur');
        } else if (isFrontSplit && Math.abs(dx) <= 1.1) {
          g.set(x, y, z, jitterHex(leatherDark, fine, fine * 0.8, fine * 0.6), 'fur');
        } else {
          const base = isStitch ? canvasDark : (isPuffCenter ? canvasLight : canvasMid);
          g.set(x, y, z, jitterHex(base, fine, fine * 0.88, fine * 0.7), 'fabric');
        }
      }
    }

    // Protrude front placket & leather tie-straps outward by +1 full voxel in +Z
    if (y >= 4 && y <= 25) {
      const isTieY = y === 12 || y === 19 || y === 25;
      for (let x = Math.floor(cx - 3.2); x <= Math.ceil(cx + 3.2); x += 1) {
        const dx = x - cx;
        const isTie = isTieY && Math.abs(dx) <= 3.0;
        const isPlacket = Math.abs(dx) <= 1.1;
        if (!isTie && !isPlacket) continue;
        // Find outermost occupied front voxel at this (x, y)
        let maxZ = -1;
        for (let z = D - 2; z > Math.floor(cz); z -= 1) {
          if (g.get(x, y, z)) { maxZ = z; break; }
        }
        if (maxZ > 0 && maxZ + 1 < D) {
          const fine = (hash3(x, y, maxZ + 1, 29) - 0.5) * 10;
          g.set(x, y, maxZ + 1, jitterHex(isTie ? leatherMid : leatherDark, fine, fine * 0.8, fine * 0.6), 'fur');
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
        let bone = 'chest';
        if (y < 8) bone = 'pelvis';
        else if (y < 18) bone = 'spine';
        else if (x < cx - 9.2) bone = y >= 28 ? 'shoulder.L' : 'upperArm.L';
        else if (x > cx + 9.2) bone = y >= 28 ? 'shoulder.R' : 'upperArm.R';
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

  const fullGrid = buildJerkinGrid();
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
    const g = buildJerkinGrid();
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
  name: '帆布绗缝短马甲',
  nameEn: 'Quilted Canvas Jerkin',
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
