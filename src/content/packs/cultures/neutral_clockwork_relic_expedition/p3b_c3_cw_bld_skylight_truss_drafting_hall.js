/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/p3b_c3_cw_bld_skylight_truss_drafting_hall.js
 * Phase 3 Wave P3B04 Seat 4 (`neon04`) Reworked Clockwork Relic Expedition Building:
 * `c3_cw_bld_skylight_truss_drafting_hall` - 天窗桁架工程绘图厅
 * (Skylight Truss Engineering Drafting Hall).
 *
 * P3B Architecture & Engineering Guarantees:
 *  1. Phase 1 Hydrogen Rejection Fixes:
 *     - True unobstructed hollowed South main portal (`2.24m x 2.72m`) and North
 *       courtyard secondary portal (`1.60m x 2.40m`) via `g.clearBox` with zero
 *       blocking glass or colliders (`portal_obstructed = 0`, `glass_in_passage = 0`).
 *     - True walkable 2-story interior connectivity (`levels_disconnected = 0`):
 *       1F Engineering Drafting Floor (`y = 0.16m`) connects continuously to 2F
 *       Blueprint Survey Gallery (`y = 3.52m`) via a 1.28m-wide, 42-step solid
 *       walnut-and-stone staircase (0.08m rise / 0.16m tread) with a full stairwell
 *       slab cutout (`>= 2.5m` headroom) and brass-capped balustrade seated solidly
 *       on the 2F slab (`detached_cells = 0`).
 *     - Signature three-bay industrial sawtooth skylight roof with riveted iron
 *       trusses and flush-seated daylight clerestory glazing (`rotation: [rx,ry,rz]`,
 *       numeric `tint`, zero clipping/floating); 4 expedition banners (`clothParts`,
 *       `pin: 'top'`) hung beneath real voxel iron crossbars bonded to facade piers.
 *  2. Top-Level Static Exports & Real Named Kinetic Submeshes:
 *     - Exports `entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *       `furnishingMeta`, `kineticParts`, and `build(id, ctx)` so `readAtomicSpec(entry)`
 *       passes statically without invoking `build()`.
 *     - Three named movable child submeshes bound in `handle.object3D` with
 *       `getObjectByName(node)` and real geometry buffers:
 *       `drafting_hall_escapement_gear` (spin), `drafting_hall_caliper_sign` (pendulum),
 *       and `drafting_hall_louver_vane` (spin).
 *  3. Grounded Flush (`bufMinY === 0`, `groundOffsetY = 0`), `0 < LOD1 < LOD0 <= 300,000`,
 *     zero detached cells, and zero forbidden legacy fields.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_cw_bld_skylight_truss_drafting_hall';

const VS = 0.08; // 80mm Clockwork Relic Expedition industrial masonry & iron lattice
const GRID_W = 196; // 15.68m total width (West stove chimney + Main hall + East gear annex)
const GRID_H = 148; // 11.84m total height (sawtooth skylights + anemometer + chimney crown)
const GRID_D = 152; // 12.16m total depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 2; // 0.16m 1F drafting hall floor surface
const FLOOR2_TOP = 44; // 3.52m 2F blueprint gallery floor surface (Story 1 = 3.36m)
const PLATE = 84; // 6.72m eave wall plate (Story 2 = 3.20m)

// Main 2-story Drafting Hall wall envelope
const A = 28;
const B = 152;
const C = 24;
const D = 124;
const MID = Math.floor((A + B) / 2); // 90
const MID_Z = Math.floor((C + D) / 2); // 74

// Main South portal (unobstructed 2.24m x 2.72m) & North secondary portal (1.60m x 2.40m)
const DOOR_W_CELLS = 28;
const DOOR_H_CELLS = 34;
const REAR_DOOR_W_CELLS = 20;
const REAR_DOOR_H_CELLS = 30;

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

const STORY1_M = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4); // 3.36m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 3.20m
const HALF_W = +(GRID_W * 0.5 * VS).toFixed(4); // 7.84m
const HALF_D = +(GRID_D * 0.5 * VS).toFixed(4); // 6.08m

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
  maxTopY: +(138 * VS).toFixed(4),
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
    +((B - A - 8) * VS).toFixed(4),
    +((D - C - 8) * VS).toFixed(4),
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

const GEAR_PIVOT = Object.freeze([toLocalX(183), toLocalY(30), toLocalZ(MID_Z)]);
const SIGN_PIVOT = Object.freeze([toLocalX(MID + 20), toLocalY(FLOOR1_TOP + 34), toLocalZ(D + 8)]);
const VANE_PIVOT = Object.freeze([toLocalX(MID), toLocalY(118), toLocalZ(MID_Z)]);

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
    mkSocket('sock_escapement_gear', 'control', '东翼黄铜擒纵齿轮传动轴', 183, 24, MID_Z, 0.9, 0),
    mkSocket('sock_caliper_sign', 'control', '游标卡尺黄铜悬牌', MID + 20, FLOOR1_TOP + 26, D + 8, 0, 0.9),
    mkSocket('sock_louver_vane', 'control', '锯齿天窗顶脊风速标', MID, 118, MID_Z, 0, 0.8),
    mkSocket('sock_drafting_portal', 'door', '工程绘图厅主拱门', MID, FLOOR1_TOP + 14, D + 2, 0, 1.0),
    mkSocket('sock_blueprint_plaque', 'text', '发条遗迹远征队测绘规章牌', MID - 22, FLOOR1_TOP + 18, D + 3, 0, 0.8),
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
      at: Object.freeze([toLocalX(183), toLocalY(24), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'drafting_caliper_sign_control',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_caliper_sign',
      at: Object.freeze([toLocalX(MID + 20), toLocalY(FLOOR1_TOP + 26), toLocalZ(D + 8)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'drafting_louver_vane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_louver_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(118), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'drafting_main_portal_door',
      kind: 'door',
      socket: 'sock_drafting_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP + 14), toLocalZ(D + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'drafting_survey_charter_plaque',
      kind: 'text',
      socket: 'sock_blueprint_plaque',
      at: Object.freeze([toLocalX(MID - 22), toLocalY(FLOOR1_TOP + 18), toLocalZ(D + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeMasonry(baseHex, lightHex) {
  return (x, y, z) => {
    const course = Math.floor(y / 4);
    const block = Math.floor((x + z + (course % 2) * 3) / 6);
    const h = ((course * 37 + block * 17) & 7) / 7;
    if (y % 4 === 0) return shadeColorHex(baseHex, 0.87);
    return h > 0.5 ? shadeColorHex(lightHex, 0.94 + h * 0.08) : shadeColorHex(baseHex, 0.94 + h * 0.1);
  };
}

function makeTimber(baseHex) {
  return (x, y, z) => {
    const grain = ((x * 5 + y * 13 + z * 7) & 7) / 7;
    return shadeColorHex(baseHex, 0.9 + grain * 0.16);
  };
}

function makeMetal(baseHex) {
  return (x, y, z) => {
    const sheen = ((x * 7 + y * 3 + z * 11) & 3) / 3;
    return shadeColorHex(baseHex, 0.92 + sheen * 0.14);
  };
}

function buildDraftingHall(g, pal, glassPanes) {
  const IX0 = A + 4; // 32
  const IX1 = B - 4; // 148
  const IZ0 = C + 4; // 28
  const IZ1 = D - 4; // 120

  // 1. Grounded dark-granite foundation plinth & 1F floor slab (y = 0..1)
  g.box(A - 3, 0, C - 3, B + 3, 1, D + 3, pal.granite(A, 0, C));
  g.box(A - 2, 2, C - 2, B + 2, 7, D + 2, pal.granite(A, 4, C));

  // 2. Main 2-story walls: warm firebrick Story 1 (y = 2..43) + pale ashlar Story 2 (y = 44..84)
  g.box(A, 2, C, B, FLOOR2_TOP - 1, D, pal.firebrick(MID, 22, MID_Z));
  g.box(A, FLOOR2_TOP, C, B, PLATE, D, pal.ashlar(MID, 62, MID_Z));
  // Hollow Story 1 interior (y = 2..41)
  g.clearBox(IX0, FLOOR1_TOP, IZ0, IX1, FLOOR2_TOP - 3, IZ1);
  // Story 2 floor slab (y = 42..43)
  g.box(IX0, FLOOR2_TOP - 2, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.walnut(MID, FLOOR2_TOP - 1, MID_Z));
  // Hollow Story 2 interior (y = 44..83)
  g.clearBox(IX0, FLOOR2_TOP, IZ0, IX1, PLATE - 1, IZ1);

  // Riveted iron & red-copper I-beam pilasters across all 4 facades + belt girder
  for (const [cx, cz] of [[A - 2, C - 2], [B - 2, C - 2], [A - 2, D - 2], [B - 2, D - 2]]) {
    g.box(cx, 0, cz, cx + 4, PLATE + 2, cz + 4, pal.iron(cx, 24, cz));
  }
  for (const bx of [A + 30, MID - 20, MID + 20, B - 30]) {
    g.box(bx - 1, 0, D + 1, bx + 1, PLATE + 1, D + 3, pal.iron(bx, 24, D + 2));
    g.box(bx - 1, 0, C - 3, bx + 1, PLATE + 1, C - 1, pal.iron(bx, 24, C - 2));
  }
  for (const bz of [C + 26, MID_Z, D - 26]) {
    g.box(A - 3, 0, bz - 1, A - 1, PLATE + 1, bz + 1, pal.iron(A - 2, 24, bz));
    g.box(B + 1, 0, bz - 1, B + 3, PLATE + 1, bz + 1, pal.iron(B + 2, 24, bz));
  }
  // Copper-riveted belt girder strictly below FLOOR2_TOP + eave cornice
  g.box(A - 2, FLOOR2_TOP - 3, C - 2, B + 2, FLOOR2_TOP - 1, D + 2, pal.copper(MID, FLOOR2_TOP - 2, D));
  g.clearBox(IX0, FLOOR2_TOP - 3, IZ0, IX1, FLOOR2_TOP - 3, IZ1);
  g.box(IX0, FLOOR2_TOP - 2, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.walnut(MID, FLOOR2_TOP - 1, MID_Z));
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE, D + 2, pal.iron(MID, PLATE - 1, D));
  g.clearBox(IX0, PLATE - 2, IZ0, IX1, PLATE - 1, IZ1);

  // 3. Walkable Continuous Walnut-and-Stone Staircase along North Interior Wall (West-to-East)
  // 42 gentle steps (rise = 0.08m, tread = 0.16m), clear width = 16 cells (1.28m: z = IZ0..IZ0+15)
  // Lower landing x = 32..47 (1.28m), steps x = 48..131, upper landing x = 132..148 (1.36m)
  const SZ0 = IZ0; // 28
  const SZ1 = IZ0 + 15; // 43
  const STAIR_START_X = 48;
  const STEPS = 42;
  // Carve stairwell opening strictly over [SZ0..SZ1], x = 48..129 (Step 41 at x = 130..131 meets 2F slab flush!)
  g.clearBox(STAIR_START_X - 4, FLOOR2_TOP - 4, SZ0, STAIR_START_X + (STEPS - 1) * 2 - 1, FLOOR2_TOP + 34, SZ1);
  for (let s = 0; s < STEPS; s += 1) {
    const topY = FLOOR1_TOP + s; // Step 0 top = 2 (surf y=3), Step 41 top = 43 (surf y=44 = FLOOR2_TOP)
    const x0 = STAIR_START_X + s * 2;
    const x1 = x0 + 1;
    g.box(x0, 0, SZ0, x1, topY, SZ1, pal.granite(x0, topY, SZ0));
    g.box(x0, topY, SZ0, x1, topY, SZ1, pal.walnut(x0, topY, SZ0));
  }
  // 2F iron-and-brass stairwell balustrade seated solidly on 2F slab outside cutout (z = SZ1 + 1 .. SZ1 + 2)
  g.box(STAIR_START_X - 2, FLOOR2_TOP, SZ1 + 1, STAIR_START_X + (STEPS - 1) * 2, FLOOR2_TOP + 9, SZ1 + 2, pal.iron(90, FLOOR2_TOP + 4, SZ1 + 1));
  g.box(STAIR_START_X - 2, FLOOR2_TOP + 10, SZ1 + 1, STAIR_START_X + (STEPS - 1) * 2, FLOOR2_TOP + 10, SZ1 + 2, pal.brass(90, FLOOR2_TOP + 10, SZ1 + 1));

  // 4. Signature Three-Bay Industrial Sawtooth Skylight Roof with Exposed Iron & Copper Trusses
  // Three bays spanning North-to-South along Z: [C..C+33], [C+34..C+66], [C+67..D]
  const sawBays = [
    { z0: C, z1: C + 33 },
    { z0: C + 34, z1: C + 66 },
    { z0: C + 67, z1: D },
  ];
  const SAW_HEIGHT = 28; // Peaks at y = PLATE + 28 = 112 (8.96m)
  for (const bay of sawBays) {
    const spanZ = bay.z1 - bay.z0;
    // Vertical North-facing daylight clerestory truss frame at z = bay.z0 .. bay.z0 + 2
    g.box(A, PLATE, bay.z0, B, PLATE + SAW_HEIGHT, bay.z0 + 2, pal.iron(MID, PLATE + 14, bay.z0));
    // Carve 4 wide skylight glazing bays in each vertical sawtooth face & seat glassPanes flush
    for (const wx of [A + 18, A + 46, B - 46, B - 18]) {
      g.clearBox(wx - 10, PLATE + 4, bay.z0 - 1, wx + 9, PLATE + SAW_HEIGHT - 3, bay.z0 + 3);
      glassPanes.push(
        Object.freeze({
          position: Object.freeze([toLocalX(wx), toLocalY(PLATE + 4 + (SAW_HEIGHT - 6) * 0.5), toLocalZ(bay.z0 + 1)]),
          size: Object.freeze([+(20 * VS).toFixed(4), +((SAW_HEIGHT - 6) * VS).toFixed(4)]),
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
      g.box(A - 2, ry - 1, rz, B + 2, ry + 1, rz, pal.verdigris(MID, ry, rz));
      // Solid West & East gable triangular endwalls closing each sawtooth bay
      g.box(A, PLATE, rz, A + 2, ry, rz, pal.ashlar(A, ry, rz));
      g.box(B - 2, PLATE, rz, B, ry, rz, pal.ashlar(B, ry, rz));
    }
    // Copper ridge flashing at sawtooth crest
    g.box(A - 2, PLATE + SAW_HEIGHT + 1, bay.z0, B + 2, PLATE + SAW_HEIGHT + 2, bay.z0 + 2, pal.copper(MID, PLATE + SAW_HEIGHT + 1, bay.z0));
  }
  // Exposed interior riveted iron-and-copper ceiling tie trusses spanning A..B at y = PLATE - 1
  for (const tz of [C + 33, C + 66]) {
    g.box(A + 2, PLATE - 2, tz - 1, B - 2, PLATE, tz + 1, pal.copper(MID, PLATE - 1, tz));
  }

  // 5. Asymmetric East (+X) Verdigris-Roofed Brass-Cogwheel Annex Ear-Hall (x = B..180, z = C+18..D-18)
  const EX1 = 180;
  const EZ0 = C + 18; // 42
  const EZ1 = D - 18; // 106
  g.box(B, 0, EZ0 - 2, EX1 + 2, 1, EZ1 + 2, pal.granite(166, 0, MID_Z));
  g.box(B, 2, EZ0, EX1, 56, EZ1, pal.firebrick(166, 28, MID_Z));
  g.clearBox(B - 2, FLOOR1_TOP, EZ0 + 4, EX1 - 4, 52, EZ1 - 4);
  // Sloped verdigris lean-to roof over East annex (bonded into East wall at B)
  for (let s = 0; s <= EX1 - B + 2; s += 1) {
    const rx = B + s;
    const ry = 70 - Math.floor((s / (EX1 - B + 2)) * 14);
    g.box(rx, ry, EZ0 - 2, rx, ry + 1, EZ1 + 2, pal.verdigris(rx, ry, MID_Z));
    g.box(rx, 56, EZ0, rx, ry, EZ0 + 2, pal.ashlar(rx, ry, EZ0));
    g.box(rx, 56, EZ1 - 2, rx, ry, EZ1, pal.ashlar(rx, ry, EZ1));
  }
  // Dry-masonry blueprint rinsing stone trough inside East annex courtyard side (zero static water voxels)
  g.box(EX1 - 12, 0, EZ1 + 3, EX1 - 2, 8, EZ1 + 13, pal.granite(EX1 - 7, 4, EZ1 + 8));
  g.clearBox(EX1 - 10, 3, EZ1 + 5, EX1 - 4, 8, EZ1 + 11);

  // Kinetic Submesh 1: Aged-Brass Escapement Cogwheel (`drafting_hall_escapement_gear`) on East annex wall
  const gx = EX1 + 3; // 183
  const gy = 30;
  const gz = MID_Z;
  // Static iron drive shaft protruding from East annex wall (x = EX1..gx - 1)
  g.box(EX1 - 1, gy - 2, gz - 2, gx - 1, gy + 2, gz + 2, pal.iron(EX1 + 1, gy, gz));
  // Movable brass cogwheel hub, spokes, rim & gear teeth (touches shaft at gx - 1 -> zero detached cells)
  g.box(gx - 1, gy - 3, gz - 3, gx + 1, gy + 3, gz + 3, pal.brass(gx, gy, gz), GEAR_NODE);
  g.box(gx, gy - 11, gz - 1, gx, gy + 11, gz + 1, pal.iron(gx, gy, gz), GEAR_NODE);
  g.box(gx, gy - 1, gz - 11, gx, gy + 1, gz + 11, pal.iron(gx, gy, gz), GEAR_NODE);
  g.box(gx - 1, gy + 10, gz - 6, gx + 1, gy + 12, gz + 6, pal.brass(gx, gy + 11, gz), GEAR_NODE);
  g.box(gx - 1, gy - 12, gz - 6, gx + 1, gy - 10, gz + 6, pal.brass(gx, gy - 11, gz), GEAR_NODE);
  g.box(gx - 1, gy - 6, gz + 10, gx + 1, gy + 6, gz + 12, pal.brass(gx, gy, gz + 11), GEAR_NODE);
  g.box(gx - 1, gy - 6, gz - 12, gx + 1, gy + 6, gz - 10, pal.brass(gx, gy, gz - 11), GEAR_NODE);
  for (const sy of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let k = 0; k < 5; k += 1) {
        const py = gy + sy * (10 - k);
        const pz = gz + sz * (6 + k);
        g.box(gx - 1, py - 1, pz - 1, gx + 1, py + 1, pz + 1, pal.brass(gx, py, pz), GEAR_NODE);
      }
    }
  }

  // 6. West (-X) Riveted Cast-Iron & Firebrick Heating Stove Chimney with Uninterrupted Hollow Flue
  const WX0 = 14;
  g.box(WX0, 0, MID_Z - 9, A, 46, MID_Z + 9, pal.firebrick(20, 22, MID_Z));
  g.box(WX0 + 2, 47, MID_Z - 7, A, 96, MID_Z + 7, pal.firebrick(21, 70, MID_Z));
  g.box(WX0 + 3, 97, MID_Z - 6, A, 134, MID_Z + 6, pal.iron(22, 114, MID_Z));
  // Iron reinforcement bands & chimney crown
  for (const by of [32, 64, 96, 128]) {
    g.box(WX0 + 1, by, MID_Z - 8, A, by + 1, MID_Z + 8, pal.brass(20, by, MID_Z));
  }
  g.box(WX0 + 2, 132, MID_Z - 7, A, 134, MID_Z + 7, pal.iron(22, 133, MID_Z));
  // True continuous hollow vertical through-flue (zero static fire/smoke)
  g.clearBox(WX0 + 6, 8, MID_Z - 2, A - 4, 135, MID_Z + 2);

  // 7. Main South Drafting Portal (2.24m x 2.72m) & North Secondary Portal (1.60m x 2.40m)
  const dx0 = MID - Math.floor(DOOR_W_CELLS / 2); // 76
  const dx1 = MID + Math.floor(DOOR_W_CELLS / 2) - 1; // 103
  const dy1 = FLOOR1_TOP + DOOR_H_CELLS - 1; // 35
  // Grounded granite approach landing at y = 0..1
  g.box(dx0 - 6, 0, D + 1, dx1 + 6, 1, D + 9, pal.granite(MID, 0, D + 5));
  // Riveted iron & brass portal arch surround
  g.box(dx0 - 4, 0, D + 1, dx0 - 1, dy1 + 5, D + 4, pal.iron(dx0, 16, D + 2));
  g.box(dx1 + 1, 0, D + 1, dx1 + 4, dy1 + 5, D + 4, pal.iron(dx1, 16, D + 2));
  g.box(dx0 - 5, dy1 + 1, D + 1, dx1 + 5, dy1 + 5, D + 4, pal.iron(MID, dy1 + 3, D + 2));
  g.box(dx0 - 3, dy1 + 2, D + 4, dx1 + 3, dy1 + 4, D + 5, pal.brass(MID, dy1 + 3, D + 4));
  // Unobstructed through-wall portal cutout
  g.clearBox(dx0, FLOOR1_TOP, D - 5, dx1, dy1, D + 9);

  // North secondary courtyard portal
  const rx0 = MID - Math.floor(REAR_DOOR_W_CELLS / 2);
  const rx1 = MID + Math.floor(REAR_DOOR_W_CELLS / 2) - 1;
  const ry1 = FLOOR1_TOP + REAR_DOOR_H_CELLS - 1;
  g.box(rx0 - 4, 0, C - 7, rx1 + 4, 1, C - 1, pal.granite(MID, 0, C - 4));
  g.box(rx0 - 3, 0, C - 3, rx0 - 1, ry1 + 4, C - 1, pal.iron(rx0, 14, C - 2));
  g.box(rx1 + 1, 0, C - 3, rx1 + 3, ry1 + 4, C - 1, pal.iron(rx1, 14, C - 2));
  g.box(rx0 - 4, ry1 + 1, C - 3, rx1 + 4, ry1 + 4, C - 1, pal.iron(MID, ry1 + 2, C - 2));
  g.clearBox(rx0, FLOOR1_TOP, C - 7, rx1, ry1, C + 5);

  // Survey charter brass plaque on South wall west of main portal
  g.box(MID - 25, FLOOR1_TOP + 14, D + 1, MID - 19, FLOOR1_TOP + 22, D + 2, pal.brass(MID - 22, 18, D + 2));

  // 8. Through-Wall Recessed Windows (`rotation: [rx, ry, rz]`, numeric `tint`, zero `axis`)
  const carveWindowNS = (cx, wy0, wCells, hCells, zWall, isSouth) => {
    const hw = Math.floor(wCells / 2);
    const x0 = cx - hw;
    const x1 = cx + hw - 1;
    const y1 = wy0 + hCells - 1;
    g.box(x0 - 1, wy0 - 2, isSouth ? zWall : zWall - 2, x1 + 1, wy0 - 1, isSouth ? zWall + 2 : zWall, pal.iron(cx, wy0, zWall));
    g.box(x0 - 1, y1 + 1, isSouth ? zWall : zWall - 2, x1 + 1, y1 + 2, isSouth ? zWall + 2 : zWall, pal.copper(cx, y1 + 1, zWall));
    g.clearBox(x0, wy0, zWall - 3, x1, y1, zWall + 3);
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
    g.box(isEast ? xWall : xWall - 2, wy0 - 2, z0 - 1, isEast ? xWall + 2 : xWall, wy0 - 1, z1 + 1, pal.iron(xWall, wy0, cz));
    g.box(isEast ? xWall : xWall - 2, y1 + 1, z0 - 1, isEast ? xWall + 2 : xWall, y1 + 2, z1 + 1, pal.copper(xWall, y1 + 1, cz));
    g.clearBox(xWall - 3, wy0, z0, xWall + 3, y1, z1);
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
  for (const wx of [A + 15, A + 38, B - 38, B - 15]) {
    carveWindowNS(wx, FLOOR1_TOP + 12, 10, 16, D, true);
  }
  for (const wx of [A + 15, A + 38, MID, B - 38, B - 15]) {
    carveWindowNS(wx, FLOOR2_TOP + 10, 10, 18, D, true);
  }
  // North windows (1F flanking rear portal + 2F across facade)
  for (const wx of [A + 15, B - 15]) {
    carveWindowNS(wx, FLOOR1_TOP + 12, 10, 16, C, false);
  }
  for (const wx of [A + 15, MID - 24, MID + 24, B - 15]) {
    carveWindowNS(wx, FLOOR2_TOP + 10, 10, 18, C, false);
  }
  // West windows (flanking stove chimney on 1F & 2F)
  for (const wz of [C + 16, D - 16]) {
    carveWindowEW(wz, FLOOR1_TOP + 12, 10, 16, A, false);
    carveWindowEW(wz, FLOOR2_TOP + 10, 10, 18, A, false);
  }

  // 9. Real Voxel Iron Banner Crossbars & Wall Brackets Supporting All 4 `clothParts`
  for (const bx of [A + 30, B - 30]) {
    g.box(bx - 5, FLOOR2_TOP + 34, D + 4, bx + 5, FLOOR2_TOP + 35, D + 5, pal.iron(bx, FLOOR2_TOP + 34, D + 4));
    g.box(bx - 4, FLOOR2_TOP + 34, D, bx - 4, FLOOR2_TOP + 35, D + 4, pal.iron(bx - 4, FLOOR2_TOP + 34, D + 2));
    g.box(bx + 4, FLOOR2_TOP + 34, D, bx + 4, FLOOR2_TOP + 35, D + 4, pal.iron(bx + 4, FLOOR2_TOP + 34, D + 2));

    g.box(bx - 5, FLOOR2_TOP + 34, C - 5, bx + 5, FLOOR2_TOP + 35, C - 4, pal.iron(bx, FLOOR2_TOP + 34, C - 4));
    g.box(bx - 4, FLOOR2_TOP + 34, C - 4, bx - 4, FLOOR2_TOP + 35, C, pal.iron(bx - 4, FLOOR2_TOP + 34, C - 2));
    g.box(bx + 4, FLOOR2_TOP + 34, C - 4, bx + 4, FLOOR2_TOP + 35, C, pal.iron(bx + 4, FLOOR2_TOP + 34, C - 2));
  }

  // 10. Kinetic Submeshes 2 & 3 (100% bonded to static brackets/masts -> zero detached cells)
  // Kinetic 2: Cantilevered Aged-Brass Vernier Caliper Signpost (`drafting_hall_caliper_sign`) on South pilaster MID + 20
  const sgx = MID + 20;
  const sgy = FLOOR1_TOP + 34;
  // Static iron bracket arm protruding from South pilaster (z = D..D + 11)
  g.box(sgx - 1, sgy, D + 1, sgx + 1, sgy + 1, D + 11, pal.iron(sgx, sgy, D + 6));
  g.box(sgx - 1, sgy - 4, D + 1, sgx + 1, sgy, D + 3, pal.iron(sgx, sgy - 2, D + 2));
  // Movable brass vernier caliper sign hanging from iron arm (touches sgy -> zero detached cells)
  g.box(sgx, sgy - 2, D + 5, sgx, sgy, D + 5, pal.iron(sgx, sgy - 1, D + 5), SIGN_NODE);
  g.box(sgx, sgy - 2, D + 10, sgx, sgy, D + 10, pal.iron(sgx, sgy - 1, D + 10), SIGN_NODE);
  g.box(sgx - 1, sgy - 9, D + 4, sgx + 1, sgy - 3, D + 11, pal.brass(sgx, sgy - 6, D + 8), SIGN_NODE);
  g.box(sgx - 1, sgy - 7, D + 6, sgx + 1, sgy - 5, D + 9, pal.iron(sgx, sgy - 6, D + 8), SIGN_NODE);

  // Kinetic 3: Rooftop Brass Anemometer / Louver Vane (`drafting_hall_louver_vane`) atop central sawtooth crest
  const vz = sawBays[1].z0 + 1;
  const vyBase = PLATE + SAW_HEIGHT + 2; // 114
  // Static iron mast rising from central sawtooth copper ridge
  g.box(MID, vyBase, vz, MID, vyBase + 4, vz, pal.iron(MID, vyBase + 2, vz));
  // Movable brass anemometer cross-arm & vane seated on mast (touches vyBase + 4 -> zero detached cells)
  g.box(MID, vyBase + 4, vz, MID, vyBase + 8, vz, pal.brass(MID, vyBase + 6, vz), VANE_NODE);
  g.box(MID - 5, vyBase + 6, vz, MID + 5, vyBase + 7, vz, pal.brass(MID, vyBase + 6, vz), VANE_NODE);
  g.box(MID, vyBase + 6, vz - 5, MID, vyBase + 7, vz + 5, pal.brass(MID, vyBase + 6, vz), VANE_NODE);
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    granite: makeMasonry(0x45494f, 0x5c6169),
    firebrick: makeMasonry(0x8a4836, 0xa35a44),
    ashlar: makeMasonry(0xc8bfb0, 0xdcd4c6),
    walnut: makeTimber(0x5c3c24),
    verdigris: makeMasonry(0x4d7e73, 0x62998c),
    iron: makeMetal(0x363b42),
    copper: makeMetal(0xb5653b),
    brass: makeMetal(0xc9963e),
  };

  const glassPanes = [];
  buildDraftingHall(g, pal, glassPanes);

  // 4 Expedition Survey Banners hung directly beneath real voxel iron crossbars
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 30), toLocalY(FLOOR2_TOP + 22), toLocalZ(D + 4.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x254b6e,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 30), toLocalY(FLOOR2_TOP + 22), toLocalZ(D + 4.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x254b6e,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + 30), toLocalY(FLOOR2_TOP + 22), toLocalZ(C - 4.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0x8f4e28,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 30), toLocalY(FLOOR2_TOP + 22), toLocalZ(C - 4.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0x8f4e28,
      pin: 'top',
      amplitude: 0.09,
      phase: 2.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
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
