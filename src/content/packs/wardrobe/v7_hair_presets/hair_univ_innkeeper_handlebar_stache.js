/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_innkeeper_handlebar_stache.js
 * Wave V7-PRESET-01 Slice 4: Innkeeper Handlebar Mustache (`酒保翘尖浓须`).
 *
 * - Standard: `teardown_v7_option3`, `VOXEL_SIZE = 0.0125`, `headCanvasGrid = '34x38x34'`
 * - Shading: `option_a_macro_ribbon_halo` (hearty auburn-mahogany macro strands, zero polka-dot noise)
 * - Sweeping upturned cheek coils preserving a clear smile mouth window.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_innkeeper_handlebar_stache';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'facial_hair';
const DISPLAY_NAME_ZH = '酒保翘尖浓须';
const DISPLAY_NAME_EN = 'Innkeeper Handlebar Mustache';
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
  silhouetteNote: 'Full upturned cheek curls preserving clear smile mouth window',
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

function handlebarColor(s, yNorm, depthNorm, curlGlow) {
  // Hearty auburn-mahogany innkeeper handlebar with warm honey-amber tips
  const rootDark = 0x3b1b11;
  const midAuburn = 0x6f2f19;
  const russet = 0x9b4822;
  const amberTip = 0xc97636;
  const wave = Math.sin(s * 1.55) * 0.5 + 0.5;
  const groove = Math.cos(s * 3.1 + yNorm * 0.8) * 0.5 + 0.5;
  let c = mixHex(rootDark, midAuburn, clamp(0.25 + depthNorm * 0.5 + yNorm * 0.25, 0, 1));
  c = mixHex(c, russet, clamp(wave * 0.45 + curlGlow * 0.35 + depthNorm * 0.16 - 0.08, 0, 1));
  c = mixHex(c, amberTip, clamp(curlGlow * 0.44 + groove * 0.18 + yNorm * 0.16 - 0.24, 0, 1));
  return c;
}

function downsample2x(src) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, src.voxelSizeMeters * 2);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(dst.materialKeys.map((k, idx) => [k, idx + 1]));
  for (let y = 0; y < src.dimY; y += 2) {
    for (let z = 0; z < src.dimZ; z += 2) {
      for (let x = 0; x < src.dimX; x += 2) {
        let pick = 0;
        for (let dy = 0; dy < 2 && !pick; dy++) {
          const sy = y + dy; if (sy >= src.dimY) continue;
          for (let dz = 0; dz < 2 && !pick; dz++) {
            const sz = z + dz; if (sz >= src.dimZ) continue;
            for (let dx = 0; dx < 2 && !pick; dx++) {
              const sx = x + dx; if (sx >= src.dimX) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (v) pick = v;
            }
          }
        }
        if (pick) {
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

  for (let side of [-1, 1]) {
    // Part 1: Lush upper-lip sweep flaring outward across the cheeks
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      let wx, wy, wz, rad;
      if (t <= 0.62) {
        const u = t / 0.62;
        wx = cx + side * (0.4 + u * 10.6);
        wy = 16.4 - Math.sin(u * Math.PI * 0.85) * 2.2 + Math.pow(u, 2.2) * 3.4;
        wz = 25.0 - Math.pow(u, 1.45) * 5.2 + Math.sin(u * Math.PI) * 0.8;
        rad = 2.15 * (1 - 0.34 * u);
      } else {
        // Part 2: Iconic tight upward handlebar spiral curl
        const u = (t - 0.62) / 0.38; // 0..1 around curl
        const theta = -Math.PI * 0.45 + u * Math.PI * 1.42;
        const loopR = 2.65 - u * 0.9;
        const coilX = cx + side * 10.1;
        const coilY = 20.1;
        wx = coilX + side * Math.cos(theta) * loopR;
        wy = coilY + Math.sin(theta) * loopR;
        wz = 20.1 + u * 1.4 + Math.sin(u * Math.PI) * 0.7;
        rad = 1.42 * (1 - 0.44 * u);
      }

      const x0 = Math.floor(wx - rad - 0.6);
      const x1 = Math.ceil(wx + rad + 0.6);
      const y0 = Math.floor(wy - rad - 0.6);
      const y1 = Math.ceil(wy + rad + 0.6);
      const z0 = Math.floor(wz - rad - 0.6);
      const z1 = Math.ceil(wz + rad + 0.6);

      for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) {
          for (let x = x0; x <= x1; x++) {
            if (!g.inBounds(x, y, z)) continue;
            const dxC = Math.abs(x - cx);
            // Clear joyful smile mouth window below the inner lip
            if (dxC <= 4.1 && y <= 14) continue;
            // Curved hollow inner face seat
            const innerZ = 22.8 - Math.pow(Math.min(1, dxC / 11.5), 1.55) * 4.9;
            if (z < innerZ - 0.8 && t < 0.65) continue;

            const dx = (x - wx) / Math.max(0.55, rad);
            const dy = (y - wy) / Math.max(0.55, rad);
            const dz = (z - wz) / Math.max(0.55, rad * 0.92);
            if (dx * dx + dy * dy + dz * dz <= 1.0) {
              const yNorm = clamp((y - 12.5) / 10.5, 0, 1);
              const depthNorm = clamp((z - 18.0) / 9.0, 0, 1);
              const c = handlebarColor(t * 16.0 + dy * 0.45, yNorm, depthNorm, t);
              g.set(x, y, z, c, 'fur');
            }
          }
        }
      }
    }
  }

  // Solid center philtrum bridge so left/right handlebars fuse into 1 component
  for (let x = 15; x <= 18; x++) {
    for (let y = 15; y <= 17; y++) {
      for (let z = 23; z <= 26; z++) {
        const dx = Math.abs(x - cx);
        const yNorm = clamp((y - 13) / 6, 0, 1);
        const depthNorm = clamp((z - 21) / 5.5, 0, 1);
        g.set(x, y, z, handlebarColor(dx * 0.9, yNorm, depthNorm, 0.05), 'fur');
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
