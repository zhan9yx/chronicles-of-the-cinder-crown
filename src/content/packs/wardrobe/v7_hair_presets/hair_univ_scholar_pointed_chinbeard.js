/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_scholar_pointed_chinbeard.js
 * Wave V7-PRESET-01 Slice 4: Scholar Pointed Chin Beard (`学者清瘦尖须`).
 *
 * - Standard: `teardown_v7_option3`, `VOXEL_SIZE = 0.0125`, `headCanvasGrid = '34x38x34'`
 * - Shading: `option_a_macro_ribbon_halo` (silver-streaked walnut vertical strands, zero polka-dot noise)
 * - Slender downturned mustache frame connecting seamlessly to a long pointed chin-tuft (1 component).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_scholar_pointed_chinbeard';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'facial_hair';
const DISPLAY_NAME_ZH = '学者清瘦尖须';
const DISPLAY_NAME_EN = 'Scholar Pointed Chin Beard';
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
  silhouetteNote: 'Long slender chin-tuft flowing downward from tucked lower lip',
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

function scholarStrandColor(colParam, yNorm, depthNorm) {
  // Refined dark walnut streaked with cool silver-pewter scholar strands
  const darkWalnut = 0x2e2521;
  const midWalnut = 0x52453d;
  const silverStreak = 0x8f8e8c;
  const ashHighlight = 0xc5c5c2;
  const streak = Math.sin(colParam * 1.45) * 0.5 + 0.5;
  const micro = Math.cos(colParam * 2.8 + yNorm * 0.8) * 0.5 + 0.5;
  let c = mixHex(darkWalnut, midWalnut, clamp(0.28 + depthNorm * 0.52 + yNorm * 0.2, 0, 1));
  c = mixHex(c, silverStreak, clamp(streak * 0.56 + (1 - yNorm) * 0.16 - 0.1, 0, 1));
  c = mixHex(c, ashHighlight, clamp(micro * 0.22 + depthNorm * 0.24 + streak * 0.22 - 0.34, 0, 1));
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

  // 1) Slender neat Van Dyke mustache curving cleanly down the mouth corners to join the chin cup
  for (let side of [-1, 1]) {
    const steps = 46;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0 = upper lip center, 1 = lower jaw corner tie-in
      let wx, wy, wz, rad;
      if (t <= 0.52) {
        const u = t / 0.52;
        wx = cx + side * (0.4 + u * 5.2);
        wy = 22.8 - Math.pow(u, 1.5) * 4.4;
        wz = 24.8 - Math.pow(u, 1.6) * 1.4;
        rad = 1.25;
      } else {
        const u = (t - 0.52) / 0.48;
        wx = cx + side * (5.6 - u * 2.8);
        wy = 18.4 - u * 4.2;
        wz = 23.4 + u * 0.4;
        rad = 1.18 * (1 - 0.1 * u);
      }

      for (let y = Math.floor(wy - rad - 0.6); y <= Math.ceil(wy + rad + 0.6); y++) {
        for (let z = Math.floor(wz - rad - 0.6); z <= Math.ceil(wz + rad + 0.6); z++) {
          for (let x = Math.floor(wx - rad - 0.6); x <= Math.ceil(wx + rad + 0.6); x++) {
            if (!g.inBounds(x, y, z)) continue;
            // Crisp open center mouth window
            if (Math.abs(x - cx) <= 2.9 && y >= 18 && y <= 20) continue;
            const dx = (x - wx) / Math.max(0.55, rad);
            const dy = (y - wy) / Math.max(0.55, rad);
            const dz = (z - wz) / Math.max(0.55, rad);
            if (dx * dx + dy * dy + dz * dz <= 1.0) {
              const yNorm = clamp(y / 24, 0, 1);
              const depthNorm = clamp((z - 21) / 5.5, 0, 1);
              g.set(x, y, z, scholarStrandColor((x - cx) * 1.3, yNorm, depthNorm), 'fur');
            }
          }
        }
      }
    }
  }

  // 2) Tucked lower-lip soul patch bridging neatly into chin cup
  for (let y = 13; y <= 17; y++) {
    const t = (y - 13) / 4; // 0 = chin cup, 1 = lower lip tuft
    const rx = 2.6 - t * 1.15;
    const rz = 1.55;
    const cz = 23.9 + t * 0.35;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (!g.inBounds(x, y, z)) continue;
        const dx = (x - cx) / Math.max(0.6, rx);
        const dz = (z - cz) / rz;
        if (dx * dx + dz * dz <= 1.0) {
          g.set(x, y, z, scholarStrandColor((x - cx) * 1.1, clamp(y / 24, 0, 1), clamp((z - 21) / 5.5, 0, 1)), 'fur');
        }
      }
    }
  }

  // 3) Hollow chin cradle under lower jaw (y = 12..15) so beard seats cleanly onto chin
  for (let y = 12; y <= 15; y++) {
    for (let z = 19; z <= 25; z++) {
      for (let x = 12; x <= 21; x++) {
        const dx = x - cx;
        const adx = Math.abs(dx);
        const surfZ = 24.8 - adx * adx * 0.16;
        const innerZ = surfZ - 2.3;
        if (z <= surfZ && z >= innerZ && adx <= 4.3) {
          g.set(x, y, z, scholarStrandColor(dx * 1.1, clamp(y / 24, 0, 1), clamp((z - innerZ) / 2.5, 0, 1)), 'fur');
        }
      }
    }
  }

  // 4) Long slender pointed chin-tuft sweeping gracefully down and slightly forward (y = 2..13)
  for (let y = 2; y <= 13; y++) {
    const t = (13 - y) / 11; // 0 = chin base, 1 = needle-tapered tip
    const radX = 3.15 * Math.pow(1 - t, 0.72) + 0.55;
    const radZ = 2.45 * Math.pow(1 - t, 0.65) + 0.45;
    const centerZ = 23.6 + Math.sin(t * Math.PI * 0.85) * 1.55 - t * 0.35;

    for (let z = Math.floor(centerZ - radZ - 1); z <= Math.ceil(centerZ + radZ + 1); z++) {
      for (let x = Math.floor(cx - radX - 1); x <= Math.ceil(cx + radX + 1); x++) {
        if (!g.inBounds(x, y, z)) continue;
        const dx = (x - cx) / Math.max(0.5, radX);
        const dz = (z - centerZ) / Math.max(0.5, radZ);
        if (dx * dx + dz * dz <= 1.0) {
          const yNorm = clamp(y / 24, 0, 1);
          const depthNorm = clamp((z - (centerZ - radZ)) / Math.max(1, radZ * 2), 0, 1);
          g.set(x, y, z, scholarStrandColor((x - cx) * 1.35, yNorm, depthNorm), 'fur');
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
