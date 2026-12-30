/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_artisan_wool_coat.js
 * Wave V7-PRESET-04 Slice 1 - Elder Craftsman Heavy Wool Coat (hollow elliptical coat + fur patches/cuffs + brass buckles, +Z front)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_artisan_wool_coat';
export const VOXEL_SIZE = 0.03125;
export const PACK_ID = 'pack_wardrobe_v7_elder_garments';
export const CATEGORY = 'garment';
export const SLOT = 'outer';

const DISPLAY_NAME_ZH = '长者厚呢匠人长外套';
const DISPLAY_NAME_EN = 'Elder Craftsman Heavy Wool Coat';
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur', 'brass']);

export const fitSpec = Object.freeze({
  kneeLength: true,
  deepPockets: true,
});

export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['male', 'unisex']);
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
  clearanceByRegion: Object.freeze({ primary: 0.014, pockets: 0.016, trim: 0.016 }),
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

function heavyWoolShade(x, y, z, cx, cz) {
  const fold = Math.sin(Math.atan2(z - cz, x - cx) * 7 + y * 0.1) * 10;
  const grain = ((x * 5 + y * 3 + z * 7) % 5) * 2.5;
  const lift = (y / 30) * 12;
  return rgb(98 + fold * 0.7 + grain + lift, 82 + fold * 0.6 + grain + lift * 0.85, 62 + fold * 0.45 + grain + lift * 0.65);
}

function furReinforceShade(x, y, z) {
  const n = Math.sin(x * 1.4 + y * 1.1 + z * 1.3) * 11;
  return rgb(88 + n, 58 + n * 0.75, 38 + n * 0.55);
}

function brassShade(x, y, z) {
  const gleam = Math.sin(x * 1.7 + y * 1.3 + z * 1.1) * 16;
  return rgb(198 + gleam, 158 + gleam * 0.85, 72 + gleam * 0.5);
}

function stampArtisanSleeve(g, sx, sy, sz, dx, dy, dz, len, rStart, rEnd) {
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
    const isElbowPatch = s >= 6 && s <= 9;
    const isCuff = s >= len - 2;
    for (let y = minY; y <= maxY; y += 1) {
      for (let z = minZ; z <= maxZ; z += 1) {
        for (let x = minX; x <= maxX; x += 1) {
          const dist = Math.hypot(x - ox, (y - oy) * 0.96, z - oz);
          if (dist > rOut || dist < rIn) continue;
          if (isCuff || (isElbowPatch && z <= oz + 0.2)) {
            g.set(x, y, z, furReinforceShade(x, y, z), 'fur');
          } else {
            g.set(x, y, z, heavyWoolShade(x, y, z, g.dimX / 2, g.dimZ / 2), 'fabric');
          }
        }
      }
    }
  }
}

function buildGrid() {
  const W = 29, H = 31, D = 19;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 14, cz = 9;

  // Sturdy elliptical hollow knee-length coat body (y=0..28)
  for (let y = 0; y <= 28; y += 1) {
    const t = y / 28;
    const rx = t < 0.5 ? 9.1 - t * 1.4 : 8.4 + (t - 0.5) * 0.8;
    const rz = t < 0.5 ? 6.6 - t * 0.9 : 6.15 + (t - 0.5) * 0.25;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const d = Math.hypot(dx, dz);
        const wave = Math.sin(Math.atan2(dz, dx) * 7) * (1 - t * 0.55) * 0.065;
        if (d > 1.0 + wave || d < 0.72) continue;

        if (z > cz + 1.0 && y < 4 && Math.abs(x - cx) < 1.3) continue;
        if (z > cz + 1.0 && y >= 24 && Math.abs(x - cx) < (y - 23) * 0.55) continue;
        g.set(x, y, z, heavyWoolShade(x, y, z, cx, cz), 'fabric');
      }
    }
  }

  // Hollow collar band with fur trim top (y=28..30)
  for (let y = 28; y <= 30; y += 1) {
    const rOut = 5.1;
    const rIn = 3.2;
    for (let z = 4; z <= 14; z += 1) {
      for (let x = 9; x <= 19; x += 1) {
        const d = Math.hypot((x - cx) * 0.9, z - cz);
        if (d > rOut || d < rIn) continue;
        if (z > cz + 0.8 && Math.abs(x - cx) < 2.2) continue;
        g.set(x, y, z, y >= 29 ? furReinforceShade(x, y, z) : heavyWoolShade(x, y, z, cx, cz), y >= 29 ? 'fur' : 'fabric');
      }
    }
  }

  // +1-voxel proud deep hip patch pockets on front (+Z) with brass buckle rivets
  for (const side of [-1, 1]) {
    for (let y = 8; y <= 13; y += 1) {
      for (let px = 0; px <= 3; px += 1) {
        const x = cx + side * (3 + px);
        const t = y / 28;
        const rx = 9.1 - t * 1.4;
        const rz = 6.6 - t * 0.9;
        const baseZ = Math.round(cz + rz * Math.sqrt(Math.max(0.15, 1 - Math.pow((x - cx) / rx, 2))));
        const pz = Math.min(D - 1, baseZ + 1);
        g.set(x, y, baseZ, heavyWoolShade(x, y, baseZ, cx, cz), 'fabric');
        if (y === 12 || y === 13) {
          g.set(x, y, pz, furReinforceShade(x, y, pz), 'fur');
        } else {
          g.set(x, y, pz, heavyWoolShade(x, y, pz, cx, cz), 'fabric');
        }
        if (y === 12 && px === 1) {
          g.set(x, y, pz, brassShade(x, y, pz), 'brass');
        }
      }
    }
  }

  // Brass front strap buckles along chest/waist closure (+Z)
  for (const by of [11, 16, 21]) {
    const t = by / 28;
    const rz = t < 0.5 ? 6.6 - t * 0.9 : 6.15 + (t - 0.5) * 0.25;
    const bz = Math.min(D - 1, Math.round(cz + rz) + 1);
    for (let dx = -1; dx <= 1; dx += 1) {
      g.set(cx + dx, by, bz - 1, furReinforceShade(cx + dx, by, bz - 1), 'fur');
      g.set(cx + dx, by, bz, brassShade(cx + dx, by, bz), 'brass');
    }
  }

  // Sloped hollow cylindrical sleeves with fur elbow patches & cuffs
  stampArtisanSleeve(g, cx - 7.8, 25.5, cz, -0.45, -0.89, 0.08, 15, 3.1, 2.6);
  stampArtisanSleeve(g, cx + 7.8, 25.5, cz, 0.45, -0.89, 0.08, 15, 3.1, 2.6);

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
