/**
 * @file src/content/packs/buildings_civic/foundation_edge_kit/fnd_edge_ivy_root_stone_base.js
 * Wave BLD-FOUNDATION-EDGE-36 / Slice F03: Ivy Root & Stone Base
 *
 * Footprint: 2.40m (W) x 1.15m (H) x 0.80m (D), Voxel size: 0.05m.
 * Weathered ashlar wall-base plinth flush at z = 0, hugged by gnarled climbing
 * ivy roots, woody tendrils, mossy soil, and layered clinging ivy leaf clusters.
 * Strictly dry-shell, 6-connected grounded geometry, zero three imports.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_ivy_root_stone_base';
export const entryId = id;
export const nameZh = '攀墙常春藤根部与石基';
export const subGroup = 'organic_grounding';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['residential', 'civic', 'village', 'old_quarter']),
  footprintM: Object.freeze([2.4, 1.15, 0.8]),
  voxelSizeMeters,
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

function hash3(x, y, z, seed = 31) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash2(x, z, seed = 19) {
  return hash3(x, 0, z, seed);
}

const ASHLAR_PALETTE = Object.freeze([
  0x5f6160, 0x6c6e6b, 0x787974, 0x84827a, 0x908c81, 0x525554, 0x464847,
]);
const SOIL_PALETTE = Object.freeze([
  0x2e231a, 0x392c21, 0x443528, 0x503e2f, 0x261d15,
]);
const ROOT_PALETTE = Object.freeze([
  0x3f3023, 0x4d3a2a, 0x5b4633, 0x33261b, 0x67503b, 0x4a4336,
]);
const MOSS_PALETTE = Object.freeze([
  0x2f4922, 0x3a5829, 0x466831, 0x537639, 0x253b1b,
]);
const IVY_PALETTE = Object.freeze([
  0x1f3d21, 0x284d2a, 0x325e32, 0x3f703b, 0x4d8044, 0x5e8f4d, 0x2b5030, 0x3a643d,
]);

function isInBounds(g, x, y, z) {
  const w = g.w ?? g.width ?? 48;
  const h = g.h ?? g.height ?? 24;
  const d = g.d ?? g.depth ?? 16;
  return x >= 0 && x < w && y >= 0 && y < h && z >= 0 && z < d;
}

function drawConnectedLine(g, x0, y0, z0, x1, y1, z1, r, palette, matKey, seed) {
  const steps = Math.max(
    1,
    Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)) * 2.2),
  );
  let px = Math.round(x0);
  let py = Math.round(y0);
  let pz = Math.round(z0);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const tx = Math.round(x0 + (x1 - x0) * t);
    const ty = Math.round(y0 + (y1 - y0) * t);
    const tz = Math.round(z0 + (z1 - z0) * t);
    // Step one axis at a time to guarantee strict 6-connectivity
    while (px !== tx || py !== ty || pz !== tz) {
      if (px !== tx) px += tx > px ? 1 : -1;
      else if (py !== ty) py += ty > py ? 1 : -1;
      else if (pz !== tz) pz += tz > pz ? 1 : -1;
      for (let dy = -r; dy <= r; dy += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > r) continue;
            const nx = px + dx;
            const ny = py + dy;
            const nz = pz + dz;
            if (!isInBounds(g, nx, ny, nz)) continue;
            const col = palette[Math.floor(hash3(nx, ny, nz, seed) * palette.length)];
            g.set(nx, ny, nz, col, matKey);
          }
        }
      }
    }
  }
}

function addLeafCluster(g, cx, cy, cz, rx, ry, rz, seed) {
  for (let dy = -ry; dy <= ry; dy += 1) {
    for (let dx = -rx; dx <= rx; dx += 1) {
      for (let dz = 0; dz <= rz; dz += 1) {
        const nx = cx + dx;
        const ny = cy + dy;
        const nz = cz + dz;
        if (!isInBounds(g, nx, ny, nz) || ny < 1) continue;
        const dist = (dx * dx) / Math.max(1, rx * rx) + (dy * dy) / Math.max(1, ry * ry) + (dz * dz) / Math.max(1, rz * rz);
        const jitter = (hash3(nx, ny, nz, seed) - 0.5) * 0.35;
        if (dist + jitter > 0.92) continue;
        // Require touching an existing solid neighbor in the cluster core/wall
        if (
          !g.isSolid(nx, ny, nz) &&
          (g.isSolid(nx - 1, ny, nz) ||
            g.isSolid(nx + 1, ny, nz) ||
            g.isSolid(nx, ny - 1, nz) ||
            g.isSolid(nx, ny + 1, nz) ||
            g.isSolid(nx, ny, nz - 1) ||
            g.isSolid(nx, ny, nz + 1))
        ) {
          const lightBias = dy >= 0 && dz >= 1 ? 0.45 : dy < 0 ? -0.35 : 0;
          const idx = Math.max(
            0,
            Math.min(
              IVY_PALETTE.length - 1,
              Math.floor((hash3(nx, ny, nz, seed + 17) + lightBias * 0.5) * IVY_PALETTE.length),
            ),
          );
          g.set(nx, ny, nz, IVY_PALETTE[idx], 'foliage');
        }
      }
    }
  }
}

export function build(buildId = id, ctx = {}) {
  const W = 48; // 2.40m
  const H = 24; // 1.20m headroom, occupied max y = 22 (1.15m)
  const D = 16; // 0.80m
  const g = grid(W, H, D, voxelSizeMeters);
  g.materialKeys = ['ashlar'];
  g._matIndexByKey = new Map([['ashlar', 1]]);

  const ashlarWall = paint('ashlar', 0x767771, {
    plane: 'xy',
    courseH: 4,
    blockW: 8,
    variance: 0.06,
    mortar: true,
  });

  // 1. Grounded soil bed (y=0..1) and tapering front verge
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const h = hash2(x, z, 11);
      const verge = 11.8 + Math.sin(x * 0.24) * 1.9 + Math.cos(x * 0.57 + 0.8) * 1.1;
      if (z <= verge) {
        const sc = SOIL_PALETTE[Math.floor(h * SOIL_PALETTE.length)];
        g.set(x, 0, z, z < 4 ? 0x464847 : sc, z < 4 ? 'stone' : 'soil');
        if (z < verge - 1.2) {
          g.set(x, 1, z, z < 4 ? 0x525554 : SOIL_PALETTE[Math.floor(hash2(x, z, 23) * 4)], z < 4 ? 'stone' : 'soil');
        } else if (h < 0.72) {
          g.set(x, 1, z, sc, 'soil');
        }
      } else {
        // Tapered loose stone/soil apron right at y=0 for grounded footprint
        if (z < verge + 1.8 && h < 0.55) {
          g.set(x, 0, z, h < 0.22 ? ASHLAR_PALETTE[1] : SOIL_PALETTE[2], h < 0.22 ? 'stone' : 'soil');
        }
      }
    }
  }

  // 2. Back-aligned ashlar wall plinth completely flush at z = 0
  for (let x = 0; x < W; x += 1) {
    // Organic broken skyline height along the wall base (11..19 voxels)
    const wallTop = Math.round(
      14 + Math.sin(x * 0.16) * 2.5 + Math.cos(x * 0.37) * 1.8 + (x >= 12 && x <= 32 ? 2.5 : 0),
    );
    const maxY = Math.min(20, Math.max(9, wallTop));
    for (let y = 0; y <= maxY; y += 1) {
      const depth = y <= 4 ? 4 : y <= 9 ? 3 : 2;
      for (let z = 0; z < depth; z += 1) {
        const h = hash3(x, y, z, 41);
        let col = ashlarWall(x, y, z);
        // Subtle damp darkening near ground level (dry-shell tone shift)
        if (y <= 2 && h < 0.65) col = ASHLAR_PALETTE[6];
        else if (y === 3 && h < 0.4) col = ASHLAR_PALETTE[5];
        // Slight weathered chamfer on front cap edge
        if (y === maxY && z === depth - 1 && h > 0.45) continue;
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // 3. Protruding base plinth stones at y = 2..4, z = 4..5
  for (let x = 1; x < W - 1; x += 1) {
    const h = hash2(x, 5, 59);
    const stoneBreak = Math.floor(x / 6) % 2 === 0;
    if (h > 0.12 && stoneBreak) {
      for (let y = 1; y <= 3; y += 1) {
        const col = ASHLAR_PALETTE[Math.floor(hash3(x, y, 4, 61) * 5)];
        g.set(x, y, 4, col, 'ashlar');
        if (y <= 2 && h > 0.38) g.set(x, y, 5, ASHLAR_PALETTE[5], 'stone');
      }
    }
  }

  // 4. Moss cushions hugging the stone-soil joint and lower ledge
  for (let z = 2; z < 10; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const h = hash2(x, z, 73);
      if (z <= 5 && h < 0.62) {
        for (let y = 2; y <= 5; y += 1) {
          if (g.isSolid(x, y, z) && !g.isSolid(x, y + 1, z) && hash3(x, y, z, 79) < 0.72) {
            g.set(x, y + 1, z, MOSS_PALETTE[Math.floor(hash3(x, y, z, 83) * MOSS_PALETTE.length)], 'foliage');
            break;
          }
        }
      } else if (z >= 5 && z <= 9 && g.isSolid(x, 1, z) && h < 0.45) {
        g.set(x, 2, z, MOSS_PALETTE[Math.floor(h * 5)], 'foliage');
      }
    }
  }

  // 5. Gnarled climbing ivy root crowns & radiating ground roots (6-connected)
  const rootCrowns = [
    { x: 16, z: 6, r: 1 },
    { x: 25, z: 5, r: 1 },
    { x: 35, z: 6, r: 0 },
  ];
  for (const rc of rootCrowns) {
    // Solid collar at soil contact
    drawConnectedLine(g, rc.x, 0, rc.z, rc.x, 4, 4, rc.r, ROOT_PALETTE, 'timber', 101 + rc.x);
    g.set(rc.x, 2, rc.z + 1, ROOT_PALETTE[4], 'endgrain');
    // Sprawling surface roots gripping soil & stone
    drawConnectedLine(g, rc.x, 2, rc.z, rc.x - 5, 1, rc.z + 4, 0, ROOT_PALETTE, 'timber', 113 + rc.x);
    drawConnectedLine(g, rc.x, 2, rc.z, rc.x + 4, 1, rc.z + 3, 0, ROOT_PALETTE, 'timber', 127 + rc.x);
    drawConnectedLine(g, rc.x, 1, rc.z + 1, rc.x - 2, 1, Math.min(11, rc.z + 5), 0, ROOT_PALETTE, 'timber', 131 + rc.x);
  }

  // 6. Main climbing woody vines snaking up the ashlar face
  const vines = [
    [[16, 4, 4], [14, 8, 3], [17, 13, 3], [13, 18, 2], [9, 20, 2]],
    [[16, 4, 4], [19, 9, 3], [21, 14, 3], [24, 19, 2]],
    [[25, 4, 4], [24, 10, 3], [27, 15, 3], [29, 21, 2]],
    [[25, 5, 4], [29, 8, 3], [33, 12, 3], [38, 14, 3]],
    [[35, 3, 5], [36, 7, 4], [34, 11, 3], [37, 16, 2], [41, 17, 2]],
    [[16, 4, 4], [10, 6, 4], [6, 9, 4], [4, 13, 3]],
  ];
  vines.forEach((path, vi) => {
    for (let i = 0; i < path.length - 1; i += 1) {
      const a = path[i];
      const b = path[i + 1];
      drawConnectedLine(g, a[0], a[1], a[2], b[0], b[1], b[2], i < 2 ? 0 : 0, ROOT_PALETTE, 'timber', 200 + vi * 13 + i);
    }
  });

  // 7. Layered ivy foliage clusters anchored directly onto the vine nodes
  const leafNodes = [
    [14, 8, 3, 3, 2, 2],
    [17, 13, 3, 4, 3, 3],
    [13, 17, 2, 3, 3, 2],
    [9, 19, 2, 3, 2, 2],
    [19, 9, 3, 3, 2, 2],
    [21, 14, 3, 4, 3, 3],
    [24, 18, 2, 3, 3, 2],
    [27, 15, 3, 4, 3, 2],
    [29, 20, 2, 3, 2, 2],
    [32, 11, 3, 4, 3, 3],
    [36, 13, 3, 3, 2, 2],
    [37, 16, 2, 3, 2, 2],
    [41, 16, 2, 2, 2, 2],
    [10, 6, 4, 3, 2, 2],
    [6, 9, 4, 3, 2, 2],
    [4, 12, 3, 3, 2, 2],
    [18, 5, 5, 3, 2, 2],
    [28, 6, 5, 3, 2, 2],
  ];
  leafNodes.forEach(([lx, ly, lz, rx, ry, rz], idx) => {
    addLeafCluster(g, lx, ly, lz, rx, ry, rz, 300 + idx * 19);
  });

  // 8. Scattered loose stones & fallen leaves on the ground verge (grounded at y=1..2)
  for (let z = 6; z < 13; z += 1) {
    for (let x = 2; x < W - 2; x += 1) {
      if (!g.isSolid(x, 1, z)) continue;
      const h = hash2(x, z, 401);
      if (h > 0.90) {
        g.set(x, 2, z, ASHLAR_PALETTE[Math.floor(hash2(x, z, 409) * 5)], 'stone');
      } else if (h < 0.08) {
        g.set(x, 2, z, IVY_PALETTE[Math.floor(hash2(x, z, 419) * IVY_PALETTE.length)], 'foliage');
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
