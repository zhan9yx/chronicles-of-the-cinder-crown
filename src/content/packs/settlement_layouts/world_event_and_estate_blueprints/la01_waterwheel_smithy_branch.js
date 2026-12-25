/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_waterwheel_smithy_branch.js
 * Unified Single Gold Version (Batch L2-Arch #52) — Waterwheel Smithy Branch:
 * `c9_blp_waterwheel_smithy_branch` (水车铁匠铺分号 / Waterwheel Smithy Branch).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero node-name material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `iron`, `forged_metal`, `brass`,
 *   `emissive_lamp`).
 * - True separable canonical-material kinetic child group `'smithy_waterwheel'` (`mode: 'rotate'`,
 *   omitting `amplitude`, built in compact `VoxelCraftGrid(15, 47, 47)` on `iron`/`timber`/`brass`
 *   with exact integer voxel offset to `ctx.inspectGrid()` and single `root` capture).
 * - Watertight DRY closed-shell hydropower & forge basins (`0` static water voxels): sunken stone
 *   wheel pit (`waterwheel_pit`), stone tailrace channel (`tailrace_channel`), and interior carved
 *   granite quench trough (`smithy_quench_trough`) co-exported via `fluidContainers[]`, plus
 *   elevated timber-and-iron headrace flume spout (`fluidSources[]`) and `hydroRotors[]`.
 * - Wet-vs-Hot surface storytelling: cool slate-teal damp ashlar & mossy splash-stain bands on
 *   the West hydropower flank vs. russet refractory brick (`tile`) & charcoal soot gradients on
 *   the East/Northeast forge zones, painted via orthogonal face-tangent brushes (`0` flat boxes).
 * - Continuous solid-cribbed even-aligned 25-step oak staircase (`rise = 2, run = 3, width = 18`,
 *   inset 16 vox inboard of East wall) linking 1F forge hall to 2F gallery cleanly at LOD0 & LOD1.
 * - Zero occluded glass across all 15 through-wall windows & dormers (`+0.5 + sign * d` center
 *   offset, mullions strictly separated from recessed panes), zero floating/shifted/declipped cloth
 *   on 2 solid-pier guild banners (`1x1x1` brass pin collars, `0.00` gap, RGB `<= 0xf0`).
 * - Slope-ready `0.875m` foundation (`GRADE = 14`, `ORIGIN_Y = -0.875m`, single-shift guard),
 *   reconciled 6-socket / 6-port union (`la01 + p4b`), `storageProfile` (`slots: 12`), `roomKit`,
 *   and frozen 10-field `frontageSpec` exposed on all 5 required sites (not on `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, strand, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_blp_waterwheel_smithy_branch';
export const entryId = id;
const ID = entryId;

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded stone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const WHEEL_NODE = 'smithy_waterwheel';

const PLAN_A = 62;
const PLAN_B = 206;
const PLAN_C = 26;
const PLAN_D = 150;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) * 0.5); // 134
const PLATE = 110;
const TREADS = 25;
const STAIR_RISE = 2;
const STAIR_RUN = 3;
const STAIR_WIDTH = 18;
const FLOOR2_TOP = GRADE - 1 + TREADS * STAIR_RISE; // 63 (standing surface y = 64 -> +3.125m)
const RISE = 38;
const OVER = 5;

const WY = GRADE + 30; // 44 (waterwheel center Y)
const WZ = 86; // waterwheel center Z
const WR = 23; // outer paddle tip radius = 23 cells (1.4375m)
const FLUME_BOT_Y = WY + WR + 6; // 73

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center: X = 14..218 (205 vox -> cx = 116.5), Z = 14..164 (151 vox -> cz = 89.5)
const NOM_CX = 116.5;
const NOM_CZ = 89.5;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const STORY1_M = r4((FLOOR2_TOP + 1 - GRADE) * VS); // 3.125m
const STORY2_M = r4((PLATE - FLOOR2_TOP - 1) * VS); // 2.875m

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
  voxelSizeMeters: VS,
});

// Pure-data watertight DRY closed-shell wheel pit, tailrace & quench trough (ZERO static water voxels)
// Omit raw uncropped `boundsVoxels` so multi-grid `mergeCapturedGrids()` resolves world-space `centerMeters` + `rimY` cleanly!
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'waterwheel_pit',
    kind: 'stone_wheel_pit',
    fluidKind: 'water',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 2450,
    rimY: nomY(GRADE + 5),
    spillRimY: nomY(GRADE + 5),
    centerMeters: Object.freeze([nomX(39), nomY(12), nomZ(86)]),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'waterwheel_pit_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: nomX(39), y: nomY(GRADE + 5), z: nomZ(86) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.65,
      }),
    ]),
  }),
  Object.freeze({
    id: 'tailrace_channel',
    kind: 'stone_tailrace',
    fluidKind: 'water',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 920,
    rimY: nomY(GRADE + 5),
    spillRimY: nomY(GRADE + 5),
    centerMeters: Object.freeze([nomX(39), nomY(13), nomZ(129)]),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'tailrace_channel_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: nomX(39), y: nomY(GRADE + 5), z: nomZ(129) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.42,
      }),
    ]),
  }),
  Object.freeze({
    id: 'smithy_quench_trough',
    kind: 'quench_trough',
    fluidKind: 'water',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 220,
    rimY: nomY(GRADE + 9),
    spillRimY: nomY(GRADE + 9),
    centerMeters: Object.freeze([nomX(156), nomY(GRADE + 5), nomZ(67)]),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'smithy_quench_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: nomX(156), y: nomY(GRADE + 9), z: nomZ(67) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'headrace_flume_spout',
    kind: 'elevated_timber_flume',
    dryShell: true,
    fluidKind: 'water',
    targetContainerId: 'waterwheel_pit',
    boundsLocal: Object.freeze({
      min: Object.freeze([nomX(34), nomY(FLUME_BOT_Y + 2), nomZ(24)]),
      max: Object.freeze([nomX(44), nomY(FLUME_BOT_Y + 6), nomZ(84)]),
    }),
    dischargePoint: Object.freeze([nomX(39.5), nomY(FLUME_BOT_Y + 2), nomZ(84.5)]),
    flowDirection: Object.freeze([0, -0.35, 1]),
  }),
]);

export const hydroRotors = Object.freeze([
  Object.freeze({
    id: WHEEL_NODE,
    node: WHEEL_NODE,
    kind: 'overshot_waterwheel',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(39.5), nomY(WY + 0.5), nomZ(WZ + 0.5)]),
    radiusMeters: r4(WR * VS),
    nominalAngularSpeed: 0.78,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.8125,
  depthM: 9.4375,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.8125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'guild_smithy_porch_and_anvil_signpost_facade',
      planeCoordM: 4.7188,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.8125,
      flushFace: false,
      cornerType: 'wet_ashlar_and_refractory_brick_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'refractory_chimney_and_coal_delivery_facade',
      planeCoordM: -4.7188,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.8125,
      flushFace: false,
      cornerType: 'wet_ashlar_and_refractory_brick_quoin',
    }),
    Object.freeze({
      side: 'left',
      kind: 'aqueduct_flume_and_overshot_waterwheel_millrace',
      planeCoordM: -6.4063,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.4375,
      flushFace: false,
      cornerType: 'mossy_cut_stone_bearing_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'bellows_louvers_and_quench_steam_canopy_facade',
      planeCoordM: 6.4063,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.4375,
      flushFace: false,
      cornerType: 'refractory_brick_forge_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r3(30 * VS),
      clearHeightM: r3(45 * VS),
      localPos: Object.freeze([nomX(PLAN_MID), 0, nomZ(PLAN_D)]),
    }),
    Object.freeze({
      socketId: 'sock_smithy_main_entry',
      kind: 'guild_entry',
      side: 'front',
      clearWidthM: r3(30 * VS),
      clearHeightM: r3(45 * VS),
      localPos: Object.freeze([nomX(PLAN_MID), 0, nomZ(PLAN_D + 6)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-6.4063, -4.7188]),
    Object.freeze([6.4063, -4.7188]),
    Object.freeze([6.4063, 4.7188]),
    Object.freeze([-6.4063, 4.7188]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'wet_millrace', materialKey: MAT_ASHLAR, surfaceKit: 'copperanvil_wet_aqueduct_ashlar' }),
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'damp_and_dry_smithy_plinth' }),
    Object.freeze({ zone: 'walls', materialKey: MAT_PLASTER, surfaceKit: 'soot_patina_smithy_plaster' }),
    Object.freeze({ zone: 'hot_forge_chimney', materialKey: MAT_TILE, surfaceKit: 'refractory_kiln_brick_soot' }),
    Object.freeze({ zone: 'frame_and_wheel', materialKey: MAT_TIMBER, surfaceKit: 'waterwheel_oak_and_forge_timber' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_overshot_waterwheel', kind: 'hydro_rotor', side: 'left', localPos: Object.freeze([nomX(39.5), nomY(WY + 0.5), nomZ(WZ + 0.5)]) }),
    Object.freeze({ id: 'fix_headrace_flume_spout', kind: 'fluid_source', side: 'left', localPos: Object.freeze([nomX(39.5), nomY(FLUME_BOT_Y + 2), nomZ(84.5)]) }),
    Object.freeze({ id: 'fix_quench_trough', kind: 'fluid_container', side: 'interior', localPos: Object.freeze([nomX(156), nomY(GRADE + 9), nomZ(67)]) }),
    Object.freeze({ id: 'fix_forge_chimney_crown', kind: 'hearth_flue', side: 'rear', localPos: Object.freeze([nomX(178), nomY(164), nomZ(23)]) }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'commonwealth_copperanvil',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: WHEEL_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(39.5), nomY(WY + 0.5), nomZ(WZ + 0.5)]),
    speed: 0.78,
  }),
]);

// Reconciled 6-socket / 6-port union (la01 + p4b) with exact storageProfile.slots parity (12)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_smithy_main_entry',
    kind: 'door',
    role: 'enter_waterwheel_smithy',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.3 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.6 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_smithy_anvil_forge',
    kind: 'station',
    role: 'forge_and_temper_steel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0, z: 0.8 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0, z: -0.5 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0, z: 1.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.3453, y: 0, z: 0.0422 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.3453, y: 0, z: -0.7078 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.3453, y: 0, z: 0.0422 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3453, y: 0, z: -0.1494 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3453, y: 0, z: -0.8494 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3453, y: 0, z: -0.1494 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([12.8125, 9.4375]),
  heightM: 10.5,
  storageProfile: Object.freeze({
    slots: 12,
    accepts: Object.freeze(['goods', 'supplies']),
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'smithy_main_door',
      kind: 'door',
      socket: 'sock_smithy_main_entry',
      at: Object.freeze([0, 0, 3.5]),
    }),
    Object.freeze({
      id: 'smithy_forge_station',
      kind: 'station',
      domain: 'smithing',
      socket: 'sock_smithy_anvil_forge',
      at: Object.freeze([1.5, 0, -0.5]),
    }),
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([0, 0, 4.2]),
    }),
    Object.freeze({
      id: 'primary_work_station',
      kind: 'station',
      domain: 'smithing',
      socket: 'sock_primary_work_station',
      at: Object.freeze([-1.3453, 0, -0.7078]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      at: Object.freeze([1.3453, 0, -0.8494]),
      accepts: Object.freeze(['goods', 'supplies']),
      slots: 12,
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([0, 1.4, 0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ID,
  name: '水车铁匠铺分号',
  nameZh: '水车铁匠铺分号',
  nameEn: 'Waterwheel Smithy Branch',
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([14, 14]),
  span: Object.freeze([205, 168, 151]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  voxelSizeMeters: VS,
  doorW: 30 / 16,
  doorH: 45 / 16,
  facadePlan,
  frontageSpec,
});

function orthoPaint(kind, hex, plane, opts = {}) {
  const step = opts.step ?? 2;
  const qNorm = opts.quantizeNormal ?? 4;
  const fn = paint(kind, hex, { plane, ...opts });
  return (x, y, z) => {
    const qx = plane === 'zy' ? Math.floor(x / qNorm) * qNorm : Math.floor(x / step) * step;
    const qy = plane === 'xz' ? Math.floor(y / qNorm) * qNorm : Math.floor(y / step) * step;
    const qz = plane === 'xy' ? Math.floor(z / qNorm) * qNorm : Math.floor(z / step) * step;
    return fn(qx, qy, qz);
  };
}

function makeSmithyMaterials() {
  const dryPlinthXY = orthoPaint('ashlar', 0x4d4946, 'xy', { courseH: 6, blockW: 14, step: 2 });
  const dryWainscotXY = orthoPaint('ashlar', 0x69615a, 'xy', { courseH: 6, blockW: 14, step: 2 });
  const dryWallXY = orthoPaint('plaster', 0xcbbca7, 'xy', { step: 2, variance: 0.065 });
  const dryWallZY = orthoPaint('plaster', 0xcbbca7, 'zy', { step: 2, variance: 0.065 });
  const dryQuoinXY = orthoPaint('ashlar', 0x857a6f, 'xy', { courseH: 6, blockW: 12, step: 2 });

  const wetPlinthXY = orthoPaint('ashlar', 0x333f42, 'xy', { courseH: 6, blockW: 14, step: 2 });
  const wetMossZY = orthoPaint('ashlar', 0x2d463c, 'zy', { courseH: 6, blockW: 12, step: 2 });
  const wetSplashZY = orthoPaint('ashlar', 0x3d5154, 'zy', { courseH: 6, blockW: 12, step: 2 });
  const wetAshlarZY = orthoPaint('ashlar', 0x7c8b8f, 'zy', { courseH: 6, blockW: 14, step: 2 });
  const wetTrimZY = orthoPaint('ashlar', 0x93a1a4, 'zy', { courseH: 6, blockW: 12, step: 2 });

  const fireBrickXY = orthoPaint('ashlar', 0x91402b, 'xy', { courseH: 4, blockW: 10, step: 2 });
  const darkBrickXY = orthoPaint('ashlar', 0x6b2e20, 'xy', { courseH: 4, blockW: 10, step: 2 });
  const sootCoreXY = orthoPaint('plaster', 0x252221, 'xy', { step: 2, variance: 0.05 });
  const sootMidXY = orthoPaint('plaster', 0x403936, 'xy', { step: 2, variance: 0.05 });
  const scorchedWallXY = orthoPaint('plaster', 0xa6917d, 'xy', { step: 2, variance: 0.06 });
  const roofSlateXY = orthoPaint('tile', 0x38414a, 'xy', { courseH: 5, blockW: 12, step: 2 });

  const sootSources = [
    { cx: 178, cy: 158, cz: 23, rx: 22, ry: 26, rz: 18 },
    { cx: 178, cy: 64, cz: 18, rx: 20, ry: 34, rz: 14 },
    { cx: 207, cy: 52, cz: 46, rx: 14, ry: 24, rz: 16 },
    { cx: 207, cy: 52, cz: 78, rx: 14, ry: 22, rz: 16 },
    { cx: 212, cy: 70, cz: 122, rx: 14, ry: 20, rz: 16 },
    { cx: 128, cy: 56, cz: 24, rx: 18, ry: 18, rz: 12 },
  ];

  function sootLevel(x, y, z) {
    const qx = Math.floor(x / 6) * 6 + 3;
    const qy = Math.floor(y / 6) * 6 + 3;
    const qz = Math.floor(z / 6) * 6 + 3;
    let best = 0;
    for (let i = 0; i < sootSources.length; i += 1) {
      const s = sootSources[i];
      if (qy < s.cy - 10) continue;
      const dx = (qx - s.cx) / s.rx;
      const dy = (qy - s.cy) / s.ry;
      const dz = (qz - s.cz) / s.rz;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < 1.0) {
        const v = 1.0 - d2;
        if (v > best) best = v;
      }
    }
    return best;
  }

  function wetLevel(x, y, z) {
    if (x > 96) return 0;
    const qx = Math.floor(x / 6) * 6 + 3;
    const qy = Math.floor(y / 6) * 6 + 3;
    const qz = Math.floor(z / 6) * 6 + 3;
    const dWheel = Math.hypot((qx - 44) / 26, (qy - 34) / 34, (qz - 86) / 38);
    const dFlume = qx <= 66 && qz >= 24 && qz <= 88 && qy <= 76
      ? Math.hypot((qx - 46) / 22, Math.max(0, qy - 52) / 28)
      : 2;
    const dTail = qx <= 68 && qz >= 86 && qz <= 146 && qy <= 34
      ? Math.hypot((qx - 48) / 22, Math.max(0, qy - 18) / 18)
      : 2;
    const m = Math.min(dWheel, dFlume, dTail);
    return m < 1.0 ? 1.0 - m : 0;
  }

  return {
    plinth: (x, y, z) => (x < 98 ? wetPlinthXY(x, y, z) : dryPlinthXY(x, y, z)),
    wainscot: (x, y, z) => {
      const w = wetLevel(x, y, z);
      if (w > 0.42) return wetMossZY(x, y, z);
      if (w > 0.12 || x < 84) return wetSplashZY(x, y, z);
      const s = sootLevel(x, y, z);
      if (s > 0.48) return sootCoreXY(x, y, z);
      if (s > 0.18) return sootMidXY(x, y, z);
      return x > 162 && z < 98 ? darkBrickXY(x, y, z) : dryWainscotXY(x, y, z);
    },
    wallXY: (x, y, z) => {
      const w = wetLevel(x, y, z);
      if (w > 0.45) return wetMossZY(x, y, z);
      if (w > 0.16) return wetSplashZY(x, y, z);
      const s = sootLevel(x, y, z);
      if (s > 0.52) return sootCoreXY(x, y, z);
      if (s > 0.22) return sootMidXY(x, y, z);
      if (x >= 164 && z <= 96 && y <= GRADE + 52) return scorchedWallXY(x, y, z);
      return dryWallXY(x, y, z);
    },
    wallZY: (x, y, z) => {
      const w = wetLevel(x, y, z);
      if (w > 0.45) return wetMossZY(x, y, z);
      if (w > 0.16) return wetSplashZY(x, y, z);
      if (x <= PLAN_A + 5) return wetAshlarZY(x, y, z);
      const s = sootLevel(x, y, z);
      if (s > 0.52) return sootCoreXY(x, y, z);
      if (s > 0.22) return sootMidXY(x, y, z);
      if (x >= 164 && z <= 96 && y <= GRADE + 52) return scorchedWallXY(x, y, z);
      return dryWallZY(x, y, z);
    },
    quoin: (x, y, z) => {
      const w = wetLevel(x, y, z);
      if (w > 0.4) return wetSplashZY(x, y, z);
      if (x <= PLAN_A + 8) return wetTrimZY(x, y, z);
      const s = sootLevel(x, y, z);
      if (s > 0.45) return sootMidXY(x, y, z);
      return dryQuoinXY(x, y, z);
    },
    wetStone: wetAshlarZY,
    wetTrim: wetTrimZY,
    wetMoss: wetMossZY,
    wetSplash: wetSplashZY,
    wetPlinth: wetPlinthXY,
    brick: (x, y, z) => {
      const s = sootLevel(x, y, z);
      if (s > 0.52) return sootCoreXY(x, y, z);
      if (s > 0.22) return sootMidXY(x, y, z);
      return fireBrickXY(x, y, z);
    },
    fireBrick: fireBrickXY,
    darkBrick: darkBrickXY,
    sootCore: sootCoreXY,
    sootMid: sootMidXY,
    timber: orthoPaint('timber', 0x432d1f, 'xy', { step: 2 }),
    timberZY: orthoPaint('timber', 0x432d1f, 'zy', { step: 2 }),
    wetTimber: orthoPaint('timber', 0x363d3b, 'zy', { step: 2 }),
    plank: orthoPaint('timber', 0x845b3a, 'xz', { step: 2 }),
    wheelOak: orthoPaint('timber', 0x6e4c30, 'zy', { step: 2 }),
    wheelRim: orthoPaint('timber', 0x4b3321, 'zy', { step: 2 }),
    floor1: orthoPaint('ashlar', 0x5e5650, 'xz', { blockW: 10, blockD: 10, step: 2 }),
    floor2: orthoPaint('timber', 0x785336, 'xz', { step: 2 }),
    cobble: orthoPaint('ashlar', 0x5c5752, 'xz', { blockW: 10, blockD: 10, step: 2 }),
    shutter: orthoPaint('timber', 0x593a27, 'xy', { step: 2 }),
    shutterZY: orthoPaint('timber', 0x593a27, 'zy', { step: 2 }),
    roof: (x, y, z) => {
      const s = sootLevel(x, y, z);
      if (s > 0.35) return sootCoreXY(x, y, z);
      if (s > 0.14) return sootMidXY(x, y, z);
      return roofSlateXY(x, y, z);
    },
    roofAlt: orthoPaint('tile', 0x7a4936, 'xy', { courseH: 4, blockW: 10, step: 2 }),
    iron: orthoPaint('metal', 0x363c44, 'xy', { step: 2 }),
    darkIron: orthoPaint('metal', 0x262a30, 'xy', { step: 2 }),
    brass: orthoPaint('metal', 0xc49644, 'xy', { step: 2 }),
    ember: 0xff6224,
    lanternGlow: 0xffcf73,
    rawTrimWet: 0x8fa0a3,
    rawStoneWet: 0x738387,
    rawTrimDry: 0x9c8e7e,
    rawStoneDry: 0x827669,
    rawBrick: 0x8e3f2b,
    rawBrickDark: 0x5c271b,
    rawBrickKey: 0xa8553b,
    bannerRed: 0x8f2d24, // RGB <= 0xf0
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_STONE) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, colFn, mat);
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (ax > bx || ay > by || az > bz) return;
  g.clearBox(ax, ay, az, bx, by, bz);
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

function roofHeightAt(x, z, x0, x1, z0, z1, plate, rise) {
  const cz = (z0 + z1) * 0.5;
  const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
  return plate + 2 + Math.round(rise * Math.max(0, 1 - v) + 2 * Math.pow(v, 4));
}

function sculptPitchedRoof(g, { x0, x1, z0, z1, plate, rise, over, cover, gableWall, timber }) {
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = roofHeightAt(x, z, x0, x1, z0, z1, plate, rise);
      const low = Math.min(
        h - 2,
        roofHeightAt(x - 1, z, x0, x1, z0, z1, plate, rise),
        roofHeightAt(x, z - 1, x0, x1, z0, z1, plate, rise),
      );
      const inPlan = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      const edge = inPlan && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        for (let y = Math.min(plate - 2, low); y <= Math.max(plate + 1, low); y += 1) {
          g.set(x, y, z, gableWall(x, y, z), MAT_PLASTER);
        }
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, cover(x, y, z), MAT_TILE);
      }
    }
  }
  for (let z = z0; z <= z1; z += 1) {
    const h = roofHeightAt(x0, z, x0, x1, z0, z1, plate, rise);
    fillBox(g, x0, plate, z, x0 + 3, h - 1, z, gableWall, MAT_PLASTER);
    fillBox(g, x1 - 3, plate, z, x1, h - 1, z, gableWall, MAT_PLASTER);
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    const h = roofHeightAt(x0 - over, z, x0, x1, z0, z1, plate, rise);
    fillBox(g, x0 - over, h - 2, z, x0 - over + 1, h + 1, z, timber, MAT_TIMBER);
    fillBox(g, x1 + over - 1, h - 2, z, x1 + over, h + 1, z, timber, MAT_TIMBER);
  }
  const cz = Math.round((z0 + z1) * 0.5);
  const ridgeTop = plate + 2 + rise;
  fillBox(g, x0 - over, ridgeTop - 1, cz - 1, x1 + over, ridgeTop + 1, cz + 1, timber, MAT_TIMBER);
}

/**
 * Through-wall open window on North/South wall with zero-occlusion glazing:
 * - Outer mullions strictly at d = -1..0 (`zWall` / `zWall - dirZ`)
 * - Cleared air reveal strictly through d = -5..+2
 * - Translucent glass pane at `zWall + 0.5 + dirZ * (-3.0)` strictly below arch crown
 */
function carveOpenWindowZ(g, wx, wy, zWall, dirZ, halfW, height, m, panes, opts = {}) {
  const zFace1 = zWall + dirZ;
  const zFace2 = zWall + dirZ * 2;
  const zFace3 = zWall + dirZ * 3;
  const zMull = zWall - dirZ;
  const zInner = zWall - dirZ * 5;
  const frameFn = opts.frameFn || m.timber;
  const sillFn = opts.sillFn || m.quoin;
  const sillMat = opts.sillMat || MAT_ASHLAR;
  const hoodFn = opts.hoodFn || m.quoin;
  const hoodMat = opts.hoodMat || MAT_ASHLAR;

  // 1. Sill, jambs, hood & shutters FIRST
  fillBox(g, wx - halfW - 3, wy - 2, Math.min(zInner, zFace3), wx + halfW + 3, wy - 1, Math.max(zInner, zFace3), sillFn, sillMat);
  for (const s of [-1, 1]) {
    const cx = wx + s * (halfW - 1);
    fillBox(g, cx - 1, wy - 4, Math.min(zFace1, zFace2), cx + 1, wy - 3, Math.max(zFace1, zFace2), frameFn, MAT_TIMBER);
    const jx = wx + s * (halfW + 1);
    fillBox(g, jx, wy, Math.min(zWall, zFace2), jx, wy + height + 1, Math.max(zWall, zFace2), frameFn, MAT_TIMBER);
    if (opts.shutters !== false) {
      const sx0 = Math.min(wx + s * (halfW + 2), wx + s * (halfW + 5));
      const sx1 = Math.max(wx + s * (halfW + 2), wx + s * (halfW + 5));
      fillBox(g, sx0, wy, Math.min(zFace1, zFace2), sx1, wy + height - 1, Math.max(zFace1, zFace2), m.shutter, MAT_TIMBER);
    }
  }
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const arch = Math.round((dx * dx) / Math.max(4, halfW * 2.0));
    const topY = wy + height - arch;
    fillBox(g, wx + dx, topY + 1, Math.min(zWall, zFace2), wx + dx, topY + 3, Math.max(zWall, zFace2), hoodFn, hoodMat);
  }

  // 2. Carve unobstructed reveal strictly AFTER frame (d = -5..+2)
  const archDrop = Math.round((halfW * halfW) / Math.max(4, halfW * 2.0));
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const arch = Math.round((dx * dx) / Math.max(4, halfW * 2.0));
    const topY = wy + height - arch;
    clearRegion(g, wx + dx, wy, Math.min(zInner, zFace2), wx + dx, topY, Math.max(zInner, zFace2));
  }

  // 3. Exterior mullions strictly at d = -1..0 (clear of glass at d = -3.0!)
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const arch = Math.round((dx * dx) / Math.max(4, halfW * 2.0));
    const topY = wy + height - arch;
    if (dx === 0 || (halfW >= 8 && Math.abs(dx) === 5)) {
      fillBox(g, wx + dx, wy, Math.min(zMull, zWall), wx + dx, topY, Math.max(zMull, zWall), frameFn, MAT_TIMBER);
    }
  }
  const barY = wy + Math.floor(height * 0.52);
  fillBox(g, wx - halfW, barY, Math.min(zMull, zWall), wx + halfW, barY, Math.max(zMull, zWall), frameFn, MAT_TIMBER);

  // 4. Zero-occlusion glass pane strictly in empty air at d = -3.0 (+0.5 center offset), below arch spring
  const clearH = Math.max(6, height - archDrop - 1);
  if (panes) {
    panes.push({
      gx: wx + 0.5,
      gy: wy + clearH * 0.5 + 0.5,
      gz: zWall + 0.5 + dirZ * -3.0,
      rot: [0, dirZ > 0 ? 0 : Math.PI, 0],
      size: [r3((halfW * 2 - 2) * VS), r3(clearH * VS)],
      tint: opts.tint ?? 0xd4ebf2,
    });
  }
}

function carveOpenWindowX(g, xWall, wy, wz, dirX, halfD, height, m, panes, opts = {}) {
  const xFace1 = xWall + dirX;
  const xFace2 = xWall + dirX * 2;
  const xFace3 = xWall + dirX * 3;
  const xMull = xWall - dirX;
  const xInner = xWall - dirX * 5;
  const frameFn = opts.frameFn || m.timberZY;
  const sillFn = opts.sillFn || m.quoin;
  const sillMat = opts.sillMat || MAT_ASHLAR;
  const hoodFn = opts.hoodFn || m.quoin;
  const hoodMat = opts.hoodMat || MAT_ASHLAR;

  fillBox(g, Math.min(xInner, xFace3), wy - 2, wz - halfD - 3, Math.max(xInner, xFace3), wy - 1, wz + halfD + 3, sillFn, sillMat);
  for (const s of [-1, 1]) {
    const cz = wz + s * (halfD - 1);
    fillBox(g, Math.min(xFace1, xFace2), wy - 4, cz - 1, Math.max(xFace1, xFace2), wy - 3, cz + 1, frameFn, MAT_TIMBER);
    const jz = wz + s * (halfD + 1);
    fillBox(g, Math.min(xWall, xFace2), wy, jz, Math.max(xWall, xFace2), wy + height + 1, jz, frameFn, MAT_TIMBER);
    if (opts.shutters !== false) {
      const sz0 = Math.min(wz + s * (halfD + 2), wz + s * (halfD + 5));
      const sz1 = Math.max(wz + s * (halfD + 2), wz + s * (halfD + 5));
      fillBox(g, Math.min(xFace1, xFace2), wy, sz0, Math.max(xFace1, xFace2), wy + height - 1, sz1, m.shutterZY, MAT_TIMBER);
    }
  }
  for (let dz = -halfD; dz <= halfD; dz += 1) {
    const arch = Math.round((dz * dz) / Math.max(4, halfD * 2.0));
    const topY = wy + height - arch;
    fillBox(g, Math.min(xWall, xFace2), topY + 1, wz + dz, Math.max(xWall, xFace2), topY + 3, wz + dz, hoodFn, hoodMat);
  }

  const archDrop = Math.round((halfD * halfD) / Math.max(4, halfD * 2.0));
  for (let dz = -halfD; dz <= halfD; dz += 1) {
    const arch = Math.round((dz * dz) / Math.max(4, halfD * 2.0));
    const topY = wy + height - arch;
    clearRegion(g, Math.min(xInner, xFace2), wy, wz + dz, Math.max(xInner, xFace2), topY, wz + dz);
  }

  fillBox(g, Math.min(xMull, xWall), wy, wz, Math.max(xMull, xWall), wy + height, wz, frameFn, MAT_TIMBER);
  const barY = wy + Math.floor(height * 0.52);
  fillBox(g, Math.min(xMull, xWall), barY, wz - halfD, Math.max(xMull, xWall), barY, wz + halfD, frameFn, MAT_TIMBER);

  const clearH = Math.max(6, height - archDrop - 1);
  if (panes) {
    panes.push({
      gx: xWall + 0.5 + dirX * -3.0,
      gy: wy + clearH * 0.5 + 0.5,
      gz: wz + 0.5,
      rot: [0, dirX > 0 ? r4(Math.PI * 0.5) : r4(-Math.PI * 0.5), 0],
      size: [r3((halfD * 2 - 2) * VS), r3(clearH * VS)],
      tint: opts.tint ?? 0xd4ebf2,
    });
  }
}

function stampDormerOpenZ(g, cx, plate, zEdge, side, m, panes, tint = 0xd6eef6) {
  const zIn = zEdge - side * 17;
  const zOut = zEdge - side * 5;
  const za = Math.min(zIn, zOut);
  const zb = Math.max(zIn, zOut);
  fillBox(g, cx - 8, plate + 6, za, cx + 8, plate + 19, zb, m.wallXY, MAT_PLASTER);
  for (let r = 0; r <= 6; r += 1) {
    fillBox(g, cx - 10 + r, plate + 19 + r, za - 1, cx + 10 - r, plate + 20 + r, zb + 2, m.roof, MAT_TILE);
    if (r < 6) {
      fillBox(g, cx - 8 + r, plate + 19 + r, zOut - side, cx + 8 - r, plate + 19 + r, zOut, m.wallXY, MAT_PLASTER);
    }
  }
  clearRegion(g, cx - 5, plate + 9, za - 4, cx + 5, plate + 17, zb + 2);
  fillBox(g, cx, plate + 9, zOut, cx, plate + 17, zOut, m.timber, MAT_TIMBER);
  fillBox(g, cx - 5, plate + 13, zOut, cx + 5, plate + 13, zOut, m.timber, MAT_TIMBER);
  fillBox(g, cx - 7, plate + 7, zOut - side * 3, cx + 7, plate + 8, zOut + side * 2, m.quoin, MAT_ASHLAR);
  if (panes) {
    panes.push({
      gx: cx + 0.5,
      gy: plate + 13.5,
      gz: zOut + 0.5 + side * -2.0,
      rot: [0, side > 0 ? 0 : Math.PI, 0],
      size: [r3(8 * VS), r3(7 * VS)],
      tint,
    });
  }
}

function stampWallLanternZ(g, x, y, zWall, side, m) {
  const zArm = zWall + side * 4;
  fillBox(g, x, y + 4, Math.min(zWall + side, zArm), x + 1, y + 5, Math.max(zWall + side, zArm), m.iron, MAT_IRON);
  strand(g, [[x, y + 7, zWall + side], [x, y + 5, zArm]], m.iron, 0, MAT_IRON);
  fillBox(g, x - 1, y + 3, zArm - 1, x + 2, y + 3, zArm + 1, m.brass, MAT_BRASS);
  fillBox(g, x - 1, y, zArm - 1, x + 2, y + 2, zArm + 1, m.lanternGlow, MAT_LAMP);
  fillBox(g, x - 1, y - 1, zArm - 1, x + 2, y - 1, zArm + 1, m.iron, MAT_IRON);
}

function stampWallLanternX(g, xWall, y, z, side, m) {
  const xArm = xWall + side * 4;
  fillBox(g, Math.min(xWall + side, xArm), y + 4, z, Math.max(xWall + side, xArm), y + 5, z + 1, m.iron, MAT_IRON);
  strand(g, [[xWall + side, y + 7, z], [xArm, y + 5, z]], m.iron, 0, MAT_IRON);
  fillBox(g, xArm - 1, y + 3, z - 1, xArm + 1, y + 3, z + 2, m.brass, MAT_BRASS);
  fillBox(g, xArm - 1, y, z - 1, xArm + 1, y + 2, z + 2, m.lanternGlow, MAT_LAMP);
  fillBox(g, xArm - 1, y - 1, z - 1, xArm + 1, y - 1, z + 2, m.iron, MAT_IRON);
}

// Separable kinetic overshot waterwheel subgrid (100% canonical materials: iron, timber, brass!)
function buildWaterwheelSubGrid(m) {
  const sg = new VoxelCraftGrid(15, WR * 2 + 1, WR * 2 + 1, { voxelSizeMeters: VS });
  const cy = WR;
  const cz = WR;
  // Forged-iron hub & brass axle collars (x = 0..14 -> world 32..46)
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      const r2 = dy * dy + dz * dz;
      if (r2 <= 10) {
        for (let x = 0; x <= 14; x += 1) {
          const isCollar = x === 1 || x === 13;
          sg.set(x, cy + dy, cz + dz, isCollar ? m.brass(x, cy + dy, cz + dz) : m.darkIron(x, cy + dy, cz + dz), isCollar ? MAT_BRASS : MAT_IRON);
        }
      }
    }
  }
  // Dual oak shrouds, iron-bound rim, and 16 overshot bucket paddles
  for (let dy = -WR; dy <= WR; dy += 1) {
    for (let dz = -WR; dz <= WR; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist >= WR - 4.2 && dist <= WR - 1.5) {
        for (const x of [3, 4, 10, 11]) {
          sg.set(x, cy + dy, cz + dz, m.wheelRim(x, cy + dy, cz + dz), MAT_TIMBER);
        }
      }
      if (dist >= WR - 4.0 && dist <= WR - 2.8) {
        for (let x = 5; x <= 9; x += 1) {
          sg.set(x, cy + dy, cz + dz, m.wheelOak(x, cy + dy, cz + dz), MAT_TIMBER);
        }
      }
      if (dist >= WR - 2.2 && dist <= WR) {
        const sector = Math.round(((Math.atan2(dy, dz) + Math.PI) * 16) / (Math.PI * 2)) & 15;
        const angTarget = (sector * Math.PI * 2) / 16 - Math.PI;
        let diff = Math.atan2(dy, dz) - angTarget;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) * dist <= 1.25) {
          for (let x = 2; x <= 12; x += 1) {
            const isTipBand = dist >= WR - 0.6 && (x === 2 || x === 12);
            sg.set(x, cy + dy, cz + dz, isTipBand ? m.iron(x, cy + dy, cz + dz) : m.plank(x, cy + dy, cz + dz), isTipBand ? MAT_METAL : MAT_TIMBER);
          }
        }
      }
    }
  }
  // 8 radial heavy oak spokes on both shrouds
  for (let aDeg = 0; aDeg < 180; aDeg += 45) {
    const rad = (aDeg * Math.PI) / 180;
    const sy = Math.round(Math.sin(rad) * (WR - 3));
    const szOff = Math.round(Math.cos(rad) * (WR - 3));
    for (const sxPlane of [4, 10]) {
      strand(sg, [[sxPlane, cy - sy, cz - szOff], [sxPlane, cy + sy, cz + szOff]], m.wheelOak, 0, MAT_TIMBER);
      strand(
        sg,
        [[sxPlane, cy - sy, cz - szOff + (sy !== 0 ? 1 : 0)], [sxPlane, cy + sy, cz + szOff + (sy !== 0 ? 1 : 0)]],
        m.wheelOak,
        0,
        MAT_TIMBER,
      );
    }
  }
  return sg;
}

function computeOccupiedBoundsGrid(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function attachSlopeKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = computeOccupiedBoundsGrid(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS;
  const shiftY = (oy + subOcc.minY - GRADE) * VS;
  const shiftZ = (oz + subOcc.cz - occ.cz) * VS;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += shiftX;
      pos[i + 1] += shiftY;
      pos[i + 2] += shiftZ;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: {
          x: r4(buf.bounds.min.x + shiftX),
          y: r4(buf.bounds.min.y + shiftY),
          z: r4(buf.bounds.min.z + shiftZ),
        },
        max: {
          x: r4(buf.bounds.max.x + shiftX),
          y: r4(buf.bounds.max.y + shiftY),
          z: r4(buf.bounds.max.z + shiftZ),
        },
      };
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
    userData: { kineticNode: nodeName, pivot: pivotWorld },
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

function buildShellSpecAndFoundation(plan, floorTopY, plate, occ, stairs) {
  const { a, b, c, d, mid } = plan;
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);

  const floor1Y = 0;
  const floor2Y = ly(floorTopY + 1);
  const storyM = r4(floor2Y - floor1Y);
  const ceil1 = r4((floorTopY - 2 - GRADE) * VS);
  const ceil2 = r4((plate - floorTopY - 1) * VS);

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = r4((rx0 + rx1) * 0.5);
  const roomZ = r4((rz0 + rz1) * 0.5);
  const roomHx = r4(Math.max(1.5, (rx1 - rx0) * 0.5));
  const roomHz = r4(Math.max(1.5, (rz1 - rz0) * 0.5));

  const sEndZ = stairs.z - stairs.treads * stairs.run;
  const stairRect = Object.freeze({
    x: r4((stairs.x + stairs.width * 0.5 - occ.cx) * VS),
    z: r4(((sEndZ + stairs.z) * 0.5 - occ.cz) * VS),
    hx: r4(stairs.width * 0.5 * VS),
    hz: r4(((stairs.z - sEndZ) * 0.5) * VS),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: r4(15 * VS),
    hz: r4(3 * VS),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall_1f',
        kind: 'blueprint_ground_hall',
        floorId: 0,
        floorY: floor1Y,
        ceiling: Math.max(2.65, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_gallery_2f',
        kind: 'blueprint_upper_loft',
        floorId: 1,
        floorY: floor2Y,
        ceiling: Math.max(2.65, ceil2),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = r4((occ.span[0] * VS) * 0.5);
  const halfDM = r4((occ.span[2] * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  return { shellSpec, foundationMeta, lx, lz, ly, floor1Y, floor2Y, storyM };
}

function _buildRoomKitBase(idArg = ID, ctxArg = {}) {
  const resolvedId = typeof idArg === 'string' && idArg.trim() ? idArg : ID;
  const ctx = typeof idArg === 'object' && idArg !== null ? idArg : (ctxArg || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(236, 188, 178, VS);
  const m = makeSmithyMaterials();

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;
  const plate = PLATE;
  const floor = FLOOR2_TOP;
  const doorHalf = 15;
  const doorTopY = GRADE + 45;
  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. Grounded Slope-Ready Plinth (-0.875m) & Walkable 1F/2F Slabs
  // =========================================================================
  fillBox(g, a - 3, 0, c - 3, b + 3, GRADE - 1, d + 3, m.plinth, MAT_STONE);
  fillBox(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1, MAT_ASHLAR);

  // Exterior 5-cell masonry & plaster envelope
  fillBox(g, a, GRADE, c, b, GRADE + 16, c + 4, m.wainscot, MAT_ASHLAR);
  fillBox(g, a, GRADE, d - 4, b, GRADE + 16, d, m.wainscot, MAT_ASHLAR);
  fillBox(g, a, GRADE, c, a + 4, GRADE + 16, d, m.wainscot, MAT_ASHLAR);
  fillBox(g, b - 4, GRADE, c, b, GRADE + 16, d, m.wainscot, MAT_ASHLAR);

  fillBox(g, a, GRADE + 17, c, b, plate, c + 4, m.wallXY, MAT_PLASTER);
  fillBox(g, a, GRADE + 17, d - 4, b, plate, d, m.wallXY, MAT_PLASTER);
  fillBox(g, a, GRADE + 17, c, a + 4, plate, d, m.wallZY, MAT_PLASTER);
  fillBox(g, b - 4, GRADE + 17, c, b, plate, d, m.wallZY, MAT_PLASTER);

  // Water-table base ledge & wainscot coping
  fillBox(g, a - 2, GRADE, c - 2, b + 2, GRADE + 3, c - 1, m.quoin, MAT_ASHLAR);
  fillBox(g, a - 2, GRADE, d + 1, b + 2, GRADE + 3, d + 2, m.quoin, MAT_ASHLAR);
  fillBox(g, a - 2, GRADE, c - 2, a - 1, GRADE + 3, d + 2, m.wetTrim, MAT_ASHLAR);
  fillBox(g, b + 1, GRADE, c - 2, b + 2, GRADE + 3, d + 2, m.brick, MAT_TILE);

  fillBox(g, a - 2, GRADE + 15, c - 2, b + 2, GRADE + 17, c - 1, m.quoin, MAT_ASHLAR);
  fillBox(g, a - 2, GRADE + 15, d + 1, b + 2, GRADE + 17, d + 2, m.quoin, MAT_ASHLAR);
  fillBox(g, a - 2, GRADE + 15, c - 2, a - 1, GRADE + 17, d + 2, m.wetTrim, MAT_ASHLAR);
  fillBox(g, b + 1, GRADE + 15, c - 2, b + 2, GRADE + 17, d + 2, m.brick, MAT_TILE);

  // Projecting 2F structural jetty belt-beam & eaves frieze
  fillBox(g, a - 3, floor - 2, c - 3, b + 3, floor + 1, c - 1, m.timber, MAT_TIMBER);
  fillBox(g, a - 3, floor - 2, d + 1, b + 3, floor + 1, d + 3, m.timber, MAT_TIMBER);
  fillBox(g, a - 3, floor - 2, c - 3, a - 1, floor + 1, d + 3, m.wetTimber, MAT_TIMBER);
  fillBox(g, b + 1, floor - 2, c - 3, b + 3, floor + 1, d + 3, m.timberZY, MAT_TIMBER);

  const friezeY = floor + 28;
  fillBox(g, a - 2, friezeY, c - 2, b + 2, friezeY + 2, c - 1, m.timber, MAT_TIMBER);
  fillBox(g, a - 2, friezeY, d + 1, b + 2, friezeY + 2, d + 2, m.timber, MAT_TIMBER);
  fillBox(g, a - 2, friezeY, c - 2, a - 1, friezeY + 2, d + 2, m.wetTimber, MAT_TIMBER);
  fillBox(g, b + 1, friezeY, c - 2, b + 2, friezeY + 2, d + 2, m.timberZY, MAT_TIMBER);

  for (let x = a + 8; x <= b - 8; x += 20) {
    fillBox(g, x - 1, floor - 5, c - 2, x + 1, floor - 3, c - 1, m.timber, MAT_TIMBER);
    fillBox(g, x - 1, plate - 5, c - 3, x + 1, plate - 2, c - 1, m.timber, MAT_TIMBER);
    if (Math.abs(x - mid) > 22) {
      fillBox(g, x - 1, floor - 5, d + 1, x + 1, floor - 3, d + 2, m.timber, MAT_TIMBER);
    }
    fillBox(g, x - 1, plate - 5, d + 1, x + 1, plate - 2, d + 3, m.timber, MAT_TIMBER);
  }
  for (let z = c + 10; z <= d - 10; z += 20) {
    fillBox(g, a - 2, floor - 5, z - 1, a - 1, floor - 3, z + 1, m.wetTimber, MAT_TIMBER);
    fillBox(g, a - 3, plate - 5, z - 1, a - 1, plate - 2, z + 1, m.wetTimber, MAT_TIMBER);
    fillBox(g, b + 1, floor - 5, z - 1, b + 2, floor - 3, z + 1, m.timberZY, MAT_TIMBER);
    fillBox(g, b + 1, plate - 5, z - 1, b + 3, plate - 2, z + 1, m.timberZY, MAT_TIMBER);
  }

  // 2F structural floor slab
  fillBox(g, a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2, MAT_TIMBER);

  // Solid-cribbed even-aligned straight staircase inset 16 vox inboard of East wall
  const sx = 172; // x = 172..189 (16 vox inboard of b = 206 -> 0 east window occlusion!)
  const sz = 132;
  const stairEndZ = sz - TREADS * STAIR_RUN; // 57
  const stairs = { x: sx, z: sz, width: STAIR_WIDTH, treads: TREADS, rise: STAIR_RISE, run: STAIR_RUN };

  clearRegion(g, sx, floor - 2, stairEndZ + 1, sx + STAIR_WIDTH - 1, plate - 1, sz + 2);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE - 1 + (i + 1) * STAIR_RISE;
    const tz1 = sz - i * STAIR_RUN;
    const tz0 = tz1 - (STAIR_RUN - 1);
    fillBox(g, sx, GRADE, tz0, sx + STAIR_WIDTH - 1, ty - 1, tz1, m.timber, MAT_TIMBER);
    fillBox(g, sx, ty, tz0, sx + STAIR_WIDTH - 1, ty, tz1, m.plank, MAT_TIMBER);
  }
  fillBox(g, sx - 1, floor + 1, stairEndZ + 1, sx - 1, floor + 11, sz + 2, m.timberZY, MAT_TIMBER);
  fillBox(g, sx - 1, floor + 1, sz + 2, sx + STAIR_WIDTH - 1, floor + 11, sz + 2, m.timber, MAT_TIMBER);

  // Interior structural partition wall with wide walk-through arch
  const partX = mid - 12;
  fillBox(g, partX, GRADE, c + 5, partX + 2, floor - 2, d - 34, m.wallZY, MAT_PLASTER);
  clearRegion(g, partX, GRADE, 68, partX + 2, GRADE + 38, 94);
  fillBox(g, partX, GRADE + 39, 66, partX + 2, GRADE + 41, 96, m.timberZY, MAT_TIMBER);

  // Interior Watertight DRY Carved Granite Quench Trough beside the forge hearth
  fillBox(g, 148, GRADE, 62, 164, GRADE + 9, 72, m.wetStone, MAT_ASHLAR);
  fillBox(g, 147, GRADE + 8, 61, 165, GRADE + 9, 73, m.wetTrim, MAT_ASHLAR);
  fillBox(g, 151, GRADE + 2, 65, 161, GRADE + 2, 69, m.wetPlinth, MAT_STONE);
  clearRegion(g, 151, GRADE + 3, 65, 161, GRADE + 10, 69);

  // Heavy forged-iron anvil on oak stump beside quench trough
  fillBox(g, 150, GRADE, 80, 156, GRADE + 7, 86, m.timber, MAT_TIMBER);
  fillBox(g, 151, GRADE + 8, 81, 155, GRADE + 10, 85, m.darkIron, MAT_IRON);
  fillBox(g, 149, GRADE + 11, 81, 158, GRADE + 13, 85, m.iron, MAT_METAL);

  // =========================================================================
  // 2. Main Pitched Roof + Dormers + Louvered Forge Clere-Vent Monitor
  // =========================================================================
  sculptPitchedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: RISE,
    over: OVER,
    cover: m.roof,
    gableWall: m.wallZY,
    timber: m.timber,
  });

  stampDormerOpenZ(g, 92, plate, d, 1, m, panes, 0xd4ecf4);
  stampDormerOpenZ(g, 174, plate, d, 1, m, panes, 0xffe6c8);

  const cvX0 = 148;
  const cvX1 = 170;
  const cvCz = Math.round((c + d) * 0.5);
  const ridgeBaseY = plate + 2 + RISE - 4;
  fillBox(g, cvX0, ridgeBaseY, cvCz - 8, cvX1, ridgeBaseY + 10, cvCz + 8, m.timber, MAT_TIMBER);
  clearRegion(g, cvX0 + 2, ridgeBaseY + 2, cvCz - 6, cvX1 - 2, ridgeBaseY + 9, cvCz + 6);
  for (const lzOff of [-8, 8]) {
    for (let ly = ridgeBaseY + 2; ly <= ridgeBaseY + 8; ly += 3) {
      clearRegion(g, cvX0 + 3, ly, cvCz + lzOff, cvX1 - 3, ly + 1, cvCz + lzOff);
    }
    for (let lx = cvX0 + 2; lx <= cvX1 - 2; lx += 6) {
      fillBox(g, lx, ridgeBaseY + 1, cvCz + lzOff, lx + 1, ridgeBaseY + 9, cvCz + lzOff, m.iron, MAT_METAL);
    }
  }
  for (let r = 0; r <= 6; r += 1) {
    fillBox(g, cvX0 - 2, ridgeBaseY + 10 + r, cvCz - 10 + r, cvX1 + 2, ridgeBaseY + 11 + r, cvCz + 10 - r, m.roofAlt, MAT_TILE);
  }

  // =========================================================================
  // 3. Facade Relief Piers & Half-Timber Framing
  // =========================================================================
  const frontFace = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const rearFace = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const leftFace = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const rightFace = semanticWallFrame(g, 'right', b, MAT_TILE);

  for (const px of [66, 102, 166, 202]) {
    const isWet = px < mid;
    steppedPier(frontFace, {
      center: px,
      base: GRADE,
      spring: floor - 3,
      half: 3,
      stone: isWet ? m.rawStoneWet : m.rawStoneDry,
      trim: isWet ? m.rawTrimWet : m.rawTrimDry,
    });
    fillBox(g, px - 2, floor + 2, d + 1, px + 2, plate - 3, d + 2, m.timber, MAT_TIMBER);
  }
  for (const px of [66, 102, 156, 202]) {
    const isHot = px >= 156;
    steppedPier(rearFace, {
      center: px,
      base: GRADE,
      spring: floor - 3,
      half: 3,
      stone: isHot ? m.rawBrick : m.rawStoneWet,
      trim: isHot ? m.rawBrickKey : m.rawTrimWet,
    });
    fillBox(g, px - 2, floor + 2, c - 2, px + 2, plate - 3, c - 1, isHot ? m.brick : m.timber, isHot ? MAT_TILE : MAT_TIMBER);
  }
  for (const pz of [30, 60, 112, 146]) {
    steppedPier(leftFace, { center: pz, base: GRADE, spring: floor - 3, half: 3, stone: m.rawStoneWet, trim: m.rawTrimWet });
  }
  for (const pz of [30, 56, 74, 100, 116, 144]) {
    fillBox(g, a - 2, floor + 2, pz - 1, a - 1, plate - 3, pz + 1, m.wetTimber, MAT_TIMBER);
  }
  strand(g, [[a - 2, floor + 3, 58], [a - 2, friezeY - 1, 72]], m.wetTimber, 0, MAT_TIMBER);
  strand(g, [[a - 1, floor + 3, 58], [a - 1, friezeY - 1, 72]], m.wetTimber, 0, MAT_TIMBER);
  strand(g, [[a - 2, friezeY - 1, 102], [a - 2, floor + 3, 114]], m.wetTimber, 0, MAT_TIMBER);
  strand(g, [[a - 1, friezeY - 1, 102], [a - 1, floor + 3, 114]], m.wetTimber, 0, MAT_TIMBER);

  for (const pz of [30, 62, 98, 144]) {
    steppedPier(rightFace, { center: pz, base: GRADE, spring: floor - 3, half: 3, stone: m.rawBrick, trim: m.rawBrickKey });
  }
  for (const pz of [30, 64, 100, 144]) {
    fillBox(g, b + 1, floor + 2, pz - 2, b + 3, plate - 3, pz + 2, m.brick, MAT_TILE);
  }

  fillBox(g, a - 2, GRADE + 30, c + 4, a - 1, GRADE + 32, d - 4, m.wetTrim, MAT_ASHLAR);
  fillBox(g, b + 1, GRADE + 30, c + 4, b + 2, GRADE + 32, d - 4, m.brick, MAT_TILE);
  fillBox(g, a + 4, GRADE + 30, c - 2, b - 4, GRADE + 32, c - 1, m.timber, MAT_TIMBER);
  fillBox(g, a + 4, GRADE + 30, d + 1, mid - 22, GRADE + 32, d + 2, m.timber, MAT_TIMBER);
  fillBox(g, mid + 22, GRADE + 30, d + 1, b - 4, GRADE + 32, d + 2, m.timber, MAT_TIMBER);

  // =========================================================================
  // 4. Real Through-Wall Open Windows + Zero-Occlusion GlassPanes
  // =========================================================================
  const y1Win = GRADE + 16;
  const y2Win = floor + 10;

  carveOpenWindowZ(g, 84, y1Win, d, 1, 8, 17, m, panes, { sillFn: m.wetTrim, hoodFn: m.wetStone, tint: 0xd0eaf2 });
  carveOpenWindowZ(g, 184, y1Win, d, 1, 8, 17, m, panes, { sillFn: m.brick, sillMat: MAT_TILE, hoodFn: m.brick, hoodMat: MAT_TILE, tint: 0xf6e4cc });
  carveOpenWindowZ(g, 84, y2Win, d, 1, 7, 16, m, panes, { sillFn: m.wetTrim, tint: 0xd4ecf4 });
  carveOpenWindowZ(g, mid, y2Win, d, 1, 7, 16, m, panes, { tint: 0xdceef5 });
  carveOpenWindowZ(g, 184, y2Win, d, 1, 7, 16, m, panes, { sillFn: m.brick, sillMat: MAT_TILE, tint: 0xf4e3cd });

  carveOpenWindowZ(g, 84, y1Win, c, -1, 7, 16, m, panes, { sillFn: m.wetTrim, hoodFn: m.wetStone, tint: 0xcfe8f0 });
  carveOpenWindowZ(g, 84, y2Win, c, -1, 7, 16, m, panes, { sillFn: m.wetTrim, tint: 0xcfe8f0 });
  carveOpenWindowZ(g, 129, y2Win, c, -1, 7, 16, m, panes, { shutters: false, tint: 0xe6ecee });

  carveOpenWindowX(g, a, y2Win, 43, -1, 6, 15, m, panes, { frameFn: m.wetTimber, sillFn: m.wetTrim, hoodFn: m.wetStone, tint: 0xcbe6ee });
  carveOpenWindowX(g, a, y2Win, 129, -1, 6, 15, m, panes, { frameFn: m.wetTimber, sillFn: m.wetTrim, hoodFn: m.wetStone, tint: 0xcbe6ee });

  carveOpenWindowX(g, b, y2Win, 47, 1, 6, 15, m, panes, { sillFn: m.brick, sillMat: MAT_TILE, hoodFn: m.brick, hoodMat: MAT_TILE, tint: 0xf5e1c8 });
  carveOpenWindowX(g, b, y2Win, 82, 1, 6, 15, m, panes, { sillFn: m.brick, sillMat: MAT_TILE, hoodFn: m.brick, hoodMat: MAT_TILE, tint: 0xf5e1c8 });
  carveOpenWindowX(g, b, y2Win, 122, 1, 6, 15, m, panes, { sillFn: m.quoin, tint: 0xeae8e1 });

  // =========================================================================
  // 5. Front Guild Entrance Porch & Asymmetric Anvil-Wheel Signpost
  // =========================================================================
  archRing(frontFace, {
    center: mid,
    spring: 56,
    radius: 16,
    thickness: 5,
    depth: 5,
    stone: m.rawStoneDry,
    joint: 0x5e5349,
    key: m.rawBrickKey,
  });
  fillBox(g, mid - doorHalf - 5, GRADE, d - 4, mid - doorHalf - 1, doorTopY + 3, d + 3, m.wetTrim, MAT_ASHLAR);
  fillBox(g, mid + doorHalf + 1, GRADE, d - 4, mid + doorHalf + 5, doorTopY + 3, d + 3, m.brick, MAT_TILE);
  fillBox(g, mid - 25, 0, d, mid + 28, GRADE - 1, d + 13, m.cobble, MAT_STONE);

  fillBox(g, mid - 23, GRADE, d + 8, mid - 18, doorTopY + 3, d + 12, m.wetStone, MAT_ASHLAR);
  fillBox(g, mid - 24, GRADE, d + 7, mid - 17, GRADE + 6, d + 13, m.wetMoss, MAT_STONE);
  fillBox(g, mid - 31, GRADE, d + 4, mid - 24, GRADE + 7, d + 10, m.wetTrim, MAT_ASHLAR);

  fillBox(g, mid + 19, GRADE, d + 9, mid + 21, doorTopY + 3, d + 11, m.timber, MAT_TIMBER);
  fillBox(g, mid + 18, GRADE, d + 8, mid + 22, GRADE + 4, d + 12, m.brick, MAT_TILE);
  fillBox(g, mid + 23, GRADE, d + 4, mid + 28, GRADE + 6, d + 9, m.brick, MAT_TILE);
  fillBox(g, mid + 24, GRADE + 7, d + 5, mid + 27, GRADE + 10, d + 8, m.iron, MAT_METAL);
  fillBox(g, mid + 22, GRADE + 10, d + 5, mid + 29, GRADE + 12, d + 8, m.iron, MAT_METAL);

  for (let r = 0; r <= 6; r += 1) {
    fillBox(g, mid - 25 + Math.floor(r * 0.5), doorTopY + 2 + r, d + 1, mid + 24 - Math.floor(r * 0.5), doorTopY + 3 + r, d + 13 - r * 2, m.roofAlt, MAT_TILE);
  }
  stampWallLanternZ(g, mid - doorHalf - 7, GRADE + 26, d + 1, 1, m);

  const signX = mid + doorHalf + 9;
  fillBox(g, signX, GRADE + 38, d + 1, signX + 1, GRADE + 40, d + 14, m.iron, MAT_IRON);
  strand(g, [[signX, GRADE + 45, d + 1], [signX, GRADE + 40, d + 12]], m.iron, 0, MAT_IRON);
  fillBox(g, signX, GRADE + 26, d + 4, signX + 1, GRADE + 36, d + 13, m.plank, MAT_TIMBER);
  fillBox(g, signX, GRADE + 29, d + 6, signX + 1, GRADE + 33, d + 11, m.brass, MAT_BRASS);

  // Two solid-pier crimson smithy guild banners mounted on front outer piers (x = 66, x = 202)
  for (const [idx, px] of [66, 202].entries()) {
    const rodY = 98;
    const barZ0 = d + 3;
    const barZ1 = d + 4;
    fillBox(g, px - 4, rodY, d, px - 4, rodY + 1, barZ1, m.iron, MAT_IRON);
    fillBox(g, px + 4, rodY, d, px + 4, rodY + 1, barZ1, m.iron, MAT_IRON);
    fillBox(g, px - 5, rodY, barZ0, px + 5, rodY + 1, barZ1, m.iron, MAT_IRON);
    for (const du of [-3, 0, 3]) {
      g.set(px + du, rodY, barZ1, m.brass(px + du, rodY, barZ1), MAT_BRASS);
    }
    clothRaw.push({
      kind: 'banner',
      gx: px + 0.5,
      gy: rodY - 9.0,
      gz: barZ1 + 1.05,
      rot: [0, 0, 0],
      size: [r4(8 * VS), r4(18 * VS)],
      tint: m.bannerRed,
      pin: 'top',
      amp: 0.055,
      phase: r3(idx * 0.9),
    });
  }

  // =========================================================================
  // 6. West Wet Side: Aqueduct, DRY Headrace Flume, DRY Wheel Pit & Tailrace,
  //    Bearing Pier & Gearbox Drive Bay (Waterwheel built in separable subgrid!)
  // =========================================================================
  fillBox(g, 26, 0, 26, a - 1, GRADE - 1, 144, m.wetPlinth, MAT_STONE);
  fillBox(g, 26, GRADE, 54, a - 1, GRADE + 5, 118, m.wetMoss, MAT_STONE);
  clearRegion(g, 29, 7, 57, 49, GRADE + 8, 115);
  fillBox(g, 26, GRADE + 6, 54, 28, GRADE + 7, 118, m.wetTrim, MAT_ASHLAR);

  // Watertight DRY Tailrace Channel (solid south weir wall at z = 143..144)
  fillBox(g, 28, GRADE, 116, 52, GRADE + 6, 144, m.wetSplash, MAT_STONE);
  clearRegion(g, 32, 9, 116, 46, GRADE + 8, 142);
  fillBox(g, 28, GRADE + 7, 126, 56, GRADE + 8, 132, m.wetTrim, MAT_ASHLAR);
  for (let tx = 33; tx <= 45; tx += 3) {
    fillBox(g, tx, 9, 140, tx, GRADE + 5, 141, m.iron, MAT_IRON);
  }
  clearRegion(g, a, GRADE + 8, 124, a + 1, GRADE + 24, 136);
  fillBox(g, a - 2, GRADE + 6, 122, a, GRADE + 7, 138, m.wetTrim, MAT_ASHLAR);
  fillBox(g, a - 2, GRADE + 25, 122, a, GRADE + 27, 138, m.wetStone, MAT_ASHLAR);
  fillBox(g, a - 2, GRADE + 10, 129, a - 1, GRADE + 23, 130, m.iron, MAT_IRON);

  // Outer Cut-Stone Bearing Pier (x = 14..28, z = 74..98)
  fillBox(g, 14, 0, 74, 28, GRADE - 1, 98, m.wetPlinth, MAT_STONE);
  fillBox(g, 15, GRADE, 76, 28, GRADE + 8, 96, m.wetMoss, MAT_STONE);
  fillBox(g, 17, GRADE + 9, 78, 28, WY - 3, 94, m.wetStone, MAT_ASHLAR);
  fillBox(g, 15, GRADE + 18, 77, 18, GRADE + 20, 95, m.wetTrim, MAT_ASHLAR);
  fillBox(g, 18, WY - 4, 79, 28, WY + 3, 93, m.wetTrim, MAT_ASHLAR);
  fillBox(g, 23, WY - 3, WZ - 4, 28, WY + 4, WZ + 4, m.iron, MAT_METAL);

  // Projecting Gearbox Drive Bay on West Main Wall (x = 50..61, z = 68..104)
  fillBox(g, 50, GRADE, 68, a - 1, GRADE + 58, 104, m.wetStone, MAT_ASHLAR);
  fillBox(g, 50, GRADE, 68, a - 1, GRADE + 16, 104, m.wetMoss, MAT_STONE);
  clearRegion(g, 54, GRADE + 2, 74, a + 4, GRADE + 42, 98);
  fillBox(g, 50, GRADE, 68, 52, GRADE + 58, 71, m.wetTimber, MAT_TIMBER);
  fillBox(g, 50, GRADE, 101, 52, GRADE + 58, 104, m.wetTimber, MAT_TIMBER);
  fillBox(g, 49, GRADE + 20, 68, 51, GRADE + 22, 104, m.wetTrim, MAT_ASHLAR);
  fillBox(g, 49, GRADE + 42, 68, 51, GRADE + 44, 104, m.wetTimber, MAT_TIMBER);
  clearRegion(g, 50, GRADE + 46, 81, 53, GRADE + 53, 91);
  for (let ly = GRADE + 47; ly <= GRADE + 52; ly += 2) {
    fillBox(g, 50, ly, 81, 51, ly, 91, m.iron, MAT_IRON);
  }
  for (let dx = 0; dx <= 12; dx += 1) {
    const ry = GRADE + 58 + Math.round(dx * 0.9);
    fillBox(g, 49 + dx, GRADE + 58, 66, 49 + dx, ry, 106, dx === 0 ? m.wetTimber : m.roof, dx === 0 ? MAT_TIMBER : MAT_TILE);
  }
  fillBox(g, 49, WY - 4, WZ - 4, 53, WY + 4, WZ + 4, m.iron, MAT_METAL);

  // Elevated Cut-Stone Aqueduct Arcade & DRY Headrace Flume (z = 24..85)
  fillBox(g, 29, 0, 25, 49, GRADE - 1, 56, m.wetPlinth, MAT_STONE);
  fillBox(g, 30, GRADE, 26, 48, GRADE + 57, 34, m.wetStone, MAT_ASHLAR);
  fillBox(g, 30, GRADE, 46, 48, GRADE + 57, 54, m.wetStone, MAT_ASHLAR);
  fillBox(g, 29, GRADE, 25, 49, GRADE + 12, 35, m.wetMoss, MAT_STONE);
  fillBox(g, 29, GRADE, 45, 49, GRADE + 12, 55, m.wetMoss, MAT_STONE);
  fillBox(g, 29, GRADE + 30, 25, 49, GRADE + 32, 35, m.wetTrim, MAT_ASHLAR);
  fillBox(g, 29, GRADE + 30, 45, 49, GRADE + 32, 55, m.wetTrim, MAT_ASHLAR);
  for (let z = 35; z <= 45; z += 1) {
    const dz = z - 40;
    const archBot = GRADE + 36 + Math.ceil(Math.sqrt(Math.max(0, 36 - dz * dz)));
    fillBox(g, 31, archBot, z, 47, GRADE + 57, z, m.wetStone, MAT_ASHLAR);
    fillBox(g, 30, archBot, z, 30, archBot + 2, z, m.wetTrim, MAT_ASHLAR);
  }
  for (let s = 0; s < 8; s += 1) {
    const sy = GRADE + s * 3;
    const sz0 = 26 + s * 3;
    fillBox(g, 50, GRADE, sz0, a - 1, sy + 2, sz0 + 2, m.wetSplash, MAT_STONE);
    fillBox(g, 49, sy + 2, sz0, 51, sy + 8, sz0 + 1, m.wetTimber, MAT_TIMBER);
  }

  fillBox(g, 33, FLUME_BOT_Y, 24, 45, FLUME_BOT_Y + 1, 85, m.wetTimber, MAT_TIMBER);
  fillBox(g, 33, FLUME_BOT_Y + 2, 24, 34, FLUME_BOT_Y + 6, 84, m.plank, MAT_TIMBER);
  fillBox(g, 44, FLUME_BOT_Y + 2, 24, 45, FLUME_BOT_Y + 6, 84, m.plank, MAT_TIMBER);
  for (const fz of [28, 39, 50, 61, 72]) {
    fillBox(g, 32, FLUME_BOT_Y - 1, fz, 46, FLUME_BOT_Y, fz + 1, m.iron, MAT_IRON);
    fillBox(g, 32, FLUME_BOT_Y, fz, 32, FLUME_BOT_Y + 7, fz + 1, m.iron, MAT_IRON);
    fillBox(g, 46, FLUME_BOT_Y, fz, 46, FLUME_BOT_Y + 7, fz + 1, m.iron, MAT_IRON);
  }
  fillBox(g, 32, FLUME_BOT_Y + 6, 82, 46, FLUME_BOT_Y + 7, 83, m.iron, MAT_IRON);
  fillBox(g, 32, FLUME_BOT_Y, 82, 32, FLUME_BOT_Y + 7, 83, m.iron, MAT_IRON);
  fillBox(g, 46, FLUME_BOT_Y, 82, 46, FLUME_BOT_Y + 7, 83, m.iron, MAT_IRON);

  strand(g, [[34, GRADE + 45, 54], [34, FLUME_BOT_Y - 1, 68]], m.wetTimber, 0, MAT_TIMBER);
  strand(g, [[44, GRADE + 45, 54], [44, FLUME_BOT_Y - 1, 68]], m.wetTimber, 0, MAT_TIMBER);

  fillBox(g, 32, FLUME_BOT_Y + 1, 50, 33, FLUME_BOT_Y + 17, 52, m.wetTimber, MAT_TIMBER);
  fillBox(g, 45, FLUME_BOT_Y + 1, 50, 46, FLUME_BOT_Y + 17, 52, m.wetTimber, MAT_TIMBER);
  fillBox(g, 32, FLUME_BOT_Y + 16, 50, 46, FLUME_BOT_Y + 18, 52, m.wetTimber, MAT_TIMBER);
  fillBox(g, 38, FLUME_BOT_Y + 3, 51, 40, FLUME_BOT_Y + 20, 51, m.iron, MAT_IRON);
  fillBox(g, 36, FLUME_BOT_Y + 20, 49, 42, FLUME_BOT_Y + 21, 53, m.brass, MAT_BRASS);

  // Stationary Forged-Iron Axle Stubs (rotating waterwheel is attached cleanly as a separable child!)
  fillBox(g, 47, WY - 2, WZ - 2, a + 3, WY + 2, WZ + 2, m.iron, MAT_METAL);
  fillBox(g, 27, WY - 2, WZ - 2, 31, WY + 2, WZ + 2, m.iron, MAT_METAL);

  // =========================================================================
  // 7. Rear & East Hot Forge Side: Refractory-Brick Chimney, Coal Portal,
  //    Bellows Louvers & Quench Steam Canopy
  // =========================================================================
  const fx = 178;
  fillBox(g, fx - 15, 0, 14, fx + 15, GRADE - 1, c - 1, m.plinth, MAT_STONE);
  fillBox(g, fx - 14, GRADE, 16, fx + 14, GRADE + 38, c + 11, m.brick, MAT_TILE);
  fillBox(g, fx - 15, GRADE, 15, fx + 15, GRADE + 6, 17, m.darkBrick, MAT_TILE);
  fillBox(g, fx - 13, GRADE + 22, 15, fx + 13, GRADE + 24, 16, m.quoin, MAT_ASHLAR);
  clearRegion(g, fx - 4, GRADE + 8, 16, fx + 4, GRADE + 18, 18);
  fillBox(g, fx - 3, GRADE + 9, 17, fx + 3, GRADE + 17, 17, m.darkIron, MAT_IRON);
  fillBox(g, fx - 2, GRADE + 19, 17, fx + 2, GRADE + 20, 18, m.ember, MAT_LAMP);

  clearRegion(g, fx - 8, GRADE + 3, c + 5, fx + 8, GRADE + 17, c + 12);
  fillBox(g, fx - 7, GRADE + 3, c + 6, fx + 7, GRADE + 5, c + 10, m.ember, MAT_LAMP);
  fillBox(g, fx - 15, GRADE + 18, c + 4, fx + 15, GRADE + 20, c + 12, m.iron, MAT_METAL);

  fillBox(g, fx - 11, GRADE + 39, 18, fx + 11, plate + 8, c + 8, m.brick, MAT_TILE);
  fillBox(g, fx - 12, floor - 1, 17, fx + 12, floor + 2, c + 8, m.quoin, MAT_ASHLAR);
  fillBox(g, fx - 12, GRADE + 68, 17, fx + 12, GRADE + 70, c + 8, m.darkBrick, MAT_TILE);
  clearRegion(g, fx - 7, floor + 6, 18, fx - 2, floor + 26, 19);
  clearRegion(g, fx + 2, floor + 6, 18, fx + 7, floor + 26, 19);

  fillBox(g, fx - 9, plate + 9, 20, fx + 9, 162, c + 7, m.brick, MAT_TILE);
  fillBox(g, fx - 11, plate + 12, 19, fx + 11, plate + 15, c + 9, m.quoin, MAT_ASHLAR);
  fillBox(g, fx - 11, 152, 19, fx + 11, 154, c + 8, m.sootMid, MAT_TILE);
  fillBox(g, fx - 10, 155, 19, fx + 10, 161, c + 8, m.sootCore, MAT_TILE);
  clearRegion(g, fx - 6, 156, 19, fx - 2, 160, c + 8);
  clearRegion(g, fx + 2, 156, 19, fx + 6, 160, c + 8);
  fillBox(g, fx - 5, 154, 23, fx + 5, 155, 29, m.ember, MAT_LAMP);
  fillBox(g, fx - 12, 162, 18, fx + 12, 164, c + 9, m.quoin, MAT_ASHLAR);
  fillBox(g, fx - 9, 165, 20, fx + 9, 167, c + 7, m.iron, MAT_METAL);

  // Rear Coal Delivery Portal + Hoist Canopy
  fillBox(g, 110, 0, 15, 148, GRADE - 1, c - 1, m.cobble, MAT_STONE);
  archRing(rearFace, {
    center: 129,
    spring: GRADE + 26,
    radius: 12,
    thickness: 4,
    depth: 4,
    stone: m.rawBrick,
    joint: 0x4d251b,
    key: m.rawBrickKey,
  });
  clearRegion(g, 119, GRADE + 2, c - 1, 139, GRADE + 28, c + 1);
  fillBox(g, 119, GRADE + 2, c + 2, 139, GRADE + 30, c + 3, m.plank, MAT_TIMBER);
  fillBox(g, 129, GRADE + 2, c + 1, 129, GRADE + 30, c + 2, m.iron, MAT_IRON);
  for (const hy of [GRADE + 8, GRADE + 22]) {
    fillBox(g, 120, hy, c + 1, 138, hy + 1, c + 2, m.iron, MAT_IRON);
  }
  fillBox(g, 116, GRADE, 18, 142, GRADE + 4, c - 1, m.darkBrick, MAT_TILE);
  for (let r = 0; r <= 5; r += 1) {
    fillBox(g, 110 + r, floor - 5 + r, 15 + r * 2, 148 - r, floor - 4 + r, c - 1, m.roofAlt, MAT_TILE);
  }
  fillBox(g, 112, GRADE + 32, 18, 114, floor - 5, 20, m.timber, MAT_TIMBER);
  fillBox(g, 144, GRADE + 32, 18, 146, floor - 5, 20, m.timber, MAT_TIMBER);
  fillBox(g, 128, plate - 12, 14, 130, plate - 10, c - 1, m.iron, MAT_IRON);
  fillBox(g, 129, plate - 16, 15, 129, plate - 13, 16, m.brass, MAT_BRASS);

  // East 1F Bellows Intake & Exhaust Louvers
  for (const [lz, hasGlow] of [[46, true], [78, false]]) {
    clearRegion(g, b - 2, GRADE + 16, lz - 8, b + 1, GRADE + 36, lz + 8);
    fillBox(g, b - 3, GRADE + 16, lz - 8, b - 3, GRADE + 36, lz + 8, m.darkBrick, MAT_TILE);
    if (hasGlow) {
      fillBox(g, b - 3, GRADE + 18, lz - 5, b - 3, GRADE + 21, lz + 5, m.ember, MAT_LAMP);
    }
    for (let ly = GRADE + 18; ly <= GRADE + 34; ly += 4) {
      fillBox(g, b - 1, ly, lz - 8, b + 1, ly + 1, lz + 8, m.iron, MAT_IRON);
    }
    fillBox(g, b + 1, GRADE + 14, lz - 10, b + 4, GRADE + 15, lz + 10, m.brick, MAT_TILE);
    fillBox(g, b + 1, GRADE + 37, lz - 10, b + 5, GRADE + 39, lz + 10, m.darkIron, MAT_IRON);
    fillBox(g, b + 1, GRADE + 40, lz - 9, b + 3, GRADE + 42, lz + 9, m.brick, MAT_TILE);
  }

  // East Iron-Stock Double Doors & Quench Steam Hood Canopy
  fillBox(g, b + 1, 0, 108, 216, GRADE - 1, 138, m.cobble, MAT_STONE);
  fillBox(g, b + 1, GRADE, 110, 214, GRADE + 1, 136, m.cobble, MAT_ASHLAR);
  clearRegion(g, b - 1, GRADE + 2, 115, b + 1, GRADE + 38, 131);
  fillBox(g, b - 2, GRADE + 2, 115, b - 2, GRADE + 38, 131, m.plank, MAT_TIMBER);
  fillBox(g, b - 1, GRADE + 2, 123, b - 1, GRADE + 38, 123, m.iron, MAT_IRON);
  for (const hy of [GRADE + 10, GRADE + 26]) {
    fillBox(g, b - 1, hy, 116, b - 1, hy + 1, 130, m.iron, MAT_IRON);
  }
  fillBox(g, b + 1, GRADE + 2, 112, b + 3, GRADE + 40, 114, m.brick, MAT_TILE);
  fillBox(g, b + 1, GRADE + 2, 132, b + 3, GRADE + 40, 134, m.brick, MAT_TILE);
  for (let r = 0; r <= 5; r += 1) {
    fillBox(g, b + 1, GRADE + 40 + r, 108 + r, 218 - r * 2, GRADE + 41 + r, 138 - r, m.roofAlt, MAT_TILE);
  }
  strand(g, [[b + 2, GRADE + 30, 112], [216, GRADE + 40, 112]], m.iron, 0, MAT_IRON);
  strand(g, [[b + 2, GRADE + 30, 134], [216, GRADE + 40, 134]], m.iron, 0, MAT_IRON);
  fillBox(g, 210, GRADE + 45, 121, 213, floor + 14, 125, m.darkIron, MAT_METAL);
  fillBox(g, 209, floor + 15, 120, 214, floor + 16, 126, m.iron, MAT_METAL);
  stampWallLanternX(g, b, GRADE + 26, 107, 1, m);

  // =========================================================================
  // 8. Final Clearance Enforcement, Single inspectGrid & Separable Waterwheel
  // =========================================================================
  fillBox(g, mid - doorHalf, 0, d - 6, mid + doorHalf, GRADE - 1, d + 4, m.cobble, MAT_STONE);
  clearRegion(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 4);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairs.rise;
    const tz1 = stairs.z - i * stairs.run;
    const tz0 = tz1 - (stairs.run - 1);
    clearRegion(g, stairs.x, ty + 1, tz0, stairs.x + stairs.width - 1, Math.min(plate - 1, ty + 44), tz1);
  }
  clearRegion(g, stairs.x - 2, GRADE, stairs.z + 1, stairs.x + stairs.width - 1, floor - 2, d - 5);
  clearRegion(g, stairs.x - 2, floor + 1, stairEndZ - 16, stairs.x + stairs.width - 1, plate - 1, stairEndZ);
  // Re-assert dry quench trough cavity & wheel pit
  clearRegion(g, 151, GRADE + 3, 65, 161, GRADE + 10, 69);
  clearRegion(g, 29, 7, 57, 49, GRADE + 8, 115);
  clearRegion(g, 32, 9, 116, 46, GRADE + 8, 142);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = computeOccupiedBoundsGrid(g);
  const { shellSpec, foundationMeta, lx, lz, ly, floor1Y, floor2Y, storyM } = buildShellSpecAndFoundation(
    { a, b, c, d, mid },
    floor,
    plate,
    occ,
    stairs,
  );

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xd8eff6,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp) =>
      Object.freeze({
        kind: cp.kind,
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: cp.amp,
        phase: cp.phase,
      }),
    ),
  );

  const wheelPivot = Object.freeze([lx(39.5), ly(WY + 0.5), lz(WZ + 0.5)]);
  const builtKineticParts = Object.freeze([
    Object.freeze({
      node: WHEEL_NODE,
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: wheelPivot,
      speed: 0.78,
    }),
  ]);

  const builtInteriorMeta = Object.freeze({
    interiorMode: 'procedural',
    shellSpec,
    floors: Object.freeze([floor1Y, floor2Y]),
    rooms: Object.freeze([
      Object.freeze({ id: 'ground_hall_1f', floor: 0, floorY: floor1Y, bounds: Object.freeze([a + 5, GRADE, c + 5, b - 5, floor - 2, d - 5]) }),
      Object.freeze({ id: 'upper_gallery_2f', floor: 1, floorY: floor2Y, bounds: Object.freeze([a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5]) }),
    ]),
    stairwell: Object.freeze(stairs),
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: 152, z: 68, tag: 'horn_anvil_and_quench_trough', reservedOnly: true }),
      Object.freeze({ floor: 0, x: 88, z: 112, tag: 'forged_arms_counter', reservedOnly: true }),
      Object.freeze({ floor: 1, x: 92, z: 64, tag: 'smith_bedchamber', reservedOnly: true }),
    ]),
    doorClearanceMeters: Object.freeze({ width: 30 / 16, height: 45 / 16 }),
    doorBaseY: floor1Y,
    storyHeightsMeters: Object.freeze([storyM, r4((plate - floor - 1) * VS)]),
    plan: facadePlan,
    footprintMeters: Object.freeze([r4((b - a - 9) * VS), r4((d - c - 9) * VS)]),
    fluidContainers,
    fluidSources,
    hydroRotors,
  });

  const h = finish(resolvedId, g, { ...ctx, lodLevel: lod, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: builtKineticParts,
    fluidContainers,
    fluidSources,
    hydroRotors,
    interactionSockets,
    furnishingMeta,
    atomicSpec,
  });

  // Single-shift root vertex buffers & bounds directly by ORIGIN_Y (-0.875m)
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: { ...buf.bounds.min, y: r4(buf.bounds.min.y + ORIGIN_Y) },
        max: { ...buf.bounds.max, y: r4(buf.bounds.max.y + ORIGIN_Y) },
      };
    }
  }
  const shiftedBounds = {
    min: { ...h.bounds.min, y: ORIGIN_Y },
    max: { ...h.bounds.max, y: r4(h.bounds.max.y + ORIGIN_Y) },
  };
  h.groundOffsetY = 0;
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;

  // Attach separable rotating waterwheel child directly in grade-shifted world coordinates
  attachSlopeKineticChild(h, WHEEL_NODE, buildWaterwheelSubGrid(m), wheelPivot, [32, WY - WR, WZ - WR], occ, { ...ctx, lodLevel: lod });

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.kineticParts = builtKineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.hydroRotors = hydroRotors;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, STORY1_M]),
  rooms: Object.freeze(['waterwheel_forge_floor', 'armorer_display_counter', 'master_smith_quarters']),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({ width: 30 / 16, height: 45 / 16 }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([r4((PLAN_B - PLAN_A - 9) * VS), r4((PLAN_D - PLAN_C - 9) * VS)]),
  fluidContainers,
  fluidSources,
  hydroRotors,
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.8125, 10.5, 9.4375], options: ['plan_primary', 'plan_alt'] },
    { id: 'entry_door', kind: 'door', at: [0, 0, 3.5], yaw: 0, sizeM: [1.875, 2.8125, 0.5], options: ['smithy_portal'] },
    { id: 'stair_1_2', kind: 'stair', at: [1.5, 0, 0], yaw: 0, sizeM: [1.125, 3.125, 4.6875], options: ['smithy_stair'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'commercial',
      rooms: [
        { roomId: 'waterwheel_forge_floor', floorId: 0, kind: 'smithy', x: 0, z: 0, hx: 4.25, hz: 3.5, floorY: 0, ceiling: 3.0 },
        { roomId: 'master_smith_quarters', floorId: 1, kind: 'quarters', x: 0, z: 0, hx: 4.25, hz: 3.5, floorY: 3.125, ceiling: 2.875 },
      ],
      connectors: [{ id: 'stair_1_2', kind: 'stair', from: 'waterwheel_forge_floor', to: 'master_smith_quarters' }],
      targets: [
        { id: 'forge_target', kind: 'room', at: [0, 0, 0] },
        { id: 'quarters_target', kind: 'room', at: [0, 3.125, 0] },
      ],
      parts: [{ id: 'entry_door', roomId: 'waterwheel_forge_floor' }, { id: 'finish_trim', roomId: 'waterwheel_forge_floor' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'commercial',
      rooms: [
        { roomId: 'waterwheel_forge_floor', floorId: 0, kind: 'smithy', x: 0, z: 0, hx: 4.125, hz: 3.5, floorY: 0, ceiling: 3.0 },
        { roomId: 'master_smith_quarters', floorId: 1, kind: 'quarters', x: 0, z: 0, hx: 4.25, hz: 3.5, floorY: 3.125, ceiling: 2.875 },
      ],
      connectors: [{ id: 'stair_1_2', kind: 'stair', from: 'waterwheel_forge_floor', to: 'master_smith_quarters' }],
      targets: [
        { id: 'forge_target', kind: 'room', at: [0.25, 0, 0] },
        { id: 'quarters_target', kind: 'room', at: [0, 3.125, 0] },
      ],
      parts: [{ id: 'entry_door', roomId: 'waterwheel_forge_floor' }, { id: 'finish_trim', roomId: 'waterwheel_forge_floor' }],
    },
    { id: 'smithy_portal', kind: 'door', frame: 'stone_arch', sizeM: [1.875, 2.8125, 0.5] },
    { id: 'smithy_stair', kind: 'stair', widthM: 1.125, points: [[0, 0, 2.3], [0, 3.125, -2.3]] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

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
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    handle.hydroRotors = hydroRotors;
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
  hydroRotors,
  build,
  buildVisual,
});
