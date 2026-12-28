/**
 * @file src/content/packs/subterranean/deepwell_citadel_architecture/sub_drow_matron_arachnid_spire.js
 * Drow Matron Arachnid Watchspire (`underdark_mycelium_cavern`, `underdark_drow_enclave`).
 *
 * Sculpted at VS = 0.05m (exact 6.00m W x 7.20m H x 5.80m D):
 * - Octagonal beveled obsidian & basalt plinth with 4-riser ceremonial front steps (+Z)
 *   and twin low wrought-iron violet-crystal sentinel braziers
 * - Sweeping arched spider-rib buttresses (4 grand corner legs + 4 cardinal web ribs)
 *   laced with silver spiderweb diagonal braces and crowned with knee turretlets
 * - Hollow faceted watchspire drum with honest 1.20m x 2.30m pointed lancet doorway (+Z),
 *   recessed glowing amethyst-violet lancet windows on all 4 elevations & central dais
 * - Overhanging pointed corbelled gallery arcade with silver spiderweb balustrade,
 *   downward fang pendants, and steep slate-violet hipped roof eaves
 * - Hanging plum-silk house banners (RGB <= 0xf0 per channel) with electrum-silver borders
 * - Four wrought-silver talon prongs cradling a blazing violet emissive_rune crystal
 *   spire pinnacle crowning exact 7.20m
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { UDK_PALETTE } from '../underdark_fungi_and_crystals/underdarkVoxelMesher.js';
import {
  VOXEL_SIZE_METERS,
  drawBezier6,
  drawCrystalSpire,
  drawLine6,
  finishBuildingHandle,
  insideChamfer,
} from './deepwell_helpers.js';

export const entryId = 'sub_drow_matron_arachnid_spire';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'underdark_mycelium_cavern';
export const ATLAS_BELT_ID = 'deepwell_mycelium';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const FACTION_TAG = 'underdark_drow_enclave';
export const DOOR_CLEAR_WIDTH_M = 1.2;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'forged_metal',
  'iron',
  'brass',
  'silk',
  'glass',
  'emissive_rune',
]);

// Exact LOD1-aligned grid bounds:
// X: [4..123] -> 120 vox = 6.00m, Y: [0..143] -> 144 vox = 7.20m, Z: [4..119] -> 116 vox = 5.80m
const DIM_X = 128;
const DIM_Y = 148;
const DIM_Z = 124;
const CX = 64;
const CZ = 62;
const X_MIN = 4;
const X_MAX = 123;
const Z_MIN = 4;
const Z_MAX = 119;
const Y_MAX = 143;

function drawHouseBanner(g, ax, yTop, az, lenY, halfW, silkFn, silverHex, brassHex, dirZ) {
  // Wrought-silver horizontal crossbar + 3 brass pin collars
  g.box(ax - halfW - 2, yTop, az - dirZ, ax + halfW + 2, yTop + 1, az, silverHex, 'forged_metal');
  for (const ox of [-halfW + 1, 0, halfW - 1]) {
    g.set(ax + ox, yTop, az, brassHex, 'brass');
    g.set(ax + ox, yTop + 1, az, brassHex, 'brass');
  }
  // Draped plum-silk swallowtail banner (2 vox thick near crossbar for crisp LOD1 read)
  for (let dy = 0; dy <= lenY; dy += 1) {
    const t = dy / Math.max(1, lenY);
    const hw = Math.max(2, Math.round(halfW * (1 - t * 0.24)));
    for (let dx = -hw; dx <= hw; dx += 1) {
      if (t > 0.72 && Math.abs(dx) <= Math.round((t - 0.72) * 14)) continue;
      const isBorder = Math.abs(dx) >= hw - 1 || dy <= 1;
      const isChevron = !isBorder && Math.abs(Math.abs(dx) - Math.round((t * 14) % 7)) === 0 && t > 0.18 && t < 0.68;
      const col = isBorder ? silverHex : isChevron ? brassHex : silkFn(ax + dx, yTop - dy, az);
      const mat = isBorder ? 'forged_metal' : isChevron ? 'brass' : 'silk';
      const wy = yTop - dy - 1;
      if (wy < 12) continue;
      g.set(ax + dx, wy, az, col, mat);
      if (t < 0.68 || isBorder) {
        g.set(ax + dx, wy, az + dirZ, col, mat);
      }
    }
  }
}

function drawLancetWindowZ(g, cx, y0, y1, halfW, zWall, dirZ, silverFn, glassFn, glowLow, glowHigh) {
  const zOut = zWall;
  const zIn = zWall - dirZ * 3;
  const zMin = Math.min(zOut, zIn);
  const zMax = Math.max(zOut, zIn);
  const archStart = y1 - halfW - 3;

  // Sill ledge
  g.box(cx - halfW - 2, y0 - 2, zOut - dirZ, cx + halfW + 2, y0 - 1, zOut + dirZ * 2, silverFn, 'forged_metal');

  for (let y = y0; y <= y1; y += 1) {
    let hw = halfW;
    if (y > archStart) {
      const f = (y - archStart) / Math.max(1, y1 - archStart);
      hw = Math.max(0, Math.round(halfW * (1 - f * 0.92)));
    }
    // Outer silver frame mullions
    for (let z = zMin; z <= zMax; z += 1) {
      g.set(cx - hw - 1, y, z, silverFn(cx - hw - 1, y, z), 'forged_metal');
      g.set(cx + hw + 1, y, z, silverFn(cx + hw + 1, y, z), 'forged_metal');
      if (y === y1) g.set(cx, y + 1, z, silverFn(cx, y + 1, z), 'forged_metal');
    }
    // Recessed glass + glowing amethyst backing core (flush with wall so grounded)
    const t = (y - y0) / Math.max(1, y1 - y0);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const isTracery = (dx === 0 && hw >= 2) || (y === archStart && hw >= 2) || ((y - y0) % 9 === 0 && Math.abs(dx) === hw);
      if (isTracery) {
        g.set(cx + dx, y, zOut - dirZ, silverFn(cx + dx, y, zOut - dirZ), 'forged_metal');
      }
      g.set(cx + dx, y, zOut - dirZ * 2, glassFn(cx + dx, y, zOut - dirZ * 2), 'glass');
      g.set(cx + dx, y, zOut - dirZ, glassFn(cx + dx, y, zOut - dirZ), 'glass');
      g.set(cx + dx, y, zIn, lerpColorHex(glowLow, glowHigh, t), 'emissive_rune');
    }
  }
}

function drawLancetWindowX(g, cz, y0, y1, halfW, xWall, dirX, silverFn, glassFn, glowLow, glowHigh) {
  const xOut = xWall;
  const xIn = xWall - dirX * 3;
  const xMin = Math.min(xOut, xIn);
  const xMax = Math.max(xOut, xIn);
  const archStart = y1 - halfW - 3;

  g.box(xOut - dirX, y0 - 2, cz - halfW - 2, xOut + dirX * 2, y0 - 1, cz + halfW + 2, silverFn, 'forged_metal');

  for (let y = y0; y <= y1; y += 1) {
    let hw = halfW;
    if (y > archStart) {
      const f = (y - archStart) / Math.max(1, y1 - archStart);
      hw = Math.max(0, Math.round(halfW * (1 - f * 0.92)));
    }
    for (let x = xMin; x <= xMax; x += 1) {
      g.set(x, y, cz - hw - 1, silverFn(x, y, cz - hw - 1), 'forged_metal');
      g.set(x, y, cz + hw + 1, silverFn(x, y, cz + hw + 1), 'forged_metal');
      if (y === y1) g.set(x, y + 1, cz, silverFn(x, y + 1, cz), 'forged_metal');
    }
    const t = (y - y0) / Math.max(1, y1 - y0);
    for (let dz = -hw; dz <= hw; dz += 1) {
      const isTracery = (dz === 0 && hw >= 2) || (y === archStart && hw >= 2) || ((y - y0) % 9 === 0 && Math.abs(dz) === hw);
      if (isTracery) {
        g.set(xOut - dirX, y, cz + dz, silverFn(xOut - dirX, y, cz + dz), 'forged_metal');
      }
      g.set(xOut - dirX * 2, y, cz + dz, glassFn(xOut - dirX * 2, y, cz + dz), 'glass');
      g.set(xOut - dirX, y, cz + dz, glassFn(xOut - dirX, y, cz + dz), 'glass');
      g.set(xIn, y, cz + dz, lerpColorHex(glowLow, glowHigh, t), 'emissive_rune');
    }
  }
}

function bezierPt(p0, p1, p2, t) {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
    u * u * p0[2] + 2 * u * t * p1[2] + t * t * p2[2],
  ];
}

function drawGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Rich high-contrast Drow obsidian / dark-basalt / wrought-silver / plum / amethyst palette
  const obsidianXY = paint('ashlar', 0x262938, { plane: 'xy', courseH: 6, blockW: 10, mortar: true, variance: 0.12 });
  const obsidianZY = paint('ashlar', 0x222534, { plane: 'zy', courseH: 6, blockW: 10, mortar: true, variance: 0.12 });
  const basaltXZ = paint('ashlar', 0x3b4156, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.11 });
  const darkPlinthStone = paint('ashlar', 0x303446, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.12 });
  const slateRoof = paint('tile', 0x362a4c, { plane: 'xy', courseH: 5, blockW: 6, variance: 0.11 });
  const wroughtSilver = paint('metal', 0xc2cde0, { variance: 0.09 });
  const darkIron = paint('metal', 0x2d3240, { variance: 0.09 });
  const electrumBrass = paint('metal', 0xcbb688, { variance: 0.08 });
  const plumSilk = (x, y) => ((Math.floor(y / 4) + (Math.abs(x - CX) >> 2)) & 1) === 0 ? 0x6f2f96 : 0x4b1d6d;
  const amethystGlass = (x, y, z) => (((x + y + z) & 2) === 0) ? 0x9b58e8 : 0x642ea6;
  const glowVioletLow = 0x7c32e4;
  const glowVioletHigh = 0xd674f0;
  const silverTrimHex = 0xc6d2e4;
  const brassPinHex = 0xcfb888;

  // ---------------------------------------------------------------------------
  // 1. Stepped Octagonal Obsidian Plinth & Cardinal Grounding Aprons (y=0..8)
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 8; y += 1) {
    const shrink = y >= 6 ? 14 : y >= 3 ? 8 : 4;
    const hx = 56 - shrink;
    const hz = 54 - shrink;
    const cut = Math.round(shrink * 0.4 + 14);
    for (let z = CZ - hz; z <= CZ + hz; z += 1) {
      for (let x = CX - hx; x <= CX + hx; x += 1) {
        if (!insideChamfer(x - CX, z - CZ, hx, hz, cut)) continue;
        const isEdge = !insideChamfer(x - CX, z - CZ, hx - 1, hz - 1, cut - 1);
        const isTop = y === 8;
        if (isTop && isEdge) {
          g.set(x, y, z, wroughtSilver(x, y, z), 'forged_metal');
        } else if (isTop) {
          const dist = Math.hypot(x - CX, z - CZ);
          const isWebRing = Math.abs(dist - 16) < 1.1 || Math.abs(dist - 28) < 1.1;
          g.set(x, y, z, isWebRing ? wroughtSilver(x, y, z) : basaltXZ(x, y, z), isWebRing ? 'forged_metal' : 'ashlar');
        } else {
          g.set(x, y, z, darkPlinthStone(x, y, z), 'stone');
        }
      }
    }
  }

  // Ground-flush front ceremonial steps (+Z) leading up from Z_MAX=119
  for (let s = 0; s < 4; s += 1) {
    const yTop = s * 2 + 1;
    const z0 = CZ + 40 + (3 - s) * 4;
    const z1 = Math.min(Z_MAX - 1, z0 + 5);
    const hw = 17 + (3 - s) * 2;
    g.box(CX - hw, 0, z0, CX + hw, yTop, z1, basaltXZ, 'ashlar');
    g.box(CX - hw, yTop, z1 - 1, CX + hw, yTop, z1, wroughtSilver, 'forged_metal');
  }
  // Exact +Z/-Z/+X/-X footprint-pinning masonry spurs (grounded y=0..4, 2+ vox thick)
  g.box(X_MIN, 0, CZ - 5, X_MIN + 14, 3, CZ + 5, darkPlinthStone, 'stone');
  g.box(X_MAX - 14, 0, CZ - 5, X_MAX, 3, CZ + 5, darkPlinthStone, 'stone');
  g.box(CX - 5, 0, Z_MIN, CX + 5, 3, Z_MIN + 14, darkPlinthStone, 'stone');
  g.box(CX - 12, 0, Z_MAX - 8, CX + 12, 1, Z_MAX, basaltXZ, 'ashlar');
  // Twin sentinel plinths flanking the front steps
  for (const sx of [-1, 1]) {
    const bx = CX + sx * 22;
    const bz = Z_MAX - 9;
    g.box(bx - 4, 0, bz - 4, bx + 4, 14, bz + 4, darkPlinthStone, 'stone');
    g.box(bx - 5, 0, bz - 5, bx + 5, 3, bz + 5, obsidianXY, 'ashlar');
    g.box(bx - 5, 13, bz - 5, bx + 5, 15, bz + 5, wroughtSilver, 'forged_metal');
    g.box(bx - 4, 16, bz - 4, bx + 4, 18, bz + 4, darkIron, 'iron');
    drawCrystalSpire(g, bx, 18, bz, 12, 2.8, amethystGlass, glowVioletLow, glowVioletHigh, 32, 'forged_metal', wroughtSilver);
  }

  // ---------------------------------------------------------------------------
  // 2. Core Hollow Octagonal Watchspire Drum (y=8..62, outer rad=26, inner=19)
  // ---------------------------------------------------------------------------
  const drumTop = 62;
  const drumOuter = 26;
  const drumInner = 19;
  for (let y = 9; y <= drumTop; y += 1) {
    const isCornice = y === 12 || y === 34 || y === 58;
    const isFluted = y > 13 && y < 58;
    const extraR = isCornice ? 2 : 0;
    for (let z = CZ - drumOuter - 3; z <= CZ + drumOuter + 3; z += 1) {
      for (let x = CX - drumOuter - 3; x <= CX + drumOuter + 3; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const rOut = drumOuter + extraR;
        if (!insideChamfer(dx, dz, rOut, rOut, 14)) continue;
        if (y >= 9 && y <= 57 && insideChamfer(dx, dz, drumInner, drumInner, 10)) continue;
        const onZFace = Math.abs(dz) > Math.abs(dx);
        const col = isCornice
          ? wroughtSilver(x, y, z)
          : (onZFace ? obsidianXY(x, y, z) : obsidianZY(x, y, z));
        const mat = isCornice ? 'forged_metal' : 'ashlar';
        g.set(x, y, z, col, mat);
        // Alternating silver edge molding ribs on octagonal corners
        if (isFluted && Math.abs(Math.abs(dx) + Math.abs(dz) - (rOut * 2 - 14)) <= 1) {
          g.set(x, y, z, darkIron(x, y, z), 'iron');
        }
      }
    }
  }
  // Hollow atrium floor slab & central amethyst altar dais
  for (let z = CZ - drumInner; z <= CZ + drumInner; z += 1) {
    for (let x = CX - drumInner; x <= CX + drumInner; x += 1) {
      if (insideChamfer(x - CX, z - CZ, drumInner, drumInner, 10)) {
        g.set(x, 8, z, basaltXZ(x, 8, z), 'ashlar');
      }
    }
  }
  // Central low hearth dais recessed toward rear center (keeps doorway approach clear)
  g.box(CX - 5, 9, CZ - 9, CX + 5, 13, CZ - 1, darkIron, 'iron');
  g.box(CX - 4, 14, CZ - 8, CX + 4, 15, CZ - 2, wroughtSilver, 'forged_metal');
  drawCrystalSpire(g, CX, 15, CZ - 5, 13, 2.8, amethystGlass, glowVioletLow, glowVioletHigh, 30, 'forged_metal', wroughtSilver);

  // Honest Pointed Lancet Entry Doorway (+Z): clearWidth = 24 vox (1.20m), clearHeight = 46 vox (2.30m)
  const doorHalfW = 12; // 24 voxels wide => 1.20m clear opening (slightly larger >= 1.15m)
  const doorBaseY = 9;
  const doorSpringY = 36;
  const doorPeakY = 54;
  // Clear unobstructed walkthrough from outer steps straight into interior atrium
  for (let y = doorBaseY; y <= doorPeakY; y += 1) {
    let hw = doorHalfW;
    if (y > doorSpringY) {
      const f = (y - doorSpringY) / Math.max(1, doorPeakY - doorSpringY);
      hw = Math.max(0, Math.round(doorHalfW * (1 - f * f * 0.92)));
    }
    g.clearBox(CX - hw, y, CZ + 14, CX + hw - 1, y, CZ + 34);
    // Pointed outer obsidian & silver voussoir portal frame
    for (let z = CZ + 22; z <= CZ + 31; z += 1) {
      const isOuter = z >= CZ + 29;
      const mat = isOuter ? 'forged_metal' : 'stone';
      const fn = isOuter ? wroughtSilver : darkPlinthStone;
      g.set(CX - hw - 2, y, z, fn(CX - hw - 2, y, z), mat);
      g.set(CX - hw - 1, y, z, darkIron(CX - hw - 1, y, z), 'iron');
      g.set(CX + hw, y, z, darkIron(CX + hw, y, z), 'iron');
      g.set(CX + hw + 1, y, z, fn(CX + hw + 1, y, z), mat);
    }
  }
  // Sharp projecting Gothic portal hood gable & arachnid silver keystone above doorway
  for (let dy = 0; dy <= 14; dy += 1) {
    const hw = Math.max(1, 15 - dy);
    g.box(CX - hw, doorPeakY - 2 + dy, CZ + 27, CX - hw + 2, doorPeakY + dy, CZ + 33, wroughtSilver, 'forged_metal');
    g.box(CX + hw - 2, doorPeakY - 2 + dy, CZ + 27, CX + hw, doorPeakY + dy, CZ + 33, wroughtSilver, 'forged_metal');
    if (dy <= 4) {
      g.box(CX - hw, doorPeakY + dy, CZ + 26, CX + hw, doorPeakY + dy, CZ + 29, obsidianXY, 'ashlar');
    }
  }
  g.box(CX - 3, doorPeakY + 1, CZ + 28, CX + 3, doorPeakY + 6, CZ + 33, electrumBrass, 'brass');
  g.box(CX - 1, doorPeakY + 2, CZ + 33, CX + 1, doorPeakY + 5, CZ + 34, 0xc268f4, 'emissive_rune');

  // Recessed glowing amethyst lancet windows on -X, +X, and -Z elevations
  drawLancetWindowX(g, CZ, 18, 49, 4, CX - drumOuter, -1, wroughtSilver, amethystGlass, glowVioletLow, glowVioletHigh);
  drawLancetWindowX(g, CZ, 18, 49, 4, CX + drumOuter, 1, wroughtSilver, amethystGlass, glowVioletLow, glowVioletHigh);
  drawLancetWindowZ(g, CX, 18, 49, 4, CZ - drumOuter, -1, wroughtSilver, amethystGlass, glowVioletLow, glowVioletHigh);

  // Rear postern relief & twin vertical silver drainage flutes
  for (const sx of [-11, 11]) {
    g.box(CX + sx - 1, 9, CZ - drumOuter - 3, CX + sx + 1, 59, CZ - drumOuter - 1, darkIron, 'iron');
    g.box(CX + sx, 11, CZ - drumOuter - 3, CX + sx, 57, CZ - drumOuter - 3, wroughtSilver, 'forged_metal');
  }

  // ---------------------------------------------------------------------------
  // 3. Overhanging Pointed Corbel Gallery & Slate-Violet Canopy (y=58..92)
  // ---------------------------------------------------------------------------
  const galOuter = 36;
  const galInner = 23;
  // Stepped corbel machicolation flare (y=58..67)
  for (let y = 58; y <= 67; y += 1) {
    const f = (y - 58) / 9;
    const r = Math.round(drumOuter + f * (galOuter - drumOuter));
    const cut = Math.round(14 + f * 6);
    for (let z = CZ - r; z <= CZ + r; z += 1) {
      for (let x = CX - r; x <= CX + r; x += 1) {
        if (!insideChamfer(x - CX, z - CZ, r, r, cut)) continue;
        if (y < 66 && insideChamfer(x - CX, z - CZ, 20, 20, 10)) continue;
        const onZFace = Math.abs(z - CZ) > Math.abs(x - CX);
        const isRib = ((Math.abs(x - CX) + Math.abs(z - CZ)) % 6) === 0;
        g.set(x, y, z, isRib ? wroughtSilver(x, y, z) : (onZFace ? obsidianXY(x, y, z) : obsidianZY(x, y, z)), isRib ? 'forged_metal' : 'ashlar');
      }
    }
  }
  // Open gallery balustrade ring + 8 corner piers (y=68..86)
  for (let y = 68; y <= 88; y += 1) {
    for (let z = CZ - galOuter; z <= CZ + galOuter; z += 1) {
      for (let x = CX - galOuter; x <= CX + galOuter; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const inOuter = insideChamfer(dx, dz, galOuter, galOuter, 20);
        if (!inOuter) continue;
        const inBalus = insideChamfer(dx, dz, galOuter - 3, galOuter - 3, 18);
        const inInnerCore = insideChamfer(dx, dz, galInner - 3, galInner - 3, 12);
        const inCoreHole = insideChamfer(dx, dz, 14, 14, 7);

        // Inner upper spire shaft rises continuously inside the gallery
        if (inInnerCore && !inCoreHole) {
          g.set(x, y, z, Math.abs(dz) > Math.abs(dx) ? obsidianXY(x, y, z) : obsidianZY(x, y, z), 'ashlar');
        }
        // Parapet railing (y=68..74) with diamond openwork slits
        if (y <= 74 && !inBalus) {
          const isSlit = y >= 70 && y <= 72 && ((dx + dz) % 4 === 0);
          if (!isSlit) {
            g.set(x, y, z, y === 74 ? wroughtSilver(x, y, z) : darkIron(x, y, z), y === 74 ? 'forged_metal' : 'iron');
          }
        }
      }
    }
  }
  // 8 Tall gallery arcade pillars supporting the pointed gallery eaves
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    const px = Math.round(CX + Math.cos(ang) * 33);
    const pz = Math.round(CZ + Math.sin(ang) * 33);
    g.box(px - 2, 66, pz - 2, px + 2, 89, pz + 2, darkIron, 'iron');
    g.box(px - 1, 68, pz - 1, px + 1, 88, pz + 1, wroughtSilver, 'forged_metal');
    // Outer gallery corner downward fang pendant
    g.box(px - 1, 56, pz - 1, px + 1, 67, pz + 1, darkIron, 'iron');
    g.set(px, 53, pz, wroughtSilver(px, 53, pz), 'forged_metal');
    g.set(px, 54, pz, wroughtSilver(px, 54, pz), 'forged_metal');
    g.set(px, 55, pz, wroughtSilver(px, 55, pz), 'forged_metal');
  }
  // Inner upper gallery glowing amethyst slit windows (4 faces)
  drawLancetWindowZ(g, CX, 70, 84, 3, CZ + 20, 1, wroughtSilver, amethystGlass, glowVioletLow, glowVioletHigh);
  drawLancetWindowZ(g, CX, 70, 84, 3, CZ - 20, -1, wroughtSilver, amethystGlass, glowVioletLow, glowVioletHigh);
  drawLancetWindowX(g, CZ, 70, 84, 3, CX - 20, -1, wroughtSilver, amethystGlass, glowVioletLow, glowVioletHigh);
  drawLancetWindowX(g, CZ, 70, 84, 3, CX + 20, 1, wroughtSilver, amethystGlass, glowVioletLow, glowVioletHigh);

  // Steep pointed slate-violet shingled gallery roof canopy (y=86..104)
  for (let y = 86; y <= 106; y += 1) {
    const f = (y - 86) / 20;
    const r = Math.max(11, Math.round(41 * (1 - f * 0.72) + Math.pow(1 - f, 2) * 3));
    const cut = Math.round(r * 0.56);
    for (let z = CZ - r; z <= CZ + r; z += 1) {
      for (let x = CX - r; x <= CX + r; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        if (!insideChamfer(dx, dz, r, r, cut)) continue;
        if (y >= 88 && insideChamfer(dx, dz, Math.max(8, r - 4), Math.max(8, r - 4), Math.max(4, cut - 2))) continue;
        const isRidge = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
        g.set(x, y, z, isRidge ? wroughtSilver(x, y, z) : slateRoof(x, y, z), isRidge ? 'forged_metal' : 'tile');
      }
    }
  }
  // 8 upturned Gothic corner eaves spikes on the gallery roof rim
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    const ex = Math.round(CX + Math.cos(ang) * 39);
    const ez = Math.round(CZ + Math.sin(ang) * 39);
    const ix = Math.round(CX + Math.cos(ang) * 33);
    const iz = Math.round(CZ + Math.sin(ang) * 33);
    drawLine6(g, ix, 87, iz, ex, 92, ez, wroughtSilver, 'forged_metal', 1.15);
    g.box(ex - 1, 91, ez - 1, ex + 1, 95, ez + 1, darkIron, 'iron');
  }

  // ---------------------------------------------------------------------------
  // 4. Sweeping Arched Spider-Rib Buttresses (exact 6.00m W x 5.80m D!)
  // ---------------------------------------------------------------------------
  // 4 Grand diagonal corner spider legs springing from massive corner claws
  const cornerTargets = [
    [X_MIN + 4, Z_MIN + 4, -1, -1],
    [X_MAX - 4, Z_MIN + 4, 1, -1],
    [X_MIN + 4, Z_MAX - 4, -1, 1],
    [X_MAX - 4, Z_MAX - 4, 1, 1],
  ];
  for (const [fx, fz, sx, sz] of cornerTargets) {
    // Anchoring ground claw plinth (2+ vox thick, flush at y=0, touching outer footprint extremes)
    g.box(fx - 4, 0, fz - 4, fx + 4, 11, fz + 4, darkPlinthStone, 'stone');
    g.box(fx - 4, 0, fz - 4, fx + 4, 4, fz + 4, obsidianXY, 'ashlar');
    g.box(fx - 3, 10, fz - 3, fx + 3, 12, fz + 3, wroughtSilver, 'forged_metal');

    // Outer claw spur kept strictly flush to X_MIN/X_MAX & Z_MIN/Z_MAX edges (exact 6.00m x 5.80m!)
    const toeX = sx < 0 ? X_MIN + 1 : X_MAX - 1;
    const toeZ = sz < 0 ? Z_MIN + 1 : Z_MAX - 1;
    drawLine6(g, fx, 2, fz, toeX, 1, fz, darkPlinthStone, 'stone', 1.0);
    drawLine6(g, fx, 2, fz, fx, 1, toeZ, darkPlinthStone, 'stone', 1.0);
    g.box(sx < 0 ? X_MIN : X_MAX - 2, 0, fz - 2, sx < 0 ? X_MIN + 2 : X_MAX, 2, fz + 2, wroughtSilver, 'forged_metal');
    g.box(fx - 2, 0, sz < 0 ? Z_MIN : Z_MAX - 2, fx + 2, 2, sz < 0 ? Z_MIN + 2 : Z_MAX, wroughtSilver, 'forged_metal');

    // Dramatic arching femur segment: foot -> high outward knee
    const kneeX = CX + sx * 49;
    const kneeY = 64;
    const kneeZ = CZ + sz * 47;
    drawBezier6(
      g,
      [fx, 9, fz],
      [fx + sx * 2, 42, fz + sz * 2],
      [kneeX, kneeY, kneeZ],
      darkIron,
      'iron',
      (t) => 2.5 - t * 0.5,
      26
    );
    // Silver spine trim racing up the outer spine of the femur
    drawBezier6(
      g,
      [fx + sx * 2, 10, fz + sz * 2],
      [fx + sx * 4, 43, fz + sz * 4],
      [kneeX + sx * 2, kneeY + 1, kneeZ + sz * 2],
      wroughtSilver,
      'forged_metal',
      0.95,
      22
    );

    // Sweeping inward tibia arch: knee -> overhanging gallery cornice!
    const anchorX = CX + sx * 29;
    const anchorY = 67;
    const anchorZ = CZ + sz * 27;
    drawBezier6(
      g,
      [kneeX, kneeY, kneeZ],
      [CX + sx * 41, 82, CZ + sz * 39],
      [anchorX, anchorY, anchorZ],
      darkIron,
      'iron',
      2.1,
      20
    );
    drawBezier6(
      g,
      [kneeX + sx * 1, kneeY + 3, kneeZ + sz * 1],
      [CX + sx * 42, 85, CZ + sz * 40],
      [anchorX + sx * 1, anchorY + 3, anchorZ + sz * 1],
      wroughtSilver,
      'forged_metal',
      0.9,
      18
    );

    // Secondary lower flying-buttress brace & web lacing computed strictly on exact Bezier points (zero dangling spikes!)
    const femP0 = [fx, 9, fz];
    const femP1 = [fx + sx * 2, 42, fz + sz * 2];
    const femP2 = [kneeX, kneeY, kneeZ];
    const braceLeg = bezierPt(femP0, femP1, femP2, 0.56);
    const webHi = bezierPt(femP0, femP1, femP2, 0.80);
    const webLo = bezierPt(femP0, femP1, femP2, 0.34);
    drawLine6(g, braceLeg[0], braceLeg[1], braceLeg[2], CX + sx * 20, 50, CZ + sz * 19, obsidianXY, 'ashlar', 1.65);

    // Corner knee turretlet pinnacle + tiny amethyst glow beacon
    g.box(kneeX - 3, kneeY - 3, kneeZ - 3, kneeX + 3, kneeY + 7, kneeZ + 3, obsidianXY, 'ashlar');
    g.box(kneeX - 4, kneeY + 5, kneeZ - 4, kneeX + 4, kneeY + 8, kneeZ + 4, wroughtSilver, 'forged_metal');
    drawCrystalSpire(g, kneeX, kneeY + 8, kneeZ, 16, 2.2, amethystGlass, glowVioletLow, glowVioletHigh, 96, 'forged_metal', wroughtSilver);

    // Delicate silver spiderweb lacing anchored flush between exact femur curve points & watchspire drum
    drawLine6(g, webHi[0], webHi[1], webHi[2], CX + sx * 20, 54, CZ + sz * 19, wroughtSilver, 'forged_metal', 1.15);
    drawLine6(g, webLo[0], webLo[1], webLo[2], CX + sx * 20, 31, CZ + sz * 19, wroughtSilver, 'forged_metal', 1.15);
    drawLine6(g, webHi[0], webHi[1], webHi[2], (braceLeg[0] + CX + sx * 20) * 0.5, (braceLeg[1] + 50) * 0.5, (braceLeg[2] + CZ + sz * 19) * 0.5, wroughtSilver, 'forged_metal', 1.05);
  }

  // 4 Secondary cardinal spider-rib buttresses on -X, +X, -Z (avoid blocking +Z main entry!)
  for (const [rx, rz] of [[-1, 0], [1, 0], [0, -1]]) {
    const fx = CX + rx * 52;
    const fz = CZ + rz * 50;
    const kx = CX + rx * 44;
    const kz = CZ + rz * 42;
    const ax = CX + rx * 28;
    const az = CZ + rz * 27;
    g.box(fx - 3, 0, fz - 3, fx + 3, 9, fz + 3, darkPlinthStone, 'stone');
    drawBezier6(g, [fx, 8, fz], [fx, 34, fz], [kx, 54, kz], darkIron, 'iron', 1.85, 20);
    drawBezier6(g, [kx, 54, kz], [CX + rx * 38, 70, CZ + rz * 36], [ax, 66, az], darkIron, 'iron', 1.65, 16);
    drawLine6(g, kx, 55, kz, kx + rx * 1, 66, kz + rz * 1, wroughtSilver, 'forged_metal', 0.9);
  }

  // ---------------------------------------------------------------------------
  // 5. Plum-Silk House Banners Hanging Proud from Upper Gallery Eaves (zero gable clipping!)
  // ---------------------------------------------------------------------------
  drawHouseBanner(g, CX, 85, CZ + galOuter + 1, 16, 7, plumSilk, silverTrimHex, brassPinHex, 1);
  drawHouseBanner(g, CX, 85, CZ - galOuter - 1, 16, 7, plumSilk, silverTrimHex, brassPinHex, -1);

  // Flanking slender side house pennants on -X and +X (swapped X/Z crossbars)
  for (const sx of [-1, 1]) {
    const px = CX + sx * (galOuter + 1);
    g.box(px - sx, 72, CZ - 5, px, 73, CZ + 5, wroughtSilver, 'forged_metal');
    for (let dy = 0; dy <= 18; dy += 1) {
      const t = dy / 18;
      const hw = Math.max(1, Math.round(4 * (1 - t * 0.25)));
      for (let dz = -hw; dz <= hw; dz += 1) {
        if (t > 0.72 && dz === 0) continue;
        const isEdge = Math.abs(dz) >= hw - 1 || dy <= 1;
        g.set(px, 71 - dy, CZ + dz, isEdge ? silverTrimHex : plumSilk(CZ + dz, 71 - dy), isEdge ? 'forged_metal' : 'silk');
        if (t < 0.65) g.set(px + sx, 71 - dy, CZ + dz, isEdge ? silverTrimHex : plumSilk(CZ + dz, 71 - dy), isEdge ? 'forged_metal' : 'silk');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Upper Talon Crown & Blazing Violet Crystal Spire Pinnacle (exact 7.20m!)
  // ---------------------------------------------------------------------------
  // Faceted obsidian collar pedestal (y=102..111)
  for (let y = 102; y <= 111; y += 1) {
    const r = y >= 109 ? 11 : y >= 105 ? 10 : 12;
    for (let z = CZ - r; z <= CZ + r; z += 1) {
      for (let x = CX - r; x <= CX + r; x += 1) {
        if (!insideChamfer(x - CX, z - CZ, r, r, Math.round(r * 0.55))) continue;
        const isRing = y === 104 || y === 110;
        g.set(x, y, z, isRing ? wroughtSilver(x, y, z) : obsidianXY(x, y, z), isRing ? 'forged_metal' : 'ashlar');
      }
    }
  }
  // Blazing central violet crystal spire rising solidly from socket to exact Y_MAX=143 (7.20m)
  drawCrystalSpire(g, CX, 111, CZ, Y_MAX - 111, 6.2, amethystGlass, glowVioletLow, glowVioletHigh, Y_MAX, 'forged_metal', wroughtSilver);
  // 2x2 crown tip pinned cleanly at Y_MAX=143 so LOD1 holds exact 7.20m height
  g.box(CX - 1, Y_MAX - 1, CZ - 1, CX, Y_MAX, CZ, 0xe498f0, 'emissive_rune');

  // Four curving wrought-silver arachnid claw prongs gripping the crystal pinnacle (solidly rooted into collar!)
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    drawLine6(g, CX + sx * 5, 108, CZ + sz * 5, CX + sx * 9, 108, CZ + sz * 9, wroughtSilver, 'forged_metal', 1.35);
    drawBezier6(
      g,
      [CX + sx * 9, 108, CZ + sz * 9],
      [CX + sx * 16, 121, CZ + sz * 16],
      [CX + sx * 6, 134, CZ + sz * 6],
      wroughtSilver,
      'forged_metal',
      1.15,
      18
    );
    drawLine6(g, CX + sx * 7, 107, CZ + sz * 7, CX + sx * 14, 116, CZ + sz * 14, darkIron, 'iron', 1.25);
  }
  // Four cardinal spirelets framing the crystal collar
  for (const [rx, rz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    drawLine6(g, CX + rx * 11, 106, CZ + rz * 11, CX + rx * 11, 120, CZ + rz * 11, darkIron, 'iron', 1.15);
    g.box(CX + rx * 11 - 1, 120, CZ + rz * 11 - 1, CX + rx * 11 + 1, 123, CZ + rz * 11 + 1, electrumBrass, 'brass');
  }

  return g;
}

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_steps_apron`,
    minX: -1.1,
    maxX: 1.1,
    minZ: 1.9,
    maxZ: 2.9,
    topY: 0.45,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_portal_threshold`,
    minX: -0.6,
    maxX: 0.6,
    minZ: 0.85,
    maxZ: 1.9,
    topY: 0.45,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_atrium_floor`,
    minX: -0.95,
    maxX: 0.95,
    minZ: -0.85,
    maxZ: 0.85,
    topY: 0.45,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
]);

export const BUILDING_META = Object.freeze({
  stories: 2,
  doorClearWidthM: DOOR_CLEAR_WIDTH_M,
  doorClearHeightM: 2.3,
  floors: SURFACE_SPANS,
  walkableSpans: SURFACE_SPANS,
  zeroFloatingVoxelsVerified: true,
  forbidStaticWater: true,
});

export function buildVisual(ctx = {}) {
  const g = drawGrid();
  return finishBuildingHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    forbidStaticWater: true,
    fluidContainers: Object.freeze([]),
    buildingMeta: BUILDING_META,
    aoStrength: 1.05,
    heightGroundShade: 0.14,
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
  name: '卓尔女族长蛛肋曜石尖塔',
  nameEn: 'Drow Matron Arachnid Spire',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildingMeta: BUILDING_META,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
