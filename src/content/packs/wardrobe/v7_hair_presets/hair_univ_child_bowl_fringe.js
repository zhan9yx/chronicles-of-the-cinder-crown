/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_child_bowl_fringe.js
 * V7-PRESET-01 Slice 1: Child Soft Bowl Fringe (幼童圆弧刘海发).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_child_bowl_fringe';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const MATERIAL_KEYS = Object.freeze(['fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['child']);
const ALLOWED_SEXES = Object.freeze(['male', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);
const LATERAL_PAD_RANGE = Object.freeze([1.9, 2.65]);

export const presetMeta = Object.freeze({
  id: ITEM_ID, entryId: ITEM_ID, itemId: ITEM_ID, packId: 'pack_wardrobe_v7_hair_presets',
  name: '幼童圆弧刘海发', nameEn: 'Child Soft Bowl Fringe', label: 'Child Soft Bowl Fringe', labelZh: '幼童圆弧刘海发',
  category: 'hair', subKind: SUB_KIND, standardId: 'component.hair',
  targetStandard: 'teardown_v7_option3', headCanvasGrid: HEAD_CANVAS_GRID, headPitchMeters: VOXEL_SIZE, voxelSizeMeters: VOXEL_SIZE,
  shadingStyle: 'option_a_macro_ribbon_halo', option3LocalMaterialHint: 'hair_strand',
  anchorId: 'head.scalp', requiredBones: Object.freeze(['head']), hostSlot: 'hair', mountSlot: 'hair',
  scalpBoundary: Object.freeze({ skullGrid: Object.freeze([16, 20, 17]), canvasGrid: Object.freeze([34, 38, 34]), lateralWidthPadRange: LATERAL_PAD_RANGE }),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']), neverCulls: Object.freeze(['HEAD']) }),
  materialKeys: MATERIAL_KEYS, allowedAgeCohorts: ALLOWED_AGE_COHORTS, allowedSexes: ALLOWED_SEXES, allowedRaces: ALLOWED_RACES,
});
export const ASSET_ENTRY = presetMeta;
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({ tags: Object.freeze(['hair', SUB_KIND, 'v7_preset', 'teardown_v7_option3']), mounts: Object.freeze(['hair']) }),
});

function shadeRibbon(baseHex, x, y, z, isOuter) {
  const ang = Math.atan2(z - 16.0, x - 16.5) + Math.PI;
  const ribbonId = Math.floor(ang * 7.0);
  const apexFade = y > 29 ? Math.max(0.25, 1 - (y - 29) * 0.16) : 1.0;
  const ribDelta = ((ribbonId % 4) - 1.5) * 9 * apexFade;
  const crownSheen = Math.round(((y - 14) / 20) * 28 - 8);
  const depth = isOuter ? 6 : -10;
  const d = ribDelta + crownSheen + depth;
  const clamp = (v) => (v < 0 ? 0 : (v > 255 ? 255 : Math.round(v)));
  return (clamp(((baseHex >>> 16) & 255) + d) << 16)
    | (clamp(((baseHex >>> 8) & 255) + d * 0.9) << 8)
    | clamp((baseHex & 255) + d * 0.8);
}

function buildHairGrid(opts = {}) {
  const underHat = Boolean(opts.underHat);
  const g = grid(34, 38, 34, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 16.5, cz = 16.0;
  const yTop = underHat ? 31 : 34;
  const baseHair = 0x4b3528;

  for (let y = 16; y <= yTop; y += 1) {
    const isNapeTaper = y < 21;
    const crownT = y > 28 ? (y - 28) / Math.max(1, yTop - 28) : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.08, 1 - crownT * crownT * 0.88)) : 1.0;
    const napeScale = isNapeTaper ? (0.76 + ((y - 16) / 5) * 0.24) : 1.0;
    const rxOut = 10.6 * napeScale * crownCap;
    const rzOut = 10.4 * napeScale * crownCap;
    for (let z = 5; z <= 27; z += 1) {
      for (let x = 5; x <= 28; x += 1) {
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        // Clean horizontal bowl cut across front & sides at y = 21, curving smoothly down into rounded back nape (y = 16..20)
        if (y <= 20) {
          const zMaxNape = 9.5 + (y - 16) * 1.15;
          if (z > zMaxNape) continue;
        }
        if (x >= 12 && x <= 21 && y <= 20 && z >= 22) continue;
        const dOut = Math.hypot((x - cx) / rxOut, (z - cz) / rzOut);
        const dIn = Math.hypot((x - cx) / 7.5, (z - cz) / 7.6);
        if (dOut <= 1.0 && (dIn >= 0.96 || y >= 29)) {
          // Soften atan2 contrast near dome apex
          const col = y >= 31
            ? shadeRibbon(baseHair, 16, y, 10, true)
            : shadeRibbon(baseHair, x, y, z, dOut >= 0.84);
          g.set(x, y, z, col, 'fur');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsample2x(src) {
  const dw = Math.max(2, Math.ceil(src.dimX / 2)), dh = Math.max(2, Math.ceil(src.dimY / 2)), dd = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dst.materialKeys = [...MATERIAL_KEYS];
  dst._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  for (let y = 0; y < dh; y += 1) for (let z = 0; z < dd; z += 1) for (let x = 0; x < dw; x += 1) {
    let hex = 0, best = -1;
    for (let oy = 0; oy < 2; oy += 1) for (let oz = 0; oz < 2; oz += 1) for (let ox = 0; ox < 2; ox += 1) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const c = src.get(sx, sy, sz); if (!c) continue;
      if (oy >= best) { best = oy; hex = c & 0xffffff; }
    }
    if (hex) dst.set(x, y, z, hex, 'fur');
  }
  dst.pruneFloatingVoxels();
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'object' && idOrOpts ? idOrOpts : { ...maybeCtx, ...maybeOpts };
  const isLod1 = Number(opts?.lodLevel ?? opts?.lod ?? 0) >= 1;
  const g0 = buildHairGrid(opts);
  const targetGrid = isLod1 ? downsample2x(g0) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(id, targetGrid, { ...opts, lodLevel: 0, lod: 0 }, {
    category: 'hair', subKind: SUB_KIND, targetStandard: 'teardown_v7_option3',
    voxelSizeMeters: targetGrid.voxelSizeMeters, materialKeys: MATERIAL_KEYS, presetMeta, atomicSpec,
  });
}
export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }
export const entry = Object.freeze({ ...presetMeta, atomicSpec, build, buildVisual, createInstance });
export const ENTRIES = Object.freeze([entry]);
export default entry;
