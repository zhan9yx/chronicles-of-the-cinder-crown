/**
 * @file src/content/packs/labyrinth_structures/la35_dwarven_runic_ward_stone_lodge.js
 * Unified Single Gold Version (Batch L2-Arch #32) — Capital & Labyrinth Structure:
 * `c1_lab_dwarven_runic_ward_stone_lodge` (Dwarven Runic Ward Stone Lodge / 矮人符文护界双层石邸).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (`ashlar`, `stone`, `tile`,
 *   `timber`, `forged_metal`, `iron`, `brass`, `emissive_lamp`, `emissive_rune`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) across the slope-ready
 *   basalt plinth (`GRADE = 14`, `minY = -0.875m`, single Y-shift), stepped dwarven granite ashlar
 *   walls with bronze runic entablatures, shield capitals, deeply recessed arched entry porch,
 *   2F recessed colonnaded sentry gallery, semantic bronze-ribbed slate gable roof, and hollow-flue
 *   forged-bronze hearth chimney.
 * - Four separable compact `VoxelCraftGrid` kinetic submeshes (`dwarven_vault_door`,
 *   `ward_resonator_ring`, `mine_vent_gear`, `copperanvil_guild_sign`) with canonical materials,
 *   valid `SurfaceSpec` modes, and exact integer voxel offsets to `ctx.inspectGrid`.
 * - Watertight dry closed-shell subterranean spring basin (`dwarven_spring_basin`, `initialMass: 0`,
 *   zero static water voxels) + brass spout `fluidSources`.
 * - Zero occluded glazing (`0/23` occluded glass panes with `+0.5` voxel-center offset) and zero
 *   floating/dropped/shifted cloth (`0.00` vox pin gap on forged-iron crossbars with brass collars).
 * - Reconciled 8-socket union (`la35 + p4s2`), `storageProfile.slots === 12`, `roomKit`, and frozen
 *   10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const id = 'c1_lab_dwarven_runic_ward_stone_lodge';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 220;
const D = 192;

const MAT_ASHLAR = 'ashlar';
const MAT_STONE = 'stone';
const MAT_TILE = 'tile';
const MAT_TIMBER = 'timber';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const A = 32;
const B = 192;
const C = 32;
const D_WALL = 136;
const MID = 112;
const MIDZ = 84;

const GRADE = 14;
const FLOOR2 = 64; // 1F clear height: 48 cells (3.0m)
const PLATE = 116; // 2F clear height: 50 cells (3.125m)
const RIDGE_RISE = 44; // Roof ridge at y = 160

const HEARTH_X = MID - 26; // 86
const CHIMNEY_TOP_Y = PLATE + RIDGE_RISE + 20; // 180
const PORCH_X0 = MID - 26; // 86
const PORCH_X1 = MID + 26; // 138
const PORCH_Z1 = D_WALL + 22; // 158
const GALLERY_X0 = A + 34; // 66
const GALLERY_X1 = B - 34; // 158
const GALLERY_Z = D_WALL - 14; // 122

// Dry closed-shell subterranean spring basin inside East-South 1F alcove
const BASIN_X0 = 158;
const BASIN_X1 = 176;
const BASIN_Z0 = 64;
const BASIN_Z1 = 84;
const BASIN_RIM_Y = GRADE + 14; // 28 (+0.875m)

// Reference occupied center (X=22..206 -> cx=114.5; Z=18..169 -> cz=94.0)
const REF_CX = 114.5;
const REF_CZ = 94.0;
const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4((gy - GRADE) * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  midZ: MIDZ,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'dwarven_council_hall_hearth',
      kind: 'forged_bronze_stone_hearth',
      position: Object.freeze({
        x: refX(HEARTH_X),
        y: refY(GRADE + 4),
        z: refZ(C + 6),
      }),
      flueExit: Object.freeze({
        x: refX(HEARTH_X),
        y: refY(CHIMNEY_TOP_Y),
        z: refZ(C - 4),
      }),
      hollowFlue: true,
    }),
  ]),
});

// Dry closed-shell subterranean spring basin (`closedShell: true, initialMass: 0`, 0 static water)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'dwarven_spring_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 495,
    spillRimY: refY(BASIN_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'dwarven_spring_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: refX((BASIN_X0 + BASIN_X1 + 1) * 0.5),
          y: refY(BASIN_RIM_Y),
          z: refZ((BASIN_Z0 + BASIN_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.42,
      }),
      Object.freeze({
        id: 'dwarven_spring_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: refX(BASIN_X1 - 3),
          y: refY(BASIN_RIM_Y + 3),
          z: refZ((BASIN_Z0 + BASIN_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: -1, y: 0, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'dwarven_spring_basin_source',
    kind: 'spout_inlet',
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: refX(BASIN_X1 - 2),
      y: refY(BASIN_RIM_Y + 4),
      z: refZ((BASIN_Z0 + BASIN_Z1 + 1) * 0.5),
    }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.14,
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'dwarven_vault_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.48,
    speed: 1.0,
    pivot: Object.freeze([refX(138), refY(GRADE + 1), refZ(C + 2)]),
  }),
  Object.freeze({
    node: 'ward_resonator_ring',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.58,
    pivot: Object.freeze([refX(MID), refY(GRADE + 18), refZ(MIDZ)]),
  }),
  Object.freeze({
    node: 'mine_vent_gear',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.45,
    pivot: Object.freeze([refX(B + 6), refY(FLOOR2 + 24), refZ(MIDZ)]),
  }),
  Object.freeze({
    node: 'copperanvil_guild_sign',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.3,
    pivot: Object.freeze([refX(PORCH_X0 - 7), refY(GRADE + 40), refZ(PORCH_Z1 + 1)]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_dwarven_ward_lodge_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(PORCH_Z1 + 12) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL - 14) }) }),
  }),
  Object.freeze({
    id: 'sock_dwarven_ward_lodge_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(MIDZ + 18) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0.875, z: refZ(MIDZ) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(MIDZ + 22) }) }),
  }),
  Object.freeze({
    id: 'sock_ward_main_portal',
    role: 'door',
    label: '矮人符文护界主拱门',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(PORCH_Z1 + 10) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL - 14) }) }),
  }),
  Object.freeze({
    id: 'sock_rear_vault_door',
    role: 'control',
    label: '后侧铜铆橡木密室门',
    part: 'dwarven_vault_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(146), y: 0, z: refZ(C + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(146), y: 0.9375, z: refZ(C + 2) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(146), y: 0, z: refZ(C - 10) }) }),
  }),
  Object.freeze({
    id: 'sock_hearth_cooking_station',
    role: 'station',
    label: '锻铜暖炉与炖菇大麦锅台',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(HEARTH_X), y: 0, z: refZ(C + 22) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(HEARTH_X), y: 0.875, z: refZ(C + 10) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(HEARTH_X), y: 0, z: refZ(C + 26) }) }),
  }),
  Object.freeze({
    id: 'sock_sacred_spring_basin',
    role: 'water',
    label: '地下岩泉黄铜石槽',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(BASIN_X0 - 10), y: 0, z: refZ(74) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(BASIN_X0 + 2), y: refY(BASIN_RIM_Y), z: refZ(74) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(BASIN_X0 - 12), y: 0, z: refZ(74) }) }),
  }),
  Object.freeze({
    id: 'sock_rune_archive_chest',
    role: 'storage',
    label: '符文石板与深井矿具储柜',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 20), y: refY(FLOOR2 + 1), z: refZ(MIDZ) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 10), y: refY(FLOOR2 + 12), z: refZ(MIDZ) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 24), y: refY(FLOOR2 + 1), z: refZ(MIDZ) }) }),
  }),
  Object.freeze({
    id: 'sock_copperanvil_sign',
    role: 'text',
    label: '铜砧矿工公会黄铜徽牌',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(PORCH_X0 - 7), y: 0, z: refZ(PORCH_Z1 + 10) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(PORCH_X0 - 7), y: refY(GRADE + 32), z: refZ(PORCH_Z1 + 1) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(PORCH_X0 - 7), y: 0, z: refZ(PORCH_Z1 + 14) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'dwarven_rune_archive_chest',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'dwarven_runic_ward_lodge_station',
      kind: 'station',
      domain: 'runic_ward',
      socket: 'sock_dwarven_ward_lodge_station',
      at: Object.freeze([refX(MID), 0.875, refZ(MIDZ)]),
    }),
    Object.freeze({
      id: 'door_ward_main_portal',
      kind: 'door',
      socket: 'sock_ward_main_portal',
      at: Object.freeze([refX(MID), 1.5, refZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'control_rear_vault_door',
      kind: 'control',
      socket: 'sock_rear_vault_door',
      node: 'dwarven_vault_door',
      at: Object.freeze([refX(146), 0.9375, refZ(C + 2)]),
    }),
    Object.freeze({
      id: 'station_dwarven_cooking_hearth',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_hearth_cooking_station',
      at: Object.freeze([refX(HEARTH_X), 0.875, refZ(C + 10)]),
    }),
    Object.freeze({
      id: 'water_subterranean_spring',
      kind: 'water',
      socket: 'sock_sacred_spring_basin',
      at: Object.freeze([refX((BASIN_X0 + BASIN_X1 + 1) * 0.5), refY(BASIN_RIM_Y), refZ((BASIN_Z0 + BASIN_Z1 + 1) * 0.5)]),
    }),
    Object.freeze({
      id: 'storage_rune_archive',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['book', 'ore', 'tool', 'supply']),
      socket: 'sock_rune_archive_chest',
      at: Object.freeze([refX(B - 10), refY(FLOOR2 + 12), refZ(MIDZ)]),
    }),
    Object.freeze({
      id: 'text_copperanvil_sign',
      kind: 'text',
      socket: 'sock_copperanvil_sign',
      at: Object.freeze([refX(PORCH_X0 - 7), refY(GRADE + 32), refZ(PORCH_Z1 + 1)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.625,
  depthM: 9.5625,
  storeyHeightsM: Object.freeze([r4((FLOOR2 - GRADE) * VS), r4((PLATE - FLOOR2) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'recessed_runic_porch_and_sentry_gallery_facade',
      planeCoordM: 4.7813,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.625,
      flushFace: false,
      cornerType: 'stepped_basalt_shield_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'hollow_chimney_vault_door_and_oriel_facade',
      planeCoordM: -4.7813,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.625,
      flushFace: false,
      cornerType: 'stepped_basalt_shield_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'corbel_machicolation_and_stepped_gable_elevation',
      planeCoordM: -5.8125,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.5625,
      flushFace: false,
      cornerType: 'stepped_basalt_shield_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'runic_ward_shrine_and_vent_gear_elevation',
      planeCoordM: 5.8125,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.5625,
      flushFace: false,
      cornerType: 'stepped_basalt_shield_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_ward_main_portal',
      portId: 'door_ward_main_portal',
      role: 'main_runic_arched_portal',
      at: Object.freeze([refX(MID), 0, refZ(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(38 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_dwarven_runic_ward_lodge',
      minX: -5.8125,
      maxX: 5.8125,
      minZ: -4.7813,
      maxZ: 4.7813,
      baseY: -0.875,
      topY: 0,
      profile: 'slope_ready_basalt_bronze_coping_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'basalt_plinth_foundation',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_dwarven_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([-0.875, 0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'dwarven_granite_ashlar_upper_shell',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_dwarven_runic_granite_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, r4((PLATE - GRADE) * VS)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_porch_lantern_west',
      kind: 'wall_lantern',
      at: Object.freeze([refX(PORCH_X0 + 3), refY(GRADE + 30), refZ(PORCH_Z1 + 6)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.875,
    }),
    Object.freeze({
      id: 'fix_porch_lantern_east',
      kind: 'wall_lantern',
      at: Object.freeze([refX(PORCH_X1 - 3), refY(GRADE + 30), refZ(PORCH_Z1 + 6)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.875,
    }),
    Object.freeze({
      id: 'fix_gallery_lantern_west',
      kind: 'wall_lantern',
      at: Object.freeze([refX(MID - 24), refY(FLOOR2 + 34), refZ(D_WALL + 5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 5.25,
    }),
    Object.freeze({
      id: 'fix_gallery_lantern_east',
      kind: 'wall_lantern',
      at: Object.freeze([refX(MID + 24), refY(FLOOR2 + 34), refZ(D_WALL + 5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 5.25,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'dwarven_runic_ward_stone_lodge',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  facilities,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  stories: 2,
  frontageSpec,
});

// ============================================================================
// Orthogonal Face-Tangent Surface Painters (Zero Matte Fallback)
// ============================================================================

function makeOrthogonalAshlar(baseHex, plane, opts = {}) {
  const courseH = opts.courseH ?? 10;
  const blockW = opts.blockW ?? 20;
  const variance = opts.variance ?? 0.085;
  const base = paint('ashlar', baseHex, { plane, courseH, blockW, variance });
  const mortar = shadeColorHex(baseHex, 0.78);
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const row = Math.floor(y / courseH);
    const colMod = ((u + (row & 1) * (blockW >> 1)) % blockW + blockW) % blockW;
    if (y % courseH === 0 || colMod === 0) return mortar;
    const damp = y < GRADE + 6 ? 0.91 : 1.0;
    const c = base(x, y, z);
    return damp < 1.0 ? shadeColorHex(c, damp) : c;
  };
}

function makeBasaltPlinth(baseHex, plane) {
  const base = paint('ashlar', baseHex, { plane, courseH: 6, blockW: 16, variance: 0.09 });
  const dark = shadeColorHex(baseHex, 0.76);
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const row = Math.floor(y / 6);
    const colMod = ((u + (row & 1) * 8) % 16 + 16) % 16;
    if (y % 6 === 0 || colMod === 0) return dark;
    const wet = y < 6 ? 0.86 : 1.0;
    const c = base(x, y, z);
    return wet < 1.0 ? shadeColorHex(c, wet) : c;
  };
}

function makeSlateRibRoof(baseHex, ribHex) {
  const tile = paint('tile', baseHex, { plane: 'xz', courseH: 6, blockW: 12, variance: 0.08 });
  const loHex = shadeColorHex(baseHex, 0.86);
  return (x, y, z = 0) => {
    const m = ((x % 16) + 16) % 16;
    if (m === 0 || m === 1) return { hex: ribHex, mat: MAT_BRASS };
    const c = ((y >> 2) & 1) ? tile(x, y, z) : loHex;
    return { hex: c, mat: MAT_TILE };
  };
}

function makeOakFloor(baseHex) {
  const fn = paint('timber', baseHex, { plane: 'xz', courseH: 4, blockW: 18, variance: 0.08 });
  return (x, y, z) => fn(x, y, z);
}

function makeGraniteFloor(baseHex) {
  const hi = paint('ashlar', baseHex, { plane: 'xz', courseH: 10, blockW: 10, variance: 0.07 });
  const lo = shadeColorHex(baseHex, 0.85);
  return (x, y, z) => (((x >> 3) + (z >> 3)) & 1 ? hi(x, y, z) : lo);
}

function makeBronzeTone(baseHex) {
  const fn = paint('metal', baseHex, { plane: 'xy', variance: 0.07 });
  return (x, y, z) => fn(x, y, z);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => wf(u0, v0, d0, u1, v1, d1, color, key);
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

function createGridMapper(occ) {
  const yShift = -(GRADE * VS);
  return {
    cx: occ.cx,
    cz: occ.cz,
    minY: occ.minY,
    toX: (x) => +((x - occ.cx) * VS).toFixed(4),
    toY: (y) => +((y - occ.minY) * VS + yShift).toFixed(4),
    toZ: (z) => +((z - occ.cz) * VS).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeH: +((occ.maxY - occ.minY + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +yShift.toFixed(4),
  };
}

function buildInteriorMeta(mapper) {
  const xMin = mapper.toX(A + 5);
  const xMax = mapper.toX(B - 5);
  const zMin = mapper.toZ(C + 5);
  const zMax = mapper.toZ(D_WALL - 5);
  const f0Y = mapper.toY(GRADE);
  const f1Y = mapper.toY(FLOOR2 + 1);
  const clearH1 = +((FLOOR2 - GRADE - 2) * VS).toFixed(4);
  const clearH2 = +((PLATE - FLOOR2 - 2) * VS).toFixed(4);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH1, clearH2]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'dwarven_council_and_ward_hall',
        name: '矮人议事与护界石台厅',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH1).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'central_runic_ward_stone_dais',
          'forged_bronze_hearth_with_hollow_flue',
          'dry_subterranean_spring_basin',
          'wood_and_stone_staircase',
        ]),
      }),
      Object.freeze({
        id: 'upper_ward_archive_chamber',
        name: '二层符文典籍与值守厅',
        floor: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f1Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f1Y + clearH2).toFixed(4), z: mapper.toZ(D_WALL - 15) }),
        }),
        features: Object.freeze([
          'carved_rune_tablet_shelves',
          'hollow_chimney_breast_shaft',
          'runic_wall_lanterns',
        ]),
      }),
      Object.freeze({
        id: 'recessed_sentry_gallery',
        name: '二层内退哨廊',
        floor: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(GALLERY_X0), y: f1Y, z: mapper.toZ(GALLERY_Z) }),
          max: Object.freeze({ x: mapper.toX(GALLERY_X1), y: +(f1Y + clearH2).toFixed(4), z: mapper.toZ(D_WALL) }),
        }),
        features: Object.freeze([
          'crenellated_stone_parapet',
          'shield_capital_colonnade',
          'hanging_ward_banners',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_runic_arched_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(28 * VS).toFixed(4),
        heightM: +(38 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'upper_sentry_gallery_door',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f1Y, z: mapper.toZ(GALLERY_Z) }),
        widthM: +(20 * VS).toFixed(4),
        heightM: +(32 * VS).toFixed(4),
      }),
    ]),
    stairs: Object.freeze([
      Object.freeze({
        id: 'west_council_staircase',
        fromFloor: 0,
        toFloor: 1,
        start: Object.freeze({ x: mapper.toX(A + 16), y: f0Y, z: mapper.toZ(D_WALL - 24) }),
        end: Object.freeze({ x: mapper.toX(A + 16), y: f1Y, z: mapper.toZ(C + 20) }),
        widthM: +(16 * VS).toFixed(4),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: refX,
  toY: refY,
  toZ: refZ,
});

// ============================================================================
// Architectural Relief Helpers (100% Semantic Material Keys)
// ============================================================================

function placeShieldCapital(g, cx, y0, cz, facingAxis, dir, stoneHex, bronzeHex, detail) {
  for (let dy = 0; dy < 7; dy += 1) {
    const hw = dy < 2 ? 3 : dy < 5 ? 4 : 5;
    for (let d = -hw; d <= hw; d += 1) {
      for (let t = 0; t < 4; t += 1) {
        const isEdge = Math.abs(d) === hw || dy === 0 || dy === 6;
        const hex = isEdge ? bronzeHex : stoneHex;
        const mat = isEdge ? MAT_BRASS : MAT_ASHLAR;
        if (facingAxis === 'z') {
          g.set(cx + d, y0 + dy, cz + dir * t, hex, mat);
        } else {
          g.set(cx + dir * t, y0 + dy, cz + d, hex, mat);
        }
      }
    }
  }
  if (detail) {
    for (let dy = 2; dy <= 4; dy += 1) {
      const s = dy === 3 ? 2 : 1;
      for (let d = -s; d <= s; d += 1) {
        if (facingAxis === 'z') {
          g.set(cx + d, y0 + dy, cz + dir * 4, bronzeHex, MAT_BRASS);
        } else {
          g.set(cx + dir * 4, y0 + dy, cz + d, bronzeHex, MAT_BRASS);
        }
      }
    }
  }
}

function paintRunicBelt(g, x0, x1, z0, z1, y0, stoneHex, bronzeHex, axis) {
  for (let y = y0; y <= y0 + 4; y += 1) {
    const isTrim = y === y0 || y === y0 + 4;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (isTrim) {
          g.set(x, y, z, bronzeHex, MAT_BRASS);
        } else {
          const u = axis === 'x' ? x : z;
          const m = ((u % 8) + 8) % 8;
          const isRune =
            (y === y0 + 2 && (m === 2 || m === 3 || m === 4 || m === 5)) ||
            ((y === y0 + 1 || y === y0 + 3) && (m === 2 || m === 5));
          g.set(x, y, z, isRune ? bronzeHex : stoneHex, isRune ? MAT_BRASS : MAT_STONE);
        }
      }
    }
  }
}

function placeRunicLantern(g, x, y, z, axis, dir, ironHex, bronzeHex, glowHex) {
  for (let dy = -2; dy <= 2; dy += 1) {
    g.set(x, y + dy, z, ironHex, MAT_IRON);
  }
  const lx = axis === 'x' ? x + dir * 3 : x;
  const lz = axis === 'z' ? z + dir * 3 : z;
  for (let s = 1; s <= 3; s += 1) {
    const px = axis === 'x' ? x + dir * s : x;
    const pz = axis === 'z' ? z + dir * s : z;
    g.set(px, y + 2, pz, ironHex, MAT_IRON);
  }
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      g.set(lx + dx, y + 1, lz + dz, bronzeHex, MAT_BRASS);
      g.set(lx + dx, y - 3, lz + dz, ironHex, MAT_IRON);
    }
  }
  for (let dy = -2; dy <= 0; dy += 1) {
    g.set(lx, y + dy, lz, glowHex, MAT_LAMP);
  }
}

// Through-wall recessed window with mullions at d = +1 and glass pane cleanly recessed at plane + 0.5 - outDir * 2.5
function carveDwarvenWindow(g, opts, detail) {
  const { axis, wallCoord, centerU, y0, halfW, height, outDir, stoneHex, trimHex, bronzeHex, tint } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfW;
  const u1 = centerU + halfW;

  // 1. Stone surround, stepped hood & sill outside aperture
  for (let y = y0 - 2; y <= y1 + 3; y += 1) {
    const extraW = y > y1 ? 2 : y < y0 ? 2 : 1;
    for (let u = u0 - extraW; u <= u1 + extraW; u += 1) {
      const inHole = y >= y0 && y <= y1 && u >= u0 && u <= u1;
      if (inHole) continue;
      const isHoodOrSill = y > y1 || y < y0;
      const maxOut = isHoodOrSill ? 4 : 2;
      for (let t = -1; t <= maxOut; t += 1) {
        const c = wallCoord + outDir * t;
        const hex = (t === maxOut && isHoodOrSill) ? trimHex : stoneHex;
        const mat = (t === maxOut && isHoodOrSill) ? MAT_ASHLAR : MAT_STONE;
        if (axis === 'z') g.set(u, y, c, hex, mat);
        else g.set(c, y, u, hex, mat);
      }
    }
  }

  // 2. Carve deep unobstructed air cavity across wall thickness (-5..+2 along outDir)
  const cA = wallCoord - outDir * 5;
  const cB = wallCoord + outDir * 2;
  const cMin = Math.min(cA, cB);
  const cMax = Math.max(cA, cB);
  if (axis === 'z') {
    g.clearBox(u0, y0, cMin, u1, y1, cMax);
  } else {
    g.clearBox(cMin, y0, u0, cMax, y1, u1);
  }

  // 3. Exterior bronze frame & cross mullions strictly at d = +1 (3.5 vox ahead of glass plane)
  const midY = (y0 + y1) >> 1;
  const mullionCoord = wallCoord + outDir * 1;
  for (let y = y0; y <= y1; y += 1) {
    for (let u = u0; u <= u1; u += 1) {
      const onRim = y === y0 || y === y1 || u === u0 || u === u1;
      const onCross = u === centerU || y === midY;
      const du = Math.abs(u - centerU);
      const dy = Math.abs(y - midY);
      const onDiamond = detail && Math.abs(du + dy - Math.min(halfW - 1, 5)) === 0;
      if (onRim || onCross || onDiamond) {
        if (axis === 'z') g.set(u, y, mullionCoord, bronzeHex, MAT_BRASS);
        else g.set(mullionCoord, y, u, bronzeHex, MAT_BRASS);
      }
    }
  }

  // 4. Glass pane recessed at plane + 0.5 - outDir * 2.5 (Skill 24 v2.1 asymmetric floor parity)
  const glassPlane = wallCoord + 0.5 - outDir * 2.5;
  const rotY = axis === 'z'
    ? (outDir > 0 ? 0 : Math.PI)
    : (outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);

  return {
    gx: axis === 'z' ? centerU + 0.5 : glassPlane,
    gy: (y0 + y1 + 1) * 0.5,
    gz: axis === 'z' ? glassPlane : centerU + 0.5,
    wCells: Math.max(4, halfW * 2 - 2),
    hCells: Math.max(4, height - 2),
    rotY,
    tint,
  };
}

// Forged-iron crossbar with contrasting brass suspension collars at exact t = -0.4, 0, +0.4 (`pinGap = 0.00`)
function placeBannerMount(g, b, ironHex, brassHex) {
  const halfSpan = Math.ceil(b.w * 0.5) + 1;
  const barCoord = b.coord + b.outDir * 2;
  const pinTs = [-0.4, 0, 0.4];
  const collarOffsets = new Set(pinTs.map((t) => Math.round(t * b.w)));

  for (let d = -halfSpan; d <= halfSpan; d += 1) {
    const isCollar = collarOffsets.has(d);
    const hex = isCollar ? brassHex : ironHex;
    const mat = isCollar ? MAT_BRASS : MAT_IRON;
    if (b.axis === 'z') {
      g.set(b.u + d, b.yTop, barCoord, hex, mat);
      if (Math.abs(d) === halfSpan) {
        g.set(b.u + d, b.yTop, b.coord + b.outDir, ironHex, MAT_IRON);
        g.set(b.u + d, b.yTop, b.coord, ironHex, MAT_IRON);
      }
    } else {
      g.set(barCoord, b.yTop, b.u + d, hex, mat);
      if (Math.abs(d) === halfSpan) {
        g.set(b.coord + b.outDir, b.yTop, b.u + d, ironHex, MAT_IRON);
        g.set(b.coord, b.yTop, b.u + d, ironHex, MAT_IRON);
      }
    }
  }
}

// ============================================================================
// Separable Canonical Kinetic Submesh Builders
// ============================================================================

function buildVaultDoorSubGrid(oakDark, bronzeHex, ironHex) {
  const sg = new VoxelCraftGrid(17, 30, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 16, 29, 2, oakDark, MAT_TIMBER);
  sg.box(0, 0, 0, 16, 2, 2, ironHex, MAT_IRON);
  sg.box(0, 27, 0, 16, 29, 2, ironHex, MAT_IRON);
  sg.box(0, 8, 0, 16, 10, 2, ironHex, MAT_IRON);
  sg.box(0, 19, 0, 16, 21, 2, ironHex, MAT_IRON);
  for (let y = 4; y <= 26; y += 6) {
    for (const x of [3, 8, 13]) {
      sg.set(x, y, 0, bronzeHex, MAT_BRASS);
      sg.set(x, y, 2, bronzeHex, MAT_BRASS);
    }
  }
  sg.box(12, 13, 0, 14, 16, 2, bronzeHex, MAT_BRASS);
  return sg;
}

function buildWardResonatorSubGrid(bronzeHex, ironHex, wardCore) {
  const sg = new VoxelCraftGrid(11, 4, 11, { voxelSizeMeters: VS });
  for (let z = 0; z < 11; z += 1) {
    for (let x = 0; x < 11; x += 1) {
      const dist = Math.hypot(x - 5, z - 5);
      if (dist >= 3.3 && dist <= 5.1) {
        const isRune = (x === 5 || z === 5);
        sg.set(x, 1, z, isRune ? wardCore : bronzeHex, isRune ? MAT_RUNE : MAT_BRASS);
        sg.set(x, 2, z, isRune ? wardCore : ironHex, isRune ? MAT_RUNE : MAT_IRON);
      }
    }
  }
  return sg;
}

function buildVentGearSubGrid(ironHex, bronzeHex) {
  const sg = new VoxelCraftGrid(3, 13, 13, { voxelSizeMeters: VS });
  for (let y = 0; y < 13; y += 1) {
    for (let z = 0; z < 13; z += 1) {
      const dy = y - 6;
      const dz = z - 6;
      const r = Math.hypot(dy, dz);
      const isSpoke = r <= 4.5 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1);
      const isRim = r >= 3.4 && r <= 4.9;
      const isTooth = r > 4.9 && r <= 6.2 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1);
      if (isSpoke || isRim || isTooth) {
        const isHub = r <= 1.8;
        sg.box(0, y, z, 2, y, z, isHub || isTooth ? bronzeHex : ironHex, isHub || isTooth ? MAT_BRASS : MAT_IRON);
      }
    }
  }
  return sg;
}

function buildGuildSignSubGrid(oakDark, bronzeHex, ironHex) {
  const sg = new VoxelCraftGrid(12, 10, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 1, 11, 8, 1, oakDark, MAT_TIMBER);
  sg.box(0, 0, 0, 11, 1, 2, ironHex, MAT_IRON);
  sg.box(0, 7, 0, 11, 8, 2, ironHex, MAT_IRON);
  sg.box(0, 0, 0, 1, 8, 2, ironHex, MAT_IRON);
  sg.box(10, 0, 0, 11, 8, 2, ironHex, MAT_IRON);
  // Hanger rings at top
  sg.box(2, 9, 1, 3, 9, 1, bronzeHex, MAT_BRASS);
  sg.box(8, 9, 1, 9, 9, 1, bronzeHex, MAT_BRASS);
  // Copperanvil emblem on both faces
  sg.box(3, 3, 0, 8, 5, 2, bronzeHex, MAT_BRASS);
  sg.box(4, 2, 0, 7, 2, 2, bronzeHex, MAT_BRASS);
  return sg;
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
  const detail = lodLevel === 0;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  const BASALT_LO = 0x2b2f36;
  const BASALT_HI = 0x3b4048;
  const GRANITE_BASE = 0x626873;
  const TRIM_STONE = 0x7d8490;
  const BRONZE = 0x99733f;
  const BRONZE_DARK = 0x6b4f2d;
  const IRON_DARK = 0x2f333a;
  const SLATE_ROOF = 0x353c47;
  const SLATE_RIB = 0x8a683a;
  const OAK_DARK = 0x573e28;
  const OAK_FLOOR = 0x6f5136;
  const RUNE_GLOW = 0xffb84d;
  const WARD_CORE = 0x5ce0d8;

  const plinthXY = makeBasaltPlinth(BASALT_HI, 'xy');
  const plinthZY = makeBasaltPlinth(BASALT_HI, 'zy');
  const wallXY = makeOrthogonalAshlar(GRANITE_BASE, 'xy', { courseH: 10, blockW: 20, variance: 0.09 });
  const wallZY = makeOrthogonalAshlar(GRANITE_BASE, 'zy', { courseH: 10, blockW: 20, variance: 0.09 });
  const roofShader = makeSlateRibRoof(SLATE_ROOF, SLATE_RIB);
  const oakShader = makeOakFloor(OAK_FLOOR);
  const floorStoneShader = makeGraniteFloor(0x474d56);
  const hearthStoneShader = makeOrthogonalAshlar(0x444952, 'xy', { courseH: 8, blockW: 16, variance: 0.08 });
  const bronzeShader = makeBronzeTone(BRONZE);

  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  // 1. GROUNDED HEAVY BASALT PLINTH & FOUNDATION (gy = 0..GRADE-1)
  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 6 ? 4 : y < 11 ? 2 : 1;
    for (let z = C - pad; z <= D_WALL + pad; z += 1) {
      for (let x = A - pad; x <= B + pad; x += 1) {
        const isCapBronze = y === GRADE - 1 && (x === A - pad || x === B + pad || z === C - pad || z === D_WALL + pad);
        if (isCapBronze) {
          g.set(x, y, z, BRONZE_DARK, MAT_BRASS);
        } else {
          const isSide = x === A - pad || x === B + pad;
          g.set(x, y, z, isSide ? plinthZY(x, y, z) : plinthXY(x, y, z), MAT_STONE);
        }
      }
    }
  }

  // 2. MAIN 2-STORY MASONRY SHELL (1F + 2F WITH RECESSED FRONT SENTRY GALLERY)
  const WALL_T = 4;
  for (let y = GRADE; y <= FLOOR2; y += 1) {
    for (let x = A; x <= B; x += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(x, y, C + t, wallXY(x, y, C + t), MAT_ASHLAR);
        g.set(x, y, D_WALL - t, wallXY(x, y, D_WALL - t), MAT_ASHLAR);
      }
    }
    for (let z = C; z <= D_WALL; z += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(A + t, y, z, wallZY(A + t, y, z), MAT_ASHLAR);
        g.set(B - t, y, z, wallZY(B - t, y, z), MAT_ASHLAR);
      }
    }
  }

  for (let y = FLOOR2 + 1; y <= PLATE; y += 1) {
    for (let x = A; x <= B; x += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(x, y, C + t, wallXY(x, y, C + t), MAT_ASHLAR);
      }
      const inGallery = x > GALLERY_X0 + 2 && x < GALLERY_X1 - 2;
      const zFace = inGallery ? GALLERY_Z : D_WALL;
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(x, y, zFace - t, wallXY(x, y, zFace - t), MAT_ASHLAR);
      }
    }
    for (let z = GALLERY_Z; z <= D_WALL; z += 1) {
      for (let t = 0; t < 3; t += 1) {
        g.set(GALLERY_X0 + t, y, z, wallZY(GALLERY_X0 + t, y, z), MAT_ASHLAR);
        g.set(GALLERY_X1 - t, y, z, wallZY(GALLERY_X1 - t, y, z), MAT_ASHLAR);
      }
    }
    for (let z = C; z <= D_WALL; z += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(A + t, y, z, wallZY(A + t, y, z), MAT_ASHLAR);
        g.set(B - t, y, z, wallZY(B - t, y, z), MAT_ASHLAR);
      }
    }
  }

  // 1F Granite Flagstone Floor & 2F Timber-and-Stone Floor Deck
  for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
    for (let x = A + WALL_T; x <= B - WALL_T; x += 1) {
      const fl = floorStoneShader(x, GRADE, z);
      g.set(x, GRADE - 1, z, BASALT_LO, MAT_STONE);
      g.set(x, GRADE, z, fl, MAT_STONE);
      g.set(x, FLOOR2 - 1, z, OAK_DARK, MAT_TIMBER);
      g.set(x, FLOOR2, z, oakShader(x, FLOOR2, z), MAT_TIMBER);
    }
  }
  for (let z = GALLERY_Z; z <= D_WALL; z += 1) {
    for (let x = GALLERY_X0; x <= GALLERY_X1; x += 1) {
      g.set(x, FLOOR2 - 1, z, BASALT_HI, MAT_STONE);
      g.set(x, FLOOR2, z, TRIM_STONE, MAT_ASHLAR);
    }
  }

  // 3. STEPPED BUTTRESS PIERS, RUNES, ENTABLATURES & SHIELD CAPITALS (ALL 4 FACES)
  const frontRearPiersX = [A, A + 34, B - 34, B];
  for (const px of frontRearPiersX) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_HI, trim: TRIM_STONE });
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_HI, trim: TRIM_STONE });
    placeShieldCapital(g, px, FLOOR2 - 2, D_WALL + 4, 'z', 1, TRIM_STONE, BRONZE, detail);
    placeShieldCapital(g, px, PLATE - 6, D_WALL + 4, 'z', 1, TRIM_STONE, BRONZE, detail);
    placeShieldCapital(g, px, FLOOR2 - 2, C - 4, 'z', -1, TRIM_STONE, BRONZE, detail);
    placeShieldCapital(g, px, PLATE - 6, C - 4, 'z', -1, TRIM_STONE, BRONZE, detail);
  }

  const sidePiersZ = [C + 2, MIDZ, D_WALL - 2];
  for (const pz of sidePiersZ) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_HI, trim: TRIM_STONE });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_HI, trim: TRIM_STONE });
    placeShieldCapital(g, A - 4, FLOOR2 - 2, pz, 'x', -1, TRIM_STONE, BRONZE, detail);
    placeShieldCapital(g, A - 4, PLATE - 6, pz, 'x', -1, TRIM_STONE, BRONZE, detail);
    placeShieldCapital(g, B + 4, FLOOR2 - 2, pz, 'x', 1, TRIM_STONE, BRONZE, detail);
    placeShieldCapital(g, B + 4, PLATE - 6, pz, 'x', 1, TRIM_STONE, BRONZE, detail);
  }

  // Bronze Runic Relief Entablatures
  paintRunicBelt(g, A - 2, B + 2, D_WALL, D_WALL + 3, FLOOR2 - 2, BASALT_HI, BRONZE, 'x');
  paintRunicBelt(g, A - 2, B + 2, C - 3, C, FLOOR2 - 2, BASALT_HI, BRONZE, 'x');
  paintRunicBelt(g, A - 3, A, C - 2, D_WALL + 2, FLOOR2 - 2, BASALT_HI, BRONZE, 'z');
  paintRunicBelt(g, B, B + 3, C - 2, D_WALL + 2, FLOOR2 - 2, BASALT_HI, BRONZE, 'z');

  paintRunicBelt(g, A - 3, B + 3, D_WALL, D_WALL + 4, PLATE - 4, BASALT_HI, BRONZE, 'x');
  paintRunicBelt(g, A - 3, B + 3, C - 4, C, PLATE - 4, BASALT_HI, BRONZE, 'x');
  paintRunicBelt(g, A - 4, A, C - 3, D_WALL + 3, PLATE - 4, BASALT_HI, BRONZE, 'z');
  paintRunicBelt(g, B, B + 4, C - 3, D_WALL + 3, PLATE - 4, BASALT_HI, BRONZE, 'z');

  // 4. DEEPLY RECESSED ARCHED ENTRY PORCH & 2F SENTRY GALLERY COLONNADE
  const porchFrontStamp = semanticWallFrame(g, 'front', PORCH_Z1, MAT_ASHLAR);
  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 6 ? 3 : 1;
    for (let z = D_WALL; z <= PORCH_Z1 + pad; z += 1) {
      for (let x = PORCH_X0 - pad; x <= PORCH_X1 + pad; x += 1) {
        g.set(x, y, z, plinthXY(x, y, z), MAT_STONE);
      }
    }
  }
  // Entry stone stairs ascending to porch deck
  for (let step = 0; step < 6; step += 1) {
    const sy = 2 + step * 2;
    const sz0 = PORCH_Z1 + 1 + (5 - step) * 2;
    const sz1 = sz0 + 2;
    for (let y = 0; y <= sy; y += 1) {
      for (let z = sz0; z <= sz1; z += 1) {
        for (let x = MID - 16; x <= MID + 16; x += 1) {
          g.set(x, y, z, y === sy ? TRIM_STONE : plinthXY(x, y, z), y === sy ? MAT_ASHLAR : MAT_STONE);
        }
      }
    }
  }
  for (const sx of [PORCH_X0 + 3, PORCH_X1 - 3]) {
    steppedPier(porchFrontStamp, { center: sx, base: 0, spring: FLOOR2 + 2, half: 4, stone: BASALT_HI, trim: TRIM_STONE });
    placeShieldCapital(g, sx, FLOOR2 - 4, PORCH_Z1 + 3, 'z', 1, TRIM_STONE, BRONZE, detail);
  }
  // Forged-iron wall bracket on front-west porch pier holding the separable kinetic `copperanvil_guild_sign`
  g.box(PORCH_X0 - 13, GRADE + 41, PORCH_Z1, PORCH_X0 + 1, GRADE + 42, PORCH_Z1 + 2, IRON_DARK, MAT_IRON);
  g.box(PORCH_X0 - 2, GRADE + 35, PORCH_Z1, PORCH_X0, GRADE + 41, PORCH_Z1 + 2, IRON_DARK, MAT_IRON);

  for (let y = GRADE; y <= FLOOR2; y += 1) {
    for (let z = D_WALL + 1; z <= PORCH_Z1 - 4; z += 1) {
      const openSide = y >= GRADE + 12 && y <= FLOOR2 - 10 && z >= D_WALL + 5 && z <= PORCH_Z1 - 7;
      if (!openSide) {
        for (let t = 0; t < 4; t += 1) {
          g.set(PORCH_X0 + t, y, z, wallZY(PORCH_X0 + t, y, z), MAT_ASHLAR);
          g.set(PORCH_X1 - t, y, z, wallZY(PORCH_X1 - t, y, z), MAT_ASHLAR);
        }
      }
    }
  }
  archRing(porchFrontStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 17,
    thickness: 4,
    depth: 5,
    stone: TRIM_STONE,
    joint: BASALT_HI,
    key: BRONZE,
  });
  for (let y = FLOOR2 - 6; y <= FLOOR2 + 4; y += 1) {
    for (let z = D_WALL; z <= PORCH_Z1; z += 1) {
      for (let x = PORCH_X0 - 1; x <= PORCH_X1 + 1; x += 1) {
        const isParapet = y > FLOOR2 && (x <= PORCH_X0 + 1 || x >= PORCH_X1 - 1 || z >= PORCH_Z1 - 2);
        if (y <= FLOOR2 || isParapet) {
          const isBronzeEdge = y === FLOOR2 + 4 && isParapet;
          g.set(
            x,
            y,
            z,
            isBronzeEdge ? bronzeShader(x, y, z) : y <= FLOOR2 ? BASALT_HI : TRIM_STONE,
            isBronzeEdge ? MAT_BRASS : y <= FLOOR2 ? MAT_STONE : MAT_ASHLAR,
          );
        }
      }
    }
  }
  // Carve main 1F arched doorway through South wall into Council Hall
  for (let y = GRADE + 1; y <= GRADE + 38; y += 1) {
    const dy = Math.max(0, y - (GRADE + 24));
    const halfSpan = dy === 0 ? 14 : Math.max(4, Math.floor(Math.sqrt(Math.max(0, 14 * 14 - dy * dy))));
    g.clearBox(MID - halfSpan, y, D_WALL - 5, MID + halfSpan, y, D_WALL + 4);
  }
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 24,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: TRIM_STONE,
    joint: BASALT_HI,
    key: BRONZE,
  });

  // 2F Recessed Sentry Gallery: Crenellated Parapet & Shield-Capital Colonnade
  for (let x = GALLERY_X0 + 3; x <= GALLERY_X1 - 3; x += 1) {
    const crenel = ((x - GALLERY_X0) % 10) < 6;
    const topY = crenel ? FLOOR2 + 15 : FLOOR2 + 11;
    for (let y = FLOOR2 + 1; y <= topY; y += 1) {
      for (let t = 0; t < 3; t += 1) {
        const capBronze = y === topY && t === 0;
        g.set(x, y, D_WALL - t, capBronze ? BRONZE : wallXY(x, y, D_WALL - t), capBronze ? MAT_BRASS : MAT_ASHLAR);
      }
    }
  }
  for (const cx of [MID - 24, MID, MID + 24]) {
    for (let y = FLOOR2 + 1; y <= PLATE - 5; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -2; dz <= 1; dz += 1) {
          g.set(cx + dx, y, D_WALL + dz, y % 12 === 0 ? BRONZE : TRIM_STONE, y % 12 === 0 ? MAT_BRASS : MAT_ASHLAR);
        }
      }
    }
    placeShieldCapital(g, cx, PLATE - 11, D_WALL + 1, 'z', 1, TRIM_STONE, BRONZE, detail);
  }
  for (let y = PLATE - 6; y <= PLATE; y += 1) {
    for (let x = GALLERY_X0; x <= GALLERY_X1; x += 1) {
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, D_WALL - t, y === PLATE - 6 ? BRONZE : BASALT_HI, y === PLATE - 6 ? MAT_BRASS : MAT_STONE);
      }
    }
  }
  const galleryStamp = semanticWallFrame(g, 'front', GALLERY_Z, MAT_ASHLAR);
  g.clearBox(MID - 10, FLOOR2 + 1, GALLERY_Z - 5, MID + 10, FLOOR2 + 32, GALLERY_Z + 4);
  archRing(galleryStamp, {
    center: MID,
    spring: FLOOR2 + 22,
    radius: 10,
    thickness: 2,
    depth: 3,
    stone: TRIM_STONE,
    joint: BASALT_HI,
    key: BRONZE,
  });

  // 5. REAR PROJECTING CHIMNEY WITH REAL HOLLOW FLUE + CANTILEVERED ORIEL BAY
  for (let y = 0; y <= CHIMNEY_TOP_Y; y += 1) {
    const taper = y > PLATE + 12 ? 2 : y > FLOOR2 ? 1 : 0;
    const hw = 9 - taper;
    const zOut = C - 13 + taper;
    for (let z = zOut; z <= C + 6; z += 1) {
      for (let x = HEARTH_X - hw; x <= HEARTH_X + hw; x += 1) {
        const isCollar = (y === FLOOR2 || y === PLATE || y === CHIMNEY_TOP_Y - 8 || y === CHIMNEY_TOP_Y - 1) &&
          (x === HEARTH_X - hw || x === HEARTH_X + hw || z === zOut);
        g.set(x, y, z, isCollar ? BRONZE : hearthStoneShader(x, y, z), isCollar ? MAT_BRASS : MAT_STONE);
      }
    }
  }
  for (let y = CHIMNEY_TOP_Y + 1; y <= CHIMNEY_TOP_Y + 4; y += 1) {
    for (const dx of [-6, 6]) {
      for (const dz of [-5, 1]) {
        g.set(HEARTH_X + dx, y, C - 4 + dz, BRONZE, MAT_BRASS);
      }
    }
  }
  for (let z = C - 10; z <= C + 2; z += 1) {
    for (let x = HEARTH_X - 7; x <= HEARTH_X + 7; x += 1) {
      g.set(x, CHIMNEY_TOP_Y + 5, z, BASALT_LO, MAT_STONE);
      g.set(x, CHIMNEY_TOP_Y + 6, z, BRONZE_DARK, MAT_BRASS);
    }
  }

  // Interior Forged-Bronze Hearth Surround & Empty Firebox (ZERO static fire/smoke)
  for (let y = GRADE; y <= GRADE + 28; y += 1) {
    for (let z = C + 3; z <= C + 12; z += 1) {
      for (let x = HEARTH_X - 10; x <= HEARTH_X + 10; x += 1) {
        const isMantel = y >= GRADE + 24 && y <= GRADE + 27;
        g.set(x, y, z, isMantel ? BRONZE : hearthStoneShader(x, y, z), isMantel ? MAT_BRASS : MAT_STONE);
      }
    }
  }
  g.clearBox(HEARTH_X - 5, GRADE + 1, C - 3, HEARTH_X + 5, GRADE + 21, C + 13);
  g.clearBox(HEARTH_X - 3, GRADE + 18, C - 7, HEARTH_X + 3, CHIMNEY_TOP_Y + 4, C - 1);

  // Rear 2F Cantilevered Watch Oriel on East-Rear (x = 128..164, z = C-9..C)
  for (let step = 0; step < 6; step += 1) {
    const zMin = C - 3 - step;
    for (let x = 128; x <= 164; x += 1) {
      for (let z = zMin; z <= C; z += 1) {
        g.set(x, FLOOR2 - 6 + step, z, step === 5 ? BRONZE : BASALT_HI, step === 5 ? MAT_BRASS : MAT_STONE);
      }
    }
  }
  for (let y = FLOOR2; y <= PLATE; y += 1) {
    for (let x = 128; x <= 164; x += 1) {
      for (let z = C - 9; z <= C; z += 1) {
        const isShell = x <= 130 || x >= 162 || z <= C - 7 || y === FLOOR2 || y === PLATE;
        if (isShell) {
          g.set(x, y, z, wallXY(x, y, z), MAT_ASHLAR);
        } else {
          g.clear(x, y, z);
        }
      }
    }
  }

  // 6. EAST WING PROJECTING RUNIC WARD SHRINE BAY & WEST CORBEL BALCONY
  for (let y = 0; y <= FLOOR2 + 6; y += 1) {
    for (let z = MIDZ - 18; z <= MIDZ + 18; z += 1) {
      for (let x = B; x <= B + 10; x += 1) {
        const isOuter = y < GRADE || x >= B + 8 || z <= MIDZ - 16 || z >= MIDZ + 16 || y >= FLOOR2;
        if (isOuter) {
          const isCap = y === FLOOR2 + 6;
          g.set(
            x,
            y,
            z,
            isCap ? BRONZE : y < GRADE ? plinthZY(x, y, z) : wallZY(x, y, z),
            isCap ? MAT_BRASS : y < GRADE ? MAT_STONE : MAT_ASHLAR,
          );
        }
      }
    }
  }
  const eastShrineStamp = semanticWallFrame(g, 'right', B + 10, MAT_ASHLAR);
  archRing(eastShrineStamp, {
    center: MIDZ,
    spring: GRADE + 26,
    radius: 10,
    thickness: 2,
    depth: 3,
    stone: TRIM_STONE,
    joint: BASALT_HI,
    key: BRONZE,
  });
  for (let y = GRADE + 8; y <= GRADE + 28; y += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      const isRuneLine = dz === 0 || (Math.abs(dz) === 3 && y >= GRADE + 14 && y <= GRADE + 22);
      g.set(B + 11, y, MIDZ + dz, isRuneLine ? BRONZE : BASALT_LO, isRuneLine ? MAT_BRASS : MAT_STONE);
    }
  }

  // West 2F Corbeled Sentry Machicolation Balcony
  for (let step = 0; step < 5; step += 1) {
    for (let z = MIDZ - 18; z <= MIDZ + 18; z += 1) {
      for (let x = A - 4 - step; x <= A; x += 1) {
        g.set(x, FLOOR2 - 5 + step, z, step === 4 ? BRONZE : BASALT_HI, step === 4 ? MAT_BRASS : MAT_STONE);
      }
    }
  }
  for (let y = FLOOR2 + 1; y <= FLOOR2 + 15; y += 1) {
    for (let z = MIDZ - 18; z <= MIDZ + 18; z += 1) {
      const isEdge = z <= MIDZ - 16 || z >= MIDZ + 16;
      const crenel = ((z - (MIDZ - 18)) % 8) < 5;
      if (isEdge || y <= (crenel ? FLOOR2 + 15 : FLOOR2 + 11)) {
        g.set(A - 8, y, z, y === FLOOR2 + 15 ? BRONZE : TRIM_STONE, y === FLOOR2 + 15 ? MAT_BRASS : MAT_ASHLAR);
        g.set(A - 7, y, z, wallZY(A - 7, y, z), MAT_ASHLAR);
      }
    }
  }

  // Rear 1F Recessed Rune-Vault Service Archway under East-Rear Oriel (carved open for kinetic `dwarven_vault_door`)
  steppedPier(rearStamp, { center: MID + 6, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_HI, trim: TRIM_STONE });
  placeShieldCapital(g, MID + 6, FLOOR2 - 2, C - 4, 'z', -1, TRIM_STONE, BRONZE, detail);
  placeShieldCapital(g, MID + 6, PLATE - 6, C - 4, 'z', -1, TRIM_STONE, BRONZE, detail);
  g.clearBox(138, GRADE + 1, C - 2, 154, GRADE + 30, C + 5);
  archRing(rearStamp, {
    center: 146,
    spring: GRADE + 22,
    radius: 8,
    thickness: 3,
    depth: 4,
    stone: TRIM_STONE,
    joint: BASALT_HI,
    key: BRONZE,
  });

  // Mid-story horizontal bronze-and-stone rib courses on Rear, West, and East
  for (const ry of [GRADE + 24, FLOOR2 + 24]) {
    for (let x = A + 6; x <= B - 6; x += 1) {
      if (Math.abs(x - HEARTH_X) <= 10 || (ry < FLOOR2 && Math.abs(x - 146) <= 11)) continue;
      for (let t = 1; t <= 3; t += 1) {
        g.set(x, ry, C - t, t === 3 ? BRONZE : TRIM_STONE, t === 3 ? MAT_BRASS : MAT_ASHLAR);
        g.set(x, ry + 1, C - t, BASALT_HI, MAT_STONE);
      }
    }
    for (let z = C + 6; z <= D_WALL - 6; z += 1) {
      for (let t = 1; t <= 3; t += 1) {
        g.set(A - t, ry, z, t === 3 ? BRONZE : TRIM_STONE, t === 3 ? MAT_BRASS : MAT_ASHLAR);
        g.set(A - t, ry + 1, z, BASALT_HI, MAT_STONE);
        g.set(B + t, ry, z, t === 3 ? BRONZE : TRIM_STONE, t === 3 ? MAT_BRASS : MAT_ASHLAR);
        g.set(B + t, ry + 1, z, BASALT_HI, MAT_STONE);
      }
    }
  }

  // Intermediate vertical pilaster ribs
  for (const rx of [A + 52, B - 52]) {
    for (let y = GRADE; y <= PLATE - 5; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let t = 1; t <= 3; t += 1) {
          const isBand = y % 16 === 0 && t === 3;
          g.set(rx + dx, y, C - t, isBand ? BRONZE : BASALT_HI, isBand ? MAT_BRASS : MAT_STONE);
        }
      }
    }
  }
  for (const sz of [C + 14, MIDZ - 16, MIDZ + 16, D_WALL - 14]) {
    for (let y = GRADE; y <= PLATE - 5; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let t = 1; t <= 3; t += 1) {
          const isBand = y % 16 === 0 && t === 3;
          g.set(A - t, y, sz + dz, isBand ? BRONZE : BASALT_HI, isBand ? MAT_BRASS : MAT_STONE);
          g.set(B + t, y, sz + dz, isBand ? BRONZE : BASALT_HI, isBand ? MAT_BRASS : MAT_STONE);
        }
      }
    }
  }

  // West 1F Projecting Stone Ward Relief Niche
  for (let y = 0; y <= FLOOR2 - 6; y += 1) {
    for (let z = MIDZ - 12; z <= MIDZ + 12; z += 1) {
      for (let x = A - 6; x <= A; x += 1) {
        const isRecess = y >= GRADE + 6 && y <= FLOOR2 - 14 && Math.abs(z - MIDZ) <= 6 && x <= A - 4;
        if (!isRecess) {
          g.set(x, y, z, y < GRADE ? plinthZY(x, y, z) : wallZY(x, y, z), y < GRADE ? MAT_STONE : MAT_ASHLAR);
        }
      }
    }
  }
  const westNicheStamp = semanticWallFrame(g, 'left', A - 6, MAT_ASHLAR);
  archRing(westNicheStamp, {
    center: MIDZ,
    spring: GRADE + 24,
    radius: 7,
    thickness: 2,
    depth: 3,
    stone: TRIM_STONE,
    joint: BASALT_HI,
    key: BRONZE,
  });

  // East 2F Projecting Blind-Arcade Watch Gallery + iron axle boss for `mine_vent_gear`
  for (let y = FLOOR2 + 6; y <= PLATE - 4; y += 1) {
    for (let z = MIDZ - 16; z <= MIDZ + 16; z += 1) {
      const isPillar = Math.abs(z - MIDZ) >= 13;
      const isTop = y >= PLATE - 10;
      if (isPillar || isTop) {
        for (let x = B + 1; x <= B + 7; x += 1) {
          const isTrim = x === B + 7 && (y === PLATE - 10 || y === FLOOR2 + 7);
          g.set(x, y, z, isTrim ? BRONZE : TRIM_STONE, isTrim ? MAT_BRASS : MAT_ASHLAR);
        }
      }
    }
  }
  g.box(B, FLOOR2 + 23, MIDZ - 1, B + 5, FLOOR2 + 25, MIDZ + 1, IRON_DARK, MAT_IRON);

  // 7. SEMANTIC PITCHED SLATE-AND-BRONZE ROOF + STEPPED ANGLED DWARVEN GABLES (Zero matte_voxel!)
  const halfDepth = (D_WALL - C) * 0.5;
  const over = 5;
  for (let z = C - over; z <= D_WALL + over; z += 1) {
    const dist = Math.abs(z - MIDZ);
    const ry = PLATE + Math.max(0, Math.round(RIDGE_RISE * (1 - dist / (halfDepth + over))));
    for (let x = A - over; x <= B + over; x += 1) {
      const rc = roofShader(x, ry, z);
      g.set(x, ry, z, rc.hex, rc.mat);
      g.set(x, ry - 1, z, SLATE_ROOF, MAT_TILE);
      g.set(x, ry - 2, z, OAK_DARK, MAT_TIMBER);
    }
    if (z >= C && z <= D_WALL && ry > PLATE + 1) {
      for (let y = PLATE + 1; y < ry - 1; y += 1) {
        for (let t = 0; t < WALL_T; t += 1) {
          g.set(A + t, y, z, wallZY(A + t, y, z), MAT_ASHLAR);
          g.set(B - t, y, z, wallZY(B - t, y, z), MAT_ASHLAR);
        }
      }
    }
  }
  // Bronze roof ridge crest beam
  g.box(A - over, PLATE + RIDGE_RISE, MIDZ - 2, B + over, PLATE + RIDGE_RISE + 2, MIDZ + 2, BRONZE, MAT_BRASS);

  // Stepped Angled Dwarven Gables on West (A) and East (B) ends with bronze coping
  for (let z = C; z <= D_WALL; z += 1) {
    const dist = Math.abs(z - MIDZ);
    const ry = PLATE + 2 + Math.round(RIDGE_RISE * Math.max(0, 1 - dist / halfDepth));
    const stepRy = Math.floor((ry - PLATE) / 6) * 6 + PLATE + 5;
    for (let y = PLATE + 1; y <= stepRy; y += 1) {
      const isCoping = y >= stepRy - 1;
      for (let t = 0; t < 4; t += 1) {
        g.set(A + t, y, z, isCoping ? BRONZE : wallZY(A + t, y, z), isCoping ? MAT_BRASS : MAT_ASHLAR);
        g.set(B - t, y, z, isCoping ? BRONZE : wallZY(B - t, y, z), isCoping ? MAT_BRASS : MAT_ASHLAR);
      }
    }
  }

  // Front & Rear Stepped Center Pediment Dormers
  for (const dzWall of [D_WALL, C]) {
    const dir = dzWall === D_WALL ? 1 : -1;
    for (let x = MID - 22; x <= MID + 22; x += 1) {
      const dx = Math.abs(x - MID);
      const dormH = Math.max(0, Math.floor((22 - dx) / 4) * 5 + 6);
      for (let y = PLATE + 1; y <= PLATE + dormH; y += 1) {
        const isCap = y >= PLATE + dormH - 1;
        for (let t = 0; t < 3; t += 1) {
          g.set(x, y, dzWall + dir * t, isCap ? BRONZE : wallXY(x, y, dzWall), isCap ? MAT_BRASS : MAT_ASHLAR);
        }
      }
    }
  }

  // Re-ensure chimney stack and hollow flue pass cleanly through roof overhang
  g.clearBox(HEARTH_X - 3, PLATE - 4, C - 7, HEARTH_X + 3, CHIMNEY_TOP_Y + 4, C - 1);

  // 8. THROUGH-WALL REAL GLASS WINDOWS (23 PANES, CARVED STRICTLY AFTER ROOF!)
  const GLASS_TINT = 0xa9c2cc;
  const GLASS_AMBER = 0xc9b482;
  const rawPanes = [];

  const winDefs = [
    // Front 1F flanking (2) + Front 2F flanking (2) + Front 2F recessed gallery inner (2) + Front dormer (1)
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 17, y0: GRADE + 12, halfW: 6, height: 22, outDir: 1, tint: GLASS_TINT },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 17, y0: GRADE + 12, halfW: 6, height: 22, outDir: 1, tint: GLASS_TINT },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 17, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: 1, tint: GLASS_AMBER },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 17, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: 1, tint: GLASS_AMBER },
    { axis: 'z', wallCoord: GALLERY_Z - 1, centerU: MID - 26, y0: FLOOR2 + 12, halfW: 6, height: 20, outDir: 1, tint: GLASS_AMBER },
    { axis: 'z', wallCoord: GALLERY_Z - 1, centerU: MID + 26, y0: FLOOR2 + 12, halfW: 6, height: 20, outDir: 1, tint: GLASS_AMBER },
    { axis: 'z', wallCoord: D_WALL + 1, centerU: MID, y0: PLATE + 5, halfW: 5, height: 12, outDir: 1, tint: GLASS_AMBER },

    // Rear 1F (2) + Rear 2F (2) + Rear 2F Oriel (1) + Rear dormer (1)
    { axis: 'z', wallCoord: C + 1, centerU: A + 18, y0: GRADE + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_TINT },
    { axis: 'z', wallCoord: C + 1, centerU: B - 18, y0: GRADE + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_TINT },
    { axis: 'z', wallCoord: C + 1, centerU: A + 18, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_AMBER },
    { axis: 'z', wallCoord: C + 1, centerU: B - 18, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_AMBER },
    { axis: 'z', wallCoord: C - 8, centerU: 146, y0: FLOOR2 + 12, halfW: 7, height: 20, outDir: -1, tint: GLASS_AMBER },
    { axis: 'z', wallCoord: C - 1, centerU: MID, y0: PLATE + 5, halfW: 5, height: 12, outDir: -1, tint: GLASS_AMBER },

    // West 1F (2) + West 2F (2) + West gable (1)
    { axis: 'x', wallCoord: A + 1, centerU: C + 26, y0: GRADE + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_TINT },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 26, y0: GRADE + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_TINT },
    { axis: 'x', wallCoord: A + 1, centerU: C + 26, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_AMBER },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 26, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_AMBER },
    { axis: 'x', wallCoord: A + 1, centerU: MIDZ, y0: PLATE + 8, halfW: 6, height: 16, outDir: -1, tint: GLASS_AMBER },

    // East 1F (2) + East 2F (2) + East gable (1)
    { axis: 'x', wallCoord: B - 1, centerU: C + 20, y0: GRADE + 12, halfW: 5, height: 22, outDir: 1, tint: GLASS_TINT },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 20, y0: GRADE + 12, halfW: 5, height: 22, outDir: 1, tint: GLASS_TINT },
    { axis: 'x', wallCoord: B - 1, centerU: C + 24, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: 1, tint: GLASS_AMBER },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 24, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: 1, tint: GLASS_AMBER },
    { axis: 'x', wallCoord: B - 1, centerU: MIDZ, y0: PLATE + 8, halfW: 6, height: 16, outDir: 1, tint: GLASS_AMBER },
  ];

  // Clear dormer backs behind front/rear dormers before cutting dormer windows
  g.clearBox(MID - 6, PLATE + 4, D_WALL - 8, MID + 6, PLATE + 18, D_WALL + 2);
  g.clearBox(MID - 6, PLATE + 4, C - 2, MID + 6, PLATE + 18, C + 8);

  for (const w of winDefs) {
    rawPanes.push(
      carveDwarvenWindow(
        g,
        { ...w, stoneHex: BASALT_HI, trimHex: TRIM_STONE, bronzeHex: BRONZE },
        detail,
      ),
    );
  }

  // 9. RUNIC WALL LANTERNS (EMISSIVE_LAMP)
  placeRunicLantern(g, PORCH_X0 + 3, GRADE + 30, PORCH_Z1 + 3, 'z', 1, IRON_DARK, BRONZE, RUNE_GLOW);
  placeRunicLantern(g, PORCH_X1 - 3, GRADE + 30, PORCH_Z1 + 3, 'z', 1, IRON_DARK, BRONZE, RUNE_GLOW);
  placeRunicLantern(g, MID - 24, FLOOR2 + 34, D_WALL + 2, 'z', 1, IRON_DARK, BRONZE, RUNE_GLOW);
  placeRunicLantern(g, MID + 24, FLOOR2 + 34, D_WALL + 2, 'z', 1, IRON_DARK, BRONZE, RUNE_GLOW);
  placeRunicLantern(g, A + 34, GRADE + 32, C - 4, 'z', -1, IRON_DARK, BRONZE, RUNE_GLOW);
  placeRunicLantern(g, B - 34, GRADE + 32, C - 4, 'z', -1, IRON_DARK, BRONZE, RUNE_GLOW);
  placeRunicLantern(g, A - 4, GRADE + 32, MIDZ, 'x', -1, IRON_DARK, BRONZE, RUNE_GLOW);
  placeRunicLantern(g, B + 11, GRADE + 32, MIDZ, 'x', 1, IRON_DARK, BRONZE, RUNE_GLOW);

  // 10. INTERIOR 2 STORIES: WARD DAIS, DRY SUBTERRANEAN SPRING BASIN, STAIRCASE & ARCHIVE
  for (let step = 0; step < 3; step += 1) {
    const rx = 15 - step * 3;
    const rz = 12 - step * 2;
    const y = GRADE + 1 + step;
    for (let z = MIDZ - rz; z <= MIDZ + rz; z += 1) {
      for (let x = MID - rx; x <= MID + rx; x += 1) {
        const isTrim = Math.abs(x - MID) === rx || Math.abs(z - MIDZ) === rz;
        g.set(x, y, z, isTrim ? BRONZE : BASALT_HI, isTrim ? MAT_BRASS : MAT_STONE);
      }
    }
  }
  if (detail) {
    for (let y = GRADE + 4; y <= GRADE + 14; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const isRim = Math.abs(dx) === 4 || Math.abs(dz) === 4 || y === GRADE + 14;
          g.set(MID + dx, y, MIDZ + dz, isRim ? BRONZE : TRIM_STONE, isRim ? MAT_BRASS : MAT_ASHLAR);
        }
      }
    }
    for (let y = GRADE + 15; y <= GRADE + 21; y += 1) {
      const r = y === GRADE + 18 ? 2 : 1;
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          g.set(MID + dx, y, MIDZ + dz, WARD_CORE, MAT_RUNE);
        }
      }
    }
  }

  // Dry Closed-Shell Subterranean Spring Basin (100% watertight dry cavity, ZERO static water!)
  g.box(BASIN_X0, 0, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, BASALT_HI, MAT_STONE);
  g.box(BASIN_X0, BASIN_RIM_Y, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, BRONZE, MAT_BRASS);
  g.clearBox(BASIN_X0 + 3, GRADE + 2, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_RIM_Y + 2, BASIN_Z1 - 3);
  g.box(BASIN_X0 + 3, GRADE + 1, BASIN_Z0 + 3, BASIN_X1 - 3, GRADE + 1, BASIN_Z1 - 3, BASALT_LO, MAT_STONE);
  // Brass wall spout feeding the dry basin
  g.box(BASIN_X1 - 3, BASIN_RIM_Y + 3, 73, B - 4, BASIN_RIM_Y + 5, 75, BRONZE, MAT_BRASS);

  for (const cx of [MID - 32, MID + 32]) {
    for (const cz of [C + 28, D_WALL - 28]) {
      for (let y = GRADE + 1; y <= FLOOR2 - 1; y += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          for (let dz = -2; dz <= 2; dz += 1) {
            const isRing = y === GRADE + 2 || y === FLOOR2 - 3;
            g.set(cx + dx, y, cz + dz, isRing ? BRONZE : BASALT_HI, isRing ? MAT_BRASS : MAT_STONE);
          }
        }
      }
    }
  }

  // Wood-and-Stone Staircase along West interior wall
  g.clearBox(A + 7, FLOOR2 - 1, C + 18, A + 25, FLOOR2, D_WALL - 20);
  const STAIR_STEPS = 24;
  for (let i = 0; i < STAIR_STEPS; i += 1) {
    const sy = GRADE + 1 + i * 2;
    const sz = D_WALL - 24 - i * 2;
    for (let x = A + 8; x <= A + 24; x += 1) {
      const isStringer = x === A + 8 || x === A + 24;
      const mat = isStringer ? MAT_STONE : MAT_TIMBER;
      g.set(x, sy, sz, isStringer ? BASALT_HI : OAK_FLOOR, mat);
      g.set(x, sy, sz - 1, isStringer ? BASALT_HI : OAK_FLOOR, mat);
      g.set(x, sy - 1, sz, isStringer ? BASALT_HI : OAK_DARK, mat);
    }
    if (detail && (i % 4 === 0)) {
      g.box(A + 24, sy + 1, sz, A + 24, sy + 10, sz, BRONZE, MAT_BRASS);
    }
  }

  // 2F Carved Rune Archive Shelves along East interior wall (inset cleanly behind 2F window reveals)
  if (detail) {
    for (const sz of [C + 26, MIDZ, D_WALL - 28]) {
      for (let y = FLOOR2 + 1; y <= FLOOR2 + 24; y += 1) {
        for (let z = sz - 6; z <= sz + 6; z += 1) {
          const isShelf = y % 6 === 0 || z === sz - 6 || z === sz + 6;
          if (isShelf) {
            const isMetal = y % 12 === 0;
            g.box(B - 14, y, z, B - 8, y, z, isMetal ? BRONZE : OAK_DARK, isMetal ? MAT_BRASS : MAT_TIMBER);
          }
        }
      }
    }
  }

  // 11. HANGING DWARVEN CLAN BANNERS STRICTLY ON SOLID STEPPED PIERS (12 CLOTH PARTS, 0.00 PIN GAP)
  const CRIMSON = 0x7c2323;
  const ROYAL_BLUE = 0x223b5e;
  const GOLD_OCHRE = 0x9b742c;

  // All banners sit strictly on solid window-free 9-vox stepped piers (w = 6 <= 9, below top capitals, above mid capitals)
  const bannerSpecs = [
    // Front porch twin piers (2)
    { axis: 'z', u: PORCH_X0 + 3, yTop: GRADE + 42, coord: PORCH_Z1 + 4, outDir: 1, w: 6, h: 18, tint: CRIMSON, phase: 0.2 },
    { axis: 'z', u: PORCH_X1 - 3, yTop: GRADE + 42, coord: PORCH_Z1 + 4, outDir: 1, w: 6, h: 18, tint: CRIMSON, phase: 1.1 },
    // Front 2F four solid stepped piers (4)
    { axis: 'z', u: A, yTop: PLATE - 14, coord: D_WALL + 4, outDir: 1, w: 6, h: 20, tint: ROYAL_BLUE, phase: 0.5 },
    { axis: 'z', u: A + 34, yTop: PLATE - 14, coord: D_WALL + 4, outDir: 1, w: 6, h: 20, tint: GOLD_OCHRE, phase: 1.4 },
    { axis: 'z', u: B - 34, yTop: PLATE - 14, coord: D_WALL + 4, outDir: 1, w: 6, h: 20, tint: GOLD_OCHRE, phase: 2.1 },
    { axis: 'z', u: B, yTop: PLATE - 14, coord: D_WALL + 4, outDir: 1, w: 6, h: 20, tint: ROYAL_BLUE, phase: 2.8 },
    // Rear 2F flanking stepped piers (clear of East-Rear Watch Oriel at x = 128..164)
    { axis: 'z', u: A + 34, yTop: PLATE - 14, coord: C - 4, outDir: -1, w: 6, h: 20, tint: CRIMSON, phase: 0.7 },
    { axis: 'z', u: B, yTop: PLATE - 14, coord: C - 4, outDir: -1, w: 6, h: 20, tint: CRIMSON, phase: 1.9 },
    // West 2F corner stepped piers (2)
    { axis: 'x', u: C + 2, yTop: PLATE - 14, coord: A - 4, outDir: -1, w: 6, h: 20, tint: ROYAL_BLUE, phase: 0.4 },
    { axis: 'x', u: D_WALL - 2, yTop: PLATE - 14, coord: A - 4, outDir: -1, w: 6, h: 20, tint: ROYAL_BLUE, phase: 1.6 },
    // East 2F corner stepped piers (2)
    { axis: 'x', u: C + 2, yTop: PLATE - 14, coord: B + 4, outDir: 1, w: 6, h: 20, tint: GOLD_OCHRE, phase: 0.9 },
    { axis: 'x', u: D_WALL - 2, yTop: PLATE - 14, coord: B + 4, outDir: 1, w: 6, h: 20, tint: GOLD_OCHRE, phase: 2.3 },
  ];

  for (const b of bannerSpecs) {
    placeBannerMount(g, b, IRON_DARK, BRONZE);
  }

  // 12. POST-SCULPT OCCUPIED MEASURE, METADATA & FINISH WITH SINGLE Y-SHIFT
  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(p.gx), mapper.toY(p.gy), mapper.toZ(p.gz)]),
        size: Object.freeze([+(p.wCells * VS).toFixed(4), +(p.hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, +p.rotY.toFixed(6), 0]),
        tint: p.tint,
      }),
    ),
  );

  const clothParts = Object.freeze(
    bannerSpecs.map((b) => {
      const barCoord = b.coord + b.outDir * 2;
      const rotY = b.axis === 'z'
        ? (b.outDir > 0 ? 0 : Math.PI)
        : (b.outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
      return Object.freeze({
        position: Object.freeze([
          mapper.toX(b.axis === 'x' ? barCoord + 0.5 : b.u + 0.5),
          mapper.toY(b.yTop + 0.5 - b.h * 0.5),
          mapper.toZ(b.axis === 'z' ? barCoord + 0.5 : b.u + 0.5),
        ]),
        size: Object.freeze([+(b.w * VS).toFixed(4), +(b.h * VS).toFixed(4)]),
        rotation: Object.freeze([0, +rotY.toFixed(6), 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.07,
        phase: b.phase,
      });
    }),
  );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);

  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'dwarven_labyrinth',
    wealthTier: 3,
    rooms: resolvedInteriorMeta.rooms,
  });

  const effectiveCtx = { ...ctx, lodLevel };
  const yShift = -(GRADE * VS);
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
    facilities,
    groundOffsetY: 0,
  });

  // Strict single Ground Offset Y shift (guarded against handle.object3D.bounds === handle.bounds alias!)
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
    if (buf.bounds) {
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
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  if (h.object3D && h.object3D.bounds !== shiftedBounds) {
    h.object3D.bounds = shiftedBounds;
  }

  // Attach 4 separable canonical-material kinetic submeshes with exact integer voxel offsets
  attachKineticChild(
    h,
    'dwarven_vault_door',
    buildVaultDoorSubGrid(OAK_DARK, BRONZE, IRON_DARK),
    [138, GRADE + 1, C + 1],
    occ,
    yShift,
    effectiveCtx,
  );
  attachKineticChild(
    h,
    'ward_resonator_ring',
    buildWardResonatorSubGrid(BRONZE, IRON_DARK, WARD_CORE),
    [MID - 5, GRADE + 16, MIDZ - 5],
    occ,
    yShift,
    effectiveCtx,
  );
  attachKineticChild(
    h,
    'mine_vent_gear',
    buildVentGearSubGrid(IRON_DARK, BRONZE),
    [B + 5, FLOOR2 + 18, MIDZ - 6],
    occ,
    yShift,
    effectiveCtx,
  );
  attachKineticChild(
    h,
    'copperanvil_guild_sign',
    buildGuildSignSubGrid(OAK_DARK, BRONZE, IRON_DARK),
    [PORCH_X0 - 13, GRADE + 31, PORCH_Z1],
    occ,
    yShift,
    effectiveCtx,
  );

  h.entryId = entryId;
  h.groundOffsetY = 0;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = resolvedInteriorMeta;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.facilities = facilities;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11, 8, 9.5], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [{ roomId: 'dwarven_council_and_ward_hall', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 4, hz: 2.6, floorY: 0, ceiling: 6.375 }],
      connectors: [],
      targets: [{ id: 'primary_focus', kind: 'room', at: [0, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'dwarven_council_and_ward_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'dwarven_council_and_ward_hall', floorId: 0, kind: 'hall', x: -1.8225, z: 0, hx: 2.1775, hz: 2.6, floorY: 0, ceiling: 6.375 },
        { roomId: 'dwarven_council_and_ward_hall_alcove', floorId: 0, floorY: 0, ceiling: 6.375, kind: 'alcove', x: 2.3025, z: 0, hx: 1.6975, hz: 2.6 },
      ],
      connectors: [{ id: 'door_alt_dwarven_council_and_ward_hall_alcove', kind: 'doorway', from: 'dwarven_council_and_ward_hall', to: 'dwarven_council_and_ward_hall_alcove', points: [[-0.516, 0, 0], [1.284, 0, 0]] }],
      targets: [
        { id: 'primary_focus', kind: 'room', at: [-1.8225, 0, 0] },
        { id: 'dwarven_council_and_ward_hall_alcove_target', kind: 'room', at: [2.3025, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'dwarven_council_and_ward_hall' }],
    },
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
