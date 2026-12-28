/**
 * @file src/content/packs/labyrinth_structures/la35_enclave_sunken_crown_cistern_ward.js
 * Unified Single Gold Version (Batch L2-CatClear #2) — Labyrinth Enclave Complex:
 * `c1_lab_enclave_sunken_crown_cistern_ward` (Sunken-Crown Cistern Ward / 沉冠遗民古蓄水池守望聚落).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) across root and separable kinetic submeshes (`stone`, `ashlar`,
 *   `tile`, `brass`, `iron`, `forged_metal`, `emissive_lamp`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) across the slope-ready
 *   imperial limestone plinth (`GRADE = 14`, `minY = -0.875m`, single Y-shift, `groundOffsetY === 0`),
 *   watertight full-span barrel-vaulted masonry roof seated flush onto the front/rear entablature
 *   with verdigris bronze ribs & raised clerestory lantern monitor, stepped imperial buttresses,
 *   crowned portal lintel, interior colonnade, and hydrological depth gauge pillar.
 * - Watertight dry closed-shell sunken central cistern basin (`sunken_imperial_cistern`,
 *   `closedShell: true`, `initialMass: 0`, zero static water voxels) + bronze aqueduct spout source.
 * - Two separable canonical-material kinetic submeshes (`cistern_sluice_gate_wheel`,
 *   `cistern_crown_weathervane`) with exact integer voxel offsets to `ctx.inspectGrid`.
 * - Zero occluded glazing (`0/18`) and zero floating/declipped cloth (`0.00` vox pin gap on
 *   forged-iron crossbars with brass collars, leaving the front imperial crown emblem unobstructed).
 * - Full reconciled `interactionSockets`, `furnishingMeta`, strict 3-key `atomicSpec`, `roomKit`,
 *   dry closed-shell `fluidContainers` / `fluidSources`, and frozen 10-field `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const id = 'c1_lab_enclave_sunken_crown_cistern_ward';
export const entryId = id;

const VS = 1 / 16; // 0.0625m exact binary lattice
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded limestone foundation -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);
const PLATE = 88; // Monumental vaulted hall cornice plate (74 cells = 4.625m)

// Main 1-story imperial cistern hall envelope
const A = 26;
const B = 174;
const C = 26;
const D = 154;
const MID = Math.floor((A + B) / 2); // 100
const MID_Z = Math.floor((C + D) / 2); // 90

const GRID_W = 200;
const GRID_H = 160;
const GRID_D = 180;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TILE = 'tile';
const MAT_BRASS = 'brass';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

// Sunken central cistern dry-carved watertight stone basin geometry (grid cells)
const BASIN_X0 = MID - 26; // 74
const BASIN_X1 = MID + 26; // 126
const BASIN_Z0 = MID_Z - 20; // 70
const BASIN_Z1 = MID_Z + 20; // 110
const BASIN_FLOOR_GY = 6; // -0.5m below interior walkway grade
const BASIN_RIM_GY = GRADE + 4; // +0.25m continuous stone coping parapet

// Raised central clerestory monitor bounds
const MON_X0 = MID - 24;
const MON_X1 = MID + 24;
const MON_Z0 = MID_Z - 14;
const MON_Z1 = MID_Z + 14;
const MON_Y0 = PLATE + 26; // 114
const MON_Y1 = PLATE + 42; // 130

// Occupied reference center (X: 16..184 -> cx=100.5; Z: 16..172 -> cz=94.5)
const REF_CX = 100.5;
const REF_CZ = 94.5;
const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4((gy - GRADE) * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

const STORY1_M = r4((PLATE - GRADE) * VS); // 4.625m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  midZ: MID_Z,
  grade: GRADE,
  plate: PLATE,
  stories: 1,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'sunken_imperial_cistern',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 12546,
    shape: 'sunken_imperial_cistern',
    centerMeters: Object.freeze([
      refX((BASIN_X0 + BASIN_X1 + 1) * 0.5),
      refY((BASIN_FLOOR_GY + BASIN_RIM_GY) * 0.5),
      refZ((BASIN_Z0 + BASIN_Z1 + 1) * 0.5),
    ]),
    floorY: refY(BASIN_FLOOR_GY),
    rimY: refY(BASIN_RIM_GY),
    spillRimY: refY(BASIN_RIM_GY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'sunken_imperial_cistern_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: refX((BASIN_X0 + BASIN_X1 + 1) * 0.5),
          y: refY(BASIN_RIM_GY),
          z: refZ((BASIN_Z0 + BASIN_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.25,
      }),
      Object.freeze({
        id: 'sunken_imperial_cistern_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: refX(MID),
          y: refY(BASIN_RIM_GY + 3),
          z: refZ(BASIN_Z0 + 3),
        }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.16,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'sunken_imperial_cistern_source',
    kind: 'spout_inlet',
    flowRateLs: 1.6,
    localPos: Object.freeze({
      x: refX(MID),
      y: refY(BASIN_RIM_GY + 4),
      z: refZ(BASIN_Z0 + 3),
    }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.16,
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'cistern_sluice_gate_wheel',
    kind: 'sluice_winch_wheel',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([refX(MID), refY(GRADE + 29), refZ(C + 13)]),
    amplitude: 3.14159,
    speed: 0.9,
    cycleSeconds: 4,
  }),
  Object.freeze({
    node: 'cistern_crown_weathervane',
    kind: 'imperial_crown_weathervane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([refX(MID), refY(MON_Y1 + 5), refZ(MID_Z)]),
    speed: 0.45,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_crown_cistern_entry',
    role: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D + 20) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D - 14) }) }),
  }),
  Object.freeze({
    id: 'sock_crown_cistern_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 28), y: 0, z: refZ(D - 18) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 16), y: 1.0, z: refZ(D - 18) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 30), y: 0, z: refZ(D - 18) }) }),
  }),
  Object.freeze({
    id: 'sock_cistern_draw_water',
    role: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(BASIN_Z1 + 10) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: refY(BASIN_RIM_GY), z: refZ(BASIN_Z1) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(BASIN_Z1 + 12) }) }),
  }),
  Object.freeze({
    id: 'sock_west_guard_storage',
    role: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 28), y: 0, z: refZ(D - 18) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 16), y: 1.0, z: refZ(D - 18) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 30), y: 0, z: refZ(D - 18) }) }),
  }),
  Object.freeze({
    id: 'sock_north_bronze_sluice',
    role: 'control',
    part: 'cistern_sluice_gate_wheel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(C + 22) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: refY(GRADE + 29), z: refZ(C + 13) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(C + 26) }) }),
  }),
  Object.freeze({
    id: 'sock_crown_weathervane',
    role: 'control',
    part: 'cistern_crown_weathervane',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(MID_Z + 26) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: refY(MON_Y1 + 5), z: refZ(MID_Z) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(MID_Z + 30) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'complex',
  stories: 1,
  floors: 1,
  functionalSlotType: 'workbench_anvil',
  storageProfile: Object.freeze({
    kind: 'imperial_cistern_relic_vault',
    slots: 16,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_portal',
      kind: 'door',
      socket: 'sock_crown_cistern_entry',
      at: Object.freeze([refX(MID), 0, refZ(D)]),
    }),
    Object.freeze({
      id: 'enclave_sunken_crown_cistern_station',
      kind: 'station',
      domain: 'cistern_ward',
      socket: 'sock_crown_cistern_station',
      at: Object.freeze([refX(B - 16), 1.0, refZ(D - 18)]),
    }),
    Object.freeze({
      id: 'water_cistern_basin',
      kind: 'water',
      socket: 'sock_cistern_draw_water',
      at: Object.freeze([refX(MID), refY(BASIN_RIM_GY), refZ(BASIN_Z1)]),
    }),
    Object.freeze({
      id: 'storage_cistern_vault',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['water_flask', 'relic_rubbing', 'scroll', 'ration', 'lantern_oil']),
      socket: 'sock_west_guard_storage',
      at: Object.freeze([refX(A + 16), 1.0, refZ(D - 18)]),
    }),
    Object.freeze({
      id: 'control_sluice_winch',
      kind: 'control',
      node: 'cistern_sluice_gate_wheel',
      socket: 'sock_north_bronze_sluice',
      at: Object.freeze([refX(MID), refY(GRADE + 29), refZ(C + 13)]),
    }),
    Object.freeze({
      id: 'control_crown_weathervane',
      kind: 'control',
      node: 'cistern_crown_weathervane',
      socket: 'sock_crown_weathervane',
      at: Object.freeze([refX(MID), refY(MON_Y1 + 5), refZ(MID_Z)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.5625,
  depthM: 9.9375,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'crowned_imperial_cistern_portal_facade',
      planeCoordM: 4.9688,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.5625,
      flushFace: false,
      cornerType: 'stepped_imperial_limestone_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'north_aqueduct_sluice_buttress_facade',
      planeCoordM: -4.9688,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.5625,
      flushFace: false,
      cornerType: 'stepped_imperial_limestone_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'clerestory_barrel_vault_west_elevation',
      planeCoordM: -5.2813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.9375,
      flushFace: false,
      cornerType: 'stepped_imperial_limestone_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'clerestory_barrel_vault_east_elevation',
      planeCoordM: 5.2813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.9375,
      flushFace: false,
      cornerType: 'stepped_imperial_limestone_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_crown_cistern_entry',
      portId: 'door_south_portal',
      role: 'front_crowned_imperial_archway',
      at: Object.freeze([refX(MID), 0, refZ(D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(30 * VS),
      clearHeightM: r4(40 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_sunken_crown_cistern_ward',
      minX: -5.2813,
      maxX: 5.2813,
      minZ: -4.9688,
      maxZ: 4.9688,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'submerged_imperial_limestone_reservoir_caisson',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'wet_limestone_reservoir_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_imperial_wet_limestone',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'dressed_imperial_limestone_ashlar',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_imperial_limestone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.5, STORY1_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_cistern_sconce_west',
      kind: 'bronze_water_motif_sconce',
      at: Object.freeze([refX(MID - 20), refY(GRADE + 28), refZ(D + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.75,
    }),
    Object.freeze({
      id: 'fix_cistern_sconce_east',
      kind: 'bronze_water_motif_sconce',
      at: Object.freeze([refX(MID + 20), refY(GRADE + 28), refZ(D + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.75,
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: r4(30 * VS),
    height: r4(40 * VS),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 30,
    heightCells: 40,
  }),
  footprintMeters: Object.freeze([
    r4((B - A - 8) * VS),
    r4((D - C - 8) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sunken_cistern_colonnade_hall',
      name: '沉冠中庭连拱蓄水池回廊',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'imperial_cistern_hall',
    }),
    Object.freeze({
      id: 'north_sluice_guard_chamber',
      name: '北侧青铜水闸与水卫防卫岗台',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'cistern_sluice_guard_post',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'enclave_sunken_crown_cistern_ward',
  category: 'complex',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  plan: Object.freeze([A, B, C, D]),
  facadePlan,
  interiorMeta,
  frontageSpec,
  waterBasin: Object.freeze({
    kind: 'sunken_imperial_cistern',
    dryCarvedCavity: true,
    floorY: refY(BASIN_FLOOR_GY),
    rimY: refY(BASIN_RIM_GY),
    widthMeters: r4((BASIN_X1 - BASIN_X0) * VS),
    depthMeters: r4((BASIN_Z1 - BASIN_Z0) * VS),
    inlet: Object.freeze({ x: refX(MID), y: refY(BASIN_RIM_GY + 3), z: refZ(BASIN_Z0 + 3), face: 'north_sluice' }),
    outlet: Object.freeze({ x: refX(BASIN_X0 + 8), y: refY(BASIN_RIM_GY), z: refZ(BASIN_Z1), face: 'south_west_weir' }),
  }),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  stories: 1,
  frontageSpec,
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.5625, 9.0625, 9.9375], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [{ roomId: 'sunken_cistern_colonnade_hall', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.8, hz: 3.2, floorY: 0, ceiling: STORY1_M }],
      connectors: [],
      targets: [{ id: 'primary_focus', kind: 'room', at: [0, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'sunken_cistern_colonnade_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'sunken_cistern_colonnade_hall', floorId: 0, kind: 'hall', x: -1.7345, z: 0, hx: 2.0655, hz: 3.2, floorY: 0, ceiling: STORY1_M },
        { roomId: 'sunken_cistern_colonnade_hall_alcove', floorId: 0, floorY: 0, ceiling: STORY1_M, kind: 'alcove', x: 2.1905, z: 0, hx: 1.6095, hz: 3.2 },
      ],
      connectors: [{ id: 'door_alt_sunken_cistern_colonnade_hall_alcove', kind: 'doorway', from: 'sunken_cistern_colonnade_hall', to: 'sunken_cistern_colonnade_hall_alcove', points: [[-0.4952, 0, 0], [1.2248, 0, 0]] }],
      targets: [
        { id: 'primary_focus', kind: 'room', at: [-1.7345, 0, 0] },
        { id: 'sunken_cistern_colonnade_hall_alcove_target', kind: 'room', at: [2.1905, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'sunken_cistern_colonnade_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

// ============================================================================
// Orthogonal Face-Tangent Painters (100% Canonical Materials)
// ============================================================================

function makeBandStone(baseHex, accentHex, plane = 'xy', opts = {}) {
  const courseH = opts.courseH ?? 6;
  const blockW = opts.blockW ?? 14;
  const basePaint = paint('ashlar', baseHex, { plane, courseH, blockW, variance: 0.08 });
  const accentPaint = paint('ashlar', accentHex, { plane, courseH, blockW, variance: 0.07 });
  const mortar = shadeColorHex(accentHex, 0.82);
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const cy = Math.floor(y / courseH);
    const colMod = ((u + (cy & 1) * (blockW >> 1)) % blockW + blockW) % blockW;
    if (plane !== 'xz' && (y % courseH === 0 || colMod === 0)) return mortar;
    const bx = Math.floor((x + (cy & 1) * 4) / 8);
    const bz = Math.floor((z + (cy & 1) * 4) / 8);
    const h = (((bx * 374761393) ^ (cy * 668265263) ^ (bz * 2147483647)) >>> 0);
    const qx = x & ~1;
    const qy = y & ~1;
    const qz = z & ~1;
    if ((h & 7) === 0) return accentPaint(qx, qy, qz);
    return basePaint(qx, qy, qz);
  };
}

function makeVaultTile(baseHex, accentHex) {
  const base = paint('tile', baseHex, { plane: 'xz', courseH: 6, blockW: 12, variance: 0.075 });
  const accent = paint('tile', accentHex, { plane: 'xz', courseH: 6, blockW: 12, variance: 0.065 });
  const joint = shadeColorHex(accentHex, 0.85);
  return (x, y, z) => {
    const row = Math.floor(z / 6);
    const colMod = ((x + (row & 1) * 6) % 12 + 12) % 12;
    if (z % 6 === 0 || colMod === 0) return joint;
    const h = (((x >> 2) * 2654435761) ^ ((z >> 2) * 1597334677)) >>> 0;
    return (h & 7) === 0 ? accent(x & ~1, y & ~1, z & ~1) : base(x & ~1, y & ~1, z & ~1);
  };
}

function makeMetalPaint(baseHex, plane = 'xy') {
  const fn = paint('metal', baseHex, { plane, variance: 0.075 });
  return (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => wf(u0, v0, d0, u1, v1, d1, color, key);
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colorFn, mat) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const isFn = typeof colorFn === 'function';
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const hex = isFn ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, hex, mat);
      }
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function placeBronzeSconce(g, x, y, z, pal) {
  fillRegion(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, pal.bronze, MAT_BRASS);
  fillRegion(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, pal.lamp, MAT_LAMP);
  fillRegion(g, x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, pal.verdigris, MAT_BRASS);
}

function placeBannerMount(g, b) {
  const halfSpan = Math.ceil(b.w * 0.5) + 1;
  const barCoord = b.coord + b.outDir * 2;
  const collarOffsets = new Set([-0.4, 0, 0.4].map((t) => Math.round(t * b.w)));
  for (let d = -halfSpan; d <= halfSpan; d += 1) {
    const isCollar = collarOffsets.has(d);
    const hex = isCollar ? 0xd2a442 : 0x3b4046;
    const mat = isCollar ? MAT_BRASS : MAT_IRON;
    if (b.axis === 'z') {
      g.set(b.u + d, b.yTop, barCoord, hex, mat);
      if (Math.abs(d) === halfSpan) {
        g.set(b.u + d, b.yTop, b.coord + b.outDir, 0x3b4046, MAT_IRON);
        g.set(b.u + d, b.yTop, b.coord, 0x3b4046, MAT_IRON);
      }
    } else {
      g.set(barCoord, b.yTop, b.u + d, hex, mat);
      if (Math.abs(d) === halfSpan) {
        g.set(b.coord + b.outDir, b.yTop, b.u + d, 0x3b4046, MAT_IRON);
        g.set(b.coord, b.yTop, b.u + d, 0x3b4046, MAT_IRON);
      }
    }
  }
}

function carveCisternWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, pal, glassSpecs, isFar } = opts;
  const zIn0 = dirZ > 0 ? zWall - 6 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 6;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;
  const springY = wy + height - 4;

  // Frame first, clear cavity second
  fillRegion(g, wx - halfW - 3, wy - 2, zWall, wx + halfW + 3, wy - 1, zWall + dirZ * 3, pal.limestoneTrimXY, MAT_ASHLAR);
  fillRegion(g, wx - halfW - 2, wy - 5, zWall, wx - halfW, wy - 3, zWall + dirZ * 2, pal.wetLimestoneXY, MAT_STONE);
  fillRegion(g, wx + halfW, wy - 5, zWall, wx + halfW + 2, wy - 3, zWall + dirZ * 2, pal.wetLimestoneXY, MAT_STONE);
  fillRegion(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, springY + 1, zOut2, pal.limestoneTrimXY, MAT_ASHLAR);
  fillRegion(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, springY + 1, zOut2, pal.limestoneTrimXY, MAT_ASHLAR);
  fillRegion(g, wx - halfW - 3, wy + height + 1, zWall, wx + halfW + 3, wy + height + 3, zWall + dirZ * 4, pal.limestoneTrimXY, MAT_ASHLAR);
  fillRegion(g, wx - halfW - 4, wy + height + 4, zWall, wx + halfW + 4, wy + height + 4, zWall + dirZ * 5, pal.verdigris, MAT_BRASS);

  clearRegion(g, wx - halfW, wy, zIn0, wx + halfW, springY, zIn1);
  for (let dy = 1; dy <= 4; dy += 1) {
    const hw = Math.max(1, Math.round(halfW * Math.sqrt(Math.max(0, 1 - (dy / 5) * (dy / 5)))));
    clearRegion(g, wx - hw, springY + dy, zIn0, wx + hw, springY + dy, zIn1);
  }

  if (!isFar) {
    fillRegion(g, wx, wy, zOut1, wx, wy + height - 1, zOut1, pal.bronze, MAT_BRASS);
    fillRegion(g, wx - halfW, wy + Math.floor(height * 0.5), zOut1, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.bronze, MAT_BRASS);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.48 + 0.5,
    cellZ: zWall + 0.5 - dirZ * 2.0,
    wCells: halfW * 2 - 2,
    hCells: height - 3,
    rot: [0, dirZ > 0 ? 0 : Math.PI, 0],
    tint: 0xd0e8ee,
  });
}

function carveCisternWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, pal, glassSpecs, isFar } = opts;
  const xIn0 = dirX > 0 ? xWall - 6 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 6;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;
  const springY = wy + height - 4;

  fillRegion(g, xWall, wy - 2, wz - halfD - 3, xWall + dirX * 3, wy - 1, wz + halfD + 3, pal.limestoneTrimZY, MAT_ASHLAR);
  fillRegion(g, xWall, wy - 5, wz - halfD - 2, xWall + dirX * 2, wy - 3, wz - halfD, pal.wetLimestoneZY, MAT_STONE);
  fillRegion(g, xWall, wy - 5, wz + halfD, xWall + dirX * 2, wy - 3, wz + halfD + 2, pal.wetLimestoneZY, MAT_STONE);
  fillRegion(g, xWall, wy, wz - halfD - 2, xOut2, springY + 1, wz - halfD - 1, pal.limestoneTrimZY, MAT_ASHLAR);
  fillRegion(g, xWall, wy, wz + halfD + 1, xOut2, springY + 1, wz + halfD + 2, pal.limestoneTrimZY, MAT_ASHLAR);
  fillRegion(g, xWall, wy + height + 1, wz - halfD - 3, xWall + dirX * 4, wy + height + 3, wz + halfD + 3, pal.limestoneTrimZY, MAT_ASHLAR);
  fillRegion(g, xWall, wy + height + 4, wz - halfD - 4, xWall + dirX * 5, wy + height + 4, wz + halfD + 4, pal.verdigris, MAT_BRASS);

  clearRegion(g, xIn0, wy, wz - halfD, xIn1, springY, wz + halfD);
  for (let dy = 1; dy <= 4; dy += 1) {
    const hd = Math.max(1, Math.round(halfD * Math.sqrt(Math.max(0, 1 - (dy / 5) * (dy / 5)))));
    clearRegion(g, xIn0, springY + dy, wz - hd, xIn1, springY + dy, wz + hd);
  }

  if (!isFar) {
    fillRegion(g, xOut1, wy, wz, xOut1, wy + height - 1, wz, pal.bronze, MAT_BRASS);
    fillRegion(g, xOut1, wy + Math.floor(height * 0.5), wz - halfD, xOut1, wy + Math.floor(height * 0.5), wz + halfD, pal.bronze, MAT_BRASS);
  }

  glassSpecs.push({
    cellX: xWall + 0.5 - dirX * 2.0,
    cellY: wy + height * 0.48 + 0.5,
    cellZ: wz + 0.5,
    wCells: halfD * 2 - 2,
    hCells: height - 3,
    rot: [0, dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
    tint: 0xd0e8ee,
  });
}

// ============================================================================
// Separable Canonical Kinetic Submesh Builders
// ============================================================================

function buildSluiceWheelSubGrid() {
  const sg = new VoxelCraftGrid(13, 13, 3, { voxelSizeMeters: VS });
  // Circular spoked bronze sluice handwheel in XY plane
  for (let y = 0; y < 13; y += 1) {
    for (let x = 0; x < 13; x += 1) {
      const r = Math.hypot(x - 6, y - 6);
      if (r >= 4.7 && r <= 6.2) {
        sg.set(x, y, 1, 0x8c6d42, MAT_BRASS);
        sg.set(x, y, 2, 0x4a7b72, MAT_BRASS);
      } else if (r <= 1.8) {
        sg.set(x, y, 0, 0xd2a442, MAT_BRASS);
        sg.set(x, y, 1, 0xd2a442, MAT_BRASS);
        sg.set(x, y, 2, 0xd2a442, MAT_BRASS);
      }
    }
  }
  // Four cardinal spokes
  sg.box(1, 6, 1, 11, 6, 1, 0x8c6d42, MAT_BRASS);
  sg.box(6, 1, 1, 6, 11, 1, 0x8c6d42, MAT_BRASS);
  return sg;
}

function buildCrownWeathervaneSubGrid() {
  const sg = new VoxelCraftGrid(13, 13, 5, { voxelSizeMeters: VS });
  // Vertical bronze-iron mast
  sg.box(6, 0, 2, 6, 10, 2, 0x4a7b72, MAT_BRASS);
  // Gilded imperial crown finial & directional arrow bar
  sg.box(4, 10, 1, 8, 11, 3, 0xd2a442, MAT_BRASS);
  sg.set(4, 12, 2, 0xd2a442, MAT_BRASS);
  sg.set(6, 12, 2, 0xd2a442, MAT_BRASS);
  sg.set(8, 12, 2, 0xd2a442, MAT_BRASS);
  sg.box(1, 6, 2, 11, 7, 2, 0x8c6d42, MAT_BRASS);
  sg.box(0, 6, 2, 2, 7, 2, 0xd2a442, MAT_BRASS);
  sg.box(10, 5, 2, 12, 8, 2, 0x4a7b72, MAT_BRASS);
  return sg;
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

function attachKineticChild(handle, nodeName, subGrid, voxelOffset, rootOcc, yShift, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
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
  const childNode = {
    name: nodeName,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: subHandle.object3D?.buffers ?? [],
    children: [],
  };
  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(childNode);

  for (const buf of childNode.buffers) {
    if (!buf.bounds?.min || !buf.bounds?.max) continue;
    if (buf.bounds.max.y > handle.bounds.max.y) {
      handle.bounds.max.y = +buf.bounds.max.y.toFixed(5);
      if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds) {
        handle.object3D.bounds.max.y = handle.bounds.max.y;
      }
    }
  }
}

function buildSunkenCrownCisternWard(g, pal, glassSpecs, isFar) {
  const wallT = 5;

  /* ==========================================================================
   * 1. GROUNDED HEAVY LIMESTONE RESERVOIR BASE & WATERTIGHT DRY SUNKEN CISTERN (gy = 0)
   * ======================================================================== */
  fillRegion(g, A - 10, 0, C - 10, B + 10, 5, D + 10, pal.darkFoundationXZ, MAT_STONE);
  fillRegion(g, A - 6, 6, C - 6, B + 6, GRADE - 2, D + 6, pal.wetLimestoneXZ, MAT_STONE);
  fillRegion(g, A - 7, GRADE - 1, C - 7, B + 7, GRADE - 1, D + 7, pal.limestoneTrimXZ, MAT_ASHLAR);
  // Interior walkable imperial flagstone gallery deck
  fillRegion(g, A, GRADE - 1, C, B, GRADE - 1, D, pal.flagstoneXZ, MAT_ASHLAR);

  // Carve WATERTIGHT DRY-CARVED sunken central cistern basin (floorY = BASIN_FLOOR_GY = 6, ZERO static water!)
  clearRegion(g, BASIN_X0 + 3, BASIN_FLOOR_GY + 1, BASIN_Z0 + 3, BASIN_X1 - 3, GRADE + 10, BASIN_Z1 - 3);
  fillRegion(g, BASIN_X0 + 3, BASIN_FLOOR_GY, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_FLOOR_GY, BASIN_Z1 - 3, pal.darkFoundationXZ, MAT_STONE);
  // Continuous watertight moulded stone cistern parapet rim around basin (y = GRADE..BASIN_RIM_GY)
  fillRegion(g, BASIN_X0, GRADE, BASIN_Z0, BASIN_X1, BASIN_RIM_GY, BASIN_Z0 + 2, pal.limestoneTrimXY, MAT_ASHLAR);
  fillRegion(g, BASIN_X0, GRADE, BASIN_Z1 - 2, BASIN_X1, BASIN_RIM_GY, BASIN_Z1, pal.limestoneTrimXY, MAT_ASHLAR);
  fillRegion(g, BASIN_X0, GRADE, BASIN_Z0, BASIN_X0 + 2, BASIN_RIM_GY, BASIN_Z1, pal.limestoneTrimZY, MAT_ASHLAR);
  fillRegion(g, BASIN_X1 - 2, GRADE, BASIN_Z0, BASIN_X1, BASIN_RIM_GY, BASIN_Z1, pal.limestoneTrimZY, MAT_ASHLAR);

  // Elevated bronze aqueduct inlet chute pouring cleanly OVER the north parapet rim (keeps basin 100% watertight!)
  fillRegion(g, MID - 3, BASIN_RIM_GY + 1, C + 12, MID + 3, BASIN_RIM_GY + 3, BASIN_Z0 + 4, pal.verdigris, MAT_BRASS);
  clearRegion(g, MID - 2, BASIN_RIM_GY + 2, C + 12, MID + 2, BASIN_RIM_GY + 3, BASIN_Z0 + 4);

  // Front imperial arched entry steps down to gy = 0 + flanking sentinel plinths
  fillRegion(g, MID - 24, 0, D + 7, MID + 24, 9, D + 13, pal.wetLimestoneXZ, MAT_STONE);
  fillRegion(g, MID - 26, 0, D + 14, MID + 26, 5, D + 19, pal.darkFoundationXZ, MAT_STONE);
  fillRegion(g, MID - 28, 0, D + 7, MID - 24, GRADE + 6, D + 19, pal.limestoneTrimZY, MAT_ASHLAR);
  fillRegion(g, MID + 24, 0, D + 7, MID + 28, GRADE + 6, D + 19, pal.limestoneTrimZY, MAT_ASHLAR);
  // Bronze imperial crown markers atop entry cheek piers
  fillRegion(g, MID - 27, GRADE + 7, D + 15, MID - 25, GRADE + 11, D + 17, pal.crownGold, MAT_BRASS);
  fillRegion(g, MID + 25, GRADE + 7, D + 15, MID + 27, GRADE + 11, D + 17, pal.crownGold, MAT_BRASS);

  /* ==========================================================================
   * 2. MONUMENTAL IMPERIAL LIMESTONE VAULT WALLS & CORNICE BELTS
   * ======================================================================== */
  fillRegion(g, A, GRADE, D - wallT + 1, B, PLATE, D, pal.limestoneWallXY, MAT_ASHLAR);
  fillRegion(g, A, GRADE, C, B, PLATE, C + wallT - 1, pal.limestoneWallXY, MAT_ASHLAR);
  fillRegion(g, A, GRADE, C, A + wallT - 1, PLATE, D, pal.limestoneWallZY, MAT_ASHLAR);
  fillRegion(g, B - wallT + 1, GRADE, C, B, PLATE, D, pal.limestoneWallZY, MAT_ASHLAR);

  // Exterior projecting ashlar stringcourse bands & verdigris bronze frieze
  for (const by of [GRADE + 20, GRADE + 44, PLATE - 4]) {
    const isBronze = by === PLATE - 4;
    const colXY = isBronze ? pal.verdigris : pal.limestoneTrimXY;
    const colZY = isBronze ? pal.verdigris : pal.limestoneTrimZY;
    const mat = isBronze ? MAT_BRASS : MAT_ASHLAR;
    fillRegion(g, A - 2, by, D, B + 2, by + 2, D + 2, colXY, mat);
    fillRegion(g, A - 2, by, C - 2, B + 2, by + 2, C, colXY, mat);
    fillRegion(g, A - 2, by, C - 2, A, by + 2, D + 2, colZY, mat);
    fillRegion(g, B, by, C - 2, B + 2, by + 2, D + 2, colZY, mat);
  }

  /* ==========================================================================
   * 3. ARCHITECTURAL RELIEF: STEPPED BUTTRESSES, CROWNED PORTAL & GUARD ALCOVES
   * ======================================================================== */
  const frontStamp = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  const jointHex = 0x454b51;
  const crownHex = 0xd2a442;

  for (const fx of [A, A + 37, B - 37, B]) {
    steppedPier(frontStamp, { center: fx, base: 0, spring: PLATE - 2, half: 3, stone: pal.limestoneTrimXY, trim: pal.wetLimestoneXY });
  }
  for (const rx of [A, A + 37, MID, B - 37, B]) {
    steppedPier(rearStamp, { center: rx, base: 0, spring: PLATE - 2, half: 3, stone: pal.limestoneTrimXY, trim: pal.wetLimestoneXY });
  }
  for (const lz of [C, C + 32, MID_Z, D - 32, D]) {
    steppedPier(leftStamp, { center: lz, base: 0, spring: PLATE - 2, half: 3, stone: pal.limestoneTrimZY, trim: pal.wetLimestoneZY });
  }
  for (const rz of [C, C + 32, MID_Z, D - 32, D]) {
    steppedPier(rightStamp, { center: rz, base: 0, spring: PLATE - 2, half: 3, stone: pal.limestoneTrimZY, trim: pal.wetLimestoneZY });
  }

  // Grand Crowned Imperial Entrance Archway (MID - 15 .. MID + 15)
  clearRegion(g, MID - 15, GRADE, D - 7, MID + 15, GRADE + 40, D + 7);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 15,
    thickness: 5,
    depth: 6,
    stone: pal.limestoneTrimXY,
    joint: jointHex,
    key: crownHex,
  });
  // Carved imperial crown relief emblem above front portal arch (100% unobstructed by banners!)
  fillRegion(g, MID - 12, GRADE + 48, D + 1, MID + 12, GRADE + 51, D + 4, pal.crownGold, MAT_BRASS);
  for (const cx of [MID - 10, MID, MID + 10]) {
    fillRegion(g, cx - 2, GRADE + 52, D + 1, cx + 2, GRADE + 57, D + 4, pal.crownGold, MAT_BRASS);
  }

  // Exterior bronze gargoyle drainage spouts on Left & Right
  for (const wz of [C + 16, D - 16]) {
    fillRegion(g, A - 6, GRADE + 44, wz - 2, A, GRADE + 47, wz + 2, pal.verdigris, MAT_BRASS);
    fillRegion(g, B, GRADE + 44, wz - 2, B + 6, GRADE + 47, wz + 2, pal.verdigris, MAT_BRASS);
  }

  // Rear North Sluice-Gate Buttress Housing projecting outward to z = C - 10 (gy = 0)
  fillRegion(g, MID - 16, 0, C - 10, MID + 16, GRADE + 34, C - 1, pal.wetLimestoneXY, MAT_STONE);
  fillRegion(g, MID - 17, GRADE + 35, C - 11, MID + 17, GRADE + 37, C, pal.limestoneTrimXY, MAT_ASHLAR);
  clearRegion(g, MID - 6, GRADE - 4, C - 11, MID + 6, GRADE + 16, C - 2);
  for (let gx = MID - 4; gx <= MID + 4; gx += 4) {
    fillRegion(g, gx, GRADE - 3, C - 9, gx, GRADE + 15, C - 9, pal.ironDark, MAT_IRON);
  }

  /* ==========================================================================
   * 4. VAULTED CLERESTORY THROUGH-WALL WINDOWS (16 wall + 2 monitor = 18 glassPanes)
   * ======================================================================== */
  const winY = GRADE + 30;
  for (const wx of [A + 18, B - 18]) {
    carveCisternWindowZ(g, { zWall: D, wx, wy: GRADE + 18, dirZ: 1, halfW: 7, height: 18, pal, glassSpecs, isFar });
    carveCisternWindowZ(g, { zWall: D, wx, wy: PLATE - 24, dirZ: 1, halfW: 8, height: 14, pal, glassSpecs, isFar });
  }
  for (const wx of [A + 18, A + 56, B - 56, B - 18]) {
    carveCisternWindowZ(g, { zWall: C, wx, wy: winY, dirZ: -1, halfW: 8, height: 22, pal, glassSpecs, isFar });
  }
  for (const wz of [C + 16, C + 48, D - 48, D - 16]) {
    carveCisternWindowX(g, { xWall: A, wy: winY, wz, dirX: -1, halfD: 8, height: 22, pal, glassSpecs, isFar });
    carveCisternWindowX(g, { xWall: B, wy: winY, wz, dirX: 1, halfD: 8, height: 22, pal, glassSpecs, isFar });
  }

  /* ==========================================================================
   * 5. INTERIOR COLONNADE, BRONZE SLUICE GATE, GAUGE PILLAR & GUARD POSTS
   * ======================================================================== */
  for (const [cx, cz] of [
    [BASIN_X0 - 4, BASIN_Z0 - 4],
    [MID, BASIN_Z0 - 4],
    [BASIN_X1 + 4, BASIN_Z0 - 4],
    [BASIN_X0 - 4, MID_Z],
    [BASIN_X1 + 4, MID_Z],
    [BASIN_X0 - 4, BASIN_Z1 + 4],
    [BASIN_X1 + 4, BASIN_Z1 + 4],
  ]) {
    fillRegion(g, cx - 3, GRADE, cz - 3, cx + 3, GRADE + 5, cz + 3, pal.limestoneTrimXY, MAT_ASHLAR);
    fillRegion(g, cx - 2, GRADE + 6, cz - 2, cx + 2, PLATE - 6, cz + 2, pal.limestoneWallXY, MAT_ASHLAR);
    fillRegion(g, cx - 3, PLATE - 5, cz - 3, cx + 3, PLATE - 2, cz + 3, pal.crownGold, MAT_BRASS);
  }

  // Hydrological Depth Gauge Pillar rising from cistern floor
  fillRegion(g, MID - 3, BASIN_FLOOR_GY, BASIN_Z0 + 6, MID + 3, GRADE + 28, BASIN_Z0 + 12, pal.limestoneTrimXY, MAT_ASHLAR);
  for (let my = BASIN_FLOOR_GY + 4; my <= GRADE + 24; my += 6) {
    fillRegion(g, MID - 4, my, BASIN_Z0 + 5, MID + 4, my + 1, BASIN_Z0 + 13, pal.bronze, MAT_BRASS);
  }
  fillRegion(g, MID - 2, GRADE + 29, BASIN_Z0 + 7, MID + 2, GRADE + 34, BASIN_Z0 + 11, pal.crownGold, MAT_BRASS);

  if (!isFar) {
    // North Interior Bronze Sluice Gate & Screw-Spindle (handwheel is separable kinetic child!)
    const slZ = C + 9;
    fillRegion(g, MID - 10, GRADE - 2, slZ, MID + 10, GRADE + 16, slZ + 2, pal.verdigris, MAT_BRASS);
    fillRegion(g, MID - 12, GRADE, slZ - 1, MID - 10, GRADE + 34, slZ + 3, pal.bronze, MAT_BRASS);
    fillRegion(g, MID + 10, GRADE, slZ - 1, MID + 12, GRADE + 34, slZ + 3, pal.bronze, MAT_BRASS);
    fillRegion(g, MID - 12, GRADE + 32, slZ - 1, MID + 12, GRADE + 35, slZ + 3, pal.bronze, MAT_BRASS);
    fillRegion(g, MID - 1, GRADE + 17, slZ + 1, MID + 1, GRADE + 40, slZ + 1, pal.crownGold, MAT_METAL);

    // Guard Watch Posts & Supply Counters inside East & West Colonnade Bays
    fillRegion(g, A + 8, GRADE, D - 24, A + 22, GRADE + 14, D - 10, pal.wetLimestoneXY, MAT_STONE);
    fillRegion(g, A + 7, GRADE + 15, D - 25, A + 23, GRADE + 17, D - 9, pal.limestoneTrimXZ, MAT_ASHLAR);
    fillRegion(g, B - 22, GRADE, D - 24, B - 8, GRADE + 14, D - 10, pal.wetLimestoneXY, MAT_STONE);
    fillRegion(g, B - 23, GRADE + 15, D - 25, B - 7, GRADE + 17, D - 9, pal.limestoneTrimXZ, MAT_ASHLAR);
    // Forged iron shield & halberd racks at guard posts
    fillRegion(g, A + 10, GRADE + 18, D - 14, A + 12, GRADE + 32, D - 12, pal.ironDark, MAT_IRON);
    fillRegion(g, B - 12, GRADE + 18, D - 14, B - 10, GRADE + 32, D - 12, pal.ironDark, MAT_IRON);
  }

  /* ==========================================================================
   * 6. WATERTIGHT FULL-SPAN IMPERIAL BARREL-VAULT ROOF & CLERESTORY MONITOR
   *    (ZERO gap above front/rear eaves — vault curves cleanly down to PLATE!)
   * ======================================================================== */
  const overX = 8;
  const overZ = 6;
  const vaultRise = 32;

  function vaultY(z) {
    const dist = Math.abs(z - MID_Z);
    const halfSpan = (D - C) * 0.5 + overZ; // 70
    const u = Math.min(1, dist / halfSpan);
    return PLATE + Math.round(vaultRise * Math.sqrt(Math.max(0, 1 - u * u)));
  }

  // Seal front & rear spandrel entablature between PLATE and curved vault ceiling (ZERO open gap!)
  const eaveVaultAtWall = vaultY(D);
  fillRegion(g, A, PLATE, D - wallT + 1, B, eaveVaultAtWall, D, pal.limestoneWallXY, MAT_ASHLAR);
  fillRegion(g, A, PLATE, C, B, eaveVaultAtWall, C + wallT - 1, pal.limestoneWallXY, MAT_ASHLAR);
  // Moulded projecting cornice band along front & rear eaves right beneath vault spring
  fillRegion(g, A - overX, PLATE - 1, D + 1, B + overX, PLATE + 2, D + overZ, pal.limestoneTrimXY, MAT_ASHLAR);
  fillRegion(g, A - overX, PLATE - 1, C - overZ, B + overX, PLATE + 2, C - 1, pal.limestoneTrimXY, MAT_ASHLAR);

  for (let z = C - overZ; z <= D + overZ; z += 1) {
    const h = vaultY(z);
    const low = Math.max(PLATE, Math.min(h - 3, vaultY(z - 1) - 1, vaultY(z + 1) - 1));
    const isEave = z <= C - overZ + 1 || z >= D + overZ - 1;
    for (let x = A - overX; x <= B + overX; x += 1) {
      const isRib = (x - A) % 24 === 0 || x === A - overX || x === B + overX;
      for (let y = low; y <= h; y += 1) {
        if (isRib) {
          g.set(x, y, z, pal.verdigris(x, y, z), MAT_BRASS);
        } else if (isEave) {
          g.set(x, y, z, pal.limestoneTrimXY(x, y, z), MAT_ASHLAR);
        } else {
          g.set(x, y, z, pal.vaultTile(x, y, z), MAT_TILE);
        }
      }
    }
  }

  // Fill Left & Right semicircular gable walls cleanly up to barrel vault
  for (let z = C; z <= D; z += 1) {
    const h = vaultY(z) - 1;
    fillRegion(g, A, PLATE + 1, z, A + wallT - 1, h, z, pal.limestoneWallZY, MAT_ASHLAR);
    fillRegion(g, B - wallT + 1, PLATE + 1, z, B, h, z, pal.limestoneWallZY, MAT_ASHLAR);
  }

  // Raised Central Clerestory Monitor (+2 glassPanes -> total 18 glassPanes, 0 occluded!)
  fillRegion(g, MON_X0, MON_Y0, MON_Z0, MON_X1, MON_Y1, MON_Z1, pal.limestoneTrimXY, MAT_ASHLAR);
  clearRegion(g, MON_X0 + 4, MON_Y0 + 2, MON_Z0 - 1, MON_X1 - 4, MON_Y1 - 3, MON_Z1 + 1);
  fillRegion(g, MON_X0 - 2, MON_Y1 + 1, MON_Z0 - 2, MON_X1 + 2, MON_Y1 + 3, MON_Z1 + 2, pal.verdigris, MAT_BRASS);
  // Central gilded plinth socket for separable kinetic crown weathervane
  fillRegion(g, MID - 2, MON_Y1 + 4, MID_Z - 2, MID + 2, MON_Y1 + 5, MID_Z + 2, pal.crownGold, MAT_BRASS);

  glassSpecs.push({
    cellX: MID + 0.5,
    cellY: MON_Y0 + 7.5,
    cellZ: MON_Z1 - 1.5,
    wCells: 38,
    hCells: 9,
    rot: [0, 0, 0],
    tint: 0xd0e8ee,
  });
  glassSpecs.push({
    cellX: MID + 0.5,
    cellY: MON_Y0 + 7.5,
    cellZ: MON_Z0 + 1.5,
    wCells: 38,
    hCells: 9,
    rot: [0, Math.PI, 0],
    tint: 0xd0e8ee,
  });

  // Bronze Water-Motif Wall Sconces (`emissive_lamp`)
  placeBronzeSconce(g, MID - 20, GRADE + 28, D + 4, pal);
  placeBronzeSconce(g, MID + 20, GRADE + 28, D + 4, pal);
  placeBronzeSconce(g, A + 37, GRADE + 24, D + 5, pal);
  placeBronzeSconce(g, B - 37, GRADE + 24, D + 5, pal);
  placeBronzeSconce(g, MID, GRADE + 42, C - 4, pal);
  placeBronzeSconce(g, A - 5, GRADE + 24, MID_Z, pal);
  placeBronzeSconce(g, B + 5, GRADE + 24, MID_Z, pal);
  placeBronzeSconce(g, MID, GRADE + 36, C + 12, pal);

  // Guarantee main front entrance & walkway remain 100% unobstructed
  fillRegion(g, MID - 15, 0, D - 5, MID + 15, GRADE - 1, D + 12, pal.flagstoneXZ, MAT_ASHLAR);
  clearRegion(g, MID - 15, GRADE, D - 7, MID + 15, GRADE + 40, D + 14);
}

function createGridMapper(occ) {
  return {
    cx: occ.cx,
    cz: occ.cz,
    minY: occ.minY,
    toX: (gx) => r4((gx - occ.cx) * VS),
    toY: (gy) => r4((gy - occ.minY) * VS + ORIGIN_Y),
    toZ: (gz) => r4((gz - occ.cz) * VS),
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeH: r4((occ.maxY - occ.minY + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
  };
}

function buildShellSpec(mapper) {
  return Object.freeze({
    floors: Object.freeze([
      Object.freeze({
        story: 0,
        y: 0,
        x0: mapper.toX(A + 5),
        x1: mapper.toX(B - 5),
        z0: mapper.toZ(C + 5),
        z1: mapper.toZ(D - 5),
      }),
    ]),
    entryPortal: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D),
      width: r4(30 * VS),
      height: r4(40 * VS),
    }),
  });
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const pal = {
    darkFoundationXZ: makeBandStone(0x52585e, 0x43494f, 'xz'),
    wetLimestoneXY: makeBandStone(0x787e84, 0x676d73, 'xy'),
    wetLimestoneZY: makeBandStone(0x787e84, 0x676d73, 'zy'),
    wetLimestoneXZ: makeBandStone(0x787e84, 0x676d73, 'xz'),
    limestoneWallXY: makeBandStone(0x9a9f9e, 0x888d8c, 'xy'),
    limestoneWallZY: makeBandStone(0x9a9f9e, 0x888d8c, 'zy'),
    limestoneTrimXY: makeBandStone(0xb8bcb6, 0xa5aaa4, 'xy'),
    limestoneTrimZY: makeBandStone(0xb8bcb6, 0xa5aaa4, 'zy'),
    limestoneTrimXZ: makeBandStone(0xb8bcb6, 0xa5aaa4, 'xz'),
    vaultTile: makeVaultTile(0x80898d, 0x6e777c),
    flagstoneXZ: makeBandStone(0x868b8c, 0x767b7c, 'xz'),
    verdigris: makeMetalPaint(0x4a7b72, 'xy'),
    bronze: makeMetalPaint(0x8c6d42, 'xy'),
    crownGold: makeMetalPaint(0xd2a442, 'xy'),
    ironDark: makeMetalPaint(0x363b42, 'xy'),
    lamp: () => 0xb8f0f4,
  };

  const glassSpecs = [];
  buildSunkenCrownCisternWard(g, pal, glassSpecs, isFar);

  // 12 Imperial Cistern-Guard Banners strictly on solid stepped buttresses (`0.00 vox` pin gap, 0 sanitizer mutations)
  // Carefully clear of the front carved imperial crown emblem and all 18 windows!
  const bannerSpecs = [
    // Front stepped buttresses (4 — framing crown & portal without touching them!)
    { axis: 'z', u: A, yTop: PLATE - 10, coord: D + 4, outDir: 1, w: 6, h: 20, tint: 0xc99b3b, phase: 0.1 },
    { axis: 'z', u: A + 37, yTop: PLATE - 10, coord: D + 4, outDir: 1, w: 6, h: 20, tint: 0x264868, phase: 0.5 },
    { axis: 'z', u: B - 37, yTop: PLATE - 10, coord: D + 4, outDir: 1, w: 6, h: 20, tint: 0x264868, phase: 0.9 },
    { axis: 'z', u: B, yTop: PLATE - 10, coord: D + 4, outDir: 1, w: 6, h: 20, tint: 0xc99b3b, phase: 1.4 },
    // Rear stepped buttresses (2)
    { axis: 'z', u: A + 37, yTop: PLATE - 10, coord: C - 4, outDir: -1, w: 6, h: 20, tint: 0x264868, phase: 0.3 },
    { axis: 'z', u: B - 37, yTop: PLATE - 10, coord: C - 4, outDir: -1, w: 6, h: 20, tint: 0x264868, phase: 1.2 },
    // Left stepped buttresses (3)
    { axis: 'x', u: C + 32, yTop: PLATE - 10, coord: A - 4, outDir: -1, w: 6, h: 20, tint: 0x264868, phase: 0.4 },
    { axis: 'x', u: MID_Z, yTop: PLATE - 10, coord: A - 4, outDir: -1, w: 6, h: 20, tint: 0xc99b3b, phase: 1.1 },
    { axis: 'x', u: D - 32, yTop: PLATE - 10, coord: A - 4, outDir: -1, w: 6, h: 20, tint: 0xd0c8b6, phase: 2.0 },
    // Right stepped buttresses (3)
    { axis: 'x', u: C + 32, yTop: PLATE - 10, coord: B + 4, outDir: 1, w: 6, h: 20, tint: 0xd0c8b6, phase: 0.6 },
    { axis: 'x', u: MID_Z, yTop: PLATE - 10, coord: B + 4, outDir: 1, w: 6, h: 20, tint: 0xc99b3b, phase: 1.5 },
    { axis: 'x', u: D - 32, yTop: PLATE - 10, coord: B + 4, outDir: 1, w: 6, h: 20, tint: 0x264868, phase: 2.3 },
  ];
  for (const b of bannerSpecs) {
    placeBannerMount(g, b);
  }

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);
  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);

  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: ORIGIN_Y, z: -hd }),
      Object.freeze({ x: hw, y: ORIGIN_Y, z: -hd }),
      Object.freeze({ x: -hw, y: ORIGIN_Y, z: hd }),
      Object.freeze({ x: hw, y: ORIGIN_Y, z: hd }),
    ]),
  });

  const glassPanes = isFar
    ? Object.freeze([])
    : Object.freeze(
        glassSpecs.map((gs) =>
          Object.freeze({
            position: Object.freeze([mapper.toX(gs.cellX), mapper.toY(gs.cellY), mapper.toZ(gs.cellZ)]),
            rotation: Object.freeze([...gs.rot]),
            size: Object.freeze([r4(gs.wCells * VS), r4(gs.hCells * VS)]),
            tint: gs.tint,
          }),
        ),
      );

  const clothParts = isFar
    ? Object.freeze([])
    : Object.freeze(
        bannerSpecs.map((b) => {
          const barCoord = b.coord + b.outDir * 2;
          const rotY = b.axis === 'z'
            ? (b.outDir > 0 ? 0 : Math.PI)
            : (b.outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
          return Object.freeze({
            position: Object.freeze([
              mapper.toX(b.axis === 'x' ? barCoord + 0.5 : b.u + 0.5),
              mapper.toY(b.yTop - b.h * 0.5),
              mapper.toZ(b.axis === 'z' ? barCoord + 0.5 : b.u + 0.5),
            ]),
            rotation: Object.freeze([0, +rotY.toFixed(6), 0]),
            size: Object.freeze([r4(b.w * VS), r4(b.h * VS)]),
            tint: b.tint,
            pin: 'top',
            amplitude: 0.1,
            phase: b.phase,
          });
        }),
      );

  const shellSpec = buildShellSpec(mapper);
  const fullInteriorMeta = Object.freeze({ ...interiorMeta, shellSpec });

  const effectiveCtx = { ...ctx, lodLevel };
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const handle = finish(idArg || entryId, g, finishCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: fullInteriorMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
  });

  // Strict single foundation Y-offset shift on root buffers + guarded bounds
  const yShift = ORIGIN_Y;
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const buf = handle.object3D.buffers[i];
    const pos = buf.positions;
    for (let k = 0; k < pos.length; k += 3) {
      pos[k + 1] += yShift;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: { x: buf.bounds.min.x, y: +(buf.bounds.min.y + yShift).toFixed(5), z: buf.bounds.min.z },
        max: { x: buf.bounds.max.x, y: +(buf.bounds.max.y + yShift).toFixed(5), z: buf.bounds.max.z },
      };
    }
  }
  const shiftedBounds = {
    min: { x: handle.bounds.min.x, y: +(handle.bounds.min.y + yShift).toFixed(5), z: handle.bounds.min.z },
    max: { x: handle.bounds.max.x, y: +(handle.bounds.max.y + yShift).toFixed(5), z: handle.bounds.max.z },
  };
  handle.bounds = shiftedBounds;
  if (handle.object3D && handle.object3D.bounds !== shiftedBounds) {
    handle.object3D.bounds = shiftedBounds;
  }

  // Attach 2 separable canonical-material kinetic submeshes with exact integer voxel offsets
  attachKineticChild(
    handle,
    'cistern_sluice_gate_wheel',
    buildSluiceWheelSubGrid(),
    [MID - 6, GRADE + 23, C + 12],
    occ,
    yShift,
    effectiveCtx,
  );
  attachKineticChild(
    handle,
    'cistern_crown_weathervane',
    buildCrownWeathervaneSubGrid(),
    [MID - 6, MON_Y1 + 6, MID_Z - 2],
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
  handle.interiorMeta = fullInteriorMeta;
  handle.kineticParts = kineticParts;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.roomKit = roomKit;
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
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
