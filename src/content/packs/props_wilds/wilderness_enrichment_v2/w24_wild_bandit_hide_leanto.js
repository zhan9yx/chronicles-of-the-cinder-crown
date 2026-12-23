/**
 * @file src/content/packs/props_wilds/wilderness_enrichment_v2/w24_wild_bandit_hide_leanto.js
 * Wave-25C2 high-craft micro-voxel bandit hide lean-to (VS = 0.020).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_wild_bandit_hide_leanto';
const VS = 0.020;

const MATS = [
  'timber',
  'endgrain',
  'stone',
  'ashlar',
  'fabric',
  'fur',
  'iron',
  'brass',
  'thatch',
  'soil',
  'foliage',
];

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  ) >>> 0;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function drawCapsule(grid, x0, y0, z0, x1, y1, z1, r0, r1, colorFn, matKey) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(1, Math.ceil(len * 2.2));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const cz = z0 + dz * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r + 0.5);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          const d = Math.hypot(ox, oy, oz);
          if (d <= r + 0.15) {
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            const pz = Math.round(cz + oz);
            if (grid.inBounds(px, py, pz)) {
              grid.set(px, py, pz, colorFn(px, py, pz, t), matKey);
            }
          }
        }
      }
    }
  }
}

function drawCrookedPole(grid, x0, y0, z0, x1, y1, z1, r0, r1, bendX, bendZ, colorFn, matKey) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.2));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const knot = Math.sin(t * Math.PI * 3.0) * 0.45;
    const cx = x0 + (x1 - x0) * t + bendX * bow + knot * 0.35;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t + bendZ * bow;
    const r = r0 + (r1 - r0) * t + (Math.sin(t * Math.PI * 5.0) > 0.85 ? 0.35 : 0);
    const ir = Math.ceil(r + 0.6);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.15) {
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            const pz = Math.round(cz + oz);
            if (grid.inBounds(px, py, pz)) {
              grid.set(px, py, pz, colorFn(px, py, pz, t), matKey);
            }
          }
        }
      }
    }
  }
}

function drawRopeLashing(grid, cx, cy, cz, radius, wraps, colorFn) {
  for (let w = 0; w < wraps; w += 1) {
    const wy = cy + (w - (wraps - 1) * 0.5) * 1.45;
    const segs = 28;
    for (let s = 0; s < segs; s += 1) {
      const a = (s / segs) * Math.PI * 2;
      const tilt = Math.sin(a + w * 1.1) * 0.9;
      const px = cx + Math.cos(a) * radius;
      const pz = cz + Math.sin(a) * radius;
      const py = wy + tilt;
      for (let dy = 0; dy <= 1; dy += 1) {
        const ix = Math.round(px);
        const iy = Math.round(py + dy * 0.6);
        const iz = Math.round(pz);
        if (grid.inBounds(ix, iy, iz)) {
          grid.set(ix, iy, iz, colorFn(ix, iy, iz), 'thatch');
        }
      }
    }
  }
}

function drawSolidBox(grid, x0, y0, z0, x1, y1, z1, colorFn, matKey) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(grid.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(grid.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(grid.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        grid.set(x, y, z, colorFn(x, y, z), matKey);
      }
    }
  }
}

export function build(ctx = {}) {
  const dimX = 168;
  const dimY = 114;
  const dimZ = 148;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATS,
  });

  const pBark = paint('timber', 0x56412f, { plankW: 3, plankLen: 18, variance: 0.12 });
  const pBarkDark = paint('timber', 0x3d2e20, { plankW: 3, plankLen: 14, variance: 0.10 });
  const pEnd = paint('endgrain', 0x7c6045, { variance: 0.09 });
  const pStone = paint('ashlar', 0x6f6c64, { courseH: 4, blockW: 8, variance: 0.11 });
  const pStoneDark = paint('ashlar', 0x54524c, { courseH: 3, blockW: 7, variance: 0.10 });
  const pMoss = paint('fur', 0x4b5c34, { variance: 0.10 });
  const pRope = paint('thatch', 0x9b8054, { variance: 0.09 });
  const pSoil = (x, _y, z) => ((Math.floor(x / 8) + Math.floor(z / 8)) & 1) === 0 ? 0x4f4132 : 0x493b2d;
  const pSoilEdge = (x, _y, z) => ((Math.floor(x / 7) + Math.floor(z / 7)) & 1) === 0 ? 0x5c4d3a : 0x544634;
  const pIron = paint('metal', 0x52585e, { variance: 0.06 });
  const pBrass = paint('metal', 0xa88642, { variance: 0.06 });
  const pCrate = paint('timber', 0x6f5134, { plankW: 4, plankLen: 16, variance: 0.07 });
  const pCrateTrim = paint('timber', 0x4a3521, { plankW: 3, plankLen: 12, variance: 0.06 });

  // Leather patchwork palette (all integer hex)
  const hideColors = [
    () => 0x724f32,
    () => 0x5a3c26,
    () => 0x8a623c,
    () => 0x4a3425,
  ];
  const pFurPelt = (x, y, z) => ((Math.floor((x + y) / 4) ^ Math.floor(z / 4)) & 1) === 0 ? 0x6d5d4d : 0x5f5042;
  const pFurPeltDark = () => 0x3b3129;
  const pStitch = () => 0xb69c72;

  const cx = 84;
  const frontZ = 104;
  const backZ = 38;
  const leftX = 28;
  const rightX = 140;
  const frontRidgeY = 92;
  const backRidgeY = 38;

  // 1. Irregular packed earth camp pad (grounded y = 0..1)
  for (let z = 24; z <= 122; z += 1) {
    for (let x = 14; x <= 154; x += 1) {
      const nx = (x - cx) / 68;
      const nz = (z - 72) / 48;
      const n = Math.sin(x * 0.11 + z * 0.09) * 0.08 + Math.cos(x * 0.19 - z * 0.13) * 0.05;
      const d = Math.hypot(nx, nz) + n;
      if (d <= 0.94) {
        const h = d < 0.72 ? 1 : 0;
        const col = d < 0.78 ? pSoil(x, 0, z) : pSoilEdge(x, 0, z);
        for (let y = 0; y <= h; y += 1) {
          grid.set(x, y, z, col, 'soil');
        }
        // Scatter subtle edge pebbles
        if (d > 0.78 && d < 0.92 && hash3(x, 1, z) > 0.965) {
          grid.set(x, 1, z, pStone(x, 1, z), 'stone');
        }
      }
    }
  }

  // 2. Layered fieldstone & timber windbreak back wall (rear z = 32..43)
  const wallLen = rightX - leftX + 16;
  for (let x = leftX - 8; x <= rightX + 8; x += 1) {
    const u = (x - (leftX - 8)) / wallLen;
    const endTaper = Math.sin(clamp(u, 0, 1) * Math.PI);
    const maxStoneH = Math.round(11 + endTaper * 12 + Math.sin(x * 0.23) * 2.2 + Math.cos(x * 0.11) * 1.5);
    const zCurve = Math.round(Math.sin(u * Math.PI) * -4);
    for (let y = 0; y <= maxStoneH; y += 1) {
      const course = Math.floor(y / 5);
      const halfThick = 4.2 - y * 0.055 + Math.sin(x * 0.37 + course * 1.9) * 0.7;
      for (let dz = -Math.ceil(halfThick); dz <= Math.ceil(halfThick); dz += 1) {
        const gz = backZ + zCurve + dz;
        if (!grid.inBounds(x, y, gz)) continue;
        const edgeJitter = (hash3(x, course, dz) - 0.5) * 0.9;
        if (Math.abs(dz) <= halfThick + edgeJitter) {
          const isMoss = y > 6 && y < maxStoneH - 2 && hash3(x, y, gz + 99) > 0.87 && dz > 0;
          const col = isMoss
            ? pMoss(x, y, gz)
            : ((x + course * 5) % 13 < 2 ? pStoneDark(x, y, gz) : pStone(x, y, gz));
          grid.set(x, y, gz, col, isMoss ? 'foliage' : 'stone');
        }
      }
    }
  }
  // Rough timber windbreak top logs resting across fieldstone back wall
  for (let logIdx = 0; logIdx < 3; logIdx += 1) {
    const ly = 21 + logIdx * 5;
    const lz = backZ - 2 + (logIdx % 2) * 1.5;
    drawCrookedPole(
      grid,
      leftX - 6, ly, lz,
      rightX + 6, ly + (logIdx === 1 ? 1 : -1), lz + (logIdx === 2 ? -1 : 1),
      2.6, 2.2,
      0.8, (logIdx - 1) * 1.2,
      (x, y, z) => (x < leftX - 4 || x > rightX + 4 ? pEnd(x, y, z) : pBark(x, y, z)),
      'timber'
    );
  }
  // End grain caps on windbreak logs
  for (let y = 19; y <= 34; y += 5) {
    drawCapsule(grid, leftX - 7, y, backZ - 2, leftX - 5, y, backZ - 2, 2.2, 2.2, (x, py, z) => pEnd(x, py, z), 'endgrain');
    drawCapsule(grid, rightX + 5, y, backZ - 2, rightX + 7, y, backZ - 2, 2.0, 2.0, (x, py, z) => pEnd(x, py, z), 'endgrain');
  }

  // 3. Crooked bark-textured forked timber poles (front & rear) + ridge poles + diagonal braces
  const poleL_top = [leftX + 2, frontRidgeY, frontZ];
  const poleR_top = [rightX - 2, frontRidgeY - 2, frontZ - 2];

  // Front left forked pole
  drawCrookedPole(grid, leftX - 2, 0, frontZ + 2, poleL_top[0], poleL_top[1] - 4, poleL_top[2], 3.4, 2.7, -2.1, 1.3, (x, y, z) => pBark(x, y, z), 'timber');
  // Y-fork prongs
  drawCapsule(grid, poleL_top[0], poleL_top[1] - 8, poleL_top[2], poleL_top[0] - 4, poleL_top[1] + 5, poleL_top[2] - 4, 2.1, 1.5, (x, y, z) => pBarkDark(x, y, z), 'timber');
  drawCapsule(grid, poleL_top[0], poleL_top[1] - 8, poleL_top[2], poleL_top[0] + 4, poleL_top[1] + 5, poleL_top[2] + 4, 2.1, 1.5, (x, y, z) => pBarkDark(x, y, z), 'timber');

  // Front right forked pole
  drawCrookedPole(grid, rightX + 2, 0, frontZ, poleR_top[0], poleR_top[1] - 4, poleR_top[2], 3.5, 2.7, 2.2, -1.1, (x, y, z) => pBark(x, y, z), 'timber');
  drawCapsule(grid, poleR_top[0], poleR_top[1] - 8, poleR_top[2], poleR_top[0] - 4, poleR_top[1] + 5, poleR_top[2] + 4, 2.1, 1.5, (x, y, z) => pBarkDark(x, y, z), 'timber');
  drawCapsule(grid, poleR_top[0], poleR_top[1] - 8, poleR_top[2], poleR_top[0] + 4, poleR_top[1] + 5, poleR_top[2] - 4, 2.1, 1.5, (x, y, z) => pBarkDark(x, y, z), 'timber');

  // Short rear support poles seated behind windbreak
  drawCrookedPole(grid, leftX + 2, 0, backZ + 1, leftX + 2, backRidgeY + 2, backZ + 1, 2.8, 2.3, -1.0, 0.8, (x, y, z) => pBarkDark(x, y, z), 'timber');
  drawCrookedPole(grid, rightX - 2, 0, backZ + 1, rightX - 2, backRidgeY + 2, backZ + 1, 2.8, 2.3, 1.2, -0.6, (x, y, z) => pBarkDark(x, y, z), 'timber');

  // Front horizontal ridge log
  drawCrookedPole(
    grid,
    leftX - 10, frontRidgeY + 1, frontZ,
    rightX + 10, frontRidgeY - 1, frontZ - 2,
    2.8, 2.5,
    0.0, 1.1,
    (x, y, z) => (x < leftX - 8 || x > rightX + 8 ? pEnd(x, y, z) : pBark(x, y, z)),
    'timber'
  );

  // Diagonal rafters sloping from front ridge to rear windbreak
  const rafterXs = [leftX + 3, cx - 22, cx + 22, rightX - 3];
  for (let i = 0; i < rafterXs.length; i += 1) {
    const rx = rafterXs[i];
    const fz = frontZ + 2;
    const fy = frontRidgeY - 1 + (i === 1 ? 0.5 : i === 2 ? -0.5 : 0);
    drawCrookedPole(grid, rx, fy, fz, rx, backRidgeY - 1, backZ - 4, 2.1, 1.8, (i % 2 === 0 ? 0.6 : -0.6), 0.3, (x, y, z) => pBarkDark(x, y, z), 'timber');
  }

  // Side diagonal braces from front poles down to mid-side
  drawCapsule(grid, leftX, 54, frontZ + 1, leftX + 1, 30, backZ + 38, 1.9, 1.7, (x, y, z) => pBarkDark(x, y, z), 'timber');
  drawCapsule(grid, leftX + 1, 30, backZ + 38, leftX + 2, 0, backZ + 36, 1.9, 1.8, (x, y, z) => pBarkDark(x, y, z), 'timber');
  drawCapsule(grid, rightX, 54, frontZ - 1, rightX - 1, 30, backZ + 36, 1.9, 1.7, (x, y, z) => pBarkDark(x, y, z), 'timber');
  drawCapsule(grid, rightX - 1, 30, backZ + 36, rightX - 2, 0, backZ + 34, 1.9, 1.8, (x, y, z) => pBarkDark(x, y, z), 'timber');

  // Front knee braces
  drawCapsule(grid, leftX + 1, 66, frontZ + 1, leftX + 20, frontRidgeY - 1, frontZ + 1, 1.8, 1.6, (x, y, z) => pBarkDark(x, y, z), 'timber');
  drawCapsule(grid, rightX - 1, 66, frontZ - 1, rightX - 20, frontRidgeY - 2, frontZ - 1, 1.8, 1.6, (x, y, z) => pBarkDark(x, y, z), 'timber');

  // Rope lashings at all structural joints
  drawRopeLashing(grid, poleL_top[0], poleL_top[1] - 2, poleL_top[2], 3.8, 4, (x, y, z) => pRope(x, y, z));
  drawRopeLashing(grid, poleR_top[0], poleR_top[1] - 2, poleR_top[2], 3.8, 4, (x, y, z) => pRope(x, y, z));
  drawRopeLashing(grid, leftX + 2, backRidgeY + 1, backZ + 1, 3.2, 3, (x, y, z) => pRope(x, y, z));
  drawRopeLashing(grid, rightX - 2, backRidgeY + 1, backZ + 1, 3.2, 3, (x, y, z) => pRope(x, y, z));
  drawRopeLashing(grid, cx - 22, frontRidgeY, frontZ - 0.5, 3.1, 3, (x, y, z) => pRope(x, y, z));
  drawRopeLashing(grid, cx + 22, frontRidgeY - 1, frontZ - 1, 3.1, 3, (x, y, z) => pRope(x, y, z));

  // 4. Organic draped stitched leather/fur hide patchwork canopy with sagging edges
  const canopyX0 = leftX - 10;
  const canopyX1 = rightX + 10;
  const canopyZ0 = backZ - 8;
  const canopyZ1 = frontZ + 10;

  for (let z = canopyZ0; z <= canopyZ1; z += 1) {
    const v = clamp((z - canopyZ0) / (canopyZ1 - canopyZ0), 0, 1); // 0 rear, 1 front
    for (let x = canopyX0; x <= canopyX1; x += 1) {
      const u = clamp((x - canopyX0) / (canopyX1 - canopyX0), 0, 1); // 0 left, 1 right

      // Ragged organic outer perimeter for draped hide edges
      const edgeNoiseL = Math.sin(z * 0.16) * 0.032 + Math.cos(z * 0.41) * 0.014;
      const edgeNoiseR = Math.cos(z * 0.15) * 0.032 + Math.sin(z * 0.37) * 0.014;
      const edgeNoiseF = Math.sin(x * 0.19) * 0.048 + Math.cos(x * 0.43) * 0.018;
      const edgeNoiseB = Math.sin(x * 0.14) * 0.030;
      if (u < 0.02 + edgeNoiseL || u > 0.98 - edgeNoiseR) continue;
      if (v > 0.97 + edgeNoiseF || v < 0.03 + edgeNoiseB) continue;

      // Linear slope from rear windbreak to front ridge
      const baseRoofY = backRidgeY + 2 + (frontRidgeY + 2 - (backRidgeY + 2)) * v;
      // Catenary sag between rafters (3 bays across width)
      const bayPhase = ((u * 3.0) % 1.0 + 1.0) % 1.0;
      const sagBetweenRafters = Math.sin(bayPhase * Math.PI) * 3.8;
      // Slight longitudinal sag
      const sagLong = Math.sin(v * Math.PI) * 2.4;
      // Gentle drape fold ripple
      const ripple = Math.sin(u * Math.PI * 7.0 + v * 2.2) * 0.9;
      // Drooping edges on left/right/front overhangs
      const leftDrop = u < 0.13 ? Math.pow((0.13 - u) / 0.13, 1.55) * 16 : 0;
      const rightDrop = u > 0.87 ? Math.pow((u - 0.87) / 0.13, 1.55) * 15 : 0;
      const frontDrop = v > 0.88 ? Math.pow((v - 0.88) / 0.12, 1.5) * 11 : 0;

      const py = baseRoofY - sagBetweenRafters - sagLong + ripple - leftDrop - rightDrop - frontDrop;

      // Patchwork grid selection with irregular seams
      const patchWarpU = u + Math.sin(v * 9.0) * 0.025;
      const patchWarpV = v + Math.cos(u * 8.0) * 0.028;
      const pu = Math.floor(patchWarpU * 4.0);
      const pv = Math.floor(patchWarpV * 3.0);
      const patchIdx = Math.abs(pu * 3 + pv * 5) % hideColors.length;

      // Fur pelt overlay on right-rear quadrant
      const isFurPatch = pu >= 2 && pv === 1 && u < 0.86;
      const seamU = Math.abs((patchWarpU * 4.0) - Math.round(patchWarpU * 4.0));
      const seamV = Math.abs((patchWarpV * 3.0) - Math.round(patchWarpV * 3.0));
      const isSeam = seamU < 0.045 || seamV < 0.045;
      const isStitch = isSeam && (((x + z) & 3) === 0);

      const thickness = isFurPatch ? 2 : 1;
      for (let dt = 0; dt <= thickness; dt += 1) {
        const gy = Math.round(py - dt);
        if (!grid.inBounds(x, gy, z)) continue;
        let col;
        let mat;
        if (isStitch) {
          col = pStitch(x, gy, z);
          mat = 'thatch';
        } else if (isFurPatch) {
          col = (dt === 0 && hash3(x, gy, z) > 0.65) ? pFurPeltDark(x, gy, z) : pFurPelt(x, gy, z);
          mat = 'fur';
        } else {
          col = isSeam ? mixHex(hideColors[patchIdx](x, gy, z), 0x2a1c12, 0.38) : hideColors[patchIdx](x, gy, z);
          mat = 'fabric';
        }
        grid.set(x, gy, z, col, mat);
      }
    }
  }

  // Draped wolf/bear hide flap hanging on left front side edge for organic silhouette
  for (let y = 52; y <= 84; y += 1) {
    const ty = (y - 52) / 32;
    const zSpan = 16 * Math.sin(ty * Math.PI * 0.85 + 0.3);
    for (let dz = -Math.round(zSpan); dz <= Math.round(zSpan); dz += 1) {
      const gz = Math.round(frontZ - 14 + dz);
      const waveX = Math.round(leftX - 8 + Math.sin(ty * 5.0 + dz * 0.25) * 1.6);
      const col = Math.abs(dz) > zSpan * 0.72 ? pFurPeltDark(waveX, y, gz) : pFurPelt(waveX, y, gz);
      grid.set(waveX, y, gz, col, 'fur');
      grid.set(waveX + 1, y, gz, col, 'fur');
    }
  }

  // 5. Tensioned guy ropes & angled wooden stakes (left & right front)
  const stakeL = [leftX - 18, 0, frontZ + 22];
  const stakeR = [rightX + 18, 0, frontZ + 18];
  drawCapsule(grid, stakeL[0] + 1, 0, stakeL[2] - 1, stakeL[0] - 2, 13, stakeL[2] + 3, 2.0, 1.5, (x, y, z) => pBarkDark(x, y, z), 'timber');
  drawCapsule(grid, stakeR[0] - 1, 0, stakeR[2] - 1, stakeR[0] + 2, 13, stakeR[2] + 3, 2.0, 1.5, (x, y, z) => pBarkDark(x, y, z), 'timber');
  drawCapsule(grid, poleL_top[0], poleL_top[1] - 2, poleL_top[2], stakeL[0] - 1, 10, stakeL[2] + 2, 0.85, 0.85, (x, y, z) => pRope(x, y, z), 'thatch');
  drawCapsule(grid, poleR_top[0], poleR_top[1] - 2, poleR_top[2], stakeR[0] + 1, 10, stakeR[2] + 2, 0.85, 0.85, (x, y, z) => pRope(x, y, z), 'thatch');

  // 6. Interior props (all seated firmly on floor y = 1..2)
  // 6a. Bandit supply crate (front-left interior)
  const cX0 = 40, cX1 = 62, cZ0 = 56, cZ1 = 76, cY0 = 1, cY1 = 19;
  drawSolidBox(grid, cX0, cY0, cZ0, cX1, cY1, cZ1, (x, y, z) => pCrate(x, y, z), 'timber');
  // Crate recessed planks feel via framing battens
  for (let y = cY0; y <= cY1; y += 1) {
    for (const bx of [cX0, cX1]) {
      for (const bz of [cZ0, cZ1]) {
        grid.set(bx, y, bz, pCrateTrim(bx, y, bz), 'timber');
      }
    }
  }
  drawSolidBox(grid, cX0 - 1, cY1 - 2, cZ0 - 1, cX1 + 1, cY1, cZ1 + 1, (x, y, z) => pCrateTrim(x, y, z), 'timber');
  drawSolidBox(grid, cX0 - 1, cY0, cZ0 - 1, cX1 + 1, cY0 + 2, cZ1 + 1, (x, y, z) => pCrateTrim(x, y, z), 'timber');
  // Iron corner straps
  for (const bx of [cX0 - 1, cX1 + 1]) {
    for (const bz of [cZ0 - 1, cZ1 + 1]) {
      grid.set(bx, cY1 - 1, bz, pIron(bx, cY1 - 1, bz), 'iron');
      grid.set(bx, cY0 + 1, bz, pIron(bx, cY0 + 1, bz), 'iron');
    }
  }
  // Loot sack leaning against crate
  for (let y = 1; y <= 14; y += 1) {
    const t = (y - 1) / 13;
    const rad = 5.5 * Math.sin(t * Math.PI * 0.78 + 0.35) + (y < 4 ? 1.0 : 0);
    const sx = 66 - t * 2;
    const sz = 66;
    for (let dz = -Math.ceil(rad); dz <= Math.ceil(rad); dz += 1) {
      for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx += 1) {
        if (Math.hypot(dx, dz) <= rad) {
          grid.set(Math.round(sx + dx), y, Math.round(sz + dz), y > 11 ? pRope(dx, y, dz) : hideColors[2](dx, y, dz), y > 11 ? 'thatch' : 'fabric');
        }
      }
    }
  }

  // 6b. Rolled fur & leather bedroll (center-rear interior)
  const brX0 = 72, brX1 = 104, brZ = 54, brY = 6;
  for (let x = brX0; x <= brX1; x += 1) {
    const isStrap = (x === brX0 + 7 || x === brX0 + 8 || x === brX1 - 7 || x === brX1 - 8);
    const r = isStrap ? 5.6 : 5.2;
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d <= r) {
          const gy = brY + dy;
          if (gy < 1) continue;
          const gz = brZ + dz;
          if (isStrap) {
            grid.set(x, gy, gz, pBarkDark(x, gy, gz), 'fabric');
            if (dy === 0 && dz > 4) grid.set(x, gy, gz, pBrass(x, gy, gz), 'brass');
          } else {
            const isEnd = (x <= brX0 + 1 || x >= brX1 - 1);
            const spiral = isEnd && (Math.abs(d - 2.2) < 0.7 || Math.abs(d - 4.0) < 0.6);
            grid.set(x, gy, gz, spiral ? pFurPeltDark(x, gy, gz) : pFurPelt(x, gy, gz), 'fur');
          }
        }
      }
    }
  }

  // 6c. Timber weapon rack + sword & bearded axe (right interior)
  const wrX = 114, wrZ0 = 56, wrZ1 = 80;
  // Base feet seated at y = 1
  drawSolidBox(grid, wrX - 5, 1, wrZ0, wrX + 5, 3, wrZ0 + 3, (x, y, z) => pBarkDark(x, y, z), 'timber');
  drawSolidBox(grid, wrX - 5, 1, wrZ1 - 3, wrX + 5, 3, wrZ1, (x, y, z) => pBarkDark(x, y, z), 'timber');
  // Uprights & crossbars
  drawCapsule(grid, wrX, 2, wrZ0 + 1, wrX, 34, wrZ0 + 1, 1.5, 1.3, (x, y, z) => pBark(x, y, z), 'timber');
  drawCapsule(grid, wrX, 2, wrZ1 - 1, wrX, 34, wrZ1 - 1, 1.5, 1.3, (x, y, z) => pBark(x, y, z), 'timber');
  drawCapsule(grid, wrX, 12, wrZ0, wrX, 12, wrZ1, 1.2, 1.2, (x, y, z) => pCrate(x, y, z), 'timber');
  drawCapsule(grid, wrX, 28, wrZ0, wrX, 28, wrZ1, 1.2, 1.2, (x, y, z) => pCrate(x, y, z), 'timber');
  // Short sword leaning on rack
  drawCapsule(grid, wrX - 2, 2, wrZ0 + 7, wrX - 2, 32, wrZ0 + 7, 1.0, 0.7, (x, y, z) => pIron(x, y, z), 'iron');
  drawSolidBox(grid, wrX - 2, 31, wrZ0 + 4, wrX - 2, 32, wrZ0 + 10, (x, y, z) => pBrass(x, y, z), 'brass');
  drawCapsule(grid, wrX - 2, 32, wrZ0 + 7, wrX - 2, 39, wrZ0 + 7, 1.0, 1.0, (x, y, z) => pBarkDark(x, y, z), 'timber');
  grid.set(wrX - 2, 40, wrZ0 + 7, pBrass(wrX, 40, wrZ0 + 7), 'brass');
  // Crude bearded axe resting on rack
  drawCapsule(grid, wrX - 2, 2, wrZ1 - 7, wrX - 2, 39, wrZ1 - 7, 1.1, 1.0, (x, y, z) => pCrate(x, y, z), 'timber');
  for (let y = 31; y <= 38; y += 1) {
    const reach = y < 35 ? 6 : 5;
    for (let dz = 0; dz <= reach; dz += 1) {
      grid.set(wrX - 2, y, wrZ1 - 7 + dz, pIron(wrX - 2, y, wrZ1 - 7 + dz), 'iron');
    }
  }

  return buildCraftAssetHandle(entryId, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.95,
    heightGroundShade: 0.12,
  });
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Bandit Hide Lean-To',
  category: 'props_wilds',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    voxelSizeMeters: VS,
    palette: ['leather_hide', 'fur_pelt', 'bark_timber', 'fieldstone', 'hemp_rope', 'iron'],
    silhouette: 'asymmetric draped lean-to shelter with fieldstone windbreak and interior gear',
  },
};

export const entries = [entry];

export default build;
