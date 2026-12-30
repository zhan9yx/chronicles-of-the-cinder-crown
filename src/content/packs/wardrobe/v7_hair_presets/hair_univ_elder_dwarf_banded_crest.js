/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_elder_dwarf_banded_crest.js
 * Wave V7-PRESET-01 — Elder Artisan Banded Braid (teardown_v7_option3)
 *
 * Option-3 34x38x34 macro-ribbon halo at 0.0125m pitch.
 * Swept-back mature mane separated into twin brass-cuffed rear braids.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_elder_dwarf_banded_crest';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const DISPLAY_NAME_ZH = '老匠人箍环编髻';
const DISPLAY_NAME_EN = 'Elder Artisan Banded Braid';
const MATERIAL_KEYS = Object.freeze(['fur', 'brass']);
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

function pewterMane(x, y, z, layerOffset = 0) {
  const angle = Math.atan2(z - 16.0, x - 16.5) + Math.PI;
  const ribbonId = Math.floor(angle * 5.2);
  const lockMod = ((ribbonId % 4) - 1.5) * 9.0;
  const yNorm = Math.max(0, Math.min(1, (y - 3) / 31));
  const sheen = Math.sin(yNorm * Math.PI * 0.9) * 20;
  const groove = ribbonId % 2 === 0 ? 5 : -5;
  const depth = layerOffset * 9;
  return rgb(
    124 + lockMod + sheen + groove + depth,
    128 + lockMod + sheen + groove + depth,
    136 + lockMod + sheen + groove + depth,
  );
}

function brassBandShade(x, y) {
  const s = Math.sin((x + y) * 0.65) * 16;
  return rgb(210 + s, 168 + s * 0.8, 66 + s * 0.45);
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
              const w = mk === 'brass' ? 3 : 1;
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

  // Broad sturdy artisan halo shell
  for (let y = 11; y <= 32; y += 1) {
    for (let z = 5; z <= 25; z += 1) {
      for (let x = 4; x <= 29; x += 1) {
        if (inSkullCavity(x, y, z) || inOpenFace(x, y, z)) continue;
        if (underHat && y > 30) continue;

        const dx = (x - cx) / 11.2;
        const dy = (y - 22.0) / 10.2;
        const dz = (z - cz) / 9.9;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 1.05) continue;
        if (z >= 23 && y < 25 && Math.abs(x - cx) < 5.5) continue;
        if (y < 14 && z > 15) continue;

        const isBack = z <= 11;
        const isSide = Math.abs(x - cx) >= 7.8;
        const isTop = y >= 27;
        if (isBack || isSide || isTop) {
          g.set(x, y, z, pewterMane(x, y, z, d2 > 0.85 ? 1.0 : -0.35), 'fur');
        }
      }
    }
  }

  // Elevated swept-back rounded artisan crest ridge tapering front-to-back
  if (!underHat) {
    for (let z = 8; z <= 22; z += 1) {
      const zNorm = (z - 15) / 7;
      const crestArc = Math.sqrt(Math.max(0.05, 1 - zNorm * zNorm * 0.85)) * 2.4;
      const topY = Math.round(30.8 + crestArc);
      const halfW = zNorm * zNorm > 0.6 ? 1.5 : 2.3;
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
        const edgeRound = Math.abs(x - cx) > halfW - 0.6 ? -1 : 0;
        g.set(x, topY + edgeRound, z, pewterMane(x, topY + edgeRound, z, 1.1), 'fur');
        g.set(x, topY - 1, z, pewterMane(x, topY - 1, z, 0.3), 'fur');
      }
    }
  }

  // Twin rounded, cross-woven, tapering 3D rear braids with +1v chamfered brass cuff rings
  for (const bxCenter of [11.5, 21.5]) {
    for (let y = 2; y <= 21; y += 1) {
      const zCenter = 6.2 + (y > 14 ? (y - 14) * 0.28 : 0);
      const isBrassCuff = y === 6 || y === 7 || y === 13 || y === 14;
      // Taper cleanly toward tip below y=5
      const rBase = y <= 2 ? 0.65 : y <= 4 ? 1.15 : 1.55;
      const rOuter = isBrassCuff ? 2.05 : rBase;
      for (let x = Math.floor(bxCenter - 2.2); x <= Math.ceil(bxCenter + 2.2); x += 1) {
        for (let z = Math.floor(zCenter - 2.2); z <= Math.ceil(zCenter + 2.2); z += 1) {
          if (inSkullCavity(x, y, z)) continue;
          const dx = x - bxCenter;
          const dz = z - zCenter;
          const d = Math.hypot(dx, dz);
          if (d > rOuter) continue;
          // Chamfer outer corners on proud brass rings
          if (isBrassCuff && Math.abs(dx) > 1.45 && Math.abs(dz) > 1.45) continue;
          if (isBrassCuff) {
            g.set(x, y, z, brassBandShade(x, y), 'brass');
          } else {
            // Alternating diagonal cross-weave shading twist
            const twist = Math.sin(y * 1.4 + Math.atan2(dz, dx) * 2.0) * 0.85;
            g.set(x, y, z, pewterMane(x, y, z, twist), 'fur');
          }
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
