/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_nomad_beaded_cornrows.js
 * Wave V7-PRESET-01 — Nomad Beaded Rows (teardown_v7_option3)
 *
 * Option-3 34x38x34 macro-ribbon halo at 0.0125m pitch.
 * Sculpted raised parallel cornrow braid ridges ending in brass rings & glazed turquoise beads.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_nomad_beaded_cornrows';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const DISPLAY_NAME_ZH = '游牧串珠贴头辫';
const DISPLAY_NAME_EN = 'Nomad Beaded Rows';
const MATERIAL_KEYS = Object.freeze(['fur', 'brass', 'glaze']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged']);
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

function hairShade(x, y, z, ridgeBoost = 0) {
  const angle = Math.atan2(z - 16.0, x - 16.5) + Math.PI;
  const ribbonId = Math.floor(angle * 6.0);
  const lockMod = ((ribbonId % 4) - 1.5) * 6;
  const yNorm = Math.max(0, Math.min(1, (y - 4) / 30));
  const sheen = Math.sin(yNorm * Math.PI * 0.9) * 16;
  return rgb(
    52 + lockMod + sheen + ridgeBoost * 10,
    37 + lockMod * 0.78 + sheen * 0.75 + ridgeBoost * 8,
    29 + lockMod * 0.62 + sheen * 0.62 + ridgeBoost * 6,
  );
}

function brassShade(y) {
  const s = Math.sin(y * 0.9) * 14;
  return rgb(212 + s, 168 + s * 0.8, 66 + s * 0.45);
}

function turquoiseShade(y) {
  const s = Math.cos(y * 0.8) * 16;
  return rgb(48 + s * 0.5, 174 + s, 182 + s * 0.9);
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
              const w = mk === 'brass' || mk === 'glaze' ? 3 : 1;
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
  const rowCenters = [7.5, 10.5, 13.5, 16.5, 19.5, 22.5, 25.5];

  // Continuous watertight hollow ellipsoidal cornrow scalp shell around skull
  const maxShellY = underHat ? 30 : 32;
  for (let y = 13; y <= maxShellY; y += 1) {
    for (let z = 5; z <= 24; z += 1) {
      for (let x = 6; x <= 27; x += 1) {
        if (inSkullCavity(x, y, z) || inOpenFace(x, y, z)) continue;
        const dx = (x - cx) / 10.4;
        const dy = (y - 21.6) / 10.4;
        const dz = (z - cz) / 9.8;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 1.06) continue;
        if (z >= 22 && y < 24 && Math.abs(x - cx) < 6.0) continue;
        if (y < 15 && z > 15) continue;
        g.set(x, y, z, hairShade(x, y, z, d2 > 0.86 ? -0.15 : -0.45), 'fur');
      }
    }
  }

  // Sculpted raised parallel cornrow ridges across crown & back
  const maxCrownY = underHat ? 30 : 33;
  for (let rIdx = 0; rIdx < rowCenters.length; rIdx += 1) {
    const rx = rowCenters[rIdx];
    const isOuter = rIdx === 0 || rIdx === rowCenters.length - 1;
    const braidBottom = isOuter ? 6 : 4;
    // Crown ridge running front-to-back along smooth ellipsoid dome
    for (let z = 6; z <= 22; z += 1) {
      const distX = (rx - cx) / 10.2;
      const distZ = (z - cz) / 9.6;
      const rad = distX * distX + distZ * distZ;
      if (rad > 0.96) continue;
      const ry = Math.min(maxCrownY, Math.round(22.2 + Math.sqrt(Math.max(0, 1.0 - rad)) * 10.2));
      const bump = (z % 2 === 0) ? 1.0 : 0.4;
      for (let bx = Math.floor(rx - 0.5); bx <= Math.ceil(rx + 0.5); bx += 1) {
        if (!inSkullCavity(bx, ry, z) && !inOpenFace(bx, ry, z)) {
          g.set(bx, ry, z, hairShade(bx, ry, z, bump), 'fur');
        }
        if (ry + 1 <= maxCrownY + 1 && !underHat && z <= 20 && rad < 0.72) {
          g.set(bx, ry + 1, z, hairShade(bx, ry + 1, z, bump + 0.35), 'fur');
        }
      }
    }

    // Hanging rear braid smoothly bridged from rounded occiput down past nape
    for (let y = braidBottom; y <= 21; y += 1) {
      const occiputCurve = y <= 12
        ? (rIdx % 2) * 0.6
        : Math.sin(Math.min(1, (y - 12) / 10) * Math.PI * 0.5) * 3.0;
      const zOff = Math.round(4 + occiputCurve);
      const bx0 = Math.round(rx - 0.5);
      for (let bx = bx0; bx <= bx0 + 1; bx += 1) {
        const zEnd = Math.min(11, y >= 14 ? zOff + 3 : zOff + 2);
        for (let bz = zOff; bz <= zEnd; bz += 1) {
          if (inSkullCavity(bx, y, bz)) continue;
          const isBrassRing = y === braidBottom + 3 || y === braidBottom + 7;
          const isTurquoiseBead = y === braidBottom + 1 || y === braidBottom + 2 || (rIdx % 2 === 0 && y === braidBottom + 5);
          if (isBrassRing) {
            g.set(bx, y, bz, brassShade(y), 'brass');
          } else if (isTurquoiseBead) {
            g.set(bx, y, bz, turquoiseShade(y), 'glaze');
          } else {
            g.set(bx, y, bz, hairShade(bx, y, bz, (y % 2 === 0) ? 0.9 : 0.2), 'fur');
          }
        }
      }
    }
  }

  // Continuous nape anchor bar tying every braid solidly to the main shell
  for (let x = 7; x <= 26; x += 1) {
    for (let z = 6; z <= 9; z += 1) {
      g.set(x, 14, z, hairShade(x, 14, z, -0.2), 'fur');
      g.set(x, 15, z, hairShade(x, 15, z, 0.2), 'fur');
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
