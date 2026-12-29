/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la12_caravan_customs_hall.js
 * Session 4 LA12 Batch A Seat 10 Dedicated Mastercraft Architecture Module:
 * `c6_guild_caravan_customs_hall` (Caravan Customs Hall / 行商税馆)
 *
 * Frontier trade-road stone-and-timber customs house and freight hall featuring a deep grounded
 * ashlar plinth with stepped buttresses, a side-wing drive-through stone-and-timber caravan
 * inspection arcade with inlaid weighbridge and overhead brass balance scales, a front portico
 * crowned by a sculpted bronze balance-scale pediment medallion, iron-barred customs tax teller
 * windows, a steep slate roof with glazed dormers, a west-wall ledger hearth with a true
 * continuous open-flue chimney rising cleanly through the ridge cap, recessed mullioned stained
 * glass windows, customs heraldic banners and freight awning cloth, and a walkable two-story
 * interior (1F customs declaration hall and through-passage wagon arcade, solid 18-tread
 * timber-and-stone staircase to the 2F customs officer ledger chamber and tariff archives).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, plaster, timber, tile, iron, brass (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_caravan_customs_hall';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded stone plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 22; // West wall of main customs hall
const PLAN_B = 158; // East wall dividing main hall from drive-through caravan arcade
const PLAN_C = 24; // North rear wall
const PLAN_D = 152; // South front wall
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 90
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 88

// East drive-through caravan inspection arcade bounds (x = 158..208)
const ARC_X0 = PLAN_B; // 158
const ARC_X1 = 208; // 50 voxels = 3.125m total wing width
const ARC_MID_X = Math.floor((ARC_X0 + ARC_X1) / 2); // 183
const ARC_HALF = 17; // 34 voxels = 2.125m clear wagon drive-through width
const ARC_H = 48; // 48 voxels = 3.0m clear wagon drive-through height

const TREADS = 18;
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 16;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE - 1; // 69
const PLATE = 114;

const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.375m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 2.8125m

const DOOR_HALF = 16; // 32 voxels = 2.0m clear front customs portal width
const DOOR_H = 44; // 44 voxels = 2.75m clear front customs portal height

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '行商税馆',
  nameEn: 'Caravan Customs Hall',
  buildingRole: 'customs_tax_hall',
  polityId: 'kingdom_greyharbor_south',
  throughPassageWing: true,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([10, 14]),
  span: Object.freeze([208, 180, 166]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'customs_tax_declaration_hall_1f',
    'caravan_weighbridge_inspection_arcade_1f',
    'customs_officer_ledger_chamber_2f',
    'tariff_archives_and_strongroom_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A - 8) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 8) * VS).toFixed(4),
  ]),
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x040403,
    base | 0x060504,
    base | 0x030302,
  ];
}

function stoneBand(baseHex, altHex = null, stepY = 28, stepX = 38) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.9));
  return (x, y, z) => {
    const bandY = Math.floor(y / stepY);
    const blk = Math.floor((x + (bandY & 1) * (stepX >> 1)) / stepX) + Math.floor(z / stepX);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function createPalette(lodLevel = 0) {
  const coarse = lodLevel >= 1;
  return {
    // Greyharbor South frontier customs stone & ashlar plinth (1-voxel paint())
    foundationDark: coarse ? 0x3e454d : paint('ashlar', 0x3e454d),
    foundationMid: coarse ? 0x505861 : paint('ashlar', 0x505861),
    quoinStone: paint('ashlar', 0x7e8891),
    thresholdStone: 0x656e78,
    mossPlinth: 0x4b5e54,

    // Warm frontier limestone-plaster masonry & heavy oak timbers
    wallPrimary: coarse ? 0xdcd7c9 : paint('plaster', 0xdcd7c9),
    wallSecondary: coarse ? 0xc2bba9 : paint('plaster', 0xc2bba9),
    timberDark: paint('timber', 0x523e2d),
    timberMid: paint('timber', 0x6b513b),
    plankLight: paint('timber', 0x8d6c4e),
    floorTileA: 0xb0a38e,
    floorTileB: 0x877b68,

    // Steep slate-blue roof, shutters & brass-ochre ridge crest
    roofMain: coarse ? 0x404e59 : paint('tile', 0x404e59),
    roofAlt: 0x516270,
    roofRidge: 0x998052,
    shutterNavy: 0x325266,

    // Forged iron grates, bronze balance scales, brass trim & warm hearth/lantern glow
    ironDark: 0x2b3138,
    ironPlate: 0x47525e,
    brassGold: 0xe0b24c,
    bronzeMid: 0xa67c32,
    hearthBrick: 0x6c4338,
    emberGlow: 0xff9b38,
    lanternGlow: 0xffd578,
  };
}

function buildCustomsWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes, tint, barred = false) {
  const stamp = wallFrame(g, face, wallPos);
  const side = face === 'left' || face === 'right';
  const dir = face === 'left' || face === 'rear' ? -1 : 1;
  const yTop = yBot + height;
  const wallT = 4;

  // Clear window embrasure through exterior wall
  if (!side) {
    const z0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const z1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, yTop - 1, z1);
  } else {
    const x0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const x1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, yTop - 1, centerU + halfW - 1);
  }

  // Deep stone sill (extra projecting teller counter ledge if barred) & heavy timber hood
  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, barred ? 4 : 3, P.quoinStone);
  stamp(centerU - halfW - 1, yBot - 4, 0, centerU - halfW + 1, yBot - 2, 2, P.foundationMid);
  stamp(centerU + halfW - 1, yBot - 4, 0, centerU + halfW + 1, yBot - 2, 2, P.foundationMid);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 3, P.timberDark);
  stamp(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 2, P.roofMain);

  // Heavy timber jambs
  stamp(centerU - halfW - 1, yBot, 0, centerU - halfW, yTop, 2, P.timberDark);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 1, yTop, 2, P.timberDark);

  if (barred) {
    // Forged-iron security bars for customs tax assessment teller window
    for (let bu = centerU - halfW + 3; bu <= centerU + halfW - 3; bu += 4) {
      stamp(bu, yBot + 1, 1, bu, yTop - 1, 1, P.ironDark, MAT_METAL);
    }
    const yMid = Math.floor((yBot + yTop) * 0.5);
    stamp(centerU - halfW + 1, yMid, 1, centerU + halfW - 1, yMid, 1, P.ironDark, MAT_METAL);
    // Small brass teller plaque above bar grille
    stamp(centerU - 3, yTop + 1, 3, centerU + 3, yTop + 2, 3, P.brassGold, MAT_METAL);
  } else {
    // Multi-pane wooden mullions & navy-blue shutters
    const yMid = Math.floor((yBot + yTop) * 0.5);
    stamp(centerU, yBot + 1, -1, centerU, yTop - 1, -1, P.timberMid);
    stamp(centerU - halfW + 1, yMid, -1, centerU + halfW - 1, yMid, -1, P.timberMid);
    stamp(centerU - halfW - 5, yBot + 1, 1, centerU - halfW - 2, yTop - 1, 2, P.shutterNavy);
    stamp(centerU + halfW + 2, yBot + 1, 1, centerU + halfW + 5, yTop - 1, 2, P.shutterNavy);
  }

  if (!side) {
    panes.push({
      gx: centerU,
      gy: (yBot + yTop) * 0.5,
      gz: wallPos - dir * 1.5,
      rot: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint,
    });
  } else {
    panes.push({
      gx: wallPos - dir * 1.5,
      gy: (yBot + yTop) * 0.5,
      gz: centerU,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint,
    });
  }
}

function buildWallLantern(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 3, y + 1, z + dz * 3, P.ironDark, MAT_METAL);
  g.box(x + dx * 3 - 1, y - 4, z + dz * 3 - 1, x + dx * 3 + 1, y - 1, z + dz * 3 + 1, P.lanternGlow, MAT_LAMP);
  g.box(x + dx * 3 - 1, y - 5, z + dz * 3 - 1, x + dx * 3 + 1, y - 5, z + dz * 3 + 1, P.ironDark, MAT_METAL);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const P = createPalette(lodLevel);
  const g = grid(224, 186, 186, VS);
  const PAL_MAT = new Map([
    [P.foundationDark, 'ashlar'],
    [P.foundationMid, 'ashlar'],
    [P.quoinStone, 'ashlar'],
    [P.thresholdStone, 'ashlar'],
    [P.mossPlinth, 'foliage'],
    [P.wallPrimary, 'plaster'],
    [P.wallSecondary, 'plaster'],
    [P.timberDark, 'timber'],
    [P.timberMid, 'timber'],
    [P.plankLight, 'timber'],
    [P.floorTileA, 'tile'],
    [P.floorTileB, 'tile'],
    [P.roofMain, 'tile'],
    [P.roofAlt, 'tile'],
    [P.roofRidge, 'tile'],
    [P.shutterNavy, 'timber'],
    [P.ironDark, MAT_METAL],
    [P.ironPlate, MAT_METAL],
    [P.brassGold, 'brass'],
    [P.bronzeMid, 'brass'],
    [P.hearthBrick, 'stone'],
    [P.emberGlow, MAT_LAMP],
    [P.lanternGlow, MAT_LAMP],
  ]);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, color, key) =>
    _origBox(x0, y0, z0, x1, y1, z1, color, key ?? PAL_MAT.get(color) ?? 'tile');
  const _origSet = g.set.bind(g);
  g.set = (x, y, z, color, key) =>
    _origSet(x, y, z, color, key ?? PAL_MAT.get(color) ?? 'tile');

  const a = PLAN_A; // 22
  const b = PLAN_B; // 158
  const c = PLAN_C; // 24
  const d = PLAN_D; // 152
  const mid = PLAN_MID; // 90
  const zMid = Z_MID; // 88

  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED COARSE-STONE PLINTH & WAGON ARCADE PAVING (minY = -1.0m)
  // =========================================================================
  // Main hall & east drive-through arcade share a continuous solid stone base down to y = 0
  g.box(a - 4, 0, c - 4, ARC_X1 + 4, 6, d + 4, P.foundationDark);
  g.box(a - 2, 7, c - 2, ARC_X1 + 2, GRADE - 2, d + 2, P.foundationMid);
  g.box(a - 3, GRADE - 1, c - 3, ARC_X1 + 3, GRADE, d + 3, P.quoinStone);

  // Front portico podium & wide stone entry steps (z = d..d+22)
  const portX0 = mid - 32; // 58
  const portX1 = mid + 32; // 122
  const portZ1 = d + 20; // 172
  g.box(portX0 - 2, 0, d, portX1 + 2, GRADE - 1, portZ1 + 2, P.foundationDark);
  g.box(portX0, GRADE - 1, d, portX1, GRADE, portZ1, P.thresholdStone);
  for (let s = 0; s < 3; s += 1) {
    const sy = GRADE - 3 + s;
    const sz = portZ1 + 6 - s * 2;
    g.box(mid - 20, 0, sz, mid + 20, sy, sz + 1, P.quoinStone);
  }

  // Subtle frontier stone-moss weathering along the lowest plinth skirt
  for (let x = a - 4; x <= ARC_X1 + 4; x += 8) {
    g.box(x, 0, d + 4, x + 3, 2, d + 4, P.mossPlinth);
    g.box(x, 0, c - 4, x + 3, 2, c - 4, P.mossPlinth);
  }

  // 1F Customs Hall checkered stone paving
  g.box(a + 3, GRADE - 1, c + 3, b - 3, GRADE, d - 3, (x, y, z) =>
    lodLevel >= 1
      ? P.floorTileA
      : ((Math.floor(x / 18) + Math.floor(z / 18)) & 1) === 0
      ? P.floorTileA
      : P.floorTileB
  );

  // =========================================================================
  // 2. MAIN CUSTOMS HALL SHELL (1F STONE + 2F JETTIED HALF-TIMBERED ARCHIVES)
  // =========================================================================
  const wallT = 4;
  // 1F Heavy Ashlar Stone Walls (y = GRADE..FLOOR2_Y)
  g.box(a, GRADE, d - wallT + 1, b, FLOOR2_Y, d, P.wallSecondary);
  g.box(a, GRADE, c, b, FLOOR2_Y, c + wallT - 1, P.wallSecondary);
  g.box(a, GRADE, c, a + wallT - 1, FLOOR2_Y, d, P.wallSecondary);
  g.box(b - wallT + 1, GRADE, c, b, FLOOR2_Y, d, P.wallSecondary);

  // Coarse ashlar dado skirt & chamfered stone stringcourse
  g.box(a - 1, GRADE, c - 1, b + 1, GRADE + 10, d + 1, P.foundationMid);
  g.box(a - 2, GRADE + 10, c - 2, b + 2, GRADE + 11, d + 2, P.quoinStone);
  g.clearBox(a + 3, GRADE + 1, c + 3, b - 3, GRADE + 11, d - 3);

  // 2F Heavy Timber Jetty Belt Beam & Brackets (y = FLOOR2_Y - 1..FLOOR2_Y + 2)
  g.box(a - 2, FLOOR2_Y - 1, c - 2, b + 2, FLOOR2_Y + 2, d + 2, P.timberDark);
  g.clearBox(a + 3, FLOOR2_Y - 1, c + 3, b - 3, FLOOR2_Y + 2, d - 3);
  for (let x = a + 10; x <= b - 10; x += 16) {
    g.box(x - 1, FLOOR2_Y - 5, d + 1, x + 1, FLOOR2_Y - 1, d + 3, P.timberMid);
    g.box(x - 1, FLOOR2_Y - 5, c - 3, x + 1, FLOOR2_Y - 1, c - 1, P.timberMid);
  }
  for (let z = c + 12; z <= d - 12; z += 16) {
    g.box(a - 3, FLOOR2_Y - 5, z - 1, a - 1, FLOOR2_Y - 1, z + 1, P.timberMid);
  }

  // 2F Warm Plaster & Half-Timbered Customs Officer Quarters & Archive Walls
  g.box(a, FLOOR2_Y + 1, d - wallT + 1, b, PLATE, d, P.wallPrimary);
  g.box(a, FLOOR2_Y + 1, c, b, PLATE, c + wallT - 1, P.wallPrimary);
  g.box(a, FLOOR2_Y + 1, c, a + wallT - 1, PLATE, d, P.wallPrimary);
  g.box(b - wallT + 1, FLOOR2_Y + 1, c, b, PLATE, d, P.wallPrimary);

  // Upper Wall-Plate Timber Cornice
  g.box(a - 2, PLATE - 2, c - 2, b + 2, PLATE + 1, d + 2, P.timberDark);
  g.clearBox(a + 3, PLATE - 2, c + 3, b - 3, PLATE + 1, d - 3);

  // =========================================================================
  // 3. EAST WING: DRIVE-THROUGH CARAVAN INSPECTION ARCADE & WEIGHBRIDGE
  // =========================================================================
  // Heavy east arcade outer wall & piers (x = ARC_X1 - 3..ARC_X1, y = GRADE..FLOOR2_Y + 14)
  const arcTopY = FLOOR2_Y + 14; // 83
  // Massive stone arcade piers along east flank with open arched freight bays
  for (const pz of [c, c + 32, zMid - 4, d - 34, d - 4]) {
    g.box(ARC_X1 - 5, GRADE, pz, ARC_X1 + 2, arcTopY, pz + 8, P.foundationMid);
    g.box(ARC_X1 - 6, GRADE, pz - 1, ARC_X1 + 3, GRADE + 6, pz + 9, P.quoinStone);
    g.box(ARC_X1 - 6, arcTopY - 4, pz - 1, ARC_X1 + 3, arcTopY, pz + 9, P.quoinStone);
  }
  // Upper stone spandrel beam & timber eaves lintel spanning the east arcade
  g.box(ARC_X1 - 5, FLOOR2_Y - 6, c, ARC_X1 + 2, arcTopY, d, P.wallSecondary);
  g.box(ARC_X1 - 6, arcTopY - 2, c - 2, ARC_X1 + 3, arcTopY + 1, d + 2, P.timberDark);

  // South & North towering stone-and-timber caravan drive-through arches (unobstructed!)
  for (const [az, faceName, dirZ] of [
    [d, 'front', 1],
    [c, 'rear', -1],
  ]) {
    const z0 = dirZ > 0 ? az - 5 : az;
    const z1 = dirZ > 0 ? az : az + 5;
    g.box(ARC_X0, GRADE, z0, ARC_X1, arcTopY, z1, P.wallSecondary);
    // Clear wide, tall wagon drive-through archway (34 vox W x 48 vox H = 2.125m x 3.0m)
    const arcSpring = GRADE + ARC_H - 14; // 50
    g.clearBox(ARC_MID_X - ARC_HALF, GRADE + 1, z0 - 2, ARC_MID_X + ARC_HALF, arcSpring, z1 + 2);
    for (let dx = -ARC_HALF; dx <= ARC_HALF; dx += 1) {
      const hArc = Math.floor(Math.sqrt(Math.max(0, ARC_HALF * ARC_HALF - dx * dx)) * 0.78);
      g.clearBox(ARC_MID_X + dx, arcSpring, z0 - 2, ARC_MID_X + dx, arcSpring + hArc, z1 + 2);
    }
    const fArc = wallFrame(g, faceName, az);
    archRing(fArc, {
      center: ARC_MID_X,
      spring: arcSpring,
      radius: ARC_HALF,
      thickness: 3,
      depth: 3,
      stone: P.quoinStone,
      joint: P.foundationDark,
      key: P.brassGold,
    });
  }

  // Sloped slate lean-to roof over the east caravan inspection arcade (x = b..ARC_X1+5)
  for (let dx = 0; dx <= 54; dx += 2) {
    const ry = PLATE - 4 - Math.floor(dx * 0.52);
    g.box(b + dx, ry - 1, c - 4, b + dx + 2, ry + 1, d + 4, P.roofMain);
  }
  // Freight canvas awning cloth along the east arcade bays (clothParts)
  for (const az of [c + 20, d - 20]) {
    g.box(ARC_X1 + 1, FLOOR2_Y - 5, az - 10, ARC_X1 + 4, FLOOR2_Y - 4, az + 10, P.timberDark);
    clothRaw.push({
      gx: ARC_X1 + 4.5,
      gy: FLOOR2_Y - 12,
      gz: az,
      rot: [0, Math.PI * 0.5, 0],
      size: [0.70, 0.95],
      tint: 0x2b5570,
    });
  }

  // Inlaid forged-iron caravan weighbridge deck flush in the arcade floor (zero trip hazard!)
  g.box(ARC_MID_X - 13, GRADE, zMid - 18, ARC_MID_X + 13, GRADE, zMid + 18, P.ironPlate, MAT_METAL);
  g.box(ARC_MID_X - 11, GRADE, zMid - 16, ARC_MID_X + 11, GRADE, zMid + 16, P.timberMid);
  // Overhead cantilevered brass balance scale beam & twin suspended weigh pans (high above wagon clearance!)
  const scaleY = GRADE + 44; // 60 (2.75m above floor)
  g.box(b, scaleY, zMid - 2, ARC_MID_X + 4, scaleY + 2, zMid + 2, P.timberDark);
  g.box(ARC_MID_X - 1, scaleY - 3, zMid - 14, ARC_MID_X + 1, scaleY - 1, zMid + 14, P.brassGold, MAT_METAL);
  for (const sz of [zMid - 13, zMid + 13]) {
    g.box(ARC_MID_X, scaleY - 10, sz, ARC_MID_X, scaleY - 3, sz, P.ironDark, MAT_METAL);
    g.box(ARC_MID_X - 3, scaleY - 12, sz - 3, ARC_MID_X + 3, scaleY - 11, sz + 3, P.brassGold, MAT_METAL);
  }
  // Interior customs pass-through barred tax inspection window in the dividing wall (x = b)
  g.clearBox(b - 4, GRADE + 16, zMid - 10, b + 1, GRADE + 34, zMid + 10);
  g.box(b - 5, GRADE + 14, zMid - 12, b + 2, GRADE + 16, zMid + 12, P.quoinStone);
  for (let bz = zMid - 8; bz <= zMid + 8; bz += 4) {
    g.box(b - 1, GRADE + 17, bz, b - 1, GRADE + 33, bz, P.ironDark, MAT_METAL);
  }
  // Open pedestrian archway connecting 1F customs hall into the east arcade near south end (z = d - 28..d - 12)
  g.clearBox(b - 5, GRADE + 1, d - 28, b + 2, GRADE + 38, d - 12);

  // =========================================================================
  // 4. FOUR-FACADE STEPPED BUTTRESSES, HALF-TIMBERED FRAMING & PORTICO
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Corner & bay stepped stone buttresses on 1F + projecting 2F half-timber posts
  for (const bx of [a + 2, a + 42, b - 42, b - 2]) {
    steppedPier(fFront, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.quoinStone, trim: P.foundationDark });
    steppedPier(fRear, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.quoinStone, trim: P.foundationDark });
    fFront(bx - 2, FLOOR2_Y + 2, 0, bx + 2, PLATE, 2, P.timberDark);
    fRear(bx - 2, FLOOR2_Y + 2, 0, bx + 2, PLATE, 2, P.timberDark);
  }
  for (const bz of [c + 2, c + 38, d - 38, d - 2]) {
    steppedPier(fLeft, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.quoinStone, trim: P.foundationDark });
    fLeft(bz - 2, FLOOR2_Y + 2, 0, bz + 2, PLATE, 2, P.timberDark);
    fRight(bz - 2, FLOOR2_Y + 2, 0, bz + 2, PLATE, 2, P.timberDark);
  }
  // Horizontal 2F mid-rails & diagonal timber braces on all 4 facades
  const yRail2F = FLOOR2_Y + 22;
  fFront(a, yRail2F, 1, b, yRail2F + 2, 2, P.timberDark);
  fRear(a, yRail2F, 1, b, yRail2F + 2, 2, P.timberDark);
  fLeft(c, yRail2F, 1, d, yRail2F + 2, 2, P.timberDark);
  fRight(c, yRail2F, 1, d, yRail2F + 2, 2, P.timberDark);

  for (let k = 0; k < 12; k += 2) {
    fFront(a + 4 + k, FLOOR2_Y + 4 + k, 1, a + 6 + k, FLOOR2_Y + 6 + k, 2, P.timberMid);
    fFront(b - 6 - k, FLOOR2_Y + 4 + k, 1, b - 4 - k, FLOOR2_Y + 6 + k, 2, P.timberMid);
    fRear(a + 4 + k, FLOOR2_Y + 4 + k, 1, a + 6 + k, FLOOR2_Y + 6 + k, 2, P.timberMid);
    fRear(b - 6 - k, FLOOR2_Y + 4 + k, 1, b - 4 - k, FLOOR2_Y + 6 + k, 2, P.timberMid);
    fLeft(c + 4 + k, FLOOR2_Y + 4 + k, 1, c + 6 + k, FLOOR2_Y + 6 + k, 2, P.timberMid);
    fLeft(d - 6 - k, FLOOR2_Y + 4 + k, 1, d - 4 - k, FLOOR2_Y + 6 + k, 2, P.timberMid);
  }

  // Front Grand Arched Customs Portal & Bronze Balance-Scale Pedimented Portico
  const doorSpring = GRADE + DOOR_H - 12;
  g.clearBox(mid - DOOR_HALF, GRADE + 1, d - 6, mid + DOOR_HALF, doorSpring, d + 4);
  for (let dx = -DOOR_HALF; dx <= DOOR_HALF; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dx * dx)) * 0.66);
    g.clearBox(mid + dx, doorSpring, d - 6, mid + dx, doorSpring + hArc, d + 4);
  }
  g.box(mid - DOOR_HALF - 3, GRADE + 1, d - 1, mid - DOOR_HALF - 1, doorSpring + 2, d + 3, P.quoinStone);
  g.box(mid + DOOR_HALF + 1, GRADE + 1, d - 1, mid + DOOR_HALF + 3, doorSpring + 2, d + 3, P.quoinStone);
  archRing(fFront, {
    center: mid,
    spring: doorSpring,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: P.quoinStone,
    joint: P.foundationDark,
    key: P.brassGold,
  });
  // Folded-back iron-strapped oak entry doors
  g.box(mid - DOOR_HALF, GRADE + 1, d - 11, mid - DOOR_HALF + 2, doorSpring - 2, d - 3, P.timberDark);
  g.box(mid + DOOR_HALF - 2, GRADE + 1, d - 11, mid + DOOR_HALF, doorSpring - 2, d - 3, P.timberDark);

  // Front Portico Stone-Base Timber Columns, Beam & Bronze Balance-Scale Pediment (z = d..portZ1)
  const portBeamY = FLOOR2_Y - 2; // 67
  for (const px of [portX0 + 4, mid - 22, mid + 22, portX1 - 4]) {
    g.box(px - 3, GRADE + 1, portZ1 - 5, px + 3, GRADE + 10, portZ1 + 1, P.foundationMid);
    g.box(px - 2, GRADE + 11, portZ1 - 4, px + 2, portBeamY - 2, portZ1, P.timberDark);
    g.box(px - 3, portBeamY - 2, portZ1 - 5, px + 3, portBeamY, portZ1 + 1, P.quoinStone);
  }
  g.box(portX0, portBeamY, d, portX1, portBeamY + 4, portZ1 + 1, P.timberDark);
  // Triangular pediment gable above front portico (y = 72..92)
  const pedH = 20;
  for (let py = 0; py <= pedH; py += 2) {
    const hs = Math.round(((pedH - py) / pedH) * 34);
    if (hs < 2) break;
    g.box(mid - hs, portBeamY + 5 + py, d, mid + hs, portBeamY + 6 + py, portZ1 - 1, P.wallPrimary);
    g.box(mid - hs - 2, portBeamY + 5 + py, d - 2, mid - hs + 2, portBeamY + 7 + py, portZ1 + 2, P.roofMain);
    g.box(mid + hs - 2, portBeamY + 5 + py, d - 2, mid + hs + 2, portBeamY + 7 + py, portZ1 + 2, P.roofMain);
  }
  g.box(mid - 2, portBeamY + 5 + pedH, d - 2, mid + 2, portBeamY + 8 + pedH, portZ1 + 3, P.roofRidge);

  // Sculpted Bronze Balance-Scale Crest Medallion inside the Portico Tympanum
  const crestY = portBeamY + 13;
  // Central balance pillar & fulcrum
  g.box(mid - 1, crestY - 5, portZ1, mid + 1, crestY + 5, portZ1 + 1, P.brassGold, MAT_METAL);
  g.box(mid - 4, crestY - 6, portZ1, mid + 4, crestY - 5, portZ1 + 1, P.bronzeMid, MAT_METAL);
  // Balance crossbar & twin hanging bronze scale pans
  g.box(mid - 11, crestY + 3, portZ1, mid + 11, crestY + 4, portZ1 + 1, P.brassGold, MAT_METAL);
  for (const sx of [-10, 10]) {
    g.box(mid + sx, crestY - 2, portZ1, mid + sx, crestY + 3, portZ1 + 1, P.ironDark, MAT_METAL);
    g.box(mid + sx - 3, crestY - 4, portZ1, mid + sx + 3, crestY - 2, portZ1 + 1, P.brassGold, MAT_METAL);
  }

  // Customs heraldic banners & warm lanterns flanking portico
  clothRaw.push(
    { gx: mid - 26, gy: FLOOR2_Y + 14, gz: d + 3.5, size: [0.62, 1.40], tint: 0x2b5570 },
    { gx: mid + 26, gy: FLOOR2_Y + 14, gz: d + 3.5, size: [0.62, 1.40], tint: 0xd9a848 },
    { gx: ARC_MID_X, gy: FLOOR2_Y + 2, gz: d + 3.5, size: [0.70, 1.25], tint: 0x2b5570 }
  );
  buildWallLantern(g, mid - 22, GRADE + 38, d + 1, 0, 1, P);
  buildWallLantern(g, mid + 22, GRADE + 38, d + 1, 0, 1, P);

  // =========================================================================
  // 5. FOUR-FACADE WINDOWS (INCLUDING IRON-BARRED CUSTOMS TAX TELLER WINDOW)
  // =========================================================================
  // Front flanking bays: left glazed window, right iron-barred customs tax teller window!
  buildCustomsWindow(g, 'front', d, a + 22, GRADE + 16, 7, 26, P, panes, 0xc9e4f0, false);
  buildCustomsWindow(g, 'front', d, b - 22, GRADE + 16, 8, 26, P, panes, 0xd8ecf5, true);
  buildCustomsWindow(g, 'front', d, a + 22, FLOOR2_Y + 12, 7, 24, P, panes, 0xf2dfa8, false);
  buildCustomsWindow(g, 'front', d, b - 22, FLOOR2_Y + 12, 7, 24, P, panes, 0xf2dfa8, false);

  // Rear facade windows (3 balanced bays on 1F & 2F)
  for (const rx of [a + 24, mid, b - 24]) {
    buildCustomsWindow(g, 'rear', c, rx, GRADE + 16, 7, 26, P, panes, 0xc9e4f0, rx === b - 24);
    buildCustomsWindow(g, 'rear', c, rx, FLOOR2_Y + 12, 7, 24, P, panes, 0xf2dfa8, false);
  }
  buildWallLantern(g, mid - 20, GRADE + 38, c - 1, 0, -1, P);
  buildWallLantern(g, mid + 20, GRADE + 38, c - 1, 0, -1, P);

  // West facade windows flanking the central chimney stack (north & south bays)
  for (const wz of [c + 22, d - 22]) {
    buildCustomsWindow(g, 'left', a, wz, GRADE + 16, 7, 26, P, panes, 0xc9e4f0, false);
    buildCustomsWindow(g, 'left', a, wz, FLOOR2_Y + 12, 7, 24, P, panes, 0xf2dfa8, false);
  }
  buildWallLantern(g, a - 1, GRADE + 38, zMid - 20, -1, 0, P);
  buildWallLantern(g, a - 1, GRADE + 38, zMid + 20, -1, 0, P);

  // East upper 2F windows above the caravan inspection arcade roof
  for (const ez of [c + 24, zMid, d - 24]) {
    buildCustomsWindow(g, 'right', b, ez, FLOOR2_Y + 14, 7, 22, P, panes, 0xf2dfa8, false);
  }

  // =========================================================================
  // 6. STEEP SLATE ROOF, GLAZED DORMERS & TRUE OPEN-FLUE HEARTH CHIMNEY
  // =========================================================================
  const roofRise = 44; // ridge at PLATE + 44 = 158
  const halfDepth = Math.floor((d - c) / 2); // 64
  for (let dy = 0; dy <= roofRise; dy += 2) {
    const zOff = Math.round(((roofRise - dy) / roofRise) * (halfDepth + 6));
    const y = PLATE + dy;
    if (zOff >= 2) {
      const z0Wall = Math.max(c, zMid - zOff + 4);
      const z1Wall = Math.min(d, zMid + zOff - 4);
      if (z1Wall > z0Wall) {
        g.box(a, y, z0Wall, a + 3, y + 1, z1Wall, P.wallPrimary);
        g.box(b - 3, y, z0Wall, b, y + 1, z1Wall, P.wallPrimary);
      }
    }
    const zSouth = zMid + zOff;
    const zNorth = zMid - zOff;
    g.box(a - 6, y, zSouth - 3, b + 6, y + 2, zSouth + 2, P.roofMain);
    g.box(a - 6, y, zNorth - 2, b + 6, y + 2, zNorth + 3, P.roofMain);
  }
  // Brass-ochre ridge crest tiles & timber ridge beam
  g.box(a - 8, PLATE + roofRise + 1, zMid - 2, b + 8, PLATE + roofRise + 4, zMid + 2, P.roofRidge);
  g.box(a - 6, PLATE + roofRise - 2, zMid - 1, b + 6, PLATE + roofRise, zMid + 1, P.timberDark);

  // Front & Rear Glazed Clerestory Dormers (采光老虎窗)
  for (const [dz, dirZ] of [
    [d - 10, 1],
    [c + 10, -1],
  ]) {
    const dZ0 = dirZ > 0 ? dz - 10 : dz - 6;
    const dZ1 = dirZ > 0 ? dz + 6 : dz + 10;
    const faceZ = dirZ > 0 ? dZ1 : dZ0;
    const dY0 = PLATE + 4;
    const dY1 = PLATE + 26;
    g.box(mid - 14, dY0, dZ0, mid + 14, dY1, dZ1, P.wallPrimary);
    g.clearBox(mid - 10, dY0 + 2, dZ0 + 2, mid + 10, dY1 - 4, dZ1 - 2);
    // Dormer pitched roof
    for (let py = 0; py <= 12; py += 2) {
      const hs = Math.round(((12 - py) / 12) * 16);
      g.box(mid - hs, dY1 + py, dZ0 - 2, mid + hs, dY1 + py + 2, dZ1 + 2, P.roofAlt);
    }
    g.box(mid - 2, dY1 + 12, dZ0 - 2, mid + 2, dY1 + 14, dZ1 + 2, P.roofRidge);
    // Dormer glazed window & mullions
    g.clearBox(mid - 7, dY0 + 4, faceZ - 2, mid + 7, dY1 - 4, faceZ + 2);
    g.box(mid, dY0 + 4, faceZ, mid, dY1 - 4, faceZ, P.timberDark);
    g.box(mid - 7, dY0 + 11, faceZ, mid + 7, dY0 + 11, faceZ, P.timberDark);
    panes.push({
      gx: mid,
      gy: (dY0 + dY1) * 0.5,
      gz: faceZ - dirZ * 0.5,
      rot: [0, dirZ > 0 ? 0 : Math.PI, 0],
      size: [+(14 * VS).toFixed(4), +(14 * VS).toFixed(4)],
      tint: 0xf4e3ad,
    });
  }

  // West-Wall Customs Accounting Hearth & True Continuous Open-Flue Chimney Stack (y = 0..176)
  const chimX0 = a - 6; // 16
  const chimX1 = a + 8; // 30
  const chimZ0 = zMid - 10; // 78
  const chimZ1 = zMid + 10; // 98
  const chimTop = PLATE + roofRise + 18; // 176
  // Solid stone chimney foundation & tapering outer masonry breast
  g.box(chimX0, 0, chimZ0, chimX1, FLOOR2_Y + 8, chimZ1, P.foundationMid);
  g.box(chimX0 + 1, FLOOR2_Y + 9, chimZ0 + 2, chimX1 - 2, chimTop - 6, chimZ1 - 2, P.quoinStone);
  // Molded chimney crown cornice & terracotta flue rim
  g.box(chimX0 - 1, chimTop - 5, chimZ0, chimX1, chimTop - 2, chimZ1, P.foundationDark);
  g.box(chimX0 + 1, chimTop - 1, chimZ0 + 2, chimX1 - 2, chimTop, chimZ1 - 2, P.hearthBrick);
  // 1F Customs Hall Hearth Firebox opening (facing East into the 1F hall) & oak mantel
  g.clearBox(a + 1, GRADE + 2, zMid - 6, chimX1 + 2, GRADE + 20, zMid + 6);
  g.box(a + 2, GRADE + 1, zMid - 5, a + 6, GRADE + 3, zMid + 5, P.hearthBrick);
  g.box(a + 3, GRADE + 3, zMid - 3, a + 5, GRADE + 5, zMid + 3, P.emberGlow, MAT_LAMP);
  g.box(chimX1 - 1, GRADE + 21, zMid - 10, chimX1 + 2, GRADE + 24, zMid + 10, P.timberDark);
  // TRUE CONTINUOUS OPEN FLUE SHAFT from firebox straight through chimney crown to open sky!
  g.clearBox(chimX0 + 4, GRADE + 18, zMid - 3, chimX1 - 5, chimTop + 4, zMid + 3);

  // =========================================================================
  // 7. 2F DECK, ARCHIVE GALLERY & SOLID 18-TREAD WALKABLE STAIRCASE
  // =========================================================================
  g.box(a + 3, FLOOR2_Y - 2, c + 3, b - 3, FLOOR2_Y, d - 3, P.plankLight);
  for (let x = a + 18; x <= b - 18; x += 20) {
    g.box(x - 1, FLOOR2_Y - 5, c + 4, x + 1, FLOOR2_Y - 3, d - 4, P.timberDark);
  }
  // Keep chimney shaft clear through 2F floor
  g.clearBox(chimX0 + 4, FLOOR2_Y - 3, zMid - 3, chimX1 - 5, FLOOR2_Y + 2, zMid + 3);

  // Solid 18-tread walkable timber-and-stone staircase along north-east interior wall (ascending North)
  const stairX0 = b - 4 - STAIR_WIDTH; // 138
  const stairX1 = stairX0 + STAIR_WIDTH - 1; // 153
  const stairStartZ = d - 28; // 124 (leaves clear corridor to east arcade doorway at z=124..140!)
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN; // 52
  g.clearBox(stairX0 - 1, FLOOR2_Y - 5, stairEndZ - 2, stairX1 + 1, FLOOR2_Y + 2, stairStartZ + 2);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + 2 + i * STAIR_RISE;
    const tz = stairStartZ - i * STAIR_RUN;
    g.box(stairX0, GRADE, tz - STAIR_RUN + 1, stairX1, ty, tz, P.foundationMid);
    g.box(stairX0, ty, tz - STAIR_RUN + 1, stairX1, ty, tz, P.plankLight);
  }
  // 2F stairwell protective oak balustrade
  g.box(stairX0 - 2, FLOOR2_Y + 1, stairEndZ, stairX0 - 1, FLOOR2_Y + 13, stairStartZ, P.timberDark);
  g.clearBox(stairX0 - 2, FLOOR2_Y + 3, stairEndZ + 4, stairX0 - 1, FLOOR2_Y + 11, stairStartZ - 4);
  for (let bz = stairEndZ + 8; bz <= stairStartZ - 8; bz += 10) {
    g.box(stairX0 - 2, FLOOR2_Y + 1, bz, stairX0 - 1, FLOOR2_Y + 12, bz + 1, P.timberMid);
  }

  // Guarantee zero solid occlusion behind window glass panes (recessed mullions preserved)
  for (const p of panes) {
    const hw = Math.max(1, Math.floor((p.size[0] * 0.42) / VS));
    const hh = Math.max(1, Math.floor((p.size[1] * 0.42) / VS));
    const isSide = Math.abs(Math.sin(p.rot?.[1] || 0)) > 0.5;
    const gx = Math.round(p.gx);
    const gy = Math.round(p.gy);
    const gz = Math.round(p.gz);
    if (!isSide) g.clearBox(gx - hw, gy - hh, gz - 2, gx + hw, gy + hh, gz + 2);
    else g.clearBox(gx - 2, gy - hh, gz - hw, gx + 2, gy + hh, gz + hw);
  }
  // Anchor every clothPart top pin line with notched mounting brackets so maxGap <= 1 voxel
  for (const cp of clothRaw) {
    const ry = cp.rot?.[1] || 0;
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const w = cp.size[0];
    const h = cp.size[1];
    const pinY = Math.round(cp.gy + (h * 0.5) / VS);
    for (const t of [-0.4, 0, 0.4]) {
      const px = Math.round(cp.gx + (t * w * cosY) / VS);
      const pz = Math.round(cp.gz - (t * w * sinY) / VS);
      if (px >= 1 && px < g.dimX - 1 && pinY >= 1 && pinY < g.dimY - 1 && pz >= 1 && pz < g.dimZ - 1) {
        g.box(px - 1, pinY - 1, pz - 1, px + 1, pinY + 1, pz + 1, P.timberDark);
        g.box(px, pinY, pz, px, pinY, pz, P.brassAccent ?? P.timberMid);
      }
    }
  }

  // =========================================================================
  // 8. INSPECT GRID, COORDINATE NORMALIZATION & FINISH
  // =========================================================================
  ctx.inspectGrid?.(g, 'root');

  const occ = (() => {
    let minX = g.dimX;
    let maxX = -1;
    let minY = g.dimY;
    let maxY = -1;
    let minZ = g.dimZ;
    let maxZ = -1;
    for (let y = 0; y < g.dimY; y += 1) {
      for (let z = 0; z < g.dimZ; z += 1) {
        for (let x = 0; x < g.dimX; x += 1) {
          if (g.get(x, y, z)) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            if (z < minZ) minZ = z;
            if (z > maxZ) maxZ = z;
          }
        }
      }
    }
    return {
      minX,
      maxX,
      minY,
      maxY,
      minZ,
      maxZ,
      cx: (minX + maxX + 1) * 0.5,
      cz: (minZ + maxZ + 1) * 0.5,
      span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    };
  })();

  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const stairRect = Object.freeze({
    x: +((((stairX0 + stairX1) * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((stairEndZ + stairStartZ) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +((STAIR_WIDTH * 0.5 * VS).toFixed(4)),
    hz: +(((TREADS * STAIR_RUN * 0.5) * VS).toFixed(4)),
  });

  const doorFront = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(DOOR_HALF * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const stairs = Object.freeze({
    type: 'straight_timber_stone_stair',
    x: stairX0,
    z: stairStartZ,
    width: STAIR_WIDTH,
    treads: TREADS,
    run: STAIR_RUN,
    rise: STAIR_RISE,
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'customs_tax_declaration_hall_1f',
        kind: 'frontier_customs_ground_hall',
        floorId: 0,
        floorY: 0,
        ceiling: UPPER_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorFront]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'customs_officer_ledger_chamber_2f',
        kind: 'frontier_customs_upper_archives',
        floorId: 1,
        floorY: UPPER_METERS,
        ceiling: STORY2_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xe8d8a4,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.068,
        phase: cp.phase ?? +(idx * 0.73).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    chimneyFlue: Object.freeze({
      openThroughRoof: true,
      crownPosition: Object.freeze([lx((chimX0 + chimX1) * 0.5), ly(chimTop), lz(zMid)]),
    }),
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: mid, z: zMid, tag: 'customs_duty_counter_desk', reservedOnly: true }),
      Object.freeze({ floor: 0, x: b - 18, z: zMid, tag: 'iron_tax_strongbox_alcove', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: zMid, tag: 'chief_customs_officer_ledger_desk', reservedOnly: true }),
      Object.freeze({ floor: 1, x: a + 28, z: c + 24, tag: 'tariff_permit_archive_racks', reservedOnly: true }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.975},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.3191,"y":0,"z":-0.0187},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3191,"y":0,"z":-0.7687},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3191,"y":0,"z":-0.0187},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.3191,"y":0,"z":1.2113},"yaw":3.1416},"contactLocal":{"position":{"x":1.3191,"y":0,"z":0.4612},"yaw":3.1416},"exitLocal":{"position":{"x":1.3191,"y":0,"z":1.2113},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3191,"y":0,"z":-0.2225},"yaw":3.1416},"contactLocal":{"position":{"x":1.3191,"y":0,"z":-0.9225},"yaw":3.1416},"exitLocal":{"position":{"x":1.3191,"y":0,"z":-0.2225},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.975]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.3191,0,-0.7687],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.3191,0,0.4612]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3191,0,-0.9225],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.3626,11.8625,11.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6733,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.2914,"z":0,"hx":2.4824,"hz":3.895,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.5224,"z":0,"hx":2.2514,"hz":3.895,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.0502,0,0],[1.3967,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.2914,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.5224,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.6733,"z":0,"hx":2.1005,"hz":3.895,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.1404,"z":0,"hx":2.6334,"hz":3.895,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.623,0,0],[0.8237,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.6733,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.1404,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
