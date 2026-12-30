/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la13_stonemason_ashlar_yard.js
 * Unified Single Gold Version (Batch L2-Arch #45) — Copperanvil Capital Craft Workshop:
 * `c6_guild_stonemason_ashlar_yard` (石匠料场 / Stonemason Ashlar Yard).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical keys (`stone`, `ashlar`, `timber`, `tile`,
 *   `iron`, `forged_metal`, `brass`, `emissive_lamp` — zero `lockRoof()` matte emission, zero
 *   `emissive_glow` / nodeName material keys).
 * - Flush-grounded granite quarry yard plinth (`minY = 0`, `GRADE = 14`), grand triple-arch
 *   double-height stonecutting hall (`>= 2.25m` wide haulage arches) with sculpted hammer-and-
 *   square emblem, exterior heavy timber-and-iron A-frame gantry crane, SW dry closed-shell
 *   granite stone-wash & chisel cooling trough (`mason_wash_trough_basin`, `0` static water
 *   voxels, `fluidContainers[]` + `fluidSources[]`), side-yard stacked ashlar blocks & fluted
 *   column capital samples, semantic hard-gable dark-slate roof with vented ridge cupola.
 * - Three real separable canonical kinetic submeshes (`gantry_hoist_block` `oscillate`,
 *   `yard_carriage_gate_leaf` `actuator`, `mason_guild_sign` `oscillate`) with exact integer
 *   voxel offsets to `ctx.inspectGrid` and single `root` capture.
 * - 18 unobstructed iron-framed high workshop `glassPanes` (`0` occluded glass, `+0.5` offset
 *   across all 4 faces), 6 stonemason guild banners on solid window-free piers (`RGB <= 0xf0`,
 *   `kind: 'bunting'`, `1x1x1` brass pin rings, `0.00` pin gap, `0/0/0` sanitizer).
 * - Reconciled 12-socket/12-port union (`la13 + p4s2`) with strict `AtomicSpec` socket-to-port
 *   `part` symmetry, 2-arg `_buildRoomKitBase(idArg, ctx)` (`lod1Verts < lod0Verts`), enterable
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_guild_stonemason_ashlar_yard';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 240;
const H = 184;
const D = 188;

const A = 32;
const B = 208;
const C = 32;
const D_WALL = 136;
const MID = 120;
const MIDZ = 84;

const GRADE = 14;
const PLATE = 94;

// Reference occupied center (X = 10..230 -> cx = 120.5; Z = 9..177 -> cz = 93.5)
const REF_CX = 120.5;
const REF_CZ = 93.5;

// Separable kinetic submesh nodes & exact integer root voxel offsets
const HOIST_NODE = 'gantry_hoist_block';
const GATE_NODE = 'yard_carriage_gate_leaf';
const SIGN_NODE = 'mason_guild_sign';

const CRANE_Z = D_WALL + 24; // 160
const CRANE_LEFT = MID - 42; // 78
const CRANE_RIGHT = MID + 42; // 162
const CRANE_TOP = GRADE + 68; // 82
const HOOK_X = MID - 8; // 112

const HOIST_VOX_OFFSET = Object.freeze([HOOK_X - 7, GRADE + 16, CRANE_Z - 5]); // 15 x 62 x 11
const GATE_VOX_OFFSET = Object.freeze([MID + 14, GRADE + 1, D_WALL + 2]); // 12 x 34 x 3
const SIGN_VOX_OFFSET = Object.freeze([A + 16, GRADE + 32, D_WALL + 4]); // 11 x 13 x 3

// SW Dry Closed-Shell Granite Stone-Wash & Chisel Cooling Trough (`X = 36..64, Z = 148..162`)
const TROUGH_X0 = 36;
const TROUGH_X1 = 64;
const TROUGH_Z0 = 148;
const TROUGH_Z1 = 162;
const TROUGH_RIM_Y = GRADE + 11; // 25

// Canonical semantic material keys
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4(gy * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);
const refPos = (gx, gy, gz) => Object.freeze([refX(gx), refY(gy), refZ(gz)]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  midZ: MIDZ,
  grade: GRADE,
  plate: PLATE,
  stories: 1,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

// Blueprint 402B: pure-data dry closed-shell stone-wash & chisel cooling trough (ZERO static water voxels!)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'mason_wash_trough_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 906,
    spillRimY: refY(TROUGH_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'mason_wash_trough_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: refX(50), y: refY(TROUGH_RIM_Y), z: refZ(155) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.4,
      }),
      Object.freeze({
        id: 'mason_wash_trough_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: refX(38), y: refY(TROUGH_RIM_Y + 6), z: refZ(155) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'mason_wash_trough_basin_source',
    kind: 'spout_inlet',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: refX(38), y: refY(TROUGH_RIM_Y + 7), z: refZ(155) }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.15,
  }),
]);

const HOIST_PIVOT = refPos(HOOK_X + 0.5, CRANE_TOP - 4, CRANE_Z + 0.5);
const GATE_PIVOT = refPos(MID + 14.5, GRADE + 1, D_WALL + 3.5);
const SIGN_PIVOT = refPos(A + 21.5, GRADE + 45, D_WALL + 5.5);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: HOIST_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.12,
    speed: 0.75,
    pivot: HOIST_PIVOT,
  }),
  Object.freeze({
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.35,
    speed: 1.0,
    pivot: GATE_PIVOT,
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.15,
    speed: 0.9,
    pivot: SIGN_PIVOT,
  }),
]);

const F1_M = refY(GRADE);

export const interactionSockets = Object.freeze([
  // LA13 canonical sockets
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: F1_M, z: refZ(D_WALL + 14) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: F1_M, z: refZ(D_WALL) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: F1_M, z: refZ(D_WALL - 14) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 44), y: F1_M, z: refZ(MIDZ + 16) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 44), y: refY(GRADE + 12), z: refZ(MIDZ) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 44), y: F1_M, z: refZ(MIDZ + 18) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 44), y: F1_M, z: refZ(MIDZ + 16) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 44), y: refY(GRADE + 12), z: refZ(MIDZ) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 44), y: F1_M, z: refZ(MIDZ + 18) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_ledger_lectern_text',
    kind: 'text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 34), y: F1_M, z: refZ(C + 20) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 34), y: refY(GRADE + 14), z: refZ(C + 12) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 34), y: F1_M, z: refZ(C + 22) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: F1_M, z: refZ(D_WALL + 10) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: refY(GRADE + 32), z: refZ(D_WALL + 4) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: F1_M, z: refZ(D_WALL + 12) }), yaw: 3.1416 }),
  }),
  // P4S2 reconciled sockets (strict part -> control symmetry; zero part on text board!)
  Object.freeze({
    id: 'sock_south_haulage_arch',
    label: '石匠料场南向运石拱门',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: F1_M, z: refZ(D_WALL + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: F1_M, z: refZ(D_WALL) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: F1_M, z: refZ(D_WALL - 14) }) }),
  }),
  Object.freeze({
    id: 'sock_ashlar_carving_bench',
    label: '青石隅石凿磨长凳',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 44), y: F1_M, z: refZ(MIDZ + 16) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 44), y: refY(GRADE + 12), z: refZ(MIDZ) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 44), y: F1_M, z: refZ(MIDZ + 18) }) }),
  }),
  Object.freeze({
    id: 'sock_drafting_table',
    label: '筑城墨线放样图纸台',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 44), y: F1_M, z: refZ(MIDZ + 16) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 44), y: refY(GRADE + 12), z: refZ(MIDZ) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 44), y: F1_M, z: refZ(MIDZ + 18) }) }),
  }),
  Object.freeze({
    id: 'sock_mason_wash_trough',
    label: '花岗岩洗石润凿水槽',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(70), y: F1_M, z: refZ(155) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(50), y: refY(TROUGH_RIM_Y), z: refZ(155) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(72), y: F1_M, z: refZ(155) }) }),
  }),
  Object.freeze({
    id: 'sock_quarry_ledger_board',
    label: '采石场规格验收牌',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 60), y: F1_M, z: refZ(D_WALL + 12) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 60), y: refY(GRADE + 18), z: refZ(D_WALL + 4) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 60), y: F1_M, z: refZ(D_WALL + 14) }) }),
  }),
  Object.freeze({
    id: 'sock_yard_gate_control',
    label: '料场运石木门栓柄',
    part: GATE_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID + 18), y: F1_M, z: refZ(D_WALL + 10) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID + 14), y: refY(GRADE + 14), z: refZ(D_WALL + 3) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID + 20), y: F1_M, z: refZ(D_WALL + 12) }) }),
  }),
  Object.freeze({
    id: 'sock_gantry_hoist_control',
    label: '三角吊石木架绞盘摇柄',
    part: HOIST_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(CRANE_LEFT - 4), y: F1_M, z: refZ(CRANE_Z + 8) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(CRANE_LEFT), y: refY(GRADE + 16), z: refZ(CRANE_Z) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(CRANE_LEFT - 6), y: F1_M, z: refZ(CRANE_Z + 10) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'stonemason_yard',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: refPos(MID, GRADE, D_WALL) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', domain: 'scribing', socket: 'sock_primary_work_station', at: refPos(A + 44, GRADE + 12, MIDZ) }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: refPos(B - 44, GRADE + 12, MIDZ) }),
    Object.freeze({ id: 'ledger_lectern_text', kind: 'text', socket: 'sock_ledger_lectern_text', at: refPos(B - 34, GRADE + 14, C + 12) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: refPos(MID, GRADE + 32, D_WALL + 4) }),
    Object.freeze({ id: 'door_south_haulage_arch', kind: 'door', socket: 'sock_south_haulage_arch', at: refPos(MID, GRADE + 18, D_WALL) }),
    Object.freeze({ id: 'station_ashlar_carving_bench', kind: 'station', domain: 'masonry', socket: 'sock_ashlar_carving_bench', at: refPos(A + 44, GRADE + 12, MIDZ) }),
    Object.freeze({ id: 'station_drafting_table', kind: 'station', domain: 'architecture', socket: 'sock_drafting_table', at: refPos(B - 44, GRADE + 12, MIDZ) }),
    Object.freeze({ id: 'water_mason_wash_trough', kind: 'water', socket: 'sock_mason_wash_trough', at: refPos(50, TROUGH_RIM_Y, 155) }),
    Object.freeze({ id: 'text_quarry_ledger_board', kind: 'text', socket: 'sock_quarry_ledger_board', at: refPos(A + 60, GRADE + 18, D_WALL + 4) }),
    Object.freeze({ id: 'control_yard_gate_leaf', kind: 'control', socket: 'sock_yard_gate_control', node: GATE_NODE, at: GATE_PIVOT }),
    Object.freeze({ id: 'control_gantry_hoist', kind: 'control', socket: 'sock_gantry_hoist_control', node: HOIST_NODE, at: HOIST_PIVOT }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 13.8125,
  depthM: 10.5625,
  storeyHeightsM: Object.freeze([r4((PLATE - GRADE) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.75,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'triple_arch_stonecutting_shed_and_gantry_yard_frontage',
      planeCoordM: 5.2813,
      normal: Object.freeze([0, 0, 1]),
      spanM: 13.8125,
      flushFace: false,
      cornerType: 'copperanvil_stepped_granite_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'rear_quarry_cart_arch_and_ramp_elevation',
      planeCoordM: -5.2813,
      normal: Object.freeze([0, 0, -1]),
      spanM: 13.8125,
      flushFace: false,
      cornerType: 'copperanvil_stepped_granite_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_rough_ashlar_stacking_yard_elevation',
      planeCoordM: -6.9063,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.5625,
      flushFace: false,
      cornerType: 'copperanvil_stepped_granite_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_carved_column_capital_sample_yard_elevation',
      planeCoordM: 6.9063,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.5625,
      flushFace: false,
      cornerType: 'copperanvil_stepped_granite_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'south_haulage_arch',
      at: refPos(MID, GRADE, D_WALL),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(36 * VS),
      clearHeightM: r4(44 * VS),
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_stonemason_ashlar_yard',
      minX: -6.9063,
      maxX: 6.9063,
      minZ: -5.2813,
      maxZ: 5.2813,
      baseY: 0,
      topY: F1_M,
      profile: 'flush_grounded_granite_quarry_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'stonemason_rough_granite_dado',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_copperanvil_granite_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, refY(GRADE + 42)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'stonemason_dressed_limestone_upper',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_copperanvil_dressed_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([refY(GRADE + 42), refY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_front_arch_lantern_west', kind: 'workshop_lantern', at: refPos(A + 33, GRADE + 42, D_WALL + 4), normal: Object.freeze([0, 0, 1]), clearanceM: 2.0 }),
    Object.freeze({ id: 'fix_front_arch_lantern_center', kind: 'workshop_lantern', at: refPos(MID, GRADE + 42, D_WALL + 4), normal: Object.freeze([0, 0, 1]), clearanceM: 2.0 }),
    Object.freeze({ id: 'fix_front_arch_lantern_east', kind: 'workshop_lantern', at: refPos(B - 33, GRADE + 42, D_WALL + 4), normal: Object.freeze([0, 0, 1]), clearanceM: 2.0 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '石匠料场',
  nameEn: 'Stonemason Ashlar Yard',
  shortName: 'stonemason_ashlar_yard',
  category: 'building',
  polityId: 'commonwealth_copperanvil',
  premisesCategory: 'stonemason_yard',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  stories: 1,
  frontageSpec,
});

function buildInteriorMeta(mapper) {
  const hallH = r4((PLATE - 2 - GRADE) * VS);
  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ(MIDZ);
  const roomHx = r4(((B - A - 12) * 0.5) * VS);
  const roomHz = r4(((D_WALL - C - 12) * 0.5) * VS);

  return Object.freeze({
    plan: facadePlan,
    walkable: true,
    storyHeightsMeters: Object.freeze([hallH]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: F1_M,
      z: mapper.toZ(D_WALL),
      widthM: r4(36 * VS),
      heightM: r4(44 * VS),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层石匠切石与雕刻加工大厅',
        story: 1,
        floorY: F1_M,
        heightM: hallH,
        center: Object.freeze({ x: roomCx, y: F1_M, z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: r4(hallH * 0.5), z: roomHz }),
        features: Object.freeze(['三跨石拱开放式工棚', '宽大石雕加工工作台', '石匠铁器工具架', '半成品雕花石柱饰件']),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: refX,
  toY: refY,
  toZ: refZ,
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, F1_M, 0], yaw: 0, sizeM: [13.8125, 9.1875, 10.5625], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.8, F1_M, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_main_nave', floorId: 0, kind: 'hall', x: -2.4, z: -0.6, hx: 2.6, hz: 2.9, floorY: F1_M, ceiling: 4.8 },
        { roomId: 'f0_archive_alcove', floorId: 0, kind: 'storage', x: 2.6, z: -0.6, hx: 2.4, hz: 2.9, floorY: F1_M, ceiling: 4.8 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_main_nave', to: 'f0_archive_alcove', points: [[-1.1, F1_M, -0.6], [1.4, F1_M, -0.6]] },
      ],
      targets: [
        { id: 'target_f0_main_nave', kind: 'room', at: [-2.4, F1_M, -0.6] },
        { id: 'target_f0_archive_alcove', kind: 'room', at: [2.6, F1_M, -0.6] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_main_nave' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_main_nave', floorId: 0, kind: 'hall', x: -2.8, z: -0.6, hx: 2.2, hz: 2.9, floorY: F1_M, ceiling: 4.8 },
        { roomId: 'f0_archive_alcove', floorId: 0, kind: 'storage', x: 2.2, z: -0.6, hx: 2.8, hz: 2.9, floorY: F1_M, ceiling: 4.8 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_main_nave', to: 'f0_archive_alcove', points: [[-1.7, F1_M, -0.6], [0.8, F1_M, -0.6]] },
      ],
      targets: [
        { id: 'target_f0_main_nave', kind: 'room', at: [-2.8, F1_M, -0.6] },
        { id: 'target_f0_archive_alcove', kind: 'room', at: [2.2, F1_M, -0.6] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_main_nave' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

// ============================================================================
// Orthogonal Copperanvil Quarry & Dressed Ashlar Painters
// ============================================================================

const PAL = Object.freeze({
  plinthGranite: 0x7b7c77,
  mossPlinth: 0x525e4d,
  roughAshlar: 0x9f9b90,
  dressedStone: 0xc2bcac,
  paleLimestone: 0xdcd6c8,
  jointStone: 0x747168,
  wetStone: 0x474a4d,
  heavyTimber: 0x5b412c,
  oakTimber: 0x815d3d,
  forgedIron: 0x2d3237,
  brassAccent: 0xb48c3e,
  copperPipe: 0xa4623d,
  slateRoof: 0x464e56,
  slateRoofAlt: 0x58626c,
  hallFlagstone: 0x8d897f,
  hallFlagstoneB: 0x76736a,
  bannerBlue: 0x344c63,  // RGB <= 0xf0
  bannerOchre: 0xb08438, // RGB <= 0xf0
  bannerRust: 0x7b3b2e,  // RGB <= 0xf0
  lampWarm: 0xffca64,
  glassTint: 0xcad9e0,
});

function makeOrthoAshlar(baseHex, plane, { courseH = 6, blockW = 14 } = {}) {
  const basePaint = paint('ashlar', baseHex, { variance: 0.085 });
  const darkPaint = paint('ashlar', shadeColorHex(baseHex, 0.89), { variance: 0.075 });
  const lightPaint = paint('ashlar', shadeColorHex(baseHex, 1.07), { variance: 0.075 });
  const joint = shadeColorHex(baseHex, 0.76);
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const d = plane === 'zy' ? x : z;
    const row = Math.floor(y / courseH);
    const ly = y - row * courseH;
    const ou = u + (row & 1) * (blockW >> 1);
    const col = Math.floor(ou / blockW);
    const lu = ou - col * blockW;
    if (ly === 0 || lu === 0) return joint;
    const h = (((col * 5 + row * 7) % 3) + 3) % 3;
    const fn = h === 0 ? darkPaint : h === 1 ? basePaint : lightPaint;
    return fn(u, y, d & ~3);
  };
}

function makeSlateRoof(baseHex, altHex) {
  const basePaint = paint('tile', baseHex, { variance: 0.09 });
  const altPaint = paint('tile', altHex, { variance: 0.09 });
  return (x, y, z) => {
    // Pure vertical course parity (Skill 24 v2.18) - zero diagonal checkerboards!
    const course = Math.floor(y / 3);
    return (course & 1) === 0 ? basePaint(x & ~1, y, z & ~1) : altPaint(x & ~1, y, z & ~1);
  };
}

function makeTimber(baseHex, plane = 'xy') {
  const dark = shadeColorHex(baseHex, 0.88);
  const light = shadeColorHex(baseHex, 1.09);
  return (x, y, z) => {
    const k = plane === 'xz' ? (x >> 2) : (plane === 'zy' ? (z >> 2) + (y >> 3) : (x >> 2) + (y >> 3));
    const idx = ((k % 3) + 3) % 3;
    return idx === 0 ? dark : idx === 1 ? baseHex : light;
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => wf(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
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

function stampBrace(g, x0, y0, z0, x1, y1, z1, col, mat) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, col, mat);
  }
}

function stampWorkshopLantern(g, cx, topY, cz) {
  g.box(cx, topY - 4, cz, cx, topY, cz, PAL.forgedIron, MAT_IRON);
  g.box(cx - 2, topY - 6, cz - 2, cx + 2, topY - 5, cz + 2, PAL.brassAccent, MAT_BRASS);
  g.box(cx - 1, topY - 10, cz - 1, cx + 1, topY - 7, cz + 1, PAL.lampWarm, MAT_LAMP);
  g.box(cx - 2, topY - 12, cz - 2, cx + 2, topY - 11, cz + 2, PAL.forgedIron, MAT_IRON);
}

// Recessed iron-framed high workshop window (`0` occluded glass across all 4 faces via `+0.5` offset!)
function cutIronHighWindow(g, rawPanes, { face, plane, centerU, y0, halfU = 9, height = 22 }) {
  const wf = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const transomY = y0 + Math.floor(height * 0.5);

  // 1. Limestone sill, lintel & jambs FIRST
  wf(u0 - 2, y0 - 2, 0, u1 + 2, y0 - 1, 3, PAL.paleLimestone, MAT_ASHLAR);
  wf(u0 - 2, y0 + height + 1, 0, u1 + 2, y0 + height + 3, 3, PAL.paleLimestone, MAT_ASHLAR);
  wf(u0 - 2, y0, 0, u0 - 1, y0 + height, 2, PAL.paleLimestone, MAT_ASHLAR);
  wf(u1 + 1, y0, 0, u1 + 2, y0 + height, 2, PAL.paleLimestone, MAT_ASHLAR);

  // 2. Carve deep unobstructed opening AFTER outer trim (`d = -7..+2`)
  if (side) {
    const xA = Math.min(plane - sign * 7, plane + sign * 2);
    const xB = Math.max(plane - sign * 7, plane + sign * 2);
    g.clearBox(xA, y0, u0, xB, y0 + height, u1);
  } else {
    const zA = Math.min(plane - sign * 7, plane + sign * 2);
    const zB = Math.max(plane - sign * 7, plane + sign * 2);
    g.clearBox(u0, y0, zA, u1, y0 + height, zB);
  }

  // 3. Exterior wrought-iron mullions strictly at d = -1..0
  wf(centerU, y0, -1, centerU, y0 + height, 0, PAL.forgedIron, MAT_METAL);
  wf(u0, transomY, -1, u1, transomY, 0, PAL.forgedIron, MAT_METAL);

  // 4. Recessed live glassPane at `plane + 0.5 - sign * 3.0`
  const glassPlane = plane + 0.5 - sign * 3.0;
  const rotY = side ? (sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (sign > 0 ? 0 : Math.PI);
  const wM = r4((u1 - u0) * VS);
  const hM = r4((height - 1) * VS);
  if (side) {
    rawPanes.push({ gx: glassPlane, gy: y0 + height * 0.5 + 0.5, gz: centerU + 0.5, size: [wM, hM], rotY, tint: PAL.glassTint });
  } else {
    rawPanes.push({ gx: centerU + 0.5, gy: y0 + height * 0.5 + 0.5, gz: glassPlane, size: [wM, hM], rotY, tint: PAL.glassTint });
  }
}

// Separable kinetic submesh #1: Gantry crane chain, brass pulley block, iron sling & suspended limestone block
function buildGantryHoistSubGrid() {
  const hg = new VoxelCraftGrid(15, 62, 11, { voxelSizeMeters: VS });
  // Iron chain from crane trolley down to pulley block
  hg.box(6, 16, 4, 8, 61, 6, PAL.forgedIron, MAT_IRON);
  // Brass pulley block
  hg.box(4, 14, 2, 10, 18, 8, PAL.brassAccent, MAT_BRASS);
  // Suspended dressed limestone block held by iron sling
  hg.box(1, 0, 1, 13, 12, 9, PAL.paleLimestone, MAT_ASHLAR);
  hg.box(0, 5, 0, 14, 7, 10, PAL.forgedIron, MAT_METAL);
  return hg;
}

// Separable kinetic submesh #2: Operable iron-banded oak yard carriage gate leaf
function buildGateLeafSubGrid() {
  const gg = new VoxelCraftGrid(12, 34, 3, { voxelSizeMeters: VS });
  const oak = makeTimber(PAL.oakTimber, 'xy');
  gg.box(0, 0, 1, 11, 33, 1, oak, MAT_TIMBER);
  gg.box(0, 0, 0, 2, 33, 2, PAL.forgedIron, MAT_IRON);
  gg.box(9, 0, 0, 11, 33, 2, PAL.forgedIron, MAT_IRON);
  for (const by of [6, 18, 29]) {
    gg.box(0, by, 0, 11, by + 1, 2, PAL.forgedIron, MAT_METAL);
  }
  gg.box(2, 14, 0, 4, 16, 2, PAL.brassAccent, MAT_BRASS);
  return gg;
}

// Separable kinetic submesh #3: Swinging wrought-iron mason guild signboard
function buildMasonSignSubGrid() {
  const sg = new VoxelCraftGrid(11, 13, 3, { voxelSizeMeters: VS });
  sg.box(2, 10, 1, 2, 12, 1, PAL.forgedIron, MAT_IRON);
  sg.box(8, 10, 1, 8, 12, 1, PAL.forgedIron, MAT_IRON);
  sg.box(0, 0, 1, 10, 9, 1, PAL.forgedIron, MAT_IRON);
  sg.box(1, 1, 0, 9, 8, 2, PAL.paleLimestone, MAT_ASHLAR);
  // Brass mason square emblem
  sg.box(3, 2, 0, 4, 7, 2, PAL.brassAccent, MAT_BRASS);
  sg.box(3, 2, 0, 8, 3, 2, PAL.brassAccent, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, voxelOffset, rootOcc, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const dx = (voxelOffset[0] + subOcc.cx - rootOcc.cx) * VS;
  const dy = (voxelOffset[1] + subOcc.minY - rootOcc.minY) * VS;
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
        min: { x: +(buf.bounds.min.x + dx).toFixed(5), y: +(buf.bounds.min.y + dy).toFixed(5), z: +(buf.bounds.min.z + dz).toFixed(5) },
        max: { x: +(buf.bounds.max.x + dx).toFixed(5), y: +(buf.bounds.max.y + dy).toFixed(5), z: +(buf.bounds.max.z + dz).toFixed(5) },
      };
    }
  }
  const childBounds = subHandle.bounds
    ? {
        min: { x: +(subHandle.bounds.min.x + dx).toFixed(5), y: +(subHandle.bounds.min.y + dy).toFixed(5), z: +(subHandle.bounds.min.z + dz).toFixed(5) },
        max: { x: +(subHandle.bounds.max.x + dx).toFixed(5), y: +(subHandle.bounds.max.y + dy).toFixed(5), z: +(subHandle.bounds.max.z + dz).toFixed(5) },
      }
    : null;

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
// Core Sculptor (`_buildRoomKitBase(idArg, ctx)` 2-arg signature -> LOD1 works!)
// ============================================================================

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const rawPanes = [];
  const rawCloths = [];

  const P = {
    plinthXY: makeOrthoAshlar(PAL.plinthGranite, 'xy', { courseH: 6, blockW: 16 }),
    roughXY: makeOrthoAshlar(PAL.roughAshlar, 'xy', { courseH: 6, blockW: 14 }),
    roughZY: makeOrthoAshlar(PAL.roughAshlar, 'zy', { courseH: 6, blockW: 14 }),
    dressedXY: makeOrthoAshlar(PAL.dressedStone, 'xy', { courseH: 6, blockW: 14 }),
    dressedZY: makeOrthoAshlar(PAL.dressedStone, 'zy', { courseH: 6, blockW: 14 }),
    slateRoof: makeSlateRoof(PAL.slateRoof, PAL.slateRoofAlt),
  };

  // 1. Deep Grounded Granite Plinth & Quarry Yards (y = 0..GRADE, minY = 0)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, P.plinthXY, MAT_STONE);
  g.box(A - 4, 0, D_WALL + 4, B + 4, GRADE, D_WALL + 36, P.plinthXY, MAT_STONE);
  g.box(MID - 56, 0, D_WALL + 36, MID + 56, GRADE - 5, D_WALL + 41, P.plinthXY, MAT_STONE);
  g.box(A - 22, 0, C + 2, A - 4, GRADE, D_WALL - 2, P.plinthXY, MAT_STONE);
  g.box(B + 4, 0, C + 2, B + 22, GRADE, D_WALL - 2, P.plinthXY, MAT_STONE);
  g.box(MID - 22, 0, C - 18, MID + 22, GRADE, C - 4, P.plinthXY, MAT_STONE);
  g.box(MID - 18, 0, C - 23, MID + 18, GRADE - 5, C - 18, P.plinthXY, MAT_STONE);
  // Moss accents on base corners
  for (const [mx, mz] of [[A - 4, D_WALL + 32], [B, D_WALL + 32], [A - 22, C + 2], [B + 18, C + 2]]) {
    g.box(mx, 0, mz, mx + 4, 4, mz + 4, PAL.mossPlinth, MAT_STONE);
  }

  // 2. Main Double-Height Masonry Workshop Shell (6-cell thick heavy quarry stone walls)
  const WT = 6;
  g.box(A, GRADE, C, B, GRADE + 42, C + WT - 1, P.roughXY, MAT_ASHLAR);
  g.box(A, GRADE, D_WALL - WT + 1, B, GRADE + 42, D_WALL, P.roughXY, MAT_ASHLAR);
  g.box(A, GRADE, C, A + WT - 1, GRADE + 42, D_WALL, P.roughZY, MAT_ASHLAR);
  g.box(B - WT + 1, GRADE, C, B, GRADE + 42, D_WALL, P.roughZY, MAT_ASHLAR);

  g.box(A, GRADE + 43, C, B, PLATE, C + WT - 1, P.dressedXY, MAT_ASHLAR);
  g.box(A, GRADE + 43, D_WALL - WT + 1, B, PLATE, D_WALL, P.dressedXY, MAT_ASHLAR);
  g.box(A, GRADE + 43, C, A + WT - 1, PLATE, D_WALL, P.dressedZY, MAT_ASHLAR);
  g.box(B - WT + 1, GRADE + 43, C, B, PLATE, D_WALL, P.dressedZY, MAT_ASHLAR);

  g.clearBox(A + WT, GRADE + 1, C + WT, B - WT, PLATE - 2, D_WALL - WT);
  for (let x = A + WT; x <= B - WT; x += 8) {
    for (let z = C + WT; z <= D_WALL - WT; z += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      g.box(x, GRADE, z, Math.min(B - WT, x + 7), GRADE, Math.min(D_WALL - WT, z + 7), alt ? PAL.hallFlagstone : PAL.hallFlagstoneB, MAT_STONE);
    }
  }

  // 3. Four-Sided Wall Frames, Heavy String Courses & Stepped Stone Buttresses
  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  const frontPiers = [A + 6, A + 60, B - 60, B - 6];
  const rearPiers = [A + 6, A + 46, A + 88, B - 88, B - 46, B - 6];
  const sidePiers = [C + 6, MIDZ - 20, MIDZ + 20, D_WALL - 6];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 3, 4, PAL.paleLimestone, MAT_ASHLAR);
    stamp(A, GRADE + 42, 0, B, GRADE + 45, 3, PAL.paleLimestone, MAT_ASHLAR);
    stamp(A, PLATE - 4, 0, B, PLATE, 4, PAL.paleLimestone, MAT_ASHLAR);
  }
  for (const u of frontPiers) {
    steppedPier(frontStamp, { center: u, base: 0, spring: GRADE + 44, half: 5, stone: PAL.roughAshlar, trim: PAL.paleLimestone });
    steppedPier(frontStamp, { center: u, base: GRADE + 45, spring: PLATE - 4, half: 3, stone: PAL.dressedStone, trim: PAL.paleLimestone });
  }
  for (const u of rearPiers) {
    steppedPier(rearStamp, { center: u, base: 0, spring: GRADE + 44, half: 4, stone: PAL.roughAshlar, trim: PAL.paleLimestone });
    steppedPier(rearStamp, { center: u, base: GRADE + 45, spring: PLATE - 4, half: 3, stone: PAL.dressedStone, trim: PAL.paleLimestone });
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 3, 4, PAL.paleLimestone, MAT_ASHLAR);
    stamp(C, GRADE + 42, 0, D_WALL, GRADE + 45, 3, PAL.paleLimestone, MAT_ASHLAR);
    stamp(C, PLATE - 4, 0, D_WALL, PLATE, 4, PAL.paleLimestone, MAT_ASHLAR);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 44, half: 4, stone: PAL.roughAshlar, trim: PAL.paleLimestone });
      steppedPier(stamp, { center: u, base: GRADE + 45, spring: PLATE - 4, half: 3, stone: PAL.dressedStone, trim: PAL.paleLimestone });
    }
  }

  // 4. Front Grand Triple-Bay Stone-Arched Open Stonecutting Shed
  for (const ac of [A + 33, MID, B - 33]) {
    const r = 18;
    g.clearBox(ac - r, GRADE + 1, D_WALL - 8, ac + r, GRADE + 28, D_WALL + 6);
    for (let x = ac - r; x <= ac + r; x += 1) {
      const dx = (x - ac) / r;
      const archTop = GRADE + 26 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * r);
      g.clearBox(x, GRADE + 26, D_WALL - 8, x, archTop, D_WALL + 6);
    }
    archRing(frontStamp, {
      center: ac,
      spring: GRADE + 26,
      radius: r,
      thickness: 4,
      depth: 5,
      stone: PAL.paleLimestone,
      joint: PAL.jointStone,
      key: PAL.brassAccent,
    });
  }
  // Iron bracket for swinging `mason_guild_sign`
  g.box(A + 16, GRADE + 45, D_WALL, A + 26, GRADE + 46, D_WALL + 7, PAL.forgedIron, MAT_IRON);

  // Sculpted Stonemason Hammer & Square Stone Relief Emblem above center arch
  const embY = GRADE + 52;
  g.box(MID - 14, embY, D_WALL + 1, MID + 14, embY + 22, D_WALL + 3, PAL.paleLimestone, MAT_ASHLAR);
  g.box(MID - 11, embY + 3, D_WALL + 3, MID + 11, embY + 19, D_WALL + 4, PAL.roughAshlar, MAT_ASHLAR);
  g.box(MID - 8, embY + 5, D_WALL + 4, MID - 5, embY + 17, D_WALL + 6, PAL.brassAccent, MAT_BRASS);
  g.box(MID - 8, embY + 5, D_WALL + 4, MID + 6, embY + 8, D_WALL + 6, PAL.brassAccent, MAT_BRASS);
  stampBrace(g, MID - 4, embY + 7, D_WALL + 5, MID + 6, embY + 16, D_WALL + 5, PAL.forgedIron, MAT_METAL);
  g.box(MID + 2, embY + 13, D_WALL + 4, MID + 9, embY + 17, D_WALL + 6, PAL.forgedIron, MAT_METAL);

  // Rear quarry cart arched doorway
  g.clearBox(MID - 12, GRADE + 1, C - 6, MID + 12, GRADE + 26, C + 8);
  for (let x = MID - 12; x <= MID + 12; x += 1) {
    const dx = (x - MID) / 12;
    const archTop = GRADE + 25 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 11);
    g.clearBox(x, GRADE + 25, C - 6, x, archTop, C + 8);
  }
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 25,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: PAL.paleLimestone,
    joint: PAL.jointStone,
    key: PAL.brassAccent,
  });

  // 5. Exterior Heavy Timber-and-Iron Gantry Crane + Dry Closed-Shell Stone-Wash Trough
  for (const cx of [CRANE_LEFT, CRANE_RIGHT]) {
    g.box(cx - 5, 0, CRANE_Z - 9, cx + 5, GRADE + 8, CRANE_Z + 9, P.dressedXY, MAT_ASHLAR);
    g.box(cx - 6, GRADE + 7, CRANE_Z - 10, cx + 6, GRADE + 9, CRANE_Z + 10, PAL.paleLimestone, MAT_ASHLAR);
    stampBrace(g, cx, GRADE + 9, CRANE_Z - 7, cx, CRANE_TOP, CRANE_Z - 1, PAL.heavyTimber, MAT_TIMBER);
    stampBrace(g, cx, GRADE + 9, CRANE_Z + 7, cx, CRANE_TOP, CRANE_Z + 1, PAL.heavyTimber, MAT_TIMBER);
    g.box(cx - 2, GRADE + 34, CRANE_Z - 6, cx + 2, GRADE + 37, CRANE_Z + 6, PAL.oakTimber, MAT_TIMBER);
    g.box(cx - 3, CRANE_TOP - 4, CRANE_Z - 4, cx + 3, CRANE_TOP + 2, CRANE_Z + 4, PAL.forgedIron, MAT_IRON);
  }
  g.box(CRANE_LEFT - 8, CRANE_TOP - 2, CRANE_Z - 3, CRANE_RIGHT + 8, CRANE_TOP + 3, CRANE_Z + 3, PAL.heavyTimber, MAT_TIMBER);
  g.box(CRANE_LEFT - 6, CRANE_TOP + 3, CRANE_Z - 2, CRANE_RIGHT + 6, CRANE_TOP + 5, CRANE_Z + 2, PAL.forgedIron, MAT_METAL);
  stampBrace(g, CRANE_LEFT + 2, CRANE_TOP - 16, CRANE_Z, CRANE_LEFT + 18, CRANE_TOP - 2, CRANE_Z, PAL.oakTimber, MAT_TIMBER);
  stampBrace(g, CRANE_RIGHT - 2, CRANE_TOP - 16, CRANE_Z, CRANE_RIGHT - 18, CRANE_TOP - 2, CRANE_Z, PAL.oakTimber, MAT_TIMBER);
  // Rolling iron winch trolley (suspended block + chain is separable kinetic `gantry_hoist_block`!)
  g.box(HOOK_X - 5, CRANE_TOP - 4, CRANE_Z - 4, HOOK_X + 5, CRANE_TOP + 6, CRANE_Z + 4, PAL.forgedIron, MAT_IRON);
  // Timber cutting trestle beneath suspended block
  g.box(HOOK_X - 11, GRADE + 1, CRANE_Z - 6, HOOK_X - 8, GRADE + 9, CRANE_Z + 6, PAL.heavyTimber, MAT_TIMBER);
  g.box(HOOK_X + 8, GRADE + 1, CRANE_Z - 6, HOOK_X + 11, GRADE + 9, CRANE_Z + 6, PAL.heavyTimber, MAT_TIMBER);

  // SW DRY CLOSED-SHELL GRANITE STONE-WASH & CHISEL COOLING TROUGH (`mason_wash_trough_basin`, ZERO static water!)
  g.box(TROUGH_X0 - 3, GRADE + 1, TROUGH_Z0 - 3, TROUGH_X1 + 3, TROUGH_RIM_Y, TROUGH_Z1 + 3, P.dressedXY, MAT_ASHLAR);
  g.box(TROUGH_X0 - 4, GRADE + 5, TROUGH_Z0 - 4, TROUGH_X1 + 4, GRADE + 6, TROUGH_Z1 + 4, PAL.forgedIron, MAT_METAL);
  g.box(TROUGH_X0 - 4, TROUGH_RIM_Y - 2, TROUGH_Z0 - 4, TROUGH_X1 + 4, TROUGH_RIM_Y - 1, TROUGH_Z1 + 4, PAL.forgedIron, MAT_METAL);
  g.clearBox(TROUGH_X0, GRADE + 3, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y + 4, TROUGH_Z1);
  g.box(TROUGH_X0, GRADE + 1, TROUGH_Z0, TROUGH_X1, GRADE + 2, TROUGH_Z1, PAL.wetStone, MAT_STONE);
  // Stone pillar + copper inlet spout above West rim
  g.box(TROUGH_X0 - 7, GRADE + 1, TROUGH_Z0 + 4, TROUGH_X0 - 3, TROUGH_RIM_Y + 9, TROUGH_Z1 - 4, P.roughXY, MAT_ASHLAR);
  g.box(TROUGH_X0 - 8, TROUGH_RIM_Y + 9, TROUGH_Z0 + 3, TROUGH_X0 - 2, TROUGH_RIM_Y + 11, TROUGH_Z1 - 3, PAL.paleLimestone, MAT_ASHLAR);
  g.box(TROUGH_X0 - 3, TROUGH_RIM_Y + 6, 154, TROUGH_X0 + 3, TROUGH_RIM_Y + 7, 156, PAL.copperPipe, MAT_BRASS);

  // 6. Side Yards: Stacked Rough Ashlar Blocks & Carved Column Capital Samples
  for (const bz of [C + 20, MIDZ, D_WALL - 22]) {
    g.box(A - 18, GRADE + 1, bz - 10, A - 6, GRADE + 10, bz + 10, P.roughZY, MAT_ASHLAR);
    g.box(A - 16, GRADE + 11, bz - 7, A - 8, GRADE + 18, bz + 7, P.dressedZY, MAT_ASHLAR);
    g.box(A - 14, GRADE + 19, bz - 4, A - 10, GRADE + 24, bz + 4, PAL.paleLimestone, MAT_ASHLAR);
  }
  for (const bz of [C + 22, MIDZ, D_WALL - 22]) {
    g.box(B + 6, GRADE + 1, bz - 8, B + 18, GRADE + 4, bz + 8, P.plinthXY, MAT_STONE);
    g.box(B + 8, GRADE + 5, bz - 5, B + 16, GRADE + 18, bz + 5, P.dressedZY, MAT_ASHLAR);
    g.box(B + 7, GRADE + 19, bz - 6, B + 17, GRADE + 21, bz + 6, PAL.paleLimestone, MAT_ASHLAR);
    g.box(B + 6, GRADE + 22, bz - 7, B + 18, GRADE + 25, bz + 7, PAL.paleLimestone, MAT_ASHLAR);
  }

  // 7. Deep Iron-Framed High Workshop Windows (18 real transparent glassPanes across all 4 faces)
  for (const ux of [A + 33, B - 33]) {
    cutIronHighWindow(g, rawPanes, { face: 'front', plane: D_WALL, centerU: ux, y0: GRADE + 52, halfU: 10, height: 20 });
  }
  for (const ux of [A + 26, B - 26]) {
    cutIronHighWindow(g, rawPanes, { face: 'rear', plane: C, centerU: ux, y0: GRADE + 14, halfU: 9, height: 22 });
  }
  for (const ux of [A + 26, A + 67, B - 67, B - 26]) {
    cutIronHighWindow(g, rawPanes, { face: 'rear', plane: C, centerU: ux, y0: GRADE + 52, halfU: 9, height: 20 });
  }
  for (const uz of [C + 26, D_WALL - 26]) {
    cutIronHighWindow(g, rawPanes, { face: 'left', plane: A, centerU: uz, y0: GRADE + 14, halfU: 9, height: 22 });
    cutIronHighWindow(g, rawPanes, { face: 'right', plane: B, centerU: uz, y0: GRADE + 14, halfU: 9, height: 22 });
  }
  for (const uz of [C + 26, MIDZ, D_WALL - 26]) {
    cutIronHighWindow(g, rawPanes, { face: 'left', plane: A, centerU: uz, y0: GRADE + 52, halfU: 9, height: 20 });
    cutIronHighWindow(g, rawPanes, { face: 'right', plane: B, centerU: uz, y0: GRADE + 52, halfU: 9, height: 20 });
  }

  // 8. Authentic Walkable Interior (Stone-Carving Workbenches, Tool Racks, Semi-Finished Column)
  for (const wx of [A + 44, B - 44]) {
    g.box(wx - 16, GRADE + 1, MIDZ - 10, wx + 16, GRADE + 10, MIDZ + 10, PAL.heavyTimber, MAT_TIMBER);
    g.box(wx - 12, GRADE + 11, MIDZ - 6, wx + 12, GRADE + 17, MIDZ + 6, PAL.paleLimestone, MAT_ASHLAR);
  }
  g.box(MID - 8, GRADE + 1, MIDZ - 8, MID + 8, GRADE + 5, MIDZ + 8, P.roughXY, MAT_ASHLAR);
  g.box(MID - 5, GRADE + 6, MIDZ - 5, MID + 5, GRADE + 26, MIDZ + 5, PAL.paleLimestone, MAT_ASHLAR);
  g.box(MID - 7, GRADE + 27, MIDZ - 7, MID + 7, GRADE + 31, MIDZ + 7, PAL.paleLimestone, MAT_ASHLAR);

  // Mason tool racks inset >= 8 vox inside rear wall (clear of rear lower windows!)
  for (const tx of [A + 34, B - 34]) {
    g.box(tx - 10, GRADE + 1, C + 12, tx + 10, GRADE + 20, C + 15, PAL.oakTimber, MAT_TIMBER);
    g.box(tx - 8, GRADE + 12, C + 15, tx + 8, GRADE + 14, C + 16, PAL.forgedIron, MAT_METAL);
  }
  for (const bx of [A + 60, MID, B - 60]) {
    g.box(bx - 2, PLATE - 6, C + 6, bx + 2, PLATE - 2, D_WALL - 6, PAL.heavyTimber, MAT_TIMBER);
  }

  // 9. Explicit Semantic Hard-Gable Dark-Slate Roof (`MAT_TILE`, ZERO `lockRoof()` matte!) + Ridge Cupola
  const roofRise = 38;
  const halfZ = Math.floor((D_WALL - C) * 0.5); // 52
  const over = 5;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const y = PLATE + dy;
    const insetZ = Math.round((dy / roofRise) * halfZ);
    const z0 = C - over + insetZ;
    const z1 = D_WALL + over - insetZ;
    if (z0 > z1) break;
    // Left/Right sloped dark-slate roof shells (4 vox thick)
    const zBand = Math.min(z1, z0 + 4);
    const zBandHi = Math.max(z0, z1 - 4);
    g.box(A - over, y, z0, B + over, y + 1, zBand, P.slateRoof, MAT_TILE);
    g.box(A - over, y, zBandHi, B + over, y + 1, z1, P.slateRoof, MAT_TILE);
    // Dressed stone gable pediments on West & East ends
    const gz0 = Math.max(C, z0 + 2);
    const gz1 = Math.min(D_WALL, z1 - 2);
    if (gz0 <= gz1) {
      g.box(A, y, gz0, A + 4, y, gz1, P.dressedZY, MAT_ASHLAR);
      g.box(B - 4, y, gz0, B, y, gz1, P.dressedZY, MAT_ASHLAR);
    }
  }
  // Exposed eave rafter tails along South & North eaves
  for (let rx = A; rx <= B; rx += 10) {
    g.box(rx, PLATE - 2, C - over, rx + 1, PLATE - 1, C, PAL.heavyTimber, MAT_TIMBER);
    g.box(rx, PLATE - 2, D_WALL, rx + 1, PLATE - 1, D_WALL + over, PAL.heavyTimber, MAT_TIMBER);
  }
  // Ridge cap beam
  g.box(A - over, PLATE + roofRise, MIDZ - 2, B + over, PLATE + roofRise + 2, MIDZ + 2, PAL.heavyTimber, MAT_TIMBER);
  // Hard-gable limestone parapet copings on West & East gable peaks
  for (let dz = 0; dz <= 52; dz += 2) {
    const gy = PLATE + Math.round((1 - dz / 52) * roofRise);
    g.box(A - 1, gy, MIDZ - dz - 1, A + 3, gy + 4, MIDZ - dz + 1, PAL.paleLimestone, MAT_ASHLAR);
    g.box(A - 1, gy, MIDZ + dz - 1, A + 3, gy + 4, MIDZ + dz + 1, PAL.paleLimestone, MAT_ASHLAR);
    g.box(B - 3, gy, MIDZ - dz - 1, B + 1, gy + 4, MIDZ - dz + 1, PAL.paleLimestone, MAT_ASHLAR);
    g.box(B - 3, gy, MIDZ + dz - 1, B + 1, gy + 4, MIDZ + dz + 1, PAL.paleLimestone, MAT_ASHLAR);
  }
  // Raised Roof Ventilation Cupola along ridge (cleanly cleared interior + warm beacon core!)
  g.box(A + 30, PLATE + 34, MIDZ - 9, B - 30, PLATE + 48, MIDZ + 9, PAL.heavyTimber, MAT_TIMBER);
  g.clearBox(A + 32, PLATE + 36, MIDZ - 10, B - 32, PLATE + 46, MIDZ + 10);
  for (let lx = A + 38; lx <= B - 38; lx += 10) {
    g.box(lx, PLATE + 36, MIDZ - 8, lx + 2, PLATE + 46, MIDZ - 7, PAL.oakTimber, MAT_TIMBER);
    g.box(lx, PLATE + 36, MIDZ + 7, lx + 2, PLATE + 46, MIDZ + 8, PAL.oakTimber, MAT_TIMBER);
  }
  g.box(A + 34, PLATE + 36, MIDZ - 3, B - 34, PLATE + 42, MIDZ + 3, PAL.lampWarm, MAT_LAMP);
  g.box(A + 26, PLATE + 47, MIDZ - 11, B - 26, PLATE + 51, MIDZ + 11, P.slateRoof, MAT_TILE);
  g.box(A + 28, PLATE + 52, MIDZ - 2, B - 28, PLATE + 53, MIDZ + 2, PAL.brassAccent, MAT_BRASS);

  // 10. Warm Workshop Hanging Lanterns (`emissive_lamp`) + 6 Stonemason Guild Banners
  stampWorkshopLantern(g, A + 33, GRADE + 42, D_WALL + 4);
  stampWorkshopLantern(g, MID, GRADE + 42, D_WALL + 4);
  stampWorkshopLantern(g, B - 33, GRADE + 42, D_WALL + 4);
  stampWorkshopLantern(g, MID, GRADE + 38, C - 5);
  stampWorkshopLantern(g, CRANE_LEFT + 8, CRANE_TOP - 2, CRANE_Z);
  stampWorkshopLantern(g, CRANE_RIGHT - 8, CRANE_TOP - 2, CRANE_Z);

  // 6 Stonemason Guild Banners strictly on SOLID window-free stepped piers:
  // Front 4 piers (`A+6, A+60, B-60, B-6`) + West/East solid pier at `MIDZ - 20` (clearing windows by >= 14 vox!)
  const bannerSpecs = [
    { face: 'front', plane: D_WALL, u: A + 60, rodY: PLATE - 8, barD: 6, wVox: 10, hVox: 26, tint: PAL.bannerBlue, phase: 0.2 },
    { face: 'front', plane: D_WALL, u: B - 60, rodY: PLATE - 8, barD: 6, wVox: 10, hVox: 26, tint: PAL.bannerBlue, phase: 0.9 },
    { face: 'front', plane: D_WALL, u: A + 6, rodY: PLATE - 8, barD: 6, wVox: 8, hVox: 24, tint: PAL.bannerOchre, phase: 1.6 },
    { face: 'front', plane: D_WALL, u: B - 6, rodY: PLATE - 8, barD: 6, wVox: 8, hVox: 24, tint: PAL.bannerOchre, phase: 2.3 },
    { face: 'left', plane: A, u: MIDZ - 20, rodY: PLATE - 8, barD: 6, wVox: 8, hVox: 24, tint: PAL.bannerRust, phase: 3.1 },
    { face: 'right', plane: B, u: MIDZ - 20, rodY: PLATE - 8, barD: 6, wVox: 8, hVox: 24, tint: PAL.bannerRust, phase: 3.9 },
  ];

  for (const bs of bannerSpecs) {
    const wf = semanticWallFrame(g, bs.face, bs.plane, MAT_IRON);
    const side = bs.face === 'left' || bs.face === 'right';
    const sign = bs.face === 'left' || bs.face === 'rear' ? -1 : 1;
    const half = Math.ceil(bs.wVox * 0.5);
    const outerVox = bs.plane + sign * bs.barD;
    const collarOffsets = new Set([-0.4, 0, 0.4].map((t) => Math.round(t * bs.wVox)));
    // Short brackets strictly at y = rodY..rodY+1 (zero downward overhang)
    wf(bs.u - half + 1, bs.rodY, 1, bs.u - half + 1, bs.rodY + 1, bs.barD, PAL.forgedIron, MAT_IRON);
    wf(bs.u + half - 1, bs.rodY, 1, bs.u + half - 1, bs.rodY + 1, bs.barD, PAL.forgedIron, MAT_IRON);
    // Horizontal iron crossbar on outerVox
    wf(bs.u - half, bs.rodY, bs.barD, bs.u + half, bs.rodY + 1, bs.barD, PAL.forgedIron, MAT_IRON);
    // 1x1x1 contrasting brass pin collars at t = -0.4, 0, +0.4
    for (const off of collarOffsets) {
      if (side) {
        g.set(outerVox, bs.rodY, bs.u + off, PAL.brassAccent, MAT_BRASS);
      } else {
        g.set(bs.u + off, bs.rodY, outerVox, PAL.brassAccent, MAT_BRASS);
      }
    }
    const clothPlane = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
    const rotY = side ? (sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (sign > 0 ? 0 : Math.PI);
    rawCloths.push({
      kind: 'bunting',
      gx: side ? clothPlane : bs.u + 0.5,
      gy: bs.rodY - bs.hVox * 0.5,
      gz: side ? bs.u + 0.5 : clothPlane,
      size: [r4(bs.wVox * VS), r4(bs.hVox * VS)],
      rotY,
      tint: bs.tint,
      phase: bs.phase,
    });
  }

  // 11. Measure exact post-sculpt occupied bounds for 0.0000m glass, cloth & kinetic parity
  const occ = measureOccupied(g);
  const mapper = {
    occ,
    toX: (c) => r4((c - occ.cx) * VS),
    toY: (c) => r4((c - occ.minY) * VS),
    toZ: (c) => r4((c - occ.cz) * VS),
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
  };

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(p.gx), mapper.toY(p.gy), mapper.toZ(p.gz)]),
        size: Object.freeze([p.size[0], p.size[1]]),
        rotation: Object.freeze([0, Number(p.rotY.toFixed(6)), 0]),
        tint: p.tint,
      }),
    ),
  );

  const clothParts = Object.freeze(
    rawCloths.map((c) =>
      Object.freeze({
        kind: c.kind,
        position: Object.freeze([mapper.toX(c.gx), mapper.toY(c.gy), mapper.toZ(c.gz)]),
        size: Object.freeze([c.size[0], c.size[1]]),
        rotation: Object.freeze([0, Number(c.rotY.toFixed(6)), 0]),
        tint: c.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: c.phase,
      }),
    ),
  );

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([mapper.toX(HOOK_X + 0.5), mapper.toY(CRANE_TOP - 4), mapper.toZ(CRANE_Z + 0.5)]) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze([mapper.toX(MID + 14.5), mapper.toY(GRADE + 1), mapper.toZ(D_WALL + 3.5)]) }),
    Object.freeze({ ...kineticParts[2], pivot: Object.freeze([mapper.toX(A + 21.5), mapper.toY(GRADE + 45), mapper.toZ(D_WALL + 5.5)]) }),
  ]);

  const resolvedInteriorMeta = buildInteriorMeta(mapper);
  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);
  const foundationMeta = Object.freeze({
    plinthDepthM: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: 0, z: -hd }),
      Object.freeze({ x: hw, y: 0, z: -hd }),
      Object.freeze({ x: -hw, y: 0, z: hd }),
      Object.freeze({ x: hw, y: 0, z: hd }),
    ]),
  });
  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'copperanvil',
    wealthTier: 3,
    rooms: resolvedInteriorMeta.rooms,
  });

  // Single root inspectGrid capture (Skill 24 v2.9)
  const effectiveCtx = { ...ctx, lodLevel };
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const handle = finish(idArg || entryId, g, finishCtx, {
    interiorMode: 'procedural',
    spec,
    moduleMeta,
    frontageSpec,
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  // Attach all 3 separable canonical kinetic child submeshes
  attachKineticChild(handle, HOIST_NODE, buildGantryHoistSubGrid(), HOIST_VOX_OFFSET, occ, effectiveCtx);
  attachKineticChild(handle, GATE_NODE, buildGateLeafSubGrid(), GATE_VOX_OFFSET, occ, effectiveCtx);
  attachKineticChild(handle, SIGN_NODE, buildMasonSignSubGrid(), SIGN_VOX_OFFSET, occ, effectiveCtx);

  handle.entryId = entryId;
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = resolvedInteriorMeta;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = resolvedKineticParts;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.roomKit = roomKit;
  delete handle.waterLayout;
  delete handle.waterFeatures;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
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
  fluidSources,
  build,
  buildVisual,
});
