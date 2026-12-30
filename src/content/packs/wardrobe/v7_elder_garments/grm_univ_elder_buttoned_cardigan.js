/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_buttoned_cardigan.js
 * Wave V7-PRESET-04 Slice 1 - Elder Buttoned Wool Cardigan (hollow hip-length ribbed knit + shawl collar + timber buttons, +Z front)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_buttoned_cardigan';
export const VOXEL_SIZE = 0.03125;
export const PACK_ID = 'pack_wardrobe_v7_elder_garments';
export const CATEGORY = 'garment';
export const SLOT = 'outer';

const DISPLAY_NAME_ZH = '长者排扣针织开衫';
const DISPLAY_NAME_EN = 'Elder Buttoned Wool Cardigan';
const MATERIAL_KEYS = Object.freeze(['fabric', 'timber']);

export const fitSpec = Object.freeze({
  hipLength: true,
  woodButtons: true,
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
  bodyMask: Object.freeze(['torso', 'pelvis', 'arms']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ primary: 0.014, collar: 0.016, buttons: 0.017 }),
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

function knitShade(x, y, z, isRibbed) {
  const rib = Math.sin(x * 1.9 + z * 1.4) * (isRibbed ? 14 : 9);
  const row = (y % 2 === 0 ? 4 : -4) + (y / 22) * 10;
  return rgb(88 + rib * 0.7 + row, 108 + rib * 0.85 + row, 82 + rib * 0.6 + row * 0.8);
}

function timberButtonShade(x, y, z) {
  const grain = Math.sin(x * 1.4 + y * 1.8) * 12;
  return rgb(126 + grain, 84 + grain * 0.75, 48 + grain * 0.5);
}

function stampKnitSleeve(g, sx, sy, sz, dx, dy, dz, len, rStart, rEnd) {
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
    const isCuff = s >= len - 2;
    for (let y = minY; y <= maxY; y += 1) {
      for (let z = minZ; z <= maxZ; z += 1) {
        for (let x = minX; x <= maxX; x += 1) {
          const dist = Math.hypot(x - ox, (y - oy) * 0.96, z - oz);
          if (dist > rOut || dist < rIn) continue;
          g.set(x, y, z, knitShade(x, y, z, isCuff), 'fabric');
        }
      }
    }
  }
}

function buildGrid() {
  const W = 29, H = 23, D = 17;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 14, cz = 8;

  // Hollow hip-length ribbed knit cardigan body (y=0..20)
  for (let y = 0; y <= 20; y += 1) {
    const t = y / 20;
    const rx = 8.4 + Math.sin(t * Math.PI) * 0.7 - (t > 0.75 ? (t - 0.75) * 2.0 : 0);
    const rz = 5.9 + Math.sin(t * Math.PI) * 0.5 - (t > 0.75 ? (t - 0.75) * 1.1 : 0);
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const d = Math.hypot(dx, dz);
        const ribRelief = Math.sin(Math.atan2(dz, dx) * 14) * 0.04;
        if (d > 1.0 + ribRelief || d < 0.72) continue;

        // Deep V-neck cardigan opening at top front (+Z)
        if (z > cz + 1.0 && y >= 13 && Math.abs(x - cx) < (y - 12) * 0.48) continue;
        g.set(x, y, z, knitShade(x, y, z, y <= 2), 'fabric');
      }
    }
  }

  // +1-voxel proud shawl collar around V-neck & back neck (y=13..21, zero y=22 antenna prongs)
  for (let y = 13; y <= 21; y += 1) {
    const spread = 1.1 + (Math.min(y, 20) - 13) * 0.35;
    for (const side of [-1, 1]) {
      const lx = Math.round(cx + side * spread);
      const t = Math.min(1, y / 20);
      const rz = 5.9 + Math.sin(t * Math.PI) * 0.5;
      const lz = Math.min(D - 1, Math.round(cz + rz * 0.96));
      if (y <= 19) {
        if (lx >= 0 && lx < W) g.set(lx, y, lz, knitShade(lx, y, lz, true), 'fabric');
      } else {
        // Slope upper front shawl lapel tips smoothly into collar roll (y=20..21)
        const baseLz = Math.min(D - 1, Math.round(cz + 5.7));
        if (lx >= 0 && lx < W) {
          g.set(lx, y, baseLz - 1, knitShade(lx, y, baseLz - 1, true), 'fabric');
          if (y === 20) g.set(lx, y, baseLz, knitShade(lx, y, baseLz, true), 'fabric');
        }
      }
    }
    if (y >= 20) {
      for (let z = 2; z <= 14; z += 1) {
        for (let x = 9; x <= 19; x += 1) {
          const dx = (x - cx) * 0.9;
          const dz = z - cz;
          const d = Math.hypot(dx, dz * (z > cz ? 0.85 : 1.0));
          if (d > 5.4 || d < 3.0) continue;
          if (z > cz + 0.5 && Math.abs(x - cx) < (y === 21 ? 2.5 : 2.3)) continue;
          g.set(x, y, z, knitShade(x, y, z, true), 'fabric');
        }
      }
      // Guarantee continuous collar-to-lapel bridge through z=13..14 at both sides of V-opening
      for (const side of [-1, 1]) {
        const bx = cx + side * 3;
        for (let z = 11; z <= (y === 20 ? 14 : 13); z += 1) {
          if (z < D) g.set(bx, y, z, knitShade(bx, y, z, true), 'fabric');
        }
      }
    }
  }

  // +1-voxel proud front knit hip pockets (+Z)
  for (const side of [-1, 1]) {
    for (let y = 3; y <= 7; y += 1) {
      for (let px = 0; px <= 3; px += 1) {
        const x = cx + side * (3 + px);
        const rx = 8.4 + Math.sin((y / 20) * Math.PI) * 0.7;
        const rz = 5.9 + Math.sin((y / 20) * Math.PI) * 0.5;
        const baseZ = Math.round(cz + rz * Math.sqrt(Math.max(0.15, 1 - Math.pow((x - cx) / rx, 2))));
        const pz = Math.min(D - 1, baseZ + 1);
        g.set(x, y, baseZ, knitShade(x, y, baseZ, true), 'fabric');
        g.set(x, y, pz, knitShade(x, y, pz, y === 7), 'fabric');
      }
    }
  }

  // +1-voxel proud carved timber toggle buttons down front placket (+Z)
  for (const by of [3, 6, 9, 12]) {
    const t = by / 20;
    const rz = 5.9 + Math.sin(t * Math.PI) * 0.5;
    const bz = Math.min(D - 1, Math.round(cz + rz) + 1);
    g.set(cx, by, bz - 1, timberButtonShade(cx, by, bz - 1), 'timber');
    g.set(cx, by, bz, timberButtonShade(cx, by, bz), 'timber');
  }

  // Sloped hollow ribbed knit sleeves
  stampKnitSleeve(g, cx - 7.5, 18.0, cz, -0.45, -0.89, 0.08, 13, 2.9, 2.4);
  stampKnitSleeve(g, cx + 7.5, 18.0, cz, 0.45, -0.89, 0.08, 13, 2.9, 2.4);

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
