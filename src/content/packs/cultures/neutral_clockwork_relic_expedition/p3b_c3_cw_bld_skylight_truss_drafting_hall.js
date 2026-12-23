/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/p3b_c3_cw_bld_skylight_truss_drafting_hall.js
 * Unified Variant B Upgrade:
 * `c3_cw_bld_skylight_truss_drafting_hall` - 天窗桁架工程绘图厅
 * (Skylight Truss Engineering Drafting Hall) at 0.0625m (1/16m) pitch.
 *
 * Preserved Clockwork Architecture & Variant B Sculptural Upgrades:
 *  1. True unobstructed hollowed South main portal (`2.25m x 2.75m`) and North
 *     courtyard secondary portal (`1.625m x 2.375m`) via `g.clearBox`.
 *  2. Walkable 2-story interior connectivity (`levels_disconnected = 0`):
 *     53-step solid walnut-and-stone staircase along North interior wall.
 *  3. Full `paint()` surface craft (`ashlar`/`timber`/`tile`/`metal`) & `ArchitecturalRelief`
 *     (`wallFrame`/`steppedPier`/`archRing`): riveted iron stepped pilasters, relieving arches
 *     crowning 2F drafting windows, deep window sills & iron mullions, three-bay industrial
 *     sawtooth skylight roof, East brass-cogwheel annex, and West corbelled-cap stove chimney.
 *  4. Three named movable child submeshes (`drafting_hall_escapement_gear`,
 *     `drafting_hall_caliper_sign`, `drafting_hall_louver_vane`) and full static exports.
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_cw_bld_skylight_truss_drafting_hall';

const VS = 0.0625; // 1/16m Unified Variant B craft pitch (S = 1.28 vs 0.08m baseline)
const S = (v) => Math.round(v * 1.28);

const GRID_W = 250; // 15.625m total width
const GRID_H = 190; // 11.875m total height
const GRID_D = 196; // 12.25m total depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 3; // 0.1875m 1F drafting hall floor surface
const FLOOR2_TOP = 56; // 3.50m 2F blueprint gallery floor surface
const PLATE = 108; // 6.75m eave wall plate

// Main 2-story Drafting Hall wall envelope
const A = 36;
const B = 195;
const C = 31;
const D = 159;
const MID = Math.floor((A + B) / 2); // 115
const MID_Z = Math.floor((C + D) / 2); // 95

// Main South portal & North secondary portal
const DOOR_W_CELLS = 36;
const DOOR_H_CELLS = 44;
const REAR_DOOR_W_CELLS = 26;
const REAR_DOOR_H_CELLS = 38;

// Kinetic submesh material & node keys
const GEAR_NODE = 'drafting_hall_escapement_gear';
const SIGN_NODE = 'drafting_hall_caliper_sign';
const VANE_NODE = 'drafting_hall_louver_vane';

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4);
const HALF_W = +(GRID_W * 0.5 * VS).toFixed(4);
const HALF_D = +(GRID_D * 0.5 * VS).toFixed(4);

export const spec = Object.freeze({
  id: entryId,
  name: '天窗桁架工程绘图厅',
  nameEn: 'Skylight Truss Engineering Drafting Hall',
  packId: 'pack_c3_culture_clockwork_relic_expedition',
  polityId: 'neutral_clockwork_relic_expedition',
  buildingRole: 'engineering_drafting_hall',
  category: 'building',
  voxelSizeMeters: VS,
  stories: 2,
  floors: 2,
  groundOffsetY: 0,
  halfW: HALF_W,
  halfD: HALF_D,
  wallHeightM: +(PLATE * VS).toFixed(4),
  maxTopY: +(S(138) * VS).toFixed(4),
  doorClearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
  dimensionsMeters: Object.freeze({
    width: +(GRID_W * VS).toFixed(4),
    height: +(GRID_H * VS).toFixed(4),
    depth: +(GRID_D * VS).toFixed(4),
  }),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  floor1Top: FLOOR1_TOP,
  floor2Top: FLOOR2_TOP,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID,
    cellY: FLOOR1_TOP,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'main_south_drafting_portal',
      wall: 'south',
      cellX: MID,
      cellY: FLOOR1_TOP,
      cellZ: D,
      widthCells: DOOR_W_CELLS,
      heightCells: DOOR_H_CELLS,
      clearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_north_survey_portal',
      wall: 'north',
      cellX: MID,
      cellY: FLOOR1_TOP,
      cellZ: C,
      widthCells: REAR_DOOR_W_CELLS,
      heightCells: REAR_DOOR_H_CELLS,
      clearWidthM: +(REAR_DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(REAR_DOOR_H_CELLS * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D - C - 10) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'drafting_main_floor',
      name: '一层工程制图与蓝图测绘大厅',
      floor: 0,
      floorY: toLocalY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'drafting_hall',
    }),
    Object.freeze({
      id: 'skylight_truss_gallery',
      name: '二层天窗桁架绘图与归档廊厅',
      floor: 1,
      floorY: toLocalY(FLOOR2_TOP),
      ceilingM: STORY2_M,
      kind: 'drafting_gallery',
    }),
  ]),
});

const GEAR_PIVOT = Object.freeze([toLocalX(S(183)), toLocalY(S(30)), toLocalZ(MID_Z)]);
const SIGN_PIVOT = Object.freeze([toLocalX(MID + 26), toLocalY(FLOOR1_TOP + 44), toLocalZ(D + 10)]);
const VANE_PIVOT = Object.freeze([toLocalX(MID), toLocalY(S(118)), toLocalZ(MID_Z)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: GEAR_NODE,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: GEAR_PIVOT,
    amplitude: 6.2832,
    speed: 0.4,
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT,
    amplitude: 0.24,
    speed: 0.65,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: VANE_PIVOT,
    amplitude: 6.2832,
    speed: 0.5,
  }),
]);

function mkSocket(id, role, label, cx, cy, cz, approachDx, approachDz) {
  const x = toLocalX(cx);
  const y = toLocalY(cy);
  const z = toLocalZ(cz);
  const ax = +(x + approachDx).toFixed(4);
  const az = +(z + approachDz).toFixed(4);
  const ay = Math.max(0, +(y - 0.8).toFixed(4));
  return Object.freeze({
    id,
    role,
    label,
    at: Object.freeze([x, y, z]),
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x, y, z }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
  });
}

export const furnishingMeta = Object.freeze({
  category: 'clockwork_drafting_hall',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    mkSocket('sock_escapement_gear', 'control', '东翼黄铜擒纵齿轮传动轴', S(183), S(24), MID_Z, 0.9, 0),
    mkSocket('sock_caliper_sign', 'control', '游标卡尺黄铜悬牌', MID + 26, FLOOR1_TOP + 33, D + 10, 0, 0.9),
    mkSocket('sock_louver_vane', 'control', '锯齿天窗顶脊风速标', MID, S(118), MID_Z, 0, 0.8),
    mkSocket('sock_drafting_portal', 'door', '工程绘图厅主拱门', MID, FLOOR1_TOP + 18, D + 3, 0, 1.0),
    mkSocket('sock_blueprint_plaque', 'text', '发条遗迹远征队测绘规章牌', MID - 28, FLOOR1_TOP + 23, D + 4, 0, 0.8),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'drafting_escapement_gear_control',
      kind: 'control',
      node: GEAR_NODE,
      socket: 'sock_escapement_gear',
      at: Object.freeze([toLocalX(S(183)), toLocalY(S(24)), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'drafting_caliper_sign_control',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_caliper_sign',
      at: Object.freeze([toLocalX(MID + 26), toLocalY(FLOOR1_TOP + 33), toLocalZ(D + 10)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'drafting_louver_vane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_louver_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(S(118)), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'drafting_main_portal_door',
      kind: 'door',
      socket: 'sock_drafting_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP + 18), toLocalZ(D + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'drafting_survey_charter_plaque',
      kind: 'text',
      socket: 'sock_blueprint_plaque',
      at: Object.freeze([toLocalX(MID - 28), toLocalY(FLOOR1_TOP + 23), toLocalZ(D + 4)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function buildDraftingHall(g, pal, isFar, glassPanes) {
  const IX0 = A + 5; // 41
  const IX1 = B - 5; // 190
  const IZ0 = C + 5; // 36
  const IZ1 = D - 5; // 154

  // 1. Grounded dark-granite foundation plinth & 1F floor slab (y = 0..2)
  g.box(A - 4, 0, C - 4, B + 4, 2, D + 4, pal.granite);
  g.box(A - 3, 3, C - 3, B + 3, 9, D + 3, pal.granite);

  // 2. Main 2-story walls: warm firebrick Story 1 + pale ashlar Story 2
  g.box(A, 3, C, B, FLOOR2_TOP - 1, D, pal.firebrick);
  g.box(A, FLOOR2_TOP, C, B, PLATE, D, pal.ashlar);
  // Hollow Story 1 interior
  g.clearBox(IX0, FLOOR1_TOP, IZ0, IX1, FLOOR2_TOP - 3, IZ1);
  // Story 2 floor slab
  g.box(IX0, FLOOR2_TOP - 2, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.walnut);
  // Hollow Story 2 interior
  g.clearBox(IX0, FLOOR2_TOP, IZ0, IX1, PLATE - 1, IZ1);

  // Riveted iron & red-copper I-beam pilasters across all 4 facades + belt girder
  for (const [cx, cz] of [[A - 3, C - 3], [B - 2, C - 3], [A - 3, D - 2], [B - 2, D - 2]]) {
    g.box(cx, 0, cz, cx + 5, PLATE + 3, cz + 5, pal.iron);
  }
  for (const bx of [A + 38, MID - 26, MID + 26, B - 38]) {
    g.box(bx - 1, 0, D + 1, bx + 1, PLATE + 1, D + 4, pal.iron);
    g.box(bx - 1, 0, C - 4, bx + 1, PLATE + 1, C - 1, pal.iron);
  }
  for (const bz of [C + 33, MID_Z, D - 33]) {
    g.box(A - 4, 0, bz - 1, A - 1, PLATE + 1, bz + 1, pal.iron);
    g.box(B + 1, 0, bz - 1, B + 4, PLATE + 1, bz + 1, pal.iron);
  }
  // Copper-riveted belt girder strictly below FLOOR2_TOP + eave cornice
  g.box(A - 3, FLOOR2_TOP - 4, C - 3, B + 3, FLOOR2_TOP - 1, D + 3, pal.copper);
  g.clearBox(IX0, FLOOR2_TOP - 4, IZ0, IX1, FLOOR2_TOP - 3, IZ1);
  g.box(IX0, FLOOR2_TOP - 2, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.walnut);
  g.box(A - 3, PLATE - 3, C - 3, B + 3, PLATE, D + 3, pal.iron);
  g.clearBox(IX0, PLATE - 3, IZ0, IX1, PLATE - 1, IZ1);

  // ArchitecturalRelief: stepped piers & relieving arches on 6.25cm facades
  const fFront = wallFrame(g, 'front', D);
  const fRear = wallFrame(g, 'rear', C);
  const fLeft = wallFrame(g, 'left', A);

  if (!isFar) {
    for (const u of [A + 38, MID - 26, MID + 26, B - 38]) {
      steppedPier(fFront, { center: u, base: 1, spring: FLOOR2_TOP - 4, half: 3, stone: pal.iron, trim: pal.copper });
      steppedPier(fRear, { center: u, base: 1, spring: FLOOR2_TOP - 4, half: 3, stone: pal.iron, trim: pal.copper });
    }
    for (const u of [C + 33, D - 33]) {
      steppedPier(fLeft, { center: u, base: 1, spring: FLOOR2_TOP - 4, half: 3, stone: pal.iron, trim: pal.copper });
    }
    // Copper-and-iron relieving arches over 2F central South & North drafting windows
    archRing(fFront, {
      center: MID,
      spring: FLOOR2_TOP + 36,
      radius: 8,
      thickness: 2,
      depth: 2,
      stone: pal.copper,
      joint: pal.brass,
    });
    for (const wx of [MID - 31, MID + 31]) {
      archRing(fRear, {
        center: wx,
        spring: FLOOR2_TOP + 36,
        radius: 8,
        thickness: 2,
        depth: 2,
        stone: pal.copper,
        joint: pal.brass,
      });
    }
  }

  // 3. Walkable Continuous Walnut-and-Stone Staircase along North Interior Wall (West-to-East)
  // 53 gentle steps (rise = 0.0625m, tread = 0.125m), clear width = 20 cells (1.25m)
  const SZ0 = IZ0; // 36
  const SZ1 = IZ0 + 19; // 55
  const STAIR_START_X = 61;
  const STEPS = 53;
  // Carve stairwell opening strictly over [SZ0..SZ1], x = 61..164 (Step 52 at x = 165..166 meets 2F slab flush!)
  g.clearBox(STAIR_START_X - 5, FLOOR2_TOP - 5, SZ0, STAIR_START_X + (STEPS - 1) * 2 - 1, FLOOR2_TOP + 44, SZ1);
  for (let s = 0; s < STEPS; s += 1) {
    const topY = FLOOR1_TOP + s;
    const x0 = STAIR_START_X + s * 2;
    const x1 = x0 + 1;
    g.box(x0, 0, SZ0, x1, topY, SZ1, pal.granite);
    g.box(x0, topY, SZ0, x1, topY, SZ1, pal.walnut);
  }
  // 2F iron-and-brass stairwell balustrade seated solidly on 2F slab outside cutout
  g.box(STAIR_START_X - 3, FLOOR2_TOP, SZ1 + 1, STAIR_START_X + (STEPS - 1) * 2, FLOOR2_TOP + 12, SZ1 + 3, pal.iron);
  g.box(STAIR_START_X - 3, FLOOR2_TOP + 13, SZ1 + 1, STAIR_START_X + (STEPS - 1) * 2, FLOOR2_TOP + 13, SZ1 + 3, pal.brass);

  // 4. Signature Three-Bay Industrial Sawtooth Skylight Roof with Exposed Iron & Copper Trusses
  const sawBays = [
    { z0: C, z1: C + 42 },
    { z0: C + 43, z1: C + 85 },
    { z0: C + 86, z1: D },
  ];
  const SAW_HEIGHT = 36; // Peaks at y = PLATE + 36 = 144 (9.00m)
  for (const bay of sawBays) {
    const spanZ = bay.z1 - bay.z0;
    // Vertical North-facing daylight clerestory truss frame
    g.box(A, PLATE, bay.z0, B, PLATE + SAW_HEIGHT, bay.z0 + 3, pal.iron);
    // Carve 4 wide skylight glazing bays in each vertical sawtooth face & seat glassPanes flush
    for (const wx of [A + 23, A + 59, B - 59, B - 23]) {
      g.clearBox(wx - 13, PLATE + 5, bay.z0 - 1, wx + 12, PLATE + SAW_HEIGHT - 4, bay.z0 + 4);
      glassPanes.push(
        Object.freeze({
          position: Object.freeze([toLocalX(wx), toLocalY(PLATE + 5 + (SAW_HEIGHT - 8) * 0.5), toLocalZ(bay.z0 + 1.5)]),
          size: Object.freeze([+(26 * VS).toFixed(4), +((SAW_HEIGHT - 8) * VS).toFixed(4)]),
          rotation: Object.freeze([0, 0, 0]),
          tint: 0xbce6f2,
          opacity: 0.34,
        })
      );
    }
    // Sloped verdigris-copper roof deck descending from (bay.z0, PLATE + SAW_HEIGHT) to (bay.z1, PLATE)
    for (let s = 0; s <= spanZ; s += 1) {
      const rz = bay.z0 + s;
      const ry = PLATE + Math.round(((spanZ - s) / spanZ) * SAW_HEIGHT);
      g.box(A - 3, ry - 1, rz, B + 3, ry + 1, rz, pal.verdigris);
      // Solid West & East gable triangular endwalls closing each sawtooth bay
      g.box(A, PLATE, rz, A + 3, ry, rz, pal.ashlar);
      g.box(B - 3, PLATE, rz, B, ry, rz, pal.ashlar);
    }
    // Copper ridge flashing at sawtooth crest
    g.box(A - 3, PLATE + SAW_HEIGHT + 1, bay.z0, B + 3, PLATE + SAW_HEIGHT + 3, bay.z0 + 3, pal.copper);
  }
  // Exposed interior riveted iron-and-copper ceiling tie trusses
  for (const tz of [C + 42, C + 85]) {
    g.box(A + 3, PLATE - 3, tz - 1, B - 3, PLATE, tz + 1, pal.copper);
  }

  // 5. Asymmetric East (+X) Verdigris-Roofed Brass-Cogwheel Annex Ear-Hall
  const EX1 = S(180); // 230
  const EZ0 = C + 23; // 54
  const EZ1 = D - 23; // 136
  g.box(B, 0, EZ0 - 3, EX1 + 3, 2, EZ1 + 3, pal.granite);
  g.box(B, 3, EZ0, EX1, S(56), EZ1, pal.firebrick);
  g.clearBox(B - 3, FLOOR1_TOP, EZ0 + 5, EX1 - 5, S(52), EZ1 - 5);
  // Sloped verdigris lean-to roof over East annex
  for (let s = 0; s <= EX1 - B + 3; s += 1) {
    const rx = B + s;
    const ry = S(70) - Math.floor((s / (EX1 - B + 3)) * 18);
    g.box(rx, ry, EZ0 - 3, rx, ry + 1, EZ1 + 3, pal.verdigris);
    g.box(rx, S(56), EZ0, rx, ry, EZ0 + 3, pal.ashlar);
    g.box(rx, S(56), EZ1 - 3, rx, ry, EZ1, pal.ashlar);
  }
  // Dry-masonry blueprint rinsing stone trough inside East annex courtyard side
  g.box(EX1 - 15, 0, EZ1 + 4, EX1 - 3, 10, EZ1 + 17, pal.granite);
  g.clearBox(EX1 - 13, 4, EZ1 + 6, EX1 - 5, 10, EZ1 + 14);

  // Kinetic Submesh 1: Aged-Brass Escapement Cogwheel (`drafting_hall_escapement_gear`) on East annex wall
  const gx = EX1 + 4; // 234
  const gy = S(30); // 38
  const gz = MID_Z;
  g.box(EX1 - 1, gy - 3, gz - 3, gx - 1, gy + 3, gz + 3, pal.iron);
  g.box(gx - 1, gy - 4, gz - 4, gx + 1, gy + 4, gz + 4, pal.brass, GEAR_NODE);
  g.box(gx, gy - 14, gz - 1, gx, gy + 14, gz + 1, pal.iron, GEAR_NODE);
  g.box(gx, gy - 1, gz - 14, gx, gy + 1, gz + 14, pal.iron, GEAR_NODE);
  g.box(gx - 1, gy + 13, gz - 8, gx + 1, gy + 15, gz + 8, pal.brass, GEAR_NODE);
  g.box(gx - 1, gy - 15, gz - 8, gx + 1, gy - 13, gz + 8, pal.brass, GEAR_NODE);
  g.box(gx - 1, gy - 8, gz + 13, gx + 1, gy + 8, gz + 15, pal.brass, GEAR_NODE);
  g.box(gx - 1, gy - 8, gz - 15, gx + 1, gy + 8, gz - 13, pal.brass, GEAR_NODE);
  for (const sy of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let k = 0; k < 6; k += 1) {
        const py = gy + sy * (13 - k);
        const pz = gz + sz * (8 + k);
        g.box(gx - 1, py - 1, pz - 1, gx + 1, py + 1, pz + 1, pal.brass, GEAR_NODE);
      }
    }
  }

  // 6. West (-X) Riveted Cast-Iron & Firebrick Heating Stove Chimney with Uninterrupted Hollow Flue
  const WX0 = S(14); // 18
  const chimTop = S(134); // 172
  g.box(WX0, 0, MID_Z - 12, A, S(46), MID_Z + 12, pal.firebrick);
  g.box(WX0 + 3, S(47), MID_Z - 9, A, S(96), MID_Z + 9, pal.firebrick);
  g.box(WX0 + 4, S(97), MID_Z - 8, A, chimTop, MID_Z + 8, pal.iron);
  for (const by of [S(32), S(64), S(96), S(128)]) {
    g.box(WX0 + 1, by, MID_Z - 10, A, by + 2, MID_Z + 10, pal.brass);
  }
  // Multi-tiered corbelled iron chimney crown
  g.box(WX0 + 3, chimTop - 5, MID_Z - 9, A, chimTop - 3, MID_Z + 9, pal.copper);
  g.box(WX0 + 2, chimTop - 2, MID_Z - 10, A, chimTop, MID_Z + 10, pal.iron);
  // True continuous hollow vertical through-flue
  g.clearBox(WX0 + 8, 10, MID_Z - 3, A - 5, chimTop + 2, MID_Z + 3);

  // 7. Main South Drafting Portal & North Secondary Portal
  const dx0 = MID - Math.floor(DOOR_W_CELLS / 2);
  const dx1 = MID + Math.floor(DOOR_W_CELLS / 2) - 1;
  const dy1 = FLOOR1_TOP + DOOR_H_CELLS - 1;
  g.box(dx0 - 8, 0, D + 1, dx1 + 8, 2, D + 12, pal.granite);
  g.box(dx0 - 5, 0, D + 1, dx0 - 1, dy1 + 6, D + 5, pal.iron);
  g.box(dx1 + 1, 0, D + 1, dx1 + 5, dy1 + 6, D + 5, pal.iron);
  g.box(dx0 - 6, dy1 + 1, D + 1, dx1 + 6, dy1 + 6, D + 5, pal.iron);
  g.box(dx0 - 4, dy1 + 2, D + 5, dx1 + 4, dy1 + 5, D + 6, pal.brass);
  g.clearBox(dx0, FLOOR1_TOP, D - 6, dx1, dy1, D + 12);

  // North secondary courtyard portal
  const rx0 = MID - Math.floor(REAR_DOOR_W_CELLS / 2);
  const rx1 = MID + Math.floor(REAR_DOOR_W_CELLS / 2) - 1;
  const ry1 = FLOOR1_TOP + REAR_DOOR_H_CELLS - 1;
  g.box(rx0 - 5, 0, C - 9, rx1 + 5, 2, C - 1, pal.granite);
  g.box(rx0 - 4, 0, C - 4, rx0 - 1, ry1 + 5, C - 1, pal.iron);
  g.box(rx1 + 1, 0, C - 4, rx1 + 4, ry1 + 5, C - 1, pal.iron);
  g.box(rx0 - 5, ry1 + 1, C - 4, rx1 + 5, ry1 + 5, C - 1, pal.iron);
  g.clearBox(rx0, FLOOR1_TOP, C - 9, rx1, ry1, C + 6);

  // Survey charter brass plaque on South wall west of main portal
  g.box(MID - 32, FLOOR1_TOP + 18, D + 1, MID - 24, FLOOR1_TOP + 28, D + 3, pal.brass);

  // 8. Through-Wall Recessed Windows with Deep Sills & Riveted Iron Mullions
  const carveWindowNS = (cx, wy0, wCells, hCells, zWall, isSouth) => {
    const hw = Math.floor(wCells / 2);
    const x0 = cx - hw;
    const x1 = cx + hw - 1;
    const y1 = wy0 + hCells - 1;
    g.box(x0 - 2, wy0 - 3, isSouth ? zWall : zWall - 3, x1 + 2, wy0 - 1, isSouth ? zWall + 3 : zWall, pal.iron);
    g.box(x0 - 2, y1 + 1, isSouth ? zWall : zWall - 3, x1 + 2, y1 + 3, isSouth ? zWall + 3 : zWall, pal.copper);
    g.clearBox(x0, wy0, zWall - 4, x1, y1, zWall + 4);
    if (!isFar) {
      const ym = Math.round((wy0 + y1) * 0.5);
      g.box(cx, wy0, zWall, cx, y1, zWall, pal.iron);
      g.box(x0, ym, zWall, x1, ym, zWall, pal.iron);
    }
    const glassZ = isSouth ? zWall - 0.5 : zWall + 1.5;
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY(wy0 + hCells * 0.5), toLocalZ(glassZ)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xbce6f2,
        opacity: 0.34,
      })
    );
  };

  const carveWindowEW = (cz, wy0, wCells, hCells, xWall, isEast) => {
    const hw = Math.floor(wCells / 2);
    const z0 = cz - hw;
    const z1 = cz + hw - 1;
    const y1 = wy0 + hCells - 1;
    g.box(isEast ? xWall : xWall - 3, wy0 - 3, z0 - 2, isEast ? xWall + 3 : xWall, wy0 - 1, z1 + 2, pal.iron);
    g.box(isEast ? xWall : xWall - 3, y1 + 1, z0 - 2, isEast ? xWall + 3 : xWall, y1 + 3, z1 + 2, pal.copper);
    g.clearBox(xWall - 4, wy0, z0, xWall + 4, y1, z1);
    if (!isFar) {
      const ym = Math.round((wy0 + y1) * 0.5);
      g.box(xWall, wy0, cz, xWall, y1, cz, pal.iron);
      g.box(xWall, ym, z0, xWall, ym, z1, pal.iron);
    }
    const glassX = isEast ? xWall - 0.5 : xWall + 1.5;
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(glassX), toLocalY(wy0 + hCells * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
        tint: 0xbce6f2,
        opacity: 0.34,
      })
    );
  };

  // South windows (1F flanking portal + 2F across facade)
  for (const wx of [A + 19, A + 49, B - 49, B - 19]) {
    carveWindowNS(wx, FLOOR1_TOP + 15, 13, 20, D, true);
  }
  for (const wx of [A + 19, A + 49, MID, B - 49, B - 19]) {
    carveWindowNS(wx, FLOOR2_TOP + 13, 13, 23, D, true);
  }
  // North windows (1F flanking rear portal + 2F across facade)
  for (const wx of [A + 19, B - 19]) {
    carveWindowNS(wx, FLOOR1_TOP + 15, 13, 20, C, false);
  }
  for (const wx of [A + 19, MID - 31, MID + 31, B - 19]) {
    carveWindowNS(wx, FLOOR2_TOP + 13, 13, 23, C, false);
  }
  // West windows (flanking stove chimney on 1F & 2F)
  for (const wz of [C + 20, D - 20]) {
    carveWindowEW(wz, FLOOR1_TOP + 15, 13, 20, A, false);
    carveWindowEW(wz, FLOOR2_TOP + 13, 13, 23, A, false);
  }

  // 9. Real Voxel Iron Banner Crossbars & Wall Brackets Supporting All 4 `clothParts`
  for (const bx of [A + 38, B - 38]) {
    g.box(bx - 6, FLOOR2_TOP + 43, D + 5, bx + 6, FLOOR2_TOP + 45, D + 6, pal.iron);
    g.box(bx - 5, FLOOR2_TOP + 43, D, bx - 5, FLOOR2_TOP + 45, D + 5, pal.iron);
    g.box(bx + 5, FLOOR2_TOP + 43, D, bx + 5, FLOOR2_TOP + 45, D + 5, pal.iron);

    g.box(bx - 6, FLOOR2_TOP + 43, C - 6, bx + 6, FLOOR2_TOP + 45, C - 5, pal.iron);
    g.box(bx - 5, FLOOR2_TOP + 43, C - 5, bx - 5, FLOOR2_TOP + 45, C, pal.iron);
    g.box(bx + 5, FLOOR2_TOP + 43, C - 5, bx + 5, FLOOR2_TOP + 45, C, pal.iron);
  }

  // 10. Kinetic Submeshes 2 & 3 (100% bonded to static brackets/masts -> zero detached cells)
  const sgx = MID + 26;
  const sgy = FLOOR1_TOP + 44;
  g.box(sgx - 1, sgy, D + 1, sgx + 1, sgy + 2, D + 14, pal.iron);
  g.box(sgx - 1, sgy - 5, D + 1, sgx + 1, sgy, D + 4, pal.iron);
  g.box(sgx, sgy - 3, D + 6, sgx, sgy, D + 6, pal.iron, SIGN_NODE);
  g.box(sgx, sgy - 3, D + 13, sgx, sgy, D + 13, pal.iron, SIGN_NODE);
  g.box(sgx - 1, sgy - 12, D + 5, sgx + 1, sgy - 4, D + 14, pal.brass, SIGN_NODE);
  g.box(sgx - 1, sgy - 9, D + 8, sgx + 1, sgy - 6, D + 12, pal.iron, SIGN_NODE);

  // Kinetic 3: Rooftop Brass Anemometer / Louver Vane (`drafting_hall_louver_vane`)
  const vz = sawBays[1].z0 + 1;
  const vyBase = PLATE + SAW_HEIGHT + 3; // 147
  g.box(MID, vyBase, vz, MID, vyBase + 5, vz, pal.iron);
  g.box(MID, vyBase + 5, vz, MID, vyBase + 10, vz, pal.brass, VANE_NODE);
  g.box(MID - 6, vyBase + 8, vz, MID + 6, vyBase + 9, vz, pal.brass, VANE_NODE);
  g.box(MID, vyBase + 8, vz - 6, MID, vyBase + 9, vz + 6, pal.brass, VANE_NODE);
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += shift;
      }
    }
  }
  if (handle?.bounds?.min) handle.bounds.min.y = 0;
  if (handle?.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  handle.groundOffsetY = 0;
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targets = new Set([GEAR_NODE, SIGN_NODE, VANE_NODE]);
  if (Array.isArray(obj.buffers)) {
    for (let i = 0; i < obj.buffers.length; i += 1) {
      const buf = obj.buffers[i];
      if (buf && targets.has(buf.materialKey)) {
        buf.name = buf.materialKey;
        if (obj.children?.[i]) {
          obj.children[i].name = buf.materialKey;
        }
      }
    }
  }
  if (typeof obj.getObjectByName !== 'function') {
    obj.getObjectByName = function getObjectByName(name) {
      if (!name) return undefined;
      const walk = (node) => {
        if (!node) return undefined;
        if (node.name === name) return node;
        if (Array.isArray(node.children)) {
          for (const ch of node.children) {
            const hit = walk(ch);
            if (hit) return hit;
          }
        }
        return undefined;
      };
      return walk(this);
    };
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isFar = lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    granite: paint('ashlar', 0x45494f),
    firebrick: paint('ashlar', 0x8a4836),
    ashlar: paint('ashlar', 0xc8bfb0),
    walnut: paint('timber', 0x5c3c24),
    verdigris: paint('tile', 0x4d7e73),
    iron: paint('metal', 0x363b42),
    copper: paint('metal', 0xb5653b),
    brass: paint('metal', 0xc9963e),
  };

  const glassPanes = [];
  buildDraftingHall(g, pal, isFar, glassPanes);

  // 4 Expedition Survey Banners hung directly beneath real voxel iron crossbars
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 38), toLocalY(FLOOR2_TOP + 28), toLocalZ(D + 5.8)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x254b6e,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 38), toLocalY(FLOOR2_TOP + 28), toLocalZ(D + 5.8)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x254b6e,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + 38), toLocalY(FLOOR2_TOP + 28), toLocalZ(C - 5.8)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0x8f4e28,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 38), toLocalY(FLOOR2_TOP + 28), toLocalZ(C - 5.8)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0x8f4e28,
      pin: 'top',
      amplitude: 0.09,
      phase: 2.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.8,
    metalness: 0.22,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.shellSpec = Object.freeze({
    stories: 2,
    floors: 2,
    rooms: interiorMeta.rooms,
    entrances: interiorMeta.entrances,
  });
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.625,10.875,9.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.209,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.752,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.209,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.752,"z":0,"hx":2.9605,"hz":3.65,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.9805,"z":-1.689,"hx":2.732,"hz":1.961,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.9805,"z":1.981,"hx":2.732,"hz":1.669,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.752,"z":0,"hx":2.9605,"hz":3.65,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.9805,"z":0,"hx":2.732,"hz":3.65,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.9757,0,-1.689],[1.3413,0,-1.689]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.9805,0,-0.5124],[2.9805,0,0.9796]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.9757,4.2,0],[1.3413,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.752,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.9805,0,-1.689]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.9805,0,1.981]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.752,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.9805,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-3.209,"z":0,"hx":2.5035,"hz":3.65,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.5235,"z":-1.981,"hx":3.189,"hz":1.669,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.5235,"z":1.689,"hx":3.189,"hz":1.961,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-3.209,"z":0,"hx":2.5035,"hz":3.65,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.5235,"z":0,"hx":3.189,"hz":3.65,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.7069,0,-1.981],[0.6101,0,-1.981]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.5235,0,-0.9796],[2.5235,0,0.5124]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.7069,4.2,0],[0.6101,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-3.209,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.5235,0,-1.981]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.5235,0,1.689]},{"id":"target_f1_landing_hall","kind":"room","at":[-3.209,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.5235,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"drafting_hall_blueprint_rinse_trough","closedShell":true,"initialMass":0,"capacityL":120,"spillRimY":0.625,"allowedKinds":["water"],"ports":[{"id":"rinse_trough_open_top","kind":"open_top","localPos":{"x":4.3125,"y":0.625,"z":2.1875},"normal":{"x":0,"y":1,"z":0},"radiusM":0.3125}]}]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
