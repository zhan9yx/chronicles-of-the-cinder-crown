/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la18_town_defense_stonewall_t2.js
 * LA18 Seat 3 Standalone Architectural Module:
 * `c7_town_defense_stonewall_t2` - 领地城防石砌垛口城墙段二阶 (Bluestone Crenellated Rampart T2).
 *
 * Heavy Tier-2 territory fortification rampart segment featuring:
 *  1. Solid granite battered glacis foundation (`GRADE = 14`, `minY = -0.875m`),
 *     heavy stepped defensive buttresses (`steppedPier`), rusticated end-flank
 *     pilasters, and stone drainage spouts.
 *  2. Outer (+Z) bluestone ashlar curtain wall with deeply recessed cruciform arrow
 *     slits, projecting stone machicolation corbels, and an overhanging crenellated
 *     battlement parapet with notched merlons.
 *  3. Inner (-Z) vaulted stone armory & garrison alcoves (`archRing`) stocked with
 *     munition crates and spear racks, paired with an arcaded solid stone staircase
 *     ascending directly onto the paved upper patrol wall-walk.
 *  4. Wall-walk timber-and-stone sentry shelter (`lockRoof`) and rear patrol arcade
 *     with recessed glazed lookout windows (`glassPanes`), wrought-iron hanging
 *     storm lanterns (`emissive_lamp`), and territory defense war banners &
 *     wind-screen (`clothParts`).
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

export const entryId = 'c7_town_defense_stonewall_t2';

const VS = 1 / 16;
const DIM_X = 216;
const DIM_Y = 176;
const DIM_Z = 148;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 20;
const B = 196;
const C = 32;
const D = 108;
const MID_X = 108;
const WALK_Y = 74;
const PLATE = 96;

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
  ownerNum: 720,
  name: '领地城防石砌垛口城墙段二阶',
  nameEn: 'Bluestone Crenellated Rampart',
  lore: '重型花岗岩收分护坡台基托起的青石主城墙段，外墙设阶梯扶壁、十字箭孔、挑檐托座与凹凸锯齿垛口，内侧开凿拱券储兵壁龛并附建实心登城石梯直通顶层巡逻马道，城头立石木哨棚、铁灯与领地战旗。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'territory_stone_wall_t2',
  stories: 2,
  doorClearWidthM: 2.5,
  tags: Object.freeze(['territory_kit', 'perimeter_wall', 'tier_2', 'stone_rampart', 'defense']),
  kit: Object.freeze({
    upgradeLineId: 'perimeter_wall',
    tier: 2,
    maxTier: 2,
    prerequisiteId: 'c7_town_defense_palisade_t1',
    buildCostGp: 260,
    timberUnits: 20,
    stoneUnits: 75,
    ironUnits: 16,
    residentBeds: 0,
    jobSlots: 4,
    jobRoleTag: 'town_guard',
    defenseRating: 46,
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  storyHeightsMeters: Object.freeze([3.75, 2.25]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 2.5, height: 2.625 }),
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: WALK_Y,
    plate: PLATE,
    rise: 20,
    doorHalf: 14,
    doorH: 36,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'rampart_armory_alcoves_1f',
      name: '城墙内侧拱券储兵壁龛廊',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -5.25, maxX: 5.25, minY: 0.25, maxY: 3.5, minZ: -2.625, maxZ: -0.5 }),
      features: Object.freeze(['三连青石拱券军械龛', '长矛箭桶储备架', '实心登城石梯起点']),
    }),
    Object.freeze({
      id: 'rampart_wallwalk_and_sentry_2f',
      name: '顶层垛口巡逻马道与城头哨棚',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -5.5, maxX: 5.5, minY: 3.75, maxY: 6.0, minZ: -1.75, maxZ: 2.0 }),
      features: Object.freeze(['挑檐托座堞口女墙', '防滑石砖巡逻马道', '石木遮雨哨棚与铁灯战旗']),
    }),
  ]),
});

const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x4b535e),
  plinth: paint('ashlar', 0x5d6673),
  bluestone: paint('ashlar', 0x6f7987),
  bluestoneDark: paint('ashlar', 0x57606c),
  bluestoneLight: paint('ashlar', 0x8691a0),
  quoin: paint('ashlar', 0x8d97a6),
  paving: paint('tile', 0x737b85),
  timber: paint('timber', 0x4d3321),
  timberDark: paint('timber', 0x372315),
  plank: paint('timber', 0xa27045),
  plankDark: paint('timber', 0x7e5432),
  slate: paint('tile', 0x435564),
  slateDark: paint('tile', 0x31404c),
  iron: paint('metal', 0x333943),
  bronze: paint('metal', 0xc99642),
  bannerBlue: paint('silk', 0x2f5870),
  bannerRed: paint('silk', 0x94352c),
  canvas: paint('silk', 0xd2c097),
  lanternGlow: 0xffd27a,
});

function vxToWorld(vx, vy, vz) {
  return [
    Number(((vx - DIM_X * 0.5) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - DIM_Z * 0.5) * VS).toFixed(4)),
  ];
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

function addSentryWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 3 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 3;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.timberDark, 'timber');
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.timberDark, 'timber');
  g.box(x0, y1 - 1, zIn, x1, y1, wallZ + outDir, PAL.timberDark, 'timber');
  g.box(x0 - 1, y0 - 1, zIn, x1 + 1, y0, wallZ + outDir, PAL.quoin, 'ashlar');
  const midU = Math.floor((x0 + x1) * 0.5);
  g.box(midU, y0 + 1, wallZ - outDir, midU, y1 - 1, wallZ - outDir, PAL.iron, MAT_METAL);
  const paneZ = wallZ - outDir;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0x9ec8d9,
  });
}

function addSentryWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 3 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 3;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.timberDark, 'timber');
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.timberDark, 'timber');
  g.box(xIn, y1 - 1, z0, wallX + outDir, y1, z1, PAL.timberDark, 'timber');
  g.box(xIn, y0 - 1, z0 - 1, wallX + outDir, y0, z1 + 1, PAL.quoin, 'ashlar');
  const midU = Math.floor((z0 + z1) * 0.5);
  g.box(wallX - outDir, y0 + 1, midU, wallX - outDir, y1 - 1, midU, PAL.iron, MAT_METAL);
  const paneX = wallX - outDir;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0x9ec8d9,
  });
}

function buildStoneWallT2Voxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['ashlar'];
  g._matIndexByKey = new Map([['ashlar', 1]]);
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. HEAVY GRANITE BATTERED GLACIS FOUNDATION (y = 0..GRADE+20)
  // =========================================================================
  g.box(A - 4, 0, C - 16, B + 4, GRADE - 1, D + 14, PAL.stoneDeep, 'stone');
  g.box(A - 2, GRADE, C - 14, B + 2, GRADE + 3, D + 12, PAL.plinth, 'ashlar');
  g.box(A, GRADE + 4, C - 12, B, GRADE + 4, C - 1, PAL.paving, 'tile');

  // Outer (+Z) battered glacis talus slope tapering upward from z = D + 12 to D + 2
  for (let s = 0; s < 5; s++) {
    const y0 = GRADE + 4 + s * 4;
    const zExt = D + 11 - s * 2;
    g.box(A - 1, y0, D + 1, B + 1, y0 + 3, zExt, s % 2 === 0 ? PAL.plinth : PAL.bluestoneDark);
  }
  // Sloped glacis chamfer on East (+X) and West (-X) end-flanks
  for (let s = 0; s < 4; s++) {
    const y0 = GRADE + 4 + s * 4;
    const off = 4 - s;
    g.box(A - off, y0, C + 2, A - 1, y0 + 3, D + 2, PAL.plinth);
    g.box(B + 1, y0, C + 2, B + off, y0 + 3, D + 2, PAL.plinth);
  }

  // =========================================================================
  // 2. MASSIVE BLUESTONE CURTAIN WALL BODY (y = GRADE+4 .. WALK_Y)
  // =========================================================================
  g.box(A, GRADE + 4, C, B, WALK_Y - 1, D, PAL.bluestone);
  for (let y = GRADE + 16; y < WALK_Y - 4; y += 12) {
    g.box(A, y, C, B, y + 1, D, PAL.bluestoneDark);
  }
  g.box(A, WALK_Y, C + 2, B, WALK_Y, D + 4, PAL.paving, 'tile');

  // =========================================================================
  // 3. OUTER (+Z) BUTTRESSES, ARROW SLITS, MACHICOLATIONS & CRENELLATIONS
  // =========================================================================
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const bx of [A + 6, A + 46, MID_X, B - 46, B - 6]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 4, spring: WALK_Y - 4, half: 4, stone: PAL.bluestoneDark, trim: PAL.quoin });
  }

  // 4 Deeply recessed cruciform arrow slits along outer (+Z) curtain wall
  for (const ax of [A + 26, MID_X - 22, MID_X + 22, B - 26]) {
    g.box(ax - 5, GRADE + 26, D, ax + 5, GRADE + 50, D + 2, PAL.quoin);
    g.clear(ax - 3, GRADE + 29, D - 6, ax + 3, GRADE + 47, D + 3);
    g.box(ax - 3, GRADE + 29, D - 1, ax + 3, GRADE + 47, D, PAL.bluestoneDark);
    g.clear(ax - 1, GRADE + 30, D - 3, ax + 1, GRADE + 46, D + 2);
    g.clear(ax - 3, GRADE + 37, D - 3, ax + 3, GRADE + 39, D + 2);
  }

  // Stone drainage spouts at y = WALK_Y - 3
  for (const dx of [A + 26, MID_X - 22, MID_X + 22, B - 26]) {
    g.box(dx - 2, WALK_Y - 4, D + 1, dx + 2, WALK_Y - 2, D + 9, PAL.quoin);
    g.clear(dx - 1, WALK_Y - 3, D + 2, dx + 1, WALK_Y - 2, D + 10);
  }

  // Projecting Machicolation Corbel Brackets along outer (+Z) wall crown
  for (let cx = A + 2; cx <= B - 4; cx += 8) {
    g.box(cx, WALK_Y - 8, D + 1, cx + 3, WALK_Y - 5, D + 3, PAL.bluestoneDark);
    g.box(cx, WALK_Y - 4, D + 1, cx + 3, WALK_Y - 1, D + 5, PAL.quoin);
    g.box(cx, WALK_Y, D + 1, cx + 3, WALK_Y + 2, D + 7, PAL.bluestoneLight);
  }
  // Overhanging continuous parapet breastwork + crenellated merlons
  g.box(A - 1, WALK_Y + 1, D + 2, B + 1, WALK_Y + 13, D + 7, PAL.bluestone);
  g.box(A - 1, WALK_Y + 1, D + 7, B + 1, WALK_Y + 3, D + 8, PAL.quoin);
  for (let mx = A; mx <= B - 12; mx += 22) {
    const mx1 = Math.min(B, mx + 12);
    g.box(mx, WALK_Y + 14, D + 2, mx1, WALK_Y + 25, D + 7, PAL.bluestone);
    g.box(mx - 1, WALK_Y + 26, D + 1, mx1 + 1, WALK_Y + 28, D + 8, PAL.quoin);
    const mMid = Math.floor((mx + mx1) * 0.5);
    g.clear(mMid, WALK_Y + 16, D + 1, mMid + 1, WALK_Y + 23, D + 8);
  }

  // =========================================================================
  // 4. EAST (+X) & WEST (-X) END-FLANK RELIEF PILASTERS, CORBELS & ARCHES
  // =========================================================================
  for (const [endX, stamp, outDir] of [[A, leftStamp, -1], [B, rightStamp, 1]]) {
    const midZ = Math.floor((C + D) * 0.5);
    // 3 heavy vertical stepped buttress piers across end-flank depth
    for (const bz of [C + 6, midZ - 16, midZ + 16, D - 6]) {
      steppedPier(stamp, { center: bz, base: GRADE + 4, spring: WALK_Y - 2, half: 3, stone: PAL.bluestoneDark, trim: PAL.quoin });
    }
    // Projecting rusticated horizontal stringcourses & stone quoins along end flank
    for (const sy of [GRADE + 18, GRADE + 34, GRADE + 50]) {
      const rx0 = outDir < 0 ? endX - 3 : endX;
      const rx1 = outDir < 0 ? endX : endX + 3;
      g.box(rx0, sy, C + 2, rx1, sy + 2, D - 2, PAL.quoin);
    }
    // Deep recessed lower arched armory niche + upper wall-walk recessed arch
    const x0 = outDir < 0 ? endX - 1 : endX - 6;
    const x1 = outDir < 0 ? endX + 6 : endX + 1;
    g.clear(x0, GRADE + 10, midZ - 10, x1, GRADE + 42, midZ + 10);
    archRing(stamp, {
      center: midZ,
      spring: GRADE + 30,
      radius: 10,
      thickness: 3,
      depth: 3,
      stone: PAL.quoin,
      joint: PAL.bluestoneDark,
      key: PAL.bronze,
    });
    // Flanking deep arrow-slit channels on end flank
    for (const az of [C + 18, D - 18]) {
      const slx0 = outDir < 0 ? endX - 2 : endX - 4;
      const slx1 = outDir < 0 ? endX + 4 : endX + 2;
      g.clear(slx0, GRADE + 22, az - 2, slx1, GRADE + 44, az + 2);
      g.box(outDir < 0 ? endX - 3 : endX + 1, GRADE + 45, az - 4, outDir < 0 ? endX - 1 : endX + 3, GRADE + 47, az + 4, PAL.quoin);
    }
    // Machicolation corbel row along end-flank parapet + end merlons
    for (let cz = C + 2; cz <= D - 2; cz += 8) {
      const cx0 = outDir > 0 ? endX + 1 : endX - 4;
      const cx1 = outDir > 0 ? endX + 4 : endX - 1;
      g.box(cx0, WALK_Y - 6, cz, cx1, WALK_Y - 2, cz + 3, PAL.bluestoneDark);
      g.box(cx0, WALK_Y - 1, cz, cx1, WALK_Y + 2, cz + 3, PAL.quoin);
    }
    // End-flank wall-walk crenellated side cheeks
    for (const [mz0, mz1] of [[C + 2, C + 16], [midZ - 8, midZ + 8], [D - 14, D + 2]]) {
      const px0 = outDir > 0 ? endX - 3 : endX;
      const px1 = outDir > 0 ? endX : endX + 3;
      g.box(px0, WALK_Y + 1, mz0, px1, WALK_Y + 22, mz1, PAL.bluestone);
      g.box(px0 - 1, WALK_Y + 23, mz0 - 1, px1 + 1, WALK_Y + 25, mz1 + 1, PAL.quoin);
    }
    addSentryWindowX(g, midZ - 5, midZ + 5, GRADE + 20, GRADE + 34, endX, outDir, glassPanes);
  }

  // =========================================================================
  // 5. INNER (-Z) VAULTED ARMORY ALCOVES, CORBEL GALLERY & ARCADED STAIRCASE
  // =========================================================================
  // Continuous inner corbel brackets under rear wall-walk parapet (x = A..B)
  for (let cx = A + 2; cx <= B - 4; cx += 8) {
    g.box(cx, WALK_Y - 6, C - 3, cx + 3, WALK_Y - 2, C - 1, PAL.bluestoneDark);
    g.box(cx, WALK_Y - 1, C - 5, cx + 3, WALK_Y + 1, C - 1, PAL.quoin);
  }
  // Inner (-Z) crenellated rear parapet along wall-walk (with open gap for stair landing x = A+84..A+108)
  g.box(A, WALK_Y + 1, C - 2, B, WALK_Y + 11, C + 4, PAL.bluestone);
  g.box(A, WALK_Y + 12, C - 3, B, WALK_Y + 13, C + 5, PAL.quoin);
  for (let mx = A + 2; mx <= B - 12; mx += 22) {
    if (mx >= A + 78 && mx <= A + 112) continue;
    g.box(mx, WALK_Y + 14, C - 2, mx + 10, WALK_Y + 22, C + 3, PAL.bluestone);
    g.box(mx - 1, WALK_Y + 23, C - 3, mx + 11, WALK_Y + 24, C + 4, PAL.quoin);
  }
  g.clear(A + 84, WALK_Y + 1, C - 4, A + 108, WALK_Y + 25, C + 6);

  // 3 Deep Arched Armory & Garrison Alcoves carved into inner (-Z) wall
  const alcoveXs = [A + 34, MID_X, B - 34];
  for (const ax of alcoveXs) {
    g.clear(ax - 16, GRADE + 5, C - 2, ax + 16, GRADE + 44, C + 28);
    archRing(rearStamp, {
      center: ax,
      spring: GRADE + 28,
      radius: 16,
      thickness: 4,
      depth: 3,
      stone: PAL.quoin,
      joint: PAL.bluestoneDark,
      key: PAL.bronze,
    });
    g.box(ax - 16, GRADE + 4, C, ax + 16, GRADE + 4, C + 28, PAL.paving, 'tile');
    g.box(ax - 12, GRADE + 5, C + 18, ax + 12, GRADE + 13, C + 26, PAL.plankDark, 'timber');
    g.box(ax - 10, GRADE + 14, C + 20, ax - 2, GRADE + 19, C + 25, PAL.iron, MAT_METAL);
    for (let sx = ax + 4; sx <= ax + 12; sx += 4) {
      g.box(sx, GRADE + 5, C + 22, sx, GRADE + 30, C + 22, PAL.timber, 'timber');
      g.box(sx, GRADE + 31, C + 22, sx, GRADE + 35, C + 22, PAL.iron, MAT_METAL);
    }
  }
  // Stepped inner buttress piers dividing alcoves
  for (const bx of [A + 8, A + 62, B - 62, B - 8]) {
    steppedPier(rearStamp, { center: bx, base: GRADE + 4, spring: WALK_Y - 2, half: 4, stone: PAL.bluestoneDark, trim: PAL.quoin });
  }

  // Solid Passable Stone Ascent Staircase along inner (-Z) flank with ARCADED RELIEF SIDE WALL
  const STAIR_X0 = A + 14;
  const STAIR_Z0 = C - 14;
  const STAIR_Z1 = C - 1;
  for (let t = 0; t < 19; t++) {
    const sx0 = STAIR_X0 + t * 4;
    const sx1 = sx0 + 4;
    const syTop = GRADE + 6 + t * 3;
    g.box(sx0, GRADE + 4, STAIR_Z0, sx1, syTop, STAIR_Z1, PAL.bluestone);
    g.box(sx0, syTop, STAIR_Z0, sx1, syTop, STAIR_Z1, PAL.quoin);
    g.box(sx0, syTop + 1, STAIR_Z0, sx1, syTop + 11, STAIR_Z0 + 2, PAL.bluestoneDark);
    g.box(sx0, syTop + 12, STAIR_Z0, sx1, syTop + 13, STAIR_Z0 + 2, PAL.quoin);
    // Projecting vertical stepped ribs every 3 treads on stair side-face (z = STAIR_Z0 - 2)
    if (t % 3 === 1) {
      g.box(sx0, GRADE + 4, STAIR_Z0 - 2, sx0 + 2, syTop + 10, STAIR_Z0 - 1, PAL.quoin);
    }
  }
  // Top stone landing platform connecting staircase cleanly into the wall-walk gap
  g.box(STAIR_X0 + 76, GRADE + 4, STAIR_Z0, STAIR_X0 + 96, WALK_Y, STAIR_Z1 + 3, PAL.bluestone);
  g.box(STAIR_X0 + 76, WALK_Y, STAIR_Z0, STAIR_X0 + 96, WALK_Y, STAIR_Z1 + 3, PAL.paving);
  g.box(STAIR_X0 + 76, WALK_Y + 1, STAIR_Z0, STAIR_X0 + 96, WALK_Y + 12, STAIR_Z0 + 2, PAL.bluestoneDark);
  g.box(STAIR_X0 + 94, WALK_Y + 1, STAIR_Z0, STAIR_X0 + 96, WALK_Y + 12, STAIR_Z1, PAL.bluestoneDark);
  // 3 stepped vaulted arches carved underneath the rising staircase so rear face has rich 3D depth!
  g.clear(STAIR_X0 + 28, GRADE + 5, STAIR_Z0 - 2, STAIR_X0 + 42, GRADE + 22, STAIR_Z1 + 1);
  g.clear(STAIR_X0 + 50, GRADE + 5, STAIR_Z0 - 2, STAIR_X0 + 68, GRADE + 34, STAIR_Z1 + 1);
  g.clear(STAIR_X0 + 78, GRADE + 5, STAIR_Z0 - 2, STAIR_X0 + 92, GRADE + 44, STAIR_Z1 + 1);
  // Projecting stone arch trim headers over stair under-arches
  g.box(STAIR_X0 + 26, GRADE + 23, STAIR_Z0 - 2, STAIR_X0 + 44, GRADE + 25, STAIR_Z0 + 1, PAL.quoin);
  g.box(STAIR_X0 + 48, GRADE + 35, STAIR_Z0 - 2, STAIR_X0 + 70, GRADE + 37, STAIR_Z0 + 1, PAL.quoin);
  g.box(STAIR_X0 + 76, GRADE + 45, STAIR_Z0 - 2, STAIR_X0 + 94, GRADE + 47, STAIR_Z0 + 1, PAL.quoin);

  // =========================================================================
  // 6. WALL-WALK SENTRY GUARDHOUSE (城头哨棚), IRON LANTERNS & WAR BANNERS
  // =========================================================================
  const SH_X0 = B - 68;
  const SH_X1 = B - 22;
  const SH_Z0 = C + 26;
  const SH_Z1 = D + 2;
  const SH_TOP = PLATE + 12;
  g.box(SH_X0, WALK_Y + 1, SH_Z0, SH_X1, SH_TOP, SH_Z1, PAL.bluestone);
  g.clear(SH_X0 + 4, WALK_Y + 1, SH_Z0 + 4, SH_X1 - 4, SH_TOP - 2, SH_Z1 - 4);
  g.clear(SH_X0 - 1, WALK_Y + 1, SH_Z0 + 10, SH_X0 + 5, WALK_Y + 26, SH_Z1 - 10);
  g.clear(SH_X1 - 5, WALK_Y + 1, SH_Z0 + 10, SH_X1 + 1, WALK_Y + 26, SH_Z1 - 10);
  g.box(SH_X0 - 1, SH_TOP - 2, SH_Z0 - 1, SH_X1 + 1, SH_TOP, SH_Z1 + 1, PAL.timberDark, 'timber');
  lockRoof(g, {
    x0: SH_X0,
    x1: SH_X1,
    z0: SH_Z0,
    z1: SH_Z1,
    plate: SH_TOP,
    rise: 20,
    hip: true,
    cover: PAL.slate,
    wall: PAL.bluestone,
    over: 5,
  });
  const SH_MX = Math.floor((SH_X0 + SH_X1) * 0.5);
  const SH_MZ = Math.floor((SH_Z0 + SH_Z1) * 0.5);
  g.box(SH_MX, SH_TOP + 20, SH_MZ, SH_MX, SH_TOP + 29, SH_MZ, PAL.bronze, MAT_METAL);
  g.box(SH_MX - 2, SH_TOP + 25, SH_MZ, SH_MX + 2, SH_TOP + 26, SH_MZ, PAL.bronze, MAT_METAL);

  addSentryWindowZ(g, SH_X0 + 8, SH_X0 + 20, WALK_Y + 10, WALK_Y + 24, SH_Z1, 1, glassPanes);
  addSentryWindowZ(g, SH_X1 - 20, SH_X1 - 8, WALK_Y + 10, WALK_Y + 24, SH_Z1, 1, glassPanes);
  addSentryWindowZ(g, SH_X0 + 8, SH_X0 + 20, WALK_Y + 10, WALK_Y + 24, SH_Z0, -1, glassPanes);
  addSentryWindowZ(g, SH_X1 - 20, SH_X1 - 8, WALK_Y + 10, WALK_Y + 24, SH_Z0, -1, glassPanes);

  for (const lx of [A + 30, MID_X - 8, B - 12]) {
    g.box(lx, WALK_Y + 1, D - 2, lx + 1, WALK_Y + 34, D - 1, PAL.iron, MAT_METAL);
    g.box(lx, WALK_Y + 32, D - 9, lx + 1, WALK_Y + 34, D - 1, PAL.iron, MAT_METAL);
    addLantern(g, lx, WALK_Y + 24, D - 8);
  }
  g.box(STAIR_X0 + 78, WALK_Y + 1, STAIR_Z0 + 1, STAIR_X0 + 79, WALK_Y + 28, STAIR_Z0 + 2, PAL.iron, MAT_METAL);
  addLantern(g, STAIR_X0 + 78, WALK_Y + 20, STAIR_Z0 + 6);

  for (const [fx, col, ph] of [
    [A + 18, 0x2f5870, 0.2],
    [MID_X - 24, 0x94352c, 1.0],
    [B - 14, 0x2f5870, 1.8],
  ]) {
    g.box(fx, WALK_Y + 14, D + 4, fx + 1, WALK_Y + 60, D + 5, PAL.iron, MAT_METAL);
    g.box(fx - 1, WALK_Y + 60, D + 3, fx + 2, WALK_Y + 62, D + 6, PAL.bronze, MAT_METAL);
    const [wx, wy, wz] = vxToWorld(fx + 10, WALK_Y + 50, D + 4.5);
    clothParts.push({
      position: [wx, wy, wz],
      size: [1.15, 0.62],
      rotation: [0, 0, 0],
      tint: col,
      pin: 'left',
      amplitude: 0.1,
      phase: ph,
    });
  }
  for (const [bx, ph] of [[A + 46, 0.5], [B - 46, 1.5]]) {
    g.box(bx - 5, WALK_Y - 12, D + 1, bx + 5, WALK_Y - 11, D + 6, PAL.iron, MAT_METAL);
    const [wx, wy, wz] = vxToWorld(bx, WALK_Y - 27, D + 6.2);
    clothParts.push({
      position: [wx, wy, wz],
      size: [0.72, 1.75],
      rotation: [0, 0, 0],
      tint: 0x2f5870,
      pin: 'top',
      amplitude: 0.08,
      phase: ph,
    });
  }
  {
    const [wx, wy, wz] = vxToWorld(SH_MX, WALK_Y + 25, SH_Z0 - 0.5);
    clothParts.push({
      position: [wx, wy, wz],
      size: [2.4, 0.48],
      rotation: [0, 0, 0],
      tint: 0xd2c097,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.9,
    });
  }

  return { g, glassPanes, clothParts };
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'stonewall_rampart_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: -3.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: -2.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: -3.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'rampart_guard_post',
      kind: 'station',
      domain: 'defense',
      socket: 'stonewall_rampart_station',
      at: Object.freeze([0, 0.25, -2.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,8,6],"options":["plan_primary","plan_alt"]},{"id":"rampart_stone_stair","kind":"stair","at":[0,0,-1.125],"yaw":0,"sizeM":[3.5,6,1.2],"options":["stair_stone"]},{"id":"finish_trim","kind":"wall","at":[0,0.25,-1.5625],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]},{"id":"rampart_stone_stair_alt","kind":"stair","at":[0,0,1.125],"yaw":0,"sizeM":[3.5,6,1.2],"options":["stair_stone_alt"]},{"id":"finish_trim_alt","kind":"wall","at":[0,0.25,1.5625],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"rampart_armory_alcoves_1f","floorId":0,"kind":"hall","x":0,"z":-1.5625,"hx":5.25,"hz":1.0625,"floorY":0.25,"ceiling":3.25},{"roomId":"rampart_wallwalk_and_sentry_2f","floorId":1,"kind":"gallery","x":0,"z":0.125,"hx":5.5,"hz":1.875,"floorY":3.75,"ceiling":2.25}],"connectors":[{"id":"rampart_stone_stair","kind":"stair","from":"rampart_armory_alcoves_1f","to":"rampart_wallwalk_and_sentry_2f"}],"targets":[{"id":"armory_focus","kind":"room","at":[0,0.25,-1.5625]},{"id":"wallwalk_focus","kind":"room","at":[0,3.75,0.125]}],"parts":[{"id":"finish_trim","roomId":"rampart_armory_alcoves_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"rampart_armory_alcoves_1f","floorId":0,"kind":"hall","x":0,"z":1.5625,"hx":5.25,"hz":1.0625,"floorY":0.25,"ceiling":3.25},{"roomId":"rampart_wallwalk_and_sentry_2f","floorId":1,"kind":"gallery","x":0,"z":-0.125,"hx":5.5,"hz":1.875,"floorY":3.75,"ceiling":2.25}],"connectors":[{"id":"rampart_stone_stair_alt","kind":"stair","from":"rampart_armory_alcoves_1f","to":"rampart_wallwalk_and_sentry_2f"}],"targets":[{"id":"armory_focus","kind":"room","at":[0,0.25,1.5625]},{"id":"wallwalk_focus","kind":"room","at":[0,3.75,-0.125]}],"parts":[{"id":"finish_trim_alt","roomId":"rampart_armory_alcoves_1f"}]},{"id":"stair_stone","kind":"stair","widthM":0.75,"points":[[-1.25,0.25,0],[1.25,3.75,0]]},{"id":"trim_stone","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_stone_alt","kind":"stair","widthM":0.75,"points":[[-1.25,0.25,0],[1.25,3.75,0]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildStoneWallT2Voxels();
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
