/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_elder_cropped_salt_pepper.js
 * Wave V7-PRESET-01 — Elder Cropped Silver Cut (teardown_v7_option3)
 *
 * Option-3 34x38x34 macro-ribbon halo at 0.0125m pitch.
 * Slightly receding tidy short crop with crisp temple volume & salt-and-pepper vertical ribbons.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_elder_cropped_salt_pepper';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const DISPLAY_NAME_ZH = '长者干练霜短发';
const DISPLAY_NAME_EN = 'Elder Cropped Silver Cut';
const MATERIAL_KEYS = Object.freeze(['fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['hair', SUB_KIND, 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze(['hair']),
  }),
});

export const presetMeta = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_hair_presets',
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  label: DISPLAY_NAME_EN,
  labelZh: DISPLAY_NAME_ZH,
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

function rgb(r, g, b) {
  const rr = Math.max(0, Math.min(255, Math.round(r)));
  const gg = Math.max(0, Math.min(255, Math.round(g)));
  const bb = Math.max(0, Math.min(255, Math.round(b)));
  return (rr << 16) | (gg << 8) | bb;
}

function saltPepperShade(x, y, z, layerOffset = 0) {
  // Smooth continuous pewter/silver/charcoal gradient falloff (no binary zebra stripes)
  const angle = Math.atan2(z - 16.0, x - 16.5) + Math.PI;
  const strandWave = Math.sin(angle * 7.0) * 18 + Math.sin(angle * 13.0 + 0.7) * 8;
  const yNorm = Math.max(0, Math.min(1, (y - 12) / 19));
  const templeFrost = Math.max(0, Math.abs(x - 16.5) - 6.5) * 9;
  const sheen = Math.sin(yNorm * Math.PI * 0.9) * 18 + templeFrost;
  const depth = layerOffset * 7;
  const base = 122 + strandWave + sheen + depth;
  return rgb(base, base + 3, base + 8);
}

function inSkullCavity(x, y, z) {
  return x >= 11 && x <= 22 && y >= 12 && y <= 27 && z >= 10 && z <= 22;
}

function inOpenFace(x, y, z) {
  return x >= 12 && x <= 21 && y >= 10 && y <= 20 && z >= 23;
}

function downsample2x(src) {
  const dx = Math.ceil(src.dimX / 2);
  const dy = Math.ceil(src.dimY / 2);
  const dz = Math.ceil(src.dimZ / 2);
  const out = grid(dx, dy, dz, src.voxelSizeMeters * 2);
  for (let y = 0; y < dy; y += 1) {
    for (let z = 0; z < dz; z += 1) {
      for (let x = 0; x < dx; x += 1) {
        let best = 0;
        let bestMat = null;
        for (let oy = 0; oy < 2; oy += 1) {
          for (let oz = 0; oz < 2; oz += 1) {
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              const sy = y * 2 + oy;
              const sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (!v) continue;
              best = v & 0xffffff;
              bestMat = src.materialKeys[(v >>> 24) - 1];
              break;
            }
            if (bestMat) break;
          }
          if (bestMat) break;
        }
        if (bestMat) out.set(x, y, z, best, bestMat);
      }
    }
  }
  return out;
}

function buildGrid(opts = {}) {
  const underHat = opts.underHat === true;
  const g = grid(34, 38, 34, VOXEL_SIZE);
  const cx = 16.5;
  const cz = 16.0;
  const yMax = underHat ? 30 : 32;

  for (let y = 14; y <= yMax; y += 1) {
    const crownT = y > 26 ? (y - 26) / Math.max(1, yMax - 26) : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.10, 1 - crownT * crownT * 0.88)) : 1.0;
    const napeScale = y < 19 ? (0.82 + ((y - 14) / 5) * 0.18) : 1.0;
    const rxOut = 10.3 * napeScale * crownCap;
    const rzOut = 10.0 * napeScale * crownCap;
    for (let z = 5; z <= 24; z += 1) {
      for (let x = 5; x <= 28; x += 1) {
        if (inSkullCavity(x, y, z) || inOpenFace(x, y, z)) continue;
        const ax = Math.abs(x - cx);
        // Cleanly tapered short nape & open ear arch
        if (y < 18 && z > 11 + (y - 14) * 0.8) continue;
        if (y >= 16 && y <= 19 && z >= 13 && z <= 17 && ax >= 8.2) continue;
        // Dignified slightly receding M-shaped mature hairline at front
        if (z >= 21 && y < 26 && ax < 5.6 - (y - 21) * 0.45) continue;

        const dOut = Math.hypot(ax / rxOut, (z - cz) / rzOut);
        const dIn = Math.hypot(ax / 7.3, (z - cz) / 7.4);
        if (dOut <= 1.0 && (dIn >= 0.94 || y >= 28)) {
          g.set(x, y, z, saltPepperShade(x, y, z, dOut > 0.86 ? 1.0 : -0.3), 'fur');
        }
      }
    }
  }

  // Softly tapered swept-up silver-pepper front crest
  if (!underHat) {
    for (let x = 12; x <= 21; x += 1) {
      const dist = Math.abs(x - cx);
      const latT = dist / 4.8;
      if (latT > 1.0) continue;
      const crestH = Math.round(32 - latT * latT * 2.4);
      for (let y = 27; y <= crestH; y += 1) {
        const zFront = y >= 31 ? 20 : 21;
        for (let z = 18; z <= zFront; z += 1) {
          if (inSkullCavity(x, y, z)) continue;
          g.set(x, y, z, saltPepperShade(x, y, z, 0.95 - latT * 0.4), 'fur');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const lodLevel = opts.lodLevel ?? opts.lod ?? 0;
  const g0 = buildGrid(opts);
  const targetGrid = lodLevel >= 1 ? downsample2x(g0) : g0;
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(
    opts.id || ITEM_ID,
    targetGrid,
    { ...opts, lodLevel: 0, lod: 0 },
    {
      category: 'hair',
      subKind: SUB_KIND,
      targetStandard: 'teardown_v7_option3',
      voxelSizeMeters: targetGrid.voxelSizeMeters,
      materialKeys: MATERIAL_KEYS,
    },
  );
}

export function build(idOrOpts, maybeOpts, maybeCtx) {
  if (typeof idOrOpts === 'string') {
    return buildVisual({ ...maybeCtx, ...maybeOpts, id: idOrOpts });
  }
  return buildVisual(idOrOpts || {});
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const entry = Object.freeze({
  ...presetMeta,
  atomicSpec,
  presetMeta,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
