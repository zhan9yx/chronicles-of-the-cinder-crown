/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_pen_split_rail_corner.js
 * Wave COMMON-13 Slice 3 — Split-Rail Pen Corner Brace Post (2m x 2m L-corner)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_pen_split_rail_corner';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';

const DISPLAY_NAME_EN = 'Split-Rail Pen Corner Brace Post';
const DISPLAY_NAME_ZH = '劈木圈栏转角撑柱';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'thatch', 'iron', 'stone']);

export const modularKit = Object.freeze({
  spanM: 2,
  joinRule: 'left_post_mortise',
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'fence', 'corner', 'livestock', 'modular', 'split_rail', 'common_everyday']),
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
  const grain = Math.sin(x * 0.45 + y * 0.78 + z * 0.45) * 16 + ((x * 5 + y * 3 + z * 7) % 5) * 3;
  return rgb(124 + grain - shift, 90 + grain * 0.74 - shift * 0.75, 56 + grain * 0.48 - shift * 0.5);
}

function endgrainCol(x, y, z) {
  const ring = Math.sin(Math.hypot(x - 2.5, z - 2.5) * 1.9 + y * 0.4) * 14;
  return rgb(168 + ring, 128 + ring * 0.8, 84 + ring * 0.55);
}

function stoneCol(x, y, z) {
  const sp = Math.sin(x * 1.2 + z * 1.1 + y * 0.85) * 14 + ((x * 3 + y * 7 + z * 5) % 4) * 4;
  return rgb(118 + sp, 116 + sp, 110 + sp * 0.9);
}

function ropeCol(x, y, z) {
  const twist = ((x + y + z) % 3) * 12;
  return rgb(166 + twist, 138 + twist * 0.85, 86 + twist * 0.6);
}

function ironCol(x, y, z) {
  const wear = ((x * 5 + y * 3 + z * 7) % 5) * 5;
  return rgb(62 + wear, 65 + wear, 70 + wear);
}

function buildGrid() {
  // Exact 2.0m x 2.0m L-corner footprint: 32 * 0.0625 = 2.0m
  const W = 32, H = 22, D = 32;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Heavy chamfered corner post at (0..5, 0..21, 0..5)
  for (let y = 0; y <= 21; y += 1) {
    for (let z = 0; z <= 5; z += 1) {
      for (let x = 0; x <= 5; x += 1) {
        if ((x === 0 || x === 5) && (z === 0 || z === 5) && y >= 2) continue;
        if (y === 21 && (x === 0 || x === 5 || z === 0 || z === 5)) continue;
        const isCap = y >= 20;
        g.set(x, y, z, isCap ? endgrainCol(x, y, z) : timberCol(x, y, z, 10), isCap ? 'endgrain' : 'timber');
      }
    }
  }
  // Stone footing wedges around corner post
  for (let z = 0; z <= 6; z += 1) {
    for (let x = 0; x <= 6; x += 1) {
      if (x === 6 && z === 6) continue;
      if (g.get(x, 0, z) === 0 || (x >= 1 && x <= 4 && z >= 1 && z <= 4)) {
        g.set(x, 0, z, stoneCol(x, 0, z), 'stone');
      }
      if (x <= 5 && z <= 5 && !(x === 5 && z === 5)) {
        g.set(x, 1, z, stoneCol(x, 1, z), 'stone');
      }
    }
  }

  // +X arm end post (28..31, 0..19, 1..4)
  for (let y = 0; y <= 19; y += 1) {
    for (let z = 1; z <= 4; z += 1) {
      for (let x = 28; x <= 31; x += 1) {
        if (y === 19 && (z === 1 || z === 4)) continue;
        g.set(x, y, z, y === 19 ? endgrainCol(x, y, z) : timberCol(x, y, z, 6), y === 19 ? 'endgrain' : 'timber');
      }
    }
  }
  for (let z = 0; z <= 5; z += 1) {
    for (let x = 27; x <= 31; x += 1) {
      if (x === 27 && (z === 0 || z === 5)) continue;
      g.set(x, 0, z, stoneCol(x, 0, z), 'stone');
    }
  }

  // +Z arm end post (1..4, 0..19, 28..31)
  for (let y = 0; y <= 19; y += 1) {
    for (let z = 28; z <= 31; z += 1) {
      for (let x = 1; x <= 4; x += 1) {
        if (y === 19 && (x === 1 || x === 4)) continue;
        g.set(x, y, z, y === 19 ? endgrainCol(x, y, z) : timberCol(x, y, z, 6), y === 19 ? 'endgrain' : 'timber');
      }
    }
  }
  for (let z = 27; z <= 31; z += 1) {
    for (let x = 0; x <= 5; x += 1) {
      if (z === 27 && (x === 0 || x === 5)) continue;
      g.set(x, 0, z, stoneCol(x, 0, z), 'stone');
    }
  }

  // 3 intersecting split horizontal rails along +X arm & +Z arm
  const railLevels = [
    { yBase: 5, phase: 0.3, shift: 0 },
    { yBase: 10, phase: 1.7, shift: 4 },
    { yBase: 15, phase: 3.1, shift: -3 },
  ];

  for (const r of railLevels) {
    // +X arm
    for (let x = 1; x < W; x += 1) {
      const yWave = Math.round(Math.sin(x * 0.2 + r.phase) * 0.5);
      const y0 = r.yBase + yWave;
      for (let dy = 0; dy <= 1; dy += 1) {
        for (let z = 2; z <= 3; z += 1) {
          const isCut = x === W - 1;
          g.set(x, y0 + dy, z, isCut ? endgrainCol(x, y0 + dy, z) : timberCol(x, y0 + dy, z, r.shift), isCut ? 'endgrain' : 'timber');
        }
      }
    }
    // +Z arm
    for (let z = 1; z < D; z += 1) {
      const yWave = Math.round(Math.sin(z * 0.2 + r.phase + 0.6) * 0.5);
      const y0 = r.yBase + yWave;
      for (let dy = 0; dy <= 1; dy += 1) {
        for (let x = 2; x <= 3; x += 1) {
          const isCut = z === D - 1;
          g.set(x, y0 + dy, z, isCut ? endgrainCol(x, y0 + dy, z) : timberCol(x, y0 + dy, z, r.shift), isCut ? 'endgrain' : 'timber');
        }
      }
    }
  }

  // Diagonal timber brace struts on both arms
  for (let i = 0; i <= 22; i += 1) {
    const t = i / 22;
    const x = 5 + i;
    const y = Math.round(14 - t * 10);
    g.set(x, y, 2, timberCol(x, y, 2, 2), 'timber');
    g.set(x, y, 3, timberCol(x, y, 3, 2), 'timber');
    g.set(x, Math.min(H - 1, y + 1), 2, timberCol(x, y + 1, 2, 6), 'timber');

    const z = 5 + i;
    g.set(2, y, z, timberCol(2, y, z, 2), 'timber');
    g.set(3, y, z, timberCol(3, y, z, 2), 'timber');
    g.set(2, Math.min(H - 1, y + 1), z, timberCol(2, y + 1, z, 6), 'timber');
  }

  // +1-voxel proud thatch lashing wraps & iron pins at corner and arm joints
  for (const ry of [5, 10, 15]) {
    g.set(5, ry, 2, ropeCol(5, ry, 2), 'thatch');
    g.set(5, ry + 1, 4, ropeCol(5, ry + 1, 4), 'thatch');
    g.set(2, ry, 5, ropeCol(2, ry, 5), 'thatch');
    g.set(4, ry + 1, 5, ropeCol(4, ry + 1, 5), 'thatch');

    g.set(29, ry + 2, 1, ironCol(29, ry + 2, 1), 'iron');
    g.set(29, ry + 2, 4, ironCol(29, ry + 2, 4), 'iron');
    g.set(1, ry + 2, 29, ironCol(1, ry + 2, 29), 'iron');
    g.set(4, ry + 2, 29, ironCol(4, ry + 2, 29), 'iron');
  }
  // Iron corner strap bands around top of heavy corner post
  for (let i = 1; i <= 4; i += 1) {
    g.set(i, 17, 0, ironCol(i, 17, 0), 'iron');
    g.set(0, 17, i, ironCol(0, 17, i), 'iron');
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
