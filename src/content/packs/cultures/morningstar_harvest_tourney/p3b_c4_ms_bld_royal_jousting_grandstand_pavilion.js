/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/p3b_c4_ms_bld_royal_jousting_grandstand_pavilion.js
 * Phase 3B / Session 5 Unified Variant B (6.25cm In-Place Craft Upgrade) Morningstar Harvest Tourney Module:
 * `c4_ms_bld_royal_jousting_grandstand_pavilion` - 晨星皇家马上比武观礼主亭
 * (Royal Jousting Grandstand Pavilion).
 *
 * Engineering & Royal Tourney Pavilion Guarantees:
 *  1. 6.25cm (0.0625m) micro-voxel architecture with `paint()` warm limestone/marble/gilded oak/
 *     crimson-gold striped silk tent-canopy/metal surface craft and `ArchitecturalRelief`
 *     (`wallFrame`, `steppedPier`, `archRing`) buttress piers, grand concourse portal arches,
 *     2F viewing loggia arcade arches, and lancet window hoods.
 *  2. Symmetric East and West 1.50m-wide 26-step continuous solid-riser stone-and-oak grandstand
 *     staircases ascending from Floor 1 Knight Marshalling Concourse (0.00m) to Floor 2 Royal
 *     Viewing Box & Tiered Grandstand (3.25m), with generous stairwell cutouts (>= 2.80m clear
 *     headroom) and solidly seated 2F balustrades.
 *  3. True hollowed South and North central arched tournament concourse portals (2.375m x 2.625m)
 *     cleanly carved with zero obstructing glass.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`, and
 *     `atomicSpec`: `tourney_herald_bell` and `royal_pavilion_pennant_vane`.
 *  5. Top-level static exports passing `readAtomicSpec(entry)` without calling `build()`, plus
 *     flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`), 6 `glassPanes`, and 6 `clothParts`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_ms_bld_royal_jousting_grandstand_pavilion';

const VS = 0.0625; // 62.5mm unified Variant B warm stone, gilded oak & royal pavilion craft
const GRID_W = 238; // 14.875m width
const GRID_H = 186; // 11.625m height
const GRID_D = 192; // 12.00m depth

const GRADE = 0; // 0.00m Floor 1 Knight Marshalling Arcade & Entry Concourse
const FLOOR2 = 52; // 3.25m Floor 2 Royal Viewing Box & Tiered Grandstand
const EAVES = 106; // 6.625m Pavilion Canopy Eaves Ring
const CANOPY_TOP = 163; // 10.1875m Pointed Crimson-and-Gold Pavilion Crown
const SPIRE_TOP = 179; // 11.1875m Royal Finial Weathervane Crown

const MID = 119; // X centerline
const MID_Z = 96; // Z centerline

// Main Grandstand Pavilion Footprint (11.625m wide x 7.625m deep, scaled x1.6)
const GP_X0 = 26;
const GP_X1 = 212;
const GP_Z0 = 32;
const GP_Z1 = 154;

// South & North Central Concourse Arch Portals (2.375m wide x 2.625m high)
const DOOR_W = 38;
const DOOR_H = 42;

// Symmetric East & West Grandstand Staircases (1F 0.0m -> 2F 3.25m), 26 steps South -> North
const ST_W_X0 = 35;
const ST_W_X1 = 58;
const ST_E_X0 = 180;
const ST_E_X1 = 203;
const ST_Z_START = 131; // z = 131 (y=2) -> z = 80 (y=52)

// Movable child submesh keys
const BELL_KEY = 'tourney_herald_bell';
const VANE_KEY = 'royal_pavilion_pennant_vane';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

export const spec = Object.freeze({
  id: entryId,
  name: '晨星皇家马上比武观礼主亭',
  nameZh: '晨星皇家马上比武观礼主亭',
  nameEn: 'Royal Jousting Grandstand Pavilion',
  culture: 'morningstar_harvest_tourney',
  buildingRole: 'royal_tourney_grandstand',
  tier: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.25, 3.375]),
  doorClearWidthM: 2.375,
  doorClearHeightM: 2.625,
  footprintMeters: Object.freeze({ width: 11.625, depth: 7.625 }),
  palette: Object.freeze({
    stonePlinth: 0xbcb6aa,
    whiteStone: 0xeae5d9,
    stoneAlt: 0xd9d3c5,
    marbleTrim: 0xf5f2ea,
    oakGilded: 0x996d38,
    oakDark: 0x5e3f1f,
    royalBlue: 0x264b8c,
    harvestGold: 0xe3b448,
    goldBright: 0xf5cc62,
    crimsonVelvet: 0xa32c36,
    ivoryCloth: 0xf4efe4,
    steel: 0x7b8491,
    lampGold: 0xffd982,
    torchEmber: 0xff7a28,
  }),
});

export const facadePlan = Object.freeze({
  style: 'morningstar_warm_stone_and_crimson_gold_royal_tourney_pavilion',
  primaryEntrance: 'south',
  secondaryEntrance: 'north',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'central_arched_tourney_concourse_portal_flanked_by_royal_torches',
        'open_2f_royal_viewing_loggia_with_swaying_gilded_herald_bell',
        'pointed_crimson_and_gold_striped_pavilion_roof_and_heraldic_banners',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'rear_knight_marshalling_arch_portal_and_marble_pilasters',
        'recessed_lancet_windows_and_royal_blue_heraldic_banners',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'warm_stone_buttresses_and_recessed_lancet_window',
        'crimson_and_gold_striped_canopy_eaves_with_heraldic_banner',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'warm_stone_buttresses_and_recessed_lancet_window',
        'crimson_and_gold_striped_canopy_eaves_with_heraldic_banner',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'royal_jousting_grandstand_pavilion',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 3.25]),
  storyHeightsMeters: Object.freeze([3.25, 3.375]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: GRADE,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE + 1,
    cellZ: GP_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: GP_X0,
    b: GP_X1,
    c: GP_Z0,
    d: GP_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_knight_marshalling_arcade',
      name: '一层骑士整备拱廊与入场大厅',
      floor: 1,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: GP_X0 + 5, x1: GP_X1 - 5, y0: 1, y1: FLOOR2 - 1, z0: GP_Z0 + 5, z1: GP_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_royal_viewing_box_and_grandstand',
      name: '二层皇家观礼包厢与阶梯看台席',
      floor: 2,
      floorYMeters: 3.25,
      boundsVoxels: Object.freeze({ x0: GP_X0 + 5, x1: GP_X1 - 5, y0: FLOOR2 + 1, y1: EAVES - 1, z0: GP_Z0 + 5, z1: GP_Z1 - 5 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_grandstand_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_W_X0, x1: ST_W_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 51, z1: ST_Z_START }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'east_grandstand_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_E_X0, x1: ST_E_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 51, z1: ST_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_tourney_concourse_portal',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: MID - 19, x1: MID + 19, y0: 1, y1: DOOR_H, z0: GP_Z1 - 5, z1: GP_Z1 + 5 }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BELL_KEY,
    kind: 'tourney_herald_bell',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(EAVES - 3), toLocalZ(GP_Z1 + 2)]),
    amplitude: 0.22,
    periodSec: 3.6,
    phase: 0.2,
  }),
  Object.freeze({
    node: VANE_KEY,
    kind: 'royal_pavilion_pennant_vane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(SPIRE_TOP - 3), toLocalZ(MID_Z)]),
    amplitude: 0.85,
    periodSec: 7.5,
    phase: 1.0,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'royal_tourney_grandstand',
  storageProfile: Object.freeze({
    kind: 'tourney_trophy_chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_south_concourse_portal',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GP_Z1 + 16) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GP_Z1 + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GP_Z1 - 10) }) }),
    }),
    Object.freeze({
      id: 'socket_herald_registration_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(154), y: 0, z: toLocalZ(70) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(154), y: 0, z: toLocalZ(61) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(154), y: 0, z: toLocalZ(77) }) }),
    }),
    Object.freeze({
      id: 'socket_royal_throne_seat',
      role: 'seat',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.25, z: toLocalZ(96) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.25, z: toLocalZ(86) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.25, z: toLocalZ(99) }) }),
    }),
    Object.freeze({
      id: 'socket_tourney_trophy_chest',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(163), y: 0, z: toLocalZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(163), y: 0, z: toLocalZ(48) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(163), y: 0, z: toLocalZ(58) }) }),
    }),
    Object.freeze({
      id: 'socket_tourney_herald_bell',
      role: 'control',
      part: BELL_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.25, z: toLocalZ(GP_Z1 - 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.25, z: toLocalZ(GP_Z1 - 5) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.25, z: toLocalZ(GP_Z1 - 13) }) }),
    }),
    Object.freeze({
      id: 'socket_royal_pavilion_pennant_vane',
      role: 'control',
      part: VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.25, z: toLocalZ(MID_Z + 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.25, z: toLocalZ(MID_Z + 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.25, z: toLocalZ(MID_Z + 26) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_tourney_concourse_south',
      kind: 'door',
      socket: 'socket_south_concourse_portal',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(GP_Z1)]),
    }),
    Object.freeze({
      id: 'counter_herald_registration',
      kind: 'counter',
      socket: 'socket_herald_registration_counter',
      at: Object.freeze([toLocalX(154), 1.0, toLocalZ(58)]),
    }),
    Object.freeze({
      id: 'seat_royal_viewing_throne',
      kind: 'seat',
      socket: 'socket_royal_throne_seat',
      at: Object.freeze([toLocalX(MID), 3.7, toLocalZ(80)]),
    }),
    Object.freeze({
      id: 'storage_tourney_trophy_chest',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['trophy', 'banner', 'weapon', 'coin']),
      socket: 'socket_tourney_trophy_chest',
      at: Object.freeze([toLocalX(163), 0.5, toLocalZ(43)]),
    }),
    Object.freeze({
      id: 'control_tourney_herald_bell',
      kind: 'control',
      node: BELL_KEY,
      socket: 'socket_tourney_herald_bell',
      at: Object.freeze([toLocalX(MID), 6.0, toLocalZ(GP_Z1 + 2)]),
    }),
    Object.freeze({
      id: 'control_royal_pavilion_pennant_vane',
      kind: 'control',
      node: VANE_KEY,
      socket: 'socket_royal_pavilion_pennant_vane',
      at: Object.freeze([toLocalX(MID), 11.0, toLocalZ(MID_Z)]),
    }),
  ]),
});

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // Surface craft painters (eliminating all large flat single-color surfaces)
  const plinth = paint('ashlar', P.stonePlinth);
  const plinthDamp = paint('ashlar', 0x9b958a);
  const whiteStoneBase = paint('ashlar', P.whiteStone);
  const stoneAlt = paint('ashlar', P.stoneAlt);
  const whiteStone = (x, y, z) => {
    if (y <= 10) return plinthDamp(x, y, z);
    return Math.floor(y / 8) % 2 === 0 ? whiteStoneBase(x, y, z) : stoneAlt(x, y, z);
  };
  const marble = paint('ashlar', P.marbleTrim);
  const oakGilded = paint('timber', P.oakGilded);
  const oakDark = paint('timber', P.oakDark);
  const oakEnd = paint('endgrain', P.oakDark);
  const royalBlue = paint('silk', P.royalBlue);
  const harvestGold = paint('metal', P.harvestGold);
  const goldBright = paint('metal', P.goldBright);
  const crimson = paint('silk', P.crimsonVelvet);
  const ivoryCloth = paint('silk', P.ivoryCloth);
  const steel = paint('metal', P.steel);
  const lampGold = P.lampGold;
  const torchEmber = P.torchEmber;

  // =========================================================================
  // 1. WARM STONE PLINTH (y = 0) & 1F KNIGHT MARSHALLING ARCADE WALLS
  // =========================================================================
  // Flush ground apron (bufMinY === 0, X: 19..219 = 12.56m, Z: 26..166 = 8.81m)
  g.box(19, GRADE, 26, 219, GRADE, 166, plinth, 'ashlar');
  g.box(GP_X0 + 3, GRADE, GP_Z0 + 3, GP_X1 - 3, GRADE, GP_Z1 - 3, stoneAlt, 'ashlar');

  // 1F Warm White-Stone Perimeter Walls (y = 1 .. FLOOR2)
  const T = 4;
  g.box(GP_X0, 1, GP_Z0, GP_X1, FLOOR2, GP_Z0 + T, whiteStone, 'ashlar'); // North
  g.box(GP_X0, 1, GP_Z1 - T, GP_X1, FLOOR2, GP_Z1, whiteStone, 'ashlar'); // South
  g.box(GP_X0, 1, GP_Z0, GP_X0 + T, FLOOR2, GP_Z1, whiteStone, 'ashlar'); // West
  g.box(GP_X1 - T, 1, GP_Z0, GP_X1, FLOOR2, GP_Z1, whiteStone, 'ashlar'); // East

  // ArchitecturalRelief: stepped marble-and-limestone piers across all 4 elevations
  const frontWall = wallFrame(g, 'front', GP_Z1);
  const rearWall = wallFrame(g, 'rear', GP_Z0);
  const westWall = wallFrame(g, 'left', GP_X0);
  const eastWall = wallFrame(g, 'right', GP_X1);

  for (const px of [GP_X0 + 4, MID - 28, MID + 28, GP_X1 - 4]) {
    steppedPier(frontWall, {
      center: px,
      base: 0,
      spring: FLOOR2 - 2,
      half: 3,
      stone: P.whiteStone,
      trim: P.marbleTrim,
    });
    steppedPier(rearWall, {
      center: px,
      base: 0,
      spring: FLOOR2 - 2,
      half: 3,
      stone: P.whiteStone,
      trim: P.marbleTrim,
    });
  }
  for (const pz of [GP_Z0 + 6, MID_Z, GP_Z1 - 6]) {
    steppedPier(westWall, {
      center: pz,
      base: 0,
      spring: FLOOR2 - 2,
      half: 3,
      stone: P.whiteStone,
      trim: P.marbleTrim,
    });
    steppedPier(eastWall, {
      center: pz,
      base: 0,
      spring: FLOOR2 - 2,
      half: 3,
      stone: P.whiteStone,
      trim: P.marbleTrim,
    });
  }

  // Marble Corner Buttresses & Gilded Belt Course
  for (const [bx0, bx1] of [[GP_X0 - 3, GP_X0 + 3], [GP_X1 - 3, GP_X1 + 3]]) {
    for (const [bz0, bz1] of [[GP_Z0 - 3, GP_Z0 + 3], [GP_Z1 - 3, GP_Z1 + 3]]) {
      g.box(bx0, 1, bz0, bx1, FLOOR2, bz1, marble, 'ashlar');
    }
  }
  g.box(GP_X0 - 2, FLOOR2 - 2, GP_Z0 - 2, GP_X1 + 2, FLOOR2, GP_Z0 + 3, harvestGold, 'metal');
  g.box(GP_X0 - 2, FLOOR2 - 2, GP_Z1 - 3, GP_X1 + 2, FLOOR2, GP_Z1 + 2, harvestGold, 'metal');
  g.box(GP_X0 - 2, FLOOR2 - 2, GP_Z0 - 2, GP_X0 + 3, FLOOR2, GP_Z1 + 2, harvestGold, 'metal');
  g.box(GP_X1 - 3, FLOOR2 - 2, GP_Z0 - 2, GP_X1 + 2, FLOOR2, GP_Z1 + 2, harvestGold, 'metal');

  // =========================================================================
  // 2. SOUTH & NORTH TRUE HOLLOWED CONCOURSE ARCH PORTALS (ZERO GLASS)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 100
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 138

  for (const [pz, pOut, wallStamp] of [[GP_Z1, 4, frontWall], [GP_Z0, -4, rearWall]]) {
    const zMin = Math.min(pz, pz + pOut);
    const zMax = Math.max(pz, pz + pOut);
    g.box(doorX0 - 4, 1, zMin, doorX0 - 1, 26, zMax, marble, 'ashlar');
    g.box(doorX1 + 1, 1, zMin, doorX1 + 4, 26, zMax, marble, 'ashlar');
    archRing(wallStamp, {
      center: MID,
      spring: 24,
      radius: 19,
      thickness: 4,
      depth: 3,
      stone: P.marbleTrim,
      joint: P.stonePlinth,
    });
    g.box(MID - 3, 43, zMin, MID + 3, 47, zMax, goldBright, 'metal');
    g.clearBox(doorX0, 1, pz - 6, doorX1, DOOR_H, pz + 6);
  }
  // Nocturnal Royal Torch Braziers flanking South Concourse Portal
  for (const tx of [doorX0 - 10, doorX1 + 10]) {
    g.box(tx - 2, 1, GP_Z1 + 3, tx + 2, 22, GP_Z1 + 7, plinth, 'ashlar');
    g.box(tx - 2, 23, GP_Z1 + 3, tx + 2, 25, GP_Z1 + 7, steel, 'metal');
    g.box(tx - 1, 26, GP_Z1 + 4, tx + 1, 31, GP_Z1 + 6, torchEmber, 'emissive');
  }

  // =========================================================================
  // 3. FLOOR 2 GRANDSTAND SLAB & SYMMETRIC EAST/WEST STAIRCASES (0.0m -> 3.25m)
  // =========================================================================
  g.box(GP_X0 + 2, FLOOR2 - 2, GP_Z0 + 2, GP_X1 - 2, FLOOR2, GP_Z1 - 2, oakGilded, 'timber');
  // Generous stairwell cutouts in FLOOR2 slab above West & East staircases
  g.clearBox(ST_W_X0, FLOOR2 - 2, ST_Z_START - 49, ST_W_X1, FLOOR2 + 2, ST_Z_START + 5);
  g.clearBox(ST_E_X0, FLOOR2 - 2, ST_Z_START - 49, ST_E_X1, FLOOR2 + 2, ST_Z_START + 5);

  // 26 continuous solid-riser steps on both West & East sides: rise=2, tread=2 -> y=52
  const treadStone = paint('ashlar', shadeColorHex(P.whiteStone, 0.96));
  for (let s = 0; s < 26; s += 1) {
    const sy = GRADE + 2 + s * 2;
    const sz = ST_Z_START - s * 2;
    g.box(ST_W_X0, GRADE + 1, sz - 1, ST_W_X1, sy - 1, sz, oakDark, 'timber');
    g.box(ST_W_X0, sy, sz - 1, ST_W_X1, sy, sz, treadStone, 'ashlar');
    g.box(ST_E_X0, GRADE + 1, sz - 1, ST_E_X1, sy - 1, sz, oakDark, 'timber');
    g.box(ST_E_X0, sy, sz - 1, ST_E_X1, sy, sz, treadStone, 'ashlar');
  }
  // 2F stairwell guardrails seated solidly on uncut FLOOR2 slab
  g.box(ST_W_X1 + 1, FLOOR2 + 1, ST_Z_START - 50, ST_W_X1 + 3, FLOOR2 + 14, ST_Z_START + 5, oakDark, 'timber');
  g.box(ST_W_X0 - 2, FLOOR2 + 1, ST_Z_START + 6, ST_W_X1 + 3, FLOOR2 + 14, ST_Z_START + 8, oakDark, 'timber');

  g.box(ST_E_X0 - 3, FLOOR2 + 1, ST_Z_START - 50, ST_E_X0 - 1, FLOOR2 + 14, ST_Z_START + 5, oakDark, 'timber');
  g.box(ST_E_X0 - 3, FLOOR2 + 1, ST_Z_START + 6, ST_E_X1 + 2, FLOOR2 + 14, ST_Z_START + 8, oakDark, 'timber');

  // =========================================================================
  // 4. 2F ROYAL VIEWING LOGGIA, TIERED SEATS & CRIMSON-GOLD PAVILION ROOF
  // =========================================================================
  // 2F Rear & Side Masonry Walls (North, West, East) + Open South Royal Viewing Loggia
  g.box(GP_X0, FLOOR2 + 1, GP_Z0, GP_X1, EAVES, GP_Z0 + T, whiteStone, 'ashlar'); // North
  g.box(GP_X0, FLOOR2 + 1, GP_Z0, GP_X0 + T, EAVES, GP_Z1, whiteStone, 'ashlar'); // West
  g.box(GP_X1 - T, FLOOR2 + 1, GP_Z0, GP_X1, EAVES, GP_Z1, whiteStone, 'ashlar'); // East
  // Open South Viewing Loggia Balustrade (y = FLOOR2 + 1 .. FLOOR2 + 14) & Gilded Columns
  g.box(GP_X0, FLOOR2 + 1, GP_Z1 - 3, GP_X1, FLOOR2 + 13, GP_Z1, marble, 'ashlar');
  g.box(GP_X0, FLOOR2 + 13, GP_Z1 - 3, GP_X1, FLOOR2 + 15, GP_Z1, crimson, 'silk');
  for (const cx of [GP_X0, 70, 99, 138, 167, GP_X1 - 5]) {
    g.box(cx, FLOOR2 + 1, GP_Z1 - 4, cx + 5, EAVES, GP_Z1, oakGilded, 'timber');
    g.box(cx - 1, EAVES - 6, GP_Z1 - 5, cx + 6, EAVES - 4, GP_Z1 + 1, goldBright, 'metal');
  }
  // ArchitecturalRelief: 2F South Viewing Loggia Royal Arcade Arches
  archRing(frontWall, {
    center: MID,
    spring: EAVES - 20,
    radius: 16,
    thickness: 3,
    depth: 2,
    stone: P.harvestGold,
    joint: P.oakDark,
  });
  for (const acx of [86, 152]) {
    archRing(frontWall, {
      center: acx,
      spring: EAVES - 16,
      radius: 11,
      thickness: 3,
      depth: 2,
      stone: P.harvestGold,
      joint: P.oakDark,
    });
  }

  // Eaves Perimeter Gilded Oak & Royal-Blue Frieze Ring + Exposed Rafter Ends
  g.box(GP_X0 - 3, EAVES - 3, GP_Z0 - 3, GP_X1 + 3, EAVES, GP_Z1 + 3, royalBlue, 'silk');
  g.clearBox(GP_X0 + 6, EAVES - 3, GP_Z0 + 6, GP_X1 - 6, EAVES, GP_Z1 - 6);
  g.box(GP_X0 - 3, EAVES, GP_Z0 - 3, GP_X1 + 3, EAVES + 2, GP_Z1 + 3, harvestGold, 'metal');
  g.clearBox(GP_X0 + 6, EAVES, GP_Z0 + 6, GP_X1 - 6, EAVES + 2, GP_Z1 - 6);
  for (let rx = GP_X0 + 2; rx <= GP_X1 - 2; rx += 12) {
    g.box(rx, EAVES - 5, GP_Z1 + 1, rx + 2, EAVES - 3, GP_Z1 + 3, oakEnd, 'timber');
    g.box(rx, EAVES - 5, GP_Z0 - 3, rx + 2, EAVES - 3, GP_Z0 - 1, oakEnd, 'timber');
  }

  // Pointed Crimson-and-Gold Striped Royal Pavilion Roof (full horizontal & vertical overlap)
  const canopyH = CANOPY_TOP - (EAVES + 2); // 55
  const maxRX = Math.floor((GP_X1 - GP_X0) / 2) + 3; // 96
  const maxRZ = Math.floor((GP_Z1 - GP_Z0) / 2) + 3; // 64
  let prevRX = maxRX;
  let prevRZ = maxRZ;
  for (let dy = 0; dy <= canopyH; dy += 1) {
    const t = dy / canopyH;
    const rx = Math.max(6, Math.round(maxRX * (1 - t * 0.92)));
    const rz = Math.max(6, Math.round(maxRZ * (1 - t * 0.92)));
    const tx = Math.max(5, prevRX - rx + 3);
    const tz = Math.max(5, prevRZ - rz + 3);
    const y = EAVES + 2 + dy;
    const band = Math.floor(dy / 6) % 3;
    const stripeCol = band === 0 ? crimson : (band === 1 ? harvestGold : ivoryCloth);
    const stripeKey = band === 1 ? 'metal' : 'silk';
    g.box(MID - prevRX, y, MID_Z - prevRZ, MID + prevRX, y + 1, MID_Z - prevRZ + tz, stripeCol, stripeKey);
    g.box(MID - prevRX, y, MID_Z + prevRZ - tz, MID + prevRX, y + 1, MID_Z + prevRZ, stripeCol, stripeKey);
    g.box(MID - prevRX, y, MID_Z - prevRZ, MID - prevRX + tx, y + 1, MID_Z + prevRZ, stripeCol, stripeKey);
    g.box(MID + prevRX - tx, y, MID_Z - prevRZ, MID + prevRX, y + 1, MID_Z + prevRZ, stripeCol, stripeKey);
    prevRX = rx;
    prevRZ = rz;
  }
  // Pavilion Crown Cap & Finial Mast
  g.box(MID - 9, CANOPY_TOP, MID_Z - 9, MID + 9, CANOPY_TOP + 3, MID_Z + 9, goldBright, 'metal');
  g.box(MID - 2, CANOPY_TOP + 3, MID_Z - 2, MID + 2, SPIRE_TOP, MID_Z + 2, goldBright, 'metal');

  // =========================================================================
  // 5. 1F MARSHALLING PROPS & 2F ROYAL THRONE BOX + TIERED GRANDSTAND SEATS
  // =========================================================================
  // 1F East Tourney Herald Registration Counter & Royal Trophy Chest
  g.box(141, 1, 51, 170, 14, 61, oakGilded, 'timber');
  g.box(139, 15, 50, 171, 16, 62, harvestGold, 'metal');
  g.box(153, 17, 54, 157, 22, 58, lampGold, 'emissive');
  g.box(154, 1, 38, 173, 11, 48, oakDark, 'timber');
  g.box(154, 6, 38, 173, 8, 48, goldBright, 'metal');
  // 1F West Knight Armor & Lance Rack
  g.box(64, 1, 40, 90, 26, 46, oakDark, 'timber');
  g.box(67, 6, 46, 86, 22, 48, steel, 'metal');

  // 2F Central Royal Viewing Throne Box (crimson velvet carpet & gilded canopy throne)
  g.box(99, FLOOR2 + 1, 70, 138, FLOOR2 + 3, 99, crimson, 'silk');
  g.box(112, FLOOR2 + 4, 74, 125, FLOOR2 + 19, 83, oakGilded, 'timber');
  g.box(114, FLOOR2 + 6, 77, 123, FLOOR2 + 11, 83, crimson, 'silk');
  g.box(112, FLOOR2 + 20, 74, 125, FLOOR2 + 22, 77, goldBright, 'metal');
  // 2F Flanking Tiered Grandstand Benches (West & East of Royal Box)
  for (const [bx0, bx1] of [[67, 93], [144, 170]]) {
    g.box(bx0, FLOOR2 + 1, 106, bx1, FLOOR2 + 8, 115, oakDark, 'timber');
    g.box(bx0, FLOOR2 + 8, 106, bx1, FLOOR2 + 10, 115, crimson, 'silk');
    g.box(bx0, FLOOR2 + 1, 122, bx1, FLOOR2 + 13, 131, oakDark, 'timber');
    g.box(bx0, FLOOR2 + 13, 122, bx1, FLOOR2 + 15, 131, crimson, 'silk');
  }
  // 2F Nocturnal Pavilion Lanterns anchored under South viewing loggia frieze
  for (const lx of [74, 163]) {
    g.box(lx, EAVES - 10, GP_Z1 - 3, lx + 1, EAVES - 3, GP_Z1 - 2, steel, 'metal');
    g.box(lx - 2, EAVES - 14, GP_Z1 - 5, lx + 2, EAVES - 10, GP_Z1 - 1, lampGold, 'emissive');
  }

  // =========================================================================
  // 6. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 6A. `tourney_herald_bell`: Swaying Gilded-Brass Tournament Bell on South Loggia Arch
  g.box(MID - 1, EAVES - 8, GP_Z1 + 1, MID + 1, EAVES - 2, GP_Z1 + 2, steel, BELL_KEY);
  g.box(MID - 3, EAVES - 14, GP_Z1 - 1, MID + 3, EAVES - 8, GP_Z1 + 5, goldBright, BELL_KEY);

  // 6B. `royal_pavilion_pennant_vane`: Rotating Heraldic Finial Vane on Spire (top = 183 -> 11.50m)
  g.box(MID - 11, SPIRE_TOP - 3, MID_Z - 1, MID + 11, SPIRE_TOP - 1, MID_Z + 1, goldBright, VANE_KEY);
  g.box(MID + 3, SPIRE_TOP, MID_Z - 1, MID + 11, SPIRE_TOP + 4, MID_Z + 1, royalBlue, VANE_KEY);

  // =========================================================================
  // 7. RECESSED LANCET WINDOWS (6 `glassPanes`, strictly outside portals)
  // =========================================================================
  const glassPanes = [];
  const royalWarmGlass = 0xf0d290;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign, wallStamp) {
    g.box(wx0 - 2, wy0 - 2, wzWall - 2, wx1 + 2, wy1 + 2, wzWall + 2, oakGilded, 'timber');
    g.box(wx0 - 3, wy0 - 3, wzWall - 2, wx1 + 3, wy0 - 1, wzWall + faceSign * 3, marble, 'ashlar');
    if (wallStamp) {
      const cx = Math.floor((wx0 + wx1) * 0.5);
      const rad = Math.max(5, Math.floor((wx1 - wx0) * 0.5));
      archRing(wallStamp, {
        center: cx,
        spring: wy1 - 2,
        radius: rad,
        thickness: 2,
        depth: 2,
        stone: P.marbleTrim,
        joint: P.stonePlinth,
      });
    }
    g.clearBox(wx0, wy0, wzWall - 4, wx1, wy1, wzWall + 4);
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: royalWarmGlass,
      opacity: 0.42,
    }));
  }

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign, wallStamp) {
    g.box(wxWall - 2, wy0 - 2, wz0 - 2, wxWall + 2, wy1 + 2, wz1 + 2, oakGilded, 'timber');
    g.box(wxWall - 2, wy0 - 3, wz0 - 3, wxWall + faceSign * 3, wy0 - 1, wz1 + 3, marble, 'ashlar');
    if (wallStamp) {
      const cz = Math.floor((wz0 + wz1) * 0.5);
      const rad = Math.max(5, Math.floor((wz1 - wz0) * 0.5));
      archRing(wallStamp, {
        center: cz,
        spring: wy1 - 2,
        radius: rad,
        thickness: 2,
        depth: 2,
        stone: P.marbleTrim,
        joint: P.stonePlinth,
      });
    }
    g.clearBox(wxWall - 4, wy0, wz0, wxWall + 4, wy1, wz1);
    const cz = (wz0 + wz1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wxWall), toLocalY(cy), toLocalZ(cz)]),
      size: Object.freeze([+((wz1 - wz0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: royalWarmGlass,
      opacity: 0.42,
    }));
  }

  // 1F South flanking windows (clear of portal 100..138)
  carveWindowZ(61, 77, 16, 35, GP_Z1 - 2, 1, frontWall);
  carveWindowZ(160, 176, 16, 35, GP_Z1 - 2, 1, frontWall);
  // 2F North rear gallery windows
  carveWindowZ(70, 93, FLOOR2 + 16, FLOOR2 + 35, GP_Z0 + 2, -1, rearWall);
  carveWindowZ(144, 167, FLOOR2 + 16, FLOOR2 + 35, GP_Z0 + 2, -1, rearWall);
  // 2F West & East side windows
  carveWindowX(GP_X0 + 2, 83, 106, FLOOR2 + 16, FLOOR2 + 35, -1, westWall);
  carveWindowX(GP_X1 - 2, 83, 106, FLOOR2 + 16, FLOOR2 + 35, 1, eastWall);

  // =========================================================================
  // 8. BRACKETED ROYAL HERALDIC BANNERS (6 `clothParts`, pin: 'top')
  // =========================================================================
  // South eaves solid frieze anchors at x = 83 & x = 154
  for (const bx of [83, 154]) {
    g.box(bx - 5, EAVES - 3, GP_Z1 + 5, bx + 5, EAVES - 2, GP_Z1 + 5, harvestGold, 'metal');
    g.box(bx - 3, EAVES - 3, GP_Z1, bx - 3, EAVES - 2, GP_Z1 + 5, harvestGold, 'metal');
    g.box(bx + 3, EAVES - 3, GP_Z1, bx + 3, EAVES - 2, GP_Z1 + 5, harvestGold, 'metal');
  }
  // North 2F solid piers at x = 51 & x = 186
  for (const bx of [51, 186]) {
    g.box(bx - 5, FLOOR2 + 38, GP_Z0 - 5, bx + 5, FLOOR2 + 40, GP_Z0 - 5, harvestGold, 'metal');
    g.box(bx - 3, FLOOR2 + 38, GP_Z0 - 5, bx - 3, FLOOR2 + 40, GP_Z0, harvestGold, 'metal');
    g.box(bx + 3, FLOOR2 + 38, GP_Z0 - 5, bx + 3, FLOOR2 + 40, GP_Z0, harvestGold, 'metal');
  }
  // West & East 2F solid piers North of side windows (z = 58)
  g.box(GP_X0 - 5, FLOOR2 + 38, 51, GP_X0 - 5, FLOOR2 + 40, 64, harvestGold, 'metal');
  g.box(GP_X0 - 5, FLOOR2 + 38, 53, GP_X0, FLOOR2 + 40, 53, harvestGold, 'metal');
  g.box(GP_X0 - 5, FLOOR2 + 38, 62, GP_X0, FLOOR2 + 40, 62, harvestGold, 'metal');

  g.box(GP_X1 + 5, FLOOR2 + 38, 51, GP_X1 + 5, FLOOR2 + 40, 64, harvestGold, 'metal');
  g.box(GP_X1, FLOOR2 + 38, 53, GP_X1 + 5, FLOOR2 + 40, 53, harvestGold, 'metal');
  g.box(GP_X1, FLOOR2 + 38, 62, GP_X1 + 5, FLOOR2 + 40, 62, harvestGold, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(83), toLocalY(EAVES - 3), toLocalZ(GP_Z1 + 5)]),
      size: Object.freeze([0.75, 2.10]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.crimsonVelvet,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(154), toLocalY(EAVES - 3), toLocalZ(GP_Z1 + 5)]),
      size: Object.freeze([0.75, 2.10]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.royalBlue,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(51), toLocalY(FLOOR2 + 38), toLocalZ(GP_Z0 - 5)]),
      size: Object.freeze([0.75, 2.10]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.harvestGold,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(186), toLocalY(FLOOR2 + 38), toLocalZ(GP_Z0 - 5)]),
      size: Object.freeze([0.75, 2.10]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.royalBlue,
      pin: 'top',
      amplitude: 0.14,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(GP_X0 - 5), toLocalY(FLOOR2 + 38), toLocalZ(58)]),
      size: Object.freeze([0.75, 2.10]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.crimsonVelvet,
      pin: 'top',
      amplitude: 0.14,
      phase: 3.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(GP_X1 + 5), toLocalY(FLOOR2 + 38), toLocalZ(58)]),
      size: Object.freeze([0.75, 2.10]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.harvestGold,
      pin: 'top',
      amplitude: 0.14,
      phase: 4.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.20,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === BELL_KEY || buf.materialKey === VANE_KEY)) {
        buf.name = buf.materialKey;
        let child = handle.object3D.children.find((c) => c?.name === buf.materialKey);
        if (!child) {
          child = { name: buf.materialKey, buffers: [buf], children: [] };
          handle.object3D.children.push(child);
        } else if (!child.geometry && !Array.isArray(child.buffers)) {
          child.buffers = [buf];
        }
      }
    }
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const ch of (this.children || [])) {
          if (ch?.name === targetName) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return null;
      };
    }
  }

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,3.25]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.625,11.5,8.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.05,"hz":3.55,"floorY":0,"ceiling":9.775}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
  }
  return handle;
}
export const buildVisual = build;
