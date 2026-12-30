/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_farmer_rough_stubble_chops.js
 * Wave V7-PRESET-01 Slice 5: `hair_univ_farmer_rough_stubble_chops` (农夫粗犷鬓茬 / Farmer Scruffy Sideburns)
 * Pre-upload anti-slab sculpt polish: parabolic jaw curve, feathered temple taper, flared vertical-ribbon mutton chops, rounded scruff bridge.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_farmer_rough_stubble_chops';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'facial_hair';
const MATERIAL_KEYS = Object.freeze(['fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male']);
const ALLOWED_RACES = Object.freeze(['human']);

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_hair_presets',
  name: '农夫粗犷鬓茬',
  nameEn: 'Farmer Scruffy Sideburns',
  label: 'Farmer Scruffy Sideburns',
  labelZh: '农夫粗犷鬓茬',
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
  const angle = Math.atan2(z - 16.5, x - cx) + Math.PI;
  const ribbonId = Math.floor(angle * 7.2);
  const lockWave = Math.sin(ribbonId * 1.55) * 14;
  const sheen = (y - 7) * 2.1 + (z - 20) * 0.9;
  const depth = depthLayer === 'outer' ? 11 : (depthLayer === 'inner' ? -18 : -4);
  const delta = Math.round(lockWave + sheen + depth);
  const r = Math.max(0, Math.min(255, ((baseHex >>> 16) & 0xff) + delta));
  const g = Math.max(0, Math.min(255, ((baseHex >>> 8) & 0xff) + Math.round(delta * 0.9)));
  const b = Math.max(0, Math.min(255, (baseHex & 0xff) + Math.round(delta * 0.8)));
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

  // Sun-bleached russet farmer mutton-chop sideburns & parabolic jawline scruff
  const BASE_FUR = 0x7c5438;
  const cx = 16.5;

  // Sweep a continuous parabolic jaw curve in (x, y, z) from ear-temple down across chin
  // t in [-1, 1]: |t| = 0 at chin center, |t| = 1 at upper temple tips
  const STEPS = 120;
  for (let i = 0; i <= STEPS; i += 1) {
    const t = -1 + (2 * i) / STEPS;
    const at = Math.abs(t);
    const sign = t < 0 ? -1 : 1;

    // Smooth parabolic jaw arc in X, Y, Z:
    // Chin (at=0): x=16.5, y=9.4, z=24.6
    // Cheek mutton chop (at=0.62): x=16.5+-8.5, y=13.2, z=20.2
    // Temple feathered tip (at=1.0): x=16.5+-8.8, y=20.6, z=16.4
    const centerX = cx + sign * (9.0 * Math.pow(at, 0.72) - 0.35 * Math.pow(at, 3.0));
    const centerY = 9.3 + 11.4 * Math.pow(at, 2.15);
    const centerZ = 24.7 - 8.4 * Math.pow(at, 1.38);

    // Sculpted cross-section profile:
    // Narrow rounded chin strap -> flaring textured mutton chop -> thin feathered temple tip (1-2v!)
    const chopBell = Math.exp(-Math.pow((at - 0.60) / 0.26, 2));
    const templeTaper = at > 0.78 ? Math.max(0.28, 1 - (at - 0.78) / 0.26) : 1.0;

    // Vertical height radius of the ribbon along the curve
    const radY = (1.68 + chopBell * 1.95) * templeTaper;
    // Lateral thickness proud of the jaw (flares slightly at mutton chop, razor-tapered at temple tip)
    const radX = (1.42 + chopBell * 1.15) * (at > 0.78 ? Math.max(0.45, templeTaper * 1.15) : 1.0);
    // Front-to-back depth along the cheek/jaw
    const radZ = (1.52 + chopBell * 1.55) * templeTaper;

    // Strictly symmetric stepped vertical scruff tuft ripple along bottom edge
    const tuftWave = Math.sin(at * Math.PI * 7.0) * 0.35 + Math.cos(at * Math.PI * 12.0) * 0.16;

    const minX = Math.max(6, Math.floor(centerX - radX - 1));
    const maxX = Math.min(27, Math.ceil(centerX + radX + 1));
    const minY = Math.max(6, Math.floor(centerY - radY - 1.5));
    const maxY = Math.min(22, Math.ceil(centerY + radY + 1.5));
    const minZ = Math.max(13, Math.floor(centerZ - radZ - 1));
    const maxZ = Math.min(27, Math.ceil(centerZ + radZ + 1));

    for (let y = minY; y <= maxY; y += 1) {
      for (let z = minZ; z <= maxZ; z += 1) {
        for (let x = minX; x <= maxX; x += 1) {
          const dx = Math.abs(x - cx);
          // Symmetric vertical ribbon strand relief flaring along cheek mutton chops
          const strandRib = Math.sin((z - 15) * 1.15 + dx * 0.45) * (0.1 + chopBell * 0.16);
          const ny = (y - centerY + (y < centerY ? tuftWave : -Math.abs(tuftWave) * 0.25)) / Math.max(0.75, radY);
          const nx = (x - centerX) / Math.max(0.75, radX + strandRib);
          const nz = (z - centerZ) / Math.max(0.75, radZ + strandRib);
          const distSq = nx * nx + ny * ny + nz * nz;
          if (distSq > 1.0) continue;

          // Keep upper lip & entire mouth window completely open and clear
          if (dx <= 4.7 && y >= 11.8 && y <= 17.5 && z >= 21.8) continue;
          // Hollow interior jaw cavity for clean skull clearance
          if (y >= 10 && dx < 6.4 && z < 23.0) continue;

          // Extra feathered tapering at the extreme upper temple tips (y >= 19)
          if (y >= 19 && z > 17.8 && dx > 8.9) continue;

          const isOuter = distSq > 0.56 || y <= 8 || z >= 25.0;
          const layer = isOuter ? 'outer' : (dx < 7.2 && z < 23.5 ? 'inner' : 'mid');
          const col = shadeRibbonRgb(BASE_FUR, x, y, z, layer);
          g.set(x, y, z, col, 'fur');
        }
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
