/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_scout_side_undercut_braid.js
 * Wave V7-PRESET-01 Slice 2: Scout Side-Braid Shag (斥候侧编狼尾发)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_scout_side_undercut_braid';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const MATERIAL_KEYS = Object.freeze(['fur', 'brass']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult']);
const ALLOWED_SEXES = Object.freeze(['female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_hair_presets',
  name: '斥候侧编狼尾发',
  nameEn: 'Scout Side-Braid Shag',
  label: 'Scout Side-Braid Shag',
  labelZh: '斥候侧编狼尾发',
  category: 'hair',
  subKind: SUB_KIND,
  standardId: 'component.hair',
  targetStandard: 'teardown_v7_option3',
  headCanvasGrid: HEAD_CANVAS_GRID,
  headPitchMeters: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  shadingStyle: 'option_a_macro_ribbon_halo',
  option3LocalMaterialHint: 'hair_strand',
  anchorId: 'head.scalp',
  requiredBones: Object.freeze(['head']),
  hostSlot: 'hair',
  mountSlot: 'hair',
  scalpBoundary: Object.freeze({
    skullGrid: Object.freeze([16, 20, 17]),
    canvasGrid: Object.freeze([34, 38, 34]),
    lateralWidthPadRange: Object.freeze([1.9, 2.65]),
  }),
  hairCoexistence: Object.freeze({
    supportedVariants: Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']),
    neverCulls: Object.freeze(['HEAD']),
  }),
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['hair', SUB_KIND, 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze(['hair']),
  }),
});

function clampByte(v) { return v < 0 ? 0 : v > 255 ? 255 : Math.round(v); }
function shade(hex, d) {
  return (clampByte(((hex >>> 16) & 255) + d) << 16)
    | (clampByte(((hex >>> 8) & 255) + d) << 8)
    | clampByte((hex & 255) + d);
}
function ribbonHex(baseHex, x, y, z, yMax, isOuter) {
  const angle = Math.atan2(z - 16.5, x - 16.5) + Math.PI;
  const rId = Math.floor(angle * 6.2);
  const lockWave = Math.sin(rId * 2.4) * 14;
  const crownSheen = ((y / yMax) - 0.42) * 26;
  return shade(baseHex, lockWave + crownSheen + (isOuter ? 6 : -8));
}
function downsample2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2), dh = Math.ceil(src.dimY / 2), dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy++) for (let dz = 0; dz < dd; dz++) for (let dx = 0; dx < dw; dx++) {
    let best = -1, hex = 0, mat = primaryKey;
    for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
      const sx = dx * 2 + ox, sy = dy * 2 + oy, sz = dz * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const v = src.get(sx, sy, sz);
      if (!v) continue;
      const m = src.materialKeys[(v >>> 24) - 1] || primaryKey;
      const score = m === primaryKey ? 1 : 2;
      if (score > best) { best = score; hex = v & 0xffffff; mat = m; }
    }
    if (best >= 0) dg.set(dx, dy, dz, hex, mat);
  }
  return dg;
}

function makeGrid(opts = {}) {
  const W = 34, H = 40, D = 34;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const underHat = opts?.underHat === true;
  const baseHair = 0x5d4c3e;
  const brass = 0xd2a442;
  const brassHi = 0xebd075;
  const yTop = underHat ? 32 : 35;
  const cx = 16.5, cz = 16.0;

  // Asymmetric scout wolf-shag shell: tight left undercut, lush domed right wave
  for (let y = 10; y <= yTop; y++) {
    const t = Math.max(0, Math.min(1, (y - 10) / (yTop - 10)));
    const crownT = y > 28 ? (y - 28) / Math.max(1, yTop - 28) : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.10, 1 - crownT * crownT * 0.80)) : 1.0;
    const rxIn = 7.2, rzIn = 7.6;
    for (let z = 3; z <= 27; z++) {
      for (let x = 4; x <= 29; x++) {
        if (z >= 22 && y <= 22 && x >= 11 && x <= 22) continue;
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        // Left temple sharply trimmed above y = 21
        if (x < 10 && y < 21 && z > 10) continue;
        // Organic feathered lock-tip bottom hem for front-right wave & rear shag
        if (z >= 20 && y < 17) continue;
        if (x >= 18 && y < 18 && z >= 12) {
          const waveLock = Math.floor((z - 12) / 2.0);
          const waveMinY = 12 + ((waveLock * 3) % 4) + (x > 25 ? 2 : 0);
          if (y < waveMinY) continue;
        }
        // Back shag tail tapers organically into layered lock tips down to y = 10
        if (y < 15 && z > 13 && x < 19) continue;
        if (y < 14 && z <= 13) {
          const shagLock = Math.floor((x - 4) / 2.4);
          const shagMinY = 10 + ((shagLock * 2) % 3);
          if (y < shagMinY) continue;
        }

        const rightLush = x > 18 ? 1.5 - (y < 17 ? (17 - y) * 0.22 : 0) : 0;
        const rxOut = (9.8 + rightLush - Math.pow(t, 2.5) * 1.4) * crownCap;
        const rzOut = (10.8 - Math.pow(t, 2.4) * 1.4) * crownCap;
        const dOut = Math.hypot((x - cx) / rxOut, (z - cz) / rzOut);
        const dIn = Math.hypot((x - cx) / rxIn, (z - cz) / rzIn);
        const isCrown = y >= 28 && dOut <= 1.02;
        const isWall = dOut <= 1.02 && dIn >= 0.92;
        if (isCrown || isWall) {
          g.set(x, y, z, ribbonHex(baseHair, x, y, z, yTop, dOut > 0.86 || y === yTop), 'fur');
        }
      }
    }
  }

  // Asymmetric swept macro-ribbon crest favoring right side (+X), rounded cross-section
  if (!underHat) {
    for (let z = 8; z <= 24; z++) {
      const zt = (z - 8) / 16;
      const archZ = Math.sin(zt * Math.PI);
      const crestCenter = cx + 2.4 - zt * 1.6;
      const halfW = 5.6 + archZ * 1.4;
      for (let x = Math.floor(crestCenter - halfW); x <= Math.ceil(crestCenter + halfW); x++) {
        const nx = (x - crestCenter) / Math.max(1, halfW);
        if (Math.abs(nx) > 1.0) continue;
        const lockWave = Math.abs(Math.sin((x - crestCenter) * 1.1)) * 0.5;
        const peakY = Math.round(32.5 + archZ * 3.8 - nx * nx * 3.5 - lockWave);
        for (let y = 31; y <= peakY; y++) {
          g.set(x, y, z, ribbonHex(baseHair, x, y, z, yTop + 2, y === peakY), 'fur');
        }
      }
    }
  }

  // Sharp braided temple strand sweeping back along left side (-X) with 2 brass hair cuffs!
  for (let z = 7; z <= 22; z++) {
    const bt = (22 - z) / 15;
    const by = Math.round(23 - bt * 4.5);
    const bx = 7;
    const isCuff = z === 16 || z === 10;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 1) continue;
        if (isCuff) {
          g.set(bx + dx, by + dy, z, shade((dx + dy) % 2 === 0 ? brassHi : brass, z), 'brass');
        } else {
          g.set(bx + dx, by + dy, z, ribbonHex(baseHair, bx + dx, by + dy, z, yTop, dx < 0), 'fur');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = {}, maybeOpts = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : idOrOpts;
  const lodLevel = Number(opts?.lodLevel ?? opts?.lod ?? 0);
  let targetGrid = makeGrid(opts);
  if (typeof opts?.inspectGrid === 'function' && lodLevel === 0) opts.inspectGrid(targetGrid);
  if (lodLevel >= 1) targetGrid = downsample2x(targetGrid, 'fur');
  return finish(ITEM_ID, targetGrid, { ...opts, lodLevel: 0, lod: 0 }, {
    category: 'hair',
    subKind: SUB_KIND,
    targetStandard: 'teardown_v7_option3',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
  });
}
export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }

export const ASSET_ENTRY = Object.freeze({ ...presetMeta, atomicSpec, build, buildVisual, createInstance });
export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([entry]);
export default entry;
