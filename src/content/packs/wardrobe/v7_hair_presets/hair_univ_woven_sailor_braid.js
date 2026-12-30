/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_woven_sailor_braid.js
 * Wave V7-PRESET-01 Slice 2: Woven Mariner Braid (水手单束长麻辫)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_woven_sailor_braid';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const MATERIAL_KEYS = Object.freeze(['fur', 'brass']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_hair_presets',
  name: '水手单束长麻辫',
  nameEn: 'Woven Mariner Braid',
  label: 'Woven Mariner Braid',
  labelZh: '水手单束长麻辫',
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
  const rId = Math.floor(angle * 5.5);
  const lockWave = Math.sin(rId * 2.1) * 14;
  const crownSheen = ((y / yMax) - 0.45) * 26;
  const depth = isOuter ? 6 : -8;
  return shade(baseHex, lockWave + crownSheen + depth);
}
function downsample2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2), dh = Math.ceil(src.dimY / 2), dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy++) {
    for (let dz = 0; dz < dd; dz++) {
      for (let dx = 0; dx < dw; dx++) {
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
    }
  }
  return dg;
}

function makeGrid(opts = {}) {
  const W = 34, H = 42, D = 34;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const underHat = opts?.underHat === true;
  const baseHair = 0x7b4c2d;
  const brass = 0xd2a442;
  const brassHi = 0xebd075;
  const yTop = underHat ? 32 : 35;
  const cx = 16.5, cz = 16.0;

  // Smoothly domed hollow macro-ribbon shell wrapped cleanly around Option-3 skull cavity
  for (let y = 12; y <= yTop; y++) {
    const crownT = y > 28 ? (y - 28) / Math.max(1, yTop - 28) : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.06, 1 - crownT * crownT * 0.90)) : 1.0;
    const rxOut = 10.6 * crownCap;
    const rzOut = 11.0 * crownCap;
    const rxIn = 7.2;
    const rzIn = 7.6;
    for (let z = 4; z <= 27; z++) {
      for (let x = 5; x <= 28; x++) {
        // Keep front face and eye window wide open
        if (z >= 22 && y <= 22 && x >= 11 && x <= 22) continue;
        // Keep skull interior strictly hollow
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        // Organic curved taper from temples backward into rear nape braid (no flat horizontal rim!)
        if (z >= 19 && y < 19) continue;
        if (y < 18 && z >= 8) {
          const templeSlope = 14 + Math.round((z - 8) * 0.45);
          if (y < templeSlope) continue;
        }
        if (y < 15 && z < 8 && Math.abs(x - cx) > 3.5 + (y - 12) * 1.4) continue;
        const dOut = Math.hypot((x - cx) / Math.max(0.5, rxOut), (z - cz) / Math.max(0.5, rzOut));
        const dIn = Math.hypot((x - cx) / rxIn, (z - cz) / rzIn);
        const isCrown = y >= 28 && dOut <= 1.02;
        const isWall = dOut <= 1.02 && dIn >= 0.93;
        if (isCrown || isWall) {
          const isOuter = dOut > 0.88 || y >= yTop - 1;
          g.set(x, y, z, ribbonHex(baseHair, x, y, z, yTop, isOuter), 'fur');
        }
      }
    }
  }

  // Sleek wind-resistant center-rear woven braid descending from nape (y = 20 down to y = 2)
  for (let y = 2; y <= 21; y++) {
    const bt = (21 - y) / 19;
    const bz = 5.5 - bt * 2.2;
    const waveX = Math.sin(y * 1.15) * 0.6;
    const br = y <= 4 ? 1.4 : 2.6 - bt * 0.5;
    const isRing = y === 15 || y === 10 || y === 5;
    for (let z = 1; z <= 10; z++) {
      for (let x = 13; x <= 20; x++) {
        const d = Math.hypot(x - (cx + waveX), z - bz);
        if (d <= (isRing ? br + 0.65 : br)) {
          if (isRing) {
            g.set(x, y, z, shade((x + z) % 2 === 0 ? brassHi : brass, (y - 10) * 1.2), 'brass');
          } else {
            const weave = ((x + Math.floor(y / 2)) % 2 === 0) ? 10 : -10;
            g.set(x, y, z, shade(ribbonHex(baseHair, x, y, z, 34, d > br - 0.8), weave), 'fur');
          }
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
