/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_prp_walking_staff_crook.js
 * Wave COMMON-14 Slice 5: Worn Ash-Wood Walking Staff (旧梣木弯曲手杖)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_prp_walking_staff_crook';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'weapon_tool';
export const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'fur', 'thatch', 'iron']);

export const gripSockets = Object.freeze([
  Object.freeze({
    socketId: 'grip_primary',
    parentBoneId: 'hand_r',
    position: Object.freeze({ x: 0, y: 0.75, z: 0 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    localMatrix: Object.freeze([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0.75, 0, 1]),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '旧梣木弯曲手杖',
  nameEn: 'Worn Ash-Wood Walking Staff',
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  gripSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hand_r']),
    tags: Object.freeze(['common_14', 'staff', 'weapon_tool', 'common_everyday']),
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
                  mat = src.materialKeys[(v >>> 24) - 1] || 'timber';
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
  const W = 14;
  const H = 48; // ~1.45m tall at 0.03125m/voxel
  const D = 10;
  const g = grid(W, H, D, VOXEL_SIZE);

  const ASH = 0x8e6b46;
  const ASH_DARK = 0x67492d;
  const ENDGRAIN = 0xb99468;
  const GRIP_FUR = 0x4f3422;
  const CORD = 0xbca060;
  const IRON = 0x4e555e;

  const cz = 4.5;

  // 1) Worn iron bottom ferrule grounded at y=0..4
  for (let y = 0; y <= 4; y += 1) {
    const rad = y === 0 ? 1.15 : 1.4;
    for (let z = 2; z <= 7; z += 1) {
      for (let x = 3; x <= 7; x += 1) {
        if (Math.hypot(x - 5.0, z - cz) <= rad) {
          g.set(x, y, z, shade(IRON, (y - 2) * 5 + (x - 5) * 4), 'iron');
        }
      }
    }
  }

  // 2) Gnarled ash-wood main shaft (y=5..41) with gentle organic sway & wood knot bulges
  for (let y = 5; y <= 41; y += 1) {
    const swayX = 5.0 + Math.sin(y * 0.16) * 0.45;
    const isGrip = y >= 21 && y <= 28;
    const isCord = y === 20 || y === 29;
    const knot = (y === 13 || y === 34) ? 0.35 : 0;
    const rad = (isGrip ? 1.55 : (isCord ? 1.65 : 1.25)) + knot;

    for (let z = 2; z <= 7; z += 1) {
      for (let x = 2; x <= 9; x += 1) {
        const d = Math.hypot(x - swayX, z - cz);
        if (d > rad) continue;
        if (isCord) {
          g.set(x, y, z, shade(CORD, (y % 2) * 10 - 4), 'thatch');
        } else if (isGrip) {
          const wrap = Math.round(Math.sin((y + x) * 1.6) * 9);
          g.set(x, y, z, shade(GRIP_FUR, wrap), 'fur');
        } else {
          const grain = Math.round(Math.sin(y * 0.55 + Math.atan2(z - cz, x - swayX) * 2) * 8);
          g.set(x, y, z, shade(y % 9 === 0 ? ASH_DARK : ASH, grain), 'timber');
        }
      }
    }
  }

  // 3) Organic curved shepherd/traveler crook head (y=41..47, arching over +X)
  const STEPS = 64;
  for (let i = 0; i <= STEPS; i += 1) {
    const t = i / STEPS; // 0 = top of shaft, 1 = curled crook tip
    const ang = Math.PI - t * Math.PI * 1.22;
    const cxArc = 8.4 + Math.cos(ang) * 3.4;
    const cyArc = 41.2 + Math.sin(ang) * 4.1;
    const rad = 1.32 - t * 0.25;
    for (let y = Math.floor(cyArc - rad - 1); y <= Math.ceil(cyArc + rad + 1); y += 1) {
      for (let z = Math.floor(cz - rad - 1); z <= Math.ceil(cz + rad + 1); z += 1) {
        for (let x = Math.floor(cxArc - rad - 1); x <= Math.ceil(cxArc + rad + 1); x += 1) {
          if (y < 0 || y >= H || x < 0 || x >= W || z < 0 || z >= D) continue;
          const d = Math.hypot(x - cxArc, y - cyArc, z - cz);
          if (d > rad) continue;
          const isTip = t > 0.88;
          g.set(x, y, z, shade(isTip ? ENDGRAIN : ASH, Math.round((y - 40) * 3)), isTip ? 'endgrain' : 'timber');
        }
      }
    }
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
    furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta };
}

export function buildVisual(opts = {}, ctx = {}) {
  return build(ITEM_ID, opts, ctx);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const ASSET_ENTRY = Object.freeze({
  ...furnishingMeta,
  furnishingMeta,
  gripSockets,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([entry]);
export default entry;
