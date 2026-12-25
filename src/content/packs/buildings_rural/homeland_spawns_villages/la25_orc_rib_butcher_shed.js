/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_orc_rib_butcher_shed.js
 * Unified Single Gold Version (Batch L2-Arch #47) - Orcish Frontier Bone-Frame Butcher Shed:
 * `c6_homeland_orc_rib_butcher_shed` (骨架肉铺棚 / Bone-Frame Frontier Butcher Shed).
 *
 * Architectural Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29), zero undeclared keys, zero `three` imports, zero static water.
 * - Slope-ready rough volcanic basalt plinth (`GRADE = 14`, `minY = -0.875m`, `groundOffsetY = 0`)
 *   with orthogonal face-tangent masonry, stepped piers, monumental 6-connected bleached beast-rib
 *   external arch frames, layered stitched rawhide pitched roof, and crossed horn gable finials.
 * - Open front butcher sales porch (`clearWidth = 2.0m`, `clearHeight = 2.5m`) with overhead iron
 *   meat-hook rail, banded oak chopping blocks, iron cleaver, tribal brazier, bone-totem ward rune,
 *   and dry closed-shell carved basalt meat-washing trough + oak water keg (`fluidContainers[]` +
 *   `fluidSources[]`, strictly watertight cavity, ZERO baked water voxels).
 * - Walkable rear salt-curing storeroom with brine barrels and hollow smokehouse hearth + continuous
 *   open chimney flue (zero static smoke/fire voxels in flue).
 * - 16 recessed iron-mullion windows (`0` occluded glass, `+0.5` offset on all 4 faces), 4 separable
 *   canonical-material kinetic subgrids (`hanging_smoked_haunch_left`, `forged_butcher_lantern`,
 *   `butcher_door_leaf`, `bone_totem_sign`), 8 zero-defect cloth parts (`0.00` pin gap, `0/0/0`
 *   sanitizer, RGB <= `0xf0`), reconciled 9-socket union (`storageProfile.slots === 12`), and frozen
 *   10-field `frontageSpec` on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c6_homeland_orc_rib_butcher_shed';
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

const GRADE = 14; // 0.875m solid rough-basalt foundation skirt -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);
const PLATE = 82; // Clear interior 14..80 (4.125m)
const RIDGE_RISE = 38; // Roof peak y = 120

// Dry closed-shell carved basalt meat-washing trough on front-right sales apron (ZERO static water)
const TROUGH_X0 = B - 32; // 148
const TROUGH_X1 = B - 8;  // 172
const TROUGH_Z0 = D_WALL + 5;  // 133
const TROUGH_Z1 = D_WALL + 20; // 148
const TROUGH_FLOOR_Y = GRADE + 3; // 17
const TROUGH_RIM_Y = GRADE + 12;  // 26

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_HIDE = 'hide';
const MAT_SILK = 'silk';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const HAUNCH_NODE = 'hanging_smoked_haunch_left';
const LANTERN_NODE = 'forged_butcher_lantern';
const DOOR_NODE = 'butcher_door_leaf';
const SIGN_NODE = 'bone_totem_sign';

// Nominal occupied bounds: x = 16..193 (cx = 105.0), z = 18..159 (cz = 89.0)
const NOM_CX = 105.0;
const NOM_CZ = 89.0;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const staticX = (gx) => r4((gx - NOM_CX) * VS);
const staticY = (gy) => r4((gy - GRADE) * VS);
const staticZ = (gz) => r4((gz - NOM_CZ) * VS);

const CLEAR_H_M = r4((PLATE - GRADE - 2) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

// Pure-data dry closed-shell carved basalt meat-washing trough (ZERO static water voxels)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'butcher_rinse_trough',
    kind: 'basalt_rinse_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 780,
    spillRimY: staticY(TROUGH_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'butcher_rinse_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: staticX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
          y: staticY(TROUGH_RIM_Y),
          z: staticZ((TROUGH_Z0 + TROUGH_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.4,
      }),
      Object.freeze({
        id: 'butcher_rinse_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: staticX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
          y: staticY(TROUGH_RIM_Y + 4),
          z: staticZ(TROUGH_Z0 + 2),
        }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'butcher_rinse_trough_source',
    kind: 'spout_inlet',
    containerId: 'butcher_rinse_trough',
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: staticX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
      y: staticY(TROUGH_RIM_Y + 4),
      z: staticZ(TROUGH_Z0 + 2),
    }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.14,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.125,
  depthM: 8.875,
  storeyHeightsM: Object.freeze([CLEAR_H_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.6875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'orc_rib_butcher_sales_porch_facade',
      planeCoordM: 4.4375,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.125,
      flushFace: false,
      cornerType: 'basalt_plinth_and_rib_arch',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'smokehouse_curing_yard_facade',
      planeCoordM: -4.4375,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.125,
      flushFace: false,
      cornerType: 'stepped_basalt_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_salt_curing_barrel_pad_facade',
      planeCoordM: -5.5625,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.875,
      flushFace: false,
      cornerType: 'stepped_basalt_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_smokehouse_kiln_chimney_facade',
      planeCoordM: 5.5625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.875,
      flushFace: false,
      cornerType: 'basalt_kiln_chimney',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r4(32 * VS),
      clearHeightM: r4(40 * VS),
      localPos: Object.freeze([staticX(MID), 0, staticZ(D_WALL)]),
    }),
    Object.freeze({
      socketId: 'sock_butcher_door',
      kind: 'rear_service_door',
      side: 'rear',
      clearWidthM: r4(22 * VS),
      clearHeightM: r4(36 * VS),
      localPos: Object.freeze([staticX(MID), 0, staticZ(C)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-5.5625, -4.4375]),
    Object.freeze([5.5625, -4.4375]),
    Object.freeze([5.5625, 4.4375]),
    Object.freeze([-5.5625, 4.4375]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'volcanic_basalt_plinth' }),
    Object.freeze({ zone: 'dado', materialKey: MAT_ASHLAR, surfaceKit: 'rough_orc_ashlar_dado' }),
    Object.freeze({ zone: 'upper_wall', materialKey: MAT_TIMBER, surfaceKit: 'smoked_oak_planking' }),
    Object.freeze({ zone: 'rib_truss', materialKey: MAT_ASHLAR, surfaceKit: 'bleached_beast_bone_arch' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_HIDE, surfaceKit: 'stitched_rawhide_canopy' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_smoked_haunch', kind: 'hanging_prop', side: 'front', localPos: Object.freeze([staticX(A + 26), staticY(PLATE - 14), staticZ(D_WALL + 19)]) }),
    Object.freeze({ id: 'fix_butcher_lantern', kind: 'hanging_lantern', side: 'front', localPos: Object.freeze([staticX(B - 26), staticY(PLATE - 14), staticZ(D_WALL + 19)]) }),
    Object.freeze({ id: 'fix_bone_totem_sign', kind: 'hanging_sign', side: 'front', localPos: Object.freeze([staticX(A + 8), staticY(PLATE - 8), staticZ(D_WALL + 24)]) }),
    Object.freeze({ id: 'fix_rinse_trough', kind: 'fluid_container', side: 'front', localPos: Object.freeze([staticX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5), staticY(TROUGH_RIM_Y), staticZ((TROUGH_Z0 + TROUGH_Z1 + 1) * 0.5)]) }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'orc_rib_butcher_shed',
  name: '骨架肉铺棚',
  nameEn: 'Bone-Frame Frontier Butcher Shed',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'homeland_butcher_station',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  doorClearWidthM: r4(32 * VS),
  doorClearHeightM: r4(40 * VS),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VS,
  frontageSpec,
});

function buildInteriorMeta(mapper) {
  const xMin = mapper.toX(A + 5);
  const xMax = mapper.toX(B - 5);
  const zMin = mapper.toZ(C + 5);
  const zSplit = mapper.toZ(MIDZ - 6);
  const zMax = mapper.toZ(D_WALL - 5);
  const f0Y = mapper.toY(GRADE);
  const clearH = r4((PLATE - GRADE - 2) * VS);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'front_butcher_sales_bay',
        name: '前敞切肉售卖棚区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zSplit }),
          max: Object.freeze({ x: xMax, y: r4(f0Y + clearH), z: zMax }),
        }),
        features: Object.freeze([
          'semi_open_butcher_counter',
          'iron_hook_hanging_beam',
          'banded_oak_chopping_blocks',
          'dry_basalt_rinse_trough',
          'forged_iron_lanterns',
        ]),
      }),
      Object.freeze({
        id: 'rear_salt_curing_storeroom',
        name: '后侧腌肉储藏间',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: r4(f0Y + clearH), z: zSplit }),
        }),
        features: Object.freeze([
          'brine_curing_barrels',
          'hollow_smokehouse_hearth',
          'open_smokehouse_flue',
          'cured_meat_shelves',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_butcher_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: r4(32 * VS),
        heightM: r4(40 * VS),
      }),
      Object.freeze({
        id: 'rear_curing_yard_door',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(C) }),
        widthM: r4(22 * VS),
        heightM: r4(36 * VS),
      }),
    ]),
    stairs: Object.freeze([]),
    fluidContainers,
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: staticX,
  toY: staticY,
  toZ: staticZ,
});

// Reconciled 9-socket union (la25 4 sockets + p4s2 5 sockets)
function makeSock(sockId, kind, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id: sockId,
    kind,
    approachLocal: Object.freeze({ position: Object.freeze({ x: r4(ax), y: r4(ay), z: r4(az) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: r4(cx), y: r4(cy), z: r4(cz) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: r4(ex), y: r4(ey), z: r4(ez) }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const interactionSockets = Object.freeze([
  makeSock('sock_main_threshold_door', 'door', staticX(MID), 0, staticZ(D_WALL + 22), staticX(MID), 0, staticZ(D_WALL), staticX(MID), 0, staticZ(D_WALL + 24)),
  makeSock('sock_primary_work_station', 'station', staticX(A + 34), 0, staticZ(D_WALL - 14), staticX(A + 23), 0, staticZ(D_WALL - 19), staticX(A + 36), 0, staticZ(D_WALL - 12)),
  makeSock('sock_supply_storage_chest', 'storage', staticX(B - 24), 0, staticZ(C + 24), staticX(B - 22), 0, staticZ(C + 14), staticX(B - 24), 0, staticZ(C + 26)),
  makeSock('sock_hearth_lantern_light', 'light', staticX(B - 20), 0, staticZ(MIDZ), staticX(B - 10), 0.75, staticZ(MIDZ), staticX(B - 22), 0, staticZ(MIDZ)),
  makeSock('sock_butcher_door', 'door', staticX(MID), 0, staticZ(C - 12), staticX(MID), 0, staticZ(C), staticX(MID), 0, staticZ(C + 10), DOOR_NODE),
  makeSock('sock_chopping_counter', 'counter', staticX(A + 32), 0, staticZ(D_WALL + 19), staticX(A + 32), 0, staticZ(D_WALL + 12), staticX(A + 32), 0, staticZ(D_WALL + 21)),
  makeSock('sock_rinse_trough', 'water', staticX(TROUGH_X0 - 6), 0, staticZ(D_WALL + 13), staticX(TROUGH_X0), 0, staticZ(D_WALL + 13), staticX(TROUGH_X0 - 8), 0, staticZ(D_WALL + 15)),
  makeSock('sock_porch_bench', 'seat', staticX(A + 22), 0, staticZ(D_WALL + 24), staticX(A + 22), 0, staticZ(D_WALL + 18), staticX(A + 22), 0, staticZ(D_WALL + 26)),
  makeSock('sock_brazier_light', 'light', staticX(A + 12), 0, staticZ(D_WALL + 24), staticX(A + 12), 0.75, staticZ(D_WALL + 19), staticX(A + 12), 0, staticZ(D_WALL + 26)),
]);

export const furnishingMeta = Object.freeze({
  style: 'orc_frontier_rib_butcher_shed',
  storageProfile: Object.freeze({
    kind: 'butcher_curing_supply_chest',
    slots: 12,
  }),
  interactionSockets,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: HAUNCH_NODE,
    node: HAUNCH_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([staticX(A + 26), staticY(PLATE - 14), staticZ(D_WALL + 19)]),
    amplitude: 0.14,
    speed: 1.35,
    phase: 0.2,
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([staticX(B - 26), staticY(PLATE - 14), staticZ(D_WALL + 19)]),
    amplitude: 0.16,
    speed: 1.5,
    phase: 1.1,
  }),
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([staticX(MID - 11), staticY(GRADE + 1), staticZ(C + 5)]),
    amplitude: 1.45,
    speed: 1.25,
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([staticX(A + 8), staticY(PLATE - 8), staticZ(D_WALL + 24)]),
    amplitude: 0.18,
    speed: 1.1,
    phase: 0.7,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([staticX(MID), 0, staticZ(D_WALL)]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([staticX(A + 23), 0, staticZ(D_WALL - 19)]), domain: 'cooking' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([staticX(B - 22), 0, staticZ(C + 14)]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([staticX(B - 10), 0.75, staticZ(MIDZ)]) }),
    Object.freeze({ id: 'port_smokehouse_entry', kind: 'door', socket: 'sock_butcher_door', node: DOOR_NODE, at: Object.freeze([staticX(MID), 0, staticZ(C)]) }),
    Object.freeze({ id: 'port_chopping_counter', kind: 'counter', socket: 'sock_chopping_counter', at: Object.freeze([staticX(A + 32), 0, staticZ(D_WALL + 12)]) }),
    Object.freeze({ id: 'port_rinse_trough', kind: 'water', socket: 'sock_rinse_trough', at: Object.freeze([staticX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5), staticY(TROUGH_RIM_Y), staticZ((TROUGH_Z0 + TROUGH_Z1 + 1) * 0.5)]) }),
    Object.freeze({ id: 'port_hunter_bench', kind: 'seat', socket: 'sock_porch_bench', at: Object.freeze([staticX(A + 22), 0, staticZ(D_WALL + 18)]) }),
    Object.freeze({ id: 'port_tribal_brazier', kind: 'light', socket: 'sock_brazier_light', at: Object.freeze([staticX(A + 12), 0.75, staticZ(D_WALL + 19)]) }),
  ]),
});

function makePalette() {
  const mkOrtho = (style, hex, plane, extra = {}) => {
    const fn = paint(style, hex, { plane, ...extra });
    if (plane === 'xy') return (x, y, z) => fn(x, y, z & ~3);
    if (plane === 'zy') return (x, y, z) => fn(x & ~3, y, z);
    return (x, y, z) => fn(x, y & ~3, z);
  };
  return {
    plinthXZ: mkOrtho('ashlar', 0x4b4744, 'xz', { variance: 0.07 }),
    plinthXY: mkOrtho('ashlar', 0x45413e, 'xy', { variance: 0.06 }),
    dadoXY: mkOrtho('ashlar', 0x5d5752, 'xy', { variance: 0.07 }),
    dadoZY: mkOrtho('ashlar', 0x5a544f, 'zy', { variance: 0.07 }),
    dadoFlat: paint('ashlar', 0x5d5752, { variance: 0.05 }),
    trimStone: paint('ashlar', 0x8a837a, { variance: 0.05 }),
    jointStone: paint('ashlar', 0x3a3633, { variance: 0.04 }),
    kilnXY: mkOrtho('ashlar', 0x4a4542, 'xy', { variance: 0.07 }),
    kilnZY: mkOrtho('ashlar', 0x484340, 'zy', { variance: 0.07 }),
    floorXZ: mkOrtho('ashlar', 0x58534e, 'xz', { variance: 0.06 }),
    darkTimberXY: mkOrtho('timber', 0x4a2f1f, 'xy', { variance: 0.07 }),
    darkTimberZY: mkOrtho('timber', 0x482d1e, 'zy', { variance: 0.07 }),
    darkTimber: paint('timber', 0x4a2f1f, { variance: 0.05 }),
    midTimberXY: mkOrtho('timber', 0x6c4830, 'xy', { variance: 0.075 }),
    midTimberZY: mkOrtho('timber', 0x69452e, 'zy', { variance: 0.075 }),
    midTimber: paint('timber', 0x6c4830, { variance: 0.05 }),
    butcherBlock: paint('timber', 0x9a7048, { variance: 0.06 }),
    barrelWood: paint('timber', 0x744d2f, { variance: 0.06 }),
    hideOchre: paint('plaster', 0x7a4e2f, { variance: 0.07 }),
    hideDark: paint('plaster', 0x5e3b23, { variance: 0.07 }),
    hideCrimson: paint('plaster', 0x7a2f24, { variance: 0.06 }),
    boneMain: paint('ashlar', 0xd8ccb5, { variance: 0.05 }),
    boneShade: paint('ashlar', 0xb6a78c, { variance: 0.05 }),
    saltRim: paint('ashlar', 0xd4cfc4, { variance: 0.03 }),
    forgedIron: paint('metal', 0x2b2d30, { variance: 0.04 }),
    steelBlade: paint('metal', 0x9aa2ab, { variance: 0.04 }),
    brass: paint('metal', 0xc49540, { variance: 0.04 }),
    smokedMeat: paint('silk', 0x782c22, { variance: 0.05 }),
    lampGlow: 0xf4a246,
    runeGlow: 0xef5e2c,
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, col, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  if (xa > xb || ya > yb || za > zb) return;
  if (col === 0) {
    g.clearBox(xa, ya, za, xb, yb, zb);
    return;
  }
  g.box(xa, ya, za, xb, yb, zb, col, mat);
}

function semanticWallFrame(g, face, plane, defaultMat) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function measureOccupiedBounds(g) {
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
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

function addOrcTimberWindow(g, face, plane, uCenter, vBase, halfW, winH, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;

  // 1. Protruding sill, lintel hood, and jambs FIRST
  wf(u0 - 2, vBase - 2, -1, u1 + 2, vBase - 1, 3, P.butcherBlock, MAT_TIMBER);
  wf(u0 - 3, vTop + 1, -1, u1 + 3, vTop + 3, 4, P.darkTimber, MAT_TIMBER);
  wf(u0 - 2, vBase, -1, u0 - 1, vTop, 2, P.darkTimber, MAT_TIMBER);
  wf(u1 + 1, vBase, -1, u1 + 2, vTop, 2, P.darkTimber, MAT_TIMBER);

  // 2. Carve unobstructed through-cavity AFTER frame (d = -6..+2)
  const p0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const p1 = side ? [plane + sign * 2, vTop, u1] : [u1, vTop, plane + sign * 2];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );

  // 3. Exterior forged-iron cross-bar mullions at d = 0..1
  wf(uCenter, vBase, 0, uCenter, vTop, 1, P.forgedIron, MAT_METAL);
  const vMid = Math.floor((vBase + vTop) * 0.5);
  wf(u0, vMid, 0, u1, vMid, 1, P.forgedIron, MAT_METAL);

  // 4. Register glass pane inside clear cavity at d = -3.0 (+0.5 voxel-center offset on all 4 faces)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: (vBase + vTop) * 0.5 + 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 1) * VS), r4((winH - 1) * VS)],
    tint: 0xd0d4cc,
    opacity: 0.42,
  });
}

function addForgedIronLamp(g, x, yTop, z, dropCells, P) {
  clampBox(g, x, yTop - dropCells, z, x, yTop, z, P.forgedIron, MAT_METAL);
  clampBox(g, x - 2, yTop - dropCells - 1, z - 2, x + 2, yTop - dropCells, z + 2, P.forgedIron, MAT_METAL);
  clampBox(g, x - 2, yTop - dropCells - 5, z - 2, x + 2, yTop - dropCells - 4, z + 2, P.forgedIron, MAT_METAL);
  clampBox(g, x - 1, yTop - dropCells - 3, z - 1, x + 1, yTop - dropCells - 2, z + 1, P.lampGlow, MAT_LAMP);
}

function addBeastRibArch(g, rx, zStart, zEnd, baseY, peakY, P, fullHeight = true) {
  const zMid = Math.floor((zStart + zEnd) * 0.5);
  const halfZSpan = (zEnd - zStart) * 0.5 + 10; // matches roof overhang span (58)
  const ridgeY = PLATE + RIDGE_RISE;
  for (const [zBase, dir] of [[zStart, -1], [zEnd, 1]]) {
    if (fullHeight) {
      // Grounded stone-and-bone socket bases at exterior corner pier line (solid to gy = 0)
      clampBox(g, rx - 2, 0, zBase + dir * 6, rx + 2, GRADE + 6, zBase + dir * 2, P.boneShade, MAT_ASHLAR);
      // Ascending external curved rib column from plinth up to roof eave
      for (let i = 0; i <= 14; i += 1) {
        const t = i / 14;
        const y0 = baseY + Math.round(t * (PLATE + 2 - baseY));
        const bow = Math.round(Math.sin(t * Math.PI) * 3) + 4;
        const rz = zBase + dir * bow;
        clampBox(g, rx - 2, y0, rz - 2, rx + 2, y0 + 3, rz + 2, i % 3 === 0 ? P.boneShade : P.boneMain, MAT_ASHLAR);
      }
    }
    // Iron binding strap at eave junction
    clampBox(g, rx - 3, PLATE - 2, zBase + dir * 2, rx + 3, PLATE + 2, zBase + dir * 7, P.forgedIron, MAT_METAL);
    // Upper sweeping external beast-rib arch hugging OVER the rawhide roof slope up to the ridge clasp!
    const zEave = zBase + dir * 9;
    for (let i = 0; i <= 26; i += 1) {
      const t = i / 26;
      const rz = Math.round(zEave + (zMid - zEave) * t);
      const dist = Math.abs(rz - zMid);
      const rt = Math.min(1, dist / halfZSpan);
      const yRoof = Math.round(ridgeY - Math.pow(rt, 0.92) * RIDGE_RISE);
      const ribY = yRoof + 2 + Math.round(Math.sin(t * Math.PI) * 2);
      clampBox(g, rx - 2, ribY, rz - 2, rx + 2, ribY + 3, rz + 2, i % 4 === 0 ? P.boneShade : P.boneMain, MAT_ASHLAR);
    }
  }
  // Spiked iron ridge clasp joining left and right ribs at peak
  clampBox(g, rx - 3, peakY - 2, zMid - 4, rx + 3, peakY + 3, zMid + 4, P.forgedIron, MAT_METAL);
}

function addBannerBarAndPins(g, face, plane, uCenter, rodY, widthVox, outD, P) {
  const halfW = Math.floor(widthVox * 0.5);
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  // Zero downward bracket overhang: brackets strictly at y = rodY..rodY + 1
  wf(uCenter - halfW + 1, rodY, 0, uCenter - halfW + 1, rodY + 1, outD, P.forgedIron, MAT_IRON);
  wf(uCenter + halfW - 1, rodY, 0, uCenter + halfW - 1, rodY + 1, outD, P.forgedIron, MAT_IRON);
  // Crossbar strictly 1 vox deep at d = outD so outer face is crisp
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD, P.forgedIron, MAT_IRON);
  // 1x1x1 contrasting MAT_BRASS pin rings at t = -0.4, 0, +0.4
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * widthVox);
    wf(cu, rodY, outD, cu, rodY, outD, P.brass, MAT_BRASS);
  }
}

// Separable canonical-material kinetic subgrids
function buildSmokedHaunchGrid(P) {
  const sg = new VoxelCraftGrid(8, 16, 8, { voxelSizeMeters: VS });
  sg.box(3, 12, 3, 4, 15, 4, P.forgedIron, MAT_METAL);
  sg.box(3, 10, 3, 4, 11, 4, P.boneMain, MAT_ASHLAR);
  sg.box(1, 3, 1, 6, 9, 6, P.smokedMeat, MAT_SILK);
  sg.box(2, 2, 2, 5, 2, 5, P.hideDark, MAT_HIDE);
  sg.box(3, 0, 3, 4, 1, 4, P.boneShade, MAT_ASHLAR);
  return sg;
}

function buildButcherLanternGrid(P) {
  const sg = new VoxelCraftGrid(8, 13, 8, { voxelSizeMeters: VS });
  sg.box(3, 9, 3, 4, 12, 4, P.forgedIron, MAT_METAL);
  sg.box(1, 7, 1, 6, 8, 6, P.forgedIron, MAT_METAL);
  sg.box(2, 3, 2, 5, 6, 5, P.lampGlow, MAT_LAMP);
  sg.box(1, 2, 1, 6, 2, 6, P.brass, MAT_BRASS);
  sg.box(3, 0, 3, 4, 1, 4, P.forgedIron, MAT_METAL);
  return sg;
}

function buildButcherDoorGrid(P) {
  // Swung open inward along West jamb of rear curing-yard doorway so walkway is 100% open
  const sg = new VoxelCraftGrid(4, 34, 18, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 3, 33, 17, P.darkTimber, MAT_TIMBER);
  sg.box(1, 2, 2, 2, 31, 15, P.midTimber, MAT_TIMBER);
  sg.box(0, 6, 0, 3, 7, 17, P.forgedIron, MAT_METAL);
  sg.box(0, 25, 0, 3, 26, 17, P.forgedIron, MAT_METAL);
  sg.box(0, 15, 13, 3, 17, 15, P.brass, MAT_BRASS);
  return sg;
}

function buildBoneTotemSignGrid(P) {
  const sg = new VoxelCraftGrid(13, 14, 4, { voxelSizeMeters: VS });
  sg.box(5, 11, 1, 7, 13, 2, P.forgedIron, MAT_METAL);
  sg.box(2, 2, 1, 10, 10, 2, P.midTimber, MAT_TIMBER);
  sg.box(0, 9, 1, 12, 10, 2, P.boneMain, MAT_ASHLAR);
  sg.box(0, 2, 1, 12, 3, 2, P.boneMain, MAT_ASHLAR);
  sg.box(4, 4, 1, 8, 8, 2, P.steelBlade, MAT_METAL);
  sg.box(5, 0, 1, 7, 1, 2, P.smokedMeat, MAT_SILK);
  return sg;
}

function buildKineticSubmesh(nodeName, subGrid, offset, pivotGrid, rootOcc, lodLevel, ctx) {
  ctx?.inspectGrid?.(subGrid, nodeName, offset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subRes = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const pivotWorld = [
    r4((pivotGrid[0] - rootOcc.cx) * VS),
    r4((pivotGrid[1] - GRADE) * VS),
    r4((pivotGrid[2] - rootOcc.cz) * VS),
  ];
  const dx = (offset[0] + subOcc.cx - pivotGrid[0]) * VS;
  const dy = (offset[1] + subOcc.minY - pivotGrid[1]) * VS;
  const dz = (offset[2] + subOcc.cz - pivotGrid[2]) * VS;
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] + dx;
      pos[i + 1] = b.positions[i + 1] + dy;
      pos[i + 2] = b.positions[i + 2] + dz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    pivotWorld: Object.freeze(pivotWorld),
    node: {
      name: nodeName,
      type: 'Group',
      isGroup: true,
      isBone: true,
      position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      pivot: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      rotation: { x: 0, y: 0, z: 0 },
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: { x: 1, y: 1, z: 1 },
      buffers,
      children: [],
    },
  };
}

function sculptOrcButcherShed(g, P, glassSpecs, clothSpecs) {
  // 1. Grounded Rough-Basalt Plinth, Sales Apron & Curing Pads (100% solid to gy = 0)
  clampBox(g, A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, P.plinthXZ, MAT_STONE);
  clampBox(g, A + 2, 0, D_WALL + 4, B - 2, GRADE, D_WALL + 22, P.plinthXZ, MAT_STONE);
  clampBox(g, MID - 24, 0, D_WALL + 22, MID + 24, GRADE - 5, D_WALL + 27, P.plinthXY, MAT_STONE);
  clampBox(g, MID - 18, 0, D_WALL + 27, MID + 18, GRADE - 9, D_WALL + 31, P.plinthXY, MAT_STONE);
  // Rear curing-yard stone pad grounded to gy = 0
  clampBox(g, MID - 22, 0, C - 14, MID + 22, GRADE, C - 4, P.plinthXZ, MAT_STONE);
  // Left salt-curing barrel pad & right smokehouse kiln foundation grounded to gy = 0
  clampBox(g, A - 12, 0, MIDZ - 24, A - 6, GRADE, MIDZ + 24, P.plinthXZ, MAT_STONE);
  clampBox(g, B - 8, 0, MIDZ - 12, B + 10, GRADE, MIDZ + 12, P.plinthXZ, MAT_STONE);

  // 2. Main 1-Story Butcher Shed Shell (orthogonal coursed basalt dado + dark oak plank walls)
  clampBox(g, A, GRADE, C, B, GRADE + 18, C + 4, P.dadoXY, MAT_ASHLAR);
  clampBox(g, A, GRADE, D_WALL - 4, B, GRADE + 18, D_WALL, P.dadoXY, MAT_ASHLAR);
  clampBox(g, A, GRADE, C, A + 4, GRADE + 18, D_WALL, P.dadoZY, MAT_ASHLAR);
  clampBox(g, B - 4, GRADE, C, B, GRADE + 18, D_WALL, P.dadoZY, MAT_ASHLAR);

  clampBox(g, A, GRADE + 19, C, B, PLATE, C + 4, P.midTimberXY, MAT_TIMBER);
  clampBox(g, A, GRADE + 19, D_WALL - 4, B, PLATE, D_WALL, P.midTimberXY, MAT_TIMBER);
  clampBox(g, A, GRADE + 19, C, A + 4, PLATE, D_WALL, P.midTimberZY, MAT_TIMBER);
  clampBox(g, B - 4, GRADE + 19, C, B, PLATE, D_WALL, P.midTimberZY, MAT_TIMBER);

  // Washable stone-slab floor inside shed
  clampBox(g, A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, P.floorXZ, MAT_STONE);

  // 3. Four-Sided ArchitecturalRelief Stepped Piers & Timber Stringcourses
  const frontStone = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStone = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStone = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStone = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  const frontWood = semanticWallFrame(g, 'front', D_WALL, MAT_TIMBER);
  const rearWood = semanticWallFrame(g, 'rear', C, MAT_TIMBER);
  const leftWood = semanticWallFrame(g, 'left', A, MAT_TIMBER);
  const rightWood = semanticWallFrame(g, 'right', B, MAT_TIMBER);

  const longPiers = [A + 4, A + 36, A + 66, B - 66, B - 36, B - 4];
  const sidePiers = [C + 4, MIDZ, D_WALL - 4];

  for (const [stS, stW] of [[frontStone, frontWood], [rearStone, rearWood]]) {
    stS(A, GRADE, 0, B, GRADE + 2, 3, P.trimStone, MAT_ASHLAR);
    stW(A, GRADE + 17, 0, B, GRADE + 19, 3, P.darkTimber, MAT_TIMBER);
    stW(A, PLATE - 3, 0, B, PLATE, 4, P.darkTimber, MAT_TIMBER);
    for (const u of longPiers) {
      steppedPier(stS, { center: u, base: 0, spring: GRADE + 18, half: 3, stone: P.dadoFlat, trim: P.trimStone });
      steppedPier(stW, { center: u, base: GRADE + 19, spring: PLATE - 3, half: 2, stone: P.darkTimber, trim: P.boneShade });
    }
  }
  for (const [stS, stW] of [[leftStone, leftWood], [rightStone, rightWood]]) {
    stS(C, GRADE, 0, D_WALL, GRADE + 2, 3, P.trimStone, MAT_ASHLAR);
    stW(C, GRADE + 17, 0, D_WALL, GRADE + 19, 3, P.darkTimber, MAT_TIMBER);
    stW(C, PLATE - 3, 0, D_WALL, PLATE, 4, P.darkTimber, MAT_TIMBER);
    for (const u of sidePiers) {
      steppedPier(stS, { center: u, base: 0, spring: GRADE + 18, half: 3, stone: P.dadoFlat, trim: P.trimStone });
      steppedPier(stW, { center: u, base: GRADE + 19, spring: PLATE - 3, half: 2, stone: P.darkTimber, trim: P.boneShade });
    }
  }

  // 4. Front Semi-Open Butcher Portal (32x40 = 2.0m x 2.5m >= 2.2m), Hook Rail, Counter & Dry Trough
  g.clearBox(MID - 16, GRADE + 1, D_WALL - 6, MID + 16, GRADE + 40, D_WALL + 6);
  archRing(frontStone, {
    center: MID,
    spring: GRADE + 25,
    radius: 16,
    thickness: 4,
    depth: 4,
    stone: P.boneMain,
    joint: P.forgedIron,
    key: P.boneShade,
  });
  // Overhead forged-iron meat-hook beam strictly above 2.31m portal headroom
  clampBox(g, MID - 18, GRADE + 38, D_WALL + 2, MID + 18, GRADE + 40, D_WALL + 5, P.darkTimber, MAT_TIMBER);
  for (let hx = MID - 14; hx <= MID + 14; hx += 7) {
    clampBox(g, hx, GRADE + 35, D_WALL + 3, hx, GRADE + 38, D_WALL + 4, P.forgedIron, MAT_METAL);
  }
  // Left front butcher sales counter + banded oak chopping stump + iron cleaver + tribal brazier
  clampBox(g, A + 14, GRADE + 1, D_WALL + 6, MID - 20, GRADE + 14, D_WALL + 14, P.dadoXY, MAT_ASHLAR);
  clampBox(g, A + 13, GRADE + 14, D_WALL + 5, MID - 19, GRADE + 16, D_WALL + 15, P.butcherBlock, MAT_TIMBER);
  // Banded chopping block & steel cleaver on left counter
  clampBox(g, A + 26, GRADE + 17, D_WALL + 7, A + 36, GRADE + 20, D_WALL + 13, P.butcherBlock, MAT_TIMBER);
  clampBox(g, A + 26, GRADE + 18, D_WALL + 7, A + 36, GRADE + 19, D_WALL + 13, P.forgedIron, MAT_METAL);
  clampBox(g, A + 30, GRADE + 21, D_WALL + 10, A + 34, GRADE + 24, D_WALL + 10, P.steelBlade, MAT_METAL);
  clampBox(g, A + 28, GRADE + 22, D_WALL + 10, A + 30, GRADE + 22, D_WALL + 10, P.darkTimber, MAT_TIMBER);
  // Hunter log bench on front-left porch
  clampBox(g, A + 15, GRADE + 1, D_WALL + 17, A + 17, GRADE + 6, D_WALL + 20, P.darkTimber, MAT_TIMBER);
  clampBox(g, A + 28, GRADE + 1, D_WALL + 17, A + 30, GRADE + 6, D_WALL + 20, P.darkTimber, MAT_TIMBER);
  clampBox(g, A + 14, GRADE + 7, D_WALL + 16, A + 31, GRADE + 8, D_WALL + 21, P.butcherBlock, MAT_TIMBER);
  // Front-left tribal brazier & bone-totem ward pillar
  clampBox(g, A + 8, GRADE + 1, D_WALL + 16, A + 14, GRADE + 10, D_WALL + 22, P.forgedIron, MAT_METAL);
  clampBox(g, A + 9, GRADE + 11, D_WALL + 17, A + 13, GRADE + 13, D_WALL + 21, P.lampGlow, MAT_LAMP);
  clampBox(g, A + 4, GRADE + 1, D_WALL + 8, A + 8, GRADE + 28, D_WALL + 12, P.boneShade, MAT_ASHLAR);
  clampBox(g, A + 5, GRADE + 18, D_WALL + 11, A + 7, GRADE + 21, D_WALL + 13, P.runeGlow, MAT_RUNE);

  // Right front DRY CLOSED-SHELL BASALT MEAT-WASHING TROUGH & OAK WATER KEG (ZERO static water!)
  clampBox(g, TROUGH_X0, 0, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, P.dadoXY, MAT_ASHLAR);
  clampBox(g, TROUGH_X0 - 1, TROUGH_RIM_Y - 1, TROUGH_Z0 - 1, TROUGH_X1 + 1, TROUGH_RIM_Y, TROUGH_Z1 + 1, P.trimStone, MAT_ASHLAR);
  g.clearBox(TROUGH_X0 + 3, TROUGH_FLOOR_Y, TROUGH_Z0 + 3, TROUGH_X1 - 3, TROUGH_RIM_Y + 3, TROUGH_Z1 - 3);
  clampBox(g, TROUGH_X0 + 3, 0, TROUGH_Z0 + 3, TROUGH_X1 - 3, TROUGH_FLOOR_Y - 1, TROUGH_Z1 - 3, P.plinthXZ, MAT_STONE);
  // Oak water keg resting behind trough with brass spigot
  const kegX = Math.floor((TROUGH_X0 + TROUGH_X1) * 0.5);
  clampBox(g, kegX - 4, GRADE + 1, D_WALL + 1, kegX + 4, GRADE + 18, D_WALL + 5, P.barrelWood, MAT_TIMBER);
  clampBox(g, kegX - 5, GRADE + 5, D_WALL + 1, kegX + 5, GRADE + 6, D_WALL + 5, P.forgedIron, MAT_METAL);
  clampBox(g, kegX - 5, GRADE + 13, D_WALL + 1, kegX + 5, GRADE + 14, D_WALL + 5, P.forgedIron, MAT_METAL);
  clampBox(g, kegX - 1, TROUGH_RIM_Y + 3, D_WALL + 5, kegX + 1, TROUGH_RIM_Y + 5, TROUGH_Z0 + 3, P.brass, MAT_BRASS);

  // Front heavy timber awning posts grounded to gy = 0 + pitched rawhide front awning
  for (const px of [A + 8, MID - 22, MID + 22, B - 8]) {
    clampBox(g, px - 3, 0, D_WALL + 17, px + 3, GRADE + 6, D_WALL + 22, P.plinthXY, MAT_STONE);
    clampBox(g, px - 2, GRADE + 6, D_WALL + 18, px + 2, PLATE - 12, D_WALL + 21, P.darkTimber, MAT_TIMBER);
  }
  // Cantilever sign arm on front-left post for kinetic `bone_totem_sign`
  clampBox(g, A + 6, PLATE - 9, D_WALL + 20, A + 10, PLATE - 7, D_WALL + 27, P.darkTimber, MAT_TIMBER);
  clampBox(g, A + 5, PLATE - 13, D_WALL + 17, B - 5, PLATE - 10, D_WALL + 22, P.darkTimber, MAT_TIMBER);
  for (let i = 0; i < 9; i += 1) {
    clampBox(g, A + 3, PLATE - 10 + i, D_WALL + 1, B - 3, PLATE - 9 + i, D_WALL + 24 - i * 2, i % 3 === 0 ? P.hideDark : P.hideOchre, MAT_HIDE);
  }

  // Rear curing-yard arched doorway (22x36 = 1.375m x 2.25m >= 2.2m)
  g.clearBox(MID - 11, GRADE + 1, C - 6, MID + 11, GRADE + 36, C + 6);
  archRing(rearStone, {
    center: MID,
    spring: GRADE + 25,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: P.boneMain,
    joint: P.jointStone,
    key: P.forgedIron,
  });

  // 5. Recessed Timber & Iron-Mullion Windows (16 total; upper gable windows carved AFTER roof!)
  for (const wx of [A + 20, A + 50, B - 50, B - 20]) {
    addOrcTimberWindow(g, 'front', D_WALL, wx, GRADE + 22, 6, 22, P, glassSpecs);
    addOrcTimberWindow(g, 'rear', C, wx, GRADE + 22, 6, 22, P, glassSpecs);
  }
  // Side lower windows positioned at C+24 & D_WALL-24 (>= 14 vox clear from central pier MIDZ!)
  for (const wz of [C + 24, D_WALL - 24]) {
    addOrcTimberWindow(g, 'left', A, wz, GRADE + 22, 6, 22, P, glassSpecs);
    addOrcTimberWindow(g, 'right', B, wz, GRADE + 22, 6, 22, P, glassSpecs);
  }

  // 6. Semantic Layered Stitched-Rawhide Pitched Roof (replaces untagged lockRoof!) + Giant Beast-Rib Arches
  const roofOverX = 10;
  const roofOverZ = 10;
  const halfZSpan = (D_WALL - C) * 0.5 + roofOverZ; // 58
  const ridgeY = PLATE + RIDGE_RISE; // 120

  for (let gz = C - roofOverZ; gz <= D_WALL + roofOverZ; gz += 1) {
    const dist = Math.abs(gz - MIDZ);
    const t = Math.min(1, dist / halfZSpan);
    const ySurf = Math.round(ridgeY - Math.pow(t, 0.92) * RIDGE_RISE);
    const isCrimsonTrim = dist <= 4 || dist >= halfZSpan - 3;
    const hideTone = isCrimsonTrim ? P.hideCrimson : ((Math.floor(dist / 5) % 2 === 0) ? P.hideOchre : P.hideDark);
    clampBox(g, A - roofOverX, ySurf, gz, B + roofOverX, ySurf + 3, gz, hideTone, MAT_HIDE);
    if (dist % 12 === 0 && dist > 0) {
      clampBox(g, A - roofOverX - 1, ySurf - 2, gz - 1, B + roofOverX + 1, ySurf, gz + 1, P.darkTimber, MAT_TIMBER);
    }
    // Gable infill triangles strictly inside [C..D_WALL]
    if (gz >= C && gz <= D_WALL && ySurf > PLATE + 1) {
      clampBox(g, A, PLATE + 1, gz, A + 4, ySurf - 1, gz, P.midTimberZY, MAT_TIMBER);
      clampBox(g, B - 4, PLATE + 1, gz, B, ySurf - 1, gz, P.midTimberZY, MAT_TIMBER);
    }
    // Heavy gable bargeboards
    clampBox(g, A - roofOverX, ySurf - 1, gz, A - roofOverX + 2, ySurf + 3, gz, P.darkTimber, MAT_TIMBER);
    clampBox(g, B + roofOverX - 2, ySurf - 1, gz, B + roofOverX, ySurf + 3, gz, P.darkTimber, MAT_TIMBER);
  }
  // Ridge beam
  clampBox(g, A - 12, ridgeY + 1, MIDZ - 2, B + 12, ridgeY + 5, MIDZ + 2, P.darkTimber, MAT_TIMBER);

  // Carve upper gable windows STRICTLY AFTER roof + gable infill (4 windows -> total 16 glassPanes!)
  addOrcTimberWindow(g, 'left', A, MIDZ - 14, PLATE + 5, 5, 14, P, glassSpecs);
  addOrcTimberWindow(g, 'left', A, MIDZ + 14, PLATE + 5, 5, 14, P, glassSpecs);
  addOrcTimberWindow(g, 'right', B, MIDZ - 16, PLATE + 5, 5, 14, P, glassSpecs);
  addOrcTimberWindow(g, 'right', B, MIDZ + 16, PLATE + 5, 5, 14, P, glassSpecs);

  // Four monumental curved beast-rib arch frames straddling the entire rawhide roof on structural piers
  addBeastRibArch(g, A + 4, C, D_WALL, GRADE + 4, ridgeY + 7, P, true);
  addBeastRibArch(g, A + 36, C, D_WALL, GRADE + 4, ridgeY + 7, P, false);
  addBeastRibArch(g, B - 36, C, D_WALL, GRADE + 4, ridgeY + 7, P, false);
  addBeastRibArch(g, B - 4, C, D_WALL, GRADE + 4, ridgeY + 7, P, true);
  // Crossed horn finials at both gable ends
  for (const gx of [A - 10, B + 10]) {
    for (let i = 0; i <= 12; i += 1) {
      clampBox(g, gx - 1, ridgeY + 1 + i, MIDZ - 6 + i, gx + 1, ridgeY + 3 + i, MIDZ - 4 + i, P.boneMain, MAT_ASHLAR);
      clampBox(g, gx - 1, ridgeY + 1 + i, MIDZ + 4 - i, gx + 1, ridgeY + 3 + i, MIDZ + 6 - i, P.boneMain, MAT_ASHLAR);
    }
  }

  // 7. Hollow Smokehouse Stone Hearth & Continuous Open Chimney Flue on East Gable (ZERO flue fire/smoke)
  const stackTop = ridgeY + 16;
  clampBox(g, B - 10, 0, MIDZ - 10, B + 9, GRADE + 22, MIDZ + 10, P.kilnZY, MAT_ASHLAR);
  clampBox(g, B - 11, GRADE + 21, MIDZ - 11, B + 10, GRADE + 23, MIDZ + 11, P.trimStone, MAT_ASHLAR);
  clampBox(g, B - 5, GRADE + 23, MIDZ - 7, B + 9, stackTop - 7, MIDZ + 7, P.kilnZY, MAT_ASHLAR);
  clampBox(g, B - 6, PLATE + 6, MIDZ - 8, B + 10, PLATE + 8, MIDZ + 8, P.forgedIron, MAT_METAL);
  for (const [px, pz] of [[B - 4, MIDZ - 6], [B + 6, MIDZ - 6], [B - 4, MIDZ + 5], [B + 6, MIDZ + 5]]) {
    clampBox(g, px, stackTop - 7, pz, px + 2, stackTop - 1, pz + 2, P.forgedIron, MAT_METAL);
  }
  clampBox(g, B - 7, stackTop - 1, MIDZ - 9, B + 11, stackTop + 1, MIDZ + 9, P.hideDark, MAT_HIDE);
  // Carve empty hearth firebox & continuous open vertical flue
  g.clearBox(B - 12, GRADE + 3, MIDZ - 6, B + 1, GRADE + 17, MIDZ + 6);
  g.clearBox(B - 2, GRADE + 3, MIDZ - 4, B + 5, stackTop - 2, MIDZ + 4);
  g.clearBox(B - 6, stackTop - 6, MIDZ - 5, B + 10, stackTop - 2, MIDZ + 5);
  g.clearBox(B - 3, stackTop - 6, MIDZ - 8, B + 6, stackTop - 2, MIDZ + 8);
  // Warm ember glow strictly on low hearth bed
  clampBox(g, B - 7, GRADE + 3, MIDZ - 3, B - 3, GRADE + 5, MIDZ + 3, P.lampGlow, MAT_LAMP);

  // 8. Walkable Interior: Tie Beams, Butcher Stumps, Curing Barrels & Supply Chest
  for (const bx of [A + 36, A + 66, B - 66, B - 36]) {
    clampBox(g, bx - 2, PLATE - 7, C + 5, bx + 2, PLATE - 3, D_WALL - 5, P.darkTimber, MAT_TIMBER);
  }
  clampBox(g, A + 6, GRADE + 1, MIDZ - 8, MID - 16, GRADE + 15, MIDZ - 5, P.darkTimber, MAT_TIMBER);
  clampBox(g, MID + 16, GRADE + 1, MIDZ - 8, B - 6, GRADE + 15, MIDZ - 5, P.darkTimber, MAT_TIMBER);
  // Front interior chopping block & butcher table
  clampBox(g, A + 18, GRADE + 1, D_WALL - 24, A + 28, GRADE + 14, D_WALL - 14, P.butcherBlock, MAT_TIMBER);
  clampBox(g, A + 17, GRADE + 10, D_WALL - 25, A + 29, GRADE + 12, D_WALL - 13, P.forgedIron, MAT_METAL);
  clampBox(g, B - 34, GRADE + 1, D_WALL - 24, B - 16, GRADE + 14, D_WALL - 14, P.darkTimber, MAT_TIMBER);
  clampBox(g, B - 35, GRADE + 14, D_WALL - 25, B - 15, GRADE + 16, D_WALL - 13, P.butcherBlock, MAT_TIMBER);
  // Salt-curing barrels inside rear room & on west exterior stone pad
  for (const [bx, bz] of [
    [A + 16, C + 14],
    [A + 28, C + 14],
    [A + 40, C + 14],
    [B - 28, C + 14],
    [B - 16, C + 14],
    [A - 9, MIDZ - 14],
    [A - 9, MIDZ],
    [A - 9, MIDZ + 14],
  ]) {
    clampBox(g, bx - 3, GRADE + 1, bz - 3, bx + 3, GRADE + 12, bz + 3, P.barrelWood, MAT_TIMBER);
    clampBox(g, bx - 4, GRADE + 4, bz - 4, bx + 4, GRADE + 5, bz + 4, P.forgedIron, MAT_METAL);
    clampBox(g, bx - 4, GRADE + 9, bz - 4, bx + 4, GRADE + 10, bz + 4, P.forgedIron, MAT_METAL);
    clampBox(g, bx - 2, GRADE + 12, bz - 2, bx + 2, GRADE + 13, bz + 2, P.saltRim, MAT_ASHLAR);
  }

  // 9. Forged-Iron Warm Hanging Lanterns
  for (const lx of [MID - 22, MID + 22]) {
    addForgedIronLamp(g, lx, PLATE - 13, D_WALL + 19, 9, P);
  }
  addForgedIronLamp(g, MID, GRADE + 38, C - 5, 6, P);
  addForgedIronLamp(g, A + 42, PLATE - 7, MIDZ + 12, 14, P);
  addForgedIronLamp(g, B - 42, PLATE - 7, MIDZ + 12, 14, P);

  // 10. 8 Zero-Defect Cloth Parts (4 front awning valances + 2 rear pier banners + 2 side pier banners)
  // All tint RGB channels strictly <= 0xf0; parity-invariant pin offsets (outerVox + 1.05 / outerVox + 0.05)
  const valW = r4(15 * VS); // 0.9375m (multiple of 5 vox -> exact integer brass pin rings at ±6)
  const valH = r4(10 * VS); // 0.625m (awning bottom at PLATE-23 = y 59 -> 2.81m clear headroom!)
  const valHalfH = (valH * 0.5) / VS;
  const awRodY = PLATE - 12; // 70
  const awOutZ = D_WALL + 23; // 151 (1 vox proud of awning fascia beam D_WALL+22)
  for (const [bx, tint, phase] of [
    [A + 24, 0x8f623c, 0.2],
    [A + 52, 0x7c3124, 0.9],
    [B - 52, 0x7c3124, 1.6],
    [B - 24, 0x8f623c, 2.3],
  ]) {
    addBannerBarAndPins(g, 'front', D_WALL + 22, bx, awRodY, 15, 1, P);
    clothSpecs.push({
      kind: 'awning',
      pos: [bx + 0.5, awRodY + 0.5 - valHalfH, awOutZ + 1.05],
      size: [valW, valH],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.07,
      phase,
    });
  }

  // 2 Rear solid-pier clan banners on stepped piers A+36 & B-36 (d = +5 clears steppedPier d=+4; >= 10 vox from windows)
  const banW = r4(8 * VS); // 0.50m
  const banH = r4(20 * VS); // 1.25m
  const banHalfH = (banH * 0.5) / VS;
  const rearRodY = PLATE - 10; // 72
  const rearOutZ = C - 5; // 27
  for (const [bx, tint, phase] of [
    [A + 36, 0x7c3124, 3.1],
    [B - 36, 0x862b20, 3.8],
  ]) {
    addBannerBarAndPins(g, 'rear', C, bx, rearRodY, 8, 5, P);
    clothSpecs.push({
      kind: 'banner',
      pos: [bx + 0.5, rearRodY + 0.5 - banHalfH, rearOutZ + 0.05],
      size: [banW, banH],
      rotation: [0, Math.PI, 0],
      tint,
      pin: 'top',
      amplitude: 0.08,
      phase,
    });
  }

  // 2 Left/Right solid-pier banners on central pier MIDZ (strictly >= 14 vox clear of C+24 & D_WALL-24 windows!)
  const sideRodY = PLATE - 10; // 72
  const leftOutX = A - 5; // 23
  addBannerBarAndPins(g, 'left', A, MIDZ, sideRodY, 8, 5, P);
  clothSpecs.push({
    kind: 'banner',
    pos: [leftOutX + 0.05, sideRodY + 0.5 - banHalfH, MIDZ + 0.5],
    size: [banW, banH],
    rotation: [0, -Math.PI * 0.5, 0],
    tint: 0x8f623c,
    pin: 'top',
    amplitude: 0.08,
    phase: 0.6,
  });
  // East side central pier has the smokehouse chimney at MIDZ, so hang East banner on rear-east solid corner pier C+4!
  const rightOutX = B + 5; // 185
  addBannerBarAndPins(g, 'right', B, C + 4, sideRodY, 8, 5, P);
  clothSpecs.push({
    kind: 'banner',
    pos: [rightOutX + 1.05, sideRodY + 0.5 - banHalfH, C + 4.5],
    size: [banW, banH],
    rotation: [0, Math.PI * 0.5, 0],
    tint: 0x862b20,
    pin: 'top',
    amplitude: 0.08,
    phase: 1.9,
  });

  // Final pass ensuring front & rear walkthrough portals stay 100% open
  g.clearBox(MID - 16, GRADE + 1, D_WALL - 6, MID + 16, GRADE + 40, D_WALL + 6);
  g.clearBox(MID - 11, GRADE + 1, C - 6, MID + 11, GRADE + 36, C + 6);
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  sculptOrcButcherShed(g, P, glassSpecs, clothSpecs);
  g.pruneFloatingVoxels({ policy: 'ground' });
  effectiveCtx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const mapper = {
    toX: (x) => r4((x - occ.cx) * VS),
    toY: (y) => r4((y - GRADE) * VS),
    toZ: (z) => r4((z - occ.cz) * VS),
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeH: r4((occ.maxY - occ.minY + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
    minYM: r4(ORIGIN_Y),
  };

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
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
    clothSpecs.map((cs) =>
      Object.freeze({
        kind: cs.kind,
        position: Object.freeze([mapper.toX(cs.pos[0]), mapper.toY(cs.pos[1]), mapper.toZ(cs.pos[2])]),
        rotation: Object.freeze(cs.rotation.map(r4)),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);
  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);
  const foundationMeta = Object.freeze({
    plinthDepthM: r4(-ORIGIN_Y),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: ORIGIN_Y, z: -hd }),
      Object.freeze({ x: hw, y: ORIGIN_Y, z: -hd }),
      Object.freeze({ x: -hw, y: ORIGIN_Y, z: hd }),
      Object.freeze({ x: hw, y: ORIGIN_Y, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'orc',
    wealthTier: 1,
    rooms: resolvedInteriorMeta.rooms,
  });

  const h = finish(idArg || entryId, g, { ...effectiveCtx, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
  });

  // Single-shift root buffers & bounds by ORIGIN_Y (-GRADE * VS)
  for (const buf of h.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) pos[i] += ORIGIN_Y;
    if (buf.bounds?.min && buf.bounds?.max) {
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

  // Attach 4 separable canonical-material kinetic child groups with exact inspectGrid voxel offsets
  const kHaunch = buildKineticSubmesh(HAUNCH_NODE, buildSmokedHaunchGrid(P), [A + 22, PLATE - 29, D_WALL + 15], [A + 26, PLATE - 14, D_WALL + 19], occ, lodLevel, effectiveCtx);
  const kLantern = buildKineticSubmesh(LANTERN_NODE, buildButcherLanternGrid(P), [B - 30, PLATE - 26, D_WALL + 15], [B - 26, PLATE - 14, D_WALL + 19], occ, lodLevel, effectiveCtx);
  const kDoor = buildKineticSubmesh(DOOR_NODE, buildButcherDoorGrid(P), [MID - 12, GRADE + 1, C + 5], [MID - 11, GRADE + 1, C + 5], occ, lodLevel, effectiveCtx);
  const kSign = buildKineticSubmesh(SIGN_NODE, buildBoneTotemSignGrid(P), [A + 2, PLATE - 22, D_WALL + 22], [A + 8, PLATE - 8, D_WALL + 24], occ, lodLevel, effectiveCtx);

  if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
  h.object3D.children.push(kHaunch.node, kLantern.node, kDoor.node, kSign.node);
  h.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of this.children || []) {
      if (ch?.name === name) return ch;
    }
    return null;
  };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: kHaunch.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: kLantern.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: kDoor.pivotWorld }),
    Object.freeze({ ...kineticParts[3], pivot: kSign.pivotWorld }),
  ]);

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.kineticParts = resolvedKineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.125, 8.625, 8.875], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.3674, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: -2.0292, z: 0, hx: 2.1983, hz: 3.3725, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_pantry_store', floorId: 0, kind: 'storage', x: 2.2383, z: 0, hx: 1.9892, hz: 3.3725, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [{ id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_hearth_hall', to: 'f0_pantry_store', points: [[-0.93, 0, 0], [1.2437, 0, 0]] }],
      targets: [{ id: 'target_f0_hearth_hall', kind: 'room', at: [-2.0292, 0, 0] }, { id: 'target_f0_pantry_store', kind: 'room', at: [2.2383, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'f0_hearth_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: -2.3674, z: 0, hx: 1.8601, hz: 3.3725, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_pantry_store', floorId: 0, kind: 'storage', x: 1.9001, z: 0, hx: 2.3274, hz: 3.3725, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [{ id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_hearth_hall', to: 'f0_pantry_store', points: [[-1.4373, 0, 0], [0.7364, 0, 0]] }],
      targets: [{ id: 'target_f0_hearth_hall', kind: 'room', at: [-2.3674, 0, 0] }, { id: 'target_f0_pantry_store', kind: 'room', at: [1.9001, 0, 0] }],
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
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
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
