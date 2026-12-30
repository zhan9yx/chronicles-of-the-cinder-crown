/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_clk_burlap_rain_shawl.js
 * Wave COMMON-14 Slice 3 — Hooded Waxed-Burlap Rain Shawl (hollow shell with open hood cowl)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_clk_burlap_rain_shawl';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';
export const HOST_SLOT = 'cloak_backpiece';

const DISPLAY_NAME_EN = 'Hooded Waxed-Burlap Rain Shawl';
const DISPLAY_NAME_ZH = '兜帽蜡麻防雨披肩';
const MATERIAL_KEYS = Object.freeze(['thatch', 'glaze', 'brass']);

export const allowedAgeCohorts = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);

const REQUIRED_BONES = Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']);
const BODY_MASK = Object.freeze(['back_upper', 'shoulders']);
const CLEARANCE_BY_REGION = Object.freeze({ chest: 0.018, shoulders: 0.016, upper_back: 0.02 });

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: REQUIRED_BONES,
  bodyMask: BODY_MASK,
  shellOffsetMeters: 0.015,
  clearanceByRegion: CLEARANCE_BY_REGION,
});

export const GARMENT_DESCRIPTOR = garmentMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'cloak', 'shawl', 'rain', 'hooded', 'burlap', 'common_everyday']),
    mounts: Object.freeze(['cloak_backpiece', 'shoulders']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
});

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function burlapCol(x, y, z) {
  const coarse = ((x + y) % 2) * 8 + ((x * 5 + z * 3) % 4) * 4;
  return rgb(138 + coarse, 114 + coarse * 0.85, 76 + coarse * 0.65);
}

function waxedCol(x, y, z) {
  const sheen = Math.sin(x * 0.6 + y * 0.35 + z * 0.45) * 14 + ((x * 3 + y * 7) % 4) * 3;
  return rgb(104 + sheen, 86 + sheen * 0.9, 54 + sheen * 0.7);
}

function brassCol(x, y, z) {
  const hi = ((x + y + z) % 3) * 12;
  return rgb(196 + hi, 156 + hi * 0.8, 66 + hi * 0.5);
}

function buildGrid() {
  const W = 19, H = 19, D = 13;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 9, cz = 6;

  // Lower hollow burlap rain cape body (y=0..8)
  for (let y = 0; y <= 8; y += 1) {
    const t = y / 8;
    const rx = 8.4 - t * 1.4;
    const rz = 4.9 - t * 0.7;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
        const fold = Math.sin((x - cx) * 0.9) * (1 - t) * 0.1;
        if (d > 1.0 + fold || d < 0.73) continue;
        // Open front slit for wearer
        if (z > cz + 0.5 && Math.abs(x - cx) < 2.2 + (1 - t) * 1.6) continue;
        // Waxed oil-sheen glaze lower shoulder drips / trim
        const isWaxed = y === 0 || (y >= 7);
        g.set(x, y, z, isWaxed ? waxedCol(x, y, z) : burlapCol(x, y, z), isWaxed ? 'glaze' : 'thatch');
      }
    }
  }

  // Overlapped rain-shedding upper shoulder capelet tier (+1 voxel proud, y=6..12)
  for (let y = 6; y <= 12; y += 1) {
    const t = (y - 6) / 6;
    const rx = 8.9 - t * 4.4;
    const rz = 5.4 - t * 2.2;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
        if (d > 1.04 || d < 0.72) continue;
        if (z > cz + 0.6 && Math.abs(x - cx) < 1.8 + (1 - t) * 1.2) continue;
        // Overlapping scalloped wax-sealed rain tier
        if (y === 6 && Math.abs(x - cx) % 2 === 1) continue;
        const isGlaze = y >= 9 || (y <= 7 && (x + z) % 2 === 0);
        g.set(x, y, z, isGlaze ? waxedCol(x, y, z) : burlapCol(x, y, z), isGlaze ? 'glaze' : 'thatch');
      }
    }
  }

  // Sculpted 3D open hood cowl rising above shoulders (y=12..18)
  for (let y = 12; y <= 18; y += 1) {
    const t = (y - 12) / 6;
    const rx = 3.9 - t * 1.2;
    const rz = 4.2 - t * 0.9;
    const hcz = 5.4 - t * 1.2; // slight backward peak curve
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot((x - cx) / rx, (z - hcz) / rz);
        if (d > 1.06) continue;
        // Keep interior head cavity completely hollow (except closed crown peak)
        if (y < 18 && d < 0.66) continue;
        // Open front face aperture of the hood cowl
        if (y >= 13 && y <= 17 && z > hcz + 0.9 && Math.abs(x - cx) < 2.2) continue;
        const isGlaze = y >= 16 || z <= hcz - 2.0;
        g.set(x, y, z, isGlaze ? waxedCol(x, y, z) : burlapCol(x, y, z), isGlaze ? 'glaze' : 'thatch');
      }
    }
  }

  // Brass front throat clasp & chain bar bridging left/right collar lapels
  for (let x = 7; x <= 11; x += 1) {
    g.set(x, 11, 9, brassCol(x, 11, 9), 'brass');
  }
  g.set(9, 10, 9, brassCol(9, 10, 9), 'brass');
  g.set(7, 11, 8, brassCol(7, 11, 8), 'brass');
  g.set(11, 11, 8, brassCol(11, 11, 8), 'brass');

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(g0, pitch) {
  const W = Math.max(1, Math.ceil(g0.dimX / 2));
  const H = Math.max(1, Math.ceil(g0.dimY / 2));
  const D = Math.max(1, Math.ceil(g0.dimZ / 2));
  const g1 = grid(W, H, D, pitch);
  for (let y = 0; y < H; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        let picked = 0, matKey = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  picked = v & 0xffffff;
                  matKey = g0.materialKeys[((v >>> 24) & 0xff) - 1] || null;
                }
              }
            }
          }
        }
        if (picked && matKey) g1.set(x, y, z, picked, matKey);
      }
    }
  }
  g1.pruneFloatingVoxels();
  return g1;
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
  });
  return { ...handle, grid: g, furnishingMeta, garmentMeta };
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  hostSlot: HOST_SLOT,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  atomicSpec,
  furnishingMeta,
  garmentMeta,
  GARMENT_DESCRIPTOR,
  build,
});

export default entry;
