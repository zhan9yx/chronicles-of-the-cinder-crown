/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_baycliff_villa.js
 * Unified Single Gold Version (Batch L2-Arch #51) - Baycliff Belvedere Villa:
 * `c9_blp_baycliff_belvedere_villa` (海湾崖观景墅 / Baycliff Belvedere Villa).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `iron`, `brass`, `fabric`,
 *   `foliage`, `emissive_lamp`).
 * - Fixes legacy 1-arg `_buildRoomKitBase` arity to 2-arg `_buildRoomKitBase(idArg, ctx)` so
 *   LOD1 genuinely downsamples cleanly.
 * - Preserves flush grounded arched limestone cliff plinth (`minY === 0`, `groundOffsetY = 0`),
 *   three-sided cantilevered timber-lattice south sea-viewing belvedere on diagonal knee-braces,
 *   Mediterranean terracotta hipped roof, continuous terracotta drip stringcourses, louvered
 *   coastal azure shutters, walkable 2-story interior with inset east oak staircase (`>= 12` vox
 *   clear of east windows), and true hollow-flue coastal limestone hearth chimney.
 * - Watertight dry closed-shell carved limestone coastal terrace fountain basin
 *   (`r18_c9_blp_baycliff_belvedere_villa_basin`) with `fluidContainers[]` + `fluidSources[]`
 *   and ZERO static water voxels.
 * - Two separable canonical-material kinetic child groups (`belvedere_villa_iron_gate` swung
 *   estate iron gate leaf + `belvedere_villa_weathervane` copper & brass coastal seagull vane
 *   crowning the belvedere pavilion apex) registered via exact integer voxel offsets to
 *   `ctx.inspectGrid`.
 * - Zero occluded glass across all panes (`+0.5 + sign * (-3.0)` behind exterior mullions,
 *   sills extended inward to `d = -5` grounding `emissive_lamp` backings), zero floating/dropped/
 *   shifted/declipped cloth across brass-collared coastal valances & admiral pennant (`0.00` pin
 *   gap, RGB <= 240), reconciled 4-socket / 4-port union with `AtomicSpec` part symmetry,
 *   `roomKit`, and frozen 10-field `frontageSpec` on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_baycliff_belvedere_villa';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const VS = VOXEL_SIZE;
const DIM_X = 228; // 14.25m
const DIM_Y = 160; // 10.0m
const DIM_Z = 156; // 9.75m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const GATE_NODE = 'belvedere_villa_iron_gate';
const VANE_NODE = 'belvedere_villa_weathervane';

export const facadePlan = Object.freeze({
  a: 20,
  b: 208,
  c: 18,
  d: 118,
  grade: 12,
  plate: 108,
});

const FLOOR1_Y = facadePlan.grade; // 12 -> 0.75m
const FLOOR2_Y = 66; // 4.125m
const PLATE_Y = facadePlan.plate; // 108 -> 6.75m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center: X = 4..223 (220 vox -> cx = 114), Z = 4..151 (148 vox -> cz = 78)
const NOM_CX = 114;
const NOM_CZ = 78;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4(gy * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const GATE_HINGE_X = 89;
const GATE_HINGE_Y = 5;
const GATE_HINGE_Z = 143;

const VANE_X = 114;
const VANE_Y = 130;
const VANE_Z = 133;

// Dry closed-shell limestone coastal garden fountain basin on west front terrace (x = 24..42, z = 120..136, y = 4..18)
const BASIN_CX = 33.5;
const BASIN_CZ = 128.5;
const BASIN_FLOOR_Y = 12;
const BASIN_RIM_Y = 19;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'r18_c9_blp_baycliff_belvedere_villa_basin',
    kind: 'coastal_fountain_basin',
    shape: 'box',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 340,
    spillRimY: nomY(BASIN_RIM_Y),
    center: Object.freeze({ x: nomX(BASIN_CX), y: nomY(15.5), z: nomZ(BASIN_CZ) }),
    floorY: nomY(BASIN_FLOOR_Y),
    rimY: nomY(BASIN_RIM_Y),
    waterLevelY: nomY(17.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: nomX(26), y: nomY(BASIN_FLOOR_Y), z: nomZ(122) }),
      max: Object.freeze({ x: nomX(41), y: nomY(BASIN_RIM_Y), z: nomZ(135) }),
    }),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'r18_c9_blp_baycliff_belvedere_villa_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: nomX(BASIN_CX), y: nomY(BASIN_RIM_Y), z: nomZ(BASIN_CZ) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.42,
      }),
      Object.freeze({
        id: 'r18_c9_blp_baycliff_belvedere_villa_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: nomX(BASIN_CX), y: nomY(21), z: nomZ(122) }),
        normal: Object.freeze({ x: 0, y: -0.5, z: 0.866 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'baycliff_terrace_basin_spout',
    kind: 'wall_spout',
    containerId: 'r18_c9_blp_baycliff_belvedere_villa_basin',
    flowRateLs: 0.9,
    localPos: Object.freeze({ x: nomX(BASIN_CX), y: nomY(21), z: nomZ(122) }),
    normal: Object.freeze({ x: 0, y: -0.5, z: 0.866 }),
    radiusM: 0.12,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 13.75,
  depthM: 9.25,
  storeyHeightsM: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VS),
    r3((PLATE_Y - FLOOR2_Y) * VS),
  ]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.6875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'arched_cliff_plinth_and_cantilever_belvedere_facade',
      planeCoordM: 4.625,
      normal: Object.freeze([0, 0, 1]),
      spanM: 13.75,
      flushFace: false,
      cornerType: 'rusticated_limestone_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'north_garden_portal_and_coastal_chimney_facade',
      planeCoordM: -4.625,
      normal: Object.freeze([0, 0, -1]),
      spanM: 13.75,
      flushFace: false,
      cornerType: 'rusticated_limestone_quoin',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_coastal_shutter_and_terrace_ledge_facade',
      planeCoordM: -6.875,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.25,
      flushFace: false,
      cornerType: 'cliff_terrace_quoin',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_coastal_arcade_and_stair_landing_facade',
      planeCoordM: 6.875,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.25,
      flushFace: false,
      cornerType: 'cliff_terrace_quoin',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'socket_villa_main_portal',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r3(40 * VS),
      clearHeightM: r3(49 * VS),
      localPos: Object.freeze([0, nomY(FLOOR1_Y), nomZ(facadePlan.d)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-6.875, -4.625]),
    Object.freeze([6.875, -4.625]),
    Object.freeze([6.875, 4.625]),
    Object.freeze([-6.875, 4.625]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'cliff_plinth', materialKey: MAT_STONE, surfaceKit: 'rusticated_baycliff_limestone_plinth' }),
    Object.freeze({ zone: 'masonry_trim', materialKey: MAT_ASHLAR, surfaceKit: 'dressed_coastal_limestone_quoin' }),
    Object.freeze({ zone: 'villa_wall', materialKey: MAT_PLASTER, surfaceKit: 'warm_mediterranean_lime_stucco' }),
    Object.freeze({ zone: 'belvedere_and_shutters', materialKey: MAT_TIMBER, surfaceKit: 'cedar_lattice_and_azure_louver' }),
    Object.freeze({ zone: 'roof_and_belt', materialKey: MAT_TILE, surfaceKit: 'terracotta_barrel_hip_roof' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_villa_iron_gate', kind: 'estate_gate', side: 'front', localPos: Object.freeze([nomX(GATE_HINGE_X), nomY(GATE_HINGE_Y), nomZ(GATE_HINGE_Z)]) }),
    Object.freeze({ id: 'fix_villa_weathervane', kind: 'rooftop_weathervane', side: 'roof', localPos: Object.freeze([nomX(VANE_X), nomY(VANE_Y), nomZ(VANE_Z)]) }),
    Object.freeze({ id: 'fix_terrace_basin', kind: 'fluid_container', side: 'front', localPos: Object.freeze([nomX(BASIN_CX), nomY(BASIN_RIM_Y), nomZ(BASIN_CZ)]) }),
    Object.freeze({ id: 'fix_estate_crest', kind: 'wall_plaque', side: 'front', localPos: Object.freeze([nomX(142), nomY(14), nomZ(144)]) }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'kingdom_greyharbor_south',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: Object.freeze([0, 1]),
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VS),
    r3((PLATE_Y - FLOOR2_Y) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_coastal_gallery',
      name: '一楼海崖拱廊大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      boundsVoxels: Object.freeze({ x0: 26, x1: 202, y0: 13, y1: 63, z0: 24, z1: 112 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_sea_parlor',
      name: '二楼海景会客正厅',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      boundsVoxels: Object.freeze({ x0: 26, x1: 202, y0: 67, y1: 107, z0: 24, z1: 112 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_cantilever_belvedere',
      name: '二楼南挑三面观景凉亭',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      boundsVoxels: Object.freeze({ x0: 78, x1: 150, y0: 67, y1: 106, z0: 119, z1: 146 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 170, x1: 190, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 34, z1: 96 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(40 * VS),
      clearHeightMeters: r3(49 * VS),
      boundsVoxels: Object.freeze({ x0: 94, x1: 133, y0: 13, y1: 61, z0: 112, z1: 124 }),
    }),
    Object.freeze({
      id: 'rear_garden_portal',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VS),
      clearHeightMeters: r3(42 * VS),
      boundsVoxels: Object.freeze({ x0: 146, x1: 169, y0: 13, y1: 54, z0: 14, z1: 24 }),
    }),
    Object.freeze({
      id: 'second_belvedere_archway',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(44 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: 92, x1: 135, y0: 67, y1: 102, z0: 112, z1: 122 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_coastal_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 54, x1: 76, y0: 13, y1: 38, z0: 18, z1: 32 }),
      boundsVoxels: Object.freeze({ x0: 62, x1: 68, y0: 18, y1: 146, z0: 14, z1: 20 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  fluidContainers,
  fluidSources,
});

export const spec = Object.freeze({
  id: entryId,
  entryId,
  name: '海湾崖观景墅',
  nameZh: '海湾崖观景墅',
  nameEn: 'Baycliff Belvedere Villa',
  lore: '石灰岩拱券基座顺应海崖落差，三面通透木格观景凉亭挑出南檐，外墙嵌红陶滴水线与防盐雾百叶，入口铁艺庭院门与亭顶铜质海鸥风向标均可联动。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  footprintW: 13.75,
  footprintD: 9.25,
  wallHeightM: 9.4375,
  roofStyle: 'hip_and_gable',
  massingTopology: 'cantilever_belvedere',
  signatureFeature: 'south_cantilever_belvedere',
  voxelSizeMeters: VS,
  frontageSpec,
});

function makePose(x, y, z, yawRad = 0) {
  return Object.freeze({
    position: Object.freeze({ x: r4(x), y: r4(y), z: r4(z) }),
    yawRad,
  });
}

function makeSocket({ id: sid, actionId, role, part, actorAnchor = 'feet', contact, approach, exit, yawRad = 0 }) {
  return Object.freeze({
    id: sid,
    actionId,
    role,
    ...(part ? { part } : {}),
    actorAnchor,
    contactLocal: makePose(contact[0], contact[1], contact[2], yawRad),
    approachLocal: makePose(approach[0], approach[1], approach[2], yawRad),
    exitLocal: makePose(exit[0], exit[1], exit[2], yawRad),
  });
}

export const interactionSockets = Object.freeze([
  makeSocket({
    id: 'socket_villa_main_portal',
    actionId: 'enter_baycliff_belvedere_villa',
    role: 'door',
    contact: [0, nomY(FLOOR1_Y), nomZ(facadePlan.d + 4)],
    approach: [0, nomY(FLOOR1_Y), nomZ(facadePlan.d + 18)],
    exit: [0, nomY(FLOOR1_Y), nomZ(facadePlan.d + 18)],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_villa_iron_gate',
    actionId: 'toggle_villa_iron_gate',
    role: 'control',
    part: GATE_NODE,
    contact: [nomX(GATE_HINGE_X + 6), 0, nomZ(GATE_HINGE_Z + 4)],
    approach: [nomX(GATE_HINGE_X + 6), 0, nomZ(152)],
    exit: [nomX(GATE_HINGE_X + 6), 0, nomZ(152)],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_villa_weathervane',
    actionId: 'inspect_villa_weathervane',
    role: 'control',
    part: VANE_NODE,
    contact: [0, nomY(FLOOR2_Y), nomZ(136)],
    approach: [0, nomY(FLOOR2_Y), nomZ(142)],
    exit: [0, nomY(FLOOR2_Y), nomZ(142)],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_villa_estate_crest',
    actionId: 'read_villa_estate_plaque',
    role: 'text',
    contact: [nomX(142), 0, nomZ(146)],
    approach: [nomX(142), 0, nomZ(152)],
    exit: [nomX(142), 0, nomZ(152)],
    yawRad: Math.PI,
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_villa_main_door',
      kind: 'door',
      socket: 'socket_villa_main_portal',
      at: Object.freeze([0, nomY(FLOOR1_Y), nomZ(facadePlan.d)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'port_villa_iron_gate',
      kind: 'control',
      socket: 'socket_villa_iron_gate',
      node: GATE_NODE,
      at: Object.freeze([nomX(GATE_HINGE_X), nomY(GATE_HINGE_Y), nomZ(GATE_HINGE_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_villa_weathervane',
      kind: 'control',
      socket: 'socket_villa_weathervane',
      node: VANE_NODE,
      at: Object.freeze([nomX(VANE_X), nomY(VANE_Y), nomZ(VANE_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_villa_estate_plaque',
      kind: 'text',
      socket: 'socket_villa_estate_crest',
      at: Object.freeze([nomX(142), nomY(14), nomZ(144)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(GATE_HINGE_X), nomY(GATE_HINGE_Y), nomZ(GATE_HINGE_Z)]),
    amplitude: 1.45,
    speed: 1.35,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(VANE_X), nomY(VANE_Y), nomZ(VANE_Z)]),
    phase: 0.25,
    speed: 0.7,
  }),
]);

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.cells[base + x]) continue;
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

function makeOrtho(style, hex, opts = {}, qStep = 2) {
  const fnXY = paint(style, hex, { plane: 'xy', ...opts });
  const fnZY = paint(style, hex, { plane: 'zy', ...opts });
  const fnXZ = paint(style, hex, { plane: 'xz', ...opts });
  const q = (n) => (qStep > 1 ? Math.floor(n / qStep) * qStep : n);
  return {
    xy: (x, y, z) => fnXY(q(x), q(y), z & ~3),
    zy: (x, y, z) => fnZY(x & ~3, q(y), q(z)),
    xz: (x, y, z) => fnXZ(q(x), y & ~3, q(z)),
  };
}

function resolveFn(brush, plane = 'xy') {
  if (typeof brush === 'function') return brush;
  if (brush && typeof brush === 'object') return brush[plane] || brush.xy || brush.xz;
  return () => brush;
}

function clampBox(g, x0, y0, z0, x1, y1, z1, brush, mat = MAT_ASHLAR, plane = 'xy') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (ax > bx || ay > by || az > bz) return;
  g.box(ax, ay, az, bx, by, bz, resolveFn(brush, plane), mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  const orthoPlane = face === 'left' || face === 'right' ? 'zy' : 'xy';
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const a0 = side ? plane + sign * d0 : u0;
      const a1 = side ? plane + sign * d1 : u1;
      const c0 = side ? u0 : plane + sign * d0;
      const c1 = side ? u1 : plane + sign * d1;
      g.clearBox(Math.min(a0, a1), Math.min(v0, v1), Math.min(c0, c1), Math.max(a0, a1), Math.max(v0, v1), Math.max(c0, c1));
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, resolveFn(col, orthoPlane), mat || defaultMat);
  };
}

function addCoastalLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.ironFn, MAT_IRON);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.bronzeFn, MAT_BRASS);
  clampBox(g, cx - 1, topY - 8, cz - 1, cx + 1, topY - 5, cz + 1, P.lanternGlow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 5, cz + dz, P.ironFn, MAT_FORGED);
    }
  }
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 9, cz + 2, P.bronzeFn, MAT_BRASS);
  clampBox(g, cx, topY - 10, cz, cx, topY - 10, cz, P.bronzeFn, MAT_BRASS);
}

// Arched limestone window: exterior mullions at d = -1..0, glass at plane + 0.5 + sign * (-3.0),
// sill extended inward to d = -5 grounding warm emissive_lamp backing at d = -5!
function addCoastalWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, isFar) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Extended stone/terracotta sill reaching d = -5 so emissive_lamp backing stays 6-connected to ground
  stamp(u0 - 4, vBase - 2, -5, u1 + 4, vBase - 1, 3, P.terracotta, MAT_TILE);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 2, P.limestoneQuoin, MAT_ASHLAR);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 2, P.limestoneQuoin, MAT_ASHLAR);

  // Recessed warm interior window glow seated directly on extended sill at d = -5
  stamp(u0 + 1, vBase, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // Exterior timber mullions at d = -1..0 (strictly separated from glass at d = -3.0)
  if (!isFar) {
    for (let u = u0 + 4; u <= u1 - 4; u += 5) {
      stamp(u, vBase, -1, u, v1 - 1, 0, P.timberDark, MAT_TIMBER);
    }
    for (let v = vBase + 7; v <= v1 - 5; v += 8) {
      stamp(u0, v, -1, u1, v, 0, P.timberDark, MAT_TIMBER);
    }
  }

  // Carved limestone jambs
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.limestoneQuoin, MAT_ASHLAR);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.limestoneQuoin, MAT_ASHLAR);

  // Limestone arch ring or terracotta pediment lintel
  if (halfW >= 7) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: resolveFn(P.limestoneQuoin, side ? 'zy' : 'xy'),
      joint: P.mortarJoint,
      key: resolveFn(P.terracotta, side ? 'zy' : 'xy'),
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.terracotta, MAT_TILE);
    stamp(u0 - 2, v1 + 3, 1, u1 + 2, v1 + 3, 2, P.limestoneQuoin, MAT_ASHLAR);
  }

  // Salt-spray louvered shutters flanking both sides
  const shutterW = 6;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark, MAT_TIMBER);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterBlue, MAT_TIMBER);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterBlue, MAT_TIMBER);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterBlue, MAT_TIMBER);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterBlue, MAT_TIMBER);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterBlue, MAT_TIMBER);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.ironFn, MAT_FORGED);
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.ironFn, MAT_FORGED);
  }

  const paneH = halfW >= 7 ? height - 3.0 : height - 1.0;
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + paneH * 0.5 + 0.3,
    d: -3.0,
    size: [r3((halfW * 2 - 1.4) * VS), r3(paneH * VS)],
    tint: 0xffe4a8,
  });
}

function addBlindReliefArch(stamp, face, uCenter, vBase, halfW, height, P) {
  const side = face === 'left' || face === 'right';
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.limestoneQuoin, MAT_ASHLAR);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.limestoneQuoin, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 3, P.terracotta, MAT_TILE);
  for (let v = vBase + 4; v <= v1 - 4; v += 6) {
    stamp(u0, v, 1, u1, v + 1, 2, P.wallSecondary, MAT_ASHLAR);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.terracotta, MAT_TILE);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.bronzeFn, MAT_BRASS);
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: resolveFn(P.limestoneQuoin, side ? 'zy' : 'xy'),
      joint: P.mortarJoint,
      key: resolveFn(P.terracotta, side ? 'zy' : 'xy'),
    });
  }
}

function addTerracottaStringcourse(stamp, u0, u1, y, P, dentils = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.limestoneQuoin, MAT_ASHLAR);
  stamp(u0, y + 2, 1, u1, y + 3, 4, P.terracotta, MAT_TILE);
  stamp(u0, y + 4, 1, u1, y + 4, 3, P.terracottaDark, MAT_TILE);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 5) {
      stamp(u, y - 1, 1, u + 1, y, 3, P.limestoneQuoin, MAT_ASHLAR);
    }
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.limestoneQuoin, MAT_ASHLAR);
  }
}

// Separable canonical-material wrought-iron estate gate leaf (swung neatly inward along west cheek pier)
function buildIronGateSubGrid(P) {
  const ig = new VoxelCraftGrid(5, 25, 19, VS);
  ig.box(2, 0, 0, 2, 2, 17, P.ironFn, MAT_FORGED);
  ig.box(2, 19, 0, 2, 21, 17, P.ironFn, MAT_FORGED);
  ig.box(2, 0, 0, 2, 22, 1, P.ironFn, MAT_FORGED);
  ig.box(2, 0, 16, 2, 22, 17, P.ironFn, MAT_FORGED);
  ig.box(2, 10, 1, 2, 11, 16, P.ironFn, MAT_IRON);
  for (let pz = 3; pz <= 14; pz += 3) {
    ig.box(2, 2, pz, 2, 22, pz, P.ironFn, MAT_IRON);
    ig.box(2, 23, pz, 2, 24, pz, P.bronzeFn, MAT_BRASS);
  }
  ig.box(1, 12, 7, 3, 16, 10, P.bronzeFn, MAT_BRASS);
  return ig;
}

// Separable canonical-material copper & brass coastal seagull weathervane atop belvedere pavilion
function buildSeagullWeathervaneSubGrid(P) {
  const vg = new VoxelCraftGrid(21, 19, 21, VS);
  // Central spindle & gilded sphere finial
  vg.box(10, 0, 10, 10, 16, 10, P.ironFn, MAT_IRON);
  vg.box(9, 14, 9, 11, 17, 11, P.bronzeFn, MAT_BRASS);
  // Cardinal compass crossbars at y = 4..5
  vg.box(4, 4, 10, 16, 5, 10, P.ironFn, MAT_FORGED);
  vg.box(10, 4, 4, 10, 5, 16, P.ironFn, MAT_FORGED);
  // Rotating arrow shaft at y = 9..10
  vg.box(10, 9, 2, 10, 10, 18, P.bronzeFn, MAT_BRASS);
  vg.box(9, 8, 2, 11, 11, 4, P.bronzeFn, MAT_BRASS);
  vg.box(10, 8, 15, 10, 12, 18, P.copperFn, MAT_BRASS);
  // Sculpted outstretched-wing seagull ornament perched on arrow shaft (y = 11..14)
  vg.box(9, 11, 7, 11, 12, 13, P.gullWhite, MAT_ASHLAR);
  vg.box(5, 12, 9, 15, 13, 11, P.gullWhite, MAT_ASHLAR);
  vg.box(4, 13, 9, 6, 14, 11, P.copperFn, MAT_BRASS);
  vg.box(14, 13, 9, 16, 14, 11, P.copperFn, MAT_BRASS);
  return vg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  const subOcc = measureOccupiedBounds(subGrid);
  if (subOcc.maxVX < subOcc.minVX) return;
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? 0,
    lodStep: (ctx.lodLevel ?? 0) >= 1 ? 2 : 1,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS - pivotWorld[0];
  const shiftY = (oy + subOcc.minVY - occ.minVY) * VS - pivotWorld[1];
  const shiftZ = (oz + subOcc.cz - occ.cz) * VS - pivotWorld[2];
  const buffers = (subHandle.object3D?.buffers || []).map((buf) => {
    const pos = new Float32Array(buf.positions.length);
    for (let i = 0; i < buf.positions.length; i += 3) {
      pos[i] = buf.positions[i] + shiftX;
      pos[i + 1] = buf.positions[i + 1] + shiftY;
      pos[i + 2] = buf.positions[i + 2] + shiftZ;
    }
    return { ...buf, positions: pos };
  });
  const childNode = {
    name: nodeName,
    position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    children: [],
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childNode);
  handle.object3D.getObjectByName = (name) =>
    handle.object3D.children.find((ch) => ch?.name === name) ?? null;
}

function _buildRoomKitBase(idArg = entryId, maybeCtx) {
  const ctx = (typeof idArg === 'string' ? maybeCtx : idArg) || {};
  const assetId = typeof idArg === 'string' ? idArg : (ctx.id || entryId);
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lod >= 1;
  const step = isFar ? 4 : 2;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const { a, b, c, d, grade, plate } = facadePlan;

  const broadStep = isFar ? 6 : 4;
  const P = {
    plinthStone: makeOrtho('ashlar', 0x6b665c, { courseH: 10, blockW: 20, variance: 0.085 }, broadStep),
    plinthDark: makeOrtho('ashlar', 0x524e46, { courseH: 10, blockW: 20, variance: 0.08 }, broadStep),
    plinthTrim: makeOrtho('ashlar', 0x8f887b, { courseH: 6, blockW: 14, variance: 0.065 }, step),
    cobbleFloor: makeOrtho('ashlar', 0x9c9587, { courseH: 8, blockW: 12, variance: 0.075 }, broadStep),
    wallPrimary: makeOrtho('plaster', 0xe8dec7, { variance: 0.075 }, broadStep),
    wallSecondary: makeOrtho('ashlar', 0xd5c8ad, { courseH: 8, blockW: 16, variance: 0.07 }, step),
    limestoneQuoin: makeOrtho('ashlar', 0xb2a58d, { courseH: 6, blockW: 14, variance: 0.07 }, step),
    mortarJoint: shadeColorHex(0x7b7263, 1.0),
    terracotta: makeOrtho('tile', 0xc46341, { courseH: 6, blockW: 12, variance: 0.075 }, step),
    terracottaDark: makeOrtho('tile', 0x9b482e, { courseH: 6, blockW: 12, variance: 0.07 }, step),
    roofTile: makeOrtho('tile', 0xa94f33, { courseH: 8, blockW: 16, variance: 0.085 }, broadStep),
    roofTileAlt: makeOrtho('tile', 0xc26344, { courseH: 8, blockW: 16, variance: 0.08 }, broadStep),
    timberDark: makeOrtho('timber', 0x543b27, { variance: 0.07 }, step),
    timberLight: makeOrtho('timber', 0x886343, { variance: 0.07 }, step),
    timberPlank: makeOrtho('timber', 0x9e7449, { variance: 0.075 }, step),
    shutterBlue: makeOrtho('timber', 0x2b6b84, { variance: 0.065 }, step),
    shutterDark: makeOrtho('timber', 0x1e4c5f, { variance: 0.06 }, step),
    awningBlue: 0x256485, // RGB <= 0xf0
    awningCream: 0xe6dfd0, // RGB <= 0xf0
    awningGold: 0xc89a42, // RGB <= 0xf0
    windowGlow: 0xffd880,
    lanternGlow: 0xffe49c,
    hearthGlow: 0xff7230,
    ironFn: paint('metal', 0x373e46, { variance: 0.06 }),
    bronzeFn: paint('metal', 0xc69645, { variance: 0.065 }),
    roofRidgeBronze: paint('metal', 0xd6ab52, { variance: 0.06 }),
    copperFn: paint('metal', 0x4b7c74, { variance: 0.065 }),
    gullWhite: paint('ashlar', 0xe2ddd0, { variance: 0.04 }),
    foliageA: paint('plaster', 0x3d753b, { variance: 0.08 }),
    foliageB: paint('plaster', 0x619953, { variance: 0.08 }),
    bloomA: paint('plaster', 0xd85d72, { variance: 0.06 }),
    bloomB: paint('plaster', 0xe4ba4c, { variance: 0.06 }),
    velvetTeal: makeOrtho('silk', 0x2d6d7e, { variance: 0.06 }, step),
    mapParchment: makeOrtho('plaster', 0xe3d6b4, { variance: 0.05 }, step),
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED RUSTICATED ARCHED LIMESTONE CLIFF PLINTH (y = 0..12)
  // =========================================================================
  clampBox(g, 8, 0, 8, 220, 4, 128, P.plinthDark, MAT_STONE, 'xy');
  clampBox(g, 14, 4, 12, 214, grade, 124, P.plinthStone, MAT_STONE, 'xy');
  // Coastal cliff rock terrace ledges on west and east flanks reaching x = 4 and x = 223
  clampBox(g, 4, 0, 14, 14, 6, 120, P.plinthDark, MAT_STONE, 'zy');
  clampBox(g, 6, 6, 18, 16, 11, 116, P.plinthStone, MAT_STONE, 'zy');
  clampBox(g, 214, 0, 14, 223, 6, 120, P.plinthDark, MAT_STONE, 'zy');
  clampBox(g, 212, 6, 18, 221, 11, 116, P.plinthStone, MAT_STONE, 'zy');
  // North garden stone terrace apron reaching z = 4
  clampBox(g, 16, 0, 4, 212, 5, 14, P.plinthDark, MAT_STONE, 'xz');
  clampBox(g, 20, 5, 6, 208, 10, 16, P.plinthStone, MAT_STONE, 'xz');
  // South coastal viewing terrace & grand stone entry steps reaching z = 151
  clampBox(g, 74, 0, 124, 154, 4, 148, P.plinthDark, MAT_STONE, 'xz');
  clampBox(g, 84, 0, 124, 144, 12, 134, P.plinthStone, MAT_STONE, 'xz');
  clampBox(g, 86, 0, 135, 142, 9, 139, P.plinthStone, MAT_STONE, 'xz');
  clampBox(g, 88, 0, 140, 140, 6, 144, P.plinthStone, MAT_STONE, 'xz');
  clampBox(g, 90, 0, 145, 138, 3, 151, P.cobbleFloor, MAT_STONE, 'xz');

  // Flanking entry step cheek walls / estate gate piers with limestone coping, crest plaque & bronze finials
  for (const sx of [84, 140]) {
    clampBox(g, sx, 4, 124, sx + 4, 16, 144, P.limestoneQuoin, MAT_ASHLAR, 'zy');
    clampBox(g, sx - 1, 17, 141, sx + 5, 18, 145, P.terracotta, MAT_TILE, 'xy');
    clampBox(g, sx + 1, 19, 142, sx + 3, 21, 144, P.bronzeFn, MAT_BRASS);
  }
  // Gilded brass estate crest plaque on east entrance pier
  clampBox(g, 140, 10, 144, 144, 15, 145, P.bronzeFn, MAT_BRASS);

  // Watertight DRY closed-shell carved limestone coastal fountain basin on SW terrace (ZERO water voxels!)
  clampBox(g, 24, 4, 120, 42, BASIN_RIM_Y, 136, P.limestoneQuoin, MAT_ASHLAR, 'xy');
  clampBox(g, 23, BASIN_RIM_Y - 1, 119, 43, BASIN_RIM_Y, 137, P.plinthTrim, MAT_ASHLAR, 'xz');
  g.clearBox(26, BASIN_FLOOR_Y + 1, 122, 40, BASIN_RIM_Y + 2, 134);
  clampBox(g, 26, BASIN_FLOOR_Y, 122, 40, BASIN_FLOOR_Y, 134, P.plinthDark, MAT_STONE, 'xz');
  // Bronze coastal dolphin wall-spout feeding the dry basin
  clampBox(g, 32, 20, 119, 34, 22, 123, P.bronzeFn, MAT_BRASS);

  // Carved blind cliffside relieving arches cut into the plinth skirt (clear of SW basin at x = 24..42)
  for (const ax of [64, 164, 192]) {
    g.clearBox(ax - 7, 2, 121, ax + 7, 9, 128);
    clampBox(g, ax - 8, 9, 122, ax + 8, 11, 125, P.plinthTrim, MAT_ASHLAR, 'xy');
  }
  for (const ax of [36, 64, 164, 192]) {
    g.clearBox(ax - 7, 2, 6, ax + 7, 8, 14);
    clampBox(g, ax - 8, 8, 10, ax + 8, 10, 14, P.plinthTrim, MAT_ASHLAR, 'xy');
  }
  for (const az of [36, 68, 100]) {
    g.clearBox(6, 2, az - 7, 15, 8, az + 7);
    clampBox(g, 11, 8, az - 8, 15, 10, az + 8, P.plinthTrim, MAT_ASHLAR, 'zy');
    g.clearBox(213, 2, az - 7, 222, 8, az + 7);
    clampBox(g, 213, 8, az - 8, 217, 10, az + 8, P.plinthTrim, MAT_ASHLAR, 'zy');
  }

  // =========================================================================
  // 2. MAIN TWO-STORY LIMESTONE SHELL & INTERIOR FLOORS
  // =========================================================================
  clampBox(g, a, grade, c, b, plate, c + 5, P.wallPrimary, MAT_PLASTER, 'xy');
  clampBox(g, a, grade, d - 5, b, plate, d, P.wallPrimary, MAT_PLASTER, 'xy');
  clampBox(g, a, grade, c, a + 5, plate, d, P.wallPrimary, MAT_PLASTER, 'zy');
  clampBox(g, b - 5, grade, c, b, plate, d, P.wallPrimary, MAT_PLASTER, 'zy');

  // Interior floor finishes: 1F limestone & terracotta checker, 2F warm timber planks
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(g, x, grade, z, Math.min(b - 6, x + 7), grade, Math.min(d - 6, z + 7), alt ? P.cobbleFloor : P.wallSecondary, alt ? MAT_STONE : MAT_ASHLAR, 'xz');
    }
  }
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.timberPlank, MAT_TIMBER, 'xz');
  for (let bx = a + 20; bx <= b - 20; bx += 24) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.timberDark, MAT_TIMBER, 'zy');
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.timberDark, MAT_TIMBER, 'zy');
  }

  // Interior ground-floor limestone colonnade piers supporting 2F gallery
  for (const px of [72, 156]) {
    for (const pz of [52, 84]) {
      clampBox(g, px - 3, grade + 1, pz - 3, px + 3, grade + 3, pz + 3, P.limestoneQuoin, MAT_ASHLAR, 'xy');
      clampBox(g, px - 2, grade + 4, pz - 2, px + 2, FLOOR2_Y - 5, pz + 2, P.wallSecondary, MAT_ASHLAR, 'xy');
      clampBox(g, px - 3, FLOOR2_Y - 4, pz - 3, px + 3, FLOOR2_Y - 3, pz + 3, P.limestoneQuoin, MAT_ASHLAR, 'xy');
    }
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing)
  // =========================================================================
  const fFront = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeft = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fRight = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const [stamp, u0, u1] of [
    [fFront, a, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, d],
  ]) {
    stamp(u0, grade, 1, u1, grade + 3, 2, P.plinthStone, MAT_STONE);
    addTerracottaStringcourse(stamp, u0, u1, grade + 3, P, false);
    stamp(u0, 33, 1, u1, 34, 2, P.limestoneQuoin, MAT_ASHLAR);
    stamp(u0, 75, 1, u1, 76, 2, P.limestoneQuoin, MAT_ASHLAR);
    addTerracottaStringcourse(stamp, u0, u1, 61, P, true);
    addTerracottaStringcourse(stamp, u0, u1, 103, P, true);
    addCornerQuoins(stamp, u0, 1, grade + 8, plate - 5, P);
    addCornerQuoins(stamp, u1, -1, grade + 8, plate - 5, P);
  }

  // --- FRONT (SOUTH) FACADE ---
  for (const px of [30, 76, 90, 138, 152, 198]) {
    steppedPier(fFront, { center: px, base: grade, spring: 60, half: 3, stone: P.limestoneQuoin.xy, trim: P.terracotta.xy });
    steppedPier(fFront, { center: px, base: 66, spring: 102, half: 3, stone: P.limestoneQuoin.xy, trim: P.terracotta.xy });
  }
  g.clearBox(94, grade + 1, d - 6, 133, 61, d + 6);
  archRing(fFront, {
    center: 114,
    spring: 43,
    radius: 20,
    thickness: 4,
    depth: 5,
    stone: P.limestoneQuoin.xy,
    joint: P.mortarJoint,
    key: P.terracotta.xy,
  });
  fFront(90, grade + 1, -2, 93, 60, 3, P.limestoneQuoin, MAT_ASHLAR);
  fFront(134, grade + 1, -2, 137, 60, 3, P.limestoneQuoin, MAT_ASHLAR);
  for (const wx of [53, 175]) {
    addCoastalWindowBay(g, fFront, 'front', d, wx, 24, 9, 28, P, glassSpecs, isFar);
    addCoastalWindowBay(g, fFront, 'front', d, wx, 72, 9, 24, P, glassSpecs, isFar);
  }
  // 2F wide archway opening directly onto cantilevered south belvedere
  g.clearBox(92, FLOOR2_Y + 1, d - 6, 135, 102, d + 4);
  fFront(89, FLOOR2_Y + 1, -2, 91, 102, 2, P.timberDark, MAT_TIMBER);
  fFront(136, FLOOR2_Y + 1, -2, 138, 102, 2, P.timberDark, MAT_TIMBER);
  fFront(89, 101, -2, 138, 102, 2, P.timberDark, MAT_TIMBER);

  // --- REAR (NORTH) FACADE ---
  for (const px of [30, 86, 134, 182, 198]) {
    steppedPier(fRear, { center: px, base: grade, spring: 60, half: 3, stone: P.limestoneQuoin.xy, trim: P.terracotta.xy });
    steppedPier(fRear, { center: px, base: 66, spring: 102, half: 3, stone: P.limestoneQuoin.xy, trim: P.terracotta.xy });
  }
  g.clearBox(146, grade + 1, c - 4, 169, 54, c + 6);
  archRing(fRear, {
    center: 158,
    spring: 42,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.limestoneQuoin.xy,
    joint: P.mortarJoint,
    key: P.terracotta.xy,
  });
  addCoastalWindowBay(g, fRear, 'rear', c, 110, 24, 9, 28, P, glassSpecs, isFar);
  for (const wx of [110, 158]) {
    addCoastalWindowBay(g, fRear, 'rear', c, wx, 72, 9, 24, P, glassSpecs, isFar);
  }
  addBlindReliefArch(fRear, 'rear', 42, 24, 6, 26, P);
  addBlindReliefArch(fRear, 'rear', 42, 72, 6, 22, P);

  // --- LEFT (WEST) FACADE ---
  for (const pz of [28, 56, 80, 108]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 60, half: 3, stone: P.limestoneQuoin.zy, trim: P.terracotta.zy });
    steppedPier(fLeft, { center: pz, base: 66, spring: 102, half: 3, stone: P.limestoneQuoin.zy, trim: P.terracotta.zy });
  }
  for (const wz of [42, 94]) {
    addCoastalWindowBay(g, fLeft, 'left', a, wz, 24, 8, 28, P, glassSpecs, isFar);
    addCoastalWindowBay(g, fLeft, 'left', a, wz, 72, 8, 24, P, glassSpecs, isFar);
  }
  addBlindReliefArch(fLeft, 'left', 68, 24, 6, 28, P);
  addCoastalWindowBay(g, fLeft, 'left', a, 68, 72, 7, 24, P, glassSpecs, isFar);

  // --- RIGHT (EAST) FACADE ---
  for (const pz of [28, 56, 80, 108]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 60, half: 3, stone: P.limestoneQuoin.zy, trim: P.terracotta.zy });
    steppedPier(fRight, { center: pz, base: 66, spring: 102, half: 3, stone: P.limestoneQuoin.zy, trim: P.terracotta.zy });
  }
  for (const wz of [42, 94]) {
    addCoastalWindowBay(g, fRight, 'right', b, wz, 24, 8, 28, P, glassSpecs, isFar);
    addCoastalWindowBay(g, fRight, 'right', b, wz, 72, 8, 24, P, glassSpecs, isFar);
  }
  addBlindReliefArch(fRight, 'right', 68, 24, 6, 28, P);
  addCoastalWindowBay(g, fRight, 'right', b, 68, 72, 7, 24, P, glassSpecs, isFar);

  // =========================================================================
  // 4. THREE-SIDED CANTILEVERED TIMBER-LATTICE SEA-VIEWING BELVEDERE (SOUTH)
  // =========================================================================
  const bx0 = 76;
  const bx1 = 152;
  const bz0 = d + 1; // 119
  const bz1 = 148;

  for (const kx of [78, 90, 138, 150]) {
    clampBox(g, kx - 2, 38, d + 1, kx + 2, 63, d + 3, P.timberDark, MAT_TIMBER, 'xy');
    for (let s = 0; s <= 22; s += 1) {
      const sy = 40 + s;
      const sz = d + 2 + Math.round((s / 22) * 24);
      clampBox(g, kx - 1, sy, sz - 2, kx + 1, sy + 2, sz + 1, P.timberLight, MAT_TIMBER, 'zy');
    }
    clampBox(g, kx - 2, 62, d + 1, kx + 2, 64, bz1, P.timberDark, MAT_TIMBER, 'zy');
    clampBox(g, kx - 2, 50, d + 1, kx + 2, 51, d + 4, P.bronzeFn, MAT_BRASS);
  }
  clampBox(g, bx0, 62, bz1 - 2, bx1, 64, bz1, P.timberDark, MAT_TIMBER, 'xy');

  // Belvedere viewing deck floor & terracotta fascia drip edge
  clampBox(g, bx0, 64, bz0, bx1, 66, bz1, P.timberPlank, MAT_TIMBER, 'xz');
  clampBox(g, bx0 - 1, 64, bz1, bx1 + 1, 65, bz1 + 1, P.terracotta, MAT_TILE, 'xy');
  clampBox(g, bx0 - 1, 64, bz0, bx0, 65, bz1 + 1, P.terracotta, MAT_TILE, 'zy');
  clampBox(g, bx1, 64, bz0, bx1 + 1, 65, bz1 + 1, P.terracotta, MAT_TILE, 'zy');

  // Corner and intermediate carved cedar pavilion columns
  for (const [cx, cz] of [
    [bx0 + 1, bz0 + 1],
    [bx1 - 1, bz0 + 1],
    [bx0 + 1, bz1 - 1],
    [bx1 - 1, bz1 - 1],
    [100, bz1 - 1],
    [128, bz1 - 1],
    [bx0 + 1, 134],
    [bx1 - 1, 134],
  ]) {
    clampBox(g, cx - 1, 67, cz - 1, cx + 1, 106, cz + 1, P.timberDark, MAT_TIMBER, 'xy');
    clampBox(g, cx - 2, 67, cz - 2, cx + 2, 69, cz + 2, P.limestoneQuoin, MAT_ASHLAR, 'xy');
    clampBox(g, cx - 2, 103, cz - 2, cx + 2, 105, cz + 2, P.timberLight, MAT_TIMBER, 'xy');
  }

  // Three-sided timber-lattice balustrade
  clampBox(g, bx0 + 2, 67, bz1 - 1, bx1 - 2, 69, bz1, P.timberDark, MAT_TIMBER, 'xy');
  clampBox(g, bx0 + 2, 80, bz1 - 1, bx1 - 2, 81, bz1, P.timberLight, MAT_TIMBER, 'xy');
  for (let x = bx0 + 4; x <= bx1 - 4; x += 4) {
    clampBox(g, x, 70, bz1 - 1, x + 1, 79, bz1 - 1, P.timberLight, MAT_TIMBER, 'xy');
  }
  clampBox(g, bx0 + 2, 74, bz1 - 1, bx1 - 2, 75, bz1 - 1, P.terracotta, MAT_TILE, 'xy');
  for (const rx of [bx0 + 1, bx1 - 1]) {
    clampBox(g, rx, 67, bz0 + 2, rx, 69, bz1 - 2, P.timberDark, MAT_TIMBER, 'zy');
    clampBox(g, rx, 80, bz0 + 2, rx, 81, bz1 - 2, P.timberLight, MAT_TIMBER, 'zy');
    for (let z = bz0 + 4; z <= bz1 - 4; z += 4) {
      clampBox(g, rx, 70, z, rx, 79, z + 1, P.timberLight, MAT_TIMBER, 'zy');
    }
    clampBox(g, rx, 74, bz0 + 2, rx, 75, bz1 - 2, P.terracotta, MAT_TILE, 'zy');
  }

  // Upper three-sided open timber-lattice frieze
  clampBox(g, bx0, 105, bz0, bx1, 107, bz1, P.timberDark, MAT_TIMBER, 'xy');
  g.clearBox(bx0 + 3, 105, bz0 + 1, bx1 - 3, 106, bz1 - 3);
  clampBox(g, bx0 + 2, 97, bz1 - 1, bx1 - 2, 98, bz1, P.timberLight, MAT_TIMBER, 'xy');
  for (let x = bx0 + 4; x <= bx1 - 4; x += 4) {
    clampBox(g, x, 99, bz1 - 1, x + 1, 104, bz1 - 1, P.timberLight, MAT_TIMBER, 'xy');
  }
  for (const rx of [bx0 + 1, bx1 - 1]) {
    clampBox(g, rx, 97, bz0 + 2, rx, 98, bz1 - 2, P.timberLight, MAT_TIMBER, 'zy');
    for (let z = bz0 + 4; z <= bz1 - 4; z += 4) {
      clampBox(g, rx, 99, z, rx, 104, z + 1, P.timberLight, MAT_TIMBER, 'zy');
    }
  }

  // Clear sea-windscreen glass panes in unobstructed upper side bays of belvedere (between columns z=120..132)
  glassSpecs.push(
    { face: 'left', plane: bx0 + 1, u: 127.0, v: 89.0, d: 0.0, size: [r3(8.5 * VS), r3(13.0 * VS)], tint: 0xd9f1fa },
    { face: 'right', plane: bx1 - 1, u: 127.0, v: 89.0, d: 0.0, size: [r3(8.5 * VS), r3(13.0 * VS)], tint: 0xd9f1fa }
  );

  // Built-in belvedere benches & brass sea-compass viewing pedestal
  clampBox(g, bx0 + 4, 67, bz1 - 6, 98, 73, bz1 - 3, P.timberLight, MAT_TIMBER, 'xy');
  clampBox(g, bx0 + 5, 74, bz1 - 6, 97, 74, bz1 - 3, P.velvetTeal, MAT_FABRIC, 'xz');
  clampBox(g, 130, 67, bz1 - 6, bx1 - 4, 73, bz1 - 3, P.timberLight, MAT_TIMBER, 'xy');
  clampBox(g, 131, 74, bz1 - 6, bx1 - 5, 74, bz1 - 3, P.velvetTeal, MAT_FABRIC, 'xz');
  clampBox(g, 112, 67, 134, 116, 77, 138, P.limestoneQuoin, MAT_ASHLAR, 'xy');
  clampBox(g, 113, 78, 135, 115, 81, 137, P.bronzeFn, MAT_BRASS);
  clampBox(g, 114, 82, 135, 114, 83, 141, P.roofRidgeBronze, MAT_BRASS);

  // Hanging coastal brass lanterns under belvedere eaves & main portal
  addCoastalLantern(g, 92, 61, 123, P);
  addCoastalLantern(g, 136, 61, 123, P);
  addCoastalLantern(g, 88, 104, 144, P);
  addCoastalLantern(g, 140, 104, 144, P);

  // =========================================================================
  // 5. INTERIOR STAIRCASE (INSET >= 14 VOX FROM EAST WALL), NORTH HEARTH & FURNISHINGS
  // =========================================================================
  // Inset east staircase to x = 170..190 (18 vox clear of east wall b = 208 -> 0 east window occlusion!)
  g.clearBox(170, FLOOR2_Y - 2, 32, 192, FLOOR2_Y + 1, 92);
  const stairSteps = 27;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 92 - s * 2;
    clampBox(g, 172, FLOOR1_Y + 1, sz - 1, 190, sy, sz, P.timberPlank, MAT_TIMBER, 'xz');
    clampBox(g, 171, sy + 1, sz, 172, sy + 11, sz, P.timberDark, MAT_TIMBER, 'zy');
    clampBox(g, 171, sy + 11, sz - 1, 172, sy + 12, sz + 1, P.timberLight, MAT_TIMBER, 'zy');
  }
  clampBox(g, 169, FLOOR2_Y + 1, 32, 170, FLOOR2_Y + 12, 92, P.timberDark, MAT_TIMBER, 'zy');
  for (let z = 36; z <= 88; z += 6) {
    g.clearBox(169, FLOOR2_Y + 3, z, 170, FLOOR2_Y + 10, z + 3);
  }

  // North coastal hearth & masonry chimney breast with TRUE HOLLOW FLUE
  clampBox(g, 54, grade + 1, 12, 76, 38, 30, P.plinthStone, MAT_STONE, 'xy');
  g.clearBox(59, grade + 2, 21, 71, 29, 32);
  clampBox(g, 61, grade + 2, 22, 69, grade + 4, 26, P.hearthGlow, MAT_LAMP);
  clampBox(g, 52, 32, 20, 78, 35, 32, P.limestoneQuoin, MAT_ASHLAR, 'xy');
  clampBox(g, 54, 36, 22, 76, 37, 31, P.terracotta, MAT_TILE, 'xy');
  clampBox(g, 58, 38, 11, 72, 144, 24, P.plinthStone, MAT_STONE, 'xy');
  clampBox(g, 56, 143, 9, 74, 145, 26, P.terracotta, MAT_TILE, 'xy');
  clampBox(g, 57, 146, 10, 73, 146, 25, P.limestoneQuoin, MAT_ASHLAR, 'xy');
  g.clearBox(62, 18, 14, 68, 148, 20);

  // 1F coastal chart table, terracotta amphorae, and 2F parlor furnishings
  clampBox(g, 102, grade + 1, 58, 126, grade + 9, 76, P.timberDark, MAT_TIMBER, 'xz');
  g.clearBox(105, grade + 1, 61, 123, grade + 7, 73);
  clampBox(g, 105, grade + 10, 61, 123, grade + 10, 73, P.mapParchment, MAT_FABRIC, 'xz');
  for (const [ax, az] of [[84, 102], [144, 102], [36, 36]]) {
    clampBox(g, ax - 2, grade + 1, az - 2, ax + 2, grade + 8, az + 2, P.terracotta, MAT_TILE, 'xy');
    clampBox(g, ax - 1, grade + 9, az - 1, ax + 1, grade + 11, az + 1, P.terracottaDark, MAT_TILE, 'xy');
  }
  clampBox(g, 96, FLOOR2_Y + 1, 56, 132, FLOOR2_Y + 9, 76, P.timberLight, MAT_TIMBER, 'xz');
  g.clearBox(99, FLOOR2_Y + 1, 59, 129, FLOOR2_Y + 7, 73);
  clampBox(g, 102, FLOOR2_Y + 10, 62, 126, FLOOR2_Y + 10, 70, P.mapParchment, MAT_FABRIC, 'xz');
  clampBox(g, 98, FLOOR2_Y + 1, 46, 130, FLOOR2_Y + 6, 51, P.velvetTeal, MAT_FABRIC, 'xy');
  clampBox(g, 98, FLOOR2_Y + 1, 81, 130, FLOOR2_Y + 6, 86, P.velvetTeal, MAT_FABRIC, 'xy');

  // =========================================================================
  // 6. TERRACOTTA HIP-AND-GABLE VILLA ROOF + BELVEDERE PAVILION ROOF
  // =========================================================================
  const over = 8;
  const rx0 = a - over;
  const rx1 = b + over;
  const rz0 = c - over;
  const rz1 = d + over;
  const rcx = (a + b) * 0.5;
  const rcz = (c + d) * 0.5;
  const halfSpanX = (b - a) * 0.5 + over;
  const halfSpanZ = (d - c) * 0.5 + over;
  const roofRise = 33;

  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, plate - 2, rz0 + 1, x + 1, plate - 1, c, P.timberDark, MAT_TIMBER, 'zy');
    clampBox(g, x, plate - 2, d, x + 1, plate - 1, rz1 - 1, P.timberDark, MAT_TIMBER, 'zy');
  }
  for (let z = rz0 + 4; z <= rz1 - 4; z += 6) {
    clampBox(g, rx0 + 1, plate - 2, z, a, plate - 1, z + 1, P.timberDark, MAT_TIMBER, 'xy');
    clampBox(g, b, plate - 2, z, rx1 - 1, plate - 1, z + 1, P.timberDark, MAT_TIMBER, 'xy');
  }

  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - rcx) / halfSpanX;
      const v = Math.abs(z - rcz) / halfSpanZ;
      const hipT = Math.max(v, Math.max(0, (u - 0.42) / 0.58));
      if (hipT > 1.02) continue;
      const h = plate + Math.round(roofRise * Math.max(0, 1 - hipT));
      const rib = (Math.floor(x / 8) % 2 === 0 && v > 0.08) ? 1 : 0;
      const tileBrush = rib ? P.roofTile.xy : P.roofTileAlt.xy;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, tileBrush, MAT_TILE, 'xy');
    }
  }
  clampBox(g, 70, 141, rcz - 2, 158, 143, rcz + 2, P.terracottaDark, MAT_TILE, 'xy');
  clampBox(g, 72, 144, rcz - 1, 156, 144, rcz + 1, P.roofRidgeBronze, MAT_BRASS);
  for (const fx of [72, 114, 156]) {
    clampBox(g, fx - 1, 144, rcz - 1, fx + 1, 146, rcz + 1, P.bronzeFn, MAT_BRASS);
  }

  // Three-sided cantilevered belvedere pavilion pitched roof
  const brcx = (bx0 + bx1) * 0.5;
  const bHalfX = (bx1 - bx0) * 0.5 + 5;
  for (let z = 114; z <= 151; z += 1) {
    for (let x = bx0 - 5; x <= bx1 + 5; x += 1) {
      const u = Math.abs(x - brcx) / bHalfX;
      const vSouth = Math.max(0, (z - 122) / (151 - 122));
      const t = Math.max(u, vSouth * 0.92);
      const h = plate + Math.round(20 * Math.max(0, 1 - t));
      const rib = Math.floor(x / 8) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, rib ? P.roofTile.xy : P.roofTileAlt.xy, MAT_TILE, 'xy');
    }
  }
  // Belvedere roof bronze ridge pedestal supporting separable kinetic seagull weathervane at (VANE_X, VANE_Y, VANE_Z)
  clampBox(g, brcx - 2, 127, 122, brcx + 2, 129, 136, P.roofRidgeBronze, MAT_BRASS);
  clampBox(g, VANE_X - 2, 128, VANE_Z - 2, VANE_X + 2, 130, VANE_Z + 2, P.copperFn, MAT_BRASS);

  // Coastal planter boxes with bougainvillea blooms on front-east terrace ledge (below window sill y = 24)
  for (const px of [194]) {
    clampBox(g, px - 6, grade + 1, d + 1, px + 6, grade + 6, d + 6, P.terracotta, MAT_TILE, 'xy');
    clampBox(g, px - 5, grade + 7, d + 2, px + 5, grade + 10, d + 5, P.foliageA, MAT_FOLIAGE);
    clampBox(g, px - 3, grade + 8, d + 3, px + 3, grade + 11, d + 5, P.foliageB, MAT_FOLIAGE);
    clampBox(g, px - 4, grade + 9, d + 5, px - 2, grade + 10, d + 6, P.bloomA, MAT_FOLIAGE);
    clampBox(g, px + 2, grade + 9, d + 5, px + 4, grade + 10, d + 6, P.bloomB, MAT_FOLIAGE);
  }

  // Re-assert clear portals and hollow chimney flue
  g.clearBox(94, grade + 1, d - 6, 133, 61, d + 6);
  g.clearBox(146, grade + 1, c - 4, 169, 54, c + 6);
  g.clearBox(92, FLOOR2_Y + 1, d - 6, 135, 102, d + 4);
  g.clearBox(62, 18, 14, 68, 148, 20);

  // =========================================================================
  // 7. COASTAL STRIPED AWNING VALANCES & BELVEDERE EAVE VALANCES (`clothParts`)
  // =========================================================================
  // Sloped timber-and-fabric coastal sun hoods over 1F front flanking windows + vertical `kind: 'awning'` valances
  for (const [idx, ax] of [53, 175].entries()) {
    const rodY = 58;
    const barZ = d + 6;
    // Sloped coastal sun canopy over window hood (y = 58..61, z = d+1..d+6)
    for (let dz = 1; dz <= 6; dz += 1) {
      const cy = 62 - Math.floor(dz * 0.65);
      for (let x = ax - 10; x <= ax + 10; x += 1) {
        const stripeBlue = Math.floor((x - (ax - 10)) / 3) % 2 === 0;
        g.set(x, cy, d + dz, stripeBlue ? P.awningBlue : P.awningCream, MAT_FABRIC);
      }
    }
    // Iron valance bar & 1x1x1 brass pin rings at t = -0.4, 0, +0.4 for width = 20*VS (1.25m -> ±8 vox)
    clampBox(g, ax - 10, rodY, barZ, ax + 10, rodY, barZ, P.ironFn, MAT_IRON);
    clampBox(g, ax - 10, rodY, d + 1, ax - 10, rodY + 1, barZ, P.ironFn, MAT_FORGED);
    clampBox(g, ax + 10, rodY, d + 1, ax + 10, rodY + 1, barZ, P.ironFn, MAT_FORGED);
    for (const dx of [-8, 0, 8]) {
      g.set(ax + dx, rodY, barZ, P.bronzeFn(ax + dx, rodY, barZ), MAT_BRASS);
    }
    const valW = 20 * VS; // 1.25m (multiple of 5 vox -> exact t = ±0.4 collar hit!)
    const valH = 5 * VS; // 0.3125m (bottom at y = 53 -> cleanly above window y = 24..52!)
    clothSpecs.push({
      kind: 'awning',
      pos: [ax + 0.5, rodY - (valH * 0.5) / VS, barZ + 1.05],
      size: [r4(valW), r4(valH)],
      rotation: [0, 0, 0],
      tint: idx % 2 === 0 ? P.awningBlue : P.awningGold,
      pin: 'top',
      amplitude: 0.045,
    });
  }

  // Belvedere south eave coastal valances (`kind: 'awning'`) on brass-collared timber fascia (y = 105, z = bz1)
  for (const [idx, vx] of [90, 114, 138].entries()) {
    const rodY = 105;
    const barZ = bz1 + 1;
    clampBox(g, vx - 10, rodY, bz1, vx + 10, rodY, barZ, P.ironFn, MAT_IRON);
    for (const dx of [-8, 0, 8]) {
      g.set(vx + dx, rodY, barZ, P.bronzeFn(vx + dx, rodY, barZ), MAT_BRASS);
    }
    const valW = 20 * VS; // 1.25m
    const valH = 5 * VS; // 0.3125m
    clothSpecs.push({
      kind: 'awning',
      pos: [vx + 0.5, rodY - (valH * 0.5) / VS, barZ + 1.05],
      size: [r4(valW), r4(valH)],
      rotation: [0, 0, 0],
      tint: idx === 1 ? P.awningCream : P.awningBlue,
      pin: 'top',
      amplitude: 0.045,
    });
  }

  // West 1F coastal terrace window canopy & vertical valance (`kind: 'awning'`)
  {
    const wz = 42;
    const rodY = 58;
    const barX = a - 6;
    for (let dx = 1; dx <= 6; dx += 1) {
      const cy = 62 - Math.floor(dx * 0.65);
      for (let z = wz - 10; z <= wz + 10; z += 1) {
        const stripeBlue = Math.floor((z - (wz - 10)) / 3) % 2 === 0;
        g.set(a - dx, cy, z, stripeBlue ? P.awningBlue : P.awningCream, MAT_FABRIC);
      }
    }
    clampBox(g, barX, rodY, wz - 10, barX, rodY, wz + 10, P.ironFn, MAT_IRON);
    clampBox(g, barX, rodY, wz - 10, a - 1, rodY + 1, wz - 10, P.ironFn, MAT_FORGED);
    clampBox(g, barX, rodY, wz + 10, a - 1, rodY + 1, wz + 10, P.ironFn, MAT_FORGED);
    for (const dz of [-8, 0, 8]) {
      g.set(barX, rodY, wz + dz, P.bronzeFn(barX, rodY, wz + dz), MAT_BRASS);
    }
    const valW = 20 * VS;
    const valH = 5 * VS;
    clothSpecs.push({
      kind: 'awning',
      pos: [barX + 0.05, rodY - (valH * 0.5) / VS, wz + 0.5],
      size: [r4(valW), r4(valH)],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: P.awningBlue,
      pin: 'top',
      amplitude: 0.045,
    });
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  // =========================================================================
  // 8. LOCAL WORLD-SPACE MAPPING, SINGLE inspectGrid & SEPARABLE KINETIC CHILDREN
  // =========================================================================
  const occ = measureOccupiedBounds(g);
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - occ.cx) * VS),
      r4((y - occ.minVY) * VS),
      r4((z - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : (gs.face === 'rear' ? Math.PI : (gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        kind: cs.kind,
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.79),
      })
    )
  );

  const effectiveCtx = { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 };
  effectiveCtx.inspectGrid?.(g, 'root');
  const handle = finish(assetId, g, { ...effectiveCtx, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });

  const gatePivotWorld = local(GATE_HINGE_X + 0.5, GATE_HINGE_Y, GATE_HINGE_Z + 0.5);
  const vanePivotWorld = local(VANE_X + 0.5, VANE_Y, VANE_Z + 0.5);
  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gatePivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: vanePivotWorld }),
  ]);

  // Attach BOTH separable canonical-material kinetic child meshes
  attachKineticChild(handle, GATE_NODE, buildIronGateSubGrid(P), gatePivotWorld, [GATE_HINGE_X - 2, GATE_HINGE_Y, GATE_HINGE_Z - 17], occ, effectiveCtx);
  attachKineticChild(handle, VANE_NODE, buildSeagullWeathervaneSubGrid(P), vanePivotWorld, [VANE_X - 10, VANE_Y, VANE_Z - 10], occ, effectiveCtx);

  // Sync handle.bounds.max.y cleanly to encompass the rooftop seagull weathervane
  const vaneTopWorldY = r4((VANE_Y + 19 - occ.minVY) * VS);
  if (handle.bounds?.max) {
    const updatedBounds = {
      min: { ...handle.bounds.min, y: 0 },
      max: { ...handle.bounds.max, y: Math.max(handle.bounds.max.y, vaneTopWorldY) },
    };
    handle.bounds = updatedBounds;
    handle.object3D.bounds = updatedBounds;
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = runtimeKineticParts;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.75,9.4375,9.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.789,0.75,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.5,0.75,0],"yaw":0,"sizeM":[0.99,4.125,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.8,0.75,0],"yaw":0,"sizeM":[0.99,4.125,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.375,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.392,"z":0,"hx":2.5705,"hz":3.4625,"floorY":0.75,"ceiling":3.25},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.5905,"z":-1.6027,"hx":2.372,"hz":1.8598,"floorY":0.75,"ceiling":3.25},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.5905,"z":1.8797,"hx":2.372,"hz":1.5828,"floorY":0.75,"ceiling":3.25},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.392,"z":0,"hx":2.5705,"hz":3.4625,"floorY":4.125,"ceiling":2.625},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.5905,"z":0,"hx":2.372,"hz":3.4625,"floorY":4.125,"ceiling":2.625}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.8497,0.75,-1.6027],[1.1673,0.75,-1.6027]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.5905,0.75,-0.4868],[2.5905,0.75,0.93]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.8497,4.125,0],[1.1673,4.125,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.392,0.75,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.5905,0.75,-1.6027]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.5905,0.75,1.8797]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.392,4.125,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.5905,4.125,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.375,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.789,"z":0,"hx":2.1735,"hz":3.4625,"floorY":0.75,"ceiling":3.25},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.1935,"z":-1.8797,"hx":2.769,"hz":1.5828,"floorY":0.75,"ceiling":3.25},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.1935,"z":1.6027,"hx":2.769,"hz":1.8598,"floorY":0.75,"ceiling":3.25},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.789,"z":0,"hx":2.1735,"hz":3.4625,"floorY":4.125,"ceiling":2.625},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.1935,"z":0,"hx":2.769,"hz":3.4625,"floorY":4.125,"ceiling":2.625}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.4849,0.75,-1.8797],[0.5321,0.75,-1.8797]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.1935,0.75,-0.93],[2.1935,0.75,0.4868]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.4849,4.125,0],[0.5321,4.125,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.789,0.75,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.1935,0.75,-1.8797]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.1935,0.75,1.6027]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.789,4.125,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.1935,4.125,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
