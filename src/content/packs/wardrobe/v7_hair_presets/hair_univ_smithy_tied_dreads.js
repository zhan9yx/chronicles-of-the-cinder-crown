/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_smithy_tied_dreads.js
 * Wave V7-PRESET-01 Slice 2: Smithy Corded Locs (铁匠皮绳束脏辫)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_smithy_tied_dreads';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const MATERIAL_KEYS = Object.freeze(['fur', 'fabric']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_hair_presets',
  name: '铁匠皮绳束脏辫',
  nameEn: 'Smithy Corded Locs',
  label: 'Smithy Corded Locs',
  labelZh: '铁匠皮绳束脏辫',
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
  const rId = Math.floor(angle * 7.5);
  const loc = Math.sin(rId * 2.7 + y * 0.45) * 14;
  const crownSheen = ((y / yMax) - 0.35) * 24;
  return shade(baseHex, loc + crownSheen + (isOuter ? 6 : -6));
}
function downsample2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2), dh = Math.ceil(src.dimY / 2), dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [...MATERIAL_KEYS];
  dg._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  for (let dy = 0; dy < dh; dy++) for (let dz = 0; dz < dd; dz++) for (let dx = 0; dx < dw; dx++) {
    let bestScore = -1, hex = 0, mat = primaryKey;
    for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
      const sx = dx * 2 + ox, sy = dy * 2 + oy, sz = dz * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const v = src.get(sx, sy, sz);
      if (!v) continue;
      const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || primaryKey;
      const score = mk === 'fabric' ? 3 : 1;
      if (score > bestScore) { bestScore = score; hex = v & 0xffffff; mat = mk; }
    }
    if (bestScore >= 0) dg.set(dx, dy, dz, hex, mat);
  }
  return dg;
}

function makeGrid(opts = {}) {
  const W = 34, H = 44, D = 34;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const underHat = opts?.underHat === true;
  const baseHair = 0x2f2a29;
  const cordCol = 0x8d5b34;
  const yTop = underHat ? 32 : 35;
  const cx = 16.5, cz = 16.0;

  // Smoothly domed corded locs crown wrapping cleanly around skull
  for (let y = 14; y <= yTop; y++) {
    const crownT = y > 28 ? (y - 28) / Math.max(1, yTop - 28) : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.06, 1 - crownT * crownT * 0.90)) : 1.0;
    const rxOut = 10.6 * crownCap;
    const rzOut = 11.0 * crownCap;
    const rxIn = 7.2, rzIn = 7.6;
    for (let z = 4; z <= 27; z++) {
      for (let x = 5; x <= 28; x++) {
        if (z >= 22 && y <= 22 && x >= 11 && x <= 22) continue;
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        if (z >= 20 && y < 21) continue;
        // Taper front/side nape edge cleanly below y = 17
        if (y < 16 && z > 12) continue;
        const dOut = Math.hypot((x - cx) / Math.max(0.5, rxOut), (z - cz) / Math.max(0.5, rzOut));
        const dIn = Math.hypot((x - cx) / rxIn, (z - cz) / rzIn);
        const isCrown = y >= 28 && dOut <= 1.02;
        const isWall = dOut <= 1.02 && dIn >= 0.92;
        if (isCrown || isWall) {
          g.set(x, y, z, ribbonHex(baseHair, x, y, z, yTop, dOut > 0.86 || y >= yTop - 1), 'fur');
        }
      }
    }
  }

  // Thick gathered rear rope locs with smooth nape transition & varied curved lock tips
  const locXOffsets = [-7, -4, -1.5, 1.5, 4, 7];
  for (let li = 0; li < locXOffsets.length; li++) {
    const ox = locXOffsets[li];
    const len = 3 + ((li * 2) % 3) + (Math.abs(ox) > 5 ? 2 : 0);
    for (let y = len; y <= 22; y++) {
      const pinch = y >= 13 && y <= 17 ? 0.54 : (y < 13 ? 0.54 + (13 - y) * 0.045 : 0.54 + (y - 17) * 0.09);
      const sway = Math.sin((y + li * 1.4) * 0.55) * 0.55;
      const lx = Math.round(cx + ox * pinch + sway);
      const lz = Math.round(4.8 + (y > 16 ? (y - 16) * 0.45 : -Math.sin((16 - y) / 13 * Math.PI * 0.7) * 0.9));
      const isCord = y === 14 || y === 15;
      const rSpan = y <= len + 1 ? 0 : 1;
      for (let dx = -rSpan; dx <= rSpan; dx++) {
        for (let dz = -rSpan; dz <= rSpan; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > 1) continue;
          const col = isCord ? shade(cordCol, (dx + dz) * 10) : ribbonHex(baseHair, lx + dx, y, lz + dz, yTop, dz < 0);
          g.set(lx + dx, y, lz + dz, col, isCord ? 'fabric' : 'fur');
        }
      }
    }
  }

  // Woven fabric tie band bridging all rear locs
  for (let x = 11; x <= 22; x++) {
    for (let y = 14; y <= 15; y++) {
      const tx = ((x + y) % 2 === 0) ? 12 : -10;
      const bandCol = shade(cordCol, tx);
      g.set(x, y, 4, bandCol, 'fabric');
      g.set(x, y, 5, bandCol, 'fabric');
      g.set(x, y, 6, bandCol, 'fabric');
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
