/**
 * @file src/content/packs/cultures/concord_emerald_bough/la31_eb_bld_heartwood_moonwell_pavilion.js
 * Unified Single Gold Version (Batch L2-Arch #40) — Emerald Bough Sanctum Landmark:
 * `c3_eb_bld_heartwood_moonwell_pavilion`
 * (心木月井圣亭 / Heartwood Curved-Eave Moonwell Brocade Pavilion).
 *
 * Craft & Engineering Guarantees (`0.0625m` Single-Gold Standard):
 *  1. Zero `matte_voxel` (100% canonical semantic materials: `stone`, `ashlar`, `timber`,
 *     `endgrain`, `tile`, `foliage`, `silk`, `metal`, `forged_metal`, `brass`, `emissive_lamp`).
 *  2. Deep slope-ready root-fluorite foundation (`GRADE = 16`, `ORIGIN_Y = -1.0m`), orthogonal
 *     `xy`/`zy`/`xz` moonwhite fluorite ashlar, living heartwood `steppedPier` root buttresses,
 *     curved-eave South portal & `archRing` sanctuary entrance, rear moon-rune apse, helical
 *     3D glowing rune-vines & orchid blossoms (`foliage` + `silk`), tiered emerald silver-leaf
 *     canopy dome (thickened apex courses for 6-connected moon-silver spire), and NE starlight spire.
 *  3. Walkable 2-story interior centered on a strictly dry-carved moonwhite fluorite Moonwell
 *     basin (`fluidContainers` + `fluidSources`, ZERO static water voxels, `solid floor >= 3 vox`,
 *     `rim walls >= 4 vox`), open-well 2F Starlight Loom Gallery with carved balustrade, 1F elven
 *     brocade loom, solid heartwood stair clearing all windows, and NE incense censer hearth with
 *     TRUE UNOBSTRUCTED hollow vertical through-flue (`y = 23..160`).
 *  4. Zero occluded glass across all 16 recessed elven lancet windows (`plane + 0.5 + sign * -3.0`),
 *     zero floating / declipped / shifted cloth (4 silver-brocade & deep-orchid silk banners on
 *     solid piers with `d = +5` crossbars, `1x1x1` brass pin rings at `t = -0.4, 0, +0.4`, all
 *     `tint` RGB `<= 0xf0`), separable canonical-material `moonwell_orchid_chime` kinetic submesh
 *     (`mode: 'oscillate'`, strictly within `_LA28_KINETIC_MODES`), reconciled socket union,
 *     `roomKit`, and frozen 10-field `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c3_eb_bld_heartwood_moonwell_pavilion';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid fluorite-root foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_SILK = 'silk';
const MAT_METAL = 'metal';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const CHIME_NODE = 'moonwell_orchid_chime';

const DIM_X = 160;
const DIM_Y = 168;
const DIM_Z = 152;

const PLAN_A = 20;
const PLAN_B = 140;
const PLAN_C = 20;
const PLAN_D = 132;
const MID_X = 80;
const MID_Z = 76;

const FLOOR_1_Y = 18; // +0.125m moonwhite fluorite sanctum floor
const FLOOR_2_Y = 66; // +3.125m 2F starlight loom gallery deck
const PLATE = 108; // +5.750m curved-eave silver-leaf dome collar

// Unobstructed northeast sanctum incense censer hearth & vertical spire flue
const CENSER_FLUE = Object.freeze({ x0: 116, x1: 120, z0: 28, z1: 32, topY: 156 });

// Dry-carved central moonwhite fluorite Moonwell basin (x=64..96, z=62..94, floor y=19..21, rim y=28)
const MOONWELL = Object.freeze({
  x0: 64,
  x1: 96,
  z0: 62,
  z1: 94,
  floorY: 21, // solid floor y = 19..21 (3 vox)
  rimY: 28,
});

// Occupied envelope reference: X = 8..152 (145 vox, cx = 80.5), Z = 8..144 (137 vox, cz = 76.5)
const REF_CX = 80.5;
const REF_CZ = 76.5;
const r4 = (n) => +n.toFixed(4);
const toX = (gx) => r4((gx - REF_CX) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz) => r4((gz - REF_CZ) * VS);

const FLOOR1_M = toY(FLOOR_1_Y);
const FLOOR2_M = toY(FLOOR_2_Y);
const STORY1_H = r4((FLOOR_2_Y - FLOOR_1_Y) * VS);
const STORY2_H = r4((PLATE - FLOOR_2_Y) * VS);

// Hanging orchid wind chime pivot beneath South curved-eave portal canopy (clearing 2.375m doorway!)
const CHIME_PIVOT_GX = MID_X + 0.5;
const CHIME_PIVOT_GY = 62;
const CHIME_PIVOT_GZ = PLAN_D + 7.5;

const PAL = Object.freeze({
  fluoriteBase: 0x8e9db2,
  fluoriteMoss: 0x6f8d80,
  fluoriteQuoin: 0xc5d0de,
  fluoriteMid: 0xdce4ee,
  fluoriteLight: 0xe6edf4,
  heartwoodDark: 0x46301f,
  heartwoodMid: 0x5c422c,
  heartwoodWarm: 0x7a583b,
  elderwoodLight: 0x9c7248,
  canopyDeep: 0x1b4332,
  canopyMid: 0x2d6a4f,
  canopyLeaf: 0x40916c,
  canopySprout: 0x52b788,
  verdigrisDark: 0x1f7a6e,
  silverLeaf: 0xb0cec6,
  silverTrim: 0xcbd8d2,
  orchidDeep: 0x7e22ce,
  orchidMid: 0xb67ee6,
  brocadeSilver: 0xcbd8d2,
  brocadeOrchid: 0x884c8e,
  moonlightBlue: 0x7dd3fc,
  dewGlow: 0x6ee7b7,
  censerEmber: 0xffb347,
  glassMoonTint: 0xead8a4,
});

const CENTRAL_MOONWELL_BASIN = Object.freeze({
  id: 'heartwood_central_moonwell_basin',
  kind: 'moonwell_sanctum_font',
  dryCarved: true,
  floorY: toY(MOONWELL.floorY),
  rimY: toY(MOONWELL.rimY),
  waterLevelY: toY(MOONWELL.rimY - 2),
  inlet: Object.freeze({ x: toX(MID_X), y: toY(MOONWELL.rimY + 2), z: toZ(MOONWELL.z0 + 4) }),
  outlet: Object.freeze({ x: toX(MID_X), y: toY(MOONWELL.floorY + 1), z: toZ(MOONWELL.z1 - 4) }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(MOONWELL.x0 + 4), y: toY(MOONWELL.floorY), z: toZ(MOONWELL.z0 + 4) }),
    max: Object.freeze({ x: toX(MOONWELL.x1 - 4), y: toY(MOONWELL.rimY), z: toZ(MOONWELL.z1 - 4) }),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'heartwood_central_moonwell_basin',
    kind: 'moonwell_sanctum_font',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 1246,
    spillRimY: toY(MOONWELL.rimY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'heartwood_central_moonwell_basin_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toX((MOONWELL.x0 + MOONWELL.x1 + 1) * 0.5),
          y: toY(MOONWELL.rimY),
          z: toZ((MOONWELL.z0 + MOONWELL.z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.75,
      }),
      Object.freeze({
        id: 'heartwood_central_moonwell_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toX(MID_X),
          y: toY(MOONWELL.rimY + 2),
          z: toZ(MOONWELL.z0 + 4),
        }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.125,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'heartwood_moonwell_spring_source',
    kind: 'spout_inlet',
    containerId: 'heartwood_central_moonwell_basin',
    flowRateLs: 1.0,
    localPos: Object.freeze({
      x: toX(MID_X),
      y: toY(MOONWELL.rimY + 2),
      z: toZ(MOONWELL.z0 + 4),
    }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.125,
  }),
]);

// Strictly within _LA28_KINETIC_MODES whitelist (`oscillate`!)
export const kineticParts = Object.freeze([
  Object.freeze({
    node: CHIME_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(CHIME_PIVOT_GX), toY(CHIME_PIVOT_GY), toZ(CHIME_PIVOT_GZ)]),
    amplitude: 0.15,
    speed: 2.26,
    phase: 0.3,
    description: 'Swinging silver-leaf and glowing orchid blossom wind chime suspended beneath the South heartwood portal canopy.',
  }),
]);

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({ x: toX(gx), y: toY(gy), z: toZ(gz) }),
    rotation: Object.freeze({
      x: 0,
      y: +Math.sin(half).toFixed(6),
      z: 0,
      w: +Math.cos(half).toFixed(6),
    }),
  });
}

// Reconciled p3b + la31 interaction sockets with strict AtomicSpec part <-> control symmetry
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_moonwell_south_portal',
    kind: 'door_entry',
    label: '心木曲檐南向圣门',
    approachLocal: makePose(MID_X, FLOOR_1_Y, PLAN_D + 14, Math.PI),
    contactLocal: makePose(MID_X, FLOOR_1_Y, PLAN_D + 2, Math.PI),
    exitLocal: makePose(MID_X, FLOOR_1_Y, PLAN_D - 14, Math.PI),
  }),
  Object.freeze({
    id: 'sock_central_moonwell_spring',
    kind: 'water_trough',
    label: '中庭月白莹石月井圣泉',
    approachLocal: makePose(MID_X, FLOOR_1_Y, MOONWELL.z1 + 8, Math.PI),
    contactLocal: makePose(MID_X, MOONWELL.rimY, MOONWELL.z1, Math.PI),
    exitLocal: makePose(MID_X, FLOOR_1_Y, MOONWELL.z1 + 11, 0),
  }),
  Object.freeze({
    id: 'sock_starlight_brocade_loom',
    kind: 'workstation',
    label: '二层星辉银叶织锦机',
    approachLocal: makePose(54, FLOOR_1_Y, 50, Math.PI),
    contactLocal: makePose(54, FLOOR_1_Y + 12, 40, Math.PI),
    exitLocal: makePose(54, FLOOR_1_Y, 54, 0),
  }),
  Object.freeze({
    id: 'sock_sanctum_incense_hearth',
    kind: 'hearth_light',
    label: '东北月华焚香圣炉',
    approachLocal: makePose(108, FLOOR_1_Y, 44, Math.PI * 0.5),
    contactLocal: makePose(118, FLOOR_1_Y + 8, 36, Math.PI * 0.5),
    exitLocal: makePose(106, FLOOR_1_Y, 46, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'sock_moon_rune_stele',
    kind: 'relic_clue',
    label: '北龛翠枝月纹铭文碑',
    approachLocal: makePose(MID_X, FLOOR_1_Y, 40, Math.PI),
    contactLocal: makePose(MID_X, FLOOR_1_Y + 18, 29, Math.PI),
    exitLocal: makePose(MID_X, FLOOR_1_Y, 44, 0),
  }),
  Object.freeze({
    id: 'sock_orchid_chime_control',
    kind: 'mechanism_control',
    label: '门廊兰花银叶风铃',
    part: CHIME_NODE,
    approachLocal: makePose(MID_X + 12, FLOOR_1_Y, PLAN_D + 12, Math.PI),
    contactLocal: makePose(CHIME_PIVOT_GX, CHIME_PIVOT_GY - 6, CHIME_PIVOT_GZ, Math.PI),
    exitLocal: makePose(MID_X + 12, FLOOR_1_Y, PLAN_D + 16, 0),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'moonwell_brocade_pavilion',
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'moonwell_south_portal',
      kind: 'door',
      socket: 'sock_moonwell_south_portal',
      at: Object.freeze([toX(MID_X), FLOOR1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'central_moonwell_spring',
      kind: 'water',
      socket: 'sock_central_moonwell_spring',
      at: Object.freeze([toX(MID_X), toY(MOONWELL.rimY), toZ((MOONWELL.z0 + MOONWELL.z1) * 0.5)]),
    }),
    Object.freeze({
      id: 'silver_brocade_loom',
      kind: 'station',
      domain: 'weaving',
      socket: 'sock_starlight_brocade_loom',
      at: Object.freeze([toX(54), toY(FLOOR_1_Y + 12), toZ(40)]),
    }),
    Object.freeze({
      id: 'sanctum_incense_hearth',
      kind: 'light',
      socket: 'sock_sanctum_incense_hearth',
      at: Object.freeze([toX(118), toY(24), toZ(30)]),
    }),
    Object.freeze({
      id: 'moon_rune_stele',
      kind: 'clue',
      socket: 'sock_moon_rune_stele',
      at: Object.freeze([toX(MID_X), toY(36), toZ(29)]),
    }),
    Object.freeze({
      id: 'orchid_chime_control',
      kind: 'control',
      node: CHIME_NODE,
      socket: 'sock_orchid_chime_control',
      at: Object.freeze([toX(CHIME_PIVOT_GX), toY(CHIME_PIVOT_GY), toZ(CHIME_PIVOT_GZ)]),
    }),
  ]),
});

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
  frontageWidthM: 9.0625,
  depthM: 8.5625,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'heartwood_curved_eave_moon_portal', planeCoordM: 4.2813, normal: Object.freeze([0, 0, 1]), spanM: 9.0625, flushFace: false, cornerType: 'living_heartwood_root_buttress' }),
    Object.freeze({ side: 'rear', kind: 'moon_rune_shrine_apse_rear', planeCoordM: -4.2813, normal: Object.freeze([0, 0, -1]), spanM: 9.0625, flushFace: false, cornerType: 'living_heartwood_root_buttress' }),
    Object.freeze({ side: 'left', kind: 'west_emerald_lancet_flank', planeCoordM: -4.5313, normal: Object.freeze([-1, 0, 0]), spanM: 8.5625, flushFace: false, cornerType: 'living_heartwood_root_buttress' }),
    Object.freeze({ side: 'right', kind: 'east_emerald_lancet_flank', planeCoordM: 4.5313, normal: Object.freeze([1, 0, 0]), spanM: 8.5625, flushFace: false, cornerType: 'living_heartwood_root_buttress' }),
  ]),
  entranceSockets: Object.freeze(['sock_moonwell_south_portal']),
  foundationFootprint: Object.freeze([
    Object.freeze([-4.5313, -4.2813]),
    Object.freeze([4.5313, -4.2813]),
    Object.freeze([4.5313, 4.2813]),
    Object.freeze([-4.5313, 4.2813]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, paletteHex: PAL.fluoriteBase }),
    Object.freeze({ zone: 'walls', materialKey: MAT_ASHLAR, paletteHex: PAL.fluoriteMid }),
    Object.freeze({ zone: 'buttresses', materialKey: MAT_TIMBER, paletteHex: PAL.heartwoodMid }),
    Object.freeze({ zone: 'dome', materialKey: MAT_TILE, paletteHex: PAL.canopyMid }),
  ]),
  fixtureSockets: Object.freeze([
    'sock_central_moonwell_spring',
    'sock_starlight_brocade_loom',
    'sock_sanctum_incense_hearth',
    'sock_moon_rune_stele',
    'sock_orchid_chime_control',
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  name: '心木月井圣亭',
  nameEn: 'Heartwood Curved-Eave Moonwell Brocade Pavilion',
  polityId: 'concord_emerald_bough',
  voxelSizeMeters: VS,
  frontageSpec,
});

const HEARTH_RECORD = Object.freeze({
  id: 'sanctum_moon_incense_hearth',
  roomId: 'moonwell_brocade_sanctum',
  hearthCenter: Object.freeze({ x: toX(118), y: toY(24), z: toZ(30) }),
  flueUnobstructed: true,
  throughFlue: true,
  chimneyOutletY: toY(CENSER_FLUE.topY),
});

export const spec = Object.freeze({
  id: entryId,
  name: '心木月井圣亭',
  nameEn: 'Heartwood Curved-Eave Moonwell Brocade Pavilion',
  buildingRole: 'moonwell_brocade_pavilion',
  polityId: 'concord_emerald_bough',
  tier: 3,
  stories: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([145, 157, 137]),
  minY: ORIGIN_Y,
  doorW: 30 / 16,
  doorH: 40 / 16,
  waterBasin: CENTRAL_MOONWELL_BASIN,
  fluidContainers,
  fluidSources,
  facilities: Object.freeze({ hearths: Object.freeze([HEARTH_RECORD]) }),
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  stories: 2,
  floors: Object.freeze([FLOOR1_M, FLOOR2_M]),
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  waterBasins: Object.freeze([CENTRAL_MOONWELL_BASIN]),
  fluidContainers,
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_heartwood_moon_portal',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: r4(30 * VS),
      clearHeightM: r4(40 * VS),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_heartwood_gallery_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(33), y: FLOOR1_M, z: toZ(94) }),
      end: Object.freeze({ x: toX(33), y: FLOOR2_M, z: toZ(64) }),
      widthM: r4(12 * VS),
    }),
  ]),
  hearth: HEARTH_RECORD,
  smokeFlue: Object.freeze({
    id: 'starlight_spire_incense_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(118), y: toY(24), z: toZ(30) }),
    outlet: Object.freeze({ x: toX(118), y: toY(CENSER_FLUE.topY), z: toZ(30) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(CENSER_FLUE.x0), y: toY(22), z: toZ(CENSER_FLUE.z0) }),
      max: Object.freeze({ x: toX(CENSER_FLUE.x1), y: toY(CENSER_FLUE.topY), z: toZ(CENSER_FLUE.z1) }),
    }),
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'moonwell_brocade_sanctum',
      name: '一层月白莹石月井圣殿',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: FLOOR1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(134), y: FLOOR2_M, z: toZ(126) }),
      }),
    }),
    Object.freeze({
      id: 'starlight_loom_gallery',
      name: '二层星辉织锦环廊',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: FLOOR2_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(134), y: toY(PLATE), z: toZ(126) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'central_moonwell_font', role: 'moonwell', x: toX(MID_X), y: FLOOR1_M, z: toZ(78) }),
    Object.freeze({ id: 'silver_brocade_loom', role: 'loom', x: toX(54), y: FLOOR1_M, z: toZ(40) }),
    Object.freeze({ id: 'sanctum_incense_hearth', role: 'hearth', x: toX(118), y: FLOOR1_M, z: toZ(36) }),
  ]),
});

function orthoPaint(kind, baseHex, plane, stepU = 2, stepV = 2) {
  const fn = paint(kind, baseHex, { plane });
  return (x, y, z) => {
    if (plane === 'xy') return fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, z & ~3);
    if (plane === 'zy') return fn(x & ~3, Math.floor(y / stepV) * stepV, Math.floor(z / stepU) * stepU);
    return fn(Math.floor(x / stepU) * stepU, y & ~3, Math.floor(z / stepV) * stepV);
  };
}

function buildPainters() {
  const flXYA = orthoPaint('ashlar', PAL.fluoriteMid, 'xy', 2, 2);
  const flXYB = orthoPaint('ashlar', shadeColorHex(PAL.fluoriteMid, 0.92), 'xy', 2, 2);
  const flZYA = orthoPaint('ashlar', PAL.fluoriteMid, 'zy', 2, 2);
  const flZYB = orthoPaint('ashlar', shadeColorHex(PAL.fluoriteMid, 0.92), 'zy', 2, 2);
  const flBase = orthoPaint('ashlar', PAL.fluoriteBase, 'xy', 2, 2);
  const flMoss = orthoPaint('ashlar', PAL.fluoriteMoss, 'xy', 2, 2);
  const leafA = orthoPaint('tile', PAL.canopyMid, 'xz', 2, 2);
  const leafB = orthoPaint('tile', PAL.canopyDeep, 'xz', 2, 2);

  return {
    fluoriteBase: (x, y, z) => (y <= 14 && ((Math.floor(x / 8) + Math.floor(z / 8)) % 4 === 0) ? flMoss(x, y, z) : flBase(x, y, z)),
    fluoriteXY: (x, y, z) => (Math.floor(y / 8) % 3 === 0 ? flXYB(x, y, z) : flXYA(x, y, z)),
    fluoriteZY: (x, y, z) => (Math.floor(y / 8) % 3 === 0 ? flZYB(x, y, z) : flZYA(x, y, z)),
    fluoriteLightXZ: orthoPaint('ashlar', PAL.fluoriteLight, 'xz', 2, 2),
    fluoriteQuoinXZ: orthoPaint('ashlar', PAL.fluoriteQuoin, 'xz', 2, 2),
    heartwoodDark: orthoPaint('timber', PAL.heartwoodDark, 'xy', 2, 2),
    heartwoodMid: orthoPaint('timber', PAL.heartwoodMid, 'xy', 2, 2),
    heartwoodMidZY: orthoPaint('timber', PAL.heartwoodMid, 'zy', 2, 2),
    heartwoodWarm: orthoPaint('timber', PAL.heartwoodWarm, 'xz', 2, 2),
    heartwoodWarmXY: orthoPaint('timber', PAL.heartwoodWarm, 'xy', 2, 2),
    elderwoodLight: orthoPaint('timber', PAL.elderwoodLight, 'xy', 2, 2),
    endgrain: paint('endgrain', PAL.heartwoodDark),
    silverLeafRoof: (x, y, z) => (Math.floor(y / 3) % 2 === 0 ? leafA(x, y, z) : leafB(x, y, z)),
    silverTrim: orthoPaint('metal', PAL.silverTrim, 'xy', 2, 2),
    verdigrisMetal: orthoPaint('metal', PAL.verdigrisDark, 'xy', 2, 2),
    orchidSilk: orthoPaint('silk', PAL.orchidMid, 'xy', 2, 2),
    brocadeSilver: orthoPaint('silk', PAL.brocadeSilver, 'xy', 2, 2),
    // Helical organic vine wave (no checkerboard!)
    runeVine: (x, y, z) => {
      const w = Math.sin(y * 0.28 + Math.atan2(z - MID_Z, x - MID_X) * 4.0);
      if (w > 0.65) return PAL.canopySprout;
      if (w > 0.15) return PAL.canopyLeaf;
      if (w > -0.35) return PAL.canopyMid;
      return PAL.canopyDeep;
    },
  };
}

function setBox(g, x0, y0, z0, x1, y1, z1, col, mat = MAT_ASHLAR) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  g.box(ix0, iy0, iz0, ix1, iy1, iz1, col, mat);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      clearBox(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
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
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

// Recessed zero-occlusion elven lancet window: surround first, clear full cavity, mullion at d=-1..0, glass at d=-3.0, glow at d=-5
function addElvenWindow(g, face, plane, u0, u1, y0, y1, P, glassSpecs) {
  const stamp = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // 1. Carved heartwood jambs, silver hood & living leaf sill FIRST
  stamp(u0 - 2, y0 - 2, -2, u1 + 2, y1 + 2, 1, P.elderwoodLight, MAT_TIMBER);
  stamp(u0 - 3, y1 + 1, 1, u1 + 3, y1 + 3, 4, P.silverTrim, MAT_METAL);
  stamp(u0 - 3, y0 - 3, 1, u1 + 3, y0 - 1, 4, P.runeVine, MAT_FOLIAGE);

  // 2. Carve deep unobstructed aperture AFTER surround
  const c0 = side ? [plane + sign * -8, y0, u0] : [u0, y0, plane + sign * -8];
  const c1 = side ? [plane + sign * 2, y1, u1] : [u1, y1, plane + sign * 2];
  clearBox(g, c0[0], c0[1], c0[2], c1[0], c1[1], c1[2]);

  // 3. Exterior heartwood cross-mullion at d = -1..0 & warm lamp backing at d = -5
  const um = (u0 + u1) >> 1;
  const ym = (y0 + y1) >> 1;
  stamp(um, y0, -1, um, y1, 0, P.heartwoodMid, MAT_TIMBER);
  stamp(u0, ym, -1, u1, ym, 0, P.heartwoodMid, MAT_TIMBER);
  stamp(u0 + 1, y0 + 1, -5, u1 - 1, y1 - 1, -5, PAL.censerEmber, MAT_LAMP);

  // 4. Translucent glass pane cleanly in open air at plane + 0.5 + sign * -3.0
  const gx = side ? plane + 0.5 + sign * -3.0 : (u0 + u1 + 1) * 0.5;
  const gz = side ? (u0 + u1 + 1) * 0.5 : plane + 0.5 + sign * -3.0;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
  glassSpecs.push({
    gx,
    gy: (y0 + y1 + 1) * 0.5,
    gz,
    rot: [0, r4(rotY), 0],
    size: [r4((u1 - u0) * VS), r4((y1 - y0) * VS)],
    tint: PAL.glassMoonTint,
    opacity: 0.4,
  });
}

// Separable canonical-material kinetic submesh: silver-leaf & glowing orchid hanging wind chime
function buildOrchidChimeSubGrid(P) {
  const cg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  setBox(cg, 4, 11, 4, 5, 13, 5, P.silverTrim, MAT_METAL);
  setBox(cg, 1, 9, 1, 8, 10, 8, P.silverLeafRoof, MAT_TILE);
  setBox(cg, 1, 2, 4, 2, 8, 5, P.silverTrim, MAT_METAL);
  setBox(cg, 7, 3, 4, 8, 8, 5, P.silverTrim, MAT_METAL);
  setBox(cg, 4, 1, 1, 5, 8, 2, P.orchidSilk, MAT_SILK);
  setBox(cg, 4, 2, 7, 5, 8, 8, P.orchidSilk, MAT_SILK);
  setBox(cg, 3, 4, 3, 6, 7, 6, PAL.moonlightBlue, MAT_LAMP);
  return cg;
}

function attachKineticChild(handle, nodeName, subGrid, ox, oy, oz, pivotGX, pivotGY, pivotGZ, rootOcc, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, [ox, oy, oz]);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const pivotWorld = [
    r4((pivotGX - rootOcc.cx) * VS),
    r4((pivotGY - GRADE) * VS),
    r4((pivotGZ - rootOcc.cz) * VS),
  ];
  const shiftX = (ox + subOcc.cx - pivotGX) * VS;
  const shiftY = (oy + subOcc.minY - pivotGY) * VS;
  const shiftZ = (oz + subOcc.cz - pivotGZ) * VS;
  const buffers = (subHandle.object3D?.buffers ?? []).map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] + shiftX;
      pos[i + 1] = b.positions[i + 1] + shiftY;
      pos[i + 2] = b.positions[i + 2] + shiftZ;
    }
    return { ...b, positions: pos };
  });
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    isBone: true,
    type: 'Group',
    name: nodeName,
    position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
    pivot: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
    userData: { kineticNode: nodeName, pivot: pivotWorld },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  handle.object3D.getObjectByName = function getObjectByName(targetName) {
    if (!targetName) return null;
    if (this.name === targetName) return this;
    for (const ch of this.children || []) {
      if (ch?.name === targetName) return ch;
    }
    return null;
  };
  return pivotWorld;
}

function shiftRootBuffersY(handle, deltaY) {
  for (let bi = 0; bi < (handle.object3D?.buffers?.length || 0); bi += 1) {
    const buf = handle.object3D.buffers[bi];
    const pos = buf?.positions;
    if (pos) {
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += deltaY;
      }
    }
    if (buf?.bounds?.min && buf?.bounds?.max) {
      buf.bounds.min.y = r4(buf.bounds.min.y + deltaY);
      buf.bounds.max.y = r4(buf.bounds.max.y + deltaY);
    }
  }
  if (handle.bounds) {
    handle.bounds.min.y = r4(handle.bounds.min.y + deltaY);
    handle.bounds.max.y = r4(handle.bounds.max.y + deltaY);
  }
  if (handle.object3D?.bounds && handle.object3D.bounds !== handle.bounds) {
    handle.object3D.bounds.min.y = r4(handle.object3D.bounds.min.y + deltaY);
    handle.object3D.bounds.max.y = r4(handle.object3D.bounds.max.y + deltaY);
  }
  if (handle.object3D) handle.object3D.bounds = handle.bounds;
  handle.groundOffsetY = 0;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.0625, 9.8125, 8.5625], options: ['primary_plan'] },
    { id: 'finish_trim', kind: 'wall', at: [0, FLOOR1_M, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_to_f1', kind: 'stair', at: [1.75, FLOOR1_M, 0], yaw: 0, sizeM: [1.0, STORY1_H, 3.5], options: ['moonwell_loft_stair'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'moonwell_brocade_sanctum', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.375, hz: 3.125, floorY: FLOOR1_M, ceiling: STORY1_H },
        { roomId: 'starlight_loom_gallery', floorId: 1, kind: 'gallery', x: 0, z: 0, hx: 3.375, hz: 3.125, floorY: FLOOR2_M, ceiling: STORY2_H },
      ],
      connectors: [
        { id: 'stair_f0_to_f1', kind: 'stair', from: 'moonwell_brocade_sanctum', to: 'starlight_loom_gallery' },
      ],
      targets: [
        { id: 'primary_focus', kind: 'room', at: [0, FLOOR1_M, 0] },
        { id: 'gallery_focus', kind: 'room', at: [0, FLOOR2_M, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'moonwell_brocade_sanctum' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
    { id: 'moonwell_loft_stair', kind: 'stair', widthM: 0.875, points: [[0, 0, 1.125], [0, STORY1_H, -1.125]] },
  ],
};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = buildPainters();

  const frames = {
    front: semanticWallFrame(g, 'front', PLAN_D, MAT_TIMBER),
    rear: semanticWallFrame(g, 'rear', PLAN_C, MAT_TIMBER),
    left: semanticWallFrame(g, 'left', PLAN_A, MAT_TIMBER),
    right: semanticWallFrame(g, 'right', PLAN_B, MAT_TIMBER),
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // 1. Deep Solid Root-Fluorite Bedrock Foundation (`y = 0..18`, `minY = -1.0m`)
  setBox(g, 8, 0, 8, DIM_X - 8, 11, DIM_Z - 8, P.fluoriteBase, MAT_STONE);
  setBox(g, 8, 12, 8, DIM_X - 8, 15, DIM_Z - 8, P.fluoriteXY, MAT_ASHLAR);
  setBox(g, 10, 16, 10, DIM_X - 10, 17, DIM_Z - 10, P.heartwoodDark, MAT_TIMBER);
  setBox(g, 12, 18, 12, DIM_X - 12, 18, DIM_Z - 12, (x, y, z) =>
    (((x >> 3) + (z >> 3)) & 1) === 0 ? P.fluoriteLightXZ(x, y, z) : P.fluoriteQuoinXZ(x, y, z), MAT_ASHLAR);

  // 2. Moonwhite Fluorite Perimeter Walls (`y = 18..PLATE`)
  setBox(g, PLAN_A, 18, PLAN_C, PLAN_B, PLATE, PLAN_C + 5, P.fluoriteXY, MAT_ASHLAR);
  setBox(g, PLAN_A, 18, PLAN_D - 5, PLAN_B, PLATE, PLAN_D, P.fluoriteXY, MAT_ASHLAR);
  setBox(g, PLAN_A, 18, PLAN_C, PLAN_A + 5, PLATE, PLAN_D, P.fluoriteZY, MAT_ASHLAR);
  setBox(g, PLAN_B - 5, 18, PLAN_C, PLAN_B, PLATE, PLAN_D, P.fluoriteZY, MAT_ASHLAR);

  // Carved fluorite & heartwood root plinth, curved-eave belt canopy & cornice
  setBox(g, PLAN_A - 3, 18, PLAN_C - 3, PLAN_B + 3, 28, PLAN_D + 3, P.fluoriteBase, MAT_STONE);
  setBox(g, PLAN_A - 3, 60, PLAN_C - 3, PLAN_B + 3, 63, PLAN_D + 3, P.heartwoodMid, MAT_TIMBER);
  setBox(g, PLAN_A - 4, 64, PLAN_C - 4, PLAN_B + 4, 66, PLAN_D + 4, P.silverLeafRoof, MAT_TILE);
  setBox(g, PLAN_A - 3, 102, PLAN_C - 3, PLAN_B + 3, 108, PLAN_D + 3, P.heartwoodWarmXY, MAT_TIMBER);

  // Hollow out 1F sanctum & 2F starlight gallery
  clearBox(g, PLAN_A + 6, 19, PLAN_C + 6, PLAN_B - 6, PLATE - 1, PLAN_D - 6);

  // Four-sided `steppedPier` living-heartwood root buttresses (including central left/right piers at z = MID_Z!)
  for (const cx of [25, 52, 108, 135]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 102, half: 4, stone: P.heartwoodMid, trim: P.elderwoodLight });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 102, half: 4, stone: P.heartwoodMid, trim: P.elderwoodLight });
  }
  for (const cz of [26, 56, MID_Z, 96, 126]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 102, half: 4, stone: P.heartwoodMidZY, trim: P.elderwoodLight });
    steppedPier(frames.right, { center: cz, base: 18, spring: 102, half: 4, stone: P.heartwoodMidZY, trim: P.elderwoodLight });
  }

  // Front Living-Heartwood Curved-Eave Portal & Moon-Crescent Rosette (`MID_X = 80`)
  for (const [px0, px1] of [[59, 64], [96, 101]]) {
    setBox(g, px0 - 1, 18, PLAN_D, px1 + 1, 30, PLAN_D + 8, P.heartwoodDark, MAT_TIMBER);
    setBox(g, px0, 31, PLAN_D, px1, 96, PLAN_D + 6, P.heartwoodMid, MAT_TIMBER);
    setBox(g, px0 - 1, 61, PLAN_D, px1 + 1, 66, PLAN_D + 8, P.silverLeafRoof, MAT_TILE);
    setBox(g, px0 - 1, 96, PLAN_D, px1 + 1, 102, PLAN_D + 7, P.elderwoodLight, MAT_TIMBER);
  }
  // Curved-eave silver-leaf porch canopy kept inside x = 57..103 so front piers x = 52 & 108 stay 100% clear for banners
  setBox(g, 57, 58, PLAN_D + 1, 103, 62, PLAN_D + 8, P.heartwoodWarmXY, MAT_TIMBER);
  setBox(g, 57, 63, PLAN_D + 1, 103, 66, PLAN_D + 10, P.silverLeafRoof, MAT_TILE);
  // Solid heartwood bracket arm beneath canopy supporting separable `moonwell_orchid_chime`
  setBox(g, MID_X - 1, 61, PLAN_D + 1, MID_X + 1, 62, PLAN_D + 9, P.heartwoodDark, MAT_TIMBER);
  setBox(g, 71, 70, PLAN_D + 1, 89, 92, PLAN_D + 4, P.fluoriteXY, MAT_ASHLAR);
  setBox(g, 74, 73, PLAN_D + 4, 86, 89, PLAN_D + 5, P.verdigrisMetal, MAT_FORGED);
  setBox(g, 77, 76, PLAN_D + 5, 83, 86, PLAN_D + 6, PAL.moonlightBlue, MAT_LAMP);
  clearBox(g, MID_X - 15, 19, PLAN_D - 6, MID_X + 15, 56, PLAN_D + 8);
  setBox(g, MID_X - 17, 18, PLAN_D + 1, MID_X + 17, 18, PLAN_D + 6, P.fluoriteLightXZ, MAT_ASHLAR);
  setBox(g, MID_X - 16, 19, PLAN_D - 2, MID_X - 15, 47, PLAN_D + 1, P.heartwoodDark, MAT_TIMBER);
  setBox(g, MID_X + 15, 19, PLAN_D - 2, MID_X + 16, 47, PLAN_D + 1, P.heartwoodDark, MAT_TIMBER);
  archRing(frames.front, {
    center: MID_X,
    spring: 41,
    radius: 14,
    thickness: 4,
    depth: 6,
    stone: P.heartwoodWarmXY,
    joint: P.heartwoodDark,
    key: P.silverTrim,
  });

  // Flanking nocturnal moonlit pedestal lanterns outside South portal (1-vox glow cores!)
  for (const lx of [57, 103]) {
    setBox(g, lx - 2, 19, PLAN_D + 9, lx + 2, 22, PLAN_D + 12, P.fluoriteXY, MAT_ASHLAR);
    setBox(g, lx - 1, 23, PLAN_D + 10, lx + 1, 27, PLAN_D + 11, P.fluoriteXY, MAT_ASHLAR);
    setBox(g, lx - 2, 28, PLAN_D + 9, lx + 2, 29, PLAN_D + 12, P.silverTrim, MAT_METAL);
    setBox(g, lx, 30, PLAN_D + 10, lx, 32, PLAN_D + 11, PAL.moonlightBlue, MAT_LAMP);
    setBox(g, lx - 2, 33, PLAN_D + 9, lx + 2, 34, PLAN_D + 12, P.silverTrim, MAT_METAL);
  }

  // Rear Moon-Rune Shrine Apse, NE Starlight Spire Rib & NW Root Buttress (`z = PLAN_C`)
  setBox(g, 62, 18, PLAN_C - 7, 98, 30, PLAN_C, P.fluoriteBase, MAT_STONE);
  setBox(g, 64, 31, PLAN_C - 5, 96, 98, PLAN_C, P.fluoriteXY, MAT_ASHLAR);
  setBox(g, 63, 61, PLAN_C - 7, 97, 66, PLAN_C, P.silverLeafRoof, MAT_TILE);
  setBox(g, 67, 32, PLAN_C - 7, 71, 96, PLAN_C - 5, P.heartwoodMid, MAT_TIMBER);
  setBox(g, 89, 32, PLAN_C - 7, 93, 96, PLAN_C - 5, P.heartwoodMid, MAT_TIMBER);
  setBox(g, 76, 70, PLAN_C - 6, 84, 88, PLAN_C - 5, PAL.dewGlow, MAT_LAMP);
  setBox(g, 64, 92, PLAN_C - 7, 96, 98, PLAN_C - 4, P.elderwoodLight, MAT_TIMBER);
  // NE Starlight Spire & Censer Flue Rib
  setBox(g, 109, 18, PLAN_C - 7, 127, 30, PLAN_C + 1, P.fluoriteBase, MAT_STONE);
  setBox(g, 111, 31, PLAN_C - 5, 125, 108, PLAN_C + 1, P.fluoriteXY, MAT_ASHLAR);
  setBox(g, 110, 61, PLAN_C - 7, 126, 66, PLAN_C + 1, P.silverLeafRoof, MAT_TILE);
  // NW Living-Heartwood Root Buttress
  setBox(g, 29, 18, PLAN_C - 6, 47, 30, PLAN_C, P.heartwoodDark, MAT_TIMBER);
  setBox(g, 31, 31, PLAN_C - 4, 45, 98, PLAN_C, P.heartwoodMid, MAT_TIMBER);

  // Carved heartwood eaves brackets along all 4 facades (`y = 94..102`)
  for (let cx = 28; cx <= 132; cx += 10) {
    setBox(g, cx - 2, 94, PLAN_D + 1, cx + 2, 102, PLAN_D + 5, P.elderwoodLight, MAT_TIMBER);
    setBox(g, cx - 2, 94, PLAN_D + 5, cx + 2, 97, PLAN_D + 5, P.endgrain, MAT_ENDGRAIN);
    setBox(g, cx - 2, 94, PLAN_C - 6, cx + 2, 102, PLAN_C - 1, P.elderwoodLight, MAT_TIMBER);
  }
  for (let cz = 34; cz <= 118; cz += 12) {
    setBox(g, PLAN_A - 5, 94, cz - 2, PLAN_A - 1, 102, cz + 2, P.elderwoodLight, MAT_TIMBER);
    setBox(g, PLAN_B + 1, 94, cz - 2, PLAN_B + 5, 102, cz + 2, P.elderwoodLight, MAT_TIMBER);
  }

  // 3. Dry-Carved Central Moonwell Sanctum Basin (STRICTLY ZERO STATIC WATER VOXELS!)
  setBox(g, MOONWELL.x0, 19, MOONWELL.z0, MOONWELL.x1, MOONWELL.rimY - 1, MOONWELL.z1, P.fluoriteXY, MAT_ASHLAR);
  setBox(g, MOONWELL.x0 + 1, MOONWELL.rimY - 1, MOONWELL.z0 + 1, MOONWELL.x1 - 1, MOONWELL.rimY, MOONWELL.z1 - 1, P.silverTrim, MAT_METAL);
  clearBox(g, MOONWELL.x0 + 4, MOONWELL.floorY + 1, MOONWELL.z0 + 4, MOONWELL.x1 - 4, MOONWELL.rimY + 2, MOONWELL.z1 - 4);
  setBox(g, MOONWELL.x0 + 4, MOONWELL.floorY, MOONWELL.z0 + 4, MOONWELL.x1 - 4, MOONWELL.floorY, MOONWELL.z1 - 4, P.fluoriteBase, MAT_STONE);
  // Glowing moon-rune stone inlay etched flush into dry basin floor (`y = 21`)
  setBox(g, 78, MOONWELL.floorY, 74, 82, MOONWELL.floorY, 82, PAL.moonlightBlue, MAT_LAMP);
  setBox(g, 74, MOONWELL.floorY, 76, 86, MOONWELL.floorY, 80, PAL.moonlightBlue, MAT_LAMP);

  // 1F Silver-Brocade Loom, North Moon-Rune Stele, Heartwood Stair & Open-Well 2F Gallery
  setBox(g, 46, 19, 34, 62, 42, 46, P.heartwoodMid, MAT_TIMBER);
  clearBox(g, 49, 22, 36, 59, 38, 44);
  setBox(g, 50, 24, 39, 58, 36, 41, P.brocadeSilver, MAT_SILK);
  // North interior Moon-Rune Stele
  setBox(g, 73, 19, 27, 87, 46, 30, P.fluoriteXY, MAT_ASHLAR);
  setBox(g, 77, 27, 30, 83, 39, 30, PAL.moonlightBlue, MAT_LAMP);

  // 2F Starlight Gallery floor (`FLOOR_2_Y = 66`) with central atrium overlooking Moonwell
  setBox(g, 26, FLOOR_2_Y - 1, 26, 134, FLOOR_2_Y + 1, 126, P.heartwoodWarm, MAT_TIMBER);
  clearBox(g, 58, FLOOR_2_Y - 2, 56, 102, FLOOR_2_Y + 4, 100);
  setBox(g, 56, FLOOR_2_Y + 2, 54, 104, FLOOR_2_Y + 8, 56, P.elderwoodLight, MAT_TIMBER);
  setBox(g, 56, FLOOR_2_Y + 2, 100, 104, FLOOR_2_Y + 8, 102, P.elderwoodLight, MAT_TIMBER);
  setBox(g, 56, FLOOR_2_Y + 2, 54, 58, FLOOR_2_Y + 8, 102, P.elderwoodLight, MAT_TIMBER);
  setBox(g, 102, FLOOR_2_Y + 2, 54, 104, FLOOR_2_Y + 8, 102, P.elderwoodLight, MAT_TIMBER);

  // Solid heartwood staircase along west interior wall inset safely at x = 28..38, z = 64..94 (clear of Left windows!)
  for (let step = 0; step < 15; step += 1) {
    const sy = 19 + step * 3;
    const sz = 94 - step * 2;
    setBox(g, 28, 19, sz - 1, 38, sy + 2, sz + 1, P.heartwoodDark, MAT_TIMBER);
    setBox(g, 28, sy + 2, sz - 1, 38, sy + 2, sz + 1, P.elderwoodLight, MAT_TIMBER);
  }
  clearBox(g, 28, FLOOR_2_Y - 1, 56, 39, FLOOR_2_Y + 24, 72);

  // Northeast Sanctum Incense Censer Hearth & True Unobstructed Flue
  setBox(g, 112, 18, 24, 124, CENSER_FLUE.topY, 36, P.fluoriteXY, MAT_ASHLAR);
  setBox(g, 111, CENSER_FLUE.topY - 2, 23, 125, CENSER_FLUE.topY, 37, P.silverTrim, MAT_METAL);
  clearBox(g, 115, 20, 30, 121, 32, 38);
  setBox(g, 116, 20, 28, 120, 22, 32, PAL.censerEmber, MAT_LAMP);

  // 4. Sixteen Recessed Zero-Occlusion Elven Lancet Windows
  // Front (4)
  addElvenWindow(g, 'front', PLAN_D, 34, 44, 34, 52, P, glassSpecs);
  addElvenWindow(g, 'front', PLAN_D, 116, 126, 34, 52, P, glassSpecs);
  addElvenWindow(g, 'front', PLAN_D, 34, 44, 72, 90, P, glassSpecs);
  addElvenWindow(g, 'front', PLAN_D, 116, 126, 72, 90, P, glassSpecs);
  // Rear (4)
  addElvenWindow(g, 'rear', PLAN_C - 4, 34, 42, 34, 52, P, glassSpecs);
  addElvenWindow(g, 'rear', PLAN_C - 5, 75, 85, 34, 52, P, glassSpecs);
  addElvenWindow(g, 'rear', PLAN_C - 4, 34, 42, 72, 90, P, glassSpecs);
  addElvenWindow(g, 'rear', PLAN_C, 98, 106, 72, 90, P, glassSpecs);
  // Left (4)
  addElvenWindow(g, 'left', PLAN_A, 36, 46, 34, 52, P, glassSpecs);
  addElvenWindow(g, 'left', PLAN_A, 106, 116, 34, 52, P, glassSpecs);
  addElvenWindow(g, 'left', PLAN_A, 36, 46, 72, 90, P, glassSpecs);
  addElvenWindow(g, 'left', PLAN_A, 106, 116, 72, 90, P, glassSpecs);
  // Right (4)
  addElvenWindow(g, 'right', PLAN_B, 36, 46, 34, 52, P, glassSpecs);
  addElvenWindow(g, 'right', PLAN_B, 106, 116, 34, 52, P, glassSpecs);
  addElvenWindow(g, 'right', PLAN_B, 36, 46, 72, 90, P, glassSpecs);
  addElvenWindow(g, 'right', PLAN_B, 106, 116, 72, 90, P, glassSpecs);

  // 5. Helical 3D Glowing Rune-Vines & Orchid Blossom Cascades (strictly on window-free & banner-free wall strips!)
  const vineColumns = [
    [25, PLAN_D + 2, 18, 96],
    [135, PLAN_D + 2, 22, 96],
    [49, PLAN_C - 4, 18, 98],
    [94, PLAN_C - 6, 26, 96],
    [126, PLAN_C - 5, 34, 102],
    [PLAN_A - 2, 56, 18, 98],
    [PLAN_A - 2, 96, 26, 96],
    [PLAN_B + 1, 56, 18, 98],
    [PLAN_B + 1, 96, 28, 96],
  ];
  for (const [vx, vz, y0, y1] of vineColumns) {
    setBox(g, vx - 2, y0, vz - 1, vx + 2, y1, vz + 1, P.runeVine, MAT_FOLIAGE);
    if (!isLod1) {
      setBox(g, vx - 1, y0 + 18, vz, vx + 1, y0 + 21, vz + 1, PAL.dewGlow, MAT_LAMP);
      setBox(g, vx - 1, y0 + 42, vz, vx + 1, y0 + 46, vz + 1, P.orchidSilk, MAT_SILK);
    }
  }

  // 6. Four Silver-Brocade & Deep-Orchid Silk Banners on Solid Stepped Piers (`d = +5`, 1x1x1 brass pin rings, `0.00` gap, `declipped: 0`)
  const banW = 0.5; // 8 vox (<= pierWidth 9 vox)
  const banH = 1.25; // 20 vox (y = 70..90, strictly above belt canopy y=66 & below eave brackets y=94!)
  const rodY = 90;
  const mountBanner = (face, plane, uCenter, tint, phase) => {
    const side = face === 'left' || face === 'right';
    const dir = face === 'left' || face === 'rear' ? -1 : 1;
    const wf = semanticWallFrame(g, face, plane, MAT_TIMBER);
    // Heartwood/silver bracket arms + crossbar at d = +5 (proud of steppedPier depth d = +4!)
    wf(uCenter - 1, rodY, 0, uCenter + 1, rodY + 1, 5, P.heartwoodDark, MAT_TIMBER);
    wf(uCenter - 4, rodY, 5, uCenter + 4, rodY + 1, 5, P.silverTrim, MAT_METAL);
    // 1x1x1 contrasting brass pin rings at t = -0.4, 0, +0.4 on outerVox = plane + dir * 5
    const outerVox = plane + dir * 5;
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(uCenter + frac * 8);
      if (side) g.set(outerVox, rodY, cu, PAL.elderwoodLight, MAT_BRASS);
      else g.set(cu, rodY, outerVox, PAL.elderwoodLight, MAT_BRASS);
    }
    const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
    const gx = side ? outerVox + 0.5 + dir * 0.22 : uCenter + 0.5;
    const gz = side ? uCenter + 0.5 : outerVox + 0.5 + dir * 0.22;
    clothSpecs.push({
      gx,
      gy: rodY - (banH * 0.5) / VS,
      gz,
      rot: [0, r4(rotY), 0],
      size: [banW, banH],
      tint,
      pin: 'top',
      amplitude: 0.075,
      phase,
    });
  };
  mountBanner('front', PLAN_D, 52, PAL.brocadeSilver, 0.2);
  mountBanner('front', PLAN_D, 108, PAL.orchidDeep, 1.3);
  mountBanner('left', PLAN_A, MID_Z, PAL.brocadeSilver, 2.4);
  mountBanner('right', PLAN_B, MID_Z, PAL.orchidDeep, 3.5);

  // 7. Tiered Silver-Leaf Curved-Eave Canopy Dome, NE Starlight Blossom Spire & Final Flue Carve
  const domeH = 36;
  for (let step = 0; step < domeH; step += 1) {
    const y = PLATE + step;
    const t = step / domeH;
    const inset = Math.floor(Math.pow(t, 0.85) * 44);
    const x0 = PLAN_A - 5 + inset;
    const x1 = PLAN_B + 5 - inset;
    const z0 = PLAN_C - 5 + inset;
    const z1 = PLAN_D + 5 - inset;
    if (x1 <= x0 + 4 || z1 <= z0 + 4) break;
    setBox(g, x0, y, z0, x1, y, z1, P.silverLeafRoof, MAT_TILE);
    if (step % 8 === 0) {
      setBox(g, x0 - 1, y, z0 - 1, x1 + 1, y, z1 + 1, P.heartwoodWarmXY, MAT_TIMBER);
    }
  }
  // Solid apex cap thickening top 4 courses so finial spire stays 100% 6-connected
  setBox(g, MID_X - 8, 140, MID_Z - 8, MID_X + 8, 144, MID_Z + 8, P.silverLeafRoof, MAT_TILE);
  setBox(g, MID_X - 4, 144, MID_Z - 4, MID_X + 4, 150, MID_Z + 4, P.silverTrim, MAT_METAL);
  setBox(g, MID_X - 2, 151, MID_Z - 2, MID_X + 2, 156, MID_Z + 2, PAL.moonlightBlue, MAT_LAMP);

  // Northeast Starlight Blossom Spire Crown (`x = 108..128, z = 20..40, y = 108..156`)
  setBox(g, 108, 108, 20, 128, 134, 40, P.fluoriteXY, MAT_ASHLAR);
  setBox(g, 106, 133, 18, 130, 136, 42, P.silverLeafRoof, MAT_TILE);
  setBox(g, 111, 137, 23, 125, 152, 37, P.silverLeafRoof, MAT_TILE);
  setBox(g, 112, 102, 24, 124, CENSER_FLUE.topY, 36, P.fluoriteXY, MAT_ASHLAR);
  setBox(g, 111, CENSER_FLUE.topY - 2, 23, 125, CENSER_FLUE.topY, 37, P.silverTrim, MAT_METAL);

  // FINAL PASS: Re-clear censer flue, South portal, and dry Moonwell cavity
  clearBox(g, CENSER_FLUE.x0, 23, CENSER_FLUE.z0, CENSER_FLUE.x1, CENSER_FLUE.topY + 4, CENSER_FLUE.z1);
  clearBox(g, MID_X - 14, 19, PLAN_D - 6, MID_X + 14, 55, PLAN_D + 8);
  clearBox(g, MOONWELL.x0 + 4, MOONWELL.floorY + 1, MOONWELL.z0 + 4, MOONWELL.x1 - 4, MOONWELL.rimY + 2, MOONWELL.z1 - 4);

  // Post-sculpt occupied bounds for exact 0.0000m alignment
  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint,
        opacity: p.opacity,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: cp.amplitude,
        phase: cp.phase,
      }),
    ),
  );

  // Single root inspectGrid capture BEFORE finish(), then omit inspectGrid from finish()!
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const h = finish(idArg || entryId, g, finishCtx, {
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
    fluidContainers,
    fluidSources,
  });

  shiftRootBuffersY(h, ORIGIN_Y);

  // Attach separable canonical-material `moonwell_orchid_chime` kinetic submesh with exact integer voxel offset
  const pChime = attachKineticChild(
    h,
    CHIME_NODE,
    buildOrchidChimeSubGrid(P),
    MID_X - 4,
    CHIME_PIVOT_GY - 13,
    PLAN_D + 3,
    CHIME_PIVOT_GX,
    CHIME_PIVOT_GY,
    CHIME_PIVOT_GZ,
    occ,
    effectiveCtx,
  );

  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze(pChime) }),
  ]);

  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = builtKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.roomKit = roomKit;
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([FLOOR1_M, FLOOR2_M]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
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
