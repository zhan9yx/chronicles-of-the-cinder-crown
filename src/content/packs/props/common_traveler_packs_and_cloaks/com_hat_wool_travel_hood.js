/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_hat_wool_travel_hood.js
 * Wave COMMON-14 Slice 5: Linen-Lined Brown Wool Cowl Hood (亚麻里衬褐呢兜帽)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_hat_wool_travel_hood';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';
export const HOST_SLOT = 'headwear_hat';
export const MATERIAL_KEYS = Object.freeze(['fabric', 'brass']);
export const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
export const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
export const ALLOWED_RACES = Object.freeze(['human']);

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  name: '亚麻里衬褐呢兜帽',
  nameEn: 'Linen-Lined Brown Wool Cowl Hood',
  category: CATEGORY,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  requiredBones: Object.freeze(['head']),
  bodyMask: Object.freeze(['scalp_crown']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ crown: 0.015, temples: 0.014 }),
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

export const GARMENT_DESCRIPTOR = garmentMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['head']),
    tags: Object.freeze(['common_14', 'garment', 'headwear_hat', 'common_everyday']),
  }),
});

function shade(hex, d) {
  const r = Math.max(0, Math.min(255, ((hex >>> 16) & 0xff) + d));
  const g = Math.max(0, Math.min(255, ((hex >>> 8) & 0xff) + Math.round(d * 0.94)));
  const b = Math.max(0, Math.min(255, (hex & 0xff) + Math.round(d * 0.88)));
  return (r << 16) | (g << 8) | b;
}

function downsampleLod1(src, pitch) {
  const dX = Math.max(1, Math.ceil(src.dimX / 2));
  const dY = Math.max(1, Math.ceil(src.dimY / 2));
  const dZ = Math.max(1, Math.ceil(src.dimZ / 2));
  const out = grid(dX, dY, dZ, pitch);
  for (let y = 0; y < dY; y += 1) {
    for (let z = 0; z < dZ; z += 1) {
      for (let x = 0; x < dX; x += 1) {
        let picked = 0;
        let mat = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
                if (v) {
                  picked = v & 0xffffff;
                  mat = src.materialKeys[(v >>> 24) - 1] || 'fabric';
                }
              }
            }
          }
        }
        if (mat) out.set(x, y, z, picked, mat);
      }
    }
  }
  return out;
}

function buildGrid() {
  const W = 16;
  const H = 14;
  const D = 18;
  const g = grid(W, H, D, VOXEL_SIZE);

  const WOOL = 0x5c4332;
  const WOOL_DARK = 0x423023;
  const LINEN_OAT = 0xcbbba0;
  const BRASS = 0xc59a45;

  const cx = 7.5;
  const cz = 9.0;

  // 1) Draped shoulder gorget skirt grounded at y=0..3 with hollow neck cavity
  for (let y = 0; y <= 3; y += 1) {
    const outerRx = 6.2 - y * 0.55;
    const outerRz = 5.6 - y * 0.5;
    const innerR = 3.2 - y * 0.1;
    for (let z = 2; z <= 15; z += 1) {
      for (let x = 1; x <= 14; x += 1) {
        const dx = (x - cx) / outerRx;
        const dz = (z - cz) / outerRz;
        const rNorm = Math.hypot(dx, dz);
        const rIn = Math.hypot(x - cx, z - cz);
        if (rNorm > 1.0 || rIn < innerR) continue;
        // Scalloped drape pleats around lower shoulder hem
        const ang = Math.atan2(z - cz, x - cx);
        const pleat = Math.round(Math.sin(ang * 7.0) * 9 + (y - 1.5) * 3);
        const col = rNorm > 0.88 && y === 0 ? shade(WOOL_DARK, pleat - 6) : shade(WOOL, pleat);
        g.set(x, y, z, col, 'fabric');
      }
    }
  }

  // Proud brass throat button & clasp tab on front center (+Z) at y=2..3
  g.set(7, 2, 14, shade(BRASS, 14), 'brass');
  g.set(8, 2, 14, shade(BRASS, 6), 'brass');
  g.set(7, 3, 13, shade(WOOL_DARK, 4), 'fabric');
  g.set(8, 3, 13, shade(WOOL_DARK, 4), 'fabric');

  // 2) Hollow cowl hood with softly rounded multi-step domed crown & OPEN FRONT FACE CAVITY (y=4..13)
  for (let y = 4; y <= 13; y += 1) {
    const t = (y - 4) / 9;
    const domeFactor = y <= 8 ? 1.0 : Math.sqrt(Math.max(0.08, 1.0 - Math.pow((y - 8) / 5.2, 2)));
    const outerR = (y <= 8 ? 4.65 - (y - 4) * 0.08 : 4.35 * domeFactor);
    const innerR = y >= 12 ? 0 : Math.max(0, outerR - 1.35);
    const rearShift = -t * 1.4;

    for (let z = 2; z <= 14; z += 1) {
      for (let x = 2; x <= 13; x += 1) {
        const dx = x - cx;
        const dz = z - (cz + rearShift);
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        if (y < 12 && r < innerR) continue;

        // Open front face window on +Z side (arched over brow, curving down cheeks)
        const browArchY = 10.2 - (dx * dx) * 0.16;
        const isFaceWindow = y >= 4 && y < browArchY && z >= 10.2 && Math.abs(dx) <= 2.95;
        if (isFaceWindow) continue;

        const nearArch = Math.abs(y - browArchY) <= 1.05 && z >= 9.4 && Math.abs(dx) <= 3.6;
        const isCheekTrim = y >= 4 && y <= 10 && z >= 9.4 && z < 11.4 && Math.abs(dx) >= 2.75 && Math.abs(dx) <= 3.95;
        const fold = Math.round(Math.sin(Math.atan2(dz, dx) * 5.0 + y * 0.6) * 8);

        if (nearArch || isCheekTrim) {
          g.set(x, y, z, shade(LINEN_OAT, fold), 'fabric');
        } else {
          g.set(x, y, z, shade(y >= 11 ? WOOL_DARK : WOOL, fold), 'fabric');
        }
      }
    }
  }

  // 3) Tapered rear liripipe hood point draping steeply & naturally down the rear nape (-Z)
  let lPrevY = 9, lPrevZ = 4;
  for (let s = 0; s <= 7; s += 1) {
    const py = 9 - s;
    const pz = Math.max(2, 4 - Math.floor((s + 1) / 3));
    const halfW = s <= 2 ? 1.5 : (s <= 5 ? 1.0 : 0.4);
    for (let x = Math.ceil(cx - halfW); x <= Math.floor(cx + halfW); x += 1) {
      g.set(x, py, pz, shade(WOOL_DARK, (s % 2) * 6 - 3), 'fabric');
      g.set(x, py, pz + 1, shade(WOOL, -4), 'fabric');
      if (pz !== lPrevZ) g.set(x, lPrevY, pz, shade(WOOL_DARK, -5), 'fabric');
    }
    lPrevY = py;
    lPrevZ = pz;
  }

  g.pruneFloatingVoxels?.();
  return g;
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

export function buildVisual(opts = {}, ctx = {}) {
  return build(ITEM_ID, opts, ctx);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const ASSET_ENTRY = Object.freeze({
  ...garmentMeta,
  garmentMeta,
  GARMENT_DESCRIPTOR,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([entry]);
export default entry;
