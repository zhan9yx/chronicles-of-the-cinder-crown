/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p3b_c10_rdw_masonry_elevated_aqueduct.js
 * Phase 3 Wave P3B16 Seat 4 Dedicated Architecture Module:
 * `c10_rdw_masonry_elevated_aqueduct` (Arched Masonry Elevated Aqueduct / 高架石砌输水渠)
 *
 * Two-Tier Romanesque Ashlar-Masonry Elevated Aqueduct & East Sluice Inspection Tower:
 *  1. Preserves the heavy battered limestone piers with stepped cutwater footings, twin broad
 *     semicircular lower roadway arches, projecting corbelled mid-tier inspection walkways
 *     with pierced stone balustrades and nocturnal forged-iron inspection lanterns, four-bay
 *     upper Romanesque arcade, open dry-carved top limestone flume channel paired with 3D
 *     `waterLayout` v2 (`pools` and intake `flows`, zero static water voxels), and the
 *     monumental East Sluice Inspection Tower with pyramidal slate-and-terracotta hip roof.
 *  2. Fixes `levels_disconnected`: carves unobstructed lower roadway arches, South tower
 *     service portal, and 2F tower-to-gallery archways via `g.clearBox` (zero glass in
 *     passage), and builds a continuous walkable two-flight L-shaped limestone staircase
 *     inside the East Sluice Tower linking 1F Guard Chamber (`+0.16m`) to 2F Winch Gallery
 *     and Aqueduct Inspection Walkways (`+2.80m`) with flush stairwell top edge and >= 2.0m
 *     headroom throughout.
 *  3. Nocturnal inspection lantern glow (`emissive_lamp`), 8 arched tower `glassPanes`, 4
 *     waterworks heraldic banners (`clothParts`, strict `pin: 'top'`), 3 real submesh
 *     `kineticParts`, and full top-level static exports (`entryId`, `spec`, `facadePlan`,
 *     `interiorMeta`, `atomicSpec`, `furnishingMeta`, `kineticParts`) so
 *     `readAtomicSpec(entry)` validates without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_masonry_elevated_aqueduct';

const VS = 0.08;
const W = 200;
const H = 128;
const D = 96;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Aqueduct span (x = 12..136) + East Sluice Inspection Tower (x = 136..190, z = 20..76)
const A = 12;
const B = 190;
const C = 20;
const D_WALL = 76;
const MID_Z = 48;

const TOWER_X0 = 136;
const TOWER_X1 = 190;
const TOWER_MID_X = 163;

const FLOOR1 = 2; // +0.16m ground guard chamber & roadway level
const FLOOR2 = 31; // +2.48m mid-tier inspection walkway & tower winch gallery
const FLUME_BED = 74; // +5.92m open top flume channel bed
const FLUME_RIM = 86; // +6.88m open top flume parapet rim
const PLATE = 88; // +7.04m East sluice tower eaves plate
const TOWER_PEAK = 114; // +9.12m pyramidal hip roof peak

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const SLUICE_GATE_NODE = 'aqueduct_iron_sluice_gate';
const WINCH_DRUM_NODE = 'sluice_winch_drum';
const WEATHERVANE_NODE = 'tower_bronze_weathervane';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: TOWER_MID_X,
  midZ: MID_Z,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

// 3D waterLayout v2 (pools + west intake weir cascade flow, ZERO static water voxels)
const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'aqueduct_specus_flume_channel',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(16), toLocalZ(41)]),
        Object.freeze([toLocalX(138), toLocalZ(41)]),
        Object.freeze([toLocalX(138), toLocalZ(55)]),
        Object.freeze([toLocalX(16), toLocalZ(55)]),
      ]),
      bottomY: toLocalY(FLUME_BED + 1),
      levelY: toLocalY(FLUME_RIM - 2),
      rimY: toLocalY(FLUME_RIM),
      waveM: 0.02,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'west_intake_weir_spill',
      kind: 'cascade',
      source: Object.freeze([toLocalX(15), toLocalY(FLUME_RIM - 1), toLocalZ(MID_Z)]),
      receiver: 'aqueduct_specus_flume_channel',
      landingXZ: Object.freeze([toLocalX(19), toLocalZ(MID_Z)]),
      widthM: +(12 * VS).toFixed(4),
      spanXZ: Object.freeze([0, 1]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '高架石砌输水渠',
  nameEn: 'Arched Masonry Elevated Aqueduct',
  lore: '双层罗马风灰岩巨石高架输水渠，底层双孔大券拱跨越大道并配斜砌分水石墩，中层挑出带栏巡渠步道与夜间提灯，上层四连拱托举干石凹凿输水明渠，东端建双层水闸检视塔与石阶通道。',
  category: 'building',
  domain: 'settlement_layouts',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'masonry_elevated_aqueduct',
  massingTopology: 'two_tier_aqueduct_with_sluice_tower',
  defaultConditionGrade: 'civic_monumental',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(21 * VS).toFixed(4),
  doorClearHeightM: +(26 * VS).toFixed(4),
  waterLayout: WATER_LAYOUT_V2,
  tags: Object.freeze([
    'aqueduct',
    'masonry',
    'waterworks',
    'romanesque',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(21 * VS).toFixed(4),
    height: +(26 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: 160,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 21,
    heightCells: 26,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_sluice_tower_service_portal',
      wall: 'south',
      cellX: 160,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 21,
      heightCells: 26,
      clearWidthM: +(21 * VS).toFixed(4),
      clearHeightM: +(26 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_lower_roadway_arch',
      wall: 'south',
      cellX: 47,
      cellY: FLOOR1,
      cellZ: MID_Z,
      widthCells: 41,
      heightCells: 31,
      clearWidthM: +(41 * VS).toFixed(4),
      clearHeightM: +(31 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_lower_roadway_arch',
      wall: 'south',
      cellX: 103,
      cellY: FLOOR1,
      cellZ: MID_Z,
      widthCells: 41,
      heightCells: 31,
      clearWidthM: +(41 * VS).toFixed(4),
      clearHeightM: +(31 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((TOWER_X1 - TOWER_X0 - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'sluice_tower_l_stone_stair_1f_to_2f',
      fromRoom: 'sluice_tower_guard_chamber_1f',
      toRoom: 'sluice_winch_and_inspection_gallery_2f',
      clearWidthM: +(11 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  waterLayout: WATER_LAYOUT_V2,
  rooms: Object.freeze([
    Object.freeze({
      id: 'sluice_tower_guard_chamber_1f',
      name: '东侧水闸检视塔底层值守室',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(TOWER_X0 + 4), y: FLOOR1_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(TOWER_X1 - 4), y: FLOOR2_M, z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'sluice_winch_and_inspection_gallery_2f',
      name: '二层水闸绞盘室与挑檐巡渠马道',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR2_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(TOWER_X1 - 4), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'aqueduct_iron_sluice_gate',
    node: SLUICE_GATE_NODE,
    kind: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(136), toLocalY(FLUME_BED + 2), toLocalZ(MID_Z)]),
    amplitudeM: 0.45,
    speedRadPerSec: 0.9,
  }),
  Object.freeze({
    id: 'sluice_winch_drum',
    node: WINCH_DRUM_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(152), toLocalY(FLOOR2 + 12), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.6,
  }),
  Object.freeze({
    id: 'tower_bronze_weathervane',
    node: WEATHERVANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(TOWER_MID_X), toLocalY(TOWER_PEAK + 2), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.4,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'masonry_elevated_aqueduct',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_sluice_tower_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(160), y: FLOOR1_M, z: toLocalZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(160), y: FLOOR1_M, z: toLocalZ(D_WALL + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(160), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(160), y: FLOOR1_M, z: toLocalZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_sluice_gate_lever',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(146), y: FLOOR2_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(154), y: FLOOR2_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(146), y: FLOOR2_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(156), y: FLOOR2_M, z: toLocalZ(MID_Z) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_sluice_winch_drum',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(154), y: FLOOR2_M, z: toLocalZ(MID_Z + 8) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(154), y: FLOOR2_M, z: toLocalZ(MID_Z + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(154), y: FLOOR2_M, z: toLocalZ(MID_Z + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(154), y: FLOOR2_M, z: toLocalZ(MID_Z + 14) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_aqueduct_flume_inspect',
      kind: 'water',
      position: Object.freeze({ x: toLocalX(75), y: FLOOR2_M, z: toLocalZ(68) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(75), y: FLOOR2_M, z: toLocalZ(70) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(75), y: FLOOR2_M, z: toLocalZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(75), y: FLOOR2_M, z: toLocalZ(70) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_tower_tool_chest',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(148), y: FLOOR1_M, z: toLocalZ(56) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(154), y: FLOOR1_M, z: toLocalZ(56) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(148), y: FLOOR1_M, z: toLocalZ(56) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(156), y: FLOOR1_M, z: toLocalZ(56) }) }),
      facingDeg: 270,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'sluice_tower_service_portal',
      kind: 'door',
      socket: 'sock_sluice_tower_portal',
      at: Object.freeze([toLocalX(160), toLocalY(FLOOR1 + 14), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'sluice_gate_control',
      kind: 'control',
      node: SLUICE_GATE_NODE,
      socket: 'sock_sluice_gate_lever',
      at: Object.freeze([toLocalX(144), toLocalY(FLOOR2 + 10), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'sluice_winch_control',
      kind: 'control',
      node: WINCH_DRUM_NODE,
      socket: 'sock_sluice_winch_drum',
      at: Object.freeze([toLocalX(152), toLocalY(FLOOR2 + 12), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'aqueduct_flume_water',
      kind: 'water',
      socket: 'sock_aqueduct_flume_inspect',
      at: Object.freeze([toLocalX(75), toLocalY(FLUME_BED + 6), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tower_maintenance_storage',
      kind: 'storage',
      socket: 'sock_tower_tool_chest',
      accepts: Object.freeze(['stone_block', 'iron_bar', 'oil_lamp', 'rope']),
      slots: 12,
      at: Object.freeze([toLocalX(146), toLocalY(FLOOR1 + 6), toLocalZ(56)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Romanesque Grey Limestone, Cutwater Ashlar, Slate-Terracotta Roof & Bronze Hardware Palette
const PAL = Object.freeze({
  plinthDark: 0x555b62,
  plinthMid: 0x6c737b,
  stoneMain: 0x8f9499,
  stoneLight: 0xa8adb2,
  stoneWarm: 0x9b988e,
  stoneCap: 0xb5b9bc,
  flumeLiner: 0x737a80,
  mossAccent: 0x556b42,
  timberDark: 0x453122,
  timberOak: 0x735237,
  roofSlate: 0x43515e,
  roofSlateAlt: 0x36424d,
  terracottaTrim: 0x964c38,
  ironDark: 0x2f343a,
  bronzeWarm: 0xc29848,
  bannerBlue: 0x2d4e73,
  bannerGold: 0xd9b154,
  lanternWarm: 0xffcc68,
  windowWarm: 0xf2c26b,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function limestoneAshlar(x, y, z) {
  if (y <= 10 && ((x >> 3) + (z >> 3)) % 9 === 0 && (y & 3) === 0) return PAL.mossAccent;
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return PAL.stoneMain;
  if (h === 1) return PAL.stoneLight;
  return PAL.stoneWarm;
}

function flagstoneDeck(x, _y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? PAL.plinthMid : PAL.stoneMain;
}

function slateHipRoof(x, _y, z) {
  return (((x >> 3) + (z >> 2)) & 1) === 0 ? PAL.roofSlate : PAL.roofSlateAlt;
}

/**
 * 1. Continuous Grounded Limestone Plinth, Cutwater Pier Footings & Roadway Aprons (`gy = 0..2`).
 */
function buildGroundPlinth(g) {
  // Continuous ground masonry slab connecting all piers & East tower (`bufMinY = 0`)
  g.box(A - 2, 0, C - 2, B + 2, 1, D_WALL + 4, PAL.plinthDark);
  g.box(A - 2, 2, C - 2, B + 2, 2, D_WALL + 4, flagstoneDeck);
}

/**
 * 2. Lower Masonry Piers, Twin Semicircular Roadway Arches & Mid-Tier Inspection Walkways.
 */
function buildLowerArcadeAndWalkways(g) {
  // Three massive lower piers grounded at gy = 2 (`x = 12..26`, `x = 68..82`, `x = 124..138`)
  for (const [px0, px1] of [[12, 26], [68, 82], [124, 138]]) {
    g.box(px0, 3, 28, px1, FLOOR2, 68, limestoneAshlar);
    // Stepped triangular cutwater buttresses on North & South pier flanks
    g.box(px0 + 2, 3, 22, px1 - 2, 18, 28, PAL.plinthMid);
    g.box(px0 + 3, 19, 24, px1 - 3, FLOOR2 - 2, 28, PAL.stoneMain);
    g.box(px0 + 2, 3, 68, px1 - 2, 18, 74, PAL.plinthMid);
    g.box(px0 + 3, 19, 68, px1 - 3, FLOOR2 - 2, 72, PAL.stoneMain);
    // Pier capital belt
    g.box(px0 - 1, FLOOR2 - 3, 26, px1 + 1, FLOOR2 - 1, 70, PAL.stoneCap);
  }

  // Solid spandrel deck spanning above the two lower roadway arches (`y = 20..FLOOR2`)
  g.box(12, 20, 28, 138, FLOOR2, 68, limestoneAshlar);

  // Carve Twin Broad Semicircular Lower Roadway Arch Vaults (`x = 27..67`, `x = 83..123`)
  for (const cx of [47, 103]) {
    const r = 18;
    const springY = 11;
    // Lower rectangular roadway clearance
    g.clearBox(cx - r, 3, 20, cx + r, springY, 76);
    // Semicircular arch barrel vault
    for (let y = springY; y <= springY + r; y++) {
      const dy = y - springY;
      const dxMax = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
      if (dxMax > 0) {
        g.clearBox(cx - dxMax, y, 20, cx + dxMax, y, 76);
      }
      // Carved stone voussoir ring accent on North & South faces
      const rxOuter = Math.floor(Math.sqrt(Math.max(0, (r + 3) * (r + 3) - dy * dy)));
      if (rxOuter > dxMax) {
        g.box(cx - rxOuter, y, 27, cx - dxMax - 1, y, 29, PAL.stoneCap);
        g.box(cx + dxMax + 1, y, 27, cx + rxOuter, y, 29, PAL.stoneCap);
        g.box(cx - rxOuter, y, 67, cx - dxMax - 1, y, 69, PAL.stoneCap);
        g.box(cx + dxMax + 1, y, 67, cx + rxOuter, y, 69, PAL.stoneCap);
      }
    }
  }

  // Corbelled Mid-Tier Stone Inspection Walkways (`y = FLOOR2 - 1..FLOOR2`) along North & South flanks
  g.box(12, FLOOR2 - 2, 22, 138, FLOOR2, 34, flagstoneDeck);
  g.box(12, FLOOR2 - 2, 62, 138, FLOOR2, 74, flagstoneDeck);
  // Projecting stone corbels under walkways
  for (let cx = 16; cx <= 134; cx += 10) {
    g.box(cx, FLOOR2 - 5, 24, cx + 2, FLOOR2 - 3, 28, PAL.stoneCap);
    g.box(cx, FLOOR2 - 5, 68, cx + 2, FLOOR2 - 3, 72, PAL.stoneCap);
  }
  // Pierced stone balustrades along North (`z = 22..23`) & South (`z = 73..74`) walkways
  g.box(12, FLOOR2 + 1, 22, 136, FLOOR2 + 9, 23, PAL.stoneLight);
  g.box(12, FLOOR2 + 1, 73, 136, FLOOR2 + 9, 74, PAL.stoneLight);
  g.box(12, FLOOR2 + 1, 22, 13, FLOOR2 + 9, 74, PAL.stoneLight);
  for (let bx = 18; bx <= 130; bx += 8) {
    g.clearBox(bx, FLOOR2 + 3, 22, bx + 4, FLOOR2 + 7, 23);
    g.clearBox(bx, FLOOR2 + 3, 73, bx + 4, FLOOR2 + 7, 74);
  }
  // Balustrade stone coping cap
  g.box(12, FLOOR2 + 9, 22, 136, FLOOR2 + 10, 23, PAL.stoneCap);
  g.box(12, FLOOR2 + 9, 73, 136, FLOOR2 + 10, 74, PAL.stoneCap);

  // Nocturnal forged-iron inspection lanterns mounted on grounded walkway stone pedestals
  for (const lx of [28, 75, 122]) {
    for (const lz of [23, 73]) {
      g.box(lx - 1, FLOOR2 + 10, lz - 1, lx + 1, FLOOR2 + 15, lz + 1, PAL.ironDark, MAT_METAL);
      g.box(lx, FLOOR2 + 15, lz, lx, FLOOR2 + 18, lz, PAL.lanternWarm, MAT_LAMP);
      g.box(lx - 1, FLOOR2 + 19, lz - 1, lx + 1, FLOOR2 + 20, lz + 1, PAL.ironDark, MAT_METAL);
    }
  }
}

/**
 * 3. Four-Bay Upper Romanesque Arcade & Open Dry-Carved Top Water Flume Channel (`y = 74..86`).
 */
function buildUpperArcadeAndFlume(g) {
  // Five upper arcade piers (`z = 36..60`, `y = FLOOR2 + 1..FLUME_BED`)
  for (const [px0, px1] of [[14, 22], [44, 50], [72, 78], [100, 106], [128, 136]]) {
    g.box(px0, FLOOR2 + 1, 36, px1, FLUME_BED, 60, limestoneAshlar);
    g.box(px0 - 1, FLUME_BED - 3, 35, px1 + 1, FLUME_BED - 1, 61, PAL.stoneCap);
  }

  // Upper spandrel & solid dry-stone flume channel body (`y = 60..FLUME_RIM`)
  g.box(12, 60, 36, 138, FLUME_BED, 60, limestoneAshlar);

  // Carve four semicircular upper arcade arches (`cx = 33, 61, 89, 117`, `r = 11`)
  for (const cx of [33, 61, 89, 117]) {
    const r = 10;
    const springY = 56;
    g.clearBox(cx - r, FLOOR2 + 1, 34, cx + r, springY, 62);
    for (let y = springY; y <= springY + r; y++) {
      const dy = y - springY;
      const dxMax = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
      if (dxMax > 0) {
        g.clearBox(cx - dxMax, y, 34, cx + dxMax, y, 62);
      }
    }
  }

  // Open top stone water flume channel (Specus): thick side walls (`z = 36..40`, `56..60`),
  // dry-carved bed (`y = FLUME_BED`), ZERO static water voxels inside (`z = 41..55, y = 75..88`)
  g.box(12, FLUME_BED, 36, 140, FLUME_RIM, 40, limestoneAshlar);
  g.box(12, FLUME_BED, 56, 140, FLUME_RIM, 60, limestoneAshlar);
  g.box(12, FLUME_BED, 41, 140, FLUME_BED, 55, PAL.flumeLiner);
  // West intake weir headwall
  g.box(12, FLUME_BED, 36, 15, FLUME_RIM + 2, 60, PAL.stoneCap);
  // Moulded terracotta & limestone coping along flume rim
  g.box(12, FLUME_RIM, 35, 140, FLUME_RIM + 1, 40, PAL.terracottaTrim);
  g.box(12, FLUME_RIM, 56, 140, FLUME_RIM + 1, 61, PAL.terracottaTrim);
  // Ensure flume cavity is 100% open air (no water voxels)
  g.clearBox(16, FLUME_BED + 1, 41, 139, FLUME_RIM + 4, 55);
}

/**
 * 4. East Sluice Inspection Tower, Carved Portals, L-Staircase (`1F -> 2F`), Roof & Kinetic Parts.
 */
function buildEastSluiceTower(g, panesRaw, clothRaw) {
  // Four limestone tower walls (`x = 136..190`, `z = 20..76`, `y = 3..PLATE`)
  g.box(TOWER_X0, 3, C, TOWER_X1, PLATE, C + 3, limestoneAshlar);
  g.box(TOWER_X0, 3, D_WALL - 3, TOWER_X1, PLATE, D_WALL, limestoneAshlar);
  g.box(TOWER_X0, 3, C, TOWER_X0 + 3, PLATE, D_WALL, limestoneAshlar);
  g.box(TOWER_X1 - 3, 3, C, TOWER_X1, PLATE, D_WALL, limestoneAshlar);

  // Corner stone quoins & terracotta cornice belt
  const corners = [
    [TOWER_X0 - 1, C - 1, TOWER_X0 + 4, C + 4],
    [TOWER_X1 - 4, C - 1, TOWER_X1 + 1, C + 4],
    [TOWER_X0 - 1, D_WALL - 4, TOWER_X0 + 4, D_WALL + 1],
    [TOWER_X1 - 4, D_WALL - 4, TOWER_X1 + 1, D_WALL + 1],
  ];
  for (const [x0, z0, x1, z1] of corners) {
    for (let y = 6; y <= PLATE - 4; y += 8) {
      g.box(x0, y, z0, x1, y + 3, z1, PAL.stoneCap);
    }
  }
  g.box(TOWER_X0 - 2, FLOOR2 - 1, C - 2, TOWER_X1 + 2, FLOOR2 + 1, D_WALL + 2, PAL.stoneCap);
  g.box(TOWER_X0 - 2, PLATE - 2, C - 2, TOWER_X1 + 2, PLATE, D_WALL + 2, PAL.terracottaTrim);
  // Keep tower interior hollow
  g.clearBox(TOWER_X0 + 4, 3, C + 4, TOWER_X1 - 4, PLATE - 1, D_WALL - 4);

  // 2F Sluice Winch Floor Slab (`gy = FLOOR2 - 1..FLOOR2`)
  g.box(TOWER_X0 + 4, FLOOR2 - 1, C + 4, TOWER_X1 - 4, FLOOR2, D_WALL - 4, flagstoneDeck);

  // Carve South Tower Service Portal (`x = 150..170`, `y = 3..31`, zero glass)
  g.clearBox(150, 3, D_WALL - 4, 170, 28, D_WALL + 4);
  g.box(148, 29, D_WALL - 3, 172, 30, D_WALL + 2, PAL.stoneCap);
  g.box(148, 3, D_WALL - 3, 149, 28, D_WALL + 2, PAL.stoneCap);
  g.box(171, 3, D_WALL - 3, 172, 28, D_WALL + 2, PAL.stoneCap);

  // Carve 2F West Archways connecting Tower 2F directly onto North & South Inspection Walkways!
  g.clearBox(TOWER_X0 - 2, FLOOR2 + 1, 24, TOWER_X0 + 5, FLOOR2 + 26, 33);
  g.clearBox(TOWER_X0 - 2, FLOOR2 + 1, 63, TOWER_X0 + 5, FLOOR2 + 26, 72);

  // --- Continuous Walkable L-Shaped Stone Staircase inside Tower (`1F y = 2 -> 2F y = 31`) ---
  // Carve 2F stairwell opening flush with North/East interior walls (z = 24, x = 186) & top step (x = 145..146)
  g.clearBox(172, FLOOR2 - 2, 24, 186, FLOOR2 + 36, 68);
  g.clearBox(147, FLOOR2 - 2, 24, 173, FLOOR2 + 36, 37);

  // Flight 1A: climbing North along East interior wall (`x = 173..186`, 14 voxels = 1.12m wide)
  // 15 steps (2-voxel tread, 1-voxel rise): topY = 3..17, z = 67 down to z = 38
  for (let i = 0; i < 15; i++) {
    const topY = 3 + i;
    const z1 = 67 - i * 2;
    const z0 = z1 - 1;
    g.box(173, Math.max(3, topY - 2), z0, 186, topY, z1, PAL.stoneLight);
  }
  g.box(173, 3, 38, 174, 16, 67, PAL.plinthMid);
  g.box(185, 3, 38, 186, 16, 67, PAL.plinthMid);

  // Mid-landing at NE corner (`x = 173..186`, `z = 24..37`, `topY = 17`)
  g.box(173, 15, 24, 186, 17, 37, flagstoneDeck);
  g.box(173, 3, 24, 175, 16, 26, PAL.plinthMid);
  g.box(173, 3, 35, 175, 16, 37, PAL.plinthMid);
  g.box(184, 3, 24, 186, 16, 26, PAL.plinthMid);

  // Flight 1B: turning West along North interior wall (`z = 24..37`, 14 voxels = 1.12m wide)
  // 14 steps (2-voxel tread, 1-voxel rise): topY = 18..31, x = 172 down to x = 145 (flush with 2F slab `x = 140..144`)
  for (let j = 0; j < 14; j++) {
    const topY = 18 + j;
    const x1 = 172 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(3, topY - 2), 24, x1, topY, 37, PAL.stoneLight);
  }
  g.box(158, 3, 24, 160, 24, 26, PAL.plinthMid);
  g.box(158, 3, 35, 160, 24, 37, PAL.plinthMid);
  g.box(145, 3, 24, 147, 30, 26, PAL.plinthMid);
  g.box(145, 3, 35, 147, 30, 37, PAL.plinthMid);

  // 2F stairwell stone balustrade (leaving generous top exit `x = 140..148, z = 24..37` open to 2F hall)
  g.box(171, FLOOR2 + 1, 38, 172, FLOOR2 + 10, 68, PAL.stoneCap);
  g.box(150, FLOOR2 + 1, 38, 171, FLOOR2 + 10, 39, PAL.stoneCap);

  // 1F Maintenance Tool Chest (`x = 142..150`, `z = 50..62`) & Sluice Winch Pedestals on 2F
  g.box(142, 3, 50, 150, 9, 62, PAL.timberDark);
  g.box(142, 9, 50, 150, 10, 62, PAL.timberOak);
  g.box(142, 6, 50, 150, 6, 62, PAL.ironDark, MAT_METAL);

  // 2F Winch Support Frame (`x = 150..154`, `z = 42..54`, grounded to 2F floor)
  g.box(150, FLOOR2 + 1, 42, 154, FLOOR2 + 14, 44, PAL.timberDark);
  g.box(150, FLOOR2 + 1, 52, 154, FLOOR2 + 14, 54, PAL.timberDark);

  // Pyramidal Slate-and-Terracotta Hip Roof atop East Sluice Tower (`y = PLATE..TOWER_PEAK`)
  const halfW = Math.floor((TOWER_X1 - TOWER_X0) * 0.5) + 3;
  const halfD = Math.floor((D_WALL - C) * 0.5) + 3;
  const roofH = TOWER_PEAK - PLATE;
  for (let dy = 0; dy <= roofH; dy++) {
    const t = dy / roofH;
    const rx = Math.max(1, Math.round(halfW * (1 - t)));
    const rz = Math.max(1, Math.round(halfD * (1 - t)));
    const matFn = dy === 0 || dy === roofH ? PAL.terracottaTrim : slateHipRoof;
    g.box(TOWER_MID_X - rx, PLATE + dy, MID_Z - rz, TOWER_MID_X + rx, PLATE + dy, MID_Z + rz, matFn);
  }

  // Named Kinetic Submeshes baked as dedicated material buffers
  // 1. Iron Sluice Portcullis Gate seated cleanly across flume channel entry at East tower (`x = 136..138`)
  g.box(136, FLUME_BED + 1, 41, 138, FLUME_RIM + 1, 55, PAL.ironDark, SLUICE_GATE_NODE);
  // 2. Oak & Iron Sluice Winch Drum spanning between the two 2F timber winch pedestals (`z = 44..52`)
  g.box(150, FLOOR2 + 9, 44, 154, FLOOR2 + 13, 52, PAL.bronzeWarm, WINCH_DRUM_NODE);
  // 3. Bronze Weathervane seated atop pyramidal tower roof peak (`y = TOWER_PEAK..TOWER_PEAK + 8`)
  g.box(TOWER_MID_X, TOWER_PEAK, MID_Z, TOWER_MID_X + 1, TOWER_PEAK + 8, MID_Z + 1, PAL.bronzeWarm, WEATHERVANE_NODE);
  g.box(TOWER_MID_X - 4, TOWER_PEAK + 5, MID_Z, TOWER_MID_X + 5, TOWER_PEAK + 6, MID_Z + 1, PAL.bronzeWarm, WEATHERVANE_NODE);

  // Nocturnal warm forged-iron wall lanterns on tower facade (anchored on solid stone clear of windows)
  for (const [lx, ly, lz] of [
    [146, 20, D_WALL + 1],
    [174, 20, D_WALL + 1],
    [TOWER_X1 + 1, 20, 48],
    [TOWER_X1 + 1, FLOOR2 + 16, 48],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternWarm, MAT_LAMP);
  }

  // 8 Warm-Glowing Arched Inspection Windows (`glassPanes`) on East Sluice Tower
  const addNSWin = (cx, y0, y1, zWall, sign) => {
    g.clearBox(cx - 4, y0, zWall - 3, cx + 4, y1, zWall + 3);
    g.box(cx - 5, y0 - 1, zWall - 2, cx + 5, y0 - 1, zWall + 2, PAL.stoneCap);
    g.box(cx - 5, y1 + 1, zWall - 2, cx + 5, y1 + 2, zWall + 2, PAL.terracottaTrim);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(8 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.45,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 3, y0, cz - 4, xWall + 3, y1, cz + 4);
    g.box(xWall - 2, y0 - 1, cz - 5, xWall + 2, y0 - 1, cz + 5, PAL.stoneCap);
    g.box(xWall - 2, y1 + 1, cz - 5, xWall + 2, y1 + 2, cz + 5, PAL.terracottaTrim);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(8 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowWarm,
        emissive: 0.45,
      })
    );
  };

  // South 2F tower windows
  addNSWin(152, FLOOR2 + 16, FLOOR2 + 28, D_WALL - 1, 1);
  addNSWin(174, FLOOR2 + 16, FLOOR2 + 28, D_WALL - 1, 1);
  // North 1F & 2F tower windows
  addNSWin(152, 14, 24, C + 1, -1);
  addNSWin(152, FLOOR2 + 16, FLOOR2 + 28, C + 1, -1);
  // East 1F & 2F tower windows
  addEWWin(TOWER_X1 - 1, 14, 24, 34, 1);
  addEWWin(TOWER_X1 - 1, 14, 24, 62, 1);
  addEWWin(TOWER_X1 - 1, FLOOR2 + 16, FLOOR2 + 28, 34, 1);
  addEWWin(TOWER_X1 - 1, FLOOR2 + 16, FLOOR2 + 28, 62, 1);

  // 4 Waterworks Heraldic Pennants hung from solid iron brackets embedded into tower walls
  for (const [bx, bz, rotY, tint, phase] of [
    [146, D_WALL + 2, 0, PAL.bannerBlue, 0.5],
    [174, D_WALL + 2, 0, PAL.bannerGold, 1.6],
    [146, C - 2, Math.PI, PAL.bannerGold, 2.4],
    [174, C - 2, Math.PI, PAL.bannerBlue, 3.3],
  ]) {
    const zAnchor0 = bz > MID_Z ? D_WALL - 1 : C - 3;
    const zAnchor1 = bz > MID_Z ? D_WALL + 3 : C + 1;
    g.box(bx - 2, FLOOR2 + 34, zAnchor0, bx + 2, FLOOR2 + 35, zAnchor1, PAL.ironDark, MAT_METAL);
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(FLOOR2 + 34.5), toLocalZ(bz + (bz > MID_Z ? 0.6 : -0.6))]),
        size: Object.freeze([0.48, 1.24]),
        rotation: Object.freeze([0, rotY, 0]),
        pin: 'top',
        tint,
        amplitude: 0.1,
        frequency: 2.0,
        phase,
      })
    );
  }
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
  const targets = new Set([SLUICE_GATE_NODE, WINCH_DRUM_NODE, WEATHERVANE_NODE]);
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
  obj.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    if (Array.isArray(this.children)) {
      for (const ch of this.children) {
        if (ch?.name === name) return ch;
      }
    }
    if (Array.isArray(this.buffers)) {
      for (const b of this.buffers) {
        if (b?.name === name || b?.materialKey === name) return b;
      }
    }
    return null;
  };
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildGroundPlinth(g);
  buildLowerArcadeAndWalkways(g);
  buildUpperArcadeAndFlume(g);
  buildEastSluiceTower(g, panesRaw, clothRaw);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(panesRaw),
    clothParts: Object.freeze(clothRaw),
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.waterLayout = WATER_LAYOUT_V2;
  handle.groundOffsetY = 0;

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
});
