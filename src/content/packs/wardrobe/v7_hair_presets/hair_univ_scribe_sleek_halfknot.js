/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_scribe_sleek_halfknot.js
 * Wave V7-PRESET-01 — Scribe Half-Knot (teardown_v7_option3)
 *
 * Option-3 34x38x34 macro-ribbon halo at 0.0125m pitch.
 * Half-up folded knot secured by a slender brass pin with loose lower sweep.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_scribe_sleek_halfknot';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'hairstyle';
const DISPLAY_NAME_ZH = '书记官半挽发结';
const DISPLAY_NAME_EN = 'Scribe Half-Knot';
const MATERIAL_KEYS = Object.freeze(['fur', 'brass']);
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

function hairShade(x, y, z, layerOffset = 0) {
  const angle = Math.atan2(z - 16.0, x - 16.5) + Math.PI;
  const ribbonId = Math.floor(angle * 5.5);
  const lockMod = ((ribbonId % 4) - 1.5) * 6.5;
  const yNorm = Math.max(0, Math.min(1, (y - 6) / 28));
  const crownSheen = Math.sin(yNorm * Math.PI * 0.92) * 18;
  const groove = (ribbonId % 2 === 0 ? 4 : -4);
  const depth = layerOffset * 7;
  return rgb(
    64 + lockMod + crownSheen + groove + depth,
    46 + lockMod * 0.78 + crownSheen * 0.76 + groove * 0.75 + depth * 0.8,
    36 + lockMod * 0.62 + crownSheen * 0.62 + groove * 0.6 + depth * 0.65,
  );
}

function brassShade(x, y) {
  const sheen = Math.sin(((x + y) * 0.4)) * 18;
  return rgb(206 + sheen, 166 + sheen * 0.8, 72 + sheen * 0.45);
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

  // Continuous watertight hollow halo shell around Option-3 skull
  const yTop = underHat ? 31 : 34;
  for (let y = 11; y <= yTop; y += 1) {
    const crownT = y > 27 ? (y - 27) / Math.max(1, yTop - 27) : 0;
    const crownCap = crownT > 0 ? Math.sqrt(Math.max(0.08, 1 - crownT * crownT * 0.88)) : 1.0;
    const rxOut = 10.6 * crownCap;
    const rzOut = 10.4 * crownCap;
    const rxIn = 7.2;
    const rzIn = 7.5;
    for (let z = 5; z <= 25; z += 1) {
      for (let x = 6; x <= 27; x += 1) {
        if (inSkullCavity(x, y, z) || inOpenFace(x, y, z)) continue;
        // Open front forehead below crown line except tucked side sweeps
        if (z >= 22 && y < 25 && Math.abs(x - cx) < 5.6) continue;
        // Trim lower front jaws open
        if (y < 15 && z > 15) continue;

        const dOut = Math.hypot((x - cx) / Math.max(0.5, rxOut), (z - cz) / Math.max(0.5, rzOut));
        const dIn = Math.hypot((x - cx) / rxIn, (z - cz) / rzIn);
        if (dOut > 1.04) continue;
        if (y < 27 && dIn < 0.90) continue;
        // Soft center part dip along top
        if (y >= yTop - 1 && Math.abs(x - cx) < 0.8 && z > 13 && z < 23) continue;

        const shellDepth = dOut > 0.84 ? 1 : 0;
        g.set(x, y, z, hairShade(x, y, z, shellDepth), 'fur');
      }
    }
  }

  // Curved multi-lock tapered nape drape cascading continuously from occiput (y=6..16)
  for (let y = 6; y <= 16; y += 1) {
    const t = (16 - y) / 10;
    const halfW = 7.4 - t * 2.1;
    const baseZ = 6.2 - Math.sin(t * Math.PI * 0.72) * 1.1;
    for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
      const nx = (x - cx) / Math.max(1, halfW);
      // Varied lock tip endings below y = 10 for organic layered silhouette
      const lockIdx = Math.round((x - cx) * 0.7);
      const lockMinY = 6 + (Math.abs(lockIdx * 3) % 3) + (Math.abs(nx) > 0.72 ? 2 : 0);
      if (y < lockMinY) continue;
      const archCurve = nx * nx * 2.2;
      const wave = Math.sin((x - cx) * 0.85) * 0.65;
      const z0 = Math.round(baseZ + archCurve + wave);
      const thick = y <= 8 ? 2 : 3;
      for (let z = z0; z <= z0 + thick; z += 1) {
        if (inSkullCavity(x, y, z)) continue;
        const edge = Math.abs(nx) > 0.75 ? -0.45 : (Math.sin((x - cx) * 1.4) > 0 ? 0.7 : 0.1);
        g.set(x, y, z, hairShade(x, y, z, edge), 'fur');
      }
    }
  }

  // Half-up folded rear loop knot at upper occiput (y=23..32, z=2..10) with watertight backing
  const knotMaxY = underHat ? 30 : 32;
  for (let y = 23; y <= knotMaxY; y += 1) {
    for (let z = 2; z <= 10; z += 1) {
      for (let x = 12; x <= 21; x += 1) {
        const kx = (x - cx) / 4.2;
        const ky = (y - (underHat ? 27 : 28)) / 3.9;
        const kz = (z - 5.6) / 3.4;
        const kd = kx * kx + ky * ky + kz * kz;
        if (kd <= 1.08) {
          // Subtle central fold dimple on outermost rear face only (never a pinhole!)
          if (z <= 2 && Math.abs(x - cx) < 1.3 && Math.abs(y - 28) < 1.2) continue;
          g.set(x, y, z, hairShade(x, y, z, kd > 0.72 ? 1.1 : -0.3), 'fur');
        }
      }
    }
  }

  // Slender diagonal brass hairpin securing the half-knot
  for (let i = -8; i <= 8; i += 1) {
    const px = Math.round(cx + i);
    const py = Math.round((underHat ? 27 : 28) + i * 0.28);
    const pz = 5;
    if (px >= 1 && px < 33 && py >= 1 && py < 37) {
      g.set(px, py, pz, brassShade(px, py), 'brass');
      g.set(px, py, pz + 1, brassShade(px, py + 1), 'brass');
    }
  }
  // Decorative small brass finial on right end of pin
  const fx = Math.round(cx + 8);
  const fy = Math.round((underHat ? 27 : 28) + 8 * 0.28);
  g.set(fx, fy + 1, 5, brassShade(fx, fy + 1), 'brass');
  g.set(fx + 1, fy, 5, brassShade(fx + 1, fy), 'brass');
  g.set(fx + 1, fy + 1, 5, brassShade(fx + 1, fy + 1), 'brass');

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
