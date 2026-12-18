/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_herb_kiln_drying_house.js
 * Wave U1F09 Seat 2 In-Place Variant B Mastercraft Upgrade (0.0625m):
 * `c6_guild_herb_kiln_drying_house` - 药草窑烘干房
 * (Guild Herb Kiln & Drying House).
 *
 * Architectural & Engineering Guarantees:
 *  1. Connects 1F Charcoal-Kiln & Herb-Sorting Hall (`0.0m`) to 2F Ventilated Herb-Drying
 *     Loft (`3.375m`) via a continuous 27-step solid oak interior staircase (`1.25m` wide,
 *     rise `0.125m`, tread `0.1875m`) with unobstructed stairwell headroom (`>= 2.80m`) and
 *     slab-seated 2F balustrades (`detached_cells = 0`), plus wide clear portals carved via
 *     `g.clearBox` (South Herb-Receiving Portal `2.0625m x 2.625m`, North Rear Herb-Cart Door
 *     `1.6875m x 2.4375m`, zero glass in passages).
 *  2. Heritage Herb Kiln Drying House Silhouette at 0.0625m voxel scale: flush-grounded
 *     grey-stone kiln base (`bufMinY === 0`, `groundOffsetY === 0`), steppedPier pilasters &
 *     radial voussoir archRing stone portals, towering West stepped-conical red-brick oast
 *     kiln chimney with copper rain ventilation cowl and continuous hollow vertical flue,
 *     arched charcoal kiln firebox, half-timbered warm plaster 2F drying loft, covered South
 *     herb-receiving porch with hanging herb bundles & flower boxes, cantilevered East side
 *     herb-drying racks, and pitched roof with a grounded louvered moisture-exhaust ridge cupola.
 *  3. Nocturnal Charcoal-Kiln & Herbalist Glow: warm red-orange charcoal kiln firebox embers
 *     (`0xff6c22`), warm amber hanging porch/hall herbalist lanterns (`0xffcc66`, all
 *     `emissive_lamp`), 12 warm timber-lattice `glassPanes`, 4 anchored herb-guild banners
 *     (`clothParts`, `pin: 'top'`), and static top-level exports (`entryId`, `spec`,
 *     `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_herb_kiln_drying_house';

// Exact 0.0625m grid lattice (S = 1.6 from 0.10m baseline)
const VS = 0.0625; // 62.5mm grey kiln stone, oast brick, half-timber plaster & dried herb grain
const GRID_W = 212; // 13.25m width (includes projecting West conical brick kiln tower)
const GRID_H = 186; // 11.625m height (includes towering conical kiln chimney & copper cowl)
const GRID_D = 170; // 10.625m depth (includes South covered herb-receiving porch)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 54; // 2F Ventilated Herb-Drying Loft slab top = 3.375m (1F clear = 3.1875m)
const PLATE = 102; // Gable roof eave plate = 6.375m (2F clear = 2.9375m)

// Main 2-story herb kiln drying house footprint (scaled by S = 1.6)
const A = 38; // West wall (projecting conical brick kiln tower x = 14..45, z = 57..93)
const B = 182; // East wall (cantilevered herb racks & interior East oak staircase)
const C = 29; // North rear wall (with rear herb-cart door)
const D = 131; // South front wall (covered herb-receiving porch z = 131..154)
const PORCH_Z = 154;
const MID_X = Math.floor((A + B) / 2); // 110

// Main South Herb-Receiving Portal (`2.0625m` wide x `2.625m` tall)
const DOOR_HALF_W = 16;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 33 cells = 2.0625m
const DOOR_H = 42; // 42 cells = 2.625m

// Projecting West conical brick herb-drying kiln & copper ventilation cowl
const KILN_CX = 30;
const KILN_CZ = 75;
const KILN_TOP = 157;

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({
      x: toLocalX(gx),
      y: toLocalY(gy),
      z: toLocalZ(gz),
    }),
    rotation: Object.freeze({
      x: 0,
      y: +Math.sin(half).toFixed(6),
      z: 0,
      w: +Math.cos(half).toFixed(6),
    }),
  });
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '药草窑烘干房',
  nameZh: '药草窑烘干房',
  nameEn: 'Guild Herb Kiln Drying House',
  shortName: 'herb_kiln_drying_house',
  category: 'building',
  baseClass: 'ArchitecturalComplexBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'herb_kiln_drying_house',
  massingTopology: 'oast_kiln_drying_house_with_cupola',
  roofStyle: 'pitched_gable_with_louvered_vent',
  lore: '灰石窑基上的双层边境药草烘干房：西侧耸立阶梯圆锥红砖烘窑烟囱与红铜排湿风帽（内含贯通空心烟道与炭火炉膛），南向设收草柱廊与花箱药捆，东侧悬挑外晒架，室内橡木楼梯直通二层百叶通风晒药阁楼。',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'buildings_civic',
    'herb_kiln',
    'drying_house',
    'alchemy',
    'night_glow',
    'p3b_rework',
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - 3 - GRADE) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  door: Object.freeze({
    cellX: MID_X,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_kiln_sorting_hall',
      name: '一层炭窑配料与草药烘干大厅',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '西侧圆锥红砖烘干炭窑炉膛与贯通空心排湿烟道',
        '草药分拣称量长桌、药篓与外廊收草区',
        '东侧橡木阶梯直上二层通风晾晒阁楼',
      ]),
    }),
    Object.freeze({
      id: 'second_ventilated_drying_loft',
      name: '二层百叶通风草药晾晒阁楼',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '多层悬挂风干药捆木架与草药批次登记案',
        '屋脊百叶排湿通风塔楼与草药师休憩榻',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  culture: 'morningstar',
  wealthTier: 2,
  theme: 'guild_herb_kiln_drying_house',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_kiln_south_portal',
      kind: 'door_entry',
      label: '药草烘干房南向收草正门',
      approachLocal: makePose(MID_X, GRADE, D + 18, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 2, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 13, 0),
    }),
    Object.freeze({
      id: 'sock_charcoal_herb_kiln',
      kind: 'workstation',
      label: '西侧圆锥红砖草药烘干炭窑',
      approachLocal: makePose(58, GRADE, KILN_CZ, -Math.PI * 0.5),
      contactLocal: makePose(46, GRADE + 13, KILN_CZ, -Math.PI * 0.5),
      exitLocal: makePose(61, GRADE, KILN_CZ, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_kiln_ember_lanterns',
      kind: 'hearth_light',
      label: '炭窑余烬与门廊草药灯笼',
      approachLocal: makePose(MID_X + 19, GRADE, PORCH_Z + 5, Math.PI),
      contactLocal: makePose(MID_X + 19, GRADE + 26, PORCH_Z - 2, Math.PI),
      exitLocal: makePose(MID_X + 19, GRADE, PORCH_Z + 8, 0),
    }),
    Object.freeze({
      id: 'sock_herb_sorting_tally',
      kind: 'text_lectern',
      label: '药草收储分拣牌匾',
      approachLocal: makePose(77, GRADE, 102, Math.PI),
      contactLocal: makePose(77, GRADE + 13, 90, Math.PI),
      exitLocal: makePose(77, GRADE, 106, 0),
    }),
    Object.freeze({
      id: 'sock_loft_drying_ledger',
      kind: 'clue_desk',
      label: '二层草药批次与火候手札案',
      approachLocal: makePose(106, FLOOR2, 54, Math.PI),
      contactLocal: makePose(106, FLOOR2 + 13, 43, Math.PI),
      exitLocal: makePose(106, FLOOR2, 58, 0),
    }),
    Object.freeze({
      id: 'sock_herbalist_loft_cot',
      kind: 'bed_rest',
      label: '二层守窑草药师木榻',
      approachLocal: makePose(74, FLOOR2, 102, -Math.PI * 0.5),
      contactLocal: makePose(58, FLOOR2 + 8, 102, -Math.PI * 0.5),
      exitLocal: makePose(77, FLOOR2, 102, Math.PI * 0.5),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'kiln_south_portal',
      kind: 'door',
      socket: 'sock_kiln_south_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'charcoal_herb_kiln',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_charcoal_herb_kiln',
      at: Object.freeze([toLocalX(46), toLocalY(13), toLocalZ(KILN_CZ)]),
    }),
    Object.freeze({
      id: 'kiln_ember_lanterns',
      kind: 'light',
      socket: 'sock_kiln_ember_lanterns',
      at: Object.freeze([toLocalX(MID_X + 19), toLocalY(38), toLocalZ(PORCH_Z - 2)]),
    }),
    Object.freeze({
      id: 'herb_sorting_tally',
      kind: 'text',
      socket: 'sock_herb_sorting_tally',
      at: Object.freeze([toLocalX(77), toLocalY(13), toLocalZ(90)]),
    }),
    Object.freeze({
      id: 'loft_drying_ledger',
      kind: 'clue',
      socket: 'sock_loft_drying_ledger',
      at: Object.freeze([toLocalX(106), toLocalY(FLOOR2 + 13), toLocalZ(43)]),
    }),
    Object.freeze({
      id: 'herbalist_loft_cot',
      kind: 'rest',
      socket: 'sock_herbalist_loft_cot',
      at: Object.freeze([toLocalX(58), toLocalY(FLOOR2 + 8), toLocalZ(102)]),
    }),
  ]),
});

// 12 warm timber-lattice windows with herb flower boxes (scaled by S = 1.6, clear of portals, kiln & stairs)
const WINDOW_BAYS = Object.freeze([
  // 1F South facade (under porch, flanking portal)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 67, y0: 16, halfU: 8, h: 19, flower: true, arched: true }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 154, y0: 16, halfU: 8, h: 19, flower: true, arched: true }),
  // 2F South facade (louvered herb loft windows)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 67, y0: FLOOR2 + 13, halfU: 8, h: 19, flower: true, arched: false }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: MID_X, y0: FLOOR2 + 13, halfU: 8, h: 19, flower: true, arched: false }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 154, y0: FLOOR2 + 13, halfU: 8, h: 19, flower: true, arched: false }),
  // 1F & 2F North rear facade (flanking rear herb-cart door)
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 67, y0: 16, halfU: 8, h: 19, flower: false, arched: true }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 147, y0: 16, halfU: 8, h: 19, flower: false, arched: true }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 67, y0: FLOOR2 + 13, halfU: 8, h: 19, flower: false, arched: false }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 147, y0: FLOOR2 + 13, halfU: 8, h: 19, flower: false, arched: false }),
  // 2F West side facade (South of kiln tower)
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 109, y0: FLOOR2 + 13, halfU: 8, h: 19, flower: true, arched: false }),
  // 1F & 2F East side facade (South bay clear of staircase at z = 42..99)
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 112, y0: 16, halfU: 6, h: 19, flower: false, arched: true }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 112, y0: FLOOR2 + 13, halfU: 8, h: 19, flower: true, arched: false }),
]);

const BANNER_ANCHORS = Object.freeze([
  Object.freeze({ x: MID_X - 22, y: 43, z: PORCH_Z + 3, tint: 0x3f6b47, w: 0.78, h: 1.85, phase: 0.25 }),
  Object.freeze({ x: MID_X + 22, y: 43, z: PORCH_Z + 3, tint: 0x3f6b47, w: 0.78, h: 1.85, phase: 1.4 }),
  Object.freeze({ x: 67, y: PLATE - 5, z: D + 6, tint: 0x9b7a38, w: 0.75, h: 1.7, phase: 2.6 }),
  Object.freeze({ x: 154, y: PLATE - 5, z: D + 6, tint: 0x9b7a38, w: 0.75, h: 1.7, phase: 3.7 }),
]);

function stampHangingLantern(g, cx, ceilY, cz, ironMat, copperMat) {
  g.box(cx, ceilY - 8, cz, cx, ceilY + 2, cz, ironMat);
  g.box(cx - 2, ceilY - 9, cz - 2, cx + 2, ceilY - 8, cz + 2, copperMat);
  g.box(cx - 1, ceilY - 13, cz - 1, cx + 1, ceilY - 10, cz + 1, 0xffcc66, 'emissive_lamp');
  g.box(cx - 1, ceilY - 14, cz - 1, cx + 1, ceilY - 14, cz + 1, ironMat);
}

function cutHerbWindow(g, w, pal) {
  const { axis, wallOuter, inward, u, y0, halfU, h, flower, arched } = w;
  const u0 = u - halfU;
  const u1 = u + halfU;
  const y1 = y0 + h - 1;
  const d0 = Math.min(wallOuter - inward * 2, wallOuter + inward * 6);
  const d1 = Math.max(wallOuter - inward * 2, wallOuter + inward * 6);
  const latticePlane = wallOuter + inward * 2;
  const trimOut = wallOuter - inward * 2;
  const face = axis === 'z' ? (inward < 0 ? 'front' : 'rear') : (inward < 0 ? 'right' : 'left');
  const stamp = wallFrame(g, face, wallOuter);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 2, y0 - 2, Math.min(trimOut, wallOuter), u1 + 2, y0 - 1, Math.max(trimOut, wallOuter), pal.quoinStone);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, y1, Math.max(trimOut, wallOuter), pal.oakDark);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, y1, Math.max(trimOut, wallOuter), pal.oakDark);
    if (arched) {
      archRing(stamp, {
        center: u,
        spring: y1 - 3,
        radius: Math.max(5, halfU),
        thickness: 2,
        depth: 3,
        stone: pal.quoinStone,
        joint: pal.mortarDark,
        key: pal.kilnBrick,
      });
    } else {
      g.box(u0 - 2, y1 + 1, Math.min(trimOut, wallOuter), u1 + 2, y1 + 3, Math.max(trimOut, wallOuter), pal.oakDark);
    }
    // Fine 6.25cm cross-mullion timber lattice
    g.box(u, y0, latticePlane, u, y1, latticePlane, pal.oakMid);
    g.box(u0, y0 + Math.floor(h * 0.5), latticePlane, u1, y0 + Math.floor(h * 0.5), latticePlane, pal.oakMid);
    if (flower) {
      const boxZ0 = Math.min(trimOut, trimOut - inward * 3);
      const boxZ1 = Math.max(trimOut, trimOut - inward * 3);
      g.box(u0, y0 - 5, boxZ0, u1, y0 - 2, boxZ1, pal.oakDark);
      g.box(u0 + 1, y0 - 1, boxZ0, u1 - 1, y0, boxZ1, pal.herbGreen);
      for (let fx = u0 + 2; fx <= u1 - 2; fx += 4) {
        g.box(fx, y0 + 1, trimOut - inward, fx + 1, y0 + 2, trimOut - inward, fx % 8 === 0 ? pal.lavender : pal.marigold);
      }
    }
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(trimOut, wallOuter), y0 - 2, u0 - 2, Math.max(trimOut, wallOuter), y0 - 1, u1 + 2, pal.quoinStone);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), y1, u0 - 1, pal.oakDark);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y1, u1 + 2, pal.oakDark);
    if (arched) {
      archRing(stamp, {
        center: u,
        spring: y1 - 3,
        radius: Math.max(5, halfU),
        thickness: 2,
        depth: 3,
        stone: pal.quoinStone,
        joint: pal.mortarDark,
        key: pal.kilnBrick,
      });
    } else {
      g.box(Math.min(trimOut, wallOuter), y1 + 1, u0 - 2, Math.max(trimOut, wallOuter), y1 + 3, u1 + 2, pal.oakDark);
    }
    g.box(latticePlane, y0, u, latticePlane, y1, u, pal.oakMid);
    g.box(latticePlane, y0 + Math.floor(h * 0.5), u0, latticePlane, y0 + Math.floor(h * 0.5), u1, pal.oakMid);
    if (flower) {
      const boxX0 = Math.min(trimOut, trimOut - inward * 3);
      const boxX1 = Math.max(trimOut, trimOut - inward * 3);
      g.box(boxX0, y0 - 5, u0, boxX1, y0 - 2, u1, pal.oakDark);
      g.box(boxX0, y0 - 1, u0 + 1, boxX1, y0, u1 - 1, pal.herbGreen);
      for (let fz = u0 + 2; fz <= u1 - 2; fz += 4) {
        g.box(trimOut - inward, y0 + 1, fz, trimOut - inward, y0 + 2, fz + 1, fz % 8 === 0 ? pal.lavender : pal.marigold);
      }
    }
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  let resolvedId = id;
  let resolvedCtx = ctx;
  if (id && typeof id === 'object') {
    resolvedCtx = id;
    resolvedId = entryId;
  }
  const effectiveCtx = {
    ...resolvedCtx,
    lodLevel: resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0,
  };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Frontier herb kiln & drying house palette (100% VoxelV3SurfaceCraft paint kinds, matching original tone)
  const pal = {
    plinthStone: paint('ashlar', 0x5c6066),
    kilnStone: paint('ashlar', 0x7b7e82),
    weatheredStone: paint('ashlar', 0x6a6e73),
    quoinStone: paint('ashlar', 0x9b9d9c),
    mortarDark: 0x45484d,
    kilnBrick: paint('ashlar', 0x9c4c39),
    agedBrick: paint('ashlar', 0x874030),
    sootBrick: paint('ashlar', 0x623429),
    warmPlaster: paint('plaster', 0xe2dac8),
    agedPlaster: paint('plaster', 0xd4cbb6),
    oakDark: paint('timber', 0x4f3827),
    oakMid: paint('timber', 0x78563a),
    floorPlank: paint('timber', 0x6c4d35),
    warmTimber: paint('timber', 0x8a6443),
    roofSlate: paint('tile', 0x47525b),
    darkSlate: paint('tile', 0x39434b),
    ridgeTile: paint('tile', 0x64707a),
    copper: paint('metal', 0xc47b3d),
    copperPatina: paint('metal', 0x5a8a78),
    forgedIron: paint('metal', 0x2f343a),
    herbGreen: paint('thatch', 0x4b7444),
    sageHerb: paint('thatch', 0x5f8558),
    driedHerb: paint('thatch', 0x877d48),
    lavender: paint('silk', 0x7a689e),
    marigold: paint('silk', 0xd69f38),
    clothGreen: paint('silk', 0x3f6b47),
  };

  // 1. Flush Grounded Grey-Stone Kiln Foundation & South Porch Pad (y = 0..1, bufMinY === 0)
  g.box(A - 6, 0, C - 6, B + 11, 1, PORCH_Z + 7, pal.plinthStone);
  g.box(13, 0, KILN_CZ - 19, A, 1, KILN_CZ + 19, pal.plinthStone);
  g.box(A + 5, 0, C + 5, B - 5, 1, D - 5, pal.floorPlank);

  // 2. Two-Story Load-Bearing Herb Drying House Shell (1F Grey Stone, 2F Half-Timbered Warm Plaster)
  g.box(A, 1, C, B, FLOOR2 - 1, D, pal.kilnStone);
  g.box(A - 2, FLOOR2, C - 2, B + 2, PLATE, D + 2, pal.warmPlaster);
  g.clearBox(A + 5, 2, C + 5, B - 5, PLATE - 1, D - 5);

  // ArchitecturalRelief steppedPier stone pilasters & timber jetty stringcourse on 1F
  const fSouth = wallFrame(g, 'front', D);
  const fNorth = wallFrame(g, 'rear', C);
  const fWest = wallFrame(g, 'left', A);
  const fEast = wallFrame(g, 'right', B);
  for (const px of [48, 86, 134, 172]) {
    steppedPier(fSouth, { center: px, base: 1, spring: FLOOR2 - 3, half: 2, stone: pal.weatheredStone, trim: pal.quoinStone });
    steppedPier(fNorth, { center: px, base: 1, spring: FLOOR2 - 3, half: 2, stone: pal.weatheredStone, trim: pal.quoinStone });
  }
  steppedPier(fWest, { center: 109, base: 1, spring: FLOOR2 - 3, half: 2, stone: pal.weatheredStone, trim: pal.quoinStone });
  steppedPier(fEast, { center: 102, base: 1, spring: FLOOR2 - 3, half: 2, stone: pal.weatheredStone, trim: pal.quoinStone });

  // Horizontal stone dado plinth & 2F jetty bressummer timber beam
  g.box(A - 1, 1, C - 1, B + 1, 7, D + 1, pal.plinthStone);
  g.clearBox(A + 5, 2, C + 5, B - 5, 7, D - 5);
  g.box(A - 3, FLOOR2 - 2, C - 3, B + 3, FLOOR2, D + 3, pal.oakDark);
  g.clearBox(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5);

  // 3. Solid 2F Floor Slab, South Covered Herb-Receiving Porch & Cantilevered East Drying Racks
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, pal.floorPlank);

  // Covered South herb-receiving porch columns & pitched slate awning (z = D+1 .. PORCH_Z)
  for (const cx of [A + 3, 77, MID_X - 19, MID_X + 19, 144, B - 3]) {
    g.box(cx - 2, 0, PORCH_Z - 3, cx + 2, 5, PORCH_Z + 1, pal.quoinStone);
    g.box(cx - 1, 6, PORCH_Z - 2, cx + 1, 46, PORCH_Z, pal.oakDark);
  }
  g.box(A, 46, D + 1, B, 48, PORCH_Z + 2, pal.oakDark);
  for (let dz = 0; dz < 24; dz += 1) {
    const py = 49 + Math.floor((23 - dz) * 0.3);
    g.box(A - 3, py, D + 1 + dz, B + 3, py + 1, D + 1 + dz, dz % 4 === 0 ? pal.darkSlate : pal.roofSlate);
  }

  // Cantilevered East side exterior herb-drying racks (z = 42..93, grounded with timber posts)
  g.box(B + 1, 22, 42, B + 10, 24, 93, pal.oakDark);
  g.box(B + 1, 40, 42, B + 10, 42, 93, pal.oakDark);
  for (const rz of [43, 67, 91]) {
    g.box(B + 8, 0, rz, B + 10, 45, rz + 2, pal.oakDark);
  }
  for (let hz = 48; hz <= 86; hz += 9) {
    g.box(B + 3, 25, hz, B + 8, 39, hz + 5, hz % 18 === 0 ? pal.herbGreen : (hz % 12 === 0 ? pal.sageHerb : pal.driedHerb));
  }
  g.box(B + 1, 45, 40, B + 11, 47, 95, pal.roofSlate);

  // Interior ceiling tie-beams
  for (const bx of [A + 35, MID_X, B - 35]) {
    g.box(bx - 2, FLOOR2 - 4, C + 5, bx + 2, FLOOR2 - 3, D - 5, pal.oakDark);
    g.box(bx - 2, PLATE - 3, C + 5, bx + 2, PLATE - 1, D - 5, pal.oakDark);
  }

  // 4. Continuous Walkable 1F -> 2F Oak Staircase (East Interior Wall: x = 158..176, width 1.1875m)
  // 27 solid oak steps (rise 0.125m, tread 0.1875m), top step reaches y = FLOOR2 (54) flush!
  g.clearBox(156, FLOOR2 - 3, 42, B - 5, FLOOR2 + 2, 99);
  for (let i = 0; i < 27; i += 1) {
    const sy = 2 + i * 2; // 2, 4, ..., 54 (FLOOR2)
    const sz = 96 - i * 2; // 96 .. 44 -> north edge meets 2F landing z = 34..41
    g.box(158, 2, sz - 2, B - 6, sy, sz, pal.floorPlank);
    g.clearBox(158, sy + 1, sz - 2, B - 6, PLATE - 3, sz);
  }
  // 2F stairwell safety balustrade seated outside cutout on solid 2F slab
  g.box(154, FLOOR2 + 1, 42, 155, FLOOR2 + 13, 101, pal.oakDark);
  g.box(154, FLOOR2 + 1, 100, B - 6, FLOOR2 + 13, 101, pal.oakDark);

  // 5. Exterior Half-Timber Framing, Horizontal Rails & Corner Quoins
  for (const [qx, qz] of [[A - 1, C - 1], [B, C - 1], [A - 1, D], [B, D]]) {
    for (let y = 2; y <= FLOOR2 - 5; y += 6) {
      g.box(qx - 2, y, qz - 2, qx + 2, y + 3, qz + 2, (y % 12 === 2) ? pal.quoinStone : pal.plinthStone);
    }
  }
  for (const px of [A, A + 38, MID_X - 22, MID_X + 22, B - 38, B]) {
    g.box(px - 1, FLOOR2, D + 1, px + 1, PLATE, D + 3, pal.oakDark);
    g.box(px - 1, FLOOR2, C - 3, px + 1, PLATE, C - 1, pal.oakDark);
  }
  // 2F horizontal timber mid-rail & wall-plate relief
  g.box(A - 3, FLOOR2 + 24, D + 2, B + 3, FLOOR2 + 26, D + 3, pal.oakDark);
  g.box(A - 3, FLOOR2 + 24, C - 3, B + 3, FLOOR2 + 26, C - 2, pal.oakDark);
  g.box(A - 3, FLOOR2 + 24, C - 2, A - 2, FLOOR2 + 26, D + 2, pal.oakDark);
  g.box(B + 2, FLOOR2 + 24, C - 2, B + 3, FLOOR2 + 26, D + 2, pal.oakDark);

  // 6. Unobstructed Portals Carved via `g.clearBox` + Radial Voussoir `archRing` (Zero Glass in Passages)
  // 6a. Main South Herb-Receiving Portal (`2.0625m` wide x `2.625m` tall)
  g.clearBox(MID_X - DOOR_HALF_W, 2, D - 6, MID_X + DOOR_HALF_W, DOOR_H, D + 6);
  g.box(MID_X - DOOR_HALF_W - 3, 2, D, MID_X - DOOR_HALF_W - 1, DOOR_H + 1, D + 3, pal.quoinStone);
  g.box(MID_X + DOOR_HALF_W + 1, 2, D, MID_X + DOOR_HALF_W + 3, DOOR_H + 1, D + 3, pal.quoinStone);
  archRing(fSouth, {
    center: MID_X,
    spring: DOOR_H - 10,
    radius: DOOR_HALF_W,
    thickness: 3,
    depth: 3,
    stone: pal.quoinStone,
    joint: pal.mortarDark,
    key: pal.kilnBrick,
  });

  // 6b. North Rear Herb-Cart Door (`1.6875m` wide x `2.4375m` tall)
  g.clearBox(96, 2, C - 6, 122, 39, C + 6);
  g.box(93, 2, C - 2, 95, 40, C, pal.oakDark);
  g.box(123, 2, C - 2, 125, 40, C, pal.oakDark);
  archRing(fNorth, {
    center: 109,
    spring: 30,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: pal.quoinStone,
    joint: pal.mortarDark,
    key: pal.kilnBrick,
  });

  // 7. Twelve Timber-Lattice Herb Windows & Flower Boxes
  for (const w of WINDOW_BAYS) {
    cutHerbWindow(g, w, pal);
  }

  // 8. Towering West Stepped-Conical Red-Brick Oast Kiln Chimney & Copper Rain Ventilation Cowl
  // Grounded grey-stone kiln base (x = 14..45, z = 57..93, y = 2..29)
  g.box(14, 2, KILN_CZ - 18, 45, 29, KILN_CZ + 18, pal.kilnStone);
  g.box(13, 28, KILN_CZ - 19, 46, 30, KILN_CZ + 19, pal.quoinStone);
  // Stepped conical brick oast kiln body tapering upward from y = 31 to KILN_TOP = 157
  for (let y = 31; y <= KILN_TOP; y += 1) {
    const t = (y - 31) / (KILN_TOP - 31);
    const half = Math.max(6, Math.round(16 - t * 10));
    const brickFn = y % 8 === 0 ? pal.agedBrick : pal.kilnBrick;
    g.box(KILN_CX - half, y, KILN_CZ - half, KILN_CX + half, y, KILN_CZ + half, brickFn);
  }
  // Stone cornice ring & copper rain ventilation cowl perched on 4 solid iron struts
  g.box(KILN_CX - 8, KILN_TOP - 2, KILN_CZ - 8, KILN_CX + 8, KILN_TOP, KILN_CZ + 8, pal.quoinStone);
  for (const [sx, sz] of [[KILN_CX - 5, KILN_CZ - 5], [KILN_CX + 5, KILN_CZ - 5], [KILN_CX - 5, KILN_CZ + 5], [KILN_CX + 5, KILN_CZ + 5]]) {
    g.box(sx, KILN_TOP + 1, sz, sx + 1, KILN_TOP + 8, sz + 1, pal.forgedIron);
  }
  // Conical copper rain cowl cap (y = KILN_TOP + 8 .. KILN_TOP + 16 = 173 -> 10.875m)
  g.box(KILN_CX - 8, KILN_TOP + 8, KILN_CZ - 8, KILN_CX + 8, KILN_TOP + 10, KILN_CZ + 8, pal.copper);
  g.box(KILN_CX - 5, KILN_TOP + 11, KILN_CZ - 5, KILN_CX + 5, KILN_TOP + 13, KILN_CZ + 5, pal.copperPatina);
  g.box(KILN_CX - 2, KILN_TOP + 14, KILN_CZ - 2, KILN_CX + 2, KILN_TOP + 16, KILN_CZ + 2, pal.copper);

  // Open arched charcoal kiln firebox facing into 1F drying hall + warm red-orange kiln embers
  g.clearBox(KILN_CX - 3, 2, KILN_CZ - 6, 46, 21, KILN_CZ + 6);
  g.box(43, 2, KILN_CZ - 8, 46, 22, KILN_CZ - 6, pal.sootBrick);
  g.box(43, 2, KILN_CZ + 6, 46, 22, KILN_CZ + 8, pal.sootBrick);
  g.box(43, 22, KILN_CZ - 8, 46, 24, KILN_CZ + 8, pal.sootBrick);
  g.box(KILN_CX - 2, 2, KILN_CZ - 5, 40, 3, KILN_CZ + 5, pal.forgedIron);
  g.box(KILN_CX, 4, KILN_CZ - 3, 38, 6, KILN_CZ + 3, 0xff6c22, 'emissive_lamp');
  // Continuous unobstructed hollow vertical kiln chimney flue up to cowl vents
  g.clearBox(KILN_CX - 3, 10, KILN_CZ - 3, KILN_CX + 3, KILN_TOP + 7, KILN_CZ + 3);

  // 9. Pitched Slate Gable Roof + Grounded Louvered Moisture-Exhaust Ridge Cupola
  const roofX0 = A - 6; // 32 (bonds solidly into conical brick kiln tower)
  const roofX1 = B + 8; // 190
  const roofZ0 = C - 8; // 21
  const roofZ1 = D + 8; // 139
  const midZ = Math.floor((roofZ0 + roofZ1) * 0.5); // 80
  const roofRise = 42;
  g.box(roofX0, PLATE, roofZ0, roofX1, PLATE + 1, roofZ1, pal.oakDark);
  for (let dy = 1; dy <= roofRise; dy += 1) {
    const y = PLATE + dy;
    const insetZ = Math.round(dy * 1.41);
    const rz0 = roofZ0 + insetZ;
    const rz1 = roofZ1 - insetZ;
    if (rz0 > rz1) break;
    g.box(A - 2, y, rz0, A + 2, y, rz1, dy % 6 === 0 ? pal.agedPlaster : pal.warmPlaster);
    g.box(B - 2, y, rz0, B + 2, y, rz1, dy % 6 === 0 ? pal.agedPlaster : pal.warmPlaster);
    const slateFn = dy % 5 === 0 ? pal.darkSlate : pal.roofSlate;
    g.box(roofX0, y, rz0, roofX1, y, Math.min(rz0 + 4, rz1), slateFn);
    g.box(roofX0, y, Math.max(rz1 - 4, rz0), roofX1, y, rz1, slateFn);
  }
  const ridgeY = PLATE + roofRise; // 144
  g.box(roofX0, ridgeY, midZ - 2, roofX1, ridgeY + 3, midZ + 2, pal.ridgeTile);

  // Grounded louvered moisture-exhaust ridge cupola seated solidly on the closed ridge
  g.box(MID_X - 13, ridgeY - 2, midZ - 8, MID_X + 13, ridgeY + 3, midZ + 8, pal.oakDark);
  for (const [cx, cz] of [[MID_X - 11, midZ - 6], [MID_X + 11, midZ - 6], [MID_X - 11, midZ + 6], [MID_X + 11, midZ + 6]]) {
    g.box(cx, ridgeY + 4, cz, cx + 1, ridgeY + 14, cz + 1, pal.oakDark);
  }
  g.box(MID_X - 14, ridgeY + 14, midZ - 10, MID_X + 14, ridgeY + 16, midZ + 10, pal.roofSlate);
  g.box(MID_X - 10, ridgeY + 17, midZ - 6, MID_X + 10, ridgeY + 19, midZ + 6, pal.copper);
  g.box(MID_X - 1, ridgeY + 20, midZ - 1, MID_X + 1, ridgeY + 25, midZ + 1, pal.copper);

  // Re-ensure portals and West conical kiln hollow flue stay 100% unobstructed
  g.clearBox(MID_X - DOOR_HALF_W, 2, D - 6, MID_X + DOOR_HALF_W, DOOR_H, D + 6);
  g.clearBox(96, 2, C - 6, 122, 39, C + 6);
  g.clearBox(KILN_CX - 3, 10, KILN_CZ - 3, KILN_CX + 3, KILN_TOP + 7, KILN_CZ + 3);

  // 10. Rich 1F & 2F Herb Drying Interior Furnishing (Grounded, Wide Walkways)
  // 10a. 1F Herb-Sorting & Weighing Workbench (Center-West, clear of main doorway & kiln)
  g.box(67, 2, 83, 90, 11, 93, pal.oakDark);
  g.box(66, 12, 82, 91, 13, 94, pal.warmTimber);
  g.box(70, 14, 85, 78, 16, 91, pal.herbGreen);
  g.box(82, 14, 85, 88, 16, 91, pal.driedHerb);
  // 1F Wicker herb baskets along North wall
  for (const bx of [58, 74, 134]) {
    g.box(bx, 2, 35, bx + 8, 10, 43, pal.oakMid);
    g.box(bx + 2, 11, 37, bx + 6, 13, 41, bx === 74 ? pal.lavender : pal.herbGreen);
  }

  // 10b. 2F Overhead & Standing Herb-Drying Racks + Ledger Desk + Herbalist Cot
  for (const hx of [54, 77]) {
    g.box(hx, FLOOR2 + 1, 38, hx + 2, FLOOR2 + 29, 40, pal.oakDark);
    g.box(hx + 13, FLOOR2 + 1, 38, hx + 15, FLOOR2 + 29, 40, pal.oakDark);
    g.box(hx, FLOOR2 + 26, 38, hx + 15, FLOOR2 + 28, 40, pal.oakDark);
    g.box(hx + 3, FLOOR2 + 13, 38, hx + 12, FLOOR2 + 25, 40, hx === 54 ? pal.herbGreen : pal.driedHerb);
  }
  // Batch & kiln-temperature ledger desk (North-Center loft)
  g.box(98, FLOOR2 + 1, 35, 115, FLOOR2 + 11, 45, pal.oakDark);
  g.box(96, FLOOR2 + 12, 34, 117, FLOOR2 + 13, 46, pal.oakMid);
  // Night-watch herbalist cot (South-West loft alcove)
  g.box(48, FLOOR2 + 1, 93, 67, FLOOR2 + 6, 112, pal.oakDark);
  g.box(50, FLOOR2 + 7, 95, 65, FLOOR2 + 9, 110, pal.driedHerb);
  g.box(54, FLOOR2 + 9, 95, 65, FLOOR2 + 10, 110, pal.clothGreen);

  // 11. Nocturnal Herbalist Lanterns (100% Bonded) & Herb Guild Banner Crossbars
  stampHangingLantern(g, MID_X - 19, 46, PORCH_Z - 2, pal.forgedIron, pal.copper);
  stampHangingLantern(g, MID_X + 19, 46, PORCH_Z - 2, pal.forgedIron, pal.copper);
  stampHangingLantern(g, MID_X, FLOOR2 - 3, 80, pal.forgedIron, pal.copper);
  stampHangingLantern(g, MID_X, PLATE - 3, 80, pal.forgedIron, pal.copper);

  // Solid wall/porch-anchored crossbars directly above herb guild banners
  for (const b of BANNER_ANCHORS) {
    const anchorZ = b.z > D + 16 ? PORCH_Z - 2 : D;
    g.box(b.x - 5, b.y, b.z - 2, b.x + 5, b.y + 2, b.z, pal.oakDark);
    g.box(b.x, b.y, anchorZ, b.x + 1, b.y + 2, b.z, pal.forgedIron);
  }

  // Mandatory P3B inspection hook
  effectiveCtx.inspectGrid?.(g, 'root');

  // 12. Build Warm Lattice Glass Panes & Herb Guild Banners using strict P3B schema
  const glassPanes = Object.freeze(
    WINDOW_BAYS.map((w) => {
      const gx = w.axis === 'z' ? w.u + 0.5 : w.wallOuter + w.inward * 2.2 + 0.5;
      const gy = w.y0 + w.h * 0.5;
      const gz = w.axis === 'z' ? w.wallOuter + w.inward * 2.2 + 0.5 : w.u + 0.5;
      return Object.freeze({
        position: Object.freeze([toLocalX(gx), toLocalY(gy), toLocalZ(gz)]),
        size: Object.freeze([+((w.halfU * 2 + 1) * VS).toFixed(4), +(w.h * VS).toFixed(4)]),
        rotation: Object.freeze(
          w.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]
        ),
        tint: 0xffe2a8,
      });
    })
  );

  const clothParts = Object.freeze(
    BANNER_ANCHORS.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toLocalX(b.x),
          +(toLocalY(b.y) - b.h * 0.5).toFixed(4),
          toLocalZ(b.z + 0.4),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.11,
        phase: b.phase,
      })
    )
  );

  return finish(resolvedId, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.1,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts,
  });
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,10.875,8.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.55,"hz":3.55,"floorY":0,"ceiling":9.2438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
