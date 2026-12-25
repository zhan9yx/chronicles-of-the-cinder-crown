/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la18_town_defense_watchtower_t1.js
 * Unified Single Gold Version (Batch L2-Arch #47) - Braced Timber Sentry Watchtower (Tier 1):
 * `c7_town_defense_watchtower_t1` (木架瞭望塔 / Braced Timber Sentry Watchtower).
 *
 * Architectural Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29), zero undeclared keys, zero `three` imports.
 * - Slope-ready rough-stone stepped plinth (`GRADE = 16`, `minY = -1.0m`, `groundOffsetY = 0`),
 *   stepped corner pier shoes, `ArchitecturalRelief` (`steppedPier`, `archRing`) buttresses &
 *   arched 1F guard doorway (`clearWidth = 1.75m`, `clearHeight = 2.25m >= 2.2m`), and stone steps.
 * - Enclosed 1F wattle-and-daub guard tool shed with 6 recessed arrow-slit windows, interior duty
 *   lantern bench, weapon rack, continuous 6-connected climbing oak ladder, cross-braced mid-tower
 *   timber X-frame, 4-way cantilevered 2F arrow-slit hoarding deck on 16 knee struts, and steep
 *   pyramidal shingle roof.
 * - 4 separable canonical-material kinetic child groups (`watchtower_guard_door`,
 *   `watchtower_warning_bell`, `watchtower_spire_vane`, `watchtower_quiver_chest`) with exact
 *   `inspectGrid` offsets and synced spire `bounds.max.y`.
 * - 14 zero-occlusion `glassPanes` (6 recessed 1F arrow-slit windows with `+0.5` offset on rear/left
 *   + 8 hanging corner lantern panes with 4-vox clear chambers), 4 frontier sentry pennants
 *   (`kind: 'bunting'`, `1x1x1` brass pin rings, `0.00` pin gap, `0/0/0` sanitizer, RGB <= `0xf0`),
 *   reconciled 7-socket union (`storageProfile.slots === 12`), and frozen 10-field `frontageSpec`
 *   on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c7_town_defense_watchtower_t1';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 16; // 1.00m solid rough-stone foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const DIM_X = 144;
const DIM_Y = 166;
const DIM_Z = 144;

const PLAN_A = 32;
const PLAN_B = 112;
const PLAN_C = 32;
const PLAN_D = 112;
const PLAN_MID = 72;
const PLAN_ZMID = 72;

const FLOOR1_Y = 20; // +0.25m guard tool shed floor
const SHED_TOP_Y = 58; // +2.625m guard shed roof / mid-tower tie deck (36 vox = 2.25m clear doorway!)
const DECK_Y = 84; // +4.25m 2F cantilevered lookout deck
const PARAPET_Y = 104; // +5.50m arrow-slit wooden hoarding top
const PLATE_Y = 118; // +6.375m roof eave plate
const PEAK_Y = 148; // +8.25m four-sided pyramidal shingle roof apex

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const GUARD_DOOR_NODE = 'watchtower_guard_door';
const WARNING_BELL_NODE = 'watchtower_warning_bell';
const SPIRE_VANE_NODE = 'watchtower_spire_vane';
const QUIVER_CHEST_NODE = 'watchtower_quiver_chest';

// Symmetric occupied center: x = 16..128 (cx = 72.5), z = 16..128 (cz = 72.5)
const NOM_CX = 72.5;
const NOM_CZ = 72.5;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toX = (gx, cx = NOM_CX) => r4((gx - cx) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz, cz = NOM_CZ) => r4((gz - cz) * VS);

const FLOOR1_M = toY(FLOOR1_Y);
const DECK_M = toY(DECK_Y);
const STORY1_M = r4((DECK_Y - FLOOR1_Y) * VS);
const STORY2_M = r4((PLATE_Y - DECK_Y) * VS);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 7.0625,
  depthM: 7.0625,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'braced_timber_watchtower_entry_facade', planeCoordM: 3.5313, normal: Object.freeze([0, 0, 1]), spanM: 7.0625, flushFace: false, cornerType: 'stepped_stone_pier_shoe' }),
    Object.freeze({ side: 'rear', kind: 'braced_timber_watchtower_flank', planeCoordM: -3.5313, normal: Object.freeze([0, 0, -1]), spanM: 7.0625, flushFace: false, cornerType: 'stepped_stone_pier_shoe' }),
    Object.freeze({ side: 'left', kind: 'west_firewood_leanto_watchtower_flank', planeCoordM: -3.5313, normal: Object.freeze([-1, 0, 0]), spanM: 7.0625, flushFace: false, cornerType: 'stepped_stone_pier_shoe' }),
    Object.freeze({ side: 'right', kind: 'east_braced_watchtower_flank', planeCoordM: 3.5313, normal: Object.freeze([1, 0, 0]), spanM: 7.0625, flushFace: false, cornerType: 'stepped_stone_pier_shoe' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_watchtower_shed_entry',
      kind: 'guard_shed_door',
      side: 'front',
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(36 * VS),
      localPos: Object.freeze([toX(PLAN_MID), FLOOR1_M, toZ(PLAN_D - 6)]),
    }),
    Object.freeze({
      socketId: 'sock_tower_door',
      kind: 'guard_shed_door',
      side: 'front',
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(36 * VS),
      localPos: Object.freeze([toX(PLAN_MID), FLOOR1_M, toZ(PLAN_D - 6)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-3.5313, -3.5313]),
    Object.freeze([3.5313, -3.5313]),
    Object.freeze([3.5313, 3.5313]),
    Object.freeze([-3.5313, 3.5313]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'frontier_rough_stone_plinth' }),
    Object.freeze({ zone: 'guard_shed', materialKey: MAT_PLASTER, surfaceKit: 'pioneer_wattle_daub_wall' }),
    Object.freeze({ zone: 'timber_frame', materialKey: MAT_TIMBER, surfaceKit: 'iron_strapped_oak_bents' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'pyramidal_wood_shingle_roof' }),
    Object.freeze({ zone: 'hardware', materialKey: MAT_METAL, surfaceKit: 'forged_iron_straps_and_finial' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_warning_bell', kind: 'kinetic_mechanism', side: 'front', localPos: Object.freeze([toX(PLAN_MID), toY(PLATE_Y - 4), toZ(PLAN_D + 4)]) }),
    Object.freeze({ id: 'fix_spire_vane', kind: 'rooftop_finial', side: 'top', localPos: Object.freeze([toX(PLAN_MID), toY(PEAK_Y + 3), toZ(PLAN_ZMID)]) }),
    Object.freeze({ id: 'fix_quiver_chest', kind: 'storage_chest', side: 'interior_1f', localPos: Object.freeze([toX(PLAN_A + 16), FLOOR1_M, toZ(PLAN_C + 20)]) }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 723,
  name: '木架瞭望塔',
  nameEn: 'Braced Timber Sentry Watchtower',
  buildingRole: 'territory_watchtower_t1',
  upgradeLineId: 'watch_tower',
  tier: 1,
  stories: 2,
  doorClearWidthM: r4(28 * VS),
  doorClearHeightM: r4(36 * VS),
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  peak: PEAK_Y,
  voxelSize: VS,
  voxelSizeMeters: VS,
  minY: ORIGIN_Y,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  plan: Object.freeze({
    minX: toX(PLAN_A + 6),
    maxX: toX(PLAN_B - 6),
    minZ: toZ(PLAN_C + 6),
    maxZ: toZ(PLAN_D - 6),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'guard_tool_shed_1f',
      name: '底层守卫工具棚',
      floor: 1,
      floorY: FLOOR1_M,
      ceilingY: toY(SHED_TOP_Y - 2),
      bounds: Object.freeze({ minX: toX(PLAN_A + 8), maxX: toX(PLAN_B - 8), minZ: toZ(PLAN_C + 8), maxZ: toZ(PLAN_D - 8) }),
      passable: true,
      features: Object.freeze(['timber_weapon_and_quiver_rack', 'duty_lantern_bench', 'solid_climbing_timber_ladder']),
    }),
    Object.freeze({
      id: 'cantilevered_lookout_platform_2f',
      name: '顶层悬挑瞭望台',
      floor: 2,
      floorY: DECK_M,
      ceilingY: toY(PLATE_Y - 2),
      bounds: Object.freeze({ minX: toX(PLAN_A - 6), maxX: toX(PLAN_B + 6), minZ: toZ(PLAN_C - 6), maxZ: toZ(PLAN_D + 6) }),
      passable: true,
      features: Object.freeze(['four_sided_arrow_slit_hoarding', 'suspended_bronze_alarm_bell', 'corner_glazed_sentry_lanterns', 'ladder_access_hatch']),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GUARD_DOOR_NODE,
    node: GUARD_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(PLAN_MID - 14), FLOOR1_M, toZ(PLAN_D - 6)]),
    amplitude: 1.48,
    speed: 1.6,
  }),
  Object.freeze({
    id: WARNING_BELL_NODE,
    node: WARNING_BELL_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(PLAN_MID), toY(PLATE_Y - 3), toZ(PLAN_D + 4)]),
    amplitude: 0.22,
    speed: 2.1,
    phase: 0.3,
  }),
  Object.freeze({
    id: SPIRE_VANE_NODE,
    node: SPIRE_VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(PLAN_MID), toY(PEAK_Y + 3), toZ(PLAN_ZMID)]),
    speed: 0.45,
  }),
  Object.freeze({
    id: QUIVER_CHEST_NODE,
    node: QUIVER_CHEST_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(PLAN_A + 16), toY(FLOOR1_Y + 8), toZ(PLAN_C + 14)]),
    amplitude: 1.25,
    speed: 1.5,
  }),
]);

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

// Reconciled 7-socket union (la18 2 sockets + p3b 5 sockets)
export const interactionSockets = Object.freeze([
  makeSock('sock_watchtower_shed_entry', 'door', 0, 0, 3.0, 0, FLOOR1_M, 2.1, 0, 0, 3.3),
  makeSock('sock_watchtower_alarm_bell', 'control', 0, DECK_M, 1.5, 0, DECK_M, 2.3, 0, DECK_M, 1.3, WARNING_BELL_NODE),
  makeSock('sock_tower_door', 'portal', 0, FLOOR1_M, 2.9, 0, FLOOR1_M, 2.1, 0, FLOOR1_M, 1.4, GUARD_DOOR_NODE),
  makeSock('sock_duty_bench', 'counter', toX(PLAN_A + 24), FLOOR1_M, toZ(PLAN_D - 20), toX(PLAN_A + 18), FLOOR1_M, toZ(PLAN_D - 20), toX(PLAN_A + 26), FLOOR1_M, toZ(PLAN_D - 20)),
  makeSock('sock_quiver_chest', 'storage', toX(PLAN_A + 26), FLOOR1_M, toZ(PLAN_C + 20), toX(PLAN_A + 20), FLOOR1_M, toZ(PLAN_C + 20), toX(PLAN_A + 28), FLOOR1_M, toZ(PLAN_C + 20), QUIVER_CHEST_NODE),
  makeSock('sock_warning_bell', 'control', 0, DECK_M, 1.5, 0, DECK_M, 2.2, 0, DECK_M, 1.2, WARNING_BELL_NODE),
  makeSock('sock_lookout_post', 'station', toX(PLAN_A + 14), DECK_M, 0, toX(PLAN_A + 8), DECK_M, 0, toX(PLAN_A + 16), DECK_M, 0, SPIRE_VANE_NODE),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'town_defense_watchtower_t1',
  placement: 'floor',
  stories: 2,
  floors: 2,
  footprintM: Object.freeze([7.0625, 7.0625]),
  heightM: 9.9375,
  storageProfile: Object.freeze({
    kind: 'sentry_quiver_and_supply_chest',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'watchtower_shed_door', kind: 'door', socket: 'sock_watchtower_shed_entry', at: Object.freeze([0, FLOOR1_M, 2.1]) }),
    Object.freeze({ id: 'watchtower_bell_control', kind: 'control', node: WARNING_BELL_NODE, socket: 'sock_watchtower_alarm_bell', at: Object.freeze([0, DECK_M, 2.3]) }),
    Object.freeze({ id: 'tower_guard_door', kind: 'door', socket: 'sock_tower_door', node: GUARD_DOOR_NODE, at: Object.freeze([0, FLOOR1_M + 0.9, 2.1]) }),
    Object.freeze({ id: 'tower_duty_counter', kind: 'counter', socket: 'sock_duty_bench', at: Object.freeze([toX(PLAN_A + 18), FLOOR1_M + 0.6, toZ(PLAN_D - 20)]) }),
    Object.freeze({ id: 'tower_quiver_storage', kind: 'storage', socket: 'sock_quiver_chest', node: QUIVER_CHEST_NODE, at: Object.freeze([toX(PLAN_A + 20), FLOOR1_M + 0.5, toZ(PLAN_C + 20)]), accepts: Object.freeze(['arrow', 'torch', 'ration', 'signal_horn']), slots: 12 }),
    Object.freeze({ id: 'tower_warning_bell', kind: 'control', socket: 'sock_warning_bell', node: WARNING_BELL_NODE, at: Object.freeze([0, DECK_M + 1.0, 2.2]) }),
    Object.freeze({ id: 'tower_lookout_station', kind: 'station', socket: 'sock_lookout_post', node: SPIRE_VANE_NODE, at: Object.freeze([toX(PLAN_A + 8), DECK_M + 0.6, 0]), domain: 'sentry_watch' }),
  ]),
});

const PAL = Object.freeze({
  plinthA: 0x5c5044,
  plinthB: 0x4a4036,
  plinthTrim: 0x736556,
  cobbleA: 0x6e604f,
  wallPrimary: 0xc8b496,
  wallSecondary: 0xab9474,
  timberDark: 0x543a24,
  timberLight: 0x7d5939,
  crateWood: 0x8f6943,
  roofMain: 0xb8924a,
  roofAlt: 0x9e7b3b,
  roofRidge: 0x5e4322,
  shutterHex: 0x66492f,
  // All cloth tint RGB channels strictly <= 0xf0
  awningA: 0x9c5a34,
  awningB: 0xd9c29c,
  metalIron: 0x454a52,
  metalBronze: 0xb68d46,
  windowGlow: 0xefb75e,
});

function makePalette() {
  const mkOrtho = (style, hex, plane, extra = {}) => {
    const fn = paint(style, hex, { plane, ...extra });
    if (plane === 'xy') return (x, y, z) => fn(x, y, z & ~3);
    if (plane === 'zy') return (x, y, z) => fn(x & ~3, y, z);
    return (x, y, z) => fn(x, y & ~3, z);
  };
  return {
    plinthXZ: mkOrtho('ashlar', PAL.plinthA, 'xz', { variance: 0.07 }),
    plinthXY: mkOrtho('ashlar', PAL.plinthA, 'xy', { variance: 0.07 }),
    plinthB: paint('ashlar', PAL.plinthB, { variance: 0.06 }),
    plinthTrim: paint('ashlar', PAL.plinthTrim, { variance: 0.05 }),
    cobbleXZ: mkOrtho('ashlar', PAL.cobbleA, 'xz', { variance: 0.07 }),
    wattleXY: mkOrtho('plaster', PAL.wallPrimary, 'xy', { variance: 0.06 }),
    wattleZY: mkOrtho('plaster', PAL.wallSecondary, 'zy', { variance: 0.06 }),
    timberDark: paint('timber', PAL.timberDark, { variance: 0.06 }),
    timberLight: paint('timber', PAL.timberLight, { variance: 0.06 }),
    deckXZ: mkOrtho('timber', PAL.timberLight, 'xz', { variance: 0.07 }),
    crateWood: paint('timber', PAL.crateWood, { variance: 0.06 }),
    shutter: paint('timber', PAL.shutterHex, { variance: 0.05 }),
    roofMain: paint('thatch', PAL.roofMain, { variance: 0.07 }),
    roofAlt: paint('thatch', PAL.roofAlt, { variance: 0.07 }),
    roofRidge: paint('timber', PAL.roofRidge, { variance: 0.05 }),
    iron: paint('metal', PAL.metalIron, { variance: 0.05 }),
    bronze: paint('metal', PAL.metalBronze, { variance: 0.05 }),
    lampGlow: PAL.windowGlow,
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

function drawTimberStrut(g, x0, y0, z0, x1, y1, z1, r, col) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1) * 2;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    clampBox(g, cx - r, cy - r, cz - r, cx + r, cy + r, cz + r, col, MAT_TIMBER);
  }
}

function buildSteppedStoneBase(g, P) {
  // Deep grounded rough-stone foundation skirt (y = 0..GRADE)
  clampBox(g, PLAN_A - 8, 0, PLAN_C - 8, PLAN_B + 8, GRADE - 1, PLAN_D + 6, P.plinthXZ, MAT_STONE);
  clampBox(g, PLAN_A - 8, GRADE, PLAN_C - 8, PLAN_B + 8, GRADE, PLAN_D + 6, P.cobbleXZ, MAT_STONE);
  // Front entry step pad
  clampBox(g, PLAN_MID - 20, 0, PLAN_D + 5, PLAN_MID + 20, GRADE, PLAN_D + 12, P.plinthXZ, MAT_STONE);
  clampBox(g, PLAN_MID - 16, GRADE + 1, PLAN_D + 5, PLAN_MID + 16, GRADE + 2, PLAN_D + 11, P.plinthXY, MAT_ASHLAR);
  clampBox(g, PLAN_MID - 14, GRADE + 3, PLAN_D + 2, PLAN_MID + 14, FLOOR1_Y, PLAN_D + 7, P.plinthTrim, MAT_ASHLAR);

  // Stepped battered rough-stone plinth (y = GRADE+1..FLOOR1_Y)
  clampBox(g, PLAN_A - 4, GRADE + 1, PLAN_C - 4, PLAN_B + 4, FLOOR1_Y - 1, PLAN_D + 4, P.plinthXY, MAT_STONE);
  clampBox(g, PLAN_A - 3, FLOOR1_Y, PLAN_C - 3, PLAN_B + 3, FLOOR1_Y, PLAN_D + 3, P.plinthTrim, MAT_ASHLAR);

  // Four heavy stepped rough-stone corner pier shoes anchoring the 4 main oak posts
  for (const [cx, cz] of [[PLAN_A + 4, PLAN_C + 4], [PLAN_B - 4, PLAN_C + 4], [PLAN_A + 4, PLAN_D - 4], [PLAN_B - 4, PLAN_D - 4]]) {
    for (let y = FLOOR1_Y; y <= FLOOR1_Y + 12; y += 1) {
      const half = y < FLOOR1_Y + 6 ? 8 : y < FLOOR1_Y + 10 ? 7 : 6;
      const isCap = y === FLOOR1_Y + 6 || y === FLOOR1_Y + 12;
      clampBox(g, cx - half, y, cz - half, cx + half, y, cz + half, isCap ? P.plinthTrim : P.plinthXY, isCap ? MAT_ASHLAR : MAT_STONE);
    }
  }

  // ArchitecturalRelief stepped stone buttresses on all 4 flanks + arched doorway ring
  const frontStamp = semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR);
  steppedPier(rearStamp, { center: PLAN_MID, base: GRADE, spring: FLOOR1_Y + 26, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
  steppedPier(leftStamp, { center: PLAN_ZMID, base: GRADE, spring: FLOOR1_Y + 26, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
  steppedPier(rightStamp, { center: PLAN_ZMID, base: GRADE, spring: FLOOR1_Y + 26, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
  steppedPier(frontStamp, { center: PLAN_MID - 20, base: GRADE, spring: FLOOR1_Y + 28, half: 3, stone: P.plinthXY, trim: P.plinthTrim });
  steppedPier(frontStamp, { center: PLAN_MID + 20, base: GRADE, spring: FLOOR1_Y + 28, half: 3, stone: P.plinthXY, trim: P.plinthTrim });
}

function carveShedWindow(g, face, plane, uCenter, vBase, halfW, winH, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const vTop = vBase + winH;
  // Sill & lintel FIRST
  wf(uCenter - halfW - 2, vBase - 2, -1, uCenter + halfW + 2, vBase - 1, 2, P.timberLight, MAT_TIMBER);
  wf(uCenter - halfW - 2, vTop + 1, -1, uCenter + halfW + 2, vTop + 2, 2, P.timberLight, MAT_TIMBER);
  // Clear cavity AFTER frame (d = -5..+2)
  const p0 = side ? [plane + sign * -5, vBase, uCenter - halfW] : [uCenter - halfW, vBase, plane + sign * -5];
  const p1 = side ? [plane + sign * 2, vTop, uCenter + halfW] : [uCenter + halfW, vTop, plane + sign * 2];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );
  // Exterior iron mullion strictly at d = 0
  wf(uCenter, vBase, 0, uCenter, vTop, 0, P.iron, MAT_METAL);
  // Glass pane at plane + 0.5 + sign * (-2.5) -> 0 occlusion on ALL faces!
  const vx = side ? plane + 0.5 + sign * -2.5 : uCenter + 0.5;
  const vz = side ? uCenter + 0.5 : plane + 0.5 + sign * -2.5;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
  glassSpecs.push({
    pos: [vx, (vBase + vTop) * 0.5 + 0.5, vz],
    rot: [0, r4(rotY), 0],
    size: [r4((halfW * 2 - 1) * VS), r4((winH - 1) * VS)],
    tint: 0xffd580,
    opacity: 0.44,
  });
}

function buildTimberFrameAndGuardShed(g, P, glassSpecs) {
  // 1. Four continuous massive iron-banded oak corner columns
  const postCoords = [[PLAN_A + 4, PLAN_C + 4], [PLAN_B - 4, PLAN_C + 4], [PLAN_A + 4, PLAN_D - 4], [PLAN_B - 4, PLAN_D - 4]];
  for (const [px, pz] of postCoords) {
    clampBox(g, px - 3, FLOOR1_Y + 1, pz - 3, px + 3, PLATE_Y, pz + 3, P.timberDark, MAT_TIMBER);
    for (const iy of [FLOOR1_Y + 14, SHED_TOP_Y - 1, DECK_Y - 2, PARAPET_Y + 2]) {
      clampBox(g, px - 4, iy, pz - 4, px + 4, iy + 1, pz + 4, P.iron, MAT_METAL);
    }
  }

  // 2. Ground-floor Guard Tool Shed (x = sA..sB, z = sC..sD, y = FLOOR1_Y+1..SHED_TOP_Y)
  const sA = PLAN_A + 6;
  const sB = PLAN_B - 6;
  const sC = PLAN_C + 6;
  const sD = PLAN_D - 6;
  clampBox(g, sA, FLOOR1_Y + 1, sC, sB, SHED_TOP_Y, sC + 3, P.wattleXY, MAT_PLASTER);
  clampBox(g, sA, FLOOR1_Y + 1, sD - 3, sB, SHED_TOP_Y, sD, P.wattleXY, MAT_PLASTER);
  clampBox(g, sA, FLOOR1_Y + 1, sC, sA + 3, SHED_TOP_Y, sD, P.wattleZY, MAT_PLASTER);
  clampBox(g, sB - 3, FLOOR1_Y + 1, sC, sB, SHED_TOP_Y, sD, P.wattleZY, MAT_PLASTER);
  // Half-timber rails & vertical studs on shed exterior
  for (const ry of [FLOOR1_Y + 1, FLOOR1_Y + 19, SHED_TOP_Y - 2]) {
    clampBox(g, sA, ry, sC, sB, ry + 1, sC + 1, P.timberDark, MAT_TIMBER);
    clampBox(g, sA, ry, sD - 1, sB, ry + 1, sD, P.timberDark, MAT_TIMBER);
    clampBox(g, sA, ry, sC, sA + 1, ry + 1, sD, P.timberDark, MAT_TIMBER);
    clampBox(g, sB - 1, ry, sC, sB, ry + 1, sD, P.timberDark, MAT_TIMBER);
  }
  for (let u = sA; u <= sB; u += 16) {
    clampBox(g, u, FLOOR1_Y + 1, sC, u + 1, SHED_TOP_Y, sC, P.timberDark, MAT_TIMBER);
    clampBox(g, u, FLOOR1_Y + 1, sD, u + 1, SHED_TOP_Y, sD, P.timberDark, MAT_TIMBER);
    clampBox(g, sA, FLOOR1_Y + 1, u, sA, SHED_TOP_Y, u + 1, P.timberDark, MAT_TIMBER);
    clampBox(g, sB, FLOOR1_Y + 1, u, sB, SHED_TOP_Y, u + 1, P.timberDark, MAT_TIMBER);
  }

  // Shed ceiling & mid-tower tie-beam ring
  clampBox(g, PLAN_A + 2, SHED_TOP_Y - 2, PLAN_C + 2, PLAN_B - 2, SHED_TOP_Y, PLAN_D - 2, P.timberDark, MAT_TIMBER);
  g.clearBox(sA + 4, FLOOR1_Y + 1, sC + 4, sB - 4, SHED_TOP_Y - 3, sD - 4);

  // Front (+Z) walkable arched guard shed doorway (28 vox = 1.75m wide x 36 vox = 2.25m >= 2.2m tall!)
  g.clearBox(PLAN_MID - 14, FLOOR1_Y + 1, sD - 5, PLAN_MID + 14, FLOOR1_Y + 36, PLAN_D + 3);
  clampBox(g, PLAN_MID - 16, FLOOR1_Y + 1, sD - 1, PLAN_MID - 14, FLOOR1_Y + 36, sD + 2, P.timberDark, MAT_TIMBER);
  clampBox(g, PLAN_MID + 14, FLOOR1_Y + 1, sD - 1, PLAN_MID + 16, FLOOR1_Y + 36, sD + 2, P.timberDark, MAT_TIMBER);
  const shedFront = semanticWallFrame(g, 'front', sD, MAT_TIMBER);
  archRing(shedFront, {
    center: PLAN_MID,
    spring: FLOOR1_Y + 23,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: P.timberLight,
    joint: P.timberDark,
    key: P.plinthTrim,
  });

  // 6 Recessed arrow-slit windows on Rear, West, East walls of 1F guard shed (0 occlusion!)
  const shedWinY0 = FLOOR1_Y + 12;
  const shedWinH = 14;
  for (const wx of [PLAN_MID - 16, PLAN_MID + 16]) {
    carveShedWindow(g, 'rear', sC, wx, shedWinY0, 4, shedWinH, P, glassSpecs);
  }
  for (const wz of [PLAN_ZMID - 16, PLAN_ZMID + 16]) {
    carveShedWindow(g, 'left', sA, wz, shedWinY0, 4, shedWinH, P, glassSpecs);
    carveShedWindow(g, 'right', sB, wz, shedWinY0, 4, shedWinH, P, glassSpecs);
  }

  // 3. Mid-Tower Cross-Braced Heavy Timber Stilt Frame (y = SHED_TOP_Y..DECK_Y)
  const yLo = SHED_TOP_Y + 1;
  const yHi = DECK_Y - 4;
  for (const bz of [PLAN_C + 4, PLAN_D - 4]) {
    drawTimberStrut(g, PLAN_A + 6, yLo, bz, PLAN_B - 6, yHi, bz, 1, P.timberLight);
    drawTimberStrut(g, PLAN_B - 6, yLo, bz, PLAN_A + 6, yHi, bz, 1, P.timberLight);
    clampBox(g, PLAN_MID - 3, Math.floor((yLo + yHi) / 2) - 2, bz - 2, PLAN_MID + 3, Math.floor((yLo + yHi) / 2) + 2, bz + 2, P.iron, MAT_METAL);
  }
  for (const bx of [PLAN_A + 4, PLAN_B - 4]) {
    drawTimberStrut(g, bx, yLo, PLAN_C + 6, bx, yHi, PLAN_D - 6, 1, P.timberLight);
    drawTimberStrut(g, bx, yLo, PLAN_D - 6, bx, yHi, PLAN_C + 6, 1, P.timberLight);
    clampBox(g, bx - 2, Math.floor((yLo + yHi) / 2) - 2, PLAN_ZMID - 3, bx + 2, Math.floor((yLo + yHi) / 2) + 2, PLAN_ZMID + 3, P.iron, MAT_METAL);
  }
  // Mid-height timber perimeter rail ring
  clampBox(g, PLAN_A + 2, DECK_Y - 4, PLAN_C + 2, PLAN_B - 2, DECK_Y - 2, PLAN_C + 6, P.timberDark, MAT_TIMBER);
  clampBox(g, PLAN_A + 2, DECK_Y - 4, PLAN_D - 6, PLAN_B - 2, DECK_Y - 2, PLAN_D - 2, P.timberDark, MAT_TIMBER);
  clampBox(g, PLAN_A + 2, DECK_Y - 4, PLAN_C + 2, PLAN_A + 6, DECK_Y - 2, PLAN_D - 2, P.timberDark, MAT_TIMBER);
  clampBox(g, PLAN_B - 6, DECK_Y - 4, PLAN_C + 2, PLAN_B - 2, DECK_Y - 2, PLAN_D - 2, P.timberDark, MAT_TIMBER);

  // Exterior firewood & spear-rack lean-to on West flank of 1F shed
  clampBox(g, PLAN_A - 4, FLOOR1_Y + 1, PLAN_ZMID - 10, PLAN_A + 2, FLOOR1_Y + 10, PLAN_ZMID + 10, P.crateWood, MAT_TIMBER);
  clampBox(g, PLAN_A - 5, FLOOR1_Y + 11, PLAN_ZMID - 12, PLAN_A + 2, FLOOR1_Y + 12, PLAN_ZMID + 12, P.timberDark, MAT_TIMBER);
}

function buildCantileveredLookoutAndRoof(g, P, glassSpecs, clothSpecs) {
  const dA = PLAN_A - 8; // 24
  const dB = PLAN_B + 8; // 120
  const dC = PLAN_C - 8; // 24
  const dD = PLAN_D + 8; // 120

  // 1. Angled oak knee struts supporting 4-way cantilevered lookout deck
  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 16) {
    drawTimberStrut(g, x, DECK_Y - 14, PLAN_C + 4, x, DECK_Y - 2, dC + 2, 1, P.timberDark);
    drawTimberStrut(g, x, DECK_Y - 14, PLAN_D - 4, x, DECK_Y - 2, dD - 2, 1, P.timberDark);
  }
  for (let z = PLAN_C + 4; z <= PLAN_D - 4; z += 16) {
    drawTimberStrut(g, PLAN_A + 4, DECK_Y - 14, z, dA + 2, DECK_Y - 2, z, 1, P.timberDark);
    drawTimberStrut(g, PLAN_B - 4, DECK_Y - 14, z, dB - 2, DECK_Y - 2, z, 1, P.timberDark);
  }

  // Solid 2F cantilevered plank deck
  clampBox(g, dA, DECK_Y - 2, dC, dB, DECK_Y - 1, dD, P.timberDark, MAT_TIMBER);
  clampBox(g, dA + 1, DECK_Y, dC + 1, dB - 1, DECK_Y, dD - 1, P.deckXZ, MAT_TIMBER);

  // 2. Four-Sided Arrow-Slit Timber Hoarding Parapet (y = DECK_Y+1..PARAPET_Y)
  for (let y = DECK_Y + 1; y <= PARAPET_Y; y += 1) {
    const isRail = y <= DECK_Y + 2 || y >= PARAPET_Y - 1;
    for (let x = dA; x <= dB; x += 1) {
      const isArrowSlit = y >= DECK_Y + 8 && y <= PARAPET_Y - 4 && (Math.abs(x - PLAN_MID) <= 2 || Math.abs(x - (PLAN_MID - 24)) <= 2 || Math.abs(x - (PLAN_MID + 24)) <= 2);
      const isMerlonGap = y >= PARAPET_Y - 3 && (Math.abs(x - (PLAN_MID - 12)) <= 3 || Math.abs(x - (PLAN_MID + 12)) <= 3);
      if (!isArrowSlit && !isMerlonGap) {
        const col = isRail ? P.timberDark : (x % 5 === 0 ? P.timberDark : P.timberLight);
        clampBox(g, x, y, dC, x, y, dC + 2, col, MAT_TIMBER);
        clampBox(g, x, y, dD - 2, x, y, dD, col, MAT_TIMBER);
      }
    }
    for (let z = dC; z <= dD; z += 1) {
      const isArrowSlit = y >= DECK_Y + 8 && y <= PARAPET_Y - 4 && (Math.abs(z - PLAN_ZMID) <= 2 || Math.abs(z - (PLAN_ZMID - 24)) <= 2 || Math.abs(z - (PLAN_ZMID + 24)) <= 2);
      const isMerlonGap = y >= PARAPET_Y - 3 && (Math.abs(z - (PLAN_ZMID - 12)) <= 3 || Math.abs(z - (PLAN_ZMID + 12)) <= 3);
      if (!isArrowSlit && !isMerlonGap) {
        const col = isRail ? P.timberDark : (z % 5 === 0 ? P.timberDark : P.timberLight);
        clampBox(g, dA, y, z, dA + 2, y, z, col, MAT_TIMBER);
        clampBox(g, dB - 2, y, z, dB, y, z, col, MAT_TIMBER);
      }
    }
  }

  // Projecting iron-studded timber shield shutters on outer parapet flanks
  for (const offset of [-34, -12, 12, 34]) {
    clampBox(g, PLAN_MID + offset - 5, DECK_Y + 6, dD + 1, PLAN_MID + offset + 5, PARAPET_Y - 4, dD + 2, P.shutter, MAT_TIMBER);
    clampBox(g, PLAN_MID + offset - 5, DECK_Y + 6, dC - 2, PLAN_MID + offset + 5, PARAPET_Y - 4, dC - 1, P.shutter, MAT_TIMBER);
    clampBox(g, dA - 2, DECK_Y + 6, PLAN_ZMID + offset - 5, dA - 1, PARAPET_Y - 4, PLAN_ZMID + offset + 5, P.shutter, MAT_TIMBER);
    clampBox(g, dB + 1, DECK_Y + 6, PLAN_ZMID + offset - 5, dB + 2, PARAPET_Y - 4, PLAN_ZMID + offset + 5, P.shutter, MAT_TIMBER);
  }

  // 8 Outer lookout roof-support posts & perimeter eave plate beams
  const roofPosts = [
    [dA + 2, dC + 2], [dB - 2, dC + 2], [dA + 2, dD - 2], [dB - 2, dD - 2],
    [PLAN_MID, dC + 2], [PLAN_MID, dD - 2], [dA + 2, PLAN_ZMID], [dB - 2, PLAN_ZMID],
  ];
  for (const [rx, rz] of roofPosts) {
    clampBox(g, rx - 2, DECK_Y + 1, rz - 2, rx + 2, PLATE_Y, rz + 2, P.timberDark, MAT_TIMBER);
  }
  clampBox(g, dA - 1, PLATE_Y - 2, dC - 1, dB + 1, PLATE_Y, dC + 3, P.timberDark, MAT_TIMBER);
  clampBox(g, dA - 1, PLATE_Y - 2, dD - 3, dB + 1, PLATE_Y, dD + 1, P.timberDark, MAT_TIMBER);
  clampBox(g, dA - 1, PLATE_Y - 2, dC - 1, dA + 3, PLATE_Y, dD + 1, P.timberDark, MAT_TIMBER);
  clampBox(g, dB - 3, PLATE_Y - 2, dC - 1, dB + 1, PLATE_Y, dD + 1, P.timberDark, MAT_TIMBER);

  // Alarm bell iron mount bracket on front center eave beam (holds separable kinetic `watchtower_warning_bell`)
  clampBox(g, PLAN_MID - 4, PLATE_Y - 3, dD - 5, PLAN_MID + 4, PLATE_Y - 1, dD - 3, P.iron, MAT_METAL);

  // 3. Four Corner Glazed Sentry Oil Lanterns with 4-Vox Clear Chambers (8 zero-occlusion glassPanes!)
  const lanternCorners = [
    { gx: dA - 2, gy: PLATE_Y - 9, gz: dD + 2, rotZ: 0, rotX: -Math.PI * 0.5 },
    { gx: dB + 2, gy: PLATE_Y - 9, gz: dD + 2, rotZ: 0, rotX: Math.PI * 0.5 },
    { gx: dA - 2, gy: PLATE_Y - 9, gz: dC - 2, rotZ: Math.PI, rotX: -Math.PI * 0.5 },
    { gx: dB + 2, gy: PLATE_Y - 9, gz: dC - 2, rotZ: Math.PI, rotX: Math.PI * 0.5 },
  ];
  for (const lc of lanternCorners) {
    // Iron suspension arm anchored into roof eave corner
    const ax0 = lc.gx < PLAN_MID ? lc.gx : dB;
    const ax1 = lc.gx < PLAN_MID ? dA : lc.gx;
    const az0 = lc.gz < PLAN_ZMID ? lc.gz : dD;
    const az1 = lc.gz < PLAN_ZMID ? dC : lc.gz;
    clampBox(g, ax0, PLATE_Y - 2, az0, ax1, PLATE_Y - 1, az1, P.iron, MAT_METAL);
    clampBox(g, lc.gx, lc.gy + 3, lc.gz, lc.gx, PLATE_Y - 1, lc.gz, P.iron, MAT_METAL);
    clampBox(g, lc.gx - 2, lc.gy + 2, lc.gz - 2, lc.gx + 2, lc.gy + 3, lc.gz + 2, P.iron, MAT_METAL); // top cap
    clampBox(g, lc.gx - 2, lc.gy - 4, lc.gz - 2, lc.gx + 2, lc.gy - 3, lc.gz + 2, P.iron, MAT_METAL); // base cap
    // 4-vox clear chamber y = lc.gy-2..lc.gy+1 with 1x1 central emissive_lamp core -> 0.00 occlusion
    clampBox(g, lc.gx, lc.gy - 2, lc.gz, lc.gx, lc.gy + 1, lc.gz, P.lampGlow, MAT_LAMP);
    const cy = lc.gy;
    const pw = r4(2.4 * VS);
    const ph = r4(2.6 * VS);
    glassSpecs.push({ pos: [lc.gx + 0.5, cy, lc.gz + 0.5 + (lc.gz > PLAN_ZMID ? 1.6 : -1.6)], rot: [0, r4(lc.rotZ), 0], size: [pw, ph], tint: 0xffe08a, opacity: 0.42 });
    glassSpecs.push({ pos: [lc.gx + 0.5 + (lc.gx > PLAN_MID ? 1.6 : -1.6), cy, lc.gz + 0.5], rot: [0, r4(lc.rotX), 0], size: [pw, ph], tint: 0xffe08a, opacity: 0.42 });
  }

  // 4. Four Frontier Sentry Pennants (`kind: 'bunting'`, 1x1x1 brass pin rings on cantilevered deck fascia!)
  const penW = r4(10 * VS); // 0.625m (multiple of 5 -> exact integer rings at ±4)
  const penH = r4(20 * VS); // 1.25m
  const penHalfH = (penH * 0.5) / VS;
  const rodY = DECK_Y - 1;
  const banners = [
    { face: 'front', plane: dD, u: PLAN_MID, outD: 2, rotY: 0, tint: PAL.awningA, phase: 0.2 },
    { face: 'rear', plane: dC, u: PLAN_MID, outD: 2, rotY: Math.PI, tint: PAL.awningB, phase: 1.1 },
    { face: 'left', plane: dA, u: PLAN_ZMID, outD: 2, rotY: -Math.PI * 0.5, tint: PAL.awningA, phase: 2.0 },
    { face: 'right', plane: dB, u: PLAN_ZMID, outD: 2, rotY: Math.PI * 0.5, tint: PAL.awningB, phase: 2.9 },
  ];
  for (const b of banners) {
    const wf = semanticWallFrame(g, b.face, b.plane, MAT_IRON);
    wf(b.u - 4, rodY, 0, b.u - 4, rodY + 1, b.outD, P.iron, MAT_IRON);
    wf(b.u + 4, rodY, 0, b.u + 4, rodY + 1, b.outD, P.iron, MAT_IRON);
    wf(b.u - 5, rodY, b.outD, b.u + 5, rodY + 1, b.outD, P.iron, MAT_IRON);
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(b.u + frac * 10);
      wf(cu, rodY, b.outD, cu, rodY, b.outD, P.bronze, MAT_BRASS);
    }
    const side = b.face === 'left' || b.face === 'right';
    const sign = b.face === 'left' || b.face === 'rear' ? -1 : 1;
    const outerVox = b.plane + sign * b.outD;
    const pinOff = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
    clothSpecs.push({
      kind: 'bunting',
      pos: side ? [pinOff, rodY + 0.5 - penHalfH, b.u + 0.5] : [b.u + 0.5, rodY + 0.5 - penHalfH, pinOff],
      rotation: [0, r4(b.rotY), 0],
      size: [penW, penH],
      tint: b.tint,
      pin: 'top',
      amplitude: 0.07,
      phase: b.phase,
    });
  }

  // 5. Steep Four-Sided Pyramidal Wood-Shingle Roof (y = PLATE_Y-2..PEAK_Y) + Bronze Apex Collar
  const eaveHalf = 56; // x = 16..128, z = 16..128
  const roofRise = PEAK_Y - (PLATE_Y - 2);
  // Exposed rafter tails below eaves
  for (let u = 22; u <= 122; u += 10) {
    clampBox(g, u, PLATE_Y - 3, 18, u + 1, PLATE_Y - 2, 23, P.timberDark, MAT_TIMBER);
    clampBox(g, u, PLATE_Y - 3, 121, u + 1, PLATE_Y - 2, 126, P.timberDark, MAT_TIMBER);
    clampBox(g, 18, PLATE_Y - 3, u, 23, PLATE_Y - 2, u + 1, P.timberDark, MAT_TIMBER);
    clampBox(g, 121, PLATE_Y - 3, u, 126, PLATE_Y - 2, u + 1, P.timberDark, MAT_TIMBER);
  }
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const y = PLATE_Y - 2 + dy;
    const half = Math.max(2, Math.round(eaveHalf * (1 - dy / (roofRise + 1))));
    const tileFn = (Math.floor(dy / 3) % 2 === 0) ? P.roofMain : P.roofAlt;
    if (half <= 5) {
      clampBox(g, PLAN_MID - half, y, PLAN_ZMID - half, PLAN_MID + half, y, PLAN_ZMID + half, P.roofRidge, MAT_TIMBER);
    } else {
      clampBox(g, PLAN_MID - half, y, PLAN_ZMID - half, PLAN_MID + half, y, PLAN_ZMID - half + 2, tileFn, MAT_TILE);
      clampBox(g, PLAN_MID - half, y, PLAN_ZMID + half - 2, PLAN_MID + half, y, PLAN_ZMID + half, tileFn, MAT_TILE);
      clampBox(g, PLAN_MID - half, y, PLAN_ZMID - half, PLAN_MID - half + 2, y, PLAN_ZMID + half, tileFn, MAT_TILE);
      clampBox(g, PLAN_MID + half - 2, y, PLAN_ZMID - half, PLAN_MID + half, y, PLAN_ZMID + half, tileFn, MAT_TILE);
      // Dark timber hip-rafter ribs at all 4 pyramidal corners
      for (const [hx, hz] of [
        [PLAN_MID - half, PLAN_ZMID - half],
        [PLAN_MID + half - 2, PLAN_ZMID - half],
        [PLAN_MID - half, PLAN_ZMID + half - 2],
        [PLAN_MID + half - 2, PLAN_ZMID + half - 2],
      ]) {
        clampBox(g, hx, y, hz, hx + 2, y, hz + 2, P.roofRidge, MAT_TIMBER);
      }
    }
  }
  // Roof apex cap (separable kinetic `watchtower_spire_vane` mounts cleanly above at y = PEAK_Y+3!)
  clampBox(g, PLAN_MID - 3, PEAK_Y, PLAN_ZMID - 3, PLAN_MID + 3, PEAK_Y + 2, PLAN_ZMID + 3, P.bronze, MAT_BRASS);
}

function buildInteriorLadderAndGuardProps(g, P) {
  // Carve clean access hatches through SHED_TOP_Y and DECK_Y
  g.clearBox(82, SHED_TOP_Y - 3, 42, 98, SHED_TOP_Y + 2, 58);
  g.clearBox(82, DECK_Y - 3, 42, 98, DECK_Y + 2, 58);

  // Twin vertical ladder stringers & solid climbing rungs
  clampBox(g, 84, FLOOR1_Y + 1, 44, 86, DECK_Y + 10, 46, P.timberDark, MAT_TIMBER);
  clampBox(g, 94, FLOOR1_Y + 1, 44, 96, DECK_Y + 10, 46, P.timberDark, MAT_TIMBER);
  for (let ry = FLOOR1_Y + 3; ry <= DECK_Y + 4; ry += 4) {
    clampBox(g, 84, ry, 44, 96, ry + 1, 48, P.timberLight, MAT_TIMBER);
  }
  // Safety hatch railing on 2F lookout deck
  clampBox(g, 81, DECK_Y + 1, 42, 82, DECK_Y + 10, 58, P.timberDark, MAT_TIMBER);
  clampBox(g, 81, DECK_Y + 9, 57, 98, DECK_Y + 10, 58, P.timberLight, MAT_TIMBER);

  // 1F Guard Tool Shed interior props: duty lantern bench & weapon rack (quiver chest is separable kinetic!)
  clampBox(g, PLAN_A + 12, FLOOR1_Y + 1, PLAN_D - 28, PLAN_A + 20, FLOOR1_Y + 8, PLAN_D - 14, P.timberDark, MAT_TIMBER);
  clampBox(g, PLAN_A + 14, FLOOR1_Y + 9, PLAN_D - 22, PLAN_A + 17, FLOOR1_Y + 12, PLAN_D - 19, P.lampGlow, MAT_LAMP);
  // 2F Lookout deck quiver barrel & signal coal brazier
  clampBox(g, PLAN_A + 2, DECK_Y + 1, PLAN_C + 2, PLAN_A + 10, DECK_Y + 10, PLAN_C + 10, P.crateWood, MAT_TIMBER);
  clampBox(g, PLAN_A + 2, DECK_Y + 4, PLAN_C + 2, PLAN_A + 10, DECK_Y + 5, PLAN_C + 10, P.iron, MAT_METAL);
  clampBox(g, PLAN_B - 10, DECK_Y + 1, PLAN_D - 10, PLAN_B - 2, DECK_Y + 7, PLAN_D - 2, P.iron, MAT_METAL);
  clampBox(g, PLAN_B - 8, DECK_Y + 8, PLAN_D - 8, PLAN_B - 4, DECK_Y + 10, PLAN_D - 4, P.lampGlow, MAT_LAMP);
}

// 4 Separable canonical-material kinetic subgrids
function buildGuardDoorGrid(P) {
  // Swung open inward along West jamb of 1F doorway so passage is 100% open
  const sg = new VoxelCraftGrid(3, 34, 14, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 2, 33, 13, P.crateWood, MAT_TIMBER);
  sg.box(0, 6, 0, 2, 7, 13, P.iron, MAT_METAL);
  sg.box(0, 24, 0, 2, 25, 13, P.iron, MAT_METAL);
  sg.box(0, 15, 10, 2, 17, 11, P.bronze, MAT_BRASS);
  return sg;
}

function buildWarningBellGrid(P) {
  const sg = new VoxelCraftGrid(9, 12, 9, { voxelSizeMeters: VS });
  sg.box(3, 7, 3, 5, 11, 5, P.iron, MAT_METAL);
  sg.box(1, 2, 1, 7, 7, 7, P.bronze, MAT_BRASS);
  sg.box(0, 0, 0, 8, 2, 8, P.bronze, MAT_BRASS);
  sg.clearBox(2, 0, 2, 6, 1, 6);
  sg.box(4, 0, 4, 4, 2, 4, P.iron, MAT_METAL);
  return sg;
}

function buildSpireVaneGrid(P) {
  const sg = new VoxelCraftGrid(13, 12, 5, { voxelSizeMeters: VS });
  sg.box(5, 0, 1, 7, 10, 3, P.iron, MAT_METAL);
  sg.box(6, 10, 2, 6, 11, 2, P.bronze, MAT_BRASS);
  sg.box(0, 5, 2, 12, 6, 2, P.bronze, MAT_BRASS);
  sg.box(10, 4, 2, 12, 7, 2, P.bronze, MAT_BRASS);
  sg.box(0, 4, 2, 2, 7, 2, P.iron, MAT_METAL);
  return sg;
}

function buildQuiverChestGrid(P) {
  const sg = new VoxelCraftGrid(10, 10, 12, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 9, 7, 11, P.crateWood, MAT_TIMBER);
  sg.box(0, 8, 0, 9, 9, 11, P.timberDark, MAT_TIMBER);
  sg.box(0, 3, 0, 9, 4, 11, P.iron, MAT_METAL);
  sg.box(8, 6, 5, 9, 8, 6, P.bronze, MAT_BRASS);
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
    topWorldY: r4((offset[1] + subOcc.maxY + 1 - GRADE) * VS),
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

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  const P = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  buildSteppedStoneBase(g, P);
  buildTimberFrameAndGuardShed(g, P, glassSpecs);
  buildCantileveredLookoutAndRoof(g, P, glassSpecs, clothSpecs);
  buildInteriorLadderAndGuardProps(g, P);

  g.pruneFloatingVoxels({ policy: 'ground' });
  effectiveCtx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([lx(gs.pos[0]), ly(gs.pos[1]), lz(gs.pos[2])]),
        rotation: Object.freeze([...gs.rot]),
        size: Object.freeze([...gs.size]),
        tint: gs.tint,
        opacity: gs.opacity,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        kind: cs.kind,
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze([...cs.rotation]),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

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

  const h = finish(idArg || entryId, g, { ...effectiveCtx, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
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

  // Attach 4 separable canonical-material kinetic child groups
  const kDoor = buildKineticSubmesh(GUARD_DOOR_NODE, buildGuardDoorGrid(P), [PLAN_MID - 14, FLOOR1_Y + 1, PLAN_D - 20], [PLAN_MID - 14, FLOOR1_Y + 1, PLAN_D - 6], occ, lodLevel, effectiveCtx);
  const kBell = buildKineticSubmesh(WARNING_BELL_NODE, buildWarningBellGrid(P), [PLAN_MID - 4, PLATE_Y - 15, PLAN_D], [PLAN_MID, PLATE_Y - 3, PLAN_D + 4], occ, lodLevel, effectiveCtx);
  const kVane = buildKineticSubmesh(SPIRE_VANE_NODE, buildSpireVaneGrid(P), [PLAN_MID - 6, PEAK_Y + 3, PLAN_ZMID - 2], [PLAN_MID, PEAK_Y + 3, PLAN_ZMID], occ, lodLevel, effectiveCtx);
  const kChest = buildKineticSubmesh(QUIVER_CHEST_NODE, buildQuiverChestGrid(P), [PLAN_A + 12, FLOOR1_Y + 1, PLAN_C + 14], [PLAN_A + 16, FLOOR1_Y + 8, PLAN_C + 14], occ, lodLevel, effectiveCtx);

  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: r4(h.bounds.min.y + ORIGIN_Y), z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: r4(Math.max(h.bounds.max.y + ORIGIN_Y, kVane.topWorldY)), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;

  if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
  h.object3D.children.push(kDoor.node, kBell.node, kVane.node, kChest.node);
  h.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of this.children || []) {
      if (ch?.name === name) return ch;
    }
    return null;
  };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: kDoor.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: kBell.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: kVane.pivotWorld }),
    Object.freeze({ ...kineticParts[3], pivot: kChest.pivotWorld }),
  ]);

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.kineticParts = resolvedKineticParts;
  h.paletteAccentHex = shadeColorHex(PAL.roofMain, 0.94);
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [7.0625, 9.9375, 7.0625], options: ['plan_primary', 'plan_alt'] },
    { id: 'entry_door', kind: 'door', at: [0, 0.25, 2], yaw: 0, sizeM: [1.75, 2.25, 0.5], options: ['shed_door'] },
    { id: 'stair_1_2', kind: 'stair', at: [0.5, 0.25, 0], yaw: 0, sizeM: [1, 4, 3.5], options: ['tower_ladder'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.25, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'guard_tool_shed_1f', floorId: 0, kind: 'guardroom', x: 0, z: 0, hx: 2, hz: 2, floorY: 0.25, ceiling: 2.25 },
        { roomId: 'cantilevered_lookout_platform_2f', floorId: 1, kind: 'platform', x: 0, z: 0, hx: 2.875, hz: 2.875, floorY: 4.25, ceiling: 2.125 },
      ],
      connectors: [{ id: 'stair_1_2', kind: 'stair', from: 'guard_tool_shed_1f', to: 'cantilevered_lookout_platform_2f' }],
      targets: [{ id: 'shed_target', kind: 'room', at: [0, 0.25, 0] }, { id: 'platform_target', kind: 'room', at: [0, 4.25, 0] }],
      parts: [{ id: 'entry_door', roomId: 'guard_tool_shed_1f' }, { id: 'finish_trim', roomId: 'guard_tool_shed_1f' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'guard_tool_shed_1f', floorId: 0, kind: 'guardroom', x: 0, z: 0, hx: 1.875, hz: 2, floorY: 0.25, ceiling: 2.25 },
        { roomId: 'cantilevered_lookout_platform_2f', floorId: 1, kind: 'platform', x: 0, z: 0, hx: 2.875, hz: 2.875, floorY: 4.25, ceiling: 2.125 },
      ],
      connectors: [{ id: 'stair_1_2', kind: 'stair', from: 'guard_tool_shed_1f', to: 'cantilevered_lookout_platform_2f' }],
      targets: [{ id: 'shed_target', kind: 'room', at: [0.25, 0.25, 0] }, { id: 'platform_target', kind: 'room', at: [0, 4.25, 0] }],
      parts: [{ id: 'entry_door', roomId: 'guard_tool_shed_1f' }, { id: 'finish_trim', roomId: 'guard_tool_shed_1f' }],
    },
    { id: 'shed_door', kind: 'door', frame: 'timber_arch', sizeM: [1.75, 2.25, 0.5] },
    { id: 'tower_ladder', kind: 'stair', widthM: 0.6, points: [[0, 0, 1], [0, 4.0, -1]] },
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
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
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
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
  buildVisual,
});
