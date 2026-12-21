/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_giantkin_mossstone_sheepfold.js
 * Phase 4 (Wave U1F12 Variant B 0.0625m) Building Upgrade:
 * `c7_homeb_giantkin_mossstone_sheepfold` (苔石牧羊舍 / Giantkin Moss-Stone Highland Sheepfold).
 *
 * Giantkin Highlands Moss-Boulder Sheepfold & Shearing Barn (`VS = 0.0625m`, grounded at `minY = 0`):
 * - Grounded megalithic moss-stone terrace plinth (`minY = 0`) spanning a split compound:
 *   West Shepherd Watch-Barn & Goat-Cheese Cellar + East Dry-Stone Sheepfold Paddock & Timber
 *   Shearing Lean-To Shelter.
 * - Living highland turf-meadow pitched roofs dotted with deep moss & heather tufts, mossy stone
 *   hearth chimney (`8.125m` peak), heavy cedar-timber trusses, and 6.25cm stepped stone pilasters
 *   & radial stone arch voussoirs (`ArchitecturalRelief.js`).
 * - Walkable single-story interior (`1F 0.375m`) uniting the `+Z` main barn entry, warm stone hearth
 *   (`emissive_glow`), goat-cheese wheel shelves, shearing bench, hay mangers, and open
 *   sunny paddock yard via wide interior & exterior stone archways.
 * - Dry-carved east-wall stone sheep-watering trough fed by a highland spring spout (`waterLayout` v2),
 *   8 warm timber-framed recessed glazed windows (`glassPanes`), 6 highland felt drapes, wool pennants
 *   & fleece drying cloths (`clothParts`), nocturnal watch lanterns (`emissive_glow`) & highland
 *   waystone rune brazier (`emissive_rune`).
 * - 4 separable kinetic submeshes (local pivot centered, zero double offset):
 *   `sheepfold_paddock_gate` (`actuator` + `rotate`), `wool_shearing_wheel` (`gear`),
 *   `highland_weather_vane` (`rotate`), and `shepherd_guild_sign` (`oscillate`).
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
class Euler {
  constructor(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
  set(x, y, z, order = this.order) { this.x = x; this.y = y; this.z = z; this.order = order; return this; }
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

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_giantkin_mossstone_sheepfold';

const VS = 0.0625;
const S = 1.28; // 0.08 / 0.0625
const sc = (n) => Math.round(n * S);

const GRID_W = 196;
const GRID_H = 144;
const GRID_D = 164;

// Grounded occupied footprint envelope: X = 15..178 (10.25m), Z = 15..147 (8.3125m)
const ENV_X0 = sc(12); // 15
const ENV_X1 = sc(139); // 178
const ENV_Z0 = sc(12); // 15
const ENV_Z1 = sc(115); // 147

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 97.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 81.5

const GRADE = 0;
const FLOOR1 = sc(5); // 6 -> 0.375m walkable compound floor
const PLATE = sc(54); // 69 -> 4.3125m barn eaves height

// West Shepherd Barn: X = 20..87, Z = 23..132
const BARN_X0 = sc(16); // 20
const BARN_X1 = sc(68); // 87
const BARN_CX = sc(42); // 54
// East Sheepfold Paddock & Shearing Shelter: X = 87..173, Z = 23..132
const PADDOCK_X1 = sc(135); // 173
const WALL_Z0 = sc(18); // 23
const WALL_Z1 = sc(103); // 132
const SHELTER_Z1 = sc(58); // 74

// East paddock dry-stone sheep-watering trough (`waterLayout` v2, dry cavity in voxel grid)
const TROUGH = Object.freeze({
  x0: sc(112), // 143
  x1: sc(126), // 161
  z0: sc(66), // 84
  z1: sc(76), // 97
  bottomVox: sc(7), // 9
  rimVox: sc(13), // 17
});

// Kinetic submesh anchor coordinates (voxel space at 0.0625m)
const GATE_NODE = 'sheepfold_paddock_gate';
const GATE_GX = sc(88); // 113
const GATE_GY = FLOOR1 + 1; // 7 -> 0.4375m
const GATE_GZ = WALL_Z1 - 1; // 131

const WHEEL_NODE = 'wool_shearing_wheel';
const WHEEL_GX = sc(104); // 133
const WHEEL_GY = sc(12); // 15 -> 16v tall (15..31, centered at +8)
const WHEEL_GZ = sc(36); // 46

const VANE_NODE = 'highland_weather_vane';
const VANE_GX = BARN_CX; // 54
const VANE_GY = sc(91); // 116 -> 13v tall atop barn gable ridge
const VANE_GZ = sc(60); // 77

const SIGN_NODE = 'shepherd_guild_sign';
const SIGN_GX = sc(56); // 72
const SIGN_GY = sc(25); // 32 -> 14v tall hung from bracket at Y=46
const SIGN_GZ = sc(108); // 138

const PAL = Object.freeze({
  stoneDark: 0x454a43,
  stoneMid: 0x6b7168,
  stoneLight: 0x8e958a,
  stoneQuoin: 0xa2a89c,
  mossDeep: 0x3b5e35,
  mossMid: 0x527a44,
  mossBright: 0x6c9652,
  heatherPink: 0x8f5976,
  timberDark: 0x4a3522,
  timberMid: 0x6b4d31,
  timberWarm: 0x8c6742,
  strawGold: 0xc9a857,
  earthFloor: 0x73634c,
  cheeseWheel: 0xe3c368,
  woolCream: 0xe3dcd0,
  ironDark: 0x2f3338,
  ironMid: 0x5c636b,
  fireCore: 0xff8024,
  fireBright: 0xffbd4a,
  runeGreen: 0x8ae05a,
  glassTint: 0xe0c47e,
  feltGreen: 0x4a6e46,
  feltCream: 0xd9cfb8,
  bannerOchre: 0xc28f38,
});

function toLocalX(gx) {
  return +((gx - OCC_MID_X) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - OCC_MID_Z) * VS).toFixed(4);
}

// =============================================================================
// TOP-LEVEL STATIC METADATA EXPORTS (ZERO build() CALL AT MODULE LOAD)
// =============================================================================

export const spec = Object.freeze({
  id: entryId,
  shortName: 'giantkin_mossstone_sheepfold',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([BARN_X0, PADDOCK_X1, WALL_Z0, WALL_Z1]),
  minY: 0,
});

export const facadePlan = Object.freeze({
  a: BARN_X0,
  b: PADDOCK_X1,
  c: WALL_Z0,
  d: WALL_Z1,
  grade: GRADE,
  plate: PLATE,
  voxelSizeMeters: VS,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR1) * VS).toFixed(4)]),
  door: Object.freeze({
    x: toLocalX(BARN_CX),
    y: toLocalY(FLOOR1),
    z: toLocalZ(WALL_Z1),
    widthMeters: +(sc(18) * VS).toFixed(4),
    heightMeters: +(sc(28) * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_shepherd_barn_cellar',
      name: '西翼苔石牧人守望舍与奶酪储藏间',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(BARN_X0 + 5),
        maxX: toLocalX(BARN_X1 - 5),
        minZ: toLocalZ(WALL_Z0 + 5),
        maxZ: toLocalZ(WALL_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'east_mossstone_sheepfold_paddock',
      name: '东翼干砌苔石羊圈与剪毛避雨木棚',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(BARN_X1 + 3),
        maxX: toLocalX(PADDOCK_X1 - 5),
        minZ: toLocalZ(WALL_Z0 + 5),
        maxZ: toLocalZ(WALL_Z1 - 5),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});



export const kineticParts = Object.freeze([
  Object.freeze({
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.45,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)]),
  }),
  Object.freeze({
    node: WHEEL_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.55,
    pivot: Object.freeze([toLocalX(WHEEL_GX), toLocalY(WHEEL_GY + 8), toLocalZ(WHEEL_GZ)]),
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.62,
    pivot: Object.freeze([toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)]),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.3,
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 14), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'homeland_giantkin_mossstone_sheepfold',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_barn_main_entry',
      label: '苔石牧人主舍石拱门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(BARN_CX), y: toLocalY(FLOOR1), z: toLocalZ(sc(110)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(BARN_CX), y: toLocalY(FLOOR1), z: toLocalZ(WALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(BARN_CX), y: toLocalY(FLOOR1), z: toLocalZ(sc(94)) }) }),
    }),
    Object.freeze({
      id: 'sock_paddock_timber_gate',
      label: '东侧羊圈原木栅栏门',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(99)), y: toLocalY(FLOOR1), z: toLocalZ(sc(110)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(99)), y: toLocalY(FLOOR1 + sc(9)), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(99)), y: toLocalY(FLOOR1), z: toLocalZ(sc(94)) }) }),
    }),
    Object.freeze({
      id: 'sock_shearing_bench_station',
      label: '避雨棚剪毛木台与纺毛轮',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(104)), y: toLocalY(FLOOR1), z: toLocalZ(sc(48)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(104)), y: toLocalY(sc(14)), z: toLocalZ(sc(38)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(104)), y: toLocalY(FLOOR1), z: toLocalZ(sc(50)) }) }),
    }),
    Object.freeze({
      id: 'sock_sheep_water_trough',
      label: '山泉引流干砌饮羊石槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(106)), y: toLocalY(FLOOR1), z: toLocalZ(sc(71)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(112)), y: toLocalY(TROUGH.rimVox), z: toLocalZ(sc(71)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(104)), y: toLocalY(FLOOR1), z: toLocalZ(sc(71)) }) }),
    }),
    Object.freeze({
      id: 'sock_cheese_wool_cellar',
      label: '大轮山羊奶酪与粗纺毛毡架',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(32)), y: toLocalY(FLOOR1), z: toLocalZ(sc(42)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(24)), y: toLocalY(FLOOR1 + sc(10)), z: toLocalZ(sc(42)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(34)), y: toLocalY(FLOOR1), z: toLocalZ(sc(42)) }) }),
    }),
    Object.freeze({
      id: 'sock_shepherd_guild_sign',
      label: '苔石牧羊舍木雕盘羊徽牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(sc(112)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(sc(30)), z: toLocalZ(SIGN_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(sc(114)) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_barn_main_entry',
      kind: 'door',
      socket: 'sock_barn_main_entry',
      at: Object.freeze([toLocalX(BARN_CX), toLocalY(FLOOR1 + sc(14)), toLocalZ(WALL_Z1)]),
    }),
    Object.freeze({
      id: 'control_paddock_timber_gate',
      kind: 'control',
      socket: 'sock_paddock_timber_gate',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(sc(99)), toLocalY(FLOOR1 + sc(9)), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'station_shearing_and_wool',
      kind: 'station',
      domain: 'weaving',
      socket: 'sock_shearing_bench_station',
      at: Object.freeze([toLocalX(sc(104)), toLocalY(sc(14)), toLocalZ(sc(38))]),
    }),
    Object.freeze({
      id: 'water_sheep_trough',
      kind: 'water',
      socket: 'sock_sheep_water_trough',
      at: Object.freeze([toLocalX(sc(119)), toLocalY(TROUGH.rimVox - 1), toLocalZ(sc(71))]),
    }),
    Object.freeze({
      id: 'storage_cheese_and_wool',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['food', 'wool', 'cloth', 'supply']),
      socket: 'sock_cheese_wool_cellar',
      at: Object.freeze([toLocalX(sc(24)), toLocalY(FLOOR1 + sc(10)), toLocalZ(sc(42))]),
    }),
    Object.freeze({
      id: 'text_shepherd_guild_sign',
      kind: 'text',
      socket: 'sock_shepherd_guild_sign',
      at: Object.freeze([toLocalX(SIGN_GX), toLocalY(sc(30)), toLocalZ(SIGN_GZ)]),
    }),
  ]),
});

// =============================================================================
// MATERIAL & ARCHITECTURAL HELPERS (6.25cm Surface Craft + ArchitecturalRelief)
// =============================================================================

function makeMats() {
  return {
    stoneDark: paint('ashlar', PAL.stoneDark),
    stoneMid: paint('ashlar', PAL.stoneMid),
    stoneLight: paint('ashlar', PAL.stoneLight),
    stoneQuoin: paint('ashlar', PAL.stoneQuoin),
    mossDeep: paint('plaster', PAL.mossDeep),
    mossMid: paint('plaster', PAL.mossMid),
    mossBright: paint('plaster', PAL.mossBright),
    heatherPink: paint('plaster', PAL.heatherPink),
    timberDark: paint('timber', PAL.timberDark),
    timberMid: paint('timber', PAL.timberMid),
    timberWarm: paint('timber', PAL.timberWarm),
    strawGold: paint('plaster', PAL.strawGold),
    earthFloor: paint('ashlar', PAL.earthFloor),
    cheeseWheel: paint('plaster', PAL.cheeseWheel),
    woolCream: paint('plaster', PAL.woolCream),
    ironDark: paint('metal', PAL.ironDark),
    ironMid: paint('metal', PAL.ironMid),
    fireCore: PAL.fireCore,
    fireBright: PAL.fireBright,
    runeGreen: PAL.runeGreen,
  };
}

function addTimberBarnWindow(g, paneRecords, mats, { face, plane, centerU, y0, halfW, height }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const outDir = (face === 'front' || face === 'right') ? 1 : -1;
  const stamp = wallFrame(g, face, plane);

  // Clear deep window embrasure cleanly through stone wall
  if (face === 'front' || face === 'rear') {
    const zMin = Math.min(plane - 5, plane + outDir * 3);
    const zMax = Math.max(plane - 5, plane + outDir * 3);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * 3);
    const xMax = Math.max(plane - 5, plane + outDir * 3);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
  }

  // Stepped ashlar sill + corbelled stone drip + timber jambs & recessed mullion cross
  stamp(centerU - halfW - 3, y0 - 2, -2, centerU + halfW + 3, y0 - 1, 3, mats.stoneLight, 'ashlar');
  stamp(centerU - halfW - 2, y0 - 3, 1, centerU + halfW + 2, y0 - 3, 2, mats.stoneDark, 'ashlar');
  stamp(centerU - halfW - 3, y1 + 1, -2, centerU + halfW + 3, y1 + 3, 3, mats.timberDark, 'timber');
  stamp(centerU - halfW - 2, y1 + 4, 1, centerU + halfW + 2, y1 + 4, 2, mats.mossMid, 'plaster');
  stamp(centerU - halfW - 2, y0, -2, centerU - halfW, y1, 2, mats.timberMid, 'timber');
  stamp(centerU + halfW, y0, -2, centerU + halfW + 2, y1, 2, mats.timberMid, 'timber');
  stamp(centerU, y0, -1, centerU, y1, 1, mats.timberWarm, 'timber');
  stamp(centerU - halfW, midY, -1, centerU + halfW, midY, 1, mats.timberWarm, 'timber');

  if (face === 'front' || face === 'rear') {
    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(centerU + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(plane + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.glassTint,
      opacity: 0.44,
    }));
  } else {
    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(plane + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(centerU + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassTint,
      opacity: 0.44,
    }));
  }
}

function buildWatchLanternPillar(g, cx, cz, isRune, mats) {
  g.box(cx - 4, 0, cz - 4, cx + 4, FLOOR1, cz + 4, mats.stoneDark, 'ashlar');
  g.box(cx - 3, FLOOR1 + 1, cz - 3, cx + 3, sc(16), cz + 3, mats.stoneMid, 'ashlar');
  g.box(cx - 4, sc(10), cz - 4, cx + 4, sc(12), cz + 4, mats.mossMid, 'plaster');
  g.box(cx - 4, sc(16), cz - 4, cx + 4, sc(17) + 1, cz + 4, mats.timberDark, 'timber');
  const yCage0 = sc(18);
  const yCage1 = sc(22);
  g.box(cx - 3, yCage0, cz - 3, cx - 2, yCage1, cz - 2, mats.ironDark, 'metal');
  g.box(cx + 2, yCage0, cz - 3, cx + 3, yCage1, cz - 2, mats.ironDark, 'metal');
  g.box(cx - 3, yCage0, cz + 2, cx - 2, yCage1, cz + 3, mats.ironDark, 'metal');
  g.box(cx + 2, yCage0, cz + 2, cx + 3, yCage1, cz + 3, mats.ironDark, 'metal');
  if (isRune) {
    g.box(cx - 1, yCage0, cz - 1, cx + 1, sc(20) + 1, cz + 1, mats.runeGreen, 'emissive_rune');
  } else {
    g.box(cx - 1, yCage0, cz - 1, cx + 1, sc(20) + 1, cz + 1, mats.fireBright, 'emissive_glow');
  }
  g.box(cx - 4, yCage1, cz - 4, cx + 4, sc(23) + 1, cz + 4, mats.timberMid, 'timber');
  g.box(cx - 3, sc(24), cz - 3, cx + 3, sc(24) + 1, cz + 3, mats.mossDeep, 'plaster');
}

function buildSheepfoldGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();

  // ---------------------------------------------------------------------------
  // 1. GROUNDED MEGALITHIC MOSS-STONE TERRACE PLINTH & ENTRY STEPS (minY = 0)
  // ---------------------------------------------------------------------------
  g.box(BARN_X0 - 3, 0, WALL_Z0 - 3, PADDOCK_X1 + 3, FLOOR1, WALL_Z1 + 3, mats.stoneDark, 'ashlar');
  g.box(BARN_X0 - 3, 3, WALL_Z0 - 3, PADDOCK_X1 + 3, 5, WALL_Z1 + 3, mats.mossDeep, 'plaster');
  // West Barn stone flagstone floor & East Paddock straw-earth yard floor
  g.box(BARN_X0 + 3, FLOOR1, WALL_Z0 + 3, BARN_X1 - 3, FLOOR1, WALL_Z1 - 3, mats.stoneLight, 'ashlar');
  g.box(BARN_X1, FLOOR1, WALL_Z0 + 3, PADDOCK_X1 - 3, FLOOR1, WALL_Z1 - 3, mats.earthFloor, 'ashlar');
  // Straw bedding patches inside shearing shelter & paddock
  g.box(sc(74), FLOOR1, sc(24), sc(128), FLOOR1, sc(52), mats.strawGold, 'plaster');

  // West & East grounded moss-boulder buttresses touching ENV_X0 & ENV_X1
  for (const bz of [sc(24), sc(60), sc(96)]) {
    g.box(ENV_X0, 0, bz - 4, BARN_X0 - 1, sc(18), bz + 4, mats.stoneMid, 'ashlar');
    g.box(ENV_X0, sc(18), bz - 4, BARN_X0 - 1, sc(20), bz + 4, mats.mossMid, 'plaster');
    g.box(PADDOCK_X1 + 1, 0, bz - 4, ENV_X1, sc(14), bz + 4, mats.stoneMid, 'ashlar');
    g.box(PADDOCK_X1 + 1, sc(14), bz - 4, ENV_X1, sc(16), bz + 4, mats.mossMid, 'plaster');
  }
  // Rear -Z mossy stone buttresses touching ENV_Z0
  for (const bx of [sc(24), sc(60), sc(96), sc(126)]) {
    g.box(bx - 4, 0, ENV_Z0, bx + 4, sc(18), WALL_Z0 - 1, mats.stoneMid, 'ashlar');
    g.box(bx - 4, sc(18), ENV_Z0, bx + 4, sc(20), WALL_Z0 - 1, mats.mossMid, 'plaster');
  }

  // Front +Z Barn Entry Steps touching ENV_Z1
  g.box(sc(32), 0, sc(104), sc(52), 5, sc(106), mats.stoneLight, 'ashlar');
  g.box(sc(32), 0, sc(107), sc(52), 4, sc(109), mats.stoneMid, 'ashlar');
  g.box(sc(32), 0, sc(110), sc(52), 3, sc(112), mats.stoneLight, 'ashlar');
  g.box(sc(32), 0, sc(113), sc(52), 1, ENV_Z1, mats.stoneMid, 'ashlar');
  // Cheek walls flanking barn steps
  g.box(sc(30), 0, sc(104), sc(31) + 1, FLOOR1 + 2, sc(112), mats.stoneDark, 'ashlar');
  g.box(sc(53), 0, sc(104), sc(54) + 1, FLOOR1 + 2, sc(112), mats.stoneDark, 'ashlar');

  // Front +Z Paddock Gate Ramp Steps touching ENV_Z1
  g.box(sc(86), 0, sc(104), sc(113), 5, sc(106), mats.stoneMid, 'ashlar');
  g.box(sc(86), 0, sc(107), sc(113), 4, sc(109), mats.stoneLight, 'ashlar');
  g.box(sc(86), 0, sc(110), sc(113), 3, sc(112), mats.stoneMid, 'ashlar');
  g.box(sc(86), 0, sc(113), sc(113), 1, ENV_Z1, mats.stoneLight, 'ashlar');
  g.box(sc(84), 0, sc(104), sc(85) + 1, FLOOR1 + 2, sc(112), mats.stoneDark, 'ashlar');
  g.box(sc(114), 0, sc(104), sc(115) + 1, FLOOR1 + 2, sc(112), mats.stoneDark, 'ashlar');

  // Grounded front apron connecting lantern pillars & fleece drying rack cleanly to main plinth
  g.box(sc(18), 0, sc(104), sc(32), FLOOR1, sc(113), mats.stoneDark, 'ashlar');
  g.box(sc(78), 0, sc(104), sc(86), FLOOR1, sc(113), mats.stoneDark, 'ashlar');
  g.box(sc(126), 0, sc(104), sc(136), FLOOR1, sc(112), mats.stoneDark, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. WEST SHEPHERD WATCH-BARN SHELL + 6.25cm ARCHITECTURAL RELIEF
  // ---------------------------------------------------------------------------
  const wallT = 4;
  g.box(BARN_X0, FLOOR1 + 1, WALL_Z0, BARN_X1, PLATE, WALL_Z0 + wallT, mats.stoneMid, 'ashlar');
  g.box(BARN_X0, FLOOR1 + 1, WALL_Z1 - wallT, BARN_X1, PLATE, WALL_Z1, mats.stoneMid, 'ashlar');
  g.box(BARN_X0, FLOOR1 + 1, WALL_Z0, BARN_X0 + wallT, PLATE, WALL_Z1, mats.stoneMid, 'ashlar');
  g.box(BARN_X1 - wallT, FLOOR1 + 1, WALL_Z0, BARN_X1, PLATE, WALL_Z1, mats.stoneMid, 'ashlar');

  // Horizontal highland ashlar banding, corner quoins & moss streaks on barn walls
  for (const by of [sc(14), sc(28), sc(42)]) {
    const isMoss = by === sc(14);
    const col = isMoss ? mats.mossDeep : mats.stoneQuoin;
    const mat = isMoss ? 'plaster' : 'ashlar';
    g.box(BARN_X0 - 1, by, WALL_Z0 - 1, BARN_X1 + 1, by + 2, WALL_Z0 + 1, col, mat);
    g.box(BARN_X0 - 1, by, WALL_Z1 - 1, BARN_X1 + 1, by + 2, WALL_Z1 + 1, col, mat);
    g.box(BARN_X0 - 1, by, WALL_Z0 - 1, BARN_X0 + 1, by + 2, WALL_Z1 + 1, col, mat);
  }
  // Heavy cedar wall-plate beam & timber posts
  g.box(BARN_X0 - 1, PLATE - 3, WALL_Z0 - 1, BARN_X1 + 1, PLATE, WALL_Z1 + 1, mats.timberDark, 'timber');
  g.clearBox(BARN_X0 + 5, FLOOR1 + 1, WALL_Z0 + 5, BARN_X1 - 5, PLATE - 1, WALL_Z1 - 5);

  // ArchitecturalRelief: stepped stone pilasters on barn front, rear, and west faces
  const frontStamp = wallFrame(g, 'front', WALL_Z1);
  const rearStamp = wallFrame(g, 'rear', WALL_Z0);
  const leftStamp = wallFrame(g, 'left', BARN_X0);
  const rightStamp = wallFrame(g, 'right', PADDOCK_X1);
  const barnEastStamp = wallFrame(g, 'right', BARN_X1);

  for (const px of [BARN_X0 + 3, BARN_X1 - 3]) {
    steppedPier(frontStamp, { center: px, base: FLOOR1 + 1, spring: PLATE - 4, half: 2, stone: mats.stoneQuoin, trim: mats.stoneDark });
    steppedPier(rearStamp, { center: px, base: FLOOR1 + 1, spring: PLATE - 4, half: 2, stone: mats.stoneQuoin, trim: mats.stoneDark });
  }
  for (const pz of [WALL_Z0 + 4, sc(60), WALL_Z1 - 4]) {
    steppedPier(leftStamp, { center: pz, base: FLOOR1 + 1, spring: PLATE - 4, half: 2, stone: mats.stoneQuoin, trim: mats.stoneDark });
  }

  // +Z Barn Main Arched Entry Portal: radial stone archRing voussoirs + clear passage
  const doorSpring = FLOOR1 + sc(21); // 33
  const doorRad = sc(9); // 12
  archRing(frontStamp, {
    center: BARN_CX,
    spring: doorSpring,
    radius: doorRad,
    thickness: 4,
    depth: 5,
    stone: mats.stoneQuoin,
    joint: mats.stoneDark,
    key: mats.mossBright,
  });
  // Timber door jambs flanking arched portal
  g.box(BARN_CX - doorRad - 3, FLOOR1 + 1, WALL_Z1 - 3, BARN_CX - doorRad - 1, doorSpring + 2, WALL_Z1 + 2, mats.timberDark, 'timber');
  g.box(BARN_CX + doorRad + 1, FLOOR1 + 1, WALL_Z1 - 3, BARN_CX + doorRad + 3, doorSpring + 2, WALL_Z1 + 2, mats.timberDark, 'timber');
  // Mossy stone pediment drip cap above arch crown
  g.box(BARN_CX - 14, doorSpring + doorRad + 4, WALL_Z1 + 1, BARN_CX + 14, doorSpring + doorRad + 6, WALL_Z1 + 3, mats.mossMid, 'plaster');
  // Clear entire arched doorway passage cleanly (zero glass, zero obstruction)
  for (let dx = -doorRad; dx <= doorRad; dx += 1) {
    const archH = Math.floor(Math.sqrt(Math.max(0, doorRad * doorRad - dx * dx)));
    g.clearBox(BARN_CX + dx, FLOOR1 + 1, WALL_Z1 - wallT - 1, BARN_CX + dx, doorSpring + archH - 1, WALL_Z1 + 3);
  }

  // Wide interior connecting stone archway between West Barn & East Shearing Shelter
  const intCenterZ = sc(42); // 54
  const intRad = sc(8); // 10
  const intSpring = FLOOR1 + sc(18); // 29
  archRing(barnEastStamp, {
    center: intCenterZ,
    spring: intSpring,
    radius: intRad,
    thickness: 3,
    depth: 5,
    stone: mats.stoneQuoin,
    joint: mats.stoneDark,
    key: mats.mossMid,
  });
  for (let dz = -intRad; dz <= intRad; dz += 1) {
    const archH = Math.floor(Math.sqrt(Math.max(0, intRad * intRad - dz * dz)));
    g.clearBox(BARN_X1 - wallT - 1, FLOOR1 + 1, intCenterZ + dz, BARN_X1 + 3, intSpring + archH - 1, intCenterZ + dz);
  }

  // ---------------------------------------------------------------------------
  // 3. EAST DRY-STONE SHEEPFOLD PADDOCK & SHEARING LEAN-TO SHELTER
  // ---------------------------------------------------------------------------
  // Rear wall (-Z, full shelter height up to sc(46))
  g.box(BARN_X1, FLOOR1 + 1, WALL_Z0, PADDOCK_X1, sc(46), WALL_Z0 + wallT, mats.stoneMid, 'ashlar');
  g.box(BARN_X1, sc(14), WALL_Z0 - 1, PADDOCK_X1, sc(16), WALL_Z0 + 1, mats.mossDeep, 'plaster');
  for (const px of [sc(96), sc(126)]) {
    steppedPier(rearStamp, { center: px, base: FLOOR1 + 1, spring: sc(42), half: 2, stone: mats.stoneQuoin, trim: mats.stoneDark });
  }
  // East wall (+X): shelter height in rear (WALL_Z0..SHELTER_Z1), low dry-stone wall in front
  g.box(PADDOCK_X1 - wallT, FLOOR1 + 1, WALL_Z0, PADDOCK_X1, sc(34), SHELTER_Z1, mats.stoneMid, 'ashlar');
  g.box(PADDOCK_X1 - wallT, FLOOR1 + 1, SHELTER_Z1, PADDOCK_X1, sc(20), WALL_Z1, mats.stoneMid, 'ashlar');
  g.box(PADDOCK_X1 - wallT - 1, sc(20), SHELTER_Z1, PADDOCK_X1 + 1, sc(22), WALL_Z1, mats.mossMid, 'plaster');
  steppedPier(rightStamp, { center: WALL_Z0 + 5, base: FLOOR1 + 1, spring: sc(31), half: 2, stone: mats.stoneQuoin, trim: mats.stoneDark });
  steppedPier(rightStamp, { center: SHELTER_Z1 - 2, base: FLOOR1 + 1, spring: sc(31), half: 2, stone: mats.stoneQuoin, trim: mats.stoneDark });

  // Front paddock wall (+Z): low dry-stone wall with wide gate opening sc(88)..sc(111)
  const gateOpenX0 = sc(88); // 113
  const gateOpenX1 = sc(111); // 142
  g.box(BARN_X1, FLOOR1 + 1, WALL_Z1 - wallT, gateOpenX0 - 1, sc(20), WALL_Z1, mats.stoneMid, 'ashlar');
  g.box(BARN_X1, sc(20), WALL_Z1 - wallT - 1, gateOpenX0 - 1, sc(22), WALL_Z1 + 1, mats.mossMid, 'plaster');
  g.box(gateOpenX1 + 1, FLOOR1 + 1, WALL_Z1 - wallT, PADDOCK_X1, sc(20), WALL_Z1, mats.stoneMid, 'ashlar');
  g.box(gateOpenX1 + 1, sc(20), WALL_Z1 - wallT - 1, PADDOCK_X1, sc(22), WALL_Z1 + 1, mats.mossMid, 'plaster');

  // Megalithic moss-draped stone gate piers flanking paddock gate (steppedPier relief + moss caps)
  steppedPier(frontStamp, { center: sc(85), base: FLOOR1 + 1, spring: sc(29), half: 2, stone: mats.stoneQuoin, trim: mats.stoneDark });
  steppedPier(frontStamp, { center: sc(114), base: FLOOR1 + 1, spring: sc(29), half: 2, stone: mats.stoneQuoin, trim: mats.stoneDark });
  g.box(sc(83), FLOOR1 + 1, WALL_Z1 - 5, gateOpenX0 - 1, sc(30), WALL_Z1 + 1, mats.stoneQuoin, 'ashlar');
  g.box(sc(82), sc(30), WALL_Z1 - 6, gateOpenX0, sc(32), WALL_Z1 + 2, mats.mossBright, 'plaster');
  g.box(gateOpenX1 + 1, FLOOR1 + 1, WALL_Z1 - 5, sc(116), sc(30), WALL_Z1 + 1, mats.stoneQuoin, 'ashlar');
  g.box(gateOpenX1, sc(30), WALL_Z1 - 6, sc(117), sc(32), WALL_Z1 + 2, mats.mossBright, 'plaster');
  // Ensure paddock gate passage is completely clear
  g.clearBox(gateOpenX0, FLOOR1 + 1, WALL_Z1 - 6, gateOpenX1, sc(34), WALL_Z1 + 4);

  // Heavy Cedar Timber Posts & Beam supporting East Shearing Lean-To Shelter
  for (const px of [sc(84), sc(108), sc(132)]) {
    g.box(px - 2, FLOOR1 + 1, SHELTER_Z1 - 3, px + 2, sc(36), SHELTER_Z1, mats.timberDark, 'timber');
    g.box(px - 3, FLOOR1 + 1, SHELTER_Z1 - 4, px + 3, FLOOR1 + 6, SHELTER_Z1 + 1, mats.stoneDark, 'ashlar');
  }
  g.box(BARN_X1, sc(34), SHELTER_Z1 - 3, PADDOCK_X1, sc(37), SHELTER_Z1 + 1, mats.timberDark, 'timber');

  // ---------------------------------------------------------------------------
  // 4. RECESSED TIMBER-FRAMED GLAZED WINDOWS ON WEST BARN (8 glassPanes)
  // ---------------------------------------------------------------------------
  for (const wx of [sc(29), sc(57)]) {
    addTimberBarnWindow(g, paneRecords, mats, {
      face: 'front',
      plane: WALL_Z1,
      centerU: wx,
      y0: sc(38),
      halfW: sc(4),
      height: sc(10),
    });
  }
  for (const wx of [sc(30), sc(54)]) {
    addTimberBarnWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: wx,
      y0: sc(20),
      halfW: sc(5),
      height: sc(14),
    });
  }
  for (const wz of [sc(38), sc(80)]) {
    addTimberBarnWindow(g, paneRecords, mats, {
      face: 'left',
      plane: BARN_X0,
      centerU: wz,
      y0: sc(20),
      halfW: sc(5),
      height: sc(14),
    });
  }
  for (const wz of [sc(72), sc(90)]) {
    addTimberBarnWindow(g, paneRecords, mats, {
      face: 'right',
      plane: BARN_X1,
      centerU: wz,
      y0: sc(22),
      halfW: sc(4),
      height: sc(12),
    });
  }

  // ---------------------------------------------------------------------------
  // 5. LIVING TURF-MEADOW PITCHED BARN ROOF + SHEARING LEAN-TO ROOF + CHIMNEY
  // ---------------------------------------------------------------------------
  // West Barn Pitched Living-Turf Roof (North-South Ridge along X = BARN_CX, Y = PLATE+1..115)
  const barnHalfW = sc(30); // 38
  const barnSteps = 23; // 23 x 2v = 46v -> Y = 70..115
  for (let s = 0; s < barnSteps; s += 1) {
    const gy0 = PLATE + 1 + s * 2;
    const gy1 = gy0 + 1;
    const span = Math.max(4, barnHalfW - Math.round(s * 1.56));
    const xMin = Math.max(ENV_X0, BARN_CX - span);
    const xMax = Math.min(sc(72), BARN_CX + span);
    // Timber underside inside roof + 2-voxel-thick living moss-turf top layer (survives LOD1 stride-2)
    if (s > 0) {
      g.box(xMin + 2, gy0 - 1, WALL_Z0 - 3, xMax - 2, gy0 - 1, WALL_Z1 + 3, mats.timberDark, 'timber');
    }
    const turfCol = s % 4 === 0 ? mats.mossDeep : (s % 4 === 2 ? mats.mossBright : mats.mossMid);
    g.box(xMin, gy0, WALL_Z0 - 4, xMax, gy1, WALL_Z1 + 4, turfCol, 'plaster');
    // Scattered purple heather tufts along the living turf slope
    if (s % 3 === 1 && span > 8) {
      g.box(xMin + 1, gy1 + 1, sc(34), xMin + 3, gy1 + 1, sc(38), mats.heatherPink, 'plaster');
      g.box(xMax - 3, gy1 + 1, sc(76), xMax - 1, gy1 + 1, sc(80), mats.heatherPink, 'plaster');
    }
    // Hollow vaulted barn ceiling underneath
    if (span > 9 && s < barnSteps - 3) {
      g.clearBox(xMin + 5, gy0, WALL_Z0 + 5, xMax - 5, gy1, WALL_Z1 - 5);
    }
    // Stone gable end triangles on Front (+Z) & Rear (-Z)
    if (span > 5) {
      g.box(xMin + 4, gy0, WALL_Z0, xMax - 4, gy1, WALL_Z0 + wallT, mats.stoneMid, 'ashlar');
      g.box(xMin + 4, gy0, WALL_Z1 - wallT, xMax - 4, gy1, WALL_Z1, mats.stoneMid, 'ashlar');
    }
  }
  // Heavy timber ridge beam & central weather-vane pedestal
  g.box(BARN_CX - 3, sc(89), WALL_Z0 - 5, BARN_CX + 3, VANE_GY, WALL_Z1 + 5, mats.timberDark, 'timber');

  // Mossy Stone Hearth Chimney on West Barn Shoulder (peak Y = 130 -> 8.1875m, within 0.4% of 8.16m)
  g.box(sc(14), 0, sc(54), sc(24), PLATE, sc(66), mats.stoneDark, 'ashlar');
  g.box(sc(15), PLATE + 1, sc(55), sc(23), sc(98), sc(65), mats.stoneMid, 'ashlar');
  g.box(sc(14), sc(70), sc(54), sc(24), sc(72), sc(66), mats.mossMid, 'plaster');
  g.box(sc(14), sc(96), sc(54), sc(24), sc(99), sc(66), mats.stoneQuoin, 'ashlar');
  g.box(sc(14), sc(100), sc(54), sc(24), 130, sc(66), mats.mossDeep, 'plaster');
  g.clearBox(sc(17), sc(82), sc(58), sc(21), 131, sc(62)); // hollow open flue at top

  // East Shearing Lean-To Sloped Living-Turf Roof
  for (let s = 0; s < 12; s += 1) {
    const gy0 = sc(36) + s * 2;
    const zMax = sc(60) - s * 4;
    const zMin = Math.max(WALL_Z0 - 3, zMax - 7);
    if (s > 0) {
      g.box(BARN_X1, gy0 - 1, zMin + 1, PADDOCK_X1 + 2, gy0 - 1, zMax - 1, mats.timberMid, 'timber');
    }
    g.box(BARN_X1, gy0, zMin, PADDOCK_X1 + 3, gy0 + 1, zMax, s % 2 === 0 ? mats.mossMid : mats.mossDeep, 'plaster');
  }
  // Solid rear timber-and-turf backslope cap closing against rear wall
  g.box(BARN_X1, sc(50), WALL_Z0 - 3, PADDOCK_X1 + 3, sc(52) + 1, sc(28), mats.mossMid, 'plaster');

  // ---------------------------------------------------------------------------
  // 6. INTERIOR BARN HEARTH, CHEESE SHELVES, SHEARING BENCH, HAY MANGERS & TROUGH
  // ---------------------------------------------------------------------------
  // West Barn Stone Hearth Fireplace with emissive_glow fire core
  g.box(sc(20), FLOOR1 + 1, sc(54), sc(28), FLOOR1 + sc(18), sc(66), mats.stoneDark, 'ashlar');
  g.clearBox(sc(23), FLOOR1 + 3, sc(57), sc(29), FLOOR1 + sc(12), sc(63));
  g.box(sc(23), FLOOR1 + 3, sc(58), sc(26), FLOOR1 + 6, sc(62), mats.fireCore, 'emissive_glow');
  g.box(sc(24), FLOOR1 + 5, sc(59), sc(25) + 1, FLOOR1 + 8, sc(61), mats.fireBright, 'emissive_glow');

  // Goat-Cheese Wheel Shelves & Wool-Felt Bales along West Barn North-West Wall
  g.box(sc(20), FLOOR1 + 1, sc(24), sc(28), FLOOR1 + sc(14), sc(48), mats.timberMid, 'timber');
  g.clearBox(sc(22), FLOOR1 + 4, sc(26), sc(29), FLOOR1 + sc(8), sc(46));
  g.clearBox(sc(22), FLOOR1 + sc(10), sc(26), sc(29), FLOOR1 + sc(13), sc(46));
  for (const cz of [sc(28), sc(35), sc(42)]) {
    g.box(sc(23), FLOOR1 + 4, cz, sc(27), FLOOR1 + sc(6), cz + 5, mats.cheeseWheel, 'plaster');
    g.box(sc(23), FLOOR1 + sc(10), cz, sc(27), FLOOR1 + sc(12), cz + 5, mats.woolCream, 'plaster');
  }

  // East Shearing Shelter: Heavy Timber Shearing Table, Wool-Wheel Stand & Hay Mangers
  g.box(sc(98), FLOOR1 + 1, sc(32), sc(110), FLOOR1 + sc(8), sc(40), mats.timberMid, 'timber');
  g.box(sc(102), FLOOR1 + sc(9), sc(34), sc(106), FLOOR1 + sc(12), sc(38), mats.timberDark, 'timber');
  // Golden Hay Mangers along rear paddock wall
  g.box(sc(76), FLOOR1 + 1, sc(22), sc(126), FLOOR1 + sc(8), sc(29), mats.timberDark, 'timber');
  g.box(sc(78), FLOOR1 + sc(7), sc(23), sc(124), FLOOR1 + sc(11), sc(28), mats.strawGold, 'plaster');
  // Stacked white fleece bales in shelter corner
  g.box(sc(118), FLOOR1 + 1, sc(34), sc(129), FLOOR1 + sc(9), sc(46), mats.woolCream, 'plaster');
  g.box(sc(120), FLOOR1 + sc(10), sc(36), sc(127), FLOOR1 + sc(14), sc(44), mats.woolCream, 'plaster');

  // East Paddock Dry-Stone Sheep-Watering Trough (DRY cavity in voxel grid for waterLayout v2)
  g.box(TROUGH.x0 - 3, FLOOR1 + 1, TROUGH.z0 - 3, TROUGH.x1 + 3, TROUGH.rimVox, TROUGH.z1 + 3, mats.stoneDark, 'ashlar');
  g.box(TROUGH.x0 - 3, TROUGH.rimVox, TROUGH.z0 - 3, TROUGH.x1 + 3, TROUGH.rimVox, TROUGH.z1 + 3, mats.mossMid, 'plaster');
  g.clearBox(TROUGH.x0, TROUGH.bottomVox + 1, TROUGH.z0, TROUGH.x1, TROUGH.rimVox, TROUGH.z1);
  g.box(TROUGH.x0, FLOOR1 + 1, TROUGH.z0, TROUGH.x1, TROUGH.bottomVox, TROUGH.z1, mats.stoneMid, 'ashlar');
  // Highland spring mossy stone water-spout head built into East paddock wall
  g.box(sc(128), FLOOR1 + 1, sc(69), PADDOCK_X1 - wallT, sc(19), sc(73), mats.stoneQuoin, 'ashlar');
  g.box(sc(126), sc(15), sc(70), sc(129), sc(17), sc(72), mats.stoneLight, 'ashlar');

  // ---------------------------------------------------------------------------
  // 7. NOCTURNAL LANTERN PILLARS, RUNE WAYSTONE, FLEECE RACK & SIGN BRACKET
  // ---------------------------------------------------------------------------
  buildWatchLanternPillar(g, sc(27), sc(108), false, mats);
  buildWatchLanternPillar(g, sc(81), sc(108), false, mats);
  buildWatchLanternPillar(g, sc(131), sc(107), true, mats);

  // Fleece drying bar on West front apron
  g.box(sc(20), FLOOR1 + 1, sc(105), sc(21) + 1, sc(19), sc(106) + 1, mats.timberDark, 'timber');
  g.box(sc(20), sc(18), sc(104), sc(30), sc(19) + 1, sc(106) + 1, mats.timberWarm, 'timber');

  // Shepherd pennant crossbars on front wall & paddock pier
  g.box(sc(58), sc(35), WALL_Z1 + 1, sc(62), sc(36) + 1, WALL_Z1 + 4, mats.timberDark, 'timber');
  g.box(sc(83), sc(28), WALL_Z1 + 1, sc(87), sc(29) + 1, WALL_Z1 + 4, mats.timberDark, 'timber');

  // Hanging Shepherd Sign Bracket on +Z Barn Pier
  g.box(sc(55), SIGN_GY + 14, WALL_Z1 + 1, sc(57), SIGN_GY + 16, SIGN_GZ + 1, mats.ironDark, 'metal');
  g.box(sc(55), SIGN_GY + 10, WALL_Z1 + 1, sc(57), SIGN_GY + 13, WALL_Z1 + 4, mats.timberWarm, 'timber');

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildPaddockGateSubGrid() {
  const sg = new VoxelCraftGrid(30, 20, 5, { voxelSizeMeters: VS });
  const timberDark = paint('timber', PAL.timberDark);
  const timberMid = paint('timber', PAL.timberMid);
  const ironDark = paint('metal', PAL.ironDark);

  // Vertical split-log gate stiles & center post
  sg.box(0, 0, 1, 3, 19, 3, timberDark, 'timber');
  sg.box(26, 0, 1, 29, 19, 3, timberDark, 'timber');
  sg.box(13, 0, 1, 16, 18, 3, timberMid, 'timber');
  // 3 horizontal split-log rails
  for (const ry of [3, 9, 15]) {
    sg.box(0, ry, 0, 29, ry + 2, 4, timberMid, 'timber');
  }
  // Forged iron hinge straps & latch
  sg.box(0, 3, 0, 5, 5, 4, ironDark, 'metal');
  sg.box(0, 15, 0, 5, 17, 4, ironDark, 'metal');
  sg.box(26, 9, 0, 29, 11, 4, ironDark, 'metal');
  return sg;
}

function buildWoolWheelSubGrid() {
  const sg = new VoxelCraftGrid(16, 16, 5, { voxelSizeMeters: VS });
  const timberDark = paint('timber', PAL.timberDark);
  const timberWarm = paint('timber', PAL.timberWarm);
  const woolCream = paint('plaster', PAL.woolCream);
  const c = 7.5;

  for (let x = 0; x < 16; x += 1) {
    for (let y = 0; y < 16; y += 1) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r <= 2.1) {
        sg.box(x, y, 0, x, y, 4, timberDark, 'timber');
      } else if (r >= 5.2 && r <= 7.4) {
        sg.box(x, y, 1, x, y, 3, timberWarm, 'timber');
      } else if (r < 5.2 && (Math.abs(dx) < 1.1 || Math.abs(dy) < 1.1)) {
        sg.box(x, y, 1, x, y, 3, woolCream, 'plaster');
      }
    }
  }
  return sg;
}

function buildWeatherVaneSubGrid() {
  const sg = new VoxelCraftGrid(16, 13, 5, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const ironMid = paint('metal', PAL.ironMid);
  const bannerOchre = paint('plaster', PAL.bannerOchre);

  sg.box(7, 0, 1, 8, 12, 3, ironDark, 'metal');
  sg.box(0, 6, 1, 15, 8, 3, ironMid, 'metal');
  sg.box(0, 5, 1, 3, 9, 3, bannerOchre, 'plaster');
  sg.box(12, 4, 1, 15, 10, 3, ironDark, 'metal');
  return sg;
}

function buildShepherdSignSubGrid() {
  const sg = new VoxelCraftGrid(13, 14, 5, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const timberDark = paint('timber', PAL.timberDark);
  const feltGreen = paint('plaster', PAL.feltGreen);
  const woolCream = paint('plaster', PAL.woolCream);

  sg.box(3, 11, 1, 4, 13, 3, ironDark, 'metal');
  sg.box(8, 11, 1, 9, 13, 3, ironDark, 'metal');
  sg.box(1, 0, 1, 11, 10, 3, timberDark, 'timber');
  sg.box(2, 1, 1, 10, 9, 3, feltGreen, 'plaster');
  sg.box(4, 4, 1, 8, 6, 3, woolCream, 'plaster');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.65, metalness: 0.22, groundOffsetY: 0, lodLevel }
  );
  const buffers = subHandle.object3D?.buffers ?? [];
  for (const buf of buffers) {
    buf.materialKey = nodeName;
    buf.name = nodeName;
  }
  const [px, py, pz] = worldPos;
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    isBone: true,
    type: 'Group',
    name: nodeName,
    position: new Vector3(px, py, pz),
    pivot: Object.freeze([...pivotLocal]),
    rotation: new Euler(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers,
    children: [],
    userData: Object.freeze({
      kineticNode: nodeName,
      localVoxelBounds: Object.freeze([subGrid.dimX, subGrid.dimY, subGrid.dimZ]),
    }),
  };
  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(childGroup);
}

// =============================================================================
// EXPORTED LAZY BUILD ENTRYPOINT
// =============================================================================


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "sheepfold_spring_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 520,
    spillRimY: 1.0625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "sheepfold_spring_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.4688,
          y: 1.0625,
          z: 0.5938,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.35,
      }),
      Object.freeze({
        id: "sheepfold_spring_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.4688,
          y: 1.2125,
          z: 0.3063,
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
    id: "sheepfold_spring_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.4688,
      y: 1.3125,
      z: 0.5938,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(idOrCtx = entryId, maybeCtx = {}) {
  const isObj = typeof idOrCtx === 'object' && idOrCtx !== null;
  const id = isObj ? (idOrCtx.id ?? entryId) : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const paneRecords = [];
  const g = buildSheepfoldGrid(paneRecords);

  const gateGrid = buildPaddockGateSubGrid();
  const wheelGrid = buildWoolWheelSubGrid();
  const vaneGrid = buildWeatherVaneSubGrid();
  const signGrid = buildShepherdSignSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);
  ctx?.inspectGrid?.(wheelGrid, WHEEL_NODE);
  ctx?.inspectGrid?.(vaneGrid, VANE_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(sc(84)), toLocalY(sc(28)), toLocalZ(SHELTER_Z1 + 1.5)]),
      size: Object.freeze([0.88, 1.12]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.feltGreen,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(114)), toLocalY(sc(28)), toLocalZ(SHELTER_Z1 + 1.5)]),
      size: Object.freeze([0.88, 1.12]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.feltCream,
      amplitude: 0.08,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(60)), toLocalY(sc(28)), toLocalZ(WALL_Z1 + 4.1)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerOchre,
      amplitude: 0.09,
      phase: 1.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(85)), toLocalY(sc(22)), toLocalZ(WALL_Z1 + 4.1)]),
      size: Object.freeze([0.56, 1.12]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.feltGreen,
      amplitude: 0.09,
      phase: 2.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(23)), toLocalY(sc(14)), toLocalZ(sc(106) + 0.5)]),
      size: Object.freeze([0.44, 0.72]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.woolCream,
      amplitude: 0.06,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(28)), toLocalY(sc(14)), toLocalZ(sc(106) + 0.5)]),
      size: Object.freeze([0.44, 0.72]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.feltCream,
      amplitude: 0.06,
      phase: 1.5,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.12,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes: Object.freeze(paneRecords),
    clothParts,
    kineticParts,
  });

  // Attach 4 separable kinetic submeshes (local pivot centered, ZERO double offset)
  attachKineticChild(
    handle,
    GATE_NODE,
    gateGrid,
    [toLocalX(GATE_GX + 15), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    [toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    WHEEL_NODE,
    wheelGrid,
    [toLocalX(WHEEL_GX), toLocalY(WHEEL_GY), toLocalZ(WHEEL_GZ)],
    [toLocalX(WHEEL_GX), toLocalY(WHEEL_GY + 8), toLocalZ(WHEEL_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    VANE_NODE,
    vaneGrid,
    [toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)],
    [toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SIGN_NODE,
    signGrid,
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY), toLocalZ(SIGN_GZ)],
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY + 14), toLocalZ(SIGN_GZ)],
    lodLevel
  );

  return handle;
}

export default build;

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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,8.25,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.15,"hz":3.35,"floorY":0,"ceiling":7.0125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
