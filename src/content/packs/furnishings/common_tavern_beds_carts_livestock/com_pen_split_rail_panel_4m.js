/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_pen_split_rail_panel_4m.js
 * Wave COMMON-13 Slice 3 — Split-Rail Livestock Pen Fence 4m (modular bay)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_pen_split_rail_panel_4m';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';

const DISPLAY_NAME_EN = 'Split-Rail Livestock Pen Fence 4m';
const DISPLAY_NAME_ZH = '劈木牲口圈栏四米';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'thatch', 'iron', 'stone']);

export const modularKit = Object.freeze({
  spanM: 4,
  joinRule: 'left_post_mortise',
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'fence', 'livestock', 'modular', 'split_rail', 'common_everyday']),
    mounts: Object.freeze(['floor', 'ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  voxelSizeMeters: VOXEL_SIZE,
  modularKit,
  materialKeys: MATERIAL_KEYS,
});

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function timberCol(x, y, z, shift = 0) {
  const grain = Math.sin(x * 0.42 + y * 0.85 + z * 0.65) * 16 + ((x * 3 + y * 5 + z * 7) % 5) * 3;
  return rgb(124 + grain - shift, 90 + grain * 0.74 - shift * 0.75, 56 + grain * 0.48 - shift * 0.5);
}

function endgrainCol(x, y, z) {
  const ring = Math.sin(Math.hypot(x % 4 - 1.5, z - 4) * 2.2 + y * 0.3) * 15;
  return rgb(166 + ring, 128 + ring * 0.8, 84 + ring * 0.55);
}

function stoneCol(x, y, z) {
  const sp = Math.sin(x * 1.1 + z * 1.2 + y * 0.9) * 14 + ((x * 5 + y * 3 + z * 7) % 4) * 4;
  return rgb(120 + sp, 118 + sp, 112 + sp * 0.9);
}

function ropeCol(x, y, z) {
  const twist = ((x + y + z) % 3) * 12;
  return rgb(166 + twist, 138 + twist * 0.85, 86 + twist * 0.6);
}

function ironCol(x, y, z) {
  const wear = ((x * 7 + y * 3 + z * 5) % 5) * 5;
  return rgb(62 + wear, 65 + wear, 70 + wear);
}

function buildGrid() {
  // Exact 4.0m X span: 64 * 0.0625 = 4.0m
  const W = 64, H = 22, D = 9;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Build mortised split-rail posts at left (0..3), middle (30..33), right (60..63)
  const postDefs = [
    { x0: 0, x1: 3, h: 20 },
    { x0: 30, x1: 33, h: 18 },
    { x0: 60, x1: 63, h: 19 },
  ];

  for (const p of postDefs) {
    // Stone footing wedge collars around base (y=0..1)
    const sx0 = Math.max(0, p.x0 - 1);
    const sx1 = Math.min(W - 1, p.x1 + 1);
    for (let z = 1; z <= 7; z += 1) {
      for (let x = sx0; x <= sx1; x += 1) {
        if ((x === sx0 || x === sx1) && (z === 1 || z === 7)) continue;
        g.set(x, 0, z, stoneCol(x, 0, z), 'stone');
        if (z >= 2 && z <= 6 && x >= p.x0 && x <= p.x1) {
          g.set(x, 1, z, stoneCol(x, 1, z), 'stone');
        }
      }
    }
    // Main post trunk
    for (let y = 0; y <= p.h; y += 1) {
      for (let z = 2; z <= 6; z += 1) {
        for (let x = p.x0; x <= p.x1; x += 1) {
          // Chamfer top crown
          if (y === p.h && (z === 2 || z === 6)) continue;
          if (y === p.h && (x === p.x0 || x === p.x1)) {
            g.set(x, y, z, endgrainCol(x, y, z), 'endgrain');
          } else {
            const isEnd = y === p.h;
            g.set(x, y, z, isEnd ? endgrainCol(x, y, z) : timberCol(x, y, z, 8), isEnd ? 'endgrain' : 'timber');
          }
        }
      }
    }
  }

  // 3 irregular split horizontal rails spanning full 4.0m (x=0..63)
  const railLevels = [
    { yBase: 5, phase: 0.4, shift: 0 },
    { yBase: 10, phase: 1.9, shift: 5 },
    { yBase: 15, phase: 3.3, shift: -3 },
  ];

  for (const r of railLevels) {
    for (let x = 0; x < W; x += 1) {
      const yWave = Math.round(Math.sin(x * 0.14 + r.phase) * 0.55);
      const zWave = Math.round(Math.cos(x * 0.11 + r.phase * 1.4) * 0.45);
      const y0 = r.yBase + yWave;
      const z0 = 3 + zWave;
      for (let dy = 0; dy <= 1; dy += 1) {
        for (let dz = 0; dz <= 1; dz += 1) {
          const y = y0 + dy;
          const z = Math.max(2, Math.min(6, z0 + dz));
          const isCut = x === 0 || x === W - 1;
          g.set(x, y, z, isCut ? endgrainCol(x, y, z) : timberCol(x, y, z, r.shift), isCut ? 'endgrain' : 'timber');
        }
      }
    }
  }

  // +1-voxel proud thatch hemp lashings & iron retaining pins at post-rail crossings
  for (const p of postDefs) {
    const midX = p.x0 + 1;
    for (const ry of [5, 10, 15]) {
      // Lashing collar stepping proud to z=1 and z=7
      for (let x = p.x0; x <= p.x1; x += 1) {
        if (x === p.x0 + 1 || x === p.x1 - 1) {
          g.set(x, ry, 1, ropeCol(x, ry, 1), 'thatch');
          g.set(x, ry + 1, 7, ropeCol(x, ry + 1, 7), 'thatch');
        }
      }
      // Iron mortise pin
      g.set(midX, ry + 2, 2, ironCol(midX, ry + 2, 2), 'iron');
      g.set(midX, ry + 2, 6, ironCol(midX, ry + 2, 6), 'iron');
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
        let picked = 0;
        let matKey = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  picked = v & 0xffffff;
                  const slot = (v >>> 24) & 0xff;
                  matKey = g0.materialKeys[slot - 1] || null;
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
    furnishingMeta,
    modularKit,
  });
  return { ...handle, grid: g, furnishingMeta, modularKit };
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  modularKit,
  build,
});

export default entry;
