import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_split_rail_fence_patch';
export const VOXEL_SIZE = 0.03125;
const SUB_KIND = 'yard_clutter';
const STANDARD_ID = 'prop.yard';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'soil']);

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

function timberLongX(x, y, z, dark = false, shift = 0) {
  const n = (hash3(Math.floor(x / 3), y, z, 11) - 0.5) * 16;
  const grain = Math.sin(y * 1.4 + z * 0.9) * 8;
  const d = (dark ? -18 : 4) + shift;
  return rgb(140 + grain + d + n, 102 + grain * 0.72 + d * 0.65 + n, 64 + grain * 0.45 + d * 0.4 + n);
}

function timberLongY(x, y, z, dark = false) {
  const n = (hash3(x, Math.floor(y / 3), z, 23) - 0.5) * 16;
  const grain = Math.sin(x * 1.3 + z * 1.1) * 8;
  const d = dark ? -18 : 2;
  return rgb(124 + grain + d + n, 88 + grain * 0.72 + d * 0.65 + n, 54 + grain * 0.45 + d * 0.4 + n);
}

function endgrainColor(x, y, z) {
  const n = (hash3(x, y, z, 37) - 0.5) * 14;
  return rgb(166 + n, 128 + n, 82 + n);
}

function soilColor(x, y, z, damp = false) {
  const n = (hash3(x, y, z, 51) - 0.5) * 18;
  const d = damp ? -14 : 6;
  return rgb(92 + d + n, 72 + d * 0.8 + n, 52 + d * 0.6 + n);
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
  // ~2.25m x 1.15m x 0.47m
  const W = 72;
  const H = 38;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const cz = 8;
  const posts = [
    { x0: 10, x1: 15, topY: 36 },
    { x0: 56, x1: 61, topY: 35 },
  ];

  // Low soil earth mound collars & mud splash base around both posts (y=0..4)
  for (const p of posts) {
    const px = (p.x0 + p.x1) / 2;
    for (let x = Math.floor(px - 6); x <= Math.ceil(px + 6); x++) {
      for (let z = cz - 6; z <= cz + 6; z++) {
        const dist = Math.hypot((x - px) / 5.5, (z - cz) / 5.2);
        if (dist > 1.05) continue;
        const h = Math.max(0, Math.round((1 - dist) * 3.5 + (hash3(x, 0, z, 7) - 0.5) * 1.0));
        for (let y = 0; y <= h; y++) {
          g.set(x, y, z, soilColor(x, y, z, y === 0), 'soil');
        }
      }
    }
    // Chamfered mortised vertical posts
    for (let y = 0; y <= p.topY; y++) {
      for (let x = p.x0; x <= p.x1; x++) {
        for (let z = cz - 2; z <= cz + 2; z++) {
          if ((x === p.x0 || x === p.x1) && (z === cz - 2 || z === cz + 2)) continue;
          if (y === p.topY && (x === p.x0 || x === p.x1 || z === cz - 2 || z === cz + 2)) continue;
          const isTop = y === p.topY;
          const isMud = y <= 3 && hash3(x, y, z, 19) > 0.4;
          if (isTop) {
            g.set(x, y, z, endgrainColor(x, y, z), 'endgrain');
          } else if (isMud) {
            g.set(x, y, z, soilColor(x, y, z, true), 'soil');
          } else {
            g.set(x, y, z, timberLongY(x, y, z, y < 5), 'timber');
          }
        }
      }
    }
    // Endgrain flat cap layer
    for (let x = p.x0 + 1; x <= p.x1 - 1; x++) {
      for (let z = cz - 1; z <= cz + 1; z++) {
        g.set(x, p.topY - 1, z, endgrainColor(x, p.topY - 1, z), 'endgrain');
      }
    }
  }

  // Two slightly irregular split-timber horizontal rails passing through mortise slots
  const rails = [
    { yBase: 14, bow: 1.1, seed: 3, shift: -6 },
    { yBase: 27, bow: -0.9, seed: 9, shift: 10 },
  ];
  for (const rl of rails) {
    for (let x = 2; x <= W - 3; x++) {
      const t = x / (W - 1);
      const yOff = Math.round(Math.sin(t * Math.PI) * rl.bow);
      const cy = rl.yBase + yOff;
      const isEndTip = x <= 3 || x >= W - 4;
      for (let dy = -1; dy <= 2; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          // Slightly chamfered split-rail profile
          if ((dy === -1 || dy === 2) && (dz === -1 || dz === 1) && hash3(x, dy, dz, rl.seed) > 0.35) continue;
          const y = cy + dy;
          const z = cz + dz;
          if (isEndTip) {
            g.set(x, y, z, endgrainColor(x, y, z), 'endgrain');
          } else {
            g.set(x, y, z, timberLongX(x, y, z, dy === -1, rl.shift), 'timber');
          }
        }
      }
    }
  }

  // Nailed diagonal repair board patch protruding +1 voxel proud across the right-side rails (z=cz+2)
  const steps = 36;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const bx = Math.round(28 + t * 20);
    const by = Math.round(12 + t * 18);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const px = bx + dx;
        const py = by + dy;
        const pz = cz + 2;
        if (px < 0 || px >= W || py < 0 || py >= H) continue;
        g.set(px, py, pz, timberLongX(px, py, pz, false, 24), 'timber');
        // Bridge back to rail so patch is fully joined
        g.set(px, py, cz + 1, timberLongX(px, py, cz + 1, true, 16), 'timber');
      }
    }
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
  name: '修补双杆裂木篱',
  nameEn: 'Patched Split-Rail Wooden Fence',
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
