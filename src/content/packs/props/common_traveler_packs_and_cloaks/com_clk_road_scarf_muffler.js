/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_clk_road_scarf_muffler.js
 * COMMON-14 Slice 4: Coarse Homespun Road Muffler Scarf (粗织手纺旅途围巾).
 * - Rule #10 & Rule #11: allowedRaces strictly ['human'], hostSlot 'face_accessory'.
 * - Hollow neck opening, layered spiral wrap ridges, timber pin,
 *   and twin uneven fringed scarf tails hanging down the chest.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_clk_road_scarf_muffler';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';

const DISPLAY_NAME_EN = 'Coarse Homespun Road Muffler Scarf';
const DISPLAY_NAME_ZH = '粗织手纺旅途围巾';
const HOST_SLOT = 'face_accessory';
const MATERIAL_KEYS = Object.freeze(['fabric', 'timber']);
const ALLOWED_AGE_COHORTS = Object.freeze(['child', 'young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);

export const GARMENT_DESCRIPTOR = Object.freeze({
  id: ITEM_ID,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['neck', 'head', 'chest']),
  bodyMask: Object.freeze(['neck_collar']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ neck: 0.014, collar: 0.016 }),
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
  requiredBones: Object.freeze(['neck', 'head', 'chest']),
  bodyMask: Object.freeze(['neck_collar']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ neck: 0.014, collar: 0.016 }),
  materialKeys: MATERIAL_KEYS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'scarf', 'muffler', 'neck', 'common_everyday']),
    mounts: Object.freeze(['head', 'neck']),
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
              if (!pick || mk === 'timber') {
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

function woolShade(x, y, z, stripe) {
  const weave = ((x + y + z) & 1) === 0 ? 0.08 : -0.04;
  const n = Math.sin(x * 1.1 + y * 1.3 + z * 0.9) * 0.5 + 0.5;
  const baseA = mixHex(0x6e3a28, 0x9c553b, clamp(n * 0.75 + weave + 0.15, 0, 1));
  const baseB = mixHex(0x8c7b62, 0xc3b091, clamp(n * 0.7 + weave + 0.2, 0, 1));
  return stripe ? baseB : baseA;
}

function timberShade(x, y, z) {
  const n = Math.sin(x * 1.7 + y * 1.2 + z * 1.9) * 0.5 + 0.5;
  return mixHex(0x523620, 0x946840, clamp(n, 0, 1));
}

function buildGrid() {
  const W = 14;
  const H = 16;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));

  const cx = 6.5;
  const cz = 6.5;

  // Coiled hollow neck muffler wrap (y = 9..15)
  for (let y = 9; y <= 15; y++) {
    const spiral = Math.sin(y * 1.55) * 0.35;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const ridge = Math.sin(ang * 3.0 + y * 1.35) * 0.45;
        const rIn = Math.hypot(dx / (2.9 + spiral * 0.2), dz / (2.9 + spiral * 0.2));
        const rOut = Math.hypot(dx / (5.2 + ridge), dz / (5.2 + ridge));
        if (rIn >= 1.0 && rOut <= 1.0) {
          const isStripe = y === 10 || y === 13;
          g.set(x, y, z, woolShade(x, y, z, isStripe), 'fabric');
        }
      }
    }
  }

  // Twin uneven fringed scarf tails hanging down the front (-Z)
  // Left tail (longer, grounded to y = 0!)
  for (let y = 0; y <= 9; y++) {
    const sway = Math.round(Math.sin(y * 0.55) * 0.6);
    const zBase = y >= 7 ? 2 : 1;
    for (let x = 3 + sway; x <= 5 + sway; x++) {
      // Fringed bottom tips at y = 0
      if (y === 0 && x === 4 + sway) continue;
      const isStripe = y === 2 || y === 5 || y === 8;
      g.set(clamp(x, 0, W - 1), y, zBase, woolShade(x, y, zBase, isStripe), 'fabric');
      if (y >= 4) {
        g.set(clamp(x, 0, W - 1), y, zBase + 1, woolShade(x, y, zBase + 1, isStripe), 'fabric');
      }
    }
  }

  // Right tail (shorter, ending at y = 2)
  for (let y = 2; y <= 9; y++) {
    const sway = Math.round(Math.cos(y * 0.5) * 0.5);
    const zBase = y >= 7 ? 2 : 1;
    for (let x = 8 + sway; x <= 10 + sway; x++) {
      if (y === 2 && x === 9 + sway) continue;
      const isStripe = y === 4 || y === 7;
      g.set(clamp(x, 0, W - 1), y, zBase, woolShade(x, y, zBase, isStripe), 'fabric');
      if (y >= 5) {
        g.set(clamp(x, 0, W - 1), y, zBase + 1, woolShade(x, y, zBase + 1, isStripe), 'fabric');
      }
    }
  }

  // Carved timber toggle pin fastening front coil overlap
  for (let x = 5; x <= 8; x++) {
    g.set(x, 11, 0, timberShade(x, 11, 0), 'timber');
  }
  g.set(5, 12, 1, timberShade(5, 12, 1), 'timber');
  g.set(8, 12, 1, timberShade(8, 12, 1), 'timber');
  g.set(6, 11, 1, timberShade(6, 11, 1), 'timber');
  g.set(7, 11, 1, timberShade(7, 11, 1), 'timber');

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
