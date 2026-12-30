/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_merchant_trim_mustache.js
 * Wave V7-PRESET-01 Slice 4: Merchant Trimmed Mustache (`行商短修八字胡`).
 *
 * - Standard: `teardown_v7_option3`, `VOXEL_SIZE = 0.0125`, `headCanvasGrid = '34x38x34'`
 * - Shading: `option_a_macro_ribbon_halo` (smooth vertical/arc ribbon locks, zero polka-dot noise)
 * - Hollow curved rear lip seat + full open mouth window clearance below upper lip.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_merchant_trim_mustache';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'facial_hair';
const DISPLAY_NAME_ZH = '行商短修八字胡';
const DISPLAY_NAME_EN = 'Merchant Trimmed Mustache';
const MATERIAL_KEYS = Object.freeze(['fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male']);
const ALLOWED_RACES = Object.freeze(['human']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['hair', SUB_KIND, 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze(['beard']),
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
  standardId: 'component.beard',
  targetStandard: 'teardown_v7_option3',
  headCanvasGrid: HEAD_CANVAS_GRID,
  headPitchMeters: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  shadingStyle: 'option_a_macro_ribbon_halo',
  option3LocalMaterialHint: 'hair_strand',
  silhouetteNote: 'Neatly parted upper-lip curl leaving full mouth window clear',
  anchorId: 'head.beard',
  requiredBones: Object.freeze(['head']),
  hostSlot: 'beard',
  mountSlot: 'beard',
  scalpBoundary: Object.freeze({
    skullGrid: Object.freeze([16, 20, 17]),
    canvasGrid: Object.freeze([34, 38, 34]),
    lateralWidthPadRange: null,
  }),
  hairCoexistence: Object.freeze({
    supportedVariants: Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']),
    neverCulls: Object.freeze(['HEAD']),
  }),
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  zeroMatteVoxel: true,
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mixHex(c0, c1, t) {
  const u = clamp(t, 0, 1);
  const r = Math.round(((c0 >> 16) & 255) * (1 - u) + ((c1 >> 16) & 255) * u);
  const g = Math.round(((c0 >> 8) & 255) * (1 - u) + ((c1 >> 8) & 255) * u);
  const b = Math.round((c0 & 255) * (1 - u) + (c1 & 255) * u);
  return (r << 16) | (g << 8) | b;
}

const MUSTACHE_PALETTE = Object.freeze([
  0x2b190f, 0x321d12, 0x3a2215, 0x412618,
  0x482b1b, 0x4f301e, 0x573420, 0x5f3923,
  0x663e26, 0x6e4328, 0x76482b, 0x7d4e2e,
  0x855331, 0x8d5834, 0x955e37, 0x9d643b,
  0xa56a3f, 0xad7043, 0xb57747, 0xbd7e4c,
  0xc58552, 0xcd8e5a, 0xd49863, 0xdca26d,
]);

function strandShade(s, yNorm, depthNorm, tipCurl) {
  const ribbonWave = Math.sin(s * 1.45) * 0.5 + 0.5;
  const fineGroove = Math.cos(s * 2.9 + yNorm * 1.65) * 0.5 + 0.5;
  const depthStep = clamp(depthNorm, 0, 1);
  const raw = depthStep * 0.36 + ribbonWave * 0.28 + yNorm * 0.22 + tipCurl * 0.14 + fineGroove * 0.12 - 0.1;
  const v = clamp(raw * 1.28, 0, 1);
  const idx = Math.min(MUSTACHE_PALETTE.length - 1, Math.floor(v * MUSTACHE_PALETTE.length));
  return MUSTACHE_PALETTE[idx];
}

function downsample2x(src) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, src.voxelSizeMeters * 2);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(dst.materialKeys.map((k, idx) => [k, idx + 1]));
  for (let y = 0; y < nz * 2; y += 2) {
    if (y >= src.dimY) break;
    for (let z = 0; z < src.dimZ; z += 2) {
      for (let x = 0; x < src.dimX; x += 2) {
        let pick = 0;
        let count = 0;
        for (let dy = 0; dy < 2; dy++) {
          const sy = y + dy; if (sy >= src.dimY) continue;
          for (let dz = 0; dz < 2; dz++) {
            const sz = z + dz; if (sz >= src.dimZ) continue;
            for (let dx = 0; dx < 2; dx++) {
              const sx = x + dx; if (sx >= src.dimX) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (v) { count++; if (!pick) pick = v; }
            }
          }
        }
        if (count >= 1 && pick) {
          const mk = src.materialKeys[(pick >>> 24) - 1] || MATERIAL_KEYS[0];
          dst.set(x >> 1, y >> 1, z >> 1, pick & 0xffffff, mk);
        }
      }
    }
  }
  return dst;
}

function sculptGrid() {
  const W = 34;
  const H = 38;
  const D = 34;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, idx) => [k, idx + 1]));

  const cx = 16.5;

  // Neatly trimmed double-wing merchant mustache curving around face curvature
  for (let side of [-1, 1]) {
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0 = philtrum center, 1 = curled outer wing tip
      // Slight central part notch while keeping solid inner bridge at t=0
      const wx = cx + side * (0.45 + t * 9.8);
      // Graceful downward sweep then neat upward flick at outer tip
      const wy = 16.2 - Math.sin(t * Math.PI * 0.88) * 2.15 + Math.pow(t, 2.6) * 2.1;
      // Curved wrap hugging the hollow lower skull maxilla (convex outward in Z)
      const wz = 24.4 - Math.pow(t, 1.55) * 4.2 + Math.sin(t * Math.PI) * 0.85;

      // Fuller body across upper lip, neatly tapering into crisp upturned tips
      const radY = 1.95 * (1 - 0.58 * Math.pow(t, 1.35)) + (t < 0.14 ? -0.35 : 0);
      const radZ = 1.85 * (1 - 0.52 * Math.pow(t, 1.45));

      const x0 = Math.floor(wx - 1.2);
      const x1 = Math.ceil(wx + 1.2);
      const y0 = Math.floor(wy - radY - 0.5);
      const y1 = Math.ceil(wy + radY + 0.5);
      const z0 = Math.floor(wz - radZ - 0.5);
      const z1 = Math.ceil(wz + radZ + 0.5);

      for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) {
          for (let x = x0; x <= x1; x++) {
            if (!g.inBounds(x, y, z)) continue;
            // Clear central philtrum V-dip at very top front for neat parting
            const dxC = Math.abs(x - cx);
            if (dxC <= 0.6 && y >= 17 && z >= 25) continue;
            // Open mouth clearance below upper lip (x = 13..20, y <= 14)
            if (dxC <= 3.6 && y <= 14) continue;
            // Hollow rear curvature so face fits cleanly inside
            const faceCurveZ = 22.8 - Math.pow(Math.min(1, dxC / 10.5), 1.65) * 4.2;
            if (z < faceCurveZ) continue;

            const dy = (y - wy) / Math.max(0.55, radY);
            const dz = (z - wz) / Math.max(0.55, radZ);
            const dx = (x - wx) / 1.15;
            if (dx * dx + dy * dy + dz * dz <= 1.0) {
              const yNorm = clamp((y - 12.5) / 6.0, 0, 1);
              const depthNorm = clamp((z - faceCurveZ) / 3.8, 0, 1);
              const color = strandShade(t * 14.0 + dy * 0.5, yNorm, depthNorm, Math.pow(t, 1.5));
              g.set(x, y, z, color, 'fur');
            }
          }
        }
      }
    }
  }

  // Smooth continuous lip bridge so both wings fuse into 1 connected component
  for (let x = 15; x <= 18; x++) {
    for (let y = 15; y <= 16; y++) {
      for (let z = 23; z <= 25; z++) {
        const dx = Math.abs(x - cx);
        const depthNorm = clamp((z - 22.8) / 3.2, 0, 1);
        const color = strandShade(dx * 1.1, (y - 14.5) / 3.0, depthNorm, 0);
        g.set(x, y, z, color, 'fur');
      }
    }
  }

  // Subtle sculpted upper-lip cheek-anchor ribbons for rich 3D depth relief
  for (let side of [-1, 1]) {
    for (let y = 15; y <= 17; y++) {
      for (let k = 0; k < 5; k++) {
        const x = Math.round(cx + side * (2 + k));
        const z = Math.round(25.2 - k * 0.45);
        if (g.inBounds(x, y, z)) {
          const yNorm = clamp((y - 14.5) / 3.5, 0, 1);
          const color = strandShade(k * 1.85 + 0.6, yNorm, 0.88, k / 5);
          g.set(x, y, z, color, 'fur');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts, maybeOpts, maybeCtx) {
  let id = ITEM_ID;
  let opts = {};
  if (typeof idOrOpts === 'string') {
    id = idOrOpts;
    opts = { ...(maybeOpts || {}), ...(maybeCtx || {}) };
  } else if (idOrOpts && typeof idOrOpts === 'object') {
    opts = { ...idOrOpts, ...(maybeOpts || {}) };
  }
  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0);
  const g0 = sculptGrid();
  const targetGrid = lodLevel >= 1 ? downsample2x(g0) : g0;
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(
    id,
    targetGrid,
    { ...opts, lodLevel: 0, lod: 0 },
    {
      category: 'hair',
      subKind: SUB_KIND,
      targetStandard: 'teardown_v7_option3',
      headCanvasGrid: HEAD_CANVAS_GRID,
      voxelSizeMeters: targetGrid.voxelSizeMeters,
      materialKeys: MATERIAL_KEYS,
    },
  );
}

export function buildVisual(opts) {
  return build(ITEM_ID, opts);
}

export function createInstance(opts) {
  return build(ITEM_ID, opts);
}

export const entry = Object.freeze({
  ...presetMeta,
  build,
  buildVisual,
  createInstance,
  atomicSpec,
});
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
