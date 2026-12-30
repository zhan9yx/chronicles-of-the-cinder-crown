/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_greyharbor_rope_nautical_mat.js
 * Wave INT-D01 Slice W3 - Greyharbor Coir Rope Nautical Mat (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_greyharbor_rope_nautical_mat';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '灰港麻绳航海门垫';
export const displayNameEn = 'Greyharbor Coir Rope Nautical Mat';

const MATERIAL_KEYS = Object.freeze(['thatch', 'fabric', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.1,
  roomTypes: Object.freeze(['harbor_inn', 'tavern', 'shop']),
  cultures: Object.freeze(['freeport']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center', 'floor_hearth_apron']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'rug',
  'kingdom_greyharbor_south',
  'floor',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d01_rugs_curtains_tapestries',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

const MAT_PRIORITY = { brass: 3, fabric: 2, thatch: 1 };

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function hempRope(x, y, z) {
  const twist = Math.sin(x * 1.1 + z * 0.9 + y * 0.5) * 14 + ((x + z) % 2 === 0 ? 5 : -5);
  return rgb(166 + twist, 134 + twist * 0.85, 86 + twist * 0.62);
}

function darkCoir(x, y, z) {
  const twist = Math.cos(x * 1.0 - z * 1.1) * 12;
  return rgb(128 + twist, 98 + twist * 0.82, 62 + twist * 0.6);
}

function tarredNavyCanvas(x, y, z) {
  const weave = ((x + z) % 2 === 0 ? 4 : -4);
  return rgb(34 + weave, 46 + weave, 66 + weave);
}

function brassGrommet(x, y, z) {
  const g = Math.sin(x * 1.3 + z * 1.3 + y) * 16;
  return rgb(206 + g, 166 + g * 0.85, 78 + g * 0.5);
}

function insideRoundedRect(x, z, x0, x1, z0, z1, r) {
  const cx = Math.max(x0 + r, Math.min(x1 - r, x));
  const cz = Math.max(z0 + r, Math.min(z1 - r, z));
  return Math.hypot(x - cx, z - cz) <= r;
}

function buildGrid() {
  const W = 41, H = 3, D = 27;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 20, cz = 13;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      if (!insideRoundedRect(x, z, 0, W - 1, 0, D - 1, 4)) continue;
      g.set(x, 0, z, tarredNavyCanvas(x, 0, z), 'fabric');
    }
  }

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      if (!insideRoundedRect(x, z, 0, W - 1, 0, D - 1, 4)) continue;
      const isEdge = !insideRoundedRect(x, z, 2, W - 3, 2, D - 3, 3);
      if (isEdge) {
        g.set(x, 1, z, tarredNavyCanvas(x, 1, z), 'fabric');
      } else {
        const strand = Math.sin(x * 0.55) * Math.cos(z * 0.55) > 0;
        g.set(x, 1, z, strand ? hempRope(x, 1, z) : darkCoir(x, 1, z), 'thatch');
      }
    }
  }

  for (let z = 2; z < D - 2; z += 1) {
    for (let x = 2; x < W - 2; x += 1) {
      const rLeft = Math.hypot((x - (cx - 7.5)) * 0.9, z - cz);
      const rRight = Math.hypot((x - (cx + 7.5)) * 0.9, z - cz);
      const isCoil = (rLeft >= 5.2 && rLeft <= 7.8) || (rRight >= 5.2 && rRight <= 7.8)
        || (rLeft >= 1.6 && rLeft <= 3.6) || (rRight >= 1.6 && rRight <= 3.6);
      const isRimRope = !insideRoundedRect(x, z, 4, W - 5, 4, D - 5, 2.5)
        && insideRoundedRect(x, z, 2, W - 3, 2, D - 3, 3);
      if (isCoil || isRimRope) {
        const over = Math.sin((x + z) * 0.65) > 0;
        g.set(x, 2, z, over ? hempRope(x, 2, z) : darkCoir(x, 2, z), 'thatch');
      }
    }
  }

  for (let x = 4; x < W - 4; x += 4) {
    g.set(x, 2, 1, tarredNavyCanvas(x, 2, 1), 'fabric');
    g.set(x, 2, D - 2, tarredNavyCanvas(x, 2, D - 2), 'fabric');
  }

  for (const [gx, gz] of [[3, 3], [W - 4, 3], [3, D - 4], [W - 4, D - 4]]) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (dx === 0 && dz === 0) continue;
        g.set(gx + dx, 2, gz + dz, brassGrommet(gx + dx, 2, gz + dz), 'brass');
      }
    }
    g.set(gx, 1, gz, brassGrommet(gx, 1, gz), 'brass');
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
        let bestPri = -1, bestCol = 0, bestMat = null;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  const mk = g0.materialKeys[((v >>> 24) & 0xff) - 1] || null;
                  const pri = MAT_PRIORITY[mk] || 0;
                  if (pri > bestPri) {
                    bestPri = pri;
                    bestCol = v & 0xffffff;
                    bestMat = mk;
                  }
                }
              }
            }
          }
        }
        if (bestMat) g1.set(x, y, z, bestCol, bestMat);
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
    furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta };
}

export const buildVisual = build;
export const createInstance = build;

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
