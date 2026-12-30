/**
 * @file src/content/packs/wardrobe/v7_child_garments/grm_univ_kid_pleated_skirt.js
 * Wave V7-PRESET-03 Slice 3 — Child Pleated Cloth Skirt (hollow radial box-pleated shell)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_pleated_skirt';
export const VOXEL_SIZE = 0.03125;
export const PACK_ID = 'pack_wardrobe_v7_child_garments';
export const CATEGORY = 'garment';
export const SLOT = 'legs';

const DISPLAY_NAME_ZH = '童装百褶素布裙';
const DISPLAY_NAME_EN = 'Child Pleated Cloth Skirt';
const MATERIAL_KEYS = Object.freeze(['fabric']);

export const fitSpec = Object.freeze({
  proportionClass: 'child_skirt_knee',
  softHem: true,
});

export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['female']);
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
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh_l', 'thigh_r']),
  bodyMask: Object.freeze(['waist_hip', 'thighs']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ primary: 0.014, trim: 0.016 }),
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

function skirtCol(ang, y, ridge = false, trim = false) {
  if (trim) return rgb(198, 184, 156);
  const fold = ridge ? 12 : -10;
  const grad = (y / 12) * 8 + Math.sin(ang * 2) * 4;
  return rgb(84 + fold + grad, 108 + fold + grad * 0.9, 134 + fold * 1.1 + grad);
}

function buildGrid() {
  const W = 19, H = 13, D = 19;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 9, cz = 9;

  // Open hollow waist ring expanding into 3D radial box-pleated knee-length child skirt
  for (let y = 0; y <= 12; y += 1) {
    const t = y / 12; // 0 = flared hem, 1 = fitted waistband
    const rBase = 7.8 - t * 3.1;
    const isWaist = y >= 11;
    const isHemTrim = y === 1;

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);

        // 12 radial box pleats flaring +1 voxel proud below the waistband
        const pleatPhase = Math.sin(ang * 12);
        const pleatOut = isWaist ? 0 : (pleatPhase > 0.15 ? 0.65 : -0.35) * (1 - t * 0.55);
        const rOut = rBase + pleatOut;
        const rIn = rBase - 1.35;

        if (d > rOut || d < rIn) continue;
        g.set(x, y, z, skirtCol(ang, y, pleatPhase > 0.15, isHemTrim || y === 12), 'fabric');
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
