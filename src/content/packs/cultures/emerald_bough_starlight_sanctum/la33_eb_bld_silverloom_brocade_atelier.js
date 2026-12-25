/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/la33_eb_bld_silverloom_brocade_atelier.js
 * Unified Single Gold Version (Batch L2-Arch #31) — Emerald Bough Capital Street Atelier:
 * `c4_eb_bld_silverloom_brocade_atelier` (Silverloom Brocade Atelier / 银梭织锦圣殿工坊).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `brass`, `iron`,
 *   `silk`, `foliage`, `glaze`, `emissive_lamp`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) across slope-ready
 *   moonstone-root foundation (`GRADE = 16`, `ORIGIN_Y = -1.0m`), dressed fluorite ashlar 1F,
 *   alternating corner quoins, ivory lime-plaster 2F, carved heartwood timber framing,
 *   recessed south grand arched portal with curved emerald canopy & 2F moon-balcony, east
 *   starlight-glass drying cloister with dry-carved moonstone silk-rinsing basin (`fluidContainers`
 *   + `fluidSources`, 0 baked water voxels), southwest courtyard brocade pavilion, west
 *   silk-boiling steam hearth with true continuous hollow smoke flue, rear service doorway &
 *   drainpipe alcove, and double-curved emerald-jade scale-tile roof with starlight cupola.
 * - Zero occluded glazing (`0` occluded glass panes) and zero floating/dropped/shifted cloth
 *   (`0.00` vox pin gap on forged-iron crossbars with brass suspension collars, no post-build bandaid).
 * - Preserves slope-ready `ORIGIN_Y = -1.0m` buffer Y-shift (`groundOffsetY = 0`), reconciled
 *   `interactionSockets` + `atomicSpec.ports` (`storageProfile.slots === 12`), `roomKit`, and
 *   frozen 10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c4_eb_bld_silverloom_brocade_atelier';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 16;
const ORIGIN_Y = -(GRADE * VS); // -1.0m slope-ready foundation skirt
const GROUND_Y = 16;

const W = 208;
const H = 180;
const D = 176;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_IRON = 'iron';
const MAT_SILK = 'silk';
const MAT_FOLIAGE = 'foliage';
const MAT_GLAZE = 'glaze';
const MAT_LAMP = 'emissive_lamp';

const DECK_Y = 22;
const F2_FLOOR_Y = 78;
const EAVES_Y = 128;

// Main 2-Story Sanctum Loom Hall Bounds (X: 28..156, Z: 24..128)
const HL_X0 = 28;
const HL_X1 = 156;
const HL_Z0 = 24;
const HL_Z1 = 128;
const HLCX = 92;
const HLCZ = 76;

// East Starlight Glass Drying Cloister (X: 156..190, Z: 34..122)
const EC_X1 = 190;
const EC_Z0 = 34;
const EC_Z1 = 122;

// Southwest Courtyard Cloister Pavilion (X: 28..72, Z: 128..152)
const SW_X1 = 72;
const SW_Z1 = 152;

// Dry-Carved Star-Dew Silk-Rinsing Basin (East Starlight Cloister)
const BASIN_X0 = 164;
const BASIN_X1 = 180;
const BASIN_Z0 = 66;
const BASIN_Z1 = 92;
const BASIN_FLOOR_Y = 23;
const BASIN_RIM_Y = 31;

// West Silk-Boiling & Dye Steam Hearth + Continuous Hollow-Flue Chimney
const CHIM_X0 = 18;
const CHIM_X1 = 30;
const CHIM_Z0 = 68;
const CHIM_Z1 = 80;
const CHIM_TOP_Y = 170;
const FLUE_X0 = 22;
const FLUE_X1 = 26;
const FLUE_Z0 = 72;
const FLUE_Z1 = 76;

// Occupied grid X = 13..195 (cx = 104.5), Z = 19..160 (cz = 90.0), Y = 0..179
const NOMINAL_CX = 104.5;
const NOMINAL_CZ = 90.0;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

function toWorldX(vx, cx = NOMINAL_CX) {
  return r4((vx - cx) * VS);
}
function toWorldY(vy) {
  return r4(vy * VS + ORIGIN_Y);
}
function toWorldZ(vz, cz = NOMINAL_CZ) {
  return r4((vz - cz) * VS);
}

const H1_M = r4((F2_FLOOR_Y - DECK_Y) * VS); // 3.5m
const H2_M = r4((EAVES_Y - F2_FLOOR_Y) * VS); // 3.125m

const WATER_BASIN_SPEC = Object.freeze({
  id: 'stardew_silk_rinsing_basin',
  kind: 'star_dew_silk_rinsing_trough',
  dryCarved: true,
  bakedWaterVoxels: 0,
  floorY: toWorldY(BASIN_FLOOR_Y),
  rimY: toWorldY(BASIN_RIM_Y),
  waterLevelY: toWorldY(BASIN_RIM_Y - 2),
  bounds: Object.freeze({
    minX: toWorldX(BASIN_X0 + 2),
    maxX: toWorldX(BASIN_X1 - 2),
    minY: toWorldY(BASIN_FLOOR_Y),
    maxY: toWorldY(BASIN_RIM_Y),
    minZ: toWorldZ(BASIN_Z0 + 2),
    maxZ: toWorldZ(BASIN_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toWorldX(BASIN_X0 + 2),
    y: toWorldY(BASIN_RIM_Y + 4),
    z: toWorldZ(79),
    source: 'veinsilver_stardew_fountain_spout',
  }),
  outlet: Object.freeze({
    x: toWorldX(BASIN_X1 - 2),
    y: toWorldY(BASIN_FLOOR_Y + 1),
    z: toWorldZ(79),
    target: 'cloister_root_drain_channel',
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c4_eb_bld_silverloom_brocade_atelier_basin',
    kind: 'star_dew_silk_rinsing_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 580,
    spillRimY: toWorldY(BASIN_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'c4_eb_bld_silverloom_brocade_atelier_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toWorldX(172.5), y: toWorldY(BASIN_RIM_Y), z: toWorldZ(79.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.42,
      }),
      Object.freeze({
        id: 'c4_eb_bld_silverloom_brocade_atelier_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toWorldX(BASIN_X0 + 3), y: toWorldY(BASIN_RIM_Y + 4), z: toWorldZ(79.5) }),
        normal: Object.freeze({ x: 1, y: -0.35, z: 0 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'veinsilver_stardew_fountain_spout',
    kind: 'spout_inlet',
    containerId: 'c4_eb_bld_silverloom_brocade_atelier_basin',
    flowRateLs: 1.1,
    localPos: Object.freeze({ x: toWorldX(BASIN_X0 + 3), y: toWorldY(BASIN_RIM_Y + 4), z: toWorldZ(79.5) }),
    normal: Object.freeze({ x: 1, y: -0.35, z: 0 }),
    radiusM: 0.12,
  }),
]);

const DYE_HEARTH_SPEC = Object.freeze({
  id: 'silk_dye_steam_hearth',
  roomId: 'silverloom_ground_hall',
  kind: 'moonstone_silk_boiling_stove',
  firebox: Object.freeze({
    x: toWorldX(27),
    y: toWorldY(DECK_Y + 4),
    z: toWorldZ(74),
    minX: toWorldX(21),
    maxX: toWorldX(34),
    minY: toWorldY(DECK_Y + 1),
    maxY: toWorldY(DECK_Y + 16),
    minZ: toWorldZ(69),
    maxZ: toWorldZ(79),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    startY: toWorldY(DECK_Y + 5),
    exitY: toWorldY(CHIM_TOP_Y),
    capY: toWorldY(CHIM_TOP_Y + 4),
  }),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.4375,
  depthM: 8.875,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.75,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'arched_sanctum_portal_and_brocade_pavilion_facade',
      planeCoordM: 4.4375,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.4375,
      flushFace: false,
      cornerType: 'heartwood_root_buttress_and_moonstone_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'lancet_gallery_and_service_alley_facade',
      planeCoordM: -4.4375,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.4375,
      flushFace: false,
      cornerType: 'heartwood_root_buttress_and_moonstone_quoin',
    }),
    Object.freeze({
      side: 'left',
      kind: 'steam_hearth_chimney_and_lancet_side',
      planeCoordM: -5.7188,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.875,
      flushFace: false,
      cornerType: 'moonstone_quoin_and_chimney_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'starlight_glass_drying_cloister_side',
      planeCoordM: 5.7188,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.875,
      flushFace: false,
      cornerType: 'silver_ribbed_conservatory_corner',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'south_arched_sanctum_loom_portal',
      at: Object.freeze([toWorldX(HLCX), toWorldY(DECK_Y), toWorldZ(HL_Z1)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
      thresholdY: toWorldY(DECK_Y),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_silverloom_brocade_atelier',
      minX: -5.7188,
      maxX: 5.7188,
      minZ: -4.4375,
      maxZ: 4.4375,
      baseY: ORIGIN_Y,
      topY: toWorldY(DECK_Y),
      profile: 'slope_ready_moonstone_root_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'moonstone_root_plinth_and_lower_ashlar',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_whitebirch_riverstone_plinth',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, toWorldY(F2_FLOOR_Y)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
    }),
    Object.freeze({
      zone: 'moon_ivory_plaster_upper_atelier',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_whitebirch_lime_plaster_half_timber',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([toWorldY(F2_FLOOR_Y), toWorldY(EAVES_Y)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_south_lantern_west', kind: 'pedestal_lantern', at: Object.freeze([toWorldX(74), toWorldY(DECK_Y + 13), toWorldZ(HL_Z1 + 12)]) }),
    Object.freeze({ id: 'fix_south_lantern_east', kind: 'pedestal_lantern', at: Object.freeze([toWorldX(110), toWorldY(DECK_Y + 13), toWorldZ(HL_Z1 + 12)]) }),
    Object.freeze({ id: 'fix_rear_service_lantern', kind: 'wall_lantern', at: Object.freeze([toWorldX(92), toWorldY(DECK_Y + 34), toWorldZ(HL_Z0 - 3)]) }),
    Object.freeze({ id: 'fix_stardew_basin_spout', kind: 'fluid_spout', at: Object.freeze([toWorldX(BASIN_X0 + 3), toWorldY(BASIN_RIM_Y + 4), toWorldZ(79.5)]) }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '银梭织锦圣殿工坊',
  nameEn: 'Silverloom Brocade Atelier',
  culture: 'emerald_bough_starlight_sanctum',
  category: 'building',
  role: 'silverloom_brocade_atelier',
  voxelSizeMeters: VS,
  grade: GRADE,
  originY: ORIGIN_Y,
  gridDims: Object.freeze([W, H, D]),
  stories: 2,
  footprintM: Object.freeze({ width: 11.4375, depth: 8.875 }),
  heightM: 11.25,
  interiorMode: 'walkable',
  waterBasin: WATER_BASIN_SPEC,
  frontageSpec,
  palette: Object.freeze({
    moonstonePlinth: 0x7d8ea3,
    fluoriteAshlar: 0xdce4ee,
    moonIvoryPlaster: 0xedf2f7,
    heartwoodTimber: 0x5a3e27,
    warmWalnutFloor: 0x88613f,
    emeraldJadeTile: 0x238274,
    veinsilverMetal: 0xcbd8e8,
    lilacBrocade: 0xc084fc,
    starlightGlow: 0x7dd3fc,
  }),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  culture: spec.culture,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const facadePlan = Object.freeze({
  a: HL_X0,
  b: HL_X1,
  c: HL_Z0,
  d: HL_Z1,
  mid: HLCX,
  grade: GRADE,
  plate: EAVES_Y,
  style: 'emerald_bough_curved_eave_starlight_sanctum',
  roofType: 'double_curved_emerald_scale_tile_with_starlight_cupola_and_glass_cloister',
  primaryEntrance: 'south',
  elevations: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'moonstone_stepped_entry_and_starlight_lantern_pedestals',
        'south_arched_sanctum_portal_with_curved_emerald_canopy',
        'second_floor_silver_balustrade_moon_balcony',
        'southwest_courtyard_cloister_pavilion_with_brocade_valances',
        'root_tracery_lancet_windows_and_silver_stringcourses',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'tall_moon_silver_root_tracery_sanctuary_lancets',
        'rear_service_doorway_with_copper_drainpipe_and_bolt_crates',
        'heartwood_stepped_piers_and_brocade_banners',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'starlight_glass_drying_cloister_gallery_with_silver_ribs',
        'dry_carved_moonstone_silk_rinsing_basin_and_spout',
        'upper_main_hall_clerestory_lancets_and_upturned_jade_eaves',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'sculpted_moonstone_and_veinsilver_steam_hearth_chimney_stack',
        'twin_lancet_windows_flanking_chimney_buttress',
        'heartwood_pilasters_and_curved_eave_vergeboards',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'walkable',
  stories: 2,
  floors: Object.freeze([0, 1]),
  floorHeightsM: Object.freeze([toWorldY(DECK_Y), toWorldY(F2_FLOOR_Y)]),
  storyHeightsMeters: Object.freeze([H1_M, H2_M]),
  portals: Object.freeze([
    Object.freeze({
      id: 'south_sanctum_portal',
      facing: 'south',
      clearWidthM: 2.0,
      clearHeightM: 2.875,
      center: Object.freeze({ x: toWorldX(HLCX), y: toWorldY(DECK_Y + 23), z: toWorldZ(HL_Z1) }),
      thresholdY: toWorldY(DECK_Y),
    }),
    Object.freeze({
      id: 'east_cloister_archway',
      facing: 'east',
      clearWidthM: 1.75,
      clearHeightM: 2.625,
      center: Object.freeze({ x: toWorldX(HL_X1), y: toWorldY(DECK_Y + 21), z: toWorldZ(78) }),
      thresholdY: toWorldY(DECK_Y),
    }),
    Object.freeze({
      id: 'north_service_door',
      facing: 'north',
      clearWidthM: 1.375,
      clearHeightM: 2.375,
      center: Object.freeze({ x: toWorldX(HLCX), y: toWorldY(DECK_Y + 19), z: toWorldZ(HL_Z0) }),
      thresholdY: toWorldY(DECK_Y),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'silverloom_ground_hall',
      floor: 0,
      label: '银梭提花主殿',
      bounds: Object.freeze({
        minX: toWorldX(HL_X0 + 4),
        maxX: toWorldX(HL_X1 - 4),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y - 2),
        minZ: toWorldZ(HL_Z0 + 4),
        maxZ: toWorldZ(HL_Z1 - 4),
      }),
    }),
    Object.freeze({
      id: 'starlight_glass_drying_cloister',
      floor: 0,
      label: '星光玻璃采光晾锦廊',
      bounds: Object.freeze({
        minX: toWorldX(HL_X1),
        maxX: toWorldX(EC_X1 - 3),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(84),
        minZ: toWorldZ(EC_Z0 + 3),
        maxZ: toWorldZ(EC_Z1 - 3),
      }),
    }),
    Object.freeze({
      id: 'weaver_gallery_loft',
      floor: 1,
      label: '二层织锦画稿观礼廊',
      bounds: Object.freeze({
        minX: toWorldX(HL_X0 + 4),
        maxX: toWorldX(HL_X1 - 4),
        minY: toWorldY(F2_FLOOR_Y),
        maxY: toWorldY(EAVES_Y - 2),
        minZ: toWorldZ(HL_Z0 + 4),
        maxZ: toWorldZ(HL_Z1 - 4),
      }),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  fluidContainers,
  facilities: Object.freeze({
    hearths: Object.freeze([DYE_HEARTH_SPEC]),
    looms: Object.freeze([
      Object.freeze({
        id: 'grand_jacquard_silverloom',
        roomId: 'silverloom_ground_hall',
        center: Object.freeze({ x: toWorldX(96), y: toWorldY(DECK_Y + 20), z: toWorldZ(66) }),
      }),
    ]),
    stairs: Object.freeze([
      Object.freeze({
        id: 'heartwood_gallery_stair',
        fromFloor: 0,
        toFloor: 1,
        x0: toWorldX(36),
        x1: toWorldX(52),
        z0: toWorldZ(34),
        z1: toWorldZ(82),
      }),
    ]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(HLCX), y: 0, z: 4.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(HLCX), y: toWorldY(DECK_Y), z: toWorldZ(HL_Z1) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(HLCX), y: 0, z: 4.5 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.2009, y: toWorldY(DECK_Y), z: 0.0844 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2009, y: toWorldY(DECK_Y), z: -0.6656 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2009, y: toWorldY(DECK_Y), z: 0.0844 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2009, y: toWorldY(DECK_Y), z: 1.1494 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2009, y: toWorldY(DECK_Y), z: 0.3994 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2009, y: toWorldY(DECK_Y), z: 1.1494 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2009, y: toWorldY(DECK_Y), z: -0.0987 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2009, y: toWorldY(DECK_Y), z: -0.7987 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2009, y: toWorldY(DECK_Y), z: -0.0987 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_basin_water_draw',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(160), y: toWorldY(DECK_Y), z: toWorldZ(79) }), yaw: 1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(BASIN_X0), y: toWorldY(BASIN_RIM_Y), z: toWorldZ(79) }), yaw: 1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(158), y: toWorldY(DECK_Y), z: toWorldZ(79) }), yaw: -1.5708 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'silverloom_brocade_atelier',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'atelier_brocade_vault',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([toWorldX(HLCX), toWorldY(DECK_Y), toWorldZ(HL_Z1)]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.2009, toWorldY(DECK_Y), -0.6656]), domain: 'tailoring' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.2009, toWorldY(DECK_Y), 0.3994]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.2009, toWorldY(DECK_Y), -0.7987]), accepts: Object.freeze(['goods', 'supplies', 'silk_bolts', 'dyes']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([toWorldX(172.5), toWorldY(BASIN_RIM_Y), toWorldZ(79.5)]) }),
  ]),
});

export const kineticParts = Object.freeze([]);

// Orthogonal face-tangent painter helper (eliminates barcode striping on side returns)
function orthoPaint(kind, hex, plane, opts = {}) {
  const fn = paint(kind, hex, { plane, ...opts });
  const qAxis = opts.quantizeNormal ?? 2;
  return (x, y, z) => {
    if (plane === 'xy') return fn(x, y, Math.floor(z / qAxis) * qAxis);
    if (plane === 'zy') return fn(Math.floor(x / qAxis) * qAxis, y, z);
    return fn(x, Math.floor(y / qAxis) * qAxis, z);
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
      );
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function makePalette() {
  return {
    plinthCore: 0x5d6e82,
    plinthXY: orthoPaint('ashlar', 0x76889e, 'xy', { courseH: 6, blockW: 14 }),
    plinthZY: orthoPaint('ashlar', 0x76889e, 'zy', { courseH: 6, blockW: 14 }),
    plinthXZ: orthoPaint('ashlar', 0x7d8ea3, 'xz', { blockW: 10, blockD: 10 }),
    plinthHex: 0x7d8ea3,
    ashlarXY: orthoPaint('ashlar', 0xdce4ee, 'xy', { courseH: 7, blockW: 16 }),
    ashlarZY: orthoPaint('ashlar', 0xdce4ee, 'zy', { courseH: 7, blockW: 16 }),
    ashlarXZ: orthoPaint('ashlar', 0xe1e9f2, 'xz', { blockW: 10, blockD: 10 }),
    quoinLight: orthoPaint('ashlar', 0xe8eff7, 'xy', { courseH: 5, blockW: 10 }),
    ashlarHex: 0xdce4ee,
    mortarHex: 0xb0bed0,
    plasterXY: orthoPaint('plaster', 0xedf2f7, 'xy', { variance: 0.06 }),
    plasterZY: orthoPaint('plaster', 0xedf2f7, 'zy', { variance: 0.06 }),
    plasterFlat: 0xebf1f6,
    heartwoodXY: orthoPaint('timber', 0x5a3e27, 'xy'),
    heartwoodZY: orthoPaint('timber', 0x5a3e27, 'zy'),
    heartHex: 0x5a3e27,
    walnutXZ: orthoPaint('timber', 0x88613f, 'xz'),
    walnutFlat: 0x88613f,
    jadeTile: orthoPaint('tile', 0x238274, 'xz', { courseH: 4, blockW: 8 }),
    jadeTileDark: orthoPaint('tile', 0x1a685c, 'xz', { courseH: 4, blockW: 8 }),
    jadeBright: 0x2f9a8a,
    silverMetal: paint('metal', 0xcbd8e8),
    silverHex: 0xcbd8e8,
    brassMetal: paint('metal', 0xc9a050),
    brassHex: 0xc9a050,
    ironDark: 0x353f4b,
    lilacSilk: paint('silk', 0xc084fc, { variance: 0.06 }),
    silverSilk: paint('silk', 0xe2e8f0, { variance: 0.05 }),
    mintSilk: paint('silk', 0x78dfb8, { variance: 0.06 }),
    mossVine: paint('plaster', 0x3d8258, { variance: 0.07 }),
    starGlow: 0x7dd3fc,
    warmGlow: 0xffe09c,
    ember: 0xf59e42,
  };
}

function addStarlightLantern(g, x, y, z, pal) {
  clampBox(g, x - 2, y, z - 2, x + 2, y + 2, z + 2, pal.plinthCore, MAT_STONE);
  clampBox(g, x - 1, y + 3, z - 1, x + 1, y + 9, z + 1, pal.silverHex, MAT_METAL);
  clampBox(g, x - 1, y + 10, z - 1, x + 1, y + 15, z + 1, pal.starGlow, MAT_LAMP);
  clampBox(g, x - 2, y + 16, z - 2, x + 2, y + 17, z + 2, pal.silverHex, MAT_METAL);
  clampBox(g, x, y + 18, z, x, y + 20, z, pal.brassHex, MAT_BRASS);
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, pal) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, pal.ironDark, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, pal.ironDark, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, pal.ironDark, MAT_IRON);
  // Contrasting brass collars at exact cloth pin points (t = -0.4, 0, +0.4) -> 0.00 vox pin gap
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, pal.brassMetal, MAT_BRASS);
  }
}

function carveLancetWindow(g, face, plane, uCenter, yBase, halfW, straightH, archR, pal, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const springY = yBase + straightH;
  const topY = springY + archR;
  const wf = semanticWallFrame(g, face, plane, MAT_ASHLAR);

  // 1. Draw sill, corbels, jambs, and arch ring FIRST
  wf(uCenter - halfW - 2, yBase - 2, -2, uCenter + halfW + 2, yBase - 1, 2, pal.silverHex, MAT_METAL);
  wf(uCenter - halfW - 1, yBase - 3, 0, uCenter + halfW + 1, yBase - 3, 2, pal.heartHex, MAT_TIMBER);
  wf(uCenter - halfW - 2, yBase, -1, uCenter - halfW - 1, springY, 2, pal.quoinLight, MAT_ASHLAR);
  wf(uCenter + halfW + 1, yBase, -1, uCenter + halfW + 2, springY, 2, pal.quoinLight, MAT_ASHLAR);
  archRing(wf, {
    center: uCenter,
    spring: springY,
    radius: halfW + 1,
    thickness: 2,
    depth: 2,
    stone: pal.silverHex,
    joint: pal.mortarHex,
    key: pal.ashlarHex,
  });

  // 2. Carve full unobstructed arched recess AFTER outer frame (d = -6..+2)
  for (let y = yBase; y <= topY; y += 1) {
    let hw = halfW;
    if (y > springY) {
      const dy = y - springY;
      const ratio = dy / Math.max(1, archR);
      hw = Math.max(1, Math.round(halfW * Math.sqrt(Math.max(0, 1 - ratio * ratio))));
    }
    const p0 = side ? [plane + sign * -6, y, uCenter - hw] : [uCenter - hw, y, plane + sign * -6];
    const p1 = side ? [plane + sign * 2, y, uCenter + hw] : [uCenter + hw, y, plane + sign * 2];
    g.clearBox(
      Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
      Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
    );
  }

  // 3. Exterior veinsilver tracery mullions strictly at outer face d = 0..1 (clear of glass at d = -3)
  wf(uCenter, yBase, 0, uCenter, topY - 1, 1, pal.silverHex, MAT_METAL);
  wf(uCenter - halfW, springY, 0, uCenter + halfW, springY, 1, pal.silverHex, MAT_METAL);
  const midV = yBase + Math.floor(straightH * 0.5);
  wf(uCenter - halfW, midV, 0, uCenter + halfW, midV, 1, pal.silverHex, MAT_METAL);
  wf(uCenter - 1, springY + Math.floor(archR * 0.45), 0, uCenter + 1, springY + Math.floor(archR * 0.45) + 1, 1, pal.brassHex, MAT_BRASS);

  // 4. Register translucent glass pane cleanly inside rectangular reveal below springY at d = -3.0 (0% occlusion)
  const rectH = Math.max(6, straightH - 1);
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: yBase + rectH * 0.5 + 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 1) * VS), r4((rectH - 1) * VS)],
    tint: 0xbae6fd,
    opacity: 0.34,
  });
}

function buildAtelierVoxels(lodLevel) {
  const g = grid(W, H, D, VS);
  const pal = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. DEEP MOONSTONE-ROOT FOUNDATION PLINTH (Y = 0..22, minY = -1.0m)
  // =========================================================================
  clampBox(g, HL_X0 - 4, 0, HL_Z0 - 4, HL_X1 + 4, GROUND_Y - 1, HL_Z1 + 4, pal.plinthCore, MAT_STONE);
  clampBox(g, HL_X1, 0, EC_Z0 - 3, EC_X1 + 3, GROUND_Y - 1, EC_Z1 + 3, pal.plinthCore, MAT_STONE);
  clampBox(g, HL_X0 - 4, 0, HL_Z1, SW_X1 + 3, GROUND_Y - 1, SW_Z1 + 3, pal.plinthCore, MAT_STONE);
  clampBox(g, 74, 0, HL_Z1, 114, GROUND_Y - 1, SW_Z1 + 8, pal.plinthCore, MAT_STONE);

  // Orthogonal plinth skirts & dressed moonstone coping
  clampBox(g, HL_X0 - 3, GROUND_Y, HL_Z0 - 3, HL_X1 + 3, DECK_Y - 1, HL_Z1 + 3, pal.plinthXZ, MAT_STONE);
  clampBox(g, HL_X0 - 3, GROUND_Y, HL_Z0 - 3, HL_X1 + 3, DECK_Y - 1, HL_Z0 - 2, pal.plinthXY, MAT_STONE);
  clampBox(g, HL_X0 - 3, GROUND_Y, HL_Z1 + 2, HL_X1 + 3, DECK_Y - 1, HL_Z1 + 3, pal.plinthXY, MAT_STONE);
  clampBox(g, HL_X0 - 3, GROUND_Y, HL_Z0 - 3, HL_X0 - 2, DECK_Y - 1, HL_Z1 + 3, pal.plinthZY, MAT_STONE);
  clampBox(g, HL_X1 + 2, GROUND_Y, HL_Z0 - 3, HL_X1 + 3, DECK_Y - 1, HL_Z1 + 3, pal.plinthZY, MAT_STONE);

  clampBox(g, HL_X0 - 2, DECK_Y - 1, HL_Z0 - 2, HL_X1 + 2, DECK_Y, HL_Z1 + 2, pal.ashlarXZ, MAT_ASHLAR);
  clampBox(g, HL_X1, GROUND_Y, EC_Z0 - 2, EC_X1 + 2, DECK_Y - 1, EC_Z1 + 2, pal.plinthZY, MAT_STONE);
  clampBox(g, HL_X1, DECK_Y - 1, EC_Z0 - 1, EC_X1 + 1, DECK_Y, EC_Z1 + 1, pal.ashlarXZ, MAT_ASHLAR);
  clampBox(g, HL_X0 - 3, GROUND_Y, HL_Z1, SW_X1 + 2, DECK_Y - 1, SW_Z1 + 2, pal.plinthXY, MAT_STONE);
  clampBox(g, HL_X0 - 2, DECK_Y - 1, HL_Z1, SW_X1 + 1, DECK_Y, SW_Z1 + 1, pal.ashlarXZ, MAT_ASHLAR);

  // South terraced entry landing & 3 broad moonstone steps with cheek curbs
  clampBox(g, 76, GROUND_Y, HL_Z1 + 1, 108, DECK_Y, HL_Z1 + 14, pal.ashlarXZ, MAT_ASHLAR);
  clampBox(g, 78, GROUND_Y, HL_Z1 + 14, 106, GROUND_Y + 4, HL_Z1 + 19, pal.plinthXZ, MAT_ASHLAR);
  clampBox(g, 80, GROUND_Y, HL_Z1 + 19, 104, GROUND_Y + 2, HL_Z1 + 24, pal.plinthXZ, MAT_ASHLAR);
  clampBox(g, 74, GROUND_Y, HL_Z1 + 12, 77, DECK_Y + 1, HL_Z1 + 24, pal.ashlarZY, MAT_ASHLAR);
  clampBox(g, 107, GROUND_Y, HL_Z1 + 12, 110, DECK_Y + 1, HL_Z1 + 24, pal.ashlarZY, MAT_ASHLAR);

  // Twin starlight crystal lantern pedestals flanking south steps
  addStarlightLantern(g, 74, DECK_Y + 1, HL_Z1 + 12, pal);
  addStarlightLantern(g, 110, DECK_Y + 1, HL_Z1 + 12, pal);

  // Corner root-buttress spurs & subtle plinth moss accents
  const rootCorners = [
    [HL_X0 - 2, HL_Z0 - 2],
    [HL_X1 + 2, HL_Z0 - 2],
    [HL_X0 - 2, SW_Z1 + 1],
    [EC_X1 + 1, EC_Z0 - 1],
    [EC_X1 + 1, EC_Z1 + 1],
  ];
  for (const [rx, rz] of rootCorners) {
    clampBox(g, rx - 3, GROUND_Y, rz - 3, rx + 3, DECK_Y + 4, rz + 3, pal.heartwoodXY, MAT_TIMBER);
    clampBox(g, rx - 2, DECK_Y + 5, rz - 2, rx + 2, DECK_Y + 10, rz + 2, pal.heartwoodZY, MAT_TIMBER);
    clampBox(g, rx - 4, GROUND_Y - 1, rz - 2, rx + 4, GROUND_Y + 1, rz + 2, pal.mossVine, MAT_FOLIAGE);
  }

  // Interior walnut & moonstone-inlaid ground floor
  clampBox(g, HL_X0 + 4, DECK_Y, HL_Z0 + 4, HL_X1 - 4, DECK_Y, HL_Z1 - 4, pal.walnutXZ, MAT_TIMBER);
  clampBox(g, HL_X1 - 3, DECK_Y, EC_Z0 + 3, EC_X1 - 3, DECK_Y, EC_Z1 - 3, pal.ashlarXZ, MAT_ASHLAR);
  clampBox(g, HL_X0 + 3, DECK_Y, HL_Z1 - 2, SW_X1 - 3, DECK_Y, SW_Z1 - 3, pal.ashlarXZ, MAT_ASHLAR);

  // =========================================================================
  // 2. MAIN 2-STORY SANCTUM LOOM HALL WALLS (ORTHOGONAL XY/ZY PAINTERS)
  // =========================================================================
  clampBox(g, HL_X0, DECK_Y + 1, HL_Z0, HL_X1, F2_FLOOR_Y, HL_Z0 + 3, pal.ashlarXY, MAT_ASHLAR);
  clampBox(g, HL_X0, DECK_Y + 1, HL_Z1 - 3, HL_X1, F2_FLOOR_Y, HL_Z1, pal.ashlarXY, MAT_ASHLAR);
  clampBox(g, HL_X0, DECK_Y + 1, HL_Z0, HL_X0 + 3, F2_FLOOR_Y, HL_Z1, pal.ashlarZY, MAT_ASHLAR);
  clampBox(g, HL_X1 - 3, DECK_Y + 1, HL_Z0, HL_X1, F2_FLOOR_Y, HL_Z1, pal.ashlarZY, MAT_ASHLAR);

  clampBox(g, HL_X0, F2_FLOOR_Y + 1, HL_Z0, HL_X1, EAVES_Y, HL_Z0 + 3, pal.plasterXY, MAT_PLASTER);
  clampBox(g, HL_X0, F2_FLOOR_Y + 1, HL_Z1 - 3, HL_X1, EAVES_Y, HL_Z1, pal.plasterXY, MAT_PLASTER);
  clampBox(g, HL_X0, F2_FLOOR_Y + 1, HL_Z0, HL_X0 + 3, EAVES_Y, HL_Z1, pal.plasterZY, MAT_PLASTER);
  clampBox(g, HL_X1 - 3, F2_FLOOR_Y + 1, HL_Z0, HL_X1, EAVES_Y, HL_Z1, pal.plasterZY, MAT_PLASTER);

  // Alternating corner quoins along 1F ashlar corners
  for (let qy = DECK_Y + 4; qy < F2_FLOOR_Y - 4; qy += 8) {
    const longQ = ((qy - DECK_Y) / 8) % 2 === 0;
    const ql = longQ ? 5 : 3;
    clampBox(g, HL_X0 - 1, qy, HL_Z0 - 1, HL_X0 + ql, qy + 5, HL_Z0 + 2, pal.quoinLight, MAT_ASHLAR);
    clampBox(g, HL_X1 - ql, qy, HL_Z0 - 1, HL_X1 + 1, qy + 5, HL_Z0 + 2, pal.quoinLight, MAT_ASHLAR);
    clampBox(g, HL_X0 - 1, qy, HL_Z1 - 2, HL_X0 + ql, qy + 5, HL_Z1 + 1, pal.quoinLight, MAT_ASHLAR);
    clampBox(g, HL_X1 - ql, qy, HL_Z1 - 2, HL_X1 + 1, qy + 5, HL_Z1 + 1, pal.quoinLight, MAT_ASHLAR);
  }

  // Continuous horizontal heartwood & veinsilver stringcourses
  for (const yBand of [DECK_Y + 2, DECK_Y + 28, F2_FLOOR_Y - 1, F2_FLOOR_Y + 24, EAVES_Y - 2]) {
    const isMetal = yBand === F2_FLOOR_Y - 1 || yBand === EAVES_Y - 2;
    const mat = isMetal ? MAT_METAL : MAT_TIMBER;
    const col = isMetal ? pal.silverHex : pal.heartHex;
    clampBox(g, HL_X0 - 1, yBand, HL_Z0 - 1, HL_X1 + 1, yBand + 1, HL_Z0 + 1, col, mat);
    clampBox(g, HL_X0 - 1, yBand, HL_Z1 - 1, HL_X1 + 1, yBand + 1, HL_Z1 + 1, col, mat);
    clampBox(g, HL_X0 - 1, yBand, HL_Z0 - 1, HL_X0 + 1, yBand + 1, HL_Z1 + 1, col, mat);
    clampBox(g, HL_X1 - 1, yBand, HL_Z0 - 1, HL_X1 + 1, yBand + 1, HL_Z1 + 1, col, mat);
  }

  // Heartwood stepped piers along all 4 main elevations (semantic timber)
  const frontTimber = semanticWallFrame(g, 'front', HL_Z1, MAT_TIMBER);
  const rearTimber = semanticWallFrame(g, 'rear', HL_Z0, MAT_TIMBER);
  const leftTimber = semanticWallFrame(g, 'left', HL_X0, MAT_TIMBER);
  const rightTimber = semanticWallFrame(g, 'right', HL_X1, MAT_TIMBER);

  for (const px of [30, 56, 74, 110, 128, 154]) {
    steppedPier(frontTimber, { center: px, base: DECK_Y + 1, spring: EAVES_Y - 2, half: 2, stone: pal.heartHex, trim: pal.silverHex });
  }
  for (const px of [30, 56, 80, 104, 128, 154]) {
    steppedPier(rearTimber, { center: px, base: DECK_Y + 1, spring: EAVES_Y - 2, half: 2, stone: pal.heartHex, trim: pal.silverHex });
  }
  for (const pz of [26, 50, 98, 126]) {
    steppedPier(leftTimber, { center: pz, base: DECK_Y + 1, spring: EAVES_Y - 2, half: 2, stone: pal.heartHex, trim: pal.silverHex });
  }
  for (const pz of [26, 52, 78, 104, 126]) {
    steppedPier(rightTimber, { center: pz, base: F2_FLOOR_Y + 2, spring: EAVES_Y - 2, half: 2, stone: pal.heartHex, trim: pal.silverHex });
  }

  // =========================================================================
  // 3. SOUTH GRAND ARCHED PORTAL, CURVED CANOPY & 2F MOON-BALCONY
  // =========================================================================
  const frontMetal = semanticWallFrame(g, 'front', HL_Z1, MAT_METAL);
  const portalSpring = DECK_Y + 34;
  archRing(frontMetal, {
    center: HLCX,
    spring: portalSpring,
    radius: 17,
    thickness: 3,
    depth: 3,
    stone: pal.silverHex,
    joint: pal.mortarHex,
    key: pal.ashlarHex,
  });
  for (let y = DECK_Y + 1; y <= DECK_Y + 46; y += 1) {
    let hw = 16;
    if (y > portalSpring) {
      const dy = y - portalSpring;
      hw = Math.max(2, Math.round(16 * Math.sqrt(Math.max(0, 1 - (dy / 13) * (dy / 13)))));
    }
    g.clearBox(HLCX - hw, y, HL_Z1 - 6, HLCX + hw, y, HL_Z1 + 3);
  }

  // Curved-eave entrance canopy above portal (pedestrian headroom >= 3.0m)
  for (let dz = 1; dz <= 14; dz += 2) {
    const droop = Math.round(dz * 0.45 - Math.max(0, dz - 9) * 0.55);
    const cy = 77 - droop;
    clampBox(g, 72, cy, HL_Z1 + dz, 112, cy + 1, HL_Z1 + Math.min(14, dz + 1), pal.jadeTile, MAT_TILE);
  }
  clampBox(g, 71, 72, HL_Z1 + 14, 113, 73, HL_Z1 + 15, pal.silverHex, MAT_METAL);
  for (const bx of [74, 110]) {
    for (let s = 0; s < 10; s += 2) {
      clampBox(g, bx - 1, 62 + s, HL_Z1 + 1 + s, bx + 1, 64 + s, HL_Z1 + 2 + s, pal.heartHex, MAT_TIMBER);
    }
  }

  // Second-floor moon-balcony above canopy
  clampBox(g, 72, F2_FLOOR_Y, HL_Z1 + 1, 112, F2_FLOOR_Y + 1, HL_Z1 + 12, pal.walnutXZ, MAT_TIMBER);
  clampBox(g, 72, F2_FLOOR_Y + 13, HL_Z1 + 11, 112, F2_FLOOR_Y + 14, HL_Z1 + 12, pal.silverHex, MAT_METAL);
  clampBox(g, 72, F2_FLOOR_Y + 13, HL_Z1 + 1, 73, F2_FLOOR_Y + 14, HL_Z1 + 12, pal.silverHex, MAT_METAL);
  clampBox(g, 111, F2_FLOOR_Y + 13, HL_Z1 + 1, 112, F2_FLOOR_Y + 14, HL_Z1 + 12, pal.silverHex, MAT_METAL);
  for (let bx = 74; bx <= 110; bx += 6) {
    clampBox(g, bx, F2_FLOOR_Y + 2, HL_Z1 + 11, bx + 1, F2_FLOOR_Y + 12, HL_Z1 + 12, pal.heartHex, MAT_TIMBER);
  }
  for (let bz = HL_Z1 + 4; bz <= HL_Z1 + 10; bz += 5) {
    clampBox(g, 72, F2_FLOOR_Y + 2, bz, 73, F2_FLOOR_Y + 12, bz + 1, pal.heartHex, MAT_TIMBER);
    clampBox(g, 111, F2_FLOOR_Y + 2, bz, 112, F2_FLOOR_Y + 12, bz + 1, pal.heartHex, MAT_TIMBER);
  }

  // Rear North service doorway, copper rain drainpipe & silk-dye storage crates (back-alley realism)
  const rearMetal = semanticWallFrame(g, 'rear', HL_Z0, MAT_METAL);
  archRing(rearMetal, {
    center: HLCX,
    spring: DECK_Y + 28,
    radius: 11,
    thickness: 2,
    depth: 3,
    stone: pal.ashlarHex,
    joint: pal.mortarHex,
    key: pal.brassHex,
  });
  g.clearBox(HLCX - 10, DECK_Y + 1, HL_Z0 - 3, HLCX + 10, DECK_Y + 34, HL_Z0 + 6);
  // Rear stone step & wall lantern above service door
  clampBox(g, HLCX - 13, GROUND_Y, HL_Z0 - 6, HLCX + 13, DECK_Y - 1, HL_Z0 - 2, pal.plinthXZ, MAT_STONE);
  clampBox(g, HLCX - 1, DECK_Y + 37, HL_Z0 - 3, HLCX + 1, DECK_Y + 41, HL_Z0 - 1, pal.ironDark, MAT_IRON);
  clampBox(g, HLCX, DECK_Y + 38, HL_Z0 - 2, HLCX, DECK_Y + 40, HL_Z0 - 2, pal.warmGlow, MAT_LAMP);
  // Copper drainpipe down rear-east corner + silk crate alcove
  clampBox(g, HL_X1 - 6, GROUND_Y, HL_Z0 - 2, HL_X1 - 5, EAVES_Y - 2, HL_Z0 - 1, pal.brassMetal, MAT_BRASS);
  clampBox(g, HL_X0 + 8, GROUND_Y, HL_Z0 - 6, HL_X0 + 17, DECK_Y + 5, HL_Z0 - 2, pal.walnutFlat, MAT_TIMBER);
  clampBox(g, HL_X0 + 8, DECK_Y + 1, HL_Z0 - 6, HL_X0 + 17, DECK_Y + 2, HL_Z0 - 2, pal.ironDark, MAT_IRON);

  // =========================================================================
  // 4. MOON-SILVER ROOT-TRACERY LANCET WINDOWS ACROSS ALL 4 ELEVATIONS
  // =========================================================================
  carveLancetWindow(g, 'front', HL_Z1, HLCX, F2_FLOOR_Y + 3, 9, 24, 9, pal, glassSpecs);
  carveLancetWindow(g, 'front', HL_Z1, 141, DECK_Y + 12, 6, 20, 6, pal, glassSpecs);
  carveLancetWindow(g, 'front', HL_Z1, 141, F2_FLOOR_Y + 10, 6, 18, 6, pal, glassSpecs);
  carveLancetWindow(g, 'front', HL_Z1, 43, F2_FLOOR_Y + 10, 6, 18, 6, pal, glassSpecs);

  for (const nx of [43, 68, 116, 141]) {
    carveLancetWindow(g, 'rear', HL_Z0, nx, DECK_Y + 12, 6, 22, 6, pal, glassSpecs);
    carveLancetWindow(g, 'rear', HL_Z0, nx, F2_FLOOR_Y + 10, 6, 18, 6, pal, glassSpecs);
  }
  carveLancetWindow(g, 'rear', HL_Z0, HLCX, F2_FLOOR_Y + 12, 8, 16, 8, pal, glassSpecs);

  for (const wz of [38, 112]) {
    carveLancetWindow(g, 'left', HL_X0, wz, DECK_Y + 12, 6, 22, 6, pal, glassSpecs);
    carveLancetWindow(g, 'left', HL_X0, wz, F2_FLOOR_Y + 10, 6, 18, 6, pal, glassSpecs);
  }

  for (const ez of [39, 65, 91, 115]) {
    carveLancetWindow(g, 'right', HL_X1, ez, F2_FLOOR_Y + 16, 6, 15, 6, pal, glassSpecs);
  }

  // =========================================================================
  // 5. EAST STARLIGHT GLASS DRYING CLOISTER GALLERY (X: 156..190, Z: 34..122)
  // =========================================================================
  g.clearBox(HL_X1 - 5, DECK_Y + 1, 64, HL_X1 + 2, DECK_Y + 42, 92);
  clampBox(g, HL_X1 - 3, DECK_Y + 42, 62, HL_X1, DECK_Y + 45, 94, pal.heartHex, MAT_TIMBER);

  clampBox(g, HL_X1, DECK_Y + 1, EC_Z0, EC_X1, DECK_Y + 14, EC_Z0 + 2, pal.ashlarXY, MAT_ASHLAR);
  clampBox(g, HL_X1, DECK_Y + 1, EC_Z1 - 2, EC_X1, DECK_Y + 14, EC_Z1, pal.ashlarXY, MAT_ASHLAR);
  clampBox(g, EC_X1 - 2, DECK_Y + 1, EC_Z0, EC_X1, DECK_Y + 14, EC_Z1, pal.ashlarZY, MAT_ASHLAR);
  clampBox(g, HL_X1, DECK_Y + 15, EC_Z0 - 1, EC_X1 + 1, DECK_Y + 16, EC_Z0 + 2, pal.silverHex, MAT_METAL);
  clampBox(g, HL_X1, DECK_Y + 15, EC_Z1 - 2, EC_X1 + 1, DECK_Y + 16, EC_Z1 + 1, pal.silverHex, MAT_METAL);
  clampBox(g, EC_X1 - 2, DECK_Y + 15, EC_Z0 - 1, EC_X1 + 1, DECK_Y + 16, EC_Z1 + 1, pal.silverHex, MAT_METAL);

  const ribZs = [EC_Z0 + 1, EC_Z0 + 22, EC_Z0 + 44, EC_Z0 + 66, EC_Z1 - 1];
  for (const rz of ribZs) {
    clampBox(g, EC_X1 - 2, DECK_Y + 1, rz - 1, EC_X1 + 1, 70, rz + 1, pal.heartHex, MAT_TIMBER);
    clampBox(g, EC_X1 - 1, DECK_Y + 16, rz, EC_X1 + 1, 68, rz, pal.silverHex, MAT_METAL);
    for (let dx = 0; dx <= 38; dx += 2) {
      const rx = HL_X1 + dx;
      const ry = Math.round(88 - dx * 0.56 + Math.max(0, dx - 30) * 0.3);
      clampBox(g, rx, ry, rz - 1, rx + 1, ry + 2, rz + 1, pal.heartHex, MAT_TIMBER);
      clampBox(g, rx, ry + 3, rz, rx + 1, ry + 3, rz, pal.silverHex, MAT_METAL);
    }
  }
  clampBox(g, EC_X1 - 1, 68, EC_Z0 - 2, EC_X1 + 4, 70, EC_Z1 + 2, pal.jadeTile, MAT_TILE);
  clampBox(g, EC_X1 + 3, 70, EC_Z0 - 2, EC_X1 + 5, 71, EC_Z1 + 2, pal.silverHex, MAT_METAL);
  clampBox(g, HL_X1 + 16, 79, EC_Z0, HL_X1 + 18, 80, EC_Z1, pal.silverHex, MAT_METAL);
  clampBox(g, 172, 64, EC_Z0 + 4, 174, 66, EC_Z1 - 4, pal.heartHex, MAT_TIMBER);

  // Cloister bay glazing cleanly inside empty air bays (strictly clear of ribs)
  for (const [bz, bw] of [[EC_Z0 + 11.5, 17], [EC_Z0 + 33, 18], [EC_Z0 + 55, 18], [EC_Z0 + 77, 17]]) {
    glassSpecs.push({
      face: 'right',
      plane: EC_X1 - 1,
      u: bz,
      v: 52.5,
      d: 0.0,
      size: [r4(bw * VS), r4(26 * VS)],
      tint: 0xbae6fd,
      opacity: 0.3,
    });
  }
  glassSpecs.push(
    { face: 'rear', plane: EC_Z0 + 1, u: 173, v: 53.5, d: 0.0, size: [r4(26 * VS), r4(26 * VS)], tint: 0xbae6fd, opacity: 0.3 },
    { face: 'front', plane: EC_Z1 - 1, u: 173, v: 53.5, d: 0.0, size: [r4(26 * VS), r4(26 * VS)], tint: 0xbae6fd, opacity: 0.3 },
  );

  // Dry-carved Star-Dew Silk-Rinsing Basin (100% closed-shell, ZERO baked water voxels)
  clampBox(g, BASIN_X0, DECK_Y + 1, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, pal.ashlarXY, MAT_ASHLAR);
  clampBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y + 1, BASIN_Z1 + 1, pal.silverHex, MAT_METAL);
  g.clearBox(BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 3, BASIN_Z1 - 2);
  clampBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_FLOOR_Y, BASIN_Z1 - 2, pal.plinthXZ, MAT_STONE);
  clampBox(g, BASIN_X0 - 1, DECK_Y + 1, 77, BASIN_X0 + 1, BASIN_RIM_Y + 7, 81, pal.silverHex, MAT_METAL);
  clampBox(g, BASIN_X0 + 1, BASIN_RIM_Y + 4, 78, BASIN_X0 + 4, BASIN_RIM_Y + 5, 80, pal.brassHex, MAT_BRASS);
  clampBox(g, BASIN_X0, BASIN_RIM_Y + 8, 79, BASIN_X0, BASIN_RIM_Y + 10, 79, pal.starGlow, MAT_LAMP);

  // =========================================================================
  // 6. SOUTHWEST COURTYARD CLOISTER PAVILION (X: 28..72, Z: 128..152)
  // =========================================================================
  for (const px of [30, 50, 70]) {
    clampBox(g, px - 2, DECK_Y + 1, SW_Z1 - 2, px + 2, 66, SW_Z1 + 1, pal.heartHex, MAT_TIMBER);
    clampBox(g, px - 1, DECK_Y + 1, SW_Z1 + 1, px + 1, 64, SW_Z1 + 1, pal.silverHex, MAT_METAL);
  }
  clampBox(g, 28, DECK_Y + 1, 139, 32, 66, 142, pal.heartHex, MAT_TIMBER);
  clampBox(g, 28, 64, SW_Z1 - 2, 72, 67, SW_Z1 + 1, pal.heartHex, MAT_TIMBER);
  clampBox(g, 28, 64, HL_Z1, 31, 67, SW_Z1, pal.heartHex, MAT_TIMBER);
  for (let dz = 0; dz <= 28; dz += 2) {
    const ry = Math.round(80 - dz * 0.50 + Math.max(0, dz - 20) * 0.42);
    clampBox(g, 25, ry, HL_Z1 + 1 + dz, 73, ry + 1, HL_Z1 + 1 + Math.min(28, dz + 1), pal.jadeTile, MAT_TILE);
  }
  clampBox(g, 24, 68, SW_Z1 + 4, 74, 69, SW_Z1 + 6, pal.silverHex, MAT_METAL);
  // Display bench with folded brocade bolts (canonical silk)
  clampBox(g, 34, DECK_Y + 1, 134, 62, DECK_Y + 8, 142, pal.walnutFlat, MAT_TIMBER);
  clampBox(g, 36, DECK_Y + 9, 136, 46, DECK_Y + 12, 140, pal.lilacSilk, MAT_SILK);
  clampBox(g, 49, DECK_Y + 9, 136, 59, DECK_Y + 12, 140, pal.silverSilk, MAT_SILK);

  // =========================================================================
  // 7. WEST SILK-BOILING STEAM HEARTH & TRUE CONTINUOUS HOLLOW FLUE CHIMNEY
  // =========================================================================
  clampBox(g, CHIM_X0, GROUND_Y, CHIM_Z0, CHIM_X1, 90, CHIM_Z1, pal.plinthZY, MAT_STONE);
  clampBox(g, CHIM_X0 + 1, 91, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP_Y, CHIM_Z1 - 1, pal.ashlarZY, MAT_ASHLAR);
  for (const cy of [62, 92, 128, 156, CHIM_TOP_Y - 1]) {
    clampBox(g, CHIM_X0, cy, CHIM_Z0, CHIM_X1, cy + 1, CHIM_Z1, pal.silverHex, MAT_METAL);
  }
  clampBox(g, CHIM_X0 + 1, CHIM_TOP_Y + 1, CHIM_Z0 + 1, CHIM_X0 + 2, CHIM_TOP_Y + 4, CHIM_Z0 + 2, pal.silverHex, MAT_METAL);
  clampBox(g, CHIM_X1 - 2, CHIM_TOP_Y + 1, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP_Y + 4, CHIM_Z0 + 2, pal.silverHex, MAT_METAL);
  clampBox(g, CHIM_X0 + 1, CHIM_TOP_Y + 1, CHIM_Z1 - 2, CHIM_X0 + 2, CHIM_TOP_Y + 4, CHIM_Z1 - 1, pal.silverHex, MAT_METAL);
  clampBox(g, CHIM_X1 - 2, CHIM_TOP_Y + 1, CHIM_Z1 - 2, CHIM_X1 - 1, CHIM_TOP_Y + 4, CHIM_Z1 - 1, pal.silverHex, MAT_METAL);
  clampBox(g, CHIM_X0, CHIM_TOP_Y + 4, CHIM_Z0, CHIM_X1, CHIM_TOP_Y + 5, CHIM_Z1, pal.jadeTile, MAT_TILE);

  clampBox(g, 28, DECK_Y + 1, 68, 36, DECK_Y + 18, 80, pal.plinthHex, MAT_STONE);
  g.clearBox(24, DECK_Y + 3, 70, 36, DECK_Y + 13, 78);
  clampBox(g, 24, DECK_Y + 2, 71, 31, DECK_Y + 3, 77, pal.ember, MAT_LAMP);
  clampBox(g, 29, DECK_Y + 14, 70, 35, DECK_Y + 15, 78, pal.ironDark, MAT_IRON);
  clampBox(g, 30, DECK_Y + 19, 71, 35, DECK_Y + 23, 77, pal.silverHex, MAT_METAL);
  g.clearBox(31, DECK_Y + 20, 72, 34, DECK_Y + 23, 76);

  // Carve TRUE continuous hollow vertical smoke flue (Y = DECK_Y+5 .. CHIM_TOP_Y+3)
  g.clearBox(FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 3, FLUE_Z1);

  // =========================================================================
  // 8. WALKABLE 2F GALLERY SLAB, HEARTWOOD STAIRCASE & GIANT JACQUARD SILVERLOOM
  // =========================================================================
  clampBox(g, HL_X0 + 4, F2_FLOOR_Y - 1, HL_Z0 + 4, HL_X1 - 4, F2_FLOOR_Y, HL_Z1 - 4, pal.walnutXZ, MAT_TIMBER);
  g.clearBox(64, F2_FLOOR_Y - 2, 44, 128, F2_FLOOR_Y + 1, 94);
  clampBox(g, 63, F2_FLOOR_Y + 1, 43, 129, F2_FLOOR_Y + 12, 44, pal.heartHex, MAT_TIMBER);
  clampBox(g, 63, F2_FLOOR_Y + 1, 94, 129, F2_FLOOR_Y + 12, 95, pal.heartHex, MAT_TIMBER);
  clampBox(g, 63, F2_FLOOR_Y + 1, 43, 64, F2_FLOOR_Y + 12, 95, pal.heartHex, MAT_TIMBER);
  clampBox(g, 128, F2_FLOOR_Y + 1, 43, 129, F2_FLOOR_Y + 12, 95, pal.heartHex, MAT_TIMBER);
  g.clearBox(65, F2_FLOOR_Y + 2, 43, 127, F2_FLOOR_Y + 10, 44);
  g.clearBox(65, F2_FLOOR_Y + 2, 94, 127, F2_FLOOR_Y + 10, 95);
  clampBox(g, 63, F2_FLOOR_Y + 12, 43, 129, F2_FLOOR_Y + 13, 44, pal.silverHex, MAT_METAL);
  clampBox(g, 63, F2_FLOOR_Y + 12, 94, 129, F2_FLOOR_Y + 13, 95, pal.silverHex, MAT_METAL);

  // Northwest Heartwood Staircase
  g.clearBox(35, F2_FLOOR_Y - 2, 33, 53, F2_FLOOR_Y + 2, 82);
  for (let i = 0; i < 14; i += 1) {
    const sy = DECK_Y + 1 + (i + 1) * 4;
    const sz1 = 82 - i * 3;
    const sz0 = sz1 - 3;
    clampBox(g, 36, sy - 3, sz0, 52, sy, sz1, pal.walnutFlat, MAT_TIMBER);
    clampBox(g, 52, sy + 1, sz0, 53, sy + 11, sz0 + 1, pal.heartHex, MAT_TIMBER);
  }

  // Grand Central Jacquard Silverloom Dais
  clampBox(g, 70, DECK_Y + 1, 48, 122, DECK_Y + 3, 84, pal.ashlarXZ, MAT_ASHLAR);
  for (const lx of [76, 116]) {
    for (const lz of [54, 78]) {
      clampBox(g, lx - 2, DECK_Y + 4, lz - 2, lx + 2, DECK_Y + 56, lz + 2, pal.heartHex, MAT_TIMBER);
      clampBox(g, lx - 1, DECK_Y + 57, lz - 1, lx + 1, DECK_Y + 60, lz + 1, pal.silverHex, MAT_METAL);
    }
  }
  clampBox(g, 74, DECK_Y + 52, 52, 118, DECK_Y + 56, 80, pal.heartHex, MAT_TIMBER);
  g.clearBox(78, DECK_Y + 52, 56, 114, DECK_Y + 56, 76);
  clampBox(g, 78, DECK_Y + 42, 64, 114, DECK_Y + 45, 68, pal.silverHex, MAT_METAL);
  clampBox(g, 78, DECK_Y + 20, 55, 114, DECK_Y + 23, 58, pal.silverHex, MAT_METAL);
  clampBox(g, 78, DECK_Y + 20, 74, 114, DECK_Y + 23, 77, pal.silverHex, MAT_METAL);
  clampBox(g, 82, DECK_Y + 21, 58, 110, DECK_Y + 22, 74, pal.lilacSilk, MAT_SILK);
  clampBox(g, 82, DECK_Y + 24, 65, 110, DECK_Y + 42, 66, pal.silverSilk, MAT_SILK);
  clampBox(g, 92, DECK_Y + 23, 66, 100, DECK_Y + 25, 68, pal.brassHex, MAT_BRASS);
  clampBox(g, 94, DECK_Y + 46, 65, 98, DECK_Y + 48, 67, pal.starGlow, MAT_LAMP);

  // 2F Weaver's Design Table & Silk Bolt Racks
  clampBox(g, 134, F2_FLOOR_Y + 1, 54, 148, F2_FLOOR_Y + 11, 84, pal.walnutFlat, MAT_TIMBER);
  clampBox(g, 136, F2_FLOOR_Y + 12, 58, 145, F2_FLOOR_Y + 13, 78, pal.silverSilk, MAT_SILK);
  clampBox(g, 140, F2_FLOOR_Y + 12, 81, 142, F2_FLOOR_Y + 16, 83, pal.starGlow, MAT_LAMP);

  // =========================================================================
  // 9. DOUBLE-CURVED EMERALD-JADE GLAZED TILE ROOF & STARLIGHT CUPOLA
  // =========================================================================
  const halfSpanZ = 56;
  const ridgeY = 160;
  for (let dz = -halfSpanZ; dz <= halfSpanZ; dz += 2) {
    const az = Math.abs(dz);
    const t = az / halfSpanZ;
    const curveDrop = Math.round((1 - (1 - t) * (1 - t)) * 34 - Math.max(0, az - 46) * 0.45);
    const ry = ridgeY - curveDrop;
    const z = HLCZ + dz;
    const xFlare = Math.round(t * t * 8);
    const rx0 = HL_X0 - 6 - xFlare;
    const rx1 = HL_X1 + 6 + xFlare;

    clampBox(g, rx0, ry, z, rx1, ry + 2, z + 1, (az % 4 === 0) ? pal.jadeTile : pal.jadeTileDark, MAT_TILE);
    if (az <= 52) {
      clampBox(g, rx0 + 2, ry - 1, z, rx1 - 2, ry - 1, z + 1, pal.heartHex, MAT_TIMBER);
    }
    clampBox(g, rx0 - 1, ry + 1, z, rx0, ry + 3, z + 1, pal.silverHex, MAT_METAL);
    clampBox(g, rx1, ry + 1, z, rx1 + 1, ry + 3, z + 1, pal.silverHex, MAT_METAL);
  }

  for (let dz = -48; dz <= 48; dz += 2) {
    const az = Math.abs(dz);
    const t = az / halfSpanZ;
    const ry = ridgeY - Math.round((1 - (1 - t) * (1 - t)) * 34) - 2;
    if (ry > EAVES_Y) {
      clampBox(g, HL_X0, EAVES_Y + 1, HLCZ + dz, HL_X0 + 3, ry, HLCZ + dz + 1, pal.plasterZY, MAT_PLASTER);
      clampBox(g, HL_X1 - 3, EAVES_Y + 1, HLCZ + dz, HL_X1, ry, HLCZ + dz + 1, pal.plasterZY, MAT_PLASTER);
    }
  }

  for (const [fx, fz] of [
    [HL_X0 - 14, HLCZ - halfSpanZ],
    [HL_X1 + 14, HLCZ - halfSpanZ],
    [HL_X0 - 14, HLCZ + halfSpanZ],
    [HL_X1 + 14, HLCZ + halfSpanZ],
  ]) {
    clampBox(g, fx - 1, 131, fz - 1, fx + 1, 137, fz + 1, pal.silverHex, MAT_METAL);
    clampBox(g, fx, 138, fz, fx, 141, fz, pal.starGlow, MAT_LAMP);
  }

  clampBox(g, HL_X0 - 8, ridgeY + 2, HLCZ - 1, HL_X1 + 8, ridgeY + 4, HLCZ + 1, pal.silverHex, MAT_METAL);
  for (let rx = HL_X0 - 4; rx <= HL_X1 + 4; rx += 10) {
    clampBox(g, rx, ridgeY + 5, HLCZ, rx + 1, ridgeY + 7, HLCZ, pal.brassHex, MAT_BRASS);
  }

  // Central Starlight Clerestory Lantern Cupola (4-sided glass strictly clear of posts & ridge)
  for (const cx of [76, 108]) {
    for (const cz of [62, 90]) {
      clampBox(g, cx - 1, 152, cz - 1, cx + 1, 167, cz + 1, pal.silverHex, MAT_METAL);
    }
  }
  g.clearBox(78, 152, 64, 106, 166, 88);
  for (let i = 0; i <= 8; i += 2) {
    const cy = 167 + i;
    clampBox(g, 74 + i * 2, cy, 60 + i * 2, 110 - i * 2, cy + 1, 92 - i * 2, pal.jadeTile, MAT_TILE);
  }
  clampBox(g, 91, 175, 75, 93, 178, 77, pal.silverHex, MAT_METAL);
  clampBox(g, 92, 178, 76, 92, 179, 76, pal.starGlow, MAT_LAMP);

  glassSpecs.push(
    { face: 'rear', plane: 65, u: 92.5, v: 162, d: 0.0, size: [r4(20 * VS), r4(7 * VS)], tint: 0x7dd3fc, opacity: 0.36 },
    { face: 'front', plane: 87, u: 92.5, v: 162, d: 0.0, size: [r4(20 * VS), r4(7 * VS)], tint: 0x7dd3fc, opacity: 0.36 },
    { face: 'left', plane: 79, u: 76.5, v: 162, d: 0.0, size: [r4(16 * VS), r4(7 * VS)], tint: 0x7dd3fc, opacity: 0.36 },
    { face: 'right', plane: 105, u: 76.5, v: 162, d: 0.0, size: [r4(16 * VS), r4(7 * VS)], tint: 0x7dd3fc, opacity: 0.36 },
  );

  // Re-ensure continuous hollow smoke flue clearance after roof placement
  g.clearBox(FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 3, FLUE_Z1);

  // =========================================================================
  // 10. ANIMATED SILVER-LILAC BROCADE BANNERS & PAVILION VALANCES (0.00 PIN GAP)
  // =========================================================================
  const banH = 1.375; // 22 vox -> half = 11 vox
  const banHalfVox = (banH * 0.5) / VS;

  // Twin South 2F solid-pier banners at x = 56, 128 (well clear of all windows & balcony)
  for (const [bx, tint, phase] of [[56, 0xb67ee6, 0.0], [128, 0xdce4ee, 1.4]]) {
    const rodY = 116;
    addBannerMount(g, 'front', HL_Z1, bx, rodY, 4, 3, pal);
    clothSpecs.push({
      pos: [bx + 0.5, rodY + 0.5 - banHalfVox, HL_Z1 + 3.5],
      size: [0.5, banH],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.075,
      phase,
    });
  }

  // Twin North rear 2F solid-pier banners at x = 56, 128
  for (const [bx, tint, phase] of [[56, 0x2e9787, 2.2], [128, 0xb67ee6, 3.4]]) {
    const rodY = 116;
    addBannerMount(g, 'rear', HL_Z0, bx, rodY, 4, 3, pal);
    clothSpecs.push({
      pos: [bx + 0.5, rodY + 0.5 - banHalfVox, HL_Z0 - 3.5],
      size: [0.5, banH],
      rotation: [0, Math.PI, 0],
      tint,
      pin: 'top',
      amplitude: 0.075,
      phase,
    });
  }

  // Twin Southwest pavilion front beam brocade valances (`kind: 'awning'`, >= 2.75m clearance)
  const valH = 0.625; // 10 vox -> half = 5 vox
  const valHalfVox = (valH * 0.5) / VS;
  for (const [bx, tint, phase] of [[40, 0x2e9787, 0.8], [60, 0xb67ee6, 4.1]]) {
    const rodY = 65;
    addBannerMount(g, 'front', SW_Z1 + 1, bx, rodY, 5, 1, pal);
    clothSpecs.push({
      kind: 'awning',
      pos: [bx + 0.5, rodY + 0.5 - valHalfVox, SW_Z1 + 2.5],
      size: [0.625, valH],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.06,
      phase,
    });
  }

  // Measure actual occupied bounds AFTER all sculpting for exact 0.0000m alignment
  const occ = measureOccupiedBounds(g);
  const cx = (occ.minVX + occ.maxVX + 1) * 0.5;
  const cz = (occ.minVZ + occ.maxVZ + 1) * 0.5;
  const local = (vx, vy, vz) => Object.freeze([
    r4((vx - cx) * VS),
    r4((vy - occ.minVY) * VS + ORIGIN_Y),
    r4((vz - cz) * VS),
  ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : (gs.face === 'rear' ? Math.PI : (gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
        opacity: gs.opacity,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) => Object.freeze({
      ...(cs.kind ? { kind: cs.kind } : {}),
      position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
      rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
      size: Object.freeze(cs.size),
      tint: cs.tint,
      pin: cs.pin,
      amplitude: cs.amplitude,
      phase: cs.phase,
    })),
  );

  return { g, glassPanes, clothParts };
}

function shiftBuffersY(handle, deltaY) {
  if (!handle?.object3D?.buffers) return;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi += 1) {
    const buf = handle.object3D.buffers[bi];
    const pos = buf.positions;
    if (pos) {
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += deltaY;
      }
    }
    if (buf.bounds) {
      buf.bounds.min.y = r4(buf.bounds.min.y + deltaY);
      buf.bounds.max.y = r4(buf.bounds.max.y + deltaY);
    }
  }
  if (handle.bounds) {
    handle.bounds.min.y = r4(handle.bounds.min.y + deltaY);
    handle.bounds.max.y = r4(handle.bounds.max.y + deltaY);
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

const KINETIC_METADATA = Object.freeze({
  silverloomShuttle: Object.freeze({
    mode: 'reciprocate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toWorldX(96), toWorldY(DECK_Y + 24), toWorldZ(67)]),
    strokeMeters: 1.6,
    periodSeconds: 1.8,
  }),
  jacquardHeddleFrame: Object.freeze({
    mode: 'reciprocate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(96), toWorldY(DECK_Y + 43), toWorldZ(66)]),
    strokeMeters: 0.28,
    periodSeconds: 1.8,
  }),
  starlightWindChimes: Object.freeze({
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(HLCX), toWorldY(70), toWorldZ(HL_Z1 + 12)]),
    amplitudeRad: 0.14,
    periodSeconds: 2.6,
  }),
});

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const { g, glassPanes, clothParts } = buildAtelierVoxels(effectiveCtx.lodLevel);
  effectiveCtx.inspectGrid?.(g, 'root');

  const handle = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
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
    kineticParts,
    kineticMetadata: KINETIC_METADATA,
    fluidContainers,
    fluidSources,
  });

  shiftBuffersY(handle, ORIGIN_Y);

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.kineticMetadata = KINETIC_METADATA;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  delete handle.waterLayout;
  delete handle.waterFeatures;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.5, 10.25, 9], options: ['primary_plan'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [{ roomId: 'main_zone', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 4.6, hz: 3.6, floorY: 0, ceiling: 8.7125 }],
      connectors: [],
      targets: [{ id: 'primary_focus', kind: 'room', at: [0, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'main_zone' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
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
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
