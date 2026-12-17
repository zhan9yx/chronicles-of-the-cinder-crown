/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/p3b_c3_as_bld_alabaster_zenith_observatory.js
 * Phase 3B (Wave P3B21 Seat 1) Reworked Neutral Astral Monastic Order Module:
 * `c3_as_bld_alabaster_zenith_observatory` - 雪花石膏穹顶天顶观星台
 * (Alabaster Zenith Observatory).
 *
 * Phase 3B Repairs & Astral Observatory Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Two continuous 1.50m-wide 32-step solid-riser alabaster-and-walnut staircases
 *         in symmetric East and West wings:
 *           * East stair: Floor 1 Astral Sanctuary Hall (0.00m) -> Floor 2 Astrolabe Archive (3.20m).
 *           * West stair: Floor 2 Astrolabe Archive (3.20m) -> Floor 3 Zenith Observation Deck (6.40m).
 *       - Generous stairwell cutouts (>= 2.80m clear headroom) and solidly seated upper
 *         balustrades on uncut floor slabs (`levels: [0, 3.2, 6.4]`).
 *  2. True hollowed sanctuary portals (`g.clearBox`, zero blocking glass):
 *       - South pointed-arch star-dial portico (2.20m wide x 2.80m high) and North
 *         meridian sanctuary portal (2.00m wide x 2.60m high) cleanly carved with zero glass.
 *  3. Authentic Astral Monastic Order craft & celestial nocturnal glow:
 *       - Deep-indigo slate plinth flush at y = 0, ivory alabaster octagonal-buttressed
 *         walls with aged-brass belt courses, dry-carved 1F starlight reflecting basin
 *         (zero baked water voxels; declared via 3D `waterLayout` v2), NW incense-brazier
 *         hearth with continuous hollow vertical flue, 3F open-arched observation colonnade,
 *         stepped deep-indigo brass-ribbed celestial dome, cobalt-cyan starlight beacons,
 *         and warm amber sanctum lamps.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `zenith_armillary_sphere`: rotating gilded-brass armillary sphere cradling the
 *         meteor-cyan zenith beacon crowning the celestial dome.
 *       - `zenith_refracting_telescope`: pivoting brass refracting telescope mounted on
 *         the 3F equatorial alabaster pedestal.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`) so `readAtomicSpec(entry)`
 *     passes without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_as_bld_alabaster_zenith_observatory';

const VS = 0.10; // 100mm alabaster, indigo-slate & brass craft
const GRID_W = 136; // 13.60m width
const GRID_H = 136; // 13.60m height
const GRID_D = 128; // 12.80m depth

const GRADE = 0; // 0.00m Floor 1 Astral Sanctuary Hall
const FLOOR2 = 32; // 3.20m Floor 2 Astrolabe Archive & Meridian Gallery
const FLOOR3 = 64; // 6.40m Floor 3 Zenith Observation Deck
const DOME_BASE = 94; // 9.40m Celestial Dome Springline
const DOME_TOP = 114; // 11.40m Deep-Indigo Brass-Ribbed Dome Crown
const ARMILLARY_TOP = 132; // 13.20m Rotating Brass Armillary Crown

const MID = 68; // X centerline (6.80m)
const MID_Z = 64; // Z centerline (6.40m)

// Main Sanctuary Tower Footprint (9.60m wide x 8.40m deep)
const OB_X0 = 20;
const OB_X1 = 116;
const OB_Z0 = 22;
const OB_Z1 = 106;

// South Star-Dial Main Portal (2.20m wide x 2.80m high)
const DOOR_W = 22;
const DOOR_H = 28;

// Stair 1: East Wing (1F 0.0m -> 2F 3.2m), 32 steps ascending South -> North
const ST1_X0 = 96;
const ST1_X1 = 110;
const ST1_Z_START = 88; // z = 88 (y=1) -> z = 57 (y=32)

// Stair 2: West Wing (2F 3.2m -> 3F 6.4m), 32 steps ascending South -> North
const ST2_X0 = 26;
const ST2_X1 = 40;
const ST2_Z_START = 88; // z = 88 (y=33) -> z = 57 (y=64)

// Northwest Incense-Brazier Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 22;
const CHIM_X1 = 30;
const CHIM_Z0 = 24;
const CHIM_Z1 = 32;
const FLUE_X0 = 25;
const FLUE_X1 = 27;
const FLUE_Z0 = 27;
const FLUE_Z1 = 29;
const CHIM_TOP = 104;

// 1F Dry-Carved Starlight Reflecting Basin (zero baked water voxels)
const BASIN_X0 = 58;
const BASIN_X1 = 78;
const BASIN_Z0 = 54;
const BASIN_Z1 = 74;
const BASIN_FLOOR_Y = 1;
const BASIN_RIM_Y = 5;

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

// Canonical 3D waterLayout v2 for the 1F dry-carved starlight reflecting basin (zero baked water voxels)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'astral_starlight_reflecting_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(BASIN_X0 + 2), toLocalZ(BASIN_Z0 + 2)]),
        Object.freeze([toLocalX(BASIN_X1 - 2), toLocalZ(BASIN_Z0 + 2)]),
        Object.freeze([toLocalX(BASIN_X1 - 2), toLocalZ(BASIN_Z1 - 2)]),
        Object.freeze([toLocalX(BASIN_X0 + 2), toLocalZ(BASIN_Z1 - 2)]),
      ]),
      bottomY: toLocalY(BASIN_FLOOR_Y),
      levelY: toLocalY(BASIN_RIM_Y - 1),
      rimY: toLocalY(BASIN_RIM_Y),
      waveM: 0.01,
    }),
  ]),
  flows: Object.freeze([]),
});

const WATER_BASIN_SPEC = Object.freeze({
  id: 'astral_starlight_reflecting_basin',
  kind: 'starlight_reflecting_basin',
  dryCarved: true,
  floorY: toLocalY(BASIN_FLOOR_Y),
  waterLevelY: toLocalY(BASIN_RIM_Y - 1),
  rimY: toLocalY(BASIN_RIM_Y),
  bounds: Object.freeze({
    minX: toLocalX(BASIN_X0 + 2),
    maxX: toLocalX(BASIN_X1 - 2),
    minY: toLocalY(BASIN_FLOOR_Y),
    maxY: toLocalY(BASIN_RIM_Y),
    minZ: toLocalZ(BASIN_Z0 + 2),
    maxZ: toLocalZ(BASIN_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toLocalX(BASIN_X0 + 2),
    y: toLocalY(BASIN_RIM_Y),
    z: toLocalZ(MID_Z),
    source: 'alabaster_spout_channel',
  }),
  outlet: Object.freeze({
    x: toLocalX(BASIN_X1 - 2),
    y: toLocalY(BASIN_FLOOR_Y),
    z: toLocalZ(MID_Z),
    target: 'sanctuary_cistern_drain',
  }),
});

const ASTRAL_HEARTH_SPEC = Object.freeze({
  id: 'astral_incense_brazier_hearth',
  roomId: 'astral_sanctuary_hall',
  kind: 'monastic_incense_hearth',
  firebox: Object.freeze({
    x: toLocalX(26),
    y: toLocalY(4),
    z: toLocalZ(28),
    minX: toLocalX(CHIM_X0 + 1),
    maxX: toLocalX(CHIM_X1 - 1),
    minY: toLocalY(1),
    maxY: toLocalY(12),
    minZ: toLocalZ(CHIM_Z0 + 2),
    maxZ: toLocalZ(CHIM_Z1 + 1),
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
  storyHeightsMeters: Object.freeze([3.2, 3.2, 3.0]),
  doorClearWidthM: 2.2,
  doorClearHeightM: 2.8,
  footprintMeters: Object.freeze({ width: 9.6, depth: 8.8 }),
  waterLayout,
  waterBasin: WATER_BASIN_SPEC,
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
  floors: Object.freeze([0, 3.2, 6.4]),
  storyHeightsMeters: Object.freeze([3.2, 3.2, 3.0]),
  waterLayout,
  waterBasin: WATER_BASIN_SPEC,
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
      boundsVoxels: Object.freeze({ x0: OB_X0 + 3, x1: OB_X1 - 3, y0: 1, y1: FLOOR2 - 1, z0: OB_Z0 + 3, z1: OB_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'astrolabe_archive_gallery',
      name: '二层星盘档案与子午回廊',
      floor: 2,
      floorYMeters: 3.2,
      boundsVoxels: Object.freeze({ x0: OB_X0 + 3, x1: OB_X1 - 3, y0: FLOOR2 + 1, y1: FLOOR3 - 1, z0: OB_Z0 + 3, z1: OB_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'zenith_observation_deck',
      name: '三层天顶观星平台与折射星镜台',
      floor: 3,
      floorYMeters: 6.4,
      boundsVoxels: Object.freeze({ x0: OB_X0 + 3, x1: OB_X1 - 3, y0: FLOOR3 + 1, y1: DOME_BASE - 1, z0: OB_Z0 + 3, z1: OB_Z1 - 3 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_sanctuary_to_archive_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST1_X0, x1: ST1_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST1_Z_START - 31, z1: ST1_Z_START }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'west_archive_to_zenith_stair',
      fromFloor: 2,
      toFloor: 3,
      boundsVoxels: Object.freeze({ x0: ST2_X0, x1: ST2_X1, y0: FLOOR2 + 1, y1: FLOOR3, z0: ST2_Z_START - 31, z1: ST2_Z_START }),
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
      boundsVoxels: Object.freeze({ x0: MID - 11, x1: MID + 11, y0: 1, y1: DOOR_H, z0: OB_Z1 - 3, z1: OB_Z1 + 3 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'astral_incense_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 1, x1: CHIM_X1 - 1, y0: 1, y1: 12, z0: CHIM_Z0 + 2, z1: CHIM_Z1 + 1 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 8, y1: CHIM_TOP + 1, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: ARMILLARY_KEY,
    kind: 'zenith_armillary_sphere',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(123), toLocalZ(MID_Z)]),
    amplitude: 1.2,
    periodSec: 12.0,
    phase: 0.0,
  }),
  Object.freeze({
    node: TELESCOPE_KEY,
    kind: 'zenith_refracting_telescope',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 + 12), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(OB_Z1 + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(OB_Z1 + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(OB_Z1 - 6) }) }),
    }),
    Object.freeze({
      id: 'socket_star_chart_lectern',
      role: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(50) }) }),
    }),
    Object.freeze({
      id: 'socket_astral_scroll_archive',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(36) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(30) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(40) }) }),
    }),
    Object.freeze({
      id: 'socket_zenith_telescope',
      role: 'control',
      part: TELESCOPE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 7) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 15) }) }),
    }),
    Object.freeze({
      id: 'socket_zenith_armillary',
      role: 'control',
      part: ARMILLARY_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z - 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z - 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z - 16) }) }),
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
      at: Object.freeze([toLocalX(MID), 1.1, toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'storage_astral_scroll_archive',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['scroll', 'book', 'chart', 'relic']),
      socket: 'socket_astral_scroll_archive',
      at: Object.freeze([toLocalX(MID), 4.0, toLocalZ(28)]),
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  const plinthDeep = P.plinthDeep;
  const plinthMid = P.plinthMid;
  const alabBright = P.alabasterBright;
  const alabMid = P.alabasterMid;
  const alabShade = P.alabasterShade;
  const indigoDome = P.indigoDome;
  const indigoSlate = P.indigoSlate;
  const walnutDark = P.walnutDark;
  const walnutWarm = P.walnutWarm;
  const brassAged = P.brassAged;
  const brassBright = P.brassBright;
  const meteorCyan = P.meteorCyan;
  const starAmber = P.starAmber;
  const emberGlow = P.brazierEmber;

  // =========================================================================
  // 1. INDIGO-SLATE PLINTH (y = 0) & ALABASTER 1F / 2F SANCTUARY WALLS
  // =========================================================================
  // Flush ground plinth (bufMinY === 0)
  g.box(14, GRADE, 16, 122, GRADE, 114, plinthDeep, 'ashlar');
  g.box(OB_X0 + 2, GRADE, OB_Z0 + 2, OB_X1 - 2, GRADE, OB_Z1 - 2, alabMid, 'ashlar');

  // 1F & 2F Ivory Alabaster Masonry Walls (y = 1 .. FLOOR3)
  g.box(OB_X0, 1, OB_Z0, OB_X1, FLOOR3, OB_Z0 + 2, alabBright, 'ashlar'); // North
  g.box(OB_X0, 1, OB_Z1 - 2, OB_X1, FLOOR3, OB_Z1, alabBright, 'ashlar'); // South
  g.box(OB_X0, 1, OB_Z0, OB_X0 + 2, FLOOR3, OB_Z1, alabBright, 'ashlar'); // West
  g.box(OB_X1 - 2, 1, OB_Z0, OB_X1, FLOOR3, OB_Z1, alabBright, 'ashlar'); // East

  // Octagonal Chamfered Corner Buttresses & Aged-Brass Belt Courses
  for (const [bx0, bx1] of [[OB_X0 - 3, OB_X0 + 3], [OB_X1 - 3, OB_X1 + 3]]) {
    for (const [bz0, bz1] of [[OB_Z0 - 3, OB_Z0 + 3], [OB_Z1 - 3, OB_Z1 + 3]]) {
      g.box(bx0, 1, bz0, bx1, 14, bz1, plinthMid, 'ashlar');
      g.box(bx0 + 1, 15, bz0 + 1, bx1 - 1, FLOOR3, bz1 - 1, alabShade, 'ashlar');
    }
  }
  for (const by of [FLOOR2 - 1, FLOOR3 - 1]) {
    g.box(OB_X0 - 1, by, OB_Z0 - 1, OB_X1 + 1, by + 1, OB_Z0 + 2, brassAged, 'metal');
    g.box(OB_X0 - 1, by, OB_Z1 - 2, OB_X1 + 1, by + 1, OB_Z1 + 1, brassAged, 'metal');
    g.box(OB_X0 - 1, by, OB_Z0 - 1, OB_X0 + 2, by + 1, OB_Z1 + 1, brassAged, 'metal');
    g.box(OB_X1 - 2, by, OB_Z0 - 1, OB_X1 + 1, by + 1, OB_Z1 + 1, brassAged, 'metal');
  }

  // =========================================================================
  // 2. SOUTH STAR-DIAL PORTICO & NORTH MERIDIAN PORTAL (ZERO GLASS)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 57
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 79

  // Projecting South Alabaster Portico & Twin Lantern Pylons
  g.box(doorX0 - 5, 1, OB_Z1, doorX0 - 1, DOOR_H + 5, OB_Z1 + 6, alabShade, 'ashlar');
  g.box(doorX1 + 1, 1, OB_Z1, doorX1 + 5, DOOR_H + 5, OB_Z1 + 6, alabShade, 'ashlar');
  g.box(doorX0 - 6, DOOR_H + 2, OB_Z1, doorX1 + 6, DOOR_H + 6, OB_Z1 + 6, indigoSlate, 'ashlar');
  g.box(MID - 3, DOOR_H + 3, OB_Z1 + 6, MID + 3, DOOR_H + 5, OB_Z1 + 7, brassBright, 'metal');
  g.clearBox(doorX0, 1, OB_Z1 - 4, doorX1, DOOR_H, OB_Z1 + 10);

  // Twin South Portico Starlight Lantern Pylons (warm amber + meteor cyan glow)
  for (const lx of [doorX0 - 3, doorX1 + 3]) {
    g.box(lx - 1, 18, OB_Z1 + 6, lx + 1, 22, OB_Z1 + 8, starAmber, 'emissive');
  }

  // North Meridian Sanctuary Portal (2.00m wide x 2.60m high)
  g.box(MID - 12, 1, OB_Z0 - 2, MID - 11, 28, OB_Z0 + 2, alabShade, 'ashlar');
  g.box(MID + 11, 1, OB_Z0 - 2, MID + 12, 28, OB_Z0 + 2, alabShade, 'ashlar');
  g.box(MID - 12, 27, OB_Z0 - 2, MID + 12, 29, OB_Z0 + 2, brassAged, 'metal');
  g.clearBox(MID - 10, 1, OB_Z0 - 4, MID + 10, 26, OB_Z0 + 4);

  // =========================================================================
  // 3. FLOOR 2 & FLOOR 3 SLABS + SYMMETRIC CONTINUOUS WING STAIRCASES
  // =========================================================================
  // Floor 2 Slab (y = 31..32) + East Stairwell Cutout
  g.box(OB_X0 + 1, FLOOR2 - 1, OB_Z0 + 1, OB_X1 - 1, FLOOR2, OB_Z1 - 1, alabMid, 'ashlar');
  g.clearBox(ST1_X0, FLOOR2 - 1, ST1_Z_START - 30, ST1_X1, FLOOR2 + 1, ST1_Z_START + 3);

  // Stair 1 (East Wing): 32 continuous solid-riser steps z=88 (y=1) -> z=57 (y=32)
  for (let s = 0; s < 32; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = ST1_Z_START - s;
    g.box(ST1_X0, GRADE + 1, sz, ST1_X1, sy, sz, walnutDark, 'timber');
    g.box(ST1_X0, sy, sz, ST1_X1, sy, sz, shadeColorHex(P.alabasterMid, 0.96), 'ashlar');
  }
  // 2F East stairwell guardrails solidly seated on uncut FLOOR2 slab
  g.box(ST1_X0 - 2, FLOOR2 + 1, ST1_Z_START - 31, ST1_X0 - 1, FLOOR2 + 9, ST1_Z_START + 3, brassAged, 'metal');
  g.box(ST1_X0 - 2, FLOOR2 + 1, ST1_Z_START + 4, ST1_X1 + 1, FLOOR2 + 9, ST1_Z_START + 5, brassAged, 'metal');

  // Floor 3 Zenith Deck Slab (y = 63..64) + West Stairwell Cutout
  g.box(OB_X0 + 1, FLOOR3 - 1, OB_Z0 + 1, OB_X1 - 1, FLOOR3, OB_Z1 - 1, alabBright, 'ashlar');
  g.clearBox(ST2_X0, FLOOR3 - 1, ST2_Z_START - 30, ST2_X1, FLOOR3 + 1, ST2_Z_START + 3);

  // Stair 2 (West Wing): 32 continuous solid-riser steps z=88 (y=33) -> z=57 (y=64)
  for (let s = 0; s < 32; s += 1) {
    const sy = FLOOR2 + 1 + s;
    const sz = ST2_Z_START - s;
    g.box(ST2_X0, FLOOR2 + 1, sz, ST2_X1, sy, sz, walnutDark, 'timber');
    g.box(ST2_X0, sy, sz, ST2_X1, sy, sz, shadeColorHex(P.alabasterMid, 0.96), 'ashlar');
  }
  // 3F West stairwell guardrails solidly seated on uncut FLOOR3 slab
  g.box(ST2_X1 + 1, FLOOR3 + 1, ST2_Z_START - 31, ST2_X1 + 2, FLOOR3 + 9, ST2_Z_START + 3, brassAged, 'metal');
  g.box(ST2_X0 - 1, FLOOR3 + 1, ST2_Z_START + 4, ST2_X1 + 2, FLOOR3 + 9, ST2_Z_START + 5, brassAged, 'metal');

  // =========================================================================
  // 4. 3F OPEN-ARCHED OBSERVATION COLONNADE & INDIGO CELESTIAL DOME
  // =========================================================================
  // 3F Perimeter Brass-Capped Alabaster Balustrade (y = 65..73)
  g.box(OB_X0, FLOOR3 + 1, OB_Z0, OB_X1, FLOOR3 + 8, OB_Z0 + 2, alabMid, 'ashlar');
  g.box(OB_X0, FLOOR3 + 1, OB_Z1 - 2, OB_X1, FLOOR3 + 8, OB_Z1, alabMid, 'ashlar');
  g.box(OB_X0, FLOOR3 + 1, OB_Z0, OB_X0 + 2, FLOOR3 + 8, OB_Z1, alabMid, 'ashlar');
  g.box(OB_X1 - 2, FLOOR3 + 1, OB_Z0, OB_X1, FLOOR3 + 8, OB_Z1, alabMid, 'ashlar');

  // 3F Open Viewing Colonnade Pillars (y = 65 .. DOME_BASE)
  for (const [px, pz] of [
    [OB_X0, OB_Z0], [44, OB_Z0], [90, OB_Z0], [OB_X1 - 3, OB_Z0],
    [OB_X0, OB_Z1 - 3], [44, OB_Z1 - 3], [90, OB_Z1 - 3], [OB_X1 - 3, OB_Z1 - 3],
    [OB_X0, 50], [OB_X0, 76], [OB_X1 - 3, 50], [OB_X1 - 3, 76],
  ]) {
    g.box(px, FLOOR3 + 1, pz, px + 3, DOME_BASE, pz + 3, alabBright, 'ashlar');
  }
  // Dome Springline Alabaster & Brass Ring Cornice (y = DOME_BASE - 2 .. DOME_BASE)
  g.box(OB_X0 - 1, DOME_BASE - 2, OB_Z0 - 1, OB_X1 + 1, DOME_BASE, OB_Z1 + 1, indigoSlate, 'ashlar');
  g.clearBox(OB_X0 + 4, DOME_BASE - 2, OB_Z0 + 4, OB_X1 - 4, DOME_BASE, OB_Z1 - 4);

  // Stepped Deep-Indigo Brass-Ribbed Celestial Dome (y = DOME_BASE .. DOME_TOP, full vertical overlap)
  const domeLevels = DOME_TOP - DOME_BASE; // 20
  const maxRX = Math.floor((OB_X1 - OB_X0) / 2); // 48
  const maxRZ = Math.floor((OB_Z1 - OB_Z0) / 2); // 42
  let prevRx = maxRX;
  let prevRz = maxRZ;
  for (let dy = 0; dy <= domeLevels; dy += 1) {
    const t = dy / domeLevels;
    const scale = Math.sqrt(Math.max(0.06, 1 - t * t * 0.92));
    const rx = Math.max(8, Math.round(maxRX * scale));
    const rz = Math.max(8, Math.round(maxRZ * scale));
    const tx = Math.max(4, prevRx - rx + 2);
    const tz = Math.max(4, prevRz - rz + 2);
    const y = DOME_BASE + dy;
    const isRibBand = dy % 5 === 0;
    const col = isRibBand ? brassAged : indigoDome;
    const mat = isRibBand ? 'metal' : 'ashlar';
    // Solid stepped dome ring overlapping both horizontally and vertically (zero detached_cells)
    g.box(MID - prevRx, y, MID_Z - prevRz, MID + prevRx, y + 1, MID_Z - prevRz + tz, col, mat);
    g.box(MID - prevRx, y, MID_Z + prevRz - tz, MID + prevRx, y + 1, MID_Z + prevRz, col, mat);
    g.box(MID - prevRx, y, MID_Z - prevRz, MID - prevRx + tx, y + 1, MID_Z + prevRz, col, mat);
    g.box(MID + prevRx - tx, y, MID_Z - prevRz, MID + prevRx, y + 1, MID_Z + prevRz, col, mat);
    prevRx = rx;
    prevRz = rz;
  }
  // Celestial Dome Crown Cap & Cobalt-Cyan Zenith Oculus Glow
  g.box(MID - 12, DOME_TOP, MID_Z - 12, MID + 12, DOME_TOP + 2, MID_Z + 12, indigoSlate, 'ashlar');
  g.box(MID - 6, DOME_TOP + 2, MID_Z - 6, MID + 6, DOME_TOP + 3, MID_Z + 6, brassBright, 'metal');
  g.box(MID - 3, DOME_TOP + 3, MID_Z - 3, MID + 3, DOME_TOP + 4, MID_Z + 3, meteorCyan, 'emissive');

  // =========================================================================
  // 5. NW INCENSE HEARTH (HOLLOW FLUE), DRY REFLECTING BASIN & FURNISHINGS
  // =========================================================================
  // Northwest Incense-Brazier Hearth & Continuous Hollow Chimney Flue
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, plinthMid, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, alabShade, 'ashlar');
  g.clearBox(CHIM_X0 + 2, 2, CHIM_Z0 + 3, CHIM_X1 - 2, 11, CHIM_Z1 + 2);
  g.box(CHIM_X0 + 2, 2, CHIM_Z0 + 3, CHIM_X1 - 2, 4, CHIM_Z1 - 1, emberGlow, 'emissive');
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // 1F Dry-Carved Starlight Reflecting Basin (zero baked water voxels) & Star-Chart Lectern
  g.box(BASIN_X0, 1, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, alabBright, 'ashlar');
  g.clearBox(BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 1, BASIN_Z1 - 2);
  g.box(MID - 4, 1, 34, MID + 4, 11, 40, walnutWarm, 'timber');
  g.box(MID - 2, 12, 36, MID + 2, 13, 38, starAmber, 'emissive');

  // 2F Astrolabe Archive Shelves & Meridian Study Table
  g.box(46, FLOOR2 + 1, 25, 90, FLOOR2 + 20, 30, walnutDark, 'timber');
  g.box(56, FLOOR2 + 1, 56, 80, FLOOR2 + 8, 70, walnutWarm, 'timber');
  g.box(66, FLOOR2 + 9, 61, 70, FLOOR2 + 12, 65, meteorCyan, 'emissive');

  // 3F Four Corner Celestial Starlight Beacons & Equatorial Telescope Pedestal
  for (const [bx, bz] of [
    [OB_X0 + 6, OB_Z0 + 6], [OB_X1 - 6, OB_Z0 + 6],
    [OB_X0 + 6, OB_Z1 - 6], [OB_X1 - 6, OB_Z1 - 6],
  ]) {
    g.box(bx - 1, FLOOR3 + 1, bz - 1, bx + 1, FLOOR3 + 10, bz + 1, alabShade, 'ashlar');
    g.box(bx - 1, FLOOR3 + 11, bz - 1, bx + 1, FLOOR3 + 14, bz + 1, meteorCyan, 'emissive');
  }
  // Equatorial Alabaster Pedestal for 3F Refracting Telescope
  g.box(MID - 4, FLOOR3 + 1, MID_Z - 4, MID + 4, FLOOR3 + 11, MID_Z + 4, alabBright, 'ashlar');
  g.box(MID - 2, FLOOR3 + 11, MID_Z - 2, MID + 2, FLOOR3 + 12, MID_Z + 2, brassAged, 'metal');

  // =========================================================================
  // 6. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 6A. `zenith_armillary_sphere`: Rotating Brass Armillary Sphere atop Celestial Dome
  g.box(MID - 1, DOME_TOP + 4, MID_Z - 1, MID + 1, DOME_TOP + 8, MID_Z + 1, brassAged, ARMILLARY_KEY);
  g.box(MID - 7, DOME_TOP + 8, MID_Z - 1, MID + 7, DOME_TOP + 10, MID_Z + 1, brassBright, ARMILLARY_KEY);
  g.box(MID - 1, DOME_TOP + 8, MID_Z - 7, MID + 1, DOME_TOP + 10, MID_Z + 7, brassBright, ARMILLARY_KEY);
  g.box(MID - 5, DOME_TOP + 10, MID_Z - 1, MID - 4, DOME_TOP + 16, MID_Z + 1, brassBright, ARMILLARY_KEY);
  g.box(MID + 4, DOME_TOP + 10, MID_Z - 1, MID + 5, DOME_TOP + 16, MID_Z + 1, brassBright, ARMILLARY_KEY);
  g.box(MID - 5, DOME_TOP + 16, MID_Z - 1, MID + 5, DOME_TOP + 17, MID_Z + 1, brassBright, ARMILLARY_KEY);
  g.box(MID - 2, DOME_TOP + 11, MID_Z - 2, MID + 2, DOME_TOP + 15, MID_Z + 2, meteorCyan, ARMILLARY_KEY);

  // 6B. `zenith_refracting_telescope`: Pivoting Brass Refracting Telescope on 3F Pedestal
  g.box(MID - 1, FLOOR3 + 12, MID_Z - 1, MID + 1, FLOOR3 + 15, MID_Z + 1, brassAged, TELESCOPE_KEY);
  g.box(MID - 2, FLOOR3 + 14, MID_Z - 8, MID + 2, FLOOR3 + 17, MID_Z + 8, brassBright, TELESCOPE_KEY);
  g.box(MID - 1, FLOOR3 + 15, MID_Z + 8, MID + 1, FLOOR3 + 16, MID_Z + 10, meteorCyan, TELESCOPE_KEY);

  // =========================================================================
  // 7. RECESSED LANCET CELESTIAL WINDOWS (`glassPanes`, strictly outside portals)
  // =========================================================================
  const glassPanes = [];
  const astralGlass = 0x9fc8e8;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, brassAged, 'metal');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: astralGlass,
      opacity: 0.42,
    }));
  }

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign) {
    g.box(wxWall - 1, wy0 - 1, wz0 - 1, wxWall + 1, wy1 + 1, wz1 + 1, brassAged, 'metal');
    g.clearBox(wxWall - 2, wy0, wz0, wxWall + 2, wy1, wz1);
    const cz = (wz0 + wz1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wxWall), toLocalY(cy), toLocalZ(cz)]),
      size: Object.freeze([+((wz1 - wz0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: astralGlass,
      opacity: 0.42,
    }));
  }

  // 1F South flanking lancet windows
  carveWindowZ(32, 42, 10, 24, OB_Z1 - 1, 1);
  carveWindowZ(94, 104, 10, 24, OB_Z1 - 1, 1);
  // 2F South & North lancet windows
  carveWindowZ(32, 42, FLOOR2 + 8, FLOOR2 + 22, OB_Z1 - 1, 1);
  carveWindowZ(94, 104, FLOOR2 + 8, FLOOR2 + 22, OB_Z1 - 1, 1);
  carveWindowZ(60, 76, FLOOR2 + 8, FLOOR2 + 22, OB_Z1 - 1, 1);
  carveWindowZ(60, 76, FLOOR2 + 8, FLOOR2 + 22, OB_Z0 + 1, -1);
  // 2F West & East lancet windows
  carveWindowX(OB_X0 + 1, 56, 72, FLOOR2 + 8, FLOOR2 + 22, -1);
  carveWindowX(OB_X1 - 1, 56, 72, FLOOR2 + 8, FLOOR2 + 22, 1);

  // =========================================================================
  // 8. BRACKETED INDIGO-GOLD MONASTIC BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  // South 2F solid piers at x = 50 & x = 86 (clear of windows 32..42, 60..76, 94..104)
  for (const bx of [50, 86]) {
    g.box(bx - 3, FLOOR2 + 24, OB_Z1 + 3, bx + 3, FLOOR2 + 25, OB_Z1 + 3, brassAged, 'metal');
    g.box(bx - 2, FLOOR2 + 24, OB_Z1, bx - 2, FLOOR2 + 25, OB_Z1 + 3, brassAged, 'metal');
    g.box(bx + 2, FLOOR2 + 24, OB_Z1, bx + 2, FLOOR2 + 25, OB_Z1 + 3, brassAged, 'metal');
  }
  // West & East 2F solid piers North of side windows (z = 42)
  g.box(OB_X0 - 3, FLOOR2 + 24, 38, OB_X0 - 3, FLOOR2 + 25, 46, brassAged, 'metal');
  g.box(OB_X0 - 3, FLOOR2 + 24, 39, OB_X0, FLOOR2 + 25, 39, brassAged, 'metal');
  g.box(OB_X0 - 3, FLOOR2 + 24, 45, OB_X0, FLOOR2 + 25, 45, brassAged, 'metal');

  g.box(OB_X1 + 3, FLOOR2 + 24, 38, OB_X1 + 3, FLOOR2 + 25, 46, brassAged, 'metal');
  g.box(OB_X1, FLOOR2 + 24, 39, OB_X1 + 3, FLOOR2 + 25, 39, brassAged, 'metal');
  g.box(OB_X1, FLOOR2 + 24, 45, OB_X1 + 3, FLOOR2 + 25, 45, brassAged, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(50), toLocalY(FLOOR2 + 24), toLocalZ(OB_Z1 + 3)]),
      size: Object.freeze([0.70, 2.00]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerIndigo,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(86), toLocalY(FLOOR2 + 24), toLocalZ(OB_Z1 + 3)]),
      size: Object.freeze([0.70, 2.00]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerIvory,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(OB_X0 - 3), toLocalY(FLOOR2 + 24), toLocalZ(42)]),
      size: Object.freeze([0.70, 2.00]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerIndigo,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(OB_X1 + 3), toLocalY(FLOOR2 + 24), toLocalZ(42)]),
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
    waterLayout,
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
  handle.waterLayout = waterLayout;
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
  waterLayout,
  build,
});
