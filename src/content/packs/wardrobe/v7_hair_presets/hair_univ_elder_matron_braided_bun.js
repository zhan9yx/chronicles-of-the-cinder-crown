/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_elder_matron_braided_bun.js
 * Wave V7-PRESET-01 — Elder Matron Braided Bun (teardown_v7_option3)
 *
 * Option-3 34x38x34 macro-ribbon halo at 0.0125m pitch.
 * Classic wrapped braided bun resting at lower crown with carved wooden comb.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_elder_matron_braided_bun';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const DISPLAY_NAME_ZH = '祖母盘辫银发髻';
const DISPLAY_NAME_EN = 'Elder Matron Braided Bun';
const MATERIAL_KEYS = Object.freeze(['fur', 'timber']);
const ALLOWED_AGE_COHORTS = Object.freeze(['middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['female']);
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

function pearlSilver(x, y, z, layerOffset = 0) {
  const angle = Math.atan2(z - 16.0, x - 16.5) + Math.PI;
  const ribbonId = Math.floor(angle * 5.6);
  const lockMod = ((ribbonId % 4) - 1.5) * 7.0;
  const yNorm = Math.max(0, Math.min(1, (y - 12) / 20));
  const sheen = Math.sin(yNorm * Math.PI * 0.92) * 18;
  const groove = ribbonId % 2 === 0 ? 4 : -4;
  const depth = layerOffset * 8;
  return rgb(
    162 + lockMod + sheen + groove + depth,
    165 + lockMod + sheen + groove + depth,
    174 + lockMod + sheen + groove + depth,
  );
}

function combWoodShade(x, y) {
  const grain = Math.sin((x + y * 0.6) * 0.7) * 16;
  return rgb(124 + grain, 74 + grain * 0.65, 42 + grain * 0.45);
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
        let bestWeight = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          for (let oz = 0; oz < 2; oz += 1) {
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              const sy = y * 2 + oy;
              const sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1];
              const w = mk === 'timber' ? 3 : 1;
              if (w > bestWeight) {
                bestWeight = w;
                best = v & 0xffffff;
                bestMat = mk;
              }
            }
          }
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

  // Swept-up matronly silver crown halo
  for (let y = 12; y <= 31; y += 1) {
    for (let z = 6; z <= 25; z += 1) {
      for (let x = 5; x <= 28; x += 1) {
        if (inSkullCavity(x, y, z) || inOpenFace(x, y, z)) continue;
        if (underHat && y > 30) continue;

        const dx = (x - cx) / 10.8;
        const dy = (y - 22.0) / 9.8;
        const dz = (z - cz) / 9.7;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 1.05) continue;
        if (z >= 23 && y < 24 && Math.abs(x - cx) < 5.5) continue;
        if (y < 15 && z > 15) continue;

        const isBack = z <= 11;
        const isSide = Math.abs(x - cx) >= 8.0;
        const isTop = y >= 27;
        if (isBack || isSide || isTop) {
          g.set(x, y, z, pearlSilver(x, y, z, d2 > 0.85 ? 0.9 : -0.3), 'fur');
        }
      }
    }
  }

  // Wrapped braided bun resting cleanly at lower crown/occiput (y=16..27, z=1..9)
  const bcy = 21.5;
  const bcz = 5.2;
  for (let y = 15; y <= 28; y += 1) {
    for (let z = 1; z <= 10; z += 1) {
      for (let x = 10; x <= 23; x += 1) {
        const bx = (x - cx) / 6.0;
        const by = (y - bcy) / 5.8;
        const bz = (z - bcz) / 4.2;
        const bd = bx * bx + by * by + bz * bz;
        if (bd <= 1.04) {
          // Concentric braided wrap ridges around bun
          const ring = Math.sin(Math.sqrt(bx * bx + by * by) * 6.5) > 0 ? 1.0 : -0.5;
          g.set(x, y, z, pearlSilver(x, y, z, ring), 'fur');
        }
      }
    }
  }

  // Carved tortoiseshell wooden comb curving across upper rim of bun
  for (let x = 11; x <= 22; x += 1) {
    const arc = Math.round(Math.cos(((x - cx) / 6.0) * (Math.PI * 0.45)) * 2.5);
    const cy = 26 + arc;
    g.set(x, cy, 6, combWoodShade(x, cy), 'timber');
    g.set(x, cy + 1, 6, combWoodShade(x, cy + 1), 'timber');
    g.set(x, cy, 7, combWoodShade(x, cy), 'timber');
    if (x >= 13 && x <= 20) {
      g.set(x, cy + 1, 7, combWoodShade(x + 1, cy + 1), 'timber');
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
