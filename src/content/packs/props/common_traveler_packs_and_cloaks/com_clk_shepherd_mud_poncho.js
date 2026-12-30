/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_clk_shepherd_mud_poncho.js
 * Wave COMMON-14 Slice 3 — Mud-Hemmed Heavy Shepherd Poncho (hollow diamond-drape wearable shell)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_clk_shepherd_mud_poncho';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';
export const HOST_SLOT = 'cloak_backpiece';

const DISPLAY_NAME_EN = 'Mud-Hemmed Heavy Shepherd Poncho';
const DISPLAY_NAME_ZH = '沾泥厚呢牧羊披毡';
const MATERIAL_KEYS = Object.freeze(['fabric', 'soil', 'thatch']);

export const allowedAgeCohorts = Object.freeze(['adult', 'middle_aged', 'elder']);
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
    tags: Object.freeze(['garment', 'cloak', 'poncho', 'shepherd', 'wool', 'common_everyday']),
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

function woolCol(x, y, z, band = 0) {
  const fold = Math.sin((x + z) * 0.65) * 10;
  const tex = ((x * 3 + y * 5 + z * 2) % 4) * 4;
  if (band === 1) return rgb(154 + fold + tex, 84 + fold * 0.6 + tex * 0.5, 52 + fold * 0.4);
  if (band === 2) return rgb(186 + fold + tex, 162 + fold * 0.8 + tex * 0.7, 118 + fold * 0.6);
  return rgb(126 + fold + tex, 112 + fold * 0.9 + tex * 0.8, 92 + fold * 0.75 + tex * 0.6);
}

function mudCol(x, y, z) {
  const clot = ((x * 7 + y * 3 + z * 5) % 5) * 5;
  return rgb(76 + clot, 58 + clot * 0.8, 40 + clot * 0.6);
}

function twineCol(x, y, z) {
  const tw = ((x + y + z) % 3) * 10;
  return rgb(162 + tw, 134 + tw * 0.8, 82 + tw * 0.55);
}

function buildGrid() {
  const W = 21, H = 16, D = 15;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 10, cz = 7;

  // Wide diamond-drape heavy wool shepherd poncho with open neck & hollow torso cavity
  for (let y = 0; y <= 14; y += 1) {
    const t = y / 14; // 0 = hem, 1 = shoulder/neck crest
    const rx = 9.8 - t * 3.8;
    const rz = 6.8 - t * 2.8;
    const thick = t > 0.72 ? 1.55 : 1.25;

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        // Diamond/octagonal blended poncho profile
        const ax = Math.abs(x - cx) / rx;
        const az = Math.abs(z - cz) / rz;
        const metric = 0.62 * (ax + az) + 0.38 * Math.hypot(ax, az);

        if (metric > 1.05) continue;
        // Hollow interior cavity for wearer torso
        const innerThreshold = 1.05 - (thick / Math.min(rx, rz));
        if (metric < innerThreshold && y < 13) continue;

        // Open central neck opening at top (y >= 13)
        if (y >= 13 && Math.hypot((x - cx) * 0.85, z - cz) < 2.3) continue;

        // Diamond front/back hem tips dip lower to y=0
        const frontBackPoint = Math.abs(x - cx) <= 3 && Math.abs(z - cz) >= rz - 2.2;
        if (y === 0 && !frontBackPoint && Math.abs(x - cx) < 7) continue;

        // Woven stripe border bands & mud-caked bottom hem
        const isMudHem = y <= 1 || (y === 2 && ((x * 3 + z * 5) % 3 === 0));
        if (isMudHem) {
          g.set(x, y, z, mudCol(x, y, z), 'soil');
        } else if (y === 3 || y === 6) {
          g.set(x, y, z, woolCol(x, y, z, y === 3 ? 1 : 2), 'fabric');
        } else {
          g.set(x, y, z, woolCol(x, y, z, 0), 'fabric');
        }
      }
    }
  }

  // +1-voxel raised neck collar roll & thatch drawstring tie
  for (let z = 4; z <= 10; z += 1) {
    for (let x = 7; x <= 13; x += 1) {
      const d = Math.hypot((x - cx) * 0.9, z - cz);
      if (d >= 2.1 && d <= 3.1) {
        g.set(x, 15, z, woolCol(x, 15, z, 2), 'fabric');
      }
    }
  }
  g.set(10, 14, 10, twineCol(10, 14, 10), 'thatch');
  g.set(9, 13, 11, twineCol(9, 13, 11), 'thatch');
  g.set(11, 13, 11, twineCol(11, 13, 11), 'thatch');

  // +1-voxel mud splatter clumps along lower hem edge
  for (let x = 3; x <= 17; x += 2) {
    for (let z = 0; z < D; z += 1) {
      if (g.get(x, 1, z) !== 0) {
        if (z - 1 >= 0 && g.get(x, 1, z - 1) === 0 && (x % 4 === 1)) {
          g.set(x, 1, z - 1, mudCol(x, 1, z - 1), 'soil');
        }
        break;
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
