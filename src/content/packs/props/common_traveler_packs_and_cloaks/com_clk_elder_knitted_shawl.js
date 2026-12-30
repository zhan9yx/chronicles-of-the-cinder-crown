/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_clk_elder_knitted_shawl.js
 * Wave COMMON-14 Slice 3 — Elder Fringed Knitted Shoulder Shawl (allowedAgeCohorts: ['middle_aged', 'elder'] ONLY)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_clk_elder_knitted_shawl';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';
export const HOST_SLOT = 'cloak_backpiece';

const DISPLAY_NAME_EN = 'Elder Fringed Knitted Shoulder Shawl';
const DISPLAY_NAME_ZH = '长者流苏针织披肩';
const MATERIAL_KEYS = Object.freeze(['fabric', 'brass', 'thatch']);

export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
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
    tags: Object.freeze(['garment', 'cloak', 'shawl', 'elder', 'knitted', 'fringed', 'common_everyday']),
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

function knitCol(x, y, z, accent = false) {
  const rib = (x % 2 === 0 ? 12 : -8) + Math.sin(y * 0.65) * 6;
  const tex = ((x * 3 + y * 5 + z * 2) % 3) * 3;
  if (accent) return rgb(156 + rib + tex, 118 + rib * 0.8 + tex, 114 + rib * 0.75 + tex);
  return rgb(124 + rib + tex, 112 + rib * 0.85 + tex, 108 + rib * 0.85 + tex);
}

function fringeCol(x, y, z) {
  const tw = ((x + y + z) % 3) * 10;
  return rgb(164 + tw, 146 + tw * 0.9, 128 + tw * 0.8);
}

function brassCol(x, y, z) {
  const hi = ((x + y + z) % 3) * 12;
  return rgb(198 + hi, 158 + hi * 0.8, 68 + hi * 0.5);
}

function buildGrid() {
  const W = 19, H = 13, D = 11;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 9, cz = 5;

  // Draped triangular/V-hem knitted shoulder shawl (hollow torso interior)
  for (let y = 2; y <= 11; y += 1) {
    const t = (y - 2) / 9; // 0 = V-hem waist, 1 = shoulder/neck
    const rx = 3.2 + t * 5.2; // widens upward into broad shoulder wrap
    const rz = 3.2 + t * 1.4;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
        if (d > 1.05 || d < 0.7) continue;

        // Open front V-neck wrap gap narrowing toward crossed front lapel
        if (z > cz + 0.5) {
          const openHalf = y >= 8 ? 1.8 : 2.3;
          if (Math.abs(x - cx) < openHalf && y >= 7) continue;
          if (Math.abs(x - cx) < 1.2 && y < 7) continue;
        }

        // Triangular back taper toward V-tip at bottom
        if (z <= cz + 0.5 && Math.abs(x - cx) > 2.4 + t * 6.0) continue;

        const isBorder = y === 3 || y === 10;
        g.set(x, y, z, knitCol(x, y, z, isBorder), 'fabric');
      }
    }
  }

  // Soft ribbed collar edge rolling at y=12
  for (let x = 5; x <= 13; x += 1) {
    g.set(x, 12, 2, knitCol(x, 12, 2, true), 'fabric');
    if (x <= 6 || x >= 12) {
      g.set(x, 12, 3, knitCol(x, 12, 3, true), 'fabric');
    }
  }

  // +1-voxel proud rib-knit vertical texture columns across upper back
  for (let y = 5; y <= 10; y += 1) {
    for (let x = 4; x <= 14; x += 2) {
      for (let z = 0; z < D; z += 1) {
        if (g.get(x, y, z) !== 0) {
          if (z - 1 >= 0) g.set(x, y, z - 1, knitCol(x, y, z - 1, y === 10), 'fabric');
          break;
        }
      }
    }
  }

  // Crossed front lapel wrap + brass shawl pin holding the front fold
  for (let x = 7; x <= 11; x += 1) {
    g.set(x, 6, 8, knitCol(x, 6, 8, true), 'fabric');
    g.set(x, 7, 8, knitCol(x, 7, 8, false), 'fabric');
  }
  g.set(9, 7, 9, brassCol(9, 7, 9), 'brass');
  g.set(8, 7, 9, brassCol(8, 7, 9), 'brass');
  g.set(10, 6, 9, brassCol(10, 6, 9), 'brass');

  // 3D hanging fringe tassels descending along the V-hem down to y=0
  for (let x = 4; x <= 14; x += 2) {
    for (let z = 0; z < D; z += 1) {
      let lowestY = -1;
      for (let y = 2; y <= 8; y += 1) {
        if (g.get(x, y, z) !== 0) {
          lowestY = y;
          break;
        }
      }
      if (lowestY >= 2) {
        const bottomY = Math.abs(x - cx) <= 2 ? 0 : Math.max(0, lowestY - 2);
        for (let y = bottomY; y < lowestY; y += 1) {
          g.set(x, y, z, fringeCol(x, y, z), 'thatch');
        }
      }
    }
  }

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
