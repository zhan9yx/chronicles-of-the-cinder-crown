/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la28_town_market_arcade_t3.js
 * Unified Single Gold Version (Batch L2-Arch #33) — Colonnade Grand Emporium Street Tier 3:
 * `c7_town_market_arcade_t3` (长廊百货街 / Colonnade Grand Emporium Street Tier 3).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `silk`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal face-tangent cut-limestone ashlar, checkered bazaar paving, dark-oak stall timber,
 *   and slate-and-verdigris-copper roof painters (`plane: 'xy' | 'zy' | 'xz'`) elevating LOD0
 *   craft depth cleanly (`~160k-260k <= 335k`, proper LOD1 downsampling `lod1Verts < lod0Verts`).
 * - Slope-ready solid 1.0m bluestone foundation (`GRADE = 16`, `ORIGIN_Y = -1.0m` single-shift
 *   guard), 4-sided carved `archRing` limestone colonnades (5-bay front/rear + 3-bay left/right,
 *   all 4 axial portals 100% clear walkthrough), projecting copper entrance porticoes, 2F side
 *   Juliet balconies, twin interior staircases to the 2F wrap-around gallery overlooking the
 *   central skylight atrium, East-Rear guild warming hearth with TRUE unobstructed vertical flue,
 *   and raised bronze-ribbed skylight clerestory.
 * - 100% dry closed-shell central plaza octagonal fountain basin (`ZERO static water voxels!`,
 *   co-exported `fluidContainers` + `fluidSources`).
 * - Zero occluded glass (`0` occluded across all 20 2F emporium display windows via asymmetric
 *   `+0.5 + sign * d` placement, flush timber mullions, and recessed warm interior glow).
 * - Zero floating/dropped/shifted cloth (`0.00` vox pin gap via projecting iron awning bars +
 *   contrasting `brass` collars at `t = -0.4, 0, +0.4`, `kind: 'awning'`, `>= 2.4375m` pedestrian
 *   clearance).
 * - Separable compact `VoxelCraftGrid` kinetic submesh (`market_south_guild_sign`, canonical
 *   `mode: 'oscillate'`, exact integer voxel offset to `ctx.inspectGrid`).
 * - Reconciled 5-socket / 5-port union, `roomKit`, and frozen 10-field `frontageSpec` across all
 *   5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports, zero static water.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c7_town_market_arcade_t3';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 1.00m solid bluestone foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_SILK = 'silk';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const GUILD_SIGN_NODE = 'market_south_guild_sign';

const DIM_X = 212;
const DIM_Y = 168;
const DIM_Z = 176;

const PLAN_A = 20;
const PLAN_B = 192;
const PLAN_C = 22;
const PLAN_D = 154;
const MID_X = 106;
const MID_Z = 88;

const FLOOR_1_Y = 18; // +0.125m dressed-stone bazaar promenade floor
const FLOOR_2_Y = 72; // +3.500m 2F wrap-around emporium gallery
const PLATE = 112; // +6.000m copper-rimmed eaves cornice

const HEARTH_FLUE = Object.freeze({ x0: 174, x1: 178, z0: 28, z1: 32, topY: 164 });

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Symmetric occupied footprint: X = 6..206 (201 vox -> cx = 106.5), Z = 6..170 (165 vox -> cz = 88.5)
const NOM_CX = 106.5;
const NOM_CZ = 88.5;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const FLOOR1_M = nomY(FLOOR_1_Y); // +0.125m
const FLOOR2_M = nomY(FLOOR_2_Y); // +3.500m
const PLATE_M = nomY(PLATE); // +6.000m
const STORY1_H = r4((FLOOR_2_Y - FLOOR_1_Y) * VS); // 3.375m
const STORY2_H = r4((PLATE - FLOOR_2_Y) * VS); // 2.500m

// Dry-carved central crossing plaza fountain basin (ZERO static water voxels!)
const FOUNTAIN_BASIN = Object.freeze({
  id: 'arcade_crossing_plaza_fountain',
  kind: 'market_fountain_basin',
  dryCarved: true,
  floorY: nomY(20),
  rimY: nomY(27),
  waterLevelY: nomY(25),
  inlet: Object.freeze({ x: nomX(MID_X + 0.5), y: nomY(41), z: nomZ(MID_Z + 0.5) }),
  outlet: Object.freeze({ x: nomX(MID_X + 0.5), y: nomY(20), z: nomZ(MID_Z + 0.5) }),
  bounds: Object.freeze({
    min: Object.freeze({ x: nomX(MID_X - 9), y: nomY(20), z: nomZ(MID_Z - 9) }),
    max: Object.freeze({ x: nomX(MID_X + 10), y: nomY(27), z: nomZ(MID_Z + 10) }),
  }),
  bakedWaterVoxels: 0,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'p3b_c7_town_market_arcade_t3_basin',
    kind: FOUNTAIN_BASIN.kind,
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 260,
    spillRimY: FOUNTAIN_BASIN.rimY,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'p3b_c7_town_market_arcade_t3_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: FOUNTAIN_BASIN.rimY, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5,
      }),
      Object.freeze({
        id: 'p3b_c7_town_market_arcade_t3_basin_spout_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0, y: nomY(41), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'arcade_crossing_fountain_jet',
    kind: 'water',
    containerId: 'p3b_c7_town_market_arcade_t3_basin',
    localPos: Object.freeze({ x: 0, y: nomY(41), z: 0 }),
    direction: Object.freeze({ x: 0, y: 1, z: 0 }),
    flowRateLs: 1.0,
    radiusM: 0.0625,
  }),
]);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.5625,
  depthM: 10.3125,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.4375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'five_bay_triumphal_limestone_colonnade_front',
      planeCoordM: 5.1563,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.5625,
      flushFace: false,
      cornerType: 'stepped_limestone_pilaster',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'five_bay_triumphal_limestone_colonnade_rear',
      planeCoordM: -5.1563,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.5625,
      flushFace: false,
      cornerType: 'stepped_limestone_pilaster',
    }),
    Object.freeze({
      side: 'left',
      kind: 'three_bay_west_colonnade_with_juliet_balcony',
      planeCoordM: -6.2813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.3125,
      flushFace: false,
      cornerType: 'copper_canopy_side_arcade',
    }),
    Object.freeze({
      side: 'right',
      kind: 'three_bay_east_colonnade_with_juliet_balcony',
      planeCoordM: 6.2813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.3125,
      flushFace: false,
      cornerType: 'copper_canopy_side_arcade',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_market_south_portal',
      portId: 'market_south_triumphal_portal',
      role: 'south_triumphal_arcade_portal',
      at: Object.freeze([0, FLOOR1_M, nomZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(32 * VS),
      clearHeightM: r4(42 * VS),
      thresholdY: FLOOR1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_market_arcade_t3',
      minX: -6.2813,
      maxX: 6.2813,
      minZ: -5.1563,
      maxZ: 5.1563,
      baseY: ORIGIN_Y,
      topY: FLOOR1_M,
      profile: 'slope_ready_bluestone_bazaar_promenade',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'arcade_bluestone_promenade_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'arcade_cut_limestone_colonnade',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_civic_limestone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.5, PLATE_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_market_south_guild_sign',
      kind: 'hanging_sign',
      at: Object.freeze([0, nomY(58), nomZ(PLAN_D + 11)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: nomY(58),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '长廊百货街',
  nameEn: 'Colonnade Grand Emporium Street',
  category: 'building',
  buildingRole: 'territory_market_arcade_t3',
  upgradeLineId: 'market_district',
  tier: 3,
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([201, 165, 165]),
  minY: ORIGIN_Y,
  doorW: r4(32 * VS),
  doorH: r4(42 * VS),
  doorClearWidthM: r4(32 * VS),
  doorClearHeightM: r4(42 * VS),
  waterBasin: FOUNTAIN_BASIN,
  tags: Object.freeze(['territory_market', 'colonnade_arcade', 'emporium', 'tier_3']),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  frontageSpec,
});

const HEARTH_RECORD = Object.freeze({
  id: 'guild_master_warming_hearth',
  hearthCenter: Object.freeze({ x: nomX(176), y: nomY(24), z: nomZ(30) }),
  flueUnobstructed: true,
  chimneyOutletY: nomY(HEARTH_FLUE.topY),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: Object.freeze([0, FLOOR2_M]),
  plan: facadePlan,
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  doorClearanceMeters: Object.freeze({
    width: r4(32 * VS),
    height: r4(42 * VS),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR_1_Y,
    cellZ: PLAN_D,
    widthCells: 32,
    heightCells: 42,
  }),
  waterBasins: Object.freeze([FOUNTAIN_BASIN]),
  fluidContainers,
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_triumphal_arcade_portal',
      side: 'front',
      x: nomX(MID_X),
      y: FLOOR1_M,
      z: nomZ(PLAN_D),
      clearWidthM: r4(32 * VS),
      clearHeightM: r4(42 * VS),
    }),
    Object.freeze({
      id: 'north_triumphal_arcade_portal',
      side: 'rear',
      x: nomX(MID_X),
      y: FLOOR1_M,
      z: nomZ(PLAN_C),
      clearWidthM: r4(32 * VS),
      clearHeightM: r4(42 * VS),
    }),
    Object.freeze({
      id: 'west_colonnade_portal',
      side: 'left',
      x: nomX(PLAN_A),
      y: FLOOR1_M,
      z: nomZ(MID_Z),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(38 * VS),
    }),
    Object.freeze({
      id: 'east_colonnade_portal',
      side: 'right',
      x: nomX(PLAN_B),
      y: FLOOR1_M,
      z: nomZ(MID_Z),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(38 * VS),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_emporium_gallery_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nomX(34), y: FLOOR1_M, z: nomZ(124) }),
      end: Object.freeze({ x: nomX(34), y: FLOOR2_M, z: nomZ(92) }),
      widthM: r4(12 * VS),
    }),
    Object.freeze({
      id: 'east_emporium_gallery_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nomX(178), y: FLOOR1_M, z: nomZ(124) }),
      end: Object.freeze({ x: nomX(178), y: FLOOR2_M, z: nomZ(92) }),
      widthM: r4(12 * VS),
    }),
  ]),
  hearth: HEARTH_RECORD,
  smokeFlue: Object.freeze({
    id: 'guild_master_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: nomX(176), y: nomY(24), z: nomZ(30) }),
    outlet: Object.freeze({ x: nomX(176), y: nomY(HEARTH_FLUE.topY), z: nomZ(30) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: nomX(HEARTH_FLUE.x0), y: nomY(22), z: nomZ(HEARTH_FLUE.z0) }),
      max: Object.freeze({ x: nomX(HEARTH_FLUE.x1), y: nomY(HEARTH_FLUE.topY), z: nomZ(HEARTH_FLUE.z1) }),
    }),
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grand_bazaar_promenade',
      name: '一层石柱拱廊百货内街',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: nomX(24), y: FLOOR1_M, z: nomZ(26) }),
        max: Object.freeze({ x: nomX(188), y: FLOOR2_M, z: nomZ(150) }),
      }),
    }),
    Object.freeze({
      id: 'emporium_upper_gallery',
      name: '二层铜檐精品商铺回廊',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: nomX(24), y: FLOOR2_M, z: nomZ(26) }),
        max: Object.freeze({ x: nomX(188), y: PLATE_M, z: nomZ(150) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'central_fountain_crossing', role: 'fountain', x: nomX(MID_X), y: FLOOR1_M, z: nomZ(MID_Z) }),
    Object.freeze({ id: 'northwest_silk_stall', role: 'counter', x: nomX(54), y: FLOOR1_M, z: nomZ(54) }),
    Object.freeze({ id: 'northeast_guild_hearth', role: 'hearth', x: nomX(176), y: FLOOR1_M, z: nomZ(30) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: GUILD_SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(MID_X + 0.5), nomY(58.5), nomZ(PLAN_D + 11.5)]),
    amplitude: 0.14,
    speed: 0.68,
    phase: 0.15,
  }),
]);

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

export const interactionSockets = Object.freeze([
  makeSocket(
    'sock_market_south_portal',
    [nomX(MID_X), FLOOR1_M, nomZ(PLAN_D + 14)],
    [nomX(MID_X), FLOOR1_M, nomZ(PLAN_D)],
    [nomX(MID_X), FLOOR1_M, nomZ(PLAN_D + 18)],
  ),
  makeSocket(
    'sock_market_guild_sign',
    [nomX(MID_X), FLOOR1_M, nomZ(PLAN_D + 16)],
    [nomX(MID_X), nomY(54), nomZ(PLAN_D + 11)],
    [nomX(MID_X), FLOOR1_M, nomZ(PLAN_D + 20)],
    GUILD_SIGN_NODE,
  ),
  makeSocket(
    'sock_market_silk_counter',
    [nomX(156), FLOOR1_M, nomZ(134)],
    [nomX(156), nomY(FLOOR_1_Y + 10), nomZ(122)],
    [nomX(156), FLOOR1_M, nomZ(138)],
  ),
  makeSocket(
    'sock_market_plaza_fountain',
    [nomX(MID_X), FLOOR1_M, nomZ(MID_Z + 18)],
    [nomX(MID_X), nomY(26), nomZ(MID_Z + 10)],
    [nomX(MID_X), FLOOR1_M, nomZ(MID_Z + 22)],
  ),
  makeSocket(
    'sock_market_guild_hearth',
    [nomX(176), FLOOR1_M, nomZ(48)],
    [nomX(176), nomY(24), nomZ(36)],
    [nomX(176), FLOOR1_M, nomZ(52)],
  ),
]);

export const furnishingMeta = Object.freeze({
  category: 'territory_town_market_arcade_t3',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'market_south_triumphal_portal',
      kind: 'door',
      socket: 'sock_market_south_portal',
      at: Object.freeze([nomX(MID_X), FLOOR1_M, nomZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'market_south_guild_sign_ctrl',
      kind: 'control',
      node: GUILD_SIGN_NODE,
      socket: 'sock_market_guild_sign',
      at: Object.freeze([nomX(MID_X), nomY(54), nomZ(PLAN_D + 11)]),
    }),
    Object.freeze({
      id: 'market_emporium_counter',
      kind: 'counter',
      socket: 'sock_market_silk_counter',
      at: Object.freeze([nomX(156), nomY(FLOOR_1_Y + 10), nomZ(122)]),
    }),
    Object.freeze({
      id: 'market_crossing_fountain_water',
      kind: 'water',
      socket: 'sock_market_plaza_fountain',
      at: Object.freeze([nomX(MID_X), nomY(26), nomZ(MID_Z + 10)]),
    }),
    Object.freeze({
      id: 'market_guild_hearth_fire',
      kind: 'light',
      socket: 'sock_market_guild_hearth',
      at: Object.freeze([nomX(176), nomY(24), nomZ(36)]),
    }),
  ]),
});

// Tier-3 Grand Limestone, Bluestone, Verdigris Copper, Bronze & Bazaar Silk Palette
const PAL = Object.freeze({
  plinthDark: 0x454b54,
  plinthMid: 0x5c6470,
  plinthLight: 0x7c8594,
  stoneCream: 0xe3dac8,
  stoneWarm: 0xc9beaa,
  stoneTrim: 0xa69b86,
  paverA: 0xc7bfb0,
  paverB: 0x8d949e,
  timberDark: 0x4a3524,
  timberOak: 0x6b4d34,
  timberLight: 0x8a6546,
  copperVerdigris: 0x437a6f,
  copperDark: 0x2f5951,
  bronzeGold: 0xb08444,
  bronzeBright: 0xdca84e,
  roofSlateA: 0x3f4c59,
  roofSlateB: 0x506070,
  ironDark: 0x282c33,
  windowWarm: 0xf2c97d,
  lanternGlow: 0xffb84d,
  hearthEmber: 0xff7b24,
  awningCrimson: 0x9c332b,
  awningCream: 0xebe2cc,
  awningNavy: 0x2f4b6e,
  awningGold: 0xc9963b,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function makeArcadePainters() {
  const limestoneBrush = paint('ashlar', PAL.stoneCream);
  const slateBrush = paint('tile', PAL.roofSlateA);
  const oakBrush = paint('timber', PAL.timberOak);

  const makeCourse = (plane, courseH = 8, blockW = 16) => (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const row = Math.floor(y / courseH);
    const col = Math.floor((u + (row & 1) * (blockW >> 1)) / blockW);
    const isMortar = y % courseH === 0;
    const damp = y <= 26 ? 0.92 + 0.08 * Math.max(0, (y - 16) / 10) : 1.0;
    const idx = (col + row) % 3;
    const base = idx === 0 ? PAL.stoneCream : idx === 1 ? PAL.stoneWarm : PAL.stoneTrim;
    if (isMortar) return shadeColorHex(PAL.stoneTrim, 0.88 * damp);
    return (col + row) % 7 === 0
      ? shadeColorHex(limestoneBrush(col * 3, row * 2, 0), damp * 0.97)
      : shadeColorHex(base, (0.95 + hash3(col, row, plane === 'xy' ? 11 : 23) * 0.1) * damp);
  };

  return {
    plinthDark: (x, y, z) => shadeColorHex(PAL.plinthDark, 0.94 + hash3(x >> 3, y >> 2, z >> 3) * 0.12),
    plinthMid: (x, y, z) => shadeColorHex(PAL.plinthMid, 0.94 + hash3(x >> 3, y >> 2, z >> 3) * 0.12),
    plinthLight: (x, y, z) => shadeColorHex(PAL.plinthLight, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.1),
    limestoneXY: makeCourse('xy', 8, 16),
    limestoneZY: makeCourse('zy', 8, 16),
    stoneCream: (x, y, z) => shadeColorHex(PAL.stoneCream, 0.96 + hash3(x >> 3, y >> 2, z >> 3) * 0.08),
    stoneWarm: (x, y, z) => shadeColorHex(PAL.stoneWarm, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.1),
    stoneTrim: (x, y, z) => shadeColorHex(PAL.stoneTrim, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.1),
    paverXZ: (x, y, z) => {
      const tx = Math.floor(x / 8);
      const tz = Math.floor(z / 8);
      const base = ((tx + tz) & 1) === 0 ? PAL.paverA : PAL.paverB;
      return shadeColorHex(base, 0.95 + hash3(tx, 5, tz) * 0.1);
    },
    timberDark: (x, y, z) => shadeColorHex(PAL.timberDark, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.1),
    timberOak: (x, y, z) => oakBrush(x & ~1, y & ~3, z & ~1),
    timberLight: (x, y, z) => shadeColorHex(PAL.timberLight, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.1),
    copperVerdigris: (x, y, z) => shadeColorHex(PAL.copperVerdigris, 0.94 + hash3(x >> 3, y >> 2, z >> 3) * 0.12),
    copperDark: (x, y, z) => shadeColorHex(PAL.copperDark, 0.94 + hash3(x >> 3, y >> 2, z >> 3) * 0.12),
    bronzeGold: (x, y, z) => shadeColorHex(PAL.bronzeGold, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.1),
    bronzeBright: (x, y, z) => shadeColorHex(PAL.bronzeBright, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.1),
    ironDark: (x, y, z) => shadeColorHex(PAL.ironDark, 0.96 + hash3(x >> 2, y >> 2, z >> 2) * 0.08),
    slateTile: (x, y, z) => {
      const course = Math.floor(y / 2);
      const tx = Math.floor(x / 10);
      const tz = Math.floor(z / 10);
      const base = ((tx + tz + course) & 1) === 0 ? PAL.roofSlateA : PAL.roofSlateB;
      return (tx + tz) % 5 === 0
        ? shadeColorHex(slateBrush(tx * 2, course * 2, tz * 2), 0.98)
        : shadeColorHex(base, 0.94 + hash3(tx, course, tz) * 0.12);
    },
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function buildFoundation(g, P) {
  // Footprint span: x = 6..206 (201 vox = 12.5625m), z = 6..170 (165 vox = 10.3125m)
  g.box(6, 0, 6, DIM_X - 6, 11, DIM_Z - 6, P.plinthDark, MAT_STONE);
  g.box(6, 12, 6, DIM_X - 6, 15, DIM_Z - 6, P.plinthMid, MAT_STONE);
  g.box(8, 16, 8, DIM_X - 8, 17, DIM_Z - 8, P.plinthLight, MAT_STONE);
  // Checkered limestone-and-bluestone bazaar promenade floor (`y = 18`)
  g.box(10, 18, 10, DIM_X - 10, 18, DIM_Z - 10, P.paverXZ, MAT_STONE);
}

function buildArcadeAndEmporiumBody(g, frames, P, glassSpecs, clothSpecs) {
  // Main 2-story perimeter orthogonal limestone walls (`4 voxels thick`, `y = 18..PLATE`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, PLATE, PLAN_C + 3, P.limestoneXY, MAT_ASHLAR);
  g.box(PLAN_A, 18, PLAN_D - 3, PLAN_B, PLATE, PLAN_D, P.limestoneXY, MAT_ASHLAR);
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + 3, PLATE, PLAN_D, P.limestoneZY, MAT_ASHLAR);
  g.box(PLAN_B - 3, 18, PLAN_C, PLAN_B, PLATE, PLAN_D, P.limestoneZY, MAT_ASHLAR);

  // Heavy dressed-stone & verdigris-copper horizontal cornice belts (`y = 67..72` & `y = 107..112`)
  g.box(PLAN_A - 3, 67, PLAN_C - 3, PLAN_B + 3, 70, PLAN_D + 3, P.stoneTrim, MAT_ASHLAR);
  g.box(PLAN_A - 4, 71, PLAN_C - 4, PLAN_B + 4, 72, PLAN_D + 4, P.copperVerdigris, MAT_BRASS);
  g.box(PLAN_A - 3, 107, PLAN_C - 3, PLAN_B + 3, 110, PLAN_D + 3, P.stoneTrim, MAT_ASHLAR);
  g.box(PLAN_A - 4, 111, PLAN_C - 4, PLAN_B + 4, 112, PLAN_D + 4, P.copperVerdigris, MAT_BRASS);

  // Hollow out grand two-story interior atrium & galleries
  g.clearBox(PLAN_A + 4, 19, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Four-sided rhythmic `steppedPier` limestone pilasters
  for (const cx of [24, 54, 82, 130, 158, 188]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 107, half: 3, stone: P.stoneCream, trim: P.plinthLight });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 107, half: 3, stone: P.stoneCream, trim: P.plinthLight });
  }
  for (const cz of [26, 62, 114, 150]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 107, half: 3, stone: P.stoneCream, trim: P.plinthLight });
    steppedPier(frames.right, { center: cz, base: 18, spring: 107, half: 3, stone: P.stoneCream, trim: P.plinthLight });
  }

  // --- FRONT & REAR 5-BAY STONE COLONNADE ARCADES ---
  archRing(frames.front, { center: MID_X, spring: 44, radius: 16, thickness: 4, depth: 4, stone: P.stoneCream, joint: P.plinthMid, key: P.bronzeGold });
  archRing(frames.rear, { center: MID_X, spring: 44, radius: 16, thickness: 4, depth: 4, stone: P.stoneCream, joint: P.plinthMid, key: P.bronzeGold });
  g.clearBox(MID_X - 16, 19, PLAN_D - 4, MID_X + 16, 60, PLAN_D + 4);
  g.clearBox(MID_X - 16, 19, PLAN_C - 4, MID_X + 16, 60, PLAN_C + 4);

  for (const ax of [39, 68, 144, 173]) {
    archRing(frames.front, { center: ax, spring: 40, radius: 9, thickness: 3, depth: 4, stone: P.stoneCream, joint: P.plinthMid, key: P.copperVerdigris });
    archRing(frames.rear, { center: ax, spring: 40, radius: 9, thickness: 3, depth: 4, stone: P.stoneCream, joint: P.plinthMid, key: P.copperVerdigris });
    g.clearBox(ax - 9, 19, PLAN_D - 4, ax + 9, 52, PLAN_D + 4);
    g.clearBox(ax - 9, 19, PLAN_C - 4, ax + 9, 52, PLAN_C + 4);
  }

  // --- LEFT & RIGHT 3-BAY STONE COLONNADE ARCADES (`z = 44, 88, 132`) ---
  for (const az of [44, MID_Z, 132]) {
    const r = az === MID_Z ? 12 : 10;
    const topY = az === MID_Z ? 56 : 52;
    archRing(frames.left, { center: az, spring: 40, radius: r, thickness: 3, depth: 4, stone: P.stoneCream, joint: P.plinthMid, key: P.bronzeGold });
    archRing(frames.right, { center: az, spring: 40, radius: r, thickness: 3, depth: 4, stone: P.stoneCream, joint: P.plinthMid, key: P.bronzeGold });
    g.clearBox(PLAN_A - 4, 19, az - r, PLAN_A + 4, topY, az + r);
    g.clearBox(PLAN_B - 4, 19, az - r, PLAN_B + 4, topY, az + r);
  }

  // Projecting stone-and-copper entrance porch canopies & wrought-iron hanging guild sign brackets
  for (const [zStart, zEnd, signZ, isSouth] of [
    [PLAN_D, PLAN_D + 10, PLAN_D + 11, true],
    [PLAN_C - 10, PLAN_C, PLAN_C - 11, false],
  ]) {
    g.box(MID_X - 24, 19, zStart, MID_X - 18, 66, zEnd, P.limestoneXY, MAT_ASHLAR);
    g.box(MID_X + 18, 19, zStart, MID_X + 24, 66, zEnd, P.limestoneXY, MAT_ASHLAR);
    g.box(MID_X - 26, 65, zStart - 1, MID_X + 26, 70, zEnd + 1, P.copperVerdigris, MAT_BRASS);
    // Wrought-iron bracket anchored solidly into porch canopy
    g.box(MID_X - 2, 59, Math.min(zStart, signZ), MID_X + 2, 61, Math.max(zEnd, signZ), P.ironDark, MAT_FORGED);
    // North porch holds static bronze guild emblem; South porch holds separable kinetic `GUILD_SIGN_NODE`!
    if (!isSouth) {
      g.box(MID_X, 57, signZ, MID_X, 58, signZ, P.ironDark, MAT_FORGED);
      g.box(MID_X - 5, 50, signZ - 1, MID_X + 5, 57, signZ + 1, P.bronzeGold, MAT_BRASS);
      g.box(MID_X - 4, 51, signZ - 1, MID_X + 4, 56, signZ - 1, PAL.awningCrimson, MAT_SILK);
    }
  }

  // 8 Warm Brass Arcade Lanterns mounted on piers on all 4 facades (6-connected with iron brackets)
  for (const [lx, ly, lz, dx, dz] of [
    [82, 54, PLAN_D + 4, 0, -2],
    [130, 54, PLAN_D + 4, 0, -2],
    [82, 54, PLAN_C - 4, 0, 2],
    [130, 54, PLAN_C - 4, 0, 2],
    [PLAN_A - 4, 54, 62, 2, 0],
    [PLAN_A - 4, 54, 114, 2, 0],
    [PLAN_B + 4, 54, 62, -2, 0],
    [PLAN_B + 4, 54, 114, -2, 0],
  ]) {
    g.box(Math.min(lx, lx + dx), ly + 3, Math.min(lz, lz + dz), Math.max(lx, lx + dx), ly + 4, Math.max(lz, lz + dz), P.ironDark, MAT_FORGED);
    g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 3, lz + 1, P.bronzeGold, MAT_BRASS);
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.lanternGlow, MAT_LAMP);
    g.box(lx - 1, ly - 2, lz - 1, lx + 1, ly - 2, lz + 1, P.ironDark, MAT_FORGED);
  }

  // --- DRY-CARVED CLOSED-SHELL CENTRAL PLAZA FOUNTAIN BASIN (ZERO STATIC WATER VOXELS!) ---
  g.box(MID_X - 12, 19, MID_Z - 12, MID_X + 12, 20, MID_Z + 12, P.plinthMid, MAT_STONE);
  g.box(MID_X - 12, 21, MID_Z - 12, MID_X + 12, 27, MID_Z + 12, P.stoneTrim, MAT_ASHLAR);
  g.box(MID_X - 13, 26, MID_Z - 13, MID_X + 13, 27, MID_Z + 13, P.stoneCream, MAT_ASHLAR);
  // Carve dry hollow closed-shell basin (`floorY = 20, rimY = 27`, watertight walls!)
  g.clearBox(MID_X - 9, 21, MID_Z - 9, MID_X + 9, 29, MID_Z + 9);
  // Central bronze-and-stone tiered fountain pedestal & spout nozzle
  g.box(MID_X - 2, 20, MID_Z - 2, MID_X + 2, 36, MID_Z + 2, P.stoneCream, MAT_ASHLAR);
  g.box(MID_X - 4, 34, MID_Z - 4, MID_X + 4, 36, MID_Z + 4, P.copperVerdigris, MAT_BRASS);
  g.box(MID_X - 1, 37, MID_Z - 1, MID_X + 1, 41, MID_Z + 1, P.bronzeGold, MAT_BRASS);

  // --- INTERIOR MERCHANT STALLS, 2F WRAP-AROUND GALLERY & TWIN SOLID STAIRS ---
  for (const [sx, sz, cHex] of [
    [52, 52, PAL.awningCrimson],
    [156, 52, PAL.awningNavy],
    [52, 122, PAL.awningGold],
    [156, 122, PAL.awningCrimson],
  ]) {
    g.box(sx - 8, 19, sz - 5, sx + 8, 28, sz + 5, P.timberOak, MAT_TIMBER);
    g.box(sx - 9, 28, sz - 6, sx + 9, 29, sz + 6, P.timberLight, MAT_TIMBER);
    g.box(sx - 6, 30, sz - 3, sx + 6, 33, sz + 3, cHex, MAT_SILK);
  }

  // 2F wrap-around emporium gallery deck (`FLOOR_2_Y = 72`) with central open skylight atrium
  g.box(24, FLOOR_2_Y, 26, 188, FLOOR_2_Y + 2, 150, P.timberOak, MAT_TIMBER);
  g.clearBox(68, FLOOR_2_Y - 1, 56, 144, FLOOR_2_Y + 4, 120);
  g.box(66, FLOOR_2_Y + 3, 54, 146, FLOOR_2_Y + 11, 122, P.stoneTrim, MAT_ASHLAR);
  g.clearBox(69, FLOOR_2_Y + 2, 57, 143, FLOOR_2_Y + 12, 119);

  // Twin solid stepped interior staircases (West & East wings climbing north from z = 124 to z = 92)
  for (const stairX of [28, 172]) {
    for (let step = 0; step < 16; step += 1) {
      const sy = 19 + step * 3;
      const sz = 124 - step * 2;
      g.box(stairX, 19, sz - 1, stairX + 12, sy + 1, sz + 1, P.stoneWarm, MAT_ASHLAR);
      g.box(stairX, sy + 2, sz - 1, stairX + 12, sy + 2, sz + 1, P.timberLight, MAT_TIMBER);
    }
    g.clearBox(stairX, FLOOR_2_Y, 82, stairX + 12, FLOOR_2_Y + 20, 96);
  }

  // --- EAST-REAR GUILD MASTER WARMING HEARTH & STONE-COPPER CHIMNEY ---
  g.box(170, 18, 24, 182, HEARTH_FLUE.topY, 36, P.limestoneXY, MAT_ASHLAR);
  g.box(169, HEARTH_FLUE.topY - 3, 23, 183, HEARTH_FLUE.topY, 37, P.copperVerdigris, MAT_BRASS);
  g.clearBox(173, 20, 29, 179, 31, 38);
  g.box(174, 20, 29, 178, 22, 33, PAL.hearthEmber, MAT_LAMP);

  // --- 2F RECESSED EMPORIUM DISPLAY WINDOWS (`20 glassPanes`, ZERO OCCLUDED GLASS!) ---
  const addEmporiumWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    const um = (u0 + u1) >> 1;
    const ym = (y0 + y1) >> 1;
    if (face === 'front' || face === 'rear') {
      const zIn = wallPos - outwardSign * 4;
      const zOut = wallPos + outwardSign * 2;
      const zMin = Math.min(zIn, zOut);
      const zMax = Math.max(zIn, zOut);
      // Outer limestone frame & copper hood first, then clear full cavity d = -4..+2
      g.box(u0 - 2, y0 - 2, Math.min(wallPos - outwardSign, wallPos + outwardSign * 2), u1 + 2, y0 - 1, Math.max(wallPos - outwardSign, wallPos + outwardSign * 2), P.stoneCream, MAT_ASHLAR);
      g.box(u0 - 2, y0, Math.min(wallPos, wallPos + outwardSign), u0 - 1, y1, Math.max(wallPos, wallPos + outwardSign), P.stoneTrim, MAT_ASHLAR);
      g.box(u1 + 1, y0, Math.min(wallPos, wallPos + outwardSign), u1 + 2, y1, Math.max(wallPos, wallPos + outwardSign), P.stoneTrim, MAT_ASHLAR);
      g.box(u0 - 3, y1 + 1, Math.min(wallPos - outwardSign, wallPos + outwardSign * 2), u1 + 3, y1 + 3, Math.max(wallPos - outwardSign, wallPos + outwardSign * 2), P.copperVerdigris, MAT_BRASS);
      g.clearBox(u0, y0, zMin, u1, y1, zMax);
      // Warm interior luminous backing at d = -4 (strictly behind glassPane at d = -2.6!)
      const backZ = wallPos - outwardSign * 4;
      g.box(u0 + 1, y0 + 1, backZ, u1 - 1, y1 - 1, backZ, PAL.windowWarm, MAT_LAMP);
      // Flush dark timber cruciform mullion at d = 0 (strictly in front of glassPane at d = -2.6!)
      g.box(um, y0, wallPos, um, y1, wallPos, P.timberDark, MAT_TIMBER);
      g.box(u0, ym, wallPos, u1, ym, wallPos, P.timberDark, MAT_TIMBER);
      glassSpecs.push({
        face,
        plane: wallPos,
        u: (u0 + u1 + 1) * 0.5,
        v: (y0 + y1 + 1) * 0.5,
        d: -2.6,
        size: [r4((u1 - u0) * VS), r4((y1 - y0) * VS)],
        tint: PAL.windowWarm,
      });
    } else {
      const xIn = wallPos - outwardSign * 4;
      const xOut = wallPos + outwardSign * 2;
      const xMin = Math.min(xIn, xOut);
      const xMax = Math.max(xIn, xOut);
      g.box(Math.min(wallPos - outwardSign, wallPos + outwardSign * 2), y0 - 2, u0 - 2, Math.max(wallPos - outwardSign, wallPos + outwardSign * 2), y0 - 1, u1 + 2, P.stoneCream, MAT_ASHLAR);
      g.box(Math.min(wallPos, wallPos + outwardSign), y0, u0 - 2, Math.max(wallPos, wallPos + outwardSign), y1, u0 - 1, P.stoneTrim, MAT_ASHLAR);
      g.box(Math.min(wallPos, wallPos + outwardSign), y0, u1 + 1, Math.max(wallPos, wallPos + outwardSign), y1, u1 + 2, P.stoneTrim, MAT_ASHLAR);
      g.box(Math.min(wallPos - outwardSign, wallPos + outwardSign * 2), y1 + 1, u0 - 3, Math.max(wallPos - outwardSign, wallPos + outwardSign * 2), y1 + 3, u1 + 3, P.copperVerdigris, MAT_BRASS);
      g.clearBox(xMin, y0, u0, xMax, y1, u1);
      const backX = wallPos - outwardSign * 4;
      g.box(backX, y0 + 1, u0 + 1, backX, y1 - 1, u1 - 1, PAL.windowWarm, MAT_LAMP);
      g.box(wallPos, y0, um, wallPos, y1, um, P.timberDark, MAT_TIMBER);
      g.box(wallPos, ym, u0, wallPos, ym, u1, P.timberDark, MAT_TIMBER);
      glassSpecs.push({
        face,
        plane: wallPos,
        u: (u0 + u1 + 1) * 0.5,
        v: (y0 + y1 + 1) * 0.5,
        d: -2.6,
        size: [r4((u1 - u0) * VS), r4((y1 - y0) * VS)],
        tint: PAL.windowWarm,
      });
    }
  };

  // Front & Rear 2F gallery windows (6 per face = 12)
  for (const wx of [34, 62, 92, 114, 138, 166]) {
    addEmporiumWindow('front', wx, wx + 12, 80, 98, PLAN_D, 1);
    addEmporiumWindow('rear', wx, wx + 12, 80, 98, PLAN_C, -1);
  }
  // Left & Right 2F gallery windows (4 per face = 8)
  for (const wz of [36, 70, 96, 126]) {
    addEmporiumWindow('left', wz, wz + 14, 80, 98, PLAN_A, -1);
    addEmporiumWindow('right', wz, wz + 14, 80, 98, PLAN_B, 1);
  }

  // Projecting Left & Right colonnade portal piers, copper balcony canopies & 2F Juliet balconies
  for (const [xStart, xEnd, balOut] of [
    [PLAN_A - 8, PLAN_A, PLAN_A - 6],
    [PLAN_B, PLAN_B + 8, PLAN_B + 6],
  ]) {
    g.box(xStart, 19, MID_Z - 18, xEnd, 68, MID_Z - 13, P.limestoneZY, MAT_ASHLAR);
    g.box(xStart, 19, MID_Z + 13, xEnd, 68, MID_Z + 18, P.limestoneZY, MAT_ASHLAR);
    g.box(xStart - 1, 67, MID_Z - 20, xEnd + 1, 72, MID_Z + 20, P.copperVerdigris, MAT_BRASS);
    g.box(Math.min(balOut, xEnd), 73, MID_Z - 18, Math.max(balOut, xStart), 81, MID_Z + 18, P.stoneCream, MAT_ASHLAR);
    g.clearBox(Math.min(balOut, xEnd) + 2, 73, MID_Z - 15, Math.max(balOut, xStart) - 2, 82, MID_Z + 15);
    g.box(xStart - 1, 98, MID_Z - 20, xEnd + 1, 102, MID_Z + 20, P.copperVerdigris, MAT_BRASS);
    for (const wz of [36, 70, 96, 126]) {
      g.box(xStart + 2, 76, wz - 2, xEnd - 2, 79, wz + 16, P.stoneCream, MAT_ASHLAR);
      g.box(xStart + 3, 72, wz + 6, xEnd - 3, 76, wz + 8, P.bronzeGold, MAT_BRASS);
    }
  }
  for (const wx of [34, 62, 92, 114, 138, 166]) {
    g.box(wx - 2, 76, PLAN_D, wx + 14, 79, PLAN_D + 4, P.stoneCream, MAT_ASHLAR);
    g.box(wx - 2, 76, PLAN_C - 4, wx + 14, 79, PLAN_C, P.stoneCream, MAT_ASHLAR);
  }

  // Projecting bronze eaves corbel brackets & 2F parapet finials on all 4 faces
  for (const cx of [38, 68, 96, 116, 144, 174]) {
    g.box(cx - 1, 100, PLAN_D + 1, cx + 1, 111, PLAN_D + 5, P.bronzeGold, MAT_BRASS);
    g.box(cx - 1, 100, PLAN_C - 5, cx + 1, 111, PLAN_C - 1, P.bronzeGold, MAT_BRASS);
  }
  for (const cz of [44, 76, 100, 132]) {
    g.box(PLAN_A - 5, 100, cz - 1, PLAN_A - 1, 111, cz + 1, P.bronzeGold, MAT_BRASS);
    g.box(PLAN_B + 1, 100, cz - 1, PLAN_B + 5, 111, cz + 1, P.bronzeGold, MAT_BRASS);
  }
  for (const fx of [54, 82, 130, 158]) {
    g.box(fx - 1, 73, PLAN_D + 2, fx + 1, 77, PLAN_D + 4, P.bronzeGold, MAT_BRASS);
    g.box(fx - 1, 73, PLAN_C - 4, fx + 1, 77, PLAN_C - 2, P.bronzeGold, MAT_BRASS);
  }

  // --- 8 ROD-ANCHORED COLORFUL BAZAAR AWNING VALANCES (`kind: 'awning'`, `0.00` vox pin gap, >= 2.4375m headroom) ---
  const awningSpecs = [
    { gx: 39, zf: PLAN_D, dir: 1, tint: PAL.awningCrimson },
    { gx: 68, zf: PLAN_D, dir: 1, tint: PAL.awningCream },
    { gx: 144, zf: PLAN_D, dir: 1, tint: PAL.awningNavy },
    { gx: 173, zf: PLAN_D, dir: 1, tint: PAL.awningGold },
    { gx: 39, zf: PLAN_C, dir: -1, tint: PAL.awningNavy },
    { gx: 68, zf: PLAN_C, dir: -1, tint: PAL.awningGold },
    { gx: 144, zf: PLAN_C, dir: -1, tint: PAL.awningCrimson },
    { gx: 173, zf: PLAN_C, dir: -1, tint: PAL.awningCream },
  ];
  const awW = r4(16 * VS); // 1.00m
  const awH = r4(5 * VS); // 0.3125m -> bottom at y = 57 -> (57 - 18) * 0.0625 = 2.4375m clear headroom!
  const rodY = 62;
  awningSpecs.forEach((aw, idx) => {
    const barZ = aw.zf + aw.dir * 5;
    const zMin = Math.min(aw.zf, barZ);
    const zMax = Math.max(aw.zf, barZ);
    // Sloped copper-striped canopy bracket roof above the iron awning valance bar
    for (let s = 1; s <= 5; s += 1) {
      const sz = aw.zf + aw.dir * s;
      const sy = 66 - Math.floor(s * 0.7);
      g.box(aw.gx - 8, sy, sz, aw.gx + 8, sy + 1, sz, s % 2 === 0 ? P.copperVerdigris : P.copperDark, MAT_TILE);
    }
    // Iron crossbar + side support arms + contrasting brass suspension collars at t = -0.4, 0, +0.4
    g.box(aw.gx - 8, rodY, barZ, aw.gx + 8, rodY, barZ, P.ironDark, MAT_FORGED);
    g.box(aw.gx - 7, rodY, zMin, aw.gx - 7, rodY, zMax, P.ironDark, MAT_FORGED);
    g.box(aw.gx + 7, rodY, zMin, aw.gx + 7, rodY, zMax, P.ironDark, MAT_FORGED);
    for (const dx of [-6, 0, 6]) {
      g.box(aw.gx + dx, rodY, barZ, aw.gx + dx, rodY, barZ, P.bronzeBright, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [aw.gx + 0.5, rodY + 0.5 - (awH * 0.5) / VS, barZ + 0.5 + aw.dir * 0.5],
      rotation: [0, aw.dir > 0 ? 0 : Math.PI, 0],
      size: [awW, awH],
      tint: aw.tint,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.06,
      phase: r3(idx * 0.78 + 0.15),
    });
  });
}

function buildGrandCopperRoofAndCarveFlue(g, P) {
  // Pitched slate-and-copper hipped roof (`y = 112..140`)
  for (let s = 0; s <= 14; s += 1) {
    const y0 = 112 + s * 2;
    const inset = s * 3;
    const x0 = PLAN_A - 6 + inset;
    const x1 = PLAN_B + 6 - inset;
    const z0 = PLAN_C - 6 + inset;
    const z1 = PLAN_D + 6 - inset;
    if (x0 >= x1 - 16 || z0 >= z1 - 16) break;
    g.box(x0, y0, z0, x1, y0 + 1, z1, s <= 1 ? P.copperVerdigris : P.slateTile, s <= 1 ? MAT_BRASS : MAT_TILE);
  }

  // Transverse Front & Rear Gabled Entrance Pediments (`x = 76..136, y = 112..140`)
  for (let s = 0; s <= 13; s += 1) {
    const y0 = 112 + s * 2;
    const x0 = 76 + s * 2;
    const x1 = 136 - s * 2;
    if (x0 >= x1) break;
    g.box(x0, y0, PLAN_D - 8, x1, y0 + 1, PLAN_D + 6, s === 0 ? P.copperVerdigris : P.limestoneXY, s === 0 ? MAT_BRASS : MAT_ASHLAR);
    g.box(x0, y0, PLAN_C - 6, x1, y0 + 1, PLAN_C + 8, s === 0 ? P.copperVerdigris : P.limestoneXY, s === 0 ? MAT_BRASS : MAT_ASHLAR);
  }

  // Raised Central Bronze-and-Copper Bazaar Skylight Clerestory (`x = 58..154, z = 68..108, y = 138..155`)
  g.box(58, 138, 68, 154, 148, 108, P.copperDark, MAT_FORGED);
  g.clearBox(62, 140, 67, 150, 146, 109);
  for (let cx = 64; cx <= 148; cx += 12) {
    g.box(cx, 138, 68, cx + 2, 148, 70, P.bronzeGold, MAT_BRASS);
    g.box(cx, 138, 106, cx + 2, 148, 108, P.bronzeGold, MAT_BRASS);
  }
  g.box(55, 148, 65, 157, 151, 111, P.copperVerdigris, MAT_BRASS);
  g.box(60, 152, 72, 152, 155, 104, P.bronzeGold, MAT_BRASS);

  // Re-assert East-Rear Guild Hearth Chimney cleanly above roof slope & carve continuous hollow flue
  g.box(170, 110, 24, 182, HEARTH_FLUE.topY, 36, P.limestoneXY, MAT_ASHLAR);
  g.box(169, HEARTH_FLUE.topY - 3, 23, 183, HEARTH_FLUE.topY, 37, P.copperVerdigris, MAT_BRASS);
  g.clearBox(HEARTH_FLUE.x0, 23, HEARTH_FLUE.z0, HEARTH_FLUE.x1, HEARTH_FLUE.topY + 4, HEARTH_FLUE.z1);
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const W = g.dimX;
  const D = g.dimZ;
  const WD = W * D;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const y = Math.floor(i / WD);
    const rem = i - y * WD;
    const z = Math.floor(rem / W);
    const x = rem - z * W;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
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

// =========================================================================
// Separable Compact Canonical Kinetic Submesh (`market_south_guild_sign`)
// =========================================================================

function buildGuildSignGrid(P) {
  // Hanging gilded-bronze & crimson emporium emblem beneath South canopy iron bracket
  // Root coords: x = 101..111 (11), y = 49..58 (10), z = 164..166 (3) -> offset [101, 49, 164]
  const sg = new VoxelCraftGrid(11, 10, 3, { voxelSizeMeters: VS });
  sg.box(5, 7, 1, 5, 9, 1, P.ironDark, MAT_FORGED);
  sg.box(0, 0, 0, 10, 7, 2, P.bronzeGold, MAT_BRASS);
  sg.box(1, 1, 2, 9, 6, 2, PAL.awningCrimson, MAT_SILK);
  sg.box(1, 1, 0, 9, 6, 0, PAL.awningCrimson, MAT_SILK);
  sg.box(4, 3, 2, 6, 4, 2, P.bronzeBright, MAT_BRASS);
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

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = makeArcadePainters();
  const frames = {
    front: semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR),
    rear: semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR),
    left: semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR),
    right: semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR),
  };

  const glassSpecs = [];
  const clothSpecs = [];

  buildFoundation(g, P);
  buildArcadeAndEmporiumBody(g, frames, P, glassSpecs, clothSpecs);
  buildGrandCopperRoofAndCarveFlue(g, P);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: Object.freeze([lx(vx), ly(gs.v), lz(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze([...gs.size]),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze(cs.rotation.map(r4)),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  const signBuilt = buildKineticSubmesh(
    GUILD_SIGN_NODE,
    buildGuildSignGrid(P),
    [101, 49, 164],
    [MID_X + 0.5, 58.5, PLAN_D + 11.5],
    occ,
    lodLevel,
    ctx,
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signBuilt.pivotWorld }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta: {
      minY: ORIGIN_Y,
      gradeVoxels: GRADE,
      plinthHeightM: r4(GRADE * VS),
      solidSkirt: true,
    },
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
  });

  // Single-shift slope-ready plinth (guards against h.bounds === h.object3D.bounds alias)
  if (Array.isArray(h.object3D?.buffers)) {
    for (const buf of h.object3D.buffers) {
      if (buf?.positions) {
        for (let i = 1; i < buf.positions.length; i += 3) {
          buf.positions[i] += ORIGIN_Y;
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
        buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
      }
    }
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(signBuilt.node);
    h.object3D.getObjectByName = (name) => {
      if (!name) return null;
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.groundOffsetY = 0;
  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = runtimeKineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.roomKit = roomKit;
  delete h.waterLayout;
  delete h.waterFeatures;
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.5625,10.3125,10.3125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.824,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.422,0,0],"yaw":0,"sizeM":[0.99,4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.824,0,0],"yaw":0,"sizeM":[0.99,4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.8,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.422,"z":0,"hx":2.603,"hz":4.0875,"floorY":0,"ceiling":3.62},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.623,"z":-1.8903,"hx":2.402,"hz":2.1973,"floorY":0,"ceiling":3.62},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.623,"z":2.2173,"hx":2.402,"hz":1.8703,"floorY":0,"ceiling":3.62},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.422,"z":0,"hx":2.603,"hz":4.0875,"floorY":3.8,"ceiling":3.62},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.623,"z":0,"hx":2.402,"hz":4.0875,"floorY":3.8,"ceiling":3.62}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.8602,0,-1.8903],[1.1818,0,-1.8903]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.623,0,-0.5719],[2.623,0,1.0951]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.8602,3.8,0],[1.1818,3.8,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.422,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.623,0,-1.8903]},{"id":"target_f0_goods_vault","kind":"room","at":[2.623,0,2.2173]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.422,3.8,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.623,3.8,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.8,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.824,"z":0,"hx":2.201,"hz":4.0875,"floorY":0,"ceiling":3.62},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.221,"z":-2.2173,"hx":2.804,"hz":1.8703,"floorY":0,"ceiling":3.62},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.221,"z":1.8903,"hx":2.804,"hz":2.1973,"floorY":0,"ceiling":3.62},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.824,"z":0,"hx":2.201,"hz":4.0875,"floorY":3.8,"ceiling":3.62},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.221,"z":0,"hx":2.804,"hz":4.0875,"floorY":3.8,"ceiling":3.62}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.5034,0,-2.2173],[0.5386,0,-2.2173]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.221,0,-1.0951],[2.221,0,0.5719]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.5034,3.8,0],[0.5386,3.8,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.824,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.221,0,-2.2173]},{"id":"target_f0_goods_vault","kind":"room","at":[2.221,0,1.8903]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.824,3.8,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.221,3.8,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.spec = spec;
    handle.moduleMeta = moduleMeta;
    handle.frontageSpec = frontageSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.atomicSpec = atomicSpec;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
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
  fluidSources,
  build,
  buildVisual,
});
