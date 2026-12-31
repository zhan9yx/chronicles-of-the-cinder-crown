/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_bounty_atrium.js
 * Unified Single Gold Version — Bounty and Party Recruitment Atrium (`c9_fpt_bounty_recruit_atrium`).
 *
 * Deep-Polish Architectural Craft (`0.0625m` micro-voxel resolution, `groundOffsetY === 0`):
 * - Salt-grey Citadel Granite ashlar (`plane: 'xy'|'zy'|'xz'`), undulating coastal plinth moss,
 *   forged blackiron brackets, inward-sloping blue-slate courtyard cloister roofs with bronze
 *   ridge cresting, warm seasoned oak 2F courtyard gallery, dry closed-shell carved stone
 *   tea-kiosk basin (`0` static water voxels, co-exported `fluidContainers` + `fluidSources`),
 *   projecting stepped stone front entry portico with wrought-iron bounty crest, recessed oak
 *   bounty-board niches with parchment notices & wax seals, hollow rear scribe-wing hearth flue,
 *   warm interior lanterns, non-occluded arched mullioned windows (`0/42` occluded glass), and
 *   8 masonry-backed crimson & gold guild pennants with 3-pin iron/brass collar brackets (`8/8`
 *   kept, `0` floating cloth).
 * - Two separable kinetic submeshes built in compact `VoxelCraftGrid`s using canonical semantic
 *   material keys (`0` `matte_voxel`, `0` node-name material keys):
 *   1. `bounty_atrium_call_bell` (`oscillate` cast-bronze recruitment bell inside portico arch)
 *   2. `bounty_notice_swing_sign` (`oscillate` oak & wrought-iron wax-sealed bounty signboard)
 * - Preserves full baseline sockets & storage (`slots: 12`), strict 3-key `atomicSpec`, `roomKit`,
 *   and pure-data 10-field `frontageSpec` across all 5 descriptor & handle sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const id = 'c9_fpt_bounty_recruit_atrium';
export const entryId = id;

const VOXEL_SIZE = 1 / 16;
const DIM_X = 210;
const DIM_Y = 176;
const DIM_Z = 190;

export const facadePlan = Object.freeze({
  a: 14,
  b: 194,
  c: 16,
  d: 160,
  grade: 6,
  plate: 124,
});

const MID_X = 104;
const MID_Z = 88;
const FLOOR1_Y = facadePlan.grade; // 6 -> 0.375m
const FLOOR2_Y = 66; // 4.125m

const COURT_X0 = 58;
const COURT_X1 = 150;
const COURT_Z0 = 52;
const COURT_Z1 = 124;

const BASIN_CAVITY_VOX = Object.freeze({
  x0: 90,
  x1: 118,
  y0: 7,
  y1: 13,
  z0: 76,
  z1: 100,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const META_CX = 104.5;
const META_CZ = 96.5;
const toMetaX = (vx) => r4((vx - META_CX) * VOXEL_SIZE);
const toMetaY = (vy) => r4(vy * VOXEL_SIZE);
const toMetaZ = (vz) => r4((vz - META_CZ) * VOXEL_SIZE);

const STORY1_M = r3((FLOOR2_Y - 4 - FLOOR1_Y) * VOXEL_SIZE);
const STORY2_M = r3((facadePlan.plate - FLOOR2_Y) * VOXEL_SIZE);

// Canonical semantic material keys
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_IRON = 'iron';
const MAT_FABRIC = 'fabric';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const BELL_NODE = 'bounty_atrium_call_bell';
const SIGN_NODE = 'bounty_notice_swing_sign';

const BELL_PIVOT_NOM = Object.freeze([toMetaX(MID_X + 0.5), toMetaY(56), toMetaZ(168)]);
const SIGN_PIVOT_NOM = Object.freeze([toMetaX(143.5), toMetaY(44), toMetaZ(176)]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: Object.freeze([0.4375, 4.1875]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_open_courtyard',
      name: '露天茶亭水池中庭',
      floor: 1,
      openToSky: true,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: COURT_X0, x1: COURT_X1, y0: FLOOR1_Y + 1, y1: facadePlan.plate, z0: COURT_Z0, z1: COURT_Z1 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_south_vestibule',
      name: '南翼正门门廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 188, y0: 7, y1: 62, z0: 125, z1: 154 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_west_bounty_cloister',
      name: '西翼悬赏回廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 57, y0: 7, y1: 62, z0: 22, z1: 154 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_east_recruit_cloister',
      name: '东翼招募回廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 151, x1: 188, y0: 7, y1: 62, z0: 22, z1: 154 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_north_scribe_wing',
      name: '北翼书吏壁炉厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 188, y0: 7, y1: 62, z0: 22, z1: 51 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_timber_gallery',
      name: '二楼橡木招募回廊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 188, y0: 67, y1: 123, z0: 22, z1: 154 }),
      courtyardVoidVoxels: Object.freeze({ x0: COURT_X0, x1: COURT_X1, z0: COURT_Z0, z1: COURT_Z1 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_sw_corner_f1_to_f2',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 21, x1: 55, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 103, z1: 152 }),
      direction: 'west_then_north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(46 * VOXEL_SIZE),
      clearHeightMeters: r3(54 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 81, x1: 126, y0: 7, y1: 60, z0: 154, z1: 161 }),
    }),
    Object.freeze({
      id: 'second_front_balcony_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 93, x1: 114, y0: 67, y1: 106, z0: 154, z1: 161 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'tea_kiosk_water_basin',
      min: Object.freeze([toMetaX(BASIN_CAVITY_VOX.x0), toMetaY(BASIN_CAVITY_VOX.y0), toMetaZ(BASIN_CAVITY_VOX.z0)]),
      max: Object.freeze([toMetaX(BASIN_CAVITY_VOX.x1 + 1), toMetaY(BASIN_CAVITY_VOX.y1 + 1), toMetaZ(BASIN_CAVITY_VOX.z1 + 1)]),
      surfaceY: toMetaY(BASIN_CAVITY_VOX.y1 - 1),
      boundsVoxels: BASIN_CAVITY_VOX,
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_scribe_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 98, x1: 110, y0: 7, y1: 28, z0: 14, z1: 25 }),
      shaftBoundsVoxels: Object.freeze({ x0: 101, x1: 107, y0: 16, y1: 166, z0: 12, z1: 16 }),
      hollow: true,
    }),
  ]),
});

// Pure-data dry closed-shell fluid container & lion-spout inlets for central tea-kiosk basin (0 water voxels)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'tea_kiosk_water_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 1180,
    spillRimY: toMetaY(14),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'tea_kiosk_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toMetaX(MID_X), y: toMetaY(14), z: toMetaZ(MID_Z) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.7,
      }),
      Object.freeze({
        id: 'tea_kiosk_basin_inlet_west',
        kind: 'inlet',
        localPos: Object.freeze({ x: toMetaX(90), y: toMetaY(12), z: toMetaZ(MID_Z) }),
        normal: Object.freeze({ x: 1, y: -0.25, z: 0 }),
        radiusM: 0.14,
      }),
      Object.freeze({
        id: 'tea_kiosk_basin_inlet_east',
        kind: 'inlet',
        localPos: Object.freeze({ x: toMetaX(118), y: toMetaY(12), z: toMetaZ(MID_Z) }),
        normal: Object.freeze({ x: -1, y: -0.25, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'tea_kiosk_spout_west',
    kind: 'spout_inlet',
    flowRateLs: 1.2,
    localPos: Object.freeze({ x: toMetaX(89), y: toMetaY(12), z: toMetaZ(MID_Z) }),
    normal: Object.freeze({ x: 1, y: -0.2, z: 0 }),
    radiusM: 0.12,
  }),
  Object.freeze({
    id: 'tea_kiosk_spout_east',
    kind: 'spout_inlet',
    flowRateLs: 1.2,
    localPos: Object.freeze({ x: toMetaX(119), y: toMetaY(12), z: toMetaZ(MID_Z) }),
    normal: Object.freeze({ x: -1, y: -0.2, z: 0 }),
    radiusM: 0.12,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.2188 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.3188 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.2188 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0856, y: 0.9, z: 0.0437 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0856, y: 0.9, z: -0.6563 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0856, y: 0.9, z: 0.0437 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2666, y: 0, z: -0.2844 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2666, y: 0, z: -0.9844 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2666, y: 0, z: -0.2844 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_bounty_call_bell', kind: 'control', part: BELL_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 4.8 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: BELL_PIVOT_NOM[0], y: BELL_PIVOT_NOM[1], z: BELL_PIVOT_NOM[2] }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 5.2 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_bounty_swing_sign', kind: 'control', part: SIGN_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 2.3, y: 0.375, z: 5.4 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: SIGN_PIVOT_NOM[0], y: SIGN_PIVOT_NOM[1], z: SIGN_PIVOT_NOM[2] }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 2.3, y: 0.375, z: 5.8 }), yaw: 3.1416 }) }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  buildingRole: 'bounty_recruitment_atrium',
  storageProfile: Object.freeze({
    kind: 'guild_bounty_supply_chest',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 5.3188]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-1.0856, 0.9, -0.6563]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.2666, 0, -0.9844]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'control_bounty_call_bell', kind: 'control', node: BELL_NODE, socket: 'sock_bounty_call_bell', at: BELL_PIVOT_NOM }),
    Object.freeze({ id: 'control_bounty_swing_sign', kind: 'control', node: SIGN_NODE, socket: 'sock_bounty_swing_sign', at: SIGN_PIVOT_NOM }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BELL_NODE,
    kind: 'bounty_recruitment_bell',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: BELL_PIVOT_NOM,
    amplitude: 0.28,
    speed: 1.4,
  }),
  Object.freeze({
    node: SIGN_NODE,
    kind: 'wax_sealed_bounty_signboard',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT_NOM,
    amplitude: 0.22,
    speed: 0.9,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.0625,
  depthM: 10.9375,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'guild_portico_primary',
      planeCoordM: 5.4688,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.0625,
      flushFace: false,
      cornerType: 'stepped_granite_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'chimney_scribe_rear',
      planeCoordM: -5.4688,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.0625,
      flushFace: false,
      cornerType: 'buttressed_hearth_stack',
    }),
    Object.freeze({
      side: 'left',
      kind: 'freestanding_side',
      planeCoordM: -6.0313,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.9375,
      flushFace: false,
      cornerType: 'cloister_arcade_flank',
    }),
    Object.freeze({
      side: 'right',
      kind: 'freestanding_side',
      planeCoordM: 6.0313,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.9375,
      flushFace: false,
      cornerType: 'cloister_arcade_flank',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'primary_atrium_portal',
      at: Object.freeze([0, 0, 5.3188]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r3(46 * VOXEL_SIZE),
      clearHeightM: r3(54 * VOXEL_SIZE),
      thresholdY: r3(FLOOR1_Y * VOXEL_SIZE),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_bounty_atrium_granite',
      minX: -6.0313,
      maxX: 6.0313,
      minZ: -5.4688,
      maxZ: 5.4688,
      baseY: 0,
      topY: r3(FLOOR1_Y * VOXEL_SIZE),
      profile: 'stepped_citadel_granite_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'granite_ground_cloister',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_citadel_granite_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.375, 4.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'granite_upper_cloister',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_citadel_granite_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([4.125, 7.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_bounty_lantern_w', kind: 'lantern', at: Object.freeze([toMetaX(71), toMetaY(26), toMetaZ(181)]) }),
    Object.freeze({ id: 'fix_bounty_lantern_e', kind: 'lantern', at: Object.freeze([toMetaX(137), toMetaY(26), toMetaZ(181)]) }),
    Object.freeze({ id: 'fix_bounty_call_bell', kind: 'bell', at: BELL_PIVOT_NOM }),
    Object.freeze({ id: 'fix_bounty_swing_sign', kind: 'sign', at: SIGN_PIVOT_NOM }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '悬赏招募中庭',
  nameEn: 'Bounty and Party Recruitment Atrium',
  shortName: 'bounty_recruit_atrium',
  lore: '四周环绕橡木回廊的敞亮石砌中庭，三面高墙钉满盖着火漆印的悬赏木牌，中央茶水石亭常聚满结伴组队的游侠。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  districtId: 'freeport_grand_adventurers_guild',
  paletteKey: 'citadel_granite_blackiron',
  silhouetteType: 'courtyard_atrium',
  stories: 2,
  footprintW: 12.6,
  footprintD: 11.4,
  wallHeightM: 7.5,
  doorClearWidthM: 2.7,
  doorClearHeightM: 3.3,
  voxelSizeMeters: VOXEL_SIZE,
  rarityTier: 3,
  familyId: 'fam_freeport_adventurers_guild',
  interactionPurpose: 'bounty_board_and_party_recruitment',
  serviceSocketIds: Object.freeze(['fp_srv_guild_bounty_board', 'fp_srv_guild_party_board']),
  arrivalSocketIds: Object.freeze([]),
  connectionPortIds: Object.freeze([]),
  exhibitDisplaySocketIds: Object.freeze(['fp_exh_guild_trophy_01']),
  tags: Object.freeze(['freeport', 'landmark', 'bounty_board', 'party', 'guild']),
  minY: 0,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  packId: 'pack_c9_grand_freeport_landmarks',
  category: 'building',
  voxelSizeMeters: VOXEL_SIZE,
  singleGoldVersion: true,
  frontageSpec,
});

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  return (u0, v0, d0, u1, v1, d1, col, mat = defaultMat) => {
    if (col === 0) {
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]),
        Math.min(p0[1], p1[1]),
        Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]),
        Math.max(p0[1], p1[1]),
        Math.max(p0[2], p1[2])
      );
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat);
  };
}

function buildPalette() {
  const pal = FREEPORT_DISTRICT_PALETTES.citadel_granite_blackiron;
  return {
    pal,
    plinthA: pal.foundationA,
    plinthB: pal.foundationB,
    plinthTrim: pal.foundationTrim,
    mossA: pal.tideMossA,
    mossB: pal.tideMossB,
    wallXY: paint('ashlar', pal.wallPrimary, { plane: 'xy', courseH: 10, blockW: 20, variance: 0.06 }),
    wallZY: paint('ashlar', pal.wallPrimary, { plane: 'zy', courseH: 10, blockW: 20, variance: 0.06 }),
    wallA: pal.wallPrimary,
    wallB: pal.wallSecondary,
    wallDeep: pal.wallTertiary,
    wallShadow: pal.wallShadow,
    quoinDark: pal.quoinDark,
    quoinLight: pal.quoinLight,
    pilaster: pal.pilasterStone,
    cornice: pal.corniceTrim,
    oakDark: pal.timberFrame,
    oakPlank: pal.timberPlank,
    oakLight: pal.timberLight,
    oakFloor: paint('timber', pal.timberPlank, { plane: 'xz', variance: 0.055 }),
    courtyardFlags: paint('ashlar', pal.wallSecondary, { plane: 'xz', courseH: 10, blockW: 10, variance: 0.06 }),
    shutter: pal.shutterHex,
    roofSlate: pal.roofPrimary,
    roofSub: pal.roofSecondary,
    roofLight: pal.roofLight,
    roofDark: pal.roofDark,
    kioskTile: paint('tile', pal.roofPrimary, { plane: 'xz', courseH: 5, blockW: 12, variance: 0.06 }),
    iron: pal.metalDark,
    bronze: pal.bronzeMid,
    bronzeCraft: paint('metal', pal.bronzeMid),
    gilt: pal.bronzeBright,
    verdigris: pal.verdigrisHex,
    crimson: pal.awningA,
    parchment: pal.awningB,
    bannerGold: pal.bannerAccent,
    flowerA: pal.flowerA,
    flowerB: pal.flowerB,
    lanternCore: pal.lanternCore,
    hearthEmber: 0xe86b2a,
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
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clearWallRect(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
  const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2])
  );
}

function carveMullionWindow(g, face, plane, stamp, P, opts, glassSpecs) {
  const { center, y0, height, halfW, transoms = [], hasArch = true } = opts;
  const y1 = y0 + height;
  const archR = Math.max(5, halfW);
  const spring = hasArch ? y1 - Math.floor(archR * 0.65) : y1;

  clearWallRect(g, face, plane, center - halfW, y0, -6, center + halfW, spring, 2);

  if (hasArch) {
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const top = spring + Math.round(Math.sqrt(Math.max(0, halfW * halfW - dx * dx)) * 0.72);
      clearWallRect(g, face, plane, center + dx, spring, -6, center + dx, top, 2);
    }
    archRing(stamp, {
      center,
      spring,
      radius: archR,
      thickness: 3,
      depth: 5,
      stone: P.pilaster,
      joint: P.quoinDark,
      key: P.cornice,
    });
  } else {
    stamp(center - halfW - 2, y1 + 1, -2, center + halfW + 2, y1 + 3, 2, P.cornice, MAT_ASHLAR);
    stamp(center - halfW - 3, y1 + 4, 0, center + halfW + 3, y1 + 5, 3, P.pilaster, MAT_ASHLAR);
  }

  // Deep chamfered stone sill and corbels
  stamp(center - halfW - 3, y0 - 3, -3, center + halfW + 3, y0 - 1, 3, P.cornice, MAT_ASHLAR);
  stamp(center - halfW - 2, y0 - 5, 0, center - halfW, y0 - 4, 2, P.quoinLight, MAT_ASHLAR);
  stamp(center + halfW, y0 - 5, 0, center + halfW + 2, y0 - 4, 2, P.quoinLight, MAT_ASHLAR);

  // Projecting stone jambs
  for (const s of [-1, 1]) {
    stamp(center + s * (halfW + 1), y0, -1, center + s * (halfW + 2), spring, 2, P.pilaster, MAT_ASHLAR);
  }

  // Exterior forged blackiron mullions seated cleanly at d = -1 (separated from glassPane at d = -3.6)
  const mullionTop = hasArch ? spring + Math.floor(archR * 0.55) : y1;
  stamp(center, y0, -1, center, mullionTop, -1, P.iron, MAT_IRON);
  for (const ty of transoms) {
    stamp(center - halfW, ty, -1, center + halfW, ty, -1, P.iron, MAT_IRON);
  }

  // Fit rectangular glassPane strictly inside [y0 + 1 .. spring - 1] so corners never clip the arch haunches
  const paneH = Math.max(4, spring - y0 - 2) * VOXEL_SIZE;
  const paneW = Math.max(4, halfW * 2 - 2) * VOXEL_SIZE;
  const midY = y0 + 1 + (spring - y0 - 2) * 0.5;
  glassSpecs.push({
    face,
    plane,
    u: center + 0.5,
    v: midY,
    d: -3.6,
    size: [r3(paneW), r3(paneH)],
    tint: 0x8cb4c9,
  });
}

function stampHarborLantern(g, x, y, z, P, dx = 0, dz = 0) {
  if (dz !== 0) {
    g.box(x, y + 6, Math.min(z, z + dz * 5), x, y + 7, Math.max(z, z + dz * 5), P.iron, MAT_IRON);
  }
  if (dx !== 0) {
    g.box(Math.min(x, x + dx * 5), y + 6, z, Math.max(x, x + dx * 5), y + 7, z, P.iron, MAT_IRON);
  }
  g.box(x - 1, y, z - 1, x + 1, y, z + 1, P.bronze, MAT_FORGED);
  g.box(x - 1, y + 5, z - 1, x + 1, y + 5, z + 1, P.iron, MAT_IRON);
  g.box(x - 1, y + 1, z - 1, x + 1, y + 4, z + 1, P.lanternCore, MAT_LAMP);
  g.box(x, y + 6, z, x, y + 7, z, P.gilt, MAT_BRASS);
}

function stampFacadeMoldings(stamp, u0, u1, P) {
  stamp(u0, 6, 0, u1, 10, 2, P.plinthB, MAT_STONE);
  stamp(u0, 11, 0, u1, 13, 3, P.plinthTrim, MAT_ASHLAR);
  stamp(u0, 61, 0, u1, 63, 2, P.pilaster, MAT_ASHLAR);
  stamp(u0, 64, 0, u1, 66, 3, P.cornice, MAT_ASHLAR);
  for (let u = u0 + 2; u <= u1 - 2; u += 10) {
    stamp(u, 58, 1, u + 1, 60, 2, P.quoinLight, MAT_ASHLAR);
  }
  stamp(u0, 118, 0, u1, 120, 2, P.pilaster, MAT_ASHLAR);
  stamp(u0, 121, 0, u1, 124, 4, P.cornice, MAT_ASHLAR);
  for (let u = u0 + 2; u <= u1 - 3; u += 10) {
    stamp(u, 113, 1, u + 1, 117, 2, P.iron, MAT_IRON);
    stamp(u, 116, 2, u + 1, 120, 4, P.oakPlank, MAT_TIMBER);
  }
}

function stampRusticatedBay(stamp, u0, u1, v0, v1, P) {
  if (u1 - u0 < 6 || v1 - v0 < 8) return;
  for (let v = v0; v <= v1; v += 8) {
    const hi = Math.min(v1, v + 2);
    stamp(u0, v, 0, u1, hi, 2, P.wallB, MAT_ASHLAR);
  }
  for (let u = u0 + 4; u <= u1 - 4; u += 9) {
    stamp(u, v0, 0, u + 1, v1, 2, P.quoinLight, MAT_ASHLAR);
  }
}

function stampBountyBoardNiche(g, axis, wallInner, centerU, y0, halfW, height, P) {
  const y1 = y0 + height;
  if (axis === 'x') {
    const dir = wallInner < MID_X ? -1 : 1;
    const xA = wallInner;
    const xB = wallInner + dir * 2;
    const xMin = Math.min(xA, xB);
    const xMax = Math.max(xA, xB);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(xB, y0, centerU - halfW, xB, y1, centerU + halfW, P.oakPlank, MAT_TIMBER);
    const xProj = wallInner - dir;
    g.box(xMin, y0 - 2, centerU - halfW - 2, xProj, y0 - 1, centerU + halfW + 2, P.oakDark, MAT_TIMBER);
    g.box(xMin, y1 + 1, centerU - halfW - 2, xProj, y1 + 3, centerU + halfW + 2, P.oakDark, MAT_TIMBER);
    g.box(xMin, y0, centerU - halfW - 2, xProj, y1, centerU - halfW - 1, P.oakDark, MAT_TIMBER);
    g.box(xMin, y0, centerU + halfW + 1, xProj, y1, centerU + halfW + 2, P.oakDark, MAT_TIMBER);
    const xPaper = wallInner + dir;
    for (let u = centerU - halfW + 2; u <= centerU + halfW - 5; u += 6) {
      g.box(xPaper, y0 + 4, u, xPaper, y0 + 11, u + 3, P.parchment, MAT_FABRIC);
      g.set(xPaper, y0 + 10, u + 1, P.crimson, MAT_FABRIC);
      if (y1 - y0 >= 22) {
        g.box(xPaper, y0 + 14, u + 1, xPaper, y0 + 21, u + 4, P.parchment, MAT_FABRIC);
        g.set(xPaper, y0 + 20, u + 2, P.bannerGold, MAT_BRASS);
      }
    }
    g.box(xProj, y1 + 4, centerU - halfW, xProj - dir, y1 + 5, centerU + halfW, P.iron, MAT_IRON);
  } else {
    const dir = -1;
    const zA = wallInner;
    const zB = wallInner + dir * 2;
    const zMin = Math.min(zA, zB);
    const zMax = Math.max(zA, zB);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW, y0, zB, centerU + halfW, y1, zB, P.oakPlank, MAT_TIMBER);
    const zProj = wallInner - dir;
    g.box(centerU - halfW - 2, y0 - 2, zMin, centerU + halfW + 2, y0 - 1, zProj, P.oakDark, MAT_TIMBER);
    g.box(centerU - halfW - 2, y1 + 1, zMin, centerU + halfW + 2, y1 + 3, zProj, P.oakDark, MAT_TIMBER);
    g.box(centerU - halfW - 2, y0, zMin, centerU - halfW - 1, y1, zProj, P.oakDark, MAT_TIMBER);
    g.box(centerU + halfW + 1, y0, zMin, centerU + halfW + 2, y1, zProj, P.oakDark, MAT_TIMBER);
    const zPaper = wallInner + dir;
    for (let u = centerU - halfW + 2; u <= centerU + halfW - 5; u += 6) {
      g.box(u, y0 + 4, zPaper, u + 3, y0 + 11, zPaper, P.parchment, MAT_FABRIC);
      g.set(u + 1, y0 + 10, zPaper, P.crimson, MAT_FABRIC);
      if (y1 - y0 >= 22) {
        g.box(u + 1, y0 + 14, zPaper, u + 4, y0 + 21, zPaper, P.parchment, MAT_FABRIC);
        g.set(u + 2, y0 + 20, zPaper, P.bannerGold, MAT_BRASS);
      }
    }
    g.box(centerU - halfW, y1 + 4, zProj, centerU + halfW, y1 + 5, zProj - dir, P.iron, MAT_IRON);
  }
}

function _makeVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; },
    applyQuaternion(q) {
      const ix = q.w * this.x + q.y * this.z - q.z * this.y;
      const iy = q.w * this.y + q.z * this.x - q.x * this.z;
      const iz = q.w * this.z + q.x * this.y - q.y * this.x;
      const iw = -q.x * this.x - q.y * this.y - q.z * this.z;
      this.x = ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y;
      this.y = iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z;
      this.z = iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  };
}

function _makeQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  };
}

function buildKineticSubmeshes(P, opts, bellPivot, signPivot) {
  // 1. Cast-Bronze Recruitment Summoning Bell (10x12x10, 0 matte_voxel)
  const bg = grid(10, 12, 10, VOXEL_SIZE);
  bg.box(4, 9, 4, 5, 11, 5, P.iron, MAT_IRON);
  bg.box(3, 7, 3, 6, 8, 6, P.bronze, MAT_FORGED);
  bg.box(2, 4, 2, 7, 6, 7, P.gilt, MAT_BRASS);
  bg.box(1, 2, 1, 8, 3, 8, P.bronze, MAT_FORGED);
  bg.box(4, 0, 4, 5, 2, 5, P.iron, MAT_IRON);
  const bellHandle = finish(`${entryId}_call_bell`, bg, opts);

  // 2. Swinging Wax-Sealed Bounty Signboard (12x14x4, 0 matte_voxel)
  const sg = grid(12, 14, 4, VOXEL_SIZE);
  sg.box(2, 11, 1, 3, 13, 2, P.iron, MAT_IRON);
  sg.box(8, 11, 1, 9, 13, 2, P.iron, MAT_IRON);
  sg.box(0, 1, 1, 11, 11, 2, P.iron, MAT_FORGED);
  sg.box(1, 2, 1, 10, 10, 2, P.oakPlank, MAT_TIMBER);
  sg.box(3, 3, 0, 8, 9, 3, P.parchment, MAT_FABRIC);
  sg.box(5, 7, 0, 6, 8, 3, P.crimson, MAT_FABRIC);
  const signHandle = finish(`${entryId}_swing_sign`, sg, opts);

  return [
    { name: BELL_NODE, pivot: bellPivot, buffers: bellHandle?.object3D?.buffers || [] },
    { name: SIGN_NODE, pivot: signPivot, buffers: signHandle?.object3D?.buffers || [] },
  ];
}

function mountNamedKineticChildren(handle, submeshes) {
  const obj = handle?.object3D;
  if (!obj) return;
  if (!Array.isArray(obj.children)) obj.children = [];
  const namedMap = new Map();
  for (const sm of submeshes) {
    const ch = {
      name: sm.name,
      type: 'Group',
      position: _makeVec3(sm.pivot[0], sm.pivot[1], sm.pivot[2]),
      quaternion: _makeQuat(0, 0, 0, 1),
      updateMatrix() {},
      buffers: sm.buffers,
      children: [],
    };
    obj.children.push(ch);
    namedMap.set(sm.name, ch);
  }
  const origGet = typeof obj.getObjectByName === 'function' ? obj.getObjectByName.bind(obj) : null;
  obj.getObjectByName = (name) => namedMap.get(name) || (origGet ? origGet(name) : null);
}

function _buildDryRaw(buildId = entryId, ctx = {}) {
  if (buildId && typeof buildId === 'object' && !Array.isArray(buildId)) {
    ctx = buildId;
    buildId = entryId;
  }
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const lod = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const P = buildPalette();
  const { a, b, c, d, grade, plate } = facadePlan;
  const glassSpecs = [];
  const clothSpecs = [];

  // 1. SOLID GROUNDED FOUNDATION (y = 0..grade)
  g.box(a - 4, 0, c - 4, b + 4, grade - 2, d + 4, P.plinthA, MAT_STONE);
  g.box(a - 2, grade - 1, c - 2, b + 2, grade, d + 2, P.plinthTrim, MAT_ASHLAR);
  for (let x = a - 3; x <= b + 3; x += 10) {
    const hF = Math.max(0, Math.round(1.4 + Math.sin(x * 0.14) * 1.1));
    const hR = Math.max(0, Math.round(1.3 + Math.cos(x * 0.16) * 1.0));
    if (hF > 0) g.box(x, 0, d + 3, Math.min(b + 3, x + 4), hF, d + 4, P.mossA, MAT_FOLIAGE);
    if (hR > 0) g.box(x, 0, c - 4, Math.min(b + 3, x + 4), hR, c - 3, P.mossB, MAT_FOLIAGE);
  }

  // Projecting front entry portico plinth + walkable granite steps (rise=2, run=4) + street-level apron
  const porticoZ = 176;
  g.box(68, 0, d, 140, grade, porticoZ, P.plinthB, MAT_STONE);
  // Carve wide entrance steps cleanly under portico arch so street-level apron spans z=176..183 (open W/E/S at z=180..183)
  g.clearBox(82, 5, 168, 126, grade, 176);
  g.box(82, 0, 168, 126, 4, 171, P.plinthTrim, MAT_ASHLAR);
  g.clearBox(82, 3, 172, 126, grade, 176);
  g.box(82, 0, 172, 126, 2, 175, P.plinthB, MAT_ASHLAR);
  g.clearBox(82, 1, 176, 126, grade, 183);
  g.box(68, 0, 176, 140, 0, 183, P.plinthTrim, MAT_ASHLAR);
  for (const [cx0, cx1] of [[68, 75], [133, 140]]) {
    g.box(cx0, 0, porticoZ, cx1, grade + 8, porticoZ + 2, P.quoinDark, MAT_ASHLAR);
    g.box(cx0 - 1, grade + 9, porticoZ - 1, cx1 + 1, grade + 11, porticoZ + 3, P.cornice, MAT_ASHLAR);
  }

  // Ground courtyard granite flagstone paving
  g.box(COURT_X0, grade, COURT_Z0, COURT_X1, grade, COURT_Z1, P.courtyardFlags, MAT_ASHLAR);

  // 2. OUTER PERIMETER GRANITE SHELL (orthogonal xy/zy painted ashlar) + OPEN-CENTER INTERIOR
  g.box(a, grade + 1, c, b, plate, c + 5, P.wallXY, MAT_ASHLAR);
  g.box(a, grade + 1, d - 5, b, plate, d, P.wallXY, MAT_ASHLAR);
  g.box(a, grade + 1, c + 6, a + 5, plate, d - 6, P.wallZY, MAT_ASHLAR);
  g.box(b - 5, grade + 1, c + 6, b, plate, d - 6, P.wallZY, MAT_ASHLAR);

  // Warm oak-planked ground cloister floors around all 4 wings
  g.box(a + 6, grade, c + 6, b - 6, grade, COURT_Z0 - 1, P.oakFloor, MAT_TIMBER);
  g.box(a + 6, grade, COURT_Z1 + 1, b - 6, grade, d - 6, P.oakFloor, MAT_TIMBER);
  g.box(a + 6, grade, COURT_Z0, COURT_X0 - 1, grade, COURT_Z1, P.oakFloor, MAT_TIMBER);
  g.box(COURT_X1 + 1, grade, COURT_Z0, b - 6, grade, COURT_Z1, P.oakFloor, MAT_TIMBER);

  // Floor 2 structural timber ceiling beams & planked gallery deck around all 4 wings
  g.box(a + 6, FLOOR2_Y - 3, c + 6, b - 6, FLOOR2_Y - 1, COURT_Z0 - 1, P.oakDark, MAT_TIMBER);
  g.box(a + 6, FLOOR2_Y, c + 6, b - 6, FLOOR2_Y, COURT_Z0 - 1, P.oakFloor, MAT_TIMBER);
  g.box(a + 6, FLOOR2_Y - 3, COURT_Z1 + 1, b - 6, FLOOR2_Y - 1, d - 6, P.oakDark, MAT_TIMBER);
  g.box(a + 6, FLOOR2_Y, COURT_Z1 + 1, b - 6, FLOOR2_Y, d - 6, P.oakFloor, MAT_TIMBER);
  g.box(a + 6, FLOOR2_Y - 3, COURT_Z0, COURT_X0 - 1, FLOOR2_Y - 1, COURT_Z1, P.oakDark, MAT_TIMBER);
  g.box(a + 6, FLOOR2_Y, COURT_Z0, COURT_X0 - 1, FLOOR2_Y, COURT_Z1, P.oakFloor, MAT_TIMBER);
  g.box(COURT_X1 + 1, FLOOR2_Y - 3, COURT_Z0, b - 6, FLOOR2_Y - 1, COURT_Z1, P.oakDark, MAT_TIMBER);
  g.box(COURT_X1 + 1, FLOOR2_Y, COURT_Z0, b - 6, FLOOR2_Y, COURT_Z1, P.oakFloor, MAT_TIMBER);

  // Ground-floor cloister granite arcade piers & arches facing courtyard
  const northSouthPierXs = [COURT_X0, 81, MID_X, 127, COURT_X1];
  const eastWestPierZs = [COURT_Z0, 76, 100, COURT_Z1];
  for (const px of northSouthPierXs) {
    for (const pz of [COURT_Z0, COURT_Z1]) {
      g.box(px - 3, grade, pz - 3, px + 3, grade + 4, pz + 3, P.plinthTrim, MAT_ASHLAR);
      g.box(px - 2, grade + 5, pz - 2, px + 2, 46, pz + 2, P.quoinLight, MAT_ASHLAR);
      g.box(px - 3, 47, pz - 3, px + 3, 49, pz + 3, P.cornice, MAT_ASHLAR);
    }
  }
  for (const pz of eastWestPierZs) {
    for (const px of [COURT_X0, COURT_X1]) {
      g.box(px - 3, grade, pz - 3, px + 3, grade + 4, pz + 3, P.plinthTrim, MAT_ASHLAR);
      g.box(px - 2, grade + 5, pz - 2, px + 2, 46, pz + 2, P.quoinLight, MAT_ASHLAR);
      g.box(px - 3, 47, pz - 3, px + 3, 49, pz + 3, P.cornice, MAT_ASHLAR);
    }
  }
  g.box(COURT_X0 - 2, 56, COURT_Z0 - 2, COURT_X1 + 2, 62, COURT_Z0 + 2, P.wallB, MAT_ASHLAR);
  g.box(COURT_X0 - 2, 56, COURT_Z1 - 2, COURT_X1 + 2, 62, COURT_Z1 + 2, P.wallB, MAT_ASHLAR);
  g.box(COURT_X0 - 2, 56, COURT_Z0 - 2, COURT_X0 + 2, 62, COURT_Z1 + 2, P.wallB, MAT_ASHLAR);
  g.box(COURT_X1 - 2, 56, COURT_Z0 - 2, COURT_X1 + 2, 62, COURT_Z1 + 2, P.wallB, MAT_ASHLAR);
  for (let i = 0; i < northSouthPierXs.length - 1; i += 1) {
    const cx = Math.floor((northSouthPierXs[i] + northSouthPierXs[i + 1]) * 0.5);
    const halfSpan = Math.floor((northSouthPierXs[i + 1] - northSouthPierXs[i]) * 0.5) - 2;
    for (const pz of [COURT_Z0, COURT_Z1]) {
      for (let dx = -halfSpan; dx <= halfSpan; dx += 1) {
        const yArch = 48 + Math.round(Math.sqrt(Math.max(0, halfSpan * halfSpan - dx * dx)) * 0.65);
        g.box(cx + dx, yArch, pz - 2, cx + dx, 56, pz + 2, P.pilaster, MAT_ASHLAR);
      }
    }
  }
  for (let i = 0; i < eastWestPierZs.length - 1; i += 1) {
    const cz = Math.floor((eastWestPierZs[i] + eastWestPierZs[i + 1]) * 0.5);
    const halfSpan = Math.floor((eastWestPierZs[i + 1] - eastWestPierZs[i]) * 0.5) - 2;
    for (const px of [COURT_X0, COURT_X1]) {
      for (let dz = -halfSpan; dz <= halfSpan; dz += 1) {
        const yArch = 48 + Math.round(Math.sqrt(Math.max(0, halfSpan * halfSpan - dz * dz)) * 0.65);
        g.box(px - 2, yArch, cz + dz, px + 2, 56, cz + dz, P.pilaster, MAT_ASHLAR);
      }
    }
  }
  g.box(COURT_X0 - 3, 63, COURT_Z0 - 3, COURT_X1 + 3, 66, COURT_Z0 + 2, P.cornice, MAT_ASHLAR);
  g.box(COURT_X0 - 3, 63, COURT_Z1 - 2, COURT_X1 + 3, 66, COURT_Z1 + 3, P.cornice, MAT_ASHLAR);
  g.box(COURT_X0 - 3, 63, COURT_Z0 - 3, COURT_X0 + 2, 66, COURT_Z1 + 3, P.cornice, MAT_ASHLAR);
  g.box(COURT_X1 - 2, 63, COURT_Z0 - 3, COURT_X1 + 3, 66, COURT_Z1 + 3, P.cornice, MAT_ASHLAR);

  // 3. 2ND-FLOOR WARM SEASONED OAK TIMBER GALLERY OVERLOOKING COURTYARD
  for (const px of northSouthPierXs) {
    for (const pz of [COURT_Z0, COURT_Z1]) {
      g.box(px - 1, FLOOR2_Y + 1, pz - 1, px + 1, plate - 2, pz + 1, P.oakDark, MAT_TIMBER);
      g.box(px - 2, plate - 5, pz - 2, px + 2, plate - 2, pz + 2, P.oakPlank, MAT_TIMBER);
      g.box(px - 3, plate - 8, pz, px + 3, plate - 6, pz, P.iron, MAT_IRON);
    }
  }
  for (const pz of [76, 100]) {
    for (const px of [COURT_X0, COURT_X1]) {
      g.box(px - 1, FLOOR2_Y + 1, pz - 1, px + 1, plate - 2, pz + 1, P.oakDark, MAT_TIMBER);
      g.box(px - 2, plate - 5, pz - 2, px + 2, plate - 2, pz + 2, P.oakPlank, MAT_TIMBER);
      g.box(px, plate - 8, pz - 3, px, plate - 6, pz + 3, P.iron, MAT_IRON);
    }
  }
  g.box(COURT_X0 - 2, plate - 3, COURT_Z0 - 2, COURT_X1 + 2, plate, COURT_Z0 + 1, P.oakDark, MAT_TIMBER);
  g.box(COURT_X0 - 2, plate - 3, COURT_Z1 - 1, COURT_X1 + 2, plate, COURT_Z1 + 2, P.oakDark, MAT_TIMBER);
  g.box(COURT_X0 - 2, plate - 3, COURT_Z0 - 2, COURT_X0 + 1, plate, COURT_Z1 + 2, P.oakDark, MAT_TIMBER);
  g.box(COURT_X1 - 1, plate - 3, COURT_Z0 - 2, COURT_X1 + 2, plate, COURT_Z1 + 2, P.oakDark, MAT_TIMBER);

  const railY0 = FLOOR2_Y + 2;
  const railY1 = FLOOR2_Y + 15;
  for (const pz of [COURT_Z0, COURT_Z1]) {
    g.box(COURT_X0, railY0, pz - 1, COURT_X1, railY0 + 1, pz + 1, P.oakDark, MAT_TIMBER);
    g.box(COURT_X0, railY1, pz - 1, COURT_X1, railY1 + 2, pz + 1, P.oakLight, MAT_TIMBER);
    for (let x = COURT_X0 + 4; x <= COURT_X1 - 4; x += 4) {
      g.box(x, railY0 + 2, pz, x + 1, railY1 - 1, pz, P.oakPlank, MAT_TIMBER);
    }
  }
  for (const px of [COURT_X0, COURT_X1]) {
    g.box(px - 1, railY0, COURT_Z0, px + 1, railY0 + 1, COURT_Z1, P.oakDark, MAT_TIMBER);
    g.box(px - 1, railY1, COURT_Z0, px + 1, railY1 + 2, COURT_Z1, P.oakLight, MAT_TIMBER);
    for (let z = COURT_Z0 + 4; z <= COURT_Z1 - 4; z += 4) {
      g.box(px, railY0 + 2, z, px, railY1 - 1, z + 1, P.oakPlank, MAT_TIMBER);
    }
  }

  // 4. CARVED STONE TEA-KIOSK & DRY EMPTY CLOSED-SHELL WATER BASIN CAVITY (0 WATER VOXELS)
  g.box(85, grade + 1, 71, 123, 12, 105, P.quoinLight, MAT_ASHLAR);
  g.box(84, 13, 70, 124, 14, 106, P.cornice, MAT_ASHLAR);
  g.clearBox(BASIN_CAVITY_VOX.x0, BASIN_CAVITY_VOX.y0, BASIN_CAVITY_VOX.z0, BASIN_CAVITY_VOX.x1, 14, BASIN_CAVITY_VOX.z1);
  g.box(BASIN_CAVITY_VOX.x0, grade, BASIN_CAVITY_VOX.z0, BASIN_CAVITY_VOX.x1, grade, BASIN_CAVITY_VOX.z1, P.plinthA, MAT_STONE);
  for (const sx of [89, 119]) {
    g.box(sx, 11, MID_Z - 2, sx, 14, MID_Z + 2, P.bronze, MAT_FORGED);
    g.set(sx, 12, MID_Z, P.gilt, MAT_BRASS);
  }
  for (const kx of [87, 121]) {
    for (const kz of [73, 103]) {
      g.box(kx - 2, 15, kz - 2, kx + 2, 17, kz + 2, P.pilaster, MAT_ASHLAR);
      g.box(kx - 1, 18, kz - 1, kx + 1, 43, kz + 1, P.wallA, MAT_ASHLAR);
      g.box(kx - 2, 44, kz - 2, kx + 2, 46, kz + 2, P.cornice, MAT_ASHLAR);
      g.box(kx - 2, 41, kz, kx + 2, 42, kz, P.iron, MAT_IRON);
    }
  }
  g.box(84, 46, 70, 124, 48, 74, P.oakDark, MAT_TIMBER);
  g.box(84, 46, 102, 124, 48, 106, P.oakDark, MAT_TIMBER);
  g.box(84, 46, 70, 88, 48, 106, P.oakDark, MAT_TIMBER);
  g.box(120, 46, 70, 124, 48, 106, P.oakDark, MAT_TIMBER);
  for (let i = 0; i <= 14; i += 1) {
    const x0 = 83 + i;
    const x1 = 125 - i;
    const z0 = 69 + i;
    const z1 = 107 - i;
    if (x0 > x1 || z0 > z1) break;
    g.box(x0, 49 + i, z0, x1, 49 + i, z1, P.kioskTile, MAT_TILE);
    g.set(x0, 49 + i, z0, P.bronze, MAT_BRASS);
    g.set(x1, 49 + i, z0, P.bronze, MAT_BRASS);
    g.set(x0, 49 + i, z1, P.bronze, MAT_BRASS);
    g.set(x1, 49 + i, z1, P.bronze, MAT_BRASS);
  }
  g.clearBox(89, 49, 75, 119, 55, 101);
  g.box(MID_X - 1, 64, MID_Z - 1, MID_X + 1, 66, MID_Z + 1, P.bronze, MAT_FORGED);
  g.box(MID_X, 67, MID_Z, MID_X, 71, MID_Z, P.gilt, MAT_BRASS);
  // Warm courtyard tea-kiosk hanging lantern
  g.box(MID_X, 49, MID_Z, MID_X, 55, MID_Z, P.iron, MAT_IRON);
  g.box(MID_X - 1, 45, MID_Z - 1, MID_X + 1, 48, MID_Z + 1, P.lanternCore, MAT_LAMP);

  g.box(94, grade + 1, 108, 114, grade + 6, 113, P.pilaster, MAT_ASHLAR);
  g.box(93, grade + 7, 107, 115, grade + 8, 114, P.cornice, MAT_ASHLAR);
  g.box(102, grade + 9, 109, 106, grade + 14, 112, P.bronzeCraft, MAT_FORGED);
  g.box(103, grade + 15, 110, 105, grade + 16, 111, P.gilt, MAT_BRASS);
  for (const px of [68, 140]) {
    g.box(px - 4, grade + 1, MID_Z - 4, px + 4, grade + 7, MID_Z + 4, P.quoinLight, MAT_ASHLAR);
    g.box(px - 3, grade + 8, MID_Z - 3, px + 3, grade + 10, MID_Z + 3, P.mossB, MAT_FOLIAGE);
    g.box(px - 2, grade + 11, MID_Z - 2, px, grade + 12, MID_Z, P.flowerA, MAT_FOLIAGE);
    g.box(px + 1, grade + 11, MID_Z + 1, px + 2, grade + 12, MID_Z + 2, P.flowerB, MAT_FOLIAGE);
  }

  // 5. CARVED SW CORNER STAIRCASE (rise=2, run=4, width=16 -> 26.6 deg, LOD0 & LOD1 walkable), INTERIOR BOUNTY NICHES & WARM CLOISTER LANTERNS
  g.clearBox(20, FLOOR2_Y - 3, 61, 36, FLOOR2_Y, 153);
  g.clearBox(37, FLOOR2_Y - 3, 137, 63, FLOOR2_Y, 153);
  for (let s = 0; s < 11; s += 1) {
    const sx1 = 79 - s * 4;
    const sx0 = sx1 - 3;
    const sy = FLOOR1_Y + (s + 1) * 2;
    g.box(sx0, FLOOR1_Y + 1, 137, sx1, sy, 153, s % 2 === 0 ? P.oakPlank : P.oakLight, MAT_TIMBER);
  }
  g.box(20, FLOOR1_Y + 1, 137, 35, 28, 153, P.quoinDark, MAT_ASHLAR);
  g.box(20, 28, 137, 35, 28, 153, P.oakFloor, MAT_TIMBER);
  for (let s = 0; s < 19; s += 1) {
    const sz1 = 136 - s * 4;
    const sz0 = sz1 - 3;
    const sy = 28 + (s + 1) * 2;
    g.box(20, 28, sz0, 35, sy, sz1, s % 2 === 0 ? P.oakPlank : P.oakLight, MAT_TIMBER);
  }
  g.box(37, FLOOR2_Y + 1, 61, 38, FLOOR2_Y + 15, 136, P.oakDark, MAT_TIMBER);
  g.clearBox(37, FLOOR2_Y + 3, 63, 38, FLOOR2_Y + 13, 134);
  for (let z = 65; z <= 133; z += 4) {
    g.box(37, FLOOR2_Y + 3, z, 37, FLOOR2_Y + 13, z + 1, P.oakPlank, MAT_TIMBER);
  }

  stampBountyBoardNiche(g, 'x', a + 5, 42, 16, 11, 24, P);
  stampBountyBoardNiche(g, 'x', a + 5, 82, 16, 11, 24, P);
  stampBountyBoardNiche(g, 'x', b - 5, 42, 16, 11, 24, P);
  stampBountyBoardNiche(g, 'x', b - 5, 88, 16, 11, 24, P);
  stampBountyBoardNiche(g, 'x', b - 5, 130, 16, 11, 24, P);
  stampBountyBoardNiche(g, 'z', c + 5, 58, 16, 12, 24, P);
  stampBountyBoardNiche(g, 'z', c + 5, 150, 16, 12, 24, P);

  g.box(164, grade + 1, 78, 174, grade + 14, 98, P.oakDark, MAT_TIMBER);
  g.box(163, grade + 15, 77, 175, grade + 16, 99, P.oakLight, MAT_TIMBER);
  g.box(167, grade + 17, 84, 171, grade + 17, 92, P.parchment, MAT_FABRIC);
  g.box(88, FLOOR2_Y + 1, 136, 120, FLOOR2_Y + 13, 146, P.oakDark, MAT_TIMBER);
  g.box(86, FLOOR2_Y + 14, 134, 122, FLOOR2_Y + 15, 148, P.oakLight, MAT_TIMBER);
  g.box(94, FLOOR2_Y + 16, 138, 114, FLOOR2_Y + 16, 144, P.parchment, MAT_FABRIC);

  // Warm interior cloister hanging lanterns on both 1F and 2F so windows glow warmly
  for (const [lx, ly, lz] of [
    [42, 44, 52], [42, 44, 116], [172, 44, 60], [172, 44, 116],
    [58, 44, 36], [150, 44, 36], [58, 44, 132], [150, 44, 140],
    [42, 102, 52], [42, 102, 116], [172, 102, 60], [172, 102, 116],
    [58, 102, 36], [150, 102, 36], [58, 102, 132], [150, 102, 140],
  ]) {
    g.box(lx, ly + 4, lz, lx, ly + 7, lz, P.iron, MAT_IRON);
    g.box(lx - 1, ly, lz - 1, lx + 1, ly + 3, lz + 1, P.lanternCore, MAT_LAMP);
  }

  // 6. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF & FRONT PORTICO
  const front = typedWallFrame(g, 'front', d, MAT_ASHLAR);
  const rear = typedWallFrame(g, 'rear', c, MAT_ASHLAR);
  const left = typedWallFrame(g, 'left', a, MAT_ASHLAR);
  const right = typedWallFrame(g, 'right', b, MAT_ASHLAR);

  stampFacadeMoldings(front, a, b, P);
  for (const px of [a + 4, 44, 72, 136, 164, b - 4]) {
    g.box(px - 4, 0, d - 3, px + 4, grade, d + 4, P.plinthA, MAT_STONE);
    steppedPier(front, { center: px, base: grade, spring: 60, half: 3, stone: P.quoinLight, trim: P.cornice });
    steppedPier(front, { center: px, base: 66, spring: 120, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  g.clearBox(81, grade + 1, d - 6, 126, 60, d + 3);
  front(78, grade + 1, -5, 80, 60, 2, P.pilaster, MAT_ASHLAR);
  front(127, grade + 1, -5, 129, 60, 2, P.pilaster, MAT_ASHLAR);
  front(77, 61, -5, 130, 63, 3, P.cornice, MAT_ASHLAR);
  front(MID_X - 4, 61, -2, MID_X + 4, 65, 4, P.pilaster, MAT_ASHLAR);
  g.clearBox(93, FLOOR2_Y + 1, d - 6, 114, 106, d + 3);
  archRing(front, { center: MID_X, spring: 96, radius: 11, thickness: 3, depth: 5, stone: P.pilaster, joint: P.quoinDark, key: P.cornice });

  for (const wx of [30, 58, 150, 178]) {
    const hw = wx === 30 || wx === 178 ? 6 : 7;
    carveMullionWindow(g, 'front', d, front, P, { center: wx, y0: 19, height: 31, halfW: hw, transoms: [32], hasArch: true }, glassSpecs);
    carveMullionWindow(g, 'front', d, front, P, { center: wx, y0: 73, height: 35, halfW: hw, transoms: [86, 98], hasArch: true }, glassSpecs);
  }
  for (const wx of [81, 127]) {
    carveMullionWindow(g, 'front', d, front, P, { center: wx, y0: 75, height: 31, halfW: 5, transoms: [88], hasArch: true }, glassSpecs);
  }

  // Projecting Stepped Stone Front Entry Portico (z = 160..176)
  const porticoFace = typedWallFrame(g, 'front', porticoZ, MAT_ASHLAR);
  for (const px of [69, 78, 130, 139]) {
    steppedPier(porticoFace, { center: px, base: grade, spring: 46, half: 3, stone: P.quoinLight, trim: P.cornice });
    g.box(px - 2, 47, d, px + 2, 62, porticoZ, P.wallB, MAT_ASHLAR);
  }
  archRing(porticoFace, { center: MID_X, spring: 39, radius: 23, thickness: 4, depth: 6, stone: P.pilaster, joint: P.quoinDark, key: P.cornice });
  g.box(67, 61, d, 141, 66, porticoZ + 2, P.wallB, MAT_ASHLAR);
  g.box(66, 66, d, 142, 68, porticoZ + 3, P.cornice, MAT_ASHLAR);
  // Wrought-iron yoke inside portico ceiling supporting kinetic `bounty_atrium_call_bell`
  g.box(MID_X - 4, 59, 167, MID_X + 4, 60, 169, P.iron, MAT_IRON);
  // Wrought-iron scroll bracket on front-right portico cheek pier supporting `bounty_notice_swing_sign`
  g.box(141, 50, 174, 148, 52, 177, P.iron, MAT_IRON);
  g.box(141, 44, 174, 143, 50, 176, P.iron, MAT_IRON);

  for (let x = 70; x <= 138; x += 4) {
    g.box(x, 69, porticoZ, x + 1, 78, porticoZ + 1, P.iron, MAT_IRON);
  }
  g.box(68, 79, porticoZ - 1, 140, 80, porticoZ + 2, P.cornice, MAT_ASHLAR);

  for (let step = 0; step < 5; step += 1) {
    const hw = 18 - step * 3;
    g.box(MID_X - hw, 69 + step * 3, porticoZ - 1, MID_X + hw, 71 + step * 3, porticoZ + 2, P.pilaster, MAT_ASHLAR);
  }
  g.box(MID_X - 7, 72, porticoZ + 2, MID_X + 7, 81, porticoZ + 3, P.iron, MAT_IRON);
  g.box(MID_X - 5, 74, porticoZ + 3, MID_X + 5, 79, porticoZ + 3, P.bronze, MAT_FORGED);
  g.box(MID_X - 2, 75, porticoZ + 4, MID_X + 2, 78, porticoZ + 4, P.gilt, MAT_BRASS);
  for (let i = -8; i <= 8; i += 1) {
    g.set(MID_X + i, 77 + Math.round(i * 0.6), porticoZ + 3, P.iron, MAT_IRON);
    g.set(MID_X + i, 77 - Math.round(i * 0.6), porticoZ + 3, P.iron, MAT_IRON);
  }
  stampHarborLantern(g, 71, 24, porticoZ + 5, P, 0, -1);
  stampHarborLantern(g, 137, 24, porticoZ + 5, P, 0, -1);

  // Rear, Left, Right Facades
  stampFacadeMoldings(rear, a, b, P);
  for (const px of [a + 4, 44, 74, 134, 164, b - 4]) {
    g.box(px - 4, 0, c - 4, px + 4, grade, c + 3, P.plinthA, MAT_STONE);
    steppedPier(rear, { center: px, base: grade, spring: 60, half: 3, stone: P.quoinLight, trim: P.cornice });
    steppedPier(rear, { center: px, base: 66, spring: 120, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  for (const wx of [29, 59, 86, 122, 149, 179]) {
    const hw = wx === 86 || wx === 122 ? 5 : 7;
    carveMullionWindow(g, 'rear', c, rear, P, { center: wx, y0: 19, height: 31, halfW: hw, transoms: [32], hasArch: true }, glassSpecs);
    carveMullionWindow(g, 'rear', c, rear, P, { center: wx, y0: 73, height: 35, halfW: hw, transoms: [86, 98], hasArch: true }, glassSpecs);
  }

  stampFacadeMoldings(left, c, d, P);
  for (const pz of [c + 4, 46, 74, 102, 130, d - 4]) {
    g.box(a - 4, 0, pz - 4, a + 3, grade, pz + 4, P.plinthA, MAT_STONE);
    steppedPier(left, { center: pz, base: grade, spring: 60, half: 3, stone: P.quoinLight, trim: P.cornice });
    steppedPier(left, { center: pz, base: 66, spring: 120, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  for (const wz of [33, 60, 88, 116, 143]) {
    carveMullionWindow(g, 'left', a, left, P, { center: wz, y0: 19, height: 31, halfW: 6, transoms: [32], hasArch: true }, glassSpecs);
    carveMullionWindow(g, 'left', a, left, P, { center: wz, y0: 73, height: 35, halfW: 6, transoms: [86, 98], hasArch: true }, glassSpecs);
  }

  stampFacadeMoldings(right, c, d, P);
  for (const pz of [c + 4, 46, 74, 102, 130, d - 4]) {
    g.box(b - 3, 0, pz - 4, b + 4, grade, pz + 4, P.plinthA, MAT_STONE);
    steppedPier(right, { center: pz, base: grade, spring: 60, half: 3, stone: P.quoinLight, trim: P.cornice });
    steppedPier(right, { center: pz, base: 66, spring: 120, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  for (const wz of [33, 60, 88, 116, 143]) {
    carveMullionWindow(g, 'right', b, right, P, { center: wz, y0: 19, height: 31, halfW: 6, transoms: [32], hasArch: true }, glassSpecs);
    carveMullionWindow(g, 'right', b, right, P, { center: wz, y0: 73, height: 35, halfW: 6, transoms: [86, 98], hasArch: true }, glassSpecs);
  }

  stampRusticatedBay(front, a + 8, 22, 16, 56, P);
  stampRusticatedBay(front, 186, b - 8, 16, 56, P);

  // 7. PITCHED BLUE-SLATE CLOISTER ROOFS SLOPING INWARD AROUND ALL 4 WINGS
  const rx0 = a - 5;
  const rx1 = b + 5;
  const rz0 = c - 5;
  const rz1 = d + 5;
  const ix0 = COURT_X0 - 2;
  const ix1 = COURT_X1 + 2;
  const iz0 = COURT_Z0 - 2;
  const iz1 = COURT_Z1 + 2;

  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      if (x > ix0 && x < ix1 && z > iz0 && z < iz1) continue;
      const dOut = Math.min(x - rx0, rx1 - x, z - rz0, rz1 - z);
      const dIn = Math.max(ix0 - x, x - ix1, iz0 - z, z - iz1);
      const rise = Math.min(26, Math.round(Math.min(dOut, dIn) * 1.15));
      const yTop = plate + rise;
      const isRidge = Math.abs(dOut - dIn) <= 1 && rise >= 18;
      const courseColor = Math.floor(rise / 4) % 2 === 0 ? P.roofSlate : P.roofSub;

      g.box(x, yTop - 2, z, x, yTop - 1, z, P.roofDark, MAT_TIMBER);
      g.set(x, yTop, z, courseColor, MAT_TILE);

      if ((x % 24 === 0 || z % 24 === 0) && rise > 2 && !isRidge) {
        g.set(x, yTop + 1, z, P.roofLight, MAT_TILE);
      }
      if (isRidge) {
        g.box(x, yTop + 1, z, x, yTop + 2, z, P.bronze, MAT_FORGED);
        if ((x + z) % 14 === 0) {
          g.box(x, yTop + 3, z, x, yTop + 4, z, P.gilt, MAT_BRASS);
        }
      }
    }
  }
  g.box(ix0, plate - 1, iz0, ix1, plate, iz0, P.verdigris, MAT_FORGED);
  g.box(ix0, plate - 1, iz1, ix1, plate, iz1, P.verdigris, MAT_FORGED);
  g.box(ix0, plate - 1, iz0, ix0, plate, iz1, P.verdigris, MAT_FORGED);
  g.box(ix1, plate - 1, iz0, ix1, plate, iz1, P.verdigris, MAT_FORGED);

  // 8. REAR SCRIBE-WING HEARTH & TRUE CONTINUOUS HOLLOW CHIMNEY FLUE
  g.box(96, 0, 10, 112, 64, 20, P.quoinDark, MAT_ASHLAR);
  g.box(95, 64, 9, 113, 66, 21, P.cornice, MAT_ASHLAR);
  g.box(97, 67, 10, 111, 122, 20, P.quoinLight, MAT_ASHLAR);
  g.box(96, 122, 9, 112, 124, 21, P.cornice, MAT_ASHLAR);
  for (const cy of [24, 44, 84, 104]) {
    g.box(95, cy, 9, 113, cy + 2, 11, P.pilaster, MAT_ASHLAR);
  }
  g.box(98, 125, 10, 110, 164, 19, P.wallB, MAT_ASHLAR);
  g.box(97, 164, 9, 111, 166, 20, P.cornice, MAT_ASHLAR);

  g.box(96, grade + 1, 20, 112, 34, 27, P.quoinDark, MAT_ASHLAR);
  g.box(94, 35, 20, 114, 38, 29, P.cornice, MAT_ASHLAR);
  g.clearBox(99, grade + 1, 13, 109, 28, 28);
  g.box(99, grade + 1, 12, 109, 24, 13, P.iron, MAT_IRON);
  g.box(100, grade + 2, 16, 108, grade + 3, 21, P.iron, MAT_IRON);
  g.box(101, grade + 1, 17, 107, grade + 2, 20, P.hearthEmber, MAT_LAMP);
  g.clearBox(101, 16, 12, 107, 166, 16);
  for (const cx of [98, 109]) {
    for (const cz of [10, 17]) {
      g.box(cx, 167, cz, cx + 1, 169, cz + 1, P.quoinDark, MAT_ASHLAR);
    }
  }
  g.box(97, 170, 9, 111, 171, 20, P.iron, MAT_IRON);

  // 9. MASONRY-BACKED BANNER BRACKETS WITH 3-PIN COLLARS (8/8 KEPT, 0 DROPPED)
  // Front portico crimson pennants anchored against solid portico cheek piers (x = 76, 132)
  for (const bx of [76, 132]) {
    porticoFace(bx - 5, 55, 2, bx + 5, 56, 6, P.iron, MAT_IRON);
    for (const du of [-4, 0, 4]) porticoFace(bx + du, 54, 4, bx + du, 57, 6, P.gilt, MAT_BRASS);
    clothSpecs.push({ pos: [bx + 0.5, 41.2, porticoZ + 6.2], size: [0.68, 1.85], tint: 0x7d2924, pin: 'top', amplitude: 0.055 });
  }
  // Upper front facade gold recruitment pennants anchored against solid granite piers (x = 44, 164)
  for (const bx of [44, 164]) {
    front(bx - 5, 108, 2, bx + 5, 109, 6, P.bronze, MAT_FORGED);
    for (const du of [-4, 0, 4]) front(bx + du, 107, 4, bx + du, 110, 6, P.gilt, MAT_BRASS);
    clothSpecs.push({ pos: [bx + 0.5, 94.6, d + 6.2], size: [0.64, 1.8], tint: 0xb8862d, pin: 'top', amplitude: 0.06 });
  }
  // Rear facade flanking guild pennants anchored against solid north piers (x = 44, 164)
  for (const [bx, tint] of [[44, 0x7d2924], [164, 0xb8862d]]) {
    rear(bx - 5, 108, 2, bx + 5, 109, 6, P.bronze, MAT_FORGED);
    for (const du of [-4, 0, 4]) rear(bx + du, 107, 4, bx + du, 110, 6, P.gilt, MAT_BRASS);
    clothSpecs.push({ pos: [bx + 0.5, 94.6, c - 6.2], size: [0.64, 1.8], rotation: [0, Math.PI, 0], tint, pin: 'top', amplitude: 0.055 });
  }
  // Side facade guild pennants anchored against solid side piers (z = 74, 102 -> center pier 74)
  left(74 - 5, 108, 2, 74 + 5, 109, 6, P.iron, MAT_IRON);
  for (const du of [-4, 0, 4]) left(74 + du, 107, 4, 74 + du, 110, 6, P.gilt, MAT_BRASS);
  clothSpecs.push({ pos: [a - 6.2, 95.0, 74.5], size: [0.62, 1.75], rotation: [0, Math.PI * 0.5, 0], tint: 0x7d2924, pin: 'top', amplitude: 0.06 });

  right(74 - 5, 108, 2, 74 + 5, 109, 6, P.iron, MAT_IRON);
  for (const du of [-4, 0, 4]) right(74 + du, 107, 4, 74 + du, 110, 6, P.gilt, MAT_BRASS);
  clothSpecs.push({ pos: [b + 6.2, 95.0, 74.5], size: [0.62, 1.75], rotation: [0, Math.PI * 0.5, 0], tint: 0xb8862d, pin: 'top', amplitude: 0.06 });

  // Measure exact occupied bounds STRICTLY AFTER all carvings & additions
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, side ? r4(Math.PI * 0.5) : 0, 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze(cs.rotation ? cs.rotation.map((v) => r4(v)) : [0, 0, 0]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: +(idx * 0.79).toFixed(3),
      })
    )
  );

  const bellPivot = local(MID_X + 0.5, 51.0, 168.0);
  const signPivot = local(145.5, 42.0, 175.5);
  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: bellPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
  ]);

  effectiveCtx.inspectGrid?.(g, 'root');
  const finishOpts = { ...effectiveCtx, lodLevel: lod, inspectGrid: undefined };
  const handle = finish(buildId, g, finishOpts, {
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    frontageSpec,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    groundOffsetY: 0,
  });

  const submeshes = buildKineticSubmeshes(P, finishOpts, bellPivot, signPivot);
  mountNamedKineticChildren(handle, submeshes);

  handle.entryId = buildId;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = runtimeKineticParts;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.groundOffsetY = 0;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0.4375, 4.1875]);

export const colliders = Object.freeze([
  Object.freeze({
    id: `${entryId}_col_plinth`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'atrium_granite_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -6.0313, y: 0, z: -5.4688 }),
      max: Object.freeze({ x: 6.0313, y: 0.04, z: 5.4688 }),
    }),
  }),
  Object.freeze({
    id: `${entryId}_col_roof`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 1,
    revision: 1,
    tag: 'cloister_slate_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -6.0313, y: 7.75, z: -5.4688 }),
      max: Object.freeze({ x: 6.0313, y: 10.75, z: 5.4688 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.4375 }),
    Object.freeze({ floorId: 1, topY: 4.1875 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: 'south_portico_entry', kind: 'street', at: Object.freeze([0, 0.0625, 5.25]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: 'tea_kiosk_basin_cavity', kind: 'decorative', at: Object.freeze([0, 0.4375, -0.5]) }),
    Object.freeze({ id: 'portico_upper_balcony', kind: 'decorative', at: Object.freeze([0, 4.3125, 4.25]) }),
    Object.freeze({ id: 'stair_sw_landing', kind: 'decorative', at: Object.freeze([-4.5, 1.8125, 2.9375]) }),
    Object.freeze({ id: 'east_reception_counter_top', kind: 'decorative', at: Object.freeze([4, 1.5, -0.5625]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'atrium_plinth_masonry_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'west_and_east_plinth_seats',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-5.875, 0.25, -4.9375]),
            Object.freeze([5.75, 0.25, 4.0625]),
          ]),
        }),
        Object.freeze({
          id: 'north_and_south_plinth_seats',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-0.25, 0.25, -5.3125]),
            Object.freeze([2, 0.25, 4.8125]),
          ]),
        }),
      ]),
    }),
  ]),
});

const _BOUNTY_ROOMS = [
  { roomId: 'f0_cloister_hall', floorId: 0, kind: 'hall', x: 0, z: 2.0, hx: 4.95, hz: 1.7, floorY: 0.4375, ceiling: 3.5 },
  { roomId: 'f0_west_courtyard', floorId: 0, kind: 'hall', x: -2.06, z: -0.5, hx: 0.7, hz: 2.1, floorY: 0.4375, ceiling: 3.5 },
  { roomId: 'f0_east_courtyard', floorId: 0, kind: 'hall', x: 2.06, z: -0.5, hx: 0.7, hz: 2.1, floorY: 0.4375, ceiling: 3.5 },
  { roomId: 'f1_west_gallery', floorId: 1, kind: 'corridor', x: -3.25, z: -0.5, hx: 1.8, hz: 3.9, floorY: 4.1875, ceiling: 3.4 },
  { roomId: 'f1_east_gallery', floorId: 1, kind: 'office', x: 1.75, z: -0.5, hx: 3.2, hz: 3.9, floorY: 4.1875, ceiling: 3.4 },
];
const _BOUNTY_TARGETS = [
  { id: 'target_f0_cloister_hall', kind: 'room', at: [-1.5, 0.4375, 3.0] },
  { id: 'target_f0_west_courtyard', kind: 'room', at: [-1.625, 0.4375, -0.5] },
  { id: 'target_f0_east_courtyard', kind: 'room', at: [1.625, 0.4375, -0.5] },
  { id: 'target_f1_west_gallery', kind: 'room', at: [-3.375, 4.1875, -0.5625] },
  { id: 'target_f1_east_gallery', kind: 'room', at: [1.625, 4.1875, 2.9375] },
];
const _BOUNTY_CONNECTORS = [
  { id: 'door_f0_cloister_west', kind: 'doorway', from: 'f0_cloister_hall', to: 'f0_west_courtyard', points: [[-2.1875, 0.4375, 1.95], [-2.1875, 0.4375, 0.8]] },
  { id: 'door_f0_cloister_east', kind: 'doorway', from: 'f0_cloister_hall', to: 'f0_east_courtyard', points: [[2.125, 0.4375, 2.5], [2.125, 0.4375, 0.8]] },
  { id: 'stair_f0_f1', kind: 'stair', from: 'f0_cloister_hall', to: 'f1_west_gallery' },
  { id: 'door_f1_galleries', kind: 'doorway', from: 'f1_west_gallery', to: 'f1_east_gallery', points: [[-2.0, 4.1875, -3.1875], [0.5, 4.1875, -3.1875]] },
];
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.0626, 10.75, 10.9376], options: ['plan_primary'] },
    { id: 'finish_trim', kind: 'wall', at: [0.5, 0.4375, 1.9375], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_f1', kind: 'stair', at: [-2.975, 0.4375, -0.025], yaw: 0, sizeM: [4.4, 4.4, 7.4], options: ['stair_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_f0_f1_flight', kind: 'stair', widthM: 0.9, points: [[1.475, 0, 2.975], [-1.475, 1.375, 2.975], [-1.475, 3.75, -2.975]] },
    { id: 'plan_primary', kind: 'plan', use: 'landmark', rooms: _BOUNTY_ROOMS, connectors: _BOUNTY_CONNECTORS, targets: _BOUNTY_TARGETS, parts: [{ id: 'finish_trim', roomId: 'f0_cloister_hall' }] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildDryRaw(...args);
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
    handle.architecture = architecture;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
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
  buildingMeta,
  colliders,
  architecture,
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
