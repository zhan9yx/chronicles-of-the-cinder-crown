/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p3b_c10_rdw_caravan_campfire_laager.js
 * Session 2 Unified Variant B In-Place Upgrade (0.0625m / 1/16m):
 * `c10_rdw_caravan_campfire_laager` - 商队围车营
 * (Caravan Wagon Campfire Laager).
 *
 * Upgraded Engineering & Caravan Laager Guarantees:
 *  1. Preserves continuous 17-step solid oak staircase connecting the packed-earth &
 *     cobblestone camp courtyard (`0.0m`) to the NW Timber Watch-Lantern Platform (`3.375m`),
 *     plus a wide unobstructed South Wagon-Gate passage carved via `g.clearBox` (`2.81m x 2.81m`).
 *  2. 62.5mm micro-voxel sculpting with `VoxelV3SurfaceCraft.paint()` and `ArchitecturalRelief`
 *     (`wallFrame`, `steppedPier`, `archRing`) on the fortified South Wagon-Gate arch & NW
 *     watchtower stone pier bases, plus 5 canvas-hooped covered freight wagons with spoked
 *     iron-rimmed wooden wheels, ribbed canvas tilt canopies, central stone-ringed campfire
 *     with iron tripod cauldron and hewn-log benches, East timber horse hitching rail with
 *     hay bales, and dry-carved granite horse watering trough paired with `waterLayout` v2.
 *  3. Nocturnal campfire embers and warm amber camp-post & watchtower lanterns (`emissive_lamp`);
 *     crimson-and-ochre caravan banners (`pin: 'top'`) and NW watchtower pennant (`pin: 'left'`).
 *  4. Real separable named movable child submesh `caravan_gate_lantern` built in its own
 *     `VoxelCraftGrid` at 0.0625m with real voxel `buffers` and mounted on `handle.object3D`.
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

export const entryId = 'c10_rdw_caravan_campfire_laager';

const VS = 0.0625; // 1/16m (62.5mm) packed earth, cobble, wagon oak, canvas tilt & camp stone grain
const GRID_W = 205; // ~12.81m East-West laager span
const GRID_H = 142; // ~8.875m height (NW watchtower + banner mast)
const GRID_D = 180; // ~11.25m North-South laager span

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 54; // NW Watch-Lantern Platform deck = 3.375m
const PLATE = 96; // NW Watchtower roof eave = 6.00m

// Laager perimeter footprint (occupied x = 7..198 -> 12.0m, z = 7..169 -> 10.19m)
const A = 10; // West edge
const B = 195; // East edge
const C = 10; // North edge
const D = 166; // South wagon-gate line
const MID_X = Math.floor((A + B) / 2); // 102

// Fortified South Wagon-Gate Passage (`2.8125m` wide x `2.8125m` tall)
const DOOR_W = 45;
const DOOR_H = 45;

// Central stone-ringed campfire hearth & tripod cauldron
const HEARTH_CX = MID_X; // 102
const HEARTH_CZ = 93;

// Dry-carved granite horse watering trough in East hitching zone (zero baked water voxels)
const TROUGH = Object.freeze({
  x0: 131,
  x1: 154,
  z0: 90,
  z1: 106,
  floorY: 3,
  rimY: 11,
});

// Real separable named movable child submesh: wrought-iron hanging South wagon-gate lantern
const LANTERN_NODE = 'caravan_gate_lantern';
const LANTERN_VX = MID_X; // 102
const LANTERN_VY = 56; // Center at 3.50m, hung cleanly above 2.81m gate clearance
const LANTERN_VZ = 154;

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

const TROUGH_MIN_X = toLocalX(TROUGH.x0 + 3);
const TROUGH_MAX_X = toLocalX(TROUGH.x1 - 3);
const TROUGH_MIN_Z = toLocalZ(TROUGH.z0 + 3);
const TROUGH_MAX_Z = toLocalZ(TROUGH.z1 - 3);

// Canonical 3D waterLayout v2 for the East dry-carved horse watering trough


const HORSE_TROUGH_BASIN = Object.freeze({
  id: 'caravan_horse_watering_trough',
  kind: 'watering_trough',
  boundsMeters: Object.freeze({
    minX: TROUGH_MIN_X,
    maxX: TROUGH_MAX_X,
    minY: toLocalY(TROUGH.floorY + 2),
    maxY: toLocalY(TROUGH.rimY),
    minZ: TROUGH_MIN_Z,
    maxZ: TROUGH_MAX_Z,
  }),
  waterLevelY: toLocalY(TROUGH.rimY - 2),
  dryCarved: true,
});

const FACILITIES = Object.freeze([
  Object.freeze({
    id: 'campfire_cooking_cauldron',
    kind: 'campfire_cauldron',
    label: '营心石圈三脚铁锅篝火灶',
    positionLocal: Object.freeze([toLocalX(HEARTH_CX), 0.8, toLocalZ(HEARTH_CZ)]),
  }),
  Object.freeze({
    id: 'caravan_horse_trough',
    kind: 'water_trough',
    label: '东侧栓马栏干雕石砌饮马槽',
    positionLocal: Object.freeze([toLocalX(142), toLocalY(TROUGH.rimY), toLocalZ(98)]),
  }),
  Object.freeze({
    id: 'caravan_manifest_crate',
    kind: 'cargo_manifest_desk',
    label: '西侧商队货单清点木箱台',
    positionLocal: Object.freeze([toLocalX(58), 0.9, toLocalZ(90)]),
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
  storyHeightsMeters: Object.freeze([3.375, 2.625]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  door: Object.freeze({
    cellX: MID_X,
    cellY: GRADE,
    cellZ: 154,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  waterBasins: Object.freeze([HORSE_TROUGH_BASIN]),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_laager_courtyard',
      name: '商队围车中心篝火石院',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(45),
        maxX: toLocalX(160),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(45),
        maxZ: toLocalZ(138),
      }),
      features: Object.freeze([
        '中央石圈篝火、三脚铁锅架与原木长凳',
        '五辆拱篷大车环阵、货箱补给架与东侧拴马饮马槽',
        '17级实木阶梯直上西北角哨望灯台',
      ]),
    }),
    Object.freeze({
      id: 'watchtower_lookout_deck',
      name: '西北角木哨望灯台',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(16),
        maxX: toLocalX(54),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(16),
        maxZ: toLocalZ(54),
      }),
      features: Object.freeze([
        '高架哨望护栏、夜间营灯与商队旗杆',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '商队围车营',
  nameZh: '商队围车营',
  nameEn: 'Caravan Wagon Campfire Laager',
  category: 'building',
  baseClass: 'SettlementLayoutPlannerBase',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'caravan_campfire_laager',
  massingTopology: 'four_sided_wagon_laager_with_corner_watchtower',
  lore: '五辆拱篷货运大车合围而成的路边商队防卫车阵，车轮嵌铁箍、车厢满载货箱与酒桶，营心设石圈篝火、三脚铁锅架、原木长凳及干雕石砌饮马槽，西北角筑高架木哨望灯台并配十七级连续实木阶梯直通瞭望平台。',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: HORSE_TROUGH_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze([
    'caravan',
    'laager',
    'wagon',
    'camp',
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
    axis: Object.freeze([0, 0, 1]),
    pivot: LANTERN_PIVOT_WORLD,
    amplitudeRad: 0.12,
    frequencyHz: 0.38,
    phaseRad: 0.25,
    description: 'Swinging wrought-iron caravan signal lantern suspended from the South wagon-gate timber arch.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_laager_south_wagon_gate',
      kind: 'door_entry',
      label: '南侧商队辕木营门通道',
      approachLocal: makePose(MID_X, GRADE, D + 6, Math.PI),
      contactLocal: makePose(MID_X, GRADE, 154, Math.PI),
      exitLocal: makePose(MID_X, GRADE, 138, 0),
    }),
    Object.freeze({
      id: 'sock_campfire_cooking_cauldron',
      kind: 'workstation',
      label: '营心石圈三脚铁锅篝火灶',
      approachLocal: makePose(HEARTH_CX, GRADE, HEARTH_CZ + 16, Math.PI),
      contactLocal: makePose(HEARTH_CX, GRADE + 10, HEARTH_CZ + 6, Math.PI),
      exitLocal: makePose(HEARTH_CX, GRADE, HEARTH_CZ + 19, 0),
    }),
    Object.freeze({
      id: 'sock_caravan_horse_trough',
      kind: 'water_trough',
      label: '东侧栓马栏干雕石砌饮马槽',
      approachLocal: makePose(142, GRADE, TROUGH.z1 + 8, Math.PI),
      contactLocal: makePose(142, GRADE + 10, TROUGH.z1, Math.PI),
      exitLocal: makePose(142, GRADE, TROUGH.z1 + 11, 0),
    }),
    Object.freeze({
      id: 'sock_laager_central_campfire',
      kind: 'hearth_light',
      label: '营地中央石圈夜间篝火',
      approachLocal: makePose(HEARTH_CX - 16, GRADE, HEARTH_CZ, Math.PI * 0.5),
      contactLocal: makePose(HEARTH_CX - 6, GRADE + 6, HEARTH_CZ, Math.PI * 0.5),
      exitLocal: makePose(HEARTH_CX - 19, GRADE, HEARTH_CZ, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_caravan_manifest_crate',
      kind: 'text_lectern',
      label: '西侧商队货单清点木箱台',
      approachLocal: makePose(70, GRADE, 90, -Math.PI * 0.5),
      contactLocal: makePose(59, GRADE + 13, 90, -Math.PI * 0.5),
      exitLocal: makePose(74, GRADE, 90, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_gate_lantern_control',
      kind: 'mechanism_control',
      label: '南营门横梁锻铁信号挂灯',
      part: LANTERN_NODE,
      approachLocal: makePose(MID_X, GRADE, 163, Math.PI),
      contactLocal: makePose(LANTERN_VX, LANTERN_VY, LANTERN_VZ, Math.PI),
      exitLocal: makePose(MID_X, GRADE, 166, 0),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'laager_south_wagon_gate',
      kind: 'door',
      socket: 'sock_laager_south_wagon_gate',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(154)]),
    }),
    Object.freeze({
      id: 'campfire_cooking_cauldron',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_campfire_cooking_cauldron',
      at: Object.freeze([toLocalX(HEARTH_CX), 0.8, toLocalZ(HEARTH_CZ)]),
    }),
    Object.freeze({
      id: 'caravan_horse_trough',
      kind: 'water',
      socket: 'sock_caravan_horse_trough',
      at: Object.freeze([toLocalX(142), toLocalY(TROUGH.rimY), toLocalZ(98)]),
    }),
    Object.freeze({
      id: 'laager_central_campfire',
      kind: 'light',
      socket: 'sock_laager_central_campfire',
      at: Object.freeze([toLocalX(HEARTH_CX), 0.5, toLocalZ(HEARTH_CZ)]),
    }),
    Object.freeze({
      id: 'caravan_manifest_crate',
      kind: 'text',
      socket: 'sock_caravan_manifest_crate',
      at: Object.freeze([toLocalX(58), 0.9, toLocalZ(90)]),
    }),
    Object.freeze({
      id: 'gate_lantern_control',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_gate_lantern_control',
      at: LANTERN_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  earthDark: 0x5c4f3e,
  earthMid: 0x766651,
  cobble: 0x807d75,
  stoneDark: 0x54524e,
  stoneLight: 0x99958c,
  oakDark: 0x4b331e,
  oakMid: 0x76502e,
  oakLight: 0x9c6e44,
  cratePine: 0xb38a58,
  canvasCream: 0xe2d7be,
  canvasOchre: 0xcfb88c,
  shingleDark: 0x4e3b2c,
  forgedIron: 0x2f333a,
  bronzeAccent: 0xb68a3e,
  bannerCrimson: 0xa43026,
  bannerOchre: 0xd49a34,
  hayGold: 0xd2a648,
  emberGlow: 0xff7824,
  lanternGlow: 0xffda7a,
});

function tintHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function buildGateLanternGrid() {
  // Real separable movable child submesh: wrought-iron hanging caravan gate signal lantern (10x16x10 at 0.0625m)
  const lg = new VoxelCraftGrid(10, 16, 10, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.forgedIron);
  const bronzeMat = paint('metal', PAL.bronzeAccent);

  lg.box(4, 13, 4, 5, 15, 5, ironMat);
  lg.box(2, 11, 2, 7, 12, 7, ironMat);
  lg.box(2, 5, 2, 2, 10, 2, ironMat);
  lg.box(7, 5, 2, 7, 10, 2, ironMat);
  lg.box(2, 5, 7, 2, 10, 7, ironMat);
  lg.box(7, 5, 7, 7, 10, 7, ironMat);
  lg.box(3, 5, 3, 6, 10, 6, PAL.lanternGlow, 'emissive_lamp');
  lg.box(2, 3, 2, 7, 4, 7, bronzeMat);
  lg.box(4, 0, 4, 5, 2, 5, ironMat);
  return lg;
}

function buildCoveredWagon(
  g, x0, z0, length, width, alongX,
  oakDarkMat, oakMidMat, oakLightMat, crateMat, canvasMat, canvasAltMat, ironMat, bronzeMat
) {
  const x1 = alongX ? x0 + length : x0 + width;
  const z1 = alongX ? z0 + width : z0 + length;

  // Four grounded spoked wooden wheels with forged-iron tire rims & hubcaps (y = 3..13, touching ground slab y = 2)
  if (alongX) {
    for (const wx of [x0 + 8, x1 - 11]) {
      for (const wz of [z0, z1 - 2]) {
        g.box(wx - 4, GRADE + 3, wz, wx + 4, GRADE + 13, wz + 1, ironMat);
        g.box(wx - 3, GRADE + 4, wz, wx + 3, GRADE + 12, wz + 1, oakDarkMat);
        g.clearBox(wx - 2, GRADE + 5, wz, wx + 2, GRADE + 11, wz + 1);
        // Wheel spokes & iron hub
        g.box(wx, GRADE + 4, wz, wx, GRADE + 12, wz + 1, oakMidMat);
        g.box(wx - 3, GRADE + 8, wz, wx + 3, GRADE + 8, wz + 1, oakMidMat);
        g.box(wx - 1, GRADE + 7, wz, wx + 1, GRADE + 9, wz + 1, bronzeMat);
      }
      // Solid transverse oak axle connecting left & right wheels
      g.box(wx - 1, GRADE + 7, z0 + 2, wx + 1, GRADE + 9, z1 - 2, oakDarkMat);
    }
  } else {
    for (const wz of [z0 + 8, z1 - 11]) {
      for (const wx of [x0, x1 - 2]) {
        g.box(wx, GRADE + 3, wz - 4, wx + 1, GRADE + 13, wz + 4, ironMat);
        g.box(wx, GRADE + 4, wz - 3, wx + 1, GRADE + 12, wz + 3, oakDarkMat);
        g.clearBox(wx, GRADE + 5, wz - 2, wx + 1, GRADE + 11, wz + 2);
        // Wheel spokes & iron hub
        g.box(wx, GRADE + 4, wz, wx + 1, GRADE + 12, wz, oakMidMat);
        g.box(wx, GRADE + 8, wz - 3, wx + 1, GRADE + 8, wz + 3, oakMidMat);
        g.box(wx, GRADE + 7, wz - 1, wx + 1, GRADE + 9, wz + 1, bronzeMat);
      }
      g.box(x0 + 2, GRADE + 7, wz - 1, x1 - 2, GRADE + 9, wz + 1, oakDarkMat);
    }
  }

  // Timber wagon chassis bed & ribbed sideboards (y = 11..22)
  g.box(x0 + 2, GRADE + 11, z0 + 2, x1 - 2, GRADE + 13, z1 - 2, oakDarkMat);
  g.box(x0 + 2, GRADE + 14, z0 + 2, x1 - 2, GRADE + 22, z1 - 2, oakMidMat);
  g.clearBox(x0 + 5, GRADE + 14, z0 + 5, x1 - 5, GRADE + 22, z1 - 5);
  // Iron corner straps & top sideboard rail
  g.box(x0 + 2, GRADE + 22, z0 + 2, x1 - 2, GRADE + 22, z0 + 3, oakDarkMat);
  g.box(x0 + 2, GRADE + 22, z1 - 3, x1 - 2, GRADE + 22, z1 - 2, oakDarkMat);
  g.box(x0 + 2, GRADE + 14, z0 + 2, x0 + 3, GRADE + 22, z0 + 3, ironMat);
  g.box(x1 - 3, GRADE + 14, z0 + 2, x1 - 2, GRADE + 22, z0 + 3, ironMat);
  g.box(x0 + 2, GRADE + 14, z1 - 3, x0 + 3, GRADE + 22, z1 - 2, ironMat);
  g.box(x1 - 3, GRADE + 14, z1 - 3, x1 - 2, GRADE + 22, z1 - 2, ironMat);

  // Cargo crates & trade barrels inside wagon bed
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);
  g.box(midX - 5, GRADE + 14, midZ - 5, midX + 5, GRADE + 22, midZ + 5, crateMat);
  g.box(midX - 5, GRADE + 17, midZ - 5, midX + 5, GRADE + 18, midZ + 5, ironMat);

  // Hooped curved canvas tilt canopy (y = 23..43) with wooden hoop ribs & open ends
  const archSpan = Math.floor((alongX ? width : length) * 0.5);
  for (let ay = 0; ay <= 20; ay += 1) {
    const gy = GRADE + 23 + ay;
    const inset = ay < 9 ? 2 : Math.min(archSpan - 2, 2 + Math.floor((ay - 8) * 0.95));
    const cMat = ay % 4 === 0 ? canvasAltMat : canvasMat;
    if (alongX) {
      const az0 = z0 + inset;
      const az1 = z1 - inset;
      if (az0 <= az1) {
        g.box(x0 + 2, gy, az0, x1 - 2, gy, az0 + 1, cMat);
        g.box(x0 + 2, gy, az1 - 1, x1 - 2, gy, az1, cMat);
        if (ay >= 17) g.box(x0 + 2, gy, az0, x1 - 2, gy, az1, cMat);
        // External bent-wood hoop ribs along wagon length
        for (let hx = x0 + 6; hx <= x1 - 6; hx += 10) {
          g.box(hx, gy, az0, hx, gy, az0, oakLightMat);
          g.box(hx, gy, az1, hx, gy, az1, oakLightMat);
        }
      }
    } else {
      const ax0 = x0 + inset;
      const ax1 = x1 - inset;
      if (ax0 <= ax1) {
        g.box(ax0, gy, z0 + 2, ax0 + 1, gy, z1 - 2, cMat);
        g.box(ax1 - 1, gy, z0 + 2, ax1, gy, z1 - 2, cMat);
        if (ay >= 17) g.box(ax0, gy, z0 + 2, ax1, gy, z1 - 2, cMat);
        for (let hz = z0 + 6; hz <= z1 - 6; hz += 10) {
          g.box(ax0, gy, hz, ax0, gy, hz, oakLightMat);
          g.box(ax1, gy, hz, ax1, gy, hz, oakLightMat);
        }
      }
    }
  }
}

function buildLanternPost(g, cx, cz, height, oakDarkMat, ironMat, bronzeMat) {
  g.box(cx - 1, GRADE + 3, cz - 1, cx + 2, GRADE + 6, cz + 2, ironMat);
  g.box(cx, GRADE + 3, cz, cx + 1, GRADE + height, cz + 1, oakDarkMat);
  g.box(cx - 2, GRADE + height, cz - 2, cx + 3, GRADE + height + 1, cz + 3, bronzeMat);
  g.box(cx - 1, GRADE + height + 2, cz - 1, cx + 2, GRADE + height + 5, cz + 2, PAL.lanternGlow, 'emissive_lamp');
  g.box(cx - 2, GRADE + height + 6, cz - 2, cx + 3, GRADE + height + 7, cz + 3, ironMat);
  g.box(cx, GRADE + height + 8, cz, cx + 1, GRADE + height + 9, cz + 1, bronzeMat);
}

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const earthDarkBase = paint('ashlar', PAL.earthDark);
  const earthMidBase = paint('ashlar', PAL.earthMid);
  const cobbleBase = paint('ashlar', PAL.cobble);
  const stoneDarkMat = paint('ashlar', PAL.stoneDark);
  const stoneLightMat = paint('ashlar', PAL.stoneLight);
  const oakDarkMat = paint('timber', PAL.oakDark);
  const oakMidMat = paint('timber', PAL.oakMid);
  const oakLightMat = paint('timber', PAL.oakLight);
  const crateMat = paint('timber', PAL.cratePine);
  const canvasMat = paint('silk', PAL.canvasCream);
  const canvasAltMat = paint('silk', PAL.canvasOchre);
  const shingleMat = paint('tile', PAL.shingleDark);
  const ironMat = paint('metal', PAL.forgedIron);
  const bronzeMat = paint('metal', PAL.bronzeAccent);
  const hayMat = paint('thatch', PAL.hayGold);

  const earthDarkMat = (x, y, z) => tintHex(earthDarkBase(x, y, z), ((x * 3 + z * 5) % 9 === 0) ? -8 : 0);
  const earthMidMat = (x, y, z) => {
    const dx = x - HEARTH_CX;
    const dz = z - HEARTH_CZ;
    const damp = (dx * dx + dz * dz > 4500) ? -10 : 0;
    return tintHex(earthMidBase(x, y, z), damp);
  };
  const cobbleMat = (x, y, z) => {
    const base = cobbleBase(x, y, z);
    const seam = (x % 5 === 0 || z % 5 === 0) ? -14 : (((x + z) % 7 === 0) ? 8 : 0);
    return tintHex(base, seam);
  };

  // =========================================================================
  // 1. GROUNDED PACKED-EARTH ROADBED & COBBLESTONE CAMP COURTYARD (bufMinY === 0)
  // =========================================================================
  g.box(A - 3, GRADE, C - 3, B + 3, GRADE + 1, D + 3, earthDarkMat);
  g.box(A - 2, GRADE + 2, C - 2, B + 2, GRADE + 2, D + 2, earthMidMat);
  // Central cobblestone camp courtyard & South wagon-gate road approach
  g.box(45, GRADE + 2, 45, 160, GRADE + 2, 138, cobbleMat);
  g.box(MID_X - 24, GRADE + 2, 134, MID_X + 24, GRADE + 2, D + 2, cobbleMat);

  // =========================================================================
  // 2. DEFENSIVE RING OF 5 CANVAS-HOOPED COVERED FREIGHT WAGONS
  // =========================================================================
  // 1) North-East Wagon (East of watchtower staircase landing)
  buildCoveredWagon(g, 144, 16, 45, 24, true, oakDarkMat, oakMidMat, oakLightMat, crateMat, canvasMat, canvasAltMat, ironMat, bronzeMat);
  // 2) East Wagon
  buildCoveredWagon(g, 165, 54, 64, 24, false, oakDarkMat, oakMidMat, oakLightMat, crateMat, canvasMat, canvasAltMat, ironMat, bronzeMat);
  // 3) West Wagon (South of NW watchtower)
  buildCoveredWagon(g, 16, 67, 61, 24, false, oakDarkMat, oakMidMat, oakLightMat, crateMat, canvasMat, canvasAltMat, ironMat, bronzeMat);
  // 4) South-West Wagon (flanking South gate West)
  buildCoveredWagon(g, 22, 138, 51, 24, true, oakDarkMat, oakMidMat, oakLightMat, crateMat, canvasMat, canvasAltMat, ironMat, bronzeMat);
  // 5) South-East Wagon (flanking South gate East)
  buildCoveredWagon(g, 131, 138, 51, 24, true, oakDarkMat, oakMidMat, oakLightMat, crateMat, canvasMat, canvasAltMat, ironMat, bronzeMat);

  // =========================================================================
  // 3. FORTIFIED SOUTH WAGON-GATE ARCH & BANNERS (ArchitecturalRelief piers + arch)
  // =========================================================================
  const gateStamp = wallFrame(g, 'front', 154);
  steppedPier(gateStamp, {
    center: 78, base: 3, spring: 64, half: 3,
    stone: oakDarkMat, trim: stoneLightMat,
  });
  steppedPier(gateStamp, {
    center: 126, base: 3, spring: 64, half: 3,
    stone: oakDarkMat, trim: stoneLightMat,
  });
  archRing(gateStamp, {
    center: MID_X, spring: 48, radius: 19, thickness: 3, depth: 3,
    stone: oakDarkMat, joint: ironMat, key: bronzeMat,
  });
  // Overhead timber arch lintel beam & shingle gable cap
  g.box(74, GRADE + 63, 152, 130, GRADE + 67, 156, oakDarkMat);
  g.box(75, GRADE + 68, 150, 129, GRADE + 70, 158, shingleMat);
  g.box(77, GRADE + 71, 152, 127, GRADE + 72, 156, oakMidMat);
  // Banner cross-arms anchored cleanly into West & East gate posts
  g.box(70, GRADE + 50, 153, 77, GRADE + 52, 156, ironMat);
  g.box(127, GRADE + 50, 153, 134, GRADE + 52, 156, ironMat);

  // =========================================================================
  // 4. NW CORNER TIMBER WATCH-LANTERN PLATFORM & CONTINUOUS 17-STEP STAIRCASE
  // =========================================================================
  // Grounded corner oak posts with stone footings (x = 16..54, z = 16..54, gy = 3..PLATE)
  for (const px of [16, 51]) {
    for (const pz of [16, 51]) {
      g.box(px - 1, GRADE + 3, pz - 1, px + 4, GRADE + 10, pz + 4, stoneLightMat);
      g.box(px, GRADE + 10, pz, px + 3, PLATE, pz + 3, oakDarkMat);
    }
  }
  // ArchitecturalRelief stepped stone pier accents on South face of watchtower base
  const towerStamp = wallFrame(g, 'front', 54);
  steppedPier(towerStamp, {
    center: 18, base: 3, spring: 24, half: 2,
    stone: stoneDarkMat, trim: stoneLightMat,
  });
  steppedPier(towerStamp, {
    center: 52, base: 3, spring: 24, half: 2,
    stone: stoneDarkMat, trim: stoneLightMat,
  });

  // Cross-braced lower timber storage shelter under platform
  g.box(19, GRADE + 26, 16, 51, GRADE + 28, 18, oakMidMat);
  g.box(16, GRADE + 26, 19, 18, GRADE + 28, 51, oakMidMat);
  // Lookout deck floor at gy = FLOOR2..FLOOR2+2 (3.375m)
  g.box(16, FLOOR2, 16, 54, FLOOR2 + 1, 54, oakMidMat);
  g.box(16, FLOOR2 + 2, 16, 54, FLOOR2 + 2, 54, oakLightMat);
  // Lookout timber balustrade on North, West & South sides (East open at z = 21..38 for stairs)
  g.box(16, FLOOR2 + 3, 16, 54, FLOOR2 + 14, 18, oakDarkMat);
  g.box(16, FLOOR2 + 3, 16, 18, FLOOR2 + 14, 54, oakDarkMat);
  g.box(16, FLOOR2 + 3, 52, 54, FLOOR2 + 14, 54, oakDarkMat);
  g.box(52, FLOOR2 + 3, 40, 54, FLOOR2 + 14, 54, oakDarkMat);
  // Pitched dark-shingle watchtower hip roof (gy = PLATE..PLATE+19)
  for (let ry = 0; ry <= 19; ry += 1) {
    const gy = PLATE + ry;
    const x0 = 13 + ry;
    const x1 = 57 - ry;
    const z0 = 13 + ry;
    const z1 = 57 - ry;
    if (x0 > x1 || z0 > z1) break;
    g.box(x0, gy, z0, x1, gy, z0 + 1, shingleMat);
    g.box(x0, gy, z1 - 1, x1, gy, z1, shingleMat);
    g.box(x0, gy, z0, x0 + 1, gy, z1, shingleMat);
    g.box(x1 - 1, gy, z0, x1, gy, z1, shingleMat);
    if (ry >= 16) g.box(x0, gy, z0, x1, gy, z1, shingleMat);
  }
  // Tall banner mast rising from NW watchtower corner (x = 17..19, z = 17..19, gy = 96..138)
  g.box(17, PLATE, 17, 19, 135, 19, oakDarkMat);
  g.box(17, 136, 17, 19, 138, 19, ironMat);

  // Watchtower deck warm lantern on grounded corner post
  g.box(51, FLOOR2 + 15, 51, 53, FLOOR2 + 17, 53, ironMat);
  g.box(51, FLOOR2 + 18, 51, 53, FLOOR2 + 21, 53, PAL.lanternGlow, 'emissive_lamp');
  g.box(50, FLOOR2 + 22, 50, 54, FLOOR2 + 23, 54, ironMat);

  // Continuous 17-Step Walkable Oak Staircase ascending East-to-West onto NW Watchtower Deck
  // Spans x = 55..139, z = 21..38 (width = 1.125m, flush with FLOOR2+2 = 56 at x=54)
  for (let i = 0; i < 17; i += 1) {
    const sx1 = 139 - i * 5;
    const sx0 = sx1 - 4;
    const topY = GRADE + 5 + Math.round(i * 3.1875); // i=0 -> 5, i=16 -> 56
    g.box(sx0, GRADE + 2, 21, sx1, topY, 38, oakMidMat);
    g.box(sx0, topY, 21, sx1, topY, 38, oakLightMat);
    // Solid South outer timber stringer rail grounded to courtyard floor
    g.box(sx0, GRADE + 2, 39, sx1, topY + 4, 40, oakDarkMat);
  }

  // =========================================================================
  // 5. CENTRAL STONE-RINGED CAMPFIRE, IRON TRIPOD CAULDRON & LOG BENCHES
  // =========================================================================
  // Circular-stepped dry-stone campfire ring (radius 10)
  g.box(HEARTH_CX - 10, GRADE + 3, HEARTH_CZ - 10, HEARTH_CX + 10, GRADE + 8, HEARTH_CZ + 10, stoneLightMat);
  g.clearBox(HEARTH_CX - 6, GRADE + 3, HEARTH_CZ - 6, HEARTH_CX + 6, GRADE + 9, HEARTH_CZ + 6);
  // Charred firewood & glowing nocturnal campfire embers
  g.box(HEARTH_CX - 5, GRADE + 3, HEARTH_CZ - 5, HEARTH_CX + 5, GRADE + 5, HEARTH_CZ + 5, oakDarkMat);
  g.box(HEARTH_CX - 3, GRADE + 5, HEARTH_CZ - 3, HEARTH_CX + 3, GRADE + 8, HEARTH_CZ + 3, PAL.emberGlow, 'emissive_lamp');
  // Grounded forged-iron tripod frame & riveted iron soup cauldron connected cleanly to crossbar
  g.box(HEARTH_CX - 8, GRADE + 3, HEARTH_CZ, HEARTH_CX - 6, GRADE + 26, HEARTH_CZ + 1, ironMat);
  g.box(HEARTH_CX + 6, GRADE + 3, HEARTH_CZ, HEARTH_CX + 8, GRADE + 26, HEARTH_CZ + 1, ironMat);
  g.box(HEARTH_CX - 8, GRADE + 26, HEARTH_CZ, HEARTH_CX + 8, GRADE + 28, HEARTH_CZ + 1, ironMat);
  g.box(HEARTH_CX, GRADE + 18, HEARTH_CZ, HEARTH_CX + 1, GRADE + 26, HEARTH_CZ + 1, ironMat);
  g.box(HEARTH_CX - 4, GRADE + 12, HEARTH_CZ - 4, HEARTH_CX + 4, GRADE + 18, HEARTH_CZ + 4, ironMat);
  g.box(HEARTH_CX - 3, GRADE + 17, HEARTH_CZ - 3, HEARTH_CX + 3, GRADE + 18, HEARTH_CZ + 3, bronzeMat);

  // Hewn-log seating benches around campfire
  g.box(HEARTH_CX - 13, GRADE + 3, HEARTH_CZ - 21, HEARTH_CX + 13, GRADE + 8, HEARTH_CZ - 16, oakMidMat);
  g.box(HEARTH_CX - 13, GRADE + 3, HEARTH_CZ + 16, HEARTH_CX + 13, GRADE + 8, HEARTH_CZ + 21, oakMidMat);
  g.box(HEARTH_CX - 21, GRADE + 3, HEARTH_CZ - 10, HEARTH_CX - 16, GRADE + 8, HEARTH_CZ + 10, oakMidMat);

  // =========================================================================
  // 6. EAST HORSE HITCHING RAIL, DRY-CARVED WATERING TROUGH & WEST CARGO RACK
  // =========================================================================
  g.box(133, GRADE + 3, 67, 135, GRADE + 18, 69, oakDarkMat);
  g.box(150, GRADE + 3, 67, 152, GRADE + 18, 69, oakDarkMat);
  g.box(131, GRADE + 14, 67, 154, GRADE + 16, 69, oakLightMat);
  g.box(134, GRADE + 3, 72, 149, GRADE + 11, 82, hayMat);

  // Dry-carved granite horse watering trough (zero baked water voxels)
  g.box(TROUGH.x0, GRADE + 3, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, stoneLightMat);
  g.clearBox(TROUGH.x0 + 3, TROUGH.floorY + 2, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.rimY + 3, TROUGH.z1 - 3);
  g.box(TROUGH.x0 + 3, TROUGH.floorY, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.floorY + 1, TROUGH.z1 - 3, stoneDarkMat);

  // West supply cargo crates & quartermaster tally crate desk
  g.box(51, GRADE + 3, 83, 64, GRADE + 14, 96, crateMat);
  g.box(51, GRADE + 8, 83, 64, GRADE + 9, 96, ironMat);
  g.box(53, GRADE + 15, 85, 61, GRADE + 16, 93, canvasMat); // Trade manifest ledger
  g.box(51, GRADE + 3, 99, 62, GRADE + 13, 109, oakMidMat);
  g.box(51, GRADE + 3, 69, 62, GRADE + 13, 78, oakMidMat);

  // Secondary grounded camp-corner lantern posts
  buildLanternPost(g, 155, 130, 35, oakDarkMat, ironMat, bronzeMat); // SE camp corner
  buildLanternPost(g, 50, 130, 35, oakDarkMat, ironMat, bronzeMat); // SW camp corner
  buildLanternPost(g, 154, 48, 35, oakDarkMat, ironMat, bronzeMat); // NE camp corner

  // =========================================================================
  // 7. FINAL SOUTH WAGON-GATE CLEARANCE PASS (GUARANTEED UNOBSTRUCTED)
  // =========================================================================
  g.clearBox(MID_X - 22, GRADE + 3, 138, MID_X + 22, GRADE + 3 + DOOR_H - 1, D + 3);

  return g;
}

const glassPanes = Object.freeze([]);

// Twin South gate banners (`pin: 'top'`) below gate cross-arms + NW watchtower mast pennant (`pin: 'left'`)
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(74), toLocalY(GRADE + 38), toLocalZ(156)]),
    size: Object.freeze([0.52, 1.44]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.bannerCrimson,
    amplitude: 0.09,
    phase: 0.2,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(131), toLocalY(GRADE + 38), toLocalZ(156)]),
    size: Object.freeze([0.52, 1.44]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.bannerOchre,
    amplitude: 0.09,
    phase: 1.4,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(26), toLocalY(130), toLocalZ(18)]),
    size: Object.freeze([1.0, 0.48]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'left',
    tint: PAL.bannerCrimson,
    amplitude: 0.12,
    phase: 2.6,
  }),
]);


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "caravan_horse_watering_trough_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 249,
    spillRimY: 0.6875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "caravan_horse_watering_trough_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.5,
          y: 0.6875,
          z: 0.5,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.25,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = buildVoxelGrid();
  const lanternGrid = buildGateLanternGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(lanternGrid, LANTERN_NODE);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.85,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Build & attach the real separable `caravan_gate_lantern` child mesh with real buffers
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
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.125,8.75,10.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.85,"hz":4.1,"floorY":0,"ceiling":7.4375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
