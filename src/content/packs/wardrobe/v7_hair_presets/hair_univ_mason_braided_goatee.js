/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_mason_braided_goatee.js
 * Wave V7-PRESET-01 Slice 5: `hair_univ_mason_braided_goatee` (石匠单辫山羊胡 / Mason Braided Goatee)
 * Pre-upload anti-slab sculpt polish: rounded drooping mustache arch, contoured lower-lip/chin cradle (zero square box frame), interwoven 3D helical braid, chamfered brass clasp & tapered brush tip.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_mason_braided_goatee';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'facial_hair';
const MATERIAL_KEYS = Object.freeze(['fur', 'brass']);
const ALLOWED_AGE_COHORTS = Object.freeze(['adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male']);
const ALLOWED_RACES = Object.freeze(['human']);

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_hair_presets',
  name: '石匠单辫山羊胡',
  nameEn: 'Mason Braided Goatee',
  label: 'Mason Braided Goatee',
  labelZh: '石匠单辫山羊胡',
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
  const ribbonId = Math.floor((x - 10) * 0.9) + (y >= 4 && y <= 11 ? Math.floor(y * 0.65) : 0);
  const braidWave = Math.sin(ribbonId * 1.7) * 14;
  const sheen = (y - 2) * 2.1 + (z - 22) * 1.4;
  const depth = depthLayer === 'outer' ? 11 : (depthLayer === 'inner' ? -17 : -3);
  const delta = Math.round(braidWave + sheen + depth);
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

  const BASE_FUR = 0x594233;
  const BRASS_BASE = 0xc59a45;
  const cx = 16.5;

  // 1) Smooth rounded drooping mustache arch sweeping gracefully down along mouth corners (no square box frame!)
  const M_STEPS = 84;
  for (let i = 0; i <= M_STEPS; i += 1) {
    const t = -1 + (2 * i) / M_STEPS;
    const at = Math.abs(t);
    const sign = t < 0 ? -1 : 1;

    const mx = cx + sign * (4.9 * Math.sin(at * Math.PI * 0.5));
    const my = 15.5 - Math.pow(at, 1.85) * 4.9;
    const mz = 25.7 - Math.pow(at, 1.9) * 2.1;

    // Fuller center philtrum tapering slightly at sweeping outer corners
    const radX = 1.25 - at * 0.15;
    const radY = 1.25 - Math.pow(at, 2.0) * 0.18;
    const radZ = 1.25 - at * 0.18;

    for (let y = Math.floor(my - radY - 1); y <= Math.ceil(my + radY + 1); y += 1) {
      for (let z = Math.floor(mz - radZ - 1); z <= Math.ceil(mz + radZ + 1); z += 1) {
        for (let x = Math.floor(mx - radX - 1); x <= Math.ceil(mx + radX + 1); x += 1) {
          const dx = Math.abs(x - cx);
          const distSq = Math.pow((x - mx) / radX, 2)
            + Math.pow((y - my) / radY, 2)
            + Math.pow((z - mz) / radZ, 2);
          if (distSq > 1.0) continue;
          // Keep mouth window crisp and open
          if (dx <= 2.9 && y >= 12.1 && y <= 14.0 && z >= 22.8) continue;
          const col = shadeRibbonRgb(BASE_FUR, x, y, z, distSq > 0.55 ? 'outer' : 'mid');
          g.set(x, y, z, col, 'fur');
        }
      }
    }
  }

  // 2) Contoured rounded lower-lip & chin cradle wrapping smoothly into the braid root
  for (let y = 7; y <= 12; y += 1) {
    const tY = (y - 7) / 5; // 0 = chin base, 1 = mouth corners
    const rx = 2.9 + Math.sin(tY * Math.PI * 0.65) * 2.25;
    const rz = 2.8 + tY * 1.3;
    const zCenter = 24.4 - tY * 0.5;
    for (let z = 20; z <= 27; z += 1) {
      for (let x = 11; x <= 22; x += 1) {
        const dx = Math.abs(x - cx);
        const rr = Math.hypot((x - cx) / rx, (z - zCenter) / rz);
        if (rr > 1.0) continue;
        // Leave recessed mouth opening directly above the lower lip soul patch
        if (y >= 11.8 && dx <= 2.8 && z >= 22.8) continue;
        // Hollow interior jaw pocket
        if (y >= 9.5 && z < 23.0 && dx < 2.6) continue;
        const isOuter = rr > 0.72 || y <= 8 || z >= 25.6;
        const col = shadeRibbonRgb(BASE_FUR, x, y, z, isOuter ? 'outer' : 'inner');
        g.set(x, y, z, col, 'fur');
      }
    }
  }

  // 3) Interwoven 3D helical braid + proud chamfered brass ring clasp + tapered brush tip
  for (let y = 0; y <= 8; y += 1) {
    const isClasp = y === 3 || y === 4;
    const isTip = y <= 2;
    const czBraid = 24.4 + (y >= 5 ? (y - 5) * 0.12 : 0.0);

    // Subtle helical weave oscillation along Y so the braid reads as twisted 3D strands
    const phase = y * 1.15;
    const weaveX = Math.sin(phase) * 0.35;

    for (let z = 21; z <= 28; z += 1) {
      for (let x = 13; x <= 20; x += 1) {
        if (isClasp) {
          // Proud chamfered octagonal brass collar
          const adx = Math.abs(x - cx);
          const adz = Math.abs(z - czBraid);
          const octDist = Math.max(adx, adz, (adx + adz) * 0.74);
          const maxR = y === 4 ? 2.55 : 2.65;
          if (octDist > maxR) continue;
          const highlight = z >= 25.5 ? 20 : (z < 23.5 ? -15 : 5);
          const br = Math.max(0, Math.min(255, ((BRASS_BASE >>> 16) & 0xff) + highlight));
          const bg = Math.max(0, Math.min(255, ((BRASS_BASE >>> 8) & 0xff) + highlight));
          const bb = Math.max(0, Math.min(255, (BRASS_BASE & 0xff) + Math.round(highlight * 0.7)));
          g.set(x, y, z, (br << 16) | (bg << 8) | bb, 'brass');
        } else if (isTip) {
          // Brush tassel flares slightly below clasp (y=2) then tapers cleanly to a rounded tip (y=0)
          const tipRad = y === 2 ? 2.35 : (y === 1 ? 1.85 : 1.15);
          const d = Math.hypot(x - cx, z - czBraid);
          if (d > tipRad) continue;
          const col = shadeRibbonRgb(BASE_FUR, x, y, z, d > tipRad * 0.62 ? 'outer' : 'mid');
          g.set(x, y, z, col, 'fur');
        } else {
          // 3-lobe interwoven helical braid shaft (y=5..8)
          const ox = x - (cx + weaveX);
          const oz = z - czBraid;
          const angle = Math.atan2(oz, ox);
          const lobeMod = 1.0 + Math.cos(angle * 3.0 - phase * 1.4) * 0.16;
          const baseRad = 2.05 + (y - 5) * 0.16;
          const d = Math.hypot(ox, oz) / (baseRad * lobeMod);
          if (d > 1.0) continue;
          const col = shadeRibbonRgb(BASE_FUR, x, y, z, d > 0.66 ? 'outer' : 'mid');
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
