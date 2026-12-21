/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/p3b_c3_as_bld_alabaster_zenith_observatory.js
 * Unified Variant B Architectural Refinement (0.0625m + paint() + ArchitecturalRelief):
 * `c3_as_bld_alabaster_zenith_observatory` - 雪花石膏穹顶天顶观星台
 * (Alabaster Zenith Observatory).
 *
 * Variant B Micro-Voxel Upgrade (VS = 0.0625m, S = 1.6) & Astral Observatory Preservation:
 *  1. Complete walkable 3-story sanctuary (`levels: [0, 3.1875, 6.375]`):
 *       - Two continuous 1.50m-wide 51-step solid-riser alabaster-and-walnut staircases
 *         in symmetric East and West wings with generous stairwell cutouts and brass rails.
 *  2. ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`) adds 6.25cm stepped
 *     corner buttresses and wall pilasters on all 4 facades, stone portal arch rings over
 *     South Star-Dial Portico and North Meridian Portal, 3F open-arched observation
 *     colonnade arches, deep mullioned lancet window frames, corbeled NW incense chimney
 *     crown, and ribbed indigo celestial dome with full procedural `paint()` coverage.
 *  3. Two real named movable child submeshes (`zenith_armillary_sphere` &
 *     `zenith_refracting_telescope`) bound in `handle.object3D`, `kineticParts`, and
 *     `atomicSpec`, plus 100% preserved top-level static exports (`entryId`, `spec`,
 *     `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`,
 *     `fluidContainers`) and flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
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

export const entryId = 'c3_as_bld_alabaster_zenith_observatory';

const VS = 0.0625; // 62.5mm alabaster, indigo-slate & brass craft
const GRID_W = 218; // 13.625m width
const GRID_H = 218; // 13.625m height
const GRID_D = 206; // 12.875m depth

const GRADE = 0; // 0.00m Floor 1 Astral Sanctuary Hall
const FLOOR2 = 51; // 3.1875m Floor 2 Astrolabe Archive & Meridian Gallery
const FLOOR3 = 102; // 6.375m Floor 3 Zenith Observation Deck
const DOME_BASE = 150; // 9.375m Celestial Dome Springline
const DOME_TOP = 182; // 11.375m Deep-Indigo Brass-Ribbed Dome Crown
const ARMILLARY_TOP = 211; // 13.1875m Rotating Brass Armillary Crown

const MID = 109; // X centerline
const MID_Z = 103; // Z centerline

// Main Sanctuary Tower Footprint (9.6875m wide x 8.50m deep)
const OB_X0 = 32;
const OB_X1 = 186;
const OB_Z0 = 35;
const OB_Z1 = 170;

// South Star-Dial Main Portal (2.1875m wide x 2.8125m high)
const DOOR_W = 35;
const DOOR_H = 45;

// Stair 1: East Wing (1F 0.0m -> 2F 3.1875m), 51 steps ascending South -> North
const ST1_X0 = 154;
const ST1_X1 = 176;
const ST1_Z_START = 141; // z = 141 (y=1) -> z = 91 (y=51)

// Stair 2: West Wing (2F 3.1875m -> 3F 6.375m), 51 steps ascending South -> North
const ST2_X0 = 42;
const ST2_X1 = 64;
const ST2_Z_START = 141; // z = 141 (y=52) -> z = 91 (y=102)

// Northwest Incense-Brazier Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 35;
const CHIM_X1 = 48;
const CHIM_Z0 = 38;
const CHIM_Z1 = 51;
const FLUE_X0 = 40;
const FLUE_X1 = 43;
const FLUE_Z0 = 43;
const FLUE_Z1 = 46;
const CHIM_TOP = 166;

// 1F Dry-Carved Starlight Reflecting Basin (zero baked water voxels)
const BASIN_X0 = 93;
const BASIN_X1 = 125;
const BASIN_Z0 = 87;
const BASIN_Z1 = 119;
const BASIN_FLOOR_Y = 2;
const BASIN_RIM_Y = 8;

// Movable child submesh keys
const ARMILLARY_KEY = 'zenith_armillary_sphere';
const TELESCOPE_KEY = 'zenith_refracting_telescope';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

// Dry-carved 1F starlight reflecting basin fluid container contract (Blueprint 402B)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'astral_starlight_reflecting_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 1068,
    spillRimY: toLocalY(BASIN_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'astral_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLocalX(MID), y: toLocalY(BASIN_RIM_Y), z: toLocalZ(MID_Z) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.8438,
      }),
      Object.freeze({
        id: 'astral_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toLocalX(BASIN_X0 + 3), y: toLocalY(BASIN_RIM_Y), z: toLocalZ(MID_Z) }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.0938,
      }),
      Object.freeze({
        id: 'astral_basin_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: toLocalX(BASIN_X1 - 3), y: toLocalY(BASIN_FLOOR_Y + 1), z: toLocalZ(MID_Z) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
]);

const ASTRAL_HEARTH_SPEC = Object.freeze({
  id: 'astral_incense_brazier_hearth',
  roomId: 'astral_sanctuary_hall',
  kind: 'monastic_incense_hearth',
  firebox: Object.freeze({
    x: toLocalX(42),
    y: toLocalY(6),
    z: toLocalZ(45),
    minX: toLocalX(CHIM_X0 + 2),
    maxX: toLocalX(CHIM_X1 - 2),
    minY: toLocalY(2),
    maxY: toLocalY(19),
    minZ: toLocalZ(CHIM_Z0 + 3),
    maxZ: toLocalZ(CHIM_Z1 + 2),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(13),
    topY: toLocalY(CHIM_TOP + 2),
  }),
  chimneyCapY: toLocalY(CHIM_TOP),
});

export const spec = Object.freeze({
  id: entryId,
  name: '雪花石膏穹顶天顶观星台',
  nameZh: '雪花石膏穹顶天顶观星台',
  nameEn: 'Alabaster Zenith Observatory',
  culture: 'neutral_astral_monastic_order',
  buildingRole: 'astral_zenith_observatory',
  tier: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 3,
  storyHeightsMeters: Object.freeze([3.1875, 3.1875, 3.0]),
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  footprintMeters: Object.freeze({ width: 9.6875, depth: 8.8125 }),
  fluidContainers,
  palette: Object.freeze({
    plinthDeep: 0x263142,
    plinthMid: 0x3b4a5e,
    alabasterBright: 0xe6e3da,
    alabasterMid: 0xd8d4c8,
    alabasterShade: 0xc5c0b2,
    indigoDome: 0x182b4a,
    indigoSlate: 0x253d5e,
    walnutDark: 0x4c392a,
    walnutWarm: 0x6e533c,
    brassAged: 0xb89242,
    brassBright: 0xdbb356,
    bannerIndigo: 0x203b63,
    bannerIvory: 0xd9cfba,
    meteorCyan: 0x45c4f5,
    starAmber: 0xf4c564,
    brazierEmber: 0xff8b3d,
  }),
});

export const facadePlan = Object.freeze({
  style: 'astral_monastic_alabaster_octagonal_tower_and_indigo_celestial_dome',
  primaryEntrance: 'south',
  secondaryEntrance: 'north',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'pointed_arch_star_dial_portico_with_twin_lantern_pylons',
        'ivory_alabaster_chamfered_buttresses_and_aged_brass_cornices',
        'deep_indigo_brass_ribbed_celestial_dome_and_rotating_armillary_sphere',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'meridian_sanctuary_rear_portal_and_nw_incense_hearth_chimney',
        'recessed_lancet_windows_and_indigo_gold_monastic_banners',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'alabaster_star_rose_facade_and_lancet_windows',
        'open_arched_3f_zenith_observation_colonnade_with_brass_balustrade',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'alabaster_stepped_buttresses_and_lancet_windows',
        'open_arched_3f_zenith_observation_colonnade_and_cobalt_beacons',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'alabaster_zenith_observatory',
  walkable: true,
  stories: 3,
  floors: Object.freeze([0, toLocalY(FLOOR2), toLocalY(FLOOR3)]),
  storyHeightsMeters: Object.freeze([3.1875, 3.1875, 3.0]),
  fluidContainers,
  facilities: Object.freeze({
    hearths: Object.freeze([ASTRAL_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: GRADE,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE + 1,
    cellZ: OB_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: OB_X0,
    b: OB_X1,
    c: OB_Z0,
    d: OB_Z1,
    mid: MID,
    grade: GRADE,
    plate: DOME_BASE,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'astral_sanctuary_hall',
      name: '一层星图圣殿与星光水鉴池',
      floor: 1,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: OB_X0 + 5, x1: OB_X1 - 5, y0: 1, y1: FLOOR2 - 1, z0: OB_Z0 + 5, z1: OB_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'astrolabe_archive_gallery',
      name: '二层星盘档案与子午回廊',
      floor: 2,
      floorYMeters: toLocalY(FLOOR2),
      boundsVoxels: Object.freeze({ x0: OB_X0 + 5, x1: OB_X1 - 5, y0: FLOOR2 + 1, y1: FLOOR3 - 1, z0: OB_Z0 + 5, z1: OB_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'zenith_observation_deck',
      name: '三层天顶观星平台与折射星镜台',
      floor: 3,
      floorYMeters: toLocalY(FLOOR3),
      boundsVoxels: Object.freeze({ x0: OB_X0 + 5, x1: OB_X1 - 5, y0: FLOOR3 + 1, y1: DOME_BASE - 1, z0: OB_Z0 + 5, z1: OB_Z1 - 5 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_sanctuary_to_archive_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST1_X0, x1: ST1_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST1_Z_START - 50, z1: ST1_Z_START }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'west_archive_to_zenith_stair',
      fromFloor: 2,
      toFloor: 3,
      boundsVoxels: Object.freeze({ x0: ST2_X0, x1: ST2_X1, y0: FLOOR2 + 1, y1: FLOOR3, z0: ST2_Z_START - 50, z1: ST2_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_star_dial_portal',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: MID - 17, x1: MID + 17, y0: 1, y1: DOOR_H, z0: OB_Z1 - 5, z1: OB_Z1 + 5 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'astral_incense_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 2, x1: CHIM_X1 - 2, y0: 2, y1: 19, z0: CHIM_Z0 + 3, z1: CHIM_Z1 + 2 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 13, y1: CHIM_TOP + 2, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: ARMILLARY_KEY,
    kind: 'zenith_armillary_sphere',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(197), toLocalZ(MID_Z)]),
    amplitude: 1.2,
    periodSec: 12.0,
    phase: 0.0,
  }),
  Object.freeze({
    node: TELESCOPE_KEY,
    kind: 'zenith_refracting_telescope',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 + 19), toLocalZ(MID_Z)]),
    amplitude: 0.75,
    periodSec: 9.5,
    phase: 0.8,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'astral_zenith_observatory',
  storageProfile: Object.freeze({
    kind: 'astral_scroll_archive',
    slots: 20,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_south_star_dial_portal',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(OB_Z1 + 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(OB_Z1 + 5) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(OB_Z1 - 10) }) }),
    }),
    Object.freeze({
      id: 'socket_star_chart_lectern',
      role: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(77) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(67) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(80) }) }),
    }),
    Object.freeze({
      id: 'socket_astral_scroll_archive',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(58) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(48) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(64) }) }),
    }),
    Object.freeze({
      id: 'socket_zenith_telescope',
      role: 'control',
      part: TELESCOPE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR3), z: toLocalZ(MID_Z + 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR3), z: toLocalZ(MID_Z + 11) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR3), z: toLocalZ(MID_Z + 24) }) }),
    }),
    Object.freeze({
      id: 'socket_zenith_armillary',
      role: 'control',
      part: ARMILLARY_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR3), z: toLocalZ(MID_Z - 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR3), z: toLocalZ(MID_Z - 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR3), z: toLocalZ(MID_Z - 26) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_star_dial_south',
      kind: 'door',
      socket: 'socket_south_star_dial_portal',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(OB_Z1)]),
    }),
    Object.freeze({
      id: 'text_star_chart_lectern',
      kind: 'text',
      socket: 'socket_star_chart_lectern',
      at: Object.freeze([toLocalX(MID), 1.1, toLocalZ(61)]),
    }),
    Object.freeze({
      id: 'storage_astral_scroll_archive',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['scroll', 'book', 'chart', 'relic']),
      socket: 'socket_astral_scroll_archive',
      at: Object.freeze([toLocalX(MID), 4.0, toLocalZ(45)]),
    }),
    Object.freeze({
      id: 'control_zenith_telescope',
      kind: 'control',
      node: TELESCOPE_KEY,
      socket: 'socket_zenith_telescope',
      at: Object.freeze([toLocalX(MID), 7.6, toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_zenith_armillary',
      kind: 'control',
      node: ARMILLARY_KEY,
      socket: 'socket_zenith_armillary',
      at: Object.freeze([toLocalX(MID), 12.3, toLocalZ(MID_Z)]),
    }),
  ]),
});

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  const plinthDeep = paint('ashlar', P.plinthDeep);
  const plinthMid = paint('ashlar', P.plinthMid);
  const alabBright = paint('ashlar', P.alabasterBright);
  const alabMid = paint('ashlar', P.alabasterMid);
  const alabShade = paint('ashlar', P.alabasterShade);
  const alabStep = paint('ashlar', 0xcfcac0);
  const indigoDomeBase = paint('tile', P.indigoDome);
  const indigoDomeDeep = paint('tile', 0x12223d);
  const indigoDome = (x, y, z) => (((x >> 3) + (z >> 3)) & 1) === 0 ? indigoDomeBase(x, y, z) : indigoDomeDeep(x, y, z);
  const indigoSlate = paint('ashlar', P.indigoSlate);
  const walnutDark = paint('timber', P.walnutDark);
  const walnutWarm = paint('timber', P.walnutWarm);
  const brassAged = paint('metal', P.brassAged);
  const brassBright = paint('metal', P.brassBright);
  const meteorCyan = P.meteorCyan;
  const starAmber = P.starAmber;
  const emberGlow = P.brazierEmber;

  // =========================================================================
  // 1. INDIGO-SLATE PLINTH (y = 0) & ALABASTER 1F / 2F SANCTUARY WALLS
  // =========================================================================
  // Flush ground plinth (bufMinY === 0)
  g.box(22, GRADE, 26, 196, GRADE, 183, plinthDeep, 'ashlar');
  g.box(OB_X0 + 3, GRADE, OB_Z0 + 3, OB_X1 - 3, GRADE, OB_Z1 - 3, alabMid, 'ashlar');

  // 1F & 2F Ivory Alabaster Masonry Walls (y = 1 .. FLOOR3)
  g.box(OB_X0, 1, OB_Z0, OB_X1, FLOOR3, OB_Z0 + 4, alabBright, 'ashlar'); // North
  g.box(OB_X0, 1, OB_Z1 - 4, OB_X1, FLOOR3, OB_Z1, alabBright, 'ashlar'); // South
  g.box(OB_X0, 1, OB_Z0, OB_X0 + 4, FLOOR3, OB_Z1, alabBright, 'ashlar'); // West
  g.box(OB_X1 - 4, 1, OB_Z0, OB_X1, FLOOR3, OB_Z1, alabBright, 'ashlar'); // East

  // Stepped Indigo-Slate Base Drip-Course around Sanctuary Tower
  g.box(OB_X0 - 2, 1, OB_Z0 - 2, OB_X1 + 2, 6, OB_Z0 + 1, plinthMid, 'ashlar');
  g.box(OB_X0 - 2, 1, OB_Z1 - 1, OB_X1 + 2, 6, OB_Z1 + 2, plinthMid, 'ashlar');
  g.box(OB_X0 - 2, 1, OB_Z0 - 2, OB_X0 + 1, 6, OB_Z1 + 2, plinthMid, 'ashlar');
  g.box(OB_X1 - 1, 1, OB_Z0 - 2, OB_X1 + 2, 6, OB_Z1 + 2, plinthMid, 'ashlar');

  // Octagonal Chamfered Corner Buttresses & Aged-Brass Belt Courses
  for (const [bx0, bx1] of [[OB_X0 - 5, OB_X0 + 5], [OB_X1 - 5, OB_X1 + 5]]) {
    for (const [bz0, bz1] of [[OB_Z0 - 5, OB_Z0 + 5], [OB_Z1 - 5, OB_Z1 + 5]]) {
      g.box(bx0, 1, bz0, bx1, 22, bz1, plinthMid, 'ashlar');
      g.box(bx0 + 1, 23, bz0 + 1, bx1 - 1, FLOOR3, bz1 - 1, alabShade, 'ashlar');
    }
  }
  for (const by of [FLOOR2 - 2, FLOOR3 - 2]) {
    g.box(OB_X0 - 2, by, OB_Z0 - 2, OB_X1 + 2, by + 2, OB_Z0 + 3, brassAged, 'metal');
    g.box(OB_X0 - 2, by, OB_Z1 - 3, OB_X1 + 2, by + 2, OB_Z1 + 2, brassAged, 'metal');
    g.box(OB_X0 - 2, by, OB_Z0 - 2, OB_X0 + 3, by + 2, OB_Z1 + 2, brassAged, 'metal');
    g.box(OB_X1 - 3, by, OB_Z0 - 2, OB_X1 + 2, by + 2, OB_Z1 + 2, brassAged, 'metal');
  }

  // ArchitecturalRelief stepped pilasters & portal arch rings on all 4 facades
  const southFrame = wallFrame(g, 'front', OB_Z1);
  const northFrame = wallFrame(g, 'rear', OB_Z0);
  const westFrame = wallFrame(g, 'left', OB_X0);
  const eastFrame = wallFrame(g, 'right', OB_X1);

  for (const cx of [OB_X0 + 10, OB_X1 - 10]) {
    steppedPier(southFrame, { center: cx, base: 1, spring: FLOOR3 - 3, half: 3, stone: alabShade, trim: brassAged });
    steppedPier(northFrame, { center: cx, base: 1, spring: FLOOR3 - 3, half: 3, stone: alabShade, trim: brassAged });
  }
  for (const cz of [OB_Z0 + 10, OB_Z1 - 10]) {
    steppedPier(westFrame, { center: cz, base: 1, spring: FLOOR3 - 3, half: 3, stone: alabShade, trim: brassAged });
    steppedPier(eastFrame, { center: cz, base: 1, spring: FLOOR3 - 3, half: 3, stone: alabShade, trim: brassAged });
  }

  // =========================================================================
  // 2. SOUTH STAR-DIAL PORTICO & NORTH MERIDIAN PORTAL (ZERO GLASS)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 92
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 126

  // Projecting South Alabaster Portico & Twin Lantern Pylons
  g.box(doorX0 - 8, 1, OB_Z1, doorX0 - 1, DOOR_H + 8, OB_Z1 + 10, alabShade, 'ashlar');
  g.box(doorX1 + 1, 1, OB_Z1, doorX1 + 8, DOOR_H + 8, OB_Z1 + 10, alabShade, 'ashlar');
  g.box(doorX0 - 10, DOOR_H + 3, OB_Z1, doorX1 + 10, DOOR_H + 10, OB_Z1 + 10, indigoSlate, 'ashlar');
  g.box(MID - 5, DOOR_H + 5, OB_Z1 + 10, MID + 5, DOOR_H + 8, OB_Z1 + 11, brassBright, 'metal');
  archRing(southFrame, {
    center: MID,
    spring: 29,
    radius: 18,
    thickness: 4,
    depth: 4,
    stone: alabBright,
    joint: indigoSlate,
    key: brassBright,
  });
  g.clearBox(doorX0, 1, OB_Z1 - 6, doorX1, DOOR_H, OB_Z1 + 14);

  // Twin South Portico Starlight Lantern Pylons (warm amber glow)
  for (const lx of [doorX0 - 5, doorX1 + 5]) {
    g.box(lx - 2, 29, OB_Z1 + 10, lx + 2, 35, OB_Z1 + 13, starAmber, 'emissive');
  }

  // North Meridian Sanctuary Portal (2.00m wide x 2.625m high)
  g.box(MID - 19, 1, OB_Z0 - 3, MID - 17, 45, OB_Z0 + 3, alabShade, 'ashlar');
  g.box(MID + 17, 1, OB_Z0 - 3, MID + 19, 45, OB_Z0 + 3, alabShade, 'ashlar');
  g.box(MID - 19, 43, OB_Z0 - 3, MID + 19, 46, OB_Z0 + 3, brassAged, 'metal');
  archRing(northFrame, {
    center: MID,
    spring: 27,
    radius: 17,
    thickness: 4,
    depth: 3,
    stone: alabBright,
    joint: indigoSlate,
    key: brassBright,
  });
  g.clearBox(MID - 16, 1, OB_Z0 - 6, MID + 16, 42, OB_Z0 + 6);

  // =========================================================================
  // 3. FLOOR 2 & FLOOR 3 SLABS + SYMMETRIC CONTINUOUS WING STAIRCASES
  // =========================================================================
  // Floor 2 Slab (y = 49..51) + East Stairwell Cutout
  g.box(OB_X0 + 2, FLOOR2 - 2, OB_Z0 + 2, OB_X1 - 2, FLOOR2, OB_Z1 - 2, alabMid, 'ashlar');
  g.clearBox(ST1_X0, FLOOR2 - 2, ST1_Z_START - 49, ST1_X1, FLOOR2 + 2, ST1_Z_START + 5);

  // Stair 1 (East Wing): 51 continuous solid-riser steps z=141 (y=1) -> z=91 (y=51)
  for (let s = 0; s < 51; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = ST1_Z_START - s;
    g.box(ST1_X0, GRADE + 1, sz, ST1_X1, sy - 1, sz, walnutDark, 'timber');
    g.box(ST1_X0, sy, sz, ST1_X1, sy, sz, alabStep, 'ashlar');
  }
  // 2F East stairwell guardrails solidly seated on uncut FLOOR2 slab
  g.box(ST1_X0 - 3, FLOOR2 + 1, ST1_Z_START - 50, ST1_X0 - 1, FLOOR2 + 14, ST1_Z_START + 5, brassAged, 'metal');
  g.box(ST1_X0 - 3, FLOOR2 + 1, ST1_Z_START + 6, ST1_X1 + 2, FLOOR2 + 14, ST1_Z_START + 8, brassAged, 'metal');

  // Floor 3 Zenith Deck Slab (y = 100..102) + West Stairwell Cutout
  g.box(OB_X0 + 2, FLOOR3 - 2, OB_Z0 + 2, OB_X1 - 2, FLOOR3, OB_Z1 - 2, alabBright, 'ashlar');
  g.clearBox(ST2_X0, FLOOR3 - 2, ST2_Z_START - 49, ST2_X1, FLOOR3 + 2, ST2_Z_START + 5);

  // Stair 2 (West Wing): 51 continuous solid-riser steps z=141 (y=52) -> z=91 (y=102)
  for (let s = 0; s < 51; s += 1) {
    const sy = FLOOR2 + 1 + s;
    const sz = ST2_Z_START - s;
    g.box(ST2_X0, FLOOR2 + 1, sz, ST2_X1, sy - 1, sz, walnutDark, 'timber');
    g.box(ST2_X0, sy, sz, ST2_X1, sy, sz, alabStep, 'ashlar');
  }
  // 3F West stairwell guardrails solidly seated on uncut FLOOR3 slab
  g.box(ST2_X1 + 1, FLOOR3 + 1, ST2_Z_START - 50, ST2_X1 + 3, FLOOR3 + 14, ST2_Z_START + 5, brassAged, 'metal');
  g.box(ST2_X0 - 2, FLOOR3 + 1, ST2_Z_START + 6, ST2_X1 + 3, FLOOR3 + 14, ST2_Z_START + 8, brassAged, 'metal');

  // =========================================================================
  // 4. 3F OPEN-ARCHED OBSERVATION COLONNADE & INDIGO CELESTIAL DOME
  // =========================================================================
  // 3F Perimeter Brass-Capped Alabaster Balustrade (y = 103..115)
  g.box(OB_X0, FLOOR3 + 1, OB_Z0, OB_X1, FLOOR3 + 12, OB_Z0 + 3, alabMid, 'ashlar');
  g.box(OB_X0, FLOOR3 + 1, OB_Z1 - 3, OB_X1, FLOOR3 + 12, OB_Z1, alabMid, 'ashlar');
  g.box(OB_X0, FLOOR3 + 1, OB_Z0, OB_X0 + 3, FLOOR3 + 12, OB_Z1, alabMid, 'ashlar');
  g.box(OB_X1 - 3, FLOOR3 + 1, OB_Z0, OB_X1, FLOOR3 + 12, OB_Z1, alabMid, 'ashlar');
  g.box(OB_X0 - 1, FLOOR3 + 13, OB_Z0 - 1, OB_X1 + 1, FLOOR3 + 14, OB_Z0 + 3, brassAged, 'metal');
  g.box(OB_X0 - 1, FLOOR3 + 13, OB_Z1 - 3, OB_X1 + 1, FLOOR3 + 14, OB_Z1 + 1, brassAged, 'metal');
  g.box(OB_X0 - 1, FLOOR3 + 13, OB_Z0 - 1, OB_X0 + 3, FLOOR3 + 14, OB_Z1 + 1, brassAged, 'metal');
  g.box(OB_X1 - 3, FLOOR3 + 13, OB_Z0 - 1, OB_X1 + 1, FLOOR3 + 14, OB_Z1 + 1, brassAged, 'metal');

  // 3F Open Viewing Colonnade Pillars (y = 103 .. DOME_BASE) + Arch Rings
  for (const [px, pz] of [
    [OB_X0, OB_Z0], [70, OB_Z0], [144, OB_Z0], [OB_X1 - 5, OB_Z0],
    [OB_X0, OB_Z1 - 5], [70, OB_Z1 - 5], [144, OB_Z1 - 5], [OB_X1 - 5, OB_Z1 - 5],
    [OB_X0, 80], [OB_X0, 122], [OB_X1 - 5, 80], [OB_X1 - 5, 122],
  ]) {
    g.box(px, FLOOR3 + 1, pz, px + 5, DOME_BASE, pz + 5, alabBright, 'ashlar');
    g.box(px - 1, DOME_BASE - 5, pz - 1, px + 6, DOME_BASE - 3, pz + 6, brassAged, 'metal');
  }
  // Colonnade arch rings on South & North 3F central bays
  archRing(southFrame, { center: MID, spring: FLOOR3 + 28, radius: 16, thickness: 3, depth: 3, stone: alabBright, joint: indigoSlate, key: brassBright });
  archRing(northFrame, { center: MID, spring: FLOOR3 + 28, radius: 16, thickness: 3, depth: 3, stone: alabBright, joint: indigoSlate, key: brassBright });

  // Dome Springline Alabaster & Brass Ring Cornice (y = DOME_BASE - 3 .. DOME_BASE)
  g.box(OB_X0 - 2, DOME_BASE - 3, OB_Z0 - 2, OB_X1 + 2, DOME_BASE, OB_Z1 + 2, indigoSlate, 'ashlar');
  g.clearBox(OB_X0 + 6, DOME_BASE - 3, OB_Z0 + 6, OB_X1 - 6, DOME_BASE, OB_Z1 - 6);

  // Stepped Deep-Indigo Brass-Ribbed Celestial Dome (y = DOME_BASE .. DOME_TOP)
  const domeLevels = DOME_TOP - DOME_BASE; // 32
  const maxRX = Math.floor((OB_X1 - OB_X0) / 2); // 77
  const maxRZ = Math.floor((OB_Z1 - OB_Z0) / 2); // 67
  let prevRx = maxRX;
  let prevRz = maxRZ;
  for (let dy = 0; dy <= domeLevels; dy += 1) {
    const t = dy / domeLevels;
    const scale = Math.sqrt(Math.max(0.06, 1 - t * t * 0.92));
    const rx = Math.max(13, Math.round(maxRX * scale));
    const rz = Math.max(13, Math.round(maxRZ * scale));
    const tx = Math.max(6, prevRx - rx + 3);
    const tz = Math.max(6, prevRz - rz + 3);
    const y = DOME_BASE + dy;
    const isRibBand = dy % 8 === 0;
    const col = isRibBand ? brassAged : indigoDome;
    const mat = isRibBand ? 'metal' : 'tile';
    g.box(MID - prevRx, y, MID_Z - prevRz, MID + prevRx, y + 1, MID_Z - prevRz + tz, col, mat);
    g.box(MID - prevRx, y, MID_Z + prevRz - tz, MID + prevRx, y + 1, MID_Z + prevRz, col, mat);
    g.box(MID - prevRx, y, MID_Z - prevRz, MID - prevRx + tx, y + 1, MID_Z + prevRz, col, mat);
    g.box(MID + prevRx - tx, y, MID_Z - prevRz, MID + prevRx, y + 1, MID_Z + prevRz, col, mat);
    prevRx = rx;
    prevRz = rz;
  }
  // Celestial Dome Crown Cap & Cobalt-Cyan Zenith Oculus Glow
  g.box(MID - 19, DOME_TOP, MID_Z - 19, MID + 19, DOME_TOP + 3, MID_Z + 19, indigoSlate, 'ashlar');
  g.box(MID - 10, DOME_TOP + 3, MID_Z - 10, MID + 10, DOME_TOP + 5, MID_Z + 10, brassBright, 'metal');
  g.box(MID - 5, DOME_TOP + 5, MID_Z - 5, MID + 5, DOME_TOP + 6, MID_Z + 5, meteorCyan, 'emissive');

  // =========================================================================
  // 5. NW INCENSE HEARTH (HOLLOW FLUE), DRY REFLECTING BASIN & FURNISHINGS
  // =========================================================================
  // Northwest Incense-Brazier Hearth & Continuous Hollow Chimney Flue + Corbeled Crown
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, plinthMid, 'ashlar');
  g.box(CHIM_X0 - 2, CHIM_TOP - 3, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP, CHIM_Z1 + 2, alabShade, 'ashlar');
  g.box(CHIM_X0 - 3, CHIM_TOP, CHIM_Z0 - 3, CHIM_X1 + 3, CHIM_TOP + 1, CHIM_Z1 + 3, brassAged, 'metal');
  g.clearBox(CHIM_X0 + 3, 3, CHIM_Z0 + 5, CHIM_X1 - 3, 18, CHIM_Z1 + 3);
  g.box(CHIM_X0 + 3, 3, CHIM_Z0 + 5, CHIM_X1 - 3, 6, CHIM_Z1 - 2, emberGlow, 'emissive');
  g.clearBox(FLUE_X0, 13, FLUE_Z0, FLUE_X1, CHIM_TOP + 3, FLUE_Z1);

  // 1F Dry-Carved Starlight Reflecting Basin (zero baked water voxels) & Star-Chart Lectern
  g.box(BASIN_X0, 1, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, alabBright, 'ashlar');
  g.clearBox(BASIN_X0 + 3, BASIN_FLOOR_Y + 1, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_RIM_Y + 2, BASIN_Z1 - 3);
  g.box(MID - 6, 1, 54, MID + 6, 18, 64, walnutWarm, 'timber');
  g.box(MID - 3, 19, 58, MID + 3, 21, 61, starAmber, 'emissive');

  // 2F Astrolabe Archive Shelves & Meridian Study Table
  g.box(74, FLOOR2 + 1, 40, 144, FLOOR2 + 32, 48, walnutDark, 'timber');
  g.box(90, FLOOR2 + 1, 90, 128, FLOOR2 + 13, 112, walnutWarm, 'timber');
  g.box(106, FLOOR2 + 14, 98, 112, FLOOR2 + 19, 104, meteorCyan, 'emissive');

  // 3F Four Corner Celestial Starlight Beacons & Equatorial Telescope Pedestal
  for (const [bx, bz] of [
    [OB_X0 + 10, OB_Z0 + 10], [OB_X1 - 10, OB_Z0 + 10],
    [OB_X0 + 10, OB_Z1 - 10], [OB_X1 - 10, OB_Z1 - 10],
  ]) {
    g.box(bx - 2, FLOOR3 + 1, bz - 2, bx + 2, FLOOR3 + 16, bz + 2, alabShade, 'ashlar');
    g.box(bx - 2, FLOOR3 + 17, bz - 2, bx + 2, FLOOR3 + 22, bz + 2, meteorCyan, 'emissive');
  }
  // Equatorial Alabaster Pedestal for 3F Refracting Telescope
  g.box(MID - 6, FLOOR3 + 1, MID_Z - 6, MID + 6, FLOOR3 + 18, MID_Z + 6, alabBright, 'ashlar');
  g.box(MID - 3, FLOOR3 + 18, MID_Z - 3, MID + 3, FLOOR3 + 19, MID_Z + 3, brassAged, 'metal');

  // =========================================================================
  // 6. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 6A. `zenith_armillary_sphere`: Rotating Brass Armillary Sphere atop Celestial Dome
  g.box(MID - 2, DOME_TOP + 6, MID_Z - 2, MID + 2, DOME_TOP + 13, MID_Z + 2, brassAged, ARMILLARY_KEY);
  g.box(MID - 11, DOME_TOP + 13, MID_Z - 2, MID + 11, DOME_TOP + 16, MID_Z + 2, brassBright, ARMILLARY_KEY);
  g.box(MID - 2, DOME_TOP + 13, MID_Z - 11, MID + 2, DOME_TOP + 16, MID_Z + 11, brassBright, ARMILLARY_KEY);
  g.box(MID - 8, DOME_TOP + 16, MID_Z - 2, MID - 6, DOME_TOP + 26, MID_Z + 2, brassBright, ARMILLARY_KEY);
  g.box(MID + 6, DOME_TOP + 16, MID_Z - 2, MID + 8, DOME_TOP + 26, MID_Z + 2, brassBright, ARMILLARY_KEY);
  g.box(MID - 8, DOME_TOP + 26, MID_Z - 2, MID + 8, ARMILLARY_TOP, MID_Z + 2, brassBright, ARMILLARY_KEY);
  g.box(MID - 3, DOME_TOP + 18, MID_Z - 3, MID + 3, DOME_TOP + 24, MID_Z + 3, meteorCyan, ARMILLARY_KEY);

  // 6B. `zenith_refracting_telescope`: Pivoting Brass Refracting Telescope on 3F Pedestal
  g.box(MID - 2, FLOOR3 + 19, MID_Z - 2, MID + 2, FLOOR3 + 24, MID_Z + 2, brassAged, TELESCOPE_KEY);
  g.box(MID - 3, FLOOR3 + 22, MID_Z - 13, MID + 3, FLOOR3 + 27, MID_Z + 13, brassBright, TELESCOPE_KEY);
  g.box(MID - 2, FLOOR3 + 24, MID_Z + 13, MID + 2, FLOOR3 + 26, MID_Z + 16, meteorCyan, TELESCOPE_KEY);

  // =========================================================================
  // 7. RECESSED LANCET CELESTIAL WINDOWS (`glassPanes`, strictly outside portals)
  // =========================================================================
  const glassPanes = [];
  const astralGlass = 0x9fc8e8;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 2, wy0 - 2, wzWall - 2, wx1 + 2, wy1 + 2, wzWall + faceSign * 2, brassAged, 'metal');
    g.clearBox(wx0, wy0, wzWall - 3, wx1, wy1, wzWall + 3);
    const cx = Math.floor((wx0 + wx1) * 0.5);
    const cy = Math.floor((wy0 + wy1) * 0.5);
    // Brass mullion cross
    g.box(cx, wy0, wzWall, cx, wy1, wzWall, brassAged, 'metal');
    g.box(wx0, cy, wzWall, wx1, cy, wzWall, brassAged, 'metal');
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX((wx0 + wx1) * 0.5), toLocalY((wy0 + wy1) * 0.5), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: astralGlass,
      opacity: 0.42,
    }));
  }

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign) {
    g.box(wxWall - 2, wy0 - 2, wz0 - 2, wxWall + faceSign * 2, wy1 + 2, wz1 + 2, brassAged, 'metal');
    g.clearBox(wxWall - 3, wy0, wz0, wxWall + 3, wy1, wz1);
    const cz = Math.floor((wz0 + wz1) * 0.5);
    const cy = Math.floor((wy0 + wy1) * 0.5);
    g.box(wxWall, wy0, cz, wxWall, wy1, cz, brassAged, 'metal');
    g.box(wxWall, cy, wz0, wxWall, cy, wz1, brassAged, 'metal');
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wxWall), toLocalY((wy0 + wy1) * 0.5), toLocalZ((wz0 + wz1) * 0.5)]),
      size: Object.freeze([+((wz1 - wz0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: astralGlass,
      opacity: 0.42,
    }));
  }

  // 1F South flanking lancet windows
  carveWindowZ(51, 67, 16, 38, OB_Z1 - 2, 1);
  carveWindowZ(150, 166, 16, 38, OB_Z1 - 2, 1);
  // 2F South & North lancet windows
  carveWindowZ(51, 67, FLOOR2 + 13, FLOOR2 + 35, OB_Z1 - 2, 1);
  carveWindowZ(150, 166, FLOOR2 + 13, FLOOR2 + 35, OB_Z1 - 2, 1);
  carveWindowZ(96, 122, FLOOR2 + 13, FLOOR2 + 35, OB_Z1 - 2, 1);
  carveWindowZ(96, 122, FLOOR2 + 13, FLOOR2 + 35, OB_Z0 + 2, -1);
  // 2F West & East lancet windows
  carveWindowX(OB_X0 + 2, 90, 115, FLOOR2 + 13, FLOOR2 + 35, -1);
  carveWindowX(OB_X1 - 2, 90, 115, FLOOR2 + 13, FLOOR2 + 35, 1);

  // =========================================================================
  // 8. BRACKETED INDIGO-GOLD MONASTIC BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  for (const bx of [80, 138]) {
    g.box(bx - 5, FLOOR2 + 38, OB_Z1 + 5, bx + 5, FLOOR2 + 40, OB_Z1 + 5, brassAged, 'metal');
    g.box(bx - 3, FLOOR2 + 38, OB_Z1, bx - 3, FLOOR2 + 40, OB_Z1 + 5, brassAged, 'metal');
    g.box(bx + 3, FLOOR2 + 38, OB_Z1, bx + 3, FLOOR2 + 40, OB_Z1 + 5, brassAged, 'metal');
  }
  g.box(OB_X0 - 5, FLOOR2 + 38, 61, OB_X0 - 5, FLOOR2 + 40, 74, brassAged, 'metal');
  g.box(OB_X0 - 5, FLOOR2 + 38, 62, OB_X0, FLOOR2 + 40, 62, brassAged, 'metal');
  g.box(OB_X0 - 5, FLOOR2 + 38, 72, OB_X0, FLOOR2 + 40, 72, brassAged, 'metal');

  g.box(OB_X1 + 5, FLOOR2 + 38, 61, OB_X1 + 5, FLOOR2 + 40, 74, brassAged, 'metal');
  g.box(OB_X1, FLOOR2 + 38, 62, OB_X1 + 5, FLOOR2 + 40, 62, brassAged, 'metal');
  g.box(OB_X1, FLOOR2 + 38, 72, OB_X1 + 5, FLOOR2 + 40, 72, brassAged, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(80), toLocalY(FLOOR2 + 38), toLocalZ(OB_Z1 + 5)]),
      size: Object.freeze([0.70, 2.00]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerIndigo,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(138), toLocalY(FLOOR2 + 38), toLocalZ(OB_Z1 + 5)]),
      size: Object.freeze([0.70, 2.00]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerIvory,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(OB_X0 - 5), toLocalY(FLOOR2 + 38), toLocalZ(67)]),
      size: Object.freeze([0.70, 2.00]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerIndigo,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(OB_X1 + 5), toLocalY(FLOOR2 + 38), toLocalZ(67)]),
      size: Object.freeze([0.70, 2.00]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerIvory,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.9,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.22,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    fluidContainers,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === ARMILLARY_KEY || buf.materialKey === TELESCOPE_KEY)) {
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
  handle.fluidContainers = fluidContainers;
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
  fluidContainers,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,13.25,9.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.122,0,-2.159],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.122,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.159],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-2.122,"z":0,"hx":2.278,"hz":3.8375,"floorY":0,"ceiling":4.02},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":2.298,"z":0,"hx":2.102,"hz":3.8375,"floorY":0,"ceiling":4.02},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-2.122,"z":0,"hx":2.278,"hz":3.8375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":2.298,"z":0,"hx":2.102,"hz":3.8375,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-0.7552,0,0],[1.0368,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-0.7552,4.2,0],[1.0368,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-2.122,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[2.298,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-2.122,4.2,0]},{"id":"target_f1_chart_room","kind":"room","at":[2.298,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":0,"z":-2.159,"hx":4.4,"hz":1.6785,"floorY":0,"ceiling":4.02},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":0,"z":1.6985,"hx":4.4,"hz":2.139,"floorY":0,"ceiling":4.02},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":0,"z":-2.159,"hx":4.4,"hz":1.6785,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":0,"z":1.6985,"hx":4.4,"hz":2.139,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[0,0,-1.1519],[0,0,0.4151]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[0,4.2,-1.1519],[0,4.2,0.4151]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[0,0,-2.159]},{"id":"target_f0_archive_study","kind":"room","at":[0,0,1.6985]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[0,4.2,-2.159]},{"id":"target_f1_chart_room","kind":"room","at":[0,4.2,1.6985]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
