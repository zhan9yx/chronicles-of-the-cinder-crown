/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_herb_kiln_drying_house.js
 * Phase 3 (Wave P3B24 Seat 3) Standalone Civic Guild Hall Module:
 * `c6_guild_herb_kiln_drying_house` - 药草窑烘干房
 * (Guild Herb Kiln & Drying House).
 *
 * Phase 3 P3B24 Engineering & Herb Kiln Drying House Guarantees:
 *  1. Resolves `levels_disconnected`: connects 1F Charcoal-Kiln & Herb-Sorting Hall
 *     (`0.0m`) to 2F Ventilated Herb-Drying Loft (`3.40m`) via a continuous 17-step
 *     solid oak interior staircase (`1.20m` wide, rise `0.20m`, tread `0.30m`) with
 *     unobstructed stairwell headroom (`>= 2.80m`) and slab-seated 2F balustrades
 *     (`detached_cells = 0`), plus wide clear portals carved via `g.clearBox` (South
 *     Herb-Receiving Portal `2.10m x 2.60m`, North Rear Herb-Cart Door `1.70m x 2.40m`,
 *     zero glass in passages).
 *  2. Heritage Herb Kiln Drying House Silhouette: flush-grounded grey-stone kiln base
 *     (`bufMinY === 0`, `groundOffsetY === 0`), towering West stepped-conical red-brick
 *     oast kiln chimney with copper rain ventilation cowl and continuous hollow vertical
 *     flue, arched charcoal kiln firebox, half-timbered warm plaster 2F drying loft,
 *     covered South herb-receiving porch with hanging herb bundles & flower boxes,
 *     cantilevered East side herb-drying racks, and pitched roof with a grounded louvered
 *     moisture-exhaust ridge cupola.
 *  3. Nocturnal Charcoal-Kiln & Herbalist Glow: warm red-orange charcoal kiln firebox
 *     embers (`0xff6c22`), warm amber hanging porch/hall herbalist lanterns (`0xffcc66`,
 *     all `emissive_lamp`), 12 warm timber-lattice `glassPanes`, 4 anchored herb-guild
 *     banners (`clothParts`, `pin: 'top'`), and static top-level exports (`entryId`,
 *     `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`,
 *     `atomicSpec`, `build`) passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_herb_kiln_drying_house';

const VS = 0.10; // 100mm grey kiln stone, oast brick, half-timber plaster & dried herb grain
const GRID_W = 132; // 13.20m width (includes projecting West conical brick kiln tower)
const GRID_H = 116; // 11.60m height (includes towering conical kiln chimney & copper cowl)
const GRID_D = 106; // 10.60m depth (includes South covered herb-receiving porch)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Ventilated Herb-Drying Loft slab top = 3.40m (1F clear = 3.20m)
const PLATE = 64; // Gable roof eave plate = 6.40m (2F clear = 2.90m)

// Main 2-story herb kiln drying house footprint
const A = 24; // West wall (projecting conical brick kiln tower x = 10..28, z = 36..58)
const B = 114; // East wall (cantilevered herb racks & interior East oak staircase)
const C = 18; // North rear wall (with rear herb-cart door)
const D = 82; // South front wall (covered herb-receiving porch z = 82..96)
const PORCH_Z = 96;
const MID_X = Math.floor((A + B) / 2); // 69

// Main South Herb-Receiving Portal (`2.10m` wide x `2.60m` tall)
const DOOR_HALF_W = 10;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 21 cells = 2.10m
const DOOR_H = 26; // 26 cells = 2.60m

// Projecting West conical brick herb-drying kiln & copper ventilation cowl
const KILN_CX = 19;
const KILN_CZ = 47;
const KILN_TOP = 98;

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
  lore: '灰石窑基上的双层边境药草烘干房：西侧耸立阶梯圆锥红砖烘窑烟囱与红铜排湿风帽（内含贯通空心烟道与炭火炉膛），南向设收草柱廊与花箱药捆，东侧悬挑外晒架，室内十七级橡木楼梯直通二层百叶通风晒药阁楼。',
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
    +((FLOOR2 - 2 - GRADE) * VS).toFixed(4),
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
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '西侧圆锥红砖烘干炭窑炉膛与贯通空心排湿烟道',
        '草药分拣称量长桌、药篓与外廊收草区',
        '东侧十七级橡木阶梯直上二层通风晾晒阁楼',
      ]),
    }),
    Object.freeze({
      id: 'second_ventilated_drying_loft',
      name: '二层百叶通风草药晾晒阁楼',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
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
      approachLocal: makePose(MID_X, GRADE, D + 11, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 8, 0),
    }),
    Object.freeze({
      id: 'sock_charcoal_herb_kiln',
      kind: 'workstation',
      label: '西侧圆锥红砖草药烘干炭窑',
      approachLocal: makePose(36, GRADE, KILN_CZ, -Math.PI * 0.5),
      contactLocal: makePose(29, GRADE + 8, KILN_CZ, -Math.PI * 0.5),
      exitLocal: makePose(38, GRADE, KILN_CZ, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_kiln_ember_lanterns',
      kind: 'hearth_light',
      label: '炭窑余烬与门廊草药灯笼',
      approachLocal: makePose(MID_X + 12, GRADE, PORCH_Z + 3, Math.PI),
      contactLocal: makePose(MID_X + 12, GRADE + 16, PORCH_Z - 1, Math.PI),
      exitLocal: makePose(MID_X + 12, GRADE, PORCH_Z + 5, 0),
    }),
    Object.freeze({
      id: 'sock_herb_sorting_tally',
      kind: 'text_lectern',
      label: '药草收储分拣牌匾',
      approachLocal: makePose(48, GRADE, 64, Math.PI),
      contactLocal: makePose(48, GRADE + 8, 56, Math.PI),
      exitLocal: makePose(48, GRADE, 66, 0),
    }),
    Object.freeze({
      id: 'sock_loft_drying_ledger',
      kind: 'clue_desk',
      label: '二层草药批次与火候手札案',
      approachLocal: makePose(66, FLOOR2, 34, Math.PI),
      contactLocal: makePose(66, FLOOR2 + 8, 27, Math.PI),
      exitLocal: makePose(66, FLOOR2, 36, 0),
    }),
    Object.freeze({
      id: 'sock_herbalist_loft_cot',
      kind: 'bed_rest',
      label: '二层守窑草药师木榻',
      approachLocal: makePose(46, FLOOR2, 64, -Math.PI * 0.5),
      contactLocal: makePose(36, FLOOR2 + 5, 64, -Math.PI * 0.5),
      exitLocal: makePose(48, FLOOR2, 64, Math.PI * 0.5),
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
      at: Object.freeze([toLocalX(29), toLocalY(8), toLocalZ(KILN_CZ)]),
    }),
    Object.freeze({
      id: 'kiln_ember_lanterns',
      kind: 'light',
      socket: 'sock_kiln_ember_lanterns',
      at: Object.freeze([toLocalX(MID_X + 12), toLocalY(24), toLocalZ(PORCH_Z - 1)]),
    }),
    Object.freeze({
      id: 'herb_sorting_tally',
      kind: 'text',
      socket: 'sock_herb_sorting_tally',
      at: Object.freeze([toLocalX(48), toLocalY(8), toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'loft_drying_ledger',
      kind: 'clue',
      socket: 'sock_loft_drying_ledger',
      at: Object.freeze([toLocalX(66), toLocalY(FLOOR2 + 8), toLocalZ(27)]),
    }),
    Object.freeze({
      id: 'herbalist_loft_cot',
      kind: 'rest',
      socket: 'sock_herbalist_loft_cot',
      at: Object.freeze([toLocalX(36), toLocalY(FLOOR2 + 5), toLocalZ(64)]),
    }),
  ]),
});

// 12 warm timber-lattice windows with herb flower boxes (clear of portals, kiln & stairs)
const WINDOW_BAYS = Object.freeze([
  // 1F South facade (under porch, flanking portal)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 42, y0: 10, halfU: 5, h: 12, flower: true }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 96, y0: 10, halfU: 5, h: 12, flower: true }),
  // 2F South facade (louvered herb loft windows)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 42, y0: FLOOR2 + 8, halfU: 5, h: 12, flower: true }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: MID_X, y0: FLOOR2 + 8, halfU: 5, h: 12, flower: true }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 96, y0: FLOOR2 + 8, halfU: 5, h: 12, flower: true }),
  // 1F & 2F North rear facade (flanking rear herb-cart door)
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 42, y0: 10, halfU: 5, h: 12, flower: false }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 92, y0: 10, halfU: 5, h: 12, flower: false }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 42, y0: FLOOR2 + 8, halfU: 5, h: 12, flower: false }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 92, y0: FLOOR2 + 8, halfU: 5, h: 12, flower: false }),
  // 2F West side facade (South of kiln tower)
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 68, y0: FLOOR2 + 8, halfU: 5, h: 12, flower: true }),
  // 1F & 2F East side facade (South bay clear of staircase at z = 26..62)
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 70, y0: 10, halfU: 4, h: 12, flower: false }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 70, y0: FLOOR2 + 8, halfU: 5, h: 12, flower: true }),
]);

const BANNER_ANCHORS = Object.freeze([
  Object.freeze({ x: MID_X - 14, y: 27, z: PORCH_Z + 2, tint: 0x3f6b47, w: 0.78, h: 1.85, phase: 0.25 }),
  Object.freeze({ x: MID_X + 14, y: 27, z: PORCH_Z + 2, tint: 0x3f6b47, w: 0.78, h: 1.85, phase: 1.4 }),
  Object.freeze({ x: 42, y: PLATE - 3, z: D + 4, tint: 0x9b7a38, w: 0.75, h: 1.7, phase: 2.6 }),
  Object.freeze({ x: 96, y: PLATE - 3, z: D + 4, tint: 0x9b7a38, w: 0.75, h: 1.7, phase: 3.7 }),
]);

function stampHangingLantern(g, cx, ceilY, cz, ironMat, copperMat) {
  g.box(cx, ceilY - 5, cz, cx, ceilY + 1, cz, ironMat);
  g.box(cx - 1, ceilY - 6, cz - 1, cx + 1, ceilY - 5, cz + 1, copperMat);
  g.box(cx - 1, ceilY - 8, cz - 1, cx + 1, ceilY - 7, cz + 1, 0xffcc66, 'emissive_lamp');
  g.box(cx, ceilY - 9, cz, cx, ceilY - 9, cz, ironMat);
}

function cutHerbWindow(g, w, pal) {
  const { axis, wallOuter, inward, u, y0, halfU, h, flower } = w;
  const u0 = u - halfU;
  const u1 = u + halfU;
  const y1 = y0 + h - 1;
  const d0 = Math.min(wallOuter - inward, wallOuter + inward * 4);
  const d1 = Math.max(wallOuter - inward, wallOuter + inward * 4);
  const latticePlane = wallOuter + inward;
  const trimOut = wallOuter - inward;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 1, y0 - 1, Math.min(trimOut, wallOuter), u1 + 1, y0 - 1, Math.max(trimOut, wallOuter), pal.quoinStone);
    g.box(u0 - 1, y1 + 1, Math.min(trimOut, wallOuter), u1 + 1, y1 + 2, Math.max(trimOut, wallOuter), pal.oakDark);
    g.box(u0 - 1, y0, Math.min(trimOut, wallOuter), u0 - 1, y1, Math.max(trimOut, wallOuter), pal.oakDark);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 1, y1, Math.max(trimOut, wallOuter), pal.oakDark);
    g.box(u, y0, latticePlane, u, y1, latticePlane, pal.oakMid);
    g.box(u0, y0 + Math.floor(h * 0.5), latticePlane, u1, y0 + Math.floor(h * 0.5), latticePlane, pal.oakMid);
    if (flower) {
      const boxZ0 = Math.min(trimOut, trimOut - inward * 2);
      const boxZ1 = Math.max(trimOut, trimOut - inward * 2);
      g.box(u0, y0 - 3, boxZ0, u1, y0 - 1, boxZ1, pal.oakDark);
      g.box(u0 + 1, y0, boxZ0, u1 - 1, y0, boxZ1, pal.herbGreen);
      for (let fx = u0 + 1; fx <= u1 - 1; fx += 3) {
        g.box(fx, y0 + 1, trimOut - inward, fx, y0 + 1, trimOut - inward, fx % 2 === 0 ? pal.lavender : pal.marigold);
      }
    }
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(trimOut, wallOuter), y0 - 1, u0 - 1, Math.max(trimOut, wallOuter), y0 - 1, u1 + 1, pal.quoinStone);
    g.box(Math.min(trimOut, wallOuter), y1 + 1, u0 - 1, Math.max(trimOut, wallOuter), y1 + 2, u1 + 1, pal.oakDark);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 1, Math.max(trimOut, wallOuter), y1, u0 - 1, pal.oakDark);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y1, u1 + 1, pal.oakDark);
    g.box(latticePlane, y0, u, latticePlane, y1, u, pal.oakMid);
    g.box(latticePlane, y0 + Math.floor(h * 0.5), u0, latticePlane, y0 + Math.floor(h * 0.5), u1, pal.oakMid);
    if (flower) {
      const boxX0 = Math.min(trimOut, trimOut - inward * 2);
      const boxX1 = Math.max(trimOut, trimOut - inward * 2);
      g.box(boxX0, y0 - 3, u0, boxX1, y0 - 1, u1, pal.oakDark);
      g.box(boxX0, y0, u0 + 1, boxX1, y0, u1 - 1, pal.herbGreen);
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Frontier herb kiln & drying house palette (valid VoxelV3SurfaceCraft paint kinds)
  const pal = {
    plinthStone: paint('ashlar', 0x5c6066),
    kilnStone: paint('ashlar', 0x7b7e82),
    quoinStone: paint('ashlar', 0x9b9d9c),
    kilnBrick: paint('ashlar', 0x9c4c39),
    sootBrick: paint('ashlar', 0x623429),
    warmPlaster: paint('plaster', 0xe2dac8),
    oakDark: paint('timber', 0x4f3827),
    oakMid: paint('timber', 0x78563a),
    floorPlank: paint('timber', 0x6c4d35),
    roofSlate: paint('tile', 0x47525b),
    ridgeTile: paint('tile', 0x64707a),
    copper: paint('metal', 0xc47b3d),
    forgedIron: paint('metal', 0x2f343a),
    herbGreen: paint('thatch', 0x4b7444),
    driedHerb: paint('thatch', 0x877d48),
    lavender: paint('silk', 0x7a689e),
    marigold: paint('silk', 0xd69f38),
    clothGreen: paint('silk', 0x3f6b47),
  };

  // 1. Flush Grounded Grey-Stone Kiln Foundation & South Porch Pad (y = 0, bufMinY === 0)
  g.box(A - 4, 0, C - 4, B + 7, 0, PORCH_Z + 4, pal.plinthStone);
  g.box(8, 0, KILN_CZ - 12, A, 0, KILN_CZ + 12, pal.plinthStone);
  g.box(A + 3, 0, C + 3, B - 3, 0, D - 3, pal.floorPlank);

  // 2. Two-Story Load-Bearing Herb Drying House Shell (1F Grey Stone, 2F Half-Timbered Warm Plaster)
  g.box(A, 1, C, B, FLOOR2 - 1, D, pal.kilnStone);
  g.box(A - 1, FLOOR2, C - 1, B + 1, PLATE, D + 1, pal.warmPlaster);
  g.clearBox(A + 3, 1, C + 3, B - 3, PLATE - 1, D - 3);

  // 3. Solid 2F Floor Slab, South Covered Herb-Receiving Porch & Cantilevered East Drying Racks
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, D - 3, pal.floorPlank);
  // Covered South herb-receiving porch columns & pitched slate awning (z = D+1 .. PORCH_Z)
  for (const cx of [A + 2, 48, MID_X - 12, MID_X + 12, 90, B - 2]) {
    g.box(cx - 1, 0, PORCH_Z - 2, cx + 1, 3, PORCH_Z, pal.quoinStone);
    g.box(cx - 1, 4, PORCH_Z - 2, cx + 1, 29, PORCH_Z, pal.oakDark);
  }
  g.box(A, 29, D + 1, B, 30, PORCH_Z + 1, pal.oakDark);
  for (let dz = 0; dz < 15; dz += 1) {
    const py = 31 + Math.floor((14 - dz) * 0.3);
    g.box(A - 2, py, D + 1 + dz, B + 2, py + 1, D + 1 + dz, pal.roofSlate);
  }

  // Cantilevered East side exterior herb-drying racks (z = 26..58, grounded with timber brackets)
  g.box(B + 1, 14, 26, B + 6, 15, 58, pal.oakDark);
  g.box(B + 1, 25, 26, B + 6, 26, 58, pal.oakDark);
  for (const rz of [27, 42, 57]) {
    g.box(B + 5, 0, rz, B + 6, 28, rz + 1, pal.oakDark); // Grounded outer rack posts!
  }
  // Hanging dried herb bundles on East exterior racks
  for (let hz = 30; hz <= 54; hz += 6) {
    g.box(B + 2, 16, hz, B + 5, 24, hz + 3, hz % 12 === 0 ? pal.herbGreen : pal.driedHerb);
  }
  // Small sloped slate rain hood over East drying racks
  g.box(B + 1, 28, 25, B + 7, 29, 59, pal.roofSlate);

  // Interior ceiling tie-beams
  for (const bx of [A + 22, MID_X, B - 22]) {
    g.box(bx - 1, FLOOR2 - 2, C + 3, bx + 1, FLOOR2 - 2, D - 3, pal.oakDark);
    g.box(bx - 1, PLATE - 2, C + 3, bx + 1, PLATE - 1, D - 3, pal.oakDark);
  }

  // 4. Continuous Walkable 1F -> 2F Oak Staircase (East Interior Wall: x = 99..110, width 1.20m)
  // 17 solid oak steps (rise 0.20m, tread 0.30m), top step i=16 reaches y = FLOOR2 (34) flush!
  g.clearBox(98, FLOOR2 - 2, 26, B - 3, FLOOR2 + 1, 62);
  for (let i = 0; i < 17; i += 1) {
    const sy = 2 + i * 2; // 2, 4, ..., 34 (FLOOR2)
    const sz = 60 - i * 2; // 60, 58, ..., 28 -> north edge sz-2 = 26 meets 2F landing z=21..25!
    g.box(99, 1, sz - 2, B - 4, sy, sz, pal.floorPlank);
    // Generous headroom >= 2.80m above every step
    g.clearBox(99, sy + 1, sz - 2, B - 4, PLATE - 2, sz);
  }
  // 2F stairwell safety balustrade seated 1 cell OUTSIDE cutout on solid 2F slab (detached_cells = 0!)
  g.box(97, FLOOR2 + 1, 26, 97, FLOOR2 + 8, 63, pal.oakDark);
  g.box(97, FLOOR2 + 1, 63, B - 4, FLOOR2 + 8, 63, pal.oakDark);

  // 5. Exterior Half-Timber Framing & Corner Quoins
  for (const [qx, qz] of [[A - 1, C - 1], [B, C - 1], [A - 1, D], [B, D]]) {
    for (let y = 1; y <= FLOOR2 - 3; y += 4) {
      g.box(qx - 1, y, qz - 1, qx + 1, y + 2, qz + 1, (y >> 2) & 1 ? pal.quoinStone : pal.plinthStone);
    }
  }
  for (const px of [A, A + 24, MID_X - 14, MID_X + 14, B - 24, B]) {
    g.box(px, FLOOR2, D + 1, px + 1, PLATE, D + 2, pal.oakDark);
    g.box(px, FLOOR2, C - 2, px + 1, PLATE, C - 1, pal.oakDark);
  }

  // 6. Unobstructed Portals Carved via `g.clearBox` (Zero Glass in Passages)
  // 6a. Main South Herb-Receiving Portal (`2.10m` wide x `2.60m` tall)
  g.clearBox(MID_X - DOOR_HALF_W, 1, D - 4, MID_X + DOOR_HALF_W, DOOR_H, D + 4);
  g.box(MID_X - DOOR_HALF_W - 2, 1, D, MID_X - DOOR_HALF_W - 1, DOOR_H + 1, D + 2, pal.quoinStone);
  g.box(MID_X + DOOR_HALF_W + 1, 1, D, MID_X + DOOR_HALF_W + 2, DOOR_H + 1, D + 2, pal.quoinStone);
  g.box(MID_X - DOOR_HALF_W - 3, DOOR_H + 1, D, MID_X + DOOR_HALF_W + 3, DOOR_H + 3, D + 2, pal.oakDark);

  // 6b. North Rear Herb-Cart Door (`1.70m` wide x `2.40m` tall)
  g.clearBox(60, 1, C - 4, 76, 24, C + 4);
  g.box(58, 1, C - 1, 59, 25, C, pal.oakDark);
  g.box(77, 1, C - 1, 78, 25, C, pal.oakDark);
  g.box(57, 25, C - 2, 79, 27, C, pal.oakDark);

  // 7. Twelve Timber-Lattice Herb Windows & Flower Boxes
  for (const w of WINDOW_BAYS) {
    cutHerbWindow(g, w, pal);
  }

  // 8. Towering West Stepped-Conical Red-Brick Oast Kiln Chimney & Copper Rain Ventilation Cowl
  // Grounded grey-stone kiln base (x = 9..28, z = 36..58, y = 1..18)
  g.box(9, 1, KILN_CZ - 11, 28, 18, KILN_CZ + 11, pal.kilnStone);
  // Stepped conical brick oast kiln body tapering upward from y = 19 to KILN_TOP = 98 (100% 6-connected!)
  for (let y = 19; y <= KILN_TOP; y += 1) {
    const t = (y - 19) / (KILN_TOP - 19);
    const half = Math.max(4, Math.round(10 - t * 6));
    g.box(KILN_CX - half, y, KILN_CZ - half, KILN_CX + half, y, KILN_CZ + half, pal.kilnBrick);
  }
  // Stone cornice ring & copper rain ventilation cowl perched on 4 solid iron struts
  g.box(KILN_CX - 5, KILN_TOP - 1, KILN_CZ - 5, KILN_CX + 5, KILN_TOP, KILN_CZ + 5, pal.quoinStone);
  for (const [sx, sz] of [[KILN_CX - 3, KILN_CZ - 3], [KILN_CX + 3, KILN_CZ - 3], [KILN_CX - 3, KILN_CZ + 3], [KILN_CX + 3, KILN_CZ + 3]]) {
    g.box(sx, KILN_TOP + 1, sz, sx, KILN_TOP + 5, sz, pal.forgedIron);
  }
  // Conical copper rain cowl cap (y = KILN_TOP + 5 .. KILN_TOP + 10)
  g.box(KILN_CX - 5, KILN_TOP + 5, KILN_CZ - 5, KILN_CX + 5, KILN_TOP + 6, KILN_CZ + 5, pal.copper);
  g.box(KILN_CX - 3, KILN_TOP + 7, KILN_CZ - 3, KILN_CX + 3, KILN_TOP + 8, KILN_CZ + 3, pal.copper);
  g.box(KILN_CX - 1, KILN_TOP + 9, KILN_CZ - 1, KILN_CX + 1, KILN_TOP + 10, KILN_CZ + 1, pal.copper);

  // Open arched charcoal kiln firebox facing into 1F drying hall + warm red-orange kiln embers
  g.clearBox(KILN_CX - 2, 1, KILN_CZ - 4, 29, 13, KILN_CZ + 4);
  g.box(27, 1, KILN_CZ - 5, 29, 14, KILN_CZ - 4, pal.sootBrick);
  g.box(27, 1, KILN_CZ + 4, 29, 14, KILN_CZ + 5, pal.sootBrick);
  g.box(27, 14, KILN_CZ - 5, 29, 15, KILN_CZ + 5, pal.sootBrick);
  g.box(KILN_CX - 1, 1, KILN_CZ - 3, 25, 1, KILN_CZ + 3, pal.forgedIron);
  g.box(KILN_CX, 2, KILN_CZ - 2, 24, 3, KILN_CZ + 2, 0xff6c22, 'emissive_lamp');
  // Continuous unobstructed hollow vertical kiln chimney flue up to cowl vents
  g.clearBox(KILN_CX - 2, 6, KILN_CZ - 2, KILN_CX + 2, KILN_TOP + 4, KILN_CZ + 2);

  // 9. Pitched Slate Gable Roof + Grounded Louvered Moisture-Exhaust Ridge Cupola (100% 6-Connected!)
  const roofX0 = A - 4; // 20 (bonds solidly into conical brick kiln tower)
  const roofX1 = B + 5; // 119
  const roofZ0 = C - 5; // 13
  const roofZ1 = D + 5; // 87
  const midZ = Math.floor((roofZ0 + roofZ1) * 0.5); // 50
  const roofRise = 26;
  g.box(roofX0, PLATE, roofZ0, roofX1, PLATE, roofZ1, pal.oakDark);
  for (let dy = 1; dy <= roofRise; dy += 1) {
    const y = PLATE + dy;
    const insetZ = Math.round(dy * 1.43);
    const rz0 = roofZ0 + insetZ;
    const rz1 = roofZ1 - insetZ;
    if (rz0 > rz1) break;
    g.box(A - 1, y, rz0, A + 1, y, rz1, pal.warmPlaster);
    g.box(B - 1, y, rz0, B + 1, y, rz1, pal.warmPlaster);
    g.box(roofX0, y, rz0, roofX1, y, Math.min(rz0 + 3, rz1), pal.roofSlate);
    g.box(roofX0, y, Math.max(rz1 - 3, rz0), roofX1, y, rz1, pal.roofSlate);
  }
  const ridgeY = PLATE + roofRise;
  g.box(roofX0, ridgeY, midZ - 1, roofX1, ridgeY + 2, midZ + 1, pal.ridgeTile);

  // Grounded louvered moisture-exhaust ridge cupola seated solidly on the closed ridge
  g.box(MID_X - 8, ridgeY - 1, midZ - 5, MID_X + 8, ridgeY + 2, midZ + 5, pal.oakDark);
  for (const [cx, cz] of [[MID_X - 7, midZ - 4], [MID_X + 7, midZ - 4], [MID_X - 7, midZ + 4], [MID_X + 7, midZ + 4]]) {
    g.box(cx, ridgeY + 3, cz, cx, ridgeY + 9, cz, pal.oakDark);
  }
  g.box(MID_X - 9, ridgeY + 9, midZ - 6, MID_X + 9, ridgeY + 10, midZ + 6, pal.roofSlate);
  g.box(MID_X - 6, ridgeY + 11, midZ - 4, MID_X + 6, ridgeY + 12, midZ + 4, pal.copper);
  g.box(MID_X, ridgeY + 13, midZ, MID_X, ridgeY + 16, midZ, pal.copper);

  // Re-ensure West conical kiln hollow flue stays 100% unobstructed through roof edge
  g.clearBox(KILN_CX - 2, 6, KILN_CZ - 2, KILN_CX + 2, KILN_TOP + 4, KILN_CZ + 2);

  // 10. Rich 1F & 2F Herb Drying Interior Furnishing (Grounded, Wide Walkways)
  // 10a. 1F Herb-Sorting & Weighing Workbench (Center-West, clear of main doorway & kiln)
  g.box(42, 1, 52, 56, 7, 58, pal.oakDark);
  g.box(41, 8, 51, 57, 8, 59, pal.oakMid);
  g.box(44, 9, 53, 49, 10, 57, pal.herbGreen);
  g.box(51, 9, 53, 55, 10, 57, pal.driedHerb);
  // 1F Wicker herb baskets along North wall
  for (const bx of [36, 46, 84]) {
    g.box(bx, 1, 22, bx + 5, 6, 27, pal.oakMid);
    g.box(bx + 1, 7, 23, bx + 4, 8, 26, bx === 46 ? pal.lavender : pal.herbGreen);
  }

  // 10b. 2F Overhead & Standing Herb-Drying Racks + Ledger Desk + Herbalist Cot
  for (const hx of [34, 48]) {
    g.box(hx, FLOOR2 + 1, 24, hx + 1, FLOOR2 + 18, 25, pal.oakDark);
    g.box(hx + 8, FLOOR2 + 1, 24, hx + 9, FLOOR2 + 18, 25, pal.oakDark);
    g.box(hx, FLOOR2 + 16, 24, hx + 9, FLOOR2 + 17, 25, pal.oakDark);
    g.box(hx + 2, FLOOR2 + 8, 24, hx + 7, FLOOR2 + 16, 25, hx === 34 ? pal.herbGreen : pal.driedHerb);
  }
  // Batch & kiln-temperature ledger desk (North-Center loft)
  g.box(61, FLOOR2 + 1, 22, 72, FLOOR2 + 7, 28, pal.oakDark);
  g.box(60, FLOOR2 + 8, 21, 73, FLOOR2 + 8, 29, pal.oakMid);
  // Night-watch herbalist cot (South-West loft alcove)
  g.box(30, FLOOR2 + 1, 58, 42, FLOOR2 + 4, 70, pal.oakDark);
  g.box(31, FLOOR2 + 5, 59, 41, FLOOR2 + 6, 69, pal.driedHerb);
  g.box(34, FLOOR2 + 6, 59, 41, FLOOR2 + 6, 69, pal.clothGreen);

  // 11. Nocturnal Herbalist Lanterns (100% Bonded) & Herb Guild Banner Crossbars
  stampHangingLantern(g, MID_X - 12, 29, PORCH_Z - 1, pal.forgedIron, pal.copper);
  stampHangingLantern(g, MID_X + 12, 29, PORCH_Z - 1, pal.forgedIron, pal.copper);
  stampHangingLantern(g, MID_X, FLOOR2 - 2, 50, pal.forgedIron, pal.copper);
  stampHangingLantern(g, MID_X, PLATE - 2, 50, pal.forgedIron, pal.copper);

  // Solid wall/porch-anchored crossbars directly above herb guild banners
  for (const b of BANNER_ANCHORS) {
    const anchorZ = b.z > D + 10 ? PORCH_Z - 1 : D;
    g.box(b.x - 3, b.y, b.z - 1, b.x + 3, b.y + 1, b.z, pal.oakDark);
    g.box(b.x, b.y, anchorZ, b.x, b.y + 1, b.z, pal.forgedIron);
  }

  // Mandatory P3B inspection hook
  ctx.inspectGrid?.(g, 'root');

  // 12. Build Warm Lattice Glass Panes & Herb Guild Banners using strict P3B schema
  const glassPanes = Object.freeze(
    WINDOW_BAYS.map((w) => {
      const gx = w.axis === 'z' ? w.u + 0.5 : w.wallOuter + w.inward * 1.5 + 0.5;
      const gy = w.y0 + w.h * 0.5;
      const gz = w.axis === 'z' ? w.wallOuter + w.inward * 1.5 + 0.5 : w.u + 0.5;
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
          toLocalZ(b.z + 0.25),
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

  return finish(id, g, effectiveCtx, {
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
