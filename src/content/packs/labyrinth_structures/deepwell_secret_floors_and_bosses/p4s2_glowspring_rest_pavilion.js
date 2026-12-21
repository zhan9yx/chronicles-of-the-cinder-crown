/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_glowspring_rest_pavilion.js
 * Unified Variant B (0.0625m) Building Upgrade:
 * `c9_dws_enc_glowspring_rest_pavilion` (荧光泉休整亭 / Biolume-Spring Masonry Rest Pavilion).
 *
 * Deepwell Secret-Floor Bioluminescent Fresh-Spring Sanctuary Pavilion (`VS = 0.0625m`, grounded
 * at `minY = 0`, Concord of the Emerald Bough / Sporelight Myconid Commune):
 * - Grounded stepped pale-limestone & teal-slate plinth (`minY = 0`) with four cardinal entry
 *   staircases (`+Z` hero approach), four corner healing-rune crystal piers (`steppedPier` +
 *   `emissive_rune` inlays), and four corner warm-amber bronze eave lanterns (`emissive_glow`).
 * - Central dry-carved octagonal bioluminescent hot-spring basin (`waterLayout` v2, zero baked
 *   water voxels) fed by twin north & west bronze-beast spouts, surrounded by stone rest benches
 *   and fluorite corner crystal clusters.
 * - Four-face stone-arch colonnade (`archRing` on all 4 facades) with pierced balustrades,
 *   double-tier flared algae-teal slate roofs with exposed bronze-tipped eave rafters, and an
 *   upper octagonal glazed cupola lantern housing a glowing fluorite crystal core.
 * - 8 recessed stained-jade & mist-glass tracery windows (`glassPanes`), 8 mist-gauze rest
 *   curtains & jade banners (`clothParts`), 6 `atomicSpec` v1 ports, and 4 separable kinetic
 *   submeshes scaled to 0.0625m.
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

export const entryId = 'c9_dws_enc_glowspring_rest_pavilion';

const VS = 0.0625;
const S = 1.28;
const sc = (v) => Math.round(v * S);

const GRID_W = 184;
const GRID_H = 174;
const GRID_D = 184;

const ENV_X0 = sc(14); // 18
const ENV_X1 = sc(129); // 165
const ENV_Z0 = sc(14); // 18
const ENV_Z1 = sc(129); // 165

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5;
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5;

const CX = sc(72); // 92
const CZ = sc(72); // 92

const GRADE = 0;
const FLOOR1 = sc(6); // 8 (0.50m pavilion stone deck)
const PLATE = sc(58); // 74 (4.625m lower eave plate)

const PLAN_A = sc(28); // 36
const PLAN_B = sc(115); // 147
const PLAN_C = sc(28); // 36
const PLAN_D = sc(115); // 147

// Central dry-carved octagonal bioluminescent spring basin (ZERO water voxels)
const BASIN = Object.freeze({
  x0: sc(56),
  x1: sc(87),
  z0: sc(56),
  z1: sc(87),
  inX0: sc(59),
  inX1: sc(84),
  inZ0: sc(59),
  inZ1: sc(84),
  bottomVox: sc(2),
  rimVox: sc(9),
});

// Kinetic submesh grid anchors
const SLUICE_NODE = 'spring_sluice_gate';
const SLUICE_GX = sc(65);
const SLUICE_GY = FLOOR1 + 1;
const SLUICE_GZ = PLAN_C + 3;

const ROTOR_NODE = 'spring_waterwheel_rotor';
const ROTOR_GX = CX;
const ROTOR_GY = sc(10);
const ROTOR_GZ = BASIN.z0 - 1;

const CHIME_NODE = 'cupola_chime_spinner';
const CHIME_GX = CX;
const CHIME_GY = sc(104);
const CHIME_GZ = CZ;

const SIGN_NODE = 'healing_pavilion_sign';
const SIGN_GX = sc(33);
const SIGN_GY = sc(25);
const SIGN_GZ = PLAN_D + sc(5);

const toLocalX = (gx) => +((gx - OCC_MID_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - OCC_MID_Z) * VS).toFixed(4);

const PAL = Object.freeze({
  stoneDark: 0x626b70,
  stoneMid: 0x8a959c,
  stoneLight: 0xb7c2c8,
  stoneIvory: 0xd6dfe3,
  tealDark: 0x26424a,
  tealMid: 0x355d66,
  tealLight: 0x4c7e8a,
  jadeMoss: 0x3f8f7c,
  bronzeDark: 0x544226,
  bronzeMid: 0x876a38,
  bronzeBright: 0xc49c4b,
  crystalCyan: 0x5ef0d0,
  crystalBright: 0x9cfce8,
  lampAmber: 0xffc663,
  glassJade: 0x86e0d2,
  gauzeMist: 0xc7e6e0,
  bannerJade: 0x2f7568,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  frontFace: '+Z',
  stories: 1,
});

export const interiorMeta = Object.freeze({
  walkable: true,
  entryFace: '+Z',
  floorLevels: Object.freeze([toLocalY(FLOOR1)]),
  clearHeightMeters: +((PLATE - FLOOR1) * VS).toFixed(4),
  rooms: Object.freeze([
    Object.freeze({
      id: 'glowspring_pavilion_deck',
      label: '荧光泉四柱休整亭台',
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        min: Object.freeze([toLocalX(PLAN_A + 5), toLocalY(FLOOR1), toLocalZ(PLAN_C + 5)]),
        max: Object.freeze([toLocalX(PLAN_B - 5), toLocalY(PLATE - 3), toLocalZ(PLAN_D - 5)]),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});



export const kineticParts = Object.freeze([
  Object.freeze({
    node: SLUICE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.48,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(SLUICE_GX), toLocalY(SLUICE_GY), toLocalZ(SLUICE_GZ)]),
  }),
  Object.freeze({
    node: ROTOR_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.72,
    pivot: Object.freeze([toLocalX(ROTOR_GX), toLocalY(ROTOR_GY + 5), toLocalZ(ROTOR_GZ)]),
  }),
  Object.freeze({
    node: CHIME_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.44,
    pivot: Object.freeze([toLocalX(CHIME_GX), toLocalY(CHIME_GY), toLocalZ(CHIME_GZ)]),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.25,
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 14), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_glowspring_rest_pavilion',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_pavilion_main_portal',
      label: '荧光泉休整亭主拱门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(sc(124)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(sc(96)) }) }),
    }),
    Object.freeze({
      id: 'sock_spring_sluice_gate',
      label: '北侧冷泉引水铜闸门',
      part: SLUICE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(sc(38)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SLUICE_GX + 9), y: toLocalY(FLOOR1 + sc(10)), z: toLocalZ(SLUICE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(sc(20)) }) }),
    }),
    Object.freeze({
      id: 'sock_healing_rest_bench',
      label: '石桌茶座休整台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(100)), y: toLocalY(FLOOR1), z: toLocalZ(sc(80)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(100)), y: toLocalY(FLOOR1 + sc(6)), z: toLocalZ(CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(102)), y: toLocalY(FLOOR1), z: toLocalZ(sc(82)) }) }),
    }),
    Object.freeze({
      id: 'sock_central_glowspring',
      label: '中央荧光冷泉池',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(sc(93)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(BASIN.rimVox), z: toLocalZ(BASIN.z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(sc(96)) }) }),
    }),
    Object.freeze({
      id: 'sock_pilgrim_supply_coffer',
      label: '远征净水与干粮石匣',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: toLocalY(FLOOR1), z: toLocalZ(sc(80)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: toLocalY(FLOOR1 + sc(7)), z: toLocalZ(CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: toLocalY(FLOOR1), z: toLocalZ(sc(82)) }) }),
    }),
    Object.freeze({
      id: 'sock_healing_pavilion_sign',
      label: '荧光泉亭铭牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(sc(124)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(sc(30)), z: toLocalZ(SIGN_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(sc(126)) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_pavilion_main_portal',
      kind: 'door',
      socket: 'sock_pavilion_main_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + sc(16)), toLocalZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'control_spring_sluice_gate',
      kind: 'control',
      socket: 'sock_spring_sluice_gate',
      node: SLUICE_NODE,
      at: Object.freeze([toLocalX(SLUICE_GX + 9), toLocalY(FLOOR1 + sc(10)), toLocalZ(SLUICE_GZ)]),
    }),
    Object.freeze({
      id: 'station_healing_rest_bench',
      kind: 'station',
      domain: 'rest',
      socket: 'sock_healing_rest_bench',
      at: Object.freeze([toLocalX(sc(100)), toLocalY(FLOOR1 + sc(6)), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'water_central_glowspring',
      kind: 'water',
      socket: 'sock_central_glowspring',
      at: Object.freeze([toLocalX(CX), toLocalY(BASIN.rimVox - 1), toLocalZ(BASIN.z1 - 5)]),
    }),
    Object.freeze({
      id: 'storage_pilgrim_supply_coffer',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['potion', 'water', 'food', 'supply']),
      socket: 'sock_pilgrim_supply_coffer',
      at: Object.freeze([toLocalX(sc(44)), toLocalY(FLOOR1 + sc(7)), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'text_healing_pavilion_sign',
      kind: 'text',
      socket: 'sock_healing_pavilion_sign',
      at: Object.freeze([toLocalX(SIGN_GX), toLocalY(sc(30)), toLocalZ(SIGN_GZ)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'glowspring_rest_pavilion',
  name: '荧光泉休整亭',
  nameEn: 'Biolume-Spring Masonry Rest Pavilion',
  category: 'building',
  polityId: 'concord_emerald_bough',
  subterraneanFactionId: 'sporelight_myconid_commune',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  groundOffsetY: 0,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function makeMats() {
  return {
    stoneDark: paint('ashlar', PAL.stoneDark),
    stoneMid: paint('ashlar', PAL.stoneMid),
    stoneLight: paint('ashlar', PAL.stoneLight),
    stoneIvory: paint('plaster', PAL.stoneIvory),
    tealDark: paint('tile', PAL.tealDark),
    tealMid: paint('tile', PAL.tealMid),
    tealLight: paint('tile', PAL.tealLight),
    jadeMoss: paint('glaze', PAL.jadeMoss),
    bronzeDark: paint('metal', PAL.bronzeDark),
    bronzeMid: paint('metal', PAL.bronzeMid),
    bronzeBright: paint('metal', PAL.bronzeBright),
    crystalCyan: PAL.crystalCyan,
    crystalBright: PAL.crystalBright,
    lampAmber: PAL.lampAmber,
  };
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && (ax + az) <= Math.round(r * 1.42);
}

function buildPavilionGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();

  // 1. GROUNDED STEPPED LIMESTONE PLINTH & 4 CARDINAL STAIRCASES (Y = 0..FLOOR1)
  g.box(sc(22), 0, sc(22), sc(121), FLOOR1, sc(121), mats.stoneMid, 'ashlar');
  g.box(sc(24), FLOOR1, sc(24), sc(119), FLOOR1, sc(119), mats.stoneLight, 'ashlar');
  g.box(sc(46), FLOOR1, sc(46), sc(97), FLOOR1, sc(97), mats.tealDark, 'ashlar');
  g.box(sc(50), FLOOR1, sc(50), sc(93), FLOOR1, sc(93), mats.stoneIvory, 'plaster');

  // Front +Z stairs
  g.box(sc(56), 0, sc(122), sc(87), sc(4), sc(124), mats.stoneLight, 'ashlar');
  g.box(sc(58), 0, sc(125), sc(85), sc(2), sc(127), mats.stoneMid, 'ashlar');
  g.box(sc(60), 0, sc(128), sc(83), 1, ENV_Z1, mats.stoneDark, 'ashlar');
  g.box(sc(53), 0, sc(121), sc(56), sc(8), sc(128), mats.stoneDark, 'ashlar');
  g.box(sc(87), 0, sc(121), sc(90), sc(8), sc(128), mats.stoneDark, 'ashlar');
  // Rear -Z stairs
  g.box(sc(56), 0, sc(19), sc(87), sc(4), sc(21), mats.stoneLight, 'ashlar');
  g.box(sc(58), 0, sc(16), sc(85), sc(2), sc(18), mats.stoneMid, 'ashlar');
  g.box(sc(60), 0, ENV_Z0, sc(83), 1, sc(15), mats.stoneDark, 'ashlar');
  g.box(sc(53), 0, sc(16), sc(56), sc(8), sc(22), mats.stoneDark, 'ashlar');
  g.box(sc(87), 0, sc(16), sc(90), sc(8), sc(22), mats.stoneDark, 'ashlar');
  // West -X stairs
  g.box(sc(19), 0, sc(58), sc(21), sc(4), sc(85), mats.stoneLight, 'ashlar');
  g.box(sc(16), 0, sc(60), sc(18), sc(2), sc(83), mats.stoneMid, 'ashlar');
  g.box(ENV_X0, 0, sc(62), sc(15), 1, sc(81), mats.stoneDark, 'ashlar');
  // East +X stairs
  g.box(sc(122), 0, sc(58), sc(124), sc(4), sc(85), mats.stoneLight, 'ashlar');
  g.box(sc(125), 0, sc(60), sc(127), sc(2), sc(83), mats.stoneMid, 'ashlar');
  g.box(sc(128), 0, sc(62), ENV_X1, 1, sc(81), mats.stoneDark, 'ashlar');

  // 2. CENTRAL DRY-CARVED OCTAGONAL BIOLUMINESCENT SPRING BASIN (ZERO WATER VOXELS)
  const rOut = sc(16); // 20
  const rIn = sc(13); // 17
  for (let dz = -rOut; dz <= rOut; dz += 1) {
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      if (inOctagon(dx, dz, rOut)) {
        g.box(CX + dx, FLOOR1 + 1, CZ + dz, CX + dx, BASIN.rimVox, CZ + dz, mats.stoneIvory, 'ashlar');
      }
    }
  }
  for (let dz = -rIn; dz <= rIn; dz += 1) {
    for (let dx = -rIn; dx <= rIn; dx += 1) {
      if (inOctagon(dx, dz, rIn)) {
        g.clearBox(CX + dx, BASIN.bottomVox + 1, CZ + dz, CX + dx, BASIN.rimVox + 2, CZ + dz);
      }
    }
  }
  // Four diagonal glowing fluorite spring crystal clusters seated on the basin rim
  const cOff = sc(12);
  for (const [cdx, cdz] of [[-cOff, -cOff], [cOff, -cOff], [-cOff, cOff], [cOff, cOff]]) {
    g.box(CX + cdx - 1, BASIN.rimVox, CZ + cdz - 1, CX + cdx + 1, BASIN.rimVox + 2, CZ + cdz + 1, mats.tealDark, 'ashlar');
    g.box(CX + cdx - 1, BASIN.rimVox + 3, CZ + cdz - 1, CX + cdx + 1, BASIN.rimVox + 7, CZ + cdz + 1, mats.crystalCyan, 'emissive_rune');
    g.box(CX + cdx, BASIN.rimVox + 7, CZ + cdz, CX + cdx + 1, BASIN.rimVox + 9, CZ + cdz + 1, mats.crystalBright, 'emissive_rune');
  }

  // Twin Bronze-Beast Spring Spout Columns (North & West rims)
  g.box(CX - 4, FLOOR1 + 1, BASIN.z0 - 4, CX + 4, sc(19), BASIN.z0 + 1, mats.stoneDark, 'ashlar');
  g.box(CX - 3, sc(16), BASIN.z0 - 1, CX + 3, sc(19), BASIN.z0 + 4, mats.bronzeBright, 'metal');
  g.box(CX - 1, sc(20), BASIN.z0 - 3, CX + 1, sc(22), BASIN.z0, mats.crystalBright, 'emissive_rune');

  g.box(BASIN.x0 - 4, FLOOR1 + 1, CZ - 4, BASIN.x0 + 1, sc(19), CZ + 4, mats.stoneDark, 'ashlar');
  g.box(BASIN.x0 - 1, sc(16), CZ - 3, BASIN.x0 + 4, sc(19), CZ + 3, mats.bronzeBright, 'metal');
  g.box(BASIN.x0 - 3, sc(20), CZ - 1, BASIN.x0, sc(22), CZ + 1, mats.crystalBright, 'emissive_rune');

  // Rest benches, tea table (East) & pilgrim supply coffer (West) on pavilion deck
  g.box(sc(97), FLOOR1 + 1, sc(64), sc(105), FLOOR1 + sc(5), sc(80), mats.stoneLight, 'ashlar');
  g.box(sc(96), FLOOR1 + sc(5), sc(63), sc(106), FLOOR1 + sc(6) + 1, sc(81), mats.stoneIvory, 'plaster');
  g.box(sc(100), FLOOR1 + sc(7), sc(70), sc(103), FLOOR1 + sc(9), sc(73), mats.bronzeBright, 'metal');

  g.box(sc(38), FLOOR1 + 1, sc(64), sc(48), FLOOR1 + sc(6), sc(80), mats.stoneMid, 'ashlar');
  g.box(sc(39), FLOOR1 + sc(7), sc(67), sc(46), FLOOR1 + sc(9), sc(77), mats.bronzeDark, 'metal');
  g.box(sc(41), FLOOR1 + sc(8), sc(70), sc(44), FLOOR1 + sc(10), sc(74), mats.bronzeBright, 'metal');

  // 3. FOUR CORNER HEALING-RUNE PIERS, ARCHED COLONNADE & EAVE LANTERNS
  const pW = sc(7); // 9
  const pierCoords = [
    [PLAN_A, PLAN_C],
    [PLAN_B - pW, PLAN_C],
    [PLAN_A, PLAN_D - pW],
    [PLAN_B - pW, PLAN_D - pW],
  ];
  for (const [px, pz] of pierCoords) {
    g.box(px - 1, FLOOR1 + 1, pz - 1, px + pW + 1, sc(14), pz + pW + 1, mats.stoneDark, 'ashlar');
    g.box(px, sc(15), pz, px + pW, sc(52), pz + pW, mats.stoneLight, 'ashlar');
    const outX = px < CX ? px - 1 : px + pW;
    const outZ = pz < CZ ? pz - 1 : pz + pW;
    g.box(px + 4, sc(20), outZ, px + 5, sc(44), outZ + (pz < CZ ? 1 : 0), mats.crystalCyan, 'emissive_rune');
    g.box(outX, sc(20), pz + 4, outX + (px < CX ? 1 : 0), sc(44), pz + 5, mats.crystalCyan, 'emissive_rune');
    g.box(px - 1, sc(51), pz - 1, px + pW + 1, sc(54), pz + pW + 1, mats.bronzeDark, 'metal');
    g.box(px - 2, sc(55), pz - 2, px + pW + 2, PLATE, pz + pW + 2, mats.stoneIvory, 'ashlar');

    const lx = px < CX ? px - 5 : px + pW + 5;
    const lz = pz < CZ ? pz - 5 : pz + pW + 5;
    g.box(Math.min(px + 4, lx), sc(52), Math.min(pz + 4, lz), Math.max(px + 4, lx), sc(54), Math.max(pz + 4, lz), mats.bronzeDark, 'metal');
    g.box(lx - 1, sc(47), lz - 1, lx + 1, sc(52), lz + 1, mats.bronzeDark, 'metal');
    g.box(lx - 1, sc(44), lz - 1, lx + 1, sc(46), lz + 1, mats.lampAmber, 'emissive_glow');
    g.box(lx - 1, sc(42), lz - 1, lx + 1, sc(43), lz + 1, mats.bronzeBright, 'metal');
  }

  // ArchitecturalRelief: steppedPier on all 4 facades flanking the cardinal arches
  const frontW = wallFrame(g, 'front', PLAN_D);
  const rearW = wallFrame(g, 'rear', PLAN_C);
  const leftW = wallFrame(g, 'left', PLAN_A);
  const rightW = wallFrame(g, 'right', PLAN_B);
  for (const uc of [PLAN_A + 4, PLAN_B - 4]) {
    steppedPier(frontW, { center: uc, base: FLOOR1, spring: sc(52), half: 3, stone: mats.stoneMid, trim: mats.stoneIvory });
    steppedPier(rearW, { center: uc, base: FLOOR1, spring: sc(52), half: 3, stone: mats.stoneMid, trim: mats.stoneIvory });
  }
  for (const uc of [PLAN_C + 4, PLAN_D - 4]) {
    steppedPier(leftW, { center: uc, base: FLOOR1, spring: sc(52), half: 3, stone: mats.stoneMid, trim: mats.stoneIvory });
    steppedPier(rightW, { center: uc, base: FLOOR1, spring: sc(52), half: 3, stone: mats.stoneMid, trim: mats.stoneIvory });
  }

  // Four cardinal arched entablatures & spandrel walls
  const entY0 = sc(42);
  g.box(PLAN_A, entY0, PLAN_D - 6, PLAN_B, PLATE, PLAN_D, mats.stoneLight, 'ashlar');
  g.box(PLAN_A, entY0, PLAN_C, PLAN_B, PLATE, PLAN_C + 6, mats.stoneLight, 'ashlar');
  g.box(PLAN_A, entY0, PLAN_C, PLAN_A + 6, PLATE, PLAN_D, mats.stoneLight, 'ashlar');
  g.box(PLAN_B - 6, entY0, PLAN_C, PLAN_B, PLATE, PLAN_D, mats.stoneLight, 'ashlar');

  // Carve wide semicircular arches on all 4 faces + apply archRing voussoirs
  const archSpan = sc(22); // 28
  for (let d = -archSpan; d <= archSpan - 1; d += 1) {
    const archH = Math.floor(Math.sqrt(Math.max(0, archSpan * archSpan - d * d)) * 0.45);
    const yTop = sc(38) + archH;
    g.clearBox(CX + d, FLOOR1 + 1, PLAN_D - 8, CX + d, yTop, PLAN_D + 2);
    g.clearBox(CX + d, FLOOR1 + 1, PLAN_C - 2, CX + d, yTop, PLAN_C + 8);
    g.clearBox(PLAN_A - 2, FLOOR1 + 1, CZ + d, PLAN_A + 8, yTop, CZ + d);
    g.clearBox(PLAN_B - 8, FLOOR1 + 1, CZ + d, PLAN_B + 2, yTop, CZ + d);
  }
  const archSpec = { center: CX, spring: sc(36), radius: 24, thickness: 3, depth: 5, stone: mats.stoneIvory, joint: mats.stoneDark, key: mats.bronzeBright };
  archRing(frontW, archSpec);
  archRing(rearW, archSpec);
  archRing(leftW, { ...archSpec, center: CZ });
  archRing(rightW, { ...archSpec, center: CZ });

  // Low carved limestone balustrades flanking the 4 arch openings
  for (const [bx0, bx1] of [[sc(36), sc(49)], [sc(94), sc(107)]]) {
    g.box(bx0, FLOOR1 + 1, PLAN_D - 5, bx1, sc(18), PLAN_D - 1, mats.stoneMid, 'ashlar');
    g.box(bx0, sc(19), PLAN_D - 6, bx1, sc(20) + 1, PLAN_D, mats.stoneIvory, 'plaster');
    g.box(bx0, FLOOR1 + 1, PLAN_C + 1, bx1, sc(18), PLAN_C + 5, mats.stoneMid, 'ashlar');
    g.box(bx0, sc(19), PLAN_C, bx1, sc(20) + 1, PLAN_C + 6, mats.stoneIvory, 'plaster');
  }
  for (const [bz0, bz1] of [[sc(36), sc(49)], [sc(94), sc(107)]]) {
    g.box(PLAN_A + 1, FLOOR1 + 1, bz0, PLAN_A + 5, sc(18), bz1, mats.stoneMid, 'ashlar');
    g.box(PLAN_A, sc(19), bz0, PLAN_A + 6, sc(20) + 1, bz1, mats.stoneIvory, 'plaster');
    g.box(PLAN_B - 5, FLOOR1 + 1, bz0, PLAN_B - 1, sc(18), bz1, mats.stoneMid, 'ashlar');
    g.box(PLAN_B - 6, sc(19), bz0, PLAN_B, sc(20) + 1, bz1, mats.stoneIvory, 'plaster');
  }

  // Front-west bronze signboard bracket supporting SIGN_NODE
  g.box(SIGN_GX - 1, sc(37), PLAN_D - 2, SIGN_GX + 1, sc(39), SIGN_GZ + 1, mats.bronzeDark, 'metal');
  g.box(SIGN_GX - 1, sc(35), SIGN_GZ - 1, SIGN_GX + 1, sc(37), SIGN_GZ + 1, mats.bronzeBright, 'metal');

  // Four upper frieze stained-jade tracery windows
  for (const [wxPos, wzPos, rotY] of [
    [sc(43), PLAN_D - 3, 0],
    [sc(100), PLAN_D - 3, 0],
    [sc(43), PLAN_C + 3, 0],
    [sc(100), PLAN_C + 3, 0],
  ]) {
    g.clearBox(wxPos - 5, sc(46), wzPos - 5, wxPos + 5, sc(54), wzPos + 5);
    g.box(wxPos - 6, sc(45), wzPos - 3, wxPos + 6, sc(45) + 1, wzPos + 3, mats.bronzeMid, 'metal');
    g.box(wxPos - 6, sc(55), wzPos - 3, wxPos + 6, sc(55) + 1, wzPos + 3, mats.bronzeMid, 'metal');
    g.box(wxPos, sc(46), wzPos, wxPos, sc(54), wzPos, mats.bronzeDark, 'metal');
    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(wxPos + 0.5), toLocalY(sc(50.5)), toLocalZ(wzPos + 0.5)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
      rotation: Object.freeze([0, rotY, 0]),
      tint: PAL.glassJade,
      opacity: 0.48,
    }));
  }

  // 4. DOUBLE-TIER FLARED ALGAE-TEAL SLATE ROOF & GLAZED CUPOLA
  const t1Steps = 12;
  const t1Radii = [];
  for (let s = 0; s < t1Steps; s += 1) {
    t1Radii.push(Math.round(sc(52) - s * 3.1));
  }
  // Exposed bronze-tipped eave rafters under lower roof overhang
  for (let u = -sc(48); u <= sc(48); u += 9) {
    g.box(CX + u, PLATE - 1, CZ - sc(50), CX + u + 1, PLATE, PLAN_C, mats.bronzeDark, 'metal');
    g.box(CX + u, PLATE - 1, PLAN_D, CX + u + 1, PLATE, CZ + sc(50), mats.bronzeDark, 'metal');
    g.box(CX - sc(50), PLATE - 1, CZ + u, PLAN_A, PLATE, CZ + u + 1, mats.bronzeDark, 'metal');
    g.box(PLAN_B, PLATE - 1, CZ + u, CX + sc(50), PLATE, CZ + u + 1, mats.bronzeDark, 'metal');
  }
  for (let s = 0; s < t1Steps; s += 1) {
    const gy0 = PLATE + 1 + s * 2;
    const gy1 = gy0 + 1;
    const r = t1Radii[s];
    const nextR = s + 1 < t1Steps ? t1Radii[s + 1] : sc(22);
    const rIn = Math.max(0, Math.min(r - 6, nextR - 4));
    const col = s === 0 ? mats.jadeMoss : (s % 2 === 0 ? mats.tealMid : mats.tealDark);

    g.box(CX - r, gy0, CZ - r, CX + r, gy1, CZ - rIn, col, 'plaster');
    g.box(CX - r, gy0, CZ + rIn, CX + r, gy1, CZ + r, col, 'plaster');
    g.box(CX - r, gy0, CZ - rIn, CX - rIn, gy1, CZ + rIn, col, 'plaster');
    g.box(CX + rIn, gy0, CZ - rIn, CX + r, gy1, CZ + rIn, col, 'plaster');

    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      g.box(
        CX + sx * r - 1,
        gy0,
        CZ + sz * r - 1,
        CX + sx * r + 1,
        gy1 + (s === 0 ? 1 : 0),
        CZ + sz * r + 1,
        mats.bronzeBright,
        'metal'
      );
    }
  }

  // Upper Clerestory Cupola Drum
  const drumY0 = PLATE + 1 + t1Steps * 2; // 99
  const drumR = sc(23); // 29
  g.box(CX - drumR, drumY0, CZ - drumR, CX + drumR, drumY0 + 3, CZ + drumR, mats.stoneIvory, 'ashlar');
  g.clearBox(CX - sc(18), drumY0, CZ - sc(18), CX + sc(18), drumY0 + 3, CZ + sc(18));
  const pOff = sc(21);
  const pMid = sc(8);
  for (const [dx, dz] of [
    [-pOff, -pOff], [pOff, -pOff], [-pOff, pOff], [pOff, pOff],
    [-pOff, -pMid], [pOff, -pMid], [-pOff, pMid], [pOff, pMid],
    [-pMid, -pOff], [pMid, -pOff], [-pMid, pOff], [pMid, pOff],
  ]) {
    g.box(CX + dx - 1, drumY0 + 4, CZ + dz - 1, CX + dx + 1, drumY0 + 12, CZ + dz + 1, mats.stoneLight, 'ashlar');
  }
  const cupTop = drumY0 + 14; // 113
  g.box(CX - drumR - 1, drumY0 + 12, CZ - drumR - 1, CX + drumR + 1, cupTop, CZ + drumR + 1, mats.stoneIvory, 'ashlar');
  g.clearBox(CX - sc(19), drumY0 + 12, CZ - sc(19), CX + sc(19), cupTop - 1, CZ + sc(19));
  g.box(CX - 3, drumY0 + 6, CZ - 3, CX + 3, cupTop - 1, CZ + 3, mats.crystalBright, 'emissive_rune');
  g.box(CX - 4, cupTop - 2, CZ - 4, CX + 4, cupTop, CZ + 4, mats.bronzeDark, 'metal');

  // Record 4 cupola glazing panes
  const cupMidY = drumY0 + 8;
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(cupMidY), toLocalZ(CZ + pOff)]),
    size: Object.freeze([+(sc(14) * VS).toFixed(4), +(8 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassJade,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(cupMidY), toLocalZ(CZ - pOff)]),
    size: Object.freeze([+(sc(14) * VS).toFixed(4), +(8 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassJade,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX + pOff), toLocalY(cupMidY), toLocalZ(CZ)]),
    size: Object.freeze([+(sc(14) * VS).toFixed(4), +(8 * VS).toFixed(4)]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: PAL.glassJade,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX - pOff), toLocalY(cupMidY), toLocalZ(CZ)]),
    size: Object.freeze([+(sc(14) * VS).toFixed(4), +(8 * VS).toFixed(4)]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: PAL.glassJade,
    opacity: 0.45,
  }));

  // Tier 2: Ribbed Algae-Teal Cupola Dome
  const t2Steps = 10;
  const t2Radii = [];
  for (let s = 0; s < t2Steps; s += 1) {
    const t = s / (t2Steps - 1);
    const curve = Math.sqrt(Math.max(0.08, 1 - t * t * 0.90));
    t2Radii.push(Math.max(7, Math.round(sc(28) * curve)));
  }
  for (let s = 0; s < t2Steps; s += 1) {
    const gy0 = cupTop + 1 + s * 2;
    const gy1 = gy0 + 1;
    const r = t2Radii[s];
    const nextR = s + 1 < t2Steps ? t2Radii[s + 1] : 0;
    const rIn = Math.max(0, Math.min(r - 5, nextR - 4));
    const col = s === 0 ? mats.jadeMoss : (s % 2 === 0 ? mats.tealLight : mats.tealMid);

    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (inOctagon(dx, dz, r) && (s >= t2Steps - 2 || !inOctagon(dx, dz, rIn))) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          g.box(
            CX + dx,
            gy0,
            CZ + dz,
            CX + dx,
            gy1,
            CZ + dz,
            isRib ? mats.bronzeMid : col,
            isRib ? 'metal' : 'plaster'
          );
        }
      }
    }
  }
  g.box(CX - 4, CHIME_GY - 3, CZ - 4, CX + 4, CHIME_GY, CZ + 4, mats.bronzeDark, 'metal');

  return g;
}

function buildSluiceGateSubGrid() {
  const sg = new VoxelCraftGrid(18, 26, 5, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeBright = paint('metal', PAL.bronzeBright);
  const tealMid = paint('tile', PAL.tealMid);

  sg.box(0, 0, 1, 17, 25, 3, bronzeDark, 'metal');
  sg.clearBox(3, 4, 0, 14, 21, 4);
  sg.box(5, 3, 1, 6, 22, 3, bronzeBright, 'metal');
  sg.box(11, 3, 1, 12, 22, 3, bronzeBright, 'metal');
  sg.box(1, 12, 1, 16, 13, 3, tealMid, 'plaster');
  return sg;
}

function buildWaterwheelRotorSubGrid() {
  const sg = new VoxelCraftGrid(10, 10, 8, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeBright = paint('metal', PAL.bronzeBright);

  sg.box(0, 4, 3, 9, 5, 4, bronzeDark, 'metal');
  sg.box(1, 0, 3, 8, 9, 4, bronzeBright, 'metal');
  sg.box(1, 4, 0, 8, 5, 7, bronzeBright, 'metal');
  return sg;
}

function buildCupolaChimeSubGrid() {
  const sg = new VoxelCraftGrid(13, 13, 13, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeBright = paint('metal', PAL.bronzeBright);

  sg.box(5, 0, 5, 7, 11, 7, bronzeDark, 'metal');
  sg.box(1, 6, 5, 11, 7, 7, bronzeBright, 'metal');
  sg.box(5, 6, 1, 7, 7, 11, bronzeBright, 'metal');
  sg.box(5, 10, 5, 7, 12, 7, PAL.crystalBright, 'emissive_rune');
  return sg;
}

function buildPavilionSignSubGrid() {
  const sg = new VoxelCraftGrid(13, 14, 5, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const stoneIvory = paint('plaster', PAL.stoneIvory);
  const tealMid = paint('tile', PAL.tealMid);

  sg.box(3, 11, 1, 4, 13, 3, bronzeDark, 'metal');
  sg.box(8, 11, 1, 9, 13, 3, bronzeDark, 'metal');
  sg.box(1, 0, 1, 11, 10, 3, bronzeDark, 'metal');
  sg.box(2, 1, 1, 10, 9, 3, tealMid, 'plaster');
  sg.box(4, 4, 1, 8, 6, 3, PAL.crystalCyan, 'emissive_rune');
  sg.box(5, 7, 1, 7, 8, 3, stoneIvory, 'plaster');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.58, metalness: 0.34, groundOffsetY: 0, lodLevel }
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "central_glowspring_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 2393,
    spillRimY: 0.75,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "central_glowspring_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0.0313,
          y: 0.75,
          z: 0.0313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.825,
      }),
      Object.freeze({
        id: "central_glowspring_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0.0313,
          y: 0.9,
          z: -0.85,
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
    id: "central_glowspring_pool_source",
    kind: "spring_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0.0313,
      y: 1,
      z: 0.0313,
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
  const lodLevel = effectiveCtx.lodLevel;
  const paneRecords = [];
  const g = buildPavilionGrid(paneRecords);

  const sluiceGrid = buildSluiceGateSubGrid();
  const rotorGrid = buildWaterwheelRotorSubGrid();
  const chimeGrid = buildCupolaChimeSubGrid();
  const signGrid = buildPavilionSignSubGrid();

  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(sluiceGrid, SLUICE_NODE);
  ctx?.inspectGrid?.(rotorGrid, ROTOR_NODE);
  ctx?.inspectGrid?.(chimeGrid, CHIME_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(sc(49)), toLocalY(sc(34)), toLocalZ(PLAN_D + 2)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.gauzeMist,
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(94)), toLocalY(sc(34)), toLocalZ(PLAN_D + 2)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.gauzeMist,
      amplitude: 0.09,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(49)), toLocalY(sc(34)), toLocalZ(PLAN_C - 2)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerJade,
      amplitude: 0.09,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(94)), toLocalY(sc(34)), toLocalZ(PLAN_C - 2)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerJade,
      amplitude: 0.09,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(PLAN_A - 2), toLocalY(sc(34)), toLocalZ(sc(49))]),
      size: Object.freeze([0.56, 1.48]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.gauzeMist,
      amplitude: 0.09,
      phase: 3.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(PLAN_A - 2), toLocalY(sc(34)), toLocalZ(sc(94))]),
      size: Object.freeze([0.56, 1.48]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.bannerJade,
      amplitude: 0.09,
      phase: 3.7,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(PLAN_B + 2), toLocalY(sc(34)), toLocalZ(sc(49))]),
      size: Object.freeze([0.56, 1.48]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.bannerJade,
      amplitude: 0.09,
      phase: 4.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(PLAN_B + 2), toLocalY(sc(34)), toLocalZ(sc(94))]),
      size: Object.freeze([0.56, 1.48]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.gauzeMist,
      amplitude: 0.09,
      phase: 5.1,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.20,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes: Object.freeze(paneRecords),
    clothParts,
    kineticParts,
  });

  attachKineticChild(
    handle,
    SLUICE_NODE,
    sluiceGrid,
    [toLocalX(SLUICE_GX + 9), toLocalY(SLUICE_GY), toLocalZ(SLUICE_GZ)],
    [toLocalX(SLUICE_GX), toLocalY(SLUICE_GY), toLocalZ(SLUICE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    ROTOR_NODE,
    rotorGrid,
    [toLocalX(ROTOR_GX), toLocalY(ROTOR_GY), toLocalZ(ROTOR_GZ)],
    [toLocalX(ROTOR_GX), toLocalY(ROTOR_GY + 5), toLocalZ(ROTOR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    CHIME_NODE,
    chimeGrid,
    [toLocalX(CHIME_GX), toLocalY(CHIME_GY), toLocalZ(CHIME_GZ)],
    [toLocalX(CHIME_GX), toLocalY(CHIME_GY), toLocalZ(CHIME_GZ)],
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
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.25,8.375,9.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":3.7,"hz":3.7,"floorY":0,"ceiling":7.1187}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
