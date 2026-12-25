/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la13_tannery_drying_shed.js
 * Unified Single Gold Version (Batch L2-Arch #32) — Capital & Frontier Guild Hall:
 * `c6_guild_tannery_drying_shed` (Frontier Guild Tannery Drying Shed / 制革晾皮晒坊).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (`ashlar`, `stone`, `plaster`,
 *   `timber`, `tile`, `fabric`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) across the slope-ready
 *   cut-stone foundation (`GRADE = 14`, `minY = -0.875m`, single guarded Y-shift), frontier ashlar
 *   1F fleshing workshop, half-timbered cream plaster 2F ventilated drying loft, steep timber-shingle
 *   pitched roof with louvered ridge monitor & 4 dormers, and multi-tier exterior hide-stretching
 *   drying racks.
 * - Twin open-air East side-yard recessed stone tanning vats (`east_lime_soaking_vat`,
 *   `east_bark_tannin_vat`) authored strictly as watertight dry closed-shell `fluidContainers`
 *   (`closedShell: true, initialMass: 0`, ZERO static water voxels).
 * - Separable compact `VoxelCraftGrid` kinetic signboard (`tannery_guild_hide_sign`, valid
 *   `SurfaceSpec` mode `'oscillate'`, exact integer voxel offset to `ctx.inspectGrid`).
 * - Zero occluded glazing (`0/26` occluded glass panes without louver wipeout), zero floating/
 *   dropped/shifted/declipped cloth (`0.00` vox pin gap on iron/brass clamp collars across all 10
 *   hanging leather hides, zero post-build snap bandaids), and zero blocked doors.
 * - Reconciled 11-socket union (`la13 + p3b`), `roomKit`, and frozen 10-field pure-data
 *   `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_guild_tannery_drying_shed';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 204;
const H = 186;
const D = 152;

const MAT_ASHLAR = 'ashlar';
const MAT_STONE = 'stone';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const A = 20;
const B = 166;
const C = 22;
const D_WALL = 128;
const MID = 93;
const ZMID = 75;
const GRADE = 14;
const FLOOR2 = 64;
const PLATE = 114;

// Reference occupied center (X=11..195 -> cx=103.5; Z=12..141 -> cz=77.0)
const REF_CX = 103.5;
const REF_CZ = 77.0;
const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4((gy - GRADE) * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

const VAT_CENTER_X = 181.5;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  midZ: ZMID,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

// Dry closed-shell recessed open-air stone tanning vats in East side yard (ZERO static water voxels!)
const waterBasin = Object.freeze({
  coordinateSpace: 'local_meters',
  dryCavityBaked: true,
  limeSoakingVat: Object.freeze({
    shape: 'rectangle',
    center: Object.freeze([refX(VAT_CENTER_X), refZ(55.5)]),
    innerSizeMeters: Object.freeze([17 * VS, 25 * VS]),
    outerSizeMeters: Object.freeze([23 * VS, 31 * VS]),
    floorY: refY(15),
    rimY: refY(26),
    waterSurfaceY: refY(23),
  }),
  barkTanninVat: Object.freeze({
    shape: 'rectangle',
    center: Object.freeze([refX(VAT_CENTER_X), refZ(95.5)]),
    innerSizeMeters: Object.freeze([17 * VS, 25 * VS]),
    outerSizeMeters: Object.freeze([23 * VS, 31 * VS]),
    floorY: refY(15),
    rimY: refY(26),
    waterSurfaceY: refY(23),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'east_lime_soaking_vat',
    closedShell: true,
    initialMass: 0,
    capacityL: 980,
    spillRimY: refY(26),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_lime_soaking_vat_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: refX(VAT_CENTER_X), y: refY(26), z: refZ(55.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.48,
      }),
      Object.freeze({
        id: 'east_lime_soaking_vat_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: refX(VAT_CENTER_X), y: refY(25), z: refZ(43.5) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.08,
      }),
      Object.freeze({
        id: 'east_lime_soaking_vat_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: refX(VAT_CENTER_X), y: refY(25), z: refZ(67.5) }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 0.08,
      }),
    ]),
  }),
  Object.freeze({
    id: 'east_bark_tannin_vat',
    closedShell: true,
    initialMass: 0,
    capacityL: 980,
    spillRimY: refY(26),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_bark_tannin_vat_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: refX(VAT_CENTER_X), y: refY(26), z: refZ(95.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.48,
      }),
      Object.freeze({
        id: 'east_bark_tannin_vat_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: refX(VAT_CENTER_X), y: refY(25), z: refZ(83.5) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.08,
      }),
      Object.freeze({
        id: 'east_bark_tannin_vat_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: refX(VAT_CENTER_X), y: refY(25), z: refZ(107.5) }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 0.08,
      }),
    ]),
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'tannery_guild_hide_sign',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([refX(118), refY(55), refZ(D_WALL + 4)]),
    amplitude: 0.16,
    speed: 1.5,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL + 14) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL - 14) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(54), y: 0, z: refZ(76) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(40), y: 0.75, z: refZ(76) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(58), y: 0, z: refZ(76) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(132), y: 0, z: refZ(96) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(146), y: 0.75, z: refZ(96) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(128), y: 0, z: refZ(96) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_ledger_lectern_text',
    kind: 'text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(132), y: 0, z: refZ(64) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(146), y: 0.85, z: refZ(64) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(128), y: 0, z: refZ(64) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(ZMID + 14) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 1.4, z: refZ(ZMID) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(ZMID + 18) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_basin_water_draw',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(168), y: 0, z: refZ(95.5) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(VAT_CENTER_X), y: refY(26), z: refZ(95.5) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(166), y: 0, z: refZ(95.5) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'tannery_south_arch_door_socket',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL - 14) }) }),
  }),
  Object.freeze({
    id: 'tannery_signboard_hinge_socket',
    kind: 'control',
    part: 'tannery_guild_hide_sign',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(118), y: 0, z: refZ(D_WALL + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(118), y: refY(50), z: refZ(D_WALL + 4) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(118), y: 0, z: refZ(D_WALL + 18) }) }),
  }),
  Object.freeze({
    id: 'fleshing_scraping_bench_socket',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(52), y: 0, z: refZ(76) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(40), y: 0.75, z: refZ(76) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(56), y: 0, z: refZ(76) }) }),
  }),
  Object.freeze({
    id: 'lime_tanning_vat_water_socket',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(168), y: 0, z: refZ(55.5) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(VAT_CENTER_X), y: refY(26), z: refZ(55.5) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(166), y: 0, z: refZ(55.5) }) }),
  }),
  Object.freeze({
    id: 'workshop_charcoal_brazier_socket',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(112), y: 0, z: refZ(96) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(120), y: 0.5625, z: refZ(96) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(108), y: 0, z: refZ(96) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([refX(MID), 0, refZ(D_WALL)]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([refX(40), 0.75, refZ(76)]), domain: 'leatherworking' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([refX(146), 0.75, refZ(96)]) }),
    Object.freeze({ id: 'ledger_lectern_text', kind: 'text', socket: 'sock_ledger_lectern_text', at: Object.freeze([refX(146), 0.85, refZ(64)]) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([refX(MID), 1.4, refZ(ZMID)]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([refX(VAT_CENTER_X), refY(26), refZ(95.5)]) }),
    Object.freeze({ id: 'tannery_south_arch_door', kind: 'door', socket: 'tannery_south_arch_door_socket', at: Object.freeze([refX(MID), 0, refZ(D_WALL)]) }),
    Object.freeze({ id: 'tannery_signboard_hinge', kind: 'control', socket: 'tannery_signboard_hinge_socket', node: 'tannery_guild_hide_sign', at: Object.freeze([refX(118), refY(50), refZ(D_WALL + 4)]) }),
    Object.freeze({ id: 'fleshing_scraping_bench', kind: 'station', domain: 'leatherworking', socket: 'fleshing_scraping_bench_socket', at: Object.freeze([refX(40), 0.75, refZ(76)]) }),
    Object.freeze({ id: 'lime_tanning_vat_water', kind: 'water', socket: 'lime_tanning_vat_water_socket', at: Object.freeze([refX(VAT_CENTER_X), refY(26), refZ(55.5)]) }),
    Object.freeze({ id: 'workshop_charcoal_brazier', kind: 'light', socket: 'workshop_charcoal_brazier_socket', at: Object.freeze([refX(120), 0.5625, refZ(96)]) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.5625,
  depthM: 8.125,
  storeyHeightsM: Object.freeze([r4((FLOOR2 - GRADE) * VS), r4((PLATE - FLOOR2) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'arched_tannery_portal_and_hide_rack_facade',
      planeCoordM: 4.0625,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.5625,
      flushFace: false,
      cornerType: 'frontier_stone_and_timber_stepped_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'bark_delivery_archway_and_drying_loft_facade',
      planeCoordM: -4.0625,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.5625,
      flushFace: false,
      cornerType: 'frontier_stone_and_timber_stepped_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'louvered_vent_and_west_hide_rack_elevation',
      planeCoordM: -5.7813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.125,
      flushFace: false,
      cornerType: 'frontier_stone_and_timber_stepped_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'open_air_dry_tanning_vat_yard_elevation',
      planeCoordM: 5.7813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.125,
      flushFace: false,
      cornerType: 'timber_winch_post_vat_yard',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'front_stone_arched_workshop_doorway',
      at: Object.freeze([refX(MID), 0, refZ(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(34 * VS),
      clearHeightM: r4(41 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_tannery_drying_shed',
      minX: -5.7813,
      maxX: 5.7813,
      minZ: -4.0625,
      maxZ: 4.0625,
      baseY: -0.875,
      topY: 0,
      profile: 'slope_ready_cut_stone_and_vat_yard_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'frontier_stone_workshop_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_frontier_ashlar_masonry',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([-0.875, r4((FLOOR2 - GRADE) * VS)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'half_timber_ventilated_loft_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_half_timber_warm_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([r4((FLOOR2 - GRADE) * VS), r4((PLATE - GRADE) * VS)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_front_lantern_west',
      kind: 'wall_lantern',
      at: Object.freeze([refX(62), refY(54), refZ(D_WALL + 6)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_front_lantern_east',
      kind: 'wall_lantern',
      at: Object.freeze([refX(124), refY(54), refZ(D_WALL + 6)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_upper_lantern_west',
      kind: 'wall_lantern',
      at: Object.freeze([refX(62), refY(102), refZ(D_WALL + 6)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 5.5,
    }),
    Object.freeze({
      id: 'fix_upper_lantern_east',
      kind: 'wall_lantern',
      at: Object.freeze([refX(124), refY(102), refZ(D_WALL + 6)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 5.5,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'tannery_drying_shed',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  waterBasin,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  stories: 2,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    (FLOOR2 - 2 - GRADE) * VS,
    (PLATE - FLOOR2) * VS,
  ]),
  door: Object.freeze({
    face: 'front',
    x: refX(MID),
    y: 0,
    z: refZ(D_WALL),
    widthMeters: 34 * VS,
    heightMeters: 41 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_fleshing_tanning_storage_workshop',
      name: '一层刮皮修整与鞣料储存工坊',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR2 - 2 - GRADE) * VS,
      bounds: Object.freeze({
        minX: refX(A + 5),
        maxX: refX(B - 5),
        minZ: refZ(C + 5),
        maxZ: refZ(D_WALL - 5),
      }),
    }),
    Object.freeze({
      id: 'second_ventilated_drying_loft_grading_room',
      name: '二层通风晾皮阁楼与皮革分级室',
      story: 2,
      floorY: (FLOOR2 - GRADE) * VS,
      ceilingY: (PLATE - GRADE) * VS,
      bounds: Object.freeze({
        minX: refX(A + 5),
        maxX: refX(B - 5),
        minZ: refZ(C + 5),
        maxZ: refZ(D_WALL - 5),
      }),
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.5625, 11.1875, 8.125], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.4605, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-2.109, 0, 0], yaw: 0, sizeM: [0.93, 3.45, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-2.4605, 0, 0], yaw: 0, sizeM: [0.93, 3.45, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.25, 1.15]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_main_nave', floorId: 0, kind: 'hall', x: -2.109, z: 0, hx: 2.2848, hz: 3.0875, floorY: 0, ceiling: 3.1 },
        { roomId: 'f0_archive_alcove', floorId: 0, kind: 'storage', x: 2.3248, z: 0, hx: 2.069, hz: 3.0875, floorY: 0, ceiling: 3.1 },
        { roomId: 'f1_gallery_walk', floorId: 1, kind: 'storage', x: -2.109, z: 0, hx: 2.2848, hz: 3.0875, floorY: 3.25, ceiling: 3.25 },
        { roomId: 'f1_scribe_chamber', floorId: 1, kind: 'bedroom', x: 2.3248, z: 0, hx: 2.069, hz: 3.0875, floorY: 3.25, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_main_nave', to: 'f0_archive_alcove', points: [[-0.9666, 0, 0], [1.2903, 0, 0]] },
        { id: 'door_plan_primary_f1', kind: 'doorway', from: 'f1_gallery_walk', to: 'f1_scribe_chamber', points: [[-0.9666, 3.25, 0], [1.2903, 3.25, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_main_nave', to: 'f1_gallery_walk' },
      ],
      targets: [
        { id: 'target_f0_main_nave', kind: 'room', at: [-2.109, 0, 0] },
        { id: 'target_f0_archive_alcove', kind: 'room', at: [2.3248, 0, 0] },
        { id: 'target_f1_gallery_walk', kind: 'room', at: [-2.109, 3.25, 0] },
        { id: 'target_f1_scribe_chamber', kind: 'room', at: [2.3248, 3.25, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_main_nave' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.25, 1.15]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_main_nave', floorId: 0, kind: 'hall', x: -2.4605, z: 0, hx: 1.9333, hz: 3.0875, floorY: 0, ceiling: 3.1 },
        { roomId: 'f0_archive_alcove', floorId: 0, kind: 'storage', x: 1.9732, z: 0, hx: 2.4206, hz: 3.0875, floorY: 0, ceiling: 3.1 },
        { roomId: 'f1_gallery_walk', floorId: 1, kind: 'storage', x: -2.4605, z: 0, hx: 1.9333, hz: 3.0875, floorY: 3.25, ceiling: 3.25 },
        { roomId: 'f1_scribe_chamber', floorId: 1, kind: 'bedroom', x: 1.9732, z: 0, hx: 2.4206, hz: 3.0875, floorY: 3.25, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_main_nave', to: 'f0_archive_alcove', points: [[-1.4939, 0, 0], [0.7629, 0, 0]] },
        { id: 'door_plan_alt_f1', kind: 'doorway', from: 'f1_gallery_walk', to: 'f1_scribe_chamber', points: [[-1.4939, 3.25, 0], [0.7629, 3.25, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_main_nave', to: 'f1_gallery_walk' },
      ],
      targets: [
        { id: 'target_f0_main_nave', kind: 'room', at: [-2.4605, 0, 0] },
        { id: 'target_f0_archive_alcove', kind: 'room', at: [1.9732, 0, 0] },
        { id: 'target_f1_gallery_walk', kind: 'room', at: [-2.4605, 3.25, 0] },
        { id: 'target_f1_scribe_chamber', kind: 'room', at: [1.9732, 3.25, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_main_nave' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

// ============================================================================
// Orthogonal Face-Tangent Painters (100% Canonical Materials)
// ============================================================================

function makeAshlar(baseHex, plane, opts = {}) {
  const courseH = opts.courseH ?? 8;
  const blockW = opts.blockW ?? 16;
  const base = paint('ashlar', baseHex, { plane, courseH, blockW, variance: 0.08 });
  const mortar = shadeColorHex(baseHex, 0.8);
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const row = Math.floor(y / courseH);
    const colMod = ((u + (row & 1) * (blockW >> 1)) % blockW + blockW) % blockW;
    if (y % courseH === 0 || colMod === 0) return mortar;
    const damp = y < GRADE + 5 ? 0.91 : 1.0;
    const c = base(x, y, z);
    return damp < 1.0 ? shadeColorHex(c, damp) : c;
  };
}

function makePlaster(baseHex, plane) {
  const fn = paint('plaster', baseHex, { plane, variance: 0.065 });
  return (x, y, z) => fn(x, y, z);
}

function makeTimber(baseHex, plane = 'xy') {
  const fn = paint('timber', baseHex, { plane, courseH: 4, blockW: 16, variance: 0.08 });
  return (x, y, z) => fn(x, y, z);
}

function makeShingle(baseHex) {
  const fn = paint('tile', baseHex, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.085 });
  return (x, y, z) => fn(x, y, z);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => wf(u0, v0, d0, u1, v1, d1, color, key);
}

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let maxX = -1;
  let minY = Y;
  let maxY = -1;
  let minZ = Z;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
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
  };
}

// Recessed louvered workshop window: exterior slats strictly at d = +1, glass cleanly at plane + 0.5 - sign * 2.5
function carveLouveredVentWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, isLoft = false) {
  const wf = semanticWallFrame(g, face, plane, isLoft ? MAT_TIMBER : MAT_ASHLAR);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);

  // Deep-recessed stone/timber surround outside aperture
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim, MAT_ASHLAR);
  wf(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 4, pal.timber, MAT_TIMBER);
  wf(u0 - 2, v0, -1, u0 - 1, v1, 3, isLoft ? pal.timber : pal.stoneDarkXY, isLoft ? MAT_TIMBER : MAT_ASHLAR);
  wf(u1 + 1, v0, -1, u1 + 2, v1, 3, isLoft ? pal.timber : pal.stoneDarkXY, isLoft ? MAT_TIMBER : MAT_ASHLAR);

  // Full unobstructed through-wall cavity (-6..+2 along sign)
  if (isSide) {
    const xA = Math.min(plane - sign * 6, plane + sign * 2);
    const xB = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(xA, v0, u0, xB, v1, u1);
  } else {
    const zA = Math.min(plane - sign * 6, plane + sign * 2);
    const zB = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(u0, v0, zA, u1, v1, zB);
  }

  // Exterior horizontal ventilation louver slats + center mullion strictly at d = +1
  wf(uMid, v0, 1, uMid, v1, 1, pal.timber, MAT_TIMBER);
  const slatStep = isLoft ? 5 : 7;
  for (let v = v0 + slatStep; v < v1; v += slatStep) {
    wf(u0, v, 1, u1, v, 1, pal.timberLight, MAT_TIMBER);
  }

  const spanW = Math.max(4, (u1 - u0 - 1)) * VS;
  const spanH = Math.max(4, (v1 - v0 - 1)) * VS;
  const glassPlane = plane + 0.5 - sign * 2.5;
  const rotY = isSide
    ? (sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5)
    : (sign > 0 ? 0 : Math.PI);

  if (isSide) {
    pushPane(panes, glassPlane, (v0 + v1 + 1) * 0.5, (u0 + u1 + 1) * 0.5, spanW, spanH, rotY, 0xb8cdd4);
  } else {
    pushPane(panes, (u0 + u1 + 1) * 0.5, (v0 + v1 + 1) * 0.5, glassPlane, spanW, spanH, rotY, 0xb8cdd4);
  }
}

function buildWorkshopLantern(wf, u, v, dOut, pal) {
  wf(u, v + 3, 1, u, v + 4, dOut, pal.iron, MAT_IRON);
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, pal.iron, MAT_IRON);
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, pal.lamp, MAT_LAMP);
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.iron, MAT_IRON);
}

function buildVentDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
  const sign = face === 'rear' ? -1 : 1;
  const halfW = 8;
  const hDormer = 16;
  const z0 = Math.min(plane - sign * 4, plane + sign * 8);
  const z1 = Math.max(plane - sign * 4, plane + sign * 8);

  for (let du = -halfW; du <= halfW; du += 1) {
    const u = uCenter + du;
    const roofH = Math.max(0, halfW - Math.abs(du));
    const topY = yBase + hDormer + roofH;
    g.box(u, yBase, Math.min(plane, plane + sign * 8), u, topY, Math.max(plane, plane + sign * 8), pal.timber, MAT_TIMBER);
    g.box(u, topY, Math.min(plane - sign, plane + sign * 9), u, topY + 2, Math.max(plane - sign, plane + sign * 9), pal.shingle, MAT_TILE);
  }
  // Carve full open dormer cavity strictly after dormer walls & pitched roof
  g.clearBox(uCenter - (halfW - 3), yBase + 2, z0, uCenter + (halfW - 3), yBase + hDormer - 3, z1);
  // Exterior center mullion at plane + sign * 8
  g.box(uCenter, yBase + 2, plane + sign * 8, uCenter, yBase + hDormer - 3, plane + sign * 8, pal.timberLight, MAT_TIMBER);

  const glassZ = plane + 0.5 + sign * 4.5;
  pushPane(
    panes,
    uCenter + 0.5,
    yBase + hDormer * 0.5,
    glassZ,
    (halfW * 2 - 7) * VS,
    (hDormer - 6) * VS,
    sign > 0 ? 0 : Math.PI,
    0xb8cdd4,
  );
}

// Stamp iron/brass hide-suspension clamp collars at exact t = -0.4, 0, +0.4 along drying bar (`pinGap = 0.00`)
function stampHideRackCollars(g, hide, ironHex, brassHex) {
  const collarOffsets = new Set([-0.4, 0, 0.4].map((t) => Math.round(t * hide.w)));
  for (const off of collarOffsets) {
    if (hide.axis === 'z') {
      g.set(hide.u + off, hide.yTop, hide.coord, brassHex, MAT_BRASS);
      g.set(hide.u + off, hide.yTop + 1, hide.coord, ironHex, MAT_IRON);
    } else {
      g.set(hide.coord, hide.yTop, hide.u + off, brassHex, MAT_BRASS);
      g.set(hide.coord, hide.yTop + 1, hide.u + off, ironHex, MAT_IRON);
    }
  }
}

// ============================================================================
// Separable Canonical Kinetic Submesh: Stretched-Hide Guild Signboard
// ============================================================================

function buildHideSignSubGrid(timberHex, hideTanHex, hideDarkHex, ironHex, brassHex) {
  const sg = new VoxelCraftGrid(11, 10, 3, { voxelSizeMeters: VS });
  // Hanger rings at top
  sg.box(2, 9, 1, 3, 9, 1, brassHex, MAT_BRASS);
  sg.box(7, 9, 1, 8, 9, 1, brassHex, MAT_BRASS);
  // Timber stretching frame
  sg.box(0, 0, 1, 10, 1, 1, timberHex, MAT_TIMBER);
  sg.box(0, 7, 1, 10, 8, 1, timberHex, MAT_TIMBER);
  sg.box(0, 0, 1, 1, 8, 1, timberHex, MAT_TIMBER);
  sg.box(9, 0, 1, 10, 8, 1, timberHex, MAT_TIMBER);
  // Iron corner rivets
  sg.set(0, 0, 0, ironHex, MAT_IRON);
  sg.set(10, 0, 0, ironHex, MAT_IRON);
  sg.set(0, 8, 0, ironHex, MAT_IRON);
  sg.set(10, 8, 0, ironHex, MAT_IRON);
  sg.set(0, 0, 2, ironHex, MAT_IRON);
  sg.set(10, 0, 2, ironHex, MAT_IRON);
  sg.set(0, 8, 2, ironHex, MAT_IRON);
  sg.set(10, 8, 2, ironHex, MAT_IRON);
  // Stretched tanned leather hide panel (both faces)
  sg.box(2, 2, 0, 8, 6, 2, hideTanHex, MAT_FABRIC);
  sg.box(4, 3, 0, 6, 5, 2, hideDarkHex, MAT_FABRIC);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, voxelOffset, rootOcc, yShift, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const dx = (voxelOffset[0] + subOcc.cx - rootOcc.cx) * VS;
  const dy = (voxelOffset[1] + subOcc.minY - rootOcc.minY) * VS + yShift;
  const dz = (voxelOffset[2] + subOcc.cz - rootOcc.cz) * VS;

  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: {
          x: +(buf.bounds.min.x + dx).toFixed(5),
          y: +(buf.bounds.min.y + dy).toFixed(5),
          z: +(buf.bounds.min.z + dz).toFixed(5),
        },
        max: {
          x: +(buf.bounds.max.x + dx).toFixed(5),
          y: +(buf.bounds.max.y + dy).toFixed(5),
          z: +(buf.bounds.max.z + dz).toFixed(5),
        },
      };
    }
  }
  const childBounds = subHandle.bounds ? {
    min: {
      x: +(subHandle.bounds.min.x + dx).toFixed(5),
      y: +(subHandle.bounds.min.y + dy).toFixed(5),
      z: +(subHandle.bounds.min.z + dz).toFixed(5),
    },
    max: {
      x: +(subHandle.bounds.max.x + dx).toFixed(5),
      y: +(subHandle.bounds.max.y + dy).toFixed(5),
      z: +(subHandle.bounds.max.z + dz).toFixed(5),
    },
  } : null;

  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: childBounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, voxelOffset },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  handle.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of (this.children || [])) {
      if (ch?.name === name) return ch;
    }
    return null;
  };
}

// ============================================================================
// Core Sculptor
// ============================================================================

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  const IRON_HEX = 0x2c2f34;
  const BRASS_HEX = 0x9e7d3b;
  const TIMBER_HEX = 0x573a24;
  const LEATHER_DARK = 0x6e3a23;
  const LEATHER_TAN = 0xb57c45;

  const pal = {
    plinthXY: makeAshlar(0x6b655e, 'xy', { courseH: 6, blockW: 14 }),
    plinthZY: makeAshlar(0x6b655e, 'zy', { courseH: 6, blockW: 14 }),
    stoneXY: makeAshlar(0xb8ad9c, 'xy', { courseH: 8, blockW: 16 }),
    stoneZY: makeAshlar(0xb8ad9c, 'zy', { courseH: 8, blockW: 16 }),
    stoneDarkXY: makeAshlar(0x8f8577, 'xy', { courseH: 8, blockW: 16 }),
    trim: 0xd9cebc,
    plasterXY: makePlaster(0xd6c8b2, 'xy'),
    plasterZY: makePlaster(0xd6c8b2, 'zy'),
    vatWall: makeAshlar(0x9c9489, 'xy', { courseH: 6, blockW: 12 }),
    vatFloor: 0x756e66,
    floorStone: 0xa69d90,
    floorAlt: 0x8c8478,
    timber: makeTimber(TIMBER_HEX, 'xy'),
    timberLight: makeTimber(0x855c3c, 'xy'),
    plank: makeTimber(0x7a5436, 'xz'),
    shingle: makeShingle(0x5c3b28),
    shingleAlt: makeShingle(0x452b1c),
    leatherDark: LEATHER_DARK,
    leatherTan: LEATHER_TAN,
    copper: 0x4a756b,
    iron: IRON_HEX,
    brass: BRASS_HEX,
    lamp: 0xffd67d,
  };

  const rawPanes = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };

  // 1. SOLID CUT-STONE WORKSHOP FOUNDATION & EAST SIDE-YARD VAT PLATFORM GROUNDED TO gy = 0
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, pal.plinthXY, MAT_STONE);
  g.box(A - 3, GRADE - 2, C - 3, B + 3, GRADE, D_WALL + 3, pal.stoneDarkXY, MAT_ASHLAR);

  // East Side-Yard Open-Air Dry Stone Tanning Vats Platform (x = 167..195, z = 34..116)
  g.box(167, 0, 34, 195, GRADE, 116, pal.plinthZY, MAT_STONE);
  g.box(168, GRADE, 35, 194, GRADE, 115, pal.floorStone, MAT_STONE);
  // Twin Recessed Dry Closed-Shell Stone Tanning Vats (ZERO static water voxels!)
  for (const [vz0, vz1] of [[40, 70], [80, 110]]) {
    g.box(170, 0, vz0, 192, 26, vz1, pal.vatWall, MAT_ASHLAR);
    g.box(169, 25, vz0 - 1, 193, 26, vz1 + 1, pal.trim, MAT_ASHLAR);
    g.clearBox(173, 16, vz0 + 3, 189, 27, vz1 - 3);
    g.box(173, 15, vz0 + 3, 189, 15, vz1 - 3, pal.vatFloor, MAT_STONE);
  }
  // Low stone yard curb posts & timber overhead winch frame spanning the tanning vats
  for (const vz of [36, 75, 114]) {
    g.box(191, 0, vz - 2, 194, 48, vz + 2, pal.timber, MAT_TIMBER);
    g.box(190, 0, vz - 2, 195, GRADE + 3, vz + 2, pal.plinthZY, MAT_STONE);
  }
  g.box(166, 46, 36, 194, 48, 38, pal.timber, MAT_TIMBER);
  g.box(166, 46, 74, 194, 48, 76, pal.timber, MAT_TIMBER);
  g.box(166, 46, 112, 194, 48, 114, pal.timber, MAT_TIMBER);
  g.box(191, 47, 36, 193, 49, 114, pal.timber, MAT_TIMBER);

  // 2. MAIN 2-STORY WORKSHOP SHELL: Orthogonal Stone Masonry 1F + Half-Timbered Loft 2F
  const WT = 5;
  g.box(A, GRADE + 1, C, B, FLOOR2, C + WT - 1, pal.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, D_WALL - WT + 1, B, FLOOR2, D_WALL, pal.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, C, A + WT - 1, FLOOR2, D_WALL, pal.stoneZY, MAT_ASHLAR);
  g.box(B - WT + 1, GRADE + 1, C, B, FLOOR2, D_WALL, pal.stoneZY, MAT_ASHLAR);

  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT - 1, pal.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, D_WALL - WT + 1, B, PLATE, D_WALL, pal.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, C, A + WT - 1, PLATE, D_WALL, pal.plasterZY, MAT_PLASTER);
  g.box(B - WT + 1, FLOOR2 + 1, C, B, PLATE, D_WALL, pal.plasterZY, MAT_PLASTER);

  // Heavy timber belt-course sill beam at Story 2 & corbelled eave plate at PLATE
  g.box(A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2, D_WALL + 3, pal.timber, MAT_TIMBER);
  g.clearBox(A + WT, FLOOR2 - 3, C + WT, B - WT, FLOOR2, D_WALL - WT);
  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 1, D_WALL + 4, pal.timber, MAT_TIMBER);
  g.clearBox(A + WT, PLATE - 2, C + WT, B - WT, PLATE + 1, D_WALL - WT);
  for (let x = A - 2; x <= B + 2; x += 8) {
    g.box(x, PLATE - 6, C - 4, x + 2, PLATE - 3, C - 1, pal.timber, MAT_TIMBER);
    g.box(x, PLATE - 6, D_WALL + 1, x + 2, PLATE - 3, D_WALL + 4, pal.timber, MAT_TIMBER);
  }
  for (let z = C - 2; z <= D_WALL + 2; z += 8) {
    g.box(A - 4, PLATE - 6, z, A - 1, PLATE - 3, z + 2, pal.timber, MAT_TIMBER);
    g.box(B + 1, PLATE - 6, z, B + 4, PLATE - 3, z + 2, pal.timber, MAT_TIMBER);
  }

  // 3. WALKABLE INTERIOR STORY 1: Fleshing & Hide-Trimming Workshop + Tannin Bark Storage
  for (let x = A + WT; x <= B - WT; x += 6) {
    for (let z = C + WT; z <= D_WALL - WT; z += 6) {
      const col = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? pal.floorStone : pal.floorAlt;
      g.box(x, GRADE, z, Math.min(B - WT, x + 5), GRADE, Math.min(D_WALL - WT, z + 5), col, MAT_STONE);
    }
  }
  for (const [cx, cz] of [[60, 52], [126, 52], [60, 98], [126, 98]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 4, cz + 3, pal.plinthXY, MAT_STONE);
    g.box(cx - 2, GRADE + 5, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.timber, MAT_TIMBER);
  }
  // West Bay: Inclined Oak Fleshing Beams & Trimming Bench
  g.box(32, GRADE + 1, 56, 46, GRADE + 11, 96, pal.timber, MAT_TIMBER);
  g.box(34, GRADE + 12, 62, 44, GRADE + 13, 90, pal.leatherTan, MAT_FABRIC);
  // East Bay: Stacked Tannin-Bark & Salt Storage Barrels + Charcoal Brazier
  for (const bz of [56, 72, 88]) {
    g.box(144, GRADE + 1, bz, 154, GRADE + 13, bz + 10, pal.timberLight, MAT_TIMBER);
    g.box(143, GRADE + 4, bz, 155, GRADE + 5, bz + 10, pal.iron, MAT_IRON);
    g.box(143, GRADE + 10, bz, 155, GRADE + 11, bz + 10, pal.iron, MAT_IRON);
  }
  g.box(118, GRADE + 1, 94, 122, GRADE + 8, 98, pal.iron, MAT_IRON);
  g.box(119, GRADE + 9, 95, 121, GRADE + 10, 97, pal.lamp, MAT_LAMP);

  // 4. WALKABLE INTERIOR STORY 2: Ventilated Drying Loft & Leather Grading Room + Staircase
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D_WALL - WT, pal.plank, MAT_TIMBER);
  g.clearBox(122, FLOOR2 - 2, 28, 158, FLOOR2, 42);
  for (let s = 0; s < 25; s += 1) {
    const sx = 124 + Math.floor(s * 1.25);
    const sy = GRADE + 1 + s * 2;
    g.box(sx, sy, 29, sx + 2, sy + 1, 41, pal.timber, MAT_TIMBER);
    if (s % 3 === 0) {
      g.box(sx, sy + 2, 41, sx, sy + 10, 41, pal.timberLight, MAT_TIMBER);
    }
  }
  for (const rz of [54, 75, 96]) {
    g.box(30, FLOOR2 + 34, rz, 154, FLOOR2 + 36, rz + 2, pal.timber, MAT_TIMBER);
  }
  g.box(32, FLOOR2 + 1, 60, 50, FLOOR2 + 12, 92, pal.timber, MAT_TIMBER);
  g.box(34, FLOOR2 + 13, 64, 48, FLOOR2 + 14, 88, pal.leatherDark, MAT_FABRIC);

  // 5. FRONT FACADE (D_WALL = 128)
  const frontW = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const frontTimberW = semanticWallFrame(g, 'front', D_WALL, MAT_TIMBER);
  const rearW = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const rearTimberW = semanticWallFrame(g, 'rear', C, MAT_TIMBER);
  const leftW = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const leftTimberW = semanticWallFrame(g, 'left', A, MAT_TIMBER);
  const rightW = semanticWallFrame(g, 'right', B, MAT_ASHLAR);
  const rightTimberW = semanticWallFrame(g, 'right', B, MAT_TIMBER);

  for (const px of [26, 62, 124, 160]) {
    g.box(px - 3, 0, D_WALL + 1, px + 3, GRADE, D_WALL + 5, pal.plinthXY, MAT_STONE);
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stoneXY, trim: pal.trim });
    steppedPier(frontTimberW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trim });
    buildWorkshopLantern(frontW, px, 54, 6, pal);
    buildWorkshopLantern(frontW, px, 102, 6, pal);
  }
  // Wide Open Heavy Stone-Arched Workshop Doorway (x = 76..110, y = 15..56) + Grounded Stone Apron
  g.clearBox(76, GRADE + 1, D_WALL - 6, 110, 56, D_WALL + 4);
  archRing(frontW, {
    center: MID,
    spring: 40,
    radius: 17,
    thickness: 4,
    depth: 5,
    stone: pal.stoneDarkXY,
    joint: pal.trim,
    key: pal.trim,
  });
  g.box(70, 0, D_WALL + 1, 116, GRADE, D_WALL + 9, pal.plinthXY, MAT_STONE);
  g.box(72, GRADE - 1, D_WALL + 1, 114, GRADE, D_WALL + 6, pal.trim, MAT_ASHLAR);

  // Forged-iron wall bracket beside front arch holding separable kinetic `tannery_guild_hide_sign`
  g.box(113, 55, D_WALL + 1, 124, 56, D_WALL + 5, pal.iron, MAT_IRON);
  g.box(122, 50, D_WALL + 1, 124, 55, D_WALL + 3, pal.iron, MAT_IRON);

  // Front 1F & 2F Louvered Windows (5 glassPanes)
  carveLouveredVentWindow(g, 'front', D_WALL, 32, 54, 24, 52, pal, rawPanes, pushPane, false);
  carveLouveredVentWindow(g, 'front', D_WALL, 132, 154, 24, 52, pal, rawPanes, pushPane, false);
  carveLouveredVentWindow(g, 'front', D_WALL, 32, 54, 72, 104, pal, rawPanes, pushPane, true);
  carveLouveredVentWindow(g, 'front', D_WALL, 74, 112, 72, 104, pal, rawPanes, pushPane, true);
  carveLouveredVentWindow(g, 'front', D_WALL, 132, 154, 72, 104, pal, rawPanes, pushPane, true);

  // Front Exterior Multi-Tier Hide-Stretching Timber Drying Racks grounded to gy = 0
  for (const [rx0, rx1] of [[28, 58], [128, 158]]) {
    for (const rx of [rx0, rx1]) {
      g.box(rx - 2, 0, D_WALL + 9, rx + 2, GRADE + 3, D_WALL + 13, pal.plinthXY, MAT_STONE);
      g.box(rx - 1, GRADE + 4, D_WALL + 10, rx + 1, 104, D_WALL + 12, pal.timber, MAT_TIMBER);
      g.box(rx - 1, 62, D_WALL + 1, rx + 1, 64, D_WALL + 12, pal.timber, MAT_TIMBER);
      g.box(rx - 1, 100, D_WALL + 1, rx + 1, 102, D_WALL + 12, pal.timber, MAT_TIMBER);
    }
    g.box(rx0, 52, D_WALL + 10, rx1, 54, D_WALL + 12, pal.timberLight, MAT_TIMBER);
    g.box(rx0, 96, D_WALL + 10, rx1, 98, D_WALL + 12, pal.timberLight, MAT_TIMBER);
  }
  // Central 2F projecting drying balcony bar above archway
  frontTimberW(72, 62, 1, 114, 65, 9, pal.timber, MAT_TIMBER);
  frontTimberW(72, 98, 2, 114, 100, 10, pal.timberLight, MAT_TIMBER);

  // 6. REAR FACADE (C = 22)
  for (const px of [26, 62, 124, 160]) {
    g.box(px - 3, 0, C - 5, px + 3, GRADE, C - 1, pal.plinthXY, MAT_STONE);
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stoneXY, trim: pal.trim });
    steppedPier(rearTimberW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trim });
    if (px === 26 || px === 160) {
      rearW(px + 3, GRADE + 1, 2, px + 4, PLATE, 4, pal.copper, MAT_BRASS);
    }
    buildWorkshopLantern(rearW, px, 102, 6, pal);
  }
  g.clearBox(80, GRADE + 1, C - 4, 106, 50, C + 6);
  archRing(rearW, { center: MID, spring: 38, radius: 13, thickness: 4, depth: 5, stone: pal.stoneDarkXY, joint: pal.trim, key: pal.trim });
  g.box(76, 0, C - 8, 110, GRADE, C - 1, pal.plinthXY, MAT_STONE);

  carveLouveredVentWindow(g, 'rear', C, 32, 54, 24, 52, pal, rawPanes, pushPane, false);
  carveLouveredVentWindow(g, 'rear', C, 132, 154, 24, 52, pal, rawPanes, pushPane, false);
  carveLouveredVentWindow(g, 'rear', C, 32, 54, 72, 104, pal, rawPanes, pushPane, true);
  carveLouveredVentWindow(g, 'rear', C, 74, 112, 72, 104, pal, rawPanes, pushPane, true);
  carveLouveredVentWindow(g, 'rear', C, 132, 154, 72, 104, pal, rawPanes, pushPane, true);

  // Rear 2F timber drying rack bar
  rearTimberW(66, 98, 2, 120, 100, 10, pal.timberLight, MAT_TIMBER);

  // 7. LEFT (A = 20) & RIGHT (B = 166)
  for (const [face, plane, wf, wfTimber] of [
    ['left', A, leftW, leftTimberW],
    ['right', B, rightW, rightTimberW],
  ]) {
    const sign = face === 'left' ? -1 : 1;
    for (const pz of [28, 59, 91, 122]) {
      const xA = Math.min(plane + sign, plane + sign * 5);
      const xB = Math.max(plane + sign, plane + sign * 5);
      g.box(xA, 0, pz - 3, xB, GRADE, pz + 3, pal.plinthZY, MAT_STONE);
      steppedPier(wf, { center: pz, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stoneZY, trim: pal.trim });
      steppedPier(wfTimber, { center: pz, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trim });
      buildWorkshopLantern(wf, pz, 54, 6, pal);
      buildWorkshopLantern(wf, pz, 102, 6, pal);
    }
    for (const [u0, u1] of [[34, 53], [65, 85], [97, 116]]) {
      carveLouveredVentWindow(g, face, plane, u0, u1, 24, 52, pal, rawPanes, pushPane, false);
      carveLouveredVentWindow(g, face, plane, u0, u1, 72, 104, pal, rawPanes, pushPane, true);
    }
  }
  // West (Left) side exterior drying bar
  leftTimberW(56, 98, 2, 94, 100, 9, pal.timberLight, MAT_TIMBER);

  // 8. STEEP FRONTIER TIMBER-SHINGLE PITCHED ROOF + VENTILATED RIDGE MONITOR + 4 DORMERS
  const halfSpanZ = (D_WALL - C) / 2 + 6;
  for (let z = C - 6; z <= D_WALL + 6; z += 1) {
    const dz = Math.abs(z - ZMID);
    const roofY = PLATE + 2 + Math.round((1 - dz / halfSpanZ) * 46);
    const col = Math.floor(dz / 5) % 2 === 0 ? pal.shingle : pal.shingleAlt;
    g.box(A - 5, roofY - 2, z, B + 5, roofY, z, col, MAT_TILE);
    if (z >= C && z <= D_WALL && roofY > PLATE + 2) {
      g.box(A, PLATE + 1, z, A + 4, roofY - 2, z, pal.plasterZY, MAT_PLASTER);
      g.box(B - 4, PLATE + 1, z, B, roofY - 2, z, pal.plasterZY, MAT_PLASTER);
    }
  }
  // Ventilated Timber-Louvered Ridge Monitor (y = 158..176)
  g.box(46, 158, ZMID - 8, 140, 169, ZMID + 8, pal.timber, MAT_TIMBER);
  g.clearBox(49, 160, ZMID - 6, 137, 168, ZMID + 6);
  for (let x = 52; x <= 134; x += 6) {
    g.box(x, 161, ZMID - 8, x + 1, 167, ZMID - 7, pal.timberLight, MAT_TIMBER);
    g.box(x, 161, ZMID + 7, x + 1, 167, ZMID + 8, pal.timberLight, MAT_TIMBER);
  }
  for (let dz = -10; dz <= 10; dz += 1) {
    const ry = 170 + Math.round((1 - Math.abs(dz) / 10) * 6);
    g.box(44, ry - 1, ZMID + dz, 142, ry, ZMID + dz, pal.shingleAlt, MAT_TILE);
  }
  g.box(43, 176, ZMID - 1, 143, 178, ZMID + 1, pal.copper, MAT_BRASS);

  // 4 Front & Rear Roof Ventilation Dormers (+4 = 26 glassPanes)
  for (const dx of [54, 132]) {
    buildVentDormer(g, 'front', D_WALL - 8, dx, PLATE + 8, pal, rawPanes, pushPane);
    buildVentDormer(g, 'rear', C + 8, dx, PLATE + 8, pal, rawPanes, pushPane);
  }

  // 9. 10 HANGING TANNED LEATHER HIDES ON FREESTANDING DRYING RACKS (`kind: 'bunting'`, `pinGap = 0.00`)
  const hideSpecs = [
    // Front 2-tier freestanding racks (4)
    { axis: 'z', u: 43, yTop: 96, coord: D_WALL + 11, outDir: 1, w: 18, h: 22, tint: 0x8f4c2a, phase: 0.2 },
    { axis: 'z', u: 43, yTop: 52, coord: D_WALL + 11, outDir: 1, w: 18, h: 20, tint: 0xb88148, phase: 0.7 },
    { axis: 'z', u: 143, yTop: 96, coord: D_WALL + 11, outDir: 1, w: 18, h: 22, tint: 0x7a3d24, phase: 1.3 },
    { axis: 'z', u: 143, yTop: 52, coord: D_WALL + 11, outDir: 1, w: 18, h: 20, tint: 0xc4945a, phase: 1.9 },
    // Front central 2F projecting drying bar (2)
    { axis: 'z', u: 84, yTop: 98, coord: D_WALL + 10, outDir: 1, w: 14, h: 22, tint: 0x6e3522, phase: 2.5 },
    { axis: 'z', u: 102, yTop: 98, coord: D_WALL + 10, outDir: 1, w: 14, h: 22, tint: 0xa86b38, phase: 3.1 },
    // Rear 2F drying rack bar (2)
    { axis: 'z', u: 80, yTop: 98, coord: C - 10, outDir: -1, w: 14, h: 22, tint: 0x8f4c2a, phase: 0.9 },
    { axis: 'z', u: 106, yTop: 98, coord: C - 10, outDir: -1, w: 14, h: 22, tint: 0xb88148, phase: 1.7 },
    // West side exterior drying bar (2)
    { axis: 'x', u: 66, yTop: 98, coord: A - 9, outDir: -1, w: 14, h: 22, tint: 0x6e3522, phase: 2.2 },
    { axis: 'x', u: 84, yTop: 98, coord: A - 9, outDir: -1, w: 14, h: 22, tint: 0xa86b38, phase: 3.6 },
  ];

  for (const hs of hideSpecs) {
    stampHideRackCollars(g, hs, IRON_HEX, BRASS_HEX);
  }

  // Compute exact post-sculpt occupied center for 0.0000m glass, cloth & kinetic parity
  const occ = measureOccupiedBounds(g);
  const toLocal = (gx, gy, gz) => Object.freeze([
    +((gx - occ.cx) * VS).toFixed(4),
    +((gy - GRADE) * VS).toFixed(4),
    +((gz - occ.cz) * VS).toFixed(4),
  ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        size: Object.freeze([+p.size[0].toFixed(4), +p.size[1].toFixed(4)]),
        rotation: Object.freeze([0, +p.rotY.toFixed(6), 0]),
        tint: p.tint,
      }),
    ),
  );

  const clothParts = Object.freeze(
    hideSpecs.map((hs) => {
      const rotY = hs.axis === 'z'
        ? (hs.outDir > 0 ? 0 : Math.PI)
        : (hs.outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
      return Object.freeze({
        kind: 'bunting',
        position: toLocal(
          hs.axis === 'x' ? hs.coord + 0.5 : hs.u + 0.5,
          hs.yTop + 0.5 - hs.h * 0.5,
          hs.axis === 'z' ? hs.coord + 0.5 : hs.u + 0.5,
        ),
        size: Object.freeze([+(hs.w * VS).toFixed(4), +(hs.h * VS).toFixed(4)]),
        rotation: Object.freeze([0, +rotY.toFixed(6), 0]),
        tint: hs.tint,
        pin: 'top',
        amplitude: 0.055,
        phase: hs.phase,
      });
    }),
  );

  const yShift = -(GRADE * VS);
  const foundationMeta = Object.freeze({
    gradeCells: GRADE,
    minY: yShift,
    depthMeters: GRADE * VS,
    fullPerimeterGrounded: true,
  });
  const shellSpec = Object.freeze({
    stories: 2,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    waterBasin,
    ridgeHeightMeters: (178 - GRADE) * VS,
  });

  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  // Strict single Ground Offset Y shift on handle.object3D.buffers + guarded bounds alias
  for (const buf of handle.object3D.buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: {
          x: buf.bounds.min.x,
          y: +(buf.bounds.min.y + yShift).toFixed(5),
          z: buf.bounds.min.z,
        },
        max: {
          x: buf.bounds.max.x,
          y: +(buf.bounds.max.y + yShift).toFixed(5),
          z: buf.bounds.max.z,
        },
      };
    }
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + yShift).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + yShift).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  if (handle.object3D && handle.object3D.bounds !== shiftedBounds) {
    handle.object3D.bounds = shiftedBounds;
  }

  // Attach separable canonical-material kinetic stretched-hide guild signboard
  attachKineticChild(
    handle,
    'tannery_guild_hide_sign',
    buildHideSignSubGrid(TIMBER_HEX, LEATHER_TAN, LEATHER_DARK, IRON_HEX, BRASS_HEX),
    [113, 45, D_WALL + 2],
    occ,
    yShift,
    effectiveCtx,
  );

  handle.entryId = entryId;
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  delete handle.waterLayout;
  delete handle.waterFeatures;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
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
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.fluidContainers = fluidContainers;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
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
  build,
  buildVisual,
});
