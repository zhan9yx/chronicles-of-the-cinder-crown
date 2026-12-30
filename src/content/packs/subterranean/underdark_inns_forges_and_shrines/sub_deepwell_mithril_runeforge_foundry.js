/**
 * @file src/content/packs/subterranean/underdark_inns_forges_and_shrines/sub_deepwell_mithril_runeforge_foundry.js
 * Deepwell Mithril Runeforge Foundry (`deepwell_salt_karst_darkriver`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (exact 7.60m W x 6.80m H x 6.00m D):
 * - Fortified battered karst basalt & riveted-bronze dwarven foundry hall with
 *   verdigris-slate pitched industrial roof, clerestory vent monitor, and towering
 *   cantilevered brass chimney hood rising to a heavy brass-banded stack peaking at 6.80m
 * - Wide unobstructed octagonal forge bay doorway (2.00m clear width x 2.45m clear headroom)
 * - Glowing dry ember furnace hearth behind heavy forged-iron grate bars (`emissive_rune`,
 *   strictly zero static fluid!) framed behind the glowing interior mithril anvil block
 * - Exterior timber-and-iron ore-cart rail spur with docked ore cart (-X), ribbed bellows
 *   house & bronze air manifold (+X), interior parked ore cart, and empty dry quench trough shell
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawEmberBrazier,
  drawLine6,
  finishHallHandle,
  insideChamfer,
  pinFootprint,
} from './underdark_hall_helpers.js';

export const entryId = 'sub_deepwell_mithril_runeforge_foundry';
export { VOXEL_SIZE_METERS };
export const SUB_BIOME = 'deepwell_salt_karst_darkriver';
export const BIOME_ID = 'deepwell_salt_karst_darkriver';
export const ATLAS_BELT_ID = 'deepwell_karst';
export const POLITY = 'commonwealth_copperanvil';
export const POLITY_ID = 'commonwealth_copperanvil';
export const RARITY_TIER = 3;
export const CIVIC_ROLE = 'runeforge_foundry';
export const CLEAR_DOOR_WIDTH_M = 2.0;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'forged_metal',
  'iron',
  'brass',
  'soil',
  'glass',
  'emissive_rune',
]);

// Exact LOD1-aligned bounds (even min, odd max):
// X: [4..155] -> 152 vox = 7.60m, Y: [0..135] -> 136 vox = 6.80m, Z: [4..123] -> 120 vox = 6.00m
const DIM_X = 160;
const DIM_Y = 144;
const DIM_Z = 128;
const CX = 80;
const CZ = 64;
const X_MIN = 4;
const X_MAX = 155;
const Z_MIN = 4;
const Z_MAX = 123;
const Y_MAX = 135;

const FLOOR_TOP_Y = 7; // walkable top = 0.40m
const DOOR_X0 = 60; // 40 vox = 2.00m clear width: [60..99]
const DOOR_X1 = 99;
const DOOR_CLEAR_TOP = 56; // 49 vox = 2.45m clear headroom
const HALL_X0 = 26;
const HALL_X1 = 133;
const HALL_Z0 = 20;
const HALL_Z1 = 107;
const WALL_TOP_Y = 64;

function drawOreCart(g, x0, yBase, z0, x1, z1, timberFn, ironFn, brassFn, oreFn, mithrilFn) {
  const mx = Math.round((x0 + x1) * 0.5);
  const mz = Math.round((z0 + z1) * 0.5);
  // Iron axles & 4 sturdy flanged wheels grounded solidly at yBase
  for (const wx of [x0 + 2, x1 - 2]) {
    g.box(wx - 1, yBase, z0 + 1, wx + 1, yBase + 4, z0 + 2, ironFn, 'iron');
    g.box(wx - 1, yBase, z1 - 2, wx + 1, yBase + 4, z1 - 1, ironFn, 'iron');
    g.box(wx, yBase + 2, z0 + 2, wx, yBase + 3, z1 - 2, ironFn, 'iron');
  }
  // Ribbed iron-banded timber cart tub
  g.box(x0, yBase + 4, z0, x1, yBase + 13, z1, timberFn, 'timber');
  g.clearBox(x0 + 2, yBase + 6, z0 + 2, x1 - 2, yBase + 13, z1 - 2);
  g.box(x0, yBase + 4, z0, x1, yBase + 5, z1, ironFn, 'iron');
  g.box(x0, yBase + 12, z0, x1, yBase + 13, z1, ironFn, 'iron');
  g.set(mx, yBase + 8, z0, brassFn(mx, yBase + 8, z0), 'brass');
  g.set(mx, yBase + 8, z1, brassFn(mx, yBase + 8, z1), 'brass');
  // Jagged dry iron & gleaming mithril ore heap inside tub
  g.box(x0 + 2, yBase + 6, z0 + 2, x1 - 2, yBase + 12, z1 - 2, oreFn, 'stone');
  g.box(x0 + 4, yBase + 11, z0 + 3, x1 - 4, yBase + 15, z1 - 3, mithrilFn, 'forged_metal');
  g.box(mx - 2, yBase + 14, mz - 2, mx + 2, yBase + 16, mz + 2, oreFn, 'stone');
}

function drawGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // High-contrast dwarven basalt, verdigris foundry slate, riveted bronze/brass, pale mithril, dry glowing embers
  const basaltXY = paint('ashlar', 0x3b404c, { plane: 'xy', courseH: 6, blockW: 11, mortar: true, variance: 0.12 });
  const basaltZY = paint('ashlar', 0x323742, { plane: 'zy', courseH: 6, blockW: 11, mortar: true, variance: 0.12 });
  const floorAshlar = paint('ashlar', 0x4f5562, { plane: 'xz', blockW: 9, blockD: 9, mortar: true, variance: 0.10 });
  const roofSlateXY = paint('tile', 0x3a5250, { plane: 'xy', courseH: 5, blockW: 7, mortar: true, variance: 0.13 });
  const roofSlateZY = paint('tile', 0x314644, { plane: 'zy', courseH: 5, blockW: 7, mortar: true, variance: 0.13 });
  const ironwood = paint('timber', 0x5d3e2c, { plane: 'xy', plankW: 4, variance: 0.12 });
  const ironwoodXZ = paint('timber', 0x6b4732, { plane: 'xz', plankW: 4, variance: 0.11 });
  const mithril = paint('metal', 0xc8daea, { variance: 0.10 });
  const darkIron = paint('metal', 0x262b34, { variance: 0.09 });
  const bronze = paint('metal', 0xc88c3e, { variance: 0.11 });
  const coalSoil = paint('plaster', 0x2a2628, { plane: 'xz', variance: 0.14 });
  const amberGlass = (x, y, z) => (((x + y + z) & 1) === 0 ? 0xe69f3e : 0xb26620);
  const emberGlow = (x, y) => lerpColorHex(0xc83e10, 0xf2ba38, clamp((y % 18) / 18, 0, 1));

  // ---------------------------------------------------------------------------
  // 1. Fortified Battered Basalt Foundation Plinth & Threshold Apron
  // ---------------------------------------------------------------------------
  g.box(HALL_X0 - 4, 0, HALL_Z0 - 4, HALL_X1 + 4, FLOOR_TOP_Y - 1, HALL_Z1 + 4, basaltXY, 'stone');
  g.box(HALL_X0 - 6, 0, HALL_Z0 - 6, HALL_X1 + 6, 2, HALL_Z1 + 6, floorAshlar, 'ashlar');
  g.box(HALL_X0 + 4, FLOOR_TOP_Y, HALL_Z0 + 4, HALL_X1 - 4, FLOOR_TOP_Y, HALL_Z1 - 4, floorAshlar, 'ashlar');

  // Heavy front forged-threshold apron reaching exact Z_MAX = 123
  g.box(50, 0, HALL_Z1 + 1, 109, FLOOR_TOP_Y, 114, floorAshlar, 'ashlar');
  g.box(48, 0, 115, 111, 4, 119, basaltXY, 'stone');
  g.box(48, 4, 115, 111, 4, 119, floorAshlar, 'ashlar');
  g.box(46, 0, 120, 113, 2, Z_MAX, floorAshlar, 'ashlar');
  g.box(58, 5, 115, 101, 5, 115, bronze, 'brass');
  g.box(56, 2, 120, 103, 2, 120, darkIron, 'iron');

  // Flanking bronze-bolted entry ramp cheeks (strictly outside x=[60..99])
  for (const sx of [-1, 1]) {
    const cx0 = sx < 0 ? 44 : 104;
    const cx1 = sx < 0 ? 55 : 115;
    g.box(cx0, 0, 108, cx1, 16, 120, basaltZY, 'stone');
    g.box(cx0, 14, 108, cx1, 16, 120, bronze, 'brass');
    drawEmberBrazier(g, Math.round((cx0 + cx1) * 0.5), 17, 115, 3, 7, darkIron, bronze, Y_MAX);
  }

  // Exact grounded edge aprons pinning X_MIN=4, X_MAX=155, Z_MIN=4, Z_MAX=123
  pinFootprint(g, X_MIN, X_MAX, Z_MIN, Z_MAX, CX, CZ, floorAshlar, 'ashlar');
  // Rear slag & dry charcoal yard pad reaching exact Z_MIN = 4
  g.box(46, 0, Z_MIN, 113, 2, HALL_Z0, coalSoil, 'soil');
  g.box(50, 2, Z_MIN + 2, 109, 4, HALL_Z0, floorAshlar, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Fortified Basalt & Riveted-Bronze Foundry Walls + Corner Bastion Piers
  // ---------------------------------------------------------------------------
  const wallT = 6;
  for (let y = FLOOR_TOP_Y + 1; y <= WALL_TOP_Y; y += 1) {
    const isIronBand = y === 16 || y === 38 || y === 60;
    const isBronzeBand = y === 17 || y === 39 || y === 61;
    const isCornice = y >= 62;
    for (let x = HALL_X0; x <= HALL_X1; x += 1) {
      for (const zBase of [HALL_Z0, HALL_Z1 - wallT + 1]) {
        for (let tz = 0; tz < wallT; tz += 1) {
          const z = zBase + tz;
          if (isBronzeBand) g.set(x, y, z, bronze(x, y, z), 'brass');
          else if (isIronBand || isCornice) g.set(x, y, z, darkIron(x, y, z), 'iron');
          else g.set(x, y, z, basaltXY(x, y, z), 'stone');
        }
      }
    }
    for (let z = HALL_Z0; z <= HALL_Z1; z += 1) {
      for (const xBase of [HALL_X0, HALL_X1 - wallT + 1]) {
        for (let tx = 0; tx < wallT; tx += 1) {
          const x = xBase + tx;
          if (isBronzeBand) g.set(x, y, z, bronze(x, y, z), 'brass');
          else if (isIronBand || isCornice) g.set(x, y, z, darkIron(x, y, z), 'iron');
          else g.set(x, y, z, basaltZY(x, y, z), 'stone');
        }
      }
    }
  }

  // Heavy battered corner bastion piers crowned with crenellations & riveted bronze collars
  for (const sx of [-1, 1]) {
    const px = sx < 0 ? HALL_X0 : HALL_X1;
    for (const sz of [-1, 1]) {
      const pz = sz < 0 ? HALL_Z0 : HALL_Z1;
      for (let y = 0; y <= 76; y += 1) {
        const half = y > 64 ? 5 : y > 40 ? 6 : 7;
        for (let dx = -half; dx <= half; dx += 1) {
          for (let dz = -half; dz <= half; dz += 1) {
            if (!insideChamfer(dx, dz, half, half, 2)) continue;
            const wx = clamp(px + dx, X_MIN, X_MAX);
            const wz = clamp(pz + dz, Z_MIN, Z_MAX);
            if (y === 18 || y === 42 || y === 66) g.set(wx, y, wz, darkIron(wx, y, wz), 'iron');
            else if (y === 19 || y === 43 || y === 67) g.set(wx, y, wz, bronze(wx, y, wz), 'brass');
            else g.set(wx, y, wz, basaltXY(wx, y, wz), 'stone');
          }
        }
      }
      // Corner turret merlons
      for (const ox of [-4, 4]) {
        for (const oz of [-4, 4]) {
          g.box(px + ox - 1, 77, pz + oz - 1, px + ox + 1, 81, pz + oz + 1, darkIron, 'iron');
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Wide Unobstructed Forge Bay Doorway (2.00m W x 2.45m H clear!)
  // ---------------------------------------------------------------------------
  g.clearBox(DOOR_X0, FLOOR_TOP_Y + 1, HALL_Z1 - wallT - 2, DOOR_X1, DOOR_CLEAR_TOP, HALL_Z1 + 3);
  g.box(DOOR_X0, 0, HALL_Z1 - wallT - 2, DOOR_X1, FLOOR_TOP_Y, HALL_Z1 + 1, floorAshlar, 'ashlar');

  // Heavy chamfered octagonal dwarven forge portal frame + glowing rune tablets
  for (const sx of [-1, 1]) {
    const innerX = sx < 0 ? DOOR_X0 - 1 : DOOR_X1 + 1;
    const pX0 = sx < 0 ? innerX - 9 : innerX;
    const pX1 = sx < 0 ? innerX : innerX + 9;
    g.box(pX0, 0, HALL_Z1 - 2, pX1, 66, HALL_Z1 + 6, basaltXY, 'stone');
    g.box(pX0, 14, HALL_Z1 - 1, pX1, 16, HALL_Z1 + 7, darkIron, 'iron');
    g.box(pX0, 38, HALL_Z1 - 1, pX1, 41, HALL_Z1 + 7, bronze, 'brass');
    g.box(pX0, 62, HALL_Z1 - 2, pX1, 67, HALL_Z1 + 7, darkIron, 'iron');
    // Glowing carved dwarven ember rune strip recessed down front pier
    const rx = sx < 0 ? pX0 + 4 : pX1 - 4;
    for (let y = 20; y <= 56; y += 1) {
      g.box(rx, y, HALL_Z1 + 6, rx + (sx < 0 ? 1 : -1), y, HALL_Z1 + 6, emberGlow, 'emissive_rune');
    }
    // Iron corner-bevel brackets at top of wide doorway (starting strictly above y=57? Keep >= y=57!)
    // Place bevel strictly outside DOOR_CLEAR_TOP=56 so full rectangular opening stays clear!
  }
  // Massive riveted bronze-and-iron forge lintel header & dwarven anvil emblem crest
  g.box(DOOR_X0 - 8, DOOR_CLEAR_TOP + 1, HALL_Z1 - 2, DOOR_X1 + 8, 69, HALL_Z1 + 7, darkIron, 'iron');
  g.box(DOOR_X0 - 6, DOOR_CLEAR_TOP + 3, HALL_Z1 + 6, DOOR_X1 + 6, 67, HALL_Z1 + 8, bronze, 'brass');
  // Glowing runeforge crest centerpiece
  g.box(CX - 7, 59, HALL_Z1 + 7, CX + 6, 66, HALL_Z1 + 9, darkIron, 'iron');
  g.box(CX - 5, 61, HALL_Z1 + 9, CX + 4, 64, HALL_Z1 + 9, emberGlow, 'emissive_rune');

  // Front flanking amber-glazed foundry windows with heavy iron mullions
  for (const wx of [38, 121]) {
    g.clearBox(wx - 5, 24, HALL_Z1 - wallT, wx + 5, 42, HALL_Z1 + 1);
    g.box(wx - 5, 24, HALL_Z1 - wallT, wx + 5, 25, HALL_Z1 - 1, basaltXY, 'stone');
    g.box(wx - 4, 25, HALL_Z1 - 2, wx + 4, 42, HALL_Z1 - 1, amberGlass, 'glass');
    g.box(wx - 2, 27, HALL_Z1 - 4, wx + 2, 40, HALL_Z1 - 3, emberGlow, 'emissive_rune');
    g.box(wx, 24, HALL_Z1 - 1, wx, 42, HALL_Z1 + 1, darkIron, 'iron');
    g.box(wx - 5, 33, HALL_Z1 - 1, wx + 5, 33, HALL_Z1 + 1, darkIron, 'iron');
    g.box(wx - 6, 22, HALL_Z1 - 1, wx + 6, 23, HALL_Z1 + 2, bronze, 'brass');
  }

  // Side windows + rear iron dry-coal chute & furnace buttress
  for (const sx of [-1, 1]) {
    const xW = sx < 0 ? HALL_X0 : HALL_X1;
    const inD = -sx;
    for (const wz of [44, 82]) {
      g.clearBox(xW, 28, wz - 5, xW + inD * wallT, 46, wz + 5);
      g.box(xW + inD * 2, 28, wz - 5, xW + inD * wallT, 29, wz + 5, basaltZY, 'stone');
      g.box(xW + inD, 29, wz - 4, xW + inD * 2, 46, wz + 4, amberGlass, 'glass');
      g.box(xW + inD * 3, 31, wz - 2, xW + inD * 4, 44, wz + 2, emberGlow, 'emissive_rune');
      g.box(xW, 28, wz, xW + inD, 46, wz, darkIron, 'iron');
      g.box(xW, 37, wz - 4, xW + inD, 37, wz + 4, bronze, 'brass');
    }
  }
  // Rear exterior furnace ash-chute, dry charcoal bin & iron service ladder
  g.box(58, 0, HALL_Z0 - 11, 101, 20, HALL_Z0, basaltXY, 'stone');
  g.box(62, 6, HALL_Z0 - 12, 97, 18, HALL_Z0 - 1, darkIron, 'iron');
  g.box(64, 1, HALL_Z0 - 16, 95, 6, HALL_Z0 - 11, coalSoil, 'soil');
  // Glowing slag-heat relief strip on rear furnace buttress
  g.box(CX - 10, 26, HALL_Z0 - 2, CX + 9, 34, HALL_Z0, darkIron, 'iron');
  g.box(CX - 7, 28, HALL_Z0 - 2, CX + 6, 32, HALL_Z0 - 1, emberGlow, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 4. Exterior Rail Spur + Docked Ore Cart (-X) & Bellows House (+X)
  // ---------------------------------------------------------------------------
  // -X side: gravel bed, ironwood sleepers, twin iron rails & docked mithril ore cart
  g.box(X_MIN, 0, 44, HALL_X0, 2, 84, coalSoil, 'soil');
  for (let x = X_MIN + 2; x <= HALL_X0 - 2; x += 4) {
    g.box(x, 2, 54, x + 1, 3, 74, ironwoodXZ, 'timber');
  }
  g.box(X_MIN, 3, 57, HALL_X0, 4, 58, darkIron, 'iron');
  g.box(X_MIN, 3, 70, HALL_X0, 4, 71, darkIron, 'iron');
  drawOreCart(g, X_MIN + 2, 5, 55, HALL_X0 - 4, 73, ironwood, darkIron, bronze, basaltXY, mithril);

  // +X side: dwarven ribbed bellows house & riveted bronze blast-pipe manifold feeding furnace
  g.box(HALL_X1 + 1, 0, 34, X_MAX - 1, 3, 94, floorAshlar, 'ashlar');
  g.box(HALL_X1 + 1, 4, 38, X_MAX, 24, 68, ironwood, 'timber');
  g.box(HALL_X1 + 1, 4, 38, X_MAX, 6, 68, darkIron, 'iron');
  g.box(HALL_X1 + 1, 22, 38, X_MAX, 25, 68, bronze, 'brass');
  for (let y = 8; y <= 20; y += 4) {
    g.box(HALL_X1 + 2, y, 37, X_MAX, y + 1, 69, darkIron, 'iron');
  }
  // Curved bronze blast-air manifold duct running from bellows house into foundry wall
  drawLine6(g, HALL_X1 + 12, 24, 52, HALL_X1 + 12, 38, 44, bronze, 'brass', 2.2);
  drawLine6(g, HALL_X1 + 12, 38, 44, HALL_X1 - 2, 38, 36, bronze, 'brass', 2.2);
  // Stacked gleaming mithril ingot pallet beside bellows house
  g.box(HALL_X1 + 4, 4, 74, X_MAX - 3, 7, 90, ironwoodXZ, 'timber');
  for (let iy = 0; iy < 3; iy += 1) {
    const off = iy * 2;
    g.box(HALL_X1 + 6 + off, 8 + iy * 3, 76, X_MAX - 5 - off, 10 + iy * 3, 88, mithril, 'forged_metal');
  }

  // ---------------------------------------------------------------------------
  // 5. Verdigris-Slate Pitched Roof, Clerestory Monitor & Towering Brass Chimney Hood
  // ---------------------------------------------------------------------------
  // Pitched roof sloping along X axis with overhanging heavy iron-trimmed eaves
  for (let y = 60; y <= 92; y += 1) {
    const hw = Math.round(62 - (y - 60) * 1.48);
    if (hw < 2) continue;
    const xL = clamp(CX - hw, HALL_X0 - 6, CX - 1);
    const xR = clamp(CX + hw, CX, HALL_X1 + 6);
    const isTrim = y <= 62 || y >= 90;
    for (let z = HALL_Z0 - 5; z <= HALL_Z1 + 5; z += 1) {
      const wz = clamp(z, Z_MIN + 2, Z_MAX - 2);
      g.box(xL, y, wz, xL + 4, y, wz, isTrim ? bronze : roofSlateZY, isTrim ? 'brass' : 'tile');
      g.box(xR - 4, y, wz, xR, y, wz, isTrim ? bronze : roofSlateZY, isTrim ? 'brass' : 'tile');
    }
    // Front & rear gable infill walls
    const inHw = Math.max(0, hw - 5);
    g.box(CX - inHw, y, HALL_Z0, CX + inHw, y, HALL_Z0 + wallT - 1, basaltXY, 'stone');
    g.box(CX - inHw, y, HALL_Z1 - wallT + 1, CX + inHw, y, HALL_Z1, basaltXY, 'stone');
  }
  // Raised bronze-framed clerestory louver monitor letting furnace glow spill out
  g.box(CX - 22, 86, 54, CX + 21, 98, 92, darkIron, 'iron');
  g.box(CX - 20, 89, 54, CX + 19, 95, 92, emberGlow, 'emissive_rune');
  for (let z = 56; z <= 90; z += 6) {
    g.box(CX - 22, 88, z, CX + 21, 96, z + 1, bronze, 'brass');
  }
  g.box(CX - 25, 98, 51, CX + 24, 102, 95, roofSlateXY, 'tile');
  g.box(CX - 25, 98, 51, CX + 24, 99, 95, bronze, 'brass');

  // Towering cantilevered riveted-brass chimney hood rising over rear hearth to Y_MAX=135 (6.80m!)
  for (let y = 44; y <= 135; y += 1) {
    let hwX = 28;
    let hwZ = 18;
    if (y < 76) {
      const t = (y - 44) / 32;
      hwX = Math.round(28 - t * 13); // tapers dramatically from 56 vox wide hood to 30 vox flue
      hwZ = Math.round(18 - t * 6);
    } else if (y < 122) {
      hwX = 14;
      hwZ = 12;
    } else {
      hwX = 17;
      hwZ = 15;
    }
    const stackCZ = 34;
    const isBand = y === 45 || y === 58 || y === 76 || y === 94 || y === 112 || y === 124 || y === 130;
    const isIron = y === 46 || y === 77 || y === 113 || y === 125 || y === 133 || y === 134;
    for (let dz = -hwZ; dz <= hwZ; dz += 1) {
      for (let dx = -hwX; dx <= hwX; dx += 1) {
        if (!insideChamfer(dx, dz, hwX, hwZ, y < 76 ? 4 : 3)) continue;
        // Hollow interior flue only above y=126 so stack rim reads authentically deep
        if (y >= 127 && Math.abs(dx) < hwX - 4 && Math.abs(dz) < hwZ - 4) continue;
        const wx = CX + dx;
        const wz = stackCZ + dz;
        if (isIron) g.set(wx, y, wz, darkIron(wx, y, wz), 'iron');
        else if (isBand || y < 76) g.set(wx, y, wz, bronze(wx, y, wz), 'brass');
        else g.set(wx, y, wz, basaltXY(wx, y, wz), 'stone');
      }
    }
  }
  // Glowing dry furnace-heat ember louvers inside chimney crown mouth (exact Y_MAX=135!)
  g.box(CX - 10, 124, 24, CX + 9, 126, 44, emberGlow, 'emissive_rune');
  // Four towering forged-iron crown spikes pinned cleanly at exact Y_MAX=135 (6.80m!)
  for (const [ox, oz] of [[-14, -12], [12, -12], [-14, 10], [12, 10]]) {
    g.box(CX + ox, 128, 34 + oz, CX + ox + 1, Y_MAX, 34 + oz + 1, bronze, 'brass');
  }

  // Secondary brass exhaust pipe rising right of the main chimney
  for (let y = 62; y <= 116; y += 1) {
    g.box(104, y, 28, 114, y, 38, y % 12 === 0 ? bronze : darkIron, y % 12 === 0 ? 'brass' : 'iron');
  }
  g.box(102, 115, 26, 116, 118, 40, bronze, 'brass');

  // ---------------------------------------------------------------------------
  // 6. Walkable Interior Forge Bay: Glowing Dry Ember Grate, Mithril Anvil, Cart & Dry Trough
  // ---------------------------------------------------------------------------
  // Rear glowing dry ember furnace hearth behind heavy vertical iron grate bars (ZERO static magma!)
  g.box(54, FLOOR_TOP_Y + 1, 22, 105, 44, 38, basaltXY, 'stone');
  g.clearBox(60, 12, 30, 99, 36, 39);
  // Sculpted dry glowing coal ember bed strictly using emissive_rune
  g.box(60, 12, 29, 99, 26, 34, emberGlow, 'emissive_rune');
  g.box(64, 27, 29, 95, 34, 33, emberGlow, 'emissive_rune');
  // Thick vertical forged-iron furnace grate bars guarding hearth opening
  for (let gx = 61; gx <= 98; gx += 5) {
    g.box(gx, 12, 36, gx + 1, 36, 37, darkIron, 'iron');
  }
  g.box(59, 36, 36, 100, 39, 38, bronze, 'brass');
  g.box(59, 10, 36, 100, 12, 38, darkIron, 'iron');

  // Iconic Mithril Runeforge Anvil Block centered at z=[44..54] (framed heroically through 2.00m doorway!)
  g.box(71, FLOOR_TOP_Y + 1, 43, 88, 11, 55, floorAshlar, 'ashlar');
  g.box(72, 11, 44, 87, 12, 54, bronze, 'brass');
  g.box(75, 12, 46, 84, 18, 52, darkIron, 'iron');
  // Gleaming forged mithril anvil face, heel & horn
  g.box(71, 19, 45, 89, 23, 53, mithril, 'forged_metal');
  g.box(67, 20, 47, 71, 22, 51, mithril, 'forged_metal');
  // Glowing runeforge rune strip inlaid along anvil plinth face
  g.box(74, 10, 55, 85, 11, 55, emberGlow, 'emissive_rune');

  // Empty DRY stone & iron quench-trough shell on left wing (strictly ZERO static water!)
  g.box(34, FLOOR_TOP_Y + 1, 60, 48, 18, 76, basaltXY, 'stone');
  g.clearBox(37, 12, 63, 45, 18, 73);
  g.box(34, 17, 60, 48, 18, 76, darkIron, 'iron');
  g.clearBox(37, 17, 63, 45, 18, 73);

  // Second interior ore cart parked neatly on right wing (strictly outside doorway x=[60..99])
  g.box(112, FLOOR_TOP_Y + 1, 58, 113, FLOOR_TOP_Y + 1, 84, darkIron, 'iron');
  g.box(123, FLOOR_TOP_Y + 1, 58, 124, FLOOR_TOP_Y + 1, 84, darkIron, 'iron');
  drawOreCart(g, 110, FLOOR_TOP_Y + 1, 60, 126, 78, ironwood, darkIron, bronze, basaltXY, mithril);

  return g;
}

export const CLEAR_CORRIDOR_VOXELS = Object.freeze({
  x0: DOOR_X0,
  x1: DOOR_X1,
  y0: FLOOR_TOP_Y + 1,
  y1: DOOR_CLEAR_TOP, // 49 vox = 2.45m unobstructed forge bay headroom
  z0: 58,
  z1: Z_MAX,
});

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_entry_apron`,
      minX: -1.7,
      maxX: 1.7,
      minZ: 2.2,
      maxZ: 3.0,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_threshold`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 1.5,
      maxZ: 2.2,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_forge_bay`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -0.3,
      maxZ: 1.5,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export const BUILDING_META = Object.freeze({
  stories: 2,
  doorClearWidthM: CLEAR_DOOR_WIDTH_M,
  doorClearHeightM: 2.45,
  floors: SURFACE_SPANS,
  walkableSpans: SURFACE_SPANS,
  zeroFloatingVoxelsVerified: true,
  forbidStaticWater: true,
});

export function buildVisual(ctx = {}) {
  const g = drawGrid();
  return finishHallHandle(entryId, g, ctx, {
    subBiome: SUB_BIOME,
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polity: POLITY,
    polityId: POLITY_ID,
    rarityTier: RARITY_TIER,
    civicRole: CIVIC_ROLE,
    surfaceSpans: SURFACE_SPANS,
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
  name: '深井秘银符文铸造工坊',
  nameEn: 'Deepwell Veinsilver Runeforge Foundry',
  subBiome: SUB_BIOME,
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polity: POLITY,
  polityId: POLITY_ID,
  rarityTier: RARITY_TIER,
  civicRole: CIVIC_ROLE,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildingMeta: BUILDING_META,
  clearCorridorVoxels: CLEAR_CORRIDOR_VOXELS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
