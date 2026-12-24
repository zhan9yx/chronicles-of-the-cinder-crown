/**
 * @file src/content/packs/buildings_civic/foundation_edge_kit/fnd_edge_ash_cinder_hearth_dump.js
 * Wave BLD-FOUNDATION-EDGE-36 / Slice F03: Ash & Cinder Hearth Dump
 *
 * Footprint: 2.40m (W) x 0.85m (H) x 1.00m (D), Voxel size: 0.05m.
 * Workshop exterior stone wall apron flush at z = 0, soot-stained behind a banked
 * cold hearth ash, charcoal cinder, and clinker dump with half-burnt split logs
 * and an angled forged-iron hearth shovel leaning solidly against the wall.
 * Strictly dry-shell, cold ash (zero magma/emissive), 6-connected grounded geometry.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_ash_cinder_hearth_dump';
export const entryId = id;
export const nameZh = '灶灰炉渣墙脚倾倒堆';
export const subGroup = 'organic_grounding';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['workshop', 'industrial', 'village', 'old_quarter']),
  footprintM: Object.freeze([2.4, 0.85, 1.0]),
  voxelSizeMeters,
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

function hash3(x, y, z, seed = 71) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash2(x, z, seed = 47) {
  return hash3(x, 0, z, seed);
}

const WALL_PALETTE = Object.freeze([
  0x5c5b57, 0x6a6862, 0x77746c, 0x847f75, 0x454340, 0x31302e,
]);
const SOOT_PALETTE = Object.freeze([
  0x222120, 0x2b2928, 0x353331,
]);
const ASH_PALETTE = Object.freeze([
  0x8b8984, 0x99968f, 0xa8a49c, 0x7a7873, 0x686662, 0xb5b0a7,
]);
const CINDER_PALETTE = Object.freeze([
  0x262524, 0x32302e, 0x3f3c39, 0x4b4641, 0x1c1b1a,
]);
const LOG_PALETTE = Object.freeze([
  0x4f3a28, 0x5c4430, 0x3b2b1e, 0x231d19,
]);
const IRON_PALETTE = Object.freeze([
  0x3a3e42, 0x484d52, 0x575c61, 0x2c2f33,
]);

function drawLine6(g, x0, y0, z0, x1, y1, z1, colFn, matKey) {
  const W = g.w ?? g.width ?? 48;
  const H = g.h ?? g.height ?? 18;
  const D = g.d ?? g.depth ?? 20;
  let px = Math.round(x0);
  let py = Math.round(y0);
  let pz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);
  const steps = Math.max(1, Math.abs(tx - px) + Math.abs(ty - py) + Math.abs(tz - pz));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const gx = Math.round(x0 + (x1 - x0) * t);
    const gy = Math.round(y0 + (y1 - y0) * t);
    const gz = Math.round(z0 + (z1 - z0) * t);
    while (px !== gx || py !== gy || pz !== gz) {
      if (px !== gx) px += gx > px ? 1 : -1;
      else if (py !== gy) py += gy > py ? 1 : -1;
      else if (pz !== gz) pz += gz > pz ? 1 : -1;
      if (px < 0 || px >= W || py < 0 || py >= H || pz < 0 || pz >= D) continue;
      g.set(px, py, pz, colFn(px, py, pz), matKey);
    }
  }
}

export function build(buildId = id, ctx = {}) {
  const W = 48; // 2.40m
  const H = 18; // 0.90m headroom, occupied max y = 16 (0.85m)
  const D = 20; // 1.00m
  const g = grid(W, H, D, voxelSizeMeters);
  g.materialKeys = ['ashlar'];
  g._matIndexByKey = new Map([['ashlar', 1]]);

  const wallPaint = paint('ashlar', 0x6f6d66, {
    plane: 'xy',
    courseH: 3,
    blockW: 8,
    variance: 0.06,
    mortar: true,
  });

  // 1. Grounded dusty ash/soil footprint across y = 0
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const h = hash2(x, z, 13);
      const spill = 14.5 + Math.sin(x * 0.19 - 0.6) * 2.8 + Math.cos(x * 0.43) * 1.3;
      if (z <= spill) {
        const isAshZone = x >= 8 && x <= 40 && z >= 3;
        const h2 = hash2(x, z, 23);
        const col = isAshZone
          ? (h < 0.7 ? ASH_PALETTE[Math.floor(h2 * ASH_PALETTE.length)] : CINDER_PALETTE[Math.floor(h2 * CINDER_PALETTE.length)])
          : (h2 < 0.25 ? ASH_PALETTE[Math.floor(h * 4)] : (h2 < 0.65 ? WALL_PALETTE[Math.floor(h * WALL_PALETTE.length)] : CINDER_PALETTE[Math.floor(h * 3)]));
        g.set(x, 0, z, col, isAshZone ? 'sand' : 'soil');
      } else if (z < spill + 2.0 && h < 0.32) {
        g.set(x, 0, z, ASH_PALETTE[Math.floor(hash2(x, z, 29) * 4)], 'sand');
      }
    }
  }

  // 2. Back-aligned soot-stained stone wall apron flush at z = 0
  for (let x = 0; x < W; x += 1) {
    const wallTop = Math.round(10 + Math.sin(x * 0.17) * 1.2 + (x > 14 && x < 34 ? 2 : 0));
    for (let y = 0; y <= wallTop; y += 1) {
      const depth = y <= 4 ? 4 : 3;
      for (let z = 0; z < depth; z += 1) {
        const h = hash3(x, y, z, 31);
        let col = wallPaint(x, y, z);
        // Soot plume rising behind the banked ash heap (x=14..34)
        const sootDist = Math.abs(x - 23.5) / 11.0;
        const sootBand = (1 - sootDist) * (1 - y / 13.5);
        if (z >= depth - 1 && sootBand > 0.25 && h < sootBand * 0.95) {
          col = SOOT_PALETTE[Math.floor(h * SOOT_PALETTE.length)];
        }
        if (y === wallTop && z === depth - 1 && h > 0.58) continue;
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // 3. Banked conical cold hearth ash & charcoal cinder heap against z = 3..15
  for (let z = 3; z < D - 2; z += 1) {
    for (let x = 4; x < W - 4; x += 1) {
      const dx1 = (x - 22.5) / 13.5;
      const dz1 = (z - 4.5) / 10.5;
      const mound1 = Math.max(0, 1 - Math.sqrt(dx1 * dx1 + dz1 * dz1));

      const dx2 = (x - 31.5) / 9.0;
      const dz2 = (z - 6.0) / 8.0;
      const mound2 = Math.max(0, 0.72 - Math.sqrt(dx2 * dx2 + dz2 * dz2));

      const hNoise = (hash2(x, z, 59) - 0.5) * 0.14;
      const mh = Math.max(mound1, mound2) + hNoise;
      const topY = Math.floor(mh * 8.5);
      if (topY <= 0) continue;

      for (let y = 1; y <= topY; y += 1) {
        const ch = hash3(x, y, z, 73);
        const isCinder = ch > 0.68 || (y === topY && dx2 * dx2 + dz2 * dz2 < 0.35 && ch > 0.42);
        const col = isCinder
          ? CINDER_PALETTE[Math.floor(hash3(x, y, z, 79) * CINDER_PALETTE.length)]
          : ASH_PALETTE[Math.floor(hash3(x, y, z, 83) * ASH_PALETTE.length)];
        g.set(x, y, z, col, isCinder ? 'stone' : 'sand');
      }
    }
  }

  // 4. Chunky vitrified clinker lumps embedded at the base toe of the heap
  const clinkers = [
    [12, 1, 10], [16, 2, 12], [20, 2, 13], [27, 2, 12], [33, 2, 11], [37, 1, 9],
  ];
  clinkers.forEach(([cx, cy, cz], idx) => {
    if (!g.isSolid(cx, cy - 1, cz)) return;
    g.set(cx, cy, cz, CINDER_PALETTE[idx % CINDER_PALETTE.length], 'stone');
    if (g.isSolid(cx + 1, cy - 1, cz)) {
      g.set(cx + 1, cy, cz, CINDER_PALETTE[(idx + 1) % CINDER_PALETTE.length], 'stone');
    }
    if (idx % 2 === 0 && g.isSolid(cx, cy, cz)) {
      g.set(cx, cy + 1, cz, CINDER_PALETTE[3], 'stone');
    }
  });

  // 5. Two discarded half-burnt split logs partially bedded in the ash mound
  drawLine6(
    g,
    13, 2, 8,
    20, 5, 11,
    (x, y, z) => (x >= 18 ? LOG_PALETTE[3] : LOG_PALETTE[Math.floor(hash3(x, y, z, 109) * 3)]),
    'timber',
  );
  // Endgrain cut face on unburnt end of log 1
  g.set(13, 2, 8, 0x7b5c3f, 'endgrain');

  drawLine6(
    g,
    28, 3, 9,
    34, 2, 13,
    (x, y, z) => (x <= 30 ? LOG_PALETTE[3] : LOG_PALETTE[Math.floor(hash3(x, y, z, 113) * 3)]),
    'timber',
  );
  g.set(34, 2, 13, 0x73563a, 'endgrain');

  // 6. Forged-iron hearth shovel leaning solidly against the stone wall (x=9..11)
  // Handle shaft running from bedded ash blade socket at (10, 3, 7) straight up to wall contact at (10, 10, 3)
  drawLine6(
    g,
    10, 3, 7,
    10, 10, 3,
    (x, y, z) => (y >= 9 ? IRON_PALETTE[0] : LOG_PALETTE[Math.floor(hash3(x, y, z, 131) * 2)]),
    'timber',
  );
  // Ensure wall backing right behind shovel contact is solid (no weathered notch)
  for (let wy = 9; wy <= 11; wy += 1) {
    for (let wx = 9; wx <= 11; wx += 1) {
      g.set(wx, wy, 2, wallPaint(wx, wy, 2), 'ashlar');
    }
  }
  // Iron D-grip / crossbar at top of handle resting flush against wall face (z=2)
  g.set(9, 10, 3, IRON_PALETTE[1], 'forged_metal');
  g.set(11, 10, 3, IRON_PALETTE[1], 'forged_metal');
  g.set(10, 11, 3, IRON_PALETTE[2], 'forged_metal');
  // Shovel blade bedded into the ash heap at y=1..4, z=6..8
  for (let by = 1; by <= 4; by += 1) {
    for (let bx = 9; bx <= 11; bx += 1) {
      const bz = by <= 2 ? 8 : 7;
      const col = IRON_PALETTE[Math.floor(hash3(bx, by, bz, 149) * IRON_PALETTE.length)];
      g.set(bx, by, bz, col, by <= 2 ? 'iron' : 'forged_metal');
      if (by === 1) {
        g.set(bx, 1, bz + 1, IRON_PALETTE[3], 'iron');
      }
    }
  }
  // Connect shaft base cleanly to blade socket
  g.set(10, 3, 7, IRON_PALETTE[1], 'forged_metal');
  g.set(10, 2, 7, IRON_PALETTE[2], 'forged_metal');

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
