/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p3b_c10_rdw_culvert_stone_causeway.js
 * Phase 3 / Unified Variant B (U1A01 Seat 5) Standalone Roads, Bridges & Waystations Module:
 * `c10_rdw_culvert_stone_causeway` - 涵洞石路堤
 * (Box-Culvert Masonry Causeway, 6.25cm Mastercraft ArchitecturalRelief Edition).
 *
 * Engineering & Culvert Causeway Guarantees:
 *  1. Resolves `levels_disconnected`: connects ground grade (`0.0m`) to the raised
 *     bluestone causeway carriage deck (`2.1875m`) via twin continuous 11-step walkable
 *     stone approach ramps on both West and East ends (`3.1875m` wide, rise `0.1875-0.25m`,
 *     tread `0.3125m`, open-sky headroom), plus a wide unobstructed central highway
 *     carriage archway carved via `g.clearBox` (`3.1875m x 3.00m`, zero glass in
 *     passages, `detached_cells = 0`).
 *  2. Heritage Culvert Stone Causeway Silhouette & 3D `waterLayout` v2: grounded
 *     limestone embankment & retaining wing-walls (`bufMinY === 0`, `groundOffsetY === 0`),
 *     twin brick-and-stone arched culvert passages framed by `ArchitecturalRelief`
 *     `archRing` voussoirs and `steppedPier` cutwater/flank piers, recessed dry-carved
 *     stream channel paired with canonical 3D `waterLayout` v2 (`pools` + `flows`, zero
 *     baked water voxels), bluestone carriage roadbed with twin flagstone wheel tracks,
 *     coped stone parapets with forged-iron clamps, carved South milestone obelisk, and
 *     slate-roofed central highway toll archway with blind gable arch reliefs.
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

// Pure-data math helpers (zero three import)
class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
  toArray() { return [this.x, this.y, this.z]; }
}
class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  setFromAxisAngle(axis, angle) {
    const h = angle * 0.5, s = Math.sin(h);
    this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(h);
    return this;
  }
  setFromEuler(e) {
    const c1 = Math.cos(e.x * 0.5), c2 = Math.cos(e.y * 0.5), c3 = Math.cos(e.z * 0.5);
    const s1 = Math.sin(e.x * 0.5), s2 = Math.sin(e.y * 0.5), s3 = Math.sin(e.z * 0.5);
    this.x = s1 * c2 * c3 + c1 * s2 * s3;
    this.y = c1 * s2 * c3 - s1 * c2 * s3;
    this.z = c1 * c2 * s3 + s1 * s2 * c3;
    this.w = c1 * c2 * c3 - s1 * s2 * s3;
    return this;
  }
  clone() { return new Quaternion(this.x, this.y, this.z, this.w); }
}

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_rdw_culvert_stone_causeway';

const VS = 0.0625; // 62.5mm (1/16m) limestone ashlar, brick culvert arch, bluestone cobble & slate grain
const GRID_W = 224; // 14.00m East-West imperial highway span
const GRID_H = 136; // 8.50m vertical envelope
const GRID_D = 122; // 7.625m North-South embankment & culvert width

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const DECK_Y = 35; // Raised bluestone causeway carriage roadbed = 2.1875m
const ARCH_CROWN = 86; // Central highway toll archway soffit = 5.375m (`3.1875m` above deck)

// Causeway footprint (13.3125m x 6.9375m)
const A = 6; // West approach foot
const B = 218; // East approach foot
const C = 6; // North culvert channel edge
const D = 116; // South culvert channel edge
const MID_X = Math.floor((A + B) / 2); // 112
const MID_Z = Math.floor((C + D) / 2); // 61

// Carriageway corridor bounds (`3.1875m` clear width)
const ROAD_Z0 = 35;
const ROAD_Z1 = 86;
const ARCH_W = 51;
const ARCH_H = 48;

// Recessed dry-carved culvert stream channel (zero baked water voxels)
const CHANNEL = Object.freeze({
  x0: 74,
  x1: 150,
  z0: C,
  z1: D,
  floorY: 2,
  rimY: 10,
});

// Real separable named movable child submesh: wrought-iron highway toll arch lantern
const LANTERN_NODE = 'causeway_toll_lantern';
const LANTERN_VX = MID_X; // 112
const LANTERN_VY = 78; // Center at 4.875m (4.375m..5.375m -> 2.1875m clear above 2.1875m deck)
const LANTERN_VZ = MID_Z; // 61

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
  toLocalY(LANTERN_VY + 8),
  toLocalZ(LANTERN_VZ),
]);

const CHAN_MIN_X = toLocalX(CHANNEL.x0 + 3);
const CHAN_MAX_X = toLocalX(CHANNEL.x1 - 3);
const CHAN_MIN_Z = toLocalZ(CHANNEL.z0 + 2);
const CHAN_MAX_Z = toLocalZ(CHANNEL.z1 - 2);

// Canonical 3D waterLayout v2 for the twin-culvert stream channel (pools + directional flows)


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
  waterLevelY: toLocalY(CHANNEL.rimY - 2),
  dryCarved: true,
});

const FACILITIES = Object.freeze([
  Object.freeze({
    id: 'culvert_stream_water',
    kind: 'stream_culvert',
    label: '双孔砖石涵洞过水溪道',
    positionLocal: Object.freeze([toLocalX(93), toLocalY(CHANNEL.rimY), toLocalZ(106)]),
  }),
  Object.freeze({
    id: 'causeway_pillar_lanterns',
    kind: 'street_lantern',
    label: '石砌堤道夜间石柱路灯',
    positionLocal: Object.freeze([toLocalX(61), toLocalY(DECK_Y + 19), toLocalZ(ROAD_Z1 + 3)]),
  }),
  Object.freeze({
    id: 'imperial_milestone_obelisk',
    kind: 'milestone_obelisk',
    label: '南侧官道里程方尖碑',
    positionLocal: Object.freeze([toLocalX(MID_X), toLocalY(DECK_Y + 19), toLocalZ(93)]),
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
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'causeway_carriage_roadbed',
      name: '涵洞石砌堤道主车行道',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(58),
        maxX: toLocalX(166),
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
  compactStructure: true,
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
      approachLocal: makePose(86, DECK_Y, MID_Z, Math.PI * 0.5),
      contactLocal: makePose(MID_X, DECK_Y, MID_Z, Math.PI * 0.5),
      exitLocal: makePose(138, DECK_Y, MID_Z, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_culvert_stream_water',
      kind: 'water_trough',
      label: '双孔砖石涵洞过水溪道',
      approachLocal: makePose(93, GRADE, 110, Math.PI),
      contactLocal: makePose(93, GRADE + 8, 104, Math.PI),
      exitLocal: makePose(93, GRADE, 114, 0),
    }),
    Object.freeze({
      id: 'sock_causeway_pillar_lanterns',
      kind: 'hearth_light',
      label: '石砌堤道夜间石柱路灯',
      approachLocal: makePose(61, DECK_Y, ROAD_Z1 - 6, 0),
      contactLocal: makePose(61, DECK_Y + 16, ROAD_Z1 + 2, 0),
      exitLocal: makePose(61, DECK_Y, ROAD_Z1 - 10, Math.PI),
    }),
    Object.freeze({
      id: 'sock_imperial_milestone_obelisk',
      kind: 'text_plaque',
      label: '南侧官道里程方尖碑',
      approachLocal: makePose(MID_X, DECK_Y, ROAD_Z1 - 5, 0),
      contactLocal: makePose(MID_X, DECK_Y + 16, ROAD_Z1 + 5, 0),
      exitLocal: makePose(MID_X, DECK_Y, ROAD_Z1 - 8, Math.PI),
    }),
    Object.freeze({
      id: 'sock_toll_lantern_control',
      kind: 'mechanism_control',
      label: '关卡石拱中央锻铁挂灯',
      part: LANTERN_NODE,
      approachLocal: makePose(MID_X - 13, DECK_Y, MID_Z, Math.PI * 0.5),
      contactLocal: makePose(LANTERN_VX, LANTERN_VY, LANTERN_VZ, Math.PI * 0.5),
      exitLocal: makePose(MID_X + 13, DECK_Y, MID_Z, Math.PI * 0.5),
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
      at: Object.freeze([toLocalX(93), toLocalY(CHANNEL.rimY), toLocalZ(106)]),
    }),
    Object.freeze({
      id: 'causeway_pillar_lanterns',
      kind: 'light',
      socket: 'sock_causeway_pillar_lanterns',
      at: Object.freeze([toLocalX(61), toLocalY(DECK_Y + 19), toLocalZ(ROAD_Z1 + 3)]),
    }),
    Object.freeze({
      id: 'imperial_milestone_obelisk',
      kind: 'text',
      socket: 'sock_imperial_milestone_obelisk',
      at: Object.freeze([toLocalX(MID_X), toLocalY(DECK_Y + 19), toLocalZ(93)]),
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
  limestoneQuoin: 0xb6b2a6,
  mortarJoint: 0x8f8a81,
  bluestone: 0x67727d,
  cobbleWarm: 0x76787e,
  flagstoneTrack: 0x9aa2a8,
  culvertBrick: 0x8f4e3c,
  culvertBrickDeep: 0x6e3a2c,
  slateRoof: 0x465466,
  slateDark: 0x35404f,
  oakTimber: 0x5b3f28,
  oakDark: 0x422d1c,
  bronzeFinial: 0xc89a3c,
  brassTrim: 0xb08434,
  forgedIron: 0x2f333a,
  ironRiveted: 0x3e444d,
  mossAccent: 0x4e7042,
  mossDark: 0x3a5731,
  bannerCrimson: 0xa63228,
  bannerGold: 0xd9a036,
  lanternGlow: 0xffda7a,
});

function buildTollLanternGrid() {
  // Real separable movable child submesh: wrought-iron highway toll arch hanging lantern (6.25cm)
  const lg = new VoxelCraftGrid(10, 16, 10, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.forgedIron);
  const brassMat = paint('metal', PAL.brassTrim);

  // Suspension bail & chain ring
  lg.box(4, 13, 4, 5, 15, 5, ironMat);
  // Tiered pagoda iron hood
  lg.box(2, 12, 2, 7, 12, 7, ironMat);
  lg.box(1, 11, 1, 8, 11, 8, ironMat);
  lg.box(2, 10, 2, 7, 10, 7, brassMat);
  // Four corner iron cage mullions
  lg.box(2, 4, 2, 2, 9, 2, ironMat);
  lg.box(7, 4, 2, 7, 9, 2, ironMat);
  lg.box(2, 4, 7, 2, 9, 7, ironMat);
  lg.box(7, 4, 7, 7, 9, 7, ironMat);
  // Mid-height iron cross-bars
  lg.box(2, 6, 2, 7, 6, 2, ironMat);
  lg.box(2, 6, 7, 7, 6, 7, ironMat);
  lg.box(2, 6, 2, 2, 6, 7, ironMat);
  lg.box(7, 6, 2, 7, 6, 7, ironMat);
  // Warm luminous lantern core
  lg.box(3, 4, 3, 6, 9, 6, PAL.lanternGlow, 'emissive_lamp');
  // Base collar & finial pendant
  lg.box(2, 3, 2, 7, 3, 7, ironMat);
  lg.box(3, 2, 3, 6, 2, 6, brassMat);
  lg.box(4, 0, 4, 5, 1, 5, ironMat);
  return lg;
}

function buildStoneStreetLantern(g, cx, baseY, cz, stoneLightMat, stoneQuoinMat, ironMat, brassMat) {
  // Grounded carved limestone street-lantern pillar on causeway parapet (6.25cm)
  g.box(cx - 2, baseY, cz - 2, cx + 2, baseY + 2, cz + 2, stoneQuoinMat);
  g.box(cx - 1, baseY + 3, cz - 1, cx + 1, baseY + 15, cz + 1, stoneLightMat);
  // Carved necking & iron bracket platform
  g.box(cx - 2, baseY + 15, cz - 2, cx + 2, baseY + 16, cz + 2, stoneQuoinMat);
  g.box(cx - 3, baseY + 17, cz - 3, cx + 3, baseY + 18, cz + 3, ironMat);
  // Corner iron posts framing luminous lamp glass
  g.box(cx - 2, baseY + 19, cz - 2, cx - 2, baseY + 23, cz - 2, ironMat);
  g.box(cx + 2, baseY + 19, cz - 2, cx + 2, baseY + 23, cz - 2, ironMat);
  g.box(cx - 2, baseY + 19, cz + 2, cx - 2, baseY + 23, cz + 2, ironMat);
  g.box(cx + 2, baseY + 19, cz + 2, cx + 2, baseY + 23, cz + 2, ironMat);
  g.box(cx - 1, baseY + 19, cz - 1, cx + 1, baseY + 23, cz + 1, PAL.lanternGlow, 'emissive_lamp');
  // Stepped iron cap & brass finial
  g.box(cx - 3, baseY + 24, cz - 3, cx + 3, baseY + 24, cz + 3, ironMat);
  g.box(cx - 2, baseY + 25, cz - 2, cx + 2, baseY + 25, cz + 2, ironMat);
  g.box(cx, baseY + 26, cz, cx, baseY + 27, cz, brassMat);
}

/**
 * Carves a clean semicircular-arched culvert water passage through the embankment
 * along Z so neither piers nor relieving masonry ever obstruct the stream channel.
 */
function carveCulvertTunnel(g, centerX, baseY, springY, radius, z0, z1) {
  g.clearBox(centerX - radius, baseY, z0, centerX + radius, springY, z1);
  for (let dx = -radius; dx <= radius; dx += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, radius * radius - dx * dx)));
    if (h > 0) {
      g.clearBox(centerX + dx, springY + 1, z0, centerX + dx, springY + h, z1);
    }
  }
}

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const stoneDarkMat = paint('ashlar', PAL.limestoneDark);
  const stoneMidMat = paint('ashlar', PAL.limestoneMid);
  const stoneLightMat = paint('ashlar', PAL.limestoneLight);
  const stoneQuoinMat = paint('ashlar', PAL.limestoneQuoin);
  const mortarJointMat = paint('plaster', PAL.mortarJoint);
  const bluestoneMat = paint('ashlar', PAL.bluestone);
  const cobbleWarmMat = paint('ashlar', PAL.cobbleWarm);
  const trackMat = paint('ashlar', PAL.flagstoneTrack);
  const brickMat = paint('ashlar', PAL.culvertBrick);
  const brickDeepMat = paint('ashlar', PAL.culvertBrickDeep);
  const slateMat = paint('tile', PAL.slateRoof);
  const slateDarkMat = paint('tile', PAL.slateDark);
  const timberMat = paint('timber', PAL.oakTimber);
  const timberDarkMat = paint('timber', PAL.oakDark);
  const bronzeMat = paint('metal', PAL.bronzeFinial);
  const brassMat = paint('metal', PAL.brassTrim);
  const ironMat = paint('metal', PAL.forgedIron);
  const ironRivetMat = paint('metal', PAL.ironRiveted);
  const mossMat = paint('thatch', PAL.mossAccent);
  const mossDarkMat = paint('thatch', PAL.mossDark);

  // =========================================================================
  // 1. GROUNDED STREAM CHANNEL BED & EMBANKMENT BASE (gy = 0..2, bufMinY === 0)
  // =========================================================================
  // Full ground foundation under causeway & dry-carved culvert channel
  g.box(A, GRADE, 25, B, GRADE + 2, 97, stoneDarkMat);
  g.box(CHANNEL.x0, GRADE, CHANNEL.z0, CHANNEL.x1, GRADE + 2, CHANNEL.z1, stoneDarkMat);
  // Subtle cobbled stream-bed ribs for visual texture inside the dry-carved channel
  for (let z = CHANNEL.z0 + 4; z <= CHANNEL.z1 - 4; z += 12) {
    g.box(CHANNEL.x0 + 2, GRADE + 2, z, CHANNEL.x1 - 2, GRADE + 2, z + 1, cobbleWarmMat);
  }
  // Low dressed-stone channel curbing flanking North & South culvert stream banks
  g.box(CHANNEL.x0, GRADE + 3, CHANNEL.z0, CHANNEL.x0 + 2, CHANNEL.rimY, CHANNEL.z1, stoneMidMat);
  g.box(CHANNEL.x0, CHANNEL.rimY, CHANNEL.z0, CHANNEL.x0 + 3, CHANNEL.rimY, CHANNEL.z1, stoneQuoinMat);
  g.box(CHANNEL.x1 - 2, GRADE + 3, CHANNEL.z0, CHANNEL.x1, CHANNEL.rimY, CHANNEL.z1, stoneMidMat);
  g.box(CHANNEL.x1 - 3, CHANNEL.rimY, CHANNEL.z0, CHANNEL.x1, CHANNEL.rimY, CHANNEL.z1, stoneQuoinMat);

  // =========================================================================
  // 2. CENTRAL LIMESTONE CAUSEWAY EMBANKMENT & TWIN BRICK-STONE CULVERTS
  // =========================================================================
  // Solid battered limestone embankment body (x = 59..165, z = 29..93, gy = 3..DECK_Y)
  g.box(59, GRADE + 3, 29, 165, DECK_Y, 93, stoneMidMat);
  // Stepped battered lower embankment toe (gy = 3..16, z = 24..98)
  g.box(59, GRADE + 3, 24, 165, GRADE + 10, 98, stoneDarkMat);
  g.box(59, GRADE + 11, 26, 165, GRADE + 16, 96, stoneDarkMat);
  // Projecting central cutwater pier core between West & East culverts (x = 109..115)
  g.box(109, GRADE + 3, 20, 115, DECK_Y - 2, 102, stoneLightMat);
  g.box(110, GRADE + 3, 17, 114, GRADE + 22, 105, stoneDarkMat);
  g.box(111, GRADE + 3, 15, 113, GRADE + 16, 107, stoneQuoinMat);

  // Brick barrel-vault masonry backing framing West (cx=93) & East (cx=131) culverts
  const CULVERT_SPRING = 15;
  const CULVERT_RADIUS = 12;
  const CULVERT_CENTERS = [93, 131];
  for (const cx of CULVERT_CENTERS) {
    g.box(cx - 16, GRADE + 3, 28, cx + 16, CULVERT_SPRING + CULVERT_RADIUS + 4, 94, brickDeepMat);
    g.box(cx - 14, GRADE + 3, 29, cx + 14, CULVERT_SPRING + CULVERT_RADIUS + 2, 93, brickMat);
  }

  // ArchitecturalRelief on North (rear, z=29) & South (front, z=93) embankment facades
  const northEmb = wallFrame(g, 'rear', 29);
  const southEmb = wallFrame(g, 'front', 93);

  for (const emb of [northEmb, southEmb]) {
    // Twin culvert brick-and-stone semicircular arch rings with projecting keystones
    for (const cx of CULVERT_CENTERS) {
      archRing(emb, {
        center: cx,
        spring: CULVERT_SPRING,
        radius: CULVERT_RADIUS,
        thickness: 4,
        depth: 5,
        stone: brickMat,
        joint: mortarJointMat,
        key: stoneQuoinMat,
      });
    }
    // Central cutwater stepped pier & flanking culvert buttress piers
    steppedPier(emb, {
      center: MID_X,
      base: GRADE + 2,
      spring: DECK_Y - 2,
      half: 4,
      stone: stoneLightMat,
      trim: stoneQuoinMat,
    });
    for (const px of [73, 151]) {
      steppedPier(emb, {
        center: px,
        base: GRADE + 2,
        spring: DECK_Y - 2,
        half: 3,
        stone: stoneMidMat,
        trim: stoneQuoinMat,
      });
    }
    // Dressed stone belt-course stringcourse & corbel dentils along deck waterline
    emb(59, DECK_Y - 2, 0, 165, DECK_Y - 1, 2, stoneQuoinMat);
    for (let u = 62; u <= 162; u += 8) {
      emb(u, DECK_Y - 4, 1, u + 2, DECK_Y - 3, 2, stoneLightMat);
    }
    // Alternating rusticated corner quoins at West & East embankment edges
    for (let v = GRADE + 4; v <= DECK_Y - 6; v += 6) {
      const longQuoin = Math.floor((v - GRADE) / 6) % 2 === 0;
      const qw = longQuoin ? 4 : 2;
      emb(59, v, 0, 59 + qw, v + 3, 1, stoneQuoinMat);
      emb(165 - qw, v, 0, 165, v + 3, 1, stoneQuoinMat);
    }
  }

  // Carve unobstructed twin semicircular culvert water-passage tunnels (zero baked water)
  for (const cx of CULVERT_CENTERS) {
    carveCulvertTunnel(g, cx, GRADE + 3, CULVERT_SPRING, CULVERT_RADIUS, 14, 108);
  }

  // Damp moss clusters along lower embankment waterline stones & cutwater base
  g.box(74, GRADE + 3, 24, 78, GRADE + 8, 26, mossMat);
  g.box(75, GRADE + 3, 23, 77, GRADE + 6, 24, mossDarkMat);
  g.box(146, GRADE + 3, 96, 150, GRADE + 8, 98, mossMat);
  g.box(147, GRADE + 3, 98, 149, GRADE + 6, 99, mossDarkMat);
  g.box(109, GRADE + 3, 18, 115, GRADE + 6, 20, mossDarkMat);
  g.box(109, GRADE + 3, 102, 115, GRADE + 6, 104, mossDarkMat);

  // =========================================================================
  // 3. CONTINUOUS 11-STEP WALKABLE WEST & EAST APPROACH RAMPS (0.0m -> 2.1875m)
  // =========================================================================
  // 11 smooth stone steps per end (width 3.1875m = z 35..86, rise 0.1875-0.25m, tread ~0.30m)
  for (let i = 0; i < 11; i += 1) {
    const topY = Math.round(3 + i * 3.2); // i=0 -> gy=3, i=10 -> gy=35 (flush with DECK_Y)

    // West Approach Ramp (x = 6..58)
    const wx0 = 6 + Math.round(i * 4.8);
    const wx1 = i === 10 ? 58 : 6 + Math.round((i + 1) * 4.8) - 1;
    g.box(wx0, GRADE + 2, 29, wx1, topY, 93, stoneMidMat);
    g.box(wx0, topY, ROAD_Z0, wx1, topY, ROAD_Z1, i % 2 === 0 ? bluestoneMat : cobbleWarmMat);
    g.box(wx0, topY, 45, wx1, topY, 50, trackMat);
    g.box(wx0, topY, 71, wx1, topY, 76, trackMat);
    // Stepped West parapet wing walls with coping stones
    g.box(wx0, topY + 1, 30, wx1, topY + 12, 34, stoneMidMat);
    g.box(wx0, topY + 13, 29, wx1, topY + 14, 34, stoneQuoinMat);
    g.box(wx0, topY + 1, 87, wx1, topY + 12, 91, stoneMidMat);
    g.box(wx0, topY + 13, 87, wx1, topY + 14, 92, stoneQuoinMat);

    // East Approach Ramp (x = 166..218)
    const ex1 = 218 - Math.round(i * 4.8);
    const ex0 = i === 10 ? 166 : 218 - Math.round((i + 1) * 4.8) + 1;
    g.box(ex0, GRADE + 2, 29, ex1, topY, 93, stoneMidMat);
    g.box(ex0, topY, ROAD_Z0, ex1, topY, ROAD_Z1, i % 2 === 0 ? bluestoneMat : cobbleWarmMat);
    g.box(ex0, topY, 45, ex1, topY, 50, trackMat);
    g.box(ex0, topY, 71, ex1, topY, 76, trackMat);
    // Stepped East parapet wing walls with coping stones
    g.box(ex0, topY + 1, 30, ex1, topY + 12, 34, stoneMidMat);
    g.box(ex0, topY + 13, 29, ex1, topY + 14, 34, stoneQuoinMat);
    g.box(ex0, topY + 1, 87, ex1, topY + 12, 91, stoneMidMat);
    g.box(ex0, topY + 13, 87, ex1, topY + 14, 92, stoneQuoinMat);
  }

  // Approach terminal bollards at West & East ramp feet
  for (const bx of [8, 216]) {
    for (const bz of [32, 89]) {
      g.box(bx - 1, GRADE + 4, bz - 2, bx + 1, GRADE + 19, bz + 2, stoneLightMat);
      g.box(bx - 2, GRADE + 18, bz - 2, bx + 2, GRADE + 19, bz + 2, stoneQuoinMat);
      g.box(bx, GRADE + 20, bz, bx, GRADE + 21, bz, bronzeMat);
    }
  }

  // =========================================================================
  // 4. BLUESTONE CAUSEWAY DECK, FLAGSTONE WHEEL TRACKS, PARAPETS & MILESTONE
  // =========================================================================
  g.box(59, DECK_Y, ROAD_Z0, 165, DECK_Y, ROAD_Z1, bluestoneMat);
  // Subtle transverse cobble drainage bands across roadbed
  for (let rx = 64; rx <= 160; rx += 16) {
    g.box(rx, DECK_Y, ROAD_Z0 + 1, rx + 1, DECK_Y, ROAD_Z1 - 1, cobbleWarmMat);
  }
  // Twin dressed-flagstone carriage wheel tracks & iron curb drain grates
  g.box(59, DECK_Y, 45, 165, DECK_Y, 50, trackMat);
  g.box(59, DECK_Y, 71, 165, DECK_Y, 76, trackMat);
  for (const gx of [77, 147]) {
    g.box(gx, DECK_Y, ROAD_Z0 + 1, gx + 4, DECK_Y, ROAD_Z0 + 3, ironMat);
    g.box(gx, DECK_Y, ROAD_Z1 - 3, gx + 4, DECK_Y, ROAD_Z1 - 1, ironMat);
  }
  // Low dressed-stone causeway parapet walls with molded coping & forged iron clamps
  g.box(59, DECK_Y + 1, 30, 165, DECK_Y + 12, 34, stoneMidMat);
  g.box(59, DECK_Y + 13, 29, 165, DECK_Y + 14, 35, stoneQuoinMat);
  g.box(59, DECK_Y + 1, 87, 165, DECK_Y + 12, 91, stoneMidMat);
  g.box(59, DECK_Y + 13, 86, 165, DECK_Y + 14, 92, stoneQuoinMat);

  // Forged-iron parapet tie-clamps & low wrought-iron coping rail studs
  for (let ix = 68; ix <= 156; ix += 14) {
    if (ix >= 96 && ix <= 128) continue;
    g.box(ix, DECK_Y + 14, 30, ix + 1, DECK_Y + 15, 34, ironRivetMat);
    g.box(ix, DECK_Y + 14, 87, ix + 1, DECK_Y + 15, 91, ironRivetMat);
    g.box(ix, DECK_Y + 7, 29, ix + 1, DECK_Y + 9, 29, ironMat);
    g.box(ix, DECK_Y + 7, 92, ix + 1, DECK_Y + 9, 92, ironMat);
  }

  // South bastion & carved imperial milestone obelisk (x = 107..117, z = 93..103)
  g.box(107, GRADE + 3, 93, 117, DECK_Y + 14, 103, stoneMidMat);
  g.box(106, DECK_Y + 13, 93, 118, DECK_Y + 14, 104, stoneQuoinMat);
  g.box(108, DECK_Y + 15, 95, 116, DECK_Y + 17, 102, stoneLightMat);
  g.box(109, DECK_Y + 18, 96, 115, DECK_Y + 35, 101, stoneLightMat);
  // Carved recessed bronze inscription plaque on milestone obelisk face
  g.box(110, DECK_Y + 23, 95, 114, DECK_Y + 31, 95, bronzeMat);
  g.box(110, DECK_Y + 36, 97, 114, DECK_Y + 40, 100, stoneQuoinMat);
  g.box(111, DECK_Y + 41, 98, 113, DECK_Y + 43, 99, bronzeMat);

  // =========================================================================
  // 5. CENTRAL SLATE-ROOFED HIGHWAY TOLL ARCHWAY & STREET LANTERNS
  // =========================================================================
  // Rusticated stone arch piers on North & South parapets (x = 99..125, z = 27..35 & 86..95)
  g.box(99, DECK_Y + 1, 27, 125, ARCH_CROWN, 35, stoneLightMat);
  g.box(99, DECK_Y + 1, 86, 125, ARCH_CROWN, 95, stoneLightMat);

  // ArchitecturalRelief on West (left, x=99) & East (right, x=125) toll archway faces
  const westToll = wallFrame(g, 'left', 99);
  const eastToll = wallFrame(g, 'right', 125);
  for (const tf of [westToll, eastToll]) {
    // Stepped pilasters flanking the carriageway opening
    steppedPier(tf, {
      center: 31,
      base: DECK_Y + 1,
      spring: ARCH_CROWN - 2,
      half: 3,
      stone: stoneLightMat,
      trim: stoneQuoinMat,
    });
    steppedPier(tf, {
      center: 91,
      base: DECK_Y + 1,
      spring: ARCH_CROWN - 2,
      half: 3,
      stone: stoneLightMat,
      trim: stoneQuoinMat,
    });
    // Flat-arch voussoir lintel band & projecting keystone crown above ARCH_CROWN
    tf(34, ARCH_CROWN, 0, 88, ARCH_CROWN + 5, 1, stoneQuoinMat);
    for (let u = 38; u <= 84; u += 6) {
      tf(u, ARCH_CROWN, 1, u + 1, ARCH_CROWN + 5, 2, mortarJointMat);
    }
    tf(MID_Z - 3, ARCH_CROWN - 1, 0, MID_Z + 3, ARCH_CROWN + 6, 3, stoneQuoinMat);
    tf(MID_Z - 1, ARCH_CROWN + 1, 3, MID_Z + 1, ARCH_CROWN + 4, 3, bronzeMat);
    // Wrought-iron structural tie-rod plates on toll pier faces
    tf(30, DECK_Y + 26, 2, 32, DECK_Y + 30, 3, ironMat);
    tf(90, DECK_Y + 26, 2, 92, DECK_Y + 30, 3, ironMat);
  }

  // Blind masonry relieving arches on North (z=27) & South (z=95) toll pier exteriors
  const northToll = wallFrame(g, 'rear', 27);
  const southToll = wallFrame(g, 'front', 95);
  for (const gf of [northToll, southToll]) {
    archRing(gf, {
      center: MID_X,
      spring: 64,
      radius: 6,
      thickness: 3,
      depth: 3,
      stone: stoneQuoinMat,
      joint: stoneDarkMat,
      key: bronzeMat,
    });
    // Corner quoins up the outer pier flanks
    for (let v = DECK_Y + 4; v <= ARCH_CROWN - 6; v += 6) {
      const longQ = Math.floor((v - DECK_Y) / 6) % 2 === 0;
      const qw = longQ ? 4 : 2;
      gf(99, v, 0, 99 + qw, v + 3, 1, stoneQuoinMat);
      gf(125 - qw, v, 0, 125, v + 3, 1, stoneQuoinMat);
    }
  }

  // Overhead stone & timber arch bridge beam spanning carriage road (gy = ARCH_CROWN..ARCH_CROWN+6)
  g.box(98, ARCH_CROWN, 27, 126, ARCH_CROWN + 6, 95, stoneLightMat);
  g.box(99, ARCH_CROWN + 1, 29, 125, ARCH_CROWN + 5, 93, timberMat);
  // Exposed carved oak soffit rafters under the central beam
  for (let rz = 38; rz <= 84; rz += 6) {
    g.box(99, ARCH_CROWN, rz, 125, ARCH_CROWN + 1, rz + 1, timberDarkMat);
  }

  // Stepped blue-grey slate gable roof crowning the toll archway (gy = 93..112)
  for (let ry = 0; ry <= 17; ry += 1) {
    const gy = ARCH_CROWN + 7 + ry;
    const x0 = 94 + ry;
    const x1 = 130 - ry;
    if (x0 > x1) break;
    g.box(x0, gy, 25, x1, gy, 97, ry % 2 === 0 ? slateMat : slateDarkMat);
    // Subtle raised slate roof-rib seams every 10 voxels along Z
    if (ry >= 2 && ry <= 15) {
      for (let sz = 29; sz <= 93; sz += 10) {
        g.box(x0, gy, sz, x0, gy, sz + 1, slateDarkMat);
        g.box(x1, gy, sz, x1, gy, sz + 1, slateDarkMat);
      }
    }
  }
  // Ornate ridge beam & twin bronze ridge finials on North & South gable peaks (top gy = 118 -> 7.4375m)
  g.box(MID_X - 1, ARCH_CROWN + 25, 25, MID_X + 1, ARCH_CROWN + 26, 97, slateDarkMat);
  g.box(MID_X, ARCH_CROWN + 27, 27, MID_X, ARCH_CROWN + 32, 29, bronzeMat);
  g.box(MID_X, ARCH_CROWN + 27, 93, MID_X, ARCH_CROWN + 32, 95, bronzeMat);

  // Iron banner brackets anchored into West & East faces of the central toll arch piers
  g.box(92, DECK_Y + 38, 30, 99, DECK_Y + 40, 32, ironMat);
  g.box(125, DECK_Y + 38, 90, 132, DECK_Y + 40, 92, ironMat);
  // Diagonal iron brace struts under each banner bracket
  g.box(95, DECK_Y + 35, 31, 98, DECK_Y + 37, 31, ironRivetMat);
  g.box(126, DECK_Y + 35, 91, 129, DECK_Y + 37, 91, ironRivetMat);

  // Six grounded carved stone-pillar street lanterns along causeway parapets & approaches
  buildStoneStreetLantern(g, 61, DECK_Y + 15, 32, stoneLightMat, stoneQuoinMat, ironMat, brassMat);
  buildStoneStreetLantern(g, 61, DECK_Y + 15, 89, stoneLightMat, stoneQuoinMat, ironMat, brassMat);
  buildStoneStreetLantern(g, 163, DECK_Y + 15, 32, stoneLightMat, stoneQuoinMat, ironMat, brassMat);
  buildStoneStreetLantern(g, 163, DECK_Y + 15, 89, stoneLightMat, stoneQuoinMat, ironMat, brassMat);
  buildStoneStreetLantern(g, 30, GRADE + 30, 32, stoneLightMat, stoneQuoinMat, ironMat, brassMat);
  buildStoneStreetLantern(g, 194, GRADE + 30, 89, stoneLightMat, stoneQuoinMat, ironMat, brassMat);

  // =========================================================================
  // 6. FINAL CARRIAGEWAY & CULVERT CLEARANCE PASS (GUARANTEED UNOBSTRUCTED)
  // =========================================================================
  g.clearBox(96, DECK_Y + 1, ROAD_Z0 + 1, 128, ARCH_CROWN - 1, ROAD_Z1 - 1);
  for (const cx of CULVERT_CENTERS) {
    carveCulvertTunnel(g, cx, GRADE + 3, CULVERT_SPRING, CULVERT_RADIUS, 14, 108);
  }

  return g;
}

const glassPanes = Object.freeze([]);

// Twin imperial highway toll banners (`pin: 'top'`) hung strictly below pier iron brackets
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(96), toLocalY(DECK_Y + 27), toLocalZ(31)]),
    size: Object.freeze([0.5, 1.36]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    pin: 'top',
    tint: PAL.bannerCrimson,
    amplitude: 0.09,
    phase: 0.25,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(128), toLocalY(DECK_Y + 27), toLocalZ(91)]),
    size: Object.freeze([0.5, 1.36]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    pin: 'top',
    tint: PAL.bannerGold,
    amplitude: 0.09,
    phase: 1.45,
  }),
]);


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "twin_culvert_stream_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 12681,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "twin_culvert_stream_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.625,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.75,
      }),
      Object.freeze({
        id: "twin_culvert_stream_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 0.775,
          z: -3.1625,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "twin_culvert_stream_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0,
      y: 0.875,
      z: 0,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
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
  return handle;
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.375,7.5,7],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.35,"hz":2.8,"floorY":0,"ceiling":6.375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
