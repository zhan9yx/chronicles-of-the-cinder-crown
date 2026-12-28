/**
 * @file src/content/packs/buildings_civic/underdark_delver_outposts_and_halls/und_copperanvil_deepmine_guild_hall.js
 * Copperanvil Deep-Mine Guild Hall (`underdark_mycelium_cavern`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (exact 7.00m W x 6.60m H x 5.80m D -> X=[4..143], Y=[0..131], Z=[4..119]):
 * - Heavy stepped dark-basalt and riveted-bronze subterranean delver's hall on chamfered stone terrace
 * - Twin monumental battered buttress piers crowned with sculpted bronze-and-iron anvil caps
 * - Geometric chamfered bronze entry portal (unobstructed 1.60m W x 2.20m H) opening into a
 *   dry vaulted guild chamber with amber cavern hearth, blueprint drafting table, and ore crates
 * - Overhead cantilevered forged-iron and bronze ore-rail crane bracket (+X) with spoked pulley
 *   and taut vertical hoist chain down to a grounded riveted ore-bucket cradle beside steel ore rails
 * - Glowing amber cavern hearth windows (emissive_rune behind mullioned amber glass) on all elevations
 * - Multi-tiered copper-slate pitched roof with exposed timber rafters, clerestory lantern monitor,
 *   and tall battered basalt smelter flue reaching exact 6.60m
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
  clamp,
  drawBeam6,
  drawBracketLantern,
  drawCornerQuoins,
  drawWindowX,
  drawWindowZ,
  fillBox,
  fillCylinder,
  finishOutpostHandle,
  hash2,
  pinFootprintBounds,
} from './underdark_delver_helpers.js';

export const entryId = 'und_copperanvil_deepmine_guild_hall';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'underdark_mycelium_cavern';
export const CANONICAL_SUB_BIOME_ID = 'underdark_mycelium_cavern';
export const ATLAS_BELT_ID = 'deepwell_mycelium';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed (x = 58..89)
export const DOOR_CLEAR_HEIGHT_M = 2.2; // 44 vox unobstructed (y = 9..52)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'endgrain',
  'brass',
  'iron',
  'forged_metal',
  'fabric',
  'glass',
  'soil',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

// Exact LOD0/LOD1 even-odd bounds:
// X: [4..143] (140 = 7.00m), Y: [0..131] (132 = 6.60m), Z: [4..119] (116 = 5.80m)
const DIM_X = 148;
const DIM_Y = 136;
const DIM_Z = 124;
const X_MIN = 4;
const X_MAX = 143;
const Z_MIN = 4;
const Z_MAX = 119;
const Y_MAX = 131;
const CX = 74;
const CZ = 62;

/**
 * Sculpt a proud dwarven anvil cap atop a stepped buttress pier.
 */
function drawAnvilCap(g, ax, baseY, az, dirZ, bronzeFn, forgedFn, ironFn, glowFn) {
  // Flanged riveted mounting plate
  fillBox(g, ax - 7, baseY, az - 7, ax + 7, baseY + 2, az + 7, bronzeFn, 'brass');
  fillBox(g, ax - 6, baseY + 3, az - 6, ax + 6, baseY + 5, az + 6, ironFn, 'iron');
  // Recessed amber rune band around anvil waist
  fillBox(g, ax - 4, baseY + 6, az - 4, ax + 4, baseY + 8, az + 4, forgedFn, 'forged_metal');
  fillBox(g, ax - 4, baseY + 7, az + dirZ * 4, ax + 4, baseY + 7, az + dirZ * 4, glowFn, 'emissive_rune');
  fillBox(g, ax - 4, baseY + 6, az - 4, ax + 4, baseY + 6, az + 4, bronzeFn, 'brass');
  // Broad heavy anvil working table
  fillBox(g, ax - 6, baseY + 9, az - 6, ax + 6, baseY + 12, az + 6, forgedFn, 'forged_metal');
  fillBox(g, ax - 5, baseY + 13, az - 7, ax + 5, baseY + 15, az + 7, bronzeFn, 'brass');
  // Iconic outward-pointing anvil horn (+Z / front) and squared heel (-Z / back)
  fillBox(g, ax - 4, baseY + 10, az + dirZ * 6, ax + 4, baseY + 14, az + dirZ * 9, forgedFn, 'forged_metal');
  fillBox(g, ax - 3, baseY + 11, az + dirZ * 10, ax + 3, baseY + 13, az + dirZ * 11, bronzeFn, 'brass');
  fillBox(g, ax - 2, baseY + 11, az + dirZ * 12, ax + 2, baseY + 12, az + dirZ * 13, forgedFn, 'forged_metal');
  fillBox(g, ax - 4, baseY + 10, az - dirZ * 8, ax + 4, baseY + 14, az - dirZ * 6, forgedFn, 'forged_metal');
  // Top burnished face lip
  fillBox(g, ax - 5, baseY + 15, az - 6, ax + 5, baseY + 15, az + 6, forgedFn, 'forged_metal');
}

/**
 * Draw a dwarven vertical banner (crimson/ochre cloth with bronze trim & chevron).
 */
function drawGuildBanner(g, bx, topY, wallZ, dir, halfW, height, fabricFn, bronzeFn, ironFn) {
  const bz = wallZ + dir * 2;
  fillBox(g, bx - halfW - 1, topY, wallZ, bx + halfW + 1, topY + 1, bz, ironFn, 'iron');
  fillBox(g, bx - halfW - 2, topY, bz, bx - halfW - 1, topY + 1, bz, bronzeFn, 'brass');
  fillBox(g, bx + halfW + 1, topY, bz, bx + halfW + 2, topY + 1, bz, bronzeFn, 'brass');
  for (let dy = 0; dy < height; dy += 1) {
    const y = topY - 1 - dy;
    const notch = dy >= height - 4 ? Math.max(0, dy - (height - 5)) : 0;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      if (Math.abs(dx) < notch) continue;
      const isBorder = Math.abs(dx) === halfW || dy === 0 || dy === height - 1;
      const isGlyph = (Math.abs(dx) <= 1 && dy >= 5 && dy <= 11) || (dy === 7 && Math.abs(dx) <= 3);
      g.set(
        bx + dx,
        y,
        bz,
        isBorder || isGlyph ? bronzeFn(bx + dx, y, bz) : fabricFn(bx + dx, y, bz),
        isBorder || isGlyph ? 'brass' : 'fabric'
      );
    }
  }
}

/**
 * Build a riveted dry wooden ore-crate on stone ground.
 */
function drawOreCrate(g, x0, yBase, z0, w, h, d, timberFn, endgrainFn, ironFn, stoneFn) {
  fillBox(g, x0, yBase, z0, x0 + w - 1, yBase + h - 1, z0 + d - 1, timberFn, 'timber');
  fillBox(g, x0, yBase, z0, x0 + w - 1, yBase + 1, z0 + d - 1, ironFn, 'iron');
  fillBox(g, x0, yBase + h - 2, z0, x0 + w - 1, yBase + h - 1, z0 + d - 1, ironFn, 'iron');
  for (const [ox, oz] of [[0, 0], [w - 1, 0], [0, d - 1], [w - 1, d - 1]]) {
    fillBox(g, x0 + ox, yBase, z0 + oz, x0 + ox, yBase + h - 1, z0 + oz, endgrainFn, 'endgrain');
  }
  // Small angular dark basalt/ore chunks piled inside rim
  fillBox(g, x0 + 2, yBase + h, z0 + 2, x0 + w - 3, yBase + h, z0 + d - 3, stoneFn, 'stone');
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal Dwarven Basalt & Riveted-Bronze painters
  const basaltXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x353b46,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x1a1e24,
    variation: 0.06,
    seed: 2101,
  });
  const basaltXY = (x, y, z) => {
    const blk = dressedBlockColor(x, y, z, {
      baseHex: 0x2f3540,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x171a20,
      variation: 0.06,
      seed: 2111,
    });
    return y < 16 ? lerpColorHex(blk, 0x24282f, clamp((16 - y) / 16, 0, 0.35)) : blk;
  };
  const basaltZY = (x, y, z) => {
    const blk = dressedBlockColor(x, y, z, {
      baseHex: 0x2b303a,
      plane: 'zy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x15181e,
      variation: 0.06,
      seed: 2119,
    });
    return y < 16 ? lerpColorHex(blk, 0x20242b, clamp((16 - y) / 16, 0, 0.35)) : blk;
  };
  const ashlarTrim = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x565e6b,
    plane: 'xy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x252a32,
    variation: 0.05,
    seed: 2129,
  });
  const cavernSoil = (x, y, z) => {
    const h = hash2(x >> 2, z >> 2, 2137);
    return lerpColorHex(0x282423, 0x453d38, h);
  };
  const bronzeRoof = (x, y, z) => {
    const course = Math.floor((y + z) / 4);
    const col = Math.floor(x / 6);
    const h = hash2(col, course, 2141);
    const base = h < 0.35 ? 0x6f3924 : h < 0.72 ? 0x8f492c : 0x533128;
    return shadeColorHex(base, course % 2 === 0 ? 0.92 : 1.06);
  };
  const bronzeFn = (x, y, z) => {
    const band = Math.floor(y / 6) % 2 === 0 ? 0.0 : 0.2;
    const sheen = Math.floor((Math.sin((x + z) * 0.14) * 0.5 + 0.5) * 3) / 3;
    return lerpColorHex(0x9a6522, 0xe2b454, clamp(sheen * 0.65 + band, 0, 1));
  };
  const forgedFn = paint('metal', 0x464d59, { variance: 0.04 });
  const ironFn = paint('metal', 0x21252c, { variance: 0.04 });
  const timberXY = paint('timber', 0x5c3a22, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.06 });
  const timberXZ = paint('timber', 0x52331f, { plane: 'xz', plankW: 4, plankLen: 16, variance: 0.06 });
  const endgrainFn = (x, y, z) => lerpColorHex(0x7c5432, 0xaa7b4c, hash2(x >> 1, y >> 1, 2153));
  const bannerRed = paint('silk', 0x8e2420, { plane: 'xy', variance: 0.05 });
  const blueprintFn = paint('silk', 0x3b6088, { plane: 'xz', variance: 0.04 });
  const amberGlass = (x, y) => lerpColorHex(0xcf8e38, 0xecc870, 0.45 + 0.3 * Math.sin(y * 0.3 + x * 0.22));
  const amberGlow = (x, y, z) => {
    const w = Math.sin(x * 0.3 + y * 0.38 + z * 0.26) * 0.5 + 0.5;
    return w > 0.68 ? 0xeeb848 : w > 0.32 ? 0xdc7c1f : 0x9e3e12;
  };
  const hallFloorXZ = (x, y, z) => {
    const tx = Math.floor(x / 8);
    const tz = Math.floor(z / 8);
    return (tx + tz) % 2 === 0 ? 0x414854 : 0x30353f;
  };

  // ---------------------------------------------------------------------------
  // 1. Chamfered Cavern Basalt Terrace & Soil Curb (y = 0..1)
  // ---------------------------------------------------------------------------
  for (let z = Z_MIN; z <= Z_MAX; z += 1) {
    for (let x = X_MIN; x <= X_MAX; x += 1) {
      const ex = Math.min(x - X_MIN, X_MAX - x);
      const ez = Math.min(z - Z_MIN, Z_MAX - z);
      if (ex < 12 && ez < 12 && ex + ez < 12) continue;
      const isEdge = ex < 4 || ez < 4;
      g.set(x, 0, z, isEdge ? cavernSoil(x, 0, z) : basaltXZ(x, 0, z), isEdge ? 'soil' : 'stone');
      g.set(x, 1, z, isEdge ? cavernSoil(x, 1, z) : basaltXZ(x, 1, z), isEdge ? 'soil' : 'stone');
    }
  }
  pinFootprintBounds(g, X_MIN, X_MAX, Z_MIN, Z_MAX, CX, CZ, basaltXZ, 'stone');

  // Right-flank embedded steel ore-rail track under crane drop zone (x = 116..140, z = 54..112)
  for (let z = 34; z <= 112; z += 6) {
    fillBox(g, 118, 2, z, 136, 2, z + 2, timberXZ, 'timber');
  }
  fillBox(g, 121, 2, 32, 122, 3, 113, forgedFn, 'forged_metal');
  fillBox(g, 132, 2, 32, 133, 3, 113, forgedFn, 'forged_metal');
  // Steel rail bumper stop block
  fillBox(g, 119, 3, 111, 135, 7, 113, ironFn, 'iron');
  fillBox(g, 119, 8, 111, 135, 8, 113, bronzeFn, 'brass');

  // ---------------------------------------------------------------------------
  // 2. Heavy Battered Plinth Base & Stepped Ceremonial Entry (y = 2..8)
  // ---------------------------------------------------------------------------
  const wx0 = 22;
  const wx1 = 112;
  const wz0 = 18;
  const wz1 = 88;
  const floorY = 8;

  fillBox(g, wx0 - 4, 2, wz0 - 4, wx1 + 4, floorY, wz1 + 4, ashlarTrim, 'ashlar');
  fillBox(g, wx0 - 4, floorY, wz0 - 4, wx1 + 4, floorY, wz1 + 4, basaltXZ, 'ashlar');
  // Recessed rear bulkhead loading apron
  fillBox(g, CX - 18, 2, wz0 - 10, CX + 18, floorY - 2, wz0 - 4, basaltXZ, 'ashlar');
  fillBox(g, CX - 18, 2, wz0 - 10, CX + 18, floorY - 2, wz0 - 9, bronzeFn, 'brass');

  // Ceremonial stepped front approach (+Z, unobstructed across x = 56..91)
  for (let s = 0; s < 3; s += 1) {
    const sy = 2 + s * 2;
    const szMax = wz1 + 18 - s * 4;
    fillBox(g, CX - 22, 2, wz1 + 4, CX + 22, sy, szMax, basaltXZ, 'ashlar');
    fillBox(g, CX - 22, sy, szMax - 1, CX + 22, sy, szMax, bronzeFn, 'brass');
  }
  // Low bronze-capped cheek pedestals flanking stairs (clear of portal x=58..89)
  for (const sx of [CX - 25, CX + 21]) {
    fillBox(g, sx, 2, wz1 + 14, sx + 4, 14, wz1 + 21, basaltXY, 'ashlar');
    fillBox(g, sx - 1, 15, wz1 + 13, sx + 5, 16, wz1 + 22, bronzeFn, 'brass');
    // Compact glowing amber bollard cap
    fillBox(g, sx + 1, 17, wz1 + 16, sx + 3, 21, wz1 + 18, amberGlow, 'emissive_rune');
    fillBox(g, sx, 22, wz1 + 15, sx + 4, 23, wz1 + 19, ironFn, 'iron');
    fillBox(g, sx + 1, 24, wz1 + 16, sx + 3, 24, wz1 + 18, bronzeFn, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 3. Main Guild Hall Masonry Shell & Corner Quoins (y = 9..74)
  // ---------------------------------------------------------------------------
  const wallTopY = 74;
  // Front/Rear XY walls (4 vox thick)
  fillBox(g, wx0, floorY + 1, wz0, wx1, wallTopY, wz0 + 3, basaltXY, 'ashlar');
  fillBox(g, wx0, floorY + 1, wz1 - 3, wx1, wallTopY, wz1, basaltXY, 'ashlar');
  // Left/Right ZY walls (4 vox thick)
  fillBox(g, wx0, floorY + 1, wz0, wx0 + 3, wallTopY, wz1, basaltZY, 'ashlar');
  fillBox(g, wx1 - 3, floorY + 1, wz0, wx1, wallTopY, wz1, basaltZY, 'ashlar');

  // Interior hall tiled stone floor
  fillBox(g, wx0 + 4, floorY, wz0 + 4, wx1 - 4, floorY, wz1 - 4, hallFloorXZ, 'ashlar');

  // Riveted bronze belt courses / stringcourses
  fillBox(g, wx0 - 1, 38, wz0 - 1, wx1 + 1, 40, wz1 + 1, bronzeFn, 'brass');
  g.clearBox(wx0 + 4, 38, wz0 + 4, wx1 - 4, 40, wz1 - 4);
  fillBox(g, wx0 - 2, wallTopY - 3, wz0 - 2, wx1 + 2, wallTopY, wz1 + 2, bronzeFn, 'brass');
  g.clearBox(wx0 + 4, wallTopY - 3, wz0 + 4, wx1 - 4, wallTopY, wz1 - 4);
  // Dark forged iron rivet studs along front/rear stringcourses
  for (let x = wx0 + 6; x <= wx1 - 6; x += 8) {
    fillBox(g, x, 39, wz1 + 1, x + 1, 39, wz1 + 2, ironFn, 'iron');
    fillBox(g, x, 39, wz0 - 2, x + 1, 39, wz0 - 1, ironFn, 'iron');
  }

  // Alternating corner quoins
  drawCornerQuoins(g, wx0 - 1, wz0 - 1, 1, 1, floorY + 1, wallTopY - 4, ashlarTrim, 'ashlar');
  drawCornerQuoins(g, wx1 + 1, wz0 - 1, -1, 1, floorY + 1, wallTopY - 4, ashlarTrim, 'ashlar');
  drawCornerQuoins(g, wx0 - 1, wz1 + 1, 1, -1, floorY + 1, wallTopY - 4, ashlarTrim, 'ashlar');
  drawCornerQuoins(g, wx1 + 1, wz1 + 1, -1, -1, floorY + 1, wallTopY - 4, ashlarTrim, 'ashlar');

  // Side (-X) and Rear (-Z) buttress pilasters for 360-degree relief
  for (const bz of [34, 54, 72]) {
    fillBox(g, wx0 - 5, floorY + 1, bz - 3, wx0 - 1, 36, bz + 3, ashlarTrim, 'ashlar');
    fillBox(g, wx0 - 4, 37, bz - 3, wx0 - 1, 60, bz + 3, basaltZY, 'ashlar');
    fillBox(g, wx0 - 5, 58, bz - 4, wx0 - 1, 61, bz + 4, bronzeFn, 'brass');
    fillBox(g, wx0 - 3, 62, bz - 2, wx0 - 1, 70, bz + 2, ironFn, 'iron');
  }
  for (const bx of [36, 98]) {
    fillBox(g, bx - 4, floorY + 1, wz0 - 5, bx + 4, 42, wz0 - 1, ashlarTrim, 'ashlar');
    fillBox(g, bx - 3, 43, wz0 - 4, bx + 3, 68, wz0 - 1, basaltXY, 'ashlar');
    fillBox(g, bx - 5, 65, wz0 - 5, bx + 5, 68, wz0 - 1, bronzeFn, 'brass');
  }
  // Rear armored iron service door (recessed relief + twin glowing amber sconces!)
  fillBox(g, CX - 10, floorY + 1, wz0 - 3, CX + 10, 38, wz0 - 1, bronzeFn, 'brass');
  fillBox(g, CX - 8, floorY + 1, wz0 - 2, CX + 8, 36, wz0, ironFn, 'iron');
  fillBox(g, CX - 1, floorY + 1, wz0 - 3, CX + 1, 36, wz0 - 2, bronzeFn, 'brass');
  fillBox(g, CX - 7, 22, wz0 - 3, CX + 7, 23, wz0 - 2, bronzeFn, 'brass');
  for (const sx of [CX - 14, CX + 12]) {
    fillBox(g, sx, 26, wz0 - 4, sx + 2, 28, wz0, ironFn, 'iron');
    fillBox(g, sx, 29, wz0 - 3, sx + 2, 33, wz0 - 1, amberGlow, 'emissive_rune');
    fillBox(g, sx - 1, 34, wz0 - 4, sx + 3, 35, wz0, bronzeFn, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 4. Twin Monumental Anvil-Capped Buttress Piers (+Z)
  // ---------------------------------------------------------------------------
  // Framed cleanly OUTSIDE portal opening x = 58..89!
  const leftPierX = 43;
  const rightPierX = 104;
  for (const px of [leftPierX, rightPierX]) {
    // Tier 1 battered basalt foot
    fillBox(g, px - 10, 2, wz1 - 1, px + 10, 34, wz1 + 14, basaltXY, 'ashlar');
    fillBox(g, px - 11, 14, wz1, px + 11, 16, wz1 + 15, bronzeFn, 'brass');
    // Tier 2 narrower dressed shaft with iron gussets
    fillBox(g, px - 8, 35, wz1 - 1, px + 8, 62, wz1 + 11, ashlarTrim, 'ashlar');
    fillBox(g, px - 9, 46, wz1, px + 9, 48, wz1 + 12, ironFn, 'iron');
    fillBox(g, px - 9, 60, wz1 - 1, px + 9, 63, wz1 + 12, bronzeFn, 'brass');
    // Narrow amber rune slit on front face of each pier
    fillBox(g, px - 1, 20, wz1 + 13, px + 1, 31, wz1 + 14, amberGlow, 'emissive_rune');
    fillBox(g, px - 2, 20, wz1 + 12, px + 2, 31, wz1 + 12, ironFn, 'iron');
    fillBox(g, px - 1, 50, wz1 + 10, px + 1, 58, wz1 + 11, amberGlow, 'emissive_rune');
    // Tier 3 pier neck & massive bronze-and-forged-iron Anvil Cap shifted forward clear of bargeboard
    fillBox(g, px - 7, 64, wz1 - 1, px + 7, 74, wz1 + 11, basaltXY, 'ashlar');
    drawAnvilCap(g, px, 75, wz1 + 8, 1, bronzeFn, forgedFn, ironFn, amberGlow);
    // Flanking hanging dwarven crimson guild banners on front faces
    drawGuildBanner(g, px, 45, wz1 + 11, 1, 3, 14, bannerRed, bronzeFn, ironFn);
  }

  // ---------------------------------------------------------------------------
  // 5. Geometric Bronze Entry Portal (1.60m W x 2.20m H) & Open Interior
  // ---------------------------------------------------------------------------
  const doorX0 = 58;
  const doorX1 = 89; // 32 vox = 1.60m!
  const doorY0 = floorY + 1; // 9
  const doorY1 = 52; // 44 vox = 2.20m!
  // Stepped geometric chamfered bronze portal frame (drawn around x = 58..89)
  fillBox(g, doorX0 - 4, doorY0, wz1 - 4, doorX1 + 4, doorY1 + 10, wz1 + 4, bronzeFn, 'brass');
  fillBox(g, doorX0 - 3, doorY0, wz1 - 3, doorX1 + 3, doorY1 + 8, wz1 + 5, forgedFn, 'forged_metal');
  // Keystone dwarven chevron pediment above lintel (strictly above y = 53)
  fillBox(g, CX - 14, doorY1 + 1, wz1 + 3, CX + 14, doorY1 + 5, wz1 + 6, ashlarTrim, 'ashlar');
  fillBox(g, CX - 10, doorY1 + 6, wz1 + 4, CX + 10, doorY1 + 9, wz1 + 7, bronzeFn, 'brass');
  fillBox(g, CX - 6, doorY1 + 10, wz1 + 4, CX + 6, doorY1 + 12, wz1 + 7, forgedFn, 'forged_metal');
  fillBox(g, CX - 3, doorY1 + 4, wz1 + 6, CX + 3, doorY1 + 7, wz1 + 7, amberGlow, 'emissive_rune');
  // Heavy riveted timber open double-door leaves pinned flat back inside jambs
  fillBox(g, doorX0 - 2, doorY0, wz1 - 10, doorX0 - 1, doorY1, wz1 - 2, timberXY, 'timber');
  fillBox(g, doorX1 + 1, doorY0, wz1 - 10, doorX1 + 2, doorY1, wz1 - 2, timberXY, 'timber');
  // Carve guaranteed unobstructed geometric portal opening (1.60m x 2.20m)
  g.clearBox(doorX0, doorY0, wz1 - 8, doorX1, doorY1, wz1 + 10);
  // Subtle chamfered corner gussets ONLY above doorY1 - 4? Keep full rectangle 58..89 x 9..52 clear!

  // Flanking bronze wall bracket lanterns on pier fronts (clear of portal x=58..89!)
  drawBracketLantern(g, leftPierX + 8, 32, wz1 + 14, 0, 1, ironFn, 'iron', bronzeFn, amberGlow);
  drawBracketLantern(g, rightPierX - 8, 32, wz1 + 14, 0, 1, ironFn, 'iron', bronzeFn, amberGlow);

  // Cozy grounded guild interior furnishings (strictly clear of portal z > 58)
  // Rear glowing amber cavern hearth fireplace + chimney breast
  fillBox(g, CX - 14, floorY + 1, wz0 + 4, CX + 14, 44, wz0 + 13, basaltXY, 'ashlar');
  fillBox(g, CX - 12, floorY + 1, wz0 + 13, CX + 12, 26, wz0 + 15, bronzeFn, 'brass');
  g.clearBox(CX - 9, floorY + 1, wz0 + 6, CX + 9, 24, wz0 + 15);
  fillBox(g, CX - 7, floorY + 1, wz0 + 6, CX + 7, 16, wz0 + 10, amberGlow, 'emissive_rune');
  fillBox(g, CX - 10, 26, wz0 + 14, CX + 10, 28, wz0 + 16, forgedFn, 'forged_metal');
  // Timber drafting table & blueprint roll in mid-hall
  fillBox(g, CX - 18, floorY + 1, 46, CX - 15, floorY + 10, 49, endgrainFn, 'endgrain');
  fillBox(g, CX + 15, floorY + 1, 46, CX + 18, floorY + 10, 49, endgrainFn, 'endgrain');
  fillBox(g, CX - 20, floorY + 11, 44, CX + 20, floorY + 12, 54, timberXZ, 'timber');
  fillBox(g, CX - 12, floorY + 13, 46, CX + 12, floorY + 13, 52, blueprintFn, 'fabric');
  // Stacked dry ore crates inside west wall
  drawOreCrate(g, wx0 + 6, floorY + 1, 36, 12, 10, 12, timberXY, endgrainFn, ironFn, basaltXZ);
  drawOreCrate(g, wx0 + 6, floorY + 1, 50, 10, 9, 10, timberXY, endgrainFn, ironFn, basaltXZ);

  // ---------------------------------------------------------------------------
  // 6. Glowing Amber Cavern Hearth Windows (All Elevations)
  // ---------------------------------------------------------------------------
  const winOpts = {
    frameFn: ironFn,
    sillFn: ashlarTrim,
    glassFn: amberGlass,
    glowFn: amberGlow,
    sillMat: 'ashlar',
    frameMat: 'iron',
    arched: true,
    depth: 3,
    trimCol: bronzeFn,
    trimMat: 'brass',
  };
  // West (-X) bays
  drawWindowX(g, 26, 39, 18, 34, wx0, -1, winOpts);
  drawWindowX(g, 46, 59, 18, 34, wx0, -1, winOpts);
  drawWindowX(g, 66, 79, 18, 34, wx0, -1, winOpts);
  drawWindowX(g, 36, 50, 46, 62, wx0, -1, winOpts);
  drawWindowX(g, 60, 74, 46, 62, wx0, -1, winOpts);
  // East (+X) bays (lower windows below crane deck)
  drawWindowX(g, 28, 42, 18, 34, wx1, 1, winOpts);
  drawWindowX(g, 52, 66, 18, 34, wx1, 1, winOpts);
  drawWindowX(g, 30, 44, 46, 62, wx1, 1, winOpts);
  // Rear (-Z) clerestory windows flanking service door & buttresses
  drawWindowZ(g, 32, 46, 46, 62, wz0, -1, winOpts);
  drawWindowZ(g, 88, 102, 46, 62, wz0, -1, winOpts);
  // Front (+Z) upper arched guild window above portal
  drawWindowZ(g, CX - 9, CX + 9, 59, 71, wz1, 1, { ...winOpts, arched: false });

  // ---------------------------------------------------------------------------
  // 7. Heavy Overhead Ore-Rail Crane Bracket (+X flank, 100% 6-connected)
  // ---------------------------------------------------------------------------
  // Rooted solidly into East wall & stone plinth, extending out to x = 136 above ore rails
  fillBox(g, wx1, 56, 66, wx1 + 4, 72, 74, forgedFn, 'forged_metal');
  fillBox(g, wx1, 48, 66, wx1 + 4, 55, 74, bronzeFn, 'brass');
  // Cantilevered horizontal I-beam jib arm (x = 112..136, y = 66..71, z = 68..72)
  fillBox(g, wx1, 66, 68, 136, 70, 72, forgedFn, 'forged_metal');
  fillBox(g, wx1, 71, 67, 136, 72, 73, bronzeFn, 'brass');
  fillBox(g, wx1, 64, 67, 135, 65, 73, ironFn, 'iron');
  // Heavy diagonal underside knee strut (strictly 6-connected into wall bracket y=46..50)
  drawBeam6(g, wx1 + 1, 46, 69, 130, 64, 69, forgedFn, 'forged_metal', 2, 2, 2);
  // Upper tension tieback rod bolted to roof cornice plate
  drawBeam6(g, wx1 - 1, 74, 69, 131, 71, 69, bronzeFn, 'brass', 1, 1, 2);
  // End brass pulley sheave wheel at x = 128, y = 60..67
  const pyCenter = 61;
  fillCylinder(g, 128, 70, 58, 64, 1.8, ironFn, 'iron');
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= 2.2 && dist <= 4.3) {
        fillBox(g, 128 + dx, pyCenter + dy, 69, 128 + dx, pyCenter + dy, 71, bronzeFn, 'brass');
      }
    }
  }
  fillBox(g, 127, pyCenter - 1, 68, 129, pyCenter + 1, 72, ironFn, 'iron');
  // Taut 2x2 vertical iron hoist chain descending straight to grounded ore bucket (y = 2..59)
  fillBox(g, 126, 20, 69, 127, 58, 70, ironFn, 'iron');
  // Grounded timber loading pallet & riveted ore bucket seated squarely on ore rails (y = 2..19)
  fillBox(g, 120, 2, 63, 134, 4, 77, timberXZ, 'timber');
  fillBox(g, 122, 5, 65, 132, 17, 75, forgedFn, 'forged_metal');
  fillBox(g, 121, 15, 64, 133, 17, 76, bronzeFn, 'brass');
  fillBox(g, 121, 6, 64, 133, 7, 76, ironFn, 'iron');
  // Dry heaped ore chunks inside bucket + iron bail handle attaching cleanly to chain
  fillBox(g, 123, 16, 66, 131, 18, 74, basaltXZ, 'stone');
  fillBox(g, 126, 17, 68, 128, 21, 71, ironFn, 'iron');
  // Small glowing amber crane beacon on outer jib tip
  fillBox(g, 134, 73, 69, 136, 76, 71, amberGlow, 'emissive_rune');
  fillBox(g, 134, 77, 69, 136, 78, 71, bronzeFn, 'brass');

  // ---------------------------------------------------------------------------
  // 8. Multi-Tiered Copper-Slate Pitched Roof, Monitor & Tall Smelter Flue
  // ---------------------------------------------------------------------------
  const eaveY = 74;
  const ridgeY = 104;
  const roofX0 = wx0 - 6;
  const roofX1 = wx1 + 6;
  const roofZ0 = wz0 - 6;
  const roofZ1 = wz1 + 6;
  const roofHalfX = (roofX1 - roofX0) * 0.5;
  const roofCX = (roofX0 + roofX1) * 0.5;

  // Exposed endgrain timber rafters under West/East overhanging eaves
  for (let z = roofZ0 + 4; z <= roofZ1 - 4; z += 6) {
    fillBox(g, wx0 - 5, eaveY - 2, z, wx0, eaveY - 1, z + 1, endgrainFn, 'endgrain');
    fillBox(g, wx1, eaveY - 2, z, wx1 + 5, eaveY - 1, z + 1, endgrainFn, 'endgrain');
  }

  // Sloped X-axis copper-slate roof shells + solid basalt gable tympanums
  for (let y = eaveY; y <= ridgeY; y += 1) {
    const t = (y - eaveY) / (ridgeY - eaveY);
    const halfSpan = Math.max(0, Math.round(roofHalfX * (1 - t)));
    const xl = Math.floor(roofCX - halfSpan);
    const xr = Math.ceil(roofCX + halfSpan);
    // Solid recessed basalt front/rear gable wall inside roof overhang
    const gx0 = Math.max(wx0, xl + 2);
    const gx1 = Math.min(wx1, xr - 2);
    if (gx0 <= gx1) {
      fillBox(g, gx0, y, wz0, gx1, y, wz0 + 3, basaltXY, 'ashlar');
      fillBox(g, gx0, y, wz1 - 3, gx1, y, wz1, basaltXY, 'ashlar');
    }
    // Thick sloped copper-tile roof shell (4 vox thick horizontally for crisp LOD1)
    fillBox(g, xl, y, roofZ0, Math.min(xr, xl + 4), y, roofZ1, bronzeRoof, 'tile');
    fillBox(g, Math.max(xl, xr - 4), y, roofZ0, xr, y, roofZ1, bronzeRoof, 'tile');
    // Bronze bargeboard trim on front and rear gable verges
    fillBox(g, xl, y, roofZ0, Math.min(xr, xl + 2), y, roofZ0 + 1, bronzeFn, 'brass');
    fillBox(g, Math.max(xl, xr - 2), y, roofZ0, xr, y, roofZ0 + 1, bronzeFn, 'brass');
    fillBox(g, xl, y, roofZ1 - 1, Math.min(xr, xl + 2), y, roofZ1, bronzeFn, 'brass');
    fillBox(g, Math.max(xl, xr - 2), y, roofZ1 - 1, xr, y, roofZ1, bronzeFn, 'brass');
  }
  // Structural standing-seam bronze ribs across roof slopes
  for (let z = roofZ0 + 10; z <= roofZ1 - 10; z += 14) {
    for (let y = eaveY + 1; y <= ridgeY; y += 1) {
      const t = (y - eaveY) / (ridgeY - eaveY);
      const hs = Math.round(roofHalfX * (1 - t));
      const xl = Math.floor(roofCX - hs);
      const xr = Math.ceil(roofCX + hs);
      fillBox(g, xl, y + 1, z, xl + 2, y + 1, z + 1, ironFn, 'iron');
      fillBox(g, xr - 2, y + 1, z, xr, y + 1, z + 1, ironFn, 'iron');
    }
  }
  // Heavy bronze ridge beam cap
  fillBox(g, Math.floor(roofCX) - 3, ridgeY - 1, roofZ0, Math.ceil(roofCX) + 3, ridgeY + 2, roofZ1, bronzeFn, 'brass');
  // Front gable circular amber rosette vent window
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.2 && d >= 4.4) {
        fillBox(g, Math.floor(roofCX) + dx, 84 + dy, wz1 - 1, Math.floor(roofCX) + dx, 84 + dy, wz1 + 2, bronzeFn, 'brass');
      } else if (d < 4.4) {
        g.set(Math.floor(roofCX) + dx, 84 + dy, wz1, amberGlow(dx, dy, wz1), 'emissive_rune');
        g.set(Math.floor(roofCX) + dx, 84 + dy, wz1 + 1, amberGlass(dx, dy), 'glass');
      }
    }
  }

  // Raised glowing clerestory ridge monitor (y = 104..118)
  const monZ0 = wz0 + 18;
  const monZ1 = wz1 - 18;
  const mx = Math.floor(roofCX);
  fillBox(g, mx - 11, 102, monZ0, mx + 11, 114, monZ1, forgedFn, 'forged_metal');
  for (let z = monZ0 + 4; z <= monZ1 - 6; z += 8) {
    fillBox(g, mx - 11, 107, z, mx - 11, 111, z + 4, amberGlow, 'emissive_rune');
    fillBox(g, mx + 11, 107, z, mx + 11, 111, z + 4, amberGlow, 'emissive_rune');
  }
  fillBox(g, mx - 13, 114, monZ0 - 2, mx + 13, 116, monZ1 + 2, bronzeFn, 'brass');
  fillBox(g, mx - 8, 117, monZ0, mx + 8, 118, monZ1, bronzeRoof, 'tile');
  fillBox(g, mx - 4, 119, monZ0 + 1, mx + 4, 119, monZ1 - 1, forgedFn, 'forged_metal');

  // Front & rear stepped dwarf-crest roof finials
  for (const fz of [wz0 + 12, wz1 - 12]) {
    fillBox(g, mx - 2, 105, fz - 2, mx + 2, 118, fz + 2, bronzeFn, 'brass');
    fillBox(g, mx - 4, 119, fz - 2, mx + 4, 121, fz + 2, forgedFn, 'forged_metal');
  }

  // Tall battered basalt & riveted-bronze rear smelter flue reaching exact Y_MAX = 131 (6.60m!)
  const fx = CX - 6;
  const fz = wz0 + 8;
  fillBox(g, fx - 8, 42, fz - 6, fx + 8, 96, fz + 6, basaltXY, 'ashlar');
  fillBox(g, fx - 7, 97, fz - 5, fx + 7, 122, fz + 5, basaltXY, 'ashlar');
  fillBox(g, fx - 8, 104, fz - 6, fx + 8, 106, fz + 6, bronzeFn, 'brass');
  fillBox(g, fx - 8, 120, fz - 6, fx + 8, 123, fz + 6, bronzeFn, 'brass');
  // Open-sided spark arrestor hood & top bronze crown (exact y = 130..131, 2x2 even-odd aligned!)
  for (const [ox, oz] of [[-5, -4], [4, -4], [-5, 3], [4, 3]]) {
    fillBox(g, fx + ox, 124, fz + oz, fx + ox + 1, 128, fz + oz + 1, ironFn, 'iron');
  }
  fillBox(g, fx - 4, 124, fz - 3, fx + 4, 126, fz + 3, amberGlow, 'emissive_rune');
  fillBox(g, fx - 7, 128, fz - 5, fx + 7, 129, fz + 5, bronzeFn, 'brass');
  fillBox(g, fx - 5, 130, fz - 3, fx + 4, Y_MAX, fz + 2, forgedFn, 'forged_metal');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_basalt_terrace`,
      minX: -3.4,
      maxX: 3.4,
      minZ: -2.8,
      maxZ: 2.8,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_entry_steps`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 1.4,
      maxZ: 2.3,
      topY: 0.45,
      bottomY: 0.1,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_guild_hall_floor`,
      minX: -2.4,
      maxX: 1.7,
      minZ: -1.9,
      maxZ: 1.2,
      topY: 0.45,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_ore_loading_deck`,
      minX: 2.2,
      maxX: 3.2,
      minZ: -1.2,
      maxZ: 2.3,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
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
    heightGroundShade: 0.12,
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
  name: '铜砧深矿掘进公会大厅',
  nameEn: 'Copperanvil Deep-Mine Guild Hall',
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
