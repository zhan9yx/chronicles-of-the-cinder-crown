/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_artisan_kerchief_twists.js
 * Wave V7-PRESET-01 Slice 2: Artisan Twists with Band (工匠头巾束卷发)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_artisan_kerchief_twists';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const MATERIAL_KEYS = Object.freeze(['fur', 'fabric']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged']);
const ALLOWED_SEXES = Object.freeze(['female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_hair_presets',
  name: '工匠头巾束卷发',
  nameEn: 'Artisan Twists with Band',
  label: 'Artisan Twists with Band',
  labelZh: '工匠头巾束卷发',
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
  const cluster = Math.sin(x * 1.15 + z * 0.85) * Math.cos(z * 1.1 - y * 0.55);
  const coil = cluster * 13;
  const crownSheen = ((y / yMax) - 0.42) * 24;
  return shade(baseHex, coil + crownSheen + (isOuter ? 6 : -8));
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
  const W = 34, H = 38, D = 34;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const underHat = opts?.underHat === true;
  const baseHair = 0x2d211b;
  const linenBand = 0xc8b58f;
  const linenShade = 0x9b8761;
  const yTop = underHat ? 32 : 36;
  const cx = 16.5, cz = 16.0;

  // Full coiled twists billowing above folded headband and doming smoothly inward
  for (let y = 16; y <= yTop; y++) {
    const crownT = y > 28 ? (y - 28) / Math.max(1, yTop - 28) : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.06, 1 - crownT * crownT * 0.91)) : 1.0;
    const puff = y >= 25 && y <= 29 ? Math.sin(((y - 25) / 4) * Math.PI) * 0.9 : 0;
    const lowerTaper = y < 20 ? (20 - y) * 0.28 : 0;
    const rxOut = (10.5 + puff - lowerTaper) * crownCap;
    const rzOut = (10.8 + puff - lowerTaper * 0.6) * crownCap;
    const rxIn = 7.2, rzIn = 7.6;
    for (let z = 3; z <= 27; z++) {
      for (let x = 4; x <= 29; x++) {
        if (z >= 22 && y <= 21 && x >= 11 && x <= 22) continue;
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        if (z >= 20 && y < 21) continue;
        const isBand = y >= 22 && y <= 25;
        const pad = isBand ? 0.55 : 0;
        const dOut = Math.hypot((x - cx) / (rxOut + pad), (z - cz) / (rzOut + pad));
        const dIn = Math.hypot((x - cx) / rxIn, (z - cz) / rzIn);
        const isCrown = y >= 28 && dOut <= 1.02;
        const isWall = dOut <= 1.02 && dIn >= 0.92;
        if (isCrown || isWall) {
          if (isBand) {
            const stripe = y === 23 || y === 24 ? linenBand : linenShade;
            g.set(x, y, z, shade(stripe, (x - cx) * 0.6), 'fabric');
          } else {
            g.set(x, y, z, ribbonHex(baseHair, x, y, z, yTop, dOut > 0.85 || y === yTop), 'fur');
          }
        }
      }
    }
  }

  // Folded cloth headband knot at rear nape (y = 21..25, z = 2..5)
  for (let y = 21; y <= 25; y++) {
    for (let x = 14; x <= 19; x++) {
      g.set(x, y, 4, linenBand, 'fabric');
      g.set(x, y, 3, linenShade, 'fabric');
    }
  }
  g.set(14, 19, 3, linenShade, 'fabric');
  g.set(14, 20, 3, linenBand, 'fabric');
  g.set(19, 19, 3, linenShade, 'fabric');
  g.set(19, 20, 3, linenBand, 'fabric');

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
