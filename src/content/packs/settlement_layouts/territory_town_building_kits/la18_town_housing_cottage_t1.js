/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la18_town_housing_cottage_t1.js
 * LA18 Seat 9 Standalone Architectural Module:
 * `c7_town_housing_cottage_t1` - 领地城镇民居木石农舍一阶 (Settler Homestead Cottage T1).
 *
 * Cozy Tier-1 1.5-story stone-and-timber settler cottage featuring:
 *  1. Rough-stone solid foundation (`GRADE = 14`, `minY = -0.875m`), corner quoins,
 *     stepped buttresses (`steppedPier`), half-timbered lime-plaster walls, and
 *     projecting timber eave corbels across all four elevations.
 *  2. Front (+Z) gabled timber entry porch (`archRing`) with hanging lantern and
 *     porch curtain (`clothParts`), flanked by a split-rail vegetable garden bed
 *     and blooming timber window flower boxes.
 *  3. West (-X) stone living-room fireplace with glowing hearth logs and a true
 *     hollow vertical through-flue chimney rising uninterrupted to the open crown.
 *  4. East (+X) lean-to firewood shed stocked with stacked split logs, rear
 *     backyard drying laundry line (`clothParts`), steep pitched blue-grey slate
 *     roof (`lockRoof`) with front & rear gabled dormers, and deeply recessed
 *     shuttered windows (`glassPanes`).
 *  5. Enterable 1.5-story interior with 1F hearth living room, dining table,
 *     solid wooden staircase, and open-railed sleeping loft with twin settler beds.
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

export const entryId = 'c7_town_housing_cottage_t1';

const VS = 1 / 16;
const DIM_X = 184;
const DIM_Y = 172;
const DIM_Z = 176;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 32;
const B = 148;
const C = 32;
const D = 124;
const MID_X = 90;
const LOFT_Y = 60;
const PLATE = 92;
const RISE = 40;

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
  ownerNum: 728,
  name: '领地城镇民居木石农舍一阶',
  nameEn: 'Settler Homestead Cottage',
  lore: '粗石勒脚与灰泥半木构筑成的一层半温馨农舍，门前搭遮雨木廊与菜畦木栅，东侧附披檐柴火棚，西墙立石砌生活壁炉与贯通净烟道高囱，陡坡青瓦屋顶设双面老虎窗与花箱，可安顿四名新垦荒居民。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'territory_housing_t1',
  stories: 2,
  doorClearWidthM: 2.25,
  tags: Object.freeze(['territory_kit', 'resident_housing', 'tier_1', 'settler_cottage', 'residential']),
  kit: Object.freeze({
    upgradeLineId: 'resident_housing',
    tier: 1,
    maxTier: 2,
    prerequisiteId: null,
    buildCostGp: 75,
    timberUnits: 24,
    stoneUnits: 10,
    ironUnits: 2,
    residentBeds: 4,
    jobSlots: 1,
    jobRoleTag: 'settler',
    defenseRating: 6,
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  storyHeightsMeters: Object.freeze([2.875, 2.0]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 2.25, height: 2.25 }),
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: LOFT_Y,
    plate: PLATE,
    rise: RISE,
    doorHalf: 18,
    doorH: 36,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'cottage_living_room_1f',
      name: '一层起居厅与壁炉餐厨间',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -3.4375, maxX: 3.1875, minY: 0.25, maxY: 2.875, minZ: -3.1875, maxZ: 1.9375 }),
      features: Object.freeze(['西墙贯通烟道生活壁炉', '橡木餐桌与木凳', '储物餐厨边柜', '实心木楼梯通往阁楼']),
    }),
    Object.freeze({
      id: 'cottage_sleeping_loft',
      name: '一层半阁楼温馨睡铺',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -3.4375, maxX: 3.1875, minY: 3.125, maxY: 5.125, minZ: -3.1875, maxZ: -0.625 }),
      features: Object.freeze(['木护栏挑高寝阁', '双人温馨木床与暖被', '老虎窗采光与储物箱']),
    }),
  ]),
});

const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x58534b),
  plinth: paint('ashlar', 0x726c62),
  dado: paint('ashlar', 0x827b70),
  quoin: paint('ashlar', 0x948d81),
  chimneyStone: paint('ashlar', 0x6d675e),
  wall: paint('plaster', 0xdfd3bc),
  timber: paint('timber', 0x5a3923),
  timberDark: paint('timber', 0x3f2616),
  plank: paint('timber', 0xa87549),
  plankDark: paint('timber', 0x855934),
  endgrain: paint('endgrain', 0xc9925a),
  floorWood: paint('timber', 0x8f643e),
  paving: paint('tile', 0x787166),
  slate: paint('tile', 0x4b5d6b),
  slateDark: paint('tile', 0x374652),
  shutter: paint('timber', 0x486655),
  iron: paint('metal', 0x383e47),
  bronze: paint('metal', 0xc49240),
  foliage: paint('thatch', 0x4a7d48),
  bloomRed: paint('silk', 0xc84b44),
  bloomGold: paint('silk', 0xe5b942),
  quiltWarm: paint('silk', 0x9c4b39),
  linen: paint('silk', 0xe2d6be),
  curtainBlue: paint('silk', 0x476f82),
  fireGlow: 0xff8230,
  lanternGlow: 0xffd27a,
});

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
}

function addCottageWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes, withFlowerBox = true) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.timber);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.timber);
  g.box(x0, y1 - 1, zIn, x1, y1, wallZ + outDir, PAL.timber);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 4;
  const sillZ1 = outDir > 0 ? wallZ + 4 : wallZ + 1;
  g.box(x0 - 2, y0 - 1, sillZ0, x1 + 2, y0, sillZ1, PAL.timberDark);
  g.box(x0 - 2, y1 + 1, sillZ0, x1 + 2, y1 + 3, sillZ1, PAL.timberDark);
  if (withFlowerBox) {
    const fbZ0 = outDir > 0 ? wallZ + 1 : wallZ - 4;
    const fbZ1 = outDir > 0 ? wallZ + 4 : wallZ - 1;
    g.box(x0 - 1, y0 - 4, fbZ0, x1 + 1, y0 - 1, fbZ1, PAL.plankDark);
    g.box(x0, y0, fbZ0 + (outDir > 0 ? 0 : 1), x1, y0 + 2, fbZ1 - (outDir > 0 ? 1 : 0), PAL.foliage);
    for (let fx = x0 + 1; fx <= x1 - 1; fx += 4) {
      g.box(fx, y0 + 2, fbZ0 + 1, fx + 1, y0 + 3, fbZ1 - 1, fx % 8 === 1 ? PAL.bloomRed : PAL.bloomGold);
    }
  }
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
    tint: 0xd9c28a,
  });
}

function addCottageWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes, withFlowerBox = true) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.timber);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.timber);
  g.box(xIn, y1 - 1, z0, wallX + outDir, y1, z1, PAL.timber);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 4;
  const sillX1 = outDir > 0 ? wallX + 4 : wallX + 1;
  g.box(sillX0, y0 - 1, z0 - 2, sillX1, y0, z1 + 2, PAL.timberDark);
  g.box(sillX0, y1 + 1, z0 - 2, sillX1, y1 + 3, z1 + 2, PAL.timberDark);
  if (withFlowerBox) {
    const fbX0 = outDir > 0 ? wallX + 1 : wallX - 4;
    const fbX1 = outDir > 0 ? wallX + 4 : wallX - 1;
    g.box(fbX0, y0 - 4, z0 - 1, fbX1, y0 - 1, z1 + 1, PAL.plankDark);
    g.box(fbX0, y0, z0, fbX1, y0 + 2, z1, PAL.foliage);
    for (let fz = z0 + 1; fz <= z1 - 1; fz += 4) {
      g.box(fbX0 + 1, y0 + 2, fz, fbX1 - 1, y0 + 3, fz + 1, fz % 8 === 1 ? PAL.bloomRed : PAL.bloomGold);
    }
  }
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
    tint: 0xd9c28a,
  });
}

function buildCottageT1Voxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. ROUGH-STONE SOLID FOUNDATION (y = 0..GRADE+14) & YARD APRONS
  // =========================================================================
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 1, D + 4, PAL.stoneDeep);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE + 4, D + 2, PAL.plinth);
  g.box(A, GRADE + 5, C, B, GRADE + 14, D, PAL.dado);
  addCorniceBand(g, A, B, C, D, GRADE + 14, 2, PAL.quoin);

  // Front (+Z) stone porch apron & garden terrace
  g.box(A - 2, 0, D + 1, B + 2, GRADE - 1, D + 28, PAL.stoneDeep);
  g.box(A, GRADE, D + 1, B, GRADE + 2, D + 26, PAL.paving);
  for (let s = 0; s < 3; s++) {
    g.box(MID_X - 18, GRADE + s, D + 1, MID_X + 18, GRADE + s + 1, D + 20 - s * 4, PAL.paving);
  }

  // East (+X) firewood shed plinth & West (-X) chimney hearth plinth
  g.box(B + 1, 0, 48, B + 20, GRADE - 1, 108, PAL.stoneDeep);
  g.box(B + 1, GRADE, 50, B + 18, GRADE + 4, 106, PAL.plinth);
  g.box(A - 16, 0, 62, A - 1, GRADE - 1, 94, PAL.stoneDeep);
  g.box(A - 14, GRADE, 64, A - 1, GRADE + 4, 92, PAL.plinth);

  // Rear (-Z) small backyard drying stone terrace
  g.box(A + 16, 0, C - 22, B - 16, GRADE - 1, C - 1, PAL.stoneDeep);
  g.box(A + 18, GRADE, C - 20, B - 18, GRADE + 2, C - 1, PAL.paving);

  // =========================================================================
  // 2. HALF-TIMBERED LIME-PLASTER COTTAGE WALLS (1.5-STORY)
  // =========================================================================
  g.box(A, GRADE + 15, C, B, PLATE, D, PAL.wall);
  addCorniceBand(g, A, B, C, D, LOFT_Y, 2, PAL.timber);
  addCorniceBand(g, A, B, C, D, PLATE - 2, 2, PAL.timber);

  // Carve hollow 1.5-story living room & open-railed rear sleeping loft
  g.clear(A + 5, GRADE + 5, C + 5, B - 5, PLATE + 24, D - 5);
  g.box(A + 5, GRADE + 4, C + 5, B - 5, GRADE + 4, D - 5, PAL.floorWood);
  // Mezzanine sleeping loft timber deck along rear half (z = C + 5 .. C + 44)
  g.box(A + 5, LOFT_Y, C + 5, B - 5, LOFT_Y + 3, C + 44, PAL.plank);

  // =========================================================================
  // 3. CORNER QUOINS, STEPPED BUTTRESSES, HALF-TIMBER BEAMS & EAVE CORBELS
  // =========================================================================
  addQuoinColumn(g, A, C, GRADE + 5, LOFT_Y, -1, -1, PAL.quoin);
  addQuoinColumn(g, B, C, GRADE + 5, LOFT_Y, 1, -1, PAL.quoin);
  addQuoinColumn(g, A, D, GRADE + 5, LOFT_Y, -1, 1, PAL.quoin);
  addQuoinColumn(g, B, D, GRADE + 5, LOFT_Y, 1, 1, PAL.quoin);

  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const bx of [A + 5, MID_X - 24, MID_X + 24, B - 5]) {
    steppedPier(frontStamp, { center: bx, base: GRADE, spring: PLATE - 6, half: 3, stone: PAL.plinth, trim: PAL.quoin });
    steppedPier(rearStamp, { center: bx, base: GRADE, spring: PLATE - 6, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }
  steppedPier(rearStamp, { center: MID_X, base: GRADE, spring: PLATE - 4, half: 4, stone: PAL.plinth, trim: PAL.quoin });

  for (const bz of [C + 8, D - 8]) {
    steppedPier(leftStamp, { center: bz, base: GRADE, spring: PLATE - 6, half: 3, stone: PAL.plinth, trim: PAL.quoin });
    steppedPier(rightStamp, { center: bz, base: GRADE, spring: PLATE - 6, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }

  // Projecting dark-oak timber framing posts & diagonal struts on all 4 facades
  for (const tx of [A + 2, A + 32, MID_X - 22, MID_X + 22, B - 32, B - 2]) {
    g.box(tx - 1, GRADE + 15, D, tx + 1, PLATE, D + 1, PAL.timber);
    g.box(tx - 1, GRADE + 15, C - 1, tx + 1, PLATE, C, PAL.timber);
  }
  for (const tz of [C + 2, C + 32, D - 32, D - 2]) {
    g.box(A - 1, GRADE + 15, tz - 1, A, PLATE, tz + 1, PAL.timber);
    g.box(B, GRADE + 15, tz - 1, B + 1, PLATE, tz + 1, PAL.timber);
  }
  for (let i = 0; i < 16; i++) {
    const t = Math.floor(i * 1.0);
    g.box(A + 8 + t, LOFT_Y + 3 + i, C - 1, A + 9 + t, LOFT_Y + 4 + i, C, PAL.timberDark);
    g.box(B - 8 - t, LOFT_Y + 3 + i, C - 1, B - 9 - t, LOFT_Y + 4 + i, C, PAL.timberDark);
    g.box(A - 1, LOFT_Y + 3 + i, C + 8 + t, A, LOFT_Y + 4 + i, C + 9 + t, PAL.timberDark);
    g.box(B, LOFT_Y + 3 + i, D - 8 - t, B + 1, LOFT_Y + 4 + i, D - 9 - t, PAL.timberDark);
  }

  // =========================================================================
  // 4. STEEP PITCHED SLATE-SHINGLE ROOF, EAVE CORBELS & FRONT/REAR DORMERS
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
    cover: PAL.slate,
    wall: PAL.wall,
    over: 6,
  });

  // Projecting timber eave corbel brackets (外挑屋檐牛腿) along front & rear eaves
  for (let rx = A; rx <= B; rx += 8) {
    g.box(rx - 1, PLATE - 5, D + 1, rx + 1, PLATE - 3, D + 3, PAL.timberDark);
    g.box(rx - 1, PLATE - 2, D + 1, rx + 1, PLATE - 1, D + 5, PAL.timber);
    g.box(rx - 1, PLATE - 5, C - 3, rx + 1, PLATE - 3, C - 1, PAL.timberDark);
    g.box(rx - 1, PLATE - 2, C - 5, rx + 1, PLATE - 1, C - 1, PAL.timber);
  }
  g.box(A - 1, PLATE + 14, C + 14, A, PLATE + 16, D - 14, PAL.timber);
  g.box(B, PLATE + 14, C + 14, B + 1, PLATE + 16, D - 14, PAL.timber);

  // Front (+Z) & Rear (-Z) Roof Gable Dormers with Flower Boxes
  for (const [dz, dir] of [[D - 2, 1], [C + 2, -1]]) {
    const z0 = dz - 10;
    const z1 = dir > 0 ? dz + 6 : dz + 10;
    g.box(MID_X - 13, PLATE - 3, z0, MID_X + 13, PLATE + 18, z1, PAL.wall);
    g.box(MID_X - 13, PLATE - 3, dir > 0 ? z1 - 1 : z0, MID_X - 11, PLATE + 18, dir > 0 ? z1 : z0 + 1, PAL.timber);
    g.box(MID_X + 11, PLATE - 3, dir > 0 ? z1 - 1 : z0, MID_X + 13, PLATE + 18, dir > 0 ? z1 : z0 + 1, PAL.timber);
    for (let step = 0; step <= 11; step++) {
      const hw = Math.max(1, 16 - Math.round((step * 16) / 11));
      g.box(MID_X - hw, PLATE + 17 + step, z0 - 2, MID_X + hw, PLATE + 18 + step, z1 + 2, step % 3 === 0 ? PAL.slateDark : PAL.slate);
    }
    addCottageWindowZ(g, MID_X - 7, MID_X + 7, PLATE, PLATE + 13, dir > 0 ? z1 : z0, dir, glassPanes, true);
  }

  // =========================================================================
  // 5. FRONT (+Z) SHELTERED TIMBER PORCH, VEGETABLE PATCH & PORCH CURTAIN
  // =========================================================================
  // Arched cottage doorway (2.25m clear: x = MID_X - 18 .. MID_X + 18, y = GRADE+5 .. GRADE+41)
  g.clear(MID_X - 18, GRADE + 5, D - 6, MID_X + 18, GRADE + 41, D + 4);
  archRing(frontStamp, {
    center: MID_X,
    spring: GRADE + 25,
    radius: 16,
    thickness: 3,
    depth: 3,
    stone: PAL.quoin,
    joint: PAL.plinth,
    key: PAL.bronze,
  });
  g.box(MID_X - 20, GRADE + 5, D - 2, MID_X - 18, GRADE + 38, D + 2, PAL.timberDark);
  g.box(MID_X + 18, GRADE + 5, D - 2, MID_X + 20, GRADE + 38, D + 2, PAL.timberDark);
  // Half-open warm plank door leaf swung inward
  g.box(MID_X - 17, GRADE + 5, D - 16, MID_X - 15, GRADE + 35, D - 3, PAL.plankDark);
  g.box(MID_X - 18, GRADE + 14, D - 14, MID_X - 14, GRADE + 15, D - 4, PAL.iron, MAT_METAL);
  g.box(MID_X - 18, GRADE + 26, D - 14, MID_X - 14, GRADE + 27, D - 4, PAL.iron, MAT_METAL);

  // Cozy Gabled Timber Porch (x = MID_X - 21 .. MID_X + 21, z = D + 1 .. D + 20)
  for (const px of [MID_X - 19, MID_X + 19]) {
    g.box(px - 2, GRADE + 2, D + 15, px + 2, GRADE + 10, D + 19, PAL.plinth);
    g.box(px - 1, GRADE + 11, D + 16, px + 1, LOFT_Y - 5, D + 18, PAL.timber);
  }
  g.box(MID_X - 21, LOFT_Y - 7, D + 15, MID_X + 21, LOFT_Y - 4, D + 19, PAL.timberDark);
  for (let step = 0; step <= 12; step++) {
    const hw = Math.max(1, 24 - Math.round((step * 24) / 12));
    g.box(MID_X - hw, LOFT_Y - 4 + step, D, MID_X + hw, LOFT_Y - 3 + step, D + 22, step % 3 === 0 ? PAL.slateDark : PAL.slate);
  }
  addLantern(g, MID_X + 14, GRADE + 28, D + 16);

  // Porch shade curtain valance (`clothParts`)
  {
    const [cx, cy, cz] = vxToWorld(MID_X, LOFT_Y - 9, D + 20.5);
    clothParts.push({
      position: [cx, cy, cz],
      size: [2.2, 0.45],
      rotation: [0, 0, 0],
      tint: 0x476f82,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.3,
    });
  }

  // Front-West Split-Rail Fenced Vegetable & Herb Garden Bed
  const GX0 = A + 2;
  const GX1 = MID_X - 23;
  g.box(GX0 + 2, GRADE + 2, D + 4, GX1 - 2, GRADE + 5, D + 22, PAL.plankDark);
  for (const rz of [D + 7, D + 13, D + 19]) {
    g.box(GX0 + 4, GRADE + 6, rz, GX1 - 4, GRADE + 8, rz + 2, PAL.foliage);
    g.box(GX0 + 7, GRADE + 9, rz, GX0 + 11, GRADE + 9, rz + 1, PAL.bloomGold);
    g.box(GX1 - 12, GRADE + 9, rz, GX1 - 8, GRADE + 9, rz + 1, PAL.bloomRed);
  }
  for (const fx of [GX0, Math.floor((GX0 + GX1) * 0.5), GX1 - 1]) {
    g.box(fx, GRADE + 2, D + 23, fx + 1, GRADE + 12, D + 24, PAL.timber);
  }
  g.box(GX0, GRADE + 8, D + 23, GX1, GRADE + 9, D + 24, PAL.plank);

  // Front-East wooden porch bench & firewood basket
  g.box(MID_X + 25, GRADE + 2, D + 8, B - 8, GRADE + 8, D + 15, PAL.plankDark);
  g.clear(MID_X + 28, GRADE + 2, D + 8, B - 11, GRADE + 6, D + 15);

  // =========================================================================
  // 6. WEST (-X) LIVING-ROOM STONE FIREPLACE & TRUE HOLLOW THROUGH-FLUE CHIMNEY
  // =========================================================================
  g.box(A - 12, GRADE + 5, 66, A + 6, LOFT_Y + 8, 90, PAL.chimneyStone);
  g.box(A - 10, LOFT_Y + 9, 69, A + 3, 142, 87, PAL.chimneyStone);
  // Corbelled stone chimney crown & clay-iron chimney cap rim (y = 142..148)
  g.box(A - 12, 142, 67, A + 5, 145, 89, PAL.quoin);
  g.box(A - 10, 146, 69, A + 3, 148, 87, PAL.iron, MAT_METAL);
  // Carve open living-room firebox (+X) & TRUE HOLLOW VERTICAL SMOKE FLUE straight to sky!
  g.clear(A - 5, GRADE + 8, 72, A + 7, GRADE + 26, 84);
  g.clear(A - 6, GRADE + 16, 74, A, 150, 82);
  g.box(A - 4, GRADE + 6, 74, A + 2, GRADE + 9, 82, PAL.fireGlow, MAT_LAMP);
  g.box(A + 4, GRADE + 27, 68, A + 9, GRADE + 29, 88, PAL.timberDark);

  // =========================================================================
  // 7. EAST (+X) LEAN-TO FIREWOOD SHED & STACKED SPLIT LOGS
  // =========================================================================
  for (const pz of [52, 78, 104]) {
    g.box(B + 15, GRADE + 5, pz - 1, B + 17, GRADE + 34, pz + 1, PAL.timber);
  }
  g.box(B + 14, GRADE + 33, 50, B + 18, GRADE + 35, 106, PAL.timberDark);
  for (let dx = 0; dx <= 18; dx++) {
    const cy = GRADE + 42 - Math.floor((dx * 9) / 18);
    g.box(B + dx, cy, 48, B + dx, cy + 2, 108, dx % 3 === 0 ? PAL.slateDark : PAL.slate);
  }
  // Stacked split firewood cords (bark body + light endgrain ends)
  g.box(B + 2, GRADE + 5, 56, B + 12, GRADE + 20, 82, PAL.timberDark);
  g.box(B + 12, GRADE + 6, 57, B + 12, GRADE + 19, 81, PAL.endgrain);
  // Chopping stump & coopered barrel
  g.box(B + 5, GRADE + 5, 90, B + 11, GRADE + 14, 96, PAL.timber);
  g.box(B + 5, GRADE + 15, 90, B + 11, GRADE + 15, 96, PAL.endgrain);

  // Rear (-Z) Backyard Drying Laundry Line (`clothParts`)
  g.box(A + 26, GRADE + 2, C - 16, A + 28, GRADE + 30, C - 14, PAL.timber);
  g.box(B - 28, GRADE + 2, C - 16, B - 26, GRADE + 30, C - 14, PAL.timber);
  g.box(A + 28, GRADE + 28, C - 15, B - 28, GRADE + 28, C - 15, PAL.iron, MAT_METAL);
  for (const [lx, col, ph] of [[MID_X - 18, 0xe2d6be, 0.4], [MID_X + 16, 0x9c4b39, 1.3]]) {
    const [wx, wy, wz] = vxToWorld(lx, GRADE + 20, C - 15);
    clothParts.push({
      position: [wx, wy, wz],
      size: [0.85, 0.95],
      rotation: [0, 0, 0],
      tint: col,
      pin: 'top',
      amplitude: 0.08,
      phase: ph,
    });
  }
  // East firewood shed side canvas wind-flap (`clothParts`)
  {
    const [wx, wy, wz] = vxToWorld(B + 18.2, GRADE + 28, 78);
    clothParts.push({
      position: [wx, wy, wz],
      size: [2.8, 0.46],
      rotation: [0, 1.570796, 0],
      tint: 0xe2d6be,
      pin: 'top',
      amplitude: 0.04,
      phase: 1.7,
    });
  }

  // =========================================================================
  // 8. RECESSED WARM-LIT WINDOWS WITH SHUTTERS & FLOWER BOXES (glassPanes)
  // =========================================================================
  addCottageWindowZ(g, A + 10, A + 24, GRADE + 18, GRADE + 36, D, 1, glassPanes, true);
  addCottageWindowZ(g, B - 24, B - 10, GRADE + 18, GRADE + 36, D, 1, glassPanes, true);

  addCottageWindowZ(g, A + 10, A + 24, GRADE + 18, GRADE + 36, C, -1, glassPanes, true);
  addCottageWindowZ(g, MID_X - 18, MID_X - 6, GRADE + 18, GRADE + 36, C, -1, glassPanes, false);
  addCottageWindowZ(g, MID_X + 6, MID_X + 18, GRADE + 18, GRADE + 36, C, -1, glassPanes, false);
  addCottageWindowZ(g, B - 24, B - 10, GRADE + 18, GRADE + 36, C, -1, glassPanes, true);

  addCottageWindowX(g, C + 12, C + 26, GRADE + 18, GRADE + 36, A, -1, glassPanes, true);
  addCottageWindowX(g, D - 26, D - 12, GRADE + 18, GRADE + 36, A, -1, glassPanes, true);
  addCottageWindowX(g, C + 12, C + 26, LOFT_Y + 6, LOFT_Y + 22, A, -1, glassPanes, false);
  addCottageWindowX(g, D - 26, D - 12, LOFT_Y + 6, LOFT_Y + 22, A, -1, glassPanes, false);

  addCottageWindowX(g, C + 12, C + 26, LOFT_Y + 6, LOFT_Y + 22, B, 1, glassPanes, true);
  addCottageWindowX(g, D - 26, D - 12, LOFT_Y + 6, LOFT_Y + 22, B, 1, glassPanes, true);

  // =========================================================================
  // 9. ENTERABLE 1.5-STORY INTERIOR: LIVING ROOM, SOLID STAIRS & SLEEPING LOFT
  // =========================================================================
  // Solid passable wooden staircase along rear-west interior wall (y = GRADE+5 .. LOFT_Y+3)
  const STAIR_X0 = A + 12;
  const STAIR_Z0 = C + 6;
  const STAIR_Z1 = C + 22;
  g.clear(STAIR_X0 - 4, LOFT_Y, STAIR_Z0 - 1, STAIR_X0 + 64, LOFT_Y + 3, STAIR_Z1 + 2);
  for (let t = 0; t < 15; t++) {
    const sx0 = STAIR_X0 + t * 4;
    const sx1 = sx0 + 4;
    const syTop = GRADE + 6 + t * 3;
    g.box(sx0, GRADE + 5, STAIR_Z0, sx1, syTop, STAIR_Z1, PAL.plankDark);
    g.box(sx0, syTop, STAIR_Z0, sx1, syTop, STAIR_Z1, PAL.plank);
  }
  // Mezzanine loft safety railing overlooking 1F living room
  g.box(A + 6, LOFT_Y + 4, C + 43, B - 6, LOFT_Y + 14, C + 44, PAL.timber);
  g.clear(A + 8, LOFT_Y + 6, C + 43, B - 8, LOFT_Y + 11, C + 44);
  for (let px = A + 10; px <= B - 10; px += 8) {
    g.box(px, LOFT_Y + 4, C + 43, px + 1, LOFT_Y + 14, C + 44, PAL.timberDark);
  }

  // 1F Cozy Dining Table, Stools & Kitchen Sideboard
  g.box(MID_X - 10, GRADE + 5, D - 38, MID_X + 14, GRADE + 15, D - 24, PAL.plankDark);
  g.clear(MID_X - 7, GRADE + 5, D - 36, MID_X + 11, GRADE + 13, D - 26);
  g.box(B - 32, GRADE + 5, C + 10, B - 10, GRADE + 16, C + 22, PAL.timber);
  g.box(B - 33, GRADE + 17, C + 9, B - 9, GRADE + 18, C + 23, PAL.plank);

  // 1.5F Sleeping Loft Twin Settler Beds & Storage Chest
  g.box(B - 34, LOFT_Y + 4, C + 8, B - 12, LOFT_Y + 11, C + 22, PAL.quiltWarm);
  g.box(B - 34, LOFT_Y + 4, C + 8, B - 12, LOFT_Y + 7, C + 22, PAL.timberDark);
  g.box(B - 18, LOFT_Y + 11, C + 10, B - 13, LOFT_Y + 13, C + 20, PAL.linen);

  g.box(B - 34, LOFT_Y + 4, C + 26, B - 12, LOFT_Y + 11, C + 38, PAL.curtainBlue);
  g.box(B - 34, LOFT_Y + 4, C + 26, B - 12, LOFT_Y + 7, C + 38, PAL.timberDark);
  g.box(B - 18, LOFT_Y + 11, C + 28, B - 13, LOFT_Y + 13, C + 36, PAL.linen);

  for (const bx of [A + 28, MID_X, B - 28]) {
    g.box(bx - 2, PLATE - 2, C + 5, bx + 2, PLATE + 1, D - 5, PAL.timberDark);
  }

  return { g, glassPanes, clothParts };
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'cottage_t1_hearth_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.125, y: 0.25, z: 3.125 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.125, y: 0.25, z: 1.9375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.125, y: 0.25, z: 3.125 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cottage_home_rest',
      kind: 'station',
      domain: 'rest',
      socket: 'cottage_t1_hearth_station',
      at: Object.freeze([-0.125, 0.25, 1.9375]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.5,7.5,8],"options":["plan_primary","plan_alt"]},{"id":"cottage_loft_stair","kind":"stair","at":[-0.125,0,-1.9],"yaw":0,"sizeM":[3.5,5.5,1.8],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[-0.125,0.25,-0.625],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]},{"id":"cottage_loft_stair_alt","kind":"stair","at":[0.125,0,-1.9],"yaw":0,"sizeM":[3.5,5.5,1.8],"options":["stair_oak_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"cottage_living_room_1f","floorId":0,"kind":"hall","x":-0.125,"z":-0.625,"hx":3.3125,"hz":2.5625,"floorY":0.25,"ceiling":2.625},{"roomId":"cottage_sleeping_loft","floorId":1,"kind":"gallery","x":-0.125,"z":-1.9062,"hx":3.3125,"hz":1.2812,"floorY":3.125,"ceiling":2}],"connectors":[{"id":"cottage_loft_stair","kind":"stair","from":"cottage_living_room_1f","to":"cottage_sleeping_loft"}],"targets":[{"id":"living_room_focus","kind":"room","at":[-0.125,0.25,-0.625]},{"id":"sleeping_loft_focus","kind":"room","at":[-0.125,3.125,-1.9062]}],"parts":[{"id":"finish_trim","roomId":"cottage_living_room_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"cottage_living_room_1f","floorId":0,"kind":"hall","x":0.125,"z":-0.625,"hx":3.3125,"hz":2.5625,"floorY":0.25,"ceiling":2.625},{"roomId":"cottage_sleeping_loft","floorId":1,"kind":"gallery","x":0.125,"z":-1.9062,"hx":3.3125,"hz":1.2812,"floorY":3.125,"ceiling":2}],"connectors":[{"id":"cottage_loft_stair_alt","kind":"stair","from":"cottage_living_room_1f","to":"cottage_sleeping_loft"}],"targets":[{"id":"living_room_focus","kind":"room","at":[0.125,0.25,-0.625]},{"id":"sleeping_loft_focus","kind":"room","at":[0.125,3.125,-1.9062]}],"parts":[{"id":"finish_trim","roomId":"cottage_living_room_1f"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[-1.25,0.25,0],[1.25,3.125,0]]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_oak_alt","kind":"stair","widthM":0.75,"points":[[1.25,0.25,0],[-1.25,3.125,0]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildCottageT1Voxels();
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
