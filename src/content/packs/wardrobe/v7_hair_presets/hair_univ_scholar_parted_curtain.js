/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_scholar_parted_curtain.js
 * Wave V7-PRESET-01 Slice 2: Scholar Parted Curtain (学者中分垂鬓发)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_scholar_parted_curtain';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const MATERIAL_KEYS = Object.freeze(['fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_hair_presets',
  name: '学者中分垂鬓发',
  nameEn: 'Scholar Parted Curtain',
  label: 'Scholar Parted Curtain',
  labelZh: '学者中分垂鬓发',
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
  const rId = Math.floor(angle * 5.8);
  const lockWave = Math.sin(rId * 2.2) * 14;
  const crownSheen = ((y / yMax) - 0.42) * 26;
  const silverStreak = Math.abs(x - 16.5) > 7.5 && Math.abs(x - 16.5) < 9.5 ? 16 : 0;
  return shade(baseHex, lockWave + crownSheen + silverStreak + (isOuter ? 6 : -7));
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
  const baseHair = 0x5d5753;
  const yTop = underHat ? 32 : 35;
  const cx = 16.5, cz = 16.0;

  // Center-parted scholar shell with smoothly domed dual arched crown lobes and tapered nape
  for (let y = 10; y <= yTop; y++) {
    const crownT = y > 27 ? (y - 27) / Math.max(1, yTop - 27) : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.06, 1 - crownT * crownT * 0.90)) : 1.0;
    const flare = y < 18 ? (18 - y) * 0.14 : 0;
    const rxOut = (10.5 + flare) * crownCap;
    const rzOut = (10.8 + flare * 0.5) * crownCap;
    const rxIn = 7.2, rzIn = 7.6;
    for (let z = 3; z <= 27; z++) {
      for (let x = 5; x <= 28; x++) {
        // Keep central face & eyes wide open
        if (z >= 21 && y <= 23 && x >= 11 && x <= 22) continue;
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        if (z >= 22 && y < 16 && x >= 10 && x <= 23) continue;
        // Organic feathered nape lock tips below y = 15
        if (y < 15 && z <= 13) {
          const lockIdx = Math.floor((x - 5) / 2.2);
          const lockBottom = 10 + ((lockIdx * 3) % 4);
          if (y < lockBottom) continue;
        }
        if (y < 15 && z > 13 && Math.abs(x - cx) < 7.5) continue;

        const dOut = Math.hypot((x - cx) / Math.max(0.5, rxOut), (z - cz) / Math.max(0.5, rzOut));
        const dIn = Math.hypot((x - cx) / rxIn, (z - cz) / rzIn);
        // Gentle V-contoured center part separating two arched crown lobes
        const partDepth = Math.abs(x - cx);
        const lobeLift = (y >= 29 && z >= 11 && z <= 24)
          ? (partDepth < 1.2 ? -1.4 : Math.sin(Math.min(1, (partDepth - 1.0) / 5.0) * Math.PI) * 0.9)
          : 0;
        if (y >= 30 && partDepth < 1.1 && z >= 13 && z <= 23) continue;
        const isCrown = y >= 28 && dOut <= 1.02 + lobeLift * 0.08;
        const isWall = dOut <= 1.02 && dIn >= 0.93;
        if (isCrown || isWall) {
          g.set(x, y, z, ribbonHex(baseHair, x, y, z, yTop, dOut > 0.87 || y >= yTop - 1), 'fur');
        }
      }
    }
  }

  // Sweeping cheek-curtain bangs framing both sides with flared organic lock tips
  for (const side of [-1, 1]) {
    for (let y = 14; y <= 28; y++) {
      const bt = (28 - y) / 14;
      const fx = Math.round(cx + side * (4.1 + bt * 5.6 + Math.sin(bt * Math.PI) * 0.8));
      const halfSpan = y <= 16 ? 0 : 1;
      for (let dx = -halfSpan; dx <= halfSpan; dx++) {
        const zStart = y <= 16 ? 21 : 22;
        const zEnd = y <= 17 ? 24 : 25;
        for (let z = zStart; z <= zEnd; z++) {
          const px = fx + dx;
          if (px >= 12 && px <= 21 && y <= 21 && z >= 23) continue;
          g.set(px, y, z, ribbonHex(baseHair, px, y, z, yTop, z >= 24), 'fur');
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
