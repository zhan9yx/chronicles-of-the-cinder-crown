/**
 * @file src/content/packs/wardrobe/common_everyday_garments/grm_univ_patched_drawstring_pants.js
 * COMMON-06 standalone V7 garment: Patched Drawstring Trousers (补丁抽绳粗布裤).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_patched_drawstring_pants';
export const VOXEL_SIZE = 0.015625;
const SUB_KIND = 'lower';
const STANDARD_ID = 'garment.lower';
const HOST_SLOT = 'lower_outfit';
const MOUNT_SLOT = 'outer_bottom';
const MOUNT_SLOTS = Object.freeze([MOUNT_SLOT]);
const LAYER = 2;
const MATERIAL_KEYS = Object.freeze(['fabric', 'soil']);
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
  name: '补丁抽绳粗布裤',
  nameEn: 'Patched Drawstring Trousers',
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

function buildDrawstringPantsGrid() {
  const W = 32;
  const H = 52;
  const D = 20;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['fabric'];
  g._matIndexByKey = new Map([['fabric', 1]]);

  const cx = 15.5;
  const cz = 9.5;
  const lx = cx - 5.5;
  const rx = cx + 5.5;

  const clothLight = 0x7a6856;
  const clothMid = 0x625243;
  const clothDark = 0x473b30;
  const patchLight = 0x9b8262;
  const cordLight = 0xcfb993;
  const mudDark = 0x4c3a2a;
  const mudMid = 0x5f4a36;

  // 1. Hollow pelvis waistband shell + closed 4-row anatomical crotch gusset bridge
  for (let y = CROTCH_BOT; y <= TOP_Y; y += 1) {
    const t = (y - CROTCH_BOT) / (TOP_Y - CROTCH_BOT);
    const prx = 11.4 - t * 0.4;
    const prz = 6.2 - t * 0.3;
    const isGusset = y <= CROTCH_TOP;

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const e = Math.hypot(dx / prx, dz / prz);
        if (e > 1.05) continue;

        const isOuterWall = e >= 0.76;
        const isLegHoleL = Math.hypot((x - lx) / 3.9, dz / 3.9) < 0.85;
        const isLegHoleR = Math.hypot((x - rx) / 3.9, dz / 3.9) < 0.85;
        const isBridge = isGusset && Math.abs(dx) <= 2.8 && Math.abs(dz) <= prz * 0.92;
        if (!isOuterWall && !(isBridge && !isLegHoleL && !isLegHoleR)) continue;

        const isWaistCord = y >= TOP_Y - 2 && y <= TOP_Y - 1 && dz > 0 && Math.abs(dx) <= 1.0;
        const isWaistband = y >= TOP_Y - 2;
        const fine = (hash3(x, y, z, 31) - 0.5) * 14;
        const base = isWaistCord ? cordLight : (isWaistband ? clothDark : ((x + y) % 3 === 0 ? clothLight : clothMid));
        g.set(x, y, z, jitterHex(base, fine, fine * 0.9, fine * 0.8), 'fabric');
      }
    }
  }

  // Hanging drawstring tie tails on front (+Z) waistband
  for (let y = TOP_Y - 7; y <= TOP_Y - 2; y += 1) {
    g.set(Math.floor(cx) - 1, y, 16, jitterHex(cordLight, (y % 2) * 8, 4, 0), 'fabric');
    g.set(Math.ceil(cx) + 1, y, 16, jitterHex(cordLight, (y % 2) * 8, 4, 0), 'fabric');
  }
  // Connect tails cleanly at the knot (+1 proud 3D relief)
  for (let x = Math.floor(cx) - 1; x <= Math.ceil(cx) + 1; x += 1) {
    g.set(x, TOP_Y - 2, 16, cordLight, 'fabric');
    g.set(x, TOP_Y - 2, 15, cordLight, 'fabric');
  }
  g.set(Math.floor(cx), TOP_Y - 2, 17, jitterHex(cordLight, 10, 8, 4), 'fabric');
  g.set(Math.ceil(cx), TOP_Y - 2, 17, jitterHex(cordLight, 6, 4, 0), 'fabric');
  g.set(Math.floor(cx), TOP_Y - 1, 16, cordLight, 'fabric');
  g.set(Math.ceil(cx), TOP_Y - 1, 16, cordLight, 'fabric');

  // 2. Two hollow tubular trouser legs grounded at y = 0 (open hollow cuffs)
  const patchCellsL = [];
  const patchCellsR = [];
  for (let y = 0; y < CROTCH_BOT; y += 1) {
    const t = y / CROTCH_BOT; // 0 = cuff, 1 = thigh
    const outerR = 4.3 + t * 1.15;
    const innerR = outerR - 1.25;
    for (const [legCx, side] of [[lx, -1], [rx, 1]]) {
      for (let z = 0; z < D; z += 1) {
        for (let x = 0; x < W; x += 1) {
          const dx = x - legCx;
          const dz = z - cz;
          const r = Math.hypot(dx, dz);
          if (r < innerR || r > outerR) continue;

          const fine = (hash3(x, y, z, 47) - 0.5) * 14;
          // Muddy soil splashes on lower cuffs
          const splashH = 4 + Math.floor(hash3(x, 0, z, 89) * 5);
          if (y < splashH && hash3(x, y, z, 91) > 0.25) {
            g.set(x, y, z, jitterHex((x + z) % 2 === 0 ? mudDark : mudMid, fine, fine * 0.8, fine * 0.6), 'soil');
            continue;
          }

          const base = ((x + y) % 3 === 0) ? clothLight : clothMid;
          g.set(x, y, z, jitterHex(base, fine, fine * 0.88, fine * 0.78), 'fabric');

          // Collect outer-surface anchors for raised +1 voxel stitched knee patches
          // (keeps inner leg tube cavity 100% unchanged)
          if (r >= outerR - 1.05) {
            const isPatchL = side === -1 && y >= 17 && y <= 23 && dz > 1.2 && dx >= -3.8 && dx <= 1.6;
            const isPatchR = side === 1 && y >= 22 && y <= 27 && dz > 1.4 && dx >= -1.8 && dx <= 3.0;
            if (isPatchL) patchCellsL.push({ x, y, z, dx, dz });
            if (isPatchR) patchCellsR.push({ x, y, z, dx, dz });
          }
        }
      }
    }
  }

  // 3. Additive +1 outward 3D extrusion for both knee patches (6-connected to leg shell)
  const stitchDark = 0x362b21;
  const extrudePatch = (cells, side, yMin, yMax, dxMin, dxMax) => {
    const occupied = new Set(cells.map((c) => `${c.x},${c.y},${c.z}`));
    for (const c of cells) {
      const { x, y, z, dx, dz } = c;
      const fine = (hash3(x, y, z, 73) - 0.5) * 14;
      const isBorder = y === yMin || y === yMax || dx <= dxMin + 0.5 || dx >= dxMax - 0.5;
      const isStitch = isBorder && ((x + y + z) % 2 === 0);
      const col = isStitch ? stitchDark : (isBorder ? cordLight : patchLight);
      const color = jitterHex(col, fine * 0.7, fine * 0.65, fine * 0.55);

      const candidates = [];
      if (dz >= 1.2 && dz >= Math.abs(dx) * 0.5) candidates.push([x, y, z + 1]);
      if (side * dx >= 1.8 && Math.abs(dx) >= dz * 0.45) candidates.push([x + side, y, z]);
      for (const [nx, ny, nz] of candidates) {
        if (nx < 0 || nx >= W || ny < 0 || ny >= H || nz < 0 || nz >= D) continue;
        if (g.get(nx, ny, nz) !== 0) continue;
        if (occupied.has(`${nx},${ny},${nz}`)) continue;
        g.set(nx, ny, nz, color, 'fabric');
      }
    }
  };
  extrudePatch(patchCellsL, -1, 17, 23, -3.8, 1.6);
  extrudePatch(patchCellsR, 1, 22, 27, -1.8, 3.0);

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

  const fullGrid = buildDrawstringPantsGrid();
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
    const g = buildDrawstringPantsGrid();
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
  name: '补丁抽绳粗布裤',
  nameEn: 'Patched Drawstring Trousers',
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
