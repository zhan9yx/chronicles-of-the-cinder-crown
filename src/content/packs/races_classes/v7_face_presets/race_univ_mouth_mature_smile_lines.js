/**
 * @file src/content/packs/races_classes/v7_face_presets/race_univ_mouth_mature_smile_lines.js
 * Wave V7-PRESET-02 Slice 5: Mature Lined Warm Smile (中年带纹爽笑唇)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'race_univ_mouth_mature_smile_lines';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'mouth';
const MATERIAL_KEYS = Object.freeze(['skin_living']);
const ALLOWED_AGE_COHORTS = Object.freeze(['middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);
const TRAITS = Object.freeze({ widthV: 4, curve: 'gentle_up', cornerCreaseTone: true, flushPlane: true });

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_races_classes_v7_face_presets',
  name: '中年带纹爽笑唇',
  nameEn: 'Mature Lined Warm Smile',
  label: 'Mature Lined Warm Smile',
  labelZh: '中年带纹爽笑唇',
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
  return (Math.round(ar + (br - ar) * k) << 16)
    | (Math.round(ag + (bg - ag) * k) << 8)
    | Math.round(ab + (bb - ab) * k);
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
  const SKIN_BASE = 0xe1b291;
  const CREASE_TONE = 0xb58268;
  const LIP_WARM = 0xc57063;
  const LIP_DEEP = 0xa95a50;

  // Broader mature jaw superellipse arc with nasolabial smile-line creases (y=9..17, maxZ === 24)
  for (let y = 9; y <= 17; y += 1) {
    const tY = (y - 9) / 8;
    const chinTaper = y <= 10 ? (11 - y) * 0.7 : 0;
    const rx = (7.1 - chinTaper) * (0.88 + 0.12 * Math.sin(tY * Math.PI * 0.65));
    const zBack = 18;
    for (let x = 8; x <= 25; x += 1) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      if (adx > rx + 0.25) continue;
      const latT = Math.max(0, (adx - 2.1) / Math.max(1, rx - 1.8));
      const chinDrop = y <= 9 ? 0.5 : 0;
      const zFront = Math.max(zBack + 1, Math.round(24 - Math.pow(latT, 2.7) * 3.4 - chinDrop));
      for (let z = zBack; z <= zFront; z += 1) {
        let col = shadeDelta(SKIN_BASE, Math.round((tY - 0.35) * 14 - adx * 1.5 + (z - 21) * 2.2));
        // Nasolabial smile-line creases flanking the upturned mouth corners
        if (z === zFront && y >= 13 && y <= 16 && Math.abs(adx - (2.4 + (y - 13) * 0.45)) < 0.68) {
          col = rgbBlend(col, CREASE_TONE, 0.56);
        }
        // Soft philtrum shading above lip
        if (z === zFront && y === 15 && adx <= 0.7) {
          col = rgbBlend(col, CREASE_TONE, 0.24);
        }
        // Subtle broad chin crest highlight flush on z=24
        if (z === zFront && y === 10 && adx <= 1.6) {
          col = shadeDelta(col, 6);
        }
        // Warm 4-wide upturned smile flush on medial z=24
        if (z === 24 && adx <= 2.3) {
          if (y === 13 && adx <= 1.5) col = LIP_DEEP;
          else if (y === 13 && adx <= 2.3) col = LIP_WARM;
          else if (y === 14 && adx > 1.1 && adx <= 2.3) col = LIP_WARM;
          else if (y === 12 && adx <= 1.2) col = rgbBlend(col, CREASE_TONE, 0.36);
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
