/**
 * @file src/content/packs/props_wilds/wilderness_enrichment_v2/w24_wild_explorer_canvas_tent.js
 * Wave-25C2 high-craft micro-voxel explorer canvas A-frame tent (VS = 0.020).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_wild_explorer_canvas_tent';
const VS = 0.020;

const MATS = [
  'timber',
  'endgrain',
  'fabric',
  'silk',
  'fur',
  'brass',
  'iron',
  'thatch',
  'emissive_rune',
  'plaster',
];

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
          if (Math.hypot(ox, oy, oz) <= r + 0.15) {
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            const pz = Math.round(cz + oz);
            if (grid.inBounds(px, py, pz)) {
              grid.set(px, py, pz, colorFn(px, py, pz), matKey);
            }
          }
        }
      }
    }
  }
}

function drawRopeLashing(grid, cx, cy, cz, radius, wraps, colorFn) {
  for (let w = 0; w < wraps; w += 1) {
    const wy = cy + (w - (wraps - 1) * 0.5) * 1.3;
    for (let s = 0; s < 24; s += 1) {
      const a = (s / 24) * Math.PI * 2;
      const ix = Math.round(cx + Math.cos(a) * radius);
      const iy = Math.round(wy + Math.sin(a) * 0.6);
      const iz = Math.round(cz + Math.sin(a) * radius);
      if (grid.inBounds(ix, iy, iz)) {
        grid.set(ix, iy, iz, colorFn(ix, iy, iz), 'thatch');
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
  const dimX = 192;
  const dimY = 122;
  const dimZ = 196;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATS,
  });

  const pCanvas = paint('silk', 0xd8cdb0, { variance: 0.06 });
  const pCanvasFold = paint('silk', 0xc3b594, { variance: 0.06 });
  const pCanvasTrim = paint('silk', 0x6f5336, { variance: 0.07 });
  const pCanvasSkirt = paint('silk', 0x8e7958, { variance: 0.08 });
  const pTimber = paint('timber', 0x6a4b2f, { plankW: 3, plankLen: 16, variance: 0.08 });
  const pTimberDark = paint('timber', 0x4b3420, { plankW: 3, plankLen: 14, variance: 0.08 });
  const pRope = paint('thatch', 0xa88c5d, { variance: 0.07 });
  const pBrass = paint('metal', 0xc29a45, { variance: 0.07 });
  const pIron = paint('metal', 0x4e5459, { variance: 0.07 });
  const pLanternGlow = () => 0xffcc66;
  const pLeather = paint('fur', 0x6e4326, { variance: 0.08 });
  const pBedRed = paint('silk', 0x8d342c, { variance: 0.07 });
  const pBedGold = paint('silk', 0xc59a4a, { variance: 0.06 });
  const pPillow = paint('silk', 0xe4dcc6, { variance: 0.04 });
  const pParchment = paint('plaster', 0xe0d1ad, { variance: 0.05 });
  const pFloorMat = (x, _y, z) => ((Math.floor(x / 6) + Math.floor(z / 6)) & 1) === 0 ? 0x62503d : 0x564635;

  const cx = 96;
  const zBack = 38;
  const zFront = 154;
  const tentLen = zFront - zBack; // 116 voxels (2.32m)
  const halfW = 54; // 108 wide (2.16m)
  const ridgeY = 98; // 1.96m

  // 1. Grounded woven tent floor mat (y = 0)
  for (let z = zBack + 2; z <= zFront - 2; z += 1) {
    for (let x = cx - halfW + 2; x <= cx + halfW - 2; x += 1) {
      const isBorder = (x < cx - halfW + 6 || x > cx + halfW - 6 || z < zBack + 6 || z > zFront - 6);
      grid.set(x, 0, z, isBorder ? pCanvasTrim(x, 0, z) : pFloorMat(x, 0, z), 'fabric');
    }
  }

  // 2. Main A-frame timber poles, ridge pole & finials
  // Front & rear upright poles
  drawCapsule(grid, cx, 0, zFront, cx, ridgeY + 7, zFront, 2.8, 2.3, (x, y, z) => pTimber(x, y, z), 'timber');
  drawCapsule(grid, cx, 0, zBack, cx, ridgeY + 7, zBack, 2.8, 2.3, (x, y, z) => pTimber(x, y, z), 'timber');
  // Brass finials atop poles
  for (const fz of [zFront, zBack]) {
    drawCapsule(grid, cx, ridgeY + 6, fz, cx, ridgeY + 12, fz, 2.6, 1.4, (x, y, z) => pBrass(x, y, z), 'brass');
    drawCapsule(grid, cx, ridgeY + 11, fz, cx, ridgeY + 16, fz, 1.9, 0.7, (x, y, z) => pBrass(x, y, z), 'brass');
  }
  // Horizontal lashed ridge pole extending slightly past gables
  drawCapsule(grid, cx, ridgeY + 1, zBack - 6, cx, ridgeY + 1, zFront + 6, 2.6, 2.6, (x, y, z) => pTimberDark(x, y, z), 'timber');
  drawRopeLashing(grid, cx, ridgeY + 1, zFront, 3.6, 4, (x, y, z) => pRope(x, y, z));
  drawRopeLashing(grid, cx, ridgeY + 1, zBack, 3.6, 4, (x, y, z) => pRope(x, y, z));

  // 3. Natural catenary sagging woven canvas A-frame canopy with fabric drape folds
  for (let z = zBack - 2; z <= zFront + 2; z += 1) {
    const v = clamp((z - zBack) / tentLen, 0, 1);
    // Subtle catenary sag along the length between front & back poles
    const ridgeSag = Math.sin(v * Math.PI) * 3.8;
    const curRidgeY = ridgeY + 2 - ridgeSag;

    // 40-step parameterization from bottom edge (u=0) up to ridge (u=1) per side
    for (const side of [-1, 1]) {
      const samples = 116;
      for (let i = 0; i <= samples; i += 1) {
        const u = i / samples; // 0 = base at ground, 1 = ridge
        const baseY = curRidgeY * u;
        const rawX = halfW * (1 - u);
        // Catenary inward belly sag along the canvas slope
        const sagIn = Math.sin(u * Math.PI) * (5.2 + Math.sin(v * Math.PI) * 2.5);
        // Vertical drape folds rippling between guy-line stations
        const guyWave = Math.abs(Math.sin(v * Math.PI * 3.0));
        const fold = Math.sin(v * Math.PI * 12.0) * 1.15 * (1 - u) * (0.4 + 0.6 * guyWave);
        const gx = Math.round(cx + side * Math.max(0, rawX - sagIn + fold));
        const gy = Math.round(baseY);
        if (!grid.inBounds(gx, gy, z)) continue;

        const isSkirt = gy <= 8;
        const isRidgeCap = u > 0.93;
        const isSeam = (Math.abs(v - 0.33) < 0.014 || Math.abs(v - 0.67) < 0.014);
        const isFoldTrough = fold < -0.35;

        let col;
        if (isRidgeCap || isSeam) {
          col = pCanvasTrim(gx, gy, z);
        } else if (isSkirt) {
          col = pCanvasSkirt(gx, gy, z);
        } else if (isFoldTrough) {
          col = mixHex(pCanvasFold(gx, gy, z), 0x8f7e60, 0.18);
        } else {
          col = pCanvas(gx, gy, z);
        }

        // Two-voxel wall thickness for crisp double-sided interior/exterior shading
        grid.set(gx, gy, z, col, 'fabric');
        const gxIn = gx - side;
        if (grid.inBounds(gxIn, gy, z)) {
          grid.set(gxIn, gy, z, mixHex(col, 0x5c4c36, 0.16), 'fabric');
        }
      }
    }
  }

  // 4. Closed rear gable wall (z = zBack) with stitched center seam
  for (let y = 0; y <= ridgeY; y += 1) {
    const u = y / ridgeY;
    const wAtY = Math.round(halfW * (1 - u) - Math.sin(u * Math.PI) * 5.0);
    for (let dx = -wAtY; dx <= wAtY; dx += 1) {
      const gx = cx + dx;
      const foldZ = Math.round(Math.sin(Math.abs(dx) * 0.25) * 1.1 * (1 - u));
      const gz = zBack + foldZ;
      const isSeam = Math.abs(dx) <= 1;
      const isSkirt = y <= 8;
      const col = isSeam ? pCanvasTrim(gx, y, gz) : (isSkirt ? pCanvasSkirt(gx, y, gz) : pCanvasFold(gx, y, gz));
      grid.set(gx, y, gz, col, 'fabric');
      grid.set(gx, y, gz + 1, col, 'fabric');
    }
  }

  // 5. Front entrance rolled/tied-back canvas flaps (z = zFront)
  for (const side of [-1, 1]) {
    for (let y = 0; y <= ridgeY; y += 1) {
      const u = y / ridgeY;
      const outerX = halfW * (1 - u) - Math.sin(u * Math.PI) * 5.0;
      // Tie-back pinch around y = 38
      const tiePinch = Math.exp(-Math.pow((y - 38) / 18, 2));
      const innerX = Math.max(0, outerX * (0.28 + 0.50 * tiePinch));
      const xStart = Math.round(Math.min(innerX, outerX));
      const xEnd = Math.round(Math.max(innerX, outerX));
      for (let adx = xStart; adx <= xEnd; adx += 1) {
        const gx = cx + side * adx;
        const flareZ = Math.round(Math.sin(((adx - xStart) / Math.max(1, xEnd - xStart)) * Math.PI) * 3.8 + tiePinch * 2.5);
        const gz = zFront + flareZ;
        const isTrim = adx <= xStart + 2;
        const isTieBand = Math.abs(y - 38) <= 1;
        const col = isTieBand
          ? pRope(gx, y, gz)
          : (isTrim ? pCanvasTrim(gx, y, gz) : pCanvas(gx, y, gz));
        grid.set(gx, y, gz, col, isTieBand ? 'thatch' : 'fabric');
        grid.set(gx, y, gz - 1, col, isTieBand ? 'thatch' : 'fabric');
      }
      // Rolled cylindrical bundle along the inner tied-back edge
      const rollX = cx + side * (innerX + 1.5);
      const rollR = 2.6 + tiePinch * 1.1;
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) <= rollR * 0.85) {
            const gx = Math.round(rollX + dx);
            const gz = Math.round(zFront + 2.5 + dz);
            if (grid.inBounds(gx, y, gz)) {
              grid.set(gx, y, gz, Math.abs(y - 38) <= 1 ? pRope(gx, y, gz) : pCanvasFold(gx, y, gz), Math.abs(y - 38) <= 1 ? 'thatch' : 'fabric');
            }
          }
        }
      }
    }
  }

  // 6. Angled wooden stakes & tensioned guy ropes
  const addStakeAndRope = (ax, ay, az, sx, sz) => {
    const leanX = Math.sign(sx - cx) * 2.2;
    const leanZ = Math.sign(sz - (zBack + tentLen * 0.5)) * 1.6;
    drawCapsule(grid, sx, 0, sz, sx + leanX, 12, sz + leanZ, 1.8, 1.3, (x, y, z) => pTimberDark(x, y, z), 'timber');
    drawCapsule(grid, ax, ay, az, sx + leanX * 0.65, 9, sz + leanZ * 0.65, 0.78, 0.78, (x, y, z) => pRope(x, y, z), 'thatch');
  };
  // Ridge front & rear guy lines
  addStakeAndRope(cx, ridgeY + 2, zFront + 1, cx, zFront + 32);
  addStakeAndRope(cx, ridgeY + 2, zBack - 1, cx, zBack - 28);
  // 3 side guy lines per side anchored to lower mid-slope grommets
  const sideZs = [zBack + 14, zBack + 58, zFront - 14];
  for (const sz of sideZs) {
    const v = clamp((sz - zBack) / tentLen, 0, 1);
    const curRidge = ridgeY + 2 - Math.sin(v * Math.PI) * 3.8;
    const anchorY = Math.round(curRidge * 0.28);
    const anchorOffset = Math.round(halfW * 0.72 - Math.sin(0.28 * Math.PI) * 5.2);
    for (const side of [-1, 1]) {
      const gx = cx + side * anchorOffset;
      grid.set(gx + side, anchorY, sz, pBrass(gx, anchorY, sz), 'brass');
      addStakeAndRope(gx, anchorY, sz, cx + side * (halfW + 26), sz);
    }
  }

  // 7. Interior explorer gear (all seated on floor y = 0..1)
  // 7a. Patterned folded bedroll + cream pillow (left interior)
  const brX0 = cx - 34, brX1 = cx - 10, brZ0 = 56, brZ1 = 122;
  for (let z = brZ0; z <= brZ1; z += 1) {
    for (let x = brX0; x <= brX1; x += 1) {
      const isStripe = (z % 14 >= 6 && z % 14 <= 8);
      const col = isStripe ? pBedGold(x, 2, z) : pBedRed(x, 2, z);
      for (let y = 1; y <= 3; y += 1) {
        grid.set(x, y, z, col, 'silk');
      }
      // Rolled top fold near rear
      if (z < brZ0 + 10) {
        const tz = (z - brZ0) / 10;
        const h = Math.round(3 + Math.sin(tz * Math.PI) * 4);
        for (let y = 4; y <= h; y += 1) {
          grid.set(x, y, z, pBedRed(x, y, z), 'silk');
        }
      }
    }
  }
  // Soft cream pillow
  for (let z = brZ0 + 11; z <= brZ0 + 24; z += 1) {
    for (let x = brX0 + 3; x <= brX1 - 3; x += 1) {
      const nx = (x - (brX0 + brX1) * 0.5) / 9;
      const nz = (z - (brZ0 + 17.5)) / 6.5;
      const d = nx * nx + nz * nz;
      if (d <= 1.0) {
        const h = Math.round(4 + (1 - d) * 4);
        for (let y = 4; y <= h; y += 1) {
          grid.set(x, y, z, pPillow(x, y, z), 'fabric');
        }
      }
    }
  }

  // 7b. Low timber crate + rolled parchment map (right interior)
  drawSolidBox(grid, cx + 12, 1, 78, cx + 32, 13, 98, (x, y, z) => pTimber(x, y, z), 'timber');
  drawSolidBox(grid, cx + 11, 13, 77, cx + 33, 14, 99, (x, y, z) => pTimberDark(x, y, z), 'timber');
  // Map roll tied with crimson band
  drawCapsule(grid, cx + 14, 17, 83, cx + 28, 17, 94, 2.2, 2.2, (x, y, z) => pParchment(x, y, z), 'fabric');
  drawCapsule(grid, cx + 20, 17, 88, cx + 22, 17, 89, 2.45, 2.45, (x, y, z) => pBedRed(x, y, z), 'silk');

  // 7c. Leather satchel leaning next to crate (right-front interior)
  drawSolidBox(grid, cx + 14, 1, 108, cx + 28, 11, 117, (x, y, z) => pLeather(x, y, z), 'fabric');
  drawSolidBox(grid, cx + 14, 7, 117, cx + 28, 11, 118, (x, y, z) => mixHex(pLeather(x, y, z), 0x382010, 0.25), 'fabric');
  drawSolidBox(grid, cx + 20, 5, 118, cx + 22, 8, 119, (x, y, z) => pBrass(x, y, z), 'brass');
  // Strap arched over satchel top
  drawCapsule(grid, cx + 16, 11, 112, cx + 21, 16, 112, 0.8, 0.8, (x, y, z) => pTimberDark(x, y, z), 'fabric');
  drawCapsule(grid, cx + 21, 16, 112, cx + 26, 11, 112, 0.8, 0.8, (x, y, z) => pTimberDark(x, y, z), 'fabric');

  // 7d. Hanging brass lantern suspended from front interior ridge pole
  const lZ = zFront - 18;
  const ridgeAtLantern = Math.round(ridgeY + 1);
  // Brass hook & chain
  drawCapsule(grid, cx, ridgeAtLantern - 1, lZ, cx, ridgeAtLantern - 14, lZ, 0.85, 0.75, (x, y, z) => pIron(x, y, z), 'iron');
  // Lantern cap
  drawCapsule(grid, cx, ridgeAtLantern - 14, lZ, cx, ridgeAtLantern - 17, lZ, 1.5, 4.2, (x, y, z) => pBrass(x, y, z), 'brass');
  // Glowing glass core + brass cage bars
  for (let y = ridgeAtLantern - 26; y <= ridgeAtLantern - 18; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= 2.7) {
          grid.set(cx + dx, y, lZ + dz, pLanternGlow(), 'emissive_rune');
        } else if (Math.abs(dx) === 3 && Math.abs(dz) === 3) {
          grid.set(cx + dx, y, lZ + dz, pBrass(cx + dx, y, lZ + dz), 'brass');
        }
      }
    }
  }
  // Lantern base
  drawCapsule(grid, cx, ridgeAtLantern - 27, lZ, cx, ridgeAtLantern - 29, lZ, 4.2, 3.0, (x, y, z) => pBrass(x, y, z), 'brass');

  return buildCraftAssetHandle(entryId, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.95,
    heightGroundShade: 0.10,
  });
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Explorer Canvas Tent',
  category: 'props_wilds',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    voxelSizeMeters: VS,
    palette: ['woven_canvas', 'timber_pole', 'hemp_rope', 'brass_lantern', 'bedroll', 'leather_satchel'],
    silhouette: 'catenary A-frame canvas tent with tied-back entrance flaps and interior expedition gear',
  },
};

export const entries = [entry];

export default build;
