/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_fringed_hearth_shawl.js
 * Wave V7-PRESET-04 Slice 1 - Elder Fringed Hearth Shawl (hollow draped wrap with 3D fringe tassels, +Z front)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_fringed_hearth_shawl';
export const VOXEL_SIZE = 0.03125;
export const PACK_ID = 'pack_wardrobe_v7_elder_garments';
export const CATEGORY = 'garment';
export const SLOT = 'outer';

const DISPLAY_NAME_ZH = '长者流苏暖绒披肩';
const DISPLAY_NAME_EN = 'Elder Fringed Hearth Shawl';
const MATERIAL_KEYS = Object.freeze(['fabric']);

export const fitSpec = Object.freeze({
  drapedShoulders: true,
  wovenBorder: true,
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
  clearanceByRegion: Object.freeze({ primary: 0.014, fringe: 0.016 }),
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

function hearthWeave(x, y, z, cx, cz, isBorder) {
  const fold = Math.sin(Math.atan2(z - cz, x - cx) * 9 + y * 0.12) * 11;
  const weave = ((x + y) % 2 === 0 ? 5 : -5) + (z - cz) * 0.8;
  if (isBorder) {
    const motif = ((x + z) % 3 === 0) ? 26 : -14;
    return rgb(168 + motif + fold * 0.5, 96 + motif * 0.5 + fold * 0.4, 48 + motif * 0.3 + fold * 0.3);
  }
  return rgb(148 + fold + weave, 108 + fold * 0.78 + weave * 0.8, 76 + fold * 0.58 + weave * 0.6);
}

function fringeShade(x, y, z) {
  const twist = Math.sin(x * 1.9 + z * 1.7 + y * 1.1) * 14;
  return rgb(176 + twist, 134 + twist * 0.82, 86 + twist * 0.6);
}

function buildGrid() {
  const W = 27, H = 20, D = 21;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 13, cz = 10;

  // Wide elliptical hollow woven hearth wrap above scalloped fringe (y=2..17)
  for (let y = 2; y <= 17; y += 1) {
    const t = (y - 2) / 15;
    const rx = 11.8 - t * 5.2 - t * t * 0.7;
    const rz = 8.8 - t * 3.6 - t * t * 0.4;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const d = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        const wave = Math.sin(angle * 10 + y * 0.14) * (1 - t * 0.5) * 0.095;
        if (d > 1.0 + wave || d < 0.74) continue;

        // Open +Z front overlap wrap V-opening
        if (z > cz + 0.5 && Math.abs(x - cx) < (1 - t) * 2.8 + (y > 14 ? 0.6 : 0.9)) continue;

        const isBorder = y <= 5 || y >= 15;
        g.set(x, y, z, hearthWeave(x, y, z, cx, cz, isBorder), 'fabric');
      }
    }
  }

  // 3D scalloped fringe tassels hanging continuously around the bottom hem (y=0..2)
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const rx = 11.8;
      const rz = 8.8;
      const dx = (x - cx) / rx;
      const dz = (z - cz) / rz;
      const d = Math.hypot(dx, dz);
      const angle = Math.atan2(dz, dx);
      const wave = Math.sin(angle * 10) * 0.095;
      if (d > 1.02 + wave || d < 0.80) continue;
      if (z > cz + 0.5 && Math.abs(x - cx) < 3.7) continue;

      const phase = ((x * 5 + z * 3) & 3);
      if (phase === 1) continue; // crisp gaps between dangling tassels
      const tipY = (phase === 0 || phase === 2) ? 0 : 1;
      for (let y = tipY; y <= 2; y += 1) {
        g.set(x, y, z, fringeShade(x, y, z), 'fabric');
      }
    }
  }

  // +1-voxel proud rolled collar wrap around neck opening (y=16..18)
  for (let y = 16; y <= 18; y += 1) {
    const rOut = y === 17 ? 6.5 : 5.9;
    const rIn = 3.8;
    for (let z = 3; z <= 17; z += 1) {
      for (let x = 5; x <= 21; x += 1) {
        const d = Math.hypot((x - cx) * 0.88, z - cz);
        if (d > rOut || d < rIn) continue;
        if (z > cz + 1.0 && Math.abs(x - cx) < 1.2) continue;
        g.set(x, y, z, hearthWeave(x, y, z, cx, cz, true), 'fabric');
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
