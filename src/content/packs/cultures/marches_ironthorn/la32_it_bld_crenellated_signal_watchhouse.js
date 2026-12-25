/**
 * @file src/content/packs/cultures/marches_ironthorn/la32_it_bld_crenellated_signal_watchhouse.js
 * Unified Single Gold Version (Batch L2-Arch #26) — Frostgate Capital / Marches of Ironthorn:
 * `c3_it_bld_crenellated_signal_watchhouse` (霜脊黑花岗岩烽火边防哨楼 / Frostspine Black-Granite Crenellated Signal Watchhouse).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero non-canonical material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `endgrain`, `tile`, `snow`, `silk`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`).
 * - Deep Frostgate winter military craft at `0.0625m` (`GRADE = 16`, slope-ready `ORIGIN_Y = -1.0m`):
 *   orthogonal dark basalt & Frostspine black-granite ashlar masonry with alternating obsidian
 *   corner quoins, riveted iron bastion straps with brass bolt heads, crisp snow-rimmed slate
 *   roof eaves/merlons/sills/dormer hood (`snow`), corbelled portcullis gatehouse porch with
 *   raised iron teeth & guard dispatch board, overhanging smoked-larch 2F arrow-gallery hoardings,
 *   towering NE crenellated signal beacon turret with blazing pine-resin iron brazier & hollow
 *   NW warming hearth chimney flue.
 * - Zero occluded glass (`0` occluded): flush iron mullions at `d = 0`, deep recessed openings
 *   cleared `>= 2` vox past inner wall / dormer rear wall, `glassPanes` at `d = -2.8`, warm
 *   guardroom glow strictly behind at `d = -5`.
 * - Zero floating/shifted/dropped cloth (`0` dropped, `0` shifted, `0` floating): pier-backed
 *   Ironthorn watch banners with iron crossbars stamped FIRST and brass collars LAST
 *   (`gy = rodY - banH * 0.5`), plus free-standing NE turret flagstaff pennant (`pin: 'left'`,
 *   `kind: 'bunting'`) with exact pole-edge offset and brass halyard rings.
 * - 100% dry closed-shell SE fire-quench cistern (`0` static water voxels, `fluidContainers` +
 *   `fluidSources`), 3 separable compact `VoxelCraftGrid` kinetic submeshes
 *   (`watchhouse_signal_lantern_arm`, `watchhouse_alarm_bell`, `watchhouse_ironthorn_vane`),
 *   reconciled `la32 + p3b` 7-socket/7-port union, `roomKit`, and frozen 10-field `frontageSpec`
 *   on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_it_bld_crenellated_signal_watchhouse';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft pitch
const GRADE = 16; // 1.00m slope-ready Frostspine basalt foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);
const GROUND_Y = 16;

const W = 192;
const H = 204;
const D = 160;

const DECK_Y = 22; // +0.375m fortified terrace deck
const F2_FLOOR_Y = 74; // +3.625m 2F officer watch gallery
const KEEP_EAVES_Y = 118; // +6.375m keep eaves plate

// Main 2-Story Garrison Watchhouse Keep (X: 20..136, Z: 24..136)
const KP_X0 = 20;
const KP_X1 = 136;
const KP_Z0 = 24;
const KP_Z1 = 136;
const KP_CX = 78;

// Northeast Crenellated Signal Beacon Turret (X: 128..174, Z: 18..76, crown deck Y = 166)
const TR_X0 = 128;
const TR_X1 = 174;
const TR_Z0 = 18;
const TR_Z1 = 76;
const TR_CX = 151;
const TR_CZ = 47;
const TR_DECK_Y = 166;

// Southeast Fortified Quench-Cistern & Supply Yard (X: 136..174, Z: 76..136)
const YD_X1 = 174;
const YD_Z1 = 136;
const YD_WALL_Y = 58;

// Dry-Carved Black-Granite Fire-Quench Cistern & Horse Trough (strictly zero baked water voxels)
const BASIN_X0 = 144;
const BASIN_X1 = 166;
const BASIN_Z0 = 92;
const BASIN_Z1 = 116;
const BASIN_FLOOR_Y = 23;
const BASIN_RIM_Y = 32;

// Northwest Garrison Warming Hearth & Continuous Hollow Vertical Stone Chimney
const CHIM_X0 = 34;
const CHIM_X1 = 50;
const CHIM_Z0 = 16;
const CHIM_Z1 = 32;
const CHIM_TOP_Y = 178;
const FLUE_X0 = 39;
const FLUE_X1 = 45;
const FLUE_Z0 = 21;
const FLUE_Z1 = 27;

// Turret Crown Pine-Resin Signal Beacon Brazier
const BEACON_X0 = 144;
const BEACON_X1 = 158;
const BEACON_Z0 = 40;
const BEACON_Z1 = 54;
const BEACON_BASE_Y = 167;
const BEACON_TOP_Y = 186;

// Canonical semantic material keys
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_SNOW = 'snow';
const MAT_SILK = 'silk';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

// Separable kinetic child node names (100% parity with p3b & index.js)
const LANTERN_NODE = 'watchhouse_signal_lantern_arm';
const BELL_NODE = 'watchhouse_alarm_bell';
const VANE_NODE = 'watchhouse_ironthorn_vane';

const r4 = (n) => Number(n.toFixed(4));

// Exact occupied footprint center for static metadata parity (occupied X: 12..180 -> cx = 96.5; Z: 12..148 -> cz = 80.5)
const STATIC_CX = 96.5;
const STATIC_CZ = 80.5;

function toWorldX(vx) {
  return r4((vx - STATIC_CX) * VS);
}
function toWorldY(vy) {
  return r4((vy - GRADE) * VS);
}
function toWorldZ(vz) {
  return r4((vz - STATIC_CZ) * VS);
}

const WATER_BASIN_SPEC = Object.freeze({
  id: 'ironthorn_watchhouse_quench_cistern',
  kind: 'fortified_fire_quench_cistern_and_trough',
  dryCarved: true,
  bakedWaterVoxels: 0,
  floorY: toWorldY(BASIN_FLOOR_Y),
  rimY: toWorldY(BASIN_RIM_Y),
  waterLevelY: toWorldY(BASIN_RIM_Y - 3),
  bounds: Object.freeze({
    minX: toWorldX(BASIN_X0 + 3),
    maxX: toWorldX(BASIN_X1 - 3),
    minY: toWorldY(BASIN_FLOOR_Y),
    maxY: toWorldY(BASIN_RIM_Y),
    minZ: toWorldZ(BASIN_Z0 + 3),
    maxZ: toWorldZ(BASIN_Z1 - 3),
  }),
  inlet: Object.freeze({
    x: toWorldX(155.5),
    y: toWorldY(36),
    z: toWorldZ(BASIN_Z0 + 2),
    source: 'roof_snowmelt_iron_downspout',
  }),
  outlet: Object.freeze({
    x: toWorldX(BASIN_X1 - 2),
    y: toWorldY(BASIN_FLOOR_Y + 1),
    z: toWorldZ(104.5),
    target: 'southeast_bastion_stone_drain',
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: WATER_BASIN_SPEC.id,
    kind: WATER_BASIN_SPEC.kind,
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 965,
    spillRimY: WATER_BASIN_SPEC.rimY,
    floorY: WATER_BASIN_SPEC.floorY,
    rimY: WATER_BASIN_SPEC.rimY,
    maxLevelY: WATER_BASIN_SPEC.waterLevelY,
    allowedKinds: Object.freeze(['water']),
    bounds: WATER_BASIN_SPEC.bounds,
    inlet: WATER_BASIN_SPEC.inlet,
    outlet: WATER_BASIN_SPEC.outlet,
    ports: Object.freeze([
      Object.freeze({
        id: 'ironthorn_watchhouse_quench_cistern_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toWorldX(155.5), y: WATER_BASIN_SPEC.rimY, z: toWorldZ(104.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5625,
      }),
      Object.freeze({
        id: 'ironthorn_watchhouse_snowmelt_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toWorldX(155.5), y: toWorldY(36), z: toWorldZ(BASIN_Z0 + 2) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'watchhouse_roof_snowmelt_spout',
    kind: 'water',
    containerId: WATER_BASIN_SPEC.id,
    localPos: Object.freeze({ x: toWorldX(155.5), y: toWorldY(36), z: toWorldZ(BASIN_Z0 + 2) }),
    direction: Object.freeze({ x: 0, y: -0.92, z: 0.39 }),
    flowRateLs: 0.45,
    radiusM: 0.0625,
  }),
]);

const GUARDROOM_HEARTH_SPEC = Object.freeze({
  id: 'watchhouse_guardroom_hearth',
  roomId: 'garrison_guardroom_1f',
  kind: 'granite_garrison_warming_hearth',
  positionMeters: Object.freeze([toWorldX(42), toWorldY(DECK_Y + 4), toWorldZ(28)]),
  flueExitMeters: Object.freeze([toWorldX(42), toWorldY(CHIM_TOP_Y + 1), toWorldZ(24)]),
  throughFlue: true,
  firebox: Object.freeze({
    x: toWorldX(42),
    y: toWorldY(DECK_Y + 4),
    z: toWorldZ(28),
    minX: toWorldX(36),
    maxX: toWorldX(48),
    minY: toWorldY(DECK_Y + 1),
    maxY: toWorldY(DECK_Y + 16),
    minZ: toWorldZ(21),
    maxZ: toWorldZ(34),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    bottomY: toWorldY(DECK_Y + 6),
    topY: toWorldY(CHIM_TOP_Y + 1),
  }),
  chimneyCapY: toWorldY(CHIM_TOP_Y),
});

const SIGNAL_BEACON_HEARTH_SPEC = Object.freeze({
  id: 'turret_crown_signal_beacon_brazier',
  roomId: 'beacon_turret_crown_deck',
  kind: 'forged_iron_pine_resin_signal_brazier',
  positionMeters: Object.freeze([toWorldX(TR_CX), toWorldY(BEACON_BASE_Y + 8), toWorldZ(TR_CZ)]),
  flueExitMeters: Object.freeze([toWorldX(TR_CX), toWorldY(H - 1), toWorldZ(TR_CZ)]),
  throughFlue: true,
  firebox: Object.freeze({
    x: toWorldX(TR_CX),
    y: toWorldY(BEACON_BASE_Y + 8),
    z: toWorldZ(TR_CZ),
    minX: toWorldX(BEACON_X0),
    maxX: toWorldX(BEACON_X1),
    minY: toWorldY(BEACON_BASE_Y + 4),
    maxY: toWorldY(BEACON_TOP_Y),
    minZ: toWorldZ(BEACON_Z0),
    maxZ: toWorldZ(BEACON_Z1),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    openSkyVent: true,
    minX: toWorldX(BEACON_X0 + 2),
    maxX: toWorldX(BEACON_X1 - 2),
    minZ: toWorldZ(BEACON_Z0 + 2),
    maxZ: toWorldZ(BEACON_Z1 - 2),
    bottomY: toWorldY(BEACON_BASE_Y + 8),
    topY: toWorldY(H - 1),
  }),
  chimneyCapY: toWorldY(BEACON_TOP_Y),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([GUARDROOM_HEARTH_SPEC, SIGNAL_BEACON_HEARTH_SPEC]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.5625,
  depthM: 8.5625,
  storeyHeightsM: Object.freeze([3.25, 2.75, 3.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'fortified_portcullis_gatehouse_front',
      planeCoordM: 4.2813,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.5625,
      flushFace: false,
      cornerType: 'riveted_obsidian_quoin_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'frostspine_chimney_and_turret_rear',
      planeCoordM: -4.2813,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.5625,
      flushFace: false,
      cornerType: 'stepped_basalt_bastion_corner',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_timber_arrow_gallery_flank',
      planeCoordM: -5.2813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.5625,
      flushFace: false,
      cornerType: 'stepped_basalt_bastion_corner',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_beacon_turret_and_quench_yard_flank',
      planeCoordM: 5.2813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.5625,
      flushFace: false,
      cornerType: 'crenellated_beacon_turret_corner',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_south_portcullis_portal',
      portId: 'watchhouse_south_gate_door',
      role: 'watchhouse_portcullis_main_entrance',
      at: Object.freeze([toWorldX(KP_CX), toWorldY(DECK_Y), toWorldZ(KP_Z1 + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
      thresholdY: toWorldY(DECK_Y),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_frostgate_basalt_watchhouse',
      minX: -5.2813,
      maxX: 5.2813,
      minZ: -4.2813,
      maxZ: 4.2813,
      baseY: ORIGIN_Y,
      topY: toWorldY(DECK_Y),
      profile: 'slope_ready_battered_black_granite_rampart',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'frostgate_basalt_rampart_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_frostgate_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'frostgate_black_granite_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_frostgate_obsidian_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.5, 9.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ironthorn_smoked_larch_hoarding',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironthorn_smoked_larch',
      semanticMaterial: MAT_TIMBER,
      yRangeM: Object.freeze([3.625, 6.375]),
      faces: Object.freeze(['left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_watchhouse_signal_lantern',
      kind: 'signal_lantern_crane',
      at: Object.freeze([toWorldX(KP_CX), toWorldY(112), toWorldZ(KP_Z1 + 9)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 5.25,
    }),
    Object.freeze({
      id: 'fix_watchhouse_alarm_bell',
      kind: 'turret_alarm_bell',
      at: Object.freeze([toWorldX(TR_X1 - 12), toWorldY(TR_DECK_Y + 24), toWorldZ(TR_Z1 - 7)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 9.875,
    }),
    Object.freeze({
      id: 'fix_watchhouse_ironthorn_vane',
      kind: 'weathervane',
      at: Object.freeze([toWorldX(TR_X1 - 12), toWorldY(TR_DECK_Y + 28), toWorldZ(TR_Z1 - 7)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 11.125,
    }),
    Object.freeze({
      id: 'fix_watchhouse_quench_cistern',
      kind: 'dry_quench_cistern',
      at: Object.freeze([toWorldX(155.5), WATER_BASIN_SPEC.rimY, toWorldZ(104.5)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 1.0,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '霜脊黑花岗岩烽火边防哨楼',
  nameZh: '霜脊黑花岗岩烽火边防哨楼',
  nameEn: 'Frostspine Black-Granite Crenellated Signal Watchhouse',
  buildingRole: 'frontier_signal_watchhouse',
  polityId: 'marches_ironthorn',
  lore: '修筑于霜脊山隘迎风崖口的积雪黑玄武岩双层棱堡式烽火哨楼，墙体采用抗冻裂黑花岗岩错缝叠砌并配铆接黑铁角箍，檐口与锯齿女墙覆以霜门新雪，东北角塔顶端设松脂铁烽火盆、警钟架与铁荆风标。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 3,
  storyHeightsMeters: Object.freeze([3.25, 2.75, 3.0]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.875,
  footprintMeters: Object.freeze({ width: 10.5625, depth: 8.5625 }),
  waterBasin: WATER_BASIN_SPEC,
  fluidContainers,
  fluidSources,
  facilities: FACILITIES,
  frontageSpec,
  palette: Object.freeze({
    blackGranite: 0x2a2f38,
    granitePrimary: 0x464e5b,
    graniteSecondary: 0x383f4a,
    obsidianQuoin: 0x222730,
    slateRoof: 0x3b4654,
    slateRoofDark: 0x2c3440,
    frostSnow: 0xe6eff6,
    snowShadow: 0xc8d8e6,
    smokedLarch: 0x62432d,
    deepLarch: 0x3a2618,
    forgedSteel: 0x64748b,
    brassRivet: 0xd09f42,
    slateWool: 0x2b384a,
    crimsonTrim: 0x8f2224,
    beaconEmber: 0xff621a,
    lanternGlow: 0xffb14a,
  }),
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const facadePlan = Object.freeze({
  a: KP_X0,
  b: YD_X1,
  c: TR_Z0,
  d: KP_Z1,
  mid: KP_CX,
  grade: GRADE,
  plate: KEEP_EAVES_Y,
  stories: 3,
  floors: 3,
  style: 'ironthorn_frostspine_granite_crenellated_watchhouse',
  primaryEntrance: 'south',
});

export const interiorMeta = Object.freeze({
  walkable: true,
  stories: 3,
  floors: Object.freeze([0.375, 3.625, 9.375]),
  storyHeightsMeters: Object.freeze([3.25, 2.75, 3.0]),
  doorBaseY: toWorldY(DECK_Y),
  doorClearanceMeters: Object.freeze({ width: 2.0, height: 2.875 }),
  plan: Object.freeze({
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toWorldX(KP_CX),
      floorY: toWorldY(DECK_Y),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(26),
      maxX: toWorldX(40),
      minZ: toWorldZ(38),
      maxZ: toWorldZ(86),
      riseMeters: 3.25,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'garrison_guardroom_1f',
      name: '一楼边防值班大厅与火塘',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(F2_FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(KP_X0 + 5),
        maxX: toWorldX(KP_X1 - 5),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(KP_Z0 + 5),
        maxZ: toWorldZ(KP_Z1 - 5),
      }),
      features: Object.freeze([
        'draft_baffle_larch_windbreak_screen',
        'granite_warming_hearth_with_hollow_flue',
        'heavy_oak_garrison_map_table',
        'smoked_larch_staircase_to_2f',
      ]),
    }),
    Object.freeze({
      id: 'officer_watch_gallery_2f',
      name: '二楼箭楼巡视廊与哨官室',
      floor: 2,
      floorY: toWorldY(F2_FLOOR_Y + 2),
      ceilingY: toWorldY(KEEP_EAVES_Y),
      bounds: Object.freeze({
        minX: toWorldX(KP_X0 + 5),
        maxX: toWorldX(KP_X1 - 5),
        minY: toWorldY(F2_FLOOR_Y + 2),
        maxY: toWorldY(KEEP_EAVES_Y),
        minZ: toWorldZ(KP_Z0 + 5),
        maxZ: toWorldZ(KP_Z1 - 5),
      }),
      features: Object.freeze([
        'cantilevered_arrow_gallery_hoarding',
        'mullioned_frostspine_watch_windows',
        'turret_passage_portal',
      ]),
    }),
    Object.freeze({
      id: 'beacon_turret_crown_deck',
      name: '东北烽火角塔顶层雉堞平台',
      floor: 3,
      floorY: toWorldY(TR_DECK_Y),
      ceilingY: toWorldY(H - 2),
      bounds: Object.freeze({
        minX: toWorldX(TR_X0 + 4),
        maxX: toWorldX(TR_X1 - 4),
        minY: toWorldY(TR_DECK_Y),
        maxY: toWorldY(H - 2),
        minZ: toWorldZ(TR_Z0 + 4),
        maxZ: toWorldZ(TR_Z1 - 4),
      }),
      features: Object.freeze([
        'ironthorn_sawtooth_crenellations',
        'giant_forged_iron_signal_beacon_brazier',
        'alarm_bell_timber_gantry',
      ]),
    }),
    Object.freeze({
      id: 'southeast_quench_supply_yard',
      name: '东南灭火蓄水与马饮石槽小院',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(YD_WALL_Y),
      bounds: Object.freeze({
        minX: toWorldX(KP_X1),
        maxX: toWorldX(YD_X1 - 4),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(YD_WALL_Y),
        minZ: toWorldZ(TR_Z1),
        maxZ: toWorldZ(YD_Z1 - 4),
      }),
      features: Object.freeze([
        'dry_carved_fire_quench_cistern_and_trough',
        'pine_resin_barrel_rack',
        'crenellated_curtain_wall',
      ]),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  fluidContainers,
  fluidSources,
  facilities: FACILITIES,
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoBasalt(hex, plane, courseH = 8, blockW = 16) {
  const basePaint = paint('ashlar', hex);
  const mortar = shiftHex(hex, -16);
  const lift = shiftHex(hex, 12);
  return (x, y, z) => {
    const qy = (y >> 1) << 1;
    if (plane === 'xz') {
      if (x % 8 === 0 || z % 8 === 0) return mortar;
      return basePaint(x, qy, z);
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    const blk = Math.floor(uShift / blockW);
    const c = basePaint(x, qy, z);
    if (y <= DECK_Y + 12) return shiftHex(c, -8);
    if (((blk * 5 + cy * 3) & 3) === 0) return shiftHex(c, 7);
    if (((blk * 7 + cy * 5) & 7) === 0) return lift;
    return c;
  };
}

function makePalette() {
  return {
    basaltXY: makeOrthoBasalt(0x48505e, 'xy', 8, 16),
    basaltZY: makeOrthoBasalt(0x48505e, 'zy', 8, 16),
    basaltXZ: makeOrthoBasalt(0x444b57, 'xz', 8, 16),
    plinthDark: paint('ashlar', 0x2c313a),
    plinthMid: paint('ashlar', 0x373e48),
    quoinDark: paint('ashlar', 0x2b313c),
    quoinTrim: paint('ashlar', 0x5c6676),
    slateLight: paint('tile', 0x424e5d),
    slateDark: paint('tile', 0x313a46),
    snowTop: paint('plaster', 0xe8f1f8),
    snowEdge: paint('plaster', 0xcad8e5),
    larchMain: paint('timber', 0x64452e),
    larchDark: paint('timber', 0x3c2719),
    larchLight: paint('timber', 0x7e5a3e),
    ironDark: paint('metal', 0x242932),
    ironSteel: paint('metal', 0x627082),
    brass: paint('metal', 0xd2a246),
    crimson: paint('silk', 0x912224),
    slateBanner: 0x2b394c,
    crimsonBanner: 0x8f2224,
    ember: 0xff661e,
    lantern: 0xffb94e,
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1);
      const ub = Math.max(u0, u1);
      const va = Math.min(v0, v1);
      const vb = Math.max(v0, v1);
      const da = Math.min(d0, d1);
      const db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function measureOccupied(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minVX) minVX = x;
    if (x > maxVX) maxVX = x;
    if (y < minVY) minVY = y;
    if (y > maxVY) maxVY = y;
    if (z < minVZ) minVZ = z;
    if (z > maxVZ) maxVZ = z;
  }
  return {
    minVX,
    minVY,
    minVZ,
    maxVX,
    maxVY,
    maxVZ,
    cx: (minVX + maxVX + 1) * 0.5,
    cz: (minVZ + maxVZ + 1) * 0.5,
  };
}

function shiftBuffers(buffers, dx, dy, dz) {
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
  }
  return buffers;
}

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = measureOccupied(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffers(
    bufs,
    (occ.cx - pivotVox[0]) * VS,
    (occ.minVY - pivotVox[1]) * VS,
    (occ.cz - pivotVox[2]) * VS
  );
  return {
    name: childName,
    type: 'Group',
    position: [...worldPos],
    buffers: bufs,
    children: [],
  };
}

function buildWatchhouseKineticSubmeshes(P, lanternPos, bellPos, vanePos, finishOpts) {
  // 1. Swinging South parapet iron signal lantern arm (`watchhouse_signal_lantern_arm`)
  const lg = grid(7, 13, 7, VS);
  lg.box(3, 8, 3, 3, 12, 3, P.ironSteel, MAT_FORGED);
  lg.box(1, 6, 1, 5, 7, 5, P.ironDark, MAT_IRON);
  lg.box(2, 7, 2, 4, 8, 4, P.brass, MAT_BRASS);
  lg.box(2, 2, 2, 4, 5, 4, P.lantern, MAT_LAMP);
  for (const sx of [1, 5]) {
    for (const sz of [1, 5]) {
      lg.box(sx, 2, sz, sx, 5, sz, P.ironDark, MAT_IRON);
    }
  }
  lg.box(1, 1, 1, 5, 1, 5, P.ironDark, MAT_IRON);
  lg.box(3, 0, 3, 3, 0, 3, P.brass, MAT_BRASS);
  const lanternChild = buildCompactKineticChild(LANTERN_NODE, lg, [3.5, 12.5, 3.5], lanternPos, finishOpts);

  // 2. Swinging bronze alarm bell beneath NE turret timber gantry (`watchhouse_alarm_bell`)
  const bg = grid(9, 11, 9, VS);
  bg.box(4, 7, 4, 4, 10, 4, P.ironDark, MAT_IRON);
  bg.box(3, 6, 3, 5, 7, 5, P.brass, MAT_BRASS);
  bg.box(2, 3, 2, 6, 6, 6, P.brass, MAT_BRASS);
  bg.box(1, 1, 1, 7, 2, 7, P.brass, MAT_BRASS);
  bg.clearBox(3, 1, 3, 5, 4, 5);
  bg.box(4, 0, 4, 4, 3, 4, P.ironSteel, MAT_FORGED);
  const bellChild = buildCompactKineticChild(BELL_NODE, bg, [4.5, 10.5, 4.5], bellPos, finishOpts);

  // 3. Spinning Ironthorn crimson-and-brass wind-vane atop bell gantry (`watchhouse_ironthorn_vane`)
  const vg = grid(15, 13, 15, VS);
  vg.box(7, 0, 7, 7, 11, 7, P.ironSteel, MAT_FORGED);
  vg.box(1, 7, 7, 13, 8, 7, P.ironDark, MAT_IRON);
  vg.box(11, 5, 7, 14, 10, 7, P.crimson, MAT_SILK);
  vg.box(0, 6, 7, 3, 9, 7, P.brass, MAT_BRASS);
  vg.box(7, 7, 4, 7, 8, 10, P.ironSteel, MAT_FORGED);
  vg.box(6, 11, 6, 8, 12, 8, P.brass, MAT_BRASS);
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [7.5, 0, 7.5], vanePos, finishOpts);

  return [lanternChild, bellChild, vaneChild];
}

function addQuoinColumn(g, cx, cz, y0, y1, dx, dz, col) {
  for (let y = y0; y <= y1; y += 6) {
    const longX = Math.floor((y - y0) / 6) % 2 === 0;
    const wx = longX ? 5 : 3;
    const wz = longX ? 3 : 5;
    const x0 = dx < 0 ? cx - 1 : cx - wx + 1;
    const x1 = dx < 0 ? cx + wx - 1 : cx + 1;
    const z0 = dz < 0 ? cz - 1 : cz - wz + 1;
    const z1 = dz < 0 ? cz + wz - 1 : cz + 1;
    g.box(x0, y, z0, x1, Math.min(y + 4, y1), z1, col, MAT_ASHLAR);
  }
}

function addWatchWindow(g, face, plane, uCenter, yBot, w, h, P, glassSpecs, opts = {}) {
  const { snowSill = true, interiorGlow = true } = opts;
  const half = Math.floor(w / 2);
  const u0 = uCenter - half;
  const u1 = uCenter + half;
  const yTop = yBot + h;
  const wallDepth = 7;

  if (face === 'front' || face === 'rear') {
    const outDir = face === 'front' ? 1 : -1;
    const zIn = outDir > 0 ? plane - wallDepth : plane - 2;
    const zOut = outDir > 0 ? plane + 2 : plane + wallDepth;
    g.clearBox(u0, yBot, zIn, u1, yTop, zOut);

    const s0 = outDir > 0 ? plane - 1 : plane - 2;
    const s1 = outDir > 0 ? plane + 2 : plane + 1;
    g.box(u0 - 2, yBot - 2, s0, u1 + 2, yBot - 1, s1, P.quoinTrim, MAT_ASHLAR);
    g.box(u0 - 2, yTop + 1, s0, u1 + 2, yTop + 2, s1, P.quoinTrim, MAT_ASHLAR);
    g.box(uCenter - 1, yTop + 1, outDir > 0 ? plane + 1 : plane - 2, uCenter + 1, yTop + 3, outDir > 0 ? plane + 2 : plane - 1, P.ironSteel, MAT_FORGED);
    g.box(u0 - 2, yBot, outDir > 0 ? plane : plane - 1, u0 - 1, yTop, outDir > 0 ? plane + 1 : plane, P.quoinDark, MAT_ASHLAR);
    g.box(u1 + 1, yBot, outDir > 0 ? plane : plane - 1, u1 + 2, yTop, outDir > 0 ? plane + 1 : plane, P.quoinDark, MAT_ASHLAR);
    if (snowSill) {
      g.box(u0 - 1, yBot, outDir > 0 ? plane + 1 : plane - 2, u1 + 1, yBot, outDir > 0 ? plane + 2 : plane - 1, P.snowTop, MAT_SNOW);
    }

    // Flush forged-iron mullions strictly at outer wall face (d = 0)
    g.box(uCenter, yBot, plane, uCenter, yTop, plane, P.ironDark, MAT_IRON);
    g.box(u0, yBot + Math.floor(h / 2), plane, u1, yBot + Math.floor(h / 2), plane, P.ironDark, MAT_IRON);
    if (interiorGlow) {
      g.box(uCenter - 2, yBot + 2, plane - outDir * 5, uCenter + 2, yBot + 5, plane - outDir * 5, P.lantern, MAT_LAMP);
    }

    glassSpecs.push({
      gx: uCenter + 0.5,
      gy: yBot + (h + 1) * 0.5,
      gz: plane - outDir * 2.8 + 0.5,
      rot: outDir > 0 ? [0, 0, 0] : [0, Math.PI, 0],
      size: [r4((u1 - u0) * VS), r4(h * VS)],
      tint: 0xdca963,
    });
  } else {
    const outDir = face === 'right' ? 1 : -1;
    const xIn = outDir > 0 ? plane - wallDepth : plane - 2;
    const xOut = outDir > 0 ? plane + 2 : plane + wallDepth;
    g.clearBox(xIn, yBot, u0, xOut, yTop, u1);

    const s0 = outDir > 0 ? plane - 1 : plane - 2;
    const s1 = outDir > 0 ? plane + 2 : plane + 1;
    g.box(s0, yBot - 2, u0 - 2, s1, yBot - 1, u1 + 2, P.quoinTrim, MAT_ASHLAR);
    g.box(s0, yTop + 1, u0 - 2, s1, yTop + 2, u1 + 2, P.quoinTrim, MAT_ASHLAR);
    g.box(outDir > 0 ? plane + 1 : plane - 2, yTop + 1, uCenter - 1, outDir > 0 ? plane + 2 : plane - 1, yTop + 3, uCenter + 1, P.ironSteel, MAT_FORGED);
    g.box(outDir > 0 ? plane : plane - 1, yBot, u0 - 2, outDir > 0 ? plane + 1 : plane, yTop, u0 - 1, P.quoinDark, MAT_ASHLAR);
    g.box(outDir > 0 ? plane : plane - 1, yBot, u1 + 1, outDir > 0 ? plane + 1 : plane, yTop, u1 + 2, P.quoinDark, MAT_ASHLAR);
    if (snowSill) {
      g.box(outDir > 0 ? plane + 1 : plane - 2, yBot, u0 - 1, outDir > 0 ? plane + 2 : plane - 1, yBot, u1 + 1, P.snowTop, MAT_SNOW);
    }

    // Flush forged-iron mullions strictly at outer wall face (d = 0)
    g.box(plane, yBot, uCenter, plane, yTop, uCenter, P.ironDark, MAT_IRON);
    g.box(plane, yBot + Math.floor(h / 2), u0, plane, yBot + Math.floor(h / 2), u1, P.ironDark, MAT_IRON);
    if (interiorGlow) {
      g.box(plane - outDir * 5, yBot + 2, uCenter - 2, plane - outDir * 5, yBot + 5, uCenter + 2, P.lantern, MAT_LAMP);
    }

    glassSpecs.push({
      gx: plane - outDir * 2.8 + 0.5,
      gy: yBot + (h + 1) * 0.5,
      gz: uCenter + 0.5,
      rot: [0, outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [r4((u1 - u0) * VS), r4(h * VS)],
      tint: 0xdca963,
    });
  }
}

function addPierBannerZ(g, cx, wallZ, outDir, rodY, banW, banH, tint, P, clothSpecs, phase) {
  const halfW = Math.round((banW / VS) * 0.5);
  const rodZ = wallZ + outDir * 4;
  const zMin = Math.min(wallZ, rodZ);
  const zMax = Math.max(wallZ, rodZ);
  // Stamp iron bracket arms + crossbar FIRST
  g.box(cx - halfW - 1, rodY, rodZ, cx + halfW + 1, rodY + 1, rodZ, P.ironDark, MAT_IRON);
  g.box(cx - halfW + 1, rodY, zMin, cx - halfW + 2, rodY + 1, zMax, P.ironSteel, MAT_FORGED);
  g.box(cx + halfW - 2, rodY, zMin, cx + halfW - 1, rodY + 1, zMax, P.ironSteel, MAT_FORGED);
  // Stamp brass suspension collars LAST at exact pin coords (t = -0.4, 0, +0.4)
  for (const t of [-0.4, 0, 0.4]) {
    const px = Math.round(cx + t * (banW / VS));
    g.box(px, rodY - 1, rodZ, px, rodY + 1, rodZ, P.brass, MAT_BRASS);
  }
  clothSpecs.push({
    gx: cx + 0.5,
    gy: rodY - (banH / VS) * 0.5 + 0.5,
    gz: rodZ + 0.5,
    rot: outDir > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [banW, banH],
    tint,
    pin: 'top',
    amplitude: 0.08,
    phase,
  });
}

function addPierBannerX(g, cz, wallX, outDir, rodY, banW, banH, tint, P, clothSpecs, phase) {
  const halfW = Math.round((banW / VS) * 0.5);
  const rodX = wallX + outDir * 4;
  const xMin = Math.min(wallX, rodX);
  const xMax = Math.max(wallX, rodX);
  g.box(rodX, rodY, cz - halfW - 1, rodX, rodY + 1, cz + halfW + 1, P.ironDark, MAT_IRON);
  g.box(xMin, rodY, cz - halfW + 1, xMax, rodY + 1, cz - halfW + 2, P.ironSteel, MAT_FORGED);
  g.box(xMin, rodY, cz + halfW - 2, xMax, rodY + 1, cz + halfW - 1, P.ironSteel, MAT_FORGED);
  for (const t of [-0.4, 0, 0.4]) {
    const pz = Math.round(cz + t * (banW / VS));
    g.box(rodX, rodY - 1, pz, rodX, rodY + 1, pz, P.brass, MAT_BRASS);
  }
  clothSpecs.push({
    gx: rodX + 0.5,
    gy: rodY - (banH / VS) * 0.5 + 0.5,
    gz: cz + 0.5,
    rot: [0, outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
    size: [banW, banH],
    tint,
    pin: 'top',
    amplitude: 0.085,
    phase,
  });
}

function _buildBase(resolvedId = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const P = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. DEEP SLOPE-READY FROSTSPINE BASALT PLINTH (y = 0..22 -> minY = -1.0m)
  // =========================================================================
  g.box(12, 0, 12, 180, GROUND_Y, 148, P.plinthDark, MAT_STONE);
  g.box(16, GROUND_Y, 16, 176, DECK_Y - 2, 144, P.plinthMid, MAT_STONE);
  g.box(17, DECK_Y - 1, 17, 175, DECK_Y, 143, P.basaltXZ, MAT_ASHLAR);
  // Crisp snow drift band along plinth ledges
  g.box(12, GROUND_Y + 1, 12, 180, GROUND_Y + 1, 15, P.snowEdge, MAT_SNOW);
  g.box(12, GROUND_Y + 1, 145, 180, GROUND_Y + 1, 148, P.snowEdge, MAT_SNOW);
  g.box(12, GROUND_Y + 1, 12, 15, GROUND_Y + 1, 148, P.snowEdge, MAT_SNOW);
  g.box(177, GROUND_Y + 1, 12, 180, GROUND_Y + 1, 148, P.snowEdge, MAT_SNOW);

  // Fortified south approach steps up to portcullis porch
  g.box(KP_CX - 22, GROUND_Y, KP_Z1 + 1, KP_CX + 22, DECK_Y - 1, KP_Z1 + 7, P.basaltXZ, MAT_ASHLAR);
  g.box(KP_CX - 20, GROUND_Y, KP_Z1 + 8, KP_CX + 20, DECK_Y - 3, KP_Z1 + 12, P.plinthDark, MAT_STONE);
  g.box(KP_CX - 22, DECK_Y, KP_Z1 + 1, KP_CX - 18, DECK_Y + 1, KP_Z1 + 7, P.snowTop, MAT_SNOW);
  g.box(KP_CX + 18, DECK_Y, KP_Z1 + 1, KP_CX + 22, DECK_Y + 1, KP_Z1 + 7, P.snowTop, MAT_SNOW);

  // =========================================================================
  // 2. MAIN 2-STORY BASALT GARRISON WATCHHOUSE KEEP (X: 20..136, Z: 24..136)
  // =========================================================================
  g.box(KP_X0, DECK_Y + 1, KP_Z0, KP_X1, KEEP_EAVES_Y, KP_Z0 + 5, P.basaltXY, MAT_ASHLAR);
  g.box(KP_X0, DECK_Y + 1, KP_Z1 - 5, KP_X1, KEEP_EAVES_Y, KP_Z1, P.basaltXY, MAT_ASHLAR);
  g.box(KP_X0, DECK_Y + 1, KP_Z0, KP_X0 + 5, KEEP_EAVES_Y, KP_Z1, P.basaltZY, MAT_ASHLAR);
  g.box(KP_X1 - 5, DECK_Y + 1, KP_Z0, KP_X1, KEEP_EAVES_Y, KP_Z1, P.basaltZY, MAT_ASHLAR);

  // 2F smoked-larch floor deck & heavy ceiling cross-beams
  g.box(KP_X0 + 4, F2_FLOOR_Y, KP_Z0 + 4, KP_X1 - 4, F2_FLOOR_Y + 2, KP_Z1 - 4, P.larchMain, MAT_TIMBER);
  for (let bx = KP_X0 + 16; bx <= KP_X1 - 16; bx += 20) {
    g.box(bx - 1, F2_FLOOR_Y - 3, KP_Z0 + 5, bx + 1, F2_FLOOR_Y - 1, KP_Z1 - 5, P.larchDark, MAT_TIMBER);
  }

  // Molded stone & riveted iron horizontal stringcourses
  for (const by of [34, F2_FLOOR_Y, KEEP_EAVES_Y - 2]) {
    g.box(KP_X0 - 1, by, KP_Z0 - 1, KP_X1 + 1, by + 1, KP_Z0 + 2, P.ironDark, MAT_IRON);
    g.box(KP_X0 - 1, by, KP_Z1 - 2, KP_X1 + 1, by + 1, KP_Z1 + 1, P.ironDark, MAT_IRON);
    g.box(KP_X0 - 1, by, KP_Z0 - 1, KP_X0 + 2, by + 1, KP_Z1 + 1, P.ironDark, MAT_IRON);
    g.box(KP_X1 - 2, by, KP_Z0 - 1, KP_X1 + 1, by + 1, KP_Z1 + 1, P.ironDark, MAT_IRON);
  }

  // Alternating obsidian corner quoins + riveted black-iron corner straps with brass studs
  addQuoinColumn(g, KP_X0, KP_Z0, DECK_Y + 1, KEEP_EAVES_Y - 2, -1, -1, P.quoinDark);
  addQuoinColumn(g, KP_X0, KP_Z1, DECK_Y + 1, KEEP_EAVES_Y - 2, -1, 1, P.quoinDark);
  addQuoinColumn(g, KP_X1, KP_Z1, DECK_Y + 1, KEEP_EAVES_Y - 2, 1, 1, P.quoinDark);
  for (const [cx, cz] of [[KP_X0, KP_Z0], [KP_X0, KP_Z1], [KP_X1, KP_Z1]]) {
    g.box(cx - 1, DECK_Y + 1, cz - 1, cx + 1, KEEP_EAVES_Y, cz + 1, P.ironDark, MAT_IRON);
    for (let ry = DECK_Y + 8; ry <= KEEP_EAVES_Y - 6; ry += 12) {
      g.box(cx - 1, ry, cz - 1, cx + 1, ry + 1, cz + 1, P.brass, MAT_BRASS);
    }
  }

  // Stepped Bastion Buttresses on South, North, West, and East Keep Walls
  const southStamp = typedWallFrame(g, 'front', KP_Z1, MAT_ASHLAR);
  const northStamp = typedWallFrame(g, 'rear', KP_Z0, MAT_ASHLAR);
  const westStamp = typedWallFrame(g, 'left', KP_X0, MAT_ASHLAR);
  const eastKeepStamp = typedWallFrame(g, 'right', KP_X1, MAT_ASHLAR);

  for (const bx of [28, 56, 100, 128]) {
    steppedPier(southStamp, { center: bx, base: DECK_Y, spring: 112, half: 3, stone: P.quoinDark, trim: P.quoinTrim });
  }
  for (const bx of [28, 66, 98, 124]) {
    steppedPier(northStamp, { center: bx, base: DECK_Y, spring: 112, half: 3, stone: P.quoinDark, trim: P.quoinTrim });
  }
  for (const bz of [34, 66, 98, 128]) {
    steppedPier(westStamp, { center: bz, base: DECK_Y, spring: 112, half: 3, stone: P.quoinDark, trim: P.quoinTrim });
  }
  for (const bz of [84, 108, 128]) {
    steppedPier(eastKeepStamp, { center: bz, base: DECK_Y, spring: 112, half: 3, stone: P.quoinDark, trim: P.quoinTrim });
  }

  // Overhanging Smoked-Larch 2F Arrow-Gallery Hoardings on East & West Keep Facades
  g.box(KP_X1, F2_FLOOR_Y + 2, 82, KP_X1 + 6, KEEP_EAVES_Y - 2, 130, P.larchMain, MAT_TIMBER);
  g.clearBox(KP_X1 - 4, F2_FLOOR_Y + 5, 86, KP_X1 + 4, KEEP_EAVES_Y - 5, 126);
  for (let kz = 84; kz <= 128; kz += 10) {
    g.box(KP_X1, F2_FLOOR_Y - 4, kz, KP_X1 + 6, F2_FLOOR_Y + 2, kz + 2, P.larchDark, MAT_ENDGRAIN);
  }
  for (let s = 0; s <= 7; s += 1) {
    const sy = KEEP_EAVES_Y - 2 + Math.floor(s * 0.5);
    g.box(KP_X1 + 7 - s, sy, 80, KP_X1 + 7 - s, sy + 1, 132, s % 2 === 0 ? P.slateLight : P.slateDark, MAT_TILE);
    if (s <= 2) {
      g.box(KP_X1 + 7 - s, sy + 2, 80, KP_X1 + 7 - s, sy + 2, 132, P.snowTop, MAT_SNOW);
    }
  }
  addWatchWindow(g, 'right', KP_X1 + 6, 96, 86, 10, 16, P, glassSpecs);
  addWatchWindow(g, 'right', KP_X1 + 6, 118, 86, 10, 16, P, glassSpecs);

  g.box(KP_X0 - 6, F2_FLOOR_Y + 2, 40, KP_X0, KEEP_EAVES_Y - 2, 122, P.larchMain, MAT_TIMBER);
  g.clearBox(KP_X0 - 4, F2_FLOOR_Y + 5, 44, KP_X0 + 4, KEEP_EAVES_Y - 5, 118);
  for (let kz = 42; kz <= 120; kz += 12) {
    g.box(KP_X0 - 6, F2_FLOOR_Y - 4, kz, KP_X0, F2_FLOOR_Y + 2, kz + 2, P.larchDark, MAT_ENDGRAIN);
  }
  for (let s = 0; s <= 7; s += 1) {
    const sy = KEEP_EAVES_Y - 2 + Math.floor(s * 0.5);
    g.box(KP_X0 - 7 + s, sy, 38, KP_X0 - 7 + s, sy + 1, 124, s % 2 === 0 ? P.slateLight : P.slateDark, MAT_TILE);
    if (s <= 2) {
      g.box(KP_X0 - 7 + s, sy + 2, 38, KP_X0 - 7 + s, sy + 2, 124, P.snowTop, MAT_SNOW);
    }
  }

  // Corbelled South Portcullis Gatehouse Porch (X: 58..98, Z: 136..143, clear door 2.0m x 2.875m)
  g.box(KP_CX - 20, DECK_Y + 1, KP_Z1, KP_CX + 20, 74, KP_Z1 + 6, P.basaltXY, MAT_ASHLAR);
  g.clearBox(KP_CX - 16, DECK_Y + 1, KP_Z1 - 7, KP_CX + 16, 68, KP_Z1 + 8);
  const porchStamp = typedWallFrame(g, 'front', KP_Z1 + 6, MAT_ASHLAR);
  archRing(porchStamp, {
    center: KP_CX,
    spring: 54,
    radius: 16,
    thickness: 3,
    depth: 5,
    stone: P.quoinTrim,
    joint: P.quoinDark,
    key: P.brass,
  });
  // Forged iron portcullis grille teeth & crimson heraldic crest over porch
  for (let px = KP_CX - 13; px <= KP_CX + 13; px += 4) {
    g.box(px, 63, KP_Z1 + 3, px + 1, 69, KP_Z1 + 4, P.ironDark, MAT_IRON);
  }
  g.box(KP_CX - 15, 67, KP_Z1 + 3, KP_CX + 15, 68, KP_Z1 + 4, P.ironSteel, MAT_FORGED);
  // Sawtooth crenellations with snow caps atop portcullis porch
  for (let mx = KP_CX - 20; mx <= KP_CX + 16; mx += 8) {
    g.box(mx, 75, KP_Z1 + 4, mx + 4, 80, KP_Z1 + 6, P.quoinDark, MAT_ASHLAR);
    g.box(mx, 81, KP_Z1 + 4, mx + 4, 81, KP_Z1 + 6, P.snowTop, MAT_SNOW);
    g.box(mx + 2, 82, KP_Z1 + 5, mx + 2, 83, KP_Z1 + 5, P.ironSteel, MAT_FORGED);
  }
  // Heraldic Ironthorn crimson-iron shield crests + dispatch notice board + flanking sconces
  for (const sx of [KP_CX - 18, KP_CX + 18]) {
    g.box(sx - 2, 56, KP_Z1 + 7, sx + 2, 62, KP_Z1 + 7, P.ironDark, MAT_IRON);
    g.box(sx - 1, 57, KP_Z1 + 7, sx + 1, 61, KP_Z1 + 7, P.crimson, MAT_SILK);
  }
  // Frontier dispatch notice board west of gatehouse (`sock_frontier_dispatch_board`)
  g.box(46, DECK_Y + 10, KP_Z1 + 1, 54, DECK_Y + 24, KP_Z1 + 2, P.larchDark, MAT_TIMBER);
  g.box(47, DECK_Y + 12, KP_Z1 + 2, 53, DECK_Y + 22, KP_Z1 + 2, P.larchLight, MAT_TIMBER);
  for (const lx of [KP_CX - 20, KP_CX + 20]) {
    g.box(lx, 52, KP_Z1 + 7, lx, 56, KP_Z1 + 9, P.ironDark, MAT_IRON);
    g.box(lx - 1, 47, KP_Z1 + 7, lx + 1, 51, KP_Z1 + 9, P.lantern, MAT_LAMP);
    g.box(lx - 1, 46, KP_Z1 + 7, lx + 1, 46, KP_Z1 + 9, P.brass, MAT_BRASS);
  }

  // Static forged-iron signal lantern crane projecting from South 2F eaves (`watchhouse_signal_lantern_arm`)
  g.box(KP_CX - 1, 111, KP_Z1, KP_CX + 1, 113, KP_Z1 + 10, P.ironDark, MAT_IRON);
  for (let d = 1; d <= 6; d += 1) {
    g.box(KP_CX, 105 + d, KP_Z1 + d, KP_CX, 106 + d, KP_Z1 + d, P.ironSteel, MAT_FORGED);
  }

  // Cut-Through Recessed Mullioned Watch Windows on Keep (South, North, West)
  addWatchWindow(g, 'front', KP_Z1, 42, 38, 10, 18, P, glassSpecs);
  addWatchWindow(g, 'front', KP_Z1, 114, 38, 10, 18, P, glassSpecs);
  addWatchWindow(g, 'front', KP_Z1, 42, 86, 10, 18, P, glassSpecs);
  addWatchWindow(g, 'front', KP_Z1, KP_CX, 86, 12, 18, P, glassSpecs);
  addWatchWindow(g, 'front', KP_Z1, 114, 86, 10, 18, P, glassSpecs);

  addWatchWindow(g, 'rear', KP_Z0, 82, 36, 10, 18, P, glassSpecs);
  addWatchWindow(g, 'rear', KP_Z0, 112, 36, 10, 18, P, glassSpecs);
  addWatchWindow(g, 'rear', KP_Z0, 82, 86, 10, 18, P, glassSpecs);
  addWatchWindow(g, 'rear', KP_Z0, 112, 86, 10, 18, P, glassSpecs);

  addWatchWindow(g, 'left', KP_X0, 50, 36, 10, 18, P, glassSpecs);
  addWatchWindow(g, 'left', KP_X0, 82, 36, 10, 18, P, glassSpecs);
  addWatchWindow(g, 'left', KP_X0, 112, 36, 10, 18, P, glassSpecs);
  addWatchWindow(g, 'left', KP_X0 - 6, 62, 86, 10, 16, P, glassSpecs);
  addWatchWindow(g, 'left', KP_X0 - 6, 98, 86, 10, 16, P, glassSpecs);

  // =========================================================================
  // 3. STEEP SNOW-RIMMED SLATE PITCHED ROOF ON KEEP (Y: 118..162)
  // =========================================================================
  const roofRise = 42;
  for (let ry = 0; ry <= roofRise; ry += 1) {
    const zInset = Math.floor((ry / roofRise) * 56);
    const zMin = KP_Z0 - 4 + zInset;
    const zMax = KP_Z1 + 4 - zInset;
    if (zMin > zMax) break;
    const tCol = (ry >> 1) % 2 === 0 ? P.slateLight : P.slateDark;
    // West & East basalt gable end infill
    g.box(KP_X0, KEEP_EAVES_Y + ry, Math.max(KP_Z0, zMin + 2), KP_X0 + 4, KEEP_EAVES_Y + ry, Math.min(KP_Z1, zMax - 2), P.basaltZY, MAT_ASHLAR);
    g.box(KP_X1 - 4, KEEP_EAVES_Y + ry, Math.max(KP_Z0, zMin + 2), KP_X1, KEEP_EAVES_Y + ry, Math.min(KP_Z1, zMax - 2), P.basaltZY, MAT_ASHLAR);
    // Steep slate roof slopes
    g.box(KP_X0 - 4, KEEP_EAVES_Y + ry, zMin, KP_X1 + 2, KEEP_EAVES_Y + ry, zMin + 3, tCol, MAT_TILE);
    g.box(KP_X0 - 4, KEEP_EAVES_Y + ry, zMax - 3, KP_X1 + 2, KEEP_EAVES_Y + ry, zMax, tCol, MAT_TILE);
    // Frostgate snow-rimmed eave drift (lower 5 courses) & subtle wind-drifted snow patches along ridge
    if (ry <= 5) {
      g.box(KP_X0 - 4, KEEP_EAVES_Y + ry + 1, zMin, KP_X1 + 2, KEEP_EAVES_Y + ry + 1, zMin + 1, P.snowTop, MAT_SNOW);
      g.box(KP_X0 - 4, KEEP_EAVES_Y + ry + 1, zMax - 1, KP_X1 + 2, KEEP_EAVES_Y + ry + 1, zMax, P.snowTop, MAT_SNOW);
    } else if (ry >= roofRise - 4) {
      g.box(KP_X0 - 3, KEEP_EAVES_Y + ry + 1, zMin + 1, KP_X1 + 1, KEEP_EAVES_Y + ry + 1, zMin + 2, P.snowEdge, MAT_SNOW);
      g.box(KP_X0 - 3, KEEP_EAVES_Y + ry + 1, zMax - 2, KP_X1 + 1, KEEP_EAVES_Y + ry + 1, zMax - 1, P.snowEdge, MAT_SNOW);
    }
  }
  // Exposed larch rafter tails along eaves
  for (let rx = KP_X0 - 2; rx <= KP_X1; rx += 8) {
    g.box(rx, KEEP_EAVES_Y - 1, KP_Z0 - 4, rx + 1, KEEP_EAVES_Y, KP_Z0 - 1, P.larchDark, MAT_ENDGRAIN);
    g.box(rx, KEEP_EAVES_Y - 1, KP_Z1 + 1, rx + 1, KEEP_EAVES_Y, KP_Z1 + 4, P.larchDark, MAT_ENDGRAIN);
  }
  // Forged black-iron roof ridge beam & ironthorn anti-perch spikes
  g.box(KP_X0 - 4, KEEP_EAVES_Y + roofRise, 78, KP_X1 + 2, KEEP_EAVES_Y + roofRise + 2, 82, P.ironDark, MAT_IRON);
  for (let sx = KP_X0; sx <= KP_X1 - 4; sx += 14) {
    g.box(sx, KEEP_EAVES_Y + roofRise + 3, 79, sx + 1, KEEP_EAVES_Y + roofRise + 7, 81, P.ironSteel, MAT_FORGED);
  }

  // South roof dormer watch window (cleared >= 3 vox past dormer rear wall into roof slope!)
  g.box(KP_CX - 10, 126, 108, KP_CX + 10, 144, 122, P.basaltXY, MAT_ASHLAR);
  g.clearBox(KP_CX - 6, 128, 102, KP_CX + 6, 141, 124);
  addWatchWindow(g, 'front', 122, KP_CX, 128, 8, 12, P, glassSpecs, { snowSill: true, interiorGlow: true });
  for (let dr = 0; dr <= 8; dr += 1) {
    g.box(KP_CX - 12 + dr, 144 + dr, 106, KP_CX + 12 - dr, 145 + dr, 124, dr % 2 === 0 ? P.slateLight : P.slateDark, MAT_TILE);
    if (dr >= 5 || dr <= 1) {
      g.box(KP_CX - 12 + dr, 146 + dr, 106, KP_CX + 12 - dr, 146 + dr, 124, P.snowTop, MAT_SNOW);
    }
  }

  // =========================================================================
  // 4. TOWERING NORTHEAST CRENELLATED SIGNAL BEACON TURRET (X: 128..174, Z: 18..76)
  // =========================================================================
  g.box(TR_X0, DECK_Y + 1, TR_Z0, TR_X1, TR_DECK_Y, TR_Z0 + 5, P.basaltXY, MAT_ASHLAR);
  g.box(TR_X0, DECK_Y + 1, TR_Z1 - 5, TR_X1, TR_DECK_Y, TR_Z1, P.basaltXY, MAT_ASHLAR);
  g.box(TR_X0, DECK_Y + 1, TR_Z0, TR_X0 + 5, TR_DECK_Y, TR_Z1, P.basaltZY, MAT_ASHLAR);
  g.box(TR_X1 - 5, DECK_Y + 1, TR_Z0, TR_X1, TR_DECK_Y, TR_Z1, P.basaltZY, MAT_ASHLAR);
  g.clearBox(TR_X0 + 5, DECK_Y + 1, TR_Z0 + 5, TR_X1 - 5, TR_DECK_Y - 2, TR_Z1 - 5);
  // Internal floor slabs inside turret + doorway from 2F Keep into Turret
  g.box(TR_X0 + 4, F2_FLOOR_Y, TR_Z0 + 4, TR_X1 - 4, F2_FLOOR_Y + 2, TR_Z1 - 4, P.larchMain, MAT_TIMBER);
  g.box(TR_X0 + 4, 120, TR_Z0 + 4, TR_X1 - 4, 122, TR_Z1 - 4, P.larchMain, MAT_TIMBER);
  g.clearBox(KP_X1 - 6, F2_FLOOR_Y + 3, 40, TR_X0 + 6, F2_FLOOR_Y + 36, 56);

  // Turret corner quoins & stepped buttresses on North and East facades
  addQuoinColumn(g, TR_X1, TR_Z0, DECK_Y + 1, 158, 1, -1, P.quoinDark);
  addQuoinColumn(g, TR_X1, TR_Z1, DECK_Y + 1, 158, 1, 1, P.quoinDark);
  const trNorthStamp = typedWallFrame(g, 'rear', TR_Z0, MAT_ASHLAR);
  const trEastStamp = typedWallFrame(g, 'right', TR_X1, MAT_ASHLAR);
  for (const bx of [136, 166]) {
    steppedPier(trNorthStamp, { center: bx, base: DECK_Y, spring: 154, half: 3, stone: P.quoinDark, trim: P.quoinTrim });
  }
  for (const bz of [28, 66]) {
    steppedPier(trEastStamp, { center: bz, base: DECK_Y, spring: 154, half: 3, stone: P.quoinDark, trim: P.quoinTrim });
  }
  // Riveted iron bands ringing the Beacon Turret
  for (const by of [62, 114, 158]) {
    g.box(TR_X0 - 1, by, TR_Z0 - 1, TR_X1 + 1, by + 2, TR_Z0 + 2, P.ironDark, MAT_IRON);
    g.box(TR_X0 - 1, by, TR_Z1 - 2, TR_X1 + 1, by + 2, TR_Z1 + 1, P.ironDark, MAT_IRON);
    g.box(TR_X0 - 1, by, TR_Z0 - 1, TR_X0 + 2, by + 2, TR_Z1 + 1, P.ironDark, MAT_IRON);
    g.box(TR_X1 - 2, by, TR_Z0 - 1, TR_X1 + 1, by + 2, TR_Z1 + 1, P.ironDark, MAT_IRON);
  }
  // Recessed Watch & Arrow-Slit Windows on Beacon Turret
  addWatchWindow(g, 'right', TR_X1, TR_CZ, 40, 8, 18, P, glassSpecs);
  addWatchWindow(g, 'right', TR_X1, TR_CZ, 86, 10, 20, P, glassSpecs);
  addWatchWindow(g, 'right', TR_X1, TR_CZ, 130, 10, 18, P, glassSpecs);
  addWatchWindow(g, 'rear', TR_Z0, TR_CX, 86, 10, 20, P, glassSpecs);
  addWatchWindow(g, 'rear', TR_Z0, TR_CX, 130, 10, 18, P, glassSpecs);
  addWatchWindow(g, 'front', TR_Z1, TR_CX, 130, 10, 18, P, glassSpecs);
  addWatchWindow(g, 'front', TR_Z1, TR_CX, 84, 10, 18, P, glassSpecs);

  // Corbelled Machicolation Crown (Y: 160..166) & Snow-Capped Sawtooth Crenellations
  g.box(TR_X0 - 3, 160, TR_Z0 - 3, TR_X1 + 3, TR_DECK_Y, TR_Z1 + 3, P.basaltXZ, MAT_ASHLAR);
  g.clearBox(TR_X0 + 2, TR_DECK_Y + 1, TR_Z0 + 2, TR_X1 - 2, H - 1, TR_Z1 - 2);
  // Machicolation stone corbels beneath crown
  for (let mx = TR_X0; mx <= TR_X1; mx += 8) {
    g.box(mx - 1, 155, TR_Z0 - 2, mx + 1, 159, TR_Z0, P.quoinTrim, MAT_ASHLAR);
    g.box(mx - 1, 155, TR_Z1, mx + 1, 159, TR_Z1 + 2, P.quoinTrim, MAT_ASHLAR);
  }
  for (let mz = TR_Z0; mz <= TR_Z1; mz += 8) {
    g.box(TR_X1, 155, mz - 1, TR_X1 + 2, 159, mz + 1, P.quoinTrim, MAT_ASHLAR);
  }
  // Solid parapet wall (Y: 167..172)
  g.box(TR_X0 - 3, TR_DECK_Y + 1, TR_Z0 - 3, TR_X1 + 3, TR_DECK_Y + 6, TR_Z0, P.basaltXY, MAT_ASHLAR);
  g.box(TR_X0 - 3, TR_DECK_Y + 1, TR_Z1, TR_X1 + 3, TR_DECK_Y + 6, TR_Z1 + 3, P.basaltXY, MAT_ASHLAR);
  g.box(TR_X0 - 3, TR_DECK_Y + 1, TR_Z0 - 3, TR_X0, TR_DECK_Y + 6, TR_Z1 + 3, P.basaltZY, MAT_ASHLAR);
  g.box(TR_X1, TR_DECK_Y + 1, TR_Z0 - 3, TR_X1 + 3, TR_DECK_Y + 6, TR_Z1 + 3, P.basaltZY, MAT_ASHLAR);
  // Ironthorn Sawtooth Merlons with snow caps & forged steel spikes
  for (let mx = TR_X0 - 3; mx <= TR_X1 - 1; mx += 10) {
    g.box(mx, TR_DECK_Y + 7, TR_Z0 - 3, mx + 5, TR_DECK_Y + 12, TR_Z0, P.quoinDark, MAT_ASHLAR);
    g.box(mx, TR_DECK_Y + 13, TR_Z0 - 3, mx + 5, TR_DECK_Y + 13, TR_Z0, P.snowTop, MAT_SNOW);
    g.box(mx + 2, TR_DECK_Y + 14, TR_Z0 - 2, mx + 3, TR_DECK_Y + 16, TR_Z0 - 1, P.ironSteel, MAT_FORGED);

    g.box(mx, TR_DECK_Y + 7, TR_Z1, mx + 5, TR_DECK_Y + 12, TR_Z1 + 3, P.quoinDark, MAT_ASHLAR);
    g.box(mx, TR_DECK_Y + 13, TR_Z1, mx + 5, TR_DECK_Y + 13, TR_Z1 + 3, P.snowTop, MAT_SNOW);
    g.box(mx + 2, TR_DECK_Y + 14, TR_Z1 + 1, mx + 3, TR_DECK_Y + 16, TR_Z1 + 2, P.ironSteel, MAT_FORGED);
  }
  for (let mz = TR_Z0 + 6; mz <= TR_Z1 - 8; mz += 10) {
    g.box(TR_X0 - 3, TR_DECK_Y + 7, mz, TR_X0, TR_DECK_Y + 12, mz + 5, P.quoinDark, MAT_ASHLAR);
    g.box(TR_X0 - 3, TR_DECK_Y + 13, mz, TR_X0, TR_DECK_Y + 13, mz + 5, P.snowTop, MAT_SNOW);
    g.box(TR_X0 - 2, TR_DECK_Y + 14, mz + 2, TR_X0 - 1, TR_DECK_Y + 16, mz + 3, P.ironSteel, MAT_FORGED);

    g.box(TR_X1, TR_DECK_Y + 7, mz, TR_X1 + 3, TR_DECK_Y + 12, mz + 5, P.quoinDark, MAT_ASHLAR);
    g.box(TR_X1, TR_DECK_Y + 13, mz, TR_X1 + 3, TR_DECK_Y + 13, mz + 5, P.snowTop, MAT_SNOW);
    g.box(TR_X1 + 1, TR_DECK_Y + 14, mz + 2, TR_X1 + 2, TR_DECK_Y + 16, mz + 3, P.ironSteel, MAT_FORGED);
  }

  // Giant Forged-Iron Pine-Resin Signal Beacon Brazier on Turret Crown (unobstructed sky flue)
  for (const [lx, lz] of [[BEACON_X0 + 1, BEACON_Z0 + 1], [BEACON_X1 - 1, BEACON_Z0 + 1], [BEACON_X0 + 1, BEACON_Z1 - 1], [BEACON_X1 - 1, BEACON_Z1 - 1]]) {
    g.box(lx - 1, BEACON_BASE_Y, lz - 1, lx + 1, BEACON_BASE_Y + 6, lz + 1, P.ironDark, MAT_IRON);
  }
  g.box(BEACON_X0, BEACON_BASE_Y + 5, BEACON_Z0, BEACON_X1, BEACON_BASE_Y + 12, BEACON_Z1, P.ironDark, MAT_IRON);
  g.box(BEACON_X0 - 1, BEACON_BASE_Y + 11, BEACON_Z0 - 1, BEACON_X1 + 1, BEACON_BASE_Y + 12, BEACON_Z1 + 1, P.ironSteel, MAT_FORGED);
  g.clearBox(BEACON_X0 + 2, BEACON_BASE_Y + 7, BEACON_Z0 + 2, BEACON_X1 - 2, BEACON_BASE_Y + 14, BEACON_Z1 - 2);
  g.box(BEACON_X0 + 2, BEACON_BASE_Y + 7, BEACON_Z0 + 2, BEACON_X1 - 2, BEACON_BASE_Y + 11, BEACON_Z1 - 2, P.ember, MAT_LAMP);
  g.box(BEACON_X0 + 4, BEACON_BASE_Y + 12, BEACON_Z0 + 4, BEACON_X1 - 4, BEACON_TOP_Y, BEACON_Z1 - 4, P.lantern, MAT_LAMP);

  // Timber Alarm-Bell Belfry Gantry on Southeast Turret Corner (supports separable `watchhouse_alarm_bell` & `watchhouse_ironthorn_vane`)
  const GANTRY_CX = TR_X1 - 12;
  const GANTRY_CZ = TR_Z1 - 7;
  g.box(TR_X1 - 8, TR_DECK_Y + 1, GANTRY_CZ - 1, TR_X1 - 6, TR_DECK_Y + 26, GANTRY_CZ + 1, P.larchDark, MAT_TIMBER);
  g.box(TR_X1 - 18, TR_DECK_Y + 1, GANTRY_CZ - 1, TR_X1 - 16, TR_DECK_Y + 26, GANTRY_CZ + 1, P.larchDark, MAT_TIMBER);
  g.box(TR_X1 - 19, TR_DECK_Y + 24, GANTRY_CZ - 2, TR_X1 - 5, TR_DECK_Y + 27, GANTRY_CZ + 2, P.larchMain, MAT_TIMBER);
  g.box(GANTRY_CX - 1, TR_DECK_Y + 27, GANTRY_CZ - 1, GANTRY_CX + 1, TR_DECK_Y + 28, GANTRY_CZ + 1, P.ironSteel, MAT_FORGED);

  // Tall 2x2 black-iron signal flagstaff on Northeast Turret Corner (supports `pin: 'left'` bunting pennant)
  const POLE_X0 = TR_X1 - 3;
  const POLE_Z0 = TR_Z0 + 2;
  g.box(POLE_X0, TR_DECK_Y + 1, POLE_Z0, POLE_X0 + 1, H - 2, POLE_Z0 + 1, P.ironDark, MAT_IRON);
  g.box(POLE_X0, H - 1, POLE_Z0, POLE_X0 + 1, H - 1, POLE_Z0 + 1, P.brass, MAT_BRASS);

  // =========================================================================
  // 5. NORTHWEST GARRISON WARMING HEARTH & CONTINUOUS HOLLOW CHIMNEY FLUE
  // =========================================================================
  g.box(CHIM_X0, DECK_Y + 1, CHIM_Z0, CHIM_X1, CHIM_TOP_Y, CHIM_Z1, P.basaltXY, MAT_ASHLAR);
  g.clearBox(CHIM_X0 + 3, DECK_Y + 2, CHIM_Z0 + 4, CHIM_X1 - 3, DECK_Y + 15, CHIM_Z1 + 3);
  g.clearBox(FLUE_X0, DECK_Y + 6, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);
  g.box(CHIM_X0 + 4, DECK_Y + 2, CHIM_Z0 + 5, CHIM_X1 - 4, DECK_Y + 5, CHIM_Z1 - 2, P.ember, MAT_LAMP);
  g.box(CHIM_X0 + 3, DECK_Y + 15, CHIM_Z1 - 1, CHIM_X1 - 3, DECK_Y + 17, CHIM_Z1 + 2, P.ironDark, MAT_IRON);
  // Stepped chimney collar with snow rim preserving hollow flue exit
  g.box(CHIM_X0 - 2, CHIM_TOP_Y - 2, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP_Y, CHIM_Z1 + 2, P.ironDark, MAT_IRON);
  g.box(CHIM_X0 - 2, CHIM_TOP_Y + 1, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP_Y + 1, CHIM_Z1 + 2, P.snowTop, MAT_SNOW);
  g.clearBox(FLUE_X0, CHIM_TOP_Y - 3, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);

  // =========================================================================
  // 6. SOUTHEAST FORTIFIED SUPPLY YARD & DRY CLOSED-SHELL QUENCH CISTERN
  // =========================================================================
  g.box(KP_X1, DECK_Y + 1, YD_Z1 - 5, YD_X1, YD_WALL_Y, YD_Z1, P.basaltXY, MAT_ASHLAR);
  g.box(YD_X1 - 5, DECK_Y + 1, TR_Z1, YD_X1, YD_WALL_Y, YD_Z1, P.basaltZY, MAT_ASHLAR);
  const ydSouthStamp = typedWallFrame(g, 'front', YD_Z1, MAT_ASHLAR);
  const ydEastStamp = typedWallFrame(g, 'right', YD_X1, MAT_ASHLAR);
  steppedPier(ydSouthStamp, { center: 155, base: DECK_Y, spring: YD_WALL_Y - 4, half: 3, stone: P.quoinDark, trim: P.quoinTrim });
  steppedPier(ydEastStamp, { center: 92, base: DECK_Y, spring: YD_WALL_Y - 4, half: 3, stone: P.quoinDark, trim: P.quoinTrim });
  steppedPier(ydEastStamp, { center: 120, base: DECK_Y, spring: YD_WALL_Y - 4, half: 3, stone: P.quoinDark, trim: P.quoinTrim });
  for (let mx = KP_X1 + 4; mx <= YD_X1 - 4; mx += 10) {
    g.box(mx, YD_WALL_Y + 1, YD_Z1 - 5, mx + 5, YD_WALL_Y + 6, YD_Z1, P.quoinDark, MAT_ASHLAR);
    g.box(mx, YD_WALL_Y + 7, YD_Z1 - 5, mx + 5, YD_WALL_Y + 7, YD_Z1, P.snowTop, MAT_SNOW);
  }
  for (let mz = TR_Z1 + 4; mz <= YD_Z1 - 6; mz += 10) {
    g.box(YD_X1 - 5, YD_WALL_Y + 1, mz, YD_X1, YD_WALL_Y + 6, mz + 5, P.quoinDark, MAT_ASHLAR);
    g.box(YD_X1 - 5, YD_WALL_Y + 7, mz, YD_X1, YD_WALL_Y + 7, mz + 5, P.snowTop, MAT_SNOW);
  }
  addWatchWindow(g, 'right', YD_X1, 106, 36, 8, 14, P, glassSpecs);

  // Dry-Carved Black-Granite Fire-Quench Cistern & Horse Trough (STRICTLY ZERO WATER VOXELS)
  g.box(BASIN_X0, DECK_Y + 1, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, P.basaltXY, MAT_ASHLAR);
  g.box(BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, P.quoinTrim, MAT_ASHLAR);
  g.clearBox(BASIN_X0 + 3, BASIN_FLOOR_Y + 1, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_RIM_Y + 2, BASIN_Z1 - 3);
  // Iron snowmelt downspout feeding cistern
  g.box(154, BASIN_RIM_Y + 2, TR_Z1 + 1, 156, 42, BASIN_Z0 + 2, P.ironDark, MAT_IRON);

  // =========================================================================
  // 7. WALKABLE INTERIOR (DRAFT-BAFFLE SCREEN, LARCH STAIRCASE, MAP TABLE)
  // =========================================================================
  g.box(KP_CX - 12, DECK_Y + 1, 114, KP_CX + 12, DECK_Y + 28, 116, P.larchMain, MAT_TIMBER);
  for (let step = 0; step < 16; step += 1) {
    const sy = DECK_Y + 1 + step * 3;
    const sz = 84 - step * 3;
    g.box(26, sy, sz - 2, 40, sy + 2, sz, P.larchMain, MAT_TIMBER);
    g.box(26, sy + 2, sz - 2, 40, sy + 2, sz, P.larchLight, MAT_TIMBER);
    if (sy + 3 >= F2_FLOOR_Y - 12) {
      g.clearBox(26, F2_FLOOR_Y, sz - 4, 41, F2_FLOOR_Y + 3, sz + 2);
    }
  }
  g.box(76, DECK_Y + 1, 66, 108, DECK_Y + 12, 84, P.larchDark, MAT_TIMBER);
  g.box(74, DECK_Y + 13, 64, 110, DECK_Y + 14, 86, P.larchMain, MAT_TIMBER);
  g.clearBox(79, DECK_Y + 1, 69, 105, DECK_Y + 11, 81);

  // =========================================================================
  // 8. PIER-MOUNTED WATCH BANNERS & TURRET FLAGSTAFF BUNTING PENNANT
  // =========================================================================
  // 2 South keep pier banners (strictly on stepped piers at x = 56, 100, below eaves & clear of windows)
  addPierBannerZ(g, 56, KP_Z1, 1, 107, 0.56, 1.56, P.slateBanner, P, clothSpecs, 0.3);
  addPierBannerZ(g, 100, KP_Z1, 1, 107, 0.56, 1.56, P.crimsonBanner, P, clothSpecs, 1.7);
  // 1 East beacon turret pier banner (centered on upper turret pier bz = 28)
  addPierBannerX(g, 28, TR_X1, 1, 152, 0.56, 1.75, P.slateBanner, P, clothSpecs, 2.8);
  // 1 Free-standing crimson signal pennant (`pin: 'left'`, `kind: 'bunting'`) on NE turret flagstaff
  const penW = 1.25;
  const penH = 0.5;
  const polePinX = POLE_X0 + 1.5;
  const polePinZ = POLE_Z0 + 1.0;
  const penCenterY = H - 7;
  // Brass halyard rings stamped along vertical pin line on flagstaff
  for (const t of [-0.4, 0, 0.4]) {
    const ry = Math.round(penCenterY + t * (penH / VS));
    g.box(POLE_X0, ry, POLE_Z0, POLE_X0 + 1, ry, POLE_Z0 + 1, P.brass, MAT_BRASS);
  }
  clothSpecs.push({
    gx: polePinX + (penW / VS) * 0.5,
    gy: penCenterY + 0.5,
    gz: polePinZ,
    rot: [0, 0, 0],
    size: [penW, penH],
    tint: P.crimsonBanner,
    pin: 'left',
    kind: 'bunting',
    amplitude: 0.12,
    phase: 4.1,
  });

  // Final re-clear pass on main doorway & hollow hearth flue
  g.clearBox(KP_CX - 16, DECK_Y + 1, KP_Z1 - 7, KP_CX + 16, 63, KP_Z1 + 8);
  g.clearBox(FLUE_X0, DECK_Y + 6, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze(p.rot.map(r4)),
        size: Object.freeze([...p.size]),
        tint: p.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    clothSpecs.map((c) =>
      Object.freeze({
        position: Object.freeze([lx(c.gx), ly(c.gy), lz(c.gz)]),
        rotation: Object.freeze(c.rot.map(r4)),
        size: Object.freeze([...c.size]),
        tint: c.tint,
        pin: c.pin,
        ...(c.kind ? { kind: c.kind } : {}),
        amplitude: c.amplitude,
        phase: c.phase,
      })
    )
  );

  const lanternWorldPos = Object.freeze([lx(KP_CX + 0.5), ly(111.5), lz(KP_Z1 + 9.5)]);
  const bellWorldPos = Object.freeze([lx(GANTRY_CX + 0.5), ly(TR_DECK_Y + 24.5), lz(GANTRY_CZ + 0.5)]);
  const vaneWorldPos = Object.freeze([lx(GANTRY_CX + 0.5), ly(TR_DECK_Y + 28.5), lz(GANTRY_CZ + 0.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      id: 'south_signal_lantern_pendulum',
      node: LANTERN_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: lanternWorldPos,
      amplitude: 0.14,
      speed: 1.5,
    }),
    Object.freeze({
      id: 'beacon_gantry_alarm_bell',
      node: BELL_NODE,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: bellWorldPos,
      amplitude: 0.22,
      speed: 2.1,
    }),
    Object.freeze({
      id: 'turret_ironthorn_weathervane',
      node: VANE_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vaneWorldPos,
      speed: 0.4,
    }),
  ]);

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const handle = finish(resolvedId, g, finishOpts, {
    spec,
    facadePlan,
    frontageSpec,
    interiorMeta,
    interiorMode: 'walkable',
    shellSpec: spec,
    foundationMeta: {
      minY: ORIGIN_Y,
      groundY: 0,
      plinthHeightM: 0.375,
      deepFoundation: true,
    },
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
  });

  // Shift vertex Y buffers directly by ORIGIN_Y (-1.0m) for slope-ready grounding
  if (Array.isArray(handle.object3D?.buffers)) {
    shiftBuffers(handle.object3D.buffers, 0, ORIGIN_Y, 0);
    for (const buf of handle.object3D.buffers) {
      if (buf.bounds?.min && buf.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
        buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
      }
    }
  }
  if (handle.bounds?.min && handle.bounds?.max) {
    const shifted = {
      min: { x: handle.bounds.min.x, y: ORIGIN_Y, z: handle.bounds.min.z },
      max: { x: handle.bounds.max.x, y: r4(handle.bounds.max.y + ORIGIN_Y), z: handle.bounds.max.z },
    };
    handle.bounds = shifted;
    if (handle.object3D) handle.object3D.bounds = shifted;
  }

  const kineticChildren = buildWatchhouseKineticSubmeshes(P, lanternWorldPos, bellWorldPos, vaneWorldPos, finishOpts);
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(...kineticChildren);
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = (name) => {
      if (handle.object3D.name === name) return handle.object3D;
      return handle.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = runtimeKineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.roomKit = roomKit;

  return handle;
}

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'south_signal_lantern_pendulum',
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(KP_CX + 0.5), toWorldY(111.5), toWorldZ(KP_Z1 + 9.5)]),
    amplitude: 0.14,
    speed: 1.5,
  }),
  Object.freeze({
    id: 'beacon_gantry_alarm_bell',
    node: BELL_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toWorldX(TR_X1 - 11.5), toWorldY(TR_DECK_Y + 24.5), toWorldZ(TR_Z1 - 6.5)]),
    amplitude: 0.22,
    speed: 2.1,
  }),
  Object.freeze({
    id: 'turret_ironthorn_weathervane',
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(TR_X1 - 11.5), toWorldY(TR_DECK_Y + 28.5), toWorldZ(TR_Z1 - 6.5)]),
    speed: 0.4,
  }),
]);

// Reconciled union of la32 primary sockets + p3b legacy sockets (7 total)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_watchhouse_guardroom_hearth',
    kind: 'station',
    role: 'warm_at_hearth',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 0.375, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 0.375, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 0.375, z: 2.25 }) }),
  }),
  Object.freeze({
    id: 'sock_watchhouse_quench_cistern',
    kind: 'water',
    role: 'draw_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.5625, y: 0.375, z: 2.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.5625, y: 0.375, z: 1.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 3.5625, y: 0.375, z: 2.75 }) }),
  }),
  Object.freeze({
    id: 'sock_south_portcullis_portal',
    kind: 'portal',
    position: Object.freeze({ x: toWorldX(KP_CX), y: 0.375, z: toWorldZ(KP_Z1 + 4) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(KP_CX), y: 0.375, z: toWorldZ(KP_Z1 + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(KP_CX), y: 0.375, z: toWorldZ(KP_Z1 + 2) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(KP_CX), y: 0.375, z: toWorldZ(KP_Z1 - 10) }) }),
    facingDeg: 180,
  }),
  Object.freeze({
    id: 'sock_signal_lantern_crane',
    kind: 'control',
    part: LANTERN_NODE,
    position: Object.freeze({ x: toWorldX(KP_CX), y: 3.75, z: toWorldZ(KP_Z1 - 8) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(KP_CX), y: 3.75, z: toWorldZ(KP_Z1 - 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(KP_CX), y: 3.75, z: toWorldZ(KP_Z1 - 6) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(KP_CX), y: 3.75, z: toWorldZ(KP_Z1 - 14) }) }),
    facingDeg: 0,
  }),
  Object.freeze({
    id: 'sock_alarm_bell_rope',
    kind: 'control',
    part: BELL_NODE,
    position: Object.freeze({ x: toWorldX(TR_X1 - 18), y: 9.375, z: toWorldZ(TR_Z1 - 7) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TR_X1 - 22), y: 9.375, z: toWorldZ(TR_Z1 - 7) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TR_X1 - 16), y: 9.375, z: toWorldZ(TR_Z1 - 7) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TR_X1 - 22), y: 9.375, z: toWorldZ(TR_Z1 - 7) }) }),
    facingDeg: 90,
  }),
  Object.freeze({
    id: 'sock_turret_vane_gauge',
    kind: 'control',
    part: VANE_NODE,
    position: Object.freeze({ x: toWorldX(TR_X1 - 12), y: 9.375, z: toWorldZ(TR_Z1 - 14) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TR_X1 - 12), y: 9.375, z: toWorldZ(TR_Z1 - 18) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TR_X1 - 12), y: 9.375, z: toWorldZ(TR_Z1 - 12) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TR_X1 - 12), y: 9.375, z: toWorldZ(TR_Z1 - 18) }) }),
    facingDeg: 180,
  }),
  Object.freeze({
    id: 'sock_frontier_dispatch_board',
    kind: 'inspect',
    position: Object.freeze({ x: toWorldX(50), y: 0.375, z: toWorldZ(KP_Z1 + 6) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(50), y: 0.375, z: toWorldZ(KP_Z1 + 12) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(50), y: 0.375, z: toWorldZ(KP_Z1 + 4) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(50), y: 0.375, z: toWorldZ(KP_Z1 + 12) }) }),
    facingDeg: 180,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'crenellated_signal_watchhouse',
  stories: 3,
  floors: 3,
  placement: 'floor',
  footprintM: Object.freeze([10.5625, 8.5625]),
  heightM: 12.625,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'watchhouse_hearth_station',
      kind: 'station',
      domain: 'heating',
      socket: 'sock_watchhouse_guardroom_hearth',
      at: Object.freeze([-1.125, 0.375, 0.0]),
    }),
    Object.freeze({
      id: 'watchhouse_quench_water',
      kind: 'water',
      socket: 'sock_watchhouse_quench_cistern',
      at: Object.freeze([3.5625, 0.375, 1.5]),
    }),
    Object.freeze({
      id: 'watchhouse_south_gate_door',
      kind: 'door',
      socket: 'sock_south_portcullis_portal',
      at: Object.freeze([toWorldX(KP_CX), 1.5, toWorldZ(KP_Z1)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchhouse_signal_lantern_control',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_signal_lantern_crane',
      at: Object.freeze([toWorldX(KP_CX + 0.5), toWorldY(111.5), toWorldZ(KP_Z1 + 9.5)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchhouse_alarm_bell_control',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_alarm_bell_rope',
      at: Object.freeze([toWorldX(TR_X1 - 11.5), toWorldY(TR_DECK_Y + 24.5), toWorldZ(TR_Z1 - 6.5)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchhouse_weathervane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_turret_vane_gauge',
      at: Object.freeze([toWorldX(TR_X1 - 11.5), toWorldY(TR_DECK_Y + 28.5), toWorldZ(TR_Z1 - 6.5)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchhouse_dispatch_board_text',
      kind: 'text',
      socket: 'sock_frontier_dispatch_board',
      at: Object.freeze([toWorldX(50), 1.4375, toWorldZ(KP_Z1 + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5625,12.625,8.5625],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.375,3.1875],"yaw":0,"sizeM":[2,2.875,0.5],"options":["gate_arch"]},{"id":"yard_door","kind":"door","at":[2.1875,0.375,1.5],"yaw":1.5707963267948966,"sizeM":[1.5,2.25,0.625],"options":["yard_arch"]},{"id":"stair_1_2","kind":"stair","at":[-1.25,0.375,0],"yaw":0,"sizeM":[2.25,3.5,4.75],"options":["larch_stair_1_2"]},{"id":"stair_2_3","kind":"stair","at":[2,3.75,-2],"yaw":0,"sizeM":[3,6,2],"options":["turret_stair_2_3"]},{"id":"finish_trim","kind":"wall","at":[-1.125,0.375,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_1_2_alt","kind":"stair","at":[1.25,0.375,0],"yaw":0,"sizeM":[2.25,3.5,4.75],"options":["larch_stair_1_2_alt"]},{"id":"stair_2_3_alt","kind":"stair","at":[-2,3.75,-2],"yaw":0,"sizeM":[3,6,2],"options":["turret_stair_2_3_alt"]},{"id":"yard_door_alt","kind":"door","at":[-2.1875,0.375,1.5],"yaw":-1.5708,"sizeM":[1.5,2.25,0.625],"options":["yard_arch_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"garrison_guardroom_1f","floorId":0,"kind":"guardroom","x":-1.125,"z":0,"hx":3.3125,"hz":3.1875,"floorY":0.375,"ceiling":3.25},{"roomId":"officer_watch_gallery_2f","floorId":1,"kind":"gallery","x":-1.125,"z":0,"hx":3.3125,"hz":3.1875,"floorY":3.75,"ceiling":2.625},{"roomId":"beacon_turret_crown_deck","floorId":2,"kind":"deck","x":3.4375,"z":-2.0625,"hx":1.1875,"hz":1.5625,"floorY":9.375,"ceiling":2.25},{"roomId":"southeast_quench_supply_yard","floorId":0,"kind":"yard","x":3.5625,"z":1.5,"hx":1.0625,"hz":1.75,"floorY":0.375,"ceiling":2.25}],"connectors":[{"id":"guardroom_to_yard","kind":"door","from":"garrison_guardroom_1f","to":"southeast_quench_supply_yard","points":[[1.75,0.375,1.5],[2.75,0.375,1.5]]},{"id":"stair_1_2","kind":"stair","from":"garrison_guardroom_1f","to":"officer_watch_gallery_2f"},{"id":"stair_2_3","kind":"stair","from":"officer_watch_gallery_2f","to":"beacon_turret_crown_deck"}],"targets":[{"id":"guardroom_target","kind":"room","at":[-1.125,0.375,0]},{"id":"gallery_target","kind":"room","at":[-1.125,3.75,0]},{"id":"beacon_target","kind":"room","at":[3.4375,9.375,-2.0625]},{"id":"yard_target","kind":"room","at":[3.5625,0.375,1.5]}],"parts":[{"id":"entry_door","roomId":"garrison_guardroom_1f"},{"id":"yard_door","roomId":"garrison_guardroom_1f"},{"id":"finish_trim","roomId":"garrison_guardroom_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"garrison_guardroom_1f","floorId":0,"kind":"guardroom","x":1.125,"z":0,"hx":3.3125,"hz":3.1875,"floorY":0.375,"ceiling":3.25},{"roomId":"officer_watch_gallery_2f","floorId":1,"kind":"gallery","x":1.125,"z":0,"hx":3.3125,"hz":3.1875,"floorY":3.75,"ceiling":2.625},{"roomId":"beacon_turret_crown_deck","floorId":2,"kind":"deck","x":-3.4375,"z":-2.0625,"hx":1.1875,"hz":1.5625,"floorY":9.375,"ceiling":2.25},{"roomId":"southeast_quench_supply_yard","floorId":0,"kind":"yard","x":-3.5625,"z":1.5,"hx":1.0625,"hz":1.75,"floorY":0.375,"ceiling":2.25}],"connectors":[{"id":"guardroom_to_yard_alt","kind":"door","from":"garrison_guardroom_1f","to":"southeast_quench_supply_yard","points":[[-1.75,0.375,1.5],[-2.75,0.375,1.5]]},{"id":"stair_1_2_alt","kind":"stair","from":"garrison_guardroom_1f","to":"officer_watch_gallery_2f"},{"id":"stair_2_3_alt","kind":"stair","from":"officer_watch_gallery_2f","to":"beacon_turret_crown_deck"}],"targets":[{"id":"guardroom_target","kind":"room","at":[1.125,0.375,0]},{"id":"gallery_target","kind":"room","at":[1.125,3.75,0]},{"id":"beacon_target","kind":"room","at":[-3.4375,9.375,-2.0625]},{"id":"yard_target","kind":"room","at":[-3.5625,0.375,1.5]}],"parts":[{"id":"entry_door","roomId":"garrison_guardroom_1f"},{"id":"yard_door_alt","roomId":"garrison_guardroom_1f"},{"id":"finish_trim","roomId":"garrison_guardroom_1f"}]},{"id":"gate_arch","kind":"door","frame":"granite_arch","sizeM":[2,2.875,0.5]},{"id":"yard_arch","kind":"door","frame":"timber_door","sizeM":[1.5,2.25,0.625]},{"id":"larch_stair_1_2","kind":"stair","widthM":1,"points":[[0,0,1.5],[0,3.375,-1.5]]},{"id":"turret_stair_2_3","kind":"stair","widthM":0.9,"points":[[-0.5,0,0],[0.875,5.625,0]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"larch_stair_1_2_alt","kind":"stair","widthM":1,"points":[[0,0,1.5],[0,3.375,-1.5]]},{"id":"turret_stair_2_3_alt","kind":"stair","widthM":0.9,"points":[[0.5,0,0],[-0.875,5.625,0]]},{"id":"yard_arch_alt","kind":"door","frame":"timber_door","sizeM":[1.5,2.25,0.625]}]};

const _ROOMKIT_FLOORS = Object.freeze([0.375, 3.625, 9.375]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolved = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildBase(resolved, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    delete handle.waterLayout;
    delete handle.waterFeatures;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
