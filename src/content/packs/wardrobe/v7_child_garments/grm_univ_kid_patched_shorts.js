import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_patched_shorts';
export const VOXEL_SIZE = 0.03125;
const CATEGORY = 'garment';
const SLOT = 'legs';
const PACK_ID = 'pack_wardrobe_v7_child_garments';
const TARGET_STANDARD = 'teardown_v7_option3';
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur']);

export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'unisex']);
export const allowedRaces = Object.freeze(['human']);

const FIT_SPEC = Object.freeze({
  proportionClass: 'child_above_knee',
  kneePatch: true,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', SLOT, 'v7_preset', TARGET_STANDARD]),
    mounts: Object.freeze([SLOT]),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: SLOT,
  hostSlot: SLOT,
  targetStandard: TARGET_STANDARD,
  fitSpec: FIT_SPEC,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh_l', 'thigh_r']),
  bodyMask: Object.freeze(['pelvis', 'thigh_l', 'thigh_r']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({
    primary: 0.014,
    trim: 0.016,
  }),
});

export const GARMENT_DESCRIPTOR = garmentMeta;

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function shortsFabricColor(x, y, z, cx) {
  const twill = ((x + y) & 1) ? 4 : -3;
  const seam = Math.abs(x - cx) < 1.1 ? -10 : 0;
  const wear = (z > 9 ? 8 : 0) + (y / 12) * 10;
  return rgb(92 + twill + seam + wear * 0.7, 108 + twill + seam + wear * 0.75, 86 + twill + seam + wear * 0.55);
}

function cuffColor(x, y, z) {
  const v = ((x + z) & 1) ? 5 : -4;
  return rgb(118 + v, 130 + v, 106 + v);
}

function suedePatchColor(x, y, z) {
  const grain = ((x * 3 + y * 5 + z) & 1) ? 7 : -6;
  return rgb(156 + grain, 114 + grain * 0.8, 76 + grain * 0.65);
}

function buildGrid() {
  const W = 18;
  const H = 14;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 8.5;
  const cz = 6.5;

  // Hollow left & right leg tubes grounded at y=0 (open leg openings at bottom)
  for (let y = 0; y <= 6; y += 1) {
    const isCuff = y === 0 || y === 1;
    for (const lcx of [5.2, 11.8]) {
      const rx = isCuff ? 3.2 : 2.9;
      const rz = isCuff ? 3.6 : 3.2;
      for (let x = 0; x < W; x += 1) {
        for (let z = 0; z < D; z += 1) {
          const dx = (x - lcx) / rx;
          const dz = (z - cz) / rz;
          const d = dx * dx + dz * dz;
          if (d <= 1.0 && d >= 0.36) {
            g.set(x, y, z, isCuff ? cuffColor(x, y, z) : shortsFabricColor(x, y, z, cx), 'fabric');
          }
        }
      }
    }
  }

  // Hollow pelvis & waistband shell y=6..12 (open waist ring at top)
  for (let y = 6; y <= 12; y += 1) {
    const isWaist = y === 12;
    const rx = isWaist ? 5.9 : 6.2;
    const rz = isWaist ? 4.3 : 4.5;
    for (let x = 0; x < W; x += 1) {
      for (let z = 0; z < D; z += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const dist = Math.pow(Math.abs(dx), 2.3) + Math.pow(Math.abs(dz), 2.1);
        if (dist <= 1.0 && dist >= 0.48) {
          g.set(x, y, z, isWaist ? cuffColor(x, y, z) : shortsFabricColor(x, y, z, cx), 'fabric');
        }
      }
    }
  }

  // Proud +1v belt loops around waist
  for (const bx of [5, 12]) {
    g.set(bx, 11, 11, cuffColor(bx, 11, 11), 'fabric');
    g.set(bx, 12, 11, cuffColor(bx, 12, 11), 'fabric');
    g.set(bx, 11, 2, cuffColor(bx, 11, 2), 'fabric');
    g.set(bx, 12, 2, cuffColor(bx, 12, 2), 'fabric');
  }

  // Front (+Z) fly placket seam
  for (let y = 7; y <= 11; y += 1) {
    g.set(8, y, 11, cuffColor(8, y, 11), 'fabric');
    g.set(9, y, 11, cuffColor(9, y, 11), 'fabric');
  }

  // Stitched +1v proud fur-suede knee/thigh patches on +Z front (left & right)
  for (let x = 4; x <= 6; x += 1) {
    for (let y = 2; y <= 5; y += 1) {
      g.set(x, y, 10, suedePatchColor(x, y, 10), 'fur');
    }
  }
  for (let x = 11; x <= 13; x += 1) {
    for (let y = 3; y <= 5; y += 1) {
      g.set(x, y, 10, suedePatchColor(x, y, 10), 'fur');
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src, pitch) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, pitch);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let bestHex = 0;
        let bestMat = 'fabric';
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox;
              if (sx >= src.dimX) continue;
              const v = src.get(sx, sy, sz);
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1] || 'fabric';
              const prio = mk === 'fur' ? 5 : 2;
              if (prio + oy > bestScore) {
                bestScore = prio + oy;
                bestHex = v & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dg.set(dx, dy, dz, bestHex, bestMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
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
  return { ...handle, grid: g, garmentMeta, GARMENT_DESCRIPTOR };
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '童装补丁短裤',
  nameEn: 'Child Patched Play Shorts',
  category: CATEGORY,
  slot: SLOT,
  hostSlot: SLOT,
  targetStandard: TARGET_STANDARD,
  voxelSizeMeters: VOXEL_SIZE,
  fitSpec: FIT_SPEC,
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
