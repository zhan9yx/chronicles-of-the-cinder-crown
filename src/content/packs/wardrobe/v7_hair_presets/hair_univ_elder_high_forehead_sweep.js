/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_elder_high_forehead_sweep.js
 * Wave V7-PRESET-01 — Elder High-Brow Sweep (teardown_v7_option3)
 *
 * Option-3 34x38x34 macro-ribbon halo at 0.0125m pitch.
 * Dignified receding hairline with fuller feathered silver temple wings.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_elder_high_forehead_sweep';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const DISPLAY_NAME_ZH = '长者高额后梳银发';
const DISPLAY_NAME_EN = 'Elder High-Brow Sweep';
const MATERIAL_KEYS = Object.freeze(['fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male']);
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

function silverShade(x, y, z, layerOffset = 0) {
  const angle = Math.atan2(z - 16.0, x - 16.5) + Math.PI;
  const ribbonId = Math.floor(angle * 5.2);
  const lockMod = ((ribbonId % 5) - 2.0) * 7.5;
  const yNorm = Math.max(0, Math.min(1, (y - 10) / 22));
  const crownSheen = Math.sin(yNorm * Math.PI * 0.9) * 20;
  const groove = ribbonId % 2 === 0 ? 5 : -5;
  const depth = layerOffset * 9;
  return rgb(
    148 + lockMod + crownSheen + groove + depth,
    152 + lockMod + crownSheen + groove + depth,
    160 + lockMod + crownSheen + groove + depth,
  );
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
  const cz = 15.8;

  for (let y = 10; y <= 32; y += 1) {
    for (let z = 5; z <= 24; z += 1) {
      for (let x = 5; x <= 28; x += 1) {
        if (inSkullCavity(x, y, z) || inOpenFace(x, y, z)) continue;
        if (underHat && y > 30) continue;

        const wingFlare = y >= 18 && y <= 26 && z <= 19 ? 1.15 : 1.0;
        const dx = (x - cx) / (10.6 * wingFlare);
        const dy = (y - 21.5) / 10.6;
        const dz = (z - cz) / 9.8;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 1.05) continue;

        // Dignified receding high forehead M-curve
        const ax = Math.abs(x - cx);
        const frontRecedeZ = ax < 3.5 ? 19.5 : 21.8 - Math.max(0, 6.2 - ax) * 0.45;
        if (z > frontRecedeZ && y < 27) continue;
        if (z >= 22 && y < 28) continue;

        // Keep chin/lower jaw open
        if (y < 14 && z > 15) continue;

        const isBack = z <= 11;
        const isSide = ax >= 7.8;
        const isTop = y >= 27;
        if (isBack || isSide || isTop) {
          g.set(x, y, z, silverShade(x, y, z, d2 > 0.85 ? 1.0 : -0.3), 'fur');
        }
      }
    }
  }

  // Swept-back layered feathered silver temple wings hugging skull contour
  for (const side of [-1, 1]) {
    for (let y = 16; y <= 26; y += 1) {
      const tY = (y - 16) / 10;
      const flare = Math.sin(tY * Math.PI) * 1.9;
      for (let z = 10; z <= 19; z += 1) {
        const backCurve = (19 - z) * 0.14;
        const wx = Math.round(cx + side * (10.0 + flare - backCurve));
        const featherGap = (y <= 17 && z >= 18) || (y === 26 && z >= 17);
        if (featherGap) continue;
        if (wx >= 2 && wx < 32) {
          g.set(wx, y, z, silverShade(wx, y, z, 1.0 - (z - 10) * 0.05), 'fur');
          g.set(wx - side, y, z, silverShade(wx - side, y, z, 0.25), 'fur');
        }
      }
    }
  }

  // Curved inward-hugging tapered rear nape locks flowing from occiput
  for (let y = 9; y <= 17; y += 1) {
    const tN = (17 - y) / 8; // 0 = occiput, 1 = nape tip
    const hw = 7.4 - tN * 2.2;
    const zCurve = 8.4 + tN * 1.6;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
      const lockWave = Math.sin((x - cx) * 1.15) * 0.65;
      if (y < 11 + Math.abs(Math.sin((x - cx) * 0.8)) * 1.4) continue;
      const zMid = Math.round(zCurve + Math.pow((x - cx) / 8.5, 2) * 1.6 + lockWave * 0.4);
      for (let z = zMid - 1; z <= zMid + 1; z += 1) {
        if (z < 5 || z >= 32 || inSkullCavity(x, y, z)) continue;
        g.set(x, y, z, silverShade(x, y, z, (z === zMid - 1 ? 0.65 : -0.25)), 'fur');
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
