/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_long_scholar_coat.js
 * Wave V7-PRESET-04 Slice 1 - Elder Long Scholar Coat (hollow elliptical knee-length coat + sloped sleeves, +Z front)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_long_scholar_coat';
export const VOXEL_SIZE = 0.03125;
export const PACK_ID = 'pack_wardrobe_v7_elder_garments';
export const CATEGORY = 'garment';
export const SLOT = 'outer';

const DISPLAY_NAME_ZH = '长者垂膝学者大衣';
const DISPLAY_NAME_EN = 'Elder Long Scholar Coat';
const MATERIAL_KEYS = Object.freeze(['fabric', 'brass', 'silk']);

export const fitSpec = Object.freeze({
  kneeLength: true,
  lapelCollar: true,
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
  requiredBones: Object.freeze(['chest', 'spine', 'pelvis', 'shoulder_l', 'shoulder_r', 'upper_arm_l', 'upper_arm_r']),
  bodyMask: Object.freeze(['torso', 'pelvis', 'thighs', 'arms']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ primary: 0.014, lapel: 0.016, buttons: 0.017 }),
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

function woolCoatShade(x, y, z, cx, cz) {
  const pleat = Math.sin(Math.atan2(z - cz, x - cx) * 8 + y * 0.08) * (y < 14 ? 12 : 6);
  const lift = (y / 32) * 14 + (z - cz) * 0.7;
  return rgb(44 + pleat * 0.6 + lift * 0.6, 56 + pleat * 0.7 + lift * 0.7, 78 + pleat + lift * 0.9);
}

function silkTrimShade(x, y, z) {
  const sheen = Math.sin(x * 0.9 + y * 0.6 + z * 0.8) * 12;
  return rgb(166 + sheen, 146 + sheen * 0.9, 108 + sheen * 0.65);
}

function brassShade(x, y, z) {
  const gleam = Math.sin(x * 1.6 + y * 1.2 + z * 1.0) * 16;
  return rgb(202 + gleam, 162 + gleam * 0.85, 76 + gleam * 0.5);
}

function stampHollowSleeve(g, sx, sy, sz, dx, dy, dz, len, rStart, rEnd) {
  for (let s = 0; s <= len; s += 1) {
    const f = s / len;
    const ox = sx + dx * s;
    const oy = sy + dy * s;
    const oz = sz + dz * s;
    const rOut = rStart + (rEnd - rStart) * f;
    const rIn = Math.max(1.2, rOut - 1.35);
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
            g.set(x, y, z, silkTrimShade(x, y, z), 'silk');
          } else {
            g.set(x, y, z, woolCoatShade(x, y, z, g.dimX / 2, g.dimZ / 2), 'fabric');
          }
        }
      }
    }
  }
}

function buildGrid() {
  const W = 29, H = 33, D = 19;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 14, cz = 9;

  // Hollow elliptical knee-length tailored coat body (y=0..29)
  for (let y = 0; y <= 29; y += 1) {
    const t = y / 29;
    // Slight A-line flare at hem, gently nipped waist, broad shoulders
    const rx = t < 0.55 ? 8.8 - t * 2.2 : 7.6 + (t - 0.55) * 1.1;
    const rz = t < 0.55 ? 6.4 - t * 1.2 : 5.7 + (t - 0.55) * 0.35;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const d = Math.hypot(dx, dz);
        const wave = Math.sin(Math.atan2(dz, dx) * 8) * (1 - t * 0.6) * 0.06;
        if (d > 1.0 + wave || d < 0.72) continue;

        // Open front coat vent below buttons and shallow V-neck cutout at top
        if (z > cz + 1.0) {
          if (y < 6 && Math.abs(x - cx) < 1.2) continue;
          if (y >= 22 && Math.abs(x - cx) < (y - 21) * 0.45) continue;
        }
        // Back walking vent at bottom center
        if (z < cz - 1.5 && y < 7 && Math.abs(x - cx) < 0.8) continue;

        // Silk inner facing strip along front center closure
        if (z > cz + 1.5 && y >= 6 && y <= 28 && Math.abs(x - cx) <= 1.2 && d < 0.84) {
          g.set(x, y, z, silkTrimShade(x, y, z), 'silk');
        } else {
          g.set(x, y, z, woolCoatShade(x, y, z, cx, cz), 'fabric');
        }
      }
    }
  }

  // Hollow standing collar ring around neck opening (y=29..32)
  for (let y = 29; y <= 32; y += 1) {
    const rOut = y === 32 ? 4.4 : 4.8;
    const rIn = 3.1;
    for (let z = 4; z <= 14; z += 1) {
      for (let x = 9; x <= 19; x += 1) {
        const d = Math.hypot((x - cx) * 0.9, z - cz);
        if (d > rOut || d < rIn) continue;
        if (z > cz + 0.5 && Math.abs(x - cx) < 2.1) continue;
        g.set(x, y, z, y === 32 ? silkTrimShade(x, y, z) : woolCoatShade(x, y, z, cx, cz), y === 32 ? 'silk' : 'fabric');
      }
    }
  }

  // +1-voxel proud notched lapels along V-neck (+Z)
  for (let y = 21; y <= 29; y += 1) {
    const spread = 1.6 + (y - 21) * 0.25;
    for (const side of [-1, 1]) {
      const lx = Math.round(cx + side * spread);
      const t = y / 29;
      const rz = 5.7 + (t - 0.55) * 0.35;
      const lz = Math.min(D - 1, Math.round(cz + rz * 0.95));
      g.set(lx, y, lz, silkTrimShade(lx, y, lz), 'silk');
      if (y === 27 || y === 28) {
        const notchX = lx + side;
        if (notchX >= 0 && notchX < W) g.set(notchX, y, lz, woolCoatShade(notchX, y, lz, cx, cz), 'fabric');
      }
    }
  }

  // +1-voxel proud brass buttons down front placket (+Z)
  for (const by of [9, 13, 17, 20]) {
    const t = by / 29;
    const rz = t < 0.55 ? 6.4 - t * 1.2 : 5.7 + (t - 0.55) * 0.35;
    const bz = Math.min(D - 1, Math.round(cz + rz) + 1);
    g.set(cx, by, bz - 1, brassShade(cx, by, bz - 1), 'brass');
    g.set(cx, by, bz, brassShade(cx, by, bz), 'brass');
  }

  // Sloped hollow cylindrical sleeves
  stampHollowSleeve(g, cx - 7.4, 26.5, cz, -0.46, -0.88, 0.08, 15, 3.0, 2.5);
  stampHollowSleeve(g, cx + 7.4, 26.5, cz, 0.46, -0.88, 0.08, 15, 3.0, 2.5);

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
