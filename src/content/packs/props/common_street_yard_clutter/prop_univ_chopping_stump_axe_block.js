/**
 * @file src/content/packs/props/common_street_yard_clutter/prop_univ_chopping_stump_axe_block.js
 * COMMON-10 standalone yard prop: Firewood Chopping Stump (劈柴厚树桩砧墩).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_chopping_stump_axe_block';
export const VOXEL_SIZE = 0.02;

const GRID_W = 38;
const GRID_H = 32;
const GRID_D = 38;
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'soil']);
const PRIMARY_MAT = 'timber';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'yard_clutter', 'stump', 'firewood']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'yard_clutter',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 877) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.90) << 8)
    | clampByte((base & 255) + d * 0.78);
}

function initGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  return g;
}

function downsample2x(src) {
  const dw = Math.max(2, Math.ceil(src.dimX / 2));
  const dh = Math.max(2, Math.ceil(src.dimY / 2));
  const dd = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = initGrid(dw, dh, dd, src.voxelSizeMeters * 2);
  for (let y = 0; y < dh; y += 1) {
    for (let z = 0; z < dd; z += 1) {
      for (let x = 0; x < dw; x += 1) {
        let bestHex = 0, bestMat = PRIMARY_MAT, bestScore = -1;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const mk = src.materialKeys[(cell >>> 24) - 1] || PRIMARY_MAT;
              const score = (mk !== PRIMARY_MAT ? 3 : 1) + (dy === 0 ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                bestHex = cell & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dst.set(x, y, z, bestHex, bestMat);
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildChoppingStumpGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  const cx = 16.5;
  const cz = 18.5;

  const barkDark = 0x4d3420;
  const barkMid = 0x6b492e;
  const ringLight = 0xd6b07d;
  const ringMid = 0xb88b58;
  const ringDark = 0x855d36;
  const soilDark = 0x4a3c30;
  const soilMid = 0x685443;

  // 1. Thick flared-root hardwood chopping block stump (y = 0..30)
  for (let y = 0; y <= 30; y += 1) {
    const t = y / 30;
    const flare = Math.pow(Math.max(0, 1 - t * 2.2), 1.8) * 4.2;
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const rootLobe = Math.max(0, Math.cos(ang * 5.0 + 0.4)) * flare;
        const barkFurrow = Math.sin(ang * 13.0) * 0.55;
        const maxR = 11.2 + rootLobe + barkFurrow;
        if (d > maxR) continue;

        // Genuine 1-to-2-voxel recessed V-shaped axe chop scars on top endgrain face
        if (y >= 28) {
          const scar1 = Math.abs((dx * 0.8 + dz * 0.6) - 1.5);
          const scar2 = Math.abs((dx * -0.5 + dz * 0.85) + 2.2);
          if (y === 30 && (scar1 < 1.35 || scar2 < 1.1)) continue;
          if (y === 29 && (scar1 < 0.65 || scar2 < 0.45)) continue;
        }

        const n = hash3(x, y, z, 881);
        const isTopEndgrain = y >= 27 && d < maxR - 1.1;
        if (isTopEndgrain) {
          const ring = Math.sin(d * 2.1);
          const col = ring > 0.4 ? ringLight : (ring < -0.45 ? ringDark : ringMid);
          g.set(x, y, z, jitterHex(col, (n - 0.5) * 14), 'endgrain');
        } else {
          const isFurrow = Math.sin(ang * 13.0) < -0.25;
          g.set(x, y, z, jitterHex(isFurrow ? barkDark : barkMid, (n - 0.5) * 18), 'timber');
        }
      }
    }
  }

  // 2. Grounded soil dirt & woodchip collar at minY === 0
  for (let z = 0; z < GRID_D; z += 1) {
    for (let x = 0; x < GRID_W; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d > 16.5) continue;
      const n = hash3(x, 0, z, 887);
      if (d < 13.5 || n > 0.35) {
        if (!g.get(x, 0, z)) g.set(x, 0, z, jitterHex(n > 0.55 ? soilMid : soilDark, (n - 0.5) * 16), 'soil');
        if (d < 14.5 && n > 0.6 && !g.get(x, 1, z)) {
          g.set(x, 1, z, jitterHex(soilMid, (n - 0.5) * 14), 'soil');
        }
      }
    }
  }

  // 3. Split firewood billet leaning propped against the +X side of the stump
  for (let i = 0; i <= 22; i += 1) {
    const t = i / 22;
    const bx = Math.round(31 - t * 4.5);
    const by = Math.round(1 + t * 18);
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -1; dx <= 2; dx += 1) {
        const wx = bx + dx, wz = Math.round(cz + 1 + dz);
        if (!g.inBounds(wx, by, wz)) continue;
        // Wedge cross-section (split flat face inward, bark arc outward)
        if (dx === 2 && Math.abs(dz) > 1) continue;
        const isBark = dx >= 1;
        const n = hash3(wx, by, wz, 907);
        g.set(wx, by, wz, jitterHex(isBark ? barkDark : ringLight, (n - 0.5) * 16), isBark ? 'timber' : 'endgrain');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildChoppingStumpGrid();
  const lod = Number(o.lodLevel ?? o.lod ?? 0);
  if (lod >= 1) g = downsample2x(g);
  return finish(ITEM_ID, g, o, {
    materialKeys: MATERIAL_KEYS,
  });
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  if (typeof idOrOpts === 'object' && idOrOpts) return buildVisual(idOrOpts);
  const opts = maybeOpts && typeof maybeOpts === 'object' ? { ...maybeCtx, ...maybeOpts } : (maybeCtx || {});
  return buildVisual(opts);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_props_common_street_yard_clutter',
  name: '劈柴厚树桩砧墩',
  nameEn: 'Firewood Chopping Stump',
  category: 'prop',
  subKind: 'yard_clutter',
  standardId: 'prop.yard',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  canonicalMaterialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  worldTags: Object.freeze(['prop', 'common_everyday', 'yard_clutter', 'stump', 'firewood']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
