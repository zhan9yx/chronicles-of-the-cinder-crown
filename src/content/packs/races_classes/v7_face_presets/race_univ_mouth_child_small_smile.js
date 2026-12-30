/**
 * @file src/content/packs/races_classes/v7_face_presets/race_univ_mouth_child_small_smile.js
 * Wave V7-PRESET-02 Slice 5: Child Small Bright Smile (幼童乖巧小弯唇)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'race_univ_mouth_child_small_smile';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'mouth';
const MATERIAL_KEYS = Object.freeze(['skin_living']);
const ALLOWED_AGE_COHORTS = Object.freeze(['child']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);
const TRAITS = Object.freeze({ widthV: 3, curve: 'gentle_up', flushPlane: true });

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_races_classes_v7_face_presets',
  name: '幼童乖巧小弯唇',
  nameEn: 'Child Small Bright Smile',
  label: 'Child Small Bright Smile',
  labelZh: '幼童乖巧小弯唇',
  category: 'races_classes',
  subKind: SUB_KIND,
  targetStandard: 'teardown_v7_option3',
  headCanvasGrid: HEAD_CANVAS_GRID,
  headPitchMeters: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  traits: TRAITS,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['face']),
    tags: Object.freeze(['races_classes', SUB_KIND, 'v7_preset', 'teardown_v7_option3']),
  }),
});

function rgbBlend(hexA, hexB, t) {
  const k = Math.max(0, Math.min(1, t));
  const ar = (hexA >>> 16) & 0xff;
  const ag = (hexA >>> 8) & 0xff;
  const ab = hexA & 0xff;
  const br = (hexB >>> 16) & 0xff;
  const bg = (hexB >>> 8) & 0xff;
  const bb = hexB & 0xff;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const b = Math.round(ab + (bb - ab) * k);
  return (r << 16) | (g << 8) | b;
}

function shadeDelta(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >>> 16) & 0xff) + delta));
  const g = Math.max(0, Math.min(255, ((hex >>> 8) & 0xff) + Math.round(delta * 0.92)));
  const b = Math.max(0, Math.min(255, (hex & 0xff) + Math.round(delta * 0.85)));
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
        let mat = null;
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
                  mat = src.materialKeys[(v >>> 24) - 1] || 'skin_living';
                }
              }
            }
          }
        }
        if (mat) out.set(x, y, z, picked, mat);
      }
    }
  }
  return out;
}

function packToGrid() {
  const g = grid(34, 38, 34, VOXEL_SIZE);
  const cx = 16.5;
  const SKIN_BASE = 0xf0c9ab;
  const SKIN_WARM = 0xe6a892;
  const LIP_ROSE = 0xd67c72;
  const LIP_CORE = 0xba5c57;

  // Soft chubby child superellipse jaw (y=10..16, maxZ === 24, solid medial philtrum)
  for (let y = 10; y <= 16; y += 1) {
    const tY = (y - 10) / 6;
    const chinTaper = y <= 11 ? (12 - y) * 0.55 : 0;
    const rx = (6.15 - chinTaper) * (0.86 + 0.14 * Math.pow(tY, 0.72));
    const zBack = 19;
    for (let x = 10; x <= 23; x += 1) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      if (adx > rx + 0.25) continue;
      const latT = Math.max(0, (adx - 2.4) / Math.max(1, rx - 1.5));
      const chinDrop = y === 10 ? 0.55 : 0;
      const zFront = Math.max(zBack + 1, Math.round(24 - Math.pow(latT, 2.15) * 3.2 - chinDrop));
      for (let z = zBack; z <= zFront; z += 1) {
        let col = shadeDelta(SKIN_BASE, Math.round((tY - 0.35) * 14 - adx * 1.8 + (z - 21) * 2.2));
        // Rosy child cheek blush gradient near outer upper corners
        if (z >= zFront - 1 && y >= 14 && adx >= 2.6) {
          col = rgbBlend(col, SKIN_WARM, Math.min(0.55, (adx - 2.4) * 0.17));
        }
        // Soft philtrum shading above center lip (solid z=24 plane, zero punch-hole)
        if (z === zFront && y === 15 && adx <= 0.7) {
          col = rgbBlend(col, SKIN_WARM, 0.34);
        }
        // Sweet 3-wide upturned rosy smile flush on medial z=24
        if (z === 24 && adx <= 1.65) {
          if (y === 13 && adx <= 0.7) col = LIP_CORE;
          else if (y === 13 && adx <= 1.65) col = LIP_ROSE;
          else if (y === 14 && adx > 0.7 && adx <= 1.65) col = LIP_ROSE;
          else if (y === 12 && adx <= 0.75) col = rgbBlend(col, SKIN_WARM, 0.32);
        }
        g.set(x, y, z, col, 'skin_living');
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
    category: 'races_classes',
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
