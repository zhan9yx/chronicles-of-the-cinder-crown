/**
 * @file src/content/packs/buildings_civic/foundation_edge_kit/fnd_edge_broken_flagstone_gravel_spill.js
 * Wave BLD-FOUNDATION-EDGE-36 / Slice F03: Broken Flagstone & Gravel Spill
 *
 * Footprint: 2.40m (W) x 0.55m (H) x 0.90m (D), Voxel size: 0.05m.
 * Low flush-backed ashlar foundation apron fronted by cracked, settled flagstone
 * slabs with crushed gravel/stone dust spillover, spalled shards, and seam moss.
 * Strictly dry-shell, 6-connected grounded geometry, zero three imports.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_broken_flagstone_gravel_spill';
export const entryId = id;
export const nameZh = '碎裂石板与砾石散落带';
export const subGroup = 'organic_grounding';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['residential', 'civic', 'market', 'village', 'old_quarter']),
  footprintM: Object.freeze([2.4, 0.55, 0.9]),
  voxelSizeMeters,
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

function hash3(x, y, z, seed = 53) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash2(x, z, seed = 37) {
  return hash3(x, 0, z, seed);
}

const SLAB_PALETTE = Object.freeze([
  0x5f6162, 0x6c6d6c, 0x797974, 0x86847c, 0x949084, 0xa09b8e, 0x4f5254,
]);
const GRAVEL_PALETTE = Object.freeze([
  0x7e7a72, 0x8b867d, 0x989185, 0x706c65, 0xa49c8e, 0x63605b,
]);
const SOIL_PALETTE = Object.freeze([
  0x362c22, 0x423529, 0x4d3f31, 0x2b231a,
]);
const MOSS_PALETTE = Object.freeze([
  0x354d26, 0x425e2e, 0x506f37, 0x5f7d41,
]);

export function build(buildId = id, ctx = {}) {
  const W = 48; // 2.40m
  const H = 12; // 0.60m headroom, occupied max y = 10 (0.55m)
  const D = 18; // 0.90m
  const g = grid(W, H, D, voxelSizeMeters);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const apronPaint = paint('ashlar', 0x767672, {
    plane: 'xy',
    courseH: 3,
    blockW: 8,
    variance: 0.06,
    mortar: true,
  });

  // 1. Grounded compacted soil & gravel sub-base across organic front apron
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const h = hash2(x, z, 13);
      const spillEdge = 12.6 + Math.sin(x * 0.21 + 0.5) * 2.4 + Math.cos(x * 0.49) * 1.4;
      if (z <= spillEdge) {
        const isGravel = z > 7 || h > 0.42;
        const baseCol = isGravel
          ? GRAVEL_PALETTE[Math.floor(h * GRAVEL_PALETTE.length)]
          : SOIL_PALETTE[Math.floor(h * SOIL_PALETTE.length)];
        g.set(x, 0, z, baseCol, isGravel ? 'sand' : 'soil');
        if (z < spillEdge - 2.0) {
          g.set(x, 1, z, SOIL_PALETTE[Math.floor(hash2(x, z, 19) * SOIL_PALETTE.length)], 'soil');
        }
      } else if (z < spillEdge + 2.2 && h < 0.36) {
        // Sparse fanned-out gravel grains strictly on y = 0
        g.set(x, 0, z, GRAVEL_PALETTE[Math.floor(hash2(x, z, 29) * GRAVEL_PALETTE.length)], 'sand');
      }
    }
  }

  // 2. Back-aligned ashlar foundation apron flush at z = 0
  for (let x = 0; x < W; x += 1) {
    // Cracked dip around x = 22..28 where masonry has settled
    const crackDip = x >= 22 && x <= 28 ? 2 : 0;
    const wallTop = Math.max(5, Math.min(9, 8 - crackDip + (x % 15 < 4 ? 1 : 0)));
    for (let y = 0; y <= wallTop; y += 1) {
      const depth = y <= 3 ? 4 : 3;
      for (let z = 0; z < depth; z += 1) {
        const h = hash3(x, y, z, 43);
        let col = apronPaint(x, y, z);
        if (x === 25 && y >= 3 && z === depth - 1) continue; // visible vertical fracture seam
        if (y === wallTop && z === depth - 1 && h > 0.6) continue;
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // 3. Fractured & settled flagstone slabs fanning out from the foundation wall
  const slabs = [
    { x0: 1, x1: 11, z0: 3, z1: 10, topY: 3, crack: 6, tilt: 0 },
    { x0: 12, x1: 21, z0: 4, z1: 11, topY: 3, crack: 16, tilt: -0.08 },
    { x0: 23, x1: 31, z0: 3, z1: 9, topY: 2, crack: 27, tilt: 0.05 }, // settled lower slab
    { x0: 32, x1: 42, z0: 3, z1: 11, topY: 3, crack: 37, tilt: -0.06 },
    { x0: 43, x1: 47, z0: 4, z1: 9, topY: 2, crack: 45, tilt: 0 },
  ];

  slabs.forEach((s, si) => {
    const baseHex = SLAB_PALETTE[si % SLAB_PALETTE.length];
    for (let z = s.z0; z <= s.z1; z += 1) {
      for (let x = s.x0; x <= s.x1; x += 1) {
        const h = hash2(x, z, 71 + si * 7);
        // Diagonal jagged fracture cutting across each slab
        const crackPos = s.crack + Math.sin(z * 0.65 + si) * 1.1;
        if (Math.abs(x - crackPos) < 0.65 && h > 0.25) continue;
        // Chipped irregular outer corners
        if ((x === s.x0 || x === s.x1) && z >= s.z1 - 1 && h > 0.4) continue;
        if (z === s.z1 && h > 0.72) continue;
        const slopeY = Math.round(s.topY + (x - s.x0) * s.tilt);
        const topY = Math.max(1, Math.min(4, slopeY));
        for (let y = 0; y <= topY; y += 1) {
          const isEdge = x === s.x0 || x === s.x1 || z === s.z1 || Math.abs(x - crackPos) < 1.25;
          const col = y === topY && isEdge && h > 0.55
            ? SLAB_PALETTE[5]
            : (y === topY ? (h < 0.35 ? SLAB_PALETTE[(si + 2) % 6] : baseHex) : SLAB_PALETTE[6]);
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  });

  // 4. Coarse gravel & stone dust spill bank nestled against the cracked apron
  for (let z = 3; z < D - 2; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const h = hash2(x, z, 101);
      const centerSpill = Math.exp(-Math.pow((x - 24.5) / 10.5, 2));
      const heightScore = centerSpill * Math.max(0, 1 - (z - 3) / 10.5);
      if (heightScore > 0.22 && !g.isSolid(x, 2, z) && g.isSolid(x, 1, z)) {
        const gc = GRAVEL_PALETTE[Math.floor(h * GRAVEL_PALETTE.length)];
        g.set(x, 2, z, gc, 'sand');
        if (heightScore > 0.52 && h < 0.72) {
          g.set(x, 3, z, GRAVEL_PALETTE[Math.floor(hash2(x, z, 107) * GRAVEL_PALETTE.length)], 'stone');
          if (heightScore > 0.74 && h < 0.38) {
            g.set(x, 4, z, GRAVEL_PALETTE[4], 'stone');
          }
        }
      } else if (z >= 9 && z <= 13 && g.isSolid(x, 0, z) && !g.isSolid(x, 1, z) && h > 0.48) {
        g.set(x, 1, z, GRAVEL_PALETTE[Math.floor(hash2(x, z, 113) * GRAVEL_PALETTE.length)], 'sand');
      }
    }
  }

  // 5. Angular spalled stone shards resting on top of the spill & verge
  const shards = [
    [15, 1, 12], [19, 2, 11], [23, 3, 7], [25, 3, 6], [28, 2, 10], [31, 1, 13], [36, 1, 12], [9, 1, 11],
  ];
  shards.forEach(([sx, sy, sz], idx) => {
    if (!g.isSolid(sx, sy - 1, sz)) return;
    g.set(sx, sy, sz, SLAB_PALETTE[idx % 5], 'stone');
    if (g.isSolid(sx + 1, sy - 1, sz)) {
      g.set(sx + 1, sy, sz, SLAB_PALETTE[(idx + 2) % 6], 'stone');
    }
  });

  // 6. Sparse moss & hardy grass creeping inside fracture seams
  for (let z = 3; z < 12; z += 1) {
    for (let x = 1; x < W - 1; x += 1) {
      const h = hash2(x, z, 151);
      if (g.isSolid(x, 1, z) && !g.isSolid(x, 2, z)) {
        const flankedByStone = g.isSolid(x - 1, 2, z) || g.isSolid(x + 1, 2, z) || g.isSolid(x, 2, z - 1);
        if (flankedByStone && h < 0.42) {
          g.set(x, 2, z, MOSS_PALETTE[Math.floor(h * 10) % MOSS_PALETTE.length], 'foliage');
          if (h < 0.14) g.set(x, 3, z, MOSS_PALETTE[3], 'foliage');
        }
      }
    }
  }

  return finish(buildId, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
