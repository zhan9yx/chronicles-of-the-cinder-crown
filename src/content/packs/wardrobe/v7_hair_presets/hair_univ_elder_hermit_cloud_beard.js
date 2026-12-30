/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_elder_hermit_cloud_beard.js
 * Wave V7-PRESET-01 Slice 5: `hair_univ_elder_hermit_cloud_beard` (隐者蓬松长髯 / Elder Hermit Full Beard)
 * Pre-upload anti-slab sculpt polish: feathered inward-curving temple roots (zero blocky cheek pillars), sweeping rounded mustache arch, multi-tiered cloud beard locks.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_elder_hermit_cloud_beard';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'facial_hair';
const MATERIAL_KEYS = Object.freeze(['fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['elder']);
const ALLOWED_SEXES = Object.freeze(['male']);
const ALLOWED_RACES = Object.freeze(['human']);

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_hair_presets',
  name: '隐者蓬松长髯',
  nameEn: 'Elder Hermit Full Beard',
  label: 'Elder Hermit Full Beard',
  labelZh: '隐者蓬松长髯',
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
  const ribbonId = Math.floor(angle * 7.5);
  const lockWave = Math.sin(ribbonId * 1.45) * 12;
  const sheen = (y - 1) * 1.45 + (z - 22) * 1.2;
  const depth = depthLayer === 'outer' ? 11 : (depthLayer === 'inner' ? -20 : -5);
  const delta = Math.round(lockWave + sheen + depth);
  const r = Math.max(0, Math.min(255, ((baseHex >>> 16) & 0xff) + delta));
  const g = Math.max(0, Math.min(255, ((baseHex >>> 8) & 0xff) + delta));
  const b = Math.max(0, Math.min(255, (baseHex & 0xff) + Math.min(255, Math.round(delta * 1.04))));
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

  // Voluminous silver-white cloud hermit beard flowing down to chest
  const BASE_FUR = 0xcad0d6;
  const cx = 16.5;

  // 1) Multi-tiered cascading cloud beard body (y=1..15) with organic rounded swells & zero flat walls
  for (let y = 1; y <= 15; y += 1) {
    // Smooth organic cloud-billow width: widest at mid-chest (y=8..11), rounding tightly at bottom and cheeks
    const topTaper = y > 11 ? Math.pow((y - 11) / 4.8, 1.6) * 1.4 : 0;
    const botTaper = y < 7 ? Math.pow((7 - y) / 6.2, 1.45) * 4.8 : 0;
    const billow = Math.sin((y - 2.0) * 0.52) * 0.65;
    const widthX = Math.max(3.6, 10.6 + billow - topTaper - botTaper);

    const frontZ = y >= 11 ? 26.8 + (15 - y) * 0.35 : 28.4 - Math.pow((11 - y) / 10.2, 1.7) * 3.4;
    const backZ = y >= 10 ? 15.8 + (y - 10) * 0.3 : 19.6 + Math.pow((10 - y) / 9.2, 1.2) * 2.4;

    for (let z = Math.floor(backZ); z <= Math.ceil(frontZ + 1); z += 1) {
      for (let x = 5; x <= 28; x += 1) {
        const dx = Math.abs(x - cx);
        if (dx > widthX + 0.6) continue;

        // Multi-tiered vertical fluted cloud locks curving around the front face
        const rib = Math.sin((x - cx) * 0.92) * 0.95 + Math.cos((x - cx) * 1.9 + y * 0.35) * 0.35;
        const sideCurve = Math.pow(dx / (widthX + 0.7), 2.15) * 5.2;
        const localFront = frontZ + rib - sideCurve;
        const localBack = backZ + Math.pow(dx / (widthX + 1.0), 2.0) * 1.6;
        if (z > localFront || z < localBack) continue;

        // Taper bottom edge into scalloped rounded cloud tips
        const botTipY = 1.0 + Math.pow(dx / 9.2, 2.0) * 3.6 + Math.abs(Math.sin((x - cx) * 0.85)) * 1.2;
        if (y < botTipY) continue;

        // Hollow inner jaw cavity around Option-3 skull for y >= 10
        if (y >= 10 && dx < 6.4 && z < 23.0) continue;
        // Clear recessed mouth alcove directly beneath the mustache arch
        if (dx <= 2.9 && y >= 12.2 && y <= 14.3 && z >= 23.0) continue;

        const isOuter = z >= localFront - 1.35 || dx >= widthX - 1.5 || y <= Math.ceil(botTipY + 1.5);
        const col = shadeRibbonRgb(BASE_FUR, x, y, z, isOuter ? 'outer' : (z <= localBack + 1.5 ? 'inner' : 'mid'));
        g.set(x, y, z, col, 'fur');
      }
    }
  }

  // 2) Sweeping rounded mustache arch flowing cleanly over the recessed mouth alcove into the cheek billows
  const M_STEPS = 72;
  for (let i = 0; i <= M_STEPS; i += 1) {
    const t = -1 + (2 * i) / M_STEPS;
    const at = Math.abs(t);
    const sign = t < 0 ? -1 : 1;

    const mx = cx + sign * (at * 6.8);
    const my = 15.3 - Math.pow(at, 1.75) * 3.4;
    const mz = 26.2 - Math.pow(at, 2.0) * 2.6;
    const mRad = 1.45 - Math.pow(at, 1.8) * 0.35;

    for (let y = Math.floor(my - mRad - 1); y <= Math.ceil(my + mRad + 1); y += 1) {
      for (let z = Math.floor(mz - mRad - 1); z <= Math.ceil(mz + mRad + 1); z += 1) {
        for (let x = Math.floor(mx - mRad - 1); x <= Math.ceil(mx + mRad + 1); x += 1) {
          const dx = Math.abs(x - cx);
          const d = Math.hypot((x - mx) / mRad, (y - my) / (mRad * 0.92), (z - mz) / (mRad * 1.05));
          if (d > 1.0) continue;
          if (dx <= 2.9 && y <= 14.1 && z >= 23.0) continue;
          const col = shadeRibbonRgb(BASE_FUR, x, y, z, d > 0.62 ? 'outer' : 'mid');
          g.set(x, y, z, col, 'fur');
        }
      }
    }
  }

  // 3) Soft inward-curving feathered temple locks (ZERO blocky flat-topped cheek pillars!)
  for (const sign of [-1, 1]) {
    const T_STEPS = 44;
    for (let i = 0; i <= T_STEPS; i += 1) {
      const s = i / T_STEPS; // 0 = cheek billow blend, 1 = feathered upper temple tip
      const tx = cx + sign * (9.2 - s * 1.25 + Math.sin(s * Math.PI) * 0.45);
      const ty = 13.0 + s * 6.8;
      const tz = 20.6 - Math.pow(s, 1.25) * 4.2;
      const taper = Math.max(0.28, 1.0 - Math.pow(s, 1.35) * 0.78);
      const radX = 1.65 * taper;
      const radY = 1.95 * taper;
      const radZ = 2.05 * taper;

      for (let y = Math.floor(ty - radY - 1); y <= Math.ceil(ty + radY + 1); y += 1) {
        for (let z = Math.floor(tz - radZ - 1); z <= Math.ceil(tz + radZ + 1); z += 1) {
          for (let x = Math.floor(tx - radX - 1); x <= Math.ceil(tx + radX + 1); x += 1) {
            const dx = Math.abs(x - cx);
            const distSq = Math.pow((x - tx) / Math.max(0.65, radX), 2)
              + Math.pow((y - ty) / Math.max(0.65, radY), 2)
              + Math.pow((z - tz) / Math.max(0.65, radZ), 2);
            if (distSq > 1.0) continue;
            if (dx < 6.4 && z < 23.0) continue;
            const col = shadeRibbonRgb(BASE_FUR, x, y, z, distSq > 0.55 ? 'outer' : 'mid');
            g.set(x, y, z, col, 'fur');
          }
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
