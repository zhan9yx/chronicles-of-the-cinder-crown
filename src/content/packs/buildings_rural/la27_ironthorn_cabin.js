/**
 * @file src/content/packs/buildings_rural/la27_ironthorn_cabin.js
 * Unified Single Gold Version (Batch L2-Arch #24) — Frostgate Capital & Marches of Ironthorn:
 * `c1_rural_ironthorn_larch_snowroof_cabin` (铁棘落叶松雪顶木屋 / Ironthorn Heavy Larch Snow-Shedding Trapper Cabin).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `endgrain`, `tile`, `snow`, `ice`, `fur`, `fabric`,
 *   `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` Frostgate basalt plinth with dressed corner quoins,
 *   vent arches, stone approach steps, and multi-tiered wind-drifted snowbanks flush on `y = 0`.
 * - Heavy saddle-notched horizontal larch log walls with protruding corner log-ends (`endgrain`),
 *   horizontal log gable triangles (zero vertical striping), recessed chinking seams, diagonal
 *   snow-load brackets, carved vestibule king-post truss, and frost-framed attic loft windows.
 * - Cohesive thick alpine snow blanket layered over steep slate-shingle T-gable roofs with
 *   thermal melt slate reveal around the warm North chimney, crystal icicles, exposed rafter
 *   tails, and crossed northern ridge horns.
 * - Zero occluded glass panes (`0/8`): flush dark-larch mullions at `d = 0`, deep recessed
 *   `glassPanes` at `d = -2.8`, warm interior hearth-glow backing at `d = -5`.
 * - Solid-post-backed Ironthorn wool banners (`rod -> brass collars`, `gy = rodY - banH * 0.5`)
 *   plus gable iron mast pennant (`0` floating, `0` dropped).
 * - 2 separable compact `VoxelCraftGrid` kinetic submeshes (`snowroof_cabin_flue_cap`,
 *   `snowroof_cabin_porch_lantern`), unified `interactionSockets` / `atomicSpec`, `roomKit`,
 *   dry `fluidContainers: []` (0 static water), and frozen 10-field `frontageSpec` on all 5 sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_rural_ironthorn_larch_snowroof_cabin';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const DIM_X = 208; // 13.00m (occupied x = 4..203 -> 12.50m)
const DIM_Y = 164; // 10.25m (occupied y = 0..154 -> 9.6875m)
const DIM_Z = 176; // 11.00m (occupied z = 4..171 -> 10.50m)

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_SNOW = 'snow';
const MAT_ICE = 'ice';
const MAT_FUR = 'fur';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const FLUE_CAP_KEY = 'snowroof_cabin_flue_cap';
const LANTERN_KEY = 'snowroof_cabin_porch_lantern';

export const facadePlan = Object.freeze({
  a: 22,
  b: 186,
  c: 20,
  d: 126,
  mid: 104,
  grade: 14,
  plate: 78,
  stories: 1,
  floors: 1,
});

const FLOOR_Y = facadePlan.grade; // 14 -> 0.875m
const PLATE_Y = facadePlan.plate; // 78 -> 4.875m
const CHIMNEY_TOP_Y = 152; // 9.50m chimney crown

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const STORY1_M = r3((PLATE_Y - FLOOR_Y) * VS); // 4.000m

export const fluidContainers = Object.freeze([]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.5,
  depthM: 10.5,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'snow_vestibule_porch_facade',
      planeCoordM: 5.25,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.5,
      flushFace: false,
      cornerType: 'saddle_notched_larch_log_corner',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'basalt_chimney_hearth_rear',
      planeCoordM: -5.25,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.5,
      flushFace: false,
      cornerType: 'saddle_notched_larch_log_corner',
    }),
    Object.freeze({
      side: 'left',
      kind: 'larch_gable_cordwood_flank',
      planeCoordM: -6.25,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.5,
      flushFace: false,
      cornerType: 'saddle_notched_larch_log_corner',
    }),
    Object.freeze({
      side: 'right',
      kind: 'larch_gable_cordwood_flank',
      planeCoordM: 6.25,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.5,
      flushFace: false,
      cornerType: 'saddle_notched_larch_log_corner',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_vestibule_entry',
      portId: 'port_vestibule_entry',
      role: 'cabin_vestibule_entrance',
      at: Object.freeze([0, 0.875, 4.5]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.25,
      clearHeightM: 2.625,
      thresholdY: 0.875,
    }),
    Object.freeze({
      socketId: 'sock_cabin_inner_door',
      portId: 'port_cabin_inner_door',
      role: 'cabin_main_hall_entrance',
      at: Object.freeze([0, 0.875, 2.375]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.75,
      clearHeightM: 2.5,
      thresholdY: 0.875,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_frostgate_basalt_cabin',
      minX: -6.25,
      maxX: 6.25,
      minZ: -5.25,
      maxZ: 5.25,
      baseY: 0,
      topY: 0.875,
      profile: 'frost_heave_basalt_plinth_with_snowbanks',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'frost_heave_basalt_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_frostgate_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([0, 0.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'saddle_notched_larch_log_wall',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironthorn_larch_logwork',
      semanticMaterial: MAT_TIMBER,
      yRangeM: Object.freeze([0.875, 4.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_cabin_flue_cap',
      kind: 'chimney_cowl',
      at: Object.freeze([0, 9.5, -4.25]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 9.5,
    }),
    Object.freeze({
      id: 'fix_cabin_porch_lantern',
      kind: 'hanging_lantern',
      at: Object.freeze([2.4375, 3.875, 4.4375]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.75,
    }),
    Object.freeze({
      id: 'fix_cabin_nameplate',
      kind: 'nameplate',
      at: Object.freeze([0, 3.8125, 4.625]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.9375,
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  stories: 1,
  floors: Object.freeze([0]),
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorBaseY: r4(FLOOR_Y * VS),
  doorClearanceMeters: Object.freeze({
    width: r3(28 * VS),
    height: r3(40 * VS),
  }),
  door: Object.freeze({
    cellX: 104,
    cellY: FLOOR_Y,
    cellZ: 160,
    widthCells: 36,
    heightCells: 42,
  }),
  footprintMeters: Object.freeze([
    r3(200 * VS),
    r3(168 * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_trapper_hall',
      name: '落叶松猎户主屋暖厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 28, x1: 180, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 26, z1: 120 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'snow_entry_vestibule',
      name: '南侧避雪门廊玄关',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 74, x1: 134, y0: FLOOR_Y + 1, y1: 72, z0: 127, z1: 158 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_porch_entry_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 84, x1: 124, y0: 0, y1: FLOOR_Y, z0: 158, z1: 171 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'vestibule_outer_entry',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VS),
      clearHeightMeters: r3(42 * VS),
      boundsVoxels: Object.freeze({ x0: 86, x1: 121, y0: FLOOR_Y + 1, y1: 56, z0: 154, z1: 164 }),
    }),
    Object.freeze({
      id: 'cabin_main_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VS),
      clearHeightMeters: r3(40 * VS),
      boundsVoxels: Object.freeze({ x0: 90, x1: 117, y0: FLOOR_Y + 1, y1: 54, z0: 120, z1: 130 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_stone_hearth_chimney_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 95, x1: 113, y0: FLOOR_Y + 1, y1: 35, z0: 22, z1: 36 }),
      boundsVoxels: Object.freeze({ x0: 100, x1: 108, y0: 20, y1: CHIMNEY_TOP_Y, z0: 16, z1: 24 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'ironthorn_larch_snowroof_cabin',
  name: '铁棘落叶松雪顶木屋',
  nameZh: '铁棘落叶松雪顶木屋',
  nameEn: 'Ironthorn Heavy Larch Snow-Shedding Trapper Cabin',
  lore: '铁荆霜脊林海中的抗雪猎户厚原木屋，玄武岩防冻石基承托十字咬合落叶松粗木墙与大陡坡积雪木瓦屋顶，南出避雪玄关门廊挂毛皮绷架、雪鞋与锻铁风灯，北墙石壁炉直通空心烟道并配旋转风帽。',
  category: 'building',
  domain: 'buildings_rural',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'marches_ironthorn',
  buildingRole: 'northern_trapper_cabin',
  stories: 1,
  floors: 1,
  footprintW: r3(200 * VS),
  footprintD: r3(168 * VS),
  wallHeightM: r3(PLATE_Y * VS),
  totalHeightM: r3(154 * VS),
  roofStyle: 'extra_steep_snow_T_gable',
  massingTopology: 'T_junction',
  signatureFeature: 'steep_snow_roof_vestibule_and_hollow_hearth_flue',
  voxelSize: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  grade: FLOOR_Y,
  plate: PLATE_Y,
  plan: Object.freeze([facadePlan.a, facadePlan.b, facadePlan.c, facadePlan.d]),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  frontageSpec,
  fluidContainers,
  tags: Object.freeze(['building', 'rural', 'northern', 'trapper_cabin', 'snow_roof', 'larch_log', 'ironthorn']),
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

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_vestibule_entry',
    role: 'cabin_vestibule_entrance',
    kind: 'door',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0, z: 5.5 }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0.875, z: 4.5 }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0, z: 5.875 }),
      facingRad: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'sock_cabin_inner_door',
    role: 'cabin_main_hall_entrance',
    kind: 'door',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0.875, z: 3.125 }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0.875, z: 2.375 }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0.875, z: 1.5 }),
      facingRad: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'sock_flue_cap',
    role: 'chimney_flue_cap_control',
    kind: 'control',
    part: FLUE_CAP_KEY,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0, z: -5.375 }),
      facingRad: 0,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0, z: -4.875 }),
      facingRad: 0,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0, z: -5.75 }),
      facingRad: 0,
    }),
  }),
  Object.freeze({
    id: 'sock_porch_lantern',
    role: 'porch_storm_lantern_control',
    kind: 'control',
    part: LANTERN_KEY,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 2.625, y: 0, z: 5.125 }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 2.4375, y: 0.875, z: 4.4375 }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 2.875, y: 0, z: 5.5 }),
      facingRad: Math.PI,
    }),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 1,
  floors: 1,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_vestibule_entry',
      kind: 'door',
      socket: 'sock_vestibule_entry',
      at: Object.freeze([0, 0.875, 4.5]),
    }),
    Object.freeze({
      id: 'port_cabin_inner_door',
      kind: 'door',
      socket: 'sock_cabin_inner_door',
      at: Object.freeze([0, 0.875, 2.375]),
    }),
    Object.freeze({
      id: 'port_flue_cap_control',
      kind: 'control',
      socket: 'sock_flue_cap',
      at: Object.freeze([0, 9.5, -4.25]),
      node: FLUE_CAP_KEY,
    }),
    Object.freeze({
      id: 'port_porch_lantern_control',
      kind: 'control',
      socket: 'sock_porch_lantern',
      at: Object.freeze([2.4375, 3.875, 4.4375]),
      node: LANTERN_KEY,
    }),
    Object.freeze({
      id: 'port_cabin_nameplate',
      kind: 'text',
      socket: 'sock_vestibule_entry',
      at: Object.freeze([0, 3.8125, 4.625]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: FLUE_CAP_KEY,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 9.5, -4.25]),
    speed: 0.42,
  }),
  Object.freeze({
    node: LANTERN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([2.4375, 4.1875, 4.4375]),
    amplitude: 0.18,
    speed: 0.78,
  }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({
      id: 'plan',
      kind: 'plan',
      at: Object.freeze([0, 0, 0]),
      yaw: 0,
      sizeM: Object.freeze([12.5, 9.6875, 10.5]),
      options: Object.freeze(['primary_plan']),
    }),
    Object.freeze({
      id: 'finish_trim',
      kind: 'wall',
      at: Object.freeze([0, 0.875, 0]),
      yaw: 0,
      sizeM: Object.freeze([2, 2, 0.25]),
      options: Object.freeze(['trim_standard', 'trim_weathered']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'residential',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'main_trapper_hall',
          floorId: 0,
          kind: 'hall',
          x: 0,
          z: -0.9375,
          hx: 4.75,
          hz: 2.9375,
          floorY: 0.875,
          ceiling: 4.0,
        }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0.875, -0.9375]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'main_trapper_hall' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'timber' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'ashlar' }),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 6, blockW = 14) {
  const t0 = shiftHex(hex, -12);
  const t1 = shiftHex(hex, -4);
  const t2 = hex;
  const t3 = shiftHex(hex, 12);
  const mortar = shiftHex(hex, -20);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 10);
      const rz = Math.floor(z / 10);
      if (x % 10 === 0 || z % 10 === 0) return mortar;
      return tones[((rx * 3 + rz * 5) % 4 + 4) % 4];
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    if (((uShift % blockW) + blockW) % blockW === 0) return mortar;
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function makeHorizontalLogPainter(baseHex, chinkHex) {
  const dark = shiftHex(baseHex, -16);
  const mid = baseHex;
  const hi = shiftHex(baseHex, 14);
  return (x, y, z) => {
    const r = ((y % 6) + 6) % 6;
    if (r === 0) return chinkHex;
    if (r === 1 || r === 5) return dark;
    const grain = Math.floor((x + z) / 14) + Math.floor(y / 6) * 3;
    return (grain & 1) === 0 ? hi : mid;
  };
}

function makeSnowPainter() {
  const bright = 0xeef5fc;
  const mid = 0xe1edf7;
  const shade = 0xcadcec;
  return (x, y, z) => {
    const qx = Math.floor(x / 10);
    const qz = Math.floor(z / 10);
    const h = ((qx * 7 + qz * 11 + Math.floor(y / 6)) % 5 + 5) % 5;
    if (h === 0) return shade;
    if (h <= 2) return mid;
    return bright;
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_TIMBER) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function measureOccupied(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minVX) minVX = x;
    if (x > maxVX) maxVX = x;
    if (y < minVY) minVY = y;
    if (y > maxVY) maxVY = y;
    if (z < minVZ) minVZ = z;
    if (z > maxVZ) maxVZ = z;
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

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = measureOccupied(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffers(
    bufs,
    (occ.cx - pivotVox[0]) * VS,
    (occ.minVY - pivotVox[1]) * VS,
    (occ.cz - pivotVox[2]) * VS
  );
  return {
    name: childName,
    type: 'Group',
    position: [...worldPos],
    buffers: bufs,
    children: [],
  };
}

function buildCabinKineticSubmeshes(P, fluePos, lanternPos, finishOpts) {
  // 1. Rotating forged-iron smoke-deflector cowl & northern arrow weathervane atop chimney
  const fg = grid(15, 13, 15, VS);
  // Domed cowl hood + vertical spindle
  fg.box(2, 0, 2, 12, 2, 12, P.iron, MAT_IRON);
  fg.box(3, 3, 3, 11, 4, 11, P.ironLight, MAT_FORGED);
  fg.box(6, 5, 6, 8, 11, 8, P.iron, MAT_IRON);
  // Directional brass-tipped arrow vane pointing along Z
  fg.box(7, 8, 0, 7, 9, 14, P.ironLight, MAT_FORGED);
  fg.box(7, 7, 1, 7, 10, 3, P.bronze, MAT_BRASS);
  fg.box(7, 6, 12, 7, 11, 14, P.bronze, MAT_BRASS);
  fg.box(6, 11, 6, 8, 12, 8, P.bronze, MAT_BRASS);
  const flueChild = buildCompactKineticChild(FLUE_CAP_KEY, fg, [7.5, 0, 7.5], fluePos, finishOpts);

  // 2. Swinging forged-iron & amber-glass storm lantern beneath SE vestibule porch bracket
  const lg = grid(7, 13, 7, VS);
  lg.box(3, 10, 3, 3, 12, 3, P.iron, MAT_IRON); // chain link to pivot
  lg.box(1, 8, 1, 5, 9, 5, P.iron, MAT_IRON); // storm hood cap
  lg.box(2, 9, 2, 4, 9, 4, P.bronze, MAT_BRASS);
  lg.box(1, 4, 1, 5, 7, 5, P.lanternGlow, MAT_LAMP); // glowing amber lantern glass
  for (const sx of [1, 5]) {
    for (const sz of [1, 5]) {
      lg.box(sx, 4, sz, sx, 7, sz, P.iron, MAT_IRON); // corner cage bars
    }
  }
  lg.box(1, 3, 1, 5, 3, 5, P.bronze, MAT_BRASS); // lantern base tray
  lg.box(2, 0, 3, 2, 2, 3, P.ironLight, MAT_FORGED); // wind-chime rod 1
  lg.box(4, 1, 3, 4, 2, 3, P.bronze, MAT_BRASS); // wind-chime rod 2
  const lanternChild = buildCompactKineticChild(LANTERN_KEY, lg, [3.5, 12.5, 3.5], lanternPos, finishOpts);

  return [flueChild, lanternChild];
}

function addStaticPorchLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.iron, MAT_IRON);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.iron, MAT_IRON);
  clampBox(g, cx - 1, topY - 8, cz - 1, cx + 1, topY - 5, cz + 1, P.lanternGlow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 5, cz + dz, P.iron, MAT_IRON);
    }
  }
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 9, cz + 2, P.bronze, MAT_BRASS);
}

// Recessed frost-shuttered cabin window (zero occluded glass: mullions at d=0, glass at d=-2.8, glow at d=-5)
function addFrostShutteredWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, hasShutters = true) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // Carve full deep cavity >= 2 vox past inner wall face
  const c0 = side ? [plane + sign * -8, vBase, u0] : [u0, vBase, plane + sign * -8];
  const c1 = side ? [plane + sign * 3, v1, u1] : [u1, v1, plane + sign * 3];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Warm recessed interior hearth-light glow strictly behind glass plane (d = -5)
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // Flush outer cross-mullions at outer wall face (d = 0)
  stamp(uCenter, vBase + 1, 0, uCenter, v1 - 1, 0, P.larchDarkFlat, MAT_TIMBER);
  stamp(u0 + 1, vBase + Math.floor(height * 0.5), 0, u1 - 1, vBase + Math.floor(height * 0.5), 0, P.larchDarkFlat, MAT_TIMBER);

  // Dressed dark-larch jambs, projecting snow-capped sill & sloped frost rain-hood
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, P.larchMidFlat, MAT_TIMBER);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, P.larchMidFlat, MAT_TIMBER);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.larchDarkFlat, MAT_TIMBER);
  stamp(u0 - 2, vBase, 1, u1 + 2, vBase, 3, P.snowBright, MAT_SNOW);
  stamp(u0 - 4, v1 + 1, -2, u1 + 4, v1 + 3, 4, P.larchDarkFlat, MAT_TIMBER);
  stamp(u0 - 4, v1 + 4, 1, u1 + 4, v1 + 4, 4, P.snowBright, MAT_SNOW);

  if (hasShutters) {
    for (const dir of [-1, 1]) {
      const su0 = dir < 0 ? u0 - 7 : u1 + 3;
      const su1 = dir < 0 ? u0 - 3 : u1 + 7;
      stamp(su0, vBase, 1, su1, v1, 2, P.shutterSlate, MAT_TIMBER);
      stamp(su0, vBase + 3, 2, su1, vBase + 4, 3, P.larchDarkFlat, MAT_TIMBER);
      stamp(su0, v1 - 4, 2, su1, v1 - 3, 3, P.larchDarkFlat, MAT_TIMBER);
      stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, MAT_IRON);
      stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, MAT_IRON);
    }
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5 + 0.5,
    d: -2.8,
    size: [r3((halfW * 2 - 2) * VS), r3((height - 2) * VS)],
    tint: 0xffd98a,
  });
}

function addBirchFirewoodStack(g, x0, y0, z0, x1, y1, z1, P) {
  // Heavy larch rack posts & top snow-shedding cap plank
  clampBox(g, x0, y0, z0, x1, y1 + 3, z0 + 1, P.larchDarkFlat, MAT_TIMBER);
  clampBox(g, x0, y0, z1 - 1, x1, y1 + 3, z1, P.larchDarkFlat, MAT_TIMBER);
  clampBox(g, x0 - 1, y1 + 3, z0 - 1, x1 + 1, y1 + 4, z1 + 1, P.larchDarkFlat, MAT_TIMBER);
  clampBox(g, x0 - 1, y1 + 5, z0, x1 + 1, y1 + 5, z1, P.snowBright, MAT_SNOW);
  // Distinct split birch logs alternating bark and warm golden cut end-grain
  for (let y = y0; y <= y1; y += 3) {
    const stagger = ((y - y0) / 3) % 2;
    for (let z = z0 + 2 + stagger; z <= z1 - 3; z += 3) {
      const col = (z + y) % 2 === 0 ? P.birchBark : P.larchWarmFlat;
      clampBox(g, x0 + 1, y, z, x1 - 1, Math.min(y1 + 1, y + 1), Math.min(z1 - 2, z + 1), col, MAT_TIMBER);
      clampBox(g, x0, y, z, x0, Math.min(y1 + 1, y + 1), Math.min(z1 - 2, z + 1), P.birchEnd, MAT_ENDGRAIN);
      clampBox(g, x1, y, z, x1, Math.min(y1 + 1, y + 1), Math.min(z1 - 2, z + 1), P.birchEnd, MAT_ENDGRAIN);
    }
  }
}

// Solid-post-backed northern clan wool banner (iron rod FIRST, brass collars LAST at t = -0.4, 0, +0.4)
function stampPostBannerZ(g, px, rodY, zFace, dirZ, P, clothSpecs, tint, phase) {
  const zBar = zFace + dirZ * 3;
  const zLo = Math.min(zFace - dirZ, zBar);
  const zHi = Math.max(zFace - dirZ, zBar);
  clampBox(g, px - 1, rodY, zLo, px + 1, rodY + 1, zHi, P.iron, MAT_IRON);
  clampBox(g, px - 4, rodY, zBar, px + 4, rodY + 1, zBar, P.ironLight, MAT_FORGED);
  for (const bx of [px - 3, px, px + 3]) {
    clampBox(g, bx, rodY, zBar, bx, rodY + 1, zBar, P.bronze, MAT_BRASS);
  }
  const banH = 18;
  clothSpecs.push({
    pos: [px + 0.5, rodY - banH * 0.5 + 0.5, zBar + dirZ * 0.6 + 0.5],
    size: [r3(8 * VS), r3(banH * VS)],
    rotation: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    tint,
    pin: 'top',
    amplitude: 0.055,
    phase,
  });
}

function _buildBase(resolvedId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    basaltDeep: makeOrthoAshlar(0x373c44, 'xz', 8, 10),
    basaltXY: makeOrthoAshlar(0x555c66, 'xy', 6, 14),
    basaltZY: makeOrthoAshlar(0x555c66, 'zy', 6, 14),
    fieldStone: paint('ashlar', 0x5c636d),
    stoneQuoin: paint('ashlar', 0x828994),
    stoneCap: paint('ashlar', 0x9aa2ad),
    larchLogXY: makeHorizontalLogPainter(0x6e4729, 0xbfb297),
    larchLogZY: makeHorizontalLogPainter(0x654125, 0xbfb297),
    larchDark: paint('timber', 0x422a1a),
    larchDarkFlat: 0x422a1a,
    larchMidFlat: 0x6b4528,
    larchWarmFlat: 0x875934,
    larchEnd: paint('timber', 0xb68a5c),
    chinkingLight: 0xc2b69d,
    plankFloor: paint('timber', 0x996d44),
    roofSlate: paint('tile', 0x35404d),
    roofSlateAlt: paint('tile', 0x465363),
    shutterSlate: paint('timber', 0x314a3e),
    snowField: makeSnowPainter(),
    snowBright: 0xedf5fc,
    snowShade: 0xd0e0ee,
    icicleBlue: 0xb2ddf4,
    birchBark: 0xd8d2c5,
    birchEnd: 0xc49c68,
    peltGrey: paint('fur', 0x7c7469),
    peltRed: paint('fur', 0x9c5534),
    iron: paint('metal', 0x292f37),
    ironLight: paint('metal', 0x4b5461),
    bronze: paint('metal', 0xc29342),
    windowGlow: 0xffd578,
    lanternGlow: 0xffe296,
    clanCrimson: 0x962524,
    clanPine: 0x2d4a3f,
    hearthChar: 0x26282c,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. FROST-HEAVE BASALT PLINTH & SCULPTED SNOWDRIFT APRON (y = 0..14)
  // =========================================================================
  clampBox(g, 4, 0, 4, 203, 5, 171, P.basaltDeep, MAT_STONE);
  // Orthogonal dressed plinth faces (main hall + porch projection)
  clampBox(g, 10, 6, 10, 197, grade, 132, P.fieldStone, MAT_ASHLAR);
  clampBox(g, 10, 6, 10, 197, grade, 12, P.basaltXY, MAT_ASHLAR);
  clampBox(g, 10, 6, 130, 197, grade, 132, P.basaltXY, MAT_ASHLAR);
  clampBox(g, 10, 6, 10, 12, grade, 132, P.basaltZY, MAT_ASHLAR);
  clampBox(g, 195, 6, 10, 197, grade, 132, P.basaltZY, MAT_ASHLAR);

  clampBox(g, 64, 5, 126, 144, grade, 162, P.basaltXY, MAT_ASHLAR);
  // Plinth water-table stone cap molding
  clampBox(g, 9, grade - 1, 9, 198, grade, 133, P.stoneCap, MAT_ASHLAR);
  clampBox(g, 63, grade - 1, 126, 145, grade, 163, P.stoneCap, MAT_ASHLAR);

  // Corner basalt frost buttresses
  for (const [bx, bz] of [
    [9, 9], [192, 9], [9, 127], [192, 127], [63, 157], [139, 157],
  ]) {
    clampBox(g, bx, 0, bz, bx + 6, grade + 3, bz + 6, P.stoneQuoin, MAT_ASHLAR);
    clampBox(g, bx, grade + 4, bz, bx + 6, grade + 4, bz + 6, P.snowBright, MAT_SNOW);
  }

  // Broad South stone entry steps (x = 84..124, z = 158..171) + dressed cheek walls
  clampBox(g, 84, 5, 158, 124, 12, 162, P.basaltXY, MAT_ASHLAR);
  clampBox(g, 86, 5, 163, 122, 9, 166, P.basaltXY, MAT_ASHLAR);
  clampBox(g, 88, 5, 167, 120, 6, 171, P.stoneCap, MAT_ASHLAR);
  for (const sx of [80, 124]) {
    clampBox(g, sx, 6, 158, sx + 4, 17, 169, P.stoneQuoin, MAT_ASHLAR);
    clampBox(g, sx - 1, 18, 157, sx + 5, 19, 170, P.stoneCap, MAT_ASHLAR);
    clampBox(g, sx, 20, 158, sx + 4, 21, 169, P.snowBright, MAT_SNOW);
  }

  // Organic stepped wind-drifted snowbanks hugging the plinth perimeter (replaces flat snow pads)
  clampBox(g, 4, 6, 4, 203, 7, 9, P.snowField, MAT_SNOW);
  clampBox(g, 4, 6, 10, 9, 8, 171, P.snowField, MAT_SNOW);
  clampBox(g, 198, 6, 10, 203, 8, 171, P.snowField, MAT_SNOW);
  // Front flanking layered snowdrifts tapering toward steps
  clampBox(g, 8, 6, 134, 62, 8, 171, P.snowField, MAT_SNOW);
  clampBox(g, 146, 6, 134, 199, 8, 171, P.snowField, MAT_SNOW);
  clampBox(g, 10, 9, 134, 52, 10, 160, P.snowBright, MAT_SNOW);
  clampBox(g, 156, 9, 134, 197, 10, 160, P.snowBright, MAT_SNOW);
  clampBox(g, 12, 11, 134, 38, 12, 148, P.snowBright, MAT_SNOW);
  clampBox(g, 170, 11, 134, 195, 12, 148, P.snowBright, MAT_SNOW);

  // Recessed frost-vent arches cut into the basalt plinth skirt
  for (const ax of [42, 166]) {
    g.clearBox(ax - 5, 6, 127, ax + 5, 11, 134);
    g.clearBox(ax - 5, 6, 9, ax + 5, 11, 16);
    clampBox(g, ax - 5, 6, 131, ax - 5, 11, 131, P.iron, MAT_IRON);
    clampBox(g, ax, 6, 131, ax, 11, 131, P.iron, MAT_IRON);
    clampBox(g, ax + 5, 6, 131, ax + 5, 11, 131, P.iron, MAT_IRON);
  }
  for (const az of [44, 74, 104]) {
    g.clearBox(9, 6, az - 5, 16, 11, az + 5);
    g.clearBox(191, 6, az - 5, 198, 11, az + 5);
  }

  // Stacked winter birch firewood cordwood ricks sheltered under West & East eaves
  addBirchFirewoodStack(g, 13, grade + 1, 34, 20, grade + 16, 66, P);
  addBirchFirewoodStack(g, 187, grade + 1, 34, 194, grade + 16, 66, P);

  // =========================================================================
  // 2. HEAVY SADDLE-NOTCHED LARCH LOG CABIN SHELL & INTERIOR (y = 14..78)
  // =========================================================================
  clampBox(g, a, grade, c, b, plate, c + 6, P.larchLogXY, MAT_TIMBER);
  clampBox(g, a, grade, d - 6, b, plate, d, P.larchLogXY, MAT_TIMBER);
  clampBox(g, a, grade, c, a + 6, plate, d, P.larchLogZY, MAT_TIMBER);
  clampBox(g, b - 6, grade, c, b, plate, d, P.larchLogZY, MAT_TIMBER);
  // Warm larch plank floor & heavy dark-larch overhead ceiling tie-beams
  clampBox(g, a + 6, grade, c + 6, b - 6, grade, d - 6, P.plankFloor, MAT_TIMBER);
  for (let bx = a + 20; bx <= b - 20; bx += 24) {
    clampBox(g, bx - 2, plate - 5, c + 6, bx + 2, plate - 2, d - 6, P.larchDark, MAT_TIMBER);
  }

  const fFront = typedWallFrame(g, 'front', d, MAT_TIMBER);
  const fRear = typedWallFrame(g, 'rear', c, MAT_TIMBER);
  const fLeft = typedWallFrame(g, 'left', a, MAT_TIMBER);
  const fRight = typedWallFrame(g, 'right', b, MAT_TIMBER);

  // Sculpted horizontal protruding larch log drums + recessed chinking + corner notched log-ends
  for (let y = grade + 2; y <= plate - 4; y += 6) {
    fFront(a, y, 1, b, y + 3, 2, P.larchLogXY, MAT_TIMBER);
    fRear(a, y, 1, b, y + 3, 2, P.larchLogXY, MAT_TIMBER);
    fLeft(c, y + 2, 1, d, y + 5, 2, P.larchLogZY, MAT_TIMBER);
    fRight(c, y + 2, 1, d, y + 5, 2, P.larchLogZY, MAT_TIMBER);

    // Saddle-notched protruding corner log-ends sticking 5 voxels beyond corners with bright endgrain!
    for (const cz of [c + 2, d - 2]) {
      clampBox(g, a - 5, y, cz - 2, a - 1, y + 3, cz + 2, P.larchDark, MAT_TIMBER);
      clampBox(g, a - 5, y + 1, cz - 1, a - 5, y + 2, cz + 1, P.larchEnd, MAT_ENDGRAIN);
      clampBox(g, b + 1, y, cz - 2, b + 5, y + 3, cz + 2, P.larchDark, MAT_TIMBER);
      clampBox(g, b + 5, y + 1, cz - 1, b + 5, y + 2, cz + 1, P.larchEnd, MAT_ENDGRAIN);
    }
    for (const cx of [a + 2, b - 2]) {
      clampBox(g, cx - 2, y + 2, c - 5, cx + 2, y + 5, c - 1, P.larchDark, MAT_TIMBER);
      clampBox(g, cx - 1, y + 3, c - 5, cx + 1, y + 4, c - 5, P.larchEnd, MAT_ENDGRAIN);
      clampBox(g, cx - 2, y + 2, d + 1, cx + 2, y + 5, d + 5, P.larchDark, MAT_TIMBER);
      clampBox(g, cx - 1, y + 3, d + 5, cx + 1, y + 4, d + 5, P.larchEnd, MAT_ENDGRAIN);
    }
  }

  // Stepped basalt-and-larch structural buck-posts on all 4 facades
  for (const px of [32, 66, 142, 176]) {
    steppedPier(fFront, { center: px, base: grade, spring: 72, half: 2, stone: P.larchDarkFlat, trim: 0x828994 });
    steppedPier(fRear, { center: px, base: grade, spring: 72, half: 2, stone: P.larchDarkFlat, trim: 0x828994 });
  }
  for (const pz of [30, 56, 90, 116]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 72, half: 2, stone: P.larchDarkFlat, trim: 0x828994 });
    steppedPier(fRight, { center: pz, base: grade, spring: 72, half: 2, stone: P.larchDarkFlat, trim: 0x828994 });
  }

  // Deep-set frost-shuttered cabin windows on all 4 walls (zero occlusion!)
  addFrostShutteredWindow(g, fFront, 'front', d, 49, 34, 6, 20, P, glassSpecs, true);
  addFrostShutteredWindow(g, fFront, 'front', d, 159, 34, 6, 20, P, glassSpecs, true);
  addFrostShutteredWindow(g, fRear, 'rear', c, 49, 34, 6, 20, P, glassSpecs, true);
  addFrostShutteredWindow(g, fRear, 'rear', c, 159, 34, 6, 20, P, glassSpecs, true);
  addFrostShutteredWindow(g, fLeft, 'left', a, 73, 34, 7, 20, P, glassSpecs, true);
  addFrostShutteredWindow(g, fRight, 'right', b, 73, 34, 7, 20, P, glassSpecs, true);

  // Main Cabin Door opening from South vestibule into main hall (clear x = 90..117, y = 15..54)
  g.clearBox(90, grade + 1, d - 6, 117, 54, d + 4);
  archRing(fFront, {
    center: 104,
    spring: 40,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: P.larchDarkFlat,
    joint: P.chinkingLight,
    key: 0xc29342,
  });

  // =========================================================================
  // 3. NORTH BASALT HEARTH CHIMNEY (TRUE HOLLOW FLUE, ZERO STATIC FIRE!)
  // =========================================================================
  // Stepped coursed basalt hearth breast + corner quoins + iron straps
  clampBox(g, 88, 0, 12, 120, 44, 34, P.basaltXY, MAT_ASHLAR);
  clampBox(g, 87, 42, 11, 121, 45, 35, P.stoneCap, MAT_ASHLAR);
  clampBox(g, 87, 46, 11, 121, 47, 15, P.snowBright, MAT_SNOW);
  // Hearth firebox opening facing South into main hall (x = 95..113, y = 15..34, z = 22..36)
  g.clearBox(95, grade + 1, 22, 113, 34, 36);
  clampBox(g, 94, grade, 22, 114, grade, 37, P.hearthChar, MAT_STONE);
  clampBox(g, 98, grade + 1, 25, 99, grade + 3, 31, P.iron, MAT_IRON);
  clampBox(g, 109, grade + 1, 25, 110, grade + 3, 31, P.iron, MAT_IRON);
  clampBox(g, 86, 35, 22, 122, 38, 36, P.larchDark, MAT_TIMBER);

  // Tapered vertical stone chimney stack rising to y = 152 with dressed quoins & iron bands
  clampBox(g, 94, 45, 11, 114, 148, 29, P.basaltXY, MAT_ASHLAR);
  for (let qy = 48; qy <= 142; qy += 10) {
    clampBox(g, 93, qy, 10, 96, qy + 5, 13, P.stoneQuoin, MAT_ASHLAR);
    clampBox(g, 112, qy, 10, 115, qy + 5, 13, P.stoneQuoin, MAT_ASHLAR);
    clampBox(g, 93, qy, 27, 96, qy + 5, 30, P.stoneQuoin, MAT_ASHLAR);
    clampBox(g, 112, qy, 27, 115, qy + 5, 30, P.stoneQuoin, MAT_ASHLAR);
  }
  for (const by of [68, 106, 136]) {
    clampBox(g, 93, by, 10, 115, by + 1, 30, P.iron, MAT_IRON);
  }
  clampBox(g, 92, 146, 9, 116, 149, 31, P.stoneCap, MAT_ASHLAR);
  // Four corner iron flue-cap struts supporting the separable kinetic `snowroof_cabin_flue_cap`
  for (const cx of [95, 112]) {
    for (const cz of [12, 27]) {
      clampBox(g, cx, 149, cz, cx + 1, 152, cz + 1, P.iron, MAT_IRON);
    }
  }
  // Carve TRUE hollow unobstructed vertical chimney flue straight up from firebox through crown!
  g.clearBox(100, 20, 16, 108, 153, 24);

  // =========================================================================
  // 4. INTERIOR WARM TRAPPER HALL FURNISHINGS
  // =========================================================================
  clampBox(g, 86, grade + 1, 66, 122, grade + 10, 86, P.larchDark, MAT_TIMBER);
  g.clearBox(89, grade + 1, 69, 119, grade + 7, 83);
  clampBox(g, 90, grade + 11, 70, 116, grade + 11, 82, P.peltRed, MAT_FUR);
  clampBox(g, 32, grade + 1, 32, 62, grade + 8, 52, P.larchMidFlat, MAT_TIMBER);
  clampBox(g, 34, grade + 9, 34, 60, grade + 10, 50, P.peltGrey, MAT_FUR);
  for (const [bx, bz] of [[168, 36], [168, 48], [168, 108]]) {
    clampBox(g, bx - 3, grade + 1, bz - 3, bx + 3, grade + 10, bz + 3, P.larchWarmFlat, MAT_TIMBER);
    clampBox(g, bx - 3, grade + 3, bz - 3, bx + 3, grade + 3, bz + 3, P.iron, MAT_IRON);
    clampBox(g, bx - 3, grade + 8, bz - 3, bx + 3, grade + 8, bz + 3, P.iron, MAT_IRON);
  }

  // =========================================================================
  // 5. COVERED SOUTH SNOW-ENTRY VESTIBULE PORCH & TRAPPER PROPS (z = 126..160)
  // =========================================================================
  const px0 = 68;
  const px1 = 140;
  const pz1 = 160;
  clampBox(g, px0, grade, d + 1, px1, grade, pz1, P.plankFloor, MAT_TIMBER);

  // Heavy larch porch columns on dressed stone bases + diagonal snow-load knee-braces
  for (const [cx, cz] of [
    [px0 + 2, pz1 - 2], [84, pz1 - 2], [124, pz1 - 2], [px1 - 2, pz1 - 2],
    [px0 + 2, 144], [px1 - 2, 144],
  ]) {
    clampBox(g, cx - 2, grade + 1, cz - 2, cx + 2, 72, cz + 2, P.larchDark, MAT_TIMBER);
    clampBox(g, cx - 3, grade + 1, cz - 3, cx + 3, grade + 5, cz + 3, P.stoneQuoin, MAT_ASHLAR);
    clampBox(g, cx - 3, 65, cz - 3, cx + 3, 67, cz + 3, P.iron, MAT_IRON);
  }
  // Porch top wall-plates, header beam & carved timber lodge nameplate above entrance
  clampBox(g, px0, 68, pz1 - 3, px1, 72, pz1, P.larchDark, MAT_TIMBER);
  clampBox(g, px0, 68, d, px0 + 3, 72, pz1, P.larchDark, MAT_TIMBER);
  clampBox(g, px1 - 3, 68, d, px1, 72, pz1, P.larchDark, MAT_TIMBER);
  clampBox(g, 92, 59, pz1, 116, 65, pz1 + 2, P.larchEnd, MAT_ENDGRAIN);
  clampBox(g, 91, 58, pz1, 117, 59, pz1 + 2, P.iron, MAT_IRON);
  clampBox(g, 91, 65, pz1, 117, 66, pz1 + 2, P.iron, MAT_IRON);
  clampBox(g, 102, 61, pz1 + 2, 106, 63, pz1 + 3, P.bronze, MAT_BRASS);

  // Waist-high horizontal log porch railings (central entry x = 86..121 wide open!)
  for (const [rx0, rx1] of [[px0 + 2, 84], [124, px1 - 2]]) {
    clampBox(g, rx0, grade + 1, pz1 - 2, rx1, grade + 14, pz1 - 1, P.larchLogXY, MAT_TIMBER);
    clampBox(g, rx0, grade + 15, pz1 - 2, rx1, grade + 16, pz1, P.larchDark, MAT_TIMBER);
  }
  for (const rx of [px0 + 2, px1 - 2]) {
    clampBox(g, rx - 1, grade + 1, d + 2, rx + 1, grade + 14, pz1 - 2, P.larchLogZY, MAT_TIMBER);
    clampBox(g, rx - 1, grade + 15, d + 2, rx + 1, grade + 16, pz1 - 2, P.larchDark, MAT_TIMBER);
  }

  // Porch Trapper Props: fur-stretching frames, snowshoes, and birch firewood rick
  for (const fz of [134, 144]) {
    clampBox(g, 73, grade + 1, fz, 74, grade + 24, fz + 8, P.larchWarmFlat, MAT_TIMBER);
    clampBox(g, 74, grade + 4, fz + 2, 75, grade + 20, fz + 6, fz === 134 ? P.peltGrey : P.peltRed, MAT_FUR);
  }
  for (const sx of [124, 131]) {
    clampBox(g, sx - 2, grade + 18, d + 2, sx + 2, grade + 34, d + 3, P.larchEnd, MAT_ENDGRAIN);
    clampBox(g, sx - 1, grade + 21, d + 3, sx + 1, grade + 31, d + 3, P.chinkingLight, MAT_FABRIC);
  }
  addBirchFirewoodStack(g, 128, grade + 1, 136, 136, grade + 14, 152, P);

  // Static hanging storm lanterns flanking entrance + SE wrought-iron bracket for kinetic lantern
  addStaticPorchLantern(g, 84, 67, pz1 + 3, P);
  addStaticPorchLantern(g, 124, 67, pz1 + 3, P);
  // SE wrought-iron porch arm anchoring separable kinetic `snowroof_cabin_porch_lantern`
  const kLanX = px1 + 3; // 143
  const kLanZ = pz1 - 2; // 158
  clampBox(g, px1, 66, kLanZ - 1, kLanX + 1, 68, kLanZ + 1, P.iron, MAT_IRON);
  clampBox(g, px1, 60, kLanZ - 1, px1 + 1, 66, kLanZ + 1, P.iron, MAT_IRON);
  clampBox(g, kLanX, 66, kLanZ, kLanX, 67, kLanZ, P.bronze, MAT_BRASS);

  // =========================================================================
  // 6. COHESIVE ALPINE SNOW-LADEN T-GABLE ROOF, HORIZONTAL GABLES & ICICLES
  // =========================================================================
  const rcz = 73;
  const rHalfZ = 67;
  const roofRise = 66; // peaks at y = 144

  // Exposed dark-larch rafter tails under North & South main eaves
  for (let x = 14; x <= 194; x += 8) {
    clampBox(g, x, plate - 3, 8, x + 1, plate - 1, c, P.larchDark, MAT_TIMBER);
    clampBox(g, x, plate - 3, d, x + 1, plate - 1, 138, P.larchDark, MAT_TIMBER);
  }

  for (let z = 6; z <= 140; z += 1) {
    const v = Math.abs(z - rcz) / rHalfZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    for (let x = 8; x <= 200; x += 1) {
      const rib = Math.floor(x / 10) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(plate, h - 3), z, x, h + rib, z, rib ? P.roofSlate : P.roofSlateAlt, MAT_TILE);
      // Cohesive alpine snow blanket: thin drip-edge reveal at very bottom (v > 0.93)
      // and warm thermal melt halo directly adjacent to the North stone chimney stack!
      const nearChimney = z <= 36 && Math.abs(x - 104) <= 15;
      if (v <= 0.92 && !nearChimney) {
        const snowThick = v < 0.2 || v > 0.72 ? 3 : 2;
        clampBox(g, x, h + rib + 1, z, x, h + rib + snowThick, z, P.snowField, MAT_SNOW);
      }
    }
    // Horizontal saddle-notched larch log gable end-walls (eliminates vertical plaid striping!)
    if (z >= c && z <= d && h > plate + 1) {
      clampBox(g, a, plate, z, a + 4, h - 3, z, P.larchLogZY, MAT_TIMBER);
      clampBox(g, b - 4, plate, z, b, h - 3, z, P.larchLogZY, MAT_TIMBER);
      // Crisp dark-larch outer bargeboards framing both gable edges
      clampBox(g, a - 1, Math.max(plate, h - 4), z, a, h - 1, z, P.larchDark, MAT_TIMBER);
      clampBox(g, b, Math.max(plate, h - 4), z, b + 1, h - 1, z, P.larchDark, MAT_TIMBER);
    }
  }

  // Heavy larch main ridge beam, snow crest & crossed northern Ironthorn ridge horns
  clampBox(g, 8, 143, rcz - 2, 200, 146, rcz + 2, P.larchDark, MAT_TIMBER);
  clampBox(g, 10, 147, rcz - 1, 198, 148, rcz + 1, P.snowBright, MAT_SNOW);
  for (const fx of [10, 198]) {
    for (let k = 0; k <= 6; k += 1) {
      clampBox(g, fx - 1, 144 + k, rcz - k, fx + 1, 145 + k, rcz - k + 1, P.larchDark, MAT_TIMBER);
      clampBox(g, fx - 1, 144 + k, rcz + k - 1, fx + 1, 145 + k, rcz + k, P.larchDark, MAT_TIMBER);
    }
  }

  // Attic loft frost windows carved cleanly into West & East log gable triangles!
  addFrostShutteredWindow(g, fLeft, 'left', a, rcz, plate + 14, 5, 14, P, glassSpecs, false);
  addFrostShutteredWindow(g, fRight, 'right', b, rcz, plate + 14, 5, 14, P, glassSpecs, false);

  // Re-assert chimney stack piercing North roof cleanly & open flue
  clampBox(g, 94, plate, 11, 114, 148, 29, P.basaltXY, MAT_ASHLAR);
  for (const by of [106, 136]) {
    clampBox(g, 93, by, 10, 115, by + 1, 30, P.iron, MAT_IRON);
  }
  clampBox(g, 92, 146, 9, 116, 149, 31, P.stoneCap, MAT_ASHLAR);
  for (const cx of [95, 112]) {
    for (const cz of [12, 27]) {
      clampBox(g, cx, 149, cz, cx + 1, 152, cz + 1, P.iron, MAT_IRON);
    }
  }
  g.clearBox(100, 20, 16, 108, 153, 24);

  // Intersecting steep T-gable roof over South snow-entry vestibule porch (x = 58..150, z = 116..168)
  const prcx = 104;
  const pHalfX = 46;
  const pRise = 42; // peaks at y = 114
  for (let x = 58; x <= 150; x += 1) {
    const u = Math.abs(x - prcx) / pHalfX;
    const h = 72 + Math.round(pRise * Math.max(0, 1 - u));
    for (let z = 116; z <= 168; z += 1) {
      const rib = Math.floor(z / 10) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(72, h - 2), z, x, h + rib, z, rib ? P.roofSlate : P.roofSlateAlt, MAT_TILE);
      if (u <= 0.9) {
        clampBox(g, x, h + rib + 1, z, x, h + rib + 2, z, P.snowField, MAT_SNOW);
      }
    }
    // Porch South gable pediment with recessed horizontal larch logs + proud timber truss frame!
    if (x >= px0 && x <= px1 && h > 73) {
      clampBox(g, x, 72, pz1 - 2, x, h - 2, pz1 - 1, P.larchLogXY, MAT_TIMBER);
      // Outer sloping bargeboard on South face
      clampBox(g, x, Math.max(72, h - 3), pz1, x, h - 1, pz1 + 1, P.larchDark, MAT_TIMBER);
    }
  }
  // Carved timber king-post truss & forged-iron lodge crest medallion inside the South porch pediment
  clampBox(g, prcx - 2, 72, pz1 - 1, prcx + 2, 111, pz1 + 1, P.larchDark, MAT_TIMBER);
  clampBox(g, px0 + 12, 86, pz1 - 1, px1 - 12, 89, pz1 + 1, P.larchDark, MAT_TIMBER);
  for (let k = 0; k <= 12; k += 1) {
    clampBox(g, prcx - 2 - k, 89 + k, pz1, prcx - k, 91 + k, pz1 + 1, P.larchDark, MAT_TIMBER);
    clampBox(g, prcx + k, 89 + k, pz1, prcx + 2 + k, 91 + k, pz1 + 1, P.larchDark, MAT_TIMBER);
  }
  // Iron-and-brass Ironthorn lodge crest boss at pediment center
  clampBox(g, prcx - 5, 84, pz1 + 1, prcx + 5, 92, pz1 + 2, P.iron, MAT_IRON);
  clampBox(g, prcx - 3, 86, pz1 + 2, prcx + 3, 90, pz1 + 2, P.bronze, MAT_BRASS);

  // Porch ridge beam + forged-iron gable mast with brass rings anchoring the wind pennant
  clampBox(g, prcx - 2, 113, 116, prcx + 2, 116, 168, P.larchDark, MAT_TIMBER);
  clampBox(g, prcx - 1, 117, 118, prcx + 1, 118, 166, P.snowBright, MAT_SNOW);
  clampBox(g, prcx, 116, 166, prcx, 127, 166, P.iron, MAT_IRON);
  for (const ry of [120, 123, 126]) {
    clampBox(g, prcx, ry, 166, prcx + 1, ry, 166, P.bronze, MAT_BRASS);
  }

  // Sculpted crystal icicles (`ice`) dripping from main and porch eaves
  for (let x = 14; x <= 194; x += 6) {
    const len = 3 + ((x * 7) % 5);
    clampBox(g, x, plate - 2 - len, 6, x, plate - 2, 7, P.icicleBlue, MAT_ICE);
    if (x < 56 || x > 152) {
      clampBox(g, x, plate - 2 - len, 139, x, plate - 2, 140, P.icicleBlue, MAT_ICE);
    }
  }
  for (let z = 122; z <= 166; z += 6) {
    const len = 3 + ((z * 5) % 4);
    clampBox(g, 58, 70 - len, z, 59, 70, z, P.icicleBlue, MAT_ICE);
    clampBox(g, 149, 70 - len, z, 150, 70, z, P.icicleBlue, MAT_ICE);
  }

  // Final re-clear safety pass on vestibule entry, cabin main door, hearth firebox & hollow flue
  g.clearBox(86, grade + 1, 154, 121, 56, 164);
  g.clearBox(90, grade + 1, d - 6, 117, 54, d + 4);
  g.clearBox(95, grade + 1, 22, 113, 34, 36);
  g.clearBox(100, 20, 16, 108, 153, 24);

  // =========================================================================
  // 7. SOLID-POST-BACKED IRONTHORN CLAN BANNERS & GABLE PENNANT (`clothParts`)
  // =========================================================================
  // Mounted flush on solid porch outer corner posts (above rails y=30, below eaves y=68)
  stampPostBannerZ(g, px0 + 2, 58, pz1, 1, P, clothSpecs, P.clanCrimson, 0.3);
  stampPostBannerZ(g, px1 - 2, 58, pz1, 1, P, clothSpecs, P.clanPine, 1.4);

  // Trapper clan wind pennant pinned flush to the gable iron mast (`pin: 'left'`)
  const penW = 14; // 0.875m
  const penH = 6; // 0.375m
  clothSpecs.push({
    pos: [prcx + penW * 0.5 + 0.5, 123.5, 166.5],
    size: [r3(penW * VS), r3(penH * VS)],
    rotation: [0, 0, 0],
    tint: P.clanCrimson,
    pin: 'left',
    amplitude: 0.08,
    phase: 2.3,
  });

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - occ.minVY) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const rotY = gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : gs.face === 'left' ? -Math.PI * 0.5 : 0;
      return Object.freeze({
        position: Object.freeze([lx(vx), ly(gs.v), lz(vz)]),
        size: Object.freeze([...gs.size]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        size: Object.freeze([...cs.size]),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: cs.phase ?? r3(idx * 0.83),
      })
    )
  );

  const flueWorldPos = Object.freeze([lx(104.5), ly(CHIMNEY_TOP_Y), lz(20.5)]);
  const lanternWorldPos = Object.freeze([lx(kLanX + 0.5), ly(67.5), lz(kLanZ + 0.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: FLUE_CAP_KEY,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: flueWorldPos,
      speed: 0.42,
    }),
    Object.freeze({
      node: LANTERN_KEY,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: lanternWorldPos,
      amplitude: 0.18,
      speed: 0.78,
    }),
  ]);

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const handle = finish(resolvedId, g, finishOpts, {
    facadePlan,
    frontageSpec,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  const kineticChildren = buildCabinKineticSubmeshes(P, flueWorldPos, lanternWorldPos, finishOpts);
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(...kineticChildren);
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = (name) => {
      if (handle.object3D.name === name) return handle.object3D;
      return handle.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = runtimeKineticParts;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  handle.groundOffsetY = 0;
  return handle;
}

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolved = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildBase(resolved, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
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
  build,
  buildVisual,
});
