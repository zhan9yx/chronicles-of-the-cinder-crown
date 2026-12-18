/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_orchard_cider_press_barn.js
 * Phase 3 (Wave P3B14 Seat 2) Standalone Rural Massing Module:
 * `c5_rur_orchard_cider_press_barn` - 果园苹果酒压榨谷仓
 * (Orchard Oak-Screw Cider Press and Cellar Barn).
 *
 * Phase 3 P3B14 Engineering & Orchard Cider Barn Guarantees:
 *  1. Resolves `levels_disconnected`: connects the 1F Cider-Pressing & Barrel Hall
 *     (`0.0m`) to the 2F Hay & Apple-Crate Storage Loft (`3.40m`) via a continuous
 *     17-step solid oak interior staircase (`1.20m` wide, rise `0.20m`, tread `0.30m`)
 *     with an unobstructed stairwell (`>= 2.60m` headroom at every step and landing),
 *     plus wide clear portals carved via `g.clearBox` (South Double Barn-Door Portal
 *     `2.20m x 2.60m` with open X-braced leaves, East Press-Yard Doorway `1.80m x 2.50m`,
 *     North Cask-Loading Doorway `1.40m x 2.40m`, zero glass in passages, `detached_cells = 0`).
 *  2. Heritage Orchard Cider Press Barn Silhouette: grounded fieldstone plinth
 *     (`bufMinY === 0`, `groundOffsetY === 0`), barn-red board-and-batten timber walls
 *     with cream trim and orchard-green shutters, steep cedar-shingle gable roof with
 *     front hoist beam and central louvered cupola, East covered Cider-Pressing Yard
 *     housing a twin-post oak-screw cider press, brimming red-and-gold apple crates,
 *     iron-hooped oak cider barrels, dry-carved limestone apple-wash trough paired with
 *     canonical 3D `fluidContainers` v2 (zero baked water voxels), and West brick-and-stone
 *     mulled-cider kettle hearth with continuous hollow vertical smoke flue.
 *  3. Nocturnal Barn Lanterns & Awnings: moderate warm amber barn, press-yard, loft,
 *     and cupola lanterns (`emissive_lamp`) plus hearth embers; striped harvest banners
 *     (`pin: 'top'`) suspended strictly below solid wall-anchored timber/iron arms.
 *  4. Real separable named movable child submesh `cider_barn_hoist_pulley` built in its
 *     own `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`,
 *     with top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `fluidContainers`, `build`) passing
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

export const entryId = 'c5_rur_orchard_cider_press_barn';

const OLD_VS = 0.10;
const VS = 0.0625; // 62.5mm unified Variant B barn-red timber, fieldstone, cedar shingle & oak cask grain
const SCALE = OLD_VS / VS; // 1.6x native fine grid scale
const GRID_W = 120; // 12.00m width (main barn + East covered cider-press yard)
const GRID_H = 104; // 10.40m height
const GRID_D = 100; // 10.00m depth
const FINE_W = Math.round(GRID_W * SCALE); // 192
const FINE_H = Math.round(GRID_H * SCALE); // 166
const FINE_D = Math.round(GRID_D * SCALE); // 160

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Hay & Apple-Crate Storage Loft deck = 3.40m
const PLATE = 62; // Main barn eave plate = 6.20m

// Main barn footprint
const A = 14; // West wall
const B = 88; // East wall adjoining cider-press yard
const C = 14; // North wall
const D = 80; // South double barn-door wall
const MID_X = Math.floor((A + B) / 2); // 51

// East covered cider-pressing yard
const YARD_X0 = B + 1; // 89
const YARD_X1 = 114;
const YARD_Z0 = 18;
const YARD_Z1 = 78;

// Main South Double Barn Portal (`2.20m` wide x `2.60m` tall)
const DOOR_W = 22;
const DOOR_H = 26;

// Dry-carved limestone apple-wash & juice-catch stone trough (zero baked water voxels)
const TROUGH = Object.freeze({
  x0: 94,
  x1: 108,
  z0: 62,
  z1: 74,
  floorY: 2,
  rimY: 7,
});

// West brick-and-stone mulled-cider stove hearth & continuous hollow chimney flue
const HEARTH_CX = 15;
const HEARTH_CZ = 48;
const FLUE_TOP = 94;

// Real separable named movable child submesh: oak & forged-iron loft hoist pulley block
const HOIST_NODE = 'cider_barn_hoist_pulley';
const HOIST_VX = MID_X; // 51
const HOIST_VY = 76; // Center at 7.60m (7.10m..8.10m), hung under gable hoist beam at y=82
const HOIST_VZ = D + 5; // 85

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * OLD_VS).toFixed(4);
}

function createScaledGrid(fg, s) {
  const sc0 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round(v * s)));
  const sc1 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round((v + 1) * s) - 1));
  const norm = (a, b, lim) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const p0 = sc0(lo, lim);
    const p1 = Math.max(p0, sc1(hi, lim));
    return [p0, p1];
  };
  return {
    box(x0, y0, z0, x1, y1, z1, color, key) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.box(fx0, fy0, fz0, fx1, fy1, fz1, color, key);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
  };
}

const HOIST_CENTER_WORLD = Object.freeze([
  toLocalX(HOIST_VX),
  toLocalY(HOIST_VY),
  toLocalZ(HOIST_VZ),
]);

const HOIST_PIVOT_WORLD = Object.freeze([
  toLocalX(HOIST_VX),
  toLocalY(HOIST_VY + 5),
  toLocalZ(HOIST_VZ),
]);

const TROUGH_MIN_X = toLocalX(TROUGH.x0 + 2);
const TROUGH_MAX_X = toLocalX(TROUGH.x1 - 2);
const TROUGH_MIN_Z = toLocalZ(TROUGH.z0 + 2);
const TROUGH_MAX_Z = toLocalZ(TROUGH.z1 - 2);

// Canonical 干式闭壳 fluidContainers for the East press-yard dry-carved apple-wash stone trough


const APPLE_WASH_BASIN = Object.freeze({
  id: 'orchard_apple_wash_basin',
  kind: 'apple_wash_stone_trough',
  boundsMeters: Object.freeze({
    minX: TROUGH_MIN_X,
    maxX: TROUGH_MAX_X,
    minY: toLocalY(TROUGH.floorY + 1),
    maxY: toLocalY(TROUGH.rimY),
    minZ: TROUGH_MIN_Z,
    maxZ: TROUGH_MAX_Z,
  }),
  waterLevelY: toLocalY(TROUGH.rimY - 1),
  dryCarved: true,
});

const FACILITIES = Object.freeze([
  Object.freeze({
    id: 'oak_screw_cider_press',
    kind: 'cider_screw_press',
    label: '东棚双柱橡木螺旋榨汁压机',
    positionLocal: Object.freeze([toLocalX(100), 1.1, toLocalZ(36)]),
  }),
  Object.freeze({
    id: 'apple_wash_stone_trough',
    kind: 'water_trough',
    label: '东棚干雕石灰岩洗果接汁槽',
    positionLocal: Object.freeze([toLocalX(101), toLocalY(TROUGH.rimY), toLocalZ(68)]),
  }),
  Object.freeze({
    id: 'mulled_cider_hearth',
    kind: 'brewing_hearth',
    label: '西侧红砖热苹果酒铜釜灶膛',
    positionLocal: Object.freeze([toLocalX(18), 0.6, toLocalZ(HEARTH_CZ)]),
  }),
  Object.freeze({
    id: 'orchard_vintage_tally',
    kind: 'tally_desk',
    label: '二层果园年份苹果酒账台',
    positionLocal: Object.freeze([toLocalX(66), toLocalY(FLOOR2 + 9), toLocalZ(68)]),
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
  storyHeightsMeters: Object.freeze([3.4, 2.8]),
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
  waterBasins: Object.freeze([APPLE_WASH_BASIN]),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'room_1f_cider_pressing_hall',
      name: '一层苹果酒压榨与橡木桶酒窖厅',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '斜撑双开谷仓大门与橡木铁箍酒桶阵',
        '西侧热苹果酒铜釜灶膛与贯穿屋顶空心竖向烟道',
        '17级橡木室内阶梯直通二层干草果筐阁楼',
      ]),
    }),
    Object.freeze({
      id: 'room_1f_east_press_yard',
      name: '东侧有顶螺旋榨汁场',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(YARD_X0),
        maxX: toLocalX(YARD_X1),
        minY: 0,
        maxY: toLocalY(32),
        minZ: toLocalZ(YARD_Z0),
        maxZ: toLocalZ(YARD_Z1),
      }),
      features: Object.freeze([
        '双柱橡木螺旋榨汁压机与红金苹果分拣木筐',
        '干雕石灰岩洗果槽（3D fluidContainers v2）',
      ]),
    }),
    Object.freeze({
      id: 'room_2f_hay_apple_loft',
      name: '二层干草果筐储藏阁楼',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '金黄干草垛、苹果储藏筐与年份账台',
        '前山墙吊装横梁与滑轮组',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '果园苹果酒压榨谷仓',
  nameEn: 'Orchard Oak-Screw Cider Press and Cellar Barn',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  culture: 'kingdom_morningstar',
  buildingRole: 'orchard_cider_press_barn',
  massingTopology: 'gable_barn_with_press_yard',
  lore: '乡野红木板壁与田野石基筑成的双层果园苹果酒压榨谷仓，前立面设斜撑双开谷仓大门与山墙吊装滑轮，东侧有顶压榨场置双柱橡木螺旋榨汁压机、红金苹果筐与干雕洗果石槽，室内一层存陈酿橡木桶与热苹果酒铜釜灶，经十七级橡木梯直上二层干草果筐阁楼。',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: APPLE_WASH_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze([
    'rural',
    'orchard_cider_barn',
    'cider_press',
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
    node: HOIST_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: HOIST_PIVOT_WORLD,
    amplitudeRad: 0.1,
    frequencyHz: 0.34,
    phaseRad: 0.3,
    description: 'Swinging oak-and-iron hayloft hoist pulley block suspended from the South barn gable beam.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_cider_barn_south_portal',
      kind: 'door_entry',
      label: '斜撑双开谷仓南大门',
      approachLocal: makePose(MID_X, GRADE, D + 8, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 7, 0),
    }),
    Object.freeze({
      id: 'sock_oak_screw_cider_press',
      kind: 'workstation',
      label: '东棚双柱橡木螺旋榨汁压机',
      approachLocal: makePose(100, GRADE, 45, Math.PI),
      contactLocal: makePose(100, GRADE + 9, 41, Math.PI),
      exitLocal: makePose(100, GRADE, 47, 0),
    }),
    Object.freeze({
      id: 'sock_apple_wash_stone_trough',
      kind: 'water_trough',
      label: '东棚干雕石灰岩洗果接汁槽',
      approachLocal: makePose(101, GRADE, TROUGH.z1 + 5, Math.PI),
      contactLocal: makePose(101, GRADE + 6, TROUGH.z1, Math.PI),
      exitLocal: makePose(101, GRADE, TROUGH.z1 + 7, 0),
    }),
    Object.freeze({
      id: 'sock_mulled_cider_hearth',
      kind: 'hearth_light',
      label: '西侧红砖热苹果酒铜釜灶膛',
      approachLocal: makePose(24, GRADE, HEARTH_CZ, -Math.PI * 0.5),
      contactLocal: makePose(18, GRADE + 5, HEARTH_CZ, -Math.PI * 0.5),
      exitLocal: makePose(26, GRADE, HEARTH_CZ, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_orchard_vintage_tally',
      kind: 'text_lectern',
      label: '二层果园年份苹果酒账台',
      approachLocal: makePose(66, FLOOR2, 60, 0),
      contactLocal: makePose(66, FLOOR2 + 8, 67, 0),
      exitLocal: makePose(66, FLOOR2, 58, Math.PI),
    }),
    Object.freeze({
      id: 'sock_barn_hoist_control',
      kind: 'mechanism_control',
      label: '山墙横梁橡木铁箍吊装滑轮',
      part: HOIST_NODE,
      approachLocal: makePose(MID_X, GRADE, D + 7, Math.PI),
      contactLocal: makePose(HOIST_VX, HOIST_VY, HOIST_VZ, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D + 9, 0),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cider_barn_south_portal',
      kind: 'door',
      socket: 'sock_cider_barn_south_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'oak_screw_cider_press',
      kind: 'station',
      domain: 'brewing',
      socket: 'sock_oak_screw_cider_press',
      at: Object.freeze([toLocalX(100), 1.1, toLocalZ(36)]),
    }),
    Object.freeze({
      id: 'apple_wash_stone_trough',
      kind: 'water',
      socket: 'sock_apple_wash_stone_trough',
      at: Object.freeze([toLocalX(101), toLocalY(TROUGH.rimY), toLocalZ(68)]),
    }),
    Object.freeze({
      id: 'mulled_cider_hearth',
      kind: 'light',
      socket: 'sock_mulled_cider_hearth',
      at: Object.freeze([toLocalX(18), 0.6, toLocalZ(HEARTH_CZ)]),
    }),
    Object.freeze({
      id: 'orchard_vintage_tally',
      kind: 'text',
      socket: 'sock_orchard_vintage_tally',
      at: Object.freeze([toLocalX(66), toLocalY(FLOOR2 + 9), toLocalZ(68)]),
    }),
    Object.freeze({
      id: 'barn_hoist_control',
      kind: 'control',
      node: HOIST_NODE,
      socket: 'sock_barn_hoist_control',
      at: HOIST_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  fieldstoneDark: 0x5c5850,
  fieldstoneMid: 0x7a746a,
  limestone: 0xbcb4a4,
  barnRed: 0x8f2f24,
  barnRedDark: 0x6f231a,
  creamTrim: 0xe6dcc8,
  oakMid: 0x7b5332,
  oakLight: 0x9b6d43,
  oakDark: 0x4d321d,
  cedarRoof: 0x6a4b35,
  cedarDark: 0x4f3625,
  shutterGreen: 0x355f3c,
  brickRed: 0x8c4a38,
  copperKettle: 0xc46f3a,
  forgedIron: 0x32363c,
  appleRed: 0xc9382b,
  appleGold: 0xe4b23c,
  hayGold: 0xd4a846,
  bannerRed: 0xa63228,
  bannerGold: 0xd99e34,
  emberGlow: 0xff7a28,
  lanternGlow: 0xffda7a,
  windowWarm: 0xf5d48e,
});

function buildHoistPulleyGrid() {
  // Real separable movable child submesh: iron-strapped oak hayloft hoist pulley block (6.25cm)
  const fhg = new VoxelCraftGrid(Math.round(6 * SCALE), Math.round(10 * SCALE), Math.round(6 * SCALE), { voxelSizeMeters: VS });
  const hg = createScaledGrid(fhg, SCALE);
  const ironMat = paint('metal', PAL.forgedIron);
  const oakMat = paint('timber', PAL.oakDark);
  const ropeMat = paint('thatch', PAL.hayGold);

  // Top iron shackle & hanger strap (y = 7..9)
  hg.box(2, 7, 2, 3, 9, 3, ironMat);
  // Pulley wooden sheave housing & iron cheek plates (y = 3..6)
  hg.box(1, 3, 1, 4, 6, 4, oakMat);
  hg.box(0, 4, 2, 5, 5, 3, ironMat);
  // Hanging hemp hoist rope & forged-iron bale hook (y = 0..2)
  hg.box(2, 1, 2, 3, 2, 3, ropeMat);
  hg.box(2, 0, 2, 4, 0, 3, ironMat);
  return fhg;
}

function buildUprightCask(g, cx, y0, cz, oakMat, oakLightMat, ironMat) {
  g.box(cx - 2, y0, cz - 2, cx + 2, y0 + 7, cz + 2, oakMat);
  g.box(cx - 3, y0 + 2, cz - 2, cx + 3, y0 + 5, cz + 2, oakLightMat);
  g.box(cx - 2, y0 + 2, cz - 3, cx + 2, y0 + 5, cz + 3, oakLightMat);
  g.box(cx - 3, y0 + 2, cz - 3, cx + 3, y0 + 2, cz + 3, ironMat);
  g.box(cx - 3, y0 + 5, cz - 3, cx + 3, y0 + 5, cz + 3, ironMat);
}

function buildAppleCrate(g, x0, y0, z0, oakMat, appleRedMat, appleGoldMat) {
  g.box(x0, y0, z0, x0 + 6, y0 + 4, z0 + 6, oakMat);
  g.box(x0 + 1, y0 + 4, z0 + 1, x0 + 5, y0 + 5, z0 + 5, appleRedMat);
  g.box(x0 + 2, y0 + 6, z0 + 2, x0 + 4, y0 + 6, z0 + 4, appleGoldMat);
}

function buildWallLantern(g, cx, yBase, cz, wallDx, wallDz, ironMat) {
  const bx0 = Math.min(cx, cx + wallDx);
  const bx1 = Math.max(cx, cx + wallDx);
  const bz0 = Math.min(cz, cz + wallDz);
  const bz1 = Math.max(cz, cz + wallDz);
  g.box(bx0, yBase + 3, bz0, bx1, yBase + 4, bz1, ironMat);
  g.box(cx - 1, yBase + 3, cz - 1, cx + 1, yBase + 3, cz + 1, ironMat);
  g.box(cx - 1, yBase, cz - 1, cx + 1, yBase, cz + 1, ironMat);
  g.box(cx, yBase + 1, cz, cx, yBase + 2, cz, PAL.lanternGlow, 'emissive_lamp');
}

function buildVoxelGrid() {
  const fg = new VoxelCraftGrid(FINE_W, FINE_H, FINE_D, { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);

  const stoneDarkMat = paint('ashlar', PAL.fieldstoneDark);
  const stoneMidMat = paint('ashlar', PAL.fieldstoneMid);
  const limeMat = paint('ashlar', PAL.limestone);
  const barnRedMat = paint('timber', PAL.barnRed);
  const barnDarkMat = paint('timber', PAL.barnRedDark);
  const creamMat = paint('plaster', PAL.creamTrim);
  const oakMat = paint('timber', PAL.oakMid);
  const oakLightMat = paint('timber', PAL.oakLight);
  const oakDarkMat = paint('timber', PAL.oakDark);
  const cedarMat = paint('tile', PAL.cedarRoof);
  const cedarDarkMat = paint('tile', PAL.cedarDark);
  const shutterMat = paint('timber', PAL.shutterGreen);
  const brickMat = paint('ashlar', PAL.brickRed);
  const copperMat = paint('metal', PAL.copperKettle);
  const ironMat = paint('metal', PAL.forgedIron);
  const appleRedMat = paint('glaze', PAL.appleRed);
  const appleGoldMat = paint('glaze', PAL.appleGold);
  const hayMat = paint('thatch', PAL.hayGold);

  // =========================================================================
  // 1. GROUNDED FIELDSTONE PLINTH & EAST PRESS-YARD FLOOR (bufMinY === 0)
  // =========================================================================
  g.box(A - 2, GRADE, C - 2, YARD_X1 + 2, GRADE, D + 3, stoneDarkMat);
  g.box(A - 1, GRADE + 1, C - 1, YARD_X1 + 1, GRADE + 1, D + 2, stoneMidMat);
  // Warm oak plank interior floor inside main barn
  g.box(A + 3, GRADE + 1, C + 3, B - 3, GRADE + 1, D - 3, oakMat);

  // =========================================================================
  // 2. BARN-RED BOARD-AND-BATTEN WALLS, STONE WAINSCOT & X-BRACED DOORS
  // =========================================================================
  // Lower fieldstone wainscot (gy = 2..9)
  g.box(A, GRADE + 2, C, B, GRADE + 9, C + 2, stoneMidMat);
  g.box(A, GRADE + 2, D - 2, B, GRADE + 9, D, stoneMidMat);
  g.box(A, GRADE + 2, C, A + 2, GRADE + 9, D, stoneMidMat);
  g.box(B - 2, GRADE + 2, C, B, GRADE + 9, D, stoneMidMat);

  // Barn-red board-and-batten timber walls (gy = 10..PLATE)
  g.box(A, GRADE + 10, C, B, PLATE, C + 2, barnRedMat);
  g.box(A, GRADE + 10, D - 2, B, PLATE, D, barnRedMat);
  g.box(A, GRADE + 10, C, A + 2, PLATE, D, barnRedMat);
  g.box(B - 2, GRADE + 10, C, B, PLATE, D, barnRedMat);

  // Cream corner trim boards & vertical dark-red battens
  for (const cx of [A, B - 1]) {
    for (const cz of [C, D - 1]) {
      g.box(cx, GRADE + 10, cz, cx + 1, PLATE, cz + 1, creamMat);
    }
  }
  for (let bx = A + 6; bx <= B - 6; bx += 8) {
    g.box(bx, GRADE + 10, D, bx, PLATE, D + 1, barnDarkMat);
    g.box(bx, GRADE + 10, C - 1, bx, PLATE, C, barnDarkMat);
  }
  // Cream belt course at FLOOR2
  g.box(A - 1, FLOOR2, D, B + 1, FLOOR2 + 1, D + 1, creamMat);
  g.box(A - 1, FLOOR2, C - 1, B + 1, FLOOR2 + 1, C, creamMat);

  // Twin open X-braced red barn-door leaves hinged back against South facade (clear of 40..62 portal)
  for (const [dx0, dx1] of [[27, 38], [64, 75]]) {
    g.box(dx0, GRADE + 2, D + 1, dx1, GRADE + 27, D + 2, barnDarkMat);
    // Cream outer border frame
    g.box(dx0, GRADE + 2, D + 2, dx1, GRADE + 3, D + 2, creamMat);
    g.box(dx0, GRADE + 26, D + 2, dx1, GRADE + 27, D + 2, creamMat);
    g.box(dx0, GRADE + 2, D + 2, dx0 + 1, GRADE + 27, D + 2, creamMat);
    g.box(dx1 - 1, GRADE + 2, D + 2, dx1, GRADE + 27, D + 2, creamMat);
    // Cream diagonal X-brace
    for (let s = 0; s <= 10; s += 1) {
      const yA = GRADE + 4 + Math.floor(s * 2.1);
      const yB = GRADE + 25 - Math.floor(s * 2.1);
      g.box(dx0 + 1 + s, yA, D + 2, dx0 + 1 + s, yA + 1, D + 2, creamMat);
      g.box(dx0 + 1 + s, yB, D + 2, dx0 + 1 + s, yB + 1, D + 2, creamMat);
    }
    // Forged-iron hinge straps
    g.box(dx0, GRADE + 7, D + 2, dx1, GRADE + 7, D + 2, ironMat);
    g.box(dx0, GRADE + 21, D + 2, dx1, GRADE + 21, D + 2, ironMat);
  }

  // 2F Hay & Apple-Crate Loft Oak Floor Deck (gy = FLOOR2..FLOOR2+1)
  g.box(A + 3, FLOOR2, C + 3, B - 3, FLOOR2 + 1, D - 3, oakMat);
  for (let jx = A + 6; jx <= B - 6; jx += 12) {
    g.box(jx, FLOOR2 - 2, C + 3, jx + 1, FLOOR2 - 1, D - 3, oakDarkMat);
  }

  // =========================================================================
  // 3. CONTINUOUS 17-STEP WALKABLE INTERIOR OAK STAIRCASE (1F -> 2F)
  // =========================================================================
  // Stairwell cutout through 2F deck along North bay (x = 18..68, z = 17..29)
  g.clearBox(18, FLOOR2, 17, 68, PLATE - 1, 29);

  // 17 solid oak steps rising West-to-East (x = 18..68, z = 17..28, width = 1.20m)
  for (let i = 0; i < 17; i += 1) {
    const sx0 = 18 + i * 3;
    const sx1 = sx0 + 2;
    const topY = GRADE + 3 + i * 2; // i=0 -> gy=3, i=16 -> gy=35 (flush with FLOOR2+1)
    g.box(sx0, GRADE + 1, 17, sx1, topY, 28, oakMat);
    g.box(sx0, topY, 17, sx1, topY, 28, oakLightMat);
    // Solid South outer stringer rail grounded to 1F floor
    g.box(sx0, GRADE + 1, 29, sx1, topY + 2, 29, oakDarkMat);
  }

  // 2F oak balustrade along South edge of stairwell (z = 30, grounded onto 2F deck)
  g.box(18, FLOOR2 + 2, 30, 68, FLOOR2 + 2, 30, oakDarkMat);
  g.box(18, FLOOR2 + 9, 30, 68, FLOOR2 + 9, 30, oakLightMat);
  for (let px = 18; px <= 68; px += 6) {
    g.box(px, FLOOR2 + 2, 30, px + 1, FLOOR2 + 9, 30, oakDarkMat);
  }

  // =========================================================================
  // 4. STEEP CEDAR-SHINGLE GABLE ROOF, FRONT HOIST BEAM & LOUVERED CUPOLA
  // =========================================================================
  const ROOF_H = 24; // Peaks at gy = 62 + 24 = 86 (ridge runs North-South along MID_X)
  for (let ry = 0; ry <= ROOF_H; ry += 1) {
    const gy = PLATE + ry;
    const inset = Math.floor(ry * 1.55);
    const xMin = A - 3 + inset;
    const xMax = B + 3 - inset;
    if (xMin > xMax) break;
    const rMat = ry % 3 === 0 ? cedarDarkMat : cedarMat;
    // Steep 3-voxel thick cedar-shingle gable slopes
    g.box(xMin, gy, C - 3, xMin + 2, gy, D + 3, rMat);
    g.box(xMax - 2, gy, C - 3, xMax, gy, D + 3, rMat);
    // North & South barn-red gable walls filling triangle
    if (xMin + 3 <= xMax - 3) {
      g.box(xMin + 3, gy, C, xMax - 3, gy, C + 2, barnRedMat);
      g.box(xMin + 3, gy, D - 2, xMax - 3, gy, D, barnRedMat);
    }
  }
  // Solid roof ridge cap
  g.box(MID_X - 3, PLATE + ROOF_H, C - 3, MID_X + 3, PLATE + ROOF_H + 1, D + 3, cedarDarkMat);

  // Cantilevered South gable hoist beam (z = D..D+7, gy = 81..82) anchored into South gable
  g.box(MID_X - 1, HOIST_VY + 5, D - 2, MID_X + 1, HOIST_VY + 6, HOIST_VZ + 2, oakDarkMat);
  // Front hayloft loading shuttered window below hoist beam (gy = FLOOR2+10..24)
  g.clearBox(MID_X - 6, FLOOR2 + 10, D - 2, MID_X + 6, FLOOR2 + 24, D);
  g.box(MID_X, FLOOR2 + 10, D - 1, MID_X, FLOOR2 + 24, D - 1, creamMat);
  g.box(MID_X - 6, FLOOR2 + 17, D - 1, MID_X + 6, FLOOR2 + 17, D - 1, creamMat);
  g.box(MID_X - 9, FLOOR2 + 10, D + 1, MID_X - 7, FLOOR2 + 24, D + 1, shutterMat);
  g.box(MID_X + 7, FLOOR2 + 10, D + 1, MID_X + 9, FLOOR2 + 24, D + 1, shutterMat);

  // Central Louvered Moisture-Exhaust Cupola (x = 46..56, z = 42..52, gy = 84..99)
  g.box(MID_X - 5, PLATE + ROOF_H - 2, 42, MID_X + 5, PLATE + ROOF_H + 3, 52, creamMat);
  for (const cx of [MID_X - 4, MID_X + 3]) {
    for (const cz of [43, 50]) {
      g.box(cx, PLATE + ROOF_H + 4, cz, cx + 1, PLATE + ROOF_H + 9, cz + 1, creamMat);
    }
  }
  // Grounded warm amber cupola lantern core (touches cupola base at +4 and roof at +9)
  g.box(MID_X - 1, PLATE + ROOF_H + 4, 46, MID_X + 1, PLATE + ROOF_H + 4, 48, ironMat);
  g.box(MID_X - 1, PLATE + ROOF_H + 5, 46, MID_X + 1, PLATE + ROOF_H + 8, 48, PAL.lanternGlow, 'emissive_lamp');
  g.box(MID_X - 1, PLATE + ROOF_H + 9, 46, MID_X + 1, PLATE + ROOF_H + 9, 48, ironMat);
  // Cupola pyramidal cedar roof & iron weathervane mast
  for (let cy = 0; cy < 5; cy += 1) {
    const r = Math.max(0, 5 - cy);
    g.box(MID_X - r, PLATE + ROOF_H + 10 + cy, 47 - r, MID_X + r, PLATE + ROOF_H + 10 + cy, 47 + r, cedarDarkMat);
  }
  g.box(MID_X, PLATE + ROOF_H + 15, 47, MID_X, PLATE + ROOF_H + 17, 47, ironMat);
  g.box(MID_X - 2, PLATE + ROOF_H + 16, 47, MID_X + 2, PLATE + ROOF_H + 16, 47, ironMat);

  // 2F South flanking orchard windows with green shutters
  for (const wx of [27, 75]) {
    g.clearBox(wx - 4, FLOOR2 + 10, D - 2, wx + 4, FLOOR2 + 22, D);
    g.box(wx, FLOOR2 + 10, D - 1, wx, FLOOR2 + 22, D - 1, creamMat);
    g.box(wx - 7, FLOOR2 + 10, D + 1, wx - 5, FLOOR2 + 22, D + 1, shutterMat);
    g.box(wx + 5, FLOOR2 + 10, D + 1, wx + 7, FLOOR2 + 22, D + 1, shutterMat);
  }

  // =========================================================================
  // 5. WEST MULLED-CIDER KETTLE HEARTH & CONTINUOUS HOLLOW CHIMNEY FLUE
  // =========================================================================
  g.box(10, GRADE + 1, HEARTH_CZ - 6, 19, GRADE + 12, HEARTH_CZ + 6, brickMat);
  g.clearBox(12, GRADE + 3, HEARTH_CZ - 4, 19, GRADE + 10, HEARTH_CZ + 4);
  g.box(13, GRADE + 3, HEARTH_CZ - 3, 17, GRADE + 4, HEARTH_CZ + 3, PAL.emberGlow, 'emissive_lamp');
  // Grounded iron grate supporting copper mulled-cider kettle
  g.box(12, GRADE + 6, HEARTH_CZ - 3, 18, GRADE + 6, HEARTH_CZ + 3, ironMat);
  g.box(14, GRADE + 7, HEARTH_CZ - 2, 18, GRADE + 10, HEARTH_CZ + 2, copperMat);

  // Continuous brick chimney stack rising to FLUE_TOP = 94
  g.box(10, GRADE + 12, HEARTH_CZ - 4, 16, FLUE_TOP, HEARTH_CZ + 4, brickMat);
  g.box(9, FLUE_TOP - 2, HEARTH_CZ - 5, 17, FLUE_TOP, HEARTH_CZ + 5, stoneMidMat);
  // True continuous unobstructed hollow vertical smoke flue
  g.clearBox(12, GRADE + 10, HEARTH_CZ - 2, 14, FLUE_TOP + 2, HEARTH_CZ + 2);

  // =========================================================================
  // 6. EAST COVERED OAK-SCREW CIDER PRESS YARD, APPLE CRATES & WASH TROUGH
  // =========================================================================
  // Timber yard posts supporting lean-to cedar-shingle roof (x = 89..114, z = 18..78)
  for (const pz of [20, 39, 58, 76]) {
    g.box(YARD_X1 - 2, GRADE + 2, pz, YARD_X1 - 1, GRADE + 30, pz + 1, oakDarkMat);
  }
  g.box(YARD_X1 - 2, GRADE + 29, YARD_Z0, YARD_X1 - 1, GRADE + 31, YARD_Z1, oakDarkMat);
  // Pitched cedar-shingle lean-to roof sloping down from East barn wall (x=B) to yard eaves (x=YARD_X1+1)
  for (let step = 0; step < 9; step += 1) {
    const gy = GRADE + 31 + step;
    const rx0 = B;
    const rx1 = YARD_X1 + 1 - step * 3;
    if (rx1 >= rx0) {
      g.box(rx0, gy, YARD_Z0 - 1, rx1, gy, YARD_Z1 + 1, step % 2 === 0 ? cedarMat : cedarDarkMat);
    }
  }

  // Monumental Twin-Post Oak-Screw Cider Press (x = 95..105, z = 30..40, gy = 2..24)
  g.box(95, GRADE + 2, 31, 105, GRADE + 8, 39, oakDarkMat); // Heavy oak pressing bed
  g.box(95, GRADE + 8, 34, 96, GRADE + 23, 36, oakDarkMat); // West press twin post
  g.box(104, GRADE + 8, 34, 105, GRADE + 23, 36, oakDarkMat); // East press twin post
  g.box(94, GRADE + 22, 33, 106, GRADE + 24, 37, oakDarkMat); // Massive overhead press crossbeam
  g.box(97, GRADE + 9, 32, 103, GRADE + 15, 38, oakLightMat); // Slatted apple-mash basket
  g.box(98, GRADE + 15, 33, 102, GRADE + 16, 37, appleRedMat); // Crushed crimson apples
  g.box(99, GRADE + 16, 34, 101, GRADE + 27, 36, ironMat); // Forged-iron threaded screw column
  g.box(94, GRADE + 18, 35, 106, GRADE + 19, 35, oakLightMat); // Turn-lever cross bar

  // Brimming red-and-gold apple crates & upright cider barrels in East press yard
  buildAppleCrate(g, 92, GRADE + 2, 46, oakLightMat, appleRedMat, appleGoldMat);
  buildAppleCrate(g, 101, GRADE + 2, 46, oakLightMat, appleRedMat, appleGoldMat);
  buildUprightCask(g, 96, GRADE + 2, 23, oakMat, oakLightMat, ironMat);
  buildUprightCask(g, 105, GRADE + 2, 23, oakMat, oakLightMat, ironMat);

  // Dry-carved limestone apple-wash & juice-catch stone trough (zero baked water voxels)
  g.box(TROUGH.x0, GRADE + 2, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, limeMat);
  g.clearBox(TROUGH.x0 + 2, TROUGH.floorY + 1, TROUGH.z0 + 2, TROUGH.x1 - 2, TROUGH.rimY + 2, TROUGH.z1 - 2);
  g.box(TROUGH.x0 + 2, TROUGH.floorY, TROUGH.z0 + 2, TROUGH.x1 - 2, TROUGH.floorY, TROUGH.z1 - 2, stoneDarkMat);

  // =========================================================================
  // 7. 1F BARREL CELLAR, 2F HAY & APPLE LOFT, LANTERNS & BANNER ARMS
  // =========================================================================
  // 1F upright oak cider casks along South-West & South-East interior bays
  buildUprightCask(g, 24, GRADE + 2, 68, oakMat, oakLightMat, ironMat);
  buildUprightCask(g, 33, GRADE + 2, 68, oakMat, oakLightMat, ironMat);
  buildUprightCask(g, 72, GRADE + 2, 68, oakMat, oakLightMat, ironMat);
  buildUprightCask(g, 80, GRADE + 2, 68, oakMat, oakLightMat, ironMat);

  // 2F golden hay bales, apple crates & vintage tally desk
  g.box(19, FLOOR2 + 2, 44, 34, FLOOR2 + 12, 58, hayMat);
  g.box(22, FLOOR2 + 13, 47, 31, FLOOR2 + 18, 55, hayMat);
  buildAppleCrate(g, 20, FLOOR2 + 2, 64, oakLightMat, appleRedMat, appleGoldMat);
  buildAppleCrate(g, 29, FLOOR2 + 2, 64, oakLightMat, appleRedMat, appleGoldMat);
  // 2F orchard vintage tally desk (x = 61..72, z = 65..72)
  g.box(61, FLOOR2 + 2, 66, 71, FLOOR2 + 8, 71, oakDarkMat);
  g.box(60, FLOOR2 + 9, 65, 72, FLOOR2 + 9, 72, oakLightMat);
  g.box(64, FLOOR2 + 10, 67, 68, FLOOR2 + 11, 70, appleGoldMat);

  // Moderate nocturnal warm amber barn lanterns (all bracket-anchored)
  buildWallLantern(g, MID_X - 14, GRADE + 22, D + 2, 0, -2, ironMat); // South barn door W
  buildWallLantern(g, MID_X + 14, GRADE + 22, D + 2, 0, -2, ironMat); // South barn door E
  buildWallLantern(g, B + 2, GRADE + 22, 36, -2, 0, ironMat); // East cider-press yard
  buildWallLantern(g, MID_X, GRADE + 23, C + 4, 0, -2, ironMat); // 1F barrel hall
  buildWallLantern(g, MID_X, FLOOR2 + 18, C + 4, 0, -2, ironMat); // 2F hay & apple loft

  // Wall-anchored horizontal banner rods on South facade (clear of doors & shutters)
  for (const bx of [21, 81]) {
    g.box(bx - 3, GRADE + 29, D, bx + 3, GRADE + 29, D + 2, ironMat);
  }

  // =========================================================================
  // 7B. NATIVE 6.25CM ARCHITECTURAL RELIEF & FINE BARN DETAILING
  // =========================================================================
  const fA = Math.round(A * SCALE); // 22
  const fB = Math.round((B + 1) * SCALE) - 1; // 141
  const fC = Math.round(C * SCALE); // 22
  const fD = Math.round((D + 1) * SCALE) - 1; // 129
  const fMidX = Math.round(MID_X * SCALE); // 82
  const fPlate = Math.round(PLATE * SCALE); // 99
  const fHearthZ = Math.round(HEARTH_CZ * SCALE); // 77
  const fFlueTop = Math.round((FLUE_TOP + 1) * SCALE) - 1; // 151

  // South facade: corner fieldstone/cream pilasters + double barn-door timber arch
  const southFrame = wallFrame(fg, 'front', fD);
  steppedPier(southFrame, { center: fA + 3, base: 2, spring: fPlate - 4, half: 3, stone: stoneMidMat, trim: creamMat });
  steppedPier(southFrame, { center: fB - 3, base: 2, spring: fPlate - 4, half: 3, stone: stoneMidMat, trim: creamMat });
  archRing(southFrame, { center: fMidX, spring: 46, radius: 14, thickness: 3, depth: 3, stone: creamMat, joint: barnDarkMat, key: 'timber' });

  // North facade: corner pilasters + North cask-loading stone arch
  const northFrame = wallFrame(fg, 'rear', fC);
  steppedPier(northFrame, { center: fA + 3, base: 2, spring: fPlate - 4, half: 3, stone: stoneMidMat, trim: creamMat });
  steppedPier(northFrame, { center: fB - 3, base: 2, spring: fPlate - 4, half: 3, stone: stoneMidMat, trim: creamMat });
  archRing(northFrame, { center: Math.round(77 * SCALE), spring: 43, radius: 10, thickness: 2, depth: 2, stone: limeMat, joint: stoneDarkMat });

  // West facade: brick & limestone mulled-cider hearth stepped buttress + relief arch
  const westFrame = wallFrame(fg, 'left', fA);
  steppedPier(westFrame, { center: fHearthZ, base: 2, spring: 64, half: 5, stone: brickMat, trim: limeMat });
  archRing(westFrame, { center: fHearthZ, spring: 104, radius: 6, thickness: 2, depth: 2, stone: limeMat, joint: stoneDarkMat });

  // East facade: covered press-yard doorway arch
  const eastFrame = wallFrame(fg, 'right', fB);
  archRing(eastFrame, { center: Math.round(53 * SCALE), spring: 44, radius: 11, thickness: 2, depth: 2, stone: creamMat, joint: oakDarkMat, key: 'timber' });

  // Stepped limestone wainscot water-table ledge & cream eave dentil cornice + oak rafter tails
  fg.box(fA - 1, 15, fC - 1, fB + 1, 16, fC, limeMat);
  fg.box(fA - 1, 15, fD, fB + 1, 16, fD + 1, limeMat);
  fg.box(fA - 1, 15, fC - 1, fA, 16, fD + 1, limeMat);
  for (let fz = fC; fz <= fD; fz += 8) {
    fg.box(fA - 4, fPlate - 3, fz, fA - 1, fPlate - 1, fz + 1, oakDarkMat);
    fg.box(fB + 1, fPlate - 3, fz, fB + 4, fPlate - 1, fz + 1, oakDarkMat);
  }
  // Corbelled brick & limestone chimney crown around fFlueTop (preserving open flue)
  fg.box(Math.round((HEARTH_CX - 4) * SCALE), fFlueTop - 4, fHearthZ - 7, Math.round((HEARTH_CX + 4) * SCALE), fFlueTop - 2, fHearthZ + 7, limeMat);
  fg.clearBox(Math.round((HEARTH_CX - 1) * SCALE), 16, fHearthZ - 2, Math.round((HEARTH_CX + 2) * SCALE) - 1, Math.min(FINE_H - 1, fFlueTop + 2), fHearthZ + 2);

  // =========================================================================
  // 8. FINAL PORTAL CLEARANCE PASS (GUARANTEED UNOBSTRUCTED, ZERO GLASS)
  // =========================================================================
  // Main South Double Barn-Door Portal (`2.20m` wide x `2.60m` tall)
  g.clearBox(MID_X - 11, GRADE + 2, D - 3, MID_X + 11, GRADE + 2 + DOOR_H - 1, D + 3);
  // East Covered Cider-Press Yard Connecting Doorway (`1.80m` wide x `2.50m` tall)
  g.clearBox(B - 3, GRADE + 2, 44, B + 3, GRADE + 26, 62);
  // North Cask-Loading Doorway (`1.40m` wide x `2.40m` tall, under 2F East landing)
  g.clearBox(70, GRADE + 2, C - 3, 84, GRADE + 25, C + 3);

  return fg;
}

const glassPanes = Object.freeze([
  // 2F South barn loft windows (warm nocturnal amber-tinted glass, clear of portals)
  Object.freeze({
    position: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR2 + 17), toLocalZ(D - 1)]),
    size: Object.freeze([1.14, 1.32]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(27), toLocalY(FLOOR2 + 16), toLocalZ(D - 1)]),
    size: Object.freeze([0.76, 1.14]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(75), toLocalY(FLOOR2 + 16), toLocalZ(D - 1)]),
    size: Object.freeze([0.76, 1.14]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
]);

// Twin autumn orchard harvest banners (`pin: 'top'`) hung strictly below wall-anchored iron rods
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(21), toLocalY(GRADE + 21), toLocalZ(D + 2)]),
    size: Object.freeze([0.56, 1.48]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.bannerRed,
    amplitude: 0.08,
    phase: 0.25,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(81), toLocalY(GRADE + 21), toLocalZ(D + 2)]),
    size: Object.freeze([0.56, 1.48]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.bannerGold,
    amplitude: 0.08,
    phase: 1.45,
  }),
]);


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "orchard_apple_wash_basin_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 320,
    spillRimY: 0.7,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "orchard_apple_wash_basin_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.1,
          y: 0.7,
          z: 1.8,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.32,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = buildVoxelGrid();
  const hoistGrid = buildHoistPulleyGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(hoistGrid, HOIST_NODE);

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

  // Build & attach the real separable `cider_barn_hoist_pulley` child mesh with real buffers
  const hoistHandle = buildCraftAssetHandle(HOIST_NODE, hoistGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = HOIST_CENTER_WORLD;
  for (const buf of hoistHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const hoistGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: HOIST_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: hoistHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: HOIST_NODE,
      pivotLocal: HOIST_PIVOT_WORLD,
      bounds: hoistHandle.bounds,
    },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) {
      handle.object3D.children = [];
    }
    handle.object3D.children.push(hoistGroup);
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,10.375,7.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.35,"hz":3.15,"floorY":0,"ceiling":8.8187}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
