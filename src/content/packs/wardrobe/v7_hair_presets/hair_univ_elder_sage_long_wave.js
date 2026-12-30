/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_elder_sage_long_wave.js
 * Wave V7-PRESET-01 — Elder Sage Long Wave (teardown_v7_option3)
 *
 * Option-3 34x38x34 macro-ribbon halo at 0.0125m pitch.
 * Swept-back dignified long silver-white mane resting cleanly across shoulders.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_elder_sage_long_wave';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const DISPLAY_NAME_ZH = '贤者垂肩银波发';
const DISPLAY_NAME_EN = 'Elder Sage Long Wave';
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

function sageWhiteShade(x, y, z, layerOffset = 0) {
  const angle = Math.atan2(z - 16.0, x - 16.5) + Math.PI;
  const ribbonId = Math.floor(angle * 5.0);
  const lockMod = ((ribbonId % 5) - 2.0) * 7.2;
  const yNorm = Math.max(0, Math.min(1, y / 32));
  const waveSheen = Math.sin(yNorm * Math.PI * 2.2) * 14 + yNorm * 14;
  const groove = ribbonId % 2 === 0 ? 4 : -4;
  const depth = layerOffset * 8;
  return rgb(
    172 + lockMod + waveSheen + groove + depth,
    176 + lockMod + waveSheen + groove + depth,
    186 + lockMod + waveSheen + groove + depth,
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
  const cz = 16.0;

  // Smoothly domed swept-back crown shell blending continuously down the nape
  for (let y = 12; y <= 33; y += 1) {
    for (let z = 4; z <= 25; z += 1) {
      for (let x = 4; x <= 29; x += 1) {
        if (inSkullCavity(x, y, z) || inOpenFace(x, y, z)) continue;
        if (underHat && y > 30) continue;

        const dx = (x - cx) / 10.6;
        const dy = (y - 22.0) / 11.2;
        const dz = (z - cz) / 10.2;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 1.0) continue;
        if (z >= 22 && y < 25 && Math.abs(x - cx) < 5.4) continue;
        if (y < 15 && z > 16) continue;

        const isBack = z <= 12;
        const isSide = Math.abs(x - cx) >= 7.6;
        const isTop = y >= 26;
        if (isBack || isSide || isTop) {
          g.set(x, y, z, sageWhiteShade(x, y, z, d2 > 0.82 ? 1.0 : -0.35), 'fur');
        }
      }
    }
  }

  // Curved tapering S-wave rear locks (y=2..21) blending seamlessly into back shell
  for (let y = 2; y <= 21; y += 1) {
    const t = (21 - y) / 19; // 0 = upper crown blend, 1 = tapered hem tips
    const halfW = 8.4 + Math.sin(t * Math.PI * 0.72) * 1.3 - Math.pow(t, 2.2) * 2.2;
    const sWave = Math.sin(t * Math.PI * 1.6) * 1.2;
    const neckBlendZ = 6.2 - Math.sin(t * Math.PI * 0.6) * 1.1;
    for (let x = Math.max(4, Math.floor(cx - halfW)); x <= Math.min(29, Math.ceil(cx + halfW)); x += 1) {
      const nx = (x - cx) / Math.max(1, halfW);
      if (Math.abs(nx) > 1.0) continue;
      // Scalloped soft tapering bottom tips
      const lockTip = Math.round((Math.sin((x - cx) * 0.85) * 0.5 + 0.5) * 3.0);
      if (y < 2 + lockTip) continue;
      const lockWave = Math.cos((x - cx) * 0.75) * 0.7;
      const zCenter = neckBlendZ + sWave + lockWave + nx * nx * 2.4;
      const zThick = 1.65 - t * 0.45;
      for (let z = Math.max(2, Math.floor(zCenter - zThick)); z <= Math.min(12, Math.ceil(zCenter + zThick)); z += 1) {
        if (inSkullCavity(x, y, z)) continue;
        const layer = z <= zCenter ? 1.0 : -0.35;
        g.set(x, y, z, sageWhiteShade(x, y, z, layer), 'fur');
      }
    }
  }

  // Draped shoulder-front framing waves curving smoothly from temples (y=6..18)
  for (const side of [-1, 1]) {
    for (let y = 6; y <= 18; y += 1) {
      const t = (18 - y) / 12;
      const flare = Math.sin(t * Math.PI * 0.85) * 0.85;
      const wx = Math.round(cx + side * (9.8 + flare - Math.pow(t, 2.0) * 0.9));
      const wz = Math.round(9.5 + t * 2.4);
      const rad = y <= 8 ? 0 : 1;
      for (let dx = -rad; dx <= rad; dx += 1) {
        for (let dz = -rad; dz <= rad; dz += 1) {
          const xx = wx + dx;
          const zz = wz + dz;
          if (xx >= 2 && xx < 32 && !inSkullCavity(xx, y, zz)) {
            g.set(xx, y, zz, sageWhiteShade(xx, y, zz, dx * side > 0 ? 0.9 : -0.2), 'fur');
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
