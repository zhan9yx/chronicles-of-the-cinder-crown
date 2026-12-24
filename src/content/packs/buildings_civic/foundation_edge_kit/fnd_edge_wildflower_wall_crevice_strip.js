/**
 * @file src/content/packs/buildings_civic/foundation_edge_kit/fnd_edge_wildflower_wall_crevice_strip.js
 * Wave BLD-FOUNDATION-EDGE-36 / Slice F03: Wildflower Wall Crevice Strip
 *
 * Footprint: 2.60m (W) x 0.85m (H) x 0.70m (D), Voxel size: 0.05m.
 * Narrow weathered masonry wall-base strip flush at z = 0 with mortar crevices,
 * sandy soil pocket, drought-tolerant grass blades, and multi-species wildflowers
 * on continuous 6-connected stems. Strictly dry-shell, zero three imports.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_wildflower_wall_crevice_strip';
export const entryId = id;
export const nameZh = '墙缝野花杂草狭长簇';
export const subGroup = 'organic_grounding';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['residential', 'village', 'post_road', 'old_quarter']),
  footprintM: Object.freeze([2.6, 0.85, 0.7]),
  voxelSizeMeters,
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

function hash3(x, y, z, seed = 61) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash2(x, z, seed = 41) {
  return hash3(x, 0, z, seed);
}

const WALL_PALETTE = Object.freeze([
  0x7c786e, 0x8a8579, 0x979184, 0xa59e90, 0x6d6a62, 0x5d5a54,
]);
const SOIL_PALETTE = Object.freeze([
  0x46382a, 0x544332, 0x614e3a, 0x3b2f23,
]);
const SAND_PALETTE = Object.freeze([
  0x9a8b73, 0xa99a80, 0x897c67,
]);
const GRASS_PALETTE = Object.freeze([
  0x3f5e2c, 0x4c6f33, 0x5a803b, 0x6c9045, 0x7e9d4f, 0x8a9952, 0x4c6334,
]);
const FLOWER_PALETTES = Object.freeze([
  [0xe6c14a, 0xf0d26e, 0xd4a635], // buttercup gold
  [0xece8dc, 0xf5f2e8, 0xd9c97a], // cream daisy
  [0xa387c2, 0xb89fd1, 0x8a6da8], // lavender thyme
  [0xd17e8a, 0xdf9aa4, 0xb56370], // dusty rose campion
]);

function isInBounds(g, x, y, z) {
  const w = g.w ?? g.width ?? 52;
  const h = g.h ?? g.height ?? 18;
  const d = g.d ?? g.depth ?? 14;
  return x >= 0 && x < w && y >= 0 && y < h && z >= 0 && z < d;
}

function growBlade(g, x, baseY, z, height, driftX, driftZ, col) {
  let px = x;
  let py = baseY;
  let pz = z;
  for (let i = 0; i < height; i += 1) {
    const ty = baseY + i;
    const tx = i >= Math.floor(height * 0.55) ? x + driftX : x;
    const tz = i >= Math.floor(height * 0.65) ? z + driftZ : z;
    while (px !== tx || py !== ty || pz !== tz) {
      if (py !== ty) py += ty > py ? 1 : -1;
      else if (px !== tx) px += tx > px ? 1 : -1;
      else if (pz !== tz) pz += tz > pz ? 1 : -1;
      if (!isInBounds(g, px, py, pz)) return;
      g.set(px, py, pz, col, 'foliage');
    }
  }
}

function growWildflower(g, x, baseY, z, height, driftX, driftZ, flowerSet, seed) {
  let px = x;
  let py = baseY;
  let pz = z;
  for (let i = 0; i < height; i += 1) {
    const ty = baseY + i;
    const tx = i === height - 1 ? x + driftX : x;
    const tz = i >= height - 2 ? z + driftZ : z;
    while (px !== tx || py !== ty || pz !== tz) {
      if (py !== ty) py += ty > py ? 1 : -1;
      else if (px !== tx) px += tx > px ? 1 : -1;
      else if (pz !== tz) pz += tz > pz ? 1 : -1;
      if (!isInBounds(g, px, py, pz)) return;
      g.set(px, py, pz, GRASS_PALETTE[i < 2 ? 0 : 2], 'foliage');
    }
  }
  // Blossom head attached face-to-face at the tip
  const mainCol = flowerSet[0];
  const hiCol = flowerSet[1];
  const ctrCol = flowerSet[2];
  g.set(px, py, pz, ctrCol, 'foliage');
  const petals = [
    [px + 1, py, pz, mainCol],
    [px - 1, py, pz, mainCol],
    [px, py, pz + 1, hiCol],
    [px, py + 1, pz, hiCol],
  ];
  petals.forEach(([bx, by, bz, bc], idx) => {
    if (!isInBounds(g, bx, by, bz)) return;
    if (hash3(bx, by, bz, seed + idx) > 0.18) {
      g.set(bx, by, bz, bc, 'foliage');
    }
  });
}

export function build(buildId = id, ctx = {}) {
  const W = 52; // 2.60m
  const H = 18; // 0.90m headroom, occupied max y = 16 (0.85m)
  const D = 14; // 0.70m
  const g = grid(W, H, D, voxelSizeMeters);
  g.materialKeys = ['ashlar'];
  g._matIndexByKey = new Map([['ashlar', 1]]);

  const wallPaint = paint('ashlar', 0x8b8679, {
    plane: 'xy',
    courseH: 4,
    blockW: 9,
    variance: 0.06,
    mortar: true,
  });

  // 1. Grounded narrow dry-soil & sandy grit strip
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const h = hash2(x, z, 19);
      const verge = 10.6 + Math.sin(x * 0.25) * 1.4 + Math.cos(x * 0.58 + 0.7) * 0.9;
      if (z <= verge) {
        const isSandy = z > verge - 2.4 && h > 0.45;
        const col = isSandy
          ? SAND_PALETTE[Math.floor(h * SAND_PALETTE.length)]
          : SOIL_PALETTE[Math.floor(h * SOIL_PALETTE.length)];
        g.set(x, 0, z, z < 3 ? WALL_PALETTE[5] : col, z < 3 ? 'stone' : (isSandy ? 'sand' : 'soil'));
        if (z < verge - 1.2) {
          g.set(x, 1, z, z < 3 ? WALL_PALETTE[4] : SOIL_PALETTE[Math.floor(hash2(x, z, 29) * 4)], z < 3 ? 'stone' : 'soil');
        }
      } else if (z < verge + 1.4 && h < 0.42) {
        g.set(x, 0, z, SAND_PALETTE[Math.floor(h * 3)], 'sand');
      }
    }
  }

  // 2. Back-aligned weathered limestone wall strip completely flush at z = 0
  for (let x = 0; x < W; x += 1) {
    const wallTop = Math.round(8 + Math.sin(x * 0.19) * 1.4 + (x >= 18 && x <= 34 ? 1 : 0));
    for (let y = 0; y <= wallTop; y += 1) {
      const depth = y <= 3 ? 3 : 2;
      for (let z = 0; z < depth; z += 1) {
        const h = hash3(x, y, z, 47);
        // Carve shallow crevice pockets along y = 4 mortar joint
        if (z === depth - 1 && y === 4 && x % 9 === 4) continue;
        if (y === wallTop && z === depth - 1 && h > 0.55) continue;
        g.set(x, y, z, wallPaint(x, y, z), 'ashlar');
      }
    }
  }

  // 3. Low creeping ground foliage & hardy grass tufts anchored right in the wall crevice
  for (let z = 3; z < 10; z += 1) {
    for (let x = 1; x < W - 1; x += 1) {
      if (!g.isSolid(x, 1, z)) continue;
      const h = hash2(x, z, 79);
      const nearWall = z <= 5;
      if (h < (nearWall ? 0.72 : 0.45)) {
        const gc = GRASS_PALETTE[Math.floor(hash2(x, z, 83) * GRASS_PALETTE.length)];
        g.set(x, 2, z, gc, 'foliage');
        if (h < (nearWall ? 0.42 : 0.18)) {
          const bladeH = nearWall ? 3 + Math.floor(hash2(x, z, 89) * 5) : 2 + Math.floor(hash2(x, z, 89) * 3);
          const dx = hash2(x, z, 97) > 0.5 ? 1 : -1;
          const dz = z < 8 ? 1 : 0;
          growBlade(g, x, 2, z, bladeH, dx, dz, GRASS_PALETTE[Math.floor(hash2(x, z, 101) * GRASS_PALETTE.length)]);
        }
      }
    }
  }

  // 4. Multi-species wildflower stems erupting from crevices & soil verge
  const flowers = [
    [6, 4, 7, 1, 1, 0],
    [10, 5, 6, -1, 1, 1],
    [14, 4, 9, 0, 1, 2],
    [19, 5, 8, 1, 1, 0],
    [22, 4, 10, -1, 1, 3],
    [26, 5, 7, 0, 1, 1],
    [30, 4, 9, 1, 1, 2],
    [35, 5, 8, -1, 1, 0],
    [39, 4, 10, 0, 1, 3],
    [43, 5, 7, 1, 1, 1],
    [47, 4, 6, -1, 1, 2],
    // Extra low blossoms nested near the front verge
    [12, 6, 4, 0, 1, 0],
    [24, 6, 5, 1, 0, 2],
    [37, 6, 4, -1, 1, 1],
  ];
  flowers.forEach(([fx, fz, fh, dx, dz, palIdx], idx) => {
    // Ensure solid base anchor right under stem
    if (!g.isSolid(fx, 1, fz)) g.set(fx, 1, fz, SOIL_PALETTE[0], 'soil');
    growWildflower(g, fx, 2, fz, fh, dx, dz, FLOWER_PALETTES[palIdx], 300 + idx * 17);
  });

  // 5. Small limestone pebbles nested along the dry sandy outer edge
  const pebbles = [[5, 8], [16, 9], [28, 8], [41, 9], [48, 8]];
  pebbles.forEach(([px, pz], idx) => {
    if (g.isSolid(px, 0, pz) && !g.isSolid(px, 1, pz)) {
      g.set(px, 1, pz, WALL_PALETTE[idx % 4], 'stone');
    }
  });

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
