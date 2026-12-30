/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_crt_broken_wagon_wheel_prop.js
 * Wave COMMON-13 Slice 3 — Leaning Iron-Rimmed Cart Wheel with mossy stone chock
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_crt_broken_wagon_wheel_prop';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';

const DISPLAY_NAME_EN = 'Leaning Iron-Rimmed Cart Wheel';
const DISPLAY_NAME_ZH = '斜倚铁箍旧车轮';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron', 'stone', 'foliage']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'cart', 'wheel', 'weathered', 'common_everyday']),
    mounts: Object.freeze(['floor', 'ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
});

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function timberCol(x, y, z, weathered = 0) {
  const grain = Math.sin(x * 0.7 + y * 0.55 + z * 0.9) * 15 + ((x * 5 + y * 3 + z * 2) % 5) * 3;
  return rgb(118 + grain - weathered, 84 + grain * 0.74 - weathered * 0.75, 52 + grain * 0.48 - weathered * 0.5);
}

function endgrainCol(x, y, z) {
  const ring = Math.sin(Math.hypot(x - 9, y - 9) * 1.8) * 14;
  return rgb(156 + ring, 118 + ring * 0.8, 76 + ring * 0.55);
}

function ironCol(x, y, z) {
  const rust = ((x * 7 + y * 3 + z * 5) % 6) === 0 ? 18 : 0;
  const wear = ((x * 3 + y * 5 + z * 2) % 5) * 4;
  return rgb(60 + wear + rust, 62 + wear + rust * 0.35, 66 + wear);
}

function stoneCol(x, y, z) {
  const speckle = Math.sin(x * 1.1 + z * 1.3 + y * 0.8) * 14 + ((x * 5 + y * 7 + z * 3) % 4) * 4;
  return rgb(116 + speckle, 114 + speckle, 108 + speckle * 0.92);
}

function mossCol(x, y, z) {
  const tuft = ((x * 3 + y * 5 + z * 7) % 5) * 5;
  return rgb(66 + tuft * 0.6, 106 + tuft, 52 + tuft * 0.5);
}

function buildGrid() {
  const W = 19, H = 18, D = 11;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Mossy chipped stone chock block grounded flat at y=0 (back/support side)
  for (let y = 0; y <= 5; y += 1) {
    for (let z = 0; z <= 5; z += 1) {
      for (let x = 4; x <= 14; x += 1) {
        // Chipped angular silhouette toward top & edges
        if (y === 5 && (x < 6 || x > 12 || z > 3)) continue;
        if (y === 4 && (x === 4 || x === 14 || z === 5)) continue;
        if (y === 3 && (x === 4 && z === 5)) continue;
        if (y === 0 && (x === 4 && z === 0)) continue;
        const isMoss = y >= 4 && ((x + z) % 3 === 0 || (x >= 11 && y === 4));
        if (isMoss) {
          g.set(x, y, z, mossCol(x, y, z), 'foliage');
        } else {
          g.set(x, y, z, stoneCol(x, y, z), 'stone');
        }
      }
    }
  }
  // Extra stepped mossy pebble shoulder at y=0..2
  for (let y = 0; y <= 2; y += 1) {
    for (let z = 1; z <= 4; z += 1) {
      g.set(3, y, z, y === 2 ? mossCol(3, y, z) : stoneCol(3, y, z), y === 2 ? 'foliage' : 'stone');
      g.set(15, y, z, y === 2 && z <= 2 ? mossCol(15, y, z) : stoneCol(15, y, z), y === 2 && z <= 2 ? 'foliage' : 'stone');
    }
  }

  // Leaning 8-spoke weathered wagon wheel tilted against the stone chock
  const cx = 9, cy = 8.4;
  const rOuter = 8.4;
  const rWoodOut = 7.45;
  const rWoodIn = 6.0;
  const wheelZ = (y) => Math.max(2, Math.min(8, Math.round(7.4 - (y - 1) * 0.25)));

  // Rim & outer iron tyre (with cracked felloe gap in upper-right quadrant!)
  for (let y = 0; y < H; y += 1) {
    const zBase = wheelZ(y);
    for (let x = 0; x < W; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > rOuter || d < rWoodIn) continue;

      const ang = Math.atan2(dy, dx); // radians, -PI..PI
      // Authentic cracked felloe gap around +45 deg (upper-right)
      const inGap = ang > 0.56 && ang < 0.88;
      if (inGap && d < rWoodOut + 0.25) continue;
      // Bent/snapped iron tyre opening over the gap center
      if (ang > 0.65 && ang < 0.81) continue;

      if (d >= rWoodOut) {
        g.set(x, y, zBase, ironCol(x, y, zBase), 'iron');
        // Overlap thickness for solid tilted connectivity
        if (zBase + 1 < D && y <= 14) {
          g.set(x, y, zBase + 1, ironCol(x, y, zBase + 1), 'iron');
        }
      } else {
        g.set(x, y, zBase, timberCol(x, y, zBase, inGap ? 14 : 4), 'timber');
        if (zBase + 1 < D) {
          g.set(x, y, zBase + 1, timberCol(x, y, zBase + 1, 8), 'timber');
        }
      }
    }
  }

  // 8 radial spokes (spoke #1 at +45 deg is cleanly snapped off halfway!)
  for (let s = 0; s < 8; s += 1) {
    const ang = s * (Math.PI / 4);
    const isSnapped = s === 1;
    const maxR = isSnapped ? 3.9 : rWoodIn + 0.4;
    for (let r = 1.9; r <= maxR; r += 0.45) {
      const x = Math.round(cx + Math.cos(ang) * r);
      const y = Math.round(cy + Math.sin(ang) * r);
      if (x < 0 || x >= W || y < 0 || y >= H) continue;
      const z = wheelZ(y);
      const isEnd = isSnapped && r > maxR - 0.6;
      g.set(x, y, z, isEnd ? endgrainCol(x, y, z) : timberCol(x, y, z, isSnapped ? 12 : 0), isEnd ? 'endgrain' : 'timber');
      if (z + 1 < D) {
        g.set(x, y, z + 1, timberCol(x, y, z + 1, 6), 'timber');
      }
    }
  }

  // Chunky timber hub/nave with iron hub bands and open axle bore
  const hz = wheelZ(Math.round(cy));
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > 2.35 || d < 0.7) continue; // hollow axle bore in center
      const x = Math.round(cx + dx);
      const y = Math.round(cy + dy);
      for (let dz = -1; dz <= 2; dz += 1) {
        const z = hz + dz;
        if (z < 0 || z >= D) continue;
        if (dz === -1 || dz === 2) {
          g.set(x, y, z, ironCol(x, y, z), 'iron');
        } else {
          g.set(x, y, z, d > 1.7 ? timberCol(x, y, z, 2) : endgrainCol(x, y, z), d > 1.7 ? 'timber' : 'endgrain');
        }
      }
    }
  }

  // Ensure direct physical seat bridge into stone chock block at y=3..4
  for (let z = 4; z <= 6; z += 1) {
    g.set(9, 2, z, z === 4 ? stoneCol(9, 2, z) : timberCol(9, 2, z, 10), z === 4 ? 'stone' : 'timber');
    g.set(10, 3, z, z === 4 ? stoneCol(10, 3, z) : timberCol(10, 3, z, 10), z === 4 ? 'stone' : 'timber');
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
  });
  return { ...handle, grid: g, furnishingMeta };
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
  build,
});

export default entry;
