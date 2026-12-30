/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_elder_tied_scholar_knot.js
 * Wave V7-PRESET-01 — Elder Scholar Wrapped Knot (teardown_v7_option3)
 *
 * Option-3 34x38x34 macro-ribbon halo at 0.0125m pitch.
 * Neat silver knot bound in woven dark linen ribbon.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_elder_tied_scholar_knot';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const DISPLAY_NAME_ZH = '老学士布巾发髻';
const DISPLAY_NAME_EN = 'Elder Scholar Wrapped Knot';
const MATERIAL_KEYS = Object.freeze(['fur', 'fabric']);
const ALLOWED_AGE_COHORTS = Object.freeze(['elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'unisex']);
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

function scholarSilver(x, y, z, layerOffset = 0) {
  const angle = Math.atan2(z - 16.0, x - 16.5) + Math.PI;
  const ribbonId = Math.floor(angle * 5.8);
  const lockMod = ((ribbonId % 4) - 1.5) * 7.0;
  const yNorm = Math.max(0, Math.min(1, (y - 11) / 25));
  const sheen = Math.sin(yNorm * Math.PI * 0.9) * 18;
  const groove = ribbonId % 2 === 0 ? 4 : -4;
  const depth = layerOffset * 8;
  return rgb(
    144 + lockMod + sheen + groove + depth,
    148 + lockMod + sheen + groove + depth,
    156 + lockMod + sheen + groove + depth,
  );
}

function linenShade(x, y, z) {
  const weave = ((x + y + z) % 2 === 0) ? 5 : -5;
  return rgb(50 + weave, 58 + weave, 72 + weave);
}

function inSkullCavity(x, y, z) {
  const dx = (x - 16.5) / 5.7;
  const dy = (y - 19.5) / 7.5;
  const dz = (z - 16.0) / 6.1;
  return dx * dx + dy * dy + dz * dz < 1.0;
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
              const w = mk === 'fabric' ? 3 : 1;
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

  // Tidy combed-back elder scholar scalp shell (continuous watertight ellipsoidal shell)
  for (let y = 12; y <= 31; y += 1) {
    for (let z = 5; z <= 24; z += 1) {
      for (let x = 5; x <= 28; x += 1) {
        if (inSkullCavity(x, y, z) || inOpenFace(x, y, z)) continue;
        if (underHat && y > 30) continue;

        const dx = (x - cx) / 9.8;
        const dy = (y - 21.6) / 9.8;
        const dz = (z - cz) / 9.8;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 1.05) continue;
        if (z >= 22 && y < 25 && Math.abs(x - cx) < 5.6) continue;
        if (y < 15 && z > 15) continue;

        g.set(x, y, z, scholarSilver(x, y, z, d2 > 0.85 ? 0.9 : -0.3), 'fur');
      }
    }
  }

  // Ovoid scholar top-knot bun with recessed 'fabric' wrap band
  const topY = underHat ? 32 : 36;
  const baseY = 29;
  for (let y = baseY; y <= topY; y += 1) {
    const t = (y - baseY) / Math.max(1, topY - baseY);
    const isBand = y >= baseY && y <= baseY + 1;
    const rad = isBand ? 3.2 : (2.6 + Math.sin(t * Math.PI) * 1.25);
    for (let z = 11; z <= 20; z += 1) {
      for (let x = 12; x <= 21; x += 1) {
        const kx = (x - cx) / rad;
        const kz = (z - 15.2) / (rad * 0.95);
        if (kx * kx + kz * kz <= 1.0) {
          if (isBand) {
            g.set(x, y, z, linenShade(x, y, z), 'fabric');
          } else {
            g.set(x, y, z, scholarSilver(x, y, z, kx * kx + kz * kz > 0.65 ? 1.1 : -0.2), 'fur');
          }
        }
      }
    }
  }

  // Woven linen ribbon tails routed +1v proud along outer rear shell
  for (let i = 0; i <= 9; i += 1) {
    const ty = baseY - i;
    if (ty < 18) break;
    for (const side of [-1, 1]) {
      const rx = Math.round(cx + side * (2.0 + i * 0.22));
      let surfaceZ = -1;
      for (let z = 4; z <= 14; z += 1) {
        if (g.get(rx, ty, z)) {
          surfaceZ = z;
          break;
        }
      }
      const pz = surfaceZ > 0 ? Math.max(2, surfaceZ - 1) : Math.max(3, Math.round(10.5 - i * 0.65));
      g.set(rx, ty, pz, linenShade(rx, ty, pz), 'fabric');
      if (surfaceZ > 0) g.set(rx, ty, surfaceZ, linenShade(rx, ty, surfaceZ), 'fabric');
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
