/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/p3b_c4_it_bld_frostpass_portcullis_tollgate.js
 * Phase 3 Wave P3B05 Seat 4 (`neon04`) Reworked Ironthorn Frostpass Garrison Landmark
 * (Unified Variant B 0.0625m Architectural Relief Upgrade):
 * `c4_it_bld_frostpass_portcullis_tollgate` - 霜脊黑石铁闸军用关隘税堡
 * (Frostspine Black-Stone Portcullis Military Pass Tollgate).
 *
 * P3B + Unified Variant B Architecture & Engineering Guarantees (`VS = 0.0625m`):
 *  1. Wide unobstructed central North-South caravan carriageway arch (`4.375m` wide x
 *     `3.0625m` tall) PLUS true hollowed arched ground-floor doorways in BOTH the West
 *     and East bastion towers (both South exterior facade and inner carriageway flanking
 *     doorways), framed with `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`).
 *  2. True walkable 2-story interior connectivity (`levels_disconnected = 0`):
 *     BOTH West and East towers house continuous 1.25m-wide, 51-step solid basalt
 *     staircases (`0.0625m` rise / `0.125m` tread) connecting 1F Guardrooms (`y = 0.1875m`)
 *     to 2F Over-Street Portcullis Winch Gallery (`y = 3.375m`).
 *  3. Top-Level Static Exports & Real Named Kinetic Submeshes:
 *     `frostpass_tollgate_portcullis` (slide), `frostpass_portcullis_winch` (spin),
 *     and `frostpass_watch_bell` (pendulum).
 *  4. Per-voxel `paint()` surface craft across all basalt, froststone, slate, snow, oak,
 *     forged iron, and bronze surfaces.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_it_bld_frostpass_portcullis_tollgate';

const VS = 0.0625; // Unified 62.5mm Ironthorn Frostpass basalt fortification lattice
const GRID_W = 256; // 16.00m total width
const GRID_H = 206; // 12.875m total height
const GRID_D = 186; // 11.625m total depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 3; // 0.1875m tower ground floor & cobbled carriageway roadbed
const FLOOR2_TOP = 54; // 3.375m 2F over-street winch gallery & tower guardroom
const PLATE = 108; // 6.75m battlement parapet wall plate

// Twin bastion tower envelopes & central carriageway span
const WA = 23;
const WB = 92; // West tower
const EA = 164;
const EB = 233; // East tower
const C = 23;
const D = 161; // 8.625m deep
const MID = 128; // Central carriageway axis
const MID_Z = 92;

// Central carriageway clear opening (4.375m x 3.0625m) & tower doorway clear openings (1.625m x 2.375m)
const GATE_W_CELLS = 70;
const GATE_H_CELLS = 49;
const TOWER_DOOR_W_CELLS = 26;
const TOWER_DOOR_H_CELLS = 38;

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

const STORY1_M = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4); // 3.1875m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 3.375m
const HALF_W = +(GRID_W * 0.5 * VS).toFixed(4); // 8.00m
const HALF_D = +(GRID_D * 0.5 * VS).toFixed(4); // 5.8125m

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
  maxTopY: +(190 * VS).toFixed(4),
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
      cellX: 61,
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
      cellX: 195,
      cellY: FLOOR1_TOP,
      cellZ: D,
      widthCells: TOWER_DOOR_W_CELLS,
      heightCells: TOWER_DOOR_H_CELLS,
      clearWidthM: +(TOWER_DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(TOWER_DOOR_H_CELLS * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((EB - WA - 10) * VS).toFixed(4),
    +((D - C - 10) * VS).toFixed(4),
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

const PORTCULLIS_PIVOT = Object.freeze([toLocalX(MID), toLocalY(46), toLocalZ(D - 13)]);
const WINCH_PIVOT = Object.freeze([toLocalX(MID), toLocalY(FLOOR2_TOP + 15), toLocalZ(MID_Z)]);
const BELL_PIVOT = Object.freeze([toLocalX(MID), toLocalY(PLATE + 31), toLocalZ(MID_Z)]);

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
    mkSocket('sock_portcullis_gate', 'control', '千斤黑铁破骑落闸', MID, 38, D - 13, 0, 1.1),
    mkSocket('sock_portcullis_winch', 'control', '二层跨道落闸绞盘滚筒', MID, FLOOR2_TOP + 13, MID_Z, 0, 0.9),
    mkSocket('sock_watch_bell', 'control', '霜关戒备铜警钟', MID, PLATE + 26, MID_Z, 0, 0.8),
    mkSocket('sock_carriageway_arch', 'door', '中央商道车行主拱道', MID, FLOOR1_TOP + 18, D + 3, 0, 1.2),
    mkSocket('sock_tariff_plaque', 'text', '霜脊关隘通关税率铁铭牌', WB - 8, FLOOR1_TOP + 23, D + 4, 0, 0.8),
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
      at: Object.freeze([toLocalX(MID), toLocalY(38), toLocalZ(D - 13)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tollgate_winch_drum_control',
      kind: 'control',
      node: WINCH_NODE,
      socket: 'sock_portcullis_winch',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR2_TOP + 13), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tollgate_watch_bell_control',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_watch_bell',
      at: Object.freeze([toLocalX(MID), toLocalY(PLATE + 26), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tollgate_main_carriageway',
      kind: 'door',
      socket: 'sock_carriageway_arch',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP + 18), toLocalZ(D + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tollgate_tariff_plaque',
      kind: 'text',
      socket: 'sock_tariff_plaque',
      at: Object.freeze([toLocalX(WB - 8), toLocalY(FLOOR1_TOP + 23), toLocalZ(D + 4)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function buildTollgate(g, pal, glassPanes) {
  const BC = C + 15; // Over-street bridge North wall z = 38
  const BD = D - 15; // Over-street bridge South wall z = 146

  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', WA);
  const rightStamp = wallFrame(g, 'right', EB);
  const bridgeFrontStamp = wallFrame(g, 'front', BD);
  const bridgeRearStamp = wallFrame(g, 'rear', BC);

  // 1. Grounded continuous black-basalt foundation plinth & cobbled North-South carriageway (y = 0..2)
  g.box(WA - 4, 0, C - 4, EB + 4, 2, D + 4, pal.basalt, 'ashlar');
  g.box(WB - 3, 0, 6, EA + 3, 2, GRID_D - 7, pal.cobble, 'ashlar');

  // 2. Twin Flanking Bastion Towers (West: WA..WB, East: EA..EB, z = C..D, y = 3..TOWER_TOP)
  const TOWER_TOP = PLATE + 15; // y = 123 (7.6875m)
  const towers = [
    { x0: WA, x1: WB, ix0: WA + 5, ix1: WB - 5, doorX: 61, stairX0: WA + 5, stairX1: WA + 24, railX0: WA + 25, railX1: WA + 26, side: 'west' },
    { x0: EA, x1: EB, ix0: EA + 5, ix1: EB - 5, doorX: 195, stairX0: EB - 24, stairX1: EB - 5, railX0: EB - 26, railX1: EB - 25, side: 'east' },
  ];

  for (const t of towers) {
    // Tower lower battered plinth & full masonry walls
    g.box(t.x0 - 3, 3, C - 3, t.x1 + 3, 12, D + 3, pal.basalt, 'ashlar');
    g.box(t.x0, 3, C, t.x1, TOWER_TOP, D, pal.frostStone, 'ashlar');

    // Hollow 1F & 2F tower guardrooms
    g.clearBox(t.ix0, FLOOR1_TOP, C + 5, t.ix1, FLOOR2_TOP - 4, D - 5);
    g.box(t.ix0, FLOOR2_TOP - 3, C + 5, t.ix1, FLOOR2_TOP - 1, D - 5, pal.plank, 'timber');
    g.clearBox(t.ix0, FLOOR2_TOP, C + 5, t.ix1, TOWER_TOP - 3, D - 5);

    // Corner iron-strapped basalt buttresses on all 4 tower corners with alternating quoins
    for (const [bx, bz] of [[t.x0 - 3, C - 3], [t.x1 - 2, C - 3], [t.x0 - 3, D - 2], [t.x1 - 2, D - 2]]) {
      g.box(bx, 0, bz, bx + 5, TOWER_TOP + 2, bz + 5, pal.basalt, 'ashlar');
      for (const iy of [26, 56, 87, 115]) {
        g.box(bx - 1, iy, bz - 1, bx + 6, iy + 2, bz + 6, pal.iron, 'metal');
      }
    }

    // ArchitecturalRelief stepped pilasters on tower flank & rear walls
    const outerStamp = t.side === 'west' ? leftStamp : rightStamp;
    steppedPier(outerStamp, { center: C + 24, base: 0, spring: TOWER_TOP - 6, half: 3, stone: pal.basalt, trim: pal.iron });
    steppedPier(outerStamp, { center: D - 24, base: 0, spring: TOWER_TOP - 6, half: 3, stone: pal.basalt, trim: pal.iron });
    steppedPier(rearStamp, { center: t.doorX - 18, base: 0, spring: TOWER_TOP - 6, half: 2, stone: pal.basalt, trim: pal.iron });
    steppedPier(rearStamp, { center: t.doorX + 18, base: 0, spring: TOWER_TOP - 6, half: 2, stone: pal.basalt, trim: pal.iron });

    // Belt cornice strictly below FLOOR2_TOP + parapet eave corbels at TOWER_TOP
    g.box(t.x0 - 2, FLOOR2_TOP - 4, C - 2, t.x1 + 2, FLOOR2_TOP - 1, D + 2, pal.basalt, 'ashlar');
    g.clearBox(t.ix0, FLOOR2_TOP - 4, C + 5, t.ix1, FLOOR2_TOP - 4, D - 5);
    g.box(t.ix0, FLOOR2_TOP - 3, C + 5, t.ix1, FLOOR2_TOP - 1, D - 5, pal.plank, 'timber');
    g.box(t.x0 - 2, TOWER_TOP - 2, C - 2, t.x1 + 2, TOWER_TOP, D + 2, pal.basalt, 'ashlar');

    // Steep snow-shedding slate hipped pyramid roof with pale frost snow-caps & ironthorn ridge spikes
    const roofBase = TOWER_TOP;
    const roofH = 56; // Peaks at y = 179
    const halfW = Math.floor((t.x1 - t.x0) / 2); // 34
    const halfD = Math.floor((D - C) / 2); // 69
    for (let s = 0; s <= roofH; s += 1) {
      const ry = roofBase + s;
      const inX = Math.floor((s / roofH) * (halfW - 3));
      const inZ = Math.floor((s / roofH) * (halfD - 23));
      const rx0 = t.x0 - 3 + inX;
      const rx1 = t.x1 + 3 - inX;
      const rz0 = C - 3 + inZ;
      const rz1 = D + 3 - inZ;
      const roofCol = s > roofH - 13 ? pal.snow : pal.slate;
      g.box(rx0, ry, rz0, rx1, ry, rz0 + 4, roofCol, 'tile');
      g.box(rx0, ry, rz1 - 4, rx1, ry, rz1, roofCol, 'tile');
      g.box(rx0, ry, rz0, rx0 + 4, ry, rz1, roofCol, 'tile');
      g.box(rx1 - 4, ry, rz0, rx1, ry, rz1, roofCol, 'tile');
    }
    // Forged ironthorn ridge spikes along tower roof crest (peaks at y = 190 -> 11.9375m)
    const tcx = Math.floor((t.x0 + t.x1) / 2);
    g.box(tcx - 3, roofBase + roofH, MID_Z - 23, tcx + 3, roofBase + roofH + 3, MID_Z + 23, pal.iron, 'metal');
    for (const sz of [MID_Z - 18, MID_Z, MID_Z + 18]) {
      g.box(tcx, roofBase + roofH + 4, sz, tcx + 1, roofBase + roofH + 11, sz + 1, pal.iron, 'metal');
    }

    // TRUE Walkable Continuous Basalt Staircase inside EACH tower (1F y = 3 -> 2F y = 54)
    // 51 gentle steps (rise = 0.0625m, tread = 0.125m), clear width = 20 cells (1.25m)
    const STEPS = FLOOR2_TOP - FLOOR1_TOP; // 51
    const STAIR_START_Z = 141;
    g.clearBox(t.stairX0, FLOOR2_TOP - 5, STAIR_START_Z - (STEPS - 1) * 2, t.stairX1, FLOOR2_TOP + 42, STAIR_START_Z + 5);
    for (let s = 0; s < STEPS; s += 1) {
      const topY = FLOOR1_TOP + s;
      const z1 = STAIR_START_Z - s * 2;
      const z0 = z1 - 1;
      g.box(t.stairX0, 0, z0, t.stairX1, topY, z1, pal.basalt, 'ashlar');
      g.box(t.stairX0, topY, z0, t.stairX1, topY, z1, pal.frostStone, 'ashlar');
    }
    // 2F stairwell iron-capped balustrade seated solidly on 2F slab outside cutout
    g.box(t.railX0, FLOOR2_TOP, STAIR_START_Z - (STEPS - 1) * 2, t.railX1, FLOOR2_TOP + 12, STAIR_START_Z + 3, pal.darkOak, 'timber');
    g.box(t.railX0, FLOOR2_TOP + 13, STAIR_START_Z - (STEPS - 1) * 2, t.railX1, FLOOR2_TOP + 14, STAIR_START_Z + 3, pal.iron, 'metal');

    // True Hollowed Arched Ground-Floor Doorways on BOTH South Facade & Inner Carriageway Side
    const dx0 = t.doorX - Math.floor(TOWER_DOOR_W_CELLS / 2);
    const dx1 = t.doorX + Math.floor(TOWER_DOOR_W_CELLS / 2) - 1;
    const dy1 = FLOOR1_TOP + TOWER_DOOR_H_CELLS - 1;
    g.box(dx0 - 3, 0, D + 1, dx0 - 1, dy1 + 4, D + 4, pal.basalt, 'ashlar');
    g.box(dx1 + 1, 0, D + 1, dx1 + 3, dy1 + 4, D + 4, pal.basalt, 'ashlar');
    archRing(frontStamp, {
      center: t.doorX,
      spring: dy1 - 10,
      radius: 13,
      thickness: 3,
      depth: 3,
      stone: pal.basalt,
      joint: pal.iron,
      key: pal.bronze,
    });
    g.clearBox(dx0, FLOOR1_TOP, D - 6, dx1, dy1, D + 6);

    // Inner carriageway-facing tower doorway
    const innerX = t.side === 'west' ? t.x1 : t.x0;
    g.clearBox(innerX - 6, FLOOR1_TOP, MID_Z - 13, innerX + 6, dy1, MID_Z + 12);
  }

  // 3. Over-Street Portcullis Winch & Arrow-Gallery Bridge
  g.box(WB - 5, FLOOR2_TOP - 3, BC, EA + 5, PLATE, BD, pal.frostStone, 'ashlar');
  g.clearBox(WB - 3, FLOOR2_TOP, BC + 5, EA + 3, PLATE - 3, BD - 5);
  // Wide open 2F arched passage doorways connecting West & East towers seamlessly into the winch bridge
  g.clearBox(WB - 8, FLOOR2_TOP, MID_Z - 16, WB + 8, FLOOR2_TOP + 40, MID_Z + 15);
  g.clearBox(EA - 8, FLOOR2_TOP, MID_Z - 16, EA + 8, FLOOR2_TOP + 40, MID_Z + 15);

  // Corbelled South & North stone carriageway arch rings framing the central passage
  g.box(WB, FLOOR2_TOP - 5, BD, EA, FLOOR2_TOP - 1, BD + 4, pal.basalt, 'ashlar');
  g.box(WB, FLOOR2_TOP - 5, BC - 4, EA, FLOOR2_TOP - 1, BC, pal.basalt, 'ashlar');
  for (let s = 0; s < 8; s += 1) {
    g.box(WB + 1, FLOOR2_TOP - 5 - s, BD, WB + 8 - s, FLOOR2_TOP - 5 - s, BD + 3, pal.basalt, 'ashlar');
    g.box(EA - 8 + s, FLOOR2_TOP - 5 - s, BD, EA - 1, FLOOR2_TOP - 5 - s, BD + 3, pal.basalt, 'ashlar');
    g.box(WB + 1, FLOOR2_TOP - 5 - s, BC - 3, WB + 8 - s, FLOOR2_TOP - 5 - s, BC, pal.basalt, 'ashlar');
    g.box(EA - 8 + s, FLOOR2_TOP - 5 - s, BC - 3, EA - 1, FLOOR2_TOP - 5 - s, BC, pal.basalt, 'ashlar');
  }

  // Bridge Roof, Crenellated Battlements & Central Garrison Watch Belfry
  g.box(WB - 5, PLATE - 3, BC - 3, EA + 5, PLATE, BD + 3, pal.basalt, 'ashlar');
  for (let mx = WB + 3; mx <= EA - 8; mx += 13) {
    g.box(mx, PLATE + 1, BD - 1, mx + 6, PLATE + 9, BD + 1, pal.frostStone, 'ashlar');
    g.box(mx, PLATE + 1, BC - 1, mx + 6, PLATE + 9, BC + 1, pal.frostStone, 'ashlar');
  }
  // Central stone watch belfry pavilion
  g.box(MID - 15, PLATE, MID_Z - 15, MID + 15, PLATE + 3, MID_Z + 15, pal.basalt, 'ashlar');
  for (const [bx, bz] of [[MID - 13, MID_Z - 13], [MID + 10, MID_Z - 13], [MID - 13, MID_Z + 10], [MID + 10, MID_Z + 10]]) {
    g.box(bx, PLATE + 3, bz, bx + 3, PLATE + 33, bz + 3, pal.basalt, 'ashlar');
  }
  // Belfry pyramidal slate & snow roof cap
  for (let s = 0; s <= 13; s += 1) {
    const ry = PLATE + 34 + s;
    g.box(MID - 15 + s, ry, MID_Z - 15 + s, MID + 15 - s, ry, MID_Z + 15 - s, s > 8 ? pal.snow : pal.slate, 'tile');
  }

  // 4. Dry-Carved Cold-Granite Caravan Horse-Watering Trough on Southeast Forecourt
  g.box(EB + 4, 0, D - 23, EB + 15, 10, D - 5, pal.basalt, 'ashlar');
  g.clearBox(EB + 6, 4, D - 20, EB + 13, 10, D - 8);

  // Tariff iron plaque on West tower south wall beside carriageway
  g.box(WB - 12, FLOOR1_TOP + 18, D + 1, WB - 4, FLOOR1_TOP + 28, D + 3, pal.iron, 'metal');

  // 5. Recessed Arrow-Slit & Guardroom Windows with archRing hoods
  const carveWindowNS = (stamp, cx, wy0, wCells, hCells, zWall, isSouth) => {
    const hw = Math.floor(wCells / 2);
    const x0 = cx - hw;
    const x1 = cx + hw - 1;
    const y1 = wy0 + hCells - 1;
    g.box(x0 - 2, wy0 - 3, isSouth ? zWall : zWall - 3, x1 + 2, wy0 - 1, isSouth ? zWall + 3 : zWall, pal.basalt, 'ashlar');
    g.box(x0 - 2, y1 + 1, isSouth ? zWall : zWall - 3, x1 + 2, y1 + 3, isSouth ? zWall + 3 : zWall, pal.iron, 'metal');
    g.clearBox(x0, wy0, zWall - 4, x1, y1, zWall + 4);
    archRing(stamp, { center: cx, spring: y1 + 1, radius: hw, thickness: 2, depth: 2, stone: pal.basalt, joint: pal.iron, key: pal.bronze });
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

  const carveWindowEW = (stamp, cz, wy0, wCells, hCells, xWall, isEast) => {
    const hw = Math.floor(wCells / 2);
    const z0 = cz - hw;
    const z1 = cz + hw - 1;
    const y1 = wy0 + hCells - 1;
    g.box(isEast ? xWall : xWall - 3, wy0 - 3, z0 - 2, isEast ? xWall + 3 : xWall, wy0 - 1, z1 + 2, pal.basalt, 'ashlar');
    g.box(isEast ? xWall : xWall - 3, y1 + 1, z0 - 2, isEast ? xWall + 3 : xWall, y1 + 3, z1 + 2, pal.iron, 'metal');
    g.clearBox(xWall - 4, wy0, z0, xWall + 4, y1, z1);
    archRing(stamp, { center: cz, spring: y1 + 1, radius: hw, thickness: 2, depth: 2, stone: pal.basalt, joint: pal.iron, key: pal.bronze });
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
  for (const wx of [MID - 23, MID, MID + 23]) {
    carveWindowNS(bridgeFrontStamp, wx, FLOOR2_TOP + 15, 10, 20, BD, true);
    carveWindowNS(bridgeRearStamp, wx, FLOOR2_TOP + 15, 10, 20, BC, false);
  }
  // Twin tower 2F South & North windows
  for (const wx of [58, 198]) {
    carveWindowNS(frontStamp, wx, FLOOR2_TOP + 18, 10, 23, D, true);
    carveWindowNS(rearStamp, wx, FLOOR2_TOP + 18, 10, 23, C, false);
  }
  // Outer West & East tower flank windows
  for (const wz of [C + 36, MID_Z, D - 36]) {
    carveWindowEW(leftStamp, wz, FLOOR2_TOP + 18, 10, 20, WA, false);
    carveWindowEW(rightStamp, wz, FLOOR2_TOP + 18, 10, 20, EB, true);
  }

  // 6. Real Voxel Iron Banner Crossbars & Wall Brackets Supporting All 4 `clothParts`
  for (const bx of [58, 198]) {
    g.box(bx - 6, FLOOR2_TOP + 49, D + 5, bx + 6, FLOOR2_TOP + 50, D + 6, pal.iron, 'metal');
    g.box(bx - 5, FLOOR2_TOP + 49, D, bx - 5, FLOOR2_TOP + 50, D + 5, pal.iron, 'metal');
    g.box(bx + 5, FLOOR2_TOP + 49, D, bx + 5, FLOOR2_TOP + 50, D + 5, pal.iron, 'metal');

    g.box(bx - 6, FLOOR2_TOP + 49, C - 6, bx + 6, FLOOR2_TOP + 50, C - 5, pal.iron, 'metal');
    g.box(bx - 5, FLOOR2_TOP + 49, C - 5, bx - 5, FLOOR2_TOP + 50, C, pal.iron, 'metal');
    g.box(bx + 5, FLOOR2_TOP + 49, C - 5, bx + 5, FLOOR2_TOP + 50, C, pal.iron, 'metal');
  }

  // 7. Three Real Named Kinetic Submeshes
  // Kinetic 1: Forged-Iron Spiked Portcullis Gate (`frostpass_tollgate_portcullis`)
  const pz = BD + 1;
  g.box(WB, 49, pz, EA, 50, pz + 1, pal.iron, PORTCULLIS_NODE);
  g.box(WB, 44, pz, EA, 45, pz + 1, pal.iron, PORTCULLIS_NODE);
  for (let gx = WB + 5; gx <= EA - 5; gx += 8) {
    g.box(gx, 41, pz, gx + 1, 50, pz + 1, pal.iron, PORTCULLIS_NODE);
  }

  // Kinetic 2: Heavy Portcullis Lifting Winch Drum (`frostpass_portcullis_winch`)
  g.box(MID - 15, FLOOR2_TOP, MID_Z - 4, MID - 13, FLOOR2_TOP + 15, MID_Z + 4, pal.iron, 'metal');
  g.box(MID + 13, FLOOR2_TOP, MID_Z - 4, MID + 15, FLOOR2_TOP + 15, MID_Z + 4, pal.iron, 'metal');
  g.box(MID - 13, FLOOR2_TOP + 12, MID_Z - 3, MID + 13, FLOOR2_TOP + 17, MID_Z + 3, pal.darkOak, WINCH_NODE);
  g.box(MID - 17, FLOOR2_TOP + 9, MID_Z - 5, MID - 15, FLOOR2_TOP + 19, MID_Z + 5, pal.iron, WINCH_NODE);
  g.box(MID + 15, FLOOR2_TOP + 9, MID_Z - 5, MID + 17, FLOOR2_TOP + 19, MID_Z + 5, pal.iron, WINCH_NODE);

  // Kinetic 3: Garrison Watch Alarm Bell (`frostpass_watch_bell`)
  g.box(MID - 13, PLATE + 31, MID_Z - 13, MID - 10, PLATE + 32, MID_Z + 13, pal.basalt, 'ashlar');
  g.box(MID + 10, PLATE + 31, MID_Z - 13, MID + 13, PLATE + 32, MID_Z + 13, pal.basalt, 'ashlar');
  g.box(MID - 13, PLATE + 31, MID_Z - 1, MID + 13, PLATE + 32, MID_Z + 1, pal.iron, 'metal');
  g.box(MID - 1, PLATE + 27, MID_Z - 1, MID + 1, PLATE + 31, MID_Z + 1, pal.iron, BELL_NODE);
  g.box(MID - 4, PLATE + 22, MID_Z - 4, MID + 4, PLATE + 26, MID_Z + 4, pal.bronze, BELL_NODE);
  g.box(MID - 5, PLATE + 19, MID_Z - 5, MID + 5, PLATE + 21, MID_Z + 5, pal.bronze, BELL_NODE);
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const blk = (fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
  const pal = {
    basalt: blk(paint('ashlar', 0x3e444d)),
    frostStone: blk(paint('ashlar', 0x767f8c)),
    cobble: blk(paint('ashlar', 0x5c636e)),
    slate: blk(paint('tile', 0x353f4c)),
    snow: blk(paint('plaster', 0xe6eef6)),
    plank: blk(paint('timber', 0x6b4c32)),
    darkOak: paint('timber', 0x442e1e),
    iron: paint('metal', 0x282d33),
    bronze: paint('metal', 0xb5863e),
  };

  const glassPanes = [];
  buildTollgate(g, pal, glassPanes);

  // 4 Ironthorn Frostpass Garrison Banners hung directly beneath real voxel iron crossbars
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(58), toLocalY(FLOOR2_TOP + 33), toLocalZ(D + 5.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7a1f24,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(198), toLocalY(FLOOR2_TOP + 33), toLocalZ(D + 5.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7a1f24,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(58), toLocalY(FLOOR2_TOP + 33), toLocalZ(C - 5.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0x2c3c54,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(198), toLocalY(FLOOR2_TOP + 33), toLocalZ(C - 5.5)]),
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.5,12,10.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.8,"hz":4.35,"floorY":0,"ceiling":10.2}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c4_it_bld_frostpass_portcullis_tollgate_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_it_bld_frostpass_portcullis_tollgate_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
