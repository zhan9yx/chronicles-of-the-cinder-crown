/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_noble_walrus_mustache.js
 * Wave V7-PRESET-01 Slice 5: `hair_univ_noble_walrus_mustache` (贵族垂覆厚胡 / Noble Walrus Mustache)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_noble_walrus_mustache';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'facial_hair';
const MATERIAL_KEYS = Object.freeze(['fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male']);
const ALLOWED_RACES = Object.freeze(['human']);

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_hair_presets',
  name: '贵族垂覆厚胡',
  nameEn: 'Noble Walrus Mustache',
  label: 'Noble Walrus Mustache',
  labelZh: '贵族垂覆厚胡',
  category: 'hair',
  subKind: SUB_KIND,
  standardId: 'component.beard',
  targetStandard: 'teardown_v7_option3',
  headCanvasGrid: HEAD_CANVAS_GRID,
  headPitchMeters: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  shadingStyle: 'option_a_macro_ribbon_halo',
  option3LocalMaterialHint: 'hair_strand',
  anchorId: 'head.beard',
  requiredBones: Object.freeze(['head']),
  hostSlot: 'beard',
  mountSlot: 'beard',
  scalpBoundary: Object.freeze({
    skullGrid: Object.freeze([16, 20, 17]),
    canvasGrid: Object.freeze([34, 38, 34]),
    lateralWidthPadRange: null,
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
    mounts: Object.freeze(['beard']),
  }),
});

function shadeRibbonRgb(baseHex, x, y, z, depthLayer) {
  const cx = 16.5;
  const dx = Math.abs(x - cx);
  const ribbonId = Math.floor(dx * 0.9);
  const sweepWave = Math.sin(ribbonId * 1.55) * 14;
  const sheen = (y - 11) * 3.0 + (z - 22) * 2.2;
  const depth = depthLayer === 'outer' ? 12 : (depthLayer === 'inner' ? -18 : -2);
  const delta = Math.round(sweepWave + sheen + depth);
  const r = Math.max(0, Math.min(255, ((baseHex >>> 16) & 0xff) + delta));
  const g = Math.max(0, Math.min(255, ((baseHex >>> 8) & 0xff) + Math.round(delta * 0.92)));
  const b = Math.max(0, Math.min(255, (baseHex & 0xff) + Math.round(delta * 0.85)));
  return (r << 16) | (g << 8) | b;
}

function downsample2x(src) {
  const dX = Math.max(1, Math.ceil(src.dimX / 2));
  const dY = Math.max(1, Math.ceil(src.dimY / 2));
  const dZ = Math.max(1, Math.ceil(src.dimZ / 2));
  const out = grid(dX, dY, dZ, src.voxelSizeMeters * 2);
  for (let y = 0; y < dY; y += 1) {
    for (let z = 0; z < dZ; z += 1) {
      for (let x = 0; x < dX; x += 1) {
        let picked = 0;
        let pickedMat = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
                if (v) {
                  picked = v & 0xffffff;
                  pickedMat = src.materialKeys[(v >>> 24) - 1] || 'fur';
                }
              }
            }
          }
        }
        if (pickedMat) out.set(x, y, z, picked, pickedMat);
      }
    }
  }
  return out;
}

function packToGrid() {
  const W = 34;
  const H = 38;
  const D = 34;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Distinguished noble silver-walnut walrus mustache
  const BASE_FUR = 0x7b6a5c;
  const cx = 16.5;

  for (let y = 10; y <= 17; y += 1) {
    for (let z = 21; z <= 28; z += 1) {
      for (let x = 9; x <= 24; x += 1) {
        const dx = Math.abs(x - cx);
        // Arching thick mustache curve drooping smoothly past mouth corners
        const centerY = 15.8 - Math.pow(dx / 6.8, 1.8) * 3.8;
        const halfThickY = 1.9 - Math.max(0, dx - 4.5) * 0.14;
        const centerZ = 25.4 - Math.pow(dx / 7.5, 2.0) * 3.1;
        const halfThickZ = 2.0 - Math.max(0, dx - 5.0) * 0.18;

        const ny = (y - centerY) / Math.max(0.8, halfThickY);
        const nz = (z - centerZ) / Math.max(0.8, halfThickZ);
        if (ny * ny + nz * nz > 1.08) continue;

        // Subtle mouth clearance directly beneath the center upper-lip crest
        if (dx <= 2.4 && y <= 13 && z <= 25) continue;

        const dist = Math.hypot(ny, nz);
        const layer = dist > 0.72 ? 'outer' : (dist < 0.38 ? 'inner' : 'mid');
        const col = shadeRibbonRgb(BASE_FUR, x, y, z, layer);
        g.set(x, y, z, col, 'fur');
      }
    }
  }

  g.pruneFloatingVoxels?.();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' && idOrOpts.length > 0 ? idOrOpts : (opts.id || ITEM_ID);
  const ctx = typeof idOrOpts === 'object' && idOrOpts !== null ? maybeOpts : (maybeCtx || {});
  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const raw = packToGrid();
  const targetGrid = lodLevel >= 1 ? downsample2x(raw) : raw;
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  if (typeof ctx.inspectGrid === 'function') ctx.inspectGrid(targetGrid);
  return finish(id, targetGrid, { ...opts, lodLevel: 0, lod: 0 }, {
    category: 'hair',
    subKind: SUB_KIND,
    targetStandard: 'teardown_v7_option3',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
  });
}

export function buildVisual(opts = {}, ctx = {}) {
  return build(ITEM_ID, opts, ctx);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const ASSET_ENTRY = Object.freeze({
  ...presetMeta,
  presetMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([entry]);
export default entry;
