import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_lean_fence_gate_rough';
export const VOXEL_SIZE = 0.03125;
const SUB_KIND = 'yard_clutter';
const STANDARD_ID = 'prop.yard';
const MATERIAL_KEYS = Object.freeze(['timber', 'iron']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', SUB_KIND]),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
  subKind: SUB_KIND,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers: Object.freeze([]),
});

function hash3(x, y, z, seed = 0) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function timberY(x, y, z, dark = false, shift = 0) {
  const n = (hash3(x, Math.floor(y / 3), z, 13) - 0.5) * 16;
  const g = Math.sin(x * 1.4 + z * 0.8) * 7;
  const d = (dark ? -18 : 4) + shift;
  return rgb(138 + g + d + n, 98 + g * 0.72 + d * 0.65 + n, 58 + g * 0.45 + d * 0.4 + n);
}

function timberX(x, y, z, dark = false) {
  const n = (hash3(Math.floor(x / 3), y, z, 29) - 0.5) * 16;
  const g = Math.sin(y * 1.3 + z * 0.8) * 7;
  const d = dark ? -20 : 2;
  return rgb(124 + g + d + n, 86 + g * 0.72 + d * 0.65 + n, 50 + g * 0.45 + d * 0.4 + n);
}

function ironColor(x, y, z, bright = false) {
  const n = (hash3(x, y, z, 43) - 0.5) * 14;
  const b = bright ? 26 : 0;
  return rgb(66 + b + n, 70 + b + n, 78 + b + n);
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let bestHex = 0;
        let bestMat = primaryKey;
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
              const mk = src.materialKeys[(v >>> 24) - 1] || primaryKey;
              const score = (mk !== primaryKey ? 3 : 1) + oy;
              if (score > bestScore) {
                bestScore = score;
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

function buildGrid() {
  // ~1.56m x 1.25m x 0.44m
  const W = 50;
  const H = 40;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const cz = 7;

  // Twin gateposts + stabilizing floor cross-skids (minY === 0)
  for (const [px0, px1, topY] of [[3, 7, 38], [42, 46, 37]]) {
    for (let y = 0; y <= topY; y++) {
      for (let x = px0; x <= px1; x++) {
        for (let z = cz - 2; z <= cz + 2; z++) {
          if (y === topY && (x === px0 || x === px1 || z === cz - 2 || z === cz + 2)) continue;
          g.set(x, y, z, timberY(x, y, z, y < 3 || y === topY, -10), 'timber');
        }
      }
    }
    // Cross-skid at base for freestanding silhouette
    for (let z = 1; z <= D - 2; z++) {
      for (let x = px0 + 1; x <= px1 - 1; x++) {
        g.set(x, 0, z, timberX(x, 0, z, true), 'timber');
        g.set(x, 1, z, timberX(x, 1, z, false), 'timber');
      }
    }
  }

  // Vertical rough timber pickets with 1-voxel gaps & uneven notched tops
  const pickets = [
    [9, 12, 33],
    [14, 17, 35],
    [19, 22, 32],
    [24, 27, 34],
    [29, 32, 33],
    [34, 37, 31],
    [39, 41, 30], // slight lean sag toward latch side
  ];
  for (let idx = 0; idx < pickets.length; idx++) {
    const [x0, x1, topY] = pickets[idx];
    const shift = ((idx % 3) - 1) * 9;
    const dropY = idx >= 4 ? 1 : 0; // subtle rustic sag
    for (let y = 3 + dropY; y <= topY; y++) {
      for (let x = x0; x <= x1; x++) {
        if (y === topY && (x === x0 || x === x1) && idx % 2 === 0) continue;
        g.set(x, y, cz, timberY(x, y, cz, y < 6, shift), 'timber');
        g.set(x, y, cz + 1, timberY(x, y, cz + 1, false, shift), 'timber');
      }
    }
  }

  // Horizontal Z-brace ledgers protruding +1 voxel on the back (z=cz-1..cz-2)
  for (const [ly0, ly1] of [[9, 12], [24, 27]]) {
    for (let x = 8; x <= 42; x++) {
      for (let y = ly0; y <= ly1; y++) {
        g.set(x, y, cz - 1, timberX(x, y, cz - 1, y === ly0), 'timber');
        g.set(x, y, cz - 2, timberX(x, y, cz - 2, false), 'timber');
      }
    }
  }
  // Diagonal Z-brace strut on back
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const x = Math.round(10 + t * 30);
    const y = Math.round(11 + t * 14);
    for (let dy = 0; dy <= 1; dy++) {
      g.set(x, y + dy, cz - 1, timberX(x, y + dy, cz - 1, dy === 0), 'timber');
      g.set(x, y + dy, cz - 2, timberX(x, y + dy, cz - 2, false), 'timber');
    }
  }

  // +1v proud forged iron strap hinges on left hinge post (z=cz+2)
  for (const hy of [10, 25]) {
    for (let x = 5; x <= 20; x++) {
      g.set(x, hy, cz + 2, ironColor(x, hy, cz + 2, x % 5 === 0), 'iron');
      g.set(x, hy + 1, cz + 2, ironColor(x, hy + 1, cz + 2, false), 'iron');
      if (x <= 8) {
        g.set(x, hy, cz + 3, ironColor(x, hy, cz + 3, true), 'iron');
        g.set(x, hy + 1, cz + 3, ironColor(x, hy + 1, cz + 3, true), 'iron');
      }
    }
    // Iron hinge pin wrapping into left post
    for (let y = hy - 1; y <= hy + 2; y++) {
      g.set(7, y, cz + 2, ironColor(7, y, cz + 2, true), 'iron');
    }
  }

  // +1v proud forged iron latch bar & drop staple on right post (z=cz+2)
  for (let x = 35; x <= 45; x++) {
    g.set(x, 19, cz + 2, ironColor(x, 19, cz + 2, x === 41), 'iron');
    if (x === 38 || x === 43) {
      g.set(x, 20, cz + 2, ironColor(x, 20, cz + 2, true), 'iron');
      g.set(x, 18, cz + 2, ironColor(x, 18, cz + 2, false), 'iron');
    }
  }
  g.set(43, 19, cz + 3, ironColor(43, 19, cz + 3, true), 'iron');
  g.set(44, 19, cz + 3, ironColor(44, 19, cz + 3, true), 'iron');

  // Bridge left & right posts to ground rail so freestanding gate is 100% single connected component
  for (let x = 6; x <= 42; x++) {
    g.set(x, 10, cz, timberX(x, 10, cz, true), 'timber');
    g.set(x, 25, cz, timberX(x, 25, cz, true), 'timber');
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const id = isObj ? (idOrOpts.id || ITEM_ID) : (idOrOpts || ITEM_ID);
  const ctx = isObj ? idOrOpts : (maybeOpts || {});
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g0 = buildGrid();
  const targetGrid = isLod1 ? downsampleGrid2x(g0, 'timber') : g0;
  return finish(id, targetGrid, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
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
  packId: 'pack_props_common_street_yard_clutter',
  name: '歪斜木板矮院门',
  nameEn: 'Rough Wooden Yard Gate',
  category: 'prop',
  subKind: SUB_KIND,
  standardId: STANDARD_ID,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
