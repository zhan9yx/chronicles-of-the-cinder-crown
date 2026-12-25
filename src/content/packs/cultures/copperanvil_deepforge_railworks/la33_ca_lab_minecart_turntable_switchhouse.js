/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/la33_ca_lab_minecart_turntable_switchhouse.js
 * Unified Single Gold Version (Batch L2-Arch #41) — Copperanvil Deepforge Railworks Landmark:
 * `c4_ca_lab_minecart_turntable_switchhouse` (矿车转盘道岔调度室 / Deepforge Minecart Turntable Switchhouse).
 *
 * Craft & Engineering Guarantees (`0.0625m` Teardown/SoD Parity):
 * - Zero `matte_voxel` (ID 29): 100% canonical semantic materials (`stone`, `ashlar`, `plaster`,
 *   `tile`, `timber`, `endgrain`, `forged_metal`, `iron`, `brass`, `fabric`, `emissive_lamp`,
 *   `emissive_rune`).
 * - Orthogonal face-tangent painters (`plane: 'xy'|'zy'|'xz'`) across dark basalt ashlar courses,
 *   cantilevered dark-oak signal cabin, verdigris-copper & slate steep pitched gable roof, riveted
 *   copper belt bands, and east-wing red-copper kerosene signal lantern tower.
 * - Slope-ready dark-basalt rail plinth (`GRADE = 16`, `ORIGIN_Y = -1.0m`), single-shift
 *   `handle.bounds` guard, and proper 2-arg `_buildRoomKitBase(idArg, ctx)` LOD1 downsampling.
 * - Sunken octagonal cast-iron & brass minecart turntable pit with 4-way converging steel rails,
 *   East rail apron 100% dry-carved closed-shell drainage sump & locomotive refill trough
 *   (`fluidContainers`, 0 baked water voxels), corbelled South arch switchman portal (`2.0m x 2.875m`),
 *   NW duty coal-stove hearth with continuous hollow vertical smokestack flue, and walkable 2-story
 *   interior (1F logbook desk, tool locker, guard bench & staircase; 2F six-lever interlocking frame
 *   & cyan deepvein route rune console).
 * - Zero occluded glazing (`plane + 0.5 + sign * -3.0` on all 21 signal cabin & workshop windows),
 *   zero floating/shifted/dropped cloth (`clothParts` RGB <= `0xf0`, 2 solid-pier crimson banners +
 *   2 flagpole wind pennants with `kind: 'bunting'` and `1x1x1` brass pin rings, `0.00 vox` pin gap).
 * - Three separable canonical-material kinetic submeshes (`switchhouse_rail_turntable`,
 *   `switchhouse_throw_lever`, `switchhouse_semaphore_arm`) registered with exact voxel offsets.
 * - Reconciled 14-socket union (`la33 + p5b`), multi-storage-port sum `storageProfile.slots === 24`
 *   (`12 + 12`), `roomKit`, and frozen 10-field `frontageSpec` exposed on all 5 canonical sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_ca_lab_minecart_turntable_switchhouse';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m basalt rail plinth skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);
const GROUND_Y = GRADE;

const W = 192;
const H = 196;
const D = 184;

const DECK_Y = 22;
const F2_FLOOR_Y = 72;
const WALL_EAVES_Y = 114;

// Occupied envelope X = 12..180 (169 vox = 10.5625m, cx = 96.5), Z = 12..176 (165 vox = 10.3125m, cz = 94.5)
const REF_CX = 96.5;
const REF_CZ = 94.5;
const r3 = (n) => +n.toFixed(3);
const r4 = (n) => +n.toFixed(4);
const toWorldX = (vx) => r4((vx - REF_CX) * VS);
const toWorldY = (vy) => r4((vy - GRADE) * VS);
const toWorldZ = (vz) => r4((vz - REF_CZ) * VS);

// Rear Two-Story Switchhouse Lodge (X: 24..164, Z: 20..102)
const SH_X0 = 24;
const SH_X1 = 164;
const SH_Z0 = 20;
const SH_Z1 = 102;
const SH_CX = 94;

// Front Octagonal Cast-Iron Minecart Turntable Pit (center X: 96, Z: 140, radius 32)
const TT_CX = 96;
const TT_CZ = 140;
const TT_R = 32;
const TT_PIT_FLOOR_Y = 15;

// East Rail Apron Dry-Carved Drainage Sump & Steam Locomotive Refill Trough (ZERO baked water voxels)
const BASIN_X0 = 142;
const BASIN_X1 = 172;
const BASIN_Z0 = 114;
const BASIN_Z1 = 152;
const BASIN_FLOOR_Y = 15;
const BASIN_RIM_Y = 23;

// Northwest Duty Coal-Stove Hearth & Continuous Hollow Vertical Smokestack Flue
const CHIM_X0 = 32;
const CHIM_X1 = 48;
const CHIM_Z0 = 14;
const CHIM_Z1 = 28;
const CHIM_TOP_Y = 174;
const FLUE_X0 = 37;
const FLUE_X1 = 43;
const FLUE_Z0 = 18;
const FLUE_Z1 = 24;

// East-Wing Red-Copper Kerosene Signal Lantern Tower (X: 132..160, Z: 70..98, top Y = 188)
const SIG_CX = 146;
const SIG_CZ = 84;
const SIG_BASE_Y = 114;
const SIG_R = 14;

// Separable canonical-material kinetic submeshes (matching p5b!)
const TURNTABLE_NODE = 'switchhouse_rail_turntable';
const LEVER_NODE = 'switchhouse_throw_lever';
const SEMAPHORE_NODE = 'switchhouse_semaphore_arm';
const LEVER_X = 48;
const LEVER_Y = DECK_Y + 4;
const LEVER_Z = 118;
const SEM_X = SIG_CX + SIG_R; // 160
const SEM_Y = 164;
const SEM_Z = SIG_CZ; // 84

// Canonical semantic material keys (0 matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TILE = 'tile';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const PAL = Object.freeze({
  basaltDeep: 0x1e242d,
  basaltMid: 0x2f3744,
  basaltLight: 0x475263,
  ashlarWarm: 0x5d6470,
  slateRoof: 0x293240,
  slateDark: 0x1d2430,
  verdigrisRoof: 0x115e59,
  verdigrisTrim: 0x0f766e,
  darkIron: 0x23272e,
  castIron: 0x3b424d,
  steelBright: 0x94a3b8,
  copperBand: 0xb45309,
  copperDark: 0x853a08,
  brassRiveted: 0xd99b26,
  brassBright: 0xe8be28,
  darkOak: 0x452c1b,
  carvedOak: 0x6b462b,
  plasterPaper: 0xdcd4c0,
  slagEmber: 0xf97316,
  amberLens: 0xf59e0b,
  runeCyan: 0x4ce8ff,
  bannerCrimson: 0xa62020, // RGB <= 0xf0
  bannerAmber: 0xd98a18, // RGB <= 0xf0
});

const WATER_BASIN_SPEC = Object.freeze({
  id: 'switchhouse_turntable_sump_and_refill_trough',
  kind: 'turntable_pit_drainage_sump_and_locomotive_trough',
  dryCarved: true,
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
    x: toWorldX(BASIN_X0 + 2),
    y: toWorldY(BASIN_FLOOR_Y + 2),
    z: toWorldZ(134),
    source: 'turntable_pit_cast_iron_drain_culvert',
  }),
  outlet: Object.freeze({
    x: toWorldX(BASIN_X1 - 2),
    y: toWorldY(BASIN_FLOOR_Y + 1),
    z: toWorldZ(148),
    target: 'deepvein_mine_gallery_runoff_gutter',
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c4_ca_lab_minecart_turntable_switchhouse_basin',
    kind: 'turntable_drainage_sump_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 640,
    spillRimY: toWorldY(BASIN_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'c4_ca_lab_minecart_turntable_switchhouse_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toWorldX((BASIN_X0 + BASIN_X1) * 0.5),
          y: toWorldY(BASIN_RIM_Y),
          z: toWorldZ((BASIN_Z0 + BASIN_Z1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.65,
      }),
      Object.freeze({
        id: 'switchhouse_sump_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toWorldX(BASIN_X0 + 2), y: toWorldY(BASIN_FLOOR_Y + 2), z: toWorldZ(134) }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.1,
      }),
      Object.freeze({
        id: 'switchhouse_sump_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: toWorldX(BASIN_X1 - 2), y: toWorldY(BASIN_FLOOR_Y + 1), z: toWorldZ(148) }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.1,
      }),
    ]),
  }),
]);

const COAL_STOVE_HEARTH_SPEC = Object.freeze({
  id: 'switchhouse_duty_coal_stove_hearth',
  kind: 'cast_iron_duty_coal_stove_with_rooftop_smokestack',
  room: 'switchhouse_ground_toolroom',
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
    exhaustWorld: Object.freeze([toWorldX(40), toWorldY(CHIM_TOP_Y + 1), toWorldZ(21)]),
  }),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: TURNTABLE_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(TT_CX + 0.5), toWorldY(DECK_Y - 1), toWorldZ(TT_CZ + 0.5)]),
    amplitude: 0.785,
    speed: 0.30,
  }),
  Object.freeze({
    node: LEVER_NODE,
    mode: 'actuator',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(LEVER_X + 0.5), toWorldY(LEVER_Y), toWorldZ(LEVER_Z + 0.5)]),
    amplitude: 0.45,
    speed: 0.70,
  }),
  Object.freeze({
    node: SEMAPHORE_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(SEM_X), toWorldY(SEM_Y), toWorldZ(SEM_Z + 0.5)]),
    amplitude: 0.34,
    speed: 0.85,
  }),
]);

function makeSocket(sockId, approach, contact, exit, opts = {}) {
  const rec = {
    id: sockId,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
      ...(opts.yaw !== undefined ? { yaw: opts.yaw } : {}),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
      ...(opts.yaw !== undefined ? { yaw: opts.yaw } : {}),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
      ...(opts.exitYaw !== undefined ? { yaw: opts.exitYaw } : {}),
    }),
  };
  if (opts.kind) rec.kind = opts.kind;
  if (opts.role) rec.role = opts.role;
  if (opts.label) rec.label = opts.label;
  if (opts.part) rec.part = opts.part;
  return Object.freeze(rec);
}

const PORTAL_X = toWorldX(SH_CX);
const PORTAL_Z = toWorldZ(SH_Z1 + 6);

// Reconciled 14-socket union (`la33` 5 + `p5b` 9) with strict AtomicSpec socket-to-port `part` symmetry
export const interactionSockets = Object.freeze([
  makeSocket('sock_main_threshold_door', [PORTAL_X, toWorldY(DECK_Y), toWorldZ(SH_Z1 + 16)], [PORTAL_X, toWorldY(DECK_Y), PORTAL_Z], [PORTAL_X, toWorldY(DECK_Y), toWorldZ(SH_Z1 + 16)], { kind: 'door', yaw: 0, exitYaw: 3.1416 }),
  makeSocket('sock_primary_work_station', [toWorldX(SH_CX), toWorldY(F2_FLOOR_Y + 3), toWorldZ(SH_Z1 - 22)], [toWorldX(SH_CX), toWorldY(F2_FLOOR_Y + 12), toWorldZ(SH_Z1 - 10)], [toWorldX(SH_CX), toWorldY(F2_FLOOR_Y + 3), toWorldZ(SH_Z1 - 22)], { kind: 'station', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_supply_storage_chest', [toWorldX(120), toWorldY(DECK_Y), toWorldZ(46)], [toWorldX(128), toWorldY(DECK_Y), toWorldZ(40)], [toWorldX(120), toWorldY(DECK_Y), toWorldZ(46)], { kind: 'storage', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_hearth_lantern_light', [toWorldX(48), toWorldY(DECK_Y + 14), toWorldZ(34)], [toWorldX(40), toWorldY(DECK_Y + 14), toWorldZ(24)], [toWorldX(48), toWorldY(DECK_Y + 14), toWorldZ(34)], { kind: 'light', yaw: 0, exitYaw: 3.1416 }),
  makeSocket('sock_basin_water_draw', [toWorldX(157), toWorldY(BASIN_RIM_Y), toWorldZ(160)], [toWorldX(157), toWorldY(BASIN_RIM_Y), toWorldZ(134)], [toWorldX(157), toWorldY(BASIN_RIM_Y), toWorldZ(160)], { kind: 'water', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_main_portal_south', [PORTAL_X, toWorldY(DECK_Y), toWorldZ(SH_Z1 + 16)], [PORTAL_X, toWorldY(DECK_Y), PORTAL_Z], [PORTAL_X, toWorldY(DECK_Y), toWorldZ(SH_Z1 - 8)], { role: 'door', label: '进出铜砧深脉调度站正门券洞' }),
  makeSocket('sock_turntable_bridge', [toWorldX(56), toWorldY(DECK_Y), toWorldZ(TT_CZ)], [toWorldX(TT_CX), toWorldY(DECK_Y), toWorldZ(TT_CZ)], [toWorldX(50), toWorldY(DECK_Y), toWorldZ(TT_CZ)], { role: 'control', part: TURNTABLE_NODE, label: '旋转前坪八角阶梯矿车转盘桥' }),
  makeSocket('sock_throw_lever', [toWorldX(LEVER_X - 8), toWorldY(DECK_Y), toWorldZ(LEVER_Z + 8)], [toWorldX(LEVER_X), toWorldY(LEVER_Y + 6), toWorldZ(LEVER_Z)], [toWorldX(LEVER_X - 12), toWorldY(DECK_Y), toWorldZ(LEVER_Z + 8)], { role: 'control', part: LEVER_NODE, label: '扳动西轨旁配重铁球道岔闸杆' }),
  makeSocket('sock_semaphore_tower', [toWorldX(130), toWorldY(F2_FLOOR_Y + 3), toWorldZ(84)], [toWorldX(SEM_X), toWorldY(SEM_Y), toWorldZ(SEM_Z)], [toWorldX(124), toWorldY(F2_FLOOR_Y + 3), toWorldZ(84)], { role: 'control', part: SEMAPHORE_NODE, label: '调节东翼红铜信号塔机械臂板' }),
  makeSocket('sock_duty_journal_desk', [toWorldX(118), toWorldY(DECK_Y), toWorldZ(44)], [toWorldX(136), toWorldY(DECK_Y + 12), toWorldZ(44)], [toWorldX(114), toWorldY(DECK_Y), toWorldZ(44)], { role: 'text', label: '翻阅深脉三号转盘扳道长换班手记' }),
  makeSocket('sock_tool_locker_storage', [toWorldX(118), toWorldY(DECK_Y), toWorldZ(32)], [toWorldX(134), toWorldY(DECK_Y + 12), toWorldZ(28)], [toWorldX(114), toWorldY(DECK_Y), toWorldZ(36)], { role: 'storage', label: '取用备用矿车道钉、制动楔与铜油壶' }),
  makeSocket('sock_2f_route_rune_console', [toWorldX(SH_CX), toWorldY(F2_FLOOR_Y + 3), toWorldZ(SH_Z1 - 24)], [toWorldX(SH_CX), toWorldY(F2_FLOOR_Y + 14), toWorldZ(SH_Z1 - 10)], [toWorldX(SH_CX), toWorldY(F2_FLOOR_Y + 3), toWorldZ(SH_Z1 - 28)], { role: 'clue', label: '查看二层调度台深脉矿轨联锁符文图' }),
  makeSocket('sock_1f_guard_bench', [toWorldX(64), toWorldY(DECK_Y), toWorldZ(42)], [toWorldX(58), toWorldY(DECK_Y + 6), toWorldZ(34)], [toWorldX(68), toWorldY(DECK_Y), toWorldZ(46)], { role: 'seat', label: '在煤炉旁橡木值班凳歇脚烤暖' }),
  makeSocket('sock_lantern_tower_beacon', [toWorldX(130), toWorldY(F2_FLOOR_Y + 3), toWorldZ(84)], [toWorldX(SIG_CX), toWorldY(155), toWorldZ(SIG_CZ)], [toWorldX(124), toWorldY(F2_FLOOR_Y + 3), toWorldZ(84)], { role: 'light', label: '检修红铜煤油信号灯塔与四面警示灯' }),
]);

// Multi-storage-port union sum: supply_storage_chest (12) + port_tool_locker_storage (12) = 24
export const furnishingMeta = Object.freeze({
  entryId,
  familyId: 'copperanvil_minecart_turntable_switchhouses',
  storageProfile: Object.freeze({
    kind: 'switchhouse_rail_supply_lockers',
    slots: 24,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([PORTAL_X, toWorldY(DECK_Y), PORTAL_Z]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([toWorldX(SH_CX), toWorldY(F2_FLOOR_Y + 12), toWorldZ(SH_Z1 - 10)]), domain: 'rail_dispatch' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([toWorldX(128), toWorldY(DECK_Y), toWorldZ(40)]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([toWorldX(40), toWorldY(DECK_Y + 14), toWorldZ(24)]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([toWorldX(157), toWorldY(BASIN_RIM_Y), toWorldZ(134)]) }),
    Object.freeze({ id: 'port_main_portal_door', kind: 'door', socket: 'sock_main_portal_south', at: Object.freeze([PORTAL_X, toWorldY(DECK_Y + 18), PORTAL_Z]) }),
    Object.freeze({ id: 'port_turntable_control', kind: 'control', socket: 'sock_turntable_bridge', node: TURNTABLE_NODE, at: Object.freeze([toWorldX(TT_CX), toWorldY(DECK_Y), toWorldZ(TT_CZ)]) }),
    Object.freeze({ id: 'port_throw_lever_control', kind: 'control', socket: 'sock_throw_lever', node: LEVER_NODE, at: Object.freeze([toWorldX(LEVER_X), toWorldY(LEVER_Y + 6), toWorldZ(LEVER_Z)]) }),
    Object.freeze({ id: 'port_semaphore_control', kind: 'control', socket: 'sock_semaphore_tower', node: SEMAPHORE_NODE, at: Object.freeze([toWorldX(SEM_X), toWorldY(SEM_Y), toWorldZ(SEM_Z)]) }),
    Object.freeze({ id: 'port_duty_journal_text', kind: 'text', socket: 'sock_duty_journal_desk', at: Object.freeze([toWorldX(136), toWorldY(DECK_Y + 12), toWorldZ(44)]) }),
    Object.freeze({ id: 'port_tool_locker_storage', kind: 'storage', socket: 'sock_tool_locker_storage', slots: 12, accepts: Object.freeze(['rail_spike', 'brake_wedge', 'oil_can', 'ore_sample']), at: Object.freeze([toWorldX(134), toWorldY(DECK_Y + 12), toWorldZ(28)]) }),
    Object.freeze({ id: 'port_route_rune_clue', kind: 'clue', socket: 'sock_2f_route_rune_console', at: Object.freeze([toWorldX(SH_CX), toWorldY(F2_FLOOR_Y + 14), toWorldZ(SH_Z1 - 10)]) }),
    Object.freeze({ id: 'port_guard_bench_seat', kind: 'seat', socket: 'sock_1f_guard_bench', at: Object.freeze([toWorldX(58), toWorldY(DECK_Y + 6), toWorldZ(34)]) }),
    Object.freeze({ id: 'port_lantern_beacon_light', kind: 'light', socket: 'sock_lantern_tower_beacon', at: Object.freeze([toWorldX(SIG_CX), toWorldY(155), toWorldZ(SIG_CZ)]) }),
  ]),
});

export const facadePlan = Object.freeze({
  a: SH_X0,
  b: SH_X1,
  c: SH_Z0,
  d: SH_Z1,
  mid: SH_CX,
  grade: GRADE,
  plate: WALL_EAVES_Y,
  stories: 2,
  floors: 2,
  style: 'copperanvil_deepforge_turntable_switchhouse',
  primaryEntrance: 'south',
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.5625,
  depthM: 10.3125,
  storeyHeightsM: Object.freeze([r3((F2_FLOOR_Y - DECK_Y) * VS), r3((WALL_EAVES_Y - F2_FLOOR_Y) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'octagonal_turntable_forecourt_and_cantilever_signal_cabin',
      planeCoordM: 5.1563,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.5625,
      flushFace: false,
      cornerType: 'basalt_bastion_buttress_and_copper_belt',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'north_coal_stove_smokestack_and_signal_lodge_facade',
      planeCoordM: -5.1563,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.5625,
      flushFace: false,
      cornerType: 'basalt_bastion_buttress_and_copper_belt',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_rail_spur_throw_lever_and_gable_elevation',
      planeCoordM: -5.2813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.3125,
      flushFace: false,
      cornerType: 'basalt_bastion_buttress_and_copper_belt',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_lantern_tower_semaphore_and_refill_trough_elevation',
      planeCoordM: 5.2813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.3125,
      flushFace: false,
      cornerType: 'basalt_bastion_buttress_and_copper_belt',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_portal_south',
      portId: 'port_main_portal_door',
      role: 'south_switchhouse_portal',
      at: Object.freeze([PORTAL_X, toWorldY(DECK_Y), PORTAL_Z]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
      thresholdY: toWorldY(DECK_Y),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_copperanvil_minecart_switchhouse',
      minX: -5.2813,
      maxX: 5.2813,
      minZ: -5.1563,
      maxZ: 5.1563,
      baseY: ORIGIN_Y,
      topY: toWorldY(DECK_Y),
      profile: 'deepforge_basalt_rail_yard_and_turntable_pit_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'basalt_ashlar_switchhouse_base_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_copperanvil_basalt_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, 3.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'cantilevered_oak_and_copper_signal_cabin_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_copperanvil_timber_signal_cabin',
      semanticMaterial: MAT_TIMBER,
      yRangeM: Object.freeze([3.5, 6.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_portal_signal_lantern_west',
      kind: 'copper_kerosene_portal_lantern',
      at: Object.freeze([toWorldX(SH_CX - 19), toWorldY(50), toWorldZ(SH_Z1 + 8)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_portal_signal_lantern_east',
      kind: 'copper_kerosene_portal_lantern',
      at: Object.freeze([toWorldX(SH_CX + 19), toWorldY(50), toWorldZ(SH_Z1 + 8)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_east_tower_kerosene_beacon',
      kind: 'four_way_copper_signal_lantern_tower',
      at: Object.freeze([toWorldX(SIG_CX), toWorldY(155), toWorldZ(SIG_CZ)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 8.6875,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '矿车转盘道岔调度室',
  nameEn: 'Deepforge Minecart Turntable Switchhouse',
  category: 'buildings_civic',
  buildingRole: 'minecart_turntable_switchhouse',
  polityId: 'commonwealth_copperanvil',
  lore: '铜砧深炉轨工修筑于深脉矿轨交汇处的玄武岩与铆铜调度站，前坪嵌有可旋转铸铁八角矿车转盘桥、四向钢轨与配重扳道闸杆，东坪设干雕蓄水补给槽，二层悬挑信号楼内设六联扳道拉杆台，屋顶东翼矗立红铜煤油信号灯塔与活动臂板。',
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: WALL_EAVES_Y,
  span: Object.freeze([169, 189, 165]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.125, 2.625]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.875,
  footprintMeters: Object.freeze({ width: 10.5625, depth: 10.3125 }),
  waterBasin: WATER_BASIN_SPEC,
  fluidContainers,
  frontageSpec,
  palette: PAL,
  tags: Object.freeze(['cultures', 'copperanvil_deepforge_railworks', 'building', 'switchhouse', 'turntable']),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  polityId: spec.polityId,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  walkable: true,
  interiorMode: 'procedural',
  stories: 2,
  floors: Object.freeze([toWorldY(DECK_Y), toWorldY(F2_FLOOR_Y + 2)]),
  storyHeightsMeters: Object.freeze([3.125, 2.625]),
  plan: Object.freeze({
    a: SH_X0,
    b: SH_X1,
    c: SH_Z0,
    d: SH_Z1,
    grade: GRADE,
    plate: WALL_EAVES_Y,
    entryDoor: Object.freeze({
      face: 'south',
      centerX: PORTAL_X,
      floorY: toWorldY(DECK_Y),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(35),
      maxX: toWorldX(48),
      minZ: toWorldZ(40),
      maxZ: toWorldZ(88),
      riseMeters: 3.125,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'switchhouse_ground_toolroom',
      name: '一层道岔检修与扳道长值班室',
      floor: 1,
      bounds: Object.freeze({
        minX: toWorldX(SH_X0 + 6),
        maxX: toWorldX(SH_X1 - 6),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(SH_Z0 + 6),
        maxZ: toWorldZ(SH_Z1 - 6),
      }),
    }),
    Object.freeze({
      id: 'elevated_signal_lever_cabin',
      name: '二层高架悬挑扳道信号楼',
      floor: 2,
      bounds: Object.freeze({
        minX: toWorldX(SH_X0 + 2),
        maxX: toWorldX(SH_X1 - 2),
        minY: toWorldY(F2_FLOOR_Y),
        maxY: toWorldY(WALL_EAVES_Y),
        minZ: toWorldZ(SH_Z0 + 2),
        maxZ: toWorldZ(SH_Z1 + 4),
      }),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  fluidContainers,
  facilities: Object.freeze({
    hearths: Object.freeze([COAL_STOVE_HEARTH_SPEC]),
    switchLeverBank: Object.freeze({
      id: 'six_lever_deepforge_interlocking_frame',
      floor: 2,
      leverCount: 6,
      position: Object.freeze([toWorldX(SH_CX), toWorldY(F2_FLOOR_Y + 12), toWorldZ(SH_Z1 - 10)]),
    }),
    turntablePit: Object.freeze({
      id: 'octagonal_cast_iron_minecart_turntable',
      center: Object.freeze([toWorldX(TT_CX), toWorldY(DECK_Y), toWorldZ(TT_CZ)]),
      radiusMeters: r4(TT_R * VS),
      dockedMinecart: true,
    }),
  }),
});

/* ============================================================================
 * Orthogonal Face-Tangent Surface Craft Painters
 * ========================================================================== */

function orthoPaint(kind, baseHex, plane, stepU = 2, stepV = 2) {
  const fn = paint(kind, baseHex, { plane });
  return (x, y, z) => {
    if (plane === 'xy') return fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, z & ~3);
    if (plane === 'zy') return fn(x & ~3, Math.floor(y / stepV) * stepV, Math.floor(z / stepU) * stepU);
    return fn(Math.floor(x / stepU) * stepU, y & ~3, Math.floor(z / stepV) * stepV);
  };
}

function buildPainters() {
  const basaltDeepXY = orthoPaint('ashlar', PAL.basaltDeep, 'xy', 16, 8);
  const basaltMidXY = orthoPaint('ashlar', PAL.basaltMid, 'xy', 16, 8);
  const basaltMidZY = orthoPaint('ashlar', PAL.basaltMid, 'zy', 16, 8);
  const basaltLightXY = orthoPaint('ashlar', PAL.basaltLight, 'xy', 16, 8);
  const basaltLightZY = orthoPaint('ashlar', PAL.basaltLight, 'zy', 16, 8);
  const basaltDeckXZ = orthoPaint('ashlar', PAL.basaltLight, 'xz', 8, 8);
  const ashlarWarmXY = orthoPaint('ashlar', PAL.ashlarWarm, 'xy', 8, 4);
  const oakDarkXY = orthoPaint('timber', PAL.darkOak, 'xy', 8, 4);
  const oakCabinXY = orthoPaint('timber', PAL.carvedOak, 'xy', 12, 4);
  const oakCabinZY = orthoPaint('timber', PAL.carvedOak, 'zy', 12, 4);
  const oakDeckXZ = orthoPaint('timber', PAL.darkOak, 'xz', 12, 4);
  const slateA = orthoPaint('tile', PAL.slateRoof, 'xz', 6, 14);
  const verdigrisA = orthoPaint('tile', PAL.verdigrisRoof, 'xz', 6, 14);
  const copper = orthoPaint('metal', PAL.copperBand, 'xy', 4, 4);

  return {
    basaltDeepXY,
    basaltMidXY,
    basaltMidZY,
    basaltXY: (x, y, z) => ((Math.floor(y / 8) & 1) === 0 ? basaltMidXY(x, y, z) : basaltLightXY(x, y, z)),
    basaltZY: (x, y, z) => ((Math.floor(y / 8) & 1) === 0 ? basaltMidZY(x, y, z) : basaltLightZY(x, y, z)),
    basaltDeckXZ,
    ashlarWarmXY,
    oakDarkXY,
    oakCabinXY,
    oakCabinZY,
    oakDeckXZ,
    roofTile: (x, y, z) => (y % 4 === 0 ? verdigrisA(x, y, z) : slateA(x, y, z)),
    copper,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colOrFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(W - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(H - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(D - 1, Math.max(z0, z1));
  g.box(xa, ya, za, xb, yb, zb, colOrFn, mat);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(W - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(H - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(D - 1, Math.max(z0, z1));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      clearBox(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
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

// Zero-occlusion mullioned copper-and-iron signal window (surround FIRST -> clearBox d=-8..+2 -> brass mullion d=-1..0 -> glass d=-3.0)
function addSignalWindow(g, face, plane, uCenter, yBot, w, h, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_IRON);
  const halfW = Math.floor(w / 2);
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const yTop = yBot + h;

  // 1. Copper sill/lintel & dark-iron jambs FIRST
  stamp(u0 - 2, yBot - 2, -2, u1 + 2, yBot - 1, 2, PAL.copperBand, MAT_BRASS);
  stamp(u0 - 2, yTop + 1, -2, u1 + 2, yTop + 2, 2, PAL.copperBand, MAT_BRASS);
  stamp(u0 - 2, yBot, -2, u0 - 1, yTop, 1, PAL.darkIron, MAT_IRON);
  stamp(u1 + 1, yBot, -2, u1 + 2, yTop, 1, PAL.darkIron, MAT_IRON);

  // 2. Deep unobstructed clearBox strictly AFTER surround
  const c0 = side ? [plane + sign * -8, yBot, u0] : [u0, yBot, plane + sign * -8];
  const c1 = side ? [plane + sign * 2, yTop, u1] : [u1, yTop, plane + sign * 2];
  clearBox(g, c0[0], c0[1], c0[2], c1[0], c1[1], c1[2]);

  // 3. Exterior brass cross-mullions at d = -1..0
  const yMid = Math.floor((yBot + yTop) * 0.5);
  stamp(uCenter, yBot, -1, uCenter, yTop, 0, PAL.brassRiveted, MAT_BRASS);
  stamp(u0, yMid, -1, u1, yMid, 0, PAL.brassRiveted, MAT_BRASS);

  // 4. Amber signal glass strictly inside open air cavity (asymmetric +0.5 center offset)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: (yBot + yTop + 1) * 0.5,
    d: -3.0,
    size: [r4((w - 1) * VS), r4((h - 1) * VS)],
    tint: 0xf4b64c,
    opacity: 0.44,
  });
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, banWVox) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  // Brackets strictly at v = rodY..rodY + 1 (zero downward overhang into rodY - 1)
  wf(uCenter - halfW + 1, rodY, 0, uCenter - halfW + 1, rodY + 1, outD, PAL.darkIron, MAT_IRON);
  wf(uCenter + halfW - 1, rodY, 0, uCenter + halfW - 1, rodY + 1, outD, PAL.darkIron, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, PAL.darkIron, MAT_IRON);
  // 1x1x1 contrasting brass pin voxels at t = -0.4, 0, +0.4 -> 0.00 vox pin gap
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * banWVox);
    wf(cu, rodY, outD + 1, cu, rodY, outD + 1, PAL.brassBright, MAT_BRASS);
  }
}

/* ============================================================================
 * Main Switchhouse, Turntable Pit, Signal Tower & Interior Sculptor
 * ========================================================================== */

function buildSwitchhouseVoxels(g, P, glassSpecs, clothSpecs) {
  // 1. Deep Grounded Basalt Plinth (Y: 0..16 = -1.0m..0.0m) & Rail Apron Deck (Y: 16..22)
  fillBox(g, 12, 0, 12, 180, GROUND_Y, 176, P.basaltDeepXY, MAT_STONE);
  fillBox(g, 16, GROUND_Y, 16, 176, DECK_Y - 1, 172, P.basaltMidXY, MAT_STONE);
  fillBox(g, 18, DECK_Y - 1, 18, 174, DECK_Y, 170, P.basaltDeckXZ, MAT_ASHLAR);

  // 2. Front Octagonal Cast-Iron Minecart Turntable Pit, 4-Way Steel Rails & Corner Lantern Beacons
  // (Rotating bridge girder + docked minecart are attached as separable kinetic `switchhouse_rail_turntable`!)
  for (let z = TT_CZ - TT_R - 2; z <= TT_CZ + TT_R + 2; z += 1) {
    for (let x = TT_CX - TT_R - 2; x <= TT_CX + TT_R + 2; x += 1) {
      const dx = Math.abs(x - TT_CX);
      const dz = Math.abs(z - TT_CZ);
      const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
      if (oct <= TT_R - 2) {
        clearBox(g, x, TT_PIT_FLOOR_Y + 1, z, x, DECK_Y + 2, z);
        g.set(x, TT_PIT_FLOOR_Y, z, PAL.darkIron, MAT_IRON);
      } else if (oct <= TT_R + 1) {
        const isBrass = (x + z) % 4 === 0;
        g.set(x, DECK_Y, z, isBrass ? PAL.brassRiveted : PAL.castIron, isBrass ? MAT_BRASS : MAT_IRON);
      }
    }
  }
  // Central cast-iron & brass pivot bearing drum inside pit
  fillBox(g, TT_CX - 6, TT_PIT_FLOOR_Y + 1, TT_CZ - 6, TT_CX + 6, DECK_Y - 3, TT_CZ + 6, PAL.castIron, MAT_IRON);
  fillBox(g, TT_CX - 4, DECK_Y - 3, TT_CZ - 4, TT_CX + 4, DECK_Y - 2, TT_CZ + 4, PAL.brassRiveted, MAT_BRASS);

  // 4-Way Converging Steel Minecart Rails & Dark-Oak Sleepers outside the turntable pit
  for (let rx = 18; rx <= 174; rx += 5) {
    if (Math.abs(rx - TT_CX) > TT_R) {
      fillBox(g, rx, DECK_Y, TT_CZ - 7, rx + 2, DECK_Y, TT_CZ + 7, P.oakDarkXY, MAT_TIMBER);
    }
  }
  fillBox(g, 18, DECK_Y + 1, TT_CZ - 5, TT_CX - TT_R, DECK_Y + 2, TT_CZ - 4, PAL.steelBright, MAT_METAL);
  fillBox(g, 18, DECK_Y + 1, TT_CZ + 4, TT_CX - TT_R, DECK_Y + 2, TT_CZ + 5, PAL.steelBright, MAT_METAL);
  fillBox(g, TT_CX + TT_R, DECK_Y + 1, TT_CZ - 5, 174, DECK_Y + 2, TT_CZ - 4, PAL.steelBright, MAT_METAL);
  fillBox(g, TT_CX + TT_R, DECK_Y + 1, TT_CZ + 4, 174, DECK_Y + 2, TT_CZ + 5, PAL.steelBright, MAT_METAL);
  // South spur rail approaching turntable from Z = TT_CZ + TT_R..174
  fillBox(g, TT_CX - 5, DECK_Y + 1, TT_CZ + TT_R, TT_CX - 4, DECK_Y + 2, 174, PAL.steelBright, MAT_METAL);
  fillBox(g, TT_CX + 4, DECK_Y + 1, TT_CZ + TT_R, TT_CX + 5, DECK_Y + 2, 174, PAL.steelBright, MAT_METAL);

  // West trackside cast-iron throw-lever quadrant pedestal (kinetic `switchhouse_throw_lever` mounts here!)
  fillBox(g, LEVER_X - 4, DECK_Y, LEVER_Z - 4, LEVER_X + 4, LEVER_Y - 1, LEVER_Z + 4, PAL.darkIron, MAT_IRON);
  fillBox(g, LEVER_X - 3, LEVER_Y - 1, LEVER_Z - 3, LEVER_X + 3, LEVER_Y, LEVER_Z + 3, PAL.brassRiveted, MAT_BRASS);
  fillBox(g, LEVER_X + 4, DECK_Y + 1, LEVER_Z - 1, LEVER_X + 16, DECK_Y + 2, LEVER_Z + 1, PAL.castIron, MAT_IRON);

  // 4 Octagonal Corner Brass Deck Lantern Beacons around turntable pit
  for (const [bx, bz] of [[60, 108], [130, 108], [60, 168], [130, 168]]) {
    fillBox(g, bx, DECK_Y + 1, bz, bx + 2, DECK_Y + 2, bz + 2, PAL.darkIron, MAT_IRON);
    fillBox(g, bx, DECK_Y + 3, bz, bx + 2, DECK_Y + 5, bz + 2, PAL.amberLens, MAT_LAMP);
    fillBox(g, bx, DECK_Y + 6, bz, bx + 2, DECK_Y + 6, bz + 2, PAL.copperBand, MAT_BRASS);
  }

  // 3. Dry-Carved Closed-Shell Basalt & Copper Turntable Drainage Sump & Refill Trough (0 baked water voxels!)
  fillBox(g, BASIN_X0, BASIN_FLOOR_Y - 2, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, P.basaltMidXY, MAT_STONE);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y - 1, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, P.copper, MAT_BRASS);
  clearBox(g, BASIN_X0 + 3, BASIN_FLOOR_Y + 1, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_RIM_Y + 4, BASIN_Z1 - 3);
  fillBox(g, BASIN_X0 + 3, BASIN_FLOOR_Y, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_FLOOR_Y, BASIN_Z1 - 3, P.basaltDeepXY, MAT_STONE);
  // Copper locomotive water-crane standpipe beside the dry-carved trough
  fillBox(g, BASIN_X1 - 3, BASIN_RIM_Y + 1, BASIN_Z0 + 4, BASIN_X1 - 1, BASIN_RIM_Y + 26, BASIN_Z0 + 6, P.copper, MAT_BRASS);
  fillBox(g, BASIN_X1 - 12, BASIN_RIM_Y + 24, BASIN_Z0 + 4, BASIN_X1 - 1, BASIN_RIM_Y + 26, BASIN_Z0 + 6, PAL.brassRiveted, MAT_BRASS);

  // 4. Rear Two-Story Basalt & Riveted-Copper Switchhouse Lodge (X: 24..164, Z: 20..102, Y: 22..114)
  // 1F Heavy Basalt Ashlar Base (6 vox walls, orthogonal xy/zy skins)
  fillBox(g, SH_X0, DECK_Y + 1, SH_Z0, SH_X1, F2_FLOOR_Y, SH_Z0 + 5, P.basaltXY, MAT_ASHLAR);
  fillBox(g, SH_X0, DECK_Y + 1, SH_Z1 - 5, SH_X1, F2_FLOOR_Y, SH_Z1, P.basaltXY, MAT_ASHLAR);
  fillBox(g, SH_X0, DECK_Y + 1, SH_Z0, SH_X0 + 5, F2_FLOOR_Y, SH_Z1, P.basaltZY, MAT_ASHLAR);
  fillBox(g, SH_X1 - 5, DECK_Y + 1, SH_Z0, SH_X1, F2_FLOOR_Y, SH_Z1, P.basaltZY, MAT_ASHLAR);

  // 2F Overhanging Cantilevered Signal Observation Cabin (X: 20..168, Z: 18..108, Y: 72..114)
  fillBox(g, SH_X0 - 4, F2_FLOOR_Y, SH_Z0 - 2, SH_X1 + 4, F2_FLOOR_Y + 2, SH_Z1 + 6, P.oakDeckXZ, MAT_TIMBER);
  fillBox(g, SH_X0 - 4, F2_FLOOR_Y + 3, SH_Z0 - 2, SH_X1 + 4, WALL_EAVES_Y, SH_Z0 + 2, P.oakCabinXY, MAT_TIMBER);
  fillBox(g, SH_X0 - 4, F2_FLOOR_Y + 3, SH_Z1 + 2, SH_X1 + 4, WALL_EAVES_Y, SH_Z1 + 6, P.oakCabinXY, MAT_TIMBER);
  fillBox(g, SH_X0 - 4, F2_FLOOR_Y + 3, SH_Z0 - 2, SH_X0, WALL_EAVES_Y, SH_Z1 + 6, P.oakCabinZY, MAT_TIMBER);
  fillBox(g, SH_X1, F2_FLOOR_Y + 3, SH_Z0 - 2, SH_X1 + 4, WALL_EAVES_Y, SH_Z1 + 6, P.oakCabinZY, MAT_TIMBER);

  // Riveted copper belt & eaves girders on 2F cabin (exterior ring only)
  for (const by of [F2_FLOOR_Y + 1, WALL_EAVES_Y - 2]) {
    fillBox(g, SH_X0 - 5, by, SH_Z0 - 3, SH_X1 + 5, by + 1, SH_Z0 - 2, P.copper, MAT_BRASS);
    fillBox(g, SH_X0 - 5, by, SH_Z1 + 6, SH_X1 + 5, by + 1, SH_Z1 + 7, P.copper, MAT_BRASS);
    fillBox(g, SH_X0 - 5, by, SH_Z0 - 3, SH_X0 - 4, by + 1, SH_Z1 + 7, P.copper, MAT_BRASS);
    fillBox(g, SH_X1 + 4, by, SH_Z0 - 3, SH_X1 + 5, by + 1, SH_Z1 + 7, P.copper, MAT_BRASS);
  }
  // Heavy Cast-Iron Diagonal Corbel Brackets supporting 2F Cantilever on all 4 sides
  for (let bx = SH_X0 + 4; bx <= SH_X1 - 4; bx += 16) {
    fillBox(g, bx, F2_FLOOR_Y - 8, SH_Z1, bx + 2, F2_FLOOR_Y, SH_Z1 + 5, PAL.darkIron, MAT_IRON);
    fillBox(g, bx, F2_FLOOR_Y - 6, SH_Z0 - 2, bx + 2, F2_FLOOR_Y, SH_Z0, PAL.darkIron, MAT_IRON);
  }
  for (let bz = SH_Z0 + 6; bz <= SH_Z1 - 6; bz += 16) {
    fillBox(g, SH_X0 - 4, F2_FLOOR_Y - 8, bz, SH_X0, F2_FLOOR_Y, bz + 2, PAL.darkIron, MAT_IRON);
    fillBox(g, SH_X1, F2_FLOOR_Y - 8, bz, SH_X1 + 4, F2_FLOOR_Y, bz + 2, PAL.darkIron, MAT_IRON);
  }

  // Stepped Basalt Bastion Buttresses on ALL 4 Facades
  const southStamp = semanticWallFrame(g, 'front', SH_Z1, MAT_ASHLAR);
  const northStamp = semanticWallFrame(g, 'rear', SH_Z0, MAT_ASHLAR);
  const westStamp = semanticWallFrame(g, 'left', SH_X0, MAT_ASHLAR);
  const eastStamp = semanticWallFrame(g, 'right', SH_X1, MAT_ASHLAR);

  for (const bx of [32, 62, 126, 156]) {
    steppedPier(southStamp, { center: bx, base: DECK_Y, spring: F2_FLOOR_Y - 2, half: 3, stone: P.basaltMidXY, trim: P.copper });
  }
  for (const bx of [32, 66, 98, 130, 156]) {
    steppedPier(northStamp, { center: bx, base: DECK_Y, spring: F2_FLOOR_Y - 2, half: 3, stone: P.basaltMidXY, trim: P.copper });
  }
  for (const bz of [30, 60, 92]) {
    steppedPier(westStamp, { center: bz, base: DECK_Y, spring: F2_FLOOR_Y - 2, half: 3, stone: P.basaltMidZY, trim: P.copper });
    steppedPier(eastStamp, { center: bz, base: DECK_Y, spring: F2_FLOOR_Y - 2, half: 3, stone: P.basaltMidZY, trim: P.copper });
  }

  // Corbelled South Switchman Arch Portal (clear entry 2.0m x 2.875m) + cyan dispatch rune plaque
  fillBox(g, SH_CX - 20, DECK_Y + 1, SH_Z1, SH_CX + 20, F2_FLOOR_Y - 1, SH_Z1 + 6, P.basaltXY, MAT_ASHLAR);
  clearBox(g, SH_CX - 16, DECK_Y + 1, SH_Z1 - 8, SH_CX + 16, 68, SH_Z1 + 8);
  const porchStamp = semanticWallFrame(g, 'front', SH_Z1 + 6, MAT_ASHLAR);
  archRing(porchStamp, {
    center: SH_CX,
    spring: 56,
    radius: 16,
    thickness: 3,
    depth: 5,
    stone: P.ashlarWarmXY,
    joint: PAL.darkIron,
    key: PAL.brassRiveted,
  });
  // Cyan dispatch rune plaque flanking top keystone
  fillBox(g, SH_CX - 4, 69, SH_Z1 + 6, SH_CX + 4, 72, SH_Z1 + 8, PAL.copperDark, MAT_BRASS);
  fillBox(g, SH_CX - 2, 70, SH_Z1 + 7, SH_CX + 2, 71, SH_Z1 + 8, PAL.runeCyan, MAT_RUNE);
  // Flanking Amber Kerosene Signal Lanterns at South Portal
  for (const lx of [SH_CX - 19, SH_CX + 19]) {
    fillBox(g, lx, 52, SH_Z1 + 6, lx, 57, SH_Z1 + 9, P.copper, MAT_BRASS);
    fillBox(g, lx - 1, 47, SH_Z1 + 7, lx + 1, 51, SH_Z1 + 9, PAL.amberLens, MAT_LAMP);
    fillBox(g, lx - 1, 46, SH_Z1 + 7, lx + 1, 46, SH_Z1 + 9, PAL.darkIron, MAT_IRON);
  }

  // Cut-Through Zero-Occlusion Mullioned Signal Windows on ALL 4 Facades
  addSignalWindow(g, 'front', SH_Z1, 47, 36, 10, 18, glassSpecs);
  addSignalWindow(g, 'front', SH_Z1, 141, 36, 10, 18, glassSpecs);
  for (const wx of [44, 76, 112, 144]) {
    addSignalWindow(g, 'front', SH_Z1 + 6, wx, 82, 16, 20, glassSpecs);
  }
  for (const wx of [82, 114, 144]) {
    addSignalWindow(g, 'rear', SH_Z0, wx, 36, 10, 18, glassSpecs);
    addSignalWindow(g, 'rear', SH_Z0 - 2, wx, 82, 14, 20, glassSpecs);
  }
  addSignalWindow(g, 'rear', SH_Z0 - 2, 58, 82, 10, 20, glassSpecs);
  for (const wz of [45, 76]) {
    addSignalWindow(g, 'left', SH_X0, wz, 36, 10, 18, glassSpecs);
    addSignalWindow(g, 'left', SH_X0 - 4, wz, 82, 14, 20, glassSpecs);
    addSignalWindow(g, 'right', SH_X1, wz, 36, 10, 18, glassSpecs);
    addSignalWindow(g, 'right', SH_X1 + 4, wz, 82, 14, 20, glassSpecs);
  }

  // Riveted cast-iron & brass vertical structural ribs on West & East 2F cabin walls
  for (const rz of [22, 34, 60, 88, 102]) {
    fillBox(g, SH_X0 - 6, F2_FLOOR_Y, rz, SH_X0 - 4, WALL_EAVES_Y, rz + 2, PAL.darkIron, MAT_IRON);
    fillBox(g, SH_X1 + 4, F2_FLOOR_Y, rz, SH_X1 + 6, WALL_EAVES_Y, rz + 2, PAL.darkIron, MAT_IRON);
    fillBox(g, SH_X0 - 6, F2_FLOOR_Y + 18, rz, SH_X0 - 5, F2_FLOOR_Y + 20, rz + 2, PAL.brassRiveted, MAT_BRASS);
    fillBox(g, SH_X1 + 5, F2_FLOOR_Y + 18, rz, SH_X1 + 6, F2_FLOOR_Y + 20, rz + 2, PAL.brassRiveted, MAT_BRASS);
  }
  // Horizontal riveted copper conduit & dark-iron rail along 1F West & East walls (below & above windows)
  fillBox(g, SH_X0 - 3, 58, SH_Z0, SH_X0 - 1, 60, SH_Z1, P.copper, MAT_BRASS);
  fillBox(g, SH_X1 + 1, 58, SH_Z0, SH_X1 + 3, 60, SH_Z1, P.copper, MAT_BRASS);
  fillBox(g, SH_X0 - 3, 28, SH_Z0, SH_X0 - 1, 30, SH_Z1, PAL.darkIron, MAT_IRON);
  fillBox(g, SH_X1 + 1, 28, SH_Z0, SH_X1 + 3, 30, SH_Z1, PAL.darkIron, MAT_IRON);

  // 5. Steep Dark-Slate & Verdigris-Copper Pitched Roof (Y: 114..152)
  const roofRise = 36;
  for (let ry = 0; ry <= roofRise; ry += 1) {
    const zInset = Math.floor((ry / roofRise) * 44);
    const zMin = SH_Z0 - 6 + zInset;
    const zMax = SH_Z1 + 10 - zInset;
    if (zMin > zMax) break;
    fillBox(g, SH_X0 - 4, WALL_EAVES_Y + ry, Math.max(SH_Z0 - 2, zMin + 2), SH_X0, WALL_EAVES_Y + ry, Math.min(SH_Z1 + 6, zMax - 2), P.basaltZY, MAT_ASHLAR);
    fillBox(g, SH_X1, WALL_EAVES_Y + ry, Math.max(SH_Z0 - 2, zMin + 2), SH_X1 + 4, WALL_EAVES_Y + ry, Math.min(SH_Z1 + 6, zMax - 2), P.basaltZY, MAT_ASHLAR);
    fillBox(g, SH_X0 - 7, WALL_EAVES_Y + ry, zMin, SH_X1 + 7, WALL_EAVES_Y + ry, zMin + 3, P.roofTile, MAT_TILE);
    fillBox(g, SH_X0 - 7, WALL_EAVES_Y + ry, zMax - 3, SH_X1 + 7, WALL_EAVES_Y + ry, zMax, P.roofTile, MAT_TILE);
  }
  fillBox(g, SH_X0 - 7, WALL_EAVES_Y + roofRise, 61, SH_X1 + 7, WALL_EAVES_Y + roofRise + 2, 65, P.copper, MAT_BRASS);

  // 6. East-Wing Red-Copper Kerosene Signal Lantern Tower (Y: 114..188)
  // (Semaphore arm blade is attached as separable kinetic `switchhouse_semaphore_arm`!)
  for (let y = SIG_BASE_Y; y <= 162; y += 1) {
    for (let z = SIG_CZ - SIG_R; z <= SIG_CZ + SIG_R; z += 1) {
      for (let x = SIG_CX - SIG_R; x <= SIG_CX + SIG_R; x += 1) {
        const dx = Math.abs(x - SIG_CX);
        const dz = Math.abs(z - SIG_CZ);
        const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
        if (oct <= SIG_R && oct >= SIG_R - 3) {
          const isBand = y % 12 === 0 || dx <= 1 || dz <= 1;
          g.set(x, y, z, isBand ? PAL.copperDark : PAL.copperBand, MAT_BRASS);
        }
      }
    }
  }
  // Glowing 4-way Kerosene Signal Lantern Drum (Y: 150..162)
  clearBox(g, SIG_CX - 8, 150, SIG_CZ - SIG_R - 1, SIG_CX + 8, 160, SIG_CZ + SIG_R + 1);
  clearBox(g, SIG_CX - SIG_R - 1, 150, SIG_CZ - 8, SIG_CX + SIG_R + 1, 160, SIG_CZ + 8);
  fillBox(g, SIG_CX - 5, 151, SIG_CZ - 5, SIG_CX + 5, 159, SIG_CZ + 5, PAL.amberLens, MAT_LAMP);
  // Riveted Verdigris-Copper Lantern Dome & Brass Lightning Finial (Y: 163..188)
  for (let dy = 0; dy <= 16; dy += 1) {
    const r = Math.max(2, Math.round((SIG_R + 1) * Math.cos((dy / 16) * (Math.PI / 2))));
    fillBox(g, SIG_CX - r, 163 + dy, SIG_CZ - r, SIG_CX + r, 163 + dy, SIG_CZ + r, dy % 3 === 0 ? PAL.copperBand : PAL.verdigrisRoof, dy % 3 === 0 ? MAT_BRASS : MAT_TILE);
  }
  fillBox(g, SIG_CX - 1, 179, SIG_CZ - 1, SIG_CX + 1, 188, SIG_CZ + 1, PAL.brassRiveted, MAT_BRASS);
  // Semaphore iron mounting bracket on East side of tower
  fillBox(g, SIG_CX + SIG_R - 2, SEM_Y - 2, SIG_CZ - 1, SIG_CX + SIG_R + 1, SEM_Y + 2, SIG_CZ + 1, PAL.darkIron, MAT_IRON);

  // 7. Northwest Duty Coal-Stove Hearth & Continuous Hollow Vertical Smokestack Flue
  fillBox(g, CHIM_X0, DECK_Y + 1, CHIM_Z0, CHIM_X1, 148, CHIM_Z1, P.basaltXY, MAT_ASHLAR);
  fillBox(g, CHIM_X0 + 2, 148, CHIM_Z0 + 2, CHIM_X1 - 2, CHIM_TOP_Y, CHIM_Z1 - 2, PAL.darkIron, MAT_IRON);
  fillBox(g, CHIM_X0 + 1, CHIM_TOP_Y - 2, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP_Y, CHIM_Z1 - 1, P.copper, MAT_BRASS);
  clearBox(g, FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);
  clearBox(g, FLUE_X0, DECK_Y + 4, FLUE_Z1, FLUE_X1, DECK_Y + 20, CHIM_Z1 + 4);
  fillBox(g, FLUE_X0 + 1, DECK_Y + 4, FLUE_Z0 + 1, FLUE_X1 - 1, DECK_Y + 6, FLUE_Z1 - 1, PAL.slagEmber, MAT_LAMP);

  // 8. Walkable 2-Story Interior (staircase inset clear of West windows; 2F lever bank clear of South windows!)
  clearBox(g, 35, F2_FLOOR_Y - 2, 40, 48, F2_FLOOR_Y + 18, 68);
  for (let st = 0; st < 16; st += 1) {
    const sy = DECK_Y + 1 + st * 3;
    const sz = 86 - st * 3;
    fillBox(g, 35, sy, sz - 2, 48, sy + 2, sz, P.oakDarkXY, MAT_TIMBER);
  }
  // 1F Switchman Logbook Desk, Tool Locker & Coal-Stove Guard Bench
  fillBox(g, 126, DECK_Y + 1, 36, 150, DECK_Y + 12, 54, P.oakDarkXY, MAT_TIMBER);
  fillBox(g, 130, DECK_Y + 13, 40, 146, DECK_Y + 13, 50, PAL.plasterPaper, MAT_FABRIC);
  fillBox(g, 124, DECK_Y + 1, 26, 146, DECK_Y + 18, 33, P.oakDarkXY, MAT_TIMBER);
  fillBox(g, 130, DECK_Y + 10, 27, 134, DECK_Y + 14, 32, PAL.brassRiveted, MAT_BRASS);
  fillBox(g, 52, DECK_Y + 1, 30, 66, DECK_Y + 7, 38, P.oakCabinXY, MAT_TIMBER);
  // 2F Six-Lever Steel & Brass Interlocking Throw-Lever Frame + Cyan Route Rune Console (inset clear of South windows!)
  fillBox(g, 64, F2_FLOOR_Y + 3, SH_Z1 - 12, 124, F2_FLOOR_Y + 10, SH_Z1 - 6, PAL.darkIron, MAT_IRON);
  const leverColors = [PAL.bannerCrimson, PAL.bannerAmber, PAL.steelBright, PAL.bannerCrimson, PAL.brassRiveted, PAL.steelBright];
  for (let li = 0; li < 6; li += 1) {
    const lx = 70 + li * 10;
    const slant = li % 2 === 0 ? 2 : -2;
    fillBox(g, lx, F2_FLOOR_Y + 10, SH_Z1 - 10, lx + 1, F2_FLOOR_Y + 20, SH_Z1 - 9 + slant, leverColors[li], MAT_METAL);
    fillBox(g, lx, F2_FLOOR_Y + 21, SH_Z1 - 10 + slant, lx + 1, F2_FLOOR_Y + 22, SH_Z1 - 9 + slant, PAL.brassRiveted, MAT_BRASS);
  }
  fillBox(g, SH_CX - 6, F2_FLOOR_Y + 11, SH_Z1 - 8, SH_CX + 6, F2_FLOOR_Y + 14, SH_Z1 - 6, PAL.runeCyan, MAT_RUNE);

  // 9. Four Copperanvil Railway Banners & Flagpole Wind Pennants (RGB <= 0xf0, 0.00 pin gap, 0 sanitizer edits)
  // Two solid-pier crimson banners on South 1F stepped piers (x = 62, 126 at SH_Z1 = 102, below 2F cantilever!)
  const banWVox = 8; // 0.50m
  const banHVox = 20; // 1.25m
  const banW = r4(banWVox * VS);
  const banH = r4(banHVox * VS);
  const banRodY = 60; // bottom at y = 40 (well clear of ground and 2F cantilever brackets at y = 64..72)
  const outD = 4; // clears steppedPier (d = +4)
  for (const [bId, uC, phase] of [
    ['south_portal_west_rail_banner', 62, 0.2],
    ['south_portal_east_rail_banner', 126, 1.7],
  ]) {
    addBannerMount(g, 'front', SH_Z1, uC, banRodY, 4, outD, banWVox);
    clothSpecs.push({
      id: bId,
      pos: [uC + 0.5, banRodY - banHVox * 0.5, SH_Z1 + 0.5 + (outD + 1.5)],
      rotation: [0, 0, 0],
      size: [banW, banH],
      tint: PAL.bannerCrimson,
      pin: 'top',
      amplitude: 0.055,
      phase,
    });
  }

  // West 2F cabin amber warning flagpole pennant (`pin: 'left'`, `kind: 'bunting'`, projecting -X)
  const wPoleX = SH_X0 - 7; // 17
  const wPoleZ = 60;
  fillBox(g, wPoleX, 88, wPoleZ, SH_X0 - 4, 89, wPoleZ + 1, PAL.darkIron, MAT_IRON);
  fillBox(g, wPoleX, 105, wPoleZ, SH_X0 - 4, 106, wPoleZ + 1, PAL.darkIron, MAT_IRON);
  fillBox(g, wPoleX, 88, wPoleZ, wPoleX + 1, 108, wPoleZ + 1, PAL.darkIron, MAT_IRON);
  // 1x1x1 brass halyard rings on -X outer face (`wPoleX - 1`) at t = -0.4, 0, +0.4
  for (const ry of [95, 98, 101]) {
    fillBox(g, wPoleX - 1, ry, wPoleZ, wPoleX - 1, ry, wPoleZ, PAL.brassBright, MAT_BRASS);
  }
  const penWVox = 12; // 0.75m
  const penHVox = 7; // 0.4375m
  clothSpecs.push({
    id: 'west_cabin_warning_pennant',
    kind: 'bunting',
    pos: [wPoleX - 1.0 - penWVox * 0.5, 98.5, wPoleZ + 0.5],
    rotation: [0, Math.PI, 0],
    size: [r4(penWVox * VS), r4(penHVox * VS)],
    tint: PAL.bannerAmber,
    pin: 'left',
    amplitude: 0.08,
    phase: 2.9,
  });

  // East signal tower crimson wind flagpole pennant (`pin: 'left'`, `kind: 'bunting'`, projecting +X)
  const ePoleX = SIG_CX + SIG_R + 2; // 162
  const ePoleZ = SIG_CZ;
  fillBox(g, SIG_CX + SIG_R - 2, 166, ePoleZ, ePoleX + 1, 167, ePoleZ + 1, PAL.darkIron, MAT_IRON);
  fillBox(g, SIG_CX + SIG_R - 4, 179, ePoleZ, ePoleX + 1, 180, ePoleZ + 1, PAL.darkIron, MAT_IRON);
  fillBox(g, ePoleX, 166, ePoleZ, ePoleX + 1, 182, ePoleZ + 1, PAL.darkIron, MAT_IRON);
  for (const ry of [170, 173, 176]) {
    fillBox(g, ePoleX + 2, ry, ePoleZ, ePoleX + 2, ry, ePoleZ, PAL.brassBright, MAT_BRASS);
  }
  clothSpecs.push({
    id: 'east_signal_tower_wind_pennant',
    kind: 'bunting',
    pos: [ePoleX + 3.0 + penWVox * 0.5, 173.5, ePoleZ + 0.5],
    rotation: [0, 0, 0],
    size: [r4(penWVox * VS), r4(penHVox * VS)],
    tint: PAL.bannerCrimson,
    pin: 'left',
    amplitude: 0.085,
    phase: 4.1,
  });
}

/* ============================================================================
 * Three Separable Canonical-Material Kinetic Submeshes
 * ========================================================================== */

function buildTurntableBridgeSubGrid() {
  // Rotating cast-iron & copper bridge girder + steel rails + docked riveted ore minecart (`61 x 19 x 19`)
  const sg = new VoxelCraftGrid(61, 19, 19, { voxelSizeMeters: VS });
  const cx = 30;
  const cz = 9;
  const castIronXZ = orthoPaint('metal', PAL.castIron, 'xz', 4, 4);
  const copperXZ = orthoPaint('metal', PAL.copperBand, 'xz', 4, 4);
  const cartMetalXY = orthoPaint('metal', PAL.castIron, 'xy', 4, 4);
  const oreStoneXZ = orthoPaint('ashlar', PAL.ashlarWarm, 'xz', 4, 4);
  // Bridge girder deck (y = 0..2)
  sg.box(0, 0, 1, 60, 2, 17, castIronXZ, MAT_IRON);
  sg.box(0, 2, 0, 60, 4, 1, copperXZ, MAT_BRASS);
  sg.box(0, 2, 17, 60, 4, 18, copperXZ, MAT_BRASS);
  // Steel bridge rails
  sg.box(0, 3, cz - 5, 60, 4, cz - 4, PAL.steelBright, MAT_METAL);
  sg.box(0, 3, cz + 4, 60, 4, cz + 5, PAL.steelBright, MAT_METAL);
  // Docked riveted iron ore minecart resting on turntable rails
  sg.box(cx - 12, 5, cz - 5, cx - 9, 7, cz - 4, PAL.darkIron, MAT_IRON);
  sg.box(cx + 9, 5, cz - 5, cx + 12, 7, cz - 4, PAL.darkIron, MAT_IRON);
  sg.box(cx - 12, 5, cz + 4, cx - 9, 7, cz + 5, PAL.darkIron, MAT_IRON);
  sg.box(cx + 9, 5, cz + 4, cx + 12, 7, cz + 5, PAL.darkIron, MAT_IRON);
  sg.box(cx - 14, 7, cz - 7, cx + 14, 16, cz + 7, cartMetalXY, MAT_METAL);
  sg.clearBox(cx - 12, 9, cz - 5, cx + 12, 17, cz + 5);
  // Quartz & glowing copper ore heap inside minecart
  sg.box(cx - 10, 9, cz - 4, cx + 10, 15, cz + 4, oreStoneXZ, MAT_STONE);
  sg.box(cx - 6, 15, cz - 2, cx + 6, 18, cz + 2, PAL.slagEmber, MAT_LAMP);
  return sg;
}

function buildThrowLeverSubGrid() {
  const sg = new VoxelCraftGrid(9, 26, 9, { voxelSizeMeters: VS });
  sg.box(2, 0, 2, 6, 3, 6, PAL.darkIron, MAT_IRON);
  sg.box(1, 1, 3, 7, 2, 5, PAL.brassRiveted, MAT_BRASS);
  sg.box(3, 3, 3, 5, 19, 5, PAL.castIron, MAT_METAL);
  sg.box(1, 10, 2, 7, 15, 6, PAL.bannerCrimson, MAT_METAL);
  sg.box(2, 19, 2, 6, 25, 6, PAL.brassBright, MAT_BRASS);
  return sg;
}

function buildSemaphoreArmSubGrid() {
  const sg = new VoxelCraftGrid(20, 6, 4, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 3, 5, 3, PAL.darkIron, MAT_IRON);
  sg.box(1, 1, 0, 2, 4, 3, PAL.brassRiveted, MAT_BRASS);
  sg.box(3, 1, 1, 19, 4, 2, PAL.bannerCrimson, MAT_METAL);
  sg.box(12, 2, 1, 15, 3, 2, PAL.amberLens, MAT_LAMP);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, rootOcc, voxelOffset, pivotMeters, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const [ox, oy, oz] = voxelOffset;
  const dx = r4((ox + subOcc.cx - rootOcc.cx) * VS);
  const dy = r4((oy + subOcc.minVY - rootOcc.minVY) * VS + ORIGIN_Y);
  const dz = r4((oz + subOcc.cz - rootOcc.cz) * VS);

  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + dx);
      buf.bounds.min.y = r4(buf.bounds.min.y + dy);
      buf.bounds.min.z = r4(buf.bounds.min.z + dz);
      buf.bounds.max.x = r4(buf.bounds.max.x + dx);
      buf.bounds.max.y = r4(buf.bounds.max.y + dy);
      buf.bounds.max.z = r4(buf.bounds.max.z + dz);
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
    userData: { kineticNode: nodeName, pivot: pivotMeters },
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

/* ============================================================================
 * Main 2-Arg RoomKit Builder (`_buildRoomKitBase(idArg, ctx)`)
 * ========================================================================== */

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = grid(W, H, D, VS);
  const P = buildPainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildSwitchhouseVoxels(g, P, glassSpecs, clothSpecs);

  // Final safety re-clear on South portal, chimney flue & dry sump trough
  clearBox(g, SH_CX - 16, DECK_Y + 1, SH_Z1 - 8, SH_CX + 16, 68, SH_Z1 + 8);
  clearBox(g, FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);
  clearBox(g, BASIN_X0 + 3, BASIN_FLOOR_Y + 1, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_RIM_Y + 4, BASIN_Z1 - 3);

  const occ = measureOccupiedBounds(g);
  const local = (vx, vy, vz) =>
    Object.freeze([
      r4((vx - occ.cx) * VS),
      r4((vy - occ.minVY) * VS + ORIGIN_Y),
      r4((vz - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : gs.face === 'left' ? -Math.PI * 0.5 : 0;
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
    clothSpecs.map((cs) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: cs.phase,
      };
      if (cs.kind) part.kind = cs.kind;
      return Object.freeze(part);
    }),
  );

  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const h = finish(idArg || entryId, g, finishCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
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
    fluidContainers,
  });

  // Single-shift vertex Y buffers & bounds by ORIGIN_Y (-1.0m)
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
      buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
    }
  }
  h.groundOffsetY = 0;
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;

  // Attach 3 separable canonical-material kinetic submeshes
  attachKineticChild(
    h,
    TURNTABLE_NODE,
    buildTurntableBridgeSubGrid(),
    occ,
    [TT_CX - 30, DECK_Y - 2, TT_CZ - 9],
    local(TT_CX + 0.5, DECK_Y - 1, TT_CZ + 0.5),
    effectiveCtx,
  );
  attachKineticChild(
    h,
    LEVER_NODE,
    buildThrowLeverSubGrid(),
    occ,
    [LEVER_X - 4, LEVER_Y, LEVER_Z - 4],
    local(LEVER_X + 0.5, LEVER_Y, LEVER_Z + 0.5),
    effectiveCtx,
  );
  attachKineticChild(
    h,
    SEMAPHORE_NODE,
    buildSemaphoreArmSubGrid(),
    occ,
    [SEM_X, SEM_Y - 2, SEM_Z - 1],
    local(SEM_X, SEM_Y, SEM_Z + 0.5),
    effectiveCtx,
  );

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.glassPanes = glassPanes;
  h.clothParts = clothParts;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  h.paletteAccentHex = shadeColorHex(PAL.copperBand, 0.94);
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.5625, 11.8125, 10.3125], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.2477, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: -1.9266, z: 0, hx: 2.0872, hz: 3.9188, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_pantry_store', floorId: 0, kind: 'storage', x: 2.1272, z: 0, hx: 1.8866, hz: 3.9188, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_hearth_hall', to: 'f0_pantry_store', points: [[-0.883, 0, 0], [1.1839, 0, 0]] },
      ],
      targets: [
        { id: 'target_f0_hearth_hall', kind: 'room', at: [-1.9266, 0, 0] },
        { id: 'target_f0_pantry_store', kind: 'room', at: [2.1272, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_hearth_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: -2.2477, z: 0, hx: 1.7661, hz: 3.9188, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_pantry_store', floorId: 0, kind: 'storage', x: 1.8061, z: 0, hx: 2.2078, hz: 3.9188, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_hearth_hall', to: 'f0_pantry_store', points: [[-1.3647, 0, 0], [0.7022, 0, 0]] },
      ],
      targets: [
        { id: 'target_f0_hearth_hall', kind: 'room', at: [-2.2477, 0, 0] },
        { id: 'target_f0_pantry_store', kind: 'room', at: [1.8061, 0, 0] },
      ],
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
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
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  build,
  buildVisual,
});
