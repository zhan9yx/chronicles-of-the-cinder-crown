import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_covered_log_stack';
export const VOXEL_SIZE = 0.03125;
const SUB_KIND = 'yard_clutter';
const STANDARD_ID = 'prop.yard';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'fabric']);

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

function timberColor(x, y, z, axis = 'y', seed = 0) {
  const streak = axis === 'x'
    ? Math.floor(x / 4)
    : axis === 'z'
      ? Math.floor(z / 4)
      : Math.floor(y / 4);
  const n = (hash3(x, y, z, seed) - 0.5) * 14;
  const g = (hash3(streak, axis === 'y' ? x : y, z, seed + 7) - 0.5) * 18;
  return rgb(118 + g + n, 88 + g * 0.78 + n, 60 + g * 0.56 + n);
}

function barkColor(x, y, z, seed = 0) {
  const n = (hash3(x, y, Math.floor(z / 2), seed) - 0.5) * 18;
  const furrow = Math.sin(x * 1.9 + y * 1.5 + seed) * 10;
  return rgb(92 + furrow + n, 68 + furrow * 0.72 + n, 46 + furrow * 0.52 + n);
}

function heartwoodColor(x, y, z, seed = 0, ringDist = 0) {
  const n = (hash3(x, y, z, seed) - 0.5) * 12;
  const ring = Math.sin(ringDist * 2.3) * 12;
  return rgb(194 + ring + n, 154 + ring * 0.8 + n, 100 + ring * 0.55 + n);
}

function tarpColor(x, y, z, isHem = false) {
  const weave = ((x + z) % 2 === 0 ? 4 : -4);
  const fold = Math.sin(x * 0.55) * 10;
  const n = (hash3(x, y, z, 91) - 0.5) * 12;
  if (isHem) {
    return rgb(92 + fold * 0.6 + n, 86 + fold * 0.5 + n, 62 + fold * 0.4 + n);
  }
  return rgb(118 + fold + weave + n, 108 + fold * 0.88 + weave + n, 76 + fold * 0.68 + weave + n);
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
              const score = (mk === 'fabric' ? 4 : mk === 'endgrain' ? 3 : 1) + oy;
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

function drawBox(g, x0, y0, z0, x1, y1, z1, colorFn, matKey) {
  for (let x = x0; x <= x1; x += 1) {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
        g.set(x, y, z, colorFn(x, y, z), matKey);
      }
    }
  }
}

function drawLog(g, cx, cy, z0, z1, r, split, seed) {
  for (let z = z0; z <= z1; z += 1) {
    const isEnd = z === z0 || z === z1;
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x += 1) {
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y += 1) {
        if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
        const d = Math.hypot(x - cx, y - cy);
        if (d > r + 0.1) continue;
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
  // ~1.69m wide x 1.06m tall x 0.81m deep
  const W = 54;
  const H = 34;
  const D = 26;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  // Two bottom runner skids supporting the stacked firewood off the ground
  drawBox(g, 3, 0, 5, 50, 1, 7, (x, y, z) => timberColor(x, y, z, 'x', 11), 'timber');
  drawBox(g, 3, 0, 18, 50, 1, 20, (x, y, z) => timberColor(x, y, z, 'x', 12), 'timber');

  // Cross cleats binding skids under end stakes
  drawBox(g, 3, 0, 5, 6, 1, 20, (x, y, z) => timberColor(x, y, z, 'z', 13), 'timber');
  drawBox(g, 47, 0, 5, 50, 1, 20, (x, y, z) => timberColor(x, y, z, 'z', 14), 'timber');

  // Four vertical end crib stake posts (front & back on left & right)
  // Front posts taller slightly to create a natural pitched roof slope toward the rear
  drawBox(g, 3, 1, 5, 5, 29, 7, (x, y, z) => timberColor(x, y, z, 'y', 21), 'timber');
  drawBox(g, 48, 1, 5, 50, 29, 7, (x, y, z) => timberColor(x, y, z, 'y', 22), 'timber');
  drawBox(g, 3, 1, 18, 5, 25, 20, (x, y, z) => timberColor(x, y, z, 'y', 23), 'timber');
  drawBox(g, 48, 1, 18, 50, 25, 20, (x, y, z) => timberColor(x, y, z, 'y', 24), 'timber');

  // Side cross-brace rails between front and back stakes
  drawBox(g, 3, 12, 7, 4, 13, 18, (x, y, z) => timberColor(x, y, z, 'z', 25), 'timber');
  drawBox(g, 49, 12, 7, 50, 13, 18, (x, y, z) => timberColor(x, y, z, 'z', 26), 'timber');

  // Stacked split-firewood crib inside the rack (resting on skids at y=2)
  const logs = [
    // Tier 0
    [8.8, 4.6, 4, 21, 2.9, false, 31],
    [14.6, 4.6, 3, 22, 2.9, true, 32],
    [20.4, 4.6, 4, 21, 2.9, false, 33],
    [26.3, 4.6, 3, 22, 2.9, false, 34],
    [32.2, 4.6, 4, 21, 2.9, true, 35],
    [38.1, 4.6, 3, 22, 2.9, false, 36],
    [44.0, 4.6, 4, 21, 2.9, false, 37],
    // Tier 1
    [9.6, 9.5, 3, 21, 2.8, false, 41],
    [15.4, 9.5, 4, 22, 2.9, true, 42],
    [21.2, 9.5, 3, 21, 2.8, false, 43],
    [27.0, 9.5, 4, 22, 2.9, false, 44],
    [32.8, 9.5, 3, 21, 2.8, true, 45],
    [38.6, 9.5, 4, 22, 2.9, false, 46],
    [44.4, 9.4, 3, 21, 2.7, true, 47],
    // Tier 2
    [9.2, 14.4, 4, 21, 2.8, true, 51],
    [15.0, 14.4, 3, 22, 2.9, false, 52],
    [20.8, 14.4, 4, 21, 2.8, false, 53],
    [26.6, 14.4, 3, 22, 2.9, true, 54],
    [32.4, 14.4, 4, 21, 2.8, false, 55],
    [38.2, 14.4, 3, 22, 2.9, false, 56],
    [44.0, 14.3, 4, 21, 2.7, true, 57],
    // Tier 3 (upper crib under tarp)
    [10.2, 19.2, 3, 21, 2.7, false, 61],
    [16.0, 19.2, 4, 20, 2.8, true, 62],
    [21.8, 19.2, 3, 21, 2.7, false, 63],
    [27.6, 19.2, 4, 20, 2.8, false, 64],
    [33.4, 19.2, 3, 21, 2.7, true, 65],
    [39.2, 19.2, 4, 20, 2.8, false, 66],
    [44.2, 19.1, 3, 20, 2.5, true, 67],
    // Top ridge logs near front under slope
    [13.0, 23.4, 4, 15, 2.3, false, 71],
    [18.8, 23.4, 4, 15, 2.4, true, 72],
    [24.6, 23.4, 4, 15, 2.3, false, 73],
    [30.4, 23.4, 4, 15, 2.4, true, 74],
    [36.2, 23.4, 4, 15, 2.3, false, 75],
    [41.6, 23.3, 4, 15, 2.2, true, 76],
  ];

  for (const [cx, cy, z0, z1, r, split, seed] of logs) {
    drawLog(g, cx, cy, z0, z1, r, split, seed);
  }

  // Timber eaves rafters supporting the pitched tarp
  drawBox(g, 3, 28, 4, 50, 29, 6, (x, y, z) => timberColor(x, y, z, 'x', 81), 'timber');
  drawBox(g, 3, 24, 19, 50, 25, 21, (x, y, z) => timberColor(x, y, z, 'x', 82), 'timber');

  // Pitched draped fabric tarp overhanging +1..+2v on front, back, and sides
  for (let x = 1; x <= 52; x += 1) {
    const wave = Math.round(Math.sin(x * 0.48) * 0.65);
    const isSideEdge = x <= 2 || x >= 51;
    for (let z = 1; z <= 24; z += 1) {
      const t = (z - 1) / 23;
      const baseTop = Math.round(30 - t * 5);
      const yTop = Math.min(H - 1, baseTop + (z >= 3 && z <= 22 ? wave : 0));
      const isHem = z <= 2 || z >= 23 || isSideEdge;
      g.set(x, yTop, z, tarpColor(x, yTop, z, isHem), 'fabric');
      // Slight double-thickness ridge/edge lip so tarp reads solid from low angles
      if (isHem || z % 7 === 0) {
        g.set(x, Math.max(0, yTop - 1), z, tarpColor(x, yTop - 1, z, true), 'fabric');
      }
    }

    // Front draped scalloped valance flap (hanging over z=1..2)
    const frontDrop = 3 + ((Math.round(Math.sin(x * 0.6 + 0.5) * 1.4 + 1.4)) % 3);
    for (let d = 0; d < frontDrop; d += 1) {
      const y = 29 - d;
      g.set(x, y, 1, tarpColor(x, y, 1, d === frontDrop - 1), 'fabric');
    }

    // Rear draped scalloped valance flap (hanging over z=24)
    const backDrop = 3 + ((Math.round(Math.cos(x * 0.52) * 1.4 + 1.4)) % 3);
    for (let d = 0; d < backDrop; d += 1) {
      const y = 25 - d;
      g.set(x, y, 24, tarpColor(x, y, 24, d === backDrop - 1), 'fabric');
    }
  }

  // Side draped flaps hugging outside of left/right stakes
  for (let z = 2; z <= 23; z += 1) {
    const t = (z - 1) / 23;
    const baseTop = Math.round(30 - t * 5);
    const sideDrop = 3 + ((Math.round(Math.sin(z * 0.7) * 1.2 + 1.2)) % 2);
    for (let d = 0; d < sideDrop; d += 1) {
      const y = baseTop - d;
      g.set(1, y, z, tarpColor(1, y, z, d === sideDrop - 1), 'fabric');
      g.set(52, y, z, tarpColor(52, y, z, d === sideDrop - 1), 'fabric');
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
  name: '油布盖棚劈柴垛',
  nameEn: 'Tarp-Covered Log Stack',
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
