/**
 * @file src/content/packs/wardrobe/v7_hair_presets/hair_univ_blacksmith_square_beard.js
 * Wave V7-PRESET-01 Slice 4: Smithy Broad Square Beard (`铁匠阔方络腮胡`).
 *
 * - Standard: `teardown_v7_option3`, `VOXEL_SIZE = 0.0125`, `headCanvasGrid = '34x38x34'`
 * - Shading: `option_a_macro_ribbon_halo` (deep soot-umber braided ribs + sculpted 3D brass ring clasps)
 * - Materials: `['fur', 'brass']` (2 draw calls, zero matte/legacy tokens).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'hair_univ_blacksmith_square_beard';
export const VOXEL_SIZE = 0.0125;
export const HEAD_CANVAS_GRID = '34x38x34';

const SUB_KIND = 'facial_hair';
const DISPLAY_NAME_ZH = '铁匠阔方络腮胡';
const DISPLAY_NAME_EN = 'Smithy Broad Square Beard';
const MATERIAL_KEYS = Object.freeze(['fur', 'brass']);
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
  silhouetteNote: 'Structured blocky-yet-layered jaw beard with sculpted brass ring clasp',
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

function smithFurColor(dx, yNorm, depthNorm) {
  // Deep forge-soot charcoal-umber with warm copper-brown vertical ribs
  const sootRoot = 0x261a14;
  const darkUmber = 0x452d1f;
  const forgeBrown = 0x6b452c;
  const copperEdge = 0x8b5b38;
  const rib = Math.sin(dx * 1.35) * 0.5 + 0.5;
  const bevel = Math.cos(dx * 2.7 + yNorm * 0.4) * 0.5 + 0.5;
  let c = mixHex(sootRoot, darkUmber, clamp(0.28 + depthNorm * 0.48 + yNorm * 0.24, 0, 1));
  c = mixHex(c, forgeBrown, clamp(rib * 0.52 + depthNorm * 0.24 - 0.12, 0, 1));
  c = mixHex(c, copperEdge, clamp(bevel * 0.2 + yNorm * 0.22 + depthNorm * 0.16 - 0.25, 0, 1));
  return c;
}

function brassClaspColor(angleNorm, yNorm) {
  const darkBrass = 0x845e20;
  const midBrass = 0xc5963a;
  const specBrass = 0xf2cf72;
  let c = mixHex(darkBrass, midBrass, clamp(0.35 + angleNorm * 0.55, 0, 1));
  c = mixHex(c, specBrass, clamp(yNorm * 0.42 + angleNorm * 0.35 - 0.28, 0, 1));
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
        let pickMat = null;
        // Preserve brass rings visibly in LOD1
        for (let dy = 0; dy < 2; dy++) {
          const sy = y + dy; if (sy >= src.dimY) continue;
          for (let dz = 0; dz < 2; dz++) {
            const sz = z + dz; if (sz >= src.dimZ) continue;
            for (let dx = 0; dx < 2; dx++) {
              const sx = x + dx; if (sx >= src.dimX) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1] || MATERIAL_KEYS[0];
              if (!pick || mk === 'brass') {
                pick = v;
                pickMat = mk;
              }
            }
          }
        }
        if (pick) dst.set(x >> 1, y >> 1, z >> 1, pick & 0xffffff, pickMat);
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

  // 1) Broad structured square forge beard wrapping jaw with hollow interior
  for (let y = 7; y <= 24; y++) {
    const tY = (y - 7) / 17; // 0 = squared bottom edge, 1 = upper sideburns
    const halfWidth = tY < 0.72 ? 8.2 + (tY / 0.72) * 1.4 : 9.6 - (tY - 0.72) * 0.8;
    const zOuter = 25.8 - (tY > 0.65 ? (tY - 0.65) * 1.8 : 0);
    const thickZ = 3.2 - (tY > 0.7 ? 0.5 : 0);

    for (let z = 13; z <= 28; z++) {
      for (let x = 6; x <= 27; x++) {
        const dx = x - cx;
        const adx = Math.abs(dx);
        if (adx > halfWidth + 0.35) continue;
        // Sideburns stop at cheeks above y=19
        if (y >= 20 && adx < 6.4) continue;
        // Chamfer lower square corners slightly so silhouette is crisp blacksmith block-bevel
        if (y <= 8 && adx > halfWidth - 0.85) continue;
        // Recessed open mouth window
        if (adx <= 3.1 && y >= 17 && y <= 19 && z >= 22) continue;

        const normX = adx / halfWidth;
        const surfZ = zOuter - Math.pow(normX, 2.2) * 7.6;
        const innerZ = surfZ - thickZ;
        if (z > surfZ || z < innerZ) continue;
        // Hollow interior jaw cavity behind y=13
        if (y >= 13 && adx < 5.6 && z <= 21.8) continue;

        // Vertical macro-ribbon relief channels
        const channel = Math.cos(dx * 1.35) > 0.45 ? 0.5 : 0;
        if (z > surfZ - 0.45 && channel > 0) continue;

        const depthNorm = clamp((z - innerZ) / Math.max(1, surfZ - innerZ), 0, 1);
        g.set(x, y, z, smithFurColor(dx, tY, depthNorm), 'fur');
      }
    }
  }

  // 2) Full overhanging forge mustache bridging cleanly into side beard
  for (let side of [-1, 1]) {
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const wx = cx + side * (0.4 + t * 8.4);
      const wy = 21.2 - Math.pow(t, 1.4) * 3.8;
      const wz = 26.2 - Math.pow(t, 1.7) * 4.0;
      const rY = 1.65 * (1 - 0.16 * t);
      const rZ = 1.55 * (1 - 0.12 * t);
      for (let y = Math.floor(wy - rY - 1); y <= Math.ceil(wy + rY + 1); y++) {
        for (let z = Math.floor(wz - rZ - 1); z <= Math.ceil(wz + rZ + 1); z++) {
          for (let x = Math.floor(wx - 1.5); x <= Math.ceil(wx + 1.5); x++) {
            if (!g.inBounds(x, y, z)) continue;
            if (Math.abs(x - cx) <= 3.1 && y <= 18 && z >= 23) continue;
            const dy = (y - wy) / Math.max(0.6, rY);
            const dz = (z - wz) / Math.max(0.6, rZ);
            const dx = (x - wx) / 1.25;
            if (dx * dx + dy * dy + dz * dz <= 1.0) {
              const depthNorm = clamp((z - 21) / 6.5, 0, 1);
              g.set(x, y, z, smithFurColor(x - cx, clamp(y / 24, 0, 1), depthNorm), 'fur');
            }
          }
        }
      }
    }
  }

  // 3) Central & flanking 3D sculpted beard tassels gathered by chamfered BRASS ring clasps
  const tassels = [
    { x0: cx, r: 2.35, yBot: 5, ringY0: 8, ringY1: 10 },
    { x0: cx - 4.7, r: 1.85, yBot: 6, ringY0: 9, ringY1: 10 },
    { x0: cx + 4.7, r: 1.85, yBot: 6, ringY0: 9, ringY1: 10 },
  ];

  for (const ts of tassels) {
    const cz = 24.4 - (Math.abs(ts.x0 - cx) > 1 ? 1.0 : 0);
    // Fur braid column extending slightly below ring clasp
    for (let y = ts.yBot; y <= 13; y++) {
      const flare = y < ts.ringY0 ? 0.92 : 1.0;
      for (let z = Math.floor(cz - ts.r - 1); z <= Math.ceil(cz + ts.r + 1); z++) {
        for (let x = Math.floor(ts.x0 - ts.r - 1); x <= Math.ceil(ts.x0 + ts.r + 1); x++) {
          if (!g.inBounds(x, y, z)) continue;
          const dx = (x - ts.x0) / (ts.r * flare);
          const dz = (z - cz) / (ts.r * flare);
          if (dx * dx + dz * dz <= 1.0) {
            g.set(x, y, z, smithFurColor(x - cx, clamp(y / 24, 0, 1), 0.72), 'fur');
          }
        }
      }
    }
    // Proud 3D chamfered BRASS clasp ring wrapping each braid column
    const ringOuter = ts.r + 0.78;
    for (let y = ts.ringY0; y <= ts.ringY1; y++) {
      const yNorm = (y - ts.ringY0) / Math.max(1, ts.ringY1 - ts.ringY0);
      for (let z = Math.floor(cz - ringOuter - 1); z <= Math.ceil(cz + ringOuter + 1); z++) {
        for (let x = Math.floor(ts.x0 - ringOuter - 1); x <= Math.ceil(ts.x0 + ringOuter + 1); x++) {
          if (!g.inBounds(x, y, z)) continue;
          const dx = x - ts.x0;
          const dz = z - cz;
          const dist = Math.hypot(dx, dz);
          if (dist >= ts.r - 0.35 && dist <= ringOuter) {
            const angleNorm = clamp((dz / ringOuter + 1) * 0.5, 0, 1);
            g.set(x, y, z, brassClaspColor(angleNorm, yNorm), 'brass');
          }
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
