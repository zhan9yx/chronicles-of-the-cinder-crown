/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_layered_linen_robe.js
 * Wave V7-PRESET-04 Slice 1 - Elder Layered Linen Robe (hollow ankle-length A-line robe + bell sleeves, +Z front)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_layered_linen_robe';
export const VOXEL_SIZE = 0.03125;
export const PACK_ID = 'pack_wardrobe_v7_elder_garments';
export const CATEGORY = 'garment';
export const SLOT = 'outfit';

const DISPLAY_NAME_ZH = '长者叠领亚麻长袍';
const DISPLAY_NAME_EN = 'Elder Layered Linen Robe';
const MATERIAL_KEYS = Object.freeze(['fabric', 'silk']);

export const fitSpec = Object.freeze({
  ankleLength: true,
  wideSleeves: true,
});

export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: SLOT,
  hostSlot: SLOT,
  targetStandard: 'teardown_v7_option3',
  fitSpec,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['chest', 'spine', 'pelvis', 'shoulder_l', 'shoulder_r', 'upper_arm_l', 'upper_arm_r', 'thigh_l', 'thigh_r']),
  bodyMask: Object.freeze(['torso', 'pelvis', 'thighs', 'calves', 'arms']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ primary: 0.014, collar: 0.016, sash: 0.017 }),
});

export const GARMENT_DESCRIPTOR = garmentMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', SLOT, 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze([SLOT]),
  }),
});

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function linenShade(x, y, z, cx, cz) {
  const fold = Math.sin(Math.atan2(z - cz, x - cx) * 9 + y * 0.06) * (y < 20 ? 13 : 7);
  const weave = ((x + y) % 2 === 0 ? 4 : -4) + (y / 40) * 14;
  return rgb(206 + fold + weave, 196 + fold * 0.94 + weave * 0.9, 174 + fold * 0.8 + weave * 0.78);
}

function silkTrimShade(x, y, z) {
  const sheen = Math.sin(x * 0.8 + y * 0.6 + z * 0.7) * 14;
  return rgb(84 + sheen * 0.7, 118 + sheen * 0.9, 134 + sheen);
}

function stampBellSleeve(g, sx, sy, sz, dx, dy, dz, len, rStart, rEnd) {
  for (let s = 0; s <= len; s += 1) {
    const f = s / len;
    const ox = sx + dx * s;
    const oy = sy + dy * s;
    const oz = sz + dz * s;
    const rOut = rStart + (rEnd - rStart) * (f * f * 0.7 + f * 0.3);
    const rIn = Math.max(1.2, rOut - 1.35);
    const minX = Math.max(0, Math.floor(ox - rOut - 1));
    const maxX = Math.min(g.dimX - 1, Math.ceil(ox + rOut + 1));
    const minY = Math.max(0, Math.floor(oy - rOut - 1));
    const maxY = Math.min(g.dimY - 1, Math.ceil(oy + rOut + 1));
    const minZ = Math.max(0, Math.floor(oz - rOut - 1));
    const maxZ = Math.min(g.dimZ - 1, Math.ceil(oz + rOut + 1));
    const isTrim = s >= len - 2;
    for (let y = minY; y <= maxY; y += 1) {
      for (let z = minZ; z <= maxZ; z += 1) {
        for (let x = minX; x <= maxX; x += 1) {
          const dist = Math.hypot(x - ox, (y - oy) * 0.92, z - oz);
          if (dist > rOut || dist < rIn) continue;
          if (isTrim) {
            g.set(x, y, z, silkTrimShade(x, y, z), 'silk');
          } else {
            g.set(x, y, z, linenShade(x, y, z, g.dimX / 2, g.dimZ / 2), 'fabric');
          }
        }
      }
    }
  }
}

function buildGrid() {
  const W = 31, H = 41, D = 21;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 15, cz = 10;

  // Flowing ankle-length A-line hollow linen robe (y=0..38)
  for (let y = 0; y <= 38; y += 1) {
    const t = y / 38;
    const rx = t < 0.62 ? 10.6 - t * 4.6 : 7.75 + (t - 0.62) * 1.4;
    const rz = t < 0.62 ? 7.6 - t * 3.0 : 5.75 + (t - 0.62) * 0.6;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const d = Math.hypot(dx, dz);
        const pleat = Math.sin(Math.atan2(dz, dx) * 9) * (1 - t * 0.65) * 0.085;
        if (d > 1.0 + pleat || d < 0.76) continue;

        // Open crossover V-neck at top front (+Z)
        if (z > cz + 1.0 && y >= 27 && Math.abs(x - cx) < (y - 26) * 0.36) continue;

        const isHemTrim = y <= 1;
        const isSash = y >= 21 && y <= 23;
        if (isHemTrim || isSash) {
          g.set(x, y, z, silkTrimShade(x, y, z), 'silk');
        } else {
          g.set(x, y, z, linenShade(x, y, z, cx, cz), 'fabric');
        }
      }
    }
  }

  // +1-voxel proud silk crossover collar layers on front (+Z) and neck ring (y=26..39)
  for (let y = 24; y <= 38; y += 1) {
    const t = y / 38;
    const rx = t < 0.62 ? 10.6 - t * 4.6 : 7.75 + (t - 0.62) * 1.4;
    const rz = t < 0.62 ? 7.6 - t * 3.0 : 5.75 + (t - 0.62) * 0.6;
    if (y >= 24 && y <= 37) {
      const diagX = cx - 2.2 + (y - 24) * 0.36;
      const diagX2 = cx + 2.2 - (y - 24) * 0.28;
      for (const tx of [Math.round(diagX), Math.round(diagX2)]) {
        if (tx < 0 || tx >= W) continue;
        const normX = Math.max(-0.92, Math.min(0.92, (tx - cx) / rx));
        const lz = Math.min(D - 1, Math.round(cz + rz * Math.sqrt(1 - normX * normX)) + 1);
        g.set(tx, y, lz - 1, silkTrimShade(tx, y, lz - 1), 'silk');
        g.set(tx, y, lz, silkTrimShade(tx, y, lz), 'silk');
      }
    }
  }

  // Hollow neck collar rim (y=38..40)
  for (let y = 38; y <= 40; y += 1) {
    const rOut = y === 40 ? 4.4 : 4.9;
    const rIn = 3.2;
    for (let z = 5; z <= 15; z += 1) {
      for (let x = 10; x <= 20; x += 1) {
        const d = Math.hypot((x - cx) * 0.9, z - cz);
        if (d > rOut || d < rIn) continue;
        if (z > cz + 0.8 && Math.abs(x - cx) < 2.2) continue;
        g.set(x, y, z, silkTrimShade(x, y, z), 'silk');
      }
    }
  }

  // Wide bell hollow sleeves
  stampBellSleeve(g, cx - 7.8, 34.5, cz, -0.46, -0.88, 0.06, 17, 3.0, 4.1);
  stampBellSleeve(g, cx + 7.8, 34.5, cz, 0.46, -0.88, 0.06, 17, 3.0, 4.1);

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
    garmentMeta,
  });
  return { ...handle, grid: g, garmentMeta };
}

export const buildVisual = build;
export const createInstance = build;

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  slot: SLOT,
  hostSlot: SLOT,
  targetStandard: 'teardown_v7_option3',
  voxelSizeMeters: VOXEL_SIZE,
  fitSpec,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  atomicSpec,
  garmentMeta,
  GARMENT_DESCRIPTOR,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
