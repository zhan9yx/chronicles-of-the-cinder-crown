/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_tiefling_darkiron_spire_house.js
 * Phase 3B (Wave P3B29 Seat 3) -> U1F13 Variant B In-Place 0.0625m Precision Upgrade:
 * `c7_homeb_tiefling_darkiron_spire_house` - 玄铁尖顶楼 / 提夫林暗铁尖塔屋
 * (Tiefling Darkiron Gothic Spire House).
 *
 * 6.25cm Micro-Voxel Architecture & Craft Preservation:
 *  1. Continuous walkable 1F -> 2F obsidian-and-copper staircase along the North-East interior bay
 *     ascending from Floor 1 Darkiron Cinder Parlor (0.00m) directly to Floor 2 Gothic Stargazing
 *     Study & Cantilevered Balcony (3.375m), with full-height stairwell clearance and solidly
 *     seated 2F darkiron guardrails.
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass) enhanced with ArchitecturalRelief
 *     `archRing` gothic voussoirs and `steppedPier` buttress pilasters on all four facades:
 *     South pointed gothic entrance portal, North rear service doorway, and 2F South stargazing
 *     balcony doorway.
 *  3. Authentic Tiefling Darkiron Gothic Spire craft & nocturnal ember-red glow:
 *     Volcanic obsidian plinth flush at y = 0, twin bronze-caged entry ember braziers, crimson-ochre
 *     brick masonry (`paint('ashlar', ...)`), black-iron buttresses & tie-rods, cantilevered 2F
 *     cast-iron stargazing balcony on curved corbels, West cinder hearth with continuous hollow
 *     smoke flue, steep obsidian-slate gothic spire roof with upturned horned darkiron corner eaves
 *     and crowning octagonal thorn spirelet, 8 pointed gothic lancet windows (`glassPanes`), and
 *     4 crimson-and-gold gothic banners (`clothParts`).
 *  4. Two named movable child submeshes bound in `handle.object3D`, `kineticParts`, and `atomicSpec`:
 *     `darkiron_gable_lantern` and `spire_astrolabe_ring`.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`) with flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_tiefling_darkiron_spire_house';

const VS = 0.0625; // 62.5mm obsidian, darkiron & crimson masonry craft (S = 1.6x from 0.10m)
const S = 1.6;
const sc = (v) => Math.round(v * S);

const GRID_W = 208; // 13.00m grid
const GRID_H = 200; // 12.50m grid
const GRID_D = 200; // 12.50m grid

const GRADE = 0; // 0.00m Floor 1 Darkiron Cinder Parlor
const FLOOR2 = sc(34); // 54 -> 3.375m Floor 2 Gothic Stargazing Study & Balcony
const EAVES = sc(66); // 106 -> 6.625m Upturned Horned Darkiron Eaves Plate
const RIDGE = sc(100); // 160 -> 10.00m Steep Obsidian-Slate Gothic Spire Roof Peak
const SPIRE_TOP = sc(118); // 189 -> 11.8125m Crowning Octagonal Iron Thorn Spirelet
const CHIM_TOP = sc(106); // 170 -> 10.625m West Cinder Hearth Chimney Crown

const MID = sc(64); // 102 Grid X centerline
const MID_Z = sc(60); // 96 Grid Z centerline

// Main Spire House Footprint (8.00m wide x 7.20m deep)
const SP_X0 = sc(24); // 38
const SP_X1 = sc(104); // 166
const SP_Z0 = sc(22); // 35
const SP_Z1 = sc(94); // 150

// South Pointed Gothic Main Portal (2.25m wide x 2.625m high)
const DOOR_W = sc(22); // 35
const DOOR_H = sc(26); // 42

// North-East Interior Obsidian-and-Copper Staircase (1F -> 2F), 27 even solid-riser steps South -> North
const ST_X0 = sc(86); // 138
const ST_X1 = sc(100); // 160
const ST_Z_START = sc(70); // 112 -> 59

// West Cinder Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = sc(16); // 26
const CHIM_X1 = sc(28); // 45
const CHIM_Z0 = sc(48); // 77
const CHIM_Z1 = sc(62); // 99
const FLUE_X0 = sc(20); // 32
const FLUE_X1 = sc(24); // 38
const FLUE_Z0 = sc(53); // 85
const FLUE_Z1 = sc(57); // 91

// Movable child submesh keys
const GABLE_LANTERN_KEY = 'darkiron_gable_lantern';
const ASTROLABE_RING_KEY = 'spire_astrolabe_ring';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

const CINDER_HEARTH_SPEC = Object.freeze({
  id: 'darkiron_spire_cinder_hearth',
  roomId: 'ground_darkiron_cinder_parlor',
  kind: 'tiefling_cinder_hearth',
  firebox: Object.freeze({
    x: toLocalX(sc(24)),
    y: toLocalY(sc(4)),
    z: toLocalZ(sc(55)),
    minX: toLocalX(CHIM_X0 + 5),
    maxX: toLocalX(CHIM_X1 + 3),
    minY: toLocalY(1),
    maxY: toLocalY(sc(13)),
    minZ: toLocalZ(CHIM_Z0 + 3),
    maxZ: toLocalZ(CHIM_Z1 - 3),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(sc(8)),
    topY: toLocalY(CHIM_TOP + 2),
  }),
  smokeExit: Object.freeze({
    x: toLocalX(sc(22)),
    y: toLocalY(CHIM_TOP + 3),
    z: toLocalZ(sc(55)),
  }),
});

export const spec = Object.freeze({
  id: entryId,
  name: '玄铁尖顶楼',
  nameEn: 'Tiefling Darkiron Gothic Spire House',
  buildingRole: 'tiefling_spire_dwelling',
  homelandGroup: 'tiefling_cindervein',
  polityId: 'marches_ironthorn',
  roofStyle: 'horned_iron_eaves',
  voxelSizeMeters: VS,
  isW01: true,
  isHouse: true,
  stories: 2,
  plan: Object.freeze([SP_X0, SP_X1, SP_Z0, SP_Z1]),
  grade: GRADE,
  plate: EAVES,
  treads: 27,
  origin: Object.freeze([0, 0]),
  span: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  doorW: +(DOOR_W * VS).toFixed(4),
  doorH: +(DOOR_H * VS).toFixed(4),
});

export const facadePlan = Object.freeze({
  assetId: entryId,
  style: 'tiefling_obsidian_darkiron_gothic_spire',
  a: SP_X0,
  b: SP_X1,
  c: SP_Z0,
  d: SP_Z1,
  mid: MID,
  grade: GRADE,
  plate: EAVES,
  faces: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'pointed_gothic_portal_with_bronze_horn_keystone_and_ember_braziers',
        'cantilevered_2f_cast_iron_stargazing_balcony_with_astrolabe_and_lantern',
        'steep_obsidian_spire_roof_with_horned_iron_eaves_and_thorn_spirelet',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'north_rear_service_doorway_and_crimson_lancet_windows',
        'stepped_obsidian_corner_buttresses_and_iron_pinnacles',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'west_cinder_hearth_and_thorn_ringed_hollow_flue_chimney',
        'crimson_masonry_with_black_iron_tie_rods',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'gothic_lancet_windows_and_crimson_gold_wall_banners',
        'upturned_horned_darkiron_corner_eaves',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'tiefling_darkiron_spire_house',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 3.375]),
  storyHeightsMeters: Object.freeze([3.375, 3.25]),
  facilities: Object.freeze({
    hearths: Object.freeze([CINDER_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: GRADE,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE + 1,
    cellZ: SP_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: SP_X0,
    b: SP_X1,
    c: SP_Z0,
    d: SP_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_darkiron_cinder_parlor',
      name: '一层暗铁锻炉起居厅',
      floor: 1,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: SP_X0 + 5, x1: SP_X1 - 5, y0: 1, y1: FLOOR2 - 1, z0: SP_Z0 + 5, z1: SP_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_spire_stargazing_study_and_balcony',
      name: '二层暗铁尖塔观星书房与悬挑铁阳台',
      floor: 2,
      floorYMeters: 3.375,
      boundsVoxels: Object.freeze({ x0: SP_X0 + 5, x1: SP_X1 - 5, y0: FLOOR2 + 1, y1: EAVES - 1, z0: SP_Z0 + 5, z1: SP_Z1 + sc(12) }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'northeast_obsidian_darkiron_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 53, z1: ST_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'darkiron_spire_south_portal',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: MID - sc(11), x1: MID + sc(11), y0: 1, y1: DOOR_H, z0: SP_Z1 - 5, z1: SP_Z1 + 5 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'darkiron_spire_cinder_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 5, x1: CHIM_X1 + 3, y0: 1, y1: sc(13), z0: CHIM_Z0 + 3, z1: CHIM_Z1 - 3 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: sc(8), y1: CHIM_TOP + 2, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: GABLE_LANTERN_KEY,
    kind: 'darkiron_gable_lantern',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(EAVES - sc(3)), toLocalZ(SP_Z1 + sc(8))]),
    amplitude: 0.16,
    periodSec: 4.3,
    phase: 0.2,
  }),
  Object.freeze({
    node: ASTROLABE_RING_KEY,
    kind: 'spire_astrolabe_ring',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(74)), toLocalY(FLOOR2 + sc(9)), toLocalZ(SP_Z1 + sc(6))]),
    amplitude: 1.15,
    periodSec: 6.8,
    phase: 0.9,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'tiefling_spire_dwelling',
  storageProfile: Object.freeze({
    kind: 'tiefling_darkiron_strongbox',
    slots: 20,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_darkiron_spire_south_portal',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(SP_Z1 + sc(14)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(SP_Z1 + sc(4)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(SP_Z1 - sc(6)) }) }),
    }),
    Object.freeze({
      id: 'socket_cinder_hearth_station',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(38)), y: 0, z: toLocalZ(sc(55)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(31)), y: 0, z: toLocalZ(sc(55)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(42)), y: 0, z: toLocalZ(sc(55)) }) }),
    }),
    Object.freeze({
      id: 'socket_parlor_ledger_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(48)), y: 0, z: toLocalZ(sc(74)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(48)), y: 0, z: toLocalZ(sc(68)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(48)), y: 0, z: toLocalZ(sc(78)) }) }),
    }),
    Object.freeze({
      id: 'socket_darkiron_chest_storage',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: 3.375, z: toLocalZ(sc(38)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: 3.375, z: toLocalZ(sc(32)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: 3.375, z: toLocalZ(sc(42)) }) }),
    }),
    Object.freeze({
      id: 'socket_darkiron_gable_lantern',
      role: 'control',
      part: GABLE_LANTERN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.375, z: toLocalZ(SP_Z1 + sc(6)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.375, z: toLocalZ(SP_Z1 + sc(8)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.375, z: toLocalZ(SP_Z1 + sc(4)) }) }),
    }),
    Object.freeze({
      id: 'socket_spire_astrolabe_ring',
      role: 'control',
      part: ASTROLABE_RING_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(68)), y: 3.375, z: toLocalZ(SP_Z1 + sc(6)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(72)), y: 3.375, z: toLocalZ(SP_Z1 + sc(6)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: 3.375, z: toLocalZ(SP_Z1 + sc(4)) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_darkiron_spire_south',
      kind: 'door',
      socket: 'socket_darkiron_spire_south_portal',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(SP_Z1)]),
    }),
    Object.freeze({
      id: 'station_cinder_hearth',
      kind: 'station',
      domain: 'crafting',
      socket: 'socket_cinder_hearth_station',
      at: Object.freeze([toLocalX(sc(29)), 0.4, toLocalZ(sc(55))]),
    }),
    Object.freeze({
      id: 'counter_parlor_ledger',
      kind: 'counter',
      socket: 'socket_parlor_ledger_counter',
      at: Object.freeze([toLocalX(sc(48)), 0.9, toLocalZ(sc(66))]),
    }),
    Object.freeze({
      id: 'storage_darkiron_chest',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['metal', 'relic', 'document', 'gear']),
      socket: 'socket_darkiron_chest_storage',
      at: Object.freeze([toLocalX(sc(44)), 3.9, toLocalZ(sc(28))]),
    }),
    Object.freeze({
      id: 'control_darkiron_gable_lantern',
      kind: 'control',
      node: GABLE_LANTERN_KEY,
      socket: 'socket_darkiron_gable_lantern',
      at: Object.freeze([toLocalX(MID), toLocalY(EAVES - sc(3)), toLocalZ(SP_Z1 + sc(8))]),
    }),
    Object.freeze({
      id: 'control_spire_astrolabe_ring',
      kind: 'control',
      node: ASTROLABE_RING_KEY,
      socket: 'socket_spire_astrolabe_ring',
      at: Object.freeze([toLocalX(sc(74)), toLocalY(FLOOR2 + sc(9)), toLocalZ(SP_Z1 + sc(6))]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  // Volcanic obsidian plinth & darkiron masonry
  obsidianDark: 0x221d20,
  obsidianMid: 0x362d30,
  obsidianLight: 0x4f4348,
  floorA: 0x3a3034,
  floorB: 0x523132,

  // Heat-resistant crimson-ochre brick walls & charred timber
  crimsonBrick: 0x6b2f2e,
  crimsonDark: 0x522324,
  crimsonAccent: 0x8c2e2e,
  timberCharred: 0x332624,
  plankWarm: 0x5c3c32,

  // Forged darkiron, red-copper & gilded bronze accents
  darkiron: 0x26282e,
  ironMid: 0x3d414a,
  copperRed: 0xb85c38,
  bronzeGold: 0xd99b43,

  // Steep obsidian-slate roof & nocturnal ember-red / warm-amber glow
  slateRoofA: 0x2b272c,
  slateRoofB: 0x3a3238,
  slateRoofC: 0x473c44,
  emberGlow: 0xff5a22,
  lampCrimson: 0xff7838,
  lampAmber: 0xffb85c,
  crimsonGlass: 0xd94848,
  amberGlass: 0xffa64d,
});

// 6.25cm Surface-Craft Paint Brushes (VoxelV3SurfaceCraft.paint)
const BRUSH = Object.freeze({
  obsidianDark: paint('ashlar', PALETTE.obsidianDark),
  obsidianMid: paint('ashlar', PALETTE.obsidianMid),
  obsidianLight: paint('ashlar', PALETTE.obsidianLight),
  floorA: paint('ashlar', PALETTE.floorA),
  floorB: paint('ashlar', PALETTE.floorB),
  crimsonBrick: paint('ashlar', PALETTE.crimsonBrick),
  crimsonDark: paint('ashlar', PALETTE.crimsonDark),
  crimsonAccent: paint('ashlar', PALETTE.crimsonAccent),
  timberCharred: paint('timber', PALETTE.timberCharred),
  plankWarm: paint('timber', PALETTE.plankWarm),
  darkiron: paint('metal', PALETTE.darkiron),
  ironMid: paint('metal', PALETTE.ironMid),
  copperRed: paint('metal', PALETTE.copperRed),
  bronzeGold: paint('metal', PALETTE.bronzeGold),
  slateRoofA: paint('tile', PALETTE.slateRoofA),
  slateRoofB: paint('tile', PALETTE.slateRoofB),
  slateRoofC: paint('tile', PALETTE.slateRoofC),
  emberGlow: paint('glaze', PALETTE.emberGlow),
  lampCrimson: paint('glaze', PALETTE.lampCrimson),
  lampAmber: paint('glaze', PALETTE.lampAmber),
});

function makeReliefFrame(g, face, plane, defaultKey = 'stone') {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultKey) => {
    raw(u0, v0, d0, u1, v1, d1, color, key);
  };
}

function buildIronSconce(g, x, y, z, glowBrush = BRUSH.lampCrimson) {
  g.box(x - 2, y + 5, z - 2, x + 2, y + 5, z + 2, BRUSH.darkiron, 'metal');
  g.box(x - 2, y, z - 2, x + 2, y + 1, z + 2, BRUSH.darkiron, 'metal');
  g.box(x - 1, y + 2, z - 1, x + 1, y + 4, z + 1, glowBrush, 'emissive_lamp');
  g.box(x - 2, y + 2, z - 2, x - 2, y + 4, z - 2, BRUSH.darkiron, 'metal');
  g.box(x + 2, y + 2, z - 2, x + 2, y + 4, z - 2, BRUSH.darkiron, 'metal');
  g.box(x - 2, y + 2, z + 2, x - 2, y + 4, z + 2, BRUSH.darkiron, 'metal');
  g.box(x + 2, y + 2, z + 2, x + 2, y + 4, z + 2, BRUSH.darkiron, 'metal');
}

function buildGothicLancet(g, face, wallPos, centerU, yBot, halfW, height, panes, tint = PALETTE.crimsonGlass) {
  const yTop = yBot + height;
  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? wallPos - 4 : wallPos;
    const zOut = face === 'south' ? wallPos : wallPos + 4;
    const zTrim = face === 'south' ? wallPos + 2 : wallPos - 2;
    g.clearBox(centerU - halfW + 1, yBot + 1, zIn, centerU + halfW - 1, yTop - 1, zOut);
    g.box(centerU - halfW - 2, yBot - 2, zIn, centerU + halfW + 2, yBot, zTrim, BRUSH.obsidianLight, 'stone');
    g.box(centerU - halfW - 2, yTop, zIn, centerU + halfW + 2, yTop + 2, zTrim, BRUSH.darkiron, 'metal');
    // ArchitecturalRelief archRing gothic lancet hood
    if (halfW >= 5) {
      const stamp = makeReliefFrame(g, face === 'south' ? 'front' : 'rear', wallPos, 'metal');
      archRing(stamp, {
        center: centerU,
        spring: yTop - 1,
        radius: halfW,
        thickness: 3,
        depth: 3,
        stone: BRUSH.darkiron,
        joint: BRUSH.obsidianDark,
        key: BRUSH.copperRed,
      });
    }
    // Pointed gothic hood finial & fine iron lancet mullions
    g.box(centerU - 1, yTop + halfW + 2, zTrim, centerU + 1, yTop + halfW + 4, zTrim, BRUSH.copperRed, 'metal');
    g.box(centerU - halfW, yBot, zIn, centerU - halfW, yTop, zOut, BRUSH.darkiron, 'metal');
    g.box(centerU + halfW, yBot, zIn, centerU + halfW, yTop, zOut, BRUSH.darkiron, 'metal');
    g.box(centerU, yBot + 1, zOut, centerU, yTop - 1, zOut, BRUSH.darkiron, 'metal');
    g.box(centerU - halfW + 1, Math.round((yBot + yTop) * 0.5), zOut, centerU + halfW - 1, Math.round((yBot + yTop) * 0.5), zOut, BRUSH.darkiron, 'metal');
    panes.push(Object.freeze({
      position: Object.freeze([
        toLocalX(centerU),
        toLocalY((yBot + yTop) * 0.5),
        toLocalZ((zIn + zOut) * 0.5),
      ]),
      size: Object.freeze([+((halfW * 2 - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)]),
      rotation: Object.freeze([0, face === 'south' ? 0 : +Math.PI.toFixed(5), 0]),
      tint,
      opacity: 0.48,
    }));
  } else {
    const xIn = face === 'east' ? wallPos - 4 : wallPos;
    const xOut = face === 'east' ? wallPos : wallPos + 4;
    const xTrim = face === 'east' ? wallPos + 2 : wallPos - 2;
    g.clearBox(xIn, yBot + 1, centerU - halfW + 1, xOut, yTop - 1, centerU + halfW - 1);
    g.box(xIn, yBot - 2, centerU - halfW - 2, xTrim, yBot, centerU + halfW + 2, BRUSH.obsidianLight, 'stone');
    g.box(xIn, yTop, centerU - halfW - 2, xTrim, yTop + 2, centerU + halfW + 2, BRUSH.darkiron, 'metal');
    if (halfW >= 5) {
      const stamp = makeReliefFrame(g, face === 'east' ? 'right' : 'left', wallPos, 'metal');
      archRing(stamp, {
        center: centerU,
        spring: yTop - 1,
        radius: halfW,
        thickness: 3,
        depth: 3,
        stone: BRUSH.darkiron,
        joint: BRUSH.obsidianDark,
        key: BRUSH.copperRed,
      });
    }
    g.box(xTrim, yTop + halfW + 2, centerU - 1, xTrim, yTop + halfW + 4, centerU + 1, BRUSH.copperRed, 'metal');
    g.box(xIn, yBot, centerU - halfW, xOut, yTop, centerU - halfW, BRUSH.darkiron, 'metal');
    g.box(xIn, yBot, centerU + halfW, xOut, yTop, centerU + halfW, BRUSH.darkiron, 'metal');
    g.box(xOut, yBot + 1, centerU, xOut, yTop - 1, centerU, BRUSH.darkiron, 'metal');
    g.box(xOut, Math.round((yBot + yTop) * 0.5), centerU - halfW + 1, xOut, Math.round((yBot + yTop) * 0.5), centerU + halfW - 1, BRUSH.darkiron, 'metal');
    panes.push(Object.freeze({
      position: Object.freeze([
        toLocalX((xIn + xOut) * 0.5),
        toLocalY((yBot + yTop) * 0.5),
        toLocalZ(centerU),
      ]),
      size: Object.freeze([+((halfW * 2 - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)]),
      rotation: Object.freeze([0, face === 'east' ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint,
      opacity: 0.48,
    }));
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];
  const clothParts = [];

  // 1. Volcanic Obsidian Plinth & Checkered Dark-Basalt/Crimson Floor Flush at y = 0
  g.box(sc(14), 0, sc(16), sc(114), 0, sc(112), BRUSH.obsidianDark, 'stone');
  g.box(sc(20), 0, sc(20), sc(108), 0, sc(104), BRUSH.obsidianMid, 'stone');
  g.box(SP_X0 + 4, 0, SP_Z0 + 4, SP_X1 - 4, 0, SP_Z1 - 4, BRUSH.floorA, 'stone');
  for (let fx = SP_X0 + 6; fx <= SP_X1 - 6; fx += 12) {
    for (let fz = SP_Z0 + 6; fz <= SP_Z1 - 6; fz += 12) {
      if ((((fx - SP_X0) / 12 + (fz - SP_Z0) / 12) | 0) % 2 === 0) {
        g.box(fx, 0, fz, Math.min(fx + 8, SP_X1 - 6), 0, Math.min(fz + 8, SP_Z1 - 6), BRUSH.floorB, 'stone');
      }
    }
  }

  // 2. Main Obsidian & Crimson-Ochre Masonry Walls (y = 1..sc(14) obsidian base, y = sc(15)..EAVES crimson brick)
  const wallT = 4;
  const dadoY = sc(14); // 22
  g.box(SP_X0, 1, SP_Z0, SP_X0 + wallT, dadoY, SP_Z1, BRUSH.obsidianMid, 'stone');
  g.box(SP_X1 - wallT, 1, SP_Z0, SP_X1, dadoY, SP_Z1, BRUSH.obsidianMid, 'stone');
  g.box(SP_X0, 1, SP_Z0, SP_X1, dadoY, SP_Z0 + wallT, BRUSH.obsidianMid, 'stone');
  g.box(SP_X0, 1, SP_Z1 - wallT, SP_X1, dadoY, SP_Z1, BRUSH.obsidianMid, 'stone');

  g.box(SP_X0, dadoY + 1, SP_Z0, SP_X0 + wallT, EAVES, SP_Z1, BRUSH.crimsonBrick, 'stone');
  g.box(SP_X1 - wallT, dadoY + 1, SP_Z0, SP_X1, EAVES, SP_Z1, BRUSH.crimsonBrick, 'stone');
  g.box(SP_X0, dadoY + 1, SP_Z0, SP_X1, EAVES, SP_Z0 + wallT, BRUSH.crimsonBrick, 'stone');
  g.box(SP_X0, dadoY + 1, SP_Z1 - wallT, SP_X1, EAVES, SP_Z1, BRUSH.crimsonBrick, 'stone');

  // ArchitecturalRelief steppedPier gothic pilasters on all 4 facades
  const frontStone = makeReliefFrame(g, 'front', SP_Z1, 'stone');
  const rearStone = makeReliefFrame(g, 'rear', SP_Z0, 'stone');
  const eastStone = makeReliefFrame(g, 'right', SP_X1, 'stone');
  const westStone = makeReliefFrame(g, 'left', SP_X0, 'stone');

  for (const pxRaw of [30, 44, 84, 98]) {
    steppedPier(frontStone, {
      center: sc(pxRaw),
      base: 1,
      spring: EAVES - 4,
      half: 2,
      stone: BRUSH.obsidianLight,
      trim: BRUSH.darkiron,
    });
    steppedPier(rearStone, {
      center: sc(pxRaw),
      base: 1,
      spring: EAVES - 4,
      half: 2,
      stone: BRUSH.obsidianLight,
      trim: BRUSH.darkiron,
    });
  }
  for (const pzRaw of [38, 74]) {
    steppedPier(eastStone, {
      center: sc(pzRaw),
      base: 1,
      spring: EAVES - 4,
      half: 2,
      stone: BRUSH.obsidianLight,
      trim: BRUSH.darkiron,
    });
  }
  for (const pzRaw of [34, 70]) {
    steppedPier(westStone, {
      center: sc(pzRaw),
      base: 1,
      spring: EAVES - 4,
      half: 2,
      stone: BRUSH.obsidianLight,
      trim: BRUSH.darkiron,
    });
  }

  // Stepped gothic obsidian corner buttresses with black-iron tension straps & copper pinnacles
  for (const [cx, cz] of [[SP_X0 - 5, SP_Z0 - 5], [SP_X1, SP_Z0 - 5], [SP_X0 - 5, SP_Z1], [SP_X1, SP_Z1]]) {
    g.box(cx, 1, cz, cx + 5, sc(22), cz + 5, BRUSH.obsidianDark, 'stone');
    g.box(cx, sc(22) + 1, cz, cx + 5, EAVES, cz + 5, BRUSH.darkiron, 'metal');
    g.box(cx + 1, EAVES + 1, cz + 1, cx + 4, EAVES + sc(6), cz + 4, BRUSH.copperRed, 'metal');
    g.box(cx + 2, EAVES + sc(6) + 1, cz + 2, cx + 3, EAVES + sc(8), cz + 3, BRUSH.bronzeGold, 'metal');
  }
  // Black-iron tie-rod belt courses at dadoY, FLOOR2 and EAVES
  for (const by of [dadoY, FLOOR2 - 2, EAVES - 2]) {
    g.box(SP_X0 - 2, by, SP_Z0 - 2, SP_X1 + 2, by + 2, SP_Z0, BRUSH.darkiron, 'metal');
    g.box(SP_X0 - 2, by, SP_Z1, SP_X1 + 2, by + 2, SP_Z1 + 2, BRUSH.darkiron, 'metal');
    g.box(SP_X0 - 2, by, SP_Z0 - 2, SP_X0, by + 2, SP_Z1 + 2, BRUSH.darkiron, 'metal');
    g.box(SP_X1, by, SP_Z0 - 2, SP_X1 + 2, by + 2, SP_Z1 + 2, BRUSH.darkiron, 'metal');
  }

  // 3. Floor 2 Charred-Timber & Copper-Trimmed Study Slab (y = FLOOR2 - 2 .. FLOOR2)
  g.box(SP_X0 + 3, FLOOR2 - 2, SP_Z0 + 3, SP_X1 - 3, FLOOR2, SP_Z1 - 3, BRUSH.plankWarm, 'timber');
  for (let jz = SP_Z0 + sc(12); jz <= SP_Z1 - sc(12); jz += sc(14)) {
    g.box(SP_X0 + 4, FLOOR2 - 5, jz, SP_X1 - 4, FLOOR2 - 3, jz + 2, BRUSH.timberCharred, 'timber');
  }

  // 4. South Cantilevered 2F Cast-Iron Stargazing Balcony (x = sc(46..82), z = SP_Z1..SP_Z1+sc(12), y = FLOOR2)
  const balX0 = sc(46);
  const balX1 = sc(82);
  const balD = sc(12); // 19
  g.box(balX0, FLOOR2 - 2, SP_Z1, balX1, FLOOR2, SP_Z1 + balD, BRUSH.darkiron, 'metal');
  g.box(balX0 + 3, FLOOR2, SP_Z1 + 2, balX1 - 3, FLOOR2, SP_Z1 + balD - 2, BRUSH.obsidianLight, 'stone');
  // Curved forged-iron corbel brackets anchoring balcony solidly to South facade wall
  for (const bxRaw of [48, 58, 70, 80]) {
    const bx = sc(bxRaw);
    for (let k = 0; k <= 13; k += 1) {
      g.box(bx - 1, FLOOR2 - 14 + k, SP_Z1 + k, bx + 1, FLOOR2 - 12 + k, SP_Z1 + k + 3, BRUSH.darkiron, 'metal');
    }
  }
  // Wrought-iron gothic thorn balustrade along balcony edges
  g.box(balX0, FLOOR2 + 1, SP_Z1 + balD - 2, balX1, FLOOR2 + 3, SP_Z1 + balD, BRUSH.darkiron, 'metal');
  g.box(balX0, FLOOR2 + sc(8), SP_Z1 + balD - 2, balX1, FLOOR2 + sc(9), SP_Z1 + balD, BRUSH.copperRed, 'metal');
  g.box(balX0, FLOOR2 + sc(8), SP_Z1, balX0 + 2, FLOOR2 + sc(9), SP_Z1 + balD, BRUSH.copperRed, 'metal');
  g.box(balX1 - 2, FLOOR2 + sc(8), SP_Z1, balX1, FLOOR2 + sc(9), SP_Z1 + balD, BRUSH.copperRed, 'metal');
  for (let rx = balX0; rx <= balX1; rx += 6) {
    g.box(rx, FLOOR2 + 1, SP_Z1 + balD - 2, rx + 1, FLOOR2 + sc(9), SP_Z1 + balD, BRUSH.darkiron, 'metal');
  }
  for (let rz = SP_Z1 + 3; rz <= SP_Z1 + balD - 3; rz += 6) {
    g.box(balX0, FLOOR2 + 1, rz, balX0 + 2, FLOOR2 + sc(9), rz + 1, BRUSH.darkiron, 'metal');
    g.box(balX1 - 2, FLOOR2 + 1, rz, balX1, FLOOR2 + sc(9), rz + 1, BRUSH.darkiron, 'metal');
  }

  // Named movable submesh #1: `spire_astrolabe_ring` mounted on solid pedestal on 2F East balcony
  const astX = sc(74);
  const astZ = SP_Z1 + sc(6);
  g.box(astX - 3, FLOOR2 + 1, astZ - 3, astX + 3, FLOOR2 + sc(5), astZ + 3, BRUSH.obsidianMid, 'stone');
  g.box(astX - 2, FLOOR2 + sc(5), astZ - 2, astX + 2, FLOOR2 + sc(13), astZ + 2, BRUSH.copperRed, ASTROLABE_RING_KEY);
  g.box(astX - 6, FLOOR2 + sc(8), astZ - 1, astX + 6, FLOOR2 + sc(10), astZ + 1, BRUSH.bronzeGold, ASTROLABE_RING_KEY);
  g.box(astX - 1, FLOOR2 + sc(8), astZ - 6, astX + 1, FLOOR2 + sc(10), astZ + 6, BRUSH.bronzeGold, ASTROLABE_RING_KEY);
  g.box(astX - 1, FLOOR2 + sc(9), astZ - 1, astX + 1, FLOOR2 + sc(9) + 1, astZ + 1, BRUSH.lampAmber, ASTROLABE_RING_KEY);

  // Named movable submesh #2: `darkiron_gable_lantern` hanging from South 2F iron bracket (touching SP_Z1)
  const lanZ = SP_Z1 + sc(8);
  g.box(MID - 1, EAVES - 3, SP_Z1, MID + 1, EAVES - 1, lanZ, BRUSH.darkiron, 'metal');
  g.box(MID - 1, EAVES - sc(6), lanZ - 1, MID + 1, EAVES - 3, lanZ + 1, BRUSH.darkiron, GABLE_LANTERN_KEY);
  g.box(MID - 2, EAVES - sc(7), lanZ - 2, MID + 2, EAVES - sc(6), lanZ + 2, BRUSH.darkiron, GABLE_LANTERN_KEY);
  g.box(MID - 1, EAVES - sc(9), lanZ - 1, MID + 1, EAVES - sc(7) - 1, lanZ + 1, BRUSH.lampCrimson, GABLE_LANTERN_KEY);
  g.box(MID - 2, EAVES - sc(10), lanZ - 2, MID + 2, EAVES - sc(10) + 1, lanZ + 2, BRUSH.copperRed, GABLE_LANTERN_KEY);

  // 5. True Hollowed Portals (g.clearBox, ZERO blocking glass) + ArchitecturalRelief archRing
  const frontMetal = makeReliefFrame(g, 'front', SP_Z1, 'metal');
  const rearMetal = makeReliefFrame(g, 'rear', SP_Z0, 'metal');

  // 5a. 1F South Pointed Gothic Main Portal (2.25m wide x 2.625m high)
  g.clearBox(MID - sc(11), 1, SP_Z1 - 6, MID + sc(11), DOOR_H, SP_Z1 + 4);
  g.box(MID - sc(13), 1, SP_Z1 - 3, MID - sc(11) - 1, DOOR_H + 3, SP_Z1 + 2, BRUSH.darkiron, 'metal');
  g.box(MID + sc(11) + 1, 1, SP_Z1 - 3, MID + sc(13), DOOR_H + 3, SP_Z1 + 2, BRUSH.darkiron, 'metal');
  archRing(frontMetal, {
    center: MID,
    spring: DOOR_H - 6,
    radius: sc(11),
    thickness: 4,
    depth: 4,
    stone: BRUSH.darkiron,
    joint: BRUSH.obsidianDark,
    key: BRUSH.bronzeGold,
  });
  // Gilded-bronze horned keystone over South portal
  g.box(MID - sc(4), DOOR_H + sc(3), SP_Z1 + 2, MID + sc(4), DOOR_H + sc(4), SP_Z1 + 4, BRUSH.bronzeGold, 'metal');
  g.box(MID - sc(6), DOOR_H + sc(4), SP_Z1 + 2, MID - sc(4), DOOR_H + sc(6), SP_Z1 + 4, BRUSH.bronzeGold, 'metal');
  g.box(MID + sc(4), DOOR_H + sc(4), SP_Z1 + 2, MID + sc(6), DOOR_H + sc(6), SP_Z1 + 4, BRUSH.bronzeGold, 'metal');
  g.box(MID - sc(11), 0, SP_Z1 - 5, MID + sc(11), 0, SP_Z1 + 6, BRUSH.obsidianLight, 'stone');

  // Twin bronze-caged entry ember braziers seated on plinth flanking the South entry
  for (const bxRaw of [64 - 18, 64 + 18]) {
    const bx = sc(bxRaw);
    const bz0 = SP_Z1 + sc(6);
    const bz1 = SP_Z1 + sc(10);
    g.box(bx - 3, 1, bz0, bx + 3, sc(6), bz1, BRUSH.obsidianMid, 'stone');
    g.box(bx - 3, sc(6) + 1, bz0, bx + 3, sc(8), bz1, BRUSH.darkiron, 'metal');
    g.box(bx - 2, sc(8) + 1, bz0 + 1, bx + 2, sc(10), bz1 - 1, BRUSH.emberGlow, 'emissive_lamp');
    g.box(bx - 3, sc(8) + 1, bz0, bx - 3, sc(11), bz0, BRUSH.copperRed, 'metal');
    g.box(bx + 3, sc(8) + 1, bz0, bx + 3, sc(11), bz0, BRUSH.copperRed, 'metal');
    g.box(bx - 3, sc(8) + 1, bz1, bx - 3, sc(11), bz1, BRUSH.copperRed, 'metal');
    g.box(bx + 3, sc(8) + 1, bz1, bx + 3, sc(11), bz1, BRUSH.copperRed, 'metal');
  }
  // Twin wall-bracketed cast-iron sconces flanking the South portal (bridged solidly to SP_Z1)
  g.box(MID - sc(16), sc(23), SP_Z1, MID - sc(16), sc(23) + 1, SP_Z1 + 5, BRUSH.darkiron, 'metal');
  g.box(MID + sc(16), sc(23), SP_Z1, MID + sc(16), sc(23) + 1, SP_Z1 + 5, BRUSH.darkiron, 'metal');
  buildIronSconce(g, MID - sc(16), sc(20), SP_Z1 + 5, BRUSH.lampCrimson);
  buildIronSconce(g, MID + sc(16), sc(20), SP_Z1 + 5, BRUSH.lampCrimson);

  // 5b. 2F South Stargazing Balcony Doorway (1.625m wide x 2.50m high, zero glass)
  g.clearBox(MID - sc(8), FLOOR2 + 1, SP_Z1 - 6, MID + sc(8), FLOOR2 + sc(25), SP_Z1 + 4);
  g.box(MID - sc(9), FLOOR2 + 1, SP_Z1 - 3, MID - sc(8) - 1, FLOOR2 + sc(26), SP_Z1 + 2, BRUSH.darkiron, 'metal');
  g.box(MID + sc(8) + 1, FLOOR2 + 1, SP_Z1 - 3, MID + sc(9), FLOOR2 + sc(26), SP_Z1 + 2, BRUSH.darkiron, 'metal');
  archRing(frontMetal, {
    center: MID,
    spring: FLOOR2 + sc(21),
    radius: sc(8),
    thickness: 3,
    depth: 3,
    stone: BRUSH.copperRed,
    joint: BRUSH.darkiron,
    key: BRUSH.bronzeGold,
  });

  // 5c. 1F North Rear Service Doorway (1.625m wide x 2.50m high, zero glass)
  g.clearBox(MID - sc(8), 1, SP_Z0 - 4, MID + sc(8), sc(25), SP_Z0 + 6);
  archRing(rearMetal, {
    center: MID,
    spring: sc(21),
    radius: sc(8),
    thickness: 3,
    depth: 3,
    stone: BRUSH.darkiron,
    joint: BRUSH.obsidianDark,
    key: BRUSH.copperRed,
  });
  g.box(MID - sc(8), 0, SP_Z0 - 4, MID + sc(8), 0, SP_Z0 + 5, BRUSH.obsidianLight, 'stone');

  // 6. Continuous Walkable Interior Obsidian-and-Copper Staircase (1F 0.0m -> 2F 3.375m, 27 even steps)
  g.clearBox(ST_X0, 1, ST_Z_START - 53, ST_X1, EAVES - 3, ST_Z_START + 3);
  for (let s = 0; s < 27; s += 1) {
    const sy = 2 + s * 2; // 2, 4, ..., 54 (= FLOOR2)
    const sz1 = ST_Z_START - s * 2;
    const sz0 = Math.max(ST_Z_START - 53, sz1 - 1);
    g.box(ST_X0, 1, sz0, ST_X1, sy - 1, sz1, BRUSH.obsidianMid, 'stone');
    g.box(ST_X0, sy, sz0, ST_X1, sy, sz1, BRUSH.plankWarm, 'timber');
  }
  // Solidly seated 2F darkiron & copper stair guardrails on uncut FLOOR2 slab
  const stZEnd = ST_Z_START - 53;
  const stZMid = Math.round((stZEnd + ST_Z_START) * 0.5);
  const stZFront = ST_Z_START + 4;
  g.box(ST_X0 - 2, FLOOR2 + 1, stZEnd, ST_X0 - 1, FLOOR2 + sc(9), stZEnd + 2, BRUSH.darkiron, 'metal');
  g.box(ST_X0 - 2, FLOOR2 + 1, stZMid, ST_X0 - 1, FLOOR2 + sc(9), stZMid + 2, BRUSH.darkiron, 'metal');
  g.box(ST_X0 - 2, FLOOR2 + 1, stZFront, ST_X0 - 1, FLOOR2 + sc(9), stZFront + 2, BRUSH.darkiron, 'metal');
  g.box(ST_X0 - 2, FLOOR2 + sc(8), stZEnd, ST_X0 - 1, FLOOR2 + sc(9), stZFront + 2, BRUSH.copperRed, 'metal');
  g.box(ST_X0 - 2, FLOOR2 + sc(4), stZEnd, ST_X0 - 1, FLOOR2 + sc(5), stZFront + 2, BRUSH.darkiron, 'metal');
  g.box(ST_X0 - 2, FLOOR2 + 1, stZFront, ST_X1, FLOOR2 + sc(9), stZFront + 1, BRUSH.darkiron, 'metal');
  g.box(ST_X0, FLOOR2 + 1, stZFront, ST_X1, FLOOR2 + sc(7), stZFront + 1, BRUSH.copperRed, 'metal');

  // 7. West Cinder Hearth & Thorn-Ringed Continuous Hollow Chimney Flue
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, BRUSH.obsidianMid, 'stone');
  for (const ry of [sc(28), sc(52), sc(76), CHIM_TOP - 3]) {
    g.box(CHIM_X0 - 2, ry, CHIM_Z0 - 2, CHIM_X1 + 2, ry + 2, CHIM_Z1 + 2, BRUSH.darkiron, 'metal');
  }
  g.clearBox(CHIM_X0 + 5, 1, CHIM_Z0 + 5, CHIM_X1 + 3, sc(13), CHIM_Z1 - 5);
  g.clearBox(FLUE_X0, sc(8), FLUE_Z0, FLUE_X1, CHIM_TOP + 3, FLUE_Z1);
  g.box(CHIM_X0 + 3, 1, CHIM_Z0 + 5, CHIM_X0 + 4, sc(13), CHIM_Z1 - 5, BRUSH.crimsonDark, 'stone');
  g.box(CHIM_X0 + 6, 1, CHIM_Z0 + 6, CHIM_X1 - 3, 3, CHIM_Z1 - 6, BRUSH.emberGlow, 'emissive_lamp');
  g.box(CHIM_X1 - 2, sc(14), CHIM_Z0 + 2, CHIM_X1 + 3, sc(15) + 1, CHIM_Z1 - 2, BRUSH.darkiron, 'metal');

  // 8. Steep Gothic Obsidian-Slate Spire Roof, Horned Iron Eaves & Crowning Spirelet
  const roofSteps = RIDGE - EAVES; // 54
  const maxInsetX = sc(38); // 61
  const maxInsetZ = sc(34); // 54
  for (let step = 0; step <= roofSteps; step += 1) {
    const ry = EAVES + step;
    const inset = Math.round((step / roofSteps) * maxInsetX);
    const rx0 = SP_X0 - 6 + inset;
    const rx1 = SP_X1 + 6 - inset;
    const rz0 = SP_Z0 - 6 + Math.min(inset, maxInsetZ);
    const rz1 = SP_Z1 + 6 - Math.min(inset, maxInsetZ);
    if (rx0 >= rx1 || rz0 >= rz1) break;
    const brush = (step % 5 === 0)
      ? BRUSH.darkiron
      : ((step % 3 === 0) ? BRUSH.slateRoofA : ((step % 3 === 1) ? BRUSH.slateRoofB : BRUSH.slateRoofC));
    const band = 6;
    if (step >= roofSteps - 5) {
      g.box(rx0, ry, rz0, rx1, ry, rz1, BRUSH.darkiron, 'metal');
    } else {
      g.box(rx0, ry, rz0, rx1, ry, Math.min(rz0 + band, rz1), brush, 'stone');
      g.box(rx0, ry, Math.max(rz1 - band, rz0), rx1, ry, rz1, brush, 'stone');
      g.box(rx0, ry, rz0, Math.min(rx0 + band, rx1), ry, rz1, brush, 'stone');
      g.box(Math.max(rx1 - band, rx0), ry, rz0, rx1, ry, rz1, brush, 'stone');
    }
  }
  // Upturned horned darkiron corner eaves flaring upward at all four roof corners
  const hornCorners = [
    [SP_X0 - 6, SP_Z0 - 6, -1, -1],
    [SP_X1 + 6, SP_Z0 - 6, 1, -1],
    [SP_X0 - 6, SP_Z1 + 6, -1, 1],
    [SP_X1 + 6, SP_Z1 + 6, 1, 1],
  ];
  for (const [hx, hz, dx, dz] of hornCorners) {
    for (let h = 0; h < 9; h += 1) {
      const cx = hx + dx * h;
      const cz = hz + dz * h;
      const cy = EAVES + h;
      g.box(cx - 1, cy, cz - 1, cx + 1, cy + 2, cz + 1, BRUSH.darkiron, 'metal');
    }
    g.box(hx + dx * 8, EAVES + 9, hz + dz * 8, hx + dx * 8 + dx, EAVES + 11, hz + dz * 8 + dz, BRUSH.copperRed, 'metal');
  }
  // Crowning octagonal forged-iron thorn spirelet (y = RIDGE .. SPIRE_TOP)
  g.box(MID - 6, RIDGE, MID_Z - 6, MID + 6, RIDGE + 6, MID_Z + 6, BRUSH.darkiron, 'metal');
  g.box(MID - 3, RIDGE + 7, MID_Z - 3, MID + 3, RIDGE + 16, MID_Z + 3, BRUSH.ironMid, 'metal');
  g.box(MID - 2, RIDGE + 17, MID_Z - 2, MID + 2, RIDGE + 22, MID_Z + 2, BRUSH.copperRed, 'metal');
  g.box(MID - 1, RIDGE + 23, MID_Z - 1, MID + 1, SPIRE_TOP, MID_Z + 1, BRUSH.bronzeGold, 'metal');
  g.box(MID - 1, RIDGE + 19, MID_Z - 1, MID + 1, RIDGE + 21, MID_Z + 1, BRUSH.emberGlow, 'emissive_lamp');

  // Re-clear chimney flue cleanly through the gothic roof slope
  g.clearBox(FLUE_X0, EAVES, FLUE_Z0, FLUE_X1, CHIM_TOP + 3, FLUE_Z1);

  // 9. Interior 1F & 2F Gothic Furnishings
  // 9a. 1F Obsidian Parlor Desk & Crimson Cinder Lamp
  g.box(sc(38), 1, sc(64), sc(40), sc(8), sc(69), BRUSH.timberCharred, 'timber');
  g.box(sc(56), 1, sc(64), sc(58), sc(8), sc(69), BRUSH.timberCharred, 'timber');
  g.box(sc(37), sc(9), sc(63), sc(59), sc(9) + 1, sc(70), BRUSH.obsidianLight, 'stone');
  buildIronSconce(g, sc(54), sc(10), sc(66), BRUSH.lampAmber);

  // 9b. 2F Darkiron Reliquary Chest (storage_darkiron_chest) & Stargazing Study Desk
  g.box(sc(38), FLOOR2 + 1, sc(26), sc(50), FLOOR2 + sc(7), sc(32), BRUSH.darkiron, 'metal');
  g.box(sc(38), FLOOR2 + sc(7), sc(26), sc(50), FLOOR2 + sc(8) + 1, sc(32), BRUSH.copperRed, 'metal');
  g.box(sc(43), FLOOR2 + sc(4), sc(32), sc(45), FLOOR2 + sc(6), sc(32) + 1, BRUSH.bronzeGold, 'metal');
  // 2F Study Table
  g.box(sc(54), FLOOR2 + 1, sc(46), sc(56), FLOOR2 + sc(8), sc(50), BRUSH.timberCharred, 'timber');
  g.box(sc(68), FLOOR2 + 1, sc(46), sc(70), FLOOR2 + sc(8), sc(50), BRUSH.timberCharred, 'timber');
  g.box(sc(52), FLOOR2 + sc(9), sc(44), sc(72), FLOOR2 + sc(9) + 1, sc(52), BRUSH.plankWarm, 'timber');
  buildIronSconce(g, sc(68), FLOOR2 + sc(10), sc(47), BRUSH.lampCrimson);

  // 10. Pointed Gothic Crimson & Amber Stained-Glass Lancet Windows (8 windows)
  const lwHalf = sc(4); // 6
  const lwH = sc(12); // 19
  buildGothicLancet(g, 'south', SP_Z1, sc(38), sc(12), lwHalf, lwH, glassPanes, PALETTE.crimsonGlass);
  buildGothicLancet(g, 'south', SP_Z1, sc(90), sc(12), lwHalf, lwH, glassPanes, PALETTE.crimsonGlass);
  buildGothicLancet(g, 'south', SP_Z1, sc(38), FLOOR2 + sc(10), lwHalf, lwH, glassPanes, PALETTE.amberGlass);
  buildGothicLancet(g, 'south', SP_Z1, sc(90), FLOOR2 + sc(10), lwHalf, lwH, glassPanes, PALETTE.amberGlass);
  buildGothicLancet(g, 'north', SP_Z0, sc(42), FLOOR2 + sc(10), lwHalf, lwH, glassPanes, PALETTE.crimsonGlass);
  buildGothicLancet(g, 'north', SP_Z0, sc(82), FLOOR2 + sc(10), lwHalf, lwH, glassPanes, PALETTE.amberGlass);
  buildGothicLancet(g, 'east', SP_X1, sc(56), FLOOR2 + sc(10), lwHalf, lwH, glassPanes, PALETTE.crimsonGlass);
  buildGothicLancet(g, 'west', SP_X0, sc(78), FLOOR2 + sc(10), lwHalf, lwH, glassPanes, PALETTE.amberGlass);

  // 11. Crimson-and-Gold Gothic Wall Banners anchored to solid darkiron brackets (4 clothParts)
  const bannerSpecs = [
    { x: sc(46), z: SP_Z1 + 3, yTop: sc(60), rotY: 0, tint: 0x8c2e2e, phase: 0.2 },
    { x: sc(82), z: SP_Z1 + 3, yTop: sc(60), rotY: 0, tint: 0xd99b43, phase: 1.1 },
    { x: SP_X1 + 3, z: sc(38), yTop: sc(60), rotY: +(Math.PI * 0.5).toFixed(5), tint: 0x8c2e2e, phase: 2.0 },
    { x: SP_X1 + 3, z: sc(76), yTop: sc(60), rotY: +(Math.PI * 0.5).toFixed(5), tint: 0xd99b43, phase: 2.9 },
  ];
  for (const b of bannerSpecs) {
    if (b.rotY === 0) {
      g.box(b.x - 5, b.yTop, SP_Z1, b.x + 5, b.yTop + 1, SP_Z1 + 3, BRUSH.darkiron, 'metal');
    } else {
      g.box(SP_X1, b.yTop, b.z - 5, SP_X1 + 3, b.yTop + 1, b.z + 5, BRUSH.darkiron, 'metal');
    }
    clothParts.push(Object.freeze({
      position: Object.freeze([toLocalX(b.x), toLocalY(b.yTop), toLocalZ(b.z)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, b.rotY, 0]),
      tint: b.tint,
      pin: 'top',
      amplitude: 0.13,
      phase: b.phase,
    }));
  }

  rawCtx?.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...rawCtx, lodLevel };
  const handle = finish(effectiveId, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.30,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === GABLE_LANTERN_KEY || buf.materialKey === ASTROLABE_RING_KEY)) {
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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.125,11.875,10],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.912,0,-2.194],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.912,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.194],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-1.912,"z":0,"hx":2.0505,"hz":3.9,"floorY":0,"ceiling":4.02},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":2.0705,"z":0,"hx":1.892,"hz":3.9,"floorY":0,"ceiling":4.02},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-1.912,"z":0,"hx":2.0505,"hz":3.9,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":2.0705,"z":0,"hx":1.892,"hz":3.9,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-0.6817,0,0],[0.9353,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-0.6817,4.2,0],[0.9353,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-1.912,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[2.0705,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-1.912,4.2,0]},{"id":"target_f1_chart_room","kind":"room","at":[2.0705,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":0,"z":-2.194,"hx":3.9625,"hz":1.706,"floorY":0,"ceiling":4.02},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":0,"z":1.726,"hx":3.9625,"hz":2.174,"floorY":0,"ceiling":4.02},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":0,"z":-2.194,"hx":3.9625,"hz":1.706,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":0,"z":1.726,"hx":3.9625,"hz":2.174,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[0,0,-1.1704],[0,0,0.4216]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[0,4.2,-1.1704],[0,4.2,0.4216]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[0,0,-2.194]},{"id":"target_f0_archive_study","kind":"room","at":[0,0,1.726]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[0,4.2,-2.194]},{"id":"target_f1_chart_room","kind":"room","at":[0,4.2,1.726]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
  }
  return handle;
}
export const buildVisual = build;
