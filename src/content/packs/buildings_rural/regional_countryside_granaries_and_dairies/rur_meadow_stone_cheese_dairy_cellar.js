/**
 * @file src/content/packs/buildings_rural/regional_countryside_granaries_and_dairies/rur_meadow_stone_cheese_dairy_cellar.js
 * Meadow Stone Cheese Dairy Cellar (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.40m H x 5.20m D -> 128 x 108 x 104 occupied vox):
 * - Half-timbered cream lime-plaster & dressed limestone countryside creamery with cool cellar base
 * - Steep terracotta-tile gable roof with overhanging rafters, ridge crest, chimney & front dormer
 * - Exterior covered lean-to cheese-aging racks stacked with waxed golden cheddar & red Edam wheels
 * - Three gleaming dry brass milk-churns & dry stone spring-rinse basin (initialMass: 0)
 * - Unobstructed arched limestone doorway (1.45m W clear) with stone steps & glowing hearth lantern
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
  drawBeam6,
  drawBracketLantern,
  drawBrassMilkChurn,
  drawCheeseWheel,
  drawDryRectBasin,
  drawHangingLantern,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishGranaryHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './granary_helpers.js';

export const entryId = 'rur_meadow_stone_cheese_dairy_cellar';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const RARITY_TIER = 1;
export const ECONOMY_ROLE = 'dairy_and_cheese_aging';
export const DOOR_CLEAR_WIDTH_M = 1.45; // 29 vox unobstructed arched limestone doorway

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'glaze',
  'brass',
  'iron',
  'fabric',
  'foliage',
  'soil',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'churn_dairy_milk_a',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.85, y: 0.45, z: 0.5 }),
    rimY: 0.85,
    capacityLiters: 42,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'churn_dairy_milk_b',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 2.3, y: 0.45, z: 0.3 }),
    rimY: 0.85,
    capacityLiters: 42,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'basin_dairy_rinse_trough',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -2.4, y: 0.35, z: 1.65 }),
    rimY: 0.55,
    capacityLiters: 95,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function drawCheeseAgingRack(g, x0, baseY, z0, x1, z1, shelfYs, oakFn, wheelPalette) {
  for (const [lx, lz] of [[x0, z0], [x1 - 1, z0], [x0, z1 - 1], [x1 - 1, z1 - 1]]) {
    fillBox(g, lx, baseY, lz, lx + 1, shelfYs[shelfYs.length - 1] + 9, lz + 1, oakFn, 'timber');
  }
  const topY = shelfYs[shelfYs.length - 1] + 9;
  fillBox(g, x0, topY, z0, x1, topY + 1, z1, oakFn, 'timber');
  for (const sy of shelfYs) {
    fillBox(g, x0, sy, z0, x1, sy + 1, z1, oakFn, 'timber');
  }
  // Stock every shelf with plump waxed cheese rounds & cut golden wedges
  const midX = Math.round((x0 + x1) * 0.5);
  let wheelIdx = 0;
  for (const sy of shelfYs) {
    for (let z = z0 + 5; z <= z1 - 5; z += 9) {
      const style = wheelPalette[wheelIdx % wheelPalette.length];
      drawCheeseWheel(
        g,
        midX,
        sy + 2,
        z,
        style.r,
        style.h,
        style.rindFn,
        style.pasteFn,
        style.matKey,
        style.cut
      );
      wheelIdx += 1;
    }
  }
}

function buildGrid() {
  // Occupied bounds: X = 4..131 (128 = 6.40m), Y = 0..107 (108 = 5.40m), Z = 4..107 (104 = 5.20m)
  const g = new VoxelCraftGrid(136, 112, 112, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 107;
  const cx = 68;
  const cz = 56;

  // Morningstar dressed limestone, cream lime-plaster, warm oak & terracotta tiles
  const limestone = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xa59d8d,
    plane: 'xy',
    courseH: 4,
    blockW: 8,
    mortarHex: 0x5c574d,
    variation: 0.11,
    seed: 4111,
  }), y <= 8 ? 0.85 : 1.0);
  const limestoneZY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0x9f9787,
    plane: 'zy',
    courseH: 4,
    blockD: 8,
    mortarHex: 0x5c574d,
    variation: 0.11,
    seed: 4117,
  }), y <= 8 ? 0.85 : 1.0);
  const flagstone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xbdb19b,
    plane: 'xz',
    blockW: 7,
    blockD: 7,
    mortarHex: 0x716654,
    variation: 0.08,
    seed: 4127,
  });
  const quoinStone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xcbc0aa,
    plane: 'xy',
    courseH: 5,
    blockW: 7,
    mortarHex: 0x7a705f,
    variation: 0.07,
    seed: 4133,
  });
  const limePlaster = paint('plaster', 0xf0e5ce, { plane: 'xy', variance: 0.06 });
  const limePlasterZY = paint('plaster', 0xe8dbc1, { plane: 'zy', variance: 0.06 });
  const oakTimber = paint('timber', 0x5a3b23, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });
  const oakDeck = paint('timber', 0x865d38, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.08 });
  const roofTile = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xb85231,
    plane: 'xz',
    blockW: 5,
    blockD: 4,
    mortarHex: 0x6f2d18,
    variation: 0.13,
    seed: 4153,
  });
  const cheeseGold = paint('glaze', 0xe6ad2e, { variance: 0.07 });
  const cheeseAmber = paint('glaze', 0xd1861d, { variance: 0.08 });
  const cheeseRedWax = paint('glaze', 0xb6332c, { variance: 0.07 });
  const cheeseCream = paint('glaze', 0xf3e09f, { variance: 0.05 });
  const cheeseCloth = paint('silk', 0xede6d3, { variance: 0.05 });
  const brassFn = (x, y, z) => lerpColorHex(0xb98522, 0xf3d16e, Math.sin(x * 0.34 + y * 0.28 + z * 0.32) * 0.5 + 0.5);
  const ironFn = paint('metal', 0x2b3037, { variance: 0.06 });
  const meadowTurf = (x, y, z) => {
    const h = hash3(x >> 2, y >> 1, z >> 2, 4177);
    return h > 0.68 ? 0x678f42 : h > 0.3 ? 0x4f7533 : 0x3e6028;
  };
  const ivyFn = (x, y, z) => lerpColorHex(0x3a6e2e, 0x72a746, hash3(x >> 1, y >> 1, z >> 1, 4189));
  const flowerGold = paint('glaze', 0xeab93b, { variance: 0.07 });
  const flowerBlue = paint('glaze', 0x5c8bc4, { variance: 0.07 });
  const soilFn = (x, y, z) => lerpColorHex(0x5b412d, 0x75563b, hash3(x >> 1, y >> 1, z >> 1, 4201));
  const hearthGlow = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.35 + z * 0.38) * 0.5 + 0.5;
    return p > 0.6 ? 0xfff0a4 : p > 0.26 ? 0xffae3a : 0xdc6218;
  };

  const stoneFace = (wx0, wx1) => (x, y, z) => (
    x <= wx0 + 3 || x >= wx1 - 3 ? limestoneZY(x, y, z) : limestone(x, y, z)
  );

  // ---------------------------------------------------------------------------
  // 1. Meadow Turf Apron, Flagstone Creamery Yard & Garden Stepping Path
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, meadowTurf, 'foliage');
  fillBox(g, 8, 0, 12, 127, 1, 96, soilFn, 'soil');
  fillBox(g, 10, 0, 14, 125, 2, 92, flagstone, 'ashlar');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, flagstone, 'stone');

  // Front stone stepping path exiting from wide arched dairy doorway (+Z)
  for (let z = 93; z <= 107; z += 1) {
    fillBox(g, 30, 0, z, 57, 1, z, flagstone, 'ashlar');
  }
  // Wildflower meadow clusters along courtyard borders
  for (const [fx, fz, gold] of [[12, 100, true], [23, 101, false], [66, 101, true], [88, 100, false], [116, 98, true], [11, 16, false]]) {
    fillEllipsoid(g, fx, 2, fz, 3.0, 2.0, 2.8, ivyFn, 'foliage');
    fillBox(g, fx, 3, fz, fx + 1, 4, fz + 1, gold ? flowerGold : flowerBlue, 'glaze');
  }

  // ---------------------------------------------------------------------------
  // 2. Main Dressed-Limestone Cool Cellar & Half-Timbered Creamery Shell
  // ---------------------------------------------------------------------------
  const wx0 = 12;
  const wx1 = 76;
  const wz0 = 16;
  const wz1 = 76;
  const houseCX = 44;

  // Battered cool limestone cellar lower storey (y = 2..19)
  fillBox(g, wx0 - 1, 2, wz0 - 1, wx1 + 1, 10, wz1 + 1, stoneFace(wx0, wx1), 'stone');
  fillBox(g, wx0, 11, wz0, wx1, 19, wz1, stoneFace(wx0, wx1), 'stone');
  // Upper cream lime-plaster storey (y = 20..52)
  fillBox(g, wx0, 20, wz0, wx1, 52, wz1, (x, y, z) => (
    x <= wx0 + 2 || x >= wx1 - 2 ? limePlasterZY(x, y, z) : limePlaster(x, y, z)
  ), 'plaster');
  // Hollow cool stone dairy interior (clear floor y = 5..49)
  g.clearBox(wx0 + 5, 5, wz0 + 5, wx1 - 5, 49, wz1 - 5);
  fillBox(g, wx0 + 4, 2, wz0 + 4, wx1 - 4, 4, wz1 - 4, flagstone, 'ashlar');

  // Alternating limestone corner quoins
  for (let y = 10; y <= 50; y += 5) {
    const longX = ((y / 5) & 1) === 0 ? 5 : 3;
    const longZ = longX === 5 ? 3 : 5;
    for (const [qx, sx] of [[wx0 - 1, 1], [wx1 + 1, -1]]) {
      for (const [qz, sz] of [[wz0 - 1, 1], [wz1 + 1, -1]]) {
        fillBox(g, qx, y, qz, qx + sx * longX, y + 3, qz + sz * longZ, quoinStone, 'ashlar');
      }
    }
  }

  // Half-timber oak framing posts, horizontal stringcourses & corner diagonal braces
  for (const px of [wx0 + 3, 25, 63, wx1 - 4]) {
    fillBox(g, px, 20, wz0 - 1, px + 2, 52, wz0 + 1, oakTimber, 'timber');
    fillBox(g, px, 20, wz1 - 1, px + 2, 52, wz1 + 1, oakTimber, 'timber');
  }
  for (const pz of [wz0 + 3, 45, wz1 - 4]) {
    fillBox(g, wx0 - 1, 20, pz, wx0 + 1, 52, pz + 2, oakTimber, 'timber');
    fillBox(g, wx1 - 1, 20, pz, wx1 + 1, 52, pz + 2, oakTimber, 'timber');
  }
  for (const ry of [19, 36, 51]) {
    fillBox(g, wx0 - 1, ry, wz0 - 1, wx1 + 1, ry + 2, wz0 + 1, oakTimber, 'timber');
    fillBox(g, wx0 - 1, ry, wz1 - 1, wx1 + 1, ry + 2, wz1 + 1, oakTimber, 'timber');
    fillBox(g, wx0 - 1, ry, wz0 - 1, wx0 + 1, ry + 2, wz1 + 1, oakTimber, 'timber');
    fillBox(g, wx1 - 1, ry, wz0 - 1, wx1 + 1, ry + 2, wz1 + 1, oakTimber, 'timber');
  }
  // Diagonal half-timber knee braces (2-vox thick 6-connected!)
  drawBeam6(g, wx0 + 5, 22, wz1 - 1, wx0 + 13, 35, wz1 - 1, oakTimber, 'timber', 1, 0, 1);
  drawBeam6(g, wx1 - 6, 22, wz1 - 1, wx1 - 14, 35, wz1 - 1, oakTimber, 'timber', 1, 0, 1);
  drawBeam6(g, wx0 + 5, 22, wz0 - 1, wx0 + 13, 35, wz0 - 1, oakTimber, 'timber', 1, 0, 1);
  drawBeam6(g, wx1 - 6, 22, wz0 - 1, wx1 - 14, 35, wz0 - 1, oakTimber, 'timber', 1, 0, 1);

  // ---------------------------------------------------------------------------
  // 3. Arched Dressed-Limestone Doorway (+Z, 1.45m W clear!), Steps & Interior
  // ---------------------------------------------------------------------------
  // Stone apron steps descending from threshold y=4 down to yard y=2
  fillBox(g, 28, 2, 77, 60, 4, 80, quoinStone, 'ashlar');
  fillBox(g, 26, 2, 81, 62, 3, 84, flagstone, 'ashlar');
  fillBox(g, 25, 2, 85, 63, 2, 87, flagstone, 'ashlar');

  // Arched limestone surround framing doorway opening (x = 30..58 -> 29 vox = 1.45m!)
  fillBox(g, 26, 4, wz1 - 1, 29, 36, wz1 + 2, quoinStone, 'ashlar');
  fillBox(g, 59, 4, wz1 - 1, 62, 36, wz1 + 2, quoinStone, 'ashlar');
  for (let x = 25; x <= 63; x += 1) {
    const dx = x - houseCX;
    const outerTop = Math.round(35 + Math.sqrt(Math.max(0, 19 * 19 - dx * dx)) * 0.72);
    const innerTop = Math.abs(dx) <= 14 ? Math.round(34 + Math.sqrt(Math.max(0, 14.5 * 14.5 - dx * dx)) * 0.56) : 0;
    if (Math.abs(dx) >= 15 && Math.abs(dx) <= 19) {
      fillBox(g, x, 34, wz1 - 1, x, outerTop, wz1 + 2, quoinStone, 'ashlar');
    } else if (Math.abs(dx) < 15) {
      fillBox(g, x, innerTop + 1, wz1 - 1, x, outerTop, wz1 + 2, quoinStone, 'ashlar');
    }
  }
  // Keystone accent above portal arch
  fillBox(g, houseCX - 2, 43, wz1, houseCX + 2, 49, wz1 + 3, quoinStone, 'ashlar');
  // Clear unobstructed portal straight through wall into cool creamery interior!
  g.clearBox(30, 5, wz1 - 6, 58, 37, wz1 + 6);
  for (let x = 30; x <= 58; x += 1) {
    const dx = x - houseCX;
    const archH = Math.round(34 + Math.sqrt(Math.max(0, 14.5 * 14.5 - dx * dx)) * 0.56);
    if (archH >= 38) g.clearBox(x, 38, wz1 - 6, x, archH, wz1 + 6);
  }
  // Swung-open heavy oak plank double doors tucked neatly behind reveal jambs
  fillBox(g, 28, 5, wz1 - 12, 29, 34, wz1 - 5, oakDeck, 'timber');
  fillBox(g, 59, 5, wz1 - 12, 60, 34, wz1 - 5, oakDeck, 'timber');
  fillBox(g, 28, 12, wz1 - 11, 29, 13, wz1 - 5, ironFn, 'iron');
  fillBox(g, 28, 27, wz1 - 11, 29, 28, wz1 - 5, ironFn, 'iron');
  fillBox(g, 59, 12, wz1 - 11, 60, 13, wz1 - 5, ironFn, 'iron');
  fillBox(g, 59, 27, wz1 - 11, 60, 28, wz1 - 5, ironFn, 'iron');

  // Interior dairy furnishings visible cleanly through open arched doorway
  // Central oak cheese-press frame + stacked golden aging rounds
  fillBox(g, 34, 5, 24, 56, 13, 33, oakTimber, 'timber');
  fillBox(g, 32, 14, 23, 58, 15, 34, oakDeck, 'timber');
  drawCheeseWheel(g, 38, 16, 28, 3.6, 5, cheeseGold, cheeseCream, 'glaze', true);
  drawCheeseWheel(g, 48, 16, 28, 3.4, 4, cheeseRedWax, cheeseCream, 'glaze', false);
  // Butter-churn barrel on rear-left interior floor
  fillCylinder(g, 24, 34, 5, 19, 4.0, oakDeck, 'timber');
  fillCylinder(g, 24, 34, 8, 9, 4.2, ironFn, 'iron');
  fillCylinder(g, 24, 34, 15, 16, 4.2, ironFn, 'iron');
  fillBox(g, 23, 20, 33, 25, 30, 35, oakTimber, 'timber');
  // Exposed oak interior ceiling tie-beams aligned with exterior wall framing
  fillBox(g, wx0 + 4, 48, 44, wx1 - 4, 50, 47, oakTimber, 'timber');
  // Warm interior glowing hearth lantern suspended solidly from oak ceiling beam
  drawHangingLantern(g, 44, 48, 44, 4, ironFn, 'iron', brassFn, hearthGlow, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Cellar Cooling Vents & Recessed Upper Windows (West & Rear Craft)
  // ---------------------------------------------------------------------------
  // Subterranean iron-barred cellar cooling vents on West (-X) and Rear (-Z) walls
  for (const vz of [28, 54]) {
    fillBox(g, wx0 - 1, 7, vz - 4, wx0 + 1, 14, vz + 4, quoinStone, 'ashlar');
    g.clearBox(wx0 - 2, 9, vz - 2, wx0 + 6, 12, vz + 2);
    fillBox(g, wx0 + 1, 9, vz - 2, wx0 + 2, 12, vz + 2, (x, y, z) => 0x26292f, 'iron');
    for (let bz = vz - 1; bz <= vz + 1; bz += 2) {
      fillBox(g, wx0 - 1, 9, bz, wx0 - 1, 12, bz, ironFn, 'iron');
    }
  }
  for (const vx of [28, 56]) {
    fillBox(g, vx - 4, 7, wz0 - 1, vx + 4, 14, wz0 + 1, quoinStone, 'ashlar');
    g.clearBox(vx - 2, 9, wz0 - 2, vx + 2, 12, wz0 + 6);
    fillBox(g, vx - 2, 9, wz0 + 1, vx + 2, 12, wz0 + 2, () => 0x26292f, 'iron');
    fillBox(g, vx, 9, wz0 - 1, vx, 12, wz0 - 1, ironFn, 'iron');
  }
  // Rear upper shuttered luminous window (glowing dairy warmth visible from behind!)
  fillBox(g, 37, 26, wz0 - 1, 51, 41, wz0 + 1, oakTimber, 'timber');
  g.clearBox(39, 28, wz0 - 1, 49, 39, wz0 + 1);
  fillBox(g, 39, 28, wz0 + 1, 49, 39, wz0 + 2, hearthGlow, 'emissive_rune');
  fillBox(g, 43, 28, wz0, 44, 39, wz0, oakTimber, 'timber');
  fillBox(g, 39, 33, wz0, 49, 34, wz0, oakTimber, 'timber');
  fillBox(g, 36, 25, wz0 - 2, 52, 26, wz0, quoinStone, 'ashlar');
  // Open oak shutters framing rear window
  fillBox(g, 33, 27, wz0 - 1, 36, 40, wz0, oakDeck, 'timber');
  fillBox(g, 52, 27, wz0 - 1, 55, 40, wz0, oakDeck, 'timber');

  // Glowing hearth lantern beside the front arched doorway!
  drawBracketLantern(g, 20, 32, wz1 + 1, 1, ironFn, 'iron', brassFn, hearthGlow, 'brass');

  // ---------------------------------------------------------------------------
  // 5. Steep Terracotta-Tile Gable Roof (ridge along Z) & Limestone Chimney
  // ---------------------------------------------------------------------------
  const ridgeTopY = 92;
  const eaveY = 48;
  // Front & rear cream plaster gable triangles
  for (let y = 52; y <= 88; y += 1) {
    const t = (y - 52) / 36;
    const hw = Math.round(32 * (1 - t));
    if (hw < 1) continue;
    fillBox(g, houseCX - hw, y, wz0, houseCX + hw, y, wz0 + 4, limePlaster, 'plaster');
    fillBox(g, houseCX - hw, y, wz1 - 4, houseCX + hw, y, wz1, limePlaster, 'plaster');
  }
  // Exposed oak loft gable beams & front glowing round attic dormer window
  fillBox(g, 22, 54, wz1 - 1, 66, 56, wz1 + 1, oakTimber, 'timber');
  fillBox(g, houseCX - 1, 56, wz1 - 1, houseCX + 1, 86, wz1 + 1, oakTimber, 'timber');
  fillBox(g, houseCX - 6, 61, wz1 - 1, houseCX + 6, 74, wz1 + 2, oakTimber, 'timber');
  g.clearBox(houseCX - 4, 63, wz1 + 1, houseCX + 4, 72, wz1 + 2);
  fillBox(g, houseCX - 4, 63, wz1, houseCX + 4, 72, wz1 + 1, hearthGlow, 'emissive_rune');
  fillBox(g, houseCX - 1, 63, wz1 + 2, houseCX, 72, wz1 + 2, oakTimber, 'timber');
  fillBox(g, houseCX - 4, 67, wz1 + 2, houseCX + 4, 68, wz1 + 2, oakTimber, 'timber');
  // Cheesecloth sun-drape banner hanging beneath front loft beam (6-connected!)
  fillBox(g, 27, 45, wz1 + 1, 35, 53, wz1 + 1, cheeseCloth, 'fabric');

  // Steep pitched terracotta roof slopes with overhanging oak rafters
  for (let z = wz0 - 4; z <= wz1 + 4; z += 1) {
    const isBarge = z <= wz0 - 2 || z >= wz1 + 2;
    for (let dx = 0; dx <= 38; dx += 1) {
      const sy = Math.round(ridgeTopY - dx * 1.16);
      if (sy < eaveY) continue;
      for (const sgn of [-1, 1]) {
        const rx = houseCX + sgn * dx;
        fillBox(g, rx, sy, z, rx, sy + 3, z, isBarge ? oakTimber : roofTile, isBarge ? 'timber' : 'tile');
        // Occasional mossy tuft clinging organically along north-west terracotta slope
        if (!isBarge && sgn < 0 && dx >= 10 && dx <= 30 && hash2(rx >> 2, z >> 2, 4211) > 0.78) {
          g.set(rx, sy + 4, z, ivyFn(rx, sy + 4, z), 'foliage');
        }
      }
    }
    // Overhanging exposed rafters underneath front/rear verges
    if ((z - wz0) % 10 === 0) {
      for (const sgn of [-1, 1]) {
        drawBeam6(g, houseCX + sgn * 32, 53, z, houseCX + sgn * 37, 48, z, oakTimber, 'timber', 1, 1, 1);
      }
    }
  }
  // Ornate stepped ridge crest tiles capping peak
  fillBox(g, houseCX - 2, ridgeTopY + 2, wz0 - 4, houseCX + 2, ridgeTopY + 5, wz1 + 4, quoinStone, 'ashlar');
  fillBox(g, houseCX - 1, ridgeTopY + 6, wz0 - 3, houseCX + 1, ridgeTopY + 6, wz1 + 3, roofTile, 'tile');
  // Small glowing attic vent on rear gable too
  fillBox(g, houseCX - 5, 62, wz0 - 1, houseCX + 5, 72, wz0 + 1, oakTimber, 'timber');
  g.clearBox(houseCX - 3, 64, wz0 - 1, houseCX + 3, 70, wz0);
  fillBox(g, houseCX - 3, 64, wz0, houseCX + 3, 70, wz0 + 1, hearthGlow, 'emissive_rune');

  // Dressed limestone creamery chimney on West roof slope reaching exact top y=107 (5.40m!)
  const chX0 = 16;
  const chX1 = 27;
  const chZ0 = 32;
  const chZ1 = 43;
  fillBox(g, chX0, 58, chZ0, chX1, 97, chZ1, limestone, 'stone');
  fillBox(g, chX0 - 1, 97, chZ0 - 1, chX1 + 1, 100, chZ1 + 1, quoinStone, 'ashlar');
  fillBox(g, chX0 + 1, 101, chZ0 + 1, chX1 - 1, 103, chZ1 - 1, roofTile, 'tile');
  // Terracotta twin chimney pots with even-odd aligned capstone pins reaching exact y=107
  fillCylinder(g, 20, 38, 102, 107, 2.2, roofTile, 'tile', 0.9);
  fillBox(g, 20, 106, 36, 21, 107, 37, quoinStone, 'ashlar');
  fillBox(g, 22, 106, 38, 23, 107, 39, quoinStone, 'ashlar');

  // ---------------------------------------------------------------------------
  // 6. Covered Lean-To Exterior Cheese-Aging Porch (+X side, x = 76..126)
  // ---------------------------------------------------------------------------
  const px1 = 124;
  const pz0 = 20;
  const pz1 = 88;
  // Elevated flagstone & timber deck apron beneath cheese porch
  fillBox(g, 76, 2, pz0, px1, 3, pz1, flagstone, 'ashlar');
  fillBox(g, 76, 3, pz0 + 1, px1 - 1, 3, pz1 - 1, oakDeck, 'timber');
  // Four sturdy oak porch columns seated on carved limestone plinths
  for (const lz of [pz0 + 2, 43, 65, pz1 - 3]) {
    fillBox(g, px1 - 4, 2, lz - 2, px1, 7, lz + 2, quoinStone, 'ashlar');
    fillBox(g, px1 - 3, 8, lz - 1, px1 - 1, 36, lz + 1, oakTimber, 'timber');
    // Sturdy angled knee braces upward into beam
    drawBeam6(g, px1 - 3, 29, lz, px1 - 10, 36, lz, oakTimber, 'timber', 1, 0, 1);
  }
  // Eave fascia header beam tying porch posts together
  fillBox(g, px1 - 3, 34, pz0, px1, 37, pz1, oakTimber, 'timber');

  // Sloped lean-to terracotta tile roof descending cleanly from main wall x=75..127
  for (let x = 75; x <= 127; x += 1) {
    const t = (x - 75) / 52;
    const ry = Math.round(52 - t * 17);
    fillBox(g, x, ry, pz0 - 2, x, ry + 2, pz1 + 2, roofTile, 'tile');
    if (x === 127) {
      fillBox(g, x, ry - 1, pz0 - 2, x, ry + 1, pz1 + 2, oakTimber, 'timber');
    }
  }
  // Exposed angled rafters beneath lean-to eaves
  for (const rz of [pz0, 38, 56, 72, pz1]) {
    drawBeam6(g, 76, 51, rz, 125, 34, rz, oakTimber, 'timber', 0, 1, 1);
  }

  // Hero exterior multi-tier timber cheese-aging racks stocked with waxed golden cheese wheels!
  const wheelStyles = [
    { r: 3.1, h: 4, rindFn: cheeseGold, pasteFn: cheeseCream, matKey: 'glaze', cut: false },
    { r: 2.7, h: 4, rindFn: cheeseRedWax, pasteFn: cheeseCream, matKey: 'glaze', cut: false },
    { r: 3.3, h: 5, rindFn: cheeseAmber, pasteFn: cheeseCream, matKey: 'glaze', cut: true },
    { r: 2.6, h: 3, rindFn: cheeseCream, pasteFn: cheeseGold, matKey: 'glaze', cut: false },
  ];
  drawCheeseAgingRack(g, 78, 4, 23, 88, 52, [8, 19, 30], oakTimber, wheelStyles);
  drawCheeseAgingRack(g, 78, 4, 56, 88, 82, [8, 19, 30], oakTimber, [...wheelStyles].reverse());

  // Cheese-monger tasting bench displaying sliced golden cheddar & linen-draped curd wheel
  fillBox(g, 95, 4, 28, 114, 15, 39, oakTimber, 'timber');
  g.clearBox(98, 4, 30, 111, 12, 37);
  fillBox(g, 94, 15, 27, 115, 16, 40, oakDeck, 'timber');
  drawCheeseWheel(g, 100, 17, 33, 3.6, 5, cheeseGold, cheeseCream, 'glaze', true);
  drawCheeseWheel(g, 109, 17, 33, 2.8, 4, cheeseRedWax, cheeseCream, 'glaze', false);
  fillBox(g, 96, 15, 40, 103, 18, 40, cheeseCloth, 'fabric');

  // Three gleaming dry brass milk-churns (fluidContainers, initialMass: 0!)
  drawBrassMilkChurn(g, 105, 4, 64, 14, 3.6, brassFn, ironFn, false);
  drawBrassMilkChurn(g, 114, 4, 60, 14, 3.6, brassFn, ironFn, true);
  drawBrassMilkChurn(g, 108, 4, 75, 12, 3.2, brassFn, ironFn, false);

  // Hanging brass dairy porch lantern suspended straight into lean-to rafter
  drawHangingLantern(g, 106, 41, 72, 4, ironFn, 'iron', brassFn, hearthGlow, 'brass');

  // ---------------------------------------------------------------------------
  // 7. West Courtyard Dry Spring-Rinse Basin, Cordwood Rack & Climbing Ivy
  // ---------------------------------------------------------------------------
  drawDryRectBasin(g, 11, 2, 82, 25, 92, 9, limestone, 'stone', quoinStone, 'ashlar', ironFn);
  // Small rear wooden milk-crate alcove & spare dry brass churns under back eaves
  fillBox(g, 18, 2, 9, 30, 8, 15, oakDeck, 'timber');
  fillBox(g, 33, 2, 10, 42, 7, 15, oakTimber, 'timber');
  drawBrassMilkChurn(g, 52, 2, 11, 11, 2.8, brassFn, ironFn, true);
  // Draped cream cheesecloth drying towel hanging cleanly from a wall bar on West side
  fillBox(g, 10, 29, 41, 11, 30, 50, oakTimber, 'timber');
  fillBox(g, 10, 19, 42, 10, 28, 49, cheeseCloth, 'fabric');
  // Climbing meadow ivy vines hugging West & front corner masonry
  for (const [vx, vy, vz, r] of [
    [11, 11, 76, 3.0], [10, 20, 75, 3.2], [11, 30, 74, 2.8], [12, 39, 73, 2.6],
    [76, 12, 18, 2.8], [75, 22, 16, 3.0],
  ]) {
    fillEllipsoid(g, vx, vy, vz, r, r * 0.9, r * 0.9, ivyFn, 'foliage');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_cellar_floor`,
      minX: -2.55,
      maxX: 0.15,
      minZ: -1.75,
      maxZ: 0.75,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_cheese_porch`,
      minX: 0.4,
      maxX: 2.8,
      minZ: -1.8,
      maxZ: 1.6,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_entry_steps`,
      minX: -2.15,
      maxX: -0.25,
      minZ: 1.0,
      maxZ: 1.65,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_meadow_path`,
      minX: -1.9,
      maxX: -0.5,
      minZ: 1.8,
      maxZ: 2.6,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishGranaryHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    rarityTier: RARITY_TIER,
    economyRole: ECONOMY_ROLE,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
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
  name: '晨星石砌乳酪窖坊',
  nameEn: 'Meadow Stone Cheese Dairy Cellar',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  rarityTier: RARITY_TIER,
  economyRole: ECONOMY_ROLE,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
