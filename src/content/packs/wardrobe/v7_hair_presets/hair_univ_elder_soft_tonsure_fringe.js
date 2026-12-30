/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_elder_soft_tonsure_fringe.js
 * Wave V7-PRESET-01 — Elder Thinning Ring Fringe (teardown_v7_option3)
 *
 * Option-3 34x38x34 macro-ribbon halo at 0.0125m pitch.
 * Open crown ringed continuously with soft layered side/nape tufts.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_elder_soft_tonsure_fringe';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const DISPLAY_NAME_ZH = '长者疏顶柔环发';
const DISPLAY_NAME_EN = 'Elder Thinning Ring Fringe';
const MATERIAL_KEYS = Object.freeze(['fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['elder']);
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

function softAshShade(x, y, z, layerOffset = 0) {
  const angle = Math.atan2(z - 16.0, x - 16.5) + Math.PI;
  const ribbonId = Math.floor(angle * 5.8);
  const lockMod = ((ribbonId % 4) - 1.5) * 7.5;
  const yNorm = Math.max(0, Math.min(1, (y - 10) / 16));
  const sheen = Math.sin(yNorm * Math.PI) * 18;
  const groove = ribbonId % 2 === 0 ? 5 : -5;
  const depth = layerOffset * 8;
  return rgb(
    154 + lockMod + sheen + groove + depth,
    156 + lockMod + sheen + groove + depth,
    162 + lockMod + sheen + groove + depth,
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

function buildGrid() {
  const g = grid(34, 38, 34, VOXEL_SIZE);
  const cx = 16.5;
  const cz = 15.8;

  // Smooth sloped open-crown tonsure fringe (zero flat z=19 cutoff, zero checkerboard noise)
  for (let y = 11; y <= 25; y += 1) {
    const tY = (y - 11) / 14;
    const yFade = Math.sin(tY * Math.PI);
    const outerRX = 10.3 + yFade * 1.1;
    const outerRZ = 9.7 + yFade * 0.9;
    // Softly sloping front hairline curve retreating higher along the temples
    const frontLimitZ = 20.6 - Math.pow(tY, 1.35) * 4.2;
    for (let z = 4; z <= 22; z += 1) {
      for (let x = 4; x <= 29; x += 1) {
        if (inSkullCavity(x, y, z) || inOpenFace(x, y, z)) continue;
        const adx = Math.abs(x - cx);
        if (z > frontLimitZ && adx < 7.2) continue;
        if (z > 20.5 - tY * 2.5) continue;
        if (y < 14 && z > 15.5) continue;

        const rx = (x - cx) / outerRX;
        const rz = (z - cz) / outerRZ;
        const ang = Math.atan2(z - cz, x - cx);
        // Gentle macro-ribbon wave along upper rim instead of harsh horizontal line
        const rimWave = Math.sin(ang * 7.0) * 0.65;
        if (y > 23.8 + rimWave && z > 11) continue;
        const r2 = rx * rx + rz * rz;
        if (r2 > 1.02 || r2 < 0.50) continue;

        const layer = r2 > 0.84 ? 1.0 : -0.35;
        g.set(x, y, z, softAshShade(x, y, z, layer), 'fur');
      }
    }
  }

  // Smooth tapered temple wisps & rounded downward-draping nape locks (watertight, no modulo skipping)
  for (const side of [-1, 1]) {
    for (let y = 13; y <= 21; y += 1) {
      const t = (y - 13) / 8;
      const bulge = Math.sin(t * Math.PI) * 1.1;
      const wx = Math.round(cx + side * (10.5 + bulge * 0.55));
      const zMin = Math.round(8.5 + (1 - t) * 2.5);
      const zMax = Math.round(17.5 - Math.abs(t - 0.5) * 1.8);
      for (let z = zMin; z <= zMax; z += 1) {
        if (wx >= 2 && wx < 32 && !inSkullCavity(wx, y, z)) {
          g.set(wx, y, z, softAshShade(wx, y, z, 1.05), 'fur');
        }
      }
    }
  }
  for (let y = 10; y <= 21; y += 1) {
    const t = (y - 10) / 11;
    const halfW = 5.4 + Math.sin(t * Math.PI * 0.85) * 2.8;
    const zCurve = 5.2 - Math.sin(t * Math.PI) * 0.9;
    for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
      const nx = (x - cx) / Math.max(1, halfW);
      if (Math.abs(nx) > 1.0) continue;
      const lock = Math.round(Math.sin((x - cx) * 0.85) * 0.45);
      const nz = Math.round(zCurve + nx * nx * 1.8 + lock);
      if (!inSkullCavity(x, y, nz)) {
        g.set(x, y, nz, softAshShade(x, y, nz, 0.95), 'fur');
        if (nz + 1 <= 9 && !inSkullCavity(x, y, nz + 1)) {
          g.set(x, y, nz + 1, softAshShade(x, y, nz + 1, 0.25), 'fur');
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
