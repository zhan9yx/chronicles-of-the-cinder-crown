/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_quarry_t2.js
 * LA17 Seat 6 Standalone Architectural Module:
 * `c7_town_quarry_t2` - 采石石匠坊二阶 (Pulley Hoist Stonecutting Yard T2).
 *
 * Upgraded Tier-2 territory town masonry & stonecutting compound featuring:
 *  1. Stepped ashlar foundation (`GRADE = 14`, `minY = -0.875m`), corner quoins,
 *     heavy stepped stone buttresses (`steppedPier`), and a stone-loading apron
 *     with dressed granite block stacks.
 *  2. East (+X) independent tall rotating heavy-timber stone-hoist crane tower
 *     (100% 6-connected pedestal, braced mast, hand-cranked winch drum, angled
 *     jib boom, iron tie-rod, bronze pulley, and suspended ashlar block over an
 *     iron-rail flatbed stone cart).
 *  3. West (-X) chisel-repair smithy forge bay with anvil, glowing hearth bed,
 *     and a true hollow vertical through-flue stone chimney rising straight to
 *     the open chimney crown.
 *  4. Front (+Z) wide 3.0m arched workshop portal (`archRing`), heavy-timber
 *     dustproof canopy, wrought-iron storm lanterns, recessed iron-mullion
 *     glazed windows (`glassPanes`), and mason guild banners & canvas valances
 *     (`clothParts`).
 *  5. Enterable two-story interior with 1F stonecutting hall, solid passable
 *     wooden staircase, and 2F mason drafting & polishing loft.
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

export const entryId = 'c7_town_quarry_t2';

const VS = 1 / 16;
const DIM_X = 228;
const DIM_Y = 200;
const DIM_Z = 192;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 34;
const B = 154;
const C = 34;
const D = 144;
const MID_X = 94;
const FLOOR2 = 66;
const PLATE = 112;
const RISE = 34;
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
  ownerNum: 711,
  name: '采石石匠坊二阶',
  nameEn: 'Pulley Hoist Stonecutting Yard',
  lore: '阶梯条石基座与重型扶壁加固的双层精雕切石工坊，东翼矗立大型旋转重木吊石起重塔架配绞盘滑轮与铁轨平车，西翼附设铁匠修凿锻炉与贯穿净烟道石囱，正门宽敞石拱配遮雨装车台，四名石匠可高效切割城墙条石并制图打磨。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'territory_quarry_t2',
  stories: 2,
  doorClearWidthM: 3.0,
  tags: Object.freeze(['territory_kit', 'stone_quarry', 'tier_2', 'pulley_hoist', 'production']),
  kit: Object.freeze({
    upgradeLineId: 'stone_quarry',
    tier: 2,
    maxTier: 3,
    prerequisiteId: 'c7_town_quarry_t1',
    buildCostGp: 250,
    timberUnits: 44,
    stoneUnits: 42,
    ironUnits: 16,
    residentBeds: 2,
    jobSlots: 4,
    jobRoleTag: 'quarry_mason',
    defenseRating: 15,
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  storyHeightsMeters: Object.freeze([3.25, 2.875]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 3.0, height: 2.5 }),
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: FLOOR2,
    plate: PLATE,
    rise: RISE,
    doorHalf: 24,
    doorH: 40,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'stonecutting_hall_1f',
      name: '一层精雕切石主厅',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -5.0, maxX: 2.5, minY: 0.25, maxY: 3.25, minZ: -3.875, maxZ: 3.0 }),
      features: Object.freeze(['重木切石锯架', '精凿条石作业台', '通向西翼修凿锻炉侧门', '通向东翼吊石装车台侧门']),
    }),
    Object.freeze({
      id: 'chisel_forge_bay_1f',
      name: '西翼铁匠修凿锻炉间',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -6.625, maxX: -5.0, minY: 0.25, maxY: 3.25, minZ: -2.625, maxZ: 1.375 }),
      features: Object.freeze(['石砌贯通烟道锻炉', '橡木砧墩与铁砧', '石匠凿具淬火石槽']),
    }),
    Object.freeze({
      id: 'mason_drafting_loft_2f',
      name: '二层石匠制图与打磨阁楼',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -5.0, maxX: 2.5, minY: 3.5, maxY: 6.125, minZ: -3.875, maxZ: 3.0 }),
      features: Object.freeze(['实心木楼梯直达', '建筑放样制图长案', '柱础雕样陈列架', '石粉打磨工作台']),
    }),
  ]),
});

const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x4f5761),
  plinth: paint('ashlar', 0x646d78),
  ashlar: paint('ashlar', 0x7b8490),
  ashlarLight: paint('ashlar', 0x949da8),
  quoin: paint('ashlar', 0x868f9b),
  chimneyStone: paint('ashlar', 0x686e76),
  brick: paint('ashlar', 0x8a4b3c),
  wall: paint('plaster', 0xdcd2bc),
  timber: paint('timber', 0x4e3422),
  timberDark: paint('timber', 0x382316),
  plank: paint('timber', 0xa67449),
  plankDark: paint('timber', 0x845935),
  floorTile: paint('tile', 0x7d7a74),
  paving: paint('tile', 0x6c727a),
  slate: paint('tile', 0x485a68),
  slateDark: paint('tile', 0x354450),
  slateLight: paint('tile', 0x5c7181),
  shutter: paint('timber', 0x35586b),
  iron: paint('metal', 0x343a44),
  ironLight: paint('metal', 0x525a66),
  bronze: paint('metal', 0xc99642),
  canvas: paint('silk', 0xd8c69d),
  bannerBlue: paint('silk', 0x355e73),
  emberGlow: 0xff7b2e,
  lanternGlow: 0xffd27a,
});
const pStoneDeep = PAL.stoneDeep;
const pPlinth = PAL.plinth;
const pAshlar = PAL.ashlar;
const pAshlarLight = PAL.ashlarLight;
const pWall = PAL.wall;
const pFloorTile = PAL.floorTile;
const pPlank = PAL.plank;
const pPaving = PAL.paving;
const pTimber = PAL.timber;
const pTimberDark = PAL.timberDark;
const pPlankDark = PAL.plankDark;
const pQuoin = PAL.quoin;
const pBrick = PAL.brick;
const pChimneyStone = PAL.chimneyStone;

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

function addIronMullionWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, pQuoin);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, pQuoin);
  g.box(x0, y1 - 1, zIn, x1, y1, wallZ + outDir, pQuoin);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 1, sillZ0, x1 + 2, y0, sillZ1, pAshlarLight);
  g.box(x0 - 1, y0 - 3, sillZ0, x0 + 1, y0 - 2, sillZ1, pPlinth);
  g.box(x1 - 1, y0 - 3, sillZ0, x1 + 1, y0 - 2, sillZ1, pPlinth);
  g.box(x0 - 2, y1 + 1, sillZ0, x1 + 2, y1 + 3, sillZ1, pAshlarLight);
  // Flanking open timber shutters
  const shZ0 = outDir > 0 ? wallZ : wallZ - 2;
  const shZ1 = outDir > 0 ? wallZ + 2 : wallZ;
  g.box(x0 - 4, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, PAL.shutter);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 4, y1 - 1, shZ1, PAL.shutter);
  // Wrought-iron mullion grid inside recessed reveal
  const barZ = wallZ - outDir;
  const midU = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(midU, y0 + 1, barZ, midU, y1 - 1, barZ, PAL.iron, MAT_METAL);
  g.box(x0 + 2, midY, barZ, x1 - 2, midY, barZ, PAL.iron, MAT_METAL);
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0x9ec8d9,
  });
}

function addIronMullionWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, pQuoin);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, pQuoin);
  g.box(xIn, y1 - 1, z0, wallX + outDir, y1, z1, pQuoin);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 1, z0 - 2, sillX1, y0, z1 + 2, pAshlarLight);
  g.box(sillX0, y1 + 1, z0 - 2, sillX1, y1 + 3, z1 + 2, pAshlarLight);
  const shX0 = outDir > 0 ? wallX : wallX - 2;
  const shX1 = outDir > 0 ? wallX + 2 : wallX;
  g.box(shX0, y0 + 1, z0 - 4, shX1, y1 - 1, z0 - 1, PAL.shutter);
  g.box(shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 4, PAL.shutter);
  const barX = wallX - outDir;
  const midU = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(barX, y0 + 1, midU, barX, y1 - 1, midU, PAL.iron, MAT_METAL);
  g.box(barX, midY, z0 + 2, barX, midY, z1 - 2, PAL.iron, MAT_METAL);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0x9ec8d9,
  });
}

function buildQuarryVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. STEPPED CUT-STONE FOUNDATION (y = 0..GRADE+12) & LOADING PLATFORMS
  // =========================================================================
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 1, D + 4, pStoneDeep);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE + 4, D + 2, pPlinth);
  g.box(A, GRADE + 5, C, B, GRADE + 11, D, pAshlar);
  addCorniceBand(g, A, B, C, D, GRADE + 11, 2, pQuoin);

  // Front (+Z) stepped stone loading platform & cartway apron
  g.box(A + 10, 0, D + 1, B - 10, GRADE - 1, D + 32, pStoneDeep);
  g.box(A + 12, GRADE, D + 1, B - 12, GRADE + 2, D + 30, pPaving);
  for (let s = 0; s < 3; s++) {
    g.box(MID_X - 24, GRADE + s, D + 1, MID_X + 24, GRADE + s + 1, D + 24 - s * 5, pPaving);
  }
  // Stacked dressed ashlar blocks on front-left & front-right apron
  g.box(A + 14, GRADE + 3, D + 8, A + 30, GRADE + 12, D + 20, pAshlarLight);
  g.box(A + 16, GRADE + 13, D + 10, A + 28, GRADE + 19, D + 18, pQuoin);
  g.box(B - 30, GRADE + 3, D + 8, B - 14, GRADE + 12, D + 20, pAshlarLight);
  g.box(B - 28, GRADE + 13, D + 10, B - 16, GRADE + 18, D + 18, pAshlar);

  // East (+X) heavy stone loading yard & crane foundation (x = B+1 .. 216, z = 44..136)
  g.box(B + 1, 0, 44, 216, GRADE - 1, 136, pStoneDeep);
  g.box(B + 1, GRADE, 46, 214, GRADE + 4, 134, pPlinth);
  g.box(B + 2, GRADE + 5, 48, 212, GRADE + 5, 132, pPaving);
  // Stepped loading ramp at south edge of East yard
  for (let s = 0; s < 3; s++) {
    g.box(B + 12, GRADE, 135 + s * 3, 206, GRADE + 4 - s, 137 + s * 3, pQuoin);
  }

  // West (-X) chisel-repair forge foundation (x = 8..A-1, z = 52..120)
  g.box(8, 0, 52, A - 1, GRADE - 1, 120, pStoneDeep);
  g.box(10, GRADE, 54, A - 1, GRADE + 4, 118, pPlinth);
  g.box(11, GRADE + 5, 55, A - 1, GRADE + 5, 117, pPaving);

  // =========================================================================
  // 2. MAIN STONECUTTING HALL (1F COURSED ASHLAR + 2F HALF-TIMBER LOFT)
  // =========================================================================
  g.box(A, GRADE + 12, C, B, FLOOR2, D, pAshlar);
  for (let y = GRADE + 20; y < FLOOR2; y += 12) {
    g.box(A, y, C, B, y + 1, D, pPlinth);
  }
  g.box(A, FLOOR2 + 1, C, B, PLATE, D, pWall);
  addCorniceBand(g, A, B, C, D, FLOOR2 - 1, 2, pTimber);
  addCorniceBand(g, A, B, C, D, FLOOR2 + 2, 1, pQuoin);
  addCorniceBand(g, A, B, C, D, PLATE - 2, 2, pTimber);

  // Carve hollow 1F & 2F interiors cleanly
  g.clear(A + 5, GRADE + 5, C + 5, B - 5, FLOOR2 - 1, D - 5);
  g.box(A + 5, GRADE + 4, C + 5, B - 5, GRADE + 4, D - 5, pFloorTile);
  g.clear(A + 5, FLOOR2 + 4, C + 5, B - 5, PLATE + 24, D - 5);
  g.box(A + 5, FLOOR2, C + 5, B - 5, FLOOR2 + 3, D - 5, pPlank);

  // =========================================================================
  // 3. CORNER QUOINS, HEAVY STEPPED BUTTRESSES & 2F HALF-TIMBER FRAMING
  // =========================================================================
  addQuoinColumn(g, A, C, GRADE + 5, FLOOR2, -1, -1, pQuoin);
  addQuoinColumn(g, B, C, GRADE + 5, FLOOR2, 1, -1, pQuoin);
  addQuoinColumn(g, A, D, GRADE + 5, FLOOR2, -1, 1, pQuoin);
  addQuoinColumn(g, B, D, GRADE + 5, FLOOR2, 1, 1, pQuoin);

  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const bx of [A + 5, MID_X - 28, MID_X + 28, B - 5]) {
    steppedPier(frontStamp, { center: bx, base: GRADE, spring: PLATE - 6, half: 3, stone: PAL.plinth, trim: PAL.quoin });
    steppedPier(rearStamp, { center: bx, base: GRADE, spring: PLATE - 6, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }
  steppedPier(rearStamp, { center: MID_X, base: GRADE, spring: PLATE - 4, half: 4, stone: PAL.plinth, trim: PAL.quoin });

  for (const bz of [C + 8, C + 38, D - 38, D - 8]) {
    steppedPier(leftStamp, { center: bz, base: GRADE, spring: PLATE - 6, half: 3, stone: PAL.plinth, trim: PAL.quoin });
    steppedPier(rightStamp, { center: bz, base: GRADE, spring: PLATE - 6, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }

  // 2F exterior projecting timber framing posts, cross-rails & diagonal struts
  for (const tx of [A + 2, A + 32, MID_X - 26, MID_X + 26, B - 32, B - 2]) {
    g.box(tx - 1, FLOOR2 + 1, D, tx + 1, PLATE, D + 1, pTimber);
    g.box(tx - 1, FLOOR2 + 1, C - 1, tx + 1, PLATE, C, pTimber);
  }
  g.box(A, FLOOR2 + 22, D, B, FLOOR2 + 24, D + 1, pTimber);
  g.box(A, FLOOR2 + 22, C - 1, B, FLOOR2 + 24, C, pTimber);

  for (const tz of [C + 2, C + 34, C + 55, D - 34, D - 2]) {
    g.box(A - 1, FLOOR2 + 1, tz - 1, A, PLATE, tz + 1, pTimber);
    g.box(B, FLOOR2 + 1, tz - 1, B + 1, PLATE, tz + 1, pTimber);
  }
  g.box(A - 1, FLOOR2 + 22, C, A, FLOOR2 + 24, D, pTimber);
  g.box(B, FLOOR2 + 22, C, B + 1, FLOOR2 + 24, D, pTimber);

  for (let i = 0; i < 18; i++) {
    const t = Math.floor(i * 1.1);
    g.box(A - 1, FLOOR2 + 4 + i, C + 8 + t, A, FLOOR2 + 5 + i, C + 9 + t, pTimberDark);
    g.box(A - 1, FLOOR2 + 4 + i, D - 8 - t, A, FLOOR2 + 5 + i, D - 9 - t, pTimberDark);
    g.box(B, FLOOR2 + 4 + i, C + 8 + t, B + 1, FLOOR2 + 5 + i, C + 9 + t, pTimberDark);
    g.box(B, FLOOR2 + 4 + i, D - 8 - t, B + 1, FLOOR2 + 5 + i, D - 9 - t, pTimberDark);
  }

  // =========================================================================
  // 4. EAST (+X) ROTATING HEAVY-TIMBER STONE-HOIST CRANE TOWER & RAIL CART
  // =========================================================================
  // Dual wrought-iron rails along East loading yard (z = 52..128)
  for (const rx of [164, 178]) {
    g.box(rx, GRADE + 6, 52, rx + 1, GRADE + 7, 128, PAL.iron, MAT_METAL);
  }
  for (let tz = 54; tz <= 126; tz += 6) {
    g.box(161, GRADE + 5, tz, 182, GRADE + 6, tz + 2, pTimberDark);
  }
  // Iron-wheeled flatbed stone cart positioned under crane lift zone (z = 94..116)
  g.box(162, GRADE + 8, 94, 181, GRADE + 11, 116, pPlankDark);
  for (const [wx, wz] of [[163, 97], [179, 97], [163, 112], [179, 112]]) {
    g.box(wx, GRADE + 7, wz, wx + 1, GRADE + 9, wz + 2, PAL.iron, MAT_METAL);
  }
  g.box(165, GRADE + 12, 98, 178, GRADE + 21, 112, pAshlarLight);

  // Heavy cut-stone crane pedestal (x = 186..204, z = 62..80, y = GRADE+5..GRADE+20)
  const CRANE_X = 195;
  const CRANE_Z = 71;
  g.box(CRANE_X - 9, GRADE + 5, CRANE_Z - 9, CRANE_X + 9, GRADE + 16, CRANE_Z + 9, pPlinth);
  g.box(CRANE_X - 7, GRADE + 17, CRANE_Z - 7, CRANE_X + 7, GRADE + 20, CRANE_Z + 7, pQuoin);
  // Wrought-iron slewing ring collar
  g.box(CRANE_X - 5, GRADE + 21, CRANE_Z - 5, CRANE_X + 5, GRADE + 23, CRANE_Z + 5, PAL.iron, MAT_METAL);

  // Towering 6-connected heavy-timber crane mast (y = GRADE+23 .. 166)
  g.box(CRANE_X - 3, GRADE + 23, CRANE_Z - 3, CRANE_X + 3, 166, CRANE_Z + 3, pTimber);
  // Iron reinforcement bands along crane mast
  for (const my of [54, 88, 124, 156]) {
    g.box(CRANE_X - 4, my, CRANE_Z - 4, CRANE_X + 4, my + 2, CRANE_Z + 4, PAL.iron, MAT_METAL);
  }
  // 4-way diagonal timber anchor struts from pedestal up to mast (100% 6-connected)
  for (let s = 0; s < 16; s++) {
    const sy = GRADE + 20 + s * 2;
    const off = Math.max(3, 8 - Math.floor(s / 3));
    g.box(CRANE_X - off, sy, CRANE_Z - 1, CRANE_X - off + 2, sy + 2, CRANE_Z + 1, pTimberDark);
    g.box(CRANE_X + off - 2, sy, CRANE_Z - 1, CRANE_X + off, sy + 2, CRANE_Z + 1, pTimberDark);
    g.box(CRANE_X - 1, sy, CRANE_Z - off, CRANE_X + 1, sy + 2, CRANE_Z - off + 2, pTimberDark);
    g.box(CRANE_X - 1, sy, CRANE_Z + off - 2, CRANE_X + 1, sy + 2, CRANE_Z + off, pTimberDark);
  }

  // Hand-cranked winch drum & iron gear wheel mounted on North/East side of mast
  g.box(CRANE_X - 4, GRADE + 26, CRANE_Z - 11, CRANE_X + 4, GRADE + 34, CRANE_Z - 3, pPlankDark);
  g.box(CRANE_X - 5, GRADE + 28, CRANE_Z - 12, CRANE_X + 5, GRADE + 32, CRANE_Z - 11, PAL.iron, MAT_METAL);
  g.box(CRANE_X + 5, GRADE + 29, CRANE_Z - 11, CRANE_X + 9, GRADE + 31, CRANE_Z - 9, PAL.bronze, MAT_METAL);

  // Angled heavy-timber jib boom projecting South-West toward the rail cart (from z = 74 to z = 105, y = 104 to 146)
  for (let step = 0; step <= 32; step++) {
    const bz = CRANE_Z + 3 + step;
    const bx = CRANE_X - Math.round((step * 24) / 32);
    const by = 104 + Math.round((step * 42) / 32);
    g.box(bx - 2, by - 2, bz - 1, bx + 2, by + 2, bz + 1, pTimber);
  }
  // Horizontal brace tying mast to jib boom midpoint
  g.box(CRANE_X - 14, 122, CRANE_Z + 3, CRANE_X + 2, 126, CRANE_Z + 20, pTimberDark);
  // Taut wrought-iron upper tie-rod from mast crown (162) down to jib boom tip (x = 171, z = 105, y = 146)
  for (let step = 0; step <= 32; step++) {
    const tz = CRANE_Z + 3 + step;
    const tx = CRANE_X - Math.round((step * 24) / 32);
    const ty = 162 - Math.round((step * 16) / 32);
    g.box(tx - 1, ty, tz, tx + 1, ty + 1, tz + 1, PAL.iron, MAT_METAL);
  }
  // Bronze pulley sheave at jib tip, taut vertical iron hoist chain & suspended cut stone block
  const TIP_X = CRANE_X - 24;
  const TIP_Z = CRANE_Z + 35;
  g.box(TIP_X - 2, 140, TIP_Z - 2, TIP_X + 2, 146, TIP_Z + 2, PAL.bronze, MAT_METAL);
  g.box(TIP_X, GRADE + 38, TIP_Z, TIP_X + 1, 140, TIP_Z + 1, PAL.iron, MAT_METAL);
  // Iron stone-lifting lewis clamp & suspended carved ashlar block above rail cart
  g.box(TIP_X - 5, GRADE + 35, TIP_Z - 5, TIP_X + 6, GRADE + 38, TIP_Z + 6, PAL.iron, MAT_METAL);
  g.box(TIP_X - 6, GRADE + 25, TIP_Z - 6, TIP_X + 7, GRADE + 35, TIP_Z + 7, pAshlarLight);

  // Side doorway from 1F Stonecutting Hall directly onto East Crane Loading Yard
  g.clear(B - 6, GRADE + 5, 76, B + 2, GRADE + 40, 102);
  g.box(B - 2, GRADE + 41, 74, B + 2, GRADE + 43, 104, pTimberDark);

  // =========================================================================
  // 5. WEST (-X) CHISEL-REPAIR SMITHY FORGE WITH TRUE HOLLOW THROUGH-FLUE CHIMNEY
  // =========================================================================
  // Open-sided timber-framed forge lean-to roof over West bay (x = 10..A-1, z = 54..118)
  for (const pz of [56, 86, 116]) {
    g.box(11, GRADE + 5, pz - 1, 13, FLOOR2 - 10, pz + 1, pTimber);
  }
  g.box(10, FLOOR2 - 11, 54, 14, FLOOR2 - 8, 118, pTimberDark);
  for (let dx = 0; dx <= 24; dx++) {
    const cy = FLOOR2 + 4 - Math.floor((dx * 12) / 24);
    g.box(A - dx, cy, 52, A - dx, cy + 2, 120, dx % 4 === 0 ? PAL.slateDark : PAL.slate);
  }

  // Stone-and-brick chisel-tempering forge hearth & TRUE HOLLOW THROUGH-FLUE CHIMNEY
  // Chimney footprint: x = 14..28, z = 64..78, rising uninterrupted from GRADE+5 up to y = 166
  g.box(14, GRADE + 5, 64, 28, FLOOR2 + 6, 78, pBrick);
  g.box(15, FLOOR2 + 7, 65, 27, 160, 77, pChimneyStone);
  // Stepped stone chimney crown & wrought-iron spark collar at y = 160..166
  g.box(13, 160, 63, 29, 163, 79, pQuoin);
  g.box(15, 164, 65, 27, 166, 77, PAL.iron, MAT_METAL);
  // Carve open forge firebox opening on South (+Z) face & TRUE HOLLOW VERTICAL FLUE straight to sky!
  g.clear(17, GRADE + 14, 71, 25, GRADE + 28, 79);
  g.clear(18, GRADE + 18, 68, 24, 168, 74);
  // Glowing charcoal bed inside forge firebox
  g.box(17, GRADE + 12, 68, 25, GRADE + 14, 76, PAL.emberGlow, MAT_LAMP);
  g.box(16, GRADE + 10, 77, 26, GRADE + 12, 80, pQuoin);

  // Heavy oak anvil stump, forged-iron anvil & dry stone quenching basin
  g.box(18, GRADE + 5, 92, 24, GRADE + 12, 98, pTimberDark);
  g.box(17, GRADE + 13, 93, 25, GRADE + 16, 97, PAL.iron, MAT_METAL);
  g.box(15, GRADE + 15, 94, 17, GRADE + 16, 96, PAL.ironLight, MAT_METAL);
  // Empty stone chisel-quench trough (zero water voxels)
  g.box(14, GRADE + 5, 104, 24, GRADE + 12, 114, pPlinth);
  g.clear(16, GRADE + 8, 106, 22, GRADE + 13, 112);

  // Side doorway from 1F Stonecutting Hall into West Chisel-Repair Forge Bay
  g.clear(A - 2, GRADE + 5, 86, A + 6, GRADE + 38, 106);
  g.box(A - 2, GRADE + 39, 84, A + 2, GRADE + 41, 108, pTimberDark);

  // Dustproof canvas side curtain on West forge canopy (`clothParts`)
  {
    const [cx, cy, cz] = vxToWorld(10.5, FLOOR2 - 13, 86);
    clothParts.push({
      position: [cx, cy, cz],
      size: [3.6, 0.52],
      rotation: [0, 1.570796, 0],
      tint: 0xd8c69d,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.6,
    });
  }

  // =========================================================================
  // 6. MAIN PITCHED SLATE GABLE ROOF & CENTRAL VENTILATED RIDGE MONITOR
  // =========================================================================
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: RISE,
    hip: false,
    cover: PAL.slate,
    wall: PAL.wall,
    over: 6,
  });

  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    g.box(rx - 1, PLATE - 3, D + 1, rx + 1, PLATE - 1, D + 5, pTimberDark);
    g.box(rx - 1, PLATE - 3, C - 5, rx + 1, PLATE - 1, C - 1, pTimberDark);
  }
  g.box(A - 1, PLATE + 14, C + 18, A, PLATE + 16, D - 18, pTimber);
  g.box(B, PLATE + 14, C + 18, B + 1, PLATE + 16, D - 18, pTimber);

  // Central Rooftop Clerestory Dust-Vent Monitor
  const MON_X0 = MID_X - 22;
  const MON_X1 = MID_X + 22;
  const MON_Z0 = 78;
  const MON_Z1 = 100;
  const MON_Y0 = RIDGE_Y - 4;
  const MON_Y1 = RIDGE_Y + 12;
  g.box(MON_X0, MON_Y0, MON_Z0, MON_X1, MON_Y1, MON_Z1, pTimber);
  g.clear(MON_X0 + 3, MON_Y0 + 3, MON_Z0 + 3, MON_X1 - 3, MON_Y1 - 2, MON_Z1 - 3);
  for (const mx of [MID_X - 14, MID_X, MID_X + 14]) {
    g.clear(mx - 4, MON_Y0 + 4, MON_Z1 - 3, mx + 4, MON_Y1 - 3, MON_Z1 + 1);
    g.clear(mx - 4, MON_Y0 + 4, MON_Z0 - 1, mx + 4, MON_Y1 - 3, MON_Z0 + 3);
  }
  const [mpx1, mpy1, mpz1] = vxToWorld(MID_X, (MON_Y0 + 4 + MON_Y1 - 3) * 0.5, MON_Z1 - 1);
  glassPanes.push({ position: [mpx1, mpy1, mpz1], size: [2.0, 0.42], rotation: [0, 0, 0], tint: 0xaad4e6 });
  const [mpx2, mpy2, mpz2] = vxToWorld(MID_X, (MON_Y0 + 4 + MON_Y1 - 3) * 0.5, MON_Z0 + 1);
  glassPanes.push({ position: [mpx2, mpy2, mpz2], size: [2.0, 0.42], rotation: [0, 0, 0], tint: 0xaad4e6 });

  lockRoof(g, {
    x0: MON_X0,
    x1: MON_X1,
    z0: MON_Z0,
    z1: MON_Z1,
    plate: MON_Y1,
    rise: 9,
    hip: true,
    cover: PAL.slateDark,
    wall: PAL.timber,
    over: 4,
  });
  for (const fx of [MON_X0 + 4, MON_X1 - 4]) {
    g.box(fx, MON_Y1 + 9, 89, fx, MON_Y1 + 15, 89, PAL.bronze, MAT_METAL);
  }

  // =========================================================================
  // 7. FRONT (+Z) ARCHED STONE PORTAL, DUSTPROOF CANOPY & MASON GUILD BANNERS
  // =========================================================================
  g.clear(MID_X - 24, GRADE + 5, D - 6, MID_X + 24, GRADE + 44, D + 4);
  archRing(frontStamp, {
    center: MID_X,
    spring: GRADE + 26,
    radius: 22,
    thickness: 4,
    depth: 3,
    stone: PAL.ashlarLight,
    joint: PAL.plinth,
    key: PAL.bronze,
  });
  g.box(MID_X - 26, GRADE + 5, D - 2, MID_X - 24, GRADE + 42, D + 2, pTimberDark);
  g.box(MID_X + 24, GRADE + 5, D - 2, MID_X + 26, GRADE + 42, D + 2, pTimberDark);
  // Half-open iron-studded workshop doors swung inward
  g.box(MID_X - 23, GRADE + 5, D - 18, MID_X - 21, GRADE + 38, D - 3, pPlankDark);
  g.box(MID_X + 21, GRADE + 5, D - 18, MID_X + 23, GRADE + 38, D - 3, pPlankDark);
  for (const hy of [GRADE + 12, GRADE + 28]) {
    g.box(MID_X - 24, hy, D - 17, MID_X - 20, hy + 1, D - 4, PAL.iron, MAT_METAL);
    g.box(MID_X + 20, hy, D - 17, MID_X + 24, hy + 1, D - 4, PAL.iron, MAT_METAL);
  }

  // Front Heavy-Timber Dustproof Work Canopy
  for (const px of [MID_X - 34, MID_X - 18, MID_X + 18, MID_X + 34]) {
    g.box(px - 2, GRADE + 2, D + 22, px + 2, GRADE + 8, D + 26, pQuoin);
    g.box(px - 1, GRADE + 9, D + 23, px + 1, FLOOR2 - 8, D + 25, pTimber);
    for (let k = 0; k < 7; k++) {
      g.box(px - 1, FLOOR2 - 14 + k, D + 23 - k, px + 1, FLOOR2 - 13 + k, D + 24 - k, pTimberDark);
    }
  }
  g.box(MID_X - 36, FLOOR2 - 10, D + 22, MID_X + 36, FLOOR2 - 7, D + 26, pTimberDark);
  for (let dz = 0; dz <= 26; dz++) {
    const cy = FLOOR2 + 4 - Math.floor((dz * 11) / 26);
    g.box(MID_X - 38, cy, D + dz, MID_X + 38, cy + 2, D + dz, dz % 4 === 0 ? PAL.slateDark : PAL.slate);
  }
  g.box(MID_X - 38, FLOOR2 - 8, D + 26, MID_X + 38, FLOOR2 - 6, D + 27, pTimberDark);

  addLantern(g, MID_X - 28, GRADE + 30, D + 15);
  addLantern(g, MID_X + 28, GRADE + 30, D + 15);

  // Front canvas dust valance & flanking mason guild banners (`clothParts`)
  {
    const [cx, cy, cz] = vxToWorld(MID_X, FLOOR2 - 12, D + 27.5);
    clothParts.push({
      position: [cx, cy, cz],
      size: [4.2, 0.55],
      rotation: [0, 0, 0],
      tint: 0xd8c69d,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.3,
    });
    for (const [bx, ph] of [[MID_X - 36, 0.5], [MID_X + 36, 1.4]]) {
      g.box(bx - 5, FLOOR2 + 28, D + 1, bx + 5, FLOOR2 + 29, D + 5, PAL.iron, MAT_METAL);
      const [fx, fy, fz] = vxToWorld(bx, FLOOR2 + 15, D + 5.2);
      clothParts.push({
        position: [fx, fy, fz],
        size: [0.68, 1.55],
        rotation: [0, 0, 0],
        tint: 0x355e73,
        pin: 'top',
        amplitude: 0.08,
        phase: ph,
      });
    }
    // Rear center guild banner
    g.box(MID_X - 5, FLOOR2 + 28, C - 5, MID_X + 5, FLOOR2 + 29, C - 1, PAL.iron, MAT_METAL);
    const [rx, ry, rz] = vxToWorld(MID_X, FLOOR2 + 15, C - 5.2);
    clothParts.push({
      position: [rx, ry, rz],
      size: [0.68, 1.55],
      rotation: [0, 0, 0],
      tint: 0x355e73,
      pin: 'top',
      amplitude: 0.08,
      phase: 2.1,
    });
  }

  // 2F Front Projecting Drafting Bay Window / Balcony Hood
  g.box(MID_X - 14, FLOOR2 + 2, D + 1, MID_X + 14, FLOOR2 + 5, D + 8, pQuoin);
  g.box(MID_X - 12, FLOOR2 + 6, D + 1, MID_X + 12, FLOOR2 + 34, D + 6, pWall);
  g.box(MID_X - 13, FLOOR2 + 35, D + 1, MID_X + 13, FLOOR2 + 38, D + 9, PAL.slateDark);
  addIronMullionWindowZ(g, MID_X - 8, MID_X + 8, FLOOR2 + 10, FLOOR2 + 30, D + 6, 1, glassPanes);

  // =========================================================================
  // 8. RECESSED IRON-MULLION WINDOWS ON ALL 4 FACADES (glassPanes)
  // =========================================================================
  addIronMullionWindowZ(g, A + 10, A + 24, GRADE + 18, GRADE + 38, D, 1, glassPanes);
  addIronMullionWindowZ(g, B - 24, B - 10, GRADE + 18, GRADE + 38, D, 1, glassPanes);
  addIronMullionWindowZ(g, A + 10, A + 24, FLOOR2 + 10, FLOOR2 + 32, D, 1, glassPanes);
  addIronMullionWindowZ(g, B - 24, B - 10, FLOOR2 + 10, FLOOR2 + 32, D, 1, glassPanes);

  addIronMullionWindowZ(g, A + 10, A + 24, GRADE + 18, GRADE + 38, C, -1, glassPanes);
  addIronMullionWindowZ(g, MID_X - 20, MID_X - 6, GRADE + 18, GRADE + 38, C, -1, glassPanes);
  addIronMullionWindowZ(g, MID_X + 6, MID_X + 20, GRADE + 18, GRADE + 38, C, -1, glassPanes);
  addIronMullionWindowZ(g, B - 24, B - 10, GRADE + 18, GRADE + 38, C, -1, glassPanes);

  addIronMullionWindowZ(g, A + 10, A + 24, FLOOR2 + 10, FLOOR2 + 32, C, -1, glassPanes);
  addIronMullionWindowZ(g, MID_X - 20, MID_X - 6, FLOOR2 + 10, FLOOR2 + 32, C, -1, glassPanes);
  addIronMullionWindowZ(g, MID_X + 6, MID_X + 20, FLOOR2 + 10, FLOOR2 + 32, C, -1, glassPanes);
  addIronMullionWindowZ(g, B - 24, B - 10, FLOOR2 + 10, FLOOR2 + 32, C, -1, glassPanes);

  addIronMullionWindowX(g, C + 14, C + 28, FLOOR2 + 10, FLOOR2 + 32, A, -1, glassPanes);
  addIronMullionWindowX(g, D - 28, D - 14, FLOOR2 + 10, FLOOR2 + 32, A, -1, glassPanes);

  addIronMullionWindowX(g, C + 14, C + 28, FLOOR2 + 10, FLOOR2 + 32, B, 1, glassPanes);
  addIronMullionWindowX(g, D - 28, D - 14, FLOOR2 + 10, FLOOR2 + 32, B, 1, glassPanes);
  addIronMullionWindowX(g, C + 14, C + 28, GRADE + 18, GRADE + 38, B, 1, glassPanes);

  // =========================================================================
  // 9. ENTERABLE TWO-STORY INTERIOR: STONECUTTING HALL, STAIRS & 2F DRAFTING LOFT
  // =========================================================================
  for (const cz of [C + 34, D - 32]) {
    g.box(MID_X - 3, GRADE + 5, cz - 3, MID_X + 3, GRADE + 10, cz + 3, pQuoin);
    g.box(MID_X - 2, GRADE + 11, cz - 2, MID_X + 2, FLOOR2 - 1, cz + 2, pTimber);
  }
  g.box(MID_X - 2, FLOOR2 - 4, C + 5, MID_X + 2, FLOOR2 - 1, D - 5, pTimberDark);

  // Solid passable wooden staircase along rear interior wall (x = A+14 .. A+78, z = C+7 .. C+25)
  const STAIR_X0 = A + 14;
  const STAIR_Z0 = C + 7;
  const STAIR_Z1 = C + 25;
  g.clear(STAIR_X0 - 4, FLOOR2, STAIR_Z0 - 1, STAIR_X0 + 70, FLOOR2 + 3, STAIR_Z1 + 2);
  for (let t = 0; t < 16; t++) {
    const sx0 = STAIR_X0 + t * 4;
    const sx1 = sx0 + 4;
    const syTop = GRADE + 6 + t * 3;
    g.box(sx0, GRADE + 5, STAIR_Z0, sx1, syTop, STAIR_Z1, pPlankDark);
    g.box(sx0, syTop, STAIR_Z0, sx1, syTop, STAIR_Z1, pPlank);
  }
  // 2F stairwell safety railing
  g.box(STAIR_X0 - 4, FLOOR2 + 4, STAIR_Z1 + 2, STAIR_X0 + 68, FLOOR2 + 16, STAIR_Z1 + 3, pTimber);
  g.clear(STAIR_X0 - 2, FLOOR2 + 6, STAIR_Z1 + 2, STAIR_X0 + 66, FLOOR2 + 13, STAIR_Z1 + 3);
  for (let px = STAIR_X0; px <= STAIR_X0 + 64; px += 8) {
    g.box(px, FLOOR2 + 4, STAIR_Z1 + 2, px + 1, FLOOR2 + 16, STAIR_Z1 + 3, pTimberDark);
  }

  // 1F stonecutting trestle, frame-saw rig & carved column capital block
  g.box(A + 10, GRADE + 5, D - 32, A + 32, GRADE + 16, D - 14, pTimber);
  g.box(A + 12, GRADE + 17, D - 30, A + 30, GRADE + 26, D - 16, pAshlarLight);
  g.box(A + 20, GRADE + 27, D - 32, A + 22, GRADE + 30, D - 14, PAL.iron, MAT_METAL);

  g.box(B - 32, GRADE + 5, D - 30, B - 12, GRADE + 15, D - 12, pAshlar);
  g.box(B - 28, GRADE + 16, D - 26, B - 16, GRADE + 24, D - 16, pQuoin);

  // 2F mason architect drafting table, stone carving samples & ceiling beams
  g.box(MID_X - 20, FLOOR2 + 4, 82, MID_X + 20, FLOOR2 + 16, 98, pPlank);
  g.clear(MID_X - 17, FLOOR2 + 4, 84, MID_X + 17, FLOOR2 + 13, 96);
  g.box(MID_X - 14, FLOOR2 + 17, 86, MID_X + 14, FLOOR2 + 17, 94, PAL.canvas);
  g.box(A + 10, FLOOR2 + 4, D - 26, A + 28, FLOOR2 + 16, D - 12, pAshlarLight);
  g.box(B - 28, FLOOR2 + 4, D - 26, B - 10, FLOOR2 + 16, D - 12, pPlankDark);
  for (const bx of [A + 28, MID_X, B - 28]) {
    g.box(bx - 2, PLATE - 2, C + 5, bx + 2, PLATE + 1, D - 5, pTimberDark);
  }

  return { g, glassPanes, clothParts };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildQuarryVoxels();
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
  return h;
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_quarry_main_arch',
    role: 'enter_stonecutting_hall',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.25, y: 0, z: 3.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.25, y: 0.25, z: 3.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.25, y: 0, z: 4.1 }) }),
  }),
  Object.freeze({
    id: 'sock_quarry_masonry_bench',
    role: 'cut_and_dress_ashlar',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.25, y: 0.25, z: 0.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.25, y: 0.25, z: -0.4375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.25, y: 0.25, z: 1.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([14.0, 10.5]),
  heightM: 10.5,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'quarry_main_door',
      kind: 'door',
      socket: 'sock_quarry_main_arch',
      at: Object.freeze([-1.25, 0.25, 3.0]),
    }),
    Object.freeze({
      id: 'quarry_masonry_station',
      kind: 'station',
      domain: 'masonry',
      socket: 'sock_quarry_masonry_bench',
      at: Object.freeze([-1.25, 0.25, -0.4375]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14,10.5,10.5],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[-1.25,0.25,3],"yaw":0,"sizeM":[3,2.5,0.5],"options":["quarry_arch_door"]},{"id":"stair_1_2","kind":"stair","at":[0,0.25,-0.5],"yaw":0,"sizeM":[1,3.5,4],"options":["loft_stair"]},{"id":"finish_trim","kind":"wall","at":[-1.25,0.25,-0.4375],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_1_2_alt","kind":"stair","at":[0,0.25,-0.5],"yaw":0,"sizeM":[1,3.5,4],"options":["loft_stair_alt"]},{"id":"entry_door_alt","kind":"door","at":[1.25,0.25,3],"yaw":0,"sizeM":[3,2.5,0.5],"options":["quarry_arch_door_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"stonecutting_hall_1f","floorId":0,"kind":"workshop","x":-1.25,"z":-0.4375,"hx":3.75,"hz":3.4375,"floorY":0.25,"ceiling":3},{"roomId":"chisel_forge_bay_1f","floorId":0,"kind":"forge","x":-5.8125,"z":-0.625,"hx":0.8125,"hz":2,"floorY":0.25,"ceiling":3},{"roomId":"mason_drafting_loft_2f","floorId":1,"kind":"loft","x":-1.25,"z":-0.4375,"hx":3.75,"hz":3.4375,"floorY":3.5,"ceiling":2.625}],"connectors":[{"id":"hall_to_forge","kind":"door","from":"stonecutting_hall_1f","to":"chisel_forge_bay_1f","points":[[-4.5,0.25,-0.5],[-5.4,0.25,-0.5]]},{"id":"stair_1_2","kind":"stair","from":"stonecutting_hall_1f","to":"mason_drafting_loft_2f"}],"targets":[{"id":"hall_target","kind":"room","at":[-1.25,0.25,-0.4375]},{"id":"forge_target","kind":"room","at":[-5.8125,0.25,-0.625]},{"id":"loft_target","kind":"room","at":[-1.25,3.5,-0.4375]}],"parts":[{"id":"entry_door","roomId":"stonecutting_hall_1f"},{"id":"finish_trim","roomId":"stonecutting_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"stonecutting_hall_1f","floorId":0,"kind":"workshop","x":1.25,"z":-0.4375,"hx":3.75,"hz":3.4375,"floorY":0.25,"ceiling":3},{"roomId":"chisel_forge_bay_1f","floorId":0,"kind":"forge","x":5.8125,"z":-0.625,"hx":0.8125,"hz":2,"floorY":0.25,"ceiling":3},{"roomId":"mason_drafting_loft_2f","floorId":1,"kind":"loft","x":1.25,"z":-0.4375,"hx":3.75,"hz":3.4375,"floorY":3.5,"ceiling":2.625}],"connectors":[{"id":"hall_to_forge_alt","kind":"door","from":"stonecutting_hall_1f","to":"chisel_forge_bay_1f","points":[[4.5,0.25,-0.5],[5.4,0.25,-0.5]]},{"id":"stair_1_2_alt","kind":"stair","from":"stonecutting_hall_1f","to":"mason_drafting_loft_2f"}],"targets":[{"id":"hall_target","kind":"room","at":[1.25,0.25,-0.4375]},{"id":"forge_target","kind":"room","at":[5.8125,0.25,-0.625]},{"id":"loft_target","kind":"room","at":[1.25,3.5,-0.4375]}],"parts":[{"id":"entry_door_alt","roomId":"stonecutting_hall_1f"},{"id":"finish_trim","roomId":"stonecutting_hall_1f"}]},{"id":"quarry_arch_door","kind":"door","frame":"stone_arch","sizeM":[3,2.5,0.5]},{"id":"loft_stair","kind":"stair","widthM":0.6,"points":[[0,0,1.5],[0,3.25,-1.5]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"loft_stair_alt","kind":"stair","widthM":0.6,"points":[[0,0,1.5],[0,3.25,-1.5]]},{"id":"quarry_arch_door_alt","kind":"door","frame":"stone_arch","sizeM":[3,2.5,0.5]}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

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
