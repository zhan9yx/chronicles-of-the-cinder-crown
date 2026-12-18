/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_beekeeper_lavender_apiary_cottage.js
 * Phase 3 / Unified Variant B (U1A03) Standalone Rural Massing Module:
 * `c5_rur_beekeeper_lavender_apiary_cottage` - 花篱草顶蜂农蜜舍
 * (Flower-Hedge Thatched Beekeeper Lavender Apiary Cottage, 6.25cm ArchitecturalRelief Edition).
 *
 * Engineering & Pastoral Apiary Guarantees:
 *  1. Connects 1F Honey Extraction Parlor (`0.0m`) to 2F Honey Storage & Beeswax Drying Loft
 *     (`3.375m`) via a continuous 17-step solid oak interior staircase (`1.25m` wide) with
 *     unobstructed stairwell headroom, plus wide clear portals carved via `g.clearBox`
 *     (South Porch Portal `2.00m x 2.625m`, East Apiary Doorway `1.625m x 2.375m`).
 *  2. Heritage Beekeeper Lavender Cottage Silhouette at 6.25cm grain with `ArchitecturalRelief`
 *     (`wallFrame`, `archRing`, `steppedPier`): stepped limestone corner pilasters, portal &
 *     loft relieving arch crowns, half-timber knee braces, golden-ochre rolled-eave thatched
 *     hipped roof with dual dormers, emerald shutters & lavender window boxes, East stone-curbed
 *     lavender beds & timber pergola sheltering 4 painted wooden beehives, dry-carved bee-drinking
 *     trough paired with canonical 3D `waterLayout` v2, and West wax-melting hearth with corbelled
 *     chimney cap and continuous hollow vertical flue.
 *  3. Real separable named movable child submesh `apiary_honeycomb_sign` built in its own
 *     `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`, with
 *     top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`).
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
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_rur_beekeeper_lavender_apiary_cottage';

const VS = 0.0625; // 62.5mm (1/16m) pastoral limestone, cream plaster, golden thatch & painted hive grain
const GRID_W = 190; // 11.875m width (cottage + East lavender apiary terrace)
const GRID_H = 168; // 10.50m height
const GRID_D = 160; // 10.00m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 54; // 2F Honey Storage & Beeswax Loft deck = 3.375m
const PLATE = 102; // Thatched hipped roof eave plate = 6.375m

// Main half-timbered cottage footprint
const A = 22; // West wall
const B = 141; // East wall
const C = 22; // North wall
const D = 125; // South porch wall
const MID_X = Math.floor((A + B) / 2); // 81

// East lavender garden & apiary pergola terrace
const TERR_X0 = B + 1; // 142
const TERR_X1 = 179;
const TERR_Z0 = 26;
const TERR_Z1 = 134;

// Portals (South 2.00m x 2.625m, East 1.625m x 2.375m — carved cleanly via g.clearBox)
const DOOR_W = 32;
const DOOR_H = 42;

// Dry-carved shallow limestone bee-drinking trough on SE apiary terrace (zero baked water voxels)
const TROUGH = Object.freeze({
  x0: 149,
  x1: 171,
  z0: 109,
  z1: 128,
  floorY: 3,
  rimY: 10,
});

// West stone-and-brick wax-melting hearth & continuous hollow chimney flue
const HEARTH_CX = 24;
const HEARTH_CZ = 74;
const FLUE_TOP = 151; // 9.50m

// Real separable named movable child submesh: wrought-iron & honey-gold honeycomb signboard
const SIGN_NODE = 'apiary_honeycomb_sign';
const SIGN_VX = 106; // Mounted east of the South entry porch
const SIGN_VY = 38; // Center at 2.375m, clear of entry path
const SIGN_VZ = 139;

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const SIGN_CENTER_WORLD = Object.freeze([
  toLocalX(SIGN_VX),
  toLocalY(SIGN_VY),
  toLocalZ(SIGN_VZ),
]);

const SIGN_PIVOT_WORLD = Object.freeze([
  toLocalX(SIGN_VX),
  toLocalY(SIGN_VY + 8),
  toLocalZ(SIGN_VZ),
]);

const TROUGH_MIN_X = toLocalX(TROUGH.x0 + 3);
const TROUGH_MAX_X = toLocalX(TROUGH.x1 - 3);
const TROUGH_MIN_Z = toLocalZ(TROUGH.z0 + 3);
const TROUGH_MAX_Z = toLocalZ(TROUGH.z1 - 3);

// Canonical 3D waterLayout v2 for the SE dry-carved bee-drinking stone trough


const BEE_TROUGH_BASIN = Object.freeze({
  id: 'bee_drinking_stone_trough',
  kind: 'shallow_stone_trough',
  boundsMeters: Object.freeze({
    minX: TROUGH_MIN_X,
    maxX: TROUGH_MAX_X,
    minY: toLocalY(TROUGH.floorY + 1),
    maxY: toLocalY(TROUGH.rimY),
    minZ: TROUGH_MIN_Z,
    maxZ: TROUGH_MAX_Z,
  }),
  waterLevelY: toLocalY(TROUGH.rimY - 2),
  dryCarved: true,
});

const FACILITIES = Object.freeze([
  Object.freeze({
    id: 'honey_extractor_station',
    kind: 'honey_extractor_bench',
    label: '一层黄铜离心摇蜜封罐台',
    positionLocal: Object.freeze([toLocalX(51), 0.9, toLocalZ(106)]),
  }),
  Object.freeze({
    id: 'bee_drinking_trough',
    kind: 'water_trough',
    label: '东园浅石蜂饮水池',
    positionLocal: Object.freeze([toLocalX(160), toLocalY(TROUGH.rimY), toLocalZ(118)]),
  }),
  Object.freeze({
    id: 'wax_melting_hearth',
    kind: 'wax_melting_hearth',
    label: '西墙融蜡红砖壁炉',
    positionLocal: Object.freeze([toLocalX(29), 0.6, toLocalZ(HEARTH_CZ)]),
  }),
  Object.freeze({
    id: 'apiary_harvest_ledger',
    kind: 'harvest_ledger_desk',
    label: '二层花蜜采收与蜂蜡手记台',
    positionLocal: Object.freeze([toLocalX(102), toLocalY(FLOOR2 + 14), toLocalZ(106)]),
  }),
]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([3.375, 3.0]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  door: Object.freeze({
    cellX: MID_X,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  waterBasins: Object.freeze([BEE_TROUGH_BASIN]),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'room_1f_extraction_parlor',
      name: '一层摇蜜封罐花房厅',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '黄铜离心摇蜜工作台与陶土蜜罐架',
        '西侧融蜡红砖石砌壁炉与贯穿草顶空心竖向烟道',
        '17级橡木室内阶梯直通二层储蜜蜂蜡阁楼',
      ]),
    }),
    Object.freeze({
      id: 'room_2f_honey_beeswax_loft',
      name: '二层储蜜与薰衣草蜂蜡阁楼',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '双老虎窗采光储蜜架与蜂蜡晾晒木台',
        '楼梯井橡木护栏与夜间琥珀挂灯',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '花篱草顶蜂农蜜舍',
  nameEn: 'Flower-Hedge Thatched Beekeeper Lavender Apiary Cottage',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  culture: 'concord_emerald_bough',
  buildingRole: 'lavender_apiary_cottage',
  massingTopology: 'cottage_with_apiary_terrace',
  lore: '田园石基半木结构双层养蜂人薰衣草小屋，覆厚实金褐卷檐草顶与双老虎窗，东侧花篱露台架设彩漆朗氏蜂箱棚、紫蓝薰衣草花圃与干雕浅石蜂饮池，室内一层设黄铜摇蜜工作台与融蜡壁炉，经十七级橡木阶梯直上二层储蜜蜂蜡阁楼。',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: BEE_TROUGH_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze([
    'rural',
    'beekeeper_cottage',
    'lavender_apiary',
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
    node: SIGN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT_WORLD,
    amplitudeRad: 0.11,
    frequencyHz: 0.35,
    phaseRad: 0.4,
    description: 'Swinging wrought-iron and honey-gold hexagonal honeycomb signboard suspended from the South porch eave.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_apiary_south_portal',
      kind: 'door_entry',
      label: '南门廊养蜂小屋主入口',
      approachLocal: makePose(MID_X, GRADE, D + 16, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 2, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 11, 0),
    }),
    Object.freeze({
      id: 'sock_honey_extractor_station',
      kind: 'workstation',
      label: '一层黄铜离心摇蜜封罐台',
      approachLocal: makePose(51, GRADE, 93, 0),
      contactLocal: makePose(51, GRADE + 13, 104, 0),
      exitLocal: makePose(51, GRADE, 90, Math.PI),
    }),
    Object.freeze({
      id: 'sock_bee_drinking_trough',
      kind: 'water_trough',
      label: '东园浅石蜂饮水池',
      approachLocal: makePose(160, GRADE, TROUGH.z0 - 8, 0),
      contactLocal: makePose(160, GRADE + 8, TROUGH.z0, 0),
      exitLocal: makePose(160, GRADE, TROUGH.z0 - 11, Math.PI),
    }),
    Object.freeze({
      id: 'sock_wax_melting_hearth',
      kind: 'hearth_light',
      label: '西墙融蜡红砖壁炉',
      approachLocal: makePose(38, GRADE, HEARTH_CZ, -Math.PI * 0.5),
      contactLocal: makePose(29, GRADE + 8, HEARTH_CZ, -Math.PI * 0.5),
      exitLocal: makePose(42, GRADE, HEARTH_CZ, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_apiary_harvest_ledger',
      kind: 'text_lectern',
      label: '二层花蜜采收与蜂蜡手记台',
      approachLocal: makePose(102, FLOOR2, 93, 0),
      contactLocal: makePose(102, FLOOR2 + 13, 106, 0),
      exitLocal: makePose(102, FLOOR2, 90, Math.PI),
    }),
    Object.freeze({
      id: 'sock_apiary_sign_control',
      kind: 'mechanism_control',
      label: '南门廊六角蜂巢锻铁招牌',
      part: SIGN_NODE,
      approachLocal: makePose(SIGN_VX, GRADE, SIGN_VZ + 8, Math.PI),
      contactLocal: makePose(SIGN_VX, SIGN_VY, SIGN_VZ, Math.PI),
      exitLocal: makePose(SIGN_VX, GRADE, SIGN_VZ + 11, 0),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'apiary_south_portal',
      kind: 'door',
      socket: 'sock_apiary_south_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'honey_extractor_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_honey_extractor_station',
      at: Object.freeze([toLocalX(51), 0.9, toLocalZ(106)]),
    }),
    Object.freeze({
      id: 'bee_drinking_trough',
      kind: 'water',
      socket: 'sock_bee_drinking_trough',
      at: Object.freeze([toLocalX(160), toLocalY(TROUGH.rimY), toLocalZ(118)]),
    }),
    Object.freeze({
      id: 'wax_melting_hearth',
      kind: 'light',
      socket: 'sock_wax_melting_hearth',
      at: Object.freeze([toLocalX(29), 0.6, toLocalZ(HEARTH_CZ)]),
    }),
    Object.freeze({
      id: 'apiary_harvest_ledger',
      kind: 'text',
      socket: 'sock_apiary_harvest_ledger',
      at: Object.freeze([toLocalX(102), toLocalY(FLOOR2 + 14), toLocalZ(106)]),
    }),
    Object.freeze({
      id: 'apiary_sign_control',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_apiary_sign_control',
      at: SIGN_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  plinth: 0x5d6659,
  wainscot: 0x768072,
  quoin: 0x8b9687,
  stoneTrim: 0xa4ad9e,
  mortarJoint: 0x9c9684,
  cobble: 0x8d887c,
  wall: 0xede5cb,
  wallUpper: 0xe6dec2,
  timber: 0x523923,
  timberDark: 0x3f2a18,
  plank: 0x8f6842,
  plankLight: 0xa67c52,
  roof: 0xc28938,
  roofAlt: 0x9c6b28,
  roofLight: 0xd69e4a,
  ridgeCap: 0x7a511e,
  shutter: 0x2d6a4f,
  shutterDark: 0x214f3a,
  brick: 0x8b523d,
  brickDeep: 0x6e3e2c,
  foliage: 0x457335,
  foliageDark: 0x335727,
  bloomA: 0x9333ea,
  bloomB: 0xc084fc,
  bloomDeep: 0x7e22ce,
  hiveGold: 0xeec759,
  hiveMint: 0x76b89d,
  hiveRose: 0xd98a8c,
  hiveLilac: 0xb18cd9,
  honeyJar: 0xe3a830,
  brass: 0xc89d46,
  iron: 0x2d3036,
  awningLavender: 0x9a7bc4,
  awningCream: 0xdfd3b4,
  emberGlow: 0xff7b29,
  lanternGlow: 0xffda7a,
  windowWarm: 0xf7d794,
});

function buildHoneycombSignGrid() {
  // Real separable movable child submesh: wrought-iron ring & golden hexagonal honeycomb signboard (6.25cm)
  const sg = new VoxelCraftGrid(13, 16, 6, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.iron);
  const timberMat = paint('timber', PAL.timberDark);
  const goldMat = paint('metal', PAL.hiveGold);

  // Top suspension hooks (y = 13..15)
  sg.box(2, 13, 2, 3, 15, 3, ironMat);
  sg.box(9, 13, 2, 10, 15, 3, ironMat);

  // Wrought-iron signboard frame (y = 2..12)
  sg.box(0, 4, 2, 12, 10, 3, ironMat);
  sg.box(2, 2, 2, 10, 12, 3, ironMat);

  // Dark oak plaque interior
  sg.box(2, 4, 2, 10, 10, 3, timberMat);

  // Raised golden honeycomb cells on both faces
  sg.box(4, 5, 1, 8, 9, 4, goldMat);
  sg.box(3, 6, 1, 9, 8, 4, goldMat);

  // Bottom wrought-iron curl finial
  sg.box(5, 0, 2, 7, 1, 3, ironMat);
  return sg;
}

function buildPaintedBeehive(g, x0, y0, z0, hiveMat, timberMat, roofMat) {
  // Grounded timber stand legs & base platform (6.25cm)
  g.box(x0, y0, z0, x0 + 8, y0 + 3, z0 + 8, timberMat);
  // Tiered Langstroth hive boxes with landing board slot
  g.box(x0, y0 + 4, z0, x0 + 8, y0 + 14, z0 + 8, hiveMat);
  g.box(x0 - 1, y0 + 4, z0 + 2, x0, y0 + 5, z0 + 6, timberMat);
  // Dark wooden brood-box seam trim
  g.box(x0, y0 + 9, z0, x0 + 8, y0 + 9, z0 + 8, timberMat);
  // Overhanging pitched hive lid
  g.box(x0 - 1, y0 + 15, z0 - 1, x0 + 9, y0 + 17, z0 + 9, roofMat);
}

function buildWallLantern(g, cx, yBase, cz, wallDx, wallDz, ironMat) {
  const bx0 = Math.min(cx, cx + wallDx);
  const bx1 = Math.max(cx, cx + wallDx);
  const bz0 = Math.min(cz, cz + wallDz);
  const bz1 = Math.max(cz, cz + wallDz);
  g.box(bx0, yBase + 5, bz0, bx1, yBase + 6, bz1, ironMat);
  g.box(cx - 2, yBase + 5, cz - 2, cx + 2, yBase + 5, cz + 2, ironMat);
  g.box(cx - 2, yBase, cz - 2, cx + 2, yBase + 1, cz + 2, ironMat);
  g.box(cx - 1, yBase + 2, cz - 1, cx + 1, yBase + 4, cz + 1, PAL.lanternGlow, 'emissive_lamp');
}

function buildLavenderBed(g, x0, z0, x1, z1, quoinMat, foliageMat, foliageDarkMat, bloomAMat, bloomBMat, bloomDeepMat) {
  // Low limestone curb grounded on terrace
  g.box(x0, GRADE + 3, z0, x1, GRADE + 5, z1, quoinMat);
  // Leafy stems
  g.box(x0 + 2, GRADE + 3, z0 + 2, x1 - 2, GRADE + 7, z1 - 2, foliageMat);
  g.box(x0 + 3, GRADE + 6, z0 + 3, x1 - 3, GRADE + 7, z1 - 3, foliageDarkMat);
  // Purple-blue lavender flower spikes
  for (let lx = x0 + 2; lx <= x1 - 2; lx += 3) {
    for (let lz = z0 + 2; lz <= z1 - 2; lz += 3) {
      const m = (lx + lz) % 3 === 0 ? bloomDeepMat : (lx % 4 === 0 ? bloomBMat : bloomAMat);
      const topH = GRADE + 9 + ((lx + lz) % 3);
      g.box(lx, GRADE + 8, lz, lx, topH, lz, m);
    }
  }
}

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const plinthMat = paint('ashlar', PAL.plinth);
  const wainscotMat = paint('ashlar', PAL.wainscot);
  const quoinMat = paint('ashlar', PAL.quoin);
  const stoneTrimMat = paint('ashlar', PAL.stoneTrim);
  const mortarMat = paint('plaster', PAL.mortarJoint);
  const cobbleMat = paint('ashlar', PAL.cobble);
  const wallMat = paint('plaster', PAL.wall);
  const wallUpperMat = paint('plaster', PAL.wallUpper);
  const timberMat = paint('timber', PAL.timber);
  const timberDarkMat = paint('timber', PAL.timberDark);
  const plankMat = paint('timber', PAL.plank);
  const plankLightMat = paint('timber', PAL.plankLight);
  const roofMat = paint('thatch', PAL.roof);
  const roofAltMat = paint('thatch', PAL.roofAlt);
  const roofLightMat = paint('thatch', PAL.roofLight);
  const ridgeMat = paint('thatch', PAL.ridgeCap);
  const shutterMat = paint('timber', PAL.shutter);
  const shutterDarkMat = paint('timber', PAL.shutterDark);
  const brickMat = paint('ashlar', PAL.brick);
  const brickDeepMat = paint('ashlar', PAL.brickDeep);
  const foliageMat = paint('thatch', PAL.foliage);
  const foliageDarkMat = paint('thatch', PAL.foliageDark);
  const bloomAMat = paint('thatch', PAL.bloomA);
  const bloomBMat = paint('thatch', PAL.bloomB);
  const bloomDeepMat = paint('thatch', PAL.bloomDeep);
  const hiveGoldMat = paint('plaster', PAL.hiveGold);
  const hiveMintMat = paint('plaster', PAL.hiveMint);
  const hiveRoseMat = paint('plaster', PAL.hiveRose);
  const hiveLilacMat = paint('plaster', PAL.hiveLilac);
  const honeyJarMat = paint('glaze', PAL.honeyJar);
  const brassMat = paint('metal', PAL.brass);
  const ironMat = paint('metal', PAL.iron);

  // =========================================================================
  // 1. GROUNDED STONE PLINTH, PORCH APRON & EAST APIARY TERRACE (bufMinY === 0)
  // =========================================================================
  g.box(A - 3, GRADE, C - 3, B + 3, GRADE + 1, D + 3, plinthMat);
  g.box(A - 2, GRADE + 2, C - 2, B + 2, GRADE + 2, D + 2, cobbleMat);
  // South porch cobble apron
  g.box(61, GRADE, D + 2, 102, GRADE + 2, D + 18, cobbleMat);
  // East stone-curbed lavender & apiary terrace
  g.box(TERR_X0 - 2, GRADE, TERR_Z0 - 2, TERR_X1 + 2, GRADE + 1, TERR_Z1 + 2, plinthMat);
  g.box(TERR_X0, GRADE + 2, TERR_Z0, TERR_X1, GRADE + 2, TERR_Z1, cobbleMat);

  // =========================================================================
  // 2. HALF-TIMBERED COTTAGE WALLS (1F STONE WAINSCOT + CREAM PLASTER + 2F)
  // =========================================================================
  // Lower rubble-stone wainscot (gy = 3..18)
  g.box(A, GRADE + 3, C, B, GRADE + 18, C + 4, wainscotMat);
  g.box(A, GRADE + 3, D - 4, B, GRADE + 18, D, wainscotMat);
  g.box(A, GRADE + 3, C, A + 4, GRADE + 18, D, wainscotMat);
  g.box(B - 4, GRADE + 3, C, B, GRADE + 18, D, wainscotMat);

  // 1F warm cream plaster walls (gy = 19..FLOOR2-1)
  g.box(A, GRADE + 19, C, B, FLOOR2 - 1, C + 4, wallMat);
  g.box(A, GRADE + 19, D - 4, B, FLOOR2 - 1, D, wallMat);
  g.box(A, GRADE + 19, C, A + 4, FLOOR2 - 1, D, wallMat);
  g.box(B - 4, GRADE + 19, C, B, FLOOR2 - 1, D, wallMat);

  // 2F warm upper plaster walls (gy = FLOOR2..PLATE)
  g.box(A, FLOOR2, C, B, PLATE, C + 4, wallUpperMat);
  g.box(A, FLOOR2, D - 4, B, PLATE, D, wallUpperMat);
  g.box(A, FLOOR2, C, A + 4, PLATE, D, wallUpperMat);
  g.box(B - 4, FLOOR2, C, B, PLATE, D, wallUpperMat);

  // ArchitecturalRelief on all 4 facades: stepped stone corner pilasters, arch crowns, quoins & girts
  const southWall = wallFrame(g, 'front', D);
  const northWall = wallFrame(g, 'rear', C);
  const westWall = wallFrame(g, 'left', A);
  const eastWall = wallFrame(g, 'right', B);

  for (const wf of [southWall, northWall]) {
    // Stepped stone corner piers on 1F
    steppedPier(wf, {
      center: A + 4,
      base: GRADE + 2,
      spring: FLOOR2 - 2,
      half: 3,
      stone: quoinMat,
      trim: stoneTrimMat,
    });
    steppedPier(wf, {
      center: B - 4,
      base: GRADE + 2,
      spring: FLOOR2 - 2,
      half: 3,
      stone: quoinMat,
      trim: stoneTrimMat,
    });
    // Molded wainscot stone sill & 2F timber jetty girt with corbel brackets
    wf(A, GRADE + 18, 0, B, GRADE + 19, 2, stoneTrimMat);
    wf(A, FLOOR2, 0, B, FLOOR2 + 2, 2, timberMat);
    for (let u = A + 10; u <= B - 10; u += 16) {
      wf(u, FLOOR2 - 3, 1, u + 2, FLOOR2 - 1, 2, timberDarkMat);
    }
    // 2F corner quoins
    for (let v = FLOOR2 + 4; v <= PLATE - 6; v += 8) {
      const longQ = Math.floor((v - FLOOR2) / 8) % 2 === 0;
      const qw = longQ ? 5 : 3;
      wf(A, v, 0, A + qw, v + 4, 1, stoneTrimMat);
      wf(B - qw, v, 0, B, v + 4, 1, stoneTrimMat);
    }
  }

  // Relieving stone-and-brick arch over South porch portal (above DOOR_H = 42)
  archRing(southWall, {
    center: MID_X,
    spring: 43,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: brickMat,
    joint: mortarMat,
    key: stoneTrimMat,
  });
  // Relieving stone arch over North 2F loft window
  archRing(northWall, {
    center: MID_X,
    spring: FLOOR2 + 30,
    radius: 7,
    thickness: 3,
    depth: 3,
    stone: stoneTrimMat,
    joint: mortarMat,
    key: brickMat,
  });

  // West & East facade relief: stepped piers framing hearth & apiary doorway + arch crown
  for (const pz of [HEARTH_CZ - 18, HEARTH_CZ + 18]) {
    steppedPier(westWall, {
      center: pz,
      base: GRADE + 2,
      spring: FLOOR2 - 2,
      half: 3,
      stone: quoinMat,
      trim: stoneTrimMat,
    });
  }
  westWall(C, FLOOR2, 0, D, FLOOR2 + 2, 2, timberMat);
  eastWall(C, FLOOR2, 0, D, FLOOR2 + 2, 2, timberMat);
  eastWall(C, GRADE + 18, 0, D, GRADE + 19, 2, stoneTrimMat);
  archRing(eastWall, {
    center: 99,
    spring: 41,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: brickMat,
    joint: mortarMat,
    key: stoneTrimMat,
  });

  // Exposed half-timber vertical framing posts & diagonal knee braces
  for (const px of [48, MID_X, 115]) {
    g.box(px, GRADE + 19, C - 1, px + 2, PLATE, C, timberMat);
    g.box(px, GRADE + 19, D, px + 2, PLATE, D + 1, timberMat);
    // Diagonal timber knee braces under 2F eave plate
    for (let k = 0; k < 6; k += 1) {
      g.box(px - k, PLATE - 8 + k, D, px - k + 1, PLATE - 7 + k, D + 1, timberDarkMat);
      g.box(px + 2 + k, PLATE - 8 + k, D, px + 3 + k, PLATE - 7 + k, D + 1, timberDarkMat);
    }
  }

  // 1F oak floorboards & 2F honey-loft oak floor deck (gy = FLOOR2..FLOOR2+2)
  g.box(A + 5, GRADE + 2, C + 5, B - 5, GRADE + 2, D - 5, plankMat);
  g.box(A + 5, FLOOR2, C + 5, B - 5, FLOOR2 + 1, D - 5, plankMat);
  for (let jx = A + 10; jx <= B - 10; jx += 18) {
    g.box(jx, FLOOR2 - 3, C + 5, jx + 2, FLOOR2 - 1, D - 5, timberDarkMat);
  }

  // =========================================================================
  // 3. CONTINUOUS 17-STEP WALKABLE INTERIOR OAK STAIRCASE (1F -> 2F)
  // =========================================================================
  // Stairwell cutout through 2F deck along North bay (x = 38..122, z = 27..46)
  g.clearBox(38, FLOOR2, 27, 122, PLATE - 2, 46);

  // 17 solid oak steps rising West-to-East (x = 42..121, z = 27..45, width = 1.25m)
  for (let i = 0; i < 17; i += 1) {
    const sx0 = 42 + Math.round(i * 4.7);
    const sx1 = i === 16 ? 121 : 42 + Math.round((i + 1) * 4.7) - 1;
    const topY = Math.round(4 + i * 3.1875); // i=0 -> gy=4, i=16 -> gy=55 (flush with FLOOR2+1)
    g.box(sx0, GRADE + 2, 27, sx1, topY, 45, plankMat);
    g.box(sx0, topY, 27, sx1, topY, 45, plankLightMat);
    // Solid South outer stringer rail grounded to 1F floor
    g.box(sx0, GRADE + 2, 46, sx1, topY + 3, 47, timberDarkMat);
  }

  // 2F oak balustrade along South edge of stairwell (z = 48, grounded onto 2F deck)
  g.box(38, FLOOR2 + 2, 48, 122, FLOOR2 + 3, 48, timberDarkMat);
  g.box(38, FLOOR2 + 14, 48, 122, FLOOR2 + 15, 48, plankLightMat);
  for (let px = 38; px <= 122; px += 9) {
    g.box(px, FLOOR2 + 2, 48, px + 1, FLOOR2 + 14, 48, timberDarkMat);
  }

  // =========================================================================
  // 4. GOLDEN-OCHRE ROLLED-EAVE THATCHED HIPPED ROOF & DUAL DORMERS
  // =========================================================================
  const ROOF_H = 38; // Peaks at gy = 102 + 38 = 140
  // Exposed carved oak eave rafters under the thatch overhang
  for (let rx = A - 3; rx <= B + 3; rx += 10) {
    g.box(rx, PLATE - 2, C - 5, rx + 1, PLATE - 1, C, timberDarkMat);
    g.box(rx, PLATE - 2, D, rx + 1, PLATE - 1, D + 5, timberDarkMat);
  }
  for (let ry = 0; ry <= ROOF_H; ry += 1) {
    const gy = PLATE + ry;
    const insetX = ry;
    const insetZ = ry;
    const rx0 = A - 5 + insetX;
    const rx1 = B + 5 - insetX;
    const rz0 = C - 5 + insetZ;
    const rz1 = D + 5 - insetZ;
    if (rx0 > rx1 || rz0 > rz1) break;
    const rMat = ry % 3 === 0 ? roofAltMat : (ry % 3 === 1 ? roofMat : roofLightMat);
    // Solid full-slice hipped thatch course (zero slat gaps on all 4 slopes)
    g.box(rx0, gy, rz0, rx1, gy, rz1, ry >= ROOF_H - 3 ? ridgeMat : rMat);
  }
  // Woven dark-brown thatch ridge cap with decorative cross-tied thatch finials
  g.box(54, PLATE + ROOF_H + 1, 69, 109, PLATE + ROOF_H + 3, 78, ridgeMat);
  for (let kx = 60; kx <= 102; kx += 14) {
    g.box(kx, PLATE + ROOF_H + 3, 72, kx + 2, PLATE + ROOF_H + 5, 75, roofLightMat);
  }

  // Dual South Dormer Windows (grounded into thatch slope at gy = 105..122)
  for (const dx of [53, 110]) {
    g.box(dx - 8, PLATE + 3, D - 13, dx + 8, PLATE + 19, D - 2, wallUpperMat);
    g.clearBox(dx - 5, PLATE + 6, D - 8, dx + 5, PLATE + 16, D);
    g.box(dx, PLATE + 6, D - 3, dx, PLATE + 16, D - 3, timberMat);
    g.box(dx - 5, PLATE + 11, D - 3, dx + 5, PLATE + 11, D - 3, timberMat);
    g.box(dx - 9, PLATE + 19, D - 14, dx + 9, PLATE + 22, D, roofAltMat);
    g.box(dx - 6, PLATE + 23, D - 13, dx + 6, PLATE + 25, D - 2, ridgeMat);
  }

  // =========================================================================
  // 5. SOUTH TIMBER ENTRY PORCH, WINDOWS, EMERALD SHUTTERS & LAVENDER BOXES
  // =========================================================================
  // Chamfered oak porch posts & header beams with stone plinth bases
  g.box(63, GRADE + 2, D + 12, 67, GRADE + 8, D + 16, quoinMat);
  g.box(97, GRADE + 2, D + 12, 101, GRADE + 8, D + 16, quoinMat);
  g.box(64, GRADE + 8, D + 13, 66, GRADE + 50, D + 15, timberDarkMat);
  g.box(98, GRADE + 8, D + 13, 100, GRADE + 50, D + 15, timberDarkMat);
  g.box(64, GRADE + 48, D, 66, GRADE + 50, D + 15, timberMat);
  g.box(98, GRADE + 48, D, 100, GRADE + 50, D + 15, timberMat);
  g.box(62, GRADE + 48, D + 13, 102, GRADE + 50, D + 15, timberMat);

  // Thatched porch roof sloping smoothly from wall to porch beam
  for (let py = 0; py <= 10; py += 1) {
    const gy = GRADE + 51 + py;
    const pzMax = D + 18 - py;
    if (pzMax >= D) {
      g.box(60, gy, D, 104, gy, pzMax, py % 2 === 0 ? roofMat : roofAltMat);
    }
  }

  // Forged-iron hanging bracket for separable movable `apiary_honeycomb_sign` (anchored to E porch post)
  g.box(100, SIGN_VY + 8, SIGN_VZ, SIGN_VX + 3, SIGN_VY + 10, SIGN_VZ + 1, ironMat);
  g.box(100, SIGN_VY + 5, SIGN_VZ, 103, SIGN_VY + 8, SIGN_VZ + 1, ironMat);

  // Recessed mullioned cottage windows with deep stone sills, emerald shutters & lavender boxes
  const southWinX = [40, 123];
  for (const wx of southWinX) {
    // 1F window (gy = 22..42)
    g.clearBox(wx - 6, GRADE + 22, D - 4, wx + 6, GRADE + 42, D);
    g.box(wx - 7, GRADE + 21, D - 1, wx + 7, GRADE + 22, D + 2, stoneTrimMat);
    g.box(wx - 7, GRADE + 42, D - 1, wx + 7, GRADE + 44, D + 1, timberDarkMat);
    g.box(wx, GRADE + 22, D - 2, wx, GRADE + 42, D - 2, timberMat);
    g.box(wx - 6, GRADE + 32, D - 2, wx + 6, GRADE + 32, D - 2, timberMat);
    // Louvered emerald shutters flanking window
    g.box(wx - 11, GRADE + 22, D + 1, wx - 8, GRADE + 42, D + 2, shutterMat);
    g.box(wx + 8, GRADE + 22, D + 1, wx + 11, GRADE + 42, D + 2, shutterMat);
    g.box(wx - 10, GRADE + 31, D + 2, wx - 9, GRADE + 32, D + 2, shutterDarkMat);
    g.box(wx + 9, GRADE + 31, D + 2, wx + 10, GRADE + 32, D + 2, shutterDarkMat);
    // Lavender window box below sill
    g.box(wx - 8, GRADE + 17, D + 1, wx + 8, GRADE + 20, D + 5, timberMat);
    g.box(wx - 7, GRADE + 21, D + 2, wx + 7, GRADE + 23, D + 4, bloomAMat);
    g.box(wx - 5, GRADE + 23, D + 3, wx + 5, GRADE + 24, D + 3, bloomBMat);

    // 2F window (gy = FLOOR2 + 16..35)
    g.clearBox(wx - 6, FLOOR2 + 16, D - 4, wx + 6, FLOOR2 + 35, D);
    g.box(wx - 7, FLOOR2 + 15, D - 1, wx + 7, FLOOR2 + 16, D + 2, stoneTrimMat);
    g.box(wx - 7, FLOOR2 + 35, D - 1, wx + 7, FLOOR2 + 37, D + 1, timberDarkMat);
    g.box(wx, FLOOR2 + 16, D - 2, wx, FLOOR2 + 35, D - 2, timberMat);
    g.box(wx - 6, FLOOR2 + 25, D - 2, wx + 6, FLOOR2 + 25, D - 2, timberMat);
    g.box(wx - 11, FLOOR2 + 16, D + 1, wx - 8, FLOOR2 + 35, D + 2, shutterMat);
    g.box(wx + 8, FLOOR2 + 16, D + 1, wx + 11, FLOOR2 + 35, D + 2, shutterMat);
  }
  // North 2F loft window
  g.clearBox(MID_X - 8, FLOOR2 + 16, C, MID_X + 8, FLOOR2 + 35, C + 4);
  g.box(MID_X, FLOOR2 + 16, C + 2, MID_X, FLOOR2 + 35, C + 2, timberMat);
  g.box(MID_X - 8, FLOOR2 + 25, C + 2, MID_X + 8, FLOOR2 + 25, C + 2, timberMat);

  // =========================================================================
  // 6. WEST WAX-MELTING HEARTH & CONTINUOUS HOLLOW CHIMNEY FLUE
  // =========================================================================
  g.box(16, GRADE + 2, HEARTH_CZ - 11, 30, GRADE + 19, HEARTH_CZ + 11, brickMat);
  g.box(15, GRADE + 19, HEARTH_CZ - 12, 31, GRADE + 21, HEARTH_CZ + 12, stoneTrimMat);
  g.clearBox(19, GRADE + 5, HEARTH_CZ - 6, 30, GRADE + 16, HEARTH_CZ + 6);
  // Glowing wax-melting hearth embers
  g.box(21, GRADE + 5, HEARTH_CZ - 5, 27, GRADE + 6, HEARTH_CZ + 5, PAL.emberGlow, 'emissive_lamp');
  // Brass wax-melting cauldron over iron hearth grate
  g.box(22, GRADE + 10, HEARTH_CZ - 3, 29, GRADE + 10, HEARTH_CZ + 3, ironMat);
  g.box(24, GRADE + 11, HEARTH_CZ - 3, 29, GRADE + 16, HEARTH_CZ + 3, brassMat);

  // Continuous stone-and-brick chimney stack rising to FLUE_TOP = 151 (9.50m) with stepped corbelled cap
  g.box(16, GRADE + 21, HEARTH_CZ - 6, 26, FLUE_TOP - 6, HEARTH_CZ + 6, brickMat);
  g.box(15, FLUE_TOP - 8, HEARTH_CZ - 7, 27, FLUE_TOP - 6, HEARTH_CZ + 7, brickDeepMat);
  g.box(14, FLUE_TOP - 5, HEARTH_CZ - 8, 28, FLUE_TOP - 3, HEARTH_CZ + 8, stoneTrimMat);
  g.box(15, FLUE_TOP - 2, HEARTH_CZ - 7, 27, FLUE_TOP, HEARTH_CZ + 7, plinthMat);
  // True continuous unobstructed hollow vertical chimney flue
  g.clearBox(19, GRADE + 16, HEARTH_CZ - 3, 23, FLUE_TOP + 3, HEARTH_CZ + 3);

  // =========================================================================
  // 7. EAST LAVENDER GARDEN, APIARY PERGOLA, 4 PAINTED BEEHIVES & TROUGH
  // =========================================================================
  // Open-rafter oak apiary pergola (x = 147..174, z = 35..86)
  for (const px of [147, 173]) {
    for (const pz of [35, 61, 86]) {
      g.box(px, GRADE + 3, pz, px + 2, GRADE + 45, pz + 2, timberDarkMat);
      // Stone post bases
      g.box(px - 1, GRADE + 3, pz - 1, px + 3, GRADE + 6, pz + 3, quoinMat);
    }
  }
  g.box(145, GRADE + 45, 34, 149, GRADE + 47, 88, timberMat);
  g.box(171, GRADE + 45, 34, 175, GRADE + 47, 88, timberMat);
  for (let rz = 35; rz <= 87; rz += 9) {
    g.box(144, GRADE + 48, rz, 176, GRADE + 49, rz + 1, plankMat);
  }
  // Climbing emerald ivy along North pergola post
  g.box(171, GRADE + 3, 32, 176, GRADE + 42, 35, foliageMat);
  g.box(172, GRADE + 8, 31, 175, GRADE + 36, 32, foliageDarkMat);

  // Four tiered painted wooden Langstroth beehives under pergola (gold, mint, rose, lilac)
  buildPaintedBeehive(g, 155, GRADE + 3, 40, hiveGoldMat, timberMat, roofAltMat);
  buildPaintedBeehive(g, 155, GRADE + 3, 53, hiveMintMat, timberMat, roofAltMat);
  buildPaintedBeehive(g, 155, GRADE + 3, 66, hiveRoseMat, timberMat, roofAltMat);
  buildPaintedBeehive(g, 155, GRADE + 3, 79, hiveLilacMat, timberMat, roofAltMat);

  // Purple-blue blooming lavender beds framing the terrace
  buildLavenderBed(g, 144, 26, 178, 33, quoinMat, foliageMat, foliageDarkMat, bloomAMat, bloomBMat, bloomDeepMat);
  buildLavenderBed(g, 144, 93, 178, 102, quoinMat, foliageMat, foliageDarkMat, bloomAMat, bloomBMat, bloomDeepMat);

  // Dry-carved shallow limestone bee-drinking trough on SE terrace (zero baked water voxels)
  g.box(TROUGH.x0, GRADE + 3, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, quoinMat);
  g.box(TROUGH.x0 - 1, TROUGH.rimY, TROUGH.z0 - 1, TROUGH.x1 + 1, TROUGH.rimY, TROUGH.z1 + 1, stoneTrimMat);
  g.clearBox(TROUGH.x0 + 3, TROUGH.floorY + 1, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.rimY + 2, TROUGH.z1 - 3);
  g.box(TROUGH.x0 + 3, TROUGH.floorY, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.floorY, TROUGH.z1 - 3, plinthMat);

  // =========================================================================
  // 8. 1F HONEY EXTRACTOR BENCH, 2F STORAGE LOFT & NIGHT-TIME AMBER LANTERNS
  // =========================================================================
  // 1F Honey Extraction & Bottling Workbench (South-West parlor, clear of portals & stairs)
  g.box(37, GRADE + 3, 102, 66, GRADE + 13, 114, plankMat);
  g.box(35, GRADE + 14, 101, 67, GRADE + 15, 115, plankLightMat);
  // Brass centrifugal honey extractor drum & golden honey jars
  g.box(40, GRADE + 16, 104, 48, GRADE + 24, 112, brassMat);
  g.box(53, GRADE + 16, 106, 56, GRADE + 21, 109, honeyJarMat);
  g.box(59, GRADE + 16, 106, 62, GRADE + 21, 109, honeyJarMat);

  // 2F Honey Storage Shelves & Beeswax Drying Desk (x = 35..115, z = 102..117)
  g.box(35, FLOOR2 + 2, 109, 67, FLOOR2 + 26, 117, timberMat);
  g.box(38, FLOOR2 + 10, 109, 64, FLOOR2 + 13, 114, honeyJarMat);
  g.box(38, FLOOR2 + 19, 109, 64, FLOOR2 + 22, 114, hiveGoldMat);
  // 2F harvest ledger & beeswax drying table
  g.box(93, FLOOR2 + 2, 104, 112, FLOOR2 + 13, 114, plankMat);
  g.box(91, FLOOR2 + 14, 102, 114, FLOOR2 + 15, 115, plankLightMat);
  g.box(99, FLOOR2 + 16, 106, 106, FLOOR2 + 18, 110, hiveGoldMat);

  // Moderate nocturnal warm amber lanterns (all bracket-anchored to solid masonry/timber)
  buildWallLantern(g, 59, GRADE + 34, D + 3, 0, -3, ironMat); // South porch West
  buildWallLantern(g, 104, GRADE + 34, D + 3, 0, -3, ironMat); // South porch East
  buildWallLantern(g, B + 3, GRADE + 34, 82, -3, 0, ironMat); // East apiary doorway
  buildWallLantern(g, MID_X, GRADE + 35, C + 6, 0, -3, ironMat); // 1F extraction parlor
  buildWallLantern(g, MID_X, FLOOR2 + 27, D - 6, 0, 3, ironMat); // 2F honey loft

  // =========================================================================
  // 9. FINAL PORTAL CLEARANCE PASS (GUARANTEED UNOBSTRUCTED, ZERO GLASS)
  // =========================================================================
  // Main South Porch Portal (`2.00m` wide x `2.625m` tall)
  g.clearBox(MID_X - 16, GRADE + 3, D - 5, MID_X + 16, GRADE + 3 + DOOR_H - 1, D + 5);
  // East Apiary Terrace Doorway (`1.625m` wide x `2.375m` tall)
  g.clearBox(B - 5, GRADE + 3, 86, B + 5, GRADE + 40, 112);

  return g;
}

const glassPanes = Object.freeze([
  // 1F & 2F South mullioned windows (warm nocturnal amber-tinted glass, clear of portals)
  Object.freeze({
    position: Object.freeze([toLocalX(40), toLocalY(GRADE + 32), toLocalZ(D - 2)]),
    size: Object.freeze([0.78, 1.18]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(123), toLocalY(GRADE + 32), toLocalZ(D - 2)]),
    size: Object.freeze([0.78, 1.18]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(40), toLocalY(FLOOR2 + 26), toLocalZ(D - 2)]),
    size: Object.freeze([0.78, 1.18]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(123), toLocalY(FLOOR2 + 26), toLocalZ(D - 2)]),
    size: Object.freeze([0.78, 1.18]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  // Dual South dormer windows
  Object.freeze({
    position: Object.freeze([toLocalX(53), toLocalY(PLATE + 11), toLocalZ(D - 3)]),
    size: Object.freeze([0.56, 0.56]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.42,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(110), toLocalY(PLATE + 11), toLocalZ(D - 3)]),
    size: Object.freeze([0.56, 0.56]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.42,
  }),
]);

// Lavender-dyed linen porch valance & East apiary pergola shade drapes (`pin: 'top'`, strictly below beams)
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(MID_X), toLocalY(GRADE + 45.2), toLocalZ(D + 14.8)]),
    size: Object.freeze([2.0, 0.36]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.awningLavender,
    amplitude: 0.06,
    phase: 0.3,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(174.8), toLocalY(GRADE + 35), toLocalZ(48)]),
    size: Object.freeze([1.1, 1.2]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    pin: 'top',
    tint: PAL.awningCream,
    amplitude: 0.07,
    phase: 1.4,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(174.8), toLocalY(GRADE + 35), toLocalZ(74)]),
    size: Object.freeze([1.1, 1.2]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    pin: 'top',
    tint: PAL.awningLavender,
    amplitude: 0.07,
    phase: 2.5,
  }),
]);


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "bee_drinking_stone_trough_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 305,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "bee_drinking_stone_trough_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.0625,
          y: 0.625,
          z: 2.4063,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.325,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = buildVoxelGrid();
  const signGrid = buildHoneycombSignGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(signGrid, SIGN_NODE);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Build & attach the real separable `apiary_honeycomb_sign` child mesh with real buffers
  const signHandle = buildCraftAssetHandle(SIGN_NODE, signGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = SIGN_CENTER_WORLD;
  for (const buf of signHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const signGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: SIGN_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: signHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: SIGN_NODE,
      pivotLocal: SIGN_PIVOT_WORLD,
      bounds: signHandle.bounds,
    },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) {
      handle.object3D.children = [];
    }
    handle.object3D.children.push(signGroup);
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
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,9.5,8],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.2,"hz":3.2,"floorY":0,"ceiling":8.075}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
