/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_guild_t1.js
 * LA17 Seat 10 Standalone Architectural Module:
 * `c7_town_guild_t1` - 领地公会大厅一阶 / 冒险者委托分会所 (Bounty Liaison Outpost T1).
 *
 * Compact Tier-1 1.5-story stone-and-timber adventurer guild liaison outpost featuring:
 *  1. Solid dressed-stone foundation (`GRADE = 14`, `minY = -0.875m`), corner quoins,
 *     and stepped stone buttresses (`steppedPier`) across all four elevations.
 *  2. Front (+Z) stone-and-timber gabled entry porch (`archRing`) with hanging
 *     storm lanterns, plus a cantilevered timber bounty notice gallery displaying
 *     parchment quest notices, alongside a front-east hitching rail.
 *  3. West (-X) stone hearth fireplace opening into the 1F great hall with a true
 *     hollow vertical through-flue chimney rising uninterrupted to the open crown.
 *  4. East (+X) projecting timber-framed scout gear alcove and deeply recessed
 *     glazed windows (`glassPanes`) on all four facades, accented with crimson-rust
 *     guild crest banners and porch awning (`clothParts`).
 *  5. Enterable 1.5-story interior with 1F reception counter, adventurer briefing
 *     table, hearth, and solid wooden staircase ascending to the open-railed
 *     mezzanine storage & scout loft.
 */

import {
  finish,
  grid,
  lockRoof,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_guild_t1';

const VS = 1 / 16;
const DIM_X = 188;
const DIM_Y = 172;
const DIM_Z = 172;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 32;
const B = 152;
const C = 30;
const D = 126;
const MID_X = 92;
const MEZZ_Y = 62;
const PLATE = 98;
const RISE = 36;
const RIDGE_Y = PLATE + RISE;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 716,
  name: '领地公会大厅一阶',
  nameEn: 'Bounty Liaison Outpost',
  lore: '条石实心底座托起的石木一层半挑高冒险者委托分会所，门前建石砌门廊与木构悬挑委托告示廊，厅内设贯通烟道石砌壁炉、橡木接待柜台与冒险者议事长桌，实心木梯通往夹层斥候储藏阁。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'territory_guild_t1',
  stories: 2,
  doorClearWidthM: 2.5,
  tags: Object.freeze(['territory_kit', 'adventurer_branch', 'tier_1', 'bounty_board', 'guild']),
  kit: Object.freeze({
    upgradeLineId: 'adventurer_branch',
    tier: 1,
    maxTier: 3,
    prerequisiteId: null,
    buildCostGp: 140,
    timberUnits: 34,
    stoneUnits: 14,
    ironUnits: 6,
    residentBeds: 2,
    jobSlots: 2,
    jobRoleTag: 'guild_clerk',
    defenseRating: 10,
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  storyHeightsMeters: Object.freeze([3.0, 2.25]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 2.5, height: 2.375 }),
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: MEZZ_Y,
    plate: PLATE,
    rise: RISE,
    doorHalf: 20,
    doorH: 38,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'guild_reception_hall_1f',
      name: '一层委托接待大堂与壁炉厅',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -3.5625, maxX: 3.3125, minY: 0.25, maxY: 3.0, minZ: -3.1875, maxZ: 2.1875 }),
      features: Object.freeze(['橡木委托接待柜台', '冒险者议事长桌与长凳', '西墙贯通烟道石砌壁炉', '通往夹层实心木楼梯']),
    }),
    Object.freeze({
      id: 'scout_mezzanine_loft',
      name: '一层半夹层斥候储藏阁',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -3.5625, maxX: 3.3125, minY: 3.25, maxY: 5.5, minZ: -3.1875, maxZ: -0.625 }),
      features: Object.freeze(['挑高木护栏观景廊', '委托补给箱与木架', '初级巡逻斥候宿铺']),
    }),
  ]),
});

const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x575046),
  plinth: paint('ashlar', 0x72695c),
  dado: paint('ashlar', 0x827666),
  quoin: paint('ashlar', 0x918574),
  chimneyStone: paint('ashlar', 0x6a6359),
  wall: paint('plaster', 0xd1b993),
  timber: paint('timber', 0x5c3a24),
  timberDark: paint('timber', 0x412716),
  plank: paint('timber', 0xa67346),
  plankDark: paint('timber', 0x835733),
  floorTile: paint('tile', 0x847664),
  paving: paint('tile', 0x766e63),
  roof: paint('thatch', 0xa67432),
  roofDark: paint('thatch', 0x7c5421),
  roofLight: paint('thatch', 0xbc8840),
  shutter: paint('timber', 0x6e4429),
  iron: paint('metal', 0x3a3f47),
  bronze: paint('metal', 0xc2903e),
  parchment: paint('silk', 0xe6d6b0),
  waxRed: paint('silk', 0x9c3228),
  bannerRed: paint('silk', 0x9c3f2c),
  canvas: paint('silk', 0xd4b679),
  fireGlow: 0xff8230,
  lanternGlow: 0xffd27a,
});

const PAL_KEY = new Map([
  [PAL.stoneDeep, 'ashlar'],
  [PAL.plinth, 'ashlar'],
  [PAL.dado, 'ashlar'],
  [PAL.quoin, 'ashlar'],
  [PAL.chimneyStone, 'ashlar'],
  [PAL.wall, 'plaster'],
  [PAL.timber, 'timber'],
  [PAL.timberDark, 'timber'],
  [PAL.plank, 'timber'],
  [PAL.plankDark, 'timber'],
  [PAL.floorTile, 'tile'],
  [PAL.paving, 'tile'],
  [PAL.roof, 'thatch'],
  [PAL.roofDark, 'thatch'],
  [PAL.roofLight, 'thatch'],
  [PAL.shutter, 'timber'],
  [PAL.iron, 'forged_metal'],
  [PAL.bronze, 'forged_metal'],
  [PAL.parchment, 'silk'],
  [PAL.waxRed, 'silk'],
  [PAL.bannerRed, 'silk'],
  [PAL.canvas, 'silk'],
]);

function vxToWorld(vx, vy, vz) {
  return [
    Number(((vx - DIM_X * 0.5) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - DIM_Z * 0.5) * VS).toFixed(4)),
  ];
}

function addCorniceBand(g, x0, x1, z0, z1, y, proj, col) {
  g.box(x0 - proj, y, z0 - proj, x1 + proj, y + 1, z0, col);
  g.box(x0 - proj, y, z1, x1 + proj, y + 1, z1 + proj, col);
  g.box(x0 - proj, y, z0, x0, y + 1, z1, col);
  g.box(x1, y, z0, x1 + proj, y + 1, z1, col);
}

function addQuoinColumn(g, cx, cz, y0, y1, dx, dz, col) {
  for (let y = y0; y <= y1; y += 6) {
    const longX = ((y - y0) / 6) % 2 === 0;
    const wx = longX ? 5 : 3;
    const wz = longX ? 3 : 5;
    const x0 = dx < 0 ? cx - 1 : cx - wx + 1;
    const x1 = dx < 0 ? cx + wx - 1 : cx + 1;
    const z0 = dz < 0 ? cz - 1 : cz - wz + 1;
    const z1 = dz < 0 ? cz + wz - 1 : cz + 1;
    g.box(x0, y, z0, x1, Math.min(y + 4, y1), z1, col);
  }
}

function addLantern(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, PAL.iron, MAT_METAL);
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PAL.iron, MAT_METAL);
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 3, cz + 1, PAL.lanternGlow, MAT_LAMP);
  g.box(cx - 2, cy, cz - 2, cx + 2, cy, cz + 2, PAL.iron, MAT_METAL);
  g.box(cx - 2, cy + 1, cz - 2, cx - 2, cy + 3, cz - 2, PAL.iron, MAT_METAL);
  g.box(cx + 2, cy + 1, cz - 2, cx + 2, cy + 3, cz - 2, PAL.iron, MAT_METAL);
  g.box(cx - 2, cy + 1, cz + 2, cx - 2, cy + 3, cz + 2, PAL.iron, MAT_METAL);
  g.box(cx + 2, cy + 1, cz + 2, cx + 2, cy + 3, cz + 2, PAL.iron, MAT_METAL);
}

function addGuildWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.timber);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.timber);
  g.box(x0, y1 - 1, zIn, x1, y1, wallZ + outDir, PAL.timber);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 1, sillZ0, x1 + 2, y0, sillZ1, PAL.quoin);
  g.box(x0 - 1, y0 - 3, sillZ0, x0 + 1, y0 - 2, sillZ1, PAL.plinth);
  g.box(x1 - 1, y0 - 3, sillZ0, x1 + 1, y0 - 2, sillZ1, PAL.plinth);
  g.box(x0 - 2, y1 + 1, sillZ0, x1 + 2, y1 + 3, sillZ1, PAL.timberDark);
  const shZ0 = outDir > 0 ? wallZ : wallZ - 2;
  const shZ1 = outDir > 0 ? wallZ + 2 : wallZ;
  g.box(x0 - 4, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, PAL.shutter);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 4, y1 - 1, shZ1, PAL.shutter);
  const mullZ = wallZ - outDir;
  const midU = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(midU, y0 + 1, mullZ, midU, y1 - 1, mullZ, PAL.timberDark);
  g.box(x0 + 2, midY, mullZ, x1 - 2, midY, mullZ, PAL.timberDark);
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0xaed2de,
  });
}

function addGuildWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.timber);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.timber);
  g.box(xIn, y1 - 1, z0, wallX + outDir, y1, z1, PAL.timber);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 1, z0 - 2, sillX1, y0, z1 + 2, PAL.quoin);
  g.box(sillX0, y1 + 1, z0 - 2, sillX1, y1 + 3, z1 + 2, PAL.timberDark);
  const shX0 = outDir > 0 ? wallX : wallX - 2;
  const shX1 = outDir > 0 ? wallX + 2 : wallX;
  g.box(shX0, y0 + 1, z0 - 4, shX1, y1 - 1, z0 - 1, PAL.shutter);
  g.box(shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 4, PAL.shutter);
  const mullX = wallX - outDir;
  const midU = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, midU, mullX, y1 - 1, midU, PAL.timberDark);
  g.box(mullX, midY, z0 + 2, mullX, midY, z1 - 2, PAL.timberDark);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0xaed2de,
  });
}

function buildGuildT1Voxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, key) => _origBox(x0, y0, z0, x1, y1, z1, col, key ?? PAL_KEY.get(col) ?? 'ashlar');
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. SOLID STONE FOUNDATION (y = 0..GRADE+10) & FRONT ENTRY APRON
  // =========================================================================
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 1, D + 4, PAL.stoneDeep);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE + 4, D + 2, PAL.plinth);
  g.box(A, GRADE + 5, C, B, GRADE + 10, D, PAL.dado);
  addCorniceBand(g, A, B, C, D, GRADE + 10, 2, PAL.quoin);

  // Front (+Z) stone porch & cantilevered bounty gallery terrace
  g.box(A - 2, 0, D + 1, B + 2, GRADE - 1, D + 28, PAL.stoneDeep);
  g.box(A, GRADE, D + 1, B, GRADE + 2, D + 26, PAL.paving);
  for (let s = 0; s < 3; s++) {
    g.box(MID_X - 20, GRADE + s, D + 1, MID_X + 20, GRADE + s + 1, D + 22 - s * 4, PAL.paving);
  }

  // East (+X) scout gear alcove foundation & West (-X) chimney hearth foundation
  g.box(B + 1, 0, 52, B + 18, GRADE - 1, 104, PAL.stoneDeep);
  g.box(B + 1, GRADE, 54, B + 16, GRADE + 4, 102, PAL.plinth);
  g.box(A - 16, 0, 60, A - 1, GRADE - 1, 96, PAL.stoneDeep);
  g.box(A - 14, GRADE, 62, A - 1, GRADE + 4, 94, PAL.plinth);

  // =========================================================================
  // 2. MAIN 1.5-STORY STONE-AND-TIMBER HALL WALLS
  // =========================================================================
  // Lower stone-dado & timber-framed plaster walls (y = GRADE + 11 .. PLATE)
  g.box(A, GRADE + 11, C, B, GRADE + 26, D, PAL.dado);
  g.box(A, GRADE + 27, C, B, PLATE, D, PAL.wall);
  addCorniceBand(g, A, B, C, D, GRADE + 26, 2, PAL.timber);
  addCorniceBand(g, A, B, C, D, MEZZ_Y, 2, PAL.timber);
  addCorniceBand(g, A, B, C, D, PLATE - 2, 2, PAL.timber);

  // Carve tall 1.5-story interior cleanly (mezzanine covers rear half z = C+5 .. C+46)
  g.clear(A + 5, GRADE + 5, C + 5, B - 5, PLATE + 24, D - 5);
  g.box(A + 5, GRADE + 4, C + 5, B - 5, GRADE + 4, D - 5, PAL.floorTile);
  // Mezzanine timber deck along rear half (z = C + 5 .. C + 44)
  g.box(A + 5, MEZZ_Y, C + 5, B - 5, MEZZ_Y + 3, C + 44, PAL.plank);

  // =========================================================================
  // 3. CORNER QUOINS, STEPPED STONE BUTTRESSES & TIMBER FRAMING
  // =========================================================================
  addQuoinColumn(g, A, C, GRADE + 5, MEZZ_Y, -1, -1, PAL.quoin);
  addQuoinColumn(g, B, C, GRADE + 5, MEZZ_Y, 1, -1, PAL.quoin);
  addQuoinColumn(g, A, D, GRADE + 5, MEZZ_Y, -1, 1, PAL.quoin);
  addQuoinColumn(g, B, D, GRADE + 5, MEZZ_Y, 1, 1, PAL.quoin);

  const _wrapStamp = (st) => (u0, v0, d0, u1, v1, d1, col, key) => st(u0, v0, d0, u1, v1, d1, col, key ?? 'ashlar');
  const frontStamp = _wrapStamp(wallFrame(g, 'front', D));
  const rearStamp = _wrapStamp(wallFrame(g, 'rear', C));
  const leftStamp = _wrapStamp(wallFrame(g, 'left', A));
  const rightStamp = _wrapStamp(wallFrame(g, 'right', B));

  for (const bx of [A + 5, MID_X - 25, MID_X + 25, B - 5]) {
    steppedPier(frontStamp, { center: bx, base: GRADE, spring: PLATE - 8, half: 3, stone: PAL.plinth, trim: PAL.quoin });
    steppedPier(rearStamp, { center: bx, base: GRADE, spring: PLATE - 8, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }
  steppedPier(rearStamp, { center: MID_X, base: GRADE, spring: PLATE - 4, half: 4, stone: PAL.plinth, trim: PAL.quoin });

  for (const bz of [C + 8, D - 8]) {
    steppedPier(leftStamp, { center: bz, base: GRADE, spring: PLATE - 8, half: 3, stone: PAL.plinth, trim: PAL.quoin });
    steppedPier(rightStamp, { center: bz, base: GRADE, spring: PLATE - 8, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }

  // Projecting half-timber framing posts & diagonal knee braces on upper walls
  for (const tx of [A + 2, A + 32, MID_X - 24, MID_X + 24, B - 32, B - 2]) {
    g.box(tx - 1, GRADE + 27, D, tx + 1, PLATE, D + 1, PAL.timber);
    g.box(tx - 1, GRADE + 27, C - 1, tx + 1, PLATE, C, PAL.timber);
  }
  for (const tz of [C + 2, C + 32, D - 32, D - 2]) {
    g.box(A - 1, GRADE + 27, tz - 1, A, PLATE, tz + 1, PAL.timber);
    g.box(B, GRADE + 27, tz - 1, B + 1, PLATE, tz + 1, PAL.timber);
  }
  for (let i = 0; i < 16; i++) {
    const t = Math.floor(i * 1.1);
    g.box(A + 8 + t, MEZZ_Y + 4 + i, C - 1, A + 9 + t, MEZZ_Y + 5 + i, C, PAL.timberDark);
    g.box(B - 8 - t, MEZZ_Y + 4 + i, C - 1, B - 9 - t, MEZZ_Y + 5 + i, C, PAL.timberDark);
    g.box(A - 1, MEZZ_Y + 4 + i, C + 8 + t, A, MEZZ_Y + 5 + i, C + 9 + t, PAL.timberDark);
    g.box(B, MEZZ_Y + 4 + i, D - 8 - t, B + 1, MEZZ_Y + 5 + i, D - 9 - t, PAL.timberDark);
  }

  // =========================================================================
  // 4. MAIN PITCHED THATCH-SHINGLE GABLE ROOF & CENTRAL DORMER
  // =========================================================================
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: RISE,
    hip: false,
    sag: 2,
    cover: PAL.roof,
    wall: PAL.wall,
    over: 6,
  });

  // Exposed rafter tails & timber gable verge tie-beams
  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    g.box(rx - 1, PLATE - 3, D + 1, rx + 1, PLATE - 1, D + 5, PAL.timberDark);
    g.box(rx - 1, PLATE - 3, C - 5, rx + 1, PLATE - 1, C - 1, PAL.timberDark);
  }
  g.box(A - 1, PLATE + 14, C + 16, A, PLATE + 16, D - 16, PAL.timber);
  g.box(B, PLATE + 14, C + 16, B + 1, PLATE + 16, D - 16, PAL.timber);
  // Bronze ridge finials on East & West gable peaks
  g.box(A - 2, RIDGE_Y, 78, A, RIDGE_Y + 8, 78, PAL.bronze, MAT_METAL);
  g.box(B, RIDGE_Y, 78, B + 2, RIDGE_Y + 8, 78, PAL.bronze, MAT_METAL);

  // Front (+Z) & Rear (-Z) Roof Gable Dormers for 1.5-story loft light
  for (const [dz, dir] of [[D - 2, 1], [C + 2, -1]]) {
    const z0 = dir > 0 ? dz - 10 : dz - 10;
    const z1 = dir > 0 ? dz + 6 : dz + 10;
    g.box(MID_X - 14, PLATE - 4, z0, MID_X + 14, PLATE + 18, z1, PAL.wall);
    g.box(MID_X - 14, PLATE - 4, dir > 0 ? z1 - 1 : z0, MID_X - 12, PLATE + 18, dir > 0 ? z1 : z0 + 1, PAL.timber);
    g.box(MID_X + 12, PLATE - 4, dir > 0 ? z1 - 1 : z0, MID_X + 14, PLATE + 18, dir > 0 ? z1 : z0 + 1, PAL.timber);
    for (let step = 0; step <= 12; step++) {
      const hw = Math.max(1, 17 - Math.round((step * 17) / 12));
      g.box(MID_X - hw, PLATE + 16 + step, z0 - 2, MID_X + hw, PLATE + 17 + step, z1 + 2, step % 3 === 0 ? PAL.roofDark : PAL.roof);
    }
    addGuildWindowZ(g, MID_X - 8, MID_X + 8, PLATE - 1, PLATE + 13, dir > 0 ? z1 : z0, dir, glassPanes);
  }

  // =========================================================================
  // 5. FRONT (+Z) STONE ENTRY PORCH & CANTILEVERED BOUNTY NOTICE GALLERY
  // =========================================================================
  // Wide 2.5m arched front entrance (x = MID_X - 20 .. MID_X + 20, y = GRADE + 5 .. GRADE + 42)
  g.clear(MID_X - 20, GRADE + 5, D - 6, MID_X + 20, GRADE + 42, D + 4);
  archRing(frontStamp, {
    center: MID_X,
    spring: GRADE + 26,
    radius: 18,
    thickness: 4,
    depth: 3,
    stone: PAL.quoin,
    joint: PAL.plinth,
    key: PAL.bronze,
  });
  g.box(MID_X - 22, GRADE + 5, D - 2, MID_X - 20, GRADE + 40, D + 2, PAL.timberDark);
  g.box(MID_X + 20, GRADE + 5, D - 2, MID_X + 22, GRADE + 40, D + 2, PAL.timberDark);
  // Half-open oak guild doors swung inward
  g.box(MID_X - 19, GRADE + 5, D - 16, MID_X - 17, GRADE + 36, D - 3, PAL.plankDark);
  g.box(MID_X + 17, GRADE + 5, D - 16, MID_X + 19, GRADE + 36, D - 3, PAL.plankDark);
  for (const hy of [GRADE + 12, GRADE + 28]) {
    g.box(MID_X - 20, hy, D - 15, MID_X - 16, hy + 1, D - 4, PAL.iron, MAT_METAL);
    g.box(MID_X + 16, hy, D - 15, MID_X + 20, hy + 1, D - 4, PAL.iron, MAT_METAL);
  }

  // Stone-based heavy-timber gabled entry porch (x = MID_X - 24 .. MID_X + 24, z = D + 1 .. D + 22)
  for (const px of [MID_X - 22, MID_X + 22]) {
    g.box(px - 3, GRADE + 2, D + 16, px + 3, GRADE + 14, D + 22, PAL.plinth);
    g.box(px - 2, GRADE + 15, D + 17, px + 2, MEZZ_Y - 6, D + 21, PAL.timber);
  }
  g.box(MID_X - 24, MEZZ_Y - 8, D + 16, MID_X + 24, MEZZ_Y - 5, D + 22, PAL.timberDark);
  // Gabled porch roof
  for (let step = 0; step <= 14; step++) {
    const hw = Math.max(1, 27 - Math.round((step * 27) / 14));
    g.box(MID_X - hw, MEZZ_Y - 5 + step, D, MID_X + hw, MEZZ_Y - 4 + step, D + 24, step % 3 === 0 ? PAL.roofDark : PAL.roof);
  }
  // Forged-iron sword-and-shield guild crest plaque on porch gable
  g.box(MID_X - 4, MEZZ_Y - 2, D + 24, MID_X + 4, MEZZ_Y + 6, D + 25, PAL.bronze, MAT_METAL);
  g.box(MID_X - 1, MEZZ_Y - 4, D + 25, MID_X + 1, MEZZ_Y + 8, D + 25, PAL.iron, MAT_METAL);
  addLantern(g, MID_X - 16, GRADE + 30, D + 18);
  addLantern(g, MID_X + 16, GRADE + 30, D + 18);

  // Cantilevered Timber Bounty Notice Gallery (Front-West: x = A + 2 .. MID_X - 26, z = D + 1 .. D + 22)
  const NB_X0 = A + 4;
  const NB_X1 = MID_X - 28;
  // Cantilevered timber brackets & pitched shelter hood
  for (const bx of [NB_X0 + 2, NB_X1 - 2]) {
    g.box(bx - 1, GRADE + 34, D + 1, bx + 1, GRADE + 37, D + 20, PAL.timber);
    for (let k = 0; k < 8; k++) {
      g.box(bx - 1, GRADE + 26 + k, D + 1 + k, bx + 1, GRADE + 27 + k, D + 2 + k, PAL.timberDark);
    }
  }
  for (let dz = 0; dz <= 20; dz++) {
    const cy = GRADE + 42 - Math.floor((dz * 7) / 20);
    g.box(NB_X0 - 2, cy, D + dz, NB_X1 + 2, cy + 2, D + dz, dz % 3 === 0 ? PAL.roofDark : PAL.roof);
  }
  // Standing oak bounty notice board with pinned parchment quest notices & red wax seals
  g.box(NB_X0 + 2, GRADE + 2, D + 13, NB_X0 + 4, GRADE + 34, D + 15, PAL.timberDark);
  g.box(NB_X1 - 4, GRADE + 2, D + 13, NB_X1 - 2, GRADE + 34, D + 15, PAL.timberDark);
  g.box(NB_X0 + 4, GRADE + 10, D + 13, NB_X1 - 4, GRADE + 30, D + 15, PAL.plankDark);
  // 4 Parchment bounty sheets + wax seals
  for (const [px0, py0] of [[NB_X0 + 6, GRADE + 21], [NB_X0 + 18, GRADE + 21], [NB_X0 + 7, GRADE + 12], [NB_X0 + 19, GRADE + 12]]) {
    g.box(px0, py0, D + 15, px0 + 7, py0 + 6, D + 16, PAL.parchment);
    g.box(px0 + 3, py0 + 5, D + 16, px0 + 4, py0 + 5, D + 16, PAL.waxRed);
  }
  // Protective canvas valance under cantilevered notice gallery (`clothParts`)
  {
    const [cx, cy, cz] = vxToWorld((NB_X0 + NB_X1) * 0.5, GRADE + 33, D + 20.5);
    clothParts.push({
      position: [cx, cy, cz],
      size: [2.1, 0.44],
      rotation: [0, 0, 0],
      tint: 0xd4b679,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.3,
    });
  }

  // Front-East Hitching Rail & Empty Stone Horse Trough (zero water voxels)
  g.box(MID_X + 30, GRADE + 2, D + 18, MID_X + 32, GRADE + 18, D + 20, PAL.timberDark);
  g.box(B - 8, GRADE + 2, D + 18, B - 6, GRADE + 18, D + 20, PAL.timberDark);
  g.box(MID_X + 29, GRADE + 15, D + 18, B - 5, GRADE + 17, D + 20, PAL.timber);
  g.box(MID_X + 32, GRADE + 2, D + 6, B - 8, GRADE + 10, D + 14, PAL.plinth);
  g.clear(MID_X + 34, GRADE + 6, D + 8, B - 10, GRADE + 11, D + 12);

  // Flanking Crimson-Rust Adventurer Guild Crest Banners (`clothParts`)
  for (const [bx, ph] of [[A + 20, 0.5], [B - 20, 1.4]]) {
    g.box(bx - 4, MEZZ_Y + 26, D + 1, bx + 4, MEZZ_Y + 27, D + 5, PAL.iron, MAT_METAL);
    const [fx, fy, fz] = vxToWorld(bx, MEZZ_Y + 13, D + 5.2);
    clothParts.push({
      position: [fx, fy, fz],
      size: [0.64, 1.45],
      rotation: [0, 0, 0],
      tint: 0x9c3f2c,
      pin: 'top',
      amplitude: 0.08,
      phase: ph,
    });
  }
  // Rear center guild banner
  g.box(MID_X - 4, MEZZ_Y + 26, C - 5, MID_X + 4, MEZZ_Y + 27, C - 1, PAL.iron, MAT_METAL);
  {
    const [rx, ry, rz] = vxToWorld(MID_X, MEZZ_Y + 13, C - 5.2);
    clothParts.push({
      position: [rx, ry, rz],
      size: [0.64, 1.45],
      rotation: [0, 0, 0],
      tint: 0x9c3f2c,
      pin: 'top',
      amplitude: 0.08,
      phase: 2.0,
    });
  }

  // =========================================================================
  // 6. WEST (-X) GREAT HALL STONE HEARTH & TRUE HOLLOW THROUGH-FLUE CHIMNEY
  // =========================================================================
  // Stone chimney breast straddling West wall (x = A - 12 .. A + 6, z = 64..88)
  g.box(A - 12, GRADE + 5, 64, A + 6, MEZZ_Y + 10, 88, PAL.chimneyStone);
  g.box(A - 10, MEZZ_Y + 11, 67, A + 3, 142, 85, PAL.chimneyStone);
  // Corbelled stone chimney crown & wrought-iron spark rim (y = 142..148)
  g.box(A - 12, 142, 65, A + 5, 145, 87, PAL.quoin);
  g.box(A - 10, 146, 67, A + 3, 148, 85, PAL.iron, MAT_METAL);
  // Carve open interior firebox facing +X into 1F Great Hall & TRUE HOLLOW VERTICAL FLUE straight to sky!
  g.clear(A - 5, GRADE + 8, 70, A + 7, GRADE + 26, 82);
  g.clear(A - 6, GRADE + 16, 72, A, 150, 80);
  // Glowing hearth fire logs & stone mantel shelf inside 1F hall
  g.box(A - 4, GRADE + 6, 72, A + 2, GRADE + 9, 80, PAL.fireGlow, MAT_LAMP);
  g.box(A + 4, GRADE + 27, 66, A + 9, GRADE + 29, 86, PAL.timberDark);

  // =========================================================================
  // 7. EAST (+X) PROJECTING SCOUT GEAR ALCOVE & SIDE SHED ROOF
  // =========================================================================
  g.box(B + 1, GRADE + 5, 56, B + 14, GRADE + 38, 100, PAL.plank);
  g.clear(B + 1, GRADE + 6, 60, B + 11, GRADE + 34, 96);
  // Timber posts & lean-to roof over East scout alcove
  for (const az of [56, 78, 100]) {
    g.box(B + 13, GRADE + 5, az - 1, B + 15, GRADE + 38, az + 1, PAL.timber);
  }
  for (let dx = 0; dx <= 16; dx++) {
    const cy = GRADE + 44 - Math.floor((dx * 8) / 16);
    g.box(B + dx, cy, 54, B + dx, cy + 2, 102, dx % 3 === 0 ? PAL.roofDark : PAL.roof);
  }
  // Open passable side archway from 1F hall into East gear alcove
  g.clear(B - 5, GRADE + 5, 68, B + 4, GRADE + 34, 88);
  // Scout supply crates & weapon rack inside alcove
  g.box(B + 4, GRADE + 5, 60, B + 11, GRADE + 15, 68, PAL.plankDark);
  g.box(B + 4, GRADE + 5, 88, B + 11, GRADE + 17, 96, PAL.timber);

  // =========================================================================
  // 8. RECESSED GLAZED WINDOWS ON ALL 4 FACADES (glassPanes)
  // =========================================================================
  addGuildWindowZ(g, A + 10, A + 24, GRADE + 18, GRADE + 38, D, 1, glassPanes);
  addGuildWindowZ(g, B - 24, B - 10, GRADE + 18, GRADE + 38, D, 1, glassPanes);
  addGuildWindowZ(g, A + 10, A + 24, MEZZ_Y + 8, MEZZ_Y + 26, D, 1, glassPanes);
  addGuildWindowZ(g, B - 24, B - 10, MEZZ_Y + 8, MEZZ_Y + 26, D, 1, glassPanes);

  addGuildWindowZ(g, A + 10, A + 24, GRADE + 18, GRADE + 38, C, -1, glassPanes);
  addGuildWindowZ(g, MID_X - 20, MID_X - 6, GRADE + 18, GRADE + 38, C, -1, glassPanes);
  addGuildWindowZ(g, MID_X + 6, MID_X + 20, GRADE + 18, GRADE + 38, C, -1, glassPanes);
  addGuildWindowZ(g, B - 24, B - 10, GRADE + 18, GRADE + 38, C, -1, glassPanes);

  addGuildWindowZ(g, A + 10, A + 24, MEZZ_Y + 8, MEZZ_Y + 26, C, -1, glassPanes);
  addGuildWindowZ(g, B - 24, B - 10, MEZZ_Y + 8, MEZZ_Y + 26, C, -1, glassPanes);

  // West & East upper windows flanking chimney & alcove
  addGuildWindowX(g, C + 12, C + 26, GRADE + 18, GRADE + 38, A, -1, glassPanes);
  addGuildWindowX(g, D - 26, D - 12, GRADE + 18, GRADE + 38, A, -1, glassPanes);
  addGuildWindowX(g, C + 12, C + 26, MEZZ_Y + 8, MEZZ_Y + 26, A, -1, glassPanes);
  addGuildWindowX(g, D - 26, D - 12, MEZZ_Y + 8, MEZZ_Y + 26, A, -1, glassPanes);

  addGuildWindowX(g, C + 12, C + 26, MEZZ_Y + 8, MEZZ_Y + 26, B, 1, glassPanes);
  addGuildWindowX(g, D - 26, D - 12, MEZZ_Y + 8, MEZZ_Y + 26, B, 1, glassPanes);

  // =========================================================================
  // 9. ENTERABLE 1.5-STORY INTERIOR: RECEPTION COUNTER, TABLES & MEZZANINE STAIRS
  // =========================================================================
  // Solid passable wooden staircase along rear-west wall ascending to Mezzanine (y = GRADE+5 .. MEZZ_Y+3)
  const STAIR_X0 = A + 12;
  const STAIR_Z0 = C + 6;
  const STAIR_Z1 = C + 22;
  g.clear(STAIR_X0 - 4, MEZZ_Y, STAIR_Z0 - 1, STAIR_X0 + 66, MEZZ_Y + 3, STAIR_Z1 + 2);
  for (let t = 0; t < 15; t++) {
    const sx0 = STAIR_X0 + t * 4;
    const sx1 = sx0 + 4;
    const syTop = GRADE + 6 + t * 3;
    g.box(sx0, GRADE + 5, STAIR_Z0, sx1, syTop, STAIR_Z1, PAL.plankDark);
    g.box(sx0, syTop, STAIR_Z0, sx1, syTop, STAIR_Z1, PAL.plank);
  }
  // Mezzanine open timber balustrade overlooking 1F Great Hall (along z = C + 44)
  g.box(A + 6, MEZZ_Y + 4, C + 43, B - 6, MEZZ_Y + 15, C + 44, PAL.timber);
  g.clear(A + 8, MEZZ_Y + 6, C + 43, B - 8, MEZZ_Y + 12, C + 44);
  for (let px = A + 10; px <= B - 10; px += 8) {
    g.box(px, MEZZ_Y + 4, C + 43, px + 1, MEZZ_Y + 15, C + 44, PAL.timberDark);
  }

  // 1F L-shaped oak reception & bounty-payout counter (East-Rear corner)
  g.box(B - 38, GRADE + 5, C + 24, B - 12, GRADE + 17, C + 32, PAL.timber);
  g.box(B - 39, GRADE + 18, C + 23, B - 11, GRADE + 19, C + 33, PAL.plank);
  g.box(B - 38, GRADE + 5, C + 8, B - 30, GRADE + 17, C + 24, PAL.timber);
  g.box(B - 39, GRADE + 18, C + 7, B - 29, GRADE + 19, C + 24, PAL.plank);
  // Ledger scroll & bronze coin-scale on counter
  g.box(B - 28, GRADE + 20, C + 26, B - 20, GRADE + 21, C + 30, PAL.parchment);
  g.box(B - 17, GRADE + 20, C + 27, B - 15, GRADE + 26, C + 29, PAL.bronze, MAT_METAL);

  // 1F Adventurer briefing long-table & benches near center-front
  g.box(MID_X - 18, GRADE + 5, D - 40, MID_X + 16, GRADE + 15, D - 26, PAL.plankDark);
  g.clear(MID_X - 15, GRADE + 5, D - 38, MID_X + 13, GRADE + 13, D - 28);
  g.box(MID_X - 16, GRADE + 5, D - 46, MID_X + 14, GRADE + 9, D - 42, PAL.plank);
  g.box(MID_X - 16, GRADE + 5, D - 24, MID_X + 14, GRADE + 9, D - 20, PAL.plank);

  // Mezzanine supply chests, scout bunk & exposed ceiling tie beams
  g.box(B - 34, MEZZ_Y + 4, C + 8, B - 12, MEZZ_Y + 12, C + 24, PAL.bannerRed);
  g.box(B - 34, MEZZ_Y + 4, C + 8, B - 12, MEZZ_Y + 7, C + 24, PAL.timberDark);
  g.box(MID_X - 10, MEZZ_Y + 4, C + 26, MID_X + 10, MEZZ_Y + 13, C + 36, PAL.plankDark);
  for (const bx of [A + 28, MID_X, B - 28]) {
    g.box(bx - 2, PLATE - 2, C + 5, bx + 2, PLATE + 1, D - 5, PAL.timberDark);
  }

  return { g, glassPanes, clothParts };
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'guild_t1_bounty_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 3.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 2.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 3.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'guild_bounty_board',
      kind: 'station',
      domain: 'quest',
      socket: 'guild_t1_bounty_station',
      at: Object.freeze([0, 0.25, 2.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,8,8],"options":["plan_primary","plan_alt"]},{"id":"mezzanine_stair","kind":"stair","at":[0,0,-1.9],"yaw":0,"sizeM":[3.5,6,1.8],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[-0.125,0.25,-0.5],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]},{"id":"mezzanine_stair_alt","kind":"stair","at":[0,0,-1.9],"yaw":0,"sizeM":[3.5,6,1.8],"options":["stair_oak_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"guild_reception_hall_1f","floorId":0,"kind":"hall","x":-0.125,"z":-0.5,"hx":3.4375,"hz":2.6875,"floorY":0.25,"ceiling":2.75},{"roomId":"scout_mezzanine_loft","floorId":1,"kind":"gallery","x":-0.125,"z":-1.9062,"hx":3.4375,"hz":1.2812,"floorY":3.25,"ceiling":2.25}],"connectors":[{"id":"mezzanine_stair","kind":"stair","from":"guild_reception_hall_1f","to":"scout_mezzanine_loft"}],"targets":[{"id":"hall_1f_focus","kind":"room","at":[-0.125,0.25,-0.5]},{"id":"loft_2f_focus","kind":"room","at":[-0.125,3.25,-1.9062]}],"parts":[{"id":"finish_trim","roomId":"guild_reception_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"guild_reception_hall_1f","floorId":0,"kind":"hall","x":0.125,"z":-0.5,"hx":3.4375,"hz":2.6875,"floorY":0.25,"ceiling":2.75},{"roomId":"scout_mezzanine_loft","floorId":1,"kind":"gallery","x":0.125,"z":-1.9062,"hx":3.4375,"hz":1.2812,"floorY":3.25,"ceiling":2.25}],"connectors":[{"id":"mezzanine_stair_alt","kind":"stair","from":"guild_reception_hall_1f","to":"scout_mezzanine_loft"}],"targets":[{"id":"hall_1f_focus","kind":"room","at":[0.125,0.25,-0.5]},{"id":"loft_2f_focus","kind":"room","at":[0.125,3.25,-1.9062]}],"parts":[{"id":"finish_trim","roomId":"guild_reception_hall_1f"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[-1.25,0.25,0],[1.25,3.25,0]]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_oak_alt","kind":"stair","widthM":0.75,"points":[[1.25,0.25,0],[-1.25,3.25,0]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildGuildT1Voxels();
  ctx.inspectGrid?.(g, 'root');
  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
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
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
