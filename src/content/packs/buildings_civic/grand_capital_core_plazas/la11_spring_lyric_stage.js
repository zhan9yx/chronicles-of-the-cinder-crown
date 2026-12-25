/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la11_spring_lyric_stage.js
 * Unified Single Gold Version (Batch L2-Arch #20) — Whitebirch Sylvan Capital Core Plaza Landmark:
 * `c9_cap_wb_spring_lyric_stage` (Spring-Channel Acoustic Lyric Stage / 清泉吟唱台)
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `foliage`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`). Fixes legacy `m.marbleMain` undefined bug and wraps `wallFrame`.
 * - STRICTLY ZERO STATIC WATER VOXELS, ZERO `waterLayout`, ZERO `waterFeatures`:
 *   Four excavated DRY closed-shell spring-channel reflecting basins (west/east front channels +
 *   west/east flank channels) with inlaid mosaic stone beds and sculpted silver-bronze spouts,
 *   backed by pure-data `fluidContainers` (`closedShell: true, initialMass: 0`) + `fluidSources`.
 * - Open-Air Acoustic Canopy & Backstage Luthier Pavilion: ribbed emerald-shingle & silver-birch
 *   acoustic half-dome crowned with a sculpted gilded lyre finial, floral proscenium vines,
 *   stage footlights, corner parapet lotus finials, and walkable 2-story backstage luthier hall.
 * - Zero occluded `glassPanes` (`0/13`, recessed strictly behind timber mullions at `d = -3.0`
 *   and aligned via post-carve `measureOccupied(g)`).
 * - Zero floating `clothParts` (`0/6`, all 6 kept by `clothPlacementSanitizer`, horizontal iron
 *   rods stamped FIRST + brass collars LAST at `t = -0.4, 0, +0.4`).
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`acoustic_lyre_chime` &
 *   `lyric_guild_sign` gentle `oscillate` submeshes).
 * - Full union of `la11` + `p4s2` `interactionSockets` & `atomicSpec.ports` (strict 3-key
 *   `atomicSpec` whitelist), plus frozen 10-field pure-data `frontageSpec` across all 5 sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_wb_spring_lyric_stage';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid grounded celadon-stone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

// Canonical semantic material keys (zero matte_voxel, zero water)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const CHIME_NODE = 'acoustic_lyre_chime';
const SIGN_NODE = 'lyric_guild_sign';

const DIM_X = 176;
const DIM_Y = 156;
const DIM_Z = 168;

const PLAN_A = 20;
const PLAN_B = 156;
const PLAN_C = 18;
const PLAN_D = 128;
const STAGE_BACK_Z = 74;
const MID_X = 88;
const PLATE = 92;

const FLOOR_1_Y = 20; // 0.375m elevated acoustic recital stage deck
const FLOOR_2_Y = 56; // 2F luthier & instrument loft

const r4 = (n) => Math.round(n * 10000) / 10000;
const FLOOR1_M = r4((FLOOR_1_Y - GRADE) * VS);
const FLOOR2_M = r4((FLOOR_2_Y - GRADE) * VS);
const STORY1_H = r4((FLOOR_2_Y - FLOOR_1_Y) * VS);
const STORY2_H = r4((PLATE - FLOOR_2_Y) * VS);

// Nominal occupied center for static exports (matches occ x=6..170 -> cx=88.5, z=12..154 -> cz=83.5)
const NOM_CX = 88.5;
const NOM_CZ = 83.5;
const toX = (gx) => r4((gx - NOM_CX) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz) => r4((gz - NOM_CZ) * VS);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

// Pure-data 100% DRY closed-shell spring channels (ZERO baked water voxels)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'front_spring_channel_west',
    closedShell: true,
    initialMass: 0,
    capacityL: 1772,
    spillRimY: toY(16),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'front_spring_channel_west_open_top', kind: 'open_top', localPos: Object.freeze({ x: toX(53), y: toY(16), z: toZ(143) }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 0.65 }),
      Object.freeze({ id: 'west_spring_spout_inlet', kind: 'inlet', localPos: Object.freeze({ x: toX(53), y: toY(18), z: toZ(136) }), normal: Object.freeze({ x: 0, y: 0, z: 1 }), radiusM: 0.08 }),
    ]),
  }),
  Object.freeze({
    id: 'front_spring_channel_east',
    closedShell: true,
    initialMass: 0,
    capacityL: 1772,
    spillRimY: toY(16),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'front_spring_channel_east_open_top', kind: 'open_top', localPos: Object.freeze({ x: toX(123), y: toY(16), z: toZ(143) }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 0.65 }),
      Object.freeze({ id: 'east_spring_spout_inlet', kind: 'inlet', localPos: Object.freeze({ x: toX(123), y: toY(18), z: toZ(136) }), normal: Object.freeze({ x: 0, y: 0, z: 1 }), radiusM: 0.08 }),
    ]),
  }),
  Object.freeze({
    id: 'west_flank_spring_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 1420,
    spillRimY: toY(16),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'west_flank_spring_channel_open_top', kind: 'open_top', localPos: Object.freeze({ x: toX(12.5), y: toY(16), z: toZ(84) }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 0.4 }),
      Object.freeze({ id: 'west_flank_spout_inlet', kind: 'inlet', localPos: Object.freeze({ x: toX(17), y: toY(18), z: toZ(84) }), normal: Object.freeze({ x: -1, y: 0, z: 0 }), radiusM: 0.08 }),
    ]),
  }),
  Object.freeze({
    id: 'east_flank_spring_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 1420,
    spillRimY: toY(16),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'east_flank_spring_channel_open_top', kind: 'open_top', localPos: Object.freeze({ x: toX(163.5), y: toY(16), z: toZ(84) }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 0.4 }),
      Object.freeze({ id: 'east_flank_spout_inlet', kind: 'inlet', localPos: Object.freeze({ x: toX(159), y: toY(18), z: toZ(84) }), normal: Object.freeze({ x: 1, y: 0, z: 0 }), radiusM: 0.08 }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({ id: 'west_spring_spout_pour', kind: 'water', containerId: 'front_spring_channel_west', localPos: Object.freeze({ x: toX(53), y: toY(18), z: toZ(136) }), direction: Object.freeze({ x: 0, y: -0.85, z: 0.5268 }), flowRateLs: 1.4, radiusM: 0.08 }),
  Object.freeze({ id: 'east_spring_spout_pour', kind: 'water', containerId: 'front_spring_channel_east', localPos: Object.freeze({ x: toX(123), y: toY(18), z: toZ(136) }), direction: Object.freeze({ x: 0, y: -0.85, z: 0.5268 }), flowRateLs: 1.4, radiusM: 0.08 }),
  Object.freeze({ id: 'west_flank_spout_pour', kind: 'water', containerId: 'west_flank_spring_channel', localPos: Object.freeze({ x: toX(17), y: toY(18), z: toZ(84) }), direction: Object.freeze({ x: -0.5268, y: -0.85, z: 0 }), flowRateLs: 1.1, radiusM: 0.08 }),
  Object.freeze({ id: 'east_flank_spout_pour', kind: 'water', containerId: 'east_flank_spring_channel', localPos: Object.freeze({ x: toX(159), y: toY(18), z: toZ(84) }), direction: Object.freeze({ x: 0.5268, y: -0.85, z: 0 }), flowRateLs: 1.1, radiusM: 0.08 }),
]);

const WATER_BASINS = Object.freeze([
  Object.freeze({
    id: 'front_spring_reflecting_basin_west',
    kind: 'recessed_spring_channel',
    floorY: toY(11),
    rimY: toY(16),
    waterLevelY: toY(14.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(32), y: toY(11), z: toZ(136) }),
      max: Object.freeze({ x: toX(74), y: toY(16), z: toZ(150) }),
    }),
    spout: Object.freeze({ x: toX(53), y: toY(18), z: toZ(135) }),
  }),
  Object.freeze({
    id: 'front_spring_reflecting_basin_east',
    kind: 'recessed_spring_channel',
    floorY: toY(11),
    rimY: toY(16),
    waterLevelY: toY(14.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(102), y: toY(11), z: toZ(136) }),
      max: Object.freeze({ x: toX(144), y: toY(16), z: toZ(150) }),
    }),
    spout: Object.freeze({ x: toX(123), y: toY(18), z: toZ(135) }),
  }),
  Object.freeze({
    id: 'west_flank_spring_channel',
    kind: 'recessed_spring_channel',
    floorY: toY(11),
    rimY: toY(16),
    waterLevelY: toY(14.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(8), y: toY(11), z: toZ(54) }),
      max: Object.freeze({ x: toX(17), y: toY(16), z: toZ(114) }),
    }),
    spout: Object.freeze({ x: toX(18), y: toY(18), z: toZ(84) }),
  }),
  Object.freeze({
    id: 'east_flank_spring_channel',
    kind: 'recessed_spring_channel',
    floorY: toY(11),
    rimY: toY(16),
    waterLevelY: toY(14.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(159), y: toY(11), z: toZ(54) }),
      max: Object.freeze({ x: toX(168), y: toY(16), z: toZ(114) }),
    }),
    spout: Object.freeze({ x: toX(158), y: toY(18), z: toZ(84) }),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.3125,
  depthM: 8.9375,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: r4((60 - FLOOR_1_Y) * VS),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'open_acoustic_proscenium_stage', planeCoordM: 4.4688, normal: Object.freeze([0, 0, 1]), spanM: 10.3125, flushFace: false, cornerType: 'fluted_marble_proscenium_pier' }),
    Object.freeze({ side: 'rear', kind: 'backstage_luthier_portal', planeCoordM: -4.4688, normal: Object.freeze([0, 0, -1]), spanM: 10.3125, flushFace: false, cornerType: 'fluted_marble_proscenium_pier' }),
    Object.freeze({ side: 'left', kind: 'colonnade_wing_channel', planeCoordM: -5.1563, normal: Object.freeze([-1, 0, 0]), spanM: 8.9375, flushFace: false, cornerType: 'fluted_marble_proscenium_pier' }),
    Object.freeze({ side: 'right', kind: 'colonnade_wing_channel', planeCoordM: 5.1563, normal: Object.freeze([1, 0, 0]), spanM: 8.9375, flushFace: false, cornerType: 'fluted_marble_proscenium_pier' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'front_ceremonial_stage_bridge', at: Object.freeze([0, FLOOR1_M, 4.3188]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(28 * VS), clearHeightM: r4(40 * VS), thresholdY: FLOOR1_M }),
    Object.freeze({ socketId: 'sock_stage_backstage_portal', portId: 'door_stage_backstage_portal', role: 'stage_to_luthier_hall_portal', at: Object.freeze([0, FLOOR1_M, toZ(STAGE_BACK_Z)]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(28 * VS), clearHeightM: r4(40 * VS), thresholdY: FLOOR1_M }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_spring_lyric_stage', minX: -5.1563, maxX: 5.1563, minZ: -4.4688, maxZ: 4.4688, baseY: ORIGIN_Y, topY: 0, profile: 'celadon_moss_amphitheater_plinth' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'celadon_spring_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: 'stone', yRangeM: Object.freeze([ORIGIN_Y, FLOOR1_M]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'whitebirch_marble_pavilion', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([FLOOR1_M, r4((PLATE - GRADE) * VS)]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_acoustic_lyre_chime', kind: 'lyre_chime', at: Object.freeze([toX(MID_X + 0.5), toY(82), toZ(PLAN_D - 2)]), normal: Object.freeze([0, -1, 0]), clearanceM: toY(68) }),
    Object.freeze({ id: 'fix_lyric_guild_sign', kind: 'hanging_guild_sign', at: Object.freeze([toX(PLAN_A - 5), toY(54), toZ(PLAN_D - 2)]), normal: Object.freeze([0, 0, 1]), clearanceM: toY(42) }),
    Object.freeze({ id: 'fix_dry_spring_channel_west', kind: 'dry_basin', at: Object.freeze([toX(53), toY(16), toZ(143)]), normal: Object.freeze([0, 1, 0]), clearanceM: toY(16) }),
  ]),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '清泉吟唱台',
  nameEn: 'Spring-Channel Acoustic Lyric Stage',
  shortName: 'spring_lyric_stage',
  category: 'building',
  capitalKey: 'whitebirch',
  stories: 2,
  walkable: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 28 / 16,
  doorH: 40 / 16,
  fluidContainers,
  fluidSources,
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
  interiorMode: 'procedural',
  walkable: true,
  floors: Object.freeze([FLOOR1_M, FLOOR2_M]),
  rooms: Object.freeze([
    'acoustic_shell_recital_stage_deck',
    'conductor_podium_and_amphitheater_apron',
    'backstage_dressing_and_instrument_hall_1f',
    'whitebirch_luthier_acoustic_loft_2f',
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ floor: 0, x: 88, z: 108, tag: 'lyric_conductor_lectern', reservedOnly: true }),
    Object.freeze({ floor: 0, x: 46, z: 42, tag: 'harp_and_lute_instrument_racks', reservedOnly: true }),
    Object.freeze({ floor: 1, x: 118, z: 44, tag: 'luthier_soundboard_workbench', reservedOnly: true }),
  ]),
  waterBasins: WATER_BASINS,
  fluidContainers,
  fluidSources,
  doorClearanceMeters: Object.freeze({ width: 28 / 16, height: 40 / 16 }),
  doorBaseY: FLOOR1_M,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A) * VS),
    r4((PLAN_D - PLAN_C) * VS),
  ]),
});

function makeMaterials() {
  return {
    plinthDark: paint('ashlar', 0x5e6d63),
    plinthMid: paint('ashlar', 0x738478),
    plinthTrim: paint('ashlar', 0x98aa9c),
    basinBedA: paint('ashlar', 0x455851),
    basinBedB: paint('ashlar', 0x556c63),
    marble: paint('ashlar', 0xe8ece4),
    ivory: paint('plaster', 0xf4f7f1),
    celadon: paint('ashlar', 0xc2d0be),
    birchBark: paint('plaster', 0xdce3d8),
    birchWood: paint('timber', 0xb9ae99),
    timberDark: paint('timber', 0x7a6a55),
    roofMain: paint('tile', 0x2d6e4e),
    roofAlt: paint('tile', 0x3c8660),
    roofRidge: paint('tile', 0x87b892),
    moss: paint('thatch', 0x4e7c48),
    blossom: paint('thatch', 0xead7a8),
    silverBronze: paint('metal', 0xc2b688),
    brassBright: paint('metal', 0xd8bd68),
    metalDark: paint('metal', 0x3a4a47),
    moonGlow: paint('glaze', 0xb9f7e4),
    lanternGlow: paint('glaze', 0xffe6a3),
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1), ub = Math.max(u0, u1);
      const va = Math.min(v0, v1), vb = Math.max(v0, v1);
      const da = Math.min(d0, d1), db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
      }
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function measureOccupied(g) {
  let minX = g.dimX, maxX = -1;
  let minY = g.dimY, maxY = -1;
  let minZ = g.dimZ, maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimZ * dimX;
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
    minX, maxX, minY, maxY, minZ, maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

// Stamp a carved arched Whitebirch mullioned window + unobstructed sea-glass pane at `d = -3.0` (`0` occluded!)
function stampBirchWindow(g, stamp, toWorld, side, u, vBase, halfW, height, m, panes, isFar) {
  const a = toWorld(u - halfW, vBase, -6);
  const b = toWorld(u + halfW, vBase + height - 1, 3);
  stamp(u - halfW - 2, vBase - 2, 1, u + halfW + 2, vBase + height + 1, 3, m.ivory, MAT_PLASTER);
  clearRegion(g, a[0], a[1], a[2], b[0], b[1], b[2]);
  stamp(u - halfW - 3, vBase - 2, 1, u + halfW + 3, vBase - 1, 4, m.plinthTrim, MAT_ASHLAR);
  stamp(u - halfW - 3, vBase + height + 1, 1, u + halfW + 3, vBase + height + 2, 4, m.roofAlt, MAT_TILE);
  if (!isFar) {
    stamp(u, vBase, -1, u, vBase + height - 1, 0, m.birchWood, MAT_TIMBER);
    const barV = vBase + Math.floor(height * 0.54);
    stamp(u - halfW, barV, -1, u + halfW, barV, 0, m.birchWood, MAT_TIMBER);
  }
  // Place glassPane strictly behind the d = -1..0 mullion inside carved open air (`d = -3.0`)
  const gp = toWorld(u + 0.5, vBase + height * 0.5, -3.0);
  panes.push({
    gx: gp[0] + (side ? 0.5 : 0),
    gy: gp[1],
    gz: gp[2] + (side ? 0 : 0.5),
    rot: side ? [0, r4(Math.PI * 0.5), 0] : [0, 0, 0],
    size: [r4((halfW * 2 - 2) * VS), r4((height - 2) * VS)],
    tint: 0xcbf2e6,
  });
}

function stampPiercedBalustrade(g, stamp, toWorld, u0, u1, vBase, m) {
  const a = toWorld(u0, vBase + 2, -2);
  const b = toWorld(u1, vBase + 9, 2);
  clearRegion(g, a[0], a[1], a[2], b[0], b[1], b[2]);
  stamp(u0, vBase, -1, u1, vBase + 1, 2, m.ivory, MAT_PLASTER);
  stamp(u0, vBase + 9, -1, u1, vBase + 11, 2, m.ivory, MAT_PLASTER);
  for (let u = u0 + 2; u <= u1 - 2; u += 4) {
    stamp(u, vBase + 2, 0, u + 1, vBase + 8, 1, m.celadon, MAT_ASHLAR);
  }
}

function buildKineticChild(name, subGrid, pivotGX, pivotGY, pivotGZ, worldPos, lodLevel) {
  const occ = measureOccupied(subGrid);
  const res = buildCraftAssetHandle(`${entryId}_${name}`, subGrid, { lodLevel, groundOffsetY: 0 });
  const rawBufs = res?.object3D?.buffers ?? [];
  const ox = (pivotGX - occ.cx) * VS;
  const oy = (pivotGY - occ.minY) * VS;
  const oz = (pivotGZ - occ.cz) * VS;
  const buffers = rawBufs.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - ox;
      pos[i + 1] = b.positions[i + 1] - oy;
      pos[i + 2] = b.positions[i + 2] - oz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

function buildStageKineticSubmeshes(chimePos, signPos, m, lodLevel) {
  // 1. Acoustic Lyre Chime suspended under grand proscenium arch crown
  const cg = new VoxelCraftGrid(12, 16, 4, { voxelSizeMeters: VS });
  cg.box(5, 11, 1, 6, 15, 2, m.metalDark, MAT_FORGED);
  cg.box(1, 3, 1, 2, 10, 2, m.brassBright, MAT_BRASS);
  cg.box(9, 3, 1, 10, 10, 2, m.brassBright, MAT_BRASS);
  cg.box(1, 10, 1, 10, 11, 2, m.brassBright, MAT_BRASS);
  cg.box(3, 1, 1, 8, 3, 2, m.brassBright, MAT_BRASS);
  cg.box(5, 4, 1, 6, 9, 2, m.moonGlow, MAT_LAMP);
  const chimeChild = buildKineticChild(CHIME_NODE, cg, 6, 15, 2, chimePos, lodLevel);

  // 2. Hanging Whitebirch Lyric Guild Sign on SW proscenium iron bracket
  const sg = new VoxelCraftGrid(12, 14, 4, { voxelSizeMeters: VS });
  sg.box(3, 10, 1, 3, 13, 2, m.metalDark, MAT_FORGED);
  sg.box(8, 10, 1, 8, 13, 2, m.metalDark, MAT_FORGED);
  sg.box(1, 1, 1, 10, 9, 2, m.brassBright, MAT_BRASS);
  sg.box(2, 2, 1, 9, 8, 2, m.timberDark, MAT_TIMBER);
  sg.box(4, 3, 1, 4, 7, 2, m.brassBright, MAT_BRASS);
  sg.box(7, 3, 1, 7, 7, 2, m.brassBright, MAT_BRASS);
  sg.box(4, 3, 1, 7, 3, 2, m.brassBright, MAT_BRASS);
  const signChild = buildKineticChild(SIGN_NODE, sg, 6, 13, 2, signPos, lodLevel);

  return [chimeChild, signChild];
}

function _s2w6BaseBuild(buildId = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const isFar = lodLevel >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. SOLID GROUNDED CELADON PLINTH & 4 EXCAVATED DRY SPRING CHANNELS (`y = 0..20`)
  // =========================================================================
  fillRegion(g, 6, 0, 12, 170, GRADE, 154, m.plinthDark, MAT_STONE);
  fillRegion(g, 6, GRADE, 12, 170, 16, 154, m.plinthMid, MAT_STONE);
  // Subtle undulating woodland moss patina along plinth skirt (`foliage`)
  for (let u = 8; u <= 168; u += 2) {
    const hA = 4 + Math.max(0, Math.round(Math.sin(u * 0.17) * 2));
    fillRegion(g, u, 2, 154, u, hA, 154, m.moss, MAT_FOLIAGE);
    fillRegion(g, u, 2, 12, u, hA, 12, m.moss, MAT_FOLIAGE);
  }
  // Elevated main stage & backstage hall podium (`y = 16..20`)
  fillRegion(g, PLAN_A, 16, PLAN_C, PLAN_B, FLOOR_1_Y, PLAN_D + 6, m.marble, MAT_ASHLAR);

  // Carve CLEAN 100% DRY closed-shell spring channel cavities (ZERO baked water voxels!)
  clearRegion(g, 32, 11, 136, 74, 17, 150);
  clearRegion(g, 102, 11, 136, 144, 17, 150);
  clearRegion(g, 8, 11, 54, 17, 17, 114);
  clearRegion(g, 159, 11, 54, 168, 17, 114);

  // Dress excavated dry basin floors with celadon-slate mosaic tiles (`y = 10`)
  const dressDryBed = (x0, x1, z0, z1) => {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const chk = ((x >> 2) + (z >> 2)) & 1;
        g.set(x, 10, z, (chk === 0 ? m.basinBedA : m.basinBedB)(x, 10, z), MAT_STONE);
      }
    }
  };
  dressDryBed(32, 74, 136, 150);
  dressDryBed(102, 144, 136, 150);
  dressDryBed(8, 17, 54, 114);
  dressDryBed(159, 168, 54, 114);

  // Carved stone basin coping & silver-bronze lotus water spouts
  for (const sx of [53, 123]) {
    fillRegion(g, sx - 3, 16, 133, sx + 3, 20, 136, m.celadon, MAT_ASHLAR);
    fillRegion(g, sx - 1, 17, 135, sx + 1, 18, 138, m.brassBright, MAT_BRASS);
  }
  for (const [sx, dir] of [[18, -1], [158, 1]]) {
    fillRegion(g, sx - 1, 16, 81, sx + 1, 20, 87, m.celadon, MAT_ASHLAR);
    fillRegion(g, sx + dir, 17, 83, sx + dir * 3, 18, 85, m.brassBright, MAT_BRASS);
  }

  // Central Ceremonial Ivory Stage Bridge & Curved Front Amphitheater Steps
  fillRegion(g, 75, 14, 132, 101, 16, 154, m.ivory, MAT_PLASTER);
  for (let st = 0; st < 3; st += 1) {
    const sy = 16 + st * 1.5;
    const zEnd = 136 - st * 3;
    const halfW = 14 + st * 4;
    fillRegion(g, MID_X - halfW, Math.floor(sy), 128, MID_X + halfW, Math.ceil(sy), zEnd, m.ivory, MAT_PLASTER);
  }
  for (let st = 0; st < 3; st += 1) {
    fillRegion(g, MID_X - 16, GRADE + st * 2, PLAN_C - 6 + st * 2, MID_X + 16, GRADE + st * 2 + 1, PLAN_C, m.ivory, MAT_PLASTER);
  }

  // =========================================================================
  // 2. BACKSTAGE 2-STORY LUTHIER & DRESSING HALL (`z = 18..74`, `y = 20..92`)
  // =========================================================================
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_C, PLAN_B, PLATE, STAGE_BACK_Z, m.marble, MAT_ASHLAR);
  clearRegion(g, PLAN_A + 6, FLOOR_1_Y + 1, PLAN_C + 6, PLAN_B - 6, PLATE - 1, STAGE_BACK_Z - 6);
  fillRegion(g, PLAN_A + 6, FLOOR_2_Y - 2, PLAN_C + 6, PLAN_B - 6, FLOOR_2_Y, STAGE_BACK_Z - 6, m.birchWood, MAT_TIMBER);
  for (let st = 0; st < 18; st += 1) {
    const sy = FLOOR_1_Y + 1 + st * 2;
    const sz = PLAN_C + 8 + st * 2;
    fillRegion(g, PLAN_A + 7, sy, sz, PLAN_A + 17, sy + 1, sz + 2, m.birchWood, MAT_TIMBER);
  }
  clearRegion(g, PLAN_A + 7, FLOOR_2_Y - 2, PLAN_C + 28, PLAN_A + 17, FLOOR_2_Y + 1, PLAN_C + 48);

  // Interior 1F Luthier Workbench & Music Rack
  fillRegion(g, 34, FLOOR_1_Y + 1, 44, 52, FLOOR_1_Y + 11, 52, m.timberDark, MAT_TIMBER);
  fillRegion(g, 33, FLOOR_1_Y + 12, 43, 53, FLOOR_1_Y + 13, 53, m.birchWood, MAT_TIMBER);

  // Wide Central Backstage-to-Stage Arched Portal (`z = STAGE_BACK_Z`, `x = 74..102`)
  clearRegion(g, MID_X - 14, FLOOR_1_Y + 1, STAGE_BACK_Z - 6, MID_X + 14, 46, STAGE_BACK_Z + 2);
  for (let dx = -13; dx <= 13; dx += 1) {
    const topArc = Math.floor(Math.sqrt(Math.max(0, 14 * 14 - dx * dx)));
    clearRegion(g, MID_X + dx, 46, STAGE_BACK_Z - 6, MID_X + dx, 46 + topArc, STAGE_BACK_Z + 2);
  }
  // Curved Wooden Acoustic Resonance Screen flanking stage back-wall (`z = 75..78`)
  for (let sx = PLAN_A + 10; sx <= PLAN_B - 10; sx += 6) {
    if (sx > MID_X - 16 && sx < MID_X + 16) continue;
    fillRegion(g, sx, FLOOR_1_Y + 1, STAGE_BACK_Z + 1, sx + 2, 74, STAGE_BACK_Z + 4, m.birchWood, MAT_TIMBER);
  }

  // =========================================================================
  // 3. OPEN-AIR COLONNADE STAGE PAVILION (`z = 74..128`, `y = 20..92`)
  // =========================================================================
  fillRegion(g, PLAN_A + 8, FLOOR_1_Y, STAGE_BACK_Z + 2, PLAN_B - 8, FLOOR_1_Y, PLAN_D - 4, m.birchWood, MAT_TIMBER);
  fillRegion(g, MID_X - 14, FLOOR_1_Y + 1, 102, MID_X + 14, FLOOR_1_Y + 2, 118, m.ivory, MAT_PLASTER);

  // Stage footlight hoods along front recital apron (`z = PLAN_D - 7`)
  for (const fx of [56, 72, 104, 120]) {
    fillRegion(g, fx - 2, FLOOR_1_Y + 1, PLAN_D - 7, fx + 2, FLOOR_1_Y + 3, PLAN_D - 5, m.metalDark, MAT_FORGED);
    fillRegion(g, fx - 1, FLOOR_1_Y + 1, PLAN_D - 8, fx + 1, FLOOR_1_Y + 2, PLAN_D - 7, m.lanternGlow, MAT_LAMP);
  }

  fillRegion(g, PLAN_A, FLOOR_1_Y, STAGE_BACK_Z, PLAN_A + 5, PLATE, PLAN_D, m.marble, MAT_ASHLAR);
  fillRegion(g, PLAN_B - 5, FLOOR_1_Y, STAGE_BACK_Z, PLAN_B, PLATE, PLAN_D, m.marble, MAT_ASHLAR);
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_D - 5, PLAN_B, PLATE, PLAN_D, m.marble, MAT_ASHLAR);
  clearRegion(g, MID_X - 38, FLOOR_1_Y + 1, PLAN_D - 6, MID_X + 38, 60, PLAN_D + 4);
  for (let dx = -37; dx <= 37; dx += 1) {
    const topArc = Math.floor(Math.sqrt(Math.max(0, 38 * 38 - dx * dx)) * 0.68);
    clearRegion(g, MID_X + dx, 60, PLAN_D - 6, MID_X + dx, 60 + topArc, PLAN_D + 4);
  }
  // Carved ivory-and-brass proscenium arch ring framing the grand acoustic shell opening
  for (let dx = -42; dx <= 42; dx += 1) {
    const inner = Math.abs(dx) < 38 ? Math.floor(Math.sqrt(Math.max(0, 38 * 38 - dx * dx)) * 0.68) : 0;
    const outer = Math.floor(Math.sqrt(Math.max(0, 42 * 42 - dx * dx)) * 0.72);
    const isKey = Math.abs(dx) <= 3;
    const col = isKey ? m.brassBright : Math.abs(dx) % 6 <= 1 ? m.celadon : m.ivory;
    const mat = isKey ? MAT_BRASS : (Math.abs(dx) % 6 <= 1 ? MAT_ASHLAR : MAT_PLASTER);
    fillRegion(g, MID_X + dx, 60 + inner, PLAN_D - 3, MID_X + dx, 60 + outer, PLAN_D + (isKey ? 4 : 3), col, mat);
  }
  // Chime suspension keystone lug under proscenium crown (supports kinetic `acoustic_lyre_chime`)
  fillRegion(g, MID_X - 1, 82, PLAN_D - 3, MID_X + 1, 86, PLAN_D - 1, m.brassBright, MAT_BRASS);
  // Iron bracket on SW proscenium pier (supports kinetic `lyric_guild_sign`)
  fillRegion(g, PLAN_A - 8, 54, PLAN_D - 3, PLAN_A, 55, PLAN_D - 1, m.metalDark, MAT_FORGED);

  // =========================================================================
  // 4. FOUR-SIDED ARCHITECTURAL RELIEF (`front`, `rear`, `left`, `right`)
  // =========================================================================
  const banW = 8;
  const banH = 22;
  const banRodY = 58;

  // --- 4A. FRONT (`+z`, `z = PLAN_D`) ---
  {
    const stamp = typedWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
    const toWorld = (u, v, d) => [u, v, PLAN_D + d];
    stamp(PLAN_A + 2, 14, -1, PLAN_B - 2, 19, 3, m.plinthTrim, MAT_ASHLAR);
    for (const pu of [PLAN_A + 6, 46, 130, PLAN_B - 6]) {
      steppedPier(stamp, { center: pu, base: 20, spring: 58, half: 4, stone: m.ivory, trim: m.celadon });
      steppedPier(stamp, { center: pu, base: 58, spring: 90, half: 4, stone: m.marble, trim: m.ivory });
    }
    stampPiercedBalustrade(g, stamp, toWorld, 30, 42, 21, m);
    stampPiercedBalustrade(g, stamp, toWorld, 134, 146, 21, m);
    for (const lu of [36, 140]) {
      stamp(lu - 6, 62, 1, lu + 6, 84, 3, m.ivory, MAT_PLASTER);
      clearRegion(g, lu - 4, 65, PLAN_D - 2, lu + 4, 81, PLAN_D + 3);
      stamp(lu - 2, 67, -1, lu + 2, 79, 1, m.brassBright, MAT_BRASS);
      stamp(lu - 1, 71, 0, lu + 1, 75, 2, m.moonGlow, MAT_LAMP);
      stamp(lu, 48, 2, lu, 54, 4, m.metalDark, MAT_FORGED);
      stamp(lu - 1, 45, 2, lu + 1, 48, 4, m.lanternGlow, MAT_LAMP);
    }
    stamp(PLAN_A + 1, 89, 1, PLAN_B - 1, 92, 5, m.ivory, MAT_PLASTER);
    stamp(PLAN_A + 1, 93, 1, PLAN_B - 1, 93, 5, m.roofAlt, MAT_TILE);
    for (let u = PLAN_A + 8; u <= PLAN_B - 8; u += 6) {
      stamp(u - 1, 86, 2, u + 1, 89, 5, m.celadon, MAT_ASHLAR);
    }
    // Floral woodland garlands draping upper proscenium frieze (`foliage`)
    for (let u = PLAN_A + 10; u <= PLAN_B - 10; u += 4) {
      const drop = 2 + Math.abs((u % 12) - 6) * 0.4;
      fillRegion(g, u, Math.round(88 - drop), PLAN_D + 4, u + 2, 88, PLAN_D + 5, u % 12 === 0 ? m.blossom : m.moss, MAT_FOLIAGE);
    }
    // 2 Front Whitebirch Festival Banners: iron rod FIRST + 3 brass collars LAST at t = -0.4, 0, +0.4
    const rodZ = PLAN_D + 4;
    for (const bu of [46, 130]) {
      fillRegion(g, bu - 1, banRodY, PLAN_D, bu + 1, banRodY, rodZ, m.metalDark, MAT_IRON);
      fillRegion(g, bu - 5, banRodY, rodZ, bu + 5, banRodY, rodZ, m.metalDark, MAT_IRON);
      for (const t of [-0.4, 0, 0.4]) {
        const ux = Math.round(bu + t * banW);
        fillRegion(g, ux, banRodY - 1, rodZ, ux, banRodY + 1, rodZ, m.brassBright, MAT_BRASS);
      }
      clothRaw.push({
        gx: bu + 0.5,
        gy: banRodY - banH * 0.5,
        gz: rodZ + 0.6 + 0.5,
        rot: [0, 0, 0],
        size: [r4(banW * VS), r4(banH * VS)],
        tint: 0x3a8f6e,
        pin: 'top',
        amplitude: 0.055,
      });
    }
  }

  // --- 4B. REAR (`-z`, `z = PLAN_C`) ---
  {
    const stamp = typedWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
    const toWorld = (u, v, d) => [u, v, PLAN_C - d];
    stamp(PLAN_A + 2, 14, -1, PLAN_B - 2, 19, 3, m.plinthTrim, MAT_ASHLAR);
    for (const pu of [PLAN_A + 6, 60, 116, PLAN_B - 6]) {
      steppedPier(stamp, { center: pu, base: 20, spring: 58, half: 4, stone: m.ivory, trim: m.celadon });
      steppedPier(stamp, { center: pu, base: 58, spring: 90, half: 4, stone: m.marble, trim: m.ivory });
    }
    clearRegion(g, MID_X - 14, FLOOR_1_Y + 1, PLAN_C - 6, MID_X + 14, 42, PLAN_C + 6);
    for (let dx = -13; dx <= 13; dx += 1) {
      const topArc = Math.floor(Math.sqrt(Math.max(0, 14 * 14 - dx * dx)));
      clearRegion(g, MID_X + dx, 42, PLAN_C - 6, MID_X + dx, 42 + topArc, PLAN_C + 6);
    }
    archRing(stamp, {
      center: MID_X,
      spring: 42,
      radius: 14,
      thickness: 4,
      depth: 6,
      stone: m.ivory,
      joint: m.plinthMid,
      key: m.brassBright,
    });
    for (const wu of [42, 134]) {
      stampBirchWindow(g, stamp, toWorld, false, wu, 27, 7, 22, m, panes, isFar);
      stampBirchWindow(g, stamp, toWorld, false, wu, 64, 7, 18, m, panes, isFar);
    }
    stampBirchWindow(g, stamp, toWorld, false, MID_X, 64, 9, 18, m, panes, isFar);
    stamp(PLAN_A + 1, 56, 1, PLAN_B - 1, 58, 4, m.ivory, MAT_PLASTER);
    stamp(PLAN_A + 1, 89, 1, PLAN_B - 1, 92, 5, m.ivory, MAT_PLASTER);
    stamp(PLAN_A + 1, 93, 1, PLAN_B - 1, 93, 5, m.roofAlt, MAT_TILE);
    for (let u = PLAN_A + 8; u <= PLAN_B - 8; u += 6) {
      stamp(u - 1, 54, 2, u + 1, 56, 4, m.celadon, MAT_ASHLAR);
      stamp(u - 1, 86, 2, u + 1, 89, 5, m.celadon, MAT_ASHLAR);
    }
  }

  // --- 4C. LEFT (`-x`, `x = PLAN_A`) & RIGHT (`+x`, `x = PLAN_B`) ---
  for (const [face, plane, sign] of [
    ['left', PLAN_A, -1],
    ['right', PLAN_B, 1],
  ]) {
    const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
    const toWorld = (u, v, d) => [plane + sign * d, v, u];
    stamp(PLAN_C + 2, 14, -1, PLAN_D - 2, 19, 3, m.plinthTrim, MAT_ASHLAR);
    for (const pu of [PLAN_C + 6, 56, 76, 102, PLAN_D - 6]) {
      steppedPier(stamp, { center: pu, base: 20, spring: 58, half: 4, stone: m.ivory, trim: m.celadon });
      steppedPier(stamp, { center: pu, base: 58, spring: 90, half: 4, stone: m.marble, trim: m.ivory });
    }
    stampBirchWindow(g, stamp, toWorld, true, 38, 27, 7, 22, m, panes, isFar);
    stampBirchWindow(g, stamp, toWorld, true, 38, 64, 7, 18, m, panes, isFar);

    for (const au of [89, 114]) {
      const a0 = toWorld(au - 8, 21, -6);
      const b0 = toWorld(au + 8, 48, 4);
      clearRegion(g, a0[0], a0[1], a0[2], b0[0], b0[1], b0[2]);
      archRing(stamp, {
        center: au,
        spring: 48,
        radius: 8,
        thickness: 3,
        depth: 6,
        stone: m.ivory,
        joint: m.plinthMid,
        key: m.roofRidge,
      });
      stampPiercedBalustrade(g, stamp, toWorld, au - 8, au + 8, 21, m);
      stampBirchWindow(g, stamp, toWorld, true, au, 65, 6, 17, m, panes, isFar);
    }
    stamp(PLAN_C + 1, 56, 1, PLAN_D - 1, 58, 4, m.ivory, MAT_PLASTER);
    stamp(PLAN_C + 1, 89, 1, PLAN_D - 1, 92, 5, m.ivory, MAT_PLASTER);
    stamp(PLAN_C + 1, 93, 1, PLAN_D - 1, 93, 5, m.roofAlt, MAT_TILE);
    for (let u = PLAN_C + 8; u <= PLAN_D - 8; u += 6) {
      stamp(u - 1, 54, 2, u + 1, 56, 4, m.celadon, MAT_ASHLAR);
      stamp(u - 1, 86, 2, u + 1, 89, 5, m.celadon, MAT_ASHLAR);
    }
    // 2 Flank Whitebirch Banners per side: iron rod FIRST + 3 brass collars LAST at t = -0.4, 0, +0.4
    const rodX = plane + sign * 4;
    for (const bu of [56, 102]) {
      fillRegion(g, Math.min(plane, rodX), banRodY, bu - 1, Math.max(plane, rodX), banRodY, bu + 1, m.metalDark, MAT_IRON);
      fillRegion(g, rodX, banRodY, bu - 5, rodX, banRodY, bu + 5, m.metalDark, MAT_IRON);
      for (const t of [-0.4, 0, 0.4]) {
        const uz = Math.round(bu + t * banW);
        fillRegion(g, rodX, banRodY - 1, uz, rodX, banRodY + 1, uz, m.brassBright, MAT_BRASS);
      }
      clothRaw.push({
        gx: rodX + sign * 0.6 + 0.5,
        gy: banRodY - banH * 0.5,
        gz: bu + 0.5,
        rot: [0, sign > 0 ? r4(Math.PI * 0.5) : r4(-Math.PI * 0.5), 0],
        size: [r4(banW * VS), r4(banH * VS)],
        tint: 0xdceee3,
        pin: 'top',
        amplitude: 0.055,
      });
    }
  }

  // =========================================================================
  // 5. ACOUSTIC SHELL DOME & EMERALD-LEAF SHINGLED BACKSTAGE ROOF (`y = 93..152`)
  // =========================================================================
  for (let tier = 0; tier < 34; tier += 1) {
    const ry = PLATE + 1 + tier;
    const inset = Math.floor(tier * 1.15);
    const z0 = PLAN_C - 4 + inset;
    const z1 = STAGE_BACK_Z + 4 - Math.floor(inset * 0.45);
    const x0 = PLAN_A - 4 + Math.floor(inset * 0.65);
    const x1 = PLAN_B + 4 - Math.floor(inset * 0.65);
    if (z1 <= z0 + 4 || x1 <= x0 + 6) break;
    const col = tier % 4 === 0 ? m.roofRidge : tier % 2 === 0 ? m.roofAlt : m.roofMain;
    fillRegion(g, x0, ry, z0, x1, ry, z0 + 3, col, MAT_TILE);
    fillRegion(g, x0, ry, z1 - 3, x1, ry, z1, col, MAT_TILE);
    fillRegion(g, x0, ry, z0, x0 + 3, ry, z1, col, MAT_TILE);
    fillRegion(g, x1 - 3, ry, z0, x1, ry, z1, col, MAT_TILE);
  }

  // Seal front cornice roof deck & dress corners with sculpted marble parapet coping + corner lotus finials
  g.box(PLAN_A, 91, 74, PLAN_B, 92, PLAN_D, m.marble, MAT_ASHLAR);
  g.box(PLAN_A + 2, 93, 76, PLAN_B - 2, 93, PLAN_D - 2, m.ivory, MAT_PLASTER);
  for (const fx of [PLAN_A + 4, PLAN_B - 4]) {
    fillRegion(g, fx - 3, 94, PLAN_D - 6, fx + 3, 98, PLAN_D, m.ivory, MAT_PLASTER);
    fillRegion(g, fx - 2, 99, PLAN_D - 5, fx + 2, 102, PLAN_D - 1, m.celadon, MAT_ASHLAR);
    fillRegion(g, fx - 1, 103, PLAN_D - 4, fx + 1, 107, PLAN_D - 2, m.brassBright, MAT_BRASS);
  }

  // White Marble & Silver-Birch Ribbed Acoustic Shell Half-Dome over Stage (`z = 74..130`, `y = 93..138`)
  const domeRx = 68;
  const domeRz = 54;
  const domeH = 44;
  for (let dy = 0; dy <= domeH; dy += 1) {
    const t = dy / domeH;
    const scale = Math.cos(t * Math.PI * 0.48);
    const rx = Math.max(4, Math.round(domeRx * scale));
    const rz = Math.max(4, Math.round(domeRz * scale));
    const y = PLATE + 1 + dy;
    for (let dz = 0; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm <= 1.0 && norm >= 0.84) {
          const ang = Math.atan2(dz, dx);
          const isRib = Math.abs(Math.sin(ang * 6)) < 0.14;
          const isInner = norm < 0.91;
          const col = isRib ? m.ivory : isInner ? m.birchWood : dy % 5 === 0 ? m.roofRidge : m.roofMain;
          const mat = isRib ? MAT_PLASTER : isInner ? MAT_TIMBER : MAT_TILE;
          g.set(MID_X + dx, y, STAGE_BACK_Z + dz, col(MID_X + dx, y, STAGE_BACK_Z + dz), mat);
        }
      }
    }
  }
  // Sculpted Gilded Silver-Birch Lyre Crown Finial atop Acoustic Shell Summit (`y = 136..152`)
  fillRegion(g, MID_X - 7, 136, STAGE_BACK_Z - 4, MID_X + 7, 139, STAGE_BACK_Z + 8, m.ivory, MAT_PLASTER);
  for (const s of [-1, 1]) {
    fillRegion(g, MID_X + s * 6, 139, STAGE_BACK_Z + 1, MID_X + s * 8, 148, STAGE_BACK_Z + 3, m.brassBright, MAT_BRASS);
    fillRegion(g, MID_X + s * 4, 148, STAGE_BACK_Z + 1, MID_X + s * 7, 151, STAGE_BACK_Z + 3, m.brassBright, MAT_BRASS);
  }
  fillRegion(g, MID_X - 6, 149, STAGE_BACK_Z + 1, MID_X + 6, 150, STAGE_BACK_Z + 3, m.brassBright, MAT_BRASS);
  fillRegion(g, MID_X - 2, 141, STAGE_BACK_Z + 1, MID_X + 2, 146, STAGE_BACK_Z + 3, m.moonGlow, MAT_LAMP);

  ctx.inspectGrid?.(g, 'root');
  const finishCtx = { ...ctx, inspectGrid: undefined };

  // =========================================================================
  // 6. POST-CARVE OCCUPIED CENTER CONVERSION FOR GLASS, CLOTH & KINETIC PIVOTS
  // =========================================================================
  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = isFar
    ? Object.freeze([])
    : Object.freeze(
        panes.map((p) =>
          Object.freeze({
            position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
            rotation: Object.freeze([...p.rot]),
            size: Object.freeze([...p.size]),
            tint: p.tint ?? 0xcbf2e6,
          }),
        ),
      );

  const clothParts = isFar
    ? Object.freeze([])
    : Object.freeze(
        clothRaw.map((cp, idx) =>
          Object.freeze({
            position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
            rotation: Object.freeze([...cp.rot]),
            size: Object.freeze([...cp.size]),
            tint: cp.tint,
            pin: cp.pin ?? 'top',
            amplitude: cp.amplitude ?? 0.055,
            phase: +(idx * 0.77).toFixed(2),
          }),
        ),
      );

  const chimeWorldPos = Object.freeze([lx(MID_X + 0.5), ly(82), lz(PLAN_D - 2)]);
  const signWorldPos = Object.freeze([lx(PLAN_A - 5), ly(54), lz(PLAN_D - 2)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: CHIME_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: chimeWorldPos, amplitude: 0.14, speed: 0.85 }),
    Object.freeze({ node: SIGN_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: signWorldPos, amplitude: 0.16, speed: 0.9 }),
  ]);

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

  const h = finish(buildId, g, finishCtx, {
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    frontageSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  const kineticChildren = buildStageKineticSubmeshes(chimeWorldPos, signWorldPos, m, lodLevel);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(...kineticChildren);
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
  delete h.waterLayout;
  delete h.waterFeatures;
  return h;
}

// Unified union of la11 + p4s2 interactionSockets & atomicSpec.ports
const PRIMARY_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2188 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.3188 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2188 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9281, y: 0.9, z: 0.1637 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9281, y: 0.9, z: -0.5363 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9281, y: 0.9, z: 0.1637 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0828, y: 0, z: -0.1044 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0828, y: 0, z: -0.8044 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0828, y: 0, z: -0.1044 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_basin_water_draw', kind: 'water', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 4.1188 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 3.2688 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 4.1188 }), yaw: 6.2832 }) }),
]);

const LEGACY_P4S2_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_stage_backstage_portal', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: toZ(STAGE_BACK_Z + 12) }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: toZ(STAGE_BACK_Z) }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: toZ(STAGE_BACK_Z - 12) }) }) }),
  Object.freeze({ id: 'sock_bard_recital_dais', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: toZ(114) }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(FLOOR_1_Y + 2), z: toZ(108) }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: toZ(118) }) }) }),
  Object.freeze({ id: 'sock_luthier_carving_bench', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(43), y: FLOOR1_M, z: toZ(58) }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(43), y: toY(FLOOR_1_Y + 12), z: toZ(48) }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(43), y: FLOOR1_M, z: toZ(60) }) }) }),
  Object.freeze({ id: 'sock_spring_reflecting_channel', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(68), y: FLOOR1_M, z: toZ(142) }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(62), y: toY(16), z: toZ(142) }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(70), y: FLOOR1_M, z: toZ(142) }) }) }),
  Object.freeze({ id: 'sock_recital_program_plaque', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_A - 5), y: FLOOR1_M, z: toZ(PLAN_D + 6) }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_A - 5), y: toY(48), z: toZ(PLAN_D - 2) }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_A - 5), y: FLOOR1_M, z: toZ(PLAN_D + 8) }) }) }),
  Object.freeze({ id: 'sock_backstage_gate_control', part: SIGN_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_A - 5), y: FLOOR1_M, z: toZ(PLAN_D + 4) }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_A - 5), y: toY(54), z: toZ(PLAN_D - 2) }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_A - 5), y: FLOOR1_M, z: toZ(PLAN_D + 6) }) }) }),
  Object.freeze({ id: 'sock_acoustic_chime_control', part: CHIME_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: toZ(122) }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(82), z: toZ(PLAN_D - 2) }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: toZ(118) }) }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_SOCKETS, ...LEGACY_P4S2_SOCKETS]);
export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.3188]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.9281, 0.9, -0.5363]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.0828, 0, -0.8044]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([0, 0.6, 3.2688]) }),
    Object.freeze({ id: 'door_stage_backstage_portal', kind: 'door', socket: 'sock_stage_backstage_portal', at: Object.freeze([0, toY(FLOOR_1_Y + 16), toZ(STAGE_BACK_Z)]) }),
    Object.freeze({ id: 'station_bard_recital_dais', kind: 'station', domain: 'music', socket: 'sock_bard_recital_dais', at: Object.freeze([0, toY(FLOOR_1_Y + 2), toZ(108)]) }),
    Object.freeze({ id: 'station_luthier_carving_bench', kind: 'station', domain: 'woodworking', socket: 'sock_luthier_carving_bench', at: Object.freeze([toX(43), toY(FLOOR_1_Y + 12), toZ(48)]) }),
    Object.freeze({ id: 'water_spring_reflecting_channel', kind: 'water', socket: 'sock_spring_reflecting_channel', at: Object.freeze([toX(53), toY(15), toZ(143)]) }),
    Object.freeze({ id: 'text_recital_program_plaque', kind: 'text', socket: 'sock_recital_program_plaque', at: Object.freeze([toX(PLAN_A - 5), toY(48), toZ(PLAN_D - 2)]) }),
    Object.freeze({ id: 'control_backstage_gate', kind: 'control', node: SIGN_NODE, socket: 'sock_backstage_gate_control', at: Object.freeze([toX(PLAN_A - 5), toY(54), toZ(PLAN_D - 2)]) }),
    Object.freeze({ id: 'control_acoustic_chime', kind: 'control', node: CHIME_NODE, socket: 'sock_acoustic_chime_control', at: Object.freeze([0, toY(82), toZ(PLAN_D - 2)]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: CHIME_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([toX(MID_X + 0.5), toY(82), toZ(PLAN_D - 2)]), amplitude: 0.14, speed: 0.85 }),
  Object.freeze({ node: SIGN_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([toX(PLAN_A - 5), toY(54), toZ(PLAN_D - 2)]), amplitude: 0.16, speed: 0.9 }),
]);

const _S2W6_FLOORS = Object.freeze([0, 1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.1126,10.3,9.7376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1945,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.881,"z":0,"hx":2.0378,"hz":3.3963,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.0778,"z":0,"hx":1.841,"hz":3.3963,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.8621,0,0],[1.1573,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.881,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.0778,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.1945,"z":0,"hx":1.7243,"hz":3.3963,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.7643,"z":0,"hx":2.1546,"hz":3.3963,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3324,0,0],[0.687,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.1945,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.7643,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const buildId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(buildId, ctx);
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
    delete handle.waterLayout;
    delete handle.waterFeatures;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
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
