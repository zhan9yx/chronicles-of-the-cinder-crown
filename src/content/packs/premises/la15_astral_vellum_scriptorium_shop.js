/**
 * @file src/content/packs/premises/la15_astral_vellum_scriptorium_shop.js
 * Unified Single Gold Version (Batch L2-Arch #30) — Astral Vellum Scriptorium Shop:
 * `c1_prem_astral_vellum_scriptorium_shop` (星穹羊皮纸缮写工坊商铺 / Astral Vellum Scriptorium Shop).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `brass`, `silk`,
 *   `emissive_lamp`).
 * - Orthogonal face-tangent coursed ashlar, warm vellum lime plaster, dark walnut half-timber,
 *   and deep blue-grey slate tile craft (`plane: 'xy'|'zy'|'xz'`) preserving slope-ready
 *   `GRADE = 14` (`minY = -0.875m`) grounded stone plinth with front entry steps, left-flank
 *   projecting astral bay footing, and rear bookbinding supply stoop.
 * - True hollowed 2-story walkable interior (1F codex showroom with tall oak bookcases,
 *   counter & scroll reading table; NW oak staircase; 2F bookbinding workshop with screw
 *   book press, scribing table, and vellum drying racks), unobstructed front/rear arched
 *   portals (`0` blocked doors), hollow right-flank stone fireplace flue, 26 deeply recessed
 *   non-occluded glass windows (`0` occluded glass) across all 4 facades + 4 slate roof dormers,
 *   sloped indigo-and-cream striped storefront awning canopies with vertical valances, and
 *   4 stepped-pier guild banners (`0.00 vox` pin gap, `0` sanitizer drops/shifts).
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`scriptorium_roof_astrolabe`
 *   with continuous `mode: 'rotate'` and `scriptorium_swing_sign` with `mode: 'oscillate'`),
 *   reconciled 5-socket / 6-port union (`la15 + r18`), `fluidContainers: []` (0 static water),
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_prem_astral_vellum_scriptorium_shop';
export const entryId = id;

const VS = 1 / 16; // 0.0625m exact binary fraction
const DIM_X = 224;
const DIM_Y = 196;
const DIM_Z = 186;

const GRADE = 14; // 0.875m slope-ready foundation skirt
const FLOOR_1 = GRADE; // 14 -> 0.0m above street grade
const FLOOR_2 = 66; // +3.25m
const PLATE = 116; // +6.375m

const PLAN_A = 38;
const PLAN_B = 182;
const PLAN_C = 34;
const PLAN_D = 138;
const PLAN_MID = 110;
const ROOF_MID_Z = 86;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const ASTRO_NODE = 'scriptorium_roof_astrolabe';
const SIGN_NODE = 'scriptorium_swing_sign';

const NOMINAL_CX = 109.0;
const NOMINAL_CZ = 93.0;
const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));
const toNomX = (gx) => r4((gx - NOMINAL_CX) * VS);
const toNomY = (gy) => r4((gy - GRADE) * VS);
const toNomZ = (gz) => r4((gz - NOMINAL_CZ) * VS);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const fluidContainers = Object.freeze([]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR_2 - FLOOR_1) * VS),
    r3((PLATE - FLOOR_2) * VS),
  ]),
  door: Object.freeze({
    id: 'door_scriptorium_main',
    face: 'front',
    x: PLAN_MID,
    y: GRADE,
    z: PLAN_D,
    widthMeters: r3(20 * VS),
    heightMeters: r3(32 * VS),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'door_scriptorium_main',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(20 * VS),
      clearHeightMeters: r3(32 * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_MID - 10, x1: PLAN_MID + 10, y0: FLOOR_1 + 1, y1: FLOOR_1 + 32, z0: PLAN_D - 5, z1: PLAN_D + 5 }),
    }),
    Object.freeze({
      id: 'door_scriptorium_rear_supply',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(18 * VS),
      clearHeightMeters: r3(29 * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_MID - 9, x1: PLAN_MID + 9, y0: FLOOR_1 + 1, y1: FLOOR_1 + 29, z0: PLAN_C - 5, z1: PLAN_C + 5 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'vellum_codex_showroom_hall',
      name: '一层古籍羊皮卷展售厅',
      story: 1,
      floor: 1,
      floorY: 0,
      ceilingY: r4((FLOOR_2 - FLOOR_1 - 3) * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'scriptorium_bookbinding_workshop',
      name: '二层抄写装帧工坊',
      story: 2,
      floor: 2,
      floorY: r4((FLOOR_2 - FLOOR_1) * VS),
      ceilingY: r4((PLATE - FLOOR_1 - 3) * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
      walkable: true,
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'east_scriptorium_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: PLAN_B - 7, x1: PLAN_B - 1, y0: FLOOR_1 + 1, y1: FLOOR_1 + 14, z0: 81, z1: 91 }),
      boundsVoxels: Object.freeze({ x0: PLAN_B - 3, x1: PLAN_B + 1, y0: FLOOR_1 + 12, y1: 166, z0: 82, z1: 90 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  fluidContainers,
});

function makeSocket(socketId, approach, contact, exit, part) {
  const rec = {
    id: socketId,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

const ASTRO_PIVOT_NOM = Object.freeze([toNomX(PLAN_MID + 0.5), toNomY(PLATE + 46), toNomZ(ROOF_MID_Z + 0.5)]);
const SIGN_PIVOT_NOM = Object.freeze([toNomX(PLAN_B - 12 + 0.5), toNomY(FLOOR_2 + 4), toNomZ(PLAN_D + 15 + 0.5)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: ASTRO_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: ASTRO_PIVOT_NOM,
    speed: 0.4,
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT_NOM,
    amplitude: 0.16,
    speed: 0.65,
  }),
]);

// Reconciled 5-socket union (`la15` primary + `r18` legacy)
export const interactionSockets = Object.freeze([
  makeSocket(
    'astral_scriptorium_station',
    [0, 0, 4.5],
    [0, 0, 3.25],
    [0, 0, 4.5],
  ),
  makeSocket(
    'sock_main_entrance',
    [toNomX(PLAN_MID), 0, toNomZ(PLAN_D + 24)],
    [toNomX(PLAN_MID), 0, toNomZ(PLAN_D + 4)],
    [toNomX(PLAN_MID), 0, toNomZ(PLAN_D - 12)],
  ),
  makeSocket(
    'sock_astrolabe_control',
    [toNomX(PLAN_MID), toNomY(FLOOR_2), toNomZ(ROOF_MID_Z + 12)],
    [toNomX(PLAN_MID), toNomY(FLOOR_2), toNomZ(ROOF_MID_Z + 4)],
    [toNomX(PLAN_MID), toNomY(FLOOR_2), toNomZ(ROOF_MID_Z + 16)],
    ASTRO_NODE,
  ),
  makeSocket(
    'sock_swing_sign',
    [toNomX(PLAN_B - 12), 0, toNomZ(PLAN_D + 22)],
    [toNomX(PLAN_B - 12), 0, toNomZ(PLAN_D + 15)],
    [toNomX(PLAN_B - 12), 0, toNomZ(PLAN_D + 26)],
    SIGN_NODE,
  ),
  makeSocket(
    'sock_scriptorium_loft',
    [toNomX(PLAN_MID + 14), toNomY(FLOOR_2), toNomZ(ROOF_MID_Z + 8)],
    [toNomX(PLAN_MID + 14), toNomY(FLOOR_2), toNomZ(ROOF_MID_Z)],
    [toNomX(PLAN_MID + 14), toNomY(FLOOR_2), toNomZ(ROOF_MID_Z + 12)],
  ),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'astral_scriptorium_trade',
      kind: 'station',
      domain: 'trade',
      socket: 'astral_scriptorium_station',
      at: Object.freeze([0, 0, 3.25]),
    }),
    Object.freeze({
      id: 'door_scriptorium_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toNomX(PLAN_MID), toNomY(FLOOR_1 + 12), toNomZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'control_roof_astrolabe',
      kind: 'control',
      node: ASTRO_NODE,
      socket: 'sock_astrolabe_control',
      at: ASTRO_PIVOT_NOM,
    }),
    Object.freeze({
      id: 'control_swing_sign',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_swing_sign',
      at: SIGN_PIVOT_NOM,
    }),
    Object.freeze({
      id: 'station_scriptorium_loft',
      kind: 'station',
      domain: 'scriptorium',
      socket: 'sock_scriptorium_loft',
      at: Object.freeze([toNomX(PLAN_MID + 14), toNomY(FLOOR_2 + 2), toNomZ(ROOF_MID_Z)]),
    }),
    Object.freeze({
      id: 'text_scriptorium_facade_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toNomX(PLAN_MID), toNomY(FLOOR_1 + 36), toNomZ(PLAN_D + 3)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.25,
  depthM: 8.875,
  storeyHeightsM: Object.freeze([3.25, 3.125]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.4375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'arched_scriptorium_storefront_with_2f_astral_bay',
      planeCoordM: 4.4375,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'stepped_ashlar_buttress_and_walnut_timber_pilaster',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'bookbinding_supply_arch_and_copper_downspouts',
      planeCoordM: -4.4375,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'stepped_ashlar_buttress_and_walnut_timber_pilaster',
    }),
    Object.freeze({
      side: 'left',
      kind: 'projecting_west_astral_bay_window_and_footing',
      planeCoordM: -5.125,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.875,
      flushFace: false,
      cornerType: 'stone_bay_projection_and_hipped_slate_eave',
    }),
    Object.freeze({
      side: 'right',
      kind: 'cut_stone_gable_fireplace_chimney_flank',
      planeCoordM: 5.125,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.875,
      flushFace: false,
      cornerType: 'external_chimney_breast_and_hipped_slate_eave',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_entrance',
      portId: 'door_scriptorium_main',
      role: 'south_arched_scriptorium_portal',
      at: Object.freeze([toNomX(PLAN_MID), 0, toNomZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.25,
      clearHeightM: 2.0,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_astral_vellum_scriptorium_slope_skirt',
      minX: -5.125,
      maxX: 5.125,
      minZ: -4.4375,
      maxZ: 4.4375,
      baseY: -0.875,
      topY: 0,
      profile: 'slope_ready_dressed_ashlar_plinth_with_bay_footing',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'scriptorium_ground_ashlar_masonry',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_dawncrest_warm_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([-0.875, 3.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'scriptorium_upper_vellum_plaster_half_timber',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dawncrest_vellum_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([3.25, 6.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_scriptorium_swing_sign',
      kind: 'hanging_astrolabe_sign',
      at: SIGN_PIVOT_NOM,
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.625,
    }),
    Object.freeze({
      id: 'fix_scriptorium_roof_astrolabe',
      kind: 'roof_ridge_astrolabe_vane',
      at: ASTRO_PIVOT_NOM,
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 9.0,
    }),
    Object.freeze({
      id: 'fix_scriptorium_portal_lantern_w',
      kind: 'brass_street_lantern',
      at: Object.freeze([toNomX(PLAN_MID - 15), toNomY(FLOOR_1 + 24), toNomZ(PLAN_D + 3)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.5,
    }),
    Object.freeze({
      id: 'fix_scriptorium_portal_lantern_e',
      kind: 'brass_street_lantern',
      at: Object.freeze([toNomX(PLAN_MID + 15), toNomY(FLOOR_1 + 24), toNomZ(PLAN_D + 3)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.5,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'astral_vellum_scriptorium_shop',
  name: '星穹羊皮纸缮写工坊商铺',
  nameZh: '星穹羊皮纸缮写工坊商铺',
  nameEn: 'Astral Vellum Scriptorium Shop',
  lore: '两层可租赁石木缮写商铺与观星阁楼，坡地深勒脚承托石砌拱门、条纹雨棚与二层挑出式木格观星窗，深蓝石板瓦四坡顶设采光老虎窗与旋转黄铜星象仪，内含古籍展售厅与抄写装帧工坊。',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'scriptorium_shop',
  stories: 2,
  floors: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: -(GRADE * VS),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VS,
  singleGoldVersion: true,
  frontageSpec,
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.3126, 11.5625, 8.875], options: ['plan_primary', 'plan_alt'] },
    { id: 'scriptorium_stair', kind: 'stair', at: [-3, 0, 0], yaw: 0, sizeM: [1.5, 3.5, 4.5], options: ['stair_oak'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_stone', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'vellum_codex_showroom_hall', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 4.25, hz: 3, floorY: 0, ceiling: 3.0625 },
        { roomId: 'scriptorium_bookbinding_workshop', floorId: 1, kind: 'gallery', x: 0, z: 0, hx: 4.25, hz: 3, floorY: 3.25, ceiling: 2.9375 },
      ],
      connectors: [
        { id: 'scriptorium_stair', kind: 'stair', from: 'vellum_codex_showroom_hall', to: 'scriptorium_bookbinding_workshop' },
      ],
      targets: [
        { id: 'showroom_focus', kind: 'room', at: [0, 0, 0] },
        { id: 'workshop_focus', kind: 'room', at: [0, 3.25, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'vellum_codex_showroom_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'vellum_codex_showroom_hall', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 4.125, hz: 3, floorY: 0, ceiling: 3.0625 },
        { roomId: 'scriptorium_bookbinding_workshop', floorId: 1, kind: 'gallery', x: 0, z: 0, hx: 4.25, hz: 3, floorY: 3.25, ceiling: 2.9375 },
      ],
      connectors: [
        { id: 'scriptorium_stair', kind: 'stair', from: 'vellum_codex_showroom_hall', to: 'scriptorium_bookbinding_workshop' },
      ],
      targets: [
        { id: 'showroom_focus', kind: 'room', at: [0.25, 0, 0] },
        { id: 'workshop_focus', kind: 'room', at: [0, 3.25, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'vellum_codex_showroom_hall' }],
    },
    { id: 'stair_oak', kind: 'stair', widthM: 0.75, points: [[0, 0, -1.75], [0, 3.25, 1.75]] },
    { id: 'trim_stone', kind: 'wall', material: 'ashlar' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

function measureOccupied(g) {
  const { dimX, dimY, dimZ, cells } = g;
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
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
    return;
  }
  g.box(ax, ay, az, bx, by, bz, color, typeof mat === 'string' ? mat : MAT_ASHLAR);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const base = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => {
    if (color === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const pA = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const pB = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(pA[0], pB[0]), Math.min(pA[1], pB[1]), Math.min(pA[2], pB[2]),
        Math.max(pA[0], pB[0]), Math.max(pA[1], pB[1]), Math.max(pA[2], pB[2]),
      );
      return;
    }
    base(u0, v0, d0, u1, v1, d1, color, typeof key === 'string' ? key : defaultMat);
  };
}

function orthoPaint(kind, base, plane, opts = {}) {
  return paint(kind, base, { plane, ...opts });
}

function shiftHandleByGrade(handle, gradeMeters) {
  if (!handle || !Number.isFinite(gradeMeters) || Math.abs(gradeMeters) < 1e-7) return;
  if (handle.bounds) {
    handle.bounds.min.y = r4(handle.bounds.min.y - gradeMeters);
    handle.bounds.max.y = r4(handle.bounds.max.y - gradeMeters);
  }
  if (handle.object3D?.bounds && handle.object3D.bounds !== handle.bounds) {
    handle.object3D.bounds.min.y = r4(handle.object3D.bounds.min.y - gradeMeters);
    handle.object3D.bounds.max.y = r4(handle.object3D.bounds.max.y - gradeMeters);
  }
  const seen = new Set();
  const shiftBufList = (bufs) => {
    if (!Array.isArray(bufs)) return;
    for (const buf of bufs) {
      const pos = buf?.positions;
      if (!pos || seen.has(pos)) continue;
      seen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] -= gradeMeters;
      }
      if (buf.bounds?.min && buf.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y - gradeMeters);
        buf.bounds.max.y = r4(buf.bounds.max.y - gradeMeters);
      }
    }
  };
  shiftBufList(handle.object3D?.buffers);
  shiftBufList(handle.buffers);
  if (handle.object3D) {
    handle.object3D.traverse?.((obj) => {
      const posAttr = obj?.geometry?.attributes?.position;
      if (!posAttr || seen.has(posAttr.array)) return;
      seen.add(posAttr.array);
      const arr = posAttr.array;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] -= gradeMeters;
      }
      posAttr.needsUpdate = true;
      obj.geometry.computeBoundingBox?.();
      obj.geometry.computeBoundingSphere?.();
    });
  }
}

function addBrassStreetLantern(g, x, y, z, mat) {
  clampBox(g, x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron, MAT_FORGED);
  clampBox(g, x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, mat.brass, MAT_BRASS);
  clampBox(g, x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, MAT_LAMP);
  clampBox(g, x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brass, MAT_BRASS);
}

// Recessed shop window with 0 occluded glass across front/rear/left/right faces
function carveShopWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const y1 = y0 + height;
  const u0 = centerAlong - halfW;
  const u1 = centerAlong + halfW;
  const stamp = semanticWallFrame(g, face, wallCoord, MAT_ASHLAR);

  // Clear deep window cavity (d = -7..+2)
  const pIn = wallCoord + sign * -7;
  const pOut = wallCoord + sign * 2;
  if (side) {
    g.clearBox(Math.min(pIn, pOut), y0 + 1, u0 + 1, Math.max(pIn, pOut), y1 - 1, u1 - 1);
  } else {
    g.clearBox(u0 + 1, y0 + 1, Math.min(pIn, pOut), u1 - 1, y1 - 1, Math.max(pIn, pOut));
  }

  // Warm backlit interior glazing panel at d = -5 (leaves d = -4..-2 clear air for glassPane)
  stamp(u0 + 1, y0 + 1, -5, u1 - 1, y1 - 1, -5, mat.windowWarm, MAT_LAMP);

  // Dressed stone sill, corbel brackets, dark walnut jambs & stone lintel
  stamp(u0 - 2, y0 - 2, -1, u1 + 2, y0, 3, mat.trim, MAT_ASHLAR);
  stamp(u0 - 1, y0 - 4, 0, u0 + 1, y0 - 2, 2, mat.trimDark, MAT_ASHLAR);
  stamp(u1 - 1, y0 - 4, 0, u1 + 1, y0 - 2, 2, mat.trimDark, MAT_ASHLAR);

  stamp(u0 - 1, y0, 0, u0, y1 + 1, 2, mat.timberDark, MAT_TIMBER);
  stamp(u1, y0, 0, u1 + 1, y1 + 1, 2, mat.timberDark, MAT_TIMBER);
  stamp(u0 - 2, y1, -1, u1 + 2, y1 + 3, 3, mat.trim, MAT_ASHLAR);

  // Crisp outer cross-mullions at d = -1..0
  const yTransom = y0 + Math.floor(height * 0.55);
  stamp(centerAlong, y0 + 1, -1, centerAlong, y1 - 1, 0, mat.timberDark, MAT_TIMBER);
  stamp(u0 + 1, yTransom, -1, u1 - 1, yTransom, 0, mat.timberDark, MAT_TIMBER);

  glassSpecs.push({
    face,
    plane: wallCoord,
    u: centerAlong + 0.5,
    v: y0 + height * 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VS), r3((height - 2) * VS)],
    tint: 0xadc9d8,
    opacity: 0.4,
  });
}

// Slate roof dormer carved strictly AFTER roof slope assembly
function addSlateDormer(g, cx, zFace, baseY, outSign, mat, glassSpecs) {
  const halfW = 7;
  const h = 15;
  const depth = 16;
  const zBack = zFace - outSign * depth;
  const z0 = Math.min(zFace, zBack);
  const z1 = Math.max(zFace, zBack);

  clampBox(g, cx - halfW, baseY, z0, cx + halfW, baseY + h, z1, mat.plasterXY, MAT_PLASTER);
  // Clear full dormer window cavity extending >= 2 vox behind dormer rear face
  g.clearBox(cx - halfW + 2, baseY + 2, Math.min(zFace + outSign * 2, zBack - outSign * 2), cx + halfW - 2, baseY + h - 2, Math.max(zFace + outSign * 2, zBack - outSign * 2));
  // Warm interior backlit pane at d = -4
  clampBox(g, cx - halfW + 2, baseY + 2, zFace - outSign * 4, cx + halfW - 2, baseY + h - 2, zFace - outSign * 4, mat.windowWarm, MAT_LAMP);

  // Stone sill, timber jambs, central mullion & pitched slate dormer roof
  clampBox(g, cx - halfW - 1, baseY, zFace, cx + halfW + 1, baseY + 1, zFace + outSign * 2, mat.trim, MAT_ASHLAR);
  clampBox(g, cx - halfW, baseY + 1, zFace, cx - halfW + 1, baseY + h - 1, zFace + outSign, mat.timberDark, MAT_TIMBER);
  clampBox(g, cx + halfW - 1, baseY + 1, zFace, cx + halfW, baseY + h - 1, zFace + outSign, mat.timberDark, MAT_TIMBER);
  clampBox(g, cx, baseY + 2, zFace, cx, baseY + h - 2, zFace, mat.timberDark, MAT_TIMBER);
  for (let step = 0; step <= halfW + 2; step += 1) {
    const ry = baseY + h + step;
    const span = halfW + 2 - step;
    clampBox(g, cx - span, ry, z0 - 1, cx + span, ry, z1 + 1, mat.roofSlate, MAT_TILE);
    clampBox(g, cx - span, ry, zFace + outSign, cx + span, ry, zFace + outSign * 2, mat.timberDark, MAT_TIMBER);
  }

  glassSpecs.push({
    face: outSign > 0 ? 'front' : 'rear',
    plane: zFace,
    u: cx + 0.5,
    v: baseY + h * 0.5,
    d: -2.2,
    size: [r3((halfW * 2 - 4) * VS), r3((h - 4) * VS)],
    tint: 0xadc9d8,
    opacity: 0.4,
  });
}

function addDownspout(g, x, z, y0, y1, outSign, mat) {
  const pz = z + outSign * 2;
  clampBox(g, x - 1, y0, pz, x, y1, pz + outSign, mat.copper, MAT_FORGED);
  clampBox(g, x - 2, y1 - 2, z + outSign, x + 1, y1 + 1, pz + outSign * 2, mat.copper, MAT_FORGED);
  for (let by = y0 + 12; by < y1 - 6; by += 20) {
    clampBox(g, x - 2, by, z + outSign, x + 1, by + 1, pz + outSign, mat.iron, MAT_FORGED);
  }
  clampBox(g, x - 1, y0, pz, x, y0 + 3, pz + outSign * 3, mat.copper, MAT_FORGED);
}

// Sloped indigo-and-cream striped scriptorium storefront awning over arched display window
function addStorefrontAwning(g, x0, x1, topY, wallZ, projZ, mat, clothSpecs, valanceHeightM) {
  clampBox(g, x0, topY, wallZ + 1, x1, topY + 2, wallZ + 2, mat.timberDark, MAT_TIMBER);
  const midX = Math.round((x0 + x1) * 0.5);
  for (const ax of [x0 + 2, midX, x1 - 2]) {
    clampBox(g, ax, topY - 4, wallZ + 1, ax, topY, wallZ + 2, mat.timberDark, MAT_TIMBER);
    clampBox(g, ax, topY - 2, wallZ + 1, ax, topY - 1, wallZ + projZ, mat.iron, MAT_FORGED);
  }
  for (let dz = 1; dz <= projZ; dz += 1) {
    const sy = topY + 1 - Math.floor((dz / projZ) * 4);
    for (let x = x0; x <= x1; x += 1) {
      const stripe = Math.floor((x - x0) / 5) % 2 === 0;
      g.box(x, sy, wallZ + dz, x, sy + 1, wallZ + dz, stripe ? mat.awningIndigo : mat.awningCream, MAT_TILE);
    }
  }
  const eaveY = topY - 3;
  const eaveZ = wallZ + projZ;
  clampBox(g, x0, eaveY, eaveZ - 1, x1, eaveY + 1, eaveZ, mat.timberDark, MAT_TIMBER);
  // Contrasting brass suspension collars at t = -0.4, 0, +0.4 for 0.00 vox cloth pin gap
  const widthVox = x1 - x0 - 2;
  const centerX = (x0 + x1) * 0.5;
  for (const t of [-0.4, 0, 0.4]) {
    const bx = Math.round(centerX + t * widthVox);
    clampBox(g, bx, eaveY, eaveZ, bx, eaveY + 1, eaveZ + 1, mat.brass, MAT_BRASS);
  }
  const widthM = r3(widthVox * VS);
  const halfH = valanceHeightM * 0.5;
  clothSpecs.push({
    pos: [centerX + 0.5, eaveY + 0.5 - halfH / VS, eaveZ + 0.5],
    size: [widthM, valanceHeightM],
    rotation: [0, 0, 0],
    tint: mat.awningIndigo,
    pin: 'top',
    kind: 'awning',
    amplitude: 0.036,
  });
}

// Generic separable compact VoxelCraftGrid kinetic submesh builder (exact offset alignment in runtime + CVOX)
function buildKineticSubmesh(nodeName, subGrid, offset, pivotGrid, rootOcc, refY, lodLevel, ctx) {
  ctx?.inspectGrid?.(subGrid, nodeName, offset);
  const subOcc = measureOccupied(subGrid);
  const subRes = buildCraftAssetHandle(`${entryId}_${nodeName}`, subGrid, { lodLevel, groundOffsetY: 0 });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const pivotWorld = [
    r4((pivotGrid[0] - rootOcc.cx) * VS),
    r4((pivotGrid[1] - refY) * VS),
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

function buildRoofAstrolabeGrid(mat) {
  // Compact 19x24x19 grid sitting atop ridge base at (PLAN_MID - 9, PLATE + 46, ROOF_MID_Z - 9)
  const gA = new VoxelCraftGrid(19, 24, 19, { voxelSizeMeters: VS });
  const cx = 9;
  const cz = 9;
  // Central verdigris-copper & brass spindle
  clampBox(gA, cx, 0, cz, cx, 22, cz, mat.copper, MAT_FORGED);
  clampBox(gA, cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, mat.brass, MAT_BRASS);
  // Cardinal brass compass arms (y = 9)
  clampBox(gA, cx - 8, 9, cz, cx + 8, 9, cz, mat.brass, MAT_BRASS);
  clampBox(gA, cx, 9, cz - 8, cx, 9, cz + 8, mat.brass, MAT_BRASS);
  // Equatorial & meridian gilded brass armillary rings (y = 11..21)
  const ringY = 16;
  for (let d = -5; d <= 5; d += 1) {
    for (let e = -5; e <= 5; e += 1) {
      const r = Math.hypot(d, e);
      if (r >= 4.2 && r <= 5.4) {
        gA.set(cx + d, ringY + e, cz, mat.brass, MAT_BRASS);
        gA.set(cx, ringY + e, cz + d, mat.brass, MAT_BRASS);
      }
    }
  }
  // Crescent & star pointer arrow at top
  clampBox(gA, cx - 7, ringY, cz, cx + 7, ringY, cz, mat.copper, MAT_FORGED);
  clampBox(gA, cx - 3, ringY + 1, cz, cx + 3, ringY + 2, cz, mat.brass, MAT_BRASS);
  clampBox(gA, cx, 21, cz, cx, 23, cz, mat.brass, MAT_BRASS);
  return gA;
}

function buildSwingSignGrid(mat) {
  // Compact 5x20x17 grid suspended from front-right wrought-iron bracket arm at signX = PLAN_B - 12
  const gS = new VoxelCraftGrid(5, 20, 17, { voxelSizeMeters: VS });
  const cx = 2;
  const cz = 8;
  // Vertical forged-iron suspension stem (y = 14..19)
  clampBox(gS, cx, 14, cz, cx, 19, cz, mat.iron, MAT_FORGED);
  clampBox(gS, cx - 1, 18, cz - 1, cx + 1, 19, cz + 1, mat.brass, MAT_BRASS);
  // Concentric gilded brass astrolabe ring & star cross (y = 0..14)
  const ry = 7;
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      const r = Math.hypot(dy, dz);
      if ((r >= 5.5 && r <= 7.2) || (r >= 2.4 && r <= 3.6)) {
        gS.set(cx, ry + dy, cz + dz, mat.brass, MAT_BRASS);
        if (r >= 5.8 && r <= 6.8) {
          gS.set(cx - 1, ry + dy, cz + dz, mat.iron, MAT_FORGED);
          gS.set(cx + 1, ry + dy, cz + dz, mat.iron, MAT_FORGED);
        }
      } else if (r < 2.4) {
        gS.set(cx, ry + dy, cz + dz, mat.awningIndigo, MAT_SILK);
      }
    }
  }
  clampBox(gS, cx, ry - 6, cz, cx, ry + 6, cz, mat.brass, MAT_BRASS);
  clampBox(gS, cx, ry, cz - 6, cx, ry, cz + 6, mat.brass, MAT_BRASS);
  return gS;
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const mat = {
    plinthXY: orthoPaint('ashlar', 0x555963, 'xy', { courseH: 8, blockW: 18, mortar: false, variance: 0.05 }),
    plinthZY: orthoPaint('ashlar', 0x555963, 'zy', { courseH: 8, blockW: 18, mortar: false, variance: 0.05 }),
    plinthXZ: orthoPaint('ashlar', 0x555963, 'xz', { courseH: 8, blockW: 18, mortar: false, variance: 0.05 }),
    plinthCap: orthoPaint('ashlar', 0x737882, 'xz', { courseH: 8, blockW: 16, mortar: false, variance: 0.05 }),
    stoneXY: orthoPaint('ashlar', 0x9b968c, 'xy', { courseH: 10, blockW: 20, mortar: false, variance: 0.055 }),
    stoneZY: orthoPaint('ashlar', 0x9b968c, 'zy', { courseH: 10, blockW: 20, mortar: false, variance: 0.055 }),
    stoneDark: 0x7d7970,
    plasterXY: orthoPaint('plaster', 0xdcd2be, 'xy', { variance: 0.045 }),
    plasterZY: orthoPaint('plaster', 0xdcd2be, 'zy', { variance: 0.045 }),
    trim: 0xc4bca9,
    trimDark: 0x968f80,
    timber: 0x593d28,
    timberDark: 0x3b2718,
    timberLight: 0x7d593c,
    iron: 0x2a2f38,
    copper: 0x43706a,
    brass: 0xd4a438,
    roofSlate: orthoPaint('tile', 0x2e3f54, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.055 }),
    roofSlateAlt: orthoPaint('tile', 0x253548, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.055 }),
    roofRidge: 0x1e2a38,
    floorStone: orthoPaint('ashlar', 0x807c75, 'xz', { courseH: 10, blockW: 16, mortar: false, variance: 0.05 }),
    floorWood: orthoPaint('timber', 0x6e4d32, 'xz', { plankW: 6, plankLen: 26, variance: 0.05 }),
    vellum: 0xe6dac0,
    bookCrimson: 0x8c2f2b,
    bookIndigo: 0x2b436e,
    bookEmerald: 0x2f6148,
    awningIndigo: 0x284066,
    awningCream: 0xdccfa8,
    bannerGold: 0xc99a3a,
    lampGlow: shadeColorHex(0xffd478, 1.0),
    windowWarm: 0xffd896,
  };

  const stampFront = semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  const stampRear = semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  const stampLeft = semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR);
  const stampRight = semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR);

  // =========================================================================
  // 1. SLOPE-READY ASHLAR PLINTH, FRONT ENTRY STEPS & BAY FOOTING (SOLID TO gy=0)
  // =========================================================================
  clampBox(g, PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinthXY, MAT_STONE);
  clampBox(g, PLAN_A - 4, 0, PLAN_C - 4, PLAN_A - 2, GRADE, PLAN_D + 4, mat.plinthZY, MAT_STONE);
  clampBox(g, PLAN_B + 2, 0, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinthZY, MAT_STONE);
  clampBox(g, PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 6, PLAN_D + 5, mat.plinthXZ, MAT_STONE);
  clampBox(g, PLAN_A - 4, GRADE - 2, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, mat.plinthCap, MAT_ASHLAR);

  // Front stone porch landing & entry steps grounded to gy=0
  clampBox(g, PLAN_MID - 18, 0, PLAN_D + 1, PLAN_MID + 18, GRADE, PLAN_D + 11, mat.plinthXY, MAT_STONE);
  clampBox(g, PLAN_MID - 19, GRADE - 1, PLAN_D + 1, PLAN_MID + 19, GRADE, PLAN_D + 11, mat.trim, MAT_ASHLAR);
  for (let step = 0; step < 7; step += 1) {
    const sy = Math.max(2, GRADE - step * 2);
    clampBox(g, PLAN_MID - 15, 0, PLAN_D + 12 + step * 2, PLAN_MID + 15, sy, PLAN_D + 13 + step * 2, mat.plinthXY, MAT_STONE);
    clampBox(g, PLAN_MID - 15, sy, PLAN_D + 12 + step * 2, PLAN_MID + 15, sy, PLAN_D + 13 + step * 2, mat.plinthCap, MAT_ASHLAR);
  }
  for (const sx of [PLAN_MID - 18, PLAN_MID + 16]) {
    clampBox(g, sx, 0, PLAN_D + 11, sx + 2, GRADE + 5, PLAN_D + 24, mat.plinthCap, MAT_ASHLAR);
  }

  // Left-flank projecting astral bay-window solid stone footing grounded to gy=0
  clampBox(g, PLAN_A - 10, 0, 74, PLAN_A - 1, GRADE + 8, 98, mat.plinthZY, MAT_STONE);
  clampBox(g, PLAN_A - 11, GRADE + 7, 73, PLAN_A - 1, GRADE + 9, 99, mat.trim, MAT_ASHLAR);

  // Rear service stone step landing grounded to gy=0
  clampBox(g, PLAN_MID - 14, 0, PLAN_C - 12, PLAN_MID + 14, GRADE, PLAN_C - 1, mat.plinthXY, MAT_STONE);
  clampBox(g, PLAN_MID - 15, GRADE - 1, PLAN_C - 12, PLAN_MID + 15, GRADE, PLAN_C - 1, mat.plinthCap, MAT_ASHLAR);

  // =========================================================================
  // 2. MAIN 2-STORY ORTHOGONAL STONE & HALF-TIMBER SHELL + FLOOR SLABS
  // =========================================================================
  clampBox(g, PLAN_A, GRADE + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_D, mat.stoneXY, MAT_ASHLAR);
  clampBox(g, PLAN_A, GRADE + 1, PLAN_C, PLAN_A + 2, FLOOR_2, PLAN_D, mat.stoneZY, MAT_ASHLAR);
  clampBox(g, PLAN_B - 2, GRADE + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_D, mat.stoneZY, MAT_ASHLAR);

  clampBox(g, PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.plasterXY, MAT_PLASTER);
  clampBox(g, PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_A + 2, PLATE, PLAN_D, mat.plasterZY, MAT_PLASTER);
  clampBox(g, PLAN_B - 2, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.plasterZY, MAT_PLASTER);

  // Carve genuine walkable 1F & 2F interiors (`clearBox`, never 6-arg `clear`)
  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2 - 3, PLAN_D - 4);
  g.clearBox(PLAN_A + 4, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 2, PLAN_D - 4);

  clampBox(g, PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone, MAT_STONE);
  clampBox(g, PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood, MAT_TIMBER);
  for (let bx = PLAN_A + 12; bx <= PLAN_B - 12; bx += 16) {
    clampBox(g, bx - 1, FLOOR_2 - 4, PLAN_C + 4, bx + 1, FLOOR_2 - 3, PLAN_D - 4, mat.timberDark, MAT_TIMBER);
    clampBox(g, bx - 1, PLATE - 3, PLAN_C + 4, bx + 1, PLATE - 1, PLAN_D - 4, mat.timberDark, MAT_TIMBER);
  }

  // Timber-and-stone belt course & eaves cornice with projecting corbel brackets
  for (const by of [FLOOR_2, PLATE]) {
    clampBox(g, PLAN_A - 2, by - 2, PLAN_C - 2, PLAN_B + 2, by + 1, PLAN_D + 2, mat.timberDark, MAT_TIMBER);
    g.clearBox(PLAN_A + 4, by - 2, PLAN_C + 4, PLAN_B - 4, by + 1, PLAN_D - 4);
  }
  clampBox(g, PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood, MAT_TIMBER);

  for (let jx = PLAN_A + 6; jx <= PLAN_B - 6; jx += 10) {
    clampBox(g, jx - 1, FLOOR_2 - 5, PLAN_D + 1, jx + 1, FLOOR_2 - 2, PLAN_D + 4, mat.timber, MAT_TIMBER);
    clampBox(g, jx - 1, FLOOR_2 - 5, PLAN_C - 4, jx + 1, FLOOR_2 - 2, PLAN_C - 1, mat.timber, MAT_TIMBER);
    clampBox(g, jx - 1, PLATE - 5, PLAN_D + 1, jx + 1, PLATE - 2, PLAN_D + 5, mat.timberDark, MAT_TIMBER);
    clampBox(g, jx - 1, PLATE - 5, PLAN_C - 5, jx + 1, PLATE - 2, PLAN_C - 1, mat.timberDark, MAT_TIMBER);
  }
  for (let jz = PLAN_C + 6; jz <= PLAN_D - 6; jz += 10) {
    clampBox(g, PLAN_A - 4, FLOOR_2 - 5, jz - 1, PLAN_A - 1, FLOOR_2 - 2, jz + 1, mat.timber, MAT_TIMBER);
    clampBox(g, PLAN_B + 1, FLOOR_2 - 5, jz - 1, PLAN_B + 4, FLOOR_2 - 2, jz + 1, mat.timber, MAT_TIMBER);
    clampBox(g, PLAN_A - 5, PLATE - 5, jz - 1, PLAN_A - 1, PLATE - 2, jz + 1, mat.timberDark, MAT_TIMBER);
    clampBox(g, PLAN_B + 1, PLATE - 5, jz - 1, PLAN_B + 5, PLATE - 2, jz + 1, mat.timberDark, MAT_TIMBER);
  }

  // 2F Vertical half-timber studs around all 4 facades
  for (let tx = PLAN_A; tx <= PLAN_B; tx += 24) {
    clampBox(g, tx - 1, FLOOR_2 + 1, PLAN_D - 1, tx + 1, PLATE - 2, PLAN_D + 2, mat.timberDark, MAT_TIMBER);
    clampBox(g, tx - 1, FLOOR_2 + 1, PLAN_C - 2, tx + 1, PLATE - 2, PLAN_C + 1, mat.timberDark, MAT_TIMBER);
  }
  for (let tz = PLAN_C; tz <= PLAN_D; tz += 26) {
    clampBox(g, PLAN_A - 2, FLOOR_2 + 1, tz - 1, PLAN_A + 1, PLATE - 2, tz + 1, mat.timberDark, MAT_TIMBER);
    clampBox(g, PLAN_B - 1, FLOOR_2 + 1, tz - 1, PLAN_B + 2, PLATE - 2, tz + 1, mat.timberDark, MAT_TIMBER);
  }

  // =========================================================================
  // 3. CORNER & BAY STEPPED-PIER BUTTRESSES (SOLID TO gy=0)
  // =========================================================================
  for (const bx of [PLAN_A + 10, PLAN_B - 10]) {
    steppedPier(stampFront, { center: bx, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampFront, { center: bx, base: FLOOR_2 + 1, spring: PLATE - 3, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRear, { center: bx, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRear, { center: bx, base: FLOOR_2 + 1, spring: PLATE - 3, half: 4, stone: mat.stoneDark, trim: mat.trim });
  }
  for (const bx of [PLAN_A + 46, PLAN_B - 46]) {
    steppedPier(stampRear, { center: bx, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRear, { center: bx, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
  }
  for (const bz of [PLAN_C + 10, PLAN_D - 10]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampLeft, { center: bz, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRight, { center: bz, base: 0, spring: FLOOR_2 - 2, half: 4, stone: mat.stoneDark, trim: mat.trim });
    steppedPier(stampRight, { center: bz, base: FLOOR_2 + 1, spring: PLATE - 3, half: 3, stone: mat.stoneDark, trim: mat.trim });
  }

  // =========================================================================
  // 4. FRONT ARCHED SHOP PORTAL, DISPLAY ARCHES, SIGN BRACKET & 2F BAY WINDOW
  // =========================================================================
  // Central arched bookshop entrance (unobstructed walkthrough)
  g.clearBox(PLAN_MID - 10, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 10, FLOOR_1 + 24, PLAN_D + 5);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_1 + 22,
    radius: 11,
    thickness: 3,
    depth: 5,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.brass,
  });
  for (let dx = -10; dx <= 10; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 22, PLAN_D - 4, PLAN_MID + dx, FLOOR_1 + 22 + dyMax, PLAN_D + 2);
  }
  // Bronze guild plaque above doorway (`text_scriptorium_facade_plaque`)
  clampBox(g, PLAN_MID - 7, FLOOR_1 + 35, PLAN_D + 1, PLAN_MID + 7, FLOOR_1 + 39, PLAN_D + 3, mat.iron, MAT_FORGED);
  clampBox(g, PLAN_MID - 5, FLOOR_1 + 36, PLAN_D + 2, PLAN_MID + 5, FLOOR_1 + 38, PLAN_D + 3, mat.brass, MAT_BRASS);

  // Twin arched shopfront display window frames flanking the main door
  for (const wx of [PLAN_A + 32, PLAN_B - 32]) {
    archRing(stampFront, {
      center: wx,
      spring: FLOOR_1 + 26,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: mat.trim,
      joint: mat.trimDark,
      key: mat.brass,
    });
  }
  addBrassStreetLantern(g, PLAN_MID - 15, FLOOR_1 + 24, PLAN_D + 3, mat);
  addBrassStreetLantern(g, PLAN_MID + 15, FLOOR_1 + 24, PLAN_D + 3, mat);

  // Cantilevered Wrought-Iron Signboard Bracket (holds separable kinetic `scriptorium_swing_sign`)
  const signX = PLAN_B - 12;
  const signY = FLOOR_2 - 2;
  const astroZ = PLAN_D + 15;
  clampBox(g, signX - 1, signY - 2, PLAN_D + 1, signX + 1, signY + 8, PLAN_D + 3, mat.iron, MAT_FORGED);
  clampBox(g, signX, signY + 6, PLAN_D + 2, signX, signY + 7, PLAN_D + 22, mat.iron, MAT_FORGED);
  for (let s = 0; s < 8; s += 1) {
    clampBox(g, signX, signY - 1 + s, PLAN_D + 3 + s, signX, signY + s, PLAN_D + 3 + s, mat.iron, MAT_FORGED);
  }
  clampBox(g, signX - 1, signY + 6, astroZ - 1, signX + 1, signY + 7, astroZ + 1, mat.brass, MAT_BRASS);

  // 2F Projecting Timber-Mullioned Astral Stargazing Bay Window
  const bayX0 = PLAN_MID - 14;
  const bayX1 = PLAN_MID + 14;
  const bayZ1 = PLAN_D + 9;
  for (const bx of [bayX0 + 2, PLAN_MID - 5, PLAN_MID + 5, bayX1 - 2]) {
    for (let s = 0; s < 8; s += 1) {
      clampBox(g, bx - 1, FLOOR_2 - 2 + s, PLAN_D + 1, bx + 1, FLOOR_2 - 1 + s, PLAN_D + 1 + s, mat.timberDark, MAT_TIMBER);
    }
  }
  clampBox(g, bayX0, FLOOR_2 + 5, PLAN_D - 2, bayX1, FLOOR_2 + 8, bayZ1, mat.timberDark, MAT_TIMBER);
  clampBox(g, bayX0 - 1, FLOOR_2 + 8, PLAN_D + 1, bayX1 + 1, FLOOR_2 + 9, bayZ1 + 1, mat.trim, MAT_ASHLAR);
  clampBox(g, bayX0, FLOOR_2 + 9, PLAN_D + 1, bayX1, PLATE - 9, bayZ1, mat.timber, MAT_TIMBER);
  // Carve hollow interior of bay window + open front and side window apertures
  g.clearBox(bayX0 + 2, FLOOR_2 + 10, PLAN_D - 5, bayX1 - 2, PLATE - 10, bayZ1 - 2);
  g.clearBox(bayX0 + 3, FLOOR_2 + 11, bayZ1 - 3, bayX1 - 3, PLATE - 11, bayZ1 + 1);
  g.clearBox(bayX0 - 1, FLOOR_2 + 11, PLAN_D + 2, bayX0 + 3, PLATE - 11, bayZ1 - 2);
  g.clearBox(bayX1 - 3, FLOOR_2 + 11, PLAN_D + 2, bayX1 + 1, PLATE - 11, bayZ1 - 2);
  // Outer mullions flush at front of bay window (bayZ1) leaving bayZ1 - 2 pure air for glassPane
  for (const mx of [PLAN_MID - 5, PLAN_MID + 5]) {
    clampBox(g, mx, FLOOR_2 + 10, bayZ1, mx, PLATE - 10, bayZ1, mat.timberDark, MAT_TIMBER);
  }
  clampBox(g, bayX0 + 2, FLOOR_2 + 23, bayZ1, bayX1 - 2, FLOOR_2 + 23, bayZ1, mat.timberDark, MAT_TIMBER);
  // Sloped verdigris-copper bay roof hood
  for (let s = 0; s <= 9; s += 1) {
    clampBox(g, bayX0 - 1, PLATE - 9 + Math.floor(s * 0.7), bayZ1 + 1 - s, bayX1 + 1, PLATE - 8 + Math.floor(s * 0.7), bayZ1 + 1 - s, mat.copper, MAT_TILE);
  }

  // =========================================================================
  // 5. LEFT-FLANK ASTRAL BAY, REAR ARCH & RIGHT-FLANK HOLLOW STONE CHIMNEY
  // =========================================================================
  clampBox(g, PLAN_A - 9, GRADE + 10, 75, PLAN_A + 1, PLATE - 6, 97, mat.stoneZY, MAT_ASHLAR);
  g.clearBox(PLAN_A - 7, GRADE + 11, 77, PLAN_A + 4, FLOOR_2 - 3, 95);
  g.clearBox(PLAN_A - 7, FLOOR_2 + 1, 77, PLAN_A + 4, PLATE - 8, 95);
  clampBox(g, PLAN_A - 10, FLOOR_2 - 2, 74, PLAN_A, FLOOR_2 + 1, 98, mat.timberDark, MAT_TIMBER);
  for (let s = 0; s <= 8; s += 1) {
    clampBox(g, PLAN_A - 10 + s, PLATE - 6 + Math.floor(s * 0.7), 74, PLAN_A - 10 + s, PLATE - 5 + Math.floor(s * 0.7), 98, mat.roofSlate, MAT_TILE);
  }

  // Rear bookbinding supply arched doorway & copper downspouts
  g.clearBox(PLAN_MID - 9, FLOOR_1 + 1, PLAN_C - 5, PLAN_MID + 9, FLOOR_1 + 22, PLAN_C + 5);
  archRing(stampRear, {
    center: PLAN_MID,
    spring: FLOOR_1 + 20,
    radius: 10,
    thickness: 3,
    depth: 5,
    stone: mat.trim,
    joint: mat.trimDark,
    key: mat.iron,
  });
  for (let dx = -9; dx <= 9; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 20, PLAN_C - 3, PLAN_MID + dx, FLOOR_1 + 20 + dyMax, PLAN_C + 4);
  }
  addDownspout(g, PLAN_A + 20, PLAN_C, GRADE + 1, PLATE - 2, -1, mat);
  addDownspout(g, PLAN_B - 20, PLAN_C, GRADE + 1, PLATE - 2, -1, mat);

  // Right-flank cut-stone gable fireplace chimney with TRUE HOLLOW FLUE
  const chimZ0 = 78;
  const chimZ1 = 94;
  clampBox(g, PLAN_B - 6, 0, chimZ0, PLAN_B + 5, 162, chimZ1, mat.stoneDark, MAT_STONE);
  clampBox(g, PLAN_B + 5, 0, chimZ0 + 1, PLAN_B + 8, 56, chimZ1 - 1, mat.plinthZY, MAT_STONE);
  clampBox(g, PLAN_B + 5, 56, chimZ0 + 1, PLAN_B + 8, 58, chimZ1 - 1, mat.trim, MAT_ASHLAR);
  clampBox(g, PLAN_B + 4, 59, chimZ0 + 2, PLAN_B + 6, 114, chimZ1 - 2, mat.stoneZY, MAT_ASHLAR);
  clampBox(g, PLAN_B - 7, 158, chimZ0 - 1, PLAN_B + 6, 162, chimZ1 + 1, mat.trim, MAT_ASHLAR);
  g.clearBox(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 166, chimZ1 - 4);
  g.clearBox(PLAN_B - 7, FLOOR_1 + 1, chimZ0 + 3, PLAN_B - 1, FLOOR_1 + 14, chimZ1 - 3);
  clampBox(g, PLAN_B - 7, FLOOR_1 + 15, chimZ0 + 1, PLAN_B - 5, FLOOR_1 + 18, chimZ1 - 1, mat.trim, MAT_ASHLAR);
  for (const px of [PLAN_B - 4, PLAN_B + 2]) {
    for (const pz of [chimZ0 + 3, chimZ1 - 3]) {
      clampBox(g, px, 163, pz, px, 167, pz, mat.iron, MAT_FORGED);
    }
  }
  clampBox(g, PLAN_B - 5, 167, chimZ0 + 2, PLAN_B + 3, 168, chimZ1 - 2, mat.iron, MAT_FORGED);

  // =========================================================================
  // 6. REAL 2-STORY WALKABLE INTERIOR (BOOKSHOP SHOWROOM + BINDING WORKSHOP + STAIRS)
  // =========================================================================
  for (const px of [78, 142]) {
    for (const pz of [68, 104]) {
      clampBox(g, px - 2, FLOOR_1 + 1, pz - 2, px + 2, FLOOR_2 - 3, pz + 2, mat.timberDark, MAT_TIMBER);
      clampBox(g, px - 2, FLOOR_2 + 1, pz - 2, px + 2, PLATE - 2, pz + 2, mat.timber, MAT_TIMBER);
    }
  }

  // 1F Tall Oak Bookshelves with Colored Bound Codices along west & east walls
  const bookColors = [mat.bookCrimson, mat.bookIndigo, mat.bookEmerald, mat.brass];
  for (const [sx0, sx1] of [[PLAN_A + 5, PLAN_A + 12], [PLAN_B - 12, PLAN_B - 5]]) {
    clampBox(g, sx0, FLOOR_1 + 1, 98, sx1, FLOOR_1 + 36, 128, mat.timberDark, MAT_TIMBER);
    for (let sy = FLOOR_1 + 5; sy <= FLOOR_1 + 29; sy += 8) {
      clampBox(g, sx0 + 1, sy, 100, sx1 - 1, sy + 5, 126, bookColors[(sy / 8 | 0) % bookColors.length], MAT_SILK);
    }
  }
  // 1F Cashier Counter + Reading Table with open vellum scrolls
  clampBox(g, 90, FLOOR_1 + 1, 72, 130, FLOOR_1 + 13, 80, mat.timberDark, MAT_TIMBER);
  clampBox(g, 89, FLOOR_1 + 13, 71, 131, FLOOR_1 + 14, 81, mat.timberLight, MAT_TIMBER);
  clampBox(g, 96, FLOOR_1 + 15, 74, 124, FLOOR_1 + 15, 78, mat.vellum, MAT_SILK);
  clampBox(g, 92, FLOOR_1 + 1, 104, 128, FLOOR_1 + 10, 114, mat.timber, MAT_TIMBER);
  g.clearBox(95, FLOOR_1 + 1, 105, 125, FLOOR_1 + 8, 113);
  clampBox(g, 98, FLOOR_1 + 11, 107, 122, FLOOR_1 + 11, 111, mat.vellum, MAT_SILK);

  // Interior timber staircase (1F -> 2F) in NW bay with stairwell cutout (inset clear of west wall windows)
  g.clearBox(46, FLOOR_2 - 3, 46, 62, FLOOR_2 + 2, 84);
  for (let step = 0; step < 26; step += 1) {
    const sy = FLOOR_1 + 1 + step * 2;
    const sz = 82 - step;
    clampBox(g, 46, FLOOR_1 + 1, sz, 60, sy, sz + 1, mat.timberDark, MAT_TIMBER);
    clampBox(g, 46, sy, sz, 60, sy + 1, sz + 1, mat.timberLight, MAT_TIMBER);
  }
  clampBox(g, 61, FLOOR_2 + 1, 46, 62, FLOOR_2 + 13, 84, mat.timber, MAT_TIMBER);
  g.clearBox(61, FLOOR_2 + 2, 48, 62, FLOOR_2 + 10, 82);

  // 2F Bookbinding Workshop: Screw Book Press, Leather Cutting Table & Vellum Drying Racks
  clampBox(g, 84, FLOOR_2 + 1, 66, 98, FLOOR_2 + 11, 78, mat.timberDark, MAT_TIMBER);
  clampBox(g, 86, FLOOR_2 + 11, 68, 96, FLOOR_2 + 13, 76, mat.vellum, MAT_SILK);
  clampBox(g, 86, FLOOR_2 + 14, 68, 96, FLOOR_2 + 16, 76, mat.timberLight, MAT_TIMBER);
  clampBox(g, 85, FLOOR_2 + 11, 71, 86, FLOOR_2 + 24, 73, mat.iron, MAT_FORGED);
  clampBox(g, 96, FLOOR_2 + 11, 71, 97, FLOOR_2 + 24, 73, mat.iron, MAT_FORGED);
  clampBox(g, 85, FLOOR_2 + 23, 71, 97, FLOOR_2 + 24, 73, mat.iron, MAT_FORGED);
  clampBox(g, 91, FLOOR_2 + 16, 72, 91, FLOOR_2 + 28, 72, mat.brass, MAT_BRASS);
  clampBox(g, 87, FLOOR_2 + 27, 72, 95, FLOOR_2 + 28, 72, mat.brass, MAT_BRASS);

  clampBox(g, 112, FLOOR_2 + 1, 66, 140, FLOOR_2 + 11, 80, mat.timber, MAT_TIMBER);
  g.clearBox(115, FLOOR_2 + 1, 67, 137, FLOOR_2 + 9, 79);
  clampBox(g, 111, FLOOR_2 + 11, 65, 141, FLOOR_2 + 12, 81, mat.timberLight, MAT_TIMBER);
  clampBox(g, 116, FLOOR_2 + 13, 68, 134, FLOOR_2 + 13, 78, mat.vellum, MAT_SILK);
  for (const rz of [96, 110]) {
    clampBox(g, PLAN_B - 18, FLOOR_2 + 1, rz, PLAN_B - 8, FLOOR_2 + 24, rz + 2, mat.timberDark, MAT_TIMBER);
    clampBox(g, PLAN_B - 17, FLOOR_2 + 6, rz + 1, PLAN_B - 9, FLOOR_2 + 21, rz + 1, mat.vellum, MAT_SILK);
  }

  // =========================================================================
  // 7. EXPLICIT SEMANTIC HIPPED DEEP BLUE-GREY SLATE ROOF (REPLACES LEGACY `lockRoof`)
  // =========================================================================
  const over = 5;
  const roofRise = 40;
  const rx0 = PLAN_A - over;
  const rx1 = PLAN_B + over;
  const rz0 = PLAN_C - over;
  const rz1 = PLAN_D + over;
  const halfZ = (rz1 - rz0) * 0.5;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const ry = PLATE + dy;
    const insetZ = Math.round((dy / roofRise) * halfZ);
    const insetX = Math.round((dy / roofRise) * 43);
    const yx0 = rx0 + insetX;
    const yx1 = rx1 - insetX;
    const yz0 = rz0 + insetZ;
    const yz1 = rz1 - insetZ;
    if (yx0 > yx1 || yz0 > yz1) break;
    const tileCol = (Math.floor(dy / 4) & 1) === 0 ? mat.roofSlate : mat.roofSlateAlt;
    // Outer hipped roof shell (3-voxel thick stepped slate courses)
    clampBox(g, yx0, ry, yz0, yx1, ry, Math.min(yz0 + 2, yz1), tileCol, MAT_TILE);
    clampBox(g, yx0, ry, Math.max(yz1 - 2, yz0), yx1, ry, yz1, tileCol, MAT_TILE);
    clampBox(g, yx0, ry, yz0, Math.min(yx0 + 2, yx1), ry, yz1, tileCol, MAT_TILE);
    clampBox(g, Math.max(yx1 - 2, yx0), ry, yz0, yx1, ry, yz1, tileCol, MAT_TILE);
  }
  // Roof ridge crest & static verdigris-copper pedestal base (holds separable `scriptorium_roof_astrolabe`)
  clampBox(g, PLAN_A + 38, PLATE + roofRise, ROOF_MID_Z - 1, PLAN_B - 38, PLATE + roofRise + 2, ROOF_MID_Z + 1, mat.roofRidge, MAT_TILE);
  clampBox(g, PLAN_A + 39, PLATE + roofRise + 2, ROOF_MID_Z, PLAN_B - 39, PLATE + roofRise + 2, ROOF_MID_Z, mat.brass, MAT_BRASS);
  const vaneY = PLATE + roofRise + 2; // 158
  clampBox(g, PLAN_MID - 2, vaneY, ROOF_MID_Z - 2, PLAN_MID + 2, vaneY + 4, ROOF_MID_Z + 2, mat.copper, MAT_FORGED);

  // Re-assert right-flank chimney & open hollow flue through roof slope
  clampBox(g, PLAN_B - 6, PLATE, chimZ0, PLAN_B + 5, 162, chimZ1, mat.stoneDark, MAT_STONE);
  clampBox(g, PLAN_B - 7, 158, chimZ0 - 1, PLAN_B + 6, 162, chimZ1 + 1, mat.trim, MAT_ASHLAR);
  g.clearBox(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 166, chimZ1 - 4);
  for (const px of [PLAN_B - 4, PLAN_B + 2]) {
    for (const pz of [chimZ0 + 3, chimZ1 - 3]) {
      clampBox(g, px, 163, pz, px, 167, pz, mat.iron, MAT_FORGED);
    }
  }
  clampBox(g, PLAN_B - 5, 167, chimZ0 + 2, PLAN_B + 3, 168, chimZ1 - 2, mat.iron, MAT_FORGED);

  // =========================================================================
  // 8. CARVE ALL 26 NON-OCCLUDED GLASS WINDOWS + SLOPED AWNINGS & 4 PIER BANNERS
  // =========================================================================
  const glassSpecs = [];
  const clothSpecs = [];

  // Front 1F arched display shopfront windows (2 panes) & 2F flanking windows (2 panes)
  for (const wx of [PLAN_A + 32, PLAN_B - 32]) {
    carveShopWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 10, 8, 22, mat, glassSpecs);
    carveShopWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 10, 7, 22, mat, glassSpecs);
  }
  // Front 2F projecting astral bay window true glass (3 panes: front + left cheek + right cheek)
  glassSpecs.push({
    face: 'front',
    plane: bayZ1,
    u: PLAN_MID + 0.5,
    v: FLOOR_2 + 23,
    d: -2.0,
    size: [r3(20 * VS), r3(21 * VS)],
    tint: 0xadc9d8,
    opacity: 0.4,
  });
  glassSpecs.push({
    face: 'left',
    plane: bayX0,
    u: PLAN_D + 5.0,
    v: FLOOR_2 + 23,
    d: -2.0,
    size: [r3(5 * VS), r3(21 * VS)],
    tint: 0xadc9d8,
    opacity: 0.4,
  });
  glassSpecs.push({
    face: 'right',
    plane: bayX1,
    u: PLAN_D + 5.0,
    v: FLOOR_2 + 23,
    d: -2.0,
    size: [r3(5 * VS), r3(21 * VS)],
    tint: 0xadc9d8,
    opacity: 0.4,
  });

  // Rear windows (5 panes)
  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    carveShopWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 14, 7, 22, mat, glassSpecs);
    carveShopWindow(g, 'rear', PLAN_C, wx, FLOOR_2 + 10, 7, 22, mat, glassSpecs);
  }
  carveShopWindow(g, 'rear', PLAN_C, PLAN_MID, FLOOR_2 + 10, 8, 22, mat, glassSpecs);

  // Left flank windows (6 panes: 1F & 2F flanking + 1F & 2F projecting astral bay)
  for (const wz of [PLAN_C + 22, PLAN_D - 22]) {
    carveShopWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 14, 7, 22, mat, glassSpecs);
    carveShopWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 10, 7, 22, mat, glassSpecs);
  }
  carveShopWindow(g, 'left', PLAN_A - 9, 86, FLOOR_1 + 14, 6, 22, mat, glassSpecs);
  carveShopWindow(g, 'left', PLAN_A - 9, 86, FLOOR_2 + 10, 6, 22, mat, glassSpecs);

  // Right flank windows flanking the gable stone chimney (4 panes)
  for (const wz of [PLAN_C + 22, PLAN_D - 22]) {
    carveShopWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 14, 7, 22, mat, glassSpecs);
    carveShopWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 10, 7, 22, mat, glassSpecs);
  }

  // 4 Slate Roof Dormers carved AFTER roof slope (2 front + 2 rear -> 26 total glassPanes)
  addSlateDormer(g, PLAN_A + 32, PLAN_D - 10, PLATE + 8, 1, mat, glassSpecs);
  addSlateDormer(g, PLAN_B - 32, PLAN_D - 10, PLATE + 8, 1, mat, glassSpecs);
  addSlateDormer(g, PLAN_A + 32, PLAN_C + 10, PLATE + 8, -1, mat, glassSpecs);
  addSlateDormer(g, PLAN_B - 32, PLAN_C + 10, PLATE + 8, -1, mat, glassSpecs);

  // 2 Sloped Indigo-and-Cream Storefront Awnings over left & right display arches (`kind: 'awning'`)
  addStorefrontAwning(g, PLAN_A + 20, PLAN_A + 44, FLOOR_1 + 45, PLAN_D, 10, mat, clothSpecs, 0.34);
  addStorefrontAwning(g, PLAN_B - 44, PLAN_B - 20, FLOOR_1 + 45, PLAN_D, 10, mat, clothSpecs, 0.34);

  // 4 Astral Scriptorium Guild Banners on solid 2F corner stepped piers (`0.00 vox` pin gap, `0` shifts)
  for (const bx of [PLAN_A + 10, PLAN_B - 10]) {
    const rodY = FLOOR_2 + 36;
    const banW = 0.44;
    const banH = 1.45;
    // Front stepped pier rod + brass collars at t = -0.4, 0, +0.4
    clampBox(g, bx - 4, rodY, PLAN_D + 1, bx + 4, rodY + 1, PLAN_D + 5, mat.iron, MAT_FORGED);
    for (const dx of [-3, 0, 3]) {
      clampBox(g, bx + dx, rodY, PLAN_D + 5, bx + dx, rodY + 1, PLAN_D + 5, mat.brass, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [bx + 0.5, rodY + 0.5 - (banH * 0.5) / VS, PLAN_D + 5.5],
      size: [banW, banH],
      rotation: [0, 0, 0],
      tint: mat.awningIndigo,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.055,
    });
    // Rear stepped pier rod + brass collars at t = -0.4, 0, +0.4
    clampBox(g, bx - 4, rodY, PLAN_C - 5, bx + 4, rodY + 1, PLAN_C - 1, mat.iron, MAT_FORGED);
    for (const dx of [-3, 0, 3]) {
      clampBox(g, bx + dx, rodY, PLAN_C - 5, bx + dx, rodY + 1, PLAN_C - 5, mat.brass, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [bx + 0.5, rodY + 0.5 - (banH * 0.5) / VS, PLAN_C - 4.5],
      size: [banW, banH],
      rotation: [0, Math.PI, 0],
      tint: mat.bannerGold,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.055,
    });
  }

  // Re-assert clear front & rear portals and hollow chimney flue after all relief passes
  g.clearBox(PLAN_MID - 10, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 10, FLOOR_1 + 24, PLAN_D + 5);
  for (let dx = -10; dx <= 10; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 22, PLAN_D - 4, PLAN_MID + dx, FLOOR_1 + 22 + dyMax, PLAN_D + 2);
  }
  g.clearBox(PLAN_MID - 9, FLOOR_1 + 1, PLAN_C - 5, PLAN_MID + 9, FLOOR_1 + 22, PLAN_C + 5);
  for (let dx = -9; dx <= 9; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 20, PLAN_C - 3, PLAN_MID + dx, FLOOR_1 + 20 + dyMax, PLAN_C + 4);
  }
  g.clearBox(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 1, 166, chimZ1 - 4);

  // =========================================================================
  // 9. POST-SCULPT `measureOccupied`, KINETIC SUBMESHES & FINALIZE HANDLE
  // =========================================================================
  ctx?.inspectGrid?.(g, 'root');
  const occ = measureOccupied(g);
  const local = (gx, gy, gz) =>
    Object.freeze([
      r4((gx - occ.cx) * VS),
      r4((gy - GRADE) * VS),
      r4((gz - occ.cz) * VS),
    ]);

  // Build both separable compact VoxelCraftGrid kinetic submeshes
  const astroGrid = buildRoofAstrolabeGrid(mat);
  const astroBuilt = buildKineticSubmesh(
    ASTRO_NODE,
    astroGrid,
    [PLAN_MID - 9, vaneY + 4, ROOF_MID_Z - 9],
    [PLAN_MID + 0.5, vaneY + 4, ROOF_MID_Z + 0.5],
    occ,
    GRADE,
    lodLevel,
    ctx,
  );

  const signGrid = buildSwingSignGrid(mat);
  const signBuilt = buildKineticSubmesh(
    SIGN_NODE,
    signGrid,
    [signX - 2, signY - 13, astroZ - 8],
    [signX + 0.5, signY + 6, astroZ + 0.5],
    occ,
    GRADE,
    lodLevel,
    ctx,
  );

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
        opacity: gs.opacity ?? 0.4,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin || 'top',
        kind: cs.kind || 'banner',
        amplitude: cs.amplitude ?? 0.05,
        phase: r3(idx * 0.77),
      })
    )
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: astroBuilt.pivotWorld,
    }),
    Object.freeze({
      ...kineticParts[1],
      pivot: signBuilt.pivotWorld,
    }),
  ]);

  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    bayWindowFootings: true,
  });

  const shellSpec = Object.freeze({
    id: idArg || entryId,
    category: 'building',
    stories: 2,
    voxelSizeMeters: VS,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  });

  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(idArg || entryId, g, effectiveCtx, {
    craftTier: MASTER,
    interiorMode: 'procedural',
    spec,
    moduleMeta,
    frontageSpec,
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  // Shift static root buffers & bounds once by GRADE * VS (slope-ready plinth minY === -0.875m)
  shiftHandleByGrade(handle, GRADE * VS);

  // Mount separable kinetic child groups (already in grade-shifted world coordinates)
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(astroBuilt.node, signBuilt.node);
    handle.object3D.getObjectByName = (targetName) =>
      handle.object3D.children.find((ch) => ch?.name === targetName) ?? null;
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  // Include rooftop astrolabe peak in reported bounds.max.y
  const astroPeakY = r4((vaneY + 4 + 24 - GRADE) * VS);
  if (handle.bounds && astroPeakY > handle.bounds.max.y) {
    handle.bounds.max.y = astroPeakY;
  }

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = runtimeKineticParts;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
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
