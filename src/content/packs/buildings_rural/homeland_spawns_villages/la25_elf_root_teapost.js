/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_elf_root_teapost.js
 * Unified Single Gold Version (Batch L2-Arch #31) — Emerald Bough / Whitebirch Woodland Teapost:
 * `c6_homeland_elf_root_teapost` (Root-Canopy Forest Tea Waystation / 树根茶驿).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `brass`, `iron`, `foliage`,
 *   `silk`, `glaze`, `emissive_lamp`).
 * - Replaces legacy `lockRoof()` with explicit semantic pitched leaf-shingle roof construction
 *   and carves upper gable lancet windows AFTER roof assembly (`0` occluded glass panes).
 * - Preserves slope-ready `GRADE = 14` (`ORIGIN_Y = -0.875m`) grounded moss-stone & living-root
 *   plinth, curved verandah arcade with low railings & tea benches, front-right dry-carved
 *   mossy-limestone spring-water tea basin (`fluidContainers` + `fluidSources`, ZERO baked water
 *   voxels), walkable tea hall & celadon canister bar, hollow stone tea-brewing stove & open
 *   mini-flue, wisteria blossom eaves, and amber forest lanterns.
 * - 4 separable canonical-material kinetic child groups (`left_flower_lantern`,
 *   `right_flower_lantern`, `tea_hall_door_leaf`, `wisteria_wind_chime`) with exact
 *   `ctx.inspectGrid(subGrid, nodeName, voxelOffset)` registration.
 * - Zero floating/dropped/shifted cloth (`0.00` vox pin gap on forged-iron crossbars with brass
 *   collars at `t = -0.4, 0, +0.4`, verandah curtains tagged `kind: 'awning'`).
 * - Reconciled 9-socket union (`la25 + p4s2`), `storageProfile.slots === 12`, `roomKit`, and
 *   frozen 10-field pure-data `frontageSpec` on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c6_homeland_elf_root_teapost';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 208;
const H = 180;
const D = 176;

const A = 28;
const B = 180;
const C = 32;
const D_WALL = 128;
const MID = 104;
const MIDZ = 80;

const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS); // -0.875m
const PLATE = 82; // Clear woodland tea pavilion height 14..80 (4.125m)
const RIDGE_RISE = 40; // Leaf-shingle roof ridge at y = 122

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_IRON = 'iron';
const MAT_FOLIAGE = 'foliage';
const MAT_SILK = 'silk';
const MAT_GLAZE = 'glaze';
const MAT_LAMP = 'emissive_lamp';

const LEFT_LANTERN_NODE = 'left_flower_lantern';
const RIGHT_LANTERN_NODE = 'right_flower_lantern';
const DOOR_LEAF_NODE = 'tea_hall_door_leaf';
const WIND_CHIME_NODE = 'wisteria_wind_chime';

// Occupied bounds nominal center: X = 5..203 (cx = 104.5), Z = 18..161 (cz = 90.0), Y = 0..137
const NOMINAL_CX = 104.5;
const NOMINAL_CZ = 90.0;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toWorldX = (vx, cx = NOMINAL_CX) => r4((vx - cx) * VS);
const toWorldY = (vy) => r4(vy * VS + ORIGIN_Y);
const toWorldZ = (vz, cz = NOMINAL_CZ) => r4((vz - cz) * VS);

const CLEAR_H_M = r4((PLATE - GRADE - 2) * VS); // 4.125m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

// Pure-data dry closed-shell carved stone spring-water tea basin (front-right courtyard niche)
// Cavity voxel bounds: x = 155..173, y = 16..22, z = 136..149 (solid stone bed y = 0..15, walls y = 0..22)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'elf_spring_tea_basin',
    kind: 'woodland_spring_tea_basin',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 620,
    spillRimY: toWorldY(22),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'elf_spring_tea_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toWorldX(164.5), y: toWorldY(22), z: toWorldZ(143) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
      Object.freeze({
        id: 'elf_spring_tea_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toWorldX(164.5), y: toWorldY(27), z: toWorldZ(136.5) }),
        normal: Object.freeze({ x: 0, y: -0.5, z: 0.866 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'elf_spring_tea_basin_source',
    kind: 'spout_inlet',
    containerId: 'elf_spring_tea_basin',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: toWorldX(164.5), y: toWorldY(27), z: toWorldZ(136.5) }),
    normal: Object.freeze({ x: 0, y: -0.5, z: 0.866 }),
    radiusM: 0.14,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.4375,
  depthM: 9.0,
  storeyHeightsM: Object.freeze([CLEAR_H_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.8125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'root_arcade_tea_verandah_and_spring_basin_facade',
      planeCoordM: 4.5,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.4375,
      flushFace: false,
      cornerType: 'ancient_living_root_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'woodland_trail_arch_and_lattice_facade',
      planeCoordM: -4.5,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.4375,
      flushFace: false,
      cornerType: 'ancient_living_root_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'elven_gable_lattice_and_root_pier_side',
      planeCoordM: -6.2188,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.0,
      flushFace: false,
      cornerType: 'ancient_living_root_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'tea_brewing_stove_chimney_and_gable_side',
      planeCoordM: 6.2188,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.0,
      flushFace: false,
      cornerType: 'ancient_living_root_and_stove_chimney',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'south_curved_root_arch_tea_portal',
      at: Object.freeze([toWorldX(MID), 0, toWorldZ(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.75,
      clearHeightM: 2.375,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_elf_root_teapost',
      minX: -6.2188,
      maxX: 6.2188,
      minZ: -4.5,
      maxZ: 4.5,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_moss_limestone_and_root_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'mossy_woodland_limestone_plinth_and_dado',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_whitebirch_riverstone_plinth',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, toWorldY(GRADE + 16)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
    }),
    Object.freeze({
      zone: 'warm_cream_plaster_and_bark_half_timber',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_whitebirch_lime_plaster_half_timber',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([toWorldY(GRADE + 16), toWorldY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_left_flower_lantern', kind: 'hanging_lantern', at: Object.freeze([toWorldX(84), toWorldY(66), toWorldZ(D_WALL + 21)]) }),
    Object.freeze({ id: 'fix_right_flower_lantern', kind: 'hanging_lantern', at: Object.freeze([toWorldX(124), toWorldY(66), toWorldZ(D_WALL + 21)]) }),
    Object.freeze({ id: 'fix_wisteria_wind_chime', kind: 'wind_chime', at: Object.freeze([toWorldX(166), toWorldY(65), toWorldZ(D_WALL + 21)]) }),
    Object.freeze({ id: 'fix_spring_tea_spout', kind: 'fluid_spout', at: Object.freeze([toWorldX(164.5), toWorldY(27), toWorldZ(136.5)]) }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '树根茶驿',
  nameEn: 'Root-Canopy Forest Tea Waystation',
  shortName: 'elf_root_teapost',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'homeland_tea_waystation',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: ORIGIN_Y,
  doorClearWidthM: 1.75,
  frontageSpec,
  tags: Object.freeze(['homeland', 'elf', 'teapost', 'waystation', 'emerald_bough']),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  voxelSizeMeters: VS,
  frontageSpec,
});

// 4 Separable kinetic parts (valid SurfaceSpec modes)
export const kineticParts = Object.freeze([
  Object.freeze({
    id: LEFT_LANTERN_NODE,
    node: LEFT_LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(84), toWorldY(PLATE - 13), toWorldZ(D_WALL + 21)]),
    amplitude: 0.16,
    speed: 1.4,
  }),
  Object.freeze({
    id: RIGHT_LANTERN_NODE,
    node: RIGHT_LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(124), toWorldY(PLATE - 13), toWorldZ(D_WALL + 21)]),
    amplitude: 0.16,
    speed: 1.5,
  }),
  Object.freeze({
    id: DOOR_LEAF_NODE,
    node: DOOR_LEAF_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(MID - 13), 0, toWorldZ(D_WALL - 2)]),
    amplitude: 1.45,
    speed: 1.3,
    bounds: Object.freeze({
      min: Object.freeze([
        r4(toWorldX(MID - 12) - 1.5 * VS),
        r4(toWorldY(GRADE + 18) - 17.5 * VS),
        r4(toWorldZ(D_WALL - 10) - 7 * VS),
      ]),
      max: Object.freeze([
        r4(toWorldX(MID - 12) + 1.5 * VS),
        r4(toWorldY(GRADE + 18) + 17.5 * VS),
        r4(toWorldZ(D_WALL - 10) + 7 * VS),
      ]),
    }),
  }),
  Object.freeze({
    id: WIND_CHIME_NODE,
    node: WIND_CHIME_NODE,
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(166), toWorldY(PLATE - 13), toWorldZ(D_WALL + 21)]),
    amplitude: 0.45,
    speed: 0.9,
  }),
]);

// Reconciled 9-socket union (la25 + p4s2)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: toWorldZ(D_WALL) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.3059, y: 0, z: 0.075 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.3059, y: 0, z: -0.675 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.3059, y: 0, z: 0.075 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3059, y: 0, z: -0.11 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3059, y: 0, z: -0.81 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3059, y: 0, z: -0.11 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
  // Preserved p4s2 sockets
  Object.freeze({
    id: 'sock_tea_hall_door',
    kind: 'door',
    part: DOOR_LEAF_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D_WALL + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D_WALL) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D_WALL - 10) }) }),
  }),
  Object.freeze({
    id: 'sock_tea_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID + 12), y: 0, z: toWorldZ(MIDZ) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID + 18), y: 0, z: toWorldZ(MIDZ) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID + 10), y: 0, z: toWorldZ(MIDZ) }) }),
  }),
  Object.freeze({
    id: 'sock_verandah_bench',
    kind: 'seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(56), y: 0, z: toWorldZ(D_WALL + 10) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(56), y: 0, z: toWorldZ(D_WALL + 16) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(56), y: 0, z: toWorldZ(D_WALL + 8) }) }),
  }),
  Object.freeze({
    id: 'sock_spring_basin',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(146), y: 0, z: toWorldZ(143) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(154), y: 0, z: toWorldZ(143) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(144), y: 0, z: toWorldZ(143) }) }),
  }),
  Object.freeze({
    id: 'sock_moon_lantern',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D_WALL + 26) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D_WALL + 21) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D_WALL + 28) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'homeland_tea_waystation',
  stories: 1,
  floors: 1,
  storageProfile: Object.freeze({
    kind: 'teapost_canister_pantry',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', node: DOOR_LEAF_NODE, at: Object.freeze([0, 0, toWorldZ(D_WALL)]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.3059, 0, -0.675]), domain: 'cooking' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.3059, 0, -0.81]), accepts: Object.freeze(['goods', 'supplies', 'tea_leaves', 'herbs']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'port_tea_hall_entry', kind: 'door', socket: 'sock_tea_hall_door', node: DOOR_LEAF_NODE, at: Object.freeze([toWorldX(MID), 1.125, toWorldZ(D_WALL)]) }),
    Object.freeze({ id: 'port_tea_brewing_counter', kind: 'counter', socket: 'sock_tea_counter', at: Object.freeze([toWorldX(MID + 20), 0.9, toWorldZ(MIDZ)]) }),
    Object.freeze({ id: 'port_verandah_tea_seat', kind: 'seat', socket: 'sock_verandah_bench', at: Object.freeze([toWorldX(56), 0.45, toWorldZ(D_WALL + 16)]) }),
    Object.freeze({ id: 'port_spring_tea_basin', kind: 'water', socket: 'sock_spring_basin', at: Object.freeze([toWorldX(164.5), toWorldY(22), toWorldZ(143)]) }),
    Object.freeze({ id: 'port_verandah_flower_light', kind: 'light', socket: 'sock_moon_lantern', at: Object.freeze([toWorldX(MID), toWorldY(PLATE - 15), toWorldZ(D_WALL + 21)]) }),
  ]),
});

function buildInteriorMeta(mapper) {
  const xMin = mapper.toX(A + 5);
  const xMax = mapper.toX(B - 5);
  const xSplit = mapper.toX(MID + 18);
  const zMin = mapper.toZ(C + 5);
  const zMax = mapper.toZ(D_WALL - 5);
  const f0Y = mapper.toY(GRADE);

  return Object.freeze({
    interiorMode: 'procedural',
    floors: Object.freeze([0.0625]),
    storyHeightsMeters: Object.freeze([CLEAR_H_M]),
    plan: facadePlan,
    fluidContainers,
    rooms: Object.freeze([
      Object.freeze({
        id: 'open_tea_seating_pavilion',
        name: '前敞茶席区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xSplit, y: r4(f0Y + CLEAR_H_M), z: zMax }),
        }),
        features: Object.freeze(['carved_wood_tea_tables', 'verandah_benches', 'curved_root_arcade', 'amber_forest_lanterns']),
      }),
      Object.freeze({
        id: 'brewing_and_tea_storage_nook',
        name: '半围合煮茶贮茶间',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xSplit, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: r4(f0Y + CLEAR_H_M), z: zMax }),
        }),
        features: Object.freeze(['tea_prep_bar_counter', 'celadon_tea_canister_rack', 'hollow_tea_brewing_stove', 'open_mini_flue']),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_teapost_arch',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: r4(28 * VS),
        heightM: r4(38 * VS),
      }),
      Object.freeze({
        id: 'rear_forest_trail_door',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(C) }),
        widthM: r4(20 * VS),
        heightM: r4(32 * VS),
      }),
    ]),
    stairs: Object.freeze([]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => toWorldX(x),
  toY: (y) => toWorldY(y),
  toZ: (z) => toWorldZ(z),
});

function orthoPaint(kind, hex, plane, opts = {}) {
  const fn = paint(kind, hex, { plane, ...opts });
  const qAxis = opts.quantizeNormal ?? 1;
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

function semanticWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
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

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function createGridMapper(occ) {
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    toX: (x) => r4((x - cx) * VS),
    toY: (y) => r4((y - occ.minY) * VS + ORIGIN_Y),
    toZ: (z) => r4((z - cz) * VS),
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeH: r4((occ.maxY - occ.minY + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
    minYM: r4(ORIGIN_Y),
  };
}

function makePalette() {
  return {
    mossPlinthXY: orthoPaint('ashlar', 0x636e5e, 'xy', { courseH: 6, blockW: 14 }),
    mossPlinthZY: orthoPaint('ashlar', 0x636e5e, 'zy', { courseH: 6, blockW: 14 }),
    mossPlinthXZ: orthoPaint('ashlar', 0x687363, 'xz', { blockW: 10, blockD: 10 }),
    mossPlinthFlat: 0x636e5e,
    creamPlasterXY: orthoPaint('plaster', 0xd6d0bc, 'xy', { variance: 0.06 }),
    creamPlasterZY: orthoPaint('plaster', 0xd6d0bc, 'zy', { variance: 0.06 }),
    trimStone: 0xb2b8a8,
    stoveStoneXY: orthoPaint('ashlar', 0x5b615a, 'xy', { courseH: 6, blockW: 12 }),
    stoveStoneZY: orthoPaint('ashlar', 0x5b615a, 'zy', { courseH: 6, blockW: 12 }),
    barkRootXY: orthoPaint('timber', 0x4c3726, 'xy'),
    barkRootZY: orthoPaint('timber', 0x4c3726, 'zy'),
    barkRootFlat: 0x4c3726,
    warmTimberFlat: 0x7c5b3d,
    paleWoodFlat: 0xb5956c,
    floorPlankXZ: orthoPaint('timber', 0x94734d, 'xz'),
    leafRoof: orthoPaint('tile', 0x3a6144, 'xz', { courseH: 4, blockW: 8 }),
    leafRoofAlt: orthoPaint('tile', 0x2e5138, 'xz', { courseH: 4, blockW: 8 }),
    mossAccent: paint('plaster', 0x567a4e, { variance: 0.07 }),
    wisteriaMid: paint('silk', 0x986cc2, { variance: 0.06 }),
    wisteriaLight: paint('silk', 0xb78be0, { variance: 0.05 }),
    bronzeTrim: 0x9c7d48,
    brassBright: 0xc9a04c,
    copperMetal: 0xb86f3e,
    ironDark: 0x323942,
    celadonJar: 0x7aa698,
    clayJar: 0xa86744,
    amberGlow: 0xf2b44e,
    moonRune: 0x7ae8ff,
  };
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, P) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, P.ironDark, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, P.ironDark, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, P.ironDark, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, P.brassBright, MAT_BRASS);
  }
}

function addElvenLatticeWindow(g, face, plane, uCenter, vBase, halfW, winH, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;

  // 1. Graceful wood sill, curved crown lintel & jambs FIRST
  wf(u0 - 2, vBase - 2, -2, u1 + 2, vBase - 1, 3, P.paleWoodFlat, MAT_TIMBER);
  wf(u0 - 2, vTop + 1, -2, u1 + 2, vTop + 3, 3, P.barkRootFlat, MAT_TIMBER);
  wf(u0 - 2, vBase, -1, u0 - 1, vTop, 2, P.barkRootFlat, MAT_TIMBER);
  wf(u1 + 1, vBase, -1, u1 + 2, vTop, 2, P.barkRootFlat, MAT_TIMBER);

  // 2. Carve full unobstructed opening AFTER frame (d = -6..+2)
  const p0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const p1 = side ? [plane + sign * 2, vTop, u1] : [u1, vTop, plane + sign * 2];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );

  // 3. Exterior lattice flower-grid mullions strictly at d = 0..1 (clear of glass at d = -3.0)
  wf(uCenter, vBase, 0, uCenter, vTop, 1, P.paleWoodFlat, MAT_TIMBER);
  const v1 = vBase + Math.floor(winH * 0.35);
  const v2 = vBase + Math.floor(winH * 0.68);
  wf(u0, v1, 0, u1, v1, 1, P.paleWoodFlat, MAT_TIMBER);
  wf(u0, v2, 0, u1, v2, 1, P.paleWoodFlat, MAT_TIMBER);

  // 4. Register translucent glass pane cleanly inside empty air reveal at d = -3.0 (0% occlusion)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + winH * 0.5 + 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 1) * VS), r4((winH - 1) * VS)],
    tint: 0xd0e6dc,
    opacity: 0.42,
  });
}

function addAmberForestLantern(g, x, yTop, z, dropCells, P) {
  clampBox(g, x, yTop - dropCells, z, x, yTop, z, P.bronzeTrim, MAT_METAL);
  clampBox(g, x - 2, yTop - dropCells - 1, z - 2, x + 2, yTop - dropCells, z + 2, P.bronzeTrim, MAT_METAL);
  clampBox(g, x - 2, yTop - dropCells - 5, z - 2, x + 2, yTop - dropCells - 4, z + 2, P.brassBright, MAT_BRASS);
  clampBox(g, x - 1, yTop - dropCells - 3, z - 1, x + 1, yTop - dropCells - 2, z + 1, P.amberGlow, MAT_LAMP);
}

// Separable canonical-material kinetic submeshes
function buildFlowerLanternSubGrid(P) {
  const sg = new VoxelCraftGrid(6, 12, 6, { voxelSizeMeters: VS });
  sg.box(2, 9, 2, 3, 11, 3, P.brassBright, MAT_BRASS);
  sg.box(1, 7, 1, 4, 8, 4, P.mossAccent, MAT_FOLIAGE);
  sg.box(2, 3, 2, 3, 6, 3, P.amberGlow, MAT_LAMP);
  sg.box(1, 2, 1, 4, 2, 4, P.bronzeTrim, MAT_BRASS);
  sg.box(2, 0, 2, 3, 1, 3, P.wisteriaLight, MAT_SILK);
  return sg;
}

function buildDoorLeafSubGrid(P) {
  const sg = new VoxelCraftGrid(3, 35, 14, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 2, 34, 13, P.warmTimberFlat, MAT_TIMBER);
  sg.box(0, 3, 2, 2, 15, 11, P.paleWoodFlat, MAT_TIMBER);
  sg.box(0, 19, 2, 2, 31, 11, P.paleWoodFlat, MAT_TIMBER);
  sg.box(0, 5, 0, 2, 7, 2, P.brassBright, MAT_BRASS);
  sg.box(0, 27, 0, 2, 29, 2, P.brassBright, MAT_BRASS);
  sg.box(0, 16, 10, 2, 18, 12, P.bronzeTrim, MAT_BRASS);
  return sg;
}

function buildWindChimeSubGrid(P) {
  const sg = new VoxelCraftGrid(8, 13, 8, { voxelSizeMeters: VS });
  sg.box(3, 10, 3, 4, 12, 4, P.brassBright, MAT_BRASS);
  sg.box(1, 8, 1, 6, 9, 6, P.paleWoodFlat, MAT_TIMBER);
  sg.box(1, 2, 1, 1, 7, 1, P.brassBright, MAT_BRASS);
  sg.box(6, 4, 1, 6, 7, 1, P.bronzeTrim, MAT_BRASS);
  sg.box(1, 4, 6, 1, 7, 6, P.bronzeTrim, MAT_BRASS);
  sg.box(6, 2, 6, 6, 7, 6, P.brassBright, MAT_BRASS);
  sg.box(3, 0, 3, 4, 2, 4, P.wisteriaLight, MAT_SILK);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, centerMeters, voxelOffset, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = centerMeters;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x += px;
      buf.bounds.min.y += py;
      buf.bounds.min.z += pz;
      buf.bounds.max.x += px;
      buf.bounds.max.y += py;
      buf.bounds.max.z += pz;
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: subHandle.bounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, pivot: centerMeters },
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

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const g = grid(W, H, D, VS);
  const P = makePalette();

  // =========================================================================
  // 1. GROUNDED MOSS-STONE & ROOT-EMBRACED PLINTH (y = 0..GRADE, minY = -0.875m)
  // =========================================================================
  clampBox(g, A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, P.mossPlinthXZ, MAT_STONE);
  clampBox(g, A - 6, 0, C - 6, B + 6, GRADE, C - 5, P.mossPlinthXY, MAT_STONE);
  clampBox(g, A - 6, 0, D_WALL + 5, B + 6, GRADE, D_WALL + 6, P.mossPlinthXY, MAT_STONE);
  clampBox(g, A - 6, 0, C - 6, A - 5, GRADE, D_WALL + 6, P.mossPlinthZY, MAT_STONE);
  clampBox(g, B + 5, 0, C - 6, B + 6, GRADE, D_WALL + 6, P.mossPlinthZY, MAT_STONE);

  // Front open tea verandah platform & curved mossy stone steps grounded to gy = 0
  clampBox(g, A + 2, 0, D_WALL + 4, B - 2, GRADE, D_WALL + 24, P.mossPlinthXY, MAT_STONE);
  clampBox(g, MID - 24, 0, D_WALL + 24, MID + 24, GRADE - 5, D_WALL + 29, P.mossPlinthXZ, MAT_ASHLAR);
  clampBox(g, MID - 18, 0, D_WALL + 29, MID + 18, GRADE - 9, D_WALL + 33, P.mossPlinthXZ, MAT_ASHLAR);
  clampBox(g, MID - 20, 0, C - 14, MID + 20, GRADE, C - 4, P.mossPlinthXZ, MAT_STONE);
  clampBox(g, B - 8, 0, MIDZ - 10, B + 8, GRADE, MIDZ + 10, P.mossPlinthZY, MAT_STONE);

  // =========================================================================
  // 2. MAIN 1-STORY TEA PAVILION SHELL (ORTHOGONAL XY/ZY PAINTERS)
  // =========================================================================
  clampBox(g, A, GRADE, C, B, GRADE + 16, C + 4, P.mossPlinthXY, MAT_ASHLAR);
  clampBox(g, A, GRADE, D_WALL - 4, B, GRADE + 16, D_WALL, P.mossPlinthXY, MAT_ASHLAR);
  clampBox(g, A, GRADE, C, A + 4, GRADE + 16, D_WALL, P.mossPlinthZY, MAT_ASHLAR);
  clampBox(g, B - 4, GRADE, C, B, GRADE + 16, D_WALL, P.mossPlinthZY, MAT_ASHLAR);

  clampBox(g, A, GRADE + 17, C, B, PLATE, C + 4, P.creamPlasterXY, MAT_PLASTER);
  clampBox(g, A, GRADE + 17, D_WALL - 4, B, PLATE, D_WALL, P.creamPlasterXY, MAT_PLASTER);
  clampBox(g, A, GRADE + 17, C, A + 4, PLATE, D_WALL, P.creamPlasterZY, MAT_PLASTER);
  clampBox(g, B - 4, GRADE + 17, C, B, PLATE, D_WALL, P.creamPlasterZY, MAT_PLASTER);

  // Smooth pale heartwood plank flooring inside and on front verandah
  clampBox(g, A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, P.floorPlankXZ, MAT_TIMBER);
  clampBox(g, A + 4, GRADE, D_WALL + 4, 150, GRADE, D_WALL + 22, P.floorPlankXZ, MAT_TIMBER);

  // =========================================================================
  // 3. DRY CLOSED-SHELL CARVED STONE SPRING-WATER TEA BASIN (ZERO WATER VOXELS)
  // =========================================================================
  clampBox(g, 152, 0, 133, 176, 22, 152, P.mossPlinthXY, MAT_ASHLAR);
  clampBox(g, 151, 21, 132, 177, 22, 153, P.trimStone, MAT_ASHLAR);
  g.clearBox(155, 16, 136, 173, 25, 149);
  clampBox(g, 155, 0, 136, 173, 15, 149, P.mossPlinthXZ, MAT_STONE);
  // Root-wrapped stone spring spout pillar at North edge of basin
  clampBox(g, 161, 15, 130, 168, 32, 136, P.stoveStoneXY, MAT_STONE);
  clampBox(g, 163, 27, 135, 166, 29, 138, P.copperMetal, MAT_BRASS);
  clampBox(g, 164, 24, 134, 165, 25, 136, P.moonRune, MAT_LAMP);

  // =========================================================================
  // 4. LIVING ANCIENT TREE ROOT BUTTRESSES EMBRACING ALL 4 CORNERS
  // =========================================================================
  for (const [rx, rz, sx, sz] of [[A, C, -1, -1], [B, C, 1, -1], [A, D_WALL, -1, 1], [B, D_WALL, 1, 1]]) {
    clampBox(g, rx + sx * 8, 0, rz + sz * 8, rx - sx * 3, GRADE + 4, rz - sz * 3, P.barkRootXY, MAT_TIMBER);
    clampBox(g, rx + sx * 6, GRADE + 4, rz + sz * 6, rx - sx * 2, GRADE + 18, rz - sz * 2, P.barkRootXY, MAT_TIMBER);
    clampBox(g, rx + sx * 4, GRADE + 18, rz + sz * 4, rx - sx * 2, GRADE + 38, rz - sz * 2, P.barkRootZY, MAT_TIMBER);
    clampBox(g, rx + sx * 3, GRADE + 38, rz + sz * 3, rx - sx * 1, PLATE, rz - sz * 1, P.warmTimberFlat, MAT_TIMBER);
    clampBox(g, rx + sx * 10, 0, rz + sz * 4, rx + sx * 6, GRADE + 2, rz + sz * 6, P.mossAccent, MAT_FOLIAGE);
  }

  // =========================================================================
  // 5. FOUR-SIDED WALL FRAMES, CURVED ROOT PIERS & TIMBER STRINGCOURSES
  // =========================================================================
  const frontStone = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStone = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStone = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStone = semanticWallFrame(g, 'right', B, MAT_ASHLAR);
  const frontWood = semanticWallFrame(g, 'front', D_WALL, MAT_TIMBER);
  const rearWood = semanticWallFrame(g, 'rear', C, MAT_TIMBER);
  const leftWood = semanticWallFrame(g, 'left', A, MAT_TIMBER);
  const rightWood = semanticWallFrame(g, 'right', B, MAT_TIMBER);

  const longPiers = [A + 4, A + 36, A + 66, B - 66, B - 36, B - 4];
  const sidePiers = [C + 4, MIDZ - 15, MIDZ + 15, D_WALL - 4];

  for (const [st, wd] of [[frontStone, frontWood], [rearStone, rearWood]]) {
    st(A, GRADE, 0, B, GRADE + 2, 3, P.trimStone, MAT_ASHLAR);
    wd(A, GRADE + 15, 0, B, GRADE + 17, 3, P.barkRootFlat, MAT_TIMBER);
    wd(A, PLATE - 3, 0, B, PLATE, 4, P.warmTimberFlat, MAT_TIMBER);
    for (const u of longPiers) {
      steppedPier(st, { center: u, base: 0, spring: GRADE + 16, half: 3, stone: P.mossPlinthFlat, trim: P.trimStone });
      steppedPier(wd, { center: u, base: GRADE + 17, spring: PLATE - 3, half: 2, stone: P.barkRootFlat, trim: P.paleWoodFlat });
    }
  }
  for (const [st, wd] of [[leftStone, leftWood], [rightStone, rightWood]]) {
    st(C, GRADE, 0, D_WALL, GRADE + 2, 3, P.trimStone, MAT_ASHLAR);
    wd(C, GRADE + 15, 0, D_WALL, GRADE + 17, 3, P.barkRootFlat, MAT_TIMBER);
    wd(C, PLATE - 3, 0, D_WALL, PLATE, 4, P.warmTimberFlat, MAT_TIMBER);
    for (const u of sidePiers) {
      steppedPier(st, { center: u, base: 0, spring: GRADE + 16, half: 3, stone: P.mossPlinthFlat, trim: P.trimStone });
      steppedPier(wd, { center: u, base: GRADE + 17, spring: PLATE - 3, half: 2, stone: P.barkRootFlat, trim: P.paleWoodFlat });
    }
  }

  // Front Wide Curved-Timber Arch Portal & Rear Forest-Trail Arched Doorway
  archRing(frontWood, { center: MID, spring: GRADE + 26, radius: 13, thickness: 3, depth: 4, stone: P.barkRootFlat, joint: P.paleWoodFlat, key: P.bronzeTrim });
  g.clearBox(MID - 13, GRADE + 1, D_WALL - 6, MID + 13, GRADE + 38, D_WALL + 6);

  archRing(rearWood, { center: MID, spring: GRADE + 22, radius: 10, thickness: 3, depth: 4, stone: P.barkRootFlat, joint: P.paleWoodFlat, key: P.bronzeTrim });
  g.clearBox(MID - 10, GRADE + 1, C - 6, MID + 10, GRADE + 32, C + 6);

  // Front tea verandah: 6 curved-root arcade columns grounded solid to gy = 0
  const porchCols = [A + 8, A + 36, MID - 18, MID + 18, B - 36, B - 8];
  for (const px of porchCols) {
    clampBox(g, px - 3, 0, D_WALL + 19, px + 3, GRADE + 5, D_WALL + 24, P.mossPlinthFlat, MAT_STONE);
    clampBox(g, px - 2, GRADE + 5, D_WALL + 20, px + 2, PLATE - 12, D_WALL + 23, P.barkRootFlat, MAT_TIMBER);
    for (let k = 0; k < 6; k += 1) {
      clampBox(g, px - 2 - k, PLATE - 18 + k, D_WALL + 20, px - k, PLATE - 16 + k, D_WALL + 23, P.warmTimberFlat, MAT_TIMBER);
      clampBox(g, px + k, PLATE - 18 + k, D_WALL + 20, px + 2 + k, PLATE - 16 + k, D_WALL + 23, P.warmTimberFlat, MAT_TIMBER);
    }
  }
  // Low wooden railings & verandah tea benches (keeping right spring-basin niche clear)
  for (const [rx0, rx1] of [[A + 8, MID - 18], [MID + 18, B - 34]]) {
    clampBox(g, rx0, GRADE + 10, D_WALL + 21, rx1, GRADE + 12, D_WALL + 23, P.paleWoodFlat, MAT_TIMBER);
    for (let bx = rx0 + 6; bx < rx1 - 4; bx += 8) {
      clampBox(g, bx, GRADE + 1, D_WALL + 21, bx + 1, GRADE + 10, D_WALL + 22, P.warmTimberFlat, MAT_TIMBER);
    }
    clampBox(g, rx0 + 4, GRADE + 1, D_WALL + 14, rx1 - 4, GRADE + 6, D_WALL + 20, P.warmTimberFlat, MAT_TIMBER);
    clampBox(g, rx0 + 3, GRADE + 6, D_WALL + 13, rx1 - 3, GRADE + 8, D_WALL + 20, P.paleWoodFlat, MAT_TIMBER);
  }
  // Graceful upturned leaf-shingle verandah roof canopy + cascading wisteria blooms
  clampBox(g, A + 4, PLATE - 13, D_WALL + 19, B - 4, PLATE - 10, D_WALL + 24, P.warmTimberFlat, MAT_TIMBER);
  for (let i = 0; i < 9; i += 1) {
    const ry = PLATE - 10 + i;
    const zFront = D_WALL + 26 - i * 2;
    clampBox(g, A + 2, ry, D_WALL + 1, B - 2, ry + 1, zFront, i % 2 === 0 ? P.leafRoof : P.leafRoofAlt, MAT_TILE);
  }
  clampBox(g, A + 1, PLATE - 9, D_WALL + 25, B - 1, PLATE - 7, D_WALL + 27, P.leafRoof, MAT_TILE);
  // Living wisteria blossom festoons along front verandah fascia
  for (let wx = A + 12; wx <= B - 12; wx += 14) {
    clampBox(g, wx, PLATE - 12, D_WALL + 24, wx + 4, PLATE - 9, D_WALL + 26, P.mossAccent, MAT_FOLIAGE);
    clampBox(g, wx + 1, PLATE - 16, D_WALL + 25, wx + 3, PLATE - 12, D_WALL + 26, (wx % 28 === 0) ? P.wisteriaLight : P.wisteriaMid, MAT_FOLIAGE);
  }

  // =========================================================================
  // 6. EXPLICIT SEMANTIC LEAF-SHINGLE UPTURNED-EAVE ROOF (REPLACES lockRoof)
  // =========================================================================
  const over = 10;
  const halfZ = Math.floor((D_WALL - C) / 2); // 48
  const maxDz = halfZ + over; // 58
  const ridgeY = PLATE + RIDGE_RISE; // 122
  for (let dz = 0; dz <= maxDz; dz += 1) {
    const t = dz / halfZ;
    const sagDrop = dz <= halfZ ? Math.round(3 * Math.sin(Math.min(1, t) * Math.PI)) : 0;
    const kickUp = dz > halfZ ? Math.round((dz - halfZ) * 0.45) : 0;
    const ry = Math.round(ridgeY - (dz / halfZ) * RIDGE_RISE - sagDrop + kickUp);
    const zN = MIDZ - dz;
    const zS = MIDZ + dz;
    const tileCol = dz % 3 === 0 ? P.leafRoof : P.leafRoofAlt;

    clampBox(g, A - over, ry, zN, B + over, ry + 2, zN, tileCol, MAT_TILE);
    clampBox(g, A - over, ry, zS, B + over, ry + 2, zS, tileCol, MAT_TILE);
    // Timber bargeboards on East & West gable edges
    clampBox(g, A - over, ry - 1, zN, A - over + 2, ry + 2, zN, P.barkRootFlat, MAT_TIMBER);
    clampBox(g, A - over, ry - 1, zS, A - over + 2, ry + 2, zS, P.barkRootFlat, MAT_TIMBER);
    clampBox(g, B + over - 2, ry - 1, zN, B + over, ry + 2, zN, P.barkRootFlat, MAT_TIMBER);
    clampBox(g, B + over - 2, ry - 1, zS, B + over, ry + 2, zS, P.barkRootFlat, MAT_TIMBER);

    // Solid gable plaster walls inside A..A+4 and B-4..B
    if (dz <= halfZ && ry > PLATE + 1) {
      clampBox(g, A, PLATE + 1, zN, A + 4, ry - 1, zN, P.creamPlasterZY, MAT_PLASTER);
      clampBox(g, A, PLATE + 1, zS, A + 4, ry - 1, zS, P.creamPlasterZY, MAT_PLASTER);
      clampBox(g, B - 4, PLATE + 1, zN, B, ry - 1, zN, P.creamPlasterZY, MAT_PLASTER);
      clampBox(g, B - 4, PLATE + 1, zS, B, ry - 1, zS, P.creamPlasterZY, MAT_PLASTER);
    }
  }
  // Exposed cedar rafter tails along front & rear main eaves + carved fascia brackets
  for (let rx = A - 6; rx <= B + 6; rx += 8) {
    clampBox(g, rx, PLATE - 2, C - 9, rx + 1, PLATE - 1, C - 1, P.warmTimberFlat, MAT_TIMBER);
    clampBox(g, rx, PLATE - 2, D_WALL + 1, rx + 1, PLATE - 1, D_WALL + 9, P.warmTimberFlat, MAT_TIMBER);
  }
  // Curved pale-wood ridge beam & upturned leaf-scroll finials at both gable peaks
  clampBox(g, A - 12, ridgeY - 1, MIDZ - 2, B + 12, ridgeY + 2, MIDZ + 2, P.paleWoodFlat, MAT_TIMBER);
  for (let rs = A - 8; rs <= B + 8; rs += 6) {
    clampBox(g, rs, ridgeY + 2, MIDZ - 1, rs + 2, ridgeY + 3, MIDZ + 1, P.bronzeTrim, MAT_BRASS);
  }
  for (const [gx, dir] of [[A - 12, -1], [B + 12, 1]]) {
    for (let i = 0; i < 10; i += 1) {
      clampBox(g, gx + dir * i, ridgeY + i, MIDZ - 1, gx + dir * (i + 1), ridgeY + 2 + i, MIDZ + 1, P.paleWoodFlat, MAT_TIMBER);
    }
    clampBox(g, gx + dir * 9, ridgeY + 10, MIDZ - 2, gx + dir * 11, ridgeY + 13, MIDZ + 2, P.brassBright, MAT_BRASS);
  }

  // =========================================================================
  // 7. 18 LATTICE FLOWER WINDOWS CARVED STRICTLY AFTER ROOF (0% OCCLUSION)
  // =========================================================================
  const glassSpecs = [];
  for (const wx of [A + 20, A + 48, B - 48, B - 20]) {
    addElvenLatticeWindow(g, 'front', D_WALL, wx, GRADE + 20, 7, 26, P, glassSpecs);
  }
  for (const wx of [A + 20, A + 51, B - 51, B - 20]) {
    addElvenLatticeWindow(g, 'rear', C, wx, GRADE + 20, 7, 26, P, glassSpecs);
  }
  addElvenLatticeWindow(g, 'rear', C, MID, GRADE + 42, 8, 16, P, glassSpecs);
  for (const wz of [C + 18, MIDZ, D_WALL - 18]) {
    addElvenLatticeWindow(g, 'left', A, wz, GRADE + 20, 7, 26, P, glassSpecs);
  }
  for (const wz of [MIDZ - 14, MIDZ + 14]) {
    addElvenLatticeWindow(g, 'left', A, wz, PLATE + 4, 5, 16, P, glassSpecs);
  }
  for (const wz of [C + 18, D_WALL - 18]) {
    addElvenLatticeWindow(g, 'right', B, wz, GRADE + 20, 7, 26, P, glassSpecs);
  }
  for (const wz of [MIDZ - 14, MIDZ + 14]) {
    addElvenLatticeWindow(g, 'right', B, wz, PLATE + 4, 5, 16, P, glassSpecs);
  }

  // =========================================================================
  // 8. HOLLOW TEA-BREWING STOVE & CONTINUOUS OPEN MINI-FLUE ON EAST WALL
  // =========================================================================
  const flueTop = ridgeY + 14;
  clampBox(g, B - 8, 0, MIDZ - 8, B + 7, GRADE + 18, MIDZ + 8, P.stoveStoneZY, MAT_STONE);
  clampBox(g, B - 9, GRADE + 17, MIDZ - 9, B + 8, GRADE + 19, MIDZ + 9, P.trimStone, MAT_ASHLAR);
  clampBox(g, B - 4, GRADE + 19, MIDZ - 6, B + 7, flueTop - 6, MIDZ + 6, P.stoveStoneZY, MAT_STONE);
  clampBox(g, B - 5, PLATE + 4, MIDZ - 7, B + 8, PLATE + 6, MIDZ + 7, P.bronzeTrim, MAT_BRASS);
  for (const [px, pz] of [[B - 3, MIDZ - 5], [B + 5, MIDZ - 5], [B - 3, MIDZ + 4], [B + 5, MIDZ + 4]]) {
    clampBox(g, px, flueTop - 6, pz, px + 1, flueTop - 1, pz + 1, P.bronzeTrim, MAT_BRASS);
  }
  clampBox(g, B - 6, flueTop - 1, MIDZ - 8, B + 9, flueTop + 1, MIDZ + 8, P.leafRoof, MAT_TILE);
  g.clearBox(B - 10, GRADE + 4, MIDZ - 4, B + 1, GRADE + 14, MIDZ + 4);
  g.clearBox(B - 1, GRADE + 4, MIDZ - 3, B + 4, flueTop - 2, MIDZ + 3);
  g.clearBox(B - 5, flueTop - 5, MIDZ - 4, B + 8, flueTop - 2, MIDZ + 4);
  g.clearBox(B - 2, flueTop - 5, MIDZ - 7, B + 5, flueTop - 2, MIDZ + 7);

  // =========================================================================
  // 9. WALKABLE INTERIOR: TEA SEATING PAVILION, BREWING BAR & LANTERNS
  // =========================================================================
  for (const bx of [A + 36, A + 66, B - 66, B - 36]) {
    clampBox(g, bx - 2, PLATE - 6, C + 5, bx + 2, PLATE - 2, D_WALL - 5, P.warmTimberFlat, MAT_TIMBER);
  }
  for (const tz of [C + 24, D_WALL - 26]) {
    clampBox(g, A + 16, GRADE + 1, tz - 8, A + 48, GRADE + 8, tz + 8, P.warmTimberFlat, MAT_TIMBER);
    clampBox(g, A + 15, GRADE + 8, tz - 9, A + 49, GRADE + 10, tz + 9, P.paleWoodFlat, MAT_TIMBER);
    clampBox(g, A + 30, GRADE + 10, tz - 2, A + 34, GRADE + 13, tz + 2, P.celadonJar, MAT_GLAZE);
    clampBox(g, A + 20, GRADE + 1, tz - 15, A + 44, GRADE + 5, tz - 11, P.barkRootFlat, MAT_TIMBER);
    clampBox(g, A + 20, GRADE + 1, tz + 11, A + 44, GRADE + 5, tz + 15, P.barkRootFlat, MAT_TIMBER);
  }
  clampBox(g, MID + 18, GRADE + 1, C + 14, MID + 26, GRADE + 16, D_WALL - 18, P.warmTimberFlat, MAT_TIMBER);
  clampBox(g, MID + 17, GRADE + 16, C + 13, MID + 27, GRADE + 18, D_WALL - 17, P.paleWoodFlat, MAT_TIMBER);
  clampBox(g, MID + 30, GRADE + 1, C + 6, B - 12, GRADE + 30, C + 12, P.barkRootFlat, MAT_TIMBER);
  g.clearBox(MID + 32, GRADE + 4, C + 8, B - 14, GRADE + 28, C + 13);
  for (const sy of [GRADE + 10, GRADE + 19]) {
    clampBox(g, MID + 31, sy, C + 7, B - 13, sy + 1, C + 12, P.paleWoodFlat, MAT_TIMBER);
    for (let jx = MID + 34; jx <= B - 18; jx += 8) {
      clampBox(g, jx, sy + 2, C + 8, jx + 3, sy + 5, C + 11, (jx >> 3) & 1 ? P.celadonJar : P.clayJar, MAT_GLAZE);
    }
  }

  // Amber forest hanging lanterns (leaving MID-18, MID+18 for kinetic flower lanterns)
  addAmberForestLantern(g, A + 22, PLATE - 13, D_WALL + 21, 9, P);
  addAmberForestLantern(g, B - 22, PLATE - 13, D_WALL + 21, 9, P);
  addAmberForestLantern(g, MID, GRADE + 36, C - 5, 6, P);
  addAmberForestLantern(g, A + 40, PLATE - 6, MIDZ, 14, P);
  addAmberForestLantern(g, B - 40, PLATE - 6, MIDZ, 14, P);

  // =========================================================================
  // 10. 12 SHEER TEA CURTAINS (`kind: 'awning'`) & SOLID-PIER LEAF PENNANTS (0.00 GAP)
  // =========================================================================
  const clothSpecs = [];

  // 4 Front verandah sheer tea curtains (`kind: 'awning'`) on verandah beam + brass collars
  const valH = 0.75; // 12 vox -> hangs y = 59..71 (clearance 2.8125m)
  const valHalfVox = (valH * 0.5) / VS;
  for (const [bx, tint, phase] of [
    [A + 22, 0xe6dec8, 0.2],
    [A + 51, 0xd2dfca, 0.8],
    [B - 51, 0xd2dfca, 1.4],
    [B - 22, 0xe6dec8, 2.0],
  ]) {
    const rodY = PLATE - 12; // 70
    addBannerMount(g, 'front', D_WALL + 24, bx, rodY, 6, 1, P);
    clothSpecs.push({
      kind: 'awning',
      pos: [bx + 0.5, rodY + 0.5 - valHalfVox, D_WALL + 25.5],
      size: [0.75, valH],
      rotation: [0, 0, 0],
      tint,
      phase,
    });
  }

  // 8 Solid-pier leaf pennants strictly on window-free stepped piers (`w = 0.50m = 8 vox`)
  const penH = 1.25; // 20 vox
  const penHalfVox = (penH * 0.5) / VS;
  const pierRodY = PLATE - 8; // 74

  // Front solid piers (x = A+36 = 64, B-36 = 144) — mounted below verandah roof slope (rodY = 66) for 0 declip & 0.00 pin gap
  const frontPierRodY = 66;
  const frontPenH = 1.125; // 18 vox
  const frontPenHalfVox = (frontPenH * 0.5) / VS;
  for (const [bx, tint, phase] of [[A + 36, 0x4b7752, 2.6], [B - 36, 0x4b7752, 3.2]]) {
    addBannerMount(g, 'front', D_WALL, bx, frontPierRodY, 4, 3, P);
    clothSpecs.push({
      pos: [bx + 0.5, frontPierRodY + 0.5 - frontPenHalfVox, D_WALL + 3.5],
      size: [0.5, frontPenH],
      rotation: [0, 0, 0],
      tint,
      phase,
    });
  }
  // Rear solid piers (x = A+36 = 64, B-36 = 144)
  for (const [bx, tint, phase] of [[A + 36, 0x4b7752, 3.8], [B - 36, 0x4b7752, 4.4]]) {
    addBannerMount(g, 'rear', C, bx, pierRodY, 4, 3, P);
    clothSpecs.push({
      pos: [bx + 0.5, pierRodY + 0.5 - penHalfVox, C - 3.5],
      size: [0.5, penH],
      rotation: [0, Math.PI, 0],
      tint,
      phase,
    });
  }
  // Left & Right solid piers (z = MIDZ-15 = 65, MIDZ+15 = 95, strictly clear of windows & chimney)
  for (const [bz, tintL, tintR, phL, phR] of [
    [MIDZ - 15, 0x5d875c, 0x8c6bb5, 0.5, 3.1],
    [MIDZ + 15, 0x8c6bb5, 0x5d875c, 1.9, 4.7],
  ]) {
    addBannerMount(g, 'left', A, bz, pierRodY, 4, 3, P);
    clothSpecs.push({
      pos: [A - 3.5, pierRodY + 0.5 - penHalfVox, bz + 0.5],
      size: [0.5, penH],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: tintL,
      phase: phL,
    });
    addBannerMount(g, 'right', B, bz, pierRodY, 4, 3, P);
    clothSpecs.push({
      pos: [B + 3.5, pierRodY + 0.5 - penHalfVox, bz + 0.5],
      size: [0.5, penH],
      rotation: [0, Math.PI * 0.5, 0],
      tint: tintR,
      phase: phR,
    });
  }

  // Re-assert clear doorway passages
  g.clearBox(MID - 14, GRADE + 1, D_WALL - 6, MID + 14, GRADE + 38, D_WALL + 6);
  g.clearBox(MID - 10, GRADE + 1, C - 6, MID + 10, GRADE + 32, C + 6);

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : (gs.face === 'rear' ? Math.PI : (gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
      return Object.freeze({
        position: Object.freeze([mapper.toX(vx), mapper.toY(gs.v), mapper.toZ(vz)]),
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
      position: Object.freeze([mapper.toX(cs.pos[0]), mapper.toY(cs.pos[1]), mapper.toZ(cs.pos[2])]),
      rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
      size: Object.freeze(cs.size),
      tint: cs.tint,
      pin: 'top',
      amplitude: 0.08,
      phase: cs.phase,
    })),
  );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);
  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);
  const foundationMeta = Object.freeze({
    plinthDepthM: r4(-mapper.minYM),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'elf',
    wealthTier: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

  effectiveCtx.inspectGrid?.(g, 'root');
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
  });

  // Strict Ground Offset Y shift: translate every buffer's positions[k+1] & bounds, set groundOffsetY = 0
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += ORIGIN_Y;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: { x: buf.bounds.min.x, y: r4(buf.bounds.min.y + ORIGIN_Y), z: buf.bounds.min.z },
        max: { x: buf.bounds.max.x, y: r4(buf.bounds.max.y + ORIGIN_Y), z: buf.bounds.max.z },
      };
    }
  }
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: r4(h.bounds.min.y + ORIGIN_Y), z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;

  // Attach 4 separable canonical-material kinetic child groups
  const leftLanGrid = buildFlowerLanternSubGrid(P);
  const rightLanGrid = buildFlowerLanternSubGrid(P);
  const doorGrid = buildDoorLeafSubGrid(P);
  const chimeGrid = buildWindChimeSubGrid(P);

  attachKineticChild(h, LEFT_LANTERN_NODE, leftLanGrid, [mapper.toX(84), mapper.toY(64), mapper.toZ(D_WALL + 21)], [81, 58, D_WALL + 18], effectiveCtx);
  attachKineticChild(h, RIGHT_LANTERN_NODE, rightLanGrid, [mapper.toX(124), mapper.toY(64), mapper.toZ(D_WALL + 21)], [121, 58, D_WALL + 18], effectiveCtx);
  attachKineticChild(h, DOOR_LEAF_NODE, doorGrid, [mapper.toX(MID - 12), mapper.toY(GRADE + 18), mapper.toZ(D_WALL - 10)], [MID - 13, GRADE + 1, D_WALL - 17], effectiveCtx);
  attachKineticChild(h, WIND_CHIME_NODE, chimeGrid, [mapper.toX(166), mapper.toY(63), mapper.toZ(D_WALL + 21)], [162, 57, D_WALL + 17], effectiveCtx);

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = resolvedInteriorMeta;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

export const colliders = Object.freeze([
  Object.freeze({
    id: 'c6_homeland_elf_root_teapost_col_plinth',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.125, y: -0.875, z: -4.0 }),
      max: Object.freeze({ x: 5.125, y: 0.0, z: 4.0 }),
    }),
  }),
  Object.freeze({
    id: 'c6_homeland_elf_root_teapost_col_roof',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'leaf_shingle_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.5, y: 4.25, z: -4.0 }),
      max: Object.freeze({ x: 5.5, y: 7.75, z: 4.0 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 1,
  floors: Object.freeze([
    Object.freeze({
      id: 6100,
      domainId: 0,
      floorId: 0,
      ownerId: 610,
      bottomY: -0.875,
      topY: 0.0625,
      y: 0.0625,
      minX: -4.4688,
      maxX: 4.4063,
      minZ: -3.3125,
      maxZ: 2.0625,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_verandah_approach',
      kind: 'street',
      at: Object.freeze([0, 0.0625, 3.90625]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({
      id: 'north_tea_table_top',
      kind: 'decorative',
      at: Object.freeze([-3.5, 0.6875, -1.53125]),
    }),
    Object.freeze({
      id: 'south_tea_table_top',
      kind: 'decorative',
      at: Object.freeze([-3.5, 0.6875, 1.28125]),
    }),
    Object.freeze({
      id: 'brewing_counter_top',
      kind: 'decorative',
      at: Object.freeze([1.5625, 1.1875, 1.28125]),
    }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'plinth_superstructure_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'west_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.625, 0.125, -2.5]),
            Object.freeze([-4.625, 0.125, 0.0]),
            Object.freeze([-4.625, 0.125, 1.5]),
          ]),
        }),
        Object.freeze({
          id: 'east_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([4.625, 0.125, -2.5]),
            Object.freeze([4.625, 0.125, 1.5]),
          ]),
        }),
        Object.freeze({
          id: 'rear_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.0, 0.125, -3.5]),
            Object.freeze([3.0, 0.125, -3.5]),
          ]),
        }),
      ]),
    }),
  ]),
});

const _S2W6_FLOORS = Object.freeze([0.0625]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.4375, 8.625, 9.0], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.6468, 0.0625, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: -1.75, z: -0.625, hx: 2.75, hz: 2.875, floorY: 0.0625, ceiling: 3.25 },
        { roomId: 'f0_pantry_store', floorId: 0, kind: 'storage', x: 2.75, z: -0.625, hx: 1.75, hz: 2.875, floorY: 0.0625, ceiling: 3.25 },
      ],
      connectors: [{ id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_hearth_hall', to: 'f0_pantry_store', points: [[-0.5, 0.0625, 1.65625], [2.4, 0.0625, 1.65625]] }],
      targets: [{ id: 'target_f0_hearth_hall', kind: 'room', at: [-0.5, 0.0625, 0.0] }, { id: 'target_f0_pantry_store', kind: 'room', at: [2.5, 0.0625, 0.0] }],
      parts: [{ id: 'finish_trim', roomId: 'f0_hearth_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: -1.5, z: -0.625, hx: 3.0, hz: 2.875, floorY: 0.0625, ceiling: 3.25 },
        { roomId: 'f0_pantry_store', floorId: 0, kind: 'storage', x: 3.0, z: -0.625, hx: 1.5, hz: 2.875, floorY: 0.0625, ceiling: 3.25 },
      ],
      connectors: [{ id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_hearth_hall', to: 'f0_pantry_store', points: [[-0.5, 0.0625, 1.65625], [2.5, 0.0625, 1.65625]] }],
      targets: [{ id: 'target_f0_hearth_hall', kind: 'room', at: [-0.5, 0.0625, 0.0] }, { id: 'target_f0_pantry_store', kind: 'room', at: [2.5, 0.0625, 0.0] }],
      parts: [{ id: 'finish_trim', roomId: 'f0_hearth_hall' }],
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.architecture = architecture;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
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
