/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/p3b_c4_ms_bld_royal_jousting_grandstand_pavilion.js
 * Phase 3B (Wave P3B22 Seat 1) Reworked Morningstar Harvest Tourney Module:
 * `c4_ms_bld_royal_jousting_grandstand_pavilion` - 晨星皇家马上比武观礼主亭
 * (Royal Jousting Grandstand Pavilion).
 *
 * Phase 3B Repairs & Royal Tourney Pavilion Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Symmetric East and West 1.50m-wide 32-step continuous solid-riser stone-and-oak
 *         grandstand staircases ascending from Floor 1 Knight Marshalling Concourse (0.00m)
 *         directly to Floor 2 Royal Viewing Box & Tiered Grandstand (3.20m), with generous
 *         stairwell cutouts (>= 2.80m clear headroom) and solidly seated 2F balustrades
 *         on uncut floor slab (`levels: [0, 3.2]`).
 *  2. True hollowed concourse portals (`g.clearBox`, zero blocking glass):
 *       - South and North central arched tournament concourse portals (2.40m wide x 2.60m high)
 *         cleanly carved with zero obstructing glass.
 *  3. Authentic Morningstar royal pavilion craft & nocturnal torch glow:
 *       - Warm white-stone & marble-trimmed masonry plinth flush at y = 0, gilded oak
 *         colonnade & 2F open viewing loggia, tiered crimson-velvet grandstand benches,
 *         central royal throne box, 1F herald registration counter & trophy chest,
 *         pointed crimson-and-gold striped tent-pavilion roof, royal heraldic banners,
 *         and warm nocturnal torch braziers & golden pavilion lanterns.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `tourney_herald_bell`: swaying gilded-brass tournament start bell beneath the
 *         South royal viewing loggia arch.
 *       - `royal_pavilion_pennant_vane`: rotating gilded & royal-blue heraldic finial
 *         vane crowning the pointed pavilion spire.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes
 *     without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_ms_bld_royal_jousting_grandstand_pavilion';

const VS = 0.10; // 100mm warm stone, gilded oak & royal pavilion craft
const GRID_W = 148; // 14.80m width
const GRID_H = 116; // 11.60m height
const GRID_D = 120; // 12.00m depth

const GRADE = 0; // 0.00m Floor 1 Knight Marshalling Arcade & Entry Concourse
const FLOOR2 = 32; // 3.20m Floor 2 Royal Viewing Box & Tiered Grandstand
const EAVES = 66; // 6.60m Pavilion Canopy Eaves Ring
const CANOPY_TOP = 102; // 10.20m Pointed Crimson-and-Gold Pavilion Crown
const SPIRE_TOP = 112; // 11.20m Royal Finial Weathervane Crown

const MID = 74; // X centerline (7.40m)
const MID_Z = 60; // Z centerline (6.00m)

// Main Grandstand Pavilion Footprint (11.60m wide x 7.60m deep)
const GP_X0 = 16;
const GP_X1 = 132;
const GP_Z0 = 20;
const GP_Z1 = 96;

// South & North Central Concourse Arch Portals (2.40m wide x 2.60m high)
const DOOR_W = 24;
const DOOR_H = 26;

// Symmetric East & West Grandstand Staircases (1F 0.0m -> 2F 3.2m), 32 steps South -> North
const ST_W_X0 = 22;
const ST_W_X1 = 36;
const ST_E_X0 = 112;
const ST_E_X1 = 126;
const ST_Z_START = 82; // z = 82 (y=1) -> z = 51 (y=32)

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
  storyHeightsMeters: Object.freeze([3.2, 3.4]),
  doorClearWidthM: 2.4,
  doorClearHeightM: 2.6,
  footprintMeters: Object.freeze({ width: 11.6, depth: 7.6 }),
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
  floors: Object.freeze([0, 3.2]),
  storyHeightsMeters: Object.freeze([3.2, 3.4]),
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
      boundsVoxels: Object.freeze({ x0: GP_X0 + 3, x1: GP_X1 - 3, y0: 1, y1: FLOOR2 - 1, z0: GP_Z0 + 3, z1: GP_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_royal_viewing_box_and_grandstand',
      name: '二层皇家观礼包厢与阶梯看台席',
      floor: 2,
      floorYMeters: 3.2,
      boundsVoxels: Object.freeze({ x0: GP_X0 + 3, x1: GP_X1 - 3, y0: FLOOR2 + 1, y1: EAVES - 1, z0: GP_Z0 + 3, z1: GP_Z1 - 3 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_grandstand_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_W_X0, x1: ST_W_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 31, z1: ST_Z_START }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'east_grandstand_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_E_X0, x1: ST_E_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 31, z1: ST_Z_START }),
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
      boundsVoxels: Object.freeze({ x0: MID - 12, x1: MID + 12, y0: 1, y1: DOOR_H, z0: GP_Z1 - 3, z1: GP_Z1 + 3 }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BELL_KEY,
    kind: 'tourney_herald_bell',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(EAVES - 2), toLocalZ(GP_Z1 + 1)]),
    amplitude: 0.22,
    periodSec: 3.6,
    phase: 0.2,
  }),
  Object.freeze({
    node: VANE_KEY,
    kind: 'royal_pavilion_pennant_vane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(SPIRE_TOP - 2), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GP_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GP_Z1 + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GP_Z1 - 6) }) }),
    }),
    Object.freeze({
      id: 'socket_herald_registration_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(96), y: 0, z: toLocalZ(44) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(96), y: 0, z: toLocalZ(38) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(96), y: 0, z: toLocalZ(48) }) }),
    }),
    Object.freeze({
      id: 'socket_royal_throne_seat',
      role: 'seat',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(60) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(62) }) }),
    }),
    Object.freeze({
      id: 'socket_tourney_trophy_chest',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(102), y: 0, z: toLocalZ(34) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(102), y: 0, z: toLocalZ(30) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(102), y: 0, z: toLocalZ(36) }) }),
    }),
    Object.freeze({
      id: 'socket_tourney_herald_bell',
      role: 'control',
      part: BELL_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(GP_Z1 - 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(GP_Z1 - 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(GP_Z1 - 8) }) }),
    }),
    Object.freeze({
      id: 'socket_royal_pavilion_pennant_vane',
      role: 'control',
      part: VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(MID_Z + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(MID_Z + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(MID_Z + 16) }) }),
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
      at: Object.freeze([toLocalX(96), 1.0, toLocalZ(36)]),
    }),
    Object.freeze({
      id: 'seat_royal_viewing_throne',
      kind: 'seat',
      socket: 'socket_royal_throne_seat',
      at: Object.freeze([toLocalX(MID), 3.7, toLocalZ(50)]),
    }),
    Object.freeze({
      id: 'storage_tourney_trophy_chest',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['trophy', 'banner', 'weapon', 'coin']),
      socket: 'socket_tourney_trophy_chest',
      at: Object.freeze([toLocalX(102), 0.5, toLocalZ(27)]),
    }),
    Object.freeze({
      id: 'control_tourney_herald_bell',
      kind: 'control',
      node: BELL_KEY,
      socket: 'socket_tourney_herald_bell',
      at: Object.freeze([toLocalX(MID), 6.0, toLocalZ(GP_Z1 + 1)]),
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  const plinth = P.stonePlinth;
  const whiteStone = P.whiteStone;
  const stoneAlt = P.stoneAlt;
  const marble = P.marbleTrim;
  const oakGilded = P.oakGilded;
  const oakDark = P.oakDark;
  const royalBlue = P.royalBlue;
  const harvestGold = P.harvestGold;
  const goldBright = P.goldBright;
  const crimson = P.crimsonVelvet;
  const steel = P.steel;
  const lampGold = P.lampGold;
  const torchEmber = P.torchEmber;

  // =========================================================================
  // 1. WARM STONE PLINTH (y = 0) & 1F KNIGHT MARSHALLING ARCADE WALLS
  // =========================================================================
  // Flush ground apron (bufMinY === 0)
  g.box(12, GRADE, 16, 136, GRADE, 104, plinth, 'ashlar');
  g.box(GP_X0 + 2, GRADE, GP_Z0 + 2, GP_X1 - 2, GRADE, GP_Z1 - 2, stoneAlt, 'ashlar');

  // 1F Warm White-Stone Perimeter Walls (y = 1 .. FLOOR2)
  g.box(GP_X0, 1, GP_Z0, GP_X1, FLOOR2, GP_Z0 + 2, whiteStone, 'ashlar'); // North
  g.box(GP_X0, 1, GP_Z1 - 2, GP_X1, FLOOR2, GP_Z1, whiteStone, 'ashlar'); // South
  g.box(GP_X0, 1, GP_Z0, GP_X0 + 2, FLOOR2, GP_Z1, whiteStone, 'ashlar'); // West
  g.box(GP_X1 - 2, 1, GP_Z0, GP_X1, FLOOR2, GP_Z1, whiteStone, 'ashlar'); // East

  // Marble Corner Buttresses & Gilded Belt Course
  for (const [bx0, bx1] of [[GP_X0 - 2, GP_X0 + 2], [GP_X1 - 2, GP_X1 + 2]]) {
    for (const [bz0, bz1] of [[GP_Z0 - 2, GP_Z0 + 2], [GP_Z1 - 2, GP_Z1 + 2]]) {
      g.box(bx0, 1, bz0, bx1, FLOOR2, bz1, marble, 'ashlar');
    }
  }
  g.box(GP_X0 - 1, FLOOR2 - 1, GP_Z0 - 1, GP_X1 + 1, FLOOR2, GP_Z0 + 2, harvestGold, 'metal');
  g.box(GP_X0 - 1, FLOOR2 - 1, GP_Z1 - 2, GP_X1 + 1, FLOOR2, GP_Z1 + 1, harvestGold, 'metal');
  g.box(GP_X0 - 1, FLOOR2 - 1, GP_Z0 - 1, GP_X0 + 2, FLOOR2, GP_Z1 + 1, harvestGold, 'metal');
  g.box(GP_X1 - 2, FLOOR2 - 1, GP_Z0 - 1, GP_X1 + 1, FLOOR2, GP_Z1 + 1, harvestGold, 'metal');

  // =========================================================================
  // 2. SOUTH & NORTH TRUE HOLLOWED CONCOURSE ARCH PORTALS (ZERO GLASS)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 62
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 86

  for (const [pz, pOut] of [[GP_Z1, 3], [GP_Z0, -3]]) {
    const zMin = Math.min(pz, pz + pOut);
    const zMax = Math.max(pz, pz + pOut);
    g.box(doorX0 - 3, 1, zMin, doorX0 - 1, DOOR_H + 3, zMax, marble, 'ashlar');
    g.box(doorX1 + 1, 1, zMin, doorX1 + 3, DOOR_H + 3, zMax, marble, 'ashlar');
    g.box(doorX0 - 4, DOOR_H + 1, zMin, doorX1 + 4, DOOR_H + 4, zMax, harvestGold, 'metal');
    g.clearBox(doorX0, 1, pz - 4, doorX1, DOOR_H, pz + 4);
  }
  // Nocturnal Royal Torch Braziers flanking South Concourse Portal
  for (const tx of [doorX0 - 6, doorX1 + 6]) {
    g.box(tx - 1, 1, GP_Z1 + 2, tx + 1, 14, GP_Z1 + 4, plinth, 'ashlar');
    g.box(tx - 1, 15, GP_Z1 + 2, tx + 1, 16, GP_Z1 + 4, steel, 'metal');
    g.box(tx, 17, GP_Z1 + 3, tx, 20, GP_Z1 + 3, torchEmber, 'emissive');
  }

  // =========================================================================
  // 3. FLOOR 2 GRANDSTAND SLAB & SYMMETRIC EAST/WEST STAIRCASES (0.0m -> 3.2m)
  // =========================================================================
  g.box(GP_X0 + 1, FLOOR2 - 1, GP_Z0 + 1, GP_X1 - 1, FLOOR2, GP_Z1 - 1, oakGilded, 'timber');
  // Generous stairwell cutouts in FLOOR2 slab above West & East staircases
  g.clearBox(ST_W_X0, FLOOR2 - 1, ST_Z_START - 30, ST_W_X1, FLOOR2 + 1, ST_Z_START + 3);
  g.clearBox(ST_E_X0, FLOOR2 - 1, ST_Z_START - 30, ST_E_X1, FLOOR2 + 1, ST_Z_START + 3);

  // 32 continuous solid-riser steps on both West & East sides: z=82 (y=1) -> z=51 (y=32)
  for (let s = 0; s < 32; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_W_X0, GRADE + 1, sz, ST_W_X1, sy, sz, oakDark, 'timber');
    g.box(ST_W_X0, sy, sz, ST_W_X1, sy, sz, shadeColorHex(P.whiteStone, 0.96), 'ashlar');
    g.box(ST_E_X0, GRADE + 1, sz, ST_E_X1, sy, sz, oakDark, 'timber');
    g.box(ST_E_X0, sy, sz, ST_E_X1, sy, sz, shadeColorHex(P.whiteStone, 0.96), 'ashlar');
  }
  // 2F stairwell guardrails seated solidly on uncut FLOOR2 slab
  g.box(ST_W_X1 + 1, FLOOR2 + 1, ST_Z_START - 31, ST_W_X1 + 2, FLOOR2 + 9, ST_Z_START + 3, oakDark, 'timber');
  g.box(ST_W_X0 - 1, FLOOR2 + 1, ST_Z_START + 4, ST_W_X1 + 2, FLOOR2 + 9, ST_Z_START + 5, oakDark, 'timber');

  g.box(ST_E_X0 - 2, FLOOR2 + 1, ST_Z_START - 31, ST_E_X0 - 1, FLOOR2 + 9, ST_Z_START + 3, oakDark, 'timber');
  g.box(ST_E_X0 - 2, FLOOR2 + 1, ST_Z_START + 4, ST_E_X1 + 1, FLOOR2 + 9, ST_Z_START + 5, oakDark, 'timber');

  // =========================================================================
  // 4. 2F ROYAL VIEWING LOGGIA, TIERED SEATS & CRIMSON-GOLD PAVILION ROOF
  // =========================================================================
  // 2F Rear & Side Masonry Walls (North, West, East) + Open South Royal Viewing Loggia
  g.box(GP_X0, FLOOR2 + 1, GP_Z0, GP_X1, EAVES, GP_Z0 + 2, whiteStone, 'ashlar'); // North
  g.box(GP_X0, FLOOR2 + 1, GP_Z0, GP_X0 + 2, EAVES, GP_Z1, whiteStone, 'ashlar'); // West
  g.box(GP_X1 - 2, FLOOR2 + 1, GP_Z0, GP_X1, EAVES, GP_Z1, whiteStone, 'ashlar'); // East
  // Open South Viewing Loggia Balustrade (y = FLOOR2 + 1 .. FLOOR2 + 9) & Gilded Columns
  g.box(GP_X0, FLOOR2 + 1, GP_Z1 - 2, GP_X1, FLOOR2 + 9, GP_Z1, marble, 'ashlar');
  g.box(GP_X0, FLOOR2 + 8, GP_Z1 - 2, GP_X1, FLOOR2 + 9, GP_Z1, crimson, 'plaster');
  for (const cx of [GP_X0, 44, 62, 86, 104, GP_X1 - 3]) {
    g.box(cx, FLOOR2 + 1, GP_Z1 - 3, cx + 3, EAVES, GP_Z1, oakGilded, 'timber');
  }
  // Eaves Perimeter Gilded Oak & Royal-Blue Frieze Ring
  g.box(GP_X0 - 2, EAVES - 2, GP_Z0 - 2, GP_X1 + 2, EAVES, GP_Z1 + 2, royalBlue, 'plaster');
  g.clearBox(GP_X0 + 4, EAVES - 2, GP_Z0 + 4, GP_X1 - 4, EAVES, GP_Z1 - 4);
  g.box(GP_X0 - 2, EAVES, GP_Z0 - 2, GP_X1 + 2, EAVES + 1, GP_Z1 + 2, harvestGold, 'metal');
  g.clearBox(GP_X0 + 4, EAVES, GP_Z0 + 4, GP_X1 - 4, EAVES + 1, GP_Z1 - 4);

  // Pointed Crimson-and-Gold Striped Royal Pavilion Roof (full horizontal & vertical overlap)
  const canopyH = CANOPY_TOP - (EAVES + 1); // 35
  const maxRX = Math.floor((GP_X1 - GP_X0) / 2) + 2; // 60
  const maxRZ = Math.floor((GP_Z1 - GP_Z0) / 2) + 2; // 40
  let prevRX = maxRX;
  let prevRZ = maxRZ;
  for (let dy = 0; dy <= canopyH; dy += 1) {
    const t = dy / canopyH;
    const rx = Math.max(4, Math.round(maxRX * (1 - t * 0.92)));
    const rz = Math.max(4, Math.round(maxRZ * (1 - t * 0.92)));
    const tx = Math.max(4, prevRX - rx + 2);
    const tz = Math.max(4, prevRZ - rz + 2);
    const y = EAVES + 1 + dy;
    const stripeCol = Math.floor(dy / 4) % 2 === 0 ? crimson : harvestGold;
    g.box(MID - prevRX, y, MID_Z - prevRZ, MID + prevRX, y + 1, MID_Z - prevRZ + tz, stripeCol, 'plaster');
    g.box(MID - prevRX, y, MID_Z + prevRZ - tz, MID + prevRX, y + 1, MID_Z + prevRZ, stripeCol, 'plaster');
    g.box(MID - prevRX, y, MID_Z - prevRZ, MID - prevRX + tx, y + 1, MID_Z + prevRZ, stripeCol, 'plaster');
    g.box(MID + prevRX - tx, y, MID_Z - prevRZ, MID + prevRX, y + 1, MID_Z + prevRZ, stripeCol, 'plaster');
    prevRX = rx;
    prevRZ = rz;
  }
  // Pavilion Crown Cap & Finial Mast
  g.box(MID - 6, CANOPY_TOP, MID_Z - 6, MID + 6, CANOPY_TOP + 2, MID_Z + 6, goldBright, 'metal');
  g.box(MID - 1, CANOPY_TOP + 2, MID_Z - 1, MID + 1, SPIRE_TOP, MID_Z + 1, goldBright, 'metal');

  // =========================================================================
  // 5. 1F MARSHALLING PROPS & 2F ROYAL THRONE BOX + TIERED GRANDSTAND SEATS
  // =========================================================================
  // 1F East Tourney Herald Registration Counter & Royal Trophy Chest
  g.box(88, 1, 32, 106, 9, 38, oakGilded, 'timber');
  g.box(87, 10, 31, 107, 10, 39, harvestGold, 'metal');
  g.box(96, 11, 34, 98, 14, 36, lampGold, 'emissive');
  g.box(96, 1, 24, 108, 7, 30, oakDark, 'timber');
  g.box(96, 4, 24, 108, 5, 30, goldBright, 'metal');
  // 1F West Knight Armor & Lance Rack
  g.box(40, 1, 25, 56, 16, 29, oakDark, 'timber');
  g.box(42, 4, 29, 54, 14, 30, steel, 'metal');

  // 2F Central Royal Viewing Throne Box (crimson velvet carpet & gilded canopy throne)
  g.box(62, FLOOR2 + 1, 44, 86, FLOOR2 + 2, 62, crimson, 'plaster');
  g.box(70, FLOOR2 + 3, 46, 78, FLOOR2 + 12, 52, oakGilded, 'timber');
  g.box(71, FLOOR2 + 4, 48, 77, FLOOR2 + 7, 52, crimson, 'plaster');
  g.box(70, FLOOR2 + 13, 46, 78, FLOOR2 + 14, 48, goldBright, 'metal');
  // 2F Flanking Tiered Grandstand Benches (West & East of Royal Box)
  for (const [bx0, bx1] of [[42, 58], [90, 106]]) {
    g.box(bx0, FLOOR2 + 1, 66, bx1, FLOOR2 + 5, 72, oakDark, 'timber');
    g.box(bx0, FLOOR2 + 5, 66, bx1, FLOOR2 + 6, 72, crimson, 'plaster');
    g.box(bx0, FLOOR2 + 1, 76, bx1, FLOOR2 + 8, 82, oakDark, 'timber');
    g.box(bx0, FLOOR2 + 8, 76, bx1, FLOOR2 + 9, 82, crimson, 'plaster');
  }
  // 2F Nocturnal Pavilion Lanterns anchored under South viewing loggia frieze
  for (const lx of [46, 102]) {
    g.box(lx, EAVES - 6, GP_Z1 - 2, lx, EAVES - 2, GP_Z1 - 2, steel, 'metal');
    g.box(lx - 1, EAVES - 9, GP_Z1 - 3, lx + 1, EAVES - 6, GP_Z1 - 1, lampGold, 'emissive');
  }

  // =========================================================================
  // 6. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 6A. `tourney_herald_bell`: Swaying Gilded-Brass Tournament Bell on South Loggia Arch
  g.box(MID, EAVES - 5, GP_Z1 + 1, MID, EAVES - 1, GP_Z1 + 1, steel, BELL_KEY);
  g.box(MID - 2, EAVES - 9, GP_Z1 - 1, MID + 2, EAVES - 5, GP_Z1 + 3, goldBright, BELL_KEY);

  // 6B. `royal_pavilion_pennant_vane`: Rotating Heraldic Finial Vane on Spire
  g.box(MID - 7, SPIRE_TOP - 2, MID_Z, MID + 7, SPIRE_TOP - 1, MID_Z, goldBright, VANE_KEY);
  g.box(MID + 2, SPIRE_TOP, MID_Z, MID + 7, SPIRE_TOP + 2, MID_Z, royalBlue, VANE_KEY);

  // =========================================================================
  // 7. RECESSED LANCET WINDOWS (`glassPanes`, strictly outside portals)
  // =========================================================================
  const glassPanes = [];
  const royalWarmGlass = 0xf0d290;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, oakGilded, 'timber');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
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

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign) {
    g.box(wxWall - 1, wy0 - 1, wz0 - 1, wxWall + 1, wy1 + 1, wz1 + 1, oakGilded, 'timber');
    g.clearBox(wxWall - 2, wy0, wz0, wxWall + 2, wy1, wz1);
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

  // 1F South flanking windows (clear of portal 62..86)
  carveWindowZ(38, 48, 10, 22, GP_Z1 - 1, 1);
  carveWindowZ(100, 110, 10, 22, GP_Z1 - 1, 1);
  // 2F North rear gallery windows
  carveWindowZ(44, 58, FLOOR2 + 10, FLOOR2 + 22, GP_Z0 + 1, -1);
  carveWindowZ(90, 104, FLOOR2 + 10, FLOOR2 + 22, GP_Z0 + 1, -1);
  // 2F West & East side windows
  carveWindowX(GP_X0 + 1, 52, 66, FLOOR2 + 10, FLOOR2 + 22, -1);
  carveWindowX(GP_X1 - 1, 52, 66, FLOOR2 + 10, FLOOR2 + 22, 1);

  // =========================================================================
  // 8. BRACKETED ROYAL HERALDIC BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  // South eaves solid frieze anchors at x = 52 & x = 96
  for (const bx of [52, 96]) {
    g.box(bx - 3, EAVES - 2, GP_Z1 + 3, bx + 3, EAVES - 1, GP_Z1 + 3, harvestGold, 'metal');
    g.box(bx - 2, EAVES - 2, GP_Z1, bx - 2, EAVES - 1, GP_Z1 + 3, harvestGold, 'metal');
    g.box(bx + 2, EAVES - 2, GP_Z1, bx + 2, EAVES - 1, GP_Z1 + 3, harvestGold, 'metal');
  }
  // North 2F solid piers at x = 32 & x = 116
  for (const bx of [32, 116]) {
    g.box(bx - 3, FLOOR2 + 24, GP_Z0 - 3, bx + 3, FLOOR2 + 25, GP_Z0 - 3, harvestGold, 'metal');
    g.box(bx - 2, FLOOR2 + 24, GP_Z0 - 3, bx - 2, FLOOR2 + 25, GP_Z0, harvestGold, 'metal');
    g.box(bx + 2, FLOOR2 + 24, GP_Z0 - 3, bx + 2, FLOOR2 + 25, GP_Z0, harvestGold, 'metal');
  }
  // West & East 2F solid piers North of side windows (z = 36)
  g.box(GP_X0 - 3, FLOOR2 + 24, 32, GP_X0 - 3, FLOOR2 + 25, 40, harvestGold, 'metal');
  g.box(GP_X0 - 3, FLOOR2 + 24, 33, GP_X0, FLOOR2 + 25, 33, harvestGold, 'metal');
  g.box(GP_X0 - 3, FLOOR2 + 24, 39, GP_X0, FLOOR2 + 25, 39, harvestGold, 'metal');

  g.box(GP_X1 + 3, FLOOR2 + 24, 32, GP_X1 + 3, FLOOR2 + 25, 40, harvestGold, 'metal');
  g.box(GP_X1, FLOOR2 + 24, 33, GP_X1 + 3, FLOOR2 + 25, 33, harvestGold, 'metal');
  g.box(GP_X1, FLOOR2 + 24, 39, GP_X1 + 3, FLOOR2 + 25, 39, harvestGold, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(52), toLocalY(EAVES - 2), toLocalZ(GP_Z1 + 3)]),
      size: Object.freeze([0.75, 2.10]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.crimsonVelvet,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(96), toLocalY(EAVES - 2), toLocalZ(GP_Z1 + 3)]),
      size: Object.freeze([0.75, 2.10]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.royalBlue,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(32), toLocalY(FLOOR2 + 24), toLocalZ(GP_Z0 - 3)]),
      size: Object.freeze([0.75, 2.10]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.harvestGold,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(116), toLocalY(FLOOR2 + 24), toLocalZ(GP_Z0 - 3)]),
      size: Object.freeze([0.75, 2.10]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.royalBlue,
      pin: 'top',
      amplitude: 0.14,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(GP_X0 - 3), toLocalY(FLOOR2 + 24), toLocalZ(36)]),
      size: Object.freeze([0.75, 2.10]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.crimsonVelvet,
      pin: 'top',
      amplitude: 0.14,
      phase: 3.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(GP_X1 + 3), toLocalY(FLOOR2 + 24), toLocalZ(36)]),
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
