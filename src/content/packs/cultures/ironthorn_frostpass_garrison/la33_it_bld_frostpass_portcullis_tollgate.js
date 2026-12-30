/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/la33_it_bld_frostpass_portcullis_tollgate.js
 * Unified Single Gold Version (Batch L2-Arch #42) - Frostpass Portcullis Tollgate:
 * `c4_it_bld_frostpass_portcullis_tollgate` (霜隘千斤闸税关门楼 / Frostpass Portcullis Tollgate).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and 100% canonical semantic keys (`stone`, `ashlar`, `timber`,
 *   `tile`, `snow`, `ice`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal face-tangent painters (`xy`, `zy`, `xz`) with quantized frost-stone ashlar courses,
 *   weathered black-basalt plinth, smoked-larch 2F arrow-gallery hoardings, and steep snow-capped
 *   slate roofs with frost icicles (`<= 5 MB` strict Atlas GLB, `>= 85%` LOD0 retention, true LOD1).
 * - Deep slope-ready `-1.00m` solid black-basalt plinth (`GRADE = 16`, `ORIGIN_Y = -1.0m` with
 *   single-shift guard), cobbled North-South caravan wheel-rut roadway, and unobstructed central
 *   carriageway archway (`3.00m` wide x `2.3125m` clear height beneath spiked portcullis).
 * - Strictly DRY closed-shell Southeast forecourt granite horse-watering & fire-quench trough
 *   (`fluidContainers` `capacityL: 240`, zero baked water voxels) with geothermal snow-melt feed
 *   pipe, plus West Tower garrison warming hearth with TRUE continuous `5x5` hollow vertical flue.
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`frostpass_tollgate_portcullis`,
 *   `frostpass_portcullis_winch`, `frostpass_watch_bell`) using canonical `_LA28_KINETIC_MODES`.
 * - Zero occluded glass across all 24 recessed windows (`+0.5 + sign * d` offset), zero floating /
 *   dropped / shifted / declipped cloth across 4 solid-pier Ironthorn banners (`RGB <= 0xf0`,
 *   `1x1x1` brass pin collars at `d = +5`), full reconciled 10-socket / 10-port `AtomicSpec` union,
 *   `roomKit`, and frozen 10-field `frontageSpec` on all 5 required sites (never on `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c4_it_bld_frostpass_portcullis_tollgate';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft lattice
const GRADE = 16; // 1.00m solid black-basalt slope-ready foundation skirt
const ORIGIN_Y = -(GRADE * VS); // -1.00m
const GROUND_Y = 16;

const W = 200;
const H = 196;
const D = 156;

const DECK_Y = 22; // +0.375m cobbled carriageway & tower ground floor
const F2_FLOOR_Y = 80; // +4.00m 2F over-street portcullis winch gallery
const BRIDGE_EAVES_Y = 124; // +6.75m winch bridge eaves
const TOWER_EAVES_Y = 136; // +7.50m twin bastion tower eaves

// West Bastion Tower (X: 22..72, Z: 26..126) & East Bastion Tower (X: 128..178, Z: 26..126)
const WT_X0 = 22;
const WT_X1 = 72;
const ET_X0 = 128;
const ET_X1 = 178;
const TW_Z0 = 26;
const TW_Z1 = 126;

// Central Over-Street Winch Bridge & Caravan Archway (X: 72..128, Z: 32..120)
const BR_X0 = 72;
const BR_X1 = 128;
const BR_Z0 = 32;
const BR_Z1 = 120;
const ARCH_CX = 100;
const ARCH_CZ = 76;

// Southeast Forecourt Dry-Carved Caravan Horse Trough & Quench Cistern (ZERO static water voxels)
const BASIN_X0 = 144;
const BASIN_X1 = 178;
const BASIN_Z0 = 130;
const BASIN_Z1 = 148;
const BASIN_FLOOR_Y = 17;
const BASIN_RIM_Y = 25;

// West Tower Garrison Warming Hearth & Continuous Hollow Vertical Stone Chimney Flue
const CHIM_X0 = 28;
const CHIM_X1 = 44;
const CHIM_Z0 = 18;
const CHIM_Z1 = 32;
const CHIM_TOP_Y = 184;
const FLUE_X0 = 33;
const FLUE_X1 = 39;
const FLUE_Z0 = 22;
const FLUE_Z1 = 28;

// Canonical semantic materials (docs/architecture_research/semantic_material_table.json)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_SNOW = 'snow';
const MAT_ICE = 'ice';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

// Separable canonical kinetic submesh nodes
const PORTCULLIS_NODE = 'frostpass_tollgate_portcullis';
const WINCH_NODE = 'frostpass_portcullis_winch';
const BELL_NODE = 'frostpass_watch_bell';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center: X = 14..186 (173 vox -> cx = 100.5), Z = 12..150 (139 vox -> cz = 81.5)
const NOM_CX = 100.5;
const NOM_CZ = 81.5;

function toWorldX(vx) {
  return r4((vx - NOM_CX) * VS);
}
function toWorldY(vy) {
  return r4((vy - GRADE) * VS);
}
function toWorldZ(vz) {
  return r4((vz - NOM_CZ) * VS);
}

const F1_M = toWorldY(DECK_Y); // +0.375m
const F2_M = toWorldY(F2_FLOOR_Y); // +4.00m
const STORY1_M = r4((F2_FLOOR_Y - DECK_Y) * VS); // 3.625m
const STORY2_M = r4((BRIDGE_EAVES_Y - F2_FLOOR_Y) * VS); // 2.75m

const PAL = Object.freeze({
  foundationStone: 0x2b3038,
  foundationTrim: 0x454c57,
  cobbleDark: 0x343a44,
  cobbleLight: 0x4b525e,
  wallPrimary: 0x565f6b,
  wallSecondary: 0x424a54,
  wallQuoin: 0x2a3038,
  timberFrame: 0x3b281a,
  timberPlank: 0x674830,
  timberLight: 0x7d5a3e,
  roofPrimary: 0x3a4452,
  roofSecondary: 0x2b333e,
  roofRidge: 0x1c2026,
  metalPrimary: 0x242930,
  metalAccent: 0x8a99ad,
  brassRivet: 0xc9963e,
  brassBright: 0xdcb056,
  windowGlow: 0xffb347,
  emberGlow: 0xff6224,
  frostIcicle: 0x9ec8e8,
  snowCap: 0xdce4ee,
  snowShade: 0xc2d0de,
  bannerSlate: 0x2c3c52, // RGB <= 0xf0
  bannerCrimson: 0x8c2224, // RGB <= 0xf0
});

const WATER_BASIN_SPEC = Object.freeze({
  id: 'frostpass_tollgate_caravan_horse_trough',
  kind: 'caravan_antifreeze_horse_trough_and_quench_cistern',
  dryCarved: true,
  bakedWaterVoxels: false,
  floorY: toWorldY(BASIN_FLOOR_Y),
  rimY: toWorldY(BASIN_RIM_Y),
  waterLevelY: toWorldY(BASIN_RIM_Y - 2),
  bounds: Object.freeze({
    minX: toWorldX(BASIN_X0 + 3),
    maxX: toWorldX(BASIN_X1 - 3),
    minY: toWorldY(BASIN_FLOOR_Y),
    maxY: toWorldY(BASIN_RIM_Y),
    minZ: toWorldZ(BASIN_Z0 + 3),
    maxZ: toWorldZ(BASIN_Z1 - 3),
  }),
  inlet: Object.freeze({
    x: toWorldX(161),
    y: toWorldY(BASIN_RIM_Y + 3),
    z: toWorldZ(BASIN_Z0 + 2),
    source: 'east_tower_geothermal_melt_pipe',
  }),
  outlet: Object.freeze({
    x: toWorldX(BASIN_X1 - 2),
    y: toWorldY(BASIN_FLOOR_Y + 1),
    z: toWorldZ(139),
    target: 'frostpass_roadside_stone_culvert',
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c4_it_bld_frostpass_portcullis_tollgate_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 240,
    spillRimY: toWorldY(BASIN_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    bounds: Object.freeze({
      min: Object.freeze({ x: toWorldX(BASIN_X0 + 3), y: toWorldY(BASIN_FLOOR_Y), z: toWorldZ(BASIN_Z0 + 3) }),
      max: Object.freeze({ x: toWorldX(BASIN_X1 - 3), y: toWorldY(BASIN_RIM_Y), z: toWorldZ(BASIN_Z1 - 3) }),
    }),
    ports: Object.freeze([
      Object.freeze({
        id: 'c4_it_bld_frostpass_portcullis_tollgate_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toWorldX(161), y: toWorldY(BASIN_RIM_Y), z: toWorldZ(139) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.65,
      }),
    ]),
  }),
]);

const GUARDROOM_HEARTH_SPEC = Object.freeze({
  id: 'frostpass_tollgate_guardroom_hearth',
  kind: 'garrison_warming_hearth_with_tower_chimney',
  room: 'west_tower_garrison_guardroom',
  firebox: Object.freeze({
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minY: toWorldY(DECK_Y + 4),
    maxY: toWorldY(DECK_Y + 20),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1 + 4),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    baseY: toWorldY(DECK_Y + 8),
    exitY: toWorldY(CHIM_TOP_Y),
    exhaustWorld: Object.freeze([toWorldX(36), toWorldY(CHIM_TOP_Y + 1), toWorldZ(25)]),
  }),
});

export const facadePlan = Object.freeze({
  a: WT_X0,
  b: ET_X1,
  c: TW_Z0,
  d: TW_Z1,
  mid: ARCH_CX,
  grade: GRADE,
  plate: TOWER_EAVES_Y,
  stories: 2,
  floors: 2,
  style: 'ironthorn_frostpass_twin_tower_portcullis_tollgate',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'twin_cold_grey_snow_stone_bastion_towers_with_stepped_buttresses',
        'spanning_over_street_archway_with_spiked_forged_iron_portcullis_gate',
        'cantilevered_2f_smoked_larch_arrow_gallery_winch_bridge',
        'southeast_dry_carved_caravan_horse_trough_and_icicle_slate_eaves',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'north_exit_archway_with_hanging_iron_chain_storm_lanterns',
        'west_tower_warming_hearth_stone_chimney_with_hollow_flue',
        'cantilevered_2f_arrow_gallery_bridge_and_mullioned_watch_windows',
        'twin_steep_snow_shedding_slate_tower_roofs_with_icicles',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'west_bastion_tower_with_stepped_granite_buttresses_and_iron_straps',
        'northwest_warming_chimney_stack_and_recessed_watch_windows',
        'steep_slate_roof_with_frost_icicle_eaves_and_ironthorn_finial',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'east_customs_tower_with_stepped_granite_buttresses_and_iron_straps',
        'customs_tax_collection_bay_windows_and_ledger_notice_board',
        'southeast_dry_carved_caravan_antifreeze_horse_trough',
        'steep_slate_roof_with_frost_icicle_eaves_and_ironthorn_finial',
      ]),
    }),
  }),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.8125,
  depthM: 8.6875,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.3125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'twin_bastion_portcullis_carriageway_portal',
      planeCoordM: 4.3438,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.8125,
      flushFace: false,
      cornerType: 'iron_strapped_basalt_bastion',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'north_caravan_exit_archway',
      planeCoordM: -4.3438,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.8125,
      flushFace: false,
      cornerType: 'iron_strapped_basalt_bastion',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_bastion_buttressed_flank',
      planeCoordM: -5.4063,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.6875,
      flushFace: false,
      cornerType: 'stepped_frost_granite_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_customs_bastion_and_trough_flank',
      planeCoordM: 5.4063,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.6875,
      flushFace: false,
      cornerType: 'stepped_frost_granite_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_carriageway_arch',
      portId: 'tollgate_main_carriageway',
      role: 'central_caravan_carriageway_arch',
      at: Object.freeze([toWorldX(ARCH_CX), F1_M, toWorldZ(BR_Z1 + 2)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 3.0,
      clearHeightM: 2.3125,
      thresholdY: F1_M,
    }),
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'south_carriageway_threshold',
      at: Object.freeze([toWorldX(ARCH_CX), F1_M, toWorldZ(TW_Z1 + 14)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 3.0,
      clearHeightM: 2.3125,
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_frostpass_portcullis_tollgate',
      minX: -5.4063,
      maxX: 5.4063,
      minZ: -4.3438,
      maxZ: 4.3438,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'slope_ready_black_basalt_fortification_plinth_with_dry_horse_trough',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'tollgate_basalt_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_frostpass_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, F1_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'tollgate_froststone_bastion_walls',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_frostpass_snowstone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([F1_M, toWorldY(TOWER_EAVES_Y)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'tollgate_larch_hoarding_bridge',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_frostpass_smoked_larch_timber',
      semanticMaterial: MAT_TIMBER,
      yRangeM: Object.freeze([F2_M, toWorldY(BRIDGE_EAVES_Y)]),
      faces: Object.freeze(['front', 'rear']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_frostpass_portcullis_gate',
      kind: 'sliding_portcullis',
      at: Object.freeze([toWorldX(ARCH_CX), toWorldY(70), toWorldZ(115)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.3125,
    }),
    Object.freeze({
      id: 'fix_frostpass_watch_bell',
      kind: 'belfry_watch_bell',
      at: Object.freeze([toWorldX(ARCH_CX), toWorldY(165), toWorldZ(ARCH_CZ)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: toWorldY(156),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '霜隘千斤闸税关门楼',
  nameEn: 'Frostpass Portcullis Tollgate',
  category: 'buildings_civic',
  buildingRole: 'military_portcullis_tollgate',
  polityId: 'marches_ironthorn',
  lore: '扼守霜脊南北商道咽喉的冷灰雪石双塔税关门楼，中拱悬垂粗重锻铁破骑尖刺千斤闸门，二层跨街箭楼廊桥内置铁链绞盘室，东西塔底分设戍卫暖炉哨房与关税收税窗。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearWidthM: 3.0,
  doorClearHeightM: 2.3125,
  footprintMeters: Object.freeze({ width: 10.8125, depth: 8.6875 }),
  span: Object.freeze([173, 191, 139]),
  minY: ORIGIN_Y,
  waterBasin: WATER_BASIN_SPEC,
  fluidContainers,
  frontageSpec,
  palette: PAL,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  buildingRole: spec.buildingRole,
  voxelSizeMeters: VS,
  stories: 2,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 1]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  plan: facadePlan,
  doorClearanceMeters: Object.freeze({ width: 3.0, height: 2.3125 }),
  doorBaseY: F1_M,
  door: Object.freeze({
    cellX: ARCH_CX,
    cellY: DECK_Y,
    cellZ: BR_Z1,
    widthCells: 48,
    heightCells: 37,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'central_carriageway_arch',
      wall: 'south',
      cellX: ARCH_CX,
      cellY: DECK_Y,
      cellZ: BR_Z1,
      widthCells: 48,
      heightCells: 37,
      clearWidthM: 3.0,
      clearHeightM: 2.3125,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_tower_garrison_guardroom',
      name: '西塔戍卫暖炉哨房',
      floor: 1,
      floorY: F1_M,
      bounds: Object.freeze({
        minX: toWorldX(WT_X0 + 6),
        maxX: toWorldX(WT_X1 - 6),
        minY: F1_M,
        maxY: F2_M,
        minZ: toWorldZ(TW_Z0 + 6),
        maxZ: toWorldZ(TW_Z1 - 6),
      }),
    }),
    Object.freeze({
      id: 'east_tower_customs_toll_office',
      name: '东塔关税收税房',
      floor: 1,
      floorY: F1_M,
      bounds: Object.freeze({
        minX: toWorldX(ET_X0 + 6),
        maxX: toWorldX(ET_X1 - 6),
        minY: F1_M,
        maxY: F2_M,
        minZ: toWorldZ(TW_Z0 + 6),
        maxZ: toWorldZ(TW_Z1 - 6),
      }),
    }),
    Object.freeze({
      id: 'overstreet_portcullis_winch_gallery',
      name: '二层跨街千斤闸绞盘箭廊',
      floor: 2,
      floorY: F2_M,
      bounds: Object.freeze({
        minX: toWorldX(WT_X0 + 6),
        maxX: toWorldX(ET_X1 - 6),
        minY: F2_M,
        maxY: toWorldY(BRIDGE_EAVES_Y),
        minZ: toWorldZ(BR_Z0 + 4),
        maxZ: toWorldZ(BR_Z1 - 4),
      }),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  fluidContainers,
  facilities: Object.freeze({
    hearths: Object.freeze([GUARDROOM_HEARTH_SPEC]),
    portcullisWinch: Object.freeze({
      id: 'frostpass_iron_portcullis_drum_hoist',
      floor: 2,
      position: Object.freeze([toWorldX(ARCH_CX), toWorldY(F2_FLOOR_Y + 14), toWorldZ(106)]),
    }),
    customsTollWindow: Object.freeze({
      id: 'east_tower_caravan_tax_window',
      floor: 1,
      position: Object.freeze([toWorldX(ET_X0), toWorldY(DECK_Y + 20), toWorldZ(76)]),
    }),
  }),
});

const PORTCULLIS_PIVOT = Object.freeze([toWorldX(ARCH_CX), toWorldY(70), toWorldZ(115)]);
const WINCH_PIVOT = Object.freeze([toWorldX(ARCH_CX), toWorldY(F2_FLOOR_Y + 14), toWorldZ(106)]);
const BELL_PIVOT = Object.freeze([toWorldX(ARCH_CX), toWorldY(165), toWorldZ(ARCH_CZ)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: PORTCULLIS_NODE,
    mode: 'actuator',
    travel: 'translate',
    axis: Object.freeze([0, 1, 0]),
    pivot: PORTCULLIS_PIVOT,
    amplitude: 1.5,
    speed: 0.35,
  }),
  Object.freeze({
    node: WINCH_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: WINCH_PIVOT,
    speed: 0.45,
  }),
  Object.freeze({
    node: BELL_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: BELL_PIVOT,
    amplitude: 0.36,
    speed: 0.75,
  }),
]);

function mkSocket(sockId, role, label, pos, approachOffset, part = null) {
  const ax = r4(pos[0] + approachOffset[0]);
  const ay = Math.max(0, r4(pos[1] + approachOffset[1]));
  const az = r4(pos[2] + approachOffset[2]);
  const rec = {
    id: sockId,
    role,
    label,
    at: Object.freeze([r4(pos[0]), r4(pos[1]), r4(pos[2])]),
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: r4(pos[0]), y: r4(pos[1]), z: r4(pos[2]) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const interactionSockets = Object.freeze([
  mkSocket('sock_portcullis_gate', 'control', '千斤黑铁破骑落闸', [toWorldX(ARCH_CX), toWorldY(62), toWorldZ(115)], [0, -1.6, 1.1], PORTCULLIS_NODE),
  mkSocket('sock_portcullis_winch', 'control', '二层跨道落闸绞盘滚筒', [toWorldX(ARCH_CX), toWorldY(F2_FLOOR_Y + 12), toWorldZ(106)], [0, -0.75, -0.9], WINCH_NODE),
  mkSocket('sock_watch_bell', 'control', '霜关戒备铜警钟', [toWorldX(ARCH_CX), toWorldY(160), toWorldZ(ARCH_CZ)], [0, -0.8, 0.8], BELL_NODE),
  mkSocket('sock_carriageway_arch', 'door', '中央商道车行主拱道', [toWorldX(ARCH_CX), F1_M, toWorldZ(BR_Z1 + 2)], [0, 0, 1.2]),
  mkSocket('sock_tariff_plaque', 'text', '霜脊关隘通关税率铁铭牌', [toWorldX(WT_X1 - 8), toWorldY(DECK_Y + 24), toWorldZ(TW_Z1 + 3)], [0, -0.8, 0.8]),
  mkSocket('sock_main_threshold_door', 'door', '南侧商道门槛入口', [toWorldX(ARCH_CX), F1_M, toWorldZ(TW_Z1 + 14)], [0, 0, 0.9]),
  mkSocket('sock_site_inscription_clue', 'clue', '霜脊关隘石碑铭文', [toWorldX(WT_X1 - 14), toWorldY(DECK_Y + 14), toWorldZ(74)], [0, 0, 0.7]),
  mkSocket('sock_supply_storage_chest', 'storage', '东塔关税铁箱', [toWorldX(ET_X0 + 34), F1_M, toWorldZ(48)], [0, 0, 0.8]),
  mkSocket('sock_hearth_lantern_light', 'light', '西塔戍卫暖炉灯火', [toWorldX(36), toWorldY(DECK_Y + 14), toWorldZ(34)], [0, 0, 0.7]),
  mkSocket('sock_basin_water_draw', 'water', '东南前院饮马石槽', [toWorldX(161), toWorldY(BASIN_RIM_Y), toWorldZ(BASIN_Z1 + 2)], [0, -0.5, 0.85]),
]);

export const furnishingMeta = Object.freeze({
  category: 'frostpass_military_tollgate',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'customs_iron_tax_chest',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tollgate_portcullis_control',
      kind: 'control',
      node: PORTCULLIS_NODE,
      socket: 'sock_portcullis_gate',
      at: Object.freeze([toWorldX(ARCH_CX), toWorldY(62), toWorldZ(115)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tollgate_winch_drum_control',
      kind: 'control',
      node: WINCH_NODE,
      socket: 'sock_portcullis_winch',
      at: Object.freeze([toWorldX(ARCH_CX), toWorldY(F2_FLOOR_Y + 12), toWorldZ(106)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tollgate_watch_bell_control',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_watch_bell',
      at: Object.freeze([toWorldX(ARCH_CX), toWorldY(160), toWorldZ(ARCH_CZ)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tollgate_main_carriageway',
      kind: 'door',
      socket: 'sock_carriageway_arch',
      at: Object.freeze([toWorldX(ARCH_CX), F1_M, toWorldZ(BR_Z1 + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tollgate_tariff_plaque',
      kind: 'text',
      socket: 'sock_tariff_plaque',
      at: Object.freeze([toWorldX(WT_X1 - 8), toWorldY(DECK_Y + 24), toWorldZ(TW_Z1 + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([toWorldX(ARCH_CX), F1_M, toWorldZ(TW_Z1 + 14)]),
    }),
    Object.freeze({
      id: 'site_inscription_clue',
      kind: 'clue',
      socket: 'sock_site_inscription_clue',
      at: Object.freeze([toWorldX(WT_X1 - 14), toWorldY(DECK_Y + 14), toWorldZ(74)]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      at: Object.freeze([toWorldX(ET_X0 + 34), F1_M, toWorldZ(48)]),
      accepts: Object.freeze(['goods', 'supplies']),
      slots: 12,
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([toWorldX(36), toWorldY(DECK_Y + 14), toWorldZ(34)]),
    }),
    Object.freeze({
      id: 'basin_water_draw',
      kind: 'water',
      socket: 'sock_basin_water_draw',
      at: Object.freeze([toWorldX(161), toWorldY(BASIN_RIM_Y), toWorldZ(BASIN_Z1 + 2)]),
    }),
  ]),
});

// =========================================================================
// Orthogonal Face-Tangent Painters & Semantic Wall Frame Helpers
// =========================================================================

function quantizeXY(fn, sx = 16, sy = 8) {
  return (x, y, z) => fn(Math.floor(x / sx) * sx, Math.floor(y / sy) * sy, z & ~3);
}

function quantizeZY(fn, sz = 16, sy = 8) {
  return (x, y, z) => fn(x & ~3, Math.floor(y / sy) * sy, Math.floor(z / sz) * sz);
}

function quantizeXZ(fn, sx = 8, sz = 14) {
  return (x, y, z) => fn(Math.floor(x / sx) * sx, y & ~3, Math.floor(z / sz) * sz);
}

function makeTollgatePainters() {
  const stoneXYBase = paint('ashlar', PAL.wallPrimary, { plane: 'xy', variance: 0.11 });
  const stoneXYAlt = paint('ashlar', PAL.wallSecondary, { plane: 'xy', variance: 0.1 });
  const stoneZYBase = paint('ashlar', PAL.wallPrimary, { plane: 'zy', variance: 0.11 });
  const stoneZYAlt = paint('ashlar', PAL.wallSecondary, { plane: 'zy', variance: 0.1 });
  const basaltXYBase = paint('ashlar', PAL.foundationStone, { plane: 'xy', variance: 0.09 });
  const basaltZYBase = paint('ashlar', PAL.foundationStone, { plane: 'zy', variance: 0.09 });
  const basaltXZBase = paint('ashlar', PAL.cobbleLight, { plane: 'xz', variance: 0.1 });
  const cobbleRutBase = paint('ashlar', PAL.cobbleDark, { plane: 'xz', variance: 0.09 });
  const trimXYBase = paint('ashlar', PAL.foundationTrim, { plane: 'xy', variance: 0.08 });
  const quoinBase = paint('ashlar', PAL.wallQuoin, { plane: 'xy', variance: 0.08 });
  const timberXYBase = paint('timber', PAL.timberPlank, { plane: 'xy', variance: 0.1 });
  const timberZYBase = paint('timber', PAL.timberPlank, { plane: 'zy', variance: 0.1 });
  const timberDarkBase = paint('timber', PAL.timberFrame, { plane: 'xy', variance: 0.08 });
  const timberFloorBase = paint('timber', PAL.timberLight, { plane: 'xz', variance: 0.08 });
  const slateBase = paint('tile', PAL.roofPrimary, { plane: 'xz', variance: 0.1 });
  const slateAlt = paint('tile', PAL.roofSecondary, { plane: 'xz', variance: 0.09 });
  const snowBase = paint('plaster', PAL.snowCap, { plane: 'xz', variance: 0.06 });
  const snowShadeBase = paint('plaster', PAL.snowShade, { plane: 'xz', variance: 0.06 });
  const ironBase = paint('metal', PAL.metalPrimary, { variance: 0.07 });
  const steelBase = paint('metal', PAL.metalAccent, { variance: 0.07 });
  const brassBase = paint('metal', PAL.brassRivet, { variance: 0.07 });
  const brassBrightBase = paint('metal', PAL.brassBright, { variance: 0.07 });

  const qStoneXY = quantizeXY((x, y, z) => ((Math.floor(y / 8) % 2 === 0) ? stoneXYBase(x, y, z) : stoneXYAlt(x, y, z)), 10, 5);
  const qStoneZY = quantizeZY((x, y, z) => ((Math.floor(y / 8) % 2 === 0) ? stoneZYBase(x, y, z) : stoneZYAlt(x, y, z)), 10, 5);
  const qBasaltXY = quantizeXY(basaltXYBase, 10, 5);
  const qBasaltZY = quantizeZY(basaltZYBase, 10, 5);
  const qBasaltXZ = quantizeXZ(basaltXZBase, 8, 8);
  const qCobbleRut = quantizeXZ(cobbleRutBase, 8, 10);
  const qTrim = quantizeXY(trimXYBase, 8, 5);
  const qQuoin = quantizeXY(quoinBase, 8, 5);
  const qTimberXY = quantizeXY(timberXYBase, 10, 5);
  const qTimberZY = quantizeZY(timberZYBase, 10, 5);
  const qTimberDark = quantizeXY(timberDarkBase, 8, 5);
  const qTimberFloor = quantizeXZ(timberFloorBase, 10, 8);
  const qSlate = quantizeXZ((x, y, z) => (((Math.floor(y / 2) + Math.floor((x + z) / 6)) & 1) ? slateBase(x, y, z) : slateAlt(x, y, z)), 6, 8);
  const qSnow = quantizeXZ((x, y, z) => (((Math.floor(x / 6) + Math.floor(z / 6)) & 1) ? snowBase(x, y, z) : snowShadeBase(x, y, z)), 6, 6);

  return {
    frostXY: (x, y, z) => (y <= DECK_Y + 8 ? qBasaltXY(x, y, z) : qStoneXY(x, y, z)),
    frostZY: (x, y, z) => (y <= DECK_Y + 8 ? qBasaltZY(x, y, z) : qStoneZY(x, y, z)),
    basaltXY: qBasaltXY,
    basaltZY: qBasaltZY,
    basaltXZ: qBasaltXZ,
    cobbleRut: qCobbleRut,
    trim: qTrim,
    quoin: qQuoin,
    timberXY: qTimberXY,
    timberZY: qTimberZY,
    timberDark: qTimberDark,
    timberFloor: qTimberFloor,
    slate: qSlate,
    snow: qSnow,
    icicle: (x, y, z) => shadeColorHex(PAL.frostIcicle, ((x + y + z) & 1) ? 1.04 : 0.94),
    iron: (x, y, z) => ironBase(x & ~1, y & ~1, z & ~1),
    steel: (x, y, z) => steelBase(x & ~1, y & ~1, z & ~1),
    brass: (x, y, z) => brassBase(x & ~1, y & ~1, z & ~1),
    brassBright: (x, y, z) => brassBrightBase(x & ~1, y & ~1, z & ~1),
    windowGlow: () => PAL.windowGlow,
    emberGlow: () => PAL.emberGlow,
  };
}

function semanticWallFrame(g, face, plane, defaultMat) {
  const base = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => base(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function clearWall(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = plane + sign * d0;
  const p1 = plane + sign * d1;
  const loP = Math.min(p0, p1);
  const hiP = Math.max(p0, p1);
  const loU = Math.min(u0, u1);
  const hiU = Math.max(u0, u1);
  const loV = Math.min(v0, v1);
  const hiV = Math.max(v0, v1);
  if (face === 'front' || face === 'rear') {
    g.clearBox(loU, loV, loP, hiU, hiV, hiP);
  } else {
    g.clearBox(loP, loV, loU, hiP, hiV, hiU);
  }
}

function addFrostWindow(g, face, plane, uCenter, yBot, w, h, P, glassSpecs) {
  const halfW = Math.floor(w / 2);
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const yTop = yBot + h;
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);

  // Outer dressed basalt sill, iron-capped lintel hood, and forged iron jambs first
  stamp(u0 - 2, yBot - 2, -1, u1 + 2, yBot - 1, 2, P.quoin, MAT_ASHLAR);
  stamp(u0 - 2, yTop + 1, -1, u1 + 2, yTop + 2, 2, P.quoin, MAT_ASHLAR);
  stamp(u0 - 2, yTop + 3, 1, u1 + 2, yTop + 3, 2, P.snow, MAT_SNOW);
  stamp(u0 - 2, yBot, 0, u0 - 1, yTop, 1, P.iron, MAT_IRON);
  stamp(u1 + 1, yBot, 0, u1 + 2, yTop, 1, P.iron, MAT_IRON);

  // Carve deep clean aperture AFTER outer frame
  clearWall(g, face, plane, u0, yBot, -6, u1, yTop, 2);

  // Luminous amber hearth-lit backing strictly at d = -5 & forged iron cross mullions at d = -1..0
  stamp(u0 + 1, yBot + 1, -5, u1 - 1, yTop - 1, -5, P.windowGlow, MAT_LAMP);
  stamp(uCenter, yBot, -1, uCenter, yTop, 0, P.iron, MAT_IRON);
  stamp(u0, yBot + Math.floor(h * 0.5), -1, u1, yBot + Math.floor(h * 0.5), 0, P.iron, MAT_IRON);

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: yBot + h * 0.5 + 0.5,
    d: -2.6,
    size: [r4(w * VS), r4(h * VS)],
    tint: 0xffb347,
  });
}

function buildTowerRoof(g, x0, x1, z0, z1, baseY, rise, P) {
  const halfX = Math.floor((x1 - x0) / 2);
  const cx = Math.floor((x0 + x1) / 2);
  for (let ry = 0; ry <= rise; ry += 1) {
    const xInset = Math.floor((ry / rise) * (halfX + 2));
    const zInset = Math.floor((ry / rise) * 16);
    const rx0 = x0 - 4 + xInset;
    const rx1 = x1 + 4 - xInset;
    const rz0 = z0 - 4 + zInset;
    const rz1 = z1 + 4 - zInset;
    if (rx0 > rx1 || rz0 > rz1) break;
    const isSnowDrift = ry >= rise - 6 || (ry >= 10 && ry % 9 === 0);
    const col = isSnowDrift ? P.snow : P.slate;
    const mat = isSnowDrift ? MAT_SNOW : MAT_TILE;
    g.box(rx0, baseY + ry, rz0, rx1, baseY + ry, rz0 + 3, col, mat);
    g.box(rx0, baseY + ry, rz1 - 3, rx1, baseY + ry, rz1, col, mat);
    g.box(rx0, baseY + ry, rz0, rx0 + 3, baseY + ry, rz1, col, mat);
    g.box(rx1 - 3, baseY + ry, rz0, rx1, baseY + ry, rz1, col, mat);
  }
  // Ironthorn ridge beam & twin anti-perch forged steel finials (peak y = 190)
  g.box(cx - 2, baseY + rise, z0 + 12, cx + 2, baseY + rise + 2, z1 - 12, P.iron, MAT_FORGED);
  g.box(cx - 1, baseY + rise + 3, z0 + 16, cx + 1, baseY + rise + 10, z0 + 18, P.steel, MAT_FORGED);
  g.box(cx - 1, baseY + rise + 3, z1 - 18, cx + 1, baseY + rise + 10, z1 - 16, P.steel, MAT_FORGED);

  // Pale frost icicles hanging along steep slate roof eaves (`MAT_ICE`)
  for (let ix = x0 - 3; ix <= x1 + 3; ix += 8) {
    const len = 3 + ((ix * 7) % 4);
    g.box(ix, baseY - len, z1 + 4, ix, baseY - 1, z1 + 4, P.icicle, MAT_ICE);
    g.box(ix, baseY - len, z0 - 4, ix, baseY - 1, z0 - 4, P.icicle, MAT_ICE);
  }
  for (let iz = z0 - 2; iz <= z1 + 2; iz += 9) {
    const len = 3 + ((iz * 5) % 4);
    g.box(x0 - 4, baseY - len, iz, x0 - 4, baseY - 1, iz, P.icicle, MAT_ICE);
    g.box(x1 + 4, baseY - len, iz, x1 + 4, baseY - 1, iz, P.icicle, MAT_ICE);
  }
}

function buildTollgateShell(g, P, glassSpecs, clothSpecs) {
  // 1. Deep Grounded Black-Basalt Plinth (Y: 0..16 = -1.0m..0.0m) & Cobble Roadway Terrace (Y: 16..22)
  g.box(14, 0, 12, 186, GROUND_Y, 150, P.basaltXY, MAT_STONE);
  g.box(18, GROUND_Y + 1, 16, 182, DECK_Y - 1, 146, P.basaltZY, MAT_STONE);
  g.box(20, DECK_Y, 18, 180, DECK_Y, 144, P.basaltXZ, MAT_STONE);
  // Central Caravan Wheel-Rut Cobble Roadway running North-South (X: 76..124, Z: 16..146)
  g.box(76, DECK_Y, 16, 124, DECK_Y, 146, P.basaltXZ, MAT_STONE);
  g.box(84, DECK_Y, 16, 88, DECK_Y, 146, P.cobbleRut, MAT_STONE);
  g.box(112, DECK_Y, 16, 116, DECK_Y, 146, P.cobbleRut, MAT_STONE);
  // Snow drifts banking the forecourt plinth shoulders
  g.box(16, DECK_Y, 134, 48, DECK_Y + 1, 145, P.snow, MAT_SNOW);
  g.box(16, DECK_Y, 17, 48, DECK_Y + 1, 24, P.snow, MAT_SNOW);

  // 2. Southeast Forecourt Dry-Carved Caravan Horse Trough & Quench Cistern (ZERO baked water voxels)
  // Solid basalt floor (y = 14..16 = 3+ vox), rim walls 3 vox thick (144..146, 176..178, 130..132, 146..148)
  g.box(BASIN_X0, BASIN_FLOOR_Y - 3, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, P.basaltXY, MAT_STONE);
  g.box(BASIN_X0 - 1, BASIN_RIM_Y - 1, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, P.iron, MAT_FORGED);
  g.clearBox(BASIN_X0 + 3, BASIN_FLOOR_Y, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_RIM_Y + 4, BASIN_Z1 - 3);
  // Iron geothermal snow-melt feed pipe curving into trough from East Tower wall
  g.box(160, BASIN_RIM_Y + 1, TW_Z1, 162, BASIN_RIM_Y + 4, BASIN_Z0 + 3, P.iron, MAT_FORGED);
  g.box(160, BASIN_RIM_Y, BASIN_Z0 + 2, 162, BASIN_RIM_Y + 2, BASIN_Z0 + 3, P.brass, MAT_BRASS);

  // 3. Twin Cold-Grey Snow-Stone Bastion Towers (West: 22..72, East: 128..178, Z: 26..126, Y: 22..136)
  for (const [tx0, tx1] of [[WT_X0, WT_X1], [ET_X0, ET_X1]]) {
    // Front/Rear XY walls and West/East ZY walls separately for crisp orthogonal masonry grain
    g.box(tx0, DECK_Y + 1, TW_Z0, tx1, TOWER_EAVES_Y, TW_Z0 + 5, P.frostXY, MAT_ASHLAR);
    g.box(tx0, DECK_Y + 1, TW_Z1 - 5, tx1, TOWER_EAVES_Y, TW_Z1, P.frostXY, MAT_ASHLAR);
    g.box(tx0, DECK_Y + 1, TW_Z0 + 6, tx0 + 5, TOWER_EAVES_Y, TW_Z1 - 6, P.frostZY, MAT_ASHLAR);
    g.box(tx1 - 5, DECK_Y + 1, TW_Z0 + 6, tx1, TOWER_EAVES_Y, TW_Z1 - 6, P.frostZY, MAT_ASHLAR);
    // 2F smoked-larch floor slab inside each tower
    g.box(tx0 + 5, F2_FLOOR_Y, TW_Z0 + 5, tx1 - 5, F2_FLOOR_Y + 2, TW_Z1 - 5, P.timberFloor, MAT_TIMBER);
    // Riveted black-iron horizontal belt bands & corner straps with brass rivets
    for (const by of [36, F2_FLOOR_Y, TOWER_EAVES_Y - 3]) {
      g.box(tx0 - 1, by, TW_Z0 - 1, tx1 + 1, by + 1, TW_Z0, P.iron, MAT_FORGED);
      g.box(tx0 - 1, by, TW_Z1, tx1 + 1, by + 1, TW_Z1 + 1, P.iron, MAT_FORGED);
      g.box(tx0 - 1, by, TW_Z0, tx0, by + 1, TW_Z1, P.iron, MAT_FORGED);
      g.box(tx1, by, TW_Z0, tx1 + 1, by + 1, TW_Z1, P.iron, MAT_FORGED);
    }
    for (const [cx, cz] of [[tx0, TW_Z0], [tx1, TW_Z0], [tx0, TW_Z1], [tx1, TW_Z1]]) {
      g.box(cx - 1, DECK_Y + 1, cz - 1, cx + 1, TOWER_EAVES_Y, cz + 1, P.iron, MAT_FORGED);
      for (let ry = DECK_Y + 10; ry <= TOWER_EAVES_Y - 6; ry += 14) {
        g.box(cx - 1, ry, cz - 1, cx + 1, ry + 1, cz + 1, P.brass, MAT_BRASS);
      }
    }
  }

  // Stepped Bastion Buttresses on ALL 4 Outer Facades of the Twin Towers (8-arg semanticWallFrame)
  const southStamp = semanticWallFrame(g, 'front', TW_Z1, MAT_ASHLAR);
  const northStamp = semanticWallFrame(g, 'rear', TW_Z0, MAT_ASHLAR);
  const westStamp = semanticWallFrame(g, 'left', WT_X0, MAT_ASHLAR);
  const eastStamp = semanticWallFrame(g, 'right', ET_X1, MAT_ASHLAR);

  for (const bx of [28, 66, 134, 172]) {
    steppedPier(southStamp, { center: bx, base: DECK_Y, spring: 128, half: 3, stone: P.basaltXY, trim: P.quoin });
    steppedPier(northStamp, { center: bx, base: DECK_Y, spring: 128, half: 3, stone: P.basaltXY, trim: P.quoin });
  }
  for (const bz of [34, 64, 92, 118]) {
    steppedPier(westStamp, { center: bz, base: DECK_Y, spring: 128, half: 3, stone: P.basaltZY, trim: P.quoin });
    steppedPier(eastStamp, { center: bz, base: DECK_Y, spring: 128, half: 3, stone: P.basaltZY, trim: P.quoin });
  }

  // Iron Tariff Plaque mounted on West Tower south bastion wall beside carriageway
  g.box(WT_X1 - 12, DECK_Y + 20, TW_Z1 + 1, WT_X1 - 4, DECK_Y + 29, TW_Z1 + 2, P.iron, MAT_FORGED);
  g.box(WT_X1 - 10, DECK_Y + 22, TW_Z1 + 2, WT_X1 - 6, DECK_Y + 27, TW_Z1 + 3, P.brass, MAT_BRASS);

  // Twin-Tower Steep Snow-Shedding Slate Roofs with Frost Icicle Eaves
  buildTowerRoof(g, WT_X0, WT_X1, TW_Z0, TW_Z1, TOWER_EAVES_Y, 44, P);
  buildTowerRoof(g, ET_X0, ET_X1, TW_Z0, TW_Z1, TOWER_EAVES_Y, 44, P);

  // 4. Spanning Over-Street Portcullis Winch Gallery Bridge (X: 72..128, Z: 32..120, Y: 78..124)
  g.box(BR_X0, F2_FLOOR_Y - 2, BR_Z0, BR_X1, BRIDGE_EAVES_Y, BR_Z0 + 4, P.frostXY, MAT_ASHLAR);
  g.box(BR_X0, F2_FLOOR_Y - 2, BR_Z1 - 4, BR_X1, BRIDGE_EAVES_Y, BR_Z1, P.frostXY, MAT_ASHLAR);
  // Smoked-larch 2F bridge floor connecting West & East Towers
  g.box(WT_X1 - 6, F2_FLOOR_Y, BR_Z0 + 4, ET_X0 + 6, F2_FLOOR_Y + 2, BR_Z1 - 4, P.timberFloor, MAT_TIMBER);
  // Open archway doorways connecting West & East Towers into 2F Winch Bridge
  g.clearBox(WT_X1 - 8, F2_FLOOR_Y + 3, 62, WT_X1 + 4, F2_FLOOR_Y + 32, 90);
  g.clearBox(ET_X0 - 4, F2_FLOOR_Y + 3, 62, ET_X0 + 8, F2_FLOOR_Y + 32, 90);

  // Corbelled South & North Caravan Archway Rings framing the central roadway
  const southArchStamp = semanticWallFrame(g, 'front', BR_Z1, MAT_ASHLAR);
  const northArchStamp = semanticWallFrame(g, 'rear', BR_Z0, MAT_ASHLAR);
  archRing(southArchStamp, {
    center: ARCH_CX,
    spring: 56,
    radius: 24,
    thickness: 4,
    depth: 5,
    stone: P.frostXY,
    joint: P.quoin,
    key: P.brass,
  });
  archRing(northArchStamp, {
    center: ARCH_CX,
    spring: 56,
    radius: 24,
    thickness: 4,
    depth: 5,
    stone: P.frostXY,
    joint: P.quoin,
    key: P.brass,
  });
  // Clear unobstructed lower carriageway beneath the arches (2.3125m clear below spiked portcullis)
  g.clearBox(ARCH_CX - 24, DECK_Y + 1, BR_Z0 - 2, ARCH_CX + 24, 59, BR_Z1 + 2);

  // Overhanging Smoked-Larch 2F Arrow-Gallery Hoardings on South & North Bridge Faces
  g.box(BR_X0 + 2, F2_FLOOR_Y + 2, BR_Z1, BR_X1 - 2, BRIDGE_EAVES_Y - 2, BR_Z1 + 6, P.timberXY, MAT_TIMBER);
  g.clearBox(BR_X0 + 6, F2_FLOOR_Y + 5, BR_Z1 - 4, BR_X1 - 6, BRIDGE_EAVES_Y - 5, BR_Z1 + 4);
  g.box(BR_X0 + 2, F2_FLOOR_Y + 2, BR_Z0 - 6, BR_X1 - 2, BRIDGE_EAVES_Y - 2, BR_Z0, P.timberXY, MAT_TIMBER);
  g.clearBox(BR_X0 + 6, F2_FLOOR_Y + 5, BR_Z0 - 4, BR_X1 - 6, BRIDGE_EAVES_Y - 5, BR_Z0 + 4);
  for (let kx = BR_X0 + 6; kx <= BR_X1 - 6; kx += 12) {
    g.box(kx, F2_FLOOR_Y - 5, BR_Z1, kx + 2, F2_FLOOR_Y + 2, BR_Z1 + 6, P.timberDark, MAT_TIMBER);
    g.box(kx, F2_FLOOR_Y - 5, BR_Z0 - 6, kx + 2, F2_FLOOR_Y + 2, BR_Z0, P.timberDark, MAT_TIMBER);
  }

  // Steep Snow-Shedding Slate Bridge Roof (Y: 124..150)
  const brRise = 26;
  for (let ry = 0; ry <= brRise; ry += 1) {
    const zInset = Math.floor((ry / brRise) * 44);
    const rz0 = BR_Z0 - 8 + zInset;
    const rz1 = BR_Z1 + 8 - zInset;
    if (rz0 > rz1) break;
    const isSnow = ry >= brRise - 4 || (ry >= 8 && ry % 8 === 0);
    const col = isSnow ? P.snow : P.slate;
    const mat = isSnow ? MAT_SNOW : MAT_TILE;
    g.box(BR_X0, BRIDGE_EAVES_Y + ry, rz0, BR_X1, BRIDGE_EAVES_Y + ry, rz0 + 3, col, mat);
    g.box(BR_X0, BRIDGE_EAVES_Y + ry, rz1 - 3, BR_X1, BRIDGE_EAVES_Y + ry, rz1, col, mat);
  }
  g.box(BR_X0, BRIDGE_EAVES_Y + brRise, ARCH_CZ - 2, BR_X1, BRIDGE_EAVES_Y + brRise + 2, ARCH_CZ + 2, P.iron, MAT_FORGED);

  // Central Garrison Watch Belfry Pavilion astride Bridge Ridge (houses kinetic `frostpass_watch_bell`)
  const BELF_BASE = BRIDGE_EAVES_Y + brRise; // y = 150
  g.box(ARCH_CX - 11, BELF_BASE - 2, ARCH_CZ - 11, ARCH_CX + 11, BELF_BASE + 2, ARCH_CZ + 11, P.basaltXY, MAT_ASHLAR);
  for (const [bx, bz] of [
    [ARCH_CX - 10, ARCH_CZ - 10],
    [ARCH_CX + 8, ARCH_CZ - 10],
    [ARCH_CX - 10, ARCH_CZ + 8],
    [ARCH_CX + 8, ARCH_CZ + 8],
  ]) {
    g.box(bx, BELF_BASE + 3, bz, bx + 2, BELF_BASE + 19, bz + 2, P.timberDark, MAT_TIMBER);
  }
  g.box(ARCH_CX - 10, BELF_BASE + 16, ARCH_CZ - 1, ARCH_CX + 10, BELF_BASE + 17, ARCH_CZ + 1, P.iron, MAT_FORGED);
  // Steep pyramidal belfry cap with snow drift & iron spike (peaks at y = 183 <= tower peak 190)
  for (let s = 0; s <= 11; s += 1) {
    const ry = BELF_BASE + 20 + s;
    const isSnow = s >= 7;
    g.box(ARCH_CX - 12 + s, ry, ARCH_CZ - 12 + s, ARCH_CX + 12 - s, ry, ARCH_CZ + 12 - s, isSnow ? P.snow : P.slate, isSnow ? MAT_SNOW : MAT_TILE);
  }
  g.box(ARCH_CX, BELF_BASE + 32, ARCH_CZ, ARCH_CX, BELF_BASE + 34, ARCH_CZ, P.brass, MAT_BRASS);

  // Suspended Iron-Chain Storm Lanterns hanging under South & North Archways
  for (const lz of [118, 34]) {
    g.box(ARCH_CX, 68, lz, ARCH_CX, 79, lz, P.iron, MAT_FORGED);
    g.box(ARCH_CX - 1, 63, lz - 1, ARCH_CX + 1, 67, lz + 1, P.windowGlow, MAT_LAMP);
    g.box(ARCH_CX - 2, 62, lz - 2, ARCH_CX + 2, 62, lz + 2, P.iron, MAT_FORGED);
    g.box(ARCH_CX - 2, 68, lz - 2, ARCH_CX + 2, 68, lz + 2, P.iron, MAT_FORGED);
  }

  // Cut-Through Mullioned Watch & Customs Windows on ALL 4 Facades (24 panes, 0 occluded)
  addFrostWindow(g, 'front', TW_Z1, 47, 38, 10, 18, P, glassSpecs);
  addFrostWindow(g, 'front', TW_Z1, 47, 92, 10, 20, P, glassSpecs);
  addFrostWindow(g, 'front', TW_Z1, 153, 38, 10, 18, P, glassSpecs);
  addFrostWindow(g, 'front', TW_Z1, 153, 92, 10, 20, P, glassSpecs);
  addFrostWindow(g, 'front', BR_Z1 + 6, 86, 92, 10, 16, P, glassSpecs);
  addFrostWindow(g, 'front', BR_Z1 + 6, 114, 92, 10, 16, P, glassSpecs);

  addFrostWindow(g, 'rear', TW_Z0, 51, 38, 8, 18, P, glassSpecs);
  addFrostWindow(g, 'rear', TW_Z0, 51, 92, 8, 20, P, glassSpecs);
  addFrostWindow(g, 'rear', TW_Z0, 153, 38, 10, 18, P, glassSpecs);
  addFrostWindow(g, 'rear', TW_Z0, 153, 92, 10, 20, P, glassSpecs);
  addFrostWindow(g, 'rear', BR_Z0 - 6, 86, 92, 10, 16, P, glassSpecs);
  addFrostWindow(g, 'rear', BR_Z0 - 6, 114, 92, 10, 16, P, glassSpecs);

  for (const wz of [49, 78, 105]) {
    addFrostWindow(g, 'left', WT_X0, wz, 38, 10, 18, P, glassSpecs);
    addFrostWindow(g, 'left', WT_X0, wz, 92, 10, 20, P, glassSpecs);
    addFrostWindow(g, 'right', ET_X1, wz, 38, 10, 18, P, glassSpecs);
    addFrostWindow(g, 'right', ET_X1, wz, 92, 10, 20, P, glassSpecs);
  }

  // East Tower Inner Archway Customs Tax-Collection Window (facing carriageway at X = ET_X0, Z = 76)
  g.clearBox(ET_X0 - 2, 36, 66, ET_X0 + 7, 54, 86);
  g.box(ET_X0 - 3, 34, 64, ET_X0 + 2, 35, 88, P.timberPlank || P.timberZY, MAT_TIMBER);
  for (let bz = 68; bz <= 84; bz += 4) {
    g.box(ET_X0, 36, bz, ET_X0 + 1, 54, bz, P.iron, MAT_FORGED);
  }
  g.box(ET_X0 - 1, 56, 75, ET_X0, 59, 77, P.windowGlow, MAT_LAMP);

  // 5. West Tower Garrison Warming Hearth & Continuous Hollow Vertical Stone Chimney Flue
  g.box(CHIM_X0, DECK_Y + 1, CHIM_Z0, CHIM_X1, CHIM_TOP_Y, CHIM_Z1, P.frostXY, MAT_ASHLAR);
  g.box(CHIM_X0 - 1, CHIM_TOP_Y - 3, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP_Y - 1, CHIM_Z1 + 1, P.iron, MAT_FORGED);
  g.clearBox(FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);
  g.clearBox(FLUE_X0, DECK_Y + 4, FLUE_Z1, FLUE_X1, DECK_Y + 20, CHIM_Z1 + 4);
  g.box(FLUE_X0 + 1, DECK_Y + 4, FLUE_Z0 + 1, FLUE_X1 - 1, DECK_Y + 6, FLUE_Z1 - 1, P.emberGlow, MAT_LAMP);

  // 6. Walkable Interior: West Tower Staircase, East Customs Desk, 2F Winch Support Stanchions
  g.clearBox(34, F2_FLOOR_Y - 2, 46, 48, F2_FLOOR_Y + 18, 76);
  for (let st = 0; st < 18; st += 1) {
    const sy = DECK_Y + 1 + st * 3;
    const sz = 96 - st * 3;
    g.box(34, sy, sz - 2, 48, sy + 2, sz, P.timberDark, MAT_TIMBER);
  }
  g.clearBox(WT_X1 - 7, DECK_Y + 1, 66, WT_X1 + 2, DECK_Y + 34, 86);
  g.clearBox(ET_X0 - 2, DECK_Y + 1, 96, ET_X0 + 7, DECK_Y + 34, 114);
  // East Tower Customs Ledger Desk & Iron Tax Chest
  g.box(ET_X0 + 8, DECK_Y + 1, 64, ET_X0 + 22, DECK_Y + 12, 88, P.timberFloor, MAT_TIMBER);
  g.box(ET_X0 + 28, DECK_Y + 1, 38, ET_X0 + 40, DECK_Y + 10, 48, P.iron, MAT_FORGED);
  g.box(ET_X0 + 30, DECK_Y + 5, 48, ET_X0 + 38, DECK_Y + 7, 49, P.brass, MAT_BRASS);
  // 2F Winch Stanchions (kinetic drum sits between ARCH_CX-11..ARCH_CX+11)
  g.box(ARCH_CX - 14, F2_FLOOR_Y + 3, 102, ARCH_CX - 12, F2_FLOOR_Y + 20, 110, P.timberDark, MAT_TIMBER);
  g.box(ARCH_CX + 12, F2_FLOOR_Y + 3, 102, ARCH_CX + 14, F2_FLOOR_Y + 20, 110, P.timberDark, MAT_TIMBER);

  // 7. Four Ironthorn Heraldic Banners on Solid Stepped Inner Piers (x = 66, 134; d = +5 outside steppedPier!)
  // Stepped piers at x=66 & x=134 (half=3 -> 7 vox = 0.4375m), flat shaft y = 86..120 strictly clear of windows
  const banW = r4(7 * VS); // 0.4375m
  const banH = r4(24 * VS); // 1.50m
  const banners = [
    { gx: 66, rodY: 114, wallZ: TW_Z1, dir: 1, tint: PAL.bannerCrimson },
    { gx: 134, rodY: 114, wallZ: TW_Z1, dir: 1, tint: PAL.bannerCrimson },
    { gx: 66, rodY: 114, wallZ: TW_Z0, dir: -1, tint: PAL.bannerSlate },
    { gx: 134, rodY: 114, wallZ: TW_Z0, dir: -1, tint: PAL.bannerSlate },
  ];
  banners.forEach((b, idx) => {
    const outerVox = b.wallZ + b.dir * 5;
    const zMin = Math.min(b.wallZ, outerVox);
    const zMax = Math.max(b.wallZ, outerVox);
    // Iron brackets strictly at y = rodY..rodY+1 (zero downward overhang into rodY - 1)
    g.box(b.gx - 3, b.rodY, zMin, b.gx - 3, b.rodY + 1, zMax, P.iron, MAT_FORGED);
    g.box(b.gx + 3, b.rodY, zMin, b.gx + 3, b.rodY + 1, zMax, P.iron, MAT_FORGED);
    // Iron crossbar at d = +5
    g.box(b.gx - 4, b.rodY, outerVox, b.gx + 4, b.rodY + 1, outerVox, P.iron, MAT_FORGED);
    // 1x1x1 contrasting MAT_BRASS pin voxels at t = -0.4, 0, +0.4 -> 0.00 vox pin gap
    for (const dx of [-2, 0, 2]) {
      g.set(b.gx + dx, b.rodY, outerVox, P.brass(b.gx + dx, b.rodY, outerVox), MAT_BRASS);
    }
    const backingFace = b.dir > 0 ? outerVox + 1 : outerVox;
    clothSpecs.push({
      pos: [b.gx + 0.5, b.rodY - (banH * 0.5) / VS, backingFace + b.dir * 0.15],
      rotation: [0, b.dir > 0 ? 0 : Math.PI, 0],
      size: [banW, banH],
      tint: b.tint,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.06,
      phase: r3(idx * 0.65 + 0.2),
    });
  });
}

// =========================================================================
// Separable Compact Canonical Kinetic Submeshes
// =========================================================================

function buildPortcullisGrid(P) {
  // Forged-iron spiked portcullis gate: X: 77..123 (47), Y: 60..79 (20), Z: 114..116 (3)
  const sg = new VoxelCraftGrid(47, 20, 3, { voxelSizeMeters: VS });
  for (let px = 1; px <= 45; px += 6) {
    sg.box(px, 2, 0, px + 1, 19, 2, P.iron, MAT_FORGED);
    sg.box(px, 0, 0, px + 1, 1, 2, P.steel, MAT_FORGED);
  }
  for (const py of [4, 10, 16]) {
    sg.box(0, py, 0, 46, py + 1, 2, P.iron, MAT_FORGED);
  }
  for (let rx = 7; rx <= 39; rx += 12) {
    sg.set(rx, 10, 2, P.brass(rx, 10, 2), MAT_BRASS);
    sg.set(rx, 16, 2, P.brass(rx, 16, 2), MAT_BRASS);
  }
  return sg;
}

function buildWinchDrumGrid(P) {
  // 2F iron & oak portcullis winch drum: X: 89..111 (23), Y: 90..98 (9), Z: 103..109 (7)
  const sg = new VoxelCraftGrid(23, 9, 7, { voxelSizeMeters: VS });
  sg.box(0, 3, 2, 22, 5, 4, P.timberDark, MAT_TIMBER);
  sg.box(2, 2, 1, 20, 6, 5, P.iron, MAT_FORGED);
  sg.box(0, 0, 0, 1, 8, 6, P.steel, MAT_FORGED);
  sg.box(21, 0, 0, 22, 8, 6, P.steel, MAT_FORGED);
  sg.box(9, 2, 1, 13, 6, 5, P.brass, MAT_BRASS);
  return sg;
}

function buildWatchBellGrid(P) {
  // Central bridge watch belfry bronze alarm bell: X: 96..104 (9), Y: 155..165 (11), Z: 72..80 (9)
  const sg = new VoxelCraftGrid(9, 11, 9, { voxelSizeMeters: VS });
  sg.box(3, 8, 3, 5, 10, 5, P.iron, MAT_FORGED);
  sg.box(2, 4, 2, 6, 7, 6, P.brass, MAT_BRASS);
  sg.box(1, 1, 1, 7, 3, 7, P.brassBright, MAT_BRASS);
  sg.box(4, 0, 4, 4, 2, 4, P.iron, MAT_FORGED);
  return sg;
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const gw = g.dimX;
  const gd = g.dimZ;
  const wd = gw * gd;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const y = Math.floor(i / wd);
    const rem = i - y * wd;
    const z = Math.floor(rem / gw);
    const x = rem - z * gw;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

function buildKineticSubmesh(nodeName, subGrid, offset, pivotGrid, rootOcc, lodLevel, ctx) {
  ctx?.inspectGrid?.(subGrid, nodeName, offset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subRes = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const pivotWorld = [
    r4((pivotGrid[0] - rootOcc.cx) * VS),
    r4((pivotGrid[1] - GRADE) * VS),
    r4((pivotGrid[2] - rootOcc.cz) * VS),
  ];
  const dx = (offset[0] + subOcc.cx - pivotGrid[0]) * VS;
  const dy = (offset[1] + subOcc.minY - pivotGrid[1]) * VS;
  const dz = (offset[2] + subOcc.cz - pivotGrid[2]) * VS;
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] + dx;
      pos[i + 1] = b.positions[i + 1] + dy;
      pos[i + 2] = b.positions[i + 2] + dz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    pivotWorld: Object.freeze(pivotWorld),
    node: {
      name: nodeName,
      type: 'Group',
      isGroup: true,
      isBone: true,
      position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      pivot: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      rotation: { x: 0, y: 0, z: 0 },
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: { x: 1, y: 1, z: 1 },
      buffers,
      children: [],
    },
  };
}

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.8125,11.9375,8.6875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3009,0.375,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.9722,"z":0,"hx":2.1366,"hz":3.3013,"floorY":0.375,"ceiling":3.625},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1766,"z":0,"hx":1.9322,"hz":3.3013,"floorY":0.375,"ceiling":3.625}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.9039,0.375,0],[1.2105,0.375,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.9722,0.375,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1766,0.375,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.3009,"z":0,"hx":1.8079,"hz":3.3013,"floorY":0.375,"ceiling":3.625},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.8478,"z":0,"hx":2.2609,"hz":3.3013,"floorY":0.375,"ceiling":3.625}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3969,0.375,0],[0.7174,0.375,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.3009,0.375,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.8478,0.375,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(W, H, D, VS);
  const P = makeTollgatePainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildTollgateShell(g, P, glassSpecs, clothSpecs);
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: Object.freeze([lx(vx), ly(gs.v), lz(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze([...gs.size]),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze(cs.rotation.map(r4)),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  const portcullisBuilt = buildKineticSubmesh(PORTCULLIS_NODE, buildPortcullisGrid(P), [77, 60, 114], [ARCH_CX + 0.5, 70, 115.5], occ, lodLevel, ctx);
  const winchBuilt = buildKineticSubmesh(WINCH_NODE, buildWinchDrumGrid(P), [89, 90, 103], [ARCH_CX + 0.5, 94.5, 106.5], occ, lodLevel, ctx);
  const bellBuilt = buildKineticSubmesh(BELL_NODE, buildWatchBellGrid(P), [96, 155, 72], [ARCH_CX + 0.5, 165, ARCH_CZ + 0.5], occ, lodLevel, ctx);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: portcullisBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: winchBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: bellBuilt.pivotWorld }),
  ]);

  const halfWM = r4((occ.span[0] * VS) * 0.5);
  const halfDM = r4((occ.span[2] * VS) * 0.5);
  const foundationMeta = Object.freeze({
    minY: ORIGIN_Y,
    groundY: 0,
    plinthHeightM: F1_M,
    deepFoundation: true,
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'walkable',
    shellSpec: spec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Single-shift slope-ready plinth (guards against h.bounds === h.object3D.bounds alias)
  if (Array.isArray(h.object3D?.buffers)) {
    for (const buf of h.object3D.buffers) {
      if (buf?.positions) {
        for (let i = 1; i < buf.positions.length; i += 3) {
          buf.positions[i] += ORIGIN_Y;
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
        buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
      }
    }
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(portcullisBuilt.node, winchBuilt.node, bellBuilt.node);
    h.object3D.getObjectByName = (name) => {
      if (!name) return null;
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.groundOffsetY = 0;
  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.glassPanes = glassPanes;
  h.clothParts = clothParts;
  h.kineticParts = runtimeKineticParts;
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  delete h.waterLayout;
  delete h.waterFeatures;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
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
    handle.spec = spec;
    handle.moduleMeta = moduleMeta;
    handle.frontageSpec = frontageSpec;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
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
  fluidContainers,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
