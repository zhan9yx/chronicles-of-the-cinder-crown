/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_elder_silver_side_bun.js
 * Wave V7-PRESET-01 — Elder Soft Side Bun (teardown_v7_option3)
 *
 * Option-3 34x38x34 macro-ribbon halo at 0.0125m pitch.
 * Low airy silver chignon swept over one ear with silk tie & subtle temple wisps.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_elder_silver_side_bun';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const DISPLAY_NAME_ZH = '长者斜挽温婉髻';
const DISPLAY_NAME_EN = 'Elder Soft Side Bun';
const MATERIAL_KEYS = Object.freeze(['fur', 'silk']);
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

function moonlightSilver(x, y, z, layerOffset = 0) {
  const angle = Math.atan2(z - 16.0, x - 16.5) + Math.PI;
  const ribbonId = Math.floor(angle * 5.4);
  const lockMod = ((ribbonId % 4) - 1.5) * 7.2;
  const yNorm = Math.max(0, Math.min(1, (y - 10) / 22));
  const sheen = Math.sin(yNorm * Math.PI * 0.9) * 19;
  const groove = ribbonId % 2 === 0 ? 4 : -4;
  const depth = layerOffset * 8;
  return rgb(
    158 + lockMod + sheen + groove + depth,
    162 + lockMod + sheen + groove + depth,
    174 + lockMod + sheen + groove + depth,
  );
}

function silkRibbonShade(y, z) {
  const sheen = Math.sin((y + z) * 0.6) * 15;
  return rgb(98 + sheen * 0.7, 74 + sheen * 0.5, 134 + sheen);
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
              const w = mk === 'silk' ? 3 : 1;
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

  // Softly parted asymmetrical silver crown shell
  for (let y = 11; y <= 31; y += 1) {
    for (let z = 6; z <= 25; z += 1) {
      for (let x = 5; x <= 28; x += 1) {
        if (inSkullCavity(x, y, z) || inOpenFace(x, y, z)) continue;
        if (underHat && y > 30) continue;

        const dx = (x - cx) / 10.7;
        const dy = (y - 21.6) / 9.9;
        const dz = (z - cz) / 9.6;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 1.05) continue;
        if (z >= 23 && y < 24 && Math.abs(x - cx) < 5.2) continue;
        if (y < 14 && z > 15) continue;

        // Subtle side part on upper-right brow
        if (y >= 29 && Math.abs(x - 19.5) < 0.7 && z > 13) continue;

        const isBack = z <= 11;
        const isSide = Math.abs(x - cx) >= 8.0;
        const isTop = y >= 27;
        const isFrontWisp = z >= 18 && z <= 23 && y >= 15 && y <= 24 && (x <= 11 || x >= 22);
        if (isBack || isSide || isTop || isFrontWisp) {
          g.set(x, y, z, moonlightSilver(x, y, z, d2 > 0.85 ? 0.9 : -0.3), 'fur');
        }
      }
    }
  }

  // Asymmetric low side chignon/bun nestled over the -X ear/lower nape
  const bx0 = 5.4;
  const by0 = 15.8;
  const bz0 = 11.2;
  for (let y = 10; y <= 21; y += 1) {
    for (let z = 6; z <= 16; z += 1) {
      for (let x = 1; x <= 10; x += 1) {
        if (inSkullCavity(x, y, z)) continue;
        const dx = (x - bx0) / 4.2;
        const dy = (y - by0) / 4.9;
        const dz = (z - bz0) / 4.6;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 <= 1.04) {
          // Silk tie ribbon wrapping around the collar between head shell and side bun
          if (x >= 7 && x <= 8 && Math.abs(y - by0) <= 3.6 && z >= 8 && z <= 14) {
            g.set(x, y, z, silkRibbonShade(y, z), 'silk');
          } else {
            g.set(x, y, z, moonlightSilver(x, y, z, d2 > 0.75 ? 1.0 : -0.35), 'fur');
          }
        }
      }
    }
  }

  // Short trailing silk ribbon tail hanging cleanly below the side bun tie
  for (let y = 8; y <= 13; y += 1) {
    g.set(7, y, 10, silkRibbonShade(y, 10), 'silk');
    g.set(8, y, 9, silkRibbonShade(y, 9), 'silk');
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
