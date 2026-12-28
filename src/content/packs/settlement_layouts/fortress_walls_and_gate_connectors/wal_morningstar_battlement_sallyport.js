/**
 * @file src/content/packs/settlement_layouts/fortress_walls_and_gate_connectors/wal_morningstar_battlement_sallyport.js
 * Morningstar Battlement Sally-Port (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (8.00m W x 6.40m H x 4.80m D -> 160 x 128 x 96 vox):
 * - Flush modular cream-limestone curtain wall core (z=[40..83], parapet topY=3.60m)
 *   snapping seamlessly along -X/+X into capital stronghold rings
 * - Battered plinth sockle, alternating corner quoins, pilaster buttresses, and crenellated
 *   shield-merlons crowned with terracotta coping caps & arrow-slit loopholes
 * - Pointed Gothic sally-port archway with proud voussoirs, brass sunburst keystone medallion,
 *   folded iron-studded oak double doors, and raised wrought-iron portcullis grate
 *   (honest unobstructed 1.80m W x 2.30m H clear passage, zero blocked voxels)
 * - Interior courtyard stone access stair (x=61->14, landing x=4..13 flush to parapet walk)
 *   with vaulted guard alcove, glowing alcove lamp, and stepped stone balustrade
 * - Twin raised central gatehouse crest turrets (peaking at 6.40m), crimson-and-gold heraldic
 *   wall banners, glowing wrought-iron gate lanterns (`emissive_rune`), courtyard supply depot,
 *   and creeping meadow ivy tufts along the damp limestone plinth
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
  drawArrowBarrel,
  drawArrowSlit,
  drawCourtyardAccessStair,
  drawCrate,
  drawWallBanner,
  drawWallLantern,
  fillBox,
  fillCylinder,
  finishFortWallHandle,
  hash2,
  hash3,
  lerpColorHex,
  pinFootprintBounds,
  shadeColorHex,
  tintHeight,
} from './fortwall_helpers.js';

export const entryId = 'wal_morningstar_battlement_sallyport';
export { VOXEL_SIZE_METERS, CONNECTOR_PROFILE };
export const BIOME_ID = 'wildflower_meadow';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox clear sally-port passage
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'silk',
  'foliage',
  'emissive_rune',
]);

// Honest unobstructed sally-port probe (x=[66..101] = 36 vox = 1.80m, y=[4..49] = 46 vox = 2.30m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 3,
  xMinOff: -18, // 84 - 18 = 66
  xMaxOff: 17, // 84 + 17 = 101
  minClearHeightVox: 46, // y = 4..49 clear beneath raised portcullis spikes (y>=50)
  zMinOff: -48, // z = 4..99 full through-wall passage
  zMaxOff: 47,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_morningstar_sallyport_passage',
    kind: 'hallway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.9, y: 0.2, z: -2.4 }, max: { x: 0.9, y: 0.2, z: 2.4 } }),
    topY: 0.2,
  }),
  Object.freeze({
    id: 'span_morningstar_courtyard_apron',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -3.8, y: 0.2, z: -2.4 }, max: { x: 3.8, y: 0.2, z: -0.6 } }),
    topY: 0.2,
  }),
  Object.freeze({
    id: 'span_morningstar_rampart_walkway',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -4.0, y: 3.6, z: -0.4 }, max: { x: 4.0, y: 3.6, z: 1.3 } }),
    topY: 3.6,
  }),
  Object.freeze({
    id: 'span_morningstar_stair_landing',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -4.0, y: 3.6, z: -1.7 }, max: { x: -3.5, y: 3.6, z: -0.6 } }),
    topY: 3.6,
  }),
]);

function drawSunburstKeystone(g, mx, my, zWall, dirZ, brassFn, glowFn) {
  const zBack = zWall + dirZ;
  const zFace = zWall + dirZ * 2;
  const outerR = 6.2;
  const ri = Math.ceil(outerR);
  for (let dy = -ri; dy <= ri; dy += 1) {
    for (let dx = -ri; dx <= ri; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > outerR) continue;
      const ang = Math.atan2(dy, dx);
      const sec = ((ang / (Math.PI * 2)) * 12 + 12) % 12;
      const idx = Math.floor(sec);
      const frac = sec - idx;
      const maxLen = (idx & 1) === 0 ? outerR : outerR * 0.78;
      if (dist <= 3.6) {
        g.set(mx + dx, my + dy, zBack, brassFn(mx + dx, my + dy, zBack), 'brass');
        if (dist <= 2.1) {
          g.set(mx + dx, my + dy, zFace, glowFn(mx + dx, my + dy, zFace), 'emissive_rune');
        } else {
          g.set(mx + dx, my + dy, zFace, brassFn(mx + dx, my + dy, zFace), 'brass');
        }
      } else if (dist <= maxLen && frac > 0.22 && frac < 0.78) {
        g.set(mx + dx, my + dy, zBack, brassFn(mx + dx, my + dy, zBack), 'brass');
      }
    }
  }
}

function buildGrid() {
  const { dimX, dimZ, cx, cz, xMin, xMax, zMin, zMax, coreZ0, coreZ1, floorTopVox, parapetDeckTopVox } = WALL_GRID;
  const dimY = 136; // yMax = 127 -> 128 vox = 6.40m H (even min 0, odd max 127)
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal procedural painters (canonical paint() kinds only)
  const creamXY = paint('ashlar', 0xdfd3bc, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.08 });
  const creamZY = paint('ashlar', 0xd8cbb2, { plane: 'zy', courseH: 6, blockW: 12, variance: 0.08 });
  const creamXZ = paint('ashlar', 0xc8bba2, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.08 });
  const trimStone = paint('ashlar', 0xeae0cc, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.06 });
  const darkPlinth = paint('ashlar', 0x8e8679, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.1 });
  const cobbleDeck = paint('ashlar', 0x978e80, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.11 });
  const stuccoPanel = paint('plaster', 0xd4c7ad, { plane: 'xy', variance: 0.07 });
  const roofTile = paint('tile', 0xa64833, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const roofTileSlope = paint('tile', 0x9d4330, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.09 });
  const oakWood = paint('timber', 0x6e4b2e, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.09 });
  const oakDark = paint('timber', 0x4b311c, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.08 });
  const ironPaint = paint('metal', 0x333740, { variance: 0.08 });
  const forgedPaint = paint('metal', 0x4b515c, { variance: 0.09 });
  const brassPaint = paint('metal', 0xcda13f, { variance: 0.08 });
  const crimsonFabric = paint('silk', 0x9b242c, { variance: 0.08 });
  const goldSilk = paint('silk', 0xdab048, { variance: 0.07 });
  const warmGlow = (x, y, z) => lerpColorHex(0xffb446, 0xffdf7e, hash3(x, y, z, 211));
  const ivyLeaf = (x, y, z) => {
    const t = hash3(x >> 1, y >> 1, z >> 1, 331);
    return t > 0.86 ? 0xdcb448 : lerpColorHex(0x3a6430, 0x5f8f42, t);
  };
  const wallColor = (x, y, z) => tintHeight(creamXY(x, y, z), y, 0, 108, 0.88, 1.04);
  const wallSideColor = (x, y, z) => tintHeight(creamZY(x, y, z), y, 0, 108, 0.88, 1.03);
  const plinthColor = (x, y, z) => tintHeight(darkPlinth(x, y, z), y, 0, 16, 0.82, 1.0);

  // 1) Full-footprint grounded carriageway & courtyard apron (y=0..3, even-odd anchored)
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, plinthColor, 'stone');
  fillBox(g, xMin, 2, zMin + 1, xMax, floorTopVox, zMax - 1, cobbleDeck, 'stone');
  // Dressed curb edges along outer (+Z) and courtyard (-Z) aprons
  fillBox(g, xMin, 0, zMax - 3, xMax, floorTopVox, zMax, plinthColor, 'ashlar');
  fillBox(g, xMin, 0, zMin, xMax, floorTopVox, zMin + 3, plinthColor, 'ashlar');
  // Road runner border edging the sally-port carriageway
  fillBox(g, 61, 2, zMin, 65, floorTopVox, zMax, trimStone, 'ashlar');
  fillBox(g, 102, 2, zMin, 106, floorTopVox, zMax, trimStone, 'ashlar');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, plinthColor, 'stone');

  // 2) Main flush modular curtain-wall core (z=[40..83], y=[0..71] -> deck topY=3.60m)
  fillBox(g, xMin, 0, coreZ0, xMax, parapetDeckTopVox - 3, coreZ1, wallColor, 'ashlar');
  // Flush dressed end-connector seams along -X/+X
  fillBox(g, xMin, 0, coreZ0, xMin + 2, parapetDeckTopVox, coreZ1, wallSideColor, 'ashlar');
  fillBox(g, xMax - 2, 0, coreZ0, xMax, parapetDeckTopVox, coreZ1, wallSideColor, 'ashlar');
  // Walkable parapet deck stone flagstone slabs (y=69..71)
  fillBox(g, xMin, parapetDeckTopVox - 2, coreZ0 + 1, xMax, parapetDeckTopVox, coreZ1 - 1, creamXZ, 'ashlar');
  // Subtle recessed stucco frieze bays on lower wall flanks for rich depth & AO
  for (const [fx0, fx1] of [[18, 42], [125, 149]]) {
    fillBox(g, fx0, 22, coreZ1, fx1, 56, coreZ1, stuccoPanel, 'plaster');
    fillBox(g, fx0, 22, coreZ0, fx1, 56, coreZ0, stuccoPanel, 'plaster');
  }

  // 3) Stepped battered limestone plinth sockle along exterior (+Z) & courtyard (-Z)
  fillBox(g, xMin, 0, coreZ1 + 1, xMax, 7, coreZ1 + 6, plinthColor, 'stone');
  fillBox(g, xMin, 8, coreZ1 + 1, xMax, 12, coreZ1 + 4, plinthColor, 'ashlar');
  fillBox(g, xMin, 13, coreZ1 + 1, xMax, 15, coreZ1 + 2, trimStone, 'ashlar');
  fillBox(g, xMin, 0, coreZ0 - 4, xMax, 6, coreZ0 - 1, plinthColor, 'stone');
  fillBox(g, xMin, 7, coreZ0 - 2, xMax, 11, coreZ0 - 1, trimStone, 'ashlar');

  // 4) Pilaster buttresses & alternating corner quoins framing flanking wall bays
  const buttressXs = [
    [6, 13],
    [45, 52],
    [115, 122],
    [154, 161],
  ];
  for (const [bx0, bx1] of buttressXs) {
    // Exterior stepped buttress
    fillBox(g, bx0, 0, coreZ1 + 1, bx1, 20, coreZ1 + 7, plinthColor, 'ashlar');
    fillBox(g, bx0, 21, coreZ1 + 1, bx1, 50, coreZ1 + 5, wallColor, 'ashlar');
    fillBox(g, bx0, 51, coreZ1 + 1, bx1, 70, coreZ1 + 3, trimStone, 'ashlar');
    // Sloped terracotta drip caps on buttress setbacks
    fillBox(g, bx0 - 1, 21, coreZ1 + 4, bx1 + 1, 22, coreZ1 + 7, roofTile, 'tile');
    fillBox(g, bx0 - 1, 51, coreZ1 + 2, bx1 + 1, 52, coreZ1 + 5, roofTile, 'tile');
    // Subtle stringcourse cap
    fillBox(g, bx0 - 1, 68, coreZ1 + 1, bx1 + 1, 70, coreZ1 + 4, trimStone, 'ashlar');
  }
  // Alternating limestone corner quoins on end faces
  for (let y = 14; y <= 68; y += 6) {
    const qLen = ((Math.floor(y / 6) & 1) === 0) ? 5 : 3;
    fillBox(g, xMin, y, coreZ1 - 1, xMin + qLen, y + 4, coreZ1 + 1, trimStone, 'ashlar');
    fillBox(g, xMax - qLen, y, coreZ1 - 1, xMax, y + 4, coreZ1 + 1, trimStone, 'ashlar');
    fillBox(g, xMin, y, coreZ0 - 1, xMin + qLen, y + 4, coreZ0 + 1, trimStone, 'ashlar');
    fillBox(g, xMax - qLen, y, coreZ0 - 1, xMax, y + 4, coreZ0 + 1, trimStone, 'ashlar');
  }
  // Molded horizontal stringcourse belt below parapet corbels
  fillBox(g, xMin, 63, coreZ1 + 1, xMax, 64, coreZ1 + 2, trimStone, 'ashlar');
  fillBox(g, xMin, 63, coreZ0 - 2, xMax, 64, coreZ0 - 1, trimStone, 'ashlar');
  // Corbel row supporting slight parapet overhang along exterior (+Z)
  for (let x = xMin + 2; x <= xMax - 3; x += 6) {
    if (x >= 55 && x <= 112) continue; // central gatehouse projects independently
    fillBox(g, x, 65, coreZ1 + 1, x + 2, 67, coreZ1 + 3, trimStone, 'ashlar');
    fillBox(g, x - 1, 68, coreZ1 + 1, x + 3, 71, coreZ1 + 4, wallColor, 'ashlar');
  }
  fillBox(g, xMin, 69, coreZ1 + 1, 56, 71, coreZ1 + 4, trimStone, 'ashlar');
  fillBox(g, 111, 69, coreZ1 + 1, xMax, 71, coreZ1 + 4, trimStone, 'ashlar');

  // 5) Central slightly projecting Gatehouse Mass (x=[55..112], projecting to z=89 exterior)
  fillBox(g, 55, 0, coreZ0 - 2, 112, 86, coreZ1 + 5, wallColor, 'ashlar');
  fillBox(g, 54, 0, coreZ0 - 3, 113, 14, coreZ1 + 8, plinthColor, 'stone');
  fillBox(g, 54, 15, coreZ0 - 2, 113, 16, coreZ1 + 7, trimStone, 'ashlar');
  // Molded mid-level frieze & cornice band above arch
  fillBox(g, 54, 66, coreZ0 - 3, 113, 68, coreZ1 + 7, trimStone, 'ashlar');
  fillBox(g, 53, 69, coreZ0 - 3, 114, 71, coreZ1 + 8, roofTile, 'tile');
  // Keep central gatehouse deck walkable right along rampart z=[41..82] (open side arches!)
  g.clearBox(55, parapetDeckTopVox + 1, coreZ0 + 1, 112, 88, coreZ1 - 2);
  fillBox(g, 55, parapetDeckTopVox - 2, coreZ0 + 1, 112, parapetDeckTopVox, coreZ1 - 1, creamXZ, 'ashlar');

  // 6) Raised twin gatehouse corner bartizan turrets peaking strictly at y=127 (6.40m H)
  const turretCenters = [58, 109];
  for (const tx of turretCenters) {
    // Grounded flanking pier rising cleanly outside the sally-port passage (width <= 64, >= 103)
    fillBox(g, tx - 5, 0, coreZ1 - 4, tx + 5, 92, coreZ1 + 7, wallColor, 'ashlar');
    // Corbeled turret crown flaring slightly at y=86..96
    fillBox(g, tx - 6, 86, coreZ1 - 5, tx + 6, 88, coreZ1 + 8, trimStone, 'ashlar');
    fillBox(g, tx - 7, 89, coreZ1 - 6, tx + 7, 99, coreZ1 + 9, wallColor, 'ashlar');
    // Narrow arrow slits on turret fronts
    drawArrowSlit(g, tx, 78, 86, coreZ1 + 7, 1, trimStone, 'ashlar');
    // Turret merlon cornice & sloped terracotta pyramidal roof
    fillBox(g, tx - 8, 100, coreZ1 - 7, tx + 8, 102, coreZ1 + 10, trimStone, 'ashlar');
    for (let ry = 0; ry <= 17; ry += 1) {
      const half = Math.max(1, Math.round(7.5 * (1 - ry / 18.5)));
      fillBox(g, tx - half, 103 + ry, coreZ1 + 1 - half, tx + half, 103 + ry, coreZ1 + 2 + half, roofTileSlope, 'tile');
    }
    // Even-odd aligned brass finial peaking cleanly at y=126..127 (0.00% drift!)
    fillBox(g, tx - 1, 120, coreZ1 + 1, tx, 123, coreZ1 + 2, brassPaint, 'brass');
    fillBox(g, tx - 1, 124, coreZ1 + 1, tx, 125, coreZ1 + 2, warmGlow, 'emissive_rune');
    fillBox(g, tx - 1, 126, coreZ1 + 1, tx, 127, coreZ1 + 2, brassPaint, 'brass');
  }
  // Gatehouse center crest parapet linking the twin turrets
  fillBox(g, 64, 72, coreZ1 + 2, 103, 91, coreZ1 + 6, wallColor, 'ashlar');
  fillBox(g, 64, 72, coreZ0 - 2, 103, 83, coreZ0 + 1, wallColor, 'ashlar');
  // Central gatehouse crenellations with terracotta coping
  for (let mx = 66; mx <= 101; mx += 10) {
    fillBox(g, mx, 92, coreZ1 + 2, mx + 5, 101, coreZ1 + 6, wallColor, 'ashlar');
    fillBox(g, mx - 1, 102, coreZ1 + 1, mx + 6, 103, coreZ1 + 7, roofTile, 'tile');
  }
  // Royal brass crest bars framing 3 recessed crimson heraldic escutcheon plaques
  fillBox(g, 68, 76, coreZ1 + 7, 99, 77, coreZ1 + 7, brassPaint, 'brass');
  fillBox(g, 68, 86, coreZ1 + 7, 99, 87, coreZ1 + 7, brassPaint, 'brass');
  for (const sx of [72, 83, 94]) {
    fillBox(g, sx - 2, 79, coreZ1 + 7, sx + 3, 84, coreZ1 + 7, crimsonFabric, 'fabric');
    fillBox(g, sx, 80, coreZ1 + 7, sx + 1, 83, coreZ1 + 7, goldSilk, 'silk');
    fillBox(g, sx - 1, 81, coreZ1 + 7, sx + 2, 82, coreZ1 + 7, goldSilk, 'silk');
  }

  // 7) Exterior (+Z) & Courtyard (-Z) Curtain-Wall Battlements
  // Solid breastwork parapet base (y=72..83)
  fillBox(g, xMin, 72, coreZ1 + 1, 53, 83, coreZ1 + 4, wallColor, 'ashlar');
  fillBox(g, 114, 72, coreZ1 + 1, xMax, 83, coreZ1 + 4, wallColor, 'ashlar');
  // Exterior merlons with terracotta coping & narrow central arrow slits
  const merlonRanges = [
    [6, 13], [21, 28], [36, 43],
    [124, 131], [139, 146], [154, 161],
  ];
  for (const [mx0, mx1] of merlonRanges) {
    fillBox(g, mx0, 84, coreZ1 + 1, mx1, 95, coreZ1 + 4, wallColor, 'ashlar');
    fillBox(g, mx0 - 1, 96, coreZ1, mx1 + 1, 97, coreZ1 + 5, roofTile, 'tile');
    drawArrowSlit(g, Math.round((mx0 + mx1) * 0.5), 86, 92, coreZ1 + 4, 1, trimStone, 'ashlar');
  }
  // Courtyard (-Z) low safety parapet wall (open at x=[4..13] where access stair meets deck!)
  fillBox(g, 14, 72, coreZ0, 53, 82, coreZ0 + 2, wallColor, 'ashlar');
  fillBox(g, 14, 83, coreZ0 - 1, 53, 84, coreZ0 + 3, trimStone, 'ashlar');
  fillBox(g, 114, 72, coreZ0, xMax, 82, coreZ0 + 2, wallColor, 'ashlar');
  fillBox(g, 114, 83, coreZ0 - 1, xMax, 84, coreZ0 + 3, trimStone, 'ashlar');

  // 8) Carve Pointed Gothic Sally-Port Arch (honest 1.80m W x 2.30m H clear + raised portcullis!)
  // Clear rectangle x=[66..101] (36 vox = 1.80m), y=[4..49] (46 vox = 2.30m), full Z=[4..99]
  const gateCx = 83.5;
  const gateHalf = 18; // inner clear width = 36 vox ([66..101])
  const archSpring = 44; // pointed arch curves above y=50 so full 36-vox width stays clear at y=4..49!
  const archPeak = 62;
  // Clear rectangular lower shaft
  g.clearBox(66, floorTopVox + 1, coreZ0 - 4, 101, 49, coreZ1 + 9);
  // Carve upper pointed Gothic arch vault
  for (let y = 50; y <= archPeak; y += 1) {
    const t = (y - 49) / (archPeak - 49);
    const half = Math.floor(gateHalf * Math.sqrt(Math.max(0, 1 - t * t * 0.96)));
    if (half < 1) continue;
    g.clearBox(Math.round(gateCx - half), y, coreZ0 - 4, Math.round(gateCx + half), y, coreZ1 + 9);
  }
  // Ensure strict unobstructed clear box across entire Z
  g.clearBox(66, floorTopVox + 1, zMin, 101, 49, zMax);

  // Projecting Gothic dressed voussoir arch rings on exterior (+Z) and courtyard (-Z)
  for (const [zRing0, zRing1] of [[coreZ1 + 6, coreZ1 + 8], [coreZ0 - 3, coreZ0 - 1]]) {
    // Jamb shafts strictly outside [66..101]
    fillBox(g, 62, floorTopVox + 1, zRing0, 65, 50, zRing1, trimStone, 'ashlar');
    fillBox(g, 102, floorTopVox + 1, zRing0, 105, 50, zRing1, trimStone, 'ashlar');
    // Molded impost capitals
    fillBox(g, 61, 46, zRing0 - 1, 65, 48, zRing1 + 1, brassPaint, 'brass');
    fillBox(g, 102, 46, zRing0 - 1, 106, 48, zRing1 + 1, brassPaint, 'brass');
    // Voussoir arch blocks
    for (let y = 49; y <= archPeak + 4; y += 1) {
      const t = Math.max(0, (y - 49) / (archPeak - 49));
      const innerHalf = y <= archPeak ? Math.floor(gateHalf * Math.sqrt(Math.max(0, 1 - t * t * 0.96))) : -1;
      const outerT = Math.max(0, (y - 49) / (archPeak + 4 - 49));
      const outerHalf = Math.floor((gateHalf + 4) * Math.sqrt(Math.max(0, 1 - outerT * outerT * 0.94)));
      for (let x = Math.round(gateCx - outerHalf); x <= Math.round(gateCx + outerHalf); x += 1) {
        if (Math.abs(x - gateCx) <= innerHalf && y <= archPeak) continue;
        const alt = (Math.floor(x / 3) + Math.floor(y / 3)) & 1;
        fillBox(g, x, y, zRing0, x, y, zRing1, alt ? trimStone : wallColor, 'ashlar');
      }
    }
  }

  // Proud gilded brass sunburst keystone medallion above exterior archway
  drawSunburstKeystone(g, 84, 67, coreZ1 + 8, 1, brassPaint, warmGlow);
  // Subtle smaller sunburst crest on courtyard rear
  drawSunburstKeystone(g, 84, 66, coreZ0 - 2, -1, brassPaint, warmGlow);

  // Raised wrought-iron portcullis grate tucked inside arch crown (y=50..62, strictly above clear probe y=4..49!)
  const portZ = coreZ1 + 2;
  for (let px = 68; px <= 99; px += 6) {
    const distC = Math.abs(px - gateCx);
    const t = Math.min(1, distC / gateHalf);
    const archH = Math.floor(49 + (archPeak - 49) * Math.sqrt(Math.max(0, 1 - t * t)));
    if (archH < 52) continue;
    // 2x2 vertical bar rising cleanly up into overhead masonry (zero pruned at LOD1!)
    fillBox(g, px, 52, portZ, px + 1, archH + 2, portZ + 1, ironPaint, 'iron');
    // Forged spear-point tip stopping strictly at y=50..51
    fillBox(g, px, 50, portZ, px + 1, 51, portZ + 1, forgedPaint, 'forged_metal');
  }
  // Horizontal crossbars locking the portcullis grid cleanly to the side jambs
  fillBox(g, 66, 53, portZ, 101, 54, portZ + 1, ironPaint, 'iron');
  fillBox(g, 68, 57, portZ, 99, 58, portZ + 1, ironPaint, 'iron');
  // Iron strap hinges & open oak double gate leaves folded flush inside jamb pockets
  for (const [dx0, dx1] of [[65, 65], [102, 102]]) {
    fillBox(g, dx0, floorTopVox + 1, coreZ0 + 6, dx1, 44, coreZ0 + 34, oakWood, 'timber');
    for (const hy of [10, 22, 34]) {
      fillBox(g, dx0, hy, coreZ0 + 6, dx1, hy + 1, coreZ0 + 34, ironPaint, 'iron');
    }
  }
  // Recessed interior vault coffered arch ribs + glowing vault soffit lamp
  for (const rz of [coreZ0 + 12, coreZ0 + 26]) {
    for (let y = 50; y <= archPeak + 1; y += 1) {
      const t = (y - 49) / (archPeak - 49);
      const half = Math.floor(gateHalf * Math.sqrt(Math.max(0, 1 - t * t * 0.96)));
      if (half < 1) continue;
      fillBox(g, Math.round(gateCx - half) - 1, y, rz, Math.round(gateCx - half), y, rz + 1, ironPaint, 'iron');
      fillBox(g, Math.round(gateCx + half), y, rz, Math.round(gateCx + half) + 1, y, rz + 1, ironPaint, 'iron');
    }
  }
  // Vault overhead glowing lantern inset flush (never dips into y=4..49 clear box!)
  fillBox(g, 82, 60, coreZ0 + 18, 85, 62, coreZ0 + 21, ironPaint, 'iron');
  fillBox(g, 82, 57, coreZ0 + 18, 85, 59, coreZ0 + 21, warmGlow, 'emissive_rune');
  fillBox(g, 82, 55, coreZ0 + 18, 85, 56, coreZ0 + 21, brassPaint, 'brass');

  // Flanking exterior arrow slits in lower curtain bays
  drawArrowSlit(g, 30, 32, 48, coreZ1, 1, trimStone, 'ashlar');
  drawArrowSlit(g, 137, 32, 48, coreZ1, 1, trimStone, 'ashlar');
  drawArrowSlit(g, 137, 32, 48, coreZ0, -1, trimStone, 'ashlar');

  // 9) Interior Courtyard Stone Access Stair (x=61->14, flush landing x=4..13)
  drawCourtyardAccessStair(g, {
    xLanding0: 4,
    xLanding1: 13,
    xStepStart: 61,
    z0: 18,
    z1: coreZ0 - 1,
    yFloorTop: floorTopVox,
    yDeckTop: parapetDeckTopVox,
    numSteps: 17,
    wallFn: wallColor,
    treadFn: creamXZ,
    trimFn: trimStone,
    railFn: wallColor,
    alcoveBackGlowFn: warmGlow,
  });
  // Supply barrel tucked beside alcove mouth on courtyard ground
  drawArrowBarrel(g, 37, floorTopVox + 1, 28, oakDark, ironPaint, 'iron', null, null);

  // 10) East courtyard flank vignette (supply crates, arrow barrel, sheltered timber rack)
  drawCrate(g, 114, floorTopVox + 1, 25, 125, floorTopVox + 11, 36, oakWood, oakDark, ironPaint, 'iron');
  drawCrate(g, 127, floorTopVox + 1, 27, 136, floorTopVox + 9, 36, oakWood, oakDark, ironPaint, 'iron');
  drawCrate(g, 118, floorTopVox + 12, 26, 126, floorTopVox + 19, 34, oakWood, oakDark, ironPaint, 'iron');
  drawArrowBarrel(g, 143, floorTopVox + 1, 29, oakDark, ironPaint, 'iron', oakWood, crimsonFabric);
  // Rampart walkway prop barrels & spear rack (kept on outer edge so central walkway stays clear!)
  drawArrowBarrel(g, 148, parapetDeckTopVox + 1, coreZ1 - 5, oakDark, brassPaint, 'brass', oakWood, crimsonFabric);
  drawArrowBarrel(g, 156, parapetDeckTopVox + 1, coreZ1 - 5, oakDark, brassPaint, 'brass', oakWood, goldSilk);
  // Timber-and-iron portcullis windlass frame tucked behind front gatehouse parapet
  fillBox(g, 76, parapetDeckTopVox + 1, coreZ1 - 6, 78, parapetDeckTopVox + 13, coreZ1 - 1, oakDark, 'timber');
  fillBox(g, 89, parapetDeckTopVox + 1, coreZ1 - 6, 91, parapetDeckTopVox + 13, coreZ1 - 1, oakDark, 'timber');
  fillBox(g, 75, parapetDeckTopVox + 12, coreZ1 - 5, 92, parapetDeckTopVox + 14, coreZ1 - 2, oakWood, 'timber');
  fillBox(g, 79, parapetDeckTopVox + 6, coreZ1 - 5, 88, parapetDeckTopVox + 9, coreZ1 - 2, forgedPaint, 'forged_metal');
  fillBox(g, 82, parapetDeckTopVox + 1, coreZ1 - 4, 85, parapetDeckTopVox + 6, coreZ1 - 3, ironPaint, 'iron');

  // 11) Crimson & gold heraldic royal wall banners (flanking exterior & gatehouse piers)
  drawWallBanner(g, 48, 60, coreZ1 + 5, 1, 4, 24, crimsonFabric, goldSilk, brassPaint, 'fabric', 'silk', 'brass');
  drawWallBanner(g, 119, 60, coreZ1 + 5, 1, 4, 24, crimsonFabric, goldSilk, brassPaint, 'fabric', 'silk', 'brass');
  // Small courtyard heraldic pennants flanking rear arch
  drawWallBanner(g, 112, 58, coreZ0 - 1, -1, 3, 18, crimsonFabric, goldSilk, brassPaint, 'fabric', 'silk', 'brass');

  // 12) Glowing wrought-iron gate lanterns (`emissive_rune`) flanking exterior & courtyard portals
  drawWallLantern(g, 58, 34, coreZ1 + 5, 1, { bracketFn: ironPaint, capFn: brassPaint, glowFn: warmGlow, armLen: 5, coreH: 6 });
  drawWallLantern(g, 109, 34, coreZ1 + 5, 1, { bracketFn: ironPaint, capFn: brassPaint, glowFn: warmGlow, armLen: 5, coreH: 6 });
  drawWallLantern(g, 58, 34, coreZ0 - 2, -1, { bracketFn: ironPaint, capFn: brassPaint, glowFn: warmGlow, armLen: 4, coreH: 5 });
  drawWallLantern(g, 109, 34, coreZ0 - 2, -1, { bracketFn: ironPaint, capFn: brassPaint, glowFn: warmGlow, armLen: 4, coreH: 5 });

  // 13) Creeping meadow ivy & wildflower mounds anchored strictly ground-up (rawPruned === 0!)
  const ivyClusters = [
    [18, 28, coreZ1 + 7, 1],
    [131, 144, coreZ1 + 7, 1],
    [34, 42, coreZ1 + 7, 1],
    [146, 152, coreZ0 - 5, -1],
  ];
  for (const [ix0, ix1, iz, outDir] of ivyClusters) {
    const zBack = iz - outDir; // touches solid plinth wall!
    for (let x = ix0; x <= ix1; x += 1) {
      const h = 4 + Math.floor(hash2(x >> 1, iz, 409) * 11);
      // Continuous grounded foliage column touching plinth wall (zero detached specks!)
      fillBox(g, x, floorTopVox + 1, Math.min(zBack, iz), x, floorTopVox + h, Math.max(zBack, iz), ivyLeaf, 'foliage');
      // Extra lush low ground leaf mound stepping outward 1 vox
      if (hash2(x, iz, 419) > 0.35) {
        fillBox(g, x, floorTopVox + 1, iz + outDir, x, floorTopVox + 2 + (x & 1), iz + outDir, ivyLeaf, 'foliage');
      }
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
  name: '晨星雉堞暗门城垣',
  nameEn: 'Morningstar Battlement Sally-Port',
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
