/**
 * @file src/content/packs/flora/standalone/w7_flora_c1_flora_cinnabar_ember_crystal_node.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c1_flora_cinnabar_ember_crystal_node (Cinnabar Ember Crystal Node).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_flora_cinnabar_ember_crystal_node';

export const spec = Object.freeze({
  id: entryId,
  name: 'Cinnabar Ember Crystal Node',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'crystal',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'crystal', 'cinnabar']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.29, 2.88, 2.16]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.29, 2.88, 2.16]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.96,
  amplitudeM: 0.008,
  freqHz: 0.85,
  gustResponse: 0.2,
  phaseSeed: 337,
});

function hash3(x, y, z) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function stampAngularRockShard(g, bx, bz, h, rx, rz, yaw, slopeX, slopeZ, colDark, colMid, colEdge, colVein) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  for (let y = 0; y <= h; y++) {
    const f = y / Math.max(1, h);
    const scale = 1.0 - f * 0.42;
    const wx = Math.max(1.4, rx * scale);
    const wz = Math.max(1.4, rz * scale);
    const span = Math.ceil(Math.max(wx, wz)) + 2;
    for (let dz = -span; dz <= span; dz++) {
      for (let dx = -span; dx <= span; dx++) {
        const lx = dx * cosY - dz * sinY;
        const lz = dx * sinY + dz * cosY;
        const nx = Math.abs(lx) / wx;
        const nz = Math.abs(lz) / wz;
        // Sharp angular hexagonal/octagonal basalt fracture cross-section
        const facet = Math.max(nx, nz, (nx + nz) * 0.74);
        if (facet > 1.0) continue;
        const maxH = h - (lx * slopeX + lz * slopeZ);
        if (y > maxH) continue;
        const gx = Math.round(bx + dx);
        const gz = Math.round(bz + dz);
        const n = hash3(gx, y, gz);
        const isVein = y > 2 && Math.abs(((lx * 0.7 - lz * 0.5 + y * 0.4) % 7 + 7) % 7 - 3.5) < 0.45 && n > 0.42;
        const col = isVein ? colVein : (facet > 0.84 || y >= maxH - 1.2) ? colEdge : y < 3 ? colDark : colMid;
        g.set(gx, y, gz, col, 'stone');
      }
    }
  }
}

function stampBeveledCrystal(g, bx, by, bz, len, r0, dirX, dirY, dirZ, rotA, cols) {
  const dLen = Math.hypot(dirX, dirY, dirZ) || 1;
  const ax = dirX / dLen;
  const ay = dirY / dLen;
  const az = dirZ / dLen;
  // Build orthonormal basis (u, v, axis) for true angled hexagonal crystal prism
  const refX = Math.abs(ay) > 0.9 ? 1 : 0;
  const refY = Math.abs(ay) > 0.9 ? 0 : 1;
  const refZ = 0;
  let ux = refY * az - refZ * ay;
  let uy = refZ * ax - refX * az;
  let uz = refX * ay - refY * ax;
  const uLen = Math.hypot(ux, uy, uz) || 1;
  ux /= uLen; uy /= uLen; uz /= uLen;
  const vx = ay * uz - az * uy;
  const vy = az * ux - ax * uz;
  const vz = ax * uy - ay * ux;

  const cosR = Math.cos(rotA);
  const sinR = Math.sin(rotA);
  const steps = Math.ceil(len * 1.45);

  for (let s = 0; s <= steps; s++) {
    const f = s / steps;
    const dist = f * len;
    // Crisp prismatic shaft (0..0.70) transitioning to sharp 6-sided stepped pyramidal point (0.70..1.0)
    const r = f <= 0.70
      ? r0 * (1.0 - f * 0.08)
      : Math.max(0.55, r0 * 0.944 * (1.0 - (f - 0.70) / 0.30));
    const cx = bx + ax * dist;
    const cy = by + ay * dist;
    const cz = bz + az * dist;
    const rMax = Math.ceil(r + 0.6);

    for (let iv = -rMax; iv <= rMax; iv++) {
      for (let iu = -rMax; iu <= rMax; iu++) {
        // Rotate cross-section around crystal axis so each spire has distinct bevel alignment
        const ru = iu * cosR - iv * sinR;
        const rv = iu * sinR + iv * cosR;
        const h1 = Math.abs(ru) / Math.max(0.45, r);
        const h2 = (Math.abs(ru) * 0.5 + Math.abs(rv) * 0.866025) / Math.max(0.45, r);
        const hex = Math.max(h1, h2);
        if (hex > 1.0) continue;

        const gx = Math.round(cx + ux * iu + vx * iv);
        const gy = Math.round(cy + uy * iu + vy * iv);
        const gz = Math.round(cz + uz * iu + vz * iv);
        if (gy < 1) continue;

        // Smooth translucent internal-to-tip dithered ember gradient + crisp facet edge bevel glints
        const n = hash3(gx, gy, gz);
        const isBevelEdge = hex > 0.78 && f > 0.14;
        const facetSide = (ru * 0.55 + rv * 0.45) / Math.max(0.5, r);
        const grad = f * 0.78 + (isBevelEdge ? 0.18 : 0) + facetSide * 0.12 + (n - 0.5) * 0.18;

        let col;
        if (grad > 0.88) col = cols.amberRim;
        else if (grad > 0.62) col = cols.emberBright;
        else if (grad > 0.36) col = cols.cinnabarMid;
        else if (grad > 0.16) col = cols.crimsonCore;
        else col = cols.garnetBase;

        g.set(gx, gy, gz, col, 'translucent_crystal');
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(58, 68, 58, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;

  const rockDark = paint('ashlar', 0x221d1c);
  const rockMid = paint('ashlar', 0x39312f);
  const rockEdge = paint('ashlar', 0x524845);
  const oreVein = paint('glaze', 0x872318);

  const cols = {
    garnetBase: paint('scale', 0x5c1112),
    crimsonCore: paint('scale', 0x991b18),
    cinnabarMid: paint('scale', 0xd6361c),
    emberBright: paint('glaze', 0xe85420),
    amberRim: paint('glaze', 0xf77b2e),
  };

  const cx = 29, cz = 29;
  // Irregular jagged fractured basalt outcrop cluster (ZERO circular coaster disc!)
  const rockShards = [
    [cx - 3, cz - 1, 13, 12, 9, 0.35, 0.25, 0.18],
    [cx + 8, cz + 4, 10, 9, 8, -0.55, -0.28, 0.22],
    [cx - 11, cz + 6, 9, 8, 7, 1.05, 0.32, -0.15],
    [cx + 4, cz - 10, 11, 8, 9, -1.15, -0.18, -0.26],
    [cx - 8, cz - 9, 8, 7, 6, 0.8, 0.22, -0.24],
    [cx + 12, cz - 4, 7, 6, 5, -0.2, -0.35, 0.14],
    [cx - 1, cz + 11, 7, 7, 5, 0.65, 0.15, 0.32],
  ];
  for (const [bx, bz, h, rx, rz, yaw, sx, sz] of rockShards) {
    stampAngularRockShard(g, bx, bz, h, rx, rz, yaw, sx, sz, rockDark, rockMid, rockEdge, oreVein);
  }

  // Primary slender beveled hexagonal cinnabar crystal prisms erupting from basalt matrix
  const primary = [
    [cx - 1, 7, cz, 56, 4.4, 0.08, 1.0, -0.06, 0.25],
    [cx - 7, 6, cz + 4, 42, 3.4, -0.32, 0.92, 0.22, 0.9],
    [cx + 7, 6, cz - 3, 46, 3.6, 0.30, 0.93, -0.18, 1.5],
    [cx - 4, 5, cz - 7, 36, 3.0, -0.22, 0.92, -0.32, 2.1],
    [cx + 5, 5, cz + 7, 33, 2.8, 0.25, 0.90, 0.34, 0.55],
  ];
  for (const [bx, by, bz, len, r0, dx, dy, dz, rotA] of primary) {
    stampBeveledCrystal(g, bx, by, bz, len, r0, dx, dy, dz, rotA, cols);
  }

  // Sharp radiating secondary crystal shards & splinter points at LOD0
  if (!lod1) {
    const shards = [
      [cx - 12, 4, cz - 1, 25, 2.0, -0.52, 0.84, -0.12, 0.4],
      [cx + 12, 4, cz + 3, 27, 2.1, 0.48, 0.86, 0.18, 1.2],
      [cx + 2, 5, cz - 12, 23, 1.9, 0.12, 0.85, -0.50, 1.8],
      [cx - 2, 4, cz + 12, 21, 1.8, -0.14, 0.84, 0.52, 2.4],
      [cx - 9, 6, cz + 10, 20, 1.7, -0.42, 0.82, 0.38, 0.7],
      [cx + 9, 6, cz - 9, 22, 1.8, 0.40, 0.84, -0.36, 1.9],
      [cx + 3, 7, cz + 2, 29, 2.1, 0.16, 0.97, 0.14, 0.1],
    ];
    for (const [bx, by, bz, len, r0, dx, dy, dz, rotA] of shards) {
      stampBeveledCrystal(g, bx, by, bz, len, r0, dx, dy, dz, rotA, cols);
    }
  }

  return finish(id, g, ctx);
}

export default build;
