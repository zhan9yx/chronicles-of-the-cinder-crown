import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_firewood_log_pile';
export const VOXEL_SIZE = 0.03125;
const SUB_KIND = 'yard_clutter';
const STANDARD_ID = 'prop.yard';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain']);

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

function barkColor(x, y, z, seed = 0) {
  const n = (hash3(x, y, Math.floor(z / 2), seed) - 0.5) * 20;
  const furrow = Math.sin(x * 1.8 + y * 1.4 + seed) * 10;
  return rgb(98 + furrow + n, 72 + furrow * 0.72 + n, 48 + furrow * 0.5 + n);
}

function heartwoodColor(x, y, z, seed = 0, ringDist = 0) {
  const n = (hash3(x, y, z, seed) - 0.5) * 14;
  const ring = Math.sin(ringDist * 2.2) * 12;
  return rgb(192 + ring + n, 152 + ring * 0.8 + n, 98 + ring * 0.55 + n);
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

function drawLog(g, cx, cy, z0, z1, r, split, seed) {
  for (let z = z0; z <= z1; z++) {
    const isEnd = z === z0 || z === z1;
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
        const d = Math.hypot(x - cx, y - cy);
        if (d > r + 0.1) continue;
        // Half-split flat cut on some logs
        if (split && y > cy + 0.35) continue;
        if (isEnd) {
          g.set(x, y, z, heartwoodColor(x, y, z, seed, d), 'endgrain');
        } else if (split && Math.abs(y - cy) < 0.7 && d < r - 0.5) {
          g.set(x, y, z, heartwoodColor(x, y, z, seed, d * 0.4), 'endgrain');
        } else {
          g.set(x, y, z, barkColor(x, y, z, seed), 'timber');
        }
      }
    }
  }
}

function buildGrid() {
  // ~1.44m wide x 0.84m tall x 0.75m deep (pyramid/cribbed cordwood pile, low fillRatio)
  const W = 46;
  const H = 28;
  const D = 24;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  // 16 individual logs stacked in 4 receding pyramid tiers with crisp endgrain faces
  const logs = [
    // Tier 0 (base, resting at y=0)
    [6, 3.0, 2, 21, 3.1, false, 11],
    [13, 3.0, 3, 22, 3.2, false, 12],
    [20, 3.0, 2, 20, 3.1, true, 13],
    [27, 3.0, 3, 21, 3.2, false, 14],
    [34, 3.0, 2, 22, 3.1, false, 15],
    [40, 2.8, 3, 20, 2.9, true, 16],
    // Tier 1
    [9.5, 8.2, 3, 21, 3.0, false, 21],
    [16.5, 8.2, 2, 20, 3.1, true, 22],
    [23.5, 8.2, 3, 22, 3.0, false, 23],
    [30.5, 8.2, 2, 21, 3.1, false, 24],
    [37.0, 7.8, 3, 20, 2.8, true, 25],
    // Tier 2
    [13.0, 13.5, 2, 20, 2.9, true, 31],
    [20.0, 13.5, 3, 21, 3.0, false, 32],
    [27.0, 13.5, 2, 20, 2.9, false, 33],
    // Tier 3 (crown)
    [16.5, 18.8, 3, 20, 2.8, false, 41],
    [23.5, 18.6, 2, 19, 2.8, true, 42],
  ];

  for (const [cx, cy, z0, z1, r, split, seed] of logs) {
    drawLog(g, cx, cy, z0, z1, r, split, seed);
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
  name: '码放劈柴圆木堆',
  nameEn: 'Stacked Firewood Log Pile',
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
