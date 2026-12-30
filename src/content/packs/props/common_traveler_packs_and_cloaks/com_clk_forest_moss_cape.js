/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_clk_forest_moss_cape.js
 * COMMON-14 Slice 4: Stitched Pine-Green Hooded Mantle (缝线松绿连帽披肩).
 * - Rule #10 & Rule #11: allowedRaces strictly ['human'].
 * - Hollow 3D hood & torso cavity, scalloped leaf-cut shoulder mantle overhang,
 *   fur leather collar trim, and brass leaf clasp.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_clk_forest_moss_cape';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';

const DISPLAY_NAME_EN = 'Stitched Pine-Green Hooded Mantle';
const DISPLAY_NAME_ZH = '缝线松绿连帽披肩';
const HOST_SLOT = 'cloak_backpiece';
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur', 'brass']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);

export const GARMENT_DESCRIPTOR = Object.freeze({
  id: ITEM_ID,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']),
  bodyMask: Object.freeze(['back_upper', 'shoulders']),
  shellOffsetMeters: 0.015,
  clearanceByRegion: Object.freeze({ chest: 0.018, shoulders: 0.016, upper_back: 0.02 }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']),
  bodyMask: Object.freeze(['back_upper', 'shoulders']),
  shellOffsetMeters: 0.015,
  clearanceByRegion: Object.freeze({ chest: 0.018, shoulders: 0.016, upper_back: 0.02 }),
  materialKeys: MATERIAL_KEYS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'cloak', 'hood', 'mantle', 'forest', 'common_everyday']),
    mounts: Object.freeze(['torso']),
  }),
});

export const furnishingMeta = garmentMeta;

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

function downsampleLod1(src, vs) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, vs);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(dst.materialKeys.map((k, i) => [k, i + 1]));
  for (let y = 0; y < src.dimY; y += 2) {
    for (let z = 0; z < src.dimZ; z += 2) {
      for (let x = 0; x < src.dimX; x += 2) {
        let pick = 0;
        let pickMat = null;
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

function pineShade(x, y, z, fold) {
  const n = Math.sin(x * 0.9 + y * 0.7 + z * 0.8) * 0.5 + 0.5;
  const dark = 0x1e3325;
  const mid = 0x2f5339;
  const light = 0x4b744f;
  let c = mixHex(dark, mid, clamp(0.35 + fold * 0.45 + n * 0.2, 0, 1));
  c = mixHex(c, light, clamp(y / 22 * 0.55 + fold * 0.35 - 0.25, 0, 1));
  if (y <= 1) c = mixHex(c, 0x3b3525, 0.35);
  return c;
}

function furShade(x, y, z) {
  const n = Math.sin(x * 1.4 + y * 1.8 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0x4a3220, 0x7a5436, clamp(n, 0, 1));
}

function brassShade(x, y, z) {
  const n = Math.sin(x * 1.7 + y * 1.5 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x9a7528, 0xd8b154, clamp(n * 0.7 + 0.2, 0, 1));
}

function buildGrid() {
  const W = 20;
  const H = 22;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));

  const cx = 9.5;
  const cz = 6.5;

  // Lower cape & scalloped shoulder mantle (y = 0..13) — open hollow front torso interior!
  for (let y = 0; y <= 13; y++) {
    const t = y / 13;
    const rxIn = 4.6 - t * 1.1;
    const rzIn = 3.2 - t * 0.5;
    const rxOut = rxIn + (y >= 9 ? 3.2 : 1.7 + (1 - t) * 1.0);
    const rzOut = rzIn + (y >= 9 ? 2.4 : 1.5 + (1 - t) * 0.8);

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const fold = Math.sin(ang * 7.0) * 0.5 + 0.5;
        const scallop = y <= 1 ? (Math.sin(ang * 8.0) > 0.15 ? 1 : 0) : 0;
        if (y === 0 && scallop) continue;

        // Open front chest slot below collar so torso slips in cleanly
        const isFrontGap = y <= 10 && dz < -1.2 && Math.abs(dx) < (y >= 9 ? 2.2 : 3.2);
        if (isFrontGap) continue;

        const rIn = Math.hypot(dx / (rxIn + fold * 0.25), dz / (rzIn + fold * 0.2));
        const rOut = Math.hypot(dx / (rxOut + fold * 0.55), dz / (rzOut + fold * 0.45));
        if (rIn >= 1.0 && rOut <= 1.0) {
          // Fur leather trim along shoulder collar edge & front opening
          const isTrim = (y === 12 || y === 13) && rIn < 1.28;
          if (isTrim) {
            g.set(x, y, z, furShade(x, y, z), 'fur');
          } else {
            g.set(x, y, z, pineShade(x, y, z, fold), 'fabric');
          }
        }
      }
    }
  }

  // Scalloped shoulder mantle overhang flap (y = 8..11) stepping +1v proud over upper cape
  for (let y = 8; y <= 11; y++) {
    for (let z = 1; z < D - 1; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz < -2.6) continue;
        const ang = Math.atan2(dz, dx);
        const leafEdge = Math.sin(ang * 6.0) > 0.2;
        if (y === 8 && leafEdge) continue;
        const r = Math.hypot(dx / 8.2, dz / 5.4);
        if (r >= 0.80 && r <= 1.02) {
          g.set(x, y, z, pineShade(x, y, z, 0.75), 'fabric');
        }
      }
    }
  }

  // Brass leaf clasp & leather tie straps centered on front chest (y = 11..12)
  for (let x = 8; x <= 11; x++) {
    g.set(x, 11, 2, furShade(x, 11, 2), 'fur');
    g.set(x, 12, 2, furShade(x, 12, 2), 'fur');
  }
  g.set(9, 11, 1, brassShade(9, 11, 1), 'brass');
  g.set(10, 11, 1, brassShade(10, 11, 1), 'brass');
  g.set(9, 12, 1, brassShade(9, 12, 1), 'brass');
  g.set(10, 12, 1, brassShade(10, 12, 1), 'brass');
  g.set(9, 13, 2, brassShade(9, 13, 2), 'brass');

  // Sculpted hollow 3D hood rising cleanly behind open neck collar (y = 13..21)
  for (let y = 13; y <= 21; y++) {
    const t = (y - 13) / 8;
    const hCz = cz + 1.0 + t * 2.2;
    const rxIn = clamp(3.3 * (1 - t * 0.65), 1.0, 3.3);
    const rzIn = clamp(3.0 * (1 - t * 0.60), 1.0, 3.0);
    const rxOut = rxIn + 1.35;
    const rzOut = rzIn + 1.45;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - hCz;
        // Open front face opening for head
        if (y <= 19 && dz < -1.0 && Math.abs(dx) < 2.6) continue;
        const rIn = Math.hypot(dx / rxIn, dz / rzIn);
        const rOut = Math.hypot(dx / rxOut, dz / rzOut);
        if ((y === 21 && rOut <= 0.9) || (rIn >= 1.0 && rOut <= 1.0)) {
          const isBrowTrim = dz < -0.2 && rIn < 1.25;
          g.set(x, y, z, isBrowTrim ? furShade(x, y, z) : pineShade(x, y, z, 0.5 + t * 0.3), isBrowTrim ? 'fur' : 'fabric');
        }
      }
    }
  }

  // Pointed hood tip trailing softly down the back
  g.set(9, 20, 12, pineShade(9, 20, 12, 0.6), 'fabric');
  g.set(10, 20, 12, pineShade(10, 20, 12, 0.6), 'fabric');
  g.set(9, 19, 13, pineShade(9, 19, 13, 0.4), 'fabric');
  g.set(10, 19, 13, pineShade(10, 19, 13, 0.4), 'fabric');

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    furnishingMeta,
    garmentMeta,
    GARMENT_DESCRIPTOR,
  });
  return { ...handle, grid: g, garmentMeta, GARMENT_DESCRIPTOR };
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  materialKeys: MATERIAL_KEYS,
  GARMENT_DESCRIPTOR,
  garmentMeta,
  atomicSpec,
  furnishingMeta,
  build,
});

export default entry;
