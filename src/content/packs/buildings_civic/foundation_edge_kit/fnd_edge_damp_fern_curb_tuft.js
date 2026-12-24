/**
 * @file src/content/packs/buildings_civic/foundation_edge_kit/fnd_edge_damp_fern_curb_tuft.js
 * Wave BLD-FOUNDATION-EDGE-36 / Slice F03: Damp Fern Curb Tuft
 *
 * Footprint: 2.20m (W) x 0.85m (H) x 0.80m (D), Voxel size: 0.05m.
 * Flush-backed damp-stained stone curb with velvety overhanging moss cushions
 * and arching multi-tone woodland fern fronds & curled fiddleheads.
 * Strictly dry-shell, zero water material, 6-connected grounded geometry.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_damp_fern_curb_tuft';
export const entryId = id;
export const nameZh = '墙根潮湿蕨类丛与青苔';
export const subGroup = 'organic_grounding';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['residential', 'civic', 'village', 'old_quarter']),
  footprintM: Object.freeze([2.2, 0.85, 0.8]),
  voxelSizeMeters,
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

function hash3(x, y, z, seed = 43) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash2(x, z, seed = 29) {
  return hash3(x, 0, z, seed);
}

const CURB_PALETTE = Object.freeze([
  0x3b3f3e, 0x454a47, 0x525651, 0x60645d, 0x6f7268, 0x7d7f74, 0x2f3433,
]);
const SOIL_PALETTE = Object.freeze([
  0x241c15, 0x2d231a, 0x372b20, 0x413326, 0x1e1711,
]);
const MOSS_PALETTE = Object.freeze([
  0x233b1d, 0x2e4c23, 0x395e2a, 0x477032, 0x56803b, 0x1c3117,
]);
const FERN_PALETTE = Object.freeze([
  0x224221, 0x2c5429, 0x376731, 0x447939, 0x548b42, 0x679d4b, 0x7aad57,
]);
const STEM_PALETTE = Object.freeze([
  0x2d3f22, 0x384e29, 0x445d31,
]);

function placeConnectedVoxel(g, W, H, D, x, y, z, col, matKey) {
  if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) return;
  g.set(x, y, z, col, matKey);
}

function growFernFrond(g, W, H, D, cx, cy, cz, angleRad, length, peakHeight, seed) {
  const dirX = Math.cos(angleRad);
  const dirZ = Math.sin(angleRad);
  const perpX = -dirZ;
  const perpZ = dirX;

  let prevX = cx;
  let prevY = cy;
  let prevZ = cz;
  const steps = Math.max(4, Math.round(length * 2.2));

  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const dist = t * length;
    const tx = Math.max(0, Math.min(W - 1, Math.round(cx + dirX * dist)));
    const tz = Math.max(0, Math.min(D - 1, Math.round(cz + dirZ * dist)));
    // Arch upward then droop naturally toward the tip
    const arch = Math.sin(t * Math.PI * 0.86) * peakHeight - t * t * 1.4;
    const ty = Math.max(2, Math.min(H - 2, Math.round(cy + arch)));

    // Step one axis at a time from previous rachis voxel for strict 6-connectivity
    while (prevX !== tx || prevY !== ty || prevZ !== tz) {
      if (prevX !== tx) prevX += tx > prevX ? 1 : -1;
      else if (prevZ !== tz) prevZ += tz > prevZ ? 1 : -1;
      else if (prevY !== ty) prevY += ty > prevY ? 1 : -1;
      const sc = STEM_PALETTE[Math.floor(hash3(prevX, prevY, prevZ, seed) * STEM_PALETTE.length)];
      placeConnectedVoxel(g, W, H, D, prevX, prevY, prevZ, sc, 'foliage');
    }

    // Add serrated pinnae leaflets attached directly to the rachis
    const leafletSpan = t < 0.22 ? 0 : t < 0.72 ? 2 : t < 0.9 ? 1 : 0;
    const toneBase = Math.min(FERN_PALETTE.length - 1, Math.floor(1 + t * 5.2));
    for (let s = 1; s <= leafletSpan; s += 1) {
      if (s === 2 && (i & 1) === 0) continue;
      for (const side of [-1, 1]) {
        const lx = Math.round(prevX + perpX * side * s);
        const lz = Math.round(prevZ + perpZ * side * s);
        const ly = prevY - (s === 2 && t > 0.55 ? 1 : 0);
        const colIdx = Math.max(0, Math.min(FERN_PALETTE.length - 1, toneBase + (s === 2 ? 1 : 0)));
        // Ensure leaflet connects to rachis by bridging 1-voxel step if diagonal
        if (Math.abs(lx - prevX) === 1 && Math.abs(lz - prevZ) === 1) {
          placeConnectedVoxel(g, W, H, D, lx, ly, prevZ, FERN_PALETTE[Math.max(0, colIdx - 1)], 'foliage');
        }
        placeConnectedVoxel(g, W, H, D, lx, ly, lz, FERN_PALETTE[colIdx], 'foliage');
      }
    }
  }
}

export function build(buildId = id, ctx = {}) {
  const W = 44; // 2.20m
  const H = 18; // 0.90m headroom, occupied max y = 16 (0.85m)
  const D = 16; // 0.80m
  const g = grid(W, H, D, voxelSizeMeters);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const curbPaint = paint('ashlar', 0x5c605a, {
    plane: 'xy',
    courseH: 3,
    blockW: 7,
    variance: 0.06,
    mortar: true,
  });

  // 1. Grounded damp soil bed (y=0..1) with organic scalloped front edge
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const h = hash2(x, z, 17);
      const verge = 11.4 + Math.sin(x * 0.27) * 1.8 + Math.cos(x * 0.61) * 1.0;
      if (z <= verge) {
        const sc = SOIL_PALETTE[Math.floor(h * SOIL_PALETTE.length)];
        g.set(x, 0, z, z < 4 ? CURB_PALETTE[6] : sc, z < 4 ? 'stone' : 'soil');
        if (z < verge - 1.1) {
          g.set(x, 1, z, z < 4 ? CURB_PALETTE[0] : SOIL_PALETTE[Math.floor(hash2(x, z, 23) * 4)], z < 4 ? 'stone' : 'soil');
        } else if (h < 0.7) {
          g.set(x, 1, z, sc, 'soil');
        }
      } else if (z < verge + 1.5 && h < 0.48) {
        g.set(x, 0, z, h < 0.2 ? CURB_PALETTE[2] : SOIL_PALETTE[2], h < 0.2 ? 'stone' : 'soil');
      }
    }
  }

  // 2. Flush-backed damp stone curb at z = 0..3 (y = 0..6..8)
  for (let x = 0; x < W; x += 1) {
    const curbH = Math.round(6 + Math.sin(x * 0.21) * 1.1 + (x > 10 && x < 34 ? 1 : 0));
    for (let y = 0; y <= curbH; y += 1) {
      const depth = y <= 3 ? 4 : 3;
      for (let z = 0; z < depth; z += 1) {
        const h = hash3(x, y, z, 37);
        let col = curbPaint(x, y, z);
        // Darken lower courses to convey persistent dampness (strictly dry-shell)
        if (y <= 2) col = CURB_PALETTE[h < 0.5 ? 6 : 0];
        else if (y === 3 && h < 0.6) col = CURB_PALETTE[1];
        if (y === curbH && z === depth - 1 && h > 0.55) continue;
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // 3. Velvety moss cushions blanketing curb lip & damp soil pockets
  for (let z = 1; z < 11; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const h = hash2(x, z, 67);
      if (z <= 4 && h < 0.72) {
        for (let y = 2; y <= 8; y += 1) {
          if (g.isSolid(x, y, z) && !g.isSolid(x, y + 1, z)) {
            g.set(x, y + 1, z, MOSS_PALETTE[Math.floor(h * MOSS_PALETTE.length)], 'foliage');
            if (h < 0.24 && z === 3) {
              g.set(x, y, z + 1, MOSS_PALETTE[2], 'foliage');
            }
            break;
          }
        }
      } else if (z >= 4 && z <= 10 && g.isSolid(x, 1, z) && h < 0.68) {
        const mc = MOSS_PALETTE[Math.floor(hash2(x, z, 71) * MOSS_PALETTE.length)];
        g.set(x, 2, z, mc, 'foliage');
        if (h < 0.26 && z <= 8) g.set(x, 3, z, MOSS_PALETTE[4], 'foliage');
      }
    }
  }

  // 4. Five woodland fern crowns radiating arching fronds across the curb edge
  const crowns = [
    { x: 7, z: 6, count: 5, scale: 0.9 },
    { x: 15, z: 5, count: 6, scale: 1.1 },
    { x: 23, z: 6, count: 7, scale: 1.2 },
    { x: 31, z: 5, count: 6, scale: 1.05 },
    { x: 38, z: 6, count: 5, scale: 0.85 },
  ];
  crowns.forEach((c, ci) => {
    // Solid crown base mound seated directly on soil
    g.set(c.x, 1, c.z, SOIL_PALETTE[0], 'soil');
    g.set(c.x, 2, c.z, MOSS_PALETTE[0], 'foliage');
    g.set(c.x, 3, c.z, STEM_PALETTE[0], 'foliage');
    for (let f = 0; f < c.count; f += 1) {
      const fanT = c.count === 1 ? 0.5 : f / (c.count - 1);
      // Fan predominantly outward (+Z) and sideways along wall
      const angle = 0.22 + fanT * (Math.PI - 0.44) + (hash2(ci, f, 109) - 0.5) * 0.22;
      const len = (5.2 + hash2(ci, f, 113) * 2.8) * c.scale;
      const peak = (6.0 + hash2(ci, f, 127) * 3.8) * c.scale;
      growFernFrond(g, W, H, D, c.x, 3, c.z, angle, len, peak, 200 + ci * 29 + f * 7);
    }
    // Tight curled fiddlehead sprout near the center of each crown
    const fx = c.x + (ci % 2 === 0 ? 1 : -1);
    g.set(fx, 2, c.z, STEM_PALETTE[1], 'foliage');
    g.set(fx, 3, c.z, FERN_PALETTE[4], 'foliage');
    g.set(fx, 4, c.z, FERN_PALETTE[6], 'foliage');
    g.set(fx, 4, c.z + 1, FERN_PALETTE[6], 'foliage');
  });

  // 5. Damp rounded pebbles embedded near the soil border
  const pebbles = [
    [4, 9], [11, 10], [18, 11], [27, 10], [34, 9], [40, 8],
  ];
  pebbles.forEach(([px, pz], idx) => {
    if (!g.isSolid(px, 1, pz)) return;
    g.set(px, 2, pz, CURB_PALETTE[idx % 4], 'stone');
    if (g.isSolid(px + 1, 1, pz) && idx % 2 === 0) {
      g.set(px + 1, 2, pz, CURB_PALETTE[(idx + 2) % 5], 'stone');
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
