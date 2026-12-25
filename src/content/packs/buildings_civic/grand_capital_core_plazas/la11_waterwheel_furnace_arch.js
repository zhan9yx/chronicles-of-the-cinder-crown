/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la11_waterwheel_furnace_arch.js
 * Unified Single Gold Version (Batch L2-Arch #21) — Copperanvil Ironvein Capital Landmark:
 * `c9_cap_iv_waterwheel_furnace_arch` (Waterwheel Bellows Furnace Arch / 水力熔炉门).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `tile`, `iron`, `forged_metal`, `brass`, `timber`, `emissive_lamp`).
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` Ironvein basalt & granite masonry, riveted cast-iron
 *   chimney tension bands, copper-and-slate standing-seam pitched gable roof, crow-stepped
 *   gable parapets, twin hollow-flue blast-furnace chimneys, and rooftop copper fire-cauldrons.
 * - 100% DRY closed-shell West & East masonry waterwheel raceways (`0` baked water voxels,
 *   `0` `waterFeatures`) exporting canonical `fluidContainers`, `fluidSources`, `hydroRotors`,
 *   and `waterRacewayMeta` for runtime physics water coupling.
 * - 3 separable compact `VoxelCraftGrid` kinetic submeshes preserving `p4s2` contracts:
 *   `west_bellows_waterwheel` (continuous rotate X, no amplitude), `east_bellows_waterwheel`
 *   (continuous rotate X, no amplitude), and `furnace_sluice_gate` (actuator rotate Y).
 * - Zero occluded glass panes: exterior copper cross mullions flush at outer wall face,
 *   recessed rectangular `glassPanes` at `d = -3.2` strictly below `springY - 1`, and
 *   solid-pier banners (`iron rod -> brass collars`, 0 floating cloth).
 * - Union of `p4s2` (8 sockets) + legacy `la11` (4 sockets) interactionSockets & `atomicSpec.ports`,
 *   `storageProfile`, `roomKit`, and 10-field pure-data `frontageSpec` on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero Mithril, zero smooth Three.js primitives, zero `three` imports.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_iv_waterwheel_furnace_arch';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid granite foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_TIMBER = 'timber';
const MAT_LAMP = 'emissive_lamp';

const WEST_WHEEL_NODE = 'west_bellows_waterwheel';
const EAST_WHEEL_NODE = 'east_bellows_waterwheel';
const GATE_NODE = 'furnace_sluice_gate';

const DIM_X = 248;
const DIM_Y = 220;
const DIM_Z = 180;

const PLAN_A = 44;
const PLAN_B = 204;
const PLAN_C = 32;
const PLAN_D = 148;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 124
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 90

const FLOOR2_Y = 82; // 4.125m above ground (over 3.875m arch crown)
const PLATE_Y = 138; // 7.625m eave plate
const RIDGE_Y = 168; // 9.50m copper gable ridge
const CHIMNEY_TOP_Y = 214; // 12.375m twin furnace chimney crown

const WHEEL_Y = 44; // +1.75m above grade
const WEST_WHEEL_X = 27;
const EAST_WHEEL_X = 221;
const GATE_GX = 152;
const GATE_GY = GRADE + 1;
const GATE_GZ = PLAN_D + 1;

// Recessed dry masonry waterwheel raceways (100% dry closed-shell; zero baked water voxels)
const WEST_TROUGH = Object.freeze({ x0: 16, x1: 38, z0: 18, z1: 162, floorY: 10, rimY: 20 });
const EAST_TROUGH = Object.freeze({ x0: 210, x1: 232, z0: 18, z1: 162, floorY: 10, rimY: 20 });

const r4 = (n) => Math.round(n * 10000) / 10000;

function toLocalX(gx, cx = DIM_X * 0.5) {
  return r4((gx - cx) * VS);
}
function toLocalY(gy) {
  return r4((gy - GRADE) * VS);
}
function toLocalZ(gz, cz = DIM_Z * 0.5) {
  return r4((gz - cz) * VS);
}

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
});

export const waterRacewayMeta = Object.freeze({
  bakedWaterVoxels: false,
  channels: Object.freeze([
    Object.freeze({
      id: 'west_waterwheel_raceway',
      minX: toLocalX(WEST_TROUGH.x0),
      maxX: toLocalX(WEST_TROUGH.x1 + 1),
      minZ: toLocalZ(WEST_TROUGH.z0),
      maxZ: toLocalZ(WEST_TROUGH.z1 + 1),
      floorY: toLocalY(WEST_TROUGH.floorY),
      rimY: toLocalY(WEST_TROUGH.rimY),
      suggestedWaterSurfaceY: toLocalY(WEST_TROUGH.floorY + 6),
      flowAxis: '+z',
    }),
    Object.freeze({
      id: 'east_waterwheel_raceway',
      minX: toLocalX(EAST_TROUGH.x0),
      maxX: toLocalX(EAST_TROUGH.x1 + 1),
      minZ: toLocalZ(EAST_TROUGH.z0),
      maxZ: toLocalZ(EAST_TROUGH.z1 + 1),
      floorY: toLocalY(EAST_TROUGH.floorY),
      rimY: toLocalY(EAST_TROUGH.rimY),
      suggestedWaterSurfaceY: toLocalY(EAST_TROUGH.floorY + 6),
      flowAxis: '+z',
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_west_waterwheel_raceway',
    kind: 'waterwheel_millrace_flume',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 10450,
    spillRimY: toLocalY(WEST_TROUGH.rimY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'port_west_raceway_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toLocalX(WEST_WHEEL_X), y: toLocalY(WEST_TROUGH.rimY), z: toLocalZ(WEST_TROUGH.z0 + 4) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.65,
      }),
      Object.freeze({
        id: 'port_west_raceway_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLocalX(WEST_WHEEL_X), y: toLocalY(WEST_TROUGH.rimY), z: toLocalZ(PLAN_ZMID) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.875,
      }),
      Object.freeze({
        id: 'port_west_raceway_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: toLocalX(WEST_WHEEL_X), y: toLocalY(WEST_TROUGH.floorY + 2), z: toLocalZ(WEST_TROUGH.z1) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.35,
      }),
    ]),
  }),
  Object.freeze({
    id: 'fc_east_waterwheel_raceway',
    kind: 'waterwheel_millrace_flume',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 10450,
    spillRimY: toLocalY(EAST_TROUGH.rimY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'port_east_raceway_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toLocalX(EAST_WHEEL_X), y: toLocalY(EAST_TROUGH.rimY), z: toLocalZ(EAST_TROUGH.z0 + 4) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.65,
      }),
      Object.freeze({
        id: 'port_east_raceway_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLocalX(EAST_WHEEL_X), y: toLocalY(EAST_TROUGH.rimY), z: toLocalZ(PLAN_ZMID) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.875,
      }),
      Object.freeze({
        id: 'port_east_raceway_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: toLocalX(EAST_WHEEL_X), y: toLocalY(EAST_TROUGH.floorY + 2), z: toLocalZ(EAST_TROUGH.z1) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.35,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'fs_west_headrace_chute',
    kind: 'headrace_chute',
    containerId: 'fc_west_waterwheel_raceway',
    targetContainerId: 'fc_west_waterwheel_raceway',
    localPos: Object.freeze({ x: toLocalX(WEST_WHEEL_X), y: 1.5, z: toLocalZ(WEST_TROUGH.z0) }),
    direction: Object.freeze({ x: 0, y: -0.35, z: 0.9367 }),
    flowRateLs: 18.0,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'fs_east_headrace_chute',
    kind: 'headrace_chute',
    containerId: 'fc_east_waterwheel_raceway',
    targetContainerId: 'fc_east_waterwheel_raceway',
    localPos: Object.freeze({ x: toLocalX(EAST_WHEEL_X), y: 1.5, z: toLocalZ(EAST_TROUGH.z0) }),
    direction: Object.freeze({ x: 0, y: -0.35, z: 0.9367 }),
    flowRateLs: 18.0,
    allowedKinds: Object.freeze(['water']),
  }),
]);

export const hydroRotors = Object.freeze([
  Object.freeze({
    id: 'hr_west_bellows_waterwheel',
    node: WEST_WHEEL_NODE,
    containerId: 'fc_west_waterwheel_raceway',
    pivot: Object.freeze({ x: toLocalX(WEST_WHEEL_X + 0.5), y: toLocalY(WHEEL_Y + 0.5), z: toLocalZ(PLAN_ZMID + 0.5) }),
    axis: Object.freeze({ x: 1, y: 0, z: 0 }),
    bladeRadiusM: r4(26 * VS),
    bucketCount: 16,
  }),
  Object.freeze({
    id: 'hr_east_bellows_waterwheel',
    node: EAST_WHEEL_NODE,
    containerId: 'fc_east_waterwheel_raceway',
    pivot: Object.freeze({ x: toLocalX(EAST_WHEEL_X + 0.5), y: toLocalY(WHEEL_Y + 0.5), z: toLocalZ(PLAN_ZMID + 0.5) }),
    axis: Object.freeze({ x: 1, y: 0, z: 0 }),
    bladeRadiusM: r4(26 * VS),
    bucketCount: 16,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 14.6875,
  depthM: 9.6875,
  storeyHeightsM: Object.freeze([4.125, 3.5]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'triumphal_furnace_through_arch',
      planeCoordM: 4.8438,
      normal: Object.freeze([0, 0, 1]),
      spanM: 14.6875,
      flushFace: false,
      cornerType: 'dry_millrace_quay_wall',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'triumphal_furnace_through_arch',
      planeCoordM: -4.8438,
      normal: Object.freeze([0, 0, -1]),
      spanM: 14.6875,
      flushFace: false,
      cornerType: 'dry_millrace_quay_wall',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_waterwheel_millrace_flank',
      planeCoordM: -7.3438,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.6875,
      flushFace: false,
      cornerType: 'waterwheel_pillow_block_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_waterwheel_millrace_flank',
      planeCoordM: 7.3438,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.6875,
      flushFace: false,
      cornerType: 'waterwheel_pillow_block_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'furnace_arch_south_carriageway',
      at: Object.freeze([0, 0, 4.6938]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 3.5,
      clearHeightM: 3.875,
      thresholdY: 0,
    }),
    Object.freeze({
      socketId: 'sock_south_arch_entry',
      portId: 'door_south_arch_portal',
      role: 'furnace_arch_south_throughway',
      at: Object.freeze([0, 0, 3.625]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 3.5,
      clearHeightM: 3.875,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_waterwheel_furnace_arch',
      minX: -7.3438,
      maxX: 7.3438,
      minZ: -4.8438,
      maxZ: 4.8438,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_ironvein_millrace_foundation',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ironvein_granite_millrace_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironvein_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ironvein_furnace_arch_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironvein_granite_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.75, 7.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_west_bellows_waterwheel',
      kind: 'waterwheel_rotor',
      at: Object.freeze([toLocalX(WEST_WHEEL_X + 0.5), toLocalY(WHEEL_Y + 0.5), toLocalZ(PLAN_ZMID + 0.5)]),
      normal: Object.freeze([-1, 0, 0]),
      clearanceM: 3.25,
    }),
    Object.freeze({
      id: 'fix_east_bellows_waterwheel',
      kind: 'waterwheel_rotor',
      at: Object.freeze([toLocalX(EAST_WHEEL_X + 0.5), toLocalY(WHEEL_Y + 0.5), toLocalZ(PLAN_ZMID + 0.5)]),
      normal: Object.freeze([1, 0, 0]),
      clearanceM: 3.25,
    }),
    Object.freeze({
      id: 'fix_furnace_sluice_gate',
      kind: 'sluice_gate',
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
  ]),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '水力熔炉门',
  nameEn: 'Waterwheel Bellows Furnace Arch',
  shortName: 'cap_iv_waterwheel_furnace_arch',
  category: 'building',
  capitalKey: 'ironvein',
  buildingRole: 'furnace_archway',
  throughPassage: true,
  stories: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  plate: PLATE_Y,
  ridgeY: RIDGE_Y,
  chimneyTopY: CHIMNEY_TOP_Y,
  minY: ORIGIN_Y,
  doorW: 56 / 16,
  doorH: 62 / 16,
  waterRacewayMeta,
  fluidContainers,
  fluidSources,
  hydroRotors,
  frontageSpec,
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

export const interiorMeta = Object.freeze({
  entryId,
  mode: 'procedural',
  stories: 2,
  floors: Object.freeze([0, toLocalY(FLOOR2_Y + 3)]),
  storyHeightsMeters: Object.freeze([4.125, 3.5]),
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  throughPassage: true,
  waterRacewayMeta,
  fluidContainers,
  fluidSources,
  hydroRotors,
  shellSpec: Object.freeze({
    voxelSizeMeters: VS,
    gradeVoxels: GRADE,
    wallThicknessMeters: r4(6 * VS),
    portalClearWidthMeters: r4(56 * VS),
    portalClearHeightMeters: r4(62 * VS),
    flueClearBoreMeters: r4(12 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'triumphal_arch_passage',
      nameZh: '水力熔炉凯旋主道',
      nameEn: 'Triumphal Furnace Archway Passage',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(96),
        maxX: toLocalX(152),
        minY: 0,
        maxY: toLocalY(78),
        minZ: toLocalZ(PLAN_C),
        maxZ: toLocalZ(PLAN_D),
      }),
    }),
    Object.freeze({
      id: 'west_bellows_chamber',
      nameZh: '西侧水轮鼓风室',
      nameEn: 'West Waterwheel Bellows Chamber',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 6),
        maxX: toLocalX(90),
        minY: 0,
        maxY: toLocalY(FLOOR2_Y),
        minZ: toLocalZ(PLAN_C + 6),
        maxZ: toLocalZ(PLAN_D - 6),
      }),
    }),
    Object.freeze({
      id: 'east_furnace_chamber',
      nameZh: '东侧高炉熔炼室',
      nameEn: 'East Blast Furnace Chamber',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(158),
        maxX: toLocalX(PLAN_B - 6),
        minY: 0,
        maxY: toLocalY(FLOOR2_Y),
        minZ: toLocalZ(PLAN_C + 6),
        maxZ: toLocalZ(PLAN_D - 6),
      }),
    }),
    Object.freeze({
      id: 'upper_hydraulic_gallery',
      nameZh: '二层水力传动机械廊',
      nameEn: 'Upper Hydraulic Transmission Gallery',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 6),
        maxX: toLocalX(PLAN_B - 6),
        minY: toLocalY(FLOOR2_Y + 4),
        maxY: toLocalY(PLATE_Y - 2),
        minZ: toLocalZ(PLAN_C + 6),
        maxZ: toLocalZ(PLAN_D - 6),
      }),
    }),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Balanced orthogonal masonry painter keeping rich tonal fidelity under 335k LOD0 warn budget
function makeOrthoAshlar(hex, plane, courseH = 8, blockW = 18) {
  const basePaint = paint('ashlar', hex);
  const mortar = shiftHex(hex, -18);
  const damp = shiftHex(hex, -22);
  const hi = shiftHex(hex, 10);
  const lo = shiftHex(hex, -10);
  return (x, y, z) => {
    const qx = x & ~1;
    const qy = y & ~1;
    const qz = z & ~1;
    if (plane === 'xz') {
      if (qx % 12 === 0 || qz % 12 === 0) return mortar;
      const cell = ((Math.floor(qx / 12) * 3 + Math.floor(qz / 12) * 5) & 3);
      return cell === 0 ? lo : cell === 3 ? hi : basePaint(qx, qy, qz);
    }
    const u = plane === 'xy' ? qx : qz;
    const cy = Math.floor(qy / courseH);
    if (qy % courseH === 0) return mortar;
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    if (((uShift % blockW) + blockW) % blockW === 0) return mortar;
    if (qy <= GRADE + 4 && ((u * 7 + qy * 11) & 7) === 0) return damp;
    const blk = Math.floor(uShift / blockW);
    const mod = ((blk * 5 + cy * 3) % 4 + 4) % 4;
    if (mod === 0) return lo;
    if (mod === 3) return hi;
    return basePaint(qx, qy, qz);
  };
}

function makeQuantized(surface, hex) {
  const fn = paint(surface, hex);
  return (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
}

function makeMaterials() {
  return {
    graniteDeep: makeQuantized('ashlar', 0x282626),
    graniteXY: makeOrthoAshlar(0x4a4644, 'xy', 8, 18),
    graniteZY: makeOrthoAshlar(0x4a4644, 'zy', 8, 18),
    graniteMid: makeQuantized('ashlar', 0x474341),
    graniteWarm: makeQuantized('ashlar', 0x5c5652),
    graniteTrim: makeQuantized('ashlar', 0x766f68),
    graniteLight: makeQuantized('ashlar', 0x8e857b),
    graniteFloor: makeOrthoAshlar(0x423e3c, 'xz', 8, 14),
    troughStone: makeOrthoAshlar(0x363434, 'xz', 8, 12),
    sootBrick: makeQuantized('ashlar', 0x2d2929),
    copperRoof: makeQuantized('tile', 0x8f4c32),
    copperTrim: makeQuantized('metal', 0xaa623d),
    brassMetal: makeQuantized('metal', 0xc29546),
    ironDark: makeQuantized('metal', 0x343840),
    ironLight: makeQuantized('metal', 0x505662),
    timberDark: makeQuantized('timber', 0x463020),
    timberMid: makeQuantized('timber', 0x65462f),
    emberCore: (x, y, z) => (((x + y + z) & 2) === 0 ? 0xff7a1f : 0xff9d3a),
    emberBright: (x, y, z) => (((x + z) & 1) === 0 ? 0xffc65a : 0xffe082),
    bannerRed: 0x9b2d22,
    bannerCopper: 0xb64a2a,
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

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_ASHLAR) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        const c = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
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

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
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
  };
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
    (occ.minY - pivotVox[1]) * VS,
    (occ.cz - pivotVox[2]) * VS
  );
  return {
    name: childName,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: [...worldPos],
    pivot: [...worldPos],
    rotation: [0, 0, 0],
    buffers: bufs,
    children: [],
  };
}

function buildWaterwheelSubGrid(m) {
  const wX = 16;
  const wY = 56;
  const wZ = 56;
  const wg = grid(wX, wY, wZ, VS);
  const cy = 28;
  const cz = 28;
  const rOuter = 25;
  const rInner = 19;

  // Forged-iron hub core & brass mounting collar
  fillBox(wg, 3, cy - 5, cz - 5, wX - 4, cy + 5, cz + 5, m.ironDark, MAT_IRON);
  fillBox(wg, 1, cy - 4, cz - 4, wX - 2, cy + 4, cz + 4, m.brassMetal, MAT_BRASS);

  // Twin iron-and-brass cheek shroud rims
  for (let dy = -rOuter; dy <= rOuter; dy += 1) {
    for (let dz = -rOuter; dz <= rOuter; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist >= rInner && dist <= rOuter) {
        const isBrass = dist >= rOuter - 2;
        const col = isBrass ? m.brassMetal : m.ironDark;
        const mat = isBrass ? MAT_BRASS : MAT_IRON;
        fillBox(wg, 1, cy + dy, cz + dz, 3, cy + dy, cz + dz, col, mat);
        fillBox(wg, wX - 4, cy + dy, cz + dz, wX - 2, cy + dy, cz + dz, col, mat);
      }
    }
  }

  // 8 radial oak spokes & 16 timber-and-brass water paddles
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    if (i % 2 === 0) {
      for (let r = 4; r <= rInner; r += 1) {
        const py = cy + Math.round(sa * r);
        const pz = cz + Math.round(ca * r);
        fillBox(wg, 2, py, pz, 3, py, pz, m.timberMid, MAT_TIMBER);
        fillBox(wg, wX - 4, py, pz, wX - 3, py, pz, m.timberMid, MAT_TIMBER);
      }
    }
    for (let r = rInner - 1; r <= rOuter + 1; r += 1) {
      const py = cy + Math.round(sa * r);
      const pz = cz + Math.round(ca * r);
      const isTip = r >= rOuter;
      fillBox(
        wg,
        3,
        py,
        pz,
        wX - 4,
        py,
        pz,
        isTip ? m.brassMetal : m.timberDark,
        isTip ? MAT_BRASS : MAT_TIMBER
      );
    }
  }
  return wg;
}

function buildSluiceGateSubGrid(m) {
  // Swung-open forged-iron & brass wicket gate leaf projecting cleanly along +Z (0 pier overlap!)
  const gg = grid(4, 34, 12, VS);
  fillBox(gg, 0, 0, 0, 3, 33, 11, m.ironDark, MAT_IRON);
  clearBox(gg, 0, 18, 3, 3, 28, 8);
  fillBox(gg, 1, 18, 5, 2, 28, 6, m.brassMetal, MAT_BRASS);
  fillBox(gg, 0, 14, 0, 3, 16, 11, m.brassMetal, MAT_BRASS);
  fillBox(gg, 0, 31, 0, 3, 33, 11, m.copperTrim, MAT_FORGED);
  fillBox(gg, 0, 0, 0, 3, 33, 1, m.brassMetal, MAT_BRASS);
  return gg;
}

/* ============================================================================
 * 1. Grounded Granite Foundation, Roadbed & 100% Dry Closed-Shell Raceways
 * ========================================================================== */

function buildFoundationAndRaceways(g, m) {
  fillBox(g, PLAN_A - 4, 0, PLAN_C - 6, PLAN_B + 4, GRADE - 2, PLAN_D + 6, m.graniteDeep, MAT_STONE);
  fillBox(g, PLAN_A - 2, GRADE - 1, PLAN_C - 4, PLAN_B + 2, GRADE, PLAN_D + 4, m.graniteFloor, MAT_ASHLAR);

  fillBox(g, 92, GRADE, PLAN_C - 4, 96, GRADE + 2, PLAN_D + 4, m.graniteTrim, MAT_ASHLAR);
  fillBox(g, 152, GRADE, PLAN_C - 4, 156, GRADE + 2, PLAN_D + 4, m.graniteTrim, MAT_ASHLAR);

  // Twin recessed dry masonry waterwheel raceways (0 water voxels!)
  for (const [side, tr] of [['west', WEST_TROUGH], ['east', EAST_TROUGH]]) {
    const outerWallX0 = side === 'west' ? tr.x0 - 6 : tr.x1 + 1;
    const outerWallX1 = side === 'west' ? tr.x0 - 1 : tr.x1 + 6;
    const innerWallX0 = side === 'west' ? tr.x1 + 1 : tr.x0 - 6;
    const innerWallX1 = side === 'west' ? tr.x1 + 6 : tr.x0 - 1;

    fillBox(g, outerWallX0, 0, tr.z0 - 4, innerWallX1, tr.floorY, tr.z1 + 4, m.graniteDeep, MAT_STONE);
    fillBox(g, tr.x0, tr.floorY - 1, tr.z0, tr.x1, tr.floorY, tr.z1, m.troughStone, MAT_ASHLAR);
    for (let rz = tr.z0 + 12; rz <= tr.z1 - 12; rz += 24) {
      fillBox(g, tr.x0 + 1, tr.floorY + 1, rz, tr.x1 - 1, tr.floorY + 1, rz + 2, m.graniteDeep, MAT_STONE);
    }

    fillBox(g, outerWallX0, tr.floorY, tr.z0 - 4, outerWallX1, tr.rimY, tr.z1 + 4, m.graniteMid, MAT_ASHLAR);
    fillBox(g, outerWallX0 - 1, tr.rimY + 1, tr.z0 - 4, outerWallX1 + 1, tr.rimY + 2, tr.z1 + 4, m.graniteTrim, MAT_ASHLAR);
    fillBox(g, innerWallX0, tr.floorY, tr.z0 - 4, innerWallX1, tr.rimY + 2, tr.z1 + 4, m.graniteMid, MAT_ASHLAR);

    // Sluice-gate stone piers & iron windlass crossbars at North and South ends
    for (const sz of [tr.z0 - 4, tr.z1 - 2]) {
      fillBox(g, outerWallX0 - 1, tr.rimY + 2, sz, outerWallX1 + 1, tr.rimY + 18, sz + 6, m.graniteWarm, MAT_ASHLAR);
      fillBox(g, outerWallX0 - 2, tr.rimY + 18, sz - 1, outerWallX1 + 2, tr.rimY + 20, sz + 7, m.graniteTrim, MAT_ASHLAR);
      fillBox(g, innerWallX0, tr.rimY + 2, sz, innerWallX1, tr.rimY + 18, sz + 6, m.graniteWarm, MAT_ASHLAR);
      fillBox(g, outerWallX1, tr.rimY + 14, sz + 2, innerWallX0, tr.rimY + 17, sz + 4, m.ironDark, MAT_IRON);
    }

    // Heavy masonry axle pillow-block pier on outer retaining wall at mid-raceway
    fillBox(g, outerWallX0 - 2, tr.rimY, PLAN_ZMID - 12, outerWallX1 + 2, 46, PLAN_ZMID + 12, m.graniteWarm, MAT_ASHLAR);
    fillBox(g, outerWallX0 - 3, 46, PLAN_ZMID - 13, outerWallX1 + 3, 49, PLAN_ZMID + 13, m.graniteTrim, MAT_ASHLAR);
    fillBox(g, outerWallX0 + 1, 40, PLAN_ZMID - 6, outerWallX1 + 1, 50, PLAN_ZMID + 6, m.ironDark, MAT_IRON);

    // Guarantee dry air cavity above trough floor
    clearBox(g, tr.x0, tr.floorY + 1, tr.z0, tr.x1, tr.rimY + 8, tr.z1);
  }
}

/* ============================================================================
 * 2. Monumental Gatehouse Shell, Vaulted Through-Passage & 2F Gallery
 * ========================================================================== */

function buildMainGatehouseShell(g, m) {
  const wallT = 6;

  fillBox(g, PLAN_A, GRADE, PLAN_C, PLAN_B, PLATE_Y, PLAN_C + wallT - 1, m.graniteXY, MAT_ASHLAR);
  fillBox(g, PLAN_A, GRADE, PLAN_D - wallT + 1, PLAN_B, PLATE_Y, PLAN_D, m.graniteXY, MAT_ASHLAR);
  fillBox(g, PLAN_A, GRADE, PLAN_C + wallT, PLAN_A + wallT - 1, PLATE_Y, PLAN_D - wallT, m.graniteZY, MAT_ASHLAR);
  fillBox(g, PLAN_B - wallT + 1, GRADE, PLAN_C + wallT, PLAN_B, PLATE_Y, PLAN_D - wallT, m.graniteZY, MAT_ASHLAR);

  fillBox(g, 90, GRADE, PLAN_C + wallT, 95, FLOOR2_Y, PLAN_D - wallT, m.graniteWarm, MAT_ASHLAR);
  fillBox(g, 153, GRADE, PLAN_C + wallT, 158, FLOOR2_Y, PLAN_D - wallT, m.graniteWarm, MAT_ASHLAR);

  fillBox(g, PLAN_A + wallT, GRADE - 1, PLAN_C + wallT, 89, GRADE, PLAN_D - wallT, m.graniteFloor, MAT_ASHLAR);
  fillBox(g, 159, GRADE - 1, PLAN_C + wallT, PLAN_B - wallT, GRADE, PLAN_D - wallT, m.graniteFloor, MAT_ASHLAR);

  fillBox(g, PLAN_A + 2, FLOOR2_Y, PLAN_C + 2, PLAN_B - 2, FLOOR2_Y + 3, PLAN_D - 2, m.graniteFloor, MAT_ASHLAR);

  // Carve central vaulted triumphal through-passage
  const archHalf = 28;
  const springY = 50;
  for (let z = PLAN_C - 2; z <= PLAN_D + 2; z += 1) {
    clearBox(g, PLAN_MID - archHalf, GRADE + 1, z, PLAN_MID + archHalf, springY, z);
    for (let dy = 1; dy <= archHalf; dy += 1) {
      const y = springY + dy;
      const dxMax = Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dy * dy)));
      clearBox(g, PLAN_MID - dxMax, y, z, PLAN_MID + dxMax, y, z);
    }
  }

  // Interior transverse granite vault ribs
  for (const rz of [54, 78, 102, 126]) {
    for (let dy = 0; dy <= archHalf; dy += 1) {
      const y = springY + dy;
      const dxMax = Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dy * dy)));
      for (const sx of [-1, 1]) {
        const rx = PLAN_MID + sx * Math.max(0, dxMax - 1);
        fillBox(g, rx, y, rz - 1, rx + sx * 1, y, rz + 1, m.graniteTrim, MAT_ASHLAR);
      }
    }
    fillBox(g, 96, GRADE + 1, rz - 1, 97, springY, rz + 1, m.graniteTrim, MAT_ASHLAR);
    fillBox(g, 151, GRADE + 1, rz - 1, 152, springY, rz + 1, m.graniteTrim, MAT_ASHLAR);
  }

  // Raised cast-iron portcullis grate tucked beneath arch crowns
  for (const pz of [PLAN_C + 2, PLAN_D - 2]) {
    fillBox(g, PLAN_MID - 22, 68, pz, PLAN_MID + 22, 70, pz, m.ironDark, MAT_IRON);
    for (let px = PLAN_MID - 20; px <= PLAN_MID + 20; px += 8) {
      fillBox(g, px, 64, pz, px + 1, 76, pz, m.ironDark, MAT_IRON);
    }
  }

  // Arched interior doorways into West Bellows Room & East Furnace Room
  for (const [dx0, dx1] of [[89, 96], [152, 159]]) {
    clearBox(g, dx0, GRADE + 1, 78, dx1, 52, 102);
    for (let dy = 1; dy <= 10; dy += 1) {
      const dzMax = Math.floor(Math.sqrt(Math.max(0, 12 * 12 - dy * dy)));
      clearBox(g, dx0, 52 + dy, 90 - dzMax, dx1, 52 + dy, 90 + dzMax);
    }
    fillBox(g, dx0, GRADE + 1, 76, dx1, 54, 77, m.graniteTrim, MAT_ASHLAR);
    fillBox(g, dx0, GRADE + 1, 103, dx1, 54, 104, m.graniteTrim, MAT_ASHLAR);
  }

  // Horizontal masonry stringcourses & corbelled cornices wrapping all 4 facades
  for (const [cy, proj, h] of [
    [GRADE + 2, 2, 3],
    [FLOOR2_Y - 2, 3, 4],
    [PLATE_Y - 6, 2, 3],
    [PLATE_Y - 2, 4, 4],
  ]) {
    fillBox(g, PLAN_A - proj, cy, PLAN_C - proj, PLAN_B + proj, cy + h - 1, PLAN_C + 1, m.graniteTrim, MAT_ASHLAR);
    fillBox(g, PLAN_A - proj, cy, PLAN_D - 1, PLAN_B + proj, cy + h - 1, PLAN_D + proj, m.graniteTrim, MAT_ASHLAR);
    fillBox(g, PLAN_A - proj, cy, PLAN_C - proj, PLAN_A + 1, cy + h - 1, PLAN_D + proj, m.graniteTrim, MAT_ASHLAR);
    fillBox(g, PLAN_B - 1, cy, PLAN_C - proj, PLAN_B + proj, cy + h - 1, PLAN_D + proj, m.graniteTrim, MAT_ASHLAR);
  }

  for (let cx = PLAN_A + 6; cx <= PLAN_B - 6; cx += 12) {
    for (const cz of [PLAN_C - 3, PLAN_D + 1]) {
      fillBox(g, cx, FLOOR2_Y - 5, cz, cx + 4, FLOOR2_Y - 3, cz + 2, m.graniteLight, MAT_ASHLAR);
      fillBox(g, cx, PLATE_Y - 9, cz, cx + 4, PLATE_Y - 7, cz + 2, m.graniteLight, MAT_ASHLAR);
    }
  }
  for (let cz = PLAN_C + 8; cz <= PLAN_D - 8; cz += 12) {
    for (const cx of [PLAN_A - 3, PLAN_B + 1]) {
      fillBox(g, cx, FLOOR2_Y - 5, cz, cx + 2, FLOOR2_Y - 3, cz + 4, m.graniteLight, MAT_ASHLAR);
      fillBox(g, cx, PLATE_Y - 9, cz, cx + 2, PLATE_Y - 7, cz + 4, m.graniteLight, MAT_ASHLAR);
    }
  }
}

/* ============================================================================
 * 3. Twin Blast-Furnace Chimney Towers with TRUE Continuous Hollow Flues
 * ========================================================================== */

function buildTwinFurnaceChimneys(g, m) {
  const chimneys = [
    { cx: 66, cz: 90, isPrimary: false },
    { cx: 182, cz: 90, isPrimary: true },
  ];

  for (const ch of chimneys) {
    const x0 = ch.cx - 14;
    const x1 = ch.cx + 14;
    const z0 = ch.cz - 14;
    const z1 = ch.cz + 14;

    fillBox(g, x0 + 2, GRADE + 1, z0 + 2, x1 - 2, 54, z1 - 2, m.graniteWarm, MAT_ASHLAR);
    const openX0 = ch.isPrimary ? x0 + 1 : x0 + 6;
    const openX1 = ch.isPrimary ? x1 - 6 : x1 - 1;
    clearBox(g, openX0, GRADE + 5, ch.cz - 7, openX1, 38, ch.cz + 7);
    fillBox(g, ch.cx - 6, GRADE + 5, ch.cz - 6, ch.cx + 6, GRADE + 9, ch.cz + 6, m.emberCore, MAT_LAMP);
    fillBox(g, ch.cx - 3, GRADE + 10, ch.cz - 3, ch.cx + 3, GRADE + 11, ch.cz + 3, m.emberBright, MAT_LAMP);

    const grateX = ch.isPrimary ? x0 + 2 : x1 - 2;
    fillBox(g, grateX, 36, ch.cz - 8, grateX, 39, ch.cz + 8, m.ironDark, MAT_IRON);
    for (let gz = ch.cz - 6; gz <= ch.cz + 6; gz += 4) {
      fillBox(g, grateX, GRADE + 6, gz, grateX, 36, gz, m.ironDark, MAT_IRON);
    }

    fillBox(g, x0 + 3, 54, z0 + 3, x1 - 3, PLATE_Y + 24, z1 - 3, m.graniteMid, MAT_ASHLAR);
    fillBox(g, x0 + 5, PLATE_Y + 24, z0 + 5, x1 - 5, CHIMNEY_TOP_Y - 10, z1 - 5, m.graniteWarm, MAT_ASHLAR);

    for (const bandY of [PLATE_Y + 22, PLATE_Y + 42, PLATE_Y + 60, CHIMNEY_TOP_Y - 12]) {
      fillBox(g, x0 + 4, bandY, z0 + 4, x1 - 4, bandY + 2, z1 - 4, m.ironDark, MAT_IRON);
    }
    for (const sx of [x0 + 4, x1 - 5]) {
      for (const sz of [z0 + 4, z1 - 5]) {
        fillBox(g, sx, PLATE_Y + 20, sz, sx + 1, CHIMNEY_TOP_Y - 10, sz + 1, m.ironLight, MAT_IRON);
      }
    }

    fillBox(g, x0 + 3, CHIMNEY_TOP_Y - 10, z0 + 3, x1 - 3, CHIMNEY_TOP_Y - 6, z1 - 3, m.graniteTrim, MAT_ASHLAR);
    fillBox(g, x0 + 2, CHIMNEY_TOP_Y - 5, z0 + 2, x1 - 2, CHIMNEY_TOP_Y - 2, z1 - 2, m.ironDark, MAT_IRON);
    fillBox(g, x0 + 3, CHIMNEY_TOP_Y - 1, z0 + 3, x1 - 3, CHIMNEY_TOP_Y, z1 - 3, m.copperTrim, MAT_FORGED);

    fillBox(g, ch.cx - 7, 38, ch.cz - 7, ch.cx + 7, CHIMNEY_TOP_Y, ch.cz + 7, m.sootBrick, MAT_STONE);
    clearBox(g, ch.cx - 5, 36, ch.cz - 5, ch.cx + 5, CHIMNEY_TOP_Y + 2, ch.cz + 5);
  }
}

/* ============================================================================
 * 4. Copper-Tiled Pitched Gable Roof, Crow-Stepped Gables & Fire Cauldrons
 * ========================================================================== */

function buildCopperGableRoof(g, m) {
  const rx0 = PLAN_A - 4;
  const rx1 = PLAN_B + 4;
  const halfSpan = Math.floor((PLAN_D - PLAN_C) / 2) + 4;
  const roofH = RIDGE_Y - PLATE_Y;

  for (let dz = 0; dz <= halfSpan; dz += 1) {
    const t = 1 - dz / halfSpan;
    const ry = PLATE_Y + Math.round(t * roofH);
    for (const sz of [-1, 1]) {
      const z = PLAN_ZMID + sz * dz;
      for (let x = rx0; x <= rx1; x += 1) {
        const isSeam = (x - rx0) % 14 === 0;
        const col = isSeam ? m.copperTrim(x, ry, z) : m.copperRoof(x, ry, z);
        const mat = isSeam ? MAT_FORGED : MAT_TILE;
        g.set(x, ry, z, col, mat);
        g.set(x, ry + 1, z, col, mat);
        if (ry > PLATE_Y) {
          g.set(x, ry - 1, z, m.timberDark(x, ry - 1, z), MAT_TIMBER);
        }
      }
    }
  }

  fillBox(g, rx0 - 1, RIDGE_Y + 1, PLAN_ZMID - 2, rx1 + 1, RIDGE_Y + 4, PLAN_ZMID + 2, m.brassMetal, MAT_BRASS);
  for (let fx = PLAN_A + 12; fx <= PLAN_B - 12; fx += 28) {
    fillBox(g, fx, RIDGE_Y + 4, PLAN_ZMID - 1, fx + 2, RIDGE_Y + 10, PLAN_ZMID + 1, m.ironLight, MAT_IRON);
  }

  for (const gx of [PLAN_A, PLAN_B - 5]) {
    for (let dz = 0; dz <= halfSpan - 4; dz += 1) {
      const stepY = PLATE_Y + Math.floor(((1 - dz / (halfSpan - 4)) * (roofH + 8)) / 6) * 6;
      for (const sz of [-1, 1]) {
        const z = PLAN_ZMID + sz * dz;
        fillBox(g, gx, PLATE_Y, z, gx + 5, stepY, z, m.graniteWarm, MAT_ASHLAR);
        fillBox(g, gx - 1, stepY + 1, z, gx + 6, stepY + 2, z, m.graniteTrim, MAT_ASHLAR);
      }
    }
  }

  for (const [dz, dir] of [[PLAN_D, 1], [PLAN_C, -1]]) {
    const faceZ = dz + dir * 2;
    for (let dy = 0; dy <= 22; dy += 1) {
      const hw = Math.max(4, 24 - Math.floor(dy * 0.9));
      fillBox(g, PLAN_MID - hw, PLATE_Y + dy, Math.min(dz, faceZ), PLAN_MID + hw, PLATE_Y + dy, Math.max(dz, faceZ), m.graniteWarm, MAT_ASHLAR);
      fillBox(g, PLAN_MID - hw - 1, PLATE_Y + dy, faceZ, PLAN_MID - hw, PLATE_Y + dy + 1, faceZ + dir, m.graniteTrim, MAT_ASHLAR);
      fillBox(g, PLAN_MID + hw, PLATE_Y + dy, faceZ, PLAN_MID + hw + 1, PLATE_Y + dy + 1, faceZ + dir, m.graniteTrim, MAT_ASHLAR);
    }
    fillBox(g, PLAN_MID - 8, PLATE_Y + 6, faceZ + dir, PLAN_MID + 8, PLATE_Y + 16, faceZ + dir, m.ironDark, MAT_IRON);
    fillBox(g, PLAN_MID - 5, PLATE_Y + 8, faceZ + dir * 2, PLAN_MID + 5, PLATE_Y + 14, faceZ + dir * 2, m.brassMetal, MAT_BRASS);
  }

  // Twin Rooftop Roaring Copper Fire-Cauldrons
  for (const bx of [86, 162]) {
    const bz = PLAN_D - 8;
    fillBox(g, bx - 6, PLATE_Y + 2, bz - 6, bx + 6, PLATE_Y + 12, bz + 6, m.graniteWarm, MAT_ASHLAR);
    fillBox(g, bx - 7, PLATE_Y + 13, bz - 7, bx + 7, PLATE_Y + 15, bz + 7, m.graniteTrim, MAT_ASHLAR);
    fillBox(g, bx - 6, PLATE_Y + 16, bz - 6, bx + 6, PLATE_Y + 24, bz + 6, m.copperTrim, MAT_FORGED);
    fillBox(g, bx - 7, PLATE_Y + 22, bz - 7, bx + 7, PLATE_Y + 24, bz + 7, m.ironDark, MAT_IRON);
    clearBox(g, bx - 4, PLATE_Y + 19, bz - 4, bx + 4, PLATE_Y + 24, bz + 4);
    fillBox(g, bx - 4, PLATE_Y + 20, bz - 4, bx + 4, PLATE_Y + 25, bz + 4, m.emberCore, MAT_LAMP);
    fillBox(g, bx - 2, PLATE_Y + 26, bz - 2, bx + 2, PLATE_Y + 28, bz + 2, m.emberBright, MAT_LAMP);
  }

  // Re-enforce twin chimney hollow flues through the roof slope
  for (const cx of [66, 182]) {
    clearBox(g, cx - 5, 36, PLAN_ZMID - 5, cx + 5, CHIMNEY_TOP_Y + 2, PLAN_ZMID + 5);
  }
}

/* ============================================================================
 * 5. Four-Facade Relief, Zero-Occlusion Arched Windows & Bracketed Banners
 * ========================================================================== */

// Zero-occlusion arched window: mullions flush at outer wall plane, rectangular glass below springY - 1 at d = -3.2
function carveArchedWindowZ(g, stamp, m, cx, y0, y1, wallZ, dir, halfW, glassRaw, isFar) {
  const zIn = dir > 0 ? wallZ - 6 : wallZ;
  const zOut = dir > 0 ? wallZ : wallZ + 6;
  const springY = y1 - halfW;
  const zGlass = wallZ - dir * 3.2;

  clearBox(g, cx - halfW, y0, zIn - 2, cx + halfW, springY, zOut + 2);
  for (let dy = 1; dy <= halfW; dy += 1) {
    const dxMax = Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy)));
    clearBox(g, cx - dxMax, springY + dy, zIn - 2, cx + dxMax, springY + dy, zOut + 2);
  }

  fillBox(g, cx - halfW - 3, y0 - 3, wallZ + dir * 1, cx + halfW + 3, y0 - 1, wallZ + dir * 3, m.graniteLight, MAT_ASHLAR);
  fillBox(g, cx - halfW - 3, y0, wallZ + dir * 1, cx - halfW - 1, springY, wallZ + dir * 2, m.graniteTrim, MAT_ASHLAR);
  fillBox(g, cx + halfW + 1, y0, wallZ + dir * 1, cx + halfW + 3, springY, wallZ + dir * 2, m.graniteTrim, MAT_ASHLAR);
  archRing(stamp, {
    center: cx,
    spring: springY,
    radius: halfW + 1,
    thickness: 3,
    depth: 3,
    stone: m.graniteTrim,
    joint: m.graniteMid,
    key: m.copperTrim,
  });

  if (!isFar) {
    fillBox(g, cx, y0, wallZ, cx, y1 - 1, wallZ, m.copperTrim, MAT_FORGED);
    const midY = Math.floor((y0 + springY) / 2);
    fillBox(g, cx - halfW, midY, wallZ, cx + halfW, midY, wallZ, m.copperTrim, MAT_FORGED);
  }

  // Rectangular glass seated strictly below springY - 1 at d = -3.2 (zero arch spandrel occlusion!)
  const rectH = Math.max(4, (springY - 1) - (y0 + 1));
  glassRaw.push({
    gx: cx + 0.5,
    gy: y0 + 1 + rectH * 0.5,
    gz: zGlass + 0.5,
    rot: [0, dir > 0 ? 0 : Math.PI, 0],
    size: [r4((halfW * 2 - 2) * VS), r4(rectH * VS)],
    tint: 0xd9edf4,
  });
}

function carveArchedWindowX(g, stamp, m, cz, y0, y1, wallX, dir, halfW, glassRaw, isFar) {
  const xIn = dir > 0 ? wallX - 6 : wallX;
  const xOut = dir > 0 ? wallX : wallX + 6;
  const springY = y1 - halfW;
  const xGlass = wallX - dir * 3.2;

  clearBox(g, xIn - 2, y0, cz - halfW, xOut + 2, springY, cz + halfW);
  for (let dy = 1; dy <= halfW; dy += 1) {
    const dzMax = Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy)));
    clearBox(g, xIn - 2, springY + dy, cz - dzMax, xOut + 2, springY + dy, cz + dzMax);
  }

  fillBox(g, wallX + dir * 1, y0 - 3, cz - halfW - 3, wallX + dir * 3, y0 - 1, cz + halfW + 3, m.graniteLight, MAT_ASHLAR);
  fillBox(g, wallX + dir * 1, y0, cz - halfW - 3, wallX + dir * 2, springY, cz - halfW - 1, m.graniteTrim, MAT_ASHLAR);
  fillBox(g, wallX + dir * 1, y0, cz + halfW + 1, wallX + dir * 2, springY, cz + halfW + 3, m.graniteTrim, MAT_ASHLAR);
  archRing(stamp, {
    center: cz,
    spring: springY,
    radius: halfW + 1,
    thickness: 3,
    depth: 3,
    stone: m.graniteTrim,
    joint: m.graniteMid,
    key: m.copperTrim,
  });

  if (!isFar) {
    fillBox(g, wallX, y0, cz, wallX, y1 - 1, cz, m.copperTrim, MAT_FORGED);
    const midY = Math.floor((y0 + springY) / 2);
    fillBox(g, wallX, midY, cz - halfW, wallX, midY, cz + halfW, m.copperTrim, MAT_FORGED);
  }

  const rectH = Math.max(4, (springY - 1) - (y0 + 1));
  glassRaw.push({
    gx: xGlass + 0.5,
    gy: y0 + 1 + rectH * 0.5,
    gz: cz + 0.5,
    rot: [0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0],
    size: [r4((halfW * 2 - 2) * VS), r4(rectH * VS)],
    tint: 0xd9edf4,
  });
}

function stampBannerBracketZ(g, bx, topY, zWall, dirZ, m) {
  const zBar = zWall + dirZ * 6;
  const zLo = Math.min(zWall + dirZ, zBar);
  const zHi = Math.max(zWall + dirZ, zBar);
  fillBox(g, bx - 1, topY, zLo, bx + 1, topY + 2, zHi, m.ironDark, MAT_IRON);
  fillBox(g, bx - 7, topY, zBar, bx + 7, topY + 1, zBar, m.ironDark, MAT_IRON);
  for (const cx of [bx - 5, bx, bx + 5]) {
    fillBox(g, cx, topY, zBar, cx, topY + 1, zBar, m.brassMetal, MAT_BRASS);
  }
}

function buildFourFacadeRelief(g, m, glassRaw, clothRaw, isFar) {
  const frontStamp = typedWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  const rearStamp = typedWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  const leftStamp = typedWallFrame(g, 'left', PLAN_A, MAT_ASHLAR);
  const rightStamp = typedWallFrame(g, 'right', PLAN_B, MAT_ASHLAR);

  const frontRearPierXs = [PLAN_A + 5, 88, 160, PLAN_B - 5];
  for (const [stamp, zFace, dir] of [
    [frontStamp, PLAN_D, 1],
    [rearStamp, PLAN_C, -1],
  ]) {
    for (const px of frontRearPierXs) {
      steppedPier(stamp, {
        center: px,
        base: GRADE,
        spring: PLATE_Y - 4,
        half: 4,
        stone: m.graniteWarm,
        trim: m.graniteTrim,
      });
    }

    archRing(stamp, {
      center: PLAN_MID,
      spring: 50,
      radius: 28,
      thickness: 6,
      depth: 4,
      stone: m.graniteTrim,
      joint: m.graniteDeep,
      key: m.copperTrim,
    });
    fillBox(g, PLAN_MID - 4, 78, zFace + dir * 1, PLAN_MID + 4, 88, zFace + dir * 5, m.graniteLight, MAT_ASHLAR);
    fillBox(g, PLAN_MID - 2, 81, zFace + dir * 6, PLAN_MID + 2, 85, zFace + dir * 6, m.brassMetal, MAT_BRASS);

    // 1F Framed Masonry Relief Panels on West & East Pier Fronts/Rears
    for (const nx of [66, 182]) {
      fillBox(g, nx - 11, GRADE + 10, zFace + dir * 1, nx + 11, GRADE + 12, zFace + dir * 3, m.graniteTrim, MAT_ASHLAR);
      fillBox(g, nx - 11, FLOOR2_Y - 14, zFace + dir * 1, nx + 11, FLOOR2_Y - 12, zFace + dir * 3, m.graniteTrim, MAT_ASHLAR);
      fillBox(g, nx - 11, GRADE + 10, zFace + dir * 1, nx - 9, FLOOR2_Y - 12, zFace + dir * 3, m.graniteTrim, MAT_ASHLAR);
      fillBox(g, nx + 9, GRADE + 10, zFace + dir * 1, nx + 11, FLOOR2_Y - 12, zFace + dir * 3, m.graniteTrim, MAT_ASHLAR);
      fillBox(g, nx - 1, GRADE + 14, zFace + dir * 1, nx + 1, FLOOR2_Y - 16, zFace + dir * 2, m.ironDark, MAT_IRON);
      fillBox(g, nx - 3, GRADE + 34, zFace + dir * 2, nx + 3, GRADE + 40, zFace + dir * 3, m.brassMetal, MAT_BRASS);
    }

    for (const wx of [66, PLAN_MID, 182]) {
      carveArchedWindowZ(g, stamp, m, wx, FLOOR2_Y + 12, PLATE_Y - 16, zFace, dir, 9, glassRaw, isFar);
    }
    for (const wx of [100, 148]) {
      carveArchedWindowZ(g, stamp, m, wx, FLOOR2_Y + 16, PLATE_Y - 20, zFace, dir, 5, glassRaw, isFar);
    }
  }

  for (const [stamp, xFace, dir] of [
    [leftStamp, PLAN_A, -1],
    [rightStamp, PLAN_B, 1],
  ]) {
    for (const pz of [PLAN_C + 5, 66, 114, PLAN_D - 5]) {
      steppedPier(stamp, {
        center: pz,
        base: GRADE,
        spring: PLATE_Y - 4,
        half: 4,
        stone: m.graniteWarm,
        trim: m.graniteTrim,
      });
    }

    for (const pipeZ of [54, 126]) {
      fillBox(g, xFace + dir * 1, GRADE + 14, pipeZ - 2, xFace + dir * 4, PLATE_Y - 14, pipeZ + 2, m.copperTrim, MAT_FORGED);
      for (let py = GRADE + 22; py <= PLATE_Y - 20; py += 20) {
        fillBox(g, xFace + dir * 1, py, pipeZ - 3, xFace + dir * 5, py + 2, pipeZ + 3, m.ironDark, MAT_IRON);
      }
    }

    for (const wz of [52, PLAN_ZMID, 128]) {
      carveArchedWindowX(g, stamp, m, wz, FLOOR2_Y + 14, PLATE_Y - 16, xFace, dir, 8, glassRaw, isFar);
    }

    fillBox(g, xFace + dir * 1, 34, PLAN_ZMID - 10, xFace + dir * 5, 54, PLAN_ZMID + 10, m.graniteTrim, MAT_ASHLAR);
    fillBox(g, xFace + dir * 2, 38, PLAN_ZMID - 6, xFace + dir * 6, 50, PLAN_ZMID + 6, m.ironDark, MAT_IRON);
  }

  // Four Billowing Ironvein Crimson-Copper War Banners (iron rod -> brass collars, 0 floating cloth)
  const bannerSpecs = [
    { gx: 88, zWall: PLAN_D, dir: 1, rot: [0, 0, 0], tint: m.bannerRed },
    { gx: 160, zWall: PLAN_D, dir: 1, rot: [0, 0, 0], tint: m.bannerCopper },
    { gx: 88, zWall: PLAN_C, dir: -1, rot: [0, Math.PI, 0], tint: m.bannerRed },
    { gx: 160, zWall: PLAN_C, dir: -1, rot: [0, Math.PI, 0], tint: m.bannerCopper },
  ];
  for (const bs of bannerSpecs) {
    stampBannerBracketZ(g, bs.gx, 127, bs.zWall, bs.dir, m);
    clothRaw.push({
      gx: bs.gx + 0.5,
      gy: 112.5,
      gz: bs.zWall + bs.dir * 6.6,
      rot: bs.rot,
      size: [r4(14 * VS), r4(30 * VS)],
      tint: bs.tint,
      pin: 'top',
      amplitude: 0.055,
    });
  }
}

/* ============================================================================
 * 6. Static Drive Axles, Interior Stairwells & 2F Hydraulic Machinery
 * ========================================================================== */

function buildAxlesAndInteriorMachinery(g, m) {
  // Horizontal forged-iron drive axles entering 1F masonry pillow-blocks (wheels built as kinetic children!)
  fillBox(g, 14, WHEEL_Y - 2, PLAN_ZMID - 2, 56, WHEEL_Y + 2, PLAN_ZMID + 2, m.ironDark, MAT_IRON);
  fillBox(g, 192, WHEEL_Y - 2, PLAN_ZMID - 2, 234, WHEEL_Y + 2, PLAN_ZMID + 2, m.ironDark, MAT_IRON);

  // Twin interior stone staircases rising from 1F to 2F
  const stairSteps = 22;
  const totalRise = FLOOR2_Y + 3 - GRADE;
  for (const [sx0, sx1] of [[52, 64], [184, 196]]) {
    clearBox(g, sx0 - 1, FLOOR2_Y - 1, 42, sx1 + 1, FLOOR2_Y + 4, 74);

    for (let s = 0; s < stairSteps; s += 1) {
      const sy = GRADE + Math.round(((s + 1) / stairSteps) * totalRise);
      const sz = 44 + Math.round((s / stairSteps) * 28);
      fillBox(g, sx0, GRADE + 1, sz, sx1, sy, sz + 2, m.graniteWarm, MAT_ASHLAR);
      fillBox(g, sx0, sy, sz, sx1, sy, sz + 1, m.graniteTrim, MAT_ASHLAR);
    }

    const railX = sx0 < PLAN_MID ? sx1 + 1 : sx0 - 1;
    fillBox(g, railX, FLOOR2_Y + 4, 42, railX, FLOOR2_Y + 14, 43, m.ironDark, MAT_IRON);
    fillBox(g, railX, FLOOR2_Y + 4, 73, railX, FLOOR2_Y + 14, 74, m.ironDark, MAT_IRON);
    fillBox(g, railX, FLOOR2_Y + 14, 42, railX, FLOOR2_Y + 15, 74, m.brassMetal, MAT_BRASS);
  }

  for (const [bx0, bx1] of [[54, 82], [166, 194]]) {
    fillBox(g, bx0, GRADE + 1, 120, bx1, GRADE + 10, 136, m.timberDark, MAT_TIMBER);
    fillBox(g, bx0 + 2, GRADE + 11, 122, bx1 - 2, GRADE + 18, 134, m.timberMid, MAT_TIMBER);
    fillBox(g, bx0 + 4, GRADE + 18, 126, bx1 - 4, GRADE + 21, 130, m.brassMetal, MAT_BRASS);
  }

  // 2F Overhead Hydraulic Transmission Shaft & Twin Brass Crank Gears
  fillBox(g, PLAN_A + 8, 122, PLAN_ZMID - 1, PLAN_B - 8, 124, PLAN_ZMID + 1, m.ironDark, MAT_IRON);
  for (const gx of [100, 148]) {
    fillBox(g, gx - 2, 115, PLAN_ZMID - 8, gx + 2, 131, PLAN_ZMID + 8, m.brassMetal, MAT_BRASS);
    clearBox(g, gx - 2, 119, PLAN_ZMID - 4, gx + 2, 127, PLAN_ZMID + 4);
    fillBox(g, gx - 3, 121, PLAN_ZMID - 2, gx + 3, 125, PLAN_ZMID + 2, m.ironLight, MAT_IRON);
  }

  for (let bx = 96; bx <= 152; bx += 28) {
    fillBox(g, bx - 1, PLATE_Y - 4, PLAN_C + 6, bx + 1, PLATE_Y - 1, PLAN_D - 6, m.timberDark, MAT_TIMBER);
  }
}

/* ============================================================================
 * 7. Primary Module Builder (`build`)
 * ========================================================================== */

function _s2w6BaseBuild(resolvedId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndRaceways(g, m);
  buildMainGatehouseShell(g, m);
  buildTwinFurnaceChimneys(g, m);
  buildCopperGableRoof(g, m);
  buildFourFacadeRelief(g, m, glassRaw, clothRaw, isFar);
  buildAxlesAndInteriorMachinery(g, m);

  // Re-enforce dry air cavities and unobstructed carriageway passage
  clearBox(g, WEST_TROUGH.x0, WEST_TROUGH.floorY + 1, WEST_TROUGH.z0, WEST_TROUGH.x1, WEST_TROUGH.rimY + 8, WEST_TROUGH.z1);
  clearBox(g, EAST_TROUGH.x0, EAST_TROUGH.floorY + 1, EAST_TROUGH.z0, EAST_TROUGH.x1, EAST_TROUGH.rimY + 8, EAST_TROUGH.z1);
  clearBox(g, PLAN_MID - 28, GRADE + 1, PLAN_C - 2, PLAN_MID + 28, 50, PLAN_D + 2);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xd9edf4,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: r4(idx * 0.78),
      })
    )
  );

  const westWheelPos = Object.freeze([lx(WEST_WHEEL_X + 0.5), ly(WHEEL_Y + 0.5), lz(PLAN_ZMID + 0.5)]);
  const eastWheelPos = Object.freeze([lx(EAST_WHEEL_X + 0.5), ly(WHEEL_Y + 0.5), lz(PLAN_ZMID + 0.5)]);
  const gateWorldPos = Object.freeze([lx(GATE_GX), ly(GATE_GY), lz(GATE_GZ)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: WEST_WHEEL_NODE,
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: westWheelPos,
      speed: 0.72,
    }),
    Object.freeze({
      node: EAST_WHEEL_NODE,
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: eastWheelPos,
      speed: 0.72,
    }),
    Object.freeze({
      node: GATE_NODE,
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: gateWorldPos,
      amplitude: 1.4,
      speed: 1.1,
    }),
  ]);

  const halfWM = r4(((occ.maxX - occ.minX + 1) * VS) * 0.5);
  const halfDM = r4(((occ.maxZ - occ.minZ + 1) * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const h = finish(resolvedId, g, finishOpts, {
    interiorMeta,
    interiorMode: 'procedural',
    facadePlan,
    frontageSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
    hydroRotors,
  });

  if (Array.isArray(h.object3D?.buffers)) {
    shiftBuffers(h.object3D.buffers, 0, ORIGIN_Y, 0);
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  // Attach 3 separable canonical kinetic submeshes
  const westWheelGrid = buildWaterwheelSubGrid(m);
  const eastWheelGrid = buildWaterwheelSubGrid(m);
  const gateGrid = buildSluiceGateSubGrid(m);
  const westChild = buildCompactKineticChild(WEST_WHEEL_NODE, westWheelGrid, [8, 28, 28], westWheelPos, finishOpts);
  const eastChild = buildCompactKineticChild(EAST_WHEEL_NODE, eastWheelGrid, [8, 28, 28], eastWheelPos, finishOpts);
  const gateChild = buildCompactKineticChild(GATE_NODE, gateGrid, [2.0, 0, 0.5], gateWorldPos, finishOpts);

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(westChild, eastChild, gateChild);
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    h.object3D.getObjectByName = (name) => {
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  h.kineticParts = runtimeKineticParts;
  h.frontageSpec = frontageSpec;
  h.moduleMeta = moduleMeta;
  h.spec = spec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.hydroRotors = hydroRotors;
  h.groundOffsetY = 0;
  return h;
}

// Reconciled socket union (p4s2 8 sockets + la11 4 legacy sockets)
const PRIMARY_P4S2_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_south_arch_entry',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.625 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.75 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_west_smelting_hearth',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: 0, z: 0.75 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.625, y: 0.375, z: 0 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.875, y: 0, z: 0.875 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_east_smelting_hearth',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.0, y: 0, z: 0.75 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.625, y: 0.375, z: 0 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.875, y: 0, z: 0.875 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_west_raceway_water',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.375, y: 0, z: 3.5 }), yaw: -1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.0625, y: 0.25, z: 3.5 }), yaw: -1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.125, y: 0, z: 3.625 }), yaw: 1.5708 }),
  }),
  Object.freeze({
    id: 'sock_bellows_ledger_plaque',
    kind: 'text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.25, y: 0, z: 4.375 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.25, y: 1.25, z: 3.75 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.25, y: 0, z: 4.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_west_wheel_clutch',
    kind: 'control',
    part: WEST_WHEEL_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: -4.25, y: 4.3125, z: 0 }), yaw: -1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.625, y: 5.0, z: 0 }), yaw: -1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 4.3125, z: 0 }), yaw: 1.5708 }),
  }),
  Object.freeze({
    id: 'sock_east_wheel_clutch',
    kind: 'control',
    part: EAST_WHEEL_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 4.25, y: 4.3125, z: 0 }), yaw: 1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.625, y: 5.0, z: 0 }), yaw: 1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 4.3125, z: 0 }), yaw: -1.5708 }),
  }),
  Object.freeze({
    id: 'sock_south_gate_lever',
    kind: 'control',
    part: GATE_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.125, y: 0, z: 4.375 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.75, y: 0.875, z: 3.75 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.25, y: 0, z: 4.5 }), yaw: 0 }),
  }),
]);

const LEGACY_LA11_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5938 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.6938 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5938 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.5422, y: 0, z: 0.0234 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.5422, y: 0, z: -0.7266 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5422, y: 0, z: 0.0234 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.5422, y: 0, z: -0.1719 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5422, y: 0, z: -0.8719 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.5422, y: 0, z: -0.1719 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_P4S2_SOCKETS, ...LEGACY_LA11_SOCKETS]);

export const furnishingMeta = Object.freeze({
  category: 'ironvein_furnace_arch_complex',
  storageProfile: Object.freeze({ kind: 'furnace_ingot_bin', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'door_south_arch_portal', kind: 'door', socket: 'sock_south_arch_entry', at: Object.freeze([0, 0.875, 3.625]) }),
    Object.freeze({ id: 'hearth_west_blast_furnace', kind: 'station', domain: 'smelting', socket: 'sock_west_smelting_hearth', at: Object.freeze([-3.625, 0.375, 0]) }),
    Object.freeze({ id: 'hearth_east_blast_furnace', kind: 'station', domain: 'smelting', socket: 'sock_east_smelting_hearth', at: Object.freeze([3.625, 0.375, 0]) }),
    Object.freeze({ id: 'water_west_raceway_canal', kind: 'water', socket: 'sock_west_raceway_water', at: Object.freeze([-6.0625, 0.25, 3.5]) }),
    Object.freeze({ id: 'text_furnace_chronicle_plaque', kind: 'text', socket: 'sock_bellows_ledger_plaque', at: Object.freeze([-2.25, 1.25, 3.75]) }),
    Object.freeze({ id: 'control_west_waterwheel', kind: 'control', socket: 'sock_west_wheel_clutch', node: WEST_WHEEL_NODE, at: Object.freeze([-6.0313, 1.7813, 0.0313]) }),
    Object.freeze({ id: 'control_east_waterwheel', kind: 'control', socket: 'sock_east_wheel_clutch', node: EAST_WHEEL_NODE, at: Object.freeze([6.0938, 1.7813, 0.0313]) }),
    Object.freeze({ id: 'control_south_sluice_gate', kind: 'control', socket: 'sock_south_gate_lever', node: GATE_NODE, at: Object.freeze([1.75, 0.875, 3.75]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.6938]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', domain: 'smithing', socket: 'sock_primary_work_station', at: Object.freeze([-1.5422, 0, -0.7266]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.5422, 0, -0.8719]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: WEST_WHEEL_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(WEST_WHEEL_X + 0.5), toLocalY(WHEEL_Y + 0.5), toLocalZ(PLAN_ZMID + 0.5)]),
    speed: 0.72,
  }),
  Object.freeze({
    node: EAST_WHEEL_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(EAST_WHEEL_X + 0.5), toLocalY(WHEEL_Y + 0.5), toLocalZ(PLAN_ZMID + 0.5)]),
    speed: 0.72,
  }),
  Object.freeze({
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)]),
    amplitude: 1.4,
    speed: 1.1,
  }),
]);

const _S2W6_FLOORS = Object.freeze([0, toLocalY(FLOOR2_Y + 3)]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.4876,14.2375,10.4876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.1255,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.679,"z":0,"hx":2.9023,"hz":3.6813,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.9423,"z":0,"hx":2.639,"hz":3.6813,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.2278,0,0],[1.6228,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.679,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.9423,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-3.1255,"z":0,"hx":2.4558,"hz":3.6813,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.4957,"z":0,"hx":3.0856,"hz":3.6813,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.8976,0,0],[0.9529,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-3.1255,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.4957,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _s2w6BaseBuild(entryId, ctx) : _s2w6BaseBuild(...args);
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
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    handle.hydroRotors = hydroRotors;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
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
  hydroRotors,
  waterRacewayMeta,
  build,
  buildVisual,
});
