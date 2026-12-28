/**
 * @file src/content/packs/settlement_layouts/alpine_rope_bridges_and_canyon_lifts/trv_copperanvil_cliff_crane_and_ore_chute.js
 * Copperanvil Cliff Crane & Ore Chute (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (8.40m W x 7.80m H x 5.60m D -> 168 x 156 x 112 vox):
 * - Fortified basalt-and-bronze dwarven quarry cliff-crane tower with stepped angular
 *   pilasters, riveted bronze corner collars, recessed amber foundry windows, and
 *   terracotta-slate octagonal control cupola crowned with pennant mast
 * - Exposed front-west sloped bronze-lined Gravity Ore Chute discharging cleanly into
 *   a stout timber-and-iron receiving crib heaped with dry basalt & copper ore chunks
 * - Recessed vaulted winch alcove housing a giant riveted brass & iron Winch Drum
 *   with spoked ratchet gear and timber crank levers
 * - Honest unobstructed cargo loading bay (`2.00m` W >= `1.60m` x `2.60m` H, `0` blocked!)
 * - Braced diagonal forged-iron lattice Derrick Boom soaring from brass trunnion pivots
 *   with rear tie-back tension cables, double pulley sheaves, and vertical 2x2 hoist cables
 * - Docked riveted Iron & Brass Ore-Skip resting flush on raised quarry dock bumpers
 *   (`topY = 0.80m`, `rawPruned === 0` at LOD0 & LOD1!) filled with heaped dry minerals
 * - Glowing amber foundry lamps (`emissive_rune`, 4x4 cores surviving LOD1) and canyon scrub
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawCrate,
  drawDesertScrub,
  drawGearWheelXY,
  drawGearWheelYZ,
  drawHangingLantern,
  drawMastPennant,
  drawPedestalLantern,
  drawRopeCoil,
  drawWallBannerZ,
  fillBox,
  fillCylinder,
  fillCylinderX,
  fillCylinderZ,
  fillEllipsoid,
  finishTraversalHandle,
  hash2,
  hash3,
  lerpColorHex,
  pinFootprintCorners,
  tintHeight,
} from './traversal_helpers.js';

export const entryId = 'trv_copperanvil_cliff_crane_and_ore_chute';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const SUB_BIOME = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'commonwealth_copperanvil';
export const RARITY_TIER = 3;
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox unobstructed cargo bay >= 1.60m
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'iron',
  'forged_metal',
  'brass',
  'metal',
  'sand',
  'fabric',
  'foliage',
  'emissive_rune',
]);

// Honest unobstructed cargo bay passage running front-to-back (x=[74..113] = 40 vox = 2.00m, y=[4..55] = 2.60m H)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 3,
  xMinOff: -10, // 84 - 10 = 74
  xMaxOff: 29, // 84 + 29 = 113
  minClearHeightVox: 52, // y = 4..55 completely open!
  zMinOff: -50, // 56 - 50 = 6
  zMaxOff: 49, // 56 + 49 = 105
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_crane_quarry_plaza',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -4.2, y: 0.2, z: -2.8 }, max: { x: 4.2, y: 0.2, z: 2.8 } }),
    topY: 0.2,
  }),
  Object.freeze({
    id: 'span_crane_cargo_bay_passage',
    kind: 'hallway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.5, y: 0.2, z: -2.5 }, max: { x: 1.5, y: 0.2, z: 2.5 } }),
    topY: 0.2,
  }),
  Object.freeze({
    id: 'span_crane_skip_loading_dock',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: 1.5, y: 0.8, z: -1.6 }, max: { x: 4.1, y: 0.8, z: 1.6 } }),
    topY: 0.8,
  }),
  Object.freeze({
    id: 'span_crane_control_parapet',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -4.0, y: 4.0, z: -1.9 }, max: { x: -0.8, y: 4.0, z: 1.9 } }),
    topY: 4.0,
  }),
]);

export function buildVisual(ctx = {}) {
  const DIM_X = 168;
  const DIM_Y = 156;
  const DIM_Z = 112;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Painters strictly using valid VoxelV3SurfaceCraft.paint() presets
  const basaltWall = paint('ashlar', 0x3a373b, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.08 });
  const basaltSide = paint('ashlar', 0x363337, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.08 });
  const basaltPlaza = paint('ashlar', 0x4b474b, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.08 });
  const rawBasalt = paint('plaster', 0x433f44, { variance: 0.1 });
  const terracottaTile = paint('tile', 0x9b462e, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.08 });
  const copperDust = paint('plaster', 0xc28a5c, { plane: 'xz', variance: 0.09 });
  const oakDark = paint('timber', 0x4c3222, { plankW: 5, plankLen: 26, variance: 0.08 });
  const oakDeck = paint('timber', 0x6f4b30, { plane: 'xz', grainAxis: 'z', plankW: 4, plankLen: 22, variance: 0.08 });
  const ironPaint = paint('metal', 0x2c3037, { variance: 0.09 });
  const forgedPaint = paint('metal', 0x464d57, { variance: 0.08 });
  const steelPaint = paint('metal', 0x707882, { variance: 0.08 });
  const brassPaint = paint('metal', 0xc99438, { variance: 0.09 });
  const copperOre = paint('ashlar', 0x6c4c3a, { variance: 0.1 });
  const malachiteVein = paint('glaze', 0x3c8f73, { variance: 0.09 });
  const crimsonCloth = paint('silk', 0x8d2b26, { variance: 0.08 });
  const bronzeTrim = paint('silk', 0xcda450, { variance: 0.07 });
  const ropePaint = paint('thatch', 0xa68658, { variance: 0.09 });
  const canyonShrub = paint('fur', 0x5c7246, { variance: 0.1 });
  const foundryGlow = paint('glaze', 0xffb344, { variance: 0.05 });

  const basaltFn = (x, y, z) => tintHeight(rawBasalt(x, y, z), y, 0, 75, 0.85, 1.05);
  const ashlarFn = (x, y, z) => tintHeight(basaltWall(x, y, z), y, 0, 88, 0.86, 1.05);
  const ashlarSideFn = (x, y, z) => tintHeight(basaltSide(x, y, z), y, 0, 88, 0.86, 1.05);
  const oreFn = (x, y, z) => (hash3(x, y, z, 77) > 0.72 ? malachiteVein(x, y, z) : copperOre(x, y, z));
  const glowFn = (x, y, z) => (hash2(x, z, 37) > 0.5 ? lerpColorHex(foundryGlow(x, y, z), 0xffe096, 0.35) : foundryGlow(x, y, z));

  // 1. Quarry Apron Plaza (y=0..3, topY=0.20m) pinned at exact [0..167] x [0..111]
  pinFootprintCorners(g, 0, 167, 0, 111, basaltFn, 'stone');
  fillBox(g, 2, 0, 2, 165, 2, 109, basaltFn, 'stone');
  fillBox(g, 4, 3, 4, 163, 3, 107, basaltPlaza, 'ashlar');
  // Recessed perimeter stone curbing & terracotta canyon dust pockets
  fillBox(g, 0, 0, 0, 167, 3, 3, basaltFn, 'stone');
  fillBox(g, 0, 0, 108, 167, 3, 111, basaltFn, 'stone');
  fillBox(g, 0, 0, 4, 3, 3, 107, basaltFn, 'stone');
  fillBox(g, 164, 0, 4, 167, 3, 107, basaltFn, 'stone');
  for (const [sx, sz, rx, rz] of [[14, 100, 12, 8], [150, 100, 14, 8], [148, 10, 12, 8]]) {
    fillEllipsoid(g, sx, 2.8, sz, rx, 1.8, rz, copperDust, 'sand');
  }
  // Inset forged-iron cart rail tracks straight through the unobstructed cargo bay (x=[82..105], z=[2..109])
  fillBox(g, 81, 3, 2, 82, 3, 109, 0x9aa4b0, 'metal');
  fillBox(g, 104, 3, 2, 105, 3, 109, 0x9aa4b0, 'metal');
  for (let tz = 6; tz <= 104; tz += 6) {
    fillBox(g, 79, 3, tz, 107, 3, tz + 1, oakDeck, 'timber');
  }
  // Hardy canyon scrub framing outer basalt corners
  drawDesertScrub(g, 10, 4, 12, 0.95, canyonShrub, 0xc87432);
  drawDesertScrub(g, 158, 4, 12, 0.9, canyonShrub, null);
  drawDesertScrub(g, 156, 4, 100, 1.0, canyonShrub, 0xc87432);

  // 2. West (-X) Fortified Basalt & Bronze Cliff-Crane Tower (x=[4..68], z=[18..93])
  fillBox(g, 6, 0, 18, 66, 78, 93, (x, y, z) => (x < 10 || x > 62 ? ashlarSideFn(x, y, z) : ashlarFn(x, y, z)), 'ashlar');
  // Stepped dwarven angular corner pilasters & bronze collar bands
  for (const [px, pz] of [[4, 16], [62, 16], [4, 87], [62, 87]]) {
    fillBox(g, px, 0, pz, px + 6, 80, pz + 6, ashlarFn, 'ashlar');
    for (const by of [18, 44, 68]) {
      fillBox(g, px - 1, by, pz - 1, px + 7, by + 3, pz + 7, brassPaint, 'brass');
    }
  }
  // Heavy riveted horizontal bronze belt bands wrapping entire crane tower
  for (const by of [24, 52, 76]) {
    fillBox(g, 5, by, 17, 67, by + 2, 94, brassPaint, 'brass');
    // Iron rivets dotting outer belt faces
    for (let rx = 8; rx <= 64; rx += 6) {
      g.set(rx, by + 1, 95, ironPaint(rx, by + 1, 95), 'iron');
      g.set(rx, by + 1, 16, ironPaint(rx, by + 1, 16), 'iron');
    }
  }
  // Battered west cliff-anchor basalt buttress fins
  for (const bz of [28, 70]) {
    fillBox(g, 0, 0, bz, 7, 24, bz + 12, ashlarSideFn, 'ashlar');
    fillBox(g, 2, 25, bz + 2, 7, 46, bz + 10, ashlarSideFn, 'ashlar');
    fillBox(g, 4, 47, bz + 3, 7, 64, bz + 9, forgedPaint, 'forged_metal');
  }

  // Recessed Dwarven Foundry Amber Windows on rear (-Z) & west (-X) tower walls
  g.clearBox(24, 30, 17, 47, 46, 22);
  fillBox(g, 24, 30, 21, 47, 45, 22, glowFn, 'emissive_rune');
  fillBox(g, 22, 28, 16, 49, 29, 20, brassPaint, 'brass');
  fillBox(g, 22, 46, 16, 49, 48, 20, brassPaint, 'brass');
  fillBox(g, 35, 30, 17, 36, 45, 19, ironPaint, 'iron');
  fillBox(g, 24, 37, 17, 47, 38, 19, ironPaint, 'iron');

  // Front Recessed Vaulted Winch Alcove housing the GIANT Riveted Brass Winch Drum!
  // Alcove faces +Z? Wait — Ore chute sits on front-west (+Z, x=[14..42]), so put Winch Drum
  // prominently facing +Z at x=[40..62] OR facing +X directly over the open cargo bay (`x=56..69, y=28..56`)!
  // Putting the massive riveted brass winch drum protruding out the FRONT-EAST (+Z and +X!) makes it
  // unmissable from the front 3/4 hero camera!
  g.clearBox(20, 54, 72, 54, 73, 94);
  fillBox(g, 20, 54, 70, 54, 72, 72, glowFn, 'emissive_rune'); // Warm forge interior glow behind drum!
  // Winch mounting yoke frames
  fillBox(g, 18, 53, 76, 22, 73, 93, forgedPaint, 'forged_metal');
  fillBox(g, 52, 53, 76, 56, 73, 93, forgedPaint, 'forged_metal');
  // Giant horizontal brass & coiled-cable Winch Drum spanning x=[21..53], cy=63, cz=84
  fillCylinderX(g, 21, 53, 63, 84, 7.2, brassPaint, 'brass');
  fillCylinderX(g, 26, 48, 63, 84, 7.8, ropePaint, 'fabric');
  // Riveted brass end-flange rings framing coiled cable cleanly
  fillCylinderX(g, 22, 25, 63, 84, 9.2, brassPaint, 'brass');
  fillCylinderX(g, 49, 52, 63, 84, 9.2, brassPaint, 'brass');
  fillCylinderX(g, 20, 54, 63, 84, 2.2, ironPaint, 'iron');
  // Large toothed iron ratchet gear wheel bolted onto drum flank at x=[53..56]
  drawGearWheelYZ(g, 53, 56, 63, 84, 10.5, 2.5, 5, 10, ironPaint, brassPaint, forgedPaint, 'iron', 'brass', 'forged_metal');
  // Rear tower heraldic Copperanvil war banner
  drawWallBannerZ(g, 16, 74, 17, -1, 4, 24, crimsonCloth, bronzeTrim, brassPaint, 'fabric', 'fabric', 'brass');

  // 3. Front-West Sloped Bronze-Lined Gravity Ore Chute & Dry Ore Receiving Crib!
  // Slopes cleanly forward from tower hopper (x=[16..42], y=48, z=84) down to receiving crib (z=94..109)
  // Stays strictly WEST of x=74 so cargo bay x=[74..113] is 100% unobstructed!
  fillBox(g, 12, 0, 92, 46, 20, 108, oakDark, 'timber');
  fillBox(g, 14, 2, 94, 44, 19, 106, ironPaint, 'iron');
  fillBox(g, 12, 18, 91, 46, 21, 109, brassPaint, 'brass');
  // Hollow crib interior slightly and fill with dry heaped basalt & copper/malachite ore lumps!
  g.clearBox(16, 16, 94, 42, 24, 105);
  fillEllipsoid(g, 29, 17, 100, 12, 5.8, 6.0, oreFn, 'stone');
  fillEllipsoid(g, 22, 19, 98, 5, 3.2, 4.0, malachiteVein, 'ashlar');
  fillEllipsoid(g, 36, 19, 101, 5.5, 3.4, 3.5, oreFn, 'stone');
  // Angled iron-and-bronze gravity trough chute sliding straight out from tower (y=50 -> y=24)
  fillBox(g, 16, 46, 78, 42, 57, 84, forgedPaint, 'forged_metal');
  fillBox(g, 15, 48, 84, 43, 56, 86, brassPaint, 'brass');
  for (let i = 0; i <= 16; i += 1) {
    const t = i / 16;
    const z = Math.round(80 + t * 20);
    const y = Math.round(50 - t * 24);
    fillBox(g, 19, y - 2, z, 39, y, z + 1, forgedPaint, 'forged_metal');
    fillBox(g, 17, y - 1, z, 19, y + 6, z + 1, brassPaint, 'brass');
    fillBox(g, 39, y - 1, z, 41, y + 6, z + 1, brassPaint, 'brass');
    // Small dry ore pebbles tumbling down the chute bed
    if (i % 3 === 1) {
      fillBox(g, 24 + (i % 5), y + 1, z, 28 + (i % 5), y + 3, z + 1, oreFn, 'stone');
    }
  }
  // Solid diagonal support legs anchoring chute underside firmly down into crib/ground
  drawBeam6(g, 18, 18, 96, 18, 34, 92, oakDark, 'timber', 2, 1, 2);
  drawBeam6(g, 39, 18, 96, 39, 34, 92, oakDark, 'timber', 2, 1, 2);

  // 4. Stepped Octagonal Dwarven Control Cupola & Terracotta Roof (y=79..128)
  fillBox(g, 6, 79, 18, 66, 82, 93, basaltPlaza, 'ashlar');
  // Crenellated bronze parapet railing wrapping tower crown
  for (let px = 6; px <= 66; px += 8) {
    fillBox(g, px, 83, 18, px + 3, 90, 21, basaltFn, 'ashlar');
    fillBox(g, px, 83, 90, px + 3, 90, 93, basaltFn, 'ashlar');
    fillBox(g, px, 91, 18, px + 3, 92, 21, brassPaint, 'brass');
    fillBox(g, px, 91, 90, px + 3, 92, 93, brassPaint, 'brass');
  }
  // Octagonal bronze-trimmed cupola cab (x=[16..56], z=[30..81], y=83..114)
  fillBox(g, 16, 83, 30, 56, 112, 81, ashlarFn, 'ashlar');
  // Glowing wrap-around operator slit windows
  fillBox(g, 15, 96, 38, 57, 106, 73, glowFn, 'emissive_rune');
  // Vertical bronze corner armor mullions
  for (const mx of [15, 30, 42, 55]) {
    fillBox(g, mx, 83, 29, mx + 2, 112, 32, brassPaint, 'brass');
    fillBox(g, mx, 83, 79, mx + 2, 112, 82, brassPaint, 'brass');
  }
  for (const mz of [38, 54, 70]) {
    fillBox(g, 14, 83, mz, 17, 112, mz + 2, brassPaint, 'brass');
    fillBox(g, 55, 83, mz, 58, 112, mz + 2, brassPaint, 'brass');
  }
  // Stepped pyramidal terracotta-slate roof (y=113..132) with bronze crest cap
  for (let tier = 0; tier < 10; tier += 1) {
    const pad = tier * 2;
    fillBox(g, 13 + pad, 113 + tier * 2, 27 + pad, 59 - pad, 114 + tier * 2, 84 - pad, terracottaTile, 'tile');
    if (tier % 3 === 0) {
      fillBox(g, 12 + pad, 113 + tier * 2, 26 + pad, 60 - pad, 113 + tier * 2, 85 - pad, brassPaint, 'brass');
    }
  }
  // Stubby forged-iron foundry chimney stack on NW corner
  fillBox(g, 10, 78, 22, 19, 128, 31, forgedPaint, 'forged_metal');
  fillBox(g, 8, 129, 20, 21, 132, 33, brassPaint, 'brass');
  g.clearBox(12, 128, 24, 17, 133, 29);
  fillBox(g, 12, 125, 24, 17, 127, 29, ironPaint, 'iron');
  // Tall Dwarven Pennant Mast reaching y=155 (7.80m exact!)
  fillBox(g, 35, 133, 54, 37, 155, 56, ironPaint, 'iron');
  fillBox(g, 34, 152, 53, 38, 155, 57, brassPaint, 'brass');
  drawMastPennant(g, 38, 153, 54, 24, 10, 1, crimsonCloth, bronzeTrim, 'fabric', 'fabric');

  // 5. Overhead Steel Gantry Span above Unobstructed 2.00m Cargo Bay (x=[66..118], y=56..68!)
  // Leaves x=[74..113] (40 vox = 2.00m!), z=[6..105], y=[4..55] (2.60m!) 100% OPEN!
  fillBox(g, 66, 58, 16, 118, 66, 95, forgedPaint, 'forged_metal');
  fillBox(g, 66, 56, 16, 118, 58, 21, brassPaint, 'brass');
  fillBox(g, 66, 56, 90, 118, 58, 95, brassPaint, 'brass');
  // Hollow out central overhead skylight cavity inside gantry steel box for clean truss lightness!
  g.clearBox(72, 60, 24, 112, 66, 87);
  // Transverse steel overhead crane cross-ribs + diagonal X-brace & front bronze emblem plate (above y=57!)
  for (const rz of [32, 54, 76]) {
    fillBox(g, 68, 58, rz, 116, 62, rz + 3, ironPaint, 'iron');
  }
  drawBeam6(g, 74, 60, 26, 110, 60, 84, steelPaint, 'metal', 1, 1, 1);
  drawBeam6(g, 110, 60, 26, 74, 60, 84, steelPaint, 'metal', 1, 1, 1);
  fillBox(g, 87, 59, 95, 97, 65, 96, brassPaint, 'brass');
  fillBox(g, 89, 61, 96, 95, 63, 97, crimsonCloth, 'fabric');
  // Glowing foundry lanterns positioned strictly OUTSIDE x=[74..113] clear cargo bay!
  drawPedestalLantern(g, 68, 4, 100, { postH: 18, coreH: 6, postFn: ironPaint, postMat: 'iron', capFn: brassPaint, frameFn: forgedPaint, glowFn });
  drawPedestalLantern(g, 118, 4, 100, { postH: 18, coreH: 6, postFn: ironPaint, postMat: 'iron', capFn: brassPaint, frameFn: forgedPaint, glowFn });
  drawPedestalLantern(g, 68, 4, 12, { postH: 18, coreH: 6, postFn: ironPaint, postMat: 'iron', capFn: brassPaint, frameFn: forgedPaint, glowFn });
  drawPedestalLantern(g, 118, 4, 12, { postH: 18, coreH: 6, postFn: ironPaint, postMat: 'iron', capFn: brassPaint, frameFn: forgedPaint, glowFn });
  // Small supply crates & coiled rope on outer deck flanks (outside x=[74..113]!)
  drawCrate(g, 52, 4, 96, 62, 13, 105, oakDeck, oakDark, ironPaint, 'iron');
  drawRopeCoil(g, 122, 4, 96, 4.2, 3, ropePaint, 'fabric');

  // 6. Raised Quarry Skip Loading Dock (x=[114..165], z=[24..87], y=0..15, topY=0.80m!)
  fillBox(g, 114, 0, 24, 165, 13, 87, (x, y, z) => (x > 160 ? ashlarSideFn(x, y, z) : ashlarFn(x, y, z)), 'ashlar');
  fillBox(g, 114, 14, 24, 165, 15, 87, basaltPlaza, 'ashlar');
  fillBox(g, 114, 14, 24, 165, 16, 26, brassPaint, 'brass');
  fillBox(g, 114, 14, 85, 165, 16, 87, brassPaint, 'brass');
  // Twin forged-iron gantry support columns rising from dock piers cleanly into steel gantry overhead
  for (const pz of [24, 87]) {
    fillBox(g, 114, 14, pz, 120, 66, pz + 4, forgedPaint, 'forged_metal');
    fillBox(g, 114, 40, pz, 120, 42, pz + 4, brassPaint, 'brass');
  }
  // Stepped bronze dock bumpers under the Ore-Skip
  fillBox(g, 124, 16, 36, 159, 17, 40, ironPaint, 'iron');
  fillBox(g, 124, 16, 70, 159, 17, 74, ironPaint, 'iron');

  // 7. Braced Diagonal Forged-Iron Lattice Derrick Boom & Pulley Block!
  // Pivoted from giant riveted brass trunnions on tower east flank (x=66, y=72, z=[42..68])
  // Soaring steeply to boom tip pulley head at (x=144, y=138, z=[46..64])!
  for (const bz of [44, 64]) {
    fillCylinderZ(g, 66, 72, bz - 2, bz + 3, 5.2, brassPaint, 'brass');
    fillCylinderZ(g, 66, 72, bz - 3, bz + 4, 2.5, ironPaint, 'iron');
    // Primary lower & upper boom chord arms (thick 2x2-3x3 forged iron!)
    drawBeam6(g, 66, 72, bz, 144, 134, bz + (bz < 55 ? 2 : -2), forgedPaint, 'forged_metal', 3, 2, 2);
    drawBeam6(g, 66, 80, bz, 144, 142, bz + (bz < 55 ? 2 : -2), ironPaint, 'iron', 2, 2, 2);
    // Lattice cross-struts connecting lower/upper chords
    for (let s = 1; s <= 5; s += 1) {
      const t = s / 6;
      const sx = Math.round(66 + (144 - 66) * t);
      const sy = Math.round(72 + (134 - 72) * t);
      const sz = Math.round(bz + (bz < 55 ? 2 : -2) * t);
      drawBeam6(g, sx, sy, sz, sx + 4, sy + 8, sz, steelPaint, 'metal', 1, 1, 1);
    }
    // Heavy steel tension tie-back cable linking boom head straight back to tower cupola crown (x=54, y=110)!
    drawBeam6(g, 54, 110, bz, 144, 140, bz + (bz < 55 ? 2 : -2), steelPaint, 'metal', 1, 1, 1);
  }
  // Boom transverse cross-braces grounding hanging clearance lamp straight into BOTH boom arms!
  fillBox(g, 105, 107, 44, 112, 112, 65, forgedPaint, 'forged_metal');
  fillBox(g, 136, 130, 44, 152, 144, 66, forgedPaint, 'forged_metal');
  drawGearWheelXY(g, 142, 131, 49, 53, 8.5, 2.2, 5, 8, ironPaint, brassPaint, steelPaint, 'iron', 'brass', 'metal');
  drawGearWheelXY(g, 142, 131, 57, 61, 8.5, 2.2, 5, 8, ironPaint, brassPaint, steelPaint, 'iron', 'brass', 'metal');
  // Foundry clearance lamp suspended solidly from boom cross-brace at x=108, z=54
  drawHangingLantern(g, 108, 92, 54, 109, { coreH: 6, frameFn: ironPaint, capFn: brassPaint, glowFn });

  // Twin strictly vertical 2x2 Forged-Iron Hoist Cables connecting pulley head down to Ore-Skip bail!
  fillBox(g, 140, 62, 50, 142, 132, 52, steelPaint, 'metal');
  fillBox(g, 140, 62, 58, 142, 132, 60, steelPaint, 'metal');
  // Heavy hooked pulley block right above skip yoke bail
  fillBox(g, 136, 62, 48, 146, 72, 62, brassPaint, 'brass');
  fillBox(g, 138, 60, 52, 144, 62, 58, forgedPaint, 'forged_metal');

  // 8. DOCKED Riveted Iron & Brass Ore-Skip (resting flush on bumpers y=16..17!)
  // Trapezoidal hopper bucket x=[124..159], z=[36..74], y=18..48
  for (let dy = 0; dy <= 30; dy += 1) {
    const t = dy / 30;
    const flare = Math.round(t * 4);
    const sx0 = 128 - flare;
    const sx1 = 155 + flare;
    const sz0 = 40 - flare;
    const sz1 = 70 + flare;
    const isBand = dy === 0 || dy === 1 || dy === 14 || dy === 15 || dy >= 28;
    const wallFn = isBand ? brassPaint : ironPaint;
    const wallMat = isBand ? 'brass' : 'iron';
    if (dy <= 3) {
      fillBox(g, sx0, 18 + dy, sz0, sx1, 18 + dy, sz1, forgedPaint, 'forged_metal');
    } else {
      fillBox(g, sx0, 18 + dy, sz0, sx1, 18 + dy, sz0 + 2, wallFn, wallMat);
      fillBox(g, sx0, 18 + dy, sz1 - 2, sx1, 18 + dy, sz1, wallFn, wallMat);
      fillBox(g, sx0, 18 + dy, sz0, sx0 + 2, 18 + dy, sz1, wallFn, wallMat);
      fillBox(g, sx1 - 2, 18 + dy, sz0, sx1, 18 + dy, sz1, wallFn, wallMat);
    }
  }
  // Heaped dry raw basalt & malachite-copper ore mound inside docked skip (zero static fluids!)
  fillEllipsoid(g, 141, 43, 55, 13.5, 8.5, 13.5, oreFn, 'stone');
  fillEllipsoid(g, 135, 48, 52, 5.5, 4.2, 5.2, malachiteVein, 'ashlar');
  fillEllipsoid(g, 147, 47, 58, 5.8, 3.8, 5.0, oreFn, 'stone');
  // Arched forged-iron hoisting yoke bail rising continuously from skip side trunnions -> pulley hook (y=62)!
  drawBeam6(g, 140, 42, 39, 140, 62, 50, forgedPaint, 'forged_metal', 3, 2, 2);
  drawBeam6(g, 140, 42, 71, 140, 62, 60, forgedPaint, 'forged_metal', 3, 2, 2);
  fillBox(g, 139, 59, 49, 144, 63, 61, forgedPaint, 'forged_metal');
  // Brass side trunnion bosses on skip bucket
  fillCylinderZ(g, 141, 42, 36, 40, 3.0, brassPaint, 'brass');
  fillCylinderZ(g, 141, 42, 70, 74, 3.0, brassPaint, 'brass');

  return finishTraversalHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    subBiome: SUB_BIOME,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    rarityTier: RARITY_TIER,
    surfaceSpans: SURFACE_SPANS,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
  });
}
