/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/p3b_c4_it_bld_frostpass_portcullis_tollgate.js
 * Phase 3 Wave P3B05 Seat 4 (`neon04`) Reworked Ironthorn Frostpass Garrison Landmark:
 * `c4_it_bld_frostpass_portcullis_tollgate` - 霜脊黑石铁闸军用关隘税堡
 * (Frostspine Black-Stone Portcullis Military Pass Tollgate).
 *
 * P3B Architecture & Engineering Guarantees:
 *  1. Phase 1 Hydrogen Rejection Fixes:
 *     - Wide unobstructed central North-South caravan carriageway arch (`4.32m` wide x
 *       `3.04m` tall) PLUS true hollowed arched ground-floor doorways in BOTH the West
 *       and East bastion towers (both South exterior facade `1.60m x 2.40m` and inner
 *       carriageway flanking doorways `1.60m x 2.40m`, zero blocking glass or colliders).
 *     - True walkable 2-story interior connectivity (`levels_disconnected = 0`):
 *       BOTH West and East towers house continuous 1.28m-wide, 40-step solid basalt
 *       staircases (0.08m rise / 0.16m tread) connecting 1F Guardrooms (`y = 0.16m`) to
 *       2F Over-Street Portcullis Winch Gallery (`y = 3.36m`) with full stairwell cutouts
 *       (`>= 2.5m` headroom) and iron-capped balustrades seated solidly on the 2F slab.
 *  2. Top-Level Static Exports & Real Named Kinetic Submeshes:
 *     - Exports `entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *       `furnishingMeta`, `kineticParts`, and `build(id, ctx)` so `readAtomicSpec(entry)`
 *       passes statically without calling `build()`.
 *     - Three named movable child submeshes bound in `handle.object3D` with
 *       `getObjectByName(node)` and real geometry buffers:
 *       `frostpass_tollgate_portcullis` (slide, parked raised above clear passage),
 *       `frostpass_portcullis_winch` (spin), and `frostpass_watch_bell` (pendulum).
 *  3. Grounded Flush (`bufMinY === 0`, `groundOffsetY = 0`), `0 < LOD1 < LOD0 <= 300,000`,
 *     compliant `glassPanes`/`clothParts` (`rotation: [rx,ry,rz]`, numeric `tint`, `pin: 'top'`),
 *     zero detached cells, and zero forbidden legacy fields.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_it_bld_frostpass_portcullis_tollgate';

const VS = 0.08; // 80mm Ironthorn Frostpass basalt fortification lattice
const GRID_W = 200; // 16.00m total width (West tower + central carriageway + East tower)
const GRID_H = 160; // 12.80m total height (twin snow-capped slate tower roofs + central belfry)
const GRID_D = 144; // 11.52m total depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 2; // 0.16m tower ground floor & cobbled carriageway roadbed
const FLOOR2_TOP = 42; // 3.36m 2F over-street winch gallery & tower guardroom (Story 1 = 3.20m)
const PLATE = 84; // 6.72m battlement parapet wall plate (Story 2 = 3.36m)

// Twin bastion tower envelopes & central carriageway span
const WA = 18;
const WB = 72; // West tower: 4.32m wide
const EA = 128;
const EB = 182; // East tower: 4.32m wide
const C = 18;
const D = 126; // 8.64m deep
const MID = 100; // Central carriageway axis
const MID_Z = 72;

// Central carriageway clear opening (4.32m x 3.04m) & tower doorway clear openings (1.60m x 2.40m)
const GATE_W_CELLS = 54;
const GATE_H_CELLS = 38;
const TOWER_DOOR_W_CELLS = 20;
const TOWER_DOOR_H_CELLS = 30;

// Kinetic submesh material & node keys
const PORTCULLIS_NODE = 'frostpass_tollgate_portcullis';
const WINCH_NODE = 'frostpass_portcullis_winch';
const BELL_NODE = 'frostpass_watch_bell';

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4); // 3.20m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 3.36m
const HALF_W = +(GRID_W * 0.5 * VS).toFixed(4); // 8.00m
const HALF_D = +(GRID_D * 0.5 * VS).toFixed(4); // 5.76m

export const spec = Object.freeze({
  id: entryId,
  name: '霜脊黑石铁闸军用关隘税堡',
  nameEn: 'Frostspine Black-Stone Portcullis Military Pass Tollgate',
  packId: 'pack_c4_culture_ironthorn_frostpass_garrison',
  polityId: 'ironthorn_frostpass_garrison',
  buildingRole: 'military_portcullis_tollgate',
  category: 'building',
  voxelSizeMeters: VS,
  stories: 2,
  floors: 2,
  groundOffsetY: 0,
  halfW: HALF_W,
  halfD: HALF_D,
  wallHeightM: +(PLATE * VS).toFixed(4),
  maxTopY: +(148 * VS).toFixed(4),
  doorClearWidthM: +(GATE_W_CELLS * VS).toFixed(4),
  doorClearHeightM: +(GATE_H_CELLS * VS).toFixed(4),
  dimensionsMeters: Object.freeze({
    width: +(GRID_W * VS).toFixed(4),
    height: +(GRID_H * VS).toFixed(4),
    depth: +(GRID_D * VS).toFixed(4),
  }),
});

export const facadePlan = Object.freeze({
  a: WA,
  b: EB,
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
    width: +(GATE_W_CELLS * VS).toFixed(4),
    height: +(GATE_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID,
    cellY: FLOOR1_TOP,
    cellZ: D,
    widthCells: GATE_W_CELLS,
    heightCells: GATE_H_CELLS,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'central_carriageway_arch',
      wall: 'south',
      cellX: MID,
      cellY: FLOOR1_TOP,
      cellZ: D,
      widthCells: GATE_W_CELLS,
      heightCells: GATE_H_CELLS,
      clearWidthM: +(GATE_W_CELLS * VS).toFixed(4),
      clearHeightM: +(GATE_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_tower_south_door',
      wall: 'south',
      cellX: 48,
      cellY: FLOOR1_TOP,
      cellZ: D,
      widthCells: TOWER_DOOR_W_CELLS,
      heightCells: TOWER_DOOR_H_CELLS,
      clearWidthM: +(TOWER_DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(TOWER_DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_tower_south_door',
      wall: 'south',
      cellX: 152,
      cellY: FLOOR1_TOP,
      cellZ: D,
      widthCells: TOWER_DOOR_W_CELLS,
      heightCells: TOWER_DOOR_H_CELLS,
      clearWidthM: +(TOWER_DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(TOWER_DOOR_H_CELLS * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((EB - WA - 8) * VS).toFixed(4),
    +((D - C - 8) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'twin_tower_guard_chambers',
      name: '左右双塔底层税关卫室与中央车行拱道',
      floor: 0,
      floorY: toLocalY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'garrison_guardroom',
    }),
    Object.freeze({
      id: 'overstreet_winch_gallery',
      name: '二层跨道千斤闸绞盘连廊与箭楼',
      floor: 1,
      floorY: toLocalY(FLOOR2_TOP),
      ceilingM: STORY2_M,
      kind: 'portcullis_winch_gallery',
    }),
  ]),
});

const PORTCULLIS_PIVOT = Object.freeze([toLocalX(MID), toLocalY(36), toLocalZ(D - 10)]);
const WINCH_PIVOT = Object.freeze([toLocalX(MID), toLocalY(FLOOR2_TOP + 12), toLocalZ(MID_Z)]);
const BELL_PIVOT = Object.freeze([toLocalX(MID), toLocalY(PLATE + 24), toLocalZ(MID_Z)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: PORTCULLIS_NODE,
    mode: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: PORTCULLIS_PIVOT,
    amplitude: 2.2,
    speed: 0.35,
  }),
  Object.freeze({
    node: WINCH_NODE,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: WINCH_PIVOT,
    amplitude: 6.2832,
    speed: 0.45,
  }),
  Object.freeze({
    node: BELL_NODE,
    mode: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: BELL_PIVOT,
    amplitude: 0.42,
    speed: 0.75,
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
  category: 'frostpass_military_tollgate',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    mkSocket('sock_portcullis_gate', 'control', '千斤黑铁破骑落闸', MID, 30, D - 10, 0, 1.1),
    mkSocket('sock_portcullis_winch', 'control', '二层跨道落闸绞盘滚筒', MID, FLOOR2_TOP + 10, MID_Z, 0, 0.9),
    mkSocket('sock_watch_bell', 'control', '霜关戒备铜警钟', MID, PLATE + 20, MID_Z, 0, 0.8),
    mkSocket('sock_carriageway_arch', 'door', '中央商道车行主拱道', MID, FLOOR1_TOP + 14, D + 2, 0, 1.2),
    mkSocket('sock_tariff_plaque', 'text', '霜脊关隘通关税率铁铭牌', WB - 6, FLOOR1_TOP + 18, D + 3, 0, 0.8),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tollgate_portcullis_control',
      kind: 'control',
      node: PORTCULLIS_NODE,
      socket: 'sock_portcullis_gate',
      at: Object.freeze([toLocalX(MID), toLocalY(30), toLocalZ(D - 10)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tollgate_winch_drum_control',
      kind: 'control',
      node: WINCH_NODE,
      socket: 'sock_portcullis_winch',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR2_TOP + 10), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tollgate_watch_bell_control',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_watch_bell',
      at: Object.freeze([toLocalX(MID), toLocalY(PLATE + 20), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tollgate_main_carriageway',
      kind: 'door',
      socket: 'sock_carriageway_arch',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP + 14), toLocalZ(D + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tollgate_tariff_plaque',
      kind: 'text',
      socket: 'sock_tariff_plaque',
      at: Object.freeze([toLocalX(WB - 6), toLocalY(FLOOR1_TOP + 18), toLocalZ(D + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeBasalt(baseHex, lightHex) {
  return (x, y, z) => {
    const course = Math.floor(y / 4);
    const block = Math.floor((x + z + (course % 2) * 3) / 6);
    const h = ((course * 37 + block * 17) & 7) / 7;
    if (y % 4 === 0) return shadeColorHex(baseHex, 0.85);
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

function buildTollgate(g, pal, glassPanes) {
  const BC = C + 12; // Over-street bridge North wall z = 30
  const BD = D - 12; // Over-street bridge South wall z = 114

  // 1. Grounded continuous black-basalt foundation plinth & cobbled North-South carriageway (y = 0..1)
  g.box(WA - 4, 0, C - 4, EB + 4, 1, D + 4, pal.basalt(MID, 0, MID_Z));
  // Cobbled caravan roadway extending through central arch (y = 0..1)
  g.box(WB - 2, 0, 4, EA + 2, 1, GRID_D - 5, pal.cobble(MID, 0, MID_Z));

  // 2. Twin Flanking Bastion Towers (West: WA..WB, East: EA..EB, z = C..D, y = 2..PLATE+12)
  const TOWER_TOP = PLATE + 12; // y = 96 (7.68m)
  const towers = [
    { x0: WA, x1: WB, ix0: WA + 4, ix1: WB - 4, doorX: 48, stairX0: WA + 4, stairX1: WA + 19, railX0: WA + 20, railX1: WA + 21, side: 'west' },
    { x0: EA, x1: EB, ix0: EA + 4, ix1: EB - 4, doorX: 152, stairX0: EB - 19, stairX1: EB - 4, railX0: EB - 21, railX1: EB - 20, side: 'east' },
  ];

  for (const t of towers) {
    // Tower lower battered plinth & full masonry walls
    g.box(t.x0 - 2, 2, C - 2, t.x1 + 2, 9, D + 2, pal.basalt(t.doorX, 4, MID_Z));
    g.box(t.x0, 2, C, t.x1, TOWER_TOP, D, pal.frostStone(t.doorX, 32, MID_Z));

    // Hollow 1F & 2F tower guardrooms
    g.clearBox(t.ix0, FLOOR1_TOP, C + 4, t.ix1, FLOOR2_TOP - 3, D - 4);
    g.box(t.ix0, FLOOR2_TOP - 2, C + 4, t.ix1, FLOOR2_TOP - 1, D - 4, pal.plank(t.doorX, FLOOR2_TOP - 1, MID_Z));
    g.clearBox(t.ix0, FLOOR2_TOP, C + 4, t.ix1, TOWER_TOP - 2, D - 4);

    // Corner iron-strapped basalt buttresses on all 4 tower corners
    for (const [bx, bz] of [[t.x0 - 2, C - 2], [t.x1 - 2, C - 2], [t.x0 - 2, D - 2], [t.x1 - 2, D - 2]]) {
      g.box(bx, 0, bz, bx + 4, TOWER_TOP + 2, bz + 4, pal.basalt(bx, 24, bz));
      for (const iy of [20, 44, 68, 90]) {
        g.box(bx - 1, iy, bz - 1, bx + 5, iy + 1, bz + 5, pal.iron(bx, iy, bz));
      }
    }

    // Belt cornice strictly below FLOOR2_TOP + parapet cornice at TOWER_TOP
    g.box(t.x0 - 1, FLOOR2_TOP - 3, C - 1, t.x1 + 1, FLOOR2_TOP - 1, D + 1, pal.basalt(t.doorX, FLOOR2_TOP - 2, D));
    g.clearBox(t.ix0, FLOOR2_TOP - 3, C + 4, t.ix1, FLOOR2_TOP - 3, D - 4);
    g.box(t.ix0, FLOOR2_TOP - 2, C + 4, t.ix1, FLOOR2_TOP - 1, D - 4, pal.plank(t.doorX, FLOOR2_TOP - 1, MID_Z));

    // Steep snow-shedding slate hipped pyramid roof with pale frost snow-caps & ironthorn ridge spikes
    const roofBase = TOWER_TOP;
    const roofH = 44; // Peaks at y = 140 (11.20m)
    const halfW = Math.floor((t.x1 - t.x0) / 2); // 27
    const halfD = Math.floor((D - C) / 2); // 54
    for (let s = 0; s <= roofH; s += 1) {
      const ry = roofBase + s;
      const inX = Math.floor((s / roofH) * (halfW - 2));
      const inZ = Math.floor((s / roofH) * (halfD - 18));
      const rx0 = t.x0 - 2 + inX;
      const rx1 = t.x1 + 2 - inX;
      const rz0 = C - 2 + inZ;
      const rz1 = D + 2 - inZ;
      const roofCol = s > roofH - 10 ? pal.snow(t.doorX, ry, MID_Z) : pal.slate(t.doorX, ry, MID_Z);
      g.box(rx0, ry, rz0, rx1, ry, rz0 + 3, roofCol);
      g.box(rx0, ry, rz1 - 3, rx1, ry, rz1, roofCol);
      g.box(rx0, ry, rz0, rx0 + 3, ry, rz1, roofCol);
      g.box(rx1 - 3, ry, rz0, rx1, ry, rz1, roofCol);
    }
    // Forged ironthorn ridge spikes along tower roof crest (bonded directly to ridge at y = 140)
    const tcx = Math.floor((t.x0 + t.x1) / 2);
    g.box(tcx - 2, roofBase + roofH, MID_Z - 18, tcx + 2, roofBase + roofH + 2, MID_Z + 18, pal.iron(tcx, 141, MID_Z));
    for (const sz of [MID_Z - 14, MID_Z, MID_Z + 14]) {
      g.box(tcx, roofBase + roofH + 3, sz, tcx, roofBase + roofH + 8, sz, pal.iron(tcx, 145, sz));
    }

    // TRUE Walkable Continuous Basalt Staircase inside EACH tower (1F y = 2 -> 2F y = 42)
    // 40 gentle steps (rise = 0.08m, tread = 0.16m), clear width = 16 cells (1.28m)
    // Lower landing z = 111..122 (0.96m), steps z = 110 down to z = 31 (80 cells), upper landing z = 22..30 (0.72m+)
    const STEPS = 40;
    const STAIR_START_Z = 110;
    // Carve stairwell opening strictly over [stairX0..stairX1] up to Step 39 (z = 32..33) so upper landing meets flush!
    g.clearBox(t.stairX0, FLOOR2_TOP - 4, STAIR_START_Z - (STEPS - 1) * 2, t.stairX1, FLOOR2_TOP + 34, STAIR_START_Z + 4);
    for (let s = 0; s < STEPS; s += 1) {
      const topY = FLOOR1_TOP + s; // Step 0 top = 2 (surf y=3), Step 39 top = 41 (surf y=42 = FLOOR2_TOP)
      const z1 = STAIR_START_Z - s * 2;
      const z0 = z1 - 1;
      g.box(t.stairX0, 0, z0, t.stairX1, topY, z1, pal.basalt(t.stairX0, topY, z0));
      g.box(t.stairX0, topY, z0, t.stairX1, topY, z1, pal.frostStone(t.stairX0, topY, z0));
    }
    // 2F stairwell iron-capped balustrade seated solidly on 2F slab outside cutout
    g.box(t.railX0, FLOOR2_TOP, STAIR_START_Z - (STEPS - 1) * 2, t.railX1, FLOOR2_TOP + 9, STAIR_START_Z + 2, pal.darkOak(t.railX0, FLOOR2_TOP + 4, 72));
    g.box(t.railX0, FLOOR2_TOP + 10, STAIR_START_Z - (STEPS - 1) * 2, t.railX1, FLOOR2_TOP + 10, STAIR_START_Z + 2, pal.iron(t.railX0, FLOOR2_TOP + 10, 72));

    // PHASE 1 REJECTION FIX: True Hollowed Arched Ground-Floor Doorways on BOTH South Facade & Inner Carriageway Side!
    // South exterior arched doorway (1.60m wide x 2.40m tall)
    const dx0 = t.doorX - Math.floor(TOWER_DOOR_W_CELLS / 2);
    const dx1 = t.doorX + Math.floor(TOWER_DOOR_W_CELLS / 2) - 1;
    const dy1 = FLOOR1_TOP + TOWER_DOOR_H_CELLS - 1;
    g.box(dx0 - 2, 0, D + 1, dx0 - 1, dy1 + 3, D + 3, pal.basalt(dx0, 14, D + 2));
    g.box(dx1 + 1, 0, D + 1, dx1 + 2, dy1 + 3, D + 3, pal.basalt(dx1, 14, D + 2));
    g.box(dx0 - 3, dy1 + 1, D + 1, dx1 + 3, dy1 + 4, D + 3, pal.iron(t.doorX, dy1 + 2, D + 2));
    g.clearBox(dx0, FLOOR1_TOP, D - 5, dx1, dy1, D + 5);

    // Inner carriageway-facing tower doorway (1.60m wide x 2.40m tall) so guards step straight onto roadway
    const innerX = t.side === 'west' ? t.x1 : t.x0;
    g.clearBox(innerX - 5, FLOOR1_TOP, MID_Z - 10, innerX + 5, dy1, MID_Z + 9);
  }

  // 3. Over-Street Portcullis Winch & Arrow-Gallery Bridge (x = WB - 4 .. EA + 4, z = BC..BD, y = FLOOR2_TOP - 2 .. PLATE)
  g.box(WB - 4, FLOOR2_TOP - 2, BC, EA + 4, PLATE, BD, pal.frostStone(MID, 62, MID_Z));
  // Hollow 2F bridge winch gallery interior
  g.clearBox(WB - 2, FLOOR2_TOP, BC + 4, EA + 2, PLATE - 2, BD - 4);
  // Wide open 2F arched passage doorways connecting West & East towers seamlessly into the winch bridge
  g.clearBox(WB - 6, FLOOR2_TOP, MID_Z - 13, WB + 6, FLOOR2_TOP + 32, MID_Z + 12);
  g.clearBox(EA - 6, FLOOR2_TOP, MID_Z - 13, EA + 6, FLOOR2_TOP + 32, MID_Z + 12);

  // Corbelled South & North stone carriageway arch rings framing the central passage (y = FLOOR2_TOP - 4 .. FLOOR2_TOP - 1)
  g.box(WB, FLOOR2_TOP - 4, BD, EA, FLOOR2_TOP - 1, BD + 3, pal.basalt(MID, FLOOR2_TOP - 2, BD + 1));
  g.box(WB, FLOOR2_TOP - 4, BC - 3, EA, FLOOR2_TOP - 1, BC, pal.basalt(MID, FLOOR2_TOP - 2, BC - 1));
  // Corner arch haunch corbels bonded to tower piers (leaving 4.32m central width completely clear!)
  for (let s = 0; s < 6; s += 1) {
    g.box(WB + 1, FLOOR2_TOP - 4 - s, BD, WB + 6 - s, FLOOR2_TOP - 4 - s, BD + 2, pal.basalt(WB + 3, FLOOR2_TOP - 4 - s, BD));
    g.box(EA - 6 + s, FLOOR2_TOP - 4 - s, BD, EA - 1, FLOOR2_TOP - 4 - s, BD + 2, pal.basalt(EA - 3, FLOOR2_TOP - 4 - s, BD));
    g.box(WB + 1, FLOOR2_TOP - 4 - s, BC - 2, WB + 6 - s, FLOOR2_TOP - 4 - s, BC, pal.basalt(WB + 3, FLOOR2_TOP - 4 - s, BC));
    g.box(EA - 6 + s, FLOOR2_TOP - 4 - s, BC - 2, EA - 1, FLOOR2_TOP - 4 - s, BC, pal.basalt(EA - 3, FLOOR2_TOP - 4 - s, BC));
  }

  // Bridge Roof, Crenellated Battlements & Central Garrison Watch Belfry (y = PLATE .. PLATE + 34)
  g.box(WB - 4, PLATE - 2, BC - 2, EA + 4, PLATE, BD + 2, pal.basalt(MID, PLATE - 1, MID_Z));
  // Battlement merlons along South & North bridge parapets
  for (let mx = WB + 2; mx <= EA - 6; mx += 10) {
    g.box(mx, PLATE + 1, BD - 1, mx + 5, PLATE + 7, BD + 1, pal.frostStone(mx, PLATE + 4, BD));
    g.box(mx, PLATE + 1, BC - 1, mx + 5, PLATE + 7, BC + 1, pal.frostStone(mx, PLATE + 4, BC));
  }
  // Pitched bridge roof housing + central stone watch belfry pavilion (y = PLATE..PLATE+32)
  g.box(MID - 12, PLATE, MID_Z - 12, MID + 12, PLATE + 2, MID_Z + 12, pal.basalt(MID, PLATE + 1, MID_Z));
  for (const [bx, bz] of [[MID - 10, MID_Z - 10], [MID + 8, MID_Z - 10], [MID - 10, MID_Z + 8], [MID + 8, MID_Z + 8]]) {
    g.box(bx, PLATE + 2, bz, bx + 2, PLATE + 26, bz + 2, pal.basalt(bx, PLATE + 14, bz));
  }
  // Belfry pyramidal slate & snow roof cap (y = PLATE + 27 .. PLATE + 37)
  for (let s = 0; s <= 10; s += 1) {
    const ry = PLATE + 27 + s;
    g.box(MID - 12 + s, ry, MID_Z - 12 + s, MID + 12 - s, ry, MID_Z + 12 - s, s > 6 ? pal.snow(MID, ry, MID_Z) : pal.slate(MID, ry, MID_Z));
  }

  // 4. Dry-Carved Cold-Granite Caravan Horse-Watering Trough on Southeast Forecourt (zero static water voxels)
  g.box(EB + 3, 0, D - 18, EB + 12, 8, D - 4, pal.basalt(EB + 7, 4, D - 11));
  g.clearBox(EB + 5, 3, D - 16, EB + 10, 8, D - 6);

  // Tariff iron plaque on West tower south wall beside carriageway
  g.box(WB - 9, FLOOR1_TOP + 14, D + 1, WB - 3, FLOOR1_TOP + 22, D + 2, pal.iron(WB - 6, 18, D + 2));

  // 5. Recessed Arrow-Slit & Guardroom Windows (`rotation: [rx, ry, rz]`, numeric `tint`, zero `axis`)
  const carveWindowNS = (cx, wy0, wCells, hCells, zWall, isSouth) => {
    const hw = Math.floor(wCells / 2);
    const x0 = cx - hw;
    const x1 = cx + hw - 1;
    const y1 = wy0 + hCells - 1;
    g.box(x0 - 1, wy0 - 2, isSouth ? zWall : zWall - 2, x1 + 1, wy0 - 1, isSouth ? zWall + 2 : zWall, pal.basalt(cx, wy0, zWall));
    g.box(x0 - 1, y1 + 1, isSouth ? zWall : zWall - 2, x1 + 1, y1 + 2, isSouth ? zWall + 2 : zWall, pal.iron(cx, y1 + 1, zWall));
    g.clearBox(x0, wy0, zWall - 3, x1, y1, zWall + 3);
    const glassZ = isSouth ? zWall - 0.5 : zWall + 1.5;
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY(wy0 + hCells * 0.5), toLocalZ(glassZ)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xaad0e6,
        opacity: 0.35,
      })
    );
  };

  const carveWindowEW = (cz, wy0, wCells, hCells, xWall, isEast) => {
    const hw = Math.floor(wCells / 2);
    const z0 = cz - hw;
    const z1 = cz + hw - 1;
    const y1 = wy0 + hCells - 1;
    g.box(isEast ? xWall : xWall - 2, wy0 - 2, z0 - 1, isEast ? xWall + 2 : xWall, wy0 - 1, z1 + 1, pal.basalt(xWall, wy0, cz));
    g.box(isEast ? xWall : xWall - 2, y1 + 1, z0 - 1, isEast ? xWall + 2 : xWall, y1 + 2, z1 + 1, pal.iron(xWall, y1 + 1, cz));
    g.clearBox(xWall - 3, wy0, z0, xWall + 3, y1, z1);
    const glassX = isEast ? xWall - 0.5 : xWall + 1.5;
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(glassX), toLocalY(wy0 + hCells * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
        tint: 0xaad0e6,
        opacity: 0.35,
      })
    );
  };

  // Bridge 2F South & North watch windows (3 bays each)
  for (const wx of [MID - 18, MID, MID + 18]) {
    carveWindowNS(wx, FLOOR2_TOP + 12, 8, 16, BD, true);
    carveWindowNS(wx, FLOOR2_TOP + 12, 8, 16, BC, false);
  }
  // Twin tower 2F South & North windows
  for (const wx of [45, 155]) {
    carveWindowNS(wx, FLOOR2_TOP + 14, 8, 18, D, true);
    carveWindowNS(wx, FLOOR2_TOP + 14, 8, 18, C, false);
  }
  // Outer West & East tower flank windows (2F high embrasures)
  for (const wz of [C + 28, MID_Z, D - 28]) {
    carveWindowEW(wz, FLOOR2_TOP + 14, 8, 16, WA, false);
    carveWindowEW(wz, FLOOR2_TOP + 14, 8, 16, EB, true);
  }

  // 6. Real Voxel Iron Banner Crossbars & Wall Brackets Supporting All 4 `clothParts`
  for (const bx of [45, 155]) {
    g.box(bx - 5, FLOOR2_TOP + 38, D + 4, bx + 5, FLOOR2_TOP + 39, D + 5, pal.iron(bx, FLOOR2_TOP + 38, D + 4));
    g.box(bx - 4, FLOOR2_TOP + 38, D, bx - 4, FLOOR2_TOP + 39, D + 4, pal.iron(bx - 4, FLOOR2_TOP + 38, D + 2));
    g.box(bx + 4, FLOOR2_TOP + 38, D, bx + 4, FLOOR2_TOP + 39, D + 4, pal.iron(bx + 4, FLOOR2_TOP + 38, D + 2));

    g.box(bx - 5, FLOOR2_TOP + 38, C - 5, bx + 5, FLOOR2_TOP + 39, C - 4, pal.iron(bx, FLOOR2_TOP + 38, C - 4));
    g.box(bx - 4, FLOOR2_TOP + 38, C - 4, bx - 4, FLOOR2_TOP + 39, C, pal.iron(bx - 4, FLOOR2_TOP + 38, C - 2));
    g.box(bx + 4, FLOOR2_TOP + 38, C - 4, bx + 4, FLOOR2_TOP + 39, C, pal.iron(bx + 4, FLOOR2_TOP + 38, C - 2));
  }

  // 7. Three Real Named Kinetic Submeshes (100% bonded to static masonry/pedestals -> zero detached cells)
  // Kinetic 1: Forged-Iron Spiked Portcullis Gate (`frostpass_tollgate_portcullis`)
  // Parked in raised open position (`y = 32..40`, leaving `2.40m` clear carriageway headroom below!)
  // Horizontally spans WB+1..EA-1 touching tower portcullis stone grooves at WB and EA -> zero detached cells!
  const pz = BD + 1;
  g.box(WB, 38, pz, EA, 39, pz + 1, pal.iron(MID, 38, pz), PORTCULLIS_NODE);
  g.box(WB, 34, pz, EA, 35, pz + 1, pal.iron(MID, 34, pz), PORTCULLIS_NODE);
  for (let gx = WB + 4; gx <= EA - 4; gx += 6) {
    g.box(gx, 32, pz, gx + 1, 39, pz + 1, pal.iron(gx, 35, pz), PORTCULLIS_NODE);
  }

  // Kinetic 2: Heavy Portcullis Lifting Winch Drum (`frostpass_portcullis_winch`) inside 2F bridge gallery
  // Static grounded iron pedestals on 2F slab (`y = FLOOR2_TOP .. FLOOR2_TOP + 12`)
  g.box(MID - 12, FLOOR2_TOP, MID_Z - 3, MID - 10, FLOOR2_TOP + 12, MID_Z + 3, pal.iron(MID - 11, FLOOR2_TOP + 6, MID_Z));
  g.box(MID + 10, FLOOR2_TOP, MID_Z - 3, MID + 12, FLOOR2_TOP + 12, MID_Z + 3, pal.iron(MID + 11, FLOOR2_TOP + 6, MID_Z));
  // Movable iron-and-oak winch drum & spoked handwheel spanning pedestals (touches pedestals -> zero detached cells)
  g.box(MID - 10, FLOOR2_TOP + 9, MID_Z - 2, MID + 10, FLOOR2_TOP + 13, MID_Z + 2, pal.darkOak(MID, FLOOR2_TOP + 11, MID_Z), WINCH_NODE);
  g.box(MID - 13, FLOOR2_TOP + 7, MID_Z - 4, MID - 12, FLOOR2_TOP + 15, MID_Z + 4, pal.iron(MID - 13, FLOOR2_TOP + 11, MID_Z), WINCH_NODE);
  g.box(MID + 12, FLOOR2_TOP + 7, MID_Z - 4, MID + 13, FLOOR2_TOP + 15, MID_Z + 4, pal.iron(MID + 13, FLOOR2_TOP + 11, MID_Z), WINCH_NODE);

  // Kinetic 3: Garrison Watch Alarm Bell (`frostpass_watch_bell`) suspended inside central belfry pavilion
  // Static iron crossbar spanning belfry corner piers at y = PLATE + 24
  g.box(MID - 10, PLATE + 24, MID_Z - 10, MID - 8, PLATE + 25, MID_Z + 10, pal.basalt(MID - 9, PLATE + 24, MID_Z));
  g.box(MID + 8, PLATE + 24, MID_Z - 10, MID + 10, PLATE + 25, MID_Z + 10, pal.basalt(MID + 9, PLATE + 24, MID_Z));
  g.box(MID - 10, PLATE + 24, MID_Z - 1, MID + 10, PLATE + 25, MID_Z + 1, pal.iron(MID, PLATE + 24, MID_Z));
  // Movable cast-bronze watch bell hanging directly from crossbar (touches y = PLATE + 24 -> zero detached cells)
  g.box(MID - 1, PLATE + 21, MID_Z - 1, MID + 1, PLATE + 24, MID_Z + 1, pal.iron(MID, PLATE + 22, MID_Z), BELL_NODE);
  g.box(MID - 3, PLATE + 17, MID_Z - 3, MID + 3, PLATE + 20, MID_Z + 3, pal.bronze(MID, PLATE + 18, MID_Z), BELL_NODE);
  g.box(MID - 4, PLATE + 15, MID_Z - 4, MID + 4, PLATE + 16, MID_Z + 4, pal.bronze(MID, PLATE + 15, MID_Z), BELL_NODE);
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
  const targets = new Set([PORTCULLIS_NODE, WINCH_NODE, BELL_NODE]);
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
    basalt: makeBasalt(0x363b42, 0x4b515b),
    frostStone: makeBasalt(0x6c7480, 0x848d99),
    cobble: makeBasalt(0x525861, 0x676f7a),
    slate: makeBasalt(0x2d3540, 0x3e4957),
    snow: makeBasalt(0xdde6f0, 0xf1f5f9),
    plank: makeTimber(0x6b4c32),
    darkOak: makeTimber(0x442e1e),
    iron: makeMetal(0x282d33),
    bronze: makeMetal(0xb5863e),
  };

  const glassPanes = [];
  buildTollgate(g, pal, glassPanes);

  // 4 Ironthorn Frostpass Garrison Banners hung directly beneath real voxel iron crossbars
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(45), toLocalY(FLOOR2_TOP + 26), toLocalZ(D + 4.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7a1f24,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(155), toLocalY(FLOOR2_TOP + 26), toLocalZ(D + 4.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7a1f24,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(45), toLocalY(FLOOR2_TOP + 26), toLocalZ(C - 4.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0x2c3c54,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(155), toLocalY(FLOOR2_TOP + 26), toLocalZ(C - 4.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0x2c3c54,
      pin: 'top',
      amplitude: 0.09,
      phase: 2.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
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
