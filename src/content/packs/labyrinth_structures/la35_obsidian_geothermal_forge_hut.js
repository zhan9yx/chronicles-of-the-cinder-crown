/**
 * @file src/content/packs/labyrinth_structures/la35_obsidian_geothermal_forge_hut.js
 * Unified Single Gold Version (Batch L2-Arch #38) — Obsidian Geothermal Forge Hut:
 * `c1_lab_obsidian_geothermal_forge_hut` (黑曜裂谷地热铁砧前哨屋 / Obsidian Geothermal Forge Hut).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `tile`, `timber`, `hide`, `forged_metal`, `iron`, `brass`, `emissive_lamp`,
 *   `emissive_rune`).
 * - Preserves slope-ready `GRADE = 14` (`ORIGIN_Y = -0.875m`) grounded obsidian & basalt plinth,
 *   stepped basalt buttresses (`ArchitecturalRelief`), heavy forged-arch portal with volcanic ward
 *   runes, East hollow iron-banded obsidian chimney with spark-arrestor hood, rear bronze geothermal
 *   intake manifold & cooling condensate conduit, dry closed-shell basalt quenching trough
 *   (`fluidContainers` + `fluidSources`, ZERO baked static water), heavy anvil, ingot racks, exterior
 *   west blade cooling rack, and stepped basalt roof with cast-iron heat-exhaust clerestory monitor.
 * - 4 separable canonical-material kinetic child groups (`forge_blast_door`, `geothermal_bellows`,
 *   `thermal_pressure_valve`, `portal_forge_lantern`) registered via exact integer voxel offsets to
 *   `ctx.inspectGrid()`.
 * - Zero occluded glass (`0/18` panes, `+0.5` voxel-center offset inside cleared reveals), zero
 *   floating/dropped/shifted/declipped cloth (`9` brass-collared solid-pier forge banners, `0.00`
 *   pin gap, RGB `<= 0xf0`), reconciled 7-socket union (`la35 + p4s2`) with `AtomicSpec` part
 *   symmetry, `roomKit`, and frozen 10-field `frontageSpec` on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const id = 'c1_lab_obsidian_geothermal_forge_hut';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS); // -0.875m
const PLATE = 84; // 4.375m interior height

const A = 26;
const B = 166;
const C = 26;
const D = 142;
const MID = Math.floor((A + B) / 2); // 96
const MID_Z = Math.floor((C + D) / 2); // 84

const GRID_W = 192;
const GRID_H = 164;
const GRID_D = 168;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TILE = 'tile';
const MAT_TIMBER = 'timber';
const MAT_HIDE = 'hide';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const DOOR_NODE = 'forge_blast_door';
const BELLOWS_NODE = 'geothermal_bellows';
const VALVE_NODE = 'thermal_pressure_valve';
const LANTERN_NODE = 'portal_forge_lantern';

// Interior dry-carved quenching basalt trough (beside heavy anvil, ZERO static water voxels)
const QUENCH_X0 = MID + 14; // 110
const QUENCH_X1 = MID + 28; // 124
const QUENCH_Z0 = MID_Z + 14; // 98
const QUENCH_Z1 = MID_Z + 24; // 108

// Nominal occupied center for static exports: X = 14..180 (cx = 97.5), Z = 15..161 (cz = 88.5)
const NOMINAL_CX = 97.5;
const NOMINAL_CZ = 88.5;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toWorldX = (gx, cx = NOMINAL_CX) => r4((gx - cx) * VS);
const toWorldY = (gy) => r4((gy - GRADE) * VS);
const toWorldZ = (gz, cz = NOMINAL_CZ) => r4((gz - cz) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = r4((PLATE - GRADE) * VS); // 4.375m

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'obsidian_quench_trough',
    kind: 'forge_quenching_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 480,
    spillRimY: toWorldY(GRADE + 11),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'obsidian_quench_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toWorldX((QUENCH_X0 + QUENCH_X1 + 1) * 0.5),
          y: toWorldY(GRADE + 11),
          z: toWorldZ((QUENCH_Z0 + QUENCH_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.34,
      }),
      Object.freeze({
        id: 'obsidian_quench_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toWorldX(QUENCH_X1 - 2),
          y: toWorldY(GRADE + 14),
          z: toWorldZ(QUENCH_Z0 + 1),
        }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'obsidian_quench_trough_source',
    kind: 'spout_inlet',
    containerId: 'obsidian_quench_trough',
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: toWorldX(QUENCH_X1 - 2),
      y: toWorldY(GRADE + 14),
      z: toWorldZ(QUENCH_Z0 + 1),
    }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.14,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.4375,
  depthM: 9.1875,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'fortified_obsidian_arch_and_runic_forge_facade',
      planeCoordM: 4.5938,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.4375,
      flushFace: false,
      cornerType: 'stepped_basalt_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'geothermal_bronze_conduit_manifold_facade',
      planeCoordM: -4.5938,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.4375,
      flushFace: false,
      cornerType: 'stepped_basalt_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'weapon_cooling_rack_obsidian_facade',
      planeCoordM: -5.2188,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.1875,
      flushFace: false,
      cornerType: 'stepped_basalt_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'iron_banded_obsidian_chimney_facade',
      planeCoordM: 5.2188,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.1875,
      flushFace: false,
      cornerType: 'stepped_basalt_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_geothermal_forge_entry',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(38 * VS),
      localPos: Object.freeze([toWorldX(MID), 0, toWorldZ(D)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-5.2188, -4.5938]),
    Object.freeze([5.2188, -4.5938]),
    Object.freeze([5.2188, 4.5938]),
    Object.freeze([-5.2188, 4.5938]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'volcanic_obsidian_plinth' }),
    Object.freeze({ zone: 'main_wall', materialKey: MAT_ASHLAR, surfaceKit: 'faceted_obsidian_basalt_ashlar' }),
    Object.freeze({ zone: 'trim', materialKey: MAT_METAL, surfaceKit: 'riveted_cast_iron_bands' }),
    Object.freeze({ zone: 'conduit', materialKey: MAT_BRASS, surfaceKit: 'geothermal_bronze_manifold' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'stepped_basalt_terrace_roof' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_portal_lantern', kind: 'hanging_lantern', side: 'front', localPos: Object.freeze([toWorldX(MID), toWorldY(GRADE + 52), toWorldZ(D + 6)]) }),
    Object.freeze({ id: 'fix_pressure_valve', kind: 'thermal_valve', side: 'rear', localPos: Object.freeze([toWorldX(MID), toWorldY(GRADE + 19), toWorldZ(C - 11)]) }),
    Object.freeze({ id: 'fix_quench_trough', kind: 'fluid_container', side: 'interior', localPos: Object.freeze([toWorldX((QUENCH_X0 + QUENCH_X1 + 1) * 0.5), toWorldY(GRADE + 11), toWorldZ((QUENCH_Z0 + QUENCH_Z1 + 1) * 0.5)]) }),
    Object.freeze({ id: 'fix_forge_bellows', kind: 'forge_bellows', side: 'interior', localPos: Object.freeze([toWorldX(B - 12), toWorldY(GRADE + 8), toWorldZ(MID_Z - 19)]) }),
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

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  floors: Object.freeze([0]),
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: r4(28 * VS),
    height: r4(38 * VS),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 28,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    r4((B - A - 8) * VS),
    r4((D - C - 8) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'geothermal_forge_floor',
      name: '地热锻炉与重型铁砧主锻厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'obsidian_geothermal_smithy',
    }),
    Object.freeze({
      id: 'ingot_and_blade_storage_bay',
      name: '西侧矿锭货架与兵器检视区',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'forge_ingot_storage',
    }),
  ]),
  fluidContainers,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'obsidian_geothermal_forge_hut',
  name: '黑曜裂谷地热铁砧前哨屋',
  nameEn: 'Obsidian Geothermal Forge Hut',
  category: 'building',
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
    kind: 'forge_quenching_trough',
    dryCarvedCavity: true,
    floorY: r4(4 * VS),
    rimY: r4(11 * VS),
    widthMeters: r4((QUENCH_X1 - QUENCH_X0 - 2) * VS),
    depthMeters: r4((QUENCH_Z1 - QUENCH_Z0 - 2) * VS),
  }),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(MID - 14), 0, toWorldZ(D - 5)]),
    amplitude: 1.45,
    speed: 1.15,
  }),
  Object.freeze({
    id: BELLOWS_NODE,
    node: BELLOWS_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(B - 12), toWorldY(GRADE + 8), toWorldZ(MID_Z - 19)]),
    amplitude: 0.22,
    speed: 1.6,
  }),
  Object.freeze({
    id: VALVE_NODE,
    node: VALVE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(MID + 0.5), toWorldY(GRADE + 19), toWorldZ(C - 11)]),
    speed: 0.75,
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(MID + 0.5), toWorldY(GRADE + 52), toWorldZ(D + 6.5)]),
    amplitude: 0.16,
    speed: 1.45,
  }),
]);

// Reconciled 7-socket union (`la35` 2 sockets + `p4s2` 5 sockets) with strict AtomicSpec part symmetry
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_geothermal_forge_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D + 22) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D + 26) }) }),
  }),
  Object.freeze({
    id: 'sock_geothermal_forge_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID + 14), y: 0, z: toWorldZ(MID_Z + 4) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID + 22), y: toWorldY(GRADE + 14), z: toWorldZ(MID_Z - 4) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID + 10), y: 0, z: toWorldZ(MID_Z + 8) }) }),
  }),
  Object.freeze({
    id: 'sock_forge_door',
    part: DOOR_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D + 16) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D - 12) }) }),
  }),
  Object.freeze({
    id: 'sock_pressure_valve',
    part: VALVE_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(C - 20) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: toWorldY(GRADE + 19), z: toWorldZ(C - 12) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(C - 24) }) }),
  }),
  Object.freeze({
    id: 'sock_steel_anvil',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID + 12), y: 0, z: toWorldZ(MID_Z - 4) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID + 22), y: toWorldY(GRADE + 14), z: toWorldZ(MID_Z - 4) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID + 8), y: 0, z: toWorldZ(MID_Z + 2) }) }),
  }),
  Object.freeze({
    id: 'sock_quench_trough',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID + 8), y: 0, z: toWorldZ(MID_Z + 19) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID + 21), y: toWorldY(GRADE + 11), z: toWorldZ(MID_Z + 19) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID + 4), y: 0, z: toWorldZ(MID_Z + 24) }) }),
  }),
  Object.freeze({
    id: 'sock_portal_lantern',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: toWorldY(GRADE + 44), z: toWorldZ(D + 6) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D + 18) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'obsidian_geothermal_forge_station',
      kind: 'station',
      domain: 'geothermal_forge',
      socket: 'sock_geothermal_forge_station',
      at: Object.freeze([toWorldX(MID + 22), toWorldY(GRADE + 14), toWorldZ(MID_Z - 4)]),
    }),
    Object.freeze({
      id: 'port_forge_portal',
      kind: 'door',
      socket: 'sock_forge_door',
      node: DOOR_NODE,
      at: Object.freeze([toWorldX(MID), toWorldY(GRADE + 19), toWorldZ(D)]),
    }),
    Object.freeze({
      id: 'port_thermal_valve',
      kind: 'control',
      socket: 'sock_pressure_valve',
      node: VALVE_NODE,
      at: Object.freeze([toWorldX(MID + 0.5), toWorldY(GRADE + 19), toWorldZ(C - 11)]),
    }),
    Object.freeze({
      id: 'port_steel_anvil',
      kind: 'counter',
      socket: 'sock_steel_anvil',
      at: Object.freeze([toWorldX(MID + 22), toWorldY(GRADE + 14), toWorldZ(MID_Z - 4)]),
    }),
    Object.freeze({
      id: 'port_quench_trough',
      kind: 'water',
      socket: 'sock_quench_trough',
      at: Object.freeze([toWorldX((QUENCH_X0 + QUENCH_X1 + 1) * 0.5), toWorldY(GRADE + 11), toWorldZ((QUENCH_Z0 + QUENCH_Z1 + 1) * 0.5)]),
    }),
    Object.freeze({
      id: 'port_forge_beacon',
      kind: 'light',
      socket: 'sock_portal_lantern',
      at: Object.freeze([toWorldX(MID + 0.5), toWorldY(GRADE + 46), toWorldZ(D + 6.5)]),
    }),
  ]),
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

function makePalette() {
  const obsWallXY = orthoPaint('ashlar', 0x34323f, 'xy', { courseH: 6, blockW: 12, step: 2 });
  const obsWallZY = orthoPaint('ashlar', 0x34323f, 'zy', { courseH: 6, blockW: 12, step: 2 });
  const weatherObs = (fn) => (x, y, z) => {
    const col = fn(x, y, z);
    if (y <= GRADE + 14) {
      const t = Math.max(0, 1 - (y - GRADE) / 14);
      return shadeColorHex(col, 1 - 0.14 * t);
    }
    return col;
  };
  return {
    obsidianDarkXZ: orthoPaint('ashlar', 0x23212a, 'xz', { blockW: 10, blockD: 10, step: 2 }),
    obsidianDarkXY: orthoPaint('ashlar', 0x23212a, 'xy', { courseH: 6, blockW: 12, step: 2 }),
    obsidianDarkZY: orthoPaint('ashlar', 0x23212a, 'zy', { courseH: 6, blockW: 12, step: 2 }),
    obsidianDarkFlat: 0x23212a,
    obsidianWallXY: weatherObs(obsWallXY),
    obsidianWallZY: weatherObs(obsWallZY),
    basaltPlinthXZ: orthoPaint('ashlar', 0x46454e, 'xz', { blockW: 10, blockD: 10, step: 2 }),
    basaltPlinthXY: orthoPaint('ashlar', 0x46454e, 'xy', { courseH: 6, blockW: 12, step: 2 }),
    basaltPlinthZY: orthoPaint('ashlar', 0x46454e, 'zy', { courseH: 6, blockW: 12, step: 2 }),
    basaltPlinthFlat: 0x46454e,
    basaltTrimXY: orthoPaint('ashlar', 0x62606a, 'xy', { courseH: 6, blockW: 12, step: 2 }),
    basaltTrimZY: orthoPaint('ashlar', 0x62606a, 'zy', { courseH: 6, blockW: 12, step: 2 }),
    basaltTrimFlat: 0x62606a,
    basaltRoof: orthoPaint('tile', 0x3a3a44, 'xz', { courseH: 4, blockW: 8, step: 2 }),
    basaltRoofAlt: orthoPaint('tile', 0x2d2d36, 'xz', { courseH: 4, blockW: 8, step: 2 }),
    forgeFloor: orthoPaint('ashlar', 0x3c3a42, 'xz', { blockW: 8, blockD: 8, step: 2 }),
    darkWood: orthoPaint('timber', 0x4c3424, 'xy', { step: 2 }),
    darkWoodFlat: 0x4c3424,
    leatherHide: paint('plaster', 0x6c3e2a, { variance: 0.06 }),
    castIron: paint('metal', 0x2b2d34, { variance: 0.05 }),
    ironFlat: 0x2b2d34,
    steelBlade: paint('metal', 0x9ca4ae, { variance: 0.05 }),
    bronzePipe: paint('metal', 0xb47b3e, { variance: 0.06 }),
    brassBright: 0xc99242,
    moltenLamp: 0xffb852,
    wardRune: 0x54d8f0,
  };
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colorFn, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, colorFn, mat);
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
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
      clearRegion(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function placeForgeLantern(g, x, y, z, pal) {
  fillRegion(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, pal.castIron, MAT_IRON);
  fillRegion(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, pal.moltenLamp, MAT_LAMP);
  fillRegion(g, x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, pal.bronzePipe, MAT_BRASS);
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, pal) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  // Brackets strictly at y = rodY..rodY + 1 (never protruding below rodY into banner top!)
  wf(uCenter - halfW + 1, rodY, 0, uCenter - halfW + 1, rodY + 1, outD, pal.ironFlat, MAT_IRON);
  wf(uCenter + halfW - 1, rodY, 0, uCenter + halfW - 1, rodY + 1, outD, pal.ironFlat, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD, pal.ironFlat, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu, rodY, outD, cu, rodY + 1, outD, pal.brassBright, MAT_BRASS);
  }
}

// Heavy iron-grille glazed forge window with +0.5 center offset and glass cleanly in empty reveal air
function carveForgeWindow(g, face, plane, uCenter, wy, halfU, height, pal, glassSpecs, isFar) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const trimFn = side ? pal.basaltTrimZY : pal.basaltTrimXY;
  const darkFn = side ? pal.obsidianDarkZY : pal.obsidianDarkXY;

  // 1. Heavy basalt sill, corbels, iron jambs & bronze drip hood FIRST
  wf(uCenter - halfU - 3, wy - 2, -2, uCenter + halfU + 3, wy - 1, 3, trimFn, MAT_ASHLAR);
  wf(uCenter - halfU - 2, wy - 5, 0, uCenter - halfU, wy - 3, 2, darkFn, MAT_STONE);
  wf(uCenter + halfU, wy - 5, 0, uCenter + halfU + 2, wy - 3, 2, darkFn, MAT_STONE);
  wf(uCenter - halfU - 2, wy, 0, uCenter - halfU - 1, wy + height + 1, 2, pal.castIron, MAT_METAL);
  wf(uCenter + halfU + 1, wy, 0, uCenter + halfU + 2, wy + height + 1, 2, pal.castIron, MAT_METAL);
  wf(uCenter - halfU - 3, wy + height + 1, 0, uCenter + halfU + 3, wy + height + 3, 4, trimFn, MAT_ASHLAR);
  wf(uCenter - halfU - 4, wy + height + 4, 0, uCenter + halfU + 4, wy + height + 4, 5, pal.bronzePipe, MAT_BRASS);

  // 2. Carve unobstructed reveal cavity strictly AFTER outer frame (d = -6..+2)
  const p0 = side ? [plane + sign * -6, wy, uCenter - halfU] : [uCenter - halfU, wy, plane + sign * -6];
  const p1 = side ? [plane + sign * 2, wy + height, uCenter + halfU] : [uCenter + halfU, wy + height, plane + sign * 2];
  clearRegion(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);

  // 3. Exterior forged-iron cross-bars at d = 1 (strictly proud of glass at d = -2.5)
  if (!isFar) {
    wf(uCenter, wy, 1, uCenter, wy + height, 1, pal.castIron, MAT_METAL);
    wf(uCenter - halfU, wy + Math.floor(height * 0.5), 1, uCenter + halfU, wy + Math.floor(height * 0.5), 1, pal.castIron, MAT_METAL);
  }

  // 4. Translucent glass pane cleanly inside empty air reveal at d = -2.5 with +0.5 center offset
  const rotY = face === 'front' ? 0 : (face === 'rear' ? Math.PI : (face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
  glassSpecs.push({
    cellX: side ? plane + 0.5 + sign * -2.5 : uCenter + 0.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: side ? uCenter + 0.5 : plane + 0.5 + sign * -2.5,
    wCells: halfU * 2 - 1,
    hCells: height - 1,
    rot: [0, r4(rotY), 0],
    tint: 0xf0cfa0,
  });
}

// Separable canonical-material kinetic subgrids (zero matte_voxel!)
function buildBlastDoorSubGrid(pal) {
  const sg = new VoxelCraftGrid(3, 36, 14, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 2, 35, 13, pal.ironFlat, MAT_IRON);
  sg.box(0, 3, 2, 2, 32, 11, pal.basaltPlinthFlat, MAT_ASHLAR);
  sg.box(0, 8, 0, 2, 10, 13, pal.bronzePipe, MAT_BRASS);
  sg.box(0, 25, 0, 2, 27, 13, pal.bronzePipe, MAT_BRASS);
  sg.box(2, 16, 10, 2, 19, 12, pal.brassBright, MAT_BRASS);
  return sg;
}

function buildBellowsSubGrid(pal) {
  const sg = new VoxelCraftGrid(9, 10, 11, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 7, 1, 9, pal.darkWoodFlat, MAT_TIMBER);
  sg.box(1, 2, 1, 7, 7, 9, pal.leatherHide, MAT_HIDE);
  sg.box(1, 8, 1, 7, 9, 9, pal.darkWoodFlat, MAT_TIMBER);
  sg.box(3, 4, 9, 5, 6, 10, pal.bronzePipe, MAT_BRASS);
  sg.box(3, 8, 1, 5, 9, 3, pal.ironFlat, MAT_IRON);
  return sg;
}

function buildValveWheelSubGrid(pal) {
  const sg = new VoxelCraftGrid(11, 11, 3, { voxelSizeMeters: VS });
  sg.box(2, 0, 0, 8, 1, 2, pal.bronzePipe, MAT_BRASS);
  sg.box(2, 9, 0, 8, 10, 2, pal.bronzePipe, MAT_BRASS);
  sg.box(0, 2, 0, 1, 8, 2, pal.bronzePipe, MAT_BRASS);
  sg.box(9, 2, 0, 10, 8, 2, pal.bronzePipe, MAT_BRASS);
  sg.box(5, 1, 0, 5, 9, 2, pal.ironFlat, MAT_IRON);
  sg.box(1, 5, 0, 9, 5, 2, pal.ironFlat, MAT_IRON);
  return sg;
}

function buildPortalLanternSubGrid(pal) {
  const sg = new VoxelCraftGrid(7, 11, 7, { voxelSizeMeters: VS });
  sg.box(3, 8, 3, 3, 10, 3, pal.ironFlat, MAT_IRON);
  sg.box(1, 6, 1, 5, 7, 5, pal.ironFlat, MAT_IRON);
  sg.box(2, 2, 2, 4, 5, 4, pal.moltenLamp, MAT_LAMP);
  sg.box(1, 1, 1, 5, 1, 5, pal.bronzePipe, MAT_BRASS);
  sg.box(3, 0, 3, 3, 0, 3, pal.ironFlat, MAT_IRON);
  return sg;
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const strideY = g.dimX * g.dimZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const zOff = yOff + z * g.dimX;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[zOff + x] !== 0) {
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

function attachKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS;
  const shiftY = (oy + subOcc.minY - occ.minY) * VS + ORIGIN_Y;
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
      buf.bounds.min.x = r4(buf.bounds.min.x + shiftX);
      buf.bounds.min.y = r4(buf.bounds.min.y + shiftY);
      buf.bounds.min.z = r4(buf.bounds.min.z + shiftZ);
      buf.bounds.max.x = r4(buf.bounds.max.x + shiftX);
      buf.bounds.max.y = r4(buf.bounds.max.y + shiftY);
      buf.bounds.max.z = r4(buf.bounds.max.z + shiftZ);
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

function buildObsidianGeothermalForgeHut(g, pal, glassSpecs, clothSpecs, isFar) {
  const wallT = 5;

  // 1. GROUNDED OBSIDIAN & BASALT FOUNDATION PLATFORM & STEPS (gy = 0 .. GRADE - 1)
  fillRegion(g, A - 10, 0, C - 10, B + 10, 5, D + 10, pal.obsidianDarkXZ, MAT_STONE);
  fillRegion(g, A - 6, 6, C - 6, B + 6, GRADE - 2, D + 6, pal.basaltPlinthXZ, MAT_STONE);
  fillRegion(g, A - 7, GRADE - 1, C - 7, B + 7, GRADE - 1, D + 7, pal.basaltTrimFlat, MAT_ASHLAR);
  fillRegion(g, A, GRADE - 1, C, B, GRADE - 1, D, pal.forgeFloor, MAT_STONE);

  // Broad front basalt forge steps down to gy = 0
  fillRegion(g, MID - 24, 0, D + 7, MID + 24, 9, D + 13, pal.basaltPlinthXZ, MAT_STONE);
  fillRegion(g, MID - 26, 0, D + 14, MID + 26, 5, D + 19, pal.obsidianDarkXZ, MAT_STONE);
  fillRegion(g, MID - 28, 0, D + 7, MID - 24, GRADE + 5, D + 19, pal.basaltTrimZY, MAT_ASHLAR);
  fillRegion(g, MID + 24, 0, D + 7, MID + 28, GRADE + 5, D + 19, pal.basaltTrimZY, MAT_ASHLAR);
  fillRegion(g, MID - 28, GRADE + 6, D + 14, MID - 24, GRADE + 7, D + 18, pal.bronzePipe, MAT_BRASS);
  fillRegion(g, MID + 24, GRADE + 6, D + 14, MID + 28, GRADE + 7, D + 18, pal.bronzePipe, MAT_BRASS);

  // 2. FACETED OBSIDIAN & BASALT FORGE WALLS + RIVETED IRON COMPRESSION STRAPS
  fillRegion(g, A, GRADE, D - wallT + 1, B, PLATE, D, pal.obsidianWallXY, MAT_ASHLAR);
  fillRegion(g, A, GRADE, C, B, PLATE, C + wallT - 1, pal.obsidianWallXY, MAT_ASHLAR);
  fillRegion(g, A, GRADE, C, A + wallT - 1, PLATE, D, pal.obsidianWallZY, MAT_ASHLAR);
  fillRegion(g, B - wallT + 1, GRADE, C, B, PLATE, D, pal.obsidianWallZY, MAT_ASHLAR);

  for (const by of [GRADE + 16, GRADE + 42, PLATE - 5]) {
    const col = by === PLATE - 5 ? pal.bronzePipe : pal.castIron;
    const mat = by === PLATE - 5 ? MAT_BRASS : MAT_METAL;
    fillRegion(g, A - 2, by, D, B + 2, by + 2, D + 2, col, mat);
    fillRegion(g, A - 2, by, C - 2, B + 2, by + 2, C, col, mat);
    fillRegion(g, A - 2, by, C - 2, A, by + 2, D + 2, col, mat);
    fillRegion(g, B, by, C - 2, B + 2, by + 2, D + 2, col, mat);
  }

  // 3. ARCHITECTURAL RELIEF: STEPPED BASALT BUTTRESSES, FORGE ARCH & CHIMNEY
  const frontStamp = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  for (const fx of [A, A + 35, B - 35, B]) {
    steppedPier(frontStamp, { center: fx, base: 0, spring: PLATE - 2, half: 3, stone: pal.basaltTrimXY, trim: pal.obsidianDarkFlat });
  }
  for (const rx of [A, A + 35, MID, B - 35, B]) {
    steppedPier(rearStamp, { center: rx, base: 0, spring: PLATE - 2, half: 3, stone: pal.basaltTrimXY, trim: pal.obsidianDarkFlat });
  }
  for (const lz of [C, C + 30, MID_Z, D - 30, D]) {
    steppedPier(leftStamp, { center: lz, base: 0, spring: PLATE - 2, half: 3, stone: pal.basaltTrimZY, trim: pal.obsidianDarkFlat });
  }
  for (const rz of [C, C + 28, D - 28, D]) {
    steppedPier(rightStamp, { center: rz, base: 0, spring: PLATE - 2, half: 3, stone: pal.basaltTrimZY, trim: pal.obsidianDarkFlat });
  }

  // Volcanic heat-insulation ward runes inlaid into flanking front piers (`MAT_RUNE`)
  fillRegion(g, A + 34, GRADE + 20, D + 3, A + 36, GRADE + 23, D + 4, pal.wardRune, MAT_RUNE);
  fillRegion(g, B - 36, GRADE + 20, D + 3, B - 34, GRADE + 23, D + 4, pal.wardRune, MAT_RUNE);

  // Front Heavy Forged-Arch Entrance (clear passage MID - 14 .. MID + 14) + Lantern cantilever arm
  clearRegion(g, MID - 14, GRADE, D - 7, MID + 14, GRADE + 38, D + 7);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 14,
    thickness: 5,
    depth: 5,
    stone: pal.basaltTrimXY,
    joint: pal.basaltPlinthFlat,
    key: pal.brassBright,
  });
  // Static iron cantilever bracket arm for kinetic `portal_forge_lantern` at y = GRADE + 52
  fillRegion(g, MID - 1, GRADE + 52, D, MID + 1, GRADE + 54, D + 8, pal.castIron, MAT_IRON);

  // East-Wall Geothermal Obsidian Forge Hearth & HOLLOW IRON-BANDED CHIMNEY
  const chZ0 = MID_Z - 11;
  const chZ1 = MID_Z + 11;
  fillRegion(g, B - 10, 0, chZ0 - 1, B + 14, GRADE + 10, chZ1 + 1, pal.obsidianDarkXZ, MAT_STONE);
  fillRegion(g, B - 10, GRADE + 11, chZ0, B + 12, GRADE + 30, chZ1, pal.basaltPlinthZY, MAT_ASHLAR);
  fillRegion(g, B - 2, GRADE + 31, chZ0 + 2, B + 11, PLATE + 12, chZ1 - 2, pal.obsidianWallZY, MAT_ASHLAR);
  fillRegion(g, B, PLATE + 13, chZ0 + 4, B + 10, PLATE + 70, chZ1 - 4, pal.obsidianWallZY, MAT_ASHLAR);
  for (const hy of [GRADE + 32, PLATE + 14, PLATE + 34, PLATE + 54, PLATE + 68]) {
    fillRegion(g, B - 1, hy, chZ0 + 3, B + 11, hy + 2, chZ1 - 3, pal.castIron, MAT_IRON);
  }
  clearRegion(g, B - 11, GRADE + 11, MID_Z - 6, B + 5, GRADE + 25, MID_Z + 6);
  clearRegion(g, B + 2, GRADE + 25, MID_Z - 3, B + 7, PLATE + 72, MID_Z + 3);
  for (const [hx, hz] of [[B + 1, MID_Z - 4], [B + 8, MID_Z - 4], [B + 1, MID_Z + 4], [B + 8, MID_Z + 4]]) {
    fillRegion(g, hx, PLATE + 71, hz, hx, PLATE + 76, hz, pal.castIron, MAT_IRON);
  }
  fillRegion(g, B, PLATE + 77, MID_Z - 5, B + 9, PLATE + 78, MID_Z + 5, pal.castIron, MAT_IRON);

  // Exterior Rear Geothermal Bronze Conduit Pipes & Vertical Intake Riser (kinetic valve mounts on front of riser!)
  for (const px of [A + 20, MID, B - 20]) {
    fillRegion(g, px - 2, 0, C - 10, px + 2, GRADE + 12, C - 4, pal.basaltPlinthXY, MAT_STONE);
  }
  fillRegion(g, A + 18, GRADE + 10, C - 9, B - 18, GRADE + 14, C - 5, pal.bronzePipe, MAT_BRASS);
  fillRegion(g, MID - 3, 0, C - 10, MID + 3, GRADE + 22, C - 4, pal.bronzePipe, MAT_BRASS);

  // 4. HEAVY IRON-GRILLE THROUGH-WALL GLAZED WINDOWS (18 REAL glassPanes, 0 occluded!)
  const winY = GRADE + 24;
  for (const wx of [A + 18, B - 18]) {
    carveForgeWindow(g, 'front', D, wx, GRADE + 18, 7, 18, pal, glassSpecs, isFar);
    carveForgeWindow(g, 'front', D, wx, PLATE - 24, 7, 13, pal, glassSpecs, isFar);
  }
  for (const wx of [A + 18, A + 53, B - 53, B - 18]) {
    carveForgeWindow(g, 'rear', C, wx, winY, 7, 22, pal, glassSpecs, isFar);
  }
  for (const wz of [C + 15, C + 45, D - 45, D - 15]) {
    carveForgeWindow(g, 'left', A, wz, winY, 7, 22, pal, glassSpecs, isFar);
  }
  for (const wz of [C + 14, D - 14]) {
    carveForgeWindow(g, 'right', B, wz, GRADE + 18, 7, 18, pal, glassSpecs, isFar);
    carveForgeWindow(g, 'right', B, wz, PLATE - 24, 7, 13, pal, glassSpecs, isFar);
  }

  // 5. INTERIOR HEAVY ANVIL, DRY QUENCHING TROUGH + CONDENSATE SPOUT, INGOT RACKS & COOLING RACK
  fillRegion(g, QUENCH_X0, GRADE, QUENCH_Z0, QUENCH_X1, GRADE + 11, QUENCH_Z1, pal.basaltPlinthXZ, MAT_STONE);
  clearRegion(g, QUENCH_X0 + 2, GRADE + 4, QUENCH_Z0 + 2, QUENCH_X1 - 2, GRADE + 12, QUENCH_Z1 - 2);
  fillRegion(g, QUENCH_X0, GRADE + 11, QUENCH_Z0, QUENCH_X1, GRADE + 11, QUENCH_Z0 + 1, pal.basaltTrimFlat, MAT_ASHLAR);
  fillRegion(g, QUENCH_X0, GRADE + 11, QUENCH_Z1 - 1, QUENCH_X1, GRADE + 11, QUENCH_Z1, pal.basaltTrimFlat, MAT_ASHLAR);
  // Bronze condensate cooling spout above trough rim
  fillRegion(g, QUENCH_X1 - 3, GRADE, QUENCH_Z0 - 2, QUENCH_X1 - 1, GRADE + 15, QUENCH_Z0, pal.castIron, MAT_IRON);
  fillRegion(g, QUENCH_X1 - 3, GRADE + 14, QUENCH_Z0 - 1, QUENCH_X1 - 1, GRADE + 15, QUENCH_Z0 + 2, pal.bronzePipe, MAT_BRASS);

  if (!isFar) {
    const ax = MID + 22;
    const az = MID_Z - 4;
    fillRegion(g, ax - 5, GRADE, az - 4, ax + 5, GRADE + 8, az + 4, pal.basaltPlinthXZ, MAT_STONE);
    fillRegion(g, ax - 4, GRADE + 9, az - 3, ax + 4, GRADE + 11, az + 3, pal.castIron, MAT_IRON);
    fillRegion(g, ax - 7, GRADE + 12, az - 3, ax + 7, GRADE + 15, az + 3, pal.castIron, MAT_METAL);
    fillRegion(g, ax - 10, GRADE + 13, az - 1, ax - 8, GRADE + 15, az + 1, pal.castIron, MAT_METAL);

    // Static basalt bellows trestle (separable kinetic `geothermal_bellows` sits atop!)
    fillRegion(g, B - 16, GRADE, MID_Z - 24, B - 8, GRADE + 3, MID_Z - 14, pal.obsidianDarkXZ, MAT_STONE);

    // Interior West Ingot & Tool Storage Shelves (inset >= 8 vox from west wall so zero window occlusion!)
    fillRegion(g, A + 10, GRADE, C + 14, A + 20, GRADE + 28, D - 18, pal.darkWood, MAT_TIMBER);
    for (const sy of [GRADE + 8, GRADE + 17, GRADE + 26]) {
      fillRegion(g, A + 11, sy, C + 16, A + 19, sy + 3, C + 34, pal.bronzePipe, MAT_BRASS);
      fillRegion(g, A + 11, sy, D - 36, A + 19, sy + 3, D - 20, pal.castIron, MAT_METAL);
    }

    // Exterior West Weapon Cooling Rack on grounded basalt plinth
    fillRegion(g, A - 12, 0, MID_Z - 18, A - 4, GRADE + 4, MID_Z + 18, pal.basaltPlinthXZ, MAT_STONE);
    fillRegion(g, A - 9, GRADE + 5, MID_Z - 14, A - 7, GRADE + 24, MID_Z - 12, pal.castIron, MAT_IRON);
    fillRegion(g, A - 9, GRADE + 5, MID_Z + 12, A - 7, GRADE + 24, MID_Z + 14, pal.castIron, MAT_IRON);
    fillRegion(g, A - 9, GRADE + 14, MID_Z - 13, A - 7, GRADE + 15, MID_Z + 13, pal.castIron, MAT_IRON);
    fillRegion(g, A - 9, GRADE + 22, MID_Z - 13, A - 7, GRADE + 23, MID_Z + 13, pal.castIron, MAT_IRON);
    for (let bz = MID_Z - 8; bz <= MID_Z + 8; bz += 8) {
      fillRegion(g, A - 8, GRADE + 8, bz, A - 8, GRADE + 26, bz + 1, pal.steelBlade, MAT_METAL);
    }
  }

  // 6. STEPPED BASALT SLOPED GABLE ROOF & CAST-IRON HEAT-EXHAUST MONITOR
  const overX = 8;
  const overZ = 8;
  const roofRise = 36;
  function roofY(z) {
    const dist = Math.abs(z - MID_Z);
    const halfSpan = (D - C) * 0.5 + overZ;
    const t = Math.max(0, 1 - dist / halfSpan);
    const stepped = Math.floor(t * 9) / 9;
    return PLATE + 2 + Math.round(roofRise * stepped);
  }

  for (let z = C - overZ; z <= D + overZ; z += 1) {
    const h = roofY(z);
    const low = Math.min(h - 2, roofY(z - 1), roofY(z + 1));
    const isEave = z === C - overZ || z === D + overZ;
    const roofFn = Math.floor(h / 4) % 2 === 0 ? pal.basaltRoof : pal.basaltRoofAlt;
    for (let x = A - overX; x <= B + overX; x += 1) {
      const isRib = (x - A) % 24 === 0 || x === A - overX || x === B + overX;
      for (let y = low; y <= h; y += 1) {
        if (isRib) g.set(x, y, z, pal.castIron(x, y, z), MAT_METAL);
        else if (isEave) g.set(x, y, z, pal.basaltTrimFlat, MAT_ASHLAR);
        else g.set(x, y, z, roofFn(x, y, z), MAT_TILE);
      }
    }
  }

  for (let z = C; z <= D; z += 1) {
    const h = roofY(z) - 1;
    fillRegion(g, A, PLATE + 1, z, A + wallT - 1, h, z, pal.obsidianWallZY, MAT_ASHLAR);
    fillRegion(g, B - wallT + 1, PLATE + 1, z, B, h, z, pal.obsidianWallZY, MAT_ASHLAR);
  }

  // Raised Cast-Iron Geothermal Exhaust Monitor & Clerestory (+2 glassPanes -> 18 total)
  const monX0 = MID - 22;
  const monX1 = MID + 16;
  const monZ0 = MID_Z - 12;
  const monZ1 = MID_Z + 12;
  const monY0 = PLATE + 30;
  const monY1 = PLATE + 44;
  fillRegion(g, monX0, monY0, monZ0, monX1, monY1, monZ1, pal.basaltTrimXY, MAT_ASHLAR);
  // Clear full monitor cavity strictly AFTER walls and roof slopes
  clearRegion(g, monX0 + 4, monY0 + 2, monZ0 - 2, monX1 - 4, monY1 - 3, monZ1 + 2);
  fillRegion(g, monX0 - 2, monY1 + 1, monZ0 - 2, monX1 + 2, monY1 + 3, monZ1 + 2, pal.castIron, MAT_IRON);
  for (const ex of [MID - 12, MID + 6]) {
    fillRegion(g, ex - 3, monY1 + 4, MID_Z - 3, ex + 3, monY1 + 12, MID_Z + 3, pal.castIron, MAT_IRON);
    clearRegion(g, ex - 1, monY1 + 4, MID_Z - 1, ex + 1, monY1 + 13, MID_Z + 1);
  }

  glassSpecs.push(
    { cellX: (monX0 + monX1) * 0.5 + 0.5, cellY: monY0 + 7.5, cellZ: monZ1 - 1.5, wCells: 28, hCells: 9, rot: [0, 0, 0], tint: 0xf0cfa0 },
    { cellX: (monX0 + monX1) * 0.5 + 0.5, cellY: monY0 + 7.5, cellZ: monZ0 + 2.5, wCells: 28, hCells: 9, rot: [0, r4(Math.PI), 0], tint: 0xf0cfa0 }
  );

  // Molten-Gold Forge Lanterns (placed cleanly below banner zones!)
  placeForgeLantern(g, MID - 20, GRADE + 28, D + 4, pal);
  placeForgeLantern(g, MID + 20, GRADE + 28, D + 4, pal);
  placeForgeLantern(g, A + 35, GRADE + 18, D + 5, pal);
  placeForgeLantern(g, B - 35, GRADE + 18, D + 5, pal);
  placeForgeLantern(g, A - 5, GRADE + 32, MID_Z, pal);
  placeForgeLantern(g, MID + 10, GRADE + 36, MID_Z - 16, pal);

  // 7. 9 SOLID-PIER FIRE-RESISTANT FORGE BANNERS (0.00 pin gap, 0 dropped/shifted/declipped, RGB <= 0xf0)
  // Mounted strictly inside flat shaft zones below window drip hoods & pier caps (rodY = 62, h = 1.125m = 18 vox -> y = 44..62!)
  const banW = 0.375; // 6 vox (strictly <= 7-vox pier width)
  const banH = 1.125; // 18 vox (y = 44..62, cleanly above lanterns at y <= 36 & below hoods at y >= 64)
  const banHalfVox = (banH * 0.5) / VS; // 9 vox
  const rodY = 62;
  // Front piers (A + 35 = 61, B - 35 = 131; pier outer face at D + 4.0, crossbar at d = 4 -> D + 4.72)
  for (const [bx, tint, phase] of [[A + 35, 0x6e2e24, 0.1], [B - 35, 0x6e2e24, 0.9]]) {
    addBannerMount(g, 'front', D, bx, rodY, 3, 4, pal);
    clothSpecs.push({ gx: bx + 0.5, gy: rodY - banHalfVox, gz: D + 4.72, rot: [0, 0, 0], size: [banW, banH], tint, phase });
  }
  // Rear piers (A + 35, MID, B - 35; pier outer face at C - 3.0, crossbar at d = 4 -> C - 3.72)
  for (const [bx, tint, phase] of [[A + 35, 0x5c3828, 0.3], [MID, 0xb47b3e, 0.7], [B - 35, 0x5c3828, 1.2]]) {
    addBannerMount(g, 'rear', C, bx, rodY, 3, 4, pal);
    clothSpecs.push({ gx: bx + 0.5, gy: rodY - banHalfVox, gz: C - 3.72, rot: [0, Math.PI, 0], size: [banW, banH], tint, phase });
  }
  // Left piers (C + 30, D - 30; pier outer face at A - 3.0, crossbar at d = 4 -> A - 3.72)
  for (const [bz, tint, phase] of [[C + 30, 0x5c3828, 0.4], [D - 30, 0x6e2e24, 2.0]]) {
    addBannerMount(g, 'left', A, bz, rodY, 3, 4, pal);
    clothSpecs.push({ gx: A - 3.72, gy: rodY - banHalfVox, gz: bz + 0.5, rot: [0, -Math.PI * 0.5, 0], size: [banW, banH], tint, phase });
  }
  // Right piers flanking obsidian chimney (C + 28, D - 28; pier outer face at B + 4.0, crossbar at d = 4 -> B + 4.72)
  for (const [bz, tint, phase] of [[C + 28, 0x6e2e24, 0.6], [D - 28, 0xb47b3e, 1.5]]) {
    addBannerMount(g, 'right', B, bz, rodY, 3, 4, pal);
    clothSpecs.push({ gx: B + 4.72, gy: rodY - banHalfVox, gz: bz + 0.5, rot: [0, Math.PI * 0.5, 0], size: [banW, banH], tint, phase });
  }

  // Re-assert clear main forge entrance & chimney flue
  fillRegion(g, MID - 14, 0, D - 5, MID + 14, GRADE - 1, D + 12, pal.forgeFloor, MAT_STONE);
  clearRegion(g, MID - 14, GRADE, D - 7, MID + 14, GRADE + 38, D + 14);
  clearRegion(g, B + 2, GRADE + 25, MID_Z - 3, B + 7, PLATE + 72, MID_Z + 3);
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveId = typeof idArg === 'string' && idArg.trim() ? idArg : entryId;
  const effectiveCtx = typeof idArg === 'object' && idArg !== null ? idArg : (ctx || {});
  const lod = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? 0;
  const isFar = lod >= 1;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  buildObsidianGeothermalForgeHut(g, pal, glassSpecs, clothSpecs, isFar);

  const occ = measureOccupied(g);
  const mapper = {
    toX: (gx) => r4((gx - occ.cx) * VS),
    toY: (gy) => r4((gy - GRADE) * VS),
    toZ: (gz) => r4((gz - occ.cz) * VS),
    sizeW: (occ.maxX - occ.minX + 1) * VS,
    sizeD: (occ.maxZ - occ.minZ + 1) * VS,
  };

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

  const facilities = Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'obsidian_geothermal_forge_hearth',
        kind: 'geothermal_forge_hearth',
        position: Object.freeze([mapper.toX(B - 4), mapper.toY(GRADE + 16), mapper.toZ(MID_Z)]),
        flueTop: Object.freeze([mapper.toX(B + 4), mapper.toY(PLATE + 71), mapper.toZ(MID_Z)]),
        emptyFirebox: true,
        openFlue: true,
      }),
    ]),
  });

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(gs.cellX), mapper.toY(gs.cellY), mapper.toZ(gs.cellZ)]),
        rotation: Object.freeze([...gs.rot]),
        size: Object.freeze([r4(gs.wCells * VS), r4(gs.hCells * VS)]),
        tint: gs.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        rotation: Object.freeze(cp.rot.map((v) => r4(v))),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.1,
        phase: cp.phase,
      })
    )
  );

  const shellSpec = Object.freeze({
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
      width: r4(28 * VS),
      height: r4(38 * VS),
    }),
  });

  const fullInteriorMeta = Object.freeze({ ...interiorMeta, shellSpec });

  effectiveCtx.inspectGrid?.(g, 'root');
  const handle = finish(effectiveId, g, { ...effectiveCtx, lodLevel: lod, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: fullInteriorMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    facilities,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
  });

  // Single foundation Y-offset shift (never double-shift aliased handle.bounds === handle.object3D.bounds)
  const shiftY = GRADE * VS;
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const buf = handle.object3D.buffers[i];
    const pos = buf.positions;
    for (let k = 1; k < pos.length; k += 3) {
      pos[k] -= shiftY;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: { x: buf.bounds.min.x, y: r4(buf.bounds.min.y - shiftY), z: buf.bounds.min.z },
        max: { x: buf.bounds.max.x, y: r4(buf.bounds.max.y - shiftY), z: buf.bounds.max.z },
      };
    }
  }
  const shiftedBounds = {
    min: { x: handle.bounds.min.x, y: r4(handle.bounds.min.y - shiftY), z: handle.bounds.min.z },
    max: { x: handle.bounds.max.x, y: r4(handle.bounds.max.y - shiftY), z: handle.bounds.max.z },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;
  handle.groundOffsetY = 0;

  // Attach 4 separable canonical-material kinetic child groups with exact integer voxel offsets
  const kinCtx = { ...effectiveCtx, lodLevel: lod };
  attachKineticChild(handle, DOOR_NODE, buildBlastDoorSubGrid(pal), kineticParts[0].pivot, [MID - 14, GRADE, D - 18], occ, kinCtx);
  attachKineticChild(handle, BELLOWS_NODE, buildBellowsSubGrid(pal), kineticParts[1].pivot, [B - 16, GRADE + 4, MID_Z - 24], occ, kinCtx);
  attachKineticChild(handle, VALVE_NODE, buildValveWheelSubGrid(pal), kineticParts[2].pivot, [MID - 5, GRADE + 14, C - 12], occ, kinCtx);
  attachKineticChild(handle, LANTERN_NODE, buildPortalLanternSubGrid(pal), kineticParts[3].pivot, [MID - 3, GRADE + 42, D + 3], occ, kinCtx);

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = fullInteriorMeta;
  handle.facilities = facilities;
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

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.4375,10.1875,9.1875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"geothermal_forge_floor","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":2.8,"floorY":0,"ceiling":4.375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"geothermal_forge_floor"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"geothermal_forge_floor","floorId":0,"kind":"hall","x":-1.6465,"z":0,"hx":1.9535,"hz":2.8,"floorY":0,"ceiling":4.375},{"roomId":"geothermal_forge_floor_alcove","floorId":0,"floorY":0,"ceiling":4.375,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":2.8}],"connectors":[{"id":"door_alt_geothermal_forge_floor_alcove","kind":"doorway","from":"geothermal_forge_floor","to":"geothermal_forge_floor_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6465,0,0]},{"id":"geothermal_forge_floor_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"geothermal_forge_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
