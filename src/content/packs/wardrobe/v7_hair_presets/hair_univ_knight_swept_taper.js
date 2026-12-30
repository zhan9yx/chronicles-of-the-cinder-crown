/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_knight_swept_taper.js
 * Wave V7-PRESET-01 Slice 2: Sentinel Swept Taper (护卫后梳渐层发)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_knight_swept_taper';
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
  name: '护卫后梳渐层发',
  nameEn: 'Sentinel Swept Taper',
  label: 'Sentinel Swept Taper',
  labelZh: '护卫后梳渐层发',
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
  const rId = Math.floor((x - 6) / 2);
  const lockWave = Math.sin(rId * 1.9) * 14;
  const crownSheen = ((y / yMax) - 0.45) * 30;
  return shade(baseHex, lockWave + crownSheen + (isOuter ? 7 : -7));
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
  const baseHair = 0xa98552;
  const yTop = underHat ? 32 : 36;
  const cx = 16.5, cz = 16.0;

  // Tapered sides & nape curving cleanly into a smoothly domed, swept-back crest crown
  for (let y = 17; y <= 34; y++) {
    const t = Math.max(0, Math.min(1, (y - 17) / 17));
    // Smooth inward nape taper across y = 17..22 (zero vertical barrel cylinder!)
    const napeTaper = y < 22 ? 0.80 + ((y - 17) / 5) * 0.20 : 1.0;
    const crownT = y > 28 ? (y - 28) / 6.2 : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.06, 1 - crownT * crownT * 0.94)) : 1.0;
    const rxOut = (10.1 + t * 0.55) * napeTaper * crownCap;
    const rzOut = (10.5 + t * 0.35) * napeTaper * crownCap;
    const rxIn = 7.3, rzIn = 7.7;
    for (let z = 4; z <= 27; z++) {
      for (let x = 5; x <= 28; x++) {
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        // Clean arched forehead hairline (removes front diamond lump & blunt temple bars)
        const adx = Math.abs(x - cx);
        const hairlineY = 23.0 + Math.cos(Math.min(1, adx / 6.5) * Math.PI * 0.5) * 2.2;
        if (z >= 21 && y < hairlineY) continue;
        if (z >= 19 && y < 21.5 && adx >= 5.0) continue;

        const dOut = Math.hypot((x - cx) / rxOut, (z - cz) / rzOut);
        const dIn = Math.hypot((x - cx) / rxIn, (z - cz) / rzIn);
        const isCrown = y >= 28 && dOut <= 1.0;
        const isWall = dOut <= 1.0 && dIn >= 0.93;
        if (isCrown || isWall) {
          g.set(x, y, z, ribbonHex(baseHair, x, y, z, yTop, dOut > 0.87 || y >= 33), 'fur');
        }
      }
    }
  }

  // Directional front-to-back swept crest ribbons smoothly domed (topSliceCount <= 68)
  if (!underHat) {
    for (let z = 9; z <= 24; z++) {
      const zt = (z - 9) / 15;
      const arch = Math.sin(zt * Math.PI);
      const peakY = 30.8 + arch * 4.4;
      const halfW = 5.4 * Math.sqrt(Math.max(0.08, arch));
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const nx = (x - cx) / Math.max(1, halfW);
        if (Math.abs(nx) > 1.0) continue;
        const lockGroove = Math.abs(Math.sin((x - cx) * 1.1)) * 0.5;
        const localPeak = Math.round(peakY - nx * nx * 2.8 - lockGroove);
        for (let y = 30; y <= Math.min(35, localPeak); y++) {
          g.set(x, y, z, ribbonHex(baseHair, x, y, z, yTop, y === localPeak), 'fur');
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
