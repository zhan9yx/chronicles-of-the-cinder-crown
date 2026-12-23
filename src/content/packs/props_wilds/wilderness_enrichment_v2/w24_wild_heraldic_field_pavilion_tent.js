/**
 * @file src/content/packs/props_wilds/wilderness_enrichment_v2/w24_wild_heraldic_field_pavilion_tent.js
 * Wave-25C2 high-craft micro-voxel heraldic field pavilion tent (VS = 0.03125).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_wild_heraldic_field_pavilion_tent';
const VS = 0.03125;

const MATS = [
  'timber',
  'fabric',
  'silk',
  'brass',
  'iron',
  'thatch',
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

function drawCapsule(grid, x0, y0, z0, x1, y1, z1, r0, r1, colorFn, matKey) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(1, Math.ceil(len * 2.0));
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
  const dimX = 176;
  const dimY = 152;
  const dimZ = 176;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATS,
  });

  // Quantized rich palette for clean greedy meshing (<140K verts at VS=0.03125)
  const pCrimson = () => 0x8d1f26;
  const pCrimsonDark = () => 0x64141a;
  const pCream = () => 0xe0d4b5;
  const pCreamShade = () => 0xc8b996;
  const pGold = () => 0xd4a946;
  const pGoldSilk = () => 0xc89b37;
  const pTimber = paint('timber', 0x5c3e26, { plankW: 4, plankLen: 16, variance: 0.05 });
  const pTimberDark = paint('timber', 0x3e2817, { plankW: 4, plankLen: 12, variance: 0.05 });
  const pRope = () => 0xb29560;
  const pIron = () => 0x4b5157;
  const pParchment = () => 0xe2d4b0;

  const cx = 88;
  const cz = 88;
  const wallR = 46; // 1.44m radius (2.88m diameter)
  const eaveR = 52; // 1.625m eave overhang
  const stakeR = 74; // 2.31m stake ring
  const eaveY = 62; // 1.94m
  const peakY = 112; // 3.50m

  // 1. Interior woven octagonal heraldic rug (y = 0)
  for (let z = cz - wallR; z <= cz + wallR; z += 1) {
    for (let x = cx - wallR; x <= cx + wallR; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const d = Math.hypot(dx, dz);
      if (d <= wallR - 2) {
        const isGoldBorder = (d > wallR - 6 && d <= wallR - 3) || Math.abs(d - 18) < 1.3;
        const isCross = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && d < 18;
        const col = (isGoldBorder || isCross)
          ? pGoldSilk()
          : (d < 18 ? pCream() : pCrimsonDark());
        grid.set(x, 0, z, col, 'fabric');
      }
    }
  }

  // 2. Central mast pole + gilded finial + fluttering swallowtail pennant
  drawCapsule(grid, cx, 0, cz, cx, peakY + 21, cz, 2.8, 2.0, (x, y, z) => pTimberDark(x, y, z), 'timber');
  for (const ry of [22, 44, 68, 94, peakY + 2]) {
    drawCapsule(grid, cx, ry, cz, cx, ry + 2, cz, 3.2, 3.2, () => pGold(), 'brass');
  }
  // Gilded finial orb & spire
  drawCapsule(grid, cx, peakY + 2, cz, cx, peakY + 10, cz, 4.4, 3.4, () => pGold(), 'brass');
  drawCapsule(grid, cx, peakY + 10, cz, cx, peakY + 18, cz, 3.8, 1.6, () => pGold(), 'brass');
  drawCapsule(grid, cx, peakY + 18, cz, cx, peakY + 28, cz, 1.8, 0.6, () => pGold(), 'brass');

  // Fluttering crimson/gold pennant extending toward +X from upper mast
  for (let i = 0; i <= 32; i += 1) {
    const t = i / 32;
    const px = cx + 2 + i;
    const waveZ = Math.round(Math.sin(t * Math.PI * 2.5) * 2.8 * t);
    const halfH = Math.round((1 - t * 0.65) * 6.0);
    const notch = t > 0.78 ? Math.round((t - 0.78) * 14) : 0;
    for (let dy = -halfH; dy <= halfH; dy += 1) {
      if (t > 0.78 && Math.abs(dy) < notch) continue;
      const py = peakY + 16 + dy - Math.round(t * 2.0);
      const isTrim = Math.abs(dy) >= halfH - 1;
      const col = isTrim ? pGoldSilk() : pCrimson();
      grid.set(px, py, cz + waveZ, col, 'silk');
      grid.set(px, py, cz + waveZ + 1, col, 'silk');
    }
  }

  // 3. 8 perimeter eave timber posts, radial ribs, guy ropes & stakes
  const numPanels = 8;
  for (let i = 0; i < numPanels; i += 1) {
    const a = (i / numPanels) * Math.PI * 2 + Math.PI / numPanels;
    const px = cx + Math.sin(a) * wallR;
    const pz = cz + Math.cos(a) * wallR;
    const ex = cx + Math.sin(a) * eaveR;
    const ez = cz + Math.cos(a) * eaveR;
    const sx = cx + Math.sin(a) * stakeR;
    const sz = cz + Math.cos(a) * stakeR;

    // Corner post grounded at y = 0 up to eave
    drawCapsule(grid, px, 0, pz, px, eaveY + 1, pz, 1.9, 1.6, (x, y, z) => pTimber(x, y, z), 'timber');
    // Brass cap on eave tip
    drawCapsule(grid, ex, eaveY - 1, ez, ex, eaveY + 2, ez, 1.9, 1.3, () => pGold(), 'brass');
    // Radial roof rib from peak down to eave
    drawCapsule(grid, cx, peakY, cz, ex, eaveY, ez, 1.5, 1.3, (x, y, z) => pTimberDark(x, y, z), 'timber');
    // Angled wooden perimeter stake
    const leanX = Math.sin(a) * 2.0;
    const leanZ = Math.cos(a) * 2.0;
    drawCapsule(grid, sx, 0, sz, sx + leanX, 11, sz + leanZ, 1.8, 1.2, (x, y, z) => pTimberDark(x, y, z), 'timber');
    grid.set(Math.round(sx + leanX), 11, Math.round(sz + leanZ), pGold(), 'brass');
    // Tensioned guy rope from eave finial out to stake
    drawCapsule(grid, ex, eaveY, ez, sx + leanX * 0.6, 8, sz + leanZ * 0.6, 0.72, 0.72, () => pRope(), 'thatch');
  }

  // 4. Conical octagonal catenary canopy sagging between radial ribs
  const radialSteps = 68;
  for (let i = 0; i <= radialSteps; i += 1) {
    const t = i / radialSteps;
    const baseR = eaveR * t;
    const slopeSag = Math.sin(t * Math.PI) * 9.2;
    const curY = peakY - (peakY - eaveY) * t - slopeSag;
    const angSteps = Math.max(40, Math.ceil(baseR * 6.4));

    for (let s = 0; s < angSteps; s += 1) {
      const ang = (s / angSteps) * Math.PI * 2;
      const panelPos = ((ang - Math.PI / numPanels) / (Math.PI * 2)) * numPanels;
      const wrapped = ((panelPos % numPanels) + numPanels) % numPanels;
      const panelIdx = Math.floor(wrapped);
      const localU = wrapped - panelIdx;

      const betweenRibSag = Math.sin(localU * Math.PI) * 3.0 * t;
      const gy = Math.round(curY - betweenRibSag);
      const rMod = baseR - Math.sin(localU * Math.PI) * 1.1 * t;
      const gx = Math.round(cx + Math.sin(ang) * rMod);
      const gz = Math.round(cz + Math.cos(ang) * rMod);
      if (!grid.inBounds(gx, gy, gz)) continue;

      const isRibTrim = localU < 0.055 || localU > 0.945;
      const isBand = Math.abs(t - 0.18) < 0.025 || Math.abs(t - 0.88) < 0.022;
      const isCrimson = (panelIdx % 2 === 0);
      const isFold = Math.sin(localU * Math.PI * 3.0) < -0.5;

      let col;
      let mat = 'silk';
      if (isRibTrim || isBand) {
        col = pGoldSilk();
        mat = 'brass';
      } else if (isCrimson) {
        col = isFold ? pCrimsonDark() : pCrimson();
      } else {
        col = isFold ? pCreamShade() : pCream();
      }

      grid.set(gx, gy, gz, col, mat);
      if (grid.inBounds(gx, gy - 1, gz)) {
        grid.set(gx, gy - 1, gz, mixHex(col, 0x3b221e, 0.18), mat);
      }
    }
  }

  // 5. Scalloped gold-trimmed decorative valance hanging around all eaves
  const valAngSteps = 280;
  for (let s = 0; s < valAngSteps; s += 1) {
    const ang = (s / valAngSteps) * Math.PI * 2;
    const scallopWave = Math.abs(Math.sin(ang * 16.0));
    const drop = Math.round(5 + scallopWave * 6.0);
    const panelPos = ((ang - Math.PI / numPanels) / (Math.PI * 2)) * numPanels;
    const panelIdx = Math.floor(((panelPos % numPanels) + numPanels) % numPanels);
    const isCrimson = (panelIdx % 2 === 0);
    const gx = Math.round(cx + Math.sin(ang) * eaveR);
    const gz = Math.round(cz + Math.cos(ang) * eaveR);
    for (let dy = 0; dy <= drop; dy += 1) {
      const gy = eaveY - dy;
      if (!grid.inBounds(gx, gy, gz)) continue;
      const isFringe = (dy >= drop - 1) || dy === 0;
      const col = isFringe ? pGold() : (isCrimson ? pCrimson() : pCream());
      grid.set(gx, gy, gz, col, isFringe ? 'brass' : 'silk');
    }
  }

  // 6. Draped octagonal sidewalls (parted on front +Z entrance)
  const wallAngSteps = 260;
  for (let s = 0; s < wallAngSteps; s += 1) {
    const ang = (s / wallAngSteps) * Math.PI * 2;
    const normAng = ((ang + Math.PI) % (Math.PI * 2)) - Math.PI;
    const isDoorZone = Math.abs(normAng) < 0.36;
    const panelPos = ((ang - Math.PI / numPanels) / (Math.PI * 2)) * numPanels;
    const panelIdx = Math.floor(((panelPos % numPanels) + numPanels) % numPanels);
    const isCrimson = (panelIdx % 2 === 0);

    for (let y = 0; y <= eaveY - 2; y += 1) {
      const v = y / eaveY;
      const fold = Math.sin(ang * 24.0) * 0.9;
      const r = wallR + fold;
      const gx = Math.round(cx + Math.sin(ang) * r);
      const gz = Math.round(cz + Math.cos(ang) * r);
      if (!grid.inBounds(gx, y, gz)) continue;

      if (isDoorZone) {
        const tiePinch = Math.exp(-Math.pow((y - 27) / 11, 2));
        const openWidth = 0.14 + 0.22 * (1 - v) + 0.08 * tiePinch;
        if (Math.abs(normAng) < openWidth) continue;
        const isTieBand = Math.abs(y - 27) <= 1;
        const isEdgeTrim = Math.abs(Math.abs(normAng) - openWidth) < 0.032;
        const col = (isTieBand || isEdgeTrim) ? pGoldSilk() : pCrimson();
        grid.set(gx, y, gz, col, (isTieBand || isEdgeTrim) ? 'brass' : 'silk');
        const gxIn = Math.round(cx + Math.sin(ang) * (r - 1.1));
        const gzIn = Math.round(cz + Math.cos(ang) * (r - 1.1));
        if (grid.inBounds(gxIn, y, gzIn)) {
          grid.set(gxIn, y, gzIn, mixHex(col, 0x3b1f1a, 0.20), (isTieBand || isEdgeTrim) ? 'brass' : 'silk');
        }
      } else {
        const isBottomHem = y <= 3;
        const col = isBottomHem ? pGoldSilk() : (isCrimson ? pCrimson() : pCream());
        grid.set(gx, y, gz, col, isBottomHem ? 'brass' : 'silk');
        const gxIn = Math.round(cx + Math.sin(ang) * (r - 1.1));
        const gzIn = Math.round(cz + Math.cos(ang) * (r - 1.1));
        if (grid.inBounds(gxIn, y, gzIn)) {
          grid.set(gxIn, y, gzIn, mixHex(col, 0x453528, 0.18), isBottomHem ? 'brass' : 'silk');
        }
      }
    }
  }

  // Timber entrance doorposts framing the parted +Z doorway
  const doorPostAngle = 0.36;
  for (const side of [-1, 1]) {
    const dpx = cx + Math.sin(side * doorPostAngle) * wallR;
    const dpz = cz + Math.cos(side * doorPostAngle) * wallR;
    drawCapsule(grid, dpx, 0, dpz, dpx, eaveY, dpz, 1.8, 1.6, (x, y, z) => pTimberDark(x, y, z), 'timber');
    drawCapsule(grid, dpx, 2, dpz, dpx, 4, dpz, 2.2, 2.2, () => pGold(), 'brass');
    drawCapsule(grid, dpx, 26, dpz, dpx, 29, dpz, 2.2, 2.2, () => pGold(), 'brass');
  }

  // 7. Heraldic crest banner suspended below front eave (+Z)
  const bZ = cz + eaveR + 1;
  drawCapsule(grid, cx - 10, eaveY - 2, bZ, cx + 10, eaveY - 2, bZ, 1.2, 1.2, () => pGold(), 'brass');
  for (let y = eaveY - 22; y <= eaveY - 3; y += 1) {
    const t = (eaveY - 3 - y) / 19;
    const halfW = t > 0.65 ? Math.round(8 * (1 - (t - 0.65) / 0.35)) : 8;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const gx = cx + dx;
      const isBorder = Math.abs(dx) >= halfW - 1 || t < 0.09;
      const isEmblem = Math.abs(dx) + Math.abs((y - (eaveY - 10))) <= 4;
      const col = (isBorder || isEmblem) ? pGold() : pCrimson();
      grid.set(gx, y, bZ, col, (isBorder || isEmblem) ? 'brass' : 'silk');
      grid.set(gx, y, bZ - 1, col, (isBorder || isEmblem) ? 'brass' : 'silk');
    }
  }

  // 8. Interior campaign table + map + iron-bound chest
  const tX0 = cx - 18, tX1 = cx + 18, tZ0 = cz + 11, tZ1 = cz + 24;
  for (const lx of [tX0 + 2, tX1 - 2]) {
    for (const lz of [tZ0 + 2, tZ1 - 2]) {
      drawSolidBox(grid, lx - 1, 1, lz - 1, lx + 1, 15, lz + 1, (x, y, z) => pTimberDark(x, y, z), 'timber');
    }
  }
  drawSolidBox(grid, tX0 + 2, 6, tZ0 + 2, tX1 - 2, 7, tZ0 + 3, (x, y, z) => pTimberDark(x, y, z), 'timber');
  drawSolidBox(grid, tX0 + 2, 6, tZ1 - 3, tX1 - 2, 7, tZ1 - 2, (x, y, z) => pTimberDark(x, y, z), 'timber');
  drawSolidBox(grid, tX0, 15, tZ0, tX1, 17, tZ1, (x, y, z) => pTimber(x, y, z), 'timber');
  drawSolidBox(grid, tX0 + 6, 18, tZ0 + 2, tX1 - 6, 18, tZ1 - 2, () => pParchment(), 'fabric');
  drawCapsule(grid, cx + 3, 18, tZ0 + 6, cx + 3, 21, tZ0 + 6, 1.2, 0.6, () => pGold(), 'brass');
  drawCapsule(grid, cx - 4, 18, tZ0 + 7, cx - 4, 21, tZ0 + 7, 1.0, 0.5, () => pCrimson(), 'silk');

  // Bound campaign chest seated left-rear
  const chX0 = cx - 27, chX1 = cx - 11, chZ0 = cz - 21, chZ1 = cz - 10;
  drawSolidBox(grid, chX0, 1, chZ0, chX1, 11, chZ1, (x, y, z) => pTimberDark(x, y, z), 'timber');
  drawSolidBox(grid, chX0 - 1, 11, chZ0 - 1, chX1 + 1, 14, chZ1 + 1, (x, y, z) => pTimber(x, y, z), 'timber');
  for (const bx of [chX0 + 2, chX1 - 2]) {
    drawSolidBox(grid, bx, 1, chZ0 - 1, bx + 1, 14, chZ1 + 1, () => pIron(), 'iron');
  }
  drawSolidBox(grid, cx - 20, 9, chZ1 + 1, cx - 18, 12, chZ1 + 2, () => pGold(), 'brass');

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
  name: 'Heraldic Field Pavilion Tent',
  category: 'props_wilds',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    voxelSizeMeters: VS,
    palette: ['crimson_silk', 'cream_silk', 'gilded_brass', 'dark_timber', 'hemp_rope'],
    silhouette: 'octagonal catenary heraldic pavilion with scalloped valance, pennant, crest banner, and campaign interior',
  },
};

export const entries = [entry];

export default build;
