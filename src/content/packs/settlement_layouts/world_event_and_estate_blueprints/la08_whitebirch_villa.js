/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_whitebirch_villa.js
 * Unified Single Gold Version (Batch L2-Arch #25) — Whitebirch Capital Estate Villa:
 * `c9_blp_whitebirch_spring_villa` (Whitebirch Spring Villa / 白桦泉木别墅).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `iron`, `forged_metal`, `brass`,
 *   `foliage`, `fabric`, `emissive_lamp`).
 * - Orthogonal face-tangent Whitebirch masonry & silver-birch surface craft (`plane: 'xy'|'zy'|'xz'`):
 *   grounded blue-grey riverstone foundation (`minY = 0`), weathered damp/moss plinth band,
 *   stepped riverstone piers & corner quoins, pale silver-birch walls with dark oak half-timber
 *   articulation, 2-tier cantilevered silver-birch verandas with turned balusters, carved diagonal
 *   knee braces, lush overflowing flower boxes, East 2-story birch bay window, West battered
 *   riverstone & brick chimney with true hollow vertical smoke flue, pitched emerald-slate shingle
 *   roof with bronze ridge cresting & South pitched dormer.
 * - 100% dry closed-shell North terraced mountain-spring riverstone channel (3 stepped watertight
 *   stone basins + carved spring-head brass-lipped spout, `fluidContainers` + `fluidSources`,
 *   `0` static water voxels, `0` `waterFeatures`).
 * - Zero occluded glass panes (`0/19`): timber mullions flush at outer wall face (`d = 0..1`),
 *   apertures cleared `>= 3` vox past inner wall face (and dormer cut strictly after roof assembly),
 *   flower-box foliage kept strictly below sill `vBottom - 1`, `glassPanes` seated cleanly in empty
 *   air at `d = -2.5` with warm interior hanging lanterns visible through clear glazing.
 * - Zero floating/dropped/shifted cloth (`0` dropped, `0` shifted, `0` floating): 4 South veranda
 *   striped sun awnings (`kind: 'awning'`) + 4 Emerald Bough guild banners mounted strictly onto
 *   solid forged-iron crossbars with brass suspension collars (`t = -0.4, 0, +0.4`).
 * - Reconciled 6-socket union (`la08 + p4b`), `furnishingMeta.storageProfile.slots = 12` matching
 *   `supply_storage_chest` storage port, `roomKit` deterministic consumer, and frozen 10-field
 *   pure-data `frontageSpec` exposed on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_whitebirch_spring_villa';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const DIM_X = 200; // 12.50m
const DIM_Y = 154; // 9.625m
const DIM_Z = 154; // 9.625m

export const facadePlan = Object.freeze({
  a: 18,
  b: 182,
  c: 32,
  d: 122,
  mid: 100,
  grade: 12,
  plate: 104,
});

const FLOOR1_Y = facadePlan.grade; // 12 -> 0.75m
const FLOOR2_Y = 64; // 4.00m (slab y = 62..64, clear 1F height = 3.0625m)
const PLATE_Y = facadePlan.plate; // 104 -> 6.50m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const H1_M = r3((FLOOR2_Y - 2 - FLOOR1_Y) * VS);
const H2_M = r3((PLATE_Y - FLOOR2_Y) * VS);

// Dry closed-shell North terraced mountain-spring basins + spout (zero baked water voxels)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'north_spring_upper_basin',
    kind: 'dry_stone_basin',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 620,
    spillRimY: r4(15 * VS),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'north_spring_upper_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -3.125, y: r4(19 * VS), z: -3.8125 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.35,
      }),
      Object.freeze({
        id: 'north_spring_upper_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: -4.25, y: r4(21 * VS), z: -3.8125 }),
        normal: Object.freeze({ x: 1, y: -0.35, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
  Object.freeze({
    id: 'north_spring_mid_channel',
    kind: 'dry_stone_channel',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 680,
    spillRimY: r4(11 * VS),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'north_spring_mid_channel_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -0.125, y: r4(14 * VS), z: -3.8125 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.35,
      }),
    ]),
  }),
  Object.freeze({
    id: 'north_spring_lower_pool',
    kind: 'dry_stone_basin',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 640,
    spillRimY: r4(10 * VS),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'north_spring_lower_pool_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 3.0625, y: r4(10 * VS), z: -3.8125 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.35,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'north_mountain_spring_spout',
    kind: 'spout_inlet',
    containerId: 'north_spring_upper_basin',
    flowRateLs: 2.2,
    localPos: Object.freeze({ x: -4.25, y: r4(22.5 * VS), z: -3.8125 }),
    normal: Object.freeze({ x: 1, y: -0.35, z: 0 }),
    radiusM: 0.14,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.0,
  depthM: 9.1875,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'two_tier_birch_veranda_terrace_facade',
      planeCoordM: 4.5938,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.0,
      flushFace: false,
      cornerType: 'riverstone_quoin_and_birch_veranda_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'terraced_mountain_spring_garden_facade',
      planeCoordM: -4.5938,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.0,
      flushFace: false,
      cornerType: 'riverstone_quoin_and_spring_retaining_wall',
    }),
    Object.freeze({
      side: 'left',
      kind: 'battered_riverstone_hearth_chimney_gable',
      planeCoordM: -6.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.1875,
      flushFace: false,
      cornerType: 'riverstone_quoin_and_birch_pilaster',
    }),
    Object.freeze({
      side: 'right',
      kind: 'two_story_silver_birch_bay_window_gable',
      planeCoordM: 6.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.1875,
      flushFace: false,
      cornerType: 'riverstone_quoin_and_birch_pilaster',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'south_veranda_grand_portal',
      at: Object.freeze([0, 0.75, 4.1875]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.5,
      clearHeightM: 3.0625,
      thresholdY: 0.75,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_whitebirch_spring_villa',
      minX: -6.0,
      maxX: 6.0,
      minZ: -4.5938,
      maxZ: 4.5938,
      baseY: 0,
      topY: 0.75,
      profile: 'blue_grey_riverstone_terraced_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'whitebirch_riverstone_plinth_and_dado',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_whitebirch_riverstone_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([0, 1.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'whitebirch_pale_lime_and_silver_birch',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_whitebirch_pale_plaster_timber',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([1.625, 6.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_veranda_entry_lantern_w',
      kind: 'hanging_bronze_lantern',
      at: Object.freeze([-1.5, 3.3125, 3.8125]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.5625,
    }),
    Object.freeze({
      id: 'fix_veranda_entry_lantern_e',
      kind: 'hanging_bronze_lantern',
      at: Object.freeze([1.5, 3.3125, 3.8125]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.5625,
    }),
    Object.freeze({
      id: 'fix_north_spring_spout',
      kind: 'fluid_spout',
      at: Object.freeze([-4.25, 1.4063, -3.8125]),
      normal: Object.freeze([1, -0.35, 0]),
      clearanceM: 1.4063,
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([H1_M, H2_M]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_birch_salon',
      name: '一楼白桦壁炉客厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      boundsVoxels: Object.freeze({ x0: 24, x1: 176, y0: 13, y1: 61, z0: 38, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'south_lower_veranda',
      name: '一楼南向白桦挑廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      boundsVoxels: Object.freeze({ x0: 20, x1: 180, y0: 13, y1: 58, z0: 124, z1: 145 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_master_rooms',
      name: '二楼观泉主卧套间',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      boundsVoxels: Object.freeze({ x0: 24, x1: 154, y0: 65, y1: 103, z0: 38, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'south_upper_veranda',
      name: '二楼南向花箱木廊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      boundsVoxels: Object.freeze({ x0: 20, x1: 180, y0: 65, y1: 99, z0: 124, z1: 145 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'north_spring_overlook',
      name: '二楼北向山泉观景台',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      boundsVoxels: Object.freeze({ x0: 70, x1: 130, y0: 65, y1: 99, z0: 18, z1: 31 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 158, x1: 174, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 44, z1: 98 }),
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
      boundsVoxels: Object.freeze({ x0: 80, x1: 119, y0: 13, y1: 61, z0: 117, z1: 127 }),
    }),
    Object.freeze({
      id: 'rear_spring_garden_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VS),
      clearHeightMeters: r3(42 * VS),
      boundsVoxels: Object.freeze({ x0: 88, x1: 111, y0: 13, y1: 54, z0: 27, z1: 37 }),
    }),
    Object.freeze({
      id: 'second_front_veranda_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(24 * VS),
      clearHeightMeters: r3(34 * VS),
      boundsVoxels: Object.freeze({ x0: 88, x1: 111, y0: 65, y1: 98, z0: 117, z1: 127 }),
    }),
    Object.freeze({
      id: 'second_north_overlook_door',
      face: 'rear',
      floor: 2,
      clearWidthMeters: r3(24 * VS),
      clearHeightMeters: r3(34 * VS),
      boundsVoxels: Object.freeze({ x0: 88, x1: 111, y0: 65, y1: 98, z0: 27, z1: 37 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'north_spring_upper_basin',
      kind: 'terraced_mountain_spring',
      bedYMeters: r4(12 * VS),
      rimYMeters: r4(20 * VS),
      surfaceYMeters: r4(18.5 * VS),
      boundsVoxels: Object.freeze({ x0: 32, x1: 68, y0: 12, y1: 19, z0: 10, z1: 23 }),
      rimBoundsVoxels: Object.freeze({ x0: 26, x1: 72, y0: 0, y1: 21, z0: 5, z1: 28 }),
      spoutVoxels: Object.freeze({ x0: 26, x1: 33, y0: 20, y1: 25, z0: 14, z1: 19 }),
    }),
    Object.freeze({
      id: 'north_spring_mid_channel',
      kind: 'terraced_mountain_spring',
      bedYMeters: r4(8 * VS),
      rimYMeters: r4(15 * VS),
      surfaceYMeters: r4(13.5 * VS),
      boundsVoxels: Object.freeze({ x0: 74, x1: 122, y0: 8, y1: 14, z0: 10, z1: 23 }),
      rimBoundsVoxels: Object.freeze({ x0: 71, x1: 126, y0: 0, y1: 16, z0: 5, z1: 28 }),
    }),
    Object.freeze({
      id: 'north_spring_lower_pool',
      kind: 'terraced_mountain_spring',
      bedYMeters: r4(4 * VS),
      rimYMeters: r4(11 * VS),
      surfaceYMeters: r4(9.5 * VS),
      boundsVoxels: Object.freeze({ x0: 128, x1: 170, y0: 4, y1: 10, z0: 10, z1: 23 }),
      rimBoundsVoxels: Object.freeze({ x0: 125, x1: 176, y0: 0, y1: 12, z0: 5, z1: 28 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_hearth_chimney_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 16, x1: 30, y0: 13, y1: 36, z0: 62, z1: 84 }),
      boundsVoxels: Object.freeze({ x0: 14, x1: 20, y0: 16, y1: 146, z0: 70, z1: 76 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  fluidContainers,
  fluidSources,
});

export const spec = Object.freeze({
  id: entryId,
  name: '白桦泉木别墅',
  nameEn: 'Whitebirch Spring Villa',
  lore: '浅色白桦梁柱与青灰河石台基咬合，北侧引山泉入阶梯石槽，双层挑出木廊带雕花百叶窗与花箱。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'concord_emerald_bough',
  blueprintGroup: 'pastoral_estate_manor',
  stories: 2,
  walkable: true,
  footprintW: 12.0,
  footprintD: 9.1875,
  wallHeightM: 9.1875,
  roofStyle: 'gabled_dormer',
  massingTopology: 'terraced_villa',
  signatureFeature: 'terraced_spring_veranda',
  voxelSizeMeters: VS,
  frontageSpec,
  tags: Object.freeze(['villa', 'birch', 'spring', 'walkable', 'blueprint']),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VS,
  singleGoldVersion: true,
  frontageSpec,
});

function measureOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  let minVX = dimX;
  let minVY = dimY;
  let minVZ = dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  const strideY = dimX * dimZ;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_STONE) {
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
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Orthogonal face-tangent semantic wallFrame wrapper (zero matte_voxel, zero col=0 plugs)
function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  return (u0, v0, d0, u1, v1, d1, col, mat = defaultMat) => {
    const ua = Math.min(u0, u1);
    const ub = Math.max(u0, u1);
    const va = Math.min(v0, v1);
    const vb = Math.max(v0, v1);
    const da = Math.min(d0, d1);
    const db = Math.max(d0, d1);
    if (col === 0) {
      const p0 = plane + sign * da;
      const p1 = plane + sign * db;
      if (side) {
        g.clearBox(Math.min(p0, p1), va, ua, Math.max(p0, p1), vb, ub);
      } else {
        g.clearBox(ua, va, Math.min(p0, p1), ub, vb, Math.max(p0, p1));
      }
      return;
    }
    raw(ua, va, da, ub, vb, db, col, mat);
  };
}

// Quantized orthogonal face-tangent painters (zero barcode striping, greedy-friendly)
function makeOrthoPainter(kind, base, plane, stepU = 4, stepV = 4) {
  const fn = paint(kind, base);
  if (plane === 'xy') {
    return (x, y, z) => fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, Math.floor(z / 4) * 4);
  }
  if (plane === 'zy') {
    return (x, y, z) => fn(Math.floor(z / stepU) * stepU, Math.floor(y / stepV) * stepV, Math.floor(x / 4) * 4);
  }
  return (x, y, z) => fn(Math.floor(x / stepU) * stepU, Math.floor(z / stepV) * stepV, Math.floor(y / 4) * 4);
}

function addHangingLantern(g, cx, topY, cz, bronze, iron, glow, chainTopY = topY) {
  clampBox(g, cx, topY - 2, cz, cx, chainTopY, cz, iron, MAT_IRON);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, MAT_FORGED);
  clampBox(g, cx - 1, topY - 9, cz - 1, cx + 1, topY - 5, cz + 1, glow, MAT_LAMP);
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, bronze, MAT_FORGED);
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, bronze, MAT_BRASS);
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, dOut, P) {
  const stamp = semanticWallFrame(g, face, plane, MAT_IRON);
  // 1. Iron support brackets & crossbar FIRST
  stamp(uCenter - halfW - 1, rodY, dOut, uCenter + halfW + 1, rodY + 1, dOut + 1, P.iron, MAT_IRON);
  stamp(uCenter - halfW, rodY, 0, uCenter - halfW, rodY + 1, dOut, P.iron, MAT_IRON);
  stamp(uCenter + halfW, rodY, 0, uCenter + halfW, rodY + 1, dOut, P.iron, MAT_IRON);
  // 2. Contrasting brass suspension collars LAST at t = -0.4, 0, +0.4
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + t * (halfW * 2));
    stamp(cu, rodY, dOut, cu, rodY + 1, dOut + 1, P.brass, MAT_BRASS);
  }
}

function carveLouveredWindow(g, glassSpecs, opts) {
  const {
    face,
    plane,
    uCenter,
    vBottom,
    halfW = 7,
    height = 22,
    wood,
    trim,
    shutter,
    shutterDark,
    boxWood,
    foliageA,
    foliageB,
    bloom,
    iron,
    brass,
    withFlowerBox = true,
    clearDepthIn = -7,
  } = opts;
  const stamp = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // 1. Carve clean open window recess >= 2 vox past inner wall face (zero occlusion!)
  const clearD0 = clearDepthIn;
  const clearD1 = 2;
  const ax = side ? plane + sign * clearD0 : uCenter - halfW;
  const bx = side ? plane + sign * clearD1 : uCenter + halfW;
  const az = side ? uCenter - halfW : plane + sign * clearD0;
  const bz = side ? uCenter + halfW : plane + sign * clearD1;
  g.clearBox(
    Math.min(ax, bx),
    vBottom,
    Math.min(az, bz),
    Math.max(ax, bx),
    vBottom + height,
    Math.max(az, bz)
  );

  // 2. Deep timber jambs, lintel hood & flush outer mullions (d = 0..1; glass sits at d = -2.5)
  stamp(uCenter - halfW - 2, vBottom - 1, -2, uCenter - halfW - 1, vBottom + height + 1, 2, wood, MAT_TIMBER);
  stamp(uCenter + halfW + 1, vBottom - 1, -2, uCenter + halfW + 2, vBottom + height + 1, 2, wood, MAT_TIMBER);
  stamp(uCenter - halfW - 3, vBottom + height + 1, -1, uCenter + halfW + 3, vBottom + height + 3, 3, trim, MAT_TIMBER);
  stamp(uCenter - halfW - 2, vBottom + height + 4, 0, uCenter + halfW + 2, vBottom + height + 4, 2, wood, MAT_TIMBER);
  // Flush outer cross-mullions at d = 0..1 (strictly separated from glass at d = -2.5!)
  stamp(uCenter - 1, vBottom, 0, uCenter, vBottom + height, 1, wood, MAT_TIMBER);
  const midV = vBottom + Math.floor(height * 0.52);
  stamp(uCenter - halfW, midV, 0, uCenter + halfW, midV + 1, 1, wood, MAT_TIMBER);

  // 3. Carved louvered teal-blue shutters flanking the window with forged-iron strap hinges
  for (const dir of [-1, 1]) {
    const s0 = dir < 0 ? uCenter - halfW - 8 : uCenter + halfW + 3;
    const s1 = dir < 0 ? uCenter - halfW - 3 : uCenter + halfW + 8;
    stamp(s0, vBottom, 1, s1, vBottom + height, 2, shutter, MAT_TIMBER);
    for (let lv = vBottom + 2; lv <= vBottom + height - 2; lv += 3) {
      stamp(s0 + 1, lv, 2, s1 - 1, lv, 3, shutterDark, MAT_TIMBER);
    }
    stamp(dir < 0 ? s1 - 1 : s0, vBottom + 3, 2, dir < 0 ? s1 + 1 : s0 + 1, vBottom + 4, 3, iron, MAT_IRON);
    stamp(dir < 0 ? s1 - 1 : s0, vBottom + height - 4, 2, dir < 0 ? s1 + 1 : s0 + 1, vBottom + height - 3, 3, iron, MAT_IRON);
    stamp(dir < 0 ? s1 : s0, vBottom + 3, 3, dir < 0 ? s1 : s0, vBottom + 4, 3, brass, MAT_BRASS);
  }

  // 4. Projecting sill and carved flower box strictly BELOW vBottom - 1 (zero glass occlusion!)
  stamp(uCenter - halfW - 3, vBottom - 2, -1, uCenter + halfW + 3, vBottom - 1, 3, trim, MAT_TIMBER);
  if (withFlowerBox) {
    stamp(uCenter - halfW - 2, vBottom - 7, 1, uCenter + halfW + 2, vBottom - 3, 5, boxWood, MAT_TIMBER);
    stamp(uCenter - halfW - 1, vBottom - 8, 1, uCenter - halfW + 1, vBottom - 6, 4, trim, MAT_TIMBER);
    stamp(uCenter + halfW - 1, vBottom - 8, 1, uCenter + halfW + 1, vBottom - 6, 4, trim, MAT_TIMBER);
    // Lush overflowing spring foliage & blooms kept strictly at y <= vBottom - 1
    for (let u = uCenter - halfW; u <= uCenter + halfW; u += 2) {
      const hOff = ((u - uCenter) * (u - uCenter)) % 2;
      stamp(u, vBottom - 3, 2, Math.min(u + 1, uCenter + halfW), vBottom - 2 + hOff, 5, (u & 2) === 0 ? foliageA : foliageB, MAT_FOLIAGE);
      if ((u - uCenter) % 4 === 0) {
        stamp(u, vBottom - 2 + hOff, 4, Math.min(u + 1, uCenter + halfW), vBottom - 1, 6, bloom, MAT_FOLIAGE);
      }
    }
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBottom + height * 0.5,
    d: -2.5,
    size: [r3((halfW * 2 - 1) * VS), r3((height - 1) * VS)],
    tint: 0xdff2f6,
  });
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    riverStoneXY: makeOrthoPainter('ashlar', 0x6c7377, 'xy', 6, 4),
    riverStoneZY: makeOrthoPainter('ashlar', 0x6c7377, 'zy', 6, 4),
    riverStoneXZ: makeOrthoPainter('ashlar', 0x6c7377, 'xz', 6, 6),
    riverStoneDarkXY: makeOrthoPainter('ashlar', 0x52585c, 'xy', 6, 4),
    riverStoneDarkZY: makeOrthoPainter('ashlar', 0x52585c, 'zy', 6, 4),
    riverStoneDarkXZ: makeOrthoPainter('ashlar', 0x52585c, 'xz', 6, 6),
    riverStoneLightXY: makeOrthoPainter('ashlar', 0x868e93, 'xy', 6, 4),
    riverStoneLightXZ: makeOrthoPainter('ashlar', 0x868e93, 'xz', 6, 6),
    riverStoneTrim: 0x939ba0,
    riverStoneDarkFlat: 0x52585c,
    riverStoneLightFlat: 0x889095,
    moss: 0x487447,
    mossBright: 0x5ea158,

    birchWallXY: makeOrthoPainter('plaster', 0xe8e4d8, 'xy', 6, 6),
    birchWallZY: makeOrthoPainter('plaster', 0xe8e4d8, 'zy', 6, 6),
    birchPlankXZ: makeOrthoPainter('timber', 0xdad3c4, 'xz', 4, 8),
    birchPaleFlat: 0xede9de,
    birchBarkFlat: 0xd2ccbd,
    birchLenticel: 0x6c655c,
    timberWarmXY: makeOrthoPainter('timber', 0x9b7955, 'xy', 6, 4),
    timberWarmFlat: 0x9b7955,
    timberHoney: 0xb7946b,
    timberDark: 0x59422f,
    timberDeep: 0x423021,

    roofSlate: makeOrthoPainter('tile', 0x355c4d, 'xz', 4, 4),
    roofSlateAlt: makeOrthoPainter('tile', 0x467663, 'xz', 4, 4),
    roofSlateShade: makeOrthoPainter('tile', 0x28473c, 'xz', 4, 4),
    roofRidge: 0xc8a55a,
    bronze: 0xbd944a,
    brass: 0xd8b25c,
    iron: 0x383e44,

    chimneyBrickZY: makeOrthoPainter('ashlar', 0x7c584a, 'zy', 4, 3),
    shutterTeal: 0x396878,
    shutterDark: 0x294c59,
    flowerBox: 0x965941,
    foliageA: 0x35753c,
    foliageB: 0x5da257,
    bloomPink: 0xe688a2,
    bloomGold: 0xf4d56c,
    bloomWhite: 0xf7f4eb,

    windowGlow: 0xffe094,
    hearthGlow: 0xff7733,
    springLamp: 0x9ae6ec,
    awningGreen: 0x326a58,
    awningCream: 0xf2ede1,
    rugSage: 0x5f8572,
    rugCream: 0xe4dcc9,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SOLID GROUNDED BLUE-GREY RIVERSTONE FOUNDATION (y = 0..12)
  // =========================================================================
  clampBox(g, a - 4, 0, c - 4, b + 4, 5, d + 4, P.riverStoneDarkXZ, MAT_STONE);
  clampBox(g, a - 2, 6, c - 2, b + 2, grade, d + 2, P.riverStoneXZ, MAT_STONE);
  // Subtle damp/moss weathering band at foundation base (y = 0..2)
  for (let x = a - 4; x <= b + 4; x += 3) {
    const h = 1 + Math.round(Math.sin(x * 0.23) + 1);
    clampBox(g, x, 0, d + 4, Math.min(x + 2, b + 4), h, d + 4, P.moss, MAT_FOLIAGE);
    clampBox(g, x, 0, c - 4, Math.min(x + 2, b + 4), h, c - 4, P.moss, MAT_FOLIAGE);
  }
  // Chamfered plinth water-table cap along perimeter
  clampBox(g, a - 3, grade - 1, c - 3, b + 3, grade, c, P.riverStoneTrim, MAT_ASHLAR);
  clampBox(g, a - 3, grade - 1, d, b + 3, grade, d + 3, P.riverStoneTrim, MAT_ASHLAR);
  clampBox(g, a - 3, grade - 1, c - 3, a, grade, d + 3, P.riverStoneTrim, MAT_ASHLAR);
  clampBox(g, b, grade - 1, c - 3, b + 3, grade, d + 3, P.riverStoneTrim, MAT_ASHLAR);

  // Grounded riverstone veranda substructure on South front (z = 123..146, y = 0..12)
  clampBox(g, a - 2, 0, d + 2, b + 2, 3, 146, P.riverStoneDarkXZ, MAT_STONE);
  const verandaCols = [20, 48, 76, 124, 152, 180];
  for (const px of verandaCols) {
    clampBox(g, px - 4, 0, 140, px + 4, grade, 147, P.riverStoneXY, MAT_STONE);
    clampBox(g, px - 5, 0, 139, px + 5, 4, 148, P.riverStoneDarkXY, MAT_STONE);
    clampBox(g, px - 4, grade - 1, 140, px + 4, grade, 147, P.riverStoneTrim, MAT_ASHLAR);
  }
  // Low riverstone garden retaining wall between veranda piers
  clampBox(g, 24, 0, 142, 72, grade - 2, 145, P.riverStoneXY, MAT_STONE);
  clampBox(g, 128, 0, 142, 176, grade - 2, 145, P.riverStoneXY, MAT_STONE);
  // Timber veranda deck beams & pale birch decking (y = 10..12)
  clampBox(g, 18, 10, d + 1, 182, 11, 146, P.timberDark, MAT_TIMBER);
  clampBox(g, 18, 12, d + 1, 182, 12, 146, P.birchPlankXZ, MAT_TIMBER);

  // Grounded broad riverstone entry staircase (x = 80..120, z = 141..150, y = 0..12)
  for (let s = 0; s < 4; s += 1) {
    const sy = (s + 1) * 3;
    const sz = 150 - s * 3;
    clampBox(g, 80, 0, sz - 2, 120, sy, sz, s % 2 === 0 ? P.riverStoneXZ : P.riverStoneLightXZ, MAT_ASHLAR);
  }
  // Stepped stone cheek walls flanking front stairs + low bronze entry post lanterns
  clampBox(g, 75, 0, 140, 79, grade + 4, 150, P.riverStoneXY, MAT_STONE);
  clampBox(g, 121, 0, 140, 125, grade + 4, 150, P.riverStoneXY, MAT_STONE);
  clampBox(g, 74, grade + 5, 139, 80, grade + 6, 150, P.riverStoneTrim, MAT_ASHLAR);
  clampBox(g, 120, grade + 5, 139, 126, grade + 6, 150, P.riverStoneTrim, MAT_ASHLAR);
  for (const lx of [77, 123]) {
    clampBox(g, lx - 1, grade + 7, 148, lx + 1, grade + 8, 150, P.bronze, MAT_FORGED);
    clampBox(g, lx, grade + 9, 149, lx, grade + 10, 149, P.windowGlow, MAT_LAMP);
    clampBox(g, lx - 1, grade + 11, 148, lx + 1, grade + 11, 150, P.brass, MAT_BRASS);
  }

  // =========================================================================
  // 2. NORTH-SIDE DRY CLOSED-SHELL TERRACED MOUNTAIN-SPRING STONE CHANNEL
  // =========================================================================
  // Upper west intake basin: x = 26..72, rim y = 21, dry closed cavity y = 12..19 (ZERO water voxels!)
  clampBox(g, 26, 0, 5, 72, 20, 28, P.riverStoneXY, MAT_STONE);
  clampBox(g, 25, 20, 4, 73, 21, 9, P.riverStoneTrim, MAT_ASHLAR);
  clampBox(g, 25, 20, 24, 73, 21, 29, P.riverStoneTrim, MAT_ASHLAR);
  clampBox(g, 25, 20, 4, 31, 21, 29, P.riverStoneTrim, MAT_ASHLAR);
  g.clearBox(32, 12, 10, 68, 22, 23);
  g.clearBox(69, 16, 13, 73, 22, 20); // carved spillway weir notch (closed floor below y=16)

  // Carved stone mountain-spring head & brass-lipped spout at west end
  clampBox(g, 22, 0, 11, 29, 28, 22, P.riverStoneDarkXY, MAT_STONE);
  clampBox(g, 21, 26, 10, 30, 29, 23, P.riverStoneTrim, MAT_ASHLAR);
  clampBox(g, 26, 20, 14, 33, 25, 19, P.riverStoneLightXY, MAT_ASHLAR);
  clampBox(g, 32, 21, 15, 34, 22, 18, P.brass, MAT_BRASS); // brass spout lip
  g.clearBox(28, 22, 15, 34, 24, 18); // hollow stone spout channel
  clampBox(g, 24, 29, 15, 27, 32, 18, P.bronze, MAT_FORGED);
  clampBox(g, 25, 30, 16, 26, 31, 17, P.springLamp, MAT_LAMP);
  clampBox(g, 25, 33, 16, 26, 33, 17, P.brass, MAT_BRASS);

  // Middle cascade channel: x = 71..126, rim y = 16, dry closed cavity y = 8..14
  clampBox(g, 71, 0, 5, 126, 15, 28, P.riverStoneXY, MAT_STONE);
  clampBox(g, 71, 15, 4, 126, 16, 9, P.riverStoneTrim, MAT_ASHLAR);
  clampBox(g, 71, 15, 24, 126, 16, 29, P.riverStoneTrim, MAT_ASHLAR);
  g.clearBox(74, 8, 10, 122, 17, 23);
  g.clearBox(123, 12, 13, 127, 17, 20); // weir notch (closed floor below y=12)

  // Lower east outflow pool: x = 125..176, rim y = 12, dry closed cavity y = 4..10
  clampBox(g, 125, 0, 5, 176, 11, 28, P.riverStoneXY, MAT_STONE);
  clampBox(g, 125, 11, 4, 177, 12, 9, P.riverStoneTrim, MAT_ASHLAR);
  clampBox(g, 125, 11, 24, 177, 12, 29, P.riverStoneTrim, MAT_ASHLAR);
  clampBox(g, 171, 11, 4, 177, 12, 29, P.riverStoneTrim, MAT_ASHLAR);
  g.clearBox(128, 4, 10, 170, 13, 23);

  // Mossy riverstone garden boulders & spring ferns lining the north spring rim
  for (const [bx, by, bz, rw, bloom] of [
    [38, 21, 6, 3, P.bloomWhite],
    [62, 21, 5, 4, P.bloomPink],
    [88, 16, 6, 3, P.bloomGold],
    [114, 16, 5, 4, P.bloomWhite],
    [142, 12, 6, 3, P.bloomPink],
    [164, 12, 6, 4, P.bloomGold],
  ]) {
    clampBox(g, bx - rw, by, bz - 1, bx + rw, by + 3, bz + 2, P.riverStoneDarkXY, MAT_STONE);
    clampBox(g, bx - rw + 1, by + 3, bz, bx + rw - 1, by + 4, bz + 1, P.moss, MAT_FOLIAGE);
    clampBox(g, bx, by + 4, bz, bx + 1, by + 5, bz + 1, P.mossBright, MAT_FOLIAGE);
    clampBox(g, bx - 1, by + 4, bz + 1, bx - 1, by + 4, bz + 1, bloom, MAT_FOLIAGE);
  }

  // Stepped riverstone garden bridge crossing over the mid channel to rear portal
  clampBox(g, 88, 15, 25, 111, 16, 31, P.riverStoneLightXZ, MAT_ASHLAR);
  clampBox(g, 86, 12, 27, 113, 14, 32, P.riverStoneXZ, MAT_STONE);

  // =========================================================================
  // 3. MAIN 2-STORY STRUCTURAL SHELL & FLOOR SLABS (ORTHOGONAL FACE-TANGENT)
  // =========================================================================
  // 1F lower masonry wainscoting (y = 12..26) + pale silver-birch upper walls (y = 27..104)
  clampBox(g, a, grade, c, b, 26, c + 4, P.riverStoneXY, MAT_ASHLAR);
  clampBox(g, a, grade, d - 4, b, 26, d, P.riverStoneXY, MAT_ASHLAR);
  clampBox(g, a, grade, c, a + 4, 26, d, P.riverStoneZY, MAT_ASHLAR);
  clampBox(g, b - 4, grade, c, b, 26, d, P.riverStoneZY, MAT_ASHLAR);

  clampBox(g, a, 27, c, b, plate, c + 4, P.birchWallXY, MAT_PLASTER);
  clampBox(g, a, 27, d - 4, b, plate, d, P.birchWallXY, MAT_PLASTER);
  clampBox(g, a, 27, c, a + 4, plate, d, P.birchWallZY, MAT_PLASTER);
  clampBox(g, b - 4, 27, c, b, plate, d, P.birchWallZY, MAT_PLASTER);

  // Carve hollow 2-story interior volume
  g.clearBox(a + 5, grade + 1, c + 5, b - 5, plate - 1, d - 5);

  // 1F pale birch plank floor (y = 12)
  clampBox(g, a + 5, grade, c + 5, b - 5, grade, d - 5, P.birchPlankXZ, MAT_TIMBER);

  // 2F timber beam & birch plank floor slab (y = 62..64)
  clampBox(g, a + 4, FLOOR2_Y - 2, c + 4, b - 4, FLOOR2_Y - 1, d - 4, P.timberWarmXY, MAT_TIMBER);
  clampBox(g, a + 5, FLOOR2_Y, c + 5, b - 5, FLOOR2_Y, d - 5, P.birchPlankXZ, MAT_TIMBER);
  for (let rx = a + 12; rx <= b - 12; rx += 14) {
    clampBox(g, rx, FLOOR2_Y - 4, c + 5, rx + 2, FLOOR2_Y - 2, d - 5, P.timberDark, MAT_TIMBER);
  }
  // 2F stairwell opening on east side (x = 156..175, z = 42..100)
  g.clearBox(156, FLOOR2_Y - 4, 42, 175, FLOOR2_Y + 1, 100);

  // 2F ceiling joists at plate (y = 102..104)
  clampBox(g, a + 4, plate - 2, c + 4, b - 4, plate - 1, d - 4, P.timberDark, MAT_TIMBER);
  for (let rx = a + 12; rx <= b - 12; rx += 16) {
    clampBox(g, rx, plate - 4, c + 5, rx + 2, plate - 2, d - 5, P.timberWarmFlat, MAT_TIMBER);
  }

  // =========================================================================
  // 4. COZY WEST STONE HEARTH & TRUE HOLLOW VERTICAL CHIMNEY FLUE
  // =========================================================================
  clampBox(g, 8, 0, 62, 23, 38, 84, P.riverStoneZY, MAT_STONE);
  clampBox(g, 7, 0, 61, 24, 12, 85, P.riverStoneDarkZY, MAT_STONE);
  clampBox(g, 10, 39, 65, 23, 72, 81, P.riverStoneZY, MAT_ASHLAR);
  clampBox(g, 11, 73, 67, 23, 126, 79, P.chimneyBrickZY, MAT_ASHLAR);
  clampBox(g, 11, 127, 67, 23, 144, 79, P.riverStoneZY, MAT_ASHLAR);
  for (const by of [24, 38, 56, 72, 92, 112, 132]) {
    const bw = by <= 38 ? 2 : by <= 72 ? 1 : 0;
    clampBox(g, 7 + (by > 38 ? 2 : 0), by, 61 + (by > 38 ? 3 : 0), 23, by + 1, 85 - (by > 38 ? 3 : 0), P.riverStoneTrim, MAT_ASHLAR);
    if (bw > 0) {
      clampBox(g, 6, by, 66, 9, by + 1, 80, P.riverStoneTrim, MAT_ASHLAR);
    }
  }
  clampBox(g, 9, 143, 65, 25, 144, 81, P.riverStoneTrim, MAT_ASHLAR);
  for (const [cx, cz] of [[11, 67], [22, 67], [11, 78], [22, 78]]) {
    clampBox(g, cx, 145, cz, cx + 1, 146, cz + 1, P.riverStoneDarkFlat, MAT_STONE);
  }

  // Interior stone hearth firebox & carved birch mantel
  clampBox(g, 20, 13, 62, 30, 34, 84, P.riverStoneZY, MAT_ASHLAR);
  g.clearBox(18, 15, 67, 31, 29, 79);
  clampBox(g, 18, 13, 66, 32, 14, 80, P.riverStoneDarkXZ, MAT_STONE);
  clampBox(g, 21, 15, 70, 26, 17, 76, P.hearthGlow, MAT_LAMP);
  clampBox(g, 20, 33, 60, 32, 35, 86, P.timberDark, MAT_TIMBER);
  clampBox(g, 22, 36, 65, 28, 38, 81, P.birchPaleFlat, MAT_TIMBER);
  // Hollow vertical chimney flue
  g.clearBox(14, 16, 70, 20, 146, 76);

  // =========================================================================
  // 5. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (semanticWallFrame)
  // =========================================================================
  const frontStoneFrame = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const frontTimberFrame = semanticWallFrame(g, 'front', d, MAT_TIMBER);
  const rearStoneFrame = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const rearTimberFrame = semanticWallFrame(g, 'rear', c, MAT_TIMBER);
  const leftStoneFrame = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const leftTimberFrame = semanticWallFrame(g, 'left', a, MAT_TIMBER);
  const rightStoneFrame = semanticWallFrame(g, 'right', b, MAT_ASHLAR);
  const rightTimberFrame = semanticWallFrame(g, 'right', b, MAT_TIMBER);

  for (const u of [20, 62, 138, 180]) {
    steppedPier(frontStoneFrame, { center: u, base: grade, spring: 60, half: 3, stone: P.riverStoneXY, trim: P.riverStoneTrim });
    steppedPier(frontTimberFrame, { center: u, base: FLOOR2_Y, spring: plate - 2, half: 3, stone: P.birchBarkFlat, trim: P.timberDark });
    steppedPier(rearStoneFrame, { center: u, base: grade, spring: 60, half: 3, stone: P.riverStoneXY, trim: P.riverStoneTrim });
    steppedPier(rearTimberFrame, { center: u, base: FLOOR2_Y, spring: plate - 2, half: 3, stone: P.birchBarkFlat, trim: P.timberDark });
  }
  for (const u of [36, 118]) {
    steppedPier(leftStoneFrame, { center: u, base: grade, spring: 60, half: 3, stone: P.riverStoneZY, trim: P.riverStoneTrim });
    steppedPier(leftTimberFrame, { center: u, base: FLOOR2_Y, spring: plate - 2, half: 3, stone: P.birchBarkFlat, trim: P.timberDark });
    steppedPier(rightStoneFrame, { center: u, base: grade, spring: 60, half: 3, stone: P.riverStoneZY, trim: P.riverStoneTrim });
    steppedPier(rightTimberFrame, { center: u, base: FLOOR2_Y, spring: plate - 2, half: 3, stone: P.birchBarkFlat, trim: P.timberDark });
  }
  for (const u of [58, 96]) {
    steppedPier(rightTimberFrame, { center: u, base: grade, spring: 60, half: 2, stone: P.birchBarkFlat, trim: P.timberDark });
    steppedPier(rightTimberFrame, { center: u, base: FLOOR2_Y, spring: plate - 2, half: 2, stone: P.birchBarkFlat, trim: P.timberDark });
  }

  const addTimberArticulation = (stoneF, timberF, uMin, uMax, skipRanges = []) => {
    const isSkipped = (u) => skipRanges.some(([s0, s1]) => u >= s0 && u <= s1);
    for (let u = uMin; u <= uMax; u += 1) {
      if (isSkipped(u)) continue;
      stoneF(u, 25, 0, u, 27, 2, P.riverStoneTrim, MAT_ASHLAR);
      timberF(u, 59, 0, u, 63, 2, P.timberDark, MAT_TIMBER);
      timberF(u, 60, 2, u, 62, 3, P.birchPaleFlat, MAT_TIMBER);
      timberF(u, 98, 0, u, 102, 2, P.timberDark, MAT_TIMBER);
      timberF(u, 100, 2, u, 101, 3, P.timberHoney, MAT_TIMBER);
    }
    for (let u = uMin + 6; u <= uMax - 6; u += 10) {
      if (isSkipped(u)) continue;
      timberF(u, 28, 1, u + 1, 58, 2, P.timberWarmFlat, MAT_TIMBER);
      timberF(u, 64, 1, u + 1, 97, 2, P.timberWarmFlat, MAT_TIMBER);
      timberF(u - 4, 42, 1, u + 5, 43, 2, P.birchBarkFlat, MAT_TIMBER);
      timberF(u - 4, 80, 1, u + 5, 81, 2, P.birchBarkFlat, MAT_TIMBER);
      timberF(u, 55, 2, u + 1, 58, 4, P.timberDeep, MAT_TIMBER);
      timberF(u, 94, 2, u + 1, 97, 4, P.timberDeep, MAT_TIMBER);
    }
    for (let u = uMin + 4; u <= uMax - 4; u += 8) {
      if (isSkipped(u)) continue;
      stoneF(u, 14, 1, u + 3, 18, 2, P.riverStoneLightFlat, MAT_ASHLAR);
      stoneF(u + 2, 19, 1, u + 5, 23, 2, P.riverStoneDarkFlat, MAT_STONE);
    }
  };

  addTimberArticulation(frontStoneFrame, frontTimberFrame, a + 2, b - 2, [[76, 124]]);
  addTimberArticulation(rearStoneFrame, rearTimberFrame, a + 2, b - 2, [[84, 116]]);
  addTimberArticulation(leftStoneFrame, leftTimberFrame, c + 2, d - 2, [[60, 86]]);
  addTimberArticulation(rightStoneFrame, rightTimberFrame, c + 2, d - 2, [[58, 96]]);

  // --- MAIN SOUTH PORTAL (x = 80..119, y = 13..61) ---
  g.clearBox(80, 13, 117, 119, 61, 127);
  frontTimberFrame(76, 12, -2, 79, 62, 3, P.timberDark, MAT_TIMBER);
  frontTimberFrame(120, 12, -2, 123, 62, 3, P.timberDark, MAT_TIMBER);
  frontStoneFrame(74, 12, 0, 77, 26, 4, P.riverStoneTrim, MAT_ASHLAR);
  frontStoneFrame(122, 12, 0, 125, 26, 4, P.riverStoneTrim, MAT_ASHLAR);
  frontTimberFrame(75, 62, -2, 124, 65, 4, P.timberDark, MAT_TIMBER);
  archRing(frontStoneFrame, {
    center: 100,
    spring: 44,
    radius: 20,
    thickness: 4,
    depth: 4,
    stone: P.riverStoneLightFlat,
    joint: P.riverStoneDarkFlat,
    key: P.brass,
  });
  g.clearBox(80, 13, 117, 119, 61, 127);

  // --- 2ND FLOOR FRONT VERANDA FRENCH DOOR (x = 88..111, y = 65..98) ---
  g.clearBox(88, 65, 117, 111, 98, 127);
  frontTimberFrame(85, 64, -2, 87, 99, 3, P.timberDark, MAT_TIMBER);
  frontTimberFrame(112, 64, -2, 114, 99, 3, P.timberDark, MAT_TIMBER);
  frontTimberFrame(84, 99, -2, 115, 102, 4, P.timberDark, MAT_TIMBER);
  archRing(frontTimberFrame, {
    center: 100,
    spring: 88,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: P.birchPaleFlat,
    joint: P.timberWarmFlat,
    key: P.brass,
  });
  g.clearBox(88, 65, 117, 111, 98, 127);

  // --- REAR (NORTH) 1F SPRING GARDEN DOOR & 2F OVERLOOK DOOR ---
  g.clearBox(88, 13, 27, 111, 54, 37);
  rearTimberFrame(85, 12, -2, 87, 55, 3, P.timberDark, MAT_TIMBER);
  rearTimberFrame(112, 12, -2, 114, 55, 3, P.timberDark, MAT_TIMBER);
  archRing(rearStoneFrame, {
    center: 100,
    spring: 43,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: P.riverStoneLightFlat,
    joint: P.riverStoneDarkFlat,
    key: P.brass,
  });
  g.clearBox(88, 13, 27, 111, 54, 37);

  g.clearBox(88, 65, 27, 111, 98, 37);
  rearTimberFrame(85, 64, -2, 87, 99, 3, P.timberDark, MAT_TIMBER);
  rearTimberFrame(112, 64, -2, 114, 99, 3, P.timberDark, MAT_TIMBER);
  rearTimberFrame(84, 99, -2, 115, 102, 4, P.timberDark, MAT_TIMBER);

  // --- EAST (RIGHT) CANTILEVERED 2-STORY BIRCH BAY WINDOW (z = 60..94, x = 183..191) ---
  clampBox(g, b, 0, 59, b + 8, 24, 95, P.riverStoneZY, MAT_STONE);
  clampBox(g, b, 24, 58, b + 9, 25, 96, P.riverStoneTrim, MAT_ASHLAR);
  clampBox(g, b, 26, 60, b + 8, 99, 94, P.birchWallZY, MAT_PLASTER);
  g.clearBox(b - 4, 27, 63, b + 5, 60, 91);
  g.clearBox(b - 4, 65, 63, b + 5, 97, 91);
  clampBox(g, b, 59, 59, b + 9, 63, 95, P.timberDark, MAT_TIMBER);
  clampBox(g, b, 98, 59, b + 10, 101, 95, P.timberDark, MAT_TIMBER);
  for (const bz of [62, 70, 77, 84, 92]) {
    clampBox(g, b + 6, 55, bz, b + 9, 58, bz + 1, P.timberDeep, MAT_TIMBER);
    clampBox(g, b + 6, 94, bz, b + 9, 97, bz + 1, P.timberDeep, MAT_TIMBER);
  }
  for (let s = 0; s < 6; s += 1) {
    clampBox(g, b, 101 + s, 57 + s, b + 11 - s, 102 + s, 97 - s, s % 2 === 0 ? P.roofSlate : P.roofSlateAlt, MAT_TILE);
  }

  // --- CARVED LOUVERED WINDOWS & BLOOMING FLOWER BOXES ON ALL 4 FACES ---
  const winCommon = {
    wood: P.timberDark,
    trim: P.timberDeep,
    shutter: P.shutterTeal,
    shutterDark: P.shutterDark,
    boxWood: P.flowerBox,
    foliageA: P.foliageA,
    foliageB: P.foliageB,
    iron: P.iron,
    brass: P.brass,
  };

  for (const [ux, bloom] of [[42, P.bloomPink], [158, P.bloomGold]]) {
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'front', plane: d, uCenter: ux, vBottom: 31, halfW: 7, height: 22, bloom });
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'front', plane: d, uCenter: ux, vBottom: 70, halfW: 7, height: 22, bloom: bloom === P.bloomPink ? P.bloomGold : P.bloomPink });
  }
  for (const [ux, bloom] of [[42, P.bloomWhite], [158, P.bloomPink]]) {
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'rear', plane: c, uCenter: ux, vBottom: 31, halfW: 7, height: 22, bloom });
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'rear', plane: c, uCenter: ux, vBottom: 70, halfW: 7, height: 22, bloom: P.bloomGold });
  }
  for (const [uz, bloom] of [[48, P.bloomPink], [104, P.bloomGold]]) {
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'left', plane: a, uCenter: uz, vBottom: 31, halfW: 5, height: 22, bloom });
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'left', plane: a, uCenter: uz, vBottom: 70, halfW: 5, height: 22, bloom: P.bloomWhite });
  }
  carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'right', plane: b + 8, uCenter: 77, vBottom: 31, halfW: 8, height: 22, bloom: P.bloomPink });
  carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'right', plane: b + 8, uCenter: 77, vBottom: 70, halfW: 8, height: 22, bloom: P.bloomGold });
  for (const [uz, bloom] of [[46, P.bloomWhite], [108, P.bloomPink]]) {
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'right', plane: b, uCenter: uz, vBottom: 31, halfW: 5, height: 22, bloom });
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'right', plane: b, uCenter: uz, vBottom: 70, halfW: 5, height: 22, bloom: P.bloomGold });
  }

  // =========================================================================
  // 6. CANTILEVERED 2-TIER SILVER-BIRCH VERANDAS & NORTH OVERLOOK BALCONY
  // =========================================================================
  for (const px of verandaCols) {
    const isEntryPier = px === 76 || px === 124;
    const colHalf = isEntryPier ? 2 : 1;
    clampBox(g, px - 2, 13, 142, px + 2, 16, 146, P.timberDark, MAT_TIMBER);
    clampBox(g, px - colHalf, 17, 143, px + colHalf, 59, 145, P.birchPaleFlat, MAT_TIMBER);
    for (const ly of [24, 34, 44, 52]) {
      clampBox(g, px - 1, ly, 145, px, ly, 145, P.birchLenticel, MAT_TIMBER);
    }
    clampBox(g, px - 2, 58, 142, px + 2, 60, 146, P.timberDark, MAT_TIMBER);
    for (let k = 0; k < 5; k += 1) {
      if (px > 20 && px !== 124) clampBox(g, px - 2 - k, 53 + k, 143, px - 2 - k, 54 + k, 144, P.timberWarmFlat, MAT_TIMBER);
      if (px < 180 && px !== 76) clampBox(g, px + 2 + k, 53 + k, 143, px + 2 + k, 54 + k, 144, P.timberWarmFlat, MAT_TIMBER);
      clampBox(g, px - 1, 55 + k, 142 - k, px + 1, 56 + k, 142 - k, P.timberWarmFlat, MAT_TIMBER);
    }
  }
  // Climbing ivy vines accenting outer veranda corner posts
  for (const px of [20, 180]) {
    for (let vy = 16; vy <= 56; vy += 3) {
      const ox = Math.round(Math.sin(vy * 0.35) * 1.2);
      clampBox(g, px + ox, vy, 146, px + ox + 1, vy + 1, 146, (vy & 2) === 0 ? P.foliageA : P.foliageB, MAT_FOLIAGE);
    }
  }

  for (const [x0, x1] of [[22, 74], [126, 178]]) {
    clampBox(g, x0, 15, 143, x1, 16, 145, P.timberWarmFlat, MAT_TIMBER);
    clampBox(g, x0, 26, 143, x1, 27, 145, P.timberDark, MAT_TIMBER);
    for (let bx = x0 + 2; bx <= x1 - 2; bx += 4) {
      clampBox(g, bx, 17, 143, bx + 1, 25, 144, P.birchPaleFlat, MAT_TIMBER);
    }
  }
  for (const sx of [20, 180]) {
    clampBox(g, sx - 1, 15, d + 2, sx + 1, 16, 142, P.timberWarmFlat, MAT_TIMBER);
    clampBox(g, sx - 1, 26, d + 2, sx + 1, 27, 142, P.timberDark, MAT_TIMBER);
    for (let bz = d + 4; bz <= 140; bz += 4) {
      clampBox(g, sx, 17, bz, sx, 25, bz + 1, P.birchPaleFlat, MAT_TIMBER);
    }
  }

  // 2nd Tier Cantilevered Birch Veranda Deck, Columns & Flower Boxes
  for (let jx = 20; jx <= 180; jx += 8) {
    clampBox(g, jx, 60, d + 1, jx + 1, 62, 148, P.timberDark, MAT_TIMBER);
  }
  clampBox(g, 18, 61, 143, 182, 63, 147, P.timberWarmFlat, MAT_TIMBER);
  clampBox(g, 18, 63, d + 1, 182, 64, 147, P.birchPlankXZ, MAT_TIMBER);

  for (const px of verandaCols) {
    clampBox(g, px - 2, 65, 143, px + 2, 67, 146, P.timberDark, MAT_TIMBER);
    clampBox(g, px - 1, 68, 143, px + 1, 98, 145, P.birchPaleFlat, MAT_TIMBER);
    clampBox(g, px - 2, 98, 142, px + 2, 100, 146, P.timberDark, MAT_TIMBER);
    for (let k = 0; k < 4; k += 1) {
      if (px > 20) clampBox(g, px - 2 - k, 94 + k, 143, px - 2 - k, 95 + k, 144, P.timberWarmFlat, MAT_TIMBER);
      if (px < 180) clampBox(g, px + 2 + k, 94 + k, 143, px + 2 + k, 95 + k, 144, P.timberWarmFlat, MAT_TIMBER);
    }
  }
  clampBox(g, 20, 66, 144, 180, 67, 146, P.timberWarmFlat, MAT_TIMBER);
  clampBox(g, 20, 77, 144, 180, 78, 146, P.timberDark, MAT_TIMBER);
  for (let bx = 23; bx <= 177; bx += 4) {
    clampBox(g, bx, 68, 144, bx + 1, 76, 145, P.birchPaleFlat, MAT_TIMBER);
  }
  for (const sx of [20, 180]) {
    clampBox(g, sx - 1, 66, d + 2, sx + 1, 67, 143, P.timberWarmFlat, MAT_TIMBER);
    clampBox(g, sx - 1, 77, d + 2, sx + 1, 78, 143, P.timberDark, MAT_TIMBER);
    for (let bz = d + 4; bz <= 141; bz += 4) {
      clampBox(g, sx, 68, bz, sx, 76, bz + 1, P.birchPaleFlat, MAT_TIMBER);
    }
  }
  for (const [fx0, fx1, bloom] of [
    [28, 44, P.bloomPink],
    [54, 70, P.bloomGold],
    [90, 110, P.bloomWhite],
    [130, 146, P.bloomGold],
    [156, 172, P.bloomPink],
  ]) {
    clampBox(g, fx0, 73, 146, fx1, 77, 149, P.flowerBox, MAT_TIMBER);
    for (let u = fx0 + 1; u <= fx1 - 1; u += 2) {
      clampBox(g, u, 78, 146, u + 1, 80 + (u % 2), 149, (u & 2) === 0 ? P.foliageA : P.foliageB, MAT_FOLIAGE);
      if (u % 4 === 0) clampBox(g, u, 80, 147, u + 1, 81, 150, bloom, MAT_FOLIAGE);
    }
  }

  // Hanging bronze porch lanterns on both veranda tiers
  addHangingLantern(g, 76, 59, 138, P.bronze, P.iron, P.windowGlow);
  addHangingLantern(g, 124, 59, 138, P.bronze, P.iron, P.windowGlow);
  addHangingLantern(g, 48, 98, 138, P.bronze, P.iron, P.windowGlow, 110);
  addHangingLantern(g, 152, 98, 138, P.bronze, P.iron, P.windowGlow, 110);

  // North 2nd-floor cantilevered spring-overlook balcony
  for (let jx = 72; jx <= 128; jx += 8) {
    clampBox(g, jx, 60, 18, jx + 1, 62, c, P.timberDark, MAT_TIMBER);
    for (let k = 0; k < 5; k += 1) {
      clampBox(g, jx, 55 + k, c - 1 - k, jx + 1, 56 + k, c - 1 - k, P.timberWarmFlat, MAT_TIMBER);
    }
  }
  clampBox(g, 70, 63, 18, 130, 64, c, P.birchPlankXZ, MAT_TIMBER);
  clampBox(g, 70, 66, 18, 130, 67, 19, P.timberWarmFlat, MAT_TIMBER);
  clampBox(g, 70, 77, 18, 130, 78, 19, P.timberDark, MAT_TIMBER);
  for (let bx = 73; bx <= 127; bx += 4) {
    clampBox(g, bx, 68, 18, bx + 1, 76, 19, P.birchPaleFlat, MAT_TIMBER);
  }
  for (const sx of [70, 130]) {
    clampBox(g, sx, 65, 18, sx + 1, 99, 19, P.birchPaleFlat, MAT_TIMBER);
    clampBox(g, sx, 66, 19, sx + 1, 67, c, P.timberWarmFlat, MAT_TIMBER);
    clampBox(g, sx, 77, 19, sx + 1, 78, c, P.timberDark, MAT_TIMBER);
    for (let bz = 21; bz <= c - 2; bz += 4) {
      clampBox(g, sx, 68, bz, sx, 76, bz + 1, P.birchPaleFlat, MAT_TIMBER);
    }
  }
  addHangingLantern(g, 100, 97, 22, P.bronze, P.iron, P.springLamp, 108);

  // =========================================================================
  // 7. WALKABLE INTERIOR FURNISHINGS, INTERIOR LANTERNS & EAST BIRCH STAIR
  // =========================================================================
  clampBox(g, 42, 13, 58, 76, 13, 92, P.rugSage, MAT_FABRIC);
  clampBox(g, 46, 13, 62, 72, 13, 88, P.rugCream, MAT_FABRIC);
  clampBox(g, 48, 14, 68, 66, 20, 82, P.timberHoney, MAT_TIMBER);
  g.clearBox(50, 14, 70, 64, 18, 80);
  clampBox(g, 68, 14, 64, 74, 19, 86, P.timberDark, MAT_TIMBER);
  clampBox(g, 69, 20, 65, 73, 21, 85, P.birchPaleFlat, MAT_FABRIC);

  clampBox(g, 126, 13, 62, 146, 22, 86, P.timberWarmFlat, MAT_TIMBER);
  g.clearBox(128, 13, 64, 144, 20, 84);
  clampBox(g, 126, 13, 39, 150, 44, 44, P.timberDark, MAT_TIMBER);
  for (const sy of [19, 27, 35]) {
    clampBox(g, 128, sy, 40, 148, sy + 4, 44, P.birchBarkFlat, MAT_TIMBER);
  }
  // Supply storage chest inside 1F east alcove (matching supply_storage_chest port)
  clampBox(g, 134, 13, 98, 146, 22, 108, P.timberDark, MAT_TIMBER);
  clampBox(g, 134, 17, 98, 146, 18, 108, P.iron, MAT_IRON);
  clampBox(g, 139, 18, 108, 141, 20, 109, P.brass, MAT_BRASS);

  // Warm interior hanging salon & 2F master lanterns visible through clear windows
  addHangingLantern(g, 60, 58, 76, P.bronze, P.iron, P.windowGlow, 61);
  addHangingLantern(g, 136, 58, 76, P.bronze, P.iron, P.windowGlow, 61);
  addHangingLantern(g, 62, 98, 76, P.bronze, P.iron, P.windowGlow, 101);
  addHangingLantern(g, 136, 98, 76, P.bronze, P.iron, P.windowGlow, 101);

  // Carved East Birch Staircase (1F -> 2F)
  for (let s = 0; s < 26; s += 1) {
    const sy = 13 + s * 2;
    const sz = 96 - s * 2;
    clampBox(g, 158, sy, sz - 1, 174, sy + 1, sz + 1, s % 2 === 0 ? P.birchPlankXZ : P.timberHoney, MAT_TIMBER);
    clampBox(g, 158, Math.max(13, sy - 4), sz, 159, sy, sz + 1, P.timberDark, MAT_TIMBER);
    clampBox(g, 173, Math.max(13, sy - 4), sz, 174, sy, sz + 1, P.timberDark, MAT_TIMBER);
  }
  clampBox(g, 155, 65, 42, 156, 78, 43, P.timberDark, MAT_TIMBER);
  clampBox(g, 155, 65, 99, 156, 78, 100, P.timberDark, MAT_TIMBER);
  clampBox(g, 155, 77, 42, 156, 78, 100, P.timberDark, MAT_TIMBER);
  for (let bz = 46; bz <= 96; bz += 5) {
    clampBox(g, 155, 65, bz, 156, 76, bz + 1, P.birchPaleFlat, MAT_TIMBER);
  }

  // 2F Master Suite carved birch bed & writing desk
  clampBox(g, 34, 65, 46, 62, 74, 72, P.timberDark, MAT_TIMBER);
  clampBox(g, 36, 70, 48, 60, 75, 70, P.awningCream, MAT_FABRIC);
  clampBox(g, 36, 72, 54, 60, 76, 70, P.rugSage, MAT_FABRIC);
  clampBox(g, 34, 65, 45, 62, 84, 47, P.timberDark, MAT_TIMBER);
  clampBox(g, 122, 65, 44, 146, 75, 56, P.timberHoney, MAT_TIMBER);
  g.clearBox(125, 65, 46, 143, 73, 54);

  // =========================================================================
  // 8. EXPLICIT SEMANTIC PITCHED EMERALD-SLATE SHINGLE GABLE ROOF & DORMER
  // =========================================================================
  const rX0 = 8;
  const rX1 = 192;
  const rZ0 = 16;
  const rZ1 = 149;
  const ridgeZ = 82;

  for (let rx = rX0 + 4; rx <= rX1 - 4; rx += 8) {
    clampBox(g, rx, 100, rZ0 + 1, rx + 1, 101, c, P.timberWarmFlat, MAT_TIMBER);
    clampBox(g, rx, 100, d, rx + 1, 101, rZ1 - 1, P.timberWarmFlat, MAT_TIMBER);
  }
  clampBox(g, rX0, 100, rZ0, rX1, 102, rZ0 + 1, P.timberDark, MAT_TIMBER);
  clampBox(g, rX0, 100, rZ1 - 1, rX1, 102, rZ1, P.timberDark, MAT_TIMBER);

  const halfSpanN = ridgeZ - rZ0;
  const halfSpanS = rZ1 - ridgeZ;
  const roofSteps = 20;
  for (let i = 0; i < roofSteps; i += 1) {
    const y0 = 102 + i * 2;
    const y1 = y0 + 1;
    const frac = i / (roofSteps - 1);
    const zN = Math.round(rZ0 + frac * halfSpanN);
    const zS = Math.round(rZ1 - frac * halfSpanS);
    const col = i % 3 === 0 ? P.roofSlateAlt : i % 3 === 1 ? P.roofSlate : P.roofSlateShade;
    clampBox(g, rX0, y0, zN, rX1, y1, Math.min(ridgeZ, zN + 5), col, MAT_TILE);
    clampBox(g, rX0, y0, Math.max(ridgeZ, zS - 5), rX1, y1, zS, col, MAT_TILE);
    if (zN + 4 < zS - 4) {
      const gz0 = Math.max(c, zN + 4);
      const gz1 = Math.min(d, zS - 4);
      if (gz0 <= gz1) {
        clampBox(g, a, y0, gz0, a + 4, y1, gz1, P.birchWallZY, MAT_PLASTER);
        clampBox(g, b - 4, y0, gz0, b, y1, gz1, P.birchWallZY, MAT_PLASTER);
      }
    }
    clampBox(g, rX0, y0 - 1, zN, rX0 + 2, y1, Math.min(ridgeZ, zN + 4), P.timberDark, MAT_TIMBER);
    clampBox(g, rX0, y0 - 1, Math.max(ridgeZ, zS - 4), rX0 + 2, y1, zS, P.timberDark, MAT_TIMBER);
    clampBox(g, rX1 - 2, y0 - 1, zN, rX1, y1, Math.min(ridgeZ, zN + 4), P.timberDark, MAT_TIMBER);
    clampBox(g, rX1 - 2, y0 - 1, Math.max(ridgeZ, zS - 4), rX1, y1, zS, P.timberDark, MAT_TIMBER);
  }
  for (const gx of [a - 1, b + 1]) {
    clampBox(g, gx, 105, ridgeZ - 1, gx, 138, ridgeZ + 1, P.timberDark, MAT_TIMBER);
    clampBox(g, gx, 118, ridgeZ - 26, gx, 120, ridgeZ + 26, P.timberDark, MAT_TIMBER);
    clampBox(g, gx, 129, ridgeZ - 14, gx, 131, ridgeZ + 14, P.timberWarmFlat, MAT_TIMBER);
  }

  // Ornamental bronze ridge beam & brass gable peak finials
  clampBox(g, rX0 - 2, 141, ridgeZ - 2, rX1 + 2, 143, ridgeZ + 2, P.roofRidge, MAT_FORGED);
  clampBox(g, rX0 - 3, 144, ridgeZ - 1, rX1 + 3, 144, ridgeZ + 1, P.bronze, MAT_FORGED);
  for (const fx of [rX0 - 2, rX1 + 2]) {
    clampBox(g, fx - 1, 142, ridgeZ - 1, fx + 1, 146, ridgeZ + 1, P.brass, MAT_BRASS);
  }

  // --- SOUTH-FACING PITCHED ROOF DORMER (stamped & cleared strictly AFTER main roof!) ---
  clampBox(g, 82, 104, 104, 118, 124, 132, P.birchWallXY, MAT_PLASTER);
  // Clear full dormer cavity >= 4 vox past rear roof-slope intersection
  g.clearBox(86, 105, 100, 114, 122, 129);
  clampBox(g, 81, 104, 130, 83, 124, 133, P.timberDark, MAT_TIMBER);
  clampBox(g, 117, 104, 130, 119, 124, 133, P.timberDark, MAT_TIMBER);
  for (let s = 0; s < 10; s += 1) {
    const dy = 123 + s;
    const dx0 = 78 + s * 2;
    const dx1 = 122 - s * 2;
    if (dx0 > dx1) break;
    clampBox(g, dx0, dy, 102, dx1, dy + 1, 136, s % 2 === 0 ? P.roofSlate : P.roofSlateAlt, MAT_TILE);
  }
  clampBox(g, 99, 133, 102, 101, 135, 137, P.roofRidge, MAT_FORGED);
  carveLouveredWindow(g, glassSpecs, {
    ...winCommon,
    face: 'front',
    plane: 132,
    uCenter: 100,
    vBottom: 108,
    halfW: 7,
    height: 13,
    bloom: P.bloomPink,
    clearDepthIn: -10,
  });

  // Re-assert clear main portals, hollow chimney flue, and 100% dry empty spring basins
  g.clearBox(80, 13, 117, 119, 61, 127);
  g.clearBox(14, 16, 70, 20, 146, 76);
  g.clearBox(32, 12, 10, 68, 19, 23);
  g.clearBox(74, 8, 10, 122, 14, 23);
  g.clearBox(128, 4, 10, 170, 10, 23);

  // =========================================================================
  // 9. ANCHORED VERANDA SUN AWNINGS (`kind: 'awning'`) & VILLA PIER BANNERS
  // =========================================================================
  // 4 striped upper-veranda sun valances anchored to solid eave iron rods + brass collars
  for (const [idx, ax] of [34, 62, 138, 166].entries()) {
    const rodY = 99;
    const awningH = 0.5; // 8 vox
    addBannerMount(g, 'front', 146, ax, rodY, 10, 1, P);
    clothSpecs.push({
      kind: 'awning',
      pos: [ax, rodY - (awningH * 0.5) / VS, 147.2],
      rotation: [0, 0, 0],
      size: [1.375, awningH],
      tint: idx % 2 === 0 ? P.awningGreen : P.awningCream,
      pin: 'top',
      amplitude: 0.04,
    });
  }
  // 2 Emerald Bough vertical villa banners mounted onto solid rear stepped piers (x = 62, 138)
  for (const [idx, px] of [62, 138].entries()) {
    const rodY = 94;
    const banH = 1.375; // 22 vox -> center at y = 83, bottom at y = 72 (strictly above 2F belt y = 64)
    addBannerMount(g, 'rear', c, px, rodY, 3, 3, P);
    clothSpecs.push({
      pos: [px, rodY - (banH * 0.5) / VS, c - 3.2],
      rotation: [0, Math.PI, 0],
      size: [0.375, banH],
      tint: idx % 2 === 0 ? P.awningGreen : P.awningCream,
      pin: 'top',
      amplitude: 0.045,
    });
  }
  // 2 Emerald Bough vertical villa banners mounted onto solid rear corner stepped piers (x = 20, 180)
  for (const [idx, px] of [20, 180].entries()) {
    const rodY = 94;
    const banH = 1.25; // 20 vox -> center at y = 84, bottom at y = 74 (strictly on solid rear corner piers)
    addBannerMount(g, 'rear', c, px, rodY, 3, 3, P);
    clothSpecs.push({
      pos: [px, rodY - (banH * 0.5) / VS, c - 3.5],
      rotation: [0, Math.PI, 0],
      size: [0.375, banH],
      tint: idx % 2 === 0 ? P.awningGreen : P.awningCream,
      pin: 'top',
      amplitude: 0.045,
    });
  }

  // =========================================================================
  // 10. POST-SCULPT `measureOccupiedBounds(g)` & WORLD-SPACE CHANNEL MAPPING
  // =========================================================================
  ctx.inspectGrid?.(g, 'root');
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VS),
      r4((y - minVY) * VS),
      r4((z - cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const rotY = gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : gs.face === 'left' ? -Math.PI * 0.5 : 0;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.79),
      };
      if (cs.kind) part.kind = cs.kind;
      return Object.freeze(part);
    })
  );

  const h = finish(idArg || entryId, g, ctx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.roomKit = roomKit;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

export const kineticParts = Object.freeze([]);

// Union of la08 primary + p4b legacy interactionSockets (zero lost socket IDs)
const PRIMARY_LA08_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'villa_hearth_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.75, z: 1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.75, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.75, z: 1.0 }) }),
  }),
  Object.freeze({
    id: 'veranda_lounge_seat',
    kind: 'seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 3.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 3.5938 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 3.1 }) }),
  }),
]);

const LEGACY_P4B_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 4.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 4.1875 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 4.5 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.2534, y: 0.75, z: -0.0328 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2534, y: 0.75, z: -0.7828 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2534, y: 0.75, z: -0.0328 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.5, y: 0.75, z: 1.25 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.5, y: 0.75, z: 1.875 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.5, y: 0.75, z: 1.25 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_LA08_SOCKETS, ...LEGACY_P4B_SOCKETS]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'villa_supply_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'villa_hearth_port',
      kind: 'station',
      domain: 'estate_hospitality',
      socket: 'villa_hearth_station',
      at: Object.freeze([-1.5, 0.75, 0]),
    }),
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([0, 0.75, 4.1875]),
    }),
    Object.freeze({
      id: 'primary_work_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_primary_work_station',
      at: Object.freeze([-1.2534, 0.75, -0.7828]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      accepts: Object.freeze(['goods', 'supplies']),
      slots: 12,
      at: Object.freeze([2.5, 0.75, 1.875]),
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([0, 1.4, 0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.5,12,10],"options":["plan_primary","plan_alt"]},{"id":"stair_f1_to_f2","kind":"stair","at":[1.5,0.75,0],"yaw":0,"sizeM":[4,7,2],"options":["birch_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0.75,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_birch","trim_riverstone"]},{"id":"stair_f1_to_f2_alt","kind":"stair","at":[-1.5,0.75,0],"yaw":0,"sizeM":[4,7,2],"options":["birch_stair_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_birch_salon","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.75,"hz":2.4375,"floorY":0.75,"ceiling":3.0625},{"roomId":"south_lower_veranda","floorId":0,"kind":"porch","x":0,"z":3.5938,"hx":5,"hz":0.6563,"floorY":0.75,"ceiling":3.0625},{"roomId":"second_master_rooms","floorId":1,"kind":"bedroom","x":-0.6875,"z":0,"hx":4.0625,"hz":2.4375,"floorY":4,"ceiling":2.4375},{"roomId":"south_upper_veranda","floorId":1,"kind":"balcony","x":0,"z":3.5938,"hx":5,"hz":0.6563,"floorY":4,"ceiling":2.4375},{"roomId":"north_spring_overlook","floorId":1,"kind":"balcony","x":0,"z":-3.2813,"hx":1.875,"hz":0.4063,"floorY":4,"ceiling":2.4375}],"connectors":[{"id":"door_salon_to_lower_veranda","kind":"door","from":"ground_birch_salon","to":"south_lower_veranda","points":[[0,0.75,1.8],[0,0.75,3.5]]},{"id":"stair_f1_to_f2","kind":"stair","from":"ground_birch_salon","to":"second_master_rooms"},{"id":"door_master_to_upper_veranda","kind":"door","from":"second_master_rooms","to":"south_upper_veranda","points":[[0,4,1.8],[0,4,3.5]]},{"id":"door_master_to_spring_overlook","kind":"door","from":"second_master_rooms","to":"north_spring_overlook","points":[[0,4,-1.8],[0,4,-3.25]]}],"targets":[{"id":"birch_salon_hearth","kind":"room","at":[-1.5,0.75,0]},{"id":"lower_veranda_seat","kind":"room","at":[0,0.75,3.5938]},{"id":"master_rooms_focus","kind":"room","at":[-0.6875,4,0]},{"id":"upper_veranda_view","kind":"room","at":[0,4,3.5938]},{"id":"spring_overlook_view","kind":"room","at":[0,4,-3.2813]}],"parts":[{"id":"finish_trim","roomId":"ground_birch_salon"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_birch_salon","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.75,"hz":2.4375,"floorY":0.75,"ceiling":3.0625},{"roomId":"south_lower_veranda","floorId":0,"kind":"porch","x":0,"z":3.5938,"hx":5,"hz":0.6563,"floorY":0.75,"ceiling":3.0625},{"roomId":"second_master_rooms","floorId":1,"kind":"bedroom","x":0.6875,"z":0,"hx":4.0625,"hz":2.4375,"floorY":4,"ceiling":2.4375},{"roomId":"south_upper_veranda","floorId":1,"kind":"balcony","x":0,"z":3.5938,"hx":5,"hz":0.6563,"floorY":4,"ceiling":2.4375},{"roomId":"north_spring_overlook","floorId":1,"kind":"balcony","x":0,"z":-3.2813,"hx":1.875,"hz":0.4063,"floorY":4,"ceiling":2.4375}],"connectors":[{"id":"door_salon_to_lower_veranda_alt","kind":"door","from":"ground_birch_salon","to":"south_lower_veranda","points":[[0,0.75,1.8],[0,0.75,3.5]]},{"id":"stair_f1_to_f2_alt","kind":"stair","from":"ground_birch_salon","to":"second_master_rooms"},{"id":"door_master_to_upper_veranda_alt","kind":"door","from":"second_master_rooms","to":"south_upper_veranda","points":[[0,4,1.8],[0,4,3.5]]},{"id":"door_master_to_spring_overlook_alt","kind":"door","from":"second_master_rooms","to":"north_spring_overlook","points":[[0,4,-1.8],[0,4,-3.25]]}],"targets":[{"id":"birch_salon_hearth","kind":"room","at":[1.5,0.75,0]},{"id":"lower_veranda_seat","kind":"room","at":[0,0.75,3.5938]},{"id":"master_rooms_focus","kind":"room","at":[0.6875,4,0]},{"id":"upper_veranda_view","kind":"room","at":[0,4,3.5938]},{"id":"spring_overlook_view","kind":"room","at":[0,4,-3.2813]}],"parts":[{"id":"finish_trim","roomId":"ground_birch_salon"}]},{"id":"birch_stair","kind":"stair","widthM":1.1,"points":[[-1.2,0,0],[1.2,3.25,0]]},{"id":"trim_birch","kind":"wall","material":"timber"},{"id":"trim_riverstone","kind":"wall","material":"stone"},{"id":"birch_stair_alt","kind":"stair","widthM":1.1,"points":[[1.2,0,0],[-1.2,3.25,0]]}]};

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_riverstone');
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
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
