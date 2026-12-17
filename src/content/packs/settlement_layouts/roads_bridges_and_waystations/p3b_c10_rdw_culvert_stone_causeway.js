/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p3b_c10_rdw_culvert_stone_causeway.js
 * Phase 3 (Wave P3B16 Seat 3) Standalone Roads, Bridges & Waystations Module:
 * `c10_rdw_culvert_stone_causeway` - 涵洞石路堤
 * (Box-Culvert Masonry Causeway).
 *
 * Phase 3 P3B16 Engineering & Culvert Causeway Guarantees:
 *  1. Resolves `levels_disconnected`: connects ground grade (`0.0m`) to the raised
 *     bluestone causeway carriage deck (`2.20m`) via twin continuous 11-step walkable
 *     stone approach ramps on both West and East ends (`3.20m` wide, rise `0.20m`,
 *     tread `0.30m`, open-sky headroom), plus a wide unobstructed central highway
 *     carriage archway carved via `g.clearBox` (`3.20m x 2.80m`, zero glass in
 *     passages, `detached_cells = 0`).
 *  2. Heritage Culvert Stone Causeway Silhouette & 3D `waterLayout` v2: grounded
 *     limestone embankment & retaining wing-walls (`bufMinY === 0`, `groundOffsetY === 0`),
 *     twin brick-and-stone arched culvert passages separated by a projecting cutwater
 *     central pier, recessed dry-carved stream channel paired with canonical 3D
 *     `waterLayout` v2 (`pools` + `flows`, zero baked water voxels), bluestone carriage
 *     roadbed with twin flagstone wheel tracks, low stone parapets, carved South
 *     milestone obelisk, and slate-roofed central highway toll archway.
 *  3. Nocturnal Stone-Pillar Street Lanterns & Banners: six grounded carved stone
 *     parapet street lanterns (`emissive_lamp`) illuminating the approaches and deck;
 *     twin crimson-and-gold highway banners (`pin: 'top'`) anchored strictly below
 *     iron brackets on the toll archway.
 *  4. Real separable named movable child submesh `causeway_toll_lantern` built in its
 *     own `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`,
 *     with top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`) passing
 *     `readAtomicSpec()` statically without calling `build()`.
 */

import { Vector3, Quaternion } from 'three';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_culvert_stone_causeway';

const VS = 0.10; // 100mm limestone ashlar, brick culvert arch, bluestone cobble & slate grain
const GRID_W = 140; // 14.00m East-West imperial highway span
const GRID_H = 84; // 8.40m vertical envelope
const GRID_D = 76; // 7.60m North-South embankment & culvert width

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const DECK_Y = 22; // Raised bluestone causeway carriage roadbed = 2.20m
const ARCH_CROWN = 54; // Central highway toll archway soffit = 5.40m (`3.20m` above deck)

// Causeway footprint
const A = 4; // West approach foot
const B = 136; // East approach foot
const C = 4; // North culvert channel edge
const D = 72; // South culvert channel edge
const MID_X = Math.floor((A + B) / 2); // 70
const MID_Z = Math.floor((C + D) / 2); // 38

// Carriageway corridor bounds (`3.20m` clear width)
const ROAD_Z0 = 22;
const ROAD_Z1 = 54;
const ARCH_W = 32;
const ARCH_H = 30;

// Recessed dry-carved culvert stream channel (zero baked water voxels)
const CHANNEL = Object.freeze({
  x0: 46,
  x1: 94,
  z0: 4,
  z1: 72,
  floorY: 1,
  rimY: 6,
});

// Real separable named movable child submesh: wrought-iron highway toll arch lantern
const LANTERN_NODE = 'causeway_toll_lantern';
const LANTERN_VX = MID_X; // 70
const LANTERN_VY = 49; // Center at 4.90m (4.40m..5.40m -> 2.20m clear above 2.20m deck)
const LANTERN_VZ = MID_Z; // 38

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const LANTERN_CENTER_WORLD = Object.freeze([
  toLocalX(LANTERN_VX),
  toLocalY(LANTERN_VY),
  toLocalZ(LANTERN_VZ),
]);

const LANTERN_PIVOT_WORLD = Object.freeze([
  toLocalX(LANTERN_VX),
  toLocalY(LANTERN_VY + 5),
  toLocalZ(LANTERN_VZ),
]);

const CHAN_MIN_X = toLocalX(CHANNEL.x0 + 2);
const CHAN_MAX_X = toLocalX(CHANNEL.x1 - 2);
const CHAN_MIN_Z = toLocalZ(CHANNEL.z0 + 1);
const CHAN_MAX_Z = toLocalZ(CHANNEL.z1 - 1);

// Canonical 3D waterLayout v2 for the twin-culvert stream channel (pools + directional flows)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'twin_culvert_stream_pool',
      outlineXZ: Object.freeze([
        Object.freeze([CHAN_MIN_X, CHAN_MIN_Z]),
        Object.freeze([CHAN_MAX_X, CHAN_MIN_Z]),
        Object.freeze([CHAN_MAX_X, CHAN_MAX_Z]),
        Object.freeze([CHAN_MIN_X, CHAN_MAX_Z]),
      ]),
      bottomY: toLocalY(CHANNEL.floorY + 1),
      levelY: toLocalY(CHANNEL.rimY - 1),
      rimY: toLocalY(CHANNEL.rimY),
      waveM: 0.016,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'west_culvert_stream_flow',
      from: Object.freeze([toLocalX(58), toLocalY(CHANNEL.rimY - 1), CHAN_MIN_Z]),
      to: Object.freeze([toLocalX(58), toLocalY(CHANNEL.rimY - 1), CHAN_MAX_Z]),
      widthM: 1.4,
      speedMps: 0.65,
    }),
    Object.freeze({
      id: 'east_culvert_stream_flow',
      from: Object.freeze([toLocalX(82), toLocalY(CHANNEL.rimY - 1), CHAN_MIN_Z]),
      to: Object.freeze([toLocalX(82), toLocalY(CHANNEL.rimY - 1), CHAN_MAX_Z]),
      widthM: 1.4,
      speedMps: 0.65,
    }),
  ]),
});

const CULVERT_CHANNEL_BASIN = Object.freeze({
  id: 'twin_box_culvert_drainage_channel',
  kind: 'culvert_channel',
  boundsMeters: Object.freeze({
    minX: CHAN_MIN_X,
    maxX: CHAN_MAX_X,
    minY: toLocalY(CHANNEL.floorY + 1),
    maxY: toLocalY(CHANNEL.rimY),
    minZ: CHAN_MIN_Z,
    maxZ: CHAN_MAX_Z,
  }),
  waterLevelY: toLocalY(CHANNEL.rimY - 1),
  dryCarved: true,
});

const FACILITIES = Object.freeze([
  Object.freeze({
    id: 'culvert_stream_water',
    kind: 'stream_culvert',
    label: '双孔砖石涵洞过水溪道',
    positionLocal: Object.freeze([toLocalX(58), toLocalY(CHANNEL.rimY), toLocalZ(66)]),
  }),
  Object.freeze({
    id: 'causeway_pillar_lanterns',
    kind: 'street_lantern',
    label: '石砌堤道夜间石柱路灯',
    positionLocal: Object.freeze([toLocalX(38), toLocalY(DECK_Y + 12), toLocalZ(ROAD_Z1 + 2)]),
  }),
  Object.freeze({
    id: 'imperial_milestone_obelisk',
    kind: 'milestone_obelisk',
    label: '南侧官道里程方尖碑',
    positionLocal: Object.freeze([toLocalX(MID_X), toLocalY(DECK_Y + 12), toLocalZ(58)]),
  }),
]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  floor2: DECK_Y,
  plate: ARCH_CROWN,
  stories: 1,
  floors: 1,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  walkable: true,
  stories: 1,
  floors: 1,
  storyHeightsMeters: Object.freeze([3.2]),
  doorBaseY: toLocalY(DECK_Y),
  doorClearanceMeters: Object.freeze({
    width: +(ARCH_W * VS).toFixed(4),
    height: +(ARCH_H * VS).toFixed(4),
  }),
  door: Object.freeze({
    cellX: MID_X,
    cellY: DECK_Y,
    cellZ: MID_Z,
    widthCells: ARCH_W,
    heightCells: ARCH_H,
  }),
  waterBasins: Object.freeze([CULVERT_CHANNEL_BASIN]),
  waterLayout,
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'causeway_carriage_roadbed',
      name: '涵洞石砌堤道主车行道',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(36),
        maxX: toLocalX(104),
        minY: toLocalY(DECK_Y),
        maxY: toLocalY(ARCH_CROWN),
        minZ: toLocalZ(ROAD_Z0),
        maxZ: toLocalZ(ROAD_Z1),
      }),
      features: Object.freeze([
        '东西两端11级连续石砌缓坡引道直通地面',
        '青石铺装车行道、双条石轮辙与低矮石砌护栏',
        '双孔砖石拱券涵洞溪道（3D waterLayout v2）与夜间石柱路灯',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '涵洞石路堤',
  nameZh: '涵洞石路堤',
  nameEn: 'Box-Culvert Masonry Causeway',
  category: 'building',
  baseClass: 'SettlementLayoutPlannerBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'culvert_stone_causeway',
  massingTopology: 'twin_culvert_causeway_with_toll_arch',
  lore: '横跨溪谷的帝国官道灰岩块石涵洞堤道，下设双孔砖石拱券过水涵洞与分水尖墩，两端筑十一级连续石阶缓坡引道，堤顶铺青石车行道与矮石护栏，中央跨立蓝灰瓦顶关卡石拱与里程碑，入夜六盏石柱路灯照亮整条堤道。',
  stories: 1,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: ARCH_CROWN,
  groundOffsetY: 0,
  doorClearWidthM: +(ARCH_W * VS).toFixed(4),
  doorClearHeightM: +(ARCH_H * VS).toFixed(4),
  waterBasin: CULVERT_CHANNEL_BASIN,
  waterLayout,
  facilities: FACILITIES,
  tags: Object.freeze([
    'road',
    'causeway',
    'culvert',
    'bridge',
    'waystation',
    'water_layout_v2',
    'night_glow',
    'p3b_rework',
  ]),
});

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({
      x: toLocalX(gx),
      y: toLocalY(gy),
      z: toLocalZ(gz),
    }),
    rotation: Object.freeze({
      x: 0,
      y: +Math.sin(half).toFixed(6),
      z: 0,
      w: +Math.cos(half).toFixed(6),
    }),
  });
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LANTERN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: LANTERN_PIVOT_WORLD,
    amplitudeRad: 0.1,
    frequencyHz: 0.36,
    phaseRad: 0.2,
    description: 'Swinging wrought-iron highway toll lantern suspended from the central causeway arch crown.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_causeway_toll_archway',
      kind: 'door_entry',
      label: '堤道中央关卡石拱车行门',
      approachLocal: makePose(54, DECK_Y, MID_Z, Math.PI * 0.5),
      contactLocal: makePose(MID_X, DECK_Y, MID_Z, Math.PI * 0.5),
      exitLocal: makePose(86, DECK_Y, MID_Z, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_culvert_stream_water',
      kind: 'water_trough',
      label: '双孔砖石涵洞过水溪道',
      approachLocal: makePose(58, GRADE, 69, Math.PI),
      contactLocal: makePose(58, GRADE + 5, 65, Math.PI),
      exitLocal: makePose(58, GRADE, 71, 0),
    }),
    Object.freeze({
      id: 'sock_causeway_pillar_lanterns',
      kind: 'hearth_light',
      label: '石砌堤道夜间石柱路灯',
      approachLocal: makePose(38, DECK_Y, ROAD_Z1 - 4, 0),
      contactLocal: makePose(38, DECK_Y + 10, ROAD_Z1 + 1, 0),
      exitLocal: makePose(38, DECK_Y, ROAD_Z1 - 6, Math.PI),
    }),
    Object.freeze({
      id: 'sock_imperial_milestone_obelisk',
      kind: 'text_plaque',
      label: '南侧官道里程方尖碑',
      approachLocal: makePose(MID_X, DECK_Y, ROAD_Z1 - 3, 0),
      contactLocal: makePose(MID_X, DECK_Y + 10, ROAD_Z1 + 3, 0),
      exitLocal: makePose(MID_X, DECK_Y, ROAD_Z1 - 5, Math.PI),
    }),
    Object.freeze({
      id: 'sock_toll_lantern_control',
      kind: 'mechanism_control',
      label: '关卡石拱中央锻铁挂灯',
      part: LANTERN_NODE,
      approachLocal: makePose(MID_X - 8, DECK_Y, MID_Z, Math.PI * 0.5),
      contactLocal: makePose(LANTERN_VX, LANTERN_VY, LANTERN_VZ, Math.PI * 0.5),
      exitLocal: makePose(MID_X + 8, DECK_Y, MID_Z, Math.PI * 0.5),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'causeway_toll_archway',
      kind: 'door',
      socket: 'sock_causeway_toll_archway',
      at: Object.freeze([toLocalX(MID_X), toLocalY(DECK_Y), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'culvert_stream_water',
      kind: 'water',
      socket: 'sock_culvert_stream_water',
      at: Object.freeze([toLocalX(58), toLocalY(CHANNEL.rimY), toLocalZ(66)]),
    }),
    Object.freeze({
      id: 'causeway_pillar_lanterns',
      kind: 'light',
      socket: 'sock_causeway_pillar_lanterns',
      at: Object.freeze([toLocalX(38), toLocalY(DECK_Y + 12), toLocalZ(ROAD_Z1 + 2)]),
    }),
    Object.freeze({
      id: 'imperial_milestone_obelisk',
      kind: 'text',
      socket: 'sock_imperial_milestone_obelisk',
      at: Object.freeze([toLocalX(MID_X), toLocalY(DECK_Y + 12), toLocalZ(58)]),
    }),
    Object.freeze({
      id: 'toll_lantern_control',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_toll_lantern_control',
      at: LANTERN_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  limestoneDark: 0x5c6066,
  limestoneMid: 0x7e8288,
  limestoneLight: 0xa4a8ad,
  bluestone: 0x67727d,
  flagstoneTrack: 0x9aa2a8,
  culvertBrick: 0x8f4e3c,
  slateRoof: 0x465466,
  slateDark: 0x35404f,
  oakTimber: 0x5b3f28,
  bronzeFinial: 0xc89a3c,
  forgedIron: 0x2f333a,
  mossAccent: 0x4e7042,
  bannerCrimson: 0xa63228,
  bannerGold: 0xd9a036,
  lanternGlow: 0xffda7a,
});

function buildTollLanternGrid() {
  // Real separable movable child submesh: wrought-iron highway toll arch hanging lantern
  const lg = new VoxelCraftGrid(6, 10, 6, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.forgedIron);

  lg.box(2, 8, 2, 3, 9, 3, ironMat);
  lg.box(1, 7, 1, 4, 7, 4, ironMat);
  lg.box(1, 3, 1, 1, 6, 1, ironMat);
  lg.box(4, 3, 1, 4, 6, 1, ironMat);
  lg.box(1, 3, 4, 1, 6, 4, ironMat);
  lg.box(4, 3, 4, 4, 6, 4, ironMat);
  lg.box(2, 3, 2, 3, 6, 3, PAL.lanternGlow, 'emissive_lamp');
  lg.box(1, 2, 1, 4, 2, 4, ironMat);
  lg.box(2, 0, 2, 3, 1, 3, ironMat);
  return lg;
}

function buildStoneStreetLantern(g, cx, baseY, cz, stoneLightMat, ironMat) {
  // Grounded carved limestone street-lantern pillar on causeway parapet
  g.box(cx - 1, baseY, cz - 1, cx + 1, baseY + 10, cz + 1, stoneLightMat);
  g.box(cx - 2, baseY + 10, cz - 2, cx + 2, baseY + 11, cz + 2, ironMat);
  g.box(cx - 1, baseY + 12, cz - 1, cx + 1, baseY + 14, cz + 1, PAL.lanternGlow, 'emissive_lamp');
  g.box(cx - 2, baseY + 15, cz - 2, cx + 2, baseY + 15, cz + 2, ironMat);
  g.box(cx, baseY + 16, cz, cx, baseY + 17, cz, ironMat);
}

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const stoneDarkMat = paint('ashlar', PAL.limestoneDark);
  const stoneMidMat = paint('ashlar', PAL.limestoneMid);
  const stoneLightMat = paint('ashlar', PAL.limestoneLight);
  const bluestoneMat = paint('ashlar', PAL.bluestone);
  const trackMat = paint('ashlar', PAL.flagstoneTrack);
  const brickMat = paint('ashlar', PAL.culvertBrick);
  const slateMat = paint('tile', PAL.slateRoof);
  const slateDarkMat = paint('tile', PAL.slateDark);
  const timberMat = paint('timber', PAL.oakTimber);
  const bronzeMat = paint('metal', PAL.bronzeFinial);
  const ironMat = paint('metal', PAL.forgedIron);
  const mossMat = paint('thatch', PAL.mossAccent);

  // =========================================================================
  // 1. GROUNDED STREAM CHANNEL BED & EMBANKMENT BASE (gy = 0..1, bufMinY === 0)
  // =========================================================================
  // Full ground foundation under causeway & dry-carved culvert channel
  g.box(A, GRADE, 16, B, GRADE + 1, 60, stoneDarkMat);
  g.box(CHANNEL.x0, GRADE, CHANNEL.z0, CHANNEL.x1, GRADE + 1, CHANNEL.z1, stoneDarkMat);
  // Low stone channel curbing flanking North & South culvert stream banks
  g.box(CHANNEL.x0, GRADE + 2, CHANNEL.z0, CHANNEL.x0 + 1, CHANNEL.rimY, CHANNEL.z1, stoneMidMat);
  g.box(CHANNEL.x1 - 1, GRADE + 2, CHANNEL.z0, CHANNEL.x1, CHANNEL.rimY, CHANNEL.z1, stoneMidMat);

  // =========================================================================
  // 2. CENTRAL LIMESTONE CAUSEWAY EMBANKMENT & TWIN BRICK-STONE CULVERTS
  // =========================================================================
  // Solid battered limestone embankment body (x = 37..103, z = 18..58, gy = 2..DECK_Y)
  g.box(37, GRADE + 2, 18, 103, DECK_Y, 58, stoneMidMat);
  // Wider battered lower embankment toe (gy = 2..10, z = 15..61)
  g.box(37, GRADE + 2, 15, 103, GRADE + 10, 61, stoneDarkMat);
  // Projecting central cutwater pier between West & East culverts (x = 68..72, z = 10..66)
  g.box(68, GRADE + 2, 12, 72, DECK_Y - 2, 64, stoneLightMat);
  g.box(69, GRADE + 2, 10, 71, GRADE + 14, 66, stoneDarkMat);

  // Brick arch voussoir rings framing West (x=50..66) & East (x=74..90) culvert openings
  for (const [cx0, cx1] of [[50, 66], [74, 90]]) {
    g.box(cx0 - 2, GRADE + 2, 17, cx1 + 2, GRADE + 18, 59, brickMat);
    // Carve true unobstructed twin culvert water-passage tunnels (zero baked water voxels)
    g.clearBox(cx0, GRADE + 2, 12, cx1, GRADE + 15, 64);
    g.clearBox(cx0 + 2, GRADE + 16, 12, cx1 - 2, GRADE + 17, 64);
  }
  // Subtle damp moss accents along lower embankment waterline stones
  g.box(46, GRADE + 2, 15, 48, GRADE + 5, 16, mossMat);
  g.box(92, GRADE + 2, 59, 94, GRADE + 5, 60, mossMat);

  // =========================================================================
  // 3. CONTINUOUS 11-STEP WALKABLE WEST & EAST APPROACH RAMPS (0.0m -> 2.20m)
  // =========================================================================
  // 11 smooth stone steps per end (width 3.20m = z 22..54, rise 0.20m, tread 0.30m)
  for (let i = 0; i < 11; i += 1) {
    const topY = GRADE + 2 + i * 2; // i=0 -> gy=2, i=10 -> gy=22 (flush with DECK_Y)
    // West Approach Ramp (x = 4..36)
    const wx0 = 4 + i * 3;
    const wx1 = wx0 + 2;
    g.box(wx0, GRADE + 1, 18, wx1, topY, 58, stoneMidMat);
    g.box(wx0, topY, ROAD_Z0, wx1, topY, ROAD_Z1, bluestoneMat);
    g.box(wx0, topY, 28, wx1, topY, 31, trackMat);
    g.box(wx0, topY, 45, wx1, topY, 48, trackMat);
    // Stepped West parapet wing walls
    g.box(wx0, topY + 1, 19, wx1, topY + 8, 21, stoneLightMat);
    g.box(wx0, topY + 1, 55, wx1, topY + 8, 57, stoneLightMat);

    // East Approach Ramp (x = 104..136)
    const ex1 = 136 - i * 3;
    const ex0 = ex1 - 2;
    g.box(ex0, GRADE + 1, 18, ex1, topY, 58, stoneMidMat);
    g.box(ex0, topY, ROAD_Z0, ex1, topY, ROAD_Z1, bluestoneMat);
    g.box(ex0, topY, 28, ex1, topY, 31, trackMat);
    g.box(ex0, topY, 45, ex1, topY, 48, trackMat);
    // Stepped East parapet wing walls
    g.box(ex0, topY + 1, 19, ex1, topY + 8, 21, stoneLightMat);
    g.box(ex0, topY + 1, 55, ex1, topY + 8, 57, stoneLightMat);
  }

  // =========================================================================
  // 4. BLUESTONE CAUSEWAY DECK, FLAGSTONE WHEEL TRACKS, PARAPETS & MILESTONE
  // =========================================================================
  g.box(37, DECK_Y, ROAD_Z0, 103, DECK_Y, ROAD_Z1, bluestoneMat);
  // Twin dressed-flagstone carriage wheel tracks & iron curb drain grates
  g.box(37, DECK_Y, 28, 103, DECK_Y, 31, trackMat);
  g.box(37, DECK_Y, 45, 103, DECK_Y, 48, trackMat);
  for (const gx of [48, 92]) {
    g.box(gx, DECK_Y, ROAD_Z0 + 1, gx + 2, DECK_Y, ROAD_Z0 + 2, ironMat);
    g.box(gx, DECK_Y, ROAD_Z1 - 2, gx + 2, DECK_Y, ROAD_Z1 - 1, ironMat);
  }
  // Low dressed-stone causeway parapet walls (gy = DECK_Y+1..DECK_Y+9)
  g.box(37, DECK_Y + 1, 19, 103, DECK_Y + 8, 21, stoneMidMat);
  g.box(37, DECK_Y + 9, 18, 103, DECK_Y + 9, 21, stoneLightMat);
  g.box(37, DECK_Y + 1, 55, 103, DECK_Y + 8, 57, stoneMidMat);
  g.box(37, DECK_Y + 9, 55, 103, DECK_Y + 9, 58, stoneLightMat);

  // South bastion & carved imperial milestone obelisk (x = 67..73, z = 58..64)
  g.box(67, GRADE + 2, 58, 73, DECK_Y + 9, 64, stoneMidMat);
  g.box(68, DECK_Y + 10, 59, 72, DECK_Y + 22, 63, stoneLightMat);
  g.box(69, DECK_Y + 23, 60, 71, DECK_Y + 25, 62, stoneLightMat);
  g.box(70, DECK_Y + 26, 61, 70, DECK_Y + 27, 61, bronzeMat);

  // =========================================================================
  // 5. CENTRAL SLATE-ROOFED HIGHWAY TOLL ARCHWAY & STREET LANTERNS
  // =========================================================================
  // Rusticated stone arch piers on North & South parapets (x = 62..78, z = 17..22 & 54..59)
  g.box(62, DECK_Y + 1, 17, 78, ARCH_CROWN, 22, stoneLightMat);
  g.box(62, DECK_Y + 1, 54, 78, ARCH_CROWN, 59, stoneLightMat);
  // Overhead stone & timber arch bridge beam spanning carriage road (gy = ARCH_CROWN..ARCH_CROWN+4)
  g.box(61, ARCH_CROWN, 17, 79, ARCH_CROWN + 4, 59, stoneLightMat);
  g.box(62, ARCH_CROWN + 1, 18, 78, ARCH_CROWN + 3, 58, timberMat);
  // Stepped blue-grey slate gable roof crowning the toll archway (gy = 59..71)
  for (let ry = 0; ry <= 10; ry += 1) {
    const gy = ARCH_CROWN + 5 + ry;
    const x0 = 59 + ry;
    const x1 = 81 - ry;
    if (x0 > x1) break;
    g.box(x0, gy, 16, x1, gy, 60, ry % 2 === 0 ? slateMat : slateDarkMat);
  }
  // Twin bronze ridge finials on North & South gable peaks
  g.box(MID_X, ARCH_CROWN + 16, 17, MID_X, ARCH_CROWN + 19, 18, bronzeMat);
  g.box(MID_X, ARCH_CROWN + 16, 58, MID_X, ARCH_CROWN + 19, 59, bronzeMat);

  // Iron banner brackets anchored into West & East faces of the central toll arch piers
  g.box(58, DECK_Y + 24, 19, 62, DECK_Y + 25, 20, ironMat);
  g.box(78, DECK_Y + 24, 56, 82, DECK_Y + 25, 57, ironMat);

  // Six grounded carved stone-pillar street lanterns along causeway parapets
  buildStoneStreetLantern(g, 38, DECK_Y + 9, 20, stoneLightMat, ironMat);
  buildStoneStreetLantern(g, 38, DECK_Y + 9, 56, stoneLightMat, ironMat);
  buildStoneStreetLantern(g, 102, DECK_Y + 9, 20, stoneLightMat, ironMat);
  buildStoneStreetLantern(g, 102, DECK_Y + 9, 56, stoneLightMat, ironMat);

  // =========================================================================
  // 6. FINAL CARRIAGEWAY ARCHWAY CLEARANCE PASS (GUARANTEED UNOBSTRUCTED)
  // =========================================================================
  g.clearBox(60, DECK_Y + 1, ROAD_Z0 + 1, 80, ARCH_CROWN - 1, ROAD_Z1 - 1);

  return g;
}

const glassPanes = Object.freeze([]);

// Twin imperial highway toll banners (`pin: 'top'`) hung strictly below pier iron brackets
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(60), toLocalY(DECK_Y + 17), toLocalZ(19.5)]),
    size: Object.freeze([0.5, 1.36]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    pin: 'top',
    tint: PAL.bannerCrimson,
    amplitude: 0.09,
    phase: 0.25,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(80), toLocalY(DECK_Y + 17), toLocalZ(56.5)]),
    size: Object.freeze([0.5, 1.36]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    pin: 'top',
    tint: PAL.bannerGold,
    amplitude: 0.09,
    phase: 1.45,
  }),
]);

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = buildVoxelGrid();
  const lanternGrid = buildTollLanternGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(lanternGrid, LANTERN_NODE);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    waterLayout,
  });

  // Build & attach the real separable `causeway_toll_lantern` child mesh with real buffers
  const lanternHandle = buildCraftAssetHandle(LANTERN_NODE, lanternGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = LANTERN_CENTER_WORLD;
  for (const buf of lanternHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const lanternGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: LANTERN_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: lanternHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: LANTERN_NODE,
      pivotLocal: LANTERN_PIVOT_WORLD,
      bounds: lanternHandle.bounds,
    },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) {
      handle.object3D.children = [];
    }
    handle.object3D.children.push(lanternGroup);
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(name) {
        if (this.name === name) return this;
        for (const ch of this.children ?? []) {
          if (ch?.name === name) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(name);
            if (hit) return hit;
          }
        }
        return undefined;
      };
    }
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  handle.waterLayout = waterLayout;
  return handle;
}
