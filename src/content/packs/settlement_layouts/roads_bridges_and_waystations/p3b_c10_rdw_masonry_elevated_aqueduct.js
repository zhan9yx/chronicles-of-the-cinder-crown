/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p3b_c10_rdw_masonry_elevated_aqueduct.js
 * Session 5 Unified Variant B In-Place 6.25cm Craft Upgrade (Wave U1F02 / Seat 4):
 * `c10_rdw_masonry_elevated_aqueduct` (Arched Masonry Elevated Aqueduct / 高架石砌输水渠)
 *
 * Preserves 100% of original two-tier Romanesque elevated aqueduct silhouette,
 * battered cutwater piers, twin lower roadway arches, corbelled mid-tier walkways,
 * four-bay upper arcade, open dry-carved top flume with 3D `waterLayout` v2,
 * East Sluice Inspection Tower with L-shaped 1F->2F stone staircase, 8 `glassPanes`,
 * 4 `clothParts`, 3 movable `kineticParts`, all 5 `interactionSockets`, and all
 * top-level static exports. Upgraded in-place from 0.08m to 0.0625m (1/16m) with
 * `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) and `paint()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_rdw_masonry_elevated_aqueduct';

const VS = 0.0625; // 62.5mm (1/16m) unified Variant B micro-architectural craft
const W = 256;
const H = 164;
const D = 123;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Aqueduct span (x = 15..174) + East Sluice Inspection Tower (x = 174..243, z = 26..97)
const A = 15;
const B = 243;
const C = 26;
const D_WALL = 97;
const MID_Z = 61;

const TOWER_X0 = 174;
const TOWER_X1 = 243;
const TOWER_MID_X = 209;

const FLOOR1 = 3; // +0.1875m ground guard chamber & roadway level
const FLOOR2 = 40; // +2.50m mid-tier inspection walkway & tower winch gallery
const FLUME_BED = 95; // +5.9375m open top flume channel bed
const FLUME_RIM = 110; // +6.875m open top flume parapet rim
const PLATE = 113; // +7.0625m East sluice tower eaves plate
const TOWER_PEAK = 146; // +9.125m pyramidal hip roof peak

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
  doorClearWidthM: +(27 * VS).toFixed(4),
  doorClearHeightM: +(33 * VS).toFixed(4),
  tags: Object.freeze([
    'aqueduct',
    'masonry',
    'waterworks',
    'romanesque',
    'p3b',
    'variant_b_625',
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
    width: +(27 * VS).toFixed(4),
    height: +(33 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: 205,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 27,
    heightCells: 33,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_sluice_tower_service_portal',
      wall: 'south',
      cellX: 205,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 27,
      heightCells: 33,
      clearWidthM: +(27 * VS).toFixed(4),
      clearHeightM: +(33 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_lower_roadway_arch',
      wall: 'south',
      cellX: 60,
      cellY: FLOOR1,
      cellZ: MID_Z,
      widthCells: 52,
      heightCells: 40,
      clearWidthM: +(52 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_lower_roadway_arch',
      wall: 'south',
      cellX: 132,
      cellY: FLOOR1,
      cellZ: MID_Z,
      widthCells: 52,
      heightCells: 40,
      clearWidthM: +(52 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((TOWER_X1 - TOWER_X0 - 10) * VS).toFixed(4),
    +((D_WALL - C - 10) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'sluice_tower_l_stone_stair_1f_to_2f',
      fromRoom: 'sluice_tower_guard_chamber_1f',
      toRoom: 'sluice_winch_and_inspection_gallery_2f',
      clearWidthM: +(18 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sluice_tower_guard_chamber_1f',
      name: '东侧水闸检视塔底层值守室',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(TOWER_X0 + 5), y: FLOOR1_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(TOWER_X1 - 5), y: FLOOR2_M, z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'sluice_winch_and_inspection_gallery_2f',
      name: '二层水闸绞盘室与挑檐巡渠马道',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR2_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(TOWER_X1 - 5), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 5) }),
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
    pivot: Object.freeze([toLocalX(174), toLocalY(FLUME_BED + 3), toLocalZ(MID_Z)]),
    amplitudeM: 0.45,
    speedRadPerSec: 0.9,
  }),
  Object.freeze({
    id: 'sluice_winch_drum',
    node: WINCH_DRUM_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(195), toLocalY(FLOOR2 + 15), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.6,
  }),
  Object.freeze({
    id: 'tower_bronze_weathervane',
    node: WEATHERVANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(TOWER_MID_X), toLocalY(TOWER_PEAK + 3), toLocalZ(MID_Z)]),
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
      position: Object.freeze({ x: toLocalX(205), y: FLOOR1_M, z: toLocalZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(205), y: FLOOR1_M, z: toLocalZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(205), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(205), y: FLOOR1_M, z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_sluice_gate_lever',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(187), y: FLOOR2_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(197), y: FLOOR2_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(187), y: FLOOR2_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(200), y: FLOOR2_M, z: toLocalZ(MID_Z) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_sluice_winch_drum',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(197), y: FLOOR2_M, z: toLocalZ(MID_Z + 10) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(197), y: FLOOR2_M, z: toLocalZ(MID_Z + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(197), y: FLOOR2_M, z: toLocalZ(MID_Z + 10) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(197), y: FLOOR2_M, z: toLocalZ(MID_Z + 18) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_aqueduct_flume_inspect',
      kind: 'water',
      position: Object.freeze({ x: toLocalX(96), y: FLOOR2_M, z: toLocalZ(87) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(96), y: FLOOR2_M, z: toLocalZ(90) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(96), y: FLOOR2_M, z: toLocalZ(84) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(96), y: FLOOR2_M, z: toLocalZ(90) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_tower_tool_chest',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(189), y: FLOOR1_M, z: toLocalZ(72) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(197), y: FLOOR1_M, z: toLocalZ(72) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(189), y: FLOOR1_M, z: toLocalZ(72) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(200), y: FLOOR1_M, z: toLocalZ(72) }) }),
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
      at: Object.freeze([toLocalX(205), toLocalY(FLOOR1 + 18), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'sluice_gate_control',
      kind: 'control',
      node: SLUICE_GATE_NODE,
      socket: 'sock_sluice_gate_lever',
      at: Object.freeze([toLocalX(184), toLocalY(FLOOR2 + 13), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'sluice_winch_control',
      kind: 'control',
      node: WINCH_DRUM_NODE,
      socket: 'sock_sluice_winch_drum',
      at: Object.freeze([toLocalX(195), toLocalY(FLOOR2 + 15), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'aqueduct_flume_water',
      kind: 'water',
      socket: 'sock_aqueduct_flume_inspect',
      at: Object.freeze([toLocalX(96), toLocalY(FLUME_BED + 8), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tower_maintenance_storage',
      kind: 'storage',
      socket: 'sock_tower_tool_chest',
      accepts: Object.freeze(['stone_block', 'iron_bar', 'oil_lamp', 'rope']),
      slots: 12,
      at: Object.freeze([toLocalX(187), toLocalY(FLOOR1 + 8), toLocalZ(72)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function createPalette() {
  const plinthDark = paint('ashlar', 0x4f565e);
  const plinthMid = paint('ashlar', 0x6a727a);
  const stoneMain = paint('ashlar', 0x8f9499);
  const stoneLight = paint('ashlar', 0xa8adb2);
  const stoneWarm = paint('ashlar', 0x9b988e);
  const stoneCap = paint('ashlar', 0xb8bcc0);
  const mortarJoint = paint('plaster', 0x767b80);
  const flumeLiner = paint('ashlar', 0x6d767e);
  const waterStain = paint('ashlar', 0x5c6960);
  const mossAccent = paint('plaster', 0x526b40);
  const flagstone = paint('tile', 0x7c838a);
  const timberDark = paint('timber', 0x453122);
  const timberOak = paint('timber', 0x735237);
  const roofSlate = paint('tile', 0x43515e);
  const roofSlateAlt = paint('tile', 0x35414c);
  const terracottaTrim = paint('tile', 0x964c38);
  const ironDark = paint('metal', 0x2f343a);
  const bronzeWarm = paint('metal', 0xc29848);

  const limestoneAshlar = (x, y, z) => {
    if (y <= 14 && ((x >> 3) + (z >> 3)) % 7 === 0 && (y & 3) === 0) return mossAccent(x, y, z);
    if (y <= 10) return plinthMid(x, y, z);
    if (y >= FLUME_BED - 6 && y <= FLUME_BED + 2 && ((x >> 2) % 5 === 0)) return waterStain(x, y, z);
    const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
    if (h === 0) return stoneMain(x, y, z);
    if (h === 1) return stoneLight(x, y, z);
    return stoneWarm(x, y, z);
  };

  const flagstoneDeck = (x, y, z) => (
    (((x >> 3) + (z >> 3)) & 1) === 0 ? flagstone(x, y, z) : stoneMain(x, y, z)
  );

  const slateHipRoof = (x, y, z) => (
    (((x >> 3) + (z >> 2)) & 1) === 0 ? roofSlate(x, y, z) : roofSlateAlt(x, y, z)
  );

  return {
    plinthDark,
    plinthMid,
    stoneMain,
    stoneLight,
    stoneWarm,
    stoneCap,
    mortarJoint,
    flumeLiner,
    waterStain,
    mossAccent,
    flagstoneDeck,
    limestoneAshlar,
    timberDark,
    timberOak,
    slateHipRoof,
    terracottaTrim,
    ironDark,
    bronzeWarm,
    bannerBlue: 0x2d4e73,
    bannerGold: 0xd9b154,
    lanternWarm: 0xffcc68,
    windowWarm: 0xf2c26b,
  };
}

/**
 * 1. Continuous Grounded Limestone Plinth, Cutwater Pier Footings & Roadway Aprons (`gy = 0..3`).
 */
function buildGroundPlinth(g, P) {
  g.box(A - 3, 0, C - 3, B + 3, 1, D_WALL + 5, P.plinthDark);
  g.box(A - 3, 2, C - 3, B + 3, 3, D_WALL + 5, P.flagstoneDeck);
}

/**
 * 2. Lower Masonry Piers, Twin Semicircular Roadway Arches (`archRing` & `steppedPier`) & Walkways.
 */
function buildLowerArcadeAndWalkways(g, P) {
  // Three massive lower piers grounded at gy = 3 (`x = 15..33`, `x = 87..105`, `x = 159..177`)
  for (const [px0, px1] of [[15, 33], [87, 105], [159, 177]]) {
    g.box(px0, 4, 36, px1, FLOOR2, 87, P.limestoneAshlar);
    // Damp plinth footing collar around pier base
    g.box(px0 - 1, 4, 35, px1 + 1, 9, 88, P.plinthDark);
    // Stepped cutwater buttresses on North & South pier flanks
    g.box(px0 + 3, 4, 28, px1 - 3, 23, 36, P.plinthMid);
    g.box(px0 + 4, 24, 31, px1 - 4, FLOOR2 - 3, 36, P.stoneMain);
    g.box(px0 + 3, 4, 87, px1 - 3, 23, 95, P.plinthMid);
    g.box(px0 + 4, 24, 87, px1 - 4, FLOOR2 - 3, 92, P.stoneMain);
    // Pier capital belt
    g.box(px0 - 1, FLOOR2 - 4, 33, px1 + 1, FLOOR2 - 1, 90, P.stoneCap);
  }

  // Solid spandrel deck spanning above the two lower roadway arches (`y = 26..FLOOR2`)
  g.box(15, 26, 36, 177, FLOOR2, 87, P.limestoneAshlar);

  // ArchitecturalRelief: stepped piers & carved voussoir arch rings on lower roadway arcade
  const lowerSouth = wallFrame(g, 'front', 87);
  const lowerNorth = wallFrame(g, 'rear', 36);
  for (const pcx of [24, 96, 168]) {
    steppedPier(lowerSouth, { center: pcx, base: 4, spring: FLOOR2 - 2, half: 4, stone: P.stoneMain, trim: P.stoneCap });
    steppedPier(lowerNorth, { center: pcx, base: 4, spring: FLOOR2 - 2, half: 4, stone: P.stoneMain, trim: P.stoneCap });
  }
  for (const cx of [60, 132]) {
    archRing(lowerSouth, {
      center: cx,
      spring: 14,
      radius: 23,
      thickness: 3,
      depth: 3,
      stone: P.stoneCap,
      joint: P.mortarJoint,
      key: P.stoneLight,
    });
    archRing(lowerNorth, {
      center: cx,
      spring: 14,
      radius: 23,
      thickness: 3,
      depth: 3,
      stone: P.stoneCap,
      joint: P.mortarJoint,
      key: P.stoneLight,
    });
  }

  // Carve Twin Broad Semicircular Lower Roadway Arch Vaults (`cx = 60, 132`, `r = 23`, 100% unobstructed)
  for (const cx of [60, 132]) {
    const r = 23;
    const springY = 14;
    g.clearBox(cx - r, 4, 26, cx + r, springY, 97);
    for (let y = springY; y <= springY + r; y += 1) {
      const dy = y - springY;
      const dxMax = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
      if (dxMax > 0) {
        g.clearBox(cx - dxMax, y, 26, cx + dxMax, y, 97);
      }
    }
  }

  // Corbelled Mid-Tier Stone Inspection Walkways (`y = FLOOR2 - 2..FLOOR2`) along North & South flanks
  g.box(15, FLOOR2 - 3, 28, 177, FLOOR2, 44, P.flagstoneDeck);
  g.box(15, FLOOR2 - 3, 79, 177, FLOOR2, 95, P.flagstoneDeck);
  // Projecting stepped stone corbels under walkways
  for (let cx = 20; cx <= 172; cx += 12) {
    g.box(cx, FLOOR2 - 6, 31, cx + 3, FLOOR2 - 4, 36, P.stoneCap);
    g.box(cx, FLOOR2 - 6, 87, cx + 3, FLOOR2 - 4, 92, P.stoneCap);
  }
  // Pierced stone balustrades along North (`z = 28..30`) & South (`z = 93..95`) walkways
  g.box(15, FLOOR2 + 1, 28, 174, FLOOR2 + 11, 30, P.stoneLight);
  g.box(15, FLOOR2 + 1, 93, 174, FLOOR2 + 11, 95, P.stoneLight);
  g.box(15, FLOOR2 + 1, 28, 17, FLOOR2 + 11, 95, P.stoneLight);
  for (let bx = 23; bx <= 166; bx += 10) {
    g.clearBox(bx, FLOOR2 + 4, 28, bx + 5, FLOOR2 + 9, 30);
    g.clearBox(bx, FLOOR2 + 4, 93, bx + 5, FLOOR2 + 9, 95);
  }
  // Balustrade stone coping cap
  g.box(15, FLOOR2 + 11, 28, 174, FLOOR2 + 13, 30, P.stoneCap);
  g.box(15, FLOOR2 + 11, 93, 174, FLOOR2 + 13, 95, P.stoneCap);

  // Nocturnal forged-iron inspection lanterns mounted on grounded walkway stone pedestals
  for (const lx of [36, 96, 156]) {
    for (const lz of [29, 94]) {
      g.box(lx - 1, FLOOR2 + 13, lz - 1, lx + 1, FLOOR2 + 19, lz + 1, P.ironDark, MAT_METAL);
      g.box(lx, FLOOR2 + 19, lz, lx + 1, FLOOR2 + 23, lz + 1, P.lanternWarm, MAT_LAMP);
      g.box(lx - 1, FLOOR2 + 24, lz - 1, lx + 2, FLOOR2 + 25, lz + 2, P.ironDark, MAT_METAL);
    }
  }
}

/**
 * 3. Four-Bay Upper Romanesque Arcade (`archRing` + `steppedPier`), Overflow Spouts & Open Top Flume.
 */
function buildUpperArcadeAndFlume(g, P) {
  // Five upper arcade piers (`z = 46..77`, `y = FLOOR2 + 1..FLUME_BED`)
  for (const [px0, px1] of [[18, 28], [56, 64], [92, 100], [128, 136], [164, 174]]) {
    g.box(px0, FLOOR2 + 1, 46, px1, FLUME_BED, 77, P.limestoneAshlar);
    g.box(px0 - 1, FLUME_BED - 4, 45, px1 + 1, FLUME_BED - 1, 78, P.stoneCap);
  }

  // Upper spandrel & solid dry-stone flume channel body (`y = 77..FLUME_RIM`)
  g.box(15, 77, 46, 177, FLUME_BED, 77, P.limestoneAshlar);

  // ArchitecturalRelief: stepped pilasters & radial arch rings on 4-bay upper Romanesque arcade
  const upperSouth = wallFrame(g, 'front', 77);
  const upperNorth = wallFrame(g, 'rear', 46);
  for (const pcx of [23, 60, 96, 132, 169]) {
    steppedPier(upperSouth, { center: pcx, base: FLOOR2 + 1, spring: FLUME_BED - 2, half: 2, stone: P.stoneMain, trim: P.stoneCap });
    steppedPier(upperNorth, { center: pcx, base: FLOOR2 + 1, spring: FLUME_BED - 2, half: 2, stone: P.stoneMain, trim: P.stoneCap });
  }
  for (const cx of [42, 78, 114, 150]) {
    archRing(upperSouth, {
      center: cx,
      spring: 72,
      radius: 13,
      thickness: 2,
      depth: 2,
      stone: P.stoneCap,
      joint: P.mortarJoint,
      key: P.stoneLight,
    });
    archRing(upperNorth, {
      center: cx,
      spring: 72,
      radius: 13,
      thickness: 2,
      depth: 2,
      stone: P.stoneCap,
      joint: P.mortarJoint,
      key: P.stoneLight,
    });
  }

  // Carve four semicircular upper arcade arches cleanly (`cx = 42, 78, 114, 150`, `r = 13`)
  for (const cx of [42, 78, 114, 150]) {
    const r = 13;
    const springY = 72;
    g.clearBox(cx - r, FLOOR2 + 1, 43, cx + r, springY, 80);
    for (let y = springY; y <= springY + r; y += 1) {
      const dy = y - springY;
      const dxMax = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
      if (dxMax > 0) {
        g.clearBox(cx - dxMax, y, 43, cx + dxMax, y, 80);
      }
    }
  }

  // Open top stone water flume channel (Specus): thick side walls (`z = 46..51`, `71..77`),
  // dry-carved bed (`y = FLUME_BED`), ZERO static water voxels inside (`z = 52..70, y = 96..114`)
  g.box(15, FLUME_BED, 46, 179, FLUME_RIM, 51, P.limestoneAshlar);
  g.box(15, FLUME_BED, 71, 179, FLUME_RIM, 77, P.limestoneAshlar);
  g.box(15, FLUME_BED, 52, 179, FLUME_BED, 70, P.flumeLiner);
  // West intake weir headwall
  g.box(15, FLUME_BED, 46, 19, FLUME_RIM + 3, 77, P.stoneCap);
  // Moulded terracotta & limestone cornice coping along flume rim
  g.box(15, FLUME_RIM, 44, 179, FLUME_RIM + 1, 51, P.terracottaTrim);
  g.box(15, FLUME_RIM, 71, 179, FLUME_RIM + 1, 79, P.terracottaTrim);
  // Projecting stone overflow gargoyle waterspouts along both flume walls
  for (const sx of [42, 78, 114, 150]) {
    g.box(sx - 1, FLUME_RIM - 5, 42, sx + 1, FLUME_RIM - 3, 46, P.stoneCap);
    g.clearBox(sx, FLUME_RIM - 4, 42, sx, FLUME_RIM - 3, 46);
    g.box(sx - 1, FLUME_RIM - 5, 77, sx + 1, FLUME_RIM - 3, 81, P.stoneCap);
    g.clearBox(sx, FLUME_RIM - 4, 77, sx, FLUME_RIM - 3, 81);
    // Subtle damp seepage streak beneath overflow spouts
    g.box(sx - 1, FLUME_BED - 4, 46, sx + 1, FLUME_RIM - 6, 46, P.waterStain);
    g.box(sx - 1, FLUME_BED - 4, 77, sx + 1, FLUME_RIM - 6, 77, P.waterStain);
  }
  // Ensure flume cavity is 100% open air (no water voxels)
  g.clearBox(20, FLUME_BED + 1, 52, 178, FLUME_RIM + 5, 70);
}

/**
 * 4. East Sluice Inspection Tower, Carved Portals, L-Staircase (`1F -> 2F`), Roof & Kinetic Parts.
 */
function buildEastSluiceTower(g, P, panesRaw, clothRaw) {
  // Four limestone tower walls (`x = 174..243`, `z = 26..97`, `y = 4..PLATE`)
  g.box(TOWER_X0, 4, C, TOWER_X1, PLATE, C + 4, P.limestoneAshlar);
  g.box(TOWER_X0, 4, D_WALL - 4, TOWER_X1, PLATE, D_WALL, P.limestoneAshlar);
  g.box(TOWER_X0, 4, C, TOWER_X0 + 4, PLATE, D_WALL, P.limestoneAshlar);
  g.box(TOWER_X1 - 4, 4, C, TOWER_X1, PLATE, D_WALL, P.limestoneAshlar);

  // Corner stone quoins, stepped tower buttress piers & terracotta cornice belt
  const corners = [
    [TOWER_X0 - 1, C - 1, TOWER_X0 + 5, C + 5],
    [TOWER_X1 - 5, C - 1, TOWER_X1 + 1, C + 5],
    [TOWER_X0 - 1, D_WALL - 5, TOWER_X0 + 5, D_WALL + 1],
    [TOWER_X1 - 5, D_WALL - 5, TOWER_X1 + 1, D_WALL + 1],
  ];
  for (const [x0, z0, x1, z1] of corners) {
    for (let y = 8; y <= PLATE - 5; y += 10) {
      g.box(x0, y, z0, x1, y + 4, z1, P.stoneCap);
    }
  }
  const towerSouth = wallFrame(g, 'front', D_WALL);
  const towerNorth = wallFrame(g, 'rear', C);
  const towerEast = wallFrame(g, 'right', TOWER_X1);
  for (const px of [TOWER_X0 + 4, TOWER_X1 - 4]) {
    steppedPier(towerSouth, { center: px, base: 4, spring: FLOOR2 - 1, half: 2, stone: P.stoneMain, trim: P.stoneCap });
    steppedPier(towerSouth, { center: px, base: FLOOR2 + 2, spring: PLATE - 3, half: 2, stone: P.stoneMain, trim: P.stoneCap });
    steppedPier(towerNorth, { center: px, base: 4, spring: FLOOR2 - 1, half: 2, stone: P.stoneMain, trim: P.stoneCap });
    steppedPier(towerNorth, { center: px, base: FLOOR2 + 2, spring: PLATE - 3, half: 2, stone: P.stoneMain, trim: P.stoneCap });
  }
  for (const pz of [C + 4, D_WALL - 4]) {
    steppedPier(towerEast, { center: pz, base: 4, spring: FLOOR2 - 1, half: 2, stone: P.stoneMain, trim: P.stoneCap });
    steppedPier(towerEast, { center: pz, base: FLOOR2 + 2, spring: PLATE - 3, half: 2, stone: P.stoneMain, trim: P.stoneCap });
  }

  g.box(TOWER_X0 - 2, FLOOR2 - 1, C - 2, TOWER_X1 + 2, FLOOR2 + 1, D_WALL + 2, P.stoneCap);
  g.box(TOWER_X0 - 3, PLATE - 3, C - 3, TOWER_X1 + 3, PLATE, D_WALL + 3, P.terracottaTrim);
  // Keep tower interior hollow
  g.clearBox(TOWER_X0 + 5, 4, C + 5, TOWER_X1 - 5, PLATE - 1, D_WALL - 5);

  // 2F Sluice Winch Floor Slab (`gy = FLOOR2 - 2..FLOOR2`)
  g.box(TOWER_X0 + 5, FLOOR2 - 2, C + 5, TOWER_X1 - 5, FLOOR2, D_WALL - 5, P.flagstoneDeck);

  // ArchitecturalRelief archRing crowning South Tower Service Portal (`x = 192..218`, `y = 4..36`)
  archRing(towerSouth, {
    center: 205,
    spring: 22,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: P.stoneCap,
    joint: P.mortarJoint,
    key: P.stoneLight,
  });
  // Carve South Tower Service Portal cleanly (zero glass)
  g.clearBox(192, 4, D_WALL - 5, 218, 36, D_WALL + 5);
  g.box(189, 37, D_WALL - 4, 221, 39, D_WALL + 3, P.stoneCap);
  g.box(189, 4, D_WALL - 4, 191, 36, D_WALL + 3, P.stoneCap);
  g.box(219, 4, D_WALL - 4, 221, 36, D_WALL + 3, P.stoneCap);

  // Carve 2F West Archways connecting Tower 2F directly onto North & South Inspection Walkways
  g.clearBox(TOWER_X0 - 3, FLOOR2 + 1, 31, TOWER_X0 + 6, FLOOR2 + 33, 42);
  g.clearBox(TOWER_X0 - 3, FLOOR2 + 1, 81, TOWER_X0 + 6, FLOOR2 + 33, 92);

  // --- Continuous Walkable L-Shaped Stone Staircase inside Tower (`1F y = 3 -> 2F y = 40`) ---
  // Carve 2F stairwell opening flush with North/East interior walls (`z = 31`, `x = 238`)
  g.clearBox(220, FLOOR2 - 3, 31, 238, FLOOR2 + 46, 87);
  g.clearBox(186, FLOOR2 - 3, 31, 221, FLOOR2 + 46, 48);

  // Flight 1A: climbing North along East interior wall (`x = 221..238`, 18 voxels = 1.125m wide)
  // 19 steps (2-voxel tread, 1-voxel rise): topY = 4..22, z = 86 down to z = 50
  for (let i = 0; i < 19; i += 1) {
    const topY = 4 + i;
    const z1 = 86 - i * 2;
    const z0 = z1 - 1;
    g.box(221, Math.max(4, topY - 3), z0, 238, topY, z1, P.stoneLight);
  }
  g.box(221, 4, 50, 223, 21, 86, P.plinthMid);
  g.box(236, 4, 50, 238, 21, 86, P.plinthMid);

  // Mid-landing at NE corner (`x = 221..238`, `z = 31..48`, `topY = 22`)
  g.box(221, 19, 31, 238, 22, 48, P.flagstoneDeck);
  g.box(221, 4, 31, 224, 21, 34, P.plinthMid);
  g.box(221, 4, 45, 224, 21, 48, P.plinthMid);
  g.box(235, 4, 31, 238, 21, 34, P.plinthMid);

  // Flight 1B: turning West along North interior wall (`z = 31..48`, 18 voxels = 1.125m wide)
  // 18 steps (2-voxel tread, 1-voxel rise): topY = 23..40, x = 220 down to x = 185 (flush with 2F slab)
  for (let j = 0; j < 18; j += 1) {
    const topY = 23 + j;
    const x1 = 220 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(4, topY - 3), 31, x1, topY, 48, P.stoneLight);
  }
  g.box(202, 4, 31, 205, 30, 34, P.plinthMid);
  g.box(202, 4, 45, 205, 30, 48, P.plinthMid);
  g.box(185, 4, 31, 188, 39, 34, P.plinthMid);
  g.box(185, 4, 45, 188, 39, 48, P.plinthMid);

  // 2F stairwell stone balustrade (leaving generous top exit `x = 179..190, z = 31..48` open)
  g.box(218, FLOOR2 + 1, 49, 220, FLOOR2 + 13, 87, P.stoneCap);
  g.box(192, FLOOR2 + 1, 49, 219, FLOOR2 + 13, 51, P.stoneCap);

  // 1F Maintenance Tool Chest (`x = 182..192`, `z = 64..79`)
  g.box(182, 4, 64, 192, 12, 79, P.timberDark);
  g.box(182, 12, 64, 192, 13, 79, P.timberOak);
  g.box(182, 8, 64, 192, 8, 79, P.ironDark, MAT_METAL);

  // 2F Winch Support Frame (`x = 192..197`, `z = 54..69`, grounded to 2F floor)
  g.box(192, FLOOR2 + 1, 54, 197, FLOOR2 + 18, 56, P.timberDark);
  g.box(192, FLOOR2 + 1, 67, 197, FLOOR2 + 18, 69, P.timberDark);

  // Pyramidal Slate-and-Terracotta Hip Roof atop East Sluice Tower (`y = PLATE..TOWER_PEAK`)
  const halfW = Math.floor((TOWER_X1 - TOWER_X0) * 0.5) + 4;
  const halfD = Math.floor((D_WALL - C) * 0.5) + 4;
  const roofH = TOWER_PEAK - PLATE;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const t = dy / roofH;
    const rx = Math.max(1, Math.round(halfW * (1 - t)));
    const rz = Math.max(1, Math.round(halfD * (1 - t)));
    const matFn = dy === 0 || dy === roofH ? P.terracottaTrim : P.slateHipRoof;
    g.box(TOWER_MID_X - rx, PLATE + dy, MID_Z - rz, TOWER_MID_X + rx, PLATE + dy, MID_Z + rz, matFn);
  }

  // Named Kinetic Submeshes baked as dedicated material buffers
  // 1. Iron Sluice Portcullis Gate seated cleanly across flume channel entry at East tower (`x = 174..177`)
  g.box(174, FLUME_BED + 1, 52, 177, FLUME_RIM + 1, 70, P.ironDark, SLUICE_GATE_NODE);
  // 2. Oak & Iron Sluice Winch Drum spanning between the two 2F timber winch pedestals (`z = 56..67`)
  g.box(192, FLOOR2 + 12, 56, 197, FLOOR2 + 17, 67, P.bronzeWarm, WINCH_DRUM_NODE);
  // 3. Bronze Weathervane seated atop pyramidal tower roof peak (`y = TOWER_PEAK..TOWER_PEAK + 10`)
  g.box(TOWER_MID_X, TOWER_PEAK, MID_Z, TOWER_MID_X + 1, TOWER_PEAK + 10, MID_Z + 1, P.bronzeWarm, WEATHERVANE_NODE);
  g.box(TOWER_MID_X - 5, TOWER_PEAK + 6, MID_Z, TOWER_MID_X + 6, TOWER_PEAK + 8, MID_Z + 1, P.bronzeWarm, WEATHERVANE_NODE);

  // Nocturnal warm forged-iron wall lanterns on tower facade (anchored on solid stone clear of windows)
  for (const [lx, ly, lz] of [
    [187, 26, D_WALL + 2],
    [223, 26, D_WALL + 2],
    [TOWER_X1 + 2, 26, MID_Z],
    [TOWER_X1 + 2, FLOOR2 + 20, MID_Z],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 3, lz + 1, P.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 2, lz, P.lanternWarm, MAT_LAMP);
  }

  // 8 Warm-Glowing Arched Inspection Windows (`glassPanes`) on East Sluice Tower
  const addNSWin = (cx, y0, y1, zWall, sign) => {
    g.clearBox(cx - 5, y0, zWall - 4, cx + 5, y1, zWall + 4);
    g.box(cx - 6, y0 - 2, zWall - 3, cx + 6, y0 - 1, zWall + 3, P.stoneCap);
    g.box(cx - 6, y1 + 1, zWall - 3, cx + 6, y1 + 3, zWall + 3, P.terracottaTrim);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: P.windowWarm,
        emissive: 0.45,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 4, y0, cz - 5, xWall + 4, y1, cz + 5);
    g.box(xWall - 3, y0 - 2, cz - 6, xWall + 3, y0 - 1, cz + 6, P.stoneCap);
    g.box(xWall - 3, y1 + 1, cz - 6, xWall + 3, y1 + 3, cz + 6, P.terracottaTrim);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: P.windowWarm,
        emissive: 0.45,
      })
    );
  };

  // South 2F tower windows
  addNSWin(195, FLOOR2 + 20, FLOOR2 + 36, D_WALL - 1, 1);
  addNSWin(223, FLOOR2 + 20, FLOOR2 + 36, D_WALL - 1, 1);
  // North 1F & 2F tower windows
  addNSWin(195, 18, 31, C + 1, -1);
  addNSWin(195, FLOOR2 + 20, FLOOR2 + 36, C + 1, -1);
  // East 1F & 2F tower windows
  addEWWin(TOWER_X1 - 1, 18, 31, 44, 1);
  addEWWin(TOWER_X1 - 1, 18, 31, 79, 1);
  addEWWin(TOWER_X1 - 1, FLOOR2 + 20, FLOOR2 + 36, 44, 1);
  addEWWin(TOWER_X1 - 1, FLOOR2 + 20, FLOOR2 + 36, 79, 1);

  // 4 Waterworks Heraldic Pennants hung from solid iron brackets embedded into tower walls
  for (const [bx, bz, rotY, tint, phase] of [
    [187, D_WALL + 3, 0, P.bannerBlue, 0.5],
    [223, D_WALL + 3, 0, P.bannerGold, 1.6],
    [187, C - 3, Math.PI, P.bannerGold, 2.4],
    [223, C - 3, Math.PI, P.bannerBlue, 3.3],
  ]) {
    const zAnchor0 = bz > MID_Z ? D_WALL - 1 : C - 4;
    const zAnchor1 = bz > MID_Z ? D_WALL + 4 : C + 1;
    g.box(bx - 3, FLOOR2 + 44, zAnchor0, bx + 3, FLOOR2 + 45, zAnchor1, P.ironDark, MAT_METAL);
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(FLOOR2 + 44.5), toLocalZ(bz + (bz > MID_Z ? 0.8 : -0.8))]),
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "aqueduct_specus_flume_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 9660,
    spillRimY: 6.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "aqueduct_specus_flume_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -1.8438,
          y: 6.875,
          z: -0.0313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.45,
      }),
      Object.freeze({
        id: "aqueduct_specus_flume_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -1.8438,
          y: 7.025,
          z: -0.4438,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "aqueduct_specus_flume_channel_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -1.8438,
      y: 7.125,
      z: -0.0313,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = createPalette();
  const panesRaw = [];
  const clothRaw = [];

  buildGroundPlinth(g, P);
  buildLowerArcadeAndWalkways(g, P);
  buildUpperArcadeAndFlume(g, P);
  buildEastSluiceTower(g, P, panesRaw, clothRaw);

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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.75,9.75,5.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.9,"hz":2.05,"floorY":0,"ceiling":8.2875}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
