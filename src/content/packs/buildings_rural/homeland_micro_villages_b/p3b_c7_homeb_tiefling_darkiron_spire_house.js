/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_tiefling_darkiron_spire_house.js
 * Phase 3B (Wave P3B29 Seat 3) Reworked Homeland Micro Villages B Module:
 * `c7_homeb_tiefling_darkiron_spire_house` - 玄铁尖顶楼 / 提夫林暗铁尖塔屋
 * (Tiefling Darkiron Gothic Spire House).
 *
 * Phase 3B Repairs & Tiefling Darkiron Spire House Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous 1.50m-wide 34-step solid-riser obsidian-and-copper staircase along
 *         the North-East interior bay ascending from Floor 1 Darkiron Cinder Parlor
 *         (0.00m) directly to Floor 2 Gothic Stargazing Study & Cantilevered Balcony
 *         (3.40m), with full-height stairwell clearance (>= 3.00m headroom) and solidly
 *         seated 2F darkiron guardrails (`levels: [0, 3.4]`).
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - South pointed gothic entrance portal (2.20m wide x 2.60m high), North rear
 *         service doorway (1.60m wide x 2.50m high), and 2F South stargazing balcony
 *         doorway (1.60m wide x 2.50m high), cleanly carved with zero glass.
 *  3. Authentic Tiefling Darkiron Gothic Spire craft & nocturnal ember-red glow:
 *       - Volcanic obsidian plinth flush at y = 0, twin bronze-caged entry ember
 *         braziers, heat-resistant crimson-ochre masonry reinforced with black-iron
 *         buttresses and tie-rods, cantilevered 2F cast-iron stargazing balcony on
 *         curved iron corbels, West cinder hearth with continuous hollow smoke flue,
 *         steep obsidian-slate gothic spire roof with upturned horned darkiron corner
 *         eaves and crowning octagonal thorn spirelet, pointed crimson/amber lancet
 *         windows, and crimson-and-gold gothic banners.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `darkiron_gable_lantern`: swaying forged-iron gothic lantern hanging from the
 *         South 2F stargazing balcony bracket.
 *       - `spire_astrolabe_ring`: rotating red-copper and gilded-bronze stargazing
 *         armillary ring mounted on the 2F balcony observation pedestal.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes
 *     without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_tiefling_darkiron_spire_house';

const VS = 0.10; // 100mm obsidian, darkiron & crimson masonry craft
const GRID_W = 128; // 12.80m width
const GRID_H = 124; // 12.40m height (dramatic gothic spire)
const GRID_D = 124; // 12.40m depth

const GRADE = 0; // 0.00m Floor 1 Darkiron Cinder Parlor
const FLOOR2 = 34; // 3.40m Floor 2 Gothic Stargazing Study & Balcony
const EAVES = 66; // 6.60m Upturned Horned Darkiron Eaves Plate
const RIDGE = 100; // 10.00m Steep Obsidian-Slate Gothic Spire Roof Peak
const SPIRE_TOP = 118; // 11.80m Crowning Octagonal Iron Thorn Spirelet
const CHIM_TOP = 106; // 10.60m West Cinder Hearth Chimney Crown

const MID = 64; // Grid X centerline (6.40m)
const MID_Z = 60; // Grid Z centerline (6.00m)

// Main Spire House Footprint (8.00m wide x 7.20m deep)
const SP_X0 = 24;
const SP_X1 = 104;
const SP_Z0 = 22;
const SP_Z1 = 94;

// South Pointed Gothic Main Portal (2.20m wide x 2.60m high)
const DOOR_W = 22;
const DOOR_H = 26;

// North-East Interior Obsidian-and-Copper Staircase (1F 0.0m -> 2F 3.4m), 34 steps South -> North
const ST_X0 = 86;
const ST_X1 = 100;
const ST_Z_START = 70; // z = 70 (y=1) -> z = 37 (y=34)

// West Cinder Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 16;
const CHIM_X1 = 28;
const CHIM_Z0 = 48;
const CHIM_Z1 = 62;
const FLUE_X0 = 20;
const FLUE_X1 = 24;
const FLUE_Z0 = 53;
const FLUE_Z1 = 57;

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
    x: toLocalX(24),
    y: toLocalY(4),
    z: toLocalZ(55),
    minX: toLocalX(CHIM_X0 + 3),
    maxX: toLocalX(CHIM_X1 + 2),
    minY: toLocalY(1),
    maxY: toLocalY(13),
    minZ: toLocalZ(CHIM_Z0 + 2),
    maxZ: toLocalZ(CHIM_Z1 - 2),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(8),
    topY: toLocalY(CHIM_TOP + 1),
  }),
  smokeExit: Object.freeze({
    x: toLocalX(22),
    y: toLocalY(CHIM_TOP + 2),
    z: toLocalZ(55),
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
  isW01: true,
  isHouse: true,
  stories: 2,
  plan: Object.freeze([SP_X0, SP_X1, SP_Z0, SP_Z1]),
  grade: GRADE,
  plate: EAVES,
  treads: 34,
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
  floors: Object.freeze([0, 3.4]),
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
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
      boundsVoxels: Object.freeze({ x0: SP_X0 + 3, x1: SP_X1 - 3, y0: 1, y1: FLOOR2 - 1, z0: SP_Z0 + 3, z1: SP_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_spire_stargazing_study_and_balcony',
      name: '二层暗铁尖塔观星书房与悬挑铁阳台',
      floor: 2,
      floorYMeters: 3.4,
      boundsVoxels: Object.freeze({ x0: SP_X0 + 3, x1: SP_X1 - 3, y0: FLOOR2 + 1, y1: EAVES - 1, z0: SP_Z0 + 3, z1: SP_Z1 + 12 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'northeast_obsidian_darkiron_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 33, z1: ST_Z_START }),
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
      boundsVoxels: Object.freeze({ x0: MID - 11, x1: MID + 11, y0: 1, y1: DOOR_H, z0: SP_Z1 - 3, z1: SP_Z1 + 3 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'darkiron_spire_cinder_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 3, x1: CHIM_X1 + 2, y0: 1, y1: 13, z0: CHIM_Z0 + 2, z1: CHIM_Z1 - 2 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 8, y1: CHIM_TOP + 1, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: GABLE_LANTERN_KEY,
    kind: 'darkiron_gable_lantern',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(EAVES - 3), toLocalZ(SP_Z1 + 8)]),
    amplitude: 0.16,
    periodSec: 4.3,
    phase: 0.2,
  }),
  Object.freeze({
    node: ASTROLABE_RING_KEY,
    kind: 'spire_astrolabe_ring',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(74), toLocalY(FLOOR2 + 9), toLocalZ(SP_Z1 + 6)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(SP_Z1 + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(SP_Z1 + 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(SP_Z1 - 6) }) }),
    }),
    Object.freeze({
      id: 'socket_cinder_hearth_station',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(38), y: 0, z: toLocalZ(55) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(31), y: 0, z: toLocalZ(55) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(42), y: 0, z: toLocalZ(55) }) }),
    }),
    Object.freeze({
      id: 'socket_parlor_ledger_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: 0, z: toLocalZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: 0, z: toLocalZ(68) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: 0, z: toLocalZ(78) }) }),
    }),
    Object.freeze({
      id: 'socket_darkiron_chest_storage',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 3.4, z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 3.4, z: toLocalZ(32) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 3.4, z: toLocalZ(42) }) }),
    }),
    Object.freeze({
      id: 'socket_darkiron_gable_lantern',
      role: 'control',
      part: GABLE_LANTERN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.4, z: toLocalZ(SP_Z1 + 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.4, z: toLocalZ(SP_Z1 + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.4, z: toLocalZ(SP_Z1 + 4) }) }),
    }),
    Object.freeze({
      id: 'socket_spire_astrolabe_ring',
      role: 'control',
      part: ASTROLABE_RING_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(68), y: 3.4, z: toLocalZ(SP_Z1 + 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: 3.4, z: toLocalZ(SP_Z1 + 6) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(66), y: 3.4, z: toLocalZ(SP_Z1 + 4) }) }),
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
      at: Object.freeze([toLocalX(29), 0.4, toLocalZ(55)]),
    }),
    Object.freeze({
      id: 'counter_parlor_ledger',
      kind: 'counter',
      socket: 'socket_parlor_ledger_counter',
      at: Object.freeze([toLocalX(48), 0.9, toLocalZ(66)]),
    }),
    Object.freeze({
      id: 'storage_darkiron_chest',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['metal', 'relic', 'document', 'gear']),
      socket: 'socket_darkiron_chest_storage',
      at: Object.freeze([toLocalX(44), 3.9, toLocalZ(28)]),
    }),
    Object.freeze({
      id: 'control_darkiron_gable_lantern',
      kind: 'control',
      node: GABLE_LANTERN_KEY,
      socket: 'socket_darkiron_gable_lantern',
      at: Object.freeze([toLocalX(MID), toLocalY(EAVES - 3), toLocalZ(SP_Z1 + 8)]),
    }),
    Object.freeze({
      id: 'control_spire_astrolabe_ring',
      kind: 'control',
      node: ASTROLABE_RING_KEY,
      socket: 'socket_spire_astrolabe_ring',
      at: Object.freeze([toLocalX(74), toLocalY(FLOOR2 + 9), toLocalZ(SP_Z1 + 6)]),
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
  emberGlow: 0xff5a22,
  lampCrimson: 0xff7838,
  lampAmber: 0xffb85c,
  crimsonGlass: 0xd94848,
  amberGlass: 0xffa64d,
});

function buildIronSconce(g, x, y, z, glowCol = PALETTE.lampCrimson) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 3, z + 1, PALETTE.darkiron, 'metal');
  g.box(x - 1, y, z - 1, x + 1, y, z + 1, PALETTE.darkiron, 'metal');
  g.box(x, y + 1, z, x, y + 2, z, glowCol, 'emissive_lamp');
  g.set(x - 1, y + 1, z - 1, PALETTE.darkiron, 'metal');
  g.set(x + 1, y + 1, z - 1, PALETTE.darkiron, 'metal');
  g.set(x - 1, y + 1, z + 1, PALETTE.darkiron, 'metal');
  g.set(x + 1, y + 1, z + 1, PALETTE.darkiron, 'metal');
}

function buildGothicLancet(g, face, wallPos, centerU, yBot, halfW, height, panes, tint = PALETTE.crimsonGlass) {
  const yTop = yBot + height;
  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? wallPos - 2 : wallPos;
    const zOut = face === 'south' ? wallPos : wallPos + 2;
    const zTrim = face === 'south' ? wallPos + 1 : wallPos - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, zIn, centerU + halfW - 1, yTop - 1, zOut);
    g.box(centerU - halfW - 1, yBot - 1, zIn, centerU + halfW + 1, yBot, zTrim, PALETTE.obsidianLight, 'stone');
    g.box(centerU - halfW - 1, yTop, zIn, centerU + halfW + 1, yTop + 1, zTrim, PALETTE.darkiron, 'metal');
    // Pointed gothic hood finial
    g.box(centerU - halfW + 1, yTop + 2, zTrim, centerU + halfW - 1, yTop + 2, zTrim, PALETTE.darkiron, 'metal');
    g.box(centerU - 1, yTop + 3, zTrim, centerU + 1, yTop + 4, zTrim, PALETTE.copperRed, 'metal');
    g.box(centerU - halfW, yBot, zIn, centerU - halfW, yTop, zOut, PALETTE.darkiron, 'metal');
    g.box(centerU + halfW, yBot, zIn, centerU + halfW, yTop, zOut, PALETTE.darkiron, 'metal');
    g.box(centerU, yBot + 1, zOut, centerU, yTop - 1, zOut, PALETTE.darkiron, 'metal');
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
    const xIn = face === 'east' ? wallPos - 2 : wallPos;
    const xOut = face === 'east' ? wallPos : wallPos + 2;
    const xTrim = face === 'east' ? wallPos + 1 : wallPos - 1;
    g.clearBox(xIn, yBot + 1, centerU - halfW + 1, xOut, yTop - 1, centerU + halfW - 1);
    g.box(xIn, yBot - 1, centerU - halfW - 1, xTrim, yBot, centerU + halfW + 1, PALETTE.obsidianLight, 'stone');
    g.box(xIn, yTop, centerU - halfW - 1, xTrim, yTop + 1, centerU + halfW + 1, PALETTE.darkiron, 'metal');
    g.box(xTrim, yTop + 2, centerU - halfW + 1, xTrim, yTop + 2, centerU + halfW - 1, PALETTE.darkiron, 'metal');
    g.box(xTrim, yTop + 3, centerU - 1, xTrim, yTop + 4, centerU + 1, PALETTE.copperRed, 'metal');
    g.box(xIn, yBot, centerU - halfW, xOut, yTop, centerU - halfW, PALETTE.darkiron, 'metal');
    g.box(xIn, yBot, centerU + halfW, xOut, yTop, centerU + halfW, PALETTE.darkiron, 'metal');
    g.box(xOut, yBot + 1, centerU, xOut, yTop - 1, centerU, PALETTE.darkiron, 'metal');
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];
  const clothParts = [];

  // 1. Volcanic Obsidian Plinth & Checkered Dark-Basalt/Crimson Floor Flush at y = 0
  g.box(14, 0, 16, 114, 0, 112, PALETTE.obsidianDark, 'stone');
  g.box(20, 0, 20, 108, 0, 104, PALETTE.obsidianMid, 'stone');
  g.box(SP_X0 + 3, 0, SP_Z0 + 3, SP_X1 - 3, 0, SP_Z1 - 3, PALETTE.floorA, 'stone');
  for (let fx = SP_X0 + 4; fx <= SP_X1 - 4; fx += 8) {
    for (let fz = SP_Z0 + 4; fz <= SP_Z1 - 4; fz += 8) {
      if (((fx + fz) >> 3) % 2 === 0) {
        g.box(fx, 0, fz, Math.min(fx + 5, SP_X1 - 4), 0, Math.min(fz + 5, SP_Z1 - 4), PALETTE.floorB, 'stone');
      }
    }
  }

  // 2. Main Obsidian & Crimson-Ochre Masonry Walls (y = 1..14 obsidian base, y = 15..66 crimson brick)
  g.box(SP_X0, 1, SP_Z0, SP_X0 + 2, 14, SP_Z1, PALETTE.obsidianMid, 'stone');
  g.box(SP_X1 - 2, 1, SP_Z0, SP_X1, 14, SP_Z1, PALETTE.obsidianMid, 'stone');
  g.box(SP_X0, 1, SP_Z0, SP_X1, 14, SP_Z0 + 2, PALETTE.obsidianMid, 'stone');
  g.box(SP_X0, 1, SP_Z1 - 2, SP_X1, 14, SP_Z1, PALETTE.obsidianMid, 'stone');

  g.box(SP_X0, 15, SP_Z0, SP_X0 + 2, EAVES, SP_Z1, PALETTE.crimsonBrick, 'stone');
  g.box(SP_X1 - 2, 15, SP_Z0, SP_X1, EAVES, SP_Z1, PALETTE.crimsonBrick, 'stone');
  g.box(SP_X0, 15, SP_Z0, SP_X1, EAVES, SP_Z0 + 2, PALETTE.crimsonBrick, 'stone');
  g.box(SP_X0, 15, SP_Z1 - 2, SP_X1, EAVES, SP_Z1, PALETTE.crimsonBrick, 'stone');

  // Stepped gothic obsidian corner buttresses with black-iron tension straps & pinnacles
  for (const [cx, cz] of [[SP_X0 - 3, SP_Z0 - 3], [SP_X1, SP_Z0 - 3], [SP_X0 - 3, SP_Z1], [SP_X1, SP_Z1]]) {
    g.box(cx, 1, cz, cx + 3, 22, cz + 3, PALETTE.obsidianDark, 'stone');
    g.box(cx, 23, cz, cx + 3, EAVES, cz + 3, PALETTE.darkiron, 'metal');
    g.box(cx + 1, EAVES + 1, cz + 1, cx + 2, EAVES + 6, cz + 2, PALETTE.copperRed, 'metal');
  }
  // Black-iron tie-rod belt courses at FLOOR2 and EAVES
  for (const by of [FLOOR2 - 1, EAVES - 1]) {
    g.box(SP_X0 - 1, by, SP_Z0 - 1, SP_X1 + 1, by + 1, SP_Z0, PALETTE.darkiron, 'metal');
    g.box(SP_X0 - 1, by, SP_Z1, SP_X1 + 1, by + 1, SP_Z1 + 1, PALETTE.darkiron, 'metal');
    g.box(SP_X0 - 1, by, SP_Z0 - 1, SP_X0, by + 1, SP_Z1 + 1, PALETTE.darkiron, 'metal');
    g.box(SP_X1, by, SP_Z0 - 1, SP_X1 + 1, by + 1, SP_Z1 + 1, PALETTE.darkiron, 'metal');
  }
  // Vertical forged-iron gothic wall ribs
  for (const px of [44, 84]) {
    g.box(px, 15, SP_Z1, px + 1, EAVES, SP_Z1 + 1, PALETTE.darkiron, 'metal');
    g.box(px, 15, SP_Z0 - 1, px + 1, EAVES, SP_Z0, PALETTE.darkiron, 'metal');
  }

  // 3. Floor 2 Charred-Timber & Copper-Trimmed Study Slab (y = FLOOR2 - 1 .. FLOOR2)
  g.box(SP_X0 + 2, FLOOR2 - 1, SP_Z0 + 2, SP_X1 - 2, FLOOR2, SP_Z1 - 2, PALETTE.plankWarm, 'timber');
  for (let jz = SP_Z0 + 12; jz <= SP_Z1 - 12; jz += 14) {
    g.box(SP_X0 + 3, FLOOR2 - 3, jz, SP_X1 - 3, FLOOR2 - 2, jz + 1, PALETTE.timberCharred, 'timber');
  }

  // 4. South Cantilevered 2F Cast-Iron Stargazing Balcony (x = 46..82, z = SP_Z1..SP_Z1+12, y = FLOOR2)
  g.box(46, FLOOR2 - 1, SP_Z1, 82, FLOOR2, SP_Z1 + 12, PALETTE.darkiron, 'metal');
  g.box(48, FLOOR2, SP_Z1 + 1, 80, FLOOR2, SP_Z1 + 11, PALETTE.obsidianLight, 'stone');
  // Curved forged-iron corbel brackets anchoring balcony solidly to South facade wall
  for (const bx of [48, 58, 70, 80]) {
    for (let k = 0; k <= 8; k++) {
      g.box(bx - 1, FLOOR2 - 9 + k, SP_Z1 + k, bx + 1, FLOOR2 - 8 + k, SP_Z1 + k + 2, PALETTE.darkiron, 'metal');
    }
  }
  // Wrought-iron gothic thorn balustrade along balcony edges
  g.box(46, FLOOR2 + 1, SP_Z1 + 11, 82, FLOOR2 + 2, SP_Z1 + 12, PALETTE.darkiron, 'metal');
  g.box(46, FLOOR2 + 8, SP_Z1 + 11, 82, FLOOR2 + 9, SP_Z1 + 12, PALETTE.copperRed, 'metal');
  g.box(46, FLOOR2 + 8, SP_Z1, 47, FLOOR2 + 9, SP_Z1 + 12, PALETTE.copperRed, 'metal');
  g.box(81, FLOOR2 + 8, SP_Z1, 82, FLOOR2 + 9, SP_Z1 + 12, PALETTE.copperRed, 'metal');
  for (let rx = 46; rx <= 82; rx += 4) {
    g.box(rx, FLOOR2 + 1, SP_Z1 + 11, rx, FLOOR2 + 9, SP_Z1 + 12, PALETTE.darkiron, 'metal');
  }
  for (let rz = SP_Z1 + 2; rz <= SP_Z1 + 10; rz += 4) {
    g.box(46, FLOOR2 + 1, rz, 47, FLOOR2 + 9, rz, PALETTE.darkiron, 'metal');
    g.box(81, FLOOR2 + 1, rz, 82, FLOOR2 + 9, rz, PALETTE.darkiron, 'metal');
  }

  // Named movable submesh #1: `spire_astrolabe_ring` mounted on solid pedestal on 2F East balcony
  g.box(72, FLOOR2 + 1, SP_Z1 + 4, 76, FLOOR2 + 5, SP_Z1 + 8, PALETTE.obsidianMid, 'stone');
  g.box(73, FLOOR2 + 5, SP_Z1 + 5, 75, FLOOR2 + 13, SP_Z1 + 7, PALETTE.copperRed, ASTROLABE_RING_KEY);
  g.box(70, FLOOR2 + 8, SP_Z1 + 6, 78, FLOOR2 + 10, SP_Z1 + 6, PALETTE.bronzeGold, ASTROLABE_RING_KEY);
  g.box(74, FLOOR2 + 8, SP_Z1 + 2, 74, FLOOR2 + 10, SP_Z1 + 10, PALETTE.bronzeGold, ASTROLABE_RING_KEY);
  g.set(74, FLOOR2 + 9, SP_Z1 + 6, PALETTE.lampAmber, ASTROLABE_RING_KEY);

  // Named movable submesh #2: `darkiron_gable_lantern` hanging from South 2F iron bracket (touching SP_Z1)
  g.box(MID, EAVES - 2, SP_Z1, MID, EAVES - 1, SP_Z1 + 8, PALETTE.darkiron, 'metal');
  g.box(MID, EAVES - 6, SP_Z1 + 8, MID, EAVES - 2, SP_Z1 + 8, PALETTE.darkiron, GABLE_LANTERN_KEY);
  g.box(MID - 1, EAVES - 7, SP_Z1 + 7, MID + 1, EAVES - 6, SP_Z1 + 9, PALETTE.darkiron, GABLE_LANTERN_KEY);
  g.box(MID, EAVES - 9, SP_Z1 + 8, MID, EAVES - 8, SP_Z1 + 8, PALETTE.lampCrimson, GABLE_LANTERN_KEY);
  g.box(MID - 1, EAVES - 10, SP_Z1 + 7, MID + 1, EAVES - 10, SP_Z1 + 9, PALETTE.copperRed, GABLE_LANTERN_KEY);

  // 5. True Hollowed Portals (g.clearBox, ZERO blocking glass)
  // 5a. 1F South Pointed Gothic Main Portal (2.20m wide x 2.60m high)
  g.clearBox(MID - 11, 1, SP_Z1 - 4, MID + 11, DOOR_H, SP_Z1 + 2);
  g.box(MID - 13, 1, SP_Z1 - 2, MID - 12, DOOR_H + 2, SP_Z1 + 1, PALETTE.darkiron, 'metal');
  g.box(MID + 12, 1, SP_Z1 - 2, MID + 13, DOOR_H + 2, SP_Z1 + 1, PALETTE.darkiron, 'metal');
  g.box(MID - 13, DOOR_H + 1, SP_Z1 - 2, MID + 13, DOOR_H + 2, SP_Z1 + 2, PALETTE.darkiron, 'metal');
  // Gilded-bronze horned keystone over South portal
  g.box(MID - 4, DOOR_H + 3, SP_Z1 + 1, MID + 4, DOOR_H + 4, SP_Z1 + 2, PALETTE.bronzeGold, 'metal');
  g.box(MID - 6, DOOR_H + 4, SP_Z1 + 1, MID - 4, DOOR_H + 6, SP_Z1 + 2, PALETTE.bronzeGold, 'metal');
  g.box(MID + 4, DOOR_H + 4, SP_Z1 + 1, MID + 6, DOOR_H + 6, SP_Z1 + 2, PALETTE.bronzeGold, 'metal');
  g.box(MID - 11, 0, SP_Z1 - 3, MID + 11, 0, SP_Z1 + 4, PALETTE.obsidianLight, 'stone');

  // Twin bronze-caged entry ember braziers seated on plinth flanking the South entry
  for (const bx of [MID - 18, MID + 18]) {
    g.box(bx - 2, 1, SP_Z1 + 6, bx + 2, 6, SP_Z1 + 10, PALETTE.obsidianMid, 'stone');
    g.box(bx - 2, 7, SP_Z1 + 6, bx + 2, 8, SP_Z1 + 10, PALETTE.darkiron, 'metal');
    g.box(bx - 1, 9, SP_Z1 + 7, bx + 1, 10, SP_Z1 + 9, PALETTE.emberGlow, 'emissive_lamp');
    g.box(bx - 2, 9, SP_Z1 + 6, bx - 2, 11, SP_Z1 + 6, PALETTE.copperRed, 'metal');
    g.box(bx + 2, 9, SP_Z1 + 6, bx + 2, 11, SP_Z1 + 6, PALETTE.copperRed, 'metal');
    g.box(bx - 2, 9, SP_Z1 + 10, bx - 2, 11, SP_Z1 + 10, PALETTE.copperRed, 'metal');
    g.box(bx + 2, 9, SP_Z1 + 10, bx + 2, 11, SP_Z1 + 10, PALETTE.copperRed, 'metal');
  }
  // Twin wall-bracketed cast-iron sconces flanking the South portal (bridged solidly to SP_Z1)
  g.box(MID - 16, 23, SP_Z1, MID - 16, 23, SP_Z1 + 3, PALETTE.darkiron, 'metal');
  g.box(MID + 16, 23, SP_Z1, MID + 16, 23, SP_Z1 + 3, PALETTE.darkiron, 'metal');
  buildIronSconce(g, MID - 16, 20, SP_Z1 + 3, PALETTE.lampCrimson);
  buildIronSconce(g, MID + 16, 20, SP_Z1 + 3, PALETTE.lampCrimson);

  // 5b. 2F South Stargazing Balcony Doorway (1.60m wide x 2.50m high, zero glass)
  g.clearBox(MID - 8, FLOOR2 + 1, SP_Z1 - 4, MID + 8, FLOOR2 + 25, SP_Z1 + 2);
  g.box(MID - 9, FLOOR2 + 1, SP_Z1 - 2, MID - 9, FLOOR2 + 26, SP_Z1 + 1, PALETTE.darkiron, 'metal');
  g.box(MID + 9, FLOOR2 + 1, SP_Z1 - 2, MID + 9, FLOOR2 + 26, SP_Z1 + 1, PALETTE.darkiron, 'metal');
  g.box(MID - 10, FLOOR2 + 26, SP_Z1 - 2, MID + 10, FLOOR2 + 27, SP_Z1 + 2, PALETTE.copperRed, 'metal');

  // 5c. 1F North Rear Service Doorway (1.60m wide x 2.50m high, zero glass)
  g.clearBox(MID - 8, 1, SP_Z0 - 2, MID + 8, 25, SP_Z0 + 4);
  g.box(MID - 9, 26, SP_Z0 - 1, MID + 9, 27, SP_Z0 + 3, PALETTE.darkiron, 'metal');
  g.box(MID - 8, 0, SP_Z0 - 2, MID + 8, 0, SP_Z0 + 3, PALETTE.obsidianLight, 'stone');

  // 6. Continuous Walkable Interior Obsidian-and-Copper Staircase (1F 0.0m -> 2F 3.4m)
  g.clearBox(ST_X0, 1, 37, ST_X1, EAVES - 2, 72);
  for (let s = 0; s < 34; s++) {
    const sy = 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, PALETTE.obsidianMid, 'stone');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, PALETTE.plankWarm, 'timber');
  }
  // Solidly seated 2F darkiron & copper stair guardrails on uncut FLOOR2 slab
  g.box(ST_X0 - 1, FLOOR2 + 1, 37, ST_X0 - 1, FLOOR2 + 9, 38, PALETTE.darkiron, 'metal');
  g.box(ST_X0 - 1, FLOOR2 + 1, 55, ST_X0 - 1, FLOOR2 + 9, 56, PALETTE.darkiron, 'metal');
  g.box(ST_X0 - 1, FLOOR2 + 1, 73, ST_X0 - 1, FLOOR2 + 9, 74, PALETTE.darkiron, 'metal');
  g.box(ST_X0 - 1, FLOOR2 + 8, 37, ST_X0 - 1, FLOOR2 + 9, 74, PALETTE.copperRed, 'metal');
  g.box(ST_X0 - 1, FLOOR2 + 4, 37, ST_X0 - 1, FLOOR2 + 5, 74, PALETTE.darkiron, 'metal');
  g.box(ST_X0 - 1, FLOOR2 + 1, 73, ST_X1, FLOOR2 + 9, 73, PALETTE.darkiron, 'metal');
  g.box(ST_X0, FLOOR2 + 1, 73, ST_X1, FLOOR2 + 7, 73, PALETTE.copperRed, 'metal');

  // 7. West Cinder Hearth & Thorn-Ringed Continuous Hollow Chimney Flue
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, PALETTE.obsidianMid, 'stone');
  for (const ry of [28, 52, 76, CHIM_TOP - 2]) {
    g.box(CHIM_X0 - 1, ry, CHIM_Z0 - 1, CHIM_X1 + 1, ry + 1, CHIM_Z1 + 1, PALETTE.darkiron, 'metal');
  }
  g.clearBox(CHIM_X0 + 3, 1, CHIM_Z0 + 3, CHIM_X1 + 2, 13, CHIM_Z1 - 3);
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);
  g.box(CHIM_X0 + 2, 1, CHIM_Z0 + 3, CHIM_X0 + 2, 13, CHIM_Z1 - 3, PALETTE.crimsonDark, 'stone');
  g.box(CHIM_X0 + 4, 1, CHIM_Z0 + 4, CHIM_X1 - 2, 2, CHIM_Z1 - 4, PALETTE.emberGlow, 'emissive_lamp');
  g.box(CHIM_X1 - 1, 14, CHIM_Z0 + 1, CHIM_X1 + 2, 15, CHIM_Z1 - 1, PALETTE.darkiron, 'metal');

  // 8. Steep Gothic Obsidian-Slate Spire Roof, Horned Iron Eaves & Crowning Spirelet
  for (let step = 0; step <= 34; step++) {
    const ry = EAVES + step;
    const inset = Math.round((step / 34) * 38);
    const rx0 = SP_X0 - 4 + inset;
    const rx1 = SP_X1 + 4 - inset;
    const rz0 = SP_Z0 - 4 + Math.min(inset, 34);
    const rz1 = SP_Z1 + 4 - Math.min(inset, 34);
    if (rx0 >= rx1 || rz0 >= rz1) break;
    const col = (step % 4 === 0) ? PALETTE.darkiron : ((step % 2 === 0) ? PALETTE.slateRoofA : PALETTE.slateRoofB);
    const band = 4;
    if (step >= 31) {
      g.box(rx0, ry, rz0, rx1, ry, rz1, PALETTE.darkiron, 'metal');
    } else {
      g.box(rx0, ry, rz0, rx1, ry, Math.min(rz0 + band, rz1), col, 'stone');
      g.box(rx0, ry, Math.max(rz1 - band, rz0), rx1, ry, rz1, col, 'stone');
      g.box(rx0, ry, rz0, Math.min(rx0 + band, rx1), ry, rz1, col, 'stone');
      g.box(Math.max(rx1 - band, rx0), ry, rz0, rx1, ry, rz1, col, 'stone');
    }
  }
  // Upturned horned darkiron corner eaves flaring upward at all four roof corners
  const hornCorners = [
    [SP_X0 - 4, SP_Z0 - 4, -1, -1],
    [SP_X1 + 4, SP_Z0 - 4, 1, -1],
    [SP_X0 - 4, SP_Z1 + 4, -1, 1],
    [SP_X1 + 4, SP_Z1 + 4, 1, 1],
  ];
  for (const [hx, hz, dx, dz] of hornCorners) {
    for (let h = 0; h < 6; h++) {
      const cx = hx + dx * h;
      const cz = hz + dz * h;
      const cy = EAVES + h;
      g.box(cx - 1, cy, cz - 1, cx + 1, cy + 1, cz + 1, PALETTE.darkiron, 'metal');
    }
    g.box(hx + dx * 5, EAVES + 6, hz + dz * 5, hx + dx * 5, EAVES + 7, hz + dz * 5, PALETTE.copperRed, 'metal');
  }
  // Crowning octagonal forged-iron thorn spirelet (y = RIDGE .. SPIRE_TOP)
  g.box(MID - 4, RIDGE, MID_Z - 4, MID + 4, RIDGE + 4, MID_Z + 4, PALETTE.darkiron, 'metal');
  g.box(MID - 2, RIDGE + 5, MID_Z - 2, MID + 2, RIDGE + 10, MID_Z + 2, PALETTE.ironMid, 'metal');
  g.box(MID - 1, RIDGE + 11, MID_Z - 1, MID + 1, RIDGE + 14, MID_Z + 1, PALETTE.copperRed, 'metal');
  g.box(MID, RIDGE + 15, MID_Z, MID, SPIRE_TOP, MID_Z, PALETTE.bronzeGold, 'metal');
  g.set(MID, RIDGE + 12, MID_Z, PALETTE.emberGlow, 'emissive_lamp');

  // Re-clear chimney flue cleanly through the gothic roof slope
  g.clearBox(FLUE_X0, EAVES, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // 9. Interior 1F & 2F Gothic Furnishings
  // 9a. 1F Obsidian Parlor Desk & Crimson Cinder Lamp (x = 38..58, z = 64..69)
  g.box(38, 1, 64, 40, 8, 69, PALETTE.timberCharred, 'timber');
  g.box(56, 1, 64, 58, 8, 69, PALETTE.timberCharred, 'timber');
  g.box(37, 9, 63, 59, 9, 70, PALETTE.obsidianLight, 'stone');
  buildIronSconce(g, 54, 10, 66, PALETTE.lampAmber);

  // 9b. 2F Darkiron Reliquary Chest (storage_darkiron_chest) & Stargazing Study Desk
  g.box(38, FLOOR2 + 1, 26, 50, FLOOR2 + 7, 32, PALETTE.darkiron, 'metal');
  g.box(38, FLOOR2 + 7, 26, 50, FLOOR2 + 8, 32, PALETTE.copperRed, 'metal');
  g.box(43, FLOOR2 + 4, 32, 45, FLOOR2 + 6, 32, PALETTE.bronzeGold, 'metal');
  // 2F Study Table (x = 52..72, z = 44..52)
  g.box(54, FLOOR2 + 1, 46, 56, FLOOR2 + 8, 50, PALETTE.timberCharred, 'timber');
  g.box(68, FLOOR2 + 1, 46, 70, FLOOR2 + 8, 50, PALETTE.timberCharred, 'timber');
  g.box(52, FLOOR2 + 9, 44, 72, FLOOR2 + 9, 52, PALETTE.plankWarm, 'timber');
  buildIronSconce(g, 68, FLOOR2 + 10, 47, PALETTE.lampCrimson);

  // 10. Pointed Gothic Crimson & Amber Stained-Glass Lancet Windows (8 windows)
  buildGothicLancet(g, 'south', SP_Z1, 38, 12, 4, 12, glassPanes, PALETTE.crimsonGlass);
  buildGothicLancet(g, 'south', SP_Z1, 90, 12, 4, 12, glassPanes, PALETTE.crimsonGlass);
  buildGothicLancet(g, 'south', SP_Z1, 38, FLOOR2 + 10, 4, 12, glassPanes, PALETTE.amberGlass);
  buildGothicLancet(g, 'south', SP_Z1, 90, FLOOR2 + 10, 4, 12, glassPanes, PALETTE.amberGlass);
  buildGothicLancet(g, 'north', SP_Z0, 42, FLOOR2 + 10, 4, 12, glassPanes, PALETTE.crimsonGlass);
  buildGothicLancet(g, 'north', SP_Z0, 82, FLOOR2 + 10, 4, 12, glassPanes, PALETTE.amberGlass);
  buildGothicLancet(g, 'east', SP_X1, 56, FLOOR2 + 10, 4, 12, glassPanes, PALETTE.crimsonGlass);
  buildGothicLancet(g, 'west', SP_X0, 78, FLOOR2 + 10, 4, 12, glassPanes, PALETTE.amberGlass);

  // 11. Crimson-and-Gold Gothic Wall Banners anchored to solid darkiron brackets (4 clothParts)
  const bannerSpecs = [
    { x: 46, z: SP_Z1 + 2, yTop: 60, rotY: 0, tint: 0x8c2e2e, phase: 0.2 },
    { x: 82, z: SP_Z1 + 2, yTop: 60, rotY: 0, tint: 0xd99b43, phase: 1.1 },
    { x: SP_X1 + 2, z: 38, yTop: 60, rotY: +(Math.PI * 0.5).toFixed(5), tint: 0x8c2e2e, phase: 2.0 },
    { x: SP_X1 + 2, z: 76, yTop: 60, rotY: +(Math.PI * 0.5).toFixed(5), tint: 0xd99b43, phase: 2.9 },
  ];
  for (const b of bannerSpecs) {
    if (b.rotY === 0) {
      g.box(b.x - 3, b.yTop, SP_Z1, b.x + 3, b.yTop, SP_Z1 + 2, PALETTE.darkiron, 'metal');
    } else {
      g.box(SP_X1, b.yTop, b.z - 3, SP_X1 + 2, b.yTop, b.z + 3, PALETTE.darkiron, 'metal');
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

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id || entryId, g, effectiveCtx, {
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
