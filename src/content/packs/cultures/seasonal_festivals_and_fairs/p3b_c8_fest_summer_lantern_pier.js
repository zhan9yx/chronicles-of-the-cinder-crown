/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p3b_c8_fest_summer_lantern_pier.js
 * Phase 3 Wave P3B06 Seat 4 (`neon04`, Unified Variant B, VS = 0.0625m) Reworked Seasonal Festival Landmark:
 * `c8_fest_summer_lantern_pier` - 河灯许愿埠 (River Lantern Wishing Pier).
 *
 * Architecture & Engineering Guarantees:
 *  1. Wide unobstructed South ceremonial entrance archway (`3.50m` wide x `3.50m` tall)
 *     and four-way open teakwood waterside wishing pavilion (`>= 3.20m` clear passages
 *     on all four sides, zero blocking walls or glass).
 *  2. Upgraded to VS = 0.0625m with `paint()` surface craft across all bluestone, teak,
 *     vermilion lacquer, slate roof, gilded bronze, and rice-paper lantern surfaces, plus
 *     `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) on the ceremonial
 *     archway piers, pavilion bases, and clerestory lantern drum.
 *  3. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *     `furnishingMeta`, `kineticParts`) and 3 named movable submeshes (`lantern_pier_grand_lantern`,
 *     `lantern_pier_arch_chime`, `lantern_pier_lotus_vane`).
 *  4. Grounded flush (`bufMinY === 0`, `groundOffsetY = 0`), zero detached cells.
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

export const entryId = 'c8_fest_summer_lantern_pier';

const VS = 0.0625;
const S = 1.28;
const sc = (v) => Math.round(v * S);

const GRID_W = 184; // 11.50m
const GRID_H = 164; // 10.25m
const GRID_D = 226; // 14.125m

const GRADE = 0;
const DECK_TOP = sc(8); // 10 (0.625m)
const PLATE = sc(56); // 72 (4.50m)

// Main pavilion & pier envelope
const A = sc(32); // 41
const B = sc(112); // 143
const C = sc(28); // 36
const D = sc(140); // 179
const MID = 92;
const PAV_CZ = sc(58); // 74

// South ceremonial archway clear opening
const ARCH_W_CELLS = sc(44); // 56 (3.50m)
const ARCH_H_CELLS = sc(44); // 56 (3.50m)

// Kinetic submesh material & node keys
const LANTERN_NODE = 'lantern_pier_grand_lantern';
const CHIME_NODE = 'lantern_pier_arch_chime';
const VANE_NODE = 'lantern_pier_lotus_vane';

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((PLATE - DECK_TOP) * VS).toFixed(4);
const HALF_W = +(GRID_W * 0.5 * VS).toFixed(4);
const HALF_D = +(GRID_D * 0.5 * VS).toFixed(4);

export const spec = Object.freeze({
  id: entryId,
  name: '河灯许愿埠',
  nameEn: 'River Lantern Wishing Pier',
  packId: 'pack_c8_seasonal_festivals_and_fairs',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'waterside_festival_pier',
  category: 'building',
  season: 'summer',
  voxelSizeMeters: VS,
  stories: 1,
  floors: 1,
  groundOffsetY: 0,
  halfW: HALF_W,
  halfD: HALF_D,
  wallHeightM: +(PLATE * VS).toFixed(4),
  maxTopY: +(sc(118) * VS).toFixed(4),
  doorClearWidthM: +(ARCH_W_CELLS * VS).toFixed(4),
  doorClearHeightM: +(ARCH_H_CELLS * VS).toFixed(4),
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
  deckTop: DECK_TOP,
  plate: PLATE,
  stories: 1,
  floors: 1,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 1,
  floors: 1,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(ARCH_W_CELLS * VS).toFixed(4),
    height: +(ARCH_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(DECK_TOP),
  door: Object.freeze({
    cellX: MID,
    cellY: DECK_TOP,
    cellZ: sc(136),
    widthCells: ARCH_W_CELLS,
    heightCells: ARCH_H_CELLS,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_festival_archway',
      wall: 'south',
      cellX: MID,
      cellY: DECK_TOP,
      cellZ: sc(136),
      widthCells: ARCH_W_CELLS,
      heightCells: ARCH_H_CELLS,
      clearWidthM: +(ARCH_W_CELLS * VS).toFixed(4),
      clearHeightM: +(ARCH_H_CELLS * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A) * VS).toFixed(4),
    +((D - C) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'waterside_wishing_pavilion',
      name: '柚木敞轩河灯许愿平台',
      floor: 0,
      floorY: toLocalY(DECK_TOP),
      ceilingM: STORY1_M,
      kind: 'festival_pier_pavilion',
    }),
  ]),
});

const LANTERN_PIVOT = Object.freeze([toLocalX(MID), toLocalY(sc(54)), toLocalZ(PAV_CZ)]);
const CHIME_PIVOT = Object.freeze([toLocalX(MID), toLocalY(sc(54)), toLocalZ(sc(136))]);
const VANE_PIVOT = Object.freeze([toLocalX(MID), toLocalY(sc(112)), toLocalZ(PAV_CZ)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: LANTERN_PIVOT,
    amplitude: 0.22,
    speed: 0.55,
  }),
  Object.freeze({
    node: CHIME_NODE,
    mode: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: CHIME_PIVOT,
    amplitude: 0.28,
    speed: 0.75,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: VANE_PIVOT,
    amplitude: 6.2832,
    speed: 0.4,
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
  category: 'summer_festival_pier',
  stories: 1,
  floors: 1,
  interactionSockets: Object.freeze([
    mkSocket('sock_grand_lantern', 'control', '敞轩中央荷花大宫灯', MID, sc(40), PAV_CZ, 0, 1.0),
    mkSocket('sock_arch_chime', 'control', '牌楼许愿铜风铃', MID, sc(46), sc(136), 0, 1.0),
    mkSocket('sock_lotus_vane', 'control', '亭顶鎏金莲瓣风标', MID, sc(112), PAV_CZ, 0, 0.8),
    mkSocket('sock_pier_archway', 'door', '河灯许愿埠入口牌楼', MID, DECK_TOP + sc(12), sc(138), 0, 1.2),
    mkSocket('sock_wishing_stele', 'text', '仲夏河灯许愿碑铭', sc(42), DECK_TOP + sc(14), sc(136), -0.8, 0.8),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'pier_grand_lantern_control',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_grand_lantern',
      at: Object.freeze([toLocalX(MID), toLocalY(sc(40)), toLocalZ(PAV_CZ)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pier_arch_chime_control',
      kind: 'control',
      node: CHIME_NODE,
      socket: 'sock_arch_chime',
      at: Object.freeze([toLocalX(MID), toLocalY(sc(46)), toLocalZ(sc(136))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pier_lotus_vane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_lotus_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(sc(112)), toLocalZ(PAV_CZ)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pier_south_archway_portal',
      kind: 'door',
      socket: 'sock_pier_archway',
      at: Object.freeze([toLocalX(MID), toLocalY(DECK_TOP + sc(12)), toLocalZ(sc(138))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pier_wishing_stele_text',
      kind: 'text',
      socket: 'sock_wishing_stele',
      at: Object.freeze([toLocalX(sc(42)), toLocalY(DECK_TOP + sc(14)), toLocalZ(sc(136))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// ---- Procedural surface shaders (`paint`) ----
const P_BLUESTONE = paint('ashlar', 0x5c6670);
const P_BLUESTONE_LT = paint('ashlar', 0x737f8c);
const P_TEAK = paint('timber', 0x8a5b36);
const P_DARK_TEAK = paint('timber', 0x58371e);
const P_ENDGRAIN = paint('endgrain', 0x4b2f19);
const P_VERMILION = paint('timber', 0xa83228);
const P_VERMILION_DK = paint('timber', 0x7d231c);
const P_SLATE = paint('tile', 0x2f3844);
const P_SLATE_LT = paint('tile', 0x404c5c);
const P_GOLD = paint('metal', 0xd9a843);
const P_LAMP = paint('glaze', 0xffd584);

function buildLanternPier(g, glassPanes) {
  const zPavSouth = sc(88); // 113
  const AZ = sc(136); // 174

  // 1. Grounded Bluestone Pilings & Continuous Teakwood Pier Boardwalk + Pavilion Deck
  // South shore approach bluestone stairs climbing smoothly from y = 0 up to deck
  for (let s = 0; s < 5; s += 1) {
    const topY = (s + 1) * 2 - 1; // 1, 3, 5, 7, 9
    const z1 = sc(156) - s * 4;
    const z0 = z1 - 3;
    g.box(sc(46), 0, z0, sc(98), topY, z1, s % 2 === 0 ? P_BLUESTONE : P_BLUESTONE_LT);
  }

  // Boardwalk pier section supported by grounded bluestone pilings
  for (const pzRaw of [94, 114, 136]) {
    const pz = sc(pzRaw);
    for (const pxRaw of [47, 72, 97]) {
      const px = sc(pxRaw);
      g.box(px - 3, 0, pz - 3, px + 3, DECK_TOP - 3, pz + 3, P_BLUESTONE);
    }
    g.box(sc(45), DECK_TOP - 4, pz - 2, sc(99), DECK_TOP - 3, pz + 2, P_DARK_TEAK);
  }
  // Teakwood boardwalk deck planks
  g.box(sc(44), DECK_TOP - 2, zPavSouth, sc(100), DECK_TOP - 1, D, P_TEAK);

  // Main Open Waterside Wishing Pavilion Deck
  for (const pzRaw of [31, 58, 85]) {
    const pz = sc(pzRaw);
    for (const pxRaw of [35, 56, 88, 109]) {
      const px = sc(pxRaw);
      g.box(px - 3, 0, pz - 3, px + 3, DECK_TOP - 3, pz + 3, P_BLUESTONE);
    }
    g.box(A + 1, DECK_TOP - 4, pz - 2, B - 1, DECK_TOP - 3, pz + 2, P_DARK_TEAK);
  }
  g.box(A, DECK_TOP - 2, C, B, DECK_TOP - 1, zPavSouth, P_TEAK);

  // North Waterside Lantern-Launching Stepped Bluestone Landing
  g.box(sc(46), 0, sc(22), sc(98), sc(5), C - 1, P_BLUESTONE);
  g.box(sc(46), 0, sc(16), sc(98), sc(3), sc(22) - 1, P_BLUESTONE_LT);
  g.box(sc(46), 0, sc(8), sc(98), 1, sc(16) - 1, P_BLUESTONE);
  // Grounded stone lotus-lamp bollards flanking the waterside launching steps
  for (const bxRaw of [44, 100]) {
    const bx = sc(bxRaw);
    g.box(bx - 3, 0, sc(10), bx + 3, sc(14), sc(14), P_BLUESTONE);
    g.box(bx - 2, sc(15), sc(11), bx + 2, sc(18), sc(13), P_LAMP, 'emissive_lamp');
    g.box(bx - 3, sc(19), sc(10), bx + 3, sc(20), sc(14), P_SLATE);
  }

  // 2. Carved Boardwalk Teakwood Railings & Grounded Lantern Posts
  for (const rxRaw of [45, 99]) {
    const rx = sc(rxRaw);
    g.box(rx - 1, DECK_TOP, zPavSouth, rx + 1, sc(17), sc(134), P_DARK_TEAK);
    for (let sz = sc(92); sz <= sc(128); sz += 10) {
      g.clearBox(rx - 1, DECK_TOP + 2, sz, rx + 1, sc(15), sz + 6);
    }
    for (const lzRaw of [96, 114, 130]) {
      const lz = sc(lzRaw);
      g.box(rx - 2, sc(18), lz - 2, rx + 2, sc(22), lz + 2, P_VERMILION);
      g.box(rx - 2, sc(23), lz - 2, rx + 2, sc(26), lz + 2, P_LAMP, 'emissive_lamp');
      g.box(rx - 3, sc(27), lz - 3, rx + 3, sc(28) + 1, lz + 3, P_SLATE_LT);
    }
  }

  // 3. South Ceremonial Festival Entrance Archway (`牌楼`) at z = AZ
  const archWall = wallFrame(g, 'front', AZ);
  for (const axRaw of [47, 96]) {
    const ax = sc(axRaw);
    g.box(ax - 3, 0, AZ - 3, ax + 3, sc(12), AZ + 3, P_BLUESTONE);
    steppedPier(archWall, {
      center: ax,
      base: 0,
      spring: sc(18),
      half: 3,
      stone: P_BLUESTONE,
      trim: P_BLUESTONE_LT,
    });
    g.box(ax - 2, sc(13), AZ - 2, ax + 2, PLATE, AZ + 2, P_VERMILION);
  }
  // Double-tier ceremonial archway lintels + curved dark-slate archway roof
  g.box(sc(40), sc(53), AZ - 3, sc(104), sc(57), AZ + 3, P_VERMILION);
  g.box(sc(44), sc(58), AZ - 2, sc(100), sc(61), AZ + 2, P_GOLD);
  // Inscribed center festival plaque between lintels
  g.box(MID - sc(10), sc(54), AZ - 3, MID + sc(10), sc(61), AZ + 3, P_VERMILION_DK);
  g.box(MID - sc(8), sc(55), AZ + 3, MID + sc(8), sc(60), AZ + 3, P_GOLD);
  // Upturned dark-slate archway roof canopy
  for (let s = 0; s < 8; s += 1) {
    const ry = sc(62) + s;
    const zSpan = Math.max(2, sc(6) - s);
    g.box(sc(38) + s * 2, ry, AZ - zSpan, sc(106) - s * 2, ry, AZ + zSpan, s % 2 === 0 ? P_SLATE : P_SLATE_LT);
  }
  g.box(sc(48), sc(68) + 2, AZ - 1, sc(96), sc(69) + 2, AZ + 1, P_GOLD);

  // Wishing stone stele beside west archway pier
  g.box(sc(39), 0, AZ - 3, sc(43), sc(22), AZ + 3, P_BLUESTONE_LT);
  g.box(sc(38), sc(23), AZ - 4, sc(44), sc(24) + 1, AZ + 4, P_SLATE);

  // 4. Open Four-Way Teakwood Waterside Wishing Pavilion
  const pavCols = [
    [A + 4, C + 4], [A + 4, sc(85)], [B - 4, C + 4], [B - 4, sc(85)],
    [A + sc(22), C + 4], [B - sc(22), C + 4], [A + sc(22), sc(85)], [B - sc(22), sc(85)],
  ];
  for (const [cx, cz] of pavCols) {
    g.box(cx - 3, 0, cz - 3, cx + 3, sc(12), cz + 3, P_BLUESTONE);
    g.box(cx - 2, sc(13), cz - 2, cx + 2, PLATE, cz + 2, P_VERMILION);
  }
  // Stepped corner pier shoes on South & North pavilion corners via ArchitecturalRelief
  const pavSouthWall = wallFrame(g, 'front', zPavSouth - 2);
  const pavNorthWall = wallFrame(g, 'rear', C + 2);
  for (const px of [A + 4, B - 4]) {
    steppedPier(pavSouthWall, { center: px, base: 0, spring: sc(16), half: 3, stone: P_BLUESTONE, trim: P_BLUESTONE_LT });
    steppedPier(pavNorthWall, { center: px, base: 0, spring: sc(16), half: 3, stone: P_BLUESTONE, trim: P_BLUESTONE_LT });
  }

  // Low corner teakwood benches/railings ONLY on outer pavilion corners
  g.box(A + 3, DECK_TOP, C + 3, A + sc(20), sc(17), C + 5, P_DARK_TEAK);
  g.box(B - sc(20), DECK_TOP, C + 3, B - 3, sc(17), C + 5, P_DARK_TEAK);
  g.box(A + 3, DECK_TOP, sc(84), A + sc(20), sc(17), sc(86), P_DARK_TEAK);
  g.box(B - sc(20), DECK_TOP, sc(84), B - 3, sc(17), sc(86), P_DARK_TEAK);

  // Pavilion perimeter eave tie-beams & central cross-beam
  g.box(A, PLATE - 4, C, B, PLATE, C + 5, P_VERMILION);
  g.box(A, PLATE - 4, zPavSouth - 5, B, PLATE, zPavSouth, P_VERMILION);
  g.box(A, PLATE - 4, C, A + 5, PLATE, zPavSouth, P_VERMILION);
  g.box(B - 5, PLATE - 4, C, B, PLATE, zPavSouth, P_VERMILION);
  g.box(A + 3, PLATE - 3, PAV_CZ - 2, B - 3, PLATE, PAV_CZ + 2, P_DARK_TEAK);

  // Exposed endgrain rafter tails below pavilion eaves
  for (let rx = A - 4; rx <= B + 4; rx += 9) {
    g.box(rx, PLATE - 2, C - 6, rx + 1, PLATE - 1, C, P_ENDGRAIN);
    g.box(rx, PLATE - 2, zPavSouth, rx + 1, PLATE - 1, zPavSouth + 6, P_ENDGRAIN);
  }

  // 5. Two-Tier Upturned-Eave Dark-Slate Pavilion Roof + Clerestory Rice-Paper Lantern Drum
  const eavePad = sc(6); // 8
  g.box(A - eavePad, PLATE, C - eavePad, B + eavePad, PLATE + 1, C + 5, P_SLATE);
  g.box(A - eavePad, PLATE, zPavSouth - 5, B + eavePad, PLATE + 1, zPavSouth + eavePad, P_SLATE);
  g.box(A - eavePad, PLATE, C - eavePad, A + 5, PLATE + 1, zPavSouth + eavePad, P_SLATE);
  g.box(B - 5, PLATE, C - eavePad, B + eavePad, PLATE + 1, zPavSouth + eavePad, P_SLATE);

  const lowerTierH = sc(16); // 20
  for (let s = 0; s <= lowerTierH; s += 1) {
    const ry = PLATE + s;
    const inX = Math.floor((s / lowerTierH) * sc(18));
    const inZ = Math.floor((s / lowerTierH) * sc(14));
    const rx0 = A - eavePad + inX;
    const rx1 = B + eavePad - inX;
    const rz0 = C - eavePad + inZ;
    const rz1 = zPavSouth + eavePad - inZ;
    const slateFn = s % 3 === 0 ? P_SLATE_LT : P_SLATE;
    g.box(rx0, ry, rz0, rx1, ry, rz0 + 4, slateFn);
    g.box(rx0, ry, rz1 - 4, rx1, ry, rz1, slateFn);
    g.box(rx0, ry, rz0, rx0 + 4, ry, rz1, slateFn);
    g.box(rx1 - 4, ry, rz0, rx1, ry, rz1, slateFn);
  }

  // Upper clerestory lantern drum with `archRing` relief & translucent rice-paper glazing
  const DX0 = sc(46); // 59
  const DX1 = sc(98); // 125
  const DZ0 = sc(38); // 49
  const DZ1 = sc(78); // 100
  const yDrum0 = sc(72); // 92
  const yDrum1 = sc(86); // 110
  g.box(DX0, yDrum0, DZ0, DX1, yDrum1, DZ1, P_VERMILION);
  g.clearBox(DX0 + 4, yDrum0, DZ0 + 4, DX1 - 4, yDrum1 - 1, DZ1 - 4);

  const drumSouth = wallFrame(g, 'front', DZ1);
  const drumNorth = wallFrame(g, 'rear', DZ0);
  archRing(drumSouth, { center: MID, spring: sc(77), radius: 6, thickness: 2, depth: 2, stone: P_GOLD, joint: P_VERMILION_DK, key: P_GOLD });
  archRing(drumNorth, { center: MID, spring: sc(77), radius: 6, thickness: 2, depth: 2, stone: P_GOLD, joint: P_VERMILION_DK, key: P_GOLD });

  for (const wx of [DX0 + sc(14), MID, DX1 - sc(14)]) {
    g.clearBox(wx - 6, sc(75), DZ1 - 3, wx + 6, sc(83), DZ1 + 3);
    g.clearBox(wx - 6, sc(75), DZ0 - 3, wx + 6, sc(83), DZ0 + 3);
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(wx), toLocalY(sc(79.5)), toLocalZ(DZ1 - 1)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xffd6a5,
        opacity: 0.45,
      }),
      Object.freeze({
        position: Object.freeze([toLocalX(wx), toLocalY(sc(79.5)), toLocalZ(DZ0 + 1)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xffd6a5,
        opacity: 0.45,
      })
    );
  }
  for (const wz of [DZ0 + sc(12), DZ1 - sc(12)]) {
    g.clearBox(DX0 - 3, sc(75), wz - 6, DX0 + 3, sc(83), wz + 6);
    g.clearBox(DX1 - 3, sc(75), wz - 6, DX1 + 3, sc(83), wz + 6);
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(DX0 + 1), toLocalY(sc(79.5)), toLocalZ(wz)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
        rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
        tint: 0xffd6a5,
        opacity: 0.45,
      }),
      Object.freeze({
        position: Object.freeze([toLocalX(DX1 - 1), toLocalY(sc(79.5)), toLocalZ(wz)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
        rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
        tint: 0xffd6a5,
        opacity: 0.45,
      })
    );
  }

  // Upper pavilion pyramidal slate roof (solid core for watertight finish)
  const upperRoof0 = sc(87); // 111
  const upperRoofH = sc(19); // 24
  for (let s = 0; s <= upperRoofH; s += 1) {
    const ry = upperRoof0 + s;
    const inX = Math.floor((s / upperRoofH) * sc(28));
    const inZ = Math.floor((s / upperRoofH) * sc(22));
    const slateFn = s % 3 === 0 ? P_SLATE_LT : P_SLATE;
    g.box(DX0 - 5 + inX, ry, DZ0 - 5 + inZ, DX1 + 5 - inX, ry, DZ1 + 5 - inZ, slateFn);
  }
  // Gilded ridge cap
  const yCap = upperRoof0 + upperRoofH + 1;
  g.box(MID - 8, yCap, PAV_CZ - 5, MID + 8, yCap + 2, PAV_CZ + 5, P_GOLD);

  // 6. Real Voxel Teak Banner Crossbars Supporting All 6 `clothParts`
  for (const bxRaw of [47, 96]) {
    const bx = sc(bxRaw);
    g.box(bx - 6, sc(51), AZ + 4, bx + 6, sc(52) + 1, AZ + 5, P_DARK_TEAK);
    g.box(bx - 5, sc(51), AZ, bx - 5, sc(52) + 1, AZ + 4, P_DARK_TEAK);
    g.box(bx + 5, sc(51), AZ, bx + 5, sc(52) + 1, AZ + 4, P_DARK_TEAK);
  }
  for (const bx of [A + sc(10), B - sc(10)]) {
    g.box(bx - 6, PLATE - 4, zPavSouth + 3, bx + 6, PLATE - 2, zPavSouth + 4, P_DARK_TEAK);
    g.box(bx - 5, PLATE - 4, zPavSouth - 1, bx - 5, PLATE - 2, zPavSouth + 3, P_DARK_TEAK);
    g.box(bx + 5, PLATE - 4, zPavSouth - 1, bx + 5, PLATE - 2, zPavSouth + 3, P_DARK_TEAK);

    g.box(bx - 6, PLATE - 4, C - 4, bx + 6, PLATE - 2, C - 3, P_DARK_TEAK);
    g.box(bx - 5, PLATE - 4, C - 3, bx - 5, PLATE - 2, C + 1, P_DARK_TEAK);
    g.box(bx + 5, PLATE - 4, C - 3, bx + 5, PLATE - 2, C + 1, P_DARK_TEAK);
  }

  // 7. Three Real Named Kinetic Submeshes (100% bonded -> zero detached cells)
  // Kinetic 1: Central Hanging Lotus Grand Lantern (`lantern_pier_grand_lantern`)
  g.box(MID, sc(46), PAV_CZ, MID + 1, PLATE - 3, PAV_CZ + 1, P_GOLD, LANTERN_NODE);
  g.box(MID - 5, sc(44), PAV_CZ - 5, MID + 5, sc(45) + 1, PAV_CZ + 5, P_VERMILION, LANTERN_NODE);
  g.box(MID - 6, sc(39), PAV_CZ - 6, MID + 6, sc(43) + 1, PAV_CZ + 6, P_LAMP, LANTERN_NODE);
  g.box(MID - 5, sc(37), PAV_CZ - 5, MID + 5, sc(38) + 1, PAV_CZ + 5, P_GOLD, LANTERN_NODE);

  // Kinetic 2: Archway Sculpted Bell / Lantern Tassel (`lantern_pier_arch_chime`)
  // Slender centered suspension rod attached solidly into the vermilion lintel at sc(53)
  g.box(MID, sc(50), AZ, MID + 1, sc(53), AZ + 1, P_GOLD, CHIME_NODE);
  // Tapered stepped bronze cap / eave
  g.box(MID - 2, sc(49), AZ - 2, MID + 3, sc(50), AZ + 3, P_GOLD, CHIME_NODE);
  g.box(MID - 3, sc(48), AZ - 3, MID + 4, sc(48), AZ + 4, P_VERMILION_DK, CHIME_NODE);
  // Sculpted faceted bell / lantern body with warm inner glow accent
  g.box(MID - 2, sc(45), AZ - 2, MID + 3, sc(47), AZ + 3, P_LAMP, CHIME_NODE);
  g.box(MID - 2, sc(45), AZ - 2, MID - 2, sc(47), AZ - 2, P_GOLD, CHIME_NODE);
  g.box(MID + 3, sc(45), AZ - 2, MID + 3, sc(47), AZ - 2, P_GOLD, CHIME_NODE);
  g.box(MID - 2, sc(45), AZ + 3, MID - 2, sc(47), AZ + 3, P_GOLD, CHIME_NODE);
  g.box(MID + 3, sc(45), AZ + 3, MID + 3, sc(47), AZ + 3, P_GOLD, CHIME_NODE);
  // Beveled flared bottom bronze collar & ring
  g.box(MID - 3, sc(44), AZ - 3, MID + 4, sc(44), AZ + 4, P_GOLD, CHIME_NODE);
  g.box(MID - 1, sc(43), AZ - 1, MID + 2, sc(43), AZ + 2, P_VERMILION_DK, CHIME_NODE);
  // Slender central tassel cord tapering to a crimson/vermilion wind-catcher tip
  g.box(MID, sc(41), AZ, MID + 1, sc(42), AZ + 1, P_GOLD, CHIME_NODE);
  g.box(MID, sc(38), AZ, MID + 1, sc(40), AZ + 1, P_VERMILION, CHIME_NODE);

  // Kinetic 3: Gilded Lotus-Petal Roof Finial Spinner (`lantern_pier_lotus_vane`)
  const yMastTop = sc(112); // 143
  g.box(MID, yCap + 2, PAV_CZ, MID + 1, yMastTop, PAV_CZ + 1, P_GOLD);
  g.box(MID, yMastTop, PAV_CZ, MID + 1, yMastTop + 7, PAV_CZ + 1, P_GOLD, VANE_NODE);
  g.box(MID - 5, yMastTop + 2, PAV_CZ, MID + 5, yMastTop + 4, PAV_CZ + 1, P_GOLD, VANE_NODE);
  g.box(MID, yMastTop + 2, PAV_CZ - 5, MID + 1, yMastTop + 4, PAV_CZ + 5, P_GOLD, VANE_NODE);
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
  const targets = new Set([LANTERN_NODE, CHIME_NODE, VANE_NODE]);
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
  const glassPanes = [];
  buildLanternPier(g, glassPanes);

  // 6 Summer Festival Lotus Banners hung directly beneath real voxel crossbars
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(sc(47)), toLocalY(sc(40)), toLocalZ(sc(139.5))]),
      size: Object.freeze([0.76, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd94b5a,
      pin: 'top',
      amplitude: 0.1,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(96)), toLocalY(sc(40)), toLocalZ(sc(139.5))]),
      size: Object.freeze([0.76, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd94b5a,
      pin: 'top',
      amplitude: 0.1,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + sc(10)), toLocalY(sc(42)), toLocalZ(sc(90.5))]),
      size: Object.freeze([0.76, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xe69f3e,
      pin: 'top',
      amplitude: 0.1,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - sc(10)), toLocalY(sc(42)), toLocalZ(sc(90.5))]),
      size: Object.freeze([0.76, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xe69f3e,
      pin: 'top',
      amplitude: 0.1,
      phase: 1.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + sc(10)), toLocalY(sc(42)), toLocalZ(C - 3.5)]),
      size: Object.freeze([0.76, 1.76]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0xd94b5a,
      pin: 'top',
      amplitude: 0.1,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - sc(10)), toLocalY(sc(42)), toLocalZ(C - 3.5)]),
      size: Object.freeze([0.76, 1.76]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0xd94b5a,
      pin: 'top',
      amplitude: 0.1,
      phase: 2.4,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.18,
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
    stories: 1,
    floors: 1,
    rooms: interiorMeta.rooms,
    entrances: interiorMeta.entrances,
  });
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[7.5,9.5,12],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3,"hz":4.8,"floorY":0,"ceiling":8.075}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"summer_lantern_river_launch_basin","kind":"dry_cobblestone_river_basin","closedShell":true,"initialMass":0,"floorY":0.0625,"rimY":0.5625,"maxLevelY":0.375,"bounds":{"minX":-3.5,"maxX":3.5,"minY":0.0625,"maxY":0.5625,"minZ":2.375,"maxZ":4.375},"inlet":{"x":-3.5,"y":0.25,"z":3.375,"width":1.5,"direction":"+X"},"outlet":{"x":3.5,"y":0.25,"z":3.375,"width":1.5,"direction":"+X"}}]);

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
