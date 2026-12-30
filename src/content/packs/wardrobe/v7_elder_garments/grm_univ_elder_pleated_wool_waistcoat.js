/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_pleated_wool_waistcoat.js
 * Wave V7-PRESET-04 Slice 1 - Elder Tailored Wool Waistcoat (sleeveless hollow shell + brass buttons + 6-connected pocket watch chain, +Z front)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_pleated_wool_waistcoat';
export const VOXEL_SIZE = 0.03125;
export const PACK_ID = 'pack_wardrobe_v7_elder_garments';
export const CATEGORY = 'garment';
export const SLOT = 'outer';

const DISPLAY_NAME_ZH = '长者暖呢长马甲';
const DISPLAY_NAME_EN = 'Elder Tailored Wool Waistcoat';
const MATERIAL_KEYS = Object.freeze(['fabric', 'brass']);

export const fitSpec = Object.freeze({
  pocketWatchChain: true,
});

export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['male']);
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
  requiredBones: Object.freeze(['chest', 'spine', 'pelvis']),
  bodyMask: Object.freeze(['torso', 'waist']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ primary: 0.014, lapel: 0.016, chain: 0.017 }),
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

function tweedShade(x, y, z, cx, cz) {
  const pleat = Math.sin((x - cx) * 1.45) * 9;
  const herringbone = ((x + y) % 2 === 0 ? 5 : -5) + (z - cz) * 0.7;
  const lift = (y / 21) * 12;
  return rgb(78 + pleat * 0.7 + herringbone + lift * 0.7, 70 + pleat * 0.65 + herringbone + lift * 0.65, 60 + pleat * 0.55 + herringbone + lift * 0.55);
}

function brassShade(x, y, z) {
  const gleam = Math.sin(x * 1.8 + y * 1.3 + z * 1.1) * 18;
  return rgb(206 + gleam, 166 + gleam * 0.85, 76 + gleam * 0.5);
}

function buildGrid() {
  const W = 21, H = 22, D = 15;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 10, cz = 7;

  // Sleeveless tailored hollow waistcoat shell (y=0..20)
  for (let y = 0; y <= 20; y += 1) {
    const t = y / 20;
    const rx = 7.4 + Math.sin(t * Math.PI) * 0.8 - (t > 0.72 ? (t - 0.72) * 1.6 : 0);
    const rz = 5.4 + Math.sin(t * Math.PI) * 0.6 - (t > 0.72 ? (t - 0.72) * 0.9 : 0);
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const d = Math.hypot(dx, dz);
        const pleatRelief = Math.sin((x - cx) * 1.15) * 0.04;
        if (d > 1.0 + pleatRelief || d < 0.68) continue;

        // Tailored pointed front hem notch (+Z bottom center)
        if (z > cz + 1.5 && y <= 1 && Math.abs(x - cx) < 1.3) continue;
        // Open deep armholes on left/right sides (y=11..19)
        if (y >= 11 && y <= 19 && Math.abs(x - cx) > 5.2 && Math.abs(z - cz) < 2.8) continue;
        // Deep front V-neck opening (+Z)
        if (z > cz + 0.8 && y >= 12 && Math.abs(x - cx) < (y - 11) * 0.44) continue;
        // Hollow back neck dip (-Z)
        if (z < cz - 1.0 && y >= 19 && Math.abs(x - cx) < 2.8) continue;

        g.set(x, y, z, tweedShade(x, y, z, cx, cz), 'fabric');
      }
    }
  }

  // +1-voxel proud V-lapels framing front neckline (+Z)
  for (let y = 12; y <= 20; y += 1) {
    const spread = 1.2 + (y - 12) * 0.34;
    const t = y / 20;
    const rz = 5.4 + Math.sin(t * Math.PI) * 0.6 - (t > 0.72 ? (t - 0.72) * 0.9 : 0);
    for (const side of [-1, 1]) {
      const lx = Math.round(cx + side * spread);
      const lz = Math.min(D - 1, Math.round(cz + rz * 0.96));
      if (lx >= 0 && lx < W) g.set(lx, y, lz, tweedShade(lx, y, lz, cx, cz), 'fabric');
    }
  }

  // +1-voxel proud brass buttons down center placket (+Z)
  for (const by of [3, 6, 9, 11]) {
    const t = by / 20;
    const rz = 5.4 + Math.sin(t * Math.PI) * 0.6;
    const bz = Math.min(D - 1, Math.round(cz + rz) + 1);
    g.set(cx, by, bz - 1, brassShade(cx, by, bz - 1), 'brass');
    g.set(cx, by, bz, brassShade(cx, by, bz), 'brass');
  }

  // Front left welt pocket (+Z, viewer right / +X) + 6-connected draped brass pocket-watch chain
  const chainZ = Math.min(D - 1, Math.round(cz + 6.0) + 1);
  // Pocket welt lip at y=6, x=13..15
  for (let px = 13; px <= 15; px += 1) {
    g.set(px, 6, chainZ - 1, tweedShade(px, 6, chainZ - 1, cx, cz), 'fabric');
  }
  // 6-connected draped brass chain from button at (10, 9) curving down to pocket at (14, 6)
  const chainPts = [
    [10, 9],
    [11, 9],
    [11, 8],
    [12, 8],
    [12, 7],
    [13, 7],
    [14, 7],
    [14, 6],
  ];
  for (const [px, py] of chainPts) {
    g.set(px, py, chainZ - 1, brassShade(px, py, chainZ - 1), 'brass');
    g.set(px, py, chainZ, brassShade(px, py, chainZ), 'brass');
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
