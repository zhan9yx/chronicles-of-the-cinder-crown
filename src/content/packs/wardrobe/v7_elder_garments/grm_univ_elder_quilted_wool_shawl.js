/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_quilted_wool_shawl.js
 * Wave V7-PRESET-04 Slice 1 - Elder Quilted Wool Shawl (hollow draped elliptical shell, +Z front)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_quilted_wool_shawl';
export const VOXEL_SIZE = 0.03125;
export const PACK_ID = 'pack_wardrobe_v7_elder_garments';
export const CATEGORY = 'garment';
export const SLOT = 'outer';

const DISPLAY_NAME_ZH = '长者夹棉羊毛披肩';
const DISPLAY_NAME_EN = 'Elder Quilted Wool Shawl';
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur', 'brass']);

export const fitSpec = Object.freeze({
  drapedShoulders: true,
  broochClasp: true,
});

export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['female', 'unisex']);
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
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']),
  bodyMask: Object.freeze(['shoulders', 'upper_chest', 'upper_back']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ primary: 0.014, trim: 0.016, clasp: 0.017 }),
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

function woolShade(x, y, z, cx, cz) {
  const quilt = Math.sin((x - cx) * 1.15 + y * 0.95) * Math.sin((x - cx) * 1.15 - y * 0.95) * 16;
  const fold = Math.sin(Math.atan2(z - cz, x - cx) * 7 + y * 0.14) * 10;
  const lift = (y / 18) * 14 + (z - cz) * 0.9;
  return rgb(118 + quilt + fold + lift, 62 + quilt * 0.6 + fold * 0.5 + lift * 0.6, 72 + quilt * 0.65 + fold * 0.55 + lift * 0.65);
}

function furTrimShade(x, y, z) {
  const puff = Math.sin(x * 1.4 + z * 1.2 + y * 0.8) * 13 + ((x * 3 + y + z) % 3) * 4;
  return rgb(216 + puff, 206 + puff * 0.94, 190 + puff * 0.88);
}

function brassShade(x, y, z) {
  const gleam = Math.sin(x * 1.8 + y * 1.4 + z * 0.9) * 18;
  return rgb(198 + gleam, 156 + gleam * 0.85, 74 + gleam * 0.5);
}

function buildGrid() {
  const W = 25, H = 20, D = 19;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 12, cz = 9;

  // Hollow draped V-point shoulder shawl grounded at y=0
  for (let y = 0; y <= 16; y += 1) {
    const t = y / 16;
    const rx = 11.0 - t * 4.8 - t * t * 0.6;
    const rz = 8.0 - t * 3.1 - t * t * 0.3;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const d = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);

        // V-point drape: rear and front center dip lower to y=0, sides arc up gently
        const frontWeight = z > cz ? 1 : 0.9;
        const vDip = Math.max(0, 1 - Math.abs(x - cx) / (rx * 0.95));
        const minHemY = Math.round((1 - vDip * frontWeight) * 5.0);
        if (y < minHemY) continue;

        const foldWave = Math.sin(angle * 8 + y * 0.16) * (1 - t * 0.55) * 0.08;
        const quiltRib = (Math.abs(Math.sin((x - cx) * 0.9 + y * 0.7)) > 0.75 && t > 0.12 && t < 0.88) ? 0.045 : 0;
        if (d > 1.0 + foldWave + quiltRib || d < 0.73) continue;

        // Narrow front split below the brooch clasp
        if (z > cz + 0.6 && y < 12 && Math.abs(x - cx) < (1.0 - t) * 2.1 + 0.5) continue;

        if (y === minHemY) {
          g.set(x, y, z, furTrimShade(x, y, z), 'fur');
        } else {
          g.set(x, y, z, woolShade(x, y, z, cx, cz), 'fabric');
        }
      }
    }
  }

  // +1-voxel proud fur collar edging around hollow neck opening (y=16..18)
  for (let y = 16; y <= 18; y += 1) {
    const rOut = y === 17 ? 6.4 : 5.7;
    const rIn = 3.6;
    for (let z = 3; z <= 15; z += 1) {
      for (let x = 5; x <= 19; x += 1) {
        const d = Math.hypot((x - cx) * 0.88, z - cz);
        if (d > rOut || d < rIn) continue;
        if (z > cz + 1.2 && y === 18 && Math.abs(x - cx) < 1.2) continue;
        g.set(x, y, z, furTrimShade(x, y, z), 'fur');
      }
    }
  }

  // +1-voxel proud brass front brooch clasp resting on upper chest (+Z)
  for (let y = 12; y <= 15; y += 1) {
    for (let x = cx - 2; x <= cx + 2; x += 1) {
      const dist = Math.hypot(x - cx, y - 13.5);
      if (dist > 2.2) continue;
      const t = y / 16;
      const rz = 8.0 - t * 3.1 - t * t * 0.3;
      const baseZ = Math.round(cz + rz * Math.sqrt(Math.max(0.1, 1 - Math.pow((x - cx) / (11.0 - t * 4.8), 2))));
      for (let dz = -1; dz <= 1; dz += 1) {
        const bz = baseZ + dz;
        if (bz >= 0 && bz < D) {
          if (dz === 1 && dist > 1.5) continue;
          g.set(x, y, bz, brassShade(x, y, bz), 'brass');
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
