/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_baker_puff_bun.js
 * Wave V7-PRESET-01 Slice 2: Baker High Puff Bun (面点师高蓬圆髻)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_baker_puff_bun';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const MATERIAL_KEYS = Object.freeze(['fur', 'fabric']);
const ALLOWED_AGE_COHORTS = Object.freeze(['adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['female']);
const ALLOWED_RACES = Object.freeze(['human']);

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_hair_presets',
  name: '面点师高蓬圆髻',
  nameEn: 'Baker High Puff Bun',
  label: 'Baker High Puff Bun',
  labelZh: '面点师高蓬圆髻',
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
  const rId = Math.floor(angle * 5.2);
  const lockWave = Math.sin(rId * 2.0) * 14;
  const crownSheen = ((y / yMax) - 0.45) * 26;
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
  const baseHair = 0x8d6342;
  const clothBand = 0xe6dfd0;
  const clothShade = 0xc5bba8;
  const yTop = underHat ? 32 : 33;
  const cx = 16.5, cz = 16.0;

  // Soft temples & smooth pulled-up ellipsoidal domed crown cap
  for (let y = 16; y <= yTop; y++) {
    const t = Math.max(0, Math.min(1, (y - 16) / (yTop - 16)));
    const crownT = y > 27 ? (y - 27) / Math.max(1, yTop - 27) : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.08, 1 - crownT * crownT * 0.85)) : 1.0;
    const sideTaper = y < 20 ? 0.84 + (y - 16) * 0.04 : 1.0;
    const rxOut = (10.6 - t * 0.6) * crownCap * sideTaper;
    const rzOut = (11.0 - t * 0.5) * crownCap * sideTaper;
    const rxIn = 7.2, rzIn = 7.6;
    for (let z = 4; z <= 27; z++) {
      for (let x = 5; x <= 28; x++) {
        if (z >= 22 && y <= 22 && x >= 11 && x <= 22) continue;
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        // Softly stepped side curtains tapering toward jaw
        const curtainCutZ = y < 20 ? 15.5 + (y - 16) * 0.85 : 19.0;
        if (z >= curtainCutZ && y < 20) continue;
        const dOut = Math.hypot((x - cx) / rxOut, (z - cz) / rzOut);
        const dIn = Math.hypot((x - cx) / rxIn, (z - cz) / rzIn);
        const isCrown = y >= 28 && dOut <= 1.02;
        const isWall = dOut <= 1.02 && dIn >= 0.93;
        if (isCrown || isWall) {
          g.set(x, y, z, ribbonHex(baseHair, x, y, z, 39, dOut > 0.87 || y === yTop), 'fur');
        }
      }
    }
  }

  // Lofty rounded high puff bun seated seamlessly into domed crown + cream cloth wrap band
  if (!underHat) {
    for (let y = 29; y <= 38; y++) {
      for (let z = 7; z <= 19; z++) {
        for (let x = 10; x <= 23; x++) {
          const d = Math.hypot((x - cx) / 5.4, (y - 34.2) / 4.4, (z - 13.0) / 5.2);
          if (d <= 1.0) {
            g.set(x, y, z, ribbonHex(baseHair, x, y, z, 39, d > 0.76), 'fur');
          }
        }
      }
    }
    // Contoured cream cloth wrap band hugging bun base (y = 32..34)
    for (let y = 32; y <= 34; y++) {
      const rScale = y === 33 ? 1.0 : 0.95;
      for (let z = 6; z <= 20; z++) {
        for (let x = 9; x <= 24; x++) {
          const d = Math.hypot((x - cx) / (5.8 * rScale), (z - 13.0) / (5.6 * rScale));
          if (d >= 0.76 && d <= 1.04) {
            g.set(x, y, z, shade(y === 34 ? clothBand : clothShade, (x - cx) * 0.6), 'fabric');
          }
        }
      }
    }
  } else {
    // Keep fabric present even when underHat is true
    for (let x = 12; x <= 21; x++) {
      g.set(x, 31, 6, clothBand, 'fabric');
      g.set(x, 30, 6, clothShade, 'fabric');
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
