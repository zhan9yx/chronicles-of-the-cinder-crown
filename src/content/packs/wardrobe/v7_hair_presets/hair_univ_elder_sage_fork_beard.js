/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_elder_sage_fork_beard.js
 * Wave V7-PRESET-01 Slice 4: Elder Sage Forked Beard (`贤者垂胸双叉须`).
 *
 * - Standard: `teardown_v7_option3`, `VOXEL_SIZE = 0.0125`, `headCanvasGrid = '34x38x34'`
 * - Shading: `option_a_macro_ribbon_halo` (silver-ready vertical macro ribbons, zero polka-dot noise)
 * - Long tapered dual prongs + curved jaw drape + open recessed mouth window.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_elder_sage_fork_beard';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'facial_hair';
const DISPLAY_NAME_ZH = '贤者垂胸双叉须';
const DISPLAY_NAME_EN = 'Elder Sage Forked Beard';
const MATERIAL_KEYS = Object.freeze(['fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['middle_aged', 'elder']);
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
  silhouetteNote: 'Long layered silver-ready forked beard tapering neatly to mid-chest',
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

function sageStrandColor(colParam, yNorm, depthNorm) {
  // Dignified silver-ready slate/pewter/pearl macro ribbons
  const shadowSlate = 0x5c6470;
  const midPewter = 0x87919e;
  const silverAsh = 0xb9c1ca;
  const pearlTip = 0xdce1e6;
  const ribbonWave = Math.sin(colParam * 1.15) * 0.5 + 0.5;
  const microLock = Math.cos(colParam * 2.3 + yNorm * 0.7) * 0.5 + 0.5;
  let c = mixHex(shadowSlate, midPewter, clamp(0.25 + depthNorm * 0.55 + yNorm * 0.2, 0, 1));
  c = mixHex(c, silverAsh, clamp(ribbonWave * 0.52 + (1 - yNorm) * 0.2 + depthNorm * 0.22 - 0.12, 0, 1));
  c = mixHex(c, pearlTip, clamp(microLock * 0.25 + depthNorm * 0.22 + (1 - yNorm) * 0.16 - 0.2, 0, 1));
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

  // 1) Cohesive sage beard cradle & twin forked locks (y = 1..16) tapering INWARD at cheeks (zero sideburn horns!)
  for (let y = 1; y <= 16; y += 1) {
    const topTaper = y > 11 ? Math.pow((y - 11) / 5.2, 1.55) * 2.6 : 0;
    const botTaper = y < 9 ? Math.pow((9 - y) / 8.2, 1.15) * 2.2 : 0;
    const widthX = Math.max(4.2, 8.8 - topTaper - botTaper);

    const frontZ = y >= 11 ? 26.2 + (16 - y) * 0.25 : 27.4 - Math.pow((11 - y) / 10.2, 1.4) * 2.4;
    const backZ = y >= 10 ? 18.2 + (y - 10) * 0.45 : 21.0 + Math.pow((10 - y) / 9.2, 1.2) * 1.4;

    for (let z = Math.floor(backZ); z <= Math.ceil(frontZ + 1); z += 1) {
      for (let x = 7; x <= 26; x += 1) {
        const dx = Math.abs(x - cx);
        if (dx > widthX + 0.4) continue;

        // Smooth U-curve wrapping naturally from chin front backward along the lower jaw (zero L-step!)
        const rib = Math.sin((x - cx) * 1.1) * 0.55;
        const sideCurve = Math.pow(dx / (widthX + 0.6), 2.0) * 5.4;
        const localFront = frontZ + rib - sideCurve;
        const localBack = backZ + Math.pow(dx / (widthX + 0.9), 2.0) * 1.4;
        if (z > localFront || z < localBack) continue;

        // Hollow inner Option-3 jaw clearance above y = 10
        if (y >= 10 && dx < 6.0 && z < 23.4) continue;
        // Clear recessed mouth alcove beneath arched sage mustache (y = 12..14)
        if (dx <= 2.7 && y >= 12 && y <= 14 && z >= 23.0) continue;

        // Crisp V-shaped central fork parting below y = 9 into TWO curved pointed sage prongs!
        if (y <= 9) {
          const forkGap = 0.65 + ((9 - y) / 8.0) * 2.35;
          if (dx < forkGap) continue;
          // Taper outer sides of each prong to a clean pointed lock tip at y = 1..2
          const prongCenter = 2.4 + ((9 - y) / 8.0) * 1.3;
          const maxProngHalfW = Math.max(0.85, 2.8 - ((9 - y) / 8.0) * 1.85);
          if (Math.abs(dx - prongCenter) > maxProngHalfW) continue;
        }

        const yNorm = clamp(y / 17, 0, 1);
        const depthNorm = clamp((z - localBack) / Math.max(1, localFront - localBack), 0, 1);
        g.set(x, y, z, sageStrandColor((x - cx) * 1.05, yNorm, depthNorm), 'fur');
      }
    }
  }

  // 2) Sweeping arched mustache bridge over mouth alcove (y = 14..16)
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const wx = Math.round(cx + side * (0.5 + t * 4.8));
      const wy = Math.round(15.6 - Math.pow(t, 1.3) * 2.4);
      const wz = Math.round(26.2 - Math.pow(t, 1.5) * 2.1);
      for (let oz = -1; oz <= 0; oz++) {
        if (g.inBounds(wx, wy, wz + oz)) {
          g.set(wx, wy, wz + oz, sageStrandColor((wx - cx) * 1.1, clamp(wy / 17, 0, 1), 0.9 + oz * 0.2), 'fur');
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
