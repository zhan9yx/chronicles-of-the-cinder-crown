/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_merchant_parted_wave.js
 * Wave V7-PRESET-01 Slice 2: Merchant Parted Wave (行商偏分微卷发)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_merchant_parted_wave';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const MATERIAL_KEYS = Object.freeze(['fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged']);
const ALLOWED_SEXES = Object.freeze(['male']);
const ALLOWED_RACES = Object.freeze(['human']);

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_hair_presets',
  name: '行商偏分微卷发',
  nameEn: 'Merchant Parted Wave',
  label: 'Merchant Parted Wave',
  labelZh: '行商偏分微卷发',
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
  const rId = Math.floor(angle * 6.0);
  const lockWave = Math.sin(rId * 2.3) * 16;
  const crownSheen = ((y / yMax) - 0.42) * 28;
  return shade(baseHex, lockWave + crownSheen + (isOuter ? 6 : -8));
}
function downsample2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2), dh = Math.ceil(src.dimY / 2), dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy++) for (let dz = 0; dz < dd; dz++) for (let dx = 0; dx < dw; dx++) {
    let hex = 0, found = false;
    for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
      const sx = dx * 2 + ox, sy = dy * 2 + oy, sz = dz * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const v = src.get(sx, sy, sz);
      if (v) { hex = v & 0xffffff; found = true; break; }
    }
    if (found) dg.set(dx, dy, dz, hex, primaryKey);
  }
  return dg;
}

function makeGrid(opts = {}) {
  const W = 34, H = 38, D = 34;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map([['fur', 1]]);
  const underHat = opts?.underHat === true;
  const baseHair = 0x563928;
  const yTop = underHat ? 32 : 35;
  const cx = 16.5, cz = 16.0;

  // Rounded asymmetric ellipsoidal dome with nape taper & curved V-valley parting seam
  for (let y = 17; y <= yTop; y++) {
    const t = Math.max(0, Math.min(1, (y - 17) / (yTop - 17)));
    const napeTaper = y < 22 ? 0.82 + ((y - 17) / 5) * 0.18 : 1.0;
    const crownT = y > 28 ? (y - 28) / (yTop - 27.6) : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.06, 1 - crownT * crownT * 0.94)) : 1.0;
    const rxOut = 10.6 * napeTaper * crownCap;
    const rzOut = 10.8 * napeTaper * crownCap;
    const rxIn = 7.3, rzIn = 7.7;
    for (let z = 4; z <= 28; z++) {
      for (let x = 4; x <= 29; x++) {
        if (z >= 22 && y <= 22 && x >= 11 && x <= 22) continue;
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        if (z >= 20 && y < 22) continue;
        // Soft S-wave ridge modulation around sides & back
        const ang = Math.atan2(z - cz, x - cx);
        const sWave = Math.sin(ang * 5.0 + y * 0.35) * 0.32;
        const asymLift = x > 16 ? 0.45 : 0.0;
        // Gentle curved V-valley parting seam (never a straight rectangular saw slot)
        const partCurveX = 12.6 + Math.sin((z - 12) * 0.28) * 1.1;
        const distPart = Math.abs(x - partCurveX);
        if (y === yTop && z >= 12 && z <= 23 && distPart < 0.85) continue;

        const dOut = Math.hypot((x - cx) / (rxOut + sWave + asymLift), (z - cz) / (rzOut + sWave * 0.8));
        const dIn = Math.hypot((x - cx) / rxIn, (z - cz) / rzIn);
        const isCrown = y >= 28 && dOut <= 1.0;
        const isWall = dOut <= 1.0 && dIn >= 0.92;
        if (isCrown || isWall) {
          g.set(x, y, z, ribbonHex(baseHair, x, y, z, yTop, dOut > 0.85 || y >= yTop - 1), 'fur');
        }
      }
    }
  }

  // Sweeping S-wave brow roll lifting smoothly over right temple (+X)
  if (!underHat) {
    for (let x = 14; x <= 24; x++) {
      const wt = (x - 14) / 10;
      const wy = Math.round(28 + Math.sin(wt * Math.PI) * 3.0);
      const wz = Math.round(22.5 + Math.sin(wt * Math.PI * 0.85) * 1.4);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          const px = x, py = wy + dy, pz = wz + dz;
          if (px >= 11 && px <= 22 && py >= 12 && py <= 27 && pz >= 10 && pz <= 22) continue;
          if (py >= 23 && py <= 34) g.set(px, py, pz, ribbonHex(baseHair, px, py, pz, yTop, dz >= 0), 'fur');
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
