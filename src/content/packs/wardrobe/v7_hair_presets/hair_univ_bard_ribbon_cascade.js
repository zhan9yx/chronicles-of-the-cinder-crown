/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_bard_ribbon_cascade.js
 * Wave V7-PRESET-01 Slice 2: Minstrel Ribbon Cascades (吟游丝带卷长发)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_bard_ribbon_cascade';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const MATERIAL_KEYS = Object.freeze(['fur', 'silk']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult']);
const ALLOWED_SEXES = Object.freeze(['female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_hair_presets',
  name: '吟游丝带卷长发',
  nameEn: 'Minstrel Ribbon Cascades',
  label: 'Minstrel Ribbon Cascades',
  labelZh: '吟游丝带卷长发',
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
  const lockWave = Math.sin(rId * 2.2) * 14;
  const crownSheen = ((y / yMax) - 0.4) * 26;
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
  const W = 34, H = 44, D = 34;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const underHat = opts?.underHat === true;
  const baseHair = 0x9e4a2b;
  const silk = 0xc93b4b;
  const silkGold = 0xe3b859;
  const yTop = underHat ? 32 : 35;
  const cx = 16.5, cz = 16.0;

  // Voluminous domed crown & cascading tapered back/side ringlets down to y = 6
  for (let y = 6; y <= yTop; y++) {
    const t = Math.max(0, Math.min(1, (y - 6) / (yTop - 6)));
    const flare = Math.sin(t * Math.PI * 0.7) * 1.4;
    const crownT = y > 28 ? (y - 28) / Math.max(1, yTop - 28) : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.08, 1 - crownT * crownT * 0.82)) : 1.0;
    const rxOut = (10.2 + flare) * crownCap;
    const rzOut = (10.6 + flare * 0.5) * crownCap;
    const rxIn = 7.3, rzIn = 7.7;
    for (let z = 3; z <= 27; z++) {
      for (let x = 4; x <= 29; x++) {
        if (z >= 21 && y <= 22 && x >= 11 && x <= 22) continue;
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        if (z >= 19 && y < 14) continue;
        // Center/side part groove across domed crown top
        if (!underHat && y >= yTop - 1 && Math.abs(x - (cx + 0.8)) <= 0.65 && z >= 9 && z <= 23) continue;
        // Spiral ringlet scallops on outer edge below y = 18
        const ripple = y < 18 ? Math.sin(y * 0.9 + x * 0.65) * 0.9 : 0;
        const dOut = Math.hypot((x - cx) / (rxOut + ripple), (z - cz) / rzOut);
        const dIn = Math.hypot((x - cx) / rxIn, (z - cz) / rzIn);
        const isCrown = y >= 28 && dOut <= 1.02;
        const isWall = dOut <= 1.02 && dIn >= 0.92;
        const lockWave = Math.sin((x - cx) * 1.35) * 1.1;
        const backMaxW = 9.4 * Math.max(0.45, 1 - Math.max(0, 14 - y) * 0.048) + lockWave;
        const lockTipY = 6 + Math.round(Math.abs(Math.sin((x - cx) * 0.72)) * 3.2);
        const isBackCurtain = y < 14 && y >= lockTipY && z <= 9.5 && Math.abs(x - cx) <= backMaxW && dOut <= 1.05;
        if (isCrown || isWall || isBackCurtain) {
          const isRibbonBand = y === 24 || y === 25;
          if (isRibbonBand && dOut > 0.86) {
            g.set(x, y, z, shade(y === 25 ? silkGold : silk, (x - cx) * 0.7), 'silk');
          } else {
            g.set(x, y, z, ribbonHex(baseHair, x, y, z, yTop, dOut > 0.86 || y === yTop), 'fur');
          }
        }
      }
    }
  }

  // Interlaced trailing silk ribbons weaving down left & right ringlets
  for (const side of [-1, 1]) {
    const rx = Math.round(cx + side * 9.5);
    for (let y = 7; y <= 24; y++) {
      const rz = Math.round(14 + Math.sin(y * 0.65) * 2.5);
      g.set(rx + side, y, rz, y % 4 === 0 ? silkGold : silk, 'silk');
      g.set(rx, y, rz, silk, 'silk');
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
