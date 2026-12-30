/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_layered_feathered_shag.js
 * V7-PRESET-01 Slice 1: Layered Feathered Shag (层次羽剪中长发).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_layered_feathered_shag';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const MATERIAL_KEYS = Object.freeze(['fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult']);
const ALLOWED_SEXES = Object.freeze(['unisex']);
const ALLOWED_RACES = Object.freeze(['human']);
const LATERAL_PAD_RANGE = Object.freeze([1.9, 2.65]);

export const presetMeta = Object.freeze({
  id: ITEM_ID, entryId: ITEM_ID, itemId: ITEM_ID, packId: 'pack_wardrobe_v7_hair_presets',
  name: '层次羽剪中长发', nameEn: 'Layered Feathered Shag', label: 'Layered Feathered Shag', labelZh: '层次羽剪中长发',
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
  const ang = Math.atan2(z - 16.5, x - 16.5) + Math.PI;
  const ribbonId = Math.floor(ang * 6.8);
  const ribDelta = ((ribbonId % 4) - 1.5) * 10;
  const crownSheen = Math.round(((y - 10) / 24) * 28 - 10);
  const depth = isOuter ? 7 : -10;
  const d = ribDelta + crownSheen + depth;
  const clamp = (v) => (v < 0 ? 0 : (v > 255 ? 255 : Math.round(v)));
  return (clamp(((baseHex >>> 16) & 255) + d) << 16)
    | (clamp(((baseHex >>> 8) & 255) + d * 0.92) << 8)
    | clamp((baseHex & 255) + d * 0.88);
}

function buildHairGrid(opts = {}) {
  const underHat = Boolean(opts.underHat);
  const g = grid(34, 38, 34, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 16.5, cz = 15.8;
  const baseHair = 0x5c554c;
  const yMax = underHat ? 30 : 35;

  for (let y = 10; y <= yMax; y += 1) {
    const crownT = y > 27 ? (y - 27) / Math.max(1, yMax - 27) : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.08, 1 - crownT * crownT * 0.90)) : 1.0;
    const shagFlare = y >= 15 && y <= 24 ? Math.sin(((y - 15) / 9) * Math.PI) * 0.85 : 0;
    const napeTaper = y < 16 ? (0.68 + ((y - 10) / 6) * 0.32) : 1.0;
    const rxOut = (10.1 + shagFlare) * napeTaper * crownCap;
    const rzOut = (10.1 + shagFlare * 0.5) * napeTaper * crownCap;

    for (let z = 4; z <= 27; z += 1) {
      for (let x = 4; x <= 29; x += 1) {
        if (x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22) continue;
        if (x >= 12 && x <= 21 && y <= 20 && z >= 22) continue;
        const ax = Math.abs(x - cx);
        // Feathered shaggy bangs notch across brow (y=21..22)
        if (z >= 22 && y <= 22 && Math.sin((x - cx) * 1.4) > 0.25) continue;
        // Layered V-tapered feathered nape locks behind ears below y = 17
        if (y < 17) {
          if (z >= 12 + (y - 10) * 0.7) continue;
          const lockMinY = 10 + Math.round((ax / 9.0) * 3.5 + Math.abs(Math.sin((x - cx) * 1.25)) * 1.8);
          if (y < lockMinY) continue;
        }
        const featherRipple = y <= 23 ? Math.sin(y * 1.1 + x * 0.8) * 0.35 : 0;
        const dOut = Math.hypot((x - cx) / (rxOut + featherRipple), (z - cz) / rzOut);
        const dIn = Math.hypot((x - cx) / 7.3, (z - cz) / 7.4);
        if (dOut <= 1.0 && (dIn >= 0.92 || y >= 28)) {
          g.set(x, y, z, shadeRibbon(baseHair, x, y, z, dOut >= 0.84), 'fur');
        }
      }
    }
  }

  // Organic swept-back feathered temple tips hugging side contour (zero flat paddles)
  for (const s of [-1, 1]) {
    for (const [yBase, zBase] of [[21, 16], [18, 14], [15, 12]]) {
      for (let i = 0; i <= 3; i += 1) {
        const wx = Math.round(cx + s * (9.4 + i * 0.45));
        const wy = yBase - i;
        const wz = zBase - i;
        if (wx >= 3 && wx < 31 && wy >= 12 && wz >= 5) {
          g.set(wx, wy, wz, shadeRibbon(baseHair, wx, wy, wz, true), 'fur');
          g.set(wx - s, wy, wz, shadeRibbon(baseHair, wx - s, wy, wz, false), 'fur');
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
