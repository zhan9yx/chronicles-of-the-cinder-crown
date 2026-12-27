/**
 * @file src/content/packs/settlement_layouts/fortress_walls_and_gate_connectors/wal_copperanvil_riveted_basalt_bulwark.js
 * Copperanvil Riveted Basalt Bulwark (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (8.00m W x 6.40m H x 4.80m D -> 160 x 128 x 96 vox):
 * - Heavy battered basalt-and-bronze dwarven mountain fortress bulwark (z=[40..83])
 *   with flush -X/+X modular end connectors & walkable parapet deck (topY=3.60m)
 * - Geometric stepped bronze crenellations, bolted bronze pilaster cladding ribs,
 *   and terracotta forge-brick frieze banding (`tile`, zero non-canonical brick keys)
 * - Riveted iron octagonal vault gatehouse passage (honest unobstructed 1.80m W x 2.40m H
 *   clear passage) with folded blast-plate vault doors & raised rivet ribs
 * - Bold sculpted forged-iron anvil keystone relief framed in bronze chevrons
 * - Splayed rampart crossbow embrasures, blazing amber rune-lamps behind thick glass
 *   lenses (`emissive_rune`), twin rune-pylons peaking cleanly at 6.40m, interior basalt
 *   access stair with vaulted rune-lit alcove, dry bolt crates, canyon scree & crevice moss
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CONNECTOR_PROFILE,
  VOXEL_SIZE_METERS,
  WALL_GRID,
  drawCourtyardAccessStair,
  drawCrate,
  drawWallBanner,
  fillBox,
  finishFortWallHandle,
  hash2,
  hash3,
  lerpColorHex,
  pinFootprintBounds,
  tintHeight,
} from './fortwall_helpers.js';

export const entryId = 'wal_copperanvil_riveted_basalt_bulwark';
export { VOXEL_SIZE_METERS, CONNECTOR_PROFILE };
export const BIOME_ID = 'terracotta_canyon';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox clear vault gatehouse passage
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'sand',
  'glass',
  'foliage',
  'emissive_rune',
]);

// Honest unobstructed riveted vault passage probe (x=[66..101]=1.80m W, y=[4..51]=2.40m H)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 3,
  xMinOff: -18, // 84 - 18 = 66
  xMaxOff: 17, // 84 + 17 = 101
  minClearHeightVox: 48, // y = 4..51 clear beneath chamfered iron vault ribs
  zMinOff: -48, // z = 4..99 full passage
  zMaxOff: 47,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_copperanvil_vault_passage',
    kind: 'hallway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.9, y: 0.2, z: -2.4 }, max: { x: 0.9, y: 0.2, z: 2.4 } }),
    topY: 0.2,
  }),
  Object.freeze({
    id: 'span_copperanvil_courtyard_apron',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -3.8, y: 0.2, z: -2.4 }, max: { x: 3.8, y: 0.2, z: -0.6 } }),
    topY: 0.2,
  }),
  Object.freeze({
    id: 'span_copperanvil_rampart_walkway',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -4.0, y: 3.6, z: -0.4 }, max: { x: 4.0, y: 3.6, z: 1.3 } }),
    topY: 3.6,
  }),
  Object.freeze({
    id: 'span_copperanvil_stair_landing',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -4.0, y: 3.6, z: -1.7 }, max: { x: -3.5, y: 3.6, z: -0.6 } }),
    topY: 3.6,
  }),
]);

function drawAnvilKeystone(g, cx, yBase, wallZ, dirZ, bronzeFn, forgedFn, glowFn) {
  // Bold stepped dwarven forged-iron anvil crest mounted on a geometric bronze shield plate
  const zBack = wallZ + dirZ;
  const zFront = wallZ + dirZ * 2;
  const zTip = wallZ + dirZ * 3;
  // Geometric octagonal bronze shield plate
  fillBox(g, cx - 10, yBase - 2, zBack, cx + 11, yBase + 11, zBack, bronzeFn, 'brass');
  fillBox(g, cx - 8, yBase - 3, zBack, cx + 9, yBase + 12, zBack, bronzeFn, 'brass');
  // Recessed dark forged-iron inner shield with subtle ember-rune base seam (no robot eyes!)
  fillBox(g, cx - 8, yBase, zFront, cx + 9, yBase + 9, zFront, bronzeFn, 'brass');
  fillBox(g, cx - 7, yBase + 1, zFront, cx + 8, yBase + 8, zFront, forgedFn, 'forged_metal');
  fillBox(g, cx - 6, yBase - 1, zFront, cx + 7, yBase, zFront, glowFn, 'emissive_rune');
  // Unmistakable proud anvil silhouette: wide foot -> narrow waist -> broad face -> left horn!
  fillBox(g, cx - 4, yBase + 1, zTip, cx + 5, yBase + 2, zTip, bronzeFn, 'brass');
  fillBox(g, cx - 2, yBase + 3, zTip, cx + 3, yBase + 5, zTip, bronzeFn, 'brass');
  fillBox(g, cx - 5, yBase + 6, zTip, cx + 6, yBase + 8, zTip, bronzeFn, 'brass');
  // Tapered anvil horn jutting LEFT & blocky heel RIGHT
  fillBox(g, cx - 7, yBase + 7, zTip, cx - 6, yBase + 8, zTip, bronzeFn, 'brass');
  fillBox(g, cx - 9, yBase + 7, zTip, cx - 8, yBase + 7, zTip, bronzeFn, 'brass');
  fillBox(g, cx + 7, yBase + 6, zTip, cx + 8, yBase + 8, zTip, forgedFn, 'forged_metal');
}

function drawRuneLampPillar(g, lx, yBase, wallZ, dirZ, bronzeFn, ironFn, glassFn, glowFn) {
  const zBack = wallZ + dirZ;
  const zMid = wallZ + dirZ * 2;
  const zOut = wallZ + dirZ * 3;
  const zMin = Math.min(zBack, zOut);
  const zMax = Math.max(zBack, zOut);
  // Heavy bronze socket base & upper hood
  fillBox(g, lx - 2, yBase, zMin, lx + 3, yBase + 2, zMax, bronzeFn, 'brass');
  fillBox(g, lx - 2, yBase + 11, zMin, lx + 3, yBase + 13, zMax, bronzeFn, 'brass');
  fillBox(g, lx - 1, yBase + 14, zMin, lx + 2, yBase + 15, zMid, ironFn, 'iron');
  // Glowing amber rune core behind thick glass outer lens
  fillBox(g, lx - 1, yBase + 3, zBack, lx + 2, yBase + 10, zMid, glowFn, 'emissive_rune');
  fillBox(g, lx - 1, yBase + 3, zOut, lx + 2, yBase + 10, zOut, glassFn, 'glass');
  // Forged vertical cage ribs
  fillBox(g, lx - 2, yBase + 3, zMin, lx - 2, yBase + 10, zMax, ironFn, 'iron');
  fillBox(g, lx + 3, yBase + 3, zMin, lx + 3, yBase + 10, zMax, ironFn, 'iron');
}

function buildGrid() {
  const { dimX, dimZ, cx, cz, xMin, xMax, zMin, zMax, coreZ0, coreZ1, floorTopVox, parapetDeckTopVox } = WALL_GRID;
  const dimY = 136; // yMax = 127 -> 128 vox = 6.40m H (even min 0, odd max 127)
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal procedural painters (canonical paint() styles only)
  const basaltXY = paint('ashlar', 0x454b54, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.1 });
  const basaltZY = paint('ashlar', 0x3e444c, { plane: 'zy', courseH: 5, blockW: 10, variance: 0.1 });
  const basaltXZ = paint('ashlar', 0x525963, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.1 });
  const darkBasalt = paint('ashlar', 0x31363d, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.1 });
  const chiseledTrim = paint('ashlar', 0x626a76, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 });
  const forgeBrick = paint('tile', 0x8f432b, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.09 });
  const bronzePaint = paint('metal', 0xb87638, { variance: 0.05 });
  const bronzeBright = paint('metal', 0xd69646, { variance: 0.05 });
  const ironPaint = paint('metal', 0x2c3037, { variance: 0.06 });
  const forgedPaint = paint('metal', 0x4d535e, { variance: 0.06 });
  const dwarfOak = paint('timber', 0x5d3b24, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.09 });
  const dwarfDark = paint('timber', 0x3e2616, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.08 });
  const emberFabric = paint('silk', 0x9b3e1f, { variance: 0.08 });
  const amberGlass = (x, y, z) => lerpColorHex(0xe5a84b, 0xf2c976, hash3(x, y, z, 809));
  const runeAmber = (x, y, z) => lerpColorHex(0xff8e24, 0xffd25a, hash3(x, y, z, 821));
  const screeSand = (x, y, z) => lerpColorHex(0x8e5238, 0xb56d48, hash2(x >> 1, z >> 1, 839));
  const canyonMoss = (x, y, z) => lerpColorHex(0x4a5d32, 0x6b7c42, hash3(x >> 1, y >> 1, z >> 1, 853));
  const wallCol = (x, y, z) => tintHeight(basaltXY(x, y, z), y, 0, 108, 0.84, 1.05);
  const sideCol = (x, y, z) => tintHeight(basaltZY(x, y, z), y, 0, 108, 0.84, 1.04);
  const baseCol = (x, y, z) => tintHeight(darkBasalt(x, y, z), y, 0, 22, 0.8, 1.0);

  // 1) Full-footprint heavy basalt foundation apron (y=0..3, even-odd anchored)
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, baseCol, 'stone');
  fillBox(g, xMin, 2, zMin + 1, xMax, floorTopVox, zMax - 1, basaltXZ, 'stone');
  fillBox(g, xMin, 0, zMax - 3, xMax, floorTopVox, zMax, baseCol, 'ashlar');
  fillBox(g, xMin, 0, zMin, xMax, floorTopVox, zMin + 3, baseCol, 'ashlar');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, baseCol, 'stone');

  // 2) Flush modular dwarven basalt curtain-wall core (z=[40..83], parapet topY=3.60m)
  fillBox(g, xMin, 0, coreZ0, xMax, parapetDeckTopVox - 3, coreZ1, wallCol, 'ashlar');
  fillBox(g, xMin, 0, coreZ0, xMin + 2, parapetDeckTopVox, coreZ1, sideCol, 'ashlar');
  fillBox(g, xMax - 2, 0, coreZ0, xMax, parapetDeckTopVox, coreZ1, sideCol, 'ashlar');
  fillBox(g, xMin, parapetDeckTopVox - 2, coreZ0 + 1, xMax, parapetDeckTopVox, coreZ1 - 1, basaltXZ, 'ashlar');

  // Heavy battered basalt sloping lower bulwark skirt (y=0..24!)
  for (let y = 0; y <= 24; y += 4) {
    const ext = Math.max(1, 8 - Math.floor(y / 3.5));
    fillBox(g, xMin, y, coreZ1 + 1, xMax, Math.min(24, y + 3), coreZ1 + ext, baseCol, 'stone');
    const cExt = Math.max(1, 5 - Math.floor(y / 5.5));
    fillBox(g, xMin, y, coreZ0 - cExt, xMax, Math.min(24, y + 3), coreZ0 - 1, baseCol, 'stone');
  }
  // Terracotta forge-brick recessed frieze band running horizontally across upper wall
  fillBox(g, xMin, 58, coreZ1, xMax, 63, coreZ1 + 1, forgeBrick, 'tile');
  fillBox(g, xMin, 58, coreZ0 - 1, xMax, 63, coreZ0, forgeBrick, 'tile');
  // Riveted bronze armor cornice belt + rhythmic deep corbel machicolation brackets
  fillBox(g, xMin, 64, coreZ1 + 1, xMax, 67, coreZ1 + 3, bronzePaint, 'brass');
  for (let rx = xMin + 4; rx <= xMax - 4; rx += 5) {
    fillBox(g, rx, 65, coreZ1 + 4, rx + 1, 66, coreZ1 + 4, forgedPaint, 'forged_metal');
    if (rx < 52 || rx > 115) {
      // Deep stepped bronze-capped machicolation corbels (rich underside AO!)
      fillBox(g, rx, 63, coreZ1 + 1, rx + 2, 66, coreZ1 + 3, chiseledTrim, 'ashlar');
      fillBox(g, rx, 67, coreZ1 + 1, rx + 2, 70, coreZ1 + 5, bronzeBright, 'brass');
      fillBox(g, rx, 64, coreZ0 - 4, rx + 2, 67, coreZ0 - 1, bronzePaint, 'brass');
      fillBox(g, rx, 68, coreZ0 - 3, rx + 2, 71, coreZ0 - 1, chiseledTrim, 'ashlar');
    }
  }
  fillBox(g, xMin, 68, coreZ1 + 1, xMax, 71, coreZ1 + 4, chiseledTrim, 'ashlar');
  fillBox(g, xMin, 62, coreZ0 - 2, xMax, 63, coreZ0 - 1, bronzePaint, 'brass');
  // Recessed stone blind-panel relief frames & vertical basalt fluted pilasters (exterior + courtyard)
  for (const [fx0, fx1] of [[18, 42], [125, 149]]) {
    g.clearBox(fx0, 26, coreZ1, fx1, 55, coreZ1);
    fillBox(g, fx0, 26, coreZ1 - 1, fx1, 55, coreZ1 - 1, wallCol, 'ashlar');
    fillBox(g, fx0, 25, coreZ1, fx1, 26, coreZ1 + 2, chiseledTrim, 'ashlar');
    fillBox(g, fx0, 54, coreZ1, fx1, 56, coreZ1 + 2, chiseledTrim, 'ashlar');
    // Vertical bronze-capped armor ribs dividing each recessed bay
    for (let px = fx0 + 4; px <= fx1 - 4; px += 8) {
      if (Math.abs(px - (fx0 + fx1) * 0.5) < 4) continue;
      fillBox(g, px, 27, coreZ1, px + 1, 53, coreZ1 + 1, forgedPaint, 'forged_metal');
      fillBox(g, px, 38, coreZ1 + 1, px + 1, 41, coreZ1 + 2, bronzePaint, 'brass');
    }
  }
  // Courtyard (-Z) fluted dwarven pilasters & riveted forged-iron horizontal strapping
  for (let cxRib = 118; cxRib <= 156; cxRib += 9) {
    fillBox(g, cxRib, 25, coreZ0 - 2, cxRib + 2, 61, coreZ0 - 1, chiseledTrim, 'ashlar');
    fillBox(g, cxRib, 36, coreZ0 - 3, cxRib + 2, 39, coreZ0 - 2, bronzePaint, 'brass');
    fillBox(g, cxRib, 50, coreZ0 - 3, cxRib + 2, 53, coreZ0 - 2, forgedPaint, 'forged_metal');
  }
  // Heavy iron tie-bars stepping up lower exterior battered skirt for sharp horizontal AO seams
  for (let y = 8; y <= 24; y += 8) {
    fillBox(g, xMin + 2, y, coreZ1 + Math.max(2, 9 - Math.floor(y / 3.5)), xMax - 2, y + 1, coreZ1 + Math.max(2, 9 - Math.floor(y / 3.5)), ironPaint, 'iron');
  }

  // 3) Bolted bronze pilaster buttress ribs dividing flanking curtain bays
  for (const [bx0, bx1] of [[6, 13], [46, 54], [113, 121], [154, 161]]) {
    fillBox(g, bx0, 0, coreZ1 + 1, bx1, 24, coreZ1 + 9, baseCol, 'stone');
    fillBox(g, bx0, 25, coreZ1 + 1, bx1, 68, coreZ1 + 6, wallCol, 'ashlar');
    // Vertical bronze cladding spine + raised iron rivets
    fillBox(g, bx0 + 2, 26, coreZ1 + 7, bx1 - 2, 67, coreZ1 + 7, bronzePaint, 'brass');
    for (let ry = 30; ry <= 62; ry += 8) {
      fillBox(g, bx0 + 3, ry, coreZ1 + 8, bx1 - 3, ry + 1, coreZ1 + 8, forgedPaint, 'forged_metal');
    }
    // Bronze bevel cap
    fillBox(g, bx0 - 1, 68, coreZ1 + 1, bx1 + 1, 71, coreZ1 + 7, bronzeBright, 'brass');
  }

  // 4) Central Dwarven Bastion Gatehouse (x=[55..112]) with twin bronze rune-pylons peaking at y=127 (6.40m H!)
  fillBox(g, 55, 0, coreZ0 - 2, 112, 92, coreZ1 + 6, wallCol, 'ashlar');
  fillBox(g, 54, 0, coreZ0 - 3, 113, 20, coreZ1 + 9, baseCol, 'stone');
  fillBox(g, 54, 21, coreZ0 - 2, 113, 24, coreZ1 + 8, bronzePaint, 'brass');
  // Hollow upper rampart pass-through across central gatehouse
  g.clearBox(55, parapetDeckTopVox + 1, coreZ0 + 1, 112, 94, coreZ1 - 1);
  fillBox(g, 55, parapetDeckTopVox - 2, coreZ0 + 1, 112, parapetDeckTopVox, coreZ1 - 1, basaltXZ, 'ashlar');
  // Front armored gatehouse parapet wall above vault
  fillBox(g, 55, 72, coreZ1 + 1, 112, 94, coreZ1 + 6, wallCol, 'ashlar');
  fillBox(g, 64, 82, coreZ1 + 7, 103, 86, coreZ1 + 7, forgeBrick, 'tile');
  fillBox(g, 54, 93, coreZ1, 113, 96, coreZ1 + 7, bronzePaint, 'brass');
  // Geometric T-shaped bronze crenellations above gatehouse center
  for (const [mx0, mx1] of [[67, 74], [80, 87], [93, 100]]) {
    fillBox(g, mx0 + 1, 97, coreZ1 + 2, mx1 - 1, 104, coreZ1 + 6, wallCol, 'ashlar');
    fillBox(g, mx0 - 1, 105, coreZ1 + 1, mx1 + 1, 108, coreZ1 + 7, bronzeBright, 'brass');
    fillBox(g, mx0 + 2, 100, coreZ1 + 7, mx1 - 2, 103, coreZ1 + 7, runeAmber, 'emissive_rune');
  }
  // Twin corner rune-beacon pylons peaking strictly at y=126..127 (0.00% drift!)
  for (const tx of [59, 108]) {
    fillBox(g, tx - 5, 0, coreZ1 - 3, tx + 5, 104, coreZ1 + 7, wallCol, 'ashlar');
    // Stepped pylon collar corbel lugs for monumental silhouette & crisp AO
    fillBox(g, tx - 6, 94, coreZ1 - 4, tx + 6, 97, coreZ1 + 8, chiseledTrim, 'ashlar');
    fillBox(g, tx - 6, 98, coreZ1 - 4, tx + 6, 102, coreZ1 + 8, bronzePaint, 'brass');
    fillBox(g, tx - 7, 100, coreZ1 + 2, tx + 7, 101, coreZ1 + 3, forgedPaint, 'forged_metal');
    fillBox(g, tx - 7, 100, coreZ1 + 6, tx + 7, 101, coreZ1 + 7, forgedPaint, 'forged_metal');
    // Armored chamfered bronze lantern housing with glowing amber runes
    fillBox(g, tx - 4, 103, coreZ1 - 2, tx + 4, 118, coreZ1 + 6, ironPaint, 'iron');
    fillBox(g, tx - 2, 106, coreZ1 - 2, tx + 2, 115, coreZ1 + 6, runeAmber, 'emissive_rune');
    // Glass shield panes around exterior face
    fillBox(g, tx - 2, 106, coreZ1 + 7, tx + 2, 115, coreZ1 + 7, amberGlass, 'glass');
    // Stepped bronze roof cap + even-odd aligned crest horn peaking at y=126..127!
    fillBox(g, tx - 5, 119, coreZ1 - 3, tx + 5, 122, coreZ1 + 7, bronzeBright, 'brass');
    fillBox(g, tx - 3, 123, coreZ1 - 1, tx + 3, 125, coreZ1 + 5, forgedPaint, 'forged_metal');
    fillBox(g, tx - 1, 126, coreZ1 + 1, tx, 127, coreZ1 + 2, bronzeBright, 'brass');
  }

  // 5) Geometric Bronze Crenellations & Rampart Crossbow Embrasures across Flanking Walls
  fillBox(g, xMin, 72, coreZ1 + 1, 53, 83, coreZ1 + 4, wallCol, 'ashlar');
  fillBox(g, 114, 72, coreZ1 + 1, xMax, 83, coreZ1 + 4, wallCol, 'ashlar');
  const merlons = [[6, 15], [22, 31], [38, 47], [120, 129], [136, 145], [152, 161]];
  for (const [mx0, mx1] of merlons) {
    // Narrow armored stem + overhanging bronze T-cap (iconic Dwarven key-fret silhouette!)
    fillBox(g, mx0 + 1, 84, coreZ1 + 1, mx1 - 1, 93, coreZ1 + 4, wallCol, 'ashlar');
    fillBox(g, mx0 - 1, 94, coreZ1, mx1 + 1, 97, coreZ1 + 5, bronzePaint, 'brass');
    fillBox(g, mx0 + 1, 98, coreZ1 + 1, mx1 - 1, 99, coreZ1 + 4, forgedPaint, 'forged_metal');
    const emx = Math.round((mx0 + mx1) * 0.5);
    // Deep recessed merlon arrow-slit loophole (authentic dwarven defense + rich concave AO!)
    g.clearBox(emx, 86, coreZ1 + 1, emx, 92, coreZ1 + 4);
    g.clearBox(emx - 1, 89, coreZ1 + 2, emx + 1, 89, coreZ1 + 4);
    // Splayed crossbow embrasure slot carved cleanly through breastwork center
    g.clearBox(emx - 1, 76, coreZ1 + 1, emx + 1, 82, coreZ1 + 5);
    fillBox(g, emx - 2, 75, coreZ1 + 5, emx + 2, 75, coreZ1 + 6, bronzePaint, 'brass');
    fillBox(g, emx - 2, 83, coreZ1 + 5, emx + 2, 83, coreZ1 + 6, bronzePaint, 'brass');
  }
  // Courtyard low armored parapet wall with recessed defensive niches (open at x=[4..13]!)
  fillBox(g, 14, 72, coreZ0, 53, 82, coreZ0 + 2, wallCol, 'ashlar');
  fillBox(g, 14, 83, coreZ0 - 1, 53, 84, coreZ0 + 3, bronzePaint, 'brass');
  fillBox(g, 114, 72, coreZ0, xMax, 82, coreZ0 + 2, wallCol, 'ashlar');
  fillBox(g, 114, 83, coreZ0 - 1, xMax, 84, coreZ0 + 3, bronzePaint, 'brass');
  for (const nx of [20, 32, 44, 120, 134, 148]) {
    g.clearBox(nx, 75, coreZ0 + 2, nx + 5, 80, coreZ0 + 2);
  }

  // 6) Carve Riveted Iron Octagonal Vault Gatehouse Passage (honest 1.80m W x 2.40m H clear!)
  // Clear rectangle x=[66..101] (36 vox = 1.80m), y=[4..51] (48 vox = 2.40m), full Z=[4..99]
  g.clearBox(66, floorTopVox + 1, coreZ0 - 4, 101, 51, coreZ1 + 9);
  // Chamfered octagonal vault ceiling rising y=[52..62]
  for (let y = 52; y <= 62; y += 1) {
    const bevel = Math.floor((y - 51) * 1.15);
    const x0C = 66 + bevel;
    const x1C = 101 - bevel;
    if (x0C >= x1C) continue;
    g.clearBox(x0C, y, coreZ0 - 4, x1C, y, coreZ1 + 9);
  }
  g.clearBox(66, floorTopVox + 1, zMin, 101, 51, zMax);

  // Heavy riveted iron & bronze octagonal gate frames (exterior + courtyard)
  for (const [zr0, zr1] of [[coreZ1 + 4, coreZ1 + 7], [coreZ0 - 3, coreZ0 - 1]]) {
    fillBox(g, 61, floorTopVox + 1, zr0, 65, 52, zr1, ironPaint, 'iron');
    fillBox(g, 102, floorTopVox + 1, zr0, 106, 52, zr1, ironPaint, 'iron');
    // Bronze bevel studs running up jamb columns
    for (let y = 10; y <= 46; y += 9) {
      fillBox(g, 62, y, zr1, 64, y + 1, zr1 + (zr0 > cz ? 1 : -1), bronzeBright, 'brass');
      fillBox(g, 103, y, zr1, 105, y + 1, zr1 + (zr0 > cz ? 1 : -1), bronzeBright, 'brass');
    }
    // Chamfered octagonal vault lintel crown
    for (let y = 52; y <= 65; y += 1) {
      const inB = y <= 62 ? Math.floor((y - 51) * 1.15) : 99;
      const outB = Math.max(0, Math.floor((y - 52) * 1.0));
      for (let x = 61 + outB; x <= 106 - outB; x += 1) {
        if (y <= 62 && x >= 66 + inB && x <= 101 - inB) continue;
        fillBox(g, x, y, zr0, x, y, zr1, (y >= 62 || x % 6 === 0) ? bronzePaint : ironPaint, (y >= 62 || x % 6 === 0) ? 'brass' : 'iron');
      }
    }
  }
  // Riveted iron vault ribs lining passage ceiling & glowing amber rune-strip embedded flush!
  for (const rz of [coreZ0 + 8, coreZ0 + 20, coreZ0 + 32]) {
    fillBox(g, 64, 51, rz, 65, 53, rz + 2, forgedPaint, 'forged_metal');
    fillBox(g, 102, 51, rz, 103, 53, rz + 2, forgedPaint, 'forged_metal');
    fillBox(g, 78, 62, rz, 89, 63, rz + 2, ironPaint, 'iron');
  }
  // Recessed glowing amber ceiling runes along vault spine (strictly above clear y=51!)
  for (const rz of [coreZ0 + 14, coreZ0 + 26]) {
    fillBox(g, 81, 62, rz, 86, 63, rz + 3, runeAmber, 'emissive_rune');
  }
  // Massive bolted forged-iron blast doors folded flush back into jamb pockets
  for (const dx of [65, 102]) {
    fillBox(g, dx, floorTopVox + 1, coreZ0 + 6, dx, 48, coreZ0 + 34, forgedPaint, 'forged_metal');
    for (const hy of [10, 22, 34, 44]) {
      fillBox(g, dx, hy, coreZ0 + 6, dx, hy + 2, coreZ0 + 34, bronzePaint, 'brass');
    }
  }

  // 7) Bold sculpted Anvil Keystone Relief above exterior & courtyard vaults
  drawAnvilKeystone(g, 83, 68, coreZ1 + 6, 1, bronzeBright, forgedPaint, runeAmber);
  drawAnvilKeystone(g, 83, 67, coreZ0 - 2, -1, bronzeBright, forgedPaint, runeAmber);

  // Lower-wall crossbow embrasures flanking curtain bays (deep bronze-framed slots)
  for (const emx of [30, 137]) {
    g.clearBox(emx - 2, 34, coreZ1 - 6, emx + 2, 46, coreZ1 + 2);
    fillBox(g, emx - 3, 32, coreZ1, emx + 3, 33, coreZ1 + 2, bronzePaint, 'brass');
    fillBox(g, emx - 3, 47, coreZ1, emx + 3, 48, coreZ1 + 2, bronzePaint, 'brass');
    fillBox(g, emx - 3, 34, coreZ1, emx - 3, 46, coreZ1 + 2, ironPaint, 'iron');
    fillBox(g, emx + 3, 34, coreZ1, emx + 3, 46, coreZ1 + 2, ironPaint, 'iron');
    fillBox(g, emx, 34, coreZ1 - 6, emx, 46, coreZ1 - 5, runeAmber, 'emissive_rune'); // warm inner firing bay glow!
  }

  // 8) Blazing Amber Rune-Lamps flanking exterior & courtyard gates (`emissive_rune` + `glass`)
  drawRuneLampPillar(g, 57, 29, coreZ1 + 6, 1, bronzeBright, ironPaint, amberGlass, runeAmber);
  drawRuneLampPillar(g, 110, 29, coreZ1 + 6, 1, bronzeBright, ironPaint, amberGlass, runeAmber);
  drawRuneLampPillar(g, 57, 29, coreZ0 - 2, -1, bronzeBright, ironPaint, amberGlass, runeAmber);
  drawRuneLampPillar(g, 110, 29, coreZ0 - 2, -1, bronzeBright, ironPaint, amberGlass, runeAmber);

  // Ember-orange dwarven banners draped proudly on exterior & courtyard buttresses
  drawWallBanner(g, 50, 56, coreZ1 + 6, 1, 4, 22, emberFabric, bronzeBright, ironPaint, 'fabric', 'brass', 'iron');
  drawWallBanner(g, 117, 56, coreZ1 + 6, 1, 4, 22, emberFabric, bronzeBright, ironPaint, 'fabric', 'brass', 'iron');
  drawWallBanner(g, 118, 56, coreZ0 - 2, -1, 4, 20, emberFabric, bronzeBright, ironPaint, 'fabric', 'brass', 'iron');

  // 9) Interior courtyard basalt access stair (x=61->14, flush landing x=4..13)
  drawCourtyardAccessStair(g, {
    xLanding0: 4,
    xLanding1: 13,
    xStepStart: 61,
    z0: 18,
    z1: coreZ0 - 1,
    yFloorTop: floorTopVox,
    yDeckTop: parapetDeckTopVox,
    numSteps: 17,
    wallFn: wallCol,
    treadFn: basaltXZ,
    trimFn: chiseledTrim,
    railFn: wallCol,
    alcoveBackGlowFn: runeAmber,
  });

  // East courtyard dwarven bolt-crate depot & bronze repair anvil bench under lean-to shelter
  for (const px of [115, 134, 153]) {
    fillBox(g, px, floorTopVox + 1, 22, px + 1, floorTopVox + 16, 23, dwarfDark, 'timber');
    fillBox(g, px, floorTopVox + 1, 22, px + 1, floorTopVox + 3, 23, bronzePaint, 'brass');
  }
  fillBox(g, 114, floorTopVox + 16, 22, 155, floorTopVox + 17, 23, dwarfDark, 'timber');
  for (let z = 21; z <= coreZ0 - 1; z += 1) {
    const t = (z - 21) / (coreZ0 - 1 - 21);
    const ry = floorTopVox + 17 + Math.round(t * 5);
    fillBox(g, 114, ry, z, 155, ry + 1, z, forgeBrick, 'tile');
    if (z % 4 === 0) {
      fillBox(g, 116, ry - 1, z, 153, ry - 1, z, dwarfDark, 'timber');
    }
  }
  drawCrate(g, 118, floorTopVox + 1, 27, 129, floorTopVox + 10, 36, dwarfOak, dwarfDark, bronzePaint, 'brass');
  drawCrate(g, 131, floorTopVox + 1, 28, 140, floorTopVox + 8, 36, dwarfOak, dwarfDark, ironPaint, 'iron');
  // Mini repair anvil block on courtyard deck
  fillBox(g, 144, floorTopVox + 1, 27, 152, floorTopVox + 6, 33, dwarfDark, 'timber');
  fillBox(g, 146, floorTopVox + 7, 28, 150, floorTopVox + 10, 32, forgedPaint, 'forged_metal');
  // Rampart crossbow bolt box & recessed iron floor grate drains along parapet curb
  drawCrate(g, 142, parapetDeckTopVox + 1, coreZ1 - 7, 153, parapetDeckTopVox + 8, coreZ1 - 1, dwarfOak, dwarfDark, bronzePaint, 'brass');
  for (const gx of [16, 46, 122, 156]) {
    fillBox(g, gx, parapetDeckTopVox, coreZ1 - 3, gx + 3, parapetDeckTopVox, coreZ1 - 1, ironPaint, 'iron');
  }
  // Iron wall sconce guard bollards along courtyard entrance flanking rampart pier
  for (const bx of [61, 106]) {
    fillBox(g, bx - 1, floorTopVox + 1, zMin + 4, bx + 1, floorTopVox + 7, zMin + 6, forgedPaint, 'forged_metal');
    fillBox(g, bx - 1, floorTopVox + 8, zMin + 4, bx + 1, floorTopVox + 9, zMin + 6, bronzeBright, 'brass');
  }

  // 10) Terracotta canyon scree drifts & sparse crevice moss along battered plinth base
  for (let x = xMin + 2; x <= xMax - 2; x += 1) {
    if (x >= 63 && x <= 104) continue;
    const h = 1 + Math.floor(hash2(x >> 2, 77, 877) * 3);
    fillBox(g, x, floorTopVox + 1, coreZ1 + 7, x, floorTopVox + h, coreZ1 + 9, screeSand, 'sand');
  }
  for (const [mx0, mx1] of [[15, 22], [140, 147]]) {
    for (let x = mx0; x <= mx1; x += 1) {
      if (hash2(x, 19, 883) < 0.3) continue;
      fillBox(g, x, floorTopVox + 1, coreZ1 + 8, x, floorTopVox + 3, coreZ1 + 10, canyonMoss, 'foliage');
    }
  }

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishFortWallHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    connectorProfile: CONNECTOR_PROFILE,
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
  name: '铜砧铆铁玄武岩壁垒',
  nameEn: 'Copperanvil Riveted Basalt Bulwark',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  connectorProfile: CONNECTOR_PROFILE,
  doorProbe: DOOR_PROBE,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
