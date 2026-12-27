/**
 * @file src/content/packs/buildings_civic/underdark_delver_outposts_and_halls/und_drow_obsidian_silkbazaar_pavilion.js
 * Drow Obsidian Silk-Bazaar Pavilion (`underdark_mycelium_cavern`, `underdark_drow_enclave`).
 *
 * Sculpted at VS = 0.05m (exact 7.00m W x 7.00m H x 5.80m D -> X=[4..143], Y=[0..139], Z=[4..119]):
 * - Sleek stepped black-obsidian & silver-inlaid nocturnal market pavilion dais
 * - Pointed Gothic ogee black-obsidian arches traced in pale silver filigree
 * - Wide open front-to-back unobstructed bazaar walkway (1.80m W x 2.75m H) laid with crimson velvet runner
 * - Flanking carved obsidian & darkwood silk-bolt merchant counters clear of the walkway
 * - Dramatic 2-vox thick sweeping indigo-and-crimson shimmering silk awnings (channel-safe RGB <= 0xf0)
 * - Four corner & twin entrance wrought-iron violet crystal brazier sconces (emissive_rune + glass)
 * - Concave double-tiered obsidian-slate canopy roof with upturned corner horns, violet lantern cupola,
 *   and iconic upright 8-legged wrought-iron spider-crest finial spire reaching exact 7.00m
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  capHexChannel,
  clamp,
  drawBeam6,
  drawBezier6,
  drawCrystalSpire,
  drawLine6,
  fillBox,
  fillCylinder,
  finishOutpostHandle,
  hash2,
  insideChamfer,
  pinFootprintBounds,
} from './underdark_delver_helpers.js';

export const entryId = 'und_drow_obsidian_silkbazaar_pavilion';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'underdark_mycelium_cavern';
export const CANONICAL_SUB_BIOME_ID = 'underdark_mycelium_cavern';
export const ATLAS_BELT_ID = 'deepwell_mycelium';
export const POLITY_ID = 'underdark_drow_enclave';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox unobstructed (x = 56..91)
export const DOOR_CLEAR_HEIGHT_M = 2.75; // 55 vox unobstructed (y = 7..61)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'forged_metal',
  'iron',
  'brass',
  'silk',
  'fabric',
  'glass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

// Exact LOD0/LOD1 even-odd bounds:
// X: [4..143] (140 = 7.00m), Y: [0..139] (140 = 7.00m), Z: [4..119] (116 = 5.80m)
const DIM_X = 148;
const DIM_Y = 144;
const DIM_Z = 124;
const X_MIN = 4;
const X_MAX = 143;
const Z_MIN = 4;
const Z_MAX = 119;
const Y_MAX = 139;
const CX = 74;
const CZ = 62;

/**
 * Draw a wrought-iron pedestal violet crystal brazier sconce (grounded at baseY).
 */
function drawVioletBrazier(g, bx, baseY, bz, ironFn, silverFn, violetGlass, maxY) {
  fillBox(g, bx - 3, baseY, bz - 3, bx + 3, baseY + 2, bz + 3, ironFn, 'iron');
  fillBox(g, bx - 2, baseY + 3, bz - 2, bx + 2, baseY + 13, bz + 2, ironFn, 'iron');
  fillBox(g, bx - 3, baseY + 10, bz - 3, bx + 3, baseY + 11, bz + 3, silverFn, 'brass');
  fillBox(g, bx - 4, baseY + 14, bz - 4, bx + 4, baseY + 16, bz + 4, ironFn, 'iron');
  fillBox(g, bx - 4, baseY + 16, bz - 4, bx + 4, baseY + 16, bz + 4, silverFn, 'forged_metal');
  // Clawed corner prongs around luminous crystal cluster
  for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
    drawLine6(g, bx + ox, baseY + 16, bz + oz, bx + ox, baseY + 21, bz + oz, silverFn, 'forged_metal', 0.65);
  }
  drawCrystalSpire(g, bx, baseY + 16, bz, 12, 2.8, violetGlass, 0x8628c8, 0xe078f0, maxY, 'iron', ironFn);
}

/**
 * Draw a Gothic pointed arch ribbon in XY plane (front/rear Z faces) with silver filigree trim.
 */
function drawPointedArchZ(g, ax, z0, z1, springY, apexY, halfSpan, thickness, obsidianFn, silverFn, ironFn) {
  const height = apexY - springY;
  for (let side = -1; side <= 1; side += 2) {
    const p0 = [ax + side * halfSpan, springY, (z0 + z1) * 0.5];
    const p1 = [ax + side * (halfSpan * 0.85), springY + height * 0.62, (z0 + z1) * 0.5];
    const p2 = [ax, apexY, (z0 + z1) * 0.5];
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const u = 1 - t;
      const fx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const fy = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      for (let dz = z0; dz <= z1; dz += 1) {
        for (let k = 0; k < thickness; k += 1) {
          const px = Math.round(fx + side * k * 0.9);
          const py = Math.round(fy + k * 0.6);
          if (!g.inBounds(px, py, dz)) continue;
          const isOuterFiligree = dz === z0 || dz === z1 || k === 0;
          const col = isOuterFiligree ? silverFn(px, py, dz) : obsidianFn(px, py, dz);
          const mat = isOuterFiligree ? 'forged_metal' : 'ashlar';
          g.set(px, py, dz, col, mat);
          if (g.inBounds(px, py + 1, dz)) {
            g.set(px, py + 1, dz, col, mat);
          }
          // 6-connected inner scalloped Gothic cusp anchored solidly to arch soffit
          if (k === 0 && i % 5 === 2 && i > 2 && i < steps - 2 && dz >= z0 + 1 && dz <= z1 - 1) {
            const cx = Math.round(fx - side * 1);
            if (g.inBounds(cx, py, dz)) {
              g.set(cx, py, dz, ironFn(cx, py, dz), 'iron');
            }
            if (g.inBounds(cx, py - 1, dz)) {
              g.set(cx, py - 1, dz, ironFn(cx, py - 1, dz), 'iron');
            }
          }
        }
      }
    }
  }
  // Sharp silver keystone finial spike atop arch apex
  fillBox(g, ax - 1, apexY, z0, ax + 1, apexY + 5, z1, silverFn, 'forged_metal');
}

/**
 * Draw a sweeping 2-vox-thick shimmering striped indigo-and-crimson silk awning canopy
 * along side elevation (projecting outward in X from wallX along z0..z1).
 */
function drawSilkAwningX(g, wallX, dirX, yHigh, yLow, reach, z0, z1, indigoFn, crimsonFn, silverFn, brassFn) {
  const stripeW = 5;
  let prevAy = yHigh;
  for (let s = 0; s <= reach; s += 1) {
    const t = s / Math.max(1, reach);
    const sag = Math.sin(t * Math.PI) * 3.2;
    const ay = Math.round(yHigh + (yLow - yHigh) * t - sag);
    const yLo = Math.min(ay - 1, prevAy - 1);
    const yHi = Math.max(ay, prevAy);
    const px = wallX + dirX * s;
    for (let z = z0; z <= z1; z += 1) {
      const idx = Math.floor((z - z0) / stripeW);
      const isIndigo = idx % 2 === 0;
      const isValance = s === reach;
      const col = isIndigo ? indigoFn(px, ay, z) : crimsonFn(px, ay, z);
      // Supercovered 2+ vox thick vertically so curved slopes never break 6-connectivity
      fillBox(g, px, yLo, z, px, yHi, z, col, 'silk');
      if (isValance) {
        const drop = 4 + ((z - z0) % 6 < 3 ? 2 : 0);
        fillBox(g, px, ay - drop, z, px + dirX, ay, z, isIndigo ? indigoFn : crimsonFn, 'silk');
        fillBox(g, px, ay - drop - 1, z, px, ay - drop - 1, z, (z % 2 === 0) ? silverFn : brassFn, (z % 2 === 0) ? 'forged_metal' : 'brass');
      }
    }
    prevAy = ay;
  }
  // Anchor mounting rail & wrought-iron tiebacks deep into solid corner piers
  for (const bz of [z0, z1]) {
    const pxOut = wallX + dirX * reach;
    const pxIn = wallX - dirX * 5;
    drawBeam6(g, pxIn, yLow - 6, bz, pxOut, yLow - 1, bz, silverFn, 'forged_metal', 1, 1, 1);
    drawBeam6(g, pxIn, yHigh, bz, pxOut, yLow, bz, silverFn, 'forged_metal', 1, 1, 1);
  }
  // Continuous horizontal iron ledger rail anchoring full awning width into corner piers
  fillBox(g, wallX - dirX * 3, yHigh - 1, z0 - 2, wallX, yHigh + 1, z1 + 2, silverFn, 'forged_metal');
}

/**
 * Draw a sweeping 2-vox-thick indigo-and-crimson silk entrance awning projecting in Z.
 */
function drawSilkAwningZ(g, wallZ, dirZ, yHigh, yLow, reach, x0, x1, indigoFn, crimsonFn, silverFn, brassFn) {
  const stripeW = 5;
  let prevAy = yHigh;
  for (let s = 0; s <= reach; s += 1) {
    const t = s / Math.max(1, reach);
    const sag = Math.sin(t * Math.PI) * 1.4;
    const ay = Math.round(yHigh + (yLow - yHigh) * t - sag);
    const yLo = Math.min(ay - 1, prevAy - 1);
    const yHi = Math.max(ay, prevAy);
    const pz = wallZ + dirZ * s;
    for (let x = x0; x <= x1; x += 1) {
      const idx = Math.floor((x - x0) / stripeW);
      const isIndigo = idx % 2 === 0;
      const col = isIndigo ? indigoFn(x, ay, pz) : crimsonFn(x, ay, pz);
      fillBox(g, x, yLo, pz, x, yHi, pz, col, 'silk');
      if (s === reach) {
        const drop = 2 + ((x - x0) % 6 < 3 ? 1 : 0);
        fillBox(g, x, ay - drop, pz, x, ay, pz + dirZ, isIndigo ? indigoFn : crimsonFn, 'silk');
        fillBox(g, x, ay - drop - 1, pz, x, ay - drop - 1, pz, (x % 2 === 0) ? silverFn : brassFn, (x % 2 === 0) ? 'forged_metal' : 'brass');
      }
    }
    prevAy = ay;
  }
  for (const bx of [x0, x1]) {
    const pzOut = wallZ + dirZ * reach;
    const pzIn = wallZ - dirZ * 5;
    drawBeam6(g, bx, yLow - 2, pzIn, bx, yLow - 1, pzOut, silverFn, 'forged_metal', 1, 1, 1);
  }
  fillBox(g, x0 - 2, yHigh - 1, wallZ - dirZ * 3, x1 + 2, yHigh + 1, wallZ, silverFn, 'forged_metal');
}

/**
 * Sculpt a silk merchant stall counter (bolts of shimmering indigo, violet & crimson silk).
 */
function drawSilkStall(g, x0, x1, z0, z1, floorY, obsidianFn, woodFn, silverFn, indigoFn, crimsonFn, brassFn) {
  fillBox(g, x0, floorY + 1, z0, x1, floorY + 12, z1, woodFn, 'timber');
  fillBox(g, x0 - 1, floorY + 13, z0 - 1, x1 + 1, floorY + 14, z1 + 1, obsidianFn, 'ashlar');
  fillBox(g, x0 - 1, floorY + 13, z0 - 1, x1 + 1, floorY + 13, z1 + 1, silverFn, 'forged_metal');
  // Rolled silk cloth bolts stacked atop counter (2 vox thick, RGB <= 0xf0)
  const midZ = Math.floor((z0 + z1) * 0.5);
  fillBox(g, x0 + 2, floorY + 15, midZ - 6, x1 - 2, floorY + 18, midZ - 3, indigoFn, 'silk');
  fillBox(g, x0 + 2, floorY + 15, midZ + 1, x1 - 2, floorY + 18, midZ + 4, crimsonFn, 'silk');
  fillBox(g, x0 + 3, floorY + 19, midZ - 3, x1 - 3, floorY + 21, midZ, indigoFn, 'silk');
  fillBox(g, x0 + 2, floorY + 15, midZ - 2, x0 + 3, floorY + 16, midZ - 1, brassFn, 'brass');
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Sleek Drow Obsidian, Silver Filigree, Indigo/Crimson Silk & Amethyst Violet palette
  const obsidianXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x1b1d28,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x0d0e15,
    variation: 0.05,
    seed: 4101,
  });
  const obsidianXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x1e2030,
    plane: 'xy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x0e0f18,
    variation: 0.06,
    seed: 4111,
  });
  const slateTile = (x, y, z) => {
    const course = Math.floor((y + Math.abs(x - CX) + Math.abs(z - CZ)) / 4);
    const col = Math.floor((x + z) / 5);
    const h = hash2(col, course, 4127);
    const base = h < 0.4 ? 0x22203a : h < 0.78 ? 0x2f2950 : 0x1a182c;
    return shadeColorHex(base, course % 2 === 0 ? 0.92 : 1.08);
  };
  const silverFiligree = (x, y, z) => lerpColorHex(0x8b95ac, 0xcbd4e4, Math.sin((x + y + z) * 0.25) * 0.5 + 0.5);
  const electrumTrim = (x, y, z) => lerpColorHex(0x7c8498, 0xb8c0d4, Math.cos((x - z + y) * 0.2) * 0.5 + 0.5);
  const ironFn = paint('metal', 0x191b24, { variance: 0.04 });
  const darkWood = paint('timber', 0x2d2028, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.05 });
  // Safe RGB <= 0xf0 shimmering indigo & crimson silks!
  const indigoSilk = (x, y, z) => {
    const sheen = Math.sin(x * 0.35 + y * 0.28 + z * 0.35) * 0.5 + 0.5;
    return capHexChannel(lerpColorHex(0x282068, 0x5d44b8, sheen), 0xe8);
  };
  const crimsonSilk = (x, y, z) => {
    const sheen = Math.cos(x * 0.32 - y * 0.26 + z * 0.3) * 0.5 + 0.5;
    return capHexChannel(lerpColorHex(0x641630, 0xbe2b52, sheen), 0xe8);
  };
  const runnerCarpet = (x, y, z) => {
    const edge = Math.abs(x - CX) >= 11;
    return edge ? capHexChannel(0x9a2042, 0xe4) : capHexChannel(lerpColorHex(0x4c183c, 0x7c1f44, hash2(x >> 2, z >> 2, 4139)), 0xe4);
  };
  const violetGlass = (x, y, z) => lerpColorHex(0x7a34b6, 0xc87be8, 0.45 + 0.3 * Math.sin(y * 0.3 + (x + z) * 0.2));
  const violetGlow = (x, y, z) => {
    const w = Math.sin(x * 0.32 + y * 0.34 + z * 0.28) * 0.5 + 0.5;
    return w > 0.68 ? 0xe078f0 : w > 0.32 ? 0xaa38d8 : 0x6c209c;
  };

  // ---------------------------------------------------------------------------
  // 1. Stepped Chamfered Black-Obsidian Dais & Silver Geometric Inlays (y = 0..6)
  // ---------------------------------------------------------------------------
  for (let z = Z_MIN; z <= Z_MAX; z += 1) {
    for (let x = X_MIN; x <= X_MAX; x += 1) {
      if (!insideChamfer(x - CX, z - CZ, 69, 57, 16)) continue;
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - CZ);
      const isSilverInlay = dx + dz === 106 || (dx === 62 && dz <= 40) || (dz === 50 && dx <= 52);
      g.set(x, 0, z, isSilverInlay ? silverFiligree(x, 0, z) : obsidianXZ(x, 0, z), isSilverInlay ? 'forged_metal' : 'stone');
      g.set(x, 1, z, isSilverInlay ? silverFiligree(x, 1, z) : obsidianXZ(x, 1, z), isSilverInlay ? 'forged_metal' : 'stone');
    }
  }
  pinFootprintBounds(g, X_MIN, X_MAX, Z_MIN, Z_MAX, CX, CZ, obsidianXZ, 'stone');

  const daisY = 6;
  const px0 = 26;
  const px1 = 122;
  const pz0 = 24;
  const pz1 = 100;
  fillBox(g, px0 - 6, 2, pz0 - 6, px1 + 6, 3, pz1 + 6, obsidianXZ, 'ashlar');
  fillBox(g, px0 - 3, 4, pz0 - 3, px1 + 3, 5, pz1 + 3, obsidianXZ, 'ashlar');
  fillBox(g, px0, daisY, pz0, px1, daisY, pz1, obsidianXZ, 'ashlar');
  // Silver-inlaid dais floor perimeter border
  fillBox(g, px0, daisY, pz0, px1, daisY, pz0 + 1, silverFiligree, 'forged_metal');
  fillBox(g, px0, daisY, pz1 - 1, px1, daisY, pz1, silverFiligree, 'forged_metal');
  fillBox(g, px0, daisY, pz0, px0 + 1, daisY, pz1, silverFiligree, 'forged_metal');
  fillBox(g, px1 - 1, daisY, pz0, px1, daisY, pz1, silverFiligree, 'forged_metal');

  // Wide Front & Rear Ceremonial Through-Steps (aligned to open walkway x = 56..91)
  for (let s = 0; s < 3; s += 1) {
    const sy = 2 + s * 2;
    const ext = 14 - s * 4;
    fillBox(g, CX - 22, 2, pz1, CX + 22, sy, pz1 + ext, obsidianXZ, 'ashlar');
    fillBox(g, CX - 22, sy, pz1 + ext - 1, CX + 22, sy, pz1 + ext, electrumTrim, 'brass');
    fillBox(g, CX - 22, 2, pz0 - ext, CX + 22, sy, pz0, obsidianXZ, 'ashlar');
    fillBox(g, CX - 22, sy, pz0 - ext, CX + 22, sy, pz0 - ext + 1, electrumTrim, 'brass');
  }
  // Crimson-indigo woven velvet bazaar runner flush down the wide central walkway
  fillBox(g, CX - 13, daisY, pz0, CX + 13, daisY, pz1, runnerCarpet, 'fabric');

  // ---------------------------------------------------------------------------
  // 2. Slender Clustered Obsidian Piers & Pointed Gothic Ogee Arches (y = 7..68)
  // ---------------------------------------------------------------------------
  // Main central walkway x = 56..91 (36 vox = 1.80m!) stays 100% UNOBSTRUCTED front-to-back!
  const pierCoords = [
    // Four main corner piers
    [px0 + 4, pz0 + 4],
    [px1 - 4, pz0 + 4],
    [px0 + 4, pz1 - 4],
    [px1 - 4, pz1 - 4],
    // Four central portal piers framing x = 56..91 (centers at x = 51 and x = 96!)
    [51, pz0 + 4],
    [96, pz0 + 4],
    [51, pz1 - 4],
    [96, pz1 - 4],
  ];
  for (const [cxP, czP] of pierCoords) {
    // Stepped molded base plinth
    fillBox(g, cxP - 4, daisY + 1, czP - 4, cxP + 4, daisY + 5, czP + 4, obsidianXY, 'ashlar');
    fillBox(g, cxP - 4, daisY + 6, czP - 4, cxP + 4, daisY + 7, czP + 4, silverFiligree, 'forged_metal');
    // Ribbed cruciform obsidian shaft
    fillBox(g, cxP - 2, daisY + 8, czP - 3, cxP + 2, 65, czP + 3, obsidianXY, 'ashlar');
    fillBox(g, cxP - 3, daisY + 8, czP - 2, cxP + 3, 65, czP + 2, obsidianXY, 'ashlar');
    // Delicate vertical silver corner fluting strips
    for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
      fillBox(g, cxP + ox, daisY + 10, czP + oz, cxP + ox, 63, czP + oz, silverFiligree, 'forged_metal');
    }
    // Ornate flared silver-filigree capital
    fillBox(g, cxP - 4, 62, czP - 4, cxP + 4, 64, czP + 4, silverFiligree, 'forged_metal');
    fillBox(g, cxP - 5, 65, czP - 5, cxP + 5, 67, czP + 5, obsidianXY, 'ashlar');
  }

  // Upper perimeter ring beam & carved obsidian frieze
  fillBox(g, px0, 66, pz0, px1, 70, pz0 + 6, obsidianXY, 'ashlar');
  fillBox(g, px0, 66, pz1 - 6, px1, 70, pz1, obsidianXY, 'ashlar');
  fillBox(g, px0, 66, pz0, px0 + 6, 70, pz1, obsidianXY, 'ashlar');
  fillBox(g, px1 - 6, 66, pz0, px1, 70, pz1, obsidianXY, 'ashlar');
  fillBox(g, px0 - 1, 69, pz0 - 1, px1 + 1, 70, pz1 + 1, silverFiligree, 'forged_metal');
  g.clearBox(px0 + 6, 69, pz0 + 6, px1 - 6, 70, pz1 - 6);

  // Monumental pointed central arches (+Z front & -Z rear, spanning x = 51..96 -> clear 56..91!)
  drawPointedArchZ(g, CX, pz1 - 5, pz1 + 1, 46, 68, 22, 3, obsidianXY, silverFiligree, ironFn);
  drawPointedArchZ(g, CX, pz0 - 1, pz0 + 5, 46, 68, 22, 3, obsidianXY, silverFiligree, ironFn);
  // Flanking side-bay pointed arches
  drawPointedArchZ(g, 41, pz1 - 4, pz1, 44, 64, 11, 2, obsidianXY, silverFiligree, ironFn);
  drawPointedArchZ(g, 107, pz1 - 4, pz1, 44, 64, 11, 2, obsidianXY, silverFiligree, ironFn);
  drawPointedArchZ(g, 41, pz0, pz0 + 4, 44, 64, 11, 2, obsidianXY, silverFiligree, ironFn);
  drawPointedArchZ(g, 107, pz0, pz0 + 4, 44, 64, 11, 2, obsidianXY, silverFiligree, ironFn);

  // Guarantee central walkway x = 56..91, y = 7..61, z = 14..108 is 100% open & unobstructed!
  g.clearBox(56, daisY + 1, 12, 91, 61, 110);

  // Side (-X & +X) pointed open arch ribs
  for (const [sideX, sign] of [[px0 + 4, -1], [px1 - 4, 1]]) {
    drawBezier6(g, [sideX, 46, pz0 + 6], [sideX, 60, CZ - 10], [sideX, 67, CZ], silverFiligree, 'forged_metal', 1.1, 20);
    drawBezier6(g, [sideX, 46, pz1 - 6], [sideX, 60, CZ + 10], [sideX, 67, CZ], silverFiligree, 'forged_metal', 1.1, 20);
    void sign;
  }

  // Interior silk merchant counters seated strictly inside side bays (clear of x = 56..91!)
  drawSilkStall(g, px0 + 8, 46, 40, 84, daisY, obsidianXZ, darkWood, silverFiligree, indigoSilk, crimsonSilk, electrumTrim);
  drawSilkStall(g, 101, px1 - 8, 40, 84, daisY, obsidianXZ, darkWood, silverFiligree, crimsonSilk, indigoSilk, electrumTrim);

  // ---------------------------------------------------------------------------
  // 3. Sweeping 2-Vox-Thick Indigo-and-Crimson Silk Awnings (All 4 Sides!)
  // ---------------------------------------------------------------------------
  drawSilkAwningX(g, px0 + 1, -1, 58, 44, 16, pz0 + 8, pz1 - 8, indigoSilk, crimsonSilk, silverFiligree, electrumTrim);
  drawSilkAwningX(g, px1 - 1, 1, 58, 44, 16, pz0 + 8, pz1 - 8, crimsonSilk, indigoSilk, silverFiligree, electrumTrim);
  // Front/rear entrance canopies sit cleanly above y=61 for full 2.75m open portal headroom!
  drawSilkAwningZ(g, pz1 - 1, 1, 71, 66, 12, 54, 93, indigoSilk, crimsonSilk, silverFiligree, electrumTrim);
  drawSilkAwningZ(g, pz0 + 1, -1, 71, 66, 12, 54, 93, crimsonSilk, indigoSilk, silverFiligree, electrumTrim);

  // Vertical slim silk house pennants flanking corner piers (anchored solidly back into pier shaft!)
  for (const bx of [px0 + 4, px1 - 4]) {
    fillBox(g, bx - 4, 42, pz1 - 5, bx + 4, 43, pz1 + 2, ironFn, 'iron');
    for (let dy = 0; dy < 16; dy += 1) {
      const notch = dy > 11 ? dy - 11 : 0;
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.abs(dx) < notch) continue;
        const isEdge = Math.abs(dx) === 3 || dy === 0;
        fillBox(g, bx + dx, 41 - dy, pz1 + 1, bx + dx, 41 - dy, pz1 + 2, isEdge ? silverFiligree : (dx === 0 ? crimsonSilk : indigoSilk), isEdge ? 'forged_metal' : 'silk');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Glowing Violet Crystal Brazier Sconces (Corners & Portal Approach)
  // ---------------------------------------------------------------------------
  // Corner plinth braziers grounded cleanly on dais floor
  drawVioletBrazier(g, 16, 2, 16, ironFn, silverFiligree, violetGlass, Y_MAX);
  drawVioletBrazier(g, 131, 2, 16, ironFn, silverFiligree, violetGlass, Y_MAX);
  drawVioletBrazier(g, 16, 2, 108, ironFn, silverFiligree, violetGlass, Y_MAX);
  drawVioletBrazier(g, 131, 2, 108, ironFn, silverFiligree, violetGlass, Y_MAX);
  // Two flanking portal-step approach sconces (strictly outside x = 56..91!)
  drawVioletBrazier(g, 48, 2, pz1 + 10, ironFn, silverFiligree, violetGlass, Y_MAX);
  drawVioletBrazier(g, 99, 2, pz1 + 10, ironFn, silverFiligree, violetGlass, Y_MAX);

  // Hanging interior spider-cage violet crystal lanterns tethered to perimeter ring beams
  for (const [lx, lz, beamZ] of [[38, 36, pz0 + 5], [109, 36, pz0 + 5], [38, 88, pz1 - 5], [109, 88, pz1 - 5]]) {
    fillBox(g, lx, 66, Math.min(lz, beamZ), lx + 1, 67, Math.max(lz, beamZ), ironFn, 'iron');
    fillBox(g, lx, 52, lz, lx + 1, 68, lz + 1, ironFn, 'iron');
    fillBox(g, lx - 1, 51, lz - 1, lx + 2, 52, lz + 2, silverFiligree, 'forged_metal');
    fillBox(g, lx, 46, lz, lx + 1, 50, lz + 1, violetGlow, 'emissive_rune');
    fillBox(g, lx - 1, 45, lz - 1, lx + 2, 46, lz + 2, ironFn, 'iron');
  }

  // ---------------------------------------------------------------------------
  // 5. Concave Double-Tiered Obsidian-Slate Canopy Roof & Upturned Horns
  // ---------------------------------------------------------------------------
  // Lower concave flared pavilion roof (y = 69..94)
  for (let y = 69; y <= 94; y += 1) {
    const t = (y - 69) / 25;
    const concave = Math.pow(1 - t, 1.45);
    const hx = Math.round(28 + 31 * concave);
    const hz = Math.round(22 + 27 * concave);
    for (let dz = -hz; dz <= hz; dz += 1) {
      for (let dx = -hx; dx <= hx; dx += 1) {
        const isEdge = Math.abs(dx) >= hx - 3 || Math.abs(dz) >= hz - 3;
        const isDiagonalRib = Math.abs(Math.abs(dx) / Math.max(1, hx) - Math.abs(dz) / Math.max(1, hz)) < 0.08;
        if (!isEdge && y > 71 && y < 94) continue;
        const wx = CX + dx;
        const wz = CZ + dz;
        if (!g.inBounds(wx, y, wz)) continue;
        const useSilver = isDiagonalRib && (Math.abs(dx) >= hx - 2 || Math.abs(dz) >= hz - 2 || y % 2 === 0);
        g.set(wx, y, wz, useSilver ? silverFiligree(wx, y, wz) : slateTile(wx, y, wz), useSilver ? 'forged_metal' : 'tile');
      }
    }
  }
  // Dramatic upturned curved Drow corner roof horns + downward fang pendants
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const ex = CX + sx * 56;
      const ez = CZ + sz * 46;
      drawBezier6(g, [ex - sx * 6, 70, ez - sz * 5], [ex + sx * 4, 72, ez + sz * 3], [ex + sx * 9, 82, ez + sz * 7], silverFiligree, 'forged_metal', 1.35, 16);
      drawLine6(g, ex, 69, ez, ex, 61, ez, obsidianXY, 'ashlar', 1.1);
      // Small hanging silver-trimmed amethyst chime tip
      fillBox(g, ex - 1, 58, ez - 1, ex + 1, 61, ez + 1, violetGlow, 'emissive_rune');
    }
  }

  // Upper clerestory lantern neck with glowing amethyst lancet slits (y = 92..106)
  fillBox(g, CX - 22, 92, CZ - 16, CX + 22, 105, CZ + 16, obsidianXY, 'ashlar');
  fillBox(g, CX - 23, 104, CZ - 17, CX + 23, 106, CZ + 17, silverFiligree, 'forged_metal');
  for (let x = CX - 16; x <= CX + 14; x += 8) {
    fillBox(g, x, 96, CZ - 16, x + 3, 102, CZ - 16, violetGlow, 'emissive_rune');
    fillBox(g, x, 96, CZ - 15, x + 3, 102, CZ - 15, violetGlass, 'glass');
    fillBox(g, x, 96, CZ + 16, x + 3, 102, CZ + 16, violetGlow, 'emissive_rune');
    fillBox(g, x, 96, CZ + 15, x + 3, 102, CZ + 15, violetGlass, 'glass');
  }
  for (let z = CZ - 10; z <= CZ + 8; z += 8) {
    fillBox(g, CX - 22, 96, z, CX - 22, 102, z + 3, violetGlow, 'emissive_rune');
    fillBox(g, CX + 22, 96, z, CX + 22, 102, z + 3, violetGlow, 'emissive_rune');
  }

  // Steep upper canopy cap (y = 106..118)
  for (let y = 106; y <= 118; y += 1) {
    const t = (y - 106) / 12;
    const hx = Math.max(4, Math.round(25 * Math.pow(1 - t, 1.35)));
    const hz = Math.max(4, Math.round(19 * Math.pow(1 - t, 1.35)));
    fillBox(g, CX - hx, y, CZ - hz, CX + hx, y, CZ + hz, slateTile, 'tile');
    if (y % 4 === 2) {
      fillBox(g, CX - hx, y, CZ - hz, CX + hx, y, CZ - hz, silverFiligree, 'forged_metal');
      fillBox(g, CX - hx, y, CZ + hz, CX + hx, y, CZ + hz, silverFiligree, 'forged_metal');
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Iconic Spider-Crest Wrought-Iron Finial Spire (y = 118..139, exact 7.00m!)
  // ---------------------------------------------------------------------------
  // Central silver & iron finial stem
  fillCylinder(g, CX, CZ, 117, 127, 3.2, ironFn, 'iron');
  fillBox(g, CX - 1, 127, CZ - 1, CX + 1, Y_MAX - 1, CZ + 1, silverFiligree, 'forged_metal');
  // Radiant violet crystal heart suspended inside the arachnid crest ring
  drawCrystalSpire(g, CX, 122, CZ, 15, 2.6, violetGlass, 0x9028d0, 0xe880f0, Y_MAX - 2, 'iron', null);
  // Four symmetrical pairs of dramatic curving wrought-iron spider legs arching in X/Y!
  for (const sx of [-1, 1]) {
    // Upper tall legs
    drawBezier6(g, [CX + sx * 2, 128, CZ], [CX + sx * 13, 136, CZ], [CX + sx * 18, 125, CZ], ironFn, 'iron', 0.95, 16);
    // Mid wide sweeping legs
    drawBezier6(g, [CX + sx * 2, 126, CZ], [CX + sx * 16, 129, CZ], [CX + sx * 20, 116, CZ], ironFn, 'iron', 0.95, 16);
    // Lower bracing legs anchored cleanly back into upper roof slope!
    drawBezier6(g, [CX + sx * 2, 124, CZ], [CX + sx * 12, 122, CZ], [CX + sx * 14, 111, CZ], silverFiligree, 'forged_metal', 0.85, 14);
    // Subtle Z-axis twin front/back mandible prongs for crisp 3D side-view silhouette
    drawBezier6(g, [CX, 127, CZ + sx * 2], [CX, 134, CZ + sx * 10], [CX, 122, CZ + sx * 13], ironFn, 'iron', 0.85, 14);
  }
  // Exact 2x2 even-odd aligned crowning silver spire needle tip (y = 136..139)
  fillBox(g, CX - 1, 135, CZ - 1, CX, Y_MAX, CZ, silverFiligree, 'forged_metal');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_obsidian_dais`,
      minX: -3.3,
      maxX: 3.3,
      minZ: -2.7,
      maxZ: 2.7,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_front_steps`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 1.9,
      maxZ: 2.6,
      topY: 0.35,
      bottomY: 0.1,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_bazaar_walkway`,
      minX: -0.9,
      maxX: 0.9,
      minZ: -1.9,
      maxZ: 1.9,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'fabric',
    }),
    Object.freeze({
      id: `span_${entryId}_rear_steps`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -2.6,
      maxZ: -1.9,
      topY: 0.35,
      bottomY: 0.1,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishOutpostHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.13,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '卓尔曜石丝绸夜集华亭',
  nameEn: 'Drow Obsidian Silk-Bazaar Pavilion',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
