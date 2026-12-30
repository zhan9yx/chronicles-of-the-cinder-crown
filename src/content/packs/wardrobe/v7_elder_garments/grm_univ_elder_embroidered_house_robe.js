/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_embroidered_house_robe.js
 * Wave V7-PRESET-04 Slice 1 - Elder Embroidered House Robe (hollow cozy ankle-length robe + fur cuffs/collar + silk borders, +Z front)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_embroidered_house_robe';
export const VOXEL_SIZE = 0.03125;
export const PACK_ID = 'pack_wardrobe_v7_elder_garments';
export const CATEGORY = 'garment';
export const SLOT = 'outfit';

const DISPLAY_NAME_ZH = '长者暖绣居家袍';
const DISPLAY_NAME_EN = 'Elder Embroidered House Robe';
const MATERIAL_KEYS = Object.freeze(['fabric', 'silk', 'fur']);

export const fitSpec = Object.freeze({
  ankleLength: true,
  softSash: true,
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
  clearanceByRegion: Object.freeze({ primary: 0.014, trim: 0.016, sash: 0.017 }),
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

function robeClothShade(x, y, z, cx, cz) {
  const fold = Math.sin(Math.atan2(z - cz, x - cx) * 8 + y * 0.07) * 10;
  const lift = (y / 40) * 14 + ((x + y + z) % 3) * 2;
  return rgb(118 + fold + lift * 0.8, 58 + fold * 0.55 + lift * 0.45, 52 + fold * 0.5 + lift * 0.4);
}

function silkEmbroideryShade(x, y, z) {
  const motif = ((x * 3 + y * 5) % 4 === 0) ? 28 : -8;
  return rgb(212 + motif * 0.7, 174 + motif * 0.65, 92 + motif * 0.4);
}

function shearlingShade(x, y, z) {
  const puff = Math.sin(x * 1.3 + y * 1.1 + z * 1.2) * 12;
  return rgb(224 + puff, 214 + puff * 0.94, 196 + puff * 0.86);
}

function stampHouseSleeve(g, sx, sy, sz, dx, dy, dz, len, rStart, rEnd) {
  for (let s = 0; s <= len; s += 1) {
    const f = s / len;
    const ox = sx + dx * s;
    const oy = sy + dy * s;
    const oz = sz + dz * s;
    const rOut = rStart + (rEnd - rStart) * f + (s >= len - 2 ? 0.55 : 0);
    const rIn = Math.max(1.2, rOut - 1.4);
    const minX = Math.max(0, Math.floor(ox - rOut - 1));
    const maxX = Math.min(g.dimX - 1, Math.ceil(ox + rOut + 1));
    const minY = Math.max(0, Math.floor(oy - rOut - 1));
    const maxY = Math.min(g.dimY - 1, Math.ceil(oy + rOut + 1));
    const minZ = Math.max(0, Math.floor(oz - rOut - 1));
    const maxZ = Math.min(g.dimZ - 1, Math.ceil(oz + rOut + 1));
    for (let y = minY; y <= maxY; y += 1) {
      for (let z = minZ; z <= maxZ; z += 1) {
        for (let x = minX; x <= maxX; x += 1) {
          const dist = Math.hypot(x - ox, (y - oy) * 0.95, z - oz);
          if (dist > rOut || dist < rIn) continue;
          if (s >= len - 2) {
            g.set(x, y, z, shearlingShade(x, y, z), 'fur');
          } else if (s === len - 3) {
            g.set(x, y, z, silkEmbroideryShade(x, y, z), 'silk');
          } else {
            g.set(x, y, z, robeClothShade(x, y, z, g.dimX / 2, g.dimZ / 2), 'fabric');
          }
        }
      }
    }
  }
}

function buildGrid() {
  const W = 29, H = 41, D = 21;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 14, cz = 10;

  // Cozy ankle-length hollow house robe (y=0..38)
  for (let y = 0; y <= 38; y += 1) {
    const t = y / 38;
    const rx = t < 0.56 ? 9.8 - t * 3.4 : 7.9 + (t - 0.56) * 0.9;
    const rz = t < 0.56 ? 7.2 - t * 2.2 : 5.95 + (t - 0.56) * 0.35;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const d = Math.hypot(dx, dz);
        const fold = Math.sin(Math.atan2(dz, dx) * 8) * (1 - t * 0.6) * 0.07;
        if (d > 1.0 + fold || d < 0.74) continue;

        if (z > cz + 1.0 && y >= 28 && Math.abs(x - cx) < (y - 27) * 0.38) continue;

        const isFrontBorder = z > cz + 1.5 && Math.abs(x - cx) <= 1.8 && y >= 2;
        const isHemTrim = y <= 1;
        const isSash = y >= 20 && y <= 22;
        if (isHemTrim) {
          g.set(x, y, z, shearlingShade(x, y, z), 'fur');
        } else if (isSash || isFrontBorder) {
          g.set(x, y, z, silkEmbroideryShade(x, y, z), 'silk');
        } else {
          g.set(x, y, z, robeClothShade(x, y, z, cx, cz), 'fabric');
        }
      }
    }
  }

  // +1-voxel proud knotted silk waist sash bow at front (+Z)
  for (let y = 19; y <= 22; y += 1) {
    for (let x = cx - 2; x <= cx + 2; x += 1) {
      const sz = Math.min(D - 1, Math.round(cz + 6.4) + 1);
      if (y === 20 || y === 21 || Math.abs(x - cx) <= 1) {
        g.set(x, y, sz - 1, silkEmbroideryShade(x, y, sz - 1), 'silk');
        g.set(x, y, sz, silkEmbroideryShade(x, y, sz), 'silk');
      }
    }
  }
  // Hanging sash ties curving down front
  for (let i = 0; i < 6; i += 1) {
    const ty = 19 - i;
    const sz = Math.min(D - 1, Math.round(cz + 6.6) + 1);
    g.set(cx - 1 - Math.floor(i / 3), ty, sz, silkEmbroideryShade(cx - 1, ty, sz), 'silk');
    g.set(cx + 1 + Math.floor(i / 3), ty, sz, silkEmbroideryShade(cx + 1, ty, sz), 'silk');
    g.set(cx - 1 - Math.floor(i / 3), ty, sz - 1, silkEmbroideryShade(cx - 1, ty, sz - 1), 'silk');
    g.set(cx + 1 + Math.floor(i / 3), ty, sz - 1, silkEmbroideryShade(cx + 1, ty, sz - 1), 'silk');
  }

  // Hollow shearling collar ring around neck opening (y=37..40)
  for (let y = 37; y <= 40; y += 1) {
    const rOut = y === 38 ? 5.6 : 5.0;
    const rIn = 3.2;
    for (let z = 4; z <= 16; z += 1) {
      for (let x = 9; x <= 19; x += 1) {
        const d = Math.hypot((x - cx) * 0.9, z - cz);
        if (d > rOut || d < rIn) continue;
        if (z > cz + 0.8 && Math.abs(x - cx) < 2.2) continue;
        g.set(x, y, z, shearlingShade(x, y, z), 'fur');
      }
    }
  }

  // Cozy sloped sleeves with silk band and plush fur cuffs
  stampHouseSleeve(g, cx - 7.5, 34.5, cz, -0.45, -0.89, 0.08, 16, 3.0, 2.7);
  stampHouseSleeve(g, cx + 7.5, 34.5, cz, 0.45, -0.89, 0.08, 16, 3.0, 2.7);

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
