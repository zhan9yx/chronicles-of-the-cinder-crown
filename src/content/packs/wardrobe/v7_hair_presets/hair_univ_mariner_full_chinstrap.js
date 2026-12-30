/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_mariner_full_chinstrap.js
 * Wave V7-PRESET-01 Slice 5: `hair_univ_mariner_full_chinstrap` (老水手宽鬓连须 / Mariner Full Chinstrap)
 * Pre-upload anti-slab sculpt polish: 3D curved ellipsoid sideburns, feathered tapered upper tips, fluted vertical beard locks under contoured chin cup.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_mariner_full_chinstrap';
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
  name: '老水手宽鬓连须',
  nameEn: 'Mariner Full Chinstrap',
  label: 'Mariner Full Chinstrap',
  labelZh: '老水手宽鬓连须',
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
  const cz = 16.5;
  const angle = Math.atan2(z - cz, x - cx) + Math.PI;
  const ribbonId = Math.floor(angle * 6.8);
  const lockWave = Math.sin(ribbonId * 1.48) * 14;
  // Subtle salt-frosted sheen along lower chin tips
  const saltTip = y <= 7 ? (8 - y) * 5.0 : 0;
  const sheen = (y - 6) * 1.85 + saltTip;
  const depth = depthLayer === 'outer' ? 11 : (depthLayer === 'inner' ? -18 : -4);
  const delta = Math.round(lockWave + sheen + depth);
  const r = Math.max(0, Math.min(255, ((baseHex >>> 16) & 0xff) + delta));
  const g = Math.max(0, Math.min(255, ((baseHex >>> 8) & 0xff) + Math.round(delta * 0.92)));
  const b = Math.max(0, Math.min(255, (baseHex & 0xff) + Math.round(delta * 0.84)));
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

  // Weathered sea-brown with subtle salt-frosted chin tips
  const BASE_FUR = 0x5c4738;
  const cx = 16.5;
  const cz = 16.5;

  // 1) Continuous 3D curved jaw/sideburn arc sweeping from chin up to tapered temple points
  const STEPS = 140;
  for (let i = 0; i <= STEPS; i += 1) {
    const t = -1 + (2 * i) / STEPS;
    const at = Math.abs(t);
    const sign = t < 0 ? -1 : 1;

    // Curve inward and backward along cheekbone/jaw ellipsoid toward the temples
    const centerX = cx + sign * (9.3 * Math.pow(at, 0.7) - 0.85 * Math.pow(at, 3.2));
    const centerY = 8.4 + 12.2 * Math.pow(at, 1.95);
    const centerZ = 24.9 - 9.0 * Math.pow(at, 1.28);

    // Taper smoothly to feathered 1-2 voxel points at the upper sideburn tips
    const templeTaper = at > 0.72 ? Math.max(0.24, 1 - (at - 0.72) / 0.31) : 1.0;
    const chinSwell = Math.exp(-Math.pow(at / 0.45, 2));
    const cheekFull = Math.exp(-Math.pow((at - 0.56) / 0.25, 2));

    const radX = (1.65 + cheekFull * 0.65 + chinSwell * 0.45) * (at > 0.72 ? Math.max(0.45, templeTaper * 1.1) : 1.0);
    const radY = (2.35 + chinSwell * 0.95 + cheekFull * 0.65) * templeTaper;
    const radZ = (1.85 + chinSwell * 0.85 + cheekFull * 0.95) * templeTaper;

    // Layered vertical lock fluting along the lower beard contour
    const lockFlute = Math.sin(t * Math.PI * 8.0) * (0.42 + chinSwell * 0.35);

    const minX = Math.max(6, Math.floor(centerX - radX - 1));
    const maxX = Math.min(27, Math.ceil(centerX + radX + 1));
    const minY = Math.max(4, Math.floor(centerY - radY - 1.5));
    const maxY = Math.min(22, Math.ceil(centerY + radY + 1));
    const minZ = Math.max(13, Math.floor(centerZ - radZ - 1));
    const maxZ = Math.min(27, Math.ceil(centerZ + radZ + 1));

    for (let y = minY; y <= maxY; y += 1) {
      for (let z = minZ; z <= maxZ; z += 1) {
        for (let x = minX; x <= maxX; x += 1) {
          const dx = Math.abs(x - cx);
          const angle = Math.atan2(z - cz, x - cx) + Math.PI;
          const flute = Math.sin(angle * 7.5) * 0.22 * (1 - at * 0.6);

          const nx = (x - centerX) / Math.max(0.7, radX + flute);
          const ny = (y - centerY + (y < centerY ? lockFlute : 0)) / Math.max(0.7, radY);
          const nz = (z - centerZ) / Math.max(0.7, radZ + flute);
          const distSq = nx * nx + ny * ny + nz * nz;
          if (distSq > 1.0) continue;

          // Clear mouth window & upper lip completely
          if (dx <= 4.3 && y >= 11.8 && y <= 16.8 && z >= 21.8) continue;
          // Keep inner skull jaw cavity open above y=9
          if (y >= 10 && dx < 6.4 && z < 23.0) continue;

          const isOuter = distSq > 0.56 || y <= 6 || z >= 25.2;
          const layer = isOuter ? 'outer' : (dx < 7.2 && z < 23.2 ? 'inner' : 'mid');
          const col = shadeRibbonRgb(BASE_FUR, x, y, z, layer);
          g.set(x, y, z, col, 'fur');
        }
      }
    }
  }

  // 2) Contoured rounded chin cup bridging smoothly under the jaw with fluted vertical locks
  for (let y = 5; y <= 10; y += 1) {
    const tY = (y - 5) / 5;
    const rx = 5.4 + tY * 2.8;
    const rz = 5.2 + tY * 2.0;
    const zCenter = 22.8 - (1 - tY) * 0.8;
    for (let z = 17; z <= 27; z += 1) {
      for (let x = 9; x <= 24; x += 1) {
        const dx = Math.abs(x - cx);
        const rib = Math.sin((x - cx) * 1.15) * 0.55;
        const rr = Math.hypot((x - cx) / rx, (z - (zCenter + rib)) / rz);
        if (rr > 1.0) continue;
        // Hollow top inner pocket under the jaw
        if (y >= 9 && dx < 4.6 && z < 22.6) continue;
        // Round off the lower outer chin tip
        if (y === 5 && rr > 0.72) continue;

        const isOuter = rr > 0.78 || y === 5 || z >= 25.2;
        const col = shadeRibbonRgb(BASE_FUR, x, y, z, isOuter ? 'outer' : (rr < 0.45 ? 'inner' : 'mid'));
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
